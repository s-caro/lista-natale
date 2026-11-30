/**
 * store-kv.mjs — production store on Cloudflare Workers KV (free plan: 100,000 reads
 * and 1,000 writes per day, far more than a family needs).
 * KV has no conditional writes: update() is read-then-write. Two people saving the
 * SAME list in the same second could overwrite each other; for one family that is fine.
 */
export function kvStore(kv) {
  return {
    async get(key) { return (await kv.get(key, 'json')) ?? null; },
    async set(key, value) { await kv.put(key, JSON.stringify(value)); },
    async delete(key) { await kv.delete(key); },
    async update(key, fn) {
      const next = await fn((await kv.get(key, 'json')) ?? null);
      await kv.put(key, JSON.stringify(next));
      return next;
    },
  };
}
