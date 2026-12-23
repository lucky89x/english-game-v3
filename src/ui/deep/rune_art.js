// (22/12, turn 143) The pictures of Rune Decoder, the deeper game (ui/deep/rune.js has the rules of play): a ruined hall with six niches or six old wall
// pictures, the stone slab for the sentence, the loose stones, Pebble the stone guardian, and what happens when a chest or a lever is touched.
// (turn 147) Levels 4 to 6 bring their own pictures as `more` (ui/deep/rune_art2.js): painter(g, more) asks for them where they differ; levels 1 to 3 have none.
// thing() draws one thing of a niche, fresco() one wall picture ('giant:carry:rock@hill', see pic() in core/deep/rune.js); (0, 0) is the middle of its floor.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { halo, flame } from '../art/ruin_light.js';
import * as S from '../../core/deep/rune.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';

const { C, INK, clamp, ease, chance } = K;
export const STONE = '#e9e0c8', EDGE = '#6b5c40', GLOW = '#6fe6c4';
export const HUE = { red: '#e2483c', blue: '#3f86d4', green: '#4aa548', yellow: '#f5c832', golden: '#ffcf3e', silver: '#cfd8e2' };
export const AT = {
  slab: { x: 10, y: 6, w: 540, h: 138 }, row2: 81, lay: { x: 408, y: 492, w: 140, h: 58 }, card: { x: 96, y: 486, w: 452, h: 66 }, deed: { x: 156, y: 486, w: 392, h: 66 },
  niche: (i) => ({ x: 14 + (i % 3) * 179, y: 152 + Math.floor(i / 3) * 106, w: 174, h: 102 }),
  plate: (i) => ({ x: 12 + i * 135, y: 374, w: 131, h: 58 }),
  chalk: (i, n) => { const w = (306 - (n - 1) * 5) / n; return { x: 97 + i * (w + 5), y: 492, w, h: 58 }; },
  door: (i) => ({ x: 60 + i * 226, y: 418, w: 214, h: 62 }),
};

// ---------------------------------------------------------------- where the stones lie: the largest letters that need at most two rows
export const wide = (s, px) => Math.max(42, Math.round(s.length * px * 0.56 + 22));
function flow(words, all, rows, top, mid) {
  let px = 21; const lines = (list, p) => { const out = [[]]; let u = 0; for (const s of list) { const n = wide(s, p), lim = rows[Math.min(out.length - 1, rows.length - 1)]; if (u && u + n > lim) { out.push([]); u = 0; } out[out.length - 1].push(n); u += n + 6; } return out; };
  // the laid stones may come in any order: leave room for a long one that has to go to the second row
  const long = Math.max(...all.map((s) => s.length)), sum = (p) => all.reduce((a, s) => a + wide(s, p) + 6, 0); while (px > 15 && sum(px) > rows[0] + rows[1] - wide('x'.repeat(long), px)) px -= 1;
  let list = lines(words, px); if (mid && list.length > 1) { const half = sum(px) / 2; let u = 0, cut = 0; while (cut < words.length - 1 && (u + wide(words[cut], px) / 2 < half || u === 0) && u + wide(words[cut], px) <= rows[0]) { u += wide(words[cut], px) + 6; cut += 1; } const a = words.slice(0, cut).map((s) => wide(s, px)), b = words.slice(cut).map((s) => wide(s, px)); if (b.reduce((p, q) => p + q + 6, -6) <= rows[1]) list = [a, b]; }
  return list.flatMap((r, i) => { let u = mid ? 280 - (r.reduce((a, b) => a + b + 6, -6)) / 2 : 20; return r.map((n) => { const b = { x: u, y: top[Math.min(i, 1)] + Math.max(0, i - 1) * 48, w: n, h: 46, row: i, px }; u += n + 6; return b; }); });
}
export const floorTiles = (words) => flow(words, words, [532, 532], [376, 430], true);
export const slabTiles = (words, all) => flow(words, all, [452, 516], [34, 86], false);

// ---------------------------------------------------------------- the hall
export const TONES = [['#3c4b50', ['#495a5c', '#445456', '#506163', '#4b5c58', '#42504f'], '#2c393c', '#6a6a58', '#8b8a72'], ['#54443c', ['#6b574a', '#645146', '#745f50', '#6a5a48', '#5f4d42'], '#3a2c26', '#7a6248', '#a08460'], ['#3f4560', ['#4d5472', '#474e6a', '#565e7e', '#4c5670', '#434a64'], '#2a2f46', '#5c5f7c', '#7f82a0']];
/** One recess of the wall, empty. */
function recess(c, i, hue) {
  const b = AT.niche(i), [, tones, dark] = TONES[hue], arch = (d) => () => { c.moveTo(b.x + d, b.y + b.h - 8); c.lineTo(b.x + d, b.y + 30); c.quadraticCurveTo(b.x + d, b.y + d, b.x + 34, b.y + d); c.lineTo(b.x + b.w - 34, b.y + d); c.quadraticCurveTo(b.x + b.w - d, b.y + d, b.x + b.w - d, b.y + 30); c.lineTo(b.x + b.w - d, b.y + b.h - 8); };
  K.shape(c, arch(0), K.lighter(tones[2], 0.16), dark, 2.4); K.shape(c, arch(6), K.mix(dark, '#000000', 0.18), dark, 2);
  K.inside(c, arch(7), () => { const g = c.createRadialGradient(b.x + b.w / 2, b.y + b.h * 0.6, 6, b.x + b.w / 2, b.y + b.h * 0.6, b.w * 0.62); g.addColorStop(0, 'rgba(255,226,160,.42)'); g.addColorStop(1, 'rgba(255,210,130,.02)'); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = 'rgba(255,240,200,.14)'; c.fillRect(b.x, b.y + b.h - 24, b.w, 20); });
  K.box(c, b.x - 1, b.y + b.h - 11, b.w + 2, 10, 3, K.lighter(tones[2], 0.34), dark, 2.2); K.line(c, [[b.x + 5, b.y + b.h - 8.5], [b.x + b.w - 6, b.y + b.h - 8.5]], 'rgba(255,255,255,.35)', 1.6);
}
/** One smooth place for a wall picture: only the frame. */
function panel(c, i) { const b = AT.niche(i); K.box(c, b.x, b.y, b.w, b.h, 9, '#c8a878', '#3a2c26', 2.4); K.box(c, b.x + 5, b.y + 5, b.w - 10, b.h - 10, 6, '#f2e2bf', '#8a6a42', 1.8); }
/** The picture of the room made in Blender (tools/boards/scenes_ruins.py); the drawing below stays for as long as it is not there. */
const ROOMS = { paint: 'rune_paint', gate: 'rune_gate', none: 'rune_hall' };
function hall(c, hue, world) {
  P.want('b_rune'); if (P.scene(c, ROOMS[world] || (hue === 2 ? 'rune_violet' : 'rune_teal'), 0, 0, 560, 560)) return;
  const [back, tones, dark, floor, lip] = TONES[hue]; c.fillStyle = back; c.fillRect(0, 0, 560, 560);
  for (let j = 0; j < 10; j++) for (let i = -1; i < 7; i++) { const x = i * 92 + (j % 2) * 46, y = j * 41 - 6, n = j * 9 + i; K.box(c, x + 1.5, y + 1.5, 89, 38, 5, tones[Math.floor(chance(n + 2) * 5)], dark, 2); K.line(c, [[x + 8, y + 5], [x + 80, y + 5]], 'rgba(255,255,255,.08)', 2); if (chance(n + 50) > 0.8) K.line(c, [[x + 30, y + 10], [x + 38, y + 18], [x + 34, y + 27]], dark, 1.8); }
  for (let i = 0; i < 6; i++) if (world === 'paint') panel(c, i); else if (world !== 'gate') recess(c, i, hue);
  c.fillStyle = floor; c.fillRect(0, 366, 560, 194); c.fillStyle = lip; c.fillRect(0, 366, 560, 6); K.line(c, [[0, 366], [560, 366]], EDGE, 2.6); for (const y of [412, 464, 516]) K.line(c, [[0, y], [560, y]], 'rgba(20,20,16,.24)', 2); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const x = i * 88 + (j % 2) * 44; K.line(c, [[x, 372 + j * 48], [x, 412 + j * 50]], 'rgba(20,20,16,.18)', 2); }
  for (const [x, y, s] of [[8, 372, 1], [552, 372, 1.1], [190, 371, 0.55], [368, 371, 0.5]]) K.bush(c, x, y + 4, 34 * s, { col: '#4f9048' });
  for (const [x, len] of [[4, 118], [556, 150]]) { K.bend(c, [x, 144], [x + (x < 99 ? 5 : -5), 144 + len / 2], [x, 144 + len], '#2f5a34', 3); for (let k = 10, i = 0; k < len; k += 13, i++) K.oval(c, x + (i % 2 ? 5 : -5), 144 + k, 5.6, 3.6, i % 3 ? '#58a052' : '#7fbe5e', '#27502e', 1.4, i % 2 ? 0.6 : -0.6); }
}

// ---------------------------------------------------------------- the things: base of all of them at (0, 0)
function lock(c, x, y, bad) {
  if (P.pic(c, bad ? 'ru_lock~bad' : 'ru_lock', x, y)) return;
  if (bad) { K.arc(c, x + 4, y - 9, 6, Math.PI * 1.05, Math.PI * 1.9, '#4a4a54', 3.6); K.at(c, x, y, { r: 0.42 }, () => { K.box(c, -9, -7, 18, 15, 3, '#c8a24a', INK, 2); K.line(c, [[-4, -7], [1, -1], [-3, 2], [2, 8]], INK, 2.4); }); return; }
  K.arc(c, x, y - 6, 6, Math.PI, 0, '#4a4a54', 3.6); K.box(c, x - 9, y - 7, 18, 15, 3, '#ffd34a', INK, 2); K.oval(c, x, y - 1, 2.4, 2.4, INK, null); K.line(c, [[x, y], [x, y + 4]], INK, 2);
}
function chest(c, o, k) {
  const col = HUE[o.col], d = K.darker(col, 0.24), w = 38, open = Math.max(o.open ? 1 : 0, k), shut = open <= 0.02, made = P.has('ru_chest'), lid = () => { c.moveTo(-w - 2, 0); c.lineTo(-w - 2, -8); c.quadraticCurveTo(-w, -25, -w + 16, -25); c.lineTo(w - 16, -25); c.quadraticCurveTo(w, -25, w + 2, -8); c.lineTo(w + 2, 0); }; K.shadow(c, 0, 0, 46, 7, 0.3); if (made) { K.at(c, 0, 0, { sy: shut ? 1 : 0.8 + 0.2 * open }, () => P.pic(c, shut ? 'ru_chest' : 'ru_chest~open', 0, 0, 1, { col })); if (open > 0.6) K.star(c, 6, -54, 5, '#fff6c0', null); }
  if (!made && open > 0.02) { K.at(c, 0, -34 - open * 16, { sy: 1 - open * 0.35 }, () => { K.shape(c, lid, d); K.line(c, [[-w + 6, -5], [w - 6, -5]], '#ffd34a', 3); }); K.box(c, -w, -46, w * 2, 16, 4, '#3a2416'); K.inside(c, () => { c.rect(-w + 2, -66, w * 2 - 4, 34); }, () => { for (let i = 0; i < 9; i++) K.oval(c, -28 + i * 7, -34 - (i % 3) * 4 * open, 6, 6, i % 2 ? '#ffd34a' : '#ffbf2e', '#8a5a10', 1.6); if (open > 0.6) K.star(c, 6, -52, 5, '#fff6c0', null); }); }
  if (!made) { K.box(c, -w, -34, w * 2, 34, 4, col); for (const x of [-28, 21]) K.box(c, x, -34, 7, 34, 1, '#ffd34a', INK, 1.6); K.line(c, [[-w + 4, -6], [w - 4, -6]], d, 2.4); if (open <= 0.02) { K.at(c, 0, -32, {}, () => { K.shape(c, lid, K.lighter(col, 0.14)); for (const x of [-28, 21]) K.box(c, x, -24, 7, 24, 1, '#ffd34a', INK, 1.6); K.bend(c, [-w + 13, -20], [0, -22], [w - 14, -20], 'rgba(255,255,255,.5)', 2.2); }); } }
  if (open <= 0.02) { const n = o.locks; for (let i = 0; i < n; i++) lock(c, (i - (n - 1) / 2) * (n > 2 ? 17 : 21), -26, o.lock === 'broken'); }
}
function sign(c, name, x, y, col) {
  const e = K.darker(col, 0.45);
  if (name === 'star') K.star(c, x, y, 13, col, e, 2); else if (name === 'moon') K.shape(c, () => { c.moveTo(x + 5, y - 13); c.bezierCurveTo(x - 14, y - 12, x - 14, y + 12, x + 5, y + 13); c.bezierCurveTo(x - 3, y + 6, x - 3, y - 6, x + 5, y - 13); }, col, e, 2);
  else if (name === 'sun') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.line(c, [[x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a) * 14, y + Math.sin(a) * 14]], e, 4); K.line(c, [[x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a) * 13.4, y + Math.sin(a) * 13.4]], col, 2.4); } K.oval(c, x, y, 7.6, 7.6, col, e, 2); }
  else if (name === 'fish') { K.poly(c, [[x - 6, y], [x - 15, y - 7], [x - 15, y + 7]], col, e, 2); K.oval(c, x + 2, y, 11, 7.4, col, e, 2); K.oval(c, x + 7, y - 2, 1.7, 1.7, e, null); }
  else { const p = [[x - 15, y + 7], [x - 8, y - 3], [x - 1, y + 7], [x + 6, y - 2], [x + 11, y - 9]]; c.lineJoin = 'round'; K.line(c, p, e, 8); K.line(c, p, col, 4.6); K.oval(c, x + 12, y - 9, 5.4, 4.4, col, e, 1.8); K.oval(c, x + 13.5, y - 10, 1.2, 1.2, e, null); K.line(c, [[x + 17, y - 9], [x + 21, y - 10]], C.red, 1.6); }
}
function urn(c, o, k) {
  const col = HUE[o.col], d = K.darker(col, 0.22), body = () => { c.moveTo(-14, 0); c.bezierCurveTo(-20, -8, -36, -20, -33, -40); c.bezierCurveTo(-30, -56, -14, -56, -13, -66); c.lineTo(13, -66); c.bezierCurveTo(14, -56, 30, -56, 33, -40); c.bezierCurveTo(36, -20, 20, -8, 14, 0); }; K.shadow(c, 0, 0, 30, 6, 0.3);
  if (P.pic(c, o.pic ? 'ru_urn~plate' : 'ru_urn', 0, 0, 1, { col })) { if (o.pic) sign(c, o.pic, 0, -31, HUE[o.picCol]); if (o.lid) K.at(c, 0, -67 - k * 20, { r: k * 0.5 }, () => P.pic(c, 'ru_urn~lid', 0, 0, 1, { col: K.lighter(col, 0.12) })); return; }
  for (const s of [-1, 1]) K.bend(c, [s * 15, -60], [s * 40, -64], [s * 32, -42], INK, 7); for (const s of [-1, 1]) K.bend(c, [s * 15, -60], [s * 40, -64], [s * 32, -42], d, 3.4); K.shape(c, body, col); K.inside(c, body, () => { c.fillStyle = d; c.fillRect(-40, -8, 80, 9); c.fillRect(-40, -58, 80, 5); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-20, -40, 5, 13, 0.3, 0, 7); c.fill(); }); K.shape(c, body, null);
  if (o.pic) { K.oval(c, 0, -31, 23, 19, '#fff6df', d, 2); sign(c, o.pic, 0, -31, HUE[o.picCol]); } else for (let i = -2; i < 3; i++) K.poly(c, [[i * 11 - 5, -28], [i * 11, -34], [i * 11 + 5, -28], [i * 11, -22]], K.lighter(col, 0.5), null);
  K.oval(c, 0, -66, 16, 5.4, '#2a1a12', INK, 2.4); if (o.lid) K.at(c, 0, -66 - k * 20, { r: k * 0.5 }, () => { K.shape(c, () => { c.moveTo(-17, 0); c.quadraticCurveTo(-14, -13, 0, -14); c.quadraticCurveTo(14, -13, 17, 0); c.quadraticCurveTo(0, 6, -17, 0); }, K.lighter(col, 0.2)); K.oval(c, 0, -16, 4.6, 4.2, '#ffd34a', INK, 2); });
}
function lever(c, o, k) { K.shadow(c, 0, 0, 34, 6, 0.3); if (P.has('ru_lever~arm')) { K.at(c, 0, -16, { r: -0.62 + k * 1.24 }, () => P.pic(c, 'ru_lever~arm', 0, 0, 1, { col: HUE[o.col] })); P.pic(c, 'ru_lever~base'); return; } K.at(c, 0, -14, { r: -0.62 + k * 1.24 }, () => { K.limb(c, [[0, 0], [0, -48]], 7, '#b9c0c8'); K.oval(c, 0, -54, 12, 12, HUE[o.col]); K.oval(c, -4, -58, 3.6, 3, 'rgba(255,255,255,.7)', null); }); K.box(c, -31, -22, 62, 22, 5, '#a9a792', INK, 2.6); K.box(c, -21, -17, 42, 8, 4, '#3a3f3c', null); for (const x of [-26, 26]) K.oval(c, x, -6, 2, 2, '#5d5c4c', null); }
function wheel(c, o, k) { const col = HUE[o.col]; K.shadow(c, 0, 0, 34, 6, 0.3); if (P.pic(c, 'ru_wheel~foot')) { K.at(c, 0, -43, { r: k * 5 }, () => P.pic(c, 'ru_wheel', 0, 0, 1, { col })); return; } K.box(c, -9, -22, 18, 22, 3, '#a9a792', INK, 2.4); K.at(c, 0, -43, { r: k * 5 }, () => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.limb(c, [[0, 0], [Math.cos(a) * 36, Math.sin(a) * 36]], 5, K.darker(col, 0.15), INK, 2); } K.oval(c, 0, 0, 27, 27, null, INK, 11); K.oval(c, 0, 0, 27, 27, null, col, 6.6); K.oval(c, 0, 0, 8, 8, '#ffd34a'); }); }
function torch(c, o, k, t) { K.shadow(c, 0, 0, 22, 5, 0.3); if (!P.pic(c, 'ru_torch')) { K.box(c, -15, -9, 30, 9, 3, '#a9a792', INK, 2.4); K.poly(c, [[-9, -52], [9, -52], [5, -9], [-5, -9]], '#96603a', INK, 2.4); K.box(c, -12, -38, 24, 7, 3, '#c89a3c', INK, 2); K.shape(c, () => { c.moveTo(-15, -58); c.lineTo(15, -58); c.lineTo(10, -46); c.lineTo(-10, -46); }, '#5a4030', INK, 2.4); K.oval(c, 0, -58, 14, 4, '#2a1a12', INK, 2); } const on = o.lit ? 1 - k : k; if (on > 0.05 && t >= 0) flame(c, 0, -57, t, 1.05 * on); }
/** How high the head of each animal is, and where its middle and its paw are (for a crown and for what it holds). */
const HEAD = { cat: [13, 66, 30], owl: [0, 76, 27], frog: [0, 62, 30], rabbit: [10, 55, 30], dragon: [6, 80, 32], dog: [21, 68, 31] };
/** A moment of the clock when this animal has its eyes shut (they wink every 3.4 s, see kit.js). */
const shutAt = (who) => (who === 'frog' ? 2.45 : 3.45);
const CUT = new Map();
/** An animal made of stone. */
function carved(c, who, sleep) {
  const id = who + (sleep ? 'z' : ''); let l = CUT.get(id); if (!l) {
    const draw = (d) => K.animal(d, who, 60, 96, 84, { col: '#d8d2c0', t: sleep ? shutAt(who) : 0, mood: sleep && who === 'dragon' ? 'sleep' : 'happy', shade: false }), one = K.layer(120, 110, draw);
    l = K.layer(120, 110, (d) => { one.draw(d); if (typeof document === 'undefined') return; d.globalCompositeOperation = 'color'; d.fillStyle = '#c9bf9f'; d.fillRect(0, 0, 120, 110); d.globalCompositeOperation = 'destination-in'; one.draw(d); d.globalCompositeOperation = 'source-over'; }); CUT.set(id, l);
  } l.draw(c, -60, -96);
}
export function crownOn(c, x, y, col, s = 1) { K.at(c, x, y, { s }, () => { if (P.pic(c, 'ru_crown', 0, 2, 1, { col })) return; K.poly(c, [[-15, 0], [-18, -18], [-8, -9], [0, -21], [8, -9], [18, -18], [15, 0]], col, INK, 2.4); K.line(c, [[-13, -3.4], [13, -3.4]], K.darker(col, 0.25), 2.4); for (const [a, b] of [[-18, -18], [0, -21], [18, -18]]) K.oval(c, a, b, 2.8, 2.8, '#fff6d8', INK, 1.6); }); }
function statue(c, o, k) {
  K.shadow(c, 0, 0, 40, 6, 0.3); if (!P.pic(c, 'ru_foot')) { K.box(c, -37, -12, 74, 12, 3, '#a9a792', INK, 2.4); K.line(c, [[-32, -8.6], [32, -8.6]], '#d2cfb8', 2); } const [hx, hy] = HEAD[o.who]; K.at(c, 0, -10, { r: Math.sin(k * 20) * 0.05 * (k > 0 && k < 1 ? 1 : 0) }, () => { carved(c, o.who, o.sleep && k < 0.3); if (o.crown) crownOn(c, hx * 0.84, -hy * 0.84 - 7, HUE[o.crown], 0.86); });
  if (o.hold) held(c, o, HEAD[o.who][2] + 6, -24);
}
function held(c, o, x, y) { const col = o.holdCol ? HUE[o.holdCol] : { key: '#ffcf3e', cup: '#e98a3c', book: '#8a5cc0', apple: '#e2483c', flower: C.pink }[o.hold]; halo(c, x, y, 34, '255,238,184', 0.72); if (o.hold === 'flower') { K.flower(c, x, y + 20, 1.7, C.pink); return; } K.item(c, o.hold, x, y, 40, { col, open: !o.holdCol }); }
/** One thing of a niche. k: how far its movement is (0 rest, 1 done). t: the clock of the picture; -1 leaves out what lives (flames, breath). */
export function thing(c, x, y, o, k = 0, t = 0) { const f = { chest, urn, lever, wheel, torch, statue }[o.k]; K.at(c, x, y, { s: (o.k === 'chest' ? [0.62, 0.86, 1.14] : o.k === 'urn' ? [0.56, 0.78, 1.02] : o.k === 'statue' ? [0.58, 0.8, 1] : [1, 0.98, 1])[o.size ?? 1]  }, () => f(c, o, k, t)); }
/** What moves all the time in a niche: flames and the breath of a sleeper. */
export function live(c, x, y, o, t) { if (o.k === 'torch' && o.lit) K.at(c, x, y, { s: 0.98 }, () => flame(c, 0, -57, t, 1.05)); if (o.k === 'statue' && o.sleep) snore(c, x + 34, y - 58, t); }
export function snore(c, x, y, t, s = 1) { for (let i = 0; i < 3; i++) { const k = (t * 0.42 + i / 3) % 1; K.at(c, x + k * 20 * s, y - k * 26 * s, { a: Math.min(1, 2.4 * (1 - k)), s: s * (0.6 + k * 0.6), r: 0.16 }, () => { K.line(c, [[-6, -6], [6, -6], [-6, 6], [6, 6]], INK, 5.4); K.line(c, [[-6, -6], [6, -6], [-6, 6], [6, 6]], '#ffffff', 2.8); }); } }

// ---------------------------------------------------------------- the old wall pictures: a box 164 × 92 with its corner at (0, 0), the ground at 82
export const HUMAN = ['giant', 'queen', 'baker', 'farmer', 'miner', 'explorer'], LOOK = { giant: { ...K.LOOKS.builder, hat: '', cut: 'curly', hair: '#b04a24', beard: true, top: '#8a5cc0' } };
const G = 82; export const look = (n) => LOOK[n] || n;
function hammer(c, x, y, s, r) { K.at(c, x, y, { s, r }, () => { K.limb(c, [[0, 0], [0, -20]], 4, '#b98146'); K.box(c, -9, -29, 18, 10, 2, '#9aa4b0', INK, 2); }); }
/** A person or an animal of a picture. */
export function actor(c, a, x, y, h, o) {
  const man = HUMAN.includes(a.n), f = o.flip;
  if (a.do === 'sleep') { if (man) { K.at(c, x - h * 0.42, y - h * 0.2, { r: Math.PI / 2 }, () => K.person(c, look(a.n), 0, 0, h, { mood: 'sleep', shade: false, t: 0 })); K.at(c, 0, 0, {}, () => snore(c, x + h * 0.4, y - h * 0.42, 0.9, 0.8)); } else { K.animal(c, a.n, x, y, h * 0.86, { t: shutAt(a.n), mood: a.n === 'dragon' ? 'sleep' : 'happy' }); snore(c, x + h * 0.32, y - h * 0.72, 0.9, 0.8); } return; }
  const mood = { cry: 'sad', dance: 'glad', eat: 'glad', look: 'oh', read: 'think' }[a.do] || 'happy', arm = { carry: 'up', carry2: 'up', dance: 'up', eat: 'hold', feed: 'give', read: 'hold', fish: 'give', look: 'point', cry: 'cover', build: 'up' }[a.do] || 'down', hop = a.do === 'dance' ? o.hop ?? 0.25 : 0;
  if (man) K.person(c, look(a.n), x, y, h, { mood, arm, hop, flip: f, t: 0.6, item: a.do === 'read' ? 'book' : a.do === 'eat' && a.x ? a.x : null, itemSize: 44 }); else { K.animal(c, a.n, x, y, h, { hop, flip: f, t: 0.5, mood }); if (a.do === 'eat' && a.x) K.item(c, a.x, x + (f ? -1 : 1) * h * 0.5, y - 13, 30); if (a.do === 'read') K.item(c, 'book', x + h * 0.4, y - 14, 26); }
  const s = h / 100; if (a.do === 'carry') { K.item(c, a.x, x, y - h - 4, 36); } if (a.do === 'carry2') for (const k of [-1, 1]) { if (a.x === 'sheep') K.animal(c, 'sheep', x + k * 19, y - h * 0.93, 30, { flip: k < 0, shade: false }); else K.item(c, a.x, x + k * 18, y - h - 3, 30); }
  if (a.do === 'cry') for (const k of [-1, 1]) { K.stamp(c, 'drop', x + k * 14, y - h * 0.5, 15); K.stamp(c, 'drop', x + k * 19, y - h * 0.3, 13); } if (a.do === 'feed') { K.item(c, 'basket', x + 38 * s, y - 40 * s, 28 * s * 1.3); for (const [dx, dy] of [[52, 34], [60, 22], [54, 12], [66, 8], [48, 5]]) K.oval(c, x + dx * s, y - dy * s, 2.4, 2.4, '#ffcf3e', INK, 1.2); }
  if (a.do === 'build') { const q = f ? -1 : 1; hammer(c, x + q * h * 0.34, y - h * (man ? 0.82 : 0.5), 0.9, q * 0.5); } if (a.do === 'fish') { const q = o.px ?? x + 44; K.limb(c, [[x + h * 0.24, y - h * 0.36], [q - 4, y - h * 0.86]], 3, '#b98146', INK, 1.6); K.line(c, [[q - 4, y - h * 0.86], [q, y - 2]], '#ffffff', 1.6); }
}
/** A little note of music. */
export function tune(c, x, y) { K.line(c, [[x + 5, y + 7], [x + 5, y - 10], [x + 13, y - 6]], INK, 3.2); K.oval(c, x + 1, y + 8, 5.4, 4.2, C.orange, INK, 1.8, -0.3); }
/** A house with a coloured roof; (x, y) the middle of its foot. */
export const cottage = (c, x, y, s, col) => K.item(c, 'house', x, y - s * 0.45, s, { wall: '#fff3d6', roof: col });
function lofty(c, x, h, w = 30) { if (P.pic(c, h > 40 ? 'ru_tower~tall' : 'ru_tower~low', x, G, w / 26)) return; K.box(c, x - w / 2, G - h, w, h, 2, '#cfc3a2'); for (let j = 0; j * 13 < h - 14; j++) for (let i = 0; i < 2; i++) K.line(c, [[x - w / 2 + 4 + i * 13 + (j % 2) * 5, G - 7 - j * 13], [x - w / 2 + 12 + i * 13 + (j % 2) * 4, G - 7 - j * 13]], '#9c8f6e', 2); K.poly(c, [[x - w / 2 - 6, G - h], [x, G - h - 19], [x + w / 2 + 6, G - h]], '#c8503c'); K.box(c, x - 4, G - h + 8, 8, 11, 3, '#4a3a2a', INK, 1.6); }
/** The ground of a small picture: a meadow by day or by night, a lake, a hill, a mountain (164 × 92). */
export const land = (c, kind) => P.scene(c, 'rune_p_' + kind, 0, 0, 164, 92);
/** Water with stones round it. */
export const pool = (c, x, y, rx, ry) => { if (P.has('ru_pond')) K.at(c, x, y, { sx: rx / 52, sy: ry / 18 }, () => P.pic(c, 'ru_pond')); else K.oval(c, x, y, rx, ry, '#62b4ee', '#2f6aa0', 2); };
/** One wall picture. p: { cast, set } of core/deep/rune.js. */
export function fresco(c, p) {
  const night = p.set === 'moon', [a, b] = p.cast, giant = a.n === 'giant' && p.set !== 'boat' && p.set !== 'roof', lake = p.set === 'boat' || p.set === 'bridge', made = land(c, night ? 'night' : lake ? 'lake' : p.set === 'hill' ? 'hill' : 'day'); if (!made) { c.fillStyle = night ? '#5a6a9c' : '#cfe6e8'; c.fillRect(0, 0, 164, 92); c.fillStyle = night ? '#7a86b0' : '#eef0dc'; c.fillRect(0, 46, 164, 20); K.hills(c, 164, 62, 7, night ? '#5d7a62' : '#b8d49a', { seed: p.s.length }); c.fillStyle = night ? '#4c7048' : '#9cc47a'; c.fillRect(0, 76, 164, 18); K.line(c, [[0, 76], [164, 76]], night ? '#35543a' : '#6f9a54', 2); }
  if (p.set === 'moon') K.moon(c, 134, 22, 13); if (p.set === 'pond') pool(c, 82, 83, 64, 11); if (p.set === 'hill' && !made) K.shape(c, () => { c.moveTo(18, 93); c.quadraticCurveTo(90, 84, 128, 48); c.quadraticCurveTo(146, 34, 166, 36); c.lineTo(166, 93); }, '#86b45e', '#4f7a3a', 2.2);
  if (giant && !['hill'].includes(p.set)) { K.tree(c, 12, 80, 26); K.tree(c, 153, 80, 24); cottage(c, 31, 81, 22, '#c8503c'); } else if (!p.set && p.cast.length < 2) { K.tree(c, 146, 79, 50); }
  const people = (h, xs) => xs.forEach(([x, n], i) => K.person(c, n, x, G, h, { mood: 'oh', arm: 'up', flip: i > 0, t: 0.4 }));
  const load = /^carry/.test(a.do), S2 = (n, tall = 0) => (HUMAN.includes(n) ? (load ? (n === 'giant' ? 62 : 50) : (n === 'giant' ? 79 : 62) + tall) : { snail: 46, frog: 44, dragon: 60, owl: 46, sheep: 50, rabbit: 46, cat: 46, dog: 48 }[n] || 46);
  switch (p.set) {
    case 'tree': if (a.do === 'big') { K.tree(c, 136, 80, 34); actor(c, a, 70, G + 4, 92, {}); break; } K.tree(c, 118, 82, 84); if (a.n === 'owl') { K.limb(c, [[104, 44], [62, 44]], 6, '#8a5a34'); actor(c, a, 74, 43, 42, {}); break; } actor(c, a, HUMAN.includes(a.n) ? 62 : 64, G + 6, a.n === 'giant' ? 92 : a.n === 'dragon' ? 74 : 66, {}); break;
    case 'boat': { if (!made) K.oval(c, 82, 86, 90, 10, '#62b4ee', '#2f6aa0', 2); if (a.do === 'crowd') { [[44, 62], [66, 62], [88, 62], [110, 62], [55, 40], [77, 40], [99, 40], [77, 21]].forEach(([x, y], i) => K.animal(c, a.n, x, y + 8, 29, { t: 0.5, flip: i % 2 === 1, shade: false })); hull(c, 78, 84, 100); } else if (a.do === 'build') { hull(c, 92, 82, 78, true); builders(c, a, 92); } else { if (a.do === 'sleep') actor(c, a, 80, 66, a.n === 'giant' ? 84 : a.n === 'dragon' ? 62 : 62, {}); else actor(c, a, 78, 66, 38, {}); hull(c, 80, 84, a.do === 'sleep' ? 116 : 100); } break; }
    case 'basket': { if (a.do === 'crowd') [[52, 52], [74, 52], [96, 52], [118, 52], [63, 32], [85, 32], [107, 32], [85, 13]].forEach(([x, y], i) => K.animal(c, a.n, x, y + 10, 29, { t: 0.5, flip: i % 2 === 1, shade: false })); else actor(c, a, 85, 56, 36, {}); if (P.pic(c, 'ru_basket', 85, 70)) break; K.shape(c, () => { c.moveTo(34, 50); c.lineTo(136, 50); c.lineTo(122, 86); c.lineTo(48, 86); }, '#d79a52'); for (let i = 1; i < 6; i++) K.line(c, [[36 + i * 17, 52], [48 + i * 12.6, 85]], '#a86a2c', 2.2); for (const y of [61, 73]) K.line(c, [[40, y], [130, y]], '#a86a2c', 2.2); K.box(c, 30, 46, 110, 8, 4, '#e8b26c'); break; }
    case 'roof': cottage(c, 82, 96, 82, '#c8503c'); actor(c, a, 82, 42, a.n === 'giant' ? 66 : 50, {}); break;
    case 'hill': actor(c, a, a.do === 'sleep' ? 84 : 96, a.do === 'sleep' ? 82 : 76, a.n === 'giant' ? 52 : 42, {}); break;
    case 'moon': actor(c, a, 72, G, 60, {}); break;
    case 'pond': for (let i = 0, n = +a.x || 1; i < n; i++) K.animal(c, a.n, 82 + (i - (n - 1) / 2) * 44, G - 2, 36, { t: 0.5, flip: i % 2 === 1 }); break;
    case 'people': if (a.do === 'small') { people(66, [[36, 'nam'], [128, 'lily']]); actor(c, a, 82, G + 3, 24, {}); } else { actor(c, a, 82, G + 5, a.n === 'rabbit' ? 82 : 90, {}); people(28, [[16, 'nam'], [148, 'lily']]); } break;
    case 'bridge': case 'tower': if (!made) K.oval(c, 82, 90, 90, p.set === 'bridge' ? 9 : 0.1, p.set === 'bridge' ? '#62b4ee' : null, null); if (p.set === 'bridge') K.item(c, 'bridge', 88, 58, 88); else { K.item(c, 'tower', 92, 44, 84); } builders(c, a, 92); break;
    case 'talltower': case 'lowtower': { const h = p.set === 'talltower' ? 66 : 26; for (const x of [104, 150]) K.tree(c, x, G, 46); lofty(c, 127, h, 26); actor(c, a, 40, G, a.n === 'giant' ? 84 : 64, {}); break; }
    default: {
      if (/house$/.test(p.set)) { cottage(c, 136, G, 34, HUE[p.set.replace('house', '')]); actor(c, a, 66, G + 4, 96, {}); break; }
      if (a.do === 'fish') { pool(c, 118, 82, 46, 11); actor(c, a, 46, G, HUMAN.includes(a.n) ? 62 : 46, { px: 116 }); break; } if (a.do === 'eat' && b && b.do === 'eat') { actor(c, { n: a.n }, 40, G, S2(a.n) - 4, {}); actor(c, { n: b.n }, 124, G, S2(b.n) - 4, { flip: true }); K.item(c, 'table', 82, 68, 34); K.item(c, a.x, 82, 48, 44); break; }
      if (a.do === 'feed') { const n = +b.x || 1; actor(c, a, 32, G, S2(a.n), {}); for (let i = 0; i < n; i++) K.animal(c, b.n, n < 2 ? 112 : 88 + i * 30, G + (i % 2) * 4 - 1, 33, { t: 0.5, flip: true }); break; }
      if (!b) { if (a.do === 'eat' && a.x === 'flower') { for (const [x, y] of [[104, 84], [120, 80], [134, 86]]) K.flower(c, x, y, 0.9, C.pink); actor(c, { n: a.n }, 68, G, S2(a.n), {}); } else actor(c, a, a.do === 'sleep' ? 78 : 78, a.do === 'sleep' ? G + 2 : G, S2(a.n, a.do === 'sleep' ? 6 : 0), {}); if (a.do === 'dance') { tune(c, 122, 30); tune(c, 34, 24); }; break; }
      const far = a.do === 'sleep'; actor(c, a, far ? 46 : 48, G, far && HUMAN.includes(a.n) ? 56 : S2(a.n), {}); actor(c, b, far ? 140 : 118, G, S2(b.n), { flip: true, hop: 0.34 }); if (a.do === 'dance') for (const [x, y] of [[84, 22], [152, 18], [14, 24]]) tune(c, x, y);
    }
  }
}
export function hull(c, x, y, w, dry = false) { if (P.has('ru_hull')) { if (dry) P.pic(c, 'ru_mast', x, y, w / 90); P.pic(c, 'ru_hull', x, y, w / 100); return; } K.shape(c, () => { c.moveTo(x - w / 2, y - 22); c.lineTo(x + w / 2, y - 22); c.quadraticCurveTo(x + w / 2 - 6, y + 4, x + w / 4, y + 4); c.lineTo(x - w / 4, y + 4); c.quadraticCurveTo(x - w / 2 + 6, y + 4, x - w / 2, y - 22); }, '#b06a34'); K.line(c, [[x - w / 2 + 5, y - 12], [x + w / 2 - 5, y - 12]], '#7a4420', 2.4); K.box(c, x - w / 2 - 3, y - 26, w + 6, 7, 3, '#d9934e'); if (dry) { K.line(c, [[x, y - 24], [x, y - 70]], INK, 5); K.poly(c, [[x + 3, y - 70], [x + 34, y - 38], [x + 3, y - 34]], '#fff6e0'); } }
/** Whoever built it: one or three, with hammers. */
function builders(c, a, mid) { const n = +a.x || 1, man = HUMAN.includes(a.n); if (man) { actor(c, a, 34, G + 2, a.n === 'giant' ? 78 : 62, {}); return; } const at = n > 1 ? [[24, 0], [mid + 58, 1], [mid - 34, 2]] : [[26, 0]]; at.forEach(([x, i]) => actor(c, a, x, G + (i === 2 ? 6 : 3), i === 2 ? 32 : 38, { flip: i === 1 })); }

// ---------------------------------------------------------------- the slab, the stones, the guardian
function slab(c, lit) {
  const { x, y, w, h } = AT.slab; if (P.pic(c, lit ? 'ru_slab~lit' : 'ru_slab', x + w / 2, y + h / 2)) return; K.box(c, x, y + 5, w, h, 13, '#20282a', null); K.box(c, x, y, w, h, 13, lit ? '#fff1b8' : '#b9b196', EDGE, 3); K.box(c, x + 7, y + 22, w - 14, h - 29, 9, lit ? '#fffbe2' : STONE, lit ? '#d9a83a' : '#8b846a', 2.4); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 14, y + 4, w - 28, 3);
  K.poly(c, [[x + w - 30, y + h], [x + w - 22, y + h - 8], [x + w - 12, y + h - 5], [x + w - 6, y + h]], '#4b5c58', EDGE, 2); for (const [a, b] of [[x + 3, y + h - 4], [x + w - 5, y + 5]]) K.puffs(c, [[a, b, 6], [a + (a < 200 ? 9 : -9), b, 5], [a + (a < 200 ? 16 : -16), b + 1, 3.4]], '#6aa850', '#27502e', 1.6);
}
/** The widths of the stones in the atlas: the nearest one is stretched a little. */
const WIDTHS = [52, 84, 126, 190];
/** A loose stone with a word. o: num (its key), bad, glow. */
export function stone(c, b, i, word, o = {}) {
  const { x, y, w, h } = b, cut = 4 + chance(i) * 4, face = () => { c.moveTo(x + cut, y); c.lineTo(x + w - 7, y); c.quadraticCurveTo(x + w, y, x + w, y + 7); c.lineTo(x + w, y + h - 5 - cut); c.lineTo(x + w - cut, y + h - 5); c.lineTo(x + 7, y + h - 5); c.quadraticCurveTo(x, y + h - 5, x, y + h - 12); c.lineTo(x, y + cut); };
  const made = P.has('ru_stone1'), near = WIDTHS.reduce((a, q, k) => (Math.abs(Math.log(w / q)) < Math.abs(Math.log(w / WIDTHS[a])) ? k : a), 0); if (made) { K.at(c, x + w / 2, y + h / 2 - 1, { sx: w / WIDTHS[near] }, () => P.pic(c, `ru_stone${near}`, 0, 0, 1, { face: o.bad ? '#ffc0aa' : o.good ? '#c6f0a8' : '#fdf4dc' })); if (o.bad || o.good) K.box(c, x + 0.5, y, w - 1, h - 4.5, 7, null, o.bad ? C.bad : '#3a8a34', 3); } else {
  K.box(c, x, y + 5, w, h - 5, 9, '#6f6a55', '#1f2725', 2.2); K.shape(c, face, o.bad ? '#ffc4b0' : o.good ? '#cdeeb4' : '#f7efd8', o.bad ? C.bad : o.good ? '#3a8a34' : '#1f2725', o.bad || o.good ? 3 : 2.3); K.line(c, [[x + cut + 3, y + 3.6], [x + w - 9, y + 3.6]], '#ffffff', 2);
  if (i % 4 === 1 && !o.good && !o.bad) K.puffs(c, [[x + w - 11, y + 1, 4], [x + w - 5, y + 4, 4.2]], '#6aa850', '#27502e', 1.4); }
  (o.write || K.label)(c, word, x + w / 2, y + h / 2 - 2, b.px, o.bad ? '#7a1f10' : '#1f2a26', { max: w - 10 });
  if (o.num) { K.oval(c, x + 3, y + 3, 9, 9, '#4b5c58', '#ffffff', 1.6); K.label(c, String(o.num), x + 3, y + 3.5, 12, '#ffffff'); }
}
/** Pebble, the stone guardian who sleeps on his feet. mood: 'wait' | 'glad' | 'sad' | 'sleep' | 'yum' | 'boo'. (0, 0): the middle of his foot. */
export function pebble(c, mood, blink) {
  if (P.pic(c, `ru_pebble~${blink && mood === 'wait' ? 'blink' : mood}`)) return;
  const eye = mood === 'glad' || mood === 'yum' ? '#ffd84a' : mood === 'sad' ? '#9fc4bc' : GLOW, shut = blink || mood === 'sleep';
  for (const k of [-1, 1]) { K.box(c, k * 58 - 13, -56, 26, 32, 8, '#8f8f7c', EDGE); K.box(c, k * 58 - 7, -49, 14, 18, 4, '#6d6e5e', null); }
  K.shape(c, () => { c.moveTo(-54, 0); c.lineTo(-56, -62); c.quadraticCurveTo(-54, -96, -22, -99); c.lineTo(22, -99); c.quadraticCurveTo(54, -96, 56, -62); c.lineTo(54, 0); }, '#b3b09b', EDGE, 2.8); K.shape(c, () => { c.moveTo(24, -97); c.quadraticCurveTo(54, -94, 55, -62); c.lineTo(53, -1.5); c.lineTo(38, -1.5); c.quadraticCurveTo(44, -50, 24, -97); }, '#96957f', null);
  K.shape(c, () => { const u = mood === 'sad' ? -76 : -70; c.moveTo(-46, -57); c.quadraticCurveTo(-24, u, 0, -58); c.quadraticCurveTo(24, u, 46, -57); c.lineTo(44, -67); c.quadraticCurveTo(24, -82, 0, -70); c.quadraticCurveTo(-24, -82, -44, -67); }, '#cbc8b1', EDGE, 2.2);
  for (const k of [-1, 1]) { K.oval(c, k * 24, -46, 14, 12.5, '#38433f', EDGE); if (shut) K.bend(c, [k * 24 - 9, -47], [k * 24, -40], [k * 24 + 9, -47], eye, 3.4); else if (mood === 'glad' || mood === 'yum') K.bend(c, [k * 24 - 8, -42], [k * 24, -56], [k * 24 + 8, -42], eye, 4.4); else { K.oval(c, k * 24, -46, mood === 'boo' ? 10 : 8, mood === 'boo' ? 10 : 8, eye, null); K.oval(c, k * 24 - 2.5, -49, 2.4, 2.4, '#f2fff8', null); } }
  K.poly(c, [[-5, -40], [5, -40], [8, -27], [-8, -27]], '#cbc8b1', EDGE, 2); if (mood === 'glad' || mood === 'yum') K.shape(c, () => { c.moveTo(-21, -21); c.lineTo(21, -21); c.quadraticCurveTo(15, -4, 0, -4); c.quadraticCurveTo(-15, -4, -21, -21); }, '#38433f', EDGE, 2.2); else if (mood === 'boo' || mood === 'sleep') K.oval(c, 0, -13, mood === 'boo' ? 13 : 7, mood === 'boo' ? 10 : 6, '#38433f', EDGE, 2.2); else K.bend(c, [-15, mood === 'sad' ? -9 : -15], [0, mood === 'sad' ? -19 : -8], [15, mood === 'sad' ? -9 : -15], EDGE, 3.4);
  if (mood === 'sad') { K.shape(c, () => { c.moveTo(-6, -13); c.quadraticCurveTo(0, 6, 8, -13); }, '#e58a7a', EDGE, 2); }
  K.puffs(c, [[-44, -86, 9], [-33, -95, 9], [-20, -99, 8], [-50, -75, 6]], '#6aa850', '#27502e', 2); K.flower(c, -34, -97, 0.66, '#ffd1dc'); K.line(c, [[34, -30], [40, -20], [34, -12]], '#6d6e5e', 2.2);
}
const FACES = Object.fromEntries(['wait', 'blink', 'glad', 'sad', 'sleep', 'yum', 'boo'].map((m) => [m, K.layer(180, 140, (c) => K.at(c, 90, 128, { s: 1.12 }, () => pebble(c, m === 'blink' ? 'wait' : m, m === 'blink')))]));
export const face = (c, x, y, s, mood, t) => FACES[mood === 'wait' && t % 4.3 < 0.14 ? 'blink' : mood].draw(c, x - 90 * s, y - 128 * s, s);
/** A piece of chalk. */
const chalkAt = (c, x, y, on) => K.at(c, x, y, { r: 0.24 }, () => K.box(c, -3.4, -8, 6.8, 16, 2.4, on ? '#ffffff' : 'rgba(60,50,40,.22)', on ? INK : 'rgba(60,50,40,.3)', 1.6));

// ---------------------------------------------------------------- the painter: keeps only the motion
export function painter(g, more = null) {
  const write = more && more.word, para = more ? more.para : K.para, lit2 = () => g.phase === 'do' || g.phase === 'read' || g.phase === 'name' || g.phase === 'write', firstOne = (i) => (more && Array.isArray(g.asked.first) ? g.asked.first.includes(i) : g.asked.first === i), gone = (i) => (more ? g.isUsed(i) : g.laid.includes(i));
  const halls = {}, hallOf = (hue, world) => (halls[hue + world] = halls[hue + world] || K.layer(560, 560, (c) => hall(c, hue, world))), dull = K.layer(560, 160, (c) => slab(c, false)), bright = K.layer(560, 160, (c) => slab(c, true)), fx = new K.Fx();
  let last = 0, wall = null, seen = null, room = -1, old = null, sent = false, over = false, laidWas = 0, fly = [], q = null, zoom = 0.62, frog = 0; const spot = (i) => { const b = AT.niche(i); return [b.x + b.w / 2, b.y + b.h - 11]; };
  const things = (rq) => K.layer(560, 380, (c) => rq.wall.forEach((o, i) => { const b = AT.niche(i); if (rq.world === 'paint') { K.inside(c, () => { c.rect(b.x + 5, b.y + 5, b.w - 10, b.h - 10); }, () => K.at(c, b.x + 5, b.y + 5, {}, () => { (o.L ? more.fresco : fresco)(c, o); aged(c, i); })); K.box(c, b.x + 5, b.y + 5, b.w - 10, b.h - 10, 6, null, '#6a4c2c', 2); } else (o.k === 'gift' || o.k === 'folk' ? more.thing : thing)(c, ...spot(i), o, 0, -1); }));
  /** Dust and cracks over an old picture. */
  function aged(c, i) { c.fillStyle = 'rgba(214,170,104,.2)'; c.fillRect(0, 0, 164, 92); for (const [x, y] of [[8 + chance(i) * 20, 0], [128 + chance(i + 7) * 20, 92]]) { const d = y ? -1 : 1; K.line(c, [[x, y], [x + 5, y + d * 8], [x - 1, y + d * 14], [x + 6, y + d * 21]], 'rgba(90,60,30,.55)', 1.8); } for (const [x, y, w] of [[0, 0, 13], [164, 92, 12]]) K.poly(c, x ? [[x, y], [x - w, y], [x, y - w]] : [[x, y], [x + w, y], [x, y + w]], '#c8a878', '#8a6a42', 1.6); }
  const hue = (n, rq) => (rq && rq.world === 'paint' ? 1 : n % 2 ? 0 : 2), numbers = K.layer(560, 380, (c) => { for (let i = 0; i < 6; i++) { const b = AT.niche(i); K.oval(c, b.x + 15, b.y + 15, 12, 12, '#4b5c58', '#ffffff', 2); K.label(c, String(i + 1), b.x + 15, b.y + 16, 15.5, '#ffffff'); } });
  const event = () => {
    if (g.room !== room) { old = room >= 0 && q ? { q, hue: hue(room, q), wall } : null; room = g.room; q = g.q; wall = q ? things(q) : null; laidWas = 0; fly = []; frog = 0; }
    if (g.phase === 'lay' && g.laid.length > laidWas && g.slab.length) { const b = g.slab[Math.max(0, g.cur - 1)]; if (b) fx.puff(b.x + b.w / 2, b.y + 40, 4, '#d8cfb4', 22); } laidWas = g.laid.length;
    if (g.shown && g.shown !== seen) { const s = g.shown; if (s.kind === 'lay') { for (const x of [120, 280, 430]) fx.splash(x, 136, 5, '#b9b196', 0.6); } }
    seen = g.shown; if (more) more.event(fx); if (g.phase === 'do' && !sent) { for (let i = 0; i < 6; i++) fx.sparkle(60 + i * 88, 30 + (i % 2) * 96, 5, 40, '#ffe070'); } sent = g.phase === 'do'; if (g.over && !over && g.result.goal) for (const x of [60, 500]) fx.confetti(x, 420, 22, 1.05); over = g.over;
  };
  // ---- the parts of the picture
  function gems(c, t) {
    for (let i = 0; i < S.ROOMS; i++) { const x = 34 + i * 27, m = g.marks[i], now = i === g.n && !g.over && !(g.shown && g.shown.counts), s = 8.4 + (now ? Math.sin(t * 3) * 0.7 : 0), y = 17; K.oval(c, x, y, 12, 11.5, '#7d7c69', EDGE, 2); K.poly(c, [[x, y - s], [x + s, y], [x, y + s], [x - s, y]], m ? (m > 1 ? '#ffd24a' : '#d9e2ea') : m === 0 ? '#5f625c' : now ? GLOW : '#4d6c68', EDGE, 2); if (m === 0) K.line(c, [[x - 3, 11], [x + 2, 16], [x - 2, 20], [x + 2, 25]], '#d9d6c8', 1.8); else K.line(c, [[x - 4, 16], [x - 0.5, 12.4]], 'rgba(255,255,255,.85)', 2); }
    if (more && more.strip(c, t)) return; const x = 34 + S.ROOMS * 27 + 12, m = g.marks.side; K.at(c, x, 17, {}, () => { K.shape(c, () => { c.moveTo(-10, 11); c.lineTo(-10, -2); c.quadraticCurveTo(-10, -12, 0, -12); c.quadraticCurveTo(10, -12, 10, -2); c.lineTo(10, 11); }, m ? '#ffd24a' : m === false ? '#5f625c' : '#7a5a3a', EDGE, 2); K.oval(c, 5, 1, 1.8, 1.8, m ? INK : '#ffd24a', null); });
  }
  function onSlab(c, t) {
    const lit = lit2(), { x, y, w, h } = AT.slab, bad = g.shown && g.shown.kind === 'lay' ? 1 : 0, sx = bad ? K.shake(clamp((g.shown.min > 0 ? 1.6 - g.shown.min : 1.6) / 0.7), 7) : 0;
    K.at(c, sx, 0, {}, () => {
      (lit && !(g.q && g.q.two) ? bright : dull).draw(c); gems(c, t); if (g.phase === 'door') { K.para(c, 'A side door!', 30, 34, 440, 40, { max: 28, col: '#26302c' }); K.para(c, more ? 'Two tablets and a false stone, one try, no chalk. You can only win!' : 'A long sentence, one try, no chalk. You can only win!', 30, 78, 440, 52, { max: 21, min: 16, col: '#4a5048' }); return; } if (!g.q || g.over) return; if (g.q.two) { more.tablets(c, t, bad); return; }
      if (lit) { const why = g.shown && g.shown.why, marks = why ? [why.mark] : g.helper ? S.helpMarks(g.q) : []; (more ? more.rich : richText)(c, g.solved, 28, 34, 446, 100, { max: 29, min: 18, col: g.fixed ? '#1f3d5c' : '#1d5a2a', marks, style: why ? 'glow' : 'line' }); if (!g.fixed && !why) K.tick(c, 508, 96, 13, true, clamp(g.fuse / 0.3)); return; }
      const q2 = g.q, n = g.slab.length, note = g.note; K.label(c, `${g.laid.length}/${q2.need}`, 508, 68, 18, g.laid.length > q2.need ? C.bad : '#4a5048'); if (!n) { K.label(c, 'Press a stone, or drag it here.', 32, 80, 19, '#8a8468', { align: 'left' }); }
      g.slab.forEach((b, i) => { const id = g.laid[i], s = q2.loose[id]; if (!s) return; const off = bad && g.bad === 1 ? Math.sin(t * 22 + i * 2) * 0.05 : 0, lie = bad && g.lie === i || g.asked.false === id; K.at(c, b.x + b.w / 2, b.y + b.h / 2, { r: off }, () => stone(c, { ...b, x: -b.w / 2, y: -b.h / 2 }, id, s.t, { bad: lie || note && note.bad && i === note.good, good: note && i < note.good, write })); if (note) { if (i < note.good) K.tick(c, b.x + b.w - 4, b.y + 3, 8); else if (note.bad && i === note.good) K.cross(c, b.x + b.w - 4, b.y + 3, 8); } if (lie) K.cross(c, b.x + b.w - 4, b.y + 3, 9); });
      const e = g.slab[n - 1], gap = g.held && g.held.on ? g.held.gap : g.cur; if (e) K.label(c, q2.mark, e.x + e.w + 12, e.y + 26, 26, '#26302c');
      if (gap >= 0 && !bad && (n < q2.need || g.held || g.row === 'slab')) { const at = g.slab[gap], pre = g.slab[gap - 1], cx = at && (!pre || pre.row === at.row || gap === 0) ? at.x - 3 : pre ? pre.x + pre.w + 3 : 21, cy = at && (!pre || pre.row === at.row) ? at.y : pre ? pre.y : 34; if (n || g.held) { const a = g.held || g.row === 'slab' ? 1 : 0.55 + 0.45 * Math.sin(t * 5); K.at(c, 0, 0, { a }, () => { K.line(c, [[cx, cy - 2], [cx, cy + 43]], INK, 6); K.line(c, [[cx, cy - 2], [cx, cy + 43]], C.orange, 3.4); }); } } void x; void y; void w; void h;
    }); if (!(g.q && g.q.two && g.phase === 'lay')) hearAt(c);
  }
  /** The wall with its things, moved by dx while one room makes way for the next. */
  function onWall(c, t, rq, layer, h2, dx, now) {
    K.at(c, dx, 0, {}, () => {
      hallOf(h2, rq.world).draw(c); if (layer) { const act = now && g.act && !rq.plates ? g.act : null; if (rq.gate) { more.gate(c, t, rq, act, now); return; } layer.draw(c); if (rq.world !== 'paint') rq.wall.forEach((o, i) => { if (!act || act.i !== i) live(c, ...spot(i), o, t); }); if (act) deed(c, act, rq, t, h2); }
      if (now && g.phase === 'do' && !rq.plates) { const right = g.part ? g.part.a : rq.a; numbers.draw(c); if (more && g.done1.length) for (const i of g.done1) { const b = AT.niche(i); if (!g.act || g.act.i !== i) K.tick(c, b.x + b.w - 14, b.y + 16, 12); } if (g.focus >= 0 && !g.shown) { const b = AT.niche(g.focus); K.box(c, b.x - 1, b.y - 1, b.w + 2, b.h, 10, null, C.orange, 4.4); } const s = g.shown; if (s && !s.ok && g.act && g.act.t > 1) { const b = AT.niche(right), k = 0.8 + 0.2 * Math.sin(t * 6); K.box(c, b.x - 2, b.y - 2, b.w + 4, b.h + 2, 11, null, `rgba(255,214,70,${k})`, 6); K.tick(c, b.x + b.w - 14, b.y + 16, 12); } if (s && s.ok) { const b = AT.niche(right); K.tick(c, b.x + b.w - 14, b.y + 16, 13, true, clamp((g.act.t - 0.5) / 0.3)); } }
    });
  }
  /** What the touched thing does: right things open, wrong ones play a joke. */
  function deed(c, a, rq, t, h2) {
    const [x, y] = spot(a.i), o = rq.wall[a.i], b = AT.niche(a.i), k = ease(clamp((a.t - 0.35) / 0.55)); if (rq.world === 'paint') { if (a.ok) { c.fillStyle = `rgba(255,244,170,${0.35 * Math.max(0, 1 - Math.abs(a.t - 0.8))})`; c.fillRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10); K.box(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 9, null, '#ffd24a', 5 * k); if (a.t > 0.5 && !a.fx) { a.fx = 1; fx.sparkle(x, y - 46, 12, 90, '#ffe070'); } } else { K.box(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 9, null, C.bad, 4); if (a.t < 0.9) K.at(c, K.shake(a.t / 0.9, 5), 0, {}, () => K.cross(c, x, y - 44, 24, true, clamp(a.t / 0.25))); else K.cross(c, b.x + b.w - 14, b.y + 16, 12); } return; }
    K.inside(c, () => { c.rect(b.x - 2, b.y - 1, b.w + 4, b.h + 3); }, () => hallOf(h2, rq.world).draw(c)); if (o.k === 'gift' || o.k === 'folk') { more.deed(c, a, o, x, y, t, fx); return; } const wob = !a.ok && a.t > 0.8 && a.t < 1.5 ? Math.sin(a.t * 40) * 2 : 0; thing(c, x + wob, y, o, k, t); live(c, x + wob, y, o.k === 'torch' ? { ...o, lit: false } : { ...o, sleep: o.sleep && k < 0.3 }, t); if (a.t < 0.5) return; if (a.ok) { if (!a.fx) { a.fx = 1; fx.sparkle(x, y - 48, 12, 80, '#ffe070'); if (o.k === 'statue') fx.love(x, y - 70, 5); } return; }
    const p = clamp((a.t - 0.5) / 0.7); if (o.k === 'chest') { const u = Math.min(1, p * 1.1); K.at(c, 0, 0, {}, () => K.animal(c, 'frog', x + 58 * u * (a.i % 3 === 2 ? -1 : 1), y - 24 * (1 - u) - Math.sin(u * Math.PI) * 46, 42, { t, flip: a.i % 3 === 2, shade: u >= 1 })); }
    if (!a.fx) { a.fx = 1; if (o.k === 'urn') fx.puff(x, y - 66, 16, '#cbb890', 70); if (o.k === 'lever') { fx.splash(x, y - 90, 26, '#6cc0ee', 1.1); } if (o.k === 'torch') fx.puff(x, y - 60, 16, '#8a8a90', 60); if (o.k === 'wheel') fx.puff(x, y, 9, '#d8cfb4', 60); } if (o.k === 'lever' && a.t < 1.6) { for (let i = 0; i < 7; i++) K.line(c, [[x - 40 + i * 13, b.y + 8 + ((a.t * 160 + i * 23) % 70)], [x - 40 + i * 13, b.y + 22 + ((a.t * 160 + i * 23) % 70)]], '#6cc0ee', 4); } if (o.k === 'statue' && a.t < 2.4) { K.at(c, x, b.y + 22, { s: K.pop(clamp((a.t - 0.5) / 0.25)) }, () => { K.puffs(c, [[-26, 0, 15], [0, -4, 19], [26, 0, 15]], '#ffffff'); K.label(c, 'Boo!', 0, -1, 24, C.bad); }); }
  }
  /** The children and the guardian on the floor while the wall is touched. */
  function cast(c, t) {
    const s = g.shown && g.shown.kind === 'do' ? g.shown : null, plates = g.q && g.q.plates, glad = s && s.ok, sad = s && !s.ok, up = glad ? Math.abs(Math.sin(t * 7)) * 0.25 : 0, kind = s && !plates && g.q.world !== 'paint' && s.i >= 0 ? g.q.wall[s.i].k : '';
    if (g.phase === 'do' && !plates || g.phase === 'read') { const spin = sad && kind === 'wheel' && g.act.t > 0.6 && g.act.t < 2; const a = g.act, tx = a ? spot(a.i)[0] : 0, at = a ? 250 + (clamp(tx - 34, 176, 420) - 250) * ease(clamp(a.t / 0.3)) : 250; if (a && a.t < 1.5) { const [, ty] = spot(a.i), u = ease(clamp(a.t / 0.35)) * clamp((1.5 - a.t) / 0.25), hx = at + 22, hy = 432, ex = hx + (tx - hx) * u, ey = hy + (ty - 24 - hy) * u; K.limb(c, [[hx - (ex - hx) * 0.1, hy + 14], [ex, ey]], 4, '#b98146', INK, 2); K.oval(c, ex, ey, 5, 5, '#ffd34a', INK, 2); } K.at(c, spin ? at : 0, 0, spin ? { sx: Math.cos(g.act.t * 14) } : {}, () => K.stampPerson(c, 'nam', spin ? 0 : at, 474, 96, { mood: glad ? 'glad' : sad ? 'oh' : 'think', arm: glad ? 'up' : sad ? 'cover' : 'point', hop: up })); K.stampPerson(c, 'tailor', a && at > 310 ? 262 : 410, 474, 98, { mood: glad ? 'glad' : sad ? 'sorry' : 'happy', arm: glad ? 'wave' : 'down', flip: true, hop: up * 0.6 }); }
  }
  function plates(c, t) {
    if (!g.q.plates) return; const s = g.shown && g.shown.kind === 'do' ? g.shown : null, a = g.act; g.q.plates.forEach((p, i) => { const b = AT.plate(i), me = a && a.i === i, k = me ? clamp((a.t - 0.1) / 0.5) : 0; if (me && s && s.ok && k >= 1) return; const m = me ? { x: b.x + (76 - b.w / 2 - b.x) * ease(k), y: b.y + (500 - b.y) * ease(k) } : b, z = me ? 1 - 0.55 * ease(k) : 1; let dx = 0, dy = 0; if (me && s && !s.ok && a.t > 1) { const u = clamp((a.t - 1) / 0.5); m.x = 76 + (b.x + b.w / 2 - 76) * u - b.w / 2; m.y = 500 + (b.y - 500) * u; dy = -Math.sin(u * Math.PI) * 60; }
      K.at(c, m.x + b.w / 2 + dx, m.y + b.h / 2 + dy, { s: me && s && !s.ok && a.t > 1 ? 0.45 + 0.55 * clamp((a.t - 1) / 0.5) : z, a: s && !me && i !== g.q.a ? 0.55 : 1 }, () => { const good = s && !s.ok && i === g.q.a && a.t > 1, bad = me && s && !s.ok && a.t > 1.5; K.box(c, -b.w / 2, -b.h / 2 + 5, b.w, b.h - 3, 14, '#8a5a2a', EDGE, 2.4); K.box(c, -b.w / 2, -b.h / 2, b.w, b.h - 4, 14, good ? '#ffe36e' : bad ? '#ffc4b0' : '#fff6e0', good ? '#e0a820' : bad ? C.bad : i === g.focus && !s ? C.orange : EDGE, good || bad || i === g.focus && !s ? 4 : 2.6); K.para(c, p, -b.w / 2 + 22, -b.h / 2 + 3, b.w - 30, b.h - 10, { max: 21, min: 15 }); K.badge(c, i + 1, -b.w / 2 + 12, -b.h / 2 + 12, 10.5, '#4b5c58'); if (good) K.tick(c, b.w / 2 - 6, -b.h / 2 + 4, 10); if (bad) K.cross(c, b.w / 2 - 6, -b.h / 2 + 4, 10); }); });
  }
  function bottom(c, t) {
    const s = g.shown, big = lit2() && g.phase !== 'write' && g.phase !== 'name' || g.over; zoom += ((big ? 0.86 : 0.56) - zoom) * 0.2; const eats = g.q && g.q.plates && g.act, mood = g.over ? (g.result.goal ? 'glad' : 'sleep') : s ? (s.kind === 'lay' ? 'sad' : s.ok ? (eats ? (g.act.t < 0.6 ? 'boo' : 'yum') : 'glad') : eats ? (g.act.t < 0.6 ? 'boo' : 'sad') : 'sad') : g.phase === 'do' && g.q.plates ? (t % 2.6 < 1.3 ? 'boo' : 'wait') : g.phase === 'lay' && !g.tip && g.moved > 12 && t % 9 < 6 ? 'sleep' : 'wait';
    const px = big ? 78 : 50, py = 551; K.oval(c, px, py, 74 * zoom, 8, 'rgba(20,24,20,.35)', null); face(c, px, py - (s && s.ok ? Math.abs(Math.sin(t * 8)) * 5 : 0), zoom, mood, t); if (mood === 'sleep') snore(c, px + 40 * zoom, py - 88 * zoom, t, 0.8);
    if (g.phase === 'lay') {
      const n = more ? 3 : g.chalks.length; if (more) more.extra(c, t); g.chalks.forEach((k, i) => { if (k.id === 'book') return; const b = AT.chalk(i, n), off = g.chalk < 1 || g.step.kind === 'side'; K.box(c, b.x, b.y + 4, b.w, b.h - 4, 11, '#2a332f', null); K.box(c, b.x, b.y, b.w, b.h - 5, 11, off ? '#8f9488' : '#3f5a50', EDGE, 2.4); K.keycap(c, k.key.slice(3), b.x + 15, b.y + 15, 10.5, off); for (let j = 0; j < Math.max(S.CHALK, g.chalk); j++) chalkAt(c, b.x + b.w - 11 - j * 11, b.y + 15, j < g.chalk); K.label(c, k.name, b.x + b.w / 2, b.y + 38, 15, off ? '#dcdccf' : '#ffffff', { max: b.w - 8 }); });
      const any = more ? g.sets.some((l) => l.laid.length) : g.laid.length; K.button(c, AT.lay, 'Ready!', { key: 'Space', tone: any ? 'green' : 'cream', px: 21, state: any ? 'normal' : 'off' });
    }
    const line = s ? (s.kind === 'name' ? s.line : s.kind === 'lay' ? (s.more && s.min <= 0 ? s.more : s.line) : s.why ? (g.act.t > 1.3 ? s.why.line : s.why.gag) : s.line) : g.tip ? g.tip.line : more && more.prompt() ? more.prompt() : g.phase === 'do' ? (g.q.plates ? 'Press the right answer.' : g.q.world === 'paint' ? 'Press the right picture.' : 'Press the right place on the wall.') : '';
    if (line && !g.over) { const b = big ? AT.deed : AT.card; K.bubble(c, b.x, b.y, b.w, b.h, b.x - 14, b.y + 38); para(c, line, b.x + 14, b.y + 5, b.w - (s && s.kind !== 'lay' && g.gain ? 86 : 28), b.h - 10, { max: 21, min: 15 }); if (s && s.kind !== 'lay' && g.gain) { K.at(c, b.x + b.w - 40, b.y + 33, { s: K.pop(clamp(((g.act || g.ask).t - 0.4) / 0.3)) }, () => K.label(c, `+${g.gain}`, 0, 0, 26, '#2f8a34')); } if (s && s.min <= 0 && s.t > 0.3) K.arrow(c, b.x + b.w - 14, b.y + b.h - 11, 7, 'right'); }
  }
  function floor(c, t) {
    if (g.phase !== 'lay' || !g.q) return; const near = clamp(g.moved / 0.5); g.floor.forEach((b, i) => {
      const s = g.q.loose[i], me = g.held && g.held.on && g.held.i === i; if (gone(i) || me) { K.box(c, b.x + 1, b.y + 3, b.w - 2, b.h - 6, 9, 'rgba(18,22,20,.3)', 'rgba(18,22,20,.4)', 2); if (!me) K.label(c, String(i + 1), b.x + b.w / 2, b.y + b.h / 2, 15, 'rgba(255,255,255,.55)'); return; }
      const k = ease(clamp(near * 2.2 - i * 0.12)), hint = firstOne(i), lie = g.asked.false === i; K.at(c, b.x + b.w / 2, b.y + b.h / 2 + (1 - k) * 26, { a: k, r: (chance(i + g.room * 3) - 0.5) * 0.05, s: hint ? 1 + Math.sin(t * 5) * 0.04 : 1 }, () => { if (hint) K.box(c, -b.w / 2 - 6, -b.h / 2 - 6, b.w + 12, b.h + 11, 13, 'rgba(255,226,90,.75)', '#ffffff', 2.4); stone(c, { ...b, x: -b.w / 2, y: -b.h / 2 }, i, s.t, { num: i + 1, good: hint, bad: lie, write }); if (lie) K.cross(c, b.w / 2 - 3, -b.h / 2 + 3, 9); if (g.sel === i && g.row === 'floor') K.box(c, -b.w / 2 - 3, -b.h / 2 - 3, b.w + 6, b.h + 5, 11, null, C.orange, 4); });
    });
  }
  function doors(c, t) {
    if (!P.has('ru_door')) K.box(c, 150, 160, 260, 200, 8, 'rgba(20,24,26,.35)', null); K.at(c, 280, 364, {}, () => { if (P.pic(c, 'ru_door')) { K.star(c, 0, -146, 5 + Math.sin(t * 4) * 1.6, '#fffbe0', null); return; } const f = (d) => () => { c.moveTo(-78 + d, 0); c.lineTo(-78 + d, -110); c.quadraticCurveTo(-78 + d, -186 + d, 0, -186 + d); c.quadraticCurveTo(78 - d, -186 + d, 78 - d, -110); c.lineTo(78 - d, 0); }; K.shape(c, f(0), '#a9a792', EDGE, 3); K.shape(c, f(14), '#8a5a34', EDGE, 3); for (const x of [-32, 0, 32]) K.line(c, [[x, -4], [x, -164 + Math.abs(x) * 0.5]], '#6a4224', 3); for (const y of [-120, -40]) K.box(c, -63, y, 126, 9, 2, '#4a4a54', EDGE, 2); K.oval(c, 38, -78, 7, 7, '#ffd34a'); K.star(c, 0, -146, 13 + Math.sin(t * 4), '#ffd34a'); });
    K.stampPerson(c, 'nam', 110, 408, 100, { mood: 'think', arm: 'think' }); K.stampPerson(c, 'tailor', 452, 408, 102, { mood: 'happy', arm: 'point', flip: true }); ['Go in', 'Walk on'].forEach((s, i) => { K.button(c, AT.door(i), s, { key: String(i + 1), tone: i ? 'cream' : 'green', px: 24 }); if (g.door === i) { const b = AT.door(i); K.box(c, b.x - 3, b.y - 3, b.w + 6, b.h + 5, 14, null, C.orange, 4); } });
  }
  return (c, t = 0) => {
    const dt = clamp(t - last, 0, 0.1); last = t; if (g.phase === 'start') { hallOf(2, 'hall').draw(c); return; } event(); fx.update(dt); const h2 = hue(g.room, g.q);
    if (more && g.book && more.book(c, t)) return; if (g.over) { ending(c, t); fx.draw(c); return; } if (g.phase === 'door') { side().draw(c); doors(c, t); onSlab(c, t); bottom(c, t); fx.draw(c); return; }
    const k = old ? ease(clamp(g.moved / 0.55)) : 1; if (k < 1) onWall(c, t, old.q, old.wall, old.hue, -560 * k, false); else old = null; onWall(c, t, g.q, wall, h2, 560 * (1 - k), true); onSlab(c, t); cast(c, t); floor(c, t); if (g.phase === 'do') plates(c, t); if (more) more.front(c, t); bottom(c, t); fx.draw(c); const d = g.held; if (d && d.on) { const b = g.floor[d.i]; K.at(c, d.x, d.y - 8, { r: -0.05, s: 1.08 }, () => stone(c, { ...b, x: -b.w / 2, y: -b.h / 2 }, d.i, g.q.loose[d.i].t, { write })); }
  };
  /** The room without its niches: for the side door and the end. */
  function quiet(tone, world) { return (halls['q' + tone] = halls['q' + tone] || K.layer(560, 560, (c) => { if (P.scene(c, 'rune_hall', 0, 0, 560, 560)) return; hall(c, tone, world); plainWall(c, tone); })); }
  /** The hall with the walled-up arch where the side door stands. */
  function side() { return (halls.side = halls.side || K.layer(560, 560, (c) => { if (P.scene(c, 'rune_side', 0, 0, 560, 560)) return; hall(c, 0, 'hall'); plainWall(c, 0); })); }
  function plainWall(c, tone = 0) { const [, tones, dark] = TONES[tone]; for (let j = 0; j < 6; j++) for (let i = -1; i < 7; i++) { const x = i * 92 + (j % 2) * 46, y = 144 + j * 37; K.box(c, x + 1.5, y + 1.5, 89, 34, 5, tones[Math.floor(chance(j * 9 + i + 2) * 5)], dark, 2); } }
  function ending(c, t) {
    const e = g.endT, goal = g.result.goal; if (more) { more.end(c, t, () => quiet(2, 'gate').draw(c)); return; } quiet(2, 'hall').draw(c); if (P.has('ru_torch')) for (const x of [40, 520]) flame(c, x, 116, t, 1.1); K.at(c, 0, 0, {}, () => { const f = goal ? Math.abs(Math.sin(t * 5)) * 6 : 0; K.oval(c, 280, 552, 130, 12, 'rgba(20,24,20,.35)', null); face(c, 280, 550 - f, 1.55, goal ? (e < 1 ? 'boo' : 'glad') : 'sleep', t); if (!goal) snore(c, 350, 430, t, 1.2); K.stampPerson(c, 'nam', 78, 548, 118, { mood: goal ? 'glad' : 'happy', arm: goal ? 'up' : 'wave', hop: goal ? f / 24 : 0 }); K.stampPerson(c, 'tailor', 484, 548, 120, { mood: goal ? 'glad' : 'happy', arm: 'wave', flip: true }); });
    const line = goal ? (g.side ? 'Good morning! You even opened the side door!' : 'Good morning! Did I sleep for a hundred years?') : 'Just five more minutes, please! Come back soon.'; levelEnd(c, g.levelRow, { title: `${g.right} / ${S.ROOMS}`, line, mask: levelMask(g.result), pts: g.pts, k: Math.min(3, e / 0.5), t, y: 60 });
  }
}

// ---------------------------------------------------------------- the card of the idea, the ground of the map
const WORDS1 = [['Open', 'the red', 'chest'], ['What', 'is', 'the cat', 'holding'], ['The cat', 'is', 'sleeping', 'sleeps']];
/** The upper part of a room of the game behind the card of an idea. */
export function cardWall(c, hue) { let made = false; K.inside(c, () => { c.rect(0, 0, 420, 168); }, () => { made = P.scene(c, ['rune_teal', 'rune_paint', 'rune_violet'][hue], -90, -4, 624, 624); }); return made; }
/** A small slab for the words of a card. */
export const plate = (c, x, y, w, h, lit) => { K.box(c, x, y + 4, w, h, 9, 'rgba(20,28,26,.4)', null); K.box(c, x, y, w, h, 9, lit ? '#fff3b8' : STONE, lit ? '#d9a83a' : EDGE, 2.6); };
/** The picture of the card, 420 × 168: the stones jump into their places, then the thing happens. */
export function idea(level, c, t) {
  const [back, tones, dark] = TONES[level === 3 ? 1 : 0]; if (!cardWall(c, level === 3 ? 1 : 0)) { c.fillStyle = back; c.fillRect(0, 0, 420, 168); for (let j = 0; j < 5; j++) for (let i = -1; i < 6; i++) K.box(c, i * 84 + (j % 2) * 42 + 1, j * 36 + 1, 82, 34, 4, tones[Math.floor(chance(j * 7 + i + 3) * 5)], dark, 1.8); } const w = WORDS1[level - 1], n = level === 3 ? 3 : w.length, u = t % 5.4, order = [[2, 0, 1], [2, 3, 0, 1], [3, 1, 0, 2]][level - 1], done = clamp((u - 2.6) / 0.6);
  plate(c, 14, 10, 392, 52, done > 0.2); let x = 26; const slots = w.map((s) => { const b = { x, y: 13, w: wide(s, 19), h: 46, px: 19 }; x += b.w + 7; return b; }); let fx0 = 30;
  order.forEach((i) => { const b = slots[i], from = { x: fx0, y: 114 }; fx0 += b.w + 12; const lie = level === 3 && i === 3, k = lie ? 0 : ease(clamp((u - 0.5 - i * 0.6) / 0.4)); K.at(c, 0, 0, {}, () => stone(c, { ...b, x: from.x + (b.x - from.x) * k, y: from.y + (b.y - from.y) * k - Math.sin(k * Math.PI) * 18 }, i, w[i], { bad: lie && u > 2.4, good: !lie && u > 2.6 })); if (lie && u > 2.4) K.cross(c, from.x + b.w - 4, from.y + 4, 10, true, clamp((u - 2.4) / 0.3)); }); if (n && level === 2) K.label(c, '?', slots[3].x + slots[3].w + 13, 37, 26, '#26302c');
  const show = K.pop(clamp((u - 2.2) / 0.3)); if (level === 1) { K.at(c, 226, 142, { s: show }, () => thing(c, 0, 0, thing0('chest', 'blue'), 0, t)); thing(c, 338, 156, thing0('chest', 'red'), done, t); K.stampPerson(c, 'nam', 392, 164, 74, { mood: done ? 'glad' : 'happy', arm: done ? 'up' : 'point', flip: true }); } else if (level === 2) { K.at(c, 330, 164, { s: 0.86 }, () => pebble(c, done ? 'yum' : u % 1 < 0.5 ? 'boo' : 'wait', false)); K.at(c, 246, 112, { s: show }, () => { K.box(c, -40, -19, 80, 36, 11, '#fff6e0', EDGE, 2.4); K.label(c, 'A key', 0, 0, 19); }); } else { K.box(c, 226, 70, 170, 94, 7, '#c8a878', '#3a2c26', 2.4); K.inside(c, () => { c.rect(230, 74, 162, 86); }, () => K.at(c, 230, 72, {}, () => fresco(c, S.pic('cat:sleep')))); if (done) K.box(c, 226, 70, 170, 94, 7, null, '#ffd24a', 5); }
}
const thing0 = (k, col) => ({ k, col, size: 1, lock: 'good', locks: 1, open: false });
/** The ground of the level map: the hall of the old game without its writing. */
const still = { ground: null };
export function scene(c, t) { if (!still.ground) still.ground = K.layer(560, 560, (d) => { hall(d, 0, 'none'); }); still.ground.draw(c); for (const x of [40, 520]) { if (!P.has('ru_torch')) K.poly(c, [[x - 6, 118], [x + 6, 118], [x + 3, 160], [x - 3, 160]], '#8a5a34', EDGE); flame(c, x, 116, t); } }
