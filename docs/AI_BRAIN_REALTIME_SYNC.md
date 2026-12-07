# AI brain realtime sync

The control-plane image is published as `hillstreet/open-connect` for `linux/amd64` and `linux/arm64`.

## Realtime rebuild trigger

GitHub Actions listens for `repository_dispatch` events of type `supabase-sync` or `ai-brain-sync`:

```bash
curl -X POST \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer ${GITHUB_TOKEN}" \
  https://api.github.com/repos/hillstreet-ph/open-connect/dispatches \
  -d '{"event_type":"ai-brain-sync"}'
```

A Supabase Edge Function or database webhook can call this endpoint when schema or important data changes. Store `GITHUB_TOKEN` in Supabase Vault or Edge Function secrets; never commit it.

## Local macOS / desktop runtime

```bash
cp .env.example .env
docker compose -f deploy/docker-compose.ai-brain.yml up -d
```

Docker will select the matching architecture automatically for Apple Silicon and Intel desktops.