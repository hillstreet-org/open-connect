import assert from "node:assert/strict";
import test from "node:test";
import { runFixture } from "./harness.mjs";

const base = {
  eventKey: "daily-review:fixture",
  observations: { discover: ["ok"], read: ["ok"], verify: ["ok"] },
};

const cases = [
  ["success", {}, "succeeded", "verified", 3],
  ["duplicate trigger", { seen: [base.eventKey] }, "stopped", "duplicate_trigger", 0],
  [
    "missing access",
    { observations: { discover: ["forbidden"] } },
    "blocked",
    "missing_permission",
    1,
  ],
  ["free quota", { observations: { discover: ["quota"] } }, "queued", "free_quota_exhausted", 1],
  [
    "transient retry",
    { observations: { ...base.observations, read: ["timeout", "ok"] } },
    "succeeded",
    "verified",
    4,
  ],
  [
    "retry exhausted",
    { observations: { ...base.observations, read: ["timeout", "timeout"] } },
    "failed",
    "retry_limit",
    3,
  ],
  ["step budget", { maxSteps: 1 }, "stopped", "step_budget", 1],
  ["missing observation", { observations: {} }, "blocked", "missing_fixture_observation", 0],
];

for (const [name, overrides, status, reason, traceLength] of cases) {
  test(name, () => {
    const result = runFixture({ ...base, ...overrides });
    assert.equal(result.status, status);
    assert.equal(result.reason, reason);
    assert.equal(result.trace.length, traceLength);
  });
}

test("rejects a missing event key and invalid step budget", () => {
  assert.throws(() => runFixture({ ...base, eventKey: "" }), TypeError);
  assert.throws(() => runFixture({ ...base, maxSteps: 0 }), RangeError);
});
