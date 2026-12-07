# Canonical Project Index

These are pointers, not duplicate project repositories. Each project retains its own source code, issues, documentation, secrets, and deployment boundaries.

| Project | Canonical repository | Data boundary | Notes |
|---|---|---|---|
| Open KobePlay | `hillstreet-ph/open-kobeplay` | open-operations / `open_kobeplay` | Operations product; client/private operations boundaries remain separate |
| Open System | `hillstreet-ph/open-system` | open-platform / `open_system` | Execution and agent supervisor plane |
| Open Connect | `hillstreet-org/open-connect` (current collaboration repo) | open-platform / `open_connect` | Canonical control plane; reconcile hillstreet-ph legacy repo before any retirement |
| Open Box | `hillstreet-ph/open-box` | open-platform / `open_box` | File, artifact, index and storage plane |
| Open TGate | `hillstreet-ph/open-tgate` | open-operations / `open_tgate` | Telegram gateway and communications integration |
| Open Hub | `hillstreet-ph/open-hub` | open-platform / `open_hub` | User-facing AI workspace |
| Open Teleset | `hillstreet-ph/open-teleset` | open-operations / `open_teleset` | Communications and telephony |
| Open Payment | `hillstreet-ph/open-payment` | open-operations / `open_payment` | Payment integration; heightened change approval |

## Portfolio boundaries

- HillStreet is the organization and technology portfolio.
- HoopStreet and KobePlay remain distinct business workspaces and data-access boundaries.
- Do not merge their identity providers, databases, client data, billing, or staff-only operations.
- Add other active repositories (for example Open Trade or Open Automation) only after inventory confirms their current owner, canonical slug, and data boundary.
- Historical names such as Open Model/Open Box and older hillstreet-ph/hillstreet-org repository copies must be reconciled before renaming, archiving, or deleting anything.

Each project index should link to the authoritative repo README, AGENTS.md, architecture docs, current tracker, deployment evidence, and approved knowledge references. Do not copy project secrets or raw customer data into this index.
