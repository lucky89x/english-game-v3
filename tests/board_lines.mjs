// (25/12, turn 156) The English sentences that stand on the boards of the games with levels: for "Chưa hiểu" (ui/arcade.js), which must know all their words.
//   node tests/board_lines.mjs [seeds] [game,game…]      prints the words that core/explain.js cannot explain, each with the sentence it stands in
// Two sources: sample(level, grade, rnd) of every core/deep/<id>.js, and the boards themselves, played with random keys (what seenLines offers).
import { DEEP } from '../src/core/deep/index.js';
import { BOARDS } from '../src/ui/deep/index.js';
import { seenLines } from '../src/ui/arcade.js';
import { explain } from '../src/core/explain.js';
import { prng, fakeCanvas } from './deep_help.mjs';

const KEYS = ['Enter', 'Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Space', 'KeyN'];
export const sampled = (id, level, grade, seed) => (DEEP[id].sample ? (id === 'vault' ? DEEP[id].sample(level, grade, prng(seed), 1) : DEEP[id].sample(level, grade, prng(seed))) || [] : []).map((x) => String(x.ask));
/** One visit with random keys: every sentence that "Chưa hiểu" would offer on the way. */
export function played(id, level, grade, seed, { seconds = 90 } = {}) {
  const make = BOARDS[id] && BOARDS[id].deepGame, out = new Set(); if (!make) return []; const rnd = prng(seed), g = make(prng(seed + 7), { level, grade, first: seed % 2 === 0 }), c = fakeCanvas().ctx; 
  const view = Object.create(g, { level: { value: level }, over: { get: () => g.over } });
  for (let t = 0; t < seconds && !g.over; t += 0.25) { for (let k = 0; k < 5; k++) g.update(0.05, new Set()); if (g.draw && Math.round(t * 4) % 20 === 0) g.draw(c, 560, 560, t); for (const s of seenLines(view)) out.add(s); if (rnd() < 0.5 && g.key) g.key(KEYS[Math.floor(rnd() * KEYS.length)]); }
  return [...out];
}
/** word → a sentence with it, for all lines that are not fully explained. gloss: the unit words of the child's book, as the game passes them. */
export function unknownIn(lines, gloss = new Map()) { const m = new Map(); for (const s of lines) for (const w of explain(s, gloss).unknown) if (!m.has(w)) m.set(w, s); return m; }

if (process.argv[1] && process.argv[1].endsWith('board_lines.mjs')) {
  const seeds = +process.argv[2] || 6, only = (process.argv[3] || '').split(',').filter(Boolean), all = new Map(); let n = 0;
  for (const id of Object.keys(DEEP)) { if (only.length && !only.includes(id)) continue; const lines = new Set(), at = Date.now(); let live = 0;
    for (let level = 1; level <= DEEP[id].LEVELS.length; level++) for (const grade of [6, 7, 8, 9]) for (let s = 1; s <= seeds; s++) { for (const x of sampled(id, level, grade, s * 131 + level)) lines.add(x); if (s <= Math.max(1, seeds / 3)) for (const x of played(id, level, grade, s * 17 + level)) { lines.add(x); live += 1; } }
    const u = unknownIn(lines); n += lines.size; for (const [w, s] of u) if (!all.has(w)) all.set(w, `${id}: ${s}`); console.log([...u].slice(0, 80).map(([w, s]) => `  ${w}   | ${s.replace(/\s+/g, ' ').slice(0, 130)}`).join('\n')); console.log(`${id}: ${lines.size} texts (${live} seen on the board), ${u.size} words without a meaning, ${((Date.now() - at) / 1000).toFixed(0)} s`); }
  console.log(`\n${n} texts, ${all.size} words without a meaning: ${[...all.keys()].join(' ')}`);
}
