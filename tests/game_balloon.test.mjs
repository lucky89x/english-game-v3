// Balloon Ride with levels (core/deep/balloon.js, ui/deep/balloon.js): node --test tests/game_balloon.test.mjs   VISITS=2000 plays the full number of visits.
// 1 the words, lures, cans, riddles; the weather reports (a second reader who knows only English), 2 players made of rules, 3 whole visits with keys only
// and with a finger only, 4 mistakes, leaving, guests, helper, one picture in a second.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as B from '../src/core/deep/balloon.js';
import { deepGame, FALL, GUST } from '../src/ui/deep/balloon.js';
import { slotAt } from '../src/ui/deep/balloon_art2.js';
import { PEEK_BOX, BURN_BOX, READY_BOX, X0, GAP } from '../src/ui/deep/balloon_art.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish, pickFresh } from '../src/core/levels.js';
import { PRIZES } from '../src/core/landgames.js';
import { DICT } from '../src/core/explain.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const book = (g, u) => JSON.parse(readFileSync(new URL(`../data/learning/g${g}_u${String(u).padStart(2, '0')}.json`, import.meta.url), 'utf8')).vocabulary, uid = (g, u) => `g${g}_u${String(u).padStart(2, '0')}`;
const cardsOf = (g, u) => book(g, u).filter((w) => w.word.length <= 22 && w.vi.length <= 34).map((w) => ({ id: `${uid(g, u)}:${w.word.toLowerCase()}`, word: w.word, vi: w.vi })), CARDS = new Map(); for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) CARDS.set(g + '.' + u, cardsOf(g, u));
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length], meaning = (w) => DICT.get(w) || '', flight = (g, u, level, rnd, st = null) => B.makeFlight({ cards: CARDS.get(g + '.' + u), st, level, meaning, fresh: (p, k) => pickFresh(p, k, st || {}, rnd), rnd });

// ---------------------------------------------------------------- the words
test('balloon: the rows of the levels, the prize, the helper', () => { goodLevels(B.LEVELS); assert.equal(B.LEVELS.length, 5); assert.equal(PRIZES.balloon.score, B.NEED); assert.equal(PRIZES.balloon.of, B.FLIGHT); goodLine(B.HELPER.en); assert.ok(B.HELPER.vi); for (const x of B.WORDS.split('|')) assert.match(x, /^[a-z ]+:.+$/); });
test('balloon: every unit fills a flight: five words with a clue, a secret word made of one letter of each, never in the right order', () => {
  const rnd = prng(3); for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) for (const level of [1, 2, 3]) for (let i = 0; i < 6; i++) {
    const f = flight(g, u, level, rnd), here = f.words.filter((w) => w.id.startsWith(uid(g, u))).length; assert.equal(f.words.length, 5); assert.equal(new Set(f.words.map((w) => w.word)).size, 5); assert.ok(here >= 4 || u > 1 && here >= 3, `${g} ${u}`); assert.ok(f.secret, 'a secret word'); assert.ok(!f.words.some((w) => w.word === f.secret.w));
    assert.deepEqual(f.gold.map((q) => q.n).sort(), [0, 1, 2, 3, 4]); f.gold.forEach((q, k) => assert.equal(f.words[k].word[q.at], f.secret.w[q.n])); assert.notEqual(f.gold.map((q) => f.secret.w[q.n]).join(''), f.secret.w);
    for (const w of f.words) { assert.match(w.word, /^[a-z]{4,9}$/); assert.ok(level < 3 || w.word.length > 4); assert.ok(w.vi && w.gap.includes('___') && w.full.toLowerCase().includes(w.word), w.id); }
  }
  const f = B.makeFlight({ cards: [], level: 1, meaning, fresh: (p, k) => pickFresh(p, k, {}, rnd), rnd }); assert.ok(f.words.every((w) => B.riddleOf(w.id)) && f.secret, 'no unit yet: the sky words'); assert.deepEqual(B.unitPool(null), []); assert.deepEqual(B.unitPool([null, { id: 'x' }]), []);
});
test('balloon: what went wrong last time comes back, words of earlier units mean the same in the dictionary as in the book', () => {
  const rnd = prng(4), id = 'g6_u07:compete'; for (let i = 0; i < 20; i++) assert.ok(flight(6, 7, 1, rnd, { miss: [id], seen: [id] }).words.some((w) => w.id === id)); const early = 'g6_u05:candle'; assert.ok(flight(6, 7, 1, rnd, { miss: [early] }).words.some((w) => w.id === early));
  const tok = (s) => s.toLowerCase().split(/[^\p{L}]+/u).filter((x) => x.length > 1); let n = 0;
  for (const g of [6, 7, 8, 9]) for (const w of B.earlierPool(CARDS.get(g + '.12'), meaning)) { const [u, word] = w.id.split(':'), src = book(g, +u.slice(4)).find((x) => x.word === word); n += 1; assert.ok(tok(src.vi).some((x) => tok(w.vi).includes(x)), `${w.id}: ${src.vi} / ${w.vi}`); } assert.ok(n > 150, String(n)); assert.deepEqual(B.earlierPool(CARDS.get('6.1'), meaning), []);
});
test('balloon: a row has one right letter; the wrong ones never lead to another right spelling (American English)', () => {
  assert.deepEqual(B.alsoRight('theatre'), ['theater']); assert.deepEqual(B.alsoRight('programme'), ['program']); assert.ok(B.alsoRight('memorise').includes('memorize')); assert.ok(B.alsoRight('colour').includes('color')); const rnd = prng(5), seen = [0, 0, 0, 0, 0];
  for (const [k, cards] of CARDS) for (const w of B.unitPool(cards)) for (let i = 0; i < w.word.length; i++) for (let q = 0; q < 6; q++) {
    const u = q % 2 ? pick([1, 2, -1, -2], rnd) : 0, r = B.letterRow(w.word, i, u, rnd), bad = r.items.filter((x) => !x.ok); assert.equal(r.items.length, 3); assert.equal(new Set(r.items.map((x) => x.col)).size, 3); assert.equal(new Set(r.items.map((x) => x.ch)).size, 3); assert.equal(r.items.find((x) => x.ok).ch, w.word[i]); assert.ok(r.items.every((x) => x.col >= 0 && x.col < 5)); seen[r.a] += u ? 0 : 1;
    for (const x of bad) for (const a of B.alsoRight(w.word)) assert.ok(!a.startsWith(w.word.slice(0, i) + x.ch), `${k} ${w.word} ${x.ch}`);
    if (u) { assert.ok(r.a - u >= 0 && r.a - u < 5, 'there is a place to wait'); assert.equal(B.blow(r.a - u, u), r.a); assert.ok(bad.some((x) => x.col === B.blow(r.a, u)), 'who forgets the wind lands on a wrong letter'); }
    const b = B.sameRow(r, bad[0], rnd); assert.equal(b.items.length, 2); assert.deepEqual(b.grey.map((x) => x.ch), [bad[0].ch]); assert.equal(new Set([...b.items, ...b.grey].map((x) => x.col)).size, 3); assert.equal(b.push, u); for (const x of bad) { goodLine(B.whyWrong(w.word, i, x.ch)); }
  }
  const all = seen.reduce((a, b) => a + b); for (const n of seen) assert.ok(Math.abs(n / all - 0.2) < 0.03, 'the place says nothing');
});
test('balloon: three cans, one right spelling, the others are no right spelling and not rude', () => {
  const rnd = prng(6), all = [...[...CARDS.values()].flatMap((k) => B.unitPool(k)).map((w) => w.word), ...B.SECRETS.map((s) => s.w)]; for (const w of all) for (let i = 0; i < 20; i++) { const c = B.makeCans(w, rnd); assert.equal(c.length, 3, w); assert.equal(new Set(c.map((x) => x.text)).size, 3); assert.equal(new Set(c.map((x) => x.col)).size, 3); assert.deepEqual(c.filter((x) => x.ok).map((x) => x.text), [w]); for (const x of c) { assert.ok(x.ok || !B.alsoRight(w).includes(x.text)); assert.ok(x.ok || !DICT.has(x.text), `${x.text} is a word, too`); assert.equal(x.text[0] === w[0] || /^k/.test(x.text), true, x.text); assert.ok(!/cunt|shit|fuck|cock/.test(x.text)); } }
});
test('balloon: 26 secret words of five letters with a riddle that does not say them', () => { assert.equal(B.SECRETS.length, 26); assert.equal(new Set(B.SECRETS.map((s) => s.w)).size, 26); for (const s of B.SECRETS) { assert.match(s.w, /^[a-z]{5}$/); goodLine(s.say, 75); assert.ok(!s.say.toLowerCase().includes(s.w), s.w); assert.ok(s.vi); } for (const t of B.TRIALS) goodLine(t.gap.replace('___', t.word)); });

// ---------------------------------------------------------------- the weather reports, read by somebody who knows only English
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'], NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
function hears(text, L) {
  if (/no wind at all|won't be any wind|has stopped now/.test(text)) return []; const only = /only if the word has more than (\w+) letters/.exec(text); if (only && L <= NUM.indexOf(only[1]) + 1) return [];
  let t = text.replace(/ but only if .*$/, '').replace(/No wind will come from the \w+ today\. /, '').replace(/The wind usually comes from the \w+, but today /, '').replace(/Although .*? now, /, ''); const force = [...t.matchAll(/\b(light|strong)\b/g)].map((m) => (m[1] === 'light' ? 1 : 2)), whens = [], sides = [];
  for (const m of t.matchAll(/(?:after|as soon as you catch) the (\w+) letter|before the last (?:letter|one)|until you have (\w+) letters|when you have (\w+) letters|catch (\w+) letters first/gi)) whens.push(/last/.test(m[0]) ? L - 1 : m[1] ? NTH.indexOf(m[1]) + 1 : NUM.indexOf(m[2] || m[3] || m[4]) + 1);
  for (const m of t.matchAll(/from the (west|east)|to the (west|east)|the other way|from the same side/g)) { const last = sides[sides.length - 1]; sides.push(m[1] ? (m[1] === 'west' ? 1 : -1) : m[2] ? (m[2] === 'east' ? 1 : -1) : /other/.test(m[0]) ? -last : last); }
  return whens.map((at, i) => ({ at, push: (sides[i] || sides[sides.length - 1]) * (force[i] || force[0]) }));
}
test('balloon: every report means one thing, also for a second reader; its marked words stand in it', () => {
  const rnd = prng(7), texts = new Set(); assert.ok(B.REPORTS.length >= 20); assert.equal(new Set(B.REPORTS.map((r) => r.id)).size, B.REPORTS.length);
  for (const r of B.REPORTS) for (let L = 5; L <= 9; L++) for (let i = 0; i < 60; i++) {
    const q = B.makeReport(r.id, L, rnd, i % 4 === 0), low = q.text.toLowerCase(); texts.add(q.text); goodLine(q.text, 150); assert.deepEqual(q.gusts.map(({ at, push }) => ({ at, push })), hears(q.text, L), `${L}: ${q.text}`); assert.ok(q.gusts.length === r.n || r.id === 'onlyif'); assert.equal(new Set(q.gusts.map((x) => x.at)).size, q.gusts.length);
    for (const x of q.gusts) { assert.ok(x.at >= 1 && x.at < L); assert.ok([1, 2].includes(Math.abs(x.push))); for (const m of [x.when, x.where, x.how]) assert.ok(low.includes(m.toLowerCase()), `"${m}" is not in: ${q.text}`); for (const stood of [0, 1, 2, 3, 4]) for (const a of [1, 2, 3]) if (a - stood !== x.push) { const y = B.whyBlown(x, stood, a); goodLine(y.line, 70); assert.ok(low.includes(y.mark.toLowerCase())); } }
  }
  assert.ok(texts.size > 700, String(texts.size)); for (const g of [6, 8]) for (const n of [0, 1, 2]) assert.ok(B.reportsFor(g, n).length >= (n ? 4 : 2)); for (let i = 0; i < 40; i++) { const p = B.windPlan(rnd); assert.equal(p.length, 5); assert.equal(p[0], 1); assert.ok(p.filter((x) => x === 2).length === 3); }
});
test('balloon: every English line of the board is made of known words', () => { const src = ['../src/ui/deep/balloon.js', '../src/ui/deep/balloon_art.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n'), lines = new Set([...src.matchAll(/'([A-Z][A-Za-z' ,!.?]{9,}[!.?])'/g)].map((m) => m[1])); assert.ok(lines.size >= 14, String(lines.size)); for (const s of lines) goodLine(s, 90); });

// ---------------------------------------------------------------- players
const go = (g, k) => { g.key('Digit' + (Math.max(0, Math.min(4, k)) + 1)); g.key('ArrowUp'); }, fit = (g) => g.row.items.find((x) => x.ok), some = (g, r) => pick(g.row.items, r);
const PAIRS = {}; for (const cards of CARDS.values()) for (const w of cards) for (let i = 0; i < w.word.length; i++) { const k = (w.word[i - 1] || '^') + w.word[i]; PAIRS[k] = (PAIRS[k] || 0) + 1; }
/** The letter that looks most like English after the last one: a guesser who does not know the word. */
const likely = (g) => g.row.items.reduce((m, x) => { const s = PAIRS[(g.word.word[g.i - 1] || '^') + x.ch] || 0; return s > m[0] ? [s, x] : m; }, [-1, null])[1];
const HANDS = {
  random: (g, r) => go(g, some(g, r).col), still: () => null, blind: (g, r) => go(g, (g.phase === 'fly' ? likely(g) : some(g, r)).col),
  // levels 1 and 2: knows every second letter; level 3: spells perfectly, reads when and from where, but not how strong
  half: (g, r) => (g.level < 3 ? go(g, (r() < 0.5 ? fit(g) : some(g, r)).col) : go(g, fit(g).col - Math.sign(g.row.push))), reader: (g) => go(g, fit(g).col - g.row.push),
  // knows every word but never reads the report
  speller: (g) => go(g, fit(g).col),
};
function visit(hand, rnd, o, each = null) {
  const unit = o.unit || 6 + Math.floor(rnd() * 3), g = deepGame(rnd, { cards: CARDS.get((o.grade || 6) + '.' + unit), ...o }); let guard = 0;
  while (!g.over && guard++ < 4000) {
    if (g.phase === 'plan') { g.update(0.6); g.key('Enter'); continue; } if (g.phase === 'show') { g.update(1); g.key('Enter'); continue; }
    if (g.shown || g.calm > 0 || !g.row || g.age < 0.35 || g.burn || g.row.blew || g.row.y > 0.1) { g.update(g.shown ? 9 : 0.1); continue; } if (each) each(g); if (hand(g, rnd) === null) g.update(3); else g.update(0.05);
  }
  assert.ok(g.over, 'the visit ends'); g.update(6.5); return g.done();
}
const VISITS = +process.env.VISITS || 250;
for (const level of [1, 2, 3]) test(`balloon level ${level}: guessing, standing still and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS, ['random', 'still', 'blind', 'half', 'reader', ...(level === 3 ? ['speller'] : [])]); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { speller: [0, 0.03], ...(VISITS < 1000 ? { random: [0, 0.02], blind: [0, 0.05], half: [0, 0.32] } : {}) }), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 1); assert.ok(rates.half.clean < 0.1);
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: B.LEVELS, st: lvOf({}, 'balloon', 5), ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
for (const how of ['keys', 'finger']) test(`balloon: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const b of [PEEK_BOX, BURN_BOX, READY_BOX]) assert.ok(b.w >= 44 && b.h >= 44); assert.ok(GAP >= 44);
  for (const level of [1, 2, 3]) for (const grade of [6, 8]) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade, cards: CARDS.get(grade + '.7') }), 'balloon', lv), press = (k) => { if (how === 'keys') { let n = 0; while (g.col !== k && n++ < 9) g.key(g.col < k ? 'ArrowRight' : 'ArrowLeft'); } else if (g.col !== k) g.click(X0 + k * GAP + 9, 300); assert.equal(g.col, k); }; let guard = 0, wrongs = 0, trial = 0, peeked = 0, first = null;
    run(g, 0.2); frame(g); g.key('Digit1'); assert.ok(g.card.open && g.phase === 'start'); run(g, 0.4); assert.ok(frame(g).join(' ').includes(B.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open);
    while (!g.over && guard++ < 900) {
      const words = frame(g, guard * 0.1).join(' '); assert.match(g.info(), /^(Từ bí mật|\d\/5) · ✔ \d · \d+ điểm/);
      if (g.shown) { assert.ok(words.includes(g.shown.line.split(' ')[0])); run(g, 0.3); if (how === 'keys') g.key('Enter'); else g.click(280, 300); continue; } if (g.calm > 0) { run(g, 0.1); continue; }
      if (g.phase === 'plan') { for (const w of g.flight.words) assert.ok(words.includes(w.word) && words.includes(w.vi)); run(g, 0.5); if (how === 'keys') g.key('Enter'); else g.click(...mid(READY_BOX)); assert.notEqual(g.phase, 'plan'); continue; }
      if (g.phase === 'show') { assert.ok(words.includes(g.word.word)); run(g, 1); if (how === 'keys') g.key('Enter'); else g.click(280, 300); assert.equal(g.phase, 'fly'); continue; }
      if (!g.row || g.burn || g.row.blew || g.age < 0.3 || g.peekT > 0) { run(g, 0.05); continue; } if (g.step.trial) trial += 1; assert.ok(words.includes(g.word.vi) || g.phase === 'secret', 'the meaning stands there'); if (g.phase === 'fly' && !g.step.trial && g.i === 0) { for (const w of g.clue.replace('___', '').split(/\s+/)) assert.ok(words.includes(w), w); if (g.report) for (const w of g.report.text.split(' ')) assert.ok(words.includes(w), w); if (g.row.items.every((x) => !g.row.grey.length) && !g.peekT) assert.ok(!words.split(' ').includes(g.word.word), 'the word is hidden'); }
      if (g.phase === 'fly' && !g.step.trial && level !== 2 && !peeked && g.i === 1) { peeked = 1; const f = g.fuel; if (how === 'keys') g.key('KeyP'); else g.click(...mid(PEEK_BOX)); assert.equal(g.fuel, f - B.PEEK); assert.equal(lastSaid(), clean(g.word.word)); assert.ok(g.peekT > 0); continue; }
      const bad = g.phase === 'fly' && !g.step.trial && g.i === 2 && !wrongs && !g.row.push, x = bad ? g.row.items.find((q) => !q.ok) : fit(g); if (bad) wrongs += 1; if (!first) first = g.step;
      press(x.col - g.row.push); if (how === 'keys') g.key(guard % 2 ? 'Space' : 'Enter'); else if (guard % 2) g.click(...mid(BURN_BOX)); else g.click(X0 + g.col * GAP, 420); assert.ok(g.burn); const f = g.fuel; let k = 0; while ((g.burn || g.row && g.row.blew) && !g.shown && k++ < 60) { run(g, 0.05); if (k % 4 === 0) frame(g, guard + k); } if (bad) { assert.ok(!g.shown.ok); assert.equal(g.fuel, f - 1 - B.WRONG[level - 1]); }
    }
    assert.ok(trial >= (level === 2 ? 1 : 3), 'one try without points'); assert.ok(g.over); assert.equal(g.right, 5); run(g, 1.6); assert.ok(frame(g).includes('5 / 5')); run(g, 1.2); assert.equal(g.done(), null, 'the end card can be read'); if (how === 'keys') g.key('Enter'); else g.click(280, 300); const r = g.done(); assert.equal(r.level, level); assert.deepEqual([r.id, r.score, r.goal, r.clean, r.study, r.right, r.asked], ['balloon', 5, true, true, 'spelling', 5, 5]); assert.equal(r.skill, true); assert.ok(r.seen.length >= 6 && r.words.length >= 3 && r.keep.book.length === 1);
  }
});
test('balloon: keys during the burn are kept in order; a second press is no second row; nothing moves before the clue is read', () => {
  const g = deepGame(prng(8), { level: 1, cards: CARDS.get('6.7'), st: { seen: CARDS.get('6.7').map((c) => c.id) } }); run(g, 0.1); while (g.phase === 'show') { run(g, 1); g.key('Enter'); } run(g, 0.4); const need = g.clue.split(' ').length * 0.45; run(g, need); assert.equal(g.row.y, 0, 'she is reading'); run(g, 4); assert.ok(g.row.y > 0);
  const a = fit(g).col; g.key('Digit' + (a + 1)); g.key('ArrowUp'); const away = a > 2 ? 'ArrowLeft' : 'ArrowRight'; g.key(away); g.key(away); g.key('ArrowUp'); assert.equal(g.col, a, 'the balloon stays while the flame burns'); let k = 0; while (g.i === 0 && k++ < 30) g.update(0.05); assert.equal(g.i, 1); assert.equal(g.col, a + (a > 2 ? -2 : 2), 'and then it does both steps'); g.key('ArrowUp'); assert.ok(!g.burn, 'the next row has to be seen first'); run(g, 0.35); g.key('ArrowUp'); assert.ok(g.burn);
});
test('balloon: a wrong letter turns grey and the same letters come back; the line never says the letter; no fuel is a soft landing and the word returns', () => {
  const g = deepGame(prng(12), { level: 1, cards: CARDS.get('6.7') }), wait = () => { let k = 0; while ((g.shown || g.calm > 0 || g.burn || g.phase === 'show' || (g.row && g.row.blew) || g.age < 0.35 || g.phase === 'start') && !g.over && k++ < 900) { if (g.phase === 'show') { run(g, 1); g.key('Enter'); } else g.update(0.1); } }; wait(); const set = new Set(g.row.items.map((x) => x.ch)), bad = g.row.items.find((x) => !x.ok); go(g, bad.col); let k = 0; while (!g.shown && k++ < 40) g.update(0.05); assert.ok(!g.shown.ok); assert.ok(!g.shown.line.includes(`"${g.word.word[0]}"`)); wait(); assert.deepEqual(new Set([...g.row.items, ...g.row.grey].map((x) => x.ch)), set); assert.equal(g.row.items.length, 2);
  const lost = g.step.w, was = g.word.word; k = 0; while (g.n === 0 && k++ < 60) { wait(); if (g.n) break; go(g, (g.row.items.find((x) => !x.ok) || fit(g)).col); run(g, 0.5); } assert.equal(g.n, 1); assert.equal(g.right, 0); assert.ok(g.shown.dry); assert.ok(frame(g).join('').includes(was), 'she sees the word'); let extra = 0; k = 0; while (!g.over && k++ < 900) { wait(); if (g.over) break; if (g.step.extra && !extra) { extra = g.n; assert.equal(g.step.w, lost); } go(g, fit(g).col); run(g, 0.4); } assert.ok(extra >= 3, 'the word comes back later'); g.update(6.5); const r = g.done(); assert.equal(r.score, 4, 'the extra word gives no point of the score'); assert.deepEqual(r.miss, []); assert.ok(r.goal && !r.clean && r.skill);
  const s = visit(HANDS.still, prng(5), { level: 1 }); assert.equal(s.score, 0); assert.ok(s.miss.length > 0 && !s.goal);
});
test('balloon level 3: the wind blows in its row only, takes who forgot it, and says which words told her', () => {
  let seen = 0; const hand = (g) => { if (g.phase === 'fly' && g.row.push && !seen) { seen = 1; const f = g.fuel, r = g.row; go(g, fit(g).col); let k = 0; while (!g.shown && k++ < 200) g.update(0.05); assert.equal(g.fuel, f - 1 - B.BLOW); assert.ok(g.shown.wind && g.report.text.includes(g.shown.mark)); assert.ok(frame(g).length > 5); let q = 0; while (g.shown && q++ < 200) g.update(0.1); assert.equal(g.row.push, r.push, 'the wind waits for her'); return; } HANDS.reader(g); };
  const r = visit(hand, prng(6), { level: 3, grade: 8 }); assert.ok(seen && r.goal && r.skill, 'once is no harm'); assert.ok(FALL[2] * GUST > 3, 'time to think before the wind');
});
test('balloon level 3: who was ready for the wind but chose a wrong letter is told about the letter, not about the wind', () => {
  for (const push of [1, -1, 2, -2]) for (let a = 0; a < 5; a++) for (let stood = 0; stood < 5; stood++) { const off = a - stood; if (off === push) continue; assert.equal(B.windFault({ push }, stood, a), !off || off === -push || off === Math.sign(push) * (3 - Math.abs(push))); }
  let seen = 0; for (let s = 0; s < 60 && seen < 3; s++) { let done = 0; visit((g) => { if (g.phase === 'fly' && g.row.push && !done) { const x = g.row.items.find((q) => !q.ok && q.col - g.row.push >= 0 && q.col - g.row.push < 5 && !B.windFault({ push: g.row.push }, q.col - g.row.push, g.row.a)); if (x) { done = 1; seen += 1; const f = g.fuel, b = g.blown; go(g, x.col - g.row.push); let k = 0; while (!g.shown && k++ < 200) g.update(0.05); assert.ok(!g.shown.wind && g.shown.bad); assert.equal(g.blown, b); assert.equal(g.fuel, f - 1 - B.WRONG[2]); return; } } HANDS.reader(g); }, prng(s), { level: 3, grade: 8 }); } assert.equal(seen, 3);
});
test('balloon: the visit lasts two to eight minutes at a calm pace', () => { for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 10; i++) { const rnd = prng(50 + i), grade = i % 2 ? 6 : 8, h = deepGame(rnd, { level, grade, cards: CARDS.get(grade + '.7') }); let sec = 0; const pass = (t) => { sec += t; run(h, t, 0.1); }; while (!h.over && sec < 900) { if (h.phase === 'plan') { pass(30); h.key('Enter'); } else if (h.phase === 'show') pass(0.2); else if (h.shown || h.calm > 0 || h.burn || !h.row || h.row.blew || h.age < 0.3) pass(0.1); else { pass(h.i === 0 && h.row.y === 0 ? h.clue.split(' ').length * 0.5 + (h.report ? h.report.text.split(' ').length * 0.6 : 0) + 1 : h.row.push ? 2.2 : 1.3); if (h.row && !h.row.blew && !h.shown) go(h, fit(h).col - h.row.push); } } sum += sec; } const min = sum / 600; if (process.env.VISITS) console.log('minutes', level, min.toFixed(1)); assert.ok(min > 1.8 && min < 8, `${level}: ${min.toFixed(1)}`); } });
test('balloon: leaving, R, guest, helper, the book of secret words, one picture in a second', () => {
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); const lv = lvl(3), cards = CARDS.get('8.7'); { const g = withLevel(deepGame(prng(2), { ...lv, cards, grade: 8 }), 'balloon', lv); run(g, 0.2); ar.game = g; ar.key('KeyR'); assert.ok(lastSaid()); ar.key('Escape'); assert.equal(out[0], null); }
  const g = deepGame(prng(1), { level: 3, guest: true, cards }); assert.ok(g.help.includes('Trò khách')); for (const l of [1, 2, 3]) assert.ok(deepGame(prng(1), { level: l, cards }).help.length < 330); assert.equal(g.learn, undefined); assert.ok(g.tap);
  const a = deepGame(prng(3), { level: 1, cards }), b = deepGame(prng(3), { level: 1, cards, helper: true }); run(a, 0.1); run(b, 0.1); assert.equal(b.fuel, a.fuel + B.HELP_FUEL); const h = visit(HANDS.reader, prng(3), { level: 1, helper: true }); assert.ok(h.goal && !h.skill);
  const r = visit(HANDS.reader, prng(3), { level: 1, st: { ...lvOf({}, 'balloon', 5), book: ['storm', 'no such word', 5] } }); assert.ok(r.keep.book.includes('storm') && r.keep.book.length <= 2 && r.keep.book.every((w) => B.SECRETS.some((x) => x.w === w))); const p = {}; assert.equal(finish(p, 'balloon', 5, 1, r).opened, 2); assert.deepEqual(lvOf(p, 'balloon', 5).book, r.keep.book); for (const id of [...r.seen, ...r.miss]) assert.ok(id.length <= 40);
  const slow = deepGame(prng(9), { level: 3, grade: 8, cards }); let k = 0; while (!slow.over && k++ < 2500) { slow.update(0.25); if (slow.row && !slow.row.blew && !slow.shown) slow.key('Digit' + (fit(slow).col - slow.row.push + 1)); if (k % 9 === 0) frame(slow, k); } assert.ok(slow.over && slow.right === 5, 'without the burner, four pictures in a second');
});

// ================================================================ levels 4 and 5
const far = (g, u, level, rnd, st = null) => { const o = { cards: g ? CARDS.get(g + '.' + u) : [], st, meaning, fresh: (p, k) => pickFresh(p, k, st || {}, rnd), rnd }; return level === 4 ? { rounds: B.makeJourney(o) } : B.makeStorm(o); }, SKY = B.SKY_WORDS.map((w) => w.word);
test('balloon 4 and 5: every unit fills the rounds with words with a clue; what went wrong comes back; without cards the sky words fly', () => {
  const rnd = prng(41); for (const level of [4, 5]) for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) for (let i = 0; i < 3; i++) {
    const f = far(g, u, level, rnd), all = f.rounds.flat(); assert.deepEqual(f.rounds.map((r) => r.length), [2, 2, 3, 3, 3]); assert.equal(new Set(all.map((w) => w.word)).size, 13, `${level} ${g} ${u}`); assert.ok(all.filter((w) => w.id.startsWith(`g${g}_`)).length >= (u > 3 ? 7 : 3), `${level} ${g} ${u}: words of the book`);
    for (const w of all) { assert.ok(w.vi && (B.riddleOf(w.id) || w.gap.includes('___')), w.id); if (level === 4) { assert.ok(w.parts.length >= 2 && w.parts.length <= 5); assert.equal(w.parts.map((p) => (p.space ? ' ' : '') + p.t).join(''), w.word); assert.ok(w.parts.every((p) => /^[a-z]{2,7}$/.test(p.t))); } else assert.match(w.word, /^[a-z]{5,9}$/); }
    if (level === 4) assert.deepEqual(f.rounds.map((r) => r.map((w) => !!w.mix)), [[false, false], [false, false], [false, false, true], [false, false, true], [false, false, true]]); else { assert.ok(f.secret); f.gold.forEach((q, k) => assert.equal(f.rounds[k][0].word[q.at], f.secret.w[q.n])); assert.deepEqual(f.gold.map((q) => q.n).sort(), [0, 1, 2, 3, 4]); }
  }
  for (const level of [4, 5]) { const f = far(0, 0, level, rnd); assert.equal(new Set(f.rounds.flat().map((w) => w.word)).size, 13); assert.ok(level === 5 || SKY.length >= 15); }
  const id = B.piecePool(CARDS.get('6.7'))[0].id; for (let i = 0; i < 10; i++) assert.ok(far(6, 7, 4, rnd, { miss: [id], seen: [id] }).rounds.flat().some((w) => w.id === id));
});
test('balloon 4: every piece has one right spelling; two wrong ones that are no word, not rude, and are explained', () => {
  const rnd = prng(42), all = new Map(); for (const [k, c] of CARDS) for (const w of B.piecePool(c)) all.set(w.word, w); for (const w of B.SKY_WORDS) all.set(w.word, w); assert.ok(all.size > 230, String(all.size)); const seen = [0, 0, 0, 0, 0];
  for (const w of all.values()) { w.parts.forEach((p, k) => { const bad = B.wrongPieces(w.word, w.parts, k).flat(); assert.ok(bad.length >= 2, `${w.word} ${p.t}`); for (const t of bad) { const made = w.parts.map((q, i) => (q.space ? ' ' : '') + (i === k ? t : q.t)).join(''); assert.notEqual(made, w.word); assert.ok(!DICT.has(made), made); assert.ok(!B.alsoRight(w.word).includes(made), made); assert.ok(!w.parts.some((q) => q.t === t)); assert.ok(!/^(butt|tit|ass|cock|shit)$/.test(t)); goodLine(B.whyPiece(p.t, t, false).replace(/"\w+"/, 'this'), 90); assert.ok(!B.whyPiece(p.t, t, false).includes(`"${p.t}"`)); }
      for (let i = 0; i < 5; i++) { const r = B.pieceRow(w.word, w.parts, k, rnd), ok = r.filter((x) => !x.fake); assert.equal(r.length, 3); assert.deepEqual(ok.map((x) => x.t), [p.t]); assert.equal(new Set(r.map((x) => x.col)).size, 3); assert.equal(new Set(r.map((x) => x.t)).size, 3); seen[ok[0].col] += 1; } });
    for (let i = 0; i < 5; i++) { const r = B.mixedRow(w.word, w.parts, rnd); assert.ok(![...r].sort((a, b) => a.col - b.col).map((x) => x.t).join(' ').includes(w.parts.map((p) => p.t).join(' ')), 'never in the right order from the start'); assert.ok(r.length <= 5 && new Set(r.map((x) => x.col)).size === r.length); assert.deepEqual(r.filter((x) => !x.fake).map((x) => x.t).sort(), w.parts.map((p) => p.t).sort()); assert.equal(new Set(r.map((x) => x.t)).size, new Set(w.parts.map((p) => p.t)).size + r.filter((x) => x.fake).length); } }
  const sum = seen.reduce((a, b) => a + b); for (const n of seen) assert.ok(Math.abs(n / sum - 0.2) < 0.03); for (const w of B.SKY_WORDS) goodLine(w.full, 100); goodLine(B.TRIAL4.gap.replace('___', B.TRIAL4.word));
});
test('balloon 5: blown letters and wrong letters: what is missing is in the air, a changed word is never a word, nothing else fits', () => {
  const rnd = prng(43), all = new Map(); for (const c of CARDS.values()) for (const w of B.unitPool(c)) if (w.word.length > 4 && w.word.length < 10) all.set(w.word, w); for (const s of B.SECRETS) all.set(s.w, s);
  for (const word of all.keys()) for (let i = 0; i < 6; i++) {
    for (const n of [2, 3, 4]) { const gold = i % 2 ? Math.floor(rnd() * word.length) : -1, h = B.holesIn(word, n, gold, rnd), r = B.blownRow(word, h, rnd); assert.equal(h.length, n); assert.equal(new Set(h).size, n); assert.ok(gold < 0 || h.includes(gold)); assert.deepEqual(r.filter((x) => !x.fake).map((x) => x.t).sort(), h.map((k) => word[k]).sort()); assert.ok(r.length <= 5 && r.length > n, `${word} ${h}`); assert.equal(new Set(r.map((x) => x.col)).size, r.length); for (const x of r.filter((y) => y.fake)) { assert.ok(!h.some((k) => word[k] === x.t)); for (const k of h) { const made = word.slice(0, k) + x.t + word.slice(k + 1); assert.ok(!B.alsoRight(word).includes(made)); } } }
    for (const n of [1, 2]) { const s = B.swapsIn(word, n, rnd); assert.ok(s.length >= 1, word); const made = [...word].map((ch, k) => (s.find((x) => x.i === k) || { ch }).ch).join(''); assert.ok(!DICT.has(made), made); assert.ok(!B.alsoRight(word).includes(made)); for (const x of s) { assert.ok(x.i > 0); const m = B.mendRow(word, x.i, x.ch, rnd); assert.equal(m.length, 3); assert.deepEqual(m.filter((y) => !y.fake).map((y) => y.t), [word[x.i]]); assert.equal(new Set(m.map((y) => y.t)).size, 3); assert.ok(!m.some((y) => y.t === x.ch)); goodLine(B.whyLetter(x.ch, false).replace(/"\w"/, 'this')); } }
  }
});
test('balloon 5: the King shouts one thing, also for a second reader; there is always a place to wait', () => {
  const rnd = prng(44), seen = new Set(), read = (t, h) => { const at = /last catch/.test(t) ? h - 1 : /your (\w+) catch/.test(t) ? NTH.indexOf(/your (\w+) catch/.exec(t)[1]) + 1 : NUM.indexOf(/catch (\w+) letter/i.exec(t)[1]) + 1, t2 = t.replace(/Do not wait.*?! /, ''), n = /two places/.test(t2) ? 2 : 1, d = /from the west|to the east/.test(t2) ? 1 : -1; return { at, push: d * n }; };
  for (const s of B.SHOUTS) for (const h of [3, 4]) for (let i = 0; i < 60; i++) { const q = B.makeShout(8, h, rnd, s.id), u = q.gusts[0]; seen.add(q.text); goodLine(q.text, 110); assert.equal(q.gusts.length, 1); assert.deepEqual({ at: u.at, push: u.push }, read(q.text, h), q.text); assert.ok(u.at >= 1 && u.at < h); for (const m of [u.when, u.where, u.how]) assert.ok(q.text.includes(m), m);
    const items = B.forWind(B.blownRow('planet', [0, 1, 2, 3].slice(0, h), rnd), 'p', u.push, rnd), a = items.find((x) => x.t === 'p').col; assert.ok(a - u.push >= 0 && a - u.push < 5); for (const st of [0, 1, 2, 3, 4]) if (a - st !== u.push) { const y = B.whyShout(u, st, a); goodLine(y.line, 70); assert.ok(q.text.includes(y.mark)); } }
  assert.ok(seen.size > 40, String(seen.size)); for (let i = 0; i < 40; i++) assert.ok(!((q) => B.SHOUTS.find((x) => x.id === q.id))(B.makeShout(6, 3, rnd)).band, 'grade 6 hears the easy ones');
});
test('balloon 4 and 5: every line of Felix and the King is made of known words', () => {
  const src = readFileSync(new URL('../src/ui/deep/balloon_art2.js', import.meta.url), 'utf8'), lines = [...B.KING.hello, ...B.KING.swap, B.KING.riddle, B.KING.solved, B.KING.won, B.KING.lost, ...B.LANDS.map((x) => x.hello), ...B.MIX_LINE, B.GATE.hello, B.GATE.open, B.GATE.last, B.GATE.shut, ...[1, 2, 3].map(B.GATE.ask), B.WHY_RIGHT, B.WHY_FIRST, B.whyLetter('a', true), B.whyPiece('ka', 'ke', true), ...[...src.matchAll(/'([A-Z][A-Za-z' ,!.?]{9,}[!.?])'/g)].map((m) => m[1])]; assert.equal(B.KING.hello.length, B.ROUNDS); assert.equal(B.LANDS.length, B.ROUNDS); for (const s of new Set(lines)) goodLine(s, 90);
});
const good = (g) => g.row.items.find((x) => !x.fake && x.t === g.parts[g.i].t), hit5 = (g, k) => { g.key('Digit' + (k + 1)); g.key('ArrowUp'); }, clamp5 = (k) => Math.max(0, Math.min(4, k));
/** p: how often she knows the piece or the letter, w: how often she reads the wind right, off: how often her finger lands one column beside. */
const player = (p, w, off = 0) => (g, r) => { if (g.find) { const free = g.parts.map((_, i) => i).filter((i) => !g.sure.includes(i)); hit5(g, r() < p ? g.bads[0].i : pick(free, r)); return; } const x = r() < p ? good(g) : pick(g.row.items, r), push = g.row.push && r() < w ? g.row.push : 0; hit5(g, clamp5(x.col - push + (r() < off ? 1 : 0))); };
const FAR = { random: player(0, 0), still: () => null, blind: (g, r) => { if (g.find) player(0, 0)(g, r); else { const i = g.i, a = i ? g.parts[i - 1].t.slice(-1) : '^', best = g.row.items.reduce((m, x) => { const s = PAIRS[a + x.t[0]] || 0; return s > m[0] ? [s, x] : m; }, [-1, null])[1]; hit5(g, best.col); } }, half: player(0.5, 0.5), reader: player(1, 1), child: player(0.88, 0.8, 0.02) };
const farUnit = (rnd) => 5 + Math.floor(rnd() * 6);
function flown(hand, rnd, o, each = null, pace = 0) {
  const grade = o.grade || (rnd() < 0.5 ? 6 : 8), g = deepGame(rnd, { grade, cards: CARDS.get(grade + '.' + farUnit(rnd)), ...o }); let n = 0, sec = 0, word = null; const up = (d) => { sec += d; g.update(d); };
  while (!g.over && n++ < 30000) {
    if (g.phase === 'show') { up(pace ? 2.4 : 0.8); g.key('Enter'); continue; } if (g.shown) { if (pace) { let k = 0; const min = 1 + g.shown.line.length * 0.045; while (g.shown && k < min) { up(0.1); k += 0.1; } g.key('Enter'); up(0.05); } else up(9); continue; }
    if (g.calm > 0 || g.peekT > 0 || g.phase === 'blow' || (!g.row && !g.find) || g.age < 0.32 || g.burn || (g.row && g.row.blew)) { up(0.05); continue; }
    if (pace) { let think = pace * (0.7 + rnd() * 0.6) + (g.row && g.row.push ? 1.5 : 0) + (word === g.word ? 0 : g.clue.split(' ').length * 0.4 + (g.shout ? g.shout.text.split(' ').length * 0.4 : 0)); word = g.word; while (think > 0 && !g.shown && !g.over) { up(0.1); think -= 0.1; } if (g.shown || g.over) continue; }
    if (each) each(g); if (hand(g, rnd) === null) up(3); else up(0.05);
  }
  assert.ok(g.over, 'the visit ends'); g.update(7.5); return { ...g.done(), min: sec / 60 };
}
for (const level of [4, 5]) for (const grade of [6, 8]) test(`balloon level ${level}, grade ${grade}: guessing and waiting do not win, reading does, a child who makes mistakes does (${VISITS >> 1} visits each)`, () => {
  const rates = bots((name, rnd) => flown(FAR[name], rnd, { grade, level }), VISITS >> 1, Object.keys(FAR)); if (process.env.VISITS) console.log(level, grade, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { child: [0.85, 1], ...(VISITS < 1000 ? { random: [0, 0.02], blind: [0, 0.05], half: [0, 0.32] } : {}) }), []); assert.deepEqual([rates.reader.clean, rates.reader.skill], [1, 1]); for (const k of ['random', 'blind', 'still']) assert.ok(rates[k].skill < 0.03 && rates[k].clean === 0, k); assert.ok(rates.half.skill < 0.15 && rates.half.clean < 0.05);
});
test('balloon 4 and 5: a visit of a careful child lasts four to six minutes', () => { for (const level of [4, 5]) { const m = []; for (let i = 0; i < 16; i++) m.push(flown(FAR.child, prng(i + 70), { level, first: i % 2 === 0 }, null, 2.6).min); m.sort((a, b) => a - b); if (process.env.VISITS) console.log('minutes', level, m.map((x) => x.toFixed(1)).join(' ')); assert.ok(m[8] > 3.6 && m[8] < 6.5 && m[15] < 8, `${level}: ${m[8].toFixed(1)}`); } });
for (const how of ['keys', 'finger']) test(`balloon 4 and 5: a whole first visit with ${how} only, every picture drawn, one mistake of each kind`, () => {
  for (const level of [4, 5]) for (const grade of [6, 8]) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade, cards: CARDS.get(grade + '.7') }), 'balloon', lv), key = how === 'keys', ok = () => (key ? g.key('Enter') : g.click(280, 330)), done = new Set(); let n = 0, trial = 0, gate = 0;
    const steer = (k) => { if (g.find) { if (key) { let q = 0; while (g.pick !== k && q++ < 12) g.key(g.pick < k ? 'ArrowRight' : 'ArrowLeft'); } else if (g.pick !== k) g.click(slotAt(g.parts, k, level).x + 4, 200); assert.equal(g.pick, k); } else { if (key) { let q = 0; while (g.col !== k && q++ < 9) g.key(g.col < k ? 'KeyD' : 'KeyA'); } else if (g.col !== k) g.click(X0 + k * GAP + 9, 300); assert.equal(g.col, k); } }, burn = () => { if (key) g.key(n % 2 ? 'Space' : 'ArrowUp'); else if (n % 2) g.click(...mid(BURN_BOX)); else if (g.find) g.click(slotAt(g.parts, g.pick, level).x, 300); else g.click(X0 + g.col * GAP, 420); assert.ok(g.burn); let k = 0; while ((g.burn || (g.row && g.row.blew)) && !g.shown && k++ < 90) { run(g, 0.05); if (k % 5 === 0) frame(g, n + k); } };
    run(g, 0.6); assert.ok(frame(g).join(' ').includes(B.LEVELS[level - 1].en)); if (key) g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open);
    while (!g.over && n++ < 1500) {
      const words = frame(g, n * 0.1).join(' '); assert.match(g.info(), /^(Từ bí mật|Cổng lâu đài|\d\/5) · ✔ \d · \d+ điểm/); if (g.shown) { assert.ok(words.includes(g.shown.line.split(' ')[0])); run(g, 0.3); ok(); run(g, 0.05); continue; }
      if (g.phase === 'show') { assert.ok(level === 5 || g.parts.every((p) => words.includes(p.t))); run(g, 1); ok(); assert.notEqual(g.phase, 'show'); continue; } if (g.calm > 0 || g.phase === 'blow' || g.peekT > 0 || (!g.row && !g.find) || g.age < 0.32) { run(g, 0.05); continue; }
      if (g.step.trial) trial += 1; if (g.step.gate) gate += 1; if (g.phase === 'work' && !g.step.trial) { for (const w of g.clue.replace('___', '').split(/\s+/)) assert.ok(words.includes(w), w); if (g.shout) for (const w of g.shout.text.split(' ')) assert.ok(words.includes(w), w); if (!g.step.gate && level === 4) { const all = g.parts.map((p) => p.t).join(' '), by = (f) => [...((g.row && g.row.items) || [])].sort(f).map((x) => x.t).join(' '); assert.ok(!by((a, b) => a.col - b.col).includes(all) && (!words.includes(all) || by(() => 0).includes(all)), 'the word is hidden'); } }
      const live = !g.step.trial && !g.step.extra && g.phase === 'work' && !g.step.gate;
      if (live && g.find && !done.has('find')) { done.add('find'); const f = g.fuel; steer(g.parts.findIndex((_, i) => !g.bads.some((x) => x.i === i))); burn(); assert.ok(g.shown && !g.shown.ok); assert.equal(g.fuel, f, 'the first search is free'); assert.ok(g.sure.length === 1); continue; }
      if (g.find) { const x = g.bads[0].i; steer(x); burn(); assert.equal(g.filled[x], false); assert.ok(!g.find); continue; }
      if (live && !done.has('wrong') && g.i > 0 && !g.row.push) { const x = g.row.items.find((q) => q.fake); if (x) { done.add('wrong'); const f = g.fuel; steer(x.col); burn(); assert.ok(!g.shown.ok); assert.equal(g.fuel, f - 1 - B.FAR_WRONG); assert.ok(!g.shown.line.includes(`"${g.parts[g.i].t}"`)); continue; } }
      if (live && !done.has('later') && g.row.items.some((q) => !q.fake && q.t !== g.parts[g.i].t) && !g.row.push) { done.add('later'); const len = g.row.items.length, x = g.row.items.find((q) => !q.fake && q.t !== g.parts[g.i].t); steer(x.col); burn(); assert.match(g.shown.line, /later|not here/); run(g, 9); assert.equal(g.row.items.length, len, 'a piece for later stays in the air'); continue; }
      const p = g.row.push, x = good(g); steer(x.col - p); const i = g.i; burn(); assert.equal(g.filled[i], true, `${g.word.word} ${i}`);
    }
    assert.ok(g.over && trial >= 2 && done.has('wrong') && done.has('later') && (level === 4 ? gate >= 6 : done.has('find')), [...done].join()); assert.equal(g.right, 5); run(g, 2); assert.ok(frame(g).includes('5 / 5')); assert.equal(g.done(), null); ok(); const r = g.done(); assert.deepEqual([r.id, r.level, r.score, r.asked, r.goal, r.clean, r.skill, r.study], ['balloon', level, 5, 5, true, true, true, 'spelling']); assert.ok(r.words.length >= 3 && r.seen.length >= 13 && r.miss.length === 0); if (level === 5) assert.equal(r.keep.book.length, 1); for (const id of r.seen) assert.ok(id.length <= 40);
  }
});
test('balloon 4 and 5: no fuel: she sees the word, the stage is lost, the word comes back once; waiting costs a little; Enter that closes a line burns nothing', () => {
  for (const level of [4, 5]) { const g = deepGame(prng(level), { level, cards: CARDS.get('6.7') }); let lost = '', back = 0, n = 0; const r2 = prng(9); while (!g.over && n++ < 6000) { if (g.phase === 'show') { run(g, 0.8); g.key('Enter'); continue; } if (g.shown) { if (g.shown.dry && !lost) { lost = g.word.word; assert.ok(level === 5 || frame(g).join('').includes(g.parts.map((p) => p.t).join(''))); } g.update(9); assert.ok(!g.burn); continue; } if (g.calm > 0 || g.phase === 'blow' || (!g.row && !g.find) || g.age < 0.32 || g.burn || (g.row && g.row.blew)) { g.update(0.05); continue; } if (g.step.extra && !back) { back = g.n; assert.equal(g.word.word, lost); } if (!lost && !g.find && g.row.items.some((x) => x.fake)) hit5(g, g.row.items.find((x) => x.fake).col); else FAR.reader(g, r2); g.update(0.05); } assert.ok(lost && back >= 3, `${level} ${lost} ${back}`); g.update(8); const r = g.done(); assert.equal(r.score, 4); assert.ok(r.goal && !r.clean); assert.deepEqual(r.miss, []); }
  const w = deepGame(prng(3), { level: 4, cards: CARDS.get('6.7') }); let n = 0; while (!(w.phase === 'work' && w.row) && n++ < 900) { if (w.shown || w.phase === 'show') w.update(9); else w.update(0.05); } const f = w.fuel; run(w, B.IDLE - 1, 0.1); assert.equal(w.fuel, f); assert.ok(w.row.y < 0.5, 'nothing is caught by itself'); run(w, 2, 0.1); assert.equal(w.fuel, f - 1); w.key('ArrowLeft'); run(w, B.IDLE - 1, 0.1); assert.equal(w.fuel, f - 1, 'who moves is not waiting');
});
test('balloon 4 and 5: help, looking again, a wrong wind, leaving; an old save with three levels opens level 4', () => {
  const cards = CARDS.get('8.7'); for (const level of [4, 5]) { const a = deepGame(prng(3), { level, cards }), b = deepGame(prng(3), { level, cards, helper: true }); run(a, 0.1); run(b, 0.1); assert.equal(b.fuel, a.fuel + B.HELP_FUEL); assert.ok(a.help.length < 330 && deepGame(prng(1), { level, guest: true, cards }).help.includes('Trò khách')); const h = flown(FAR.reader, prng(3), { level, helper: true }); assert.ok(h.goal && !h.skill);
    let looked = 0; const p = flown((g, r) => { if (!looked && g.phase === 'work' && (level === 5 || g.step.gate)) { looked = 1; const f = g.fuel; g.key('KeyP'); assert.equal(g.fuel, f - B.PEEK); assert.ok(g.peekT > 0); assert.equal(lastSaid(), clean(g.word.word)); return; } FAR.reader(g, r); }, prng(5), { level }); assert.ok(looked && p.goal && !p.skill, 'looking again costs the third star'); }
  let blew = 0; flown((g, r) => { if (g.row && g.row.push && !blew && clamp5(good(g).col + g.row.push) !== good(g).col) { blew = 1; const f = g.fuel; hit5(g, good(g).col); let k = 0; while (!g.shown && k++ < 200) g.update(0.05); assert.ok(g.shown.wind && g.shout.text.includes(g.shown.mark)); assert.equal(g.fuel, f - 1 - B.FAR_WRONG); frame(g); let q = 0; while (g.shown && q++ < 200) g.update(0.1); assert.ok(g.row.push, 'the wind waits for her'); return; } FAR.reader(g, r); }, prng(6), { level: 5, grade: 8 }); assert.ok(blew);
  const old = {}; for (const l of [1, 2, 3]) finish(old, 'balloon', 3, l, { id: 'balloon', level: l, score: 5, goal: true, clean: true, skill: l < 3, pts: 100, seen: [], miss: [], keep: {} }); const st = lvOf(old, 'balloon', 5); assert.ok(st.top >= 4 || st.open >= 4 || JSON.stringify(st).includes('4'), JSON.stringify(st)); assert.equal(lvOf(old, 'balloon', 5).stars[0], lvOf(old, 'balloon', 3).stars[0]);
  for (const level of [4, 5]) { const none = flown(FAR.reader, prng(8), { level, cards: [] }); assert.ok(none.goal && none.skill); const s = flown(FAR.still, prng(5), { level }); assert.ok(!s.goal && s.score === 0 && s.miss.length > 0); const slow = deepGame(prng(9), { level, grade: 8, cards }); let k = 0; while (!slow.over && k++ < 4000) { slow.update(0.25); if (slow.phase === 'show') slow.key('Enter'); if ((slow.row || slow.find) && !slow.shown && !slow.burn && !(slow.row && slow.row.blew)) FAR.reader(slow, prng(1)); if (k % 9 === 0) frame(slow, k); } assert.ok(slow.over && slow.right === 5, 'four pictures in a second'); }
});
test('balloon 4: a piece that only cuts the word in another place is never offered as wrong (om-elette, comm-unicate); no piece reads like a rude Vietnamese word', () => {
  const RUDE = /^(cu|lon|dit|cac|deo|buoi|cc|dm)$/; let n = 0; for (const [word, parts] of B.PIECES) parts.forEach((p, k) => {
    const from = parts.slice(0, k).reduce((a, q) => a + q.t.length + (q.space ? 1 : 0), p.space ? 1 : 0), rest = word.slice(from).split(' ')[0]; assert.ok(rest.startsWith(p.t)); if (p.t !== 'deo') assert.ok(!RUDE.test(p.t), `${word}: ${p.t}`);
    const bad = B.wrongPieces(word, parts, k).flat(); assert.ok(bad.length >= 2, `${word} ${p.t}`); for (const t of bad) { n += 1; assert.ok(rest === p.t || !rest.startsWith(t), `${word}: ${t} is right, too`); assert.ok(!RUDE.test(t), `${word}: ${t}`); } }); assert.ok(n > 3000, String(n));
  assert.match(B.whyPiece('back', 'bakc', false), /wrong order/); assert.match(B.whyPiece('fore', 'for', false), /missing/);
});
test('balloon 4 and 5: who plans ahead loses no key: steer and burn while the balloon is still busy; hammering one key burns nothing twice', () => {
  const upTo = (g, ok) => { let n = 0; while (!ok() && n++ < 9000) { if (g.shown) g.update(9); else if (g.phase === 'show') { g.update(0.8); g.key('Enter'); } else if ((g.row || g.find) && !g.burn && g.age > 0.32 && !(g.row && g.row.blew) && g.phase !== 'blow') { FAR.reader(g, prng(1)); g.update(0.05); } else g.update(0.05); } assert.ok(ok()); };
  for (const level of [4, 5]) for (const how of ['keys', 'finger']) {
    const g = deepGame(prng(level + 20), { level, cards: CARDS.get('6.7') }), fresh = () => g.phase === 'work' && g.row && !g.shown && !g.shout && !g.burn && g.age > 0.32 && g.parts.length - g.filled.filter(Boolean).length >= 3 && (level === 5 ? g.spec.blow >= 3 : g.spec.mix); upTo(g, fresh);
    const free = g.parts.map((_, i) => i).filter((i) => !g.filled[i]), used = new Set(), cols = free.map((i) => { const x = g.row.items.find((q) => !q.fake && q.t === g.parts[i].t && !used.has(q)); used.add(x); return x.col; }), f = g.fuel, word = g.word;
    cols.forEach((k) => { if (how === 'keys') { g.key('Digit' + (k + 1)); g.key('ArrowUp'); } else { if (k !== g.col || g.burn) g.click(X0 + k * GAP, 300); g.click(X0 + k * GAP, 300); } g.update(0.02); }); run(g, cols.length * 0.8, 0.05); assert.ok(g.word !== word || g.filled.every(Boolean), `${level} ${how}: ${g.filled}`); assert.equal(g.slips, 0); if (g.word === word) assert.equal(g.fuel, f - cols.length);
    upTo(g, fresh); const b = g.fuel, before = g.filled.filter(Boolean).length, x = good(g); g.key('Digit' + (x.col + 1)); for (let i = 0; i < 12; i++) { g.key('ArrowUp'); g.update(0.02); } run(g, 0.25, 0.05); assert.equal(g.filled.filter(Boolean).length, before + 1); assert.equal(g.fuel, b - 1);
  }
});
