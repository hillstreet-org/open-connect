# Third-party agent ecosystem integrations

## Status

The five requested upstream projects are registered as **marketplace candidates only**. They are visible as metadata with `review_required`; none is verified, installable, executable, or a production dependency of Open Connect.

This is intentional. Open Connect's resource policy requires separate license and security review before a candidate can become installable. The Supabase migration sets `verified = false`, `published = true`, and `executable = false`, and uses `ON CONFLICT DO NOTHING` so an existing human review decision is never overwritten.

## Integration map

| Upstream project | Open Connect role | Compatibility | Current gate |
|---|---|---|---|
| [NowAIKit ServiceNow MCP](https://github.com/aartiq/servicenow-mcp) | Optional external MCP connector | Hosted MCP endpoint is documented by upstream; local package requires Node.js 20+ | GitHub reports `NOASSERTION`; verify license, endpoint terms, per-user auth, ServiceNow roles, write approvals, and audit logs |
| [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) | Optional external OpenAI-compatible model gateway | Self-hosted HTTP `/v1` API | MIT source license; upstream says personal experimentation only. Review provider terms, quotas, key storage, and data egress before any production use |
| [Raven](https://github.com/EverMind-AI/Raven) | Optional isolated agent runtime | Python 3.12+; separate runtime and web UI | Apache-2.0; critical-risk review for tool execution, filesystem/network access, sandboxing, and credential isolation |
| [Google ADK Go](https://github.com/google/adk-go) | External Go agent SDK | Go 1.26.12+ | Apache-2.0; review dependencies, provider credentials, and deployment compatibility |
| [Google ADK Python](https://github.com/google/adk-python) | External Python agent SDK | Python 3.11+ | Apache-2.0; review dependencies, provider credentials, and deployment compatibility |

## Recommended adoption boundaries

### ServiceNow MCP

Use Open Connect's existing remote-MCP connector path only after the upstream license and authentication model have been reviewed. Prefer per-user authorization and least-privilege ServiceNow roles. Keep write operations behind the existing approval policy. Do not copy the upstream implementation into this repository.

### FreeLLMAPI

Treat it as an optional, user-managed model gateway rather than a default provider. It can be evaluated through a custom OpenAI-compatible base URL after review. Do not promise third-party free-tier availability, route sensitive data to unreviewed providers, or enable paid fallback. Its upstream personal-experimentation limitation must be resolved before production adoption.

### Raven

Keep Raven as a separately isolated agent runtime. Do not install its dependencies into the Open Connect web application or grant it unrestricted access to credentials, repositories, files, or production deployments. Any future bridge must use scoped credentials, explicit tool allowlists, sandboxing, audit logs, and human approval for consequential actions.

### Google ADK Go and Python

Treat both as developer SDK options for agents deployed outside the Open Connect core. A future adapter can register agent endpoints through existing Open Connect connector interfaces after protocol, dependency, identity, and data-egress tests. The SDKs themselves are not marketplace-hosted agent services.

## Release and review sequence

1. Merge the registry and append-only migration through the protected review process.
2. Deploy the migration through the repository's existing Supabase migration workflow.
3. Confirm all five rows appear in the marketplace with `review_required`, `verified=false`, and `executable=false`.
4. Complete independent license and security reviews against exact upstream versions and content hashes.
5. Only then consider a separate implementation PR for a specific connector or SDK adapter. Do not bulk-import upstream source code.
6. Publish or enable installation only after the resource approval checks pass.

No credentials, API keys, paid provider dependencies, or upstream executable source are added by this catalog change.
