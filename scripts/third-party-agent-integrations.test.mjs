import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const registry = JSON.parse(
  await readFile(new URL("../config/curated-resources.registry.json", import.meta.url), "utf8"),
);
const migration = await readFile(
  new URL(
    "../supabase/migrations/20261225120000_add_agent_framework_marketplace_candidates.sql",
    import.meta.url,
  ),
  "utf8",
).catch((error) => {
  if (error?.code === "ENOENT") return "";
  throw error;
});

const expected = [
  {
    slug: "open-nowaikit-servicenow-mcp",
    type: "mcp",
    url: "https://github.com/aartiq/servicenow-mcp",
    license: null,
    risk: "high",
  },
  {
    slug: "open-freellmapi",
    type: "toolkit",
    url: "https://github.com/tashfeenahmed/freellmapi",
    license: "MIT",
    risk: "high",
  },
  {
    slug: "open-raven-agent-runtime",
    type: "agent",
    url: "https://github.com/EverMind-AI/Raven",
    license: "Apache-2.0",
    risk: "critical",
  },
  {
    slug: "open-google-adk-go",
    type: "toolkit",
    url: "https://github.com/google/adk-go",
    license: "Apache-2.0",
    risk: "high",
  },
  {
    slug: "open-google-adk-python",
    type: "toolkit",
    url: "https://github.com/google/adk-python",
    license: "Apache-2.0",
    risk: "high",
  },
];

test("five requested agent projects are cataloged as review-required metadata only", () => {
  assert.equal(registry.policy.mode, "metadata_only");
  assert.equal(registry.policy.auto_install, false);
  assert.equal(registry.policy.auto_publish, false);

  for (const expectedResource of expected) {
    const resource = registry.resources.find((item) => item.slug === expectedResource.slug);
    assert.ok(resource, `missing curated resource ${expectedResource.slug}`);
    assert.equal(resource.type, expectedResource.type);
    assert.equal(resource.url, expectedResource.url);
    assert.equal(resource.license, expectedResource.license);
    assert.equal(resource.risk, expectedResource.risk);
    assert.equal(resource.state, "review_required");
    assert.ok(resource.reason.length > 20);
  }
});

test("database migration inserts candidates as visible but unverified and non-executable", () => {
  for (const resource of expected) {
    assert.ok(migration.includes(resource.slug), `migration missing ${resource.slug}`);
  }
  assert.match(migration, /verified\s*,\s*featured\s*,\s*published/i);
  assert.match(migration, /false\s*,\s*false\s*,\s*true/i);
  assert.match(migration, /"review_state"\s*:\s*"review_required"/);
  assert.match(migration, /"executable"\s*:\s*false/);
});
