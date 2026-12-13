# HillStreet Cloudflare Infrastructure Standard

**Status:** Draft revision 2 amendment; documentation review only
**Revision date:** 2026-12-12
**Execution authority:** No production change, provisioning, migration, billing change or deletion is authorized by this amendment
**Control-plane repository:** `hillstreet-org/open-connect`
**Cloudflare account:** HillStreet

## 1. Scope and governance

The current revision defines the six-project migration batch:

- `open-connect`
- `open-box`
- `open-trade`
- `hillstreet`
- `fsmarketing`
- `master-kanor-case`

Open Teleset is outside this revision's migration batch. Preserve its existing
resources, data, backups, bindings, domains and namespace IDs unchanged. Historical
references below are retained as evidence, not current-batch work.

Keep `hillstreet-org`: the supplied old/new organization URLs are identical.
This existing document remains the shared source of truth; project manifests
reference its reviewed revision rather than creating competing standards.

Open Connect is the only centralized commercial owner control plane. Personal-use projects do not receive separate owner/admin portals unless a concrete operational requirement is approved.

Rules:

1. Inventory before provisioning or changing a live resource.
2. Free-first: do not upgrade plans, activate paid add-ons, or create billable services without explicit approval.
3. Preserve existing production IDs, data, routes, domains, and secrets until a replacement has passed validation and restore testing.
4. Reuse existing resources first. When a replacement is necessary and approved, migrate additively: copy, reconnect, validate, deploy, verify, retain rollback, then request retirement approval.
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

Use single-dot hostnames. `/signin`, `/signup` and `/api/auth/callback` are
application routes, not DNS records. The callback host is
`app.open-connect.site`, not the incomplete `app.open-connect`. Treat example
`?callback` parameters as placeholders: allowlist return destinations and
validate OAuth state/PKCE through the existing Clerk/provider configuration.
Google's `accounts.google.com` URLs are provider-owned; never rename them.
Preserve registered callbacks until replacement flows pass validation; do not
create another Clerk application merely to match naming.

Reuse the existing owner backend. Verify owner authorization server-side for
every privileged action; a customer Clerk session alone never grants ownership.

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
| Open Trade | `hoopstreet.space` | Existing `open-trade-os` | Only if needed | Existing `open-trade-db`; required production source of truth | No separate owner portal by default |
| HillStreet | `hillstreet.space` | `hillstreet-os` plus central backups | Existing purpose-specific namespaces | `hillstreet-db` | No separate owner portal by default |
| FSMarketing | `fsmarketing.pro` | `fsmarketing-os` | Only if needed | Existing `fsmarketing-db`; verify actual application use | No separate owner portal by default |
| Master Kanor Case | `masterkanorcase.online` | `master-kanor-case-os` plus central backups | Existing purpose-specific namespace | Preserve existing database IDs; production source-of-truth migration is separate | No separate owner portal by default |

Provisioning a resource does not imply that an application is already bound to it. Bind only when the repository and runtime use that service.

### Open Trade: D1-only production requirement

- Keep Cloudflare D1 `open-trade-db` and its existing UUID as the production
  system of record. Do not introduce PostgreSQL or silently fall back to a
  local SQLite file in production.
- Missing/invalid D1 configuration, an unavailable adapter, wrong database
  identity, missing application schema or failed D1 request must block
  production startup or readiness. A configured token alone does not prove
  that the deployed image uses D1.
- Readiness must verify the actual backend, expected existing database UUID
  and required schema through the real application data-access path. A bare
  `SELECT 1` against whichever engine initialized is insufficient.
- Regression tests must cover missing D1 credentials/adapter, D1 failure, wrong
  database identity, and a readable or empty local SQLite database that must
  not be accepted as a production replacement.
- D1 is SQLite-compatible: a SQLite dialect log alone does not prove a local
  fallback. Verify actual D1 requests and backend identity.
- Reconcile the running D1-backed image's source with GitHub before shipping
  replacements. This policy does not implement the adapter, edit a start
  command or deploy an image.

## 5. Central backup architecture

Reuse the existing R2 bucket `master-backups-os`. Revision 2 targets plain
project-name prefixes for newly approved backup writers:

```text
master-backups-os/
├── open-connect/
│   ├── database/
│   ├── kv/
│   ├── storage/
│   ├── artifacts/
│   ├── manifests/
│   └── restore-records/
├── open-box/
├── open-trade/
├── hillstreet/
├── fsmarketing/
└── master-kanor-case/
```

Use only categories actually required by the project. This is an object-key
contract, not a request to create buckets or empty placeholder services. KV
namespaces and D1 databases are independent resources, not folder containers.
Do not create `master-backups-db` or `master-backups-wk` to imitate folders;
export applicable data into its R2 project prefix.

### Legacy-prefix compatibility and cutover

Retain existing revision 1 prefixes:

| Existing prefix (retain) | Revision 2 target (not yet migrated) |
|---|---|
| `open-connect-os/` | `open-connect/` |
| `open-box-os/` | `open-box/` |
| `open-trade-os/` | `open-trade/` |
| `hillstreet-os/` | `hillstreet/` |
| `fsmarketing-os/` | `fsmarketing/` |
| `master-kanor-case-os/` | `master-kanor-case/` |

`open-teleset-os/` and private material outside this batch remain untouched.
R2 has no atomic folder rename. Changing a prefix does not move or verify
objects. Do not switch readers, copy historical material, remove old prefixes
or relabel manifests as migrated without an approved per-project plan,
checksums, restoration verification and a rollback window. Health probes and
initialization manifests are not production backups.

### Backup and retention requirements

- Record source IDs, schema/export versions, timestamps, checksums, completion
  status and isolated restoration results for each restore point.
- Inventory existing backup/maintenance workers, schedules, bindings and
  consumers before introducing another janitor; reuse them where safe.
- Enforce project isolation through least-privilege credentials or an
  authorized service. An object prefix alone is not an access-control boundary.
- Never put plaintext credentials in manifests, logs, Git or browser bundles.
  Treat database exports as sensitive; use private storage, protected transport
  and restricted access, preserving encrypted fields required for restoration.
- New cleanup remains disabled/dry-run until its exact policy is approved and
  backup/restore checks pass. Limit cleanup to the writer's verified snapshot
  prefix, never the whole shared bucket.
- Preserve at least two verified restore points per protected dataset and all
  pinned or legally retained copies. Pause deletion after backup failures.
  Do not expire incomplete, unverified or unknown objects automatically.
- Exclude bootstrap records, historical imports, source/release bundles and
  private case/session archives from generic age-based cleanup.
- Set per-project age/count/size limits only after owner approval. Age alone
  does not establish recoverability. Incomplete-multipart abort rules are not
  completed-object backup-retention policies.
- No backup or migration is complete until actual data is copied and restored
  successfully. Preserve sources until acceptance.

## 6. Free-first service policy

- Keep Workers, Pages, R2, D1, and KV within their current Free allowances wherever possible.
- Do not enable Stream, paid Images hosting, paid AI add-ons, paid analytics, paid Durable Object modes, or other paid products unless explicitly required and approved.
- Use SQLite-backed Durable Objects where supported by the Free plan; verify the current account's plan before changing existing storage modes.
- Monitor R2 storage and operation totals, D1 database count/storage, KV usage, Workers requests, and AI quotas.
- A service's existence does not prove its billing status. Verify account subscriptions and usage before disabling or changing a paid dependency.
- Free-first is not a zero-cost guarantee. Storage/database/KV exceptions still
  need budgets and monitoring. A zero PAYGO base price does not prove free usage.
- Nine D1 databases and nine KV namespaces were an audit snapshot, not current
  capacity or entitlement. Verify actual account limits and remaining quota
  before provisioning; do not create databases for naming symmetry.
- Preserve existing secret references and the existing account Secrets Store;
  `master-ss` is a logical standard, not a request for duplicate stores.
- Do not cancel shared plans or change AI/Durable Object/storage modes before
  reviewing dependent projects, including those outside this migration batch.

## 7. Migration procedure

1. Inventory actual IDs, data, bindings, routes, DNS/TLS, secret references,
   consumers, costs and backup/restore state.
2. Reuse matching resources and rename in place only where safe and supported.
   Preserve existing D1 UUIDs and KV namespace IDs.
3. Create a replacement only if necessary and explicitly approved, after
   checking conflicts, workload compatibility, quotas and cost impact.
4. Export/copy with manifests and integrity checks; restore in isolation,
   never by overwriting production for a test.
5. Prepare reviewed application, binding, environment and callback changes,
   recording current/target state and rollback instructions in GitHub.
6. Pass unit, integration, actual-backend readiness, authorization, DNS/TLS and
   restoration tests; generic health success alone is insufficient.
7. Obtain approval for the exact production cutover and use a protected release
   workflow. A documentation merge does not authorize a cutover.
8. Verify live domains, backend identity, sign-in/owner separation, data,
   application behavior, logs and backups.
9. Retain legacy resources/readers through a documented rollback window and
   reconcile writes made during transition before final acceptance.
10. List exact obsolete resource IDs and obtain separate deletion approval
    after restore/application validation and proof that no consumer needs them.
    Never delete based on names, empty summary fields or health probes alone.

## 8. Historical rollout snapshot — 2026-12-12 (revision 1)

This preserves the earlier seven-project record. It is not fresh verification,
an instruction to repeat provisioning, or authority to change Open Teleset in
this six-project batch. Refresh inventories, dependencies and restore evidence
before acting on historical observations.

### Previously recorded Cloudflare changes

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
- Protected CI checks pass and the intended deployment is live; Open Trade must demonstrably use the expected D1 database and reject local SQLite as a production substitute.
- No required paid dependency was disabled and no unapproved paid service was enabled.
- Old resources are retained until the rollback window closes, then verified unused and safe to retire, with separate approval for their exact IDs before deletion.

**Revision 2 status:** documentation amendment only. No provisioning, DNS,
binding, database, schedule, billing, deployment or deletion change is
authorized by this text. Historical subset completion does not establish that
the six-project migration or backup/restore work is complete.

## 10. Revision 2 decision summary

- Six-project batch: Open Connect, Open Box, Open Trade, HillStreet, FSMarketing
  and Master Kanor Case. Open Teleset stays unchanged outside this batch.
- Keep `hillstreet-org` and the existing Open Connect owner control plane.
- Keep Open Trade on `hoopstreet.space`, using its existing Cloudflare D1
  database; no new PostgreSQL backend or local SQLite production fallback.
- Retain the naming conventions above, including purpose-specific Workers and
  optional Artifacts/Analytics Engine resources only when genuinely required.
- Target plain project-name backup prefixes for approved writers; preserve
  `-os/` legacy paths until a separately approved and verified cutover.
- Align project manifests via reviewed follow-ups. Do not silently replace or
  modify a merged/closed repair PR, or treat this document as a live migration.
