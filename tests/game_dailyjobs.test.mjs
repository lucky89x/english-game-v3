// (26/12, turn 163) The daily jobs of maps 4-12 and the goal card of a child who left a quest behind (core/quests.js, core/goalplace.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as Q from '../src/core/quests.js';
import * as P from '../src/core/goalplace.js';
import * as T from '../src/core/tasks.js';
import * as G from '../src/core/grambook.js';
import * as W from '../src/core/world.js';
import { newProfile, atCap, load, gateWaiting } from '../src/core/save.js';
import { shopQuest } from '../src/core/shopwords.js';
import { LAND, LAND_IDS } from '../src/core/regions/lands.js';
import { hunt, jobNow, LAND_BOSSES } from '../src/core/rules.js';
import { hosts, gamesOf } from '../src/core/hosts.js';
import { DEEP } from '../src/core/deep/index.js';
import { capOfMap, DAILY_SHARE, expNeed } from '../src/core/progress.js';

const src = (f) => readFileSync(fileURLToPath(new URL('../src/' + f, import.meta.url)), 'utf8').replace(/\r/g, '');
const quest = (id) => { const q = Q.MAIN.find((x) => x.id === id); assert.ok(q, id); return q; };
const job = (id) => { const q = Q.DAILY.find((x) => x.id === id); assert.ok(q, id); return q; };
const VILLAGE = ['star', 'song', 'shop'], OWN = Q.DAILY.filter((q) => q.map === 4).map((q) => q.id);

/** Does a main quest for real: writes into the save what the game writes. The hero gets the level it needs. */
function finish(p, q) {
  const f = p.flags, land = P.landOf(q), kind = LAND[land] ? q.id.slice(land.length + 1) : q.id, lv = (n) => { p.stats.level = Math.max(p.stats.level, n); };
  if (['letter', 'jars', 'bridge', 'gate'].includes(q.id)) { p.quests.village = { step: { letter: 'jars', jars: 'tom_bridge', bridge: 'plan', gate: 'done' }[q.id] }; if (q.id === 'bridge') f.bridge_fixed = true; if (q.id === 'gate') f.forest_open = true; }
  else if (/_read$/.test(q.id)) (p.letters = p.letters || {})[land] = 1;
  else if (/^(owl\d+|.+_exam)$/.test(q.id)) { const n = P.levelOf(q); lv(n); for (let g = 5; g <= n; g += 5) p.gates[g] = true; }
  else if (/boss/.test(q.id)) { lv(P.levelOf(q)); f[LAND[land] ? LAND_BOSSES[land].flag : q.id] = true; }
  else if (q.id === 'map2') f.map2 = true;
  else if (q.id === 'harbor') f.harbor_seen = true;
  else if (q.id === 'shops') (p.mini.best = p.mini.best || {}), Object.assign(p.mini.best, { style: 1, cafe: 1, salon: 1 });
  else if (q.id === 'dex') p.dex = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['x' + i, 1]));
  else if (q.id === 'treasure') p.treasure = { ...(p.treasure || {}), total: 1 };
  else if (/hunt/.test(q.id)) hunt(p, land).done = 2;
  else if (q.id === 'crystals') p.quests.forest = { step: 'done' };
  else if (kind === 'meet') f['met_' + land] = true;
  else if (kind === 'lesson') { (p.lessons = p.lessons || {})[land] = 3; }
  else if (kind === 'own') { (p.own = p.own || {})[land] = { s: 99, done: 1 }; }
  if (!q.done(p)) q.forced = true;
  return p;
}
const child = (level = 1, region = 'village') => { const p = newProfile('Test', 6); p.stats.level = level; p.region = region; p.gates = p.gates || {}; p.quests = p.quests || {}; p.mini = p.mini || { stars: [] }; return p; };
/** A child who has done every main quest before `id`, but not those of `skip`. */
const upTo = (id, region, skip = []) => { const p = child(1, region); for (const q of Q.MAIN) { if (q.id === id) break; if (!skip.includes(q.id)) finish(p, q); } return p; };

test('the helper of this test does every quest the way the game does', () => { const p = child(); for (const q of Q.MAIN) { finish(p, q); assert.ok(q.done(p), q.id); assert.ok(!q.forced, q.id); } assert.equal(Q.mainCurrent(p), null); });

test('maps 4-12: sixty days give nine or more different jobs, one of the land each day, none twice running, none of the village or the harbour', () => {
  for (const land of LAND_IDS) for (const id of ['a', 'p17', 'kid-2']) {
    const p = child(capOfMap(land) - 2, land), seen = {}; p.id = id; p.flags.map2 = true; let was = [];
    for (let day = 0; day < 60; day++) {
      hunt(p, land).i = day % 4; const d = Q.dailyOf(p, 20000 + day), own = d.ids.filter((x) => OWN.includes(x)); assert.equal(new Set(d.ids).size, 3); assert.equal(own.length, 1, d.ids.join());
      assert.ok(!d.ids.some((x) => x.startsWith('sea_') || VILLAGE.includes(x) || x === 'right'), d.ids.join()); assert.ok(!d.ids.some((x) => was.includes(x)), `${land} day ${day}: ${was} then ${d.ids}`);
      if (own[0] === 'land_read') assert.ok(jobNow(p, land).type, 'the board has a reading job now'); assert.equal(Q.dailyOf(p, 20000 + day), d, 'the same all day'); for (const x of d.ids) seen[x] = (seen[x] || 0) + 1; was = d.ids;
    }
    assert.ok(Object.keys(seen).length >= 9, `${land} ${id}: ${JSON.stringify(seen)}`); assert.ok(Math.max(...OWN.map((x) => seen[x] || 0)) < 30, JSON.stringify(seen));
  }
});
test('no job is given on a day it cannot be done', () => {
  for (const land of LAND_IDS) {
    const p = child(60, land), can = (id, day = 7) => { const q = job(id); return !q.can || q.can(p, land, day); };
    for (let i = 0; i < 16; i++) { hunt(p, land).i = i; assert.equal(can('land_read'), !!jobNow(p, land).type); }
    assert.ok(can('land_shop')); p.shopQuest = { [land]: 7 }; assert.ok(!can('land_shop')); assert.ok(can('land_shop', 8));
    assert.ok(can('land_star')); const mine = hosts().filter((h) => h.region === land && !h.guest).flatMap((h) => gamesOf(h)).filter((g) => g !== 'pyramid'); assert.ok(mine.length, land);
    p.mini.lv = {}; for (const g of mine) p.mini.lv[g] = { top: DEEP[g].LEVELS.length, stars: DEEP[g].LEVELS.map(() => 1), got: DEEP[g].LEVELS.map(() => 1) }; assert.ok(!can('land_star'), land + ': every level has its star');
    assert.ok(LAND[land].chests.length >= 5 && LAND[land].spots.length >= 3 && LAND[land].shopAt, land);
    for (let day = 0; day < 40; day++) { p.daily = null; p.shopQuest = { [land]: day }; hunt(p, land).i = 0; const d = Q.dailyOf(p, day); assert.equal(d.ids.length, 3); assert.ok(d.ids.some((x) => ['land_clean', 'land_gram'].includes(x)), d.ids.join()); }
  }
  for (const grade of [6, 7, 8, 9]) for (let u = 4; u <= 12; u++) assert.equal(G.ask({}, grade, u, 3, 5).length, 3, `grammar of grade ${grade} Unit ${u}`);
});
test('the daily lesson alone finishes neither the answers nor the grammar', () => {
  const cards = Array.from({ length: 9 }, (_, i) => ({ id: 'w' + i, word: 'word' + 'abcdefghi'[i], vi: 'nghĩa ' + i })), most = T.lessonPlan(cards.slice(0, T.LESSON_WORDS), { pool: cards }).length + 3;
  assert.ok(most < job('right12').need, `${most} answers`); assert.ok(3 < job('land_gram').need); assert.equal(job('right12').ev, 'right');
  for (const [region, flags, id] of [['village', {}, 'right'], ['village', { bridge_fixed: true }, 'right12'], ['harbor', { map2: true }, 'right12'], ['forest', { map2: true }, 'right12'], ['sky', { map2: true }, 'right12']]) {
    const seen = new Set(); for (let day = 0; day < 60; day++) for (const x of Q.dailyOf({ id: 'k', region, flags, gates: {}, stats: { level: 5 }, mini: { stars: [] } }, day).ids) seen.add(x); assert.ok(seen.has(id), region); assert.ok(!seen.has(id === 'right' ? 'right12' : 'right'), region);
  }
});
test('a day already drawn stays, and its old job can be claimed; the pay is the same for every job', () => {
  const p = child(36, 'sky'), old = (p.daily = { day: 9, ids: ['right', 'mini', 'kill'], prog: { right: 5 }, claimed: {}, bonus: false }); assert.equal(Q.dailyOf(p, 9), old); Q.track(p, 9, 'gram', 4); Q.track(p, 9, 'read_job'); assert.deepEqual(old.prog, { right: 5 });
  const r = Q.claimDaily(p, 9, 'right'); assert.equal(r.exp, Math.round(expNeed(36) * DAILY_SHARE)); assert.equal(Q.claimDaily(p, 9, 'right'), null); assert.ok(!Q.dailyOf(p, 10).ids.some((x) => old.ids.includes(x)), 'and tomorrow brings others');
  for (const id of OWN) { const q = job(id); p.daily = { day: 1, ids: [id, 'mini', 'kill'], prog: {}, claimed: {}, bonus: false }; assert.equal(Q.claimDaily(p, 1, id), null); assert.equal(Q.track(p, 1, q.ev, q.need)[0], q); assert.equal(Q.track(p, 1, q.ev, 5).length, 0); assert.deepEqual(Q.claimDaily(p, 1, id), r); assert.equal(Q.claimDaily(p, 1, id), null); }
});
test('the game counts every event of the new jobs where the thing happens', () => {
  const m = src('main.js'), c = src('game/combat.js');
  assert.ok(c.includes('this.api.onJob(this.region, q)') && m.includes("if (job && job.type) track('read_job')")); assert.ok(m.includes("if (!res.wrong) track('chest_clean')")); assert.ok(m.includes("track('star_new', lev.newStar)"));
  assert.ok(m.includes("Gram.note(profile, q, ok, Review.today()); if (ok) track('gram'); }")); assert.equal(m.split("track('gram')").length - 1, m.split('ui.build(').length, 'gramMark and every sentence put in order');
  for (const ev of new Set(Q.DAILY.map((q) => q.ev))) assert.ok([m, src('game/minigames.js'), src('ui/shop.js'), src('ui/music.js')].some((s) => s.includes(`track('${ev}'`)), ev);
  for (const q of Q.DAILY) { assert.ok(!/[àáảãạăâđêôơư]/i.test(q.en)); assert.ok(q.vi.length > 10); }
});

const LEFT = ['shops', 'dex', 'treasure', 'hunt3'];
test('a quest left behind in the harbour gives the card to the land she stands in', () => {
  const at = (id, region, skip = LEFT) => Q.goalNow(upTo(id, region, skip), 5).q.id;
  assert.equal(Q.mainCurrent(upTo('hunt2', 'forest', LEFT)).id, 'shops'); assert.equal(at('hunt2', 'forest'), 'hunt2'); assert.equal(at('crystals', 'forest'), 'crystals'); assert.equal(at('boss3', 'forest'), 'boss3');
  for (const l of LAND_IDS) for (const k of ['meet', 'hunt', 'read', 'own', 'lesson', 'boss', 'exam']) assert.equal(at(`${l}_${k}`, l), `${l}_${k}`);
  assert.equal(at('desert_hunt', 'harbor'), 'shops', 'back in the harbour: what is left there'); assert.equal(at('desert_hunt', 'isle'), 'shops'); assert.equal(at('desert_hunt', 'village'), 'desert_hunt', 'in the village: the way ahead'); assert.equal(at('desert_hunt', 'forest'), 'desert_hunt');
  assert.equal(at('desert_meet', 'forest'), 'desert_meet', 'the forest is done: the story goes on, not back'); assert.equal(at('crystals', 'village'), 'crystals');
  const end = child(70, 'dream'); for (const q of Q.MAIN) if (q.id !== 'dex') finish(end, q); assert.equal(Q.goalNow(end, 5).q.id, 'dex', 'nothing else in the world: the one left behind'); finish(end, quest('dex')); assert.equal(Q.goalNow(end, 5).q, null);
  // nothing left behind: every child sees what she saw before
  for (const q of Q.MAIN) { const p = upTo(q.id, P.landOf(q)); assert.equal(Q.goalNow(p, 5).q, Q.mainCurrent(p), q.id); }
});
test('the lesson of the day is over: the next quest of the land, then the way ahead, then the lesson again', () => {
  const p = upTo('desert_lesson', 'desert', LEFT); p.lessons = { desert: 1 }; p.lessonDay = { desert: 5 }; let g = Q.goalNow(p, 5); assert.deepEqual([g.q.id, g.wait, g.land], ['desert_boss', 1, 'desert']); g = Q.goalNow(p, 6); assert.deepEqual([g.q.id, g.wait], ['desert_lesson', 0]);
  finish(p, quest('desert_boss')); finish(p, quest('desert_exam')); g = Q.goalNow(p, 5); assert.deepEqual([g.q.id, g.wait], ['mountain_meet', 1]); const b = Q.questBook(p, 5); assert.equal(b.land, 'desert'); assert.ok(b.left.includes(quest('desert_lesson')) && b.left.includes(quest('dex')));
  const e = child(70, 'dream'); for (const q of Q.MAIN) if (q.id !== 'dream_lesson') finish(e, q); e.lessons.dream = 2; e.lessonDay = { dream: 5 }; g = Q.goalNow(e, 5); assert.deepEqual([g.q.id, g.wait], ['dream_lesson', 0]);
});
test('card and arrow: the quest is in this land, or the gate towards it is known; a child who follows the card does every quest', () => {
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, may = Q.MAIN.filter((q) => /^(shops|dex|treasure|hunt3|hunt2|harbor_read|boss3)$|_(hunt|lesson|read)$/.test(q.id));
  for (let run = 0; run < 40; run++) {
    const skip = new Set(may.filter(() => rnd() < 0.4).map((q) => q.id)), p = child(); let steps = 0;
    while (Q.mainCurrent(p)) {
      assert.ok(steps++ < 400, 'it ends'); const { q } = Q.goalNow(p, 5), land = P.landOf(q); assert.ok(q && !q.done(p));
      const here = p.region === 'isle' ? 'harbor' : p.region; if (land !== here) { const gate = P.gateTowards(p, here, q); assert.ok(gate, `${here} -> ${q.id}`); assert.ok(W.canGo(p, here, gate.to).ok); assert.ok(atCap(p), `${here} ${p.stats.level} ${q.id}: the arrow goes to the gate`); p.region = gate.to; continue; }
      assert.equal(P.gateTowards(p, here, q), null);
      if (skip.has(q.id)) { skip.delete(q.id); const next = Q.MAIN.find((x) => !x.done(p) && P.landOf(x) === here && /^owl|_exam$|boss|_meet$|^(harbor|crystals|map2)$/.test(x.id)); if (next) { finish(p, next); const far = [...W.openLands(p, here)].sort((a, b) => W.mapNo(b) - W.mapNo(a))[0]; p.region = far; continue; } }      // she does something else and walks on
      finish(p, q); if (rnd() < 0.1) p.region = [...W.openLands(p, here)][0];
    }
    assert.equal(Q.mainToClaim(p).length, Q.MAIN.length); for (const q of Q.MAIN) assert.ok(Q.claimMain(p, q.id), q.id); assert.equal(Q.mainToClaim(p).length, 0);
  }
  const m = src('main.js'); assert.ok(m.includes('Place.gateTowards(profile, L.NAME, mq) ||') && m.includes("(!Save.atCap(profile) || (!!cur && cur.id === land + '_lesson'))"), 'the arrow follows the card at the top level too');
});
test('the quest book: what is left behind has its own place, is never locked, and nothing is lost', () => {
  for (const id of ['hunt2', 'desert_hunt', 'sky_boss', 'dream_exam']) { const l = P.landOf(quest(id)), p = upTo(id, l, [...LEFT, 'mountain_hunt']), b = Q.questBook(p, 5), all = [b.now, ...b.claim, ...b.next, ...b.left, ...b.later, ...b.done].filter(Boolean); assert.equal(all.length, Q.MAIN.length); assert.equal(new Set(all).size, Q.MAIN.length); assert.equal(b.now.id, id); assert.ok(LEFT.every((x) => b.left.includes(quest(x)))); assert.ok(!b.next.some((q) => LEFT.includes(q.id))); }
  const p = upTo('hunt2', 'forest', LEFT); for (const x of [...LEFT, 'owl15', 'boss2']) assert.ok(Q.anyTime(p, quest(x)), x); assert.ok(!Q.anyTime(child(), quest('dex'))); assert.ok(!Q.anyTime(upTo('crystals', 'forest'), quest('hunt2')), 'the board of the forest waits for the crystals');
});

// ---------------------------------------------------------------- what the second reader found
test('no job two days running in ANY land, the forest and the harbour after its exam too: they had five jobs for three places', () => {
  for (const [region, gates] of [['village', { 5: true }], ['harbor', { 5: true }], ['harbor', { 5: true, 10: true }], ['isle', { 10: true }], ['forest', { 5: true, 10: true }], ['desert', { 10: true, 20: true }]]) for (const id of ['a', 'p17', 'kid-2']) {
    const p = child(14, region), seen = new Set(); p.id = id; p.gates = gates; p.flags = { ...p.flags, map2: true, bridge_fixed: true }; let was = [];
    for (let day = 0; day < 60; day++) { const d = Q.dailyOf(p, day).ids; assert.equal(new Set(d).size, 3); assert.ok(!d.some((x) => was.includes(x)), `${region} day ${day}: ${was} then ${d}`); if (!LAND[region]) assert.ok(!d.some((x) => ['land_read', 'land_shop'].includes(x)), 'a board or a merchant of maps 4-12 only there'); if (region === 'isle') assert.ok(!d.includes('land_star')); d.forEach((x) => seen.add(x)); was = d; }
    if (region === 'forest') assert.deepEqual([...seen].sort(), ['bubble', 'chest', 'kill', 'land_clean', 'land_gram', 'land_star', 'mini', 'right12']);
  }
});
test('a broken save, and the saves of the fixtures, still get their three jobs, a card and a book', () => {
  for (const bad of [{ hunt4: {} }, { hunt4: { i: 'x' } }, { shopQuest: null }, { mini: undefined }, { mini: { lv: { torch: 5 } } }, { gates: undefined }, { lessons: null, lessonDay: null }, { daily: { day: 3 } }, { daily: { day: 3, ids: ['no_such_job', 'mini'], prog: {}, claimed: {} } }, { daily: { day: 2, ids: 'abc' } }]) {
    const p = { ...child(22, 'desert'), ...bad }; assert.equal(Q.dailyOf(p, 3).ids.length, 3, JSON.stringify(bad)); Q.track(p, 3, 'mini'); assert.ok(Q.dailyDone(p, 3) <= 3); assert.ok(Q.goalNow(p, 3).q); assert.ok(Q.questBook(p, 3).now);
  }
  for (const f of ['save_2026-11-25', 'save_levels', 'save_levels_broken']) { const raw = JSON.parse(readFileSync(fileURLToPath(new URL(`./fixtures/${f}.json`, import.meta.url)), 'utf8')).storage;
    for (const p of load({ getItem: (k) => raw[k] ?? null, setItem() {}, removeItem() {} }).profiles) for (const region of [p.region, 'village', 'isle', ...LAND_IDS]) for (const day of [1, 2]) { p.region = region; assert.equal(Q.dailyOf(p, day).ids.length, 3); const { q } = Q.goalNow(p, day); assert.ok(q); P.gateTowards(p, region, q); assert.equal(Q.questBook(p, day).now, q); } }
});
test('the owl waits for an exam: the card says so, as the arrow does, whatever else is open', () => {
  const exams = Q.MAIN.filter((q) => Q.examLevel(q)); assert.deepEqual(exams.map((q) => Q.examLevel(q)), [5, 10, 15, 20, 25, 30, 35, 45, 50, 55, 60, 65, 70]);
  for (const q of exams) for (const skip of [[], LEFT]) {
    const land = P.landOf(q), first = Q.MAIN.find((x) => P.landOf(x) === land && !/letter|jars|bridge|gate/.test(x.id)), p = upTo(first.id, land, skip); p.stats.level = Q.examLevel(q); assert.equal(gateWaiting(p), Q.examLevel(q), q.id);
    for (const region of [land, 'village']) { p.region = region; assert.equal(Q.goalNow(p, 5).q.id, q.id, `${q.id} in ${region}`); assert.equal(Q.questBook(p, 5).now, q); }
    p.region = land; p.gates[Q.examLevel(q)] = true; assert.notEqual(Q.goalNow(p, 5).q, q, 'and then the rest of the land'); assert.ok(!Q.goalNow(p, 5).q.done(p));
  }
  const p = upTo('sky_hunt', 'sky'); p.stats.level = 40; assert.equal(gateWaiting(p), 40); assert.equal(Q.goalNow(p, 5).q.id, 'sky_hunt', 'the review of level 40 is no quest of the book');
});
test('after an exam the owl names what the road really asks, not the first open job of the card', () => {
  const p = upTo('hunt2', 'forest', LEFT); p.stats.level = 20; for (const g of [15, 20]) p.gates[g] = true; assert.equal(Q.goalNow(p, 5).q.id, 'hunt2'); for (const at of ['village', 'forest']) assert.match(P.roadAsks(p, at, 'desert'), /Golem Cổ/); p.flags.boss2 = true; assert.equal(P.roadAsks(p, 'village', 'desert'), '');
  for (const l of LAND_IDS.slice(1)) { const from = LAND[l].from, c = upTo(`${from}_hunt`, from); c.stats.level = capOfMap(from); c.gates[capOfMap(from)] = true; assert.match(P.roadAsks(c, from, l), /^Đánh bại /, l); }
  assert.ok(src('main.js').includes('todo = next && !open ? Place.roadAsks(profile, L.NAME, next.id)'));
});
test("the merchant's word quest is counted by a shop alone, not by a job for Kit or Mai or by a guest at home; every merchant has one", () => {
  assert.equal(job('land_shop').ev, 'shop_words'); assert.ok(src('ui/shop.js').includes("this.api.track('shop_words')")); for (const f of ['main.js', 'ui/home.js']) assert.ok(!src(f).includes('shop_words'), f);
  for (const l of LAND_IDS) for (let i = 0; i < 20; i++) assert.equal((shopQuest(child(30, l), l) || []).length, 3, l);
});
test('card and book name the land of a quest that is somewhere else, and the book draws what is left behind', () => {
  const m = src('main.js'), j = src('ui/journal.js'); assert.ok(m.includes("/^(.+)_(?:own|read|lesson)$/.exec(mq.id)") && m.includes("own[1] !== L.NAME ? `Về ${LAND[own[1]].vi}. `"));
  assert.ok(j.includes("fold('left', B.left.length") && j.includes('B.left.map((q) => row(q') && j.includes('whereOf(q) + viOf(q)') && j.includes('B.left.includes(q)') && j.includes('B.wait ? B.land'));
});
