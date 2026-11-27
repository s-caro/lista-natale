/**
 * dev-server.mjs — run the whole site on your computer, no account needed:
 *   npm run dev   ->  http://localhost:8888
 * Uses a local JSON file (data/local-db.json) instead of Netlify Blobs.
 * Reads the secrets from a .env file (copy .env.example to .env).
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createApp, parseCookies } from './server/core.mjs';
import { fileStore } from './server/store-file.mjs';
import { unfurl } from './server/unfurl.mjs';

try { process.loadEnvFile('.env'); } catch { console.warn('No .env file: copy .env.example to .env'); }

const PORT = Number(process.env.PORT || 8888);
const ROOT = join(import.meta.dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

const app = createApp({
  store: await fileStore(join(import.meta.dirname, 'data', 'local-db.json')),
  unfurl,
  secureCookies: false, // http://localhost
  env: { FAMILY_PASSCODE: process.env.FAMILY_PASSCODE, ADMIN_PIN: process.env.ADMIN_PIN, SESSION_SECRET: process.env.SESSION_SECRET },
});

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) {
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > 600_000) { res.writeHead(413).end(); return; } }
    let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { res.writeHead(400).end('{"error":"bad_json"}'); return; }
    const out = await app({ method: req.method, path: url.pathname, query: url.searchParams, cookies: parseCookies(req.headers.cookie), body, origin: req.headers.origin, host: req.headers.host, ip: req.socket.remoteAddress });
    const headers = { ...(out.headers || {}), 'Set-Cookie': out.cookies || [] };
    if (out.bytes) { res.writeHead(out.status, { ...headers, 'Content-Type': out.type }).end(Buffer.from(out.bytes)); return; }
    res.writeHead(out.status, { 'Cache-Control': 'no-store', ...headers, 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(out.json ?? {}));
    return;
  }
  // static files from ./public
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  if (path.endsWith('/')) path += 'index.html';
  const file = join(ROOT, path);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(file)).isFile()) throw new Error();
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}).listen(PORT, () => console.log(`Wishlist running on http://localhost:${PORT}`));
