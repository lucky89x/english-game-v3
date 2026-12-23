// (23/12, turn 150) Treasures, tools and things of the house: the pictures that are more than one still picture (a flame, a coin that turns). Everything else is drawn by its name alone.
//   name: { needs: [the pictures it is made of], draw(c, o) }      in the units of the old drawing: a box of 100 round (0, 0), y down. K is only used while drawing (kit.js and this file ask for each other).
import * as K from '../kit.js';
import { pic } from '../pics.js';

// lite, pale and deep are the parts of a picture whose colour is made from o.col. Without o.col the colours of the picture itself are used.
const tones = (col) => (col ? { col, lite: K.lighter(col, 0.45), pale: K.lighter(col, 0.76), deep: K.darker(col, 0.26) } : {});
const still = (name, more = null) => ({ needs: [name], draw(c, o) { pic(c, name, 0, 0, 1, more && o.col ? { ...tones(o.col), ...more(o.col) } : tones(o.col)); } });

/** A soft round light. */
const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.45, `rgba(${col},${a * 0.5})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.fill(); };
/** A flame without a line round it: orange outside, yellow, almost white in the heart. (x, y) is its foot. */
function flame(c, x, y, s, t) {
  const q = Math.sin(t * 9) * 1.4, w = Math.sin(t * 6.3) * 1.7;
  for (const [k, low, high] of [[1, '#f0641e', '#ff9d2e'], [0.68, '#ffb42e', '#ffd84a'], [0.36, '#fff0a8', '#fffbe6']]) {
    const h = (25 + q) * s * k, b = 8.4 * s * k, y0 = y - (1 - k) * 2.4 * s, g = c.createLinearGradient(0, y0, 0, y0 - h); g.addColorStop(0, high); g.addColorStop(1, low); c.fillStyle = g;
    c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x - b * 1.3, y0 - h * 0.08, x - b, y0 - h * 0.52, x + w * s * k, y0 - h); c.bezierCurveTo(x + b * 0.9, y0 - h * 0.58, x + b * 1.4, y0 - h * 0.1, x, y0); c.fill();
  }
}
/** A glint: four thin soft rays. */
function glint(c, x, y, r) { if (r < 0.3) return; glow(c, x, y, r * 0.8, '255,255,255', 0.85); c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.16 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * q, y - Math.cos(a) * q); } c.closePath(); c.fill(); }
/** One hand of the clock with its shadow: a round bar from a little behind the middle. */
function hand(c, a, len, w, col) { c.lineCap = 'round'; for (const [d, q, k] of [[1.6, 'rgba(70,40,20,.28)', w], [0, col, w], [0, 'rgba(255,255,255,.25)', w * 0.3]]) { c.strokeStyle = q; c.lineWidth = k; c.beginPath(); c.moveTo(-Math.sin(a) * 4 + d * 0.5, Math.cos(a) * 4 + d); c.lineTo(Math.sin(a) * len + d * 0.5, -Math.cos(a) * len + d); c.stroke(); } }

export const LIVE = {
  medal: still('medal'), key: still('key'), ring: still('ring'), rock: still('rock'), crystals: still('crystals'), umbrella: still('umbrella'), table: still('table', (col) => ({ lite: K.lighter(col, 0.2) })), gift: still('gift', (col) => ({ lite: K.lighter(col, 0.2) })),
  lock: { needs: ['lock', 'lock~open'], draw(c, o) { pic(c, o.open ? 'lock~open' : 'lock', 0, 0, 1, tones(o.col)); } },
  chest: { needs: ['chest', 'chest~open'], draw(c, o) {
    const { open = false, t = 0 } = o; pic(c, open ? 'chest~open' : 'chest'); if (!open) return;
    for (const [i, x, y] of [[0, -20, -2], [1, 10, -8], [2, 27, 0]]) glint(c, x, y, t ? 8 * Math.max(0, Math.sin(t * 2 + i * 2.1)) : i === 1 ? 7 : 0);
  } },
  gem: { needs: ['gem'], draw(c, o) { const { col, t = 0 } = o; pic(c, 'gem', 0, 0, 1, col ? { ...tones(col), lite: K.lighter(col, 0.32), pale: K.lighter(col, 0.66) } : {}); glint(c, -23, -20, 13 * (t ? Math.max(0, Math.sin(t * 2.2)) : 0.8)); if (t) glint(c, 24, -2, 8 * Math.max(0, Math.sin(t * 2.2 + 2.6))); } },
  book: { needs: ['book', 'book~closed'], draw(c, o) { pic(c, o.open === false ? 'book~closed' : 'book', 0, 0, 1, tones(o.col)); } },
  lantern: { needs: ['lantern', 'lantern~lit'], draw(c, o) {
    const { t = 0, lit = true, col } = o; if (!lit) { pic(c, 'lantern', 0, 0, 1, tones(col)); return; }
    glow(c, 0, 10, 50 + Math.sin(t * 5) * 1.5, '255,196,70', 0.62); pic(c, 'lantern~lit', 0, 0, 1, tones(col)); glow(c, 0, 14, 19, '255,250,215', 0.75); flame(c, 0, 29, 1.2, t);
  } },
  clock: { needs: ['clock'], draw(c, o) {
    const { t = 0, hour = 7 } = o, m = t * 0.3, h = hour * K.TAU / 12 + m / 12; pic(c, 'clock'); c.save(); hand(c, h, 14.5, 4.8, '#4a2c1a'); hand(c, m, 23, 3.4, '#e5402f');
    const g = c.createRadialGradient(-1, -1.4, 0, 0, 0, 4); g.addColorStop(0, '#ffe9a0'); g.addColorStop(1, '#e09a20'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 3.9, 0, K.TAU); c.fill(); c.restore();
  } },
  flower: { needs: ['flower'], draw(c, o) { const { t = 0, col } = o; K.at(c, 0, 45, { r: t ? Math.sin(t * 1.4) * 0.06 : 0 }, () => pic(c, 'flower', 0, -45, 1, tones(col))); } },
  speaker: { needs: ['speaker', 'speaker~off'], draw(c, o) { pic(c, o.off ? 'speaker~off' : 'speaker'); } },
};
