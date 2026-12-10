// Finished rounds reported by the game backend, and the day-14 gate numbers derived from them.
// Definitions follow Execution Appendix page A11: a returner is a finisher "returning on a
// different day within 7 days", deduplicated per player. Days are UTC.
import { z } from "zod";
import { captainResult, type Captain } from "./sprint";

const text = (max: number) => z.string().trim().min(1).max(max);
export const roundSchema = z.object({
  event_id: text(120), player_id: text(120), room_id: text(120), captain_code: text(60),
  finished_at: z.string().refine(value => !Number.isNaN(Date.parse(value)), "finished_at must be an ISO date and time"),
});
export const roundBatchSchema = z.union([roundSchema.transform(round => [round]), z.array(roundSchema).min(1).max(500)]);
export type Round = z.infer<typeof roundSchema>;

const dayMs = 86400000;
const utcDay = (time: number) => Math.floor(time / dayMs);

export type CaptainStats = Captain & { maturing: number };

/** Per-captain rooms held, unique finishers and D7 returners. `maturing` counts finishers whose 7 days are still open. */
export function gateStats(rounds: Round[], now = Date.now()): CaptainStats[] {
  const playerDays = new Map<string, Set<number>>();
  for (const round of rounds) {
    const days = playerDays.get(round.player_id) ?? new Set<number>();
    days.add(utcDay(Date.parse(round.finished_at)));
    playerDays.set(round.player_id, days);
  }
  const captains = new Map<string, { sessions: Set<string>; first: Map<string, number> }>();
  for (const round of rounds) {
    const day = utcDay(Date.parse(round.finished_at));
    const entry = captains.get(round.captain_code) ?? { sessions: new Set<string>(), first: new Map<string, number>() };
    entry.sessions.add(round.room_id + "|" + day);
    entry.first.set(round.player_id, Math.min(entry.first.get(round.player_id) ?? day, day));
    captains.set(round.captain_code, entry);
  }
  const today = utcDay(now);
  return [...captains].map(([code, entry]) => {
    let returners = 0, maturing = 0;
    for (const [player, first] of entry.first) {
      const back = [...playerDays.get(player)!].some(day => day > first && day <= first + 7);
      if (back) returners++;
      else if (today < first + 7) maturing++;
    }
    return { name: code, community: "", rooms: entry.sessions.size, finishers: entry.first.size, returners, maturing };
  }).sort((a, b) => b.finishers - a.finishers || a.name.localeCompare(b.name));
}

export function liveGateVerdict(captains: CaptainStats[]) {
  if (captains.filter(item => captainResult(item).pass).length >= 2)
    return { verdict: "Go" as const, reason: "Two captains each held a room twice with at least 20% D7 return." };
  if (captains.length < 2) return { verdict: "Awaiting data" as const, reason: "Finished rounds from two captains are needed." };
  if (captains.some(item => item.maturing > 0))
    return { verdict: "Too early" as const, reason: "Some finishers are still inside their 7-day return window." };
  return { verdict: "No-go" as const, reason: "Fix the room, not the budget." };
}

export type GateFeed = { connected: boolean; captains: CaptainStats[]; rounds: number; lastFinished: string | null };
