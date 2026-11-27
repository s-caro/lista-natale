/** deliverable-shots.mjs — 390 px screenshots for the docs + the link-preview image (og-image.png). */
import { chromium } from 'playwright';
const [base = 'http://localhost:8890/', out = 'docs/screenshots'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const css = '#demo{display:none!important} body{position:relative} .tabbar{position:absolute!important} .fab{position:absolute!important;bottom:calc(var(--tab-h) + 14px)!important}';
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const p = await ctx.newPage();
for (const [name, hash] of [['home', ''], ['person-ludovica', 'ludovica'], ['empty-michele', 'michele'], ['own-list-susanna', 'susanna']]) {
  await p.goto(base);
  await p.waitForSelector('.rule-list');
  if (hash) await p.evaluate((h) => { location.hash = h; }, hash);
  await p.waitForTimeout(900);
  await p.addStyleTag({ content: css });
  await p.screenshot({ path: `${out}/${name}-390.png`, fullPage: true });
}
await p.evaluate(() => { location.hash = 'susanna'; });
await p.waitForTimeout(500);
await p.click('#addBtn');
await p.waitForTimeout(500);
await p.screenshot({ path: `${out}/add-form-390.png` });
const og = await b.newPage({ viewport: { width: 1200, height: 630 } });
await og.goto(base);
await og.waitForSelector('.hero');
await og.addStyleTag({ content: '#demo,.tabbar,.snow{display:none!important} body{padding-top:0!important} .garland{top:0!important} .hero-art-wrap{max-height:420px!important}' });
await og.waitForTimeout(500);
await og.screenshot({ path: 'public/og-image.png' });
await b.close();
