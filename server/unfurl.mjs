/**
 * unfurl.mjs — reads the <title> (or og:title) of a shop page when a link is pasted.
 * Safety: only http(s), no private/local addresses, 4 s timeout, max 300 KB read.
 * Many big shops block robots; then we simply return an empty title.
 */
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { unfurlWith, extractTitle } from './unfurl-core.mjs';

export { extractTitle };

function isPrivate(ip) {
  if (isIP(ip) === 6) {
    const s = ip.toLowerCase();
    return s === '::1' || s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80') || s.startsWith('::ffff:') || s === '::';
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

/** Node / Netlify version: resolves the host name and refuses private addresses. */
export function unfurl(url) {
  return unfurlWith(url, async (u) => {
    const { address } = await lookup(u.hostname);
    return !isPrivate(address);
  });
}
