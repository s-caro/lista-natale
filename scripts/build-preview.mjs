/**
 * build-preview.mjs — builds a self-running preview of the site in ./preview-dist
 * (no server, no database: the server rules run in the browser with example data).
 *   npm run preview   then open preview-dist/index.html through any static server.
 */
import { cp, rm, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, 'preview-dist');
await rm(out, { recursive: true, force: true });
await cp(join(root, 'public'), out, { recursive: true });
await rm(join(out, 'sw.js'));
await mkdir(join(out, 'js', 'server'), { recursive: true });
for (const f of ['core.mjs', 'crypto.mjs', 'validate.mjs', 'seed.mjs', 'store-memory.mjs']) {
  const src = await readFile(join(root, 'server', f), 'utf8');
  // .mjs -> .js so any static host serves them with a JavaScript content type
  const fixed = src.replaceAll("'../public/config.js'", "'../../config.js'").replace(/(from '\.\/[a-z-]+)\.mjs'/g, "$1.js'");
  await writeFile(join(out, 'js', 'server', f.replace('.mjs', '.js')), fixed);
}
const demo = await readFile(join(out, 'js', 'demo-api.js'), 'utf8');
await writeFile(join(out, 'js', 'demo-api.js'), demo.replace(/\.\/server\/([a-z-]+)\.mjs/g, './server/$1.js'));
const html = await readFile(join(out, 'index.html'), 'utf8');
await writeFile(join(out, 'index.html'), html.replace('<script type="module"', '<script>window.WL_DEMO = true;</script>\n  <script type="module"'));
console.log('Preview built in', out);
