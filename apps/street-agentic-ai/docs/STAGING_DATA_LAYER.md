# Street Agentic AI — staging data layer

## Provisioned

The staging Worker now has the `STREET_AGENTIC_DB` D1 binding pointed at the existing `open-connect-db-staging` database. Migration `0001_street_agentic_core.sql` was applied remotely and the following isolated `sai_*` tables were verified in that staging database:

- `sai_workspaces`, `sai_workspace_members`
- `sai_projects`, `sai_agents`, `sai_providers`
- `sai_knowledge_sources`
- `sai_agent_sessions`, `sai_session_events`
- `sai_tasks`, `sai_audit_events`
- `sai_schema_migrations`

All tenant-owned tables carry an owner identifier and workspace scope. Membership and foreign-key relationships are explicit. Provider credentials are represented only by `credential_ref`; plaintext credentials must never be written to D1, KV, client state, logs, or audit payloads.

## Environment boundary

- Staging only: `open-connect-db-staging` (`84f6127c-4d6c-41b9-9217-a29555c2df24`).
- The production database `open-connect-db` was not modified.
- Existing shared tables and Marketplace records were not altered.
- No Supabase data was deleted, disabled, or migrated.
- No new packages were installed.

## Application integration still required

The initial app still uses browser-local workspace persistence. Before enabling D1-backed reads or writes, implement and test server-only handlers that:

1. Verify Clerk session/JWT server-side using the configured issuer/JWKS and audience policy.
2. Derive `owner_user_id` from the verified token; never accept it from request JSON.
3. Check `sai_workspace_members` on every workspace-scoped operation.
4. Use prepared D1 statements and strict input schemas.
5. Emit audit events for mutations and denied access.
6. Keep workspace creation, membership changes, and project creation transactional where supported.
7. Add R2 object operations only after private bucket policy, object-key scoping, size/type limits, and malware scanning are defined.

Do not enable production routing or claim cross-device sync until these checks and negative authorization tests pass.
