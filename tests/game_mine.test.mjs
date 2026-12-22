// Gem Mine with levels (core/deep/mine.js, ui/deep/mine.js): node --test tests/game_mine.test.mjs   VISITS=2000 plays the full number of visits.
// 1 the walls and the notes, checked by a second reader written from the English alone, 2 players made of rules, 3 the board with keys and with a finger,
// 4 leaving, the helper, the diary, the extra note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as M from '../src/core/deep/mine.js';
import { deepGame, PLACE, MAP } from '../src/ui/deep/mine.js';
import { mineGame } from '../src/ui/landgames.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { PRIZES } from '../src/core/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels, fakeCanvas } from './deep_help.mjs';

const R = (i) => Math.floor(i / 5), C = (i) => i % 5, ALL = [...Array(25).keys()], ROW = { top: 0, middle: 2, bottom: 4 }, COL = { left: 0, middle: 2, right: 4 }, BAND = [6, 8], LEVELS = [1, 2, 3];
const cardsOf = (u) => JSON.parse(readFileSync(fileURLToPath(new URL(`../data/learning/${u}.json`, import.meta.url)), 'utf8')).vocabulary.map((v) => ({ id: `${u}:${v.word}`, word: v.word, vi: v.vi })), CARDS = { 6: cardsOf('g6_u10'), 8: cardsOf('g8_u10') };
/** A second reader: the rocks a note can mean. at: { lamp: 3, … }. */
function means(at, text) {
  const things = Object.values(at), side = (a, b) => Math.abs(R(a) - R(b)) + Math.abs(C(a) - C(b)) === 1, T = '(' + Object.keys(at).join('|') + ')';
  const KINDS = [[`next to both the ${T} and the ${T}`, (a, b) => (i) => side(i, at[a]) && side(i, at[b])], [`in the same row as the ${T} and in the same column as the ${T}`, (a, b) => (i) => R(i) === R(at[a]) && C(i) === C(at[b])], [`between the ${T} and the ${T}`, (a, b) => (i) => side(i, at[a]) && side(i, at[b]) && R(at[a]) + R(at[b]) === 2 * R(i) && C(at[a]) + C(at[b]) === 2 * C(i)],
    [`next to the ${T}`, (a) => (i) => side(i, at[a])], ['next to it', () => 'it'], [`in the same row as the ${T}`, (a) => (i) => R(i) === R(at[a])], [`in the same column as the ${T}`, (a) => (i) => C(i) === C(at[a])], [`just above the ${T}`, (a) => (i) => i === at[a] - 5], [`just below the ${T}`, (a) => (i) => i === at[a] + 5], [`just to the left of the ${T}`, (a) => (i) => side(i, at[a]) && i === at[a] - 1], [`just to the right of the ${T}`, (a) => (i) => side(i, at[a]) && i === at[a] + 1],
    [`in the corner nearest to the ${T}`, (a) => { const d = [0, 4, 20, 24].map((k) => [(R(k) - R(at[a])) ** 2 + (C(k) - C(at[a])) ** 2, k]).sort((x, y) => x[0] - y[0]); assert.ok(d[0][0] < d[1][0] && d[0][0] > 0, 'one nearest corner'); return (i) => i === d[0][1]; }],
    ['in the middle of the (top|bottom) row', (a) => (i) => R(i) === ROW[a] && C(i) === 2], ['in the middle of the (left|right) column', (a) => (i) => C(i) === COL[a] && R(i) === 2], ['(?:in )?the (top|middle|bottom) row', (a) => (i) => R(i) === ROW[a]], ['(?:in )?the (left|middle|right) column', (a) => (i) => C(i) === COL[a]], ['in a corner', () => (i) => [0, 4, 20, 24].includes(i)], ['at the edge of the wall', () => (i) => R(i) % 4 === 0 || C(i) % 4 === 0]];
  let list = ALL.filter((i) => !things.includes(i)), last = null; const s0 = new RegExp(`[Ss]tart at the ${T}`).exec(text), two = /two rocks (up|down|to the left|to the right)/.exec(text);
  if (two) { const d = { up: -5, down: 5, 'to the left': -1, 'to the right': 1 }[two[1]], a = at[s0[1]]; assert.ok(Math.abs(d) === 5 || R(a) === R(a + 2 * d)); return list.filter((i) => i === a + 2 * d); }
  for (const s of text.split(/(?<=[.!])\s+/)) {
    const got = []; let rest = s; for (;;) { let best = null; for (const [re, make] of KINDS) { const m = new RegExp(re).exec(rest); if (m && (!best || m.index < best.m.index || (m.index === best.m.index && m[0].length > best.m[0].length))) best = { m, make }; } if (!best) break; let f = best.make(...best.m.slice(1)); if (f === 'it') f = last; else if (at[best.m[1]] !== undefined) { const a = at[best.m[1]]; last = (i) => side(i, a); } got.push({ f, pre: rest.slice(0, best.m.index) }); rest = rest.slice(best.m.index + best.m[0].length); }
    const either = /might|could/.test(s) || /^If the \w+ isn't .* it will be /.test(s); if (either) { assert.ok(got.length); list = list.filter((i) => got.some((q) => q.f(i))); continue; } let no = false; for (const q of got) { if (/won't|can't|isn't|neither/.test(q.pre)) no = true; list = list.filter((i) => q.f(i) !== no); }
  }
  return list;
}

test('mine: the rows of the levels, the names, the words and the lines', () => {
  goodLevels(M.LEVELS); assert.equal(M.LEVELS.length, 3); assert.equal(PRIZES.mine.score, M.NEED); assert.ok(M.HELPER.en && M.HELPER.vi && MAP.scene); assert.equal(new Set(M.DIARY).size, 12); for (const s of M.DIARY) goodLine(s, 75); for (const s of M.HELLO) goodLine(s, 80); for (const f of M.FINDS) goodLine(f.en, 30);
  const L = M.LINES_OF; for (const s of M.JEWELS) for (const k of ['gemStill', 'sure', 'was', 'one']) goodLine(L[k](s), 90); for (const s of M.THINGS) goodLine(L.thing(s), 80); for (const n of [0, 1, 2, 3]) goodLine(L.none(n), 80); for (const n of [1, 2, 5]) goodLine(L.stay(n), 105); for (const u of [true, false]) goodLine(L.bigLast(u), 80); for (const [k, s] of Object.entries(L)) if (typeof s === 'string') goodLine(s, 90, new Map()), assert.ok(k); goodLine(M.HELPER.en, 100);
  assert.equal(mineGame([]).learn, undefined, 'the old game stays as it was'); assert.equal(M.pagesOf(null), 0); for (const bad of [NaN, -3, '4', {}, null]) assert.equal(M.pagesOf({ diary: bad }), 0); assert.equal(M.pagesOf({ diary: 99 }), 12);
});
for (const level of LEVELS) test(`mine level ${level}: every note means exactly one rock, also for a second reader; half of a note leaves three or more`, () => {
  const rnd = prng(level * 31), texts = new Set();
  for (const grade of BAND) { const ids = M.framesOf(level, grade); assert.ok(ids.length >= 6, 'enough kinds'); for (const id of ids) for (let k = 0; k < 40; k++) {
    const c = M.makeCave({ level, grade, no: 1, lists: [[id]], rnd }), n = c.notes[0], at = c.things; assert.equal(n.id, id); assert.deepEqual(means(at, n.text), [n.cell], `${n.text} ${JSON.stringify(at)}`); goodLine(n.text, 165); texts.add(n.text.replace(/lamp|ladder|cart|bucket|drum|barrel|shovel|helmet/g, 'T')); assert.ok(n.text.includes(n.stone));
    if (level === 1) assert.ok(M.halfOf(at, n.groups[0].any[0]).length >= 3); else for (const g of n.groups) assert.ok(M.placesOf(at, [g]).length >= 3, n.text);
    for (const w of M.marksOf(n)) assert.ok(n.text.toLowerCase().includes(w.toLowerCase()), `"${w}" is not in: ${n.text}`);
    for (const i of ALL) if (c.wall[i] !== 'thing' && i !== n.cell) { const r = M.reason(at, n, i); goodLine(r.line, 100); for (const w of [r.mark].flat()) assert.ok(n.text.toLowerCase().includes(w.toLowerCase()), `"${w}": ${n.text}`); const own = /^This rock (isn't|is) (.*?)(?:, but the \w+ (?:won't be|isn't) there)?\.$/.exec(r.line); if (own) { const p = own[2].split(' or '), hit = p.some((q) => means(at, `It is ${q}.`).includes(i)); assert.equal(hit, own[1] === 'is', `${r.line} rock ${i}`); } }
    assert.equal(c.wall.filter((x) => x === 'thing').length, 5); assert.equal(c.wall.filter((x) => x === 'gem').length, 2); assert.equal(c.wall.filter((x) => x === 'lock').length, 1); assert.equal(c.wall[c.start], 'none'); assert.ok(M.sparkles(c.wall, c.start) >= 1);
    if (level === 3) { goodLine(c.psText, 65); const none = means({ none: -1 }, `It is ${/in the .*(?=\.)/.exec(c.psText.slice(5))[0]}.`); assert.ok(none.length === 5 && none.every((i) => !['gem', 'lock'].includes(c.wall[i])), 'the P.S. is true: ' + c.psText); } else assert.equal(c.psText, '');
  } } assert.ok(texts.size >= (level === 1 ? 60 : 100), String(texts.size));
});
test('mine: a cave with two big stones, the numbers, what a stone is worth, the locks', () => {
  const rnd = prng(3); for (let i = 0; i < 60; i++) { const level = 1 + i % 3, ids = M.framesOf(level, 8), c = M.makeCave({ level, grade: 8, no: 3, lists: [ids.slice(0, 1), ids.slice(1, 3)], rnd }); assert.equal(c.notes.length, 2); assert.notEqual(c.notes[0].cell, c.notes[1].cell); assert.notEqual(c.notes[0].stone, c.notes[1].stone); for (const n of c.notes) assert.deepEqual(means(c.things, n.text), [n.cell]); for (const j of ALL) assert.equal(M.sparkles(c.wall, j), ALL.filter((k) => k !== j && Math.abs(R(k) - R(j)) < 2 && Math.abs(C(k) - C(j)) < 2 && ['gem', 'lock'].includes(c.wall[k])).length); }
  assert.deepEqual([0, 1, 2, 3, 9].map(M.worth), [3, 2, 1, 1, 1]); for (const g of BAND) { const asked = []; for (let i = 0; i < 6; i++) { const q = M.makeLock(CARDS[g], asked, rnd); assert.ok(q && q.text.includes('___') && q.opts[q.a] === q.card && new Set(q.opts.map((c) => c.word)).size === 3 && !asked.includes(q.card.id)); asked.push(q.card.id); } } assert.equal(M.makeLock([], [], rnd), null); assert.equal(M.makeLock(CARDS[6].slice(0, 2), [], rnd), null);
  const p = M.sample(2, 8, prng(4)); assert.equal(p.length, M.framesOf(2, 8).length); assert.ok(p.every((x) => x.ask && /^[A-Y]$/.test(x.answer)));
});

// ---------------------------------------------------------------- players
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length], near8 = (i, j) => i !== j && Math.abs(R(i) - R(j)) < 2 && Math.abs(C(i) - C(j)) < 2;
/** The rock with the best chance of a small gem, from the open numbers alone. */
function best(g, r, skip = []) {
  const w = g.cave.wall, open = ALL.filter((i) => g.open[i] && w[i] !== 'thing'), un = ALL.filter((i) => !g.open[i] && w[i] !== 'thing' && !skip.includes(i)), got = open.filter((i) => ['gem', 'lock'].includes(w[i])), k = 3 - got.length, nums = open.map((i) => [i, M.sparkles(w, i) - got.filter((j) => near8(i, j)).length]), n = new Map(un.map((i) => [i, 0])); if (!k) return -1;
  const go = (s, a) => { if (a.length === k) { if (nums.every(([i, v]) => a.filter((j) => near8(i, j)).length === v)) for (const j of a) n.set(j, n.get(j) + 1); return; } for (let q = s; q < un.length; q++) go(q + 1, [...a, un[q]]); }; go(0, []); const top = Math.max(-1, ...n.values()); return pick(un.filter((i) => n.get(i) === top), r) ?? -1;
}
const HANDS = {
  random: { dig: (g, r) => pick(ALL.filter((i) => !g.open[i] && g.cave.wall[i] !== 'thing'), r), word: (g, r) => Math.floor(r() * 3) }, still: null,
  blind: { dig: best, word: (g, r) => Math.floor(r() * 3) },
  half: { dig: (g, r) => { for (const n of g.cave.notes) if (!g.open[n.cell]) { const h = (n.groups.length === 1 ? M.halfOf(g.cave.things, n.groups[0].any[0]) : M.placesOf(g.cave.things, [n.groups[0]])).filter((i) => !g.open[i]); if (h.length) return pick(h, r); } return best(g, r); }, word: (g) => g.lock.a },
  reader: { dig: (g, r) => { const n = g.cave.notes.find((x) => !g.open[x.cell]); return n ? means(g.cave.things, n.text)[0] : best(g, r, g.cave.psText ? means({ none: -1 }, `It is ${/in the .*(?=\.)/.exec(g.cave.psText.slice(5))[0]}.`) : []); }, word: (g) => g.lock.a },
};
const tapRock = (g, i) => g.click(PLACE.X0 + (i % 5 + 0.5) * PLACE.S, PLACE.Y0 + (Math.floor(i / 5) + 0.5) * PLACE.S);
/** One whole visit on the real board. */
function visit(hand, rnd, o, each = null) {
  const g = deepGame(rnd, { cards: CARDS[o.grade || 6], ...o }); if (!hand) { g.update(600); g.update(600); g.update(600); assert.ok(!g.over && g.gems === 0); return {}; } let guard = 0;
  while (!g.over && guard++ < 900) { if (g.phase === 'start' || g.phase === 'lift' || g.pause || g.shown || g.calm > 0 || g.busy > 0) { g.update(g.shown || g.pause ? 12 : 0.6); continue; } if (each && each(g) === true) continue; if (g.phase === 'lock') { g.key('Digit' + (hand.word(g, rnd) + 1)); continue; } const i = hand.dig(g, rnd); if (i < 0) g.key('KeyL'); else tapRock(g, i); }
  assert.ok(g.over, 'the visit ends'); g.update(3); return g.done();
}
const VISITS = +process.env.VISITS || 150;
for (const level of LEVELS) test(`mine level ${level}: guessing, standing still and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { half: [0, 0.45], ...(VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.06] } : {}) }), []); assert.equal(rates.reader.clean, 1); assert.ok(rates.reader.skill > 0.5 && rates.half.skill < 0.12 && rates.half.clean < 0.03, JSON.stringify(rates)); assert.equal(rates.blind.clean, 0);
});
test('mine: points, ids, the diary, a missed note that comes back once', () => {
  const r = visit(HANDS.reader, prng(3), { level: 2, grade: 6 }); assert.equal(r.id, 'mine'); assert.ok(r.goal && r.clean && r.score >= 12 && r.score <= 20); assert.equal(r.seen.length, 4); assert.deepEqual(r.miss, []); assert.equal(r.keep.diary, 4); assert.ok(r.pts >= 120 && r.right >= 4 && r.asked >= 4 && r.right <= r.asked);
  let extra = 0; const w = visit(HANDS.reader, prng(4), { level: 1, grade: 6, st: { diary: 10, seen: [], miss: [], pts: [], stars: [] } }, (g) => { if (g.step.extra) extra += 1; if (g.step.no === 1) { g.key('KeyL'); if (g.sure) g.key('KeyL'); return true; } return false; }); assert.ok(extra >= 1, 'the idea comes back'); assert.deepEqual(w.miss, [], 'and is mended'); assert.ok(!w.clean); assert.equal(w.keep.diary, 12); assert.ok(w.score >= 9);
  const h = visit(HANDS.reader, prng(3), { level: 2, grade: 6, helper: true }); assert.ok(h.goal && !h.skill, 'the helper keeps the skill star for another day'); const st = { seen: r.seen, miss: [], pts: [], stars: [] }, two = visit(HANDS.reader, prng(8), { level: 2, grade: 6, st }); assert.ok(two.seen.filter((x) => r.seen.includes(x)).length <= 1, 'the next visit brings other notes'); assert.equal(visit(HANDS.reader, prng(5), { level: 1, cards: [] }).words.length, 0, 'without words the locks fall off');
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: M.LEVELS, st: lvOf({}, 'mine', 3), ...o }), ready = (g) => { for (let k = 0; k < 400 && !g.over && (g.phase === 'start' || g.phase === 'lift' || g.pause || g.shown || g.calm > 0 || g.busy > 0); k++) run(g, 0.2); };
for (const how of ['keys', 'finger']) test(`mine: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of LEVELS) for (const grade of BAND) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade, cards: CARDS[grade] }), 'mine', lv); let guard = 0, trial = 0, chalked = 0, wrong = 0, pages = 0, locks = 0;
    run(g, 0.2); assert.ok(g.card.open && g.phase === 'start'); run(g, 0.4); assert.ok(frame(g).join(' ').includes(M.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open);
    const to = (i) => { while (R(g.sel) !== R(i)) g.key(R(g.sel) < R(i) ? 'ArrowDown' : 'ArrowUp'); while (C(g.sel) !== C(i)) g.key(C(g.sel) < C(i) ? 'ArrowRight' : 'ArrowLeft'); assert.equal(g.sel, i); };
    while (!g.over && guard++ < 80) {
      if (g.phase === 'page') { const words = frame(g, guard).join(' '); assert.ok(g.page.text.split(' ').every((w) => words.includes(w)), g.page.text); assert.equal(lastSaid(), clean(g.page.text)); pages += 1; run(g, 1); if (how === 'keys') g.key('Enter'); else g.click(280, 455); run(g, 0.1); assert.equal(g.phase, 'dig'); const n = g.left; if (how === 'keys') g.key('Enter'); assert.equal(g.left, n, 'the press that closes the page digs nothing'); }
      if (g.phase === 'dig' && g.shown) assert.fail('nothing blocks the wall'); if (g.phase !== 'page' && g.phase !== 'lock') { if (g.phase === 'reveal' || g.phase === 'lift' || g.phase === 'start') { run(g, 0.3); frame(g, guard); } ready2(g); }
      if (g.over) break; if (g.phase === 'page') continue;
      if (g.phase === 'lock') { if (g.shown) { run(g, 0.3); frame(g, guard); run(g, 1.6); if (how === 'keys') g.key('Space'); else g.click(20, 20); run(g, 0.6); continue; } run(g, 0.5); const words = frame(g, guard).join(' '); assert.ok(g.lock.opts.every((o) => words.includes(o.word))); locks += 1; const k = locks === 1 ? (g.lock.a + 1) % 3 : g.lock.a; if (how === 'keys') g.key('Digit' + (k + 1)); else { const b = PLACE.opt(k); assert.ok(b.h >= 44); g.click(b.x + 9, b.y + 9); } assert.equal(g.shown.ok, locks > 1); continue; }
      if (g.phase !== 'dig') continue; const words = frame(g, guard).join(' '), n = g.cave.notes[g.note]; for (const w of n.text.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); for (const s of Object.keys(g.cave.things)) assert.ok(words.includes(s)); if (g.step.trial) trial += 1; g.hear(); assert.ok(lastSaid().includes(clean(n.text)), 'R reads the note again');
      if (level > 1 && !chalked) { const i = ALL.find((k) => g.cave.wall[k] === 'none' && !g.open[k]); if (how === 'keys') { to(i); g.key('KeyX'); } else { g.click(PLACE.chalk.x + 30, PLACE.chalk.y + 30); assert.equal(g.tool, 'chalk'); tapRock(g, i); g.click(PLACE.chalk.x + 30, PLACE.chalk.y + 30); } assert.ok(g.chalk.has(i) && !g.open[i]); frame(g, guard); chalked = 1; }
      if (g.cave.notes.length > 1 && !g.turned) { g.turned = 1; const was = g.note; if (how === 'keys') g.key('KeyN'); else g.click(PLACE.tabs[1 - was].x + 20, PLACE.tabs[1 - was].y + 20); assert.equal(g.note, 1 - was); frame(g, guard); }
      const hid = g.cave.notes.filter((x) => !g.open[x.cell]), left = g.left; let i; if (g.step.no === 1 && !wrong) { wrong = 1; i = ALL.find((k) => g.cave.wall[k] === 'none' && !g.open[k]); } else if (hid.length) i = hid[0].cell; else i = ['lock', 'gem'].flatMap((w) => ALL.filter((k) => g.cave.wall[k] === w && !g.open[k]))[0];
      if (i === undefined) { if (how === 'keys') g.key('KeyL'); else g.click(PLACE.lift.x + 40, PLACE.lift.y + 40); assert.ok(g.phase !== 'dig' || g.over || g.phase === 'lift'); run(g, 0.2); continue; }
      if (how === 'keys') { to(i); g.key(guard % 2 ? 'Space' : 'Enter'); } else tapRock(g, i); assert.ok(g.open[i]); assert.equal(g.left, left - 1); for (const t of [0.1, 0.2, 0.5]) { run(g, t); frame(g, guard + t); } if (g.cave.wall[i] === 'none' && hid.length) { assert.equal(g.shakes, 1); assert.ok(g.msg.line.length > 20 && frame(g, guard).join(' ').includes('×2')); }
      if (g.phase === 'dig' && g.pause) while (g.pause && g.phase === 'dig') run(g, 0.2);
    }
    assert.ok(g.over); assert.ok(trial >= 1 && pages === 4 && wrong && locks >= 1, `${trial} ${pages} ${wrong} ${locks}`); run(g, 1.6); assert.ok(frame(g).includes(`${g.gems} gems`)); assert.ok(g.pagesRead() === 4); run(g, 1.5); const r = g.done(); assert.equal(r.level, level); assert.ok(r.goal && !r.clean && !r.helper, String(r.score)); const p = {}; assert.equal(finish(p, 'mine', 3, level, r).goal, true); assert.equal(p.mini.lv.mine.diary, 4); assert.equal(M.pagesOf(lvOf(p, 'mine', 3)), 4);
  }
});
/** Waits until the child can do something: a cave, a page or a lock is open. */
function ready2(g) { for (let k = 0; k < 400 && !g.over && !(['page', 'lock'].includes(g.phase)) && (g.phase !== 'dig' || g.pause || g.calm > 0 || g.busy > 0); k++) run(g, 0.1); }
test('mine: a double press costs one stroke, quick presses keep their order, a thing costs nothing, leaving early asks once', () => {
  const g = deepGame(prng(8), { level: 1, cards: CARDS[6] }); ready(g); const n = g.cave.notes[0], free = ALL.filter((i) => g.cave.wall[i] === 'none' && !g.open[i]); g.sel = free[0]; g.key('Space'); g.key('Space'); run(g, 0.2); g.key('Space'); run(g, 1); assert.equal(g.left, 2); const line = g.msg.line, lamp = Object.values(g.cave.things)[0]; tapRock(g, lamp); assert.equal(g.left, 2, 'a thing is not dug'); assert.notEqual(g.msg.line, line);
  { const h = deepGame(prng(8), { level: 1, cards: CARDS[6] }); ready(h); h.sel = 0; const path = ['ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowRight']; tapRock(h, ALL.find((i) => h.cave.wall[i] === 'none' && !h.open[i])); h.sel = 0; for (const k of path) h.key(k); assert.equal(h.sel, 0, 'still in the air'); run(h, 0.6); assert.equal(h.sel, 12, 'all four presses count, in their order'); }
  g.key('KeyL'); assert.ok(g.sure && g.phase === 'dig' && g.msg.line.includes(n.stone)); g.key('ArrowLeft'); tapRock(g, lamp); assert.ok(!g.sure, 'another action takes it back'); g.key('KeyL'); g.key('KeyL'); assert.equal(g.phase, 'reveal'); assert.ok(frame(g).join(' ').includes('was here')); ready(g); assert.equal(g.step.no, 2); assert.equal(g.left, 3 + 2, 'two strokes went down with her');
  const b = deepGame(prng(8), { level: 1, helper: true }); ready(b); assert.equal(b.left, 4);
});
test('mine: every line fits its card, no visit is too long, a frame draws in every phase', () => {
  const long = { left: 0 }; for (const level of LEVELS) for (const grade of BAND) for (let s = 0; s < 6; s++) { const g = deepGame(prng(900 + s), { level, grade, cards: CARDS[grade], helper: s % 2 > 0 }); let sec = 0, guard = 0; const pass = (t) => { sec += t; run(g, t, 0.1); };
    while (!g.over && guard++ < 6000) { if (g.phase === 'lock' && !g.shown && g.calm <= 0) { pass(g.lock.text.split(' ').length * 0.6 + 4); g.key('Digit' + (g.lock.a + 1)); continue; } if (g.phase === 'dig' && !g.pause && g.calm <= 0 && g.busy <= 0) { const n = g.cave.notes.find((x) => !g.open[x.cell]); const f = fakeCanvas(); g.draw(f.ctx, 560, 560, sec); for (const q of f.said) if (/[a-z]{3} [a-z]/.test(q.s)) assert.ok(q.px >= 15 || !/^[\x20-\x7e]+$/.test(q.s), `${q.px}: ${q.s}`); if (n) { pass(n.text.split(' ').length * 0.6 + 7); tapRock(g, n.cell); } else { pass(7); const i = best(g, prng(guard)); if (i < 0) g.key('KeyL'); else tapRock(g, i); } continue; } pass(0.2); }
    assert.ok(g.over); long.left += sec / 36; } if (process.env.VISITS) console.log('minutes', (long.left / 60).toFixed(1)); assert.ok(long.left > 120 && long.left < 480, String(long.left));
});
test('mine: leaving keeps nothing, leaving at the score keeps it; the guest is told where the prize is', () => {
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); const lv = lvl(1);
  { const g = withLevel(deepGame(prng(2), { ...lv, cards: CARDS[6] }), 'mine', lv); ready(g); ar.game = g; ar.key('KeyR'); assert.equal(lastSaid(), clean(g.cave.notes[0].text)); ar.key('Escape'); assert.equal(out[0], null); }
  { const g = withLevel(deepGame(prng(2), { ...lv, cards: CARDS[6] }), 'mine', lv); let k = 0; while (!g.over && k++ < 300) { ready(g); if (g.over) break; if (g.phase === 'lock') { g.key('Digit' + (g.lock.a + 1)); continue; } const i = HANDS.reader.dig(g, prng(k)); if (i < 0) g.key('KeyL'); else tapRock(g, i); } ar.game = g; ar.key('Escape'); assert.ok(out[1].score >= 10); assert.equal(out[1].level, 1); const p = {}; assert.equal(finish(p, 'mine', 3, 1, out[1]).opened, 2); }
  const g = deepGame(prng(1), { level: 3, guest: true }); assert.ok(g.help.includes('Trò khách')); for (const level of LEVELS) { const h = deepGame(prng(1), { level }); assert.ok(h.help.length < 400 && h.learn === 'reading' && h.tap); }
});

test('mine: "count two rocks" never jumps over a thing; the first try has one clue to cross out; a corner is not "next to"', () => {
  const rnd = prng(77); for (const grade of BAND) for (let k = 0; k < 150; k++) { const c = M.makeCave({ level: 1, grade, no: 1, lists: [['two']], rnd }), q = c.notes[0].groups[0].any[0]; assert.notEqual(c.wall[M.stepFrom(c.things[q.a], q.v)], 'thing', c.notes[0].text); }
  for (const grade of BAND) for (let k = 0; k < 60; k++) { const c = M.makeCave({ level: 3, grade, lists: [['mcn', ...M.framesOf(3, grade)]], trial: true, rnd }); assert.ok(c.notes[0].groups.every((g) => !g.none || g.none.length === 1), c.notes[0].text); }
  let n = 0; for (let k = 0; k < 80; k++) { const c = M.makeCave({ level: 1, grade: 6, no: 1, lists: [['both']], rnd }), x = c.notes[0], { a, b } = x.groups[0].any[0]; for (const i of ALL) if (c.wall[i] !== 'thing' && i !== x.cell) { const r = M.reason(c.things, x, i), corner = [a, b].some((s) => Math.abs(R(i) - R(c.things[s])) === 1 && Math.abs(C(i) - C(c.things[s])) === 1); assert.equal(/side by side/.test(r.line), corner); n += corner; } } assert.ok(n > 50);
});
