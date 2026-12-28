# HillStreet shared platform integration audit

**Snapshot date:** 2026-12-29  
**Scope:** Read-only account/repository inventory for the shared development platform rollout  
**Production mutations:** None performed during this audit  
**GitHub work:** Documentation branch created for this standard; production branches untouched

## Confirmed existing integrations

| Platform | Finding | Status |
|---|---|---|
| GitHub | `hillstreet-org/open-connect` and `hillstreet-org/fsmarketing` exist. Open Connect has 55 workflows; FSMarketing has 9. | Connected |
| Cloudflare | `fsmarketing.pro` zone is active in the HillStreet Primary account and reports Free Website plan. Existing FSMarketing API, MCP gateway/service Workers, D1, R2, KV, queue and DLQ resources are present. The API Worker has seven credential-like bindings configured as `plain_text`; the MCP gateway's Clerk secret is `secret_text`. | Connected; API Worker secret migration is a P0 security blocker |
| Clerk | FSMarketing and Open Connect applications exist. Both production custom domains report DNS and SSL complete. | Verified |
| Clerk MCP | FSMarketing production instance has `https://mcp.fsmarketing.pro/mcp` registered as an OAuth resource. Public discovery check was queued; authenticated end-to-end MCP flow is not yet verified. | Configured; E2E pending |
| Linear | Existing `Hillstreet Groups` team and project records for FSMarketing and Open Connect are present. | Connected |
| Sentry | HillStreet organization exists. Canonical-looking project slugs include `fsmarketing` and `open-connect`; additional similarly named projects also exist and must not be deleted without consumer review. | Connected; deduplication not authorized |
| Notion | Multiple active Notion connections/workspaces exist. Search found project records, but no canonical workspace was selected for new shared-standard writes. | Connected; target selection pending |
| GitBook | HillStreet organization exists on the free plan; its Open Connect site is currently unpublished with public visibility. The Platform space contains 119 pages, including existing standards. Git Sync is configured to export GitBook content to GitHub, but its last recorded operation failed because the target branch is protected. | Connected; PR Changes and Preview checks pass; sync direction is a governance blocker |
| Docker Hub | Authenticated organization listing returns HTTP 401 because the connector sends a PAT as a Bearer token instead of exchanging it for a Docker Hub JWT. Public repository inventory confirms the real namespace is `hillstreet`; `hillstreet/fsmarketing`, `hillstreet/fsmarketing-server`, and `hillstreet/open-connect` exist. `hillstreetorg/fsmarketing` and `hillstreet/open-affiliate` do not exist. `fsmarketing-server:latest` was pushed 2026-12-27; `fsmarketing:latest` was pushed 2026-12-07. | Namespace verified; FSMarketing image choice and authenticated publishing blocked |

## FSMarketing Cloudflare findings

- The `fsmarketing-api` Worker is deployed and owns the custom domains `fsmarketing.pro`, `www.fsmarketing.pro`, `app.fsmarketing.pro`, `api.fsmarketing.pro`, and `mcp.fsmarketing.pro`.
- It uses existing `fsmarketing-db`, `fsmarketing-os`, `fsmarketing-wk`, and `fsmarketing-jobs` resources.
- The `fsmarketing-mcp-gateway` Worker has routes for `mcp.fsmarketing.pro/mcp*` and the OAuth protected-resource metadata path, and binds to `fsmarketing-mcp`.
- Existing API documentation and the landing-page product link use `/api/v1`. The production smoke test on 2026-12-29 returned HTTP 401 for `GET /api/v1/products` (route reached; authentication required) and HTTP 404 for `GET /v1/products` (canonical route absent). The shared standard recommends `/v1` on the `api.` hostname. Do not remove `/api/v1`; add `/v1` as a compatibility alias on the API hostname, test both routes, and migrate clients separately.
- The existing FSMarketing deployment documentation says the Cloudflare queue consumer remains fail-closed while the remote renderer is unconfigured. Do not claim video rendering is operational based on Worker health.
- Read-only Worker settings inventory found these credential-like `plain_text` bindings on `fsmarketing-api`: `CLERK_SECRET_KEY`, `LANGFUSE_SECRET_KEY`, `KLING_API_KEY`, `LUMA_API_KEY`, `MINIMAX_API_KEY`, `PIKA_API_KEY`, and `RUNWAY_API_KEY`. No values were read or emitted. `fsmarketing-mcp-gateway` has `CLERK_SECRET_KEY` as `secret_text`; `fsmarketing-mcp` has only a Service Binding. Migrate the API Worker credentials to encrypted secrets without rotation, then verify before any further production deployment.
- Production smoke test: `GET https://api.fsmarketing.pro/health` returned 200; `GET https://mcp.fsmarketing.pro/.well-known/oauth-protected-resource/mcp` returned 200; unauthenticated MCP `initialize` returned 401. This verifies routing and unauthenticated access control only, not an authenticated OAuth tool call.
- The FSMarketing Docker publishing workflow currently targets `docker.io/hillstreet/open-affiliate` (not found), while the deployment documentation names `hillstreetorg/fsmarketing` (also not found). Existing candidates are `docker.io/hillstreet/fsmarketing-server` and `docker.io/hillstreet/fsmarketing`; the former has the newer `latest` tag. Confirm which existing repository is the intended server image before changing the workflow. The GitHub Docker Hub login failed with `unauthorized: incorrect username or password`, and the publish step skipped; no image was pushed.

## Existing checkout safety

- The local Open Connect checkout is on `main`, 2,830 commits behind `origin/main`, and has an untracked `DESIGN.md`. It was not modified.
- The local FSMarketing checkout is on `fix/autopilot-log-loop-guard` and has existing modified/untracked files: `.github/workflows/autopilot.yml`, `.gitignore`, and `tests/test_autopilot.py`. They were not modified.
- The local Docker daemon is available. Docker Hub credential configuration exists locally, but a usable authenticated push was not proven.
- A Google Cloud SDK binary and one active gcloud account exist for project `metal-cascade-517904-u7`, but `gcloud run services list` failed because the stored auth token requires interactive reauthentication. Cloud Run service inventory and a $0 deployment path have not been verified.
- GitBook organization metadata reports the free plan and an ended trial. The Open Connect site is unpublished (`published=false`) despite public visibility and an Ultimate site type. Git Sync direction is `export` to `hillstreet-org/open-connect`; the last operation failed because its generated GitBook branch was protected. Do not flip sync direction, unprotect branches, or publish the site without reviewing content ownership, diffs, and plan requirements.

## Blockers and safe next actions

1. Repair Docker Hub authentication using the proper login/JWT flow without exposing or rotating existing credentials; then verify write access to the existing `hillstreet` namespace.
2. Migrate the seven credential-like `plain_text` bindings on `fsmarketing-api` to encrypted Worker secrets, preserving their existing values and avoiding rotation. Do not deploy the API Worker until this is validated.
3. Confirm whether `hillstreet/fsmarketing-server` or `hillstreet/fsmarketing` is the canonical FSMarketing container image before modifying the workflow.
4. Select the canonical Notion workspace before creating or changing pages.
5. Resolve GitBook source-of-truth direction: current Git Sync exports GitBook to GitHub and failed on branch protection. Review the GitBook/GitHub diff and free-plan publishing constraints before changing sync direction or publishing.
6. Complete an authenticated FSMarketing MCP OAuth initialize/tool-call test; the unauthenticated 401 is only an access-control check.
7. Reauthenticate gcloud interactively only if Cloud Run becomes necessary, then inspect services and billing/free-tier constraints. Keep Cloud Run and Render disabled by default.
8. The `/v1` API-hostname alias is implemented and merged to FSMarketing `main` in PR #30 (`a52ca23`), but production still requires a Cloudflare Worker deployment. Preserve `/api/v1` for current clients and the root-domain frontend.

## Change policy

This snapshot is evidence from the stated audit date, not a permanent claim of current service health. Re-run the relevant read-only inventory before each production change. Preserve existing resources, data, secrets, DNS and rollback paths until the replacement has passed acceptance.


## FSMarketing follow-up after this audit

- The canonical `/v1` alias, regression tests, API documentation update, and `platform.yaml` manifest were merged to `hillstreet-org/fsmarketing` `main` in PR #30 (`a52ca23`). GitHub metadata reports `mergedBy=master-kanor`; I did not issue a merge action. The PR had no review decision while the Kilo Code Review check was still pending.
- Cloudflare Worker validation passed on the PR, including the dry-run check; no Cloudflare production deployment was performed. Post-merge production smoke still returned 404 for `/v1/products` and 401 for legacy `/api/v1/products`, confirming the Worker alias has not been deployed.
- The Docker Hub publish workflow completed but skipped image build/push after Docker Hub login failed with `unauthorized: incorrect username or password`. No image was published.
- The main-branch Autopilot workflow was still running at the time of this snapshot; its final outcome and any side effects require a final run audit. The separate Docker Hub publish workflow completed without publishing an image because login failed.
- The Linear connector refused new issue creation because the workspace's free issue limit was reached. No paid upgrade was attempted.

## Open Connect standard PR validation

- PR: https://github.com/hillstreet-org/open-connect/pull/1566
- Branch: `chore/hillstreet-engineering-platform-standard`
- GitHub `Build & validate`: success.
- GitBook `Changes` and `Preview`: success.
- Automated formatting/lint workflow: success; changed-file inventory remains the three intended documentation/configuration files.
- PR is protected with the `do-not-merge` label because the repository has scheduled PR automation that can auto-merge eligible PRs and trigger a production deployment. No merge or production deployment has been performed.
