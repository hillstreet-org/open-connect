import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_CLOUD_ANDROID_POLICY,
  assertProvisioningAllowed,
  canTransitionDeviceState,
  nextDeviceState,
} from "./cloud-android-policy.ts";

test("blocks all provider provisioning by default", () => {
  assert.throws(
    () =>
      assertProvisioningAllowed({
        mode: "persistent",
        provider: "genymotion",
        estimatedCostUsd: 0,
        freeQuotaVerified: true,
        approvalGranted: true,
      }),
    /provisioning is disabled/,
  );
});

test("rejects paid, unknown-cost, or unverified-free capacity", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  for (const input of [
    { estimatedCostUsd: 0.01, freeQuotaVerified: true },
    { estimatedCostUsd: null, freeQuotaVerified: true },
    { estimatedCostUsd: 0, freeQuotaVerified: false },
  ]) {
    assert.throws(
      () =>
        assertProvisioningAllowed(
          {
            mode: "ephemeral",
            provider: "test-provider",
            approvalGranted: true,
            ...input,
          },
          policy,
        ),
      /free quota|cost|zero/i,
    );
  }
});

test("requires explicit approval even when a provider reports verified zero cost", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.throws(
    () =>
      assertProvisioningAllowed(
        {
          mode: "persistent",
          provider: "test-provider",
          estimatedCostUsd: 0,
          freeQuotaVerified: true,
          approvalGranted: false,
        },
        policy,
      ),
    /approval/i,
  );
});

test("accepts only explicitly enabled, approved, verified zero-cost providers", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.doesNotThrow(() =>
    assertProvisioningAllowed(
      {
        mode: "ephemeral",
        provider: "test-provider",
        estimatedCostUsd: 0,
        freeQuotaVerified: true,
        approvalGranted: true,
      },
      policy,
    ),
  );
});

test("enforces persistent and ephemeral device limits", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.throws(
    () =>
      assertProvisioningAllowed(
        {
          mode: "persistent",
          provider: "test-provider",
          estimatedCostUsd: 0,
          freeQuotaVerified: true,
          approvalGranted: true,
          activePersistentDevices: 1,
        },
        policy,
      ),
    /persistent device limit/i,
  );
  assert.throws(
    () =>
      assertProvisioningAllowed(
        {
          mode: "ephemeral",
          provider: "test-provider",
          estimatedCostUsd: 0,
          freeQuotaVerified: true,
          approvalGranted: true,
          activeEphemeralDevices: 1,
        },
        policy,
      ),
    /ephemeral concurrency/i,
  );
});

test("allows only valid lifecycle transitions", () => {
  assert.equal(canTransitionDeviceState("queued", "provisioning"), true);
  assert.equal(canTransitionDeviceState("running", "stopping"), true);
  assert.equal(canTransitionDeviceState("stopped", "running"), true);
  assert.equal(canTransitionDeviceState("deleted", "running"), false);
  assert.equal(canTransitionDeviceState("running", "provisioning"), false);
  assert.equal(nextDeviceState("running", "stopping"), "stopping");
  assert.throws(() => nextDeviceState("deleted", "running"), /invalid device transition/i);
});
