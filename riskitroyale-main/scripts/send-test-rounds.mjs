// Imitates the game backend: posts simulated finished rounds for two captains to the intake endpoint.
// Usage: GAME_INGEST_SECRET=... node scripts/send-test-rounds.mjs https://your-app.example
// Every id is prefixed "test-" so the rows are easy to find and delete before real data arrives.
const base = process.argv[2], secret = process.env.GAME_INGEST_SECRET;
if (!base || !secret) { console.error("Usage: GAME_INGEST_SECRET=... node scripts/send-test-rounds.mjs <app url>"); process.exit(1); }

const day = 86400000, now = Date.now(), rounds = [];
const add = (captain, room, player, daysAgo) => rounds.push({
  event_id: `test-${captain}-${room}-${player}-${daysAgo}`, player_id: `test-${captain}-p${player}`,
  room_id: `test-${captain}-${room}`, captain_code: `test-${captain}`, finished_at: new Date(now - daysAgo * day).toISOString() });
// Captain A: two rooms, 40 finishers, 10 back on a later day. Captain B: two rooms, 30 finishers, 5 back.
for (const [captain, finishers, returners] of [["captain-a", 40, 10], ["captain-b", 30, 5]]) {
  for (let player = 0; player < finishers; player++) {
    add(captain, "room-1", player, 9);
    if (player < returners) add(captain, "room-2", player, 5);
  }
}
const response = await fetch(new URL("/api/game/rounds", base), { method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer " + secret }, body: JSON.stringify(rounds) });
console.log(response.status, await response.text());
