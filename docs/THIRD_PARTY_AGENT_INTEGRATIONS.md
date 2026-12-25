# Third-party agent ecosystem integrations

## Deployment status

The five upstream projects are catalog candidates only. Their catalog records are stored in Cloudflare D1 (open-connect-db) and use metadata-only installation with review_required, verified=false, and executable=false. They are not installed, launched, or trusted as runtime dependencies.

The production D1 records were seeded and read back successfully on 2026-12-25. The idempotent source migration is cloudflare/d1/migrations/0001_marketplace_candidates.sql. Authentication and MCP OAuth remain on the existing Open Connect Clerk production application; the open-connect.site Clerk domain and MCP server are configured.

## Integration map

| Upstream project | Open Connect role | Compatibility | Current gate |
|---|---|---|---|
| [NowAIKit ServiceNow MCP](https://github.com/aartiq/servicenow-mcp) | Optional external MCP connector | Upstream MCP server | GitHub reports NOASSERTION; verify license, endpoint terms, per-user auth, ServiceNow roles, write approvals, and audit logs |
| [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) | Optional external OpenAI-compatible model gateway | Self-hosted HTTP /v1 API | MIT source license; upstream says personal experimentation only. Review provider terms, quotas, key storage, and data egress before production use |
| [Raven](https://github.com/EverMind-AI/Raven) | Optional isolated agent runtime | Python 3.12+; separate runtime and web UI | Apache-2.0; critical-risk review for tool execution, filesystem/network access, sandboxing, and credential isolation |
| [Google ADK Go](https://github.com/google/adk-go) | External Go agent SDK | Go 1.26.12+ | Apache-2.0; review dependencies, provider credentials, and deployment compatibility |
| [Google ADK Python](https://github.com/google/adk-python) | External Python SDK | Python 3.11+ | Apache-2.0; review dependencies, provider credentials, and deployment compatibility |

## Adoption boundaries

### ServiceNow MCP

Use the existing remote-MCP connector path only after upstream license and authentication review. Prefer per-user authorization and least-privilege ServiceNow roles. Keep write operations behind approval policy. Do not copy upstream implementation code into this repository.

### FreeLLMAPI

Treat as optional and user-managed, not a default provider. Do not promise third-party free-tier availability, route sensitive data to unreviewed providers, or enable paid fallback. Resolve the upstream personal-experimentation limitation before production adoption.

### Raven

Keep Raven in a separately isolated runtime. Do not install its dependencies into the Open Connect web application or grant unrestricted credentials, repository, file, or production access. Any bridge requires scoped credentials, tool allowlists, sandboxing, audit logs, and human approval.

### Google ADK Go and Python

Treat both as developer SDK options for agents deployed outside the Open Connect core. A future adapter can register agent endpoints through existing connector interfaces after protocol, dependency, identity, and data-egress tests. The SDKs are not hosted agent services.

## Release and review sequence

1. Keep the Cloudflare D1 migration and registry contract test in source control.
2. Confirm the five D1 rows remain review_required, verified=0, and executable=false.
3. Complete independent license and security reviews against exact upstream versions and content hashes.
4. Implement one integration at a time in a separate PR with isolated tests.
5. Enable install or execution only after the resource approval checks pass.

## Platform boundary

For these five candidates, Cloudflare D1 is the catalog metadata store and Clerk is the identity/OAuth provider. Docker Hub is used only for the separately validated control-plane container image. No Supabase migration, database credential, or Supabase runtime dependency is introduced by this feature.

The existing general Marketplace/library code still contains legacy Supabase-backed operations; this change does not claim that the entire Open Connect application has completed a Supabase-to-D1 migration.