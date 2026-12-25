import test from "node:test";
import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";
import worker from "./worker.mjs";

const ISSUER = "https://clerk.open-connect.site";
const RESOURCE = "https://mcp.open-connect.site/mcp";
const METADATA = "https://mcp.open-connect.site/.well-known/oauth-protected-resource/mcp";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig" };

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

function env() {
  return {
    CLERK_ISSUER: ISSUER,
    MCP_RESOURCE_URL: RESOURCE,
    fetch: async (url) => {
      assert.equal(String(url), `${ISSUER}/.well-known/jwks.json`);
      return Response.json({ keys: [jwk] });
    },
  };
}

test("publishes RFC 9728 metadata for the exact Clerk MCP resource", async () => {
  const response = await worker.fetch(new Request(METADATA), env());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /application\/json/);
  assert.deepEqual(await response.json(), {
    resource: RESOURCE,
    authorization_servers: [ISSUER],
    bearer_methods_supported: ["header"],
  });
});

test("challenges unauthenticated MCP requests with the protected-resource metadata URL", async () => {
  const response = await worker.fetch(new Request(RESOURCE), env());
  assert.equal(response.status, 401);
  assert.match(response.headers.get("www-authenticate") || "", /oauth-protected-resource\/mcp/);
});

test("rejects a Clerk token with the wrong audience", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ aud: "https://wrong.example/mcp" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 401);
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

test("accepts a correctly signed Clerk token for the exact resource audience", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}`, "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.result.serverInfo.name, "open-connect-mcp");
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

test("requires authentication before exposing the MCP tool catalogue", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 401);
});

test("protects the agent API with the same Clerk issuer and audience checks", async () => {
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/agent/default/chat"),
    env(),
  );
  assert.equal(response.status, 401);
});

test("rejects MCP requests when the access token lacks mcp:connect", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ scope: "resources:read" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    }),
    env(),
  );
  assert.equal(response.status, 403);
  assert.match(response.headers.get("www-authenticate") || "", /insufficient_scope/);
});

test("requires resources:read before returning the MCP status tool result", async () => {
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ scope: "mcp:connect" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "open_connect_status", arguments: {} },
      }),
    }),
    env(),
  );
  assert.equal(response.status, 403);
  assert.match(response.headers.get("www-authenticate") || "", /scope="resources:read"/);
});

test("requires agents:invoke before dispatching an agent chat tool", async () => {
  let invoked = false;
  const runtime = env();
  runtime.AGENT = {
    idFromName: () => "agent-id",
    get: () => ({
      fetch: async () => {
        invoked = true;
        return Response.json({ reply: "unexpected" });
      },
    }),
  };
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ scope: "mcp:connect resources:read" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "open_connect_agent_chat", arguments: { message: "hello" } },
      }),
    }),
    runtime,
  );
  assert.equal(response.status, 403);
  assert.equal(invoked, false);
  assert.match(response.headers.get("www-authenticate") || "", /agents:invoke/);
});

test("requires agents:invoke for direct agent API routes", async () => {
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/agent/default/chat", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token({ scope: "mcp:connect resources:read" })}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ message: "hello" }),
    }),
    env(),
  );
  assert.equal(response.status, 403);
  assert.match(response.headers.get("www-authenticate") || "", /agents:invoke/);
});

test("allows an agent chat call when the token grants agents:invoke", async () => {
  const runtime = env();
  runtime.AGENT = {
    idFromName: (name) => name,
    get: (id) => ({
      fetch: async (request) => {
        assert.equal(id, "user_test:default");
        assert.deepEqual(await request.json(), { message: "hello" });
        return Response.json({ reply: "authorized" });
      },
    }),
  };
  const response = await worker.fetch(
    new Request(RESOURCE, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token()}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "open_connect_agent_chat", arguments: { message: "hello" } },
      }),
    }),
    runtime,
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).result.content[0].text, "authorized");
});


test("requires resources:read before exposing direct agent history", async () => {
  let invoked = false;
  const runtime = env();
  runtime.AGENT = {
    idFromName: () => "agent-id",
    get: () => ({
      fetch: async () => {
        invoked = true;
        return Response.json({ turns: [] });
      },
    }),
  };
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/agent/default/history", {
      method: "GET",
      headers: { authorization: `Bearer ${token({ scope: "mcp:connect agents:invoke" })}` },
    }),
    runtime,
  );
  assert.equal(response.status, 403);
  assert.equal(invoked, false);
  assert.match(response.headers.get("www-authenticate") || "", /scope="resources:read"/);
});

test("requires control:write before resetting direct agent history", async () => {
  let invoked = false;
  const runtime = env();
  runtime.AGENT = {
    idFromName: () => "agent-id",
    get: () => ({
      fetch: async () => {
        invoked = true;
        return Response.json({ ok: true });
      },
    }),
  };
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/agent/default/reset", {
      method: "POST",
      headers: { authorization: `Bearer ${token({ scope: "mcp:connect agents:invoke" })}` },
    }),
    runtime,
  );
  assert.equal(response.status, 403);
  assert.equal(invoked, false);
  assert.match(response.headers.get("www-authenticate") || "", /scope="control:write"/);
});

test("rejects unsupported methods on direct agent actions before dispatch", async () => {
  let invoked = false;
  const runtime = env();
  runtime.AGENT = {
    idFromName: () => "agent-id",
    get: () => ({
      fetch: async () => {
        invoked = true;
        return Response.json({ ok: true });
      },
    }),
  };
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/agent/default/reset", {
      method: "GET",
      headers: { authorization: `Bearer ${token()}` },
    }),
    runtime,
  );
  assert.equal(response.status, 405);
  assert.equal(invoked, false);
});

test("rejects unknown direct agent actions before dispatch", async () => {
  let invoked = false;
  const runtime = env();
  runtime.AGENT = {
    idFromName: () => "agent-id",
    get: () => ({
      fetch: async () => {
        invoked = true;
        return Response.json({ ok: true });
      },
    }),
  };
  const response = await worker.fetch(
    new Request("https://mcp.open-connect.site/agent/default/admin", {
      method: "POST",
      headers: { authorization: `Bearer ${token()}` },
    }),
    runtime,
  );
  assert.equal(response.status, 404);
  assert.equal(invoked, false);
});
