// (24/12, turn 151) The small night pictures of Firefly Path: the pond, the log, the rock, the tree, and the animals with all that they do, wear and hold. Where things stand
// is in GEO of core/deep/fireflies.js; the backgrounds of Blender (tools/boards/scenes_lantern_fireflies.py) are made to the same numbers. Every deed is seen at once:
// a book, a rod, notes, zzz, a jump. Without the pictures the kit draws all of it.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { GEO, KIND, sizeOf } from '../../core/deep/fireflies.js';

export const FIG = 'b_fireflies';
const COL = { red: '#f0402e', blue: '#3f8df0', yellow: '#ffd23a', green: '#3fae4c', white: '#fdf6e8', black: '#4a4656', brown: '#a8703c', orange: '#f59a3a', purple: '#9a68d8' };
const SKIN = { frog: { green: '#6cbc4a' }, owl: { brown: '#a87846' }, dog: { brown: '#c98246', white: '#f4ead8' }, rabbit: { white: '#fbefe0', brown: '#b98456' }, dragon: { green: '#58b89a', purple: '#a98ae0' }, bird: { blue: '#4f9cee', red: '#ee5a48', yellow: '#ffcf3a' } };
export const colourOf = (kind, col) => (SKIN[kind] && SKIN[kind][col]) || COL[col] || '#c9a06a';
// ---------------------------------------------------------------- the grounds
/** Pond, log, rock and tree at the places of GEO, drawn by the kit. */
const plainPlace = (geo) => K.layer(GEO[geo].w, GEO[geo].h, (c) => {
  const G = GEO[geo], w = G.w, h = G.h, b = G.box, half = geo === 'half'; K.sky(c, w, h, '#14284e', '#1f4a6a', '#2f6a72'); K.moon(c, half ? 100 : 300, 26, 13); K.hills(c, w, 84, 16, '#1c4a58', { seed: 2 }); K.hills(c, w, 100, 10, '#235a5c', { seed: 5 });
  c.fillStyle = '#2f7058'; c.fillRect(0, 104, w, h - 104); for (let i = 0; i < w / 9; i++) K.grass(c, K.chance(i) * w, 112 + K.chance(i + 40) * (h - 116), 0.8, '#3f8a64');
  const px = (b.pond[0] + b.pond[1]) / 2, pr = (b.pond[1] - b.pond[0]) / 2 + 6; K.oval(c, px, 156, pr, 30, '#2a5f58', null); K.oval(c, px, 157, pr - 5, 26, '#2f7fb0', '#1a4a6c', 2.4); K.oval(c, px, 162, pr - 16, 18, '#3f97c6', null); for (const [x, y] of [[-0.55, 150], [0.4, 172]]) K.oval(c, px + pr * x, y, 11, 4, '#5cb06a', '#23614a', 1.6);
  const lx = b.log[0] + 8, lw = b.log[1] - b.log[0] - 16; K.box(c, lx, 120, lw, 24, 11, '#9a6236', K.INK, 2.4); K.box(c, lx + 4, 122, lw - 16, 6, 3, '#c08850', null); K.oval(c, lx + lw - 5, 132, 8, 12, '#e6bd84', K.INK, 2.2); K.oval(c, lx + lw - 5, 132, 3.6, 6, null, '#b07a44', 1.8);
  if (!half) { const x = (b.rock[0] + b.rock[1]) / 2; K.shape(c, () => { c.moveTo(x - 36, 150); c.quadraticCurveTo(x - 36, 112, x - 6, 112); c.quadraticCurveTo(x + 34, 110, x + 36, 150); }, '#8d95b4'); K.oval(c, x - 6, 122, 20, 6, '#b2b9d4', null); }
  const tx = half ? 262 : 514; K.limb(c, [[tx, 158], [tx + 2, 60]], half ? 20 : 26, '#7a4a2c'); K.limb(c, [[tx, 86], [half ? 206 : 446, 78]], 9, '#7a4a2c'); K.puffs(c, half ? [[250, 20, 34], [220, 10, 26], [270, 40, 24]] : [[500, 14, 40], [456, 8, 30], [540, 26, 34]], '#2f8258');
});
const LAYERS = {};
export function place(c, geo) { const n = geo === 'half' ? 'lantern_fireflies_half' : 'lantern_fireflies_wide', G = GEO[geo]; if (P.scene(c, n, 0, 0, G.w, G.h)) return; (LAYERS[geo] = LAYERS[geo] || plainPlace(geo)).draw(c); }
// ---------------------------------------------------------------- what they wear and hold
/** Where the head of each animal ends, how wide a hat is there, where the neck is and where a paw is (units of the box of 100, feet on y = 45). */
const BODY = {
  frog: { hat: [0, -38, 34], neck: [0, 11, 46], paw: [31, 14], eat: [2, 24] }, owl: { hat: [0, -29, 44], neck: [0, 9, 44], paw: [30, 14], eat: [0, 24] }, duck: { hat: [15, -33, 32], neck: [13, 1, 26], paw: [36, 14], eat: [38, 6] },
  rabbit: { hat: [0, -24, 34], neck: [0, 12, 34], paw: [23, 16], eat: [0, 22] }, cat: { hat: [0, -29, 38], neck: [0, 11, 38], paw: [24, 16], eat: [0, 24] }, dog: { hat: [27, -32, 34], neck: [20, 6, 30], paw: [32, 18], eat: [44, 20] },
  dragon: { hat: [0, -43, 36], neck: [0, 2, 34], paw: [27, 14], eat: [0, 20] }, sheep: { hat: [30, -21, 26], neck: [27, 12, 22], paw: [38, 20], eat: [46, 24] }, bird: { hat: [28, -27, 30], neck: [22, 3, 26], paw: [34, 16], eat: [44, 6] },
};
function hat(c, x, y, w, col) { K.at(c, x, y, { r: -0.1, s: w / 40 }, () => { if (P.has('ff_hat')) { P.pic(c, 'ff_hat', 0, 0, 1, { col }); return; } K.oval(c, 0, 0, 23, 6, col); K.shape(c, () => { c.moveTo(-14, 0); c.quadraticCurveTo(-13, -21, 0, -21); c.quadraticCurveTo(13, -21, 14, 0); }, col); K.box(c, -14, -7, 28, 6, 2, K.darker(col, 0.32), null); }); }
function scarf(c, x, y, w, col) { K.at(c, x, y, { s: w / 40 }, () => { if (P.has('ff_scarf')) { P.pic(c, 'ff_scarf', 0, 0, 1, { col }); return; } K.box(c, 6, 2, 11, 22, 4, K.darker(col, 0.12)); K.box(c, -21, -5, 42, 11, 5.5, col); K.line(c, [[-9, -4], [-9, 5]], '#fff6e0', 2.6); K.line(c, [[4, -4], [4, 5]], '#fff6e0', 2.6); }); }
const book = (c, x, y, s) => K.at(c, x, y, { s }, () => { if (P.has('ff_book')) { P.pic(c, 'ff_book'); return; } K.poly(c, [[0, 7], [-22, 1], [-22, -17], [0, -11], [22, -17], [22, 1]], '#c8402e'); K.poly(c, [[0, 3], [-18, -2], [-18, -17], [0, -12]], '#fffdf2', K.INK, 1.8); K.poly(c, [[0, 3], [18, -2], [18, -17], [0, -12]], '#fff3d6', K.INK, 1.8); for (const k of [-1, 1]) for (const q of [-12, -8]) K.line(c, [[k * 4, q], [k * 14, q - 3]], '#a08a70', 1.6); });
function rod(c, x, y, s, t, flip) { K.at(c, x, y, { s, flip }, () => { K.line(c, [[0, 6], [40, -40]], '#7a4a24', 5); K.line(c, [[0, 6], [40, -40]], '#d8a058', 2.6); const q = Math.sin(t * 2) * 2; K.line(c, [[40, -40], [46, 24 + q]], '#eef6ff', 1.5); K.oval(c, 46, 26 + q, 4, 4, '#f0402e', '#fff', 1.4); }); }
const note = (c, x, y, s, a) => K.at(c, x, y, { s, a }, () => { K.line(c, [[4, 0], [4, -15], [12, -12]], '#1c2a4a', 5.4); K.oval(c, 0, 0, 5.4, 4.2, '#1c2a4a', null); K.line(c, [[4, 0], [4, -15], [12, -12]], '#ffe27a', 2.8); K.oval(c, 0, 0, 4, 3, '#ffe27a', null); });
function duck(c, col, o) {
  if (P.has('ff_duck')) { const b = Math.sin((o.t || 0) * 2.4) * 0.8, p = { col, dark: K.darker(col, 0.18) }; K.at(c, 0, 45, { sy: 1 - b * 0.008 }, () => P.pic(c, 'ff_duck', 0, 0, 1, p)); const e = K.at; if (o.mood === 'sleep') K.arc(c, 20, -14, 5, 0.3, 2.84, '#33180f', 2.4); else if (P.has('an_eye')) e(c, 20, -14, {}, () => P.pic(c, 'an_eye', 0, 0, 0.27)); return; }
  const d = K.darker(col, 0.16), shut = o.mood === 'sleep'; K.shape(c, () => { c.moveTo(-42, 4); c.quadraticCurveTo(-30, 18, -6, 10); c.quadraticCurveTo(30, 6, 30, 26); c.quadraticCurveTo(26, 44, -4, 44); c.quadraticCurveTo(-42, 42, -42, 4); }, col); K.oval(c, 14, -14, 18, 17, col); K.shape(c, () => { c.moveTo(28, -16); c.quadraticCurveTo(48, -14, 46, -8); c.quadraticCurveTo(38, -2, 28, -6); }, '#ff9a2e'); K.shape(c, () => { c.moveTo(-22, 16); c.quadraticCurveTo(-4, 12, 12, 20); c.quadraticCurveTo(2, 36, -18, 30); }, d, K.INK, 2); if (shut) K.arc(c, 19, -18, 4.4, 0.3, 2.84, K.INK, 2.4); else { K.oval(c, 19, -17, 3.6, 4.4, '#2a1810', null); K.oval(c, 20, -19, 1.3, 1.5, '#fff', null); }
}
/** One animal with everything about it. o: t, geo, glow (the wish is about it), hop. */
export function figure(c, f, t, { geo = 'wide', dim = false, glad = 0, part = '' } = {}) {
  const G = GEO[geo], k = sizeOf(f), s = G.size * k * (f.size === 'big' ? 1.03 : f.size === 'small' ? 1 : 1), b = BODY[f.kind], sleep = f.doing === 'sleeping', T = t + (f.id === undefined ? 0 : String(f.id).length * 3 + f.x * 0.05), water = f.pl === 'pond', fly = f.pl === 'sky' || (f.pl === 'free' && f.fly), hop = f.doing === 'jumping' ? Math.abs(Math.sin(T * 3.6)) * 0.3 : glad * 0.2, col = colourOf(f.kind, f.col);
  const mood = sleep ? 'sleep' : f.mood === 'sad' ? 'sad' : f.doing === 'singing' ? 'talk' : 'happy', bob = water ? Math.sin(T * 2) * 1.6 : fly ? Math.sin(T * 3) * 4 : 0, y = f.y + bob - (f.pl === 'behind' ? 5 + Math.max(0, G.size - s) * 0.55 : 0), flip = f.pl === 'log' ? f.x > G.w / 2 : f.pl === 'under' && f.x > G.w * 0.8 || (f.pl === 'branch' && ['bird', 'dog'].includes(f.kind)), cut = f.pl === 'behind' ? 14 : water ? s * 0.13 : 0;
  c.save(); if (cut) { c.beginPath(); c.rect(f.x - s, y - s * 2, s * 2, s * 2 - cut); c.clip(); } if (!water && !fly && f.pl !== 'behind' && part !== 'back') K.shadow(c, f.x, f.y, s * 0.32 * (1 - hop * 0.6), s * 0.06, 0.3);
  K.at(c, f.x, y - s * (0.45 + hop) + cut * 0.35, { s: s / 100, flip, r: fly ? -0.08 : 0 }, () => {
    if (fly) for (const q of [-1, 1]) K.at(c, q * 20, 0, { r: q * (0.5 + Math.sin(T * 11) * 0.55) }, () => K.shape(c, () => { c.moveTo(0, -6); c.quadraticCurveTo(q * 26, -30, q * 44, -14); c.quadraticCurveTo(q * 32, 0, q * 20, 6); c.quadraticCurveTo(q * 8, 12, 0, 8); }, K.darker(col, 0.14)));
    const [px, py] = b.paw;
    // the umbrella stands behind the animal: ears, hat and face stay free
    if (part !== 'front') for (const q of f.hold || []) if (q.thing === 'umbrella') K.at(c, px + 6, py, { r: 0.12 }, () => K.item(c, 'umbrella', 0, -42, 100, { col: COL[q.col] || q.col }));
    if (part === 'back') return;
    if (f.kind === 'duck') duck(c, col, { t: T, mood }); else K.animal(c, f.kind, 0, 45, 100, { t: T, mood, col, shade: false });
    for (const q of f.wear || []) if (q.thing === 'scarf') scarf(c, ...b.neck, COL[q.col] || q.col); for (const q of f.wear || []) if (q.thing === 'hat') hat(c, ...b.hat, COL[q.col] || q.col);
    if (f.doing === 'eating') K.item(c, f.food || 'apple', b.eat[0], b.eat[1] + Math.sin(T * 5) * 1.6, 38); if (f.doing === 'reading') book(c, b.eat[0], b.eat[1] + 5, 1.25);
    for (const q of f.hold || []) { if (q.thing === 'umbrella') continue; if (q.thing === 'balloon') { const w = Math.sin(T * 1.7) * 4; K.bend(c, [px, py], [px + 3, py - 24], [px + 6 + w, py - 46], '#fff6e0', 1.8); K.oval(c, px + 6 + w, py - 64, 16, 19, COL[q.col] || q.col); K.oval(c, px + 1 + w, py - 71, 4, 6, 'rgba(255,255,255,.6)', null); } else { spot(c, px + 3, py + 8, 34, 0.6); K.item(c, 'lantern', px + 3, py + 8, 40, { lit: true, t: T }); } }
  }); c.restore(); if (part === 'back') return;
  const top = y - s * (0.86 + hop) - (f.wear || []).some((q) => q.thing === 'hat') * s * 0.14, side = flip ? -1 : 1;
  if (f.doing === 'fishing') rod(c, f.x + side * -s * 0.3, y - s * 0.22, s / 74, T, side > 0);
  const side_ = flip ? -1 : 1; if (sleep) for (let i = 0; i < 3; i++) { const q = (T * 0.42 + i / 3) % 1; K.at(c, f.x + side_ * s * 0.05 + (i - 1) * 4 + q * 8, top - 1 - q * 14, { a: Math.sin(q * Math.PI) }, () => K.label(c, 'z', 0, 0, 11 + q * 8, '#e8f0ff', { halo: '#1a2a4c' })); }
  if (f.doing === 'singing') for (let i = 0; i < 3; i++) { const q = (T * 0.5 + i / 3) % 1; note(c, f.x + side * (s * 0.42 + q * 12) + Math.sin(q * 6 + i) * 3, Math.max(16, top + 20 - q * 24), 0.85, Math.sin(q * Math.PI)); }
  if (f.doing === 'jumping') for (const q of [-1, 1]) K.bend(c, [f.x + q * s * 0.44, f.y - 2], [f.x + q * s * 0.5, f.y - 8], [f.x + q * s * 0.44, f.y - 14], 'rgba(255,255,255,.75)', 2);
  if (f.mood === 'sad' && !sleep) { const q = (T * 0.7) % 1; K.oval(c, f.x + side * s * 0.13, y - s * 0.52 + q * 14, 2.6, 3.8, `rgba(150,214,255,${1 - q})`, null); }
  if (water) { for (let i = 0; i < 2; i++) { const q = (T * 0.4 + i / 2) % 1; c.save(); c.globalAlpha = (1 - q) * 0.75; K.oval(c, f.x, f.y - cut * 0.55, s * (0.36 + q * 0.2), s * (0.07 + q * 0.05), null, '#d8f2ff', 1.8); c.restore(); } }
}
/** The rock again, in front of whoever is behind it. */
const rockFront = K.layer(80, 50, (c) => { K.shape(c, () => { c.moveTo(4, 48); c.quadraticCurveTo(4, 10, 34, 10); c.quadraticCurveTo(74, 8, 76, 48); }, '#8d95b4'); K.oval(c, 34, 20, 20, 6, '#b2b9d4', null); });
export function picture(c, sc, t, { hot = [], glad = 0 } = {}) {
  place(c, sc.geo); const G = GEO[sc.geo], list = [...sc.figs].sort((a, b) => (a.pl === 'behind') - (b.pl === 'behind') || a.y - b.y), back = list.filter((f) => f.pl === 'behind'), rest_ = list.filter((f) => f.pl !== 'behind'), one = (f) => { if (hot.includes(f.id)) { const s = G.size * sizeOf(f); spot(c, f.x, f.y - s * 0.42, s * 0.75, 0.34 + Math.sin(t * 4) * 0.08); } figure(c, f, t, { geo: sc.geo, glad: hot.includes(f.id) ? glad : 0, part: f.pl === 'behind' ? '' : 'front' }); };
  for (const f of back) one(f); if (back.length && sc.geo === 'wide') { if (!P.scene(c, 'lantern_fireflies_rock', 0, 0, G.w, G.h)) rockFront.draw(c, 358, 102); } 
  // open umbrellas first: nobody's face is behind the umbrella of a neighbour
  for (const f of rest_) if ((f.hold || []).some((q) => q.thing === 'umbrella')) figure(c, f, t, { geo: sc.geo, glad: hot.includes(f.id) ? glad : 0, part: 'back' });
  for (const f of rest_) one(f);
  if (sc.rain) { c.fillStyle = 'rgba(16,28,62,.22)'; c.fillRect(0, 0, G.w, G.h); K.rain(c, G.w, G.h, t, sc.geo === 'wide' ? 44 : 24, 'rgba(206,230,255,.62)'); }
}
/** A soft round light. */
export function spot(c, x, y, r, a = 0.4, rgb = '255,226,140') { const s = c.createRadialGradient(x, y, r * 0.1, x, y, r); s.addColorStop(0, `rgba(${rgb},${a})`); s.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); }
export { COL };
