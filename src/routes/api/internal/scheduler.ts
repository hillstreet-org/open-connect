import { createFileRoute } from "@tanstack/react-router";
import { verifySchedulerOidc } from "@/lib/github-actions-oidc";
import { automationPrompt } from "@/lib/automation-model.server";
import { runCloudflareChatCompletion } from "@/lib/cloudflare-ai.server";
import { getRuntimeBinding } from "@/lib/runtime-env.server";
import { nextCronOccurrence } from "@/lib/schedule-cron";
import {
  parseSchedulerAutomationConfig,
  pruneDataControlHistory,
  resolveSchedulerCloudflareModel,
} from "@/lib/scheduler-d1";

type D1Statement = {
  bind(...values: (string | number | null)[]): D1Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};
type SchedulerD1 = { prepare(sql: string): D1Statement };
type DueSchedule = {
  id: string;
  user_id: string;
  automation_id: string | null;
  cron_expr: string | null;
  timezone: string | null;
};
type Automation = {
  id: string;
  user_id: string;
  name: string;
  action_type: string;
  config: string | Record<string, unknown> | null;
  enabled: number;
};
type AiCompletion = {
  choices?: Array<{ message?: { content?: string } }>;
  model?: string;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function schedulerDatabase(): SchedulerD1 {
  const db = getRuntimeBinding("OPEN_CONNECT_CONTROL_DB") as SchedulerD1 | undefined;
  if (!db || typeof db.prepare !== "function") {
    throw new Error("Cloudflare D1 binding OPEN_CONNECT_CONTROL_DB is unavailable.");
  }
  return db;
}

async function processDueSchedules() {
  const db = schedulerDatabase();
  const nowIso = new Date().toISOString();
  const leaseOwner = crypto.randomUUID();

  // CRITICAL: Run D1-equivalent prune for data control retention before processing schedules.
  const pruned = await pruneDataControlHistory(db);

  const due = await db
    .prepare(
      `SELECT id, user_id, automation_id, cron_expr, timezone
       FROM schedules
       WHERE status = 'active'
         AND COALESCE(next_run_at, run_at) IS NOT NULL
         AND COALESCE(next_run_at, run_at) <= ?
       ORDER BY COALESCE(next_run_at, run_at) ASC
       LIMIT 20`,
    )
    .bind(nowIso)
    .all<DueSchedule>();

  const results: Array<{ schedule_id: string; status: string }> = [];
  for (const schedule of due.results) {
    const runNow = new Date().toISOString();
    const leaseUntil = new Date(Date.now() + 4 * 60_000).toISOString();
    const claimed = await db
      .prepare(
        `UPDATE schedules
         SET lease_owner = ?, lease_expires_at = ?, updated_at = ?
         WHERE id = ? AND status = 'active'
           AND COALESCE(next_run_at, run_at) <= ?
           AND (lease_expires_at IS NULL OR lease_expires_at < ?)
         RETURNING id`,
      )
      .bind(leaseOwner, leaseUntil, runNow, schedule.id, nowIso, nowIso)
      .first<{ id: string }>();
    if (!claimed) continue;

    const runId = crypto.randomUUID();
    const evidence = {
      automation_id: schedule.automation_id,
      schedule_id: schedule.id,
      executor: "cloudflare-workers-ai",
      trigger: "schedule",
    };
    let status = "failed";
    let errorText: string;
    let runCreated = false;
    let runCompleted = false;

    try {
      if (!schedule.automation_id) throw new Error("Schedule has no linked automation.");
      const automation = await db
        .prepare(
          `SELECT id, user_id, name, action_type, config, enabled
           FROM automations WHERE id = ? AND user_id = ? LIMIT 1`,
        )
        .bind(schedule.automation_id, schedule.user_id)
        .first<Automation>();
      if (!automation) throw new Error("Linked automation was not found in Cloudflare D1.");
      if (automation.enabled !== 1 || automation.action_type !== "model") {
        throw new Error("Only enabled AI response automations can run on a schedule.");
      }

      const config = parseSchedulerAutomationConfig(automation.config);
      const prompt = automationPrompt(config);
      const model = resolveSchedulerCloudflareModel(config["model"]);
      const createdAt = new Date().toISOString();
      await db
        .prepare(
          `INSERT INTO autonomous_runs
           (id, user_id, goal, environment, state, plan, evidence, rollback, correlation_id, created_at, updated_at)
           VALUES (?, ?, ?, 'production', 'running', ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          runId,
          schedule.user_id,
          prompt,
          JSON.stringify({ action: "model", model }),
          JSON.stringify(evidence),
          JSON.stringify({ available: false }),
          runId,
          createdAt,
          createdAt,
        )
        .run();
      runCreated = true;

      const completion = (await runCloudflareChatCompletion(model, {
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2048,
      })) as AiCompletion;
      const output = completion.choices?.[0]?.message?.content;
      if (typeof output !== "string" || !output.trim()) {
        throw new Error("Cloudflare Workers AI returned no text.");
      }
      if (output.length > 50_000) throw new Error("AI response exceeded the storage limit.");

      const completedAt = new Date().toISOString();
      await db
        .prepare(
          `UPDATE autonomous_runs
           SET state = 'succeeded', updated_at = ?, evidence = ?
           WHERE id = ? AND user_id = ?`,
        )
        .bind(
          completedAt,
          JSON.stringify({ ...evidence, output, model: completion.model ?? model }),
          runId,
          schedule.user_id,
        )
        .run();
      runCompleted = true;
      status = "succeeded";
      await db
        .prepare(
          `UPDATE automations
           SET last_run_at = ?, last_status = 'succeeded', updated_at = ?
           WHERE id = ? AND user_id = ?`,
        )
        .bind(completedAt, completedAt, automation.id, schedule.user_id)
        .run();
    } catch (error) {
      errorText = error instanceof Error ? error.message : "Scheduled run failed.";
      if (runCreated && !runCompleted) {
        await db
          .prepare(
            `UPDATE autonomous_runs
             SET state = 'failed', updated_at = ?, evidence = ?
             WHERE id = ? AND user_id = ?`,
          )
          .bind(
            new Date().toISOString(),
            JSON.stringify({ ...evidence, error: errorText }),
            runId,
            schedule.user_id,
          )
          .run();
      }
      if (!runCompleted && schedule.automation_id) {
        const failedAt = new Date().toISOString();
        await db
          .prepare(
            `UPDATE automations
             SET last_run_at = ?, last_status = 'failed', updated_at = ?
             WHERE id = ? AND user_id = ?`,
          )
          .bind(failedAt, failedAt, schedule.automation_id, schedule.user_id)
          .run();
      }
    }

    const completedAt = new Date().toISOString();
    let nextRunAt: string | null = null;
    let scheduleStatus = status === "succeeded" && !schedule.cron_expr ? "completed" : "active";
    if (schedule.cron_expr) {
      try {
        nextRunAt = nextCronOccurrence(
          schedule.cron_expr,
          new Date(completedAt),
          schedule.timezone ?? "UTC",
        ).toISOString();
      } catch {
        scheduleStatus = "failed";
      }
    } else if (status !== "succeeded") {
      scheduleStatus = "failed";
    }

    await db
      .prepare(
        `UPDATE schedules
         SET status = ?, next_run_at = ?, last_run_at = ?, lease_owner = NULL,
             lease_expires_at = NULL, updated_at = ?
         WHERE id = ? AND lease_owner = ? AND status = 'active'`,
      )
      .bind(scheduleStatus, nextRunAt, completedAt, completedAt, schedule.id, leaseOwner)
      .run();
    results.push({ schedule_id: schedule.id, status });
  }
  return {
    checked: due.results.length,
    processed: results.length,
    results,
    pruned,
  };
}

export const Route = createFileRoute("/api/internal/scheduler")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authorization = request.headers.get("authorization") ?? "";
        const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
        if (!token || !(await verifySchedulerOidc(token))) {
          return json({ error: "Unauthorized" }, 401);
        }
        const requestId = crypto.randomUUID();
        try {
          return json({ request_id: requestId, ...(await processDueSchedules()) });
        } catch (error) {
          console.error("[scheduler] Cloudflare D1 processing failed", {
            request_id: requestId,
            error: error instanceof Error ? error.message : "unknown",
          });
          return json({ error: "Cloudflare scheduler failed.", request_id: requestId }, 500);
        }
      },
    },
  },
});
