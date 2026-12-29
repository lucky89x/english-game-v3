// node --test tests/unit.test.mjs   everything in one process; node tests/unit_all.mjs   the same tests, one process for each file (about four times faster)
import { readdirSync as testFiles } from 'node:fs';
if (!process.env.UNIT_SPLIT) for (const f of testFiles(new URL('.', import.meta.url)).filter((x) => /^(game_\w+|lantern)\.test\.mjs$/.test(x)).sort()) await import('./' + f);
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/core/layout.js';
import { findPath, isReachableCell } from '../src/core/nav.js';
import * as R from '../src/core/review.js';
import * as S from '../src/core/save.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('layout: river is water, bridges and stones are walkable', () => {
  for (const z of [-30, 0, 20, 50]) assert.ok(L.inWater(L.riverX(z), z), 'river centre at z=' + z);
  for (const b of L.BRIDGES) { assert.ok(!L.inWater(b.x, b.z)); assert.ok(L.walkable(b.x, b.z)); assert.ok(L.walkHeight(b.x, b.z) > L.WATER_LEVEL + 0.8); }
  for (const s of L.STONES) assert.ok(L.walkable(s.x, s.z, 0.2));
});
test('layout: every landmark spot and the entrance are walkable and dry', () => {
  for (const l of L.LANDMARKS) assert.ok(L.walkable(l.spot[0], l.spot[1]), l.id);
  assert.ok(L.walkable(L.ENTRANCE.x, L.ENTRANCE.z - 3));
});
test('layout: no tree or rock stands on a path', () => {
  for (const t of L.TREES) if (Math.hypot(t.x, t.z) < L.PLAY_RADIUS) assert.ok(L.pathDistance(t.x, t.z) > 1.2, 'tree on path');
  for (const r of L.ROCKS) assert.ok(L.pathDistance(r.x, r.z) > 1.0, 'rock on path');
  assert.ok(L.TREES.length > 300);
});
test('layout: the north cliff blocks walking, the map rim stops the player', () => {
  assert.ok(!L.canStep(20, -51, 20, -55.5));
  assert.ok(!L.walkable(0, L.PLAY_RADIUS + 1));
});
test('nav: a route exists from the entrance to every landmark and never touches water', () => {
  for (const l of L.LANDMARKS) {
    const path = findPath(L.ENTRANCE.x, L.ENTRANCE.z - 3, l.spot[0], l.spot[1]);
    assert.ok(path && path.length > 5, 'route to ' + l.id);
    for (const p of path) assert.ok(!L.inWater(p.x, p.z), 'dry route to ' + l.id);
  }
});
test('nav: destinations in water or inside a solid are refused', () => {
  assert.equal(findPath(L.ENTRANCE.x, L.ENTRANCE.z - 3, L.riverX(0), 0), null);
  assert.ok(!isReachableCell(17, -30));
  assert.equal(findPath(L.ENTRANCE.x, L.ENTRANCE.z - 3, 17, -30), null);
});
test('review: wrong repeats today, hint keeps the interval short, clean answers space out', () => {
  const w = {};
  assert.equal(R.record(w, 'a', { correct: false }, 100).due, 100);
  assert.equal(R.record(w, 'a', { correct: true, hints: 1 }, 100).due, 101);
  R.record(w, 'a', { correct: true, hints: 0 }, 101);
  assert.equal(w.a.box, 2); assert.equal(w.a.due, 103);
  for (let k = 0; k < 8; k++) R.record(w, 'a', { correct: true, hints: 0 }, w.a.due);      // answered each time it is due
  assert.equal(w.a.box, R.MAX_BOX); assert.equal(w.a.due - w.a.last, 30);
  const due0 = w.a.due, box0 = w.a.box; R.record(w, 'a', { correct: true, hints: 0 }, w.a.last + 1);      // (26/11) an early right answer does not push the word further away
  assert.equal(w.a.due, due0); assert.equal(w.a.box, box0);
  const c = {}; for (let k = 0; k < 6; k++) R.record(c, 'b', { correct: true, hints: 0 }, 200); assert.equal(c.b.box, 1, 'six right answers in one day are one step, not six');
  assert.deepEqual(R.dueIds(w, w.a.last), []);
  assert.deepEqual(R.dueIds({ x: { box: 2, due: 5 }, y: { box: 0, due: 5 } }, 6), ['y', 'x']);
});
test('save: profiles are separate, saves are versioned, v1 migrates, newer versions are refused', () => {
  const st = mem(), store = S.emptyStore();
  const a = S.newProfile('An', 6), b = S.newProfile('Minh', 8);
  store.profiles.push(a, b); a.stats.gold = 50;
  S.persist(store, st);
  const back = S.load(st);
  assert.equal(back.version, S.SAVE_VERSION); assert.equal(back.profiles.length, 2);
  assert.equal(back.profiles[0].stats.gold, 50); assert.equal(back.profiles[1].stats.gold, 0);
  const old = S.migrate({ version: 1, name: 'Bé', grade: 7, words: { w: { box: 1 } } });
  assert.equal(old.version, 2); assert.equal(old.profiles[0].grade, 7); assert.ok(old.profiles[0].words.w);
  assert.throws(() => S.migrate({ version: 99 }));
  assert.equal(S.newProfile('x', 3).grade, 6);
});
test('save: export / import round-trips a profile', () => {
  const store = S.emptyStore(), p = S.newProfile('An', 9); p.words.k = { box: 3 };
  const text = S.exportProfile(p), other = S.emptyStore();
  const got = S.importProfile(other, text);
  assert.equal(got.name, 'An'); assert.equal(other.profiles[0].words.k.box, 3);
  assert.throws(() => S.importProfile(store, '{"kind":"other"}'));
});
test('save: skill counters separate first-try from hinted answers; exp levels up', () => {
  const p = S.newProfile('An', 6);
  S.recordSkill(p, 'reading', true, 0); S.recordSkill(p, 'reading', true, 2); S.recordSkill(p, 'reading', false, 1);
  assert.deepEqual(p.skills.reading, { attempts: 3, correct: 2, firstTry: 1, hints: 3 });
  assert.equal(S.addExp(p, S.expNeed(1) + 10), 1); assert.equal(p.stats.level, 2);
});

// ---------------------------------------------------------------- quest logic (no browser)
import { ForestQuest, TARGETS, landmark } from '../src/game/quest.js';
import { CLUES } from '../src/game/content.js';
function harness(grade = 6) {
  const profile = S.newProfile('An', grade), log = [];
  const ui = { dialogue: (pages, done) => { log.push(pages); if (done) done(); }, choose: (page, options, pick) => { ui.pending = { page, options, pick }; } };
  const quest = new ForestQuest({ profile, save() {}, ui, sfx() {}, wordId: (w) => 'forest:' + w, onChange() {} });
  return { profile, quest, ui, log };
}
test('content: every landmark has a clue for grades 6-9 and the key phrase is inside the clue', () => {
  for (const [id, row] of Object.entries(CLUES)) for (const g of [6, 7, 8, 9]) { assert.ok(row[g], id + ' g' + g); assert.ok(row[g][0].includes(row[g][1]), id + ' key g' + g); assert.ok(landmark(id)); }
  assert.ok(!CLUES.waterfall[9][0].includes('waterfall'), 'grade 9 paraphrases instead of naming the place');
});
test('quest: wrong crystal is explained and recorded, hints lower the reward, guessing is not rewarded', () => {
  const { profile, quest, log } = harness(6);
  quest.talkTom();
  assert.equal(quest.step, 'seek'); assert.equal(quest.q.order.length, TARGETS);
  const first = quest.targetId, other = quest.crystalIds().find((id) => id !== first);
  assert.equal(quest.touch(other), false);
  assert.ok(log.at(-1)[0].vi.includes(landmark(other).vi), 'explains what the wrong place is');
  assert.equal(profile.words['forest:' + landmark(first).en].box, 0);
  assert.equal(quest.touch(first), true);
  assert.equal(profile.stats.gold, 1, 'after a wrong guess only 1 gold');
  quest.hint(); quest.hint();
  assert.equal(quest.q.hint, 2);
  const second = quest.targetId; quest.touch(second);
  assert.equal(profile.stats.gold, 1 + 3);
  assert.equal(profile.words['forest:' + landmark(second).en].box, 1, 'hinted answer stays on a short interval');
  const third = quest.targetId; quest.touch(third);
  assert.equal(profile.stats.gold, 4 + 5);
  assert.equal(profile.skills.reading.firstTry, 1);
  assert.ok(!quest.crystalIds().includes(first), 'collected crystals are gone');
});
test('quest: five crystals lead to the tree challenge and a clear ending', () => {
  const { profile, quest, ui } = harness(8);
  quest.talkTom();
  for (let i = 0; i < TARGETS; i++) quest.touch(quest.targetId);
  assert.equal(quest.step, 'tree');
  quest.treeChallenge();
  for (let n = 0; n < 3; n++) { const want = landmark(quest.q.order[n]).en; ui.pending.pick(ui.pending.options.indexOf(want)); }
  assert.equal(quest.step, 'done'); assert.equal(quest.q.review, 3);
  assert.ok(profile.flags.compass_piece_forest); assert.ok(profile.skills.vocabulary.correct === 3);
});

// ---------------------------------------------------------------- village region
test('village: landmarks, spawn and the village bridge are walkable; forest gate is reachable; no tree in the square', () => {
  L.setRegion('village');
  try {
    assert.equal(L.NAME, 'village');
    assert.ok(L.walkable(L.SPAWN.x, L.SPAWN.z));
    const [vb] = L.BRIDGES; assert.ok(L.walkable(vb.x, vb.z) && !L.inWater(vb.x, vb.z));
    assert.ok(L.inWater(L.riverX(20), 20));
    for (const l of L.LANDMARKS.filter((x) => x.spot)) assert.ok(L.walkable(l.spot[0], l.spot[1]), l.id);
    const ex = L.EXITS[0];
    for (const [x, z] of [[ex.x, ex.z + 1.5], [40, 8], [-15.5, 30], [15.5, 15]]) assert.ok(findPath(L.SPAWN.x, L.SPAWN.z, x, z), 'route to ' + x + ',' + z);
    assert.equal(findPath(L.SPAWN.x, L.SPAWN.z, 0, -25.5), null, 'inside the hall');
    assert.ok(L.TREES.every((t) => Math.hypot(t.x, t.z - 4) > 9 && L.pathDistance(t.x, t.z) > 1.2 || Math.hypot(t.x, t.z) > L.PLAY_RADIUS));
  } finally { L.setRegion('forest'); }
});

test('village: the south bridge starts broken; minimap routes go round by the village bridge until it is fixed', () => {
  L.setRegion('village');
  try {
    const s = L.BRIDGES.find((b) => b.id === 'south'), w = [s.x - L.BRIDGE_LEN / 2 - 1.75, s.z], e = [s.x + L.BRIDGE_LEN / 2 + 1.75, s.z];      // (12/12) the bridges are 21 m long now
    const onSouth = (p) => Math.abs(p.z - s.z) < 1.5 && Math.abs(p.x - s.x) < L.BRIDGE_LEN / 2;
    assert.equal(s.open, false);
    assert.ok(!L.walkable(s.x, s.z) && L.inWater(s.x, s.z), 'broken middle is water');
    assert.ok(!L.canStep(s.x - 0.5, s.z, s.x + 0.5, s.z));
    const round = findPath(...w, ...e);
    assert.ok(round && round.length > 40 && !round.some(onSouth), 'detour by the village bridge, never over the gap');
    assert.ok(round.some((p) => Math.abs(p.z - L.BRIDGES[0].z) < 1.5 && L.onBridge(p.x, p.z)), 'the detour uses the village bridge');
    assert.ok(L.setBridgeOpen('village', 'south', true));
    assert.ok(L.walkable(s.x, s.z) && !L.inWater(s.x, s.z) && L.walkHeight(s.x, s.z) > L.WATER_LEVEL + 0.8);
    const straight = findPath(...w, ...e);
    assert.ok(straight.length < 30 && straight.some(onSouth), 'fixed bridge is the short way');      // (12/12) 24.5 m from end to end
    assert.equal(L.setBridgeOpen('village', 'south', true), false, 'no change, no rebuild');
  } finally { L.setBridgeOpen('village', 'south', false); L.setRegion('forest'); }
});
test('village: bridge things and Sam / Pip spots are on dry, reachable ground', () => {
  L.setRegion('village');
  try { for (const [id, [x, z]] of Object.entries(BRIDGE_SPOTS)) assert.ok(L.walkable(x, z, 0.9) && findPath(L.SPAWN.x, L.SPAWN.z, x, z), id); }
  finally { L.setRegion('forest'); }
});
test('content: bridge quest is written for grades 6-9, English lines carry no Vietnamese', () => {
  assert.deepEqual(Object.keys(BRIDGE).map(Number), [6, 7, 8, 9]);
  const vi = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
  for (const b of Object.values(BRIDGE)) {
    assert.equal(b.steps.length, 4); assert.equal(b.ask.length, 4); assert.equal(new Set(b.steps).size, 4);
    for (const line of [...b.need, ...b.plan]) assert.ok(!vi.test(line.en), line.en);
    for (const st of b.steps) assert.ok(!/\b(first|next|then|finally|before|after)\b/i.test(st), 'no sequence word in an option: ' + st);
    assert.deepEqual(Object.values(b.items).map((i) => i.decoy).sort(), ['boulder', 'chain']);
  }
});

// ---------------------------------------------------------------- village story (no browser)
import { VillageStory, CUSTOMERS } from '../src/game/village.js';
import { BRIDGE, BRIDGE_SPOTS } from '../src/game/content.js';
function villageHarness({ noBridge = false, grade = 6, letter = { letter: 'Dear Tom,\n\nPlease give it to the librarian.', question: 'Who gets it?', choices: ['The librarian', 'Nam', 'Mai'], answer: 0, hint: 'đọc lại' }, n = 8 } = {}) {
  const profile = S.newProfile('An', grade), log = [];
  const cards = Array.from({ length: n }, (_, i) => ({ id: `g${grade}_u01:w${i}`, word: 'w' + i, vi: 'nghĩa ' + i }));
  const ui = { dialogue: (pages, done) => { log.push(pages); if (done) done(); }, choose: (page, options, pick) => { ui.pending = { page, options, pick }; } };
  const fixed = { n: 0 };
  const story = new VillageStory({ profile, save() {}, ui, sfx() {}, onChange() {}, letter, cards, cardOf: (id) => cards.find((c) => c.id === id), bridge: noBridge ? null : BRIDGE[grade] || null, onBridgeFixed: () => fixed.n++ });
  return { profile, story, ui, log, cards, fixed };
}
test('village: letter read with a wrong then a right answer, hint only after the mistake, reward once', () => {
  const { profile, story, ui } = villageHarness();
  story.talkTom(); assert.equal(story.step, 'letter_find');
  story.readLetter();
  assert.equal(ui.pending.page.vi, undefined, 'no Vietnamese before the first try');
  ui.pending.pick(1);
  assert.ok(ui.pending.page.vi.includes('đọc lại'), 'hint after a wrong answer');
  ui.pending.pick(0);
  assert.equal(story.step, 'letter_return'); assert.equal(profile.stats.gold, 3);
  assert.deepEqual(profile.skills.reading, { attempts: 2, correct: 1, firstTry: 0, hints: 1 });
  story.talkTom(); assert.equal(story.step, 'jars'); assert.equal(profile.stats.gold, 23);
  story.talkTom(); assert.equal(profile.stats.gold, 23, 'Tom pays once');
});
test('village: a grade without a letter is told so and continues (no borrowed content)', () => {
  const { story, log } = villageHarness({ grade: 7, letter: null });
  story.talkTom(); story.readLetter();
  assert.ok(log.at(-1)[0].vi.includes('lớp 7 chưa được soạn')); assert.equal(story.step, 'letter_return');
});
test('village: word jars — wrong jar teaches, first-try pays more, due words come first, gate opens after', () => {
  const { profile, story, cards } = villageHarness();
  story.q.step = 'jars';
  R.record(profile.words, cards[5].id, { correct: false }, R.today());          // due review word
  story.talkBen();
  assert.ok(story.market && story.step === 'jars_play');
  assert.equal(story.customer.target.id, cards[5].id, 'due word asked first');
  assert.equal(story.customer.options.length, 4);
  assert.equal(new Set(story.customer.options.map((o) => o.vi)).size, 4);
  const wrong = story.customer.options.findIndex((o) => o.id !== story.customer.target.id);
  assert.equal(story.serve(wrong), false);
  assert.ok(story.customer.said.includes('I need'));
  const g0 = profile.stats.gold;
  story.serve(story.customer.options.findIndex((o) => o.id === story.customer.target.id));
  assert.equal(profile.stats.gold, g0 + 1);
  for (let i = 1; i < CUSTOMERS; i++) story.serve(story.customer.options.findIndex((o) => o.id === story.customer.target.id));
  assert.equal(story.market, null); assert.equal(story.step, 'tom_bridge');
  assert.equal(profile.stats.gold, g0 + 1 + 3 * (CUSTOMERS - 1));
  assert.ok(!profile.flags.forest_open);
});
const serveAll = (story) => { while (story.market) story.serve(story.customer.options.findIndex((o) => o.id === story.customer.target.id)); };
test('village: Fix the Bridge — Sam names the things, decoys teach, Ben trades the axe, Pip\'s plan in order opens the bridge', () => {
  const { profile, story, ui, log, fixed } = villageHarness({ grade: 6 });
  story.q.step = 'tom_bridge';
  story.talkSam(); assert.equal(story.step, 'tom_bridge', 'Sam does not start it before Tom');
  story.talkTom(); assert.equal(story.step, 'bridge');
  assert.deepEqual(story.groundItems(), []);
  story.talkSam(); assert.equal(story.step, 'gather');
  assert.ok(log.at(-1).some((l) => l.en.includes('a rope, a log and an axe')));
  assert.deepEqual(story.groundItems(), ['rope', 'chain', 'log', 'boulder']);
  assert.equal(story.pick('chain'), false);
  assert.ok(log.at(-1)[0].en.includes('chain') && log.at(-1)[0].vi.includes('dây xích'), 'decoy is explained');
  assert.equal(story.pick('boulder'), false);
  assert.ok(story.groundItems().includes('chain'), 'decoys are never taken');
  assert.deepEqual(profile.skills.vocabulary, { attempts: 2, correct: 0, firstTry: 0, hints: 0 });
  assert.equal(story.pick('rope'), true); assert.equal(story.pick('log'), true);
  assert.deepEqual(story.items, ['rope', 'log']);
  story.talkSam(); assert.ok(log.at(-1)[0].en.includes('an axe'), 'Sam says what is still missing'); assert.equal(story.step, 'gather');
  story.talkBen(); assert.ok(story.market, 'Ben asks for one market round first'); serveAll(story);
  assert.ok(story.items.includes('axe'), 'Ben gives the axe after the round');
  assert.equal(story.step, 'gather');
  story.talkSam(); assert.equal(story.step, 'plan');
  assert.ok(ui.pending && ui.pending.options.length === 4 && ui.pending.page.vi === undefined);
  const wrong = ui.pending.options.findIndex((o) => o !== BRIDGE[6].steps[0]); ui.pending.pick(wrong);
  assert.ok(ui.pending.page.vi.includes('First'), 'hint after a wrong order');
  for (let n = 0; n < 4; n++) ui.pending.pick(ui.pending.options.indexOf(BRIDGE[6].steps[n]));
  assert.equal(story.step, 'open'); assert.equal(profile.flags.bridge_fixed, true); assert.equal(fixed.n, 1);
  assert.equal(story.q.orderWrong, 1);
  story.talkTom(); assert.equal(story.step, 'done'); assert.equal(profile.flags.forest_open, true);
});
test('village: a grade with no bridge plan — Sam says so and the bridge opens by itself', () => {
  const { profile, story, log, fixed } = villageHarness({ grade: 7, letter: null, noBridge: true });
  story.q.step = 'bridge'; story.talkSam();
  assert.ok(log.at(-1)[0].vi.includes('lớp 7 chưa được soạn'));
  assert.equal(story.step, 'open'); assert.ok(profile.flags.bridge_fixed); assert.equal(fixed.n, 1);
  assert.deepEqual(story.groundItems(), []);
});
test('village: no vocabulary for the unit -> Ben says so and the story is not blocked', () => {
  const { story, log } = villageHarness({ n: 0 });
  story.q.step = 'jars'; story.talkBen();
  assert.ok(log.at(-1)[0].vi.includes('chưa có')); assert.equal(story.step, 'tom_bridge');
  story.q.step = 'gather'; story.q.items = []; story.talkBen();
  assert.ok(story.items.includes('axe'), 'no jars: Ben still hands over the axe');
});

// ---------------------------------------------------------------- mini games (rules and places)
test('mini games: stars, race rings and start signs are on reachable ground', async () => {
  const STARS = [[-36, 20], [-38, -34], [-12, -38], [39.2, -30], [57.2, -12], [61.2, 20], [53.2, 38], [10, 50], [-22, 50], [-35, 38], [-30, 14], [8, -36]];      // (12/12) the east ones moved with the bank
  const RACE = [[-20, 2], [-32, 4], [-42, 14], [-40, 28], [-34, 42], [-22, 47], [-6, 44], [-8, 30], [-20, 2]];
  const STARTS = [[18.4, 19.2], [42.7, 6], [-25, -76], [-62, -60], [-61, 68], [-82, 32]];
  const src = (await import('node:fs')).readFileSync(new URL('../src/game/minigames.js', import.meta.url), 'utf8');
  assert.ok(src.includes(JSON.stringify(STARS).replace(/,/g, ', ').replace(/\], \[/g, '], [')), 'test list matches the game list');
  L.setRegion('village');
  try { for (const [x, z] of [...STARS, ...RACE, ...STARTS]) assert.ok(L.walkable(x, z, 0.9) && findPath(L.SPAWN.x, L.SPAWN.z, x, z), x + ',' + z); }
  finally { L.setRegion('forest'); }
});

// ---------------------------------------------------------------- combat rules
import { MONSTERS, SPAWNS, playerAtk, hurt, inArc } from '../src/core/rules.js';
test('combat: attack grows with level and weapon, armour never blocks everything, the arc is in front only', () => {
  const p = S.newProfile('An', 6);
  assert.equal(playerAtk(p), 6, 'bare hands: 60% of the base'); bag(p).weapon = 'wood_sword'; assert.equal(playerAtk(p), 10); p.stats.level = 5; p.gear = { atk: 6, def: 4 };
  assert.equal(playerAtk(p), 24); assert.equal(hurt(11, p), 7); assert.equal(hurt(2, p), 1);
  assert.ok(inArc(0, 0, 0, 0, 2)); assert.ok(!inArc(0, 0, 0, 0, -2), 'behind'); assert.ok(!inArc(0, 0, 0, 0, 3), 'too far'); assert.ok(inArc(0, 0, Math.PI / 2, 2, 0));
  assert.ok(Math.ceil(MONSTERS.bunny.hp / 6) >= 14 && Math.ceil(MONSTERS.bunny.hp / 10) <= 11, '(12/12: a longer fight) bare hands need 14+ hits on a level 1 monster, the wooden sword clearly fewer');
  assert.equal(S.maxHp(S.newProfile('x', 6)), 100);
});
test('combat: every monster spawn is on reachable ground east of the river', () => {
  L.setRegion('village');
  try { for (const [kind, x, z] of SPAWNS) { assert.ok(MONSTERS[kind]); assert.ok(L.walkable(x, z, 1) && findPath(L.SPAWN.x, L.SPAWN.z, x, z), kind + ' ' + x + ',' + z); assert.ok(Math.hypot(x, z - 4) > 25, 'not in the village square'); } }
  finally { L.setRegion('forest'); }
});

// ---------------------------------------------------------------- shop
import { ITEMS, bag, wear, buy, eat, shopList } from '../src/core/rules.js';
test('shop: buying needs gold and level, puts the item on, owned items are free to wear again, bread heals', () => {
  const p = S.newProfile('An', 6);
  assert.deepEqual(buy(p, 'wood_sword'), { ok: false, why: 'gold' });
  p.stats.gold = 500;
  assert.equal(buy(p, 'iron_sword').why, 'level');
  assert.ok(buy(p, 'wood_sword').ok); assert.equal(p.stats.gold, 500 - ITEMS.wood_sword.cost); assert.equal(bag(p).weapon, 'wood_sword'); assert.equal(playerAtk(p), 10 + ITEMS.wood_sword.atk);
  p.stats.level = 5; assert.ok(buy(p, 'iron_sword').ok); assert.equal(playerAtk(p), 10 + 8 + ITEMS.iron_sword.atk);
  const g = p.stats.gold; assert.equal(buy(p, 'wood_sword').why, 'owned'); assert.equal(p.stats.gold, g, 'no second payment'); assert.equal(bag(p).weapon, 'wood_sword');
  assert.ok(buy(p, 'leather_vest').ok); assert.equal(S.maxHp(p), 100 + 4 * 12 + ITEMS.leather_vest.hp); assert.equal(hurt(6, p), Math.max(1, 6 - ITEMS.leather_vest.def));
  assert.ok(buy(p, 'bread').ok && buy(p, 'bread').ok); assert.equal(bag(p).food, 2);
  p.stats.hp = 30; assert.equal(eat(p, S.maxHp(p)), 50); assert.equal(p.stats.hp, 80); assert.equal(bag(p).food, 1);
  p.stats.hp = S.maxHp(p); assert.equal(eat(p, S.maxHp(p)), 0, 'not wasted at full health'); assert.equal(bag(p).food, 1);
  assert.deepEqual(shopList('rose'), ['clover', 'bread', 'fire_amulet', 'ice_amulet', 'wind_amulet', 'thunder_amulet']); assert.equal(shopList('forge').length, 13);      // + element swords, staffs, amulets (20/11)
  for (const it of Object.values(ITEMS)) assert.ok(it.en && it.vi && (it.cost > 0 || it.trophy || it.prize || it.stars));
});

// ---------------------------------------------------------------- match-3 rules
import * as M3 from '../src/core/match3.js';
test('match-3: fresh boards have no match but always a move; a good swap clears, falls and refills; a bad swap is undone', () => {
  const rnd = L.mulberry32(5);
  for (let k = 0; k < 20; k++) { const b = M3.newBoard(rnd); assert.equal(M3.matches(b).size, 0); assert.equal(b.length, 49); assert.ok(b.every((g) => g >= 0 && g < M3.KINDS)); }
  const b = M3.newBoard(L.mulberry32(9)); let found = null;
  for (let i = 0; i < 49 && !found; i++) for (const j of [i + 1, i + 7]) { if (j >= 49 || !M3.adjacent(i, j)) continue; const c = [...b]; if (M3.move(c, i, j, L.mulberry32(1)).ok) { found = [i, j]; break; } }
  assert.ok(found, 'a move exists'); assert.ok(M3.hasMove(b));
  const r = M3.move(b, found[0], found[1], L.mulberry32(1));
  assert.ok(r.ok && r.cleared >= 3 && r.score >= 30 && r.combo >= 1); assert.ok(b.every((g) => g >= 0), 'refilled'); assert.equal(M3.matches(b).size, 0, 'cascades resolved');
  const flat = Array.from({ length: 49 }, (_, i) => (i + Math.floor(i / 7)) % 6), copy = [...flat];
  assert.equal(M3.move(flat, 0, 2, rnd).ok, false, 'not neighbours'); assert.deepEqual(flat, copy);
  assert.ok(!M3.adjacent(6, 7), 'row ends are not neighbours');
  assert.deepEqual(M3.candyReward(600), { gold: 10, exp: 15 }); assert.deepEqual(M3.candyReward(99999), { gold: 30, exp: 40 });
});

// ---------------------------------------------------------------- falling blocks rules
import * as B from '../src/core/blocks.js';
test('blocks: pieces stay inside walls, rotate with kicks, a full row clears and the rest falls', () => {
  const b = B.empty();
  for (let k = 0; k < 7; k++) { const p = B.spawn(k); assert.ok(B.fits(b, p)); for (let r = 0; r < 4; r++) assert.equal(B.cells({ ...p, r }).length, 4); }
  let p = B.spawn(1); for (let i = 0; i < 12; i++) p = B.shift(b, p, -1, 0); assert.equal(Math.min(...B.cells(p).map((c) => c[0])), 0, 'stops at the left wall');
  const i0 = { k: 0, r: 1, x: 8, y: 5 }; assert.ok(B.fits(b, B.shift(b, i0, 0, 0, 1)), 'kicked off the right wall when turning');
  for (let x = 0; x < 8; x++) b[19 * B.W + x] = 3;
  const o = B.drop(b, { k: 1, r: 0, x: 8, y: 0 }); assert.equal(o.y, 18);
  assert.equal(B.lock(b, o), 1); assert.equal(b[19 * B.W + 8], 2, 'top half of the O fell into the bottom row'); assert.equal(b.filter(Boolean).length, 2);
  assert.deepEqual(B.blocksReward(800), { gold: 10, exp: 16 });
});

// ---------------------------------------------------------------- word chests (letter lock)
import * as SP from '../src/core/spell.js';
test('spell: tiles hold every letter plus decoys, only the next letter is accepted, spaces are kept in the hint', () => {
  const rnd = L.mulberry32(3), word = 'pencil case', tl = SP.tiles(word, rnd);
  assert.equal(tl.length, 10 + 2);
  const st = { word, typed: '', wrong: 0 };
  assert.equal(SP.shown(st), '______ ____');
  const wrongI = tl.findIndex((t) => t.ch !== 'p'); assert.equal(SP.press(st, tl, wrongI), 'wrong'); assert.equal(st.wrong, 1);
  let last = '';
  for (const ch of SP.letters(word)) { const i = tl.findIndex((t) => !t.used && t.ch === ch); last = SP.press(st, tl, i); }
  assert.equal(last, 'done'); assert.equal(SP.shown(st), 'pencil case');
  assert.ok(SP.spellable('school bag') && !SP.spellable('a') && !SP.spellable('extraordinarily long words'));
  assert.deepEqual(SP.chestReward(0), { gold: 15, exp: 20 }); assert.deepEqual(SP.chestReward(9), { gold: 6, exp: 8 });
});

// ---------------------------------------------------------------- hunts and boss
import { HUNTS, hunt, countKill, huntLine, BOSS, SHIELDS, shieldDue } from '../src/core/rules.js';
test('hunts: only the asked monster counts, only while active, finishing returns true once; English lines by grade', () => {
  const p = S.newProfile('An', 6), h = hunt(p);
  assert.equal(countKill(p, 'slime'), false, 'not active yet'); h.active = true;
  assert.equal(countKill(p, 'red'), false); assert.equal(h.got, 0);
  assert.equal(countKill(p, 'slime'), false); assert.equal(countKill(p, 'slime'), false); assert.equal(countKill(p, 'slime'), true); assert.equal(countKill(p, 'slime'), false);
  assert.ok(huntLine(HUNTS[0], 6).length < huntLine(HUNTS[0], 9).length);
  for (const q of HUNTS) for (const t of Object.values(q.en)) assert.ok(!/[àáảãạăâđêôơư]/i.test(t), 'English only');
  assert.ok(shieldDue(450, 600, 0) && !shieldDue(460, 600, 0) && !shieldDue(100, 600, 3) && shieldDue(100, 600, 2));
  assert.equal(SHIELDS.length, 3); assert.ok(BOSS.hp > 0);
});

test('knowledge gates: level 5 waits for the owl review, extra EXP is capped, passing lets the level go up once the map allows it', () => {
  const p = S.newProfile('An', 6); p.stats.level = 4; p.region = 'harbor';      // the sea allows levels 5-10
  S.addExp(p, S.expNeed(4) + S.expNeed(5) + 500); assert.equal(p.stats.level, 5); assert.equal(S.gateWaiting(p), 5); assert.equal(p.stats.exp, S.expNeed(5), 'bar full, rest not stored');
  S.addExp(p, 999); assert.equal(p.stats.level, 5);
  assert.equal(S.passGate(p, 5), 1); assert.equal(p.stats.level, 6); assert.equal(S.gateWaiting(p), 0); assert.equal(p.stats.exp, 0);
});

// ---------------------------------------------------------------- level caps of the maps, the skills' top level, monsters by level (24/11)
import * as PR from '../src/core/progress.js';
import * as W from '../src/core/world.js';
import { ZONES, spawnsOf } from '../src/core/zones.js';
test('progress: the top level comes from the skill tree (7 lines x 10 ranks = level 70), every map has a hard cap, the cap stops EXP', () => {
  assert.equal(PR.POINTS_PER_ELEMENT, 70); assert.equal(PR.POINTS_ALL_ELEMENTS, 280); assert.equal(PR.MAX_LEVEL, 70); assert.ok(PR.HIGHEST_SKILL_LEVEL <= PR.MAX_LEVEL);
  assert.deepEqual(['village', 'harbor', 'forest', 'desert'].map(PR.capOfMap), [5, 10, 20, 25], 'the caps are the tops of the ranges of the world map picture');
  assert.equal(Math.max(...W.MAPS.map((m) => m.lv[1])), PR.MAX_LEVEL, 'the last map ends at the top level');
  assert.equal(PR.capOfRegion('isle'), 10, 'the treasure isle belongs to the sea');
  const p = S.newProfile('An', 6); p.region = 'village'; p.stats.level = 4;
  assert.equal(S.killExp(p, 100, 4), 100); S.addExp(p, S.expNeed(4)); assert.equal(p.stats.level, 5);
  assert.equal(S.atCap(p), true); assert.equal(S.killExp(p, 100, 5), 0, 'no EXP for a kill at the cap'); const before = p.stats.exp; S.addExp(p, 5000); assert.equal(p.stats.level, 5); assert.equal(p.stats.exp, before, 'nothing is added at the cap');
  p.region = 'harbor'; assert.equal(S.atCap(p), false); assert.ok(S.killExp(p, 100, 6) > 0);
  assert.equal(PR.levelCap({ admin: true, region: 'village' }), PR.MAX_LEVEL, 'the admin has no cap');
  assert.ok(S.killExp({ ...p, stats: { ...p.stats, level: 8 } }, 100, 5) < 100 && S.killExp({ ...p, stats: { ...p.stats, level: 8 } }, 100, 5) >= 15, 'a monster far below the hero pays less');
});
test('at the top level of a map the gold of monsters and quests is halved and fades to nothing, and comes back on a new map (24/11)', () => {
  const p = S.newProfile('An', 6); p.region = 'village'; p.stats.level = 4;
  assert.equal(S.capGold(p, 100), 100, 'below the cap: full gold'); assert.ok(!p.capN);
  p.stats.level = 5; assert.equal(S.atCap(p), true);
  assert.equal(S.capGold(p, 100), 50, 'the first reward at the cap pays half');
  const got = []; for (let i = 0; i < 40; i++) got.push(S.capGold(p, 100));
  assert.ok(got.every((g, i) => i === 0 || g <= got[i - 1]) && got[0] < 50 && got[0] > 40, 'it fades with every reward');
  assert.equal(got[got.length - 1], 0, 'after about thirty rewards no gold is left'); assert.equal(PR.capGoldFactor(0), 0.5); assert.equal(PR.capGoldFactor(30), 0); assert.equal(PR.capGoldFactor(99), 0);
  p.region = 'harbor'; assert.equal(S.capGold(p, 100), 100, 'a new map (cap 10): the gold is back');
  p.stats.level = 10; assert.equal(S.capGold(p, 100), 50, 'and has its own count at its own cap');
});
test('monsters: one level per kind, stats follow the level, one hunting ground per kind in the right map, the gear of the level wins', () => {
  const R2 = { village: [1, 5], harbor: [5, 10], forest: [10, 20], desert: [20, 25], mountain: [25, 30], ruins: [30, 35], sky: [35, 45], fairy: [45, 50], volcano: [50, 55], crystal: [55, 60], city: [60, 65], dream: [65, 70] };      // (26/11) maps 4-7 start at the top level of the land before
  for (const [region, list] of Object.entries(ZONES)) {
    const kinds = list.map((z) => z.kind); assert.equal(new Set(kinds).size, kinds.length, region + ': one ground per kind');
    const levels = kinds.map((k) => MONSTERS[k].level); assert.deepEqual(levels, [...levels].sort((a, b) => a - b), region + ': the grounds climb with the level');
    for (const k of kinds) assert.ok(MONSTERS[k].level >= R2[region][0] && MONSTERS[k].level <= R2[region][1], `${k} (lv ${MONSTERS[k].level}) belongs to the ${region} range`);
    const sp = spawnsOf(region); for (const z of list) assert.equal(sp.filter(([k]) => k === z.kind).length, z.n, z.id + ' is full');
    for (let i = 0; i < sp.length; i++) for (let j = i + 1; j < sp.length; j++) if (sp[i][0] !== sp[j][0]) assert.ok(Math.hypot(sp[i][1] - sp[j][1], sp[i][2] - sp[j][2]) > 4, `${sp[i][0]} and ${sp[j][0]} are not mixed`);
  }
  const lv = (k) => MONSTERS[k].level; assert.ok(lv('bunny') < lv('slime') && lv('crab') >= 5 && lv('bat') >= 10 && lv('orc') <= 20);
  for (const L of [1, 5, 10, 20, 40, 70]) {
    const m = PR.mobStats(L), hits = m.hp / PR.heroAtkAt(L); assert.ok(hits >= 5 && hits <= 16.01, `level ${L}: ${hits.toFixed(1)} hits with the gear of the level (12/12: it was 3-10)`);
    if (L >= 10 && L <= 20) { const old = PR.baseAtk(L) + PR.weaponAtk(L - 10); assert.ok(m.hp / old > hits * 1.15, `level ${L}: gear ten levels old needs clearly more hits`); }
    assert.ok(PR.mobStats(L, 'elite').exp > m.exp && PR.mobStats(L + 1).exp > m.exp && PR.mobStats(L + 1).hp > m.hp, 'EXP and hp grow with the level');
  }
  const kills = (L) => PR.expNeed(L) / PR.mobStats(L).exp; for (const L of [1, 2, 3, 4, 10, 30, 60]) assert.equal(kills(L), PR.killsPerLevel(L), `level ${L}: the bar is exactly the kills of its level`);
  // (25/11) Map 1 is a week of play: each level asks clearly more kills than the one before, 1,000+ kills in all for levels 1-4, and a monster a level up pays more
  for (let L = 1; L < 4; L++) assert.ok(PR.killsPerLevel(L + 1) >= PR.killsPerLevel(L) * 1.4, `level ${L + 1} asks clearly more kills than level ${L}`);
  { const k1 = [1, 2, 3, 4].reduce((a, L) => a + PR.killsPerLevel(L), 0); assert.ok(k1 >= 650 && k1 <= 800, 'Map 1 (levels 1-4) takes 650-800 kills when nothing is learned (12/12: "tăng lượng quái phải giết để lên cấp"; quests and learning fill most of the bar)'); }
  assert.ok(PR.expFactor(1, 5) < 1 && PR.expFactor(1, 3) === 1 && Math.round(PR.mobExp(5) * PR.expFactor(1, 5)) === PR.mobExp(1 + PR.OVER), 'a monster far above the hero pays like one two levels above');
  assert.ok(PR.jarExp(1) / PR.expNeed(1) > PR.jarExp(4) / PR.expNeed(4) * 3 && PR.jarExp(4) < PR.mobExp(4) * 2, "Ben's jars: a modest EXP, a smaller share of the bar at every level");
  assert.ok(PR.learnExp(3, PR.LEARN.chest) > PR.mobExp(3) && PR.WORD_DROPS === false, 'learning pays EXP (not in the hunting grounds since 12/12)');
  assert.ok(PR.mobStats(2).exp >= PR.mobStats(1).exp * 1.3, 'a monster one level up pays at least 30% more EXP');
  // weapons: made for a level, price from the monsters' gold, sold in the map of that level
  for (const [id, it] of Object.entries(ITEMS)) if (it.slot === 'weapon' && !it.rare) { assert.ok(it.atk >= Math.round(PR.weaponAtk(it.level) * 0.7) && it.atk <= PR.weaponAtk(it.level), `${id} gives the attack of level ${it.level}`); assert.ok(it.cost >= 40); }
  const sellers = { forge: [1, 5], harbor: [6, 10], forest: [11, 20] };
  for (const [seller, [lo, hi]] of Object.entries(sellers)) for (const id of shopList(seller)) { const it = ITEMS[id]; if (it.slot === 'weapon' || it.slot === 'armor' || it.slot === 'charm') assert.ok(it.level >= lo && it.level <= hi, `${id} (lv ${it.level}) sold at ${seller}`); }
  assert.ok(shopList('forest').some((id) => ITEMS[id].level === 20) && shopList('harbor').some((id) => ITEMS[id].level === 10), 'each shop has its top piece');
});
test('mini games: a fee that grows with the level, no pay; the race has no letters', () => {
  assert.ok(PR.gameFee('candy', 1) >= 5 && PR.gameFee('candy', 20) > PR.gameFee('candy', 1) && PR.gameFee('race', 10) > PR.gameFee('candy', 10));
  assert.ok(PR.gameFee('candy', 1) <= MONSTERS.bunny.gold * 4, 'a few kills of gold pay for a game at the start');
  assert.ok(!/CHỮ CÁI/.test(readFileSync(new URL('../src/ui/race3d.js', import.meta.url), 'utf8').split('\n').filter((l) => l.includes('g.help')).join('')), 'the race help no longer talks about letters');
});

// ---------------------------------------------------------------- review round: pay limits, Map 2, units, grammar, old saves
import { map2Ready, forestReady, BOSSES } from '../src/core/rules.js';
import { noteFor, GRAMMAR, grammarFor } from '../src/core/grammar.js';
test('the sea (Map 2) opens at level 5 with the Slime King beaten and the owl review passed, the forest (Map 3) at level 10; the unit follows the map unless a parent picks one', () => {
  const p = S.newProfile('An', 8);
  assert.equal(S.unitOf(p), 1); assert.equal(BOSSES[0].level, 4, 'the Slime King wakes at level 4, one below the village cap'); assert.ok(BOSSES[1].level >= 19);
  p.flags.boss1 = true; p.stats.level = 4; assert.equal(map2Ready(p), false);
  p.stats.level = 5; assert.equal(map2Ready(p), false, 'the owl review is still missing');
  p.gates = { 5: true }; assert.equal(map2Ready(p), true); p.flags.map2 = true; assert.equal(S.unitOf(p), 2);
  p.flags.forest_open = true; p.stats.level = 9; p.gates[10] = true; assert.equal(forestReady(p), false); p.stats.level = 10; assert.equal(forestReady(p), true);
  p.unitPick = 5; assert.equal(S.unitOf(p), 5);
  assert.ok(S.expTo(5) > 4000 && S.expTo(20) > S.expTo(5) * 3, 'the bar grows level after level (25/11: a week for Map 1)'); assert.equal(PR.scaleExp(1, 180), Math.round(PR.expNeed(1) * PR.QUEST_SHARE), 'a reward of one old bar is QUEST_SHARE of one new bar');
});
test('grammar gate items: valid answers, English-only sentences with one blank, only written units', () => {
  for (const [id, list] of Object.entries(GRAMMAR)) for (const g of list) {
    assert.ok(/^g[6-9]_u\d\d$/.test(id)); assert.equal(g.q.split('___').length, 2, g.q);
    assert.ok(g.a >= 0 && g.a < g.options.length && new Set(g.options).size === g.options.length);
    assert.ok(!/[àáảãạăâđêôơư]/i.test(g.q + g.options.join('')), g.q); assert.ok(g.why.length > 3);
  }
  assert.equal(grammarFor(6, 1).length, 2); assert.equal(grammarFor(9, 1).length, 2); assert.equal(grammarFor(7, 2).length, 2, 'Unit 2 has grammar since 19/11'); assert.equal(grammarFor(8, 2, 6).length, 6); assert.deepEqual(grammarFor(5, 3), [], 'a grade without grammar has none');
  for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) { assert.equal(grammarFor(g, u, 10).length, 10, `(26/11; grades 7 and 9 since 05/12) grade ${g} Unit ${u} has ten sentences`); const n = noteFor(g, u); assert.ok(n && n.name && n.vi.length <= 200 && n.ex.length === 2 && !/[àáảãạăâđêôơư]/i.test(n.ex[0][0] + n.ex[1][0]), `grade ${g} Unit ${u} has a grammar card`); }
});
test('(turn 160) a grammar sentence comes back only after the others of its Unit', () => {
  const all = GRAMMAR.g8_u07.length, seen = []; for (let k = 0; k < Math.floor(Math.min(all, 40) / 2); k++) seen.push(...grammarFor(8, 7, 2).map((g) => g.q));
  assert.equal(new Set(seen).size, seen.length, 'no sentence twice before the bank is used up'); assert.equal(grammarFor(8, 7, 2).length, 2); assert.equal(new Set(grammarFor(8, 7, 20).map((g) => g.q)).size, 20);
});
test('review step 3.4: thirty-five grammar sentences a unit (twenty until 25/12) (grade 6 and grade 8, Units 1-12), none twice; the exam sentence question is the same sentence with a wrong form', async () => {
  const { GRAMMAR_EXTRA } = await import('../src/core/grammar_extra.js'), { GRAMMAR_THIRD } = await import('../src/core/grammar_third.js'), EX = await import('../src/core/exam.js');
  const units = [...Array.from({ length: 12 }, (_, i) => `g6_u${String(i + 1).padStart(2, '0')}`), ...Array.from({ length: 12 }, (_, i) => `g8_u${String(i + 1).padStart(2, '0')}`)];
  assert.deepEqual(Object.keys(GRAMMAR_EXTRA).sort(), [...units].sort(), '(13/12, turn 116) grade 6 Units 1 and 12 have their ten more too (the frame of these two units still waits for a teacher to look at)');
  for (const id of units) {
    const list = GRAMMAR[id], third = GRAMMAR_THIRD[id]; assert.equal(list.length, 35, id); assert.equal(GRAMMAR_EXTRA[id].length, 10, id); assert.equal(third.length, 15, id);
    assert.equal(new Set(list.map((g) => g.q)).size, 35, id + ': no sentence twice'); assert.equal(new Set(list.map((g) => g.q.replace('___', g.options[g.a]))).size, 35, id + ': no finished sentence twice');
    for (const k of [0, 1, 2]) assert.equal(third.filter((g) => g.a === k).length, 5, id + ': five right answers in each place');
    for (const g of third) assert.ok(g.why.length <= 110 && g.q.replace('___', g.options[g.a]).length <= 90, g.q);
    for (const g of [...GRAMMAR_EXTRA[id], ...third]) { assert.equal(g.options.length, 3, g.q); assert.ok(/[.?!]$/.test(g.q), g.q); }
    const spread = [0, 1, 2].map((k) => GRAMMAR_EXTRA[id].filter((g) => g.a === k).length); assert.ok(Math.min(...spread) >= 3, id + ': the right answer is not always the first one');
  }
  assert.equal(grammarFor(6, 5, 20).length, 20); assert.equal(grammarFor(6, 1, 20).length, 20);
  const cards = Array.from({ length: 20 }, (_, i) => ({ id: 'w' + i, word: 'word' + i, vi: 'nghia' + i })), all = Object.values(GRAMMAR).flat();
  for (const [g, u] of [[6, 4], [8, 12], [8, 5]]) {
    const paper = EX.buildExam({ cards, grammar: grammarFor(g, u, 20) }), sent = paper.questions.filter((q) => q.kind === 'sentence'); assert.equal(sent.length, 3);
    for (const q of sent) {
      const item = all.find((x) => 's:' + x.q === q.id); assert.ok(item, q.id); assert.equal(q.options.length, 3);
      assert.deepEqual([...q.options].sort(), item.options.map((o) => item.q.replace('___', o)).sort(), 'the three choices are the sentence with each form'); assert.equal(q.options[q.a], item.q.replace('___', item.options[item.a]));
    }
  }
  assert.equal(EX.scramble, undefined, 'the word-order question is gone');
  assert.ok(srcOf('main.js').includes('grammar: grammarFor(profile.grade, unit, 20)'), 'the exam draws from all twenty');
});
test('old saves (v1 and v2 before bag, hunts, chests, gates) load and play on (K5)', () => {
  const v1 = S.migrate({ version: 1, name: 'Bé', grade: 8, quests: { village: { step: 'done' } }, flags: { forest_open: true }, words: { 'g8_u01:hobby': { box: 2, due: 1 } }, stats: { gold: 12 } });
  const p = v1.profiles[0]; assert.equal(p.grade, 8); assert.equal(p.stats.gold, 12); assert.equal(p.stats.level, 1); assert.equal(S.unitOf(p), 1);
  const v2 = S.migrate({ version: 2, last: 'a', profiles: [{ id: 'a', name: 'An', grade: 6, unit: 1, quests: {}, flags: {}, words: {}, skills: {}, stats: { gold: 5, exp: 3, level: 4 } }] }), q = v2.profiles[0];
  assert.deepEqual(bag(q), { owned: [], weapon: '', armor: '', charm: '', food: 0 }); assert.deepEqual(wear(q), { atk: 0, def: 0, hp: 0, el: '', near: 0, far: 0, resist: {}, eldmg: {} });
  assert.equal(hunt(q).active, false); assert.equal(S.gateWaiting(q), 0); assert.equal(S.addExp(q, S.expNeed(4)), 1); assert.equal(S.gateWaiting(q), 5);
  assert.equal(map2Ready(q), false);
});

import { sell, sellPrice } from '../src/core/rules.js';
test('shop: selling pays half, takes the item off, bread one by one, nothing for what is not owned', () => {
  const p = S.newProfile('An', 6); p.stats.level = 8; p.stats.gold = 1000;
  assert.ok(buy(p, 'iron_armor').ok); assert.equal(p.gear.def, ITEMS.iron_armor.def);
  assert.equal(sell(p, 'iron_armor'), sellPrice('iron_armor')); assert.equal(p.inv.armor, ''); assert.equal(p.gear.def, 0); assert.ok(!p.inv.owned.includes('iron_armor'));
  assert.equal(sell(p, 'iron_armor'), 0, 'already sold');
  buy(p, 'bread'); buy(p, 'bread'); const g = p.stats.gold; assert.equal(sell(p, 'bread'), 3); assert.equal(p.inv.food, 1); assert.equal(p.stats.gold, g + 3);
});

import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
test('every source file parses (catches a stray brace or comment before the browser does)', async () => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = d + '/' + f; return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []; });
  for (const f of walk((await import('node:url')).fileURLToPath(new URL('../src', import.meta.url)))) {
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(f) });
    assert.equal(r.status, 0, f + ': ' + String(r.stderr).split('\n').slice(0, 4).join(' '));
  }
});

test('keys: Vietnamese input method letters still walk and act (Unikey / Telex on)', async () => {
  const { keyCode } = await import('../src/core/keys.js');
  assert.equal(keyCode({ code: 'KeyW', key: 'w' }), 'KeyW');
  assert.equal(keyCode({ code: '', key: 'ư' }), 'KeyW');
  assert.equal(keyCode({ code: '', key: 'Ư' }), 'KeyW');
  assert.equal(keyCode({ code: '', key: 'á' }), 'KeyS');
  assert.equal(keyCode({ code: '', key: 'đ' }), 'KeyD');
  assert.equal(keyCode({ code: '', key: 'a' }), 'KeyA');
  assert.equal(keyCode({ code: 'Unidentified', key: 'e' }), 'KeyE');
  assert.equal(keyCode({ code: '', key: ' ' }), 'Space');
  assert.equal(keyCode({ code: '', key: 'Backspace' }), '');
});

test('Forest (Map 3, levels 10-20): own hunts, the Mushroom Queen before the Ancient Golem, owl gates every 5 levels', async () => {
  const R = await import('../src/core/rules.js');
  const p = S.newProfile('An', 8), hv = R.hunt(p), hf = R.hunt(p, 'forest');
  assert.notEqual(hv, hf, 'two separate hunts'); assert.ok(p.hunt2);
  hf.active = true; assert.equal(R.FOREST_HUNTS[0].kind, 'bat');
  assert.equal(R.countKill(p, 'bat'), false); assert.equal(R.countKill(p, 'bat'), false); assert.equal(R.countKill(p, 'bat'), true);
  assert.equal(hv.got, 0, 'village hunt untouched');
  for (const q of R.FOREST_HUNTS) for (const t of Object.values(q.en)) assert.ok(!/[àáảãạăâđêôơư]/i.test(t), 'English only');
  const q3 = R.BOSSES.find((b) => b.flag === 'boss3'); assert.equal(q3.region, 'forest'); assert.equal(q3.level, 17); assert.ok(q3.level < R.BOSSES.find((b) => b.flag === 'boss2').level, 'the Queen comes before the Golem');
  for (const k of ['bat', 'shroom']) assert.ok(R.MONSTERS[k].level >= 10 && R.MONSTERS[k].level <= 20, k + ' is a forest monster');
  assert.equal(R.forestChapter({ quests: {} }), false); assert.equal(R.forestChapter({ quests: { forest: { step: 'seek' } } }), false); assert.equal(R.forestChapter({ quests: { forest: { step: 'done' } } }), true, 'the chapter wakes after the crystal quest');
  assert.ok(S.GATES.includes(25) && S.GATES.includes(70) && S.GATES.every((g) => g % 5 === 0));
});

test('desktop app: every save is mirrored to a file and an empty page storage is restored from it', async () => {
  const { load, persist, KEY, newProfile } = await import('../src/core/save.js');
  const mem2 = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
  const files = []; globalThis.eqDesktop = { readSave: () => files[files.length - 1] || '', writeSave: (t) => files.push(t) };
  const realLS = globalThis.localStorage; const ls = mem2(); Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true });
  try {
    const store = load(); store.profiles.push(newProfile('An', 6)); store.profiles[0].stats.level = 9; persist(store);
    assert.equal(files.length, 1, 'written to the file');
    const fresh = mem2(); Object.defineProperty(globalThis, 'localStorage', { value: fresh, configurable: true });   // page storage wiped
    const back = load(); assert.equal(back.profiles[0].stats.level, 9, 'restored from the file'); assert.ok(fresh.getItem(KEY), 'page storage refilled');
  } finally { delete globalThis.eqDesktop; if (realLS) Object.defineProperty(globalThis, 'localStorage', { value: realLS, configurable: true }); else delete globalThis.localStorage; }
});

test('quest journal: main quests follow the save, daily quests count events and pay once', async () => {
  const Q = await import('../src/core/quests.js');
  const p = S.newProfile('An', 6); p.quests.village = { step: 'jars' };
  assert.equal(Q.mainCurrent(p).id, 'jars', 'letter done, jars next');
  assert.deepEqual(Q.claimMain(p, 'letter'), { gold: 20, exp: PR.scaleExp(p.stats.level, 40) }); assert.equal(Q.claimMain(p, 'letter'), null, 'paid once');
  assert.equal(Q.claimMain(p, 'bridge'), null, 'not done yet');
  const d = Q.dailyOf(p, 100); assert.equal(d.ids.length, 3); assert.deepEqual(Q.dailyOf(p, 100).ids, d.ids, 'same three all day');
  const id = d.ids[0], q = Q.DAILY.find((x) => x.id === id);
  assert.equal(Q.claimDaily(p, 100, id), null, 'nothing before it is done');
  const fin = Q.track(p, 100, q.ev, q.need); assert.ok(fin.some((x) => x.id === id));
  assert.ok(Q.claimDaily(p, 100, id).gold > 0); assert.equal(Q.claimDaily(p, 100, id), null);
  assert.notEqual(Q.dailyOf(p, 101), d, 'a new day, new quests');
  for (const x of [...Q.MAIN, ...Q.DAILY]) assert.ok(!/[àáảãạăâđêôơư]/i.test(x.en), 'English titles');
});

// ---------------------------------------------------------------- map exam (18/11)
import * as Exam from '../src/core/exam.js';
test('map exam: ten questions, 4 words + 3 grammar + 3 sentences, each answer inside its options', () => {
  const cards = Array.from({ length: 20 }, (_, i) => ({ id: 'w' + i, word: 'word' + i, vi: 'nghia' + i }));
  const paper = Exam.buildExam({ cards, grammar: grammarFor(6, 1, 6) });
  assert.equal(paper.questions.length, 10); assert.equal(paper.ids.length, 10);
  const kinds = {}; for (const q of paper.questions) { kinds[q.kind] = (kinds[q.kind] || 0) + 1; assert.ok(q.options[q.a], q.en); assert.equal(new Set(q.options).size, q.options.length, 'distinct options: ' + q.en); }
  assert.deepEqual(kinds, { vocab: 4, grammar: 3, sentence: 3 });
  for (const q of paper.questions.filter((x) => x.kind === 'sentence')) assert.ok(!/___/.test(q.options[q.a]) && q.options.length >= 2);
});
test('map exam: papers differ and avoid the last one; pass mark is 8 of 10; thin grammar falls back to words', () => {
  const cards = Array.from({ length: 40 }, (_, i) => ({ id: 'w' + i, word: 'word' + i, vi: 'nghia' + i }));
  const a = Exam.buildExam({ cards, grammar: grammarFor(8, 1, 6) }), b = Exam.buildExam({ cards, grammar: grammarFor(8, 1, 6), avoid: a.ids });
  assert.ok(b.ids.filter((id) => id.startsWith('w') && a.ids.includes(id)).length === 0, 'fresh words first');
  const none = Exam.buildExam({ cards, grammar: [] }); assert.equal(none.questions.length, 10); assert.ok(none.questions.every((q) => q.kind === 'vocab'));
  assert.equal(Exam.buildExam({ cards: cards.slice(0, 3), grammar: [] }), null);
  const g = (n) => Exam.grade(a.questions, a.questions.map((q, i) => (i < n ? q.a : q.a + 1)));
  assert.equal(g(10).pass, true); assert.equal(g(8).pass, true); assert.equal(g(7).pass, false); assert.equal(g(7).wrong.length, 3);
  const p = {}; Exam.recordExam(p, a.ids, false); Exam.recordExam(p, b.ids, true);
  assert.equal(p.exam.tries, 2); assert.equal(p.exam.passed, true); assert.deepEqual(p.exam.last.slice(0, 10), b.ids);
  assert.deepEqual(Exam.EXAM_GATES, [10, 20, 25, 30, 35, 45, 50, 55, 60, 65, 70]);
});

// ---------------------------------------------------------------- mini game tiers (18/11)
import { tierOf, TIER_PAY, rule } from '../src/core/tiers.js';
import { candyGame, blocksGame, slingGame, raceGame, withTier } from '../src/ui/arcade.js';
test('mini game tiers: by level, harder numbers and better pay at higher tiers', () => {
  assert.deepEqual([1, 9, 10, 19, 20, 30].map(tierOf), [1, 1, 2, 2, 3, 3]);
  assert.ok(TIER_PAY[3] > TIER_PAY[2] && TIER_PAY[2] > TIER_PAY[1]);
  assert.ok(rule('candy', 3).moves < rule('candy', 1).moves && rule('blocks', 3).fall < rule('blocks', 1).fall);
  assert.ok(rule('sling', 3).speed > rule('sling', 1).speed && rule('sling', 3).shots < rule('sling', 1).shots && rule('race', 3).rival > rule('race', 1).rival);
});
test('mini game tiers: the four boards build at every tier and carry the tier in the title and result', () => {
  const cards = Array.from({ length: 8 }, (_, i) => ({ id: 'w' + i, word: 'cat' + 'abcdefgh'[i], vi: 'mèo' + i }));
  for (const t of [1, 2, 3]) {
    const games = [candyGame(Math.random, t), blocksGame(Math.random, cards, t), slingGame(Math.random, t), raceGame(Math.random, cards, t)].map((g) => withTier(g, t));
    for (const g of games) { assert.match(g.title, /Bậc/); assert.equal(g.tier, t); }
  }
  assert.equal(candyGame(Math.random, 3).moves, 20); assert.equal(slingGame(Math.random, 2).shots, 11);
  const g = withTier(candyGame(Math.random, 2), 2); g.moves = 0; g.flash = 0; assert.equal(g.done().tier, 2);
});

test('candy groups: runs of 3–6 and L shapes, bonus per shape, fall distances', () => {
  const b = new Array(M3.N * M3.N).fill(0).map((_, i) => (i * 7 + Math.floor(i / 7) * 3) % 5 + 1);      // busy background, kinds 1..5
  const put = (cells, k) => { for (const [r, c] of cells) b[M3.idx(r, c)] = k; };
  put([[0, 0], [0, 1], [0, 2], [0, 3]], 0);                 // four in a row
  const g4 = M3.groups(b).find((x) => x.kind === 0); assert.equal(g4.shape, 4); assert.equal(M3.shapeBonus(4), 30);
  const b2 = new Array(M3.N * M3.N).fill(-1).map((_, i) => 1 + (i % 2) + (Math.floor(i / 7) % 2) * 2);
  for (const [r, c] of [[2, 2], [2, 3], [2, 4], [3, 2], [4, 2]]) b2[M3.idx(r, c)] = 0;      // an L
  const gl = M3.groups(b2).find((x) => x.kind === 0); assert.equal(gl.shape, 'L'); assert.equal(gl.cells.length, 5);
  const b3 = [...b2]; const fall = M3.collapseWithFall(b3, new Set(gl.cells), () => 0.5);
  assert.ok(b3.every((v) => v >= 0)); assert.equal(fall[M3.idx(0, 3)], 1); assert.equal(fall[M3.idx(4, 2)], 3);
});

// ---------------------------------------------------------------- homes and new shops (18/11)
import * as RH from '../src/core/rules.js';
test('homes: furniture goes into the home once, fruit is eaten after bread, the admin gets no house', () => {
  const p = { stats: { gold: 1000, level: 9, hp: 10 } };
  assert.equal(RH.buy(p, 'bed').ok, true); assert.equal(RH.buy(p, 'bed').why, 'have'); assert.deepEqual(RH.home(p).items, ['bed']); assert.equal(p.stats.gold, 1000 - RH.ITEMS.bed.cost); assert.equal(RH.ITEMS.bed.cost, 300, 'furniture costs 2.5 times the old price');
  assert.equal(RH.buy(p, 'flowers').ok, true); assert.ok(RH.home(p).items.includes('flowers'));
  RH.buy(p, 'apple'); RH.buy(p, 'watermelon'); assert.equal(RH.foodCount(p, 'apple'), 1);
  assert.equal(RH.eat(p, 100), 60); assert.equal(RH.foodCount(p, 'watermelon'), 0);      // the biggest fruit first
  assert.equal(RH.sell(p, 'bed'), RH.ITEMS.bed.cost / 2); assert.ok(!RH.home(p).items.includes('bed'));
  for (const s of ['home', 'garden', 'produce', 'music']) assert.ok(RH.shopList(s).length >= 4, s);
  assert.deepEqual(RH.owners([{ id: 'a', admin: true }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }, { id: 'f' }]).map((x) => x.id), ['b', 'c', 'd', 'e'], 'four lots since 24/11');
});

// ---------------------------------------------------------------- Map 2: Sunny Harbor (18/11)
import * as ST from '../src/ui/style.js';
test('harbor: sea on the east, piers and every shop reachable from the boat', async () => {
  const H = await import('../src/core/regions/harbor.js'), LH = H.default;
  assert.ok(LH.inWater(50, 20) && !LH.inWater(-12, 2), 'sea east, town west');
  for (const [x, z] of [[40, 2], [30, 28], [-23.5, -8], [-23.5, 14], [-12, -18], [2, 12], [12, 38], [28, -35]]) assert.ok(LH.walkable(x, z, 0.5), `${x},${z}`);
});
test('style studio: orders can be worn together, read well, and score the outfit', () => {
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) { const o = ST.makeOrder(rnd, 4); assert.equal(o.length, 4); assert.ok(!(o.some((x) => x.item === 'dress') && o.some((x) => x.item === 'skirt' || x.item === 'T-shirt' || x.item === 'trousers'))); }
  assert.equal(ST.orderText([{ item: 'hat', color: 'orange' }, { item: 'shoes', color: 'red' }]), "I'd like an orange hat and red shoes, please.");
  const order = [{ item: 'hat', color: 'pink' }, { item: 'bag', color: 'blue' }];
  assert.deepEqual(ST.scoreOutfit(order, { hat: 'pink', bag: 'blue' }), { right: 2, total: 2, points: 40 });
  assert.equal(ST.scoreOutfit(order, { hat: 'pink', bag: 'red', shoes: 'black' }).points, 10);
});

// ---------------------------------------------------------------- Map 2 gameplay in the harbor (18/11)
import * as CA from '../src/ui/cafe.js';
import * as SA from '../src/ui/salon.js';
test('harbor: monsters, boss, hunt board, chests and word bubbles all stand on ground the hero can reach', async () => {
  const H = await import('../src/core/regions/harbor.js'), R = await import('../src/core/rules.js');
  L.setRegion('harbor');
  try {
    const reach = (x, z, what) => assert.ok(findPath(40, 2, x, z), `${what} at ${x},${z} must be reachable from the pier`);
    for (const [k, x, z] of R.HARBOR_SPAWNS) { assert.ok(R.MONSTERS[k] && R.MONSTERS[k].model, k + ' has a model'); assert.ok(L.walkable(x, z, 0.5), `${k} ${x},${z} walkable`); reach(x, z, k); }
    for (const [x, z] of H.PLAY.chests) { assert.ok(L.walkable(x, z, 1.2), `chest ${x},${z}`); reach(x, z, 'chest'); }
    for (const [x, z] of H.PLAY.spots) reach(x, z, 'bubble');
    reach(H.PLAY.board.x, H.PLAY.board.z + 1.5, 'board'); reach(H.PLAY.boss.x, H.PLAY.boss.z, 'boss');
    const near = (x, z, r, what) => { let hit = false; for (let a = 0; a < 6.28 && !hit; a += 0.4) for (const d of [0.6, 1.2, 1.8, 2.2]) if (d < r && findPath(40, 2, x + Math.cos(a) * d, z + Math.sin(a) * d)) hit = true; assert.ok(hit, `${what}: the hero can stand within ${r} m of E point ${x},${z}`); };
    near(H.HARBOR.shop.x + 1.6, H.HARBOR.shop.z + 0.6, 2.4, "Willow's stall"); reach(H.HARBOR.cafe.door[0] + 1, H.HARBOR.cafe.door[1], 'café door'); reach(H.HARBOR.salon.door[0], H.HARBOR.salon.door[1] + 1, 'salon door'); reach(H.HARBOR.boutique.door[0] + 1, H.HARBOR.boutique.door[1], 'boutique door');
    assert.ok(Math.hypot(H.PLAY.boss.x - 34, H.PLAY.boss.z + 40) > 5, 'the boss stands clear of the lighthouse');
  } finally { L.setRegion('forest'); }
});
// (22/12, turn 137, HOME-7) the parent: the last stairs up to the lighthouse could not be climbed, the hero walked into the rock and vanished
test('harbor: the lighthouse stairs are climbed onto the grass top, the rock is entered from no side, the old places stay reachable', async () => {
  const H = await import('../src/core/regions/harbor.js'), { ISLET, stairLine } = await import('../src/core/regions/islet.js'), { inPoly } = await import('../src/core/regionkit.js'), R = L.REGIONS.harbor;
  L.setRegion('harbor');
  try {
    const way = findPath(40, 2, 32.5, -35.5); assert.ok(way, 'a way from the pier up the stairs');
    assert.ok(way.some((p) => p.x === 32.5 && p.z === -33.5), 'over the treads'); assert.ok(L.walkHeight(32.5, -35.5) > 10.8, 'onto the top');
    for (const [x, z, what] of [[H.HARBOR.lookout.x, H.HARBOR.lookout.z, 'the telescope'], [39.5, -40.5, 'the east side'], [29.5, -35.5, 'in front of the house'], [28, -35, 'the landmark spot'], [28, -34, 'the word bubble'], [30, -34, 'the foot of the rock'], [22, -38, 'the chest'], [H.PLAY.boss.x, H.PLAY.boss.z, 'the cove']]) assert.ok(findPath(40, 2, x, z), what);
    // the hero's own small steps, straight up from the sand with one key: never blocked, never a jump, feet on the treads (model: 9.39 at the lowest, 10.98 at the top)
    let z = -30, last = L.walkHeight(32.6, z); while (z > -35.6) { assert.ok(L.canStep(32.6, z, 32.6, z - 0.05), 'step at ' + z.toFixed(2)); z -= 0.05; const h = L.walkHeight(32.6, z); assert.ok(Math.abs(h - last) < 0.06, 'no jump at ' + z.toFixed(2)); last = h; }
    assert.ok(Math.abs(L.walkHeight(32.5, -32.75) - 9.39) < 0.12 && Math.abs(L.walkHeight(32.8, -34.85) - 10.98) < 0.12); assert.ok(stairLine(32.6, -34).off === 0);
    // the hero's walk as game/actors.js does it (a step, or its x part, or its z part): the automatic way up is really walked, at 60 and at 10 frames a second, and W held from the sand slides into the stairs
    const step = (h, mx, mz, s) => { for (const [a, b] of [[mx * s, mz * s], [mx * s, 0], [0, mz * s]]) if ((Math.abs(a) > 1e-6 || Math.abs(b) > 1e-6) && L.canStep(h.x, h.z, h.x + a, h.z + b)) { h.x += a; h.z += b; return true; } return false; };
    for (const dt of [1 / 60, 0.1]) for (const [ax, az, bx, bz] of [[40, 2, 35.2, -35.5], [24.5, -29.5, 39.5, -40.5], [38, -31.5, 29.5, -35.5], [39.5, -40.5, 40, 2]]) {
      const h = { x: ax, z: az }; for (const t of findPath(ax, az, bx, bz)) for (let i = 0; Math.hypot(t.x - h.x, t.z - h.z) >= 0.45; i++) { const d = Math.hypot(t.x - h.x, t.z - h.z); assert.ok(i < 400 && step(h, (t.x - h.x) / d, (t.z - h.z) / d, 6.3 * dt), `stuck at ${h.x.toFixed(2)}, ${h.z.toFixed(2)} on the way to ${bx}, ${bz}`); }
    }
    for (let ax = 30.6; ax < 34.8; ax += 0.4) for (const tx of [32.3, 32.7, 33.1]) { const h = { x: ax, z: -30.6 }, d = Math.hypot(tx - ax, 2.4); for (let i = 0; i < 1500 && h.z > -35.2; i++) assert.ok(step(h, (tx - ax) / d, -2.4 / d, 0.1), `W from ${ax.toFixed(1)} to ${tx}: caught at ${h.x.toFixed(2)}, ${h.z.toFixed(2)}`); assert.ok(L.walkHeight(h.x, h.z) > 10.7); }
    // W held up the stairs ends in front of the tower: E must work there, at the height of the grass and not on the lower treads
    for (let ax = 32.2; ax < 33.3; ax += 0.1) { const h = { x: ax, z: -30.5 }; for (let i = 0; i < 500 && L.canStep(h.x, h.z, h.x, h.z - 0.03); i++) h.z -= 0.03; assert.ok(L.walkHeight(h.x, h.z) > 10.5 && Math.hypot(h.x - H.HARBOR.lookout.x, h.z - H.HARBOR.lookout.z) < H.HARBOR.lookout.r - 0.2, `no E where she stops: ${h.x.toFixed(2)}, ${h.z.toFixed(2)}`); }
    // the search over the rest of the map does not pay for the lighthouse: far from the rock a long step is one look at the ground, near it four
    { let n = 0; const wh = R.walkHeight; R.walkHeight = (x, z) => { n++; return wh(x, z); }; try { R.canStep(-20, 0, -19, 0); assert.equal(n, 2, 'far away'); n = 0; R.canStep(30, -31, 31, -31); assert.ok(n > 4, 'beside the rock'); } finally { R.walkHeight = wh; } }
    // what is drawn on the ground (spells) lies on the rock where she stands on it, and on the ground everywhere else
    assert.ok(Math.abs(R.camFloor(35.2, -35.5) - L.walkHeight(35.2, -35.5)) < 1e-6 && R.camFloor(35.2, -35.5) - R.groundHeight(35.2, -35.5) > 1.5); assert.equal(R.camFloor(-10, 5), R.groundHeight(-10, 5)); assert.match(srcOf('game/spells.js'), /\n  y\(x, z\) \{ return L\.REGIONS\[L\.NAME\]\.camFloor\(x, z\); \}/);
    // from every side: walking straight at the tower one never gets under the grass top; the stairs are the only way up
    for (let k = 0; k < 120; k++) {
      const a = k / 120 * Math.PI * 2; let x = 34.5 + Math.sin(a) * 13, q = -40.5 + Math.cos(a) * 13, up = false;
      for (let i = 0; i < 260; i++) { const nx = x - Math.sin(a) * 0.05, nz = q - Math.cos(a) * 0.05; if (!L.canStep(x, q, nx, nz)) break; x = nx; q = nz; if (inPoly(ISLET.foot, x, q)) { up = true; assert.ok(L.walkHeight(x, q) > 9.2, `inside the rock at ${x.toFixed(1)}, ${q.toFixed(1)}`); } }
      assert.ok(!up || Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) + 0.2) < 0.25, 'on the rock only by the stairs, angle ' + a.toFixed(2)); assert.ok(Math.hypot(x - 34.75, q + 40.5) > 3.3, 'not in the tower');
    }
    for (let x = 25; x < 43; x += 0.25) for (let q = -49; q < -31; q += 0.25) if (inPoly(ISLET.foot, x, q)) { assert.ok(L.walkHeight(x, q) >= 9, 'what stands over the rock (a pet) stands on it'); if (L.walkable(x, q)) assert.ok(inPoly(ISLET.deck, x, q)); }
  } finally { L.setRegion('forest'); }
  // nothing else moved: the seeded trees and rocks of the harbour, and the ground of the regions without a plate
  const sum = (list) => Math.round(list.reduce((a, t, i) => a + (t.x * 7 + t.z * 13 + t.rot) * (i % 5 + 1), 0) * 100) / 100;
  assert.deepEqual([R.TREES.length, sum(R.TREES), R.ROCKS.length, sum(R.ROCKS)], [47,-72783.35,24,-20185.11]);
  for (const [id, g] of Object.entries(L.REGIONS)) { assert.equal(g.PLATES.length, id === 'harbor' ? 1 : 0, id); if (id !== 'harbor') { assert.equal(g.camFloor(3, 5), g.groundHeight(3, 5)); for (let x = -60; x <= 60; x += 7) for (let z = -60; z <= 60; z += 7) if (!g.onBridge(x, z) && !g.STONES.some((s) => Math.hypot(x - s.x, z - s.z) < s.r)) assert.equal(g.walkHeight(x, z), g.groundHeight(x, z), id); } }
  for (const k of ['easy', 'hard']) assert.ok(H.LOOKOUT[k].length === 4 && H.LOOKOUT[k].every(([en, vi]) => en.length > 20 && vi.length > 20), k);
  assert.equal(H.LOOKOUT.aim.length, 4, 'one view for each page');
  { const [x, y, z, , glass, from] = H.LOOKOUT.aim[3]; assert.ok(!glass && from && Math.hypot(x - 34.75, z + 40.5) < 0.5 && Math.abs(from[1] - y) < 3 && Math.hypot(from[0] - x, from[2] - z) > 10, 'the page of the lamp looks at the lamp room from outside, level with it, not up from under the roof'); }
  assert.ok(H.LOOKOUT.hard.join().length > H.LOOKOUT.easy.join().length + 60, 'the longer version for grades 8-9');
});
test('Map 2 (harbor, levels 5-10): own hunt board, Captain Octopus wakes at level 9, kills count for the right board only', async () => {
  const R = await import('../src/core/rules.js'), p = S.newProfile('An', 8);
  const h = R.hunt(p, 'harbor'); assert.ok(p.hunt3 && h === p.hunt3); assert.notEqual(h, R.hunt(p, 'forest'));
  h.active = true; assert.equal(R.HARBOR_HUNTS[0].kind, 'crab');
  assert.equal(R.countKill(p, 'crab'), false); assert.equal(R.countKill(p, 'crab'), false); assert.equal(R.countKill(p, 'crab'), true);
  assert.equal(R.hunt(p).got, 0, 'village hunt untouched'); assert.equal(R.hunt(p, 'forest').got, 0, 'forest hunt untouched');
  for (const q of R.HARBOR_HUNTS) { assert.ok(R.MONSTERS[q.kind], q.kind); assert.ok(R.HARBOR_SPAWNS.filter(([k]) => k === q.kind).length >= q.need, `${q.kind} x${q.need} fit the spawns`); for (const t of Object.values(q.en)) assert.ok(!/[àáảãạăâđêôơư]/i.test(t), 'English only'); }
  const o = R.BOSSES.find((b) => b.flag === 'boss4'); assert.equal(o.region, 'harbor'); assert.equal(o.level, 9); assert.ok(o.model);
  for (const m of ['crab', 'jelly', 'pirate']) assert.ok(R.MONSTERS[m].level >= 5 && R.MONSTERS[m].level <= 10, m + ' is a Map 2 level');
  const Q = await import('../src/core/quests.js'), q = { flags: {}, stats: { level: 30 }, gates: {} };
  const at = (id) => Q.MAIN.findIndex((x) => x.id === id);
  assert.ok(at('boss1') < at('owl5') && at('owl5') < at('map2') && at('map2') < at('harbor') && at('harbor') < at('shops') && at('shops') < at('hunt3') && at('hunt3') < at('boss4') && at('boss4') < at('owl10'), 'the sea chain comes right after the village (levels 1-5 -> 5-10)');
  assert.ok(at('owl10') < at('crystals') && at('crystals') < at('hunt2') && at('hunt2') < at('owl15') && at('owl15') < at('boss3') && at('boss3') < at('boss2') && at('boss2') < at('owl20') && at('owl20') < at('desert_meet'), 'the forest chain (levels 10-20) ends with the Ancient Golem and the level-20 exam');
  for (const [a, b] of [['desert', 'mountain'], ['mountain', 'ruins'], ['ruins', 'sky'], ['sky', 'fairy'], ['fairy', 'volcano'], ['volcano', 'crystal'], ['crystal', 'city'], ['city', 'dream']]) assert.ok(at(a + '_meet') < at(a + '_boss') && at(a + '_boss') < at(a + '_exam') && at(a + '_exam') < at(b + '_meet'), `${a} comes before ${b} (26/11)`);
  assert.equal(at('dream_exam'), Q.MAIN.length - 1); assert.equal(new Set(Q.MAIN.map((q) => q.id)).size, Q.MAIN.length, 'quest ids are unique');
  assert.ok(R.map3Ready({ flags: { boss2: true }, gates: { 20: true }, stats: { level: 20 } }) && !R.map3Ready({ flags: { boss2: true }, gates: {}, stats: { level: 20 } }) && !R.map3Ready({ flags: {}, gates: { 20: true }, stats: { level: 20 } }), 'the next map needs the Ancient Golem and the level-20 exam');
  const shops = Q.MAIN.find((x) => x.id === 'shops'); assert.equal(shops.done(q), false);
  q.mini = { best: { style: 10, cafe: 20 } }; assert.equal(shops.done(q), false); q.mini.best.salon = 5; assert.equal(shops.done(q), true);
});
test('café: orders read well, score by dish, fillings and drink, and the whole game can be played through', () => {
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const tier of [1, 2, 3]) for (let i = 0; i < 60; i++) {
    const o = CA.makeOrder(rnd, tier); assert.equal(o.fill.length, tier <= 1 ? 2 : 3); assert.equal(new Set(o.fill).size, o.fill.length); assert.equal(!!o.drink, tier >= 3);
    for (const f of o.fill) assert.ok(CA.DISHES[o.dish].fill.includes(f), `${f} goes on a ${o.dish}`);
    assert.ok(/^(I'd like|Could I have|I'll have) /.test(CA.orderText(o)));
  }
  const o = { dish: 'burger', fill: ['cheese', 'tomato'], drink: null, k: 0 };
  assert.equal(CA.orderText(o), "I'd like a burger with cheese and tomato, please.");
  assert.equal(CA.orderText({ ...o, drink: 'tea', k: 1 }), 'Could I have a burger with cheese and tomato and a cup of tea, please?');
  assert.deepEqual(CA.scoreOrder(o, { dish: 'burger', fill: ['tomato', 'cheese'], drink: null }), { right: 3, total: 3, extra: 0, points: 50 });
  assert.equal(CA.scoreOrder(o, { dish: 'pizza', fill: ['cheese', 'ham'], drink: null }).points, 10, 'wrong dish 0, cheese 15, ham -5');
  assert.equal(CA.scoreOrder({ ...o, drink: 'milk' }, { dish: 'burger', fill: ['cheese', 'tomato'], drink: 'water' }).points, 45, 'wrong drink -5');
  const g = CA.cafeGame(rnd, 3); assert.equal(g.done(), null);
  for (let n = 0; n < 5; n++) { g.click(311, 510); assert.equal(g.n, n); g.click(475, 510); assert.equal(g.n, n + 1, 'SERVE works'); }      // the listen and serve buttons both answer
  g.update(2); assert.equal(g.done().id, 'cafe'); assert.ok(g.done().gold >= 0);
  const g2 = CA.cafeGame(rnd, 1); g2.click(236 + 79 * 2 + 5, 110); assert.equal(g2.dish, 'pizza', 'dish tab'); g2.click(250, 160); assert.equal(g2.fill.length, 1, 'tap an ingredient'); g2.click(250, 160); assert.equal(g2.fill.length, 0, 'tap again to remove');
});
test('salon: orders read well, never match the starting look, score by part, and DONE works on every tab', () => {
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const tier of [1, 2, 3]) for (let i = 0; i < 60; i++) {
    const o = SA.makeOrder(rnd, tier), asked = ['style', 'hair', 'lips', 'eyes', 'nails'].filter((k) => o[k]);
    assert.equal(asked.length, 2 + tier); assert.ok(!(o.style === SA.DEFAULT_LOOK.style && o.hair === SA.DEFAULT_LOOK.hair)); assert.ok(SA.STYLES.includes(o.style));
    assert.ok(SA.scoreLook(o, SA.DEFAULT_LOOK).points < asked.length * 20, 'not done by default');
  }
  assert.equal(SA.orderText({ style: 'curly', hair: 'pink', lips: 'red', k: 0 }), "I'd like curly pink hair and red lipstick, please.");
  assert.equal(SA.orderText({ style: 'ponytail', hair: 'orange', eyes: 'blue', nails: 'purple', k: 1 }), 'Could you give me an orange ponytail, blue eyeshadow and purple nails, please?');
  assert.equal(SA.hairText('braids', 'black'), 'black braids'); assert.equal(SA.hairText('ponytail', 'pink'), 'a pink ponytail');
  const o = { style: 'long', hair: 'red', lips: 'pink', k: 0 };
  assert.deepEqual(SA.scoreLook(o, { style: 'long', hair: 'red', lips: 'pink', eyes: null, nails: null }), { right: 3, total: 3, extra: 0, points: 60 });
  assert.equal(SA.scoreLook(o, { style: 'long', hair: 'blue', lips: null, eyes: 'red', nails: 'red' }).points, 20 - 10, 'one right, two things nobody asked for');
  const g = SA.salonGame(rnd, 2); g.click(236 + 216 + 10, 166); assert.equal(g.look.style, 'curly', 'style tile');
  g.click(236 + 63 + 5, 110); assert.equal(g.tab, 'hair'); g.click(250, 170); assert.equal(g.look.hair, 'red', 'hair colour tile');
  g.click(236 + 63 * 2 + 5, 110); g.click(250, 170); assert.equal(g.look.lips, 'red'); g.click(250, 170); assert.equal(g.look.lips, null, 'tap again clears lipstick');
  for (let n = 0; n < 5; n++) { g.click(475, 510); assert.equal(g.n, n + 1, 'DONE works'); }
  g.update(2); assert.equal(g.done().id, 'salon');
  const g2 = SA.salonGame(rnd, 1); g2.click(475, 510); assert.equal(g2.n, 1, 'DONE works on the style tab too (it once hid under the style tiles)');
});

test('daily quests: once Map 2 is open each day has one harbor quest and two others; Map 1 players never get a harbor one', async () => {
  const Q = await import('../src/core/quests.js');
  for (let day = 200; day < 260; day++) {
    const a = Q.dailyOf({ id: 'a', flags: {}, stats: { level: 5 }, mini: { stars: [] } }, day), b = Q.dailyOf({ id: 'b', flags: { map2: true }, stats: { level: 25 }, mini: { stars: [] } }, day);
    assert.equal(a.ids.length, 3); assert.ok(!a.ids.some((id) => id.startsWith('sea_')), 'Map 1 player day ' + day);
    assert.equal(b.ids.length, 3); assert.equal(new Set(b.ids).size, 3); assert.equal(b.ids.filter((id) => id.startsWith('sea_')).length, 1, 'Map 2 player day ' + day);
  }
  const p = { id: 'c', flags: { map2: true }, stats: { level: 25 }, mini: { stars: [] } }, d = Q.dailyOf(p, 300), sea = Q.DAILY.find((q) => q.id === d.ids.find((id) => id.startsWith('sea_')));
  assert.ok(Q.track(p, 300, sea.ev, sea.need).some((x) => x.id === sea.id), 'the harbor event finishes it');
  for (const q of Q.DAILY.filter((x) => x.map === 2)) { assert.ok(!/[àáảãạăâđêôơư]/i.test(q.en), 'English title'); assert.ok(q.need >= 1 && q.vi.length > 10); }
});

test('the sea-map exam (level 30, Unit 2): 4 words + 3 grammar + 3 sentences for every grade, and the next paper differs', async () => {
  const fs = await import('node:fs'), EX = await import('../src/core/exam.js');
  for (const g of [6, 7, 8, 9]) {
    const d = JSON.parse(fs.readFileSync(`data/learning/g${g}_u02.json`, 'utf8')), cards = d.vocabulary.filter((w) => w.word.length <= 22 && w.vi.length <= 34).map((w) => ({ id: `g${g}_u02:${w.word.toLowerCase()}`, word: w.word, vi: w.vi }));
    assert.ok(cards.length >= d.vocabulary.length - 1, `grade ${g}: almost every Unit 2 word fits a card (${cards.length}/${d.vocabulary.length})`);
    let seed = g * 13, avoid = []; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), papers = [];
    for (let k = 0; k < 3; k++) {
      const paper = EX.buildExam({ cards, grammar: grammarFor(g, 2, 10), rnd, avoid }), kinds = { vocab: 0, grammar: 0, sentence: 0 };
      assert.equal(paper.questions.length, 10); for (const q of paper.questions) { kinds[q.kind] += 1; assert.equal(q.options.length >= 3, true); assert.equal(typeof q.a, 'number'); }
      assert.deepEqual(kinds, { vocab: 4, grammar: 3, sentence: 3 }, `grade ${g} paper ${k}`); avoid = [...paper.ids, ...avoid]; papers.push(paper.ids.join('|'));
    }
    assert.equal(new Set(papers).size, 3, `grade ${g}: three different papers`);
  }
});

// ---------------------------------------------------------------- fishing and the Sea Dex (19/11)
import * as SEA from '../src/core/sea.js';
import { fishGame } from '../src/ui/fish.js';
test('Sea Dex: fish are rolled by rarity, first finds pay once, milestones pay once, the market buys the bucket', () => {
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), seen = new Set(), by = [0, 0, 0, 0];
  for (let i = 0; i < 4000; i++) { const f = SEA.rollFish(rnd, 2); seen.add(f.id); if (!f.junk) by[f.r] += 1; assert.ok(SEA.entry(f.id)); }
  assert.ok(by[0] > by[1] && by[1] > by[2] && by[2] > by[3] && by[3] > 0, 'commoner fish bite more often: ' + by);
  for (const f of SEA.FISH) assert.ok(seen.has(f.id), f.id + ' can be caught');
  for (const e of [...SEA.CREATURES, ...SEA.JUNK]) { assert.ok(e.en && e.vi && e.icon); assert.ok(!/[àáảãạăâđêôơư]/i.test(e.en)); }
  assert.equal(SEA.DEX_TOTAL, 20);
  const p = { stats: { gold: 0 } }, r1 = SEA.discover(p, 'sardine', 1), r2 = SEA.discover(p, 'sardine', 1);
  assert.ok(r1.isNew && r1.gold === 10 && !r2.isNew && r2.gold === 0 && SEA.dex(p).sardine.n === 2);
  let bonus = 0; for (const f of SEA.FISH.slice(1, 5)) bonus += SEA.discover(p, f.id, 1).bonus; assert.equal(bonus, 50, 'five different creatures: the first milestone, once');
  assert.equal(SEA.discover(p, 'dolphin', 1).gold, 55, 'a legendary first find pays more');
  SEA.keep(p, SEA.entry('sardine')); SEA.keep(p, SEA.entry('sardine')); SEA.keep(p, SEA.JUNK[0]); assert.equal(SEA.bucketCount(p), 3);
  assert.deepEqual(SEA.sellAll(p), { gold: 7, n: 3 }); assert.equal(p.stats.gold, 7); assert.equal(SEA.bucketCount(p), 0);
});
test('fishing game: cast, wait, bite, reel in the zone; too early or off the zone loses the cast; five casts end it', () => {
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), g = fishGame(rnd, 1);
  const tick = (s) => { for (let t = 0; t < s; t += 0.05) g.update(0.05); };
  assert.equal(g.done(), null); g.click(); assert.equal(g.phase, 'wait'); g.click(); assert.equal(g.phase, 'result'); assert.equal(g.n, 1, 'too early costs the cast'); assert.equal(g.caught.length, 0);
  tick(3); assert.equal(g.phase, 'ready');
  let caught = 0;
  for (let k = 0; k < 4; k++) {
    g.click(); tick(3.5); assert.equal(g.phase, 'bite', 'something bites');
    if (k % 2) { g.marker = (g.zone[0] + g.zone[1]) / 2; g.click(); assert.equal(g.ok, true); caught += 1; } else { g.marker = g.zone[1] + 10; g.click(); assert.equal(g.ok, false); }
    tick(3);
  }
  assert.equal(g.phase, 'end'); assert.equal(g.caught.length, caught); g.update(2);
  const res = g.done(); assert.equal(res.id, 'fish'); assert.equal(res.fish.length, 2); assert.ok(res.gold >= 0 && res.exp > 0);
});

// ---------------------------------------------------------------- the wardrobe (19/11)
import * as WR from '../src/core/wardrobe.js';
import * as STY from '../src/ui/style.js';
import * as SAL from '../src/ui/salon.js';
test('wardrobe: pieces unlock once, wear and take off by slot, perfect customers pay in wearable pieces', () => {
  const p = {}; assert.equal(WR.unlock(p, 'hat', 'pink'), true); assert.equal(WR.unlock(p, 'hat', 'pink'), false); assert.equal(WR.unlock(p, 'tutu', 'pink'), false, 'unknown kind'); assert.equal(WR.unlock(p, 'hat', 'plaid'), false, 'unknown colour');
  WR.unlock(p, 'hat', 'blue'); WR.unlock(p, 'glasses', 'black');
  assert.equal(WR.wear(p, 'hat:pink'), 'hat:pink'); assert.equal(WR.wear(p, 'hat:blue'), 'hat:blue', 'one piece per slot'); assert.equal(WR.wear(p, 'hat:blue'), null, 'again takes it off'); assert.equal(WR.wear(p, 'bag:red'), null, 'not owned');
  assert.equal(WR.itemName('hat:pink'), 'pink hat'); assert.equal(WR.itemName('bow:red'), 'red hair bow');
  for (const [k, v] of Object.entries(WR.KINDS)) { assert.ok(v.en && v.vi && v.icon && WR.SLOTS.some((s) => s.id === v.slot), k); assert.ok(!/[àáảãạăâđêôơư]/i.test(v.en)); }
  assert.deepEqual(WR.fromStyleOrder([{ item: 'hat', color: 'pink' }, { item: 'T-shirt', color: 'red' }, { item: 'shoes', color: 'blue' }]), [{ kind: 'hat', color: 'pink' }, { kind: 'top', color: 'red' }, { kind: 'shoes', color: 'blue' }], 'a T-shirt is a top');
  assert.deepEqual(WR.fromSalonOrder({ style: 'long', hair: 'red', eyes: 'blue', nails: 'pink' }), [{ kind: 'hairstyle', color: 'long' }, { kind: 'haircolor', color: 'red' }, { kind: 'bow', color: 'red' }, { kind: 'headband', color: 'blue' }, { kind: 'bracelet', color: 'pink' }]);
  const q = {}; WR.unlock(q, 'hairstyle', 'curly'); WR.unlock(q, 'top', 'red'); WR.unlock(q, 'dress', 'pink'); assert.equal(WR.unlock(q, 'hairstyle', 'pink'), false, 'a hair style is not a colour'); assert.equal(WR.itemName('hairstyle:curly'), 'curly hair'); assert.equal(WR.itemName('hairstyle:braids'), 'braids');
  WR.wear(q, 'top:red'); WR.wear(q, 'dress:pink'); assert.equal(q.wardrobe.worn.top, null, 'a dress replaces the top'); WR.wear(q, 'top:red'); assert.equal(q.wardrobe.worn.body, null, 'a top replaces the dress');
  // a perfect Style customer: the game result carries the wearable pieces
  const g = STY.styleGame(() => 0.31, 1); for (let n = 0; n < 5; n++) { g.worn = {}; for (const o of g.order) g.worn[o.item] = o.color; g.click(475, 510); }
  g.update(2); const res = g.done(); assert.ok(res && Array.isArray(res.unlock) && res.unlock.every((x) => WR.KINDS[x.kind]), 'style result unlocks pieces');
  const s = SAL.salonGame(() => 0.4, 3); for (let n = 0; n < 5; n++) { const o = s.order; s.look = { style: o.style, hair: o.hair, lips: o.lips || null, eyes: o.eyes || null, nails: o.nails || null }; s.click(475, 510); }
  s.update(2); const r2 = s.done(); assert.ok(r2.unlock.length >= 5 && r2.unlock.some((x) => x.kind === 'bow'), 'salon result unlocks a bow per perfect customer');
});

// ---------------------------------------------------------------- the family ship and the weekly board (19/11)
import * as FAM from '../src/core/family.js';
test('family ship: points from events grow one ship, each child is paid per level, the week rolls, the report counts the week', () => {
  const a = { id: 'a', name: 'An', grade: 6, stats: { gold: 0 }, skills: { vocabulary: { attempts: 10, correct: 7 } }, words: { w1: {} } }, b = { id: 'b', name: 'Bình', grade: 8, stats: { gold: 0 }, skills: {}, words: {} }, admin = { id: 'x', admin: true, stats: { gold: 0 } };
  const store = { profiles: [a, b, admin] }, day = 20000;      // day 20000 is a Wednesday
  assert.equal(FAM.weekOf(20000), FAM.weekOf(20000 - 2), 'Monday and Wednesday share a week'); assert.notEqual(FAM.weekOf(20000), FAM.weekOf(20000 + 5), 'the next Monday starts a new week');
  assert.equal(FAM.addPoints(store, admin, 'kill', day).n, 0, 'the admin never scores'); assert.equal(FAM.addPoints(store, a, 'nonsense', day).n, 0);
  FAM.roll(store, day, store.profiles); a.skills.vocabulary.attempts += 5; a.skills.vocabulary.correct += 4; a.words.w2 = {};
  for (let i = 0; i < 40; i++) FAM.addPoints(store, a, 'right', day); for (let i = 0; i < 20; i++) FAM.addPoints(store, b, 'kill', day);
  assert.equal(FAM.fam(store).pts, 100); assert.equal(FAM.champion(FAM.fam(store).scores, store.profiles), 'a');
  const up = FAM.addPoints(store, b, 'sea_job', day); for (let i = 0; i < 9; i++) FAM.addPoints(store, b, 'sea_job', day);
  assert.ok(FAM.fam(store).pts >= 150 && FAM.shipLevel(FAM.fam(store).pts) === 1, 'level 1 at 150 points'); assert.ok(up.up === 0 || up.up === 1);
  const pa = FAM.pending(store, a); assert.deepEqual(pa.levels, [1]); assert.equal(pa.gold, 40); assert.equal(FAM.claim(store, a).gold, 40); assert.equal(a.stats.gold, 40); assert.equal(FAM.claim(store, a), null, 'paid once'); assert.equal(FAM.pending(store, b).gold, 40, 'the other child is paid too');
  const rep = FAM.weekReport(store, store.profiles); assert.equal(rep.length, 2); const ra = rep.find((r) => r.id === 'a'); assert.equal(ra.tries, 5); assert.equal(ra.right, 4); assert.equal(ra.pct, 80); assert.equal(ra.words, 1);
  assert.equal(FAM.roll(store, day + 7, store.profiles), true, 'a new week'); assert.equal(FAM.fam(store).last.champ, null, 'a tie has no champion (80 points each)'); assert.deepEqual(FAM.fam(store).scores, {});
  assert.equal(FAM.shipLevel(0), 0); assert.equal(FAM.shipLevel(4500), FAM.SHIP.length - 1); assert.equal(FAM.nextNeed(4500), null);
  for (const n of FAM.SHIP_NAMES) assert.ok(n.en && n.vi && !/[àáảãạăâđêôơư]/i.test(n.en));
});

// ---------------------------------------------------------------- the sea pet (19/11)
import * as PET from '../src/core/pet.js';
test('pet: adopt once, hunger falls with time, English questions have one right picture, care pays up to the daily cap, gifts once a day', () => {
  const p = { stats: { gold: 0 } }; assert.equal(PET.adopt(p, 'dragon', 1), null); const pet = PET.adopt(p, 'gull', 100, 0); assert.ok(pet && pet.name === 'Skye'); assert.equal(PET.adopt(p, 'otter', 100), null, 'one pet at a time');
  PET.tick(pet, 60 * 60 * 1000); assert.ok(pet.hunger < 80 && pet.hunger > 60, 'about 12 points an hour'); PET.tick(pet, 40 * 60 * 60 * 1000); assert.equal(pet.hunger, 0); assert.ok(pet.joy < 60, 'a hungry pet is sad');
  assert.equal(PET.goldMul(p), 1, 'no bonus without bond'); let seed = 4; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 80; i++) for (const q of [PET.foodQuestion(rnd), PET.trickQuestion(rnd)]) { assert.equal(q.options.length, 3); assert.equal(new Set(q.options.map((o) => o.id)).size, 3); assert.equal(q.options[q.a].id, q.answer); assert.ok(/[A-Za-z]/.test(q.say) && !/[àáảãạăâđêôơư]/i.test(q.say)); }
  pet.hunger = 50; let paid = 0; for (let i = 0; i < 9; i++) if (PET.feed(p, 100).paid) paid += 1; assert.equal(paid, PET.MAX_CARES, 'only the first care actions of a day raise the bond'); assert.equal(pet.bond, 3 * PET.MAX_CARES); assert.equal(pet.hunger, 100);
  assert.deepEqual(PET.train(p, 'sit', 101), { isNew: true, paid: true }); assert.equal(PET.train(p, 'sit', 101).isNew, false); assert.deepEqual(pet.tricks, ['sit']);
  pet.bond = 90; assert.equal(PET.bondLevel(pet), 3); assert.equal(PET.goldMul(p), 1.12); pet.bond = 5000; assert.equal(PET.goldMul(p), 1.2, 'capped');
  pet.joy = 80; pet.hunger = 60; const g = PET.dailyGift(p, 101); assert.ok(g && g.gold > 8); assert.equal(PET.dailyGift(p, 101), null); assert.ok(PET.dailyGift(p, 102));
  for (const x of [...PET.FOODS, ...PET.TRICKS]) assert.ok(x.en && x.vi && x.icon);
});

// ---------------------------------------------------------------- Treasure Isle and the English treasure maps (19/11)
import * as TRS from '../src/core/treasure.js';
import { MARKS as ISLE_MARKS } from '../src/core/regions/isle.js';
test('Treasure Isle: boat landing and every named place are reachable; the sea closes round the island', async () => {
  const I = (await import('../src/core/regions/isle.js')).default;
  L.setRegion('isle');
  try {
    assert.ok(L.isSea(), 'a sea map'); assert.ok(L.walkable(L.SPAWN.x, L.SPAWN.z, 0.5), 'landing is on the beach'); assert.ok(L.inWater(40, 0) && L.inWater(0, 36) && !L.inWater(0, 2), 'sea all round');
    const ex = L.EXITS[0]; assert.ok(findPath(L.SPAWN.x, L.SPAWN.z, ex.x + 1.8, ex.z), 'the way back to the boat');
    for (const [id, m] of Object.entries(ISLE_MARKS)) { assert.ok(findPath(L.SPAWN.x, L.SPAWN.z, m.x - (m.r + 1.4) * 0.7, m.z + (m.r + 1.4) * 0.7), id + ' can be reached'); assert.ok(!I.walkable(m.x, m.z, 0.2), id + ' is solid'); assert.ok(m.en && m.vi && !/[àáảãạăâđêôơư]/i.test(m.en)); }
  } finally { L.setRegion('forest'); }
});
test('treasure maps: every map for every tier is English, solvable, and leads to a reachable spot; daily maps are stable', async () => {
  L.setRegion('isle');
  try {
    const ok = (x, z) => L.REGIONS.isle.walkable(x, z, 0.8);
    for (const tier of [1, 2, 3]) for (let k = 0; k < 80; k++) {
      let seed = tier * 1000 + k; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), m = TRS.makeMap(rnd, tier, ISLE_MARKS, ok);
      assert.ok(m, `tier ${tier} map ${k}`); assert.ok(ok(m.goal.x, m.goal.z)); assert.ok(findPath(L.SPAWN.x, L.SPAWN.z, m.goal.x, m.goal.z), `goal ${m.goal.x},${m.goal.z} reachable`);
      assert.ok(m.lines.length >= 2 && m.lines.every((l) => /^[A-Za-z]/.test(l) && !/[àáảãạăâđêôơư]/i.test(l)), m.lines.join(' ')); assert.equal(m.vi.length, m.lines.length);
      assert.ok(TRS.isGoal(m, m.goal.x, m.goal.z) && !TRS.isGoal(m, m.goal.x + 5, m.goal.z)); assert.ok(m.lines.join(' ').endsWith('Dig there!') || m.kind === 'between' || m.kind === 'near');
      if (m.moves) { let x = ISLE_MARKS[m.start].x, z = ISLE_MARKS[m.start].z; for (const mv of m.moves) { x += TRS.DIRS[mv.dir].d[0] * mv.n; z += TRS.DIRS[mv.dir].d[1] * mv.n; assert.ok(m.lines[1].includes(`${TRS.NUM[mv.n]} step`) && m.lines[1].includes(mv.dir)); } assert.ok(Math.hypot(x - m.goal.x, z - m.goal.z) < 1e-6, 'the written steps lead to the goal'); }
    }
    const p = { id: 'k1', stats: { level: 5 } }, m1 = TRS.current(p, 100, 1, ISLE_MARKS, ok), m2 = TRS.current(p, 100, 1, ISLE_MARKS, ok); assert.ok(m1 && m1 === m2, 'same map until it is solved');
    const p2 = { id: 'k1' }; assert.deepEqual(TRS.current(p2, 100, 1, ISLE_MARKS, ok).goal, m1.goal, 'a reload gives the same map');
    TRS.solved(p); const m3 = TRS.current(p, 100, 1, ISLE_MARKS, ok); assert.ok(m3 && m3 !== m1); TRS.solved(p); assert.equal(TRS.current(p, 100, 1, ISLE_MARKS, ok), null, 'two a day'); assert.ok(TRS.current(p, 101, 1, ISLE_MARKS, ok), 'a new day, a new map'); assert.equal(p.treasure.total, 2);
    assert.match(TRS.warmth(2).en, /hot/i); assert.match(TRS.warmth(30).en, /cold/i); assert.deepEqual(TRS.reward(2), { gold: 60, exp: 150 });
  } finally { L.setRegion('forest'); }
});

test('(05/12, lượt 98) grades 7 and 9: twenty grammar sentences in every unit, none twice, the right answer spread over the three places', async () => {
  const { GRAMMAR_79, NOTES_79 } = await import('../src/core/grammar_79.js');
  const ids = [7, 9].flatMap((g) => Array.from({ length: 12 }, (_, k) => `g${g}_u${String(k + 1).padStart(2, '0')}`));
  assert.deepEqual(Object.keys(GRAMMAR_79).sort(), ids.sort()); assert.deepEqual(Object.keys(NOTES_79).sort(), ids.sort());
  for (const id of ids) {
    const list = GRAMMAR[id], mine = GRAMMAR_79[id]; assert.equal(list.length, 20, id); assert.equal(mine.length, /u0[12]$/.test(id) ? 10 : 20, id);
    assert.equal(new Set(list.map((g) => g.q)).size, 20, id + ': no sentence twice'); assert.equal(new Set(list.map((g) => g.q.replace('___', g.options[g.a]))).size, 20, id + ': no finished sentence twice');
    for (const g of mine) { assert.equal(g.options.length, 3, g.q); assert.ok(/[.?!]$/.test(g.q), g.q); assert.ok(g.why.length >= 4 && g.why.length <= 140, g.why); }
    const spread = [0, 1, 2].map((k) => mine.filter((g) => g.a === k).length); assert.ok(Math.min(...spread) >= Math.floor(mine.length / 3) - 1, id + ': the right answer is not always in the same place ' + spread);
  }
  for (const g of [7, 9]) { const EX = await import('../src/core/exam.js'); for (let u = 2; u <= 12; u++) { const paper = EX.buildExam({ cards: Array.from({ length: 20 }, (_, i) => ({ id: 'w' + i, word: 'word' + i, vi: 'nghia' + i })), grammar: grammarFor(g, u, 20) }); assert.equal(paper.questions.filter((q) => q.kind === 'sentence').length, 3, `grade ${g} Unit ${u}: the map exam has its sentence questions`); } }
});
test('map exams ask the map just finished: level 10 is Unit 2 (the sea), level 20 is Unit 3 (the forest)', async () => {
  const EX = await import('../src/core/exam.js'); assert.deepEqual(EX.EXAM_UNIT, { 10: 2, 20: 3, 25: 4, 30: 5, 35: 6, 45: 7, 50: 8, 55: 9, 60: 10, 65: 11, 70: 12 });
  for (const g of EX.EXAM_GATES) assert.ok(EX.EXAM_UNIT[g], 'every exam gate has a unit');
  for (const grade of [6, 7, 8, 9]) assert.ok(grammarFor(grade, EX.EXAM_UNIT[10], 10).length >= 6, `grade ${grade}: the level-10 exam (Unit 2) has grammar`);      // Unit 3 grammar is not written yet: its exam falls back to words
});

// ---------------------------------------------------------------- creator starters + Mia's tailor shop (19/11)
test('wardrobe: creator starters are free and worn, Mia sells pieces for gold, jewellery has metal and gem colours', () => {
  const p = S.newProfile('Mi', 6);
  WR.starterLook(p, [['hairstyle', 'braids'], ['haircolor', 'black'], ['top', 'yellow'], ['skirt', 'blue']]);
  assert.deepEqual(p.wardrobe.worn, { style: 'hairstyle:braids', haircolor: 'haircolor:black', top: 'top:yellow', bottom: 'skirt:blue', body: null });
  assert.equal(p.wardrobe.owned.length, 4); assert.equal(p.stats.gold, 0, 'starters cost nothing');
  WR.starterLook(p, [['hairstyle', 'long'], ['haircolor', 'black'], ['dress', 'pink']]);
  assert.equal(p.wardrobe.worn.top, null); assert.equal(p.wardrobe.worn.body, 'dress:pink');
  assert.equal(WR.priceOf('necklace:gold'), 300, 'gold doubles the price'); assert.equal(WR.priceOf('necklace:pink'), 150); assert.equal(WR.priceOf('bad:id'), 0);
  assert.deepEqual(WR.buyPiece(p, 'tiara:silver'), { ok: false, why: 'gold', cost: 330 });
  p.stats.gold = 400; const r = WR.buyPiece(p, 'tiara:silver');
  assert.equal(r.ok, true); assert.equal(p.stats.gold, 70); assert.equal(p.wardrobe.worn.head, 'tiara:silver', 'bought pieces are put on');
  assert.equal(WR.buyPiece(p, 'tiara:silver').why, 'owned'); assert.equal(p.stats.gold, 70, 'owned pieces are free again');
  assert.equal(WR.itemName('earrings:blue'), 'blue earrings'); assert.ok(WR.parse('hairclip:gold') && !WR.parse('hairclip:brown'));
});

// ---------------------------------------------------------------- the backbone story (19/11)
import * as SAGA from '../src/core/saga.js';
test('saga: badge and exams give ranks with bonuses, bosses give compass pieces', () => {
  const p = S.newProfile('An', 6);
  assert.equal(SAGA.rankOf(p), 0);
  const atk0 = playerAtk(p), hp0 = S.maxHp(p);
  p.flags.badge1 = true; assert.equal(SAGA.rankOf(p), 1); assert.equal(playerAtk(p), atk0, "apprentice: no bonus yet");
  p.flags.boss1 = true; assert.deepEqual(SAGA.pieces(p), [1], 'the Slime King holds the first piece');
  p.flags.map2 = true; assert.equal(SAGA.rankOf(p), 2); assert.equal(playerAtk(p), atk0 + 4); assert.equal(S.maxHp(p), hp0 + 30);
  p.flags.boss4 = true; p.gates = { 10: true }; assert.equal(SAGA.rankOf(p), 3); assert.deepEqual(SAGA.pieces(p), [1, 2]);
  p.flags.boss2 = true; p.gates[20] = true; assert.equal(SAGA.rankOf(p), 4); assert.deepEqual(SAGA.pieces(p), [1, 2, 3]);
  assert.equal(SAGA.LANDS.length, 12); assert.ok(SAGA.LANDS.every((l) => l.piece), '(26/11) every land has a guard with a piece'); { const all = { flags: { badge1: true, map2: true }, gates: {} }; for (const g of [10, 20, 25, 30, 35, 45, 50, 55, 60, 65, 70]) all.gates[g] = true; assert.equal(SAGA.rankOf(all), 13); assert.ok(SAGA.RANKS[13], 'the last rank has a name'); }
  assert.ok(SAGA.nextGoal(p).length > 10);
});

// ---------------------------------------------------------------- magic skills (20/11)
import * as SK from '../src/core/skills.js';
test('skills (21/11): one element, a point per level from level 1, passives + melee/single/aoe, element change, mana', () => {
  const p = S.newProfile('An', 6); p.stats.level = 13; p.stats.gold = 500;
  assert.equal(SK.earned(p), 13); assert.equal(SK.free(p), 13); assert.equal(SK.elOf(p), '');
  assert.equal(SK.EL_IDS.length, 4); for (const el of SK.EL_IDS) assert.equal(SK.TREE[el].filter((n) => n.kind === 'inner').length, 3);
  for (const el of SK.EL_IDS) assert.deepEqual(SK.spellsOf(el).map((n) => n.type), ['melee', 'single', 'aoe', 'ultimate']);
  assert.equal(SK.blocked(p, 'fire_core'), 'chọn hệ trước');
  assert.ok(SK.chooseEl(p, 'fire').ok); assert.equal(SK.elOf(p), 'fire'); assert.equal(SK.blocked(p, 'ice_core'), 'khác hệ', 'only the chosen element');
  const atk0 = playerAtk(p);
  assert.ok(SK.learn(p, 'fire_core')); assert.equal(playerAtk(p), atk0 + 2, 'Fire Heart adds attack');
  assert.ok(SK.learn(p, 'flame_slash')); assert.deepEqual(SK.magic(p).bar, ['flame_slash', null, null, null], 'a new spell goes to the hotbar');
  assert.equal(SK.blocked(p, 'meteor'), 'cần 4 điểm hệ Lửa'); for (let i = 0; i < 2; i++) SK.learn(p, 'fire_core');
  assert.ok(SK.learn(p, 'meteor'), 'the area spell opens after 4 fire points and level 6');
  for (let i = 0; i < 7; i++) SK.learn(p, 'fire_core'); assert.equal(SK.blocked(p, 'fire_core'), 'đã tối đa');
  assert.ok(SK.assign(p, 3, 'flame_slash')); assert.deepEqual(SK.magic(p).bar, [null, 'meteor', null, 'flame_slash'], 'a spell moves between slots');
  assert.ok(!SK.assign(p, 0, 'fire_core'), 'only spells go on the bar');
  // the ring
  assert.equal(SK.elementFactor('fire', 'ice'), 1.5); assert.equal(SK.elementFactor('ice', 'fire'), 0.7); assert.equal(SK.elementFactor('fire', 'thunder'), 1);
  assert.equal(SK.elementFactor('', 'fire'), 1);
  for (const el of SK.EL_IDS) { assert.equal(SK.FEEDS[SK.BEATS[el]], el, 'the beaten element feeds its beater'); assert.ok(SK.comboOf(SK.BEATS[el], el)); }
  assert.equal(SK.comboOf('ice', 'fire').en, 'Steam Burst'); assert.equal(SK.comboOf('fire', 'ice'), null);
  // mana: a level-10 bar holds well over 10 spells and comes back three times as fast out of a fight
  const p10 = S.newProfile('B', 8); p10.stats.level = 10; const max = SK.powers(p10).mpMax; assert.ok(max / SK.spellCost('fireball') >= 15, 'about 16 single spells per bar');
  SK.spend(p10, 60); const a = SK.regen(p10, 1); SK.spend(p10, a - (max - 60)); SK.magic(p10).mp = max - 60; const b = SK.regen(p10, 1, true); assert.ok(b - (max - 60) > 2.5 * (a - (max - 60)));
  assert.ok(SK.spellDamage(p, 'meteor', 100) > 0 && SK.spellDamage(p, 'fireball', 100) > SK.spellDamage(p, 'meteor', 100) * 0.9, 'the single spell hits one monster hard, the area spell many');
  assert.equal(SK.mpOf(p), SK.powers(p).mpMax); assert.ok(SK.spend(p, 40)); assert.ok(!SK.spend(p, 10000)); SK.regen(p, 1000); assert.equal(SK.mpOf(p), SK.powers(p).mpMax);
  p.stats.gold = 2000; p.stats.level = 8; assert.ok(buy(p, 'ember_staff').ok); assert.equal(p.gear.el, 'fire'); assert.equal(p.gear.far, 0.25);
  const before = SK.spellDamage({ ...p, gear: {} }, 'fireball', 100); assert.ok(SK.spellDamage(p, 'fireball', 100) > before, 'a fire staff makes fire spells stronger');
  assert.ok(buy(p, 'ice_amulet').ok); assert.equal(SK.powers(p).resist.fire, 0.15, 'the ice amulet resists FIRE, the element that beats ice (24/11)'); assert.ok(hurt(40, p, 'fire') < hurt(40, { ...p, gear: { ...p.gear, resist: {} } }, 'fire'), 'resistance lowers the hit of that element');
  for (const k of Object.keys(MONSTERS)) assert.ok(SK.ELEMENTS[MONSTERS[k].el], k + ' has an element');
  p.stats.gold = 3000; const r = SK.reset(p); assert.ok(r.ok && r.cost === SK.resetCost({ ...p, stats: { ...p.stats } }) && SK.spent(p) === 0 && SK.elOf(p) === 'fire', 'a reset keeps the element (it costs gold now, 24/11)'); assert.ok(SK.resetCost(p) >= 150);
  // changing element: every point comes back and every change costs gold (24/11)
  SK.learn(p, 'fire_core'); p.stats.gold = 5000; assert.ok(SK.changeCost(p) >= 400); assert.ok(SK.chooseEl(p, 'ice').ok); assert.equal(SK.spent(p), 0); assert.equal(SK.elOf(p), 'ice');
  assert.ok(SK.changeCost(p) >= 400); p.stats.gold = 0; assert.equal(SK.chooseEl(p, 'wind').why, 'gold');
  // an old save with points in two elements keeps the bigger one
  const old = S.newProfile('C', 6); old.stats.level = 20; old.magic = { ranks: { fire_core: 3, ice_core: 5, ice_spear: 1 }, bar: ['ice_spear', 'fireball', null, null], mp: null };
  assert.equal(SK.elOf(old), 'ice'); assert.deepEqual(SK.magic(old).ranks, { ice_core: 5, ice_spear: 1 }); assert.deepEqual(SK.magic(old).bar, ['ice_spear', null, null, null]);
});

import { consumables, setQuick, quick, useItem, useQuick, lootRoll, giveLoot, MONSTERS as MON2, ITEMS as ITM2 } from '../src/core/rules.js';
import * as SK2 from '../src/core/skills.js';
test('potions: buying stacks them, Q ignores them, health and mana potions refill up to the cap, quick slots 5-8 use them', () => {
  const p = S.newProfile('An', 6); p.stats.level = 10; p.stats.gold = 500; const hpMax = S.maxHp(p);
  assert.ok(buy(p, 'hp_s').ok && buy(p, 'hp_s').ok && buy(p, 'mp_s').ok);
  assert.deepEqual(consumables(p).map((c) => [c.id, c.n]), [['hp_s', 2], ['mp_s', 1]]);
  p.stats.hp = 10; assert.equal(eat(p, hpMax), 0, 'Q never drinks a potion');
  assert.ok(setQuick(p, 0, 'hp_s') && setQuick(p, 1, 'mp_s')); assert.ok(setQuick(p, 2, 'hp_s')); assert.deepEqual(quick(p), ['', 'mp_s', 'hp_s', '']);
  const r = useQuick(p, 2, hpMax); assert.ok(r.ok && r.heal === 40 && p.stats.hp === 50 && consumables(p)[0].n === 1);
  p.stats.hp = hpMax; assert.equal(useItem(p, 'hp_s', hpMax).why, 'full'); assert.equal(consumables(p)[0].n, 1, 'nothing is spent at full health');
  SK2.spend(p, 80); const m = useQuick(p, 1, hpMax); assert.ok(m.ok && m.mana === 60 && SK2.mpOf(p) === SK2.powers(p).mpMax - 20);
  assert.equal(useItem(p, 'mp_s', hpMax).why, 'empty');
  assert.equal(setQuick(p, 0, 'iron_sword'), false, 'gear cannot be put in a quick slot');
});
test('loot: only elites and bosses drop, rarely, only unowned rare gear near the hero level, never sold in shops', () => {
  const p = S.newProfile('An', 6); p.stats.level = 12;
  assert.equal(lootRoll(p, { id: 'slime', hp: 30 }, false, () => 0), null, 'plain monsters drop nothing');
  assert.ok(MON2.golem.elite && !MON2.slime.elite);
  const id = lootRoll(p, { id: 'golem' }, false, () => 0.01); assert.ok(id && ITM2[id].rare && ITM2[id].level <= 15);
  assert.equal(lootRoll(p, { id: 'golem' }, false, () => 0.5), null, 'a 5% chance');
  assert.ok(lootRoll(p, { id: 'king', flag: 'boss1', hp: 600 }, true, () => 0.2), 'first boss defeat: 25%');
  assert.equal(lootRoll(p, { id: 'king', flag: 'boss1', hp: 600 }, false, () => 0.2), null, 'after that only 12%');
  assert.ok(giveLoot(p, id) && p.inv.owned.includes(id) && !giveLoot(p, id));
  for (const [k, it] of Object.entries(ITM2)) if (it.rare) assert.ok(!it.seller, k + ' is not sold');
});

import { house as HOUSE, UPGRADES as UPG, upgradeState, buyUpgrade, floorPlan, gardenOf, GROUPS } from '../src/core/house.js';
test('house upgrades: start with one floor, buy in order, level and gold are checked, furniture rooms move up', () => {
  const p = S.newProfile('An', 6); p.stats.level = 25; p.stats.gold = 20000; const g0 = p.stats.gold;
  assert.deepEqual(HOUSE(p), { floors: 1, villa: false, garden: 0 });
  assert.ok(UPG.find((u) => u.id === 'floor2').cost >= 1500 && UPG.find((u) => u.id === 'villa').cost >= 5000, '(21/11) upgrades cost more');
  assert.equal(upgradeState(p, 'floor3').why, 'need', 'the third floor needs the second first');
  assert.equal(upgradeState(p, 'villa').why, 'need');
  assert.ok(buyUpgrade(p, 'floor2').ok && HOUSE(p).floors === 2 && p.stats.gold === g0 - UPG.find((u) => u.id === 'floor2').cost);
  assert.equal(buyUpgrade(p, 'floor2').why, 'have'); assert.ok(buyUpgrade(p, 'floor3').ok && buyUpgrade(p, 'villa').ok && HOUSE(p).villa);
  assert.ok(buyUpgrade(p, 'garden1').ok && buyUpgrade(p, 'garden2').ok); assert.equal(buyUpgrade(p, 'garden2').why, 'have');
  const q = S.newProfile('Bo', 6); q.stats.level = 1; q.stats.gold = 5000; assert.equal(upgradeState(q, 'floor2').why, 'level'); q.stats.level = 8; q.stats.gold = 10; assert.equal(upgradeState(q, 'floor2').why, 'gold');
  assert.equal(floorPlan({ floors: 1 }).length, 1); assert.deepEqual(floorPlan({ floors: 2 })[1], ['', 'bedroom', '', '']); assert.equal(floorPlan({ floors: 3 }).length, 3);
  const all = Object.values(GROUPS).flat(); for (const id of all) assert.ok(ITEMS[id] && ITEMS[id].slot === 'home', id); assert.deepEqual(gardenOf({ garden: 0 }), { veg: 4, flowers: 4, trees: 0, pond: false, arch: false }); assert.equal(gardenOf({ garden: 2 }).pond, true);
});

import { lootCloth, CLOTH_LOOT } from '../src/core/rules.js';
import * as WR2 from '../src/core/wardrobe.js';
import * as L2 from '../src/core/layout.js';
test('cloth loot: only elites and bosses, low chance, always something the wardrobe accepts', () => {
  const p = S.newProfile('An', 6);
  assert.equal(lootCloth(p, { id: 'slime', hp: 30 }, false, () => 0), null);
  assert.ok(lootCloth(p, { id: 'golem' }, false, () => 0.01)); assert.equal(lootCloth(p, { id: 'golem' }, false, () => 0.5), null);
  assert.ok(lootCloth(p, { id: 'king', flag: 'boss1', hp: 600 }, true, () => 0.3)); assert.equal(lootCloth(p, { id: 'king', flag: 'boss1', hp: 600 }, false, () => 0.3), null);
  for (const c of CLOTH_LOOT) assert.ok(WR2.unlock(S.newProfile('Z', 6), c.kind, c.color), c.kind);
  assert.equal(lootCloth(p, { id: 'orc' }, false, () => 0, () => true), null, 'nothing left to win');
});
test('village (24/11): no pond any more; Ben\'s jar market stands by the campfire on walkable ground; Lily\'s stall is gone', async () => {
  L2.setRegion('village');
  try {
    const { BEN_MARKET, STALLS, SOUTH } = await import('../src/core/regions/village.js');
    assert.equal(L2.REGIONS.village.PONDS.length, 0, 'no ponds'); assert.ok(L2.walkable(-3, 52, 0.4), 'the old pond spot is dry land'); assert.ok(!('healer' in STALLS), "Lily's stall is gone");
    for (const [x, z] of [...BEN_MARKET.jars, BEN_MARKET.spot]) assert.ok(L2.walkable(x, z, 0.4), `${x},${z} is walkable (Ben himself stands behind his counter)`);
    assert.ok(Math.hypot(BEN_MARKET.stall[0] - SOUTH.fire[0], BEN_MARKET.stall[1] - SOUTH.fire[1]) < 10, 'the jars are by the campfire');
    assert.ok(L2.walkable(SOUTH.fire[0] + 4, SOUTH.fire[1] - 2, 0.3), 'the camp is reachable');
  } finally { L2.setRegion('village'); }
});

// ---------------------------------------------------------------- 21/11: playtest 5
import { SAFE, inSafe, CHASE, RESPAWN, SPAWNS as SP21 } from '../src/core/rules.js';
import { dotsAlong, simplify } from '../src/core/nav.js';
import { GOODS, addGood, sellable, sellGoods } from '../src/core/goods.js';
import * as FARM from '../src/core/farm.js';
import { freeAt, stairY, stairX, STAIR, FLOOR_H as FH, paintOf, setPlace, placeOf, house as HOUSE2 } from '../src/core/house.js';
import * as PET2 from '../src/core/pet.js';
import { KINDS as WK, baseOf, patOf, parse as wparse, priceOf as wprice } from '../src/core/wardrobe.js';
test('safe places: no monster lives in one; the orchard, the mini games and the shops are safe; chase is slower, respawn later', () => {
  for (const [kind, x, z] of SP21) assert.ok(!inSafe('village', x, z, 1), `${kind} at ${x},${z} spawns outside the safe places`);
  for (const [x, z] of [[49.2, 11], [45.2, 0], [54.2, 18], [-25, -76], [-62, -60], [-61, 68], [-82, 32], [0, 0], [-50, -5]]) assert.ok(inSafe('village', x, z), `${x},${z} is safe`);
  assert.ok(inSafe('harbor', -12, 2) && !inSafe('harbor', 12, 45));
  assert.ok(CHASE < 0.8 && RESPAWN.normal >= 15 && RESPAWN.elite > RESPAWN.normal);
});
test('quest trail: dots every metre or so along the path, the zigzag of the grid removed', () => {
  const path = [{ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 2, z: 0 }, { x: 3, z: 0 }, { x: 3, z: 1 }, { x: 3, z: 2 }];
  assert.equal(simplify(path).length, 3);
  const d = dotsAlong(path, 1, 0.5); assert.ok(d.length === 5 && Math.abs(d[0].x - 0.5) < 1e-9 && Math.abs(d[4].z - 1.5) < 1e-9);
});
test('goods: apples, vegetables, eggs, pigs and fish go into the bag and sell at the shop', () => {
  const p = S.newProfile('An', 6); p.stats.gold = 0;
  addGood(p, 'apple', 5); addGood(p, 'gold_apple', 2); addGood(p, 'nope', 3); p.fish = { carp: 2, sardine: 1, boot: 1 };
  const list = sellable(p); assert.deepEqual(list.map((x) => x.id).sort(), ['apple', 'boot', 'carp', 'gold_apple', 'sardine']);
  assert.equal(sellGoods(p, 'apple').gold, 5 * GOODS.apple.price); assert.equal(p.goods.apple, undefined);
  const r = sellGoods(p); assert.ok(r.n === 6 && p.stats.gold === 5 + r.gold && !sellable(p).length);
});
test('farm: plant, wait, harvest; hens lay eggs; a piglet fed four times grows and sells', () => {
  const p = S.newProfile('An', 6); p.stats.gold = 500; const t0 = 1e12, min = 60000;
  assert.equal(FARM.bedCount(p), 4); assert.ok(FARM.plant(p, 0, 'carrot', t0).ok && p.stats.gold === 498); assert.equal(FARM.plant(p, 0, 'corn', t0).why, 'busy'); assert.equal(FARM.plant(p, 5, 'corn', t0).why, 'none');
  assert.equal(FARM.stageOf(FARM.farm(p).beds[0], t0 + min), 2); assert.equal(FARM.harvest(p, 0, t0 + min).why, 'young');
  const h = FARM.harvest(p, 0, t0 + 3 * min); assert.ok(h.ok && p.goods.carrot === 3 && !FARM.farm(p).beds[0]);
  assert.equal(FARM.eggsReady(p, t0), 0, 'no coop, no eggs'); HOUSE2(p).coop = true; FARM.eggsReady(p, t0); assert.equal(FARM.eggsReady(p, t0 + 9 * min), 3); assert.equal(FARM.collectEggs(p, t0 + 9 * min), 3); assert.equal(p.goods.egg, 3);
  assert.equal(FARM.eggsReady(p, t0 + 999 * min), FARM.EGG_MAX);
  assert.equal(FARM.buyPiglet(p, t0).why, 'pen'); HOUSE2(p).pen = true; assert.ok(FARM.buyPiglet(p, t0).ok);
  let t = t0; for (let i = 0; i < 4; i++) { t += FARM.FEED_GAP * min; assert.ok(FARM.feedPig(p, t).ok); }
  assert.equal(p.goods.carrot, 0, 'the pig ate the carrots first, then gold'); assert.ok(!FARM.pigGrown(FARM.farm(p).pig, t0 + 5 * min));
  assert.ok(FARM.pigGrown(FARM.farm(p).pig, t0 + 30 * min) && FARM.takePig(p, t0 + 30 * min) && p.goods.pig === 1);
});
test('house walking: walls, the doorway, the stairs between floors, colours and saved furniture places', () => {
  const h = { floors: 2 };
  assert.ok(freeAt(h, 0, -4, 3) && freeAt(h, 0, 0, 0.5) && !freeAt(h, 0, 0, 3), 'the middle wall has a doorway');
  assert.ok(freeAt(h, 0, -10, 10) && freeAt(h, 0, 15, -11), '25/11: twice as big (32 x 24 m)'); assert.ok(freeAt({ floors: 2, villa: true }, 0, -17, 14) && !freeAt(h, 0, -20, 0), 'the villa is bigger still');
  assert.ok(freeAt(h, 0, -1, 0) && freeAt(h, 0, -4, 0), '24/11: no low wall across the middle any more');
  assert.ok(!freeAt(h, 0, stairX(0), 0), 'the stair block'); assert.ok(STAIR.half * 2 >= 3 && FH / (STAIR.z0 - STAIR.z1) < 0.65, '25/11: wide, gentle stairs'); assert.ok(!freeAt(h, 1, stairX(0), 0), 'the stairwell above it'); assert.ok(freeAt(h, 1, stairX(0), STAIR.z1 - 1.2), 'the landing at the top');
  assert.equal(stairY(0, STAIR.z0), 0); assert.equal(stairY(0, STAIR.z1), FH); assert.ok(Math.abs(stairY(1, (STAIR.z0 + STAIR.z1) / 2) - 1.5 * FH) < 1e-9);
  assert.deepEqual(paintOf({}), { wall: 'cream', floor: 'oak' }); assert.deepEqual(paintOf({ paint: { wall: 'mint', floor: 'bad' } }), { wall: 'mint', floor: 'oak' });
  const hh = {}; setPlace(hh, 'sofa', { f: 1, x: 2.123, z: -1, ry: Math.PI / 2 }); assert.deepEqual(placeOf(hh, 'sofa'), { f: 1, x: 2.12, z: -1, ry: 1.571 }); assert.equal(placeOf(hh, 'bed'), null);
});
test('pets: buy puppies and kittens in the village shop, keep several, take one along', () => {
  const p = S.newProfile('An', 6); p.stats.gold = 300;
  assert.equal(PET2.buyPet(p, 'gull').why, 'none', 'sea pets are adopted, not sold');
  assert.ok(PET2.buyPet(p, 'puppy').ok && p.pet.kind === 'puppy' && p.stats.gold === 180); assert.equal(PET2.buyPet(p, 'puppy').why, 'have');
  assert.ok(PET2.buyPet(p, 'kitten').ok && p.pet.kind === 'kitten' && p.pets.puppy); assert.equal(PET2.buyPet(p, 'bunny').why, 'gold');
  assert.deepEqual(PET2.owned(p).sort(), ['kitten', 'puppy']); assert.ok(PET2.switchPet(p, 'puppy') && p.pet.kind === 'puppy' && p.pets.kitten && !p.pets.puppy);
});
test('fashion: printed tops, skirts and dresses wear as their base shape; four new kinds of shoes; English names', () => {
  for (const [k, v] of Object.entries(WK)) if (v.base) { assert.ok(WK[v.base], `${k} has a base`); assert.ok(patOf(k)); assert.equal(WK[v.base].slot === 'top' || WK[v.base].slot === 'bottom' || WK[v.base].slot === 'body', true); }
  assert.equal(baseOf('tee_stripe'), 'top'); assert.equal(baseOf('hoodie'), 'hoodie'); assert.ok(wparse('tee_dots:red') && wprice('tee_dye:blue') > 0);
  for (const k of ['hightops', 'boots', 'sandals', 'flats']) assert.equal(WK[k].slot, 'feet'); assert.ok(!/[ăâđêôơưáàảãạ]/i.test(WK.aodai.en), 'the áo dài has an English name');
});

test('skills (24/11): an ultimate per element, guards resist the element that beats yours, dearer change and reset, the ring works against the hero', async () => {
  const { hurt } = await import('../src/core/rules.js');
  for (const el of SK.EL_IDS) { const u = SK.spellsOf(el)[3]; assert.equal(u.range, 'ult'); assert.ok(u.cost >= 60 && u.cool >= 30 && u.needLevel >= 12, el); }
  const p = S.newProfile('An', 6); p.stats.level = 12; p.stats.gold = 5000; SK.chooseEl(p, 'fire');
  assert.equal(SK.blocked(p, 'inferno'), 'cần 10 điểm hệ Lửa'); for (let i = 0; i < 10; i++) SK.learn(p, 'fire_core'); p.stats.level = 13; assert.equal(SK.blocked(p, 'inferno'), '', 'ultimate opens at level 12 with 10 fire points');
  assert.ok(SK.learn(p, 'inferno')); assert.ok(SK.magic(p).bar.includes('inferno'));
  // Fire Guard resists WIND (the element that beats fire), not fire
  const q = S.newProfile('B', 6); q.stats.level = 10; SK.chooseEl(q, 'fire'); for (let i = 0; i < 5; i++) SK.learn(q, 'fire_guard');
  assert.ok(SK.powers(q).resist.wind > 0.19 && SK.powers(q).resist.wind < 0.21); assert.equal(SK.powers(q).resist.fire, 0);
  assert.equal(SK.NODES.fire_guard.vi, 'Kháng Gió');
  // the ring against the hero: wind beats fire (x1.25 for a fire hero), fire beats ice (x0.8 when a fire hero is hit by ice)
  const r = S.newProfile('C', 6); r.stats.level = 10; SK.chooseEl(r, 'fire');
  assert.equal(SK.incomingFactor(r, 'wind'), 1.25); assert.equal(SK.incomingFactor(r, 'ice'), 0.8); assert.equal(SK.incomingFactor(r, 'thunder'), 1); assert.equal(SK.incomingFactor(r, ''), 1);
  assert.ok(hurt(40, r, 'wind') > hurt(40, r, 'thunder') && hurt(40, r, 'thunder') > hurt(40, r, 'ice'));
  // gear: the flame mail (fire) resists wind
  r.stats.gold = 9000; r.stats.level = 26; assert.ok(buy(r, 'flame_mail').ok); assert.ok(r.gear.resist.wind >= 0.3 && !r.gear.resist.fire);
  // prices: only the first choice is free, a change costs 400 + 80 per level, a reset is free up to level 3 then 150 + 30 per level
  const t = S.newProfile('D', 6); t.stats.level = 10; t.stats.gold = 2000; assert.equal(SK.changeCost(t), 0); SK.chooseEl(t, 'ice'); assert.equal(SK.changeCost(t), 1200);
  assert.ok(SK.chooseEl(t, 'wind').ok && t.stats.gold === 800 && SK.changeCost(t) === 1200, 'every change pays');
  assert.equal(SK.resetCost(t), 450); t.stats.level = 3; assert.equal(SK.resetCost(t), 0);
});

test('voice (24/11): a reading counts when what the recogniser heard is close enough to the word', async () => {
  const V = await import('../src/ui/voice.js');
  assert.equal(V.clean('  Hello, World! '), 'hello world'); assert.equal(V.distance('cat', 'cut'), 1); assert.equal(V.similarity('apple', 'apple'), 1);
  assert.ok(V.heardOk(['apple'], 'apple').ok); assert.ok(V.heardOk(['an apple', 'apple'], 'Apple').ok, 'any alternative may match');
  assert.ok(V.heardOk(['aple'], 'apple').ok, 'a small slip is allowed on a longer word'); assert.ok(!V.heardOk(['table'], 'apple').ok);
  assert.ok(V.heardOk(['ten'], 'ten').ok && !V.heardOk(['tan'], 'ten').ok, 'short words must be exact');
  assert.ok(V.heardOk(['the old man'], 'old man').ok, 'a phrase: every word heard');assert.ok(!V.heardOk([], 'apple').ok);
  assert.ok(V.heardOk(['good morning'], 'good morning').ok && !V.heardOk(['good evening'], 'good morning').ok);
  assert.equal(V.available(), false, 'node has no speech recognition: the old reward flow stays');
});

test('day and night (24/11): noon is bright, midnight is dark, dusk is warm, the lamps are on in the dark', async () => {
  const D = await import('../src/core/daynight.js');
  const noon = D.phaseOf(12), mid = D.phaseOf(0), dawn = D.phaseOf(6.2), dusk = D.phaseOf(17.9), late = D.phaseOf(21);
  assert.ok(noon.day > 0.99 && noon.night < 0.01 && noon.lamps < 0.01 && noon.sun[1] > 0.9, 'noon');
  assert.ok(mid.day < 0.01 && mid.lamps > 0.99, 'midnight is dark with the lamps on'); assert.ok(late.day < 0.01 && late.lamps > 0.9, '21:00 is night');
  assert.ok(dawn.warm > 0.5 && dusk.warm > 0.5 && noon.warm < 0.1, 'the sun is warm when low'); assert.ok(dusk.day > 0.2 && dusk.day < 0.9, 'dusk is in between');
  for (const h of [0, 3, 6, 9, 12, 15, 18, 21, 23.9]) { const p = D.phaseOf(h); assert.ok(Math.abs(Math.hypot(...p.sun) - 1) < 1e-9 && Math.abs(Math.hypot(...p.moon) - 1) < 1e-9 && p.sun[1] > 0 && p.moon[1] > 0, 'unit vectors above the horizon'); }
  assert.equal(D.clockHour(13.5), 13.5); assert.ok(D.clockHour() >= 0 && D.clockHour() < 24); assert.equal(D.phaseOf(25).hour, 1);
});

test('house paint (24/11): the starting colours are free, other colours are paid once, owned colours switch for nothing', async () => {
  const H = await import('../src/core/house.js');
  const p = { stats: { gold: 100, level: 5 } };
  assert.equal(H.paintCost('wall', 'cream'), 0); assert.ok(H.paintCost('wall', 'pink') >= 260 && H.paintCost('floor', 'oak') === 0 && H.paintCost('floor', 'marble') > H.paintCost('floor', 'grey'));
  assert.equal(H.buyPaint(p, 'wall', 'pink').why, 'gold'); assert.equal(p.stats.gold, 100, 'a failed purchase costs nothing');
  p.stats.gold = 2000; const c = H.paintCost('wall', 'pink'); assert.ok(H.buyPaint(p, 'wall', 'pink').ok); assert.equal(p.stats.gold, 2000 - c); assert.equal(H.paintOf(p.house).wall, 'pink');
  assert.ok(H.buyPaint(p, 'wall', 'cream').ok && p.stats.gold === 2000 - c, 'the free colour costs nothing'); assert.ok(H.buyPaint(p, 'wall', 'pink').ok && p.stats.gold === 2000 - c, 'a paid colour switches back for free');
  assert.equal(H.buyPaint(p, 'wall', 'nope').why, 'none'); assert.equal(H.buyPaint(p, 'roof', 'pink').why, 'none');
  const old = { stats: { gold: 5 }, house: { floors: 1, paint: { wall: 'mint' } } }; assert.ok(H.ownsPaint(old.house, 'wall', 'mint'), 'a colour the house already wears stays free');
});
test('homes (24/11): four lots with bigger plots that do not touch each other, the furniture shop or the lane; every bed lies inside its plot', async () => {
  const V = await import('../src/core/regions/village.js'), H = await import('../src/core/house.js'), HG = H, L2 = (await import('../src/core/layout.js')).REGIONS.village;
  assert.equal(V.HOMES.length, 4);
  const box = (h) => ({ x0: h.x + HG.PLOT.x0, x1: h.x + HG.PLOT.x1, z0: h.z - HG.PLOT.z, z1: h.z + HG.PLOT.z });
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = box(V.HOMES[i]), b = box(V.HOMES[j]); assert.ok(a.z1 <= b.z0 || b.z1 <= a.z0, `plots ${i} and ${j} overlap`); }
  const F = V.FURNITURE; for (const h of V.HOMES) { const b = box(h); assert.ok(F.x - 4.6 > b.x1 || F.z + 4.6 < b.z0 || F.z - 4.6 > b.z1, 'the furniture shop stands outside the plots'); assert.ok(L2.walkable(h.door[0] + 1.5, h.z, 0.4), `the front door of ${h.z} can be reached`); assert.ok(L2.walkable(-40, h.z, 0.4), 'the lane passes the gate'); }
  assert.ok(L2.walkable(F.door[0] + 0.9, F.door[1], 0.4), 'the furniture shop door can be reached');
  for (const tier of [0, 1, 2]) { const g = H.gardenOf({ garden: tier }); for (let i = 0; i < g.veg; i++) { const [dx, dz] = H.bedOffset(i); assert.ok(dx > HG.PLOT.x0 + 1 && dx < HG.PLOT.x1 - 1 && Math.abs(dz) < HG.PLOT.z - 0.4 && Math.abs(dz) > 4.4, `bed ${i} of tier ${tier} is inside the plot, outside the house`); } for (let i = 0; i < g.flowers; i++) { const [dx, dz] = H.flowerOffset(i); assert.ok(dx > HG.PLOT.x0 && dx < HG.PLOT.x1 - 1 && dz > 4.4 && dz < HG.PLOT.z - 0.4); } }
  assert.ok(H.gardenOf({ garden: 2 }).veg >= 12, 'a big garden holds a dozen vegetable beds for income');
  assert.ok(H.FLOOR_H >= 3 * 3.7 - 1e-9 && H.PARTITION_H <= 3.4, 'the ceiling is three times higher, the partitions are not taller than before');
});
test('world (24/11): ten maps, roads between them, what a road needs, portals and where they stand', async () => {
  const W = await import('../src/core/world.js'), V = await import('../src/core/regions/village.js');
  assert.equal(W.MAPS.length, 12); assert.deepEqual(W.MAPS.map((m) => m.no).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(W.mapNo('village'), 1); assert.equal(W.mapNo('harbor'), 2); assert.equal(W.mapNo('forest'), 3); assert.equal(S.MAP_NO.harbor, W.mapNo('harbor')); assert.equal(S.MAP_NO.forest, W.mapNo('forest'));
  assert.deepEqual(W.MAPS.filter((m) => m.built).map((m) => m.id).sort(), ['city', 'crystal', 'desert', 'dream', 'fairy', 'forest', 'harbor', 'mountain', 'ruins', 'sky', 'village', 'volcano'], '(26/11) all twelve maps are built');
  for (const id of ['desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream']) { assert.equal(S.MAP_NO[id], W.mapNo(id), id + ': the unit is the map number'); assert.ok((await import('../src/core/layout.js')).REGIONS[id], id + ' has a region'); }
  assert.deepEqual(['desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream'].map((id) => W.mapNo(id)), [4, 5, 6, 7, 8, 9, 10, 11, 12], 'the units follow the order of the levels');
  for (const r of W.ROADS) { assert.ok(W.mapById(r.a) && W.mapById(r.b), 'both ends exist'); }
  assert.deepEqual(W.neighbours('mountain').sort(), ['desert', 'ruins', 'sky', 'volcano'].sort(), 'the mountains are the crossroads of the plan');
  const p = { flags: {}, stats: { level: 3 }, gates: {} };
  assert.equal(W.canGo(p, 'village', 'forest').ok, false); assert.ok(W.canGo(p, 'village', 'forest').missing.length);
  p.flags.forest_open = true; assert.equal(W.canGo(p, 'village', 'forest').ok, false, "Tom's badge is not enough: the forest needs level 10 and the owl's exam (24/11)");
  p.stats.level = 10; p.gates[10] = true; assert.ok(W.canGo(p, 'village', 'forest').ok && W.canGo(p, 'forest', 'village').ok, 'a road works both ways');
  assert.equal(W.canGo(p, 'village', 'harbor').ok, false, 'the sea needs the Slime King and level 5 with the owl review'); p.flags.boss1 = true; p.gates[5] = true; assert.ok(W.canGo(p, 'village', 'harbor').ok);
  assert.equal(W.canGo(p, 'forest', 'desert').ok, false, 'the desert needs the Ancient Golem, level 20 and the exam'); assert.equal(W.canGo(p, 'village', 'desert').missing[0], 'Không có đường nối.');
  { const q = { flags: { boss2: true }, stats: { level: 20 }, gates: { 20: true } }; assert.ok(W.canGo(q, 'forest', 'desert').ok); assert.equal(W.canGo(q, 'desert', 'mountain').ok, false); q.flags.boss5 = true; q.stats.level = 25; q.gates[25] = true; assert.ok(W.canGo(q, 'desert', 'mountain').ok); assert.equal(W.canGo(q, 'mountain', 'sky').ok, false, 'the sky needs the ruins first'); assert.equal(W.canGo(q, 'sky', 'fairy').ok, false, 'Fairy Isle is built now but still needs the Sun Dragon'); }
  assert.ok(W.canGo({ admin: true, flags: {} }, 'village', 'harbor').ok && W.canGo({ admin: true, flags: {} }, 'forest', 'desert').ok && W.canGo({ admin: true, flags: {} }, 'sky', 'fairy').ok && !W.canGo({ admin: true, flags: {} }, 'village', 'dream').ok, 'the admin goes anywhere built, along the roads');
  { const q = { flags: { boss8: true }, stats: { level: 45 }, gates: { 45: true } }; assert.ok(W.canGo(q, 'sky', 'fairy').ok); assert.equal(W.canGo(q, 'fairy', 'volcano').ok, false); q.flags.boss12 = true; q.stats.level = 65; q.gates[65] = true; assert.ok(W.canGo(q, 'city', 'dream').ok, 'the last land needs the Iron Warden, level 65 and the exam'); for (let i = 1; i < W.MAPS.length; i++) assert.ok(W.MAPS.find((m) => m.no === i + 1).lv[0] >= W.MAPS.find((m) => m.no === i).lv[0], 'the levels climb with the map number'); assert.equal(W.MAPS.find((m) => m.no === 12).lv[1], 70); }
  // (18/12, turn 131, "hướng 2") one gate at the edge of the map for every road, no portal in the middle and no chooser
  const Lay = await import('../src/core/layout.js'), N = await import('../src/core/nav.js'), G = await import('../src/core/grounds.js'), { LAND } = await import('../src/core/regions/lands.js');
  for (const r of W.ROADS) { if (r.need === 'coast') continue; assert.ok(W.gateTo(r.a, r.b) && W.gateTo(r.b, r.a), `the road ${r.a} - ${r.b} has a gate at both ends`); }
  assert.equal(W.gateTo('harbor', 'forest'), null, 'the coast road is not walkable yet: no gate');
  for (const region of ['village', 'forest', 'harbor', 'desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream']) {
    Lay.setRegion(region); const R = Lay.REGIONS[region], list = W.gatesOf(region);
    assert.equal(new Set(list.map((g) => g.to)).size, list.length, region + ': one gate per road');
    for (const g of list) {
      assert.ok(W.roadBetween(region, g.to), `${region} → ${g.to}: a real road`);
      assert.ok(R.walkable(g.arrive[0], g.arrive[1], 0.6) && (g.kind === 'boat' || !W.gateAt(region, g.arrive[0], g.arrive[1])), `${region} → ${g.to}: the hero arrives on dry ground, out of a walking gate (a boat waits for E)`);
      assert.ok(N.findPath(R.SPAWN.x, R.SPAWN.z, g.arrive[0], g.arrive[1]), `${region} → ${g.to}: the gate can be walked to from the spawn`);
      assert.equal(W.gateAt(region, g.x, g.z), g, `${region} → ${g.to}: standing in the arch is in the gate`);
      const a = W.arrivalFrom(g.to, region); assert.ok(a, `${g.to} has the gate back to ${region}`); assert.ok(Math.abs(Math.atan2(Math.sin(a.face - a.cam - Math.PI), Math.cos(a.face - a.cam - Math.PI))) < 1e-9, 'the camera behind the hero');
      if (g.rim) {
        assert.ok(Math.hypot(g.x, g.z) > R.PLAY_RADIUS - 8, `${region} → ${g.to}: at the edge of the map`);
        const out = W.gateAt(region, g.x * 1.06, g.z * 1.06); assert.equal(out, g, `${region} → ${g.to}: walking on past the arch also goes through`);
        const zs = G.ZONES[region] || []; for (const q of zs) assert.ok(Math.hypot(g.x - q.x, g.z - q.z) > q.r + 6, `${region} → ${g.to}: the gate is not in a hunting ground`);
        const slope = Math.hypot(R.groundHeight(g.x + 1, g.z) - R.groundHeight(g.x - 1, g.z), R.groundHeight(g.x, g.z + 1) - R.groundHeight(g.x, g.z - 1)) / 2; assert.ok(slope < 0.3, `${region} → ${g.to}: flat ground under the arch (${slope.toFixed(2)})`);
      }
    }
  }
  Lay.setRegion('village');
  assert.ok(W.gatesOf('desert').every((g) => g.to !== 'forest' || (g.x === 0 && g.z > 70)), 'the gate back to the land before is in the south, at the end of the old entrance road');
  assert.equal(W.gateTo('village', 'harbor').kind, 'boat'); assert.equal(W.gateTo('harbor', 'village').kind, 'boat'); assert.equal(W.gateTo('village', 'forest').kind, 'walk');
  assert.equal(W.gateAt('village', 0, 0), null); assert.deepEqual(W.routesOf(p, 'village', W.portalAt('village', -30, -41.4)).map((r) => [r.to, r.ok]), [['forest', true]]);
  const m = srcOf('main.js'); assert.ok(!m.includes('worldUI.chooser(') && m.includes('function gateStep()') && m.includes('gateStep(); }'), 'no chooser any more; the gates are looked at ten times a second');
  assert.deepEqual(W.MAPS.slice(0, 3).map((m) => m.lv), [[1, 5], [5, 10], [10, 20]], 'the level ranges of the world map picture');
});

test('outer ring cottages (harbour, forest): on dry land, apart from each other, solid, and the race places stay reachable', async () => {
  const { OUTER, TOWN, housesOf } = await import('../src/core/regions/outer.js'); const SITES = { harbor: [-65, 40], forest: [-81, 20] };
  for (const name of Object.keys(OUTER)) { const list = housesOf(name);      // (30/11) with the harbour town houses
    const R = L.REGIONS[name]; assert.ok(list.length >= 8, name + ' has its new cottages');
    list.forEach((b, i) => {
      assert.ok(!R.inWater(b.x, b.z) && R.groundHeight(b.x, b.z) > 0.2, `${name} cottage ${i} is on dry land`);
      assert.ok(Math.hypot(b.x, b.z) < R.PLAY_RADIUS, `${name} cottage ${i} is inside the play radius`);
      assert.ok(!R.walkable(b.x, b.z, 0.3), `${name} cottage ${i} is solid`);
      for (const o of list.slice(i + 1)) { const street = (TOWN[name] || []).includes(b) || (TOWN[name] || []).includes(o); assert.ok(Math.hypot(b.x - o.x, b.z - o.z) > (street ? 8 : 12), `${name} cottages ${i} apart`); }      // (16/12, C5) the town houses stand in streets, 9 m apart (a ring cottage can close a street); two ring cottages keep 12 m
      { const s = { x: SITES[name][0], z: SITES[name][1] }; assert.ok(Math.hypot(b.x - s.x, b.z - s.z) > 9, `${name} cottage ${i} is not on a mini game place`); }
    });
  }
});

// (25/11) the hero's accessory styles: five looks per type, each a Blender file, priced, and wearable
import { STYLES as HSTYLES, stylesOf as hstylesOf, typeOf as htypeOf, heroOnly as hheroOnly, KINDS as HKINDS, PRICE as HPRICE, parse as hparse } from '../src/core/wardrobe.js';
import { existsSync as hexists } from 'node:fs';
test('hero accessory styles: five per type, files, prices', () => {
  const types = Object.keys(HSTYLES);
  assert.equal(types.length, 11);
  for (const t of types) {
    assert.equal(hstylesOf(t).length, 5, t);
    for (const k of hstylesOf(t)) { assert.equal(htypeOf(k), t); assert.ok(HPRICE[k] > 0, k); assert.ok(hparse(`${k}:${HKINDS[k].vals ? 'gold' : 'red'}`), k); if (k !== t) assert.ok(hheroOnly(k)); }
  }
  for (const k of Object.values(HSTYLES).flat().map((x) => x[0]).concat(['bracelet_hero'])) assert.ok(hexists(new URL(`../assets/models/acc_${k}_v01.glb`, import.meta.url)), `file for ${k}`);
});

// (26/11) the Tripo batch: monsters, pets and the two new playable girls
import { existsSync as tripoExists, statSync as tripoSize } from 'node:fs';
import { PETS as TRIPO_PETS, buyPet as tripoBuy } from '../src/core/pet.js';
test('tripo batch: model files exist and are game-sized, the ember fox is a shop pet', () => {
  for (const f of ['mob_golem_lava', 'mob_mushroom_giant', 'mob_treant_elder', 'pet_ember_v01', 'pet_puppy_v01', 'pet_kitten_v01', 'chr_girl1_v01', 'chr_girl2_v01',
    'npc_kit_boy_v01', 'npc_mai_girl_v01', 'chr_boy1_v01', 'npc_minh_boy_v01', 'npc_sora_girl_v01', 'npc_bella_girl_v01',      // (29/11) Tripo A1-A6
    'npc_tom_elder_v04', 'npc_sam_fisherman_v03', 'npc_ben_merchant_v03', 'npc_bram_blacksmith_v01', 'npc_rose_baker_v03', 'npc_mia_tailor_v02', 'npc_lily_druid_v03', 'npc_anna_bard_v03', 'npc_professor_v02', 'npc_herbalist_v02', 'npc_hana_orchard_v01',      // (06/12) Tripo đợt 2, F1-F11
    'desert_pyramid_big_v01', 'desert_pyramid_small_v01', 'desert_sphinx_v01', 'desert_obelisk_v01', 'desert_house_big_v01', 'desert_house_dome_v01', 'desert_house_tower_v01', 'desert_stall_spice_v01', 'desert_stall_rugs_v01', 'desert_stall_lamps_v01', 'desert_well_v01', 'desert_camel_v01', 'desert_palm_v01', 'mob_sand_scorpion_v02', 'npc_desert_elder_v02', 'npc_desert_merchant_v02',      // (06/12) Tripo đợt 2, G1-G16
    'dream_house_teapot_v01', 'dream_house_moon_v01', 'dream_stall_sweets_v01', 'dream_stall_lanterns_v01', 'dream_rainbow_bridge_v01', 'dream_toy_dragon_v01', 'mob_cloud_ogre_v01', 'dream_castle_pink_v01', 'npc_gingerbread_v01', 'npc_moon_rabbit_v01', 'npc_star_godmother_v01', 'npc_little_red_hood_v01', 'npc_tin_knight_v01', 'dream_house_candy_v01', 'crystal_mine_entrance_v01', 'crystal_mushroom_house_v01', 'crystal_cluster_round_v01', 'flower_sunflower_v01', 'mob_crystal_golem_v01', 'pet_crystal_v01',      // J (+ turn 112 remakes)
    'city_tower_glass_v01', 'city_tower_twist_v01', 'city_tower_terrace_v01', 'city_dome_mall_v01', 'city_tram_v01', 'city_hovercar_v01', 'city_kiosk_food_v01', 'city_kiosk_holo_v01', 'city_vending_robot_v01', 'city_streetlamp_v01', 'city_planter_bench_v01', 'city_monorail_pillar_v01',      // I
    'harbor_house_blue_v02', 'harbor_house_yellow_v02', 'harbor_fish_shop_v02', 'harbor_hut_v02', 'harbor_palm_v02', 'harbor_shells_v01', 'harbor_rowboat_v02', 'harbor_crates_v02', 'harbor_lamp_v02',      // H
    'crystal_mine_cart_v01', 'crystal_scaffold_v01', 'crystal_miner_hut_v01', 'crystal_lamp_post_v01', 'crystal_ore_pile_v01',      // K
    'tree_oak_v02', 'tree_maple_v02', 'tree_birch_v02', 'tree_pine_v02', 'crop_corn_v01', 'crop_cabbage_v01', 'crop_tomato_v01', 'crop_carrot_v01', 'flower_bush_pink_v01',      // L
    // (29/11) Tripo A7-A12, B1-B5, C1-C8, D1-D12 (E1-E16 keep the old names: home_sv_*, home_trophy, home_gm_* are checked by the home tests)
    'chr_hugh_boy_v01', 'npc_flora_fairy_v01', 'npc_brann_firewatcher_v01', 'npc_opal_miner_v01', 'npc_nova_inventor_v01', 'npc_luma_dreamweaver_v01',
    'boss_thorn_queen_v01', 'boss_magma_titan_v01', 'boss_crystal_dragon_v01', 'boss_iron_warden_v02', 'boss_lord_hush_v01',
    'sky_bell_tower_v01', 'sky_lookout_v01', 'dream_moon_bridge_v01', 'dream_castle_star_v01', 'ruins_library_v01', 'ruins_hall_v01', 'ruins_column_v01', 'ruins_tower_fallen_v01',      // (14/12) Tripo đợt 3, nhóm M
    'city_solar_tower_v01', 'city_lab_v01', 'city_factory_v01', 'city_playground_v01', 'fairy_windmill_v01', 'fairy_waterfall_v01', 'desert_inn_v01', 'desert_obelisk_v02', 'snow_watchtower_v01', 'volcano_watchtower_v01',
    'snow_ice_cave_v01', 'volcano_ash_cave_v01', 'crystal_giant_blue_v01', 'crystal_giant_purple_v01', 'dream_pillow_bed_v01', 'sky_star_gazebo_v01',
    'mob_wind_frog_v01', 'mob_storm_bird_v01', 'mob_storm_golem_v01', 'mob_glow_wisp_v01', 'mob_ash_bat_v01', 'mob_whisper_shade_v01', 'mob_laser_drone_v01', 'mob_dream_fox_v01', 'mob_sun_fox_v01', 'mob_hop_mushroom_v01', 'mob_ash_wisp_v01', 'mob_thorn_treant_v01',      // nhóm N
    'mob_fairy_wisp_v01', 'mob_thorn_sprout_v01', 'mob_lava_fox_v01', 'mob_ash_beetle_v01', 'mob_cave_bat_v01', 'mob_gem_crab_v01', 'mob_dream_sheep_v01', 'mob_grumpy_cloud_v01',
    'lighthouse_isle_v01', 'ancient_tree_v01', 'east_watchtower_v01', 'desert_temple_v01', 'mountain_lodge_v01', 'ruins_statue_v01', 'cloud_palace_v01',
    'fairy_mushroom_house_v01', 'volcano_forge_gate_v01', 'crystal_gate_v01', 'future_station_v01', 'star_castle_v01',
    ...['carpet', 'snowman', 'gemchest', 'runestone', 'starlamp', 'robot'].map((k) => `home_gm_${k}_v01`)]) {
    const path = new URL(`../assets/models/${f}.glb`, import.meta.url);
    assert.ok(tripoExists(path), f); assert.ok(tripoSize(path).size < 6e6, `${f} is under 6 MB`);
  }
  assert.equal(TRIPO_PETS.ember.shop, true); const p = { stats: { gold: 1000 }, pets: {} };
  assert.ok(tripoBuy(p, 'ember').ok && p.pet.kind === 'ember' && p.stats.gold === 1000 - TRIPO_PETS.ember.price);
});

// ---------------------------------------------------------------- (26/11) the save survives a broken text
test('save: a broken save is never treated as "nobody has played": the copy before it is used, one bad profile does not lose the others', () => {
  const mk = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
  const st = mk(), store = S.emptyStore(), a = S.newProfile('An', 6), b = S.newProfile('Bình', 8); a.stats.level = 4; a.stats.gold = 500; store.profiles.push(a, b);
  S.persist(store, st); a.stats.gold = 600; S.persist(store, st);      // two different saves: the first is now the copy
  st.setItem(S.KEY, st.getItem(S.KEY).slice(0, 80));                  // the main save is cut in half
  const got = S.load(st);
  assert.equal(got.profiles.length, 2, 'both children come back from the copy'); assert.equal(S.loadInfo.recovered, 'bak'); assert.equal(got.profiles[0].stats.gold, 500);
  assert.ok(st.getItem(S.KEY + '.corrupt'), 'the broken text is kept aside');
  S.persist(got, st); assert.equal(JSON.parse(st.getItem(S.KEY)).profiles.length, 2);
  // nothing readable anywhere: an empty store, but the text is kept and the game is told
  const st2 = mk(); st2.setItem(S.KEY, '{"version":2,"profiles":[{"name":"An"'); assert.equal(S.load(st2).profiles.length, 0); assert.equal(S.loadInfo.lost, true); assert.ok(st2.getItem(S.KEY + '.corrupt'));
  // a save from a newer game is not wiped either
  const st3 = mk(); st3.setItem(S.KEY, JSON.stringify({ version: 99, profiles: [a] })); S.load(st3); assert.equal(S.loadInfo.lost, true); assert.ok(st3.getItem(S.KEY + '.corrupt').includes('"version":99'));
  // one broken entry, null fields, a NaN level: the good ones stay and the fields get their defaults
  const st4 = mk(); st4.setItem(S.KEY, JSON.stringify({ version: 2, profiles: [a, null, 7, { name: 'C<b>', grade: 8, quests: null, flags: null, words: null, stats: { level: 'x', exp: null, gold: -5 } }] }));
  const g4 = S.load(st4); assert.equal(g4.profiles.length, 2); const c = g4.profiles[1];
  assert.deepEqual([c.name, c.stats.level, c.stats.exp, c.stats.gold], ['Cb', 1, 0, 0]); assert.deepEqual(c.quests, {}); assert.equal(S.addExp(c, undefined), 0); assert.ok(Number.isFinite(c.stats.exp));
  // a v2 store that lost its version field is still a v2 store (it used to become one level-1 "player 1")
  assert.equal(S.migrate({ profiles: [a, b] }).profiles.length, 2);
  // an imported file cannot make itself the admin
  const s5 = S.emptyStore(); const imp = S.importProfile(s5, JSON.stringify({ kind: 'english-quest-profile', version: 2, profile: { name: 'X', grade: 6, admin: true } })); assert.ok(!imp.admin && imp.stats.level === 1);
});

// ---------------------------------------------------------------- (26/11) maps 4-7
test('lands (maps 4-12): every place can be walked to, the grounds are full, each land has its people, shop, boss, jobs and unit', async () => {
  const LY = await import('../src/core/layout.js'), { LAND, LAND_IDS } = await import('../src/core/regions/lands.js'), RU = await import('../src/core/rules.js'), ZN = await import('../src/core/zones.js'), PRG = await import('../src/core/progress.js'), { FRIENDS, LAND_TALK } = await import('../src/game/content.js');
  assert.deepEqual(LAND_IDS, ['desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream']);
  for (const id of LAND_IDS) {
    const R = LY.REGIONS[id], d = LAND[id], seen = new Set(), key = (x, z) => x + ',' + z, q = [[Math.round(R.SPAWN.x), Math.round(R.SPAWN.z)]]; seen.add(key(...q[0]));
    while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz, k = key(nx, nz); if (seen.has(k) || Math.hypot(nx, nz) > R.PLAY_RADIUS) continue; if (R.walkable(nx, nz, 0.35) && R.canStep(x, z, nx, nz)) { seen.add(k); q.push([nx, nz]); } } }
    const ok = (x, z) => seen.has(key(Math.round(x), Math.round(z)));
    const spots = [['keeper', d.keeper], ['shop', d.shopAt], ['board', [d.board.x + 1.2, d.board.z + 0.6]], ['boss', [d.boss.x, d.boss.z]], ...d.chests.map((c, i) => ['chest' + i, [c[0], c[1] - 1.4]]), ...d.spots.map((c, i) => ['bubble' + i, c]), ...R.LANDMARKS.map((l) => ['mark ' + l.id, l.spot])];
    for (const [name, [x, z]] of spots) assert.ok(ok(x, z) && !R.inWater(x, z), `${id}: ${name} (${x}, ${z}) can be walked to from the gate`);
    for (const [kind, x, z] of ZN.spawnsOf(id)) assert.ok(ok(x, z), `${id}: a ${kind} at ${x}, ${z} can be reached`);
    assert.equal(d.chests.length, 5); assert.equal(d.spots.length, 10);
    const zs = ZN.ZONES[id]; assert.ok(zs.length >= 5); for (const z of zs) { assert.ok(RU.MONSTERS[z.kind], z.kind); assert.ok(Math.hypot(z.x - d.boss.x, z.z - d.boss.z) > z.r + 10, `${id}: ${z.kind} keeps away from the boss`); for (const s of d.safe) assert.ok(Math.hypot(z.x - s[0], z.z - s[1]) > z.r + s[2], `${id}: ${z.kind} keeps out of the town`); }
    const b = RU.LAND_BOSSES[id]; assert.ok(b && b.region === id && b.flag && b.level === PRG.capOfRegion(id) - 1, `${id}: the boss wakes one level under the land's top level`);
    assert.equal(RU.huntsOf(id).length, 4); for (const h of RU.huntsOf(id)) { assert.ok(zs.some((z) => z.kind === h.kind && z.n >= h.need), `${id}: the job for ${h.kind} fits its ground`); assert.ok(h.exp > 0 && h.gold > 0); for (const t of Object.values(h.en)) assert.ok(!/[àáảãạăâđêôơư]/i.test(t), 'English only'); }
    assert.ok(RU.hunt({}, id) !== RU.hunt({}, 'forest') && RU.HUNT_KEY[id]);
    const gear = Object.values(RU.ITEMS).filter((it) => it.seller === id); assert.ok(gear.filter((it) => it.slot === 'weapon').length >= 10 && gear.some((it) => it.slot === 'armor') && gear.some((it) => it.slot === 'charm'), `${id}: the merchant has weapons, armour and a charm`);
    for (const it of gear) assert.ok(it.level > PRG.capOfRegion(d.from) - 4 && it.level <= PRG.capOfRegion(id), `${id}: ${it.en} is for this land's levels (${it.level})`);
    for (const role of ['keeper', 'merchant', 'owl']) assert.equal(Object.values(FRIENDS).filter((f) => f.region === id && f.role === role).length, 1, `${id}: one ${role}`);
    const t = LAND_TALK[id]; assert.ok(t.easy.length === 3 && t.hard.length === 3 && t.vi.length === 3 && t.after.length === 2 && t.boss === b.flag);
    for (const line of [...t.easy, ...t.hard, t.after[0]]) assert.ok(!/[àáảãạăâđêôơư]/i.test(line), 'English lines are English');
    assert.ok(hexists(new URL(`../data/learning/g6_u${String(d.no).padStart(2, '0')}.json`, import.meta.url)) && hexists(new URL(`../data/learning/g8_u${String(d.no).padStart(2, '0')}.json`, import.meta.url)), `${id}: Unit ${d.no} exists for grades 6 and 8`);
    const hero = S.newProfile('An', 6); hero.region = id; assert.equal(S.unitOf(hero), d.no); assert.equal(PRG.levelCap(hero), PRG.capOfRegion(id));
  }
  assert.ok(PRG.killsPerLevel(30) === PRG.LAND_KILLS && PRG.killsPerLevel(44) === PRG.LAND_KILLS && PRG.LAND_KILLS < PRG.KILLS_CAP, 'the later lands do not get longer and longer (02/12: and shorter than the forest)');
  // (26/11, turn 63) a game master in every land, on ground the hero can stand on, away from the people and the board, running a game that exists
  const STARTS = (await import('../src/core/regions/lands.js')).LAND_GAMES, GAMES = ['candy', 'blocks', 'sling', 'race2', 'fireflies', 'vault', 'courier', 'workshop', 'bazaar', 'slide', 'mine', 'rune', 'balloon', 'robot', 'rescue', 'dream', 'fairygames', 'camels', 'pyramid'];
  for (const id of LAND_IDS) {
    const mine = STARTS.filter((s) => s.region === id), R = LY.REGIONS[id], d = LAND[id]; assert.ok(mine.length >= 1, `${id} has a mini game`);
    for (const s of mine) { assert.ok(GAMES.includes(s.game) && s.host && s.board && s.sign, `${s.id}: a game of the arcade with a host`); assert.ok(R.walkable(s.x, s.z, 1.2), `${s.id} stands on free ground`);
      for (const [nx, nz] of [d.keeper, d.merchant, [d.board.x, d.board.z], ...Object.values(FRIENDS).filter((f) => f.region === id).map((f) => f.at)]) assert.ok(Math.hypot(nx - s.x, nz - s.z) > 4, `${s.id} keeps 4 m from the people and the board (the E key)`); }
  }
  assert.equal(new Set(STARTS.map((s) => s.id)).size, STARTS.length, 'game ids are unique');
});
// (22/12, turn 137) the places of the furniture are pure data now (core/homespots.js): every size of house, every piece
const HOUSES = { '1 floor': { floors: 1 }, '2 floors': { floors: 2 }, '3 floors': { floors: 3 }, 'villa, 2 floors': { floors: 2, villa: true }, 'villa, 3 floors': { floors: 3, villa: true } };
test('home furniture (22/12): in every house every default place is on free floor, apart from the others, and the hero can walk in', async () => {
  const P = await import('../src/core/homespots.js'), H = await import('../src/core/house.js'), all = Object.keys(ITEMS).filter((id) => ITEMS[id].slot === 'home');
  for (const id of all) assert.ok(P.FOOT[id], id + ' has a footprint'); assert.deepEqual(Object.keys(P.FOOT).filter((id) => !all.includes(id)), []);
  for (const [name, h] of Object.entries(HOUSES)) {
    const list = P.layout(h, all), [f, k] = H.roomOf(h).living, c = H.cellsOf(h)[k], st = P.startOf(h); assert.equal(list.length, all.length);
    for (const q of list) { const d = P.spotOf(h, q.id), [ex, ez] = P.spanOf(q.hx, q.hz, q.ry); assert.deepEqual([q.f, q.x, q.z], [d.f, d.x, d.z], `${name}: ${q.id} needs no correction`); assert.ok(P.fits(h, q.f, q.x, q.z, ex, ez), `${name}: ${q.id} stands in a wall or in the stairs`); assert.ok(!P.inWay(h, q), `${name}: ${q.id} stands on a way through`); }
    list.push({ id: 'compass', f, x: c[0] + P.COMPASS.x, z: c[1] + P.COMPASS.z, ry: 0, hx: P.COMPASS.half, hz: P.COMPASS.half });
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) assert.ok(!P.clash(list[i], list[j]), `${name}: ${list[i].id} and ${list[j].id} overlap`);
    assert.ok(P.canStand(h, list, 0, st.x, st.z), name + ': nothing on the doormat'); assert.deepEqual(P.standNear(h, list, 0, st.x, st.z), { x: st.x, z: st.z });
    // from the doormat the hero can walk to within reach of every piece of the ground floor (F names a piece within 1.5 m) and to the foot of the stairs
    const seen = new Set(['0,0']), queue = [[0, 0]], spots = [];
    while (queue.length) { const [i, j] = queue.pop(); spots.push([st.x + i * 0.2, st.z + j * 0.2]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, key = u + ',' + v; if (!seen.has(key) && P.canStand(h, list, 0, st.x + u * 0.2, st.z + v * 0.2)) { seen.add(key); queue.push([u, v]); } } }
    for (const q of list.filter((x) => x.f === 0)) assert.ok(spots.some(([x, z]) => Math.hypot(x - q.x, z - q.z) - Math.max(q.hx, q.hz) * 0.8 < 1.4), `${name}: the hero can walk up to ${q.id}`);
    if (h.floors > 1) assert.ok(spots.some(([x, z]) => Math.abs(x - H.stairX(0, h)) < 1 && z > H.stairOf(h).z0), name + ': the foot of the stairs is free');
  }
});
test('home furniture (22/12): old places are put right without touching the save; putting down, refusing, and the hero moved out of a sofa', async () => {
  const P = await import('../src/core/homespots.js'), H = await import('../src/core/house.js');
  // a sofa by the left wall of a one-floor house: the second floor puts the stairs there
  const h = { floors: 1 }; H.setPlace(h, 'sofa', { f: 0, x: -14, z: 0, ry: 0 }); assert.deepEqual([P.layout(h, ['sofa'])[0].x, P.layout(h, ['sofa'])[0].z], [-14, 0]);
  h.floors = 2; const before = JSON.stringify(h), q = P.layout(h, ['sofa', 'armchair', 'statue'])[0]; assert.equal(JSON.stringify(h), before, 'the saved place is not rewritten');
  assert.ok(P.fits(h, 0, q.x, q.z, ...P.spanOf(q.hx, q.hz, q.ry)) && Math.hypot(q.x + 14, q.z) < 2.2, `beside the stairs (${q.x}, ${q.z})`);
  { const v = { floors: 3, villa: true, place: { bed: { f: 1, x: -20, z: 0, ry: 0.785 } } }, b = P.layout(v, ['bed'])[0]; assert.ok(b.f === 1 && P.fits(v, 1, b.x, b.z, ...P.spanOf(b.hx, b.hz, b.ry)), 'out of the stairwell upstairs too'); }
  // a piece nobody has moved makes room for one the child has placed: the armchair's default place taken by a sofa, a bed where the dining table
  // goes when the second floor is bought, a prize won later; the child's piece does not move and the save is not touched
  const boxes = (h, list) => list.filter((q) => h.place[q.id]).flatMap((q) => list.filter((o) => o !== q && !h.place[o.id] && (P.standsIn(q, o) || P.depth(q, o) > 0.25)).map((o) => q.id + ' and ' + o.id));
  const all = Object.keys(ITEMS).filter((id) => ITEMS[id].slot === 'home');
  { const a = P.spotOf({ floors: 1 }, 'armchair'), v = { floors: 1, place: { sofa: { f: 0, x: a.x + 0.05, z: a.z + 0.15, ry: 0 } } }, was = JSON.stringify(v), l = P.layout(v, ['sofa', 'armchair']); assert.deepEqual([l[0].x, l[0].z], [a.x + 0.05, a.z + 0.15]); assert.ok(!P.clash(l[0], l[1]) && Math.hypot(l[1].x - a.x, l[1].z - a.z) < 2.5, 'the armchair stands beside the sofa'); assert.equal(JSON.stringify(v), was); }
  { const v = { floors: 1, place: { bed: { f: 0, x: -5.5, z: 4, ry: 0 } } }; assert.deepEqual(boxes(v, P.layout(v, all)), []); v.floors = 2; const l = P.layout(v, all), b = l.find((q) => q.id === 'bed'); assert.deepEqual([b.x, b.z], [-5.5, 4]); assert.deepEqual(boxes(v, l), [], 'the second floor is bought'); assert.ok(!P.clash(b, l.find((q) => q.id === 'dining'))); }
  { const sorts = [['sofa', 0], ['sofa', Math.PI / 4], ['bed', 0], ['dining', 0], ['vase', 0]]; let n = 0; for (const floors of [1, 2]) for (const [id, ry] of sorts) for (let x = -13; x <= 13; x += 1.3) for (let z = -10; z <= 10; z += 1.3) { const v = { floors, place: { [id]: { f: 0, x, z, ry } } }, l = P.layout(v, all), q = l.find((o) => o.id === id); if (q.x !== x || q.z !== z || P.inWay(v, q)) continue; n += 1; assert.deepEqual(boxes(v, l), [], `${floors} floor(s), ${id} at ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const o of l) if (!o.flat && !o.wall) assert.ok(P.fits(v, o.f, o.x, o.z, ...P.spanOf(o.hx, o.hz, o.ry)), o.id); } assert.ok(n > 1000, n + ' places tried'); }
  { const v = { floors: 1, place: { vase: { f: 0, x: 0, z: 0, ry: 0 } } }, d = P.spotOf(v, 'sofa'), f = P.FOOT; v.place.vase.x = d.x - f.sofa[0] - f.vase[0] + 0.1; v.place.vase.z = d.z; const l = P.layout(v, ['sofa', 'vase']); assert.deepEqual([l[0].x, l[0].z], [d.x, d.z], 'a vase that only touches the sofa does not push it away'); }
  // putting down: the doormat, the doorway, the stairs' foot and another piece are refused, a poke into a wall is pushed out, a close neighbour is fine
  const piece = (id, x, z, ry = 0) => ({ id, f: 0, x, z, ry, hx: P.FOOT[id][0], hz: P.FOOT[id][1], flat: P.FOOT[id][2] === 'flat', wall: false }), st = P.startOf(h);
  assert.equal(P.dropAt(h, piece('sofa', st.x, st.z)).why, 'way'); assert.equal(P.dropAt(h, piece('vase', 0, 0)).why, 'way'); assert.equal(P.dropAt(h, piece('vase', H.stairX(0, h), 11)).why, 'way'); assert.equal(P.dropAt(h, piece('sofa', H.stairX(0, h), 0)).why, 'wall');
  assert.ok(P.dropAt(h, piece('gm_carpet', st.x, st.z - 0.5)).ok, 'a rug may lie on the way in');
  { const r = P.dropAt(h, piece('sofa', -5, -11.3)); assert.ok(r.ok && r.z > -11.9 + 1.07 && r.z < -10.7, 'pushed out of the back wall'); }
  const sofa = piece('sofa', -6, -4); assert.deepEqual([P.dropAt(h, piece('vase', -6, -4.5), [sofa]).why, P.dropAt(h, piece('vase', -6, -4.5), [sofa]).with], ['piece', 'sofa']); assert.ok(P.dropAt(h, piece('vase', -5.2, -4), [sofa]).ok, 'close beside is allowed: a guest asks for it');
  assert.ok(P.dropAt(h, { ...piece('vase', -6, -4), f: 1 }, [sofa]).ok, 'another floor');
  // the hero inside a piece, in the stairs, or shut in a gap: moved to a place she can walk away from; upstairs too
  for (const [x, z, f] of [[-6, -4, 0], [-14, 0, 0], [-14, 0, 1]]) { const s = P.standNear(h, [sofa], f, x, z); assert.ok(s && P.canStand(h, [sofa], f, s.x, s.z) && Math.hypot(s.x - x, s.z - z) < 3.5, `${x},${z} on floor ${f}: ${JSON.stringify(s)}`); }
  { const pen = [piece('bed', 5, 5.7, Math.PI / 2), piece('bed', 5, 8.3, Math.PI / 2), piece('bed', 3.7, 7), piece('bed', 6.3, 7)]; assert.ok(P.canStand(h, pen, 0, 5, 7), 'there is a gap between four beds'); const s = P.standNear(h, pen, 0, 5, 7); assert.ok(Math.hypot(s.x - 5, s.z - 7) > 1.2, 'but it is closed in'); }
  assert.ok(P.canStand(h, [sofa], 0, -6, -4, sofa), 'the piece in her hands is not in her way');
});
test('people who share a model file (22/12): Basil and Henrik do not take the bodies of Tom and Ben; a guest is seen at home', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), at = main.indexOf('const usedScenes = new Set([ngoc, tomG, samG, benG, pipG]'); assert.ok(at > 0 && main.indexOf('for (const f of Object.values(FRIENDS))', at) > at && main.includes('if (f.look || usedScenes.has(g.scene)) { const sc = freshCopy(g.scene)'), 'the bodies of the first people are known before the friends come');
  assert.ok(/const freshCopy = [^\n]*c\.visible = true; c\.rotation\.set\(0, 0, 0\);/.test(main) && main.includes('root = freshCopy(gm.scene);'), 'the guest is seen, and faces the front, when the person on the map is hidden or turned round');
  assert.equal(main.split('SkeletonUtils.clone(').length - 1, 1, 'every copy of a person is made by freshCopy'); assert.ok(readFileSync(new URL('../src/game/actors.js', import.meta.url), 'utf8').includes('this.root.rotation.set(0, yaw, 0)'));
  const home = readFileSync(new URL('../src/ui/home.js', import.meta.url), 'utf8'); assert.ok(/show\(owner, mine, keepMsg[^\n]*if \(!keepMsg\) this\.setHint\(''\)/.test(home), 'a new visit starts with the help line');
});
test('home life (27/11): word labels, comfort levels, a sleep a day, Find it! rounds with one answer', async () => {
  const H = await import('../src/core/homeplay.js'), RU = await import('../src/core/rules.js'), HS = await import('../src/core/house.js');
  const p = S.newProfile('An', 6); p.home = { items: ['bed', 'lamp', 'sofa', 'table', 'rug', 'clock'] };
  const c0 = H.comfort(p); assert.equal(c0.level, 0); assert.equal(c0.score, c0.parts.furniture); assert.ok(c0.next > c0.score && c0.rest === 5);
  assert.equal(H.addLabel(p, 'statue'), false, 'only a piece the child owns can be labelled'); assert.equal(H.addLabel(p, 'bed'), true); assert.equal(H.addLabel(p, 'bed'), false, 'a label counts once');
  assert.equal(H.comfort(p).score, c0.score + H.LABEL_POINTS); assert.ok(H.isLabelled(p, 'bed') && !H.isLabelled(p, 'lamp'));
  for (const id of Object.keys(RU.ITEMS)) { const it = RU.ITEMS[id], pts = H.piecePoints(id); assert.ok(it.land ? pts === H.SOUVENIR_POINTS : it.trophy ? pts === H.TROPHY_POINTS : it.prize ? pts === H.PRIZE_POINTS : it.stars ? pts === 1 : it.slot === 'home' || it.slot === 'yard' ? pts >= 1 && pts <= 6 : pts === 0, id); }
  // a full house reaches the top level; every level has a name; the levels climb
  const rich = S.newProfile('Bo', 8); rich.home = { items: Object.keys(RU.ITEMS).filter((id) => ['home', 'yard'].includes(RU.ITEMS[id].slot)) }; for (const id of rich.home.items) H.addLabel(rich, id);
  rich.house = { floors: 3, villa: true, garden: 2, coop: true, pen: true, paint: { wall: 'mint', floor: 'walnut' } }; Object.assign(rich.flags, { boss1: true, boss4: true, boss2: true });
  const cr = H.comfort(rich); assert.equal(cr.level, H.COMFORT_LEVELS.length - 1, `a full house is a dream home (${cr.score} points)`); assert.equal(cr.next, null); assert.equal(cr.parts.compass, 3 * H.COMPASS_POINTS); assert.ok(cr.score > H.COMFORT_LEVELS[H.COMFORT_LEVELS.length - 1].at, 'the top level can be reached'); assert.equal(cr.parts.paint, 2 * H.PAINT_POINTS);
  for (let i = 1; i < H.COMFORT_LEVELS.length; i++) assert.ok(H.COMFORT_LEVELS[i].at > H.COMFORT_LEVELS[i - 1].at && H.restPct(i) > H.restPct(i - 1));
  { const mid = S.newProfile('Chi', 6); mid.home = { items: ['bed', 'wardrobe', 'table', 'lamp', 'desk', 'rug', 'plant', 'sofa', 'bookcase', 'mirror'] }; for (const id of mid.home.items) H.addLabel(mid, id); const lv = H.comfort(mid).level; assert.ok(lv >= 2 && lv <= 4, `ten labelled pieces make a cosy home (level ${lv})`); }
  // a sleep: needs a bed, once a day, more EXP from monsters until it ends
  const q = S.newProfile('Dan', 6); q.home = { items: ['lamp'] }; assert.equal(H.canRest(q, 'd1').why, 'bed'); assert.equal(H.startRest(q, 0, 'd1').ok, false); q.home.items.push('bed');
  const base = S.killExp(q, 100, 1), r = H.startRest(q, 1000, 'd1'); assert.ok(r.ok && r.pct === 5 && r.minutes === H.REST_MINUTES); assert.equal(H.canRest(q, 'd1').why, 'day'); assert.ok(H.canRest(q, 'd2').ok, 'again the next day');
  assert.equal(S.restMul(q, 2000), 1.05); assert.equal(S.restMul(q, 1000 + H.REST_MINUTES * 60000 + 1), 1, 'over after twenty minutes'); assert.equal(H.restLeft(q, 1000), H.REST_MINUTES); assert.equal(H.restLeft(q, 9e12), 0);
  q.rest.until = Date.now() + 60000; assert.equal(S.killExp(q, 100, 1), Math.round(base * 1.05), 'monsters give more while rested'); assert.equal(S.restMul({}), 1); assert.equal(S.restMul(null), 1);
  // Find it!: a round names a piece of the house; a "next to" clue has exactly one answer; rounds avoid what was asked
  const list = [{ id: 'bed', f: 0, x: 0, z: 0 }, { id: 'lamp', f: 0, x: 1, z: 0 }, { id: 'sofa', f: 0, x: 6, z: 0 }, { id: 'table', f: 0, x: 7.5, z: 1 }, { id: 'rug', f: 1, x: 0, z: 0 }];
  assert.equal(H.findRound(list.slice(0, 2)), null, 'too few pieces'); let next = 0; const rnd = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  for (let i = 0; i < 200; i++) { const g = H.findRound(list, { hard: i % 2 === 0, rnd }); assert.ok(list.some((x) => x.id === g.target) && /^Find the /.test(g.en) && !/[àáảãạăâđêôơư]/i.test(g.en));
    if (g.kind === 'next') { next += 1; const ref = list.find((x) => x.id === g.ref); assert.equal(H.neighbour(list, ref).id, g.target, 'the thing next to the reference is the target'); assert.ok(g.en.includes(RU.ITEMS[g.ref].en.toLowerCase())); } else assert.ok(g.en.includes(RU.ITEMS[g.target].en.toLowerCase())); }
  assert.ok(next > 20, 'some rounds use "next to"'); assert.equal(H.neighbour(list, list[4]), null, 'nothing else upstairs');
  // (22/12) a row with equal gaps: an inner piece has two neighbours, so it is never the clue; the end of the row is
  { const row = ['gm_snowman', 'gm_gemchest', 'gm_robot', 'gm_rescuebell'].map((id, i) => ({ id, f: 0, x: i * 0.95, z: 0 })); assert.deepEqual(row.map((q) => (H.onlyNeighbour(row, q) || {}).id), ['gm_gemchest', undefined, undefined, 'gm_robot']); assert.equal(H.onlyNeighbour([...row, { id: 'bed', f: 1, x: 0.1, z: 0 }], row[0]).id, 'gm_gemchest', 'another floor does not count');
    const P = await import('../src/core/homespots.js'), all = Object.keys(RU.ITEMS).filter((id) => RU.ITEMS[id].slot === 'home'), full = P.layout({ floors: 2 }, all); let n = 0; for (let i = 0; i < 600; i++) { const g = H.findRound(full, { hard: true, rnd }); if (g.kind !== 'next') continue; n += 1; const ref = full.find((q) => q.id === g.ref), d = (q) => Math.hypot(q.x - ref.x, q.z - ref.z), t = full.find((q) => q.id === g.target); assert.ok(full.every((q) => q === ref || q === t || q.f !== ref.f || d(q) >= d(t) + 0.6), `one thing next to the ${g.ref}`); } assert.ok(n > 60, `a full house still has such clues (${n} of 600)`); }
  // (22/12) no two things of a home share a name: Find it! and the guests name a thing and check its id
  for (const lang of ['en', 'vi']) { const names = Object.values(RU.ITEMS).filter((it) => it.slot === 'home' || it.slot === 'yard').map((it) => it[lang].toLowerCase()); assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'two things with one name (' + lang + ')'); }
  { const asked = []; for (let i = 0; i < 5; i++) { const g = H.findRound(list, { not: asked, rnd }); assert.ok(!asked.includes(g.target), 'five rounds, five different things'); asked.push(g.target); } }
  const f = S.newProfile('Em', 6); assert.ok(H.findPays(f, 'd1') && H.findPays(f, 'd1')); assert.equal(H.findPays(f, 'd1'), false, 'the third game of a day is for fun'); assert.ok(H.findPays(f, 'd2'));
  assert.ok(HS.UPGRADES.length === H.MAX_UPGRADES);
  // souvenirs: one for each land of maps 4-12, sold by that land's merchant only; trophies: one for each guard, never for sale, they arrive by themselves
  const { LAND_IDS } = await import('../src/core/regions/lands.js'), sv = Object.entries(RU.ITEMS).filter(([, it]) => it.land), tr = Object.entries(RU.ITEMS).filter(([, it]) => it.trophy);
  assert.deepEqual(sv.map(([, it]) => it.land), LAND_IDS, 'a souvenir for every land, in the order of the lands'); assert.deepEqual(sv.map(([id]) => id), HS.SOUVENIRS);
  for (const [id, it] of sv) { assert.ok(it.seller === it.land && RU.shopList(it.land).includes(id) && it.slot === 'home' && it.cost >= 1000); assert.ok(HS.GROUPS.living.includes(id) && hexists(new URL(`../assets/models/${HS.SHOW_FILE[id]}_v01.glb`, import.meta.url)), id + ' has a room and a model'); }
  for (let i = 1; i < sv.length; i++) assert.ok(sv[i][1].cost > sv[i - 1][1].cost && sv[i][1].level > sv[i - 1][1].level, 'dearer in the later lands');
  assert.equal(tr.length, 13); assert.deepEqual(tr.map(([id]) => id).sort(), [...HS.TROPHIES].sort()); for (const [id, it] of tr) { assert.ok(it.cost === 0 && it.seller === 'boss' && HS.GROUPS.study.includes(id) && !/[àáảãạăâđêôơư]/i.test(it.en)); assert.equal(RU.buy(Object.assign(S.newProfile('T', 6), { home: { items: [id] } }), id).ok, false, 'a trophy cannot be bought twice'); }
  assert.ok(hexists(new URL('../assets/models/home_trophy_v01.glb', import.meta.url)));
  const hero = S.newProfile('Ha', 6); assert.deepEqual(H.syncTrophies(hero), []); hero.flags.boss1 = true; hero.flags.boss5 = true; hero.flags.map2 = true;
  assert.deepEqual(H.syncTrophies(hero), ['trophy_boss1', 'trophy_boss5']); assert.deepEqual(H.syncTrophies(hero), [], 'once'); assert.equal(H.comfort(hero).parts.furniture, 2 * H.TROPHY_POINTS);
});
test('guests at home (27/11): a friend a day, three things asked in English, a visit pays and makes a friend', async () => {
  const G = await import('../src/core/guests.js'), H = await import('../src/core/homeplay.js'), RU = await import('../src/core/rules.js');
  const p = S.newProfile('An', 6); assert.deepEqual(G.roster(p), []); assert.equal(G.todayGuest(p, 'd1'), null, 'nobody before the first badge');
  p.flags.badge1 = true; assert.equal(G.todayGuest(p, 'd1').id, 'tom'); Object.assign(p.flags, { map2: true, boss2: true, boss5: true });
  assert.deepEqual(G.roster(p).map((g) => g.id), ['tom', 'sam', 'lily', 'zara']); const seen = new Set(); for (let d = 0; d < 40; d++) { const g = G.todayGuest(p, '2026-12-' + d); assert.equal(G.todayGuest(p, '2026-12-' + d), g, 'the same guest all day'); seen.add(g.id); } assert.equal(seen.size, 4, 'every friend comes some day');
  assert.deepEqual(G.GUESTS.map((g) => g.unit), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'one friend for each unit'); assert.equal(new Set(G.GUESTS.map((g) => g.needs)).size, 12);
  for (const g of G.GUESTS) { assert.ok(hexists(new URL(`../assets/models/${g.file}.glb`, import.meta.url)), g.id + ' has a model'); assert.ok(g.hi && !/[àáảãạăâđêôơư]/i.test(g.hi + g.who)); }
  const list = [{ id: 'bed', f: 0, x: 0, z: 0 }, { id: 'lamp', f: 0, x: 1, z: 0 }, { id: 'sofa', f: 0, x: 6, z: 0 }, { id: 'table', f: 0, x: 7.5, z: 1 }, { id: 'rug', f: 0, x: 3, z: 3, flat: true }, { id: 'clock', f: 0, x: 0, z: -5, wall: true }];
  assert.deepEqual(G.planVisit(list.slice(0, 2)), [], 'an empty house: nothing to ask'); const rnd = (() => { let a = 11; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  for (let i = 0; i < 100; i++) {
    const withG = i % 2 === 0, t = G.planVisit(list, { grammar: withG ? grammarFor(6, 1, 10) : [], rnd }); assert.equal(t.length, 3); assert.equal(t[0].kind, 'show'); assert.equal(t[1].kind, withG ? 'grammar' : 'next'); assert.equal(t[2].kind, 'put');
    for (const k of t) assert.ok(k.en && k.vi && !/[àáảãạăâđêôơư]/i.test(k.en), 'English asks, Vietnamese helps');
    if (!withG) assert.equal(H.onlyNeighbour(list, list.find((x) => x.id === t[1].ref)).id, t[1].target, '"next to" has one answer');
    const a = list.find((x) => x.id === t[2].a), b = list.find((x) => x.id === t[2].b); assert.ok(!a.wall && !a.flat && !b.wall && !b.flat && a.id !== b.id, 'pieces that can be carried and stood by'); assert.ok(!G.HEAVY.has(a.id), 'the guest asks for a light piece to be moved (' + a.id + ')'); assert.equal(G.putDone(list, a.id, b.id), false, 'not done before the child moves it');
    assert.ok(G.putDone(list.map((x) => (x.id === a.id ? { ...x, x: b.x + 1, z: b.z } : x)), a.id, b.id), 'done once the piece stands beside the other');
  }
  assert.equal(G.putDone([{ id: 'bed', f: 0, x: 0, z: 0 }, { id: 'lamp', f: 1, x: 0.5, z: 0 }], 'lamp', 'bed'), false, 'another floor is not next to');
  const c0 = H.comfort(p).score, r = G.finishVisit(p, 'tom', 'd1'); assert.ok(r.gold >= 20 && r.first); assert.equal(G.todayGuest(p, 'd1'), null, 'one visit a day'); assert.ok(G.todayGuest(p, 'd2'));
  assert.equal(H.comfort(p).score, c0 + H.FRIEND_POINTS); assert.equal(G.finishVisit(p, 'tom', 'd2').first, false); assert.equal(H.comfort(p).parts.friends, H.FRIEND_POINTS, 'a friend counts once'); assert.equal(G.friendsMade(p), 1);
  assert.ok(RU.ITEMS.bed);
});
test('friends (27/11): Kit and Mai have one job in every land, in order, counted from what the hero really does', async () => {
  const B = await import('../src/core/buddies.js'), SG = await import('../src/core/saga.js'), RU = await import('../src/core/rules.js');
  assert.equal(B.QUESTS.length, 24); for (const who of ['kit', 'mai']) assert.deepEqual(B.QUESTS.filter((q) => q.who === who).map((q) => q.map), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const q of B.QUESTS) { assert.ok(B.COUNTERS[q.kind] && q.need > 0 && q.en && q.vi && !/[àáảãạăâđêôơư]/i.test(q.en), q.id); if (q.who === 'mai') assert.ok(q.page && q.page.startsWith(`Page ${q.map}.`) && !/[àáảãạăâđêôơư]/i.test(q.page)); if (q.kind === 'lessons') assert.ok(q.map >= 4, 'keeper lessons exist from map 4'); }
  assert.equal(B.MAP_IDS.length, 12); const W = await import('../src/core/world.js'); B.MAP_IDS.forEach((id, i) => assert.equal(W.mapNo(id), i + 1));
  const p = S.newProfile('An', 6); assert.equal(B.state(p, 'kit').status, 'offer'); assert.equal(B.turnIn(p, 'kit'), null, 'nothing to hand in before the job is taken');
  p.kills = 7; assert.equal(B.accept(p, 'kit').id, 'kit1'); assert.equal(B.accept(p, 'kit'), null, 'one job at a time'); assert.deepEqual([B.state(p, 'kit').status, B.state(p, 'kit').got], ['active', 0], 'kills before the job do not count');
  p.kills = 10; assert.equal(B.state(p, 'kit').got, 3); p.kills = 40; assert.deepEqual([B.state(p, 'kit').status, B.state(p, 'kit').got], ['ready', 5]);
  const atk0 = RU.playerAtk(p), out = B.turnIn(p, 'kit'); assert.ok(out.gold >= 20 && out.quest.id === 'kit1' && out.page === null); assert.equal(RU.playerAtk(p), atk0 + B.KIT_ATK, "Kit's thanks: a sharper weapon");
  assert.equal(B.state(p, 'kit').status, 'later', 'the next job waits in the next land'); Object.assign(p.flags, { boss1: true }); p.stats.level = 5; p.gates = { 5: true }; assert.equal(B.state(p, 'kit').status, 'offer', 'open once the sea is reached');
  const hp0 = S.maxHp(p); B.accept(p, 'mai'); p.words = { a: { right: 1 }, b: { right: 2 }, c: { right: 0 }, d: { right: 1 }, e: { right: 1 }, f: { right: 3 } }; assert.equal(B.state(p, 'mai').status, 'ready');
  const m = B.turnIn(p, 'mai'); assert.ok(m.page.startsWith('Page 1.')); assert.equal(S.maxHp(p), hp0 + B.MAI_HP); assert.deepEqual(B.pages(p), [m.page]); assert.equal(SG.buddyAtk(p), 1); assert.equal(SG.buddyHp(p), 6); assert.equal(SG.buddyAtk({}), 0);
  const adm = Object.assign(S.newProfile('Ad', 8), { admin: true }); for (let i = 0; i < 12; i++) { assert.equal(B.state(adm, 'kit').status, 'offer'); const q = B.accept(adm, 'kit'); adm.kills = (adm.kills || 0) + 99; adm.hunt = { done: (adm.hunt ? adm.hunt.done : 0) + 1 }; assert.equal(B.turnIn(adm, 'kit').quest.id, q.id); } assert.equal(B.state(adm, 'kit').status, 'done');
  for (const c of B.CHATS) { assert.ok(c.ask.endsWith('?') && c.vi && c.answers.length === 3); for (const [a, r] of c.answers) assert.ok(a && r && !/[àáảãạăâđêôơư]/i.test(a + r)); }
  assert.ok(B.REMARKS.length >= 8); for (const who of ['kit', 'mai']) { assert.notEqual(B.greeting(who, { bossDown: true }), B.greeting(who, { bossDown: false, level: 1, cap: 5 })); assert.ok(B.BUDDIES[who].hello.length === 2 && B.BUDDIES[who].vi); }
});
test('other explorers (27/11): three of them, a level for the land, tales that use the places of the land', async () => {
  const C = await import('../src/core/crowd.js'), LY = await import('../src/core/layout.js');
  assert.equal(C.BOTS.length, 3); assert.equal(new Set(C.BOTS.map((b) => b.name)).size, 3); for (const b of C.BOTS) { assert.ok(hexists(new URL(`../assets/models/${b.file}.glb`, import.meta.url)), b.id + ' has a model'); assert.ok(b.scale > 0.7 && b.scale <= 1, 'a child-sized figure (29/11: the Tripo models have the child height in the file, scale 1)'); }
  for (const b of C.BOTS) { assert.ok(C.botLevel(b, 1, 5) >= 1 && C.botLevel(b, 1, 5) <= 5); assert.ok(C.botLevel(b, 65, 70) >= 65 && C.botLevel(b, 65, 70) <= 70); assert.equal(C.botLevel(b, 5, 5), 5); }
  for (const [en, vi] of C.TALES) assert.ok(en && vi && !/[àáảãạăâđêôơư]/i.test(en) && /[.!?]$/.test(en)); for (const h of C.HELLOS) assert.ok(!/[àáảãạăâđêôơư]/i.test(h));
  for (const id of ['village', 'harbor', 'forest', 'desert', 'city', 'dream']) { const places = LY.REGIONS[id].LANDMARKS, seen = new Set();
    for (let n = 0; n < 24; n++) for (const b of C.BOTS) { const t = C.tale(b, { places, top: 24, n }); assert.ok(t.en && t.vi && !/[àáảãạăâđêôơư]/i.test(t.en), `${id}: ${t.en}`); assert.ok(!/undefined|null/.test(t.en + t.vi)); assert.ok(/^[\x20-\x7e’]+$/.test(t.en), `no signs or emoji in what they say: ${t.en}`); seen.add(t.en); }
    assert.ok(seen.size >= 12, `${id}: they do not say the same thing again and again (${seen.size})`); assert.ok([...seen].some((x) => places.some((p) => x.includes(p.label.replace(/^The /, 'the ')))), `${id}: some tales name a place of the land`); }
  assert.ok(C.tale(C.BOTS[0], {}).en, 'a land without places: a story instead');
});
test('land games (27/11): the bazaar sums are right, the slide has one right form, the mine has ten gems, prizes go to the home', async () => {
  const G = await import('../src/core/landgames.js'), RU = await import('../src/core/rules.js'), HS = await import('../src/core/house.js'), { LAND_GAMES } = await import('../src/core/regions/lands.js'), { MAPS } = await import('../src/core/world.js');
  const rnd = (() => { let a = 5; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  assert.equal(G.numberWord(0), 'zero'); assert.equal(G.numberWord(13), 'thirteen'); assert.equal(G.numberWord(40), 'forty'); assert.equal(G.numberWord(47), 'forty-seven'); assert.equal(G.numberWord(99), 'ninety-nine');
  for (let i = 0; i < 300; i++) { const r = G.bazaarRound(i % G.changeFrom(6), rnd); assert.equal(r.shelf.length, 6); assert.equal(r.total, r.buy.reduce((n, [g, k]) => n + g.price * k, 0)); assert.equal(r.options[r.a], G.numberWord(r.total)); assert.equal(new Set(r.options).size, 3);
    assert.ok(/^How much (is|are) .+\?$/.test(r.ask) && !/undefined/.test(r.ask), r.ask); for (const [g] of r.buy) assert.ok(r.shelf.includes(g), 'what is asked for is on the stall'); assert.equal(/^How much is /.test(r.ask), r.buy.length === 1 && r.buy[0][1] === 1, 'is for one thing, are for more: ' + r.ask); assert.ok(!/ a [aeiou]/.test(r.ask), 'an before a vowel: ' + r.ask); }
  assert.equal(G.bazaarRound(0, rnd).buy.length, 1); assert.equal(G.bazaarRound(5, rnd).buy.length, 2, 'later customers ask for two kinds');
  // (18/12, turn 130) change: later customers pay with a note; grade 8 sooner and with bigger sums
  for (const grade of [6, 8]) for (let i = 0; i < 400; i++) { const round = i % 8, r = G.bazaarRound(round, rnd, grade), want = round >= G.changeFrom(grade);
    assert.equal(!!r.pay, want, `round ${round} grade ${grade}`); if (!r.pay) continue;
    assert.ok(G.NOTES.includes(r.pay) && r.pay > r.total && r.change === r.pay - r.total, JSON.stringify(r)); assert.equal(r.options[r.a], G.numberWord(r.change)); assert.equal(new Set(r.options).size, 3);
    if (r.total !== r.change) assert.ok(r.options.includes(G.numberWord(r.total)), 'the price is a wrong answer of a change question');
    assert.ok(/^I want .+\. Here is (ten|twenty|fifty) gold\. What is my change\?$/.test(r.ask) && !/ a [aeiou]/.test(r.ask), r.ask); if (grade < 8) assert.ok(r.pay <= 20, 'grade 6 pays with ten or twenty'); }
  assert.ok(G.changeFrom(8) < G.changeFrom(6));
  for (const [adj, right, w1, w2, sentence] of G.COMPARE) { assert.equal(new Set([right, w1, w2]).size, 3, adj); assert.equal(sentence.split('___').length, 2); assert.ok(/ than /.test(sentence) && right !== adj); }
  const order = G.slideOrder(rnd); assert.equal(new Set(order).size, G.COMPARE.length); for (let k = 0; k < 40; k++) { const gt = G.slideGate(k, order, rnd); assert.equal(gt.signs[gt.a], gt.right); assert.equal(gt.signs.length, 3); }
  for (let i = 0; i < 20; i++) { const wall = G.mineWall(rnd); assert.equal(wall.length, 25); assert.equal(wall.filter((x) => x === 'gem').length, G.MINE_GEMS); assert.equal(wall.filter((x) => x === 'lock').length, G.MINE_LOCKS);
    const st = G.mineStart(wall); assert.equal(wall[st], 'none', 'the rock open at the start is an empty one'); for (let k = 0; k < 25; k++) { let n = 0; for (let j = 0; j < 25; j++) if (j !== k && Math.abs(j % 5 - k % 5) <= 1 && Math.abs(Math.floor(j / 5) - Math.floor(k / 5)) <= 1 && wall[j] !== 'none') n += 1; assert.equal(G.mineHint(wall, k), n); } }
  assert.equal(G.mineHint(['gem', 'lock', 'none', 'none', 'none', 'gem', ...Array(19).fill('none')], 0), 2, 'the corner rock counts its three neighbours');
  assert.equal(G.mineGems('gem'), 1); assert.equal(G.mineGems('lock', true), 2); assert.equal(G.mineGems('lock', false), 0); assert.equal(G.mineGems('none'), 0); assert.equal(G.mineQuestion([{ id: 1, word: 'a', vi: 'b' }]), null);
  const cards = Array.from({ length: 8 }, (_, i) => ({ id: 'c' + i, word: 'word' + i, vi: 'nghĩa ' + i })); for (let i = 0; i < 30; i++) { const q = G.mineQuestion(cards, rnd); assert.equal(q.options[q.a], q.card.vi); assert.equal(new Set(q.options).size, 3); }
  assert.ok(G.PRIZES.mine.score <= G.MINE_GEMS + G.MINE_LOCKS * 2 && G.PRIZES.mine.score > 6, 'the mine prize needs reading the sparkles and right words, and can be won');
  for (const [id, pz] of Object.entries(G.PRIZES)) { const it = RU.ITEMS[pz.item]; assert.ok(it && it.prize === id && it.cost === 0 && it.seller === 'prize' && HS.GAME_PRIZES.includes(pz.item) && HS.GROUPS.living.includes(pz.item), id); assert.ok(hexists(new URL(`../assets/models/${HS.SHOW_FILE[pz.item]}_v01.glb`, import.meta.url)), pz.item + ' has a model'); assert.ok(LAND_GAMES.some((s) => s.game === id) || new RegExp(`game: '${id}', region: '(harbor|forest)'`).test(srcOf('core/hosts.js')), id + ' has a game master in a land'); assert.ok(G.wonPrize(id, pz.score) && !G.wonPrize(id, pz.score - 1));
    assert.ok(/^[A-Z][A-Za-z ]+ ở .+$/.test(pz.where) && MAPS.some((mp) => mp.vi.includes(pz.where.split(' ở ')[1])), id + ' is named with its land in the list of prizes: ' + pz.where); }
  assert.ok(srcOf('ui/home.js').includes('PRIZES[it.prize]') && !srcOf('ui/home.js').includes('GAME['), 'the home reads the names of the games from the prize table');
  assert.equal(G.prizeGap('fairygames', 3, false, 'huy chương'), 'Đạt 10/14 để nhận huy chương cho nhà: con còn thiếu 7 điểm.'); assert.equal(G.prizeGap('mine', 4, false, 'rương'), 'Đạt 10 để nhận rương cho nhà: con còn thiếu 6 điểm.');
  for (const no of [['candy', 1, false, 'x'], ['mine', 10, false, 'x'], ['mine', 1, true, 'x'], ['mine', 1, false, '']]) assert.equal(G.prizeGap(...no), '');
  // (20/12, turn 133) Rescue Run: one safe place of three, grade 8-9 read the longer warning, the wrong places are named in the warning or near it
  { const order = G.rescueOrder(rnd); assert.equal(new Set(order).size, G.RESCUE.length); for (const [easy, hard, right, w1, w2] of G.RESCUE) { assert.equal(new Set([right, w1, w2]).size, 3); for (const id of [right, w1, w2]) assert.ok(G.PLACES[id], id); assert.ok(hard.length > easy.length && /[.!]$/.test(easy) && /[.!]$/.test(hard)); }
    for (let k = 0; k < 24; k++) { const r6 = G.rescueRound(k, order, 6, rnd), r8 = G.rescueRound(k, order, 8, rnd); assert.equal(r6.places[r6.a], r6.id); assert.equal(r6.places.length, 3); assert.ok(r8.text.length > r6.text.length, 'grade 8 reads the longer warning'); }
    // (22/12, turn 137) every warning names a wrong place too, the safe one is neither always the first nor always the last named; the spoken answers are good English
    const noun = (id) => G.PLACES[id][1].split(' ').pop(); for (const g of [0, 1]) { const last = G.RESCUE.filter((r) => { const at = [2, 3, 4].map((k) => r[g].toLowerCase().lastIndexOf(noun(r[k]))); assert.ok(at[0] >= 0 && (at[1] >= 0 || at[2] >= 0), 'names the safe place and a wrong one: ' + r[g]); return at[0] > at[1] && at[0] > at[2]; }).length; assert.ok(last >= 2 && last <= 5, `the safe place is the last one named in ${last} of 8`); }
    for (const r of G.RESCUE) { assert.ok(G.PLACES[r[2]][3], r[2] + ' has its preposition'); for (const how of ['right', 'wrong', 'slow']) assert.ok(!/\b(at|to|is|was) (on|in|by) |\b(at|to) under|undefined/.test(G.rescueSay(r[2], how)), G.rescueSay(r[2], how)); }
    assert.equal(G.rescueSay('table', 'right'), 'Everyone is safe under a strong table!'); assert.equal(G.rescueSay('lake', 'right'), 'Everyone is safe by the lake!'); assert.equal(G.PLACES.table[0], 'table', 'a table is drawn, not a chair'); assert.ok(!srcOf('core/landgames.js').includes('🪑')); }
  // (20/12, turn 134) Dream Weaver: every step of every story has three different lines, the right one is the next line of the story
  for (const grade of [6, 8]) { const set = G.dreamSet(grade); assert.equal(set.length, 4); for (const st of set) assert.equal(st.length, 6, st[0]); for (let s2 = 0; s2 < set.length; s2++) for (let k = 1; k < 5; k++) for (let n = 0; n < 6; n++) { const r = G.dreamRound(s2, k, grade, rnd); assert.equal(new Set(r.options).size, 3, `${set[s2][0]} ${k}`); assert.equal(r.options[r.a], set[s2][k + 1]); assert.deepEqual(r.so, set[s2].slice(1, k + 1)); } }
  // (22/12, turn 137) the wrong lines: one written by hand for the step, about the story's own people or things, and one of any other story
  for (const grade of [6, 8]) { const set = G.dreamSet(grade), bad = G.dreamWrong(grade); assert.equal(bad.length, 4); const all = [...set.flatMap((st) => st.slice(1)), ...bad.flat()]; assert.equal(new Set(all).size, all.length);
    for (let s2 = 0; s2 < 4; s2++) { assert.equal(bad[s2].length, 4); for (let k = 1; k < 5; k++) { const right = set[s2][k + 1], w = bad[s2][k - 1], far = new Set(); assert.ok(/^[A-Z].*\.$/.test(w) && w.length <= 90 && right.length <= 90, w); assert.ok(w.length / right.length > 0.6 && w.length / right.length < 1.7, `length does not tell: ${w}`);
      assert.ok((w.match(/[A-Za-z]{4,}/g) || []).some((x) => set[s2].slice(1, k + 1).join(' ').toLowerCase().includes(x.toLowerCase())), 'about the same story: ' + w);
      for (let n = 0; n < 60; n++) { const o = G.dreamRound(s2, k, grade, rnd).options; assert.ok(o.includes(w)); const f = o.find((x) => x !== w && x !== right); assert.ok(set.some((st, i) => i !== s2 && st.includes(f))); far.add(f); } assert.ok(far.size >= 2, 'the line of another story changes'); } } }
  // the little words of saying no do not point at the wrong line: they stand in a few lines of both kinds
  for (const grade of [6, 8]) { const no = (ls) => ls.filter((l) => /\b(not|never|no|nobody|too|refused|without)\b/.test(l)).length, right = no(G.dreamSet(grade).flatMap((st) => st.slice(2))), bad = no(G.dreamWrong(grade).flat()); assert.ok(bad <= 4 && bad - right <= 2, `grade ${grade}: ${bad} wrong lines say no, ${right} right ones`); }
  assert.ok(G.DREAMS8.every((st) => st.some((l) => / (said|told|asked|announced|promised|admitted) /.test(l))), 'every grade 8-9 story tells what someone said'); assert.equal(new Set(G.dreamStories(6, rnd)).size, 2);
  // (21/12, turn 135) Mushroom Says: every order names exactly one mushroom of the row, three orders of eight are traps (never the first), grade 6-7 hear the easy ways only
  for (const grade of [6, 8]) for (let i = 0; i < 300; i++) { const says = i % 4 > 0, q = G.shroomRound(says, grade, rnd), w = q.text.toLowerCase();
    assert.equal(q.row.length, G.SHROOM_N); assert.equal(q.row.filter((m) => m.animal).length, 2); assert.ok(q.a >= 0 && q.a < G.SHROOM_N && q.text.endsWith('!') && !/undefined/.test(q.text), q.text);
    assert.equal(q.text.startsWith('Mushroom says: '), says, q.text); assert.ok(q.text.includes(q.np)); if (grade < 8) assert.ok(!/between|that is not|just to the/.test(w), q.text);
    assert.ok(G.shroomRight(q, says ? q.a : -1) && !G.shroomRight(q, says ? -1 : q.a)); const m = q.row[q.a];
    for (const c of G.SHROOM_COLOURS) if (new RegExp(`the (big |small |first |second |third )?${c} mushroom`).test(q.np) && !/next to|from the/.test(q.np)) assert.equal(m.colour, c, q.np);
    if (/with an? (\w+) on it/.test(q.np)) assert.equal(m.animal, /with an? (\w+) on it/.exec(q.np)[1]); }
  for (let i = 0; i < 30; i++) { const p = G.shroomPlan(rnd); assert.equal(p.length, G.SHROOM_ROUNDS); assert.equal(p.filter((x) => !x).length, 3); assert.equal(p[0], true); }
  assert.ok(G.SHROOM_ROUNDS - 3 < G.PRIZES.shroom.score, 'a child who never notices the traps does not win the lamp');
  // (22/12, turn 137) every word of an order is needed, and between two colours is said in good English
  { const seen = { two: 0, pair: 0 }, n = (row, f) => row.filter(f).length; for (const grade of [6, 8]) for (let i = 0; i < 3000; i++) { const { row, np } = G.shroomRound(true, grade, rnd); let m;
    if ((m = /between the (\w+) one and the (\w+) one/.exec(np))) { seen.two += 1; assert.notEqual(m[1], m[2], np); for (const c of [m[1], m[2]]) assert.equal(n(row, (x) => x.colour === c), 1, np); }
    else if ((m = /between the two (\w+) ones/.exec(np))) { seen.pair += 1; assert.equal(n(row, (x) => x.colour === m[1]), 2, np); }
    else if ((m = /^the (big|small) mushroom that is not (\w+)$/.exec(np))) assert.ok(n(row, (x) => x.size === m[1]) >= 2 && n(row, (x) => x.size === m[1] && x.colour === m[2]) >= 1, np);
    else if ((m = /^the (big|small) (\w+) mushroom$/.exec(np))) assert.ok(n(row, (x) => x.colour === m[2]) >= 2 && n(row, (x) => x.size === m[1]) >= 2, np);
    else if ((m = /^the (\w+) mushroom next to/.exec(np))) assert.ok(n(row, (x) => x.colour === m[1]) >= 2, np); }
    assert.ok(seen.two > 50 && seen.pair > 20, JSON.stringify(seen)); }
  { const row = [{ colour: 'red', size: 'big', animal: '' }]; assert.ok(G.PRIZES.shroom.score <= G.SHROOM_ROUNDS && G.PRIZES.shroom.of === G.SHROOM_ROUNDS && row); }
  // (21/12, turn 136) Fairy Games: four different race orders with one jump and one crawl to retell; grade 8-9 hear a two-move order and a "Don't" one;
  // the toss names one peg; hops never repeat a mushroom in a row; the retelling's right answer is the one in the past simple that really happened
  for (const grade of [6, 8]) for (let i = 0; i < 300; i++) { const race = G.fairyRace(grade, rnd), moves = race.flatMap((st) => st.said.map(([m]) => m));
    assert.equal(race.length, G.FAIRY_RACE); assert.equal(new Set(race.map((st) => st.text)).size, G.FAIRY_RACE, race.map((st) => st.text).join(' | ')); assert.ok(moves.includes('jump') && moves.includes('crawl'));
    for (const st of race) { assert.ok(st.moves.every((m) => G.FAIRY_MOVES[m]) && /[!]$/.test(st.text), st.text); for (const [m, w] of st.said) assert.ok(st.text.includes(w), st.text); }
    if (grade >= 8) { assert.ok(race.some((st) => st.moves.length === 2 && st.text.includes(', then '))); assert.ok(race.some((st) => /^Don't (jump over|crawl under) the rope: (crawl under|jump over) it!$/.test(st.text))); }
    else assert.ok(race.every((st) => st.moves.length === 1 && !/Don't/.test(st.text)));
    const t = G.fairyToss(grade, rnd); assert.equal(new Set(t.pegs.map((p) => p.h)).size, 4); assert.ok(t.a >= 0 && t.a < 4 && t.text.includes(t.np));
    if (t.np === 'the tallest peg') assert.equal(t.pegs[t.a].h, 4); else if (t.np === 'the shortest peg') assert.equal(t.pegs[t.a].h, 1); else if (/between/.test(t.np)) { const [, a, b] = /between the (\w+) one and the (\w+) one/.exec(t.np); assert.deepEqual([t.pegs[t.a - 1].colour, t.pegs[t.a + 1].colour].sort(), [a, b].sort()); } else assert.ok(t.np.includes(t.pegs[t.a].colour));
    const h = G.fairyHop(grade, rnd); assert.equal(h.seq.length, grade >= 8 ? 4 : 3); assert.ok(h.seq.every((x, k) => k === 0 || x !== h.seq[k - 1])); for (const x of h.seq) assert.ok(h.text.includes(G.HOP_COLOURS[x]));
    const rings = i % 5, tell = G.fairyRetell(race, rings, h, rnd); assert.equal(tell.length, G.FAIRY_RETELL);
    for (const q of tell) { assert.equal(new Set(q.options).size, 3, q.options.join(' / ')); assert.ok(/\?$/.test(q.ask) && q.options.every((o) => /\.$/.test(o))); }
    const [q1, q2, q3] = tell, r1 = q1.options[q1.a], m1 = /^I (jumped over|crawled under) the (\w+(?: \w+)?)\.$/.exec(r1); assert.ok(m1 && race.some((st) => st.said.some(([m, w]) => w === m1[2] && (m === 'jump') === (m1[1] === 'jumped over'))), r1);
    assert.ok(q2.options[q2.a].startsWith(['No rings', 'One ring', 'Two rings', 'Three rings', 'Four rings'][rings] + ' landed')); assert.equal(q3.options[q3.a], `I hopped on the ${G.HOP_COLOURS[h.seq[0]]} one first.`); }
  // (22/12, turn 137) the retelling is about what the child DID: a wrong first hop, a play with no key pressed at all, a race half done
  const kinds = {}; let near = 0, asks = 0;
  for (const grade of [6, 8]) for (let i = 0; i < 400; i++) { const race = G.fairyRace(grade, rnd), said = race.flatMap((st) => st.said), h = G.fairyHop(grade, rnd), first = i % 5 - 1, moves = said.filter(() => rnd() < 0.4), tell = G.fairyRetell(race, i % 5, h, rnd, { moves, first });
    for (const q of tell) { asks += 1; assert.equal(new Set(q.options).size, 3, q.options.join(' / ')); assert.equal(q.notes[q.a], ''); assert.ok(q.notes.every((x, k) => (k === q.a) === (x === '')), 'every wrong option says why'); assert.ok(!/undefined|right peg|Zero/.test(q.ask + q.options.join() + q.notes.join()), q.options.join());
      const bag = (o) => o.toLowerCase().match(/[a-z]+/g), like = q.options.map((o, k) => q.options.reduce((sum, p2, j) => sum + (j === k ? 0 : bag(o).filter((x) => bag(p2).includes(x)).length), 0)); if (like[q.a] > Math.max(...like.filter((_, k) => k !== q.a))) near += 1;
      const forms = q.notes.filter((x) => /→/.test(x)).length; kinds[forms] = (kinds[forms] || 0) + 1; }
    const right = tell.map((q) => q.options[q.a]), act = moves.filter(([m]) => m === 'jump' || m === 'crawl');
    if (act.length) { const m1 = /^I (jumped over|crawled under) the ([\w ]+)\.$/.exec(right[0]); assert.ok(m1 && act.some(([m, w]) => w === m1[2] && (m === 'jump') === (m1[1] === 'jumped over')), right[0]); } else { const m1 = /^I saw a ([\w ]+)\.$/.exec(right[0]); assert.ok(m1 && said.some(([, w]) => w === m1[1]), right[0]); }
    for (const [k, o] of tell[0].options.entries()) if (k !== tell[0].a && !/→/.test(tell[0].notes[k])) assert.ok(!said.some(([, w]) => o.endsWith(` ${w}.`)), 'a wrong fact names nothing of the race: ' + o); assert.ok(!tell[0].options.some((o) => /under the puddle|over the table/.test(o)), tell[0].options.join());
    assert.equal(right[2], first >= 0 ? `I hopped on the ${G.HOP_COLOURS[first]} one first.` : `She called the ${G.HOP_COLOURS[h.seq[0]]} one first.`); }
  assert.deepEqual(Object.keys(kinds).sort(), ['0', '1', '2'], 'three patterns of wrong options'); assert.ok(near / asks < 0.6, 'the option most like the others is not always the right one: ' + near / asks);
  for (const w of ['rope', 'log', 'branch']) assert.equal(new Set(G.FAIRY_ORDERS.filter((o) => o[3] === w).map((o) => o[0])).size, 2, w + ' is jumped over or crawled under: the words must be read');
  assert.equal(G.FAIRY_TOTAL, 14); assert.ok(G.PRIZES.fairygames.score <= G.FAIRY_TOTAL && G.PRIZES.fairygames.of === G.FAIRY_TOTAL);
  assert.equal(G.wonPrize('candy', 999), false, 'only the lands\' own games have prizes'); assert.ok(RU.shopList('prize').length === 14 && RU.buy(Object.assign(S.newProfile('P', 6), { home: { items: ['gm_carpet'] } }), 'gm_carpet').ok === false);
});
test('explorers\' favours (27/11): one small favour for each land, fewer than Kit and Mai, counted from the moment it is taken', async () => {
  const C = await import('../src/core/crowd.js'), B = await import('../src/core/buddies.js');
  assert.equal(C.FAVOURS.length, 12); assert.ok(C.FAVOURS.length < B.QUESTS.length, 'fewer than the friends\' jobs'); assert.deepEqual(C.FAVOURS.map((f) => f.region), B.MAP_IDS);
  for (const b of C.BOTS) assert.equal(C.FAVOURS.filter((f) => f.who === b.id).length, 4, b.id);
  for (const f of C.FAVOURS) { assert.ok(C.TALLIES.includes(f.kind) && f.need > 0 && f.en && f.thanks && f.vi.includes(String(f.need)), f.id); assert.ok(/^[\x20-\x7e]+$/.test(f.en + f.thanks), f.id + ' plain English'); assert.ok(!Object.keys(B.COUNTERS).includes(f.kind), 'not what Kit and Mai already ask for'); }
  const p = S.newProfile('F', 6); assert.equal(C.favourState(p, 'minh').status, 'offer'); assert.equal(C.favourState(p, 'sora').status, 'none', 'Sora\'s first favour is at the sea'); assert.equal(C.favourTurnIn(p, 'minh'), null);
  C.count(p, 'bubble', 3); C.count(p, 'kill', 9); assert.deepEqual(p.tally, { bubble: 3 }); assert.equal(C.favourAccept(p, 'minh').id, 'fav1'); assert.equal(C.favourAccept(p, 'minh'), null);
  assert.deepEqual([C.favourState(p, 'minh').status, C.favourState(p, 'minh').got], ['active', 0], 'bubbles read before do not count'); C.count(p, 'bubble', 4); assert.equal(C.favourState(p, 'minh').got, 4); C.count(p, 'bubble'); assert.equal(C.favourState(p, 'minh').status, 'ready');
  const out = C.favourTurnIn(p, 'minh'); assert.ok(out.gold >= 10 && out.gold % 5 === 0 && out.gold <= B.turnIn(Object.assign(S.newProfile('K', 6), { kills: 99, buddy: { kit: 0, mai: 0, active: { kit: { id: B.QUESTS.find((q) => q.who === 'kit').id, base: 0 } }, met: {} } }), 'kit').gold, 'a favour pays less than a friend\'s job');
  assert.equal(C.favoursDone(p), 1); assert.equal(C.favourState(p, 'minh').status, 'none', 'the next one waits for the desert');
});
// (22/12, turn 137) The boards themselves, run without a browser: ui/landgames.js draws on a made-up canvas, speech.js talks to a made-up reader.
const fakeCanvas = () => { const said = []; return { said, ctx: new Proxy({}, { get: (o, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 8 }) : k === 'fillText' ? (s) => said.push(String(s)) : k in o ? o[k] : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } }) }; };
test('turn 137: the four story games played on a made-up board (results, double presses, leaving at the score, the finished story, help and flags)', async () => {
  const L4 = await import('../src/ui/landgames.js'), { Arcade } = await import('../src/ui/arcade.js'), SP = await import('../src/ui/speech.js'), G = await import('../src/core/landgames.js');
  const rnd = (() => { let a = 77; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })(), run = (g, sec, dt = 0.05) => { const f = fakeCanvas(); for (let t = 0; t < sec; t += dt) { g.update(dt); g.info(); } g.draw(f.ctx, 560, 560, 1); return f.said; };
  const KEY = { jump: 'ArrowUp', crawl: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
  for (const grade of [6, 8]) {
    { const g = L4.rescueGame(rnd, grade); for (let n = 0; n < 6; n++) { run(g, 0.05); assert.equal(SP.lastSaid(), SP.clean(g.q.text)); g.key('Digit' + (n === 2 ? (g.q.a + 1) % 3 + 1 : g.q.a + 1)); assert.equal(SP.lastSaid(), G.rescueSay(g.q.id, n === 2 ? 'wrong' : 'right')); run(g, n === 2 ? 2.7 : 1.2); }
      assert.ok(g.over); assert.equal(g.done(), null); run(g, 1.3); const r = g.done(); assert.deepEqual([r.id, r.score, r.right, r.asked], ['rescue', 5, 5, 6]); }
    { const g = L4.dreamGame(rnd, grade); run(g, 0.1); for (let st = 0; st < 2; st++) { for (let k = 0; k < 4; k++) { g.key('Digit' + (g.q.a + 1)); run(g, 1.1); }
        assert.ok(g.hold > 0, 'the finished story stays'); const seen = run(g, 0.6).join(' '); for (const w of g.q.right.split(' ')) assert.ok(seen.includes(w)); assert.ok(seen.includes('Next')); g.key('Digit1'); assert.ok(g.hold > 0, 'only Space, Enter or the button turns the page'); if (st === 0) { g.key('Space'); assert.equal(g.hold, 0); run(g, 1.3); } }
      assert.ok(g.over); assert.equal(g.done(), null, 'not before the page is turned'); run(g, 10); const r = g.done(); assert.deepEqual([r.score, r.right, r.asked], [8, 8, 8], 'the page turns by itself after a while'); }
    { const g = L4.shroomGame(rnd, grade); let taps = 0; run(g, 0.05); while (!g.over && taps++ < 20) { g.key('Digit' + (g.q.a + 1)); run(g, 2.7); } run(g, 1.3); assert.equal(g.done().score, 5, 'always tapping the named mushroom is not enough for the lamp'); }
    { const g = L4.fairyGame(rnd, grade), helps = new Set(); let guard = 0; run(g, 1.7);
      while (!g.over && guard++ < 60) { helps.add(g.help); const ph = ['race', 'toss', 'hop', 'retell'][g.ph];
        if (ph === 'race') { for (const m of g.q.moves) { g.key(KEY[m]); g.key(KEY[m]); } assert.ok(g.shown && g.shown.ok, 'a double press is one press'); }
        else if (ph === 'toss') { g.aim = (g.q.a + 0.5) / 4; g.key('Space'); run(g, 0.7); assert.ok(g.shown.ok); }
        else if (ph === 'hop') { for (const i of g.q.seq) { g.key('Digit' + (i + 1)); g.key('Digit' + (i + 1)); } assert.ok(g.shown && g.shown.ok); }
        else { const wrong = g.k === 1; g.key('Digit' + ((g.q.a + (wrong ? 1 : 0)) % 3 + 1)); if (wrong) assert.ok(run(g, 0.05).join(' ').includes(g.q.notes[g.pick]), 'a mistake says why'); }
        run(g, g.shown && !g.shown.ok ? 4.1 : 1.1); if (g.pause > 0) run(g, 1.7); }
      assert.equal(helps.size, 4, 'one help for each stage'); assert.ok([...helps].every((x) => x.length < 240)); run(g, 1.5); const r = g.done(); assert.deepEqual([r.score, r.right, r.asked], [13, 9, 10]); }
    { const g = L4.fairyGame(rnd, grade); run(g, 1.7); const want = g.q.moves[0], bad = Object.keys(KEY).find((m) => !g.q.moves.includes(m)); g.key(KEY[bad]); assert.ok(run(g, 0.05).some((x) => x.startsWith('✔ ' + G.FAIRY_MOVES[want][1])), 'the right order is written'); run(g, 4.1); assert.equal(g.did.moves.length, 0); run(g, 12); assert.ok(g.k >= 1);
      const g2 = L4.fairyGame(rnd, grade); run(g2, 1.7); run(g2, 11.2); assert.ok(run(g2, 0).some((x) => x.includes('Too slow')) || g2.k === 1); }
  }
  // leaving: during the score the result is kept, in the middle there is none; the arrow pad and the clock of the parent read the flags
  const left = [], ar = Object.create(Arcade.prototype), node = { classList: { add() {} } }; ar.el = node; ar.onFinish = (g, r) => left.push(r);
  { const g = L4.rescueGame(rnd, 6); for (let n = 0; n < 6; n++) { run(g, 0.05); g.key('Digit' + (g.q.a + 1)); run(g, 1.2); } ar.game = g; ar.key('Escape'); assert.equal(left[0].score, 6); assert.equal(ar.game, null); }
  { const g = L4.dreamGame(rnd, 6); run(g, 0.1); for (let st = 0; st < 2; st++) { for (let k = 0; k < 4; k++) { g.key('Digit' + (g.q.a + 1)); run(g, 1.1); } if (!st) { run(g, 0.6); g.key('Enter'); run(g, 1.3); } } ar.game = g; ar.quit(); assert.equal(left[1].score, 8, 'also while the last story is still on its page'); }
  { const g = L4.shroomGame(rnd, 6); run(g, 0.05); ar.game = g; ar.key('KeyR'); assert.equal(SP.lastSaid(), SP.clean(g.q.text)); ar.key('Escape'); assert.equal(left[2], null, 'in the middle: nothing'); }
  for (const g of [L4.rescueGame(), L4.dreamGame(), L4.shroomGame(), L4.fairyGame()]) assert.ok(g.tap && g.hear && ['reading', 'listening'].includes(g.learn), g.title);
  for (const g of [L4.bazaarGame(), L4.slideGame(), L4.runeGame(), L4.robotGame()]) assert.equal(g.learn, 'reading', g.title); assert.equal(L4.mineGame().learn, undefined); assert.equal(L4.balloonGame().learn, undefined);
  { const g = L4.slideGame(rnd); run(g, 60); assert.ok(g.over); const r = g.done(); assert.ok(r.asked >= 3 && r.asked <= 12 && r.right <= r.asked); }
  const m = srcOf('main.js'); assert.ok(m.includes('Save.recordGame(profile,') && m.includes('study: !!(arcade && arcade.game && arcade.game.learn)') && m.includes('arcade?.game?.tap') && m.includes('record && res.score > 0'));
});
test('turn 137: the second press of a double click on an answer read aloud does not answer the next question', async () => {
  const L4 = await import('../src/ui/landgames.js'), run = (g, sec) => { for (let t = 0; t < sec - 1e-9; t += 0.05) g.update(0.05); };
  const read = (g) => { assert.ok(g.shown && !g.shown.ok); g.shown.t = g.shown.min + 2; run(g, g.shown.min + 0.1); };      // two seconds more than the minimum, as when the sentence is being read aloud
  const twoClicks = (g, press, name) => { const n = () => [g.ph, g.k, g.n].join(); assert.ok(g.shown.min <= 0 && g.shown.t > 0, name + ': still being read'); const at = n(); press(); run(g, 0.1); assert.notEqual(n(), at, name + ': the click goes on'); assert.equal(g.shown, null); press(); assert.equal(g.shown, null, name + ': the second click answers nothing'); assert.ok(!g.fly && !(g.got && g.got.length)); };
  for (const grade of [6, 8]) {
    { const g = L4.rescueGame(Math.random, grade), at = (i) => [30 + i * 172 + 70, 440]; run(g, 0.05); const w = (g.q.a + 1) % 3; g.click(...at(w)); read(g); twoClicks(g, () => g.click(...at(w)), 'rescue'); run(g, 0.6); g.click(...at(g.q.a)); assert.ok(g.shown && g.shown.ok, 'half a second later a press counts again');
      const g2 = L4.rescueGame(Math.random, grade), k2 = () => 'Digit' + ((g2.q.a + 1) % 3 + 1); run(g2, 0.05); g2.key(k2()); read(g2); while (g2.shown) run(g2, 0.05); assert.equal(g2.n, 1); g2.key(k2()); assert.equal(g2.shown, null, 'a click that comes just after the answer has gone by itself is not an answer');
      const g3 = L4.rescueGame(Math.random, grade); run(g3, 0.05); g3.key('Digit' + (g3.q.a + 1)); run(g3, 1.2); g3.key('Digit' + (g3.q.a + 1)); assert.equal(g3.saved, 2, 'without a reader nothing waits'); }
    { const g = L4.dreamGame(Math.random, grade), at = (i) => [280, 352 + i * 62 + 27]; run(g, 0.05); for (let k = 1; k < 4; k++) { const w = (g.q.a + 1) % 3; g.click(...at(w)); read(g); twoClicks(g, () => g.click(...at(w)), 'dream'); assert.equal(g.k, k + 1); run(g, 0.6); } }
    { const g = L4.shroomGame(Math.random, grade), bad = () => g.key(g.q.says ? 'Space' : 'Digit' + (g.q.a + 1)); run(g, 0.05); bad(); read(g); twoClicks(g, bad, 'shroom'); }
    { const g = L4.fairyGame(Math.random, grade); run(g, 1.7); while (g.ph < 1) { for (const m of g.q.moves) g.key({ jump: 'ArrowUp', crawl: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[m]); while (g.shown) run(g, 0.05); } run(g, 1.7); g.aim = ((g.q.a + 1) % 4 + 0.5) / 4; g.click(280, 300); run(g, 0.7); read(g); twoClicks(g, () => g.click(280, 300), 'ring toss'); run(g, 0.6); g.click(280, 300); assert.ok(g.fly); }
  }
});
test('turn 137: the voice (the switch rules what the game reads by itself, an answer waits for its sentence, no Vietnamese voice reads English, a closed board is silent)', async () => {
  const was = { s: globalThis.speechSynthesis, u: globalThis.SpeechSynthesisUtterance }, log = []; let voices = [];
  globalThis.speechSynthesis = { getVoices: () => voices, addEventListener() {}, cancel: () => log.push('cancel'), speak: (u) => log.push(u.text) }; globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  try {
    const SP = await import('../src/ui/speech.js'), L4 = await import('../src/ui/landgames.js'), { Arcade } = await import('../src/ui/arcade.js'), run = (g, sec) => { for (let t = 0; t < sec; t += 0.05) g.update(0.05); };
    const spoken = () => log.filter((x) => x !== 'cancel');
    assert.equal(SP.noEnglishVoice(), false, 'nothing is known before the voices are there'); assert.equal(SP.voiceOn(), true);
    voices = [{ name: 'Microsoft An', lang: 'vi-VN' }]; assert.equal(SP.noEnglishVoice(), true); assert.equal(SP.voiceOn(), false); assert.equal(SP.voiceWanted(), true); log.length = 0; SP.speak('Hello', true); let went = 0; SP.speakThen('Hello', () => { went += 1; }); assert.deepEqual([spoken().length, went, SP.readTime('Hello there', true)], [0, 1, 0]);
    // a voice is added while the list is read again
    const SP2 = await import('../src/ui/speech.js?english'); voices = [{ name: 'Microsoft An', lang: 'vi-VN' }, { name: 'Microsoft Zira', lang: 'en-US' }]; assert.equal(SP2.noEnglishVoice(), false); assert.ok(SP2.readTime('Everyone is safe on the high hill!') > 2.5 && SP2.readTime('Good!') < 1.2);
    assert.ok(srcOf('main.js').includes("localStorage.setItem('eq-voice-told', '1')") && srcOf('main.js').includes('VOICE_STEPS') && /English \(United States\)/.test(SP.VOICE_STEPS));
    log.length = 0; const ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = () => log.push('finish'); ar.game = L4.rescueGame(Math.random, 6); ar.key('Escape'); assert.deepEqual(log, ['cancel', 'finish'], 'the voice stops before the result is told');
    // the switch
    const src = srcOf('ui/landgames.js'); assert.equal([...src.matchAll(/speak\([^;]*?, true/g)].length, 1, 'only the line asked for again is read when reading aloud is off');
  } finally { globalThis.speechSynthesis = was.s; globalThis.SpeechSynthesisUtterance = was.u; if (!was.s) delete globalThis.speechSynthesis; if (!was.u) delete globalThis.SpeechSynthesisUtterance; }
});
test('land games, the second three (27/11): runes make the sentence, balloon rows hold the next letter, robot orders have one answer', async () => {
  const G = await import('../src/core/landgames.js');
  const rnd = (() => { let a = 11; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  assert.ok(G.RUNES.length >= 12); for (const s of G.RUNES) { const n = s.split(' ').length; assert.ok(n >= 5 && n <= 8 && /^[A-Z].*[.?]$/.test(s) && /^[\x20-\x7e]+$/.test(s), s); }
  const order = G.runeOrder(rnd); assert.equal(new Set(order).size, G.RUNES.length);
  for (let k = 0; k < 60; k++) { const r = G.runeRound(k, order, rnd); assert.equal(r.words.join(' '), r.text); assert.deepEqual([...r.tiles].sort(), [...r.words].sort()); assert.notEqual(r.tiles.join(' '), r.text, 'mixed up'); }
  const cards = [{ id: 'a', word: 'School', vi: 'trường' }, { id: 'b', word: 'ice cream', vi: 'kem' }, { id: 'c', word: 'pen', vi: 'bút' }]; const few = G.balloonWords(cards, rnd); assert.equal(few.length, G.BALLOON_N); assert.ok(few.every((w) => /^[a-z]{3,8}$/.test(w.word) && w.vi)); assert.ok(few.some((w) => w.word === 'school') && !few.some((w) => / /.test(w.word)), 'plain unit words are used, phrases are not');
  const many = Array.from({ length: 9 }, (_, i) => ({ id: 'w' + i, word: 'word' + 'abcdefghi'[i], vi: 'x' })); assert.ok(G.balloonWords(many, rnd).every((w) => w.id), 'enough unit words: only the unit\'s');
  for (const [word] of G.BALLOON_WORDS) for (let i = 0; i < word.length; i++) { const row = G.balloonRow(word, i, rnd); assert.equal(row.letters[row.a], word[i]); assert.equal(new Set(row.letters).size, 3); assert.equal(new Set(row.cols).size, 3); assert.ok(row.cols.every((c) => c >= 0 && c < G.BALLOON_COLS)); }
  for (let i = 0; i < 300; i++) { const k = i % G.ROBOT_ROUNDS, o = G.robotOrder(k, rnd), w = o.want; assert.ok(G.ROBOT_PARTS.every((p) => G.ROBOT_COLOURS.includes(w[p])), o.text); assert.notEqual(w.head, w.legs); assert.ok(G.robotRight(w, { ...w }) && !G.robotRight(w, { ...w, body: '' }));
    assert.ok(o.text.includes(w.head) && o.text.includes(w.legs) && !/undefined/.test(o.text), o.text); if (k < 2) assert.ok(o.text.includes(`${w.body} body`)); else if (k < 4) assert.ok(/same colour as the (head|legs)/.test(o.text) && (w.body === w.head || w.body === w.legs)); else { assert.ok(o.text.includes(`If the head is ${w.head}, the body is ${w.body}.`)); const other = /If the head is (\w+), the body is (\w+)\. The legs/.exec(o.text); assert.ok(other && other[1] !== w.head, 'the second if is about another head: ' + o.text); } }
});
test('(22/12, turn 138) the guest game of the week: one of the four new games in the village, changing on Monday, its prize still won at home', async () => {
  const G = await import('../src/core/landgames.js'), W = await import('../src/core/world.js'), { LAND_GAMES } = await import('../src/core/regions/lands.js'), LY = await import('../src/core/layout.js'), { findPath } = await import('../src/core/nav.js');
  const day = (y, m, d, h = 12) => new Date(y, m - 1, d, h); assert.equal(G.weekNo(day(2026, 12, 21, 0)), G.weekNo(day(2026, 12, 27, 23)), 'Monday to Sunday is one week'); assert.equal(G.weekNo(day(2026, 12, 28, 0)), G.weekNo(day(2026, 12, 27, 23)) + 1, 'a new one on Monday');
  assert.equal(G.weekNo(day(2027, 1, 4)), G.weekNo(day(2026, 12, 28)) + 1, 'the new year does not break the row'); const w = G.weekNo(day(2026, 12, 22)); assert.equal(G.guestOf(w), 'rescue'); assert.equal(new Set([0, 1, 2, 3].map((k) => G.guestOf(w + k))).size, 4, 'all four in four weeks'); assert.equal(G.guestOf(w + 4), G.guestOf(w));
  for (const id of G.GUESTS) { const land = W.mapById(G.GUEST_LAND[id]); assert.ok(land && G.PRIZES[id], id); assert.ok(LAND_GAMES.some((x) => x.game === id && x.region === land.region) || srcOf('core/hosts.js').includes(`game: '${id}', region: '${land.region}'`), id + ' has its host in that land');
    const p = G.PRIZES[id], yes = G.guestNote(id, p.score, false, 'món quà', land), no = G.guestNote(id, p.score - 1, false, 'món quà', land); assert.ok(yes.includes('đã đủ điểm') && yes.includes(`cấp ${land.lv[0]}`), yes); assert.ok(no.includes(`${p.score}/${p.of}`) && no.includes(`được ${p.score - 1}.`), no); assert.equal(G.guestNote(id, p.score, true, 'món quà', land), ''); }
  const H = await import('../src/core/hosts.js'), { lookKey } = await import('../src/core/hostlooks.js'), files = G.GUESTS.map((id) => lookKey(H.STARTS.find((s) => s.game === id && !s.guest).host)); assert.equal(new Set(files).size, 4, 'four guests, four different people (file and colours): ' + files);
  const was = LY.NAME; LY.setRegion('village'); try { const [x, z] = G.GUEST_AT; assert.ok(LY.walkable(x, z, 1.4) && findPath(LY.SPAWN.x, LY.SPAWN.z, x, z), 'free ground'); for (const [a, b] of [[4, 27], [18.4, 19.2], [2.6, 7.6], [-9.4, 24.8], [9.5, 21.2], [-3.6, 7.6], [LY.SPAWN.x, LY.SPAWN.z]]) assert.ok(Math.hypot(a - x, b - z) > 4.8, `${a},${b}`); assert.ok(Math.hypot(x + 0.9 + 4, z - 0.9 - 16) > 1.6, 'the sign is clear of the street lamp at (-4, 16)'); } finally { LY.setRegion(was); }
  assert.deepEqual(G.GUESTS.map((id) => G.guestHello(W.mapById(G.GUEST_LAND[id])).split('!')[0]), ['Hello from the Forest of Memories', 'Hello from Volcano Valley', 'Hello from Fairy Isle', 'Hello from the Dream Kingdom']);
  const m = srcOf('main.js'); assert.ok(/if \(!g\.guest && LandGames\.wonPrize\(res\.id, res\.score\)\)/.test(m), 'no prize for a guest game'); assert.ok(m.includes('profile.guestSeen !== GUEST.week'), 'told once a week, old saves without the field too');
});
test('(22/12, turn 137) reading aloud: a board game reads by force only when the child asks to hear a line again', () => {
  for (const f of ['fish', 'cafe', 'salon', 'style', 'race3d', 'landgames', 'arcade']) for (const l of srcOf(`ui/${f}.js`).split('\n')) if (/speak\([^;]*, true[,)]/.test(l)) assert.ok(/const (say|again) = /.test(l), `${f}: ${l.trim().slice(0, 120)}`);
  for (const f of readdirSync(new URL('../src/ui/deep/', import.meta.url))) assert.ok(!/speak\(/.test(srcOf('ui/deep/' + f)), `ui/deep/${f}: the deeper games read aloud with say() and again() of ui/landgames.js only`); assert.ok(!/speak\(/.test(srcOf('ui/levels.js')));
});
test('no code hides behind a // comment in the middle of a line (27/11: the mini games\' signs and hosts vanished this way)', async () => {
  const fs = await import('node:fs'), path = await import('node:path'), root = (await import('node:url')).fileURLToPath(new URL('../src/', import.meta.url)), files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (f.endsWith('.js')) files.push(f); } }; walk(root);
  const bad = [];
  for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((line, n) => {
    const m = /(?<![:'"`/])\/\/(?!\/)(.*)$/.exec(line); if (!m) return; const c = m[1];
    if (/;\s*(for|if|const|let|return|this\.|[A-Za-z_.]+\s*\()\s*/.test(c) && /[;{}]\s*(\/\/.*)?$/.test(c)) bad.push(`${path.relative(root, f)}:${n + 1}`);
  });
  assert.deepEqual(bad, [], 'a comment that swallows statements: move it to the end of the line');
  const mg = fs.readFileSync(path.join(root, 'game/minigames.js'), 'utf8'); assert.ok(/\n[^\n/]*for \(const g of Object\.values\(this\.roots\)\) this\.root\.add\(g\)/.test(mg), 'the mini games\' groups are added to the scene');
  const mainJs = fs.readFileSync(path.join(root, 'main.js'), 'utf8'), land = mainJs.slice(mainJs.indexOf('function interactTarget')); assert.ok(/if \(isLand\(L\.NAME\)\) \{[\s\S]*?for \(const f of \[mini, wild, chests, spots\]\)/.test(land.slice(0, land.indexOf("if (L.NAME === 'forest')"))), 'the game masters of maps 4-12 answer to E');
});

// (27/11, turn 69) playing together: the rules both the game and the room server use (core/net.js), and the room itself (net/online.js) on a made-up line
test('online play: codes, cleaning of everything a client may send, and the sender', async () => {
  const N = await import('../src/core/net.js');
  let k = 0; const code = N.newCode(() => (k++ * 0.137) % 1); assert.equal(code.length, N.CODE_LEN); assert.equal(N.cleanCode(code), code);
  for (let i = 0; i < 200; i++) assert.equal(N.cleanCode(N.newCode()).length, N.CODE_LEN, 'every new code is a good code');
  assert.equal(N.cleanCode(' abc-234 '), 'ABC234'); for (const bad of ['', 'ABC23', 'ABC2345', 'ABCO23', 'ABCI23', 'ABC023', 'ABC123', 'AB<234', null, 123456]) assert.equal(N.cleanCode(bad), '', String(bad));
  assert.equal(N.roomUrl('https://eq.example.workers.dev/', 'abc234'), 'wss://eq.example.workers.dev/room/ABC234'); assert.equal(N.roomUrl('ws://127.0.0.1:8787', 'ABC234'), 'ws://127.0.0.1:8787/room/ABC234');
  for (const bad of ['', 'eq.workers.dev', 'https://a.dev/path', 'javascript://x', 'https://a b.dev']) assert.equal(N.roomUrl(bad, 'ABC234'), '', bad); assert.equal(N.roomUrl('https://a.dev', 'nope'), '');
  assert.equal(N.cleanName('  An   <b>Nguyễn</b> 😀 '), 'An bNguyễnb'); assert.equal(N.cleanName('x'.repeat(40)).length, 16); assert.equal(N.cleanName('<>'), 'Friend'); assert.equal(N.cleanName(null), 'Friend');
  const look = N.cleanLook({ a: 'robot', k: 'green', s: 'mohawk', h: '#FF0000', t: 'red', b: '#12345', ct: 'hoodie', cb: 'kilt', evil: '<script>' });
  assert.deepEqual(look, { a: 'ngoc', k: 'light', s: 'short', h: '#ff0000', t: null, b: null, f: null, ct: 'hoodie', cb: null, cd: null }, 'a look keeps only known kinds and real colours');
  assert.deepEqual(N.cleanMove({ x: '12.3456', z: 1e9, h: NaN, y: -99, a: 2.4, more: 1 }), { x: 12.35, z: 600, h: 0, y: -7, a: 2 });
  assert.equal(N.animName(N.animCode('Run')), 'Run'); assert.equal(N.animName(N.animCode('Backflip')), 'Idle'); assert.equal(N.animName(999), 'Idle');
  // messages: only the five kinds, each cleaned; no way to send words of one's own
  assert.equal(N.cleanMsg(null), null); assert.equal(N.cleanMsg({ t: 'chat', text: 'hi' }), null); assert.equal(N.cleanMsg({ t: 'hi', v: N.PROTO + 1, n: 'A' }), null);
  assert.deepEqual(N.cleanMsg({ t: 'hi', v: N.PROTO, n: 'An', lv: 300, r: 'moon', look: null, text: 'free' }), { t: 'hi', n: 'An', lv: 99, look: N.cleanLook(null), r: 'village' });
  assert.deepEqual(N.cleanMsg({ t: 's', k: 2, text: 'my own words' }), { t: 's', k: 2 }); for (const bad of [-1, N.PHRASES.length, 1.5, '2', null]) assert.equal(N.cleanMsg({ t: 's', k: bad }), null);
  assert.deepEqual(N.cleanMsg({ t: 'r', r: 'home' }), { t: 'r', r: 'home' }); assert.equal(N.cleanMsg({ t: 'u', lv: 0, look: {} }).lv, 1);
  for (const m of [{ t: 'hi', v: N.PROTO, n: 'A', lv: 1, look: {}, r: 'city' }, { t: 'm', x: 1, z: 2, h: 3, y: 1, a: 1 }]) assert.ok(JSON.stringify(N.cleanMsg(m)).length < N.MSG_MAX);
  assert.ok(N.PHRASES.length >= 12); for (const p of N.PHRASES) { assert.ok(/^[A-Z][A-Za-z' ,]+[.!?]$/.test(p.en), p.en); assert.ok(p.vi.length > 2); if (p.anim) assert.ok(N.ANIMS.includes(p.anim)); }
  assert.equal(new Set(N.PHRASES.map((p) => p.en)).size, N.PHRASES.length);
  for (const r of Object.keys((await import('../src/core/save.js')).MAP_NO)) assert.ok(N.REGIONS.includes(r), 'every land can be named: ' + r);
  // the sender: nothing while standing still, a place when it changed, a sign of life now and then
  const at = { x: 1, z: 1, h: 0, y: 0, a: 0 }; assert.equal(N.shouldSend(null, at, 0), true);
  const last = { ...at, at: 1000 }; assert.equal(N.shouldSend(last, at, 1500), false, 'standing still sends nothing'); assert.equal(N.shouldSend(last, { ...at, x: 1.5 }, 1050), false, 'never faster than SEND_MS');
  assert.equal(N.shouldSend(last, { ...at, x: 1.5 }, 1000 + N.SEND_MS), true); assert.equal(N.shouldSend(last, { ...at, a: 1 }, 1300), true); assert.equal(N.shouldSend(last, { ...at, y: 0.5 }, 1300), true); assert.equal(N.shouldSend(last, at, 1000 + N.STILL_MS), true);
  const p = { x: 0, z: 0, h: 0, y: 3.1 }; N.glide(p, { x: 2, z: 0, h: 0, y: -3.1 }, 0.1); assert.ok(p.x > 0.5 && p.x < 2); assert.ok(p.y > 3.1, 'turns the short way round');
  N.glide(p, { x: 100, z: 0, h: 1, y: 0 }, 0.016); assert.equal(p.x, 100, 'a far jump is a jump');
  assert.ok(N.closeText(N.CLOSE.full).includes(String(N.ROOM_MAX))); assert.ok(N.closeText(1006).length > 10);
  // a full day of four children moving all the time stays inside the free plan (100,000 requests a day; 20 messages in = 1 request)
  const perHour = 3600000 / N.SEND_MS; assert.ok(4 * 4 * perHour / 20 < 100000 * 0.5, 'four children, four hours, always moving: under half the daily allowance');
});
test('online play: the room on a made-up line (join, friends, lines, lands, leaving)', async () => {
  const N = await import('../src/core/net.js'), { Online } = await import('../src/net/online.js');
  const socks = []; const realWS = globalThis.WebSocket;
  globalThis.WebSocket = class { constructor(url) { this.url = url; this.readyState = 0; this.sent = []; socks.push(this); } send(t) { this.sent.push(JSON.parse(t)); } close(code) { this.readyState = 3; if (this.onclose) this.onclose({ code: code || 1000 }); }
    open() { this.readyState = 1; this.onopen(); } get(m) { this.onmessage({ data: JSON.stringify(m) }); } };
  try {
    const peers = { map: new Map(), region: '', get list() { return [...this.map.values()]; }, get(id) { return this.map.get(id) || null; }, setRegion(r) { this.region = r; }, add(p) { this.map.set(p.id, { ...p }); }, remove(id) { this.map.delete(id); }, clear() { this.map.clear(); },
      move(id, at) { const p = this.map.get(id); if (p) p.at = at; }, enter(id, r) { const p = this.map.get(id); if (p) p.r = r; }, card(id, lv, look) { const p = this.map.get(id); if (p) { p.lv = lv; p.look = look; } }, say(id, text) { const p = this.map.get(id); if (p) p.said = text; } };
    const toasts = [], spoken = []; let server = '', region = 'village', lv = 5, place = { x: 1, z: 2, h: 0, y: 0, a: 0 };
    const on = new Online({ server: () => server, region: () => region, me: () => ({ n: 'An', lv, look: N.cleanLook({}), r: region }), place: () => place, peers, toast: (t) => toasts.push(t), speak: (t) => spoken.push(t), act() {}, changed() {} });
    assert.equal(on.ready, false); assert.equal(on.join('ABC234'), false, 'no address: no line'); assert.equal(socks.length, 0);
    server = 'https://room.example.workers.dev'; assert.equal(on.join('abc'), false); assert.ok(on.note.includes('6')); assert.equal(socks.length, 0, 'a bad code opens nothing');
    assert.equal(on.join('abc234'), true); const ws = socks[0]; assert.equal(ws.url, 'wss://room.example.workers.dev/room/ABC234'); assert.equal(on.state, 'connecting');
    ws.open(); assert.deepEqual(ws.sent[0], { t: 'hi', v: N.PROTO, n: 'An', lv: 5, look: N.cleanLook({}), r: 'village' }); assert.equal(on.send, undefined);
    ws.get({ t: 'you', id: 2, max: 8, list: [{ id: 1, n: '<Bình>', lv: 9, look: { a: 'hero' }, r: 'village', at: { x: 5, z: 5, h: 0, y: 0, a: 0 } }] });
    assert.equal(on.on, true); assert.equal(on.friends.length, 1); assert.equal(on.friends[0].n, 'Bình', 'names are cleaned on arrival too'); assert.equal(on.friends[0].here, true);
    on.tick(1000); assert.equal(ws.sent.filter((m) => m.t === 'm').length, 1); on.tick(1100); on.tick(2000); assert.equal(ws.sent.filter((m) => m.t === 'm').length, 1, 'standing still: one message');
    place = { ...place, x: 3 }; on.tick(2200); assert.equal(ws.sent.filter((m) => m.t === 'm').length, 2);
    ws.get({ t: 'in', p: { id: 3, n: 'Chi', lv: 2, look: {}, r: 'forest' } }); assert.equal(on.friends.length, 2); on.tick(2300); assert.equal(ws.sent.filter((m) => m.t === 'm').length, 3, 'a newcomer is told where this child stands');
    ws.get({ t: 's', id: 1, k: 3 }); assert.equal(peers.get(1).said, N.PHRASES[3].en); assert.ok(toasts.at(-1).includes('Bình') && toasts.at(-1).includes(N.PHRASES[3].en)); assert.equal(spoken.at(-1), N.PHRASES[3].en);
    const nt = toasts.length; ws.get({ t: 's', id: 1, k: 999 }); ws.get({ t: 's', id: 77, k: 1 }); ws.get({ t: 'chat', text: 'x' }); assert.equal(toasts.length, nt, 'unknown lines and strangers are ignored');
    assert.equal(on.say(0, 10000), true); assert.equal(on.say(1, 10100), false, 'not two lines at once'); assert.equal(on.say(1, 10000 + N.SAY_GAP), true); assert.deepEqual(ws.sent.filter((m) => m.t === 's').map((m) => m.k), [0, 1]);
    region = 'forest'; on.tick(20000); assert.deepEqual(ws.sent.filter((m) => m.t === 'r').pop(), { t: 'r', r: 'forest' }); assert.equal(peers.region, 'forest'); assert.equal(on.friends.find((f) => f.id === 3).here, true); assert.equal(on.friends.find((f) => f.id === 1).here, false);
    lv = 6; on.tick(30000); assert.equal(ws.sent.filter((m) => m.t === 'u').pop().lv, 6, 'a new level is told');
    ws.get({ t: 'out', id: 1 }); assert.equal(on.friends.length, 1);
    ws.close(1006); assert.equal(on.state, 'retry'); assert.equal(on.friends.length, 0, 'a dropped line empties the room until it is back');
    on.leave(); assert.equal(on.state, 'off'); assert.equal(on.code, '');
    on.join('ABC234'); socks.at(-1).open(); socks.at(-1).close(N.CLOSE.full); assert.equal(on.state, 'failed'); assert.ok(on.note.includes(String(N.ROOM_MAX)), 'a full room says so');
    on.leave();
  } finally { globalThis.WebSocket = realWS; }
});

// (27/11) the world map shows the levels a land is really played at: each land starts where the one before it ends
test('world map: the levels shown for a land start at the top level of the land before it', async () => {
  const W = await import('../src/core/world.js'), byNo = [...W.MAPS].sort((a, b) => a.no - b.no);
  assert.deepEqual(W.levelsOf(W.mapById('village')), [1, 5]); assert.deepEqual(W.levelsOf(W.mapById('desert')), [20, 25]); assert.deepEqual(W.levelsOf(W.mapById('mountain')), [25, 30]); assert.deepEqual(W.levelsOf(W.mapById('ruins')), [30, 35]); assert.deepEqual(W.levelsOf(W.mapById('dream')), [65, 70]);
  for (let i = 1; i < byNo.length; i++) { const [lo, hi] = W.levelsOf(byNo[i]); assert.equal(lo, W.levelsOf(byNo[i - 1])[1], byNo[i].id + ' starts where ' + byNo[i - 1].id + ' ends'); assert.ok(hi > lo); }
});

// (27/11, turn 72) the parent's review notes (F1 panel of the admin): kept with their place, exported as one file, read back
test('review notes: a note keeps its place, the list survives a full storage, the file reads back, the text is plain', async () => {
  const N = await import('../src/core/notes.js');
  const mem = (() => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; })();
  assert.deepEqual(N.load(mem), []);
  const list = [], shot = 'data:image/jpeg;base64,' + 'A'.repeat(4000);
  const a = N.add(list, { kind: 'vfx', level: 'must', text: '  Quả cầu lửa nhỏ quá, cho to gấp đôi  ', where: { region: 'village', land: 'Làng Khởi Đầu', x: 66.04, z: 30.26, spell: 'fireball', mob: 'Red Slime (cấp 4, cách 5 m)', quality: 'medium', evil: '<script>' }, shot }, new Date('2026-11-27T10:00:00Z'));
  const b = N.add(list, { kind: 'nope', level: 'nope', text: 'Câu này sai chính tả', where: { region: 'desert', dialog: 'Zara: Welcom to the desert!', picked: 'Welcom to the desert! [#dialog]' } });
  assert.equal(N.add(list, { text: '   ' }), null, 'an empty note is not kept'); assert.equal(list.length, 2);
  assert.equal(a.id, 1); assert.equal(b.id, 2); assert.equal(a.text, 'Quả cầu lửa nhỏ quá, cho to gấp đôi'); assert.equal(a.where.x, 66); assert.equal(a.where.z, 30.3); assert.equal(a.where.evil, undefined); assert.equal(a.at, '2026-11-27T10:00:00.000Z');
  assert.equal(b.kind, 'other'); assert.equal(b.level, 'must'); assert.equal(b.shot, '');
  assert.equal(N.cleanNote({ text: 'x', shot: 'javascript:alert(1)' }).shot, '', 'only a picture is kept as a picture'); assert.equal(N.cleanNote({ text: 'x', shot: 'data:image/png;base64,' + 'A'.repeat(500000) }).shot, '', 'a huge picture is dropped');
  const line = N.whereLine(a.where); assert.ok(line.includes('Làng Khởi Đầu (66, 30.3)') && line.includes('chiêu: fireball') && line.includes('Red Slime'), line);
  assert.ok(N.whereLine(b.where).includes('Welcom to the desert'));
  assert.deepEqual(N.save(list, mem), { ok: true, dropped: 0 }); const back = N.load(mem); assert.equal(back.length, 2); assert.equal(back[0].shot, shot); assert.equal(back[1].where.picked, 'Welcom to the desert! [#dialog]');
  assert.deepEqual(N.here(list, 'desert').map((n) => n.id), [2]);
  // a storage that only takes 3000 characters: the picture goes, the words stay
  const small = { getItem: () => null, setItem(k, v) { if (v.length > 3000) throw new Error('quota'); this.v = v; } }; const r = N.save(list, small); assert.equal(r.ok, true); assert.equal(r.dropped, 1); assert.equal(list[0].shot, ''); assert.ok(small.v.includes('Quả cầu lửa'));
  list[0].shot = shot;
  const file = N.exportFile(list, { build: 'abc123', quality: 'medium', screen: '1920x1080', gpu: 'x'.repeat(300) }, new Date('2026-11-27T11:00:00Z')), read = N.parse(file);
  assert.equal(read.notes.length, 2); assert.equal(read.made, '2026-11-27T11:00:00.000Z'); assert.equal(read.game.build, 'abc123'); assert.equal(read.game.gpu.length, 120); assert.equal(read.notes[0].shot, shot); assert.deepEqual(read.notes[1].where, list[1].where);
  assert.equal(N.parse('not json'), null); assert.equal(N.parse('{"kind":"other"}'), null); assert.equal(N.parse(JSON.stringify(list)).notes.length, 2, 'the list kept in the storage reads too');
  list[1].done = true; const text = N.exportText(list, new Date('2026-11-27T11:00:00Z'));
  assert.ok(text.includes('1 ghi chú') && text.includes('## Hiệu ứng chiêu (1)') && text.includes('#1 [Cần sửa] Quả cầu lửa') && text.includes('có ảnh trong file') && !text.includes('sai chính tả') && !text.includes('base64'), text);
  assert.ok(/^english-quest-gop-y-\d{8}-\d{4}\.json$/.test(N.fileName(new Date(2026, 10, 27, 9, 5)))); assert.equal(N.fileName(new Date(2026, 10, 27, 9, 5)), 'english-quest-gop-y-20261127-0905.json');
  assert.equal(N.remove(list, 1), true); assert.equal(N.remove(list, 99), false); assert.equal(N.add(list, { text: 'mới' }).id, 3, 'a new note never takes the number of an old one that is still there');
  assert.ok(N.KINDS.some((k) => k[0] === 'vfx') && N.LEVELS.length === 3 && N.kindVi('vfx') === 'Hiệu ứng chiêu' && N.levelVi('idea') === 'Ý tưởng');
});

// (27/11, turn 73) A real save written by the game of 25/11 (tests/fixtures; the browser side is tests/save_old.mjs): an update of the
// game must read it and hand every field back as it was. A change to the shape of a profile field has to keep this test green.
test('a real save from an older game (25/11) loads with every field kept, and saving it again changes nothing', async () => {
  const fs = await import('node:fs'), raw = JSON.parse(fs.readFileSync(new URL('./fixtures/save_2026-11-25.json', import.meta.url), 'utf8')).storage[S.KEY];
  const before = JSON.parse(raw), st = mem(); st.setItem(S.KEY, raw);
  const store = S.load(st); assert.equal(S.loadInfo.recovered, ''); assert.equal(S.loadInfo.lost, false);
  assert.equal(store.profiles.length, before.profiles.length); assert.ok(before.profiles.length >= 1);
  for (const [i, old] of before.profiles.entries()) { const p = store.profiles[i];
    assert.ok(old.stats.level > 1 && Object.keys(old.words).length > 10, 'the fixture is a played save');
    for (const k of Object.keys(old)) assert.deepEqual(p[k], old[k], 'field ' + k + ' of ' + old.name); }
  S.persist(store, st); assert.deepEqual(JSON.parse(st.getItem(S.KEY)), JSON.parse(JSON.stringify(store)));
  const again = S.load(st); assert.deepEqual(again, JSON.parse(JSON.stringify(store)));
});

test('backups (desktop app): a day is named, its children are listed, one child is taken back and nobody else changes', async () => {
  const fs = await import('node:fs'), raw = JSON.parse(fs.readFileSync(new URL('./fixtures/save_2026-11-25.json', import.meta.url), 'utf8')).storage[S.KEY];
  assert.equal(S.backupLabel('store-2026-11-25.json'), 'Ngày 25/11/2026'); assert.match(S.backupLabel('store-rescue-1795000000000.json'), /^Bản cứu hộ \d\d\/\d\d \d\d:\d\d$/);
  assert.match(S.backupLabel('store-before-1795000000000.json'), /^Trước lần khôi phục /); assert.equal(S.backupLabel('odd.json'), 'odd.json');
  const kids = S.backupInfo(raw); assert.equal(kids.length, 1); const an = kids[0]; assert.equal(an.name, 'An'); assert.equal(an.level, 5); assert.equal(an.gold, 438); assert.equal(an.words, 22);
  assert.equal(S.backupInfo('{ broken'), null); assert.equal(S.backupInfo(''), null); assert.equal(S.backupInfo(JSON.stringify({ version: 99, profiles: [] })), null, 'a copy written by a newer game is not read');
  // today's game: An lost her progress, Bình has played on, the admin account is there
  const store = S.emptyStore(), lost = S.newProfile('An', 6, an.id), binh = S.newProfile('Bình', 8, 'b1'), boss = { ...S.newProfile('Quản trị', 6, 'adm'), admin: true };
  binh.stats.level = 12; binh.stats.gold = 900; store.profiles.push(lost, binh, boss); const binhText = JSON.stringify(binh), bossText = JSON.stringify(boss);
  const back = S.restoreProfile(store, raw, an.id);
  assert.equal(store.profiles.length, 3); assert.equal(store.profiles[0], back); assert.equal(back.stats.level, 5); assert.equal(back.stats.gold, 438); assert.equal(Object.keys(back.words).length, 22);
  assert.equal(JSON.stringify(store.profiles[1]), binhText, 'the other child keeps today\'s progress'); assert.equal(JSON.stringify(store.profiles[2]), bossText);
  store.profiles.splice(0, 1); S.restoreProfile(store, raw, an.id); assert.equal(store.profiles.length, 3, 'a deleted child comes back as one more child'); assert.equal(store.profiles[2].name, 'An');
  assert.throws(() => S.restoreProfile(store, raw, 'nobody'), /không có người chơi/); assert.throws(() => S.restoreProfile(store, '{ broken', an.id), /Không đọc được/);
  const evil = JSON.stringify({ version: 2, profiles: [{ ...S.newProfile('X', 6, 'adm'), admin: true }, S.newProfile('Y', 6, 'adm')] });
  assert.equal(S.backupInfo(evil).length, 1, 'an admin profile in a copy is not offered'); assert.throws(() => S.restoreProfile(store, evil, 'adm'), /Quản trị/); assert.equal(JSON.stringify(store.profiles.find((p) => p.id === 'adm')), bossText);
});

test('(29/11) "do you understand?": every talk line of the game is explained word by word, with its sentence pattern', async () => {
  const fs = await import('node:fs'), { explain, PATTERNS } = await import('../src/core/explain.js'), { fileURLToPath } = await import('node:url'), path = await import('node:path');
  const root = fileURLToPath(new URL('../src/', import.meta.url)), lines = [];
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) {
    const t = fs.readFileSync(p, 'utf8'); for (const m of t.matchAll(/\b(?:en|easy|hard|ask)\s*:\s*'((?:[^'\\]|\\.)*)'/g)) { const s = m[1].replace(/\$\{[^}]*\}/g, ' '); if (/[a-z]{3}/.test(s)) lines.push(s); } } } };
  walk(root);
  assert.ok(lines.length > 500, 'found the talk lines');
  // (01/12, review bug 9) with the unit words of every grade as the game passes them; a capital letter no longer hides an unknown word
  const units = new Map(); for (const gr of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) { const f = fileURLToPath(new URL(`../data/learning/g${gr}_u${String(u).padStart(2, '0')}.json`, import.meta.url)); if (!fs.existsSync(f)) continue; for (const v of JSON.parse(fs.readFileSync(f, 'utf8')).vocabulary || []) if (v.word.split(/\s+/).length <= 3 && v.word.length > 2) units.set(v.word.toLowerCase(), v.vi); }
  let all = 0; const unknown = new Set(); for (const s of lines) { const x = explain(s, units); all += x.words.length; for (const w of x.unknown) unknown.add(w); }
  assert.ok(unknown.size <= 14, `words without a meaning (only the made-up names of weapons and armour may remain): ${[...unknown].join(' ')}`);
  const g = new Map([['yoga', 'yoga'], ['pencil case', 'hộp bút']]);
  const a = explain("Can you help Ben at the market?", g); assert.ok(a.notes.some((n) => n.name.startsWith('Can')));
  assert.equal(a.words.find((w) => w.w === 'Ben').src, 'name');
  const b = explain('My pencil case is under the table.', g); assert.ok(b.words.some((w) => w.w === 'pencil case' && w.src === 'unit'));
  { const h = new Map([['clean-up activity', 'hoạt động dọn dẹp'], ['hop-on hop-off', 'lên xuống tuỳ thích'], ['kiss on the cheek', 'hôn má']]), x = explain('We took a hop-on hop-off bus after the clean-up activity, and a kiss on the cheek.', h);      // (04/12) unit phrases as written, with hyphens and of four words
    for (const p of h.keys()) assert.ok(x.words.some((w) => w.w === p && w.src === 'unit'), p); assert.deepEqual(x.unknown, []); }
  assert.ok(!explain("She thinks it's boring.").notes.some((n) => n.name === 'Hiện tại tiếp diễn'), 'boring is not "is …ing"');
  assert.ok(explain('There are three slimes near the river.').notes.some((n) => n.name.startsWith('There')));
  assert.ok(explain('found').words[0].vi.length > 0 && explain('slimes').words[0].vi.includes('slime'));
  assert.ok(PATTERNS.every((p) => p.vi.length > 10));
  const { clean } = await import('../src/ui/speech.js');
  assert.ok(!/_/.test(clean('Anna ___ like yoga.')), 'a gap is not read as "underscore"');
});

// Review bug 9 (01/12): the helper for the moment a child does NOT understand must not teach wrong things.
test('review bug 9: "Chưa hiểu" does not teach wrong things (forest is no superlative, need is no past, An is a name, toes are not "to")', async () => {
  const fs = await import('node:fs'), { explain, hasPast, hasSuperlative, NAMES, DICT } = await import('../src/core/explain.js'), { fileURLToPath } = await import('node:url');
  const note = (t, n) => explain(t).notes.some((x) => x.name === n), word = (t, w, names) => explain(t, new Map(), names).words.find((x) => x.w === w);
  // the five lines of the review
  assert.ok(!note('Welcome to the forest!', 'So sánh nhất'));
  assert.ok(!note('We need a rope and an axe.', 'Quá khứ đơn'));
  assert.equal(word('Hi, An! I am Tom.', 'An', ['An']).src, 'name', "the child's own name");
  assert.equal(word('An apple a day keeps the doctor away.', 'an', ['An']).vi, 'một', 'and still the article when a word follows it at the start of a sentence');
  const m = explain('Maybe the miner is near the well.');
  assert.ok(m.words.find((x) => x.w === 'maybe').vi.includes('có lẽ') && m.words.find((x) => x.w === 'miner').vi.includes('thợ mỏ') && m.words.find((x) => x.w === 'well').vi.includes('giếng'));
  assert.ok(word('Finally, wiggle your toes.', 'toes').vi.includes('ngón chân'));
  // superlatives: only real adjectives
  for (const t of ['the forest', 'in the west', 'Open the chest.', 'the quest board', 'Take the test.', 'the nest', 'the rest of them', 'the guest']) assert.ok(!hasSuperlative(t), t);
  for (const t of ['the biggest slime', 'the most careful boy', 'You are the best!', 'the happiest day', 'This peak is the highest.', 'the hottest land']) assert.ok(hasSuperlative(t), t);
  // the simple past: a verb, not an adjective, not a passive, not a perfect
  const known = (b) => DICT.has(b);
  for (const t of ['I need help.', 'The red door.', 'Go to bed.', 'I am tired.', 'One hundred coins.', 'The gate is locked.', 'I have found the letter.', 'It was not found.', 'Turn left at the bridge.', 'the locked chest', 'Plant a seed.']) assert.ok(!hasPast(t, known) || /was/.test(t), t);
  for (const t of ['Hugh liked the forest.', 'He left the village long ago.', 'The wind took my letter!', 'They never laughed.', 'I found it!', 'She stopped and looked at me.']) assert.ok(hasPast(t, known), t);
  // endings: a stem of fewer than three letters is never used; -er on a verb is a person, on an adjective "more"
  assert.ok(explain('The reader is taller.').words.find((x) => x.w === 'reader').vi.includes('người đọc'));
  assert.ok(explain('You are taller.').words.find((x) => x.w === 'taller').vi.includes('hơn'));
  assert.ok(/stop/.test(explain('He stopped.').words.find((x) => x.w === 'stopped').vi) && /happy/.test(explain('the happiest').words.find((x) => x.w === 'happiest').vi));
  // a capital letter at the START of a sentence proves nothing; in the middle of one it does; keys to press are not words
  assert.equal(explain('Zorblat is here.').words[0].src, 'none'); assert.equal(explain('I met Zorblat.').words.find((x) => x.w === 'Zorblat').src, 'name');
  assert.ok(!explain('Press E to talk.').words.some((x) => x.w.toLowerCase() === 'e'));
  assert.ok(!note("That's a metal chain. Let's go!", "Sở hữu 's") && note("Tom's letter is here.", "Sở hữu 's"));
  // every English line of the talk-bearing sources: no unknown word, and nothing but the known names is called a name
  const FILES = ['game/content.js', 'game/saga.js', 'core/saga.js', 'core/quests.js', 'game/village.js', 'game/quest.js', 'core/buddies.js', 'core/crowd.js', 'core/guests.js', 'core/homeplay.js', 'core/world.js', 'core/regions/lands.js', 'core/regions/village.js', 'core/regions/harbor.js', 'core/regions/forest.js', 'core/regions/isle.js', 'main.js', 'core/sea.js', 'core/grammar.js', 'core/grammar_79.js', 'core/grammar_units.js', 'core/landgames.js', 'core/net.js'];
  const lines = new Set();
  for (const f of FILES) for (const q of srcOf(f).matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) {
    const t = (q[1] ?? q[2] ?? q[3]).replace(/\\'/g, "'").replace(/\\n/g, ' ').replace(/\$\{[^}]*\}/g, 'Tom').trim();
    if (!/^[A-Z"“(]/.test(t) || /[^\x20-\x7e…’“”—–éè]/.test(t) || /[{}<>=;#_\\\/]|px|\bvar\b/.test(t)) continue;
    if ((t.match(/[A-Za-z]+/g) || []).length < 2 || !/[a-z]{2}/.test(t)) continue;
    if (!/\b(the|a|an|is|are|you|i|to|and|of|in|my|your|it|we|for|me|can|not|this|that|with|on|at|be|do|will|have|no|go|come|here|there|what|who|how|where|let|please|thank|look|good|hi|hello|yes)\b/i.test(t)) continue;
    lines.add(t);
  }
  assert.ok(lines.size > 600, 'found the lines: ' + lines.size);
  const units = new Map(); for (const gr of [6, 8]) for (let u = 1; u <= 12; u++) { const f = fileURLToPath(new URL(`../data/learning/g${gr}_u${String(u).padStart(2, '0')}.json`, import.meta.url)); if (!fs.existsSync(f)) continue; for (const v of JSON.parse(fs.readFileSync(f, 'utf8')).vocabulary || []) if (v.word.split(/\s+/).length <= 3 && v.word.length > 2) units.set(v.word.toLowerCase(), v.vi); }
  const unknown = new Set(), odd = new Set();
  for (const t of lines) { const x = explain(t, units); for (const w of x.unknown) unknown.add(w + ' <' + t.slice(0, 40) + '>'); for (const w of x.words) if (w.src === 'name' && !NAMES.has(w.w.replace(/'s$/, ''))) odd.add(w.w); }
  assert.deepEqual([...unknown], [], 'every word of every line has a meaning');
  assert.deepEqual([...odd], [], 'only the people and places of the game are called names');
});

// Review step 3.2 (01/12): every page somebody says has its Vietnamese line; no leftover of the makers' words; bugs 17 and 21.
test('review step 3.2: every spoken page has a Vietnamese line (but the reading task), the diary keeps its secret, no "Map N" in a talk', async () => {
  const fs = await import('node:fs'), path = await import('node:path'), { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../src/', import.meta.url)), bare = [];
  // the plan Pip reads aloud is the reading task of the bridge quest (its steps must be understood in English), and a quiz question is a question
  const TASK = /^(I can read the plan!|Next, |Finally, |You don't mind carrying|Nobody fancies falling|I've found the builders' old plan!|What does ")/;
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) {
    const t = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
    for (const m of t.matchAll(/\{[^{}]*?\ben:\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)[^{}]*?\}/g)) { const o = m[0]; if (!/\bwho\b/.test(o) || /\bvi\b/.test(o)) continue;
      const en = /\ben:\s*(['"`])((?:(?!\1)[^\\]|\\.)*)\1/.exec(o); if (en && TASK.test(en[2].replace(/\\'/g, "'"))) continue; bare.push(path.basename(p) + ': ' + (en ? en[2] : o).slice(0, 60)); } } } };
  walk(root);
  assert.deepEqual(bare, [], 'pages with a speaker and English but no Vietnamese');
  for (const f of ['game/saga.js', 'game/content.js', 'core/quests.js', 'core/saga.js', 'game/village.js', 'game/quest.js', 'core/buddies.js', 'core/crowd.js', 'core/guests.js'])
    for (const m of srcOf(f).matchAll(/vi: (['`])((?:(?!\1)[^\\]|\\.)*)\1/g)) assert.ok(!/\b(Map|Unit) \d/.test(m[2]) && !/đang được xây/.test(m[2]), f + ': ' + m[2].slice(0, 80));
  const B = await import('../src/core/buddies.js');
  assert.equal(B.MAI_PAGES_VI.length, 12); assert.ok(B.MAI_PAGES_VI.every((t, k) => t.startsWith(`Trang ${k + 1}.`) && !/Chúa tể|Im Lặng|Hush/.test(t)), 'the diary never says who Hugh becomes');
  assert.ok(srcOf('main.js').includes("vi: Buddies.MAI_PAGES_VI[r.mai - 1] || 'Một trang nhật ký của Mai.'"));
  const { tale, BOTS } = await import('../src/core/crowd.js');
  const said = [0, 1].map((n) => tale(BOTS[0], { places: [{ label: "Ben's Word Jars" }, { label: 'Seaside Café ☕' }, { label: 'The Old Mill' }], n: n * 4 }).en).concat([0, 1, 2].map((n) => tale(BOTS[0], { places: [{ label: 'Seaside Café ☕' }], n: n * 4 }).en)).join(' | ');
  assert.ok(!/the Ben's|Caf\.|Caf |the the/.test(said), said);
  assert.ok(/to Ben's Word Jars|to the Seaside Café|to the Old Mill/.test(said), said);
  assert.ok(srcOf('core/homeplay.js').includes(".toLowerCase().replace(/\\blord hush\\b/g, 'Lord Hush')") && srcOf('core/guests.js').includes(".toLowerCase().replace(/\\blord hush\\b/g, 'Lord Hush')"));
});

test('(29/11) the quest trail: a goal on another island answers at once; Ben behind his stall is reached from the front', async () => {
  const L = await import('../src/core/layout.js'), { findPath, snapNear } = await import('../src/core/nav.js');
  L.setRegion('village');
  const t = snapNear(-10.8, 47.5, 6, 0, 0); assert.ok(t, 'a reachable cell beside Ben');
  const p = findPath(0, 0, t.x, t.z); assert.ok(p && p.length > 10, 'a way to Ben');
  const t0 = performance.now(); findPath(0, 0, -11.5, 47.5); assert.ok(performance.now() - t0 < 50, 'the fenced cell behind the stall is refused at once');
  // the bridge rail: on the deck yes, beside the deck over the river no
  const b = L.BRIDGES.find((x) => x.open) || L.BRIDGES[0]; if (b && b.open) { assert.ok(L.walkable(b.x, b.z)); assert.ok(!L.walkable(b.x, b.z + 1.6)); }
});

// (30/11) "the characters are not the same size": the measured heights in core/sizes.js match the files, and after the fix children
// stand 1.5-1.65 m and the grown-up keepers and merchants 1.65-1.85 m
import { FIT as SFIT, sizeOf as ssizeOf } from '../src/core/sizes.js';
import { readFileSync as sread } from 'node:fs';
test('character sizes: children and grown-ups at even heights', () => {
  const tall = (f) => { const b = sread(new URL(`../assets/models/${f}.glb`, import.meta.url)), j = JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString()); let lo = 1e9, hi = -1e9; for (const m of j.meshes) for (const p of m.primitives) { const a = j.accessors[p.attributes.POSITION]; lo = Math.min(lo, a.min[1]); hi = Math.max(hi, a.max[1]); } return hi - lo; };
  for (const [f, [h]] of Object.entries(SFIT)) assert.ok(Math.abs(tall(f) - h) < 0.03, `${f} is ${tall(f).toFixed(2)} m, the table says ${h}`);
  for (const f of ['chr_hero_v01', 'chr_girl1_v01', 'chr_girl2_v01', 'chr_boy1_v01', 'npc_kit_boy_v01', 'npc_mai_girl_v01']) { const h = tall(f) * ssizeOf(f); assert.ok(h > 1.5 && h < 1.65, `${f} stands ${h.toFixed(2)} m`); }
  for (const f of ['npc_desert_elder_v01', 'npc_desert_guide_v01', 'npc_desert_merchant_v01', 'npc_desert_smith_v01', 'npc_tom_elder_v04', 'npc_sam_fisherman_v03', 'npc_ben_merchant_v03', 'npc_bram_blacksmith_v01', 'npc_professor_v02', 'npc_hana_orchard_v01', 'npc_desert_elder_v02', 'npc_desert_merchant_v02', 'npc_opal_miner_v01', 'npc_luma_dreamweaver_v01', 'npc_anna_bard_v03', 'npc_lily_druid_v03', 'npc_brann_firewatcher_v01', 'npc_forge_blacksmith_v01', 'npc_nova_inventor_v01']) { const h = tall(f) * ssizeOf(f); assert.ok(h > 1.62 && h < 1.85, `${f} stands ${h.toFixed(2)} m`); }
  for (const f of ['npc_opal_miner_v01', 'npc_luma_dreamweaver_v01', 'npc_anna_bard_v03', 'npc_lily_druid_v03', 'npc_brann_firewatcher_v01', 'npc_forge_blacksmith_v01', 'npc_nova_inventor_v01']) assert.ok(tall(f) * ssizeOf(f) > 1.66, f + ' is a grown-up: taller than the 1.62 m hero');
});

// (30/11) the owner's six Tripo models from incoming/: shrunk game files exist and stay light (the raw 15-60 MB files stay in incoming/, out of the app)
test('owner tripo trees and lamp (30/11): game-sized files in assets, raw files kept out of assets', async () => {
  const { readdirSync, statSync } = await import('node:fs');
  for (const f of ['nat_tree_pine_v02', 'nat_tree_fir_v01', 'nat_tree_autumn_v01', 'nat_tree_willow_v01', 'fairy_tree_crystal_v01', 'prop_lamp_old_v01']) { const n = statSync(new URL(`../assets/models/${f}.glb`, import.meta.url)).size; assert.ok(n > 20000 && n < 1300000, `${f} ${n} bytes`); }      // the fine tree files (8 000 triangles, 1024 px) are about 1 MB; their `_lo` twins about 0.3 MB
  assert.ok(!readdirSync(new URL('../assets/models/', import.meta.url)).some((f) => f.startsWith('tripo_convert_')), 'raw Tripo downloads do not go into the app');
});

// (30/11) "do the skills have sounds?": each of the 16 spells has its own sound, and each element a sound for a landing missile
test('every spell has its own sound', async () => {
  const { SOUND_NAMES } = await import('../src/audio.js'); const SKm = await import('../src/core/skills.js');
  const spells = Object.values(SKm.NODES).filter((n) => n.kind === 'outer').map((n) => n.id); assert.equal(spells.length, 16);
  for (const id of spells) assert.ok(SOUND_NAMES.includes('cast_' + id), 'cast_' + id);
  for (const el of ['fire', 'ice', 'wind', 'thunder']) assert.ok(SOUND_NAMES.includes('pop_' + el), 'pop_' + el);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// (30/11, turn 87) Phase 1 of the review of 30/11 (docs/RA_SOAT_2026-11-30.md, table C): each bug fixed has its test here.
// ---------------------------------------------------------------------------------------------------------------------------------
import { readFileSync as rsrc } from 'node:fs';
// Windows checks the files out with CRLF line ends: read them as LF so tests on blocks of lines hold on both.
const srcOf = (f) => rsrc(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// Bug 1: answering a question in the middle of a fight no longer heals the monster or makes it forget the hero.
// Bug 7: a stun stops at zero, so a ranged monster or a boss fires again after it.
test('review bug 1 and 7: a frozen monster waits (no healing, anger kept); a stun ends at zero and the monster can shoot again', async () => {
  const M = await import('../src/core/mobstep.js');
  const fight = { safe: false, d: 3, far: 6, aggro: 4, ranged: false };
  assert.equal(M.mobIntent({ ...fight, frozen: false }), 'chase');
  assert.equal(M.mobIntent({ ...fight, frozen: true }), 'wait', 'a question is open: the monster stands where it is');
  assert.equal(M.mobIntent({ ...fight, frozen: false, safe: true }), 'home', 'the hero in a safe place: the monster walks home (as before)');
  assert.equal(M.mobIntent({ frozen: false, safe: false, d: 40, far: 0.2, aggro: 0, ranged: false }), 'wait', 'at home with nobody near');
  // ten seconds of an open question at 60 frames a second: health and anger do not move
  let hp = 90, aggro = 4; const max = 180;
  for (let i = 0; i < 600; i++) { aggro = M.tickAggro(aggro, 1 / 60, true); if (M.mobIntent({ ...fight, aggro, frozen: true }) === 'home') hp = M.homeHeal(hp, max, 6, 1 / 60); }
  assert.equal(hp, 90, 'the golem of the report went from 90 to 180 while the child was answering'); assert.equal(aggro, 4);
  // walking home still heals, only beyond 2 m from home and never above the maximum
  assert.equal(M.homeHeal(90, max, 1.5, 1), 90); assert.equal(M.homeHeal(90, max, 6, 1), 102); assert.equal(M.homeHeal(175, max, 6, 1), max);
  // anger cools when the game runs
  assert.ok(Math.abs(M.tickAggro(4, 0.5, false) - 3.5) < 1e-9); assert.equal(M.tickAggro(undefined, 0.5, false), 0);
  // the stun: counted down in uneven frames it lands on exactly zero, never below
  let stun = 0.5; for (let i = 0; i < 200; i++) stun = M.tickStun(stun, 0.0167); assert.equal(stun, 0);
  const shot = { frozen: false, safe: false, dead: 0, shooter: true, cool: 0, d: 8, aggro: 0, boss: true };
  assert.equal(M.canShoot({ ...shot, stun: 0.3 }), false, 'stunned: no shot');
  assert.equal(M.canShoot({ ...shot, stun }), true, 'the stun is over: the boss fires again');
  assert.equal(M.canShoot({ ...shot, stun: -1e-7 }), true, 'even a save or a mod that left a tiny negative stun does not silence it');
  assert.equal(M.canShoot({ ...shot, stun: 0, frozen: true }), false); assert.equal(M.canShoot({ ...shot, stun: 0, d: 1 }), false);
  // the game really uses these rules (game/combat.js cannot be loaded in node: it imports three)
  const c = srcOf('game/combat.js');
  for (const s of ['mobIntent({ frozen, safe', 'm.stun = tickStun(m.stun, dt)', 'canShoot({ frozen, safe', 'tickAggro(m.aggro, dt, frozen)', 'homeHeal(m.hp, m.def.hp, far, dt)']) assert.ok(c.includes(s), 'combat.js: ' + s);
  assert.ok(!/m\.stun -= dt/.test(c) && !/!m\.stun &&/.test(c), 'the old count below zero and the "exactly zero" test are gone');
});

// Bug 3: E beside Kit, Mai, an explorer or a friend of the room works in every region.
test('review bug 3: every region ends its E targets with the friends (Kit, Mai, explorers, the online room)', () => {
  const m = srcOf('main.js'), a = m.indexOf('\nfunction interactTarget() {'), b = m.indexOf('\nfunction onKey(e) {'); assert.ok(a > 0 && b > a);
  const body = m.slice(a, b);
  for (const start of ["if (L.NAME === 'harbor') {", 'if (isLand(L.NAME)) {', "if (L.NAME === 'forest') {"]) {
    const i = body.indexOf(start); assert.ok(i > 0, start); const end = body.indexOf('\n  }\n', i), block = body.slice(i, end);
    assert.ok(/return friendTarget\(\);\s*$/.test(block), start + ' ends with the friends'); assert.ok(!/return null;\s*$/.test(block));
  }
  assert.ok(/return friendTarget\(\);\n}\s*$/.test(body.trimEnd() + '\n'), 'the village too');
  const f = m.slice(m.indexOf('\nfunction friendTarget() {'), a);
  for (const s of ['crowd.interact(player.pos)', 'peers.near(player.pos)', 'for (const b of buddies)', 'buddyTalk(b)']) assert.ok(f.includes(s), s);
});

// Bug 4 and 5: the guest still answers after the home is rebuilt; the quest book does not throw the child out of the home.
test('review bug 4 and 5: the guest is named after the home is rebuilt; closing the quest book leaves only the book\'s own rooms', () => {
  const m = srcOf('main.js'), g = m.slice(m.indexOf('async function goHome('), m.indexOf('\nfunction enterRoom('));
  assert.ok(g.indexOf('homeGuest = guest ? gdef : null') > g.indexOf("enterRoom('home'"), 'homeGuest is set AFTER enterRoom (which leaves the old room and forgets the guest)');
  assert.equal(g.split('homeGuest = ').length - 1, 1, 'and only once');
  assert.ok(m.includes("onClose: () => { if (room && (room.kind === 'hall' || room.kind === 'herb')) leaveRoom(); }"), 'the quest book');
  assert.ok(!m.includes('onClose: leaveRoom'), 'no panel hands leaveRoom its own arguments any more');
  assert.ok(m.includes('function enterRoom(kind, opts) { leaveRoom(true);'), 'a rebuild keeps the home panel');
  assert.ok(m.includes('if (rebuild !== true && homePanel && homePanel.inside) homePanel.close();'), 'leaving for good puts the home panel and its tool bar away');
});

// Bug 6: learning at home is paid against the best land opened, not the village the home stands in.
test('review bug 6: a level-22 hero is paid for learning at home whichever door she came in by', () => {
  const p = S.newProfile ? S.newProfile('An', 6) : null; assert.ok(p, 'a fresh profile');
  p.stats.level = 22; p.stats.exp = 0; p.stats.gold = 0; p.gates = { 5: true, 10: true, 15: true, 20: true }; p.region = 'village';
  assert.ok(S.atCap(p), 'standing in the village (cap 5) she is at the cap');
  const old = S.payIn(p, 'village', 600, 100); assert.equal(old.e, 0, 'counted in the village: nothing (the bug)');
  const gold0 = p.stats.gold, out = S.payIn(p, 'desert', 600, 100);
  assert.equal(out.e, 600); assert.equal(out.gold, 100); assert.equal(p.stats.gold, gold0 + 100); assert.ok(p.stats.exp > 0 || p.stats.level > 22);
  assert.equal(p.region, 'village', 'her real region is put back');
  const q = S.newProfile('Binh', 8); q.stats.level = 25; q.gates = { 5: true, 10: true, 15: true, 20: true, 25: true }; q.region = 'village';
  assert.equal(S.payIn(q, 'desert', 600).e, 0, 'at the cap of the best land opened there is still nothing: she must move on');
  const m = srcOf('main.js');
  for (const s of ['learnPay(LEARN.bubbleNew).e', 'learnPay(LEARN.gate, out.gold)', 'learnPay(LEARN.bubbleOld, out.gold)', 'learnPay(LEARN.chest + LEARN.bubbleOld * v.right, r.gold)']) assert.ok(m.includes(s), s);
});

// Bug 8 and 20: the world map closes with Esc and takes the keys; the keypad answers questions.
test('review bug 8 and 20: Esc closes the world map and nothing runs behind it; Numpad 1-3 pick an answer', async () => {
  const K = await import('../src/core/keys.js');
  assert.deepEqual(['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].map((c) => K.pickIndex(c)), [0, 1, 2, 0, 1, 2]);
  assert.deepEqual(['KeyE', 'Digit0', 'Numpad0', 'NumpadEnter', '', undefined].map((c) => K.pickIndex(c)), [-1, -1, -1, -1, -1, -1]);
  assert.equal(K.pickIndex('Numpad4', 3), -1, 'a game with three answers ignores 4'); assert.equal(K.pickIndex('Numpad3', 3), 2);
  assert.ok(srcOf('ui/ui.js').includes('const i = pickIndex(e.code); if (i >= 0) this.pick(i)'));
  assert.equal(srcOf('ui/landgames.js').split('pickIndex(code, 3)').length - 1, 6);      // (20/12, turns 133-134) Rescue Run and Dream Weaver too
  const m = srcOf('main.js'), k = m.slice(m.indexOf('\nfunction onKey(e) {'));
  const w = k.indexOf("if (worldUI && worldUI.open) {"); assert.ok(w > 0, 'the world map has its own key line');
  assert.ok(k.slice(w, w + 300).includes("e.code === 'Escape' || e.code === 'KeyO'") && k.slice(w, w + 300).includes('e.preventDefault(); return; }'));
  for (const later of ['arcade.key(e.code)', 'packUI.open && packUI.key', "e.code === 'KeyV'", "e.code === 'KeyJ'", 'skillUI.show()']) assert.ok(k.indexOf(later) > w, later + ' comes after the world map line, so it cannot run while the map is open');
});

// Bug 10: Mai's "learn N words" jobs can always be finished.
test('review bug 10: Mai\'s word jobs count right answers and word bubbles, so they never run dry; a job taken before the fix keeps its progress', async () => {
  const B = await import('../src/core/buddies.js');
  const p = S.newProfile('An', 6); p.flags = p.flags || {};
  // every word of the unit already answered right once: no NEW word is left anywhere
  p.words = {}; for (let i = 0; i < 40; i++) p.words['w' + i] = { right: 1, wrong: 0, box: 1, due: 0, seen: 1 };
  assert.equal(B.state(p, 'mai').status, 'offer'); const q = B.accept(p, 'mai'); assert.equal(q.kind, 'words');
  assert.equal(B.state(p, 'mai').got, 0);
  for (let i = 0; i < 3; i++) p.words['w' + i].right += 1;      // three old words answered right again
  assert.equal(B.state(p, 'mai').got, 3, 'reviews count');
  p.tally = { bubble: 2 };                                      // two word bubbles read aloud
  const s = B.state(p, 'mai'); assert.equal(s.got, Math.min(q.need, 5)); assert.equal(s.status, 'ready', 'the job the report called stuck is done');
  assert.ok(B.turnIn(p, 'mai'));
  // a job taken with the OLD count (the number of new words as its start, no version mark): two new words learned since then stay two
  const o = S.newProfile('Cu', 6); o.words = {}; for (let i = 0; i < 10; i++) o.words['w' + i] = { right: 4 };
  B.accept(o, 'mai'); const rec = Object.values(o).find((v) => v && v.active && v.active.mai); assert.ok(rec, 'the record of the friends');
  rec.active.mai = { id: rec.active.mai.id, base: 8 };          // as saved before the fix: 8 words known when the job was taken, 10 now
  const st = B.state(o, 'mai'); assert.equal(st.got, 2, 'progress carried over, not lost and not jumped to the end'); assert.equal(rec.active.mai.v, 2);
  o.words.w0.right += 1; assert.equal(B.state(o, 'mai').got, 3);
});

// Bug 15: the lesson and the guest's visit pay once, at the end.
test('review bug 15: the daily lesson and the guest\'s visit pay their EXP at the end, with the stamp of the day', () => {
  const m = srcOf('main.js'), w = m.slice(m.indexOf('\nfunction wordLesson('), m.indexOf('\nfunction teach('));
  assert.equal(w.split('Save.addExp(').length - 1, 1, 'one payment in the lesson'); assert.ok(w.indexOf('Save.addExp(profile, gained)') < w.indexOf('[land] = Review.today()') && w.indexOf('Save.addExp(profile, gained)') > w.indexOf('const finish = () => {'), 'inside finish(), beside the stamp');
  const v = m.slice(m.indexOf('\nfunction visitRight()'), m.indexOf('\nfunction visitGrammar()')); assert.ok(!v.includes('learnPay') && !v.includes('addExp'), 'a step of the visit pays nothing by itself');
});

// Bug 2: flashes are rare and soft, and there is a switch.
test('review bug 2: no spell lights the scene more than 3 times a second (2 with "Giảm chớp và rung" on, the default)', async () => {
  const C = await import('../src/core/calm.js');
  const most = (times, calm) => { const g = new C.FlashGate(calm), shown = times.filter((t) => g.take(t, 1) > 0); let worst = 0; for (const t of shown) worst = Math.max(worst, shown.filter((u) => u >= t && u < t + 1).length); return worst; };
  const inferno = [0.9, ...[0, 1, 2, 3, 4, 5].map((k) => 0.95 + k * 0.18)], judgement = Array.from({ length: 14 }, (_, k) => 0.3 + k * 0.29).concat(4.3), frames = Array.from({ length: 300 }, (_, k) => k / 60);
  for (const [name, times] of Object.entries({ inferno, judgement, 'a flash asked every frame': frames })) { assert.ok(most(times, false) <= 3, name + ' (switch off)'); assert.ok(most(times, true) <= 2, name + ' (switch on)'); }
  assert.equal(most(inferno, false) >= 1, true);
  const on = new C.FlashGate(true), off = new C.FlashGate(false);
  assert.equal(on.take(10, 1), 0.5); assert.equal(off.take(10, 1), 1); assert.ok(on.shake(1) < 0.5 && off.shake(1) === 1);
  assert.ok(on.flick(1) >= 0.85, 'lightning barely flickers with the switch on'); assert.ok(off.flick(1) >= 0.5);
  // the switch: ON until somebody turns it off, remembered on the machine
  const st = mem(); assert.equal(C.readCalm(st), true); C.writeCalm(st, false); assert.equal(C.readCalm(st), false); C.writeCalm(st, true); assert.equal(C.readCalm(st), true);
  assert.equal(C.readCalm({ getItem() { throw new Error('blocked'); } }), true);
  // every flash and shake of a spell goes through the gate, and the gear panel has the switch
  const s = srcOf('game/spells.js'), m = srcOf('main.js');
  assert.equal(s.split('this.api.flash(').length - 1, 1); assert.ok(s.includes('power = this.gate.take(performance.now() / 1000') && s.includes('this.api.shake(this.gate.shake(a))') && s.includes('this.gate.flick(Math.random())'));
  assert.ok(m.includes('gate: fxGate') && m.includes("a === 'gc'") && srcOf('ui/settings.js').includes("sw('gc', 'Giảm chớp và rung'") && m.includes("writeCalm(localStorage, fxGate.calm)"));
});

// ---- (30/11, turn 88) phase 2 of the review roadmap: lighter and smoother ----
// Step 2.1 (bug 11): the quest trail keeps the way it found. A hero who stands still, or walks along the dots, asks for no search.
test('review bug 11: the quest trail searches once, not twice a second; walking along the way cuts it, leaving it searches again', async () => {
  const L = await import('../src/core/layout.js'), { TrailPlan, findPath, snapNear, pathCalls } = await import('../src/core/nav.js');
  L.setRegion('village');
  const goal = snapNear(-10.8, 47.5, 6, 0, 0), from = { x: 0.5, z: 0.5 }, plan = new TrailPlan(), key = 'village:' + goal.x + ':' + goal.z;
  let n0 = pathCalls(); const first = plan.update(0.016, from, goal, key);
  assert.equal(pathCalls() - n0, 1, 'one search for a new goal'); assert.ok(first.changed && first.line.length > 10 && plan.found);
  n0 = pathCalls(); for (let i = 0; i < 600; i++) { const w = plan.update(0.016, from, goal, key); assert.equal(w.changed, false); }
  assert.equal(pathCalls() - n0, 0, 'ten seconds standing still: no search at all (it was 16)');
  const full = first.line.length, way = plan.path.slice(); n0 = pathCalls(); let last = null;
  for (let i = 1; i < Math.min(40, way.length - 2); i++) last = plan.update(0.1, { x: way[i].x + 0.2, z: way[i].z - 0.2 }, goal, key);
  assert.equal(pathCalls() - n0, 0, 'walking along the way: no search'); assert.ok(last.line.length < full, 'the part behind the hero is cut off');
  assert.ok(Math.hypot(last.line[last.line.length - 1].x - goal.x, last.line[last.line.length - 1].z - goal.z) < 1.5, 'and it still ends at the goal');
  n0 = pathCalls(); const side = { x: way[5].x + 9, z: way[5].z + 9 }; for (let i = 0; i < 100; i++) plan.update(0.1, side, goal, key);
  assert.ok(pathCalls() - n0 >= 1 && pathCalls() - n0 <= 2, 'ten seconds standing 12 m off the way: searched again once (twice at most), not every 0.6 s');
  n0 = pathCalls(); plan.update(0.016, side, { x: goal.x + 3, z: goal.z }, key + 'b'); assert.equal(pathCalls() - n0, 1, 'a new goal: one search');
  // no way there (the goal is on another island): the straight line, and no search again until the hero has moved
  const isle = new TrailPlan(); n0 = pathCalls(); const far = { x: 500, z: 500 };
  for (let i = 0; i < 300; i++) { const w = isle.update(0.1, from, far, 'nowhere'); assert.equal(w.line.length, 2); }
  assert.ok(pathCalls() - n0 <= 1, 'thirty seconds with no way: one try at most');
  // the search keeps its work arrays: the same question gives the same answer every time
  const a = findPath(0, 0, goal.x, goal.z), b = findPath(0, 0, goal.x, goal.z), c = findPath(45, -20, goal.x, goal.z), d = findPath(0, 0, goal.x, goal.z);
  assert.deepEqual(a, b); assert.deepEqual(a, d); assert.ok(c && c.length > 5);
  const t = srcOf('game/trail.js'); assert.ok(t.includes('this.plan.update(dt, from, goal, key)') && !t.includes('findPath('), 'the trail asks the plan, never the search itself');
});

// Step 2.1: inside a house the world outside rests; the E prompt and the spell bar are looked at ten times a second.
test('review step 2.1: indoors the outside world is not worked out; the prompt and the spell bar are not rebuilt every frame', () => {
  const m = srcOf('main.js'), c = srcOf('game/combat.js'), s = srcOf('ui/skills.js');
  for (const k of ['const out = !room;', 'if (world && out) { natureLight(scene, dayNight); world.update(t); }', 'if (walkers && started && out)', "wild.update(cutT ? 0 : real, !!frozen || !!(mini && mini.active), !out);", 'promptT -= real; if (promptT <= 0) { promptT = 0.1;']) assert.ok(m.includes(k), 'main.js: ' + k);
  assert.ok(c.includes('if (indoors) { this.fighting = false; return; }'), 'no monster is moved or animated while the hero is in a house');
  assert.ok(s.includes('now - (this.sigAt || 0) < 100'), 'the spell bar');
  assert.ok(/if \(e\.code === 'KeyE'\) \{ const t = interactTarget\(\); if \(t\) t\.run\(\); \}/.test(m), 'the E key still looks for itself when pressed');
});

// Step 2.2: the trees stand in squares, so the renderer can skip the squares out of view and outside the shadow box.
test('review step 2.2 (bug 12): every tree is in exactly one square of 48 m; the lowest quality hides far squares', async () => {
  const L = await import('../src/core/layout.js'), src = srcOf('world/common.js');
  const size = Number(/export const TREE_CELL = (\d+);/.exec(src)[1]); assert.equal(size, 48);
  const body = /export function cellsOf\(list, size = TREE_CELL\) \{([\s\S]*?)\n\}/.exec(src); assert.ok(body, 'cellsOf is there');
  const cellsOf = new Function('list', 'size', body[1]);
  for (const region of ['village', 'forest', 'mountain']) {
    L.setRegion(region); const cells = cellsOf(L.TREES, size); let n = 0;
    for (const part of cells) { n += part.length; const xs = part.map((t) => t.x), zs = part.map((t) => t.z); assert.ok(Math.max(...xs) - Math.min(...xs) <= size && Math.max(...zs) - Math.min(...zs) <= size); }
    assert.equal(n, L.TREES.length, region + ': no tree lost, none twice'); assert.ok(cells.length >= 6, region + ': several squares (' + cells.length + ')');
  }
  L.setRegion('village');
  assert.ok(!/g\.add\(instanced\((geo|lo), mat, (near|rest|list)/.test(src.slice(src.indexOf('export function buildTrees'), src.indexOf('export function buildRocks'))), 'no tree mesh for the whole map is left in buildTrees');
  const w = srcOf('world/index.js'), m = srcOf('main.js');
  assert.ok(w.includes('cullTrees(x, z, far)') && m.includes('world.cullTrees(player.pos.x, player.pos.z, QUALITY[quality].treeFar)'));
  assert.ok(/low: \{[^}]*treeFar: 95,/.test(m) && /medium: \{[^}]*treeFar: 1e9,/.test(m), 'only the lowest quality hides far trees');
});

// Step 2.3 (first part): far monsters at home, unhurt and calm, are put away; anything going on keeps them awake.
test('a monster put away gives each part back its own visibility, also when its body was swapped meanwhile', async () => {
  const { putAway, bringBack } = await import('../src/core/mobstep.js');
  const part = (visible) => ({ visible }), body = part(true), bar = part(false), back = part(false), g = { children: [body, bar, back] };      // far from the hero: the health bar is not drawn
  const away = putAway(g.children);
  assert.deepEqual(g.children.map((c) => c.visible), [false, false, false]);
  const model = part(true); g.children = [bar, back, model];      // the Blender model comes in while it sleeps: the old body goes, the new one is added at the end
  bringBack(away);
  assert.deepEqual([bar.visible, back.visible, model.visible], [false, false, true], 'the new body is seen: it took the hidden bar\'s place in the list and stayed hidden for good');
});
test('review step 2.3: a far, calm monster at home is neither drawn nor animated; a hurt, angry, burning one or a boss stays', async () => {
  const { asleep, SLEEP_FAR, WAKE_NEAR } = await import('../src/core/mobstep.js');
  const calm = { far: 0, was: false, boss: false, busy: false };
  assert.equal(asleep({ ...calm, d: SLEEP_FAR + 1 }), true); assert.equal(asleep({ ...calm, d: SLEEP_FAR - 1 }), false);
  assert.equal(asleep({ ...calm, d: SLEEP_FAR - 1, was: true }), true, 'no blinking at the edge'); assert.equal(asleep({ ...calm, d: WAKE_NEAR - 1, was: true }), false);
  assert.equal(asleep({ ...calm, d: 200, busy: true }), false); assert.equal(asleep({ ...calm, d: 200, boss: true }), false); assert.equal(asleep({ ...calm, d: 200, far: 3 }), false, 'on its way home: still worked out');
  assert.ok(SLEEP_FAR >= 45 && WAKE_NEAR < SLEEP_FAR);
  const c = srcOf('game/combat.js');
  assert.ok(c.includes('m.aggro > 0 || !!m.burn || m.stun > 0 || m.slow > 0 || !!m.mark || m.dying > 0 || !!m.dead || m.hp < m.def.hp || m.flash > 0'), 'what keeps a monster awake');
  assert.ok(c.indexOf('if (asleep({') < c.indexOf('m.aggro = tickAggro(m.aggro, dt, frozen);'), 'decided before anything is worked out for it');
  assert.ok(c.includes('wake(m) { if (!m.away) return;') && c.includes('if (m.away && (m.dead || m.dying > 0)) this.wake(m);'), 'a monster felled while put away is shown again for its fall');
});

// Step 2.3 (second part): people, walkers, hosts and monsters out of view are skipped by the renderer; far outlines are not drawn.
test('review step 2.3: characters are cullable with a padded sphere; outlines beyond 20 m of the hero are hidden', () => {
  const cull = srcOf('render/cull.js'), out = srcOf('render/outline.js'), m = srcOf('main.js');
  assert.ok(/export const PAD = 2;/.test(cull) && cull.includes('new THREE.Sphere(s.c.clone(), s.r * pad)') && cull.includes('o.frustumCulled = true;'));
  assert.ok(cull.includes('for (const k of [0.1, 0.5, 0.9])'), 'measured in the poses of every clip, not only at rest');
  assert.ok(cull.includes('if (!s) { o.boundingSphere = null; o.frustumCulled = false; continue; }'), 'a mesh that cannot be measured is always drawn, as before');
  for (const [f, k] of [['game/actors.js', 'cullable(this.root, anims);'], ['game/walkers.js', 'cullable(root, gltf.animations);'], ['game/minigames.js', 'cullable(root, gltf.animations);'], ['game/combat.js', 'cullable(inner, gltf.animations);']]) assert.ok(srcOf(f).includes(k), f);
  assert.ok(out.includes('export function cullOutlines(x, z, far = 20)') && out.includes('(o.userData.far ? far : far + 3)'), 'two distances: no blinking');
  assert.equal(out.split('!o.userData.far').length - 1, 3, 'the three places that show an outline all respect the distance');
  assert.ok(m.includes('cullOutlines(player.pos.x, player.pos.z);'));
});

// Step 2.3 (third part, 01/12): the orchard fence was 208 meshes, the vegetable beds 90, the child's garden 128.
test('review step 2.3: still meshes that share a material are one mesh per square; what moves or changes is left alone', () => {
  const c = srcOf('world/common.js'), w = srcOf('world/index.js');
  const body = c.slice(c.indexOf('export function mergeStatic(root, skip = null, cell = TREE_CELL, maxTris = 400)'), c.indexOf('export function buildTerrain'));
  assert.ok(body.length > 500, 'mergeStatic is in world/common.js');
  for (const k of ['!o.visible', 'o.userData.update', 'o.userData.live', 'o.userData.particles', 'o.userData.far', 'o.userData.treeCell', '(skip && skip(o))']) assert.ok(body.includes(k), 'left alone: ' + k);
  for (const k of ['o.isInstancedMesh || o.isSkinnedMesh', 'o.children.length', 'Array.isArray(m)', 'm.transparent', '/wind/.test(', 'isInterleavedBufferAttribute']) assert.ok(body.includes(k), 'not merged: ' + k);
  assert.ok(c.includes('export function mergeStatic(root, skip = null, cell = TREE_CELL, maxTris = 400)') && body.includes('/ 3 > maxTris) return false;') && body.includes('Math.floor(c.x / cell), Math.floor(c.z / cell)') && body.includes('o.material.uuid'), 'one mesh per material and square');
  assert.ok(body.includes('if (list.length < 2) continue;') && body.includes('m4.determinant() < 0'), 'single meshes stay; mirrored copies keep their faces outside');
  assert.ok(body.includes('new THREE.Mesh(geo, o0.material)'), 'the merged mesh keeps the material (night lamps, painted surface)');
  assert.ok(w.includes('const apart = new Set([...Object.values(detail), ...Object.values(bridges).flatMap((b) => [b.model, b.broken])]);') && w.includes('mergeStatic(root, (o) => apart.has(o))'), 'bridges and the layers of the graphics level are not merged');
  assert.ok(srcOf('game/homes.js').includes('lot.garden.add(bake(gardenDecor('), "the child's garden is one mesh");
  assert.ok(srcOf('world/plants.js').includes('for (const f of Object.keys(src)) mergeStatic(src[f], null, Infinity);'), 'the nine berry clusters of a bush are one mesh');
  // characters far from the hero cast no shadow (two distances, found at the moment of the switch)
  const cull = srcOf('render/cull.js'), m = srcOf('main.js');
  assert.ok(cull.includes('export function cullShadows(x, z, far = 18)') && cull.includes('> (e.off ? far : far + 3)') && cull.includes('if (!CAST.some((e) => e.root === root)) CAST.push({ root, off: false });'));
  assert.ok(cull.includes("if (o.castShadow) { o.castShadow = false; o.userData.shadowFar = true; }") && cull.includes("else if (o.userData.shadowFar) { o.castShadow = true; o.userData.shadowFar = false; }"), 'only shadows it switched off come back');
  assert.ok(m.includes('if (QUALITY[quality].shadow) cullShadows(player.pos.x, player.pos.z, QUALITY[quality].castFar);') && /medium: \{[^}]*castFar: 18/.test(m) && /high: \{[^}]*castFar: 32/.test(m));
});

// Step 2.4 (bug 14): no shader is compiled again in the middle of play; a bolt of lightning is two meshes refilled in place.
test('review step 2.4 (bug 14): spells keep one drawn material of each shader; a bolt is two meshes rewritten in place', () => {
  const sp = srcOf('game/spells.js'), v = srcOf('game/vfx.js'), m = srcOf('main.js'), post = srcOf('render/post.js');
  assert.equal(sp.split('c.material.dispose()').length - 1, 0, 'no effect disposes its materials directly any more');
  assert.ok(sp.includes('if (!keep) { if (f.o) this.free(f.o); this.fx.splice(i, 1); }') && sp.includes('this.fx.splice(0).forEach((f) => { if (f.o) this.free(f.o); });'));
  assert.ok(sp.includes('this.kept.set(key, m); if (old) old.dispose();') && sp.includes("if (!drawn) { m.dispose(); return; }"), 'the newest DRAWN material replaces the kept one');
  assert.ok(sp.includes('for (const m of V.guardMats()) this.kept.set(this.shaderKey(m), m);') && v.includes('export function guardMats()'));
  const bolt = sp.slice(sp.indexOf('  bolt(a, b, o = {}) {'), sp.indexOf('  jag(A, B, w, life)'));
  assert.ok(!bolt.includes('V.stripGeo(') && bolt.includes('glow.geometry = V.stripsGeo(wide, cam, glow.geometry); core.geometry = V.stripsGeo(thin, cam, core.geometry);'));
  assert.equal(bolt.split('new THREE.Mesh(').length - 1, 2, 'two meshes for the whole bolt, forks included');
  assert.ok(v.includes('export function stripsGeo(strips, camera, geo = null)') && v.includes('if (!fresh) { geo.attributes.position.needsUpdate = true; return geo; }'));
  assert.ok(v.includes('export function jagPoints(A, B, rough = 0.5, rnd = Math.random, count = 0)'), 'forks keep their number of points, so the geometry can be refilled');
  // shaders compiled ahead of time are compiled for the target the scene is drawn into, after everything of the region is in the scene
  assert.ok(post.includes('target() { if (!this.on) return null; this.size(); return this.scene; }'));
  const warm = m.indexOf('renderer.setRenderTarget(post.target()); const ready = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); await ready;');
  assert.ok(warm > 0, 'compiled for the post target');
  const enter = m.lastIndexOf('world = await buildWorld(scene, staticModel, animatedModel);', warm);
  for (const k of ['placeHomeDoor(name); buildPortals();', 'await wild.addLand(name, landModel);', 'if (spells) { await spells.lib.loading; spells.warm(); }']) { const at = m.indexOf(k, enter); assert.ok(at > enter && at < warm, 'before the compile: ' + k); }
  assert.ok(m.includes('spells = new Spells({ scene, wild, player, camera, canvas, renderer,'));
});

// Step 4.4 (01/12): the hunt board has two jobs that make the child read.
test('review step 4.4: two of the four jobs of every land describe the monster instead of naming it (fetch, spot)', async () => {
  const R = await import('../src/core/rules.js'), Z = await import('../src/core/zones.js'), S = await import('../src/core/save.js');
  assert.equal(R.compassOf(10, 0), 'east'); assert.equal(R.compassOf(0, 10), 'south'); assert.equal(R.compassOf(-10, -10), 'north-west'); assert.equal(R.compassOf(-62, -24), 'west');
  assert.equal(Object.keys(R.LAND_READ).length, 9);
  for (const [land, list] of [0, 1].flatMap((round) => Object.keys(R.LAND_HUNTS).map((l) => [l, R.huntsOf(l, round)]))) {      // (23/12) both texts of a board
    assert.equal(list.length, 4); assert.deepEqual(list.map((h) => h.type || 'hunt'), ['hunt', 'fetch', 'spot', 'hunt'], land);
    for (const q of list.filter((h) => h.type)) {
      const m = R.MONSTERS[q.kind], z = Z.ZONES[land].find((x) => x.kind === q.kind), where = R.compassOf(z.x, z.z); assert.ok(z.n >= q.need, land);
      for (const t of Object.values(q.en)) {
        assert.ok(t.includes('level ' + m.level), `${land} ${q.kind}: the level is in the description`); assert.ok(new RegExp('\\b' + m.el + '\\b').test(t), `${land} ${q.kind}: the element`);
        assert.ok(t.includes('the ' + where), `${land} ${q.kind}: lives in the ${where}`);
        for (const w of m.name.toLowerCase().split(' ')) assert.ok(!new RegExp('\\b' + w + 's?\\b', 'i').test(t), `${land} ${q.kind}: the description must not say "${w}"`);
        assert.ok(!/[àáảãạăâđêôơư]/i.test(t));
      }
      assert.ok(q.en.easy.length < q.en.hard.length); assert.ok(q.exp > 0 && q.gold > 0);
      const vi = R.huntVi(q, m.name); assert.ok(!vi.includes(m.name), 'the Vietnamese line keeps the secret too'); assert.ok(vi.includes(String(q.gold)));
    }
    assert.ok(R.huntVi(list[0], 'Spark Cactus').includes('Spark Cactus'), 'a plain job still names its monster');
  }
  // a fetch job: only the described monster gives the thing, by chance, and surely after two that had nothing
  const p = S.newProfile('An', 6), h = R.hunt(p, 'desert'); h.i = 1; h.active = true; h.got = 0;
  const q = R.LAND_HUNTS.desert[1]; assert.equal(q.type, 'fetch'); assert.equal(R.huntMark(q, h), '🎒 0/3');
  let n = R.killNews(p, 'spark', 'desert', () => 0); assert.deepEqual([n.done, n.found, n.wrong, h.got], [false, null, false, 0]);
  for (let k = 0; k < 2; k++) R.killNews(p, 'spark', 'desert', () => 0); n = R.killNews(p, 'spark', 'desert', () => 0); assert.equal(n.wrong, true, 'the fourth wrong monster: read the board again');
  assert.equal(R.killNews(p, 'spark', 'mountain', () => 0).wrong, false, 'no hint for a monster beaten in another land');
  n = R.killNews(p, 'scorpion', 'desert', () => 0.99); assert.equal(n.found, null); n = R.killNews(p, 'scorpion', 'desert', () => 0.99); assert.equal(n.found, null);
  n = R.killNews(p, 'scorpion', 'desert', () => 0.99); assert.deepEqual(n.found, { en: 'spice bag', vi: 'túi gia vị', got: 1, need: 3 }, 'the third one surely has it');
  n = R.killNews(p, 'scorpion', 'desert', () => 0.1); assert.equal(n.found.got, 2); n = R.killNews(p, 'scorpion', 'desert', () => 0.1); assert.equal(n.done, true); assert.equal(h.got, 3);
  assert.equal(R.killNews(p, 'scorpion', 'desert', () => 0.1).found, null, 'a finished job counts no more');
  // a spot job: the game says the name of the monster met; the board asks for it among three names
  h.i = 2; h.got = 0; const s = R.LAND_HUNTS.desert[2]; assert.equal(R.huntMark(s, h), '🔎 0/3');
  n = R.killNews(p, 'djinn', 'desert'); assert.deepEqual(n.seen, { name: 'Dust Djinn', got: 1, need: 3 }); assert.equal(R.countKill(p, 'djinn'), false); assert.equal(R.countKill(p, 'djinn'), true);
  for (let k = 0; k < 20; k++) { const ask = R.spotQuestion('desert', s); assert.equal(ask.options.length, 3); assert.equal(new Set(ask.options).size, 3); assert.equal(ask.options[ask.a], 'Dust Djinn'); }
  // every line a board can show is explained word by word when the child asks ("Chưa hiểu")
  const { explain: ex } = await import('../src/core/explain.js'), lines = Object.keys(R.HUNT_KEY).flatMap((l) => [...R.huntsOf(l), ...R.huntsOf(l, 1)]).flatMap((x) => [...Object.values(x.en), ...(x.item ? ['You found a ' + x.item.en + '!'] : [])]);
  for (const t of [...lines, 'Which monster was it?', 'Not that one. Beat one more and read its name!', '2 of 3. Keep looking!']) assert.deepEqual(ex(t).unknown, [], t);
  // the plain jobs of the first three maps are as they were
  const v = R.hunt(p, 'village'); v.active = true; v.got = 0; const first = R.HUNTS[0]; for (let k = 0; k < first.need - 1; k++) assert.equal(R.countKill(p, first.kind), false); assert.equal(R.countKill(p, first.kind), true);
  const c = srcOf('game/combat.js'); assert.ok(c.includes('if (q.type) return null;'), 'no arrow to the monster of a reading job'); assert.ok(c.includes('spotQuestion(this.region, q)') && c.includes('h.got = q.need - 1'), 'a wrong name: one more monster, then ask again');
});
// Step 4.3 (01/12): one reading job in each land.
test('review step 4.3: every land of maps 1-12 has a letter to read (two levels, line for line) and three questions about it', async () => {
  const Lt = await import('../src/core/letters.js'), { LAND_IDS } = await import('../src/core/regions/lands.js'), { explain: ex } = await import('../src/core/explain.js'), Q = await import('../src/core/quests.js'), S = await import('../src/core/save.js');
  assert.deepEqual(Object.keys(Lt.LETTERS).sort(), [...LAND_IDS, 'village', 'harbor', 'forest'].sort());
  for (const [land, L] of Object.entries(Lt.LETTERS)) {
    assert.equal(L.easy.length, L.hard.length, land + ': the two levels go line for line'); assert.ok(L.easy.length >= 4 && L.title && L.intro); assert.equal(L.ask.length, 3);
    assert.ok(L.easy.join(' ').length < L.hard.join(' ').length, land + ': the hard letter is the longer one');
    for (const a of L.ask) {
      assert.equal(new Set(a.options).size, 3, a.q); assert.ok(a.line >= 0 && a.line < L.easy.length); assert.ok(/\?$/.test(a.q));
      // the answer can be found in the line the question points at, in both letters: its last word is there
      const key = a.options[0].toLowerCase().replace(/[^a-z' ]/g, '').split(' ').filter((w) => w.length > 2).pop();
      const said = (t) => t.toLowerCase().includes(key) || (key === 'times' && /twice|two times/.test(t.toLowerCase())) || (key === 'fly' && /fly/i.test(t)) || (key === 'one' && /one/.test(t));
      assert.ok(said(L.easy[a.line]) && said(L.hard[a.line]), `${land}: "${a.options[0]}" is in line ${a.line} of both letters`);
    }
    for (const t of [L.title, L.intro, ...L.easy, ...L.hard, ...L.ask.flatMap((a) => [a.q, ...a.options])]) { assert.ok(!/[àáảãạăâđêôơư]/i.test(t), t); assert.deepEqual(ex(t).unknown, [], t); }
    for (let k = 0; k < 3; k++) for (let n = 0; n < 6; n++) { const q = Lt.letterQuestion(land, k); assert.equal(q.options[q.a], L.ask[k].options[0]); assert.equal(new Set(q.options).size, 3); }
    assert.deepEqual(Lt.letterLines(land, 6), L.easy); assert.deepEqual(Lt.letterLines(land, 9), L.hard);
  }
  // the save: a new field, absent in old saves; the land's quest list has the reading job after the hunt job
  const p = S.newProfile('An', 6); assert.equal(Lt.letterRead(p, 'desert'), false); assert.equal(Lt.markLetter(p, 'desert'), true); assert.equal(Lt.letterRead(p, 'desert'), true); assert.equal(Lt.letterRead(p, 'sky'), false); assert.equal(Lt.markLetter(p, 'isle'), false);
  const ids = Q.MAIN.map((q) => q.id), at = ids.indexOf('desert_read'); assert.ok(at > 0 && ids[at - 1] === 'desert_hunt' && ids[at + 1] === 'desert_own' && ids[at + 2] === 'desert_lesson');
  const job = Q.MAIN[at], fresh = S.newProfile('Bi', 6); assert.equal(job.done(fresh), false); assert.equal(job.done(p), true);
  fresh.flags.boss5 = true; assert.equal(job.done(fresh), true, 'a child who already beat the land\'s guard is not sent back for the letter');
  for (const land of [...LAND_IDS, 'village', 'harbor', 'forest']) assert.ok(ids.includes(land + '_read'), land);
  // (04/12) maps 1-3: Sam has the letter; the job follows the map's last job before its guard, and a child past the map is not sent back
  for (const [land, before, past] of [['village', 'gate', 'map2'], ['harbor', 'hunt3', 'boss4'], ['forest', 'hunt2', 'boss2']]) {
    const k = ids.indexOf(land + '_read'), q = Q.MAIN[k], f = S.newProfile('Bo', 8); assert.equal(ids[k - 1], before, land);
    assert.equal(q.done(f), false); f.flags[past] = true; assert.equal(q.done(f), true, land + ': past the map'); const g = S.newProfile('Cu', 6); Lt.markLetter(g, land); assert.equal(q.done(g), true);
  }
  assert.ok(srcOf('main.js').includes("samLetter('village', () => story.talkSam())") && srcOf('main.js').includes("samLetter('harbor',") && srcOf('main.js').includes("samLetter('forest',") && srcOf('main.js').includes('const { letter: unread, lesson: ready, passage } = teacherHas(land)') && srcOf('main.js').includes('!(v && !f.forest_open)'), 'Sam offers the letters of maps 1-3');
  const m = srcOf('main.js'); assert.ok(m.includes("'Read the letter · Đọc lá thư'") && m.includes('Letters.markLetter(profile, land)'), 'the keeper offers the letter');
  assert.ok(m.includes('vi: tip, tip: true') && !srcOf('ui/ui.js').includes('Ý chính'), 'the hint under a letter line is not shown as the meaning of the line');
  assert.ok(m.indexOf("opts.push('Yes, please! · Học luôn')") < m.indexOf("opts.push('Read the letter · Đọc lá thư')"), 'the lesson stays the first choice');
});
// Bug 19 (01/12): leaves between the camera and the hero are not drawn.
test('review bug 19: every tree material drops the leaves between the camera and the hero; main.js tells the shader where the hero is', () => {
  const c = srcOf('world/common.js'), m = srcOf('main.js');
  assert.ok(c.includes('export const PEEK = { value: new THREE.Vector3() };') && c.includes('export function peek(mat)'));
  assert.equal(c.split('peek(windy(').length - 1, 4, 'the two kinds of Tripo tree material, the green Tripo oak (06/12) and the trees drawn in code');
  const body = c.slice(c.indexOf('export function peek(mat)'), c.indexOf('export function windy('));
  assert.ok(body.includes("key() + '|peek'"), 'its own program: three.js must not reuse the shader of a material without it');
  assert.ok(body.includes('if (prev) prev(sh, r);') && body.includes('sh.uniforms.uPeek = PEEK;'), 'chained after the paint and wind hooks, one shared uniform');
  assert.ok(body.includes('peekAlong < peekLen - 1.2') && body.split('discard;').length - 1 === 2, 'only what is NEARER than the hero: a cone towards the hero and the leaves right at the camera');
  assert.ok(/uniform vec3 uPeek;\nvoid main\(\) \{\n/.test(body), 'the inserted GLSL keeps its line breaks');
  assert.ok(m.includes('if (game.noPeek || room) PEEK.value.set(0, 0, 0);') && m.includes('.applyMatrix4(camera.matrixWorldInverse)'), 'off indoors; the hero in view space every frame');
  assert.ok(m.indexOf('cam.update(real, player.pos);') < m.indexOf('PEEK.value.set(player.pos.x'), 'after the camera has moved');
});
// Bugs 18 and 25 (01/12): the horizon of each land, the camera on arrival.
test('review bug 18 and 25: six lands have their own horizon; on arrival the camera does not sit inside the portal arch', async () => {
  const W = await import('../src/core/world.js'), { LAND, LAND_IDS } = await import('../src/core/regions/lands.js'), L = await import('../src/core/layout.js');
  const own = LAND_IDS.filter((id) => L.REGIONS[id].horizon); assert.deepEqual(own.sort(), ['city', 'crystal', 'desert', 'mountain', 'ruins', 'volcano']);
  for (const id of LAND_IDS) assert.ok(L.REGIONS[id].horizon || L.REGIONS[id].noFar, id + ': its own horizon, or open sky');
  assert.equal(L.REGIONS.city.horizon.shape, 'tower'); assert.equal(L.REGIONS.desert.horizon.cap, null); assert.equal(L.REGIONS.village.horizon, undefined, 'the first maps keep the blue mountains');
  const c = srcOf('world/common.js'), body = c.slice(c.indexOf('export function mountains() {'), c.indexOf('export function critters() {'));
  assert.equal(body.split('R(').length - 1, 7, 'the seeded numbers are drawn as before (five a peak, two a hill): the rest of the scenery does not move');
  assert.ok(body.includes("H.cap === undefined ? 0xf4f8ff : H.cap") && body.includes('if (hill) parts.push'));
  // (18/12, turn 131) no swirl in the arches any more: the camera of a hero coming through a gate stands behind them on the gate's side
  for (const id of LAND_IDS) for (const g of W.gatesOf(id)) { const a = W.arrivalFrom(id, g.to); assert.ok(Math.abs(Math.sin(a.cam - g.a)) < 1e-9 && Math.cos(a.cam - g.a) > 0, id + ': the camera looks into the land'); }
  assert.equal(W.arrivalYaw('village', L.REGIONS.village.SPAWN.x, L.REGIONS.village.SPAWN.z), 0.25, 'far from a portal: the usual view');
  assert.ok(srcOf('main.js').includes('cam.tYaw = cam.yaw = view ? view.cam : WORLD.arrivalYaw(name, x, z,'));
});
// The parent's three decisions of 02/12: fewer monsters in the lands, a word every 4-5 monsters in several forms, the time counter.
test('12/12, "phải tư duy khi đặt cây, đá": the village has no wild tree, rock or chest where it should not; willows stand in a row on the banks', async () => {
  const V = await import('../src/core/regions/village.js'), Z = await import('../src/core/zones.js'), CH = readFileSync(new URL('../src/game/chests.js', import.meta.url), 'utf8').replace(/\r/g, '');
  L.setRegion('village');
  assert.deepEqual(V.GROUNDS, Z.ZONES.village.map((z) => [z.x, z.z, z.r]), 'GROUNDS of the region file are the hunting grounds of zones.js');
  const wild = L.TREES.filter((t) => !t.planted), planted = L.TREES.filter((t) => t.planted), willows = planted.filter((t) => t.look === 'willow');
  for (const t of [...wild, ...V.NEW_TREES.map(([x, z]) => ({ x, z }))]) { assert.ok(!V.inYard(t.x, t.z), `a wild tree inside the village at ${t.x.toFixed(0)},${t.z.toFixed(0)}`); assert.ok(!V.inGround(t.x, t.z, 1.5), 'a tree in a hunting ground'); assert.ok(!L.inWater(t.x, t.z), 'a tree in the water'); }
  assert.ok(planted.filter((t) => V.inYard(t.x, t.z) && t.look !== 'willow').length <= 6, 'a handful of trees planted on purpose inside the village, no more');
  assert.ok(willows.length >= 10 && willows.every((t) => { const d = Math.abs(t.x - V.riverNow(t.z)) - V.RIVER_HALF; return d > 1.5 && d < 5; }), 'the willows stand 2-5 m from the water, nowhere else');
  assert.ok(willows.some((t) => t.x < V.riverNow(t.z)) && willows.some((t) => t.x > V.riverNow(t.z)), 'on both banks');
  for (const t of planted) { assert.ok(L.pathDistance(t.x, t.z) > 2, 'a planted tree is not on a road'); assert.ok(L.BRIDGES.every((b) => Math.hypot(t.x - b.x, t.z - b.z) > 9), 'nor at a bridge'); }
  assert.equal(planted.filter((t) => t.mark).length, 2, 'two landmark trees');
  for (const r of L.ROCKS) assert.ok(V.rockOk(r.x, r.z));
  const spots = JSON.parse(/CHEST_SPOTS = (\[\[.*?\]\]);/.exec(CH)[1]); assert.equal(spots.length, 5);
  for (const [x, z] of spots) { assert.ok(V.GROUNDS.every(([gx, gz, r]) => Math.hypot(x - gx, z - gz) > r + 8), `chest ${x},${z} is out of the hunting grounds`); assert.ok(L.walkable(x, z - 1.4, 0.5) && !L.inWater(x, z)); }
});

test('12/12, the parent after playing: hunting alone is a long road (quests and learning fill the bar), each monster is a longer fight, they come back more slowly', async () => {
  const P = await import('../src/core/progress.js'), S = await import('../src/core/save.js'), RU = await import('../src/core/rules.js');
  assert.equal(P.LAND_FROM, 20); for (const L of [20, 24, 35, 69]) assert.equal(P.killsPerLevel(L), P.LAND_KILLS); assert.equal(P.LAND_KILLS, 400); assert.equal(P.killsPerLevel(19), 460); assert.equal(P.killsPerLevel(4), 320); assert.equal(P.killsPerLevel(12), 432);
  const land = (from) => [0, 1, 2, 3, 4].reduce((a, k) => a + P.killsPerLevel(from + k), 0); assert.equal(land(20), 2000); assert.equal(land(50), 2000);
  // "học tập qua làm nhiệm vụ để kiếm EXP lên cấp chứ không phải đánh quái là chính": what quests and a day of learning pay, in bars
  { const Q = await import('../src/core/quests.js'), bar = (L, e) => e / P.expNeed(L), land = Q.MAIN.filter((q) => q.id.startsWith('desert_')).reduce((a, q) => a + bar(22, P.questExp(22, q)), 0);
    assert.ok(land >= 1.2 && land <= 1.6, `the main quests of a land are 1.2-1.6 levels (${land.toFixed(2)})`);
    const first = ['letter', 'jars', 'bridge', 'gate', 'village_read'].reduce((a, id) => a + bar(2, P.questExp(2, Q.MAIN.find((q) => q.id === id))), 0); assert.ok(first >= 1 && first <= 1.6, `the main quests of the village are more than a level (${first.toFixed(2)})`);
    const day = P.LESSON_ANSWERS * P.LEARN.lesson + 5 * P.LEARN.chest + 6 * P.LEARN.bubbleNew + 3 * P.DAILY_SHARE; assert.ok(day >= 0.55 && day <= 0.75, `a day's lesson, five chests, six new words and the three daily jobs: over half a level (${day.toFixed(2)})`);
    assert.ok(day > 150 / P.LAND_KILLS, 'that day is worth more than 150 monsters'); assert.equal(P.QUEST_SHARE, 1);
    for (const list of Object.values(RU.LAND_HUNTS)) { const jobs = list.reduce((a, h) => a + h.exp / P.expNeed(RU.MONSTERS[h.kind].level), 0); assert.ok(jobs >= 0.2 && jobs <= 0.6, `the board of a land is a fifth to a half of a level (${jobs.toFixed(2)})`); }
    const read = Object.values(RU.LAND_HUNTS).flat().filter((h) => h.type), plain = Object.values(RU.LAND_HUNTS).flat().filter((h) => !h.type); assert.ok(read.length >= 18 && read.every((h) => h.exp / RU.MONSTERS[h.kind].exp > Math.max(...plain.filter((q) => q.kind === h.kind).map((q) => q.exp / RU.MONSTERS[q.kind].exp), 0)), 'a job that has to be READ pays more than a plain hunt of the same monster'); }
  assert.equal(P.WORD_DROPS, false, 'no word drops from a monster any more');
  // a longer fight, a little less from every bite; an hour of hunting buys about what it bought (fewer kills, more gold each, gear priced in fewer kills)
  assert.ok(P.hitsToKill(1) >= 5 && P.hitsToKill(1) / (3 + 0.25) >= 1.5 && P.hitsToKill(40) === 16); assert.equal(P.MOB_BITES, 13);
  for (const L of [1, 10, 30, 60]) { const was = Math.max(40, Math.round(Math.round(2 + L * 0.9) * 15 / 5) * 5), now = P.weaponCost(L); assert.ok(now >= was * 0.8 && now <= was * 1.25, `level ${L}: a weapon costs about what it cost (${was} -> ${now})`); assert.ok(P.mobGold(L) >= Math.round(2 + L * 0.9) * 1.5); }
  assert.deepEqual(RU.RESPAWN, { normal: 32, elite: 60, boss: 300 });
  // a save from before: the EXP in the bar stays what it was (a smaller part of the new, longer bar; nothing is lost, nothing breaks), and a bar from the few hours of the short bars still levels up
  const p = S.newProfile('An', 6); p.flags.map2 = true; p.flags.forest_open = true; for (const g of [5, 10, 15, 20]) (p.gates = p.gates || {})[g] = true; p.flags.met_desert = true; p.region = 'desert';
  p.stats.level = 22; p.stats.exp = 30000; assert.ok(p.stats.exp < P.expNeed(22)); let ups = S.addExp(p, 10); assert.ok(ups === 0 && p.stats.exp === 30010 && p.stats.level === 22);
  p.stats.exp = P.expNeed(22) + 500; ups = S.addExp(p, 10); assert.ok(ups >= 1 && Number.isFinite(p.stats.exp) && p.stats.exp >= 0 && p.stats.level >= 23);
});
test('review step 3.3 (the rules stay in core/drops.js; since 12/12 no monster drops a word): five forms, never the form of the question before; wrong spellings are not real words', async () => {
  const D = await import('../src/core/drops.js');
  let since = 0, drops = 0; const at = []; for (let kill = 1; kill <= 27; kill++) { since += 1; if (D.dropDue(since, drops)) { at.push(kill); since = 0; drops += 1; } } assert.deepEqual(at, [4, 9, 13, 18, 22, 27]);
  assert.deepEqual(D.FORMS, ['mean', 'word', 'listen', 'spell', 'grammar', 'gap']);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), seen = new Set(); let last = '';
  for (let k = 0; k < 300; k++) { const f = D.pickForm({ word: 'neighbourhood', last, voice: true, grammar: true, example: true, rnd }); assert.notEqual(f, last, 'not the form of the question before'); seen.add(f); last = f; }
  assert.deepEqual([...seen].sort(), [...D.FORMS].sort(), 'all six forms come up');
  for (let k = 0; k < 50; k++) { const f = D.pickForm({ word: 'go', last: 'mean', voice: false, grammar: false, rnd }); assert.equal(f, 'word', 'no voice, no grammar, a short word: the other vocabulary form'); }
  for (let k = 0; k < 50; k++) assert.notEqual(D.pickForm({ word: 'cinema', last: 'word', lastOfCard: 'mean', voice: true, grammar: true, rnd }), 'mean', 'a word does not get the form it had last time');
  assert.equal(D.misspell('go'), null); assert.equal(D.spellable('art gallery'), true); assert.equal(D.spellable('TV'), false);
  for (const w of ['cinema', 'art gallery', 'neighbourhood', 'exhausted', 'be keen on', 'temple', 'hate']) for (let k = 0; k < 20; k++) {
    const m = D.misspell(w, rnd); assert.equal(m.length, 2); assert.equal(new Set([w, ...m]).size, 3, w + ': three different spellings'); for (const x of m) { assert.equal(x.length >= w.length - 1 && x.length <= w.length + 1, true); assert.equal(x[0], w[0], 'the first letter stays'); }
  }
  for (let k = 0; k < 60; k++) { const m = D.misspell('form', rnd, (x) => x === 'from'); if (m) assert.ok(!m.includes('from'), 'a wrong spelling that is a real word is never offered'); }
  const m = srcOf('main.js'), c = srcOf('game/combat.js'); assert.ok(!m.includes('wordDrop') && !c.includes('wordDrop') && !m.includes('dropped a word'), '12/12: the hunting grounds ask no words');
});
test('review step 4.1: the time counter sorts every second into one activity, skips an empty chair, keeps 35 days, and the admin panel shows it', async () => {
  const T = await import('../src/core/playtime.js');
  assert.equal(T.activity({ asking: true, fighting: true, room: true }), 'learn'); assert.equal(T.activity({ talking: true, board: true }), 'read'); assert.equal(T.activity({ board: true, fighting: true }), 'game'); assert.equal(T.activity({ board: true, study: true }), 'learn', 'a mini game made of English is learning'); assert.equal(T.activity({ study: true }), 'walk');
  assert.equal(T.activity({ fighting: true, room: true }), 'fight'); assert.equal(T.activity({ room: true }), 'home'); assert.equal(T.activity({}), 'walk');
  assert.equal(T.activity({ asking: true, idle: T.IDLE_AFTER }), null, 'nobody at the keyboard: not counted, whatever is on screen'); assert.equal(T.activity({ idle: T.IDLE_AFTER - 1 }), 'walk');
  const p = {}; for (let k = 0; k < 600; k++) T.tick(p, 'fight', 0.5, '2026-12-02'); for (let k = 0; k < 240; k++) T.tick(p, 'learn', 0.5, '2026-12-02'); T.tick(p, 'read', 60, '2026-12-01'); T.tick(p, 'nonsense', 5, '2026-12-02'); T.tick(p, 'walk', -1, '2026-12-02');
  const day = T.sum(p, ['2026-12-02']); assert.equal(day.fight, 300); assert.equal(day.learn, 120); assert.equal(day.total, 420); assert.equal(T.sum(p, ['2026-12-01']).read, 1, 'one frame never counts for more than a second');
  const r = T.report(p, '2026-12-02'); assert.deepEqual([r.today.total, r.today.minutes.fight, r.today.minutes.learn, r.today.learn], [7, 5, 2, 29]); assert.equal(r.days, 1); assert.equal(r.week.total, 7);
  assert.deepEqual(T.lastDays('2026-03-01', 3), ['2026-02-27', '2026-02-28', '2026-03-01']); assert.equal(T.dayKey(new Date(2026, 0, 5)), '2026-01-05'); assert.equal(T.learnShare(T.sum({}, ['2026-12-02'])), 0);
  const q = {}; for (let d = 1; d <= 40; d++) T.tick(q, 'walk', 1, `2027-01-${String(d).padStart(2, '0')}`.replace('-01-3', d > 31 ? '-02-0' : '-01-3').replace('-01-4', '-02-1')); assert.ok(Object.keys(q.time.d).length <= T.KEEP_DAYS);
  // an old save has no time record: the report is all zeros, and a broken one is repaired
  assert.equal(T.report({}, '2026-12-02').week.total, 0); const broken = { time: 'x' }; T.tick(broken, 'walk', 1, '2026-12-02'); assert.equal(T.sum(broken, ['2026-12-02']).walk, 1);
  const m = srcOf('main.js'), a = srcOf('ui/admin.js');
  assert.ok(m.includes('Playtime.tick(profile, kind, real, Playtime.dayKey())') && m.includes('!profile.admin') && m.includes("for (const ev of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart'])"));
  assert.ok(a.includes('${this.timeRows()}') && a.includes('Playtime.report(o, today)') && a.includes('filter((o) => !o.admin)'), 'a row for every child, not for the admin');
});
// The rest of step 5.1 (02/12): smaller bars and tags over the monsters.
test('review step 5.1 (rest): a monster\'s health bar, badge and level tag are smaller, and far monsters show none', () => {
  const c = srcOf('game/combat.js');
  assert.ok(c.includes('const BAR_W = 0.72, BAR_NEAR = 7, TAG_NEAR = 16;'));
  assert.equal(c.split('bar.scale.set(BAR_W, ').length - 1, 3, 'every kind of monster body gets the narrow bar'); assert.equal(c.split('back.scale.set(BAR_W + 0.04, ').length - 1, 3);
  assert.ok(!/bar\.scale\.set\(1, /.test(c) && !c.includes('bar.position.set(-0.5, '), 'no bar of the old width is left');
  assert.ok(c.includes('m.bar.scale.x = Math.max(0.001, m.hp / m.def.hp) * BAR_W;'), 'a full bar is as wide as its dark back');
  assert.ok(c.includes('const show = m.hp < m.def.hp || d < BAR_NEAR;') && c.includes('m.lvTag.visible = show || m.boss || d < TAG_NEAR;'), 'a hurt monster always shows its bar; a guard always shows its level');
});
// Step 4.5 (02/12): one page of a story a day, and the weekend fair.
test('review step 4.5: Mai reads one page of the story a day (two levels, one question), and learning pays more at the weekend', async () => {
  const SR = await import('../src/core/serial.js'), { explain: ex } = await import('../src/core/explain.js');
  assert.equal(SR.STORY.pages.length, 14); assert.equal(SR.STORIES.length, 3); assert.equal(SR.STORY2.pages.length, 14); assert.equal(SR.STORY3.pages.length, 14); assert.equal(SR.PAGES, 42);
  for (const [n, g] of SR.STORIES.flatMap((st) => st.pages).entries()) {
    assert.ok(g.easy.length >= 1 && g.easy.length <= 2 && g.hard.length >= 1 && g.hard.length <= 2, 'page ' + (n + 1)); assert.ok(g.easy.join(' ').length < g.hard.join(' ').length, 'the hard page is the longer one');
    assert.equal(new Set(g.ask.options).size, 3); assert.ok(/\?$/.test(g.ask.q));
    for (const t of [...g.easy, ...g.hard, g.ask.q, ...g.ask.options]) { assert.ok(t.length <= 200, 'fits the talk box: ' + t); assert.ok(!/[àáảãạăâđêôơư]/i.test(t)); assert.deepEqual(ex(t).unknown, [], t); }
    for (let k = 0; k < 5; k++) { const q = SR.storyQuestion(n); assert.equal(q.options[q.a], g.ask.options[0]); }
    assert.deepEqual(SR.pageOf(n, 6).lines, g.easy); assert.deepEqual(SR.pageOf(n, 8).lines, g.hard); assert.equal(SR.pageOf(n, 6).no, (n % 14) + 1); assert.equal(SR.pageOf(n, 6).of, 14); assert.equal(SR.pageOf(n, 6).title, SR.STORIES[Math.floor(n / 14)].title);
  }
  // one page a day, in order, none after the last; an old save has no record
  const p = {}; assert.equal(SR.pageDue(p, 100), 0); assert.equal(SR.turnPage(p, 100), true); assert.equal(SR.pageDue(p, 100), -1, 'not twice a day'); assert.equal(SR.turnPage(p, 100), false);
  assert.equal(SR.pageDue(p, 101), 1); for (let d = 101; d < 101 + 13; d++) assert.equal(SR.turnPage(p, d), true); assert.equal(p.serial.n, 14);
  // (04/12) the second story follows on the next day, with the same save field
  assert.equal(SR.pageDue(p, 114), 14); assert.equal(SR.pageOf(14, 6).no, 1); for (let d = 114; d < 114 + 14; d++) assert.equal(SR.turnPage(p, d), true); assert.equal(p.serial.n, 28);
  // (04/12, turn 95) and the third one after it
  assert.equal(SR.pageDue(p, 128), 28); assert.equal(SR.pageOf(28, 8).title, 'Momo and the Moon Cakes'); for (let d = 128; d < 128 + 14; d++) assert.equal(SR.turnPage(p, d), true); assert.equal(p.serial.n, 42); assert.equal(SR.pageDue(p, 500), -1, 'every story is over');
  assert.equal(SR.pageOf(42, 6), null);
  // the fair: Saturday and Sunday
  assert.equal(SR.fairBoost(new Date(2026, 11, 5)), 1.5); assert.equal(SR.fairBoost(new Date(2026, 11, 6)), 1.5); assert.equal(SR.fairBoost(new Date(2026, 11, 2)), 1); assert.equal(SR.isWeekend(new Date(2026, 11, 4)), false);
  const m = srcOf('main.js');
  assert.ok(m.includes("navigator.webdriver && !/[?&]fair=1/.test(location.search) ? 1 : Serial.fairBoost(new Date())"), 'the automatic tests see an ordinary day');
  assert.equal(m.split('* fair()').length - 1, 8, 'the lesson, the game gate, the bubbles, the chests, every learnPay, (14/12) the two jobs of the residents and (16/12) the reading passage');
  assert.ok(m.includes("b.id === 'mai' ? Serial.pageDue(profile, Review.today()) : -1") && m.includes('else if (k === 2 && story) storyPage(who, pageNo);'), 'only Mai, once a day');
  assert.ok(m.indexOf('...(story ? [story] : [])') < m.indexOf("'See you! · Tạm biệt'], base = job ? 0 : -1;"), 'the story line stands before the goodbye: the chat and the walk keep their numbers');
});
test('leaving the home hides its tool bar at once (it waited for the next frame: a second on a slow machine)', () => {
  const h = srcOf('ui/home.js'), close = h.slice(h.indexOf('  close() { if (!this.inside) return;'), h.indexOf('  key(code) {'));
  assert.ok(close.includes("this.tools.classList.remove('on');") && close.indexOf("this.tools.classList.remove('on');") < close.indexOf('this.api.onClose()'));
});
// Bugs 13 and 16 (02/12).
test('review bug 16: at the last level of the game gold is paid in full; at the top of an earlier map the fading starts again every day', async () => {
  const S = await import('../src/core/save.js'), P = await import('../src/core/progress.js');
  const p = S.newProfile('An', 6); p.region = 'village'; p.stats.level = 5; assert.equal(S.atCap(p), true);
  assert.equal(S.capGold(p, 100, 500), 50); for (let k = 0; k < 40; k++) S.capGold(p, 100, 500); assert.equal(S.capGold(p, 100, 500), 0, 'after thirty rewards in one day: none');
  assert.equal(S.capGold(p, 100, 501), 50, 'the next day it starts at half again'); assert.equal(p.capDay, 501);
  const old = S.newProfile('Bi', 6); old.region = 'village'; old.stats.level = 5; old.capN = { 5: 99 }; assert.equal(S.capGold(old, 100, 777), 50, 'a save from before (a full counter, no day): the count starts again');
  const top = S.newProfile('Cu', 8); top.region = 'dream'; top.stats.level = P.MAX_LEVEL; Object.assign(top.flags, { map2: true, forest_open: true }); assert.equal(P.levelCap(top), P.MAX_LEVEL);
  for (let k = 0; k < 60; k++) assert.equal(S.capGold(top, 100, 500), 100, 'level 70: full gold, however many rewards');
});
test('review bug 13: every save has a number, and the desktop file wins over the page storage when it is the newer one', async () => {
  const S = await import('../src/core/save.js');
  const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => m.delete(k), m }; };
  const st = mem(), store = S.load(st); assert.equal(store.seq, undefined); store.profiles.push(S.newProfile('An', 6)); S.persist(store, st); assert.equal(store.seq, 1); S.persist(store, st); assert.equal(store.seq, 2);
  assert.equal(S.load(st).seq, 2, 'the number is kept in the save'); assert.equal(S.load(st).profiles[0].name, 'An');
  const c = srcOf('core/save.js'), load = c.slice(c.indexOf('export function load('), c.indexOf('export function persist('));
  assert.ok(load.includes("(Number(file.seq) || 0) > (Number(main.seq) || 0)") && load.includes("loadInfo.recovered = 'newer-file'"), 'the newer copy is taken');
  assert.ok(load.includes('const fRaw = fileRaw()') && load.indexOf('const fRaw = fileRaw()') < load.indexOf('if (main) return main;'), 'the file is looked at before the page storage is trusted');
  assert.ok(srcOf('main.js').includes("Save.loadInfo.recovered !== 'newer-file'"), 'taking the newer file is not announced as a broken save');
  // the real thing: the page storage is full, so only the file gets the next save; the next start reads the file
  const files = []; globalThis.eqDesktop = { readSave: () => files[files.length - 1] || '', writeSave: (t) => files.push(t) };
  const realLS = globalThis.localStorage, m2 = new Map(); let full = false; const ls = { getItem: (k) => (m2.has(k) ? m2.get(k) : null), setItem: (k, v) => { if (full && k === S.KEY) throw new Error('QuotaExceededError'); m2.set(k, String(v)); } };
  Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true });
  try {
    const a = S.load(); a.profiles.push(S.newProfile('An', 6)); a.profiles[0].stats.level = 3; S.persist(a);
    full = true; a.profiles[0].stats.level = 9; assert.throws(() => S.persist(a), 'the page storage refuses, the game is told'); assert.equal(JSON.parse(files[files.length - 1]).profiles[0].stats.level, 9, 'the file has the new save');
    assert.equal(JSON.parse(ls.getItem(S.KEY)).profiles[0].stats.level, 3, 'the page storage still holds the old one');
    const back = S.load(); assert.equal(back.profiles[0].stats.level, 9, 'the newer file wins (it was the old page copy, which then overwrote the file)'); assert.equal(S.loadInfo.recovered, 'newer-file');
    full = false; S.persist(back); assert.equal(S.load().profiles[0].stats.level, 9); assert.equal(S.loadInfo.recovered, '', 'both copies agree again');
  } finally { delete globalThis.eqDesktop; if (realLS) Object.defineProperty(globalThis, 'localStorage', { value: realLS, configurable: true }); else delete globalThis.localStorage; }
});
test('the boards of the first three maps have reading jobs too, late in their lists: one in the village, two in the forest, two in the harbour', async () => {
  const R = await import('../src/core/rules.js'), Z = await import('../src/core/zones.js'), { explain: ex } = await import('../src/core/explain.js');
  const kinds = (list) => list.map((h) => h.type || 'hunt').join(' ');
  assert.equal(kinds(R.HUNTS), 'hunt hunt hunt hunt spot hunt'); assert.equal(kinds(R.FOREST_HUNTS), 'hunt hunt hunt hunt fetch spot hunt'); assert.equal(kinds(R.HARBOR_HUNTS), 'hunt hunt hunt fetch spot hunt');
  for (const [reg, list] of [0, 1].flatMap((round) => ['village', 'forest', 'harbor'].map((l) => [l, R.huntsOf(l, round)]))) for (const q of list.filter((h) => h.type)) {      // (23/12) both texts of a board
    const m = R.MONSTERS[q.kind], z = Z.ZONES[reg].find((x) => x.kind === q.kind), where = R.compassOf(z.x, z.z); assert.ok(z.n >= q.need && q.exp > 0 && q.gold > 0, reg);
    const twins = Z.ZONES[reg].filter((x) => { const o = R.MONSTERS[x.kind]; return o.level === m.level && o.el === m.el && R.compassOf(x.x, x.z) === where; });
    assert.equal(twins.length, 1, `${reg} ${q.kind}: element, level and place name one hunting ground only`);
    for (const t of Object.values(q.en)) {
      assert.ok(t.includes('level ' + m.level) && new RegExp('\\b' + m.el + '\\b').test(t) && t.includes('the ' + where), `${reg} ${q.kind}: ${t}`);
      for (const w of m.name.toLowerCase().split(' ')) assert.ok(!new RegExp('\\b' + w + 's?\\b', 'i').test(t), `${reg} ${q.kind}: the description must not say "${w}"`);
      assert.deepEqual(ex(t).unknown, [], t);
    }
    assert.ok(!R.huntVi(q, m.name).includes(m.name));
  }
  // the same for the nine lands: a description names one ground only
  for (const [land, list] of Object.entries(R.LAND_HUNTS)) for (const q of list.filter((h) => h.type)) { const m = R.MONSTERS[q.kind], z = Z.ZONES[land].find((x) => x.kind === q.kind), where = R.compassOf(z.x, z.z);
    assert.equal(Z.ZONES[land].filter((x) => { const o = R.MONSTERS[x.kind]; return o.level === m.level && o.el === m.el && R.compassOf(x.x, x.z) === where; }).length, 1, land + ' ' + q.kind); }
  // the first job of every board is still a plain one (the browser tests and a beginner start there)
  for (const list of [R.HUNTS, R.FOREST_HUNTS, R.HARBOR_HUNTS]) assert.equal(list[0].type, undefined);
});
// (23/12, point 36 of docs/RA_SOAT_MAT_TRE_EM.md)
test('a board that starts again shows its second texts: the same monster and number, another story, thing and place words that are true on the map', async () => {
  const R = await import('../src/core/rules.js'), Z = await import('../src/core/zones.js'), S = await import('../src/core/save.js'), L = await import('../src/core/layout.js'), { LAND } = await import('../src/core/regions/lands.js'), { PLAY } = await import('../src/core/regions/harbor.js');
  const boards = { village: { x: -6.2, z: 0.6 }, forest: { x: -33.5, z: 46 }, harbor: PLAY.board }, seen = new Set();
  for (const region of Object.keys(R.HUNT_KEY)) {
    const one = R.huntsOf(region), two = R.huntsOf(region, 1), board = boards[region] || LAND[region].board; assert.equal(two.length, one.length); assert.equal(R.SECOND[region].length, one.length, region); assert.equal(R.huntsOf(region, 2), one);
    one.forEach((a, k) => { const b = two[k], id = region + ' ' + k;
      for (const f of ['kind', 'type', 'need', 'drop', 'gold', 'exp']) assert.equal(b[f], a[f], id + ' ' + f);
      for (const lv of ['easy', 'hard']) { const t = b.en[lv]; assert.notEqual(t, a.en[lv], id); assert.ok(!seen.has(t), t); seen.add(t); assert.ok(!/[àáảãạăâđêôơư]/i.test(t)); assert.ok(/[.!?]$/.test(t), t); assert.ok(t.length < (lv === 'easy' ? 210 : 270), `${id} ${lv}: ${t.length}`); }
      assert.ok(b.en.easy.length < b.en.hard.length, id);
      if (!b.type) { const words = b.en.easy.toLowerCase(), names = R.MONSTERS[b.kind].name.toLowerCase().split(' '); assert.ok(names.some((w) => words.includes(w.slice(0, -1))), id + ': a plain job names its monster'); assert.equal(b.at, undefined); return; }
      if (b.type === 'fetch') { assert.notEqual(b.item.en, a.item.en); assert.notEqual(b.item.vi, a.item.vi); for (const t of Object.values(b.en)) assert.ok(t.includes(b.item.en.split(' ').pop().slice(0, -1)), id + ': the thing is in the text'); }
      // the place words are measured: near = 36 m at most; past = the same way from the board (35 degrees) and farther out; a wind = the ground lies on that side of it
      const [how, mark] = b.at, l = L.REGIONS[region].LANDMARKS.find((x) => x.id === mark), z = Z.ZONES[region].find((x) => x.kind === b.kind); assert.ok(l, id + ' ' + mark); const [mx, mz] = l.spot || [l.x, l.z], name = { sky: { belltower: 'bell tower' } }[region]?.[mark] || l.en;
      if (how === 'near') assert.ok(Math.hypot(mx - z.x, mz - z.z) <= 36, id);
      else if (how === 'past') { const p = Math.atan2(mz - board.z, mx - board.x), g = Math.atan2(z.z - board.z, z.x - board.x), d = Math.abs(Math.atan2(Math.sin(p - g), Math.cos(p - g))); assert.ok(d < 35 / 57.3 && Math.hypot(mx - board.x, mz - board.z) < Math.hypot(z.x - board.x, z.z - board.z), id); }
      else assert.equal(R.compassOf(z.x - mx, z.z - mz), how, id);
      const say = how === 'near' ? '(near|close to|not far from)' : how === 'past' ? '(past|beyond)' : how + ' of';
      for (const t of Object.values(b.en)) { assert.ok(new RegExp(`${say} the (${name}|old gate)`).test(t), `${id}: ${t}`); for (const other of ['fire', 'ice', 'wind', 'thunder'].filter((e) => e !== R.MONSTERS[b.kind].el)) assert.ok(!new RegExp(`\\b${other}\\b`).test(t), `${id}: "${other}" would mislead`); }
    });
  }
  // a hint about magic is true: the element it names beats the monster's (the stone turtles are thunder: ice, never wind)
  const { elementFactor } = await import('../src/core/skills.js'); let hints = 0;
  for (const region of Object.keys(R.HUNT_KEY)) for (const round of [0, 1]) for (const q of R.huntsOf(region, round)) for (const t of Object.values(q.en)) {
    const h = /\b(fire|ice|wind|thunder) (?:works well on|beats|melts|cools) (\w+)/i.exec(t); if (!h) continue; hints += 1;
    assert.equal(h[2].toLowerCase(), R.MONSTERS[q.kind].el, `${region}: the hint names the element: ${t}`); assert.ok(elementFactor(h[1].toLowerCase(), R.MONSTERS[q.kind].el) > 1, `${region}: ${t}`);
  }
  assert.ok(hints >= 6, String(hints));
  // the round follows from the number of jobs done; a save in the middle of a job goes on
  const p = S.newProfile('An', 6), h = R.hunt(p, 'desert'), list = R.huntsOf('desert');
  for (const [i, round] of [[0, 0], [3, 0], [4, 1], [7, 1], [8, 0], [13, 1]]) { h.i = i; assert.equal(R.jobNow(p, 'desert'), R.huntsOf('desert', round)[i % list.length], String(i)); }
  h.i = 5; h.active = true; h.got = 1; const n = R.killNews(p, 'scorpion', 'desert', () => 0.1); assert.deepEqual(n.found, { en: 'water bottle', vi: 'bình nước', got: 2, need: 3 });
  assert.equal(R.jobNow(S.newProfile('B', 8), 'village').kind, 'slime');
  const c = srcOf('game/combat.js'), m = srcOf('main.js'); assert.ok(!c.includes('huntsOf(') && !m.includes('huntsOf('), 'the game always asks for the job of the round (jobNow)');
});
test('review bug 26 and 27: a focused window is never left paused; the way back to an earlier map is always open', async () => {
  const W = await import('../src/core/world.js'), S = await import('../src/core/save.js');
  const p = S.newProfile('An', 6); p.stats.level = 3;      // a very old save: standing in the forest far below level 10, nothing unlocked
  assert.equal(W.canGo(p, 'forest', 'village').ok, true, 'forest → village'); assert.equal(W.canGo(p, 'harbor', 'village').ok, true); assert.equal(W.canGo(p, 'desert', 'forest').ok, true); assert.equal(W.canGo(p, 'sky', 'mountain').ok, true);
  assert.equal(W.canGo(p, 'village', 'forest').ok, false, 'the way FORWARD still asks for its conditions'); assert.equal(W.canGo(p, 'forest', 'desert').ok, false); assert.ok(W.canGo(p, 'village', 'forest').missing.length > 0);
  assert.equal(W.canGo(p, 'village', 'nowhere').ok, false);
  const m = srcOf('main.js'); assert.ok(m.includes("addEventListener('focus', () => { hiddenWin = false; });") && m.includes('if (!document.hidden) hiddenWin = false;'));
});
test('the gap form: an example sentence for the words of all twelve units of grades 6 to 9, each with one gap that takes the card word', async () => {
  const fs = await import('node:fs'), { EXAMPLES, exampleOf } = await import('../src/core/examples.js'), { explain: ex } = await import('../src/core/explain.js'), D = await import('../src/core/drops.js');
  assert.deepEqual(Object.keys(EXAMPLES).sort(), [6, 7, 8, 9].flatMap((g) => Array.from({ length: 12 }, (_, k) => `g${g}_u${String(k + 1).padStart(2, '0')}`)).sort()); let total = 0;
  for (const [unit, list] of Object.entries(EXAMPLES)) {
    const data = JSON.parse(fs.readFileSync(new URL(`../data/learning/${unit}.json`, import.meta.url), 'utf8')), words = new Map(data.vocabulary.map((w) => [w.word.toLowerCase(), w.vi])), gloss = new Map(data.vocabulary.map((w) => [w.word.toLowerCase(), w.vi]));
    for (const [word, s] of Object.entries(list)) {
      total += 1; assert.ok(words.has(word.toLowerCase()), `${unit}: "${word}" is a word of the unit`); assert.equal(word, word.toLowerCase(), `${unit}: "${word}" is written in small letters (a capital would give the answer away)`); assert.equal(s.split('___').length, 2, `${unit} ${word}: one gap`);
      assert.ok(!/[àáảãạăâđêôơư]/i.test(s) && /[.!?]$/.test(s) && s.length <= 110, s);
      assert.ok(!new RegExp('\\b' + word.replace(/[-]/g, '[- ]') + '\\b', 'i').test(s), `${unit} ${word}: the sentence must not say the word itself`);
      assert.deepEqual(ex(s.replace('___', word), gloss).unknown, [], `${unit} ${word}: every word of the sentence can be explained: ${s}`);
      assert.equal(exampleOf(`${unit}:${word.toLowerCase()}`), s);
    }
    assert.ok(Object.keys(list).length >= Math.min(18, Math.ceil(words.size * 0.7)), unit + ': at least eighteen words (or most of a short unit) have a sentence');
  }
  assert.ok(total >= 1020, `${total} sentences`); const { gapChoices } = await import('../src/core/examples.js');
  { const c = gapChoices('g6_u03:generous'); assert.ok(c.length >= 10 && !c.includes('generous') && !c.includes('kind') && c.includes('shy'), 'the wrong choices are words with a sentence of their own: "kind" (which would fit) is never one'); assert.deepEqual(gapChoices('g5_u01:hobby'), []); } assert.equal(exampleOf('g5_u01:hobby'), ''); assert.equal(exampleOf('g7_u01:hobby'), ''); assert.equal(exampleOf('nonsense'), '');
  for (let k = 0; k < 40; k++) assert.notEqual(D.pickForm({ word: 'go', voice: false, grammar: false, example: false }), 'gap', 'no sentence, no gap form');
  // (12/12) the game no longer asks the gap form after a monster; the sentences stay for the lessons to come
});
// Bugs 22 and 23 (01/12).
test('review bug 22 and 23: what a region leaves on the graphics card is freed; the world behind a mini game board is drawn sparsely', () => {
  const m = srcOf('main.js'), w = srcOf('world/index.js');
  assert.ok(m.includes('for (const m of [].concat(o.material || [])) { if (m.map && m.map.isCanvasTexture) m.map.dispose(); m.dispose(); } }); portalGroup = null;'), 'portal arches');
  assert.ok(srcOf('game/combat.js').includes('clearShots() { for (const s of this.shots) { if (s.fx) { s.fx.orbEnd(s.g, false, true); continue; } s.g.removeFromParent(); s.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } this.shots.length = 0; }'), 'monster shots');
  assert.ok(srcOf('game/spells.js').includes("if (st.done) { f.t = 1e9; return; }") && srcOf('game/spells.js').includes('if (st.end > 0.25) f.t = 1e9;'), 'a monster orb (step 6.2) and its tail end through Spells.free');
  assert.ok(srcOf('game/floaters.js').includes('else { f.tex.dispose(); f.s.material.dispose(); }'), 'numbers beyond the pool');
  assert.ok(w.includes("const MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap'];") && w.includes('for (const k of MAPS) if (m[k] && m[k].isTexture) m[k].dispose();'), 'pictures of the models of the region left');
  assert.ok(m.includes('const still = !room && !!(arcade && arcade.open); boardT = still ? boardT - raw : 0; const drawWorld = !still || boardT <= 0; if (drawWorld) { boardT = 0.25; renderer.info.reset(); }'));
  assert.ok(m.includes('else if (drawWorld) { post.setSun(camera, sunDir); post.render(scene, camera); }'));
});

test('13/12, "Đợt 1: học cho ra học": the sentence with a gap, the typed word, the sentence put in order, the plan of the daily lesson', async () => {
  const fs = await import('node:fs'), T = await import('../src/core/tasks.js'), { EXAMPLES } = await import('../src/core/examples.js'), G = await import('../src/core/grammar.js'), P = await import('../src/core/progress.js');
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  let gaps = 0, typed = 0, hears = 0;
  for (const unit of Object.keys(EXAMPLES)) {
    const data = JSON.parse(fs.readFileSync(new URL(`../data/learning/${unit}.json`, import.meta.url), 'utf8')), pool = data.vocabulary.filter((w) => w.word.length <= 18).map((w) => ({ id: `${unit}:${w.word.toLowerCase()}`, word: w.word, vi: w.vi }));
    for (const c of pool) {
      const q = T.gapQuestion(c, pool, rnd); if (!q) { assert.equal(T.hasGap(c, pool), false); continue; }
      gaps += 1; assert.equal(q.options.length, 3); assert.equal(q.options[q.a], c.word); assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 3, `${c.id}: three different words`);
      assert.ok(q.en.includes('___') && !q.full.includes('___') && q.full.includes(c.word), c.id);
      for (const o of q.options) if (o !== c.word) assert.ok(EXAMPLES[unit][o.toLowerCase()] || EXAMPLES[unit][o], `${c.id}: the wrong word "${o}" has a sentence of its own (so it was written not to fit this one)`);
      const four = T.gapQuestion(c, pool, rnd, 3); if (four) assert.equal(four.options.length, 4);
    }
    typed += pool.filter((c) => T.typeable(c.word)).length;
    // the plan of a lesson of this unit: five cards, at least one sentence with a gap, and one typed word at the end
    const five = T.lessonCards(pool, {}, [], rnd), plan = T.lessonPlan(five, { pool, voice: false });
    assert.equal(five.length, 5); assert.equal(new Set(five.map((c) => c.id)).size, 5); assert.ok(plan.length === 5 || plan.length === 6, unit);
    if (five.some((c) => T.hasGap(c, pool))) assert.ok(plan.some((x) => x.form === 'gap'), `${unit}: the lesson asks one sentence with a gap`);
    if (five.some((c) => T.typeable(c.word))) { assert.equal(plan[plan.length - 1].form, 'type'); assert.ok(five.includes(plan[plan.length - 1].card)); }
    assert.ok(plan.slice(0, 5).every((x) => ['mean', 'word', 'gap'].includes(x.form)), `${unit}: with the voice off nothing is asked by ear`);
    const loud = T.lessonPlan(five, { pool, voice: true }); assert.ok(loud.slice(0, 5).some((x) => x.form === 'listen' || x.form === 'gap' || x.form === 'hear'));
    // (13/12, turn 116, A2) with the voice on, the third word is heard in its whole sentence when it has one; a sentence with a gap is still asked
    if (T.hasGap(five[2], pool)) { assert.equal(loud[2].form, 'hear', `${unit}: the third word is heard in a sentence`); hears += 1; }
    if (five.filter((c) => T.hasGap(c, pool)).length >= 2) assert.ok(loud.some((x) => x.form === 'gap'), `${unit}: a sentence to read too`);
  }
  assert.ok(hears >= 30, `${hears} of 48 units hear a whole sentence`);
  assert.ok(gaps >= 950, `${gaps} cards can be asked as a sentence with a gap`); assert.ok(typed >= 900, `${typed} cards can be typed`);
  // a lesson reviews: with words met before, no more than three of the five are new, and the due ones come in
  const pool = Array.from({ length: 12 }, (_, i) => ({ id: 'u:w' + i, word: 'word' + 'abcdefghijkl'[i], vi: 'nghĩa ' + i })), words = { 'u:w0': { box: 1, due: 0, right: 2 }, 'u:w1': { box: 0, due: 0, right: 0 }, 'u:w2': { box: 4, due: 99, right: 5 } };
  const five = T.lessonCards(pool, words, ['u:w1', 'u:w0'], rnd); assert.equal(five.filter((c) => !words[c.id]).length, 3); assert.ok(five.some((c) => c.id === 'u:w0') && five.some((c) => c.id === 'u:w1'));
  const plan = T.lessonPlan(five, { pool, known: (c) => c.id === 'u:w0' }); assert.equal(plan[plan.length - 1].card.id, 'u:w0', 'the typed word is one the child knew before');
  // typing: capitals, spaces and hyphens do not count; one letter off is "near", not right
  assert.equal(T.typeCheck('school bag', 'School Bag'), 'ok'); assert.equal(T.typeCheck('school bag', 'schoolbag'), 'ok'); assert.equal(T.typeCheck('well-paid', 'well paid'), 'ok');
  assert.equal(T.typeCheck('compass', 'compas'), 'near'); assert.equal(T.typeCheck('friend', 'freind'), 'near'); assert.equal(T.typeCheck('compass', 'ruler'), 'wrong'); assert.equal(T.typeCheck('compass', '  '), 'empty');
  assert.equal(T.typeHint('school bag'), '______ ___'); assert.equal(T.typeHint('school bag', 1), 's_____ b__'); assert.equal(T.typeHint('well-paid', 1), 'w___-p___');
  assert.equal(T.typeShown('school bag', 'schoo'), 'schoo_ ___'); assert.equal(T.typeShown('school bag', 'schoolba'), 'school ba_'); assert.equal(T.typeLength('school bag'), 9);
  assert.ok(T.typeable('pencil case') && T.typeable("don't") && T.typeable('hands-on')); assert.ok(!T.typeable('TV') && !T.typeable('road sign/ Traffic sign') && !T.typeable('(the) Netherlands') && !T.typeable('extraordinarily long'));
  const { NAMES } = await import('../src/core/explain.js');
  // building: every grammar sentence of every unit can be put in order, the mixed pieces are never the answer, long sentences come in groups
  let built = 0;
  for (const gr of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) for (const g of G.grammarFor(gr, u, 99)) {
    const full = g.q.replace('___', g.options[g.a]), b = T.buildTiles(full, rnd); assert.ok(b, full); built += 1;
    assert.ok(b.answer.length >= 4 && b.answer.length <= 8, `${full}: four to eight pieces`); assert.equal(T.buildSentence(b), full.trim().split(/\s+/).join(' '));
    assert.ok(!/[.?!]$/.test(b.answer[b.answer.length - 1]), `${full}: no end mark on the last piece`); { const w = b.answer[0].split(' ')[0].replace(/[^A-Za-z']/g, ''); assert.ok(!/^[A-Z]/.test(b.answer[0]) || w === 'I' || /^I'/.test(w) || NAMES.has(w.replace(/'s$/, '')), `${full}: no capital on the first piece (${b.answer[0]})`); }      // (16/12) no clue in the pieces
    assert.deepEqual([...b.tiles].sort(), [...b.answer].sort()); assert.ok(!T.buildRight(b.answer, b.tiles), `${full}: the pieces are shown mixed`); assert.ok(T.buildRight(b.answer, [...b.answer]));
  }
  assert.ok(built >= 900, `${built} sentences`);
  assert.equal(T.buildTiles('Go home now.'), null); assert.equal(T.buildTiles('She ___ to school every day.'), null);
  assert.ok(T.buildRight(['the', 'cat', 'saw', 'the', 'dog.'], ['the', 'cat', 'saw', 'the', 'dog.'])); assert.equal(T.buildLead(['I', 'am', 'here', 'now.'], ['I', 'am', 'now.', 'here']), 2);
  // the lesson still pays about a fifth of a level for nine right answers
  const pay = P.LESSON_ANSWERS * P.LEARN.lesson; assert.ok(pay >= 0.19 && pay <= 0.24, `nine right answers: ${pay.toFixed(3)} of a level`);
  // the exam: with a gap function two of the vocabulary questions are sentences; without one the paper is as before
  const E = await import('../src/core/exam.js'), data = JSON.parse(fs.readFileSync(new URL('../data/learning/g6_u02.json', import.meta.url), 'utf8')), cards = data.vocabulary.map((w) => ({ id: `g6_u02:${w.word.toLowerCase()}`, word: w.word, vi: w.vi }));
  let gapsAsked = 0;
  for (let n = 0; n < 20; n++) {
    const paper = E.buildExam({ cards, grammar: G.grammarFor(6, 2, 20), rnd, gap: (c, r) => T.gapQuestion(c, cards, r, 3) }), kinds = paper.questions.map((q) => q.kind);
    assert.equal(paper.questions.length, E.EXAM_TOTAL); const ng = kinds.filter((k) => k === 'gap').length; assert.ok(ng <= E.GAP_MAX); gapsAsked += ng; assert.equal(kinds.filter((k) => k === 'vocab' || k === 'gap').length, 4);
    for (const q of paper.questions.filter((x) => x.kind === 'gap')) { assert.equal(q.options.length, 4); assert.equal(q.options[q.a], q.card.word); assert.ok(q.en.includes('___') && q.explain.en.includes(q.card.word)); }
    assert.ok(E.buildExam({ cards, grammar: G.grammarFor(6, 2, 20), rnd }).questions.every((q) => q.kind !== 'gap'));
  }
  assert.ok(gapsAsked >= 24, `twenty papers ask ${gapsAsked} sentences with a gap (two each when the words drawn have a sentence)`);
});

test('13/12, the parent\'s page "Tuần này của con": the counts of a day, the week, the words missed most, what to do', async () => {
  const W = await import('../src/core/weekly.js'), PT = await import('../src/core/playtime.js');
  const p = { words: {}, skills: {}, stats: { level: 3 } }, today = '2026-12-13', num = 20800;
  assert.match(W.weekReport(p, today, num).advice.join('|'), /^Tuần này bé chưa chơi ngày nào\. Hẹn bé [^|]+$/);
  // answers are counted where every answer of the game is recorded (Save.recordSkill), under the day of the machine
  S.recordSkill(p, 'vocabulary', true, 0); S.recordSkill(p, 'grammar', false, 0); const key = PT.dayKey();
  assert.deepEqual(p.week.d[key].slice(0, 2), [2, 1]);
  // (22/12, turn 137) a language mini game adds its answers at once, but moves no daily quest (the hook) and an empty result adds nothing
  { let calls = 0; const was = S.hooks.skill; S.hooks.skill = () => { calls += 1; }; const m = { words: {}, skills: {} }; S.recordGame(m, 'listening', 5, 8); S.recordGame(m, 'reading', 9, 6); S.recordGame(m, 'reading', 0, 0); S.recordGame(m, 'reading', undefined, undefined); S.hooks.skill = was;
    assert.equal(calls, 0); assert.deepEqual(m.week.d[key].slice(0, 2), [14, 11]); assert.deepEqual(m.skills, { listening: { attempts: 8, correct: 5, firstTry: 5, hints: 0 }, reading: { attempts: 6, correct: 6, firstTry: 6, hints: 0 } }); }
  const q = { words: {}, week: { d: {} } };
  for (const [day, asked, right, min] of [['2026-12-11', 20, 9, 30], ['2026-12-12', 12, 6, 25], ['2026-12-13', 10, 5, 20], ['2026-12-01', 50, 50, 10]]) { W.note(q, { asked, right }, day); PT.tick(q, 'walk', 1, day); q.time.d[day] = [min * 12, min * 6, 0, 0, 0, min * 42]; }
  W.note(q, { lessons: 1, typed: 4, typedRight: 1, built: 1, builtRight: 1 }, '2026-12-13'); W.note(q, { nonsense: 5 }, '2026-12-13');
  for (let i = 0; i < 14; i++) q.words['g6_u01:word' + i] = { box: i % 5, due: num - 1 + (i % 3), seen: 6, right: 3, wrong: i, last: num - i, first: i < 4 ? num - i : undefined };
  const r = W.weekReport(q, today, num);
  assert.equal(r.days.length, 7); assert.equal(r.days[6].day, today); assert.equal(r.days[6].label, 'CN 13/12'); assert.equal(r.days[5].label, 'T7 12/12');
  assert.equal(r.total.asked, 42); assert.equal(r.total.right, 20); assert.equal(r.total.pct, 48); assert.equal(r.total.played, 3); assert.equal(r.total.minutes, 75); assert.equal(r.total.english, 23); assert.equal(r.total.lessons, 1);
  assert.equal(r.count.met, 14); assert.equal(r.count.fresh, 4); assert.equal(r.count.firm, q.words && Object.values(q.words).filter((x) => x.box >= 3).length);
  assert.ok(r.hard.length <= 10 && r.hard.length >= 5); assert.ok(r.hard.every((h, i) => i === 0 || r.hard[i - 1].wrong >= h.wrong)); assert.ok(r.hard.every((h) => h.box < 4 && h.wrong > 0)); assert.equal(r.hard[0].word, 'word13');
  assert.ok(r.advice.length >= 1 && r.advice.length <= 3); assert.ok(r.advice.some((a) => a.includes('bài học hằng ngày'))); assert.ok(r.advice.some((a) => a.includes('48 %')));
  // 35 days are kept, like the time counter; an old save without the field reads as an empty week
  for (let d = 1; d <= 40; d++) W.note(q, { asked: 1 }, `2027-01-${String(d).padStart(2, '0')}`); assert.ok(Object.keys(q.week.d).length <= PT.KEEP_DAYS);
  assert.equal(W.weekReport({ words: {} }, today, num).total.asked, 0);
  // a new word remembers the day it was met; a row of an older save (no `first`) still works
  const words = {}; R.record(words, 'a:b', { correct: true, hints: 0, ms: 5 }, 100); assert.equal(words['a:b'].first, 100); R.record(words, 'a:b', { correct: true, hints: 0, ms: 5 }, 103); assert.equal(words['a:b'].first, 100);
  const old = { 'a:c': { box: 1, due: 90, seen: 2, right: 1, wrong: 1, firstTry: 1, hints: 0, ms: 3, last: 90 } }; R.record(old, 'a:c', { correct: true, hints: 0, ms: 5 }, 100); assert.equal(old['a:c'].first, undefined); assert.equal(old['a:c'].box, 2);
});


test('25/12, turn 155: the parent\'s page tells lessons and mini games apart, names where a child is stuck and what was not understood, and stays true for every kind of week', async () => {
  const W = await import('../src/core/weekly.js'), PT = await import('../src/core/playtime.js'), D = await import('../src/core/deep/index.js'), { AdminPanel } = await import('../src/ui/admin.js');
  const today = PT.dayKey(), days = PT.lastDays(today, 7), num = R.today(), mk = (name) => { const p = S.newProfile(name, 6); p.time = { d: {} }; return p; }, play = (p, d, m) => { p.time.d[d] = [m * 12, m * 6, m * 20, m * 12, 0, m * 10]; };
  assert.deepEqual(W.FIELDS, ['asked', 'right', 'typed', 'typedRight', 'built', 'builtRight', 'lessons', 'visits', 'stars', 'gAsked', 'gRight'], 'new fields only at the end: the rows of old saves keep their meaning');
  assert.deepEqual(Object.keys(W.GAME_NAMES).sort(), D.DEEP_IDS.filter((x) => x !== 'chest').sort(), 'every game with levels has a name');
  const page = (p) => { const a = Object.create(AdminPanel.prototype); a.api = { profiles: () => [p] }; a.weekOpen = p.id; const h = a.weekRows(); assert.ok(!/undefined|NaN|null|\[object/.test(h), h); return h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '); };
  // a game counts itself: one visit, its answers, and the total as before
  const g = mk('G'); S.recordGame(g, 'reading', 5, 11); S.recordSkill(g, 'grammar', true, 0); { const t = W.weekReport(g, today, num).total; assert.deepEqual([t.asked, t.right, t.visits, t.gAsked, t.gRight, t.lAsked, t.lRight, t.mixed], [12, 6, 1, 11, 5, 1, 1, false]); }
  // only games, badly: nobody calls it guessing in the lessons; what helps is the lesson of the day, the helper and the lines
  const games = mk('An'); for (const d of [days[0], days[2], days[4], days[6]]) { play(games, d, 40); W.note(games, { asked: 22, right: 9, visits: 2, gAsked: 22, gRight: 9 }, d); } W.note(games, { stars: 2 }, today);
  games.mini = { lv: { courier: { top: 3, stars: [3, 1], got: [7, 1], pts: [90, 70], tries: 3 }, crane: { top: 2, stars: [2], got: [3], pts: [90, 20], tries: 1 }, shroom: { top: 2, stars: [3], got: [7], pts: [50, 0], tries: 1 }, chest: { stars: [3] }, bad: 5 } };
  games.hardLines = [{ en: 'Too old.', at: num - 7 }, null, { en: 7, at: num }, ...Array.from({ length: 10 }, (_, i) => ({ en: `Line ${i} <b>.`, at: num - 6 + Math.floor(i / 2) }))];
  { const r = W.weekReport(games, today, num), all = r.advice.join('|'); assert.equal(r.total.lAsked, 0); assert.ok(!/đoán|Tỉ lệ đúng|học đều/.test(all), all); assert.match(all, /chưa học bài học hằng ngày nào/); assert.match(all, /Night Mail .*Yes, please!/); assert.match(all, /Chưa hiểu/); assert.ok(r.advice.length <= 3);
    assert.equal(r.games.stars, 9); assert.deepEqual(r.games.stuck.map((x) => [x.id, x.level, x.tries, x.help]), [['courier', 3, 3, true], ['crane', 2, 1, false]]); assert.deepEqual(r.lines, [9, 8, 7, 6, 5, 4, 3, 2].map((i) => `Line ${i} <b>.`)); assert.equal(r.total.stars, 2);
    const t = page(games); assert.match(t, /Mini game có câu tiếng Anh: 8 lượt, 88 câu, đúng 36/); assert.match(t, /thêm 2 , có tất cả 9/); assert.match(t, /Đang vướng: Night Mail 3 lượt liền/); assert.match(t, /Line 9 &lt;b&gt;/); assert.ok(!t.includes('Too old')); }
  // good games must not hide weak lessons
  const weak = mk('Em'); for (const d of days) { play(weak, d, 30); W.note(weak, { asked: 10, right: 5, lessons: 1 }, d); W.note(weak, { asked: 20, right: 19, visits: 2, gAsked: 20, gRight: 19 }, d); } { const r = W.weekReport(weak, today, num); assert.ok(r.total.pct >= 80); assert.equal(r.total.lPct, 50); assert.match(r.advice[0], /ở bài học, rương và các câu hỏi trước khi vào trò là 50 %/); }
  // a child who only plays still answers three questions before every game: the words must be true for her, too
  const gate = mk('Gà'); for (const d of days) { play(gate, d, 30); W.note(gate, { asked: 6, right: 3 }, d); W.note(gate, { asked: 11, right: 9, visits: 1, gAsked: 11, gRight: 9 }, d); } { const all = W.weekReport(gate, today, num).advice.join('|'); assert.match(all, /chưa học bài học hằng ngày nào/); assert.match(all, /câu hỏi trước khi vào trò là 50 %/); assert.match(page(gate), /câu hỏi trước khi vào trò: 42 câu, đúng 21/); }
  // only lessons, good ones; few days; an empty week
  const less = mk('Bình'); for (const d of days.slice(2)) { play(less, d, 20); W.note(less, { asked: 11, right: 10, lessons: 1 }, d); } assert.deepEqual(W.weekReport(less, today, num).advice, ['Tuần này bé học đều và làm đúng nhiều. Giữ nhịp này.']); assert.match(page(less), /Mini game có câu tiếng Anh: 0 lượt Từ vựng/);
  const few = mk('Ít'); play(few, today, 20); W.note(few, { asked: 9, right: 9, lessons: 1 }, today); assert.match(W.weekReport(few, today, num).advice.join(), /mới chơi 1 ngày/); assert.match(page(mk('Chi')), /chưa chơi ngày nào/);
  // an old save: rows of seven numbers, no levels, no lines; the page says that the games are still inside, and a new game on an old row keeps its numbers
  const old = mk('Dũng'); delete old.mini; for (const d of days) { play(old, d, 30); (old.week = old.week || { d: {} }).d[d] = [10, 5, 0, 0, 0, 0, 1]; } { const r = W.weekReport(old, today, num); assert.equal(r.total.mixed, true); assert.equal(r.total.lAsked, 70); assert.match(r.advice[0], /gồm cả câu trong mini game/); assert.deepEqual(r.games, { stars: 0, stuck: [] }); assert.deepEqual(r.lines, []); { const t = page(old); assert.match(t, /gồm cả mini game/); assert.match(t, /Mini game có câu tiếng Anh \(đếm từ bản cập nhật 25\/12\): 0 lượt/); } }
  S.recordGame(old, 'reading', 4, 8); assert.deepEqual(old.week.d[today], [18, 9, 0, 0, 0, 0, 1, 1, 0, 8, 4]); assert.deepEqual(JSON.parse(JSON.stringify(old.week.d[today])), old.week.d[today], 'no holes in the row');
  // the line about errors: only when there are some, never a crash
  const was = globalThis.localStorage, put = (v) => { Object.defineProperty(globalThis, 'localStorage', { value: { getItem: (k) => (k === 'eq_errors_v1' ? v : null) }, configurable: true, writable: true }); return AdminPanel.prototype.errorRow.call({}); };
  try { for (const v of [null, '', '[]', '{', '7', '{"a":1}', '[null,{"at":5}]']) assert.equal(put(v), '', String(v)); const h = put(JSON.stringify([{ at: 5e11, msg: 'years ago' }, { at: Date.now() - 6e7, msg: '<x>' }, { at: Date.now() - 5e6, msg: 'b' }, null, 7])); assert.match(h, /Lỗi gần đây của game: 2 \(mới nhất \d\d\/\d\d \d\d:\d\d\).*F1/); assert.ok(!h.includes('<x>')); } finally { Object.defineProperty(globalThis, 'localStorage', { value: was, configurable: true, writable: true }); }
});
test('25/12, turn 155: one mini game is a job for a day, 1, 1 and 2 for the explorers; old saves lose nothing; a fishing ticket is one game', async () => {
  const Q = await import('../src/core/quests.js'), C = await import('../src/core/crowd.js');
  for (const id of ['mini', 'sea_games']) { const q = Q.DAILY.find((x) => x.id === id); assert.equal(q.need, 1); assert.ok(/Chơi xong 1 trò/.test(q.vi) && /^Play a /.test(q.en)); }
  assert.deepEqual(C.FAVOURS.filter((f) => f.kind === 'mini').map((f) => [f.id, f.need]), [['fav3', 1], ['fav7', 1], ['fav11', 2]]); assert.ok(C.FAVOURS.filter((f) => f.kind === 'mini').every((f) => (f.need === 1 ? /\bone\b/ : /\btwo\b/).test(f.en)));
  // taken when two games were asked for, one played since: ready now
  const p = S.newProfile('F', 6); p.tally = { mini: 4 }; p.favours = { done: { }, active: { bella: { id: 'fav3', base: 3 } } }; assert.equal(C.favourState(p, 'bella').status, 'ready'); assert.ok(C.favourTurnIn(p, 'bella').gold > 0);
  // a daily job at 1 of 2 in an old save can be claimed
  const day = '2026-12-25', d = Q.dailyOf(p, day); d.ids = ['mini', 'kill', 'right']; d.prog.mini = 1; assert.equal(Q.dailyDone(p, day), 1); assert.ok(Q.claimDaily(p, day, 'mini'));
  const f = srcOf('game/fishing.js'); assert.equal(f.split('this.onTicketDone()').length, 2); assert.match(f, /if \(this\.casts <= 0\) \{ this\.stop\('Hết mồi rồi!.*'\); return; \}/);
  // the game is over and the state is idle before the call; leaving with the last fish on the line still counts, leaving earlier does not
  assert.match(f, /const done = this\.casts <= 1 && \['reel', 'jump', 'result'\]\.includes\(this\.state\);[^]*this\.state = 'idle';[^]*if \(done && this\.onTicketDone\) this\.onTicketDone\(\);/);
});
test('13/12, turn 116 (Gói 1): thickets on the open grass of the village; harbour houses face their road; grade 6 Units 1 and 12 have twenty grammar sentences', async () => {
  const V = await import('../src/core/regions/village.js'), O = await import('../src/core/regions/outer.js'), G = await import('../src/core/grammar.js'), T = await import('../src/core/tasks.js');
  const RV = L.REGIONS.village;
  // C5: each thicket stands on walkable grass, off the paths, the yards and the hunting grounds, apart from the others, and is a solid
  assert.ok(V.THICKETS.length >= 8);
  for (const [x, z, kind] of V.THICKETS) {
    assert.ok(['rock', 'log'].includes(kind)); assert.ok(!RV.inWater(x, z) && RV.groundHeight(x, z) > 0.05 && [0, 1.57, 3.14, 4.71].filter((a) => RV.walkable(x + Math.sin(a) * 2.6, z + Math.cos(a) * 2.6, 0.3)).length >= 3, `${x},${z} on dry land, walkable round its middle stone`);
    assert.ok(RV.pathDistance(x, z) > 4 && !V.inGround(x, z, 4) && !V.inYard(x, z), `${x},${z}: not on a path, a yard or a hunting ground`);
    assert.ok(RV.lateSolids.some((s) => s.x === x && s.z === z && s.r >= 1), `${x},${z} is a solid`);
    for (const [x2, z2] of V.THICKETS) if (x2 !== x || z2 !== z) assert.ok(Math.hypot(x - x2, z - z2) > 15, 'thickets are apart');
  }
  assert.ok(V.THICKETS.filter(([x]) => x > V.EAST + 20).length >= 4, 'most of them on the Wild Meadow side of the river');
  // C5: a harbour house near a road turns its front (yaw 0 = +z) to that road; the ring houses no longer tilt at random
  const RH = L.REGIONS.harbor; let faced = 0;
  for (const b of O.housesOf('harbor')) {
    const y = O.roadYaw(b, RH.pathDistance), door = y - (O.FRONT[b.file] || 0), fx = Math.sin(door), fz = Math.cos(door);      // the door, whatever way the model was made
    if (RH.pathDistance(b.x, b.z) > 14 + b.r) { assert.equal(y, b.yaw); continue; }
    faced += 1; const ahead = RH.pathDistance(b.x + fx * (b.r + 3), b.z + fz * (b.r + 3)), behind = RH.pathDistance(b.x - fx * (b.r + 3), b.z - fz * (b.r + 3));
    assert.ok(ahead < behind, `${b.file} at ${b.x},${b.z} looks at the road, not away from it`);
  }
  assert.ok(faced >= 12, `${faced} harbour houses stand by a road`);
  for (const b of O.OUTER.harbor) assert.ok(Math.abs(b.yaw - Math.atan2(-b.x, -b.z)) < 1e-9, 'ring houses face the centre, no random tilt');
  // A3: grade 6 Units 1 and 12 have twenty sentences, and every gate's last grammar sentence can be put in order
  for (const id of ['g6_u01', 'g6_u12']) { assert.equal(G.GRAMMAR[id].length, 35); assert.ok(G.GRAMMAR[id].filter((g) => T.buildable(g.q.replace('___', g.options[g.a]))).length >= 30, id); }
});

test('14/12, Gói 3 (B1): two residents at the far landmarks of each land of the first cluster; a notebook page, then a message carried across the land', async () => {
  const RS = await import('../src/core/residents.js'), LD = await import('../src/core/regions/lands.js'), G = await import('../src/core/grounds.js'), C = await import('../src/game/content.js').catch(() => null);
  const { explain } = await import('../src/core/explain.js');
  const names = new Set();
  for (const land of ['desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream']) {      // (14/12) lands 4-6, then 7-9 (turn 121), 10-12 (turn 122)
    const list = RS.RESIDENTS[land], R = L.REGIONS[land], d = LD.LAND[land]; assert.equal(list.length, 2, land);
    const [a, b] = list; assert.equal(a.to, b.id); assert.equal(b.from, a.id);
    for (const r of list) {
      assert.ok(!names.has(r.who), r.who + ' named once'); names.add(r.who);
      const [x, z] = r.at, lm = R.LANDMARKS.find((l) => l.id === r.landmark); assert.ok(lm, r.id + ' stands at a landmark of its land');
      assert.ok(Math.hypot(lm.x - x, lm.z - z) < 10, r.id + ' within 10 m of ' + r.landmark);
      assert.ok(Math.hypot(d.keeper[0] - x, d.keeper[1] - z) > 40, r.id + ' far from the keeper and the portal (the point of B1)');
      assert.ok(R.walkable(x, z, 0.3) && !(G.ZONES[land] || []).some((g) => Math.hypot(g.x - x, g.z - z) < g.r + 3), r.id + ' on free ground, out of the hunting grounds');
      assert.ok(d.chests.every(([cx, cz]) => Math.hypot(cx - x, cz - z) > 3), r.id + ' not on a chest');
      for (const g of (LD.LAND_GAMES || []).filter((g) => g.region === land)) assert.ok(g.host.name !== r.who && Math.hypot(g.x - x, g.z - z) > 6, r.id + ': not a game host, not next to one');
      const texts = [r.hello.en, ...(r.wait ? [r.wait.en, r.thanks.en] : []), ...(r.note ? [r.note.intro, ...r.note.easy, ...r.note.hard, ...r.note.ask.flatMap((q) => [q.q, ...q.options])] : []), ...(r.message ? [r.message.intro, ...r.message.easy, ...r.message.hard, r.message.ask.q, ...r.message.ask.options] : [])];
      for (const t of texts) assert.deepEqual(explain(t, new Map(), []).unknown, [], `every word of "${t}" is in the game dictionary`);
    }
    // easy and hard are the same page line for line; the answer of each question is on its line
    assert.equal(a.note.easy.length, a.note.hard.length); assert.equal(a.message.easy.length, a.message.hard.length);
    for (const q of a.note.ask) { assert.equal(new Set(q.options).size, 3); assert.ok(q.line >= 0 && q.line < a.note.easy.length); }
    // the order of the jobs, on a fresh profile and on an older save without `residents`
    const p = { flags: {} };
    assert.equal(RS.stateOf(p, a.id), 'note'); assert.equal(RS.stateOf(p, b.id), 'wait'); assert.deepEqual(RS.waiting(p, land), [a.id]);
    RS.markNote(p, a.id); assert.equal(RS.stateOf(p, a.id), 'carry'); assert.equal(RS.stateOf(p, b.id), 'deliver'); assert.deepEqual(RS.waiting(p, land), [b.id]);
    RS.markMessage(p, b.id); assert.equal(RS.stateOf(p, a.id), 'done'); assert.equal(RS.stateOf(p, b.id), 'done'); assert.deepEqual(RS.waiting(p, land), []);
    const q = RS.question(a.message.ask, () => 0.3); assert.equal(q.options[q.a], a.message.ask.options[0]);
  }
  // B3, C1, C6: hidden chests, clumps, paved floors under the far landmarks
  for (const land of ['desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream']) {      // (14/12) lands 4-6, then 7-9 (turn 121), 10-12 (turn 122)
    const R = L.REGIONS[land], d = LD.LAND[land], Z = G.ZONES[land] || [];
    assert.ok(R.clump, land + ' grows its rocks in clumps');
    if (land === 'mountain') { const lake = R.LANDMARKS.find((l) => l.id === 'lake'); assert.ok(d.chests.every(([x, z]) => Math.hypot(x - lake.x, z - lake.z) > 9.5), 'no chest on the ice of the frozen lake'); }
    if (land === 'fairy') assert.ok(d.chests.every(([x, z]) => Math.hypot(x, z - 4) > 9), 'no chest in the Moon Pond');      // seen in a picture (turn 121)
    if (land === 'volcano') for (const [x, z] of d.chests) for (const [lx, lz, lr] of R.lava || []) assert.ok(Math.hypot(x - lx, z - lz) > lr + 4, `volcano chest ${x},${z}: 4 m or more from the lava`);
    const hidden = d.chests.filter(([x, z]) => R.pathDistance(x, z) > 3.5 && Math.hypot(x - d.keeper[0], z - d.keeper[1]) > 18);
    assert.ok(hidden.length >= 4, `${land}: at least four chests hide away from the roads and the town (${hidden.length})`);
    for (const [x, z] of d.chests) assert.ok(Z.every((g) => Math.hypot(g.x - x, g.z - z) >= g.r + 8), `${land} chest ${x},${z}: 8 m or more from every hunting ground`);
    for (const pl of R.plazas) {
      assert.ok(R.LANDMARKS.some((l) => Math.hypot(l.x - pl.x, l.z - pl.z) < 3), `${land}: the floor at ${pl.x},${pl.z} lies under a landmark`);
      assert.ok(Z.every((g) => Math.hypot(g.x - pl.x, g.z - pl.z) > g.r + pl.r + 2), `${land}: the floor at ${pl.x},${pl.z} stays 2 m off the hunting grounds`);
      assert.ok(Math.hypot(pl.x - d.boss.x, pl.z - d.boss.z) > pl.r + 12, `${land}: and off the boss's arena`);
    }
  }
  if (C && C.FRIENDS) for (const r of RS.all()) assert.ok(C.FRIENDS[r.id] && C.FRIENDS[r.id].region === r.land && C.FRIENDS[r.id].resident === r.id, r.id + ' is one of the friends drawn in its land');
});

// (16/12, Gói 4 A1) a reading passage for every land, grades 6 and 8: six to eight lines, three questions like a school test
test('16/12, Gói 4 A1: a reading passage for every land and grade (6, 8; 7, 9 since 17/12), three questions, every word in the dictionary, paid once', async () => {
  const RD = await import('../src/core/readings.js'), LD = await import('../src/core/regions/lands.js'), { explain } = await import('../src/core/explain.js');
  const lands = ['village', 'harbor', 'forest', ...LD.LAND_IDS]; assert.equal(lands.length, 12);
  const titles = new Set();
  for (const land of lands) for (const g of [6, 7, 8, 9]) {
    const r = RD.readingFor(land, g); assert.ok(r, `${land} grade ${g} has its passage`); assert.ok(!titles.has(r.title), r.title + ' once'); titles.add(r.title);
    assert.ok(r.lines.length >= 6 && r.lines.length <= 8, `${land} ${g}: six to eight lines`); assert.equal(r.ask.length, 3, `${land} ${g}: three questions`);
    assert.ok(r.ask.some((q) => q.tf) && r.ask.some((q) => !q.tf), `${land} ${g}: both kinds of question (choose, True / False)`);
    for (const q of r.ask) { assert.ok(q.line >= 0 && q.line < r.lines.length, q.q); assert.equal(new Set(q.options).size, q.options.length, q.q + ': no option twice');
      const x = RD.question(q, () => 0.7); assert.equal(x.options[x.a], q.options[0], q.q + ': the shuffled question keeps its answer'); }
    for (const s of [r.title, ...r.lines, ...r.ask.flatMap((q) => [q.q, ...q.options])]) assert.deepEqual(explain(s, new Map(), []).unknown, [], `every word of "${s}" is in the game dictionary`);
  }
  assert.equal(RD.readingFor('village', 10), null, 'no grade 10: the game says so, it does not borrow another grade');
  const p = { flags: {} }; assert.equal(RD.readDone(p, 'desert'), false, 'an older save has no readings'); RD.markRead(p, 'desert'); assert.ok(RD.readDone(p, 'desert') && !RD.readDone(p, 'sky'));
  const m = srcOf('../src/main.js');
  assert.ok(m.includes("acts.push(() => readPassage(land, who))") && m.includes("acts.push(() => readPassage(land, 'Sam'))"), 'the keepers of maps 4-12 and Sam on maps 1-3 offer the passage');
});

test('(29/12) no boss stands inside a tree or a big rock', async () => {
  const L = await import('../src/core/layout.js'), { LAND } = await import('../src/core/regions/lands.js'), was = L.NAME;
  const spots = { village: [[47.2, -52]], harbor: [[-18, -46]], forest: [[58, -44], [-46, -24]] };
  for (const [k, v] of Object.entries(LAND)) if (v.boss) spots[k] = [[v.boss.x, v.boss.z]];
  assert.equal(Object.keys(spots).length, 12);
  assert.ok(srcOf('game/combat.js').includes('BOSS_AT = { x: 47.2, z: -52 }, BOSS2_AT = { x: 58, z: -44 }') && srcOf('game/combat.js').includes('BOSS3_AT = { x: -46, z: -24 }'), 'the spots above are the ones the game uses');
  for (const [region, list] of Object.entries(spots)) {
    L.setRegion(region);
    for (const [x, z] of list) for (const t of [...L.TREES, ...L.ROCKS.filter((r) => r.s > 0.75)]) assert.ok(Math.hypot(t.x - x, t.z - z) > 3, `${region}: a tree or rock at ${t.x.toFixed(1)},${t.z.toFixed(1)} stands on the boss at ${x},${z}`);
  }
  L.setRegion(was);
});
