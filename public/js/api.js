/**
 * api.js — talks to the server (/api/...).
 * In the preview page (window.WL_DEMO) it talks to the same server rules
 * running inside the browser with example data (js/demo-api.js) instead.
 */
let demo = null;

export class ApiError extends Error {
  constructor(status, data) { super(data?.error || 'error'); this.status = status; this.data = data || {}; }
}

export async function api(method, path, body) {
  if (window.WL_DEMO) {
    demo ||= await import('./demo-api.js');
    const r = await demo.request(method, path, body);
    if (r.status >= 400) throw new ApiError(r.status, r.json);
    return r.json;
  }
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, { error: 'offline' });
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty */ }
  if (res.status === 503 && data?.error === 'offline') throw new ApiError(0, data); // from the service worker
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

/** URL of an item image (our stored images go through the demo store in the preview). */
export function imageSrc(url) {
  if (window.WL_DEMO && url?.startsWith('/api/images/')) return demo?.imageURL(url) || '';
  return url;
}
