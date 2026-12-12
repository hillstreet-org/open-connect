import test from "node:test";
import assert from "node:assert/strict";
import {
  AI_GATEWAY_ALIASES,
  ALIAS_GROUPS,
  MODEL_ALIASES,
  SPECIAL_ALIASES,
  aliasTarget,
} from "./model-aliases.ts";

test("every alias maps to a non-empty target", () => {
  for (const [alias, target] of Object.entries(MODEL_ALIASES)) {
    assert.ok(target.length > 0, "empty target for " + alias);
  }
});

test("alias groups cover every non-identity alias and list no unknown alias", () => {
  const grouped = new Set(ALIAS_GROUPS.flatMap((group) => group.items.map((item) => item.alias)));
  for (const [alias, target] of Object.entries(MODEL_ALIASES)) {
    if (alias === target) continue;
    assert.ok(grouped.has(alias), "missing from groups: " + alias);
  }
  for (const alias of grouped) {
    assert.ok(
      alias in MODEL_ALIASES || alias in SPECIAL_ALIASES,
      "unknown alias in groups: " + alias,
    );
  }
});

test("public discovery aliases are unique and resolve to real targets", () => {
  assert.equal(new Set(AI_GATEWAY_ALIASES).size, AI_GATEWAY_ALIASES.length);
  for (const alias of AI_GATEWAY_ALIASES) {
    assert.ok(aliasTarget(alias).length > 0, "unresolved alias: " + alias);
  }
  assert.equal(aliasTarget("open-connect/auto"), "openrouter/free");
  assert.equal(aliasTarget("open-connect/open-auto"), "openrouter/free");
  assert.equal(aliasTarget("open-connect/high"), "openrouter/free");
  assert.equal(aliasTarget("open-connect/fast"), "openrouter/free");
  assert.equal(
    aliasTarget("open-connect/rotate-free"),
    "openrouter/free",
  );
});


test("free-only gateway resolves managed aliases to OpenRouter's free router", async () => {
  const { resolveFreeOnlyModel } = await import("./free-only-gateway.ts");
  for (const alias of [
    "",
    "auto",
    "free",
    "open-connect/auto",
    "open-connect/free",
    "open-connect/auto-free",
    "open-connect/open-auto",
    "open-connect/rotate-free",
    "open-connect/coding",
    "open-connect/reasoning",
    "open-connect/vision",
    "open-connect/high",
    "open-connect/fast",
  ]) {
    assert.equal(resolveFreeOnlyModel(alias, []), "openrouter/free", alias);
  }
});

test("free-only gateway allows only IDs present in the verified zero-cost catalog", async () => {
  const { resolveFreeOnlyModel } = await import("./free-only-gateway.ts");
  const verified = ["recursive/flint-v1.1:free", "google/gemma-4-31b-it:free"];
  assert.equal(
    resolveFreeOnlyModel("recursive/flint-v1.1:free", verified),
    "recursive/flint-v1.1:free",
  );
  assert.equal(resolveFreeOnlyModel("openai/gpt-4o", verified), null);
  assert.equal(resolveFreeOnlyModel("unverified/model:free", verified), null);
  assert.equal(resolveFreeOnlyModel("anthropic/claude-sonnet", verified), null);
});

test("free-only gateway accepts only the official HTTPS OpenRouter API origin", async () => {
  const { isOfficialOpenRouterBase } = await import("./free-only-gateway.ts");
  assert.equal(isOfficialOpenRouterBase("https://openrouter.ai/api/v1"), true);
  assert.equal(isOfficialOpenRouterBase("https://openrouter.ai/api/v1/"), true);
  assert.equal(isOfficialOpenRouterBase("http://openrouter.ai/api/v1"), false);
  assert.equal(isOfficialOpenRouterBase("https://evil-openrouter.ai/api/v1"), false);
  assert.equal(isOfficialOpenRouterBase("https://evil.example/openrouter.ai"), false);
  assert.equal(isOfficialOpenRouterBase("https://openrouter.ai/proxy"), false);
});
