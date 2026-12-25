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

test('shroom: the rows of the levels, the names and the words', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 6); assert.equal(PRIZES.shroom.score, S.NEED); assert.equal(PRIZES.shroom.of, S.ROUNDS); assert.ok(S.HELPER.en && S.HELPER.vi); });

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

// ================================================================ levels 4-6: answers with more than one mushroom
const V = '(touch|jump on)', VING = '(touching|jumping on)', VED = '(touched|jumped on)', sort = (l) => [...l].sort((a, b) => a - b), same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const choose = (l, n) => (n === 0 ? [[]] : l.flatMap((x, i) => choose(l.slice(i + 1), n - 1).map((r) => [x, ...r]))), low = (s) => s[0].toLowerCase() + s.slice(1);
/** The one mushroom of a job. before: the mushroom of the job before; hop: where the animal has gone. */
function oneOf(row, np, before, hop) {
  let q; if ((q = /^the next one to the (left|right)$/.exec(np))) return before + (q[1] === 'left' ? -1 : 1); if (/^its new mushroom$|^the mushroom it has landed on$/.test(np)) return hop.to; if (/^its old mushroom$|^the mushroom it has just left$/.test(np)) return before;
  if ((q = /^the (\w+)'s mushroom$/.exec(np))) return row.findIndex((m) => m.animal === q[1]); const l = means(row, np); assert.equal(l.length, 1, np); return l[0];
}
/** Every right set for "every small mushroom except …": the second reader's own reading. */
function setsOf(row, np) {
  const is = (i, w) => (COL.includes(w) ? row[i].colour === w : ['big', 'small'].includes(w) ? row[i].size === w : S.POSES.includes(w) ? row[i].pose === w : assert.fail('word ' + w)), with1 = (w) => ALL.filter((i) => is(i, w)), beast = (a) => row.findIndex((m) => m.animal === a); let q;
  if ((q = /^the (\w+) mushroom or the (\w+) one, but not both$/.exec(np)) || (q = /^either the (\w+) mushroom or the (\w+) one$/.exec(np))) { for (const w of [q[1], q[2]]) assert.equal(with1(w).length, 1, np); return [with1(q[1]), with1(q[2])]; }
  if ((q = /^one of the (\w+) mushrooms$/.exec(np))) return choose(with1(q[1]), 1); if ((q = /^just two of the (\w+) mushrooms$/.exec(np))) return choose(with1(q[1]), 2); if ((q = /^all but one of the (\w+) mushrooms$/.exec(np))) return choose(with1(q[1]), with1(q[1]).length - 1);
  if ((q = /^the two mushrooms next to the (\w+)$/.exec(np))) { const at = beast(q[1]); assert.ok(at > 0 && at < 5); return [[at - 1, at + 1]]; } if ((q = /^every mushroom between the (\w+) and the (\w+)$/.exec(np))) { const [a, b] = sort([beast(q[1]), beast(q[2])]); return [ALL.filter((i) => i > a && i < b)]; }
  if ((q = /^none of the (\w+) mushrooms, but all of the others$/.exec(np))) return [ALL.filter((i) => !is(i, q[1]))]; if ((q = /^every mushroom that is neither (\w+) nor (\w+)$/.exec(np))) return [ALL.filter((i) => !is(i, q[1]) && !is(i, q[2]))];
  if ((q = /^every (\w+) mushroom and the (\w+)'s mushroom too, but no others$/.exec(np))) return [sort([...with1(q[1]), beast(q[2])])]; if ((q = /^all the (\w+) mushrooms, but not the (\w+) one$/.exec(np))) { const out = with1(q[1]).filter((i) => is(i, q[2])); assert.equal(out.length, 1, 'one like that: ' + np); return [with1(q[1]).filter((i) => i !== out[0])]; }
  q = /^every (?:(\w+) )?mushroom(.*)$/.exec(np); assert.ok(q, np); let l = q[1] ? with1(q[1]) : [...ALL], m; const rest = q[2].trim(); if (!rest) return [l]; if (rest === 'without an animal') return [l.filter((i) => !row[i].animal)]; if ((m = /^that isn't (\w+)( and has no animal)?$/.exec(rest))) return [l.filter((i) => !is(i, m[1]) && !(m[2] && row[i].animal))];
  m = /^except (.*)$/.exec(rest); assert.ok(m, np); for (const x of m[1].split(' and ')) { const z = /^the one with the (\w+)$/.exec(x), c = /^the (\w+) one$/.exec(x), out = z ? [beast(z[1])] : l.filter((i) => is(i, c[1])); assert.equal(out.length, 1, x); assert.ok(l.includes(out[0]), 'it is one of them: ' + x); l = l.filter((i) => i !== out[0]); } return [l];
}
/** Reads a whole order: { ways: every right answer, ordered: the order counts, verbs }. */
function readOrder(row, text, hop = null) {
  const says = /^(Quick! |Now )?Mushroom says: /.test(text), s = low(text.replace(/^(Quick!|Now) /, '').replace(/^(Mushroom|Clover|The \w+) says: /, '').replace(/^please /i, '').replace(/!$/, '')), many = (x, go = true) => { const q = new RegExp(`^${V} (.*)$`).exec(low(x)); assert.ok(q, x); return { ordered: false, says, ways: !says || !go ? [[]] : setsOf(row, q[2]), verbs: [q[1]] }; }, is = (r) => new RegExp('^' + r + '$').exec(s); let q;
  const there = (a) => row.some((m) => m.animal === a), big = row.filter((m) => m.size === 'big').length;
  if ((q = is('if there is a (\\w+) in the row, stay still! If not, (.*)'))) return many(q[2], !there(q[1])); if ((q = is('if there is a (\\w+) in the row, (.*)! Otherwise, stay still'))) return many(q[2], there(q[1])); if ((q = is('if there is a (\\w+) in the row, (.*)'))) return many(q[2], there(q[1])); if ((q = is('unless there is a (\\w+) in the row, (.*)'))) return many(q[2], !there(q[1])); if ((q = is('if there are (more|fewer) big mushrooms than small ones, (.*)'))) { assert.ok(big !== 3); return many(q[2], q[1] === 'more' ? big > 3 : big < 3); }
  const ing = (v) => (v === 'touching' ? 'touch' : 'jump on'), ed = (v) => (v === 'touched' ? 'touch' : 'jump on'), jobs = (...l) => { let at = -1; const path = l.map(([, np]) => (at = oneOf(row, np, at, hop))); return { ordered: true, says, ways: says ? [path] : [[]], verbs: l.map(([v]) => v) }; };
  if ((q = is(`finish with (.*)! Before that, ${V} (.*) and then ${V} (.*)`))) return jobs([q[2], q[3]], [q[4], q[5]], ['', q[1]]); if ((q = is(`before you ${V} (.*), do two jobs: ${V} (.*) and then ${V} (.*)`))) return jobs([q[3], q[4]], [q[5], q[6]], [q[1], q[2]]); if ((q = is(`before ${VING} (.*), ${V} (.*), but start with (.*)`))) return jobs(['', q[5]], [q[3], q[4]], [ing(q[1]), q[2]]);
  if ((q = is(`${V} (.*) after ${VING} (.*), and finish with (.*)`))) return jobs([ing(q[3]), q[4]], [q[1], q[2]], ['', q[5]]); if ((q = is(`once you have ${VED} (.*), ${V} (.*), but start with (.*)`))) return jobs(['', q[5]], [ed(q[1]), q[2]], [q[3], q[4]]); if ((q = is(`${V} (.*) and then ${V} (.*), but first ${V} (.*)`))) return jobs([q[5], q[6]], [q[1], q[2]], [q[3], q[4]]);
  if ((q = is(`${V} (.*), but first ${V} (.*)`))) return jobs([q[3], q[4]], [q[1], q[2]]); if ((q = is(`${V} (.*) after you have ${VED} (.*)`))) return jobs([ed(q[3]), q[4]], [q[1], q[2]]); if ((q = is(`${V} (.*), but not until you have ${VED} (.*)`))) return jobs([ed(q[3]), q[4]], [q[1], q[2]]); if ((q = is(`before you ${V} (.*), ${V} (.*)`))) return jobs([q[3], q[4]], [q[1], q[2]]); if ((q = is(`before ${VING} (.*), ${V} (.*)`))) return jobs([q[3], q[4]], [ing(q[1]), q[2]]);
  if ((q = is(`after you ${V} (.*), ${V} (.*)`)) || (q = is(`${V} (.*), (?:and )?then ${V} (.*)`))) return jobs([q[1], q[2]], [q[3], q[4]]); if ((q = is(`as soon as you have ${VED} (.*), ${V} (.*)`))) return jobs([ed(q[1]), q[2]], [q[3], q[4]]); if ((q = is(`${V} (the .*)`)) && !/ or the | two mushrooms /.test(q[2])) return jobs([q[1], q[2]]); return many(s);
}
const groups = (level, grade) => { const F = S.bigFrames(level, grade); return [...F.short, ...F.long, ...(level === 4 ? F.hops : []), ...(level === 6 ? [...F.king, ...F.single] : [])]; };
/** Checks one order against the second reader. */
function checked(q) {
  const r = readOrder(q.row, q.text, q.hop), mine = !q.says ? [[]] : q.kind === 'steps' ? [q.path] : q.good; assert.deepEqual([...mine].map(String).sort(), r.ways.map(String).sort(), `${q.text} ${JSON.stringify(q.row)}`); assert.equal(r.says, q.says, q.text); goodLine(q.text, 142);
  for (const w of r.ways) assert.ok(S.bigRight(q, r.ordered ? w : [...w].reverse()), q.text); if (q.says && q.kind === 'set') assert.ok(q.good.every((g) => g.length <= S.SETSIZE) && new Set(q.good.map(String)).size === q.good.length); return r;
}
/** Every mistake a child can make has a line, and the words it shows stand in the sentence. */
function mistakes(q, rnd) {
  const tries = [[], [0], [5], [0, 1, 2, 3, 4, 5], ...Array.from({ length: 12 }, () => ALL.filter(() => rnd() < 0.4).sort(() => rnd() - 0.5))]; if (q.kind === 'steps') tries.push(q.path.slice(0, 1), [...q.path].reverse()); else for (const g of q.good) tries.push(g.slice(1), [...g, ...ALL.filter((i) => !g.includes(i)).slice(0, 1)]);
  for (const l of tries) if (!S.bigRight(q, l)) { const r = S.bigReason(q, l); goodLine(r.line, 74); assert.ok(r.mark && q.text.toLowerCase().includes(r.mark.toLowerCase()), `"${r.mark}" is not in: ${q.text}`); const k = S.firstWrong(q, l); assert.ok(k >= -1 && k < Math.max(1, l.length)); if (k >= 0 && q.says && q.kind === 'set') assert.ok(!q.good.some((g) => g.includes(l[k])), 'he is thrown off a wrong one'); }
}
for (const level of [4, 5, 6]) test(`shroom level ${level}: every order means the same to a second reader; key words in the order of the words never do it; every mistake has its words`, () => {
  const rnd = prng(level * 131), texts = new Set(); let stay = 0;
  for (const grade of BAND) for (const id of groups(level, grade)) for (let k = 0; k < 24; k++) {
    const q = S.makeBig({ level, grade, ids: [id], says: k % 4 > 0, want: k % 3 ? 'go' : '', rnd }); assert.equal(q.id, id); texts.add(q.text); checked(q); if (k < 8) mistakes(q, rnd); for (const w of S.bigMarks(q)) assert.ok(q.text.toLowerCase().includes(w.toLowerCase()), `help "${w}": ${q.text}`); if (!q.says && q.who) assert.ok(q.text.includes(q.who + ' says: '), q.text); if (q.says && q.good && !q.good[0].length) stay += 1;
    if (q.says && q.kind === 'steps') { const key = S.keyPath(q.row, q.jobs); assert.ok(!key || !same(key, q.path), 'the key words are enough: ' + q.text); assert.equal(q.parts.length, q.king ? 3 : S.bigFrames(6, grade).single.includes(id) ? 1 : 2); } if (q.says && q.kind === 'set' && q.good[0].length) for (const l of S.keySets(q.row, q.keys)) assert.ok(!q.good.some((g) => same(g, l)), 'the key words are enough: ' + q.text);
  }
  assert.ok(texts.size > (level > 4 ? 380 : 300), String(texts.size)); if (level > 4) assert.ok(stay > 5, 'sometimes there is nothing to do');
  for (const grade of BAND) { const q = S.makeBig({ grade, ids: S.FIRST[level], level, easy: true, rnd }); checked(q); assert.ok(q.text.split(' ').length <= 17, 'an easy first try: ' + q.text); }
});
test('shroom level 4 in grades 6 and 7: no "please" (neither in an order nor in a trap), and never as long as in grade 8', () => {
  const rnd = prng(77), F = S.bigFrames(4, 6), lens = (grade, level) => { const out = []; for (const id of [...F.short, ...F.long]) for (let k = 0; k < 60; k++) { const q = S.makeBig({ level, grade, ids: [id], says: k % 3 > 0, rnd }); if (level === 4) { assert.ok(!/please/i.test(q.text), q.text); assert.ok(q.body.length <= 82, q.body); } out.push(q.body.length); } return out.sort((a, b) => a - b); };
  for (const grade of [6, 7]) assert.ok(lens(grade, 4)[150] < lens(grade, 0)[150], 'shorter than before'); const all = new Set(); for (let k = 0; k < 300; k++) all.add(S.makeBig({ level: 4, grade: 6, ids: F.long, says: k % 2 > 0, rnd }).text.replace(/ (the|touch|jump|before|after) .*/i, '')); assert.ok(all.has('Quick! Mushroom says:') && all.has('Quick!'), 'orders and traps begin alike: ' + [...all].slice(0, 9)); assert.ok(S.makeBig({ level: 4, grade: 8, ids: S.bigFrames(4, 8).long, rnd }).text);
});
test('shroom: in the middle the animal hops, comes or goes, or the king sneezes; the sentence stays and the answer is another one', () => {
  const rnd = prng(21); for (const grade of BAND) for (let k = 0; k < 40; k++) {
    const F4 = S.bigFrames(4, grade), F5 = S.bigFrames(5, grade), F6 = S.bigFrames(6, grade), h = S.makeBig({ grade, ids: [F4.hops[k % F4.hops.length]], rnd }); checked(h); assert.ok(h.hop.from !== h.hop.to && !h.row[h.hop.to].animal && h.row[h.hop.from].animal === h.hop.animal); assert.equal(h.path[1], /new|landed on/.test(h.text) ? h.hop.to : h.hop.from);
    for (const [ids, twist] of [[[F5.visits[k % F5.visits.length]], 'visit'], [[F6.sized[k % F6.sized.length]], 'sneeze']]) { const q = S.makeBig({ grade, ids, twist, want: '', rnd }), n = q.turn.next; checked(q); checked(n); assert.equal(n.text, q.text); mistakes(n, rnd); assert.ok(!n.good.some((g) => q.good.some((x) => same(x, g))), 'the first answer is wrong now: ' + q.text); goodLine(S.TURNS[q.turn.type](q.turn.animal), 60); const moved = ALL.filter((i) => q.row[i].size !== n.row[i].size || q.row[i].animal !== n.row[i].animal); assert.equal(moved.length, twist === 'visit' ? 1 : 6); if (twist === 'visit') { assert.equal(moved[0], q.turn.at); assert.equal(q.turn.type === 'come' ? n.row[moved[0]].animal : q.row[moved[0]].animal, q.turn.animal); } }
  }
});
test('shroom: the plan of a visit in levels 4-6: two traps, never first, never the great order; two calls, one of them a trick', () => {
  const rnd = prng(31); for (const level of [4, 5, 6]) for (const grade of BAND) for (let i = 0; i < 100; i++) { const all = S.bigPlan(level, grade, (l) => l, rnd), bonus = all.filter((x) => x.bonus), p = all.filter((x) => !x.bonus), heard = p.filter((x) => x.kind !== 'call'), calls = p.filter((x) => x.kind === 'call'); assert.equal(bonus.length, 1, 'one order more, for points only'); assert.ok(bonus[0].says && bonus[0].extra && bonus[0].twist); if (level < 6) assert.notEqual(bonus[0].ids[0], heard.find((x) => x.twist).ids[0], 'the surprise is told the other way'); assert.equal(p.length, 8); assert.equal(heard.length, 6); assert.equal(heard.filter((x) => !x.says).length, S.TRAPS); assert.ok(p[0].says && p[0].kind === 'hear'); assert.equal(calls.filter((x) => x.trick).length, 1); assert.equal(heard.filter((x) => x.twist).length, 1); assert.ok(heard.find((x) => x.twist).says); if (level === 6) assert.ok(p[5].king && p[5].says); else assert.ok(heard.filter((x) => x.kind === 'pick').length >= S.LONG_NEED + 1, 'one long order may go wrong'); for (const x of heard) assert.ok(x.ids.length && x.ids.every((id) => typeof id === 'string')); }
});
/** Who moves in an order she has built: read from the English alone. */
function readCall(c, words) {
  const s = words.filter((w) => w !== 'Mushroom says:').join(' '); let q; const is = (i, w) => (COL.includes(w) ? c.row[i].colour === w : c.row[i].size === w);
  if (c.kind === 'two') { const at = (np) => oneOf(c.row, np, -1, null); if ((q = new RegExp(`^before you ${V} (the .*) ${V} (the .*)$`).exec(s)) || (q = new RegExp(`^${V} (the .*) (?:but first|after you) ${V} (the .*)$`).exec(s))) return [[q[3], at(q[4])], [q[1], at(q[2])]]; q = new RegExp(`^after you ${V} (the .*) ${V} (the .*)$`).exec(s) || new RegExp(`^${V} (the .*) (?:then|before you) ${V} (the .*)$`).exec(s); assert.ok(q, s); return [[q[1], at(q[2])], [q[3], at(q[4])]]; }
  const except = /except (.*?)( dance| jump| sit down)?$/.exec(s), who = except && except[1].replace(/^the /, ''), adj = (/^(?:touch|jump on) (?:every|both) (.*?) ?mushrooms?/.exec(s) || /everyone on a (.*?) ?mushroom/.exec(s) || ['', ''])[1].split(' ').filter(Boolean); let l = ALL.filter((i) => adj.every((w) => is(i, w))); if (/with an animal/.test(s)) l = l.filter((i) => c.row[i].animal);
  if (who) { const z = /^one with the (\w+)$/.exec(who), o = /^(\w+) one$/.exec(who), out = z ? c.row.findIndex((m) => m.animal === z[1]) : o ? l.find((i) => is(i, o[1])) : c.friends.indexOf(who); l = l.filter((i) => i !== out); } return l;
}
test('shroom: her own orders in levels 4-6: two jobs, a group of mushrooms, the ring of friends; every one is judged for the right reason', () => {
  const rnd = prng(41), line = (r) => { goodLine(r.line, 92); return r; };
  for (const level of [4, 5, 6]) for (let i = 0; i < 80; i++) {
    const grade = BAND[i % 2], trick = i % 4 > 1, c = S.makeBigCall({ level, grade, trick, nth: i % 3 % 2, rnd }), lead = trick ? [] : ['Mushroom says:'], ok = (w) => line(S.judgeBig(c, w)), err = (w) => { const r = ok(w); assert.ok(!r.ok, w.join(' ')); return r.err; }; goodLine(c.ask, 118); goodLine(c.model, 122); assert.equal(new Set(c.tiles).size, c.tiles.length); assert.ok(c.right.every((w) => c.tiles.includes(w))); assert.ok(ok(c.right).ok, c.model); assert.equal(err(trick ? ['Mushroom says:', ...c.right] : c.right.slice(1)), trick ? 'real' : 'says'); assert.ok(!ok([]).ok); const body = c.right.slice(lead.length), other = (l, v) => l.find((x) => x !== v && c.tiles.includes(x));
    if (level === 4) {
      assert.deepEqual(readCall(c, c.right), c.verbs.map((v, k) => [v, c.path[k]]), c.model); const [p, q] = c.names, [v, w] = c.verbs, say = (...x) => [...lead, ...x]; assert.equal(err(say(v, p)), 'jobs'); assert.equal(err(say(v, p, w, q)), 'link'); assert.equal(err(say('before you', v, p, w, q)), 'turned', 'the wrong one first'); assert.equal(err(say(v, p, 'then', w, q)), 'use'); assert.equal(err(say('after you', w, p, v, q)), 'act'); assert.equal(err(say(v, c.names[2], 'then', w, q)), 'many'); assert.equal(err(say(v, 'then', w, q)), 'noun'); assert.equal(err(say(v, c.names[3], 'then', w, q)), 'wrong'); assert.equal(err(say('before you', v, p, 'then', w, q)), 'mixed');
      for (const [open, link] of [['before you', ''], ['after you', ''], ['', 'then'], ['', 'but first'], ['', 'before you'], ['', 'after you']]) for (const [a, b] of [[p, q], [q, p]]) { const a1 = a === p ? v : w, b1 = b === p ? v : w, x = say(...[open, a1, a, link, b1, b].filter(Boolean)), r = ok(x), use = (open || link).startsWith(c.use); assert.equal(r.ok, use && same(readCall(c, x).map((y) => y[1]), c.path), x.join(' ')); }
    } else {
      assert.deepEqual(readCall(c, c.right), c.stars, c.model); const ways = level === 5 ? S.manyWays(c.row, c.tiles) : S.ringWays(c); assert.ok(ways.length > 8);
      for (const w of ways) { const x = level === 5 ? [...lead, c.verb, ...w.words] : [...lead, ...w.words, c.verb], r = ok(x), l = readCall(c, x); assert.deepEqual(w.hits, l, x.join(' ')); assert.equal(r.ok, same(l, c.stars), x.join(' ')); if (w.n < 2) assert.ok(!r.ok, 'one word must not be enough: ' + x.join(' ')); }
      const v2 = other(level === 5 ? S.VERBS : S.ACTS, c.verb); assert.equal(err(c.right.map((w) => (w === c.verb ? v2 : w))), 'act'); assert.equal(err(c.right.filter((w) => w !== c.verb)), 'verb'); if (level === 6) { assert.equal(err([...lead, ...body.slice(1)]), 'who'); assert.ok(ok([...lead, c.verb, ...body.slice(0, -1)]).ok, 'the verb may stand first too'); assert.equal(c.friends.length, 6); assert.ok(c.row.every((m) => !m.animal)); } else { assert.equal(err([...lead, c.verb, ...body.slice(2)]), 'det'); assert.equal(err([...lead, c.verb, 'every', 'mushrooms']), 'number'); assert.equal(err([...lead, c.verb, 'both', 'mushroom']), 'number'); }
    }
    for (let k = 0; k < 6; k++) line(S.judgeBig(c, [...c.tiles].sort(() => rnd() - 0.5).slice(0, 2 + Math.floor(rnd() * 8))));      // nonsense: always a clear line, never a crash
  }
});

// ---------------------------------------------------------------- players of levels 4-6
const shuffle = (a, r) => a.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]), put = (g, words) => { while (g.built.length) g.key('Backspace'); for (const w of words) { const b = g.boxes[g.call.tiles.indexOf(w)]; g.click(b.x + b.w / 2, b.y + b.h / 2); } g.key('Space'); };
const BIG_HANDS = {
  random: { hear: (g, r) => (r() < 0.15 ? [] : g.many ? ALL.filter(() => r() < 0.4) : [Math.floor(r() * 6), Math.floor(r() * 6)]), call: (g, r) => put(g, shuffle(g.call.tiles, r).slice(0, 4 + Math.floor(r() * 4))) },
  still: { hear: () => null, call: () => null },
  blind: { hear: (g, r) => (g.many ? shuffle(ALL, r).slice(0, 1 + Math.floor(r() * 3)) : shuffle(ALL, r).slice(0, 2)), call: (g, r) => put(g, g.call.kind === 'two' ? ['Mushroom says:', g.call.verbs[0], g.call.names[Math.floor(r() * 4)], 'then', g.call.verbs[1], g.call.names[Math.floor(r() * 4)]] : g.call.kind === 'many' ? ['Mushroom says:', g.call.verb, 'every', pick(['big', 'small'], r), 'mushroom'] : ['Mushroom says:', 'everyone', 'on a', pick(['big', 'small'], r), 'mushroom', g.call.verb]) },
  half: {      // she knows "Mushroom says", colours, sizes and animals, and does what she knows in the order of the words
    hear: (g, r) => { const q = g.q; if (!q.says) return []; if (q.kind === 'set') return pick(S.keySets(q.row, q.keys), r) || [Math.floor(r() * 6)]; return q.jobs.map((j) => { const l = Object.keys(j.keys).length ? S.keyFits(q.row, j.keys) : ALL; return pick(l.length ? l : ALL, r); }); },
    call: (g, r) => { const c = g.call, lead = c.trick ? [] : ['Mushroom says:'], m = c.row[(c.stars || [0])[0]], w = pick([[m.size], [m.colour]], r).filter((x) => c.tiles.includes(x)); put(g, c.kind === 'two' ? [...lead, c.verbs[0], c.names[0], pick(['then', 'but first'], r), c.verbs[1], c.names[1]] : c.kind === 'many' ? [...lead, c.verb, 'every', ...w, 'mushroom'] : [...lead, 'everyone', ...(w.length ? ['on a', ...w, 'mushroom'] : []), c.verb]); },
  },
  reader: { hear: (g) => readOrder(g.q.row, g.q.text, g.q.hop).ways[0], call: (g) => put(g, g.call.right) },
};
/** Presses an answer as far as the board takes it now. */
function answer(g, list) { if (!g.many) { if (!list.length) g.key('Digit0'); else while (!g.going && g.lock <= 0 && g.phase === 'hear' && g.list.length < list.length && !g.shown) g.key('Digit' + (list[g.list.length] + 1)); if (list.length && !g.going && g.lock <= 0 && g.list.length >= list.length) g.key('Digit0'); return; } for (const i of list) g.key('Digit' + (i + 1)); g.key(list.length ? 'Space' : 'Digit0'); }
function visitBig(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0, plan = null, key = null;
  while (!g.over && guard++ < 900) {
    if (g.phase === 'start' || g.shown || g.calm > 0 || g.going || g.lock > 0) { g.update(g.shown ? 9 : 0.6); continue; } if (each) each(g);
    if (g.phase === 'pick') g.key(o.long === false ? 'Digit1' : 'Digit2'); else if (g.phase === 'hear') { if (key !== g.q) { key = g.q; plan = hand.hear(g, rnd); } if (plan === null) g.update(60); else { answer(g, plan); g.update(0.2); } } else { const n = g.tries; if (hand.call(g, rnd) === null || g.tries === n) g.update(95); }
  }
  assert.ok(g.over, 'the visit ends'); run(g, 9, 0.3); return g.done();
}
for (const level of [4, 5, 6]) test(`shroom level ${level}: guessing, standing still and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visitBig(BIG_HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05] } : {}), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 1); assert.equal(rates.half.clean, 0); assert.ok(rates.half.skill < 0.1, 'the skill star needs the English');
});
test('shroom: a careful child of levels 4-6 (slow, not perfect) reaches the goal in 85% of her visits, is never late, and plays about four minutes, never eight', () => {
  for (const level of [4, 5, 6]) for (const grade of BAND) {
    const n = +process.env.CAREFUL || 60; let won = 0, sum = 0, late = 0, twists = 0, stay = 0, most = 0;
    for (let i = 0; i < n; i++) {
      const rnd = prng(level * 1000 + grade * 100 + i * 7), g = deepGame(rnd, { level, grade, first: i % 3 === 0 }); let sec = 0, seenTurn = null, key = null, fault = false; const pass = (t) => { for (let u = 0; u < t; u += 0.1) { g.update(0.1); sec += 0.1; if (g.over) return; } }, read = (s) => s.split(' ').length * (grade >= 8 ? 0.5 : 0.6), wait = () => { let k = 0; while ((g.shown || g.calm > 0 || g.going || g.lock > 0) && k++ < 400) pass(0.1); };
      pass(0.1);
      while (!g.over) {
        wait(); if (g.over) break; if (g.phase === 'pick') { pass(2.5); g.key('Digit2'); continue; }
        if (g.phase === 'hear') {
          const again = g.q === key || g.list.length > 0; if (g.turned && seenTurn !== g.turn) { seenTurn = g.turn; twists += 1; pass(1.6); } if (!again) { key = g.q; fault = rnd() < (g.q.king ? 0.25 : 0.11); if (g.q.says && g.q.good && !g.q.good[0].length) stay += 1; pass((g.turned && g.many ? 0.5 : 1) * read(g.q.text) + 2 + rnd() * 2); }
          if (g.shown || g.going) { late += 1; continue; } let l = [...readOrder(g.q.row, g.q.text, g.q.hop).ways[0]]; if (fault) l = l.length ? (l.length > 1 && rnd() < 0.5 ? (g.q.kind === 'steps' ? [...l].reverse() : l.slice(1)) : l.map((x) => (x + 1) % 6)) : [2]; if (g.many) { for (const x of l) { pass(0.7 + rnd() * 0.5); if (g.going) { late += 1; break; } g.key('Digit' + (x + 1)); } pass(0.6); if (!g.going) g.key(l.length ? 'Space' : 'Digit0'); } else { const now = g.list.length; pass(0.6 + rnd() * 0.6); if (g.going) late += 1; else if (l.length > now) g.key('Digit' + (l[now] + 1)); else g.key('Digit0'); } continue;
        }
        const words = g.call.right, bad = rnd() < (g.tries ? 0.15 : 0.35); pass((g.tries ? 0.5 : 1) * read(g.call.ask) + 4); while (g.built.length) { pass(0.3); g.key('Backspace'); } const list = bad ? words.filter((w, k) => k !== 1 + Math.floor(rnd() * (words.length - 1))) : words; for (const w of list) { pass(1.4 + rnd()); if (g.shown) break; const b = g.boxes[g.call.tiles.indexOf(w)]; g.click(b.x + 9, b.y + 9); } if (!g.shown) { pass(1); g.key('Space'); } assert.ok(!g.res || g.res.err !== 'late', 'there is time enough for her order');
      }
      won += g.result.goal ? 1 : 0; sum += sec; most = Math.max(most, sec);
    }
    const min = sum / n / 60; if (process.env.VISITS || process.env.CAREFUL) console.log(`level ${level} grade ${grade}: goal ${(won / n * 100).toFixed(0)}%, ${min.toFixed(1)} minutes (longest ${(most / 60).toFixed(1)}), late ${late}, twists ${(twists / n).toFixed(2)}, stay still ${(stay / n).toFixed(2)}`);
    assert.ok(won / n >= 0.85, `level ${level} grade ${grade}: ${won / n}`); assert.ok(min >= 3.9 && min < 6.6 && most < 480, `minutes ${min} ${most}`); assert.equal(late, 0, 'never late'); assert.ok(twists / n > 0.99, 'she meets the surprise in every visit');
  }
});
test('shroom: points, stars, ids and the ideas that come back in levels 4-6', () => {
  for (const level of [4, 5, 6]) {
    const r = visitBig(BIG_HANDS.reader, prng(3), { level, grade: 6 }); assert.deepEqual([r.id, r.score, r.right, r.asked, r.goal, r.clean, r.skill, r.helper, r.pts], ['shroom', 8, 8, 8, true, true, true, false, (level === 6 ? 2 * 10 + 2 * 20 + 10 + 30 + 40 : 3 * 10 + 3 * 20 + 40) + 2 * 5 + 10]); assert.equal(r.miss.length, 0); assert.ok(r.seen.length >= 5 && r.seen.every((id) => /^[a-z]\d$/.test(id)));
    const short = visitBig(BIG_HANDS.reader, prng(3), { level, grade: 6, long: false }); assert.equal(short.skill, level === 6); assert.ok(short.clean); const helped = visitBig(BIG_HANDS.reader, prng(3), { level, grade: 8, helper: true }); assert.ok(helped.goal && !helped.skill && helped.helper);
    let extra = 0; const at = new Set(), wrong = { hear: (g) => (g.n === 0 && !g.step.extra ? [0, 0].map((_, k) => (BIG_HANDS.reader.hear(g)[0] + 1 + k) % 6) : BIG_HANDS.reader.hear(g)), call: BIG_HANDS.reader.call }, w = visitBig(wrong, prng(4), { level, grade: 6 }, (g) => { if (g.step.extra && !g.step.echo && !g.step.bonus && !at.has(g.step)) { at.add(g.step); extra += 1; assert.ok(g.n >= 2); } }); assert.equal(w.score, 7); assert.equal(extra, 1); assert.deepEqual(w.miss, []); assert.ok(w.goal && !w.clean);
    const none = visitBig(BIG_HANDS.still, prng(5), { level }); assert.ok(none.score <= 4 && !none.goal && !none.skill && none.miss.length > 0); const st = { seen: r.seen, miss: [], pts: [], stars: [] }, second = visitBig(BIG_HANDS.reader, prng(3), { level, grade: 6, st }); assert.ok(second.seen.filter((x) => r.seen.includes(x)).length < r.seen.length, 'other ways of saying it next time');
  }
  const king = { hear: (g) => (g.q.king ? [0, 1, 2] : BIG_HANDS.reader.hear(g)), call: BIG_HANDS.reader.call }, k = visitBig(king, prng(8), { level: 6, grade: 8 }); assert.ok(k.goal && !k.skill, 'the skill star is the great order');
});
test('shroom: a save with three levels opens the new ones one after the other', () => {
  const p = {}; for (const l of [1, 2, 3]) finish(p, 'shroom', 3, l, { id: 'shroom', score: 8, right: 8, asked: 8, goal: true, clean: true, skill: l < 3, pts: 100, seen: ['a1'], miss: [] }); const old = JSON.parse(JSON.stringify(p)), st = lvOf(p, 'shroom', 6); assert.equal(st.top, 4, 'level 4 is open at once'); assert.deepEqual([...st.stars].slice(0, 3), [3, 3, 2]); assert.deepEqual([...st.pts].slice(0, 3), [100, 100, 100]); assert.ok(!st.stars[3]);
  for (const l of [4, 5]) { const r = visitBig(BIG_HANDS.reader, prng(l), { level: l, grade: 6, st: lvOf(p, 'shroom', 6) }), f = finish(p, 'shroom', 6, l, r); assert.equal(f.opened, l + 1); } assert.equal(lvOf(p, 'shroom', 6).top, 6); assert.deepEqual(lvOf(old, 'shroom', 3).stars.slice(0, 3), [3, 3, 2], 'the old game can still read an old save');
});

// ---------------------------------------------------------------- the board of levels 4-6
for (const how of ['keys', 'finger']) test(`shroom: a whole first visit of levels 4-6 with ${how} only, every picture drawn`, () => {
  for (const level of [4, 5, 6]) for (const grade of BAND) for (const helper of [false, true]) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true, helper }), g = withLevel(deepGame(rnd, { ...lv, grade }), 'shroom', lv), press = (i) => (how === 'keys' ? g.key('Digit' + (i + 1)) : g.click(52 + i * 91, 280)), stay = () => (how === 'keys' ? g.key('Digit0') : g.click(280, 480)); let guard = 0, turns = 0, tries = 0, wrongs = 0, plan = null, key = null, bad = false;
    run(g, 0.6); assert.ok(frame(g).join(' ').includes(S.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card || !g.card.open); run(g, 0.7); assert.ok(g.step.trial);
    while (!g.over && guard++ < 160) {
      const words = frame(g, guard).join(' '); assert.ok(g.info().length < 26 && g.info().includes('/8'));
      if (g.phase === 'hear') {
        if (key !== g.q) { key = g.q; assert.equal(lastSaid(), clean(turns && g.turned && g.many ? g.notice : g.q.text)); for (const w of g.q.text.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); if (g.step.trial) tries += 1; plan = readOrder(g.q.row, g.q.text, g.q.hop).ways[0]; bad = g.n === 3 && !g.step.extra; if (bad) { wrongs += 1; plan = plan.length ? [ALL.find((i) => !(g.q.good || [plan]).flat().includes(i)) ?? 0, plan[0]] : [1]; } } run(g, 1.3);
        if (g.many) { for (const i of plan) press(i); if (plan.length > 1) { const z = plan[plan.length - 1]; press(z); assert.equal(g.list.length, plan.length - 1, 'press again: not this one'); press(z); } frame(g, guard); const turn = !!g.q.turn; if (how === 'keys') g.key(plan.length ? 'Space' : 'Digit0'); else stay(); if (turn) { turns += 1; assert.ok(g.lock > 0 && !g.list.length && !g.shown && g.turned); press(0); assert.ok(!g.list.length, 'nothing can be pressed while it happens'); for (let u = 0; u < 7; u++) { run(g, 0.2); frame(g, guard + u * 0.2); } continue; } }
        else if (!plan.length) stay(); else { const two = g.q.hop; press(plan[0]); if (!g.going && plan.length > 1) { press(plan[1]); if (two) { turns += 1; assert.equal(g.buffer.length, 1, 'a quick second press is kept'); assert.equal(g.list.length, 1); } } }
        let k = 0; while (!g.shown && k++ < 60) { run(g, 0.1); frame(g, guard + k * 0.1); } assert.ok(g.shown, 'the answer comes'); assert.equal(g.shown.ok, S.bigRight(g.q, plan), g.q.text); assert.equal(g.shown.ok, !bad, g.q.text); for (const t of [0.2, 0.6, 1, 1.4]) { run(g, 0.4); frame(g, guard + t); }
      } else if (g.phase === 'pick') { if (how === 'keys') g.key('Digit' + (1 + guard % 2)); else g.click(guard % 2 ? 150 : 400, 430); assert.equal(g.phase, 'hear'); }
      else {
        for (const b of g.boxes) assert.ok(b.h >= 44 && b.w >= 44 && b.x >= 8 && b.x + b.w <= 552 && b.y + b.h <= 545, 'a tile a finger can press: ' + g.call.tiles.join(' / ')); const wrong = g.n === 6 && g.tries === 0, list = wrong ? g.call.right.filter((w) => w !== g.call.verb || g.call.kind === 'two').slice(0, g.call.kind === 'two' ? 3 : 9) : g.call.right;
        for (const w of list) { const i = g.call.tiles.indexOf(w); if (how === 'finger') g.click(g.boxes[i].x + 8, g.boxes[i].y + 8); else { let k = 0; while (g.boxes[g.sel].row !== g.boxes[i].row) g.key(g.boxes[g.sel].row < g.boxes[i].row ? 'ArrowDown' : 'ArrowUp'); while (g.sel !== i && k++ < 40) g.key(g.sel < i ? 'ArrowRight' : 'ArrowLeft'); g.key('Enter'); } } frame(g, guard); if (how === 'keys') g.key('Space'); else g.click(490, 320); assert.equal(g.shown.ok, !wrong, g.res && g.res.line);
        for (let u = 0; u < 9; u++) { run(g, 0.25); if (g.shown) frame(g, guard + u * 0.25); } if (wrong) { while (g.shown) run(g, 0.2); run(g, 0.6); assert.ok(g.built.length, 'her words are still there'); while (g.built.length) if (how === 'keys') g.key('Backspace'); else g.click(100, 320); }
      }
      while (g.shown) run(g, 0.2); run(g, 0.6);
    }
    assert.equal(tries, 1); assert.equal(turns, 2, 'the surprise, and once more as a bonus'); assert.equal(wrongs, 1); assert.ok(g.over); for (let u = 0; u < (level === 6 ? 16 : 6); u++) { run(g, 0.25); frame(g, 90 + u * 0.25); } assert.equal(g.done(), null, 'the end picture stays a moment'); if (how === 'keys') g.key('Enter'); else g.click(280, 300); run(g, 0.6); const end = frame(g); assert.ok(end.includes(`${g.right} / 8`)); run(g, 6); const r = g.done(); assert.equal(r.level, level); assert.equal(r.helper, helper); assert.ok(r.goal);
  }
});
test('shroom: small things of the hands in levels 4-6', () => {
  const next = (g) => { let k = 0; while ((g.shown || g.calm > 0 || g.phase === 'start') && k++ < 200) run(g, 0.1); }, solve = (g) => { answer(g, readOrder(g.q.row, g.q.text, g.q.hop).ways[0]); let k = 0; while (!g.shown && k++ < 80) run(g, 0.1); };
  { const g = deepGame(prng(8), { level: 5, grade: 6 }); next(g); solve(g); run(g, 1.5); const n = g.n; g.key('Enter'); run(g, 0.2); g.key('Enter'); run(g, 0.5); g.key('Enter'); g.key('Space'); g.click(280, 480); assert.equal(g.n, n); assert.ok(!g.going && !g.shown && g.phase === 'hear', 'Enter that closes a message does not answer "stay still"'); run(g, 1.3); g.key('Digit2'); g.key('Digit3'); g.key('Backspace'); assert.deepEqual(g.list, [1]); g.key('Digit0'); assert.deepEqual(g.list, [], '0 with some chosen: none of them'); assert.ok(!g.going); g.key('Digit0'); assert.ok(g.going); }
  { const g = deepGame(prng(8), { level: 4, grade: 8 }); next(g); const at = g.quiet; assert.ok(at >= g.q.text.split(' ').length * 0.45 + 1.3); run(g, at - 0.1); assert.equal(g.left, g.limit, 'the clock waits while she reads'); const p = g.q.path; g.key('Digit' + (p[0] + 1)); assert.ok(!g.going && g.list.length === 1); assert.ok(g.left === g.limit && g.quiet > 1, 'time for the second job'); g.key('Digit0'); run(g, 2); assert.ok(!g.shown.ok); assert.ok(/two jobs/.test(g.shown.line), g.shown.line); }
  { const g = deepGame(prng(8), { level: 6, grade: 8 }); next(g); g.key('KeyR'); run(g, 200, 0.5); assert.ok(g.n >= 1, 'a child who goes away does not stop the game'); }
  for (const guest of [false, true]) for (const level of [4, 5, 6]) { const g = deepGame(prng(1), { level, guest }); assert.equal(g.help.includes('Trò khách'), guest); assert.ok(g.help.length < 330 && g.learn === 'listening' && g.tap, String(g.help.length)); }
});
test('shroom: leaving levels 4-6 in the middle keeps nothing, leaving during the crowning keeps everything', () => {
  for (const level of [4, 5, 6]) { const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); const lv = lvl(level); { const g = withLevel(deepGame(prng(2), lv), 'shroom', lv); run(g, 0.7); ar.game = g; ar.key('KeyR'); assert.equal(lastSaid(), clean(g.q.text)); ar.key('Digit1'); ar.key('Escape'); assert.equal(out[0], null); }
    const g = withLevel(deepGame(prng(2), lv), 'shroom', lv); let k = 0; while (!g.over && k++ < 900) { if (g.phase === 'start' || g.shown || g.calm > 0 || g.going || g.lock > 0) g.update(g.shown ? 9 : 0.6); else if (g.phase === 'pick') g.key('Digit1'); else if (g.phase === 'hear') answer(g, readOrder(g.q.row, g.q.text, g.q.hop).ways[0]); else put(g, g.call.right); } run(g, 0.5); ar.game = g; ar.key('Escape'); assert.equal(out[1].score, 8); assert.equal(out[1].level, level); }
});
