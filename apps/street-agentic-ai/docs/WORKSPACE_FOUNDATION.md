# Workspace foundation

## Current behavior

- Create a workspace with a required name and optional description.
- Select among active workspaces.
- Rename an active workspace.
- Archive an active workspace without physically deleting its stored record.
- Persist local workspace metadata in browser `localStorage` using a versioned storage key.
- Render navigation/status surfaces for agents, providers, knowledge, integrations, operations, and security.

## Persistence boundary

The current browser store is deliberately local-only. It is not an authenticated multi-user workspace service and must not be represented as real-time or cross-device synchronization. The next persistence phase must use a reviewed server-side identity boundary and an approved database schema, with organization/workspace membership checks on every read and write. No production database or existing data was migrated for this feature.

## Next integration gates

1. Verify the supported Open Connect identity/session exchange for the new app origin.
2. Approve a durable workspace schema and migration/backup/rollback plan.
3. Implement server functions with authorization derived from the verified session, not a browser-supplied owner ID.
4. Add cross-workspace negative tests before enabling shared data.
5. Connect the existing Open Connect gateway and MCP endpoint using server-only credentials and existing authorization contracts.
