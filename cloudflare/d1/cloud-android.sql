-- Cloud Android control-plane metadata only.
-- This migration does not provision devices or store provider credentials.
CREATE TABLE IF NOT EXISTS cloud_android_devices (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('persistent', 'ephemeral')),
  provider_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  platform_version TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN (
    'queued', 'provisioning', 'starting', 'running', 'stopping',
    'stopped', 'saving', 'restoring', 'failed', 'deleted'
  )),
  provider_device_ref TEXT,
  cost_estimate_usd REAL CHECK (cost_estimate_usd IS NULL OR cost_estimate_usd >= 0),
  free_quota_verified INTEGER NOT NULL DEFAULT 0 CHECK (free_quota_verified IN (0, 1)),
  provisioning_enabled INTEGER NOT NULL DEFAULT 0 CHECK (provisioning_enabled IN (0, 1)),
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_cloud_android_owner_state
  ON cloud_android_devices(owner_id, state, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_cloud_android_expiry
  ON cloud_android_devices(expires_at)
  WHERE mode = 'ephemeral' AND deleted_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_cloud_android_one_persistent_per_owner
  ON cloud_android_devices(owner_id)
  WHERE mode = 'persistent' AND deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS cloud_android_audit (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES cloud_android_devices(id),
  owner_id TEXT NOT NULL,
  action TEXT NOT NULL,
  previous_state TEXT,
  next_state TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('accepted', 'blocked', 'succeeded', 'failed')),
  reason_code TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_cloud_android_audit_owner_time
  ON cloud_android_audit(owner_id, created_at DESC);

-- Enforce the documented append-only audit contract at the database boundary.
CREATE TRIGGER IF NOT EXISTS cloud_android_audit_no_update
BEFORE UPDATE ON cloud_android_audit
BEGIN
  SELECT RAISE(ABORT, 'cloud_android_audit is append-only');
END;

CREATE TRIGGER IF NOT EXISTS cloud_android_audit_no_delete
BEFORE DELETE ON cloud_android_audit
BEGIN
  SELECT RAISE(ABORT, 'cloud_android_audit is append-only');
END;
