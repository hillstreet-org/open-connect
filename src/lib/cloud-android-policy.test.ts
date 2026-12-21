import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_CLOUD_ANDROID_POLICY,
  assertProvisioningAllowed,
  canTransitionDeviceState,
  nextDeviceState,
} from "./cloud-android-policy.ts";

const request = (overrides: Record<string, unknown> = {}) => ({
  mode: "ephemeral" as const,
  provider: "test-provider",
  estimatedCostUsd: 0,
  freeQuotaVerified: true,
  approvalGranted: true,
  activePersistentDevices: 0,
  activeEphemeralDevices: 0,
  expiresAt: "2099-01-01T00:00:00.000Z",
  ...overrides,
});

test("blocks all provider provisioning by default", () => {
  assert.throws(
    () => assertProvisioningAllowed(request({ mode: "persistent" })),
    /provisioning is disabled/,
  );
});

test("rejects paid, unknown-cost, or unverified-free capacity", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  for (const input of [
    { estimatedCostUsd: 0.01 },
    { estimatedCostUsd: null },
    { freeQuotaVerified: false },
  ]) {
    assert.throws(() => assertProvisioningAllowed(request(input), policy), /free quota|cost|zero/i);
  }
});

test("requires explicit approval even when a provider reports verified zero cost", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.throws(
    () => assertProvisioningAllowed(request({ approvalGranted: false }), policy),
    /approval/i,
  );
});

test("accepts only explicitly enabled, approved, verified zero-cost providers", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.doesNotThrow(() => assertProvisioningAllowed(request(), policy));
});

test("rejects absent or invalid active device counts", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.throws(
    () => assertProvisioningAllowed(request({ activePersistentDevices: undefined }), policy),
    /counts must be supplied/i,
  );
  assert.throws(
    () => assertProvisioningAllowed(request({ activeEphemeralDevices: -1 }), policy),
    /counts must be supplied/i,
  );
});

test("enforces persistent and ephemeral device limits", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.throws(
    () =>
      assertProvisioningAllowed(
        request({
          mode: "persistent",
          activePersistentDevices: 1,
        }),
        policy,
      ),
    /persistent device limit/i,
  );
  assert.throws(
    () => assertProvisioningAllowed(request({ activeEphemeralDevices: 1 }), policy),
    /ephemeral concurrency/i,
  );
});

test("requires a valid future expiry for ephemeral devices", () => {
  const policy = { ...DEFAULT_CLOUD_ANDROID_POLICY, allowProvisioning: true };
  assert.throws(
    () => assertProvisioningAllowed(request({ expiresAt: undefined }), policy),
    /expiry is required/i,
  );
  assert.throws(
    () => assertProvisioningAllowed(request({ expiresAt: "invalid" }), policy),
    /valid future timestamp/i,
  );
  assert.throws(
    () => assertProvisioningAllowed(request({ expiresAt: "2000-01-01T00:00:00Z" }), policy),
    /valid future timestamp/i,
  );
});

test("allows only valid lifecycle transitions", () => {
  assert.equal(canTransitionDeviceState("queued", "provisioning"), true);
  assert.equal(canTransitionDeviceState("running", "stopping"), true);
  assert.equal(canTransitionDeviceState("stopped", "starting"), true);
  assert.equal(canTransitionDeviceState("stopped", "running"), false);
  assert.equal(canTransitionDeviceState("deleted", "running"), false);
  assert.equal(canTransitionDeviceState("running", "provisioning"), false);
  assert.equal(nextDeviceState("stopped", "starting"), "starting");
  assert.throws(() => nextDeviceState("deleted", "running"), /invalid device transition/i);
});
