// (23/12, turn 144) The pictures of the last levels of Bazaar Bargain: the stand with the board of prices, the auction, the eight goods with their cloths, Layla's
// brother, the cart of the feast, the old man's secret and the palace. Only drawing; the rules are in ui/deep/bazaar.js (lateGame). What stands still is a layer.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import * as S from '../../core/deep/bazaar.js';
import { AT, painter, street, counter, place, bill, money, pencilPic, picOf, stand } from './bazaar_art.js';

const { C, INK, TEXT, clamp, ease } = K, TAU = Math.PI * 2, nameOf = (g) => (g.en === 'loaf of bread' ? 'bread' : g.en), cap = (s) => s[0].toUpperCase() + s.slice(1);
export const AT4 = {
  cell: (i) => ({ x: 10 + (i % 10) * 54, y: 356 + Math.floor(i / 10) * 49, w: 54, h: 48 }), pencil: { x: 14, y: 496, w: 128, h: 54 }, sorry: { x: 152, y: 496, w: 150, h: 54 }, go: { x: 312, y: 496, w: 234, h: 54 }, bid: (i) => ({ x: 8, y: 6 + i * 66, w: 544, h: 63 }),
};
export const AT5 = {
  good: (i) => ({ x: 10 + (i % 4) * 135, y: 206 + Math.floor(i / 4) * 91, w: 135, h: 88 }), ask: (i) => ({ x: 14 + i * 179, y: 412, w: 174, h: 72 }), cover: { x: 14, y: 496, w: 170, h: 54 }, go: { x: 196, y: 496, w: 350, h: 54 }, card: (i) => ({ x: 14 + (i % 2) * 268, y: 394 + Math.floor(i / 2) * 49, w: 264, h: 45 }),
};
export const PAGE_GO = { x: 150, y: 478, w: 260, h: 60 };
/** The secret is told once and is needed at the very end: the button comes after so many seconds, so a hammered Enter cannot skip it. */
export const PAGE_WAIT = 3.5;

// ---------------------------------------------------------------- things
function carpet(c) {
  if (P.pic(c, 'bz_carpet')) return;
  K.box(c, -46, -30, 92, 60, 3, '#b5343a', INK, 2.8); K.box(c, -39, -23, 78, 46, 2, '#e8b04a', null); K.box(c, -35, -19, 70, 38, 2, '#2f6f86', null);
  K.poly(c, [[0, -17], [24, 0], [0, 17], [-24, 0]], '#e8d8a8', null); K.poly(c, [[0, -11], [15, 0], [0, 11], [-15, 0]], '#b5343a', null); K.star(c, 0, 0, 7, '#f6d56a', null, 1, 4, 0.4); for (const x of [-29, 29]) for (const y of [-13, 13]) K.star(c, x, y, 5, '#f6d56a', null, 1, 4, 0.4);
  for (let i = 0; i < 9; i++) for (const k of [-1, 1]) K.line(c, [[k * 46, -26 + i * 6.5], [k * 53, -26 + i * 6.5]], '#f3e2b8', 2.6);
}
function drum(c) {
  if (P.pic(c, 'bz_drum')) return;
  K.shape(c, () => { c.moveTo(-32, -24); c.lineTo(32, -24); c.quadraticCurveTo(24, 6, 27, 32); c.quadraticCurveTo(0, 42, -27, 32); c.quadraticCurveTo(-24, 6, -32, -24); }, '#c0592e'); for (let i = 0; i < 5; i++) K.line(c, [[-27 + i * 11, -14], [-22 + i * 11, 26], [-16 + i * 11, -14]], '#f4dca8', 2.2);
  K.bend(c, [-27, 28], [0, 38], [27, 28], '#f0b43c', 5); K.oval(c, 0, -25, 33, 12, '#fff2d8'); K.oval(c, 0, -25, 24, 7.5, '#f3dcb4', null);
}
/** The old magic lamp of the auction. */
export function lamp(c, x, y, z, t = 0) {
  for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i / 4) % 1; K.oval(c, x + z * (0.52 + Math.sin(u * 5 + i) * 0.07), y - z * (0.22 + u * 0.62), z * (0.05 + u * 0.1), z * (0.05 + u * 0.1), `rgba(214,190,255,${0.75 * (1 - u)})`, null); }
  if (P.pic(c, 'bz_lamp', x, y, z / 100)) return;
  K.at(c, x, y, { s: z / 100 }, () => {
    K.bend(c, [-26, 4], [-62, -20], [-34, -26], INK, 11); K.bend(c, [-26, 4], [-62, -20], [-34, -26], '#e8b23c', 6);
    K.shape(c, () => { c.moveTo(-34, -6); c.quadraticCurveTo(-6, -16, 22, -8); c.quadraticCurveTo(40, -8, 54, -22); c.quadraticCurveTo(56, -2, 34, 14); c.quadraticCurveTo(12, 32, -12, 28); c.quadraticCurveTo(-36, 20, -34, -6); }, '#f2c146'); K.bend(c, [-26, 0], [-24, 16], [-8, 22], '#fff0b8', 4);
    K.shape(c, () => { c.moveTo(-18, 27); c.lineTo(14, 27); c.lineTo(22, 40); c.lineTo(-26, 40); }, '#d99a2a'); K.shape(c, () => { c.moveTo(-18, -12); c.quadraticCurveTo(-4, -34, 12, -12); }, '#e8b23c'); K.oval(c, -3, -28, 4.6, 4.6, '#d8485a', INK, 2.2); K.star(c, 6, 8, 8, '#d8485a', INK, 1.8, 4, 0.5);
  });
}
/** The cart of the feast: g.cart are the parts that are on it. */
function feastCart(c, x, y, cart, t = 0, s = 1) {
  K.at(c, x, y, { s }, () => {
    const made = P.pic(c, 'bz_cart4', 186, 0); if (!made) { for (const k of [40, 330]) { K.oval(c, k, 40, 14, 14, '#8a5426', INK, 2.6); K.oval(c, k, 40, 4, 4, '#f0bc52', INK, 1.6); } K.box(c, 0, 18, 372, 15, 4, '#b67c3c'); }
    for (let i = 0; i < 4; i++) { const q = cart[i], u = 4 + i * 92; if (!made) K.box(c, u, -26, 88, 46, 7, q ? '#ffe9b8' : 'rgba(255,240,205,.62)', '#8a5a2c', 2.2); if (!q) { K.label(c, String(i + 1), u + 44, -2, 22, '#9a6a2e'); continue; }
      const l = Object.entries(q.want), z = l.length > 1 ? 34 : 38; l.forEach(([id, n], k) => { const v = u + 44 + (k - (l.length - 1) / 2) * 42; K.item(c, picOf(id), v - 4, -4, z); K.badge(c, n, v + 13, 9, 8.5, C.orange); }); }
  });
}
function ware(c, w, x, y, z, g) {
  if (w.pic === '*cart') { feastCart(c, x - 75, y + 8, g.cart, 0, 0.4); return; } if (w.pic === '*carpet') { K.at(c, x, y, { s: z / 100 }, () => carpet(c)); return; } if (w.pic === '*drum') { K.at(c, x, y, { s: z / 100 }, () => drum(c)); return; } K.item(c, w.pic, x, y, z);
}
/** A cloth over a thing that cannot be it. */
function cloth(c, x, y, w, h, i, k = 1) {
  const col = ['#7a5ab0', '#2f8a90', '#c8506a', '#4a86c0'][i % 4]; K.at(c, x, y - (1 - k) * 40, { a: clamp(k * 2) }, () => {
    if (P.has('bz_cloth')) { c.scale(w / 62, h / 62); P.pic(c, 'bz_cloth', 0, 0, 1, { col }); return; }
    K.shape(c, () => { c.moveTo(-w * 0.32, -h * 0.42); c.quadraticCurveTo(0, -h * 0.62, w * 0.32, -h * 0.42); c.quadraticCurveTo(w * 0.42, 0, w * 0.5, h * 0.46); for (let q = 0; q < 4; q++) c.quadraticCurveTo(w * (0.5 - (q + 0.5) * 0.25), h * (q % 2 ? 0.38 : 0.6), w * (0.5 - (q + 1) * 0.25), h * 0.46); c.quadraticCurveTo(-w * 0.42, 0, -w * 0.32, -h * 0.42); }, col);
    K.bend(c, [-w * 0.18, -h * 0.4], [-w * 0.2, 0], [-w * 0.3, h * 0.36], K.lighter(col, 0.4), 2.6); K.bend(c, [w * 0.14, -h * 0.42], [w * 0.18, 0], [w * 0.22, h * 0.36], K.darker(col, 0.25), 2.6); K.star(c, 0, 0, 7, '#f6d56a', null, 1, 4, 0.4); });
}

// ---------------------------------------------------------------- the boards
export function latePainter(g) {
  P.want('b_bazaar');
  const base = g.level === 6 ? painter(g) : null, back = K.layer(560, 240, (c) => street(c)), desk = K.layer(560, 356, (c) => { c.translate(0, -204); counter(c); }), fx = new K.Fx(), A = { last: 0, sh: null, shT: 0, q: null, qT: 0, phase: '', phT: 0, over: false, coins: [], page: -1 };
  const stills = {}, still = (c, id, w, h, x, y, key, paint) => { const o = stills[id] || (stills[id] = { key: null, l: K.layer(w, h, (d) => { d.translate(-x, -y); o.paint(d); }) }); if (o.key !== key) { const old = o.key; o.key = key; o.paint = paint; if (old !== null) o.l.redraw(); } o.l.draw(c, x, y); };
  const BUY = { x: 74, y: 262, h: 196 };
  function follow(t) {
    const dt = clamp(t - A.last, 0, 0.1); A.last = t; fx.update(dt); if (g.q !== A.q) { A.q = g.q; A.qT = 0; } if (g.phase !== A.phase) { A.phase = g.phase; A.phT = 0; } A.qT += dt; A.phT += dt;
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; if (A.sh && A.sh.ok) { if (A.sh.phase === 'auction') fx.sparkle(130, 282, 16, 120, '#ffd24a'); else if (A.sh.phase === 'price' && A.sh.deal) fx.sparkle(500, 262, 12, 60, '#ffd24a'); else if (A.sh.phase !== 'price') { fx.sparkle(110, 140, 10, 60, '#ffd24a'); fx.love(100, 130, 3); } } } A.shT += dt;
    if (g.phase === 'palace' && g.page !== A.page) { A.page = g.page; if (g.page === 1 && g.skill) { fx.love(280, 250, 6); for (const x of [40, 520]) fx.confetti(x, 330, 18, 0.8); } } A.over = g.over;
  }
  const bubble = (c, s, tone = 'paper', { x = 150, y = 150, w = 400, h = 48, tip = [126, 168], look = '' } = {}) => K.at(c, tip[0], tip[1], { s: Math.max(0.05, K.pop(clamp((g.shown ? A.shT : 1) / 0.22))) }, () => K.at(c, -tip[0], -tip[1], {}, () => { K.bubble(c, x, y, w, h, tip[0], tip[1], { tone }); if (look) K.stampPortrait(c, look, x + 27, y + h / 2, 19, {}); K.para(c, s, x + (look ? 50 : 8), y + 2, w - (look ? 58 : 16), h - 4, { max: 19, min: 15, col: tone === 'good' ? '#145a28' : TEXT }); }));
  /** The card with the words of the customer. */
  function order(c, name, s, marks, hot) { still(c, 'order', 440, 142, 120, 4, `${name}|${s}|${marks}|${hot}`, (d) => { K.card(d, 148, 10, 404, 132, { tone: 'paper' }); K.poly(d, [[151, 84], [122, 100], [151, 106]], '#fffbea', null); K.line(d, [[149, 84], [121, 100], [149, 107]], '#6a4420', 2.8); K.label(d, name, 164, 31, 16, '#8a5a24', { align: 'left', max: 300 }); richText(d, s, 164, 50, 376, 86, { max: 22, min: 15, marks, style: hot ? 'glow' : 'line' }); hearAt(d); }); }
  function buyer(c, t) {
    const sh = g.shown, k = ease(clamp(A.qT / 0.5)), leaves = sh && sh.last && (sh.ok || g.turn + 1 >= g.talk.length || sh.phase !== 'price'), gone = leaves ? ease(clamp((A.shT - (sh.ok ? 1.2 : 4.4)) / 0.35)) : 0, big = sh && ['high', 'loss'].includes(sh.kind), x = BUY.x - (1 - k) * 150 - gone * 170;
    K.person(c, g.face, x, BUY.y, g.face === 'chef' ? 176 : BUY.h, { mood: sh ? (sh.ok ? (sh.away ? 'sorry' : 'glad') : big ? 'oh' : sh.kind === 'less' ? 'glad' : 'sorry') : A.qT < 3 ? 'talk' : 'happy', arm: sh ? (sh.ok ? (sh.away ? 'wave' : 'up') : big ? 'stop' : 'think') : A.qT < 2.2 ? 'wave' : 'down', t, walk: k < 1 || (gone > 0 && gone < 1) ? 1 : 0, flip: gone > 0, shade: false, hop: sh && sh.ok && !sh.away ? Math.abs(Math.sin(A.shT * 8)) * 0.12 : 0 });
  }
  function queue(c, t) { const n = Math.min(5, S.TASKS - g.n - 1); for (let i = n - 1; i >= 0; i--) K.stampPerson(c, ['hassan', 'woman', 'farmer', 'grandma', 'man'][(i + g.n) % 5], 186 + i * 74, 203, 54, { hop: Math.max(0, Math.sin(t * 1.7 + i * 2.1) - 0.93) * 1.6, flip: i % 2 > 0 }); }
  const dots = (c) => K.steps(c, 14, 14, Array.from({ length: S.TASKS }, (_, i) => g.marks[i] || (i === g.n && !g.step.extra && !g.step.trial && ['hag', 'riddle', 'feastlow', 'feastsell'].includes(g.step.kind) ? 'now' : '')), 16, 5);
  const said = (c) => { const sh = g.shown; if (sh) bubble(c, sh.line, sh.ok && !sh.away ? 'good' : 'paper', sh.by === 'layla' ? { look: 'amina', x: 164, w: 386, tip: [156, 192] } : {}); else if (g.tip) bubble(c, g.tip.line, 'sun'); };
  function gain(c, sh, y = 306) { const k = K.pop(clamp((A.shT - 0.25) / 0.3)); if (!sh.gain || k <= 0.02) return; K.at(c, 280, y, { s: k }, () => { K.card(c, -86, -33, 172, 64, { tone: 'good', r: 18 }); K.label(c, `+${sh.gain}`, 0, sh.smart ? -9 : 0, sh.smart ? 26 : 32, '#145a28'); if (sh.smart) K.label(c, 'Hỏi rất khéo!', 0, 15, 16, '#145a28'); }); }
  /** The twenty numbers; the red ones are less than Layla paid, the last one is the price on the tag. */
  function numbers(c, hi, paid) {
    const lo = Math.max(1, hi - S.CELLS + 1); K.box(c, 5, 350, 550, 106, 10, '#6e3a26'); for (let i = 0; i < S.CELLS; i++) { const v = lo + i, b = AT4.cell(i), off = v > hi, red = v < paid; K.box(c, b.x + 2, b.y + 1.5, b.w - 4, b.h - 4, 8, off ? '#8a5a40' : red ? '#ffc4b0' : '#fff6da', off ? '#6e3a26' : red ? '#a83a28' : '#8a5a2c', 2); if (off) continue; K.label(c, String(v), b.x + b.w / 2, b.y + (red || (v === hi && paid) ? 18 : 23), 21, red ? '#8a2a18' : TEXT); if (red) K.line(c, [[b.x + 19, b.y + 35], [b.x + 35, b.y + 35]], '#a83a28', 3.4); if (v === hi && paid) K.label(c, 'tag', b.x + b.w / 2, b.y + 36, 15, '#a85a10'); }
  }
  const spot = (v, hi) => { const b = AT4.cell(v - Math.max(1, hi - S.CELLS + 1)); return b; };
  const frame = (c, b, col = C.orange, lw = 4) => K.box(c, b.x + 1, b.y + 0.5, b.w - 2, b.h - 2, 9, null, col, lw);
  function marksOn(c, hi, right = 0) {
    const lo = Math.max(1, hi - S.CELLS + 1);
    if (g.from >= lo && !g.shown) { const b = spot(g.from, hi); pencilPic(c, b.x + 43, b.y + 9, 0.72); }
    if (g.from && g.price && g.from !== g.price && !g.shown) { const a = Math.max(lo, Math.min(g.from, g.price)), z = Math.max(g.from, g.price); for (let v = a; v < z; v++) { const p = spot(v, hi), q = spot(v + 1, hi); if (p.y === q.y) K.arc(c, p.x + p.w, p.y + 7, 11, Math.PI, TAU, C.blue, 2.6); } }
    if (g.price >= lo) frame(c, spot(g.price, hi)); if (right) { const b = spot(right, hi); frame(c, b, C.good, 4.6); K.tick(c, b.x + 45, b.y + 8, 11, true, clamp((A.shT - 1.2) / 0.3)); }
  }
  const strip = (c, s, tone = 'paper') => { K.box(c, 14, 460, 532, 31, 9, tone === 'good' ? '#e9f7dc' : '#fff6da', tone === 'good' ? '#4f8a3a' : '#8a5a2c', 2.2); K.para(c, s, 22, 460, 516, 31, { max: 17, min: 15, col: tone === 'good' ? '#145a28' : TEXT }); };
  function priceHands(c, goText, on, sorry) {
    K.button(c, AT4.pencil, '', { tone: 'sun', key: '' }); pencilPic(c, AT4.pencil.x + 26, AT4.pencil.y + 25, 1.05); K.label(c, 'Đếm', AT4.pencil.x + 68, AT4.pencil.y + 25, 17); K.keycap(c, 'P', AT4.pencil.x + 106, AT4.pencil.y + 25, 10);
    if (sorry) K.button(c, AT4.sorry, 'Sorry!', { key: 'S', tone: 'pink', px: 22 }); K.button(c, sorry ? AT4.go : AT4.go, goText, { key: 'Enter', tone: 'green', px: 21, state: on ? 'normal' : 'off' });
  }
  const fromTo = () => { const d = g.price - g.from; return !g.price || !d ? `Bút chì đứng ở ${g.from}: con đi tới hoặc lùi, nó đếm giúp.` : `${g.from} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${g.price}`; };
  /** The jar with the gold that was won. */
  function jar(c, x, y, n) { K.shadow(c, x, y + 36, 34, 6, 0.25); const trace = () => { c.moveTo(x - 24, y - 26); c.quadraticCurveTo(x - 38, y - 10, x - 34, y + 20); c.quadraticCurveTo(x - 30, y + 36, x, y + 36); c.quadraticCurveTo(x + 30, y + 36, x + 34, y + 20); c.quadraticCurveTo(x + 38, y - 10, x + 24, y - 26); }; const made = P.pic(c, 'bz_jar', x, y); if (!made) K.shape(c, trace, '#d8eef0'); K.inside(c, trace, () => { const m = Math.min(26, n); for (let i = 0; i < m; i++) money(c, 0, x - (made ? 23 : 24) + (i % 5) * (made ? 10.4 : 12) + (Math.floor(i / 5) % 2) * 5, y + (made ? 23 : 28) - Math.floor(i / 5) * 9, 8.5); }); if (made) { P.pic(c, 'bz_jar~front', x, y); return; } K.shape(c, trace, null); K.bend(c, [x - 25, y - 6], [x - 28, y + 8], [x - 24, y + 22], '#ffffff', 3); K.box(c, x - 28, y - 36, 56, 12, 5, '#c98f52'); }
  function priceBoard(c, t) {
    const q = g.q, sh = g.shown, tag = q.tag, right = sh && !sh.ok && sh.last && A.shT > 1.2 ? (q.low ? 0 : q.max) : sh && sh.ok && sh.deal ? q.max : 0;
    still(c, 'stand', 560, 356, 0, 204, `${g.ware.en}|${tag}|${q.paid}|${g.jar}|${g.cart.length}`, (d) => {
      desk.draw(d, 0, 204); K.shadow(d, 92, 336, 76, 9, 0.3); if (!stand(d, 92, 338, '#7a5ab0', 1.92)) { K.box(d, 22, 298, 140, 40, 6, '#c98f52'); K.shape(d, () => { d.moveTo(14, 294); d.lineTo(170, 294); d.lineTo(164, 312); for (let k = 0; k < 6; k++) d.quadraticCurveTo(164 - (k + 0.5) * 24, 326, 164 - (k + 1) * 24, 312); }, '#7a5ab0'); K.line(d, [[24, 301], [160, 301]], '#f6d56a', 2.4); } ware(d, g.ware, 92, 251, 88, g);
      K.at(d, 92, 332, {}, () => { d.font = '800 16px sans-serif'; const w = Math.max(70, d.measureText(g.ware.en).width + 22); K.box(d, -w / 2, -12, w, 25, 7, '#fffaec', INK, 2.2); K.label(d, g.ware.en, 0, 1, 16, '#5a3410'); });
      K.at(d, 230, 246, { r: -0.03 }, () => { if (!P.pic(d, 'bz_tag', 0, 0)) { K.poly(d, [[-54, -26], [40, -26], [58, 0], [40, 26], [-54, 26]], '#ffe28a', INK, 2.6); K.oval(d, 44, 0, 4.4, 4.4, '#c58a4e', INK, 2); } K.label(d, 'The price', -10, -12, 15, '#8a5a10'); K.label(d, String(tag), -22, 10, 26); money(d, 0, 10, 10, 10); });
      K.box(d, 178, 288, 118, 48, 6, '#ffe0d2', '#a83a28', 2.2); K.label(d, 'Layla paid', 237, 301, 15, '#8a2a18'); K.label(d, String(q.paid), 226, 322, 22, '#8a2a18'); money(d, 0, 254, 322, 9); if (g.level === 4) { jar(d, 500, 270, g.jar); K.label(d, `Lãi ${g.jar}`, 500, 322, 16, '#fff6da'); }
      numbers(d, tag, q.paid);
    });
    // what the child says
    const v = sh && right ? right : g.price, wide = g.level === 6; K.at(c, wide ? 424 : 378, 276, {}, () => { K.card(c, -70, -58, 140, 112, { tone: right ? 'good' : 'sun', r: 16 }); K.label(c, right && sh && !sh.ok ? 'Layla: like this' : 'You say', 0, -38, 16, '#7a4a14'); K.label(c, sh && sh.said === 0 || sh && sh.ok && !sh.deal ? 'Sorry!' : v ? String(v) : g.typed ? `${g.typed}…` : '?', v ? -14 : 0, -4, sh && (sh.said === 0 || sh.ok && !sh.deal) && !right ? 30 : 38, right ? '#145a28' : TEXT); if (v) { money(c, 0, 28, -4, 15); const w = v - q.paid; K.label(c, w > 0 ? `${w} for Layla` : w < 0 ? `${-w} lost` : 'nothing won', 0, 32, 16, w > 0 ? '#145a28' : '#a83a28'); } });
    marksOn(c, tag, right);
    if (sh && !sh.ok && sh.last && A.shT > 1.2) strip(c, (q.low ? `Layla: he can pay ${q.sum === String(q.max) ? q.max : `${q.sum}${/half/.test(q.sum) ? ' is' : ' ='} ${q.max}`}. I paid ${q.paid}, so we say "Sorry!"` : `Layla: ${q.sum === String(q.max) ? `${q.max} gold is all he has for it.` : `${q.sum}${/half/.test(q.sum) ? ' is' : ' ='} ${q.max}. That is the most he can pay.`}`).replace('he ', SHE.includes(g.face) ? 'she ' : 'he '), 'good'); else if (!sh && g.from) strip(c, fromTo()); else if (!sh) strip(c, `What is the most ${SHE.includes(g.face) ? 'she' : 'he'} can pay? ${g.step.trial || (g.level === 4 && g.n < 2) ? 'Say that price!' : 'Is it enough for Layla?'}`);
    if (sh && sh.ok) gain(c, sh, 408); if (sh && sh.ok && sh.deal) for (let i = 0; i < 5; i++) { const u = ease(clamp((A.shT - i * 0.07) / 0.6)); if (u > 0 && u < 1) money(c, 0, 110 + 385 * u, 180 + 70 * u - Math.sin(u * Math.PI) * 60, 10); }
    if (sh && sh.last) return; still(c, 'hands', 560, 66, 0, 494, `${g.price}`, (d) => priceHands(d, g.price ? `${g.price} gold!` : 'My price', g.price > 0, true));
  }
  const SHE = ['woman', 'mum', 'grandma', 'queen'];
  function auctionBoard(c, t) {
    const q = g.q, sh = g.shown, show = sh && A.shT > 0.8; still(c, 'auction', 560, 560, 0, 0, `${q.bids[0].text}`, (d) => { back.draw(d); desk.draw(d, 0, 204);
      K.shadow(d, 130, 338, 100, 10, 0.3); if (!stand(d, 130, 342, '#8a2040', 2.18)) { K.box(d, 50, 300, 160, 40, 6, '#c98f52'); K.shape(d, () => { d.moveTo(40, 296); d.lineTo(220, 296); d.lineTo(212, 316); for (let k = 0; k < 7; k++) d.quadraticCurveTo(212 - (k + 0.5) * 23.4, 330, 212 - (k + 1) * 23.4, 316); }, '#8a2040'); K.line(d, [[52, 304], [208, 304]], '#f6d56a', 2.6); } K.label(d, 'The magic lamp', 130, 331, 16, '#fff6da', { halo: '#6e3a26' }); numbers(d, 20, 0); });
    q.bids.forEach((b, i) => { const r = AT4.bid(i), on = g.who === i, best = show && i === q.best, name = cap(S.BIDDERS[b.who]); still(c, `bid${i}`, 560, 68, 0, r.y - 2, `${b.text}|${on}|${best}|${show}`, (d) => { K.card(d, r.x, r.y, r.w, r.h, { tone: best ? 'good' : on ? 'sun' : 'paper', r: 13, lift: 3 }); K.stampPortrait(d, b.who, r.x + 64, r.y + 31, 25, { mood: best ? 'glad' : 'happy' }); K.keycap(d, ['Z', 'X', 'C'][i], r.x + 20, r.y + 31, 11); K.label(d, name, r.x + 100, r.y + 14, 15, '#8a5a24', { align: 'left' }); K.para(d, b.text, r.x + 98, r.y + 22, (show ? 334 : i ? 432 : 366), 38, { max: 19, min: 15, align: 'left' }); if (show) K.label(d, `${b.sum === String(b.v) ? '' : `${b.sum} = `}${b.v}`, r.x + 490, r.y + 34, 17, best ? '#145a28' : '#8a5a24'); if (on) K.box(d, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 12, null, C.orange, 4); if (!i && !show) hearAt(d, 14); }); });
    lamp(c, 122, 262, 92, t); const w = g.who >= 0 ? q.bids[g.who].who : ''; K.card(c, 254, 214, 292, 122, { tone: 'paper', r: 16 }); K.label(c, 'Sold to…', 400, 232, 17, '#7a4a14'); if (w) { K.stampPortrait(c, w, 298, 280, 27, { mood: 'happy' }); K.label(c, cap(S.BIDDERS[w]), 334, 268, 18, TEXT, { align: 'left', max: 200 }); } else { K.oval(c, 298, 280, 26, 26, '#fff6da', '#c4a878', 2.6); K.label(c, '?', 298, 281, 26, '#c4a878'); }
    K.label(c, g.price ? `for ${g.price} gold` : g.typed ? `for ${g.typed}…` : 'for ? gold', 334, 294, 22, g.price ? TEXT : '#a8844c', { align: 'left' });
    const right = show && !sh.ok ? q.max : sh && sh.ok ? q.max : 0; marksOn(c, 20, right); if (sh) { const by = sh.res.who; K.at(c, 280, 476, { s: K.pop(clamp(A.shT / 0.22)) + 0.01 }, () => { K.card(c, -262, -16, 524, 74, { tone: sh.ok ? 'good' : 'paper', r: 14 }); K.stampPortrait(c, sh.ok ? q.bids[q.best].who : by === 'layla' ? 'amina' : by, -230, 21, 24, { mood: sh.ok ? 'glad' : 'calm' }); K.para(c, sh.line, -196, -13, sh.gain ? 340 : 440, 68, { max: 21, min: 16, col: sh.ok ? '#145a28' : TEXT }); if (sh.gain) K.label(c, `+${sh.gain}`, 206, 21, 30, '#145a28'); }); return; }
    if (g.tip) strip(c, g.tip.line); else if (g.from) strip(c, fromTo()); else strip(c, 'Three people want it. Who can pay the most, and how much is that?');
    still(c, 'hands', 560, 66, 0, 494, `auction|${g.price}|${g.who}`, (d) => priceHands(d, 'Sold!', g.price > 0 && g.who >= 0, false));
  }
  /** The eight goods in two rows. */
  function stall(c, i, gd) { const b = AT5.good(i); K.box(c, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 10, '#ffe9b8', '#8a5a2c', 2.2); K.oval(c, b.x + 40, b.y + 74, 30, 6, 'rgba(120,70,10,.22)', null); K.item(c, picOf(gd.en), b.x + 40, b.y + 45, 58); K.keycap(c, String(i + 1), b.x + 17, b.y + 17, 9.5); K.label(c, nameOf(gd), b.x + 98, b.y + 32, 16.5, '#5a3410', { max: 64 }); K.label(c, String(gd.price), b.x + 90, b.y + 60, 22); money(c, 0, b.x + 112, b.y + 60, 9); }
  const goods = (c) => still(c, 'goods', 560, 356, 0, 204, `${g.phase}|${g.shelf.map((x) => x.en)}`, (d) => { desk.draw(d, 0, 204); d.fillStyle = 'rgba(90,40,16,.35)'; d.fillRect(0, 388, 560, 4); g.shelf.forEach((x, i) => stall(d, i, x)); });
  function coversOn(c) {
    const q = g.q, sh = g.shown; let list = [...g.covers]; if (sh && !sh.ok && sh.last && g.phase === 'riddle') { list = []; const n = Math.floor((A.shT - 0.6) / 1); if (n >= 0) for (const x of g.shelf) if (q.clues.slice(0, n + 1).some((k) => k.test(x) !== true)) list.push(x.en); if (A.shT > 2.7) for (const x of q.fits) if (x !== q.want) list.push(x); }
    for (const id of list) { const i = g.shelf.findIndex((x) => x.en === id), b = AT5.good(i); if (i >= 0) { K.box(c, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 10, 'rgba(90,50,20,.34)', null); cloth(c, b.x + 40, b.y + 46, 62, 62, i); } }
  }
  function riddleBoard(c, t) {
    const q = g.q, sh = g.shown; goods(c); coversOn(c); if (g.choice >= 0 && !(sh && sh.last && !sh.ok)) { const b = AT5.good(g.choice); K.box(c, b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3, 11, null, C.orange, 4.4); }
    if (sh && !sh.ok && sh.last && A.shT > 2.7) { const b = AT5.good(g.shelf.findIndex((x) => x.en === q.want)); K.box(c, b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3, 11, null, C.good, 5); K.tick(c, b.x + 124, b.y + 9, 12, true, clamp((A.shT - 2.7) / 0.3)); } if (sh && !sh.ok && !sh.last && sh.bad) { const b = AT5.good(g.shelf.findIndex((x) => x.en === sh.bad)); K.cross(c, b.x + 124, b.y + 9, 12, true, clamp(A.shT / 0.3)); }
    if (sh && sh.ok) { const b = AT5.good(g.shelf.findIndex((x) => x.en === sh.found)), u = ease(clamp(A.shT / 0.6)); if (u < 1) K.stamp(c, picOf(sh.found), b.x + 40 + (BUY.x + 40 - b.x - 40) * u, b.y + 45 + (150 - b.y - 45) * u - Math.sin(u * Math.PI) * 40, 50, { r: u * 3 }); gain(c, sh, 446); return; }
    if (sh && sh.last) { still(c, 'why', 560, 70, 0, 404, 'why|' + q.want, (d) => { K.card(d, 60, 412, 440, 52, { tone: 'good', r: 14 }); const e = q.asks.find((x) => x.good); K.para(d, e ? `Layla asks: "${e.q}" "${e.a}" So it's the ${nameOf(S.good(q.want))}!` : `Layla: it can only be the ${nameOf(S.good(q.want))}.`, 68, 413, 424, 50, { max: 19, min: 15, col: '#145a28' }); }); return; }
    if (q.asks.length) still(c, 'asks', 560, 96, 0, 392, `${q.text}|${g.asked}`, (d) => { K.label(d, 'Con có thể hỏi khách:', 280, 402, 15, '#fff2c8', { weight: 700 }); q.asks.forEach((e, i) => { const b = AT5.ask(i), on = g.asked.includes(i); K.button(d, b, '', { tone: on ? 'stone' : 'cream', r: 12 }); K.keycap(d, ['Z', 'X', 'C'][i], b.x + 16, b.y + 16, 9.5); K.para(d, e.q, b.x + 28, b.y + 4, b.w - 34, on ? 30 : 58, { max: on ? 15 : 18, min: 15, col: TEXT }); if (on) K.para(d, e.a, b.x + 6, b.y + 34, b.w - 12, 30, { max: 16, min: 15, col: '#145a28' }); }); });
    else still(c, 'asks', 560, 96, 0, 392, 'no', (d) => { K.box(d, 60, 414, 440, 54, 12, 'rgba(255,246,218,.92)', '#8a5a2c', 2); K.para(d, 'Chỉ một món khớp với cả câu. Món nào không đúng thì con che lại.', 72, 416, 416, 50, { max: 17, min: 15, col: '#6a4420' }); });
    const x = g.shelf[g.choice], cov = x && g.covers.includes(x.en); still(c, 'hands', 560, 66, 0, 494, `${x ? x.en : ''}|${cov}|riddle`, (d) => { K.button(d, AT5.cover, cov ? 'Bỏ khăn' : 'Che lại', { key: 'Space', tone: 'purple', px: 19, state: x ? 'normal' : 'off' }); K.button(d, AT5.go, x ? `Is it the ${nameOf(x)}?` : 'Is it this one?', { key: 'Enter', tone: 'green', px: 21, state: x ? 'normal' : 'off' }); });
  }
  function tellBoard(c, t) {
    const q = g.q, sh = g.shown, res = sh && sh.res, u = sh ? A.shT : 0; goods(c); K.stampPerson(c, 'amina', 66, 262, 178, { mood: sh ? (sh.ok ? 'glad' : 'oh') : 'talk', arm: sh && sh.ok ? 'up' : 'point' }); desk.draw(c, 0, 204); goods(c);
    still(c, 'order', 440, 142, 120, 4, `tell|${q.want}|${q.text}`, (d) => { K.card(d, 148, 10, 404, 132, { tone: 'paper' }); K.poly(d, [[151, 84], [122, 100], [151, 106]], '#fffbea', null); K.line(d, [[149, 84], [121, 100], [149, 107]], '#6a4420', 2.8); K.label(d, 'Layla needs your help', 164, 31, 16, '#8a5a24', { align: 'left', max: 300 }); K.oval(d, 206, 92, 40, 40, '#fff1c4', '#e0a83a', 3); K.item(d, picOf(q.want), 206, 90, 58); K.para(d, q.text, 254, 48, 290, 88, { max: 18, min: 15, align: 'left' }); hearAt(d); });
    // the brother runs away and comes back with something
    const x = !sh ? 512 : u < 0.5 ? 512 + u * 140 : u < 1.1 ? 582 : 582 - Math.min(1, (u - 1.1) / 0.6) * 90; K.person(c, 'ben', x, 203, 58, { arm: sh && u > 1.1 && res.got ? 'up' : sh ? 'down' : 'hips', mood: sh && u > 1.1 ? 'glad' : 'happy', t, walk: sh && (u < 0.5 || (u > 1.1 && u < 1.7)) ? 1 : 0, flip: !(sh && u < 0.5) }); if (sh && u > 1.1 && res.got) K.stamp(c, picOf(res.got), x - 18, 146, 42);
    q.cards.forEach((k, i) => { const on = g.picks.includes(i), good = sh && !sh.ok && u > 2 && q.right.includes(i), b = AT5.card(i); still(c, `card${i}`, 276, 54, b.x - 4, b.y - 3, `${k.words}|${on}|${good}`, (d) => { K.button(d, b, '', { tone: on ? 'sun' : 'cream', r: 11 }); K.keycap(d, String(i + 1), b.x + 18, b.y + 20, 10); K.para(d, k.words, b.x + 32, b.y + 1, b.w - 38, b.h - 6, { max: 18, min: 15 }); if (on) K.box(d, b.x + 1, b.y + 1, b.w - 2, b.h - 6, 11, null, C.orange, 4); if (good) K.tick(d, b.x + 18, b.y + 20, 12.5); }); });
    if (sh) { if (u > 1.3) bubble(c, sh.line, sh.ok ? 'good' : 'paper', { x: 150, y: 150, w: 316, h: 48, tip: [486, 172] }); if (sh.ok && u > 1.3) gain(c, sh, 516); if (!sh.ok && u > 2) { K.box(c, 14, 493, 532, 60, 12, '#e9f7dc', '#4f8a3a', 2.2); K.para(c, `Layla: ${res.why} Only these two together mean the ${nameOf(S.good(q.want))}.`, 24, 495, 512, 56, { max: 18, min: 15, col: '#145a28' }); } return; }
    if (g.tip) bubble(c, g.tip.line, 'sun', { x: 130, y: 150, w: 340, h: 46, tip: [118, 178] }); still(c, 'hands', 560, 66, 0, 494, `tell|${g.picks.length}`, (d) => K.button(d, AT.go, 'Tell him!', { key: 'Enter', tone: 'green', px: 21, state: g.picks.length > 1 ? 'normal' : 'off' }));
  }

  // ---- the evening of the feast
  const night = K.layer(560, 560, (c) => { if (P.scene(c, 'bazaar_night', 0, 0, 560, 560)) return; street(c, 330, 240); c.fillStyle = 'rgba(28,24,84,.62)'; c.fillRect(0, 0, 560, 560); K.stars(c, 560, 150, 46, 1); K.moon(c, 128, 200, 30); K.palm(c, 26, 470, 170, {}); for (const [x, y] of [[484, 440], [40, 60]]) { K.oval(c, x, y, 74, 74, 'rgba(255,196,90,.2)', null); K.oval(c, x, y, 42, 42, 'rgba(255,206,110,.28)', null); K.item(c, 'lantern', x, y, 58); } });
  function secretPage(c, t) {
    const q = g.q; night.draw(c); K.person(c, 'grandpa', 88, 520, 290, { mood: A.phT < 5 ? 'talk' : 'happy', arm: 'think', t, shade: false }); K.at(c, 0, 0, {}, () => { K.box(c, 40, 404, 0, 0, 1, null, null); });
    still(c, 'secret', 400, 330, 156, 24, q.text, (d) => { K.card(d, 184, 34, 362, 300, { tone: 'paper', r: 18 }); K.poly(d, [[187, 240], [160, 262], [187, 266]], '#fffbea', null); K.line(d, [[185, 240], [159, 262], [185, 268]], '#6a4420', 2.8); K.label(d, 'The old man whispers…', 204, 62, 17, '#8a5a24', { align: 'left', max: 250 }); richText(d, q.text, 204, 84, 326, 236, { max: 24, min: 17, marks: g.helper ? [q.mark] : [], style: 'line' }); hearAt(d, 46); });
    K.label(c, 'Nhớ kỹ nhé: tối nay con sẽ cần điều này!', 340, 366, 17, '#ffe9a8', { max: 400, halo: '#241c50' }); if (g.pageT > PAGE_WAIT) K.button(c, PAGE_GO, "I won't tell anybody!", { key: 'Enter', tone: 'green', px: 21 });
  }
  function giftBoard(c, t) {
    back.draw(c); g.streetArt(c, t); buyer(c, t); still(c, 'front', 560, 356, 0, 204, `gift|${g.shelf.map((x) => x.en)}`, (d) => { desk.draw(d, 0, 204); g.shelf.forEach((x, i) => place(d, x, i)); }); order(c, "The Sultan's cook", g.line && !g.tip ? g.line : 'The Sultan wants to thank you. Come to the palace tonight, and choose one present for him!', [], false); if (g.tip) bubble(c, g.tip.line, 'sun');
    const x = g.shelf[g.choice]; if (x) { const b = AT.good(g.choice); K.box(c, b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3, 12, null, C.orange, 4); }
    K.shadow(c, 280, 478, 80, 9, 0.3); if (!P.pic(c, 'bz_gift', 280, 438)) { K.box(c, 208, 396, 144, 80, 8, '#7a5ab0'); K.box(c, 200, 384, 160, 24, 7, '#9a74cc'); K.box(c, 270, 384, 20, 92, 0, '#f6d56a', INK, 2); } if (x) K.item(c, picOf(x.en), 280, 372 + Math.sin(t * 3) * 3, 62); else K.label(c, '?', 280, 366, 36, '#fff2c8', { halo: '#6e2a24' });
    K.button(c, AT.go, 'Wrap it up!', { key: 'Enter', tone: 'green', px: 21, state: x ? 'normal' : 'off' });
  }
  const SULTAN = { ...K.LOOKS.grandpa, top: '#c8385a', kind: 'robe', legs: '#8a2040', hat: 'crown', glasses: false, gold: true };
  /** The hall of the palace: arches with the night behind them, the long table with everything that was sold. */
  const hall = K.layer(560, 560, (c) => {
    if (P.scene(c, 'bazaar_hall', 0, 0, 560, 560)) return;
    c.fillStyle = '#5a3a86'; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 5; i++) { const x = 6 + i * 112, arch = () => { c.moveTo(x + 8, 330); c.lineTo(x + 8, 150); c.bezierCurveTo(x + 8, 96, x + 40, 96, x + 50, 60); c.bezierCurveTo(x + 60, 96, x + 92, 96, x + 92, 150); c.lineTo(x + 92, 330); }; K.shape(c, arch, '#1f2a5e', '#f0c25a', 4); K.inside(c, arch, () => { K.stars(c, 560, 260, 40, i); if (i === 3) K.moon(c, x + 56, 150, 17); for (const [dx, h] of [[20, 40], [62, 62]]) K.box(c, x + dx, 330 - h, 30, h + 4, 1, '#38407c', null); }); }
    for (let i = 0; i < 6; i++) { const x = i * 112 - 5; K.box(c, x, 90, 13, 246, 3, '#e8c98a', '#8a5a2c', 2); K.box(c, x - 5, 84, 23, 12, 3, '#f3dba6', '#8a5a2c', 2); }
    c.fillStyle = '#7a3f64'; c.fillRect(0, 330, 560, 230); for (let i = 0; i < 9; i++) K.line(c, [[i * 80 - 40, 560], [140 + i * 35, 330]], '#8e4d74', 2); for (const x of [62, 174, 386, 498]) { K.line(c, [[x, 0], [x, 26]], '#f0c25a', 2.4); K.oval(c, x, 50, 40, 40, 'rgba(255,206,110,.2)', null); K.item(c, 'lantern', x, 48, 46); }
  });
  function table(c) {
    const all = g.cart.flatMap((q) => Object.entries(q.want)); K.shadow(c, 280, 552, 270, 10, 0.4); if (!P.pic(c, 'bz_table', 280, 502)) { K.box(c, 14, 470, 532, 82, 10, '#fff6e4'); for (let i = 0; i < 13; i++) K.poly(c, [[18 + i * 40.6, 474], [38 + i * 40.6, 496], [58 + i * 40.6, 474]], i % 2 ? '#c8385a' : '#f0c25a', null); K.box(c, 6, 452, 548, 24, 9, '#fffdf6'); }
    const z = Math.min(64, 520 / Math.max(1, all.length)); all.forEach(([id, n], i) => { const x = 280 + (i - (all.length - 1) / 2) * z, m = Math.min(4, n); K.oval(c, x, 458, z * 0.46, 7, '#e8eef4', INK, 2); for (let k = m - 1; k >= 0; k--) K.item(c, picOf(id), x + (k - (m - 1) / 2) * 11, 436 - (k % 2) * 13, id === 'candle' ? 40 : 36); K.badge(c, n, x + z * 0.32, 462, 9.5, C.orange); });
  }
  function palace(c, t) {
    hall.draw(c); const glad = g.skill || g.page < 1 && !g.over, up2 = (i) => Math.abs(Math.sin(t * 4 + i * 1.3)) * (g.over && g.result.goal ? 0.24 : 0.05);
    [['hassan', 40], ['woman', 104], ['chef', 176], ['amina', 384], ['nam', 452], ['farmer', 518]].forEach(([n, x], i) => K.stampPerson(c, n, x, 474, n === 'nam' ? 130 : 146, { mood: 'glad', arm: i % 2 ? 'up' : 'wave', hop: up2(i) }));
    if (!P.scene(c, 'bazaar_hall', 0, 0, 0, 0)) { K.shape(c, () => { c.moveTo(224, 474); c.lineTo(224, 300); c.quadraticCurveTo(280, 248, 336, 300); c.lineTo(336, 474); }, '#e0a83a'); K.shape(c, () => { c.moveTo(236, 474); c.lineTo(236, 308); c.quadraticCurveTo(280, 266, 324, 308); c.lineTo(324, 474); }, '#a82846'); }
    K.person(c, SULTAN, 280, 482, 176, { mood: g.over ? 'glad' : A.phT % 6 < 3 ? 'talk' : 'glad', arm: g.page && !g.over ? 'hold' : 'up', t, shade: false }); still(c, 'table', 560, 170, 0, 390, `${g.cart.length}`, table);
    if (!g.over) { const gift = g.page > 0; if (gift) { K.at(c, 354, 306, { s: K.pop(clamp(g.pageT / 0.4)) + 0.01 }, () => { K.star(c, 0, 0, 44, 'rgba(255,240,170,.8)', null, 1, 8, 0.6, t * 0.6); K.item(c, picOf(g.gift), 0, 0, 52); }); }
      const long = gift && !glad; still(c, 'speech', 500, 220, 30, 60, `${g.line}|${gift}`, (d) => { K.bubble(d, 40, long ? 70 : 128, 480, long ? 160 : 84, 280, 262, { tone: gift && glad ? 'good' : 'paper' }); K.para(d, gift ? (glad ? 'You listened to me! This is just what I wanted. Thank you!' : 'How kind of you! But you forgot my secret. I only wanted this:') : 'Good evening, my friend! Do you remember me? I was the old man!', 54, long ? 74 : 132, 452, long ? 50 : 76, { max: 23, min: 17, col: gift && glad ? '#145a28' : TEXT }); if (long) { K.item(d, picOf(g.feast.secret.want), 88, 176, 58); richText(d, g.feast.secret.text, 126, 126, 384, 98, { max: 17, min: 15, marks: [g.feast.secret.mark] }); } });
      if (g.pageT > 1.2) K.label(c, 'Enter hoặc bấm để đi tiếp', 280, 540, 15, '#7a4a14', { weight: 700 });
    }
  }
  if (base) {
    g.streetArt = (c, t) => { still(c, 'cart', 390, 76, 164, 134, `${g.cart.length}`, (d) => feastCart(d, 180, 172, g.cart, 0, 0.94)); };
    g.paperArt = (c) => { c.translate(6, 210); c.translate(-6, -210); K.box(c, 13, 218, 222, 176, 4, 'rgba(60,30,10,.25)', null); K.box(c, 10, 214, 222, 176, 4, '#fffdf2', '#8a6a3a', 2); for (let i = 0; i < 12; i++) K.oval(c, 20 + i * 18.4, 214, 4, 4, '#c58a4e', null); K.label(c, 'The bill for the feast', 121, 233, 17, '#8a5a24');
      g.feast.courses.forEach((q, i) => { K.label(c, S.COURSES[i], 24, 256 + i * 20, 15.5, '#8a5a24', { align: 'left' }); K.label(c, String(q.total), 214, 256 + i * 20, 16, TEXT, { align: 'right' }); }); K.line(c, [[24, 328], [218, 328]], '#8a6a3a', 2); K.label(c, `We agreed: ${g.q.total}`, 121, 344, 20, '#145a28'); const sum = g.coins.reduce((a, b) => a + b, 0); K.label(c, g.pencil ? `${g.q.total} + ${sum} = ${g.q.total + sum}` : `${g.pay.note} − ${g.q.total} = ?`, 121, 371, 20, g.pencil ? '#2f5f9a' : TEXT); };
  }
  function ending(c, t) {
    const goal = g.result.goal, late = g.level === 6; if (late) { palace(c, t); fx.draw(c); if (g.endT > 0.9) levelEnd(c, g.levelRow, { title: `${g.right} / ${S.TASKS}`, line: goal ? 'What a feast! The whole town will talk about it.' : 'The feast was fun. Shall we make another one?', mask: levelMask(g.result), pts: g.pts, k: (g.endT - 0.9) / 0.35, t, y: 24 }); return; }
    back.draw(c); desk.draw(c, 0, 204); (g.level === 4 ? ['hassan', 'woman', 'captain', 'grandma', 'farmer', 'queen'] : ['explorer', 'zoe', 'omar', 'lily', 'captain', 'amina']).forEach((n, i) => K.stampPerson(c, n, 48 + i * 93, 474 + (i % 2) * 14, 128, { mood: goal ? 'glad' : 'happy', arm: goal ? (i % 2 ? 'up' : 'wave') : 'wave', hop: goal ? Math.abs(Math.sin(t * 4 + i * 1.3)) * 0.25 : 0 }));
    levelEnd(c, g.levelRow, { title: `${g.right} / ${S.TASKS}`, line: g.level === 4 ? (goal ? `You won ${g.jar} gold for Layla. What a bargain!` : `You won ${g.jar} gold for Layla. Shall we try again?`) : goal ? 'Now everybody knows the right word!' : 'So many lost words! Shall we try again?', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 60 });
  }
  return (c, t = 0) => {
    follow(t); if (g.over) { ending(c, t); return; } if (g.phase === 'start' || !g.q) { back.draw(c); desk.draw(c, 0, 204); return; }
    if (g.phase === 'sale' || g.phase === 'pay') { base(c, t); return; } if (g.phase === 'secret') { secretPage(c, t); fx.draw(c); return; } if (g.phase === 'palace') { palace(c, t); fx.draw(c); return; } if (g.phase === 'auction') { auctionBoard(c, t); fx.draw(c); return; } if (g.phase === 'gift') { giftBoard(c, t); return; }
    back.draw(c); if (g.phase === 'tell') { tellBoard(c, t); fx.draw(c); return; }
    if (g.level === 6) g.streetArt(c, t); else queue(c, t); buyer(c, t); if (g.phase === 'price') priceBoard(c, t); else riddleBoard(c, t); fx.draw(c);
    const sh = g.shown, hot = !!g.fault, late = sh && !sh.ok && sh.last && g.phase === 'riddle', marks = late ? g.q.clues.slice(0, Math.max(1, Math.floor((A.shT - 0.6) / 1) + 1)).map((k) => k.words) : hot ? (g.phase === 'price' ? g.q.marks : g.fault.marks) : g.helper && !(sh && sh.ok) ? (g.phase === 'price' ? g.q.marks : g.q.clues.map((k) => k.words)) : [];
    order(c, g.step.trial ? 'Just a try, no points' : g.step.extra ? 'Once more, for extra points' : g.turn ? 'Here I am again!' : g.level === 6 ? "The Sultan's cook" : `Customer ${g.n + 1}`, g.q.text, marks, hot); said(c); dots(c); guide(c, t);
  };
  /** Where to press in the very first try. */
  function guide(c, t) { if (!g.step.trial || g.shown) return; const b = Math.sin(t * 5) * 4, at = g.phase === 'price' ? (g.price === 7 ? AT4.go : spot(7, g.q.tag)) : g.choice === 2 ? AT5.go : A.qT > 5 ? AT5.good(2) : null; if (at) K.hand(c, at.x + at.w * 0.62, at.y + at.h * 0.5 + b, 0.95); }
}

// ---------------------------------------------------------------- the idea cards
export function ideaLate(level, c, t) {
  c.fillStyle = '#fbe6bd'; c.fillRect(0, 0, 420, 168); K.awning(c, 0, 0, 420, 20, { n: 14, a: '#e2503a', b: '#fff3dc' }); c.fillStyle = '#c58a4e'; c.fillRect(0, 136, 420, 32); K.line(c, [[0, 136], [420, 136]], INK, 2.4); const u = t % 6;
  if (level === 4) {
    K.stampPortrait(c, 'hassan', 38, 82, 27, { t, mood: 'talk' }); K.bubble(c, 74, 30, 150, 60, 64, 78, {}); K.para(c, "I've got ten gold, but I need two!", 81, 32, 136, 56, { max: 18, min: 16 }); K.item(c, 'lantern', 150, 118, 50);
    [6, 7, 8, 9, 10].forEach((v, i) => { const x = 236 + i * 35, on = v === 8 && u > 2; K.box(c, x, 74, 32, 40, 7, v < 7 ? '#ffc4b0' : '#fff6da', v < 7 ? '#a83a28' : '#8a5a2c', 2); K.label(c, String(v), x + 16, 95, 19); if (on) K.box(c, x - 1, 73, 34, 42, 8, null, C.orange, 4); }); K.label(c, 'My price', 324, 54, 17); if (u > 2.6) K.tick(c, 332, 124, 14, true, clamp((u - 2.6) * 3));
  } else if (level === 5) {
    K.stampPortrait(c, 'explorer', 38, 82, 27, { t, mood: 'talk' }); K.bubble(c, 74, 28, 164, 62, 64, 78, {}); K.para(c, "You can't eat it, and it's cheaper than the teapot!", 80, 30, 152, 58, { max: 17, min: 15 });
    [['teapot', 9], ['apple', 2], ['candle', 3]].forEach(([id, p], i) => { const x = 276 + i * 54; K.item(c, id, x, 76, 48); K.label(c, String(p), x, 120, 18); if (id !== 'candle' && u > 1.4 + i * 0.7) cloth(c, x, 74, 50, 54, i, clamp((u - 1.4 - i * 0.7) / 0.3)); }); if (u > 3.2) K.tick(c, 402, 46, 14, true, clamp((u - 3.2) * 3));
  } else {
    K.stampPortrait(c, 'chef', 40, 70, 28, { t, mood: 'talk' }); feastCart(c, 86, 70, [{ want: { carrot: 3, egg: 2 } }, { want: { fish: 2 } }, { want: { melon: 2 } }, { want: { candle: 5 } }].slice(0, 1 + Math.floor(u)), t, 0.86); K.stampPortrait(c, u > 4.4 ? { ...K.LOOKS.grandpa, top: '#c8385a', hat: 'crown', glasses: false } : 'grandpa', 212, 132, 26, { t, mood: u > 4.4 ? 'glad' : 'talk' }); K.label(c, u > 4.4 ? '!' : 'Shh…', 276, 134, 20, '#fff6da', { halo: '#6e3a26' });
  }
}
