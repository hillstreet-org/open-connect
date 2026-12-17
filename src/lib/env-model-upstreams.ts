import { AI_GATEWAY_PROVIDERS } from "./ai-gateway-providers.ts";

type ProviderId = "edgeone" | "modelgo" | "nvidia";

type EnvSource = (name: string) => string | undefined;

const PROVIDER_KEYS: ReadonlyArray<{ provider: ProviderId; variable: string }> = [
  { provider: "edgeone", variable: "MAKERS_MODELS_KEY" },
  { provider: "modelgo", variable: "MODELGO_API_KEY" },
  { provider: "nvidia", variable: "NVIDIA_API_KEY" },
];

/** Resolve configured OpenAI-compatible providers without exposing credentials to clients. */
export function environmentModelUpstreams(read: EnvSource = (name) => process.env[name]) {
  return PROVIDER_KEYS.flatMap(({ provider, variable }) => {
    const key = read(variable)?.trim();
    const config = AI_GATEWAY_PROVIDERS.find((item) => item.id === provider);
    if (!key || !config?.baseUrl.startsWith("https://")) return [];
    return [
      {
        name: provider,
        baseUrl: config.baseUrl.replace(/\/+$/, ""),
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      },
    ];
  });
}
