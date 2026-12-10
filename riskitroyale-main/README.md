# Royal Intelligence

Riskit Royale’s growth operations application, currently an open demonstration on development fixtures with no sign-in. The command center, daily execution tools, roadmap, missions, tasks, Market Maze and shortlisted prospect records share a workspace backed by Supabase Auth and PostgreSQL. Settings describes the readiness of modules awaiting implementation or configuration.

## Run the application locally

Use Node 24 and pnpm 11. The application lives in the `riskitroyale-main/` folder of the repository; run every command from there. Vercel builds from that folder (Root Directory setting).

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`. There is no sign-in and no environment configuration. The workspace opens directly with labelled development fixtures, and edits are kept in the browser's localStorage.

The Supabase migrations and seed in `supabase/` are not used by the running application. They are kept, with their PGlite tests, as the schema for a future authenticated build.

The two original strategy PDFs referenced in the project brief were missing from the upload. The included seed creates the 14 provisional milestones and 17 unverified prospects from the brief and records that both original PDFs are pending. Page references and verified contacts need the originals and authorized research.

## Verify

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```


## Container development


See [PROJECT_SPEC.md](PROJECT_SPEC.md), [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and [PROGRESS.md](PROGRESS.md).

## Contact prospects and configure channels

From **Prospect CRM**, open a shortlisted prospect and choose **Contact prospect** to prepare a draft. Use **Settings → Integrations → View configuration** for provider-specific setup. See **INTEGRATIONS.md** for the full connection order. Apply the `prospect_outreach` migration before updating an existing authenticated workspace.
