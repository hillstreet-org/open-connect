const DEFAULT_ISSUER = "https://clerk.open-connect.site";
const DEFAULT_RESOURCE = "https://mcp.open-connect.site/mcp";
const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const METADATA_PATH = "/.well-known/oauth-protected-resource/mcp";
const LEGACY_METADATA_PATH = "/.well-known/oauth-protected-resource";
const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
const jwksCache = new Map();

const TOOLS = [
  {
    name: "open_connect_status",
    description: "Return the current Open Connect service status.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "open_connect_agent_chat",
    description: "Send a message to the Open Connect assistant.",
    inputSchema: {
      type: "object",
      properties: { message: { type: "string" } },
      required: ["message"],
      additionalProperties: false,
    },
  },
];

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}

function settings(env) {
  return {
    issuer: (env.CLERK_ISSUER || DEFAULT_ISSUER).replace(/\/$/, ""),
    resource: env.MCP_RESOURCE_URL || DEFAULT_RESOURCE,
  };
}

function metadata(env) {
  const { issuer, resource } = settings(env);
  return {
    resource,
    authorization_servers: [issuer],
    bearer_methods_supported: ["header"],
  };
}

function challenge(env, error) {
  const resourceMetadata = new URL(
    METADATA_PATH,
    new URL(settings(env).resource).origin,
  ).toString();
  const value = `Bearer resource_metadata="${resourceMetadata}"${error ? `, error="${error}"` : ""}`;
  return json({ error: error || "unauthorized" }, 401, {
    "www-authenticate": value,
    "access-control-allow-origin": "*",
  });
}

function scopeChallenge(env, requiredScopes) {
  const resourceMetadata = new URL(
    METADATA_PATH,
    new URL(settings(env).resource).origin,
  ).toString();
  const scope = requiredScopes.join(" ");
  return json({ error: "insufficient_scope", required_scopes: requiredScopes }, 403, {
    "www-authenticate": `Bearer resource_metadata="${resourceMetadata}", error="insufficient_scope", scope="${scope}"`,
    ...corsHeaders(),
  });
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonSegment(segment) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(segment)));
}

function readBearer(request) {
  const value = request.headers.get("authorization");
  if (!value) return null;
  const match = /^Bearer\s+([^\s]+)$/i.exec(value);
  return match?.[1] || null;
}

async function getJwks(issuer, env) {
  const url = `${issuer}/.well-known/jwks.json`;
  const cached = jwksCache.get(url);
  if (cached && cached.expiresAt > Date.now()) return cached.keys;

  const fetcher = env.fetch || fetch;
  const response = await fetcher(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("clerk_jwks_unavailable");
  const body = await response.json();
  if (!Array.isArray(body.keys) || body.keys.length === 0) throw new Error("clerk_jwks_invalid");
  jwksCache.set(url, { keys: body.keys, expiresAt: Date.now() + JWKS_CACHE_TTL_MS });
  return body.keys;
}

export async function verifyClerkToken(token, env) {
  const { issuer, resource } = settings(env);
  if (typeof token !== "string" || token.length > 16_384) throw new Error("invalid_token");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("invalid_token");

  let header;
  let claims;
  try {
    header = decodeJsonSegment(parts[0]);
    claims = decodeJsonSegment(parts[1]);
  } catch {
    throw new Error("invalid_token");
  }

  if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
    throw new Error("invalid_token");
  }
  if (claims.iss !== issuer) throw new Error("invalid_issuer");
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(resource)) throw new Error("invalid_audience");

  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(claims.exp) || claims.exp <= now - 30) throw new Error("expired_token");
  if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now + 30)) {
    throw new Error("token_not_yet_valid");
  }
  if (typeof claims.sub !== "string" || !claims.sub.trim()) throw new Error("invalid_subject");

  let jwk;
  try {
    jwk = (await getJwks(issuer, env)).find((key) => key.kid === header.kid && key.kty === "RSA");
  } catch {
    throw new Error("jwks_unavailable");
  }
  if (!jwk) throw new Error("unknown_signing_key");

  try {
    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      decodeBase64Url(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
    if (!valid) throw new Error("invalid_signature");
  } catch {
    throw new Error("invalid_signature");
  }

  return claims;
}

async function authenticatedRequest(request, env) {
  const token = readBearer(request);
  if (!token) return { response: challenge(env) };
  try {
    return { claims: await verifyClerkToken(token, env) };
  } catch {
    return { response: challenge(env, "invalid_token") };
  }
}

function hasScopes(claims, requiredScopes) {
  const value = claims?.scope;
  const granted = new Set(
    Array.isArray(value)
      ? value.filter((scope) => typeof scope === "string")
      : typeof value === "string"
        ? value.split(/\s+/).filter(Boolean)
        : [],
  );
  return requiredScopes.every((scope) => granted.has(scope));
}

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "Authorization, Content-Type, Accept, Mcp-Session-Id",
  };
}

export class OpenConnectAgent {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sql = state.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS turns (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, content TEXT NOT NULL, at INTEGER NOT NULL)",
    );
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/history") {
      return json({
        turns: this.sql.exec("SELECT role, content, at FROM turns ORDER BY id").toArray(),
      });
    }
    if (url.pathname === "/reset") {
      this.sql.exec("DELETE FROM turns");
      return json({ ok: true });
    }
    if (url.pathname === "/chat") {
      const body = await request.json();
      const message = String(body.message || "").trim();
      if (!message) return json({ error: "message_required" }, 400);
      const history = this.sql
        .exec("SELECT role, content FROM turns ORDER BY id DESC LIMIT 20")
        .toArray()
        .reverse();
      const messages = [
        {
          role: "system",
          content:
            "You are the Open Connect assistant. Be concise. Never invent pricing or plan details.",
        },
        ...history.map((turn) => ({ role: turn.role, content: turn.content })),
        { role: "user", content: message },
      ];
      let reply = "(model unavailable)";
      try {
        const result = await this.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
          messages,
          max_tokens: 512,
        });
        reply = result.response || reply;
      } catch (error) {
        reply = `Model error: ${error.message}`;
      }
      const now = Date.now();
      this.sql.exec("INSERT INTO turns (role, content, at) VALUES (?, ?, ?)", "user", message, now);
      this.sql.exec(
        "INSERT INTO turns (role, content, at) VALUES (?, ?, ?)",
        "assistant",
        reply,
        now,
      );
      return json({ reply });
    }
    return json({ error: "not_found" }, 404);
  }
}

async function handleMcp(request, env) {
  const auth = await authenticatedRequest(request, env);
  if (auth.response) return auth.response;
  if (!hasScopes(auth.claims, ["mcp:connect"])) return scopeChallenge(env, ["mcp:connect"]);

  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405, { allow: "POST, OPTIONS" });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }

  const id = body.id === undefined ? null : body.id;
  if (body.method === "notifications/initialized") return new Response(null, { status: 202 });
  if (body.method === "initialize") {
    const requestedVersion = body.params?.protocolVersion;
    const protocolVersion = MCP_PROTOCOL_VERSIONS.includes(requestedVersion)
      ? requestedVersion
      : MCP_PROTOCOL_VERSIONS[0];
    return json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "open-connect-mcp", version: "1.1.0" },
      },
    });
  }
  if (body.method === "tools/list") return json({ jsonrpc: "2.0", id, result: { tools: TOOLS } });

  if (body.method === "tools/call") {
    const name = body.params?.name;
    const args = body.params?.arguments || {};
    if (name === "open_connect_status") {
      if (!hasScopes(auth.claims, ["resources:read"])) {
        return scopeChallenge(env, ["resources:read"]);
      }
      return json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify({ status: "operational", environment: env.ENVIRONMENT }),
            },
          ],
        },
      });
    }
    if (name === "open_connect_agent_chat") {
      if (!hasScopes(auth.claims, ["agents:invoke"])) {
        return scopeChallenge(env, ["agents:invoke"]);
      }
      if (!env.AGENT)
        return json(
          { jsonrpc: "2.0", id, error: { code: -32000, message: "Agent service unavailable" } },
          503,
        );
      const stub = env.AGENT.get(env.AGENT.idFromName(`${auth.claims.sub}:default`));
      const response = await stub.fetch(
        new Request("https://agent.internal/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ message: String(args.message || "") }),
        }),
      );
      const result = await response.json();
      return json({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: result.reply || "" }] },
      });
    }
    return json(
      {
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Unknown tool: ${String(name || "")}` },
      },
      400,
    );
  }

  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { issuer, resource } = settings(env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (
      request.method === "GET" &&
      (url.pathname === METADATA_PATH || url.pathname === LEGACY_METADATA_PATH)
    ) {
      return json(metadata(env), 200, corsHeaders());
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json(
        {
          ok: true,
          env: env.ENVIRONMENT,
          auth0: false,
          environment: env.ENVIRONMENT || "unknown",
          auth: "clerk",
          issuer,
          resource,
        },
        200,
        corsHeaders(),
      );
    }

    if (url.pathname === "/mcp") {
      return handleMcp(request, env);
    }

    if (url.pathname.startsWith("/agent/")) {
      const auth = await authenticatedRequest(request, env);
      if (auth.response) return auth.response;
      if (!hasScopes(auth.claims, ["mcp:connect"])) {
        return scopeChallenge(env, ["mcp:connect"]);
      }

      const rest = url.pathname.slice("/agent/".length);
      const separator = rest.indexOf("/");
      const agentId = separator === -1 ? rest : rest.slice(0, separator);
      const action = separator === -1 ? "/chat" : rest.slice(separator);
      if (!agentId) return json({ error: "agent_id_required" }, 400);

      const actions = {
        "/chat": { method: "POST", scope: "agents:invoke" },
        "/history": { method: "GET", scope: "resources:read" },
        "/reset": { method: "POST", scope: "control:write" },
      };
      const policy = actions[action];
      if (!policy) return json({ error: "not_found" }, 404, corsHeaders());
      if (request.method !== policy.method) {
        return json({ error: "method_not_allowed" }, 405, {
          allow: policy.method,
          ...corsHeaders(),
        });
      }
      if (!hasScopes(auth.claims, [policy.scope])) {
        return scopeChallenge(env, [policy.scope]);
      }
      if (!env.AGENT) return json({ error: "agent_service_unavailable" }, 503);

      const stub = env.AGENT.get(env.AGENT.idFromName(`${auth.claims.sub}:${agentId}`));
      const subrequest = new URL(request.url);
      subrequest.pathname = action;
      return stub.fetch(new Request(subrequest.toString(), request));
    }

    return json({ error: "not_found" }, 404, corsHeaders());
  },
};
