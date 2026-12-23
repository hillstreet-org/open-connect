export const SCHEDULER_CLOUDFLARE_FREE_MODELS = [
  "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
  "@cf/meta/llama-3.1-8b-instruct",
] as const;

export type SchedulerAutomationConfig = Record<string, unknown>;

/** D1 stores JSON columns as TEXT; accept decoded objects for local callers too. */
export function parseSchedulerAutomationConfig(value: unknown): SchedulerAutomationConfig {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as SchedulerAutomationConfig;
  }
  if (typeof value !== "string" || !value.trim()) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("Automation configuration is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Automation configuration must be a JSON object.");
  }
  return parsed as SchedulerAutomationConfig;
}

/** Scheduled inference is Cloudflare-only and restricted to the known free model set. */
export function resolveSchedulerCloudflareModel(requested: unknown): string {
  const model = typeof requested === "string" ? requested.trim() : "";
  if (
    !model ||
    model === "open-connect/auto" ||
    model === "open-connect/free" ||
    model === "openrouter/free"
  ) {
    return SCHEDULER_CLOUDFLARE_FREE_MODELS[0];
  }
  if ((SCHEDULER_CLOUDFLARE_FREE_MODELS as readonly string[]).includes(model)) return model;
  throw new Error("Scheduled automations must use an approved Cloudflare Workers AI free model.");
}
