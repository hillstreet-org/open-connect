# HillStreet Shared Knowledge Index

Status: design and local repository scaffold. This folder is a curated index and home for cross-project knowledge records; it is not a second database or a copy of every project's documentation.

## Authority model

1. GitHub repositories are authoritative for source code, issues, pull requests, release history, and repository-specific engineering instructions.
2. Open Connect is the canonical control plane and registry for agent identities, provider adapters, task routing, policy, correlation IDs, and cross-project context references.
3. The existing Open Connect Supabase `open_connect` schema is the operational system of record for structured knowledge metadata, tasks, approvals, and audit events, subject to current RLS and migration verification.
4. The existing Databricks `hillstreet` knowledge index is a governed retrieval/analytics mirror. It must not become a competing write authority.
5. Open Box is the artifact and file plane. Store file bytes once; use metadata and content hashes to reference them elsewhere.
6. Backblaze B2 is an encrypted recovery target only after both buckets are Private and new bucket-scoped keys are installed. It is not an active sync target yet.
7. This repository's `knowledge/` directory stores human-reviewed cross-project indexes, architecture decisions, operating policies, and pointers. It must not duplicate whole Notion, Drive, Databricks, or project repositories.

## Knowledge taxonomy

- `architecture/`: cross-project architecture and service ownership.
- `projects/`: project indexes and links to canonical repositories.
- `agents/`: agent identity, capability, adapter and handoff contracts.
- `integrations/`: provider connection and interoperability records.
- `policies/`: source-of-truth, access, security, retention and approval rules.
- `decisions/`: dated architecture decision records (ADRs).
- `runbooks/`: operational procedures and recovery instructions.
- `operations/`: health, sync, reconciliation and release procedures.
- `archive/`: superseded records retained for audit; never silently deleted.

## Record format

Every durable record should include: status (CONFIRMED, PROPOSED, BLOCKED, SUPERSEDED), owner, date, source/evidence, scope, decision or procedure, dependencies, security classification, and next review date. Secrets are never records: store only an opaque secret reference, owner, environment, and status.

## Conflict resolution

- Do not overwrite a newer record with an older client copy.
- Use immutable revisions, content hashes, source timestamps, and explicit conflict records.
- Never use last-write-wins for destructive or security-sensitive data.
- Deletion is a tombstone plus review; it is not propagated automatically between agent clients.
- If two agents disagree, retain both claims with provenance and route the conflict to a human owner.
- Every write carries organization, workspace, project, task, run, actor, and correlation identifiers.

## Agent onboarding

Agents consume a minimal project-scoped context packet from Open Connect. They do not receive a wholesale dump of every project or every other agent's private workspace. Provider adapters are enabled only after authentication, least-privilege scopes, a round-trip test, and audit logging are verified.

See `../docs/OPEN_CONNECT_AGENT_COLLABORATION.md`, `../docs/MULTI_AGENT_DEVELOPMENT_PROTOCOL.md`, `../docs/AI_BRAIN_REALTIME_SYNC.md`, `../docs/UNIFIED_AGENT_BRAIN.md`, and `../docs/AGENT_PROVIDER_MATRIX.md`.
