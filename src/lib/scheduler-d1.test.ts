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
  assert.equal(resolveSchedulerCloudflareModel("open-connect/auto"), SCHEDULER_CLOUDFLARE_FREE_MODELS[0]);
});

test("rejects external or unapproved model routes", () => {
  assert.throws(() => resolveSchedulerCloudflareModel("openrouter/free"), /approved Cloudflare/);
});
