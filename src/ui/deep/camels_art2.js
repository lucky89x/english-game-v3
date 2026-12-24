// (24/12, turn 154) Camels Can Read with levels: the pictures of the idea cards (box 420 x 168), the end of a visit, the ground of the level map.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { levelEnd, levelMask } from '../levels.js';
import { camel, building } from '../camels.js';
import { plainCamel, thing, post, bubble, tag, HOST } from './camels_art.js';

const { INK } = K, NONE = { dry: false, hungry: false, water: false, red: false, little: false };
const roads = (c, list) => { for (const [w, col] of [[38, '#b98a52'], [32, '#f8e6c0']]) for (const [a, b, d, e] of list) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } };
const land = (c) => { if (P.scene(c, 'camels_idea', 0, 0, 420, 168)) return; c.fillStyle = '#efca8e'; c.fillRect(0, 0, 420, 168); K.sky(c, 420, 60, '#86ceee', '#c8e8ee', '#fbe8c4'); K.hills(c, 420, 52, 9, '#f3d59a', { seed: 1, deep: 30 }); c.fillStyle = '#efca8e'; c.fillRect(0, 62, 420, 110); };
const board = (c, s, x, y, w) => { K.line(c, [[x, y], [x, y - 34]], '#6a4018', 5); K.box(c, x - w / 2, y - 62, w, 30, 6, '#f0c078', '#5a3412', 2.4); K.label(c, s, x, y - 46.5, 16, K.TEXT, { max: w - 10 }); };
const dots = (c, pts, t, col = '#d8402e') => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [d, e] = pts[i], n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / 15)); for (let k = 0; k < n; k++) { const q = (k + (t * 1.4) % 1) / n; K.oval(c, a + (d - a) * q, b + (e - b) * q, 3, 3, col, null); } } };
export const IDEAS = [
  (c, t) => { land(c); roads(c, [[210, 168, 210, 62], [60, 104, 420, 104]]); building(c, { kind: 'museum' }, 52, 116, 1.15, t); building(c, { kind: 'hotel' }, 372, 90, 1.05, t); dots(c, [[210, 150], [210, 104], [92, 104]], t); camel(c, 1, 210, 160, 1.15, t, { dir: 0, tags: true }); board(c, 'Turn left.', 292, 158, 104); },
  (c, t) => { land(c); roads(c, [[40, 134, 420, 134], [40, 84, 420, 84], [74, 84, 74, 134], [346, 84, 346, 134]]); building(c, { kind: 'hotel' }, 384, 94, 1.05, t); dots(c, [[74, 134], [74, 84], [340, 84]], t); thing(c, 'bread', 246, 90, 1.25, t); thing(c, 'lion', 246, 142, 1.25, t); camel(c, 1, 60, 146, 1.1, t, { dir: 1 }); bubble(c, 'Bread first! No lions!', 106, 66, 'sun'); },
  (c, t) => { land(c); roads(c, [[260, 168, 260, 62], [60, 100, 420, 100]]); dots(c, [[260, 100], [130, 100]], t, '#d8402e'); plainCamel(c, 0, 92, 114, 1.2, t, { ...NONE, dry: true, red: true }, { dir: 3, step: t * 6 }); K.box(c, 104, 22, 50, 36, 17, '#ffffff', '#7a8aa0', 1.8); K.oval(c, 102, 62, 4, 4, '#ffffff', '#7a8aa0', 1.4); K.at(c, 129, 40, { s: 0.95 }, () => { if (!P.pic(c, 'cn_cup')) { K.shape(c, () => { c.moveTo(-8, -9); c.lineTo(8, -9); c.lineTo(6, 10); c.lineTo(-6, 10); }, '#4fb0e4', '#3a7aa0', 1.8); } }); plainCamel(c, 1, 260, 90 - (t * 12) % 14, 1, t, { ...NONE, water: true }, { dir: 0, step: t * 6 }); board(c, 'If you are thirsty, turn left.', 262, 176, 250); },
];
/** The end of a visit: the stars, the points, camels that dance. */
export function finish(c, g, t, h = 560) {
  const r = g.result, y = h > 500 ? 78 : 44; K.veil(c, 560, h, 0.36); const good = r.goal, line = good ? ['Every rider is happy. You write clear signs!', 'The riders did everything on the way. Great signs!', 'You always know when to turn!'][g.level - 1] : 'Good try! Read each line to the end, then come back.';
  levelEnd(c, g.levelRow, { title: good ? 'Well done!' : 'Nearly!', line, mask: levelMask(r), pts: g.pts, k: t / 0.35, t: g.t, x: 70, y, w: 420, h: 250 });
  for (let i = 0; i < 3; i++) { const x = 120 + i * 160, hop = good ? Math.abs(Math.sin(g.t * 5 + i)) * 12 : 0; camel(c, i, x, Math.min(h - 26, y + 410) - hop, h > 500 ? 1.9 : 1.3, g.t + i, { dir: i === 2 ? 3 : i === 1 ? 2 : 1, glasses: good ? 1 : 0.2, rider: i !== 1 }); }
}
/** The ground of the level map: a road through the dunes, tents and the town. */
export function mapGround(c) {
  if (P.scene(c, 'camels_map', 0, 0, 560, 560)) return; K.sky(c, 560, 300, '#6cbfe8', '#bfe4ee', '#fdeecb'); K.sun(c, 470, 96, 24); K.hills(c, 560, 150, 20, '#f6dca4', { seed: 1, deep: 80 }); K.hills(c, 560, 250, 22, '#f1cd8c', { seed: 5, deep: 120 }); c.fillStyle = '#ecc284'; c.fillRect(0, 300, 560, 260); K.hills(c, 560, 350, 16, '#ecc284', { seed: 3, deep: 220 });
  for (const [x, y, k, s] of [[60, 344, 'school', 0.9], [120, 338, 'cinema', 0.9], [440, 338, 'museum', 0.95], [506, 346, 'hotel', 0.9]]) building(c, { kind: k }, x, y, s, 0); for (const [x, y, h] of [[28, 420, 80], [530, 432, 92], [180, 338, 46], [384, 336, 44]]) K.palm(c, x, y, h);
}
export { HOST, INK, post, tag };
