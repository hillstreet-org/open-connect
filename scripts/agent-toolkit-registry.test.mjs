import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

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
  assert.equal(byId["awesome-ai-driven-development"].repository, "eltociear/awesome-AI-driven-development");
  assert.match(byId["awesome-ai-driven-development"].commit, /^[a-f0-9]{40}$/);
  assert.equal(byId["awesome-ai-driven-development"].enabled, false);
  assert.equal(byId["awesome-ai-driven-development"].install_state, "review_required");
});
