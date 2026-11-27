/**
 * Netlify Function: every request to /api/* arrives here and is passed to server/core.mjs.
 * Secrets come from environment variables set in the Netlify dashboard
 * (Project configuration -> Environment variables): SESSION_SECRET, ADMIN_PIN and, optionally, FAMILY_PASSCODE.
 */
import { createApp, parseCookies } from '../../server/core.mjs';
import { blobsStore } from '../../server/store-blobs.mjs';
import { unfurl } from '../../server/unfurl.mjs';

let app;

export default async (request, context) => {
  app ||= createApp({
    store: blobsStore(),
    unfurl,
    env: {
      FAMILY_PASSCODE: process.env.FAMILY_PASSCODE,
      ADMIN_PIN: process.env.ADMIN_PIN,
      SESSION_SECRET: process.env.SESSION_SECRET,
    },
  });
  const url = new URL(request.url);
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
    ip: context.ip,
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
};

export const config = { path: '/api/*' };
