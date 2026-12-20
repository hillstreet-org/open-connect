# Street Agentic AI

A separate TanStack Start application for the HillStreet agent workspace. It integrates through the existing Open Connect gateway and MCP service; it does not replace or modify the root Open Connect application.

## Local development

Install with the app-local pnpm lockfile and start the Vite server using the app-local scripts.

## Validation

Run the app-local test, typecheck, production build, and Wrangler dry-run commands before publishing.

## Cloudflare staging

This package targets the isolated Worker name street-agentic-ai-staging and its workers.dev hostname. It has no production database, production DNS binding, or production secrets configured.

Use the local Wrangler CLI to inspect account access and run the dry-run. Deploy only after confirming no-cost eligibility and staging access controls. Do not add credentials to Vite client variables, source files, or this README. Server credentials must be stored only as Cloudflare Worker secrets after the relevant authorization flow is reviewed.

## Integration status

The initial application shell is intentionally non-sensitive. Model requests, MCP tool execution, user authentication, persistent knowledge, and provider session synchronization remain unavailable until their server-side authorization and provider interfaces are implemented and verified. Unverified agents must never be presented as connected.
