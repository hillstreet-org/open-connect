# Agent toolkit adapter registry

This registry describes upstream projects that Open Connect may adopt through the unified toolkit center. It is deliberately separate from the Skills/MCP marketplace resource crawler: an application repository is not necessarily a collection of installable `SKILL.md`, MCP or plugin manifests.

## Operating model

- Cloudflare Workers remain the control plane: identity, D1 metadata, routing, policy, approvals, audit and orchestration.
- Coding-agent runtimes and stateful services execute in isolated server runtimes; they are not forced into Workers.
- Desktop applications remain owner-managed clients and connect through explicit, documented interfaces.
- Skills and harness bundles are ingested as metadata first. Scripts, hooks and commands are never executed during discovery.
- Every upstream is pinned to a reviewed commit. Updating a pin requires a new review and regression run.
- All entries start disabled, non-installable and non-executable. Repository-level license metadata is not sufficient to establish the license of every file or dependency.

## Adapter inventory

| Adapter | Contract | Execution boundary | Intended use |
|---|---|---|---|
| OpenCode | `coding_agent` | Isolated server runtime | Coding agent, model providers, tools and MCP |
| CC Switch | `desktop_configuration` | Owner-managed desktop | Provider profiles and client configuration |
| Ponytail | `skill_bundle` | Isolated agent runner | Engineering workflows |
| ECC | `harness_bundle` | Isolated agent runner | Skills, rules, commands and hooks |
| Addy Osmani Agent Skills | `skill_bundle` | Compatible agent hosts | Engineering skill library |
| Paperclip | `orchestration_service` | Isolated server runtime | Agent organization and task orchestration |
| Claude-Mem | `memory_provider` | Isolated memory service | Persistent session memory |
| Taste Skill | `skill_bundle` | Compatible agent hosts | Frontend design guidance |

The exact upstream commit, branch and adapter metadata are maintained in `config/agent-toolkit-adapters.registry.json`.

## Promotion gates

A registry row is not an installation approval. Before enabling any adapter, the implementation must:

1. Review the pinned source, license file, dependency manifests, release provenance and relevant subpackage licenses.
2. Produce an SBOM and run dependency, secret, malware and static-analysis checks.
3. Define a narrow adapter contract, supported versions and health probe.
4. Test identity propagation, per-user ownership, workspace sharing grants, revocation and audit events.
5. Verify that secrets are injected only server-side through the dedicated vault boundary.
6. Test tenant isolation, data retention/deletion and safe logging.
7. Run compatibility, failure, rollback and resource-limit tests in an isolated environment.
8. Enable the adapter only after all gates pass; keep production rollout reversible.

## Langfuse observability

Langfuse is an observability sink, not the source of truth for project memory or authorization. The Codex plugin's Stop hook uploads a trace after a turn. Treat captured prompts and tool inputs/outputs as potentially sensitive. Do not send credentials, private evidence, personal records or unredacted customer data. Use a dedicated project, restricted API key, retention policy and data filters. The leaked key previously shared in chat must be revoked and replaced before any upload is enabled.

For the Open Connect runtime, implement server-side trace spans around request, agent, model and tool boundaries. Use a request-scoped trace ID and non-sensitive user/workspace pseudonyms. Flush within the runtime's supported lifecycle; never block the user request on optional telemetry. Telemetry failures must fail open for product execution but be visible through Sentry/health metrics. Keep secrets out of spans and verify redaction with automated tests.

## Status

This registry is a metadata and governance foundation. It does not claim that these upstream applications have been installed, deployed, authenticated, integrated into the UI, or validated in production. Those require separate adapter implementations and environment-specific verification.
