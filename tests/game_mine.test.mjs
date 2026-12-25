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

const R = (i) => Math.floor(i / 5), C = (i) => i % 5, ALL = [...Array(25).keys()], ROW = { top: 0, middle: 2, bottom: 4 }, COL = { left: 0, middle: 2, right: 4 }, BAND = [6, 8], LEVELS = [1, 2, 3], LATE = [4, 5], EVERY = [...LEVELS, ...LATE];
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
  goodLevels(M.LEVELS); assert.equal(M.LEVELS.length, 5); assert.equal(PRIZES.mine.score, M.NEED); assert.ok(M.HELPER.en && M.HELPER.vi && MAP.scene); assert.equal(new Set(M.DIARY).size, 12); for (const s of M.DIARY) goodLine(s, 75); for (const s of M.HELLO) goodLine(s, 80); for (const f of M.FINDS) goodLine(f.en, 30);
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

// ---------------------------------------------------------------- the two last levels: second solvers that know only the texts, the things and the open numbers
const NUM = { no: 0, one: 1, two: 2, three: 3 }, touch8 = (i, j) => i !== j && Math.abs(R(i) - R(j)) < 2 && Math.abs(C(i) - C(j)) < 2, inPlace = (at, words, i, but = '') => means(Object.fromEntries(Object.entries(at).filter(([k]) => k !== but)), `It is ${words}.`).includes(i);
/** The statement about the wall in a note of level 4: (small gems in the closed rocks) => true or false. */
function factIn(at, open, text) {
  const T = Object.keys(at).join('|'), s = text.split(/(?<=[.!])\s+/), one = (words) => { const l = Object.keys(open).map(Number).filter((i) => inPlace(at, words, i)); assert.equal(l.length, 1, `one open rock ${words}`); return open[l[0]]; }; const out = [];
  for (const x of s) { let m;
    if ((m = new RegExp(`^The (${T}) is (.*)\\.$`).exec(x))) { const v = inPlace(at, m[2], at[m[1]], m[1]); out.push(() => v); }
    else if ((m = /open rock (.*) has more small gems around it than the open rock (.*)\.$/.exec(x))) { const v = one(m[1]) > one(m[2]); out.push(() => v); } else if ((m = /open rock (.*) has as many small gems around it as the open rock (.*)\.$/.exec(x))) { const v = one(m[1]) === one(m[2]); out.push(() => v); }
    else if ((m = /open rock (.*?)(?: has|, you will see that it has) (no|one|two|three) small gems? around it\.$/.exec(x))) { const v = one(m[1]) === NUM[m[2]]; out.push(() => v); } else if ((m = /^There (?:is|are) (no|one|two|three) small gems? around the open rock (.*)\.$/.exec(x))) { const v = one(m[2]) === NUM[m[1]]; out.push(() => v); }
    else if ((m = /^(?:There is a small gem|You can find a small gem|At least one small gem is hiding|There must be a small gem) (.*)\.$/.exec(x))) { const a = ALL.filter((i) => inPlace(at, m[1], i)); out.push((g) => g.some((i) => a.includes(i))); }
    else if ((m = /^(?:There aren't any small gems|There are no small gems|There can't be any small gems|None of the rocks) (.*?)(?: are hiding small gems)?\.$/.exec(x))) { const a = ALL.filter((i) => inPlace(at, m[1], i)); out.push((g) => !g.some((i) => a.includes(i))); } }
  assert.equal(out.length, 1, 'one statement about the wall: ' + text); return out[0];
}
const placeIn = (at, text) => { const s = text.split(/(?<=[.!])\s+/).filter((x) => /ruby|emerald|sapphire|diamond|Dig |dig |Start |Go |second/.test(x)).join(' '), l = means(at, s); assert.equal(l.length, 1, s); return l[0]; };
/** Which note can be the joke, and where are the big stones then? All answers that fit the texts and the numbers. */
function solve4(c, open = Object.fromEntries(c.open.map((i) => [i, M.sparkles(c.wall, i)]))) {
  const at = c.things, closed = ALL.filter((i) => !Object.values(at).includes(i) && open[i] === undefined), nums = Object.entries(open).map(([i, n]) => [+i, n]), sets = []; for (let a = 0; a < closed.length; a++) for (let b = a + 1; b < closed.length; b++) for (let d = b + 1; d < (c.wall.filter((x) => x === 'gem').length < 3 ? b + 2 : closed.length); d++) { const g = c.wall.filter((x) => x === 'gem').length < 3 ? [closed[a], closed[b]] : [closed[a], closed[b], closed[d]]; if (nums.every(([i, n]) => g.filter((j) => touch8(i, j)).length === n)) sets.push(g); }
  const facts = c.notes.map((n) => factIn(at, open, n.text)), where = c.notes.map((n) => placeIn(at, n.text)), ps = c.notes.map((n) => (n.ps ? means(at, `It is ${/(?:The rock|Don't dig|in the rock) (.*?)(?: is empty)?\.(?: |$)/.exec(n.ps)[1]}.`) : [])); for (const l of ps) assert.ok(!c.notes[0].ps || l.length === 1);
  return [0, 1].filter((j) => sets.some((g) => facts[1 - j](g) && !facts[j](g))).map((j) => ({ joke: j, big: [where[1 - j], ...ps[j]].sort((a, b) => a - b), sure: sets.every((g) => !facts[j](g)) && sets.every((g) => facts[1 - j](g)) }));
}
/** The crystals of level 5, tried out in every way: all places of the three that make every sentence true. It knows whose lamp is whose, and who wrote the note. */
function solve5(c) {
  const at = c.things, w = c.writer, t = c.notes[0].text + ' ' + c.psText, who = { mine: w, my: w, ours: 'folks', our: 'folks', his: 'flint', hers: 'opal', her: 'opal', theirs: 'folks', their: 'folks' }; if (/\b(mine|my|I)\b/.test(t)) assert.notEqual(w, 'folks'); if (/\b(ours?|we)\b/i.test(t)) assert.equal(w, 'folks'); for (const [o, r] of [['flint', /\b(his|he)\b/i], ['opal', /\b(hers?|she)\b/i], ['folks', /\b(theirs?|they)\b/i]]) if (w === o) assert.ok(!r.test(t), t);
  const P = (s) => s.replace(/^the /, '').replace(/ lamp$/, ''), pos = (p, a) => at[who[a] || a] ?? p[a], side = (a, b) => Math.abs(R(a) - R(b)) + Math.abs(C(a) - C(b)) === 1, A = '((?:my|our|his|her|their) lamp|the \\w+|mine|ours|his|hers|theirs)', D = { above: [-1, 0], below: [1, 0], 'to the left of': [0, -1], 'to the right of': [0, 1] };
  const clue = (s) => { let m; const x = (re) => (m = new RegExp(`^${re}$`).exec(s)); if (x(`(just|two rocks) (above|below|to the left of|to the right of) ${A}`)) { const [dr, dc] = D[m[2]], n = m[1] === 'just' ? 1 : 2, a = P(m[3]); return [[a], (p, i) => R(i) === R(pos(p, a)) + dr * n && C(i) === C(pos(p, a)) + dc * n]; }
    if (x(`between ${A} and ${A}`)) { const [a, b] = [P(m[1]), P(m[2])]; return [[a, b], (p, i) => side(i, pos(p, a)) && side(i, pos(p, b)) && pos(p, a) + pos(p, b) === 2 * i]; } if (x(`next to both ${A} and ${A}`)) { const [a, b] = [P(m[1]), P(m[2])]; return [[a, b], (p, i) => side(i, pos(p, a)) && side(i, pos(p, b))]; }
    assert.ok(x(`in the same row as ${A} and in the same column as ${A}`), s); const [a, b] = [P(m[1]), P(m[2])]; return [[a, b], (p, i) => R(i) === R(pos(p, a)) && C(i) === C(pos(p, b))]; };
  const said = c.notes[0].text.split(/(?<=[.])\s+/).map((x) => { const m = /^(?:The (\w+) is|(?:I|We) hid the (\w+)|You will find the (\w+)|Look for the (\w+)) (.*)\.$/.exec(x); assert.ok(m, x); return { o: m[1] || m[2] || m[3] || m[4], f: clue(m[5]) }; });
  const own = said.map((x) => x.o), free = ALL.filter((i) => !Object.values(at).includes(i)), out = []; assert.equal(new Set(own).size, own.length); const ready = (p, x) => x.f[0].every((a) => pos(p, a) !== undefined), go = (k, p) => { for (const x of said) if (p[x.o] !== undefined && ready(p, x) && !x.f[1](p, p[x.o])) return; if (k === own.length) { out.push({ ...p }); return; } for (const i of free) if (!Object.values(p).includes(i)) go(k + 1, { ...p, [own[k]]: i }); }; go(0, {});
  const lock = c.psText ? free.filter((i) => out.length === 1 && !Object.values(out[0]).includes(i) && clue(/ a lock (.*)\.$/.exec(c.psText)[1])[1](out[0], i)) : []; return { all: out, lock };
}
for (const grade of BAND) test(`mine level 4, grade ${grade}: exactly one note can be the joke, a second solver proves it from what is open`, () => {
  const rnd = prng(41 + grade), forms = [[0, 0], [0, 0]], texts = new Set(); for (const no of [0, 1, 2, 3]) for (const id of M.jokesOf(no, grade)) for (let k = 0; k < 25; k++) {
    const c = M.makeJokeCave({ grade, no, id, rnd }), n3 = no === 3; assert.equal(c.big[0].id, id); const s = solve4(c); assert.equal(s.length, 1, JSON.stringify(c.notes.map((n) => n.text))); assert.equal(s[0].joke, c.joke); assert.ok(s[0].sure, 'both facts can be proved'); assert.deepEqual(s[0].big, c.big.map((b) => b.cell).sort((a, b) => a - b)); assert.equal(c.big.length, n3 ? 2 : 1);
    for (const n of c.notes) { goodLine(n.text, 175); if (n3) goodLine(n.ps.slice(5), 85); else assert.equal(n.ps, ''); for (const w of M.marksOf(n)) assert.ok(n.text.toLowerCase().includes(w.toLowerCase()), `${w}: ${n.text}`); goodLine(n.why, 95); texts.add(n.text.replace(/lamp|ladder|cart|bucket|drum|barrel|shovel|helmet/g, 'T')); if (n3) forms[+n.joke][+/aren't|can't|no small|None/.test(n.text)] += 1; }
    assert.equal(c.wall[c.notes[c.joke].cell], 'joke'); if (n3) assert.equal(c.wall[c.notes[1 - c.joke].psCell], 'none'); const things = no === 0 ? 0 : 3; assert.equal(c.open.length, things); assert.equal(c.wall.filter((x) => x === 'gem').length, no === 2 ? 3 : no ? 2 : 0); assert.equal(c.wall.filter((x) => x === 'lock').length, 0);
    for (const i of ALL) if (['none', 'joke'].includes(c.wall[i]) && !c.open.includes(i)) { const r = M.jokeReason(c, i); goodLine(r.line, 110); if (r.mark) assert.ok((c.notes[r.note].text + c.notes[r.note].ps).includes(r.mark)); assert.equal(!!r.boing, i === c.notes[c.joke].cell); }
  } assert.ok(texts.size > 150); for (const f of forms) assert.ok(f[0] / (f[0] + f[1]) > 0.3 && f[0] / (f[0] + f[1]) < 0.7, 'the form of the sentence does not give the joke away ' + JSON.stringify(forms));
});
for (const grade of BAND) test(`mine level 5, grade ${grade}: the chain has exactly one answer, tried out with every place of the crystals`, () => {
  const rnd = prng(51 + grade), texts = new Set(), first = [0, 0]; for (const no of [0, 1, 2, 3]) for (const id of no ? M.chainsOf(no) : ['']) for (let k = 0; k < 40; k++) {
    const c = M.makeDoorCave({ grade, no, id, rnd }), s = solve5(c), t = c.notes[0].text; assert.equal(s.all.length, 1, `${s.all.length} answers: ${t}`); for (const b of c.big) { assert.equal(s.all[0][b.stone], b.cell, t); assert.ok(t.includes(b.phrase) && t.includes(b.said)); } assert.equal(c.big.length, no ? 3 : 2); goodLine(t, 175); texts.add(t.replace(/ladder|cart|bucket|drum|barrel|shovel|helmet/g, 'T')); if (no) { assert.deepEqual(s.lock, [c.lock.cell], c.psText); goodLine(c.psText.slice(5), 85); assert.equal(c.wall[c.lock.cell], 'lock'); }
    assert.equal(c.writer, ['flint', 'flint', 'opal', 'folks'][no]); assert.deepEqual([...c.order].sort(), c.big.map((b) => b.stone).sort()); if (no > 1) assert.notDeepEqual(c.order, c.big.map((b) => b.stone), 'the door asks for another order than the chain'); if (no > 1) first[+t.startsWith(c.big[0].said)] += 1; if (no) assert.ok(c.big.filter((b) => M.OWNERS.includes(b.q.a) || M.OWNERS.includes(b.q.b)).length > 1, 'two lamps at least');
    for (const i of ALL) if (c.wall[i] === 'none') for (const got of [[], [c.big[0].cell], c.big.slice(0, 2).map((b) => b.cell)]) { if (got.length > c.big.length || (!no && got.length === c.big.length)) continue; const r = M.chainReason(c, i, (x) => got.includes(x)); goodLine(r.line, 125); assert.ok((t + c.psText).includes(r.mark)); }
  } assert.ok(texts.size > 200, String(texts.size)); assert.equal(first[1], 0, 'from the second cave on the note does not begin with the start of the chain');
});
test('mine: the words of the last levels, the saves of three levels', () => {
  for (const s of [M.OPAL_SAYS, M.SECRET, ...M.RIDDLES, ...M.LETTERS]) goodLine(s, 105); assert.equal(new Set([...M.RIDDLES, ...M.LETTERS]).size, 14); const L = M.LATE; for (const k of LATE) for (const s of [L[k].trial, L[k].extra, L[k].tried, L[k].again, ...L[k].hello]) goodLine(s, 90);
  for (const o of M.CRYSTALS) for (const n of [1, 2]) { goodLine(L.inOrder(o, n - 1), 70); goodLine(L.crystal(o, n), 70); } for (const o of M.OWNERS) goodLine(L.lamp(o), 80); for (const n of [1, 2, 3]) { goodLine(L.stillC(n), 90); goodLine(L.wasC(n), 90); } for (const n of [0, 1, 7, 9]) goodLine(L.shut(n), 90); for (const s of [L.all3, L.lockLeft, L.open, L.noLeft(true), L.noLeft(false)]) goodLine(s, 90);
  const old = { mini: { lv: { mine: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [150, 140, 120], seen: ['over'], miss: ['nk'], tries: 0, diary: 7 } } } }, st = lvOf(old, 'mine', 5); assert.equal(st.top, 4, 'a star in level 3 opens level 4'); assert.deepEqual(st.stars, [3, 2, 1, 0, 0]); assert.equal(st.diary, 7); for (const level of LATE) { const g = deepGame(prng(3), { level, st, grade: 6, cards: CARDS[6] }); assert.equal(g.pagesRead(), 7); }
  assert.equal(lvOf({ mini: { lv: { mine: { top: 3, stars: [1, 1, 0] } } } }, 'mine', 5).top, 3); for (const bad of [NaN, -2, 'x', null, {}]) assert.equal(M.countOf({ jokes: bad }, 'jokes', 8), 0); assert.equal(M.countOf({ jokes: 99 }, 'jokes', 8), 8); for (const level of LATE) { const p = M.sampleLate(level, 8, prng(2), 6); assert.ok(p.length === 6 && p.every((x) => x.ask && x.answer)); }
});

// ---------------------------------------------------------------- players
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length], near8 = (i, j) => i !== j && Math.abs(R(i) - R(j)) < 2 && Math.abs(C(i) - C(j)) < 2;
/** The rock with the best chance of a small gem, from the open numbers alone. */
function best(g, r, skip = []) {
  const w = g.cave.wall, open = ALL.filter((i) => g.open[i] && w[i] !== 'thing'), un = ALL.filter((i) => !g.open[i] && w[i] !== 'thing' && !skip.includes(i)), got = open.filter((i) => ['gem', 'lock'].includes(w[i])), k = (g.level > 3 ? w.filter((x) => x === 'gem' || x === 'lock').length : 3) - got.length, nums = open.map((i) => [i, M.sparkles(w, i) - got.filter((j) => near8(i, j)).length]), n = new Map(un.map((i) => [i, 0])); if (!k) return -1;
  const go = (s, a) => { if (a.length === k) { if (nums.every(([i, v]) => a.filter((j) => near8(i, j)).length === v)) for (const j of a) n.set(j, n.get(j) + 1); return; } for (let q = s; q < un.length; q++) go(q + 1, [...a, un[q]]); }; go(0, []); const top = Math.max(-1, ...n.values()); return pick(un.filter((i) => n.get(i) === top), r) ?? -1;
}
const HANDS = {
  random: { dig: (g, r) => pick(ALL.filter((i) => !g.open[i] && g.cave.wall[i] !== 'thing'), r), word: (g, r) => Math.floor(r() * 3) }, still: null,
  blind: { dig: best, word: (g, r) => Math.floor(r() * 3) },
  half: { dig: (g, r) => { for (const n of g.cave.notes) if (!g.open[n.cell]) { const h = (n.groups.length === 1 ? M.halfOf(g.cave.things, n.groups[0].any[0]) : M.placesOf(g.cave.things, [n.groups[0]])).filter((i) => !g.open[i]); if (h.length) return pick(h, r); } return best(g, r); }, word: (g) => g.lock.a },
  reader: { dig: (g, r) => { const n = g.cave.notes.find((x) => !g.open[x.cell]); return n ? means(g.cave.things, n.text)[0] : best(g, r, g.cave.psText ? means({ none: -1 }, `It is ${/in the .*(?=\.)/.exec(g.cave.psText.slice(5))[0]}.`) : []); }, word: (g) => g.lock.a },
};
/** Somebody who does not count: any closed rock that touches a number. */
const near0 = (g, r) => { const w = g.cave.wall, un = ALL.filter((i) => !g.open[i] && w[i] !== 'thing'), l = un.filter((i) => ALL.some((j) => g.open[j] && w[j] !== 'thing' && M.sparkles(w, j) > 0 && near8(i, j))); return pick(l.length ? l : un, r); };
const known = new WeakMap(), solved = (g) => { if (!known.has(g.cave)) known.set(g.cave, g.level === 4 ? solve4(g.cave)[0] : solve5(g.cave)); return known.get(g.cave); };
/** Players of the last levels. half: level 4 knows all the rules but guesses which note is the joke; level 5 understands every place and the chain, but not whose lamp is "mine" or "hers". */
function late(name) {
  const right = name === 'reader', guess = new WeakMap(), word = (g) => g.lock.a;
  return { word, dig: (g, r) => {
    const c = g.cave, hid = c.big.filter((b) => !g.open[b.cell]), slip = name === 'child' && r() < (g.level === 4 ? 0.13 : 0.2), wrong = () => pick(ALL.filter((i) => !g.open[i] && c.wall[i] !== 'thing' && c.wall[i] !== 'big'), r);
    if (g.level === 4) {
      if (!hid.length) return right || (name === 'child' && r() < 0.8) ? best(g, r) : near0(g, r); if (right) return solved(g).big.find((i) => !g.open[i]); if (!guess.has(c)) guess.set(c, name === 'child' ? (slip ? 1 - c.joke : c.joke) : r() < 0.5 ? 1 : 0); let j = guess.get(c); if (g.boom || c.notes.some((n) => !n.joke && g.open[n.cell])) j = c.joke;
      const to = [c.notes[1 - j].cell, c.notes[j].psCell].filter((i) => i >= 0 && !g.open[i]); if (name === 'child' && r() < 0.06) return wrong(); return to[0] ?? wrong();
    }
    if (!hid.length) return c.lock && !g.open[c.lock.cell] ? (right ? solved(g).lock[0] : name === 'child' ? (slip ? wrong() : c.lock.cell) : halfway(g, c.lock, r)) : -1;
    if (right) return solved(g).all[0][c.order.find((o) => !g.open[solved(g).all[0][o]])]; if (name === 'child') return slip ? (r() < 0.6 ? halfway(g, hid[0], r) : wrong()) : hid[0].cell; return halfway(g, hid.find((b) => [b.q.a, b.q.b].every((a) => !a || c.things[a] !== undefined || g.found.includes(a))) || hid[0], r);
  } };
}
function halfway(g, b, r) {
  const c = g.cave, free = ALL.filter((i) => !g.open[i] && c.wall[i] !== 'thing'), at = { ...c.things, ...Object.fromEntries(c.big.filter((x) => g.open[x.cell]).map((x) => [x.stone, x.cell])) }, lamps = (k) => (M.OWNERS.includes(b.q[k]) ? M.OWNERS : [b.q[k]]), hits = [];
  for (const p of lamps('a')) for (const q of lamps('b')) if (p !== q) hits.push(...free.filter((i) => M.fits(at, { ...b.q, a: p, b: q }, i))); return pick(hits.length ? hits : free, r);
}
const LATE_HANDS = { random: HANDS.random, still: null, blind: HANDS.blind, half: late('half'), reader: late('reader'), child: late('child') };
const tapRock = (g, i) => g.click(PLACE.X0 + (i % 5 + 0.5) * PLACE.S, PLACE.Y0 + (Math.floor(i / 5) + 0.5) * PLACE.S);
/** One whole visit on the real board. */
function visit(hand, rnd, o, each = null) {
  const g = deepGame(rnd, { cards: CARDS[o.grade || 6], ...o }); if (!hand) { g.update(600); g.update(600); g.update(600); assert.ok(!g.over && g.gems === 0); return {}; } let guard = 0;
  while (!g.over && guard++ < 1500) { if (g.phase === 'start' || g.phase === 'lift' || g.phase === 'door' || g.pause || g.shown || g.calm > 0 || g.busy > 0) { g.update(g.shown || g.pause ? 12 : 0.6); continue; } if (each && each(g) === true) continue; if (g.phase === 'lock') { g.key('Digit' + (hand.word(g, rnd) + 1)); continue; } const i = hand.dig(g, rnd); if (i < 0) g.key('KeyL'); else tapRock(g, i); }
  assert.ok(g.over, 'the visit ends'); g.update(3); return g.done();
}
const VISITS = +process.env.VISITS || 150;
for (const level of LEVELS) test(`mine level ${level}: guessing, standing still and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { half: [0, 0.45], ...(VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.06] } : {}) }), []); assert.equal(rates.reader.clean, 1); assert.ok(rates.reader.skill > 0.5 && rates.half.skill < 0.12 && rates.half.clean < 0.03, JSON.stringify(rates)); assert.equal(rates.blind.clean, 0);
});
for (const level of LATE) test(`mine level ${level}: who guesses the joke or the crystal does not win, reading does, also with mistakes (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(LATE_HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS, ['random', 'still', 'blind', 'half', 'reader', 'child']); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { half: [0, VISITS < 1000 ? 0.52 : 0.45], child: [VISITS < 1000 ? 0.8 : 0.85, 1], ...(VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.06] } : {}) }), []); assert.equal(rates.reader.clean, 1); assert.ok(rates.reader.skill > (level === 5 ? 0.99 : 0.5) && rates.half.skill < 0.12 && rates.half.clean < (level === 4 ? 0.2 : 0.08), JSON.stringify(rates));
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

// ---------------------------------------------------------------- the board of the two last levels
const toCell = (g, i) => { while (R(g.sel) !== R(i)) g.key(R(g.sel) < R(i) ? 'ArrowDown' : 'ArrowUp'); while (C(g.sel) !== C(i)) g.key(C(g.sel) < C(i) ? 'ArrowRight' : 'ArrowLeft'); assert.equal(g.sel, i); };
for (const how of ['keys', 'finger']) for (const level of LATE) test(`mine level ${level}: a whole first visit with ${how} only, one wrong stroke, every picture drawn`, () => {
  for (const grade of BAND) {
    const rnd = prng(level * 7 + grade), lv = { ...lvl(level, { first: true }), st: lvOf({ mini: { lv: { mine: { top: 3, stars: [2, 1, 1], diary: 5 } } } }, 'mine', 5) }, g = withLevel(deepGame(rnd, { ...lv, grade, cards: CARDS[grade] }), 'mine', lv), met = new Set(), hit = (i) => { if (how === 'keys') { toCell(g, i); g.key('Space'); } else tapRock(g, i); }, on = () => { if (how === 'keys') g.key('Enter'); else g.click(280, 470); }; let guard = 0, wrong = 0, crossed = 0, letters = 0, jokes = 0;
    run(g, 0.6); assert.ok(frame(g).join(' ').includes(M.LEVELS[level - 1].en)); on(); assert.ok(!g.card.open);
    while (!g.over && guard++ < 1500) {
      frame(g, guard * 0.3); if (g.step) met.add(g.phase);
      if (g.phase === 'page' || g.phase === 'box') { const x = g.page ? g.page.text : g.box.text, words = frame(g, guard).join(' '); for (const w of x.split(' ')) assert.ok(words.includes(w), `"${w}" of ${x}`); assert.equal(lastSaid(), clean(x)); if (g.page && g.page.kind === 'joke') jokes += 1; if (g.page && g.page.kind === 'letter') letters += 1; run(g, 1.6); frame(g, guard); const n = g.left; on(); run(g, 0.1); if (how === 'keys') g.key('Enter'); assert.ok(g.phase === 'dig' && g.left === n, 'the press that closes a card digs nothing'); continue; }
      if (g.phase === 'lock') { if (g.shown || g.calm > 0) { run(g, 0.4); continue; } if (how === 'keys') g.key('Digit' + (g.lock.a + 1)); else { const b = PLACE.opt(g.lock.a); g.click(b.x + 9, b.y + 9); } continue; }
      if (g.phase === 'door') { run(g, 0.3); if (g.door && g.door.t > 3.2) on(); continue; } if (g.phase !== 'dig' || g.pause || g.calm > 0 || g.busy > 0) { run(g, 0.2); continue; }
      const words = frame(g, guard).join(' '), n = g.cave.notes[g.note]; for (const w of (n.text + ' ' + (n.ps || g.cave.psText)).split(' ').filter(Boolean)) assert.ok(words.includes(w), `"${w}" is not in the picture`); g.hear(); assert.ok(lastSaid().includes(clean(n.text)));
      if (level === 4 && !crossed) { crossed = 1; const was = g.note; if (how === 'keys') g.key('KeyN'); else g.click(PLACE.tabs[1 - was].x + 20, PLACE.tabs[1 - was].y + 20); assert.equal(g.note, 1 - was); if (how === 'keys') g.key('KeyJ'); else { g.click(PLACE.chalk.x + 30, PLACE.chalk.y + 30); g.click(PLACE.tabs[1 - was].x + 20, PLACE.tabs[1 - was].y + 20); g.click(PLACE.chalk.x + 30, PLACE.chalk.y + 30); } assert.ok(g.crossed.has(1 - was) && g.tool === 'dig' && g.left === 3); assert.ok(frame(g, guard).includes('JOKE')); continue; }
      if (g.step.no === 2 && !wrong) { wrong = 1; const i = g.cave.wall.indexOf('joke'), left = g.left, first = level === 5 ? g.cave.big[0] : null; assert.ok(i >= 0); if (first) { const at = g.cave.things, k = M.OWNERS.includes(first.q.a) ? 'a' : 'b', j = ALL.find((q) => g.cave.wall[q] === 'joke' && M.OWNERS.some((o) => M.fits(at, { ...first.q, [k]: o }, q))); if (j !== undefined) hit(j); else hit(i); } else hit(i); assert.equal(g.left, left - (level === 5 ? 2 : 1), 'only in level 5 the box takes a pickaxe'); assert.match(g.msg.line, /^Boing!/); frame(g, guard); if (level === 4) assert.ok(g.crossed.has(g.cave.joke) && g.shakes === 2); continue; }
      const hid = g.cave.big.filter((b) => !g.open[b.cell]), i = hid.length ? solved(g).all ? solved(g).all[0][g.cave.order.find((o) => !g.found.includes(o))] : solved(g).big.find((q) => !g.open[q]) : ALL.find((q) => ['gem', 'lock'].includes(g.cave.wall[q]) && !g.open[q]);
      if (i === undefined) { if (how === 'keys') g.key('KeyL'); else g.click(PLACE.lift.x + 40, PLACE.lift.y + 40); run(g, 0.2); continue; } const left = g.left; hit(i); assert.equal(g.left, left - 1); run(g, 0.1); frame(g, guard + 0.1);
    }
    assert.ok(g.over, 'it ends'); for (const p of level === 4 ? ['dig', 'page', 'box'] : ['dig', 'page', 'lock', 'door']) assert.ok(met.has(p), p); run(g, 1.6); assert.ok(frame(g).includes(`${g.gems} gems`)); run(g, 1.5); const r = g.done(), p = {}; assert.ok(r.goal && !r.clean && r.level === level, String(r.score)); if (level === 4) assert.ok(jokes === 1 && r.keep.jokes === 1 && r.keep.diary === 8); else assert.ok(letters === M.lettersRead(r.keep.letters) && letters >= 2 && g.opened && r.skill);
    assert.equal(finish(p, 'mine', 5, level, r).goal, true); assert.equal(p.mini.lv.mine[level === 4 ? 'jokes' : 'letters'], level === 4 ? 1 : r.keep.letters); assert.equal(g.book()[1], level === 4 ? 1 : letters);
  }
});
test('mine, last levels: the door stays shut below ten lamps, nothing blocks an idle or early end; double presses; how long a visit is; big enough words', () => {
  { const g = deepGame(prng(5), { level: 5, cards: CARDS[6] }); let k = 0; while (!g.over && k++ < 900) { if (g.phase === 'dig' && !g.pause && g.calm <= 0) { g.key('KeyL'); if (g.sure) g.key('KeyL'); } else if (g.phase === 'door') frame(g, k); run(g, 0.4); } assert.ok(g.over && !g.opened && g.gems === 0); run(g, 3); assert.ok(frame(g).join(' ').includes('still shut')); assert.ok(!g.done().goal); }
  for (const level of LATE) { const g = deepGame(prng(8), { level, cards: CARDS[6] }), b = deepGame(prng(8), { level, helper: true, cards: CARDS[6] }); ready(g); ready(b); assert.equal(b.left, g.left + 1); const i = ALL.find((k) => g.cave.wall[k] === 'none' && !g.open[k]), n = g.left; tapRock(g, i); tapRock(g, i); run(g, 1); assert.equal(g.left, n - 1); assert.ok(g.help.length < 420, String(g.help.length)); const thing = Object.values(g.cave.things)[0]; tapRock(g, thing); assert.equal(g.left, n - 1, 'a thing costs nothing'); }
  for (const level of LATE) { const all = []; for (const grade of BAND) for (let s = 0; s < 6; s++) { const g = deepGame(prng(500 + s), { level, grade, cards: CARDS[grade] }); let sec = 0, guard = 0; const pass = (t) => { sec += t; run(g, t, 0.1); }, small = () => { const f = fakeCanvas(); g.draw(f.ctx, 560, 560, sec); for (const q of f.said) if (/[a-z]{3} [a-z]/.test(q.s)) assert.ok(q.px >= 15 || !/^[\x20-\x7e]+$/.test(q.s), `${q.px}: ${q.s}`); };
    while (!g.over && guard++ < 9000) { if (g.phase === 'lock' && !g.shown && g.calm <= 0) { pass(g.lock.text.split(' ').length * 0.6 + 4); small(); g.key('Digit' + (g.lock.a + 1)); continue; } if (g.phase === 'dig' && !g.pause && g.calm <= 0 && g.busy <= 0) { small(); const words = g.cave.notes.map((x) => x.text).join(' ').split(' ').length, first = !g.found.length; pass(first ? words * 0.6 + (level === 4 ? 14 : 10) : 8); const i = LATE_HANDS.reader.dig(g, prng(guard)); if (i < 0) g.key('KeyL'); else tapRock(g, i); continue; } if ((g.phase === 'page' || g.phase === 'box' || g.phase === 'door' || g.phase === 'reveal') && guard % 3 === 0) small(); pass(0.2); }
    assert.ok(g.over); all.push(sec / 60); } const mean = all.reduce((a, b) => a + b, 0) / all.length; if (process.env.VISITS) console.log('minutes', level, mean.toFixed(1), Math.max(...all).toFixed(1)); assert.ok(mean > 2.5 && Math.max(...all) < 8, String(mean)); }
});
test('mine, last levels: the best jokes and letters are counted, a second visit goes on, the cards of the ideas draw', () => {
  for (const level of LATE) { const st = { seen: [], miss: [], pts: [], stars: [], jokes: 7, letters: 7, diary: 12 }, r = visit(LATE_HANDS.reader, prng(6), { level, st }); assert.equal(level === 4 ? r.keep.jokes : r.keep.letters, level === 4 ? 8 : 63); assert.deepEqual([[0, 1], [7, 3], [1, 1], [63, 2], [9, 1]].map(([b, no]) => M.letterFor(b, no)), [0, 5, 3, 1, 0]); assert.equal(r.seen.length, 3); assert.ok(r.clean && r.miss.length === 0); const bad = visit(LATE_HANDS.half, prng(16), { level, st: { ...st, jokes: 'x', letters: null } }); assert.ok(bad.score >= 0); }
  const f = fakeCanvas(); for (const level of LATE) for (let t = 0; t < 8; t += 0.4) deepGame(prng(1), { level }).ideaPic(f.ctx, t);
});
test('mine, last levels: the door keeps the crystals of all caves, a box with a spring always says so, "next to both" never means two rocks', () => {
  const g = deepGame(prng(12), { level: 5, cards: CARDS[6], first: true }); let guard = 0; while (g.phase !== 'door' && guard++ < 1500) { ready(g); if (g.phase === 'lock') { g.key('Digit' + (g.lock.a + 1)); continue; } if (g.phase !== 'dig') { run(g, 0.3); continue; } const i = LATE_HANDS.reader.dig(g, prng(guard)); if (i < 0) g.key('KeyL'); else tapRock(g, i); } assert.equal(g.inDoor.length, 9, 'nine crystals, without the two of the first try');
  for (let s = 0; s < 6; s++) { const h = deepGame(prng(60 + s), { level: 4, cards: CARDS[6] }); ready(h); tapRock(h, h.cave.big[0].cell); ready(h); const i = h.cave.wall.indexOf('joke'); tapRock(h, i); assert.match(h.msg.line, /^Boing! No gem here/); assert.ok(!h.slips && !h.boom, 'after the big stone a box is only fun'); }
  const rnd = prng(31); for (const grade of BAND) for (let k = 0; k < 400; k++) { const c = M.makeDoorCave({ grade, no: 1 + k % 3, rnd }), at = { ...c.things, ...Object.fromEntries(c.big.map((b) => [b.stone, b.cell])) }; for (const b of c.big) { const n = ALL.filter((i) => c.wall[i] !== 'thing' && M.fits(at, b.q, i) && i !== at[b.q.a] && i !== at[b.q.b]); const later = c.big.slice(c.big.indexOf(b) + 1).map((x) => x.cell); assert.deepEqual(n.filter((i) => !later.includes(i)), [b.cell], b.said); } }
  assert.equal(M.gemsOf(1), '1 gem'); assert.equal(M.gemsOf(0), '0 gems');
});

test('mine: a word that goes wrong at the shut rock is given back in `lost`, apart from the notes the game chooses again', () => {
  let locks = 0; for (let s = 1; s < 9; s++) {
    const bad = [], wrong = visit({ ...HANDS.reader, word: (g) => { bad.push(g.lock.card.id); return (g.lock.a + 1) % 3; } }, prng(s), { level: 1, grade: 6 }); locks += bad.length;
    assert.deepEqual([...wrong.lost].sort(), [...new Set(bad)].sort()); assert.ok(wrong.lost.every((id) => CARDS[6].some((c) => c.id === id) && !wrong.miss.includes(id))); assert.ok(wrong.lost.every((id) => wrong.words.some((c) => c.id === id)));
    assert.deepEqual(visit(HANDS.reader, prng(s), { level: 1, grade: 6 }).lost, []);
  } assert.ok(locks > 3, String(locks));
});
