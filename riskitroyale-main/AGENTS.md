# Royal Intelligence repository guide

- Use pnpm and keep strict TypeScript. Run typecheck, database and unit tests, browser tests for affected flows, and the production build before recording a checkpoint.
- Keep workspace authorization server-side and enforce it with RLS, column grants and relational constraints. Use the signed-in user's Supabase session for application queries.
- Add SQL changes as Supabase migrations. Generate the brief seed from the shared catalog with `pnpm seed:generate`.
- Label development fixtures and missing data. Preserve source terminology, excerpts, section or page, and verification status. Review the approved shortlist and any changes to source scope.
- Keep secrets and local credentials outside the repository and out of test artifacts. Use disposable user accounts for authenticated browser tests.
- Keep PROJECT_SPEC.md, IMPLEMENTATION_PLAN.md, and PROGRESS.md current.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
