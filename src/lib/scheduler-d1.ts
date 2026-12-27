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

/** True only when a metadata JSON object explicitly stores the boolean auto_capture=true. */
export function isAutoCaptureMetadata(value: unknown): boolean {
  let metadata = value;
  if (typeof value === "string") {
    try {
      metadata = JSON.parse(value) as unknown;
    } catch {
      return false;
    }
  }
  return (
    metadata !== null &&
    typeof metadata === "object" &&
    !Array.isArray(metadata) &&
    (metadata as Record<string, unknown>)["auto_capture"] === true
  );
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

export type D1Statement = {
  bind(...values: unknown[]): D1Statement;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<{ meta?: { changes?: number } }>;
};

export type SchedulerD1 = { prepare(sql: string): D1Statement };

/** D1-equivalent of Supabase's `prune_data_control_history()`:
 *  deletes data_control_activity, auto-captured memory_records, and
 *  auto-captured knowledge_items older than each user's retention_days.
 */
export async function pruneDataControlHistory(db: SchedulerD1): Promise<{ deleted: number }> {
  let deleted = 0;

  // Prune data_control_activity older than retention_days per user.
  const settings = await db
    .prepare(
      `SELECT user_id, retention_days
       FROM data_control_settings
       WHERE retention_days IS NOT NULL AND retention_days > 0`,
    )
    .all<{ user_id: string; retention_days: number }>();

  for (const { user_id, retention_days } of settings.results) {
    const cutoff = new Date(Date.now() - retention_days * 86_400_000).toISOString();

    const activity = await db
      .prepare(
        `DELETE FROM data_control_activity
         WHERE user_id = ? AND created_at < ?`,
      )
      .bind(user_id, cutoff)
      .run();
    deleted += (activity as { meta?: { changes?: number } }).meta?.changes ?? 0;

    const memory = await db
      .prepare(
        `DELETE FROM memory_records
         WHERE user_id = ? AND created_at < ? AND CASE WHEN json_valid(metadata) THEN json_extract(metadata, '$.auto_capture') ELSE 0 END = 1`,
      )
      .bind(user_id, cutoff)
      .run();
    deleted += (memory as { meta?: { changes?: number } }).meta?.changes ?? 0;

    const knowledge = await db
      .prepare(
        `DELETE FROM knowledge_items
         WHERE user_id = ? AND created_at < ? AND CASE WHEN json_valid(metadata) THEN json_extract(metadata, '$.auto_capture') ELSE 0 END = 1`,
      )
      .bind(user_id, cutoff)
      .run();
    deleted += (knowledge as { meta?: { changes?: number } }).meta?.changes ?? 0;
  }

  return { deleted };
}
