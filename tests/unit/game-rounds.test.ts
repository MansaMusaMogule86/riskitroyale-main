import { afterEach, describe, expect, it, vi } from "vitest";
import { gateStats, liveGateVerdict, roundBatchSchema } from "../../src/lib/game-rounds";
import { POST } from "../../src/app/api/game/rounds/route";
import { GET } from "../../src/app/api/game/gate/route";

const now = Date.parse("2026-12-20T12:00:00Z");
const round = (captain: string, room: string, player: string, day: number) => ({
  event_id: `${captain}-${room}-${player}-${day}`, player_id: player, room_id: room, captain_code: captain,
  finished_at: `2026-12-${String(day).padStart(2, "0")}T19:00:00Z` });

describe("game rounds", () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("derives rooms, unique finishers and D7 returners per captain", () => {
    const rounds = [
      round("a", "r1", "p1", 1), round("a", "r1", "p1", 1), round("a", "r1", "p2", 1), round("a", "r1", "p3", 1),
      round("a", "r2", "p1", 4),                      // back on a different day within 7 days
      round("a", "r2", "p2", 9),                      // day 8 after first finish: outside the window
      round("b", "r9", "p4", 18),                     // still inside the return window
    ];
    const [a, b] = gateStats(rounds, now);
    expect(a).toMatchObject({ name: "a", rooms: 3, finishers: 3, returners: 1, maturing: 0 });
    expect(b).toMatchObject({ name: "b", rooms: 1, finishers: 1, returners: 0, maturing: 1 });
  });

  it("calls the gate from live numbers", () => {
    const stats = (rooms: number, finishers: number, returners: number, maturing = 0) => ({ name: "", community: "", rooms, finishers, returners, maturing });
    expect(liveGateVerdict([stats(2, 40, 8), stats(2, 30, 6)]).verdict).toBe("Go");
    expect(liveGateVerdict([stats(2, 40, 8)]).verdict).toBe("Awaiting data");
    expect(liveGateVerdict([stats(2, 40, 8), stats(1, 30, 2, 12)]).verdict).toBe("Too early");
    expect(liveGateVerdict([stats(2, 40, 8), stats(2, 30, 2)]).verdict).toBe("No-go");
  });

  it("accepts one round or a batch and rejects malformed rounds", () => {
    expect(roundBatchSchema.parse(round("a", "r", "p", 1))).toHaveLength(1);
    expect(roundBatchSchema.parse([round("a", "r", "p", 1), round("a", "r", "q", 1)])).toHaveLength(2);
    expect(roundBatchSchema.safeParse({ ...round("a", "r", "p", 1), finished_at: "yesterday" }).success).toBe(false);
    expect(roundBatchSchema.safeParse({ ...round("a", "r", "p", 1), player_id: "" }).success).toBe(false);
  });

  const post = (body: unknown, token?: string) => POST(new Request("http://app.test/api/game/rounds", { method: "POST",
    headers: token ? { Authorization: "Bearer " + token } : {}, body: JSON.stringify(body) }));

  it("refuses intake until configured, then requires the secret and stores valid rounds", async () => {
    expect((await post(round("a", "r", "p", 1), "s3cret")).status).toBe(503);
    vi.stubEnv("GAME_INGEST_SECRET", "s3cret");
    vi.stubEnv("SUPABASE_URL", "https://db.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    const store = vi.fn(async (_url: string) => new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", store);
    expect((await post(round("a", "r", "p", 1))).status).toBe(401);
    expect((await post(round("a", "r", "p", 1), "wrong!")).status).toBe(401);
    expect((await post({ nonsense: true }, "s3cret")).status).toBe(400);
    expect(store).not.toHaveBeenCalled();
    const accepted = await post([round("a", "r", "p", 1), round("a", "r", "q", 1)], "s3cret");
    expect(await accepted.json()).toEqual({ accepted: 2 });
    expect(store).toHaveBeenCalledOnce();
    expect(String(store.mock.calls[0][0])).toBe("https://db.test/rest/v1/game_rounds?on_conflict=event_id");
  });

  it("reports the gate feed as disconnected without a store and never returns player ids", async () => {
    expect(await (await GET()).json()).toMatchObject({ connected: false, captains: [] });
    vi.stubEnv("SUPABASE_URL", "https://db.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([round("a", "r1", "secret-player", 1)])));
    const body = await (await GET()).text();
    expect(JSON.parse(body)).toMatchObject({ connected: true, rounds: 1 });
    expect(body).not.toContain("secret-player");
  });
});
