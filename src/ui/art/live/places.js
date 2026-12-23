// (23/12, turn 150) Places: hills, houses, a lake, a bridge: the pictures that are more than one still picture (a flag, smoke, light on the water). Everything else is drawn by its name alone.
//   name: { needs: [the pictures it is made of], draw(c, o) }      in the units of the old drawing: a box of 100 round (0, 0), y down. K is only used while drawing (kit.js and this file ask for each other).
import { pic } from '../pics.js';
const FLAG = [0, 1, 2, 3, 4, 5].map((i) => 'pennant~' + i), TAU = Math.PI * 2;
/** The pennant on its pole: (x, y) is where it is tied, six pictures of one wave. */
const flag = (c, x, y, s, t, col) => pic(c, FLAG[Math.floor(Math.max(0, t) * 8) % 6], x, y, s, { col });
/** Soft light that comes and goes on the water, spots [x, y, half its length]; still pictures (no t) have none. */
function glints(c, t, spots) {
  if (!t) return; const a0 = c.globalAlpha; c.fillStyle = '#ffffff';
  spots.forEach(([x, y, w], i) => { const k = Math.sin(t * 1.5 + i * 2.1); if (k <= 0) return; for (const [q, a] of [[1, 0.28], [0.6, 0.5]]) { c.globalAlpha = a0 * k * a; c.beginPath(); c.ellipse(x + Math.sin(t * 0.7 + i) * 1.6, y, w * q, 1.5 * q, 0, 0, TAU); c.fill(); } }); c.globalAlpha = a0;
}
const water = (name, spots) => ({ needs: [name], draw(c, { t = 0 }) { pic(c, name); glints(c, t, spots); } });
const flown = (name, x, y, s, col) => ({ needs: [name, FLAG[0]], draw(c, { t = 0, flag: on = true }) { pic(c, name); if (on !== false) flag(c, x, y, s, t, col); } });
export const LIVE = {
  hill: flown('hill', -0.6, -21.6, 1, '#ee3f34'),
  tower: flown('tower', 0.4, -37.4, 1, '#ee3f34'),
  castle: flown('castle', 2.8, -30.2, 0.92, '#ffc928'),
  school: flown('school', -2.8, -24, 0.86, '#2f86e6'),
  /** The school with an arrow that shows its roof. */
  roof: { needs: ['school', 'roof~arrow', FLAG[0]], draw(c, { t = 0 }) { pic(c, 'school'); flag(c, -2.8, -24, 0.86, t, '#2f86e6'); pic(c, 'roof~arrow', -29, -28 + Math.sin(t * 3) * 1.8, 1); } },
  hut: { needs: ['hut', 'hut~puff'], draw(c, { t = 0 }) {
    pic(c, 'hut'); const a0 = c.globalAlpha;
    for (let i = 0; i < 3; i++) { const k = (t * 0.3 + 0.12 + i / 3) % 1; c.globalAlpha = a0 * Math.min(1, k * 6) * (1 - k) * 0.95; pic(c, 'hut~puff', 18 + k * 9 + Math.sin(k * 7 + i) * 1.2, -25 - k * 17, 0.13 + k * 0.22); } c.globalAlpha = a0; } },
  river: water('river', [[9, -7, 3.6], [1, 3, 4], [-10, 11, 4.4], [-3, 24, 5.4]]),
  bridge: water('bridge', [[-3, 14, 5], [4, 24, 6], [-4, 33, 6]]),
  lake: water('lake', [[-14, 4, 6], [8, 0, 5], [14, 12, 6], [-2, 17, 5]]),
  beach: water('beach', [[12, -10, 6], [30, -6, 6], [-28, -4, 5]]),
};
