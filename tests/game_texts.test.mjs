// (26/12, turn 164) Texts that were wrong: a gap sentence with two right answers, a rule card without its exception, model lines that were not good English, people who
// called the child by the wrong word, a story whose boats came up a river.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/core/tasks.js';
import { EXAMPLES, NEVER_TOGETHER, exampleOf, gapChoices } from '../src/core/examples.js';
import { GRAMMAR, noteFor } from '../src/core/grammar.js';
import { READINGS } from '../src/core/readings.js';
import { STORY } from '../src/core/serial.js';
import { OWN, CLOSING } from '../src/core/landquests.js';
import { RESIDENTS } from '../src/core/residents.js';

const poolOf = (unit) => JSON.parse(readFileSync(new URL(`../data/learning/${unit}.json`, import.meta.url), 'utf8')).vocabulary.filter((w) => w.word.length <= 18).map((w) => ({ id: `${unit}:${w.word.toLowerCase()}`, word: w.word, vi: w.vi }));
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

test('gap sentences: two words that could both be right are never offered together, with two and with three wrong choices', () => {
  const pairs = Object.entries(NEVER_TOGETHER).flatMap(([u, l]) => l.map((p) => [u, ...p])); assert.ok(pairs.length >= 7);
  for (const [u, a, b] of [['g8_u08', 'savings', 'credit card'], ['g8_u09', 'earthquake', 'volcanic eruption'], ['g8_u07', 'air pollution', 'climate change'], ['g6_u11', 'save', 'reduce'], ['g6_u03', 'patient', 'friendly'], ['g6_u09', 'postcard', 'present'], ['g6_u09', 'tower', 'pagoda']]) assert.ok(pairs.some((p) => p.join() === [u, a, b].join()), `${a} / ${b}`);
  const rnd = seeded(11);
  for (const [u, a, b] of pairs) {
    const pool = poolOf(u);
    for (const [one, other] of [[a, b], [b, a]]) {
      const card = pool.find((c) => c.id === `${u}:${one}`); assert.ok(card, `${u}: "${one}" is a card`); assert.ok(exampleOf(card.id), `"${one}" has a sentence (else the pair does nothing)`); assert.ok(!gapChoices(card.id).includes(other));
      for (const wrong of [2, 3]) for (let n = 0; n < 500; n++) { const q = T.gapQuestion(card, pool, rnd, wrong); assert.ok(q, `${one}: a question still comes`); assert.equal(q.options.length, wrong + 1); assert.equal(q.options[q.a], card.word); assert.ok(!q.options.includes(other), `${one}: not beside "${other}"`); }
    }
  }
});

test('gap sentences: every word of grades 6 and 8 with a sentence can still be asked, in both sizes', () => {
  let n = 0; for (const u of Object.keys(EXAMPLES).filter((k) => /^g[68]/.test(k))) { const pool = poolOf(u); for (const c of pool) if (exampleOf(c.id)) { n += 1; for (const w of [2, 3]) assert.ok(T.gapQuestion(c, pool, seeded(n), w), `${c.id} with ${w} wrong words`); } }
  assert.ok(n > 480, `${n} sentences`);
});

test('grammar: when / while asks about something short, and the some / any card says that an offer takes some', () => {
  const all = GRAMMAR.g8_u09; assert.ok(!all.some((g) => /volcano erupted/.test(g.q) && g.options.includes('while') && g.options.includes('when')), 'an eruption can be long: while would be right too');
  const g = all.find((x) => /first rock hit/.test(x.q)); assert.equal(g.options[g.a], 'when');
  for (const [gr, u] of [[6, 6], [7, 5]]) assert.match(noteFor(gr, u).vi, /mời/, `grade ${gr}: the exception is on the card`);
  for (const [unit, l] of Object.entries(GRAMMAR)) for (const x of l) if (x.options[x.a] === 'any') assert.ok(!/^(Would you like|Do you want|Can I have|Could I have)\b/.test(x.q), `${unit}: an offer or a request takes some: ${x.q}`);
});

test('readings: the three model lines are good English, and the question about the camera still has its line', () => {
  const lines = Object.values(READINGS).flatMap((g) => Object.values(g)).flatMap((r) => r.lines).join('\n');
  assert.doesNotMatch(lines, /On the Sky Kingdom|they said it was delicious|I wish I had a camera then/);
  const r = READINGS.desert[9], q = r.ask.find((x) => /camera/.test(x.q)); assert.match(r.lines[q.line], /didn't have a camera/); assert.equal(q.options[0], 'False'); assert.ok(r.lines.some((l) => /I wish I could/.test(l)), 'a wish about now stays as the model of the Unit');
});

test('the first story: the lighthouse stands on the lake where the river begins, so a boat can come down to the house', () => {
  const text = STORY.pages.flatMap((p) => [...p.easy, ...p.hard, p.ask.q, ...p.ask.options]).join('\n');
  assert.doesNotMatch(text, /\b(sea|salt|beach|harbour)\b/i); assert.equal(STORY.pages.length, 14); assert.match(STORY.pages[5].easy.join(' '), /lake where the river begins/); assert.equal(STORY.pages[6].ask.options[0], 'The lake');
});

// what one person says in Vietnamese: her own lines of the land's story, of the closing talk and of the letters
const vis = (l) => (!l ? [] : Array.isArray(l) ? (typeof l[0] === 'string' ? [l[2]] : l.flatMap(vis)) : typeof l === 'object' ? Object.values(l.by || l).flatMap(vis) : []).filter((x) => typeof x === 'string');
function said(land, id, name) {
  const q = OWN[land], out = [];
  for (const s of q.steps) { if (s.who === id) out.push(...vis(s.say), ...vis(s.got)); if (s.from === id && !s.by) out.push(...vis(s.clue)); const p = (s.people || {})[id]; if (p) out.push(...vis(p.see), ...vis(p.no)); }
  out.push(...vis(q.after[id])); for (const c of CLOSING) if (c.who === name) out.push(c.vi);
  return out;
}
const has = (s, w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'iu').test(s);
test('one person, one way to speak to the child: Pell and Opal say "mình … bạn"; Fern, Aria, Nova and Hugo say "chị / anh … em"', () => {
  for (const [land, id, name, me, you] of [['sky', 'pell', 'Pell', 'mình', 'bạn'], ['crystal', 'keeper', 'Opal', 'mình', 'bạn'], ['fairy', 'fern', 'Fern', 'chị', 'em'], ['sky', 'keeper', 'Aria', 'chị', 'em'], ['city', 'keeper', 'Nova', 'chị', 'em'], ['city', 'hugo', 'Hugo', 'anh', 'em']]) {
    const lines = said(land, id, name); assert.ok(lines.length >= 2, `${name}: ${lines.length} lines found`); assert.ok(lines.some((l) => has(l, me)), `${name} says "${me}"`);
    assert.ok(lines.some((l) => has(l, you)), `${name} calls the child "${you}"`);
    for (const l of lines) { const t = l.replace(/(chim|cừu|rùa) con|con (chim|rùa|cừu)|một con|mấy con/giu, ''); assert.ok(!has(t, 'con'), `${name}: ${l}`); if (me === 'mình') assert.ok(!has(l, 'chị') && !has(l, 'cô'), l); else assert.ok(!has(l, 'mình') && !has(l, 'cô'), l); }
  }
  const fern = RESIDENTS.fairy.find((r) => r.id === 'fern'); assert.ok(!/cô sẽ/.test(fern.thanks.vi), 'the letters call her "chị" too');
});
