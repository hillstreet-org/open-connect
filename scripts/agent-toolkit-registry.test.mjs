import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const aiDevelopmentCatalog = JSON.parse(
  await readFile(
    new URL("../config/ai-development-catalog.registry.json", import.meta.url),
    "utf8",
  ),
);
const marketplaceSources = JSON.parse(
  await readFile(new URL("../config/marketplace-sources.registry.json", import.meta.url), "utf8"),
);
const capabilitySources = JSON.parse(
  await readFile(new URL("../config/capability-sources.registry.json", import.meta.url), "utf8"),
);

const registry = JSON.parse(
  await readFile(
    new URL("../config/agent-toolkit-adapters.registry.json", import.meta.url),
    "utf8",
  ),
);

test("agent toolkit registry has unique, pinned upstream adapters", () => {
  assert.equal(registry.schema_version, "1.0.0");
  assert.equal(registry.registry_id, "open-connect-agent-toolkit-adapters");
  assert.equal(registry.policy.require_commit_pin, true);
  assert.equal(registry.policy.enabled_by_default, false);
  assert.equal(registry.policy.install_by_default, false);
  assert.equal(registry.policy.execution_by_default, false);
  assert.equal(registry.adapters.length, 11);
  const ids = new Set();
  for (const adapter of registry.adapters) {
    assert.ok(adapter.id && !ids.has(adapter.id), `duplicate or missing id: ${adapter.id}`);
    ids.add(adapter.id);
    assert.equal(adapter.repository.split("/").length, 2);
    assert.match(adapter.commit, /^[a-f0-9]{40}$/);
    assert.ok(adapter.ref);
    assert.ok(adapter.kind);
    assert.ok(adapter.execution_target);
    assert.ok(adapter.adapter_contract);
    assert.ok(Array.isArray(adapter.capabilities));
    assert.equal(adapter.enabled, false);
    assert.equal(adapter.install_state, "review_required");
    assert.equal(adapter.license_status, "pending_independent_verification");
    assert.equal(adapter.security_status, "review_required");
  }
});

test("desktop and server runtimes are not mislabeled as Cloudflare Worker modules", () => {
  const byId = Object.fromEntries(registry.adapters.map((adapter) => [adapter.id, adapter]));
  assert.equal(byId.opencode.execution_target, "isolated_server_runtime");
  assert.equal(byId["cc-switch"].execution_target, "owner_managed_desktop");
  assert.equal(byId.paperclip.execution_target, "isolated_server_runtime");
  assert.equal(byId["claude-mem"].execution_target, "isolated_memory_service");
  assert.equal(byId.ponytail.execution_target, "isolated_agent_runner");
  assert.equal(byId.ecc.execution_target, "isolated_agent_runner");
  assert.equal(byId["addy-agent-skills"].execution_target, "compatible_agent_hosts");
  assert.equal(byId["taste-skill"].execution_target, "compatible_agent_hosts");
  assert.equal(byId["100x-engineer-skill"].execution_target, "isolated_agent_runner");
  assert.equal(byId["100x-engineer-skill"].enabled, false);
});

test("AAS Core and AI development directory are pinned, discovery-only catalog adapters", () => {
  const byId = Object.fromEntries(registry.adapters.map((adapter) => [adapter.id, adapter]));
  assert.equal(byId["aas-core"].repository, "sickn33/agentic-awesome-skills");
  assert.equal(byId["aas-core"].ref, "v23.7.0");
  assert.match(byId["aas-core"].commit, /^[a-f0-9]{40}$/);
  assert.equal(byId["aas-core"].execution_target, "read_only_mcp_catalog");
  assert.equal(byId["aas-core"].enabled, false);
  assert.equal(byId["aas-core"].install_state, "review_required");
  assert.equal(byId["aas-core"].license_status, "pending_independent_verification");
  assert.equal(
    byId["awesome-ai-driven-development"].repository,
    "eltociear/awesome-AI-driven-development",
  );
  assert.match(byId["awesome-ai-driven-development"].commit, /^[a-f0-9]{40}$/);
  assert.equal(byId["awesome-ai-driven-development"].enabled, false);
  assert.equal(byId["awesome-ai-driven-development"].install_state, "review_required");
});

test("AI development catalog is pinned, metadata-only and non-executable", () => {
  const catalog = aiDevelopmentCatalog;
  assert.equal(catalog.registry_id, "open-connect-ai-development-catalog");
  assert.equal(catalog.policy.ingestion_mode, "metadata_only");
  assert.equal(catalog.policy.enabled_by_default, false);
  assert.equal(catalog.policy.install_by_default, false);
  assert.equal(catalog.policy.execution_by_default, false);
  assert.equal(catalog.policy.auto_publish, false);

  const aas = catalog.sources.find((source) => source.id === "aas-core");
  assert.ok(aas);
  assert.equal(aas.version, "23.7.0");
  assert.equal(aas.commit, "3a7ab962799c95e5c2cb0c36e4f9272d902f9e8c");
  assert.equal(aas.integration.enabled, false);
  assert.equal(aas.integration.installable, false);
  assert.equal(aas.integration.executable, false);
  assert.deepEqual(
    aas.selected_skills.map((skill) => skill.id),
    ["systematic-debugging", "test-driven-development", "agents-md"],
  );
  assert.ok(
    aas.selected_skills.every(
      (skill) => skill.redistribution === "per_skill_license_review_required",
    ),
  );

  const directory = catalog.sources.find((source) => source.id === "awesome-ai-driven-development");
  assert.ok(directory);
  assert.equal(directory.commit, "50a16b0c3bc2265829366eeb48348e41c8ccf030");
  assert.equal(directory.license.repository_license, null);
  assert.equal(directory.integration.enabled, false);
  assert.equal(directory.integration.executable, false);

  for (const plugin of catalog.distribution_surfaces.filter(
    (surface) => surface.kind === "chatgpt_plugin_reference",
  )) {
    assert.equal(plugin.state, "external_reference_only");
    assert.ok(plugin.external_app_reference);
  }
});

test("marketplace and capability registries expose the two sources as optional discovery-only entries", () => {
  for (const id of ["aas-core-agentic-skills", "awesome-ai-driven-development"]) {
    const marketplaceSource = marketplaceSources.sources.find((source) => source.id === id);
    assert.ok(marketplaceSource, `missing marketplace source: ${id}`);
    assert.equal(marketplaceSource.adapter, "github_repository_search");
    assert.equal(marketplaceSource.group, "agent-platforms");
    assert.equal(marketplaceSource.required, false);
    assert.equal(marketplaceSource.enabled, true);

    const capabilitySource = capabilitySources.sources.find((source) => source.id === id);
    assert.ok(capabilitySource, `missing capability source: ${id}`);
  }
});
