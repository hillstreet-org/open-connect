/**
 * OpenRouter free-only model policy shared by the public model API and chat route.
 * A model is selectable only when it is the OpenRouter free router or appears in
 * the authenticated account's live, verified zero-priced chat catalog.
 */
const FREE_ROUTER = "openrouter/free";

/** Reject custom proxies so the free-only policy is enforced against OpenRouter itself. */
export function isOfficialOpenRouterBase(baseUrl: string): boolean {
  try {
    const parsed = new URL(baseUrl);
    const path = parsed.pathname.replace(/\\/+$/, "");
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "openrouter.ai" &&
      (path === "" || path === "/api/v1")
    );
  } catch {
    return false;
  }
}

const FREE_ROUTER_ALIASES = new Set([
  "",
  "auto",
  "free",
  "open-auto",
  "free-rotate",
  "open-connect/auto",
  "open-connect/free",
  "open-connect/auto-free",
  "open-connect/open-auto",
  "open-connect/rotate-free",
  "open-connect/free-rotate",
  "open-connect/high",
  "open-connect/deep",
  "open-connect/wide",
  "open-connect/fast",
  "open-connect/cheap",
  "open-connect/balanced",
  "open-connect/coding",
  "open-connect/reasoning",
  "open-connect/vision",
  "high",
  "deep",
  "wide",
  "fast",
  "cheap",
  "balanced",
  "coding",
  "reasoning",
  "vision",
]);

/**
 * Resolve a requested model to an allowed OpenRouter free model.
 * Explicit model IDs must be present in the live verified catalog; a free
 * suffix by itself is not treated as proof of zero pricing.
 */
export function resolveFreeOnlyModel(
  requested: string,
  verifiedFreeModelIds: readonly string[],
): string | null {
  const key = requested.trim().toLowerCase();
  if (FREE_ROUTER_ALIASES.has(key) || key === FREE_ROUTER) return FREE_ROUTER;

  const exact = requested.trim();
  return verifiedFreeModelIds.includes(exact) ? exact : null;
}

export function freeOnlyModelIds(
  managedAliases: readonly string[],
  verifiedFreeModelIds: readonly string[],
): string[] {
  return [...new Set([...managedAliases, FREE_ROUTER, ...verifiedFreeModelIds])].sort();
}
