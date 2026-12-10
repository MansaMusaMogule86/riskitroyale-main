import { gateStats, type GateFeed } from "@/lib/game-rounds";
import { loadRounds, storeConfigured } from "@/server/game-store";

export const dynamic = "force-dynamic";

/** Aggregate gate numbers for the Launch Sprint board. Returns counts only, never player identifiers. */
export async function GET() {
  const empty: GateFeed = { connected: false, captains: [], rounds: 0, lastFinished: null };
  if (!storeConfigured()) return Response.json(empty);
  try {
    const rounds = await loadRounds();
    const lastFinished = rounds.reduce<string | null>((last, round) => !last || round.finished_at > last ? round.finished_at : last, null);
    return Response.json({ connected: true, captains: gateStats(rounds), rounds: rounds.length, lastFinished } satisfies GateFeed);
  } catch {
    return Response.json(empty);
  }
}
