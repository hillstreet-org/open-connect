# Street Agentic AI Implementation Plan

> **For agentic workers:** Use the host's available task-by-task implementation workflow. Steps use checkbox syntax for tracking.

**Goal:** Deliver a separate, type-safe Street Agentic AI TanStack application inside hillstreet-org/open-connect, validate it independently, merge it through the repository's protected review path, and deploy an isolated Cloudflare staging instance without changing the existing Open Connect production app.

**Architecture:** Scaffold a standalone TanStack Start React application at apps/street-agentic-ai with an app-local pnpm lockfile and Cloudflare Workers deployment adapter. Keep the existing Open Connect app, model gateway, MCP endpoint, and identity plane authoritative; call them only through server-side typed adapters with fail-closed authorization and project scoping. Build the foundation and tested integration contracts first; later provider adapters are enabled only after their supported interfaces are verified.

**Tech Stack:** React, TypeScript, TanStack Start, TanStack Router, TanStack Query, TanStack AI (only where the current Open Connect-compatible adapter is verified), Tailwind CSS v4, pnpm, Vite, Cloudflare Vite plugin, Wrangler, Vitest, and TanStack Oracles.

## Global Constraints

- Create a separate application only at apps/street-agentic-ai; preserve the existing root Open Connect application and its release boundary.
- Do not convert the repository root from Bun to pnpm. Keep a standalone app-local package.json and pnpm-lock.yaml.
- Do not modify root package.json, bun.lock, root wrangler.toml, existing production routes, DNS, Clerk/OAuth configuration, databases, storage, or existing credentials.
- Use the current TanStack CLI command: npx @tanstack/cli@latest create street-agentic-ai --framework React --blank --package-manager pnpm --deployment cloudflare --intent --target-dir apps/street-agentic-ai -y. Do not pass --tailwind to a blank scaffold; configure Tailwind v4 explicitly afterward.
- Do not use --force or overwrite an existing target directory.
- Free-first, zero unapproved spend. Only use the existing Open Connect free-only gateway; no paid provider or fallback route. If free capacity is unavailable, return a typed unavailable/queued result without switching providers.
- Maximum three concurrent tasks and twelve steps per task, enforced by server-side policy where orchestration is introduced.
- Never expose Open Connect keys, OpenRouter keys, Cloudflare tokens, Clerk secrets, or other credentials in browser bundles, public environment variables, logs, or committed files.
- Do not infer that private ChatGPT, Claude Code, OpenCode, OpenClaw, ParaDev, Codex, or Hermes chat histories can be synchronized. Use only a verified authorized API, MCP endpoint, event hook, or explicit export/import.
- Every read/write must be project-scoped and authorized on the server. Unconfigured identity or integration state fails closed.
- Require explicit approval for deployment promotion, destructive operations, external publishing, permission changes, credential changes, broad-scope integrations, and any operation that may create cost.
- Staging only in this delivery cycle. No production hostname/DNS cutover or production secret mutation.
- Preserve Git history and unrelated user changes. Never force-push, rebase, amend, squash published commits, or use the unrelated modified worktree at /Users/skylim/.oc-merge-sweep/work/open-connect.
- Keep the approved specification at docs/specs/2026-12-20-street-agentic-ai-design.md and the approved Oracles feedback log at apps/street-agentic-ai/oracles-feedback.md.

---

### Task 1: Scaffold the isolated TanStack Start application

**Files:**
- Create: apps/street-agentic-ai/package.json
- Create: apps/street-agentic-ai/pnpm-lock.yaml
- Create: apps/street-agentic-ai/src/routes/__root.tsx
- Create: apps/street-agentic-ai/src/routes/index.tsx
- Create: apps/street-agentic-ai/src/router.tsx
- Create: apps/street-agentic-ai/vite.config.ts
- Create: apps/street-agentic-ai/wrangler.jsonc
- Create: apps/street-agentic-ai/tsconfig.json
- Create: apps/street-agentic-ai/src/styles.css
- Create: apps/street-agentic-ai/README.md
- Create: apps/street-agentic-ai/oracles-feedback.md
- Create in Task 5: .github/workflows/street-agentic-ai.yml
- Preserve root package.json, bun.lock, wrangler.toml, and all existing app files.

**Interfaces:**
- Produces app-local scripts: dev, build, preview, typecheck, test, cf-typegen, and deploy:dry-run.
- Produces a standalone Cloudflare Workers app with a generated server entry and no binding to existing production resources.
- The app package name is street-agentic-ai; display name is Street Agentic AI.

- [ ] **Step 1: Verify target and toolchain preconditions**

Run:
    test ! -e apps/street-agentic-ai
    node --version
    pnpm --version
    npx --yes @tanstack/cli@latest create --list-add-ons --framework React --json
    df -h .
Expected: target directory is absent; Node and pnpm are available; CLI lists the Cloudflare deployment adapter; available disk space is sufficient for the app-local install.

- [ ] **Step 2: Scaffold using the approved current CLI syntax**

Run:
    npx @tanstack/cli@latest create street-agentic-ai \
      --framework React \
      --blank \
      --package-manager pnpm \
      --deployment cloudflare \
      --intent \
      --target-dir apps/street-agentic-ai \
      -y
Expected: only the target app directory is generated; the command exits successfully without --force; root files remain untouched.

- [ ] **Step 3: Add Tailwind and test tooling as app-local dependencies**

From apps/street-agentic-ai, add the current compatible Tailwind v4 Vite integration and Vitest tooling as development dependencies. Inspect the generated package manifest before editing scripts. Do not copy root dependency versions blindly; pin compatible resolved versions in the app-local lockfile.

Expected: Tailwind v4 is wired into the app Vite pipeline; Vitest runs in Node mode; no dependency or lockfile is added at the repository root.

- [ ] **Step 4: Verify the minimal app**

Run from apps/street-agentic-ai:
    pnpm install --frozen-lockfile
    pnpm typecheck
    pnpm test
    pnpm build
    pnpm exec wrangler deploy --dry-run
Expected: install is reproducible, typecheck/tests/build pass, and Wrangler dry-run validates the generated Cloudflare package without publishing it.

- [ ] **Step 5: Commit the isolated scaffold**

    git add apps/street-agentic-ai
    git commit -m "feat: scaffold Street Agentic AI workspace"

### Task 2: Probe Open Connect integration contracts with TanStack Oracles

**Files:**
- Create: apps/street-agentic-ai/oracles-feedback.md
- Create approved oracle files under apps/street-agentic-ai/oracles/ only after probes demonstrate stable public behavior and the proposed laws are approved.
- Modify app-local package.json and pnpm-lock.yaml to add @tanstack/oracles as a development dependency.
- Create minimal app-local Vitest configuration required by the installed Oracles package.
- Probe workspace: temporary directory outside the Git repository; no exploratory files in production source paths.

**Interfaces:**
- Consumes documented endpoints: https://open-connect.site/v1/models, https://open-connect.site/v1/chat/completions, and https://mcp.open-connect.site/mcp.
- Produces evidence-backed laws only for behavior reproducible from the supported public API and authorization contract.
- Does not create an adapter, store credentials, or modify the existing gateway.

- [ ] **Step 1: Install Oracles and read the installed skill**

Run:
    pnpm add -D @tanstack/oracles@latest
Then read the installed package's skill documentation from the installed dependency path before writing any probe.

Expected: package is recorded in the app-local manifest and lockfile; installed instructions are read and followed.

- [ ] **Step 2: Probe in a temporary directory**

Create probes outside the repository for:
1. Gateway model catalog requires the documented bearer authorization and does not return provider secrets.
2. Unavailable/invalid gateway authorization fails closed.
3. Paid model identifiers are rejected rather than routed to a paid fallback.
4. MCP protected-resource metadata and authorization challenge match the documented resource audience.
5. MCP tools cannot be invoked without an authorized token and required scope.

Run the probes using the installed Oracles runner and record each result, exact evidence, and unexpected behavior in oracles-feedback.md.

Expected: each probe is reproducible; no credential value is written to files or logs.

- [ ] **Step 3: Report findings and propose laws**

Separate confirmed behavior, environment-dependent behavior, and unsupported assumptions. Present proposed laws to the user for approval before creating permanent oracle files.

Expected: no oracle file is created before the user approves the proposed laws.

- [ ] **Step 4: Add approved oracles and run them**

Create only the approved oracle files, then run the exact installed Oracles command.

Expected: each approved oracle passes against the intended contract or fails with a documented defect; no unrelated production source is changed during exploration.

- [ ] **Step 5: Commit integration contract evidence**

    git add apps/street-agentic-ai/package.json apps/street-agentic-ai/pnpm-lock.yaml apps/street-agentic-ai/oracles-feedback.md apps/street-agentic-ai/oracles apps/street-agentic-ai/vitest.config.ts
    git commit -m "test: verify Open Connect integration contracts"

### Task 3: Implement the typed application foundation and workspace UI

**Files:**
- Create: apps/street-agentic-ai/src/lib/contracts.ts
- Create: apps/street-agentic-ai/src/lib/schemas.ts
- Create: apps/street-agentic-ai/src/lib/policy.ts
- Create: apps/street-agentic-ai/src/lib/agent-registry.ts
- Create: apps/street-agentic-ai/src/lib/project-scope.ts
- Create: apps/street-agentic-ai/src/lib/open-connect.server.ts
- Create: apps/street-agentic-ai/src/lib/gateway.server.ts
- Create: apps/street-agentic-ai/src/lib/mcp.server.ts
- Create: apps/street-agentic-ai/src/routes/api/health.ts
- Create: apps/street-agentic-ai/src/routes/api/models.ts
- Create: apps/street-agentic-ai/src/routes/api/chat.ts
- Create: apps/street-agentic-ai/src/components/app-shell.tsx
- Create: apps/street-agentic-ai/src/components/agent-card.tsx
- Create: apps/street-agentic-ai/src/components/project-switcher.tsx
- Create: apps/street-agentic-ai/src/components/workspace-panel.tsx
- Create focused *.test.ts files alongside library modules.
- Modify: apps/street-agentic-ai/src/routes/index.tsx and src/styles.css.

**Interfaces:**
- AgentStatus = "ready" | "authorization_required" | "endpoint_required" | "disabled".
- AgentDescriptor = { id: string; label: string; transport: "api" | "mcp" | "local_bridge"; status: AgentStatus; capabilities: readonly string[] }.
- ProjectScope = { projectId: string; organizationId: string; actorId: string }; it is created only after server-side authorization, never trusted from request JSON alone.
- GatewayClient.listModels(): Promise<ModelCatalogResult>.
- GatewayClient.streamChat(input: ChatRequest, scope: AuthorizedProjectScope): AsyncIterable<ChatEvent>.
- McpClient.listTools(scope: AuthorizedProjectScope): Promise<readonly ToolDescriptor[]>.
- McpClient.callTool(input: ToolCallRequest, scope: AuthorizedProjectScope): Promise<ToolCallResult>.
- evaluateCapability(input: CapabilityRequest, context: PolicyContext): PolicyDecision.
- Server-only environment variables: OPEN_CONNECT_BASE_URL, OPEN_CONNECT_MODEL_API_KEY, OPEN_CONNECT_MCP_URL, OPEN_CONNECT_MCP_TOKEN. No values are committed; absent credentials produce authorization_required or unavailable.

- [ ] **Step 1: Add focused failing tests**

Tests assert:
1. Unknown agent IDs resolve to endpoint_required, never ready.
2. Agent descriptors cannot claim a capability absent from the adapter's declared capability set.
3. Missing or malformed server environment values fail closed without echoing supplied values.
4. Browser-safe modules do not import server-only credential modules.
5. A request with a project ID different from the authorized scope is rejected.
6. Cross-project list/read/write is denied.
7. Paid model IDs and fallback options are rejected before the request is sent.
8. An absent Open Connect key yields a typed unavailable result; no network request is made.
9. Gateway errors preserve safe status/code metadata but redact authorization headers and provider response secrets.
10. Streaming cancellation stops the upstream request when the runtime supports AbortSignal propagation.

Run: pnpm test -- --run src/lib
Expected: the new tests fail because the modules/behavior do not yet exist.

- [ ] **Step 2: Implement minimal typed contracts and policy**

Define Zod schemas for environment, project scope, model catalog, chat input, MCP tool descriptors, and safe error envelopes. Implement project-scope comparison, least-privilege capability checks, bounded timeouts, cancellation, and explicit free-only model validation. Do not invent provider capabilities; keep unverified agent records in endpoint_required.

- [ ] **Step 3: Implement server-only gateway and MCP clients**

Use injected fetch and typed configuration for deterministic tests. Call only the configured Open Connect base URL and MCP resource URL. Never call OpenRouter or provider endpoints directly. Never serialize server secrets to route loader data or client components.

- [ ] **Step 4: Implement the workspace shell**

Create a responsive navigation shell with project context, agent status cards, a model selector populated from the authenticated gateway route, chat stream panel, activity panel, and visible disabled/approval states. The default state without identity or credentials must show setup/authorization requirements and must not expose private project data or invoke tools.

- [ ] **Step 5: Verify focused tests and type safety**

Run:
    pnpm test -- --run src/lib
    pnpm typecheck
    pnpm build
Expected: all new tests pass, TypeScript strict checking passes, and the production build succeeds.

- [ ] **Step 6: Verify app/browser boundary**

Build the app, inspect generated client assets for OPEN_CONNECT_MODEL_API_KEY, OPEN_CONNECT_MCP_TOKEN, OPENROUTER_API_KEY, and test fixture secrets.

Expected: no server-only secret name/value or test credential is present in browser assets.

- [ ] **Step 7: Commit the foundation**

    git add apps/street-agentic-ai/src
    git commit -m "feat: add Street Agentic AI workspace foundation"

### Task 4: Add safe project context and agent integration status boundaries

**Files:**
- Create: apps/street-agentic-ai/src/lib/agent-adapter.ts
- Create: apps/street-agentic-ai/src/lib/agent-events.ts
- Create: apps/street-agentic-ai/src/lib/session-sync-policy.ts
- Create: apps/street-agentic-ai/src/lib/orchestration-policy.ts
- Create: apps/street-agentic-ai/src/lib/agent-adapter.test.ts
- Create: apps/street-agentic-ai/src/lib/agent-events.test.ts
- Create: apps/street-agentic-ai/src/lib/session-sync-policy.test.ts
- Create: apps/street-agentic-ai/src/lib/orchestration-policy.test.ts
- Create: apps/street-agentic-ai/docs/AGENT-INTEGRATION-MATRIX.md
- Modify: apps/street-agentic-ai/src/routes/index.tsx and agent/workspace components.

**Interfaces:**
- AgentAdapter = { descriptor: AgentDescriptor; health(scope): Promise<AgentHealth>; execute?(input, scope): Promise<AgentResult>; subscribe?(scope, onEvent, signal): Promise<void> }.
- AgentEvent = { providerId: string; providerEventId: string; projectId: string; taskId: string; occurredAt: string; correlationId: string; kind: "message" | "status" | "artifact" | "approval"; payload: unknown; provenance: EventProvenance }.
- SessionSyncDecision = { allowed: boolean; reason: "supported_authorized_source" | "unsupported_private_history" | "missing_consent" | "project_scope_mismatch" | "invalid_provenance" }.
- OrchestrationLimits = { maxConcurrency: 3; maxStepsPerTask: 12; paidFallback: false }.

- [ ] **Step 1: Add failing contract tests**

Assert:
1. Unsupported providers report endpoint_required.
2. An adapter cannot claim ready without a successful authorized health check.
3. Private chat-history scraping or filesystem access is rejected.
4. Events missing provider identity, project scope, event identity, correlation ID, or provenance are rejected.
5. Duplicate provider event IDs are detected by the idempotency boundary.
6. Cross-project events are rejected even if their payload claims an authorized project.
7. Missing explicit consent blocks optional conversation-content ingestion.
8. Orchestration rejects concurrency greater than three and task steps greater than twelve.
9. Destructive, publish, deploy, permission, credential, and cost-producing actions return an approval-required decision.
10. A cancelled task does not dispatch a subsequent step.

Run: pnpm test -- --run src/lib/agent-adapter.test.ts src/lib/agent-events.test.ts src/lib/session-sync-policy.test.ts src/lib/orchestration-policy.test.ts
Expected: tests fail before implementation.

- [ ] **Step 2: Implement adapter and event contracts**

Implement the generic adapter interface and event parser. Store no raw provider chat history by default. Add only verified provider-specific adapter entries; all unverified entries remain explicitly unavailable.

- [ ] **Step 3: Implement sync and orchestration policy**

Implement event provenance checks, project binding, idempotency-key derivation, consent checks, bounded task limits, approval classifications, and cancellation propagation. Do not add a durable database in this task.

- [ ] **Step 4: Add integration matrix**

Document each agent's actual supported transport, authorization prerequisite, health verification, supported capabilities, session-sync capability, and unsupported behavior. Mark any provider capability not yet verified as unverified rather than ready.

- [ ] **Step 5: Verify tests and build**

Run:
    pnpm test -- --run src/lib
    pnpm typecheck
    pnpm build
Expected: all contract tests pass and no provider is advertised as ready without a verified endpoint.

- [ ] **Step 6: Commit the policy boundary**

    git add apps/street-agentic-ai/src apps/street-agentic-ai/docs
    git commit -m "feat: add governed agent integration contracts"

### Task 5: Add isolated CI, validate, review, merge, and deploy staging

**Files:**
- Create: .github/workflows/street-agentic-ai.yml
- Create: apps/street-agentic-ai/docs/DEPLOYMENT.md
- Create: apps/street-agentic-ai/docs/OPERATIONS.md
- Modify only if required: apps/street-agentic-ai/wrangler.jsonc, app-local scripts, and app-local Cloudflare bindings.
- Preserve: root .github/workflows/ci.yml, root wrangler.toml, existing Pages configuration, DNS, and production deployments.

**Interfaces:**
- CI triggers on pull requests and pushes that change apps/street-agentic-ai/** or the workflow itself.
- CI installs using pnpm from the app directory with --frozen-lockfile.
- CI executes app-local test, typecheck, build, and Wrangler dry-run checks.
- Staging deploy uses an isolated Cloudflare Worker name and generated workers.dev address; it has no production database or production secrets.
- Merge target is main, through a pull request and required checks. No direct push to main.

- [ ] **Step 1: Add failing workflow/config tests**

Add a workflow contract test that parses YAML and asserts:
1. Pull-request and push path filters include the app and workflow.
2. Install command is app-local and frozen-lockfile.
3. Test, typecheck, build, and dry-run steps all run.
4. Workflow does not execute root production deployment.
5. Workflow does not print or upload secret values.

Run: pnpm test -- --run src/lib/ci-contract.test.ts
Expected: test fails until the workflow and its contract are present.

- [ ] **Step 2: Implement path-scoped CI**

Add the workflow with least-privilege permissions, pinned actions, app-local dependency cache, and deterministic validation commands. Keep staging deploy as a separate manually approved job or protected environment step; normal PR checks must not publish.

- [ ] **Step 3: Run the complete local acceptance suite**

Run from apps/street-agentic-ai:
    pnpm install --frozen-lockfile
    pnpm test
    pnpm typecheck
    pnpm build
    pnpm exec wrangler deploy --dry-run
Then run from repository root:
    git diff --check
    git status --short
    git diff --exit-code -- package.json bun.lock wrangler.toml .github/workflows/ci.yml
Expected: all app checks pass; root package/lockfile/deployment workflow have no diff.

- [ ] **Step 4: Push branch and open pull request**

Push only feature/street-agentic-ai, then open a PR to main with the specification, plan, architecture summary, test evidence, and explicit statement that the app deploys independently. Do not bypass branch protection or merge while checks are failing.

- [ ] **Step 5: Review checks and correct defects**

Wait for required CI checks. For each failure, reproduce it locally, add or correct a focused test, make the smallest fix, and rerun relevant checks. Inspect the PR diff for unrelated files, secrets, root configuration changes, or accidental production resource references.

- [ ] **Step 6: Merge after all gates pass**

Merge the PR using the repository's permitted merge method after required checks and review are satisfied. Do not force-push, rebase, amend, or squash existing published history. Verify the resulting main commit and that the PR reports merged.

- [ ] **Step 7: Deploy isolated staging**

Use the isolated Cloudflare staging Worker configuration. Deploy only after build and dry-run pass and Cloudflare reports an authorized account. Do not add or mutate production DNS or secrets. If deployment credentials are missing or Cloudflare requires paid resources, stop and report the exact blocker without creating spend.

- [ ] **Step 8: Verify deployed staging**

Verify:
1. Staging URL returns the expected application shell.
2. Health endpoint returns the documented healthy status without revealing environment values.
3. Unconfigured identity and gateway credentials fail closed.
4. No model invocation or tool call is possible without authorized server-side configuration.
5. Existing https://open-connect.site and https://mcp.open-connect.site/mcp remain unchanged.
6. No paid model fallback, production binding, or production data access is enabled.

- [ ] **Step 9: Record deployment evidence**

Record branch, merged commit SHA, PR URL, CI results, Cloudflare deployment identifier, staging URL, smoke-test results, and rollback command in apps/street-agentic-ai/docs/DEPLOYMENT.md. Do not record credential values.

## Execution boundaries and unresolved decisions

- **Provider OAuth/session bridge:** The current repository documents an MCP resource audience and gateway bearer-key contract, but does not prove the new app origin can reuse the existing user session. Verify a supported OAuth/token exchange before enabling user-specific operations. Until then, the workspace stays in an unconfigured/authorization-required state.
- **Staging access control:** Use Cloudflare Access only if an existing authorized policy can be verified and applied without modifying existing production policy. Otherwise deploy a non-sensitive, no-secret shell with all private operations disabled.
- **Production promotion:** Not included. The production hostname is intentionally unselected; a separate reviewed production deployment decision is required after staging acceptance.
- **Provider adapters and real-time session sync:** The foundation ships typed interfaces and explicit capability states. An adapter is enabled only after its provider API/MCP/bridge is verified; unsupported private chat history remains unsupported.
- **Persistent storage:** No new database or migration is part of this implementation. Durable knowledge/event storage requires a separate design and approved schema/backup/rollback plan.
