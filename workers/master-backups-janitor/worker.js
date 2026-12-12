const PROJECTS = [
  'open-connect',
  'open-box',
  'open-trade',
  'open-teleset',
  'hillstreet',
  'fsmarketing',
  'master-kanor-case',
];

const DEFAULT_RETENTION_DAYS = 30;
const DEFAULT_KEEP_NEWEST = 2;
const DEFAULT_PAGE_SIZE = 1000;
const MAX_LIST_PAGES = 100;
const SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function validUtcDay(day) {
  if (!DAY_PATTERN.test(day)) return false;
  const parsed = new Date(day + 'T00:00:00.000Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day;
}

function olderThanRetention(day, cutoff) {
  return new Date(day + 'T23:59:59.999Z').getTime() < cutoff;
}

async function listAll(bucket, prefix, pageSize) {
  const objects = [];
  let cursor;
  for (let pageNumber = 0; pageNumber < MAX_LIST_PAGES; pageNumber += 1) {
    const page = await bucket.list({
      prefix,
      limit: pageSize,
      ...(cursor ? { cursor } : {}),
    });
    objects.push(...(page.objects || []));
    if (!page.truncated) return objects;
    if (!page.cursor || page.cursor === cursor) {
      throw new Error('R2 listing returned an invalid pagination cursor');
    }
    cursor = page.cursor;
  }
  throw new Error('R2 listing exceeded the janitor page safety limit');
}

async function validateBackupSet(bucket, project, day, listedObjects) {
  const prefix = `${project}-os/backups/${day}/`;
  const manifestKey = prefix + 'manifest.json';
  const listedByKey = new Map(listedObjects.map(object => [object.key, object]));
  if (!listedByKey.has(manifestKey)) return { valid: false, reason: 'manifest_missing' };

  const storedManifest = await bucket.get(manifestKey);
  if (!storedManifest) return { valid: false, reason: 'manifest_unreadable' };

  let manifest;
  try {
    manifest = JSON.parse(await storedManifest.text());
  } catch {
    return { valid: false, reason: 'manifest_invalid_json' };
  }

  if (
    manifest?.schema_version !== 1 ||
    manifest.project !== project ||
    manifest.complete !== true ||
    manifest.verified !== true ||
    manifest.integrity !== 'sha256' ||
    !Array.isArray(manifest.objects) ||
    manifest.objects.length === 0
  ) {
    return { valid: false, reason: 'manifest_not_complete_and_verified' };
  }

  const createdAt = new Date(manifest.created_at);
  if (
    !Number.isFinite(createdAt.getTime()) ||
    createdAt.toISOString().slice(0, 10) !== day
  ) {
    return { valid: false, reason: 'manifest_date_mismatch' };
  }

  const expected = new Map();
  for (const entry of manifest.objects) {
    if (
      !entry ||
      typeof entry.key !== 'string' ||
      !entry.key.startsWith(prefix) ||
      entry.key === manifestKey ||
      entry.key.includes('..') ||
      !Number.isSafeInteger(Number(entry.size)) ||
      Number(entry.size) < 0 ||
      typeof entry.sha256 !== 'string' ||
      !SHA256_PATTERN.test(entry.sha256)
    ) {
      return { valid: false, reason: 'manifest_object_entry_invalid' };
    }
    if (expected.has(entry.key)) {
      return { valid: false, reason: 'manifest_contains_duplicate_keys' };
    }
    expected.set(entry.key, Number(entry.size));
  }

  const actualKeys = listedObjects
    .filter(object => object.key.startsWith(prefix))
    .map(object => object.key);
  if (actualKeys.length !== expected.size + 1) {
    return { valid: false, reason: 'backup_set_contains_unlisted_or_missing_objects' };
  }

  for (const [key, expectedSize] of expected) {
    const object = listedByKey.get(key);
    if (!object || Number(object.size) !== expectedSize) {
      return { valid: false, reason: 'backup_object_missing_or_size_mismatch' };
    }
  }

  return {
    valid: true,
    prefix,
    manifestKey,
    keys: [...expected.keys(), manifestKey],
    createdAt: createdAt.toISOString(),
  };
}

async function deleteInBatches(bucket, keys) {
  for (let index = 0; index < keys.length; index += 1000) {
    await bucket.delete(keys.slice(index, index + 1000));
  }
}

export async function runJanitor(env, options = {}) {
  const bucket = env.MASTER_BACKUPS;
  if (!bucket) throw new Error('MASTER_BACKUPS R2 binding is required');

  const now = options.now ? new Date(options.now) : new Date();
  if (!Number.isFinite(now.getTime())) throw new Error('Invalid janitor clock value');

  const retentionDays = Math.max(
    DEFAULT_RETENTION_DAYS,
    Number.isFinite(Number(options.retentionDays))
      ? Math.floor(Number(options.retentionDays))
      : DEFAULT_RETENTION_DAYS,
  );
  const keepNewest = Math.max(
    DEFAULT_KEEP_NEWEST,
    Number.isFinite(Number(options.keepNewest))
      ? Math.floor(Number(options.keepNewest))
      : DEFAULT_KEEP_NEWEST,
  );
  const pageSize = Math.min(
    1000,
    Math.max(1, Math.floor(Number(options.pageSize) || DEFAULT_PAGE_SIZE)),
  );
  const apply = options.apply === true;
  const cutoff = now.getTime() - retentionDays * 24 * 60 * 60 * 1000;
  const result = {
    service: 'master-backups-janitor-worker',
    started_at: now.toISOString(),
    apply,
    retention_days: retentionDays,
    keep_newest: keepNewest,
    projects: {},
  };

  for (const project of PROJECTS) {
    const prefix = `${project}-os/backups/`;
    const projectResult = {
      listed_objects: 0,
      verified_sets: 0,
      invalid_sets: 0,
      would_delete: [],
      deleted_sets: 0,
      skipped: [],
    };
    result.projects[project] = projectResult;

    try {
      const objects = await listAll(bucket, prefix, pageSize);
      projectResult.listed_objects = objects.length;
      const groups = new Map();

      for (const object of objects) {
        const relative = object.key.slice(prefix.length);
        const day = relative.slice(0, 10);
        if (!validUtcDay(day) || relative[10] !== '/') continue;
        if (!groups.has(day)) groups.set(day, []);
        groups.get(day).push(object);
      }

      const verified = [];
      for (const [day, setObjects] of groups) {
        const validation = await validateBackupSet(bucket, project, day, setObjects);
        if (validation.valid) verified.push({ day, ...validation });
        else projectResult.skipped.push({ day, reason: validation.reason });
      }

      verified.sort((left, right) => right.day.localeCompare(left.day));
      projectResult.verified_sets = verified.length;
      projectResult.invalid_sets = groups.size - verified.length;

      const candidates = verified
        .slice(keepNewest)
        .filter(set => olderThanRetention(set.day, cutoff));

      for (const set of candidates) {
        projectResult.would_delete.push(set.prefix);
        if (apply) {
          await deleteInBatches(bucket, set.keys);
          projectResult.deleted_sets += 1;
        }
      }
    } catch (error) {
      projectResult.error = error instanceof Error ? error.message : String(error);
    }
  }

  result.finished_at = new Date().toISOString();
  return result;
}

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      runJanitor(env, { apply: true })
        .then(result => console.log(JSON.stringify(result)))
        .catch(error => {
          console.error('Central backup janitor failed', error);
          throw error;
        }),
    );
  },

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') {
      return Response.json({ ok: true, service: 'master-backups-janitor-worker' });
    }
    return new Response('Not found', { status: 404 });
  },
};
