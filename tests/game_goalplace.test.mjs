// (26/12, turn 162) The gold arrow and the goal card (core/goalplace.js), and three texts that sent a child to the wrong place (core/quests.js, serial.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as P from '../src/core/goalplace.js';
import * as Q from '../src/core/quests.js';
import * as SR from '../src/core/serial.js';
import { ZONES } from '../src/core/zones.js';
import { REGIONS } from '../src/core/layout.js';
import { LAND_IDS } from '../src/core/regions/lands.js';
import { BEN_MARKET } from '../src/core/regions/village.js';
import { SHOPS } from '../src/core/hosts.js';
import { GATES, newProfile } from '../src/core/save.js';
import { hunt, huntsOf, BOSSES, LAND_BOSSES } from '../src/core/rules.js';
import * as BK from '../src/core/gamebook.js';
import { DEEP } from '../src/core/deep/index.js';
import { LASTROOM } from '../src/core/pyramid.js';
import { MAPS } from '../src/core/world.js';
import { LAND } from '../src/core/regions/lands.js';
import { explain } from '../src/core/explain.js';

const src = (f) => readFileSync(fileURLToPath(new URL('../src/' + f, import.meta.url)), 'utf8').replace(/\r/g, '');
const quest = (id) => { const q = Q.MAIN.find((x) => x.id === id); assert.ok(q, id); return q; };
const hero = (level, region, o = {}) => { const p = newProfile('Test', 6); p.stats.level = level; p.region = region; Object.assign(p.flags, { map2: true, forest_open: true }); return Object.assign(p, o); };
const HUNTS = [['hunt3', 'harbor'], ['hunt2', 'forest'], ...LAND_IDS.map((l) => [l + '_hunt', l])];

test('every quest with a place of its own: the arrow has it, away from the monsters', () => {
  assert.equal(HUNTS.length, 11);
  for (const [id, land] of [['shops', 'harbor'], ['dex', 'harbor'], ['treasure', 'harbor'], ...HUNTS]) {
    const p = hero(6, land), list = P.questPlaces(p, land, quest(id)); assert.ok(list.length, id); assert.equal(P.landOf(quest(id)), land);
    for (const at of list) { assert.ok(at.text && !/Lv/.test(at.text)); for (const z of ZONES[land]) assert.ok(Math.hypot(at.x - z.x, at.z - z.z) > z.r + 1, `${id} ${at.text} stands in ${z.vi}`); assert.ok(REGIONS[land], land); }
    assert.deepEqual(P.questPlaces(p, land === 'forest' ? 'village' : 'forest', quest(id)), [], id + ': only in its land'); assert.deepEqual(P.questPlaces(p, 'isle', quest(id)), []);
    assert.deepEqual(P.questPlaces({ ...p, admin: true }, land, quest(id)), []);
  }
  for (const q of Q.MAIN) if (!/^(shops|dex|treasure)$|hunt/.test(q.id)) assert.deepEqual(P.questPlaces(hero(6, P.landOf(q)), P.landOf(q), q), [], q.id);
  assert.deepEqual(P.questPlaces(hero(6, 'harbor'), 'harbor', null), []);
});
test('a job in hand: the hunt itself leads (combat.js guide), the board does not', () => {
  for (const [id, land] of HUNTS) { const p = hero(20, land); hunt(p, land).active = true; assert.deepEqual(P.questPlaces(p, land, quest(id)), []); hunt(p, land).active = false; assert.equal(P.questPlaces(p, land, quest(id))[0].text, 'Bảng săn quái'); }
  for (const l of Object.keys(P.BOARDS)) for (const r of [0, 1]) for (const h of huntsOf(l, r)) if (!h.type) assert.ok(ZONES[l].some((z) => z.kind === h.kind), `${l}: a ground for ${h.kind}, where the arrow waits while all of them are beaten`); assert.ok(src('game/combat.js').includes('best = best || (ZONES[this.region] || []).find((z) => z.kind === q.kind);'));
  assert.equal(P.BOARDS.harbor.x, -3.2); assert.equal(Object.keys(P.BOARDS).length, 12); assert.ok(!/BOARD_OF/.test(src('game/combat.js')) && src('game/combat.js').includes('BOARDS[this.region]'), 'one list of boards');
});
test('the three shops, one after the other, and then nothing', () => {
  const p = hero(6, 'harbor'), q = quest('shops'), s = {}, pos = { x: -12, z: 2 }, seen = [];
  for (let k = 0; k < 3; k++) { const at = P.keepTarget(s, P.questPlaces(p, 'harbor', q), pos); seen.push(at.text); const sh = SHOPS.find((x) => x.id === at.id); assert.ok(Math.hypot(sh.x - at.x, sh.z - at.z) < 0.01); Object.assign(pos, { x: at.x, z: at.z }); (p.mini = p.mini || {}).best = { ...(p.mini.best || {}), [at.id]: 0 }; }
  assert.deepEqual([...seen].sort(), ['Beauty Salon', 'Seaside Café', 'Style Boutique']); assert.equal(P.keepTarget(s, P.questPlaces(p, 'harbor', q), pos), null); assert.ok(q.done(p)); assert.equal(s.id, null);
});
test('climbing: below the level of the guard or of the exam, never at the top level of the land', () => {
  for (const q of Q.MAIN) { const lv = P.levelOf(q), n = Number((/(?:Đạt|Lên) cấp (\d+)|đạt cấp (\d+)/.exec(q.vi) || []).slice(1).find(Boolean)); if (/^owl|_exam$|^boss|_boss$/.test(q.id)) { assert.equal(lv, n, q.id + ': the level its own text says'); if (/^owl|_exam$/.test(q.id)) assert.ok(GATES.includes(lv)); } else assert.equal(lv, 0, q.id); }
  assert.equal(BOSSES.length, 4);
  const on = (lv, land, id) => P.climbing(hero(lv, land), quest(id));
  assert.ok(on(2, 'village', 'boss1') && on(3, 'village', 'boss1')); assert.ok(!on(4, 'village', 'boss1'), 'the king is awake'); assert.ok(on(4, 'village', 'owl5')); assert.ok(!on(5, 'village', 'owl5'));
  assert.ok(on(8, 'harbor', 'boss4')); assert.ok(!on(9, 'harbor', 'boss4')); assert.ok(on(9, 'harbor', 'owl10')); assert.ok(!on(10, 'harbor', 'owl10')); assert.ok(!on(5, 'village', 'boss4'), 'nothing to earn at the cap of the village: the gate');
  for (const l of LAND_IDS) { const b = P.levelOf(quest(l + '_boss')); assert.ok(on(b - 1, l, l + '_boss')); assert.ok(!on(b, l, l + '_boss')); assert.ok(on(b, l, l + '_exam')); assert.ok(!on(b + 1, l, l + '_exam')); }
  assert.ok(!on(6, 'harbor', 'shops')); assert.ok(!P.climbing({ ...hero(2, 'village'), admin: true }, quest('boss1'))); assert.ok(!P.climbing(hero(2, 'village'), null));
  assert.ok(P.learnFirst(hero(12, 'forest'), 'forest', quest('dex')), 'a quest left behind in the harbour: learning, not monsters'); assert.ok(!P.learnFirst(hero(20, 'forest'), 'forest', quest('dex'))); assert.ok(!P.learnFirst(hero(4, 'village'), 'village', quest('boss1'))); assert.ok(!P.learnFirst(hero(6, 'harbor'), 'harbor', quest('shops')));
});

const LIST = [{ id: 'a', x: 0, z: 0, text: 'a' }, { id: 'b', x: 40, z: 0, text: 'b' }];
test('the arrow does not jump: to and fro between two places it changes at most once', () => {
  const s = {}; let n = 0, was = P.keepTarget(s, LIST, { x: 18, z: 0 }).id; assert.equal(was, 'a');
  for (let t = 0; t < 400; t++) { const id = P.keepTarget(s, LIST, { x: 20 + 6 * Math.sin(t / 7), z: Math.cos(t / 5) }).id; if (id !== was) n += 1; was = id; } assert.equal(n, 0, 'walking about in the middle');
  assert.equal(P.keepTarget(s, LIST, { x: 25, z: 0 }).id, 'a', 'nearer is not enough'); assert.equal(P.keepTarget(s, LIST, { x: 34, z: 0 }).id, 'b', 'clearly nearer is'); for (let x = 34; x > 14; x -= 0.5) assert.equal(P.keepTarget(s, LIST, { x, z: 0 }).id, 'b', 'and it does not go back at once');
  assert.equal(P.keepTarget(s, LIST.slice(0, 1), { x: 30, z: 0 }).id, 'a', 'done: the next one'); assert.equal(P.keepTarget(s, [], { x: 0, z: 0 }), null);
  const near = [{ id: 'a', x: 0, z: 0 }, { id: 'b', x: 6, z: 0 }], k = {}; P.keepTarget(k, near, { x: 0, z: 0 }); assert.equal(P.keepTarget(k, near, { x: 6, z: 0 }).id, 'a', 'six metres are nothing');
  // any walk between any two places of a real list: a change always goes to a place less than half as far, so it cannot come back before she has walked
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, many = Array.from({ length: 10 }, (_, i) => ({ id: 'p' + i, x: rnd() * 120 - 60, z: rnd() * 120 - 60 })), w = {}, pos = { x: 0, z: 0 }; let dir = 0, last = null, at = null, quick = 0;
  for (let t = 0; t < 20000; t++) { dir += (rnd() - 0.5) * 0.4; pos.x = Math.max(-60, Math.min(60, pos.x + Math.cos(dir) * 0.4)); pos.z = Math.max(-60, Math.min(60, pos.z + Math.sin(dir) * 0.4)); const c = P.keepTarget(w, many, pos).id; if (last && c !== last) { if (at !== null && t - at < 10) quick += 1; at = t; } last = c; } assert.equal(quick, 0, 'never two changes within four metres');
});
test('chests first, then bubbles; one that was left as it was waits until the end; a new day starts afresh', () => {
  const chests = [{ id: 'c1', x: 0, z: 0 }, { id: 'c2', x: 50, z: 0 }], spots = [{ id: 'b1', x: 5, z: 5 }, { id: 'b2', x: 60, z: 0 }], s = {}, go = (c, b, x, z = 0, who = 'a 1 village') => P.learnTarget(s, who, { chests: c, spots: b }, { x, z });
  assert.deepEqual(go(chests, spots, 10), { x: 0, z: 0, text: 'Rương chữ, còn 2' }); assert.equal(go(chests.slice(1), spots, 0).text, 'Rương chữ, còn 1'); assert.equal(go(chests.slice(1), spots, 5, 5).x, 50, 'beside a bubble the chest stays');
  assert.deepEqual(go([], spots, 50), { x: 60, z: 0, text: 'Bong bóng chữ, còn 2' }); assert.equal(go([], [], 50), null);
  // she opens the lock, gives up and walks away: the other chest, the bubbles, and only then this one again
  const t = {}, g = (c, b, x) => P.learnTarget(t, 'k', { chests: c, spots: b }, { x, z: 0 }); g(chests, spots, 9); assert.equal(g(chests, spots, 1).x, 0); assert.equal(g(chests, spots, 5).x, 0, 'still beside it'); assert.equal(g(chests, spots, 8).x, 50); for (let x = 8; x > 3; x -= 0.5) assert.equal(g(chests, spots, x).x, 50); assert.equal(g(chests.slice(0, 1), spots, 50).text, 'Bong bóng chữ, còn 2'); assert.equal(g(chests.slice(0, 1), [], 50).x, 0);
  assert.equal(P.learnTarget(t, 'k2', { chests, spots }, { x: 8, z: 0 }).x, 0, 'tomorrow'); assert.equal(t.passed.size, 0);
  assert.equal(P.leftText(3, 6), '3 rương chữ, 6 bong bóng chữ'); assert.equal(P.leftText(0, 2), '2 bong bóng chữ'); assert.equal(P.leftText(0, 0), '');
});
test('all of them left as they were: they come again one after the other, not one for ever', () => {
  const chests = [{ id: 'c1', x: 0, z: 0 }, { id: 'c2', x: 50, z: 0 }], spots = [{ id: 'b1', x: 100, z: 0 }], s = {}, pos = { x: -10, z: 0 }, seen = [], go = () => P.learnTarget(s, 'k', { chests, spots }, pos);
  for (let k = 0; k < 9; k++) { const t = go(); seen.push(t.x); pos.x = t.x; go(); pos.x += 9; } assert.deepEqual(seen, [0, 50, 100, 0, 50, 100, 0, 50, 100]);
});
test('a bubble put off: counted by the arrow as by the card, never pointed at', () => {
  const spots = [{ id: 'b1', x: 0, z: 0, off: true }, { id: 'b2', x: 60, z: 0, off: false }]; assert.deepEqual(P.learnTarget({}, 'k', { chests: [], spots }, { x: 1, z: 0 }), { x: 60, z: 0, text: 'Bong bóng chữ, còn 2' });
  assert.equal(P.learnTarget({}, 'k', { chests: [], spots: spots.slice(0, 1) }, { x: 1, z: 0 }), null, 'only that one is left: the monsters'); const s = {}; P.learnTarget(s, 'k', { chests: [], spots: [{ ...spots[0], off: false }] }, { x: 0, z: 0 }); assert.equal(P.learnTarget(s, 'k', { chests: [], spots: spots.slice(0, 1) }, { x: 1, z: 0 }), null, 'put off while the arrow was on it');
  const w = {}, two = (off) => ({ chests: [], spots: [{ id: 'b1', x: 0, z: 0, off }] }); for (const x of [0, 0, 9]) P.learnTarget(w, 'k', two(false), { x, z: 0 }); P.learnTarget(w, 'k', two(false), { x: 9, z: 0 }); assert.ok(w.passed.has('b1')); assert.equal(P.learnTarget(w, 'k', two(true), { x: 9, z: 0 }), null, 'left once, put off at the second visit');
});
test('a monster beaten before the job is taken: told once a day, only while the quest asks for jobs', () => {
  const before = (id) => { const c = {}; for (const q of Q.MAIN) { if (q.id === id) break; c[q.id] = true; } return c; }, was = Q.MAIN.map((q) => [q, q.done]);
  const p = hero(7, 'harbor'); try { const c = before('hunt3'); for (const q of Q.MAIN) q.done = () => !!c[q.id]; assert.equal(Q.mainCurrent(p).id, 'hunt3');
    hunt(p, 'harbor').active = true; assert.equal(P.huntTip(p, 'harbor', 9), ''); hunt(p, 'harbor').active = false; assert.equal(P.huntTip(p, 'village', 9), ''); assert.match(P.huntTip(p, 'harbor', 9), /Bảng săn quái/); assert.equal(P.huntTip(p, 'harbor', 9), ''); assert.match(P.huntTip(p, 'harbor', 10), /Bảng săn quái/);
    c.hunt3 = true; assert.equal(P.huntTip(p, 'harbor', 11), ''); assert.ok(src('game/combat.js').includes("const tip = m.boss ? '' : huntTip(p, this.region, today()); if (tip) this.api.ui.toast(tip);")); } finally { for (const [q, f] of was) q.done = f; }
});
test('the game uses these rules, in this order', () => {
  const m = src('main.js'), a = m.indexOf('function pickGoal'), body = m.slice(a, m.indexOf('\n}\n', a)), at = (t) => { const i = body.indexOf(t); assert.ok(i > 0, t); return i; };
  const order = ['gateWaiting', 'wishGoal()', 'const story', 'wild.guide', 'noHuntArrow()', 'Place.questPlaces', 'Place.learnFirst', 'huntGoal()'].map(at); assert.deepEqual(order, [...order].sort((x, y) => x - y));
  assert.ok(m.includes("if (use) use(); save(); refresh(); return `${note}"), 'the bubble is used before the card counts what is left'); assert.ok(m.includes('r.later && putOff')); assert.ok(m.includes('Place.learnFirst(profile, L.NAME, mq) ? Place.leftText('), 'the card counts the words by the rule that sends the arrow to them');
  assert.ok(m.includes('if (use) use(); save(); refresh(); return; }') && m.includes('chests.opened(c); save(); refresh(); }); return; }'), 'an empty bubble or lock: the card counts again');
  for (const f of ['game/chests.js', 'game/wordspots.js']) assert.match(src(f), /\n {2}left\(\) \{ return this\.root\.visible \?/); assert.ok(src('game/wordspots.js').includes('off: this.off.has(this.offKey(s))'));
});

test('daily jobs: a job of the village only in the village; a day that is drawn stays', () => {
  const only = ['star', 'song', 'shop']; let village = 0;
  for (const region of ['harbor', 'isle', 'forest', 'desert']) for (let day = 0; day < 60; day++) for (const id of ['a', 'b', 'c']) {
    const d = Q.dailyOf({ id, region, flags: { map2: true }, stats: { level: 7 }, mini: { stars: [] } }, day); assert.equal(new Set(d.ids).size, 3); assert.ok(!d.ids.some((x) => only.includes(x)), `${region} ${day}: ${d.ids}`); assert.deepEqual(['sea_', 'land_'].map((k) => d.ids.filter((x) => x.startsWith(k)).length), region === 'desert' ? [0, 1] : [1, 0]);
  }
  for (let day = 0; day < 60; day++) if (Q.dailyOf({ id: 'a', region: 'village', flags: {}, stats: { level: 2 }, mini: { stars: [] } }, day).ids.some((x) => only.includes(x))) village += 1; assert.ok(village > 20, String(village));
  const old = { day: 5, ids: ['star', 'song', 'sea_job'], prog: { star: 1 }, claimed: {}, bonus: false }, p = { id: 'a', region: 'harbor', flags: { map2: true }, stats: { level: 7 }, daily: old }; assert.equal(Q.dailyOf(p, 5), old); assert.deepEqual(old.ids, ['star', 'song', 'sea_job']);
  for (const id of only) assert.match(Q.DAILY.find((q) => q.id === id).vi, /^Ở Làng Khởi Đầu: /);
});
test('the owl stands on the square, not beside the market', () => {
  const [, x, z] = /const OWL = \{ x: ([-\d.]+), z: ([-\d.]+) \}/.exec(src('main.js')).map(Number), d = Math.hypot(x - BEN_MARKET.npc[0], z - BEN_MARKET.npc[1]); assert.ok(d > 15, String(d)); for (const q of Q.MAIN) if (/Cú Mèo/.test(q.vi)) assert.ok(!/chợ/.test(q.vi), q.id); assert.match(quest('owl5').vi, /quảng trường/);
});
test('a quest of the harbour that is left behind says where it is', () => { for (const q of Q.MAIN) if (P.landOf(q) === 'harbor') assert.match(q.vi, /[Cc]ảng|Biển cả/, q.id); });
test("Mai's stories: after the last page nothing is ticked as done today", () => {
  assert.ok(!SR.finished({})); assert.ok(!SR.finished({ serial: { n: SR.PAGES - 1, day: 3 } })); assert.ok(SR.finished({ serial: { n: SR.PAGES, day: 3 } })); assert.ok(!SR.finished({ serial: null }));
  assert.ok(src('ui/journal.js').includes("storiesOver(p) ? [false, \"Mai's stories\", 'Con đã nghe hết các truyện của Mai.', '📖']"));
});

// ---------------------------------------------------------------- (26/12, turn 164) every main quest is done
/** A level 70 child with every main quest finished, written as the game writes it. */
function finished(region = 'dream', o = {}) {
  const p = hero(70, region); Object.assign(p.flags, { bridge_fixed: true, harbor_seen: true, badge1: true, boss1: true, boss2: true, boss3: true, boss4: true }); p.quests = { village: { step: 'done' }, forest: { step: 'done' } }; p.gates = Object.fromEntries(GATES.map((g) => [g, true]));
  p.mini = { ...(p.mini || {}), stars: [], best: { style: 1, cafe: 1, salon: 1 } }; p.dex = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['x' + i, 1])); p.treasure = { total: 1 }; p.letters = { village: 1, harbor: 1, forest: 1 }; p.lessons = {}; for (const [, land] of HUNTS) hunt(p, land).done = 2;
  for (const l of LAND_IDS) { p.flags['met_' + l] = true; p.flags[LAND_BOSSES[l].flag] = true; p.letters[l] = 1; p.lessons[l] = 3; } p.buddy = { met: { mai: 1, kit: 1 } }; Object.assign(p, o); assert.equal(Q.mainCurrent(p), null, (Q.mainCurrent(p) || {}).id); return p;
}
const live = (o = {}) => { const one = (id) => () => [{ id, x: 1, z: 2, text: id }]; return { teacher: one('teacher'), mai: one('mai'), mark: () => [], hunt: () => [], chest: one('c1'), bubble: one('b1'), ...o }; };
const goal = (p, day, o = {}, lv = live()) => { const places = P.afterPlaces(p, p.region, lv), g = Q.afterGoal(p, day, { lesson: true, left: 12, places, ...o }); if (g && g.place) assert.ok(places[g.place]().length, 'the arrow has the place the card names'); return g; };
const doAll = (p) => { for (const id of p.daily.ids) p.daily.prog[id] = Q.DAILY.find((q) => q.id === id).need; };
test('every quest done: a goal in every land on each of thirty days, and the arrow has a place for it', () => {
  const kinds = new Set(), homeless = new Set();
  for (const m of MAPS) { const p = finished(m.id), at = live(m.id === 'village' ? { song: live().mai, shop: live().mai } : {}); assert.equal(Q.goalNow(p, 1).q, null);
    for (let day = 1000; day < 1030; day++) { p.lessonDay = {}; const seen = [];
      for (let step = 0; step < 12; step++) { const g = goal(p, day, {}, at), was = seen.at(-1); assert.ok(g && g.en && g.vi, `${m.id} ${day}`); assert.ok(!/Welcome/.test(g.en)); assert.ok(g.en.length <= 60 && g.vi.length <= 230, g.vi); kinds.add(g.kind); seen.push(g.kind + g.en); if (!g.place) homeless.add(g.en); assert.notEqual(was, g.kind + g.en, 'what is done leaves the card');
        if (g.kind === 'lesson') { assert.equal(g.place, 'teacher'); p.lessonDay[m.id] = day; } else if (g.kind === 'daily') { const j = Q.DAILY.find((q) => g.en === 'Today: ' + q.en); assert.ok(p.daily.ids.includes(j.id)); p.daily.prog[j.id] = j.need; } else if (g.kind === 'mai') { assert.ok(SR.turnPage(p, day)); } else break; }
      assert.match(seen[0], /^lesson/); assert.match(seen.at(-1), /^star/); } }
  assert.deepEqual([...kinds].sort(), ['daily', 'lesson', 'mai', 'star']); assert.deepEqual([...homeless], ['Today: Find a hidden star'], 'finding it is the game: no arrow');
});
test('every quest done: the order, a job in her hands, somebody who waits, the last star, and one lesson a day', () => {
  const p = finished('dream'), day = 900; assert.equal(goal(p, day).en, "Today's lesson with Luma"); assert.match(goal(p, day).vi, /Con còn 12 từ chưa trả lời lần nào/); assert.ok(!/Con còn/.test(goal(p, day, { left: 0 }).vi)); assert.match(goal(finished('forest'), day).vi, /chú Sam/);
  p.lessonDay = { sky: day }; assert.notEqual(goal(p, day).kind, 'lesson', 'taken in another land today'); assert.equal(Q.lessonLeft(p, day), false); assert.equal(Q.lessonLeft(p, day + 1), true); assert.equal(Q.lessonLeft({}, day), true);
  hunt(p, 'dream').active = true; assert.equal(goal(p, day).kind, 'hunt'); assert.equal(goal(p, day).place, '', 'a reading job: no arrow'); assert.equal(goal(p, day, {}, live({ hunt: () => [{ id: 'hunt', x: 1, z: 1, text: 'Săn' }] })).place, 'hunt'); hunt(p, 'dream').active = false;
  assert.equal(goal(p, day).kind, 'daily'); doAll(p); assert.equal(goal(p, day).kind, 'mai'); p.serial = { n: 1, day }; assert.equal(goal(p, day).kind, 'star'); assert.equal(goal(p, day).place, 'gift'); assert.equal(goal(p, day, {}, live({ mark: () => [{ id: 'mark0', x: 3, z: 3, text: '!' }] })).kind, 'mark');
  p.mini.lv = Object.fromEntries(Object.keys(DEEP).map((id) => { const n = DEEP[id].LEVELS.length; return [id, { top: n, stars: Array(n).fill(3) }]; })); p.mini.pyramid = { room: LASTROOM + 1, stars: Object.fromEntries(Array.from({ length: LASTROOM }, (_, i) => ['p' + String(i + 1).padStart(2, '0'), 3])) };
  const t = BK.starTotal(p), g = goal(p, day); if (BK.nextGift(t) || BK.nextJar(t)) assert.fail('the marks are above all the stars there are: ' + t); assert.equal(g.kind, 'rest'); assert.equal(g.place, ''); assert.match(g.vi, /xong hết việc/);
});
test('a quest left, or the admin: exactly as before', () => {
  for (const id of ['dex', 'owl15', 'dream_lesson', 'dream_exam']) { const p = finished('dream'); if (id === 'dex') p.dex = {}; else if (id === 'owl15') delete p.gates[15]; else if (id === 'dream_lesson') p.lessons.dream = 1; else delete p.gates[70]; assert.ok(Q.goalNow(p, 5).q, id); assert.equal(goal(p, 5), null, id); }
  assert.equal(goal({ ...finished('dream'), admin: true }, 5), null); assert.equal(goal(newProfile('Neu', 6), 5), null);
});
test('the places of the card stand in this land', () => {
  for (const m of MAPS) { const p = finished(m.id), A = P.afterPlaces(p, m.id, live()); assert.ok(A.host().length, m.id); assert.ok(A.ground().length === 1 && /Lv \d+$/.test(A.ground()[0].text), m.id); assert.ok(A.gift().length, m.id); assert.equal(A.merchant().length, LAND[m.id] ? 1 : 0); for (const k of ['host', 'star', 'gift', 'ground', 'merchant', 'answer']) for (const o of A[k]()) assert.ok(o.id && Number.isFinite(o.x) && Number.isFinite(o.z) && o.text, m.id + k); assert.equal(P.afterPlaces(p, m.id, live({ chest: () => [] })).answer()[0].id.slice(0, 5), 'host_'); }
  assert.equal(P.groundFor('nowhere', 5), null); assert.match(P.groundFor('village', 1).text, /Lv 1$/);
});
test('the English of the card has only words a child can look up', () => {
  const p = finished('dream'), lines = ["Today's lesson with Luma", 'Finish your job from the board.', "Mai's new story page", 'Somebody here is waiting for you.', 'One more star!', '12 more stars!', 'You finished everything today!', ...Q.DAILY.map((q) => 'Today: ' + q.en)], bad = lines.flatMap((l) => explain(l, new Map()).unknown); assert.deepEqual(bad, []); for (const l of lines.slice(0, 7)) if (!/stars!|Luma/.test(l)) assert.ok(src('core/quests.js').includes(l), l); assert.ok(p);
});
test('the daily page promises no EXP at the top level of the best land', () => {
  const p = finished('dream'); assert.ok(!/EXP/.test(Q.dailyNote(p, true))); assert.match(Q.dailyNote(p, true), /160 vàng/); const q = hero(12, 'forest'); assert.equal(Q.dailyNote(q, false), `Mỗi ngày 3 việc mới. Mỗi việc thưởng ${Q.dailyReward(q).gold} vàng, ${Q.dailyReward(q).exp} EXP; xong cả 3 được thêm 30 vàng.`);
  const c = hero(20, 'forest'); assert.ok(!/EXP|\d+ vàng/.test(Q.dailyNote(c, true))); assert.ok(src('ui/journal.js').includes('dailyNote(p, !!(this.api.capped && this.api.capped()))')); assert.ok(src('main.js').includes('capped: () => Save.atCap({ ...profile, region: bestRegion() })'));
});
test('the game: the card and the arrow of that evening are one thing', () => {
  const m = src('main.js'), a = m.indexOf('function pickGoal'), body = m.slice(a, m.indexOf('\n}\n', a)); assert.ok(body.indexOf('wishGoal()') < body.indexOf('afterArrow()') && body.indexOf('afterArrow()') < body.indexOf('if (story) return'), 'after the owl and her wish, before the old order');
  assert.match(m, /afterNow = mq \? null : Q\.afterGoal\(/); assert.match(m, /if \(!mq\) return afterNow;/); assert.match(m, /over = !cur && !profile\.admin && Q\.lessonLeft\(/); assert.match(m, /Place\.groundFor\(L\.NAME, lv\)/);
});

test('the way on the world map only goes through gates that stand in the game', async () => {
  const W = await import('../src/core/world.js'), p = { admin: true, flags: {}, stats: { level: 70 }, gates: {} };
  assert.deepEqual(W.wayTo(p, 'forest', 'harbor'), ['forest', 'village', 'harbor']); assert.deepEqual(W.wayTo(p, 'desert', 'harbor'), ['desert', 'forest', 'village', 'harbor']);
  for (const a of W.MAPS) for (const b of W.MAPS) { const way = a.id !== b.id && W.wayTo(p, a.id, b.id); if (!way) continue; for (let i = 1; i < way.length; i++) assert.ok(W.gateTo(way[i - 1], way[i]), `${a.id} -> ${b.id}: no gate from ${way[i - 1]} to ${way[i]}`); }
  for (const m of W.MAPS) if (m.built && m.id !== 'village') assert.ok(W.wayTo(p, 'village', m.id), m.id);
});
