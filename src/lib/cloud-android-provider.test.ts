import test from "node:test";
import assert from "node:assert/strict";
import {
  CLOUD_ANDROID_PROVIDER_CATALOG,
  evaluateProviderReadiness,
} from "./cloud-android-provider.ts";

test("provider readiness rejects unavailable providers", () => {
  assert.equal(
    evaluateProviderReadiness("p", {
      available: false,
      estimatedCostUsd: 0,
      freeQuotaVerified: true,
    }).ready,
    false,
  );
});

test("provider readiness rejects unknown cost and unverified free quota", () => {
  assert.equal(
    evaluateProviderReadiness("p", {
      available: true,
      estimatedCostUsd: null,
      freeQuotaVerified: true,
    }).ready,
    false,
  );
  assert.equal(
    evaluateProviderReadiness("p", {
      available: true,
      estimatedCostUsd: 0,
      freeQuotaVerified: false,
    }).ready,
    false,
  );
});

test("provider readiness rejects all non-zero costs", () => {
  assert.equal(
    evaluateProviderReadiness("p", {
      available: true,
      estimatedCostUsd: 0.001,
      freeQuotaVerified: true,
    }).ready,
    false,
  );
});

test("provider readiness accepts only verified zero-cost availability", () => {
  assert.deepEqual(
    evaluateProviderReadiness("p", {
      available: true,
      estimatedCostUsd: 0,
      freeQuotaVerified: true,
      region: "ap-southeast",
    }),
    { ready: true, providerId: "p", estimatedCostUsd: 0, region: "ap-southeast" },
  );
});

test("no live provider is enabled in the initial catalog", () => {
  assert.deepEqual(
    CLOUD_ANDROID_PROVIDER_CATALOG.map((provider) => provider.status),
    ["disabled", "disabled", "unconfigured"],
  );
});
