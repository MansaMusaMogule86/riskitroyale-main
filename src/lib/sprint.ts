// The 14-day launch sprint, quoted row for row from the Execution Appendix, pages A2 and A3.
// `review` holds this workspace's own notes on a row. It is not part of the source.

export type SprintRow = {
  day: number; owner: string; target: string; asset: string; cta: string;
  planned: number; approximate?: boolean; signal: string; page: "A2" | "A3"; review?: string;
};

export const sprintPlan: SprintRow[] = [
  { day: 1, owner: "Founder + lead", target: "Founding cohort (25)", asset: "Room invite + rules card", cta: "Walk in tonight.", planned: 0, signal: "invites sent, room full", page: "A2" },
  { day: 2, owner: "Community lead", target: "Cohort", asset: "First live practice round", cta: "Play one round.", planned: 0, signal: "finishes, queue time", page: "A2" },
  { day: 3, owner: "Content editor", target: "Cohort + admins", asset: "Recap post + result cards", cta: "Watch the reveal.", planned: 0, signal: "D1 return, opens", page: "A2" },
  { day: 4, owner: "Growth lead", target: "5 admin interviews", asset: "Captain invite", cta: "Host a room this week.", planned: 0, signal: "interviews, 2 yes", page: "A2" },
  { day: 5, owner: "Captain #1", target: "Their channel", asset: "Scheduled room announcement", cta: "Thu 19:00 UTC.", planned: 0, signal: "RSVPs vs invites", page: "A2" },
  { day: 6, owner: "Content editor", target: "Spectators", asset: "Pause-and-predict clip", cta: "What would you do?", planned: 150, approximate: true, signal: "views, poll replies", page: "A2" },
  { day: 7, owner: "Growth lead", target: "Second community", asset: "Beat-the-Banker duel setup", cta: "Two captains, one chart.", planned: 0, signal: "both rooms timed", page: "A2" },
  { day: 8, owner: "Captains #1 + #2", target: "Both rooms, live", asset: "Duel live", cta: "Rematch or a new captain?", planned: 250, signal: "attendance, finishes", page: "A3",
    review: "Two captains at the $250 host fee is $500 on page A10." },
  { day: 9, owner: "Content editor", target: "All surfaces", asset: "Recap + 2 clips + thread", cta: "Who called it right?", planned: 200, approximate: true, signal: "views, replies", page: "A3" },
  { day: 10, owner: "Growth lead", target: "Reddit (1 sub)", asset: "Chart-decision study", cta: "Disagree? Show your read.", planned: 0, signal: "upvotes, no removal", page: "A3" },
  { day: 11, owner: "Content editor", target: "Email list", asset: "Weekly digest", cta: "Set a reminder.", planned: 0, signal: "opens, reminder taps", page: "A3",
    review: "Needs a consented email list. No earlier day collects opt-ins." },
  { day: 12, owner: "Captain #2", target: "Their community", asset: "Friend-challenge cards", cta: "Challenge a friend.", planned: 0, signal: "shares, friend joins", page: "A3",
    review: "Needs the tracked challenge link, which the Growth Plan marks as proposed." },
  { day: 13, owner: "Growth lead", target: "Inactive players", asset: "Quiet-hours-safe ping", cta: "Your room's back.", planned: 0, signal: "reopens, 2nd-round rate", page: "A3",
    review: "Needs consent and quiet-hours support, which engineering has not confirmed." },
  { day: 14, owner: "Founder + all", target: "", asset: "Day-14 review", cta: "Go / no-go on paid.", planned: 0, signal: "D7 ≥20% on 2 captains?", page: "A3",
    review: "Players who first finish on day 8 have no D7 result until day 15." },
];

export const sprintStatuses = ["Not started", "In progress", "Done", "Blocked"] as const;
export type SprintStatus = typeof sprintStatuses[number];
export type DayLog = { status: SprintStatus; spent: number; result: string };
export type Captain = { name: string; community: string; rooms: number; finishers: number; returners: number };
export type SprintState = { start: string; days: Record<number, DayLog>; captains: Captain[] };

export const pilotCap = 3000;       // Appendix A13: "$3,000 over 30 days"
export const gateRate = 0.2;        // Appendix A3: "≥20% D7 return"
export const gateRooms = 2;         // Appendix A3: "each hold a room twice"
export const firstCaptainRoomDay = 8;
export const blankLog: DayLog = { status: "Not started", spent: 0, result: "" };

const dayMs = 86400000;
const utc = (day: string) => Date.parse(day + "T00:00:00Z");

/** Sprint day number for a calendar day. Day 1 is the start date; 0 or less means not started. */
export function sprintDayNumber(start: string, today: string) {
  return Math.round((utc(today) - utc(start)) / dayMs) + 1;
}

export function sprintDate(start: string, day: number) {
  return new Date(utc(start) + (day - 1) * dayMs).toISOString().slice(0, 10);
}

export function sprintTotals(state: SprintState) {
  const logs = sprintPlan.map(row => state.days[row.day] ?? blankLog);
  return {
    done: logs.filter(log => log.status === "Done").length,
    blocked: logs.filter(log => log.status === "Blocked").length,
    planned: sprintPlan.reduce((sum, row) => sum + row.planned, 0),
    spent: logs.reduce((sum, log) => sum + log.spent, 0),
  };
}

export function captainResult(captain: Captain) {
  const rate = captain.finishers > 0 ? captain.returners / captain.finishers : null;
  return { rate, rooms: captain.rooms >= gateRooms, returns: rate !== null && rate >= gateRate,
    pass: captain.rooms >= gateRooms && rate !== null && rate >= gateRate };
}

export type GateVerdict = "Go" | "No-go" | "Too early" | "Awaiting data";

/** The day-14 gate: paid media starts only when two captains each hold a room twice at ≥20% D7 return. */
export function gateVerdict(captains: Captain[], day: number): { verdict: GateVerdict; reason: string } {
  const results = captains.map(captainResult);
  if (results.filter(item => item.pass).length >= 2)
    return { verdict: "Go", reason: "Two captains each held a room twice with at least 20% D7 return." };
  if (captains.filter(item => item.finishers > 0).length < 2)
    return { verdict: "Awaiting data", reason: "Enter confirmed finishers for two captains." };
  if (day < firstCaptainRoomDay + 7)
    return { verdict: "Too early", reason: `D7 for rooms held on day ${firstCaptainRoomDay} completes on day ${firstCaptainRoomDay + 7}.` };
  return { verdict: "No-go", reason: "Fix the room, not the budget." };
}

/** Editable sample sprint that reads as day 9 of 14 on the day it is generated. */
export function sampleSprint(today: string): SprintState {
  const done = (spent: number, result: string): DayLog => ({ status: "Done", spent, result });
  return {
    start: sprintDate(today, -7),
    days: {
      1: done(0, "25 invites sent, 22 in the room"),
      2: done(0, "19 finishes, median queue 40s"),
      3: done(0, "9 of 19 back next day, 31 opens"),
      4: done(0, "5 interviews, 2 yes"),
      5: done(0, "64 RSVPs from 410 invites"),
      6: done(140, "2,300 views, 118 poll replies"),
      7: done(0, "Both rooms set for Thu 19:00 UTC"),
      8: done(250, "71 attended, 65 finished"),
      9: { status: "In progress", spent: 0, result: "" },
    },
    captains: [
      { name: "Captain #1", community: "Sample chart room A", rooms: 1, finishers: 38, returners: 6 },
      { name: "Captain #2", community: "Sample chart room B", rooms: 1, finishers: 27, returners: 3 },
    ],
  };
}
