# Open Connect MCP authentication gateway

This is a dedicated Cloudflare Worker for authenticating requests to the existing
Open Connect MCP backend. It is intentionally separate from
`services/open-connect-mcp`, which owns the existing backend Worker and its
D1, KV, AI and Durable Object bindings.

## Public endpoints

- MCP transport: `https://mcp.open-connect.site/mcp`
- Protected-resource metadata: `https://mcp.open-connect.site/.well-known/oauth-protected-resource/mcp`
- Clerk issuer: `https://clerk.open-connect.site`

## Request path

```text
MCP client
  -> mcp.open-connect.site/mcp
  -> open-connect-mcp-auth-gateway
       - validates Clerk RS256 signature using public JWKS
       - validates exact issuer, resource audience, exp, nbf and subject
       - challenges missing or invalid tokens with HTTP 401
  -> MCP_BACKEND service binding
  -> existing open-connect-api Worker
  -> existing MCP handler and tools
```

The gateway does not implement a second MCP server, tool catalogue, session store,
database, KV namespace, AI binding or Durable Object. The backend service binding
keeps the existing application runtime as the single source of truth.

## Non-destructive routing

The Wrangler manifest adds only the exact metadata and MCP transport routes.
The existing `mcp.open-connect.site/*` wildcard route to `open-connect-api`
remains in place for other paths. Do not rename, replace, delete or redeploy the
backend Worker as part of a gateway-only change.

## Configuration

- Worker name: `open-connect-mcp-auth-gateway`
- Backend binding: `MCP_BACKEND -> open-connect-api`
- Clerk issuer: `https://clerk.open-connect.site`
- MCP resource audience: `https://mcp.open-connect.site/mcp`
- No Clerk secret or signing private key is stored in the gateway.
- Public JWKS is cached for five minutes.

## Validation

Run from the repository root:

```bash
node --test services/open-connect-mcp-auth-gateway/worker.test.mjs
npm run test:open-connect-mcp
npx eslint services/open-connect-mcp-auth-gateway/worker.mjs services/open-connect-mcp-auth-gateway/worker.test.mjs
npx wrangler deploy --dry-run --config services/open-connect-mcp-auth-gateway/wrangler.jsonc
```

Production acceptance additionally requires a real Clerk OAuth sign-in, a
valid authenticated MCP initialize/tools/list request, rejection of expired and
wrong-audience tokens, session continuity, and a verified rollback procedure.
Public discovery checks alone do not establish authenticated end-to-end success.
