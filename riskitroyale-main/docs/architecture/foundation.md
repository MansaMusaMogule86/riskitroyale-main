# Foundation architecture

The server owns Supabase session verification, workspace selection and access checks. Next.js server actions call PostgREST with the user's scoped session. RLS protects the same operations if a user calls PostgREST directly. The client renders real workspace data, manages UI state and dispatches server mutations. An explicit development session substitutes browser-local, labeled fixtures.

Reference data lives in the normalized catalog and generated seed. Workspace members may inspect source references. Source reconciliation is an administrative import with page-level citations and explicit decisions for contradictions.
