# Open Connect — Clerk + Cloudflare Platform Standard

**Status:** Baseline and migration plan; this does not mean the production application has completed its Supabase-to-Cloudflare cutover.  
**Canonical product:** Open Connect  
**Canonical repository:** hillstreet-org/open-connect  
**Primary domain:** https://open-connect.site  
**Review date:** 2026-12-07

## 1. Purpose and governing rules

This document defines the reusable, free-first standard for Open Connect. After validation, the same pattern may be adopted by HillStreet and other applications with project-specific resource names.

1. Inventory before provisioning. Reuse existing zones, routes, Workers, Pages projects, D1 databases, R2 buckets, KV namespaces, queues, Clerk applications and OAuth registrations.
2. No destructive cleanup as part of standardization. Do not delete, rename, detach, overwrite or repoint a live resource without a separately reviewed migration and rollback.
3. Free-first. Do not create paid resources, upgrade plans, enable paid add-ons, or incur new spend without explicit approval. Check quotas and billing before deployment.
4. Separate identity from authorization. Clerk authenticates people; backend policy and database authorization decide what they may do.
5. Separate environments. Development, staging and production use separate credentials, bindings and data.
6. Never commit passwords, OAuth secrets, API keys, tokens, database credentials, recovery codes or private user data.
7. Migrations are additive and reversible where practical. Keep the current production path working until the replacement passes acceptance tests.

## 2. Target architecture

| Concern | Standard |
|---|---|
| Human identity | Clerk |
| Human sign-in | Email + password, Google OAuth, GitHub OAuth |
| Human authorization | Existing Open Connect role and membership model, enforced server-side |
| Frontend | Existing Cloudflare Pages project; do not recreate |
| Backend/API | Cloudflare Workers where the workload fits Workers limits |
| Relational data | Existing D1 databases for suitable workloads; PostgreSQL remains an option where required |
| Object/file storage | Existing private R2 buckets |
| Edge cache/config | Existing KV namespaces |
| Stateful coordination | Durable Objects only when needed |
| Background work | Existing Queues / Workflows / Cron where supported and within free quotas |
| AI integration | MCP endpoint with explicit authentication, scopes and per-tool authorization |
| Event integration | Webhook receiver with signature verification, deduplication, retries and delivery logs |
| Documentation | Versioned docs in this repository, published through the existing docs deployment |
| DNS/security | Existing Cloudflare zones, DNS, TLS and WAF; Cloudflare Access for private operator tools |
| Source/deployment | GitHub as source of truth; deploy only after checks pass |

Do not force every workload into D1. Use D1 for suitable SQLite relational workloads. Retain or introduce PostgreSQL when the application depends on PostgreSQL-specific features, extensions, mature relational tooling or workload characteristics D1 does not satisfy. R2 stores objects, not relational records. KV is for cache/configuration, not transactional source-of-truth data.

## 3. Identity model

### 3.1 Human classes

- **Owner:** verified platform owner; highest platform-level authority.
- **Admin:** explicitly delegated administrative access; not automatically equivalent to Owner.
- **Customer:** public end user; can access only their own account and explicitly authorized organization/project resources.
- **Staff roles:** add only when an operational need exists.

The initial owner identity is allowlisted through a controlled administrative process. Public customer sign-up must never grant Owner, Admin, super_admin, or equivalent privileges.

### 3.2 Sign-in methods

- Email address + password.
- Google OAuth.
- GitHub OAuth.
- Require verified email at registration.
- Do not require a username when email is the intended identifier.
- Keep development and production OAuth credentials separate. Clerk-provided shared development OAuth credentials are acceptable for development; production uses configured production OAuth credentials.
- Never copy a user's password into application metadata, D1, logs, GitHub or a deployment variable.

### 3.3 Authorization rules

- Clerk user ID is the external identity key; map it to the application's existing profile/role records.
- Use existing Open Connect role tables and authorization model where they fit. Do not create a parallel RBAC schema.
- Treat client-visible role metadata as a display hint, not the sole authorization boundary.
- Enforce Owner/Admin/Customer permissions in Worker/server code and the database.
- Scope organization and project queries to verified membership and resource ownership.
- Customer registration defaults to Customer. Privilege elevation is an explicit owner-controlled operation with an audit record.
- Require privileged users to enroll in MFA using supported Clerk account security settings; do not impose a blanket MFA requirement on all customers unless product policy changes.

## 4. Domain convention

Use the existing root domain and current live routes. The intended logical names are:

| Host | Purpose | Current baseline |
|---|---|---|
| open-connect.site | Public website | Existing Pages DNS target |
| www.open-connect.site | Public website alias | Existing Pages DNS target |
| admin.open-connect.site | Operator/admin interface | Existing Pages DNS target; app authorization must be verified |
| accounts.open-connect.site | Clerk account portal | Clerk production domain configured |
| clerk.open-connect.site | Clerk frontend API | Clerk production domain configured |
| api.open-connect.site | Application API | Currently points to an external Railway origin; do not repoint until Worker/API parity is proven |
| mcp.open-connect.site | MCP endpoint | Existing Worker route attached to open-connect-api |
| status.open-connect.site | Status endpoint | Existing Worker route attached to open-connect-status |
| hooks.open-connect.site | Proposed webhook endpoint | Not confirmed in current DNS inventory; create only after implementation and review |
| docs.open-connect.site | Documentation | Not confirmed in current DNS inventory; use existing docs publishing path until verified |

A hostname in this table is not proof that its service is deployed. Verify DNS, route ownership, TLS, origin health and authorization before declaring it live.

## 5. Open Connect inventory baseline (read-only)

The connected Cloudflare account inventory returned:

- 9 active zones, all reported with the Free Website zone plan.
- 22 Worker scripts.
- 15 R2 buckets.
- 8 D1 databases.
- 10 KV namespaces.
- 1 Queues resource.
- Pages project listing returned HTTP 500 from Cloudflare; Pages project inventory remains unverified through this API call.

### 5.1 Open Connect-related existing resources

**Workers**
- open-connect-api — currently owns mcp.open-connect.site/*
- open-connect-status — currently owns status.open-connect.site/*
- open-connect-edge — exists; no route was returned in the inventory.
- open-connect-agents-staging — exists; no route was returned in the inventory.

**D1**
- open-connect-db — existing production-named database; direct read-only schema inspection found existing platform tables including agents, API keys, app connections, audit log, environments, jobs, knowledge, memory, organizations, profiles, projects, sessions and toolkits.
- open-connect-db-staging — existing staging database; direct read-only schema inspection found existing organization, project, profile, agent, API-key and toolkit tables.

**R2**
- open-connect — existing bucket.
- resource-packages — existing shared package bucket; do not assume it is exclusive to Open Connect.

**KV**
- open-connect-kv — existing namespace.
- open-connect-cache — existing namespace.
- open-connect-cache-staging — existing namespace.

Do not create replacements for these resources until bindings, consumers, stored data, retention and ownership are understood.

### 5.2 Existing production dependencies and migration conflict

The repository's existing deployment and recovery documentation still describes the current production path as:

- Cloudflare Pages for the frontend.
- Railway/Zeabur or another external runtime for selected backend services.
- Supabase as the current primary application Auth/Postgres/RLS/Storage system.
- Existing Cloudflare D1/R2/KV/Workers as present infrastructure and/or platform components.

Therefore, the target Clerk + Cloudflare architecture is not yet a completed production cutover. Do not disable Supabase Auth, remove Supabase credentials, repoint api.open-connect.site, change Pages bindings, or migrate customer data until application code, migrations, data parity, backups and rollback have been verified.

## 6. Clerk configuration baseline

The existing Open Connect Clerk application has development and production instances.

Read-only inspection confirmed:
- Production custom domain open-connect.site and account portal accounts.open-connect.site are configured.
- Clerk reports the production domain, DNS and SSL status as complete.
- Production email/password capability is enabled and email verification is required.
- Google and GitHub OAuth are enabled in production with configured production credentials.
- Google and GitHub are enabled in development using Clerk's development provider configuration.
- Username requirement and username sign-in were disabled in both instances so email can be the primary identifier.
- The intended owner user is already present and linked to Google.
- The intended customer/test user is present with a verified email and password enabled.

A privilege review found the customer/test user had previously been marked Owner/Admin/Super Admin in public metadata. That user's metadata was corrected to role=customer with administrative flags false. Recheck application database role tables and backend authorization before treating this as a complete access-control fix.

The owner account currently has no MFA enrollment reported by Clerk. Enroll the owner in authenticator-based MFA and store recovery codes securely. Do not use a shared password for owner and customer identities. Rotate any password disclosed in chat.

## 7. Free-tier policy

- Use existing free-tier resources and quotas only.
- No paid Clerk upgrade, Cloudflare paid plan, Workers Paid plan, paid add-on, third-party paid runtime or paid CI runner without explicit approval.
- Do not create extra production Clerk applications or custom domains merely for naming consistency.
- Do not enable usage-based M2M/API-key features until their free allowance and billing behavior are verified.
- Monitor Workers requests/CPU, D1 rows/storage, R2 storage/operations/egress, KV operations, Queues and provider quotas.
- A Free zone plan does not prove every product feature or usage is free. Confirm actual account plan, usage and billing page before claiming $0 total cost.
- If a required feature is not available on the free tier, document the limitation and use a free-compatible design or leave the feature disabled.

## 8. MCP and webhook security

### MCP
- Keep the existing MCP route and Worker until replacement parity is demonstrated.
- Separate private operator MCP from public/customer MCP capabilities.
- Authenticate clients and authorize every tool call independently.
- Use scoped tokens/OAuth consent for external clients; never expose platform master keys.
- Enforce per-user, organization, project, tool and resource permissions.
- Apply rate limits and audit metadata without logging secrets or sensitive payloads.

### Webhooks
- Verify provider signatures before accepting events.
- Reject stale/replayed events where the provider supports timestamps or nonces.
- Deduplicate by provider + event ID.
- Persist delivery state and retry transient failures with bounded backoff.
- Use a queue for slow or retryable work when the free plan supports the required volume.
- Never trust a webhook body as an authorization instruction.

## 9. Reusable project naming

Use <project>-<resource> for Cloudflare resource names and consistent environment suffixes:

- open-connect-api
- open-connect-mcp (only if a distinct Worker is actually needed; do not duplicate the existing MCP route)
- open-connect-hooks (only after webhook implementation)
- open-connect-db
- open-connect-db-staging
- open-connect-storage (do not create if an existing bucket is selected)
- open-connect-kv
- open-connect-cache
- open-connect-queue (only if required; do not duplicate the existing queue)

For another project, substitute its canonical slug, for example hillstreet-api, hillstreet-db, hillstreet-storage.

## 10. Migration and acceptance sequence

1. **Inventory:** record every zone, DNS record, Worker route, Pages project, binding, D1 schema, R2 bucket, KV namespace, queue, Clerk instance, GitHub workflow and runtime dependency.
2. **Identity verification:** verify the owner identity, demote customer identities to Customer, verify OAuth callbacks, and test email/password, Google and GitHub in development.
3. **Authorization audit:** map Clerk IDs to existing role records; test customer-vs-admin denial on every protected route and database operation.
4. **Runtime audit:** identify every Supabase Auth, Postgres, Storage, Edge Function and Vault dependency in the app. Record exact tables, migrations, RLS policies, triggers and scheduled jobs.
5. **Data design:** map each workload to D1, R2, KV, Queues or an explicitly retained PostgreSQL service. Do not blindly translate PostgreSQL schema to D1.
6. **Staging migration:** migrate a copy of data; preserve IDs; compare row counts and checksums; validate access policies and file integrity.
7. **Application cutover:** switch one bounded feature at a time behind reversible configuration. Keep the old service available until acceptance passes.
8. **MCP/hooks/docs:** verify endpoint ownership, OAuth/signature validation, tool scopes, retries, documentation links and monitoring.
9. **Production acceptance:** test sign-up, sign-in, OAuth, sign-out, password recovery, admin denial, customer isolation, uploads/downloads, API authorization, MCP tool authorization, webhook replay rejection, backups and rollback.
10. **Replication:** only after Open Connect passes, adapt the standard to HillStreet and then other applications using their own inventory and isolated data.

## 11. Definition of done

The standard is ready for production only when:
- No duplicate resources were created.
- No live route or existing data was removed.
- Owner and customer identities have correct roles.
- Email/password, Google and GitHub sign-in work in the deployed app.
- Backend and database enforce authorization independently of the frontend.
- Customer tenant isolation passes automated tests.
- D1/R2/Workers bindings match deployed code and environment.
- MCP and webhook endpoints pass authentication and abuse tests.
- Backups and rollback have been exercised.
- Free-tier limits and billing have been checked.
- Documentation reflects actual deployed state, not only intended design.

## 12. Change control

Every future project adoption must include:
- Resource inventory with exact identifiers.
- Current-state and target-state diagrams.
- Migration plan and rollback.
- Free-tier/quota check.
- Security review.
- Test evidence.
- Deployment evidence.
- Updated project-specific inventory.

Never copy production secrets or customer data from one project to another.
