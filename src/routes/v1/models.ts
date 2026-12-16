import { createFileRoute } from "@tanstack/react-router";
import {
  authenticateKey,
  gatewayError,
  hasScope,
  json,
  logGatewayRequest,
  MANAGED_MODEL_IDS,
  resolveAutoFreeRoutes,
  resolveUserUpstreams,
} from "@/lib/gateway.server";
import { freeOnlyModelIds, isOfficialOpenRouterBase } from "@/lib/free-only-gateway";

export const Route = createFileRoute("/v1/models")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const key = await authenticateKey(request);
        if (!key) {
          return gatewayError("Missing or invalid Open-Connect key.", 401, "invalid_api_key");
        }
        if (!hasScope(key, "models:read") && !hasScope(key, "models:invoke")) {
          return gatewayError("Key is missing the models:read scope.", 403, "insufficient_scope");
        }

        const configured = (await resolveUserUpstreams(key.userId)).filter(
          (upstream) =>
            upstream.name === "openrouter" && isOfficialOpenRouterBase(upstream.baseUrl),
        );
        if (configured.length === 0) {
          return gatewayError(
            "Connect an OpenRouter account or configure the server-side OpenRouter key.",
            503,
            "upstream_unavailable",
          );
        }

        const freeRoutes = await resolveAutoFreeRoutes(configured);
        const ids = freeOnlyModelIds(
          MANAGED_MODEL_IDS,
          freeRoutes.map((route) => route.model),
        );
        const payload = {
          object: "list",
          data: ids.map((id) => ({
            id,
            object: "model",
            owned_by:
              id.startsWith("open-connect/") || !id.includes("/")
                ? "open-connect"
                : id.split("/")[0],
          })),
          upstreams: ["openrouter"],
          providers: ["openrouter"],
          count: ids.length,
          policy: {
            free_only: true,
            paid_fallback: false,
            pricing_verified_from_live_catalog: true,
          },
        };

        await logGatewayRequest({
          key,
          endpoint: "/v1/models",
          statusCode: 200,
          upstream: "openrouter",
        });

        return json(payload, 200);
      },
    },
  },
});
