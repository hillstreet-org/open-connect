export type CloudAndroidMode = "persistent" | "ephemeral";
export type CloudAndroidState =
  | "queued"
  | "provisioning"
  | "starting"
  | "running"
  | "stopping"
  | "stopped"
  | "saving"
  | "restoring"
  | "failed"
  | "deleted";

export type CloudAndroidProvisionRequest = {
  mode: CloudAndroidMode;
  provider: string;
  estimatedCostUsd: number | null;
  freeQuotaVerified: boolean;
  approvalGranted: boolean;
  activePersistentDevices: number;
  activeEphemeralDevices: number;
  expiresAt?: string;
};

export type CloudAndroidPolicy = {
  allowProvisioning: boolean;
  maxPersistentDevices: number;
  maxEphemeralConcurrency: number;
  requireExplicitApproval: boolean;
  requireVerifiedFreeQuota: boolean;
  maxCostUsd: 0;
};

export const DEFAULT_CLOUD_ANDROID_POLICY: Readonly<CloudAndroidPolicy> = Object.freeze({
  allowProvisioning: false,
  maxPersistentDevices: 1,
  maxEphemeralConcurrency: 1,
  requireExplicitApproval: true,
  requireVerifiedFreeQuota: true,
  maxCostUsd: 0,
});

const transitions: Record<CloudAndroidState, readonly CloudAndroidState[]> = {
  queued: ["provisioning", "failed", "deleted"],
  provisioning: ["starting", "failed", "stopping"],
  starting: ["running", "failed", "stopping"],
  running: ["stopping", "saving", "failed"],
  stopping: ["stopped", "failed"],
  stopped: ["starting", "restoring", "deleted"],
  saving: ["running", "failed"],
  restoring: ["starting", "running", "failed"],
  failed: ["queued", "deleted"],
  deleted: [],
};

export function assertProvisioningAllowed(
  request: CloudAndroidProvisionRequest,
  policy: CloudAndroidPolicy = DEFAULT_CLOUD_ANDROID_POLICY,
  now = Date.now(),
): void {
  if (!policy.allowProvisioning) {
    throw new Error("Cloud Android provider provisioning is disabled by policy.");
  }
  if (!request.provider.trim()) throw new Error("A provider identifier is required.");
  if (policy.requireExplicitApproval && !request.approvalGranted) {
    throw new Error("Explicit provisioning approval is required.");
  }
  if (request.estimatedCostUsd === null || !Number.isFinite(request.estimatedCostUsd)) {
    throw new Error("Provider cost must be known before provisioning.");
  }
  if (request.estimatedCostUsd !== 0 || request.estimatedCostUsd > policy.maxCostUsd) {
    throw new Error("Only verified zero-cost provisioning is permitted.");
  }
  if (policy.requireVerifiedFreeQuota && !request.freeQuotaVerified) {
    throw new Error("Provider free quota must be verified before provisioning.");
  }
  if (
    !Number.isSafeInteger(request.activePersistentDevices) ||
    request.activePersistentDevices < 0 ||
    !Number.isSafeInteger(request.activeEphemeralDevices) ||
    request.activeEphemeralDevices < 0
  ) {
    throw new Error("Current persistent and ephemeral device counts must be supplied and valid.");
  }
  if (
    request.mode === "persistent" &&
    request.activePersistentDevices >= policy.maxPersistentDevices
  ) {
    throw new Error("Persistent device limit reached.");
  }
  if (request.mode === "ephemeral") {
    if (!request.expiresAt) throw new Error("Ephemeral device expiry is required.");
    const expiry = Date.parse(request.expiresAt);
    if (!Number.isFinite(expiry) || expiry <= now) {
      throw new Error("Ephemeral device expiry must be a valid future timestamp.");
    }
    if (request.activeEphemeralDevices >= policy.maxEphemeralConcurrency) {
      throw new Error("Ephemeral concurrency limit reached.");
    }
  }
}

export function canTransitionDeviceState(
  current: CloudAndroidState,
  next: CloudAndroidState,
): boolean {
  return transitions[current].includes(next);
}

export function nextDeviceState(
  current: CloudAndroidState,
  next: CloudAndroidState,
): CloudAndroidState {
  if (!canTransitionDeviceState(current, next)) {
    throw new Error(`Invalid device transition: ${current} -> ${next}`);
  }
  return next;
}
