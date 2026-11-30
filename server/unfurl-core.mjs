/**
 * unfurl-core.mjs — reads the <title> (or og:title) of a shop page when a link is pasted.
 * Platform-independent (Node, Netlify, Cloudflare). `hostIsSafe(url)` decides whether a host
 * may be fetched (no private/local addresses). 4 s timeout, max 300 KB read.
 */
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

export async function unfurlWith(url, hostIsSafe) {
  let current = new URL(url);
  for (let hop = 0; hop < 3; hop++) {
    if (!/^https?:$/.test(current.protocol)) return { title: '' };
    if (!(await hostIsSafe(current))) return { title: '' };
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
