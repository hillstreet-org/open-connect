# HillStreet Engineering Platform Standard

**Version:** 1.0.0  
**Status:** Proposed shared standard; project adoption is staged and evidence-gated  
**Canonical repository:** `hillstreet-org/open-connect`  
**Organization:** `hillstreet-org`  
**Cost policy:** USD 0 budget; no paid fallback without explicit approval

## 1. Purpose and scope

This standard defines the common development and operations platforms used across HillStreet projects. It is a shared operating contract, not a mandate to provision every service for every project.

Open Connect owns the reusable standards and integration control-plane patterns. Each project retains its own source repository, production data, credentials, runtime bindings, and deployment lifecycle.

The existing [HillStreet Cloudflare Infrastructure Standard](HILLSTREET_CLOUDFLARE_INFRASTRUCTURE_STANDARD.md) remains authoritative for Cloudflare resource naming, migration, backup, and DNS safety. This document governs the wider engineering platform and refers to that standard rather than duplicating its detailed Cloudflare rules.

## 2. Platform ownership

| Platform | Canonical responsibility | Scope |
|---|---|---|
| GitHub | Source of truth for code, configuration, pull requests, CI and releases | Shared organization; separate repositories |
| Docker Hub | Versioned container image registry | Shared namespace; separate project repositories |
| Cloudflare | DNS, edge runtime, APIs, storage, queues and deployment | Primary account; isolated project resources |
| Clerk | Human identity, sessions and OAuth | Reuse existing application; separate app per product where appropriate |
| Linear | Engineering issues, milestones and delivery tracking | Shared workspace/team; separate project records |
| Sentry | Application errors, releases and performance telemetry | Shared organization; separate project per runtime/application |
| Notion | Internal operating knowledge, decisions and project records | Use the owner-selected canonical workspace |
| GitBook | Maintained technical documentation and developer portal | Shared organization; separate spaces or Git-synced sections |
| Google Cloud Run | Optional container runtime for workloads that do not fit Workers | Project-specific and disabled by default |
| Render | Optional preview/development runtime | Project-specific; not a default production runtime |

### Ownership rules

1. GitHub is the canonical source for code and infrastructure configuration.
2. Cloudflare is the default production infrastructure when the workload fits Workers and its current free quotas.
3. Docker Hub is only used for container workloads. Workers are deployed from source; they do not require a Docker image.
4. Clerk authenticates users. Application code and data-layer policy authorize actions.
5. Linear tracks work; it does not replace repository issues, CI results, or deployment evidence.
6. Sentry monitors deployed software; an existing Sentry project does not prove that an SDK or DSN is configured in the runtime.
7. Notion is for internal knowledge. Do not write to an ambiguous workspace when multiple connected workspaces exist.
8. GitBook publication is separate from GitHub source control. Prefer reviewed change requests or verified Git Sync; do not publish private material accidentally.

## 3. Shared-account and project-isolation model

### Shared organizational layer

- GitHub organization: `hillstreet-org`
- Cloudflare account: user-designated **Primary**
- Docker Hub namespace: `hillstreetorg` (target namespace; verify ownership and registry access before publishing)
- Linear workspace/team: existing Hillstreet workspace and `Hillstreet Groups` team
- Sentry organization: `hillstreet`
- GitBook organization: existing `HillStreet` organization

### Project-specific layer

Each project should have, as applicable:

- One canonical GitHub repository.
- Its own Cloudflare Worker/Pages deployment and environment bindings.
- Its own D1 database, R2 bucket, KV namespace, queues and secrets where needed.
- Its own Clerk application or explicitly isolated Clerk instance configuration.
- One canonical Linear project.
- One canonical Sentry project per application/runtime.
- A Notion project record under the owner-selected workspace.
- A GitBook space or section with an explicit visibility policy.
- A project-specific container repository only when a container is required.

Shared accounts must not imply shared production data, secrets, or administrative privileges. Never create duplicate resources merely to make names look symmetrical.

### Multi-account connector policy

- Select the intended account by an explicit, verified account alias or identifier for every connector operation.
- Do not silently use the default connection when multiple accounts could satisfy a write.
- Keep credentials in the provider's secret manager or approved connection vault.
- Do not copy tokens, passwords, private keys, or service-account JSON into Git, Notion, GitBook, issue descriptions, or logs.
- A connected integration is not proof that its API credentials work. Verify with a read-only request before attempting writes.

## 4. Domain and endpoint standard

For a project with primary domain `domain.com`, use these hostnames only when the corresponding service exists:

| Hostname | Responsibility |
|---|---|
| `domain.com` | Public website |
| `www.domain.com` | Redirect to the canonical website |
| `app.domain.com` | Application |
| `admin.domain.com` | Restricted administration |
| `api.domain.com` | REST API |
| `mcp.domain.com` | MCP server |
| `hooks.domain.com` | Webhook ingress |
| `docs.domain.com` | Documentation |
| `status.domain.com` | Service status |
| `cdn.domain.com` | Public static/media delivery |
| `auth.domain.com` | Authentication custom domain, when required |
| `oauth.domain.com` | OAuth service/callback host, when required |
| `staging.domain.com` | Staging application, when required |

### REST API

Canonical base: `https://api.domain.com`

- Version stable public resources under `/v1`.
- Use `/health`, `/ready`, `/version`, `/docs`, and `/openapi.json` outside the version prefix where appropriate.
- Use resource-oriented paths such as `/v1/projects`, `/v1/jobs/{id}`, and `/v1/integrations`.
- Do not repeat the API namespace: prefer `api.domain.com/v1`, not `api.domain.com/api/v1`.
- Do not break existing consumers during standardization. If an existing production API uses `/api/v1`, preserve it as a compatibility route until clients, tests, and traffic have been migrated and verified. New canonical routes can be introduced additively.

### MCP

Canonical endpoint: `https://mcp.domain.com/mcp`

- Use MCP Streamable HTTP where supported.
- Keep the protocol endpoint separate from REST routing.
- Implement protocol lifecycle, authentication, session handling when required, tool-level authorization, rate limiting, and audit metadata.
- Do not treat public discovery or an unauthenticated health response as proof of authenticated MCP operation.

### Webhooks

Canonical base: `https://hooks.domain.com`

- Inbound pattern: `/v1/inbound/{provider}`.
- Outbound dispatcher: `/v1/outbound`, if required.
- Verify provider signatures, validate payloads, enforce replay protection and idempotency, and process long-running work asynchronously.
- Do not create a webhook hostname until the receiving implementation and provider callback are verified.

## 5. Cloudflare deployment standard

Use the existing Cloudflare account and project resources first.

- Use Workers Custom Domains when a Worker is the origin for a hostname.
- Use Worker Routes when a Worker is intentionally placed in front of an existing origin.
- Use Service Bindings for internal Worker-to-Worker calls.
- Use D1 for suitable relational data, R2 for objects, KV for cache/configuration, Queues for asynchronous delivery, and Workflows for durable multi-step orchestration.
- Do not create a Worker per hostname automatically. Choose boundaries by service responsibility, security, and deployment lifecycle.
- Keep development, staging, and production bindings and secrets isolated.
- Do not repoint DNS, replace an origin, detach a binding, or migrate data until the current consumer inventory, replacement behavior, backup, and rollback have been verified.
- Apply the detailed naming, backup, quota, and migration rules in [HillStreet Cloudflare Infrastructure Standard](HILLSTREET_CLOUDFLARE_INFRASTRUCTURE_STANDARD.md).

## 6. Container and optional runtime standard

### Docker Hub

Canonical image format:

`docker.io/hillstreetorg/{project-slug}:{tag}`

Use immutable commit-SHA tags and release-version tags. Use `latest` only as a convenience pointer for the approved stable branch/release. Generate an SBOM and provenance where the build platform supports them.

- Build and test before publishing.
- Publish only after registry authentication has been verified.
- Never print credentials in CI logs.
- Do not publish a public image containing secrets, private data, or embedded credentials.
- If authentication fails, skip publishing and report the blocker; do not rotate credentials automatically.

### Google Cloud Run

Cloud Run is an exception runtime, not the default. Use it only when a workload requires a conventional container process, native binaries, or execution characteristics that do not fit Workers.

Before enabling it, verify the active project, region, billing configuration, free-tier eligibility, resource limits, request volume, and maximum-cost controls. A free allowance is not a guarantee of a zero bill. Keep deployment disabled if a $0 execution path cannot be demonstrated.

### Render

Render may be used for disposable previews or development workloads when its free-plan behavior is acceptable. Free services can sleep and do not provide a persistent local filesystem. Do not use a sleeping/ephemeral free service as the production host for a stateful renderer or workload requiring persistent files.

## 7. Identity, project management, monitoring and knowledge

### Clerk

- Reuse existing Clerk applications and production domains.
- Keep development and production instances separate.
- Use the project's established custom Clerk domain, for example `clerk.domain.com`, with `accounts.domain.com` only when configured.
- Authenticate with Clerk; enforce roles, organization membership, and resource ownership on the server.
- Do not create another Clerk application solely to normalize naming.
- Verify domain DNS, TLS, sign-in, token issuer, audience, and callback allowlists independently.

### Linear

- Reuse the existing Hillstreet team.
- Maintain one canonical project per repository/product.
- Link issues to GitHub PRs and releases.
- Record blockers and acceptance criteria; do not create duplicate project records.

### Sentry

- Reuse the HillStreet organization.
- Prefer one canonical project per deployed application/runtime.
- Configure environment and release identifiers.
- Verify an actual test event reaches the expected project before claiming monitoring is active.
- Preserve duplicate/legacy projects until their event sources and consumers are identified.

### Notion

- Use the owner-selected canonical workspace for internal standards and project records.
- Keep secrets and sensitive operational values out of page content.
- Do not create pages or databases in an unconfirmed workspace when several accounts are connected.
- Link to GitHub source files and Linear issues rather than copying mutable implementation details.

### GitBook

- Use the HillStreet organization and the appropriate existing private space.
- Keep internal engineering standards private unless public publication is explicitly intended.
- Prefer Git Sync from the canonical GitHub repository or a change request for published content.
- Verify site visibility, space ownership, sync direction, branch protection, and publication domain before changing sync settings or publishing.

## 8. CI/CD and release lifecycle

1. Inventory the repository, branches, workflows, secrets by name, deployed resources, DNS, and current consumers.
2. Create or update the project manifest and documentation.
3. Make changes on a feature branch; never commit directly to a protected production branch.
4. Run formatting, lint, unit tests, integration tests, security checks, and build validation.
5. Build container images only for containerized workloads.
6. Deploy to an isolated staging environment where the required data resources exist.
7. Verify DNS, TLS, authentication, authorization, application readiness, data bindings, and critical user flows.
8. Obtain the required production approval and deploy through the protected workflow.
9. Run production smoke tests and verify logs, traces, and monitoring.
10. Record commit SHA, workflow run, deployment ID, test evidence, outstanding blockers, and rollback procedure.

A passing CI run does not prove that registry publishing, production deployment, DNS, authentication, or background processing succeeded.

## 9. Cost and safety policy

```yaml
cost_policy:
  currency: USD
  monthly_budget_usd: 0
  max_cost_usd: 0
  allow_paid_fallback: false
  require_approval_for_paid_services: true
  stop_or_queue_on_quota_exhaustion: true
  monitor_usage: true
```

- Prefer existing free-tier resources and quotas.
- Do not upgrade plans, enable paid add-ons, or create billable resources without explicit approval.
- Do not assume a product is free because the provider has a free tier.
- If a required capability cannot operate within verified free limits, leave it disabled and report the blocker.
- Preserve existing resources and credentials. No destructive cleanup, credential revocation, or unnecessary rotation.
- Keep rollback instructions and at least one verified recovery path for data-bearing services.

## 10. Project onboarding acceptance checklist

A project is standardized only when the following evidence exists:

- [ ] Canonical repository and default branch confirmed.
- [ ] Project manifest created without secrets.
- [ ] Domain/hostname map and route ownership documented.
- [ ] Cloudflare resources inventoried and mapped to actual bindings.
- [ ] Clerk application/instances and domain verification confirmed, if used.
- [ ] Linear project linked to the repository, if used.
- [ ] Sentry project receives a verified test event, if used.
- [ ] Notion workspace and project record confirmed, if used.
- [ ] GitBook space, visibility and sync/publishing model confirmed, if used.
- [ ] Docker image target and registry authentication verified, if containers are used.
- [ ] Optional runtime has a verified $0 path or remains disabled.
- [ ] CI checks pass and production deployment is independently verified.
- [ ] Rollback and recovery evidence recorded.

**Status vocabulary:** `not-started`, `inventory-complete`, `configured`, `validated`, `deployed`, `blocked`. Do not use `complete` based on configuration alone.
