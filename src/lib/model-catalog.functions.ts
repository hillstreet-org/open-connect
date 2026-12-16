import { createServerFn } from "@tanstack/react-start";
import { requireClerkAuth } from "@/integrations/clerk/auth-middleware";
import { fetchFreeModelCatalog } from "@/lib/model-catalog";
import { isOfficialOpenRouterBase } from "@/lib/free-only-gateway";

export const listFreeModels = createServerFn({ method: "GET" })
  .middleware([requireClerkAuth])
  .handler(async ({ context }) => {
    const { resolveUserUpstreams } = await import("@/lib/gateway.server");
    const upstreams = (await resolveUserUpstreams(context.userId)).filter(
      (upstream) => upstream.name === "openrouter" && isOfficialOpenRouterBase(upstream.baseUrl),
    );
    const freeModels = await fetchFreeModelCatalog(upstreams);
    return {
      defaultModel: "open-connect/auto",
      autoDescription:
        "Uses only OpenRouter chat models whose live catalog reports zero input, output, and additional pricing. Paid model IDs and paid fallbacks are blocked.",
      providers: upstreams.map((upstream) => upstream.name),
      models: freeModels,
      allModels: freeModels.map((model) => ({
        id: model.id,
        owner: model.provider,
        free: true,
      })),
      policy: {
        freeOnly: true,
        paidFallback: false,
        catalogSource: "OpenRouter live /models endpoint",
      },
    };
  });
