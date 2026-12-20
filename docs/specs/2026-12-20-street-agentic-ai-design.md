# Street Agentic AI — Design Specification

- **Date:** 2026-12-20
- **Repository:** `hillstreet-org/open-connect`
- **Target branch:** `feature/street-agentic-ai`
- **Status:** Design baseline approved; written-spec review pending
- **Application path:** `apps/street-agentic-ai`
- **Product name:** Street Agentic AI

## 1. Purpose

Street Agentic AI is a separate TanStack application within the Open Connect repository. It is the unified workspace for coordinating supported AI agents, working with project-scoped knowledge, and invoking governed capabilities through the existing Open Connect gateway.

It is an application layer, not a replacement for Open Connect. The existing Open Connect app, gateway, MCP endpoint, identity configuration, databases, Cloudflare Pages deployment, and production routes remain authoritative and must continue operating independently.

The product goal is one governed workspace for multiple agents—not an assumption that every provider exposes or permits synchronization of its private chat history.

## 2. Confirmed repository context

The design is grounded in the current `main` snapshot inspected at commit `4b39dc9b6e7edc5316680ab1bfe41c4c5abfac98` (2026-12-20).

- The repository already contains a substantial TanStack Start / React application at the repository root. Its root package is `open-connect`, its lockfile is `bun.lock`, and its root build/deploy configuration is owned by the existing Open Connect application.
- The root app already exposes an Open Connect-compatible model gateway at `https://open-connect.site/v1`, including `GET /v1/models` and `POST /v1/chat/completions`.
- The documented model gateway is OpenRouter-free-only: paid model IDs are rejected, alternate/paid fallbacks are disabled, and unavailable free routes return an error rather than silently incurring cost.
- The existing MCP endpoint is `https://mcp.open-connect.site/mcp`; it uses the existing OAuth/resource-protection contract.
- `services/open-connect-agents-pilot` is explicitly a development/staging Auth0 pilot. Its runbook says it is isolated, not production-ready, and must not be treated as a production agent service or identity cutover.
- `docs/OPEN_CONNECT_AGENT_COLLABORATION.md` establishes Open Connect as the policy/command plane and requires each external agent to expose an authorized API, MCP server, or compatible endpoint. It also requires project/task identity, context references, correlation IDs, policy decisions, execution evidence, review results, and memory writeback.
- The root `AGENTS.md` requires preserving Lovable-connected Git history and avoiding force-push/rebase/amend/squash of published commits.
- The root repository currently uses Bun. The new app will have an isolated pnpm package boundary; no root package-manager conversion or root lockfile rewrite is part of this design.
- The local pre-existing worktree at `/Users/skylim/.oc-merge-sweep/work/open-connect` contains an unrelated modified file, `scripts/validate_ai_factory_roster.py`. That worktree will not be used or overwritten. The design is being prepared in a separate clean worktree based on the latest fetched `origin/main`.

## 3. Scope and decomposition

The complete product spans several independently testable capabilities. To avoid a single oversized change, delivery is split into bounded phases:

1. **Application foundation (this implementation cycle):** isolated TanStack Start app, typed navigation, authenticated server boundary, gateway client, agent registry/status UI, project selector, basic workspace shell, tests, documentation, and Cloudflare staging deployment.
2. **Agent adapters:** supported API/MCP/CLI bridge adapters for each provider, added one at a time after verifying its documented interface and authorization model.
3. **Shared knowledge and session events:** project-scoped knowledge records, event contracts, deduplication, provenance, synchronization status, retention, and opt-in provider event ingestion.
4. **Governed orchestration:** bounded task execution, approval workflows, audit records, retries/idempotency, quotas, cancellation, and multi-agent coordination.
5. **Production rollout:** domain binding, production environment configuration, operational monitoring, recovery procedures, and promotion after staging acceptance.

The foundation must define stable interfaces for later phases without pretending that all later integrations are already implemented. Each later phase may require its own focused design and approval before implementation.

### In scope for the foundation

- A standalone application at `apps/street-agentic-ai`.
- React + TypeScript + TanStack Start, TanStack Router, and TanStack Query.
- Tailwind CSS v4 configured as a deliberate post-scaffold step.
- TanStack AI for typed chat/tool streaming where its current adapters can safely call the Open Connect model gateway.
- A server-only Open Connect client for model catalog, chat completions, and MCP operations.
- Typed project, agent, connection, task, and activity contracts.
- Agent capability/connection states such as `ready`, `authorization_required`, `endpoint_required`, and `disabled`.
- Cloudflare-compatible server/deployment configuration.
- A local client-side data layer only where justified; TanStack DB is introduced only for normalized reactive client collections and optimistic UI, not as a new authoritative persistence system.
- Automated checks and an isolated staging deployment.

### Explicitly out of scope for the foundation

- Replacing, renaming, or restructuring the existing root Open Connect app.
- Converting the repository root from Bun to pnpm.
- Replacing Clerk, changing OAuth issuers/audiences, migrating customer identities, or changing existing production authentication.
- Reusing the Auth0 staging pilot as a production identity provider.
- Creating or migrating production databases, D1 schemas, Supabase projects, KV namespaces, Durable Objects, or storage buckets without a separate migration design and verified backup/rollback.
- Scraping private agent directories, browser profiles, local databases, or undocumented application internals.
- Claiming real-time synchronization of private chat histories where an agent provider does not expose an authorized API, event hook, MCP interface, or export mechanism.
- Running unreviewed agent tools, production deployments, destructive actions, external publishing, permission changes, or credential changes autonomously.
- Enabling paid providers, paid model fallback, paid Cloudflare services, or unapproved spend.

## 4. Approaches considered

### Recommended — isolated app package in the existing repository

Create `apps/street-agentic-ai` as a self-contained TanStack Start app with its own `package.json` and `pnpm-lock.yaml`. It consumes Open Connect through existing supported APIs and MCP contracts.

**Advantages:** preserves the existing product boundary, supports independent dependency management and CI, shares repository documentation and review, and avoids a second gateway or duplicate identity/data plane.

**Trade-off:** root CI and deployment do not automatically build the app; a path-scoped workflow and separate Cloudflare app deployment are required.

### Alternative — extend the existing root application

Add Street Agentic AI as a new route group in the existing Open Connect app.

**Advantages:** reuses current root authentication, components, and deployment.

**Trade-offs:** does not satisfy the separate-application requirement, increases coupling to the existing large app, and risks changing its current release surface.

### Alternative — separate repository

Create a new repository for the workspace and connect it to Open Connect over HTTPS/MCP.

**Advantages:** strongest source and deployment isolation.

**Trade-offs:** duplicates project coordination, increases cross-repository maintenance, and does not satisfy the requested location inside `hillstreet-org/open-connect`.

The isolated app package is selected.

## 5. Application architecture

### Runtime layers

1. **Presentation:** React UI, route layouts, accessible controls, workspace navigation, agent cards, chat/activity panels, project switcher, and approval prompts.
2. **Routing and server boundary:** TanStack Start and file-based TanStack Router. Route loaders validate URL state and load authorized server data. Server functions/routes own credentials and external API calls.
3. **Client data:** TanStack Query for server-state fetching, caching, invalidation, and retry policy. TanStack DB may be added for normalized live client collections after a measured use case exists. Do not create two competing sources of truth.
4. **AI interaction:** TanStack AI core/client/React packages for typed messages, streaming, tool schemas, and approval-aware interactions. Provider/model invocation remains routed through Open Connect.
5. **Integration adapters:** narrow, typed adapters for Open Connect REST, Open Connect MCP, and individually verified agent APIs or bridges.
6. **Policy and audit:** server-side checks for user, organization, project, environment, capability, scope, budget, and approval state before any action.
7. **Hosting:** Cloudflare deployment target generated by TanStack CLI, isolated from the existing Pages project.

### Proposed application modules

- `app-shell`: layout, navigation, theme, error boundaries.
- `projects`: project selection and project-scoped context.
- `agents`: registry, capability declarations, connection state, health.
- `workspace`: conversation view, task context, activity timeline.
- `knowledge`: references, summaries, decisions, and provenance views.
- `orchestration`: task plan, execution state, approval queue, cancellation.
- `integrations/open-connect`: typed gateway and MCP clients.
- `integrations/agents`: provider-specific adapters behind a common interface.
- `policy`: capability authorization, spend policy, action classification.
- `audit`: correlation IDs, action history, result references, and review evidence.

Keep route components thin. Put validation and business logic in focused modules with explicit input/output types.

## 6. Data flow and integration contracts

### Model requests

1. The authenticated user selects a project and model alias.
2. The browser submits a typed request to a Street Agentic AI server route.
3. The server verifies identity, project membership, capability scope, and policy.
4. The server calls the existing Open Connect `/v1/chat/completions` endpoint using a server-held Open Connect key.
5. Open Connect applies its own free-only model policy and upstream routing.
6. The server streams the result to the UI and records only permitted metadata and references.

The browser must never receive an Open Connect secret, OpenRouter key, Cloudflare API token, Clerk secret, or other server credential. Do not expose secret values through `VITE_*` variables.

### MCP/tool requests

- Use the existing `https://mcp.open-connect.site/mcp` endpoint and its documented OAuth/resource audience.
- Tool discovery and invocation must use the existing authorization contract and least-privilege scopes.
- A tool's input schema is validated before invocation.
- A write-capable or externally consequential tool requires an explicit approval state; UI confirmation alone is not a substitute for server-side enforcement.
- The app must not invent undocumented endpoints or bypass MCP policy.

### Agent adapter contract

Each adapter implements a typed interface with:
- stable provider/agent ID and display metadata;
- supported capabilities and transport type;
- connection state and authorization requirements;
- project/task correlation metadata;
- health/availability result;
- request/response or event mapping;
- cancellation and timeout behavior where supported;
- provenance and provider request IDs;
- explicit unsupported-capability reporting.

Initial agent names in the product registry may include OpenClaw, Claude Code, OpenCode, ParaDev, Codex, and Hermes, but a registry entry is not proof of a working adapter. An agent becomes `ready` only after its actual authorized endpoint or local bridge is configured and verified.

### Session and knowledge synchronization

- Synchronize only data exposed through an authorized provider API, MCP server, webhook/event hook, or explicit export/import flow.
- Do not read private agent databases or profile folders to reconstruct conversation history.
- Normalize accepted events into a versioned schema containing project ID, task ID, agent ID, provider session reference, event ID, event time, correlation ID, source, content/reference, and consent/authorization provenance.
- Enforce idempotency by provider/event identity; reject cross-project writes; preserve source attribution and original timestamps.
- If a provider does not support session sync, show the limitation and support a deliberate user-export/import or summary workflow instead.
- Shared knowledge must be project-scoped. No global cross-project context injection by default.

## 7. Type-safety and package policy

- TypeScript strict mode; no untyped external payloads crossing module boundaries.
- Validate environment variables, URL search params, HTTP request bodies, provider events, and MCP tool input/output at runtime with Zod or an equivalent schema already supported by the project.
- Infer route params, search state, loader data, and navigation using TanStack Router's registered router types.
- Use TanStack Query for remote server state; do not mirror all query data into ad-hoc React state.
- Use TanStack AI's typed message/tool interfaces. Select only the adapter package needed to connect to the existing Open Connect endpoint. Prefer a compatible OpenAI adapter configured with the existing gateway base URL; if the adapter contract cannot be verified, use a narrow typed server-side fetch adapter rather than bypassing Open Connect.
- Add TanStack DB only after identifying a concrete normalized collection/live-query use case. Do not use it as a substitute for server authorization or durable persistence.
- Add TanStack Form, Table, Virtual, Pacer, Hotkeys, Charts, or Devtools only when a real screen requires them. Avoid installing the entire ecosystem in the foundation phase.
- Pin and lock resolved package versions in the app-local pnpm lockfile. Do not update the root Bun lockfile as a side effect.

## 8. Identity, security, and privacy

- Reuse Open Connect's current supported identity and authorization contracts; do not create a second identity plane.
- Do not assume the existing root app's session cookie is automatically valid on a new subdomain. Use a documented OAuth/token exchange or another explicitly supported server-side session mechanism.
- Keep secrets server-only. Use environment bindings/secrets and document names, purpose, and scope without recording values.
- Apply project isolation on every read and write. The server derives the authorized project scope; it does not trust a project ID supplied only by the browser.
- Use least privilege for agent adapters and MCP tools.
- Apply CSRF/origin protections, secure cookie settings where applicable, input/output size limits, request timeouts, rate limits, redaction, and safe error responses.
- Do not log prompts, private conversation content, tokens, credentials, or sensitive tool arguments by default. Store only data required for the approved feature and retention policy.
- Include an audit record for consequential actions: actor, project, capability, target, approval, correlation ID, timestamp, outcome, and evidence reference.
- Treat all provider/agent output as untrusted input, never as authority to override system policy or user approval.

## 9. Autonomy, cost, and approval policy

- Free-first, zero-unapproved-spend operating mode.
- Only call the existing Open Connect free-only gateway. Do not add paid provider fallbacks or silently switch providers.
- If the free route is unavailable, rate-limited, or quota-exhausted, queue/defer and show the reason; do not incur paid usage.
- Default execution limits: maximum 3 concurrent tasks and 12 steps per task. These limits must be enforced server-side and be configurable only through an authorized owner action.
- Low-risk read-only tasks may be eligible for bounded unattended execution after their adapter and policy tests pass.
- Require explicit approval for deployments, destructive operations, external publishing, permission changes, credential changes, new integrations with broad scopes, and any operation that could create cost.
- Provide a global stop/cancel control and per-task cancellation where supported.
- Retries must be bounded and idempotent; do not repeat a non-idempotent action after an ambiguous timeout without checking its outcome.

## 10. Cloudflare deployment and release

- Scaffold a separate Cloudflare-targeted application. Do not change the root `wrangler.toml`, Pages project `open-connect-app`, existing DNS records, production routes, D1/KV bindings, or deployment workflows.
- First deploy to an isolated staging Worker/preview URL with no production data and no broad production secrets.
- Add a path-scoped CI workflow for `apps/street-agentic-ai/**` and its app-local lockfile. Existing required checks remain unchanged.
- Validate build output, typecheck, unit tests, route/server smoke tests, Cloudflare dry-run, secret scanning, and unauthenticated-access behavior before staging deployment.
- Verify health, authentication boundaries, gateway free-only behavior, MCP authorization, project isolation, and rollback procedure in staging.
- Production promotion requires a separately verified hostname, reviewed Cloudflare bindings/secrets, documented rollback, and passing acceptance checks. Do not guess or create a production DNS hostname during the foundation scaffold.

## 11. Testing and acceptance criteria

### Foundation acceptance

- The new app exists only under `apps/street-agentic-ai` and has an independent package manifest and pnpm lockfile.
- The root Open Connect application, root `package.json`, `bun.lock`, existing routes, databases, credentials, Cloudflare Pages configuration, and production deployments remain unchanged.
- A clean install, typecheck, unit tests, production build, and Cloudflare dry-run succeed for the new app.
- A browser request cannot access gateway/provider secrets.
- Unauthenticated and unauthorized requests fail closed.
- The app can list models and make a test chat request through the existing Open Connect gateway without direct provider access.
- Paid model selection and paid fallback remain blocked by Open Connect.
- Agent entries distinguish configured/verified integrations from planned or unsupported integrations.
- Project scoping is enforced by server code and covered by cross-project negative tests.
- Staging deployment passes health and auth smoke tests; no production hostname or production data is changed.

### Later-phase acceptance

- Each agent adapter has contract tests for authorization, timeouts, errors, cancellation, idempotency, and provenance.
- Session events are synchronized only through verified supported interfaces and are deduplicated.
- Orchestration has approval, budget, concurrency, step-limit, kill-switch, and audit tests.
- Production rollout has backup/rollback evidence and a reviewed domain/secret configuration.

## 12. Scaffold command and compatibility correction

The previously discussed command shape included `--agent`, `--tailwind`, and `--add-ons cloudflare`. Current official TanStack CLI documentation does not list `--agent` as a create option; it documents `--intent` for coding-agent skill mappings. Cloudflare is a deployment target, selected with `--deployment cloudflare`, not an add-on ID. The CLI documentation also states that `--blank` omits Tailwind and that `--blank` should not be combined with `--tailwind`.

Use the current compatible command, with the output directory kept inside the repository:

```sh
npx @tanstack/cli@latest create street-agentic-ai \
  --framework React \
  --blank \
  --package-manager pnpm \
  --deployment cloudflare \
  --intent \
  --target-dir apps/street-agentic-ai \
  -y
```

After generation, configure Tailwind CSS v4 explicitly as a separate, reviewed step if it remains part of the approved UI stack. Do not add `--tailwind` to the blank scaffold command. Do not use `--force` against an existing non-empty target.

## 13. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Existing root app is large and has independent release machinery | Isolated package, app-local lockfile, path-scoped CI and separate Cloudflare target |
| CLI flags or package APIs drift | Verify latest official CLI and package docs immediately before scaffold/install; pin resolved versions |
| Cross-subdomain identity assumptions fail | Use documented OAuth/token flow; test callback/origin and server session handling |
| Agent providers do not expose private session history | Capability matrix, explicit unsupported state, opt-in API/event/export only |
| Gateway free routes become unavailable | Queue/defer; no paid fallback |
| Duplicate or cross-project context writes | Versioned schemas, project authorization, idempotency keys, negative tests |
| Existing Cloudflare resources are accidentally changed | Separate Worker config and deployment target; no root wrangler or DNS mutation |
| Production deployment breaks current Open Connect | Staging first, isolated hostname, health checks, rollback, separate promotion approval |

## 14. Decisions and open verification items

- **Approved:** separate app in `hillstreet-org/open-connect`; preserve the existing root application.
- **Approved:** product name `Street Agentic AI`.
- **Approved:** Blank TanStack Start scaffold, pnpm app-local package boundary, Cloudflare deployment target.
- **Approved:** preserve the existing `oracles-feedback.md` permission and create the feedback log during the Oracles exploration stage.
- **Approved policy:** free-first; no paid fallback or unapproved spend; preserve credentials and existing production settings.
- **Verify before implementation:** latest TanStack CLI output, actual Cloudflare deployment files generated by the CLI, TanStack AI adapter compatibility with the Open Connect OpenAI-compatible endpoint, current identity/OAuth contract for the app origin, and exact agent APIs/MCP endpoints.
- **Production hostname:** not selected in this specification; staging must use an isolated generated hostname until a production hostname is explicitly reviewed.
- **Persistence backend:** no new database is selected in the foundation phase; use existing supported Open Connect APIs and defer any new durable store/schema to a separate reviewed design.

## 15. Reference material

Repository references:
- `AGENTS.md`
- `docs/OPEN_CONNECT_AGENT_COLLABORATION.md`
- `docs/MODEL_GATEWAY.md`
- `docs/OPEN_CONNECT_AGENTS_AUTH0_PILOT.md`
- `services/open-connect-agents-pilot/README.md`
- `services/open-connect-agents-pilot/wrangler.json`
- `wrangler.toml`

Official TanStack references (checked 2026-12-20):
- CLI quick start: https://tanstack.com/cli/latest/docs/quick-start
- CLI reference: https://tanstack.com/cli/latest/docs/cli-reference
- TanStack Router type safety: https://tanstack.com/router/latest/docs/guide/type-safety
- TanStack AI overview: https://tanstack.com/ai/latest/docs/getting-started/overview
- TanStack DB overview: https://tanstack.com/db/latest/docs/overview
