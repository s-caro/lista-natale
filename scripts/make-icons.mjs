/**
 * make-icons.mjs — renders the PNG icons and the link-preview image from the SVG art.
 * Needs Playwright (only for the developer; the site itself does not).  node scripts/make-icons.mjs
 */
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const pub = join(import.meta.dirname, '..', 'public');
const svg = await readFile(join(pub, 'icons', 'icon.svg'), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage();
async function shot(html, w, h, file) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);
  await page.screenshot({ path: join(pub, file), omitBackground: true });
}
const sized = (s) => svg.replace('<svg ', `<svg width="${s}" height="${s}" `);
await shot(sized(192), 192, 192, 'icons/icon-192.png');
await shot(sized(512), 512, 512, 'icons/icon-512.png');
await shot(`<div style="width:512px;height:512px;background:#0d1c30;display:grid;place-items:center">${sized(400).replace('rx="112"', 'rx="0"')}</div>`, 512, 512, 'icons/icon-maskable-512.png');
await shot(`<div style="width:180px;height:180px;background:#0d1c30">${sized(180).replace('rx="112"', 'rx="0"')}</div>`, 180, 180, 'icons/apple-touch-icon.png');
await browser.close();
