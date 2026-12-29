// Mimi's Sweet Shop, Candy Match with levels (core/deep/candy.js, ui/deep/candy.js): node --test tests/game_candy.test.mjs
// 1 the orders, read by a second reader who knows only English; 2 the tray; 3 players made of rules; 4 the board with keys and with a finger; 5 leaving,
// lands, helper, what scripts of the older game use. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/candy.js';
import { deepGame, MAP } from '../src/ui/deep/candy.js';
import { AT, AT_S } from '../src/ui/deep/candy_art.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { matches } from '../src/core/match3.js';
import { Arcade, candyGame } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }, NW = Object.keys(NUM).join('|'), CW = S.COLOURS.join('|'), zero = () => S.COLOURS.map(() => 0);
/** A second reader, written from the English alone: { want, never }. */
function reads(text) {
  let s = text.toLowerCase(), q; const want = zero(), never = zero().map(() => false), C = (w) => S.COLOURS.indexOf(w), re = (t) => new RegExp(t.replace(/#/g, `(${NW})`).replace(/@/g, `(${CW})`));
  const cut = (t) => { const m = re(t).exec(s); if (m) s = (s.slice(0, m.index) + ' ~ ' + s.slice(m.index + m[0].length)).replace(/ +/g, ' '); return m; }, no = (t) => { for (let m; (m = cut(t));) never[C(m.slice(1).find((w) => C(w) >= 0))] = true; };
  // how many people are there?
  let people = 0; for (const [t, d] of [['# of us, but one has gone', -1], ['there are # of us[^,]', 0], ['my # (?:friends|brothers) and i', 1], ['# children and # cats\\. each child', 0], ['each of my # sisters', 0], ['# of us, but dad doesn\'t', -1], ['for # friends', 0], ['# of my nephews', 0], ['# children are coming', 0], ['# friends are coming, but one never', -1]]) if ((q = cut(t))) { people = NUM[q[1]] + d; if (/each/.test(q[0])) s = s.replace('~', '~ each'); }
  if (cut('mum, dad and me')) people = 3; if (/the singer, the drummer and me/.test(s)) people = 3; if (/we are twins|both of my daughters/.test(s)) people = 2;
  // a colour that is only talked about, or that belongs to another time or another person
  if ((q = cut('we have no @ sweets at home, so i\'d like # of those'))) want[C(q[1])] = NUM[q[2]]; if ((q = cut('aren\'t any @ sweets left at home, so i\'d like # of those'))) want[C(q[1])] = NUM[q[2]]; if ((q = cut('@ sweets are my favourite: # of those'))) want[C(q[1])] = NUM[q[2]];
  if ((q = cut('if you still have some @ sweets, i\'ll take #'))) want[C(q[1])] = NUM[q[2]]; if ((q = cut('haven\'t got many @ sweets, # will be enough'))) want[C(q[1])] = NUM[q[2]];
  no('i had # @ sweets here last week. never again'); no('already had # @ sweets today, so no more of those'); no('had # @ sweets on the bus. no more @ ones');
  for (const t of ['my # @ birds', 'yesterday i had # @ sweets', 'my (?:sister|brother|friend) has # @ sweets', 'the @ ones look nice', 'i usually buy # @ sweets', 'used to love @ sweets', 'my friend bought # @ sweets', 'my hat is @', 'my @ hat', 'i ate # @ sweets this morning', 'don\'t mind @ sweets', 'my sister loves @ sweets', 'my brother can\'t get enough of @ sweets']) cut(t);
  // what must not come in
  for (const t of ['no @ (?:ones|sweets)', 'nothing @', 'don\'t (?:put|add) any @', 'don\'t give us any @', 'hates? @ ones', '@ sweets are too sour for me, so leave them out', 'aren\'t any @ ones in the jar', 'except @, so none', 'allergic to @ sweets, so please leave them out', 'can\'t stand @', 'to stop eating @ sweets, so none', 'if you see an? @ one in my jar, please take it out', 'don\'t like @ ones', 'none of them (?:likes|eats) @']) no(t);
  // a number to work out
  if ((q = cut('# sweets: # @ ones, and the rest @'))) { want[C(q[3])] = NUM[q[2]]; want[C(q[4])] = NUM[q[1]] - NUM[q[2]]; } if ((q = cut('# sweets altogether\\. # of them should be @, and the others should be @'))) { want[C(q[3])] = NUM[q[2]]; want[C(q[4])] = NUM[q[1]] - NUM[q[2]]; }
  if ((q = cut('# @ sweets and the same number of @ ones'))) want[C(q[2])] = want[C(q[3])] = NUM[q[1]]; if ((q = cut('# @ sweets, # more @ ones than @ ones'))) { assert.equal(q[2], q[5]); want[C(q[2])] = NUM[q[1]]; want[C(q[4])] = NUM[q[1]] + NUM[q[3]]; }
  if ((q = cut('# @ sweets for me and # for my brother'))) want[C(q[2])] = NUM[q[1]] + NUM[q[3]]; if ((q = cut('# @ sweets now and # more'))) want[C(q[2])] = NUM[q[1]] + NUM[q[3]]; s = s.replace(/ more (\w+) ones/, ' $1 ones');
  // each: for every person
  const all = (n, c) => { assert.ok(people > 1, text); want[C(c)] += NUM[n] * people; }; if ((q = cut('# @ (?:sweets|ones) and # @ ones? each'))) { all(q[1], q[2]); all(q[3], q[4]); } if ((q = cut('# @ sweets to share'))) want[C(q[2])] = NUM[q[1]];
  if ((q = cut('# @ (?:sweets|ones) (?:each|for each of them)'))) all(q[1], q[2]); else if ((q = cut('(?:each would like|would each like|each of them would like|~ each|everyone in our band gets) (?:would like )?# @ sweets'))) all(q[1], q[2]);
  while ((q = cut('# @ (?:sweets|ones?)'))) want[C(q[2])] += NUM[q[1]]; assert.ok(!re('@').test(s.replace('we both like', '').replace(/both like \w+/, '').replace(/~.*we both.*/, '')) || /we both like/.test(text.toLowerCase()), `a colour nobody read: ${text} | ${s}`); return { want, never };
}

// (23/12) Levels 4-6. A second reader again: for every sentence what its numbers (n) and its colours (c), in the order of the text, mean together with the
// jar on the note (F). A number, [from, to], 'no' = must not come in, 'x' = none, and the NO may be pressed or not. What the text does not name stays as in F.
const pick4 = (...v) => (c) => Object.fromEntries(v.map((x, i) => [c[i], x]).filter(([, x]) => x !== null)), ofText = (f) => (n, c, F) => pick4(...f(n, (i) => F[S.COLOURS.indexOf(c[i])]))(c), LAST = ['s1', 't1', 'u1', 'u2', 'v1', 'v3'];
const MEANS = Object.fromEntries(Object.entries({
  g1: (n) => [n[0], 2 * n[0]], g2: (n) => [n[0], n[0] / 2], g3: (n) => [n[0], n[0] - n[1], null], g4: (n) => [2 * n[0], n[0], null], h1: (n) => [2 * n[0], n[0], null], h2: (n) => [n[0] / 2, n[1]], h3: (n) => [n[0], n[0] / 2, 'x'], h4: (n) => [n[1] - n[0], n[1], null],
  i1: (n, F) => [2 * F(0), n[0]], i2: (n, F) => [F(0) + n[0], n[1]], i3: (n, F) => [F(0) / 2, F(1)], i4: (n, F) => [F(0) - n[0], 2 * F(1)], j1: (n, F) => [F(0) / 2, F(1) + n[0]], j2: (n, F) => [F(0) - n[0], n[1]], j3: (n, F) => [2 * F(0), F(1) / 2], j4: (n, F) => ['x', F(0), null, n[0]],
  k1: (n, F) => [2 * F(0), n[0]], k2: (n, F) => [F(0) / 2, n[0]], k3: (n, F) => [F(0) + n[0], null, n[1]], k4: (n, F) => ['no', null, F(2) + n[0]], l1: (n, F) => [2 * F(0), n[0]], l2: (n, F) => [F(0) / 2, n[0]], l3: (n, F) => [2 * F(0), F(1) - n[0]], l4: (n) => [n[0], n[0] / 2, null],
  m1: (n) => [[n[0] + 1, S.MOST], [1, n[1] - 1]], m2: (n, F) => [[F(0) + 1, n[0]], n[1]], m3: (n) => { assert.equal(n[1], n[0] + 2); return [n[0] + 1, (n[0] + 1) / 2]; }, m4: (n, F) => [[2 * F(0), S.MOST], n[0]],
  n1: (n) => [[n[0], S.MOST], [1, n[1]]], n2: (n) => [n[0], [n[0] + 1, n[1] - n[0]]], n3: (n) => { assert.equal(n[1], n[0] - 1); return [n[1], n[1] + n[2], null]; }, n4: (n, F) => [[n[0] + 1, S.MOST], F(1) / 2],
  o1: (n) => ['x', n[0], n[1]], o2: (n) => ['x', n[0], n[1]], o3: (n) => ['x', n[1], n[2]], o4: (n) => ['x', n[1], n[2]], o5: (n) => ['x', n[0], n[1]], o6: (n) => ['x', n[1], n[2]],
  p1: (n) => ['no', 'no', n[0], n[1]], p2: (n) => ['no', 'no', n[0], n[1]], p3: (n) => ['no', 'no', n[0], n[1]], p4: (n) => [n[0], 2 * n[0], 'no', 'no'], q1: (n) => ['no', n[0], n[1]], q2: (n) => ['no', 'no', n[0], n[1]], q3: (n) => ['no', n[0] * n[1], n[2]], q4: (n) => ['no', 'no', n[0], n[0] / 2],
  s1: (n, F) => [F(1), 'x'], s2: (n, F) => [F(0) + n[0], F(2), 'x'], s3: (n, F) => [F(0) / 2, n[0], 'x'], t1: (n, F) => ['x', F(0)], t2: (n, F) => [F(0), 'x', 2 * F(1)], t3: (n, F) => [F(0) - n[0], 'x', F(1)],
  u1: (n, F) => [F(1), 'x', 'no', 'no'], u2: (n, F) => ['no', 'no', F(0), null], u3: (n, F) => [2 * F(0), 'no', 'no', n[0]], v1: (n, F) => [F(1), 'x', 'no', 'no'], v2: (n, F) => ['no', F(0), F(2) / 2], v3: (n, F) => ['no', 'no', null, F(0)],
}).map(([id, f]) => [id, ofText(f)]));
/** The letters: for each jar what the letter (n, c) and the P.S. (m, d) say. */
const LETTERS = {
  y1: (n, c, m, d) => [{ [c[0]]: n[0] }, { [c[0]]: n[0] / 2, [c[2]]: n[1] }, { [c[0]]: n[0] / 2, [d[0]]: m[0], [d[1]]: 'x' }, { [c[3]]: n[2] * n[3], [c[4]]: 'no' }],
  y2: (n, c, m, d) => [{ [c[0]]: n[0], [c[1]]: n[1] }, { [c[2]]: 2 * n[1], [c[3]]: 'no' }, { [d[0]]: n[0], [d[2]]: m[0] }, { [c[4]]: n[2] * n[3] }],
  y3: (n, c, m, d) => [{ [c[0]]: n[0] * n[1] }, { [c[1]]: n[2], [c[2]]: 'no', [c[3]]: 'no' }, { [d[0]]: n[2] - m[0], [d[1]]: m[1] }, { [c[4]]: (n[3] - n[4]) * n[5] }],
  y4: (n, c, m, d) => [{ [c[0]]: n[0], [c[1]]: n[0] + n[1] }, { [c[0]]: n[0], [c[3]]: n[0] + n[1], [c[4]]: 'x' }, { [d[0]]: 2 * n[0], [d[1]]: 'no' }, { [c[5]]: (n[2] + 1) * n[3] }],
  z1: (n, c, m, d) => [{ [c[0]]: n[0], [c[1]]: n[0] / 2 }, { [c[2]]: n[0], [c[1]]: n[0] / 2, [c[3]]: 'x' }, { [d[0]]: m[0] * m[1], [d[1]]: 'no', [d[2]]: 'no' }, { [c[4]]: (n[1] - 1) * n[2], [c[5]]: 'no' }],
  z2: (n, c, m, d) => [{ [c[0]]: n[0] }, { [c[1]]: n[0] - n[1], [c[2]]: n[2] }, { [d[0]]: n[0], [d[2]]: 'no' }, { [c[3]]: n[3], [c[4]]: 2 * n[4], [c[5]]: 'no' }],
  z3: (n, c, m, d) => [{ [c[0]]: n[0], [c[1]]: n[1] }, { [c[2]]: 2 * n[0], [c[3]]: 'no' }, { [d[0]]: m[0] * m[1], [d[1]]: 'no', [d[2]]: 'no' }, { [c[4]]: n[2] * n[3] }],
  z4: (n, c, m, d) => [{ [c[1]]: n[0], [c[0]]: 'x' }, { [c[2]]: n[0] / 2, [c[3]]: n[2] }, { [d[0]]: m[0] * m[1], [d[1]]: 'x' }, { [c[4]]: n[1] * n[2] }],
};
const listOf = (t) => [[...t.toLowerCase().matchAll(new RegExp(`\\b(${NW.replace('one|', '')})\\b`, 'g'))].map((m) => NUM[m[1]]), [...t.toLowerCase().matchAll(new RegExp(`\\b(${CW})\\b`, 'g'))].map((m) => m[1])];
/** What a careful reader wants in the jar: for each colour [from, to, never, loose]. */
function means(q, i = 0) {
  let o; if (q.party) { if (q.party.id === 't6') o = { blue: 5 }; else o = LETTERS[q.party.id](...listOf(q.text), ...listOf(q.ps || q.others || ''))[i]; } else if (q.id === 't4') o = { red: 6 }; else if (q.id === 't5') o = { red: 5, blue: 4, green: 'x' }; else if (MEANS[q.id]) { const [n, c] = listOf(q.text), F = q.seen ? q.seen.set : []; o = MEANS[q.id](n, c, F); if (LAST.includes(q.id)) S.COLOURS.forEach((w, k) => { if (F[k] && !(w in o)) o[w] = F[k]; }); } else { const x = reads(q.text); return S.COLOURS.map((_, k) => [x.want[k], x.want[k], x.never[k], false]); }
  return S.COLOURS.map((w) => (o[w] === 'no' ? [0, 0, true, false] : o[w] === 'x' ? [0, 0, false, true] : Array.isArray(o[w]) ? [...o[w], false, false] : [o[w] || 0, o[w] || 0, false, false]));
}
/** The order as a player sets it, with the smallest (or, high: a bigger) number that is right. */
const known = (q, i, high = 0) => { const m = means(q, i); return { want: m.map(([a, b]) => Math.min(b, a + high)), never: m.map((x) => x[2]) }; };
const exact = (q, i) => {
  const m = means(q, i), low = { want: m.map((x) => x[0]), never: m.map((x) => x[2]) }, sum = low.want.reduce((a, b) => a + b, 0); assert.ok(m.every(([a, b]) => Number.isInteger(a) && b >= a && b <= S.MOST), q.text); assert.ok(sum >= (/^t/.test(q.id) && q.id.length === 2 && !MEANS[q.id] ? 5 : 6) && sum <= 14, `${sum}: ${q.text}`);
  for (let k = 0; k < 6; k++) for (let v = 0; v <= S.MOST; v++) for (const no of v ? [false] : [false, true]) { const set = [...low.want], nv = [...low.never]; set[k] = v; nv[k] = no; const [a, b, never, loose] = m[k], out = never && !v && !!q.seen && q.seen.kind === 'own' && q.seen.set[k] > 0, fine = v >= a && v <= b && (loose || out || no === never), bad = S.check(q, set, nv); assert.equal(!bad, fine, `${q.id} ${S.COLOURS[k]} ${v} ${no}: ${q.ps || q.text} ${S.seenText(q.seen)}`); if (bad) { assert.equal(bad.k, k); goodLine(bad.line, 110); } }
};

test('candy: the rows of the levels, the helper, the names', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 6); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 130); for (const l of Object.values(S.THANKS).flat()) goodLine(l, 60); assert.equal(MAP.title, 'Candy Match'); });
for (const level of [1, 2, 3]) test(`candy level ${level}: every order is one exact jar, also for a second reader; every mistake has its words`, () => {
  const rnd = prng(level * 31), texts = new Set(); let longest = '';
  for (const grade of BAND) {
    const pools = S.plan(level, grade); assert.equal(pools.length, S.JARS); assert.ok(new Set(pools.flat()).size >= 9, 'enough ways: ' + new Set(pools.flat()).size); assert.ok(pools.every((p) => p.length >= 3));
    for (const f of new Set(pools.flat())) for (let i = 0; i < 80; i++) {
      const q = S.makeOrder(f.id, rnd), sum = q.want.reduce((a, b) => a + b, 0); texts.add(q.text); if (q.text.length > longest.length) longest = q.text; goodLine(q.text, 150); assert.deepEqual(reads(q.text), { want: q.want, never: q.never }, `${q.id} ${q.text}`);
      assert.ok(sum >= 6 && sum <= 14, `${sum}: ${q.text}`); assert.ok(Math.max(...q.want) <= S.MOST); assert.equal(new Set(q.parts.map((p) => p.k)).size, q.parts.length, 'each colour once'); assert.equal(S.check(q, q.want, q.never), null); if (level === 2 && f.level === 2) assert.ok(q.never.some(Boolean), q.text);
      for (const p of q.parts) { assert.ok(q.text.toLowerCase().includes(p.mark.toLowerCase()), `"${p.mark}" is not in: ${q.text}`); goodLine(p.line, 100); }
      for (let k = 0; k < 6; k++) for (const [n, no] of [[q.want[k] + 1, false], [0, !q.never[k]]]) { const set = [...q.want], nv = [...q.never]; set[k] = n; nv[k] = no; const bad = S.check(q, set, nv); if (set[k] === q.want[k] && no === q.never[k]) continue; assert.ok(bad && bad.k === k && bad.bad.length === 1, q.text); goodLine(bad.line, 100); if (q.parts.some((p) => p.k === k)) assert.ok(bad.mark); }
    }
  }
  assert.ok(texts.size > 700, String(texts.size)); if (process.env.VISITS) console.log(longest.length, longest);
  const t = S.TRIALS[level - 1](); goodLine(t.text); assert.deepEqual(reads(t.text), { want: t.want, never: t.never });
});

for (const level of [4, 5]) test(`candy level ${level}: comparing jars: exactly the numbers a second reader finds are right, no other`, () => {
  const rnd = prng(level * 31), texts = new Set();
  for (const grade of BAND) {
    const pools = S.plan(level, grade); assert.equal(pools.length, S.JARS); assert.ok(new Set(pools.flat()).size >= 11); assert.ok(pools.every((p) => p.length >= 3));
    for (const f of new Set(pools.flat())) for (let i = 0; i < 40; i++) {
      const q = S.makeOrder(f.id, rnd); texts.add(q.text); goodLine(q.text, 165); exact(q); assert.equal(new Set(q.parts.map((p) => p.k)).size, q.parts.length, 'each colour once'); if (level === 5) assert.ok(/instead|neither|replace/i.test(q.text), q.text);
      for (const p of q.parts) for (const w of [p.mark].flat()) assert.ok(q.text.toLowerCase().includes(w.toLowerCase()), `"${w}" is not in: ${q.text}`); if (q.seen) assert.ok(q.seen.set.filter(Boolean).length <= 3);
    }
  }
  assert.ok(texts.size > 500, String(texts.size)); const t = S.TRIALS[level - 1](); goodLine(t.text); exact(t);
});
test('candy level 6: one letter of 40 to 55 words gives three jars, its P.S. the fourth', () => {
  const rnd = prng(66); assert.equal(S.PARTIES.length, 8); exact(S.TRIALS[5]());
  for (const grade of BAND) { const list = S.plan(6, grade)[0]; assert.equal(list.length, 4); for (const p of list) for (let i = 0; i < 40; i++) {
    const jars = S.makeParty(p.id, rnd), n = jars[0].text.split(' ').length; assert.ok(n >= 40 && n <= 55, `${p.id}: ${n} words`); assert.equal(jars.length, 4); assert.equal(new Set(jars.map((q) => q.jar)).size, 4); assert.equal(jars.filter((q) => q.ps).length, 1); assert.ok(jars[2].ps && jars[2].ps.startsWith('P.S.')); for (const x of jars[0].text.split(/(?<=[.!?]) /)) goodLine(x, 130); goodLine(jars[2].ps, 150); assert.ok(p.title.length <= 26 && p.guests.length === 6);
    for (const [k, q] of jars.entries()) { assert.equal(q.text, jars[0].text); q.others = jars[2].ps; exact(q, k); for (const x of q.parts) for (const w of [x.mark].flat()) assert.ok(`${q.text} ${q.ps || ''}`.toLowerCase().includes(w.toLowerCase()), `"${w}" ${q.id}`); assert.ok(S.frameOf(q.again), q.again); }
  } }
});

// ---------------------------------------------------------------- the tray
test('candy: ice and rainbow sweets live beside the board: how they are made, what they do, how a jar meets them', () => {
  const at = (r, c) => r * 7 + c, flat = () => { const t = S.newTray(prng(1)); for (let i = 0; i < 49; i++) t.b[i] = (Math.floor(i / 7) * 2 + i % 7) % 5 + 1; return t; }, lineOf5 = () => { const t = flat(); for (const c of [1, 2, 4, 5]) t.b[at(3, c)] = 0; t.b[at(2, 3)] = 0; return t; };
  let t = lineOf5(); assert.ok(S.trySwap(t, at(2, 3), at(3, 3))); let x = S.burstOf(t, 5, [at(3, 3), at(2, 3)]); assert.equal(x.made.length, 1); assert.deepEqual([x.made[0].i, x.made[0].spec], [at(3, 3), 'rain']); assert.equal(x.count[0], 5); S.settle(t, x, prng(2)); assert.equal(t.r[at(3, 3)], 1); assert.ok(t.b.every((k) => k >= 0 && k < 6), 'the board has only colours');
  const kind = t.b[at(3, 4)], many = t.b.filter((k, i) => k === kind && !t.r[i]).length; assert.ok(S.trySwap(t, at(3, 3), at(3, 4)), 'a rainbow goes with every sweet'); x = S.burstOf(t, 5, [at(3, 4), at(3, 3)]); assert.equal(x.rain, 1); assert.equal(x.count[kind], many, 'all of one colour, nothing else'); assert.equal(x.count.reduce((a, b) => a + b, 0), many); S.settle(t, x, prng(3)); assert.equal(t.r.filter(Boolean).length, 0);
  t = lineOf5(); S.trySwap(t, at(2, 3), at(3, 3)); assert.ok(S.burstOf(t, 4, [at(3, 3)]).made.every((m) => m.spec !== 'rain'), 'not before level 5');
  t = flat(); t.r[at(3, 3)] = t.r[at(3, 4)] = 1; assert.ok(S.trySwap(t, at(3, 3), at(3, 4))); x = S.burstOf(t, 6, [at(3, 4), at(3, 3)]); assert.equal(x.rain, 2); assert.equal(x.hit.size, 49);
  t = lineOf5(); t.ice[at(2, 3)] = 1; assert.ok(!S.trySwap(t, at(2, 3), at(3, 3)), 'a frozen sweet stays'); t.ice[at(2, 3)] = 0; t.ice[at(4, 3)] = t.ice[at(6, 6)] = 1; S.trySwap(t, at(2, 3), at(3, 3)); x = S.burstOf(t, 5, [at(3, 3)]); assert.deepEqual(x.broken, [at(4, 3)], 'ice breaks beside a burst'); S.settle(t, x, prng(4)); assert.equal(t.ice.filter(Boolean).length, 1);
  for (const level of [5, 6]) for (let i = 0; i < 40; i++) { const q = S.readyTray(level, prng(i)); assert.ok(S.trySwap(q.t, q.a, q.b)); x = S.burstOf(q.t, level, [q.b, q.a]); if (level === 5) assert.equal(x.made[0].spec, 'rain'); else assert.equal(x.rain, 2); }
  const rnd = prng(12); for (const level of [4, 5, 6]) for (let n = 0; n < 4; n++) for (let i = 0; i < 60; i++) { const v = S.newTray(rnd), want = [6, 0, 4, 0, 0, 0], news = S.dress(v, level, n, want, rnd); assert.ok(S.canMove(v), `level ${level} jar ${n}`); assert.ok(v.b.every((k) => k >= 0 && k < 6)); const bows = v.r.filter(Boolean).length; if (level === 4) assert.equal(news, ''); if (level === 5) assert.equal(bows, n === 2 ? 1 : 0); if (level === 6 && news === 'two') assert.equal(bows, 2); if (level === 5 && n === 2) assert.ok(v.r.some((q, k) => q && v.ice[k]), 'the rainbow is frozen'); const b = v.b, r = [...v.r].sort().join(''), kinds = [...b].sort().join(''); S.shake(v, rnd); assert.equal(v.b, b); assert.equal([...v.r].sort().join(''), r); assert.equal([...b].sort().join(''), kinds); }
});
test('candy: striped and wrapped sweets: how they are made, what they clear, that nothing is lost', () => {
  const flat = () => { const b = Array.from({ length: 49 }, (_, i) => (Math.floor(i / 7) * 2 + i % 7) % 5 + 1); return { b, s: new Array(49).fill('') }; }, at = (r, c) => r * 7 + c; assert.equal(matches(flat().b).size, 0);
  const row4 = () => { const t = flat(); for (const c of [1, 2, 4]) t.b[at(3, c)] = 0; t.b[at(2, 3)] = 0; return t; };
  let t = row4(); assert.ok(S.trySwap(t, at(2, 3), at(3, 3))); let x = S.burstOf(t, 1, [at(3, 3), at(2, 3)]); assert.equal(x.made.length, 0, 'level 1 has no special sweets'); x = S.burstOf(t, 2, [at(3, 3), at(2, 3)]); assert.deepEqual(x.made, [{ i: at(3, 3), kind: 0, spec: 'row' }]); assert.equal(x.count[0], 4);
  S.settle(t, x, prng(1)); assert.equal(t.s.filter(Boolean).length, 1); assert.equal(t.s[at(3, 3)], 'row'); assert.equal(t.b[at(3, 3)], 0); assert.ok(t.b.every((k) => k >= 0 && k < 6));
  t = row4(); t.s[at(3, 1)] = 'col'; S.trySwap(t, at(2, 3), at(3, 3)); x = S.burstOf(t, 2, [at(3, 3), at(2, 3)]); assert.deepEqual(x.blasts, [{ i: at(3, 1), spec: 'col' }]); for (let r = 0; r < 7; r++) assert.ok(x.hit.has(at(r, 1))); assert.equal(x.count.reduce((a, b) => a + b, 0), x.hit.size);
  t = flat(); t.s[at(0, 0)] = 'row'; t.s[at(0, 1)] = 'col'; assert.ok(S.trySwap(t, at(0, 0), at(0, 1)), 'two special sweets always work'); x = S.burstOf(t, 2, [at(0, 1), at(0, 0)]); assert.equal(x.hit.size, 13, 'a row and a column'); assert.ok(S.canMove(t));
  for (const level of [2, 3]) for (let i = 0; i < 40; i++) { const q = S.readyTray(level, prng(i)); assert.equal(matches(q.t.b).size, 0); assert.ok(S.trySwap(q.t, q.a, q.b)); x = S.burstOf(q.t, level, [q.b, q.a]); assert.equal(x.made[0].spec, level === 2 ? 'row' : 'wrap'); assert.equal(x.count[0], level === 2 ? 4 : 5); }
  assert.equal(S.reach(at(3, 3), 'wrap').length, 9); assert.equal(S.reach(at(0, 0), 'wrap').length, 4);
  const rnd = prng(8); for (let i = 0; i < 60; i++) { const v = S.newTray(rnd); v.s[i % 49] = 'wrap'; const b = v.b, kinds = [...b].sort().join(''), kind = b[i % 49]; S.shake(v, rnd); assert.equal(v.b, b, 'the same list'); assert.equal([...b].sort().join(''), kinds, 'the same sweets'); assert.equal(v.b[v.s.indexOf('wrap')], kind, 'the special sweet keeps its colour'); assert.equal(matches(b).size, 0); assert.ok(S.canMove(v)); }
});

// ---------------------------------------------------------------- players
const gain = (g, m) => m.x.count.reduce((s, c, k) => s + (g.q.never[k] && c ? -400 : Math.min(c, Math.max(0, g.q.want[k] - g.got[k])) * 10), 0) + m.x.made.length * 6 + Math.floor(m.b / 7) * 0.2;
const careful = (g) => { let best = null, v = -1e9; for (const m of S.swaps(g.tray, g.level)) { const n = gain(g, m); if (n > v) { v = n; best = m; } } return best; }, first = (g) => S.swaps(g.tray, g.level)[0], any = (g, r) => { const l = S.swaps(g.tray, g.level); return l[Math.floor(r() * l.length) % l.length]; };
/** Reads half: a number beside a colour is an order, a colour without a number in a sentence with a "no" is a NO; of three numbers one is sometimes left out. */
const pairs = (g, r) => { const want = zero(), never = zero().map(() => false), s = g.q.text.toLowerCase(), got = [...s.matchAll(new RegExp(`(${NW}) (?:more )?(${CW})`, 'g'))]; if (got.length > 2 && r() < 0.5) got.splice(Math.floor(r() * got.length) % got.length, 1); for (const m of got) want[S.COLOURS.indexOf(m[2])] = NUM[m[1]]; if (/\bno\b|n't|none|nothing|except|hate|never/.test(s)) S.COLOURS.forEach((c, k) => { if (new RegExp(`\\b${c}\\b`).test(s) && !want[k]) never[k] = true; }); return { want, never }; };
const HANDS = {
  random: { set: (g, r) => ({ want: zero().map(() => (r() < 0.4 ? 1 + Math.floor(r() * 8) : 0)), never: zero().map(() => false) }), move: any },
  still: { set: () => ({ want: zero(), never: zero().map(() => false) }), move: first },
  blind: { set: (g, r) => { const want = zero(), never = zero().map(() => false), a = Math.floor(r() * 6), b = (a + 1 + Math.floor(r() * 5)) % 6; want[a] = 4 + Math.floor(r() * 4); want[b] = 3 + Math.floor(r() * 3); if (g.level > 1 && r() < 0.6) never[(b + 1 + Math.floor(r() * 4)) % 6] = r() < 0.9; for (let k = 0; k < 6; k++) if (want[k]) never[k] = false; return { want, never }; }, move: careful },
  half: { set: (g, r) => (g.level < 4 ? pairs(g, r) : guess(g, r)), move: careful }, reader: { set: (g) => answer(g), move: careful },
};
/** Reads half at levels 4-6: takes the numbers that stand beside a colour; for a colour that is only compared she copies the note or guesses twice or half. */
const guess = (g, r) => { const [n, c] = listOf(g.q.ps || g.q.text), F = g.q.seen ? g.q.seen.set : zero(), o = pairs({ q: { text: g.q.ps || g.q.text } }, r), two = [...new Set(c)].sort(() => r() - 0.5).slice(0, 2); for (const w of two) { const k = S.COLOURS.indexOf(w), v = F[k] || n[Math.floor(r() * n.length)] || 4; if (!o.want[k] && !o.never[k]) o.want[k] = Math.min(12, Math.max(1, Math.round([v, 2 * v, v / 2, v + 2][Math.floor(r() * 4)]))); } for (let k = 0; k < 6; k++) if (o.want[k]) o.never[k] = false; return o; };
const at6 = (g) => (g.party && g.step.kind === 'jar' ? g.step.i : 0), answer = (g, high = 0) => { if (g.level < 4) return reads(g.q.text); return known(g.q, at6(g), high); };
const put = (g, o) => { g.set = [...o.want]; g.never = [...o.never]; };
function visit(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0;
  while (!g.over && guard++ < 3000) {
    if (g.shown || g.calm > 0) { g.update(g.shown ? 9 : 0.6); continue; }
    if (g.phase === 'set') { if (each) each(g); if (!g.tries) put(g, hand.set(g, rnd)); g.key('Enter'); continue; } if (g.anim !== 'idle') { g.update(0.35); continue; } const m = hand.move(g, rnd); assert.ok(m, 'there is always a move'); g.swapTo(m.a, m.b);
  }
  assert.ok(g.over, 'the visit ends'); g.update(4); g.update(4.5); return g.done();
}
const VISITS = +process.env.VISITS || 160;
for (const level of [1, 2, 3, 4, 5, 6]) test(`candy level ${level}: guessing and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05], reader: [0.92, 1] } : {}), []); assert.equal(rates.reader.clean, 1); assert.ok(rates.reader.skill > 0.3, 'the skill star can be reached: ' + rates.reader.skill); assert.equal(rates.still.goal, 0);
});
test('candy: a careful player fills at least seven of ten jars, a wild one breaks some', () => {
  for (const level of [1, 2, 3, 4, 5, 6]) { let full = 0, cracks = 0; for (let i = 0; i < 40; i++) { const r = visit(HANDS.reader, prng(i + 500), { level, grade: i % 2 ? 6 : 8 }); full += +r.text.match(/(\d) full/)[1]; const w = visit({ set: HANDS.reader.set, move: any }, prng(i + 900), { level, grade: i % 2 ? 6 : 8 }); if (!w.skill) cracks += 1; } assert.ok(full >= 160 * 0.7, `${full} of 160`); if (process.env.VISITS) console.log(`level ${level}: ${full} of 160 jars full, ${cracks} of 40 wild visits without the skill star`); assert.ok(cracks > (level > 1 ? 14 : 5)); }
});
test('candy: points, ids, the phone order, the helper, other orders next time', () => {
  const r = visit(HANDS.reader, prng(3), { level: 2, grade: 6 }); assert.deepEqual([r.id, r.right, r.asked, r.goal, r.clean, r.study], ['candy', 4, 4, true, true, 'reading']); assert.equal(r.seen.length, 4); assert.deepEqual(r.miss, []); assert.ok(r.pts > 4 * S.PAY.right + 3 * S.PAY.full); assert.ok(r.score > 300);
  let phone = 0; const slip = { set: (g) => { if (g.step.kind === 'phone') phone += 1; return g.n === 1 && g.step.kind === 'jar' ? { want: zero(), never: zero().map(() => false) } : reads(g.q.text); }, move: careful }, w = visit(slip, prng(4), { level: 1, grade: 6 }); assert.equal(w.right, 3); assert.equal(phone, 1, 'it comes back once'); assert.deepEqual(w.miss, []); assert.ok(!w.clean);
  const h = visit(HANDS.reader, prng(3), { level: 1, grade: 6, helper: true }); assert.ok(h.goal && !h.skill && h.helper);
  let same = 0; for (let i = 0; i < 20; i++) { const a = visit(HANDS.reader, prng(i), { level: 3, grade: 8 }), b = visit(HANDS.reader, prng(i + 60), { level: 3, grade: 8, st: { seen: a.seen, miss: [], pts: [], stars: [] } }); same += b.seen.filter((x) => a.seen.includes(x)).length; } assert.ok(same < 25, `${same} of 80 orders again`);
  const m = visit(HANDS.still, prng(5), { level: 1 }); assert.ok(m.miss.length > 0 && !m.goal);
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: S.LEVELS, st: lvOf({}, 'candy', 3), ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], cell = (i) => [(i % 7 + 0.5) * 80, (Math.floor(i / 7) + 0.5) * 80];
for (const how of ['keys', 'finger', 'swipe']) test(`candy: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of [1, 2, 3, 4, 5, 6]) for (const grade of BAND) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade }), 'candy', lv), tap = (b) => g.click(...mid(b)); let guard = 0, wrong = 0, trial = 0, pull = 0;
    run(g, 0.2); g.key('KeyX'); frame(g); assert.ok(g.card.open); run(g, 0.4); assert.ok(frame(g).join(' ').includes(S.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); trial = g.step.kind === 'trial' ? 1 : 0; assert.equal(g.phase, level === 1 ? 'fill' : 'set');
    while (!g.over && guard++ < 700) {
      if (g.shown || g.calm > 0) { frame(g, guard * 0.3); run(g, 0.3); continue; }
      if (g.phase === 'set') {
        const words = frame(g, guard).join(' '); for (const w of g.q.text.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); if (g.q.ps) for (const w of g.q.ps.split(' ')) assert.ok(words.includes(w), `"${w}" of the P.S. is not in the picture`); if (g.q.seen) assert.ok(g.q.seen.set.every((v) => !v || words.includes(String(v))), 'the note'); if (g.q.jar) assert.ok(words.includes(g.q.jar)); if (!g.tries) assert.equal(lastSaid(), clean(g.q.party && g.q.party.id !== 't6' && g.step.i ? g.toldNow || lastSaid() : g.q.text)); const o = answer(g), bad = g.step.kind === 'jar' && g.n === 1 && g.tries < 1; if (bad) { o.want[S.COLOURS.findIndex((_, k) => !o.want[k] && !o.never[k])] = 2; wrong += 1; }
        for (let k = 0; k < 6; k++) { if (how === 'keys') { g.key('Digit' + (k + 1)); if (o.never[k] !== g.never[k]) g.key('KeyN'); while (g.set[k] !== o.want[k]) g.key(g.set[k] < o.want[k] ? 'ArrowUp' : 'ArrowDown'); } else { if (o.never[k] !== g.never[k]) tap(AT.no(k)); while (g.set[k] !== o.want[k]) tap(g.set[k] < o.want[k] ? AT.more(k) : AT.less(k)); } }
        frame(g, guard); if (how === 'keys') g.key('Enter'); else tap(AT.lid); assert.equal(g.shown.ok, !bad, g.shown.line); run(g, 0.5); assert.ok(frame(g, guard + 0.5).join(' ').includes(g.shown.line.split(' ')[0])); continue;
      }
      if (g.anim !== 'idle') { if (guard % 5 === 0) frame(g, guard * 0.13); g.update(0.12); continue; }
      const m = g.ready && how !== 'keys' ? g.ready : careful(g), before = g.moves, busy = g.step; if (guard % 4 === 0) { g.hear(); assert.ok(frame(g, guard).join(' ').includes(g.q.text.split(' ')[0])); g.peek = 0; }
      if (how === 'keys') { const r = (i) => Math.floor(i / 7); while (g.cur % 7 !== m.a % 7) g.key(g.cur % 7 < m.a % 7 ? 'ArrowRight' : 'ArrowLeft'); while (r(g.cur) !== r(m.a)) g.key(r(g.cur) < r(m.a) ? 'ArrowDown' : 'ArrowUp'); g.key('Enter'); frame(g, guard); g.key(m.b === m.a + 1 ? 'ArrowRight' : 'ArrowDown'); }
      else if (how === 'finger') { g.click(...cell(m.a)); frame(g, guard); g.click(...cell(m.b)); } else { const [x, y] = cell(m.a), [u, v] = cell(m.b); g.down(x, y); g.drag(x + (u - x) * 0.3, y + (v - y) * 0.3); assert.equal(g.moves, before); g.drag(u, v); g.up(u, v); g.click(u, v); pull += 1; }
      assert.equal(g.step, busy); assert.equal(g.moves, before - 1, 'one swap, one move'); assert.equal(g.anim, 'swap');
    }
    assert.ok(g.over, 'it ends'); assert.equal(trial, 1); assert.equal(wrong, 1); assert.equal(g.right, 3); if (how === 'swipe') assert.ok(pull > 8); run(g, 2.4); frame(g); run(g, 1.4); if (level === 6) { assert.equal(g.done(), null, 'the party stays for a while'); run(g, 5); frame(g); } const r = g.done(); assert.equal(r.level, level); assert.equal(r.right, 3); assert.ok(!r.clean); assert.equal(r.seen.length, level === 6 ? 1 : 4); assert.deepEqual(r.miss, []);
  }
});
test('candy: every place to press is big enough for a finger and apart from the others', () => {
  const all = [AT.lid]; for (let k = 0; k < 6; k++) all.push(AT.less(k), AT.more(k), AT.no(k)); for (const [i, b] of all.entries()) { assert.ok(b.w >= 44 && b.h >= 44 && b.x >= 0 && b.x + b.w <= 560 && b.y + b.h <= 690); for (const d of all.slice(i + 1)) assert.ok(b.x + b.w <= d.x || d.x + d.w <= b.x || b.y + b.h <= d.y || d.y + d.h <= b.y); } assert.ok(AT.ask.y >= 560 && AT.shake.y >= 560 && AT.shake.h >= 44);
});
test('candy: scripts of the older game still work: the board, a click on two cells, points at once, moves = 0 ends it', () => {
  for (const theme of ['', 'sky', 'dream']) {
    const lv = lvl(1, { first: true }), g = withLevel(deepGame(prng(7), { ...lv, theme }), 'candy', lv); run(g, 0.5); g.key('Enter'); assert.ok(g.title.includes('Candy')); assert.equal(g.board.length, 49); assert.equal(matches(g.board).size, 0); const m = S.swaps({ b: [...g.board], s: new Array(49).fill('') }, 1)[0], before = g.moves; g.click(...cell(m.a)); g.click(...cell(m.b)); assert.equal(g.moves, before - 1); run(g, 0.3); assert.ok(g.score >= 30); assert.equal(g.done(), null);
    g.moves = 0; run(g, 3); const r = g.done(); assert.equal(r.id, 'candy'); assert.ok(r.score >= 30 && !r.goal && r.level === 1); assert.ok(r.text.includes(theme === 'sky' ? 'Cloud Candy' : theme === 'dream' ? 'Dream Candy' : 'Candy Match')); assert.equal(g.hostName, { '': 'Mimi', sky: 'Skye', dream: 'Sandy' }[theme]);
  }
  const s = deepGame(prng(2), { level: 1 }); s.moves = 0; assert.equal(s.done().id, 'candy', 'also while the jar is set'); const old = candyGame(prng(2), 1); assert.ok(old.moves > 15, 'the old game is there'); assert.equal(old.board.length, 49);
});
test('candy: a crack only by her own hand, once a jar can hold it; a double press closes the lid once; leaving', () => {
  const g = deepGame(prng(11), { level: 2, grade: 6 }); run(g, 0.6); put(g, reads(g.q.text)); g.key('Enter'); g.key('Enter'); assert.equal(g.tries, 1); assert.equal(g.n, 1); run(g, 5); assert.equal(g.phase, 'fill'); g.q.never = g.q.never.map(() => true); g.q.want = g.q.want.map(() => 9); const m = first(g); g.swapTo(m.a, m.b); run(g, 0.2); assert.equal(g.jarCracks, 1); run(g, 3); assert.equal(g.jarCracks, 1, 'sweets that fall by themselves break nothing');
  const moves = g.moves; g.key('KeyX'); assert.equal(g.moves, moves - 1, 'shaking costs a move'); assert.equal(matches(g.board).size, 0);
  const out = [], ar = Object.create(Arcade.prototype), lv = lvl(1); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); { const h = withLevel(deepGame(prng(1), lv), 'candy', lv); run(h, 1); ar.game = h; ar.key('KeyR'); assert.equal(lastSaid(), clean(h.q.text)); ar.key('Escape'); assert.equal(out[0], null, 'leaving in the middle keeps nothing'); }
  const h = withLevel(deepGame(prng(3), lv), 'candy', lv); let k = 0; while (!h.over && k++ < 900) { if (h.shown || h.calm > 0) h.update(h.shown ? 9 : 0.6); else if (h.phase === 'set') { put(h, reads(h.q.text)); h.key('Enter'); } else if (h.anim !== 'idle') h.update(0.35); else { const w = careful(h); h.swapTo(w.a, w.b); } } ar.game = h; ar.key('Escape'); assert.equal(out[1].right, 4, 'leaving at the score keeps it'); assert.ok(out[1].goal && out[1].pts > 3000); const p = {}; assert.equal(finish(p, 'candy', 3, 1, out[1]).opened, 2); assert.ok(h.help.length < 330 && h.tap);
});
test('candy: the maps and the pictures of the ideas; a visit lasts three to eight minutes', () => {
  for (const theme of ['', 'sky', 'dream']) { const f = fakeCanvas(); MAP.scene(f.ctx, 1, theme); } for (const level of [1, 2, 3, 4, 5, 6]) for (const t of [0.1, 1.4, 2.6, 3.3, 4.6]) { const f = fakeCanvas(); deepGame(prng(1), { level }).ideaPic(f.ctx, t); for (const x of f.said) assert.ok(x.px >= 15 && !/undefined|NaN/.test(x.s)); }
  for (const level of [1, 2, 3, 4, 5, 6]) { let sum = 0; for (let i = 0; i < 12; i++) { const g = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8 }); let sec = 0; const pass = (t) => { sec += t; g.update(t); }; while (!g.over) { if (g.shown || g.calm > 0) { pass(0.2); continue; } if (g.phase === 'set') { pass(g.q.text.split(' ').length * 0.5 + 7); put(g, answer(g)); g.key('Enter'); continue; } if (g.anim !== 'idle') { pass(0.1); continue; } pass(3); const m = careful(g); g.swapTo(m.a, m.b); } sum += sec; } const min = sum / 12 / 60; if (process.env.VISITS) console.log(`level ${level}: ${min.toFixed(1)} minutes`); assert.ok(min > 2.5 && min < 8, `${min} minutes`); }
});

// ---------------------------------------------------------------- levels 4-6 on the board
const playOn = (g, until, move = careful) => { let k = 0; while (!g.over && k++ < 2500 && !until(g)) { if (g.shown || g.calm > 0) g.update(g.shown ? 9 : 0.6); else if (g.phase === 'set') { put(g, answer(g)); g.key('Enter'); } else if (g.anim !== 'idle') g.update(0.35); else { const m = move(g); g.swapTo(m.a, m.b); } } return g; }, jarAt = (n) => (g) => g.phase === 'set' && g.step.kind === 'jar' && g.step.i === n && !g.shown && g.calm <= 0;
test('candy: a first mistake at levels 4-6 shows where to look and keeps the number; the reason comes when it is right', () => {
  for (const level of [4, 5, 6]) for (const n of [0, 1, 2, 3]) for (let i = 0; i < 6; i++) {
    const g = playOn(deepGame(prng(i * 9 + n), { level, grade: i % 2 ? 6 : 8 }), jarAt(n)), o = answer(g), k = o.want.findIndex(Boolean), bad = [...o.want]; bad[k] = o.want[k] - 1 || 12; put(g, { want: bad, never: o.never }); if (!S.check(g.q, bad, o.never)) continue; g.key('Enter'); assert.ok(!g.shown.ok); assert.ok(!new RegExp(`\\b(${NW})\\b`).test(g.shown.line.replace('ones', '')), g.shown.line); assert.ok(g.shown.line.includes(S.COLOURS[k])); goodLine(g.shown.line);
    frame(g); run(g, 7); assert.ok(!g.shown); assert.deepEqual(g.set, bad, 'what she set stays'); put(g, o); g.key('Enter'); assert.ok(g.shown.ok); assert.ok(g.shown.line.length > 'Now it is right! '.length); goodLine(g.shown.line, 140);
  }
});
test('candy: several right numbers: a bigger one fills a bigger jar and pays more; a jar that is not empty starts with its sweets', () => {
  let more = 0, own = 0; for (let i = 0; i < 40; i++) {
    const g = playOn(deepGame(prng(i), { level: 4, grade: i % 2 ? 6 : 8 }), jarAt(3)), low = answer(g), big = answer(g, 2), sum = (o) => o.want.reduce((a, b) => a + b, 0); if (sum(big) > sum(low)) { more += 1; put(g, big); g.key('Enter'); assert.ok(g.shown.ok, g.q.text); assert.equal(S.total(g.q), sum(big)); assert.equal(g.extra, sum(big) - sum(low)); }
    const h = playOn(deepGame(prng(i), { level: 4, grade: i % 2 ? 6 : 8 }), jarAt(2)); assert.equal(h.q.seen.kind, 'own'); assert.deepEqual(h.set, h.q.seen.set); own += 1; const was = [...h.set], o = answer(h); put(h, o); h.key('Enter'); run(h, 6); assert.deepEqual(h.got, o.want.map((v, k) => Math.min(v, was[k])));
  } assert.ok(more > 20 && own === 40, `${more}`);
});
test('candy: a child meets the rainbow: nearly every visit bursts one, most careful ones two; ice says what it is', () => {
  for (const level of [5, 6]) { let one = 0, two = 0; const lines = new Set(); for (let i = 0; i < 50; i++) { const g = playOn(deepGame(prng(i * 5 + 1), { level, grade: i % 2 ? 6 : 8 }), (q) => { if (q.tip) lines.add(q.tip.line); return false; }); one += g.bows > 0; two += g.bows > 1; } assert.ok(one >= 42, `level ${level}: ${one} of 50`); assert.ok(two >= 20, `level ${level}: ${two} of 50`); assert.ok([...lines].some((l) => /rainbow/i.test(l))); for (const l of lines) goodLine(l, 100); if (level === 5) assert.ok([...lines].some((l) => /ice/.test(l))); }
  const g = playOn(deepGame(prng(2), { level: 5 }), (q) => q.phase === 'fill' && q.anim === 'idle'), i = g.tray.ice.indexOf(1), moves = g.moves; assert.ok(i >= 0); g.click(...cell(i)); assert.equal(g.pick, -1); assert.ok(/ice/.test(g.tip.line)); assert.equal(g.moves, moves); frame(g); g.cur = i; g.key('Enter'); assert.equal(g.pick, -1);
});
test('candy: keys that come while the sweets fall wait their turn', () => {
  const g = playOn(deepGame(prng(6), { level: 5 }), (q) => q.phase === 'fill' && q.anim === 'idle'), m = careful(g); g.swapTo(m.a, m.b); assert.equal(g.anim, 'swap'); const left = g.moves; g.key('KeyX'); assert.equal(g.moves, left); let k = 0; while (g.phase === 'fill' && g.moves === left && k++ < 200) g.update(0.05); assert.ok(g.phase !== 'fill' || g.moves === left - 1);
});
test('candy: a child who has finished level 3 finds 4 to 6 in the old save; leaving the party keeps nothing before the end; helper', () => {
  const old = { mini: { lv: { candy: { top: 3, stars: [3, 2, 1], pts: [9000, 8000, 7000], seen: ['a1'], miss: [], visits: 5 } } } }, st = lvOf(old, 'candy', 6); assert.equal(st.stars.length >= 3, true); assert.deepEqual([...st.stars].slice(0, 3), [3, 2, 1]);
  for (const level of [4, 5, 6]) for (const theme of ['', 'sky', 'dream']) { const lv = { level, rows: S.LEVELS, st, theme, helper: true }, g = withLevel(playOn(deepGame(prng(level), { ...lv, grade: 8 }), jarAt(1)), 'candy', lv); assert.equal(g.done(), null); frame(g); playOn(g, () => false); g.update(3); frame(g); g.update(6); frame(g); const r = g.done(); assert.ok(r.goal && r.helper && !r.skill); assert.equal(r.level, level); }
  const two = playOn(deepGame(prng(1), { level: 6, grade: 6 }), jarAt(3)); assert.equal(two.done4.length, 3); two.moves = 0; assert.equal(two.done().goal, false);
});
test('candy: what a fresh tester found (23/12): two rainbow sweets keep out what the jar must not have, a sweet taken out is out, a press on a tip or on the words shakes and chooses nothing', () => {
  const two = [35, 36], never = [false, false, true, false, false, false], t = S.newTray(prng(4)); for (const i of two) { t.r[i] = 1; t.s[i] = ''; } t.s[0] = 'row'; const x = S.burstOf(t, 6, two, never); assert.equal(x.rain, 2); assert.equal(x.count[2], 0); assert.ok(x.hit.size > 30); assert.ok([...x.hit].every((i) => t.r[i] || t.b[i] !== 2)); assert.equal(S.burstOf(t, 6, two).hit.size, 49);
  let met = 0; for (let v = 0; v < 44; v++) { // the board says: burst what is between them, then swap them; who does so gets no crack
    const g = deepGame(prng(v + 70), { grade: v % 2 ? 8 : 6, level: 6 }); let n = 0; while (!g.over && n++ < 2000 && !(g.news === 'two' && g.phase === 'fill')) { if (g.phase === 'set' && !g.shown) { put(g, answer(g)); g.key('Enter'); } else if (g.phase === 'fill' && g.anim === 'idle') { const m = careful(g); g.got.splice(0, 6, ...g.q.want); g.swapTo(m.a, m.b); } g.update(0.3); }
    if (g.over || !g.q.never.some(Boolean)) continue; const top = g.tray.r.findIndex((b, i) => b && g.tray.r[i + 14] && !g.tray.r[i + 7]), m = S.swaps(g.tray, 6, g.q.never).find((q) => q.x.hit.has(top + 7) && !q.x.rain && !g.q.never.some((no, k) => no && q.x.count[k])); assert.ok(m, 'they can be brought together without a crack'); g.tray.r.fill(0); g.tray.ice.fill(0); g.tray.r[top] = g.tray.r[top + 7] = 1; g.swapTo(top, top + 7); for (let k = 0; k < 12; k++) g.update(0.1); assert.equal(g.jarCracks, 0); met += 1;
  }
  assert.ok(met > 3, String(met));
  const q = S.makeOrder('k4', prng(9)), no = zero().map(() => false); assert.equal(S.check(q, q.want, no), null, 'out is out'); assert.equal(S.check(q, q.want, q.never), null); assert.ok(S.check(q, q.seen.set, no));
  const g = deepGame(prng(12), { grade: 6, level: 5 }); run(g, 1); put(g, answer(g)); g.key('Enter'); while (g.phase !== 'fill') run(g, 0.5); assert.ok(g.tip); let left = g.moves; g.click(340, 655); assert.equal(g.tip, null); assert.equal(g.moves, left, 'the press closed the tip and shook nothing'); g.click(340, 655); assert.equal(g.moves, left - 1);
  run(g, 1); g.hear(); g.click(40, 40); assert.equal(g.peek, 0); assert.equal(g.pick, -1, 'the sweet behind the words is not chosen');
  const p = deepGame(prng(12), { grade: 6, level: 5 }); run(p, 1); p.q = S.makeOrder('p3', prng(1)); put(p, { want: p.q.want, never: no }); p.key('Enter'); assert.match(p.shown.line, /zero enough/);
});
test('candy on a phone (26/12): the board is 297 pixels wide there; every button of the jar is 40 pixels or more, nothing lies on anything else, a jar can be set with it', () => {
  const all = [AT_S.less(0), AT_S.more(0), AT_S.no(0), AT_S.lid, AT_S.hear]; for (let k = 0; k < 6; k++) all.push(AT_S.head(k));
  for (const [i, b] of all.entries()) { assert.ok(Math.min(b.w, b.h) * 0.53 >= 40 && b.x >= 0 && b.x + b.w <= 560 && b.y >= 0 && b.y + b.h <= 690, JSON.stringify(b)); for (const d of all.slice(i + 1)) assert.ok(b.x + b.w <= d.x || d.x + d.w <= b.x || b.y + b.h <= d.y || d.y + d.h <= b.y, JSON.stringify([b, d])); }
  const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
  for (let level = 2; level <= 6; level++) for (let seed = 1; seed < 6; seed++) {
    const g = deepGame(prng(seed * 7 + level), { level, grade: seed % 2 ? 6 : 8 }); run(g, 0.8); assert.equal(g.phase, 'set'); g.small = true; frame(g, 1);
    for (let k = 0; k < 6; k++) { g.click(...mid(AT_S.head(k))); assert.equal(g.sel, k); if (g.q.never[k]) { g.click(...mid(AT_S.no())); assert.ok(g.never[k]); continue; } const d = g.q.want[k] - g.set[k]; for (let i = 0; i < Math.abs(d); i++) g.click(...mid(d > 0 ? AT_S.more() : AT_S.less())); }
    assert.deepEqual(g.set, g.q.want); g.click(...mid(AT_S.lid)); assert.ok(g.shown.ok, g.shown.line); frame(g, 2);
  }
  // a big board, or a mouse, keeps the panel it had: the head of a column only chooses, + and - stand under each sweet
  const g = deepGame(prng(3), { level: 2, grade: 6 }); run(g, 0.8); g.sized(1.2); assert.equal(g.small, false); g.sized(0.53); assert.equal(g.small, false, 'a mouse'); g.click(...mid(AT.more(4))); assert.equal(g.set[4], 1); g.click(...mid(AT.head(2))); assert.equal(g.sel, 2); assert.equal(g.set[2], 0);
  assert.deepEqual([AT.less(1), AT.more(1), AT.no(1), AT.lid], [{ x: 97, y: 488, w: 44, h: 44 }, { x: 143, y: 488, w: 44, h: 44 }, { x: 97, y: 538, w: 90, h: 44 }, { x: 150, y: 594, w: 260, h: 56 }]);
});
