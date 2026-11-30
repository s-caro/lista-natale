/**
 * Cloudflare Worker: serves the site (public/) and answers /api/* with server/core.mjs.
 * Free forever on Cloudflare's Workers Free plan (no credit card, no credits that run out
 * because of deploys). Data lives in the KV namespace bound as WISHLIST (see wrangler.jsonc).
 * Optional settings (Worker → Settings → Variables): FAMILY_PASSCODE + SESSION_SECRET.
 */
import { createApp, parseCookies } from '../server/core.mjs';
import { kvStore } from '../server/store-kv.mjs';
import { unfurlWith } from '../server/unfurl-core.mjs';

/** No local or private addresses for the link-title feature. */
function hostIsSafe(u) {
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.includes(':')) return false;
  const m = h.match(/^(\d+)\.(\d+)\.\d+\.\d+$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224) return false;
  }
  return true;
}

let app;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    app ||= createApp({
      store: kvStore(env.WISHLIST),
      unfurl: (u) => unfurlWith(u, hostIsSafe),
      env: { FAMILY_PASSCODE: env.FAMILY_PASSCODE, SESSION_SECRET: env.SESSION_SECRET },
    });
    let body = null;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const text = await request.text();
      if (text.length > 600_000) return Response.json({ error: 'too_big' }, { status: 413 });
      try { body = text ? JSON.parse(text) : null; } catch { return Response.json({ error: 'bad_json' }, { status: 400 }); }
    }
    const res = await app({
      method: request.method,
      path: url.pathname,
      query: url.searchParams,
      cookies: parseCookies(request.headers.get('cookie')),
      body,
      origin: request.headers.get('origin'),
      host: url.host,
      ip: request.headers.get('cf-connecting-ip') || '',
    });
    const headers = new Headers(res.headers || {});
    for (const c of res.cookies || []) headers.append('Set-Cookie', c);
    headers.set('X-Content-Type-Options', 'nosniff');
    if (res.bytes) {
      headers.set('Content-Type', res.type);
      return new Response(res.bytes, { status: res.status, headers });
    }
    if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store');
    headers.set('Content-Type', 'application/json; charset=utf-8');
    return new Response(JSON.stringify(res.json ?? {}), { status: res.status, headers });
  },
};
