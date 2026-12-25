-- Cloudflare D1 catalog migration for the five requested agent ecosystem candidates.
-- Metadata-only: published for catalog visibility, never verified or executable.
-- NOT EXISTS guards preserve existing records and human review decisions.

-- Ensure referenced categories exist on a fresh D1 database.
INSERT INTO categories (id, slug, name, description, created_at)
SELECT 'a2000000-0000-4000-8000-000000000001', 'connections', 'Connections',
       'External applications, service integrations, and connectors', CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'connections');

INSERT INTO categories (id, slug, name, description, created_at)
SELECT 'a2000000-0000-4000-8000-000000000002', 'ai', 'AI',
       'AI agents, runtimes, and model tooling', CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'ai');

INSERT INTO categories (id, slug, name, description, created_at)
SELECT 'a2000000-0000-4000-8000-000000000003', 'developer', 'Developer Tools',
       'Agent frameworks, SDKs, and development integrations', CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'developer');

INSERT INTO resources (
  id, slug, name, description, resource_type, category_slug, author, source,
  source_url, repository_url, version, license, installation_type,
  installation_config, supported_clients, verified, featured, published,
  created_at, updated_at, owner_id
)
SELECT
  'a1000000-0000-4000-8000-000000000001',
  'open-nowaikit-servicenow-mcp',
  'NowAIKit ServiceNow MCP',
  'External ServiceNow MCP connector candidate; upstream source license is not declared.',
  'mcp', 'connections', 'aartiq', 'curated-registry',
  'https://github.com/aartiq/servicenow-mcp', 'https://github.com/aartiq/servicenow-mcp',
  'metadata', NULL, 'metadata',
  '{"canonical_url":"https://github.com/aartiq/servicenow-mcp","review_state":"review_required","risk":"high","executable":false,"auto_install":false,"license_status":"NOASSERTION","reason":"Confirm source license, endpoint terms, per-user authentication, ServiceNow role scopes, write approvals, and audit behavior."}',
  '["Open-Connect"]', 0, 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE slug = 'open-nowaikit-servicenow-mcp');

INSERT INTO resources (
  id, slug, name, description, resource_type, category_slug, author, source,
  source_url, repository_url, version, license, installation_type,
  installation_config, supported_clients, verified, featured, published,
  created_at, updated_at, owner_id
)
SELECT
  'a1000000-0000-4000-8000-000000000002',
  'open-freellmapi',
  'FreeLLMAPI',
  'Self-hosted OpenAI-compatible model router; upstream describes its intended scope as personal experimentation.',
  'toolkit', 'ai', 'tashfeenahmed', 'curated-registry',
  'https://github.com/tashfeenahmed/freellmapi', 'https://github.com/tashfeenahmed/freellmapi',
  'metadata', 'MIT', 'metadata',
  '{"canonical_url":"https://github.com/tashfeenahmed/freellmapi","review_state":"review_required","risk":"high","executable":false,"auto_install":false,"usage_scope_note":"Upstream README states personal experimentation only.","reason":"Review provider terms, quotas, encrypted key handling, data egress, and production-use restrictions."}',
  '["Open-Connect"]', 0, 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE slug = 'open-freellmapi');

INSERT INTO resources (
  id, slug, name, description, resource_type, category_slug, author, source,
  source_url, repository_url, version, license, installation_type,
  installation_config, supported_clients, verified, featured, published,
  created_at, updated_at, owner_id
)
SELECT
  'a1000000-0000-4000-8000-000000000003',
  'open-raven-agent-runtime',
  'Raven Agent Runtime',
  'External Python multi-agent runtime and harness; not embedded in the Open Connect process.',
  'agent', 'ai', 'EverMind-AI', 'curated-registry',
  'https://github.com/EverMind-AI/Raven', 'https://github.com/EverMind-AI/Raven',
  'metadata', 'Apache-2.0', 'metadata',
  '{"canonical_url":"https://github.com/EverMind-AI/Raven","review_state":"review_required","risk":"critical","executable":false,"auto_install":false,"adoption_mode":"isolated_external_agent_runtime","runtime_requirement":"Python >=3.12","reason":"Review dependencies, sandboxing, filesystem and network access, credential isolation, and human approval controls."}',
  '["Open-Connect"]', 0, 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE slug = 'open-raven-agent-runtime');

INSERT INTO resources (
  id, slug, name, description, resource_type, category_slug, author, source,
  source_url, repository_url, version, license, installation_type,
  installation_config, supported_clients, verified, featured, published,
  created_at, updated_at, owner_id
)
SELECT
  'a1000000-0000-4000-8000-000000000004',
  'open-google-adk-go',
  'Google Agent Development Kit for Go',
  'External Go SDK for building code-first agents; not an Open Connect runtime dependency.',
  'toolkit', 'developer', 'Google', 'curated-registry',
  'https://github.com/google/adk-go', 'https://github.com/google/adk-go',
  'metadata', 'Apache-2.0', 'metadata',
  '{"canonical_url":"https://github.com/google/adk-go","review_state":"review_required","risk":"high","executable":false,"auto_install":false,"adoption_mode":"external_agent_sdk","runtime_requirement":"Go >=1.26.12","reason":"Review dependency licenses, provider credentials, data egress, and deployment compatibility."}',
  '["Open-Connect"]', 0, 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE slug = 'open-google-adk-go');

INSERT INTO resources (
  id, slug, name, description, resource_type, category_slug, author, source,
  source_url, repository_url, version, license, installation_type,
  installation_config, supported_clients, verified, featured, published,
  created_at, updated_at, owner_id
)
SELECT
  'a1000000-0000-4000-8000-000000000005',
  'open-google-adk-python',
  'Google Agent Development Kit for Python',
  'External Python SDK for building code-first agents; not an Open Connect runtime dependency.',
  'toolkit', 'developer', 'Google', 'curated-registry',
  'https://github.com/google/adk-python', 'https://github.com/google/adk-python',
  'metadata', 'Apache-2.0', 'metadata',
  '{"canonical_url":"https://github.com/google/adk-python","review_state":"review_required","risk":"high","executable":false,"auto_install":false,"adoption_mode":"external_agent_sdk","runtime_requirement":"Python >=3.11","reason":"Review dependency licenses, provider credentials, data egress, and deployment compatibility."}',
  '["Open-Connect"]', 0, 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE slug = 'open-google-adk-python');
