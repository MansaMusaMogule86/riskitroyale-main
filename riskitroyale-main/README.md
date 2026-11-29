# Royal Intelligence

Riskit Royale’s private growth operations application. The command center, daily execution tools, roadmap, missions, tasks, Market Maze and shortlisted prospect records share a workspace backed by Supabase Auth and PostgreSQL. Settings describes the readiness of modules awaiting implementation or configuration.

## Run the application locally

Use Node 24 and pnpm 11.

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`. Use `ROYAL_LOCAL_DEMO=1 pnpm dev` to explore the dashboard without Supabase. The development workspace labels its sample operational records and saves edits in browser storage. Production builds ignore the development mode flag.

## Run with authenticated workspace data

1. Start a local Supabase project from this directory with the Supabase CLI and Docker. The CLI applies the migration and seed. Use an independently authorized staging or production project for hosted setup.
2. Populate `.env.local` with the Supabase API URL, publishable key, and application origin. Keep `ROYAL_LOCAL_DEMO=0`.
3. Create a confirmed test user in Supabase Auth. For actual users, confirm ownership of their email address through your existing identity-provisioning process.
4. Provision access by replacing the UUID below with the Auth user UUID and running the statement in the SQL editor as an administrator. Choose the role for the account. Founder, Head of Marketing and Developer require TOTP before workspace data is accessible.

```sql
insert into public.workspace_memberships(workspace_id,user_id,role)
values ('a0000000-0000-4000-8000-000000000001', '<confirmed-auth-user-uuid>', 'Head of Marketing');
```

5. Add the exact trusted app origin and its `/auth/callback` path to the Supabase Auth allowlist. Configure email delivery before using password recovery. In local Supabase, use the built-in mail catcher. Provision membership for each additional workspace separately.

The two original strategy PDFs referenced in the project brief were missing from the upload. The included seed creates the 14 provisional milestones and 17 unverified prospects from the brief and records that both original PDFs are pending. Page references and verified contacts need the originals and authorized research.

## Verify

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

For authenticated browser coverage, use a disposable Supabase instance. Set `ROYAL_E2E_LIVE=1` and the Supabase environment variables. Provision a Marketing Manager in the seeded workspace, a Read-only Viewer in a second empty workspace and a fresh Founder in the seeded workspace. Set `ROYAL_E2E_EDITOR_EMAIL`, `ROYAL_E2E_VIEWER_EMAIL`, `ROYAL_E2E_FOUNDER_EMAIL`, and a shared test-only `ROYAL_E2E_PASSWORD` before running `pnpm test:e2e`. The Founder test enrolls an authenticator. Use fresh accounts for reruns. Set `ROYAL_CHROMIUM_PATH` to use an installed Chromium binary.

## Container development

After configuring an authorized Supabase URL reachable from inside Docker, run `docker build --target development -t royal-intelligence-dev .` and `docker run --rm -p 127.0.0.1:3000:3000 --env-file .env.local royal-intelligence-dev`. Use a host-reachable Supabase address when the services are in separate containers. If your network uses a private package registry CA, pass its trust bundle with `docker build --secret id=registry_ca,src=/path/to/ca.pem --target development -t royal-intelligence-dev .`. For Vercel, use the standard Next.js build command and configure the browser-safe Supabase project values and trusted application origin on the private environment.

See [PROJECT_SPEC.md](PROJECT_SPEC.md), [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and [PROGRESS.md](PROGRESS.md).

## Contact prospects and configure channels

From **Prospect CRM**, open a shortlisted prospect and choose **Contact prospect** to prepare a draft. Use **Settings → Integrations → View configuration** for provider-specific setup. See **INTEGRATIONS.md** for the full connection order. Apply the `prospect_outreach` migration before updating an existing authenticated workspace.
