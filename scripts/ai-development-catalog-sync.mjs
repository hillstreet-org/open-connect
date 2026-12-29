#!/usr/bin/env node
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  canonicalizeUrl,
  hasSuspiciousMetadata,
  isAllowedCatalogUrl,
  normalizeOpenSlug,
  registryFingerprint,
} from "../src/lib/registry-normalize.ts";

export const UPSTREAM_SOURCE_SPECS = Object.freeze({
  "aas-core": Object.freeze({
    marketplaceSourceId: "aas-core-agentic-skills",
    repositoryUrl: "https://github.com/sickn33/agentic-awesome-skills",
    repositoryFullName: "sickn33/agentic-awesome-skills",
    searchUrl:
      "https://api.github.com/search/repositories?q=agentic-awesome-skills+in%3Aname+user%3Asickn33",
  }),
  "awesome-ai-driven-development": Object.freeze({
    marketplaceSourceId: "awesome-ai-driven-development",
    repositoryUrl: "https://github.com/eltociear/awesome-AI-driven-development",
    repositoryFullName: "eltociear/awesome-AI-driven-development",
    searchUrl:
      "https://api.github.com/search/repositories?q=awesome-AI-driven-development+in%3Aname+user%3Aeltociear",
  }),
});

export function buildCatalogCandidate(source, item, pin, allowedHosts) {
  if (!isAllowedCatalogUrl(String(item.html_url || ""), allowedHosts)) {
    throw new Error(`disallowed upstream repository URL for ${source.id}`);
  }
  const description = item.description ? String(item.description).slice(0, 500) : null;
  const license =
    item.license?.spdx_id && item.license.spdx_id !== "NOASSERTION" ? item.license.spdx_id : null;
  const suspicious = hasSuspiciousMetadata(`${item.name || ""}\n${description || ""}`);
  const candidate = {
    sourceId: source.id,
    externalId: String(item.id),
    name: String(item.name || item.full_name),
    canonicalUrl: canonicalizeUrl(String(item.html_url)),
    description,
    license,
    updatedAt: item.updated_at || null,
    trust: source.trust,
    categories: [...new Set([...(source.categories || []), ...(item.topics || [])])].slice(0, 12),
    slug: normalizeOpenSlug(item.full_name || item.name),
    fingerprint: "",
    reviewState: suspicious
      ? "quarantined_metadata"
      : license
        ? "pending_security_review"
        : "pending_license_review",
    metadata: {
      full_name: item.full_name,
      stars: item.stargazers_count,
      topics: item.topics || [],
      default_branch: item.default_branch,
      archived: Boolean(item.archived),
      fork: Boolean(item.fork),
      owner: item.owner?.login || null,
      resource_type: "repository",
      catalog_url: pin.documentation || source.catalog_url || pin.repository,
      pinned_ref: pin.ref,
      pinned_commit: pin.commit,
      pinned_version: pin.version || null,
      license_scope: pin.license?.scope_note || null,
      ingestion_mode: "metadata_only",
    },
  };
  candidate.fingerprint = registryFingerprint(candidate);
  return candidate;
}

export function mergeCatalogCandidates(existing, incoming) {
  if (!Array.isArray(existing) || !Array.isArray(incoming)) {
    throw new TypeError("existing and incoming candidates must be arrays");
  }
  const byIdentity = new Map();
  for (const candidate of existing) {
    if (!candidate?.sourceId || !candidate?.externalId) {
      throw new Error("existing catalog candidate is missing source identity");
    }
    byIdentity.set(`${candidate.sourceId}\0${candidate.externalId}`, { ...candidate });
  }
  for (const candidate of incoming) {
    if (!candidate?.sourceId || !candidate?.externalId) {
      throw new Error("incoming catalog candidate is missing source identity");
    }
    byIdentity.set(`${candidate.sourceId}\0${candidate.externalId}`, { ...candidate });
  }

  const seenUrls = new Set();
  const seenSlugs = new Set();
  const seenFingerprints = new Set();
  const merged = [];
  for (const candidate of byIdentity.values()) {
    const canonicalKey = canonicalizeUrl(candidate.canonicalUrl);
    if (seenUrls.has(canonicalKey)) continue;
    seenUrls.add(canonicalKey);

    let slug = candidate.slug || normalizeOpenSlug(candidate.name || canonicalKey);
    let fingerprint = candidate.fingerprint || registryFingerprint(candidate);
    if (seenSlugs.has(slug)) {
      const suffix = createHash("sha256").update(canonicalKey).digest("hex").slice(0, 8);
      slug = `${slug}-${suffix}`;
      fingerprint = registryFingerprint({ ...candidate, slug });
    }
    if (seenFingerprints.has(fingerprint)) {
      const suffix = createHash("sha256")
        .update(`${candidate.sourceId}\0${candidate.externalId}\0${canonicalKey}`)
        .digest("hex")
        .slice(0, 8);
      slug = `${slug}-${suffix}`;
      fingerprint = registryFingerprint({ ...candidate, slug });
    }
    if (seenSlugs.has(slug) || seenFingerprints.has(fingerprint)) {
      throw new Error(`unable to create unique marketplace identity for ${canonicalKey}`);
    }
    seenSlugs.add(slug);
    seenFingerprints.add(fingerprint);
    merged.push({ ...candidate, slug, fingerprint });
  }
  return merged;
}

export async function collectAiDevelopmentCandidates({
  aiCatalog,
  marketplaceRegistry,
  fetchImpl = fetch,
  token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN,
}) {
  if (!token) throw new Error("AI development catalog sync requires GITHUB_TOKEN or GH_TOKEN");
  if (!Array.isArray(aiCatalog?.sources) || aiCatalog.sources.length < 2) {
    throw new Error("AI development catalog must define its pinned upstream sources");
  }
  const results = [];
  for (const pin of aiCatalog.sources) {
    const source = marketplaceRegistry.sources.find(
      (entry) => entry.id === pin.marketplace_source_id,
    );
    if (!source || source.enabled === false || source.adapter !== "github_repository_search") {
      throw new Error(
        `missing or disabled GitHub marketplace source: ${pin.marketplace_source_id}`,
      );
    }
    const upstreamSpec = UPSTREAM_SOURCE_SPECS[pin.id];
    if (
      !upstreamSpec ||
      pin.marketplace_source_id !== upstreamSpec.marketplaceSourceId ||
      pin.repository !== upstreamSpec.repositoryUrl ||
      source.url !== upstreamSpec.searchUrl
    ) {
      throw new Error(`unapproved upstream source definition: ${pin.id}`);
    }
    const expectedRepository = upstreamSpec.repositoryFullName;
    if (!/^[a-f0-9]{40}$/.test(pin.commit || "")) {
      throw new Error(`upstream source is not commit-pinned: ${pin.id}`);
    }
    const response = await fetchImpl(upstreamSpec.searchUrl, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "open-connect-ai-development-catalog-sync/1.0",
        Authorization: `Bearer ${token}`,
      },
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`${source.id} GitHub API returned HTTP ${response.status}`);
    const payload = await response.json();
    const item = (payload.items || []).find(
      (entry) => String(entry.full_name || "").toLowerCase() === expectedRepository.toLowerCase(),
    );
    if (!item)
      throw new Error(`${source.id} did not return expected repository ${expectedRepository}`);
    const allowedHosts =
      source.allowed_result_hosts || marketplaceRegistry.default_policy.allowed_hosts;
    results.push(buildCatalogCandidate(source, item, pin, allowedHosts));
  }
  return results;
}

async function main() {
  const root = resolve(import.meta.dirname, "..");
  const aiCatalog = JSON.parse(
    await readFile(resolve(root, "config/ai-development-catalog.registry.json"), "utf8"),
  );
  const marketplaceRegistry = JSON.parse(
    await readFile(resolve(root, "config/marketplace-sources.registry.json"), "utf8"),
  );
  const catalogPath = resolve(root, "config/marketplace-candidates.generated.json");
  const current = JSON.parse(await readFile(catalogPath, "utf8"));
  const incoming = await collectAiDevelopmentCandidates({ aiCatalog, marketplaceRegistry });
  const merged = mergeCatalogCandidates(current.candidates, incoming);
  const changed = JSON.stringify(merged) !== JSON.stringify(current.candidates);
  if (changed) {
    await writeFile(
      catalogPath,
      `${JSON.stringify({ ...current, candidates: merged }, null, 2)}\n`,
    );
  }
  const auditPath = resolve(root, "audit-results/ai-development-catalog");
  await mkdir(auditPath, { recursive: true });
  await writeFile(
    resolve(auditPath, "summary.json"),
    `${JSON.stringify(
      {
        sourceIds: incoming.map((candidate) => candidate.sourceId),
        incomingCandidates: incoming.length,
        mergedCandidates: merged.length,
        changed,
        reviewStates: Object.fromEntries(
          incoming.map((candidate) => [candidate.sourceId, candidate.reviewState]),
        ),
      },
      null,
      2,
    )}\n`,
  );
  console.log(
    JSON.stringify(
      {
        incomingCandidates: incoming.length,
        mergedCandidates: merged.length,
        changed,
        reviewStates: Object.fromEntries(
          incoming.map((candidate) => [candidate.sourceId, candidate.reviewState]),
        ),
      },
      null,
      2,
    ),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
