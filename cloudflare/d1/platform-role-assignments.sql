CREATE TABLE IF NOT EXISTS platform_role_assignments (
  user_id TEXT PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('user', 'developer', 'admin')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS platform_role_assignments_created_at
  ON platform_role_assignments (created_at DESC);
