# Infrastructure Project Registry

Canonical registry for the HillStreet multi-project infrastructure. Add or change projects here, not in the master prompt.

Related documents:

- [HILLSTREET_CLOUDFLARE_INFRASTRUCTURE_STANDARD.md](../HILLSTREET_CLOUDFLARE_INFRASTRUCTURE_STANDARD.md) owns architecture policy and the naming standard.
- [INFRASTRUCTURE_INVENTORY.md](../INFRASTRUCTURE_INVENTORY.md) keeps the legacy Open Connect topology and Supabase/identity history.
- [MASTER-PROMPT.md](./MASTER-PROMPT.md) is the reusable agent instruction.

This registry is the verified state index, not a second policy document.

- Cloudflare account: `HillStreet` (`c0e6bd9a7249856cb8497e7fe340e7ce`)
- GitHub organization: <https://github.com/hillstreet-org>
- All nine Cloudflare zones are on the **Free** website plan.
- Last verified: **2026-12-13** (Asia/Manila), from `Skys-MacBook-Air.local`, using the Cloudflare MCP tools and the GitHub API.

## Naming standard

Lowercase kebab-case everywhere.

| Resource | Convention | Example |
| --- | --- | --- |
| Workers & Pages app | `{project}-app` | `open-connect-app` |
| Worker by purpose | `{project}-{purpose}-worker` | `open-connect-api-worker` |
| R2 bucket | `{project}-os` | `open-connect-os` |
| Workers KV | `{project}-wk` | `open-connect-wk` |
| D1 database | `{project}-db` | `open-connect-db` |
| Artifacts | `{project}-af` | `open-connect-af` |
| Analytics Engine | `{project}-ae` | `open-connect-ae` |
| Secrets Store | `{scope}-ss` | `master-ss` |

Do not create a resource only to make a name exist. Preserve database IDs and production identifiers.

## Projects

### open-connect

| Field | Value |
| --- | --- |
| Domain | `open-connect.site` |
| GitHub | `hillstreet-org/open-connect` |
| Pages | `open-connect-app` (`open-connect.site`, `www`, `app`, `admin`, `dev`) |
| Workers | `open-connect-api`, `open-connect-mcp-auth-gateway`, `open-connect-status-worker`, `open-connect-edge`, `open-connect-hooks-worker`, `open-connect-api-staging`, `open-connect-agents-staging` |
| R2 | `open-connect-os` |
| KV | `open-connect-wk` (`f4224065e31949268604c2c2b70b9aa1`), `open-connect-cache-wk`, `open-connect-cache-staging-wk` |
| D1 | `open-connect-db` (`6505f1b0-e4f0-4eed-9c41-2d78c3285b0b`), `open-connect-db-staging` (`84f6127c-4d6c-41b9-9217-a29555c2df24`) |
| Durable Objects | `open-connect-api_OpenConnectAgent`, `open-connect-agents-staging_OpenConnectAgentPilot` |
| Auth | Clerk (`accounts`/`clerk` CNAMEs; owner Clerk ID known in memory) |
| Other | `api.open-connect.site` -> Railway `dofjgvig.up.railway.app`; `model`/`ollama` -> `169.58.68.183` |

Routes: `mcp.open-connect.site/*` -> `open-connect-api`; `mcp.open-connect.site/mcp*` and `/.well-known/oauth-protected-resource/mcp` -> `open-connect-mcp-auth-gateway`; `status.open-connect.site/*` -> `open-connect-status`.

Subdomain health (curl, 2026-12-13):

| Host | HTTP | Serves |
| --- | --- | --- |
| `open-connect.site` | 200 | Pages `open-connect-app` |
| `www.open-connect.site` | 308 | redirect to apex |
| `app.open-connect.site` | 200 | Pages `open-connect-app` |
| `admin.open-connect.site` | 302 | Cloudflare Access login (`hillstreet-identity.cloudflareaccess.com`) |
| `api.open-connect.site` | 200 | Railway origin `dofjgvig.up.railway.app` |
| `mcp.open-connect.site/` | 404 | root has no handler; `/.well-known/oauth-protected-resource/mcp` returns 200 |
| `hooks.open-connect.site` | 200 | `open-connect-hooks-worker` v1.0.0 JSON |
| `status.open-connect.site` | 200 | `open-connect-status-worker` (cut over 2026-12-13; old `open-connect-status` kept for rollback) |
| `docs.open-connect.site` | removed | dead AAAA placeholder deleted 2026-12-13; attach after the docs destination is confirmed (record saved in `~/backups/dns-docs-open-connect-2026-12-13.json`) |

### open-box

| Field | Value |
| --- | --- |
| Domain | `open-box.space` |
| GitHub | `hillstreet-org/open-box` |
| Pages | `open-box-app` (`app.open-box.space`) |
| Workers | `open-box-api-worker`, `open-box-landing-worker` |
| R2 | `open-box-os` |
| KV | none yet |
| D1 | none yet |
| Other | `rc.open-box.space` -> Cloudflare Tunnel |

### open-trade

| Field | Value |
| --- | --- |
| Domain | `hoopstreet.space` (keep; do not change) |
| GitHub | `hillstreet-org/open-trade` |
| Workers | `edge-router` holds `hoopstreet.space/*` and `*.hoopstreet.space/*` |
| R2 | `open-trade-os`; legacy `open-trade-storage` |
| KV | none yet |
| D1 | `open-trade-db` (`35828bcc-08e2-493a-a131-f0e993aefdb8`) |
| Other | apex -> Railway `3lpiuf0z.up.railway.app`; `app` -> Railway `intzq0et.up.railway.app`; PostgreSQL in the app stack |

### open-teleset

| Field | Value |
| --- | --- |
| Domain | `open-teleset.site` |
| GitHub | `hillstreet-org/open-teleset` |
| Pages | `open-teleset-dashboard` (`open-teleset.site`, `www`) |
| Workers | `open-teleset` |
| R2 | `open-teleset-os`; legacy `open-teleset` |
| KV | `open-teleset-wk` (`b69ac10658364fcfbdf78eed1d4b7f2c`), `open-teleset-cache-wk` |
| D1 | `open-teleset-db` (`89bb9cf0-e302-44be-8b61-f5f750d76686`) |

### hillstreet

| Field | Value |
| --- | --- |
| Domain | `hillstreet.space` |
| GitHub | `hillstreet-org/hillstreet`, `hillstreet-org/hillstreet-identity` |
| Pages | `hillstreet.pages.dev` (project name not verifiable while the Pages list API returns 500) |
| Workers | `hillstreet-ops`, `hillstreet-portals`, `hillstreet-ph-auth` |
| R2 | `hillstreet-os`; legacy `hillstreet-website-backups` |
| KV | `hillstreet-wk` (`a59c3f29f9fd4cf39bf87f2fe11b3601`), `hillstreet-cache-wk`, `hillstreet-identity-wk` |
| D1 | `hillstreet-db` (`188e3ad6-23f2-429b-8f75-29acff8a84bc`) |
| Other | Clerk; admin/ops/portal subdomains |

Personal-use project: no owner dashboard required unless it gains a real commercial requirement.

### fsmarketing

| Field | Value |
| --- | --- |
| Domain | `fsmarketing.pro` |
| GitHub | `hillstreet-org/fsmarketing` |
| Hosting | Railway: apex `pb4ynj17`, `www` `phm22i4f`, `portal` `z6vysszi`, `admin` `pknxz61a` |
| R2 | `fsmarketing-os` |
| KV | none yet |
| D1 | `fsmarketing-db` (`7d4e5e1a-0909-46eb-8423-4f8da9d49341`) |

### master-kanor-case

| Field | Value |
| --- | --- |
| Domain | `masterkanorcase.online` |
| GitHub | `hillstreet-org/master-kanor-case` |
| Workers | `master-kanor-case`, `master-kanor-case-ai`, `mkcase-feed`, `mkcase-landing` |
| R2 | `master-kanor-case-os` |
| KV | `master-kanor-case-cache-wk` (`92b4e52bd13d409399fabc25fe415d6b`) |
| D1 | none in Cloudflare; production database is external |
| Other | Clerk, Brevo, Resend, Cloudflare Email Routing |

Routes: `app`, `api`, `auth`, `mcp`, `status`, `docs` -> `master-kanor-case`; apex `/feed.xml` -> `mkcase-feed`; apex `/welcome` -> `mkcase-landing`.

### open-tgate

| Field | Value |
| --- | --- |
| Domain | `open-tgate.site` |
| GitHub | `hillstreet-org/open-tgate` |
| Workers | `open-tgate-dashboard` |
| R2 | legacy `open-tgate-backups` |
| Other | `api` -> `43.133.129.27` |

### open-system

| Field | Value |
| --- | --- |
| Domain | `open-system.space` |
| GitHub | `hillstreet-org/open-system` |
| Pages | `open-system-web.pages.dev` (project read returns 404; identity unverified) |
| Other | Railway `api`, `mcp`, `open-claw`; `open-claw` also uses Zeabur |

## Central resources

- R2 `master-backups-os`: first D1 exports uploaded 2026-12-13 (`<project>/database/d1/<db>/2026-12-13.sql` plus `<project>/manifests/d1-2026-12-13.sha256`), read back through the API. R2 object-storage copies, KV exports (all KV is empty) and the janitor are still missing.
- R2 `supabase-backups`: open-connect Supabase logical export (2026-11-16, 96 jsonl files). Do not delete before a verified restore.
- R2 `resource-packages`: shared packages.
- Secrets Store: one store, `default_secrets_store` (`7fbf053b3cdb48819a943037b8c1b18d`). `master-ss` is the logical standard, not a second store.
- Analytics Engine, Artifacts, Images, Stream: not yet inventoried; enable only when a project needs them.
- Billing/usage: not readable with the current token (HTTP 403). Free-plan status comes from the zone records.

## Counts

| Resource | Count | Free allowance pressure |
| --- | --- | --- |
| Zones | 9 | Free plan |
| R2 buckets | 14 | R2 free allowance |
| KV namespaces | 9 | KV free allowance |
| D1 databases | 9 | **D1 free limit is 10: one slot left** |
| Workers | 26 (authoritative `workers/scripts` search; the legacy list returned 25 and missed `open-connect-hooks-worker`) | Workers free tier |
| Pages projects (verified) | 3 | Pages free tier |
| GitHub repositories | 16 (10 public, 6 private) | - |

## Open blockers

1. **GitHub organization rename**: the request gave the same URL as old and new (`hillstreet-org` -> `hillstreet-org`). No target name supplied.
2. **D1 capacity**: 9 of 10 free databases used. New databases require consolidation or deletion, with a verified backup first.
3. **Backups partial**: D1 exports exist and were read back; R2 storage copies, restore tests and the janitor are not done. KV is empty. `master-backups-os` retains older bootstrap prefixes from 2026-12-12.
4. **Pages list API** returns HTTP 500 for the whole account; reading a known project by name works.
5. **Worker names** do not follow the standard yet; renaming a Worker means deploy under the new name, move routes and bindings, verify, then delete the old script.
6. **Secrets**: no duplicate Secrets Store should be created; reuse `default_secrets_store`.

## Safety rules

- Never delete a production resource without an explicit approval, a verified backup and a restore test.
- Never create a duplicate D1 database to satisfy a name.
- Preserve existing D1 IDs, KV IDs and zone IDs.
- One project, one isolation boundary: no shared production database between unrelated projects.
