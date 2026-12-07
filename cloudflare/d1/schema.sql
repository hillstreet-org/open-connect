-- Open-Connect D1 schema (generated from src/integrations/supabase/types.ts Row types).

-- Tables actually queried by the app today; data migration proceeds table-by-table.

-- Clerk `user.id` (TEXT) is the identity key going forward.

CREATE TABLE IF NOT EXISTS "toolkit_items" (
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "position" REAL NOT NULL,
  "resource_id" TEXT NOT NULL,
  "toolkit_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "app_connections" (
  "created_at" TEXT NOT NULL,
  "credential_reference" TEXT,
  "display_name" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "last_used_at" TEXT,
  "metadata" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "provider_account_id" TEXT,
  "scopes" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "toolkits" (
  "created_at" TEXT NOT NULL,
  "description" TEXT,
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "published" INTEGER NOT NULL,
  "slug" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "projects" (
  "created_at" TEXT NOT NULL,
  "created_by" TEXT NOT NULL,
  "description" TEXT,
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "workspace_id" TEXT
);

CREATE TABLE IF NOT EXISTS "profiles" (
  "avatar_url" TEXT,
  "created_at" TEXT NOT NULL,
  "display_name" TEXT,
  "id" TEXT PRIMARY KEY,
  "updated_at" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "memory_records" (
  "agent_id" TEXT,
  "content" TEXT NOT NULL,
  "created_at" TEXT NOT NULL,
  "expires_at" TEXT,
  "id" TEXT PRIMARY KEY,
  "importance" REAL NOT NULL,
  "memory_type" TEXT NOT NULL,
  "metadata" TEXT NOT NULL,
  "pinned" INTEGER NOT NULL,
  "project_id" TEXT,
  "session_id" TEXT,
  "tags" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "user_roles" (
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "role" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "project_resources" (
  "added_by" TEXT NOT NULL,
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "notes" TEXT,
  "project_id" TEXT NOT NULL,
  "resource_id" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "environments" (
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "is_default" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "project_id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "project_members" (
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "project_id" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "organization_members" (
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "organization_id" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "organization_invitations" (
  "created_at" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "expires_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "invited_by" TEXT NOT NULL,
  "invited_user_id" TEXT,
  "organization_id" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "organization_group_members" (
  "added_by" TEXT NOT NULL,
  "created_at" TEXT NOT NULL,
  "group_id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "knowledge_items" (
  "content" TEXT NOT NULL,
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "metadata" TEXT NOT NULL,
  "mime_type" TEXT,
  "project_id" TEXT,
  "search_vector" TEXT NOT NULL,
  "source_type" TEXT NOT NULL,
  "source_url" TEXT,
  "status" TEXT NOT NULL,
  "tags" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "api_keys" (
  "access_profile" TEXT NOT NULL,
  "created_at" TEXT NOT NULL,
  "expires_at" TEXT,
  "id" TEXT PRIMARY KEY,
  "key_hash" TEXT NOT NULL,
  "key_prefix" TEXT NOT NULL,
  "last_used_at" TEXT,
  "name" TEXT NOT NULL,
  "oauth_resource" TEXT,
  "organization_id" TEXT,
  "project_id" TEXT,
  "revoked_at" TEXT,
  "scopes" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "workspace_id" TEXT
);

CREATE TABLE IF NOT EXISTS "agent_connections" (
  "api_key_id" TEXT,
  "created_at" TEXT NOT NULL,
  "id" TEXT PRIMARY KEY,
  "last_checked_at" TEXT,
  "mcp_url" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "toolkit_id" TEXT,
  "transport" TEXT NOT NULL,
  "updated_at" TEXT NOT NULL,
  "user_id" TEXT NOT NULL
);
