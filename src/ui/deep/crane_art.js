// (24/12, turn 154) The pictures of levels 2 and 3 of Quayside Crane: the site beside the quay (a house or three boats), the crane, the gull, the cat, the parrot,
// the small map, the pictures of the idea cards and the level map. Furniture, boats and walls are those of ui/crane.js; units there are "world" units.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { thing, row, wall, drawBoat, water } from '../crane.js';
import { THINGS, WALL } from '../../core/crane.js';
import { EDGE, infoOf, QUAY_X } from '../../core/deep/crane.js';

export const RAIL = 102, PIVOT = 122, FLOOR = 330, DECK = 304, SLING = 12, Z = 1.1, OY = 19, TOP = 222;
export const CARD = { x: 6, y: 4, w: 548, h: 114 }, STRIP = { x: 8, y: 462, w: 408, h: 90 }, BTN = { x: 424, y: 462, w: 128, h: 90 };
const { clamp, ease, TAU } = K;
export const sway = (b, t) => Math.sin(t * 1.3 + b.x0 * 0.02) * 1.7;

// ---------------------------------------------------------------- loads
const MORE = {
  sheep: (c, t) => K.animal(c, 'sheep', 0, 0, 44, { t, shade: false }), cheese: (c) => K.item(c, 'cheese', 0, -15, 40), bread: (c) => K.item(c, 'bread', 0, -15, 42),
  melons: (c) => { K.item(c, 'melon', -10, -12, 28); K.item(c, 'melon', 10, -12, 28, { flip: true }); K.box(c, -21, -9, 42, 9, 3, '#d8a058', '#5e3818', 1.6); },
};
export function cargo(c, kind, x, y, t = 0, sx = 1, sy = 1) {
  if (!MORE[kind]) { thing(c, kind, x, y, t, null, sx, sy); return; } c.save(); c.translate(x, y); c.scale(sx, sy); if (P.has('c2_' + kind)) P.pic(c, 'c2_' + kind, 0, 0, 1); else MORE[kind](c, t); c.restore();
}
/** The weight of a load on a paper tag, middle at (x, y). */
export function tag(c, kg, x, y, px = 15) { const w = px * 3.5; K.box(c, x - w / 2, y - px * 0.72, w, px * 1.44, 5, '#fffdf2', '#6a4420', 1.8); K.label(c, `${kg} kg`, x, y + 0.5, px, '#2a1a08'); }

// ---------------------------------------------------------------- the animals of this game
export function catAsleep(c, x, y, t, awake = 0) {
  c.save(); c.translate(x, y - (awake ? Math.abs(Math.sin(awake * 9)) * 16 * (1 - clamp(awake)) : 0)); const b = 1 + Math.sin(t * 2) * 0.02; c.scale(1, b);
  if (awake) thing(c, 'cat', 0, 0, t); else if (!P.pic(c, 'c2_cat', 0, 0, 1)) {
    K.oval(c, 0, -9, 18, 9.5, '#f0a04a', '#8a4a10', 1.6); for (const k of [-2, 4, 10]) K.line(c, [[k, -18], [k + 2, -11]], '#c86f1e', 2); K.poly(c, [[-17, -15], [-16, -23], [-10, -17]], '#f0a04a', '#8a4a10', 1.4); K.poly(c, [[-8, -17], [-4, -23], [-2, -14]], '#f0a04a', '#8a4a10', 1.4); K.oval(c, -10, -10, 8.6, 7.4, '#f0a04a', '#8a4a10', 1.4); K.arc(c, -13, -11, 2, 0.2, 2.9, '#5a2a10', 1.5); K.arc(c, -6.5, -11, 2, 0.2, 2.9, '#5a2a10', 1.5); K.arc(c, 4, -8, 13, 0.3, 1.8, '#c86f1e', 4);
  }
  c.restore(); if (!awake) for (let i = 0; i < 2; i++) { const q = (t * 0.4 + i * 0.5) % 1; c.globalAlpha = 1 - q; K.label(c, 'z', x + 8 + q * 10, y - 24 - q * 16, 11 + q * 5, '#3c3c8c', { halo: '#ffffff' }); c.globalAlpha = 1; }
}
export function gull(c, x, y, t, fly = false, flip = false) {
  K.at(c, x, y, { flip }, () => {
    if (fly) { if (P.has('c2_gull~fly')) { c.save(); c.scale(1, 1 + Math.sin(t * 15) * 0.16); P.pic(c, 'c2_gull~fly', 0, 0, 1); c.restore(); return; } const f = Math.sin(t * 14) * 9; for (const s of [-1, 1]) K.poly(c, [[s * 3, -11], [s * 24, -16 - f], [s * 9, -5]], '#ffffff', '#8a94a0', 1.6); }
    else if (P.pic(c, 'c2_gull', 0, 0, 1)) return;
    if (!fly) for (const s of [-3, 3]) K.line(c, [[s, 0], [s, -5]], '#e8902a', 2);
    K.oval(c, 0, -11, 12, 7.6, '#ffffff', '#7a8490', 1.6); if (!fly) K.poly(c, [[3, -15], [18, -9], [2, -7]], '#a8b4c0', '#7a8490', 1.4); K.oval(c, -9, -20 + Math.sin(t * 3) * 0.7, 6, 5.6, '#ffffff', '#7a8490', 1.6); K.poly(c, [[-14, -21], [-23, -18], [-14, -17]], '#f0a02a', '#a8661a', 1.2); K.oval(c, -10.5, -21, 1.2, 1.4, '#222', null);
  });
}
/** Polly: feet at (x, y), about 60 high at s = 1. */
/** She looks to the right; flip: to the left. */
export function parrot(c, x, y, s = 1, t = 0, talk = false, flip = false) {
  K.at(c, x, y, { s, flip, r: Math.sin(t * (talk ? 9 : 2)) * 0.06 }, () => {
    const open = talk && Math.sin(t * 13) > 0; if (P.pic(c, open ? 'c2_parrot~talk' : 'c2_parrot', 0, 0, 1)) return; c.scale(-1, 1);
    K.poly(c, [[-5, -6], [6, -6], [14, 14], [4, 12]], '#2f7fd0', K.INK, 2); K.oval(c, 0, -22, 14, 19, '#e8402e', K.INK, 2.2); K.shape(c, () => { c.moveTo(3, -34); c.quadraticCurveTo(20, -22, 8, -2); c.quadraticCurveTo(0, -14, 3, -34); }, '#2f9a50', K.INK, 2); K.oval(c, -2, -44, 12.5, 11.5, '#e8402e', K.INK, 2.2); K.oval(c, -6, -44, 6, 7, '#fff6e2', null); K.oval(c, -6.4, -45, 2.1, 2.5, '#22160c', null);
    K.poly(c, [[-13, -48], [-25, -41], [-14, -38]], '#ffc23a', K.INK, 1.8); if (open) K.poly(c, [[-13, -37], [-21, -33], [-12, -33]], '#e89a1a', K.INK, 1.6); for (const k of [-4, 4]) K.line(c, [[k, -4], [k, 1]], '#c87a1a', 3); K.poly(c, [[-4, -54], [2, -64], [6, -53]], '#ffd23a', K.INK, 1.8);
  });
}
/** Polly in a round frame, for the message card. */
export function pollyFace(c, x, y, r, t, talk = true) { K.oval(c, x, y, r, r, '#d9f2c8', '#2a7a3e', 2.6); K.inside(c, () => c.arc(x, y, r - 1.4, 0, TAU), () => parrot(c, x - r * 0.16, y + r * 1.42, r / 26, t, talk)); }
export function radio(c, x, y, s = 1, on = false, t = 0) {
  K.at(c, x, y, { s }, () => { if (!P.pic(c, 'c2_radio', 0, 0, 1)) { K.line(c, [[10, -34], [14, -56]], '#4a4a54', 3); K.box(c, -15, -36, 30, 36, 5, '#ffb52e', K.INK, 2.4); K.box(c, -10, -31, 20, 9, 2, '#cfeef8', K.INK, 1.6); for (let i = 0; i < 3; i++) K.line(c, [[-8, -16 + i * 5], [8, -16 + i * 5]], '#7a4a10', 2.2); }
    if (on) for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i / 3) % 1; c.globalAlpha = 1 - q; K.arc(c, 14, -56, 6 + q * 16, -1.2, 0.5, '#e0402e', 2.6); c.globalAlpha = 1; } });
}

// ---------------------------------------------------------------- the site
const topOf = (s) => FLOOR - THINGS[s.item].seat;
/** Where a load on place p of the site stands. */
export function spotAt(site, p, t = 0) { if (!site.hard) return { x: p.x, y: FLOOR - (p.y || 0) }; const b = site.fleet.boats.find((q) => q.id === p.boat); return { x: p.x, y: DECK - 3 + (b ? sway(b, t) : 0) }; }
export function placeAt(site, i, t = 0) { if (site.hard) return spotAt(site, site.fleet.places[i], t); const s = site.house.slots[i]; return { x: s.x, y: s.own ? topOf(s) : FLOOR }; }
const seen = (g, a, b) => b > g.cam - 20 && a < g.cam + 560 / Z + 20;
function house(c, g, t, all) {
  const h = g.site.house, sq = g.squash; h.rooms.forEach((q, r) => { if (all || seen(g, q.x0, q.x1)) wall(c, h, r, t, false); });
  if (P.has('cr_post')) { row(c, 'cr_floor', h.x0 - 6, h.end + 6, FLOOR, 92, all ? -1e4 : g.cam - 20, all ? 1e4 : g.cam + 560 / Z + 20); for (const x of [h.x0, ...h.rooms.map((q) => q.x1)]) if (all || seen(g, x - 20, x + 20)) P.pic(c, 'cr_post', x + WALL / 2, FLOOR, 1); }
  else { K.box(c, h.x0 - 6, FLOOR, h.end - h.x0 + 12, 9, 1, '#a8703a', null); for (const x of [h.x0, ...h.rooms.map((q) => q.x1)]) K.box(c, x, TOP - 6, WALL, FLOOR - TOP + 6, 1, '#fff3dc', '#a87848', 1.5); }
  for (const s of h.slots) { if (!all && !seen(g, s.x - 50, s.x + 50)) continue; const j = sq && sq.i === s.i ? sq.k : 0, sx = 1 + j * 0.16, sy = 1 - j * 0.2; if (s.item) { K.shadow(c, s.x, FLOOR, THINGS[s.item].w / 2 + 2, 3); cargo(c, s.item, s.x, FLOOR, t + s.i, s.own || !j ? 1 : sx, s.own || !j ? 1 : sy); } if (s.top) cargo(c, s.top, s.x, topOf(s), t + s.i, j ? sx : 1, j ? sy : 1); }
}
function boats(c, g, t, mini, all) {
  const f = g.site.fleet, sq = g.squash; for (const b of f.boats) if (all || seen(g, b.x0, b.x0 + b.len)) drawBoat(c, b, 'sack', t, mini ? { mini: true } : {});
  f.places.forEach((p, i) => { if (!p.load || (!all && !seen(g, p.x - 40, p.x + 40))) return; const at = spotAt(g.site, p, t), j = sq && sq.i === i ? sq.k : 0; cargo(c, p.load, at.x, at.y, t + i, 1 + j * 0.16, 1 - j * 0.2); });
}
/** The quay with its loads. */
function quay(c, g, t, mini, x1) {
  const from = mini ? 0 : g.cam - 20, to = mini ? x1 : Math.min(x1, g.cam + 560 / Z + 20); let laid = !mini; if (laid) { c.save(); c.beginPath(); c.rect(-20, FLOOR - 1, x1 + 20, 90); c.clip(); for (let x = Math.floor(from / 340) * 340; x < to && laid; x += 340) laid = P.scene(c, 'crane_quay', x, FLOOR - 1, 340.5, 90); c.restore(); }
  if (!laid) { c.fillStyle = '#d8b484'; c.fillRect(-20, FLOOR, x1 + 20, 90); c.fillStyle = '#c09a68'; if (!mini) for (let x = 0; x < x1; x += 34) c.fillRect(x, FLOOR, 2, 90); c.fillStyle = '#f0d4a4'; c.fillRect(-20, FLOOR, x1 + 20, 4); }
}
export function loads(c, g, t, mini) {
  for (const q of g.site.quay) {
    if (!mini && !seen(g, q.x - 30, q.x + 30)) continue; if (!mini) { K.oval(c, q.x, FLOOR + 1, 25, 4.4, 'rgba(255,244,214,.75)', '#a87848', 1.4); }
    if (!q.load) continue; const born = clamp((g.age - (q.t0 || 0)) / 0.35), k = mini ? 1 : K.pop(born), z = infoOf(q.load); if (k < 0.02) continue; const near = !mini && g.under && g.under.q === q ? Math.abs(Math.sin(t * 5)) * 3 : 0;
    cargo(c, q.load, q.x, FLOOR - near, t, k, k); if (g.site.hard && !mini && born > 0.6) tag(c, q.kg, q.x, FLOOR + 19); if (near) K.box(c, q.x - z.w / 2 - 6, FLOOR - z.h - 9, z.w + 12, z.h + 14, 9, null, '#ffd23a', 3.6);
  }
}
/** Everything that stands: the quay, the house or the boats, the loads, the cat. */
export function site(c, g, t, mini = false, all = mini) {
  const s = g.site; if (s.hard) { if (mini) { c.fillStyle = '#4aa0c4'; c.fillRect(EDGE, FLOOR - 4, s.width, 90); } boats(c, g, t, mini, all); if (!mini) water(c, EDGE - 6, s.width + 60, 336, 110, t); quay(c, g, t, mini, EDGE); } else { quay(c, g, t, mini, s.width + 20); house(c, g, t, all); if (!mini) water(c, -20, s.width + 20, 356, 90, t); }
  loads(c, g, t, mini); if (g.cat) cat(c, g, t);
}
function cat(c, g, t) { const q = g.cat, to = placeAt(g.site, q.i, t), k = ease(clamp(q.t / 1.1)); if (q.gone) { const a = clamp(q.gone); if (a < 1) K.at(c, to.x + a * 60, to.y - Math.sin(a * 3.1) * 26, { a: 1 - a * 0.9 }, () => catAsleep(c, 0, 0, t, 0.4)); return; } if (k < 1) { c.save(); c.translate(to.x + (1 - k) * 90, to.y - Math.sin(k * 3.1) * 34); thing(c, 'cat', 0, 0, t); c.restore(); } else catAsleep(c, to.x, to.y, t); }

// ---------------------------------------------------------------- the crane
export function crane(c, g, t) {
  const w = g.site.width, a = g.cam - 20, b = g.cam + 560 / Z + 20; if (P.has('cr_beam')) { for (const x of [14, w - 14]) if (x > a - 30 && x < b + 30) P.pic(c, 'cr_leg', x, FLOOR, 1); row(c, 'cr_beam', 0, w, RAIL + 1, 96, a, b); }
  else { for (const x of [14, w - 14]) K.box(c, x - 6, RAIL + 6, 12, FLOOR - RAIL - 6, 1, '#d8602e', '#7a2c10', 1.5); K.box(c, 0, RAIL - 6, w, 14, 2, '#f08038', '#7a2c10', 2); }
}
/** The rope with its hook, and the load on it. L: length of the rope; bare: only the trolley (the replay draws its own rope). */
export function hanging(c, g, t, bare = false) {
  const s = g.s, L = g.ropeNow(), q = g.carry; if (!bare) { c.save(); c.translate(s.x, PIVOT); c.rotate(-s.a); K.line(c, [[0, -6], [0, L - 7]], '#4a3a34', 2.6); if (!P.pic(c, 'cr_hook', 0, L, 1)) { K.oval(c, 0, L - 5, 5, 5, '#e8a02a', '#6a4210', 1.5); K.arc(c, 0, L + 2, 4.4, -1.2, 2.8, '#5a5a64', 3); }
  if (q && !g.fall) { const z = infoOf(q.load), y = L + SLING + z.h, k = L + SLING + (z.h > 40 ? 4 : z.h * 0.55); K.line(c, [[-z.w / 2 + 2, k], [0, L + 3], [z.w / 2 - 2, k]], '#6a4a30', 1.8); cargo(c, q.load, 0, y, t); if (g.site.hard) tag(c, q.kg, 0, y + 13); if (g.gull && g.gull.st === 'sit') gull(c, 0, L + SLING + 2, t); }
  c.restore(); }
  if (!P.pic(c, 'cr_trolley', s.x, RAIL, 1)) { K.box(c, s.x - 24, RAIL + 4, 48, 18, 5, '#ffcf3a', '#7a5210', 2); K.box(c, s.x + 2, RAIL - 2, 24, 26, 6, '#ffcf3a', '#7a5210', 2); K.box(c, s.x + 6, RAIL + 2, 16, 13, 3, '#c8f0ff', '#7a5210', 1.4); } K.stampPortrait(c, 'nam', s.x + 14, RAIL + 9, 6, { t });
}
/** The place under the load: a bracket and a soft shadow. It follows the load and does not know the answer. */
export function marker(c, x, y, w, px) { K.oval(c, px, y, 16, 3.6, 'rgba(40,20,0,.28)', null); for (const [col, lw] of [['#fff', 5], ['#e0702a', 2.6]]) for (const k of [-1, 1]) K.line(c, [[x + k * w / 2, y - 12], [x + k * w / 2, y + 1], [x + k * (w / 2 - 9), y + 1]], col, lw); }
/** The number of a step at a place, with a green frame round the place. */
export function goalMark(c, x, y, n, t) { const p = 1.6 + Math.sin(t * 7) * 0.8; K.box(c, x - 27, y - 50, 54, 54, 10, 'rgba(90,230,120,.18)', '#1e9a3a', 2.4 + p); if (n) K.badge(c, n, x, y - 58, 12, '#1e9a3a'); }

// ---------------------------------------------------------------- the small map at the bottom
export function strip(c, g, t) {
  const S = STRIP, k = S.w / g.site.width, low = FLOOR + 12; K.box(c, S.x - 2, S.y - 2, S.w + 4, S.h + 4, 8, '#6a4a20', null); c.save(); c.beginPath(); c.rect(S.x, S.y, S.w, S.h); c.clip(); c.fillStyle = g.site.hard ? '#cfe8c0' : '#cdeaf0'; c.fillRect(S.x, S.y, S.w, S.h);
  c.translate(S.x, S.y + S.h - low * k); c.scale(k, k); site(c, g, t, true); K.line(c, [[0, RAIL], [g.site.width, RAIL]], '#d8602e', 9); K.box(c, g.s.x - 22, RAIL - 6, 44, 24, 5, '#ffcf3a', '#7a5210', 4); const L = g.ropeNow(), x = g.s.x + Math.sin(g.s.a) * L, y = PIVOT + Math.cos(g.s.a) * L; K.line(c, [[g.s.x, RAIL + 14], [x, y]], '#4a3a34', 5); if (g.carry && !g.fall) cargo(c, g.carry.load, x, y + SLING + infoOf(g.carry.load).h, t); else K.oval(c, x, y, 7, 7, '#e8a02a', '#6a4210', 3); c.restore();
  const vx = S.x + g.cam * k, vw = 560 / Z * k; K.box(c, vx + 1, S.y + 1, vw - 2, S.h - 2, 5, null, 'rgba(224,112,42,.95)', 2.8);
}

// ---------------------------------------------------------------- the sky behind
export function sky(c, g, t) {
  const hard = g.site.hard, base = hard ? 'crane_farm' : 'crane_sea', x0 = -Math.min(200, g.cam * 0.2), eve = g.level === 3 && P.scene(c, base + '_eve', x0, 96, 760, 352);
  if (eve || P.scene(c, base, x0, 96, 760, 352)) { c.fillStyle = eve ? '#7f86cc' : '#6fc2ee'; c.fillRect(0, 0, 560, 97); } else { K.sky(c, 560, 460); K.hills(c, 560, 300, 26, hard ? '#8cc08a' : '#8ab8c0', { seed: 4 }); if (!hard) { c.fillStyle = '#5aa8c8'; c.fillRect(0, 340, 560, 80); } }
  for (let i = 0; i < 4; i++) { const x = ((i * 190 + t * (5 + i) - g.cam * 0.12) % 760 + 760) % 760 - 100; K.cloud(c, x, 170 + (i * 37) % 54, 0.5 + (i % 3) * 0.14); }
}
export { QUAY_X };
