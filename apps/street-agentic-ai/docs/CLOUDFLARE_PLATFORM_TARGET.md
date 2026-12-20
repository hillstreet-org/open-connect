# Open Connect platform target — Cloudflare-first

## Product entry and navigation

- Canonical product origin: `https://open-connect.site`.
- Street Agentic AI is the agent workspace/control-plane experience within Open Connect.
- Product switcher: **For You** (personal workspace), **Platform** (agent/provider/integration configuration), and **Bench** (evaluation and test runs).
- Marketplace remains the canonical resource catalog at `https://open-connect.site/resources`; this app links to it rather than creating a duplicate catalog.
- Existing MCP endpoint: `https://mcp.open-connect.site/mcp`.
- Existing model gateway base: `https://open-connect.site/v1`.

## Cloudflare service responsibilities

| Service                   | Intended responsibility                                                                                                    | Data boundary                                                                             |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| D1                        | Workspaces, memberships, projects, agents, provider metadata, resource catalog metadata, installs, approvals, audit events | Relational metadata; all queries must enforce Clerk-derived user/org/workspace membership |
| R2                        | Uploaded packages, documents, exports, agent artifacts, snapshots and backups                                              | Private buckets; short-lived signed access; path prefixes scoped to tenant/workspace      |
| KV                        | Short-lived cache, OAuth state, rate-limit counters and non-authoritative configuration cache                              | Never store provider secrets or authoritative records                                     |
| Vectorize                 | Embeddings and semantic retrieval indexes for approved knowledge sources                                                   | Tenant/workspace/project metadata filters required on every retrieval                     |
| Workers / Durable Objects | API boundary, realtime coordination, per-workspace agent/session coordination                                              | Authenticated server-side execution only                                                  |
| Queues / Workflows        | Ingestion, package scanning, indexing, sync jobs and bounded orchestration                                                 | Idempotent jobs, retry limits, dead-letter handling and audit events                      |

## Migration rules

1. Do not delete, disable, or overwrite Supabase data during the transition.
2. Inventory all Supabase tables, Storage buckets, RLS policies, triggers, RPCs, Edge Functions, auth dependencies and realtime subscriptions.
3. Map each table to D1, each object bucket to R2, and each vector/search workload to Vectorize or D1 FTS as appropriate.
4. Create versioned D1 migrations and R2 bucket policies. Preserve source IDs and timestamps; record checksums and row/object counts.
5. Backfill into isolated Cloudflare staging resources, then compare counts, sampled rows, package hashes and access-control behavior.
6. Run dual-read/dual-write only where idempotency and conflict policy are explicit. Do not silently accept divergent writes.
7. Cut over one bounded domain at a time behind feature flags. Keep rollback reads and source backups available until acceptance.
8. Remove Supabase runtime dependencies only after all consumers have migrated and the cutover has passed negative authorization tests.

## Marketplace ingestion

- Treat the Open Connect Marketplace as the canonical catalog and source of truth for published resource metadata.
- Discover resource types and source/provider metadata from the live catalog; do not invent catalog entries or imply a resource is installable when it is only metadata.
- Import or mirror records into Cloudflare D1 only through an explicit, idempotent catalog-sync job that stores the upstream ID, source, version, verification state, license, checksum and last-sync time.
- Store package bytes in private R2 buckets, not D1 rows. Keep download authorization and security review separate from catalog visibility.
- Preserve provenance and licensing. Unverified resources remain non-executable until reviewed.

## Current implementation boundary

The Street Agentic AI app currently has local-browser workspace persistence. This document records the target architecture; it does not claim D1, R2, KV, Vectorize, production DNS, authentication, or Marketplace synchronization are already provisioned or connected. Existing Open Connect Marketplace handlers currently include Supabase-backed reads and package storage. A verified migration is required before describing the platform as Supabase-free.
