/**
 * app.js — the whole front end: start-up, routing, tab bar, pages.
 * Routes (in the address, after #):  (empty) = home,  #<member-id> = a person's list,
 * #admin = admin page.  Example: https://your-site.netlify.app/#stella
 */
import { MEMBERS, FEATURES, LIMITS, ADMIN_MEMBER, memberById } from '../config.js';
import { T } from './texts.js';
import { api, ApiError, imageSrc } from './api.js';
import { esc, safeUrl, parsePrice, $, toast, prefersReducedMotion } from './util.js';
import { avatarHTML, AVATAR_DEFS, watchAvatars } from './avatar.js';
import { heroSVG } from './hero.js';
import { ICON } from './icons.js';
import { openSheet, closeSheet, confirmSheet } from './sheet.js';
import { compressImage } from './image.js';

const app = document.getElementById('app');
const state = {
  session: { family: false, member: null, admin: false, pins: {} },
  counts: {},
  lists: {},            // last loaded lists (also kept by the service worker for offline)
  view: { sort: 'custom', filter: 'all', maxPrice: '' },
};
let timer = null;

// ---------------------------------------------------------------- start-up
async function boot() {
  document.body.insertAdjacentHTML('afterbegin', AVATAR_DEFS);
  watchAvatars();
  setupSnow();
  setupOffline();
  if (window.WL_DEMO) setupDemoBar();
  else if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  await refreshSession();
  window.addEventListener('hashchange', route);
  route();
}

async function refreshSession() {
  try {
    state.session = await api('GET', '/session');
  } catch (e) {
    if (e.status === 0) state.session = { ...state.session, family: true, offline: true }; // offline: show the cached lists
  }
}

function setupSnow() {
  let on = true;
  try { on = localStorage.getItem('wl-snow') !== 'off'; } catch { /* private mode */ }
  if (prefersReducedMotion()) on = false;
  document.documentElement.classList.toggle('snow-off', !on);
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('paused', document.hidden));
}
function toggleSnow() {
  const off = !document.documentElement.classList.toggle('snow-off');
  try { localStorage.setItem('wl-snow', off ? 'on' : 'off'); } catch { /* ignore */ }
  renderTabbar();
}

function setupOffline() {
  const bar = document.getElementById('offline');
  const update = () => { bar.hidden = navigator.onLine; };
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  update();
}

async function setupDemoBar() {
  const demo = await import('./demo-api.js');
  const bar = document.getElementById('demo');
  bar.hidden = false;
  bar.innerHTML = `<span>${esc(T.demoBanner)}</span>
    <label>${esc(T.demoViewAs)} <select id="viewAs">
      ${MEMBERS.map((m) => `<option value="${m.id}" ${m.id === 'susanna' ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
      <option value="">— ${esc(T.demoNobody)} —</option></select></label>`;
  $('#viewAs').addEventListener('change', async (e) => {
    await demo.viewAs(e.target.value);
    await refreshSession();
    route();
  });
}

// ---------------------------------------------------------------- routing
function route() {
  clearInterval(timer);
  closeSheet();
  const id = decodeURIComponent(location.hash.slice(1));
  if (!state.session.family) return renderGate();
  renderTabbar(id);
  if (!id) return renderHome();
  if (id === 'admin') return renderAdmin();
  if (memberById(id)) return renderPerson(id);
  app.innerHTML = `<section class="band empty"><p>${esc(T.notFound)}</p><a class="btn" href="#">${esc(T.navHome)}</a></section>`;
}

// ---------------------------------------------------------------- tab bar & menu
function renderTabbar(current = decodeURIComponent(location.hash.slice(1))) {
  const me = state.session.member ? memberById(state.session.member) : null;
  const snowOn = !document.documentElement.classList.contains('snow-off');
  document.getElementById('tabbar').innerHTML = `
    <a class="tab" href="#" ${!current ? 'aria-current="page"' : ''}>${ICON.home}<span>${esc(T.navHome)}</span></a>
    <button class="tab" type="button" data-menu aria-haspopup="dialog">${ICON.family}<span>${esc(T.navFamily)}</span></button>
    ${me
      ? `<a class="tab" href="#${me.id}" ${current === me.id ? 'aria-current="page"' : ''}>${avatarHTML(me, 'sm')}<span>${esc(T.navMine)}</span></a>`
      : `<button class="tab" type="button" data-who>${ICON.gift}<span>${esc(T.navLogin)}</span></button>`}
    <button class="tab" type="button" data-snow aria-pressed="${snowOn}">${ICON.snow}<span>${esc(snowOn ? T.navSnowOn : T.navSnowOff)}</span></button>`;
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-menu],[data-who],[data-snow],[data-go]');
  if (!t) return;
  if (t.matches('[data-menu]')) openMenu();
  else if (t.matches('[data-who]')) openWho();
  else if (t.matches('[data-snow]')) toggleSnow();
  else if (t.matches('[data-go]')) { // a link inside a sheet: close it first, then navigate
    e.preventDefault();
    closeSheet().then(() => { location.hash = t.dataset.go; });
  }
});

function grid9(linkAttr) {
  return `<ul class="grid9">${MEMBERS.map((m) => {
    const n = state.counts[m.id];
    return `<li><a class="card9 ${m.id === state.session.member ? 'me' : ''}" href="#${m.id}" ${linkAttr ? `data-go="${m.id}"` : ''}>
      ${avatarHTML(m)}<span class="nm">${esc(m.name)}</span>
      ${n != null ? `<span class="ct">${esc(T.itemsCount(n))}</span>` : ''}</a></li>`;
  }).join('')}</ul>`;
}

function openMenu() {
  openSheet({
    title: T.menuTitle,
    body: `<a class="menu-home" href="#" data-go="">${ICON.home}${esc(T.navHome)}</a>${grid9(true)}
      ${state.session.adminEnabled ? `<p style="text-align:center;margin:16px 0 0"><a href="#admin" data-go="admin" style="color:var(--ink-2);display:inline-block;padding:12px">${esc(T.adminTitle)}</a></p>` : ''}`,
  });
}

// ---------------------------------------------------------------- gate (family passcode)
function renderGate() {
  document.getElementById('tabbar').innerHTML = '';
  app.innerHTML = `<section class="gate"><form class="gate-card" id="gateForm" novalidate>
    <h1>${esc(T.gateTitle)}</h1><p>${esc(T.gateText)}</p>
    <label class="field"><span>${esc(T.gateLabel)}</span>
      <input id="passcode" name="password" type="password" inputmode="numeric" autocomplete="current-password" autocapitalize="off" required maxlength="40">
    </label>
    <input type="text" name="username" value="famiglia" autocomplete="username" hidden>
    <div class="form-error" id="gateErr" role="alert" hidden></div>
    <button class="btn block" type="submit">${esc(T.gateButton)}</button></form></section>`;
  $('#gateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#gateErr');
    try {
      await api('POST', '/login', { passcode: $('#passcode').value });
      await refreshSession();
      route();
    } catch (ex) {
      err.hidden = false;
      err.textContent = ex.status === 429 ? T.pinLocked : ex.status === 0 ? T.offline : T.gateWrong;
    }
  });
  $('#passcode').focus();
}

// ---------------------------------------------------------------- who are you + PIN
async function openWho(preselect) {
  const s = await openSheet({ title: T.whoTitle, body: `<p style="margin-top:0">${esc(T.whoText)}</p>${grid9(false)}` });
  s.el.querySelector('.grid9').addEventListener('click', (e) => {
    const a = e.target.closest('a.card9');
    if (!a) return;
    e.preventDefault();
    pinStep(s, a.getAttribute('href').slice(1));
  });
  if (preselect) pinStep(s, preselect);
}

function pinStep(sheet, id) {
  const m = memberById(id);
  const isNew = !state.session.pins?.[id];
  sheet.el.querySelector('#sheetTitle').textContent = isNew ? T.pinCreateTitle(m.name) : T.pinEnterTitle(m.name);
  const pinField = (fid, label, ac) => `<label class="field"><span>${esc(label)}</span>
    <input id="${fid}" class="pin-input" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="6" autocomplete="${ac}" required></label>`;
  sheet.el.querySelector('.sheet-body').innerHTML = `<form id="pinForm" novalidate>
    <div style="display:flex;justify-content:center;margin-bottom:10px">${avatarHTML(m, 'lg')}</div>
    <p>${esc(isNew ? T.pinCreateText : T.pinEnterText)}</p>
    <input type="text" name="username" value="${esc(m.name)}" autocomplete="username" hidden>
    ${pinField('pin1', T.pinLabel, isNew ? 'new-password' : 'current-password')}
    ${isNew ? pinField('pin2', T.pinRepeatLabel, 'new-password') : ''}
    <div class="form-error" id="pinErr" role="alert" hidden></div>
    <button class="btn green block" type="submit">${esc(T.pinButton)}</button>
    ${isNew ? '' : `<p style="font-size:15px;color:var(--ink-2)">${esc(T.pinForgot)}</p>`}
  </form>`;
  const pin1 = sheet.el.querySelector('#pin1');
  pin1.focus();
  sheet.el.querySelector('#pinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = sheet.el.querySelector('#pinErr');
    const show = (msg) => { err.hidden = false; err.textContent = msg; };
    const pin = pin1.value.trim();
    if (!/^\d{4,6}$/.test(pin)) return show(T.pinCreateText);
    if (isNew && pin !== sheet.el.querySelector('#pin2').value.trim()) return show(T.pinMismatch);
    try {
      await api('POST', '/me', { member: id, pin });
      await refreshSession();
      await sheet.close();
      if (location.hash.slice(1) === id) route(); else location.hash = id;
    } catch (ex) {
      show(ex.status === 429 ? T.pinLocked : ex.status === 0 ? T.offline : T.pinWrong);
    }
  });
}

// ---------------------------------------------------------------- home
function renderHome() {
  app.innerHTML = `
  <section class="hero" aria-labelledby="heroTitle">
    <div class="garland" aria-hidden="true">${garlandStrip()}</div>
    <div class="hero-text">
      <h1 id="heroTitle">${esc(T.heroTitle)}</h1>
      <p>${esc(T.heroSub)}</p>
    </div>
    <div class="hero-art-wrap">${heroSVG('Una casa innevata di notte, con le finestre accese, lucine colorate sul tetto, un albero di Natale, pacchi regalo e un pupazzo di neve')}</div>
  </section>
  <section class="band snowband" aria-labelledby="cdTitle">
    <p class="lead">${esc(T.welcome)}</p>
    <div class="countdown" id="countdown" aria-live="off"></div>
  </section>
  <section class="band rules" aria-labelledby="rulesTitle">
    <h2 id="rulesTitle">${esc(T.rulesTitle)}</h2>
    <p class="hint">${esc(T.rulesIntro)}</p>
    <ol class="rule-list">${T.rules.filter((r) => (!r.reservations || FEATURES.reservations) && (!r.passcode || state.session.passcode)).map((r) => `
      <li><span class="rule-ic">${ICON[r.icon] || ICON.gift}</span><div><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div></li>`).join('')}</ol>
    <p style="text-align:center;margin-top:22px"><button class="btn gold" type="button" data-menu>${ICON.family}${esc(T.rulesCta)}</button></p>
  </section>
  <footer class="foot">${esc(T.footer)}</footer>`;
  tick();
  timer = setInterval(tick, 1000);
  api('GET', '/lists').then((r) => { state.counts = r.counts; }).catch(() => {}); // item counts for the menu
}

function garlandStrip() {
  const cols = ['#ff3b3b', '#ffd34d', '#3ddc84', '#4da3ff'];
  let d = 'M0 4';
  let bulbs = '';
  for (let i = 0; i < 24; i++) {
    const x = i * 50;
    d += ` Q${x + 25} 16 ${x + 50} 4`;
    bulbs += `<g class="bulb b${i % 3}"><rect x="${x + 23}" y="9" width="4" height="4" fill="#223"/><ellipse cx="${x + 25}" cy="17" rx="4" ry="6" fill="${cols[i % 4]}"/></g>`;
  }
  return `<svg viewBox="0 0 1200 26" preserveAspectRatio="xMinYMin slice"><path d="${d}" stroke="#1d2a1f" stroke-width="2" fill="none"/>${bulbs}</svg>`;
}

/** Countdown to the next 25 December (local time of the phone). */
function tick() {
  const el = document.getElementById('countdown');
  if (!el) return clearInterval(timer);
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() === 25) {
    el.innerHTML = `<h2 id="cdTitle">${esc(T.countdownTitle)}</h2><p class="cd-today">${esc(T.countdownToday)}</p>`;
    return;
  }
  let target = new Date(now.getFullYear(), 11, 25);
  if (now > target) target = new Date(now.getFullYear() + 1, 11, 25);
  let s = Math.floor((target - now) / 1000);
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  const U = T.countdownUnits;
  const box = (v, u) => `<div class="cd-box"><b>${String(v).padStart(2, '0')}</b><span>${esc(u)}</span></div>`;
  el.innerHTML = `<h2 id="cdTitle">${esc(T.countdownTitle)}</h2>
    <div class="cd-grid" role="timer" aria-label="${d} ${esc(U.d)}, ${h} ${esc(U.h)}, ${m} ${esc(U.m)}">${box(d, U.d)}${box(h, U.h)}${box(m, U.m)}${box(s, U.s)}</div>`;
}

// ---------------------------------------------------------------- person page
async function renderPerson(id) {
  const m = memberById(id);
  document.title = `${m.name} · ${T.siteShort}`;
  app.innerHTML = `<header class="p-head">${avatarHTML(m, 'lg')}<h1>${esc(m.name)}</h1><p class="tagline">…</p></header>
    <section class="band snowband" id="listBand" aria-busy="true"><p>…</p></section>`;
  let list = state.lists[id];
  try {
    list = await api('GET', `/lists/${id}`);
    state.lists[id] = list;
  } catch (e) {
    if (e.status === 401) { state.session.family = false; return route(); }
    if (!list) { $('#listBand').innerHTML = `<p class="form-error">${esc(e.status === 0 ? T.offline : T.errGeneric)}</p>`; return; }
  }
  if (location.hash.slice(1) !== id) return; // the user went somewhere else meanwhile
  drawPerson(id, list);
}

function drawPerson(id, list) {
  const m = memberById(id);
  const owner = list.canEdit;
  const head = app.querySelector('.p-head');
  head.innerHTML = `${avatarHTML(m, 'lg')}<h1>${esc(m.name)}</h1>
    <p class="tagline">${esc(list.tagline || T.taglineDefault)}</p>
    <div class="p-actions">
      <button class="btn gold" type="button" id="shareBtn">${ICON.share}${esc(T.share)}</button>
      ${owner ? `<button class="btn ghost" type="button" id="tagBtn">${ICON.edit}${esc(T.taglineEdit)}</button>` : ''}
      ${!state.session.member && list.pinSet === false ? `<button class="btn ghost" type="button" id="claimBtn">${esc(T.pinCreateTitle(m.name))}</button>` : ''}
    </div>`;
  head.querySelector('#shareBtn').addEventListener('click', () => share(m));
  head.querySelector('#tagBtn')?.addEventListener('click', () => editTagline(id, list));
  head.querySelector('#claimBtn')?.addEventListener('click', () => openWho(id));

  const v = state.view;
  let items = list.items.map((it, i) => ({ ...it, pos: i }));
  if (v.filter !== 'all') items = items.filter((it) => it.priority === v.filter);
  if (v.maxPrice) items = items.filter((it) => { const p = parsePrice(it.price); return p == null || p <= Number(v.maxPrice); });
  const price = (it, dir) => parsePrice(it.price) ?? (dir > 0 ? Infinity : -Infinity);
  if (v.sort === 'priority') items.sort((a, b) => (a.priority === b.priority ? a.pos - b.pos : a.priority === 'must' ? -1 : 1));
  if (v.sort === 'priceAsc') items.sort((a, b) => price(a, 1) - price(b, 1));
  if (v.sort === 'priceDesc') items.sort((a, b) => price(b, -1) - price(a, -1));
  const canMove = owner && v.sort === 'custom' && v.filter === 'all' && !v.maxPrice;

  const band = $('#listBand');
  band.setAttribute('aria-busy', 'false');
  const chips = [['all', T.filterAll], ['must', T.filterMust], ['nice', T.filterNice]]
    .map(([k, l]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${v.filter === k}">${esc(l)}</button>`).join('');
  const sortOpts = [['custom', T.sortCustom], ['priority', T.sortPriority], ['priceAsc', T.sortPriceAsc], ['priceDesc', T.sortPriceDesc]]
    .map(([k, l]) => `<option value="${k}" ${v.sort === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const priceOpts = ['', '20', '50', '100', '200'].map((p) => `<option value="${p}" ${v.maxPrice === p ? 'selected' : ''}>${p ? `≤ ${p} €` : esc(T.priceAny)}</option>`).join('');

  band.innerHTML = `
    <div class="toolbar">
      <p class="count" aria-live="polite">${esc(T.itemsCount(list.items.length))}</p>
      ${list.items.length ? `<div class="chips" role="group" aria-label="${esc(T.filterLabel)}">${chips}</div>
      <label class="field"><span>${esc(T.sortLabel)}</span><select id="sortSel">${sortOpts}</select></label>
      <label class="field"><span>${esc(T.priceMaxLabel)}</span><select id="priceSel">${priceOpts}</select></label>` : ''}
    </div>
    ${list.items.length === 0 ? emptyState(owner ? T.emptyOwner : T.emptyOther(m.name))
      : items.length === 0 ? emptyState(T.emptyFilter)
      : `<ul class="items">${items.map((it, i) => itemCard(it, list, { owner, canMove, first: i === 0, last: i === items.length - 1 })).join('')}</ul>`}
    ${!owner && FEATURES.reservations && list.items.length ? `<p class="secret">${ICON.lock.replace('<svg', '<svg style="width:16px;height:16px;display:inline;vertical-align:-2px"')} ${esc(T.secretNote)}</p>` : ''}
    ${owner ? `<p style="text-align:center;margin-top:20px"><button class="btn ghost" type="button" id="logoutBtn">${esc(T.logout)}</button></p>` : ''}`;

  band.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { v.filter = b.dataset.filter; drawPerson(id, list); }));
  band.querySelector('#sortSel')?.addEventListener('change', (e) => { v.sort = e.target.value; drawPerson(id, list); });
  band.querySelector('#priceSel')?.addEventListener('change', (e) => { v.maxPrice = e.target.value; drawPerson(id, list); });
  band.querySelector('#logoutBtn')?.addEventListener('click', async () => { await api('POST', '/logout'); await refreshSession(); route(); });
  band.querySelector('.items')?.addEventListener('click', (e) => onItemAction(e, id, list));

  document.querySelector('.fab')?.remove();
  if (owner) {
    app.insertAdjacentHTML('beforeend', `<button class="btn green fab" type="button" id="addBtn">${ICON.plus}${esc(T.addShort)}</button>`);
    $('#addBtn').setAttribute('aria-label', T.add);
    $('#addBtn').addEventListener('click', () => itemForm(id, null));
  }
}

function emptyState(text) {
  return `<div class="empty"><svg viewBox="0 0 120 90" aria-hidden="true"><rect x="22" y="34" width="76" height="52" rx="4" fill="#c8102e"/><rect x="16" y="24" width="88" height="16" rx="3" fill="#e0283f"/><rect x="54" y="24" width="12" height="62" fill="#f2c14e"/><path d="M60 24c-10-18-26-10-16 0M60 24c10-18 26-10 16 0" stroke="#f2c14e" stroke-width="5" fill="none"/></svg><p>${esc(text)}</p></div>`;
}

function itemCard(it, list, { owner, canMove, first, last }) {
  const shop = safeUrl(it.url);
  const img = it.image ? imageSrc(it.image) : '';
  const res = list.reservations?.[it.id];
  const reserveUI = !owner && FEATURES.reservations
    ? (!state.session.member
      ? `<button class="btn ghost" type="button" data-act="login">${esc(T.reserveLogin)}</button>`
      : res
        ? `<p class="reserved">🎁 ${esc(res.mine ? T.reservedByMe : T.reservedBy(res.by))}</p>${res.mine ? `<button class="btn ghost" type="button" data-act="unreserve">${esc(T.unreserve)}</button>` : ''}`
        : `<button class="btn" type="button" data-act="reserve">${ICON.gift}${esc(T.reserve)}</button>`)
    : '';
  return `<li class="item ${it.priority === 'must' ? 'must' : ''}" data-id="${esc(it.id)}">
    <div>
      <h3>${esc(it.title)}</h3>
      <div class="meta">
        <span class="badge ${it.priority === 'must' ? 'must' : ''}">${esc(it.priority === 'must' ? T.mustHave : T.niceToHave)}</span>
        ${it.price ? `<span class="price">${esc(it.price)}${/€|eur/i.test(it.price) ? '' : ' €'}</span>` : ''}
        ${it.example ? `<span class="badge ex">${esc(T.example)}</span>` : ''}
      </div>
      ${shop ? `<a class="shop" href="${esc(shop)}" target="_blank" rel="noopener noreferrer nofollow">${esc(T.openShop)} ↗</a>` : ''}
    </div>
    ${img ? `<img class="thumb" src="${esc(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="76" height="76">` : '<span></span>'}
    ${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}
    <div class="row">
      ${owner ? `
        <button class="btn green" type="button" data-act="edit">${ICON.edit}${esc(T.edit)}</button>
        ${canMove ? `<button class="btn ghost icon" type="button" data-act="up" aria-label="${esc(T.moveUp)}: ${esc(it.title)}" ${first ? 'disabled' : ''}>${ICON.up}</button>
        <button class="btn ghost icon" type="button" data-act="down" aria-label="${esc(T.moveDown)}: ${esc(it.title)}" ${last ? 'disabled' : ''}>${ICON.down}</button>` : ''}
        <button class="btn ghost icon" type="button" data-act="delete" aria-label="${esc(T.delete)}: ${esc(it.title)}">${ICON.trash}</button>`
      : reserveUI}
      ${!owner && list.canDeleteAny ? `<button class="btn ghost icon" type="button" data-act="delete" aria-label="${esc(T.delete)} (${esc(T.adminTag)}): ${esc(it.title)}">${ICON.trash}</button>` : ''}
    </div>
  </li>`;
}

async function onItemAction(e, id, list) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const itemId = b.closest('.item').dataset.id;
  const act = b.dataset.act;
  if (act === 'login') return openWho();
  if (act === 'edit') return itemForm(id, list.items.find((i) => i.id === itemId));
  if (!navigator.onLine && !window.WL_DEMO) return toast(T.offline);
  try {
    let next;
    if (act === 'delete') {
      if (!(await confirmSheet(T.confirmDelete, T.yesDelete))) return;
      next = await api('DELETE', `/lists/${id}/items/${itemId}`);
    }
    if (act === 'up' || act === 'down') next = await api('POST', `/lists/${id}/items/${itemId}/move`, { dir: act === 'up' ? -1 : 1 });
    if (act === 'reserve') next = await api('POST', `/lists/${id}/items/${itemId}/reserve`);
    if (act === 'unreserve') next = await api('DELETE', `/lists/${id}/items/${itemId}/reserve`);
    if (next) {
      state.lists[id] = next;
      drawPerson(id, next);
      const again = app.querySelector(`.item[data-id="${CSS.escape(itemId)}"] [data-act="${act}"]`);
      again?.focus();
    }
  } catch (ex) {
    toast(errorText(ex));
  }
}

function errorText(ex) {
  if (ex.status === 0) return T.offline;
  if (ex.status === 403) return T.errForbidden;
  if (ex.data?.error === 'list_full') return T.errFull;
  if (ex.status === 400) return T.errValidation;
  return T.errGeneric;
}

async function share(m) {
  const url = `${location.origin}${location.pathname}#${m.id}`;
  const data = { title: T.shareText(m.name), text: T.shareText(m.name), url };
  if (navigator.share && !window.WL_DEMO) {
    try { await navigator.share(data); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast(T.linkCopied); } catch { toast(url); }
}

async function editTagline(id, list) {
  const s = await openSheet({
    title: T.taglineEdit,
    body: `<form id="tagForm"><label class="field"><span>${esc(T.taglineLabel)}</span>
      <input id="tagIn" type="text" maxlength="${LIMITS.tagline}" value="${esc(list.tagline)}" autocapitalize="sentences" autocomplete="off" enterkeyhint="done" autofocus></label>
      <button class="btn green block" type="submit">${esc(T.save)}</button></form>`,
  });
  s.el.querySelector('#tagForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const next = await api('PUT', `/lists/${id}/tagline`, { tagline: s.el.querySelector('#tagIn').value });
      state.lists[id] = next;
      await s.close();
      drawPerson(id, next);
      toast(T.saved);
    } catch (ex) { toast(errorText(ex)); }
  });
}

// ---------------------------------------------------------------- add / edit form (full-screen sheet)
async function itemForm(id, item) {
  const it = item || { title: '', url: '', price: '', note: '', priority: 'nice', image: '' };
  const f = (name, label, input, hint = '') => `<label class="field" data-f="${name}"><span>${label}</span>${input}${hint ? `<div class="hint">${esc(hint)}</div>` : ''}<div class="msg" hidden></div></label>`;
  const opt = ` <small>(${esc(T.optional)})</small>`;
  const s = await openSheet({
    full: true,
    title: item ? T.formEditTitle : T.formAddTitle,
    body: `<form id="itemForm" novalidate>
      <div class="form-error" id="formErr" role="alert" hidden></div>
      ${f('url', esc(T.fLink) + opt, `<input name="url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${LIMITS.url}" placeholder="${esc(T.fLinkPh)}" value="${esc(it.url)}">`, T.fLinkHint)}
      ${f('title', esc(T.fTitle), `<input name="title" type="text" required maxlength="${LIMITS.title}" autocomplete="off" autocapitalize="sentences" enterkeyhint="next" placeholder="${esc(T.fTitlePh)}" value="${esc(it.title)}">`)}
      ${f('price', esc(T.fPrice) + opt, `<input name="price" type="text" inputmode="decimal" autocomplete="off" maxlength="${LIMITS.price}" placeholder="${esc(T.fPricePh)}" value="${esc(it.price)}">`)}
      ${f('note', esc(T.fNote) + opt, `<textarea name="note" maxlength="${LIMITS.note}" autocapitalize="sentences" placeholder="${esc(T.fNotePh)}">${esc(it.note)}</textarea>`)}
      <fieldset class="field" style="border:0;padding:0"><legend style="font-weight:600;margin-bottom:6px">${esc(T.fPriority)}</legend>
        <div class="seg">
          <label><input type="radio" name="priority" value="must" ${it.priority === 'must' ? 'checked' : ''}><span>${esc(T.mustHave)}</span></label>
          <label><input type="radio" name="priority" value="nice" ${it.priority !== 'must' ? 'checked' : ''}><span>${esc(T.niceToHave)}</span></label>
        </div></fieldset>
      <div class="field" data-f="image"><span>${esc(T.fImage)}${opt}</span>
        <label class="btn ghost block" style="color:var(--green)">${esc(T.fImagePick)}<input id="imgFile" type="file" accept="image/*" class="sr-only"></label>
        <label class="field" style="margin:10px 0 0"><span style="font-weight:400">${esc(T.fImageUrl)}</span>
          <input name="image" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${LIMITS.url}" placeholder="https://…" value="${esc(it.image.startsWith('/api/') ? '' : it.image)}"></label>
        <div class="img-prev" id="imgPrev"></div><div class="msg" hidden></div>
      </div>
    </form>`,
    foot: `<button class="btn green block" type="submit" form="itemForm" id="saveBtn">${esc(T.save)}</button>`,
  });
  const form = s.el.querySelector('#itemForm');
  let ownImage = it.image.startsWith('/api/') ? it.image : '';
  const prev = s.el.querySelector('#imgPrev');
  const showPrev = (src) => {
    prev.innerHTML = src ? `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer"><button class="btn ghost" type="button" id="imgRm">${esc(T.fImageRemove)}</button>` : '';
    prev.querySelector('#imgRm')?.addEventListener('click', () => { ownImage = ''; form.image.value = ''; showPrev(''); });
  };
  showPrev(ownImage ? imageSrc(ownImage) : safeUrl(it.image));

  // paste a shop link -> try to fill the title
  form.url.addEventListener('change', async () => {
    const url = safeUrl(form.url.value.trim());
    if (!url || form.title.value.trim()) return;
    try {
      const r = await api('GET', `/unfurl?url=${encodeURIComponent(url)}`);
      if (r.title && !form.title.value.trim()) { form.title.value = r.title; toast(T.titleFetched); }
    } catch { /* not important */ }
  });
  form.image.addEventListener('change', () => { if (form.image.value) { ownImage = ''; showPrev(safeUrl(form.image.value)); } });
  s.el.querySelector('#imgFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const msg = s.el.querySelector('[data-f="image"] > .msg');
    msg.hidden = false; msg.textContent = T.fImageWorking;
    try {
      const small = await compressImage(file);
      const r = await api('POST', '/images', { type: small.type, data: small.data });
      ownImage = r.url;
      form.image.value = '';
      showPrev(small.preview);
      msg.hidden = true;
    } catch (ex) {
      msg.textContent = ex.message === 'type' ? T.fImageBadType : ex.message === 'too_big' ? T.fImageTooBig : errorText(ex);
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.querySelectorAll('.field.err').forEach((x) => { x.classList.remove('err'); x.querySelector('.msg').hidden = true; });
    const data = {
      title: form.title.value.trim(), url: form.url.value.trim(), price: form.price.value.trim(),
      note: form.note.value.trim(), priority: form.priority.value, image: ownImage || form.image.value.trim(),
    };
    const fail = (field, text) => {
      const box = form.querySelector(`[data-f="${field}"]`) || form.querySelector('[data-f="title"]');
      box.classList.add('err');
      const m = box.querySelector('.msg'); m.hidden = false; m.textContent = text;
      box.querySelector('input,textarea')?.focus();
    };
    if (!data.title) return fail('title', T.errTitle);
    if (data.url && !safeUrl(data.url)) return fail('url', T.errUrl);
    if (!navigator.onLine && !window.WL_DEMO) { const fe = s.el.querySelector('#formErr'); fe.hidden = false; fe.textContent = T.offline; return; }
    const btn = s.el.querySelector('#saveBtn');
    btn.disabled = true; btn.textContent = T.saving;
    try {
      const next = item ? await api('PUT', `/lists/${id}/items/${item.id}`, data) : await api('POST', `/lists/${id}/items`, data);
      state.lists[id] = next;
      await s.close();
      drawPerson(id, next);
      toast(T.saved);
    } catch (ex) {
      btn.disabled = false; btn.textContent = T.save;
      if (ex.data?.field) fail(ex.data.field, ex.data.code === 'too_long' ? T.errTooLong : ex.data.field === 'url' || ex.data.field === 'image' ? T.errUrl : T.errValidation);
      else { const fe = s.el.querySelector('#formErr'); fe.hidden = false; fe.textContent = errorText(ex); }
    }
  });
  if (!item) setTimeout(() => form.url.focus({ preventScroll: true }), 80);
}

// ---------------------------------------------------------------- admin
async function renderAdmin() {
  document.title = `${T.adminTitle} · ${T.siteShort}`;
  if (!state.session.admin) {
    app.innerHTML = `<section class="gate"><form class="gate-card" id="admForm">
      <h1>${esc(T.adminTitle)}</h1><p>${esc(T.adminText)}</p>
      <input type="text" name="username" value="admin" autocomplete="username" hidden>
      <label class="field"><span>${esc(T.adminPinLabel)}</span><input id="admPin" class="pin-input" type="password" inputmode="numeric" autocomplete="current-password" maxlength="20" required></label>
      <div class="form-error" id="admErr" role="alert" hidden></div>
      <button class="btn block" type="submit">${esc(T.adminLogin)}</button></form></section>`;
    $('#admForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try { await api('POST', '/admin/login', { pin: $('#admPin').value }); await refreshSession(); route(); }
      catch (ex) { const er = $('#admErr'); er.hidden = false; er.textContent = ex.status === 429 ? T.pinLocked : T.pinWrong; }
    });
    return;
  }
  app.innerHTML = `<header class="p-head"><h1>${esc(T.adminTitle)}</h1><p class="tagline">${esc(T.adminCanDelete)}</p></header>
    <section class="band snowband"><ul class="admin-list">${MEMBERS.map((m) => `<li>${avatarHTML(m, 'sm')}
      <span class="who"><b>${esc(m.name)}</b><small>${esc(state.session.pins[m.id] ? T.adminPinSet : T.adminPinNotSet)}</small></span>
      <button class="btn ghost" type="button" data-reset="${m.id}" ${state.session.pins[m.id] ? '' : 'disabled'}>${esc(T.adminReset)}</button></li>`).join('')}</ul>
      <div style="display:grid;gap:12px;margin-top:20px">
        ${window.WL_DEMO ? '' : `<a class="btn green block" href="/api/admin/export" download>${esc(T.adminBackup)}</a>`}
        <button class="btn gold block" type="button" id="rmEx">${esc(T.adminRemoveExamples)}</button>
        <button class="btn ghost block" type="button" id="admOut">${esc(T.adminLogout)}</button></div></section>`;
  app.querySelector('.admin-list').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-reset]');
    if (!b) return;
    const m = memberById(b.dataset.reset);
    if (!(await confirmSheet(`${T.adminReset}: ${m.name}?`, T.adminReset))) return;
    try { await api('POST', '/admin/reset-pin', { member: m.id }); await refreshSession(); renderAdmin(); toast(T.adminResetDone(m.name)); }
    catch (ex) { toast(errorText(ex)); }
  });
  $('#rmEx').addEventListener('click', async () => {
    if (!(await confirmSheet(`${T.adminRemoveExamples}?`, T.yesDelete))) return;
    try { const r = await api('POST', '/admin/remove-examples'); state.lists = {}; toast(T.adminExamplesRemoved(r.removed)); }
    catch (ex) { toast(errorText(ex)); }
  });
  $('#admOut').addEventListener('click', async () => { await api('POST', '/admin/logout'); await refreshSession(); location.hash = ''; });
}

boot();
