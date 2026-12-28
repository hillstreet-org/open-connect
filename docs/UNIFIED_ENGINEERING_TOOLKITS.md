# Unified engineering toolkits

## Purpose

Consolidate engineering workflows, reusable agent skills, integration adapters and ChatGPT access under the canonical Open Connect control plane. This document describes the current staged integration contract; it does not claim every upstream runtime is installed or enabled.

## Delivery planes

- **Open Connect core:** source-pinned metadata in `config/agent-toolkit-adapters.registry.json`; discovery and approval remain governed by the existing capability and resource registries.
- **Private ChatGPT plugin:** a separate account-scoped package. It must connect only to a verified Open Connect MCP endpoint and use the server's supported OAuth flow. The plugin package must not contain credentials.
- **Reusable skills:** portable `SKILL.md` instructions with source attribution and license metadata. Skill availability does not install or execute a third-party CLI, hook, browser or runtime.

## 100x Engineer Skill adapter

- Upstream: https://github.com/DeadInternetStudios/100x-engineer-skill
- Pinned source commit: `34b7ad35d6720ff07f96c878fab83cf2f52150c2`
- License: upstream repository declares MIT; independently re-check the license file before promoting the adapter.
- Execution target: isolated Node.js agent runner, not Cloudflare Workers.
- Runtime requirements observed in upstream documentation: Node.js 22+, Git, and Playwright for browser verification.
- State: metadata registered; disabled; installation and execution require separate security and compatibility approval.

## Consolidated capability groups

1. **Engineering quality:** 100x, Superpowers, Engineering Suite, Coding Agent, Playwright and design/quality skills.
2. **Agent orchestration:** Open Connect Agent Suite, agent consent patterns, ZzzOps and approved orchestration adapters.
3. **Integration operations:** GitHub, Cloudflare, Clerk, Composio, Notion, Sentry and other separately authorized MCP providers.
4. **Reusable knowledge:** first-party Open Connect skills plus reviewed, attributed upstream skill sources.

The registry remains the authoritative inventory. Do not create duplicate resource stores for skills, plugins, tools, agents and toolkits.

## Security and enablement policy

- Default to metadata-only, disabled, and non-executable.
- Require pinned commit, license verification, source review, dependency review, runtime compatibility, tenant-isolation tests and secret-boundary tests before promotion.
- Keep provider secrets in the existing credential broker or provider vault. Registry records may contain logical credential references only.
- Expose only scoped capability handles to agents; never expose provider master credentials or vault exports.
- Keep write actions approval-gated. Production deployments, permission changes, credential changes, public posting, exports and destructive operations require explicit authorization.
- Do not install desktop tools on the owner's Mac as part of a Cloudflare deployment. Isolated server runners must be separately provisioned and cost-reviewed.

## Rollout gates

| Gate | Required evidence |
| --- | --- |
| Inventory | Existing registries, source pins and generated outputs reconciled |
| Source review | License, provenance, content and dependencies checked |
| Adapter tests | Contract, permission, tenant-isolation and secret-boundary tests pass |
| Plugin verification | Private plugin exists; its MCP tools are discoverable; OAuth and scopes are verified |
| CI | Lint, typecheck, targeted tests, full build and SSR smoke pass |
| Deployment | Preview smoke checks pass; production promotion is separately approved |

A registry entry is not evidence that a runtime is installed, a plugin is connected, or a deployment is healthy.
