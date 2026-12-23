// (23/12) Pictures of the own move of each guard of maps 4-12, beat by beat, in the real game:
//   node tests/guard_look.mjs <dir> [desert,sky,…] [quality]
// Six pictures a guard at fixed moments of the game's own clock after the move began (0.3, 0.9, 1.5, 2.2, 3.0, 4.2 s), so a slow machine shows the same as a fast one.
import { serve, open } from './shot.mjs';
const [dir = '.', only = '', quality = 'medium'] = process.argv.slice(2);
const { LAND } = await import('../src/core/regions/lands.js'), lands = only ? only.split(',') : Object.keys(LAND);
const { server, url } = await serve(); const { browser, page } = await open(url, { width: 1280, height: 720 });
page.setDefaultTimeout(600000); await page.click('#mnew'); await page.fill('#mname', 'An'); await page.click('[data-g="6"]'); await page.click('#mgo');
await page.waitForFunction(() => globalThis.__eq.started, null, { timeout: 600000 });
await page.evaluate(async (q) => { __eq.setQuality(q); __eq.friendsStay = true; __eq.dayNight.force = 13; (await import('./src/ui/speech.js')).setVoice(false); const p = __eq.profile; p.god = true; p.stats.level = 70; p.gates = Object.fromEntries([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70].map((g) => [g, true])); p.flags.arrived = true; }, quality);
for (const land of lands) {
  await page.evaluate((l) => { __eq.profile.flags['met_' + l] = true; return __eq.enterRegion(l); }, land); await page.waitForFunction((l) => __eq.region === l && __eq.started, land, { timeout: 600000 });
  for (let k = 0; k < 14 && await page.isVisible('#dialog'); k++) { await page.keyboard.press('KeyE'); await page.waitForTimeout(250); }
  await page.evaluate(async (l) => {
    const { LAND } = await import('./src/core/regions/lands.js'), w = __eq.wild, b = w.bosses.find((x) => x.region === l), at = LAND[l].boss; b.def = { ...b.def, hp: 1e9 }; b.hp = 1e9;
    __eq.teleport(at.x + 1, at.z + 5); __eq.cam.yaw = __eq.cam.tYaw = 0.5; __eq.cam.pitch = __eq.cam.tPitch = 0.5; __eq.cam.dist = __eq.cam.tDist = 11; const show = w.moves.show.bind(w.moves); globalThis.__g = { b, t0: 0, log: [] };
    w.moves.show = (m, d, s, e, p) => { if (e.ev === 'start' && !__g.t0) __g.t0 = w.t; if (__g.t0) __g.log.push(e.ev + '@' + (w.t - __g.t0).toFixed(1)); return show(m, d, s, e, p); };
    clearInterval(globalThis.__a); globalThis.__a = setInterval(() => { b.aggro = 6; }, 100);
  }, land);
  let n = 0; for (const t of [0.3, 0.9, 1.5, 2.2, 3.0, 4.2]) { await page.waitForFunction((t) => __g.t0 && __eq.wild.t - __g.t0 >= t, t, { timeout: 600000 }); await page.evaluate(() => __eq.pause(true)); await page.screenshot({ path: `${dir}/guard_${land}_${n++}.png` }); await page.evaluate(() => __eq.pause(false)); }
  console.log(land, await page.evaluate(() => { clearInterval(globalThis.__a); return __g.b.def.name + ' stands ' + (__g.b.stand || 0).toFixed(2) + ' m: ' + __g.log.join(' '); }), await page.evaluate(() => __eq.errors.join(' | ')));
}
await browser.close(); server.close();
