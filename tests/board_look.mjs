// One board game alone, in the real board (ui/arcade.js), without the 3D world: opens in a few seconds. For looking at a game and playing it by script.
//   import { openBoard } from './board_look.mjs';
//   const b = await openBoard({ file: 'crane', make: 'craneGame', grade: 6, seed: 3 });
//   call: '…' is the whole call for a game with other parameters (M is the module, rnd the seeded chance), file: 'game/x' looks outside src/ui
//   b.page (Playwright page), b.shot('name.png'), b.step(seconds, heldKeys = []) runs the game clock by hand in 1/60 s steps, b.state(fn) reads window.G, b.close()
//   node tests/board_look.mjs <file> <make> <grade> <seed> <seconds> <out.png>      one picture after so many seconds
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp' };
export async function openBoard({ file, make, grade = 6, seed = 1, width = 1000, height = 760, live = false, touch = false, call = '' }) {
  const { chromium } = createRequire(import.meta.url)('playwright'), css = (await readFile(join(ROOT, 'index.html'), 'utf8')).match(/<style>[\s\S]*?<\/style>/)[0];
  const page0 = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">{ "imports": { "three": "./vendor/three.module.min.js", "three/addons/": "./vendor/addons/" } }</script>${css}</head><body><script type="module">
    import { Arcade } from './src/ui/arcade.js'; import * as M from './src/${file.includes('/') ? file : 'ui/' + file}.js';
    import { load, quiet } from './src/ui/art/pics.js'; await load(); window.QUIET = async () => { await quiet(); if (A.game) A.update(0.0001, held); await quiet(); if (A.game) A.update(0.0001, held); };
    let s = ${seed} >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const held = new Set(); window.held = held; window.RESULT = undefined; const A = new Arcade((g, r) => { window.RESULT = r; }); window.A = A; window.G = ${call || `M['${make}'](rnd, ${grade})`}; A.start(window.G);
    addEventListener('keydown', (e) => { held.add(e.code); if (!e.repeat) A.key(e.code); }); addEventListener('keyup', (e) => held.delete(e.code));
    window.STEP = (sec, keys = []) => { const h = new Set(keys); for (let k = 0; k < Math.round(sec * 60) && A.game; k++) A.update(1 / 60, h.size ? h : held); };
    A.update(1 / 60, held); if (${live}) { let last = performance.now(); const loop = (n) => { A.update(Math.min(0.25, (n - last) / 1000), held); last = n; requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
    window.READY = true;
  </script></body></html>`;
  const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') { r.setHeader('content-type', 'text/html'); r.end(page0); return; } const f = normalize(join(ROOT, p)); if (!f.startsWith(ROOT)) throw 0; r.setHeader('content-type', TYPES[extname(f)] || 'application/octet-stream'); r.end(await readFile(f)); } catch { r.statusCode = 404; r.end(); } });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k));
  const br = await chromium.launch(), page = await (await br.newContext({ viewport: { width, height }, hasTouch: touch })).newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction('window.READY', null, { timeout: 20000 }).catch((e) => { throw new Error('the board did not open: ' + errors.join(' | ') + ' ' + e.message); });
  return { page, errors, shot: async (path) => { await page.evaluate(() => window.QUIET()); return page.locator('#arcade .box').screenshot({ path }); }, step: (sec, keys = []) => page.evaluate(([a, b]) => window.STEP(a, b), [sec, keys]), state: (fn) => page.evaluate(fn), close: async () => { await br.close(); srv.close(); } };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, make, grade, seed, sec, out] = process.argv.slice(2), b = await openBoard({ file, make, grade: +grade || 6, seed: +seed || 1 });
  await b.step(+sec || 1); await b.shot(out || 'board.png'); console.log('errors:', b.errors.length ? b.errors : 0); await b.close();
}
