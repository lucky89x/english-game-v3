// Camels Can Read (core/camels.js, ui/camels.js): the rules of the road, the towns, the English, and whole plays. node --test tests/game_camels.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeTown, makeSign, walk, solve, runTown, fits, halfFits, obvious, points, why, blame, GRAM, LONGEST, onCard, jokeOf, sillyOf, plotsOf, startOf, opposite, nextTo, CAMELS, TOWNS, TOTAL, MARKS6, MARKS8, TWICE6, ONCE6, ONCE8, GOODS8, TYPES6, TYPES8, SILLY } from '../src/core/camels.js';
import { PRIZES, wonPrize } from '../src/core/landgames.js';
import { camelsGame, JOKE_KEYS } from '../src/ui/camels.js';

const seeded = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const COUNT = [1300, 80, 10];      // towns of each size and grade
const TOWNSET = [6, 8].flatMap((grade) => COUNT.flatMap((many, n) => Array.from({ length: many }, (_, i) => makeTown(n, grade, seeded(i * 977 + n * 31 + grade)))));
const all = (t) => Object.values(t.town);

test('the rules of the road: one meaning for each sentence', () => {
  const t = { cols: 3, rows: 3, marks: { '1,1': 'well' }, sand: null, camels: [{ gate: 'B1' }], signs: [] }, end = (signs, at, gate = 'B1', more = {}) => { const [k, d, x] = signs; return walk({ ...t, ...more, signs: [makeSign(k, d, x)] }, gate, { [at]: 0 }).end; };
  assert.equal(walk(t, 'B1', {}).end, 'T1', 'no sign: straight on');
  assert.equal(end(['now', 'left'], '1,2'), 'L2'); assert.equal(end(['now', 'right'], '1,0'), 'R0');
  // left and right are the camel's: walking right, left is up on the screen; walking left, left is down
  assert.equal(end(['now', 'left'], '1,1', 'L1'), 'T1'); assert.equal(end(['now', 'right'], '1,1', 'L1'), 'B1'); assert.equal(end(['now', 'left'], '1,1', 'R1'), 'B1');
  // a landmark: remembered, or obeyed at once when the sign stands there, and never obeyed when the camel does not pass it again
  assert.equal(end(['at', 'left', 'well'], '1,2'), 'L1'); assert.equal(end(['at', 'left', 'well'], '1,1'), 'L1'); assert.equal(end(['at', 'left', 'well'], '1,0'), 'T1');
  // the crossing of the sign is not counted
  assert.equal(end(['nth', 'right', 1], '1,2'), 'R1'); assert.equal(end(['nth', 'right', 2], '1,2'), 'R0'); assert.equal(end(['nth', 'right', 2], '1,1'), 'T1');
  assert.equal(end(['past', 'left', 'well'], '1,2'), 'L0'); assert.equal(end(['past', 'left', 'well'], '1,1'), 'L0');
  assert.equal(end(['now', 'left'], '1,2', 'B1', { sand: '0,2|1,2' }), 'sand');
  const two = { ...t, signs: [makeSign('at', 'left', 'well'), makeSign('now', 'right')] }; assert.equal(walk(two, 'B1', { '1,2': 0, '1,1': 1 }).end, 'R1', 'the last sign read is the one it remembers');
  const four = { ...t, signs: [0, 1, 2, 3].map(() => makeSign('now', 'right')) }; assert.equal(walk(four, 'B0', { '0,1': 0, '1,1': 1, '1,2': 2, '0,2': 3 }).end, 'B1', 'right, and right again');
  assert.equal(walk({ ...t, signs: four.signs }, 'L0', { '1,0': 0, '1,1': 1, '0,1': 2, '0,0': 3 }).end, 'L1', 'a sign at the first crossing turns it at once');
});

test('thousands of riders: exactly one building fits each sentence, and another fits half of it', () => {
  let riders = 0;
  for (const t of TOWNSET) {
    assert.equal(t.camels.length, CAMELS[t.n]); assert.equal(all(t).length, plotsOf(t).length, 'every plot has a building');
    for (const k of t.camels) {
      riders += 1; const good = all(t).filter((b) => fits(k.q, b, t)); assert.equal(good.length, 1, k.q.text); assert.equal(good[0].end, k.end);
      assert.ok(all(t).some((b) => halfFits(k.q, b, t) && b.end !== k.end), 'no trap: ' + k.q.text); assert.ok(!t.camels.some((o) => o.gate === k.end));
    }
    assert.equal(new Set(t.camels.map((k) => k.end)).size, t.camels.length);
    const blocks = Object.keys(t.marks).map((k) => { const [c, r] = k.split(',').map(Number), [sx, sy] = t.corners[k], b = [sx > 0 ? c : c - 1, sy > 0 ? r : r - 1]; assert.ok(b[0] >= 0 && b[1] >= 0 && b[0] < t.cols - 1 && b[1] < t.rows - 1); return b.join(); }); assert.equal(new Set(blocks).size, blocks.length, 'two landmarks in one block');
    assert.ok(t.camels.some((_, i) => obvious(t, i) !== t.camels[i].end), 'the nearest building with the right name must be wrong once in every town');
  }
  assert.ok(riders > 5000);
});

test('every town: its own answer works, no sign can be left out, 1 to 6 answers, and left for right is wrong', () => {
  for (const t of TOWNSET) {
    assert.ok(runTown(t, t.answer).every((r) => r.ok)); assert.equal(Object.keys(t.answer).length, t.signs.length); assert.ok(runTown(t, {}).every((r) => !r.ok), 'nobody gets home without signs');
    const s = solve(t); assert.ok(!s.fewer && s.sets.length >= 1 && s.sets.length <= 6); for (const x of s.sets) assert.ok(runTown(t, x).every((r) => r.ok));
    const flipped = t.camels.map((k) => walk(t, k.gate, t.answer, true).end); assert.ok(flipped.every((e, i) => e !== t.camels[i].end)); assert.ok(flipped.filter((e) => all(t).some((b) => b.end === e)).length >= t.camels.length * 0.6);
  }
});

test('the quick search agrees with trying every placement', () => {
  for (const t of [...TOWNSET.filter((x) => x.n === 0).slice(0, 40), ...TOWNSET.filter((x) => x.n === 1).slice(0, 12), ...TOWNSET.filter((x) => x.n === 2).slice(0, 1)]) {
    const cells = Array.from({ length: t.cols * t.rows }, (_, i) => `${i % t.cols},${Math.floor(i / t.cols)}`), found = new Set(); let fewer = false;
    const go = (i, at) => { if (i >= t.signs.length) { if (t.camels.every((k) => walk(t, k.gate, at).end === k.end)) { if (Object.keys(at).length < t.signs.length) fewer = true; else found.add(Object.entries(at).map(([k, v]) => k + t.signs[v].text).sort().join()); } return; } go(i + 1, at); for (const c of cells) if (at[c] === undefined) go(i + 1, { ...at, [c]: i }); };
    go(0, {}); assert.equal(fewer, false); assert.equal(found.size, t.sets);
  }
});

test('all kinds of sentence turn up, and towns differ', () => {
  for (const [grade, types] of [[6, TYPES6], [8, TYPES8]]) { const seen = new Set([...TOWNSET.filter((t) => t.grade === grade), ...(grade === 8 ? [[2, 'afew'], [2, 'alittle'], [2, 'toomany'], [2, 'toomuch']].map(([n, k]) => makeTown(n, 8, seeded(41), [k])) : [])].flatMap((t) => t.camels.map((k) => k.q.type))); for (const k of types.flat()) assert.ok(seen.has(k), `${grade}: ${k}`); }
  const kinds = new Set(TOWNSET.flatMap((t) => t.signs.map((s) => s.kind))); assert.deepEqual([...kinds].sort(), ['at', 'now', 'nth', 'past']);
  assert.ok(new Set(TOWNSET.map((t) => t.camels.map((k) => k.q.text).join())).size > TOWNSET.length * 0.75);
  assert.ok(TOWNSET.filter((t) => t.n === 0).every((t) => t.signs.length === 2 && t.camels.every((k) => k.gate[0] === 'B')), 'town 1: two signs, camels walk up the screen'); assert.ok(TOWNSET.filter((t) => t.n === 2).every((t) => t.sand));
});

const wellFormed = (s) => { assert.match(s, /^["A-Z]/, s); assert.match(s, /[.?!]$/, s); assert.ok(!/undefined|null|NaN|\[object|  | [.,?!]/.test(s), s); assert.ok(!/\ba [aeiou]/i.test(s), s); assert.ok(!/\ban [^aeiouh]/i.test(s), s); assert.ok(!/\b(\w+) \1\b/i.test(s), s); assert.equal((s.match(/"/g) || []).length % 2, 0, s); };
test('the English is well formed: riders, signs, reasons and jokes', () => {
  const rnd = seeded(5);
  for (const t of TOWNSET) {
    for (const k of t.camels) { wellFormed(k.q.text); assert.ok(k.q.text.length <= LONGEST && onCard(k.q.text), 'too long for two lines of a card: ' + k.q.text); assert.ok(!/undefined/.test(k.q.np)); } for (const s of t.signs) { wellFormed(s.text); assert.equal(s.parts.join(' '), s.text); }
    for (let z = 0; z < 2; z++) { const at = {}; t.signs.forEach((_, i) => { at[`${Math.floor(rnd() * t.cols)},${Math.floor(rnd() * t.rows)}`] = i; }); runTown(t, at).forEach((r, i) => { if (!r.ok) { const w = why(t, i, r); wellFormed(w); assert.ok(w.length <= 100, w); assert.ok(sillyOf(r), r.end); wellFormed(`Camel ${i + 1} ${sillyOf(r)}.`); } }); }
  }
  for (const s of [...ONCE6, ...TWICE6, ...ONCE8, 'stilt house', ...GOODS8.map((g) => g[0]), 'empty', 'sand', 'dizzy', 'out']) assert.ok(SILLY[s] && JOKE_KEYS.includes(s), 'a joke has words and a picture of its own: ' + s);
  // countable and uncountable words go with the right quantity words
  for (const t of TOWNSET) for (const k of t.camels) { const s = k.q.text, mass = /honey|tea\b|sticky rice/.test(s), count = /baskets|gongs|flutes|scarves/.test(s); if (mass && !/stall is empty/.test(s)) assert.ok(!/\b(many|few)\b/.test(s), s); if (count) assert.ok(!/\b(much|little)\b/.test(s), s); }
  for (const m of [...MARKS6, ...MARKS8]) assert.ok(![...ONCE6, ...TWICE6, ...ONCE8].includes(m), 'a thing at a crossing is never also a building: ' + m);
});
test('grades 8-9: in towns 2 and 3 one rider names no goods, and only countable or uncountable tells the stall', () => {
  for (const t of TOWNSET.filter((x) => x.grade === 8 && x.n > 0)) {
    const k = t.camels.find((o) => GRAM[o.q.type]); assert.ok(k, 'no riddle of many and much'); assert.ok(!GOODS8.some(([g]) => k.q.text.includes(g)), k.q.text);
    // the same words with "much" for "many" lead to another door, and so does reading only how full the stall is
    const [counted, amount] = GRAM[k.q.type], twin = Object.keys(GRAM).find((o) => GRAM[o][0] !== counted && GRAM[o][1] === amount), other = all(t).filter((b) => fits({ type: twin }, b, t)); assert.ok(other.length >= 1 && other.every((b) => b.plot !== k.q.home)); assert.ok(/\bmany\b|\bfew\b/.test(k.q.text) === counted && /\bmuch\b|\blittle\b/.test(k.q.text) === !counted, k.q.text);
  }
});
test('one play: no sentence comes twice, between comes in most plays of grade 6, and the riddles of grade 8 differ', () => {
  for (const grade of [6, 8]) {
    let between = 0, plays = 14; for (let p = 0; p < plays; p++) {
      const rnd = seeded(p * 71 + 9), past = { said: new Set(), types: [] }, texts = [], gram = []; let count = 0;
      for (let n = 0; n < (grade === 6 ? 2 : TOWNS); n++) { const t = makeTown(n, grade, rnd, [], past); past.said = t.said; for (const k of t.camels) { count += 1; past.types.push(k.q.type); texts.push(k.q.text); if (GRAM[k.q.type]) gram.push(k.q.type); } }
      assert.equal(new Set(texts).size, count); assert.equal(past.said.size, count, 'a pattern came twice'); if (past.types.includes('between')) between += 1; if (grade === 8) assert.equal(new Set(gram).size, 2);
    } if (grade === 6) assert.ok(between >= plays * 0.6, String(between));
  }
});
test('the reason names the sign, and what it says about left, right, first, second and forgetting is true', () => {
  const rnd = seeded(12), kinds = { side: 0, count: 0, forgot: 0, never: 0, none: 0, sent: 0 }, flip = (d) => (d === 'left' ? 'right' : 'left');
  for (const t of TOWNSET.slice(-1390).filter((x) => x.n > 0 || rnd() < 0.2)) for (let z = 0; z < 4; z++) {
    const at = scatter(t, rnd); runTown(t, at).forEach((r, i) => {
      if (r.ok) return; const home = t.camels[i].end, gate = t.camels[i].gate, m = blame(t, i, r); if (!m) { assert.ok(r.steps.every((x) => x.read === null)); return; } assert.ok(r.steps.some((x) => x.id === m.id), 'the sign was read'); assert.ok(m.text.length <= 96 && /^[A-Z].*\.$/.test(m.text), m.text); assert.ok(m.text.includes(`amel ${i + 1}`));
      const s = t.signs[m.id], again = (sign) => walk({ ...t, signs: t.signs.map((o, j) => (j === m.id ? sign : o)) }, gate, at).end;
      if (/It needed to turn/.test(m.text)) { kinds.side += 1; assert.equal(again(makeSign(s.kind, flip(s.dir), s.kind === 'nth' ? s.n : s.mark)), home); assert.ok(m.text.includes(`own ${s.dir}`) && m.text.endsWith(`turn ${flip(s.dir)}.`) && m.text.includes(`sign ${m.id + 1}`)); assert.equal(r.steps[m.step].act, s.dir); }
      else if (/It needed the (first|second)/.test(m.text)) { kinds.count += 1; assert.equal(again(makeSign('nth', s.dir, 3 - s.n)), home); }
      else if (/forgot/.test(m.text)) { kinds.forgot += 1; const less = { ...at }; delete less[`${r.steps[m.step].c},${r.steps[m.step].r}`]; assert.equal(walk(t, gate, less).end, home); }
      else if (/never came|There was no/.test(m.text)) { kinds.never += 1; assert.ok(r.steps.every((x) => !(x.act && x.id === m.id))); } else { kinds.sent += 1; assert.match(m.text, /^Sign \d sent camel \d /); assert.match(m.text, /The rider wanted (the|an?) |Read its rider's words again|out of the town/, 'it says what the rider wanted: ' + m.text); }
    });
  }
  for (const k of ['side', 'count', 'forgot', 'never', 'sent']) assert.ok(kinds[k] > 5, k + ' ' + kinds[k]);
});
test('opposite and next to are never the same thing', () => { for (const t of TOWNSET.slice(0, 50)) for (const p of plotsOf(t)) for (const q of plotsOf(t)) assert.ok(!(opposite(p, q) && nextTo(p, q))); });
test('a kind of sentence that was missed comes back in the next town', () => { for (const [grade, type] of [[6, 'opposite'], [6, 'next'], [6, 'more'], [8, 'few'], [8, 'lot'], [8, 'opposite'], [8, 'toomuch']]) for (let i = 0; i < 12; i++) { const t = makeTown(1, grade, seeded(i + 900), [type]); assert.ok(t.camels.some((k) => k.q.type === type), type); } });

// ---------------------------------------------------------------- players who do not read
const shuffled = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const scatter = (t, rnd) => { const cells = shuffled(Array.from({ length: t.cols * t.rows }, (_, i) => `${i % t.cols},${Math.floor(i / t.cols)}`), rnd); return Object.fromEntries(t.signs.map((_, i) => [cells[i], i])); };
function play(rnd, grade, plan) {
  let sum = 0; for (let n = 0; n < TOWNS; n++) { const pool = TOWNSET.filter((t) => t.grade === grade && t.n === n), t = pool[Math.floor(rnd() * pool.length)]; let best = 0, last = null; for (let go = 1; go <= 2; go++) { last = runTown(t, plan(t, rnd, last)); best = Math.max(best, points(n, go, last.filter((r) => r.ok).length, best)); if (best === CAMELS[n]) break; } sum += best; } return sum;
}
test('signs put down at random win the prize in under 1% of 1,000 plays', () => { for (const grade of [6, 8]) { const rnd = seeded(77 + grade); let won = 0; for (let i = 0; i < 1000; i++) if (wonPrize('camels', play(rnd, grade, scatter))) won += 1; assert.ok(won < 10, `${grade}: ${won}`); } });
test('a perfect planner who takes the most obvious building, or does not read the riders at all, does not win either', () => {
  // plans for the doors it believes in, when they can be reached at all; the second go takes another building with the same name for the riders who were wrong
  const known = new Map(), way = (t, goals) => { const id = TOWNSET.indexOf(t) + ':' + goals; if (!known.has(id)) known.set(id, new Set(goals).size === goals.length ? solve(t, 1, goals) : null); return known.get(id); };
  const planner = (believe) => (t, rnd, last) => { const goals = t.camels.map((k, i) => believe(t, i, rnd, last)), s = way(t, goals); return s && s.sets.length ? s.sets[0] : scatter(t, rnd); };
  const nearest = planner((t, i, rnd, last) => { if (!last || last[i].ok) return last ? t.camels[i].end : obvious(t, i); const o = all(t).filter((b) => (fits(t.camels[i].q, b, t) || halfFits(t.camels[i].q, b, t)) && b.end !== last[i].end); return o.length ? o[Math.floor(rnd() * o.length)].end : obvious(t, i); }), anyDoor = planner((t, i, rnd) => all(t)[Math.floor(rnd() * all(t).length)].end);
  for (const grade of [6, 8]) for (const [name, bot] of [['nearest', nearest], ['any door', anyDoor]]) { const rnd = seeded(grade + 3); let won = 0; const plays = bot === nearest ? 1200 : 200; for (let i = 0; i < plays; i++) if (wonPrize('camels', play(rnd, grade, bot))) won += 1; assert.ok(won < plays / 100, `${grade} ${name}: ${won} of ${plays}`); }
});
test('reading everything wins, and so does one right camel in the first town and then mending every town', () => { assert.equal(play(seeded(1), 6, (t) => t.answer), TOTAL); assert.equal(points(0, 2, 2, 1) + points(1, 2, 3) + points(2, 2, 4), PRIZES.camels.score); assert.equal(points(0, 2, 2, 0), 1); assert.equal(points(1, 1, 2), 2); assert.equal(points(1, 2, 3), 2); assert.equal(PRIZES.camels.of, TOTAL); assert.equal(CAMELS.reduce((a, b) => a + b, 0), TOTAL); });

// ---------------------------------------------------------------- the real game object
const stepTo = (g, ok, dt = 1 / 60, max = 240) => { let s = 0; while (!ok()) { g.update(dt); s += dt; assert.ok(s < max, 'stuck in ' + g.state); } return s; };
const byKeys = (g, at) => { for (const [k, i] of Object.entries(at)) { const [c, r] = k.split(',').map(Number); g.key('Digit' + (i + 1)); while (g.cur[0] < c) g.key('ArrowRight'); while (g.cur[0] > c) g.key('ArrowLeft'); while (g.cur[1] < r) g.key('ArrowDown'); while (g.cur[1] > r) g.key('ArrowUp'); g.key('Space'); g.update(0.4); } };
test('a full play with keys only reaches full marks, for both grades, at 60 and at 4 frames a second', () => {
  for (const grade of [6, 8]) for (const dt of [1 / 60, 0.25]) {
    const g = camelsGame(seeded(grade * 3), grade); g.update(0); assert.equal(g.done(), null);
    for (let n = 0; n < TOWNS; n++) { stepTo(g, () => g.state === 'plan', dt); assert.equal(g.n, n); byKeys(g, g.town.answer); assert.deepEqual(g.at, g.town.answer); g.key('KeyQ'); g.hear(); g.key('Enter'); assert.equal(g.state, 'walk'); g.key('Digit1'); assert.deepEqual(g.at, g.town.answer, 'signs cannot be changed while camels walk'); stepTo(g, () => g.state === 'result', dt); g.key('Enter'); assert.equal(g.state, 'result', 'a press that came too early'); stepTo(g, () => g.wait > 1.1, dt); g.key('Enter'); }
    assert.deepEqual(g.home, [2, 3, 4]); assert.ok(g.over); assert.equal(g.done(), null); stepTo(g, () => g.done(), dt, 5); const r = g.done(); assert.equal(r.id, 'camels'); assert.equal(r.score, 9); assert.equal(r.asked, 9); assert.ok(r.right === 9 && /9 of 9/.test(r.text));
  }
});
// a pointer: press, move, release, and the click that the browser always sends after them
const tapAt = (g, x, y) => { g.down(x, y); g.up(x, y); g.click(x, y); };
const spots = (t) => ({ xs: t.cols === 4 ? [88, 216, 344, 472] : [120, 280, 440], ys: t.rows === 2 ? [206, 288] : [182, 239, 296] }), slot = (t, i) => (t.signs.length === 2 ? [60 + i * 214, 410] : [60 + (i % 2) * 214, 396 + Math.floor(i / 2) * 33]);
test('a full play with a pointer only: by dragging and by tapping', () => {
  for (const drag of [true, false]) {
    const g = camelsGame(seeded(drag ? 21 : 22), 6);
    for (let n = 0; n < TOWNS; n++) {
      stepTo(g, () => g.state === 'plan'); const t = g.town, { xs, ys } = spots(t);
      for (const [k, i] of Object.entries(t.answer)) { const [c, r] = k.split(',').map(Number), [sx, sy] = slot(t, i); if (drag) { g.down(sx, sy); g.drag((sx + xs[c]) / 2, (sy + ys[r]) / 2); g.drag(xs[c] + 6, ys[r] - 5); g.up(xs[c] + 6, ys[r] - 5); g.click(xs[c] + 6, ys[r] - 5); } else { tapAt(g, sx, sy); tapAt(g, xs[c], ys[r]); } g.update(0.4); }
      assert.deepEqual(g.at, t.answer); tapAt(g, 100, 20); tapAt(g, 496, 410); assert.equal(g.state, 'walk'); stepTo(g, () => g.state === 'result'); stepTo(g, () => g.wait > 0.9); tapAt(g, 470, 412);
    }
    assert.ok(g.over); stepTo(g, () => g.done(), 1 / 60, 5); assert.equal(g.done().score, 9);
  }
});
test('one press never acts twice, and a sign can be taken back', () => {
  const g = camelsGame(seeded(4), 6); stepTo(g, () => g.state === 'plan'); const { xs, ys } = spots(g.town);
  tapAt(g, ...slot(g.town, 0)); tapAt(g, xs[1], ys[0]); tapAt(g, xs[1], ys[0]); assert.deepEqual(g.at, { '1,0': 0 }, 'a double click puts the sign down and leaves it there'); g.update(0.4); tapAt(g, xs[1], ys[0]); assert.deepEqual(g.at, {}, 'a later tap takes it back'); g.update(0.4);
  g.key('Digit1'); g.key('Space'); g.key('Space'); assert.equal(Object.keys(g.at).length, 1); g.update(0.4);
  // the same sign again: it moves, it is never in two places
  g.key('Digit1'); g.key(g.cur[1] ? 'ArrowUp' : 'ArrowDown'); g.key('Space'); assert.equal(Object.values(g.at).filter((v) => v === 0).length, 1); g.update(0.4);
  // drag it off the streets: back in the tray
  const [c, r] = Object.keys(g.at)[0].split(',').map(Number); g.down(xs[c], ys[r]); g.drag(40, 350); g.up(300, 366); g.click(300, 366); assert.deepEqual(g.at, {}); g.update(0.6);
  // the gate asks once when signs are left, and a double press does not open it
  g.key('Enter'); g.key('Enter'); assert.equal(g.state, 'plan'); g.update(0.25); g.update(0.25); g.key('Enter'); assert.equal(g.state, 'walk'); stepTo(g, () => g.state === 'result'); assert.equal(g.got, 0); g.key('Enter'); g.key('Enter'); assert.equal(g.state, 'result');
  // Space hurries the camels, so it never closes the page with the reason, and Enter closes it only after the reading time
  for (let i = 0; i < 9; i++) { g.update(0.25); g.key('Space'); g.key('Enter'); assert.equal(g.state, 'result'); } stepTo(g, () => g.wait > 2.7); g.key('Space'); assert.equal(g.state, 'result'); g.key('Enter'); g.key('Enter'); assert.equal(g.state, 'plan'); assert.equal(g.go, 2); g.update(0.4); byKeys(g, g.town.answer); g.key('Enter'); stepTo(g, () => g.state === 'result'); assert.equal(g.best[0], 1, 'nobody was right on the first go: all but one on the second');
});
test('a child who gives up every time still comes to the end, and the board closes', () => {
  for (const dt of [1 / 60, 0.25]) { const g = camelsGame(seeded(9), 8, true); for (let n = 0; n < TOWNS; n++) { stepTo(g, () => g.state === 'plan', dt); stepTo(g, () => g.wait > 0.5, dt); g.key('Enter'); assert.ok(g.warn > 0, 'it asks first'); stepTo(g, () => g.warn < 5.6, dt); g.key('Enter'); stepTo(g, () => g.state === 'result', dt); stepTo(g, () => g.wait > 2.7, dt); g.key('KeyN'); assert.equal(g.state, 'show'); assert.ok(g.runs.every((r) => r.ok)); if (n) stepTo(g, () => g.walkers.every((w) => w.done), dt); else stepTo(g, () => g.wait > 2.1, dt); assert.equal(g.state, 'show', 'it stays until the child goes on'); assert.equal(g.best[n], 0); g.key('Enter'); } stepTo(g, () => g.done(), dt, 5); assert.equal(g.done().score, 0); }
});
test('the second go: camels with the same way walk together and first, the chosen speed stays', () => {
  const g = camelsGame(seeded(31), 6), to = (state) => stepTo(g, () => g.state === state), start = () => { g.at = { ...g.town.answer }; }, leave = () => { stepTo(g, () => g.wait > 2.7); g.key('Enter'); }; to('plan'); start(); stepTo(g, () => g.wait > 0.5); g.key('Enter'); stepTo(g, () => g.wait > 0.6); g.key('Space'); assert.equal(g.fast, true); to('result'); leave(); to('plan'); assert.equal(g.fast, true, 'the speed is remembered');
  let changed = null, bad = null; for (const k of Object.keys(g.town.answer)) { const at = { ...g.town.answer }; delete at[k]; const runs = runTown(g.town, at), miss = runs.filter((r) => !r.ok).length; if (miss && miss < 3) { bad = at; changed = runs.map((r) => !r.ok); } } assert.ok(bad); g.at = bad; stepTo(g, () => g.wait > 0.5); g.key('Enter'); if (g.state === 'plan') { stepTo(g, () => g.warn < 5.6); g.key('Enter'); } assert.deepEqual(g.groups, [[0], [1], [2]]); to('result'); assert.equal(g.home[1], changed.filter((x) => !x).length); leave(); to('plan'); start(); stepTo(g, () => g.wait > 0.5); g.key('Enter'); assert.equal(g.groups.flat().length, 3); assert.ok(g.groups[0].every((i) => g.walkers[i].quick && !changed[i])); assert.ok(g.groups.slice(1).every((o) => o.length === 1)); to('result'); assert.ok(g.runs.every((r) => r.ok)); assert.equal(g.best[1], 2, 'the second go gives all but one'); assert.equal(g.home[1], 3);
});
test('every page can be drawn, and the names on the board are never in small letters', () => {
  let small = 99, font = '10px'; const c = new Proxy({}, { get: (o, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 6.4 }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k in o ? o[k] : k === 'fillText' ? (s) => { if (/^[a-z][a-z' ]{3,}$|^SAND$/.test(s)) small = Math.min(small, +/([\d.]+)px/.exec(font)[1]); } : () => {}), set: (o, k, v) => { if (k === 'font') font = v; o[k] = v; return true; } });
  for (const grade of [6, 8]) { const g = camelsGame(seeded(grade), grade), rnd = seeded(3); for (let k = 0; k < 3000 && !g.done(); k++) { g.update(0.25); if (k % 16 === 0) g.draw(c, 560, 448, k * 0.25); if (g.state === 'plan' && g.wait > 0.6) { g.at = scatter(g.town, rnd); g.cur = [1, 1]; g.draw(c, 560, 448, k * 0.1); g.key('Enter'); } else if (g.state === 'result' && g.wait > 2.7) g.key(g.go === 1 ? 'Enter' : rnd() < 0.5 ? 'KeyN' : 'Enter'); else if (g.state === 'show' && g.walkers.every((w) => w.done)) g.key('Enter'); } assert.ok(g.done()); }
  assert.ok(small >= 11.5, String(small));
});
test('in the largest town the name of a side building never covers the words of the sign beside it', () => {
  // a canvas that only remembers where each word was written
  let m = [1, 0, 0], font = 11.6, seen = []; const stack = [], rest = () => ({ addColorStop() {} });
  const c = new Proxy({}, { get: (o, k) => (k === 'save' ? () => { stack.push(m); } : k === 'restore' ? () => { m = stack.pop(); } : k === 'translate' ? (x, y) => { m = [m[0], m[1] + x * m[0], m[2] + y * m[0]]; } : k === 'scale' ? (x) => { m = [m[0] * Math.abs(x), m[1], m[2]]; } : k === 'measureText' ? (s) => ({ width: String(s).length * font * 0.53 }) : k === 'createLinearGradient' ? rest : k === 'fillText' ? (s, x, y) => { seen.push([String(s), m[1] + x * m[0], m[2] + y * m[0]]); } : k in o ? o[k] : () => {}), set: (o, k, v) => { if (k === 'font') font = +/([\d.]+)px/.exec(v)[1]; o[k] = v; return true; } });
  let tried = 0; for (let s = 0; s < 4; s++) {
    const g = camelsGame(seeded(s * 7 + 2), 8); g.update(0); g.n = 1; g.state = 'show'; g.wait = 9; g.key('Enter'); assert.equal(g.n, 2); stepTo(g, () => g.state === 'plan'); const t = g.town, i = t.signs.findIndex((x) => x.plank.length > 1);
    for (const b of all(t).filter((x) => x.plot[0] !== 'T')) { const side = b.plot[0] === 'L', r = +b.plot[1]; g.at = { [`${side ? 0 : t.cols - 1},${r}`]: i }; g.cur = [1, 1]; seen = []; g.draw(c, 560, 448, 1); const words = t.signs[i].plank.map((l) => seen.find((q) => q[0] === l)), first = (b.good || b.kind).split(' ')[0], y = [182, 239, 296][r] + 28, name = seen.filter((q) => q[0].startsWith(first) && Math.abs(q[2] - y) < 28 && (side ? q[1] < 80 : q[1] > 480)).sort((p, q) => p[2] - q[2])[0]; assert.ok(words.every(Boolean) && name, b.plot + ' ' + first); tried += 1; assert.ok(Math.max(...words.map((q) => q[2])) + 4.2 <= name[2] - 7.2, `${b.plot} ${first}: ${words[1][2]} ${name[2]}`); }
  } assert.ok(tried > 12);
});
test('the last page: points are called points, and only a play that can win the prize speaks of it', () => {
  for (const guest of [false, true]) for (const [best, home] of [[[2, 3, 2], [2, 3, 4]], [[1, 1, 2], [2, 3, 2]], [[0, 1, 0], [0, 1, 0]], [[0, 0, 0], [0, 0, 0]]]) {
    const g = camelsGame(seeded(3), 7, guest), said = [], c = new Proxy({}, { get: (o, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 7 }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'fillText' ? (s) => { said.push(String(s)); } : k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } }), sum = best.reduce((a, b) => a + b, 0);
    g.update(0); g.n = 2; g.best = best; g.home = home; g.state = 'show'; g.wait = 9; g.key('Enter'); assert.ok(g.over); g.draw(c, 560, 448, 1); stepTo(g, () => g.done(), 0.25, 5); const text = said.join(' | '), r = g.done(); assert.ok(text.includes(`${sum} / 9`)); assert.equal(/\bprize\b/.test(text), !guest && sum > 3, text); assert.equal(/yours/.test(text), !guest && wonPrize('camels', sum)); assert.equal(r.score, sum); assert.ok(r.text.includes(`${sum} of 9 points`) && !/rider/.test(r.text), r.text);
  }
});
test('the help names the keys, says where the prize is, and no code hides behind a comment', () => {
  const g = camelsGame(seeded(1), 6), guest = camelsGame(seeded(1), 6, true); for (const k of ['1–4', 'Space', 'Enter', 'Q', 'R']) assert.ok(g.help.includes(k), k); assert.ok(g.help.includes('7/9')); assert.ok(guest.help.includes('Trò khách')); stepTo(g, () => g.state === 'plan'); g.at = { ...g.town.answer }; stepTo(g, () => g.wait > 0.5); g.key('Enter'); stepTo(g, () => g.state === 'result'); stepTo(g, () => g.wait > 1.1); g.key('Enter'); stepTo(g, () => g.state === 'plan'); assert.ok(/KHÔNG tính/.test(g.help) && /sau cùng/.test(g.help) && g.help.includes('Enter'), 'from town 2 the help tells how turnings are counted'); assert.ok(g.aspect > 1 && g.directTouch && g.learn === 'reading');
  for (const f of ['../src/core/camels.js', '../src/ui/camels.js']) for (const l of readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\r/g, '').split('\n')) { const m = /[;,{}()] *\/\/ (.*)$/.exec(l); if (m) assert.ok(!/[;{}] *$/.test(m[1]), l.slice(0, 120)); }
});
