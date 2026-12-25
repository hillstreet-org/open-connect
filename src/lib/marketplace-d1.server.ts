import { createServerFn } from "@tanstack/react-start";
import { getRuntimeBinding } from "./runtime-env.server";
import {
  normalizeMarketplaceD1Resource,
  type MarketplaceD1ResourceRow,
} from "./marketplace-d1";

type D1Statement = {
  all<T>(): Promise<{ results: T[] }>;
};
type D1Database = { prepare(query: string): D1Statement };

export const listCloudflareMarketplaceResources = createServerFn({ method: "GET" }).handler(
  async () => {
    const db = getRuntimeBinding("OPEN_CONNECT_CONTROL_DB") as D1Database | undefined;
    if (!db) return [];
    const { results } = await db
      .prepare(
        `SELECT id, slug, name, description, resource_type, category_slug, author, version,
                license, verified, featured, supported_clients, package_path, package_filename,
                package_size, installation_type, installation_config, source_url, source, owner_id
         FROM resources
         WHERE published = 1 AND source = 'curated-registry'
         ORDER BY featured DESC, name ASC`,
      )
      .all<MarketplaceD1ResourceRow>();
    return results.map(normalizeMarketplaceD1Resource);
  },
);
