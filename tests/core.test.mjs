/**
 * Tests for the rules that matter: who can edit, hidden reservations, backup,
 * input validation, escaping.   Run:  npm test
 */
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp, parseCookies } from '../server/core.mjs';
import { memoryStore } from '../server/store-memory.mjs';
import { validateItem, cleanUrl, validateImageBytes, ValidationError } from '../server/validate.mjs';
import { extractTitle } from '../server/unfurl.mjs';
import { esc, safeUrl } from '../public/js/util.js';

const ENV = { FAMILY_PASSCODE: '2412', SESSION_SECRET: 'test-secret-test-secret-test-secret' };

/** A tiny "browser" with its own cookie jar. */
function client(app) {
  let jar = '';
  return async (method, path, body, extra = {}) => {
    const url = new URL(path, 'https://x.test');
    const res = await app({ method, path: url.pathname, query: url.searchParams, cookies: parseCookies(jar), body: body ?? null, host: 'x.test', ip: '1.2.3.4', ...extra });
    for (const c of res.cookies || []) jar = c.split(';')[0];
    return res;
  };
}

const TEST_SEED = {
  giorgia: [{ title: 'Sciarpa', example: true }, { title: 'Libro' }],
  michele: [{ title: 'Gioco', example: true }],
};

let store, app, anna, giorgia, susanna, anon;
async function as(member) {
  const c = client(app);
  await c('POST', '/api/login', { passcode: '2412' });
  if (member) assert.equal((await c('POST', '/api/me', { member })).status, 200);
  return c;
}

beforeEach(async () => {
  store = memoryStore();
  app = createApp({ store, env: ENV, features: { reservations: true, seedInitialItems: true }, seed: TEST_SEED });
  giorgia = await as('giorgia');
  susanna = await as('susanna');
  anna = await as('michele');
  anon = await as(null);
});

describe('family passcode', () => {
  test('without the passcode nothing is readable', async () => {
    const c = client(app);
    assert.equal((await c('GET', '/api/lists/giorgia')).status, 401);
    assert.equal((await c('GET', '/api/lists')).status, 401);
  });
  test('a wrong passcode is refused, then rate limited', async () => {
    const c = client(app);
    for (let i = 0; i < 10; i++) assert.equal((await c('POST', '/api/login', { passcode: 'nope' })).status, 401);
    assert.equal((await c('POST', '/api/login', { passcode: '2412' })).status, 429);
  });
  test('a forged cookie is ignored', async () => {
    const r = await app({ method: 'GET', path: '/api/lists/giorgia', query: new URLSearchParams(), cookies: { wl_s: 'eyJmIjoxLCJleHAiOjk5OTk5OTk5OTk5OTl9.fake' }, host: 'x.test' });
    assert.equal(r.status, 401);
  });
  test('without FAMILY_PASSCODE (and without SESSION_SECRET) the site is open for reading; editing needs "Chi sei?"', async () => {
    const open = createApp({ store: memoryStore(), env: {}, features: { reservations: true, seedInitialItems: true }, seed: TEST_SEED });
    const visitor = client(open);
    const list = await visitor('GET', '/api/lists/giorgia');
    assert.equal(list.status, 200);
    assert.equal(list.json.reservations, undefined);
    assert.equal((await visitor('GET', '/api/session')).json.passcode, false);
    assert.equal((await visitor('POST', '/api/lists/giorgia/items', { title: 'x' })).status, 401);
    assert.equal((await visitor('POST', '/api/me', { member: 'giorgia' })).status, 200);
    assert.equal((await visitor('POST', '/api/lists/giorgia/items', { title: 'x' })).status, 201);
    assert.equal((await visitor('POST', '/api/me', { member: 'nobody' })).status, 404);
  });
  test('missing environment variables give a clear error', async () => {
    const bad = createApp({ store: memoryStore(), env: { FAMILY_PASSCODE: '1' } }); // a passcode needs SESSION_SECRET
    const r = await bad({ method: 'GET', path: '/api/session', query: new URLSearchParams(), cookies: {}, host: 'x' });
    assert.equal(r.json.error, 'missing_env');
  });
});

describe('"Chi sei?" (no PIN)', () => {
  test('picking a person is remembered and can be changed', async () => {
    const c = await as(null);
    assert.equal((await c('GET', '/api/session')).json.member, null);
    await c('POST', '/api/me', { member: 'stella' });
    assert.equal((await c('GET', '/api/session')).json.member, 'stella');
    await c('POST', '/api/logout');
    assert.equal((await c('GET', '/api/session')).json.member, null);
  });
  test('nothing about PINs is stored', async () => {
    await giorgia('PUT', '/api/lists/giorgia/tagline', { tagline: 'Ciao' });
    const rec = await store.get('member/giorgia');
    assert.deepEqual(Object.keys(rec).sort(), ['items', 'tagline']);
  });
});

describe('who can edit', () => {
  test('the owner can add, edit, move and delete', async () => {
    let r = await giorgia('POST', '/api/lists/giorgia/items', { title: 'Libro', priority: 'must' });
    assert.equal(r.status, 201);
    const id = r.json.items.at(-1).id;
    r = await giorgia('PUT', `/api/lists/giorgia/items/${id}`, { title: 'Libro giallo' });
    assert.equal(r.json.items.at(-1).title, 'Libro giallo');
    r = await giorgia('POST', `/api/lists/giorgia/items/${id}/move`, { dir: -1 });
    assert.equal(r.json.items.at(-2).id, id);
    r = await giorgia('DELETE', `/api/lists/giorgia/items/${id}`);
    assert.ok(!r.json.items.some((i) => i.id === id));
  });
  test('others (and visitors who did not say who they are) cannot change a list', async () => {
    const items = (await giorgia('GET', '/api/lists/giorgia')).json.items;
    const id = items[0].id;
    for (const c of [anna, anon]) {
      assert.ok([401, 403].includes((await c('POST', '/api/lists/giorgia/items', { title: 'x' })).status));
      assert.ok([401, 403].includes((await c('PUT', `/api/lists/giorgia/items/${id}`, { title: 'x' })).status));
      assert.ok([401, 403].includes((await c('DELETE', `/api/lists/giorgia/items/${id}`)).status));
      assert.ok([401, 403].includes((await c('PUT', '/api/lists/giorgia/tagline', { tagline: 'x' })).status));
    }
  });
  test("baby Valentino's list can be edited by Valentino, Giorgia and Stefano only", async () => {
    for (const who of ['valentino', 'giorgia', 'stefano']) {
      const c = await as(who);
      const r = await c('POST', '/api/lists/valentino/items', { title: `Regalo da ${who}` });
      assert.equal(r.status, 201, who);
      assert.equal(r.json.canEdit, true);
    }
    const items = (await susanna('GET', '/api/lists/valentino')).json.items;
    assert.equal(items.length, 3);
    assert.equal((await susanna('POST', '/api/lists/valentino/items', { title: 'x' })).status, 403);
    assert.equal((await susanna('DELETE', `/api/lists/valentino/items/${items[0].id}`)).status, 403);
    const marco = await as('marco');
    assert.equal((await marco('PUT', `/api/lists/valentino/items/${items[0].id}`, { title: 'x' })).status, 403);
    // editors of Valentino are still NOT editors of each other's lists
    const stefano = await as('stefano');
    assert.equal((await stefano('POST', '/api/lists/giorgia/items', { title: 'x' })).status, 403);
  });
  test('requests from another website are refused (CSRF)', async () => {
    const r = await giorgia('POST', '/api/lists/giorgia/items', { title: 'x' }, { origin: 'https://evil.test' });
    assert.equal(r.status, 403);
  });
  test('a list cannot grow forever', async () => {
    for (let i = 0; i < 60; i++) await giorgia('POST', '/api/lists/giorgia/items', { title: `x${i}` });
    const r = await giorgia('POST', '/api/lists/giorgia/items', { title: 'one too many' });
    assert.equal(r.json.error, 'list_full');
  });
});

describe('surprise-safe reservations', () => {
  async function reserveFirst() {
    const id = (await giorgia('GET', '/api/lists/giorgia')).json.items[0].id;
    assert.equal((await anna('POST', `/api/lists/giorgia/items/${id}/reserve`)).status, 200);
    return id;
  }
  test('other members see who reserved', async () => {
    const id = await reserveFirst();
    const r = await susanna('GET', '/api/lists/giorgia');
    assert.deepEqual(r.json.reservations[id], { by: 'Michele', mine: false });
    assert.equal((await anna('GET', '/api/lists/giorgia')).json.reservations[id].mine, true);
  });
  test('the OWNER never receives reservation data', async () => {
    const id = await reserveFirst();
    const r = await giorgia('GET', '/api/lists/giorgia');
    assert.equal(r.json.reservations, undefined);
    assert.ok(!JSON.stringify(r.json).includes('Michele'));
    assert.ok(!JSON.stringify(r.json).includes('michele'));
    assert.ok(!('reserved' in r.json.items.find((i) => i.id === id)));
  });
  test('visitors who did not say who they are do not see reservations', async () => {
    await reserveFirst();
    assert.equal((await anon('GET', '/api/lists/giorgia')).json.reservations, undefined);
  });
  test('the owner cannot reserve on their own list', async () => {
    const id = (await giorgia('GET', '/api/lists/giorgia')).json.items[0].id;
    assert.equal((await giorgia('POST', `/api/lists/giorgia/items/${id}/reserve`)).status, 403);
  });
  test('only the reserver can undo; nobody can steal it', async () => {
    const id = await reserveFirst();
    assert.equal((await susanna('POST', `/api/lists/giorgia/items/${id}/reserve`)).status, 409);
    assert.equal((await susanna('DELETE', `/api/lists/giorgia/items/${id}/reserve`)).status, 403);
    assert.equal((await anna('DELETE', `/api/lists/giorgia/items/${id}/reserve`)).status, 200);
    assert.equal((await susanna('GET', '/api/lists/giorgia')).json.reservations[id], undefined);
  });
  test('the feature can be switched off', async () => {
    const off = createApp({ store, env: ENV, features: { reservations: false, seedInitialItems: true }, seed: TEST_SEED });
    const c = client(off);
    await c('POST', '/api/login', { passcode: '2412' });
    await c('POST', '/api/me', { member: 'michele', pin: '1234' });
    const r = await c('GET', '/api/lists/giorgia');
    assert.equal(r.json.reservations, undefined);
    assert.equal((await c('POST', `/api/lists/giorgia/items/${r.json.items[0].id}/reserve`)).status, 404);
  });
});

describe('backup', () => {
  test('exports every list but never the reservations', async () => {
    const id = (await giorgia('GET', '/api/lists/giorgia')).json.items[0].id;
    await anna('POST', `/api/lists/giorgia/items/${id}/reserve`);
    const backup = (await giorgia('GET', '/api/export')).json;
    assert.equal(backup.lists.giorgia.items.length, 2);
    assert.ok(!JSON.stringify(backup).includes('reserv') && !JSON.stringify(backup).includes('"by"'));
  });
  test('owners delete only their own items', async () => {
    const id = (await susanna('GET', '/api/lists/michele')).json.items[0].id;
    assert.equal((await susanna('DELETE', `/api/lists/michele/items/${id}`)).status, 403);
  });
});

describe('validation and XSS', () => {
  test('title is required and lengths are limited', () => {
    assert.throws(() => validateItem({ title: '  ' }), /title: required/);
    assert.throws(() => validateItem({ title: 'x'.repeat(121) }), /too_long/);
    assert.throws(() => validateItem({ title: 'ok', note: 'x'.repeat(301) }), /too_long/);
    assert.throws(() => validateItem({ title: 'ok', priority: 'urgent' }), /priority/);
  });
  test('only http(s) links are accepted', () => {
    assert.throws(() => cleanUrl('javascript:alert(1)'), ValidationError);
    assert.throws(() => cleanUrl('data:text/html,hi'), ValidationError);
    assert.throws(() => cleanUrl('https://user:pw@shop.it'), ValidationError);
    assert.equal(cleanUrl('https://shop.it/a?b=1'), 'https://shop.it/a?b=1');
    assert.throws(() => validateItem({ title: 'x', image: 'http://insecure.it/a.jpg' }), /image/);
    assert.equal(validateItem({ title: 'x', image: '/api/images/abc123def' }).image, '/api/images/abc123def');
  });
  test('the server rejects a bad item with a 400', async () => {
    const r = await giorgia('POST', '/api/lists/giorgia/items', { title: 'x', url: 'javascript:alert(1)' });
    assert.equal(r.status, 400);
    assert.equal(r.json.field, 'url');
  });
  test('control characters are removed', () => {
    assert.equal(validateItem({ title: 'a\u0000b\u0007c' }).title, 'a b c');
  });
  test('text is escaped before it reaches the page', () => {
    assert.equal(esc('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    assert.equal(esc("it's & <b>"), 'it&#39;s &amp; &lt;b&gt;');
  });
  test('unsafe links never reach an href', () => {
    globalThis.location ??= { href: 'https://x.test/' };
    assert.equal(safeUrl('javascript:alert(1)'), '');
    assert.equal(safeUrl(''), '');
    assert.equal(safeUrl('https://ok.it/'), 'https://ok.it/');
  });
  test('images: real file signature and size limit', () => {
    const jpg = new Uint8Array(100); jpg.set([0xff, 0xd8, 0xff]);
    assert.ok(validateImageBytes('image/jpeg', jpg));
    assert.throws(() => validateImageBytes('image/jpeg', new Uint8Array(100)), /invalid/);
    assert.throws(() => validateImageBytes('image/svg+xml', jpg), /type/);
    const big = new Uint8Array(400 * 1024); big.set([0xff, 0xd8, 0xff]);
    assert.throws(() => validateImageBytes('image/jpeg', big), /too_big/);
  });
  test('image upload needs "Chi sei?" and is served only to the family', async () => {
    const data = Buffer.from([0xff, 0xd8, 0xff, ...new Array(50).fill(1)]).toString('base64');
    assert.equal((await anon('POST', '/api/images', { type: 'image/jpeg', data })).status, 401);
    const r = await giorgia('POST', '/api/images', { type: 'image/jpeg', data });
    assert.equal(r.status, 201);
    assert.equal((await anon('GET', r.json.url)).status, 200);
    assert.equal((await client(app)('GET', r.json.url)).status, 401);
  });
  test('page titles are extracted and decoded for the link autofill', () => {
    assert.equal(extractTitle('<head><title> Sciarpa &amp; guanti </title></head>'), 'Sciarpa & guanti');
    assert.equal(extractTitle('<meta property="og:title" content="Cuffie Blu">'), 'Cuffie Blu');
  });
});
