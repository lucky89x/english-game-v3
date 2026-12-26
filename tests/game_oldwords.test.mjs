// (25/12, turn 162) Words of finished Units come back in the daily lesson, the chests and the guards' shields; an evening with the clock of the computer in the future freezes nothing.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as T from '../src/core/tasks.js'; import * as R from '../src/core/review.js'; import * as W from '../src/core/weekly.js'; import * as B from '../src/core/grambook.js'; import * as C from '../src/core/deep/chest.js'; import * as WB from '../src/core/wordbook.js';
import { GRAMMAR } from '../src/core/grammar.js'; import { sharesMeaning } from '../src/core/meaning.js'; import { spellable } from '../src/core/spell.js'; import { exampleOf } from '../src/core/examples.js';

const pad = (n) => String(n).padStart(2, '0'), key = (g, u) => `g${g}_u${pad(u)}`, unitAt = (id) => id.slice(0, 6);
const cardsOf = (g, u) => JSON.parse(fs.readFileSync(new URL(`../data/learning/${key(g, u)}.json`, import.meta.url), 'utf8')).vocabulary.filter((w) => w.word.length <= 22 && w.vi.length <= 34).map((w) => ({ id: `${key(g, u)}:${w.word.toLowerCase()}`, word: w.word, vi: w.vi }));
const grades = Object.fromEntries([6, 7, 8, 9].map((g) => [g, Array.from({ length: 12 }, (_, i) => cardsOf(g, i + 1))]));
const seeded = (n = 7) => { let s = n; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };
const right = { correct: true, hints: 0 }, wrong = { correct: false, hints: 0 };

test('old words: thirty lessons in Unit 5 ask one or two due words of Units 1-4 each, and the new words come as before', () => {
  for (const g of [6, 7, 8, 9]) {
    const U = grades[g], by = new Map(U.flat().map((c) => [c.id, c])), words = {}, rnd = seeded(g), pool = U[4].filter((c) => c.word.length <= 18), before = U.slice(0, 4).flat(); let day = 100;
    before.forEach((c, i) => R.record(words, c.id, right, day - 20 + (i % 10)));
    const bare = (u) => pool.filter((c) => !words[c.id]).length, waits = () => before.filter((c) => words[c.id].last < 100).length; let left = waits(), over = 0;
    for (let n = 0; n < 30; n++, day++) {
      const old = R.dueOld(words, key(g, 5), g, day).map((id) => by.get(id)), fresh = bare(), five = T.lessonCards(pool, words, R.dueIds(words, day), rnd, 5, old), back = five.filter((c) => unitAt(c.id) !== key(g, 5));
      assert.equal(five.length, 5); assert.equal(new Set(five.map((c) => T.tidy(c.word))).size, 5, 'no word twice'); assert.ok(old.length > 0);
      assert.ok(back.length >= 1 && back.length <= 2, `grade ${g}, lesson ${n + 1}: ${back.length} old words`); assert.ok(back.every((c) => old.slice(0, 6).some((x) => x.id === c.id)), 'the ones that need it most');
      assert.equal(five.filter((c) => !words[c.id]).length, Math.min(3, fresh), `grade ${g}, lesson ${n + 1}: three new words while there are any`);
      const own = R.dueIds(words, day).filter((id) => id.startsWith(key(g, 5)) && pool.some((c) => c.id === id)); if (own.length) { over += 1; assert.ok(five.some((c) => own.includes(c.id)), 'a due word of this Unit has its place too'); }
      // the forms: every wrong answer of an old card is a word of its own Unit that does not mean the same
      const poolOf = (c) => (unitAt(c.id) === key(g, 5) ? pool : U[Number(c.id.slice(4, 6)) - 1]), plan = T.lessonPlan(five, { pool: poolOf, voice: n % 2 === 0, known: (c) => !!words[c.id] }); assert.ok(plan.length <= 6 && plan.slice(0, 5).every((x, i) => x.card === five[i]));
      for (const { card, form } of plan) if (form === 'gap' || form === 'hear') { const q = T.gapQuestion(card, poolOf(card), rnd); assert.ok(q, card.id); assert.equal(q.options[q.a], card.word); const mine = poolOf(card);
        for (const o of q.options) { const c = mine.find((x) => x.word === o); assert.ok(c, `${card.id}: "${o}" is of its Unit`); if (c.id !== card.id) assert.ok(!sharesMeaning(c.vi, card.vi)); } }
      for (const c of five) R.record(words, c.id, right, day);
      const now = waits(); assert.ok(now < left || !left, 'fewer old words that nobody asked since'); left = now;
    }
    assert.ok(over > 20); assert.equal(bare(), 0, `grade ${g}: every new word was met`); assert.ok(R.dueOld(words, key(g, 5), g, day).length < before.length, 'the count of due words is lower than at the start');
  }
});
test('old words: without any due the lesson is the same as before the change, draw for draw', () => {
  const shuffle = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const was = (pool, words, due, rnd, n = 5) => { const fresh = shuffle(pool.filter((c) => !words[c.id]), rnd), old = due.map((id) => pool.find((c) => c.id === id)).filter(Boolean), seen = shuffle(pool.filter((c) => words[c.id]), rnd).sort((a, b) => words[a.id].box - words[b.id].box); return [...new Set([...fresh.slice(0, old.length || seen.length ? 3 : n), ...old, ...seen, ...fresh])].slice(0, n); };
  const pool = grades[8][4], words = {}; for (let n = 0; n < 40; n++) { const due = R.dueIds(words, n); const a = T.lessonCards(pool, words, due, seeded(n + 1)), b = was(pool, words, due, seeded(n + 1)); assert.deepEqual(a, b); a.forEach((c, i) => R.record(words, c.id, i === n % 5 ? wrong : right, n)); }
  // one old word and an untouched Unit: still five cards
  assert.equal(T.lessonCards(pool, {}, [], seeded(3), 5, [grades[8][0][0]]).length, 5);
  // the same word taught by two Units stands once in a lesson
  const twin = { ...grades[8][0][0], word: pool[0].word }, five = T.lessonCards(pool.slice(0, 6), { [pool[0].id]: { box: 0, due: 1 }, [twin.id]: { box: 0, due: 1 } }, [pool[0].id], seeded(4), 5, [twin]); assert.equal(five.filter((c) => c.word === twin.word).length, 1); assert.equal(five.length, 5);
});
test('old words: only due words of the other Units of the grade, the lowest box first, then the longest wait', () => {
  const words = { 'g8_u01:a': { box: 2, due: 5 }, 'g8_u02:b': { box: 0, due: 9 }, 'g8_u03:c': { box: 0, due: 3 }, 'g8_u05:own': { box: 0, due: 1 }, 'g6_u01:d': { box: 0, due: 1 }, 'forest:leaf': { box: 0, due: 1 }, 'g8_u04:later': { box: 1, due: 11 }, 'g8_u12:far': { box: 1, due: 10 } };
  assert.deepEqual(R.dueOld(words, 'g8_u05', 8, 10), ['g8_u03:c', 'g8_u02:b', 'g8_u12:far', 'g8_u01:a']); assert.deepEqual(R.dueOld({}, 'g8_u05', 8, 10), []);
  assert.equal(T.backMark('g8_u04:x', 'g8_u05'), '↻ Unit 4'); assert.equal(T.backMark('g8_u05:x', 'g8_u05'), ''); assert.equal(T.backMark('forest:leaf', 'g8_u05'), '');
});
test('old words: two chests of five ask them, and every kind of lock takes every such word and can be opened', () => {
  const pool = grades[8][4], old = grades[8].slice(0, 4).flat().slice(0, 40), can = old.filter((c) => spellable(c.word)), day = 300;
  for (let i = 0; i < 60; i++) { const c = T.chestCard(i, pool, [pool[3].id], old, day); if (i % 5 < 2) assert.equal(c, can[i % 5]); else assert.equal(c, pool[3]); }
  for (let i = 0; i < 60; i++) { const own = pool.filter((c) => spellable(c.word)); assert.equal(T.chestCard(i, pool, [], [], day), own[(i * 7 + day) % own.length], 'no old word: as before'); }
  assert.equal(T.chestCard(0, [], [], old, day), null, 'a Unit without words: the chest opens by itself'); assert.equal(T.chestCard(1, pool, [pool[3].id], can.slice(0, 1), day), pool[3], 'one old word goes to one chest');
  let locks = 0; const rnd = seeded(9);
  for (const g of [6, 7, 8, 9]) for (const c0 of grades[g].flat().filter((c) => spellable(c.word))) { const card = { ...c0, example: exampleOf(c0.id) };
    for (const kind of C.KINDS) { if (!C.has(kind, card, true)) continue; const L = C.makeLock(kind, card, rnd); locks += 1; assert.equal(L.card.id, card.id);
      for (let n = 0; n < 60 && !L.done; n++) { if (L.kind === 'twins') { const h = L.holes[L.at]; C.pickKey(L, h.opts.indexOf(h.right)); } else if (L.kind === 'family') { L.dials.forEach((d) => { d.i = d.a; }); C.pull(L); } else if (L.kind === 'rust') { if (L.sel < 0) C.tapPlate(L, L.bad.find((x) => !L.fixed.includes(x))); else C.typeLetter(L, L.need[L.sel]); } else C.typeLetter(L, L.need[L.typed.length]); }
      assert.ok(L.done, `${card.id}: the lock "${L.kind}" opens`); assert.equal(L.wrong, 0, `${card.id} ${L.kind}`); assert.equal(C.result(L).card.id, card.id); } }
  assert.ok(locks > 2000, String(locks));
});
test('old words: every third shield asks one, the others ask this Unit, the due words first', () => {
  const pool = grades[6][4], old = grades[6][0], got = [1, 2, 3, 4, 5, 6].map((n) => T.shieldCard(n, pool, [pool[2].id], old, () => 0.99)); assert.deepEqual(got, [pool[2], pool[2], old[0], pool[2], pool[2], old[0]]);
  assert.equal(T.shieldCard(3, pool, [], [], () => 0), pool[0]);
});
test('a clock in the future: the words of that evening are asked again today and get a sane date', () => {
  const words = {}, day = 1000; for (let i = 0; i < 20; i++) R.record(words, 'g8_u01:w' + i, right, day + 365);
  assert.equal(R.dueIds(words, day).length, 20); const r = R.record(words, 'g8_u01:w0', right, day); assert.ok(r.due > day && r.due <= day + 30, String(r.due)); assert.equal(r.box, 2); assert.equal(r.first, day); assert.equal(R.dueIds(words, day).length, 19);
  assert.equal(R.dueNow({ box: 6, due: day + 30 }, day), false); assert.equal(R.dueNow({ box: 6, due: day + 31 }, day), true); assert.equal(R.dueNow({ box: 1, due: day }, day), true);
  // an early right answer still moves nothing
  const w = { a: { box: 3, due: day + 4, seen: 3, right: 3, wrong: 0, firstTry: 3, hints: 0, ms: 0, last: day - 1, first: day - 9 } }; R.record(w, 'a', right, day); assert.equal(w.a.box, 3); assert.equal(w.a.due, day + 4); assert.equal(w.a.first, day - 9);
  // the parents: those words are due, not new; words of another grade and the forest's own are not counted
  const p = { grade: 8, words: { ...words, 'g6_u01:old': { box: 0, due: 1, right: 1, wrong: 0 }, 'forest:leaf': { box: 0, due: 1, right: 1, wrong: 0 } } }, c = W.weekReport(p, '2026-12-26', day).count; assert.equal(c.due, 19); assert.equal(c.met, 22); assert.equal(c.fresh, 1);
  assert.equal(W.weekReport({ words: p.words }, '2026-12-26', day).count.due, 21, 'a save without a grade: all of them');
});
test('a clock in the future: a grammar sentence missed that evening is asked today and can be cleared', () => {
  const day = 1000, q = GRAMMAR.g8_u07[1].q, p = { grade: 8 }; B.note(p, q, false, day + 365); assert.equal(B.isBack(p, q, day), true); assert.equal(B.ask(p, 8, 7, 3, day, seeded(2))[0].q, q);
  B.note(p, q, true, day); assert.equal(B.isBack(p, q, day), false); assert.equal(B.isHalf(p, q, day + 3), true); B.note(p, q, true, day + 3); assert.equal(B.missed(p, 8).length, 0);
  B.note(p, q, false, day); B.note(p, q, true, day + 1); assert.equal(B.isBack(p, q, day + 1), false, 'three days ahead is an honest date');
  const h = { gram: { g8_u07: { [B.keyOf(q)]: [2, 1, day + 365] } } }; assert.equal(B.isHalf(h, q, day), true);
});
test('old words: a word of a Unit the child has not reached (the forest quest teaches "cottage", Unit 10 of grade 6) waits until she gets there', () => {
  const words = { 'g6_u10:cottage': { box: 0, due: 1 }, 'g6_u05:cave': { box: 0, due: 2 }, 'g6_u01:school': { box: 3, due: 3 } };
  assert.deepEqual(R.dueOld(words, 'g6_u02', 6, 10, 2), ['g6_u01:school']); assert.deepEqual(R.dueOld(words, 'g6_u06', 6, 10, 6), ['g6_u05:cave', 'g6_u01:school']);
  assert.deepEqual(R.dueOld(words, 'g6_u02', 6, 10, 10), ['g6_u10:cottage', 'g6_u05:cave', 'g6_u01:school'], 'back in an earlier land: the later Units she has reached come too');
});
test('old words: rows that are empty or lost their date stop nothing', () => {
  const words = { 'g8_u01:a': null, 'g8_u01:b': { right: 1, wrong: 0 }, 'g8_u01:c': { box: 1, due: null }, 'g8_u01:d': { box: 1, due: 40 } }; assert.deepEqual(R.dueIds(words, 10).sort(), ['g8_u01:b', 'g8_u01:c']); assert.equal(R.dueOld(words, 'g8_u05', 8, 10).length, 2);
  const r = R.record(words, 'g8_u01:b', right, 10); assert.equal(r.box, 1); assert.equal(r.due, 11); assert.equal(R.record(words, 'g8_u01:a', right, 10).due, 11);
  words['g8_u01:e'] = null; assert.equal(W.weekReport({ grade: 8, words }, '2026-12-26', 10).count.met, 4); assert.equal(T.lessonCards(grades[8][4], words, R.dueIds(words, 99), seeded(2), 5, []).length, 5);
});
test('old words: the word to type has one right answer among the words of the lesson', () => {
  const c = (id, word, vi) => ({ id, word, vi }), five = [c('g8_u05:x1', 'lantern', 'đèn lồng'), c('g8_u05:x2', 'detest', 'ghét'), c('g8_u01:x3', 'hate', 'ghét'), c('g8_u01:x4', 'fancy', 'mê'), c('g8_u05:x5', 'ritual', 'nghi lễ')];
  const typed = (known) => T.lessonPlan(five, { known }).at(-1).card.word; assert.equal(typed((x) => ['hate', 'fancy'].includes(x.word)), 'fancy'); assert.equal(typed((x) => x.word === 'hate'), 'hate', 'a word she knew before still comes first'); assert.equal(typed(() => false), 'lantern');
});
test('a clock in the future: the word book marks those words too', () => { const row = { box: 1, due: 1365, wrong: 0, right: 1 }; assert.equal(WB.again(row, 1000), true); assert.equal(WB.again({ ...row, due: 1002 }, 1000), false); assert.equal(WB.again({ ...row, box: 6, due: 1030 }, 1000), false); });
test('old words: the lesson, the chests and the shields of the game are wired to them', () => {
  const src = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r/g, ''), main = src('main.js'), part = (a, b) => { const i = main.indexOf(a); assert.ok(i > 0, a); return main.slice(i, main.indexOf(b, i)); };
  const lesson = part('function wordLesson(', 'function teach('); assert.match(lesson, /lessonCards\([^;]*oldDue\(\)\)/); assert.match(lesson, /lessonPlan\(five, \{[^}]*pool: poolOf \}/); assert.equal(lesson.match(/gapQuestion\(c, poolOf\(c\)\)/g).length, 2); assert.match(lesson, /mix\(poolOf\(c\)\.filter/); assert.match(lesson, /head = [^;]*backMark\(c\)/);
  const chest = part('chests = new Chests(', 'floaters = '); assert.match(chest, /oldDue: \(\) => oldDue\(\)/); assert.match(chest, /cards: unitPool\(card\)/); assert.match(chest, /g\.title \+= backMark\(card\)/); assert.match(src('game/chests.js'), /chestCard\(c\.i, this\.api\.cards\(\), this\.api\.dueIds\(\), this\.api\.oldDue\(\)/);
  const shield = part('quiz: (bossName, done)', 'respawn:'); assert.match(shield, /shieldCard\(quizN, pool, [^;]*oldDue\(\)\)/); assert.match(shield, /backMark\(card\) \? unitPool\(card\) : pool/); assert.match(shield, /who: bossName \+ backMark\(card\)/);
  assert.match(part('const oldDue = ', ';'), /dueOld\([^;]*Math\.max\([^;]*bestRegion\(\)/, 'only Units she has reached'); assert.ok(!main.includes('học 5 từ mới'), 'a lesson has at most three new words: no text promises five');
});
