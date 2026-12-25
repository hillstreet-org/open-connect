import test from "node:test";
import assert from "node:assert/strict";
import { normalizeMarketplaceD1Resource } from "./marketplace-d1.ts";

test("normalizes Cloudflare D1 marketplace metadata without enabling execution", () => {
  const resource = normalizeMarketplaceD1Resource({
    id: "candidate-1",
    slug: "open-raven-agent-runtime",
    name: "Raven Agent Runtime",
    description: "External runtime candidate",
    resource_type: "agent",
    category_slug: "ai",
    author: "EverMind-AI",
    version: "metadata",
    license: "Apache-2.0",
    verified: 0,
    featured: 0,
    supported_clients: '["Open-Connect"]',
    package_path: null,
    package_filename: null,
    package_size: null,
    installation_type: "metadata",
    installation_config: '{"review_state":"review_required","executable":false}',
    source_url: "https://github.com/EverMind-AI/Raven",
    source: "curated-registry",
    owner_id: null,
  });
  assert.equal(resource.verified, false);
  assert.equal(resource.featured, false);
  assert.equal(resource.installation_config["review_state"], "review_required");
  assert.equal(resource.installation_config["executable"], false);
  assert.deepEqual(resource.supported_clients, ["Open-Connect"]);
  assert.equal(resource.source_url, "https://github.com/EverMind-AI/Raven");
});
