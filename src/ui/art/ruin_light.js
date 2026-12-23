// (23/12, turn 150) Light for the ruins, the mine and the treasure cave: soft lights without an edge, torch flames, places cut into stone, glowing lamps.
import * as K from './kit.js';

/** A soft light round (x, y): no edge. rgb: '255,214,120'; a: how strong in the middle. */
export function halo(c, x, y, r, rgb = '255,232,170', a = 0.5) { if (r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.62})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
/** The fire itself: q its size, w and v how it bends now. */
function fire(c, x, y, q, w, v) {
  const f = (p, stops) => { const g = c.createLinearGradient(0, y - 36 * p, 0, y); stops.forEach(([k, col]) => g.addColorStop(k, col)); K.shape(c, () => { c.moveTo(x, y + 2 * p); c.bezierCurveTo(x - 13 * p, y + 1 * p, x - 15 * p, y - 13 * p, x - 7 * p + w, y - 21 * p); c.quadraticCurveTo(x - 1 * p + w, y - 27 * p, x + w * 3 * q, y - 37 * p + v * 2); c.bezierCurveTo(x + 4 * p + w * 2, y - 26 * p, x + 15 * p, y - 19 * p, x + 12 * p, y - 7 * p); c.quadraticCurveTo(x + 9 * p, y + 2 * p, x, y + 2 * p); }, g, null); };
  f(q, [[0, '#ff5a1f'], [0.55, '#ff8f2a'], [1, '#ffc24a']]); f(q * 0.66, [[0, '#ffa62e'], [0.6, '#ffd257'], [1, '#fff0a0']]); f(q * 0.36, [[0, '#ffe98a'], [1, '#fffdf0']]);
}
/** A torch flame: (x, y) is the top of the handle. */
export function flame(c, x, y, t, s = 1) { const w = Math.sin(t * 7 + x), v = Math.sin(t * 11 + x * 2); halo(c, x, y - 15 * s, (46 + v * 1.5) * s, '255,176,72', 0.6); fire(c, x, y, s, w, v); }
/** A place cut into the wall, w x h, its left upper corner at (x, y): dark at the top, light on the lower edge. cols: [deep, bottom, edge]. */
export function cut(c, x, y, w, h, r, [deep, low, edge] = ['#4a5450', '#8d9a90', '#5d6a62']) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, deep); g.addColorStop(0.28, K.mix(deep, low, 0.55)); g.addColorStop(1, low);
  K.box(c, x - 2, y - 2, w + 4, h + 5, r + 2, 'rgba(255,255,255,.6)', null); K.box(c, x, y, w, h, r, g, edge, 1.8);
}
