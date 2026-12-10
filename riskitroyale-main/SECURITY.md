# Security

> **Current status (10 December 2026):** sign-in was removed at the owner's request. The application has no authentication, no server actions and no database connection. Every visitor gets the labelled development fixtures, and edits stay in that visitor's browser. The Supabase migrations, seed and their tests remain in `supabase/` and `tests/integration/` as the schema for a future authenticated build; the removed application code is in git history before this change. Text below that describes sign-in, sessions, roles enforced by the database or server actions describes that earlier design, not the running app.

Workspace pages verify Supabase claims and load membership before querying operational records. All public application tables enable RLS and explicitly grant necessary columns and operations. Workspace identity comes from membership. The database enforces MFA for privileged access to operational data. Profile and workspace names remain available to route a signed-in user to the MFA challenge.

| Capability | Roles |
| --- | --- |
| View operational records | Workspace members. Founder, Head of Marketing and Developer require AAL2. |
| Write tasks and notes | Workspace members with write access to tasks and notes, including Analyst, Finance Reviewer and Compliance Reviewer. Read-only Viewers can view. |
| Write missions and decisions, edit prospect notes | Founder, Head of Marketing, Marketing Manager |
| Write opportunities | Founder, Head of Marketing, Marketing Manager, Analyst |
| Record approval and compliance decisions | Founder, Head of Marketing |
| Request integration configuration | Founder, Head of Marketing, Developer |
| View audit history through the Data API | Founder, Head of Marketing, Compliance Reviewer |
| Delete operational entries | Founder, Head of Marketing, Marketing Manager |
| Provision workspace membership and import original sources | Authorized database administration |

Source and prospect imports are administrator-managed and have no application write grant. Audit triggers append actor, action, record identifier and state transitions, with database policies preventing edits through the client role. Next.js renders record text as escaped React content and validates inputs through Zod, PostgREST and SQL constraints. Session responses disable caching. Private routes instruct crawlers to omit indexing, and browsers disallow embedding.

Use exact trusted callback URLs, TLS, short JWT lifetimes, Supabase Auth rate limits, approved email delivery, and restricted production administration. Review dependency advisories and local database advisors before production setup. Later adapters need encrypted credential storage, signing and idempotency for event ingestion, spend limits, and audit logging for externally visible actions.

Outreach drafts and destinations are limited to CRM write roles. Row-level security, a composite foreign key, restricted column grants and database transitions enforce workspace scope, review, status and opt-outs. Browser handoff accepts HTTPS profiles and encoded mail links. Audit events record actor and status changes without copying the contact destination or message. The CRM does not perform provider-side delivery.


## Game round intake (added 10 December 2026)

The intake endpoint accepts writes only with the shared secret `GAME_INGEST_SECRET`, compared in constant time. The service role key is used only on the server. `game_rounds` has RLS enabled and no grants to client roles. `GET /api/game/gate` is public and exposes aggregate counts per captain code; restore sign-in before treating those numbers as confidential. Player ids should be pseudonymous identifiers, not Telegram handles or contact details.
