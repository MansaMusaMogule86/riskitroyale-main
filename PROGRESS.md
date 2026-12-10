# Progress

## 10 December 2026 · Application returned to the repository root

- At the owner's request the application is at the repository root again and the `riskitroyale-main/` folder is gone. No file contents changed apart from the workflow and README path notes.
- The earlier deployment failures were caused by a paused Supabase project attached to the Vercel project, not by the folder layout. The Vercel Root Directory setting must be empty for this layout.
- The "check" workflow still shows a failure on every commit because GitHub does not start jobs while the account has a billing lock; the checks pass locally.

## 10 December 2026 · Game round intake and live gate numbers

- Added `POST /api/game/rounds`: the game backend sends finished rounds (`event_id`, `player_id`, `room_id`, `captain_code`, `finished_at`), one or up to 500 per call, with `Authorization: Bearer <GAME_INGEST_SECRET>`. A repeated `event_id` is ignored. Returns 503 until `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `GAME_INGEST_SECRET` are set.
- Added migration `20261210070000_game_rounds.sql` (table `game_rounds`, RLS on, no client-role access). It has not been applied to any hosted database.
- Added `GET /api/game/gate`: per-captain rooms held, unique finishers and D7 returners, using the Appendix A11 definition ("returning on a different day within 7 days", deduplicated, UTC days). It returns counts only. It is unauthenticated, like the rest of the build.
- The Launch Sprint gate shows these numbers read-only when rounds exist, and falls back to the editable sample captains otherwise. Spend and per-day results remain manual.
- `scripts/send-test-rounds.mjs` imitates the game with `test-` prefixed rounds.
- Not done: no real game is connected, the captain-code attribution in the game is unconfirmed, and the Command Center "Game data disconnected" notices are still static fixtures.
- Verified: typecheck, 25 unit and database tests, production build, six fixture browser tests, and a local end-to-end run against a stand-in for the Supabase REST interface (401 without the secret, 85 test rounds accepted, a repeat send ignored, live numbers rendered). Not verified against a hosted Supabase project.

## 10 December 2026 · Application moved back under `riskitroyale-main/`

- Every Vercel deployment has failed since the application moved to the repository root; the last successful one was the nested layout. The Vercel project's Root Directory setting, which is not editable from the repository, most likely still points at `riskitroyale-main`. The build logs were not readable from here, so this cause is inferred.
- Moved the application back into `riskitroyale-main/` with no content changes. `.github/workflows` stays at the repository root and now runs every step inside that folder, so CI is still picked up by GitHub.
- Run all commands from `riskitroyale-main/`.

## 10 December 2026 · Launch Sprint board

- Added `/strategy/sprint` (Growth navigation). The 14 rows are transcribed from the Execution Appendix, pages A2 and A3: day, owner, target, asset, call to action, planned external cost and review signal. Each table cites its page and quotes the page's closing rule.
- Each day has an editable status, actual spend and a result logged against the review signal. Two captain panels take rooms held, confirmed finishers and day-7 returners, and compute the A3 gate (two captains, two rooms each, at least 20% D7 return) as Go, No-go, Too early or Awaiting data. Spend is shown against the planned ~$600 and the $3,000 pilot cap from page A13.
- "Plan review" lines on days 8, 11, 12, 13 and 14 are this workspace's notes, labelled as such and kept separate from the source text. The day-8 cost stays $250 as written; the note records that page A10 budgets two host fees.
- Results, spend and captain numbers are sample data, labelled on the page and stored in the visitor's browser. No game telemetry is connected.
- Source status: the rows were read from PDFs the owner supplied in conversation. The PDFs are not in the repository and the Source Library still lists both as "Awaiting PDF"; the existing provisional milestones on Strategy Roadmap are unchanged.
- Verified: typecheck, 20 unit and database tests, production build, six fixture browser tests (one new, covering result logging, gate change and reload persistence), and desktop and 390px screenshots. Run on Node 22, below the declared Node 24 engine.

## 10 December 2026 · Sign-in removed

- Removed sign-in at the owner's request. Deleted the login, recovery, password update, MFA, access and auth callback routes, `src/proxy.ts`, all of `src/server` (server actions, Supabase clients, workspace loader), the live authentication browser test and the two Supabase packages.
- The workspace layout now renders `developmentData()` for every visitor in every environment. `WorkspaceApp` stores edits in the browser only. `/` redirects to `/command-center` and `/login` returns 404.
- Kept `supabase/migrations`, `supabase/seed.sql` and the PGlite integration tests as the dormant schema for a future authenticated build. Kept the noindex, frame-deny and related response headers.
- Consequence to review: the fixture workspace, including the 17 unverified shortlist names from the brief, is readable by anyone with the deployment link once this branch is deployed.
- Verified: typecheck, 15 unit and database tests, production build, five fixture browser tests, and a production `pnpm start` smoke test (`/` 307 to `/command-center`, `/command-center` and `/crm/creators` 200, `/login` 404). Run on Node 22, below the declared Node 24 engine.

## 10 December 2026 · Repository layout and status correction

- Moved the application from the nested `riskitroyale-main/` folder to the repository root. GitHub only reads `.github/workflows` at the root, so the application checks workflow never ran from the nested path. No file contents changed in the move.
- Re-verified from the new root: frozen-lockfile install, typecheck, 15 unit and database tests, the production build and five fixture browser tests passed. The run used Node 22, below the declared Node 24 engine; CI uses Node 24.
- Deployment status: a Vercel deployment is reachable at `riskitroyale-main.vercel.app`. An unauthenticated check showed `/` redirecting to `/login` with no-store, noindex, frame-deny and HSTS headers. Sign-in, recovery, TOTP and the hosted Supabase connection are unverified. This supersedes the earlier "No production deployment occurred" note below.
- The Vercel project must build from the repository root after this change. If its Root Directory setting is `riskitroyale-main`, clear it when this branch is merged.
- Source material: one PDF, "Riskit Royale × Fatbanker: The Global Growth Plan" (26 pages, dated 20 November 2026), was supplied and reviewed in conversation. It is not imported. Whether it is one of the two original strategy PDFs is unconfirmed, so the seeded milestones, prospects and citations stay provisional and unverified.

## 29 November 2026 · Local run and verification pass

- Installed the frozen lockfile with pnpm 11.25.0 on Node 26 and ran the full check suite from a clean `node_modules`: typecheck, 15 unit and database tests, the production build and five fixture browser tests all passed.
- Started the development server in fixture mode and requested every primary route (`/login`, `/command-center`, `/strategy/roadmap`, `/crm/creators`, `/settings/integrations`, `/agents`). Each returned 200 with seeded records.
- Fixed a workspace-root inference defect. A `package-lock.json` in the parent folder made Turbopack select that folder as the application root, which watched unrelated projects and logged a warning on every build. `next.config.ts` now pins `turbopack.root` to the repository directory.
- Added a local `.env.local` for fixture exploration. It is gitignored and holds the example values plus `ROYAL_LOCAL_DEMO=1`.
- Recorded that fixture browser tests need `ROYAL_CHROMIUM_PATH` when the installed Playwright browser revision predates the pinned Playwright version. The suite passed against the installed Google Chrome.
- Diagnosed a reported hydration mismatch. The server output is exactly `<html lang="en">` and `<body>`, so the reported `data-new-gr-c-s-check-loaded`, `data-gr-ext-installed` and `data-trendtrack-react-active` attributes are injected by browser extensions before hydration, not rendered by the application. `src/app/layout.tsx` now sets `suppressHydrationWarning` on `<html>` and `<body>`; both elements carry only static attributes, so no application output is discarded.
- Fixed a real development defect found while reproducing it. `next dev` trusts `localhost` and its subdomains but not `127.0.0.1`, so browsing the app by IP broke the HMR socket and logged an error per page. `allowedDevOrigins` now lists `127.0.0.1`. A headless pass over six routes reported zero hydration errors and zero transport errors afterwards.
- Re-verified after the changes: typecheck, production build, and five fixture browser tests all passed.

## 29 November 2026 · Asia/Dubai

### Discovery and foundation

- Inspected the workspace, attachments, Node, pnpm, Docker and Chromium. The project brief was the only uploaded document.
- Implemented authentication, privileged-user TOTP, workspace membership and isolation, persisted missions and tasks, operational approvals, audit history, and the responsive command center.
- Added browser-local, labeled development fixtures. Production mode rejects access to the fixture workspace.
- Seeded 14 provisional milestones, 17 deduplicated and unverified shortlist candidates, 33 section-level citations, and two pending source placeholders.

### Strategy and initial registries

- Added daily briefing, focus and capture, mission list, board, timeline, calendar and dependency views, Market Maze opportunity scoring and decision records, prospect search and internal notes, source library, AI workforce registry, and integration configuration requests.
- Added startup and security documentation, a Docker development recipe and a GitHub Actions configuration.

### Changed files

- Application pages, shell and operations in `src/app`, `src/components`, `src/features`, `src/lib` and `src/server`.
- Supabase configuration, `supabase/migrations/20261128223354_workspace_foundation.sql` and `supabase/seed.sql`.
- Test cases and test runner configuration in `tests`, `playwright.config.ts` and `vitest.config.ts`.
- Runtime and packaging in `package.json`, `pnpm-lock.yaml`, `scripts`, `Dockerfile` and `.github/workflows/checks.yml`.

### Verification

| Check | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed against the resolved store |
| `pnpm typecheck` and `pnpm build` | Passed |
| `pnpm test` | 12 tests passed, including workspace isolation, MFA enforcement, permissions, dependency checks, approval gates and repeatable provenance seed |
| PostgreSQL 17 migration and seed through `psql` | Passed |
| `pnpm test:e2e` with Chromium | Four tests passed with fixtures, including mobile navigation and keyboard search |
| Authenticated `pnpm test:e2e` with Chromium against local GoTrue, PostgREST and PostgreSQL | Four tests passed, including invalid credentials, cross-session writes, isolated read-only view and TOTP enrollment |
| Production `pnpm start` smoke test | Private page redirected to login with no-store and noindex. Fixture mode was unavailable under production even with its environment flag set. |
| Docker development image and command center smoke test | Passed with the environment registry CA mounted temporarily at build time |
| Clean source bundle extraction | Frozen lockfile install, TypeScript and 12 test cases passed |

### Pending

- Reconcile the original PDFs, import page citations and review source conflicts. This remains a foundation acceptance dependency.
- Configure a hosted Supabase project and production email delivery. Complete an email recovery run against that setup. No production deployment occurred.
- Implement the AI execution gateway and document retrieval, durable workflow automation, expanded CRM and content operations, verified telemetry and financial reporting.
- The complete Supabase CLI image exceeded available Docker storage during startup. Disposable local GoTrue, PostgREST and PostgreSQL passed the authenticated checks. The shared preview relay timed out. Browser automation verified the application locally.

## 29 November 2026 · Channel setup and prospect outreach

- Added provider setup steps and documentation links under Settings → Integrations. These instructions describe the credentials and permissions an adapter would use. The social and messaging adapters remain pending.
- Added the Prospect CRM first-contact workflow. Marketing roles can enter a public destination, verification source and outreach basis, then save a draft. Founder or Head of Marketing approval unlocks a manual email or social profile handoff. The user can record contact and opt-outs.
- Added the `prospect_outreach` migration, RLS and column grants, status auditing, duplicate-destination enforcement and revision checks. Updated the app, documentation and regression tests. No production migration or account connection was made.
- Verified the production build, TypeScript, 15 unit and database tests, five fixture browser tests and five authenticated browser tests. Both migrations applied to the disposable PostgreSQL 17 stack. The authenticated outreach test saved and retrieved a draft and denied composer access before approval. The fixture browser test exercised approval, composer URL generation, contact recording and persistent opt-out. Parallel build verification exposed a generated-type include collision, which was fixed by restoring the default Next.js output layout.
