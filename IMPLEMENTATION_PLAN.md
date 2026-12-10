# Implementation plan

| Phase | Implementation and acceptance |
| --- | --- |
| 0 Discovery | Inspect workspace, tools and attachments. Record absent PDFs and deployment dependencies. |
| 1 Foundation | Bootstrap Next.js, Supabase Auth and RLS. Deliver workspace shell, command center, mission and task persistence, source provenance and the brief-derived shortlist. Reconcile the two original PDFs once supplied. |
| 2 Strategy | Integrate mission views, daily briefing, capture and focus mode, opportunity scoring and decision records. Add editable scoring weights, experiment-specific fields, operational diagnostics and verified source roadmap. |
| 3 AI Workforce | Add bounded Z.ai adapter verified against official documentation, a provider contract, role-specific tool permissions and persisted usage, requisites and outputs. Add approved document retrieval and conversational UI after ingestion is verified. |
| 4 Automation | Define typed workflow versions and validate their topology. Add a durable scheduler and worker, resumable approvals, idempotency, retry state and execution logs. |
| 5 Marketing Ops | Expand CRM pipeline, content and approval lifecycle, asset and character vault, calendar and consent-aware community workflows. |
| 6 Analytics and integrations | Introduce signed event ingest, deduplication, identity mapping, attribution, retention, approved expenses and integration health. |
| 7 Hardening | Complete source reconciliation, email recovery tests, end-to-end approval checks, accessibility and performance review, production configuration and deployment acceptance. |

Phase 1 depends on the original PDFs for strategy verification. The first screens and independent Phase 2 functionality can run with the brief and workspace records. Approval and compliance policies govern later actions that affect external systems.

The CRM now supports the first-contact workflow. Follow-up history, mailbox sync and provider-mediated delivery remain in Phase 5.

Sign-in was removed on 10 December 2026 at the owner's request, so the running build is an open fixture demonstration. Restoring Supabase Auth, RLS-backed persistence and server actions from git history is now a prerequisite for the persistence and approval acceptance in Phases 1 to 7.

The Launch Sprint board was added on 10 December 2026 with the Execution Appendix A2 and A3 rows and a manually entered day-14 gate. Replacing the manual captain numbers with server-confirmed finishers and D7 returners depends on the game telemetry integration.
