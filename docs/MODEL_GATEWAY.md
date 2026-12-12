# Open-Connect AI Gateway — OpenRouter Free Only

Production base URL: `https://open-connect.site/v1`

The public gateway is an OpenAI-compatible proxy hosted by the existing Open-Connect Cloudflare Pages application. It uses OpenRouter as its only model upstream.

## Authentication

- Create an Open-Connect model key in the authenticated AI Gateway page.
- Send it as `Authorization: Bearer sk-oc-...`.
- Required scopes: `models:read` for the model catalog and `models:invoke` for chat completions.
- The OpenRouter provider key remains server-side in the protected OpenRouter connection or Cloudflare Pages secret. Never place it in a browser bundle, Vite variable, client config, or agent config.

## Free-only policy

- Default model: `open-connect/auto`.
- OpenRouter auto model: `openrouter/free`.
- `GET /v1/models` exposes managed free aliases and live OpenRouter chat models whose prompt, completion, and every additional reported price are zero.
- Non-chat specialist models (embeddings, reranking, transcription, and speech generation) are not advertised as chat-completion models.
- Explicit model IDs are accepted only when they appear in the authenticated OpenRouter account's live verified zero-price chat catalog.
- Paid model IDs are rejected with HTTP 403 and code `paid_model_blocked`.
- Paid fallbacks, subscription fallbacks, LiteLLM fallback, Cloudflare Workers AI fallback, and other provider fallbacks are disabled on the public model gateway.
- If no OpenRouter account or server-side OpenRouter key is available, the gateway returns HTTP 503. It does not silently switch to another provider.
- OpenRouter free availability and rate limits are controlled by OpenRouter and can change. If free routes are unavailable or rate-limited, the gateway returns an error rather than incurring paid usage.

## Endpoints

### List models

```sh
curl -sS https://open-connect.site/v1/models \
  -H "Authorization: Bearer sk-oc-YOUR_KEY"
```

### Chat completion

```sh
curl -sS https://open-connect.site/v1/chat/completions \
  -H "Authorization: Bearer sk-oc-YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "open-connect/auto",
    "messages": [{"role": "user", "content": "Reply with OK."}]
  }'
```

## Managed aliases

All managed aliases resolve to `openrouter/free`:

- `open-connect/auto`
- `open-connect/free`
- `open-connect/auto-free`
- `open-connect/open-auto`
- `open-connect/rotate-free`
- `open-connect/coding`
- `open-connect/reasoning`
- `open-connect/vision`
- `open-connect/fast`
- `open-connect/balanced`

Legacy aliases are retained only when they resolve to the same free router. They do not pin paid provider models.

## Configuration

Use one of these protected server-side options:

- `OPENROUTER_API_KEY` — preferred OpenRouter API key.
- `OPENROUTER_BASE_URL` — optional override; default is `https://openrouter.ai/api/v1`.

Personal OpenRouter credentials can be connected in the authenticated AI Gateway page. The public model gateway deliberately ignores other connected providers. Do not set `LITELLM_BASE_URL` or `LITELLM_MASTER_KEY` as a paid or alternate fallback for this free-only gateway.

## Operational verification

- Confirm `https://open-connect.site` loads.
- Confirm authenticated `GET /v1/models` lists only managed aliases and live verified free chat models.
- Confirm a known free model and `open-connect/auto` can complete a chat request.
- Confirm a paid model ID is rejected with HTTP 403.
- Confirm no OpenRouter key appears in browser bundles, responses, or logs.
- Confirm rate-limit and unavailable-free-model errors do not trigger a paid or alternate-provider fallback.
