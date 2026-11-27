/**
 * store-blobs.mjs — production store on Netlify Blobs (free, no setup needed).
 * update() uses conditional writes (ETags) so two phones saving at the same
 * moment do not overwrite each other: on a conflict it re-reads and retries.
 */
import { getStore } from '@netlify/blobs';

export function blobsStore(name = 'wishlist') {
  const store = getStore({ name, consistency: 'strong' });
  return {
    async get(key) { return (await store.get(key, { type: 'json' })) ?? null; },
    async set(key, value) { await store.setJSON(key, value); },
    async delete(key) { await store.delete(key); },
    async update(key, fn) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const cur = await store.getWithMetadata(key, { type: 'json' });
        const next = await fn(cur ? cur.data : null);
        const opts = cur && cur.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true };
        const res = await store.setJSON(key, next, opts);
        // Older library versions return undefined (no conditional writes): accept the write.
        if (!res || res.modified !== false) return next;
        await new Promise((r) => setTimeout(r, 40 * (attempt + 1)));
      }
      throw new Error('store_conflict');
    },
  };
}
