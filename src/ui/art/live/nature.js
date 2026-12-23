// (23/12, turn 150) Trees, flowers, snow, sky and balloons: the pictures that are more than one still picture (a flame, a coin that turns). Everything else is drawn by its name alone.
//   name: { needs: [the pictures it is made of], draw(c, o) }      in the units of the old drawing: a box of 100 round (0, 0), y down. K is only used while drawing (kit.js and this file ask for each other).
// Made by tools/boards/nature.py. The plants go through the scenery functions of the kit, so that a tree on a card and a tree in a meadow are the same tree.
import * as K from '../kit.js';
import { pic } from '../pics.js';

const light = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
/** Water that jumps from a over b to d: a soft veil, a bright body that gets wider as it falls, and light that runs down in it with the time. */
function jet(c, a, b, d, w, t) {
  const at = (k, q) => { const n = 1 - k, wide = q * w * (0.35 + 0.75 * k); return [n * n * a[0] + 2 * n * k * b[0] + k * k * d[0] + wide, n * n * a[1] + 2 * n * k * b[1] + k * k * d[1] - Math.abs(q) * 0.6]; };
  const body = (q0, q1, col) => { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...at(i / 12, q0)); for (let i = 12; i >= 0; i--) c.lineTo(...at(i / 12, q1)); c.closePath(); c.fillStyle = col; c.fill(); };
  body(-0.85, 0.85, 'rgba(96,180,232,.35)'); body(-0.55, 0.55, 'rgba(150,214,248,.85)'); body(-0.3, 0.2, 'rgba(224,246,255,.9)');
  c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i / 2) % 0.82, m = 0.16; c.lineWidth = w * 0.24; c.beginPath(); for (let j = 0; j <= 4; j++) c.lineTo(...at(k + (m * j) / 4, i ? 0.34 : -0.3)); c.stroke(); } c.restore();
}

export const LIVE = {
  tree: { needs: ['tree'], draw(c, o) { K.tree(c, 0, 45, 92, o); } },
  appletree: { needs: ['appletree'], draw(c) { K.tree(c, 0, 45, 92, { fruit: K.C.red }); } },
  pine: { needs: ['pine'], draw(c, o) { K.pine(c, 0, 45, 92, o); } },
  snowpine: { needs: ['snowpine'], draw(c, o) { K.pine(c, 0, 45, 92, { snow: true, ...o }); } },
  palm: { needs: ['palm'], draw(c, o) { K.palm(c, -4, 45, 90, o); } },
  bush: { needs: ['bush'], draw(c, o) { K.bush(c, 0, 40, 92, o); } },
  balloon: { needs: ['balloon', 'balloon~basket'], draw(c, { t = 0, col = '#e8503a', col2 = '#ffd15a', rider = '' }) {
    K.at(c, 0, 0, { r: Math.sin(t * 1.3) * 0.02 }, () => { pic(c, 'balloon', 0, 0, 1, { col, col2 }); if (rider) { K.at(c, 0, 18.5, { s: 0.4 }, () => K.face(c, rider, 0, 0, 20, { t })); pic(c, 'balloon~basket'); } }); } },
  toyballoon: { needs: ['toyballoon'], draw(c, { t = 0, col = '#e8503a' }) {
    const s = Math.sin(t * 2) * 3; for (const [ink, lw] of [['#7a4a2c', 2.3], ['#f3dcb8', 1]]) { c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-8 + s, 24, 8 - s, 34, 0, 46); c.strokeStyle = ink; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); } pic(c, 'toyballoon', 0, 0, 1, { col }); } },
  boat: { needs: ['boat', 'boat~sea'], draw(c, { t = 0, col = '#e0583e' }) {
    K.at(c, 0, 30, { r: Math.sin(t * 1.6) * 0.03 }, () => pic(c, 'boat', 0, -30, 1, { col })); pic(c, 'boat~sea', Math.sin(t * 1.9) * 1.6, Math.sin(t * 2.6) * 0.5); } },
  moonboat: { needs: ['moonboat'], draw(c, { t = 0 }) {
    K.at(c, 0, 0, { r: Math.sin(t * 1.3) * 0.03 }, () => { for (const k of [-1, 1]) light(c, k * 21, -11, 19 + Math.sin(t * 5 + k) * 1.2, '255,214,110', 0.5); pic(c, 'moonboat'); for (const k of [-1, 1]) light(c, k * 21, -10.5, 8, '255,240,170', 0.5 + 0.12 * Math.sin(t * 7 + k * 2)); }); } },
  puddle: { needs: ['puddle'], draw(c, { t = 0 }) {
    pic(c, 'puddle'); for (const q of [0, 0.5]) { const k = (t * 0.45 + q) % 1; c.beginPath(); c.ellipse(9, 6, 4 + k * 17, 1.8 + k * 6.4, 0, 0, Math.PI * 2); c.strokeStyle = `rgba(255,255,255,${0.85 * (1 - k)})`; c.lineWidth = 1.7; c.stroke(); } } },
  fountain: { needs: ['fountain'], draw(c, { t = 0 }) {
    pic(c, 'fountain'); const q = Math.sin(t * 3) * 0.8;
    for (const k of [-1, 1]) { const g = (t * 0.8 + (k + 1) * 0.25) % 1; c.beginPath(); c.ellipse(k * 32, 28, 2 + g * 6, 0.8 + g * 2, 0, 0, Math.PI * 2); c.strokeStyle = `rgba(255,255,255,${0.9 * (1 - g)})`; c.lineWidth = 1.4; c.stroke(); jet(c, [k * 24, -9], [k * 33, -4], [k * 32, 27], 4, t); }
    for (const k of [-1, 1]) jet(c, [k * 0.8, -24], [k * 13, -52 - q], [k * 17, -10], 3.6, t + 0.2);
    jet(c, [0, -24], [0, -36], [0, -41 - q], 3.4, t);
    for (let i = 0; i < 6; i++) { const g = (t * 0.9 + i / 6) % 1, k = i % 2 ? 1 : -1; c.beginPath(); c.arc(k * (30 + (i % 3) * 2.4 + g * 2), 4 + g * 20 - Math.sin(g * Math.PI) * 6, 1.5, 0, Math.PI * 2); c.fillStyle = `rgba(236,250,255,${0.95 - g * 0.5})`; c.fill(); } } },
};
