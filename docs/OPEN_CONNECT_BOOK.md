# Open Connect Book

## Start here

Open Connect brings workspaces, integrations, and AI tools together. The public website is [open-connect.site](https://open-connect.site). The status hostname is [status.open-connect.site](https://status.open-connect.site).

## Connect and integrate

Use the existing MCP entry point at `https://mcp.open-connect.site/mcp` where configured. The dedicated `https://mcp.open-connect.site/mcp` URL is live behind the Clerk OAuth gateway, with public OAuth discovery and exact resource audience validation; existing clients using the issuer-hosted resource audience remain compatible.

## Planned public services

| Host | Purpose |
| --- | --- |
| app.open-connect.site | Client workspace |
| api.open-connect.site | Versioned API |
| hooks.open-connect.site | Planned hostname for signed provider webhooks. The repository’s `/api/webhooks/$id` receiver uses a shared secret and delivery ID. |
| docs.open-connect.site | Planned public documentation hostname |

## Status and support

The status service checks public reachability of the website, control-plane API, and MCP discovery. Check the JSON output at `/api/status`. Report documentation and public product issues through [GitHub](https://github.com/hillstreet-org/open-connect/issues). Keep credentials and customer data out of public issues.
