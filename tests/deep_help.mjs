// Helpers for the tests of the deeper mini games (docs/KE_HOACH_MINI_GAME_SAU.md): a seeded chance, a made-up canvas, a look at what stands where, and the
// rules of a good English line. Pattern: tests/game_shroom.test.mjs.
import assert from 'node:assert/strict';
import { explain } from '../src/core/explain.js';
import { seenLines } from '../src/ui/arcade.js';

export const prng = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** A canvas that draws nothing and remembers what was written: said = [{ s, px }]. */
export function fakeCanvas() {
  const said = [], px = () => +(/([\d.]+)px/.exec(o.font) || [0, 10])[1], o = { font: '10px sans-serif' };
  return { said, texts: () => said.map((x) => x.s), ctx: new Proxy(o, { get: (_, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * px() * 0.54 }) : k === 'fillText' ? (s) => { said.push({ s: String(s), px: px() }); } : k in o ? o[k] : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (_, k, v) => { o[k] = v; return true; } }) };
}
/** Draws one frame of a game: the lines that stand in the picture. English smaller than 15 units is a mistake. */
export function frame(g, t = 1) { const f = fakeCanvas(); g.draw(f.ctx, 560, 560, t); for (const { s, px } of f.said) { assert.ok(!/undefined|NaN|null|\[object/.test(s), s); assert.ok(!/\p{Extended_Pictographic}/u.test(s), 'no emoji in the picture: ' + s); if (/^[A-Za-z][a-z' ,]{6,}/.test(s) && !/[^\x20-\x7e]/.test(s)) assert.ok(px >= 14.9 || KEYS.test(s), `${px} units: ${s}`); } const t2 = f.texts(); whyTrue(g, t2); return t2; }
/** "Chưa hiểu" explains only what the child can read just now: every sentence it would show stands in the picture. A verdict that has just been said
 *  counts too, its bubble opens a moment later. A sentence with a gap counts by its parts, the stones of Rune Tablets one by one. */
export function whyTrue(g, texts) {
  if (!g.whyLine || g.isMap) return []; const only = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, ''), paint = only(texts.join('')), list = seenLines(g.level ? g : Object.create(g, { level: { value: 1 } }));
  for (const s of list) if (!(g.shown && g.shown.line === s)) for (const part of s.split(/_{2,}| · /)) assert.ok(paint.includes(only(part)), `"Chưa hiểu" would show a sentence that is not in the picture: ${s}\n  picture: ${texts.join(' / ').slice(0, 600)}`); return list;
}
const KEYS = /^(Space|Enter|Backspace|Kỷ|kỷ)/;
/** Runs the clock of a game: small steps, as in the browser. */
export const run = (g, sec, dt = 0.05) => { for (let t = 0; t < sec - 1e-9; t += dt) g.update(dt, new Set()); };
/** A sentence a child reads: a capital letter, an end, a / an, no holes, not too long, only known words. */
export function goodLine(s, max = 110, units = new Map()) {
  assert.match(s, /^["A-Z]/, s); assert.match(s, /[.!?]"?$/, s); assert.ok(!/undefined|null|NaN|\{|\}|  | ,|\.\./.test(s), s);
  assert.ok(!/\ba [aeio]/i.test(s) && !/\ban [^aeiouh]/i.test(s), 'a / an: ' + s); assert.ok(s.length <= max, `${s.length} letters: ${s}`); assert.ok(!/—/.test(s), s);
  const un = explain(s, units).unknown; assert.deepEqual(un, [], s);
}
/** The LEVELS of a game: every row complete, the texts short enough for the map and the card. */
export function goodLevels(rows) {
  for (const r of rows) { for (const k of ['en', 'vi', 'goal', 'clean', 'skill']) assert.ok(typeof r[k] === 'string' && r[k].length > 2, k); assert.ok(r.idea && r.idea.en && r.idea.vi); goodLine(r.idea.en, 100); assert.ok(r.idea.vi.length <= 110, r.idea.vi); assert.ok(r.en.length <= 24, r.en); for (const k of ['goal', 'clean', 'skill']) assert.ok(r[k].length <= 48, r[k]); assert.ok(!/—/.test(JSON.stringify(r))); }
}
