// (23/12, turn 150) Food, market things and money: the pictures that are more than one still picture (a flame, a coin that turns). Everything else is drawn by its name alone.
//   name: { needs: [the pictures it is made of], draw(c, o) }      in the units of the old drawing: a box of 100 round (0, 0), y down. K is only used while drawing (kit.js and this file ask for each other).
import * as K from '../kit.js';
import { pic } from '../pics.js';
const TAU = Math.PI * 2;
/** Soft light round a point; col: 'r,g,b'. */
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.45, `rgba(${col},${a * 0.42})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
/** A flame with its foot at (x, y), h high: three soft drops, one in the other. */
function flame(c, x, y, h, t) {
  const sway = Math.sin(t * 6.3) * 0.055 + Math.sin(t * 11.7) * 0.025, tall = 1 + Math.sin(t * 9.1) * 0.05 + Math.sin(t * 14.3) * 0.025;
  const drop = (k, up, stops) => { const H = h * k * tall, w = h * 0.29 * k, y0 = y - up * h, g = c.createLinearGradient(0, y0, 0, y0 - H); for (const [a, col] of stops) g.addColorStop(a, col); c.fillStyle = g; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x - w * 1.5, y0 - H * 0.06, x - w * 1.25, y0 - H * 0.46, x + sway * H, y0 - H); c.bezierCurveTo(x + w * 1.25, y0 - H * 0.46, x + w * 1.5, y0 - H * 0.06, x, y0); c.fill(); };
  drop(1, 0, [[0, '#f0601c'], [0.35, '#fb8a1e'], [0.75, '#ffb52e'], [1, '#ffce4a']]); drop(0.7, 0.03, [[0, '#ffa524'], [0.4, '#ffd23e'], [1, '#ffe873']]); drop(0.4, 0.04, [[0, '#ffe27a'], [0.6, '#fff8d2'], [1, '#fffbe6']]);
}
/** Steam: soft puffs that rise from (x, y), get wider and go away. h: how high, w: how far they swing, n: how many. */
function steam(c, x, y, w, h, t, n = 9) {
  for (let i = 0; i < n; i++) { const k = (t * 0.32 + i / n) % 1, way = i % 3 - 1, px = x + way * w * 0.62 + Math.sin(k * 5.2 + way * 2 + t * 0.7) * w * 0.26, r = w * (0.2 + 0.34 * k), a = 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.02 + 0.04)); if (a > 0.01) glow(c, px, y - k * h, r, '255,255,255', a); }
}
// pics.js lays a little grey over a coloured part (its sheen), so that dark hair keeps its shape. The pictures of this group have their own white shine, and would only become pale: take half of it away before (all of it makes orange look brown).
const DEEP = new Map();
function deep(col) {
  if (!/^#[0-9a-f]{6}$/i.test(col || '')) return col; let v = DEEP.get(col); if (v) return v;
  const p = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16)), less = (s) => p.map((q) => Math.max(0, q - s)); let s = 0; for (let i = 0; i < 6; i++) { const [a, b, d] = less(s); s = 255 * 0.08 * (1 - (a * 0.3 + b * 0.59 + d * 0.11) / 255); }
  v = s < 255 * 0.015 ? col : '#' + less(s).map((q) => Math.round(q).toString(16).padStart(2, '0')).join(''); DEEP.set(col, v); return v;
}
// The coin on its way round: pictures of these angles; in between the nearest one is squeezed a little to the right width.
const HALF = 41, THICK = 5.5, ANGLES = [0, 25, 45, 62, 76, 90], wide = (deg) => { const a = deg * Math.PI / 180; return HALF * Math.cos(a) + THICK * Math.sin(a); };
export const LIVE = {
  teapot: { needs: ['teapot'], draw(c, { col = '#3aa39a' }) { pic(c, 'teapot', 0, 0, 1, { col: deep(col) }); } },
  fish: { needs: ['fish'], draw(c, { t = 0, col = '#4a9ad8', col2 = '#ffd86a' }) { const w = Math.sin(t * 6); K.at(c, 0, 0, { r: w * 0.045, sx: 1 - Math.abs(w) * 0.05 }, () => pic(c, 'fish', 0, 0, 1, { col: deep(col), col2: deep(col2) })); } },
  coin: { needs: ['coin', ...ANGLES.slice(1).map((a) => 'coin~' + a)], draw(c, { t = 0 }) {
    let a = t * 3 * 180 / Math.PI % 180; if (a > 90) a -= 180; const b = Math.abs(a); let n = 0; for (const q of ANGLES) if (Math.abs(q - b) < Math.abs(n - b)) n = q;
    K.at(c, 0, 0, { sx: wide(b) / wide(n), flip: a < 0 }, () => pic(c, n ? 'coin~' + n : 'coin')); } },
  candle: { needs: ['candle'], draw(c, { t = 0, lit = true }) { if (lit) glow(c, 1, -29, 31, '255,196,72', 0.6); pic(c, 'candle'); if (lit) { flame(c, 1, -17, 27, t); glow(c, 1, -8, 13, '255,190,80', 0.4); } } },
  pot: { needs: ['pot'], draw(c, { t = 0 }) { pic(c, 'pot'); steam(c, 0, -17, 26, 31, t, 12); } },
  cup: { needs: ['cup'], draw(c, { t = 0, col = '#5ab0c8' }) { pic(c, 'cup', 0, 0, 1, { col: deep(col) }); steam(c, -1, -15, 17, 29, t, 9); } },
  note: { needs: ['note'], draw(c, { col = '#8cc88a', text = '' }) {
    pic(c, 'note', 0, 0, 1, { col: deep(col) }); if (!text) return;
    const g = c.createRadialGradient(-4, -6, 1, 0, -1, 14); g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#f1e4bd'); c.fillStyle = g; c.beginPath(); c.arc(0, -0.9, 13.4, 0, TAU); c.fill(); K.label(c, text, 0, 0, 18); } },
};
