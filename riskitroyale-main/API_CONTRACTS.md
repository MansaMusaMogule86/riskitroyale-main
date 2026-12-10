# Server contracts

> **Current status (10 December 2026):** sign-in was removed at the owner's request. The application has no authentication, no server actions and no database connection. Every visitor gets the labelled development fixtures, and edits stay in that visitor's browser. The Supabase migrations, seed and their tests remain in `supabase/` and `tests/integration/` as the schema for a future authenticated build; the removed application code is in git history before this change. Text below that describes sign-in, sessions, roles enforced by the database or server actions describes that earlier design, not the running app.

Mutation entry points are Next.js server actions. They validate the session, workspace membership, role, submitted values and database results. Mutations return a success result or safe, user-facing validation text. Workspace page queries filter by workspace and use a signed-in Supabase client. Supabase Data API RLS guards direct access independently.

| Action | Input and result |
| --- | --- |
| saveEntry | Validated operational entry with optional UUID for an edit. Dates and references map to nullable database fields. Returns a safe validation, permission or persistence error. |
| deleteEntry | Record UUID. Workspace policies and linked-record constraints protect the operation. |
| saveProspectNote | Existing shortlist key and up to 4,000 characters of internal notes. |
| updateOutreach | Workspace ID, prospect key, command and expected revision. Saves a draft, approves it for handoff, records confirmed contact or marks do not contact. |
| saveIntegrationPreference | Catalog provider name and requested configuration flag. |
| switchWorkspace | Workspace UUID. Sets the active workspace cookie after checking membership. |
| signIn and signOut | Email and password through Supabase Auth. Sign-out clears the local session and workspace selection. |
| sendRecovery and changePassword | Request a Supabase recovery email and change the password in an authenticated recovery flow. |
| enrollMfa and verifyMfa | Supabase TOTP enroll and challenge. The one-time enrollment secret is rendered to the signed-in account. |

The auth callback accepts a Supabase PKCE code and redirects to the fixed trusted application origin. Game events, workflows, AI tools and external provider synchronization have no production endpoint in this version.


## Game round intake (added 10 December 2026)

`POST /api/game/rounds` with `Authorization: Bearer <GAME_INGEST_SECRET>`. Body: one object or an array of up to 500: `{ "event_id": string, "player_id": string, "room_id": string, "captain_code": string, "finished_at": ISO 8601 }`. Responses: `200 { "accepted": n }`, `400` invalid body, `401` wrong or missing secret, `502` store failure, `503` not configured. `event_id` must be unique per finished round; resending it is safe.

`GET /api/game/gate` returns `{ connected, rounds, lastFinished, captains: [{ name, rooms, finishers, returners, maturing }] }`. No player identifiers are returned.
