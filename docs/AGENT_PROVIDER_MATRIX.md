# Agent Provider Integration Matrix

This is an evidence-based onboarding matrix. A local directory proves a client footprint exists; it does not prove that its account is authenticated or that an API/MCP adapter works.

| Client | Local footprint observed | Existing Open Connect registry | Intended adapter | Current integration status |
|---|---|---|---|---|
| ChatGPT | Product use established | `chatgpt` | Open Connect MCP / supported connector | Registry entry exists; live context/write round-trip needs verification |
| Codex | `~/.codex` | No separate Codex row | Repo instructions + Open Connect MCP | Local client exists; separate adapter not verified |
| Claude Code | `~/.claude` | `claude` | Anthropic API/MCP + `CLAUDE.md` | Provider row exists; Code-specific round-trip needs verification |
| Claude Cowork | Import history and Claude workspace footprint observed | Uses Claude provider where supported | Supported Cowork MCP/API or project-context import | Must verify Cowork-specific support; do not assume Code parity |
| OpenCode | `~/.opencode` | No separate row | MCP + repository instructions | Local client exists; authenticated adapter not verified |
| Qoder | `~/.qoder` | No separate row | MCP/API if supported; otherwise scoped file context | Local client exists; provider capabilities unverified |
| Teamily | `~/.teamily` | No separate row | Official API/MCP/connector if available | Local footprint exists; connection and write scopes unverified |
| Hermes Agent | `~/.hermes` | `hermes` | Open System supervisor / authenticated MCP | Registry row exists; current endpoint health and auth need verification |
| OpenClaw | `~/.openclaw` | No separate row | Authenticated gateway/MCP adapter | Local runtime footprint exists; preserve existing state; integration unverified |
| Devin | `~/.devin`, `~/.devin-shared` | No separate row | Official task/API integration | Local footprint exists; provider account and API access unverified |
| CC Switch | `~/.cc-switch` and Codex model catalog | No separate row | Configuration export/import only for non-secret routing policy | Treat as model router, not a knowledge agent or memory store |

## Enablement rules

1. Do not register a provider as ready from a local folder name alone.
2. Verify official API/MCP support and current account permissions.
3. Assign a separate opaque credential reference per provider and environment.
4. Start read-only; test scoped context retrieval and audit logging.
5. Enable write access only after conflict-safe writeback, idempotency and revocation tests.
6. Never sync provider config files, OAuth sessions, tokens, cookies, or private keys.
7. CC Switch does not receive a general knowledge write adapter; it only consumes approved model-routing policy where supported.

## Required health states

- `DISCOVERED_LOCAL`: local client footprint exists.
- `REGISTRY_ONLY`: registry entry exists but no live round-trip evidence.
- `AUTH_REQUIRED`: owner must authorize the provider.
- `ENDPOINT_REQUIRED`: supported endpoint/adapter is missing.
- `READ_ONLY_VERIFIED`: auth, scoped retrieval and audit are verified.
- `WRITE_VERIFIED`: safe write, revision conflict and rollback tests pass.
- `DISABLED`: intentionally unavailable.

Never report a provider as CONNECTED or READY without evidence for the relevant state.
