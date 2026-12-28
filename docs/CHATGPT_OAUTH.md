# Connect Open Connect to ChatGPT

Create a custom ChatGPT app named **Open Connect Clerk** with the MCP server URL
`https://mcp.open-connect.site/mcp`. Choose **OAuth** and leave the client ID and
secret blank so ChatGPT can register with Clerk. Sign in, approve the connection,
and select the new app by name in a new conversation. Ask ChatGPT to run
`open_connect_status` and confirm it returns `operational`.

The live discovery document for this endpoint advertises
`https://clerk.open-connect.site` as the authorization server. A consent page
served by `open-connect.site/oauth/authorize` with an `oc_cli_…` client ID
belongs to the legacy connection. Return to ChatGPT settings and check which
app was selected. Review an older duplicate and its grants before disconnecting it.

## Open Connect native OAuth and developer API keys

Generic clients, including Composio and Codex, use `https://open-connect.site/mcp` with issuer `https://open-connect.site` and resource audience `https://open-connect.site/mcp`. This route validates Open Connect-issued bearer keys. The separate `https://mcp.open-connect.site/mcp` endpoint is Clerk-backed and reserved for the ChatGPT-specific custom app; do not mix credentials between these endpoints.

## Administrator access

Clients may explicitly request `control:write` for admin tools such as `configure_connection`.
Only an Admin or legacy Owner can approve this scope. The server checks the role at consent,
again when exchanging the authorization code, and when executing control operations.
Default consent stays read-only. Existing tokens are not upgraded by this deployment.

The consent screen offers Requested, Read only, Builder, Developer, and (for Admin/Owner accounts)
Administrator profiles. Administrator explicitly includes every supported scope, including
`resources:write`, `connections:invoke`, `tools:invoke`, and `control:write`. Choosing a profile
shows its exact scope list before approval. A non-admin cannot approve a client request containing
`control:write`; they can select a lower profile. Database checks remain authoritative.

Apply `20261024113601_restrict_oauth_consent_to_authenticated.sql` after the administrator
consent migration. It removes any legacy explicit `anon` EXECUTE grant, which revoking PUBLIC
alone does not remove. Public PKCE token exchange remains available; consent requires sign-in.

## AI client configuration

Use `https://open-connect.site/mcp` as the **Streamable HTTP MCP** endpoint for generic OAuth clients such as Composio and Codex, with dynamic registration and PKCE S256. Compatible clients may use a dedicated Open Connect bearer API key instead. ChatGPT's dedicated Clerk app continues to use `https://mcp.open-connect.site/mcp`.
Do not paste a key into a URL, prompt, skill, or shared configuration. Keep model access at
`https://open-connect.site/v1` separate from the MCP tools endpoint.

Dynamic registration accepts `https` callbacks for web clients and `http` loopback callbacks
(`127.0.0.1`, `localhost`, `::1`) for native/desktop clients such as Qoder, Cursor and Claude
Code, per RFC 8252 §7.3. Loopback callbacks match by host and path, so the client may use any
local port it chooses at runtime; the port is intentionally ignored. Public clients register
with `token_endpoint_auth_method` `none` (or omit it); no client secret is issued.

Manus, Claude, Grok, Mistral, and Hermes each control their own MCP installation,
OAuth support, tool refresh, and action approvals. Use the host's supported MCP settings or
an authorized MCP bridge; an endpoint URL does not enable MCP in a host that lacks support.
After authorization, call `open_connect_status`, then `get_admin_access` and the relevant
provider's bounded read operation. Verify the resulting grants through that exact host.
Passing the official MCP client transport tests does not establish a completed installation
inside every third-party AI client. Reconnect after a token expires or consent changes.

See [Cloud workspaces](CLOUD_WORKSPACES.md) for cloud execution and saved-session requirements.

For an existing connection, use the signed-in **API keys & MCP** page to update the exact owned
active key's access profile, or reconnect with a client request that includes `control:write`.
The owner key update preserves its token, expiry and organization/workspace/project boundary.
Verify the resulting scopes with `open_connect_status` through the original client.
ChatGPT's **Allow all actions** setting controls host approvals; it does not grant server scopes.

Credential values are created and edited in the signed-in **Secrets** page. MCP exposes metadata
and opaque references, not raw credential writes or browser password injection. A skill update
does not install an executor or create a permanent browser session. After a server tool-schema
change, refresh the existing app using the host's supported app settings.

Rollout: deploy and verify the MCP per-tool scope checks first, then apply
`20261014121000_admin_oauth_consent.sql`. During the short interval, requests for the
newly advertised scope fail closed until the database allowlist is updated.
Rollback can restore the prior consent/exchange definitions and discovery metadata; no existing
key grants or account roles are rewritten by this migration.
