-- Street Agentic AI workspace control plane. Staging-only initial schema.
-- All tenant-owned records carry owner_user_id and workspace_id for mandatory authorization filters.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sai_workspaces (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 64),
  slug TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(owner_user_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_sai_workspaces_owner_updated ON sai_workspaces(owner_user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS sai_workspace_members (
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('owner','admin','developer','member','viewer')),
  created_at TEXT NOT NULL,
  PRIMARY KEY(workspace_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_sai_workspace_members_user ON sai_workspace_members(user_id, workspace_id);

CREATE TABLE IF NOT EXISTS sai_projects (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  repository_url TEXT,
  default_branch TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(workspace_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_sai_projects_scope ON sai_projects(owner_user_id, workspace_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS sai_agents (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES sai_projects(id) ON DELETE SET NULL,
  owner_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  adapter TEXT NOT NULL,
  endpoint TEXT,
  status TEXT NOT NULL DEFAULT 'unconfigured' CHECK(status IN ('unconfigured','connected','disabled','error')),
  capabilities_json TEXT NOT NULL DEFAULT '[]',
  config_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sai_agents_scope ON sai_agents(owner_user_id, workspace_id, project_id);

CREATE TABLE IF NOT EXISTS sai_providers (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL,
  provider_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  base_url TEXT,
  enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
  free_only INTEGER NOT NULL DEFAULT 1 CHECK(free_only IN (0,1)),
  credential_ref TEXT,
  config_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(workspace_id, provider_key)
);
CREATE INDEX IF NOT EXISTS idx_sai_providers_scope ON sai_providers(owner_user_id, workspace_id);

CREATE TABLE IF NOT EXISTS sai_knowledge_sources (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES sai_projects(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL,
  source_type TEXT NOT NULL,
  title TEXT NOT NULL,
  source_uri TEXT,
  object_key TEXT,
  content_hash TEXT,
  ingestion_status TEXT NOT NULL DEFAULT 'pending' CHECK(ingestion_status IN ('pending','processing','ready','failed','quarantined')),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sai_knowledge_scope ON sai_knowledge_sources(owner_user_id, workspace_id, project_id, ingestion_status);

CREATE TABLE IF NOT EXISTS sai_agent_sessions (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES sai_projects(id) ON DELETE SET NULL,
  agent_id TEXT REFERENCES sai_agents(id) ON DELETE SET NULL,
  owner_user_id TEXT NOT NULL,
  provider_key TEXT,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','completed','failed','archived')),
  external_session_ref TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sai_sessions_scope ON sai_agent_sessions(owner_user_id, workspace_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS sai_session_events (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sai_agent_sessions(id) ON DELETE CASCADE,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL,
  source_agent TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sai_session_events_sync ON sai_session_events(owner_user_id, workspace_id, session_id, created_at);

CREATE TABLE IF NOT EXISTS sai_tasks (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES sai_projects(id) ON DELETE SET NULL,
  owner_user_id TEXT NOT NULL,
  parent_task_id TEXT REFERENCES sai_tasks(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','planned','running','blocked','review','completed','failed','cancelled')),
  priority INTEGER NOT NULL DEFAULT 3 CHECK(priority BETWEEN 1 AND 5),
  assigned_agent_id TEXT REFERENCES sai_agents(id) ON DELETE SET NULL,
  requires_approval INTEGER NOT NULL DEFAULT 1 CHECK(requires_approval IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sai_tasks_queue ON sai_tasks(owner_user_id, workspace_id, state, priority, created_at);

CREATE TABLE IF NOT EXISTS sai_audit_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES sai_workspaces(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL,
  actor_user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  outcome TEXT NOT NULL CHECK(outcome IN ('allowed','denied','failed')),
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sai_audit_scope ON sai_audit_events(owner_user_id, workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS sai_schema_migrations (
  version TEXT PRIMARY KEY,
  checksum TEXT NOT NULL,
  applied_at TEXT NOT NULL
);
