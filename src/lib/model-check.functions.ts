import { createServerFn } from "@tanstack/react-start";
import { requireClerkAuth } from "@/integrations/clerk/auth-middleware";
import { isOfficialOpenRouterBase } from "@/lib/free-only-gateway";

export const testFreeModel = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .handler(async ({ context }) => {
    const { resolveAutoFreeRoutes, resolveUserUpstreams } = await import("@/lib/gateway.server");
    const openRouterUpstreams = (await resolveUserUpstreams(context.userId)).filter(
      (upstream) => upstream.name === "openrouter" && isOfficialOpenRouterBase(upstream.baseUrl),
    );
    const routes = await resolveAutoFreeRoutes(openRouterUpstreams);
    if (!routes.length)
      throw new Error(
        "Connect OpenRouter or configure the server-side OpenRouter key before testing.",
      );
    let lastStatus = 0;
    const deadline = Date.now() + 30_000;
    for (const route of routes) {
      if (Date.now() >= deadline) break;
      const { upstream, model } = route;
      let response: Response;
      try {
        response = await fetch(upstream.baseUrl + "/chat/completions", {
          method: "POST",
          redirect: "manual",
          signal: AbortSignal.timeout(Math.max(1, Math.min(12_000, deadline - Date.now()))),
          headers: upstream.headers,
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: "Reply with OK." }],
            max_tokens: 1024,
          }),
        });
      } catch {
        continue;
      }
      if (!response.ok) {
        lastStatus = response.status;
        continue;
      }
      const data = (await response.json().catch(() => null)) as {
        model?: string;
        choices?: { message?: { content?: string } }[];
      } | null;
      if (!data?.choices?.[0]?.message?.content) continue;
      return {
        ok: true,
        model: data.model ?? model,
        checkedAt: new Date().toISOString(),
      };
    }
    throw new Error(
      `Free model test failed after trying connected routes${lastStatus ? ` (last HTTP ${lastStatus})` : ""}. Check provider keys, quotas, and free model availability.`,
    );
  });
