// (23/12, turn 150) Style Studio with the pictures made in Blender (tools/boards/scenes_shops_parts.py, atlas b_style): the clothes on the figure and on the cards.
// Everything here answers false while the atlas is not there: then style_art.js draws its old flat shapes. Units: the figure of style_art.js, feet on (0, 0).
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

const LINE = '#54301a', FUR = '#fff2dd', dark = K.darker, light = K.lighter || ((c) => c);
export const want = () => P.want('b_style');
export const ready = () => P.has('st_tee');
/** An arm, a leg or a sleeve through the points: round, lighter on the left above, like the limbs of ui/art/live/people.js. */
export function limb(c, pts, w, col, butt = false) {
  const go = (dx, dy, q, s) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy))); c.strokeStyle = s; c.lineWidth = q; c.stroke(); };
  c.save(); c.lineCap = butt ? 'butt' : 'round'; c.lineJoin = 'round'; go(0, 0, w + 2.4, LINE); go(0, 0, w, dark(col, 0.26)); go(-w * 0.07, -w * 0.05, w * 0.8, dark(col, 0.1)); go(-w * 0.12, -w * 0.08, w * 0.6, col); go(-w * 0.21, -w * 0.12, w * 0.22, light(col, 0.2)); c.restore();
}
const ball = (c, x, y, a, b, col, r = 0) => { const g = (q, dx, dy, s) => { c.beginPath(); c.ellipse(x + dx, y + dy, a * q, b * q, r, 0, 7); c.fillStyle = s; c.fill(); }; g(1 + 1.2 / a, 0, 0, LINE); g(1, 0, 0, dark(col, 0.2)); g(0.86, -a * 0.09, -b * 0.09, dark(col, 0.05)); g(0.6, -a * 0.2, -b * 0.2, light(col, 0.12)); };
const pic = (c, n, s) => P.pic(c, 'st_' + n, 0, 0, 1, s), side = (c, k, y, f) => K.at(c, k * 15, y, { flip: k < 0 }, f);
/** A short sleeve: a piece of the upper arm with a band at its end. */
function short(c, a, len, w, col, hem) {
  const [p, q] = a, e = [p[0] + (q[0] - p[0]) * len, p[1] + (q[1] - p[1]) * len], n = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, ux = (e[0] - p[0]) / n, uy = (e[1] - p[1]) / n, r = w / 2 - 2, z = 5.4; limb(c, [p, e], w, col);
  limb(c, [[e[0] + ux * z - uy * r, e[1] + uy * z + ux * r], [e[0] + ux * z + uy * r, e[1] + uy * z - ux * r]], 4, hem);
}
const long = (c, a, u, v, w, col) => { const q = [a[2][0] * u + a[1][0] * (1 - u), a[2][1] * v + a[1][1] * (1 - v)]; limb(c, [a[0], a[1], q], w, col); return q; };
const HANG = {
  'T-shirt': (c, s, A) => { for (const a of A) short(c, a, 0.5, 23, s.m, s.d); pic(c, 'tee', s); },
  dress: (c, s, A) => { for (const a of A) short(c, a, 0.3, 26, s.m, s.trim); pic(c, 'dress', s); },
  coat: (c, s, A) => { for (const a of A) { const q = long(c, a, 0.94, 0.86, 21, s.m); ball(c, q[0], q[1], 12.4, 8.6, FUR); } pic(c, 'coat', s); },
  raincoat: (c, s, A) => { for (const a of A) { const q = long(c, a, 0.9, 0.82, 23, s.m), n = Math.hypot(q[0] - a[1][0], q[1] - a[1][1]) || 1, x = -(q[1] - a[1][1]) / n * 9, y = (q[0] - a[1][0]) / n * 9; limb(c, [[q[0] - x, q[1] - y], [q[0] + x, q[1] + y]], 5, s.d); } pic(c, 'raincoat', s); },
};
const CARD = { 'T-shirt': 'c_tee', dress: 'c_dress', coat: 'c_coat', raincoat: 'c_raincoat' };
/** One piece of clothing on the figure (A: the two arms, each three points) or alone on a card. */
export function wear(c, it, s, A, alone) {
  if (!ready()) return false; if (alone && CARD[it]) return pic(c, CARD[it], s); if (HANG[it]) { HANG[it](c, s, A); return true; }
  if (it === 'bag') { const h = alone ? [0, -60] : A[1][2]; return P.pic(c, 'st_bag', h[0] + (alone ? 0 : 5), h[1] + (alone ? 4 : -2), 1, s); }
  if (it === 'glasses') for (const k of [-1, 1]) K.oval(c, k * 16, -286, 13.6, 12.6, 'rgba(214,240,255,.36)', null);
  return P.has('st_' + it) && pic(c, it, s);
}
/** One shoe, boot or sandal that points to the right; its heel stands on (0, 0). */
export const shoe = (c, it, s) => ready() && pic(c, it, { skin: '#e9c48e', ...s });
const PLAIN = { m: '#fbfaf4', d: '#ded9cc' };
/** The whole body with what is worn; the same order of layers as figure() in style_art.js. put(it) draws one piece. */
export function body(c, look, worn, A, up, put, shades) {
  if (!ready()) return false; const skin = look.skin, bare = look.bare;
  for (const k of [-1, 1]) K.at(c, 0, up(k), {}, () => {
    limb(c, [[k * 14, -140], [k * 15, -18]], 15.6, skin); if (!bare) { limb(c, [[k * 15, -40], [k * 15, -14]], 15.8, '#ffffff'); limb(c, [[k * 15 - 6.4, -45], [k * 15 + 6.4, -45]], 4.4, '#e8ecf4'); }
    if (!worn.shoes && !worn.boots) K.at(c, 0, 0, { flip: k < 0 }, () => pic(c, 'foot', { m: look.foot || '#ffffff' }));
  });
  if (!bare && !worn.trousers && !worn.skirt && !worn.dress && !worn.shorts) pic(c, 'shorts0', { m: '#a4a9b6', d: '#858b9a', l: '#c4c8d4', trim: '#c4c8d4' });
  put('trousers'); put('shorts'); for (const it of ['shoe', 'boot', 'sandal']) if (worn[it + 's']) for (const k of [-1, 1]) side(c, k, up(k), () => pic(c, it, { skin: look.foot || '#ffffff', ...shades(worn[it + 's']) }));
  for (const a of A) { limb(c, a, 12, skin); ball(c, a[2][0], a[2][1], 8.2, 8.2, skin); }
  const neck = () => pic(c, 'neck', { skin }); neck();
  if (bare) pic(c, look.belly ? 'bare_bird' : 'bare', { bare, belly: look.belly || bare }); else if (!worn['T-shirt'] && !worn.dress) { for (const a of A) short(c, a, 0.44, 21, PLAIN.m, PLAIN.d); pic(c, 'tee0', PLAIN); }
  put('T-shirt'); put('dress'); K.inside(c, () => { c.rect(-22, -276, 44, 29); c.ellipse(0, -247, 11.4, 4.2, 0, 0, Math.PI); }, neck);
  put('skirt'); put('coat'); put('raincoat'); put('scarf'); put('bag'); return true;
}
/** Small things: the purse, the penguin of the zoo, the boat. */
export const thing = (c, n, x = 0, y = 0, s = 1) => P.pic(c, 'st_' + n, x, y, s);
