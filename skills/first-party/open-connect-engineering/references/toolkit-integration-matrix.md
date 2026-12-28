# Toolkit integration and release matrix

This reference provides the deeper checks for onboarding engineering skills, plugins, MCP servers, coding-agent runtimes, and browser automation into Open Connect.

## Source and license review

| Evidence | Minimum acceptable proof | If missing |
|---|---|---|
| Canonical source | Official repository or vendor documentation | Do not treat search snippets as provenance |
| Immutable revision | Full commit SHA or immutable release digest | Keep candidate disabled |
| License | License file at the pinned revision plus relevant asset/dependency notices | Do not redistribute content |
| Scope | Exact files/features intended for reuse | Do not mirror the whole repository |
| Security | Dependency inventory, executable-file scan, install scripts, hooks and network behavior reviewed | Metadata only |
| Maintenance | Last update, issue activity, supported versions and known advisories | Mark maintenance risk |

A license badge, package-manager label, README statement, or upstream popularity is not a substitute for checking the actual license and the files being redistributed. Keep provenance attached to every imported item.

## Runtime compatibility

| Target | Suitable content | Common incompatibility |
|---|---|---|
| Cloudflare Worker | Fetch-based request handlers, Web APIs, bounded CPU and storage bindings | Child processes, native binaries, unrestricted filesystem, persistent daemons, full browser automation |
| Isolated Node runner | Node-compatible CLIs, subprocesses, Playwright with managed browser runtime | Long-lived credentials, unbounded shell, cross-tenant workspace reuse |
| Owner-managed desktop | Desktop UI integrations, local IDE configuration, hardware-bound features | Silent mutation of private app databases or local secrets |
| Compatible agent host | Provider-neutral `SKILL.md`, prompt templates and declared host capabilities | Assuming every host implements the same tool schema or lifecycle |
| Remote MCP service | Verified Streamable HTTP/SSE endpoint, auth metadata, scoped tools | Guessed endpoint, implicit auth, overbroad scopes, missing tenant enforcement |

For example, a toolkit whose CLI requires Node.js 22+, Git, and Playwright belongs in a separately isolated Node runner. Its skill text can be portable while its CLI remains optional and disabled. Never run such a CLI inside the Cloudflare Worker request path.

## MCP and OAuth verification

Before declaring a ChatGPT plugin or agent host connected, verify all of the following from the live service or its official configuration:

1. Exact MCP URL and transport.
2. Protected-resource metadata points to the expected resource URI and authorization server.
3. Authorization-server metadata exposes a supported authorization-code flow and token endpoint.
4. Client registration mode is actually supported by the authorization server; do not assume DCR or CIMD.
5. Requested scopes are least-privilege and accepted by the server.
6. Token issuer, audience, expiry, signature and subject are validated server-side.
7. CORS and preflight behavior support the intended client.
8. Tools are enumerated from the live MCP server and their schemas match their declared risk.
9. Tenant isolation and audit behavior are tested with separate test identities.
10. No client secret, access token, refresh token, or private key is packaged in plugin files.

If metadata cannot be fetched or an OAuth handshake cannot be completed, mark the connection `verification_pending`. Do not guess the auth mode or silently downgrade to unauthenticated access.

## Capability risk tiers

- **Tier 0 — discovery:** catalog search, source metadata, documentation and health status.
- **Tier 1 — read:** scoped read of approved resources and project state.
- **Tier 2 — reversible write:** create/update a draft, branch, issue, or preview artifact with audit logging.
- **Tier 3 — sensitive write:** change credentials, permissions, billing, public visibility, production configuration, or publish externally. Require explicit per-action approval.
- **Tier 4 — destructive:** delete data, revoke access, overwrite production state, or irreversibly migrate. Require explicit confirmation, backup proof, and rollback plan; otherwise do not execute.

An adapter must declare its highest possible tier, not merely its default operation. Tool descriptions and server enforcement must agree.

## Release evidence record

Record one row per gate:

| Gate | Evidence fields |
|---|---|
| Source review | URL, commit, license, reviewer, date, excluded files |
| Package validation | manifest schema, skill paths, archive inspection result |
| Contract tests | test names, cases, pass/fail, commit SHA |
| Security tests | secret scan, dependency scan, auth checks, tenant-isolation result |
| CI | workflow run URL, required check names, conclusion |
| Preview | deployment ID/URL, smoke checks, observed health |
| Production | approval reference, deployment ID, post-deploy health, rollback reference |

A missing value remains pending. Do not convert missing evidence into an assumed pass.
