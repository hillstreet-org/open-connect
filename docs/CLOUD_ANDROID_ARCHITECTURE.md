# Cloud Android control plane

## Scope

Open Connect supports two distinct Android device modes behind one provider-neutral control plane:

- **Persistent**: a reusable, owner-scoped device with retained state and explicit snapshot/restore operations.
- **Ephemeral**: a job-scoped device with an expiry and mandatory cleanup after its job.

This control plane is separate from Cloud Phone (Twilio numbers) and Cloud Computer (Linux desktop sessions). Neither is an Android runtime.

## Runtime boundary

Cloudflare Workers, D1, R2, Queues and Durable Objects can implement the control plane, metadata, coordination and artifact storage. They do not themselves run a full Android Emulator. A compatible Android virtualization provider or separately operated Android host is required for a real device. GitHub Actions is CI, not a 24/7 device host.

## Safety and spend policy

Default policy is deliberately closed:

- provider provisioning disabled;
- maximum approved cost: USD 0;
- unknown pricing is rejected;
- free quota must be verified from provider evidence;
- explicit provisioning approval is required even for verified zero-cost capacity;
- maximum one persistent device and one concurrent ephemeral device;
- ephemeral devices must have expiry and cleanup;
- no automatic subscriptions, paid trials, overage or paid fallback.

The initial provider adapters must remain discovery/contract-only until an authorized provider can prove zero-cost capacity and the runtime contract. Do not place provider credentials in D1, R2, source code, GitHub Actions logs or client bundles. Store only opaque secret references in approved secret management.

## Components

- D1: owner-scoped device registry and append-only audit events.
- Workers: authenticated API and policy enforcement.
- Queues: bounded provisioning and cleanup jobs, with idempotency keys and dead-letter handling.
- Durable Objects: per-device lifecycle lease and command serialization.
- R2: encrypted snapshots and test artifacts, with short-lived signed access.
- Provider adapter: availability, list, create, start, stop, delete, snapshot, restore and connection contract.
- GitHub: source, tests and CI only; not a persistent Android host.

## Lifecycle

`queued -> provisioning -> starting -> running -> stopping -> stopped`

Snapshot and restore are explicit transitions. Invalid transitions must be rejected. Provider callbacks must be authenticated, idempotent and correlated to an owned device. Ephemeral cleanup is scheduled from `expires_at`; cleanup failure is audited and retried with a bounded policy.

## Database

Apply `cloudflare/d1/cloud-android.sql` only after reviewing it against the target D1 environment. It is not automatically applied by this change. The schema stores metadata only; it does not contain provider secrets or device filesystem contents.

## Current implementation boundary

The policy module and tests define cost, approval, quota, concurrency and lifecycle invariants. No provider is enabled and no Android instance is created. A live runtime requires an authorized provider integration, verified zero-cost quota and a real device connection smoke test. If no provider can satisfy the USD 0 ceiling, the feature must remain in control-plane-only mode.
