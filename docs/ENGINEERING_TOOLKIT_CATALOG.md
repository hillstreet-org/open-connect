# Engineering toolkit catalog

This catalog records the ChatGPT apps and reusable skill sources explicitly nominated for Open Connect integration. It is an inventory and routing specification, not proof that an app account is connected, that its private implementation may be redistributed, or that its tools are already exposed by Open Connect.

## Integration rules

- Keep ChatGPT app references, portable skills, MCP servers, executable runtimes, and Open Connect capability handles as separate resource types.
- Prefer invoking a connected provider through its supported app/MCP interface. Do not copy private plugin code or scrape credentials from app configurations.
- Import only skill instructions whose source and license permit redistribution. Otherwise register a source reference and route to the user's installed skill.
- Each Open Connect tool must declare provider, operation, read/write level, risk tier, required scopes, tenant boundary, audit event, timeout/rate limit, and rollback behavior.
- Default to discovery/read-only. Write operations require per-action approval; sensitive or destructive operations remain disabled until separately reviewed.
- Do not treat a ChatGPT app ID as an API credential, MCP server URL, or stable provider account ID.

## Nominated toolkit groups

| Toolkit | Intended role in Open Connect | Integration form | Current evidence |
|---|---|---|---|
| 100x Engineer Skill — `plugins_6b324f9b23908191b8eefbbcf2ccb6c4` | Multi-stage engineering workflow, independent review, evidence capture | Portable skill bundle plus optional isolated Node runner | Upstream repository and MIT license inspected; pinned source commit `34b7ad35d6720ff07f96c878fab83cf2f52150c2`; CLI remains disabled. |
| Engineering Suite — `plugins_6aa191da1fc481918b1b2cdf6adf2f7b` | TDD, API/interface design, browser testing, brand/design skills | Skill routing; no private implementation copying | Skill references available in this ChatGPT session; provider-side tool connection not verified. |
| Engineering Project OS — `plugins_6aa793523ba481918ea921c5438d98c9` | Project lifecycle, delivery tracking, project operating model | App/MCP adapter only after tool discovery | User-supplied app reference; source, schemas, and connection not yet inspected. |
| pstack — `plugins_6a85a87df50c8191bd7f010bb7b17794` | Architecture, blast-radius analysis, engineering review | Skill routing and optional provider adapter | Skill references for architect, blast-radius, and bro are available; provider tools not verified. |
| Open Connect Integrations Skills — `plugins_6ac2b2df21708191a6e9506c5de66512` | Provider-specific integration and CLI workflows | Skill catalog plus separately authorized provider connectors | Installed skill bundle is discoverable; each provider connection and action schema must be checked independently. |
| Open Connect Agent Suite — `plugins_6b07c9c7c7b881919e02144fcde344be` | Agent orchestration, autonomy, delivery, automation lifecycle | First-party skill bundle and Open Connect-native capability handles | First-party skills are available; server-side tool coverage remains a separate implementation task. |
| Agent Consent Patterns — `plugins_6a57e2f62e2c8191aeac164304baa879` | Scoped grants, action previews, authority boundaries, receipts | First-party design skill; reusable UI patterns after license/source review | Skill content inspected; use least privilege, visible revocation, and action receipts. |
| ZzzOps — `plugins_6a7892fe4c548191a9e0dbfb8ac2c987` | Durable engineering goals and repository bootstrap | Skill routing and optional adapter | Skill references are available; any repository writes require scoped authorization and review. |
| Coding Agent — `asdk_app_6afdedfb3d6c819186b2950eba889a35` | Coding task planning, implementation, bug fixing, release workflows | ChatGPT app/skill routing | Skill references are available; external build-service availability and connected actions are not verified here. |
| Superpowers — `plugins~Plugin_60aea7460bd4819199fd97a9553a5e12` | Structured software-engineering workflows | Skill or provider adapter after source discovery | User-supplied app reference; source, license, schemas, and connection not yet inspected. |
| HillStreet Automation Gateway — `plugins_6b04fa0e1b5c8191a3b3823d3a43d75e` | Browser, extraction, Docker, cloud execution, provider discovery and automation | First-party skill routing plus explicit provider adapters | Skill catalog is available; actual connected providers, runners, and permissions must be inspected separately. |
| Playwright Automation — `plugins_6b1109d70d008191b64312499b3ba6ab` | Browser E2E, QA diagnostics, runtime setup | Skill bundle and isolated browser runner | Skill references are available; browser execution must be explicitly authorized and tenant-isolated. |
| ToolMatch — `asdk_app_6a54e74781e48191aaf2688915a856d1` | Discover and compare ChatGPT apps for missing capabilities | Discovery-only app reference | User-supplied app reference; do not treat results as proof of provider authorization. |
| NVIDIA Skills — `Plugin_4d6946d375b4819182b4ea54d47a68a0` | NVIDIA-specific GPU, CUDA, AI and robotics workflows | Conditional skill routing when NVIDIA technology is in scope | Skill finder is available; no NVIDIA account, GPU runner, or deployment is implied. |

## ChatGPT-compatible 100x skill

Open Connect now includes a first-party portable skill at `skills/first-party/open-connect-100x-engineering/SKILL.md`. It maps all 14 upstream 100x workflow modes to supported ChatGPT/Open Connect capabilities, records the pinned upstream revision and MIT provenance, and does not require the separate CLI. The optional CLI remains disabled until an isolated Node.js runner passes security and tenant-isolation gates. The same skill is included in the private `open-connect-engineering` ChatGPT plugin.

## Skill routing available in this ChatGPT session

The following skill entry points are available to the current assistant session. Open Connect should preserve their provenance and use them as references unless their source files and redistribution rights are independently verified.

- Engineering Suite: `test-driven-development`, `api-and-interface-design`.
- pstack: `architect`, `blast-radius`, `bro`.
- Open Connect Agent Suite: `open-connect-autonomy`, `engineering-delivery`, `automation-lifecycle`.
- Agent Consent Patterns: `agent-consent-patterns`.
- ZzzOps: `add-zzzops-goal`, `bootstrap-zzzops-repository`.
- Coding Agent: `ai-coding-agent`, `bug-fixing`, `build-and-release`.
- HillStreet Automation Gateway: browser automation, cloud execution, provider discovery, MCP connection management, credential management, and workflow routing skills.
- Playwright Automation: `browser-testing`, `e2e-testing`, `qa-diagnostics`, `runtime-setup`.
- NVIDIA: `nvidia-skill-finder`.

## Implementation sequence

1. **Catalog:** reconcile each nominated app and skill against the canonical Open Connect resource registry; preserve the supplied app ID as external metadata only.
2. **Discover:** inspect each app's documented tools and schemas through its authorized connection. Record unavailable or unconnected providers as pending.
3. **Normalize:** map provider operations to capability handles with explicit read/write risk, scopes, tenant checks, and audit events.
4. **Test:** add schema, authorization, tenant-isolation, secret-boundary, idempotency, and failure-recovery tests for every implemented adapter.
5. **Expose:** publish only reviewed skill references and enabled capability handles to the Open Connect MCP catalog. Keep unreviewed sources disabled.
6. **Verify:** complete a real OAuth connection and authenticated tool-call smoke test from ChatGPT. A saved plugin configuration alone is not an end-to-end connection test.

## 100x runtime boundary

The 100x source describes a portable skill suite and a separate CLI. Its upstream installation documentation requires Node.js 22+ and uses Playwright for browser checks; it also notes that extended review runs can consume substantial model usage. Therefore:
- Keep the skill metadata separate from the CLI runtime.
- Do not install or execute the CLI inside Cloudflare Workers.
- Keep the CLI adapter disabled until a separately isolated runner, budget policy, dependency review, tenant isolation, and secret-boundary tests are approved.
- Do not launch unattended or long-running jobs by default.

## Known Open Connect MCP limitation

At the time of this catalog, the production MCP server exposes only `open_connect_status` and `open_connect_agent_chat`. The catalog above does not imply that the listed third-party tools are already callable through MCP. Implement and test server-side capability handlers before describing them as available.
