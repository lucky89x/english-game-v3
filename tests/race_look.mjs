// Pictures of the Kart Race (ui/race3d.js) with its real models, without the 3D village. The race is moved on with update(dt) and only the frames one looks
// at are drawn, because this machine has no graphics card (a frame takes a second or more).
//   node tests/race_look.mjs <folder> [level 0-4,…] [track,…]      tracks: village harbor forest desert city dream; default: 1,2,3 village
//   import { openRace } from './race_look.mjs'; const r = await openRace({ level: 2, variant: 'forest', first: true, grade: 6, seed: 3 });
//   Level 4 (the Grand Prix): node tests/race_look.mjs <folder> 4 desert shows both briefings, both races, the look back, the table, the podium. window.FIT(right) chooses in a briefing.
//   r.pass(seconds, { keys: ['ArrowLeft'] | bot: true }) moves on, r.until('g.state === "pit"', most, { bot: true }), r.key('Enter'), r.tap(x, y) (in 560 x 373), r.shot('a.png'), r.state(fn), r.close()
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
export async function openRace({ level = 1, variant = 'village', first = false, helper = false, grade = 6, seed = 1, tier = 1, width = 1000, height = 780, st = null } = {}) {
  const { chromium } = createRequire(import.meta.url)('playwright'), css = (await readFile(join(ROOT, 'index.html'), 'utf8')).match(/<style>[\s\S]*?<\/style>/)[0];
  const page0 = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">{ "imports": { "three": "./vendor/three.module.min.js", "three/addons/": "./vendor/addons/" } }</script>${css}</head><body><script type="module">
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { Arcade } from './src/ui/arcade.js'; import { raceGame3d, loadRaceAssets } from './src/ui/race3d.js'; import { LEVELS, driver } from './src/core/deep/race.js'; import { lvOf } from './src/core/levels.js';
    let s = ${seed} >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const loader = new GLTFLoader(), assets = await loadRaceAssets((name) => loader.loadAsync('./assets/models/' + name + '.glb')); window.RESULT = undefined; const A = new Arcade((g, r) => { window.RESULT = r; }); window.A = A;
    const lv = ${level} ? { id: 'race', level: ${level}, rows: LEVELS, st: lvOf({ mini: { lv: { race: ${JSON.stringify(st || {})} } } }, 'race', LEVELS.length), helper: ${helper}, first: ${first}, grade: ${grade} } : null;
    const g = window.G = raceGame3d({ assets, tier: ${tier}, variant: '${variant}', rnd, lv }), draw = g.draw; g.draw = () => {}; A.start(g); let bot = null, of = null;
    window.FIT = (right = true) => { const p = g.pit, j = p.job(), q = p.trial ? null : p.q[j], o = p.options(); g.key('Digit' + (o.indexOf(right ? (q ? q.a : 'shields') : o.find((k) => k !== (q ? q.a : 'shields'))) + 1)); g.key('Enter'); };
    window.DRAW = () => { A.sharp(); A.ctx.setTransform(A.k, 0, 0, A.k, 0, 0); draw(A.ctx, A.W, A.H, A.t); };
    window.PASS = (sec, o = {}) => { const n = Math.round(sec * 30); for (let i = 0; i < n && A.game; i++) { const h = new Set(o.keys || []); if (o.bot && g.state === 'running') { if (of !== g.sim) { bot = null; of = g.sim; } bot = bot || driver(g.sim, { things: g.things, length: g.length, bend: g.bend, rnd }); const q = bot(1 / 30); if (q.steer) h.add(q.steer > 0 ? 'ArrowRight' : 'ArrowLeft'); if (q.drift) h.add('ArrowDown'); } A.update(1 / 30, h); if (o.until && (0, eval)('(g)=>(' + o.until + ')')(g)) return true; } return !o.until; };
    window.READY = true;
  </script></body></html>`;
  const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') { r.setHeader('content-type', 'text/html'); r.end(page0); return; } const f = normalize(join(ROOT, p)); if (!f.startsWith(ROOT)) throw 0; r.setHeader('content-type', TYPES[extname(f)] || 'application/octet-stream'); r.end(await readFile(f)); } catch { r.statusCode = 404; r.end(); } });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await (await br.newContext({ viewport: { width, height } })).newPage(), errors = []; page.setDefaultTimeout(120000);
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction('window.READY', null, { timeout: 90000 }).catch((e) => { throw new Error('the race did not open: ' + errors.join(' | ') + ' ' + e.message); });
  const box = () => page.evaluate(() => { const r = A.cv.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, A.W, A.H]; });
  return { page, errors, pass: (sec, o = {}) => page.evaluate(([a, b]) => window.PASS(a, b), [sec, o]), until: (what, most = 60, o = {}) => page.evaluate(([a, b]) => window.PASS(a, b), [most, { ...o, until: what }]), key: (code) => page.evaluate((k) => A.key(k), code),
    tap: async (x, y) => { const [l, t, w, h, W, H] = await box(); await page.mouse.click(l + x * w / W, t + y * h / H); }, shot: async (path) => { await page.evaluate(() => window.DRAW()); await page.locator('#arcade .box').screenshot({ path }); }, state: (fn) => page.evaluate(fn), close: async () => { await br.close(); srv.close(); } };
}
/** The whole Grand Prix. good: the right things in race one and in race two. */
export async function cup(variant, out, { good = [true, false], seed = 4, grade = 6, tag = variant + '4', first = true, st = null } = {}) {
  const r = await openRace({ level: 4, variant, seed, first, grade, st }), name = (k) => join(out, `race_${tag}_${k}.png`), fit = async (right, k) => { for (let i = 0; i < 3; i++) { await r.pass(1); if (i === 2) await r.shot(name(k)); await r.page.evaluate((x) => window.FIT(x), right); } };
  if (first) { await r.pass(2); await r.shot(name('00card')); await r.key('Enter'); } await r.pass(1); await r.shot(name('01garage')); await r.key('Enter'); if (first) { await r.pass(1); await r.page.evaluate(() => window.FIT(false)); await r.pass(0.7); await r.shot(name('02try')); await r.key('Enter'); await r.pass(0.7); await r.page.evaluate(() => window.FIT(true)); await r.pass(0.7); await r.key('Enter'); await r.pass(1.2); }
  await r.pass(3); await r.shot(name('03meet')); await r.key('Enter');
  for (const n of [0, 1]) {
    const k = `${n + 1}`; await fit(good[n], k + '1brief'); await r.pass(1.4); await r.shot(name(k + '2ready')); await r.until('g.state === "count"', 5); await r.pass(0.5); await r.shot(name(k + '3count')); await r.until('g.state === "running"', 6); await r.pass(4, { bot: true }); await r.shot(name(k + '4start')); await r.pass(16, { bot: true }); await r.shot(name(k + '5road')); await r.until('g.sim.cup.rush > 0 && g.sim.last > 12 || g.state !== "running"', 120, { bot: true }); await r.pass(1, { bot: true }); await r.shot(name(k + '6rush'));
    await r.until('g.state === "coast"', 160, { bot: true }); await r.pass(1); await r.shot(name(k + '7line')); await r.until('g.state === "pit"', 5); await r.pass(1.2); await r.shot(name(k + '8back')); await r.key('Enter'); await r.pass(1); await r.shot(name(k + '9table0')); await r.pass(2); await r.shot(name(k + '9table')); await r.key('Enter');
  }
  await r.pass(2.2); await r.shot(name('30podium')); await r.pass(3); await r.shot(name('31podium')); await r.key('Enter'); await r.pass(2.5); await r.shot(name('32stars')); const res = await r.state(() => { window.A.key('Enter'); window.PASS(1); return JSON.stringify(window.RESULT); }); console.log(variant, 4, r.errors.length ? r.errors : 'ok', res); await r.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [out = 'race_shots', levels = '1,2,3', tracks = 'village'] = process.argv.slice(2); await mkdir(out, { recursive: true });
  for (const variant of tracks.split(',')) for (const level of levels.split(',').map(Number)) {
    if (level === 4) { await cup(variant, out); continue; } const r = await openRace({ level, variant, seed: 4 }), name = (k) => join(out, `race_${variant}${level}_${k}.png`); await r.shot(name('1garage')); await r.key('Enter'); await r.pass(12, { bot: true }); await r.shot(name('2road'));
    if (level >= 2) { await r.until('g.state === "pit"', 120, { bot: true }); await r.pass(1); await r.shot(name('3pit')); for (let k = 0; k < 2; k++) { await r.state(() => G.key('Digit1')); await r.key('Enter'); await r.pass(1.4); } await r.pass(8, { bot: true }); await r.shot(name('4last')); }
    await r.until('g.state === "finished"', 160, { bot: true }); await r.pass(level ? 2.4 : 1); await r.shot(name('5end')); console.log(variant, level, r.errors.length ? r.errors : 'ok'); await r.close();
  }
}
