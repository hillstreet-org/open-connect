import {
  sendNotification,
  type NotificationEvent,
  type NotificationChannel,
} from "./notification-dispatch.server.ts";
import { getRuntimeBinding } from "./runtime-env.server.ts";

export type NotificationJob = {
  id: string;
  user_id: string;
  notification_id: string;
  channel_id: string;
  attempts: number;
};
export type NotificationStore = {
  claim(id: string, userId: string): Promise<NotificationJob | null>;
  load(
    job: NotificationJob,
  ): Promise<{ event: NotificationEvent; channel: NotificationChannel; credential: string } | null>;
  finish(
    job: NotificationJob,
    result: { status_code: number | null; error_message: string | null },
  ): Promise<void>;
};

type Statement = {
  bind(...values: (string | number | null)[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};

type ChannelRow = {
  kind: "telegram" | "webhook";
  destination: string;
  topic_id: number | null;
  integration_id: string | null;
  credential_reference: string | null;
  enabled: number;
};

/**
 * Notifications live in the D1 control plane (OPEN_CONNECT_CONTROL_DB),
 * keyed by Clerk user id. The pre-Clerk Supabase schema targeted
 * auth.users uuids and was never applied to the production project;
 * credential secrets stay in the Supabase vault via context.supabase RPCs.
 */
export function notificationDatabase() {
  const db = getRuntimeBinding("OPEN_CONNECT_CONTROL_DB") as
    | {
        prepare(query: string): Statement;
        batch(statements: Statement[]): Promise<unknown>;
      }
    | undefined;
  if (!db) throw new Error("Notification database is unavailable");
  return db;
}

export async function dispatchNotificationJob(
  id: string,
  userId: string,
  store: NotificationStore,
  send: typeof fetch,
) {
  const job = await store.claim(id, userId);
  if (!job) return;
  let result: { status_code: number | null; error_message: string | null };
  try {
    const input = await store.load(job);
    result = input
      ? await sendNotification(input.channel, input.event, input.credential, send)
      : {
          status_code: null,
          error_message: "Destination is paused, removed, or its credential is unavailable.",
        };
  } catch {
    result = {
      status_code: null,
      error_message: "Could not load the notification destination or credential.",
    };
  }
  await store.finish(job, result);
}

export async function deliverNotificationJob(id: string, userId: string) {
  const db = notificationDatabase();
  const { publicFetch } = await import("./public-fetch.server.ts");
  await dispatchNotificationJob(
    id,
    userId,
    {
      async claim(jobId, ownerId) {
        const job = await db
          .prepare(
            `UPDATE notification_deliveries
             SET status = 'sending', attempted_at = ?, error_message = NULL
             WHERE id = ? AND user_id = ? AND status = 'pending'
             RETURNING id, user_id, notification_id, channel_id, attempts`,
          )
          .bind(new Date().toISOString(), jobId, ownerId)
          .first<NotificationJob>();
        return job;
      },
      async load(job) {
        const notification = await db
          .prepare(
            `SELECT id, event_type, title, body, created_at FROM notifications
             WHERE id = ? AND user_id = ?`,
          )
          .bind(job.notification_id, job.user_id)
          .first<NotificationEvent>();
        const channel = await db
          .prepare(
            `SELECT kind, destination, topic_id, integration_id, credential_reference, enabled
             FROM notification_channels WHERE id = ? AND user_id = ?`,
          )
          .bind(job.channel_id, job.user_id)
          .first<ChannelRow>();
        if (!notification || !channel) throw new Error("Notification unavailable.");
        if (!channel.enabled) return null;
        let reference = channel.credential_reference;
        if (channel.kind === "telegram") {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const sb = supabaseAdmin as any;
          const { data, error } = await sb
            .from("inbound_integrations")
            .select("credential_reference")
            .eq("id", channel.integration_id)
            .eq("user_id", job.user_id)
            .eq("provider", "telegram")
            .single();
          if (error) throw new Error("Bot unavailable.");
          reference = data.credential_reference as string | null;
        }
        const { resolveCredential } = await import("./custom-mcp.server.ts");
        return {
          event: notification,
          channel: {
            kind: channel.kind,
            destination: channel.destination,
            topic_id: channel.topic_id,
          },
          credential: await resolveCredential(job.user_id, reference),
        };
      },
      async finish(job, result) {
        await db
          .prepare(
            `UPDATE notification_deliveries
             SET status = ?, status_code = ?, error_message = ?, attempts = ?
             WHERE id = ? AND user_id = ? AND status = 'sending'`,
          )
          .bind(
            result.error_message ? "failed" : "sent",
            result.status_code === null ? null : result.status_code,
            result.error_message,
            job.attempts + 1,
            job.id,
            job.user_id,
          )
          .run();
      },
    },
    publicFetch,
  );
}

export async function dispatchWebhookNotifications(webhookId: string, deliveryId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabaseAdmin as any;
  const { data: delivery, error } = await sb
    .from("incoming_webhook_deliveries")
    .select("id,user_id")
    .eq("webhook_id", webhookId)
    .eq("delivery_id", deliveryId)
    .maybeSingle();
  if (error || !delivery) return;
  const userId = delivery.user_id as string;

  const db = notificationDatabase();
  // Replaces the Postgres enqueue trigger: fan out once per source delivery.
  const existing = await db
    .prepare(`SELECT id FROM notifications WHERE source_delivery_id = ? AND user_id = ?`)
    .bind(delivery.id as string, userId)
    .first<{ id: string }>();
  if (!existing) {
    const { data: hook } = await sb
      .from("incoming_webhooks")
      .select("name")
      .eq("id", webhookId)
      .eq("user_id", userId)
      .maybeSingle();
    const notificationId = crypto.randomUUID();
    const now = new Date().toISOString();
    const { results: channels } = await db
      .prepare(`SELECT id FROM notification_channels WHERE user_id = ? AND enabled = 1`)
      .bind(userId)
      .all<{ id: string }>();
    // Atomic fan-out: notification + one delivery per enabled destination
    // land together or not at all, so a webhook replay can safely retry.
    await db.batch([
      db
        .prepare(
          `INSERT INTO notifications (id, user_id, source_delivery_id, event_type, title, body, created_at)
           VALUES (?, ?, ?, 'webhook.received', 'Webhook received', ?, ?)`,
        )
        .bind(
          notificationId,
          userId,
          delivery.id as string,
          `${String(hook?.name ?? "").slice(0, 120)} · Delivery ${deliveryId.slice(0, 200)}`,
          now,
        ),
      ...channels.map((channel) =>
        db
          .prepare(
            `INSERT INTO notification_deliveries (id, user_id, notification_id, channel_id, created_at)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT (notification_id, channel_id) DO NOTHING`,
          )
          .bind(crypto.randomUUID(), userId, notificationId, channel.id, now),
      ),
    ]);
  }

  const notification = await db
    .prepare(`SELECT id FROM notifications WHERE source_delivery_id = ? AND user_id = ?`)
    .bind(delivery.id as string, userId)
    .first<{ id: string }>();
  if (!notification) return;
  const { results: jobs } = await db
    .prepare(
      `SELECT id FROM notification_deliveries
       WHERE notification_id = ? AND user_id = ? AND status = 'pending' LIMIT 10`,
    )
    .bind(notification.id, userId)
    .all<{ id: string }>();
  await Promise.allSettled(jobs.map((job) => deliverNotificationJob(job.id, userId)));
}
