// (24/12, turn 151) The small night pictures of Firefly Path: the pond, the log, the rock, the tree, and the animals with all that they do, wear and hold. Where things stand
// is in GEO of core/deep/fireflies.js; the backgrounds of Blender (tools/boards/scenes_lantern_fireflies.py) are made to the same numbers. Every deed is seen at once:
// a book, a rod, notes, zzz, a jump. Without the pictures the kit draws all of it.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { GEO, KIND, sizeOf, roomFor } from '../../core/deep/fireflies.js';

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
/** Up in the tree (high) there is little room above: nobody is taller there than fits, with the hat and the jump, so that no head is cut off. */
export function figure(c, f, t, { geo = 'wide', dim = false, glad = 0, part = '' } = {}) {
  const G = GEO[geo], k = sizeOf(f), room = roomFor(f), high = room < 1e9, s = Math.min(G.size * k * (f.size === 'big' ? 1.03 : 1), room), b = BODY[f.kind], sleep = f.doing === 'sleeping', T = t + (f.id === undefined ? 0 : String(f.id).length * 3 + f.x * 0.05), water = f.pl === 'pond', fly = f.pl === 'sky' || (f.pl === 'free' && f.fly), hop = f.doing === 'jumping' ? Math.abs(Math.sin(T * 3.6)) * (high ? 0.12 : 0.3) : glad * 0.2, col = colourOf(f.kind, f.col);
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

// ---------------------------------------------------------------- levels 4 and 5: the lanterns with numbers, the jewels, the Queen
/** A paper lantern that hangs from a rope, h high, its middle at (x, y), with a number on its belly. on: it is lit (mine: by the child, else by Twinkle, then blue); want: it is asked for now; hit: the sentence has just this length. */
export function lamp(c, x, y, h, n, { t = 0, on = false, mine = true, want = false, hit = false, sway = 1, off = false } = {}) {
  const k = h / 100, r = Math.sin(t * 1.7 + n) * 0.05 * sway; if (on) spot(c, x, y, h * 0.62, 0.62, mine ? '255,214,110' : '150,206,255'); else if (want || hit) spot(c, x, y, h * 0.58, 0.3 + Math.sin(t * 5) * 0.12);
  K.at(c, x, y - 44 * k, { s: k, r, a: off ? 0.55 : 1 }, () => {
    const pic = on ? 'ff_lamp_on' : 'ff_lamp', drew = P.has(pic) && P.pic(c, pic, 0, 45, 1, on ? { lit: mine ? '#ffc24a' : '#9fd0ff' } : {});
    if (!drew) { const g = on ? (mine ? '#ffc24a' : '#9fd0ff') : '#4a5a86'; K.line(c, [[0, -8], [0, 8]], '#c79a4a', 3); K.box(c, -13, 6, 26, 8, 3, '#8a5a2c', K.INK, 2.4); K.oval(c, 0, 45, 26, 33, g, K.INK, 2.6); for (const q of [-14, 0, 14]) K.bend(c, [q * 0.6, 13], [q * 1.5, 45], [q * 0.6, 77], 'rgba(20,20,50,.25)', 1.8); K.box(c, -11, 76, 22, 7, 3, '#8a5a2c', K.INK, 2.4); K.line(c, [[0, 83], [0, 94]], '#e0503a', 4); }
    if (!on && (want || hit)) K.oval(c, 0, 45, 30, 37, null, hit ? '#8dffb0' : '#ffd86a', hit ? 5 : 3.6); K.oval(c, 0, 45, 17, 17, on ? '#fffbe8' : '#e4e8f6', on ? '#b8701a' : '#56648e', 2.6); K.label(c, String(n), 0, 46.5, String(n).length > 1 ? 24 : 27, on ? '#7a3a08' : '#26345c');
  });
}
const GEMS = ['#ff6a8a', '#ffc23a', '#5ad08a', '#5ab4ff', '#b98aff', '#ff9a4a'], gemCol = (w) => GEMS[[...w].reduce((a, q) => a * 7 + q.charCodeAt(0), 5) % GEMS.length];
const placeIcon = { pond: (c) => { K.oval(c, 0, 6, 34, 15, '#3a94cc', '#154a70', 5); K.oval(c, 8, 4, 12, 4, '#a6e0f6', null); }, log: (c) => { K.box(c, -34, -10, 66, 24, 11, '#a8703c', '#4a2a14', 5); K.oval(c, 27, 2, 8, 12, '#ecc890', '#4a2a14', 4); }, rock: (c) => { K.shape(c, () => { c.moveTo(-32, 20); c.quadraticCurveTo(-30, -18, -4, -20); c.quadraticCurveTo(30, -18, 32, 20); }, '#a4abc6', '#3a3f5c', 5); }, tree: (c) => { K.box(c, -6, 4, 12, 28, 3, '#8a5a30', '#3e2814', 4); K.oval(c, 0, -10, 28, 23, '#46a45c', '#1d5230', 5); } };
/** A jewel with the thing in it: s wide. mine false: named by the Queen herself (pale). frame: the stone round it. */
function paintGem(c, x, y, s, w, mine, frame) {
  const nn = w.endsWith('s') && KIND[w.slice(0, -1)] ? w.slice(0, -1) : w, col = mine ? gemCol(nn) : '#7f8aa4', k = s / 100; K.at(c, x, y, { s: k }, () => {
    if (frame) { K.poly(c, [[-30, -46], [30, -46], [50, -16], [40, 34], [0, 50], [-40, 34], [-50, -16]], col, '#ffffff', 6); K.poly(c, [[-22, -36], [22, -36], [36, -14], [28, 25], [0, 37], [-28, 25], [-36, -14]], K.lighter(col, 0.55), null); } else { K.oval(c, 0, 0, 50, 50, K.lighter(col, 0.3), '#ffffff', 7); }
    K.at(c, 0, 1, { s: 0.62 }, () => { if (placeIcon[nn]) placeIcon[nn](c); else if (KIND[nn]) { if (nn === 'duck') duck(c, '#ffd23a', {}); else K.animal(c, nn, 0, 45, 96, { t: 0, col: colourOf(nn, KIND[nn].cols[0]), shade: false }); } else if (nn === 'hat') K.at(c, 0, 12, { s: 1.7 }, () => hat(c, 0, 0, 40, '#f0402e')); else if (nn === 'scarf') K.at(c, 0, -6, { s: 1.7 }, () => scarf(c, 0, 0, 40, '#3f8df0')); else if (nn === 'book') book(c, 0, 12, 1.8); else if (nn === 'balloon') { K.oval(c, 0, -10, 28, 33, '#ff5a7a', '#8a1a3a', 4); K.line(c, [[0, 24], [0, 48]], '#5a3a2a', 4); } else K.item(c, nn, 0, 0, 92, { lit: true, t: 0 }); });
  });
}
/** A jewel stands still, so its picture is kept: up to 24 of them hang beside the Queen in every frame. */
const KEPT = new Map(); export function gem(c, x, y, s, w, mine = true, frame = false) {
  const id = `${w}|${s}|${!!mine}|${frame}`, h = s * 0.6; let l = KEPT.get(id); if (!l) { if (KEPT.size > 200) KEPT.clear(); l = K.layer(h * 2, h * 2, (d) => paintGem(d, h, h, s, w, mine, frame), 1.6); KEPT.set(id, l); } l.draw(c, x - h, y - h);
}
/** The crown: gems small stones in it. */
export function crown(c, x, y, w, gems = 0) {
  K.at(c, x, y, { s: w / 100 }, () => { if (P.has('ff_crown')) P.pic(c, 'ff_crown', 0, 0); else { K.poly(c, [[-46, 6], [-52, -34], [-28, -14], [-18, -46], [0, -18], [18, -46], [28, -14], [52, -34], [46, 6]], '#ffd23a', '#8a5a10', 4); K.box(c, -47, -2, 94, 15, 6, '#ffb52a', '#8a5a10', 4); } for (let i = 0; i < 7; i++) { const on = gems > i * 2; K.oval(c, (i - 3) * 13, 5.5 - Math.abs(i - 3) * 0.7, 4.6, 4.6, on ? GEMS[i % 6] : '#a8741c', on ? '#fff' : null, 1.4); } });
}
/** The Firefly Queen: her feet at (x, y), h high. */
export function queen(c, x, y, h, { t = 0, mood = 'happy', gems = 0 } = {}) {
  const k = h / 160, f = Math.sin(t * 9) * 0.16, bob = Math.sin(t * 2) * 2; K.at(c, x, y + bob * k, { s: k }, () => {
    spot(c, 0, -78, 92, 0.42 + Math.sin(t * 2.6) * 0.06);
    for (const q of [-1, 1]) K.at(c, q * 9, -84, { r: q * f }, () => { c.scale(q, 1); if (P.has('ff_wing')) { c.globalAlpha *= 0.8; c.scale(1.12, 1.12); P.pic(c, 'ff_wing', 0, 0); return; } for (const [w, up, a] of [[58, -46, 0.62], [44, 26, 0.5]]) K.shape(c, () => { c.moveTo(0, 0); c.quadraticCurveTo(w * 0.5, up * 1.5, w, up * 0.9); c.quadraticCurveTo(w * 1.02, up * 0.1, 0, 4); }, `rgba(214,244,255,${a})`, '#8fc4e0', 2); });
    if (P.has('ff_queen')) { P.pic(c, mood === 'glad' ? 'ff_queen_glad' : 'ff_queen', 0, 0); crown(c, 0, -129, 44, gems); return; }
    K.shape(c, () => { c.moveTo(-14, -74); c.quadraticCurveTo(-40, -20, -38, -4); c.quadraticCurveTo(0, 8, 38, -4); c.quadraticCurveTo(40, -20, 14, -74); }, '#ffcf4a', '#8a5a14', 3); for (const [q, z] of [[-20, -8], [0, -5], [20, -8]]) K.oval(c, q, z, 13, 8, '#fff0b0', '#c88a1e', 2); K.shape(c, () => { c.moveTo(-14, -76); c.quadraticCurveTo(0, -84, 14, -76); c.lineTo(11, -52); c.quadraticCurveTo(0, -46, -11, -52); }, '#8a5ad0', '#4a2a80', 2.6); K.limb(c, [[-12, -70], [-28, -52]], 7, '#ffd9b8'); K.limb(c, [[12, -70], [30, -66]], 7, '#ffd9b8'); K.line(c, [[30, -40], [34, -96]], '#c79a4a', 4); K.star(c, 34, -100, 10, '#ffe76a', '#a86a10', 2);
    K.oval(c, 0, -104, 27, 27, '#ff9a4e', '#8a4614', 2.6); K.oval(c, 0, -100, 22, 21, '#ffe0c2', null); for (const q of [-1, 1]) { K.oval(c, q * 8.5, -100, 3.6, 4.6, '#3a2010', null); K.oval(c, q * 8.5 + 1.2, -102, 1.3, 1.6, '#fff', null); K.oval(c, q * 14, -92, 4, 2.4, 'rgba(255,120,120,.5)', null); } K.arc(c, 0, -94, mood === 'glad' ? 6 : 4.6, 0.25, 2.9, '#8a3a20', 2.4); crown(c, 0, -126, 46, gems);
  });
}
/** Her face in a round frame. */
export const queenFace = (c, x, y, r, t) => { K.oval(c, x, y, r, r, '#6a4ab0', '#ffd23a', 3); K.inside(c, () => c.arc(x, y, r - 1.5, 0, 7), () => queen(c, x, y + r * 2.75, r * 4.1, { t: 0, gems: 5 })); K.oval(c, x, y, r, r, null, '#ffd23a', 3); };
