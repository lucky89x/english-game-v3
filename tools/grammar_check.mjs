// (05/12, lượt 98) node tools/grammar_check.mjs <file.json>: checks grammar sentences and grammar cards before they go into
// core/grammar_79.js. File: { "g7_u03": { "items": [{ q, options, a, why }], "note": { name, vi, ex: [[en, vi], [en, vi]] } }, … }
// (a unit may have only items or only a note). Same checks as the unit tests, plus words the game's dictionary does not know.
import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const { explain } = await import(pathToFileURL(ROOT + '/src/core/explain.js').href);
const { GRAMMAR } = await import(pathToFileURL(ROOT + '/src/core/grammar.js').href);
const VI = /[àáảãạăâđêôơưèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i;
const gloss = new Map(); for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) { const f = `${ROOT}/data/learning/g${g}_u${String(u).padStart(2, '0')}.json`; if (fs.existsSync(f)) for (const v of JSON.parse(fs.readFileSync(f, 'utf8')).vocabulary || []) if (v.word.split(/\s+/).length <= 3 && v.word.length > 2) gloss.set(v.word.toLowerCase(), v.vi); }
const file = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); let bad = 0; const unknown = new Map();
const fail = (u, m) => { bad++; console.log(`FAIL ${u}: ${m}`); }, words = (u, s) => { for (const w of explain(s, gloss).unknown) unknown.set(w, (unknown.get(w) || new Set()).add(u)); };
for (const [u, { items = [], note }] of Object.entries(file)) {
  if (!/^g[79]_u(0[1-9]|1[0-2])$/.test(u)) fail(u, 'unit id must be g7_uNN or g9_uNN');
  const old = (GRAMMAR[u] || []).map((g) => g.q), seen = new Set(old), full = new Set((GRAMMAR[u] || []).map((g) => g.q.replace('___', g.options[g.a])));
  for (const g of items) {
    const t = JSON.stringify(g).slice(0, 90);
    if (typeof g.q !== 'string' || g.q.split('___').length !== 2) { fail(u, 'one ___ in q: ' + t); continue; }
    if (!Array.isArray(g.options) || g.options.length !== 3 || new Set(g.options).size !== 3) fail(u, 'three different options: ' + t);
    if (!(g.a >= 0 && g.a <= 2 && Number.isInteger(g.a))) fail(u, 'a must be 0, 1 or 2: ' + t);
    if (!/[.?!]$/.test(g.q)) fail(u, 'q ends with . ? or !: ' + t);
    if (VI.test(g.q + (g.options || []).join(''))) fail(u, 'no Vietnamese in q or options: ' + t);
    if (!g.why || g.why.length < 4 || g.why.length > 140) fail(u, 'why: one short Vietnamese line (4-140 characters): ' + t);
    if (seen.has(g.q)) fail(u, 'sentence written twice: ' + g.q); seen.add(g.q);
    const f = g.q.replace('___', (g.options || [])[g.a]); if (full.has(f)) fail(u, 'finished sentence twice: ' + f); full.add(f);
    if (f.length > 120) fail(u, 'too long: ' + f); words(u, f);
  }
  if (items.length) { const spread = [0, 1, 2].map((k) => items.filter((g) => g.a === k).length); if (Math.min(...spread) < Math.floor(items.length / 3) - 1) fail(u, `right answers spread over the three places: ${spread}`); }
  if (note) {
    if (!note.name || note.name.length > 80 || VI.test(note.name)) fail(u, 'note.name: English, at most 80 characters');
    if (!note.vi || note.vi.length > 200) fail(u, `note.vi at most 200 characters (${(note.vi || '').length})`);
    if (!Array.isArray(note.ex) || note.ex.length !== 2 || note.ex.some((e) => !Array.isArray(e) || e.length !== 2 || VI.test(e[0]) || !VI.test(e[1]))) fail(u, 'note.ex: two [English, Vietnamese] pairs');
    else for (const e of note.ex) words(u, e[0]);
  }
  console.log(`${u}: ${items.length} sentences${note ? ' + note' : ''}`);
}
console.log(bad ? `${bad} FAIL lines` : 'no FAIL lines');
if (unknown.size) console.log('UNKNOWN to the game dictionary (simpler word, or a Vietnamese gloss):\n' + [...unknown].map(([w, us]) => `  ${w}  (${[...us].join(', ')})`).join('\n'));
