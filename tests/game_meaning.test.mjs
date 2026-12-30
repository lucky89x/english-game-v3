// (30/12) Two words of one Unit may mean nearly the same ("enjoy", "fancy"). A list of answers must never hold two right ones, and a child
// who types the other word is not wrong.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sharesMeaning } from '../src/core/meaning.js';
import { sameMeaningWord } from '../src/core/tasks.js';
import { VillageStory } from '../src/game/village.js';
import { mulberry32 } from '../src/core/regionkit.js';

const cardsOf = (g, u) => {
  const id = `g${g}_u${String(u).padStart(2, '0')}`;
  return JSON.parse(fs.readFileSync(new URL(`../data/learning/${id}.json`, import.meta.url), 'utf8')).vocabulary
    .filter((w) => w.word.length <= 22 && w.vi.length <= 34).map((w) => ({ id: `${id}:${w.word.toLowerCase()}`, word: w.word, vi: w.vi }));
};
const by = (cards, word) => cards.find((c) => c.word === word);

test('Ben’s market never sets out two jars that answer the same customer', () => {
  for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) {
    const cards = cardsOf(g, u), rnd = mulberry32(g * 100 + u);
    for (let round = 0; round < 40; round++) for (const target of cards) {
      const m = { rnd, queue: [target], index: 0 };
      VillageStory.prototype.nextCustomer.call({ market: m, api: { cards, onChange() {} } });
      assert.equal(m.options.length, 4, `g${g} u${u} ${target.word}: four jars`);
      for (const a of m.options) for (const b of m.options) if (a !== b) assert.ok(!sharesMeaning(a.vi, b.vi), `g${g} u${u}: "${a.word}" (${a.vi}) and "${b.word}" (${b.vi})`);
    }
  }
});

test('a typed word of the Unit with the same meaning is told apart from a wrong word', () => {
  const cards = cardsOf(8, 1), enjoy = by(cards, 'enjoy');
  assert.equal(sameMeaningWord(enjoy, ' Fancy ', cards), by(cards, 'fancy'));
  assert.equal(sameMeaningWord(enjoy, 'be into', cards), by(cards, 'be into'));
  assert.equal(sameMeaningWord(enjoy, 'enjoy', cards), null, 'the word itself is simply right');
  assert.equal(sameMeaningWord(enjoy, 'detest', cards), null);
  assert.equal(sameMeaningWord(enjoy, 'fanc', cards), null, 'a slip is not another word');
  assert.equal(sameMeaningWord(enjoy, '', cards), null);
});
