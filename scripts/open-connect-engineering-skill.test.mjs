import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const skillPath = new URL(
  "../skills/first-party/open-connect-engineering/SKILL.md",
  import.meta.url,
);
const referencePath = new URL(
  "../skills/first-party/open-connect-engineering/references/toolkit-integration-matrix.md",
  import.meta.url,
);
const evalPath = new URL(
  "../skills/first-party/open-connect-engineering/evals/scenarios.json",
  import.meta.url,
);
const registryPath = new URL("../config/agent-toolkit-adapters.registry.json", import.meta.url);

test("first-party Open Connect engineering skill is portable and has a substantial reference", async () => {
  const skill = await readFile(skillPath, "utf8");
  const reference = await readFile(referencePath, "utf8");
  assert.match(skill, /^---\nname: open-connect-engineering\ndescription: .+\n---/);
  assert.ok(skill.includes("Required handoff packet"));
  assert.ok(reference.length >= 1000);
  assert.ok(skill.includes("references/toolkit-integration-matrix.md"));
});

test("engineering skill evaluation covers six distinct decision families", async () => {
  const evals = JSON.parse(await readFile(evalPath, "utf8"));
  assert.equal(evals.skill, "open-connect-engineering");
  assert.ok(evals.semantic_families.length >= 6);
  assert.equal(
    new Set(evals.semantic_families.map((item) => item.id)).size,
    evals.semantic_families.length,
  );
});

test("100x remains a pinned, disabled isolated-runner adapter", async () => {
  const registry = JSON.parse(await readFile(registryPath, "utf8"));
  const adapter = registry.adapters.find((item) => item.id === "100x-engineer-skill");
  assert.ok(adapter);
  assert.match(adapter.commit, /^[a-f0-9]{40}$/);
  assert.equal(adapter.enabled, false);
  assert.equal(adapter.execution_target, "isolated_agent_runner");
});

test("ChatGPT-compatible 100x skill routes all 14 modes without requiring the CLI", async () => {
  const skill = await readFile(
    new URL("../skills/first-party/open-connect-100x-engineering/SKILL.md", import.meta.url),
    "utf8",
  );
  const map = await readFile(
    new URL(
      "../skills/first-party/open-connect-100x-engineering/references/upstream-mode-map.md",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(skill, /^---\nname: open-connect-100x-engineering\ndescription: .+\n---/);
  assert.ok(skill.includes("ChatGPT-compatible"));
  assert.ok(skill.includes("remains disabled"));
  assert.ok(map.includes("34b7ad35d6720ff07f96c878fab83cf2f52150c2"));
  for (const mode of [
    "100x",
    "100x-cook",
    "100x-mockup",
    "100x-wrapup",
    "100x-overnight",
    "100x-report",
    "100x-setup",
    "100x-continue",
    "100x-judge",
    "100x-grind",
    "100x-solo",
    "100x-status",
    "100x-adhd",
    "100x-bakeoff",
  ]) {
    assert.ok(skill.includes(mode), "missing mode " + mode);
    assert.ok(map.includes(mode), "missing map entry " + mode);
  }
});
