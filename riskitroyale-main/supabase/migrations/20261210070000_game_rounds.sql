-- Server-confirmed finished rounds sent by the game backend.
-- Written and read only by the application server with the service role; no client role has access.
create table public.game_rounds (
  id bigint generated always as identity primary key,
  event_id text not null unique check (char_length(event_id) between 1 and 120),
  player_id text not null check (char_length(player_id) between 1 and 120),
  room_id text not null check (char_length(room_id) between 1 and 120),
  captain_code text not null check (char_length(captain_code) between 1 and 60),
  finished_at timestamptz not null,
  received_at timestamptz not null default now()
);
create index game_rounds_captain_idx on public.game_rounds (captain_code, finished_at);
alter table public.game_rounds enable row level security;
revoke all on public.game_rounds from public, anon, authenticated;
