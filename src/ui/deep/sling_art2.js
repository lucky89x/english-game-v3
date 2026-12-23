// (23/12) The pictures of the last levels of Archery: the round sign of the rule that turns (level 4), Smoky the dragon with his golden shields, his
// fire and the row of the forms (level 5), and the idea cards of both. The painter of the whole board is ui/deep/sling_art.js. Nothing here decides anything.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

const { INK } = K, BODY = '#52b592', DARK = '#34896c', BELLY = '#fff0b8', WING = '#f7a94e', KEPT = new Map();
const keep = (id, w, h, fn, zoom = 1.1) => { let l = KEPT.get(id); if (!l) { if (KEPT.size > 80) KEPT.clear(); l = K.layer(w, h, fn, zoom); KEPT.set(id, l); } return l; };

/** A flame that stands on (x, y), h tall. off: only its grey shadow, a place that is still empty. */
export function flame(c, x, y, h, t = 0, off = false) {
  const w = Math.sin(t * 9 + x) * 2.4, u = Math.sin(t * 13 + x * 2) * 1.6; K.at(c, x, y, { s: h / 40 }, () => { for (const [k, col] of off ? [[1, 'rgba(255,250,235,.75)']] : [[1, '#f0542c'], [0.7, '#ff9a34'], [0.4, '#ffe680']]) K.at(c, 0, 0, { s: k }, () => K.shape(c, () => { c.moveTo(0, 1); c.bezierCurveTo(-17, 1, -15, -17, -7, -22); c.quadraticCurveTo(-5, -15, -2, -15); c.bezierCurveTo(-6 + u, -27, 2 + w, -34, 3 + w * 1.6, -41); c.bezierCurveTo(6 + w, -29, 16, -23, 14, -10); c.bezierCurveTo(13, -2, 7, 1, 0, 1); }, col, k === 1 ? (off ? '#b9a98c' : INK) : null, 2)); });
}
// ---------------------------------------------------------------- the dragon
function wing(c) {      // it hangs on (8, 62), 92 x 100
  if (P.pic(c, 'rg_sm_wing', 8, 63)) return;
  K.shape(c, () => { c.moveTo(6, 66); c.quadraticCurveTo(10, 18, 62, 6); c.quadraticCurveTo(76, 4, 86, 12); c.quadraticCurveTo(72, 24, 78, 44); c.quadraticCurveTo(62, 40, 58, 60); c.quadraticCurveTo(44, 54, 38, 74); c.quadraticCurveTo(22, 66, 6, 66); }, WING, INK, 2.8);
  K.shape(c, () => { c.moveTo(12, 60); c.quadraticCurveTo(20, 26, 60, 13); c.quadraticCurveTo(40, 32, 12, 60); }, '#ffcf86', null); for (const [x, y] of [[78, 42], [58, 57], [38, 71]]) K.bend(c, [9, 62], [30, 34], [x, y], '#b8662c', 2); K.limb(c, [[8, 63], [22, 28], [62, 8]], 5, BODY, INK, 2.2); K.poly(c, [[58, 8], [66, -1], [69, 9]], BELLY, INK, 1.8);
}
function body(c) {      // 150 x 150, the middle of the belly at (86, 72)
  if (P.pic(c, 'rg_sm_body', 86, 72)) return;
  K.shape(c, () => { c.moveTo(74, 96); c.bezierCurveTo(48, 132, 14, 120, 16, 92); c.bezierCurveTo(24, 104, 42, 104, 60, 76); }, BODY, INK, 2.8); K.poly(c, [[20, 96], [2, 90], [14, 72], [27, 88]], WING, INK, 2.4); for (const [x, y, r] of [[36, 108, 0.5], [52, 98, 0.9]]) K.at(c, x, y, { r }, () => K.poly(c, [[-5, 2], [0, -8], [5, 2]], WING, INK, 1.8));
  for (const q of [-1, 1]) { K.oval(c, 86 + q * 21, 112, 14, 11, BODY, INK, 2.6); for (const u of [-6, 0, 6]) K.oval(c, 86 + q * 21 + u, 118, 2.6, 2.8, '#ffffff', INK, 1.2); } K.oval(c, 86, 72, 36, 42, BODY, INK, 2.8); K.inside(c, () => c.ellipse(86, 72, 34.6, 40.6, 0, 0, K.TAU), () => K.arc(c, 78, 64, 46, -0.7, 1.7, DARK, 9));
  K.oval(c, 85, 80, 25, 30, BELLY, null); for (let i = 0; i < 4; i++) K.bend(c, [64 + i, 64 + i * 10], [85, 69 + i * 10], [106 - i, 64 + i * 10], '#e6c36c', 1.8);
}
function head(c, mood) {      // 130 x 124, the middle of the face at (65, 70)
  const x = 65, y = 70, wide = mood === 'blow' || mood === 'glad' || mood === 'talk' || mood === 'oh', made = P.pic(c, 'rg_sm_head', x, y); if (made) for (const q of [-1, 1]) K.oval(c, x + q * 32, y + 9, 6.4, 4.2, 'rgba(240,110,96,.45)', null); else { for (const q of [-1, 1]) { K.shape(c, () => { c.moveTo(x + q * 13, y - 26); c.quadraticCurveTo(x + q * 17, y - 52, x + q * 33, y - 52); c.quadraticCurveTo(x + q * 27, y - 38, x + q * 28, y - 19); }, BELLY, INK, 2.6); K.shape(c, () => { c.moveTo(x + q * 33, y - 10); c.quadraticCurveTo(x + q * 52, y - 24, x + q * 58, y - 13); c.quadraticCurveTo(x + q * 55, y + 4, x + q * 34, y + 6); }, BODY, INK, 2.4); K.oval(c, x + q * 45, y - 7, 6, 3.6, WING, null, 1, q * -0.35); }
  for (const [u, h] of [[-9, 10], [0, 16], [9, 10]]) K.poly(c, [[x + u - 6, y - 31], [x + u, y - 34 - h], [x + u + 6, y - 31]], WING, INK, 2.2); K.oval(c, x, y, 41, 35, BODY, INK, 2.8); K.oval(c, x - 12, y - 22, 14, 5, K.lighter(BODY, 0.42), null, 1, -0.3); K.oval(c, x, y + 15, 29, 18, K.lighter(BODY, 0.36), null); for (const q of [-1, 1]) { K.oval(c, x + q * 8, y + 6, 2.6, 3.4, INK, null); K.oval(c, x + q * 32, y + 9, 6.4, 4.2, 'rgba(240,110,96,.5)', null); } }
  for (const q of [-1, 1]) { const u = x + q * 17, v = y - 9; if (mood === 'glad' || mood === 'shut') K.arc(c, u, v + (mood === 'glad' ? 4 : -2), 7, mood === 'glad' ? Math.PI * 1.08 : 0.2, mood === 'glad' ? Math.PI * 1.92 : Math.PI - 0.2, INK, 3); else { const big = mood === 'oh' ? 1.16 : 1; K.oval(c, u, v, 9.4 * big, 11 * big, '#ffffff', INK, 2.2); K.oval(c, u - 2.4, v + 1, 5 * big, 6.6 * big, '#2a1810', null); K.oval(c, u - 0.6, v - 2.4, 2.2, 2.6, '#ffffff', null); if (mood === 'sad') K.line(c, [[u - q * 8, v - 16], [u + q * 7, v - 12]], INK, 2.6); } }
  if (mood === 'blow') { K.oval(c, x - 4, y + 21, 10, 9.4, '#7a2418', INK, 2.4); K.oval(c, x - 4, y + 24, 6, 4.4, '#ffb648', null); } else if (wide) { const w = mood === 'glad' ? 14 : 8, d = mood === 'glad' ? 15 : 11; K.shape(c, () => { c.moveTo(x - w, y + 16); c.quadraticCurveTo(x, y + 19, x + w, y + 16); c.quadraticCurveTo(x + w * 0.7, y + 16 + d, x, y + 16 + d); c.quadraticCurveTo(x - w * 0.7, y + 16 + d, x - w, y + 16); }, '#8a2a20', INK, 2.2); if (mood === 'glad') K.oval(c, x, y + 28, 6.4, 3.4, '#f0827a', null); } else K.arc(c, x, y + (mood === 'sad' ? 28 : 12), 8, mood === 'sad' ? Math.PI + 0.5 : 0.45, mood === 'sad' ? -0.5 : Math.PI - 0.45, INK, 2.8);
  if (mood !== 'blow') for (const q of [-1, 1]) K.poly(c, [[x + q * 12 - 2.6, y + 18], [x + q * 12 + 2.6, y + 18], [x + q * 12, y + 24]], '#ffffff', INK, 1.4);
}
/** What he wears where he lives: flowers at the fair, a scarf in the snow, dark glasses beside the fire mountain. (0, 0) is the middle of the face. */
function wears(c, theme) {
  if (theme === 'mountain') { K.shape(c, () => { c.moveTo(-30, 26); c.quadraticCurveTo(0, 44, 30, 26); c.lineTo(33, 38); c.quadraticCurveTo(0, 58, -33, 38); }, '#e2503c', INK, 2.4); K.shape(c, () => { c.moveTo(12, 44); c.lineTo(28, 40); c.lineTo(32, 68); c.lineTo(17, 71); }, '#e2503c', INK, 2.4); for (const x of [-20, -6, 9]) K.line(c, [[x, 33 + (x === -20 ? 1 : 4)], [x - 1, 45 + (x === -20 ? 0 : 4)]], '#fff1d0', 3.4); K.line(c, [[16, 60], [30, 57]], '#fff1d0', 3.4); }
  else if (theme === 'volcano') { K.line(c, [[-39, -36], [39, -36]], INK, 5); for (const q of [-1, 1]) { K.box(c, q * 17 - 13, -45, 26, 17, 7, '#3a3550', INK, 2.4); K.line(c, [[q * 17 - 6, -41], [q * 17 - 1, -41]], '#c8b8ff', 2.4); } }
  else for (const [x, y, col] of [[-26, -29, '#f28ab0'], [-14, -36, '#ffffff'], [14, -36, '#ffffff'], [26, -29, '#f28ab0']]) { K.puffs(c, [0, 1, 2, 3, 4].map((i) => [x + Math.cos(i * K.TAU / 5) * 4, y + Math.sin(i * K.TAU / 5) * 4, 3.4]), col, INK, 1.6); K.oval(c, x, y, 2.8, 2.8, '#ffd84a', null); }
}
/** Smoky. (x, y) is the middle of his belly, s = 1: about 150 wide and 200 tall. fire: 0-5, how much of his fire is back. turn: 0-1, upside down. */
export function smoky(c, x, y, s, { t = 0, mood = 'happy', fire = 0, theme = '', turn = 0, sit = false, puff = 0 } = {}) {
  const flap = sit ? 0.2 + Math.sin(t * 1.7) * 0.03 : Math.sin(t * 6.4) * 0.3, bob = Math.sin(t * 2.2) * 1.6; K.at(c, x, y, { s, r: turn * Math.PI }, () => {
    for (const q of [-1, 1]) K.at(c, q * 24, -22, { r: q * flap, flip: q < 0 }, () => keep('wing', 96, 84, (d) => K.at(d, 2, 4, {}, () => wing(d))).draw(c, -10, -67));
    keep('body', 156, 130, (d) => body(d)).draw(c, -86, -72); const glow = 0.12 + fire * 0.1; if (fire > 0) { K.oval(c, -1, 12, 23 + Math.sin(t * 5) * 1.4, 27 + Math.sin(t * 5) * 1.4, `rgba(255,150,50,${glow})`, null); flame(c, -1, 28, 16 + fire * 4.6, t); } else { K.oval(c, -1, 14, 15, 18, 'rgba(255,255,255,.34)', null); flame(c, -1, 28, 19, t * 0.4, true); }
    for (const q of [-1, 1]) { const up = mood === 'glad'; if (P.has('rg_sm_arm')) { K.at(c, q * 29, -9, { r: q * (up ? -2.62 + Math.sin(t * 9 + q) * 0.16 : 0.22 + Math.sin(t * 2.2 + q) * 0.05), s: up ? 1 : 0.92, flip: q < 0 }, () => P.pic(c, 'rg_sm_arm')); continue; } K.limb(c, [[q * 31, -8], [q * (up ? 45 : 38), up ? -26 + Math.sin(t * 9 + q) * 4 : 8], [q * (up ? 47 : 27), up ? -38 + Math.sin(t * 9 + q) * 5 : 13]], 9, BODY, INK, 2.6); }
    K.at(c, 0, -64 + bob, { r: Math.sin(t * 1.5) * 0.035 }, () => { keep('head|' + mood, 130, 124, (d) => head(d, mood)).draw(c, -65, -70); wears(c, theme); if (puff > 0) for (let i = 0; i < 4; i++) { const k = K.clamp(puff * 1.5 - i * 0.12); if (k > 0 && k < 1) K.oval(c, -12 - k * 46 - i * 6, 18 - k * 26 - i * 5, 5 + k * 11, 5 + k * 9, `rgba(150,146,156,${0.75 * (1 - k)})`, null); } });
  });
}
/** His face in a round frame, beside the words he says. */
export function smokyFace(c, x, y, r, { t = 0, mood = 'happy', theme = '' } = {}) { K.oval(c, x, y, r, r, '#cfeaf6', INK, 2.6); K.inside(c, () => c.arc(x, y, r - 1.2, 0, K.TAU), () => K.at(c, x, y + 3, { s: r / 50 }, () => { keep('head|' + mood, 130, 124, (d) => head(d, mood)).draw(c, -65, -70); wears(c, theme); })); K.oval(c, x, y, r, r, null, INK, 2.6); }
/** The cloud he sits on while she shoots her sentences. */
export const seat = (c, x, y, s, fiery = false) => { K.cloud(c, x, y, s, fiery ? '#f0c8b8' : '#ffffff', fiery ? '#c08a84' : '#cfe0ee'); };
/** His fire on its way: from (x, y) to (u, v). k: 0-1 how far it has come. */
export function breath(c, x, y, u, v, k, t) { const n = 44; for (const [w, col] of [[1, '#f0542c'], [0.68, '#ff9a34'], [0.36, '#ffe680']]) for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q > k) break; const wob = Math.sin(t * 16 - i * 0.9) * (3 + q * 7), a = x + (u - x) * q, b = y + (v - y) * q - Math.sin(q * Math.PI) * 24 + wob * 0.5; K.oval(c, a + wob * 0.4, b, (7 + q * 21) * w, (7 + q * 18) * w, col, null); } }

// ---------------------------------------------------------------- his golden shields: the same box as a board, so an arrow meets the same places
/** state: 'fly' | 'stone' | 'hit'. In a box (w + 12) x 76; the middle of the shield is at (w / 2 + 6, 40), its round part at the left. */
function shield(c, word, w, state, D) {
  const stone = state === 'stone', y = 40, d = 6 + D, [a, b, e, ink] = stone ? ['#c9ccd2', '#a4a8b2', '#868b96', '#3c3f48'] : ['#ffe27a', '#f2b632', '#b87a1c', '#3a2408'];
  K.box(c, d, y - 15, w - D, 34, 9, e, INK, 2.4); K.box(c, d, y - 18, w - D, 34, 9, a, INK, 2.4); K.box(c, d + 4, y - 14, w - D - 8, 26, 6, stone ? '#d8dade' : '#fff6cf', b, 2); K.label(c, word, (d + D + 6 + w) / 2 - 2, y, 18.5, ink, { max: w - D * 2 - 12 });
  if (P.pic(c, stone ? 'rg_shield~stone' : 'rg_shield', d, y, D / 46)) return;
  K.oval(c, d, y, D, D, b, null); K.oval(c, d, y, D * 0.8, D * 0.8, a, null); K.oval(c, d, y, D * 0.62, D * 0.62, stone ? '#b4b8c0' : '#4a90c8', INK, 1.6); K.oval(c, d, y, D * 0.4, D * 0.4, stone ? '#d8dade' : '#ffd23c', INK, 1.4); K.oval(c, d, y, D, D, null, INK, 2.6); for (let i = 0; i < 8; i++) { const r = i * Math.PI / 4 + 0.39; K.oval(c, d + Math.cos(r) * D * 0.9, y + Math.sin(r) * D * 0.9, 1.5, 1.5, '#fff6cf', null); } K.oval(c, d - 8, y - 12, 5.4, 2.4, 'rgba(255,255,255,.85)', null, 1, -0.6);
  if (stone) for (const p of [[[d - 14, y - 12], [d - 5, y - 3], [d - 9, y + 6]], [[w - 20, y - 16], [w - 12, y - 6], [w - 18, y + 4]]]) K.line(c, p, '#6b6f7a', 2);
}
export const shieldAt = (c, b, state, x, y, o, D = 22) => K.at(c, x, y, o, () => keep(`s|${b.word}|${b.w}|${state}`, b.w + 12, 76, (d) => shield(d, b.word, b.w, state, D)).draw(c, -b.w / 2 - 6, -40));
/** Small golden wings hold a shield in the air. */
export function wings(c, b, x, y, t, sad = false) { for (const q of [-1, 1]) K.at(c, x + 10 + q * 13, y - 18, { r: q * (0.1 + Math.sin(t * 13 + b.i) * 0.34), flip: q < 0 }, () => keep('w|' + +sad, 36, 28, (d) => { K.shape(d, () => { d.moveTo(3, 24); d.quadraticCurveTo(6, 4, 32, 3); d.quadraticCurveTo(30, 11, 24, 13); d.quadraticCurveTo(25, 19, 16, 20); d.quadraticCurveTo(11, 25, 3, 24); }, sad ? '#c9ccd2' : '#fff6d2', sad ? '#6e727c' : '#a8741c', 1.6); const f = sad ? '#a4a8b2' : '#f0c04c'; K.bend(d, [7, 20], [13, 10], [27, 6.4], f, 1.7); K.bend(d, [9, 21], [16, 15], [23, 12.6], f, 1.5); K.bend(d, [10, 22], [13, 19.6], [16, 18.8], f, 1.3); }).draw(c, -3, -24)); }
/** A golden shield that breaks: two halves and splinters. k: seconds. */
export function broken(c, b, x, y, k) { for (const q of [-1, 1]) K.at(c, x + q * k * 70, y - 40 * k + 420 * k * k, { r: q * k * 2.4, a: K.clamp(1.6 - k * 1.7) }, () => K.inside(c, () => { if (q < 0) { c.moveTo(-b.w, -44); c.lineTo(4, -44); c.lineTo(-8, -10); c.lineTo(8, 6); c.lineTo(-4, 44); c.lineTo(-b.w, 44); } else { c.moveTo(b.w, -44); c.lineTo(4, -44); c.lineTo(-8, -10); c.lineTo(8, 6); c.lineTo(-4, 44); c.lineTo(b.w, 44); } }, () => shieldAt(c, b, 'fly', 0, 0, {}))); }
/** The forms she has found so far, one plate after the other; the empty one that comes next glows. o: words, n, got (how many), next, hint (the words may be read), names. */
export function formRow(c, x, y, { words, order, got, live, hint, t }) {
  const n = words.length, w = n > 2 ? 108 : 136, gap = 18; K.card(c, x, y, n * w + (n - 1) * gap + 20, 44, { r: 14, lw: 2.4, lift: 2 });
  for (let i = 0; i < n; i++) { const u = x + 10 + i * (w + gap), at = order.indexOf(i), has = at < got, now = at === got && live; if (i) K.arrow(c, u - gap / 2, y + 22, 7, order[0] > 0 ? 'left' : 'right', '#e0a13c'); K.box(c, u, y + 6, w, 32, 9, has ? '#dff6d4' : now ? '#fff0c4' : '#f3e8cf', has ? '#5a9c3c' : now ? K.C.orange : '#c8b48a', now ? 3 : 2);
    if (has) { K.label(c, words[i], u + w / 2 - 6, y + 23, 18, '#1d5a2a', { max: w - 34 }); K.tick(c, u + w - 12, y + 22, 8); } else if (hint) K.label(c, words[i], u + w / 2, y + 23, 18, '#7a5418', { max: w - 12 }); else K.label(c, ['first form', 'past form', 'third form'][i], u + w / 2, y + 23, 15, now ? '#a8580c' : '#9a8558', { max: w - 10 }); if (now) K.oval(c, u + w / 2, y + 3 + Math.sin(t * 6) * 1.5, 4, 4, K.C.orange, INK, 1.6); }
}

// ---------------------------------------------------------------- the sign of the rule that turns
/** Two arrows that run round a ball. k: 0-1 opens it. */
export function turnSign(c, x, y, r, t, k = 1) { K.at(c, x, y, { s: Math.max(0.01, K.pop(k)) * r / 30, r: t * 2.4 }, () => { K.oval(c, 0, 0, 30, 30, '#6a4fc0', INK, 3); for (const q of [0, Math.PI]) K.at(c, 0, 0, { r: q }, () => { K.arc(c, 0, 0, 17, 0.35, 2.5, '#ffffff', 6.4); K.at(c, 17 * Math.cos(0.3), 17 * Math.sin(0.3), { r: -1.2 }, () => K.poly(c, [[-1, -10], [13, 0], [-1, 10]], '#ffe36e', INK, 1.8)); }); }); }
