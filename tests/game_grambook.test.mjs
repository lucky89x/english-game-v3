// (25/12, turn 161) a missed grammar sentence comes back on another day, and leaves when it was right on two days
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as B from '../src/core/grambook.js'; import { GRAMMAR } from '../src/core/grammar.js'; import * as S from '../src/core/save.js';
const q = (u, i) => GRAMMAR[u][i].q;
test('grambook: missed today, back tomorrow, again after three days, then known', () => {
  const p = S.newProfile('An', 8), a = q('g8_u03', 2); B.note(p, a, true, 10); assert.equal(p.gram, undefined, 'a right answer keeps nothing'); B.note(p, 'no such sentence', false, 10); assert.equal(p.gram, undefined);
  B.note(p, a, false, 10); B.note(p, a, true, 10); assert.equal(B.missed(p, 8).length, 1, 'right straight after the answer was shown does not count'); assert.ok(!B.isBack(p, a, 10)); assert.ok(B.isBack(p, a, 11));
  assert.ok(!B.ask(p, 8, 5, 2, 10).some((g) => g.q === a), 'not on the same day'); assert.equal(B.ask(p, 8, 5, 2, 11)[0].q, a, 'also when she plays in another Unit now'); assert.equal(B.ask(p, 8, 5, 1, 11)[0].q, a);
  B.note(p, a, true, 11); assert.ok(!B.isBack(p, a, 13)); assert.ok(B.isBack(p, a, 14)); B.note(p, a, false, 14); B.note(p, a, true, 15); B.note(p, a, true, 18); assert.deepEqual(p.gram, {}, 'known: nothing is left');
});
test('grambook: at most half of the questions are old ones, none twice, only of this grade; a Unit always has its own', () => {
  const p = S.newProfile('An', 6); for (let i = 0; i < 6; i++) B.note(p, q('g6_u02', i), false, 5); B.note(p, q('g8_u02', 1), false, 5); assert.equal(B.missed(p, 6).length, 6); assert.equal(B.missed(p, 8).length, 1);
  for (let k = 0; k < 60; k++) for (const n of [1, 2, 3]) { const l = B.ask(p, 6, 7, n, 6), old = l.filter((g) => B.isBack(p, g.q, 6)).length; assert.equal(l.length, n); assert.equal(old, 1); assert.equal(new Set(l.map((g) => g.q)).size, n); }
  for (let k = 0; k < 40; k++) { const l = B.ask(p, 6, 2, 3, 6); assert.equal(new Set(l.map((g) => g.q)).size, 3); }
  assert.deepEqual(B.ask(p, 5, 1, 2, 6), []); assert.equal(B.ask(S.newProfile('B', 9), 9, 12, 2, 6).length, 2, 'a child without a book');
});
test('grambook: small, survives a save, old or broken saves', () => {
  const p = S.newProfile('An', 8); for (const g of GRAMMAR.g8_u01) B.note(p, g.q, false, 3); assert.equal(Object.keys(p.gram.g8_u01).length, B.KEEP); assert.ok(JSON.stringify(p.gram).length < 900);
  const c = JSON.parse(JSON.stringify(p)); assert.equal(B.missed(c, 8).length, B.KEEP);
  for (const bad of [undefined, null, [], 'x', { g8_u01: null }, { g8_u01: { zz: 3, yy: [1] } }, { g8_u01: { old: [1, 0, 2] } }]) { const d = S.newProfile('X', 8); d.gram = bad; assert.deepEqual(B.missed(d, 8), []); assert.equal(B.ask(d, 8, 1, 2, 9).length, 2); B.note(d, q('g8_u01', 0), false, 9); assert.equal(B.missed(d, 8).length, 1, JSON.stringify(bad)); assert.deepEqual(B.troubles(d, 8).map((x) => x.no), [1]); }
});
test('grambook: the parents read which grammar is still missed', () => {
  const p = S.newProfile('An', 8); B.note(p, q('g8_u09', 0), false, 1); for (let k = 0; k < 3; k++) B.note(p, q('g8_u11', 4), false, 1); const t = B.troubles(p, 8); assert.deepEqual(t.map((x) => [x.no, x.n, x.wrong]), [[11, 1, 3], [9, 1, 1]]); assert.ok(t[0].name && !t[0].ex.includes('___'));
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'); assert.equal((main.match(/recordSkill\(profile, 'grammar'/g) || []).length, 1, 'every grammar answer goes through gramMark'); assert.ok(!/grammarFor\([^)]*\), [123]\)/.test(main), 'questions to ask come from Gram.ask');
});
test('grambook: no two sentences of a Unit share a key', () => { for (const [u, l] of Object.entries(GRAMMAR)) assert.equal(new Set(l.map((g) => B.keyOf(g.q))).size, l.length, u); });
test('grambook: a sentence missed twice brings the memory page of its own Unit', () => {
  const p = S.newProfile('An', 8), a = q('g8_u11', 4); B.note(p, a, false, 1); assert.equal(B.pageFor(p, a), null, 'the first time the answer and its reason are enough'); B.note(p, a, false, 2); const n = B.pageFor(p, a); assert.equal(n.no, 11); assert.ok(n.name && n.vi && n.ex.length === 2);
  assert.equal(B.pageFor(p, 'nothing'), null); for (const u of Object.keys(GRAMMAR)) { const s = q(u, 0), k = S.newProfile('X', Number(u[1])); B.note(k, s, false, 1); B.note(k, s, false, 2); const m = B.pageFor(k, s); assert.ok(m && !/undefined/.test(JSON.stringify(m)), u); }
});
