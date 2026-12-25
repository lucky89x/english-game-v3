// (25/12, turn 159) node tools/sentence_check.mjs <file.json>     {"g8_u01:be keen on": "My sister [[is keen on]] drawing horses.", …}
// The sentences of the word book for words that have none in core/examples.js. The word stands in [[ ]] in the form the sentence needs.
// Checks the form of each sentence and lists the words the game's dictionary (core/explain.js) does not know.
import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const { explain } = await import(pathToFileURL(ROOT + '/src/core/explain.js').href);
const units = new Map(), unitOf = (u) => { if (!units.has(u)) { const f = `${ROOT}/data/learning/${u}.json`; units.set(u, fs.existsSync(f) ? new Map(JSON.parse(fs.readFileSync(f, 'utf8')).vocabulary.map((w) => [w.word.toLowerCase(), w.vi])) : new Map()); } return units.get(u); };
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), unknown = new Map(), seen = new Map(); let bad = 0;
for (const [id, s] of Object.entries(list)) {
  const [u, word] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)], errs = [], m = s.match(/\[\[([^\[\]]+)\]\]/g) || [];
  if (!unitOf(u).has(word)) errs.push('not a word of this unit');
  if (m.length !== 1) errs.push('needs exactly one [[word]]');
  const plain = s.replace(/\[\[|\]\]/g, '');
  if (/[àáảãạăâđêôơưÀ-Ỹ]/.test(plain.replace(/é/g, 'e'))) errs.push('Vietnamese letters');
  if (!/^[A-Z"']/.test(plain) || !/[.!?]["']?$/.test(plain)) errs.push('capital letter at the start, . ! or ? at the end');
  if (plain.length > 100) errs.push(`too long (${plain.length} > 100)`); if (plain.split(/\s+/).length < 5) errs.push('too short (under 5 words)');
  if (seen.has(plain)) errs.push('same sentence as ' + seen.get(plain)); seen.set(plain, id);
  for (const w of explain(plain, unitOf(u)).unknown) unknown.set(w, (unknown.get(w) || []).concat(word));
  if (errs.length) { bad += 1; console.log(`FAIL ${id}: ${errs.join('; ')} :: ${s}`); }
}
console.log(`${Object.keys(list).length} sentences, ${bad} failing`);
if (unknown.size) console.log('UNKNOWN to the game dictionary (use a simpler word, or it needs a gloss):\n' + [...unknown].map(([w, ws]) => `  ${w}  (in: ${ws.join(', ')})`).join('\n'));
process.exit(bad ? 1 : 0);
