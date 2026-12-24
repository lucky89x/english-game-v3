// (23/12, turn 147) The drive of Night Mail: the wet street from above, the lamps, the van and what comes across the road. The rules are class Drive in core/deep/courier.js.
// The road is one picture 560 x 560 that repeats (assets/ui/boards/scenes/lantern_courier_road.webp, tools/boards/scenes_lantern_courier.py); without it the kit draws it.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/courier.js';

export const ROAD_H = 560, VAN_Y = 430, FIG = 'b_courier', FIG2 = 'b_courier2';
const BRAKE_BOX = { x: 456, y: 486, w: 94, h: 62 };
const soft = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); K.oval(c, x, y, r, r, g, null); };
export { soft as glowAt };
/** A soft round light kept as a picture. */
const LAMP = K.layer(320, 320, (c) => soft(c, 160, 160, 158, '255,196,104', 0.5)), HOT = K.layer(80, 80, (c) => soft(c, 40, 40, 39, '255,240,190', 0.95)), RED = K.layer(60, 60, (c) => soft(c, 30, 30, 29, '255,70,50', 0.7));
export const lamp = (c, x, y, s = 1, a = 1) => { c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; LAMP.draw(c, x - 160 * s, y - 160 * s, s); HOT.draw(c, x - 40 * s * 0.7, y - 40 * s * 0.7, s * 0.7); c.restore(); };
/** The headlights on a lit road: two soft cones that fade away. The middle of the van's nose is at (120, 180). */
const BEAM = K.layer(240, 184, (c) => { for (const k of [-1, 1]) { const x = 120 + k * 15, g = c.createLinearGradient(0, 180, 0, 6); g.addColorStop(0, 'rgba(255,232,168,.34)'); g.addColorStop(0.5, 'rgba(255,228,156,.15)'); g.addColorStop(1, 'rgba(255,226,150,0)'); for (const w of [1, 0.82, 0.64, 0.46]) K.poly(c, [[x - 6 * w, 180], [x + 6 * w, 180], [x + k * 20 + 46 * w, 6], [x + k * 20 - 46 * w, 6]], g, null); } });
const SKY = K.layer(560, 56, (c) => { const g = c.createLinearGradient(0, 0, 0, 56); g.addColorStop(0, 'rgba(12,18,46,.86)'); g.addColorStop(0.6, 'rgba(12,18,46,.6)'); g.addColorStop(1, 'rgba(12,18,46,0)'); K.box(c, 0, 0, 560, 56, 0, g, null); });
/** Where the lamps stand on one piece of road: [x, y]. */
export const LAMPS = [[82, 62], [478, 202], [82, 342], [478, 482]];

// ---------------------------------------------------------------- the road without its picture
const flat = K.layer(560, ROAD_H + 2, (c) => {
  c.fillStyle = '#2f3b5e'; c.fillRect(0, 0, 560, ROAD_H + 2); for (const x of [0, 478]) { c.fillStyle = '#55618a'; c.fillRect(x, 0, 82, ROAD_H + 2); for (let i = 0; i < 14; i++) K.line(c, [[x, i * 40], [x + 82, i * 40]], '#46527a', 2); }
  for (const x of [78, 478]) { c.fillStyle = '#8b97ba'; c.fillRect(x, 0, 6, ROAD_H + 2); } for (const x of [215, 345]) for (let i = 0; i < 8; i++) K.box(c, x - 3.5, i * 70 + 14, 7, 38, 3, '#cfd8ee', null);
  for (let i = 0; i < 26; i++) K.oval(c, 96 + K.chance(i) * 370, K.chance(i + 40) * ROAD_H, 12 + K.chance(i + 9) * 22, 2.4, 'rgba(160,186,240,.13)', null);
  const cols = ['#a8583e', '#6b7ab0', '#b88a4a', '#7a5a92']; for (let i = 0; i < 4; i++) for (const x of [0, 516]) { K.box(c, x, i * 140 + 8, 44, 122, 6, cols[(i + (x ? 2 : 0)) % 4], K.INK, 2.4); K.box(c, x + (x ? 4 : 26), i * 140 + 46, 14, 40, 3, '#ffd98a', K.INK, 2); }
  for (const [x, y] of LAMPS) { K.box(c, x - 4, y - 4, 8, 8, 4, '#2a3050', K.INK, 2); K.line(c, [[x, y], [x + (x < 280 ? -22 : 22), y + 4]], '#2a3050', 5); }
});
/** The shine of the lamps on the wet road, one strip that moves with it. */
const shine = K.layer(560, ROAD_H, (c) => { for (const [x, y] of LAMPS) { const q = x < 280 ? 126 : 434; for (let i = 0; i < 7; i++) K.oval(c, q + (i % 3 - 1) * 9, y - 46 + i * 16, 26 - Math.abs(i - 3) * 5, 3.6, 'rgba(255,206,120,.26)', null); } });

// ---------------------------------------------------------------- what drives, walks and lies on the road (from above and behind)
const pic = (c, name, x, y, s = 1, o = {}, tints = {}) => { if (!P.has(name)) return false; K.at(c, x, y, o, () => P.pic(c, name, 0, 0, s, tints)); return true; };
function car(c, x, y, w, h, col, { back = true } = {}) { K.box(c, x - w, y - h + 5, w * 2, h * 2, 12, 'rgba(6,10,28,.45)', null); K.box(c, x - w, y - h, w * 2, h * 2, 11, col, K.INK, 2.6); K.box(c, x - w + 5, y - h * 0.5, w * 2 - 10, h * 0.42, 5, '#bfe0f4', K.INK, 2); K.box(c, x - w + 5, y + h * 0.36, w * 2 - 10, h * 0.28, 4, '#8fb6d0', K.INK, 2); K.box(c, x - w + 6, y - h * 0.06, w * 2 - 12, h * 0.4, 5, K.lighter(col, 0.2), null); for (const k of [-1, 1]) K.oval(c, x + k * (w - 6), y + (back ? h - 3 : -h + 4), 4, 3, back ? '#ff5a48' : '#fff2b8', K.INK, 1.4); }
const VAN = (c, x, y, turn) => { if (pic(c, 'co_van', x, y, 1, { r: turn })) return; K.at(c, x, y, { r: turn }, () => { car(c, 0, 0, 26, 40, '#d8402e'); K.box(c, -20, -12, 40, 42, 6, '#c03424', K.INK, 2); K.box(c, -12, -2, 24, 17, 3, '#fff6dc', K.INK, 2); K.line(c, [[-12, -2], [0, 7], [12, -2]], K.INK, 1.8); }); };
const CATS = '#f0a850';
function catWalk(c, x, y, s, dir, t, col) { const step = Math.floor(t * 7) % 2; if (pic(c, step ? 'co_cat1' : 'co_cat2', x, y, s, { flip: dir < 0 }, { col })) return; K.at(c, x, y - Math.abs(Math.sin(t * 9)) * 3, {}, () => K.animal(c, 'cat', 0, 22 * s, 62 * s, { t, col, flip: dir < 0 })); }
const cowFlat = (c, x, y, awake, t) => { K.box(c, x - 82, y - 24, 142, 48, 24, '#fbf6ee', K.INK, 2.8); for (const [a, b, w, h] of [[-52, -6, 18, 12], [-8, 8, 20, 10], [26, -10, 14, 9]]) K.oval(c, x + a, y + b, w, h, '#4a4450', null); K.oval(c, x - 40, y + 25, 17, 6, '#efe6da', K.INK, 2.2); K.oval(c, x + 26, y + 25, 17, 6, '#efe6da', K.INK, 2.2); K.bend(c, [x - 82, y - 4], [x - 98, y + 6], [x - 90, y + 20], K.INK, 4); K.at(c, x + 70, y + (awake ? -8 : 6), { r: awake ? Math.sin(t * 5) * 0.06 : 0.12 }, () => { for (const k of [-1, 1]) { K.oval(c, k * 21, -8, 9, 5, '#4a4450', K.INK, 2); K.poly(c, [[k * 9 - 4, -17], [k * 9 + 4, -17], [k * 13, -27]], '#e8d8b0', K.INK, 1.8); } K.oval(c, 0, 0, 18, 20, '#fbf6ee', K.INK, 2.6); K.oval(c, 0, 11, 14, 9, '#f2b4b0', K.INK, 2); for (const k of [-1, 1]) { K.oval(c, k * 5, 11, 2, 2.6, '#8a4a4c', null); if (awake) K.oval(c, k * 7, -5, 3, 4, '#2a1810', null); else K.arc(c, k * 7, -5, 4, 0.2, 2.9, '#2a1810', 2.2); } }); };
const THING = {
  puddle(c, o, x, y, t) { const w = o.hit ? 1.12 : 1; if (!pic(c, 'co_puddle', x, y, 1, { sx: w })) { K.oval(c, x, y, 46 * w, 27, '#1d2a4e', '#16203e', 2.4); K.oval(c, x, y - 2, 41 * w, 22, '#4f74b4', null); K.oval(c, x - 12, y - 8, 14, 4, 'rgba(255,226,150,.65)', null); } for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i * 0.5) % 1; c.globalAlpha = (1 - k) * 0.6; K.oval(c, x + (i ? 15 : -13), y + (i ? 5 : -2), 4 + k * 13, 2 + k * 6, null, '#dcebff', 1.6); c.globalAlpha = 1; } },
  cone(c, o, x, y, t) { const r = o.hit ? 0.5 : 0; if (pic(c, 'co_cone', x, y, 1, { r })) { if (!o.hit && Math.sin(t * 6 + x) > 0) HOT.draw(c, x - 20, y - 52, 0.5); return; } K.at(c, x, y, { r }, () => { K.plank(c, -46, -16, 92, 16, { col: '#f4f0e6', nails: false }); for (let i = 0; i < 4; i++) K.poly(c, [[-42 + i * 24, -15], [-30 + i * 24, -15], [-36 + i * 24, -1], [-46 + i * 24, -1]], '#e8583e', null); for (const k of [-1, 1]) { K.poly(c, [[k * 34 - 11, 16], [k * 34, -26], [k * 34 + 11, 16]], '#f07a2c'); K.box(c, k * 34 - 6, -8, 12, 6, 2, '#fff6e2', null); } }); if (!o.hit && Math.sin(t * 6 + x) > 0) HOT.draw(c, x - 20, y - 46, 0.5); },
  car(c, o, x, y) { const col = { blue: '#3f86c8', green: '#4ea05c', purple: '#8a5cb8' }[o.col] || '#3f86c8'; if (!pic(c, 'co_car', x, y, 1, {}, { col })) car(c, x, y, 25, 38, col); for (const k of [-1, 1]) RED.draw(c, x + k * 17 - 15, y + 20, 0.5); },
  bus(c, o, x, y, t) { if (!pic(c, 'co_bus', x, y)) { car(c, x, y, 32, 66, '#e8b02c'); for (let i = 0; i < 4; i++) K.box(c, x - 22, y - 24 + i * 15, 44, 8, 3, '#d49a1c', null); } for (const k of [-1, 1]) RED.draw(c, x + k * 22 - 15, y + 46, 0.5); },
  bike(c, o, x, y, t) { const r = Math.cos(o.t * o.weave) * 0.3; if (pic(c, 'co_bike', x, y, 1, { r })) return; K.at(c, x, y, { r }, () => { K.oval(c, 0, 16, 3.6, 13, '#26304e'); K.oval(c, 0, -20, 3.6, 13, '#26304e'); K.line(c, [[-13, -14], [13, -14]], K.INK, 4); K.box(c, -10, -12, 20, 28, 9, '#4ea05c'); K.oval(c, 0, -9, 10, 10, '#f2c23a'); K.box(c, -9, 14, 18, 12, 4, '#b8804a'); }); RED.draw(c, x - 12, y + 18, 0.4); },
  pumpkin(c, o, x, y, t) { const r = o.x0 > 280 ? -o.t * 6 : o.t * 6; if (o.hit) { for (let i = 0; i < 5; i++) K.oval(c, x + Math.cos(i * 1.3) * 22, y + Math.sin(i * 1.3) * 12, 9, 6, '#f08a2c', K.INK, 2); return; } K.shadow(c, x, y + 19, 21, 7, 0.4); if (pic(c, 'co_pumpkin', x, y, 1, { r })) return; K.at(c, x, y, { r }, () => { K.oval(c, 0, 0, 22, 20, '#f08a2c'); K.oval(c, 0, 0, 9, 19, null, '#c0601c', 2.4); K.oval(c, 0, 0, 17, 19, null, '#c0601c', 2); K.box(c, -3, -26, 6, 9, 2, '#4a8a3a'); }); },
  frog(c, o, x, y, t, d) { const h = d.hopOf(o); K.shadow(c, x, y + 15, 17 - h * 5, 6, 0.4); K.animal(c, 'frog', x, y + 17 - h * 22, 46 + h * 8, { t, shade: false, mood: o.hit ? 'sad' : 'happy' }); },
  cat(c, o, x, y, t) { K.shadow(c, x, y + 17, 26, 6, 0.4); catWalk(c, x, y, 1, o.dir, o.t, CATS); }, kitten(c, o, x, y, t) { K.shadow(c, x, y + 11, 15, 4, 0.4); catWalk(c, x, y, 0.62, o.dir, o.t + 0.2, ['#f0c890', '#e6e0d8'][Math.abs(Math.round(o.x0 / 40)) % 2]); },
  // (24/12, turn 153) the roads of levels 4 and 5: a cow that sleeps across two lanes; snow heaps, a snowman, a snowball that rolls
  cow(c, o, x, y, t, d) {
    const near = o.at - d.dist < 330, z = Math.sin(t * 2) * 0.012; K.shadow(c, x, y + 24, 92, 15, 0.42); if (!pic(c, near ? 'co2_cow2' : 'co2_cow1', x, y, 1, { sy: 1 + z })) cowFlat(c, x, y, near, t);
    if (!near) for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI); K.label(c, 'z', x + 62 + k * 26 + Math.sin(k * 7) * 5, y - 26 - k * 40, 14 + k * 10, '#e8f0ff', { halo: '#1a2342' }); c.globalAlpha = 1; }
    else { K.box(c, x + 24, y - 82, 82, 30, 13, '#fffbea', K.INK, 2.4); K.poly(c, [[x + 52, y - 53], [x + 64, y - 53], [x + 60, y - 42]], '#fffbea', null); K.label(c, 'Moo!', x + 65, y - 66, 19, K.INK); }
  },
  drift(c, o, x, y) { K.shadow(c, x, y + 16, 38, 9, 0.3); const f = o.hit ? 0.55 : 1; if (pic(c, 'co2_drift', x, y, 1, { sy: f })) return; K.at(c, x, y + 16, { sy: f }, () => { K.puffs(c, [[-24, -8, 14], [22, -8, 14], [0, -14, 20], [-10, -4, 14], [12, -4, 14]], '#dfeafc', '#7f9ccc', 2.2); K.puffs(c, [[-8, -20, 9], [8, -17, 8], [-22, -12, 7]], '#ffffff', null); }); },
  snowman(c, o, x, y, t) { K.shadow(c, x, y + 20, 26, 8, 0.35); if (!pic(c, 'co2_snowman', x, y, 1, { r: o.hit ? 0.35 : Math.sin(t * 2) * 0.03 })) K.item(c, 'snowman', x, y - 8, 70); },
  ball(c, o, x, y, t) { if (o.hit) { for (let i = 0; i < 6; i++) K.oval(c, x + Math.cos(i * 1.05) * 24, y + Math.sin(i * 1.05) * 13, 9, 7, '#f4f9ff', '#8fa9d4', 1.8); return; } K.shadow(c, x, y + 21, 24, 7, 0.35); const r = o.dir * o.t * 7; if (pic(c, 'co2_ball', x, y, 1, { r })) return; K.at(c, x, y, { r }, () => { K.oval(c, 0, 0, 23, 23, '#eef5ff', '#7f9ccc', 2.6); K.arc(c, 0, 0, 14, 0.4, 2, '#b4c9ea', 2.4); K.arc(c, 0, 0, 8, 3, 5, '#b4c9ea', 2.4); K.oval(c, -7, -9, 6, 4, '#ffffff', null); }); },
  sheep(c, o, x, y, t) { K.animal(c, 'sheep', x, y + 22, 66, { t, walk: o.hit ? 0 : 1, flip: o.dir < 0 }); },
};
const STAMP = K.layer(44, 44, (c) => { K.oval(c, 22, 22, 20, 20, 'rgba(255,236,150,.4)', null); K.at(c, 22, 22, { r: -0.12 }, () => { K.box(c, -12, -14, 24, 28, 3, '#fffbea', K.INK, 2.2); K.box(c, -8.5, -10.5, 17, 21, 2, '#e8583e', null); K.star(c, 0, 0, 7.5, K.C.yellow, null); }); });

// ---------------------------------------------------------------- the light cone of the dark street
/** Dots of the canvas for one unit of the picture: things that must fit without a seam are put on whole dots. */
const dense = (c) => c.kitScale || (c.canvas && c.canvas.width ? c.canvas.width / 560 : 1);
const NW = 384, NH = 592, SHADE = 'rgba(6,9,26,.74)';
/** The dark with the light of the two headlights cut out of it; the van's nose is at (192, 366). Around it the dark is the same everywhere, so plain boxes do. */
const NIGHT = K.layer(NW, NH, (d) => {
  d.fillStyle = SHADE; d.fillRect(0, 0, NW + 1, NH + 1); d.globalCompositeOperation = 'destination-out'; const X = 192, Y = 402;
  for (const k of [-1, 1]) { const g = d.createLinearGradient(0, Y - 40, 0, Y - 398); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.7, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.moveTo(X + k * 14 - 9, Y - 36); d.lineTo(X + k * 14 + 9, Y - 36); d.lineTo(X + k * 46 + 118, Y - 398); d.lineTo(X + k * 46 - 118, Y - 398); d.fill(); }
  const g = d.createRadialGradient(X, Y, 10, X, Y, 188); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.5, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(X, Y, 188, 0, 7); d.fill(); d.globalCompositeOperation = 'source-over';
});
const darkness = (c, x, y) => {
  if (typeof document === 'undefined') { K.veil(c, 560, 560, 0.3); return; }
  const k = dense(c), snap = (v) => Math.round(v * k) / k, x0 = snap(x - 192), y0 = snap(y - 402), x1 = x0 + Math.ceil(NW * k) / k, y1 = y0 + Math.ceil(NH * k) / k;
  c.fillStyle = SHADE; if (x0 > -9) c.fillRect(-9, -2, x0 + 9, 564); if (x1 < 569) c.fillRect(x1, -2, 569 - x1, 564); if (y0 > -2) c.fillRect(x0, -2, x1 - x0, y0 + 2); if (y1 < 562) c.fillRect(x0, y1, x1 - x0, 562 - y1); NIGHT.draw(c, x0, y0);
};
let realRoad = false;
/** One piece of road, kept as a picture of exactly the right size: the picture made in Blender, or the drawn one. */
const ROAD = K.layer(560, ROAD_H, (c) => { realRoad = P.scene(c, 'lantern_courier_road', 0, 0, 560, ROAD_H); if (!realRoad) flat.draw(c, 0, 0); });

let realSnow = false;
/** The same road under snow (level 5). */
const SNOWROAD = K.layer(560, ROAD_H, (c) => { realSnow = P.scene(c, 'lantern_courier_snow', 0, 0, 560, ROAD_H); if (realSnow) return; flat.draw(c, 0, 0); K.box(c, 0, 0, 560, ROAD_H, 0, 'rgba(226,238,255,.26)', null); for (const x of [0, 480]) for (let i = 0; i < 9; i++) K.puffs(c, [[x + 14 + (i * 37) % 52, i * 63 + 24, 22], [x + 40 + (i * 23) % 26, i * 63 + 34, 16]], '#eaf3ff', null); for (let i = 0; i < 16; i++) K.oval(c, 100 + K.chance(i + 70) * 360, K.chance(i + 90) * ROAD_H, 26 + K.chance(i) * 26, 9, 'rgba(240,247,255,.4)', null); });

/** Draws the drive. g: the game of ui/deep/courier.js, fx: the particles of the board. */
export function drawDrive(c, g, t, fx) {
  const d = g.drive; if (!d) return; const jolt = d.hurt > 0 ? Math.round(Math.sin(t * 60) * 5 * d.hurt) : 0, off = ((d.dist % ROAD_H) + ROAD_H) % ROAD_H, dark = !!g.street.dark; c.save(); c.translate(jolt, 0);
  const dots = dense(c); const snow = d.road.kind === 'snow', way = snow ? SNOWROAD : ROAD; for (const k of [-1, 0]) way.draw(c, 0, Math.round((off + k * ROAD_H) * dots) / dots); const real = snow ? realSnow : realRoad;
  if (!dark && !real && !snow) { c.globalAlpha = 0.8 + Math.sin(t * 3) * 0.12; for (const k of [-1, 0]) shine.draw(c, 0, off + k * ROAD_H); c.globalAlpha = 1; }
  // the end of the street: the house that waits, a lit piece of road and a flag
  const gate = VAN_Y - (d.road.len - d.dist); if (gate > -90) { K.box(c, 84, gate - 12, 392, 24, 4, 'rgba(255,226,140,.34)', null); for (let i = 0; i < 14; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2) K.box(c, 84 + i * 28, gate - 10 + k * 10, 28, 10, 0, 'rgba(255,250,226,.75)', null); }
  const seen = d.road.things.map((o) => [o, VAN_Y - (o.at - d.dist)]).filter(([, y]) => y > -90 && y < 660).sort((a, b) => a[1] - b[1]);
  for (const s of d.road.stamps) { const y = VAN_Y - (s.at - d.dist); if (!s.got && y > -30 && y < 600) STAMP.draw(c, S.LANES[s.lane] - 22, y - 22 + Math.sin(t * 5 + s.at) * 2.5); }
  const turn = K.clamp((S.LANES[d.lane] - d.x) / 90, -1, 1) * 0.26, van = () => { K.shadow(c, d.x + 3, VAN_Y + 34, 34, 12, 0.35); VAN(c, d.x, VAN_Y + (d.brake > 0 ? Math.sin(t * 40) * 0.8 : 0), turn); if (d.brake > 0) for (const k of [-1, 1]) RED.draw(c, d.x + k * 20 - 24, VAN_Y + 14, 0.8); };
  let done = false; for (const [o, y] of seen) { if (!done && y > VAN_Y && !(o.kind === 'puddle')) { van(); done = true; } const x = d.xOf(o); if (x > -60 && x < 620) THING[o.kind](c, o, x, y, t, d); } if (!done) van();
  if (dark) darkness(c, d.x, VAN_Y); else {
    c.save(); c.globalCompositeOperation = 'lighter'; BEAM.draw(c, d.x - 120, VAN_Y - 218); c.restore();
    for (const k of [-1, 0]) for (const [x, y] of LAMPS) { const q = y + off + k * ROAD_H; if (real) { if (q > -40 && q < 600) { c.globalCompositeOperation = 'lighter'; HOT.draw(c, x - 34, q - 34, 0.85); c.globalCompositeOperation = 'source-over'; } } else if (q > -170 && q < 730) lamp(c, x, q, 1, 0.7); }
  }
  if (snow) K.snowfall(c, 560, 560, t * 2.2, 60, 'rgba(255,255,255,.92)'); else K.rain(c, 560, 560, t, 46, 'rgba(190,212,250,.42)'); fx.draw(c); c.restore(); SKY.draw(c, 0, 0);
  // the way that is left, the dry letter, the brake
  const k = K.clamp(d.dist / d.road.len); K.box(c, 150, 12, 260, 14, 7, 'rgba(14,20,46,.75)', '#ffe9b8', 2); K.box(c, 153, 15, Math.max(8, 254 * k), 8, 4, '#ffc64a', null); K.item(c, 'house', 424, 17, 32); K.at(c, 150 + 260 * k, 19, {}, () => { K.box(c, -10, -7, 20, 14, 3, '#fffbea', K.INK, 2); K.line(c, [[-10, -6], [0, 2], [10, -6]], K.INK, 1.8); });
  const wet = d.bumps > 0; K.box(c, 10, 8, 104, 34, 10, wet ? '#cfe2f6' : '#fff6dc', K.INK, 2.2); K.at(c, 32, 25, { r: wet ? 0.12 : 0 }, () => { K.box(c, -14, -9, 28, 18, 3, wet ? '#9fc4e6' : '#ffffff', K.INK, 2); K.line(c, [[-14, -8], [0, 3], [14, -8]], K.INK, 1.8); }); K.label(c, wet ? 'ướt rồi' : 'khô ráo', 81, 26, 14, wet ? '#28568a' : '#7a5a1c', { max: 58 });
  K.button(c, BRAKE_BOX, 'Phanh', { key: 'Space', tone: 'orange', px: 19, state: g.press === 'brake' || d.brake > 0 ? 'pressed' : 'normal' });
  if (g.t < 1.5) K.at(c, 280, 250, { a: K.clamp((1.5 - g.t) * 2.4) }, () => { K.keycap(c, '←', -62, 0, 20); K.keycap(c, '→', 62, 0, 20); K.label(c, 'đổi làn', 0, 1, 19, '#fffbea', { halo: '#1a2342' }); });
}
export { BRAKE_BOX, STAMP, VAN };
