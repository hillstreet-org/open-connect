# Central R2 Backup Retention Policy

**Status:** Source-controlled; deployment pending Billing Read reauthorization and production backup-set validation.  
**Destination:** Cloudflare R2 bucket `master-backups-os`.  
**Worker:** `master-backups-janitor-worker`.  
**Schedule:** Daily at 04:00 UTC, after the existing 03:00 UTC R2 backup schedule.

## Retention

- Keep at least the newest **two verified backup sets per project**.
- Retain verified backup sets for at least **30 days**.
- Never lower the 30-day minimum or the two-set minimum through runtime parameters.
- The scheduled Worker applies the policy. Any manual invocation defaults to dry-run.

## Eligible object paths

The janitor only examines these seven prefixes:

- `open-connect-os/backups/YYYY-MM-DD/`
- `open-box-os/backups/YYYY-MM-DD/`
- `open-trade-os/backups/YYYY-MM-DD/`
- `open-teleset-os/backups/YYYY-MM-DD/`
- `hillstreet-os/backups/YYYY-MM-DD/`
- `fsmarketing-os/backups/YYYY-MM-DD/`
- `master-kanor-case-os/backups/YYYY-MM-DD/`

Each set must contain a `manifest.json` with:

- `schema_version: 1`
- the exact project name
- a matching UTC `created_at` date
- `complete: true`
- `verified: true`
- `integrity: "sha256"`
- a non-empty object list containing each key, byte size, and SHA-256 digest

The janitor verifies that the manifest is readable, all listed keys are inside the same dated set, every object exists, sizes match, no unlisted objects are present, and every digest has the expected SHA-256 format. The backup producer is responsible for computing and verifying the actual digest before publishing the manifest.

## Hard exclusions

The janitor never scans or deletes:

- `private/`
- `evidence/`
- `legacy/`
- `source/`
- root manifests
- unknown project prefixes
- any project bucket outside `master-backups-os`

In particular, Master Kanor Case private evidence is excluded from automatic retention. Legacy migration data remains untouched until the relevant project has a successful restore test and migration acceptance.

## Deletion gate

A dated set is eligible only when:

1. Its manifest passes all completeness and integrity metadata checks.
2. Every listed object exists and matches its recorded size.
3. At least two newer verified sets exist for that project.
4. The set is older than the 30-day retention threshold.
5. The set contains no unlisted objects.

Deletion is limited to the exact manifest-listed keys and that set's `manifest.json`. Unknown keys are never deleted.

## Current behavior

The Worker source is added to GitHub but is not yet deployed. The current central bucket contains historical/legacy prefixes, not standardized `backups/YYYY-MM-DD/` sets. Therefore the janitor will delete **nothing** until a project backup producer publishes complete, verified sets in the new format.

The existing Open Connect Supabase janitor is a separate legacy workflow and does not manage `master-backups-os`. It must not be treated as proof that the central janitor is active.

## Rollback and audit

- Keep the old source buckets until restore testing and acceptance are complete.
- The janitor logs per-project counts, skipped manifests, and deletion summaries.
- A project-level error fails closed for that project; other projects can continue.
- If the manifest is missing, malformed, stale, incomplete, or inconsistent, the set is retained.
- Do not manually delete a project prefix to resolve a janitor error.
