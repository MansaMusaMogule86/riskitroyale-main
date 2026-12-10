# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

The repo rules and the Next.js version warning live in AGENTS.md, which is imported above. This Next.js release changes some APIs. For example, middleware is `src/proxy.ts` and exports `proxy`. Check `node_modules/next/dist/docs/` before using a Next API.

## Commands

Node 24 and pnpm 11 (`pnpm install --frozen-lockfile`).

- `pnpm dev`: runs the dev server through `scripts/dev.mjs`, which wraps `next dev`.
- `ROYAL_LOCAL_DEMO=1 pnpm dev`: no Supabase needed. Fixture data, with edits kept in localStorage. This mode only works when `NODE_ENV=development`.
- `pnpm typecheck` / `pnpm build`
- `pnpm test`: Vitest runs `tests/unit` and `tests/integration`. To run one file or test: `pnpm test tests/unit/model.test.ts` or `pnpm test -t "name"`.
- `pnpm test:e2e`: Playwright starts its own dev server on port 4301 in demo mode and runs only `tests/e2e/workspace.spec.ts`. With `ROYAL_E2E_LIVE=1` it uses port 4300 and real Supabase, and runs `*.live.spec.ts`. That mode needs the `ROYAL_E2E_*_EMAIL` and `ROYAL_E2E_PASSWORD` env vars and disposable accounts (see README). Install the browser first: `pnpm exec playwright install chromium`.
- `pnpm seed:generate`: regenerates `supabase/seed.sql` from `src/lib/catalog.ts`. Don't hand-edit the seed.

CI (`.github/workflows/checks.yml`) runs typecheck → test → build → e2e (demo mode).

## Architecture

**Single client shell, catch-all route.** `src/app/(workspace)/layout.tsx` loads all workspace data on the server with `getWorkspaceData()` and renders the client component `WorkspaceApp`. `[[...path]]/page.tsx` only validates the path against `lib/navigation.ts` (pages and aliases) and the agent catalog, then returns `null`. `components/workspace-app.tsx` picks which feature view to render by switching on `usePathname()`. To add a page, add it to `navigation.ts` and to that switch.

**Auth and data flow.** `src/proxy.ts` refreshes the Supabase session cookie on every request and sets `no-store`. In `server/db/workspace.ts`, `workspaceContext()` verifies claims, loads memberships, selects the workspace from the `royal_workspace` cookie, and redirects to `/login`, `/access` or `/mfa`. Privileged roles (`privilegedRoles` in `server/auth/config.ts`) require `aal2`. All queries go through the **user's** session client. No service role is used. Server actions in `server/actions.ts` and `server/outreach.ts` validate input with Zod and check `hasPermission(role, kind)` from `lib/model.ts`. They map Postgres error codes (42501, 23503, 23514) to user messages, then call `revalidatePath("/", "layout")`.

**The database is the real authority.** RLS, column grants, composite workspace foreign keys, check constraints and audit triggers live in `supabase/migrations/`. The role checks in the app are only for UX, so make every permission change in SQL as well. SECURITY.md has the role → capability matrix.

**Demo mode** short-circuits in three places: `getWorkspaceData()` returns `lib/fixtures.ts`, server actions refuse writes, and the client persists edits to localStorage.

**Data model.** Missions, tasks, opportunities, decisions and notes are all rows in one `entries` table, told apart by `kind`. Each kind has its own status list (`stages` in `lib/model.ts`) and its own write permissions. Prospects, sources, milestones and citations are seeded from the catalog and are read-only in the app (no write grant). `prospect_outreach` holds drafts that go through an approval flow. The app never sends messages; contacting a prospect is a manual handoff.

**Integration tests** (`tests/integration/workspace.test.ts`) apply every migration to an in-memory PGlite. They stub the `auth` schema, `anon`/`authenticated` roles and JWT claims, then exercise RLS as different users and AAL levels. Any new migration must apply cleanly there.

## Project docs

Keep PROJECT_SPEC.md, IMPLEMENTATION_PLAN.md and PROGRESS.md current (per AGENTS.md). DATA_DICTIONARY.md, API_CONTRACTS.md, INTEGRATIONS.md and DECISIONS.md cover schema, actions, provider setup and rationale. The two original strategy PDFs are not imported; one growth plan PDF was supplied on 10 December 2026 and its match to the originals is unconfirmed (see PROGRESS.md). Seeded prospects and milestones are marked provisional or unverified; keep those labels.
