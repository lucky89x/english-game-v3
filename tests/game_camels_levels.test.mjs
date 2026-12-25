// Camels Can Read with levels (core/deep/camels.js, ui/deep/camels.js): node --test tests/game_camels_levels.test.mjs      (level 1's board alone: game_camels.test.mjs)
// 1 the texts; 2 the towns, walked again by a second reader who only reads the English of the signs; 3 players made of rules; 4 the board with keys and with a
// finger, mistakes, the surprises; 5 the length of a visit; 6 leaving, helper, guest, level 1, old saves. VISITS=500 plays more.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/camels.js';
import { deepGame, MAP } from '../src/ui/deep/camels.js';
import { TOWN, spot, slots, cards, GATE, ONE, TWO } from '../src/ui/deep/camels_art.js';
import { waiting, wordAt, flow, choices, cards5, row, WATCH, SEND } from '../src/ui/deep/camels_art2.js';
import { lvOf, finish } from '../src/core/levels.js';
import { withLevel, levelMap } from '../src/ui/levels.js';
import { readTime } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const N = +process.env.VISITS || 10, GRADES = [6, 8], NEW = [2, 3], ROWS = S.ROWS, make = (level, no, grade, seed) => S.makeTown(level, no, grade, prng(seed), [], new Set());
const SETS = {}; const visits = (level, grade, n = N) => { const id = level + '|' + grade, l = SETS[id] ||= []; while (l.length < n) { const r = prng(l.length * 31 + 5), past = new Set(); l.push(S.townsOf(level).map((_, no) => S.makeTown(level, no, grade, r, [], past))); } return l.slice(0, n); };
const lines = (T) => [...T.signs.map((s) => s.text), ...(T.kind === 'way' ? T.camels.map((k) => k.q.text) : []), ...(T.changes || []).map((c) => c.text)];

// ---------------------------------------------------------------- 1 the texts
test('camels levels: the rows, the map, the helper', () => {
  goodLevels(ROWS); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length <= 130); assert.ok(MAP.title && MAP.look && MAP.music); assert.equal(S.LEVELS.length, 5);
  for (const top of [1, 2, 3, 4, 5]) { const m = levelMap(ROWS, lvOf({ mini: { lv: { camels: { top, stars: [3, 1, 0, 2, 0], got: [7, 1, 0, 3, 0], pts: [90, 70, 0, 80, 0] } } } }, 'camels', 5), { ...MAP, name: 'Salim' }); frame(m, 1); }
  for (const level of NEW) assert.equal(S.townsOf(level).reduce((n, p) => n + p.n, 0), 9); assert.equal(MAP.title.includes('Màn'), false);
});
test('camels levels: every pattern gives a good sentence of known words', () => {
  const q = { house: 'museum', z: 'lion', w: 'snake', o: 'flowers' }; let n = 0;
  for (const type of Object.keys(S.SAY)) for (const band of Object.keys(S.SAY[type])) S.SAY[type][band].forEach((_, i) => { for (const x of S.STOPS) for (const y of S.STOPS) for (const f of [0, 1]) { if (x === y || ((type === 'either' || type === 'both') && !(S.GOODS.includes(x) && S.GOODS.includes(y)))) continue; for (const [z, w] of [['lion', 'snake'], ['snake', 'lion']]) {
    const s = S.sentence(type, i, band, { ...q, z, w, x, y, o: S.STOPS.find((v) => v !== x) }, f); goodLine(s.text, 124); n += 1; assert.ok(s.hot.end.length, s.text); if (/^(stop|mix|already|order|either|both|grand)$/.test(type)) assert.ok(s.hot.x.length, s.text); if (/^(order|either|both|grand)$/.test(type)) assert.ok(s.hot.y.length, s.text); if (/^(avoid|mix|neither|grand)$/.test(type)) assert.ok(s.hot.z.length, s.text); } } }); assert.ok(n > 500);
  for (const d of ['left', 'right', 'back']) goodLine(S.waySign('now', d).text); for (const m of [...S.STOPS, ...S.ZOO]) goodLine(S.waySign('at', 'left', m).text, 60);
  for (const [c, C] of Object.entries(S.CONDS)) for (const band of C.bands) for (const d of Object.keys(S.STATES)) for (const form of [0, 1]) for (const other of [false, true]) if (C.dims === 1 || /dry|hungry/.test(d)) goodLine(S.ifSign(c, [d, d === 'dry' ? 'hungry' : 'dry'], 'left', { band, form, other }).text, 80);
});

// ---------------------------------------------------------------- 2 the towns
/** A second reader: knows nothing of the code, only the words on the signs. dir: 0 up, 1 right, 2 down, 3 left. */
function second(T, i, at) {
  const k = T.camels[i], st = { ...(k.st || {}) }, vis = []; let c = k.gate, r = 2, h = 0, mind = null; const turn = (w) => { h = (h + { left: 3, right: 1, back: 2 }[w]) % 4; };
  const is = { thirsty: () => st.dry, hungry: () => st.hungry, little: () => st.little, 'carrying water': () => st.water, 'camels with water': () => st.water, 'red blanket': () => st.red }, holds = (cond) => {
    if (/without/.test(cond)) return !holds(cond.replace('without', 'with')); if (/^unless .* (and|or) /.test(cond)) return !holds(cond.replace('unless', 'if')); if (/n't/.test(cond) && T.swap) return !holds(cond.replace("aren't", 'are')); if (/ or /.test(cond) && !/either/.test(cond)) return holds('either ' + cond);
    const w = Object.keys(is).filter((x) => cond.includes(x)), v = w.map((x) => is[x]()); assert.ok(w.length, cond); if (/neither/.test(cond)) return !v[0] && !v[1]; if (/either/.test(cond)) return v[0] || v[1]; if (/ and /.test(cond)) return v[0] && v[1]; return /not |except|unless/.test(cond) ? !v[0] : v[0]; };
  for (let n = 0; n < 40; n++) {
    const x = c + 3 * r, m = T.marks[x]; if (m) vis.push(m); if (T.kind === 'if' && m === 'well') st.dry = false; if (T.kind === 'if' && m === 'hay') st.hungry = false;
    if (at[x] >= 0) {
      const s = T.signs[at[x]].text.toLowerCase(); let a;
      if (T.kind === 'if') { const w = /turn (left|right)/.exec(s)[1], o = /(?:otherwise|if not), turn (left|right)/.exec(s), cond = o ? s.slice(0, s.indexOf('. ')) : s; if (/^turn (left|right)\.$/.test(s)) turn(w); else if (holds(cond)) turn(w); else if (o) turn(o[1]); }
      else if ((a = /^turn (left|right|back)\.$/.exec(s))) { mind = null; turn(a[1]); } else if ((a = /^turn (left|right) at the (.+)\.$/.exec(s))) { mind = null; if (a[2] === m) turn(a[1]); else mind = { w: a[1], m: a[2] }; } else { a = /^take the (first|second) turning on the (left|right)\.$/.exec(s); mind = { w: a[2], n: a[1] === 'first' ? 1 : 2 }; }
    } else if (mind) { if (mind.m) { if (mind.m === m) { turn(mind.w); mind = null; } } else { mind.n -= 1; if (!mind.n) { turn(mind.w); mind = null; } } }
    c += [0, 1, 0, -1][h]; r += [-1, 0, 1, 0][h]; if (c < 0 || c > 2 || r < 0 || r > 2) return { end: r < 0 ? c : c > 2 ? 3 + r : c < 0 ? 6 + r : 9 + c, vis };
  } return { end: 13, vis };
}
/** What a person understands from the sentence itself: where to, what first, what not. */
function wants(text, T) {
  const t = text.toLowerCase(), find = (l) => l.filter(([re]) => re.test(t)).map(([re, v]) => [t.search(re), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), house = S.HOUSES.filter((h) => new RegExp(`(?<![a-z])${h}(?![a-z])`).test(t));
  const done = /i've (?:already )?(.+?)(?:\. i only| ?, but i haven't)/.exec(t), rest = done ? t.replace(done[1], '') : t, at = (re) => rest.search(re), things = [['well', /water/], ['bread', /bread/], ['flowers', /flowers/], ['hats', /\bhat\b/], ['statue', /statue/], ['post box', /letter|postcard/]].filter(([, re]) => at(re) >= 0).sort((a, b) => at(a[1]) - at(b[1])).map((x) => x[0]);
  assert.equal(house.length, 1, text); let first = things; if (things.length === 2 && /(\bafter i|until i've|before i've)/.test(t)) first = [things[1], things[0]]; if (/^(before i)/.test(t)) first = [things[1], things[0]]; return { end: T.houses.indexOf(house[0]), first, any: / or /.test(t) && things.length === 2, order: things.length === 2 && !/ or |friend|both|not only/.test(t), no: find([[/lion/, 'lion'], [/snake/, 'snake']]) };
}
for (const level of NEW) for (const grade of GRADES) test(`camels level ${level}, grade ${grade}: the towns are right for a second reader, the lazy ways do not win`, () => {
  let lazy = 0, few = 0; for (const list of visits(level, grade, 16)) list.forEach((T, no) => {
    const all = S.table(T), P = S.townsOf(level)[no]; assert.ok(T.min >= P.min[0] && T.min <= P.min[1] && T.min <= T.signs.length); for (const l of lines(T)) goodLine(l, 124);
    const ok = (at) => T.camels.every((k, i) => { const r = second(T, i, at); if (T.kind === 'if') return r.end === k.end; const w = wants(k.q.text, T); if (r.end !== w.end || w.no.some((z) => r.vis.includes(z))) return false; if (w.any) return w.first.some((x) => r.vis.includes(x)); if (!w.first.every((x) => r.vis.includes(x))) return false; return !w.order || r.vis.indexOf(w.first[0]) < r.vis.lastIndexOf(w.first[1]); });
    const right = new Set(T.sols.map((a) => a.join())); let min = 9; for (const w of all) { const o = ok(w.at); if (T.kind === 'if' || w.n <= T.min + 1) assert.equal(o, right.has(w.at.join()), `${JSON.stringify(T.camels.map((k) => k.q ? k.q.text : k))} ${T.signs.map((s) => s.text)} ${w.at} ${T.marks}`); if (o) min = Math.min(min, w.n); } assert.equal(min, T.min);
    for (const b of T.best) assert.equal(S.countOf(b), T.min); if (T.kind === 'if') { for (const x of T.sols) x.forEach((v, y) => assert.ok(v < 0 || !T.marks[y])); assert.equal(new Set(T.camels.map((k) => k.end)).size, T.camels.length); }
    if (T.kind === 'way') { const e = all.filter((w) => w.n <= T.min && w.runs.every((r, i) => r.end === T.camels[i].q.end)); few += e.length; lazy += e.filter((w) => right.has(w.at.join())).length; }
    for (const c of [...(T.closing || []), ...(T.changes || [])]) { const U = S.after(T, c.e !== undefined ? { ...c, min: Math.min(...c.left.map(S.countOf)) } : c); assert.ok(U.sols.length && U.best.length); for (const at of U.best) assert.ok(S.runTown(U, at).every((r) => r.ok)); }
    if (T.closing || T.changes) assert.ok([...(T.closing || []), ...(T.changes || [])].some((c) => T.best.some((b) => c.hits({ at: b, runs: T.camels.map((_, i) => S.walk(T, i, b)) }))), 'a surprise changes something');
  }); if (few) assert.ok(lazy / few < 0.62, `${lazy} of ${few}`);
});
test('camels levels: the easy tries have an answer with one sign, reasons name the camel and are good English', () => {
  for (const grade of GRADES) for (const level of NEW) { const T = S.trial(level, grade); assert.equal(T.min, 1); assert.ok(T.best.length); for (const l of lines(T)) goodLine(l); }
  const r = prng(4); for (const level of NEW) for (const grade of GRADES) for (const list of visits(level, grade, 6)) for (const T0 of list) { const T = T0.closing ? S.after(T0, S.stormFor(T0, T0.best[0], r)) : T0; if (T.news) goodLine(T.news.text, 90); for (const w of S.table(T).filter(() => r() < 0.02)) S.runTown(T, w.at).forEach((run_, i) => { if (run_.ok) return; const y = S.why(T, i, run_); goodLine(y.text, 100); assert.ok(y.text.toLowerCase().includes(`camel ${i + 1}`), y.text); for (const m of y.marks) assert.ok(T.camels[i].q.text.toLowerCase().includes(m.toLowerCase()), m + '|' + T.camels[i].q.text); }); }
});

// ---------------------------------------------------------------- 3 players
const pick = (a, r) => a[Math.floor(r() * a.length)], EMPTY = () => new Int8Array(9).fill(-1), endOf = (k) => (k.q ? k.q.end : k.end);
function choose(T, who, r, not) {
  if (who === 'good') return pick(T.best, r); if (who === 'careful') { const at = Int8Array.from(pick(T.sols, r)); if (r() < (not ? 0.88 : 0.72)) return at; const x = pick([...at.keys()].filter((y) => at[y] >= 0), r), v = at[x]; if (r() < 0.5) { at[x] = -1; at[pick(S.freeOf(T).filter((y) => at[y] < 0), r)] = v; } else { const l = T.signs.map((_, i) => i).filter((i) => !at.includes(i)); at[x] = l.length ? pick(l, r) : -1; } return at; }
  const all = S.table(T, who === 'none' || who === 'half' ? who : '').filter((w) => w.n); if (who === 'random') return pick(all, r).at; const l = all.filter((w) => w.runs.every((x, i) => x.end === endOf(T.camels[i])));
  if (!l.length) return pick(all, r).at; const m = Math.min(...l.map((w) => w.n)), best = l.filter((w) => w.n <= m && !(not && w.at.join() === not.join())); return pick(best.length ? best : l, r).at;
}
const score = (towns, who, seed) => { const r = prng(seed); return towns.reduce((sum, T0, no) => { let T = T0, at = choose(T, who, r), first = 0, got = 0; const n = T.camels.length; if (T.closing || T.changes) { T = S.after(T, T.closing ? S.stormFor(T, at, r) : S.newsFor(T, at, r)); at = choose(T, who, r); } for (const go of [1, 2]) { const ok = S.runTown(T, at).filter((x) => x.ok).length; if (go === 1) first = ok; got = Math.max(got, S.points(no, go, ok, n, first)); if (ok === n) break; at = choose(T, who, r, at); } return sum + got; }, 0); };
for (const level of NEW) for (const grade of GRADES) test(`camels level ${level}, grade ${grade}: players made of rules`, () => {
  const win = (who) => { let n = 0; visits(level, grade).forEach((l, i) => { for (let k = 0; k < 3; k++) if (score(l, who, i * 10 + k) >= S.NEED) n += 1; }); return n / N / 3; };
  assert.ok(win('random') < 0.01); assert.equal(win('good'), 1); assert.ok(win('careful') >= 0.85, 'a child who makes mistakes ' + win('careful')); const half = win(level === 2 ? 'ends' : 'half'); assert.ok(half < 0.3, 'reads half ' + half); if (level === 3) assert.ok(win('none') < 0.03);
});

// ---------------------------------------------------------------- 4 the board
const lv = (level, o = {}) => ({ id: 'camels', level, grade: 6, rows: ROWS, st: lvOf({}, 'camels', 3), helper: false, first: false, ...o }), game = (level, seed, o = {}) => { const g = deepGame(prng(seed), lv(level, o)); return g; };
const until = (g, ph, max = 90) => { for (let t = 0; t < max; t += 0.05) { if ([ph].flat().includes(g.ph)) return; g.update(0.05, new Set()); } assert.fail(`never ${ph}, still ${g.ph}`); };
/** Puts signs down with the keys only. */
function byKeys(g, at) { for (let x = 0; x < 9; x++) if (g.at[x] >= 0 && g.at[x] !== at[x] && !(g.own && g.own[0] === x)) { walkTo(g, x); g.key('Space'); assert.equal(g.at[x], -1); } for (let x = 0; x < 9; x++) if (at[x] >= 0 && g.at[x] !== at[x]) { g.key('Digit' + (at[x] + 1)); walkTo(g, x); g.key('Space'); assert.equal(g.at[x], at[x], 'the sign stands'); } assert.equal(g.at.join(), at.join()); }
const walkTo = (g, x) => { for (let i = 0; i < 6 && g.cur % 3 !== x % 3; i++) g.key(g.cur % 3 < x % 3 ? 'ArrowRight' : 'KeyA'); for (let i = 0; i < 6 && g.cur !== x; i++) g.key(g.cur < x ? 'ArrowDown' : 'KeyW'); assert.equal(g.cur, x); };
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], press = (g, p) => { g.down(...p); g.up(...p); g.click(...p); run(g, 0.05); };
function byHand(g, at) { for (let x = 0; x < 9; x++) if (g.at[x] >= 0 && g.at[x] !== at[x] && !(g.own && g.own[0] === x)) press(g, spot(x)); for (let x = 0; x < 9; x++) if (at[x] >= 0 && g.at[x] !== at[x]) { press(g, mid(slots(g.T)[at[x]])); press(g, spot(x)); assert.equal(g.at[x], at[x]); } assert.equal(g.at.join(), at.join()); }
function play(level, seed, { keys = true, bad = () => false, o = {}, look = false, think = 1 } = {}) {
  let tried = ''; const g = game(level, seed, o), put = keys ? byKeys : byHand, ok = (b) => (keys ? g.key('Enter') : press(g, mid(b))), show = () => { if (look) frame(g, g.t); }; let surprises = 0, goes = 0, sec = 0; const wait = (s) => { run(g, s); };
  for (let i = 0; i < 60 && g.ph !== 'over'; i++) {
    until(g, ['plan', 'over']); if (g.ph === 'over') break; wait(0.5); show(); const T = g.T, l = g.own ? T.best.filter((w) => w[g.own[0]] === g.own[1]) : T.best, good = (l.length ? l : T.best)[0], wrong = bad(g) && S.table(T).find((w) => w.n && w.at.join() !== tried && !w.runs.every((r, j) => S.right(T, j, r)) && (!g.own || w.at[g.own[0]] === g.own[1])); wait(think + (g.go > 1 ? 1 : 0)); put(g, wrong ? wrong.at : good); tried = g.at.join(); show(); ok(GATE); goes += 1;
    if (g.ph === 'event') { surprises += 1; wait(1.6); show(); ok(ONE); assert.equal(g.ph, 'plan'); wait(0.5); ok(GATE); assert.equal(g.ph, 'plan', 'a second Enter does not open the gate at once'); wait(1); show(); const U = g.T, m = g.own ? U.best.filter((w) => w[g.own[0]] === g.own[1]) : U.best; put(g, (m.length ? m : U.sols.filter((w) => !g.own || w[g.own[0]] === g.own[1]))[0]); ok(GATE); } assert.equal(g.ph, 'walk'); wait(1); show(); until(g, 'result'); show(); wait(1.4); ok(g.note.ok ? ONE : g.T.trial ? ONE : TWO[1]);
  } assert.equal(g.ph, 'over'); wait(2); show(); assert.equal(g.done(), null); wait(4); return { g, r: g.done(), surprises, goes };
}
for (const level of NEW) for (const grade of GRADES) test(`camels level ${level}, grade ${grade}: a whole visit with keys and one with a finger`, () => {
  for (const [keys, seed] of [[true, 3], [false, 8]]) { const { r, surprises } = play(level, seed + grade, { keys, look: true, o: { grade, first: true } }); assert.equal(r.id, 'camels'); assert.equal(r.score, 9); assert.equal(r.right, 9); assert.ok(r.goal && r.clean && r.skill, JSON.stringify(r)); assert.equal(surprises, 1); assert.ok(r.seen.length); assert.deepEqual(r.miss, []); assert.ok(r.text.includes('9 of 9')); }
});
test('camels levels: a mistake is explained, can be put right, and costs the star, not the visit', () => {
  for (const level of NEW) { const { g, r } = play(level, 21, { bad: (x) => x.no === 2 + (level === 2) * 2 && x.go === 1, look: true }); assert.equal(r.score, 8); assert.ok(r.goal && !r.clean && r.miss.length, JSON.stringify(r)); assert.equal(g.best[2 + (level === 2) * 2], 1); const w = play(level, 22, { bad: () => true, look: true }).r; assert.ok(!w.goal && w.score < 7 && !w.skill); }
});
test('camels levels: a sign can be dragged, taken back, swapped; no empty gate; keys during the walk only make it faster', () => {
  const g = game(2, 5); until(g, 'plan'); run(g, 0.5); g.key('Enter'); assert.equal(g.ph, 'plan'); assert.ok(g.tip); const s = mid(slots(g.T)[1]); g.down(...s); g.drag(300, 300); g.drag(...spot(4)); g.up(...spot(4)); g.click(...spot(4)); assert.equal(g.at[4], 1); run(g, 0.6);
  g.down(...spot(4)); g.drag(200, 250); g.drag(...spot(0)); g.up(...spot(0)); g.click(...spot(0)); assert.equal(g.at[0], 1); assert.equal(g.at[4], -1); run(g, 0.6); press(g, spot(0)); assert.equal(g.at[0], -1); assert.equal(g.sel, 1); press(g, spot(3)); assert.equal(g.at[3], 1);
  g.key('KeyQ'); assert.equal(g.line, g.T.camels[1].q.text); press(g, mid(cards(g.T)[0])); assert.equal(g.line, g.T.camels[0].q.text); g.key('KeyR'); g.key('Enter'); assert.equal(g.ph, 'walk'); run(g, 0.7); g.key('Enter'); assert.ok(g.fast); const at = g.at.join(); g.key('Digit1'); g.key('Space'); assert.equal(g.at.join(), at); until(g, 'result'); const n = g.no; g.key('Enter'); assert.equal(g.ph, 'result', 'the reason stays until it can be read'); run(g, 1.5); g.key('KeyN'); if (g.ph === 'show') { until(g, 'result'); assert.ok(g.note.ok && g.runs.every((r) => r.ok), 'the way that is shown is right'); } assert.equal(g.no, n);
});
test('camels levels: a sign cannot stand on the well or the hay; a camel drinks and is another camel then', () => {
  let drank = 0; for (let i = 0; i < 12; i++) { const T = make(3, 4, i % 2 ? 8 : 6, i + 40), x = T.marks.findIndex(Boolean); assert.ok(x >= 0 && !S.freeOf(T).includes(x)); for (const b of T.best) if (S.runTown(T, b).some((r) => r.steps.some((s) => s.change))) { drank += 1; break; } } assert.equal(drank, 12, 'every such town needs the well or the hay');
});

// ---------------------------------------------------------------- 5 how long
test('camels levels: a visit takes four to eight minutes for a child who reads and thinks', () => {
  for (const level of NEW) for (const grade of GRADES) { const all = []; for (let v = 0; v < 6; v++) {
    const g = game(level, 60 + v, { grade, first: true }), r = prng(v); let t = 0; const wait = (s) => { run(g, s, 0.05); t += s; }, upTo = (ph) => { while (![ph].flat().includes(g.ph)) wait(0.1); };
    while (g.ph !== 'over') { upTo(['plan', 'over']); if (g.ph === 'over') break; const T = g.T, read = () => lines(T).reduce((n, l) => n + readTime(l) * 0.8, 0) + (T.kind === 'if' ? T.camels.length * 4 : 0); if (g.go === 1) wait(read()); const at = choose(T, T.trial ? 'good' : 'careful', r, g.go > 1), signs = S.countOf(at); wait(signs * (T.trial ? 4 : 7)); g.at = Int8Array.from(at); g.key('Enter'); if (g.ph === 'event') { wait(1.3 + readTime(g.news.text)); g.key('Enter'); wait(12); g.at = Int8Array.from(choose(g.T, 'careful', r)); g.key('Enter'); } upTo('result'); wait(1.3 + readTime(g.note.text) * 0.8); g.key('Enter'); }
    all.push((t + 6) / 60); }
  const mean = all.reduce((a, b) => a + b, 0) / all.length; console.log(`# level ${level} grade ${grade}: ${all.map((x) => x.toFixed(1)).join(' ')} minutes`); assert.ok(mean > 3.8 && mean < 7 && Math.max(...all) < 8.5, `${mean}`); }
});

// ---------------------------------------------------------------- 6 around it
test('camels levels: leaving, helper, guest, records', () => {
  for (const level of [1, 2, 3]) { const g = withLevel(game(level, 9, { first: true }), 'camels', { ...lv(level), first: true, st: { ...lvOf({}, 'camels', 3), pts: [40, 50, 60] } }); assert.ok(!g.info().includes('kỷ lục'), 'the record is on the map, not beside the title'); assert.ok(g.title.endsWith(`Màn ${level}`)); const { ctx } = fakeCanvas(); g.draw(ctx, 560, 560 / g.aspect, 0); g.update(0.5, new Set()); g.draw(ctx, 560, 560 / g.aspect, 0.5); assert.equal(g.done(), null); g.key('Enter'); assert.equal(g.card.open, false); g.update(0.05, new Set()); g.draw(ctx, 560, 560 / g.aspect, 0.6); assert.equal(g.done(), null); }
  for (const level of NEW) { const { g, r } = play(level, 31, { o: { helper: true } }); assert.ok(r.goal && !r.skill && r.helper); assert.ok(g.own); assert.match(game(level, 1, { guest: true }).help, /Trò khách/); }
  let alone = 0; for (const level of [2, 3]) for (let seed = 1; seed < 9; seed++) { const g = game(level, seed, { helper: true }); let left = 6; while (left-- && !g.over) { until(g, 'plan'); run(g, 1.5); if (!g.T.trial && g.own) break; for (let x = 0; x < 9; x++) if (g.T.best[0][x] >= 0) g.at[x] = g.T.best[0][x]; g.key('Enter'); until(g, 'result'); run(g, 2); g.key('Enter'); run(g, 0.6); } if (!g.own || g.T.min < 2) continue; alone++; g.key('Enter'); assert.equal(g.ph, 'plan', 'only the sign of the helper: no try is lost'); assert.match(g.tip.s, /only my sign/); } assert.ok(alone > 4, `${alone}`);
  const p = { mini: { camels: { best: 8, prize: true } } }; const st = lvOf(p, 'camels', 3); assert.equal(st.top, 1); const res = finish(p, 'camels', 3, 1, { goal: true, clean: false, skill: true, pts: 80, seen: ['o_x'], miss: [] }); assert.ok(res); assert.equal(p.mini.camels.best, 8); assert.equal(lvOf(p, 'camels', 3).top, 2);
});
test('camels level 1: today\'s board in the frame of the levels, with stars at the end; the card can be pressed', () => {
  const g = withLevel(game(1, 4, {}), 'camels', { ...lv(1), first: true }), { ctx } = fakeCanvas(); assert.ok(Math.abs(g.aspect - 1.25) < 1e-9); g.update(0.6, new Set()); g.click(56 + 280 * 0.8, 470 * 0.8); assert.equal(g.card.open, false);
  for (let n = 0; n < 3; n++) { for (let i = 0; i < 900 && g.state !== 'plan'; i++) { if (i === 20) g.key('Enter'); g.update(0.05, new Set()); } assert.equal(g.state, 'plan'); g.update(0.5, new Set()); g.at = { ...g.town.answer }; g.key('Enter'); if (g.state !== 'walk') g.key('Enter'); for (let i = 0; i < 1500 && g.state !== 'result'; i++) g.update(0.05, new Set()); assert.ok(g.runs.every((r) => r.ok)); run(g, 2); g.key('Enter'); }
  assert.ok(g.over); run(g, 1); g.draw(ctx, 560, 448, 1); assert.equal(g.done(), null); run(g, 5); const r = g.done(); assert.deepEqual([r.id, r.score, r.asked, r.goal, r.clean, r.skill, r.pts], ['camels', 9, 9, true, true, true, 90]);
  const h = game(1, 4, { helper: true }); h.key('Enter'); for (let i = 0; i < 900 && h.state !== 'plan'; i++) h.update(0.05, new Set()); h.update(0.05, new Set()); assert.equal(Object.keys(h.at).length, 1);
});
test('camels levels: numbers of the town', () => { assert.equal(TOWN.xs.length, 3); for (const level of NEW) for (const T of visits(level, 6, 2).flat()) { for (const b of slots(T)) assert.ok(b.y + b.h <= 560 && b.h >= 37 && b.x + b.w <= 408); for (const b of cards(T)) assert.ok(b.x + b.w <= 556); } });

// ---------------------------------------------------------------- 7 found by the second tester
test('camels levels: "any" after a not, the reason keeps "any more" with the right word, one camel is never called little', () => {
  const q = { house: 'gym', z: 'lion', x: 'well', y: 'bread', o: 'hats' }, all = ['order', 'grand', 'already', 'stop'].flatMap((t) => S.SAY[t].B.map((_, i) => S.sentence(t, i, 'B', q, 0).text));
  for (const l of all) { assert.doesNotMatch(l, /(can't|won't) (buy|get|drink) some/, l); assert.doesNotMatch(l, /haven't (got|bought|drunk) some|haven't got any/, l); }
  const st = { dry: true, hungry: true, water: false, red: false, little: false }, marks = Array(9).fill(null); marks[7] = 'well'; const T = { kind: 'if', marks, sand: -1, houses: S.HOUSES.slice(0, 9), signs: [S.ifSign('neither', ['dry', 'hungry'], 'left', { band: 'B' })], camels: [{ gate: 1, st, end: 0, house: 'bank' }] }, at = new Int8Array(9).fill(-1); at[4] = 0;
  assert.equal(S.why(T, 0, S.runTown(T, at)[0]).text, "Camel 1 isn't thirsty any more but it is hungry, so at sign 1 it went straight on.");
  for (const grade of GRADES) for (const list of visits(3, grade, 8)) for (const U of list) if (U.camels.length === 1) assert.ok(!U.camels[0].st.little && !U.signs.some((s) => s.dims.includes('little')));
});
test('camels levels: the fewest signs count on the second go too, as the board says', () => {
  const { g, r } = play(2, 21, { bad: (x) => x.go === 1 && x.no % 2 === 1 }); assert.equal(g.few, 6); assert.ok(r.goal === (r.score >= 7) && !r.clean); assert.equal(r.skill, r.goal);
});
test('camels levels: a rider who comes too early to the second thing says "Not yet!"', () => {
  const g = game(2, 5); until(g, 'plan'); run(g, 0.5); const marks = Array(9).fill(null); marks[7] = 'bread'; marks[4] = 'flowers'; g.T = { ...g.T, marks, closing: null, signs: [S.waySign('now', 'back')], camels: [{ gate: 1, q: { x: 'flowers', y: 'bread', order: true, end: 1, house: g.T.houses[1], ...S.sentence('order', 0, 'A', { x: 'flowers', y: 'bread', house: g.T.houses[1] }), id: 'w_order', type: 'order' } }] };
  g.at = new Int8Array(9).fill(-1); g.at[0] = 0; const said = []; g.key('Enter'); assert.equal(g.ph, 'walk'); for (let i = 0; i < 400 && g.ph === 'walk'; i++) { g.update(0.05, new Set()); const w = g.walkers[0]; if (w && w.say && said[said.length - 1] !== w.say.s) said.push(w.say.s); } assert.deepEqual(said, ['Not yet!', 'Flowers!', 'Oh no!']); assert.equal(g.runs[0].fault, 'order');
});
test('camels levels: Enter pressed again and again after a mistake does not lose the second go', () => {
  const g = game(2, 21); until(g, 'plan'); run(g, 0.5); const w = S.table(g.T).find((x) => x.n && !x.runs.every((r, j) => S.right(g.T, j, r))); g.at = Int8Array.from(w.at); g.key('Enter'); until(g, 'result'); for (let i = 0; i < 40; i++) { g.key('Enter'); g.update(0.1, new Set()); } assert.equal(g.ph, 'plan'); assert.equal(g.go, 2); assert.equal(g.tip.s, 'Change your signs first!');
});
test('camels levels: who does not notice what comes first, or the lion, finds a way with as few signs that is wrong', () => {
  for (const grade of GRADES) for (const list of visits(2, grade, 8)) for (const T of list) if (T.camels.some((k) => k.q.order || k.q.z)) {
    const l = S.table(T).filter((w) => w.n && w.n <= T.min).map((w) => w.runs.map((r, i) => S.faultOf(T.camels[i].q, r))).filter((f) => f.some(Boolean) && f.every((x) => !x || x === 'order' || x === 'zoo')); assert.ok(l.length, T.camels.map((k) => k.q.text).join(' | '));
  }
});

// ================================================================ levels 4 and 5
const LATE = [4, 5], late = {}; const visitsL = (level, grade, n) => { const l = late[level + '|' + grade] ||= []; while (l.length < n) { const r = prng(l.length * 131 + level * 7 + grade), past = new Set(); l.push(S.townsOf(level).map((_, no) => S.makeTown(level, no, grade, r, [], past))); } return l.slice(0, n); };
const keyOf = (T) => T.signs.map((x) => x.text).join(' '), okOf = (T) => T.camels.every((k, i) => { const e = second(T, i, T.at); if (T.kind === 'if') return e.end === k.end; const w = wants(k.q.text, T); return e.end === w.end && !w.no.some((z) => e.vis.includes(z)) && (w.any ? w.first.some((x) => e.vis.includes(x)) : w.first.every((x) => e.vis.includes(x)) && S.right(T, i, S.walk(T, i, T.at))); });

// ---------------------------------------------------------------- 8 the monkey: texts and towns
test('camels level 4: every sign that the monkey can write is good English; the pieces of a sign give its sentence', () => {
  const words = { dir: ['left', 'right', 'back'], mark: [...S.STOPS, ...S.ZOO], n: ['first', 'second'], dim: ['thirsty', 'hungry', 'little'], op: ['and', 'or'] };
  for (const [form, F] of Object.entries(S.FORMS)) { let all = [[]]; for (const k of F.k) all = all.flatMap((v) => (k === 'neg' ? F.neg : words[k]).map((w) => [...v, w])); for (const v of all) for (const fix of form === 'load' ? ['water', 'red'] : ['']) { const s = S.wordSign(form, v, null, fix); goodLine(s.text, 70); assert.equal(S.pieces(s).map((p) => p.t + (p.tail || '')).join(' '), s.text); } }
});
for (const grade of GRADES) test(`camels level 4, grade ${grade}: exactly the listed changes are right for a second reader; a lazy change looks right and is wrong`, () => {
  let ends = 0, good = 0; for (const list of visitsL(4, grade, 8)) { assert.equal(list.reduce((n, T) => n + T.camels.length, 0), 9); list.forEach((T) => {
    for (const l of lines(T)) goodLine(l, 124); assert.equal(S.changedFrom(T).length, 0); assert.ok(!okOf(T), 'as it stands somebody goes wrong'); assert.ok(okOf({ ...T, signs: T.signs.map((s, i) => S.wordSign(s.form, T.plan[i], s.opts, s.fix)) }), "Salim's own words are right");
    for (const s of T.signs) s.opts.forEach((o, k) => { assert.ok(o.length > 1 && o.includes(s.v[k]) && new Set(o).size === o.length); });
    const all = S.changesOf(T, T.words), key = new Set(T.sols.map((w) => JSON.stringify(w))); let n = 0; for (const w of all) { const o = okOf(w.T); assert.equal(o, key.has(JSON.stringify(w.T.signs.map((s) => s.v))), `${T.camels.map((k) => (k.q ? k.q.text : JSON.stringify(k)))} ${keyOf(w.T)}`); if (o) { n += 1; assert.equal(w.n, T.words); } } assert.ok(n >= 1 && n <= 5); assert.equal(n, T.sols.length);
    const e = all.filter((w) => w.n === T.words && T.camels.every((k, i) => S.walk(w.T, i, T.at, false, T.kind === 'if' ? 'none' : '').end === endOf(k))); ends += e.length; good += e.filter((w) => key.has(JSON.stringify(w.T.signs.map((s) => s.v)))).length;
  }); } assert.ok(good / ends < 0.55, `${good} of ${ends}`);
});
test('camels level 4: the monkey comes back: one more word, on a sign that he has not named, and there is an answer', () => {
  for (const grade of GRADES) for (const list of visitsL(4, grade, 8)) { const T = list[2], r = prng(3); assert.ok(T.tricks); for (const v of T.sols) { let mine = T; v.forEach((w, i) => w.forEach((x, k) => { mine = S.setWord(mine, i, k, x); })); const ev = S.trickFor(mine, r); goodLine(ev.text, 110); assert.ok(!ev.not.includes(ev.i + 1)); assert.equal(ev.U.words, 2); assert.ok(ev.U.sols.length); assert.ok(!okOf(ev.U)); assert.deepEqual(ev.U.plan, T.plan); for (const n of ev.not) assert.deepEqual(ev.U.base[n - 1], T.base[n - 1]); } }
});

// ---------------------------------------------------------------- 9 the letter: texts, a second reader
test('camels level 5: every line is good English, also the reasons and the guests', () => {
  for (const kind of Object.keys(S.LINES)) for (const band of ['A', 'B']) for (const m of S.MARKS5) for (const h of S.HOUSES) for (const f of [0, 1]) for (const dir of kind === 'turn' ? ['left', 'right', 'back'] : ['left', 'right']) goodLine(S.letterLine(kind, band, { dir, mark: m, house: h, from: 1 }, f).text, 62);
  for (const grade of GRADES) for (const list of visitsL(5, grade, 4)) for (const T of list) { if (T.guests) goodLine(S.guestFor(T, prng(2)).text, 110); for (const l of S.letters(T.lines.length, 4).filter((_, i) => i % 23 === 0)) T.camels.forEach((_, i) => { const x = S.readLetter(T, i, l); if (!x.ok) goodLine(S.whyLetter(T, i, x, l.length).text, 110); }); }
});
/** Reads a letter as a person does, from the English alone: the crossing, the direction, the house. */
function reader(T, i, letter) {
  const from = T.camels[i].from; let [c, r, h] = from > 8 ? [from - 9, 2, 0] : from < 3 ? [from, 0, 2] : from < 6 ? [2, from - 3, 3] : [0, from - 6, 1]; const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], inside = (a, b) => a >= 0 && b >= 0 && a < 3 && b < 3, mark = () => T.marks[c + 3 * r], turn = (w) => { h = (h + { right: 1, back: 2, left: 3 }[w]) % 4; };
  const ahead = (m) => { for (let a = c + D[h][0], b = r + D[h][1]; inside(a, b); a += D[h][0], b += D[h][1]) if (T.marks[a + 3 * b] === m) return true; return false; }, step = () => { if (!inside(c + D[h][0], r + D[h][1])) return false; c += D[h][0]; r += D[h][1]; return true; };
  for (const j of letter) {
    const s = T.lines[j].text, w = (/turn (left|right|back)/i.exec(s) || [])[1], m = S.MARKS5.find((x) => s.includes('the ' + x)); let a;
    if (/house at the end|reached a house/.test(s)) { while (step()); const x = c + D[h][0], y = r + D[h][1]; return T.houses[y < 0 ? x : x > 2 ? 3 + y : x < 0 ? 6 + y : 99] || 'gate'; }
    if (/^(Go to|Go as far as) the next/.test(s)) { if (!step()) return 'lost'; } else if (/the last crossing/.test(s)) { while (step()); } else if (/started at a gate/.test(s)) { if ((from > 8) !== /^Unless/.test(s)) turn(w); } else if ((a = /came from the (.+), turn|camel from the (.+), turn/.exec(s))) { if ((T.houses[from] === (a[1] || a[2])) !== /^All except/.test(s)) turn(w); }
    else if (/can see/.test(s)) { if (ahead(m) !== /^Unless/.test(s)) turn(w); } else if (/If not|Anywhere else/.test(s)) turn(mark() === m ? w : { left: 'right', right: 'left' }[w]); else if (/^If you are at/.test(s)) { if (mark() === m) turn(w); } else if (/unless you are at/.test(s)) { if (mark() !== m) turn(w); }
    else if (m) { if (mark() !== m) { if (!ahead(m)) return 'lost'; while (mark() !== m) step(); } if (w) turn(w); } else { assert.match(s, /^Turn (left|right|back)\.$/); turn(w); }
  } return 'street';
}
for (const grade of GRADES) test(`camels level 5, grade ${grade}: exactly the listed letters bring everybody to the party, for a reader who knows only English`, () => {
  for (const list of visitsL(5, grade, 10)) { assert.equal(list.reduce((n, T) => n + T.pts, 0), 9); const kinds = list.map((T) => T.main).slice(2); assert.equal(new Set(kinds).size, 3); for (const T0 of list) for (const T of [T0, ...(T0.guests ? [S.guestFor(T0).U] : [])]) {
    const key = new Set(T.sols.map((l) => l.join())), all = S.letters(T.lines.length, S.MAXLINES); let min = 9, one = 0; for (const l of all) { const e = T.camels.map((_, i) => reader(T, i, l) === T.house); assert.equal(e.every(Boolean), key.has(l.join()), l.map((x) => T.lines[x].text).join(' ')); if (e.every(Boolean)) min = Math.min(min, l.length); else if (e.some(Boolean) && l.length <= T.min) one += 1; }
    assert.equal(min, T.min); assert.ok(T.best.every((l) => l.length === min) && min >= 3 && min <= S.MAXLINES); assert.ok(one >= 1, 'a letter that is right for one camel only'); if (T0.guests && T === T0) assert.ok(T.best.every((l) => !S.guestFor(T).U.sols.some((x) => x.join() === l.join())), 'the guest changes something');
  } }
});

// ---------------------------------------------------------------- 10 players made of rules
const DID = new WeakMap(), memo = (T, k, f) => { let o = DID.get(T); if (!o) DID.set(T, (o = {})); return (o[k] ||= f()); };
function word(T, who, r, not) { // the signs after the child's changes
  const L = memo(T, 'all', () => S.changesOf(T, T.words).filter((w) => w.n === T.words).map((w) => w.T)), sol = () => { const v = JSON.stringify(pick(T.sols, r)); return L.find((U) => JSON.stringify(U.signs.map((s) => s.v)) === v) || L[0]; };
  if (who === 'good') return sol(); if (who === 'careful') return r() < (not ? 0.88 : 0.72) ? sol() : pick(L, r); const l = (who === 'random' ? L : memo(T, who, () => L.filter((U) => T.camels.every((k, i) => S.walk(U, i, T.at, false, T.kind === 'if' ? 'half' : '').end === endOf(k))))).filter((U) => keyOf(U) !== not); return pick(l.length ? l : L, r);
}
function letter(T, who, r, not) {
  if (who === 'good') return pick(T.best, r); if (who === 'careful') { const l = [...pick(T.sols, r)]; if (r() < (not ? 0.85 : 0.7)) return l; const o = T.lines.map((_, i) => i).filter((i) => !l.includes(i)); if (r() < 0.5) l[Math.floor(r() * l.length)] = pick(o, r); else l.splice(Math.floor(r() * l.length), 1); return l; }
  const L = S.letters(T.lines.length, 4), l = (who === 'random' ? L : memo(T, who, () => { const q = L.filter((x) => S.readLetter(T, 0, x).ok), m = Math.min(...q.map((x) => x.length)); return q.filter((x) => x.length === m); })).filter((x) => x.join() !== not); return pick(l.length ? l : L, r);
}
const scoreL = (level, towns, who, seed) => { const r = prng(seed); return towns.reduce((sum, T0, no) => { let T = T0, got = 0, first = 0; const mk = level === 4 ? word : letter, id = (a) => (level === 4 ? keyOf(a) : a.join()); let a = mk(T, who, r); if (T.tricks) { T = S.trickFor(a, r).U; a = mk(T, who, r); } if (T.guests) { T = S.guestFor(T, r).U; a = mk(T, who, r); } for (const go of [1, 2]) { const n = T.camels.length, ok = T.camels.filter((_, i) => (level === 4 ? S.right(a, i, S.walk(a, i, T.at)) : S.readLetter(T, i, a).ok)).length; if (go === 1) first = ok; got = Math.max(got, level === 4 ? S.points(no, go, ok, n, first) : S.letterPoints(T, go, ok)); if (ok === n) break; a = mk(T, who, r, id(a)); } return sum + got; }, 0); };
for (const level of LATE) for (const grade of GRADES) test(`camels level ${level}, grade ${grade}: players made of rules`, () => {
  const n = Math.max(20, N), win = (who) => { let w = 0; visitsL(level, grade, n).forEach((l, i) => { for (let k = 0; k < 4; k++) if (scoreL(level, l, who, i * 10 + k) >= S.NEED) w += 1; }); return w / n / 4; };
  assert.ok(win('random') < 0.02); assert.equal(win('good'), 1); assert.ok(win('careful') >= 0.85, 'a child who makes mistakes ' + win('careful')); assert.ok(win('half') < 0.3, 'reads half, or thinks of one camel only: ' + win('half'));
});

// ---------------------------------------------------------------- 11 the boards of levels 4 and 5
const wrongs = (g, want) => (want ? { 4: () => { const T = g.T; return { v: T.plan, list: S.changedFrom({ ...T, signs: T.signs.map((s, i) => S.wordSign(s.form, T.plan[i], s.opts, s.fix)) }).map(([i, k]) => [i, k, T.plan[i][k]]) }; } }[4]() : null);
/** Changes the words with keys or with a finger. list: [sign, place, word]. */
function change(g, list, keys) { for (const [i, k, v] of list) { if (g.T.signs[i].v[k] === v) continue; if (keys) { g.key('Digit' + (i + 1)); for (let n = 0; n < 4 && g.word[1] !== k; n++) g.key('ArrowRight'); for (let n = 0; n < 5 && g.T.signs[i].v[k] !== v; n++) g.key(n % 2 ? 'Space' : 'ArrowDown'); } else { const b = slots(g.T)[i], f = flow(g.T.signs[i], b).find((q) => q.slot === k), p = [f.x + f.w / 2, f.y]; assert.equal(wordAt(g.T.signs[i], b, ...p), k); press(g, p); assert.deepEqual(g.word, [i, k]); const o = choices(g.T, i, k).items.find((q) => q.v === v); assert.ok(o); press(g, mid(o)); assert.equal(g.open, false); } assert.equal(g.T.signs[i].v[k], v); } }
function write(g, l, keys) { const own = g.own; if (keys) { for (let n = 0; n < 5 && g.letter.length > (own >= 0 ? 1 : 0); n++) g.key('Backspace'); for (const x of l) if (x !== own) g.key('Digit' + (x + 1)); } else { for (let n = 0; n < 5 && g.letter.length > (own >= 0 ? 1 : 0); n++) press(g, mid(row(g.letter.length - 1))); for (const x of l) if (x !== own) press(g, mid(cards5(g.T)[x])); } assert.equal(g.letter.join(), l.join()); }
function visit(level, seed, { keys = true, bad = () => false, o = {}, look = false } = {}) {
  const g = game(level, seed, o), wait = (s) => run(g, s), ok = (b) => (keys ? g.key('Enter') : press(g, mid(b))), show = () => { if (look) frame(g, g.t); }, start = level === 4 ? GATE : SEND; let surprises = 0;
  const good = () => { if (level === 4) change(g, wrongs(g, true).list, keys); else { const l = g.T.best.filter((x) => g.own < 0 || x[0] === g.own); write(g, (l.length ? l : g.T.best)[0], keys); } }, wrong = () => { if (level === 4) { const c = S.changesOf(g.T, g.T.words).find((w) => w.n === g.T.words && w.list.every(([i]) => i !== g.safe) && !S.runTown(w.T, g.T.at).every((r) => r.ok) && w.T.signs.map((x) => x.text).join() !== g.tried); change(g, c.list, keys); } else write(g, S.letters(g.T.lines.length, 4).find((l) => l.length === 2 && (g.own < 0 || l[0] === g.own) && l.join() !== g.tried && l.join() !== g.before && !g.T.camels.every((_, i) => S.readLetter(g.T, i, l).ok)), keys); };
  for (let i = 0; i < 60 && g.ph !== 'over'; i++) {
    until(g, ['plan', 'over']); if (g.ph === 'over') break; wait(0.5); show(); const b = bad(g); if (b) wrong(); else good(); show(); if (g.go > 1) wait(1); ok(start); if (g.ph === 'event') { surprises += 1; show(); ok(ONE); assert.equal(g.ph, 'event', 'the news stays until it can be read'); wait(1.6); show(); ok(ONE); assert.equal(g.ph, 'plan'); wait(0.6); ok(start); assert.equal(g.ph, 'plan'); wait(1); show(); if (b) wrong(); else good(); ok(start); }
    assert.equal(g.ph, 'walk', g.tip ? g.tip.s : ''); wait(1.2); show(); wait(2); show(); until(g, 'result'); show(); assert.equal(g.note.ok, !b); wait(1.4); ok(g.note.ok || g.T.trial ? ONE : TWO[1]);
  } wait(2); show(); assert.equal(g.done(), null); wait(4); return { g, r: g.done(), surprises };
}
for (const level of LATE) for (const grade of GRADES) test(`camels level ${level}, grade ${grade}: a whole visit with keys and one with a finger`, () => {
  for (const keys of [true, false]) { const { r, surprises } = visit(level, (keys ? 3 : 8) + grade, { keys, look: true, o: { grade, first: true } }); assert.deepEqual([r.id, r.score, r.asked, r.goal, r.clean, r.skill, surprises], ['camels', 9, 9, true, true, true, 1]); assert.deepEqual(r.miss, []); assert.ok(r.seen.length); }
});
test('camels levels 4 and 5: a mistake costs the star, all mistakes cost the visit; nobody who does nothing wins', () => {
  for (const level of LATE) { const { r } = visit(level, 21, { bad: (g) => g.no === (level === 4 ? 1 : 3) && g.go === 1, look: true }); assert.ok(r.goal && !r.clean && r.score === 8 && r.miss.length, JSON.stringify(r)); const w = visit(level, 22, { bad: (g) => g.no >= 0, look: true }).r; assert.ok(!w.goal && w.score < 7 && !w.skill && !w.clean); const g = game(level, 4); run(g, 60); assert.equal(g.ph, 'plan'); assert.equal(g.done(), null); }
});
test('camels level 4: only as many words as the monkey has changed; Watch once shows what goes wrong and costs only the skill star', () => {
  const g = game(4, 5); until(g, 'plan'); run(g, 0.5); g.key('Enter'); assert.equal(g.ph, 'plan'); assert.ok(g.tip); const [a, b] = S.changesOf(g.T, 1).filter((w) => w.n).map((w) => w.list[0]).filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i); change(g, [a], true); assert.equal(S.changedFrom(g.T).length, 1); change(g, [b], true); assert.deepEqual(S.changedFrom(g.T), [[b[0], b[1]]], 'the first one is back'); assert.match(g.tip.s, /again/);
  const mine = keyOf(g.T); run(g, 0.7); press(g, mid(WATCH)); assert.equal(g.ph, 'walk'); assert.deepEqual(g.T.signs.map((s) => s.v), g.T.base); until(g, 'plan'); assert.equal(keyOf(g.T), mine); assert.equal(g.go, 1); assert.ok(g.flags.includes(false) && g.trail.length); run(g, 1); g.key('KeyW'); assert.equal(g.ph, 'plan', 'only once'); change(g, wrongs(g, true).list, false); g.key('Enter'); until(g, 'result'); assert.ok(g.note.ok); assert.equal(g.best[0], 2); assert.equal(g.few, 0);
});
test('camels level 5: a line can be dragged to another place, the paper has four lines, a full paper says so, Show me is right', () => {
  const g = game(5, 5); until(g, 'plan'); run(g, 0.5); g.key('Enter'); assert.equal(g.ph, 'plan'); const drag = (p, q) => { g.down(...p); g.drag(300, 200); g.drag(...q); g.up(...q); g.click(...q); run(g, 0.6); }, C = cards5(g.T); drag(mid(C[0]), mid(row(0))); drag(mid(C[1]), mid(row(0))); assert.deepEqual(g.letter, [1, 0]); drag(mid(row(0)), mid(row(1))); assert.deepEqual(g.letter, [0, 1]); drag(mid(row(0)), [300, 250]); assert.deepEqual(g.letter, [1]); drag(mid(C[2]), [300, 250]); assert.deepEqual(g.letter, [1]);
  for (const n of [1, 3, 4]) g.key('Digit' + n); assert.equal(g.letter.length, 4); g.key('Digit5'); assert.equal(g.letter.length, 4); assert.match(g.tip.s, /full/); write(g, [0], true); g.key('Enter'); until(g, 'result'); if (!g.note.ok) { run(g, 1.4); g.key('KeyN'); assert.equal(g.ph, 'show'); until(g, 'result'); assert.ok(g.runs.every((r) => r.ok)); assert.equal(g.best[0], 0); }
});
test('camels level 4: with two words to find, one change is not sent (no try is lost); after the monkey came back the old words do not open the gate', () => {
  const g = game(4, 6); g.no = 4; until(g, 'plan'); run(g, 0.5); assert.equal(g.T.words, 2); const l = wrongs(g, true).list; change(g, [l[0]], true); for (let n = 0; n < 30; n++) { g.key('Enter'); run(g, 0.1); } assert.equal(g.ph, 'plan'); assert.match(g.tip.s, /two words/); change(g, l, true); g.key('Enter'); assert.equal(g.ph, 'walk'); until(g, 'result'); assert.ok(g.note.ok);
  const h = game(4, 6); h.no = 2; until(h, 'plan'); run(h, 0.5); change(h, wrongs(h, true).list, true); h.key('Enter'); assert.equal(h.ph, 'event'); run(h, 1.4); h.key('Enter'); for (let n = 0; n < 40; n++) { h.key('Enter'); run(h, 0.1); } assert.equal(h.ph, 'plan'); assert.equal(h.go, 1);
});
test('camels level 5: the same letter for the guest is asked about once; camels that meet stand side by side, their words one above the other', () => {
  const g = game(5, 6); g.no = 2; until(g, 'plan'); run(g, 0.5); write(g, g.T.best[0], true); g.key('Enter'); assert.equal(g.ph, 'event'); run(g, 1.4); g.key('Enter'); run(g, 1.3); g.key('Enter'); assert.equal(g.ph, 'plan'); assert.match(g.tip.s, /same letter/); run(g, 1.3); g.key('Enter'); assert.equal(g.ph, 'walk');
  let met = 0; for (let seed = 0; seed < 12; seed++) { const h = game(5, seed); h.no = 4; until(h, 'plan'); run(h, 0.5); write(h, h.T.best[0], true); h.key('Enter'); while (h.ph === 'walk') { run(h, 0.05); const W = h.walkers.filter((w) => w.say && !w.done); for (const a of W) for (const b of W) if (a.i < b.i && Math.hypot(a.x - b.x, a.y - b.y) < 2 && a.say.t > 0.3 && b.say.t > 0.3) { met += 1; assert.ok(Math.abs(a.up - b.up) >= 27); assert.ok(Math.abs(a.off - b.off) > 8); } } } assert.ok(met > 0, 'camels meet in some town');
});
test('camels level 4: no camel waits behind the card "Find 1 word"; the words to choose from lie beside the camels, if there is room', () => {
  let over = 0, all = 0; for (const grade of GRADES) for (const list of visitsL(4, grade, 8)) for (const T of list) { const w = waiting(T); for (const x of w) assert.ok(x <= 400 && x >= 125); if (w.length > 1) assert.ok(Math.max(...w) <= 390 || T.camels[0].gate !== T.camels[1].gate); T.signs.forEach((s, i) => s.v.forEach((_, k) => { const { box, items } = choices(T, i, k); assert.ok(box.x >= 5 && box.x + box.w <= 408 && items.every((o) => o.h >= 44)); all += 1; if (w.some((x) => x + 10 > box.x && x - 10 < box.x + box.w)) over += 1; })); } assert.ok(over / all < 0.5, `${over} of ${all}`);
});
test('camels level 4: a sister in another grade plays next on the same computer: the same sentence has its own words to change', () => {
  const b = slots({ swap: true, signs: [0, 1, 2] })[0], six = S.wordSign('be', ['are', 'thirsty', 'left'], [['are', "aren't"], ['thirsty', 'hungry'], ['left', 'right']]), eight = S.wordSign('un', ['If', 'thirsty', 'left'], [['If', 'Unless'], ['thirsty', 'hungry'], ['left', 'right']]); assert.equal(six.text, eight.text);
  for (const s of [six, eight, six]) assert.deepEqual(flow(s, b).filter((p) => p.slot !== undefined).map((p) => p.t), s.v);
});
test('camels level 5: the line of the helper belongs to a shortest letter, also when the guest has come', () => {
  for (let seed = 0; seed < 10; seed++) { const g = game(5, seed, { helper: true, grade: seed % 2 ? 8 : 6 }); g.no = 2; until(g, 'plan'); run(g, 0.5); g.key('Enter'); assert.equal(g.ph, 'plan', 'Enter alone does not send the line of the helper'); assert.ok(g.T.best.some((l) => l[0] === g.own)); write(g, g.T.best.find((l) => l[0] === g.own), true); g.key('Enter'); run(g, 1.4); g.key('Enter'); assert.equal(g.ph, 'plan'); assert.equal(g.letter[0], g.own); assert.ok(g.T.best.some((l) => l[0] === g.own)); }
});
test('camels levels 4 and 5: helper, guest, frame of the levels, easy tries', () => {
  for (const level of LATE) { const { g, r } = visit(level, 31, { o: { helper: true } }); assert.ok(r.goal && !r.skill && r.helper); assert.ok(level === 4 ? g.safe >= 0 : g.own >= 0); assert.match(game(level, 1, { guest: true }).help, /Trò khách/); const h = withLevel(game(level, 9, { first: true }), 'camels', { ...lv(level), first: true, st: lvOf({}, 'camels', 5) }), { ctx } = fakeCanvas(); h.draw(ctx, 560, 560 / h.aspect, 0); h.update(0.5, new Set()); h.draw(ctx, 560, 560 / h.aspect, 0.5); h.key('Enter'); assert.equal(h.card.open, false); assert.equal(h.done(), null); }
  for (const grade of GRADES) { const T = S.trial(4, grade); assert.equal(T.sols.length, 1); assert.equal(T.signs.length, 1); const U = S.trial(5, grade); assert.equal(U.min, 2); assert.ok(U.best.length === 1 && U.lines.length === 3); }
});
test('camels levels 4 and 5: four to eight minutes for a child who reads and thinks', () => {
  for (const level of LATE) for (const grade of GRADES) { const all = []; for (let v = 0; v < 3; v++) {
    const g = game(level, 60 + v, { grade, first: true }), r = prng(v); let t = 0; const wait = (s) => { run(g, s, 0.05); t += s; }, upTo = (ph) => { while (![ph].flat().includes(g.ph)) wait(0.1); };
    const plan = (who) => { const T = g.T; if (level === 4) { const U = word(T, who, r, g.go > 1); wait(T.signs.reduce((n, s) => n + readTime(s.text) * 0.8, 0) + T.words * 6 + T.signs.length * 3); const l = S.changedFrom(U).map(([i, k]) => [i, k, U.signs[i].v[k]]); change(g, wrongs(g, true).list.length ? l : [], true); } else { const l = letter(T, who, r, g.go > 1); wait(l.length * 9); write(g, l, true); } };
    while (g.ph !== 'over') { upTo(['plan', 'over']); if (g.ph === 'over') break; const T = g.T; if (g.go === 1) wait((level === 4 ? (T.kind === 'way' ? T.camels.reduce((n, k) => n + readTime(k.q.text) * 0.8, 0) : T.camels.length * 4) : T.lines.reduce((n, l) => n + readTime(l.text) * 0.7, 0)) + 2); else wait(1.3); plan(T.trial ? 'good' : 'careful'); g.key('Enter'); if (g.ph === 'event') { wait(1.3 + readTime(g.news.text)); g.key('Enter'); wait(3); plan('careful'); g.key('Enter'); } if (g.ph !== 'walk') { plan('good'); g.key('Enter'); } upTo('result'); wait(1.3 + readTime(g.note.text) * 0.8); g.key('Enter'); }
    all.push((t + 6) / 60); }
  const mean = all.reduce((a, b) => a + b, 0) / all.length; console.log(`# level ${level} grade ${grade}: ${all.map((x) => x.toFixed(1)).join(' ')} minutes`); assert.ok(mean > 3.8 && mean < 8 && Math.max(...all) < 8.5, `${mean}`); }
});
