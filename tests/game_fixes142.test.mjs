// Turn 142, the small real faults of docs/KE_HOACH_MINI_GAME_SAU.md section 0: the balloon that could be won by waiting, the kart race that could be won with
// the hands in the lap (and lost with the best driving on the late tracks), the green fishing zone that ran off its bar.  node --test tests/game_fixes142.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { balloonGame } from '../src/ui/landgames.js';
import { PRIZES } from '../src/core/landgames.js';
import { prng, frame } from './deep_help.mjs';

const SRC = new URL('../src/', import.meta.url), root = (p) => new URL('../' + p, import.meta.url).href;
/** Loads a file that needs three.js: its imports become whole addresses, `edit` puts in what the test wants to see. The code under test is the real one. */
async function load3d(file, edit = (s) => s) {
  const src = readFileSync(new URL(file, SRC), 'utf8').replace(/\r/g, '').replace(/from '(\.[^']+)'/g, (_, p) => `from '${new URL(p, new URL(file, SRC)).href}'`).replace(/from 'three'/g, `from '${root('vendor/three.module.min.js')}'`);
  return import('data:text/javascript,' + encodeURIComponent(edit(src)));
}
/** A made-up page: every element swallows everything. */
function fakePage() {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const el = () => ({ style: {}, width: 0, height: 0, appendChild() {}, getContext: () => ctx });
  const was = globalThis.document; globalThis.document = { createElement: el, head: el(), body: el() };
  return { ctx: new Proxy(ctx, { get: (o, k) => (k === 'canvas' ? { width: 560 } : o[k]) }), back: () => { if (was === undefined) delete globalThis.document; else globalThis.document = was; } };
}
/** The same answer every time: Math.random is put back even when the test fails. */
const withRandom = (fn, run) => { const was = Math.random; Math.random = fn; try { return run(); } finally { Math.random = was; } };

// ---------------------------------------------------------------- Balloon Ride
const CARDS = ['school', 'friend', 'garden', 'kitchen', 'window', 'pencil', 'market', 'bridge'].map((word, i) => ({ id: 'w' + i, word, vi: 'x' }));
/** Plays a ride: pilot(g, notes) is asked once for each row and gives a column (or null: stay). Stops after `sec` seconds. */
function ride(seed, pilot, sec = 400) {
  const g = balloonGame(CARDS, prng(seed)), notes = {}; let row = null;
  for (let t = 0; t < sec && !g.over; t += 0.05) { g.update(0.05, new Set()); if (g.row && g.row !== row && !g.flash) { row = g.row; const c = pilot(g, notes); if (c !== null && c !== undefined) g.click(80 + c * 100); } }
  return g;
}
const gap = (g) => [0, 1, 2, 3, 4].find((c) => !g.row.cols.includes(c));
/** Knows no English: flies between the clouds and looks which letter comes back every time. */
const waits = (g, s) => { const k = g.n + '|' + g.i, all = g.row.letters; if (s.k !== k) { s.k = k; s.left = [...all]; } else s.left = s.left.filter((ch) => all.includes(ch)); return s.left.length === 1 ? g.row.cols[all.indexOf(s.left[0])] : gap(g); };
/** Knows the word: takes the letter it needs. */
const spells = (g) => g.row.cols[g.row.a];

test('balloon: waiting for the letter that keeps coming back does not win any more, spelling does', () => {
  let won = 0; for (let s = 1; s <= 20; s++) if (ride(s, waits).right >= PRIZES.balloon.score) won += 1;
  assert.equal(won, 0, `${won} of 20 rides won by waiting`);
  for (let s = 1; s <= 5; s++) { const g = ride(s, spells); assert.equal(g.right, 5); assert.equal(g.hearts, 3); }
});
test('balloon: a missed row comes back with the same three letters in new columns, for as long as it is missed', () => {
  const g = balloonGame(CARDS, prng(5)); let rows = 0, last = null, moved = 0;
  for (let t = 0; t < 60; t += 0.05) { g.update(0.05, new Set()); if (!g.row || g.row === last) continue;
    if (last) { assert.deepEqual([...g.row.letters].sort(), [...last.letters].sort()); assert.equal(g.row.letters[g.row.a], last.letters[last.a]); assert.equal(new Set(g.row.cols).size, 3); if (g.row.cols.join() !== last.cols.join()) moved += 1; }
    last = g.row; rows += 1; g.click(80 + gap(g) * 100); }
  assert.ok(rows > 8 && moved > rows / 2, `${rows} rows, ${moved} moved`); assert.equal(g.hearts, 3); assert.equal(g.i, 0);
});
test('balloon: the letter that cost a heart comes back grey and is only air; the right one still counts', () => {
  for (let s = 1; s <= 12; s++) {
    const g = balloonGame(CARDS, prng(s)), go = (stop) => { for (let t = 0; t < 12 && !stop(); t += 0.05) g.update(0.05, new Set()); };
    go(() => g.row); const first = g.row, bad = (first.a + 1) % 3, right = first.letters[first.a]; g.click(80 + first.cols[bad] * 100); go(() => g.hearts < 3); assert.equal(g.hearts, 2);
    go(() => g.row !== first); const row = g.row;
    assert.deepEqual(row.grey.map((q) => q.ch), [first.letters[bad]]); assert.equal(row.letters.length, 2); assert.equal(row.letters[row.a], right);
    assert.deepEqual([...row.letters, row.grey[0].ch].sort(), [...first.letters].sort()); assert.equal(new Set([...row.cols, row.grey[0].col]).size, 3);
    assert.ok(frame(g).some((x) => (x.s || x) === row.grey[0].ch), 'the grey letter is still to be seen');
    g.click(80 + row.grey[0].col * 100); go(() => g.row !== row); assert.equal(g.hearts, 2, 'the grey one costs nothing'); assert.equal(g.i, 0); assert.equal(g.row.grey.length, 1);
    const third = g.row; g.click(80 + third.cols[third.a] * 100); go(() => g.i > 0); assert.equal(g.i, 1); go(() => g.row !== third); assert.equal(g.row.letters.length, 3, 'the next letter has a new row'); assert.equal(g.row.grey.length, 0);
  }
});
test('balloon: sitting still ends by itself and wins nothing', () => { for (let s = 1; s <= 20; s++) { const g = ride(s, () => null, 600); assert.ok(g.over, 'ride ' + s); assert.ok(g.right < PRIZES.balloon.score); } });

// ---------------------------------------------------------------- Kart Race
let race = null;
const loadRace = async () => (race ||= await load3d('ui/race3d.js', (s) => {
  const hook = '  g.start = () => {', out = s.replace('new THREE.WebGLRenderer(', 'new globalThis.NoGL(').replace(hook, '  g.road = { items, length, rivals, R, get d() { return distance; }, get item() { return item; }, get end() { return state === "finished"; }, get place() { return place(); }, get off() { return Math.abs(lane) > HALF; } };\n' + hook);
  assert.ok(out.includes('g.road =') && out.includes('NoGL'), 'the hooks of this test found their places'); return out;
}));
/** One whole race with the real rules (g.draw drives them); bot(g) gives the keys that are held. */
async function drive(variant, tier, bot, seed) {
  const T = await import(root('vendor/three.module.min.js')), { raceGame3d, KART_NAMES } = await loadRace(), page = fakePage(), rnd = prng(seed);
  globalThis.NoGL = class { constructor() { this.domElement = { width: 0, height: 0 }; } setPixelRatio() {} setSize() {} render() {} };
  try {
    const assets = new Proxy({}, { get: (_, k) => (k === 'race_safety_barrier' ? undefined : new T.Group()) }), g = raceGame3d({ assets, tier, variant, rnd }); assert.equal(KART_NAMES.length, 6); g.start(); let t = 0;
    for (; !g.road.end && t < 300; t += 0.05) { g.update(0.05, new Set(bot(g, rnd))); g.draw(page.ctx, 560, 373, t); }
    assert.ok(g.road.end, 'the race ends'); const r = { place: g.road.place, coins: g.coins, secs: t, road: g.road }; g.dispose(); return r;
  } finally { page.back(); delete globalThis.NoGL; }
}
const idle = () => [];
/** Turns away from cones in time, else towards pads, boxes and stars; uses what it gets at once. */
const careful = (g) => {
  const { items, length, d, item } = g.road, lane = g.laneNow(); let best = null, flee = null;
  for (const it of items) { const dd = ((it.d - (d % length)) + length) % length; if (dd < 1 || dd > 32) continue; if (it.kind === 'cone') { if (dd < 16 && Math.abs(it.l - lane) < 1.8) flee = it.l ? 0 : 3.75; continue; }
    const v = (it.kind === 'pad' ? 6 : it.kind === 'box' ? (item ? 0 : 3) : 1) - dd * 0.05 - Math.abs(it.l - lane) * 0.1; if (!best || v > best.v) best = { v, l: it.l }; }
  if (item) g.key('Space'); const to = flee ?? (best ? best.l : lane); return to > lane + 0.3 ? ['ArrowRight'] : to < lane - 0.3 ? ['ArrowLeft'] : [];
};
test('kart race: at the first tier nobody wins the village or the forest without steering; careful driving wins', async () => {
  for (const v of ['village', 'forest']) { const a = await drive(v, 1, idle, 1), b = await drive(v, 1, careful, 1); assert.ok(a.place > 1, `${v}: hands in the lap came in first`); assert.equal(b.place, 1, `${v}: careful driving came in ${b.place}`); }
});
test('kart race: the bonus of the land and the bonus of the tier are never more than 0.10 together, so the last tracks can be won', async () => {
  for (const [v, tier] of [['city', 3], ['dream', 3]]) { const r = await drive(v, tier, careful, 2); assert.equal(r.place, 1, `${v}: careful driving came in ${r.place}`); }
  const { VARIANTS } = await loadRace(), page = fakePage(), T = await import(root('vendor/three.module.min.js')), assets = new Proxy({}, { get: (_, k) => (k === 'race_safety_barrier' ? undefined : new T.Group()) }), { raceGame3d } = await loadRace();
  try {
    for (const v of Object.keys(VARIANTS)) for (const tier of [1, 2, 3]) { const { R, items, length } = raceGame3d({ assets, tier, variant: v }).road; assert.ok(R.rival <= 0.1 + 1e-9, `${v} ${tier}: ${R.rival}`); assert.ok(R.rival >= Math.min(0.1, VARIANTS[v].rival) - 1e-9);
      const mid = items.filter((q) => q.kind === 'cone' && q.l === 0).map((q) => q.d); assert.equal(items.filter((q) => q.kind === 'cone').length, tier === 1 && (v === 'village' || v === 'forest') ? 10 : 6, `${v} ${tier}: cones`);
      // no wall: at every cone of the middle one side lane is free for 12 m before and after it, and nothing lies on top of it
      for (const d of mid) { const near = items.filter((q) => Math.abs(q.d - d) < 12 && q.d !== d); assert.ok([-1, 1].some((k) => !near.some((q) => q.kind === 'cone' && Math.sign(q.l) === k)), `${v}: a wall at ${d.toFixed(0)}`); assert.ok(!near.some((q) => q.l === 0 && Math.abs(q.d - d) < 8), `${v}: two things in one place at ${(d / length).toFixed(2)}`); } }
  } finally { page.back(); }
});

// ---------------------------------------------------------------- fishing at the pier
test('fishing: the green zone lies on the bar from its first to its last point, for every fish and every chance', async () => {
  const { Fishing } = await load3d('game/fishing.js', (s) => s.replace(/^import \{ makeRowboat \}.*$/m, 'const makeRowboat = () => new THREE.Group();')), page = fakePage();
  try {
    const sea = { traverse() {}, add() {} }, tier = { n: 1 };
    const api = { scene: sea, player: { pos: { x: 0, y: 0, z: 0 }, yaw: 0 }, ui: { toast() {} }, sfx() {}, tier: () => tier.n, profile: () => ({}), speak() {}, onCatch: () => '' }, f = new Fishing(api); f.loadCatch = () => {}; f.updateSwimmers = () => {};
    const bite = () => { Object.assign(f, { state: 'wait', t: 1, biteAt: 0, spot: { x: 0, z: 0 }, w: { x: 0, z: 4 }, fpos: null, back: null }); f.update(0.016, 1); assert.equal(f.state, 'bite'); return f.zone; };
    let most = 0, least = 999; const rnd = prng(9), widths = new Set();
    for (let i = 0; i < 1500; i++) { tier.n = 1 + (i % 3); const [a, b] = withRandom(i % 5 ? rnd : () => (i % 2 ? 0.999999 : 0), bite); most = Math.max(most, b); least = Math.min(least, a); widths.add(Math.round(b - a)); }
    assert.ok(most <= 360, `the zone ends at ${most.toFixed(0)} on a bar of 360`); assert.ok(least >= 90, 'not in the first quarter: the mark starts there'); assert.ok(most > 340, 'it still reaches the far end'); assert.ok(Math.min(...widths) >= 64 && widths.size > 2, 'the widths did not change');
  } finally { page.back(); }
});
