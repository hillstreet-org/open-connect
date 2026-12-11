CREATE TABLE IF NOT EXISTS app_connections (
  id TEXT,
  user_id TEXT,
  provider TEXT,
  display_name TEXT,
  provider_account_id TEXT,
  status TEXT,
  scopes TEXT,
  credential_reference TEXT,
  metadata TEXT,
  last_used_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_app_connections_owner ON app_connections (user_id);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT,
  user_id TEXT,
  name TEXT,
  key_prefix TEXT,
  key_hash TEXT,
  scopes TEXT,
  last_used_at TEXT,
  revoked_at TEXT,
  created_at TEXT,
  expires_at TEXT,
  organization_id TEXT,
  workspace_id TEXT,
  project_id TEXT,
  access_profile TEXT,
  oauth_resource TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_api_keys_owner ON api_keys (user_id);

CREATE INDEX IF NOT EXISTS idx_api_keys_org ON api_keys (organization_id);

CREATE TABLE IF NOT EXISTS credential_secrets (
  id TEXT,
  user_id TEXT,
  name TEXT,
  secret_type TEXT,
  scopes TEXT,
  secret_value TEXT,
  last_used_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  vault_secret_id TEXT,
  email_address TEXT,
  username TEXT,
  website TEXT,
  notes TEXT,
  totp_vault_secret_id TEXT,
  tags TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_credential_secrets_owner ON credential_secrets (user_id);

CREATE TABLE IF NOT EXISTS memory_records (
  id TEXT,
  user_id TEXT,
  project_id TEXT,
  agent_id TEXT,
  session_id TEXT,
  title TEXT,
  content TEXT,
  memory_type TEXT,
  importance INTEGER,
  pinned INTEGER,
  tags TEXT,
  metadata TEXT,
  expires_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_memory_records_owner ON memory_records (user_id);

CREATE TABLE IF NOT EXISTS toolkits (
  id TEXT,
  user_id TEXT,
  slug TEXT,
  name TEXT,
  description TEXT,
  published INTEGER,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_toolkits_owner ON toolkits (user_id);

CREATE TABLE IF NOT EXISTS toolkit_items (
  id TEXT,
  toolkit_id TEXT,
  resource_id TEXT,
  position INTEGER,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT,
  organization_id TEXT,
  name TEXT,
  slug TEXT,
  description TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_at TEXT,
  workspace_id TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_projects_org ON projects (organization_id);

CREATE TABLE IF NOT EXISTS organizations (
  id TEXT,
  name TEXT,
  slug TEXT,
  owner_id TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_organizations_owner_id ON organizations (owner_id);

CREATE TABLE IF NOT EXISTS organization_members (
  id TEXT,
  organization_id TEXT,
  user_id TEXT,
  role TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_organization_members_owner ON organization_members (user_id);

CREATE INDEX IF NOT EXISTS idx_organization_members_org ON organization_members (organization_id);

CREATE TABLE IF NOT EXISTS organization_invitations (
  id TEXT,
  organization_id TEXT,
  email TEXT,
  role TEXT,
  status TEXT,
  invited_by TEXT,
  invited_user_id TEXT,
  expires_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_organization_invitations_org ON organization_invitations (organization_id);

CREATE TABLE IF NOT EXISTS organization_groups (
  id TEXT,
  organization_id TEXT,
  name TEXT,
  description TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_organization_groups_org ON organization_groups (organization_id);

CREATE TABLE IF NOT EXISTS organization_group_members (
  organization_id TEXT,
  group_id TEXT,
  user_id TEXT,
  added_by TEXT,
  created_at TEXT,
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_organization_group_members_owner ON organization_group_members (user_id);

CREATE INDEX IF NOT EXISTS idx_organization_group_members_org ON organization_group_members (organization_id);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT,
  organization_id TEXT,
  name TEXT,
  slug TEXT,
  description TEXT,
  created_by TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_workspaces_org ON workspaces (organization_id);

CREATE TABLE IF NOT EXISTS project_members (
  id TEXT,
  project_id TEXT,
  user_id TEXT,
  role TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_project_members_owner ON project_members (user_id);

CREATE TABLE IF NOT EXISTS project_connections (
  id TEXT,
  project_id TEXT,
  connection_id TEXT,
  added_by TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS project_resources (
  id TEXT,
  project_id TEXT,
  resource_id TEXT,
  added_by TEXT,
  notes TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS project_credentials (
  id TEXT,
  project_id TEXT,
  credential_id TEXT,
  added_by TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS environments (
  id TEXT,
  project_id TEXT,
  name TEXT,
  slug TEXT,
  is_default INTEGER,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS ai_agency_teams (
  id TEXT,
  user_id TEXT,
  name TEXT,
  category TEXT,
  description TEXT,
  roles TEXT,
  archived INTEGER,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_ai_agency_teams_owner ON ai_agency_teams (user_id);

CREATE TABLE IF NOT EXISTS workforce_agents (
  id TEXT,
  owner_id TEXT,
  project_id TEXT,
  slug TEXT,
  department TEXT,
  lead INTEGER,
  source_resource_id TEXT,
  legacy_team_id TEXT,
  enabled INTEGER,
  active_version_id TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_workforce_agents_owner_id ON workforce_agents (owner_id);

CREATE TABLE IF NOT EXISTS workforce_agent_versions (
  id TEXT,
  agent_id TEXT,
  number INTEGER,
  config TEXT,
  created_by TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS agent_chats (
  id TEXT,
  user_id TEXT,
  title TEXT,
  mode TEXT,
  messages TEXT,
  browser_run_id TEXT,
  revision INTEGER,
  created_at TEXT,
  updated_at TEXT,
  workforce_agent_id TEXT,
  workforce_version_id TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_agent_chats_owner ON agent_chats (user_id);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT,
  user_id TEXT,
  project_id TEXT,
  organization_id TEXT,
  title TEXT,
  description TEXT,
  status TEXT,
  priority TEXT,
  due_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_tasks_owner ON tasks (user_id);

CREATE INDEX IF NOT EXISTS idx_tasks_org ON tasks (organization_id);

CREATE TABLE IF NOT EXISTS schedules (
  id TEXT,
  user_id TEXT,
  project_id TEXT,
  automation_id TEXT,
  name TEXT,
  description TEXT,
  cron_expr TEXT,
  run_at TEXT,
  timezone TEXT,
  status TEXT,
  last_run_at TEXT,
  next_run_at TEXT,
  lease_owner TEXT,
  lease_expires_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_schedules_owner ON schedules (user_id);

CREATE TABLE IF NOT EXISTS automations (
  id TEXT,
  user_id TEXT,
  project_id TEXT,
  name TEXT,
  description TEXT,
  trigger_type TEXT,
  action_type TEXT,
  enabled INTEGER,
  config TEXT,
  last_run_at TEXT,
  last_status TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_automations_owner ON automations (user_id);

CREATE TABLE IF NOT EXISTS autonomous_runs (
  id TEXT,
  user_id TEXT,
  goal TEXT,
  environment TEXT,
  state TEXT,
  plan TEXT,
  evidence TEXT,
  rollback TEXT,
  correlation_id TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_autonomous_runs_owner ON autonomous_runs (user_id);

CREATE TABLE IF NOT EXISTS autonomous_run_events (
  id TEXT,
  user_id TEXT,
  run_id TEXT,
  event_type TEXT,
  summary TEXT,
  capability_slugs TEXT,
  evidence TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_autonomous_run_events_owner ON autonomous_run_events (user_id);

CREATE TABLE IF NOT EXISTS knowledge_items (
  id TEXT,
  user_id TEXT,
  project_id TEXT,
  title TEXT,
  content TEXT,
  source_type TEXT,
  source_url TEXT,
  mime_type TEXT,
  status TEXT,
  tags TEXT,
  metadata TEXT,
  search_vector TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_knowledge_items_owner ON knowledge_items (user_id);

CREATE TABLE IF NOT EXISTS control_approvals (
  id TEXT,
  tenant_id TEXT,
  requested_by TEXT,
  decided_by TEXT,
  action TEXT,
  target TEXT,
  environment TEXT,
  risk TEXT,
  parameters_digest TEXT,
  state TEXT,
  expires_at TEXT,
  decided_at TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS control_audit_events (
  id INTEGER,
  timestamp TEXT,
  tenant_id TEXT,
  actor_id TEXT,
  agent_id TEXT,
  capability TEXT,
  target TEXT,
  environment TEXT,
  result TEXT,
  approval_id TEXT,
  correlation_id TEXT,
  evidence TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS work_templates (
  id TEXT,
  user_id TEXT,
  name TEXT,
  kind TEXT,
  title TEXT,
  description TEXT,
  priority TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_work_templates_owner ON work_templates (user_id);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT,
  slug TEXT,
  name TEXT,
  description TEXT,
  resource_type TEXT,
  category_slug TEXT,
  author TEXT,
  source TEXT,
  source_url TEXT,
  repository_url TEXT,
  version TEXT,
  license TEXT,
  installation_type TEXT,
  installation_config TEXT,
  supported_clients TEXT,
  verified INTEGER,
  featured INTEGER,
  published INTEGER,
  created_at TEXT,
  updated_at TEXT,
  owner_id TEXT,
  package_path TEXT,
  package_filename TEXT,
  package_size INTEGER,
  package_mime TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_resources_owner_id ON resources (owner_id);

CREATE TABLE IF NOT EXISTS registry_sources (
  id TEXT,
  slug TEXT,
  name TEXT,
  adapter TEXT,
  base_url TEXT,
  trust_level TEXT,
  enabled INTEGER,
  config TEXT,
  last_collected_at TEXT,
  last_status TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS resource_source_records (
  id TEXT,
  source_id TEXT,
  external_id TEXT,
  canonical_url TEXT,
  normalized_slug TEXT,
  name TEXT,
  description TEXT,
  license TEXT,
  content_hash TEXT,
  review_state TEXT,
  source_updated_at TEXT,
  first_seen_at TEXT,
  last_seen_at TEXT,
  stale_at TEXT,
  metadata TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS inbound_integrations (
  id TEXT,
  user_id TEXT,
  provider TEXT,
  display_name TEXT,
  credential_reference TEXT,
  status TEXT,
  metadata TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_inbound_integrations_owner ON inbound_integrations (user_id);

CREATE TABLE IF NOT EXISTS incoming_webhooks (
  id TEXT,
  user_id TEXT,
  name TEXT,
  secret_hash TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_incoming_webhooks_owner ON incoming_webhooks (user_id);

CREATE TABLE IF NOT EXISTS incoming_webhook_deliveries (
  id TEXT,
  webhook_id TEXT,
  user_id TEXT,
  delivery_id TEXT,
  payload TEXT,
  received_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_incoming_webhook_deliveries_owner ON incoming_webhook_deliveries (user_id);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT,
  slug TEXT,
  name TEXT,
  description TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS capability_requests (
  id TEXT,
  user_id TEXT,
  source_run_id TEXT,
  requested_capability TEXT,
  goal TEXT,
  state TEXT,
  specification TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_capability_requests_owner ON capability_requests (user_id);

CREATE TABLE IF NOT EXISTS capability_installations (
  id TEXT,
  user_id TEXT,
  resource_id TEXT,
  environment TEXT,
  state TEXT,
  configuration TEXT,
  correlation_id TEXT,
  installed_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_capability_installations_owner ON capability_installations (user_id);

CREATE TABLE IF NOT EXISTS agent_definitions (
  id TEXT,
  role TEXT,
  supervisor_id TEXT,
  capabilities TEXT,
  execution_policy TEXT,
  enabled INTEGER,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS agent_delegations (
  parent_id TEXT,
  child_id TEXT,
  PRIMARY KEY (parent_id, child_id)
);

CREATE TABLE IF NOT EXISTS agent_connections (
  id TEXT,
  user_id TEXT,
  name TEXT,
  mcp_url TEXT,
  transport TEXT,
  api_key_id TEXT,
  toolkit_id TEXT,
  state TEXT,
  last_checked_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_agent_connections_owner ON agent_connections (user_id);

CREATE TABLE IF NOT EXISTS browser_verification_attempts (
  id TEXT,
  user_id TEXT,
  browser TEXT,
  browser_ref TEXT,
  page_url TEXT,
  challenge_type TEXT,
  site_key TEXT,
  credential_id TEXT,
  task_id INTEGER,
  state TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_browser_verification_attempts_owner ON browser_verification_attempts (user_id);

CREATE TABLE IF NOT EXISTS data_control_settings (
  user_id TEXT,
  capture_activity INTEGER,
  save_helper_memory INTEGER,
  suggest_drafts INTEGER,
  retention_days INTEGER,
  updated_at TEXT,
  PRIMARY KEY (user_id)
);

CREATE INDEX IF NOT EXISTS idx_data_control_settings_owner ON data_control_settings (user_id);

CREATE TABLE IF NOT EXISTS data_control_activity (
  id TEXT,
  user_id TEXT,
  source_kind TEXT,
  source_key TEXT,
  source_id TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_data_control_activity_owner ON data_control_activity (user_id);

CREATE TABLE IF NOT EXISTS data_reuse_drafts (
  id TEXT,
  user_id TEXT,
  source_key TEXT,
  title TEXT,
  content TEXT,
  resource_type TEXT,
  resource_id TEXT,
  created_at TEXT,
  updated_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_data_reuse_drafts_owner ON data_reuse_drafts (user_id);

CREATE TABLE IF NOT EXISTS github_projects (
  repository TEXT,
  name TEXT,
  html_url TEXT,
  archived INTEGER,
  pushed_at TEXT,
  synced_at TEXT,
  PRIMARY KEY (repository)
);

CREATE TABLE IF NOT EXISTS user_roles (
  id TEXT,
  user_id TEXT,
  role TEXT,
  created_at TEXT,
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_owner ON user_roles (user_id);
