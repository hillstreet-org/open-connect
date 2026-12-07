-- Organization cutover schema. Import identities only after verifying Clerk user mappings.
CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  owner_id TEXT NOT NULL CHECK (owner_id GLOB 'user_?*'),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organization_members (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL CHECK (user_id GLOB 'user_?*'),
  role TEXT NOT NULL CHECK (role IN ('member', 'developer', 'admin')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS organization_groups (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_by TEXT NOT NULL CHECK (created_by GLOB 'user_?*'),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (organization_id, id)
);

CREATE TABLE IF NOT EXISTS organization_group_members (
  organization_id TEXT NOT NULL,
  group_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  added_by TEXT NOT NULL CHECK (added_by GLOB 'user_?*'),
  created_at TEXT NOT NULL,
  PRIMARY KEY (organization_id, group_id, user_id),
  FOREIGN KEY (organization_id, group_id)
    REFERENCES organization_groups (organization_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organization_id, user_id)
    REFERENCES organization_members (organization_id, user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS organization_invitations (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('member', 'developer', 'admin')),
  status TEXT NOT NULL,
  invited_by TEXT NOT NULL CHECK (invited_by GLOB 'user_?*'),
  invited_user_id TEXT CHECK (invited_user_id GLOB 'user_?*'),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS organization_groups_by_org_name
  ON organization_groups (organization_id, name);

CREATE INDEX IF NOT EXISTS organization_invitations_by_org_status
  ON organization_invitations (organization_id, status);
