# Agent Registry and Context Contract

Open Connect's existing `config/agent-collaboration.registry.json` remains the canonical provider registry. Extend that registry only after adapter discovery and connection verification; do not create a parallel registry here.

## Common agent contract

Every participating agent must declare:
- stable provider and agent ID;
- adapter type (native API, MCP, CLI bridge, or file-context adapter);
- authentication state and opaque credential reference;
- supported capabilities and tool scopes;
- allowed organization/workspace/project scopes;
- model/provider policy and budget constraints;
- task/run correlation ID;
- input context references and output artifact references;
- idempotency key and retry policy;
- review role and approval requirements;
- health, last-success, and last-error timestamps.

## Context packet

An agent receives only:
1. task brief and acceptance criteria;
2. target project index and relevant architecture excerpts;
3. relevant decisions and runbooks;
4. allowed tools and environment;
5. dependency and conflict summary;
6. secret references (never secret values);
7. output contract and evidence requirements.

## Collaboration lifecycle

`intake → retrieve → plan → lock → delegate → execute in isolation → peer review → test → approval → merge/deploy → record evidence → curate memory`

A coordinator assigns one issue, one implementation branch, and one owner per change. Reviewers must be independent of the implementation conclusion. Production, security, credential, billing, and destructive changes require explicit approval.

## Memory writeback

Write a durable memory only when it is reusable, evidenced, and non-sensitive. Include provenance, source revision, actor, project scope, confidence, and supersession links. Chat transcripts are not automatically canonical knowledge. Agent-generated claims remain unverified until reviewed or backed by provider evidence.
