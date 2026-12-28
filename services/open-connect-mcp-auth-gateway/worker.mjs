const DEFAULT_ISSUER = "https://clerk.open-connect.site";
const DEFAULT_RESOURCE = "https://mcp.open-connect.site/mcp";
const METADATA_PATH = "/.well-known/oauth-protected-resource/mcp";
const LEGACY_METADATA_PATH = "/.well-known/oauth-protected-resource";
const AUTHORIZATION_METADATA_PATH = "/.well-known/oauth-authorization-server";
const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
const ALLOWED_MCP_METHODS = new Set(["GET", "POST", "DELETE"]);
const jwksCache = new Map();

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
  const value = `Bearer resource_metadata="${resourceMetadata}", scope="openid mcp:connect resources:read"${error ? `, error="${error}"` : ""}`;
  return json({ error: error || "unauthorized" }, 401, {
    "www-authenticate": value,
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

  const fetcher = env.JWKS_FETCH || fetch;
  const response = await fetcher(url, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error("clerk_jwks_unavailable");
  const body = await response.json();
  if (!Array.isArray(body.keys) || body.keys.length === 0) {
    throw new Error("clerk_jwks_invalid");
  }
  jwksCache.set(url, {
    keys: body.keys,
    expiresAt: Date.now() + JWKS_CACHE_TTL_MS,
  });
  return body.keys;
}

export async function verifyClerkToken(token, env) {
  const { issuer, resource } = settings(env);
  if (typeof token !== "string" || token.length > 16_384) {
    throw new Error("invalid_token");
  }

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
  if (!Number.isFinite(claims.exp) || claims.exp <= now) {
    throw new Error("expired_token");
  }
  if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now + 30)) {
    throw new Error("token_not_yet_valid");
  }
  if (typeof claims.sub !== "string" || !claims.sub.trim()) {
    throw new Error("invalid_subject");
  }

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

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
    "access-control-allow-headers":
      "Authorization, Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
    "access-control-expose-headers": "Mcp-Session-Id, WWW-Authenticate",
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const isMetadataPath = url.pathname === METADATA_PATH || url.pathname === LEGACY_METADATA_PATH;
    const isAuthorizationMetadataPath = url.pathname === AUTHORIZATION_METADATA_PATH;
    const isMcpPath = url.pathname === "/mcp";

    if (request.method === "OPTIONS") {
      if (!isMcpPath && !isMetadataPath && !isAuthorizationMetadataPath) {
        return json({ error: "not_found" }, 404, corsHeaders());
      }
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (isAuthorizationMetadataPath) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return json({ error: "method_not_allowed" }, 405, {
          ...corsHeaders(),
          allow: "GET, HEAD, OPTIONS",
        });
      }

      // Compatibility for OAuth clients that probe the MCP host directly.
      // Keep Clerk as the canonical issuer; never mirror its metadata under a
      // different issuer URL or advertise the MCP resource as an auth server.
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders(),
          "cache-control": "no-store",
          location: `${settings(env).issuer}/.well-known/oauth-authorization-server`,
        },
      });
    }

    if (isMetadataPath) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return json({ error: "method_not_allowed" }, 405, {
          ...corsHeaders(),
          allow: "GET, HEAD, OPTIONS",
        });
      }
      return json(metadata(env), 200, corsHeaders());
    }

    if (!isMcpPath) {
      return json({ error: "not_found" }, 404, corsHeaders());
    }

    if (!ALLOWED_MCP_METHODS.has(request.method)) {
      return json({ error: "method_not_allowed" }, 405, {
        ...corsHeaders(),
        allow: "GET, POST, DELETE, OPTIONS",
      });
    }

    const token = readBearer(request);
    if (!token) return challenge(env);

    try {
      await verifyClerkToken(token, env);
    } catch {
      return challenge(env, "invalid_token");
    }

    if (!env.MCP_BACKEND || typeof env.MCP_BACKEND.fetch !== "function") {
      return json({ error: "mcp_backend_unavailable" }, 503, corsHeaders());
    }

    // Forward the original MCP request without rewriting its body, headers,
    // streaming response, session ID, or existing backend tool catalogue.
    return env.MCP_BACKEND.fetch(request);
  },
};
