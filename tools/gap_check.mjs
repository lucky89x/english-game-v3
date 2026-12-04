// (04/12, lượt 97) node tools/gap_check.mjs <unit id e.g. g7_u03> <sentences.json: {"word": "sentence with ___"}>
// Runs the same checks as the game's unit test and lists words the game's dictionary does not know.
import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const { explain } = await import(pathToFileURL(ROOT + '/src/core/explain.js').href);
const [unit, file] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(`${ROOT}/data/learning/${unit}.json`, 'utf8'));
const gloss = new Map(data.vocabulary.map((w) => [w.word.toLowerCase(), w.vi]));
const list = JSON.parse(fs.readFileSync(file, 'utf8'));
let bad = 0; const unknown = new Map();
for (const [word, s] of Object.entries(list)) {
  const errs = [];
  if (!gloss.has(word.toLowerCase())) errs.push('not a word of the unit');
  if (word !== word.toLowerCase()) errs.push('key must be small letters');
  if (s.split('___').length !== 2) errs.push('must have exactly one ___');
  if (/[àáảãạăâđêôơư]/i.test(s)) errs.push('Vietnamese letters');
  if (!/[.!?]$/.test(s)) errs.push('must end with . ! or ?');
  if (s.length > 110) errs.push(`too long (${s.length} > 110)`);
  if (new RegExp('\\b' + word.replace(/[-]/g, '[- ]') + '\\b', 'i').test(s)) errs.push('sentence says the word itself');
  const u = explain(s.replace('___', word), gloss).unknown; for (const w of u) unknown.set(w, (unknown.get(w) || []).concat(word));
  if (errs.length) { bad++; console.log(`FAIL ${word}: ${errs.join('; ')} :: ${s}`); }
}
console.log(`${Object.keys(list).length} sentences, ${bad} failing; unit has ${gloss.size} words; need at least ${Math.min(18, Math.ceil(gloss.size * 0.7))}`);
if (unknown.size) console.log('UNKNOWN to the game dictionary (give a Vietnamese gloss for each, or use a simpler word):\n' + [...unknown].map(([w, ws]) => `  ${w}  (in: ${ws.join(', ')})`).join('\n'));
