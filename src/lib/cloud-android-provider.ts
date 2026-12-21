import type { CloudAndroidMode } from "./cloud-android-policy.ts";

export type ProviderAvailability = {
  available: boolean;
  estimatedCostUsd: number | null;
  freeQuotaVerified: boolean;
  region?: string;
  reason?: string;
};

export type CloudAndroidDeviceSpec = {
  mode: CloudAndroidMode;
  androidVersion: string;
  architecture: "arm64" | "x86_64";
  memoryMb: number;
  storageGb: number;
  expiresAt?: string;
};

export type CloudAndroidDevice = {
  providerDeviceId: string;
  state: "provisioning" | "starting" | "running" | "stopping" | "stopped" | "failed";
  connection?: { kind: "web" | "adb"; url: string; expiresAt: string };
};

export interface CloudAndroidProvider {
  readonly id: string;
  checkAvailability(spec: CloudAndroidDeviceSpec): Promise<ProviderAvailability>;
  createDevice(spec: CloudAndroidDeviceSpec, idempotencyKey: string): Promise<CloudAndroidDevice>;
  getDevice(providerDeviceId: string): Promise<CloudAndroidDevice>;
  startDevice(providerDeviceId: string): Promise<CloudAndroidDevice>;
  stopDevice(providerDeviceId: string): Promise<CloudAndroidDevice>;
  deleteDevice(providerDeviceId: string): Promise<void>;
  saveSnapshot(providerDeviceId: string, snapshotName: string): Promise<{ snapshotId: string }>;
  restoreSnapshot(providerDeviceId: string, snapshotId: string): Promise<CloudAndroidDevice>;
}

export type ProviderReadiness =
  | { ready: true; providerId: string; estimatedCostUsd: 0; region?: string }
  | { ready: false; providerId: string; reason: string };

/** Fail closed: catalog presence or a trial claim is not proof of free capacity. */
export function evaluateProviderReadiness(
  providerId: string,
  availability: ProviderAvailability,
): ProviderReadiness {
  if (!availability.available) {
    return { ready: false, providerId, reason: availability.reason ?? "Provider is unavailable." };
  }
  if (!availability.freeQuotaVerified) {
    return {
      ready: false,
      providerId,
      reason: "Provider free quota is not independently verified.",
    };
  }
  if (availability.estimatedCostUsd !== 0) {
    return {
      ready: false,
      providerId,
      reason: "Provider cost is unknown or exceeds the USD 0 ceiling.",
    };
  }
  return availability.region
    ? { ready: true, providerId, estimatedCostUsd: 0, region: availability.region }
    : { ready: true, providerId, estimatedCostUsd: 0 };
}

/** No live provider is configured in this release. It cannot create a device. */
export const CLOUD_ANDROID_PROVIDER_CATALOG = Object.freeze([
  {
    id: "genymotion",
    status: "disabled" as const,
    reason: "Pricing does not meet the current USD 0 policy; no provisioning calls are made.",
  },
  {
    id: "limrun",
    status: "disabled" as const,
    reason:
      "Trial/overage terms do not establish a durable zero-cost runtime; no provisioning calls are made.",
  },
  {
    id: "self-hosted",
    status: "unconfigured" as const,
    reason: "Requires an authorized Android virtualization host and verified operating budget.",
  },
]);
