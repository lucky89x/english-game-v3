// Pictures of what a hit does to a monster (29/11, turn 78): node tests/hit_look.mjs <out folder> [low|medium|high] [id,id,…] [--gpu]
// One sheet per case (<out>/<id>.jpg), close on the three monsters: the white flash, the punch back, the number popping, then
// what stays on the monster (embers, an ice crust, a block of ice, a shock). The game's loop is stopped and the monsters,
// the effects and the numbers are stepped by hand, so a slow machine draws the same frames as a fast one.
// --gpu: the browser uses the machine's graphics card and, after the sheets, the real loop runs for a few seconds while
// three spells are cast: prints the frames per second, how long the picture was held (hit stop) and any error.
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, open } from './shot.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), out = args[0] || 'hit_look', quality = args[1] || 'medium', only = args[2] ? args[2].split(',') : null, gpu = process.argv.includes('--gpu');
fs.mkdirSync(out, { recursive: true });
const W = 800, H = 450;
const CASES = [
  { id: 'flame_slash', times: [0.03, 0.08, 0.14, 0.22, 0.5, 1.2, 2.2, 3.4] },
  { id: 'frost_strike', times: [0.03, 0.08, 0.14, 0.3, 0.8, 2.0, 3.05, 3.3] },
  { id: 'thunder_fist', times: [0.03, 0.08, 0.14, 0.25, 0.4, 0.6, 0.85, 1.1] },
  { id: 'whirlwind', times: [0.03, 0.06, 0.1, 0.16, 0.25, 0.5] },
  { id: 'fireball', times: [0.3, 0.36, 0.42, 0.5, 0.8, 1.6] },
  { id: 'absolute_zero', times: [0.4, 0.5, 0.56, 0.7, 1.2, 2.4, 3.0, 3.2] },
  { id: 'judgement', times: [0.3, 0.5, 0.7, 0.9, 1.3, 1.7] },
];
const { server, url } = await serve();
let browser, page, logs;
if (gpu) {
  browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-webgl', '--use-angle=d3d11', '--enable-gpu'] }); page = await browser.newPage({ viewport: { width: W, height: H } }); logs = [];
  page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); }); page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto(url); await page.waitForFunction(() => globalThis.__eq && !document.getElementById('menu').classList.contains('hidden'), null, { timeout: 120000 });
} else ({ browser, page, logs } = await open(url, { width: W, height: H }));
page.setDefaultTimeout(900000);
await page.click('#mnew'); await page.fill('#mname', 'An'); await page.click('[data-g="6"]'); await page.click('#mgo');
await page.waitForFunction(() => globalThis.__eq.started, null, { timeout: 900000 });
const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
await ev((q) => { __eq.setQuality(q); __eq.voiceDisable(true); __eq.friendsStay = true; const p = __eq.profile; p.god = true; p.stats.level = 70; p.stats.hp = 99999; p.flags.taught = true; }, quality);
for (let i = 0; i < 10 && await ev(() => __eq.ui.busy); i++) { await page.keyboard.press('KeyE'); await wait(1200); }
await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
const stage = () => ev(() => {
  const g = __eq, w = g.wild, hx = 66, hz = 30; g.teleport(hx, hz); g.player.yaw = Math.PI / 2;
  const mobs = w.mobs.filter((m) => m.region === 'village' && !m.boss).slice(0, 3), at = [[68.4, 30], [69.2, 31.6], [69.4, 28.6]];
  mobs.forEach((m, i) => { m.x = at[i][0]; m.z = at[i][1]; m.home = { x: m.x, z: m.z }; m.dead = 0; m.dying = 0; m.hp = m.def.hp * 500; m.burn = null; m.slow = 0; m.stun = 0; m.mark = null; m.aggro = 0; m.hitCool = 9; m.g.visible = true; w.place(m); m.g.rotation.y = -Math.PI / 2; });
  for (const m of w.mobs) if (!mobs.includes(m) && !m.boss && m.region === 'village') { m.g.visible = false; m.x = 300; m.home = { x: 300, z: 300 }; }
  g.floaters.update(9); w.setTarget(mobs[0]); const c = g.cam; c.yaw = c.tYaw = 0.5; c.pitch = c.tPitch = 0.35; c.dist = c.tDist = 7.5; for (let i = 0; i < 4; i++) c.update(0.5, { x: hx + 2.2, y: g.player.pos.y, z: hz });
  return mobs.length;
});
await wait(3000); await ev(() => __eq.pause(true)); await wait(500);
const sheet = await browser.newPage({ viewport: { width: W * 2 + 30, height: 100 } });
for (const cs of CASES) {
  if (only && !only.includes(cs.id)) continue;
  await stage(); await ev((id) => { const g = __eq; g.spells.clear(); g.spells.demo(id); }, cs.id);
  const shots = []; let t = 0;
  for (const until of cs.times) {
    const info = await ev(([from, to]) => { const g = __eq; for (let x = from; x < to - 1e-6; x += 1 / 60) { const dt = Math.min(1 / 60, to - x); g.wild.update(dt, true); g.spells.update(dt); g.floaters.update(dt); } for (const m of g.wild.mobs) if (m.g.visible && m.bar) m.bar.scale.x = Math.min(1, m.bar.scale.x); g.renderNow(); const m = g.wild.target || g.wild.mobs.find((x) => x.g.visible); return m ? `${m.burn ? 'burn ' : ''}${m.slow > 0 ? 'slow ' : ''}${m.stun > 0 ? 'stun:' + m.stunEl + ' ' : ''}${m.iceFx ? 'ice' + m.iceFx.lvl : ''}` : ''; }, [t, until]); t = until;
    shots.push({ t: until, info, png: (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64') });
  }
  await sheet.setContent(`<body style="margin:0;background:#111;font:700 15px system-ui;color:#fff"><div style="padding:6px 10px">${cs.id} · ${quality}</div><div style="display:grid;grid-template-columns:repeat(2, ${W}px);gap:6px;padding:0 6px 6px">${shots.map((s) => `<div style="position:relative"><img src="data:image/jpeg;base64,${s.png}" width="${W}"><span style="position:absolute;left:6px;top:4px;background:#000a;padding:1px 6px;border-radius:6px">${s.t.toFixed(2)} s · ${s.info}</span></div>`).join('')}</div></body>`);
  await sheet.screenshot({ path: path.join(out, `${cs.id}.jpg`), type: 'jpeg', quality: 85, fullPage: true });
  console.log('shot', cs.id);
}
if (gpu) {      // the real loop: frames per second while spells land, and how long the picture was held
  await stage(); await ev(() => { const g = __eq; g.spells.clear(); g.pause(false); globalThis.__fr = []; let last = performance.now(); const tick = () => { const n = performance.now(); __fr.push(n - last); last = n; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await wait(1500);
  for (const id of ['flame_slash', 'thunder_fist', 'absolute_zero']) { await ev((id) => { __fr.push(-1); __eq.spells.demo(id); }, id); await wait(1800); }
  await page.screenshot({ path: path.join(out, 'live.jpg'), type: 'jpeg', quality: 85 });
  console.log('live', JSON.stringify(await ev(() => { const f = __fr.filter((x) => x > 0), avg = f.reduce((a, b) => a + b, 0) / f.length; return { frames: f.length, fps: Math.round(1000 / avg), worstMs: Math.round(Math.max(...f)), gpu: (() => { const c = document.createElement('canvas').getContext('webgl'), e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })() }; })));
}
console.log('errors', JSON.stringify(await ev(() => __eq.errors)), logs.filter((l) => !/KHR_parallel|ReadPixels/.test(l)).slice(0, 6));
await browser.close(); server.close();
