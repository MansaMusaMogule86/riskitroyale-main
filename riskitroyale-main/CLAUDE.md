# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

The repo rules and the Next.js version warning live in AGENTS.md, which is imported above. This Next.js release changes some APIs. For example, middleware is `src/proxy.ts` and exports `proxy`. Check `node_modules/next/dist/docs/` before using a Next API.

## Commands

Node 24 and pnpm 11 (`pnpm install --frozen-lockfile`).

- `pnpm dev`: runs the dev server through `scripts/dev.mjs`, which wraps `next dev`. No environment variables or Supabase are needed.
- `pnpm typecheck` / `pnpm build`
- `pnpm test`: Vitest runs `tests/unit` and `tests/integration`. To run one file or test: `pnpm test tests/unit/model.test.ts` or `pnpm test -t "name"`.
- `pnpm test:e2e`: Playwright starts its own dev server on port 4301 and runs `tests/e2e/workspace.spec.ts`. Install the browser first: `pnpm exec playwright install chromium`, or set `ROYAL_CHROMIUM_PATH` to an installed Chromium.
- `pnpm seed:generate`: regenerates `supabase/seed.sql` from `src/lib/catalog.ts`. Don't hand-edit the seed.

CI (`.github/workflows/checks.yml`) runs typecheck → test → build → e2e.

## Architecture

**Single client shell, catch-all route.** `src/app/(workspace)/layout.tsx` renders the client component `WorkspaceApp` with `developmentData()` from `lib/fixtures.ts`. `[[...path]]/page.tsx` only validates the path against `lib/navigation.ts` (pages and aliases) and the agent catalog, then returns `null`. `components/workspace-app.tsx` picks which feature view to render by switching on `usePathname()`. To add a page, add it to `navigation.ts` and to that switch.

**No sign-in, no backend.** Sign-in was removed on 10 December 2026 at the owner's request. There is no proxy, no server action and no Supabase client. `WorkspaceApp` keeps entries, prospect notes, outreach and integration preferences in localStorage under the `royal-fixtures-v1:` prefix and applies the same validation (`entrySchema`, `hasPermission`, `outreachChange`) in the browser. The fixture role is fixed in `lib/fixtures.ts`.

**The database schema is dormant.** RLS, column grants, composite workspace foreign keys, check constraints and audit triggers still live in `supabase/migrations/` and are tested, but nothing in the app connects to them. Restoring an authenticated build means bringing back `src/server`, `src/proxy.ts` and the login routes from git history. SECURITY.md has the role → capability matrix for that design.

**Data model.** Missions, tasks, opportunities, decisions and notes are all rows in one `entries` table, told apart by `kind`. Each kind has its own status list (`stages` in `lib/model.ts`) and its own write permissions. Prospects, sources, milestones and citations are seeded from the catalog and are read-only in the app (no write grant). `prospect_outreach` holds drafts that go through an approval flow. The app never sends messages; contacting a prospect is a manual handoff.

**Integration tests** (`tests/integration/workspace.test.ts`) apply every migration to an in-memory PGlite. They stub the `auth` schema, `anon`/`authenticated` roles and JWT claims, then exercise RLS as different users and AAL levels. Any new migration must apply cleanly there.

## Project docs

Keep PROJECT_SPEC.md, IMPLEMENTATION_PLAN.md and PROGRESS.md current (per AGENTS.md). DATA_DICTIONARY.md, API_CONTRACTS.md, INTEGRATIONS.md and DECISIONS.md cover schema, actions, provider setup and rationale. The two original strategy PDFs are not imported; one growth plan PDF was supplied on 10 December 2026 and its match to the originals is unconfirmed (see PROGRESS.md). Seeded prospects and milestones are marked provisional or unverified; keep those labels.
