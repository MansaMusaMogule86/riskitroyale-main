// Server-only access to the game_rounds table through the Supabase REST interface with the service role key.
import type { Round } from "@/lib/game-rounds";

function config() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { endpoint: url.replace(/\/$/, "") + "/rest/v1/game_rounds", key } : null;
}
export const storeConfigured = () => config() !== null;

async function call(query: string, init: RequestInit & { headers?: Record<string, string> } = {}) {
  const store = config();
  if (!store) throw new Error("Game round store is not configured");
  const response = await fetch(store.endpoint + query, { ...init, cache: "no-store",
    headers: { apikey: store.key, Authorization: "Bearer " + store.key, "Content-Type": "application/json", ...init.headers } });
  if (!response.ok) throw new Error("Game round store returned " + response.status);
  return response;
}

/** Stores rounds; a repeated event_id is ignored so the game can safely retry. */
export async function saveRounds(rounds: Round[]) {
  await call("?on_conflict=event_id", { method: "POST", body: JSON.stringify(rounds),
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" } });
}

const pageSize = 1000, maxRounds = 100000;
export async function loadRounds() {
  const rounds: Round[] = [];
  while (rounds.length < maxRounds) {
    const page = await (await call(`?select=event_id,player_id,room_id,captain_code,finished_at&order=id&limit=${pageSize}&offset=${rounds.length}`)).json() as Round[];
    rounds.push(...page);
    if (page.length < pageSize) break;
  }
  return rounds;
}
