# Shared Brain Governance

## Isolation
- Scope every record and retrieval by organization, workspace, project, task, and run.
- HoopStreet, HillStreet internal operations, and KobePlay client operations are separate workspaces.
- Never expose private staff, salary, credentials, client records, or one project's private context to another agent without an explicit grant.

## Write policy
- Read-only by default for new provider adapters.
- Agents may draft and stage knowledge updates.
- Only approved writers may commit canonical knowledge.
- Preserve source evidence and history; never silently replace a canonical record.

## Secrets
- Store credentials only in approved secret stores and provider-native secret managers.
- Never sync `.env`, auth/session databases, SSH keys, tokens, browser profiles, keychains, cookies, or provider configuration files through a general knowledge sync.
- Knowledge contains opaque references only, with provider, owner, environment, consumer and rotation status.

## Conflict and deletion
- Content-address records and keep immutable revisions.
- Quarantine concurrent edits for human resolution.
- Deletions require explicit approval and create an auditable tombstone.
- No agent may propagate a delete across clients based solely on a missing local file.

## Cost and availability
- Preserve free-first / no-unapproved-spend policy.
- Bound concurrency, retries, file sizes, and API usage.
- A device-local agent is not considered 24/7 when its device sleeps or disconnects.
- The cloud control plane must expose health and degraded states rather than claiming universal availability.
