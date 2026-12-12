import test from 'node:test';
import assert from 'node:assert/strict';
import { runJanitor } from './worker.js';

const encoder = new TextEncoder();
const sha = 'a'.repeat(64);

function makeSet(project, day, { complete = true, verified = true, missingObject = false, extraObject = false } = {}) {
  const prefix = `${project}-os/backups/${day}/`;
  const key = prefix + 'database.json';
  const value = JSON.stringify({ snapshot: day });
  const objects = [{ key, size: encoder.encode(value).byteLength, sha256: sha }];
  const map = new Map([[key, value]]);
  if (extraObject) map.set(prefix + 'unlisted.bin', 'unlisted');
  if (!missingObject) {
    map.set(prefix + 'manifest.json', JSON.stringify({
      schema_version: 1,
      project,
      created_at: `${day}T03:00:00.000Z`,
      complete,
      verified,
      integrity: 'sha256',
      objects,
    }));
  }
  return map;
}

function fakeBucket(initial = {}, pageSize = 1000) {
  const objects = new Map(Object.entries(initial));
  const deleted = [];
  return {
    objects,
    deleted,
    async list({ prefix = '', limit = pageSize, cursor } = {}) {
      const keys = [...objects.keys()].filter(key => key.startsWith(prefix)).sort();
      const start = cursor ? Number(cursor) : 0;
      const page = keys.slice(start, start + limit);
      const next = start + page.length;
      return {
        objects: page.map(key => ({ key, size: encoder.encode(objects.get(key)).byteLength })),
        truncated: next < keys.length,
        cursor: next < keys.length ? String(next) : undefined,
      };
    },
    async get(key) {
      if (!objects.has(key)) return null;
      const value = objects.get(key);
      return { text: async () => value };
    },
    async delete(keys) {
      for (const key of Array.isArray(keys) ? keys : [keys]) {
        deleted.push(key);
        objects.delete(key);
      }
    },
  };
}

function combine(...maps) {
  return Object.assign({}, ...maps.map(map => Object.fromEntries(map)));
}

const NOW = '2026-12-12T12:00:00.000Z';

test('dry-run identifies only expired, verified sets and performs no deletion', async () => {
  const bucket = fakeBucket(combine(
    makeSet('open-connect', '2026-10-01'),
    makeSet('open-connect', '2026-11-01'),
    makeSet('open-connect', '2026-12-01'),
  ));
  const result = await runJanitor({ MASTER_BACKUPS: bucket }, { now: NOW });
  assert.equal(result.apply, false);
  assert.deepEqual(result.projects['open-connect'].would_delete, ['open-connect-os/backups/2026-10-01/']);
  assert.deepEqual(bucket.deleted, []);
});

test('apply deletes an expired set only after retaining the newest two verified sets', async () => {
  const bucket = fakeBucket(combine(
    makeSet('open-connect', '2026-10-01'),
    makeSet('open-connect', '2026-11-01'),
    makeSet('open-connect', '2026-12-01'),
  ));
  const result = await runJanitor({ MASTER_BACKUPS: bucket }, { now: NOW, apply: true });
  assert.equal(result.apply, true);
  assert.equal(result.projects['open-connect'].deleted_sets, 1);
  assert.ok(bucket.deleted.includes('open-connect-os/backups/2026-10-01/database.json'));
  assert.ok(bucket.deleted.includes('open-connect-os/backups/2026-10-01/manifest.json'));
  assert.ok(bucket.objects.has('open-connect-os/backups/2026-11-01/manifest.json'));
  assert.ok(bucket.objects.has('open-connect-os/backups/2026-12-01/manifest.json'));
});

test('does not prune incomplete, unverified, missing, or unlisted backup objects', async () => {
  const bucket = fakeBucket(combine(
    makeSet('open-box', '2026-09-01', { complete: false }),
    makeSet('open-box', '2026-10-01', { verified: false }),
    makeSet('open-box', '2026-11-01', { missingObject: true }),
    makeSet('open-box', '2026-12-01', { extraObject: true }),
  ));
  const result = await runJanitor({ MASTER_BACKUPS: bucket }, { now: NOW, apply: true });
  assert.equal(result.projects['open-box'].deleted_sets, 0);
  assert.deepEqual(bucket.deleted, []);
});

test('never touches private, legacy, evidence, or other project prefixes', async () => {
  const extras = {
    'open-connect-os/private/evidence/keep.json': 'private',
    'open-connect-os/legacy/backups/2026-01-01/manifest.json': '{}',
    'master-kanor-case-os/private/case-records/keep.json': 'case',
    'open-system-os/backups/2026-01-01/manifest.json': '{}',
  };
  const bucket = fakeBucket({
    ...combine(
      makeSet('open-connect', '2026-10-01'),
      makeSet('open-connect', '2026-11-01'),
      makeSet('open-connect', '2026-12-01'),
    ),
    ...extras,
  });
  await runJanitor({ MASTER_BACKUPS: bucket }, { now: NOW, apply: true });
  for (const key of Object.keys(extras)) assert.ok(bucket.objects.has(key), key);
});

test('keeps every set when fewer than two verified snapshots exist', async () => {
  const bucket = fakeBucket(combine(makeSet('open-trade', '2026-09-01')));
  const result = await runJanitor({ MASTER_BACKUPS: bucket }, { now: NOW, apply: true });
  assert.equal(result.projects['open-trade'].verified_sets, 1);
  assert.equal(result.projects['open-trade'].deleted_sets, 0);
  assert.deepEqual(bucket.deleted, []);
});

test('paginates object listings before validating and pruning a backup set', async () => {
  const bucket = fakeBucket(combine(
    makeSet('hillstreet', '2026-10-01'),
    makeSet('hillstreet', '2026-11-01'),
    makeSet('hillstreet', '2026-12-01'),
  ), 1);
  const result = await runJanitor({ MASTER_BACKUPS: bucket }, { now: NOW, apply: true, pageSize: 1 });
  assert.equal(result.projects.hillstreet.deleted_sets, 1);
  assert.ok(bucket.deleted.includes('hillstreet-os/backups/2026-10-01/manifest.json'));
});

test('fails closed when the central backup bucket binding is missing', async () => {
  await assert.rejects(runJanitor({}), /MASTER_BACKUPS R2 binding is required/);
});
