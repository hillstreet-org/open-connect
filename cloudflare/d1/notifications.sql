-- Notification inbox tables (D1 control plane).
-- Mirrors supabase/migrations/20261031040000_notification_inbox.sql with two
-- migrations applied: user_id is Clerk TEXT (not Supabase auth.users uuid),
-- ids/timestamps are app-generated, and the webhook enqueue fan-out lives in
-- app code (dispatchWebhookNotifications) instead of a Postgres trigger.

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  source_delivery_id TEXT UNIQUE,
  event_type TEXT NOT NULL CHECK (event_type IN ('webhook.received', 'notification.test')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  body TEXT NOT NULL CHECK (length(body) <= 500),
  read_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (id, user_id)
);

CREATE INDEX IF NOT EXISTS notifications_owner_time
  ON notifications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS notifications_unread
  ON notifications (user_id) WHERE read_at IS NULL;

CREATE TABLE IF NOT EXISTS notification_channels (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('telegram', 'webhook')),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  destination TEXT NOT NULL CHECK (length(destination) BETWEEN 1 AND 2048),
  topic_id INTEGER CHECK (topic_id > 0),
  integration_id TEXT,
  credential_reference TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  UNIQUE (id, user_id),
  CHECK ((kind = 'telegram' AND integration_id IS NOT NULL AND credential_reference IS NULL)
    OR (kind = 'webhook' AND integration_id IS NULL AND topic_id IS NULL AND credential_reference IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS notification_channels_owner
  ON notification_channels (user_id);

-- Bound per-account destinations (mirrors validate_notification_channel).
CREATE TRIGGER IF NOT EXISTS validate_notification_channel_max
BEFORE INSERT ON notification_channels
FOR EACH ROW
WHEN (SELECT COUNT(*) FROM notification_channels WHERE user_id = NEW.user_id) >= 10
BEGIN
  SELECT RAISE(ABORT, 'Maximum 10 notification destinations per account');
END;

CREATE TABLE IF NOT EXISTS notification_deliveries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  notification_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  attempted_at TEXT,
  created_at TEXT NOT NULL,
  status_code INTEGER,
  error_message TEXT,
  UNIQUE (notification_id, channel_id),
  UNIQUE (id, user_id),
  FOREIGN KEY (notification_id, user_id) REFERENCES notifications (id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (channel_id, user_id) REFERENCES notification_channels (id, user_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS notification_deliveries_owner_time
  ON notification_deliveries (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS notification_deliveries_pending
  ON notification_deliveries (user_id, status);
