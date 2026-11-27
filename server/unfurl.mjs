/**
 * unfurl.mjs — reads the <title> (or og:title) of a shop page when a link is pasted.
 * Safety: only http(s), no private/local addresses, 4 s timeout, max 300 KB read.
 * Many big shops block robots; then we simply return an empty title.
 */
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

function isPrivate(ip) {
  if (isIP(ip) === 6) {
    const s = ip.toLowerCase();
    return s === '::1' || s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80') || s.startsWith('::ffff:') || s === '::';
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

function decodeEntities(s) {
  return s.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos|#39);/gi, (m, e) => {
    const map = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
    if (map[e.toLowerCase()]) return map[e.toLowerCase()];
    const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : m;
  });
}

export function extractTitle(html) {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
  const t = og ? og[1] : (html.match(/<title[^>]*>([^<]{1,300})<\/title>/i) || [])[1] || '';
  return decodeEntities(t).replace(/\s+/g, ' ').trim().slice(0, 120);
}

export async function unfurl(url) {
  let current = new URL(url);
  for (let hop = 0; hop < 3; hop++) {
    if (!/^https?:$/.test(current.protocol)) return { title: '' };
    const { address } = await lookup(current.hostname);
    if (isPrivate(address)) return { title: '' };
    const res = await fetch(current, {
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FamilyWishlist/1.0)', Accept: 'text/html' },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      current = new URL(res.headers.get('location'), current);
      continue;
    }
    if (!res.ok || !String(res.headers.get('content-type')).includes('html')) return { title: '' };
    const reader = res.body.getReader();
    let html = '';
    const dec = new TextDecoder();
    while (html.length < 300_000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += dec.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) break;
    }
    reader.cancel().catch(() => {});
    return { title: extractTitle(html) };
  }
  return { title: '' };
}
