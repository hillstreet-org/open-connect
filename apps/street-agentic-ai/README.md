# Street Agentic AI

A separate TanStack Start application for the HillStreet AI workspace. It is an application layer for organizing workspaces and later connecting authorized agents, model providers, project knowledge, integrations, and governed operations. The root Open Connect application and its gateway remain authoritative.

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`.

## Workspace management (current foundation)

The first release supports creating, selecting, renaming, and archiving workspaces. Workspace records are persisted in browser `localStorage` under a versioned key. This is a local-only foundation: it does not synchronize between browsers or devices and must not be used for confidential shared data. Clearing browser site data removes these local records.

The dashboard exposes the planned modules for AI Agents, AI Providers, AI Knowledge, AI Integrations, AI Operations, and Security & Access. These are honest configuration/status surfaces, not claims that external services are connected. Agent execution, private chat-history synchronization, shared RAG storage, and gateway calls remain disabled until identity, server-side persistence, and each integration contract are implemented and verified.

## Validation

Run from this directory:

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm exec wrangler deploy --dry-run
```

## Cloudflare staging

The package targets the isolated Worker `street-agentic-ai-staging` and its `workers.dev` hostname. It has no production database, production DNS binding, or production secrets configured. A successful Wrangler dry-run validates packaging only; it does not prove live access control or production readiness.

Do not add credentials to Vite client variables, source files, or this README. Server credentials must be stored only as Cloudflare Worker secrets after the relevant authorization flow is reviewed. Do not change the root Open Connect Pages project, DNS, database, or production deployment configuration from this package.
