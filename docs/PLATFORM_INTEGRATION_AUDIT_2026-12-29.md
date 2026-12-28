# HillStreet shared platform integration audit

**Snapshot date:** 2026-12-29  
**Scope:** Read-only account/repository inventory for the shared development platform rollout  
**Production mutations:** None performed during this audit  
**GitHub work:** Documentation branch created for this standard; production branches untouched

## Confirmed existing integrations

| Platform | Finding | Status |
|---|---|---|
| GitHub | `hillstreet-org/open-connect` and `hillstreet-org/fsmarketing` exist. Open Connect has 55 workflows; FSMarketing has 9. | Connected |
| Cloudflare | `fsmarketing.pro` zone is active in the HillStreet Primary account and reports Free Website plan. Existing FSMarketing Worker, D1, R2, KV, queue and DLQ resources are present. | Connected |
| Clerk | FSMarketing and Open Connect applications exist. Both production custom domains report DNS and SSL complete. | Verified |
| Clerk MCP | FSMarketing production instance has `https://mcp.fsmarketing.pro/mcp` registered as an OAuth resource. Public discovery check was queued; authenticated end-to-end MCP flow is not yet verified. | Configured; E2E pending |
| Linear | Existing `Hillstreet Groups` team and project records for FSMarketing and Open Connect are present. | Connected |
| Sentry | HillStreet organization exists. Canonical-looking project slugs include `fsmarketing` and `open-connect`; additional similarly named projects also exist and must not be deleted without consumer review. | Connected; deduplication not authorized |
| Notion | Multiple active Notion connections/workspaces exist. Search found project records, but no canonical workspace was selected for new shared-standard writes. | Connected; target selection pending |
| GitBook | HillStreet organization exists with private spaces including Platform and API Reference. Platform space has existing draft change requests. | Connected; publication/sync model needs review |
| Docker Hub | Multiple connections exist, but organization listing returned HTTP 401 because the connector sent a PAT as a Bearer token where the Docker Hub API expected a login JWT. | Blocked |

## FSMarketing Cloudflare findings

- The `fsmarketing-api` Worker is deployed and owns the custom domains `fsmarketing.pro`, `www.fsmarketing.pro`, `app.fsmarketing.pro`, `api.fsmarketing.pro`, and `mcp.fsmarketing.pro`.
- It uses existing `fsmarketing-db`, `fsmarketing-os`, `fsmarketing-wk`, and `fsmarketing-jobs` resources.
- The `fsmarketing-mcp-gateway` Worker has routes for `mcp.fsmarketing.pro/mcp*` and the OAuth protected-resource metadata path, and binds to `fsmarketing-mcp`.
- Existing API documentation uses `/api/v1`. The shared standard recommends `/v1` on the `api.` hostname. Do not remove `/api/v1` until the route implementation, clients, tests, and traffic have been reconciled; introduce `/v1` additively if needed.
- The existing FSMarketing deployment documentation says the Cloudflare queue consumer remains fail-closed while the remote renderer is unconfigured. Do not claim video rendering is operational based on Worker health.
- The FSMarketing Docker publishing workflow currently targets `docker.io/hillstreet/open-affiliate`, while the deployment documentation names `hillstreetorg/fsmarketing`. Resolve the intended Docker Hub namespace and authentication before changing the image target or enabling publishing.

## Existing checkout safety

- The local Open Connect checkout is on `main`, 2,830 commits behind `origin/main`, and has an untracked `DESIGN.md`. It was not modified.
- The local FSMarketing checkout is on `fix/autopilot-log-loop-guard` and has existing modified/untracked files: `.github/workflows/autopilot.yml`, `.gitignore`, and `tests/test_autopilot.py`. They were not modified.
- The local Docker daemon is available. Docker Hub credential configuration exists locally, but a usable authenticated push was not proven.
- A Google Cloud SDK binary and one active gcloud account exist for project `metal-cascade-517904-u7`. Cloud Run service inventory and a $0 deployment path have not yet been verified.

## Blockers and safe next actions

1. Repair Docker Hub authentication using the proper login/JWT flow without exposing or rotating existing credentials; then verify access to the intended namespace and repository.
2. Confirm whether `hillstreetorg/fsmarketing` is the intended image target before modifying the workflow.
3. Select the canonical Notion workspace before creating or changing pages.
4. Review existing GitBook Platform-space drafts and site visibility before adding or publishing documentation.
5. Complete an authenticated FSMarketing MCP initialize/tool-call test; the Clerk public discovery check is not end-to-end OAuth evidence.
6. Inventory Cloud Run services and billing/free-tier constraints before considering container migration. Keep Cloud Run and Render disabled by default.
7. Reconcile the existing `/api/v1` routes with the desired canonical `/v1` routes through additive compatibility, not a breaking cutover.

## Change policy

This snapshot is evidence from the stated audit date, not a permanent claim of current service health. Re-run the relevant read-only inventory before each production change. Preserve existing resources, data, secrets, DNS and rollback paths until the replacement has passed acceptance.
