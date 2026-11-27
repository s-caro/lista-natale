/** util.js — small helpers shared by the front end. */

/** Escape any user text before putting it into HTML (prevents XSS). */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

/** Only allow http(s) links in href/src attributes. Returns '' when unsafe. */
export function safeUrl(url) {
  if (!url || !String(url).trim()) return '';
  try {
    const u = new URL(url, location.href);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch { /* invalid */ }
  return '';
}

/** First number inside a price text ("20-30 €" -> 20, "12,50" -> 12.5). Null if none. */
export function parsePrice(text) {
  const m = String(text || '').replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

/** Shortcut for querySelector. */
export const $ = (sel, root = document) => root.querySelector(sel);

/** A short message at the bottom of the screen (screen-reader friendly). */
export function toast(text) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2600);
}

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
