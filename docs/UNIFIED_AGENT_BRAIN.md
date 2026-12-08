# HillStreet Unified AI Brain

**Status:** PARTIALLY PREPARED. The architecture and knowledge index are in place. Provider write paths, B2 operation, real-time delivery and project isolation still require end-to-end verification.

## Objective

Provide one governed, project-aware knowledge and collaboration plane for ChatGPT/Codex, Claude Cowork/Code, OpenCode, Qoder, Teamily, Hermes Agent, OpenClaw, Devin and CC Switch without forcing every client to share a local filesystem or copying every source into a new database.

## Canonical architecture

| Plane | Canonical responsibility | Authority |
|---|---|---|
| Open Connect | Agent registry, MCP/API gateway, task routing, policy, identity scope, correlation IDs, approvals, audit | Control plane |
| Open System | Agent execution, supervisors, isolated workers and scheduling | Execution plane |
| Supabase open-platform / open_connect | Structured operational knowledge metadata, task/run state, approvals, audit and scoped memory, subject to RLS validation | System of record |
| Databricks `hillstreet` knowledge index | Governed retrieval, vector/search analytics and derived knowledge mirror | Read/analytics mirror; not a second write authority |
| Open Box | File bytes, artifacts, object metadata, content hashes and manifests | Artifact plane |
| GitHub | Source, issue/PR/release history, repository instructions and code review | Source-code authority |
| Backblaze B2 | Private recovery copies and approved knowledge artifact bytes | Object storage. Open Connect governs project access and Open Box supplies authorized reads. |

Existing Open Connect provider registry and agent-collaboration documents remain canonical. This document clarifies how the clients fit together; it does not introduce a competing gateway or memory database.

## Agent client roles and boundaries

- ChatGPT: interactive planning, review, approved tool use and context retrieval through the supported Open Connect connector/MCP path.
- Codex: repository-aware engineering using `AGENTS.md`, issue-scoped branches, tests, PRs and evidence.
- Claude Code / Cowork: engineering and workspace tasks using `CLAUDE.md`, supported MCP/API integration and project-scoped context. Do not assume Cowork and Code share identical extension or filesystem capabilities.
- OpenCode: coding agent using repository instructions and its supported MCP/provider configuration.
- Qoder: coding workspace; use the shared context adapter only after its MCP/API/file-context capability is verified.
- Teamily: team/agent workspace; connection and write capability require provider-specific verification.
- Hermes Agent: supervisor/worker runtime associated with Open System; use scoped task envelopes and opaque credential references.
- OpenClaw: separate agent runtime; integrate through its authenticated gateway or MCP adapter after auditing scope. Preserve its existing `~/.openclaw` data and credentials.
- Devin: remote engineering worker; use its supported task/API integration only after account and project permissions are verified.
- CC Switch: model/provider selection and routing utility, not an independent knowledge database. Share approved provider routing policy, never export tokens or local auth state.

No client is granted global read/write access by virtue of being installed locally.

## Shared knowledge contract

Every canonical record has:
- immutable record ID and revision;
- organization, workspace, project, task and run scope;
- title, type, body or artifact reference;
- source URI/repository/commit/provider and evidence timestamp;
- authoring agent/user and reviewer;
- content hash and parent/supersession references;
- classification and access policy;
- created/updated timestamps and status.

Supported record types: project brief, architecture decision, runbook, design note, engineering lesson, agent handoff, task summary, integration status, incident record and artifact manifest.

Chat transcripts and agent summaries are candidate inputs, not automatically trusted memory. Extract facts with provenance; retain uncertain or conflicting claims as unverified.

## Context retrieval and handoff

1. Resolve user, organization and workspace identity.
2. Resolve the target project and task.
3. Retrieve only relevant project instructions, decisions, runbooks and artifact references.
4. Enforce RLS and provider scopes before returning context.
5. Build a context packet with citations, source revisions and freshness.
6. Assign one task owner and lock affected repository paths.
7. Delegate to one or more authorized agents only where tasks are independent.
8. Require structured output, tests and evidence.
9. Peer review and human approval where policy requires it.
10. Write approved, non-sensitive reusable findings back with provenance.

## Conflict-safe synchronization

The existing Mac `.agent-sync` implementation is not approved for production use: its local status output records a missing dependency, its algorithm is last-write-wins, and its reconciliation path can propagate deletes. Do not load its LaunchAgent or enable its two-way sync until it is redesigned and tested.

Required replacement semantics:
- append-only revisions and content hashes;
- compare-and-swap on expected revision;
- explicit conflict objects for concurrent changes;
- tombstones only after approval;
- no cross-client delete propagation from a missing local file;
- idempotency keys and replay-safe event handling;
- bounded retry and dead-letter reporting;
- local cache is disposable and never the only copy;
- offline changes queue until authenticated reconciliation;
- sync status includes last successful pull/push, pending count, conflict count and error.

## Folder and artifact organization

The `knowledge/` tree is the cross-project curated index. Project source and detailed docs stay in their own repositories. Do not copy full docs or raw data into every agent home directory.

Recommended object key shape in Open Box and later B2 snapshots:

`<workspace>/<project>/<classification>/<record-type>/<yyyy>/<mm>/<record-id>/<revision>-<content-hash>.<ext>`

Examples of classification: `public`, `internal`, `confidential`, `restricted`. Never put secret values in paths or manifests.

The [B2 upload and knowledge runbook](./B2_UPLOAD_AND_AGENT_KNOWLEDGE.md) defines the one-way Mac pilot, private archive and curated knowledge paths, and the cloud reader. Agents retrieve approved material on demand through project-scoped tools.

## Security and isolation

- Keep restricted client systems outside shared agent context, synchronization and backup scopes.
- Preserve private staff/payroll and client boundaries.
- No general sync of .env, provider auth, session DBs, SSH keys, browser profiles, keychains, cookies, tokens or private keys.
- Store only opaque secret references and status metadata in knowledge.
- New adapters begin read-only.
- Writes require explicit capability grants and audit events.
- Production, billing, credential rotation, access control, deletion and irreversible actions require human approval.
- Keep the existing free-first/no-unapproved-spend policy.

## Deployment gates

The shared brain is not production-ready until:
1. Supabase schema, migrations and RLS are inspected and verified.
2. Existing Databricks index and Open Box integration are reconciled with the same record IDs and provenance.
3. Provider adapter health and permissions are individually verified.
4. Conflict, retry, offline, idempotency and deletion tests pass.
5. Three-agent staging handoff succeeds with project isolation.
6. Backup snapshots are private, encrypted and restorable.
7. Production deploy and health checks pass.

## Current evidence and blockers

- Confirmed local client footprints: `.claude`, `.codex`, `.opencode`, `.qoder`, `.teamily`, `.hermes`, `.openclaw`, `.devin`, `.cc-switch`.
- Existing Open Connect collaboration registry already lists ChatGPT, Claude and Hermes providers.
- Existing Open Connect docs already define a collaboration workflow and task/approval/audit contract.
- Local `.agent-sync` exists but is not healthy and is not loaded as an active LaunchAgent in the audit.
- B2 requires active account access, verified private destinations, scoped replacement credentials, confirmed cost limits and a successful pilot restore before scheduling.
- Provider API/MCP scopes, shared context round-trips, cross-project RLS and production runtime health remain to be verified.

## Definition of done

A client is marked CONNECTED only after authentication, least-privilege scope, context retrieval, task creation, artifact write/read, audit event and revocation tests pass. A workspace is marked PRODUCTION only after isolation, conflict handling, restore, rollback and health checks pass.
