import assert from "node:assert/strict";
import test from "node:test";
import {
  parseSchedulerAutomationConfig,
  resolveSchedulerCloudflareModel,
  SCHEDULER_CLOUDFLARE_FREE_MODELS,
} from "./scheduler-d1.ts";

test("parses JSON config stored by Cloudflare D1", () => {
  assert.deepEqual(parseSchedulerAutomationConfig('{"prompt":"hello"}'), { prompt: "hello" });
});

test("rejects malformed or non-object automation config", () => {
  assert.throws(() => parseSchedulerAutomationConfig("{"), /valid JSON/);
  assert.throws(() => parseSchedulerAutomationConfig("[]"), /JSON object/);
});

test("defaults scheduled inference to an approved Cloudflare free model", () => {
  assert.equal(
    resolveSchedulerCloudflareModel("open-connect/auto"),
    SCHEDULER_CLOUDFLARE_FREE_MODELS[0],
  );
});

test("maps the previous free auto-router alias to Cloudflare without external fallback", () => {
  assert.equal(
    resolveSchedulerCloudflareModel("openrouter/free"),
    SCHEDULER_CLOUDFLARE_FREE_MODELS[0],
  );
});

test("rejects unapproved model routes", () => {
  assert.throws(() => resolveSchedulerCloudflareModel("gpt-4o"), /approved Cloudflare/);
});
