/** screens.mjs — screenshots at phone widths + overflow / tap-target checks. node scripts/screens.mjs <baseUrl> <outDir> */
import { chromium, devices } from 'playwright';
const [base = 'http://localhost:8890/', out = '/tmp/shots', which = 'all'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const widths = which === 'all' ? [320, 375, 390, 430, 768] : [390];
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  for (const [name, hash] of [['home', ''], ['person', '#michele'], ['own', '#susanna']]) {
    await page.goto(base + hash, { waitUntil: 'networkidle' });
    if (hash) { await page.evaluate((h) => { location.hash = h; }, hash.slice(1)); }
    await page.waitForTimeout(1200);
    const info = await page.evaluate(() => {
      const sw = document.documentElement.scrollWidth;
      const small = [...document.querySelectorAll('a,button,select,input:not([type=hidden]):not(.sr-only),textarea')]
        .filter((el) => el.offsetParent && !el.closest('[hidden]'))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 44 || r.height < 44))
        .map(({ el, r }) => `${el.tagName}.${el.className}:${Math.round(r.width)}x${Math.round(r.height)} "${(el.textContent || '').trim().slice(0, 20)}"`);
      return { sw, small: [...new Set(small)].slice(0, 12) };
    });
    console.log(w, name, 'scrollWidth', info.sw, info.sw > w ? 'OVERFLOW' : 'ok', info.small.length ? 'SMALL:' + info.small.join(' | ') : '');
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  if (errs.length) console.log('ERRORS', w, errs.slice(0, 5));
  await ctx.close();
}
await browser.close();
