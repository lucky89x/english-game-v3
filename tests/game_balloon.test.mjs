// Balloon Ride with levels (core/deep/balloon.js, ui/deep/balloon.js): node --test tests/game_balloon.test.mjs   VISITS=2000 plays the full number of visits.
// 1 the words, lures, cans, riddles; the weather reports (a second reader who knows only English), 2 players made of rules, 3 whole visits with keys only
// and with a finger only, 4 mistakes, leaving, guests, helper, one picture in a second.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as B from '../src/core/deep/balloon.js';
import { deepGame, FALL, GUST } from '../src/ui/deep/balloon.js';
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
test('balloon: the rows of the levels, the prize, the helper', () => { goodLevels(B.LEVELS); assert.equal(B.LEVELS.length, 3); assert.equal(PRIZES.balloon.score, B.NEED); assert.equal(PRIZES.balloon.of, B.FLIGHT); goodLine(B.HELPER.en); assert.ok(B.HELPER.vi); for (const x of B.WORDS.split('|')) assert.match(x, /^[a-z ]+:.+$/); });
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
const lvl = (level, o = {}) => ({ level, rows: B.LEVELS, st: lvOf({}, 'balloon', 3), ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
for (const how of ['keys', 'finger']) test(`balloon: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const b of [PEEK_BOX, BURN_BOX, READY_BOX]) assert.ok(b.w >= 44 && b.h >= 44); assert.ok(GAP >= 44);
  for (const level of [1, 2, 3]) for (const grade of [6, 8]) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade, cards: CARDS.get(grade + '.7') }), 'balloon', lv), press = (k) => { if (how === 'keys') { let n = 0; while (g.col !== k && n++ < 9) g.key(g.col < k ? 'ArrowRight' : 'ArrowLeft'); } else if (g.col !== k) g.click(X0 + k * GAP + 9, 300); assert.equal(g.col, k); }; let guard = 0, wrongs = 0, trial = 0, peeked = 0, first = null;
    run(g, 0.2); frame(g); g.key('Digit1'); assert.ok(g.card.open && g.phase === 'start'); run(g, 0.4); assert.ok(frame(g).join(' ').includes(B.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open);
    while (!g.over && guard++ < 900) {
      const words = frame(g, guard * 0.1).join(' '); assert.match(g.info(), /^(Từ bí mật|\d\/5) · ✔ \d · \d+đ/);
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
  const r = visit(HANDS.reader, prng(3), { level: 1, st: { ...lvOf({}, 'balloon', 3), book: ['storm', 'no such word', 5] } }); assert.ok(r.keep.book.includes('storm') && r.keep.book.length === 2 && !r.keep.book.includes(5)); const p = {}; assert.equal(finish(p, 'balloon', 3, 1, r).opened, 2); assert.deepEqual(lvOf(p, 'balloon', 3).book, r.keep.book); for (const id of [...r.seen, ...r.miss]) assert.ok(id.length <= 40);
  const slow = deepGame(prng(9), { level: 3, grade: 8, cards }); let k = 0; while (!slow.over && k++ < 2500) { slow.update(0.25); if (slow.row && !slow.row.blew && !slow.shown) slow.key('Digit' + (fit(slow).col - slow.row.push + 1)); if (k % 9 === 0) frame(slow, k); } assert.ok(slow.over && slow.right === 5, 'without the burner, four pictures in a second');
});
