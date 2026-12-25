export type MarketplaceJsonValue =
  | string
  | number
  | boolean
  | null
  | MarketplaceJsonValue[]
  | { [key: string]: MarketplaceJsonValue };

export type MarketplaceResourceType =
  | "skill"
  | "mcp"
  | "tool"
  | "plugin"
  | "agent"
  | "prompt"
  | "guide"
  | "app"
  | "model"
  | "toolkit"
  | "memory"
  | "knowledge";

export type MarketplaceD1ResourceRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  resource_type: MarketplaceResourceType;
  category_slug: string | null;
  author: string | null;
  version: string | null;
  license: string | null;
  verified: number | boolean;
  featured: number | boolean;
  supported_clients: string | string[] | null;
  package_path: string | null;
  package_filename: string | null;
  package_size: number | null;
  installation_type: string | null;
  installation_config: string | Record<string, unknown> | null;
  source_url: string | null;
  source: string | null;
  owner_id: string | null;
};

function parseJson<T>(value: string | T | null, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export type MarketplaceResource = Omit<
  MarketplaceD1ResourceRow,
  "verified" | "featured" | "supported_clients" | "installation_config"
> & {
  verified: boolean;
  featured: boolean;
  supported_clients: string[];
  installation_config: { [key: string]: MarketplaceJsonValue };
};

export function normalizeMarketplaceD1Resource(row: MarketplaceD1ResourceRow): MarketplaceResource {
  return {
    ...row,
    verified: row.verified === true || row.verified === 1,
    featured: row.featured === true || row.featured === 1,
    supported_clients: parseJson<string[]>(row.supported_clients, []),
    installation_config: parseJson<{ [key: string]: MarketplaceJsonValue }>(
      row.installation_config as string | { [key: string]: MarketplaceJsonValue } | null,
      {},
    ),
  };
}
