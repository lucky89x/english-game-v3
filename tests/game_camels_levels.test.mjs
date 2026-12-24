// Camels Can Read with levels (core/deep/camels.js, ui/deep/camels.js): node --test tests/game_camels_levels.test.mjs      (level 1's board alone: game_camels.test.mjs)
// 1 the texts; 2 the towns, walked again by a second reader who only reads the English of the signs; 3 players made of rules; 4 the board with keys and with a
// finger, mistakes, the surprises; 5 the length of a visit; 6 leaving, helper, guest, level 1, old saves. VISITS=500 plays more.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/camels.js';
import { deepGame, MAP } from '../src/ui/deep/camels.js';
import { TOWN, spot, slots, cards, GATE, ONE, TWO } from '../src/ui/deep/camels_art.js';
import { lvOf, finish } from '../src/core/levels.js';
import { withLevel, levelMap } from '../src/ui/levels.js';
import { readTime } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const N = +process.env.VISITS || 10, GRADES = [6, 8], NEW = [2, 3], ROWS = S.ROWS, make = (level, no, grade, seed) => S.makeTown(level, no, grade, prng(seed), [], new Set());
const SETS = {}; const visits = (level, grade, n = N) => { const id = level + '|' + grade, l = SETS[id] ||= []; while (l.length < n) { const r = prng(l.length * 31 + 5), past = new Set(); l.push(S.townsOf(level).map((_, no) => S.makeTown(level, no, grade, r, [], past))); } return l.slice(0, n); };
const lines = (T) => [...T.signs.map((s) => s.text), ...(T.kind === 'way' ? T.camels.map((k) => k.q.text) : []), ...(T.changes || []).map((c) => c.text)];

// ---------------------------------------------------------------- 1 the texts
test('camels levels: the rows, the map, the helper', () => {
  goodLevels(ROWS); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length <= 130); assert.ok(MAP.title && MAP.look && MAP.music); assert.equal(S.LEVELS.length, 3);
  for (const top of [1, 2, 3]) { const m = levelMap(ROWS, lvOf({ mini: { lv: { camels: { top, stars: [3, 1, 0], got: [7, 1, 0], pts: [90, 70, 0] } } } }, 'camels', 3), { ...MAP, name: 'Salim' }); frame(m, 1); }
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
  for (const level of [1, 2, 3]) { const g = withLevel(game(level, 9, { first: true }), 'camels', { ...lv(level), first: true, st: { ...lvOf({}, 'camels', 3), pts: [40, 50, 60] } }); assert.ok(g.info().includes('kỷ lục')); assert.ok(g.title.endsWith(`Màn ${level}`)); const { ctx } = fakeCanvas(); g.draw(ctx, 560, 560 / g.aspect, 0); g.update(0.5, new Set()); g.draw(ctx, 560, 560 / g.aspect, 0.5); assert.equal(g.done(), null); g.key('Enter'); assert.equal(g.card.open, false); g.update(0.05, new Set()); g.draw(ctx, 560, 560 / g.aspect, 0.6); assert.equal(g.done(), null); }
  for (const level of NEW) { const { g, r } = play(level, 31, { o: { helper: true } }); assert.ok(r.goal && !r.skill && r.helper); assert.ok(g.own); assert.match(game(level, 1, { guest: true }).help, /Trò khách/); }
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
