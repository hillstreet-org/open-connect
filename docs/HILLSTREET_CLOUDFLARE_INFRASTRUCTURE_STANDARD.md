# HillStreet Cloudflare Infrastructure Standard

**Status:** Approved canonical architecture; staged implementation in progress  
**Effective date:** 2026-12-12  
**Control-plane repository:** `hillstreet-org/open-connect`  
**Cloudflare account:** HillStreet

## 1. Scope and governance

This standard governs the shared Cloudflare architecture for:

- `open-connect`
- `open-box`
- `open-trade`
- `open-teleset`
- `hillstreet`
- `fsmarketing`
- `master-kanor-case`

Open Connect is the only centralized commercial owner control plane. Personal-use projects do not receive separate owner/admin portals unless a concrete operational requirement is approved.

Rules:

1. Inventory before provisioning or changing a live resource.
2. Free-first: do not upgrade plans, activate paid add-ons, or create billable services without explicit approval.
3. Preserve existing production IDs, data, routes, domains, and secrets until a replacement has passed validation and restore testing.
4. Migrate additively: create, copy, reconnect, validate, deploy, verify, then retire the old resource.
5. Keep project data and credentials isolated. Never place secret values in Git, logs, client bundles, or backup manifests.
6. Use GitHub as the source of truth for infrastructure configuration.
7. Do not claim a resource is production-ready until DNS, TLS, application health, authorization, and data integrity have been verified.

## 2. Open Connect domain architecture

| Host | Responsibility | Implementation rule |
|---|---|---|
| `open-connect.site` | Public landing page | Existing Pages project |
| `app.open-connect.site` | Customer application | Same Open Connect application, hostname-aware routing |
| `admin.open-connect.site` | Central commercial owner backend | Owner-only authorization; Clerk authentication plus server-side authorization |
| `api.open-connect.site` | Application API | Preserve existing Railway origin until Worker/API parity is proven |
| `mcp.open-connect.site` | MCP endpoint | Existing authenticated Worker routes |
| `hooks.open-connect.site` | Signed provider webhooks | Create only after the receiving Worker, signature validation, idempotency, and retry behavior are verified |
| `docs.open-connect.site` | Public documentation | Attach only after the authoritative GitBook/docs destination is confirmed |
| `status.open-connect.site` | Public service status | Existing status Worker route |

The central owner backend is exclusive to Open Connect. Other personal-use projects do not receive duplicate admin portals by default.

## 3. Resource naming convention

All names use lowercase kebab-case.

| Resource | Canonical format | Example |
|---|---|---|
| Workers & Pages application | `{project}-app` | `open-connect-app` |
| Worker | `{project}-{purpose}-worker` | `open-connect-api-worker` |
| R2 bucket | `{project}-os` | `open-connect-os` |
| Workers KV namespace | `{project}-wk` | `open-connect-wk` |
| Purpose-specific KV namespace | `{project}-{purpose}-wk` | `open-connect-cache-wk` |
| D1 database | `{project}-db` | `open-connect-db` |
| Artifacts namespace | `{project}-af` | `open-connect-af` |
| Analytics Engine dataset | `{project}-ae` | `open-connect-ae` |
| Account Secrets Store logical name | `{scope}-ss` | `master-ss` |

Cloudflare resource constraints:

- R2 bucket names cannot be renamed in place; migrate objects and bindings, verify, then retire an empty old bucket.
- KV namespace titles can be renamed without changing namespace IDs or stored key/value data.
- D1 database names are not renamed through the available D1 update API. Preserve database UUIDs and use migration metadata or a controlled replacement if a rename is truly required.
- Artifacts availability is subject to account access and current product availability; do not assume it is a Free-tier entitlement.
- A Secrets Store is account-scoped. Treat `master-ss` as the logical standard for the existing account store; do not create duplicate stores.

## 4. Project resource allocation

| Project | Domain | R2 | KV | D1 | Portal policy |
|---|---|---|---|---|---|
| Open Connect | `open-connect.site` | `open-connect-os` | `open-connect-wk` | `open-connect-db` | Central owner admin and customer app |
| Open Box | `open-box.space` | `open-box-os` | Only if needed | Only if needed | No separate owner portal by default |
| Open Trade | `hoopstreet.space` | Existing `open-trade-os` | Only if needed | Existing `open-trade-db` | No separate owner portal by default |
| Open Teleset | `open-teleset.site` | Existing `open-teleset` binding; target `open-teleset-os` after copy and restore | `open-teleset-wk` and `open-teleset-cache-wk` | `open-teleset-db` exists; its production consumer is unverified | No separate owner portal by default |
| HillStreet | `hillstreet.space` | `hillstreet-os` plus central backups | Existing purpose-specific namespaces | `hillstreet-db` | No separate owner portal by default |
| FSMarketing | `fsmarketing.pro` | `fsmarketing-os` | Only if needed | Existing `fsmarketing-db`; verify actual application use | No separate owner portal by default |
| Master Kanor Case | `masterkanorcase.online` | `master-kanor-case-os` plus central backups | Existing purpose-specific namespace | Preserve existing database IDs; production source-of-truth migration is separate | No separate owner portal by default |

Provisioning a resource does not imply that an application is already bound to it. Bind only when the repository and runtime use that service.

## 5. Central backup architecture

One R2 bucket is the central backup destination:

`master-backups-os`

Use project-specific object-key prefixes:

```text
master-backups-os/
├── open-connect-os/
├── open-box-os/
├── open-trade-os/
├── open-teleset-os/
├── hillstreet-os/
├── fsmarketing-os/
└── master-kanor-case-os/
```

Within each prefix, store versioned exports, manifests, checksums, timestamps, and restore records.

R2 supports object-key prefixes; these are not independent buckets. KV namespaces and D1 databases are independent resources, not folder containers. Export KV and D1 backups into the matching R2 project prefix.

Backup policy:

- Preserve source objects until destination checksums and restore tests pass.
- Use least-privilege project-specific access.
- Never copy plaintext secret values into backups.
- Keep private case evidence and Open Teleset Telegram session material separate from general-purpose project backups. An R2 key prefix provides naming, and the bucket or a scoped service must enforce access.
- For new automated snapshots, scope retention to the writer’s verified snapshot prefix. Preserve the newest verified restore points and exclude initialization records, historical imports, source releases, and private archives from generic expiration.
- Do not claim a prefix is a completed backup until actual source data has been copied and verified.

## 6. Free-first service policy

- Keep Workers, Pages, R2, D1, and KV within their current Free allowances wherever possible.
- Do not enable Stream, paid Images hosting, paid AI add-ons, paid analytics, paid Durable Object modes, or other paid products unless explicitly required and approved.
- Use SQLite-backed Durable Objects where supported by the Free plan; verify the current account's plan before changing existing storage modes.
- Monitor R2 storage and operation totals, D1 database count/storage, KV usage, Workers requests, and AI quotas.
- A service's existence does not prove its billing status. Verify account subscriptions and usage before disabling or changing a paid dependency.

## 7. Migration procedure

For each resource:

1. Inventory the current resource, IDs, data volume, bindings, routes, DNS, and consumers.
2. Confirm the target name is unused and compatible with the project's actual workload.
3. Create the target resource without changing production traffic.
4. Copy data with metadata and integrity checks.
5. Reconnect the application using stable IDs and least-privilege bindings.
6. Run unit, integration, health, authorization, and restore tests.
7. Deploy through the repository's protected release workflow.
8. Verify the production hostname, TLS, application behavior, logs, and data.
9. Retain the old resource through a rollback window.
10. Retire only after explicit verification that it is empty and unused.

## 8. Verified rollout snapshot — 2026-12-12

### Completed Cloudflare changes

- Seven Workers KV namespace titles were standardized in place. Their namespace IDs were preserved:
  - `open-connect-wk`
  - `open-connect-cache-wk`
  - `open-connect-cache-staging-wk`
  - `hillstreet-wk`
  - `hillstreet-cache-wk`
  - `hillstreet-identity-wk`
  - `master-kanor-case-cache-wk`
- New APAC Standard R2 buckets were created and read back successfully:
  - `open-connect-os`
  - `open-box-os`
  - `hillstreet-os`
  - `fsmarketing-os`
  - `master-kanor-case-os`
- Existing `open-trade-os` and `master-backups-os` buckets were preserved.
- Empty-prefix bootstrap manifests were written and verified in `master-backups-os` for Open Connect, Open Box, HillStreet, FSMarketing, and Master Kanor Case. These manifests explicitly record that source data has not yet been migrated.
- `admin.open-connect.site` is already attached and active on `open-connect-app`.
- `app.open-connect.site` was attached to `open-connect-app` and its proxied CNAME to `open-connect-app.pages.dev` was created. Cloudflare domain validation is active and verified.

### Outstanding migration work

- Copy existing objects from legacy R2 buckets into the new project buckets or central backup prefixes; verify checksums and restore before changing bindings.
- The existing HillStreet backup bucket contains production backup objects and must remain intact until migration is verified.
- Verify the HillStreet operations Worker can restore daily data and files from the central bucket. The production `FILES` binding now points to `hillstreet-os` (HillStreet PR #162).
- Reconcile the backup Worker binding that references a missing KV namespace ID.
- Verify Clerk customer sign-in and owner enforcement through the active Open Connect custom domains.
- Open Teleset uses the existing `open-teleset-dashboard` Pages project for its public shell, with a separate `open-teleset` Worker for runtime routes. The deployed Worker still declares `open-teleset-prod` and `open-teleset-assets`, which currently return 404 in the account R2 inventory. Confirm their application consumers before changing those bindings. Keep the live `open-teleset` bucket and both KV namespace IDs until parity is proven.
- Add `hooks.open-connect.site` only after the webhook receiver is identified and security-tested.
- Add `docs.open-connect.site` only after the existing GitBook/docs destination is confirmed.
- Keep the existing API origin and MCP routes until their replacements have passed parity tests.
- Verify Cloudflare subscription/billing state; the available connection did not provide Billing Read access.
- Do not delete or rename existing D1 databases; their UUIDs and consumers must be reconciled first.
- Do not create Artifacts or Analytics Engine resources until availability, Free eligibility, and actual workload need are confirmed.

### Verified 2026-12-13 (Cloudflare MCP, wrangler, curl)

- Authoritative Worker inventory: 26 scripts through the Workers scripts API. The legacy script list returned 25 and omitted `open-connect-hooks-worker`; do not treat it as complete.
- Open Connect Workers: `open-connect-api`, `open-connect-api-staging`, `open-connect-edge`, `open-connect-hooks-worker`, `open-connect-mcp-auth-gateway`, `open-connect-status`, `open-connect-agents-staging`.
- Worker custom domains in this account: `status.open-connect.site` (`open-connect-status`), `agents-staging.open-connect.site` (`open-connect-agents-staging`).
- Pages: `open-connect-app` domains verified as `open-connect.site`, `www`, `app`, `admin`, `dev`. The account-wide Pages list still returns HTTP 500; per-project reads work.
- Subdomain probes: apex/app/api/hooks/status 200; www 308; admin 302 to Cloudflare Access; mcp root 404 with the well-known endpoint 200; **docs broken** (522/no response). `docs.open-connect.site` has a DNS placeholder and no Worker: do not treat it as deployed.
- D1: exports of all 9 databases uploaded to `master-backups-os` with per-project SHA-256 manifests and verified by prefix listing. `fsmarketing-db`, `open-teleset-db` and `affidavit-db` exported empty (32 B). No database renamed or deleted.
- KV: all 9 namespaces contain 0 keys (wrangler and API agree). Titles are standardized; the namespaces are empty.
- Secrets Store: one account store, `default_secrets_store`. No `master-ss` store was created.
- Billing is still unreadable with the current token (HTTP 403).

## 9. Acceptance criteria

A project is considered migrated only when:

- Canonical resource names are in place or an immutable-name exception is documented.
- Every Worker/Pages binding points to the intended existing resource ID.
- All data has a verified copy and successful restore test.
- DNS and TLS are active for each intended hostname.
- Application health, sign-in, authorization, and customer/owner separation pass.
- Protected CI checks pass and the intended deployment is live.
- No required paid dependency was disabled and no unapproved paid service was enabled.
- Old resources are retained until the rollback window closes, then verified empty and unused before retirement.

**Current status:** initial naming and resource provisioning are complete for the verified KV/R2 subset; the seven-project rollout remains in progress.
