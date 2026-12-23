// The pictures of two land games (22/12): Bazaar Bargain (a market stall in the desert, seen by the child who sells) and Rune Decoder (a
// ruined temple hall). Only drawing: the rules stay in ui/landgames.js. bazaarArt() and runeArt() give a draw function that keeps the
// little it needs for motion (the last time, the particles, what happened to each round) and reads everything else from the game.
import * as K from './kit.js';
import * as P from './pics.js';

const { C, INK, TEXT, clamp, ease, chance } = K;
/** A round-cornered path for K.shape and K.inside. */
const roundish = (x, y, w, h, r) => (c) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); };
/** The clock of a drawing: seconds since the last frame, never a big jump. */
const ticker = () => { let last = 0; return (t) => { const dt = clamp(t - last, 0, 0.1); last = t; return dt; }; };
/** Three stars for the end card: all right, enough for the prize, half of it. */
const starsOf = (n, all, need) => (n >= all ? 3 : n >= need ? 2 : n >= need / 2 ? 1 : 0);

// ---------------------------------------------------------------- Bazaar Bargain
const BUYERS = ['amina', 'omar', 'woman', 'hassan', 'explorer', 'grandma', 'farmer', 'captain'];
const SPOT = { x: 88, y: 288, h: 190 }, LINE = { x: 262, y: 243, h: 68, gap: 50 }, DESK = 240, REST = 322;
const goodX = (i) => 48.5 + i * 92.6;
/** How each thing lies on the stall: [dx, dy, size, turn], the ones behind first. heap: in a woven basket; the others stand on a small crate. */
const SHOW = {
  apple: { heap: true, at: [[-18, -14, 43, -0.2], [18, -14, 43, 0.15], [0, -6, 48, 0]] }, egg: { heap: true, at: [[-21, -10, 37, -0.2], [0, -17, 37, 0], [21, -10, 37, 0.2], [-11, -2, 39, -0.1], [12, -2, 39, 0.12]] },
  carrot: { heap: true, at: [[-20, -13, 56, -0.35], [17, -13, 56, 0.3], [0, -8, 60, 0]] }, 'loaf of bread': { heap: true, name: 'bread', at: [[-13, -22, 52, -0.12], [14, -20, 52, 0.12], [0, -5, 62, 0]] },
  fish: { heap: true, at: [[2, -19, 60, -0.1], [-3, -1, 66, 0.05]] }, orange: { heap: true, at: [[-18, -14, 43, -0.2], [18, -14, 43, 0.2], [0, -6, 48, 0]] }, lemon: { heap: true, at: [[-18, -16, 45, -0.5], [18, -15, 45, 0.3], [0, -5, 51, 0]] },
  melon: { at: [[0, 0, 66, 0]] }, cake: { at: [[0, 0, 64, 0]] }, basket: { at: [[0, 0, 66, 0]] }, candle: { at: [[-17, 0, 54, 0], [17, 0, 60, 0]] }, teapot: { at: [[0, 0, 65, 0]] },
};
const picOf = (gd) => SHOW[gd.en]?.name || gd.en;

/** A bank note with its number big and clear; every value has its own colour. */
function bankNote(c, n, x, y, r = 0) {
  const col = n >= 50 ? '#f0b07a' : n >= 20 ? '#9cc4ea' : '#9ed49a', d = K.darker(col, 0.35);
  K.at(c, x, y, { r }, () => { K.box(c, -43, -23, 86, 46, 6, col); K.box(c, -38, -18, 76, 36, 4, null, d, 1.8); for (const k of [-1, 1]) K.star(c, k * 28, 0, 6, d, null); K.oval(c, 0, 0, 19, 16, '#fffdf0', d, 1.8); K.label(c, String(n), 0, 1, 23); });
}
/** A house of the desert town: flat or with a dome, a door and small windows. */
function mudHouse(c, x, y, w, h, col, { dome = '', door = 0, seed = 0 } = {}) {
  const e = K.darker(col, 0.38);
  if (dome) { K.shape(c, () => { c.moveTo(x + w * 0.18, y - h); c.bezierCurveTo(x + w * 0.1, y - h - w * 0.42, x + w * 0.42, y - h - w * 0.4, x + w / 2, y - h - w * 0.62); c.bezierCurveTo(x + w * 0.58, y - h - w * 0.4, x + w * 0.9, y - h - w * 0.42, x + w * 0.82, y - h); }, dome, e, 2); }
  K.box(c, x, y - h, w, h + 3, 2, col, e, 2); c.fillStyle = K.darker(col, 0.12); c.fillRect(x + w * 0.72, y - h + 1, w * 0.28 - 1, h); c.fillStyle = K.lighter(col, 0.3); c.fillRect(x + 2, y - h + 2, w - 4, 4);
  for (let i = 0; i < 3; i++) if (chance(seed + i) > 0.25) K.shape(c, () => { const a = x + w * (0.16 + i * 0.27), b = y - h * 0.62; c.moveTo(a, b + 12); c.lineTo(a, b + 3); c.arc(a + 4, b + 3, 4, Math.PI, 0); c.lineTo(a + 8, b + 12); }, '#7a4c34', e, 1.4);
  if (door) K.shape(c, () => { const a = x + w * door; c.moveTo(a, y + 2); c.lineTo(a, y - 20); c.quadraticCurveTo(a, y - 30, a + 9, y - 33); c.quadraticCurveTo(a + 18, y - 30, a + 18, y - 20); c.lineTo(a + 18, y + 2); }, '#6e4630', e, 1.6);
}
/** The town and the street behind the stall. */
function street(c) {
  if (P.scene(c, 'bazaar_town', 0, 212 - 328, 560, 730)) return;
  K.sky(c, 560, 240, '#79c6e8', '#cfeaf0', '#ffe9c0'); K.sun(c, 40, 88, 17); K.cloud(c, 128, 84, 0.7, '#ffffff', '#e4eef2', 0.95);
  K.hills(c, 560, 168, 12, '#f2cf92', { seed: 2, deep: 60 });
  mudHouse(c, -14, 212, 62, 62, '#eec58e', { dome: '#5fb0b8', door: 0.55, seed: 3 }); mudHouse(c, 134, 212, 58, 48, '#f3d4a4', { door: 0.3, seed: 8 }); mudHouse(c, 186, 212, 76, 70, '#e8b884', { seed: 12 });
  mudHouse(c, 268, 212, 58, 44, '#f3d4a4', { door: 0.5, seed: 15 }); mudHouse(c, 320, 212, 84, 74, '#ecc18c', { seed: 21 }); mudHouse(c, 398, 212, 60, 48, '#f6dbb0', { door: 0.35, seed: 24 }); mudHouse(c, 452, 212, 116, 66, '#e8b884', { door: 0.7, seed: 30 });
  c.fillStyle = '#f3d6a0'; c.fillRect(0, 210, 560, 60); c.fillStyle = '#e6c088'; c.fillRect(0, 210, 560, 3); for (let i = 0; i < 30; i++) K.oval(c, chance(i) * 560, 218 + chance(i + 50) * 26, 5 + chance(i + 9) * 7, 1.4, '#e4bd84', null);
  K.palm(c, 18, 224, 118, {}); K.palm(c, 536, 226, 84, {});
}
/** What stands in front of the customers: posts, roof, counter, the board with the answers. */
function stall(c) {
  const made = P.has('bz_awning'); if (made) { for (const x of [4, 556]) P.pic(c, 'bz_post', x, 178); P.pic(c, 'bz_awning', 280, 44); P.pic(c, 'bz_beam', 280, 9); }
  else {
  for (const x of [-4, 550]) { K.box(c, x, 14, 14, 330, 3, C.bark); c.fillStyle = 'rgba(255,230,180,.25)'; c.fillRect(x + 3, 16, 3, 320); }
  K.awning(c, 0, 24, 560, 38, { n: 14, a: '#e2503a', b: '#fff3dc' }); K.box(c, -6, -8, 572, 34, 4, '#9a5f32'); c.fillStyle = 'rgba(255,230,180,.25)'; c.fillRect(0, 2, 560, 3); }
  // the top of the counter, the cloth on it
  if (P.scene(c, 'bazaar_desk', 0, 0, 0, 0)) {
    const part = (y0, y1, from) => { c.save(); c.beginPath(); c.rect(0, y0, 560, y1 - y0); c.clip(); P.scene(c, 'bazaar_desk', 0, from, 560, 356); c.restore(); };
    part(DESK, 428, DESK - 52); part(428, 560, 426); c.fillStyle = 'rgba(66,26,6,.56)'; c.fillRect(0, 428, 560, 132); K.line(c, [[0, 427], [560, 427]], INK, 2.6); return;
  }
  c.fillStyle = '#c58a4e'; c.fillRect(0, DESK, 560, 92); c.fillStyle = 'rgba(80,36,10,.28)'; c.fillRect(0, DESK, 560, 5); for (let i = 1; i < 4; i++) K.line(c, [[0, DESK + i * 24], [560, DESK + i * 24]], '#ac7440', 1.6);
  K.line(c, [[0, DESK], [560, DESK]], INK, 2.6);
  // its front: a woven rug
  c.fillStyle = '#b5443a'; c.fillRect(0, 334, 560, 90); c.fillStyle = '#8f2f30'; c.fillRect(0, 334, 560, 8);
  for (let i = 0; i < 24; i++) { const x = i * 24.4; K.poly(c, [[x, 412], [x + 12.2, 402], [x + 24.4, 412], [x + 12.2, 422]], i % 2 ? '#f2b84a' : '#3f9a94', null); } for (const y of [399, 425]) K.line(c, [[0, y], [560, y]], '#f6deb0', 2.4);
  K.box(c, -6, 326, 572, 13, 4, '#d99d5c');
  // the board for the answers
  c.fillStyle = '#7a4a28'; c.fillRect(0, 428, 560, 132); for (let i = 1; i < 5; i++) K.line(c, [[0, 428 + i * 27], [560, 428 + i * 27]], '#683c1e', 2); for (let i = 0; i < 16; i++) { const x = chance(i + 3) * 520, y = 434 + Math.floor(chance(i + 40) * 5) * 27 + 9; K.line(c, [[x, y], [x + 30, y]], '#8a5832', 1.6); } K.line(c, [[0, 427], [560, 427]], INK, 2.6);
}
/** Basket or crate with the goods of one place, and the price tag under it. */
function goods(c, gd, x) {
  const s = SHOW[gd.en] || { at: [[0, 0, 56, 0]] }, name = picOf(gd);
  K.shadow(c, x, REST + 1, 43, 6, 0.25);
  if (P.has('bz_basket')) {
    const col = ['#3f9a94', '#e2873a', '#7a5ab0', '#4a86c0', '#c8506a'][(gd.price + gd.en.length) % 5]; P.pic(c, s.heap ? 'bz_basket' : 'bz_crate', x, REST + 1, 1, { col });
    for (const [dx, dy, size, r] of s.at) K.item(c, name, x + dx, REST - (s.heap ? 14 : 18) + dy - size * (s.heap ? 0.4 : 0.45), size, { r }); if (s.heap) P.pic(c, 'bz_basket~front', x, REST + 1); return;
  }
  if (s.heap) {
    K.oval(c, x, REST - 21, 40, 9, '#8a5426'); for (const [dx, dy, size, r] of s.at) K.item(c, name, x + dx, REST - 14 + dy - size * 0.4, size, { r });
    const trace = () => { c.moveTo(x - 41, REST - 21); c.quadraticCurveTo(x, REST - 9, x + 41, REST - 21); c.lineTo(x + 34, REST); c.quadraticCurveTo(x, REST + 6, x - 34, REST); };
    K.shape(c, trace, '#d9a35c'); K.inside(c, trace, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) K.box(c, x - 46 + i * 11 + (j % 2) * 5.5, REST - 17 + j * 8, 7.5, 4.6, 2, '#b67c3c', null); }); K.shape(c, trace, null);
    K.bend(c, [x - 41, REST - 21], [x, REST - 8], [x + 41, REST - 21], INK, 7); K.bend(c, [x - 41, REST - 21], [x, REST - 8], [x + 41, REST - 21], '#eebd78', 3.4);
  } else {
    const col = ['#3f9a94', '#e2873a', '#7a5ab0', '#4a86c0', '#c8506a'][(gd.price + gd.en.length) % 5]; K.box(c, x - 37, REST - 17, 74, 18, 3, '#c98f52'); K.shape(c, () => { c.moveTo(x - 41, REST - 19); c.lineTo(x + 41, REST - 19); c.lineTo(x + 38, REST - 9); for (let i = 0; i < 5; i++) c.quadraticCurveTo(x + 38 - (i + 0.5) * 15.2, REST - 1, x + 38 - (i + 1) * 15.2, REST - 9); }, col); K.line(c, [[x - 36, REST - 14.5], [x + 36, REST - 14.5]], K.lighter(col, 0.5), 1.8);
    for (const [dx, dy, size, r] of s.at) K.item(c, name, x + dx, REST - 18 + dy - size * 0.45, size, { r });
  }
}
/** The price tag: the number with a coin, the name of the thing under it. */
function tag(c, gd, x, on = false) {
  for (const k of [-26, 26]) K.line(c, [[x + k, 334], [x + k, 344]], '#f6deb0', 2.4);
  K.box(c, x - 44, 344, 88, 52, 8, on ? '#ffe28a' : '#fffaec', on ? '#c8501e' : INK, on ? 3.4 : 2.4);
  K.label(c, String(gd.price), x - 11, 361, 25); K.item(c, 'coin', x + 12, 360, 21); K.label(c, gd.en, x, 384, 15, '#5a3410', { max: 81 });
}

/** The drawing of Bazaar Bargain. o: { TIME, ROUNDS, need (right answers for the prize), btn(i) }. */
export function bazaarArt({ TIME, ROUNDS, need, btn }) {
  P.want('b_bazaar');
  const back = K.layer(560, 270, street), front = K.layer(560, 560, stall), fx = new K.Fx(), tick = ticker(), log = []; let shelf = null, seen = null, over = false;
  const wares = K.layer(560, 190, (c) => { c.translate(0, -220); (shelf || []).forEach((gd, i) => { goods(c, gd, goodX(i)); tag(c, gd, goodX(i)); }); });
  const buyer = (n) => BUYERS[n % BUYERS.length], slotOf = (g, gd) => goodX(g.q.shelf.indexOf(gd));
  /** What the answer starts: sparks, coins, the note of the round for the row of balls. */
  const event = (g) => {
    if (g.shown && g.shown !== seen) { log[g.n] = g.shown.ok ? 'right' : 'wrong'; if (g.shown.ok) { const b = btn(g.q.a); fx.sparkle(b.x + b.w / 2, b.y + 4, 12, 90, '#ffd24a'); fx.love(SPOT.x + 8, 118, 4); } else fx.puff(SPOT.x + 40, 226, 5, '#f0dcb4'); }
    seen = g.shown; if (g.over && !over && g.right >= need) for (const x of [120, 280, 440]) fx.confetti(x, 250, 22, 1.1); over = g.over;
  };
  return (g, c, t = 0) => {
    fx.update(tick(t)); if (g.q) event(g); if (g.q && g.q.shelf !== shelf) { shelf = g.q.shelf; wares.redraw(); }
    back.draw(c); const sh = g.shown, was = sh ? (sh.ok ? 0.9 : 2.2) - sh.t : 0, here = TIME - g.left + was;
    if (g.over) { const glad = g.right >= need; BUYERS.slice(0, 6).forEach((n, i) => K.stampPerson(c, n, 58 + i * 89, 262, 118, { mood: glad ? 'glad' : 'happy', arm: glad ? (i % 2 ? 'up' : 'wave') : 'wave', hop: glad ? Math.abs(Math.sin(t * 4 + i * 1.3)) * 0.28 : 0 })); }
    else if (g.q) {
      // the others wait in the street; they step forward when the first one goes to the stall
      const step = 1 - ease(clamp(here / 0.6)); for (let i = Math.min(5, ROUNDS - 2 - g.n); i >= 0; i--) K.stampPerson(c, buyer(g.n + 1 + i), LINE.x + (i + step) * LINE.gap, LINE.y, LINE.h, { hop: step > 0 && step < 1 ? Math.abs(Math.sin(step * 9 + i)) * 0.12 : Math.max(0, Math.sin(t * 1.7 + i * 2.1) - 0.93) * 1.6 });
      const k = ease(clamp(here / 0.6)), off = sh ? ease(clamp((was - (sh.ok ? 0.62 : 1.92)) / 0.28)) : 0, x = LINE.x + (SPOT.x - LINE.x) * k - off * 170, y = LINE.y + (SPOT.y - LINE.y) * k, h = LINE.h + (SPOT.h - LINE.h) * k, low = g.left < TIME * 0.25;
      const mood = sh ? (sh.ok ? 'glad' : was < 0.5 ? 'oh' : 'sorry') : here < 3.4 ? 'talk' : low ? 'think' : 'happy', arm = sh ? (sh.ok ? 'up' : 'down') : g.q.pay ? 'give' : here < 2.6 ? 'point' : low ? 'hips' : 'down';
      K.person(c, buyer(g.n), x, y, h, { mood, arm, t, walk: k < 1 || off > 0 ? 1 : 0, hop: sh && sh.ok ? Math.abs(Math.sin(was * 9)) * 0.22 : 0, shade: k < 0.5 });
      if (g.q.pay && !(sh && sh.ok) && k === 1) { const nx = x + 98, ny = y - 82 + Math.sin(t * 2) * 1.5; bankNote(c, g.q.pay, nx, ny, -0.06); K.oval(c, nx - 34, ny + 7, 8, 6.4, K.LOOKS[buyer(g.n)].skin, INK, 2.2, 0.3); }
    }
    front.draw(c); K.steps(c, 280 - (ROUNDS - 1) * 14, 12, Array.from({ length: ROUNDS }, (_, i) => log[i] || (i === g.n && !g.over ? 'now' : '')), 28, 6.4);
    if (!g.q) return; wares.draw(c, 0, 220);
    if (sh && !g.over) for (const [gd, n] of g.q.buy) {
      const x = slotOf(g, gd); if (sh.ok) for (let i = 0; i < n; i++) { const q = ease(clamp((was - i * 0.07) / 0.42)); if (q > 0 && q < 1) K.stamp(c, picOf(gd), x + (SPOT.x - x) * q, 286 - 74 * q - Math.sin(q * Math.PI) * 46, 44, { s: 1 - q * 0.35, r: q * 2 }); }
      else { tag(c, gd, x, true); K.at(c, x + 32, 344, { s: K.pop(clamp(was / 0.3)) }, () => { K.box(c, -17, -12, 34, 24, 11, C.red, '#ffffff', 2.6); K.label(c, `×${n}`, 0, 1, 16, '#ffffff'); }); }
    }
    // coins: the price comes to the stall, the change goes back to the customer
    if (sh && sh.ok && !g.over) for (let i = 0; i < 6; i++) { const q0 = clamp((was - 0.08 - i * 0.05) / 0.45), q = g.q.pay ? 1 - q0 : q0; if (q0 > 0 && q0 < 1) K.stamp(c, 'coin', 128 + (270 + i * 12 - 128) * q, 214 + 226 * q - Math.sin(q * Math.PI) * 80, 24, { r: q * 5 }); }
    if (!g.over) {
      const k = K.pop(clamp((here - 0.25) / 0.3)); if (here > 0.25 || sh) K.at(c, 156, 132, { s: k }, () => {
        K.box(c, 12, -62, 378, 96, 16, '#fffbea', '#6a4420', 2.6); K.poly(c, [[14, -4], [-8, 5], [14, 14]], '#fffbea', null); K.line(c, [[12, -5], [-9, 5], [12, 15]], '#6a4420', 2.6);
        K.para(c, g.q.ask, 24, -59, 354, 90, { max: 22, min: 15 });
      });
    }
    // the question in short, or the sum when the answer was wrong
    const sum = g.q.buy.map(([gd, n]) => `${n} × ${gd.price}`).join(' + '), bad = sh && !sh.ok;
    K.card(c, 52, 433, 456, 29, { tone: bad ? 'bad' : 'sun', r: 9, lw: 2.4, lift: 0 });
    if (bad) K.label(c, g.q.pay ? `${g.q.pay} − (${sum}) = ${g.q.pay} − ${g.q.total} = ${g.q.change}` : `${sum} = ${g.q.total}`, 280, 448.5, g.q.pay ? 19 : 21, '#a02814', { max: 440 }); else K.label(c, g.q.pay ? 'What is my change? · Thối lại bao nhiêu vàng?' : 'How much is it? · Tất cả bao nhiêu vàng?', 280, 448.5, 16, '#5a3410', { weight: 700, max: 440 });
    for (let i = 0; i < 3; i++) K.button(c, btn(i), g.q.options[i], { key: String(i + 1), px: 21, state: sh ? (i === g.q.a ? 'right' : sh.i === i ? 'wrong' : 'off') : 'normal', k: sh ? clamp(was / 0.45) : 1 });
    K.timeBar(c, 40, 546, 480, g.left / TIME, { t: sh ? 0 : t });
    fx.draw(c);
    if (g.over) K.endCard(c, `${g.right} / ${ROUNDS}`, g.right >= need ? 'The bazaar thanks you!' : 'Come and try again!', { y: 236, h: 178, got: starsOf(g.right, ROUNDS, need), k: clamp(g.endT / 0.35), t });
  };
}

// ---------------------------------------------------------------- Rune Decoder
const SLAB = { x: 72, y: 42, w: 416, h: 140 }, TORCH = [36, 524], STONE = '#e6dcc2', GLOW = '#6fe6c4';
/** Made-up carved signs, drawn in a box of 20: short strokes only, no letters of a real script. */
const SIGNS = [
  [[[0, 8], [0, -8]], [[-7, -7], [-5, -1], [0, 2], [5, -1], [7, -7]]], [[[-6, -8], [6, -8], [0, 0], [-6, -8]], [[-6, 8], [6, 8], [0, 0], [-6, 8]]], [[[-7, 0], [0, -8], [7, 0], [0, 8], [-7, 0]], [[0, -1], [0, 1]]], [[[-7, 7], [-7, -2], [0, -8], [7, -2], [7, 7]], [[0, 0], [0, 7]]],
  [[[-8, -5], [-2, 0], [-8, 5]], [[8, -5], [2, 0], [8, 5]]], [[[0, -8], [0, 0], [-7, 7]], [[0, 0], [7, 7]], [[-7, -5], [-7, -4]], [[7, -5], [7, -4]]], [[[6, 7], [-7, 7], [-7, -7], [7, -7], [7, 2], [-1, 2], [-1, -2]]], [[[-8, -2], [-4, -6], [0, -2], [4, -6], [8, -2]], [[-8, 5], [-4, 1], [0, 5], [4, 1], [8, 5]]],
];
const sign = (c, i, x, y, s, col, lw) => K.at(c, x, y, { s }, () => { for (const p of SIGNS[i % SIGNS.length]) K.line(c, p, col, lw); });
/** A vine that hangs from (x, y): leaves on both sides. */
function vine(c, x, y, len, seed) {
  const f = (k) => x + Math.sin(k * 0.05 + seed) * 6; c.beginPath(); c.moveTo(f(0), y); for (let k = 6; k <= len; k += 6) c.lineTo(f(k), y + k); c.strokeStyle = '#2f5a34'; c.lineWidth = 3; c.stroke();
  for (let k = 8, i = 0; k <= len; k += 11, i++) { const s = i % 2 ? 1 : -1, r = 6.6 - 2.4 * k / len; K.oval(c, f(k) + s * r * 0.9, y + k, r, r * 0.6, i % 3 ? '#58a052' : '#7fbe5e', '#27502e', 1.5, s * 0.6); }
}
/** The ruined hall: walls of big blocks, a hole in the roof with a beam of light, two columns, the floor, plants. */
function hall(c) {
  if (P.scene(c, 'rune_hall', 0, 0, 560, 560)) return;
  c.fillStyle = '#3c4b50'; c.fillRect(0, 0, 560, 560); const tones = ['#495a5c', '#445456', '#506163', '#4b5c58', '#42504f'];
  for (let j = 0; j < 11; j++) for (let i = -1; i < 7; i++) { const x = i * 92 + (j % 2) * 46, y = j * 43 - 6, n = j * 9 + i; K.box(c, x + 1.5, y + 1.5, 89, 40, 5, tones[Math.floor(chance(n + 2) * 5)], '#2c393c', 2); K.line(c, [[x + 8, y + 5], [x + 80, y + 5]], 'rgba(255,255,255,.09)', 2); if (chance(n + 70) > 0.78) K.line(c, [[x + 30, y + 4], [x + 38, y + 16], [x + 32, y + 27]], '#2f3d40', 2); if (chance(n + 140) > 0.8) K.oval(c, x + 60, y + 36, 16, 5, 'rgba(110,160,80,.5)', null); }
  // the light from outside
  for (const k of [0, 1]) K.poly(c, k ? [[392, 0], [446, 0], [330, 470], [160, 470]] : [[378, 0], [462, 0], [380, 470], [110, 470]], 'rgba(255,240,190,.07)', null);
  K.poly(c, [[372, -4], [384, 14], [400, 9], [418, 22], [436, 10], [452, 16], [470, -4]], '#a9dff0', '#2c393c', 2.4); 
  // the floor
  c.fillStyle = '#6a6a58'; c.fillRect(0, 468, 560, 92); c.fillStyle = '#8b8a72'; c.fillRect(0, 468, 560, 7); K.line(c, [[0, 468], [560, 468]], '#28302e', 2.6); for (const y of [494, 526]) K.line(c, [[0, y], [560, y]], '#53543f', 2); for (let i = -4; i < 13; i++) K.line(c, [[280 + (i - 4) * 52, 476], [280 + (i - 4) * 86, 560]], '#53543f', 2);
  K.oval(c, 270, 520, 170, 26, 'rgba(255,240,190,.13)', null);
  // the niche where the guardian stands, a carved sun around it
  const arch = (r, y0) => (p) => { p.moveTo(280 - r, 468); p.lineTo(280 - r, y0); p.arc(280, y0, r, Math.PI, 0); p.lineTo(280 + r, 468); }; K.shape(c, arch(98, 436), '#59696a', '#2c393c', 2.4); K.shape(c, arch(82, 438), '#27343a', '#1f2a2e', 2.4);
  for (let i = 1; i < 12; i++) { const a = Math.PI + i * Math.PI / 12, u = Math.cos(a), v = Math.sin(a); K.line(c, [[280 + u * 85, 437 + v * 85], [280 + u * 95, 437 + v * 95]], '#3a4a4d', 2.4); if (i % 2) K.poly(c, [[280 + u * 122, 434 + v * 122], [280 + Math.cos(a + 0.05) * 103, 434 + Math.sin(a + 0.05) * 103], [280 + Math.cos(a - 0.05) * 103, 434 + Math.sin(a - 0.05) * 103]], '#59696a', '#2c393c', 1.8); }
  for (const x of TORCH) {
    // a warm patch behind each torch
    const g = c.createRadialGradient(x, 92, 8, x, 92, 150); g.addColorStop(0, 'rgba(255,170,70,.5)'); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(x - 150, 0, 300, 250);
    K.box(c, x - 23, -10, 46, 470, 3, '#8d8c78', '#28302e'); for (const k of [-12, -1, 10]) { c.fillStyle = '#747562'; c.fillRect(x + k - 1, 24, 5, 424); } c.fillStyle = 'rgba(255,236,190,.22)'; c.fillRect(x - 20, 24, 4, 424); c.fillStyle = 'rgba(30,36,34,.25)'; c.fillRect(x + 13, 24, 9, 424);
    K.box(c, x - 30, -8, 60, 30, 4, '#a3a18a', '#28302e'); K.box(c, x - 30, 440, 60, 34, 4, '#a3a18a', '#28302e'); K.line(c, [[x - 26, 446], [x + 26, 446]], '#c4c1a6', 2.2); K.line(c, [[x - 14, 250], [x - 4, 262], [x - 12, 276], [x - 2, 292]], '#4c4e42', 2.2);
  }
  vine(c, 12, 18, 200, 1); vine(c, 60, 16, 74, 4); vine(c, 548, 18, 250, 2); vine(c, 500, 16, 60, 6); vine(c, 366, -4, 26, 3); vine(c, 474, -4, 24, 5);
  for (const [x, y, s] of [[16, 470, 1.1], [66, 471, 0.9], [494, 471, 1], [548, 470, 1.2]]) K.bush(c, x, y + 4, 44 * s, { col: '#4f9048' });
  for (const [x, y, w, h] of [[84, 474, 30, 18], [470, 474, 36, 22], [444, 478, 20, 12]]) { K.box(c, x - w / 2, y - h, w, h + 4, 4, '#93917b', '#28302e'); K.line(c, [[x - w / 2 + 4, y - h + 4], [x + w / 2 - 4, y - h + 4]], '#bdbaa0', 2); }
}
/** The carved wall that carries the sentence; lit: it shines. */
function slab(c, lit) {
  const { x, y, w, h } = SLAB; if (lit) for (const [k, a] of [[18, 0.16], [9, 0.3]]) K.box(c, x - k, y - k, w + k * 2, h + k * 2, 18 + k, `rgba(255,226,120,${a})`, null);
  K.box(c, x, y + 5, w, h, 12, '#2a322f', null); K.box(c, x, y, w, h, 12, lit ? '#fff1b8' : '#b9b196', '#28302e', 3); K.box(c, x + 9, y + 28, w - 18, h - 54, 8, lit ? '#fffbe2' : STONE, lit ? '#d9a83a' : '#8b846a', 2.4);
  c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 12, y + 4, w - 24, 3); K.poly(c, [[x + w - 30, y + h], [x + w - 22, y + h - 9], [x + w - 12, y + h - 5], [x + w - 6, y + h]], '#4b5c58', '#28302e', 2); K.poly(c, [[x + 14, y], [x + 22, y + 8], [x + 33, y + 6], [x + 38, y]], '#4b5c58', '#28302e', 2); for (const [a, b] of [[x + 2, y + h - 3], [x + w - 4, y + 3]]) K.puffs(c, [[a, b, 6], [a + (a < 200 ? 9 : -9), b, 5], [a + (a < 200 ? 16 : -16), b + 1, 3.4]], '#6aa850', '#27502e', 1.6);
}
/** A torch flame: (x, y) is the top of the handle. */
function torch(c, x, y, t) {
  const made = P.scene(c, 'rune_hall', 0, 0, 0, 0); if (made) { x += x < 280 ? 4 : -4; y += 24; }
  if (!made) { K.poly(c, [[x - 6, y], [x + 6, y], [x + 3, y + 40], [x - 3, y + 40]], '#8a5a34', '#28302e'); K.box(c, x - 11, y + 14, 22, 8, 3, '#c89a3c', '#28302e'); K.box(c, x - 9, y - 5, 18, 10, 3, '#5a4030', '#28302e'); }
  const w = Math.sin(t * 7 + x), v = Math.sin(t * 11 + x * 2); K.oval(c, x, y - 20, 34 + v * 1.6, 36 + w * 1.6, 'rgba(255,190,80,.2)', null);
  const f = (s, col, e) => K.shape(c, () => { c.moveTo(x - 11 * s, y - 6); c.bezierCurveTo(x - 17 * s, y - 24 * s, x - 3 * s + w * 2, y - 27 * s, x + w * 3 * s, y - 47 * s + v * 2); c.bezierCurveTo(x + 5 * s, y - 32 * s, x + 17 * s, y - 24 * s, x + 11 * s, y - 6); }, col, e, 2.2); f(1, '#ff8a2c', '#7a2c12'); f(0.7, '#ffc23c', null); f(0.4, '#fff3b0', null);
}
/** The stone guardian who listens: mood 'wait' | 'glad' | 'sad'. (x, y) is the middle of its foot. */
function guardian(c, x, y, mood, blink) {
  const eye = mood === 'glad' ? '#ffd84a' : mood === 'sad' ? '#7fa8a0' : GLOW;
  K.at(c, x, y, { r: mood === 'sad' ? 0.03 : 0 }, () => {
    for (const k of [-1, 1]) { K.box(c, k * 58 - 13, -58, 26, 34, 8, '#8f8f7c', '#28302e'); K.box(c, k * 58 - 7, -50, 14, 18, 4, '#6d6e5e', null); }
    K.shape(c, () => { c.moveTo(-54, 2); c.lineTo(-56, -62); c.quadraticCurveTo(-54, -96, -22, -99); c.lineTo(22, -99); c.quadraticCurveTo(54, -96, 56, -62); c.lineTo(54, 2); }, '#a9a792', '#28302e', 2.8);
    K.shape(c, () => { c.moveTo(24, -97); c.quadraticCurveTo(54, -94, 55, -62); c.lineTo(53, 0.5); c.lineTo(36, 0.5); c.quadraticCurveTo(42, -50, 24, -97); }, '#8f8f7c', null);
    // the brow, the sign on it, the eyes
    K.at(c, 0, 0, {}, () => { K.shape(c, () => { c.moveTo(-46, -57); c.quadraticCurveTo(-24, mood === 'sad' ? -76 : -70, 0, -58); c.quadraticCurveTo(24, mood === 'sad' ? -76 : -70, 46, -57); c.lineTo(44, -67); c.quadraticCurveTo(24, -82, 0, -70); c.quadraticCurveTo(-24, -82, -44, -67); }, '#c4c1aa', '#28302e', 2.2); });
    sign(c, 2, 0, -85, 0.78, eye, 3.4);
    for (const k of [-1, 1]) { K.oval(c, k * 24, -46, 14, 12.5, '#38433f', '#28302e'); if (blink) K.line(c, [[k * 24 - 9, -45], [k * 24 + 9, -45]], eye, 3); else if (mood === 'glad') K.bend(c, [k * 24 - 8, -42], [k * 24, -56], [k * 24 + 8, -42], eye, 4.4); else { K.oval(c, k * 24, -46 + (mood === 'sad' ? 3 : -2), 8, mood === 'sad' ? 6 : 8, eye, null); K.oval(c, k * 24 - 2.5, -49 + (mood === 'sad' ? 3 : -1), 2.4, 2.4, '#f2fff8', null); } }
    K.poly(c, [[-5, -40], [5, -40], [8, -25], [-8, -25]], '#c4c1aa', '#28302e', 2);
    if (mood === 'glad') K.shape(c, () => { c.moveTo(-20, -18); c.lineTo(20, -18); c.quadraticCurveTo(14, -3, 0, -3); c.quadraticCurveTo(-14, -3, -20, -18); }, '#38433f', '#28302e', 2.2); else K.bend(c, [-15, mood === 'sad' ? -9 : -14], [0, mood === 'sad' ? -18 : -8], [15, mood === 'sad' ? -9 : -14], '#28302e', 3.4);
    K.puffs(c, [[-44, -86, 9], [-33, -95, 9], [-20, -99, 8], [-50, -75, 6]], '#6aa850', '#27502e', 2); K.flower(c, -36, -96, 0.62, '#ffd1dc'); K.line(c, [[34, -30], [40, -20], [34, -12]], '#6d6e5e', 2.2);
  });
}
/** A loose stone tablet with one word. */
function tablet(c, b, i, word, bad, badK) {
  const x = b.x + (bad ? K.shake(badK, 6) : 0), { y, w, h } = b, cut = 5 + chance(i) * 4;
  K.box(c, x, y + 5, w, h - 4, 9, '#6f6a55', '#1f2725', 2.4); const face = () => { c.moveTo(x + cut, y); c.lineTo(x + w - 7, y); c.quadraticCurveTo(x + w, y, x + w, y + 7); c.lineTo(x + w, y + h - 6 - cut); c.lineTo(x + w - cut, y + h - 6); c.lineTo(x + 7, y + h - 6); c.quadraticCurveTo(x, y + h - 6, x, y + h - 13); c.lineTo(x, y + cut); };
  K.shape(c, face, bad ? '#ffc4b0' : '#f1e8cf', bad ? C.bad : '#1f2725', bad ? 3 : 2.4); K.line(c, [[x + cut + 3, y + 4], [x + w - 9, y + 4]], '#fffdf0', 2.4); K.line(c, [[x + 9, y + h - 10], [x + w - cut - 4, y + h - 10]], '#cdc3a4', 2);
  if (i % 3 === 1) K.puffs(c, [[x + w - 12, y + 1, 4.4], [x + w - 5, y + 4, 4.6]], '#6aa850', '#27502e', 1.4); K.label(c, word, x + w / 2 + 1, y + h / 2 - 1.5, 21, 'rgba(255,255,255,.9)'); K.label(c, word, x + w / 2, y + h / 2 - 2.5, 21, bad ? '#7a1f10' : '#26302c'); if (bad) K.cross(c, x + w - 3, y + 3, 9, true, 1);
}
/** The places of the tablets: rows in the middle under the wall, two rows for every sentence of the game. The game asks for them once a round (they are also what can be pressed). */
export function tabletBoxes(c, tiles) {
  c.font = '800 21px sans-serif'; const w = tiles.map((wd) => Math.max(64, c.measureText(wd).width + 30)), wide = (a, b) => w.slice(a, b).reduce((n, v) => n + v, 0) + (b - a - 1) * 12;
  let cut = 1; for (let k = 2; k < w.length; k++) if (Math.max(wide(0, k), wide(k, w.length)) <= Math.max(wide(0, cut), wide(cut, w.length))) cut = k;
  const out = []; for (const [a, b, y] of [[0, cut, 206], [cut, w.length, 274]]) { let x = 280 - wide(a, b) / 2; for (let i = a; i < b; i++) { out[i] = { x, y, w: w[i], h: 58 }; x += w[i] + 12; } }
  return out;
}

/** The drawing of Rune Decoder. o: { TIME, ROUNDS, need }. */
export function runeArt({ TIME, ROUNDS, need }) {
  const back = K.layer(560, 560, (c) => { hall(c); slab(c, false); }), lit = K.layer(560, 210, (c) => slab(c, true)), fx = new K.Fx(), tick = ticker(), log = []; let seen = null, over = false, q = null, used = [], placed = 0, fly = [], miss = 0;
  /** What changed since the last frame: a word went up to the wall, a wrong stone, the end of a sentence. */
  const event = (g) => {
    if (g.q !== q) { q = g.q; used = q.tiles.map(() => false); placed = 0; miss = 0; fly = []; }
    if (g.placed > placed) { g.used.forEach((u, i) => { if (u && !used[i] && g.boxes[i]) { fly.push({ b: { ...g.boxes[i] }, word: q.tiles[i], i, k: 0, n: g.placed - 1 }); fx.puff(g.boxes[i].x + g.boxes[i].w / 2, g.boxes[i].y + 40, 4, '#d8cfb4', 24); } }); used = [...g.used]; placed = g.placed; }
    if (g.miss > miss) { miss = g.miss; for (const x of [150, 300, 420]) fx.splash(x, 190, 3, '#b9b196', 0.5); }
    if (g.shown && g.shown !== seen) { log[g.k] = g.shown.ok; if (g.shown.ok) for (const x of [120, 280, 440]) fx.sparkle(x, 110, 10, 80, '#ffe070'); else fx.splash(280, 180, 12, '#b9b196', 0.8); }
    seen = g.shown; if (g.over && !over && g.right >= need) for (const x of [130, 280, 430]) fx.confetti(x, 230, 22, 1.1); over = g.over;
  };
  const faces = Object.fromEntries(['wait', 'blink', 'glad', 'sad'].map((m) => [m, K.layer(200, 150, (c) => K.at(c, 100, 132, { s: 1.12 }, () => guardian(c, 0, 0, m === 'blink' ? 'wait' : m, m === 'blink')))]));
  let game = null, shown = '';
  const stones = (c, g, here) => g.q.tiles.forEach((wd, i) => {
    const b = g.boxes[i]; if (!b) return; if (g.used[i]) { K.box(c, b.x + 1, b.y + 2, b.w - 2, b.h - 4, 9, 'rgba(18,26,26,.42)', 'rgba(18,26,26,.55)', 2); return; }
    const k = clamp((here - i * 0.04) / 0.22), bad = g.bad === i && g.badT > 0; K.at(c, 0, (1 - ease(k)) * 12, {}, () => tablet(c, b, i, wd, bad, bad ? 1 - g.badT / 0.5 : 0));
  });
  const kept = K.layer(560, 230, (c) => { c.translate(0, -196); if (game) stones(c, game, 9); });
  const glyphX = (i, n) => 280 + (i - (n - 1) / 2) * 30;
  return (g, c, t = 0) => {
    const dt = tick(t); fx.update(dt); if (g.q) event(g); back.draw(c); const sh = g.shown, ok = sh && sh.ok, was = sh ? (sh.ok ? 1.4 : 3) - sh.t : 0, here = TIME - g.left + was, won = g.over && g.right >= need;
    if (ok || won) K.at(c, 0, 0, { a: won ? 1 : clamp(was / 0.18) }, () => lit.draw(c)); for (const x of TORCH) torch(c, x, 96, t);
    // six gems over the wall: a sentence read right shines, a lost one is grey and cracked, the one of now glows softly
    for (let i = 0; i < ROUNDS; i++) { const x = 280 + (i - (ROUNDS - 1) / 2) * 40, r = log[i], now = i === g.k && !g.over && r === undefined, s = 9.5 + (now ? Math.sin(t * 3) * 0.8 : 0); K.oval(c, x, 20, 15, 15, '#7d7c69', '#28302e', 2.2); if (r) K.oval(c, x, 20, 18, 18, 'rgba(255,220,100,.35)', null); K.poly(c, [[x, 20 - s], [x + s, 20], [x, 20 + s], [x - s, 20]], r ? '#ffd24a' : r === false ? '#5f625c' : now ? GLOW : '#4d6c68', '#28302e', 2); if (r === false) K.line(c, [[x - 3, 13], [x + 2, 19], [x - 2, 23], [x + 2, 28]], '#d9d6c8', 1.8); else K.line(c, [[x - s * 0.45, 20 - s * 0.1], [x - 0.5, 20 - s * 0.55]], 'rgba(255,255,255,.8)', 2); }
    if (!g.q) return; const n = g.q.words.length;
    // the signs along the top of the wall: one for every word, lit when the word is in its place
    for (let i = 0; i < n; i++) { const on = i < g.placed && !fly.some((f) => f.n === i) || ok; if (on) K.oval(c, glyphX(i, n), 57, 12, 11, ok ? 'rgba(255,190,50,.55)' : 'rgba(20,120,100,.9)', null); sign(c, i * 3 + g.k, glyphX(i, n), 57, 0.72, ok ? '#8a4a08' : on ? '#b8ffe8' : '#837b60', on ? 3.4 : 2.8); }
    const done = sh ? g.q.text : g.q.words.slice(0, g.placed).join(' ');
    K.para(c, done || '…', 92, 73, 376, 80, { max: 24, min: 17, col: sh ? (ok ? '#146630' : '#1f3d5c') : '#26302c' });
    K.label(c, sh ? (ok ? 'Well done!' : 'The right sentence:') : `${g.placed}/${n} words · sai ${g.miss}`, 280, 169, 15, ok ? '#6a4408' : g.miss > 1 && !sh ? '#8a1f10' : '#33362a');
    if (ok) K.tick(c, 228, 168, 8, true, clamp(was / 0.3));
    // who is in the hall
    const mood = g.over ? (won ? 'glad' : 'sad') : sh ? (ok ? 'glad' : 'sad') : g.badT > 0 ? 'sad' : 'wait', feel = mood === 'glad' ? 'glad' : sh ? 'sorry' : g.badT > 0 ? 'oh' : g.left < TIME * 0.25 ? 'think' : 'happy';
    K.oval(c, 280, 512, 88, 11, 'rgba(20,24,20,.35)', null); faces[mood === 'wait' && t % 4.3 < 0.14 ? 'blink' : mood].draw(c, 180, 380 - (mood === 'glad' ? Math.abs(Math.sin(t * 7)) * 5 : 0)); K.person(c, 'explorer', 142, 530, 94, { mood: feel, t, arm: mood === 'glad' ? 'up' : 'give', item: mood === 'glad' ? null : 'lantern', itemSize: 34, hop: mood === 'glad' ? Math.abs(Math.sin(t * 6)) * 0.3 : 0 }); K.stampPerson(c, 'zoe', 416, 530, 82, { mood: feel, flip: true, arm: mood === 'glad' ? 'up' : mood === 'sad' ? 'cover' : 'think', lean: Math.sin(t * 1.6) * 0.025, hop: mood === 'glad' ? Math.abs(Math.sin(t * 6 + 1)) * 0.3 : 0 });
    // the tablets; a used one leaves its place in the wall
    const dots = c.canvas && c.canvas.width > 0 ? c.canvas.width / 560 : 1;      // on a whole dot of the canvas the copy is several times faster
    if (!g.over && (here < 0.6 || g.badT > 0)) stones(c, g, here); else if (!g.over) { const id = g.k + '|' + g.used.join(); if (id !== shown) { shown = id; kept.redraw(); game = g; } K.at(c, 0, 0, { a: sh ? 0.5 : 1 }, () => kept.draw(c, 0, Math.round(196 * dots) / dots)); }
    fly = fly.filter((f) => f.k < 1); for (const f of fly) { f.k = Math.min(1, f.k + dt / 0.26); const k = ease(f.k), x = f.b.x + f.b.w / 2, y = f.b.y + 27; K.at(c, x + (glyphX(f.n, n) - x) * k, y + (62 - y) * k, { s: 1 - 0.6 * k, a: clamp(1.45 - 1.6 * k) }, () => tablet(c, { x: -f.b.w / 2, y: -27, w: f.b.w, h: f.b.h }, f.i, f.word, false, 0)); if (f.k >= 1) fx.sparkle(glyphX(f.n, n), 57, 6, 30, '#c9fff0'); }
    K.timeBar(c, 40, 546, 480, g.left / TIME, { t: sh ? 0 : t, col: '#4fb89a' }); fx.draw(c);
    if (g.over) K.endCard(c, `${g.right} / ${ROUNDS}`, won ? 'The runes shine again!' : 'The stones are still mixed up…', { y: 204, h: 196, got: starsOf(g.right, ROUNDS, need), k: clamp(g.endT / 0.35), t });
  };
}
