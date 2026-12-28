import test from "node:test";
import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";
import worker from "./worker.mjs";
import backend from "../open-connect-mcp/worker.mjs";

const ISSUER = "https://clerk.open-connect.site";
const RESOURCE = "https://mcp.open-connect.site/mcp";
const METADATA = "https://mcp.open-connect.site/.well-known/oauth-protected-resource/mcp";
const AUTHORIZATION_METADATA =
  "https://mcp.open-connect.site/.well-known/oauth-authorization-server";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = {
  ...publicKey.export({ format: "jwk" }),
  kid: "test-key",
  alg: "RS256",
  use: "sig",
};

function token(claims = {}) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "RS256", typ: "JWT", kid: "test-key" });
  const payload = encode({
    iss: ISSUER,
    sub: "user_test",
    aud: RESOURCE,
    scope: "mcp:connect resources:read agents:invoke",
    exp: Math.floor(Date.now() / 1000) + 300,
    ...claims,
  });
  const signingInput = `${header}.${payload}`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  return `${signingInput}.${signer.sign(privateKey).toString("base64url")}`;
}

function env(backendResponse) {
  return {
    CLERK_ISSUER: ISSUER,
    MCP_RESOURCE_URL: RESOURCE,
    JWKS_FETCH: async (url) => {
      assert.equal(String(url), `${ISSUER}/.well-known/jwks.json`);
      return Response.json({ keys: [jwk] });
    },
    MCP_BACKEND: {
      fetch: async (request) => {
        if (backendResponse) return backendResponse;
        return Response.json({
          receivedAuthorization: request.headers.get("authorization"),
          body: await request.json(),
          sessionId: request.headers.get("mcp-session-id"),
        });
      },
    },
  };
}

test("publishes RFC 9728 metadata for the exact Clerk-protected MCP resource", async () => {
  const response = await worker.fetch(new Request(METADATA), env());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /application\/json/);
  assert.deepEqual(await response.json(), {
    resource: RESOURCE,
    authorization_servers: [ISSUER],
    bearer_methods_supported: ["header"],
  });
});

test("redirects MCP-host authorization metadata discovery to the canonical Clerk issuer", async () => {
  const response = await worker.fetch(new Request(AUTHORIZATION_METADATA), env());
  assert.equal(response.status, 302);
  assert.equal(
    response.headers.get("location"),
    `${ISSUER}/.well-known/oauth-authorization-server`,
  );
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("allows CORS preflight for MCP-host authorization metadata discovery", async () => {
  const response = await worker.fetch(
    new Request(AUTHORIZATION_METADATA, { method: "OPTIONS" }),
    env(),
  );
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.match(response.headers.get("access-control-allow-methods") || "", /GET/);
});

test("challenges unauthenticated MCP requests with scope guidance and browser-readable CORS headers", async () => {
  const response = await worker.fetch(new Request(RESOURCE), env());
  assert.equal(response.status, 401);
  const challenge = response.headers.get("www-authenticate") || "";
  assert.match(challenge, /oauth-protected-resource\/mcp/);
  assert.match(challenge, /scope="openid mcp:connect resources:read"/);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.match(response.headers.get("access-control-expose-headers") || "", /WWW-Authenticate/i);
  assert.match(response.headers.get("access-control-allow-methods") || "", /POST/i);
});

test("rejects a Clerk token with the wrong audience without contacting the backend", async () => {
  let called = false;
  const runtime = env();
  runtime.MCP_BACKEND.fetch = async () => {
    called = true;
    return Response.json({});
  };
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ aud: "https://wrong.example/mcp" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    runtime,
  );
  assert.equal(response.status, 401);
  assert.equal(called, false);
});

test("rejects a token from an untrusted issuer", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ iss: "https://attacker.example" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 401);
});

test("forwards a correctly signed Clerk token to the existing MCP backend unchanged", async () => {
  const backendResponse = new Response("existing MCP stream", {
    status: 200,
    headers: { "content-type": "text/event-stream", "mcp-session-id": "session_existing" },
  });
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token()}`,
        "content-type": "application/json",
        "mcp-session-id": "session_existing",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(backendResponse),
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "text/event-stream");
  assert.equal(response.headers.get("mcp-session-id"), "session_existing");
  assert.equal(await response.text(), "existing MCP stream");
});

test("preserves MCP request body, session header, and authorization when proxying", async () => {
  const requestBody = { jsonrpc: "2.0", id: 7, method: "tools/list", params: {} };
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token()}`,
        "content-type": "application/json",
        "mcp-session-id": "session_123",
      },
      body: JSON.stringify(requestBody),
    }),
    env(),
  );
  const result = await response.json();
  assert.deepEqual(result.body, requestBody);
  assert.equal(result.sessionId, "session_123");
  assert.match(result.receivedAuthorization || "", /^Bearer /);
});

test("rejects expired Clerk access tokens", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ exp: Math.floor(Date.now() / 1000) - 600 })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 401);
});

test("rejects a tampered JWT signature", async () => {
  const signed = token();
  const [header, payload, signature] = signed.split(".");
  const altered = (signature.startsWith("a") ? "b" : "a") + signature.slice(1);
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${header}.${payload}.${altered}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 401);
});

test("rejects requests when the backend binding is missing", async () => {
  const runtime = env();
  delete runtime.MCP_BACKEND;
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token()}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    runtime,
  );
  assert.equal(response.status, 503);
});

test("allows MCP protocol-version headers during CORS preflight", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "OPTIONS",
      headers: {
        origin: "https://client.example",
        "access-control-request-method": "POST",
        "access-control-request-headers": "authorization,content-type,mcp-protocol-version",
      },
    }),
    env(),
  );

  assert.equal(response.status, 204);
  assert.match(response.headers.get("access-control-allow-headers") || "", /Mcp-Protocol-Version/i);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
});

test("rejects unsupported methods before calling the backend", async () => {
  let called = false;
  const runtime = env();
  runtime.MCP_BACKEND.fetch = async () => {
    called = true;
    return Response.json({});
  };

  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "PUT",
      headers: { authorization: `Bearer ${token()}` },
    }),
    runtime,
  );

  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, POST, DELETE, OPTIONS");
  assert.equal(called, false);
});

test("does not answer preflight requests on unrelated paths", async () => {
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/admin", { method: "OPTIONS" }),
    env(),
  );
  assert.equal(response.status, 404);
});

test("rejects a Clerk access token expired by one second", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ exp: Math.floor(Date.now() / 1000) - 1 })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 401);
});

test("completes authenticated MCP initialization, discovery, and a read-only call across both workers", async () => {
  const gatewayEnv = env();
  const backendEnv = {
    ENVIRONMENT: "test",
    CLERK_ISSUER: ISSUER,
    MCP_RESOURCE_URL: RESOURCE,
    fetch: gatewayEnv.JWKS_FETCH,
  };
  gatewayEnv.MCP_BACKEND.fetch = (request) => backend.fetch(request, backendEnv);
  const authorization = `Bearer ${token()}`;
  const protocolVersion = "2025-11-25";

  function rpc(body) {
    return worker.fetch(
      new Request(RESOURCE, {
        method: "POST",
        headers: {
          authorization,
          accept: "application/json, text/event-stream",
          "content-type": "application/json",
          "mcp-protocol-version": protocolVersion,
        },
        body: JSON.stringify({ jsonrpc: "2.0", ...body }),
      }),
      gatewayEnv,
    );
  }

  for (const version of [protocolVersion, "2024-11-05"]) {
    const initialized = await rpc({
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: version,
        capabilities: {},
        clientInfo: { name: "test", version: "1" },
      },
    });
    assert.equal(initialized.status, 200);
    assert.equal((await initialized.json()).result.protocolVersion, version);
  }
  const acknowledged = await rpc({ method: "notifications/initialized" });
  assert.equal(acknowledged.status, 202);
  const list = await rpc({ id: 2, method: "tools/list" });
  assert.equal(list.status, 200);
  const statusTool = (await list.json()).result.tools.find(
    ({ name }) => name === "open_connect_status",
  );
  assert.equal(statusTool?.annotations?.readOnlyHint, true);
  const call = await rpc({
    id: 3,
    method: "tools/call",
    params: { name: "open_connect_status", arguments: {} },
  });
  assert.equal(call.status, 200);
  assert.equal(JSON.parse((await call.json()).result.content[0].text).status, "operational");
});
