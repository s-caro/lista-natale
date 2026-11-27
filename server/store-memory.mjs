/**
 * store-memory.mjs — an in-memory store (tests and the browser preview).
 * Every store has the same 4 methods: get, set, delete, update.
 */
export function memoryStore(initial = {}) {
  const data = new Map(Object.entries(initial));
  const clone = (v) => (v === undefined ? null : structuredClone(v));
  return {
    async get(key) { return clone(data.get(key)); },
    async set(key, value) { data.set(key, clone(value)); },
    async delete(key) { data.delete(key); },
    /** fn receives the current value (or null) and returns the new one. */
    async update(key, fn) {
      const next = await fn(clone(data.get(key)));
      data.set(key, clone(next));
      return clone(next);
    },
    dump() { return Object.fromEntries(data); },
  };
}
