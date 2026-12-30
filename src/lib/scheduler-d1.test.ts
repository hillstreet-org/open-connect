import assert from "node:assert/strict";
import test from "node:test";
import {
  parseSchedulerAutomationConfig,
  isAutoCaptureMetadata,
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

test("only treats the exact JSON boolean true as auto-captured metadata", () => {
  assert.equal(isAutoCaptureMetadata('{"auto_capture":true}'), true);
  assert.equal(isAutoCaptureMetadata('{"auto_capture":false}'), false);
  assert.equal(isAutoCaptureMetadata('{"auto_capture":"false"}'), false);
  assert.equal(isAutoCaptureMetadata('{"note":"auto_capture"}'), false);
  assert.equal(isAutoCaptureMetadata("not-json"), false);
  assert.equal(isAutoCaptureMetadata({ auto_capture: true }), true);
  assert.equal(isAutoCaptureMetadata({ auto_capture: 1 }), false);
});
