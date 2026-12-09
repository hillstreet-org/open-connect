import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireClerkAuth } from "@/integrations/clerk/auth-middleware";
import {
  notificationReadInput,
  notificationTelegramDestination,
  notificationWebhookUrl,
} from "./notification-dispatch.server";

export type InboxItem = {
  id: string;
  title: string;
  body: string;
  event_type: string;
  read_at: string | null;
  created_at: string;
};
export type AlertChannel = {
  id: string;
  kind: "telegram" | "webhook";
  name: string;
  destination: string;
  topic_id: number | null;
  enabled: boolean;
};
export type AlertDelivery = {
  id: string;
  status: string;
  attempts: number;
  attempted_at: string | null;
  created_at: string;
  status_code: number | null;
  error_message: string | null;
  notification_channels: { name: string; kind: string } | null;
};
const idInput = z.object({ id: z.uuid() });

type ChannelRow = {
  id: string;
  kind: "telegram" | "webhook";
  name: string;
  destination: string;
  topic_id: number | null;
  enabled: number;
};

export const listNotifications = createServerFn({ method: "GET" })
  .middleware([requireClerkAuth])
  .handler(async ({ context }) => {
    const { notificationDatabase } = await import("./notifications.server");
    const db = notificationDatabase();
    const { results: items } = await db
      .prepare(
        `SELECT id, title, body, event_type, read_at, created_at FROM notifications
         WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
      )
      .bind(context.userId)
      .all<InboxItem>();
    const unread = await db
      .prepare(`SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND read_at IS NULL`)
      .bind(context.userId)
      .first<{ c: number }>();
    return { items, unread: unread?.c ?? 0 };
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator(notificationReadInput)
  .handler(async ({ data, context }) => {
    const { notificationDatabase } = await import("./notifications.server");
    const db = notificationDatabase();
    const now = new Date().toISOString();
    if (data.id) {
      await db
        .prepare(
          `UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL AND id = ?`,
        )
        .bind(now, context.userId, data.id)
        .run();
    } else if (data.through) {
      await db
        .prepare(
          `UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL AND created_at <= ?`,
        )
        .bind(now, context.userId, data.through)
        .run();
    }
  });

export const listNotificationChannels = createServerFn({ method: "GET" })
  .middleware([requireClerkAuth])
  .handler(async ({ context }) => {
    const { notificationDatabase } = await import("./notifications.server");
    const db = notificationDatabase();
    const { results: channelRows } = await db
      .prepare(
        `SELECT id, kind, name, destination, topic_id, enabled FROM notification_channels
         WHERE user_id = ? ORDER BY created_at DESC`,
      )
      .bind(context.userId)
      .all<ChannelRow>();
    const { results: deliveryRows } = await db
      .prepare(
        `SELECT d.id, d.status, d.attempts, d.attempted_at, d.created_at, d.status_code,
                d.error_message, c.name AS channel_name, c.kind AS channel_kind
         FROM notification_deliveries d
         JOIN notification_channels c ON c.id = d.channel_id AND c.user_id = d.user_id
         WHERE d.user_id = ? ORDER BY d.created_at DESC LIMIT 50`,
      )
      .bind(context.userId)
      .all<
        Omit<AlertDelivery, "notification_channels"> & {
          channel_name: string;
          channel_kind: string;
        }
      >();
    return {
      channels: channelRows.map((row) => ({
        ...row,
        enabled: Boolean(row.enabled),
      })) as AlertChannel[],
      deliveries: deliveryRows.map(
        ({ channel_name, channel_kind, ...row }) =>
          ({
            ...row,
            notification_channels: { name: channel_name, kind: channel_kind },
          }) as AlertDelivery,
      ),
    };
  });

export const createNotificationChannel = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator((input: unknown) =>
    z
      .object({
        kind: z.enum(["telegram", "webhook"]),
        name: z.string().trim().min(1).max(80),
        destination: z.string().trim().min(1).max(2048),
        topic: z.string().max(16).default(""),
        integration_id: z.uuid().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { notificationDatabase } = await import("./notifications.server");
    const db = notificationDatabase();
    let credentialReference: string | null = null;
    let secret: string | null = null;
    let secretId: string | null = null;
    let destination: string;
    let topicId: number | null = null;
    if (data.kind === "telegram") {
      const parsed = notificationTelegramDestination(data.destination, data.topic);
      destination = parsed.destination;
      topicId = parsed.topic_id;
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: bot, error } = await supabaseAdmin
        .from("inbound_integrations")
        .select("id")
        .eq("id", data.integration_id ?? "00000000-0000-0000-0000-000000000000")
        .eq("provider", "telegram")
        .eq("user_id", context.userId)
        .maybeSingle();
      if (error || !bot) throw new Error("Choose one of your connected Telegram bots.");
    } else {
      destination = notificationWebhookUrl(data.destination);
      secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
      const { data: saved, error } = await context.supabase.rpc("create_credential_secret", {
        p_name: "Webhook alerts · " + data.name,
        p_secret_type: "api_key",
        p_scopes: ["notifications:send"],
        p_secret_value: JSON.stringify({ version: 1, credential: secret }),
      });
      secretId = String((saved as { id?: string } | null)?.id ?? "");
      if (error || !secretId) throw new Error("Could not save the signing secret securely.");
      credentialReference = "credential://notification/" + secretId;
    }
    try {
      await db
        .prepare(
          `INSERT INTO notification_channels
             (id, user_id, kind, name, destination, topic_id, integration_id, credential_reference, enabled, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        )
        .bind(
          crypto.randomUUID(),
          context.userId,
          data.kind,
          data.name,
          destination,
          topicId,
          data.kind === "telegram" ? (data.integration_id ?? null) : null,
          credentialReference,
          new Date().toISOString(),
        )
        .run();
    } catch {
      if (secretId) await context.supabase.rpc("delete_credential_secret", { p_id: secretId });
      throw new Error("Could not save destination. Maximum 10 destinations per account.");
    }
    return { secret };
  });

export const setNotificationChannelEnabled = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator((input: unknown) => idInput.extend({ enabled: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { notificationDatabase } = await import("./notifications.server");
    const db = notificationDatabase();
    await db
      .prepare(`UPDATE notification_channels SET enabled = ? WHERE id = ? AND user_id = ?`)
      .bind(data.enabled ? 1 : 0, data.id, context.userId)
      .run();
  });

export const deleteNotificationChannel = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { notificationDatabase } = await import("./notifications.server");
    const db = notificationDatabase();
    const removed = await db
      .prepare(
        `DELETE FROM notification_channels WHERE id = ? AND user_id = ?
         RETURNING credential_reference`,
      )
      .bind(data.id, context.userId)
      .first<{ credential_reference: string | null }>();
    const secretId = removed?.credential_reference?.match(
      /^credential:\/\/notification\/([0-9a-f-]{36})$/i,
    )?.[1];
    if (secretId) {
      const result = await context.supabase.rpc("delete_credential_secret", { p_id: secretId });
      if (result.error)
        throw new Error("Destination removed. Delete its remaining secret in Credential Vault.");
    }
  });

export const testNotificationChannel = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { notificationDatabase, deliverNotificationJob } = await import("./notifications.server");
    const db = notificationDatabase();
    const channel = await db
      .prepare(
        `SELECT id FROM notification_channels
         WHERE id = ? AND user_id = ? AND enabled = 1`,
      )
      .bind(data.id, context.userId)
      .first<{ id: string }>();
    if (!channel) throw new Error("Enable a destination you own before testing.");
    const notificationId = crypto.randomUUID();
    const jobId = crypto.randomUUID();
    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO notifications (id, user_id, event_type, title, body, created_at)
         VALUES (?, ?, 'notification.test', 'Test alert',
                 'Your Open-Connect notification destination is being tested.', ?)`,
      )
      .bind(notificationId, context.userId, now)
      .run();
    try {
      await db
        .prepare(
          `INSERT INTO notification_deliveries (id, user_id, notification_id, channel_id, created_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .bind(jobId, context.userId, notificationId, channel.id, now)
        .run();
    } catch {
      await db
        .prepare(`DELETE FROM notifications WHERE id = ? AND user_id = ?`)
        .bind(notificationId, context.userId)
        .run();
      throw new Error("Could not queue test notification.");
    }
    await deliverNotificationJob(jobId, context.userId);
    return { queued: true };
  });

export const retryNotificationDelivery = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const { notificationDatabase, deliverNotificationJob } = await import("./notifications.server");
    const db = notificationDatabase();
    const cutoff = new Date(Date.now() - 120_000).toISOString();
    const job = await db
      .prepare(
        `UPDATE notification_deliveries SET status = 'pending'
         WHERE id = ? AND user_id = ?
           AND (status = 'failed' OR status = 'pending'
                OR (status = 'sending' AND attempted_at < ?))
         RETURNING id`,
      )
      .bind(data.id, context.userId, cutoff)
      .first<{ id: string }>();
    if (!job) throw new Error("Delivery is already sent or still in progress.");
    await deliverNotificationJob(job.id, context.userId);
  });
