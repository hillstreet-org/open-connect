-- Add the REA reverse-engineering Skill as a metadata-only marketplace resource.
-- The upstream CLI, MCP server, and analysis-provider code are not bundled.
-- Security review is still required before the resource can be marked verified.

insert into public.resources (
  slug, name, description, resource_type, category_slug, author, source,
  source_url, repository_url, version, license, installation_type, installation_config,
  supported_clients, verified, featured, published
) values (
  'open-rea-reverse-engineer-anything',
  'reverse-engineer-anything',
  'Use REA concepts and evidence-led workflows to inspect software artifacts you own or are explicitly authorized to examine. Distinguish static inspection from runtime interaction, preserve provenance, and state limitations.',
  'skill',
  'developer',
  'REA: Reverse Engineer Anything',
  'vendored-upstream',
  'https://github.com/morluto/rea',
  'https://github.com/morluto/rea',
  '1.0.0+3867aee7',
  'MIT',
  'skill-source',
  '{"vendored_path":"skills/vendor/rea/reverse-engineer-anything","upstream_repo":"https://github.com/morluto/rea","requested":"https://github.com/morluto/rea","review_state":"vendored_review_required","executable":false,"ingestion_mode":"vendored_source","license_declared":null,"content_hash":"3867aee773d9cde1e4d3a840d05b87dd9301c06c86e8a7f19e359a97651a9ac5","upstream_commit":"b53739b2b7e7a66a0862926db99c1d7838aa9b96","upstream_ref":"main"}'::jsonb,
  array['ChatGPT','Claude','Codex','Open-Connect'],
  false,
  false,
  true
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  resource_type = excluded.resource_type,
  category_slug = excluded.category_slug,
  author = excluded.author,
  source = excluded.source,
  source_url = excluded.source_url,
  repository_url = excluded.repository_url,
  version = excluded.version,
  license = excluded.license,
  installation_type = excluded.installation_type,
  installation_config = excluded.installation_config,
  supported_clients = excluded.supported_clients,
  verified = false,
  featured = false,
  published = true,
  updated_at = now();
