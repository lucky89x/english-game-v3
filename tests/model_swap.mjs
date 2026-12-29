// (29/12) The village and forest monsters start as code-built shapes; their Blender models come in later and take their place. A slow
// computer is imitated here (one model is held back): the child goes near some hunting grounds before the models are in and walks away
// again. Every monster must then show its new body, keep its level tag and move as its model should. node tests/model_swap.mjs
import { serve, open } from './shot.mjs';
let failed = 0;
const check = (ok, name) => { if (!ok) failed++; console.log((ok ? 'PASS: ' : 'FAIL: ') + name); };
const { server, url } = await serve(); const { browser, page, logs } = await open(url, { width: 960, height: 540 }); page.setDefaultTimeout(900000);
let release; const held = new Promise((ok) => { release = ok; });
await page.route('**/assets/models/mob_golem_lava.glb', async (route) => { await held; await route.continue(); });
await page.click('#mnew'); await page.fill('#mname', 'An'); await page.click('[data-g="6"]'); await page.click('#mgo');
await page.waitForFunction(() => globalThis.__eq.started, null, { timeout: 900000 });
await page.evaluate(() => { __eq.profile.god = true; __eq.friendsStay = true; });
const frames = (n) => page.evaluate(async (n) => { for (let i = 0; i < n; i++) { const t0 = __eq.stats; await new Promise((ok) => { const tick = () => (__eq.stats !== t0 ? ok() : setTimeout(tick, 100)); tick(); }); } }, n);
const near = async (kind) => { await page.evaluate((kind) => { const m = __eq.wild.mobs.find((m) => m.region === 'village' && m.kind === kind); __eq.teleport(m.home.x + 5, m.home.z); }, kind); await frames(6); };
for (const k of ['red', 'golem', 'slime']) await near(k);
await page.evaluate(() => __eq.teleport(0, 12)); await frames(4);      // back in the middle of the village: the fields fall asleep
check(await page.evaluate(() => !__eq.wild.mobs.some((m) => m.region === 'village' && m.mixer)), 'the models are not in yet (the slow computer)');
release();
await page.waitForFunction(() => __eq.wild.mobs.some((m) => m.region === 'village' && m.mixer), null, { timeout: 900000 });
for (const k of ['red', 'golem']) {
  await near(k);
  const s = await page.evaluate((k) => { const v = __eq.wild.mobs.filter((m) => m.region === 'village' && m.kind === k && !m.dead);
    return { n: v.length, seen: v.filter((m) => m.g.children.some((c) => c.type === 'Group' && c.visible)).length, tag: v.filter((m) => m.lvTag && m.lvTag.parent === m.g && m.lvTag.visible).length,
      hop: v.filter((m) => m.hopper).length, sway: v.filter((m) => m.sway && m.sway.parent === m.g).length, high: Math.max(...v.map((m) => m.g.position.y - __eq.L.groundHeight(m.x, m.z))) }; }, k);
  console.log(k, JSON.stringify(s));
  check(s.n > 0 && s.seen === s.n, `${k}: every monster shows its new body`);
  check(s.tag === s.n, `${k}: every monster keeps its level tag`);
  if (k === 'golem') { check(s.hop === 0 && s.high < 0.06, 'golem: a model that walks does not bounce like a blob (its own step is at most 0.05 m)'); check(s.sway === s.n, 'golem: it is the body that sways, not the health bar'); }
}
const bad = logs.filter((l) => /pageerror|TypeError|ReferenceError/.test(l)); check(!bad.length, 'no script errors' + (bad.length ? ': ' + bad[0] : ''));
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
await browser.close(); server.close(); process.exit(failed ? 1 : 0);
