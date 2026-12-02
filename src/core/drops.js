// (02/12, review step 3.3; the parent chose "one question every 4-5 monsters, in several forms") The word a monster leaves behind.
// Pure rules: when a word drops, which FORM the question takes, and the wrong spellings of the spelling form. No DOM.
//   mean   : the word is shown, pick its Vietnamese meaning
//   word   : the meaning is shown, pick the English word
//   listen : the word is read aloud, pick the word heard (only when the voice is on)
//   spell  : the meaning is shown, pick the right spelling among three (words of four letters or more)
//   grammar: a sentence of the unit with a gap, pick the right form (units that have grammar)
//   gap    : an example sentence with the word taken out, pick the word that fits (words that have a sentence in core/examples.js)
// A question is not asked in the form of the one before it, and a word not in the form it had the last time, while there is a choice.
import { WORD_GAPS } from './progress.js';
export const FORMS = ['mean', 'word', 'listen', 'spell', 'grammar', 'gap'];
/** Does this monster leave a word? `since` = monsters beaten since the last word, `drops` = words left so far in this session. */
export const dropDue = (since, drops) => since >= WORD_GAPS[drops % WORD_GAPS.length];
const VOWELS = 'aeiou', SWAP = { a: 'e', e: 'a', i: 'y', y: 'i', o: 'u', u: 'o' };
/** Every wrong spelling the rules can make of one word (letters only, lower or upper case kept as written). */
function wrongOf(w) {
  const out = new Set(), low = w.toLowerCase();
  for (let i = 1; i < w.length - 1; i++) if (low[i] !== low[i + 1]) out.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));      // two neighbours change places
  for (let i = 1; i < w.length; i++) {
    if (low[i] === low[i - 1]) out.add(w.slice(0, i) + w.slice(i + 1));      // a double letter loses one
    else if (!VOWELS.includes(low[i]) && low[i] !== 'y' && i < w.length - 1 && VOWELS.includes(low[i - 1])) out.add(w.slice(0, i) + w[i] + w.slice(i));      // a single consonant is doubled
    if (SWAP[low[i]]) out.add(w.slice(0, i) + SWAP[low[i]] + w.slice(i + 1));      // a vowel becomes its neighbour
  }
  out.delete(w); return [...out];
}
/** Can the spelling form be asked of this word (or phrase)? */
export const spellable = (word) => /[A-Za-z]{4,}/.test(String(word));
/** Two wrong spellings of a word or phrase (the longest word of a phrase is the one misspelt), or null when it is too short.
 *  isWord(text) tells a real word: a wrong spelling that is itself a word (form / from, quiet / quite) is never offered. */
export function misspell(word, rnd = Math.random, isWord = () => false) {
  const text = String(word), parts = text.match(/[A-Za-z]+/g) || [], target = parts.sort((a, b) => b.length - a.length)[0];
  if (!target || target.length < 4) return null;
  const pool = wrongOf(target).filter((x) => !isWord(x.toLowerCase())).sort(() => rnd() - 0.5); if (pool.length < 2) return null;      // "form" must not become "from"
  const at = text.indexOf(target); return pool.slice(0, 2).map((x) => text.slice(0, at) + x + text.slice(at + target.length));
}
/** The form of the next question. last: the form of the question before; lastOfCard: the form this word had last time. */
export function pickForm({ word, last = '', lastOfCard = '', voice = false, grammar = false, example = false, rnd = Math.random } = {}) {
  let can = ['mean', 'word']; if (voice) can.push('listen'); if (spellable(word) && misspell(word, () => 0.3)) can.push('spell'); if (grammar) can.push('grammar'); if (example) can.push('gap');
  for (const not of [last, lastOfCard]) { const rest = can.filter((f) => f !== not); if (rest.length) can = rest; }
  return can[Math.floor(rnd() * can.length) % can.length];
}
