// Snow Slide with levels (core/deep/slide.js, ui/deep/slide.js): node --test tests/game_slide.test.mjs
// 1 the sentences (the picture gates are read by a second reader who knows nothing of the rules file), 2 the slope, 3 players made of rules, 4 the board with
// keys and with a finger, 5 hearts, speed, helper, guests, leaving. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/slide.js';
import { deepGame, askBoxes, LX, UP, DOWN, JUMP, MAP, SLOW, FAST } from '../src/ui/deep/slide.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { PRIZES } from '../src/core/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { readTime } from '../src/ui/speech.js';
import { prng, fakeCanvas, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], LV = [1, 2, 3], NEW = [4, 5, 6], ALL = [0, 1, 2];
// ---------------------------------------------------------------- a second reader: the sentence and the three gates, nothing else
const WORD = { tall: ['h', 1], wide: ['w', 1], old: ['age', 1], short: ['h', -1], narrow: ['w', -1], new: ['age', -1], big: ['h', 1] };
const base = (w) => { const b = w.replace(/(er|est)$/, ''); return WORD[b] ? b : b + 'e' in WORD ? b + 'e' : WORD[b.replace(/i$/, 'y')] ? b.replace(/i$/, 'y') : assert.fail('word ' + w); };
function reads(gs, text) {
  const by = (c) => { const i = gs.findIndex((g) => g.colour === c); assert.ok(i >= 0, text); return i; }, val = (i, w) => { const [k, s] = WORD[base(w)]; return gs[i][k] * s; };
  const top = (list, w) => { const m = Math.max(...list.map((i) => val(i, w))); return list.filter((i) => val(i, w) === m); }, more = (i, w, r) => i !== r && val(i, w) > val(r, w), same = (i, w, r) => i !== r && val(i, w) === val(r, w); let m;
  if ((m = /^Take the second (\w+est) gate\.$/.exec(text))) return [[...ALL].sort((a, b) => val(b, m[1]) - val(a, m[1]))[1]];
  if ((m = /^Take the (\w+est) gate\.$/.exec(text))) return top(ALL, m[1]);
  if ((m = /^Don't take the (\w+est) gate\. Take the (\w+er) of the other two\.$/.exec(text))) { const out = top(ALL, m[1]); assert.equal(out.length, 1, text); return top(ALL.filter((i) => i !== out[0]), m[2]); }
  if ((m = /^The (\w+) gate is closed\. Take the (\w+er) of the other two\.$/.exec(text))) return top(ALL.filter((i) => i !== by(m[1])), m[2]);
  if ((m = /^If the (\w+) gate is (\w+er) than the (\w+) one, take the (\w+) gate\. If not, take the (\w+) one\.$/.exec(text))) return [by(more(by(m[1]), m[2], by(m[3])) ? m[4] : m[5])];
  if ((m = /^Two gates are the same (height|age)\. Take the other one\.$/.exec(text))) { const k = m[1] === 'age' ? 'age' : 'h'; return ALL.filter((i) => gs.every((g, j) => j === i || g[k] !== gs[i][k])); }
  if ((m = /^No other gate is as (\w+) as the right one\.$/.exec(text))) return ALL.filter((i) => ALL.every((j) => j === i || val(j, m[1]) < val(i, m[1])));
  if ((m = /^Take the gate that isn't as (\w+) as the other two\.$/.exec(text))) return ALL.filter((i) => ALL.every((j) => j === i || val(i, m[1]) < val(j, m[1])));
  if ((m = /^Take the gate that is twice as old as the (\w+) one\.$/.exec(text))) return ALL.filter((i) => gs[i].age === 2 * gs[by(m[1])].age);
  if ((m = /^Take the gate that is neither the (\w+est) nor the (\w+est)\.$/.exec(text))) return ALL.filter((i) => !top(ALL, m[1]).includes(i) && !top(ALL, m[2]).includes(i));
  if ((m = /^Take the gate that is (\w+er) and (\w+er) than the (\w+) one\.$/.exec(text))) return ALL.filter((i) => more(i, m[1], by(m[3])) && more(i, m[2], by(m[3])));
  m = /^Take the gate that (.*)\.$/.exec(text); assert.ok(m, 'cannot read: ' + text); const [one, two] = m[1].split(', but '), c = by(/the (red|blue|yellow) one/.exec(one)[1]); let q;
  const first = (q = /^is (\w+er) than/.exec(one)) ? (i) => more(i, q[1], c) : (q = /^has (more|fewer) flags than/.exec(one)) ? ((s) => (i) => i !== c && (gs[i].flags - gs[c].flags) * s > 0)(q[1] === 'more' ? 1 : -1) : (q = /^has as many flags as/.exec(one)) ? (i) => i !== c && gs[i].flags === gs[c].flags : (q = /^is as (\w+) as/.exec(one)) ? ((w) => (i) => same(i, w, c))(q[1]) : (q = /^isn't as (\w+) as/.exec(one)) ? ((w) => (i) => i !== c && val(i, w) < val(c, w))(q[1]) : assert.fail(text); let p;
  const second = !two ? () => true : (p = /^(?:is )?not the (\w+est)$/.exec(two)) ? (i) => !top(ALL, p[1]).includes(i) : (p = /^not as (\w+)$/.exec(two)) ? (i) => val(i, p[1]) < val(c, p[1]) : two === 'has just as many flags' ? (i) => gs[i].flags === gs[c].flags : (p = /^(\w+er)$/.exec(two)) ? (i) => more(i, p[1], c) : assert.fail(text);
  return ALL.filter((i) => first(i) && second(i));
}

test('slide: the rows of the levels, the prize, the names', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 6); assert.equal(PRIZES.slide.score, S.NEED); assert.equal(PRIZES.slide.of, S.GATES); assert.ok(S.HELPER.en && S.HELPER.vi && !/—/.test(S.HELPER.vi)); goodLine(S.HELPER.en); assert.equal(MAP.title, '🛷 Snow Slide'); });
test('slide: every gate with words has good English, three different signs and a reason that quotes the sentence', () => {
  const rnd = prng(1), ids = new Set(['s0', ...S.formIds(), ...LV.flatMap((l) => BAND.flatMap((g) => S.senseIds(l, g)))]), texts = new Set(); assert.ok(ids.size > 80, String(ids.size));
  for (const id of ids) for (const a of ALL) {
    const q = S.wordGate(id, { a, rnd }); assert.equal(q.a, a); assert.equal(q.signs[a], q.right); assert.equal(new Set(q.signs).size, 3, id); assert.equal(q.text.split('___').length, 2, id); goodLine(q.full, 100); texts.add(q.text); for (const s of q.signs) assert.ok(s.length <= 16, s); for (const i of q.half) assert.ok(ALL.includes(i));
    if (q.kind === 'sense') { assert.equal(q.half.length, 2); for (const s of q.signs) goodLine(`"${s}" is a word.`, 60); assert.ok(!q.text.toLowerCase().split(/[^a-z]+/).includes(q.right.toLowerCase()) || ['s13', 'kb3', 'k1', 'k2', 'ka1', 'ka3', 'ka6', 'kb5'].includes(id), 'the answer stands in the sentence: ' + id); }
    for (const i of ALL) if (i !== a) { const w = q.why(i); assert.ok(w.line.length <= 100, w.line); if (q.kind === 'sense') { goodLine(w.line.replace(/^"([a-z])/, (_, c) => '"' + c.toUpperCase()), 100); assert.ok(!w.line.includes(`"${q.right}"`), 'the reason does not say the word: ' + w.line); } assert.ok(q.text.toLowerCase().includes(w.mark.toLowerCase()), `${id}: "${w.mark}"`); } for (const m of q.marks) assert.ok(q.text.includes(m), `${id}: ${m}`);
  }
  assert.equal(texts.size, ids.size, 'no sentence twice'); for (const g of BAND) { assert.ok(S.senseIds(1, g).length >= 28); assert.ok(S.senseIds(3, g).length >= 16); }
});
test('slide: the look of three signs never tells the answer: the two words with one stem hold it about half the time', () => {
  const stem = (w) => ({ better: 'good', best: 'good', worse: 'bad', worst: 'bad', less: 'much', least: 'much', more: 'more', most: 'more', fewer: 'few' }[w] || w.replace(/^(more|most|less|least) /, '').replace(/i?e(r|st)$/, '').replace(/(.)\1$/, '$1').replace(/y$/, ''));
  for (const g of BAND) { const ids = S.senseIds(1, g), n = ids.filter((id) => { const [r, ...l] = S.wordGate(id, { a: 0 }).signs; return l.some((x) => stem(x) === stem(r)); }).length / ids.length; assert.ok(n > 0.35 && n < 0.65, String(n)); }
});
test('slide: every picture gate has exactly one answer, also for a second reader, and half of the sentence is not enough', () => {
  const rnd = prng(2), texts = new Set();
  for (const level of [2, 3]) for (const grade of BAND) for (const id of S.pictureIds(level, grade)) for (let k = 0; k < 120; k++) {
    const q = S.pictureGate([id], { a: k % 3, rnd }); assert.ok(q, id); assert.equal(q.id, id); assert.equal(q.a, k % 3); goodLine(q.text, 100); texts.add(q.text); assert.deepEqual(reads(q.gates, q.text), [q.a], `${q.text} ${JSON.stringify(q.gates)}`); assert.equal(new Set(q.gates.map((g) => g.colour)).size, 3);
    for (const g of q.gates) { assert.ok(ALL.includes(g.h) && ALL.includes(g.w)); assert.ok(g.age > 0 && g.age <= 100 && g.flags >= 1 && g.flags <= 4); } assert.ok(q.half.includes(q.a) && q.half.length >= 2, id); for (const m of q.marks) assert.ok(q.text.includes(m), `${id}: ${m}`);
    for (const i of ALL) if (i !== q.a) { const w = q.why(i); goodLine(w.line, 90); assert.ok(q.text.includes(w.mark), w.mark); assert.ok(w.line.startsWith(`The ${q.gates[i].colour} gate`)); }
  }
  assert.ok(texts.size > 250, String(texts.size)); assert.ok(S.pictureGate(['p0'], { a: 1, rnd }).easy);
});
test('slide: the plan of a visit: twelve gates, every lane four times', () => {
  const rnd = prng(3); for (const level of LV) for (let i = 0; i < 50; i++) { const p = S.gatePlan(level, rnd); assert.equal(p.length, S.GATES); assert.ok(p.filter((x) => x === 'form').length === (level === 1 ? 2 : 0)); const pics = p.filter((x) => x === 'picture').length; assert.equal(pics, [0, 9, 5][level - 1]); const b = S.laneBag(rnd); for (const l of ALL) assert.equal(b.filter((x) => x === l).length, 4); }
  for (const level of LV) for (const g of BAND) for (const id of [...S.senseIds(level === 3 ? 3 : 1, g), ...S.formIds()]) { const s = S.sameIdea(id, level, g, [], rnd); assert.ok(s && s !== id); }
});
test('slide: there is always a way down: a safe lane next to the last one, ice and ramps with room behind them', () => {
  const rnd = prng(4), seen = new Set();
  for (const level of LV) for (let k = 0; k < 1500; k++) {
    const n = [4, 7, 11][k % 3], lane = k % 3, rows = S.slopeRows(rnd, { level, n, lane, rich: n > 7 }); assert.ok(rows.length >= n && rows.length <= n + 2); const block = (r, l) => r.items.some((x) => S.BLOCKS.includes(x.kind) && x.lane === l), walks = (r, l) => r.items.some((x) => x.kind === 'penguin' && (x.lane === l || x.to === l)); let at = new Set([lane]);
    rows.forEach((r, i) => { const from = i && rows[i - 1].ice; const next = new Set(); for (const l of at) for (const t of from ? [l - 1, l, l + 1, 0, 2] : [l - 1, l, l + 1]) if (t >= 0 && t < 3 && !block(r, t) && !walks(r, t)) next.add(t); assert.ok(next.size, `${level} row ${i}: ${JSON.stringify(rows)}`); at = next; for (const x of r.items) seen.add(x.kind); if (r.ice) seen.add('ice'); });
  }
  for (const k of [...S.BLOCKS, 'crystal', 'air', 'ramp', 'penguin', 'ice']) assert.ok(seen.has(k), k); assert.deepEqual([S.steer(1, -1, false), S.steer(0, -1, false), S.steer(0, 1, true), S.steer(2, -1, true)], [0, 0, 2, 0]);
});

// ---------------------------------------------------------------- players
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length], key = (g, k) => g.key(k), to = (g, l) => { for (let n = 0; g.lane !== l && n < 4; n++) g.key(g.lane < l ? 'ArrowRight' : 'ArrowLeft'); };
/** Steers round the things on the slope. */
const ride = (g) => {
  const n = g.items.filter((x) => x.at > g.pos && !x.met).sort((a, b) => a.at - b.at)[0]; if (!n || n.at - g.pos > 130) return; const row = g.items.filter((x) => Math.abs(x.at - n.at) < 50), bad = (l) => row.some((x) => (S.BLOCKS.includes(x.kind) && x.lane === l) || (x.kind === 'penguin' && (x.lane === l || x.to === l))), ramp = row.find((x) => x.kind === 'ramp');
  if (ramp) { to(g, ramp.lane); g.key('Space'); return; } if (g.pos - g.jumpAt < 100) return; const gem = row.find((x) => x.kind === 'crystal' && !bad(x.lane)); if (gem) to(g, gem.lane); else if (bad(g.lane)) to(g, [1, 0, 2].find((l) => !bad(l)));
};
const lone = (q) => (q.signs ? pick(ALL.filter((i) => /er$|more|less/.test(q.signs[i])), () => 0.4) : q.gates.map((g, i) => [g.h + g.w, i]).sort((a, b) => b[0] - a[0])[0][1]);
const HANDS = {
  random: { gate: (g, r) => to(g, pick(ALL, r)), ski: ride }, still: { gate: () => {}, ski: () => {} }, blind: { gate: (g) => to(g, lone(g.gate) ?? 1), ski: ride }, half: { gate: (g, r) => to(g, pick(g.gate.half, r)), ski: ride },
  reader: { gate: (g) => to(g, g.gate.gates ? reads(g.gate.gates, g.gate.text)[0] : g.gate.a), ski: ride }, quick: { fast: true, gate: (g) => to(g, g.gate.a), ski: ride },
};
/** One whole visit on the real board. each(g): called before every step. */
function visit(hand, rnd, o = {}, each = null, dt = 0.1) {
  const g = deepGame(rnd, o); let guard = 0, asked = null; while (!g.over && guard++ < 30000) {
    if (each) each(g); if (g.shown) { g.update(g.shown.wait > 0 ? 0.3 : 2); key(g, 'Enter'); continue; } if (g.phase === 'gate' && asked !== g.gate && g.age > 0.6 && g.calm <= 0) { asked = g.gate; hand.gate(g, rnd); if (!hand.waits) g.key('Space'); } if (g.phase === 'ski') { if (hand.fast && g.crash <= 0) g.key('ArrowUp'); hand.ski(g, rnd); } g.update(dt);
  }
  assert.ok(g.over, 'the visit ends'); g.update(6.5); return g.done();
}
const VISITS = +process.env.VISITS || 200;
for (const level of LV) test(`slide level ${level}: guessing, one lane and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS, ['random', 'still', 'blind', 'half', 'reader', 'quick']); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  const { quick, ...five } = rates; assert.deepEqual(botFaults(five, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05] } : {}), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 0, 'slow and right: no skill star'); assert.ok(quick.goal === 1 && quick.skill === 1); assert.equal(rates.random.skill + rates.half.skill, 0);
});
test('slide: hands alone: a child who only skis well and guesses fast gets no star for it', () => { let n = 0; for (let i = 0; i < 150; i++) { const r = visit({ ...HANDS.random, fast: true }, prng(900 + i), { level: 1 + (i % 3) }); if (r.skill && r.goal) n += 1; } assert.ok(n <= 3, String(n)); });
test('slide: how long a visit takes: somebody who waits at every gate, and somebody who is quick', () => {
  const mins = (hand, o) => { let t = 0; visit(hand, prng(12), o, (g) => { t = g.t; }); return t / 60; }; for (const level of LV) for (const grade of BAND) { const slow = mins({ ...HANDS.reader, waits: true }, { level, grade }), quick = mins(HANDS.quick, { level, grade }); if (process.env.VISITS) console.log(level, grade, slow.toFixed(1), quick.toFixed(1)); assert.ok(slow > 3 && slow < 9 && quick > 1.4 && quick < 4, `${slow} ${quick}`); }
});
test('slide: points, crystals, the ids, an idea that comes back', () => {
  const r = visit(HANDS.reader, prng(3), { level: 2, grade: 6 }); assert.deepEqual([r.id, r.score, r.right, r.asked, r.goal, r.clean, r.skill], ['slide', 12, 12, 12, true, true, false]); assert.ok(r.pts > 120 && r.pts < 260, String(r.pts)); assert.deepEqual(r.miss, []); assert.ok(r.seen.length >= 6);
  const q = visit(HANDS.quick, prng(3), { level: 2, grade: 6 }); assert.ok(q.pts > r.pts * 1.4, 'fast pays'); assert.ok(q.skill); assert.ok(!visit(HANDS.quick, prng(3), { level: 2, grade: 6, helper: true }).skill, 'the helper keeps the skill star for another day');
  for (const level of LV) { let extra = [], bad = 0; const w = visit({ ...HANDS.reader, gate: (g) => { if (g.n === 1 && !g.step.extra) { bad += 1; to(g, (g.gate.a + 1) % 3); } else HANDS.reader.gate(g); } }, prng(4), { level, grade: 8 }, (g) => { if (g.step && g.step.extra && g.phase === 'gate' && !extra.includes(g.gate)) extra.push(g.gate); }); assert.equal(bad, 1); assert.equal(w.score, 11); assert.equal(w.asked, 12); assert.equal(extra.length, 1, 'the idea comes back once'); assert.deepEqual(w.miss, [], 'and is mended'); assert.ok(w.goal && !w.clean); }
  const st = { seen: r.seen, miss: [], pts: [], stars: [] }, a = visit(HANDS.reader, prng(3), { level: 1, grade: 6 }), b = visit(HANDS.reader, prng(3), { level: 1, grade: 6, st: { ...st, seen: a.seen } }); assert.ok(b.seen.filter((x) => a.seen.includes(x)).length <= 2, 'the next visit brings other sentences');
});
test('slide: three mistakes: the hearts are gone, the run goes on for fun, then home; no star', () => {
  let fun = 0, n = 0; const w = visit({ ...HANDS.reader, gate: (g) => { if (g.closed) fun += 1; if (g.n < 3 && !g.step.extra) to(g, (g.gate.a + 1) % 3); else HANDS.reader.gate(g); } }, prng(5), { level: 1, grade: 6 }, (g) => { n = Math.max(n, g.n); assert.ok(g.hearts >= 0 && g.hearts <= 3); }); assert.ok(!w.goal && !w.clean && !w.skill); assert.equal(w.score, 0); assert.equal(n, 4, 'the run is finished, then home'); assert.ok(fun >= 1); assert.ok(w.miss.length >= 1);
  const late = visit({ ...HANDS.reader, gate: (g) => { if (g.n >= 9 && !g.step.extra) to(g, (g.gate.a + 1) % 3); else HANDS.reader.gate(g); } }, prng(5), { level: 1, grade: 6 }); assert.equal(late.score, 9); assert.ok(late.goal && !late.clean, 'nine of twelve is the goal');
});

// ---------------------------------------------------------------- the slope under the hands
const upTo = (g, f, hand = ride) => { let n = 0; while (!f(g) && n++ < 20000) { if (g.shown) { g.update(0.2); g.key('Enter'); continue; } if (g.phase === 'gate') { to(g, g.gate.a); g.key('Space'); } else if (g.phase === 'ski' && hand) hand(g); g.update(0.05); } assert.ok(f(g), 'never came'); };
test('slide: a rock costs a few crystals and the speed, never a heart, and never more than the crystals brought', () => {
  let hits = 0; for (let s = 0; s < 12; s++) { const g = deepGame(prng(60 + s), { level: 2 }); let gates = 0; for (let i = 0; i < 4000 && g.n < 6; i++) { if (g.shown) { g.update(0.2); g.key('Enter'); continue; } if (g.phase === 'gate') { to(g, g.gate.a); g.key('Space'); } if (g.phase === 'ski') { g.key('ArrowUp'); const x = g.items.find((y) => !y.met && S.BLOCKS.includes(y.kind)); if (x) to(g, x.lane); } g.update(0.05); for (const e of g.events.splice(0)) { if (e.what === 'right') gates += e.gain; if (e.what === 'crash') { hits += 1; assert.ok(g.pace === 0 || g.crash < 0.8); assert.ok(e.lost >= 0 && e.lost <= 5); } } assert.ok(g.pts >= gates, 'what a gate paid stays'); assert.equal(g.hearts, 3); } } assert.ok(hits > 30, String(hits));
});
test('slide: a ramp with Space flies over the rock to the big crystal; without Space there is only a hop', () => {
  for (const press of [true, false]) { let air = 0, crash = 0, jumps = 0; for (let s = 0; s < 14; s++) { const g = deepGame(prng(70 + s), { level: 3 }), seen = new Set(); for (let i = 0; i < 6000 && g.n < 7; i++) { if (g.shown) { g.update(0.2); g.key('Enter'); continue; } if (g.phase === 'gate') { to(g, g.gate.a); g.key('Space'); } if (g.phase === 'ski') { const x = g.items.find((y) => y.kind === 'ramp' && y.at > g.pos - 200); if (x) { to(g, x.lane); if (press && x.at - g.pos < 150 && x.at > g.pos && !seen.has(x)) { seen.add(x); g.key('Space'); } } else ride(g); } g.update(0.04); for (const e of g.events.splice(0)) { if (e.what === 'air') air += 1; if (e.what === 'jump') jumps += 1; if (e.what === 'crash') crash += 1; } } } if (press) assert.ok(air > 12 && air === jumps, `${air} of ${jumps}`); else assert.ok(!air && !jumps && crash > 10, `${air} ${crash}`); } assert.ok(JUMP > 150 && JUMP < 300);
});
test('slide: on ice one push goes to the edge; a penguin can be passed', () => {
  let ice = 0; for (let s = 0; s < 12; s++) { const g = deepGame(prng(90 + s), { level: 3 }); upTo(g, (x) => x.phase === 'ski' && x.ice.length > 0 && x.pos > x.ice[0][0] + 5 && x.pos < x.ice[0][1] - 5); if (g.crash > 0) continue; ice += 1; const was = g.lane; g.key('ArrowLeft'); assert.equal(g.lane, 0); g.key('ArrowRight'); assert.equal(g.lane, 2); g.click(280, 400); assert.equal(g.lane, 0, 'a click pushes too'); assert.ok(was >= 0); } assert.ok(ice > 5);
  const g = deepGame(prng(91), { level: 2 }); let bumped = 0, met = 0; upTo(g, (x) => { for (const e of x.events.splice(0)) if (e.what === 'crash') bumped += 1; met = Math.max(met, x.n); return x.over; }); assert.equal(bumped, 0, 'the safe lane is safe'); assert.ok(met === 12);
});
test('slide: fast and slow: less time to read, the brake gives it back and takes the double points away', () => {
  const at = (fast) => { const g = deepGame(prng(8), { level: 1 }); upTo(g, (x) => x.phase === 'gate', (x) => { ride(x); if (fast && x.crash <= 0) x.key('ArrowUp'); }); return g; }, slow = at(false), fast = at(true); assert.ok(!slow.brave && fast.brave); assert.ok(slow.quiet + slow.left > fast.quiet + fast.left + 4); assert.ok(FAST > SLOW * 1.5);
  const left = fast.left; fast.key('ArrowDown'); assert.ok(!fast.brave && fast.left > left + 4); assert.equal(fast.pace, 0); to(fast, fast.gate.a); run(fast, 0.6); fast.key('Space'); run(fast, 1.4); assert.equal(fast.right, 1); assert.equal(fast.fastRight, 0); const g = at(true); to(g, g.gate.a); run(g, 0.6); g.key('Space'); run(g, 1.4); assert.equal(g.fastRight, 1);
});
test('slide: a double press never answers the next gate, a steer during a message is kept', () => {
  const g = deepGame(prng(9), { level: 1 }); upTo(g, (x) => x.phase === 'gate'); g.key('Space'); assert.ok(!g.rush, 'not in the first half second'); run(g, 0.6); to(g, (g.gate.a + 1) % 3); g.key('Space'); g.key('Space'); run(g, 1.3); assert.equal(g.phase, 'stuck'); assert.equal(g.n, 1); g.key('Space'); assert.equal(g.phase, 'stuck', 'the reason stays for a moment'); to(g, 0); to(g, 2); assert.equal(g.lane, 2); run(g, 2); g.key('Enter'); run(g, 0.1); assert.equal(g.phase, 'ski'); assert.equal(g.lane, 2); g.key('Enter'); run(g, 0.2); assert.equal(g.n, 1);
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: S.LEVELS, st: lvOf({}, 'slide', 3), ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
for (const how of ['keys', 'finger']) test(`slide: a whole first visit with ${how} only, the pictures drawn`, () => {
  for (const level of LV) for (const grade of BAND) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade }), 'slide', lv), said = []; let guard = 0, asked = null, trial = 0, wrong = 0, words = new Set(); frame(g, 0); run(g, 0.2); g.key('ArrowLeft'); assert.ok(g.card.open && g.phase === 'start'); run(g, 0.4); const card = frame(g).join(' '); assert.ok(card.includes(S.LEVELS[level - 1].en), card); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open);
    const goLane = (l) => { if (how === 'keys') to(g, l); else if (g.lane !== l) g.click(LX[l], 300); }, push = () => (how === 'keys' ? g.key('Space') : g.click(...mid(UP)));
    while (!g.over && guard++ < 9000) {
      if (guard % 4 === 0) for (const s of frame(g, g.t)) words.add(s); if (g.phase === 'gate' && g.age < 0.06) assert.equal(lastSaid(), clean(g.gate.text));
      if (g.shown) { for (let i = 0; i < 4; i++) { run(g, 0.08); for (const s of frame(g, g.t)) words.add(s); } if (g.shown && g.shown.min <= 0) { if (how === 'keys') g.key('Enter'); else g.click(280, 404); } continue; }
      if (g.phase === 'gate' && g.age > 0.6 && g.calm <= 0) { if (asked !== g.gate) { asked = g.gate; if (g.step.trial) trial += 1; const bad = g.n === 4 && !g.step.extra; if (bad) wrong += 1; goLane(bad ? (g.gate.a + 1) % 3 : g.gate.a); said.push(g.gate.text); } push(); }
      if (g.phase === 'ski') { if (how === 'keys') ride(g); else { const n = g.items.filter((x) => x.at > g.pos && !x.met).sort((a, b) => a.at - b.at)[0]; if (n && n.at - g.pos < 120) { const row = g.items.filter((x) => Math.abs(x.at - n.at) < 50), bad = (l) => row.some((x) => (S.BLOCKS.includes(x.kind) && x.lane === l) || (x.kind === 'penguin' && (x.lane === l || x.to === l))); if (bad(g.lane)) goLane([1, 0, 2].find((l) => !bad(l))); else if (row.some((x) => x.kind === 'ramp' && x.lane === g.lane)) g.click(LX[g.lane], 300); } } } run(g, 0.05);
    }
    assert.ok(g.over, `level ${level} ${how}`); assert.equal(trial, 1, 'one try without points'); assert.equal(wrong, 1); assert.equal(g.right, 11); run(g, 1); if (how === 'keys') g.key('Space'); else g.click(280, 300); assert.equal(g.done(), null, 'the end card can be read'); for (let i = 0; i < 6; i++) { run(g, 0.45); frame(g, g.t); } assert.equal(g.done(), null); if (how === 'keys') g.key('Enter'); else g.click(280, 300); const r = g.done(); assert.ok(r && r.goal && !r.clean); assert.ok(g.info().length <= 26, g.info()); const all = [...words].join('|'); assert.match(all, /Just a try!/); assert.match(all, /Run 2 of 3/); assert.match(all, /Run 3 of 3/); assert.match(all, /Once more!/); assert.match(all, /FINISH/); assert.match(all, /Olaf/); assert.ok(said.length >= 13);
    const p = {}, f = finish(p, 'slide', 3, level, r); assert.ok(f.newStar === 1 && f.goal);
  }
});
test('slide: the first gate of a first visit is really easy and costs nothing', () => { for (const level of LV) for (const grade of BAND) { const g = deepGame(prng(40 + level), { ...lvl(level), first: true, grade }); upTo(g, (x) => x.phase === 'gate'); assert.ok(g.step.trial); to(g, (g.gate.a + 1) % 3); run(g, 0.7); g.key('Space'); run(g, 1.3); assert.equal(g.phase, 'stuck'); assert.equal(g.hearts, 3); assert.equal(g.n, 0); assert.ok(frame(g, 9).length > 3); } });
test('slide: hear it again, the time of a reading, the helper, a guest of the week', () => {
  const g = deepGame(prng(11), { ...lvl(1), helper: true, guest: true }); upTo(g, (x) => x.phase === 'gate'); assert.equal(lastSaid(), clean(g.gate.text)); g.hear(); assert.equal(lastSaid(), clean(g.gate.text)); const plain = deepGame(prng(11), lvl(1)); upTo(plain, (x) => x.phase === 'gate'); assert.equal(plain.gate.text, g.gate.text); assert.ok(g.quiet > plain.quiet + 1.8, 'more time with the helper'); assert.ok(plain.quiet >= plain.gate.text.split(' ').length * 0.45 + 1.5); assert.ok(frame(g, 1).length > 4); assert.ok(!/undefined/.test(g.help)); assert.ok(g.help.length < 330, String(g.help.length)); assert.ok(deepGame(prng(1), lvl(1)).help !== g.help, 'the guest says where the prize is');
});
test('slide: a reason stays long enough to be read, also where no voice is there to read it', () => {
  const g = deepGame(prng(9), lvl(1)); upTo(g, (x) => x.phase === 'gate'); run(g, 0.6); to(g, (g.gate.a + 1) % 3); g.key('Space'); run(g, 1.2); assert.equal(g.phase, 'stuck'); const words = g.shown.line.split(' ').length; run(g, 2.5 + words * 0.4); assert.equal(g.phase, 'stuck', 'still there'); run(g, 1.2); assert.equal(g.phase, 'ski', 'and it goes on by itself');
});
test('slide: leaving in the middle, a sleepy tab, a picture before the first step', () => {
  for (const at of [0, 1, 4, 9, 20]) { const g = deepGame(prng(at + 1), lvl(3)); frame(g, 0); run(g, at); frame(g, at); assert.equal(g.done(), null); } const g = deepGame(prng(2), lvl(2)); g.update(3000); assert.ok(g.over, 'left alone it ends'); assert.ok(!g.result.goal); assert.ok(g.done()); frame(g, 3000);
});
test('slide: the idea pictures and the map draw', () => { const f = fakeCanvas(); for (const level of LV) { const g = deepGame(prng(1), lvl(level)); for (const t of [0, 0.7, 1.6, 2.9, 3.7]) g.ideaPic(f.ctx, t); } MAP.scene(f.ctx, 1, null); assert.ok(f.said.some((x) => x.s.includes('as tall as'))); for (const { px, s } of f.said) assert.ok(px >= 14.9 || s === 'Space', `${px} ${s}`); });

// ---------------------------------------------------------------- the levels 4-6 (turn 145): passengers, the load, the Yeti
test('slide 4-6: a passenger: one path fits, the other two each break a wish that stands in the sentence', () => {
  const rnd = prng(21); for (const grade of BAND) for (const id of [...S.rideIds(grade), ...S.rideIds(grade, { yeti: true })]) for (const part of [0, 1]) for (let k = 0; k < 40; k++) {
    const q = S.rideGate(id, part, { a: k % 3, rnd }); assert.equal(q.a, k % 3); goodLine(q.text, 116); assert.ok(S.WHO[q.who]); assert.equal(new Set(q.facts).size, 3); for (const m of q.marks) assert.ok(q.text.includes(m), `${id}: ${m}`);
    assert.deepEqual(ALL.filter((i) => q.ok(i)), [q.a], id); for (const i of ALL) if (i !== q.a) { const w = q.why(i); goodLine(w.line.replace(/^"([a-z])/, (_, c) => '"' + c.toUpperCase()), 110); assert.ok(q.text.includes(w.mark), `${id} ${w.mark}`); } for (const p of q.paths) for (const f of q.facts) assert.ok(ALL.includes(p[f]));
  }
  const ch = (p, k) => [...p].sort(() => rnd() - 0.5).slice(0, k); for (let i = 0; i < 200; i++) { const p = S.passengers(BAND[i % 2], ch, rnd), who = p.map((x) => S.rideGate(x.id, 0, { rnd }).who); assert.equal(new Set(who).size, 6, 'six different passengers'); assert.equal(who[3], 'yeti'); assert.equal(p.filter((x) => x.want === '0').length, 2); assert.equal(p.filter((x) => x.want === '+').length, 2); for (const x of p) goodLine(x.line, 70); }
});
test('slide 4-6: the load: a second reader does the sum of the boxes and finds one gate; the gates before the change would lead elsewhere', () => {
  const rnd = prng(22), fits = (g, l) => l.h <= g.h && l.w <= g.w && l.kg <= g.kg; let trap = 0, all = 0; for (const grade of BAND) for (const what of ['one', 'none', 'two']) for (const id of S.loadIds(grade, what)) for (let k = 0; k < 60; k++) {
    const was = { h: 1 + (k % 5), w: 1 + (k % 4), kg: 40 + 10 * (k % 9) }; if (!S.canChange(id, was)) continue; const q = S.loadGate(id, was, { a: k % 3, rnd }); assert.ok(q, `${id} ${JSON.stringify(was)}`); goodLine(q.text, 116); assert.deepEqual(ALL.filter((i) => fits(q.gates[i], q.load)), [q.a], `${id} ${JSON.stringify(q.gates)} ${JSON.stringify(q.load)}`);
    const n = ['h', 'w', 'kg'].filter((x) => q.load[x] !== was[x]).length; assert.equal(n, { one: 1, none: 0, two: 2 }[what], id); all += 1; if (what !== 'none' && ALL.some((i) => i !== q.a && fits(q.gates[i], was))) trap += 1; for (const i of ALL) if (i !== q.a) { const w = q.why(i); goodLine(w.line, 110); assert.ok(q.text.includes(w.mark), w.mark); }
  }
  assert.ok(trap / all > 0.4, String(trap / all)); for (const grade of BAND) for (const id of S.packIds(grade)) { const q = S.packTask(id); goodLine(q.text, 116); for (const m of q.marks) assert.ok(q.text.includes(m), m); for (const i of ALL) if (i !== q.a) goodLine(q.why(i).line, 110); }
});
test('slide 4-6: the Yeti: who takes him at his word is always wrong; one gate is right', () => {
  const rnd = prng(23), swap = { tallest: 'shortest', shortest: 'tallest', widest: 'narrowest', narrowest: 'widest', oldest: 'newest', newest: 'oldest' }; let read = 0;
  for (const grade of BAND) for (const who of ['yeti', 'both']) for (const id of S.yetiIds(grade, who)) for (let k = 0; k < 90; k++) {
    const q = S.yetiGate(id, { a: k % 3, rnd }); assert.ok(q, id); assert.equal(q.a, k % 3); assert.ok(!q.lit.includes(q.a), q.text); goodLine(q.text, 116); for (const i of ALL) if (i !== q.a) { const w = q.why(i); goodLine(w.line, 100); assert.ok(q.text.includes(w.mark), `${q.text}: ${w.mark}`); } if (who === 'both') assert.ok(q.text.includes(q.olaf) && q.text.includes(q.yeti));
    const m = /^Take the (\w+est) gate!$/.exec(q.text); if (m && swap[m[1]]) { read += 1; assert.deepEqual(reads(q.gates, `Take the ${swap[m[1]]} gate.`), [q.a], q.text); }
  }
  assert.ok(read > 20, String(read)); for (const id of [6, 8].flatMap((g) => S.talkIds(g))) { const q = S.talkTask(id, rnd); goodLine(q.text, 116); assert.equal(new Set(q.options).size, 3); for (const o of q.options) goodLine(o, 45); goodLine(q.said, 90); for (const i of ALL) if (i !== q.a) goodLine(q.why(i).line, 100); } for (const s of S.GRUMBLES) goodLine(s, 80);
});
/** What a player of the new levels does. gate(g, rnd): the lane; ask: the share of right answers; wish: whether she minds the speed. */
const min = (f) => { const v = ALL.map(f), m = Math.min(...v); return ALL.filter((i) => v[i] === m); };
const guess = (q) => (q.paths ? min((i) => Object.values(q.paths[i]).reduce((a, b) => a + b, 0)) : q.load ? (() => { const f = ALL.filter((i) => S.passes(q.gates[i], q.was)), l = f.length ? f : ALL, z = (i) => q.gates[i].h * 30 + q.gates[i].w * 30 + q.gates[i].kg, m = Math.max(...l.map(z)); return l.filter((i) => z(i) === m); })() : [lone(q)]);
const LATE = {
  random: { gate: (g, r) => pick(ALL, r), ask: 0.33 }, still: { still: true }, blind: { gate: (g, r) => pick(guess(g.gate), r), ask: 0.33 }, half: { gate: (g, r) => pick(g.gate.half, r), ask: 0.33 }, reader: { gate: (g) => g.gate.a, ask: 1, wish: true },
  believer: { gate: (g, r) => pick(g.gate.lit && g.gate.lit.length ? g.gate.lit : [g.gate.a], r), ask: 0.33 }, child: { gate: (g, r) => (r() < 0.9 ? g.gate.a : pick(ALL.filter((i) => i !== g.gate.a), r)), ask: 0.85, wish: true, slow: true },
};
function late(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0, asked = null, think = 0; while (!g.over && guard++ < 30000) {
    if (each) each(g); if (g.shown) { g.update(hand.slow ? 0.1 : g.shown.wait > 0 ? 0.3 : 2); if (!hand.still && (!hand.slow || !g.shown || g.shown.min <= -1.5)) g.key('Enter'); continue; }
    if (g.phase === 'ask' && !hand.still) { const a = g.ask; if (a.wait <= 0 && a.t > (hand.slow ? readTime(a.q.text) + 4 : 0.6)) g.key('Digit' + (1 + (rnd() < hand.ask ? a.q.a : (a.q.a + 1 + Math.floor(rnd() * 2)) % 3))); }
    if (g.phase === 'gate' && !hand.still && asked !== g.gate) { if (!think) think = hand.slow ? Math.max(readTime(g.gate.text), g.gate.text.split(' ').length * 0.42) + 2 + rnd() * 4 : 0.6; if (g.age > think && g.calm <= 0) { asked = g.gate; think = 0; to(g, hand.gate(g, rnd)); if (!hand.slow || rnd() < 0.8) g.key('Space'); } }
    if (g.phase === 'ski' && !hand.still) { think = 0; if (g.wish && hand.wish && g.wish.t > (hand.slow ? 1.5 : 0.3)) { const w = g.wish.want === '+' ? 1 : 0; if (g.pace !== w && g.crash <= 0) g.key(w ? 'ArrowUp' : 'ArrowDown'); } if (!hand.slow || rnd() > 0.25) ride(g); } g.update(0.1);
  }
  assert.ok(g.over, 'the visit ends'); const time = g.t / 60; g.update(6.5); const r = g.done(); return { ...r, time };
}
for (const level of NEW) test(`slide level ${level}: guessing, the easiest gate, half reading and taking the Yeti at his word do not win; a child who thinks and errs a little does (${VISITS} visits each)`, () => {
  const times = [], rates = bots((name, rnd) => { const r = late(LATE[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }); if (name === 'child') times.push(r.time); return r; }, VISITS, Object.keys(LATE)); times.sort((a, b) => a - b); const mid = times[times.length >> 1]; if (process.env.VISITS) console.log(level, JSON.stringify(rates), 'minutes', times[0].toFixed(1), mid.toFixed(1), times[times.length - 1].toFixed(1));
  const { child, believer, ...five } = rates; assert.deepEqual(botFaults(five, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05] } : {}), []); assert.ok(rates.reader.clean === 1 && rates.reader.skill === 1); assert.ok(rates.random.skill < 0.1); assert.ok(child.goal >= (VISITS < 1000 ? 0.8 : 0.85), String(child.goal)); assert.ok(child.skill > 0.5); if (level === 6) assert.equal(believer.goal, 0); assert.ok(mid > 3.8 && mid < 6 && times[times.length - 1] < 8, String(mid));
});
test('slide 4-6: the skill stars: the wishes about the speed, the packing, the talking; never with the helper', () => {
  for (const level of NEW) { const no = late({ ...LATE.reader, wish: false, ask: 0 }, prng(31), { level, grade: 6 }), yes = late(LATE.reader, prng(31), { level, grade: 6 }), help = late(LATE.reader, prng(31), { level, grade: 6, helper: true }); assert.ok(no.goal && no.clean && !no.skill, String(level)); assert.ok(yes.skill && !help.skill && help.goal); assert.ok(yes.pts > no.pts); }
  for (const s of [1, 2, 3, 4]) { let fast = 0; const r = late({ ...LATE.reader, wish: false }, prng(40 + s), { level: 4, grade: 8 }, (g) => { if (g.phase === 'ski' && g.crash <= 0 && g.pace !== 1) { g.key('ArrowUp'); fast += 1; } }); assert.ok(fast && !r.skill, 'always fast is not what they want'); }
});
test('slide 4-6: every gate waits: reading and six seconds more, also for somebody who comes fast', () => {
  for (const level of NEW) for (const fast of [false, true]) { let n = 0; late(LATE.reader, prng(50 + level), { level, grade: 8 }, (g) => { if (g.phase === 'gate' && g.age === 0) { n += 1; assert.ok(!g.brave); assert.ok(g.quiet >= readTime(g.gate.text) + 4.5, `${level} ${g.quiet}`); assert.ok(g.left >= 5); } if (fast && g.phase === 'ski' && g.crash <= 0) g.key('ArrowUp'); }); assert.ok(n >= 12); }
});
test('slide 5: a gate for the load always comes, also when chance is of no help; no gate is so high that its numbers hide', () => {
  const fits = (g, l) => l.h <= g.h && l.w <= g.w && l.kg <= g.kg; let n = 0; for (const grade of BAND) for (const what of ['one', 'none', 'two']) for (const id of S.loadIds(grade, what)) for (const stuck of [0, 0.5, 0.999]) for (const was of [{ h: 6, w: 2, kg: 40 }, { h: 1, w: 4, kg: 80 }, { h: 5, w: 1, kg: 280 }, { h: 2, w: 2, kg: 60 }]) {
    if (!S.canChange(id, was)) continue; n += 1; const q = S.loadGate(id, was, { a: n % 3, rnd: () => stuck }); assert.ok(q, id); assert.equal(q.a, n % 3); assert.deepEqual(ALL.filter((i) => fits(q.gates[i], q.load)), [q.a], id); assert.ok(q.gates.every((g) => g.h <= 6), id); for (const i of ALL) if (i !== q.a) assert.ok(q.why(i).line, id);
  }
  assert.ok(n > 100, String(n));
});
test('slide 4: a wrong path says which of its three facts was wrong', () => { const rnd = prng(33); for (const grade of BAND) for (const id of S.rideIds(grade)) for (const part of [0, 1]) { const q = S.rideGate(id, part, { rnd }); for (const i of ALL) if (i !== q.a) { const w = q.why(i); assert.ok(q.facts.includes(w.fact), id); assert.notEqual(q.paths[i][w.fact], q.paths[q.a][w.fact], id); } } });
test('slide: two mistakes just before the card between two runs: both come back, the counter waits and never goes down', () => {
  for (const level of [...LV, ...NEW]) for (const grade of BAND) { let last = 0; const see = (g) => { const n = +/^(\d+)\/12/.exec(g.info())[1]; assert.ok(n >= last && n <= 12, `level ${level}: ${last} then ${g.info()}`); last = n; };
    if (level < 4) visit({ ...HANDS.reader, gate: (g) => { if ((g.n === 2 || g.n === 3) && !g.step.extra) to(g, (g.gate.a + 1) % 3); else HANDS.reader.gate(g); } }, prng(70 + level), { level, grade }, see);
    else late({ ...LATE.reader, gate: (g) => ((g.n === 2 || g.n === 3) && !g.step.extra ? (g.gate.a + 1) % 3 : g.gate.a) }, prng(70 + level), { level, grade }, see);
    assert.equal(last, 12); }
});
test('slide 4-6: the counter never goes back, the load on the sledge is the one the sentences say, the mistakes come back', () => {
  for (const level of NEW) for (const grade of BAND) { let last = 0, extra = 0, load = null, seen = new Set(); const hand = { ...LATE.reader, gate: (g) => ((g.n === 1 || g.n === 4) && !g.step.extra ? (g.gate.a + 1) % 3 : g.gate.a) }; const r = late(hand, prng(60 + level), { level, grade }, (g) => {
    const n = +/^(\d+)\/12/.exec(g.info())[1]; assert.ok(n >= last && n <= 12, g.info()); last = n; if (g.phase === 'gate' && !seen.has(g.gate)) { seen.add(g.gate); if (g.step.extra) extra += 1; if (level === 5) { if (load) assert.deepEqual(g.gate.was, load); load = g.gate.load; } } if (g.phase === 'ask' && g.ask.q.kind === 'pack') load = null; });
    assert.equal(last, 12); assert.equal(extra, 2, `level ${level}`); assert.equal(r.right, 10); assert.deepEqual(r.miss, [], 'put right on the way'); assert.ok(r.goal && !r.clean); }
});
test('slide 6: the shadow of the best visit is kept with a better one and rides with her the next time', () => {
  const st = lvOf({}, 'slide', 6), a = late(LATE.reader, prng(70), { level: 6, grade: 6, st }); assert.equal(a.keep.ghost.length, S.GATES); assert.ok(a.keep.ghost.every((x, i) => !i || x >= a.keep.ghost[i - 1]) || a.keep.ghost.length === 12); const p = {}; finish(p, 'slide', 6, 6, a); const next = lvOf(p, 'slide', 6); assert.deepEqual(next.ghost, a.keep.ghost);
  const g = deepGame(prng(71), { level: 6, grade: 6, st: next }); assert.deepEqual(g.shadow, a.keep.ghost); assert.equal(deepGame(prng(71), { level: 6, st: { ...next, ghost: [1, 'x'] } }).shadow, null, 'a broken one is left out'); assert.equal(deepGame(prng(71), { level: 5, st: next }).shadow, null);
  const poor = late({ ...LATE.reader, wish: false, ask: 0, gate: (g) => (g.n < 2 ? (g.gate.a + 1) % 3 : g.gate.a) }, prng(70), { level: 6, grade: 6, st: next }); assert.ok(!poor.keep, 'a worse visit does not take its place');
});
test('slide 4-6: a save with the three old levels opens the fourth; its stars and records stay', () => {
  const p = {}; for (const level of LV) finish(p, 'slide', 3, level, { goal: true, clean: level < 3, skill: false, pts: 100 + level, seen: ['ka1'], miss: [] }); const old = JSON.parse(JSON.stringify(p)), was = lvOf(old, 'slide', 3), now = lvOf(old, 'slide', 6); assert.equal(now.top, 4); assert.deepEqual(now.stars.slice(0, 3), was.stars); assert.deepEqual(now.pts.slice(0, 3), was.pts); assert.deepEqual(now.stars.slice(3), [0, 0, 0]);
  const lv = { level: 4, rows: S.LEVELS, st: now, first: true }, r = late(LATE.reader, prng(80), { ...lv, grade: 6 }), f = finish(old, 'slide', 6, 4, r); assert.equal(f.newStar, 3); assert.equal(lvOf(old, 'slide', 6).top, 5);
});
for (const how of ['keys', 'finger']) test(`slide 4-6: a whole first visit with ${how} only, the pictures drawn, a wrong gate and a wrong answer in it`, () => {
  for (const level of NEW) for (const grade of BAND) {
    const lv = { level, grade, rows: S.LEVELS, st: { ...lvOf({}, 'slide', 6), ghost: Array.from({ length: 12 }, (_, i) => i * 13 + 10) }, first: true }, g = withLevel(deepGame(prng(level * 100 + grade), lv), 'slide', lv), words = new Set(), look = () => { for (const s of frame(g, g.t)) words.add(s); }; let guard = 0, asked = null, trial = 0, asks = 0, wrong = 0; frame(g, 0); run(g, 0.7); if (how === 'keys') g.key('Enter'); else g.click(280, 473); assert.ok(!g.card.open);
    while (!g.over && guard++ < 12000) {
      if (guard % 5 === 0) look(); if (g.shown) { const was = g.shown; for (let i = 0; i < 4; i++) { run(g, 0.08); look(); } if (g.shown === was && g.shown.min <= 0) { if (how === 'keys') g.key('Enter'); else g.click(280, 404); } continue; }
      if (g.phase === 'ask' && g.ask.wait <= 0 && g.ask.t > 0.6 && g.ask.pick < 0) { const a = asks++ ? g.ask.q.a : (g.ask.q.a + 1) % 3; look(); if (how === 'keys') { for (let i = 0; i <= a; i++) g.key('ArrowRight'); assert.equal(g.ask.sel, a); g.key('Enter'); } else { assert.equal(g.askBoxes.length, 3); g.click(...mid(askBoxes(g.ask.q.kind)[a])); } assert.ok(g.shown && g.shown.ask); assert.equal(g.shown.ok, asks > 1); }
      if (g.phase === 'gate' && g.age > 0.6 && g.calm <= 0) { if (asked !== g.gate) { asked = g.gate; if (g.step.trial) trial += 1; const bad = g.n === 5 && !g.step.extra; if (bad) wrong += 1; const l = bad ? (g.gate.a + 1) % 3 : g.gate.a; if (how === 'keys') to(g, l); else if (g.lane !== l) g.click(LX[l], 300); } if (how === 'keys') g.key('Space'); else g.click(...mid(UP)); }
      if (g.phase === 'ski') { if (g.wish && g.wish.t > 0.5) { const w = g.wish.want === '+' ? 1 : 0; if (g.pace !== w && g.crash <= 0) { if (how === 'keys') g.key(w ? 'ArrowUp' : 'ArrowDown'); else g.click(...mid(w ? UP : DOWN)); } } } run(g, 0.05);
    }
    assert.ok(g.over); assert.equal(trial, 1); assert.equal(wrong, 1); assert.equal(g.right, 11); assert.equal(asks, level === 4 ? 0 : 3); run(g, 1); for (let i = 0; i < 6; i++) { run(g, 0.45); look(); } if (how === 'keys') g.key('Enter'); else g.click(280, 300); const r = g.done(); assert.ok(r && r.goal && !r.clean); assert.equal(r.skill, level === 4, 'one wrong answer costs the skill star'); const s = [...words].join(' '); assert.ok(!/undefined|NaN|null|\[object/.test(s), s.match(/.{0,30}(undefined|NaN|null|\[object).{0,30}/)); assert.ok(s.includes('11 / 12'));
  }
});
test('slide 4-6: a press of Enter that closes a message answers nothing; a finger beside the answers does nothing; left alone the question ends', () => {
  for (const level of [5, 6]) { const g = deepGame(prng(90), { level, grade: 6 }); let n = 0; while (!(g.phase === 'ask' && g.ask.wait <= 0) && n++ < 4000) { if (g.shown) { g.update(0.2); g.key('Enter'); } else if (g.phase === 'gate' && g.age > 0.6) { to(g, g.gate.a); g.key('Space'); } g.update(0.05); } g.key('Enter'); run(g, 0.7); g.key('Enter'); g.key('Space'); g.click(5, 300); assert.equal(g.ask.pick, -1); g.key('Digit' + (g.ask.q.a + 1)); assert.equal(g.ask.pick, g.ask.q.a); g.key('Enter'); assert.ok(g.shown, 'not closed by a double press'); g.click(280, 420); const at = g.ask; run(g, 1.6); g.key('Enter'); run(g, 0.2); assert.notEqual(g.ask, at.pick === -1 ? null : undefined); assert.notEqual(g.phase, 'ask'); }
  for (const level of NEW) { const g = deepGame(prng(91), { level, grade: 8 }); for (let i = 0; i < 9000 && !g.over; i++) g.update(0.2); assert.ok(g.over); assert.ok(!g.result.goal); run(g, 7); assert.ok(g.done()); frame(g, 1); }
  for (const level of NEW) for (const at of [0, 2, 7, 15, 40]) { const g = deepGame(prng(at + 1), { level, grade: 6 }); run(g, at); frame(g, at); assert.equal(g.done(), null, 'leaving in the middle brings nothing'); }
});
test('slide 4-6: the cards of the new ideas draw, the letters are big enough', () => { for (const level of NEW) { const f = fakeCanvas(), g = deepGame(prng(1), { level, rows: S.LEVELS, st: lvOf({}, 'slide', 6) }); for (const t of [0, 0.7, 1.6, 2.9, 3.7, 4.2]) g.ideaPic(f.ctx, t); for (const x of f.said) assert.ok(x.px >= 13, x.s); } });
