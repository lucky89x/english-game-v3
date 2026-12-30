// Review shots of whole maps (12/12, "vào vai nhà phê bình game, rà soát toàn bộ các map"): for each region two aerial views and
// ground views at the arrival point, every hunting ground and a few landmarks, glued into contact sheets of six.
//   node tests/critic.mjs <out-dir> [region,region…] [low|medium|high]
// Without a graphics card: about 4-6 minutes a region. Monsters and people stay visible; the HUD is hidden in the aerial views only.
import { serve, open } from './shot.mjs';
import * as L from '../src/core/layout.js';
import { ZONES } from '../src/core/zones.js';
import fs from 'node:fs'; import path from 'node:path';
const [out = 'critic', only, quality = 'medium', views] = process.argv.slice(2), viewFilter = views ? views.split(',') : null;      // views: name prefixes, e.g. air,arrive
const ALL = ['village', 'harbor', 'forest', 'desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream'];
const regions = only ? only.split(',') : ALL; fs.mkdirSync(out, { recursive: true });
/** The views of a region: [name, x, z, yaw, pitch, dist]. */
const W = await import('../src/core/world.js');
function viewsOf(r) {
  const R = L.REGIONS[r], sp = R.SPAWN, v = [], away = (x, z) => Math.atan2(x, z);      // the camera stands on the outer side and looks towards the middle
  v.push(['air_top', 0, 0, 0, 1.25, 150], ['air_south', 0, 20, 0, 0.9, 70], ['air_north', 0, -20, Math.PI, 0.9, 70], ['air_east', 30, 0, Math.PI / 2, 0.75, 60], ['air_west', -30, 0, -Math.PI / 2, 0.75, 60]);
  v.push(['arrive', sp.x, sp.z, away(sp.x, sp.z), 0.28, 9], ['arrive_back', sp.x, sp.z, away(sp.x, sp.z) + Math.PI, 0.28, 9]);
  for (const z of ZONES[r] || []) v.push(['hunt_' + z.id, z.x, z.z, away(z.x, z.z), 0.34, 13]);
  for (const l of (R.LANDMARKS || []).slice(0, 8)) { const [x, z] = l.spot || [l.x, l.z + 4]; v.push(['at_' + l.id, x, z, away(x - l.x, z - l.z) || 0, 0.26, 11]); }
  // (18/12, turn 131) the gates at the edge of the map: from the road just inside, looking out through the arch at the land beyond
  for (const g of W.gatesOf(r)) { const mx = (g.x + g.arrive[0] * 2) / 3, mz = (g.z + g.arrive[1] * 2) / 3; v.push(['gate_' + g.to, mx, mz, g.a + Math.PI, 0.2, 13]); }
  // (29/12) what the child sees on coming through each gate: the camera behind the hero on the gate's side, as main.js sets it (world.js arrivalFrom) (two faults hid from the other views)
  for (const g of W.gatesOf(r)) v.push(['from_' + g.to, g.arrive[0], g.arrive[1], g.a, 0.5, 9.5]);
  if (process.env.VIEWS) return JSON.parse(process.env.VIEWS);      // [[name, x, z, yaw, pitch, dist], …]: only these views (a name starting with air_ flies free)
  return v.filter((q) => /^(gate|from)_/.test(q[0])).concat(v.filter((q) => !/^(gate|from)_/.test(q[0])).slice(0, 18)).filter((q) => !viewFilter || viewFilter.some((f) => q[0].startsWith(f)));
}
const { server, url } = await serve(); const { browser, page, logs } = await open(url, { width: 960, height: 540 }); page.setDefaultTimeout(900000);
await page.click('#mnew'); await page.fill('#mname', 'An'); await page.click('[data-g="6"]'); await page.click('#mgo');
await page.waitForFunction(() => globalThis.__eq.started, null, { timeout: 900000 });
// HOUR=20.5 photographs the evening (30/12)
await page.evaluate(([q, hour]) => { __eq.profile.god = true; __eq.friendsStay = true; __eq.dayNight.force = +(hour ?? 13); localStorage.setItem('eq-quality-manual', '1'); __eq.setQuality(q); const p = __eq.profile; p.flags.map2 = true; p.flags.forest_open = true; p.admin = true; }, [quality, process.env.HOUR]);
const seen = () => page.evaluate(async () => { const eq = globalThis.__eq; const one = () => new Promise((ok) => { const t0 = eq.stats; const tick = () => (eq.stats !== t0 ? ok() : setTimeout(tick, 100)); tick(); }); await one(); await one(); await one(); });
for (const r of regions) {
  if (r !== 'village' || await page.evaluate(() => __eq.region !== 'village')) { await page.evaluate((r) => __eq.enterRegion(r), r); await page.waitForFunction((r) => __eq.region === r && __eq.started, r, { timeout: 900000 }); await page.evaluate(() => { if (__eq.dayNight.force == null) __eq.dayNight.force = 13; }); }
  // entering a land puts its own hour (or the clock of the machine) back: the hour is set again before every photo
  const hour = L.REGIONS[r].hour ?? +(process.env.HOUR || 13);
  await page.evaluate(() => { for (const id of ['clue', 'prompt']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
  const files = [];
  for (const [name, x, z, yaw, pitch, dist] of viewsOf(r)) {
    await page.evaluate(([x, z, yaw, pitch, dist, air]) => { const g = __eq; g.noPeek = air; g.noGates = true; if (g.ui && g.ui.busy && g.ui.close) g.ui.close(); g.cam.free = air; g.cam.maxPitch = 1.3; for (const id of ['hud', 'mapbox', 'gear', 'skillbar', 'manabar']) { const e = document.getElementById(id); if (e) e.style.visibility = air ? 'hidden' : ''; } g.teleport(x, z); g.player.yaw = yaw + Math.PI; g.cam.yaw = g.cam.tYaw = yaw; g.cam.pitch = g.cam.tPitch = pitch; g.cam.dist = g.cam.tDist = g.cam.cur = dist; }, [x, z, yaw, pitch, dist, name.startsWith('air')]);
    await page.evaluate((h) => { const d = __eq.dayNight; d.force = h; d.scanT = 100; }, hour);
    await seen(); const f = path.join(out, `${r}_${name}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 82 }); files.push([name, f]);
  }
  // contact sheets of six (a second page that draws no WebGL)
  const sheet = await browser.newPage({ viewport: { width: 1920, height: 1130 } });
  for (let i = 0, n = 1; i < files.length; i += 6, n++) {
    const cells = files.slice(i, i + 6).map(([name, f]) => `<div style="position:relative"><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}" style="width:640px;height:360px;display:block"><b style="position:absolute;left:4px;top:2px;color:#fff;background:#000a;font:14px sans-serif;padding:1px 5px">${r} · ${name}</b></div>`).join('');
    await sheet.setContent(`<body style="margin:0;background:#222"><div style="display:grid;grid-template-columns:repeat(3,640px);gap:2px">${cells}</div></body>`);
    await sheet.screenshot({ path: path.join(out, `sheet_${r}_${n}.jpg`), type: 'jpeg', quality: 80, clip: { x: 0, y: 0, width: 1924, height: Math.ceil(Math.min(6, files.length - i) / 3) * 362 } });
  }
  await sheet.close();
  console.log(`${r}: ${files.length} views, stats ${JSON.stringify(await page.evaluate(() => ({ tris: __eq.stats.tris, calls: __eq.stats.calls })))}`);
}
const bad = logs.filter((l) => /error/i.test(l) && !/KHR_parallel|favicon|ReadPixels/.test(l)); console.log(bad.length ? 'console errors:\n' + bad.slice(0, 12).join('\n') : 'no console errors');
await browser.close(); server.close(); console.log('EXIT ok');
