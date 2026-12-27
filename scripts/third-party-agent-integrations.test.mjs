import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const registry = JSON.parse(
  await readFile(new URL("../config/curated-resources.registry.json", import.meta.url), "utf8"),
);
const migration = await readFile(
  new URL("../cloudflare/d1/migrations/0001_marketplace_candidates.sql", import.meta.url),
  "utf8",
);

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
  for (const item of expected) {
    const resource = registry.resources.find((entry) => entry.slug === item.slug);
    assert.ok(resource, "missing curated resource " + item.slug);
    assert.equal(resource.type, item.type);
    assert.equal(resource.url, item.url);
    assert.equal(resource.license, item.license);
    assert.equal(resource.risk, item.risk);
    assert.equal(resource.state, "review_required");
    assert.ok(resource.reason.length > 20);
  }
});

test("Cloudflare D1 migration stores visible candidates as unverified and non-executable metadata", () => {
  for (const item of expected)
    assert.ok(migration.includes(item.slug), "migration missing " + item.slug);
  assert.match(migration, /INSERT INTO categories/i);
  assert.match(migration, /INSERT INTO resources/i);
  assert.match(migration, /installation_type/);
  assert.match(migration, /review_required/);
  assert.match(migration, /executable/);
  assert.match(migration, /false/);
  assert.match(migration, /NOT EXISTS/i);
  assert.doesNotMatch(migration, /supabase/i);
});
