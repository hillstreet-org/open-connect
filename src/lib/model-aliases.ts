/**
 * Client-safe model aliases for the Open-Connect free-only gateway.
 * Every managed alias resolves to OpenRouter's free router; explicit model IDs
 * are admitted only after the live catalog confirms zero pricing.
 */
export const MODEL_ALIASES: Record<string, string> = {
  auto: "openrouter/free",
  free: "openrouter/free",
  "open-auto": "openrouter/free",
  "open-connect/auto": "openrouter/free",
  "open-connect/free": "openrouter/free",
  "open-connect/auto-free": "openrouter/free",
  "open-connect/open-auto": "openrouter/free",
  "open-connect/high": "openrouter/free",
  "open-connect/deep": "openrouter/free",
  "open-connect/wide": "openrouter/free",
  "open-connect/fast": "openrouter/free",
  "open-connect/cheap": "openrouter/free",
  "open-connect/balanced": "openrouter/free",
  "open-connect/coding": "openrouter/free",
  "open-connect/reasoning": "openrouter/free",
  "open-connect/vision": "openrouter/free",
  high: "openrouter/free",
  deep: "openrouter/free",
  wide: "openrouter/free",
  fast: "openrouter/free",
  cheap: "openrouter/free",
  balanced: "openrouter/free",
  coding: "openrouter/free",
  reasoning: "openrouter/free",
  vision: "openrouter/free",
};

/** Legacy rotation names remain compatible but resolve to the free router. */
export const SPECIAL_ALIASES: Record<string, string> = {
  "open-connect/rotate-free": "openrouter/free",
  "open-connect/free-rotate": "openrouter/free",
  "free-rotate": "openrouter/free",
};

/** The OpenRouter free router discovers and selects the live free model pool. */
export const FREE_MODEL_POOL: string[] = ["openrouter/free"];

export const MANAGED_MODEL_IDS: string[] = Array.from(
  new Set([
    ...Object.keys(MODEL_ALIASES),
    ...Object.values(MODEL_ALIASES),
    ...Object.keys(SPECIAL_ALIASES),
    ...Object.values(SPECIAL_ALIASES),
    ...FREE_MODEL_POOL,
  ]),
);

/** Resolve an alias to its free-only target. */
export function aliasTarget(alias: string): string {
  return MODEL_ALIASES[alias] ?? SPECIAL_ALIASES[alias] ?? alias;
}

/** Public aliases exposed through /.well-known/ai-gateway and /llms.txt. */
export const AI_GATEWAY_ALIASES: string[] = Array.from(
  new Set([...Object.keys(MODEL_ALIASES), ...Object.keys(SPECIAL_ALIASES)]),
);

export type AliasGroup = {
  tier: string;
  items: Array<{ alias: string; body: string }>;
};

/** Organized free-only aliases rendered on the AI Gateway page. */
export const ALIAS_GROUPS: AliasGroup[] = [
  {
    tier: "OpenRouter · free router",
    items: [
      { alias: "open-connect/auto", body: "Default · automatic free-model selection" },
      { alias: "open-connect/free", body: "Free-only model routing" },
      { alias: "open-connect/auto-free", body: "Automatic free-model routing" },
      { alias: "open-connect/open-auto", body: "Task-aware selection from free models" },
      { alias: "auto", body: "Short alias for the free router" },
      { alias: "free", body: "Short alias for the free router" },
      { alias: "open-auto", body: "Short alias for the free router" },
    ],
  },
  {
    tier: "Task aliases · free models only",
    items: [
      { alias: "open-connect/high", body: "Free-model quality selection" },
      { alias: "open-connect/deep", body: "Free-model reasoning selection" },
      { alias: "open-connect/wide", body: "Free-model selection" },
      { alias: "open-connect/fast", body: "Free-model speed selection" },
      { alias: "open-connect/cheap", body: "Zero-cost model selection" },
      { alias: "open-connect/balanced", body: "Free-model balanced selection" },
      { alias: "open-connect/coding", body: "Free coding-model selection" },
      { alias: "open-connect/reasoning", body: "Free reasoning-model selection" },
      { alias: "open-connect/vision", body: "Free vision-capable model selection" },
      { alias: "high", body: "Short alias for free-model selection" },
      { alias: "deep", body: "Short alias for free-model selection" },
      { alias: "wide", body: "Short alias for free-model selection" },
      { alias: "fast", body: "Short alias for free-model selection" },
      { alias: "cheap", body: "Short alias for free-model selection" },
      { alias: "balanced", body: "Short alias for free-model selection" },
      { alias: "coding", body: "Short alias for free coding-model selection" },
      { alias: "reasoning", body: "Short alias for free reasoning-model selection" },
      { alias: "vision", body: "Short alias for free vision-model selection" },
    ],
  },
  {
    tier: "Free-router compatibility aliases",
    items: [
      { alias: "open-connect/rotate-free", body: "Compatibility alias · OpenRouter free router" },
      { alias: "open-connect/free-rotate", body: "Compatibility alias · OpenRouter free router" },
      { alias: "free-rotate", body: "Compatibility alias · OpenRouter free router" },
    ],
  },
];
