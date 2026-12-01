// How heavy is a region to draw: triangles and draw calls of real frames (shadow pass included), at several camera angles,
// on each graphics level. (30/11, phase 2 of the review roadmap: run it before and after a change and compare.)
//   node tests/tris.mjs [regions] [levels] [angles]        e.g.  node tests/tris.mjs village,forest low,medium 4
// Prints one line per region and level: the smallest and largest count over the angles, and the number of meshes shown.
// Without a graphics card a frame takes seconds: village + forest on two levels takes about 15 minutes.
import { serve, open } from './shot.mjs';
const regions = (process.argv[2] || 'village,forest').split(','), levels = (process.argv[3] || 'low,medium').split(','), angles = Number(process.argv[4] || 4);
const { server, url } = await serve(); const { browser, page, logs } = await open(url); page.setDefaultTimeout(900000);
await page.click('#mnew'); await page.fill('#mname', 'An'); await page.click('[data-g="6"]'); await page.click('#mgo');
await page.waitForFunction(() => globalThis.__eq.started, null, { timeout: 900000 });
await page.evaluate(() => { __eq.profile.god = true; __eq.friendsStay = true; __eq.dayNight.force = 13; localStorage.setItem('eq-quality-manual', '1'); });
// one frame's numbers, read after the renderer has drawn a NEW frame with the wanted camera
const frame = (yaw) => page.evaluate(async (yaw) => {
  const eq = globalThis.__eq; eq.cam.yaw = eq.cam.tYaw = yaw;      // tYaw too: the camera glides back to it otherwise
  const seen = () => new Promise((ok) => { const t0 = eq.stats; const tick = () => (eq.stats !== t0 ? ok() : setTimeout(tick, 100)); tick(); });
  await seen(); await seen();
  let meshes = 0; eq.scene.traverse((o) => { if (!(o.isMesh || o.isPoints)) return; for (let p = o; p; p = p.parent) if (!p.visible) return; meshes++; });
  return { tris: eq.stats.tris, calls: eq.stats.calls, meshes };
}, yaw);
for (const region of regions) {
  if (region !== 'village') {
    await page.evaluate((r) => { const p = __eq.profile; p.flags.map2 = true; p.flags.forest_open = true; p.admin = true; return __eq.enterRegion(r); }, region);
    await page.waitForFunction((r) => __eq.region === r && __eq.started, region, { timeout: 900000 });
    // entering a region puts the clock back on the real hour (unless the land has its own): the sun's direction decides what the shadow
    // pass draws, so two runs at different hours of the day could not be compared (01/12: the forest seemed 0.35 million heavier)
    await page.evaluate(() => { if (__eq.dayNight.force == null) __eq.dayNight.force = 13; });
  }
  for (const q of levels) {
    await page.evaluate((q) => __eq.setQuality(q), q); await page.waitForTimeout(3000);
    const rows = []; for (let i = 0; i < angles; i++) rows.push(await frame(i * 2 * Math.PI / angles + 0.4));
    const lo = (k) => Math.min(...rows.map((r) => r[k])), hi = (k) => Math.max(...rows.map((r) => r[k])), M = (n) => (n / 1e6).toFixed(2);
    console.log(`${region} ${q}: triangles ${M(lo('tris'))}-${M(hi('tris'))} M · draw calls ${lo('calls')}-${hi('calls')} · meshes shown ${hi('meshes')}`);
    // the padded spheres of the characters (render/cull.js): no posed mesh may reach outside its sphere (a share above 1 = it could be cut off at the screen edge)
    const reach = await page.evaluate(() => { if (!__eq.cullCheck) return null; const r = __eq.cullCheck().sort((a, b) => b.share - a.share); return { n: r.length, max: r.length ? +r[0].share.toFixed(2) : 0, who: r.slice(0, 3).map((x) => x.name + ' ' + x.share.toFixed(2)).join(', ') }; });
    if (reach) console.log(`  characters with a culling sphere: ${reach.n}, widest pose fills ${reach.max} of its sphere (${reach.who})` + (reach.max > 0.9 ? '  <-- TOO TIGHT' : ''));
  }
}
const bad = logs.filter((l) => /error/i.test(l) && !/KHR_parallel|favicon/.test(l)); console.log(bad.length ? 'console errors:\n' + bad.join('\n') : 'no console errors');
await browser.close(); server.close(); console.log('EXIT ok');
