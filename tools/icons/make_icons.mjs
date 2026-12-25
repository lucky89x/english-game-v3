// The pictures of everything a shop sells or the bag shows (assets/ui/icons/<id>.webp, 128 px) and the portraits of the merchants of maps 4-12
// (assets/ui/keeper_<name>.webp), photographed from the game's own models. Run it again after a change of a model, of core/gearlooks.js or of a merchant's
// clothes:   node tools/icons/make_icons.mjs [items] [faces] [heroes] [id,id,…]      (nothing = all; about 2 minutes without a graphics card; needs python3 with Pillow)
import { chromium } from 'playwright';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve } from '../../tests/shot.mjs';
import { iconIds, FACES, iconPath, facePath, HERO_FILES, heroPath } from '../../src/core/icons.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), args = process.argv.slice(2), out = process.env.OUT || root;
const all = !args.length, ids = args.filter((a) => !['items', 'faces', 'heroes'].includes(a)).flatMap((a) => a.split(','));
const items = all || args.includes('items') ? iconIds() : iconIds().filter((id) => ids.includes(id)), faces = all || args.includes('faces') ? FACES : FACES.filter((n) => ids.includes(n));
const heads = all || args.includes('heroes') ? Object.keys(HERO_FILES) : Object.keys(HERO_FILES).filter((n) => ids.includes(n));      // (25/12, turn 158) the children's own heroes
const { server, url } = await serve();
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
let bad = 0;
try {
  const page = await browser.newPage(); page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => { console.log('page:', e.message); }); page.on('console', (m) => { if (m.type() === 'error') console.log(m.text()); });
  await page.route('**/icons-studio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="importmap">{ "imports": { "three": "./vendor/three.module.min.js", "three/addons/": "./vendor/addons/" } }</script><script type="module">import * as I from "./tools/icons/render.js"; window.I = I;</script>' }));
  await page.goto(url + 'icons-studio.html'); await page.waitForFunction(() => window.I);
  const put = async (file, make) => { try { const d = await make(); const f = path.isAbsolute(file) ? file : path.join(out, file); if (!d.startsWith(f.endsWith('.png') ? 'data:image/png' : 'data:image/webp')) throw new Error('no picture'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); } catch (e) { bad += 1; console.log('FAILED', file, e.message.split('\n')[0]); } };
  const raw = fs.mkdtempSync(path.join(os.tmpdir(), 'eq-icons-')), dir = path.join(out, path.dirname(iconPath('x'))); fs.mkdirSync(dir, { recursive: true });
  for (const id of items) await put(path.join(raw, id + '.png'), () => page.evaluate((x) => window.I.picture(x), id));
  if (items.length) { const r = spawnSync('python3', [path.join(root, 'tools/icons/pack.py'), raw, dir], { stdio: 'inherit' }); if (r.status !== 0) bad += 1; } fs.rmSync(raw, { recursive: true });
  if (faces.length) await page.evaluate(async () => { window.F = await import('./tools/icons/faces.js'); });
  for (const n of faces) await put(facePath(n), () => page.evaluate((x) => window.F.portrait(x), n));
  if (heads.length) await page.evaluate(async () => { window.P = await import('./tools/icons/heroes.js'); });
  for (const n of heads) await put(heroPath(n), () => page.evaluate((x) => window.P.head(x), n));
  console.log(`${items.length} pictures, ${faces.length} portraits, ${heads.length} heroes, ${bad} failed`);
} finally { await browser.close(); server.close(); }
process.exit(bad ? 1 : 0);
