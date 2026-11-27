/**
 * demo-api.js — ONLY for the preview page (window.WL_DEMO = true).
 * Runs the real server rules (server/core.mjs) inside the browser with an in-memory
 * store and example data. Nothing is saved; reloading resets everything.
 * The preview build copies server/*.mjs next to this file (scripts/build-preview.mjs).
 */
import { createApp, parseCookies } from './server/core.mjs';
import { memoryStore } from './server/store-memory.mjs';
import { MEMBERS } from '../config.js';

const store = memoryStore();
const app = createApp({
  store,
  env: { FAMILY_PASSCODE: 'demo', ADMIN_PIN: '000000', SESSION_SECRET: 'preview-only-secret' },
  secureCookies: false,
  unfurl: async () => ({ title: '' }),
});
let jar = '';            // the "cookie" of the current viewer
const tokens = {};       // one ready login per member, for the "view as" switch
const images = new Map();

async function raw(method, path, body) {
  const url = new URL(path, 'https://preview.local');
  const res = await app({ method, path: '/api' + url.pathname, query: url.searchParams, cookies: parseCookies(jar), body: body ?? null, host: 'preview.local' });
  for (const c of res.cookies || []) jar = c.split(';')[0];
  return res;
}

const ready = (async () => {
  await raw('POST', '/login', { passcode: 'demo' });
  const family = jar;
  for (const m of MEMBERS) {
    jar = family;
    await raw('POST', '/me', { member: m.id, pin: '1234' });
    tokens[m.id] = jar;
  }
  tokens[''] = family;
  // An example reservation: Giorgia will buy Ludovica's first present.
  jar = tokens.giorgia;
  const lud = (await raw('GET', '/lists/ludovica')).json;
  if (lud.items[0]) await raw('POST', `/lists/ludovica/items/${lud.items[0].id}/reserve`);
  jar = tokens.susanna;
})();

/** Same contract as fetch('/api' + path). */
export async function request(method, path, body) {
  await ready;
  const res = await raw(method, path, body);
  if (res.json?.url?.startsWith('/api/images/') && body?.data) images.set(res.json.url, `data:${body.type};base64,${body.data}`);
  return res;
}

/** Preview helper: switch who is looking ('' = nobody identified). */
export async function viewAs(memberId) {
  await ready;
  jar = tokens[memberId] ?? tokens[''];
}

export function imageURL(url) { return images.get(url) || ''; }
