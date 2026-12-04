// Pictures of the plain fight effects (04/12, step 6.2): node tests/swing_look.mjs <out folder> [low|medium|high] [id,id,…]
// One sheet per case (<out>/<id>.jpg): the hero's plain swing (no element and each of the four), a monster's bite on the hero,
// a monster's shot flying at the hero and hitting, and a boss casting three shots from a circle of its element. The game's
// loop is stopped and everything is stepped by hand, so a slow machine draws the same frames as a fast one.
import fs from 'node:fs'; import path from 'node:path';
import { serve, open } from './shot.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), out = args[0] || 'swing_look', quality = args[1] || 'medium', only = args[2] ? args[2].split(',') : null;
fs.mkdirSync(out, { recursive: true });
const W = 800, H = 450, SW = [0.02, 0.05, 0.09, 0.14, 0.2, 0.3];
const CASES = [
  { id: 'swing', el: '', times: SW }, { id: 'swing_fire', el: 'fire', times: SW }, { id: 'swing_ice', el: 'ice', times: SW },
  { id: 'swing_wind', el: 'wind', times: SW }, { id: 'swing_thunder', el: 'thunder', times: SW },
  { id: 'bite', el: 'fire', times: [0.02, 0.05, 0.1, 0.16, 0.24, 0.4] }, { id: 'bite_ice', el: 'ice', times: [0.02, 0.05, 0.1, 0.16] },
  { id: 'shot_fire', el: 'fire', times: [0.05, 0.25, 0.5, 0.75, 0.82, 0.9, 1.05, 1.3] },
  { id: 'shot_ice', el: 'ice', times: [0.05, 0.4, 0.8, 0.9] }, { id: 'shot_wind', el: 'wind', times: [0.05, 0.4, 0.8, 0.9] }, { id: 'shot_thunder', el: 'thunder', times: [0.05, 0.4, 0.8, 0.9] },
  { id: 'boss', el: 'thunder', times: [0.05, 0.2, 0.45, 0.7, 0.85, 1.1] },
];
const { server, url } = await serve();
const { browser, page, logs } = await open(url, { width: W, height: H });
page.setDefaultTimeout(900000);
await page.click('#mnew'); await page.fill('#mname', 'An'); await page.click('[data-g="6"]'); await page.click('#mgo');
await page.waitForFunction(() => globalThis.__eq.started, null, { timeout: 900000 });
const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
await ev((q) => { __eq.setQuality(q); __eq.voiceDisable(true); __eq.friendsStay = true; __eq.dayNight.force = 13; const p = __eq.profile; p.god = true; p.stats.level = 70; p.stats.hp = 99999; p.flags.taught = true; }, quality);
for (let i = 0; i < 10 && await ev(() => __eq.ui.busy); i++) { await page.keyboard.press('KeyE'); await wait(1200); }
await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
const stage = (cs) => ev((cs) => {
  const g = __eq, w = g.wild, hx = 66, hz = 30; g.teleport(hx, hz); g.player.yaw = Math.PI / 2;
  const far = cs.id.startsWith('shot') || cs.id === 'boss', mobs = w.mobs.filter((m) => m.region === 'village' && !m.boss).slice(0, far ? 1 : 3), at = far ? [[73, 30]] : [[68.4, 30], [69.2, 31.6], [69.4, 28.6]];
  mobs.forEach((m, i) => { m.x = at[i][0]; m.z = at[i][1]; m.home = { x: m.x, z: m.z }; m.dead = 0; m.dying = 0; m.hp = m.def.hp * 500; m.burn = null; m.slow = 0; m.stun = 0; m.mark = null; m.aggro = 0; m.hitCool = 9; m.g.visible = true; w.place(m); m.g.rotation.y = -Math.PI / 2; });
  for (const m of w.mobs) if (!mobs.includes(m) && !m.boss && m.region === 'village') { m.g.visible = false; m.x = 300; m.home = { x: 300, z: 300 }; }
  g.floaters.update(9); w.setTarget(mobs[0]); const c = g.cam; c.yaw = c.tYaw = 0.5; c.pitch = c.tPitch = 0.35; c.dist = c.tDist = far ? 9.5 : 7.5; for (let i = 0; i < 4; i++) c.update(0.5, { x: hx + (far ? 3.5 : 2.2), y: g.player.pos.y, z: hz });
  g.spells.clear(); w.clearShots(); w.cool = 0; const p = g.profile; p.gear = p.gear || {}; p.gear.el = cs.el;
  const m = mobs[0], el0 = m.def.el;
  if (cs.id.startsWith('swing')) w.attack();
  else if (cs.id.startsWith('bite')) { m.def.el = cs.el; w.bite(m, g.player); m.def.el = el0; }
  else { m.def.el = cs.el; const boss = cs.id === 'boss'; m.boss = boss; w.shoot(m, g.player.pos, boss ? 3 : 1); m.boss = false; m.def.el = el0; }
  return [mobs.length, w.shots.length];
}, cs);
await wait(3000); await ev(() => __eq.pause(true)); await wait(500);
const sheet = await browser.newPage({ viewport: { width: W * 2 + 30, height: 100 } });
for (const cs of CASES) {
  if (only && !only.includes(cs.id)) continue;
  const n = await stage(cs); const shots = []; let t = 0;
  for (const until of cs.times) {
    const info = await ev(([from, to]) => { const g = __eq; for (let x = from; x < to - 1e-6; x += 1 / 60) { const dt = Math.min(1 / 60, to - x); g.wild.update(dt, true); g.spells.update(dt); g.floaters.update(dt); } for (const m of g.wild.mobs) if (m.g.visible && m.bar) m.bar.scale.x = Math.min(1, m.bar.scale.x); g.renderNow(); return `shots ${g.wild.shots.length} · fx ${g.spells.fx.length}`; }, [t, until]); t = until;
    shots.push({ t: until, info, png: (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64') });
  }
  await sheet.setContent(`<body style="margin:0;background:#111;font:700 15px system-ui;color:#fff"><div style="padding:6px 10px">${cs.id} · ${quality} · mobs, shots ${n}</div><div style="display:grid;grid-template-columns:repeat(2, ${W}px);gap:6px;padding:0 6px 6px">${shots.map((s) => `<div style="position:relative"><img src="data:image/jpeg;base64,${s.png}" width="${W}"><span style="position:absolute;left:6px;top:4px;background:#000a;padding:1px 6px;border-radius:6px">${s.t.toFixed(2)} s · ${s.info}</span></div>`).join('')}</div></body>`);
  await sheet.screenshot({ path: path.join(out, `${cs.id}.jpg`), type: 'jpeg', quality: 85, fullPage: true });
  console.log('shot', cs.id);
}
const left = await ev(() => [__eq.wild.shots.length, __eq.spells.fx.length]);
console.log('left after the last case (shots, effects):', left.join(', '), '· console errors:', logs.length); for (const l of logs.slice(0, 8)) console.log('  ', l);
await browser.close(); server.close();
