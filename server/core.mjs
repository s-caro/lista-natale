/**
 * core.mjs — ALL the server rules of the wishlist, independent of the hosting.
 *
 *   - Family passcode  -> OPTIONAL (env FAMILY_PASSCODE). If set, it is needed to read anything;
 *                         if not set, anyone with the link can read the lists (but not edit).
 *   - "Chi sei?"       -> each person picks their own face once; the phone remembers it.
 *                         No PINs: this is a family honour system (see README, security).
 *   - Reservations are stored apart from the lists and are NEVER sent to the list owner.
 *
 * createApp() returns handle(req) -> res, a tiny framework-free request handler:
 *   req = { method, path, query: URLSearchParams, cookies: {}, body, origin, host, ip }
 *   res = { status, json?, bytes?, type?, headers?, cookies?: [Set-Cookie strings] }
 * It is used by netlify/functions/api.mjs (production), dev-server.mjs (local)
 * and the browser preview (public/js/demo-api.js).
 */
import { MEMBERS, FEATURES, LIMITS, memberById, canEditList } from '../public/config.js';
import { signToken, verifyToken, safeEqual, randomId, bytesFromB64 } from './crypto.mjs';
import { validateItem, validateTagline, validateImageBytes, cleanUrl, ValidationError } from './validate.mjs';
import { INITIAL_ITEMS } from './seed.mjs';

const COOKIE = 'wl_s';
const SESSION_DAYS = 365;
const PASS_MAX_FAILS = 10;
const PASS_WINDOW_MS = 15 * 60 * 1000;

export const DEFAULT_TAGLINE = 'Quest’anno niente marachelle. Quasi.';

class HttpError extends Error {
  constructor(status, code, extra = {}) { super(code); this.status = status; this.code = code; this.extra = extra; }
}

export function createApp({ store, env, unfurl = null, now = () => Date.now(), features = FEATURES, secureCookies = true, seed = INITIAL_ITEMS }) {
  // SESSION_SECRET is only required when a family passcode is used (without one, cookies protect nothing secret).
  const secret = () => `${env.SESSION_SECRET || 'lista-natale-open-site'}|${env.FAMILY_PASSCODE || ''}`; // changing the passcode logs everybody out
  /** The family passcode is OPTIONAL: without FAMILY_PASSCODE anyone with the link can READ the lists. */
  const passcodeOn = () => !!env.FAMILY_PASSCODE;

  // ---------- storage helpers ----------
  const memberKey = (id) => `member/${id}`;
  const resKey = (id) => `reservations/${id}`;

  function freshMember(id) {
    const initial = features.seedInitialItems ? (seed[id] || []) : [];
    const t = now();
    return {
      tagline: DEFAULT_TAGLINE,
      items: initial.map((e) => ({
        id: randomId(), title: e.title, url: e.url || '', price: e.price || '', note: e.note || '',
        priority: e.priority || 'nice', image: '', example: !!e.example, createdAt: t, updatedAt: t,
      })),
    };
  }

  async function readMember(id) {
    const cur = await store.get(memberKey(id));
    if (cur) return cur;
    // First visit: save the fresh list right away so item ids stay stable.
    return store.update(memberKey(id), (c) => c || freshMember(id));
  }
  /** Read-modify-write with retry (store.update handles concurrent writes). */
  function updateMember(id, fn) {
    return store.update(memberKey(id), (cur) => fn(cur || freshMember(id)));
  }

  // ---------- sessions ----------
  async function readSession(req) {
    const tok = req.cookies?.[COOKIE];
    const p = tok ? await verifyToken(tok, secret(), now()) : null;
    if (!p || !p.f) return { family: !passcodeOn(), member: null };
    return { family: true, member: p.m && memberById(p.m) ? p.m : null };
  }

  async function sessionCookie(payload) {
    const exp = now() + SESSION_DAYS * 864e5;
    const tok = await signToken({ ...payload, exp }, secret());
    return `${COOKIE}=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secureCookies ? '; Secure' : ''}`;
  }

  function requireFamily(s) { if (!s.family) throw new HttpError(401, 'no_family'); }
  function requireMember(s) { requireFamily(s); if (!s.member) throw new HttpError(401, 'no_member'); }
  /** The owner, or one of the owner's editors (e.g. Giorgia and Stefano for baby Valentino). */
  function requireOwner(s, owner) { requireMember(s); if (!canEditList(s.member, owner)) throw new HttpError(403, 'not_owner'); }
  function checkMemberId(id) { if (!memberById(id)) throw new HttpError(404, 'no_such_member'); return id; }

  // ---------- simple rate limit stored in the database ----------
  async function rateCheck(key, max, windowMs) {
    const r = await store.get(`ratelimit/${key}`);
    if (r && r.until > now() && r.n >= max) throw new HttpError(429, 'too_many');
  }
  async function rateFail(key, windowMs) {
    await store.update(`ratelimit/${key}`, (r) => {
      if (!r || r.until < now()) return { n: 1, until: now() + windowMs };
      return { n: r.n + 1, until: r.until };
    });
  }

  // ---------- public view of a list ----------
  /** Builds what a viewer may see. Reservations ONLY for identified non-owners. */
  async function listView(owner, s) {
    const rec = await readMember(owner);
    const out = {
      member: owner,
      tagline: rec.tagline,
      items: rec.items.map(({ id, title, url, price, note, priority, image, example }) => ({ id, title, url, price, note, priority, image, example: !!example })),
      canEdit: canEditList(s.member, owner),
    };
    if (features.reservations && s.member && s.member !== owner) {
      const res = (await store.get(resKey(owner))) || {};
      out.reservations = {};
      for (const item of rec.items) {
        const r = res[item.id];
        if (r) out.reservations[item.id] = { by: memberById(r.by)?.name || '?', mine: r.by === s.member };
      }
    }
    return out;
  }

  // ---------- routes ----------
  const routes = [];
  const on = (method, pattern, fn) => routes.push({ method, re: new RegExp(`^${pattern}$`), fn });

  on('GET', '/api/session', async (req, s) => {
    return { json: { family: s.family, member: s.member, reservations: features.reservations, passcode: passcodeOn() } };
  });

  on('POST', '/api/login', async (req) => {
    const ipKey = `pass-${(req.ip || 'x').replace(/[^a-z0-9.:]/gi, '')}`;
    await rateCheck(ipKey, PASS_MAX_FAILS, PASS_WINDOW_MS);
    if (!passcodeOn()) return { json: { ok: true }, cookies: [await sessionCookie({ f: 1 })] };
    const code = String(req.body?.passcode ?? '').trim();
    if (!code || !safeEqual(code, env.FAMILY_PASSCODE)) {
      await rateFail(ipKey, PASS_WINDOW_MS);
      throw new HttpError(401, 'wrong_passcode');
    }
    return { json: { ok: true }, cookies: [await sessionCookie({ f: 1 })] };
  });

  /** "Chi sei?": the person picks who they are. No PIN: honour system. */
  on('POST', '/api/me', async (req, s) => {
    requireFamily(s);
    const id = checkMemberId(String(req.body?.member || ''));
    return { json: { ok: true, member: id }, cookies: [await sessionCookie({ f: 1, m: id })] };
  });

  on('POST', '/api/logout', async (req, s) => {
    requireFamily(s);
    return { json: { ok: true }, cookies: [await sessionCookie({ f: 1 })] }; // keep the family passcode, forget the person
  });

  on('GET', '/api/lists', async (req, s) => {
    requireFamily(s);
    const counts = {};
    for (const m of MEMBERS) counts[m.id] = (await readMember(m.id)).items.length;
    return { json: { counts } };
  });

  on('GET', '/api/lists/([a-z0-9-]+)', async (req, s, [id]) => {
    requireFamily(s);
    return { json: await listView(checkMemberId(id), s), headers: { 'Cache-Control': 'no-store' } };
  });

  on('PUT', '/api/lists/([a-z0-9-]+)/tagline', async (req, s, [id]) => {
    checkMemberId(id); requireOwner(s, id);
    const tagline = validateTagline(req.body?.tagline) || DEFAULT_TAGLINE;
    await updateMember(id, (cur) => ({ ...cur, tagline }));
    return { json: await listView(id, s) };
  });

  on('POST', '/api/lists/([a-z0-9-]+)/items', async (req, s, [id]) => {
    checkMemberId(id); requireOwner(s, id);
    const item = validateItem(req.body);
    await updateMember(id, (cur) => {
      if (cur.items.length >= LIMITS.itemsPerList) throw new HttpError(400, 'list_full');
      const t = now();
      return { ...cur, items: [...cur.items, { id: randomId(), ...item, example: false, createdAt: t, updatedAt: t }] };
    });
    return { status: 201, json: await listView(id, s) };
  });

  on('PUT', '/api/lists/([a-z0-9-]+)/items/([a-z0-9]+)', async (req, s, [id, itemId]) => {
    checkMemberId(id); requireOwner(s, id);
    const item = validateItem(req.body);
    await updateMember(id, (cur) => {
      if (!cur.items.some((i) => i.id === itemId)) throw new HttpError(404, 'no_such_item');
      return { ...cur, items: cur.items.map((i) => (i.id === itemId ? { ...i, ...item, example: false, updatedAt: now() } : i)) };
    });
    return { json: await listView(id, s) };
  });

  on('DELETE', '/api/lists/([a-z0-9-]+)/items/([a-z0-9]+)', async (req, s, [id, itemId]) => {
    checkMemberId(id); requireOwner(s, id);
    let removed = null;
    await updateMember(id, (cur) => {
      removed = cur.items.find((i) => i.id === itemId);
      if (!removed) throw new HttpError(404, 'no_such_item');
      return { ...cur, items: cur.items.filter((i) => i.id !== itemId) };
    });
    await store.update(resKey(id), (res) => { const r = { ...(res || {}) }; delete r[itemId]; return r; });
    const img = removed?.image?.match(/^\/api\/images\/([a-z0-9]+)$/);
    if (img) await store.delete(`image/${img[1]}`);
    return { json: await listView(id, s) };
  });

  /** Reorder with up/down buttons: { dir: -1 | 1 }. */
  on('POST', '/api/lists/([a-z0-9-]+)/items/([a-z0-9]+)/move', async (req, s, [id, itemId]) => {
    checkMemberId(id); requireOwner(s, id);
    const dir = req.body?.dir === -1 ? -1 : 1;
    await updateMember(id, (cur) => {
      const items = [...cur.items];
      const i = items.findIndex((x) => x.id === itemId);
      if (i < 0) throw new HttpError(404, 'no_such_item');
      const j = i + dir;
      if (j >= 0 && j < items.length) [items[i], items[j]] = [items[j], items[i]];
      return { ...cur, items };
    });
    return { json: await listView(id, s) };
  });

  // ---------- surprise-safe reservations ----------
  on('POST', '/api/lists/([a-z0-9-]+)/items/([a-z0-9]+)/reserve', async (req, s, [id, itemId]) => {
    if (!features.reservations) throw new HttpError(404, 'disabled');
    checkMemberId(id); requireMember(s);
    if (s.member === id) throw new HttpError(403, 'own_list'); // the owner can't even try
    const rec = await readMember(id);
    if (!rec.items.some((i) => i.id === itemId)) throw new HttpError(404, 'no_such_item');
    await store.update(resKey(id), (res) => {
      const r = { ...(res || {}) };
      if (r[itemId] && r[itemId].by !== s.member) throw new HttpError(409, 'already_reserved');
      r[itemId] = { by: s.member, at: now() };
      return r;
    });
    return { json: await listView(id, s) };
  });

  on('DELETE', '/api/lists/([a-z0-9-]+)/items/([a-z0-9]+)/reserve', async (req, s, [id, itemId]) => {
    if (!features.reservations) throw new HttpError(404, 'disabled');
    checkMemberId(id); requireMember(s);
    if (s.member === id) throw new HttpError(403, 'own_list');
    await store.update(resKey(id), (res) => {
      const r = { ...(res || {}) };
      if (!r[itemId]) return r;
      if (r[itemId].by !== s.member) throw new HttpError(403, 'not_yours'); // only undo your own
      delete r[itemId];
      return r;
    });
    return { json: await listView(id, s) };
  });

  // ---------- images (already compressed by the phone) ----------
  on('POST', '/api/images', async (req, s) => {
    requireMember(s);
    const type = String(req.body?.type || '');
    let bytes;
    try { bytes = bytesFromB64(String(req.body?.data || '')); } catch { throw new ValidationError('image', 'invalid'); }
    validateImageBytes(type, bytes);
    const id = randomId(12);
    await store.set(`image/${id}`, { type, data: String(req.body.data), owner: s.member });
    return { status: 201, json: { url: `/api/images/${id}` } };
  });

  on('GET', '/api/images/([a-z0-9]+)', async (req, s, [id]) => {
    requireFamily(s);
    const img = await store.get(`image/${id}`);
    if (!img) throw new HttpError(404, 'no_such_image');
    return { bytes: bytesFromB64(img.data), type: img.type, headers: { 'Cache-Control': 'private, max-age=31536000, immutable' } };
  });

  /** Paste a shop link -> we try to read its page title. */
  on('GET', '/api/unfurl', async (req, s) => {
    requireMember(s);
    const url = cleanUrl(req.query.get('url') || '');
    if (!url || !unfurl) return { json: { title: '' } };
    try { return { json: await unfurl(url) }; } catch { return { json: { title: '' } }; }
  });

  /** Backup of all lists (link at the bottom of the homepage). Reservations are left out on
   *  purpose, so whoever downloads it does not spoil their own surprise. */
  on('GET', '/api/export', async (req, s) => {
    requireFamily(s);
    const lists = {};
    for (const m of MEMBERS) {
      const { tagline, items } = await readMember(m.id);
      lists[m.id] = { tagline, items };
    }
    return {
      json: { exportedAt: new Date(now()).toISOString(), lists },
      headers: { 'Content-Disposition': `attachment; filename="lista-natale-backup-${new Date(now()).toISOString().slice(0, 10)}.json"` },
    };
  });

  // ---------- dispatcher ----------
  return async function handle(req) {
    try {
      if (passcodeOn() && !env.SESSION_SECRET) throw new HttpError(500, 'missing_env');
      // Basic CSRF protection: state-changing requests must come from our own site.
      if (req.method !== 'GET' && req.origin && req.host) {
        let originHost = '';
        try { originHost = new URL(req.origin).host; } catch { /* bad origin */ }
        if (originHost !== req.host) throw new HttpError(403, 'bad_origin');
      }
      for (const r of routes) {
        if (r.method !== req.method) continue;
        const m = req.path.match(r.re);
        if (!m) continue;
        const s = await readSession(req);
        const out = await r.fn(req, s, m.slice(1));
        return { status: 200, ...out };
      }
      throw new HttpError(404, 'not_found');
    } catch (e) {
      if (e instanceof ValidationError) return { status: 400, json: { error: 'validation', field: e.field, code: e.code } };
      if (e instanceof HttpError) return { status: e.status, json: { error: e.code, ...e.extra } };
      console.error(e);
      return { status: 500, json: { error: 'server' } };
    }
  };
}

/** Parse a Cookie header into an object. */
export function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}
