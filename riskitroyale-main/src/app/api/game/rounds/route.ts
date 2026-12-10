import { timingSafeEqual } from "node:crypto";
import { roundBatchSchema } from "@/lib/game-rounds";
import { saveRounds, storeConfigured } from "@/server/game-store";

export const dynamic = "force-dynamic";

function authorised(request: Request, secret: string) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** The game backend posts one finished round, or up to 500, with `Authorization: Bearer <GAME_INGEST_SECRET>`. */
export async function POST(request: Request) {
  const secret = process.env.GAME_INGEST_SECRET;
  if (!secret || !storeConfigured()) return Response.json({ error: "Game data intake is not configured" }, { status: 503 });
  if (!authorised(request, secret)) return Response.json({ error: "Unauthorised" }, { status: 401 });
  const parsed = roundBatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid round", details: parsed.error.issues.slice(0, 5).map(issue => `${issue.path.join(".")}: ${issue.message}`) }, { status: 400 });
  try {
    await saveRounds(parsed.data.map(round => ({ ...round, finished_at: new Date(round.finished_at).toISOString() })));
  } catch {
    return Response.json({ error: "Rounds could not be stored" }, { status: 502 });
  }
  return Response.json({ accepted: parsed.data.length });
}
