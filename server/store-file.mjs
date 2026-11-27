/**
 * store-file.mjs — a JSON-file store for running the site locally (npm run dev).
 * Data lives in ./data/local-db.json. Not used in production.
 */
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { dirname } from 'node:path';

export async function fileStore(path) {
  await mkdir(dirname(path), { recursive: true });
  let data = {};
  try { data = JSON.parse(await readFile(path, 'utf8')); } catch { /* new file */ }
  let queue = Promise.resolve();
  const save = () => (queue = queue.then(async () => {
    await writeFile(path + '.tmp', JSON.stringify(data, null, 1));
    await rename(path + '.tmp', path);
  }));
  const clone = (v) => (v === undefined ? null : structuredClone(v));
  return {
    async get(key) { return clone(data[key]); },
    async set(key, value) { data[key] = clone(value); await save(); },
    async delete(key) { delete data[key]; await save(); },
    async update(key, fn) { const next = await fn(clone(data[key])); data[key] = clone(next); await save(); return clone(next); },
  };
}
