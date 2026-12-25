// The levels of the mini games (core/levels.js, ui/levels.js, core/deep/index.js, the hooks in main.js): node --test tests/game_levels.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as LV from '../src/core/levels.js';
import * as UI from '../src/ui/levels.js';
import * as S from '../src/core/save.js';
import { DEEP, DEEP_IDS } from '../src/core/deep/index.js';
import { BOARDS } from '../src/ui/deep/index.js';
import { DICT, NAMES, explain } from '../src/core/explain.js';
import { PRIZES } from '../src/core/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { prng, frame, run, goodLevels } from './deep_help.mjs';

const file = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r/g, ''), EMPTY = { top: 1, stars: [0, 0, 0], got: [0, 0, 0], pts: [0, 0, 0], lost: [0, 0, 0], seen: [], miss: [], tries: 0 };
const loaded = (name) => S.load({ getItem: (k) => JSON.parse(file('tests/fixtures/' + name)).storage[k] ?? null, setItem() {}, removeItem() {} }).profiles[0];

test('levels: a child with no save, an old winner, a broken save: always a clean copy', () => {
  for (const p of [null, undefined, {}, { mini: null }, { mini: 5 }, { mini: { lv: 'x' } }, { mini: { lv: { shroom: [1] } } }, { mini: { best: null } }]) assert.deepEqual(LV.lvOf(p, 'shroom', 3), EMPTY);
  assert.equal(LV.lvOf({ mini: { best: { shroom: 6 } } }, 'shroom', 3).top, 2, 'she won the lamp before there were levels'); assert.equal(LV.lvOf({ mini: { best: { shroom: 5 } } }, 'shroom', 3).top, 1); assert.equal(LV.lvOf({ mini: { best: { candy: 900 } } }, 'candy', 3).top, 1, 'no prize, no jump'); assert.equal(LV.lvOf({ mini: { best: { shroom: 8 }, lv: { shroom: { top: 1 } } } }, 'shroom', 3).top, 1);
  assert.equal(LV.lvOf({ mini: { lv: { shroom: { top: 6, stars: [1, 1, 1, 1, 1, 0] } } } }, 'shroom', 3).top, 3, 'never above the levels of the game'); assert.equal(LV.lvOf({ mini: { lv: { shroom: { top: 3, stars: [1, 1, 1] } } } }, 'shroom', 5).top, 4, 'levels that are built later open for those who finished the old ones');
  const p = { mini: { lv: { dream: { top: 2, stars: [1], book: ['a', 'b'] } } } }, c = LV.lvOf(p, 'dream', 3); assert.deepEqual(c.book, ['a', 'b']); c.book.push('c'); c.stars[0] = 3; assert.equal(p.mini.lv.dream.book.length, 2); assert.equal(p.mini.lv.dream.stars[0], 1, 'a copy');
});
test('levels: the two saves of the fixtures load, play on and are written again', () => {
  const good = loaded('save_levels.json'); assert.deepEqual(LV.lvOf(good, 'shroom', 3), { top: 3, stars: [3, 1, 0], got: [7, 1, 0], pts: [130, 75, 20], lost: [0, 0, 0], seen: ['a1', 'a5', 'p1'], miss: ['p4'], tries: 1 }); assert.deepEqual(LV.lvOf(good, 'dream', 3).got, [3, 0, 0], 'a save without got'); assert.equal(good.mini.best.shroom, 7);
  const f = LV.finish(good, 'shroom', 3, 3, { score: 7, goal: true, clean: false, skill: true, pts: 90, seen: ['m1', 'a1'], miss: ['m1'] }); assert.deepEqual([f.stars, f.newStar, f.opened, f.record, f.old], [2, 2, 0, true, 20]); assert.deepEqual(good.mini.lv.shroom.seen, ['a5', 'p1', 'm1', 'a1']); assert.deepEqual(good.mini.lv.dream.book, ['d6_1', 'd6_3'], 'the other games are left alone');
  const bad = loaded('save_levels_broken.json'), st = LV.lvOf(bad, 'shroom', 3); assert.equal(st.top, 1); assert.deepEqual(st.stars, [0, 0, 0]); assert.ok(st.pts.every((x) => x >= 0 && Number.isFinite(x))); assert.deepEqual([st.seen, st.miss, st.tries], [['a1'], [], 0]); for (const id of ['dream', 'rescue', 'candy']) assert.deepEqual(LV.lvOf(bad, id, 3), EMPTY);
  const g = LV.finish(bad, 'shroom', 3, 1, { score: 6, pts: 60 }); assert.equal(g.opened, 2); assert.equal(LV.lvOf(JSON.parse(JSON.stringify(bad)), 'shroom', 3).top, 2, 'the next visit finds it'); assert.ok(file('src/game/minigames.js').includes('if (!Array.isArray(m.stars)) m.stars = []'), 'the mini games mend a broken mini as well');
});
test('levels: stars and the open level never go down; the three stars can come on different days', () => {
  const p = {}; let r = LV.finish(p, 'shroom', 3, 1, { score: 4, goal: false, clean: true, skill: true, pts: 40 }); assert.deepEqual([r.stars, r.newStar, r.opened, r.goal], [0, 0, 0, false], 'nothing counts without the goal'); assert.equal(LV.lvOf(p, 'shroom', 3).tries, 1);
  assert.ok(!LV.helperDue(LV.lvOf(p, 'shroom', 3))); LV.finish(p, 'shroom', 3, 1, { score: 0, goal: false }); assert.ok(LV.helperDue(LV.lvOf(p, 'shroom', 3)), 'help after two visits');
  r = LV.finish(p, 'shroom', 3, 1, { score: 6, goal: true, clean: false, skill: true, helper: true, pts: 60 }); assert.deepEqual([r.stars, r.newStar, r.opened], [1, 1, 2]); assert.ok(!LV.helperDue(LV.lvOf(p, 'shroom', 3)));
  r = LV.finish(p, 'shroom', 3, 1, { score: 7, goal: true, clean: false, skill: true, pts: 90 }); assert.deepEqual([r.stars, r.newStar, r.opened, r.record], [2, 1, 0, true]); r = LV.finish(p, 'shroom', 3, 1, { score: 8, goal: true, clean: true, skill: false, pts: 80 }); assert.deepEqual([r.stars, r.newStar, r.record, r.old], [3, 1, false, 90]); assert.equal(LV.lvOf(p, 'shroom', 3).pts[0], 90);
  r = LV.finish(p, 'shroom', 3, 1, { score: 1 }); assert.equal(r.stars, 3); assert.equal(r.goal, false, 'goal from the prize score when the game does not say'); assert.equal(LV.finish(p, 'shroom', 3, 1, { score: 6 }).goal, true);
  const q = { mini: { best: {}, stars: [1], lv: { shroom: { top: 6, stars: [3, 3, 3, 2, 1, 0], pts: [9, 9, 9, 9, 9, 0] } } } }; LV.finish(q, 'shroom', 3, 3, { score: 8, goal: true, clean: true, skill: true, pts: 5 }); assert.equal(q.mini.lv.shroom.top, 6, 'a newer save in an older game loses nothing'); assert.deepEqual(q.mini.lv.shroom.stars, [3, 3, 3, 2, 1, 0]); assert.deepEqual(q.mini.stars, [1]);
  for (const n of [r.note, LV.finish({}, 'shroom', 3, 1, { score: 7, pts: 70, goal: true }).note]) { assert.ok(n.length < 120 && !/undefined|NaN|—/.test(n), n); }
  for (const res of [null, undefined, 5, { score: 'x', pts: NaN, seen: 'a', miss: 7 }]) assert.equal(LV.finish({}, 'shroom', 3, 9, res).stars, 0, 'a broken result breaks nothing');
  LV.finish(p, 'dream', 3, 1, { goal: true, keep: { book: ['x'], top: 9 } }); assert.deepEqual(p.mini.lv.dream.book, ['x']); assert.equal(p.mini.lv.dream.top, 2);
});
test('levels: the number of missed questions of the last visit: on the map until it is mended, not with three stars, not in an old save', () => {
  const p = {}, at = (lv = 1, n = 3) => LV.unmended(LV.lvOf(p, 'shroom', n), lv), play = (lv, o) => LV.finish(p, 'shroom', 3, lv, { score: 6, goal: true, pts: 50, ...o }); assert.equal(at(), 0);
  play(1, { miss: ['a', 'b', 'a', 7, null] }); assert.equal(at(), 2, 'one question is counted once'); assert.equal(at(2), 0, 'only that level'); play(2, { miss: ['x'] }); assert.deepEqual([at(1), at(2)], [2, 1]);
  play(1, { miss: ['c'] }); assert.equal(at(), 1, 'the last visit counts, not the sum'); play(1, {}); assert.equal(at(), 0); play(1, { goal: false, score: 1, miss: ['a', 'b', 'c'] }); assert.equal(at(), 3, 'also without the goal'); assert.equal(LV.unmended(JSON.parse(JSON.stringify(LV.lvOf(p, 'shroom', 3))), 1), 3);
  play(1, { clean: true, skill: true, miss: ['a', 'b'] }); assert.equal(LV.lvOf(p, 'shroom', 3).stars[0], 3); assert.equal(at(), 0, 'nothing to mend with three stars');
  for (const name of ['save_levels.json', 'save_levels_broken.json']) for (const n of [1, 2, 3]) assert.equal(LV.unmended(LV.lvOf(loaded(name), 'shroom', 3), n), 0, name); for (const lost of ['x', 5, null, [-3, NaN, 'a'], { 0: 4 }]) assert.deepEqual(LV.lvOf({ mini: { lv: { shroom: { top: 2, lost } } } }, 'shroom', 3).lost, [0, 0, 0]);
  for (const s of [null, undefined, {}, { stars: [1] }]) assert.equal(LV.unmended(s, 1), 0); const q = { mini: { lv: { shroom: { top: 6, stars: [1, 1, 1, 1, 1, 0], pts: [9, 9, 9, 9, 9, 0], lost: [1, 1, 1, 4, 5, 0] } } } }; LV.finish(q, 'shroom', 3, 2, { score: 6, goal: true, miss: ['a', 'b'] }); assert.deepEqual(q.mini.lv.shroom.lost, [1, 2, 1, 4, 5, 0], 'a newer save in an older game loses nothing');
  const k = {}; LV.finish(k, 'crane', 3, 1, { score: 5, goal: true, miss: ['k_left'], undone: 3 }); assert.deepEqual([k.mini.lv.crane.lost, k.mini.lv.crane.miss], [[3, 0, 0], ['k_left']], 'three sentences of one kind are three sentences'); LV.finish(k, 'crane', 3, 1, { score: 8, goal: true, miss: [], undone: 0 }); assert.deepEqual(k.mini.lv.crane.lost, [0, 0, 0]);
  const card = (o, sel) => { const g = UI.levelMap(ROWS, { ...EMPTY, top: 3, ...o }, { title: 'x', name: 'Clover', look: 'elf', scene: BOARDS.shroom.MAP.scene }); run(g, 0.3); g.key('Digit' + sel); run(g, 0.2); return frame(g).join(' '); }, o = { stars: [1, 3, 1], pts: [50, 90, 40], lost: [2, 2, 0] };
  assert.ok(card(o, 1).includes('Còn 2 câu chưa đúng')); for (const n of [2, 3]) assert.ok(!/câu chưa đúng/.test(card(o, n)), 'level ' + n); assert.ok(!/câu chưa đúng/.test(card({ stars: [1, 0, 0], lost: undefined }, 1)), 'a state without the field');
});
test('levels: the choice of tasks: two missed ones, then new ones, then the oldest; a missed idea comes back later', () => {
  const pool = Array.from({ length: 12 }, (_, i) => ({ id: 't' + i })), rnd = prng(2), st = { miss: ['t1', 't2', 't3'], seen: ['t9', 't1', 't2', 't3', 't4', 't5', 't6', 't7'] };
  for (let i = 0; i < 40; i++) { const l = LV.pickFresh(pool, 7, st, rnd).map((x) => x.id); assert.equal(new Set(l).size, 7); assert.equal(l.slice(0, 2).filter((x) => st.miss.includes(x)).length, 2); assert.deepEqual(l.slice(2, 6).sort(), ['t0', 't10', 't11', 't8']); assert.equal(l[6], 't9', 'seen longest ago'); }
  assert.equal(LV.pickFresh(pool.slice(0, 2), 5, null, rnd).length, 2); assert.equal(LV.pickFresh(pool, 3, {}, rnd).length, 3);
  const a = new LV.Again(2, 2); assert.equal(a.due(9), null); a.missed(1, 'x', 'i1'); a.missed(2, 'y', 'i2'); a.missed(3, 'z', 'i3'); assert.equal(a.due(2), null); assert.equal(a.due(3).id, 'i1'); a.mended('i1'); assert.equal(a.due(8).id, 'i2'); assert.equal(a.due(9), null, 'two in a visit at most'); assert.deepEqual(a.miss, ['i2', 'i3']);
  const b = LV.bots((name, r) => ({ goal: name === 'reader' || (name === 'half' && r() < 0.5) }), 400); assert.equal(b.reader.goal, 1); assert.equal(LV.botFaults(b).length, 1); assert.ok(LV.botFaults(b)[0].startsWith('half')); assert.deepEqual(LV.botFaults(b, { half: [0, 0.6] }), []);
});

test('levels: every deeper game is in both lists and speaks with known words; a stub runs the game of today', () => {
  assert.equal(DEEP_IDS.length, 27); assert.deepEqual(Object.keys(BOARDS), DEEP_IDS); for (const d of ['src/core/deep/', 'src/ui/deep/']) assert.deepEqual(readdirSync(new URL('../' + d, import.meta.url)).filter((f) => !/_(art\d?|pit|cup)\.js$/.test(f)).map((f) => f.replace('.js', '')).filter((f) => !['index', 'grammar_labels'].includes(f)).sort(), [...DEEP_IDS].sort());
  for (const id of DEEP_IDS) { const m = DEEP[id], b = BOARDS[id]; assert.ok(Array.isArray(m.LEVELS) && typeof m.WORDS === 'string' && Array.isArray(m.NAMES), id); assert.ok(b.MAP && typeof b.MAP === 'object'); if (m.LEVELS.length) goodLevels(m.LEVELS); assert.ok(!/from '\.\.\/(explain|tasks)\.js'/.test(file(`src/core/deep/${id}.js`)), id + ' would go round in a circle');
    for (const w of m.WORDS.split('|').filter(Boolean)) { const i = w.indexOf(':'); assert.ok(i > 0 && w.slice(i + 1).trim().length > 1, `${id}: ${w}`); assert.ok(DICT.has(w.slice(0, i).trim().toLowerCase()), w); } for (const n of m.NAMES) assert.ok(NAMES.has(n)); }
  assert.deepEqual(explain('The mushroom closes next to the closed one.', new Map()).unknown, []);
});
test('levels: the face on the map, on the board and the name beside them belong together, also when main.js adds its own { theme, host }', () => {
  for (const [id, theme, name] of [['vault', '', 'Leo'], ['vault', 'crystal', 'Jade'], ['workshop', '', 'Leo'], ['workshop', 'city', 'Pixel'], ['courier', '', 'Postie']]) {
    const f = BOARDS[id].MAP.faceOf(theme), g = Object.assign(BOARDS[id].deepGame(Math.random, { grade: 6, level: 1, theme }), { theme, host: name });
    assert.equal(f.name, name); assert.equal(g.hostName, name); assert.equal(g.look, f.look, id); assert.equal(typeof f.look, 'object'); if (id === 'vault') assert.equal(g.keeper.look, f.look, 'the board draws the keeper, not the name that main.js puts in host');
  }
  for (const id of ['vault', 'workshop', 'courier', 'fireflies']) for (const x of ['', '_art', '_art2', '_art3']) { let s = ''; try { s = file(`src/ui/deep/${id}${x}.js`); } catch { continue; } assert.ok(!/\bg\.host\b/.test(s), `${id}${x}: g.host is a name in the real game`); }
});
const ROWS = DEEP.shroom.LEVELS.slice(0, 3), st = (o = {}) => ({ ...EMPTY, ...o });
test('levels: the map with keys only and with a finger only; locked stones stay locked; looking costs nothing', () => {
  const seen = []; for (const s of [st({ top: 1 }), st({ top: 2, stars: [2, 0, 0], got: [3, 0, 0], pts: [80, 0, 0] }), st({ top: 3, stars: [3, 1, 0], got: [7, 1, 0], pts: [130, 75, 0] })]) {
    const g = UI.levelMap(ROWS, s, { title: '🍄 Mushroom Says', name: 'Clover', look: 'elf', scene: BOARDS.shroom.MAP.scene }), at = UI.stonesAt(3); run(g, 0.5); assert.equal(g.sel, s.top - 1, 'the newest level is chosen'); assert.ok(g.tap && g.help.length < 260); const text = frame(g).join(' '); for (const r of ROWS) for (const w of r.en.split(' ')) assert.ok(text.includes(w), w); assert.ok(text.includes(ROWS[s.top - 1].goal));
    for (let i = 0; i < 3; i++) { g.key('Digit' + (i + 1)); if (i < s.top) assert.equal(g.sel, i); else { assert.notEqual(g.sel, i); assert.ok(frame(g).join(' ').includes('Cần 1 sao')); } run(g, 0.3); frame(g); } g.key('ArrowLeft'); g.key('ArrowLeft'); g.key('ArrowLeft'); assert.equal(g.sel, 0); g.key('ArrowRight'); assert.equal(g.sel, Math.min(1, s.top - 1)); assert.equal(g.done(), null); g.key('Enter'); run(g, 0.3); seen.push(g.done().level);
    const f = UI.levelMap(ROWS, s); f.click(at[0].x, at[0].y); if (s.top > 1) { assert.equal(f.over, false, 'the first tap chooses'); f.click(at[0].x, at[0].y - 10); } assert.ok(f.over, 'the second one starts'); run(f, 0.3); assert.deepEqual(f.done(), { level: 1 }); frame(f); const k = UI.levelMap(ROWS, s); k.click(at[2].x, at[2].y); assert.equal(k.sel, s.top - 1); k.click(460, 500); run(k, 0.3); assert.equal(k.done().level, s.top);
  } assert.deepEqual(seen, [1, 2, 2]);
  for (const n of [1, 2, 3, 4, 5, 6]) { const p = UI.stonesAt(n); for (let i = 0; i < n; i++) { assert.ok(p[i].x > 44 && p[i].x < 516); if (i) assert.ok(p[i].x - p[i - 1].x >= 80, 'stones a finger can tell apart'); } }
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); ar.game = UI.levelMap(ROWS, st({ top: 2 })); ar.key('Escape'); assert.deepEqual(out, [null], 'Escape closes the map and starts nothing');
});
test('levels: withLevel puts the name, the card and the level around a game; the record is not beside the title', () => {
  const calls = [], make = () => ({ title: '🎮 Game', music: 'm', info: () => '1/8', update: () => calls.push('u'), draw: () => {}, key: (c) => calls.push(c), click: () => calls.push('c'), hear: () => calls.push('h'), drag: () => calls.push('d'), done: () => ({ id: 'shroom', score: 6 }) });
  const g = UI.withLevel(make(), 'shroom', { level: 2, rows: ROWS, st: st({ pts: [0, 95, 0] }), helper: true }); assert.equal(g.title, '🎮 Game · Màn 2'); assert.equal(g.info(), '1/8'); assert.equal(g.foldHelp, true); assert.deepEqual(g.done(), { id: 'shroom', score: 6, level: 2, helper: true }); assert.equal(g.level, 2); assert.equal(g.gameId, 'shroom'); assert.equal(g.winAt, PRIZES.shroom.score); assert.equal(g.card, undefined);
  const f = UI.withLevel(make(), 'shroom', { level: 1, rows: ROWS, st: st(), first: true }); calls.length = 0; for (let i = 0; i < 12; i++) f.update(0.05); f.key('KeyA'); f.click(5, 5); f.hear(); f.drag(1, 1); assert.deepEqual(calls, [], 'the game waits behind the card'); frame(f); f.click(280, 470); f.key('KeyA'); f.update(0.05); f.hear(); assert.deepEqual(calls, ['KeyA', 'u', 'h']);
  assert.deepEqual([UI.levelMask({ goal: true, clean: true, skill: true }), UI.levelMask({ goal: true, skill: true, helper: true }), UI.levelMask({ goal: false, clean: true })], [7, 1, 0]); assert.ok(!LV.visited(st(), 1)); assert.ok(LV.visited(st({ pts: [1, 0, 0] }), 1));
});
test('levels: main.js: the map before the fee, the guest and the theme reach the board, the result goes to the save', () => {
  const m = file('src/main.js'); assert.ok(m.indexOf('if (st.top < 2) { begin(1); return; }') > 0); assert.ok(/map\.onResult = \(r\) => begin\(r\.level\); arcade\.start\(map\);/.test(m), 'the map costs nothing, the gate comes after it'); assert.ok(m.includes("if (!n) { gameGate(who, feeKey, () => go(null)); return; }"), 'a game without levels: only the gate, as before');
  for (const id of ['style', 'cafe', 'salon']) assert.ok(m.includes(`playLevels('${id}', `), id); assert.ok(m.includes('playLevels(k, who, k, own, { guest: st.guest ? st.land : null }')); assert.ok(m.includes('{ theme: st.region }')); assert.ok(m.indexOf('Levels.finish(profile, g.gameId') < m.indexOf('if (record) best[res.id] = res.score'), 'the level first, then the best score');
  assert.ok(m.includes('else if (!g.learn && res.study && res.asked) Save.recordGame(profile, res.study')); assert.ok(file('src/game/minigames.js').includes("this.api.levels.choose('apple', 'Hana', 'apples', talk"));
  const known = new Set(DEEP_IDS), line = m.split('\n').find((l) => l.includes('shroom: () =>')); assert.ok(line, 'the table of the land games'); for (const k of ['bazaar', 'slide', 'mine', 'rune', 'balloon', 'robot', 'rescue', 'dream', 'shroom', 'fairygames']) assert.ok(known.has(k) && line.includes(k + ':'), k);
});
test('levels: main.js chooseLevel and playLevels, run by themselves with a made-up game around them', async () => {
  const m = file('src/main.js'), a = m.indexOf('function chooseLevel('), b = m.indexOf('function hostQuiz(', a); assert.ok(a > 0 && b > a); const log = [], started = [], profile = { grade: 8, stats: { level: 12 } }; let help = 0, asked = 0, offer = '';
  const arcade = { start: (g) => started.push(g) }, gameGate = (who, key, then) => { log.push(who + '/' + key); then(); }, ui = { choose: (page, opts, pick) => { asked += 1; offer = page.vi; assert.ok(page.en && page.vi && opts.length === 2); pick(help); } };
  const D = { ...DEEP, broken: { ...DEEP.shroom }, plain: { LEVELS: [], WORDS: '', NAMES: [] } }, B = { ...BOARDS, broken: { MAP: {}, deepGame: () => { throw new Error('test'); } }, plain: {} };
  const { playLevels } = new Function('DEEP', 'BOARDS', 'Levels', 'levelMap', 'withLevel', 'gameGate', 'ui', 'arcade', 'profile', 'unitCards', 'console', 'noteError', 'LandGames', 'save', 'refresh', m.slice(a, b) + '; return { chooseLevel, playLevels };')(D, B, LV, UI.levelMap, UI.withLevel, gameGate, ui, arcade, profile, [], { error() {} }, () => {}, { PRIZES }, () => {}, () => {});
  const old = (title) => ({ title, info: () => '', update() {}, draw() {}, done: () => null }), last = () => started[started.length - 1];
  // no levels: the gate, then today's game, at once; a promise (the 3D race) waits
  playLevels('plain', 'Mimi', 'candy', (lv) => { assert.equal(lv, null); return old('candy'); }, { theme: 'sky' }); assert.equal(last().title, 'candy'); assert.equal(last().theme, 'sky'); assert.equal(last().level, undefined); assert.equal(last().foldHelp, false); playLevels('plain', 'Rowan', 'race', async () => old('race')); await new Promise((k) => setTimeout(k, 5)); assert.equal(last().title, 'race'); assert.deepEqual(log, ['Mimi/candy', 'Rowan/race']);
  // the first visit: no map, the card of the idea; the guest reaches the board
  playLevels('shroom', 'Clover', 'shroom', () => old('old'), { guest: { name: 'x' } }); let g = last(); assert.equal(g.level, 1); assert.ok(g.card.open && g.guest.name === 'x' && g.help.includes('Trò khách')); assert.deepEqual([g.foldHelp, g.noPrize], [false, false]); assert.equal(g.title, '🍄 Mushroom Says · Màn 1');
  // the second level is open: the map first, the gate only after a stone was chosen
  LV.finish(profile, 'shroom', 3, 1, { score: 7, goal: true, pts: 80 }); const n = log.length; playLevels('shroom', 'Clover', 'shroom', () => old('old'), { guest: null }, { title: '🍄 Mushroom Says' }); assert.ok(last().isMap); assert.equal(log.length, n, 'looking at the map costs nothing'); last().onResult({ level: 1 }); assert.equal(log.length, n + 1); assert.equal(last().level, 1); assert.equal(last().card, undefined, 'no card for a level she knows'); assert.equal(last().foldHelp, true, 'and one line of help'); assert.equal(last().guest, null);
  // two visits without the goal: the question once, yes gives the helper
  for (let i = 0; i < 2; i++) LV.finish(profile, 'shroom', 3, 2, { score: 1, goal: false }); playLevels('shroom', 'Clover', 'shroom', () => old('old')); last().onResult({ level: 2 }); assert.equal(asked, 1); assert.ok(offer.endsWith('Con có muốn được giúp không? (Lần này không tính sao thứ ba.)') && !offer.includes('Sao kỹ năng'), offer); assert.equal(last().helper, true); help = 1; playLevels('shroom', 'Clover', 'shroom', () => old('old')); last().onResult({ level: 2 }); assert.equal(last().helper, false);
  // a board that cannot be made: the gate has been paid, today's game stands in without a level
  profile.home = { items: [PRIZES.shroom.item] }; LV.finish(profile, 'shroom', 3, 2, { score: 7, goal: true, pts: 60 }); playLevels('shroom', 'Clover', 'shroom', () => old('old')); last().onResult({ level: 2 }); assert.deepEqual([last().foldHelp, last().noPrize], [true, true], 'the help is folded and silent about a prize she has');
  profile.mini = undefined; playLevels('broken', 'Clover', 'shroom', () => old('old')); assert.equal(last().title, 'old'); assert.equal(last().level, undefined);
  // not even today's game can be made, or its promise breaks: a kind word and the fee back (free here), nothing opens
  const told = [], n0 = started.length; ui.dialogue = (pages) => told.push(pages[0].vi); playLevels('plain', 'Mimi', 'candy', () => { throw new Error('no'); }); playLevels('plain', 'Rowan', 'race', async () => { throw new Error('no'); }); await new Promise((k) => setTimeout(k, 5)); assert.equal(started.length, n0); assert.equal(told.length, 2); assert.ok(told.every((x) => x.includes('không phải tại con')));
});
