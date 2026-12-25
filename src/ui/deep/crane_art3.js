// (24/12, turn 154) The pictures of levels 4 (the tower) and 5 (the ship) of Quayside Crane: the blocks, the big ship, Ellie, the plan card with a line for
// every wish, the panel with two buttons. Units: 560 x 560 for level 4; level 5 is drawn a little smaller (SITE.Z) so that the quay and the ship stand side by side.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import { hearAt } from '../levels.js';
import { row } from '../crane.js';
import { shipInfo, sums, endOf, blockName, ELLIE, JOBS, OFF_MOST, ASKEW_MOST } from '../../core/deep/crane.js';
import * as A from './crane_art.js';

const { clamp, ease } = K;
export const PANEL = 452, CARD = { x: 6, y: 4, w: 548, h: 156 }, ACT = { x: 294, y: 482, w: 126, h: 72 }, GO = { x: 428, y: 482, w: 126, h: 72 }, BOX = { x: 6, y: 482, w: 280, h: 72 }, CLEAR = { x: 178, y: 487, w: 102, h: 30 };
export const BLOCK = { w: 56, h: 28 }, SLING = 12;
export const SITE = {
  4: { Z: 1, rail: 170, pivot: 186, floor: 436, edge: 402, width: 560, spots: 7, x0: 34, gap: 53, cx: 468, base: 12 },
  5: { Z: 0.94, rail: 178, pivot: 195, floor: 374, edge: 250, width: 596, spots: 5, x0: 29, gap: 48, cx: 420, deck: -56, water: 426 },
};
export const spotX = (S, i) => S.x0 + i * S.gap;
const OFFS = [-142, -96, -50, 50, 96, 142];
/** Where a load on place i of the ship stands when the ship leans by a. */
export function deckAt(S, i, a = 0, dy = S.deck) { const dx = OFFS[i], s = Math.sin(a), q = Math.cos(a); return { x: S.cx + dx * q - dy * s, y: S.water + dx * s + dy * q }; }
/** The foot of the block at height i. off: how far each block below stands from the middle; w: the tower swings. */
export function towerAt(S, i, off = 0, w = 0) { return { x: S.cx + off + w * (i + 1) * (i + 1) * 0.16, y: S.floor - S.base - i * BLOCK.h }; }
export const sizeOf = (level, load) => (level === 4 ? BLOCK : shipInfo(load));

// ---------------------------------------------------------------- the blocks of the tower
const COL = { red: '#e0403a', blue: '#3f86dc', green: '#3fa556', yellow: '#f7cb3a', white: '#fbf7ee', purple: '#9562cc', orange: '#f28a2a' };
const MARK = {
  door: (c) => { K.box(c, -8, -12, 16, 24, 4, '#8a5426', K.INK, 1.8); K.box(c, -5, -9, 10, 8, 2, '#a86c36', null); K.box(c, -5, 1, 10, 8, 2, '#a86c36', null); K.oval(c, 5, 1, 1.7, 1.7, '#ffd23a', K.INK, 1); },
  window: (c) => { K.box(c, -13, -10, 26, 20, 3, '#bdeaff', K.INK, 1.8); K.poly(c, [[-11, 3], [-3, -8], [2, -8], [-8, 8], [-11, 8]], 'rgba(255,255,255,.75)', null); K.line(c, [[0, -10], [0, 10]], '#fffdf4', 3); K.line(c, [[-13, 0], [13, 0]], '#fffdf4', 3); K.box(c, -13, -10, 26, 20, 3, null, K.INK, 1.8); },
  clock: (c) => { K.oval(c, 0, 0, 12, 12, '#fffdf4', K.INK, 2); for (let i = 0; i < 4; i++) K.oval(c, Math.cos(i * 1.571) * 8.6, Math.sin(i * 1.571) * 8.6, 1.1, 1.1, K.INK, null); K.line(c, [[0, 0], [0, -7]], K.INK, 2.2); K.line(c, [[0, 0], [5, 3]], '#c8342a', 2.2); },
  star: (c) => { K.oval(c, 0, 0, 12.4, 12.4, '#fff8e4', K.INK, 1.6); K.star(c, 0, 0.6, 9.6, '#ffc31e', K.INK, 1.5); },
  heart: (c) => { K.oval(c, 0, 0, 12.4, 12.4, '#fff8e4', K.INK, 1.6); K.heart(c, 0, 0.6, 7.6); },
  fish: (c) => { K.oval(c, 0, 0, 15.5, 12, '#e2f6ff', K.INK, 1.6); K.poly(c, [[4, 0], [12, -5.5], [12, 5.5]], '#2f7fd0', K.INK, 1.5); K.oval(c, -2, 0, 8.4, 5.4, '#4a9ae0', K.INK, 1.5); K.oval(c, -6, -1, 1.2, 1.4, '#16202c', null); },
  bell: (c) => { K.oval(c, 0, 0, 12.4, 12.4, '#fff8e4', K.INK, 1.6); K.oval(c, 0, 7.2, 2.4, 2.2, '#8a5410', K.INK, 1); K.shape(c, () => { c.moveTo(-8, 5.4); c.quadraticCurveTo(-5, 3, -5, -2); c.quadraticCurveTo(-4.6, -8, 0, -8); c.quadraticCurveTo(4.6, -8, 5, -2); c.quadraticCurveTo(5, 3, 8, 5.4); }, '#ffc31e', K.INK, 1.5); },
};
/** A block with its foot at (x, y). */
export function block(c, b, x, y, { r = 0, sx = 1, sy = 1, lit = 0 } = {}) {
  K.at(c, x, y, { r }, () => {
    c.scale(sx, sy); const { w, h } = BLOCK, name = `c2_b_${b.col}`; if (!P.pic(c, name, 0, 0, 1)) { K.box(c, -w / 2, -h, w, h, 5, COL[b.col], K.INK, 2); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-w / 2 + 3, -h + 3, w - 6, 5); c.fillStyle = 'rgba(40,16,0,.16)'; c.fillRect(-w / 2 + 3, -7, w - 6, 5); }
    if (b.mark === 'stripes') K.inside(c, () => c.rect(-w / 2 + 3.4, -h + 3, w - 6.8, h - 6), () => { for (let i = -1; i < 5; i++) K.poly(c, [[-w / 2 + i * 14, 0], [-w / 2 + i * 14 + 7, 0], [-w / 2 + i * 14 + 21, -h], [-w / 2 + i * 14 + 14, -h]], b.col === 'white' ? '#4a5a70' : 'rgba(255,255,255,.94)', null); });
    else if (!P.pic(c, `c2_m_${b.mark}`, 0, -h / 2, 1)) K.at(c, 0, -h / 2, {}, () => MARK[b.mark](c)); if (lit > 0) { c.globalAlpha = lit * 0.3; K.box(c, -w / 2, -h, w, h, 5, '#fff2a0', null); c.globalAlpha = 1; }
  });
}
/** The room with the lamp that comes down on a finished tower; on: the light burns. */
export function lampRoom(c, x, y, on, t, s = 1) {
  K.at(c, x, y, { s }, () => {
    if (on) for (const k of [-1, 1]) { const a = Math.sin(t * 0.9) * 0.16 * k; c.globalAlpha = 0.72 + Math.sin(t * 5) * 0.06; const g = c.createLinearGradient(0, 0, k * 330, 0); g.addColorStop(0, 'rgba(255,240,140,1)'); g.addColorStop(1, 'rgba(255,240,140,0)'); K.poly(c, [[0, -17], [k * 330, -56 + a * 330], [k * 330, 34 + a * 330]], g, null); c.globalAlpha = 1; }
    if (P.pic(c, on ? 'c2_lamproom~on' : 'c2_lamproom', 0, 0, 1)) return; K.box(c, -26, -5, 52, 6, 2, '#5a6478', K.INK, 1.8); K.box(c, -15, -27, 30, 22, 3, on ? '#ffe95a' : '#c4dfe8', K.INK, 1.8); for (const k of [-5, 5]) K.line(c, [[k, -27], [k, -5]], '#5a6478', 2); K.poly(c, [[-20, -26], [0, -42], [20, -26]], '#d8402e', K.INK, 2); K.oval(c, 0, -43, 3, 3, '#ffd23a', K.INK, 1.4);
  });
}

// ---------------------------------------------------------------- the ship, Ellie
/** Ellie the baby elephant: feet at (0, 0), 50 wide, looks to the left. */
export function ellie(c, x, y, t = 0, o = {}) {
  const { flip = false, walk = 0, r = 0 } = o; K.at(c, x, y - Math.abs(Math.sin(walk * 9)) * 3, { flip, r }, () => {
    const b = 1 + Math.sin(t * 2.1) * 0.012; c.scale(1, b); if (P.pic(c, t % 4 < 0.16 ? 'c2_ellie~blink' : 'c2_ellie', 0, 0, 1)) return; const g = '#9fb2c6', d = '#7d92a8', e = K.INK, f = Math.sin(t * 3) * 0.12;
    for (const k of [12, 2, -4, 17]) K.box(c, k - 4.5, -13, 9, 13, 3, k === 2 || k === 17 ? d : g, e, 1.7); K.oval(c, 6, -20, 17, 13, g, e, 2); K.line(c, [[22, -24], [26, -15 + f * 10]], e, 2); K.oval(c, -10, -28, 12, 11.5, g, e, 2); K.at(c, -3, -30, { r: f }, () => { K.oval(c, 4, 1, 8, 11, d, e, 1.8); K.oval(c, 4, 1.4, 5, 7.6, '#f0b8c4', null); });
    c.strokeStyle = e; c.lineWidth = 8.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-19, -26); c.quadraticCurveTo(-25, -16, -21, -9 + f * 12); c.stroke(); c.strokeStyle = g; c.lineWidth = 5.2; c.stroke(); K.oval(c, -14, -30, 1.8, 2.3, '#1c1410', null); K.oval(c, -14.5, -30.8, 0.7, 0.7, '#fff', null); K.oval(c, -9, -24, 2.6, 1.7, '#f0a8b4', null);
  });
}
/** Any load of the ship with its foot at (x, y). */
export const load5 = (c, l, x, y, t, sx = 1, sy = 1) => { if (l === ELLIE) ellie(c, x, y, t); else if (l === 'piano' || l === 'suitcase') { c.save(); c.translate(x, y); c.scale(sx, sy); if (!P.pic(c, 'c2_' + l, 0, 0, 1)) MORE[l](c); c.restore(); } else A.cargo(c, l, x, y, t, sx, sy); };
const MORE = {
  piano: (c) => { K.box(c, -20, -40, 40, 36, 4, '#5a3a2a', K.INK, 2); K.box(c, -16, -36, 32, 11, 2, '#7a5038', null); K.box(c, -23, -21, 46, 8, 2, '#fffdf4', K.INK, 1.8); for (let i = 0; i < 6; i++) K.box(c, -18 + i * 7, -21, 3.4, 5, 0.5, '#20180f', null); for (const k of [-17, 17]) K.oval(c, k, -2.4, 2.8, 2.6, '#3a4152', K.INK, 1.2); },
  suitcase: (c) => { K.arc(c, 0, -23, 6, Math.PI, Math.PI * 2, K.INK, 3); K.box(c, -17, -23, 34, 23, 4, '#c8703a', K.INK, 2); for (const k of [-9, 9]) K.box(c, k - 2, -23, 4, 23, 1, '#8a4418', null); K.box(c, -5, -15, 10, 7, 1.5, '#ffe9a8', K.INK, 1.2); },
};
const hull = (c) => { c.moveTo(-172, -58); c.lineTo(177, -64); c.quadraticCurveTo(168, -14, 138, 26); c.lineTo(-150, 26); c.quadraticCurveTo(-170, 8, -172, -58); };
/** The hull with its cabin, drawn round the point of the water line. front, back: the words on the hull (left out in small pictures). */
export function ship(c, S, a, t, { words = true, dx = 0, flags = 0 } = {}) {
  K.at(c, S.cx + dx, S.water, { r: a }, () => {
    const mast = (x, y, col) => { K.line(c, [[x, y], [x, y - 40]], '#7a5a38', 3); const f = Math.sin(t * 5 + x) * 2; K.poly(c, [[x, y - 40], [x - 20, y - 34 + f], [x, y - 28]], col, K.INK, 1.4); };
    if (flags) for (let i = 0; i < 9; i++) { const u = -150 + i * 37; K.poly(c, [[u, -134 + Math.abs(u) * 0.1], [u + 13, -134 + Math.abs(u) * 0.1], [u + 6, -120 + Math.abs(u) * 0.1 + Math.sin(t * 6 + i) * 2]], ['#e8432f', '#ffc31e', '#3f86dc', '#3fa556'][i % 4], K.INK, 1.2); }
    if (!P.pic(c, 'c2_ship', 0, 0, 1)) {
      K.box(c, 6, -140, 15, 26, 3, '#e0503a', K.INK, 2); K.box(c, 6, -132, 15, 6, 0, '#fff6e2', null); K.box(c, -25, -118, 50, 62, 5, '#fff6e2', K.INK, 2.2); K.box(c, -29, -122, 58, 9, 3, '#3f86dc', K.INK, 2); for (const k of [-12, 12]) K.oval(c, k, -96, 8, 8, '#bdeaff', K.INK, 2); K.box(c, -7, -82, 14, 25, 3, '#a8703a', K.INK, 1.8);
      K.shape(c, () => hull(c), '#d8483a', K.INK, 2.6); K.inside(c, () => hull(c), () => { K.box(c, -190, -66, 390, 14, 0, '#fff6e2', null); K.box(c, -190, -4, 390, 40, 0, '#7a2430', null); }); K.shape(c, () => hull(c), null, K.INK, 2.6); mast(-162, -58, '#ffc31e'); mast(154, -62, '#ffc31e');
    }
    if (words) for (const [s, x] of [['BACK', -96], ['FRONT', 96]]) K.label(c, s, x, -14, 21, '#fff6e2', { halo: '#8a2430' });
  });
}
/** The deck places: bright rings; a ring that is free for the load in the air glows. */
export function rings(c, S, a, stand, lit = -1) { for (let i = 0; i < 6; i++) { if (stand[i]) continue; const p = deckAt(S, i, a); K.at(c, p.x, p.y, { r: a }, () => K.oval(c, 0, 1, 20, 4, lit === i ? '#ffe27a' : 'rgba(255,255,255,.55)', lit === i ? '#c8781a' : '#a87848', 1.6)); } }

// ---------------------------------------------------------------- the place behind
function sky(c, g, t) {
  const k = Math.max(0, g.k), eve = g.level === 4 ? k > 1 : k > 2; if (!P.scene(c, eve ? 'crane_sea_eve' : 'crane_sea', g.level === 4 ? -100 : -198, 96, 760, 352)) { K.sky(c, 560, 460); c.fillStyle = '#5aa8c8'; c.fillRect(0, 340, 560, 120); } else { c.fillStyle = eve ? '#7f86cc' : '#6fc2ee'; c.fillRect(0, 0, 560, 97); }
  c.fillStyle = eve ? '#5a6aa8' : '#58a8ca'; c.fillRect(0, 447, 560, 8); for (let i = 0; i < 3; i++) { const x = ((i * 240 + t * (5 + i)) % 760) - 100; K.cloud(c, x, 212 + (i * 37) % 54, 0.5 + (i % 3) * 0.14); } if (g.level === 4 && k > 2) { c.fillStyle = 'rgba(16,22,74,.42)'; c.fillRect(0, 0, 560, PANEL); K.stars(c, 560, 290, 26, t); }
}
const paved = (c, S, x1) => { c.save(); c.beginPath(); c.rect(-10, S.floor - 1, x1 + 10, 110); c.clip(); let ok = true; for (let x = 0; x < x1 && ok; x += 340) ok = P.scene(c, 'crane_quay', x, S.floor - 1, 340.5, 90); if (!ok) { c.fillStyle = '#d8b484'; c.fillRect(-10, S.floor, x1 + 10, 90); c.fillStyle = '#f0d4a4'; c.fillRect(-10, S.floor, x1 + 10, 4); } c.restore(); };
/** The legs of the crane stand behind the loads. */
function legs(c, g, S) { for (const x of g.level === 4 ? [9, 551] : [9]) { if (P.has('cr_beam')) { c.save(); c.translate(x, S.floor); c.scale(1, (S.floor - S.rail) / 228); P.pic(c, 'cr_leg', 0, 0, 1); c.restore(); } else K.box(c, x - 6, S.rail + 6, 12, S.floor - S.rail - 6, 1, '#d8602e', '#7a2c10', 1.5); } }
/** Rail, trolley, rope, hook and what hangs on it. */
function crane(c, g, S, t) {
  if (P.has('cr_beam')) row(c, 'cr_beam', -6, S.width + 6, S.rail + 1, 96); else { K.box(c, -4, S.rail - 6, S.width + 8, 14, 2, '#f08038', '#7a2c10', 2); }
  const s = g.s, L = g.ropeNow(), q = g.moving && g.moving.up ? null : g.carry; if (!(g.moving && g.moving.up)) { c.save(); c.translate(s.x, S.pivot); c.rotate(-s.a); K.line(c, [[0, -8], [0, L - 7]], '#4a3a34', 2.6); if (!P.pic(c, 'cr_hook', 0, L, 1)) { K.oval(c, 0, L - 5, 5, 5, '#e8a02a', '#6a4210', 1.5); K.arc(c, 0, L + 2, 4.4, -1.2, 2.8, '#5a5a64', 3); }
    if (q && !g.fall) { const z = sizeOf(g.level, q.load), y = L + SLING + z.h, k = L + SLING + (z.h > 40 ? 4 : z.h * 0.4); K.line(c, [[-z.w / 2 + 2, k], [0, L + 3], [z.w / 2 - 2, k]], '#6a4a30', 1.8); one(c, g, q.load, 0, y, t); if (g.level === 5) weight(c, g, q.load, 0, y + 14); nameTag(c, g, q.load, 0, y + (g.level === 5 ? 36 : 14)); } c.restore(); }
  else { const m = g.moving; K.line(c, [[m.x, S.rail + 10], [m.x, m.y - m.h - SLING]], '#4a3a34', 2.6); K.line(c, [[m.x - 22, m.y - m.h * 0.7], [m.x, m.y - m.h - SLING], [m.x + 22, m.y - m.h * 0.7]], '#6a4a30', 1.8); one(c, g, m.load, m.x, m.y, t); }
  if (!P.pic(c, 'cr_trolley', s.x, S.rail, 1)) { K.box(c, s.x - 24, S.rail + 4, 48, 18, 5, '#ffcf3a', '#7a5210', 2); K.box(c, s.x + 2, S.rail - 2, 24, 26, 6, '#ffcf3a', '#7a5210', 2); K.box(c, s.x + 6, S.rail + 2, 16, 13, 3, '#c8f0ff', '#7a5210', 1.4); } K.stampPortrait(c, 'nam', s.x + 14, S.rail + 9, 6, { t });
}
const one = (c, g, l, x, y, t, sx = 1, sy = 1, r = 0) => { if (g.level === 4) block(c, g.job.blocks[l], x, y, { sx, sy, r, lit: g.win ? clamp(g.win.t - 1) : 0 }); else if (r) K.at(c, x, y, { r }, () => load5(c, l, 0, 0, t, sx, sy)); else load5(c, l, x, y, t, sx, sy); };
/** A paper tag: the weight, or a red question mark when the number is missing. */
function weight(c, g, l, x, y) { const no = g.job.open.includes(l), w = no ? 26 : 45; K.box(c, x - w / 2, y - 10.5, w, 21, 5, no ? '#ffe36e' : '#fffdf2', '#6a4420', 1.8); K.label(c, no ? '?' : `${g.job.kg[l]} kg`, x, y + 0.5, no ? 18 : 15.2, no ? '#b8281a' : '#2a1a08'); }
/** The English name of what is below the hook or on it: hay or a suitcase, red or orange? No picture and no colour alone may decide that. */
export const tagOf = (g, l) => { if (g.level === 5) return l === ELLIE ? 'Ellie' : shipInfo(l).en; const b = g.job.blocks[l]; return b.mark === 'stripes' ? `${b.col}, striped` : `${b.col}, with a ${b.mark}`; };
const nameTag = (c, g, l, x, y) => { const s = tagOf(g, l); c.font = '800 16px sans-serif'; const w = c.measureText(s).width / 2 + 6, S = SITE[g.level], u = g.carry && !g.fall && x === 0 ? 0 : clamp(x, w, S.width - w) - x; K.label(c, s, x + u, y, 16, K.TEXT, { halo: '#fffdf2' }); };
const frameOf = (c, x, y, z, t) => K.box(c, x - z.w / 2 - 6, y - z.h - 7, z.w + 12, z.h + 12, 9, null, '#ffd23a', 3.4 + Math.sin(t * 6) * 0.6);
function world(c, g, t) {
  const S = SITE[g.level], j = (l) => (g.squash && g.squash.load === l ? g.squash.k : 0), wide = g.level === 4 ? 560 : S.edge - 4; c.save(); c.beginPath(); c.rect(0, 150, 560, PANEL - 150); c.clip(); c.scale(S.Z, S.Z); if (g.bump > 0) c.translate(0, Math.sin(t * 60) * g.bump * 5);
  if (g.level === 4) {
    if (g.win && g.k < 3) { c.fillStyle = `rgba(20,26,84,${0.46 * clamp((g.win.t - 0.5) / 0.8)})`; c.fillRect(0, 0, 560, 560); }
    const k = g.win ? g.win.t : -1; if (k > 1.6) A.gull(c, 360 - (k - 1.6) * 60, 250 - Math.sin(k) * 14, t, true); paved(c, S, 560); K.box(c, S.cx - 42, S.floor - S.base, 84, S.base + 2, 4, '#a8b0bc', K.INK, 2); K.box(c, S.cx - 36, S.floor - S.base + 2, 72, 3, 1, '#ccd4de', null);
    g.stand.forEach((l, i) => { const p = towerAt(S, i, g.offs[l] || 0, g.w.x), q = j(l); one(c, g, l, p.x, p.y, t, 1 + q * 0.1, 1 - q * 0.16, g.w.x * (i + 1) * 0.004); }); if (g.job.n > g.stand.length && !g.win) { const p = towerAt(S, g.job.n, 0, 0); c.setLineDash?.([5, 5]); K.line(c, [[S.cx - 40, p.y], [S.cx + 40, p.y]], 'rgba(255,255,255,.9)', 2.4); c.setLineDash?.([]); }
    if (g.win) { const n = g.stand.length, p = towerAt(S, n, 0, g.w.x), y = p.y - (1 - ease(clamp(k / 0.9))) * 120; lampRoom(c, p.x, y, k > 1.05, t); }
  } else {
    const a = g.tilt.a, dx = g.win ? ease(clamp((g.win.t - 0.9) / 2.6)) * 420 : 0; ship(c, S, a, t, { dx, flags: g.win ? 1 : 0 }); c.save(); c.translate(dx, 0); if (!g.win) rings(c, S, a, g.stand, g.aimAt);
    g.stand.forEach((l, i) => { if (!l) return; if (l === ELLIE && g.job.ellie.walk < 1) { const k = ease(g.job.ellie.walk), to = deckAt(S, i, a); ellie(c, S.edge - 30 + (to.x - S.edge + 30) * k, to.y - Math.sin(k * 3.14) * 16, t, { walk: t, flip: true }); return; } const p = deckAt(S, i, a), q = j(l); one(c, g, l, p.x, p.y, t + i, 1 + q * 0.16, 1 - q * 0.2, a); });
    if (!g.win) g.stand.forEach((l, i) => { if (l && !(l === ELLIE && g.job.ellie.walk < 1)) { const p = deckAt(S, i, a, S.deck + 15); weight(c, g, l, p.x, p.y); } }); c.restore(); K.waves(c, S.edge - 8, S.width + 10, S.water - 2, 60, t); paved(c, S, wide);
  }
  legs(c, g, S); g.quay.forEach((q, i) => { const x = spotX(S, i); K.oval(c, x, S.floor + 1, 23, 3.8, 'rgba(255,244,214,.75)', '#a87848', 1.4); if (q === null) return; const k = K.pop(clamp((g.age - g.born - i * 0.07) / 0.35)); if (k < 0.02) return; one(c, g, q, x, S.floor, t, k * (1 + j(q) * 0.12), k * (1 - j(q) * 0.16)); if (g.level === 5) weight(c, g, q, x, S.floor + 16); });
  const u = g.ph === 'work' ? g.under : null; if (u) { const z = sizeOf(g.level, u.load); frameOf(c, u.x, u.y, z, t); if (!g.guide()) nameTag(c, g, u.load, u.x, u.y - z.h - 20); }
  if (g.carry && !g.fall && !g.lift && g.ph === 'work') { const z = sizeOf(g.level, g.carry.load), p = g.at(z.h), to = g.target(p.x); if (to) A.marker(c, to.x, to.y, z.w + 8, p.x); }
  crane(c, g, S, t); if (g.fall) one(c, g, g.fall.load, g.fall.x, g.fall.y, t); const h = g.guide(); if (h && !h.go) K.arrow(c, h.x, h.y - 26 + Math.sin(t * 5) * 5, 15, 'down', h.there ? '#3fae4a' : K.C.orange); g.fx.draw(c); c.restore();
}

// ---------------------------------------------------------------- the card: one line for every sentence of the plan
const LEFT = 34, WIDE = 436;
/** Letters as big as the card allows; every sentence keeps its own rows. A size with fewer rows is better than a bigger one that leaves one word alone in a row. */
export function fitLines(c, lines, h = CARD.h - 12) {
  const at = (px) => { const rows = lines.map((l) => K.wrapText(c, l.text, px, WIDE, 700)), gap = px * 1.15, n = rows.reduce((a, r) => a + r.length, 0); return { px, gap, rows, n, sum: n * gap + (lines.length - 1) * 3 }; }; let best = null;
  for (let px = 22; px >= 13; px -= 0.5) { const f = at(px); if ((f.sum <= h || px === 13) && (!best || (px >= 17.5 && f.n < best.n))) best = f; }
  const out = [], air = Math.min(8, Math.max(0, (h - best.sum) / (lines.length + 1))); let y = CARD.y + 6 + Math.max(0, (h - best.sum - air * (lines.length - 1)) / 2); best.rows.forEach((r) => { out.push({ y, h: r.length * best.gap, rows: r }); y += r.length * best.gap + 3 + air; }); return { px: best.px, gap: best.gap, out };
}
export function lineAt(g, x, y) { if (!g.fit || x < CARD.x || x > 474) return -1; return g.fit.out.findIndex((r) => y >= r.y - 2 && y <= r.y + r.h + 2); }
function plan(c, g, t) {
  const J = g.job; K.card(c, CARD.x, CARD.y, CARD.w, CARD.h, {}); if (!g.fit) g.fit = fitLines(c, J.lines); const F = g.fit, ck = g.ck;
  J.lines.forEach((l, i) => {
    const r = F.out[i], mid = r.y + r.h / 2, bad = g.badLine === i, now = g.ph === 'check' && ck.i === i, ok = g.ticks > i; if (bad || now) K.box(c, CARD.x + 5, r.y - 1.5, 467, r.h + 3, 6, bad ? '#ffd9cc' : '#fff0a8', bad ? '#e0602e' : '#e0a820', 1.8);
    if (J.level === 5) K.stampPortrait(c, l.by === 'fisher' ? HOST_FACES.Gus : l.by, 22, mid, Math.min(11.5, F.gap * 0.6 + 1), { t: 0 }); else if (!ok && !bad) K.oval(c, 22, mid, 4, 4, '#a8703a', null); if (ok) K.tick(c, 22, mid, 8.6); else if (bad) K.cross(c, 22, mid, 8.6);
    let from = 0; r.rows.forEach((s, k) => {
      const y = r.y + (k + 0.5) * F.gap; c.font = `700 ${F.px}px sans-serif`; const at = l.text.indexOf(s, from); from = at + s.length;
      if (g.helper) for (const w of l.marks) { const a = l.text.indexOf(w), p = Math.max(a, at) - at, q = Math.min(a + w.length, at + s.length) - at; if (a < 0 || q <= p) continue; const u = LEFT + 4 + c.measureText(s.slice(0, p)).width; K.line(c, [[u, y + F.px * 0.56], [u + c.measureText(s.slice(p, q)).width, y + F.px * 0.56]], K.C.orange, 2.8); c.font = `700 ${F.px}px sans-serif`; }
      K.label(c, s, LEFT + 4, y, F.px, K.TEXT, { align: 'left', weight: 700 });
    });
  });
  const wrong = g.shown && !g.shown.ok && !g.shown.show; K.stampPortrait(c, HOST_FACES.Gus, 510, 100, 32, { t, mood: wrong ? 'oh' : g.shown && g.shown.ok ? 'glad' : 'happy' }); K.label(c, 'Gus', 510, 143, 15, '#6a4420'); hearAt(c);
}

// ---------------------------------------------------------------- the panel
const wood = K.layer(560, 110, (c) => { c.fillStyle = '#b9824c'; c.fillRect(0, 0, 560, 110); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#c08a54' : '#b27a44'; c.fillRect(0, 5 + i * 27, 560, 26); c.fillStyle = 'rgba(80,44,14,.35)'; c.fillRect(0, 30 + i * 27, 560, 2); } c.fillStyle = '#5e3818'; c.fillRect(0, 0, 560, 5); });
/** What a job pays: a burning lamp for a tower, a flag for a ship. */
const prize = (c, level, x, y) => { if (level === 4) { K.oval(c, x, y, 10.5, 10.5, 'rgba(255,240,140,.55)', null); K.oval(c, x, y - 1, 6.6, 7, '#ffe23a', K.INK, 1.8); K.box(c, x - 3.4, y + 5, 6.8, 4, 1, '#8a94a6', K.INK, 1.3); } else { K.line(c, [[x - 5, y - 9], [x - 5, y + 9]], K.INK, 5); K.line(c, [[x - 5, y - 8], [x - 5, y + 8]], '#fff3d6', 2.2); K.poly(c, [[x - 5, y - 9], [x + 9, y - 4], [x - 5, y + 1]], '#ffd23a', K.INK, 1.8); } };
/** Two lights for every job, and the counter of the third star. */
function lamps(c, g, y) {
  for (let i = 0; i < JOBS; i++) { const x = 16 + i * 62; K.box(c, x - 8, y - 12, 54, 24, 12, i === g.k ? 'rgba(255,240,170,.5)' : 'rgba(70,38,12,.42)', i === g.k ? '#fff3c0' : null, 2); for (let n = 0; n < 2; n++) { const m = g.marks[i * 2 + n], a = x + 8 + n * 22; if (m === 'right') prize(c, g.level, a, y); else if (m === 'wrong') K.cross(c, a, y, 7.6); else K.oval(c, a, y, 7, 7, '#8a5c30', '#5e3818', 1.6); } }
  const most = g.level === 4 ? ASKEW_MOST : OFF_MOST, x = 284; K.label(c, g.level === 4 ? 'Đặt lệch' : 'Dỡ hàng khỏi tàu', x, y + 0.5, 14, '#fff3d6', { align: 'left', halo: '#5e3818' }); const u = x + (g.level === 4 ? 76 : 140); for (let i = 0; i < most; i++) { const on = i < g.slips; K.oval(c, u + i * 19, y, 6.6, 6.6, on ? '#e0602e' : '#e9d9b4', '#5e3818', 1.8); if (on) K.line(c, [[u - 4 + i * 19, y - 4], [u + 4 + i * 19, y + 4]], '#fff', 2); } if (g.slips > most) K.label(c, `+${g.slips - most}`, u + most * 19 - 4, y + 0.5, 14, '#ffe0c8', { align: 'left', halo: '#5e3818' });
}
function status(c, g, t) {
  const B = BOX; K.card(c, B.x, B.y, B.w, B.h, { r: 12, lw: 2.4, lift: 2 });
  if (g.level === 4) { const n = g.job.n, k = g.stand.length; K.label(c, `${k} of ${n} blocks`, B.x + 16, B.y + 22, 19, K.TEXT, { align: 'left' }); for (let i = 0; i < n; i++) K.box(c, B.x + 16 + i * 40, B.y + 40, 34, 18, 4, i < k ? COL[g.job.blocks[g.stand[i]].col] : '#efe2c2', i < k ? K.INK : '#b89a6a', 1.8); if (g.stand.length > 1) { const on = g.canClear(); K.button(c, CLEAR, '', { tone: 'stone', state: on ? 'normal' : 'off', r: 10 }); K.label(c, 'CLEAR', CLEAR.x + 40, CLEAR.y + 14, 15, on ? K.TEXT : '#7a6e52'); K.keycap(c, 'X', CLEAR.x + 84, CLEAR.y + 14, 9, !on); } return; }
  const [b, f] = sums(g.job, g.stand), open = [0, 1].map((e) => g.stand.some((l, i) => l && g.job.open.includes(l) && endOf(i) === ['back', 'front'][e])), known = (e) => g.stand.reduce((s, l, i) => (l && !g.job.open.includes(l) && endOf(i) === e ? s + g.job.kg[l] : s), 0), level = b === f;
  [['BACK', 'back', 0, 70], ['FRONT', 'front', 1, 210]].forEach(([s, e, i, x]) => { K.label(c, s, B.x + x, B.y + 15, 15, '#8a5426'); const n = known(e); K.label(c, open[i] ? (n ? `${n} kg + ?` : '?') : `${n} kg`, B.x + x, B.y + 35, 19, K.TEXT); }); K.line(c, [[B.x + 140, B.y + 8], [B.x + 140, B.y + 44]], '#d8c8a4', 2);
  const y = B.y + 58; K.box(c, B.x + 60, y - 8, 160, 16, 8, '#d8f29a', '#5a7a2a', 2); for (const k of [-15, 15]) K.line(c, [[B.x + 140 + k, y - 7], [B.x + 140 + k, y + 7]], '#5a7a2a', 1.8); K.oval(c, B.x + 140 - clamp(g.tilt.a / 0.13, -1, 1) * 62, y, 10, 5.6, '#ffffff', '#5a7a2a', 1.6); if (level && b) K.tick(c, B.x + 242, y - 2, 9);
}
function buttons(c, g, t) {
  const off = g.lift || g.fall || g.ph !== 'work', can = !!g.carry || !!g.under, s = g.carry ? 'DROP' : 'PICK UP', dead = off || !can, x = ACT.x + ACT.w / 2; K.button(c, ACT, '', { tone: g.carry ? 'orange' : 'green', state: dead ? 'off' : 'normal', r: 14 }); K.arrow(c, x - 44, ACT.y + 22, 9, g.carry ? 'down' : 'up', dead ? '#c8bc9c' : '#ffe27a'); K.label(c, s, x + 12, ACT.y + 22, 18, dead ? '#7a6e52' : '#ffffff', dead ? {} : { halo: g.carry ? '#a8421a' : '#25722f' }); K.keycap(c, 'Space', x, ACT.y + 49, 10, dead);
  const ready = g.ready() && !off, z = GO.x + GO.w / 2; K.button(c, GO, '', { tone: 'orange', state: ready ? 'normal' : 'off', r: 14 }); if (ready) K.box(c, GO.x - 2, GO.y - 2, GO.w + 4, GO.h + 4, 16, null, '#fff3a0', 2.6 + Math.sin(t * 6) * 1.4); K.label(c, g.level === 4 ? 'READY!' : 'SAIL!', z, GO.y + 22, 20, ready ? '#ffffff' : '#7a6e52', ready ? { halo: '#a8421a' } : {}); K.keycap(c, 'Enter', z, GO.y + 49, 10, !ready); const h = g.guide(); if (h && h.go) K.arrow(c, z, GO.y - 16 + Math.sin(t * 5) * 4, 14, 'down', '#3fae4a');
}
function foot(c, g, t) {
  wood.draw(c, 0, PANEL); const s = g.shown; if (!s) { lamps(c, g, PANEL + 15); status(c, g, t); buttons(c, g, t); return; }
  const ok = s.ok, y = PANEL + 6; K.at(c, 0, (1 - ease(clamp(g.t2 / 0.25))) * 60, {}, () => { K.card(c, 8, y, 544, 98, { ...(s.show ? {} : { tone: ok ? 'good' : 'bad' }), r: 16 }); if (s.show) K.stampPortrait(c, HOST_FACES.Gus, 40, y + 48, 22, { t, mood: 'happy' }); else if (ok) K.tick(c, 40, y + 48, 19, true, clamp(g.t2 / 0.4)); else K.cross(c, 40, y + 48, 19, true, clamp(g.t2 / 0.4)); const next = s.min <= 0; K.para(c, s.text, 70, y + 6, 358, s.vi ? 58 : 84, { max: 21, min: 16, align: 'left' }); if (s.vi) K.label(c, s.vi, 70, y + 78, 14, '#6a4a30', { align: 'left', weight: 700, max: 360 }); if (next) K.button(c, { x: 440, y: y + 23, w: 100, h: 50 }, s.back ? 'Repair' : 'Next', { key: 'Enter', tone: ok ? 'green' : 'orange', px: 18 }); });
}
/** The surprise in the middle of the visit. */
function news(c, g, t) {
  const n = g.news, k = K.pop(clamp(n.t / 0.4)); K.veil(c, 560, 560, 0.42); K.at(c, 280, 300, { s: Math.max(0.02, k) }, () => {
    K.card(c, -236, -146, 472, 292, { r: 20, lw: 4 }); K.ribbon(c, n.title, 0, -144, { px: 23, col: K.C.orange });
    if (g.level === 4) { [['orange', 'fish'], ['white', 'bell'], ['blue', 'door'], ['red', 'window']].forEach(([col, mark], i) => block(c, { col, mark }, -162 + [0, -5, 6, -7][i] * (1 + Math.sin(t * 2) * 0.1), 12 - i * 28, { r: [0, 0.02, -0.03, 0.06][i] })); K.label(c, '?', -112, -92, 34, K.C.bad); } else K.at(c, -166, 4, { s: 1.85 }, () => ellie(c, 0, 0, t, { flip: true }));
    K.para(c, n.text, -92, -112, 314, 128, { max: 22, min: 17, align: 'left' }); K.para(c, n.vi, -218, 40, 436, 46, { max: 16, min: 14, col: K.SOFT }); if (n.t > 1) K.button(c, { x: -70, y: 92, w: 140, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 20 });
  });
}
function tip(c, g) { const s = g.tip; if (!s) return; const k = K.pop(clamp((g.t - s.t0) / 0.25)); K.at(c, 280, 178, { s: Math.max(0.02, k), a: clamp(s.t * 3) }, () => { c.font = '800 17px sans-serif'; const w = c.measureText(s.s).width + 34; K.box(c, -w / 2, -17, w, 34, 17, '#fffbea', K.C.orange, 2.6); K.label(c, s.s, 0, 1, 17, K.TEXT); }); }
export function board(c, g, t) { sky(c, g, t); world(c, g, t); foot(c, g, t); plan(c, g, t); if (g.ph === 'work') tip(c, g); if (g.ph === 'news') news(c, g, t); }

// ---------------------------------------------------------------- the pictures of the idea cards, 420 x 168
const slip = (c, s, x, y, w, h) => { K.card(c, x, y, w, h, { r: 10, lw: 2.4, lift: 3 }); K.para(c, s, x + 8, y + 2, w - 16, h - 4, { max: 17, min: 15, align: 'left' }); };
export const IDEAS = [
  (c, t, hard, back) => {
    back(c); K.box(c, 306, 136, 76, 9, 3, '#a8b0bc', K.INK, 1.8); const k = (t * 0.45 + 0.5) % 4, y = [0, 1, 2].map((i) => 136 - i * 28), B = [['blue', 'door'], ['yellow', 'window'], ['red', 'star']]; B.forEach(([col, mark], i) => { const a = clamp((k - i * 0.6) * 2.4); if (a > 0) block(c, { col, mark }, 344, y[i] - (1 - ease(a)) * 60); });
    slip(c, hard ? 'Neither the star nor the window is at the bottom.' : 'The window is just above the door.', 14, 28, 226, 48); slip(c, hard ? 'The window is not as high as the star.' : 'The star is at the top.', 14, 86, 226, hard ? 48 : 34); K.arrow(c, 266, 82, 16);
  },
  (c, t, hard, back) => {
    back(c); const a = Math.sin(t * 1.3) * 0.075, S = { cx: 292, water: 140, deck: -56 }; c.save(); c.translate(292 * 0.38, 140 * 0.38); c.scale(0.62, 0.62); ship(c, S, a, t, { words: true }); load5(c, 'piano', deckAt(S, 0, a).x, deckAt(S, 0, a).y, t); load5(c, 'goat', deckAt(S, 5, a).x, deckAt(S, 5, a).y, t); load5(c, 'milk', deckAt(S, 4, a).x, deckAt(S, 4, a).y, t); c.restore(); K.waves(c, -4, 424, 138, 40, t);
    slip(c, hard ? 'The piano is twice as heavy as the goat.' : 'The piano is as heavy as the goat and the milk together.', 10, 22, 236, 46);
  },
];
export { blockName };
