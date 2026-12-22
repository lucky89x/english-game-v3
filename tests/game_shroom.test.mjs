// Mushroom Says with levels (core/deep/shroom.js, ui/deep/shroom.js): node --test tests/game_shroom.test.mjs
// The pilot for the tests of the other deeper games: 1 the sentences (checked by a second reader who knows nothing of the rules file), 2 players made
// of rules, 3 the board played with keys and with a finger, 4 leaving, guests, helper. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/shroom.js';
import { deepGame } from '../src/ui/deep/shroom.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { PRIZES } from '../src/core/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const COL = ['red', 'blue', 'yellow', 'purple'], ORD = ['first', 'second', 'third'], ALL = [0, 1, 2, 3, 4, 5];
/** A second reader: which mushrooms does this sentence mean? Written from the English alone. */
function means(row, np) {
  const m = /^the (only )?((first|second|third) )?((?:[a-z]+ )*)mushroom(.*)$/.exec(np); assert.ok(m, np); const ord = m[3] ? ORD.indexOf(m[3]) : -1, animal = (a) => row.findIndex((x) => x.animal === a); let rest = m[5].trim(), list = [...ALL];
  const is = (i, w) => (COL.includes(w) ? row[i].colour === w : ['big', 'small'].includes(w) ? row[i].size === w : w === 'open' ? !row[i].closed : w === 'closed' ? row[i].closed : S.POSES.includes(w) ? row[i].pose === w : assert.fail('word ' + w));
  for (const w of m[4].trim().split(' ').filter(Boolean)) list = list.filter((i) => is(i, w));
  const refs = (s) => { let q; if ((q = /^the one that is (\w+)$/.exec(s))) return ALL.filter((i) => is(i, q[1])); if (s === 'the closed one') return ALL.filter((i) => row[i].closed); if ((q = /^a (\w+) one$/.exec(s))) return ALL.filter((i) => is(i, q[1])); q = animal(s.replace('the ', '')); assert.ok(q >= 0, s); return [q]; };
  let q; if ((q = /^between the (\w+) and the (\w+)$/.exec(rest))) { const a = animal(q[1]), b = animal(q[2]); return list.filter((i) => i > Math.min(a, b) && i < Math.max(a, b)); }
  if (ord >= 0) { if ((q = /^from the (left|right)$/.exec(rest))) return [(q[1] === 'left' ? list : [...list].reverse())[ord]].filter((x) => x !== undefined); q = /^to the (left|right) of (.*)$/.exec(rest); assert.ok(q, np); const at = refs(q[2])[0] + (q[1] === 'left' ? -1 : 1) * (ord + 1); return list.filter((i) => i === at); }
  for (let s of rest.split(/, but | and /).filter(Boolean)) {
    s = s.replace(/^that /, '').replace(/^stands /, ''); let no = false; if (/^isn't /.test(s)) { no = true; s = s.replace(/^isn't /, ''); } else if (/^not the (\w+) one$/.test(s)) { no = true; s = s.replace(/^not the (\w+) one$/, '$1'); } else s = s.replace(/^is /, ''); let f;
    if ((q = /^just to the (left|right) of (.*)$/.exec(s))) { const at = refs(q[2])[0] + (q[1] === 'left' ? -1 : 1); f = (i) => i === at; } else if ((q = /^next to (.*)$/.exec(s))) { const r = refs(q[1]); f = (i) => r.some((x) => Math.abs(x - i) === 1); }
    else if (/^(without an animal|has no animal)$/.test(s)) f = (i) => !row[i].animal; else if ((q = /^with a (\w+) one on its (left|right)$/.exec(s))) f = (i) => { const k = i + (q[2] === 'left' ? -1 : 1); return !!row[k] && is(k, q[1]); };
    else if ((q = /^nearest to (.*)$/.exec(s))) { const r = refs(q[1])[0], d = Math.min(...list.map((i) => Math.abs(i - r))); f = (i) => Math.abs(i - r) === d; } else if (s === 'still open' || s === "hasn't been touched yet") f = (i) => !row[i].closed; else if (s === 'moved to the end') f = (i) => row[i].moved; else if (s === "hasn't moved to the end yet") f = (i) => !row[i].moved; else f = (i) => is(i, s);
    list = list.filter((i) => f(i) !== no);
  }
  return list;
}
const BAND = [6, 8];

test('shroom: the rows of the levels, the names and the words', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); assert.equal(PRIZES.shroom.score, S.NEED); assert.equal(PRIZES.shroom.of, S.ROUNDS); assert.ok(S.HELPER.en && S.HELPER.vi); });

for (const level of [1, 2, 3]) test(`shroom level ${level}: every order names exactly one mushroom, also for a second reader; the key words alone never find it`, () => {
  const rnd = prng(level * 77), seen = new Map(), texts = new Set();
  for (const grade of BAND) for (const long of [false, true]) for (const f of S.framesOf(level, grade, long)) for (let k = 0; k < 60; k++) {
    const says = k % 3 > 0, q = S.makeOrder({ level, ids: [f.id], says, rnd }); assert.equal(q.id, f.id); seen.set(f.id, (seen.get(f.id) || 0) + 1); texts.add(q.text); assert.deepEqual(means(q.row, q.np), [q.a], `${q.np} ${JSON.stringify(q.row)}`);
    const key = S.keyFits(q.row, q.keys); assert.ok(key.length > 1 || key[0] !== q.a, 'the key words are enough: ' + q.np); goodLine(q.text, 125); assert.equal(/Mushroom says: /.test(q.text), says, q.text); assert.ok(q.text.toLowerCase().includes(q.np)); assert.ok(q.text.includes(`${q.verb} ${q.np}`) || q.text.toLowerCase().includes(`${q.verb} ${q.np}`)); if (!q.says && q.who) assert.ok(q.text.includes(q.who + ' says: '), q.text);
    for (const at of [-1, ...ALL]) if (!S.orderRight(q, at)) { const r = S.reason(q, at); goodLine(r.line, 70); assert.ok(q.text.includes(r.mark), `"${r.mark}" is not in: ${q.text}`); }      // every mistake has its words
    for (const w of S.helpMarks(q).filter(Boolean)) assert.ok(q.text.includes(w), w);
  }
  for (const grade of BAND) { assert.ok(S.framesOf(level, grade).length >= 5 && S.framesOf(level, grade, true).length >= 2, 'enough ways'); } assert.ok(texts.size > 400, String(texts.size));
});
test('shroom: two traps of six, never the first; a row that moves can always be asked about', () => {
  const rnd = prng(5); for (let i = 0; i < 300; i++) { const p = S.heardPlan(rnd); assert.equal(p.length, 6); assert.equal(p.filter((x) => !x).length, S.TRAPS); assert.ok(p[0]); }
  const bag = new Set(); for (let i = 0; i < 40; i++) { let row = S.newRow(3, rnd), kept = 0; for (let k = 0; k < 6; k++) { const q = S.makeOrder({ level: 3, ids: S.framesOf(k < 3 ? 1 : 3, 6 + (i % 2) * 2).map((f) => f.id).sort(() => rnd() - 0.5), says: k !== 2, row, rnd }); if (!q.fresh) kept += 1; assert.deepEqual(means(q.row, q.np), [q.a]); const next = S.after(q); assert.equal(new Set(next).size, 6, 'the same six mushrooms'); if (q.says && q.verb === 'touch') assert.ok(next[q.a].closed); if (q.says && q.verb === 'jump on') assert.ok(next[5].moved && next[5] === q.row[q.a] || q.row[q.a] === next[5]); if (!q.says) assert.deepEqual(next, q.row); bag.add(q.id); row = next; } assert.ok(kept >= 3, 'the row stays: ' + kept); } assert.ok(bag.size > 8);
});
test('shroom: the child gives the order: every built order is judged for the right reason', () => {
  const rnd = prng(9);
  for (const level of [1, 2, 3]) for (let i = 0; i < 60; i++) {
    const c = S.makeCall({ level, trick: level === 3 && i % 2 === 0, rnd }), lead = c.trick ? [] : ['Mushroom says:'], cut = (s) => { let t = s.replace(/!$/, ''); const out = []; t = t[0] === 'M' ? t : t[0].toLowerCase() + t.slice(1); while (t) { const w = [...c.tiles].sort((a, b) => b.length - a.length).find((x) => t.startsWith(x)); assert.ok(w, `no tile for "${t}"`); out.push(w); t = t.slice(w.length).trim(); } return out; };
    goodLine(c.ask); goodLine(c.model); assert.equal(new Set(c.tiles).size, c.tiles.length); assert.ok(c.tiles.length <= 16); const words = cut(c.model); assert.ok(S.judge(c, words).ok, c.model); assert.deepEqual(means(c.row, words.slice(words.indexOf('the')).join(' ')), [c.a], c.model);
    for (const s of S.solutions(c.row, c.tiles)) { const r = S.judge(c, [...lead, c.verb, ...cut(s.np)]); const hits = means(c.row, s.np); assert.deepEqual(r.hits, hits, s.np); assert.equal(r.ok, hits.length === 1 && hits[0] === c.a, s.np); if (s.n < 2) assert.ok(!r.ok, 'one word must not be enough: ' + s.np); goodLine(r.line, 90); }
    const err = (w) => { const r = S.judge(c, w); assert.ok(!r.ok); goodLine(r.line, 90); return r.err; }, np = words.slice(words.indexOf('the')), other = S.VERBS.find((v) => v !== c.verb);
    assert.equal(err([...lead, 'the', 'mushroom']), 'verb'); assert.equal(err([...lead, c.verb, 'mushroom']), 'the'); assert.equal(err([...lead, c.verb, 'the']), 'noun'); assert.equal(err([...lead, c.verb, 'the', 'mushroom']), 'many'); assert.equal(err([...lead, other, ...np]), 'act'); assert.equal(err(c.trick ? ['Mushroom says:', c.verb, ...np] : [c.verb, ...np]), c.trick ? 'real' : 'says');
    const colour = c.row[c.a].colour; assert.equal(err([...lead, c.verb, 'the', colour, 'big', 'mushroom']), 'order'); assert.equal(err([...lead, c.verb, 'the', c.tiles.find((x) => ORD.includes(x)), 'mushroom']), 'side'); assert.equal(err([...lead, c.verb, 'the', 'mushroom', 'from the left']), 'count'); assert.equal(err([c.verb, 'Mushroom says:', 'the', 'mushroom']), 'mixed');
  }
});

// ---------------------------------------------------------------- players
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length], idx = (c, words) => words.map((w) => c.tiles.indexOf(w));
const build = (g, list) => { while (g.built.length) g.key('Backspace'); for (const i of list) { const b = g.boxes[i]; g.click(b.x + b.w / 2, b.y + b.h / 2); } g.key('Space'); };
const parts = (c) => { let t = c.model.replace(/!$/, ''); t = t[0] === 'M' ? t : t[0].toLowerCase() + t.slice(1); const out = []; while (t) { const w = [...c.tiles].sort((a, b) => b.length - a.length).find((x) => t.startsWith(x)); out.push(w); t = t.slice(w.length).trim(); } return out; };
const HANDS = {
  random: { hear: (g, r) => Math.floor(r() * 7) - 1, call: (g, r) => build(g, Array.from({ length: 4 + Math.floor(r() * 4) }, () => Math.floor(r() * g.call.tiles.length))) },
  still: { hear: () => null, call: () => null },
  blind: { hear: (g, r) => Math.floor(r() * 6), call: (g, r) => build(g, idx(g.call, ['Mushroom says:', g.call.verb, 'the', pick(['big', 'small'], r), 'mushroom'])) },
  half: { hear: (g, r) => (g.q.says ? pick(S.keyFits(g.q.row, g.q.keys), r) : -1), call: (g, r) => { const m = g.call.row[g.call.a]; build(g, idx(g.call, ['Mushroom says:', g.call.verb, 'the', ...pick([[m.size], [m.colour], [m.size, m.colour]], r), 'mushroom'])); } },
  reader: { hear: (g) => (g.q.says ? means(g.q.row, g.q.np)[0] : -1), call: (g) => build(g, idx(g.call, parts(g.call))) },
};
/** One whole visit on the real board. o: hand (a player), pick: 0 short, 1 long. Gives back the result. */
function visit(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0;
  while (!g.over && guard++ < 400) {
    if (g.phase === 'start' || g.shown || g.calm > 0) { g.update(g.shown ? 9 : 0.6); continue; } if (each) each(g);
    if (g.phase === 'pick') g.key(o.long === false ? 'Digit1' : 'Digit2'); else if (g.phase === 'hear') { const a = hand.hear(g, rnd); if (a === null) g.update(60); else g.key(a < 0 ? 'Space' : 'Digit' + (a + 1)); } else { const n = g.tries; if (hand.call(g, rnd) === null || g.tries === n) g.update(95); }
  }
  assert.ok(g.over, 'the visit ends'); g.update(3); return g.done();
}
const VISITS = +process.env.VISITS || 400;
for (const level of [1, 2, 3]) test(`shroom level ${level}: guessing, standing still and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05] } : {}), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 1); assert.equal(rates.half.clean, 0);
});
test('shroom: the points, the ids and the ideas that come back', () => {
  const r = visit(HANDS.reader, prng(3), { level: 2, grade: 6 }); assert.deepEqual([r.id, r.score, r.right, r.asked, r.goal, r.clean, r.skill, r.pts], ['shroom', 8, 8, 8, true, true, true, 3 * 10 + 3 * 20 + 2 * 20]); assert.ok(r.seen.length >= 5); assert.deepEqual(r.miss, []);
  const short = visit(HANDS.reader, prng(3), { level: 2, grade: 6, long: false }); assert.ok(short.goal && short.clean && !short.skill, 'short orders: no skill star'); const helped = visit(HANDS.reader, prng(3), { level: 2, grade: 6, helper: true }); assert.ok(helped.goal && !helped.skill, 'the helper keeps the skill star for another day');
  let extra = 0, at = []; const wrong = { hear: (g) => (g.n === 1 && !g.step.extra ? (g.q.says ? -1 : 2) : HANDS.reader.hear(g)), call: HANDS.reader.call }; const w = visit(wrong, prng(4), { level: 1, grade: 6 }, (g) => { if (g.step.extra && !at.includes(g.n)) { at.push(g.n); extra += 1; } }); assert.equal(w.score, 7); assert.equal(extra, 1, 'the idea comes back once'); assert.ok(at[0] - 2 >= 2, 'at least two orders later'); assert.deepEqual(w.miss, [], 'and is mended'); assert.ok(w.goal && !w.clean); assert.equal(w.pts, 2 * 10 + 60 + 40 + 5);
  const none = visit(HANDS.still, prng(5), { level: 1 }); assert.equal(none.score, 2, 'standing still: only the two traps'); assert.ok(!none.goal && none.miss.length > 0);
  const st = { seen: r.seen, miss: [], pts: [], stars: [] }, second = visit(HANDS.reader, prng(3), { level: 2, grade: 6, st }); assert.ok(second.seen.filter((x) => r.seen.includes(x)).length < r.seen.length, 'the next visit brings other ways of saying it');
});
test('shroom: one mistake in her own order can be mended, a second one ends it with a model', () => {
  for (const mend of [true, false]) { let k = 0; const hand = { hear: HANDS.reader.hear, call: (g) => { k += 1; if (g.tries === 0 && g.n === 6 || !mend && g.n === 6) build(g, idx(g.call, ['Mushroom says:', g.call.verb, 'the', 'mushroom'])); else HANDS.reader.call(g); } }, r = visit(hand, prng(6), { level: 1 }); assert.equal(r.score, mend ? 8 : 7); assert.ok(r.goal && !r.clean); assert.equal(k, 3); assert.equal(r.pts, 3 * 10 + 60 + 20 + (mend ? 10 : 0)); }
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: S.LEVELS, st: lvOf({}, 'shroom', 3), ...o });
for (const how of ['keys', 'finger']) test(`shroom: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of [1, 2, 3]) for (const grade of BAND) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade }), 'shroom', lv), tap = (b) => g.click(b.x + b.w / 2, b.y + b.h / 2); let tries = 0, guard = 0;
    run(g, 0.2); g.key('Digit1'); assert.ok(g.card.open && g.phase === 'start', 'nothing moves under the card'); run(g, 0.4); assert.ok(frame(g).join(' ').includes(S.LEVELS[level - 1].en)); g.key('Digit3'); assert.ok(g.card.open); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); run(g, 0.7); assert.ok(g.step.trial, 'one try without points');
    while (!g.over && guard++ < 60) {
      const words = frame(g, guard).join(' '); assert.ok(g.info().includes('/8'));
      if (g.phase === 'hear') { assert.equal(lastSaid(), clean(g.q.text)); for (const w of g.q.text.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); if (g.step.trial) tries += 1; const a = g.q.says ? g.q.a : -1, bad = guard === 4; if (how === 'keys') g.key(a < 0 && !bad ? 'Digit0' : 'Digit' + ((bad ? (a + 2) % 6 : a) + 1)); else if (a < 0 && !bad) g.click(280, 480); else g.click(52 + (bad ? (a + 2) % 6 : a) * 91, 300); assert.equal(g.shown.ok, !bad); for (const t of [0.1, 0.5, 0.9]) { run(g, 0.3); frame(g, guard + t); } }
      else if (g.phase === 'pick') { if (how === 'keys') g.key('Digit' + (1 + guard % 2)); else g.click(guard % 2 ? 150 : 400, 430); assert.equal(g.phase, 'hear'); }
      else { for (const b of g.boxes) assert.ok(b.h >= 44 && b.w >= 44 && b.x >= 8 && b.x + b.w <= 552 && b.y + b.h <= 545, 'a tile a finger can press'); for (const [i, b] of g.boxes.entries()) for (const d of g.boxes.slice(i + 1)) assert.ok(b.x + b.w <= d.x + 0.01 || d.x + d.w <= b.x + 0.01 || b.y + b.h <= d.y || d.y + d.h <= b.y, 'tiles side by side');
        const list = idx(g.call, parts(g.call)), wrong = g.n === 6 && g.tries === 0; for (const i of wrong ? list.filter((x) => g.call.tiles[x] !== 'the') : list) { if (how === 'finger') tap(g.boxes[i]); else { let k = 0; while (g.boxes[g.sel].row !== g.boxes[i].row) g.key(g.boxes[g.sel].row < g.boxes[i].row ? 'ArrowDown' : 'ArrowUp'); while (g.sel !== i && k++ < 40) g.key(g.sel < i ? 'ArrowRight' : 'ArrowLeft'); assert.equal(g.sel, i); g.key('Enter'); } } frame(g, guard);
        if (how === 'keys') g.key('Space'); else g.click(480, 320); assert.equal(g.shown.ok, !wrong, g.res && g.res.line); run(g, 0.7); assert.ok(frame(g, guard).join(' ').includes(g.res.line.split(' ')[0])); if (wrong) { run(g, 9); assert.ok(g.built.length && !g.shown, 'her words are still there'); while (g.built.length) if (how === 'keys') g.key('Backspace'); else g.click(100, 320); } }
      while (g.shown) run(g, 0.2); run(g, 0.6);
    }
    assert.equal(tries, 1); run(g, 1.6); assert.ok(frame(g).includes('8 / 8') || frame(g).includes('7 / 8')); run(g, 1.2); const r = g.done(); assert.equal(r.level, level); assert.ok(r.goal && !r.helper);
  }
});
test('shroom: a double press answers once, the quiet time is long enough to read, a visit lasts three to eight minutes', () => {
  const g = deepGame(prng(8), { level: 1 }); run(g, 0.7); const a = g.q.says ? g.q.a + 1 : 0; g.key('Digit' + a); g.key('Digit' + a); run(g, 1.3); g.key('Digit' + a); g.key('Digit1'); run(g, 0.1); assert.equal(g.n, 1, 'the second press answers nothing'); assert.ok(!g.shown); run(g, 0.5); assert.ok(g.quiet >= g.q.text.split(' ').length * 0.45 + 1); const left = g.left; run(g, g.quiet - 0.1); assert.equal(g.left, left, 'the clock waits');
  for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 12; i++) { const h = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8 }); let sec = 0; const pass = (t) => { sec += t; run(h, t, 0.1); }; while (!h.over) { if (h.phase === 'start' || h.shown || h.calm > 0) { pass(0.2); continue; } if (h.phase === 'pick') { pass(2.5); h.key('Digit2'); } else if (h.phase === 'hear') { pass(h.q.text.split(' ').length * 0.65 + 4); if (!h.shown) h.key(h.q.says ? 'Digit' + (h.q.a + 1) : 'Space'); assert.ok(!h.shown || h.shown.pick !== -1 || !h.q.says, 'a slow reader is in time'); } else { const w = parts(h.call); pass(h.call.ask.split(' ').length * 0.65 + 5 + w.length * 2.5); build(h, idx(h.call, w)); } } sum += sec; } const min = sum / 12 / 60; if (process.env.VISITS) console.log('minutes', level, min.toFixed(1)); assert.ok(min > 2.2 && min < 8, `level ${level}: ${min.toFixed(1)} minutes`); }
});
test('shroom: leaving in the middle keeps nothing, leaving at the score keeps it; R reads again; the guest is told where the prize is', () => {
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); const lv = lvl(1);
  { const g = withLevel(deepGame(prng(2), lv), 'shroom', lv); run(g, 0.2); ar.game = g; ar.key('KeyR'); assert.equal(lastSaid(), clean(g.q.text)); ar.key('Escape'); assert.equal(out[0], null); }
  { const g = withLevel(deepGame(prng(2), lv), 'shroom', lv); let k = 0; while (!g.over && k++ < 300) { if (g.phase === 'start' || g.shown || g.calm > 0) g.update(g.shown ? 9 : 0.6); else if (g.phase === 'pick') g.key('Digit1'); else if (g.phase === 'hear') g.key(g.q.says ? 'Digit' + (g.q.a + 1) : 'Space'); else HANDS.reader.call(g); } ar.game = g; ar.key('Escape'); assert.equal(out[1].score, 8); assert.equal(out[1].level, 1); const p = {}; assert.equal(finish(p, 'shroom', 3, 1, out[1]).opened, 2); }
  const g = deepGame(prng(1), { level: 1, guest: true }); assert.ok(g.help.includes('Trò khách')); assert.ok(g.help.length < 330 && g.learn === 'listening' && g.tap);
});
