/**
 * sheet.js — bottom drawers and full-screen sheets (menu, forms, confirmations).
 * Closes with the X button, a tap on the dark background, the Escape key or the
 * phone's Back gesture. Keeps keyboard focus inside while open.
 */
import { T } from './texts.js';
import { esc } from './util.js';

let current = null;

/** Close the open sheet. Resolves when the browser history is back in place. */
export function closeSheet() {
  return current ? current.close() : Promise.resolve();
}

/**
 * await openSheet({ title, body, foot, full, onClose }) -> { el, close }
 * body/foot are HTML strings (already escaped by the caller).
 */
export async function openSheet({ title, body, foot = '', full = false, onClose }) {
  await closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-back';
  const el = document.createElement('div');
  el.className = `sheet${full ? ' full' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'sheetTitle');
  el.innerHTML = `<div class="sheet-head"><h2 id="sheetTitle">${esc(title)}</h2>
    <button class="x" type="button" data-close aria-label="${esc(T.close)}">×</button></div>
    <div class="sheet-body">${body}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ''}`;
  document.body.append(back, el);
  const opener = document.activeElement;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => { back.classList.add('open'); el.classList.add('open'); });

  // keep the sticky footer above the on-screen keyboard (iOS/Android)
  const vv = window.visualViewport;
  const fit = () => { if (full && vv) el.style.height = `${vv.height}px`; };
  vv?.addEventListener('resize', fit);
  fit();

  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...el.querySelectorAll('button, [href], input, select, textarea')].filter((x) => !x.disabled && x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  };
  const onPop = () => close(true);
  history.pushState({ sheet: true }, '');
  window.addEventListener('popstate', onPop);
  document.addEventListener('keydown', onKey);
  back.addEventListener('click', () => close());
  el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });

  let closed = false;
  function close(fromPop = false) {
    if (closed) return Promise.resolve();
    closed = true;
    current = null;
    window.removeEventListener('popstate', onPop);
    document.removeEventListener('keydown', onKey);
    vv?.removeEventListener('resize', fit);
    let done = Promise.resolve();
    if (!fromPop && history.state?.sheet) {
      done = new Promise((res) => { window.addEventListener('popstate', res, { once: true }); setTimeout(res, 400); });
      history.back();
    }
    document.body.style.overflow = '';
    back.remove();
    el.remove();
    if (opener && document.contains(opener)) opener.focus();
    onClose?.();
    return done;
  }
  setTimeout(() => (el.querySelector('[autofocus]') || el.querySelector('.x')).focus({ preventScroll: true }), 60);
  current = { el, close };
  return current;
}

/** A small "Are you sure?" drawer. Resolves true/false. */
export function confirmSheet(question, yesLabel) {
  return new Promise(async (resolve) => {
    let answer = false;
    const s = await openSheet({
      title: question,
      body: `<div style="display:grid;gap:10px;padding-top:6px">
        <button class="btn block" type="button" data-yes>${esc(yesLabel)}</button>
        <button class="btn ghost block" type="button" data-close>${esc(T.cancel)}</button></div>`,
      onClose: () => resolve(answer),
    });
    s.el.querySelector('[data-yes]').addEventListener('click', () => { answer = true; s.close(); });
  });
}
