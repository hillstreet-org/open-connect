-- Add the five requested upstream projects to the visible metadata-only marketplace.
-- These rows are deliberately unverified, non-executable, and review-required.
-- Existing rows are never overwritten so later human review decisions are preserved.

insert into public.categories (slug, name, description) values
  ('developer', 'Developer Tools', 'Agent frameworks, SDKs, model gateways, and development integrations'),
  ('connections', 'Connections', 'External applications, service integrations, and connectors')
on conflict (slug) do nothing;

insert into public.resources (
  slug, name, description, resource_type, category_slug, author, source,
  version, license, installation_type, installation_config, supported_clients,
  verified, featured, published
) values
(
  'open-nowaikit-servicenow-mcp',
  'NowAIKit ServiceNow MCP',
  'External ServiceNow MCP connector candidate; upstream source license is not declared.',
  'mcp', 'connections', 'aartiq', 'curated-registry',
  'metadata', null, 'metadata',
  '{"canonical_url":"https://github.com/aartiq/servicenow-mcp","review_state":"review_required","risk":"high","executable":false,"adoption_mode":"external_mcp_connector","license_status":"NOASSERTION","review_reason":"Confirm source license, hosted endpoint terms, per-user authentication, ServiceNow role scopes, write approvals, and audit behavior."}'::jsonb,
  array['Open-Connect'], false, false, true
),
(
  'open-freellmapi',
  'FreeLLMAPI',
  'Self-hosted OpenAI-compatible model router; upstream describes its intended scope as personal experimentation.',
  'toolkit', 'developer', 'Tashfeen Ahmed', 'curated-registry',
  'metadata', 'MIT', 'metadata',
  '{"canonical_url":"https://github.com/tashfeenahmed/freellmapi","review_state":"review_required","risk":"high","executable":false,"adoption_mode":"optional_external_model_gateway","usage_scope_note":"Upstream README states personal experimentation only.","review_reason":"Review provider terms, free-tier quotas, encrypted key handling, data egress, and production-use restrictions."}'::jsonb,
  array['Open-Connect'], false, false, true
),
(
  'open-raven-agent-runtime',
  'Raven Agent Runtime',
  'External Python multi-agent runtime and harness; not embedded in the Open Connect process.',
  'agent', 'developer', 'EverMind AI', 'curated-registry',
  'metadata', 'Apache-2.0', 'metadata',
  '{"canonical_url":"https://github.com/EverMind-AI/Raven","review_state":"review_required","risk":"critical","executable":false,"adoption_mode":"isolated_external_agent_runtime","runtime_requirement":"Python >=3.12","review_reason":"Review dependencies, sandboxing, filesystem and network access, credential isolation, and human approval controls."}'::jsonb,
  array['Open-Connect'], false, false, true
),
(
  'open-google-adk-go',
  'Google Agent Development Kit for Go',
  'External Go SDK for building code-first agents; not an Open Connect runtime dependency.',
  'toolkit', 'developer', 'Google', 'curated-registry',
  'metadata', 'Apache-2.0', 'metadata',
  '{"canonical_url":"https://github.com/google/adk-go","review_state":"review_required","risk":"high","executable":false,"adoption_mode":"external_agent_sdk","runtime_requirement":"Go >=1.26.12","review_reason":"Review dependency licenses, provider credentials, data egress, and deployment compatibility."}'::jsonb,
  array['Open-Connect'], false, false, true
),
(
  'open-google-adk-python',
  'Google Agent Development Kit for Python',
  'External Python SDK for building code-first agents; not an Open Connect runtime dependency.',
  'toolkit', 'developer', 'Google', 'curated-registry',
  'metadata', 'Apache-2.0', 'metadata',
  '{"canonical_url":"https://github.com/google/adk-python","review_state":"review_required","risk":"high","executable":false,"adoption_mode":"external_agent_sdk","runtime_requirement":"Python >=3.11","review_reason":"Review dependency licenses, provider credentials, data egress, and deployment compatibility."}'::jsonb,
  array['Open-Connect'], false, false, true
)
on conflict (slug) do nothing;
