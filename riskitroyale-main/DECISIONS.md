# Architecture and source decisions

| Decision | Basis |
| --- | --- |
| Next.js App Router, React, TypeScript, Tailwind and Supabase | Matches the supplied preferred foundation. A custom design system keeps core components small. |
| Private app with authenticated Supabase and an explicit development mode | Keeps fixture exploration independent of workspace access. Development edits are stored in that browser. |
| Workspace-owned operational entries with typed category fields | Supports shared mission, task, opportunity, decision and note workflows. Database constraints bind mission links and dependencies to their workspace. |
| Self-service login, administrator-provisioned membership | The application serves a private marketing team. Authenticated users without membership see an access request state. |
| Least-privilege integration preferences | Workspace roles can record a configuration request. Credentials stay server-side for future adapters. |
| Provisional source seed | The brief provides a 14-day outline and a named shortlist. The two original strategy PDFs are pending. Source excerpts cite sections of the brief and omit unavailable page numbers. |
| Dedicated approval fields | Leadership decisions and compliance clearance are database restricted. Market Maze records require both for activation. External actions need their own durable approval model. |
| Remove sign-in and serve development fixtures to every visitor (10 December 2026) | Owner request. Real workspace data was only reachable through a signed-in Supabase session, so the open build shows fixtures and stores edits in the browser instead of exposing the database to anonymous visitors. This sets aside the AGENTS.md rule on server-side workspace authorization until an authenticated build returns. |
