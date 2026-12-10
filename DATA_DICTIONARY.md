# Data dictionary

| Table | Purpose and keys |
| --- | --- |
| workspaces | Workspace identity, display name and creation time. |
| workspace_memberships | Composite workspace and Supabase Auth user key, with the server-enforced workspace role. |
| entries | Mission, task, opportunity, decision or note. Contains outcome fields, dates, AED budget, effort minutes, approvals, scores and links. Each relationship carries a matching workspace key. |
| sources | Source title and availability per workspace. Stable keys identify the brief and the two pending PDFs. |
| strategy_milestones | Workspace roadmap milestones by horizon and day. The brief-provided sprint is Provisional. |
| source_citations | Page or section, verbatim excerpt, original terminology, UTC import time and verification. Targets one milestone, prospect or operational entry. |
| prospects | Approved shortlist candidates keyed by normalized source name. Each candidate has one record, including multiple categories or references where applicable. |
| prospect_outreach | One draft and initial-contact status per prospect, scoped by workspace. Stores the public destination, its source, basis, message and revision. |
| integration_preferences | Requested integration configuration per workspace and provider. A request is independent of live integration status. |
| audit_events | Append-only operational events containing actor, state transitions and UTC timestamp. |

Operational due dates are calendar dates shown in Asia/Dubai. Database event timestamps use PostgreSQL timestamptz. Pending verified game metrics stay unavailable until their data contracts and pipelines are implemented. Monthly active players will count unique verified players in the modeled monthly window using server-side product activity and verified identity mappings.
