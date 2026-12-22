// (22/12, turn 142) What a child reads and presses in Hana's Harvest (rules: core/deep/apple.js): one canvas at the top of the screen, over the 3D orchard. While
// fruit falls it is a strip (Hana's order, the basket with its eight places, the clock); between two orders it grows into a card: the new order, what was
// wrong, the three stars. No three.js here (the tests load this file in node); the things in the orchard are ui/deep/apple_art.js.
// Keys: E or Enter closes a card, E gives the basket at once (standing still in a ring does it too), R reads the order again. All of it works with a finger.
import * as K from '../art/kit.js';
import { say, again, inBox } from '../landgames.js';
import { stop } from '../speech.js';
import { levelEnd, levelMask, richText } from '../levels.js';
import { LEVELS, LINES, ORDERS, SAY, SLOTS, GOLD_NEED, TITLE } from '../../core/deep/apple.js';

const { C, INK, TEXT } = K, KINDS = ['red', 'green', 'pear', 'plum', 'gold'];
/** Hana as the villager looks in the game: a straw hat, a red shirt and green overalls. */
export const HANA = { ...K.LOOKS.farmer, top: '#e2463a', legs: '#6cb04a', cut: 'bob' };
export const STRIP = 164, CARD = 352, W = 560;

// ---------------------------------------------------------------- fruit
/** One fruit around (0, 0), about 44 high. */
function paintFruit(c, kind) {
  const leaf = (x, y, r) => K.oval(c, x, y, 8, 4, '#5cae48', INK, 1.8, r), stalk = (x, y, u, v) => K.line(c, [[x, y], [u, v]], '#6a4420', 3.4), shine = (x, y, r = 0.5) => K.oval(c, x, y, 5.5, 3.2, 'rgba(255,255,255,.65)', null, 1, r - 1.2);
  if (kind === 'pear') { stalk(0, -17, 2, -25); K.shape(c, () => { c.moveTo(0, -19); c.bezierCurveTo(11, -19, 8, -5, 14, 3); c.bezierCurveTo(23, 15, 12, 23, 0, 22); c.bezierCurveTo(-12, 23, -23, 15, -14, 3); c.bezierCurveTo(-8, -5, -11, -19, 0, -19); }, '#f2d23c'); leaf(9, -21, -0.4); shine(-8, 5); for (const [x, y] of [[4, 8], [8, 14], [0, 15]]) K.oval(c, x, y, 1.2, 1.2, '#b98a1e', null); return; }
  if (kind === 'plum') { stalk(0, -13, 1, -23); K.oval(c, 0, 4, 15.5, 18, '#7a3fa8'); K.bend(c, [1, -13], [7, 2], [1, 21], '#4f2378', 2); leaf(9, -18, -0.3); shine(-6, -4); return; }
  const [col, line] = { red: ['#e5382c', '#a81e1a'], green: ['#8ccb3c', '#5a8f22'], gold: ['#ffc62e', '#d08c10'], rotten: ['#8a6a3a', '#5a4020'] }[kind] || ['#e5382c', '#a81e1a'];
  if (kind === 'gold') K.oval(c, 0, 2, 27, 27, 'rgba(255,240,150,.55)', null); stalk(0, -9, kind === 'rotten' ? -5 : 2, -22);
  K.shape(c, () => { c.moveTo(0, -11); c.bezierCurveTo(9, -19, 24, -13, 22, 3); c.bezierCurveTo(20, 18, 9, 24, 0, 19); c.bezierCurveTo(-9, 24, -20, 18, -22, 3); c.bezierCurveTo(-24, -13, -9, -19, 0, -11); }, col); K.bend(c, [-6, -11], [0, -7], [6, -11], line, 2.2);
  if (kind === 'rotten') { K.oval(c, 8, 4, 7, 6, '#4e3a1e', null); K.oval(c, -9, 10, 4.6, 4, '#4e3a1e', null); K.oval(c, 9, 4, 3, 2.6, '#a8c25a', null); for (const [x, y] of [[-14, -20], [16, -19]]) { K.oval(c, x, y, 3, 2.4, '#2c2a30', null); K.oval(c, x - 2, y - 3, 3, 1.6, 'rgba(210,230,245,.9)', INK, 1, 0.5); K.oval(c, x + 2, y - 3, 3, 1.6, 'rgba(210,230,245,.9)', INK, 1, -0.5); } } else { leaf(10, -17, -0.35); shine(-11, -2); }
  if (kind === 'gold') K.star(c, 12, 10, 5, '#fff6c8', null, 1, 4, 0.3);
}
const PICS = {};
/** A fruit as a kept picture. size: how high it is. */
export function fruit(c, kind, x, y, size = 30, o = {}) { const l = PICS[kind] || (PICS[kind] = K.layer(64, 64, (d) => K.at(d, 32, 33, {}, () => paintFruit(d, kind)), 1.4)), s = size / 48; K.at(c, x, y, o, () => K.at(c, 0, 0, { s }, () => l.draw(c, -32, -33))); }
/** The basket from the side with eight places; list: the fruit in it. top: the last one has a ring (it goes out first). bad: mark this kind with a cross. */
function basketRow(c, x, y, w, list, { size = 30, top = false, bad = '', t = 0, pop = 1, n = SLOTS } = {}) {
  const gap = (w - 14) / n, h = size + 14; K.box(c, x, y, w, h, 13, '#e2b06a', '#7a4a20', 2.6); K.box(c, x + 5, y + 5, w - 10, h - 10, 9, '#fff1d2', '#c08a48', 1.6);
  for (let i = 0; i < n; i++) { const u = x + 7 + gap * (i + 0.5), v = y + h / 2; if (list[i]) { const last = i === list.length - 1; if (last && top) K.oval(c, u, v, size * 0.58, size * 0.58, 'rgba(242,138,48,.22)', C.orange, 2.4); fruit(c, list[i], u, v, size, { s: last ? K.pop(K.clamp(pop)) : 1 }); if (bad && list[i] === bad) K.cross(c, u + size * 0.34, v - size * 0.3, 8 + Math.sin(t * 5)); } else K.oval(c, u, v, 4, 4, 'rgba(150,100,50,.25)', null); }
}
/** One basket right for the order, in groups: "3 × plum". */
function groups(c, x, y, goal, size = 34) { let u = x; for (const k of KINDS) if (goal[k]) { K.label(c, `${goal[k]} ×`, u, y, 20, TEXT, { align: 'left' }); u += 34; fruit(c, k, u + size * 0.45, y - 1, size); u += size + 16; } return u; }

// ---------------------------------------------------------------- the picture of the map of levels, the picture of the place
const small = (c, id, x, y, on, s = 1) => K.at(c, x, y, { s }, () => { K.shape(c, () => { c.moveTo(-17, -8); c.lineTo(17, -8); c.lineTo(12, 13); c.lineTo(-12, 13); }, on ? '#ffd84a' : '#e2b06a', on ? C.orange : '#7a4a20', on ? 3.4 : 2.4); K.line(c, [[-14, -1], [14, -1]], '#a8713a', 1.8); K.line(c, [[-13, 6], [13, 6]], '#a8713a', 1.8); });
/** The table, the ladder, the barrels and the five baskets; on: the basket with a yellow colour. 300 × 92 from (x, y). */
function places(c, x, y, on) {
  K.at(c, x, y, {}, () => {
    K.oval(c, 150, 80, 150, 10, 'rgba(120,170,80,.35)', null); K.box(c, 4, 34, 104, 8, 3, '#c98a4a'); for (const u of [10, 96]) K.box(c, u, 42, 7, 38, 2, '#a86c34'); for (const u of [58]) K.box(c, u - 3, 42, 6, 38, 2, '#a86c34'); small(c, 'on', 30, 20, on === 'on'); small(c, 'under', 80, 66, on === 'under', 0.86); small(c, 'gap', 137, 66, on === 'gap', 0.86);
    K.line(c, [[194, 12], [170, 80]], '#8a5630', 6); K.line(c, [[194, 12], [218, 80]], '#a86c34', 6); for (const [a, h] of [[8, 34], [13, 50]]) K.line(c, [[194 - a, h], [194 + a, h]], '#a86c34', 4); small(c, 'ladder', 194, 68, on === 'ladder', 0.72);
    for (const u of [243, 295]) { K.shape(c, () => { c.moveTo(u - 13, 42); c.quadraticCurveTo(u - 19, 61, u - 13, 80); c.lineTo(u + 13, 80); c.quadraticCurveTo(u + 19, 61, u + 13, 42); }, '#b8743a'); K.oval(c, u, 42, 13, 4, '#d8a060'); K.line(c, [[u - 16, 53], [u + 16, 53]], '#6a6e7a', 3); K.line(c, [[u - 16, 70], [u + 16, 70]], '#6a6e7a', 3); } small(c, 'barrels', 269, 68, on === 'barrels', 0.7);
  });
}
const MAPGROUND = {};
function mapScene(c, t = 0) {
  if (!MAPGROUND.art) MAPGROUND.art = K.layer(560, 560, (d) => {
    K.sky(d, 560, 330); K.sun(d, 492, 118, 24); K.hills(d, 560, 190, 22, '#b4dc92', { seed: 4 }); K.hills(d, 560, 218, 14, '#98cc74', { seed: 9 }); K.meadow(d, 560, 230, 330, '#86c662');
    for (const [x, y, h, k] of [[40, 282, 128, 'red'], [150, 206, 78, 'plum'], [412, 206, 78, 'pear'], [524, 284, 128, 'green'], [282, 184, 58, 'red']]) { K.tree(d, x, y, h); for (const [u, v] of [[-0.2, -0.7], [0.14, -0.78], [0.22, -0.56], [-0.05, -0.55]]) fruit(d, k, x + u * h, y + v * h, h * 0.15); }
    for (const [x, y, k] of [[246, 316, 'red'], [316, 316, 'pear']]) { K.item(d, 'basket', x, y, 58); fruit(d, k, x - 8, y - 14, 22); fruit(d, k, x + 9, y - 15, 22); }
  }); MAPGROUND.art.draw(c); K.clouds(c, t, { y: 106, n: 3, s: 0.8 });
  for (let i = 0; i < 4; i++) { const p = ((t * 0.32 + i * 0.27) % 1), x = [58, 158, 404, 506][i]; fruit(c, ['red', 'plum', 'pear', 'gold'][i], x + Math.sin(p * 5) * 4, 190 + p * 100, 20, { a: K.clamp((1 - p) * 6) * K.clamp(p * 8), r: p * 3 }); }
}
export const MAP = { title: TITLE, look: HANA, music: 'apple', scene: mapScene };
/** The apple is played in the orchard, not on the board: game/minigames.js opens it. */
export const deepGame = null;

// ---------------------------------------------------------------- the strip and the cards
const STYLE = 'body.harvest #clue { visibility:hidden } #harvest { position:fixed; left:50%; top:10px; transform:translateX(-50%); z-index:22; width:min(600px, calc(100vw - 580px)); min-width:min(440px, calc(100vw - 20px)); touch-action:manipulation; cursor:default; filter:drop-shadow(0 5px 9px rgba(50,25,0,.28)) } @media (max-width: 1020px) { #harvest { width:min(560px, calc(100vw - 20px)); top:118px } } @media (max-height: 620px) { #harvest { width:min(470px, calc(100vw - 20px)) } }';
const OUT = { x: 500, y: 52, w: 48, h: 28 }, HEAR = { x: 500, y: 14, w: 48, h: 28 }, wide = (b) => ({ x: b.x - 8, y: b.y - 6, w: b.w + 16, h: b.h + 10 }), GO = { x: 190, y: 281, w: 180, h: 50 };
export const BOXES = { out: OUT, hear: HEAR, go: GO };
/** What stands over the orchard. h: the Harvest; o.leave(): the child stops in the middle, o.sfx(name), o.first. */
export class HarvestView {
  constructor(h, { leave = () => {}, sfx = () => {} } = {}) {
    Object.assign(this, { h, leave, sfx }); this.t = 0; this.since = 0; this.popT = 1; this.note = ''; this.noteT = 0; this.fx = new K.Fx(); this.mask = 0; this.dead = false; this.calm = 0; this.mode = ''; this.sound = { line: '' }; this.goT = 0;
    if (typeof document === 'undefined') return;
    const css = this.css = document.createElement('style'), cv = this.cv = document.createElement('canvas'); css.textContent = STYLE; cv.id = 'harvest'; document.head.appendChild(css); document.body.appendChild(cv); document.body.classList.add('harvest'); this.c = cv.getContext('2d');
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); e.preventDefault(); e.stopPropagation(); this.click((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.width); });
    this.onKey = (e) => { if (e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; if (this.key(e.code, e.repeat)) { e.preventDefault(); e.stopImmediatePropagation(); } }; addEventListener('keydown', this.onKey, true);
    let last = performance.now(), wait = 0; const loop = (n) => { if (this.dead) return; const dt = Math.min(0.1, (n - last) / 1000); last = n; wait += dt; if (wait > 0.024) { this.step(wait); wait = 0; this.paint(); } this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop);
  }
  /** Is a big card open? The orchard waits behind it. */
  get card() { return this.h.phase !== 'play' && !(this.h.phase === 'read' && this.h.trying); }
  get height() { return this.card ? CARD : STRIP; }
  dispose() { if (this.dead) return; this.dead = true; stop(); if (!this.cv) return; cancelAnimationFrame(this.raf); removeEventListener('keydown', this.onKey, true); this.cv.remove(); this.css.remove(); document.body.classList.remove('harvest'); }
  tell(s, sec = 2) { this.note = s; this.noteT = sec; }
  /** What the rules report (Harvest on). */
  event(name, d) {
    const { h } = this;
    if (name === 'order') { this.since = 0; this.calm = 0.5; say(this.sound, d.text, 0.88); if (h.n === 0 && this.tried) this.tell(''); }
    else if (name === 'gust') { this.tell('Gió to hơn rồi: quả rụng nhanh hơn đấy!', 3.5); this.sfx('spell_wind'); }
    else if (name === 'catch') { this.popT = 0; this.sfx(d.gold ? 'coin' : d.kind === 'rotten' ? 'wrong' : 'pickup'); if (d.kind === 'rotten') this.tell('Táo thối rơi vào giỏ! Mang ra đống ủ bỏ đi con nhé.', 3); else if (d.gold) this.tell('Táo vàng! Cô Hana lúc nào cũng nhận, nhưng nó chiếm một chỗ.', 2.4); }
    else if (name === 'full') { this.tell('Giỏ đầy 8 quả rồi! Bỏ bớt ở đống ủ (compost).', 2.4); this.sfx('tick'); } else if (name === 'tip') this.sfx('swish');
    else if (name === 'check') {
      this.since = 0; this.calm = 0.5; this.note = ''; const good = d.kind === 'right'; this.sfx(good ? 'correct' : 'wrong'); if (good && h.trying) this.tried = true;
      say(this.sound, good ? (h.trying ? SAY.tried : d.line) : d.done ? d.why : d.line, 0.9); if (good) for (const x of [56, 504]) this.fx.sparkle(x, 176, 8, 30, '#ffd84a');
    } else if (name === 'over') { this.since = 0; stop(); }
  }
  /** The three stars, over the orchard until the last words are read. note: what core/levels.js says about the level. */
  end(res) { this.res = res; this.mask = levelMask(res); this.since = 0; if (res.goal) for (const x of [38, 522]) this.fx.sparkle(x, 60, 10, 30, '#ffd84a'); }
  press() { if (this.calm > 0) return true; if (!this.card || this.h.phase === 'over') return false; this.calm = 0.35; this.goT = 0.2; stop(); this.h.close(); return true; }
  /** true: the key is ours and the game behind must not hear it. */
  key(code, repeat = false) {
    if (this.dead || this.h.phase === 'over') return false; if (code === 'KeyR') { if (!repeat) again(this.sound); return true; }
    if (this.card) { if (!['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(code)) return false; if (!repeat) this.press(); return true; }
    if (code !== 'KeyE') return false; if (!repeat && this.calm <= 0) this.h.act(); return true;
  }
  click(x, y) { if (this.dead || this.h.phase === 'over') return; if (inBox(x, y, wide(HEAR))) { again(this.sound); return; } if (this.card) { if (inBox(x, y, wide(GO))) this.press(); return; } if (inBox(x, y, wide(OUT))) { this.leave(); return; } if (this.h.zone && this.calm <= 0) this.h.act(); }
  step(dt) {
    this.t += dt; this.since += dt; this.popT = Math.min(1, this.popT + dt * 4); this.noteT -= dt; this.calm = Math.max(0, this.calm - dt); this.goT -= dt; this.fx.update(dt); const chk = this.h.check;
    if (this.h.phase === 'check' && chk && chk.kind === 'right' && this.since > 3.2) { stop(); this.h.close(); }      // praise goes by itself, a mistake waits until it is read
  }
  paint() {
    const { cv, c } = this, hh = this.height, k = Math.min(2.5, Math.max(1, cv.clientWidth / W * (globalThis.devicePixelRatio || 1))), w = Math.round(W * k), n = Math.round(hh * k); if (cv.width !== w || cv.height !== n) { cv.width = w; cv.height = n; cv.style.aspectRatio = `${W} / ${hh}`; } this.k = k;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, hh); this.draw(c, W, hh, this.t);
  }
  draw(c, w, hh, t = this.t) { if (this.h.phase === 'over') this.ending(c, t); else if (this.h.phase === 'check') this.checked(c, t); else if (this.card) this.order(c, t); else this.strip(c, t); this.fx.draw(c); }
  /** The six orders as small baskets: right, wrong, now, still to come. */
  dots(c, x, y) { for (let i = 0; i < ORDERS; i++) { const l = this.h.log[i], u = x + i * 23; if (l) { if (l.ok) K.tick(c, u, y, 9); else K.cross(c, u, y, 9); } else K.oval(c, u, y, 8.5, 8.5, i === this.h.n ? C.yellow : '#efe2c4', i === this.h.n ? C.orange : '#b99a68', 2.4); } }
  strip(c, t) {
    const { h } = this, helped = h.helper, low = h.left < 11 && !h.trying; K.card(c, 3, 3, 554, 154, { r: 16 }); K.stampPortrait(c, HANA, 38, 48, 27, { t, mood: low ? 'sad' : 'happy' });
    richText(c, h.o.text, 74, 10, 416, 76, { max: 21, min: 15, marks: h.fixed && h.marks && h.marks.length ? h.marks : h.fixed || helped ? h.o.marks : [], style: h.fixed ? 'glow' : 'line' }); K.hearButton(c, HEAR); K.button(c, OUT, 'Thoát', { px: 13, r: 8 });
    basketRow(c, 12, 88, 316, h.basket, { size: 29, top: h.zone === 'compost', bad: h.fixed ? 'rotten' : '', t, pop: this.popT });
    if (h.trying) K.label(c, 'Tập thử, chưa tính giờ', 442, 101, 15, C.good, { max: 210 }); else { const all = 60 + (h.helper ? 15 : 0) + (h.n > 3 ? 10 : 0); K.timeBar(c, 338, 102, 158, h.left / all, { h: 14, t }); K.label(c, `${Math.ceil(h.left)} s`, 526, 102, 17, low ? C.bad : TEXT, { max: 48 }); }
    if (!h.trying) this.dots(c, 352, 122); if (!h.trying) { fruit(c, 'gold', 503, 121, 20); K.label(c, `${h.golds}/${GOLD_NEED}`, 532, 122, 15, TEXT); }
    const z = h.zone, ready = z && h.ready(z), hint = this.noteT > 0 && this.note ? this.note : z === 'compost' ? (h.basket.length ? 'Đứng yên: quả trên cùng (viền cam) sẽ được bỏ ra.' : 'Đây là đống ủ. Giỏ của con đang trống.') : ready ? 'Đứng yên để đặt giỏ, hoặc nhấn E.' : z ? (h.basket.length ? 'Giỏ này cô xem rồi. Con sửa lại đã nhé!' : 'Giỏ đang trống. Con đi hứng quả đã!') : h.basket.length >= SLOTS ? 'Giỏ đầy rồi. Mang đi thôi!' : h.trying && !h.basket.length ? 'Chạy tới bóng tròn trên đất và đứng đó: quả sẽ rơi vào giỏ trên đầu.' : h.level === 3 ? 'Hứng đủ rồi thì đứng yên trước đúng cái giỏ cô nói.' : 'Hứng đủ rồi thì mang lại vòng tròn cạnh cô Hana.';
    K.label(c, hint, 280, 145, 14.5, this.noteT > 0 && this.note ? '#b0501a' : K.SOFT, { max: 530, weight: 700 });
  }
  order(c, t) {
    const { h } = this, k = K.pop(K.clamp(this.since / 0.28)), final = h.o.part === 'final'; K.at(c, 280, 170, { s: Math.max(0.02, k) }, () => K.at(c, -280, -170, {}, () => {
      K.card(c, 4, 22, 552, 322, { r: 20, lw: 4 }); K.ribbon(c, `Basket ${h.n + 1} of ${ORDERS}`, 280, 24, { px: 23, col: final ? C.red : C.orange }); K.stampPortrait(c, HANA, 66, 118, 42, { t, mood: this.since < 2.6 ? 'talk' : 'happy' }); K.box(c, 126, 56, 368, 132, 16, '#ffffff', '#6a4420', 2.6); K.poly(c, [[129, 110], [113, 122], [129, 134]], '#ffffff', null); K.line(c, [[126, 109], [112, 122], [126, 135]], '#6a4420', 2.6);
      richText(c, h.o.text, 138, 62, 342, 120, { max: 26, min: 18, marks: h.helper ? h.o.marks : [], style: 'line' }); K.hearButton(c, HEAR); this.dots(c, 222, 210);
      const vi = final ? 'Đơn lớn! Gió thổi mạnh, quả rụng nhanh hơn. Đọc hết câu rồi hãy chạy.' : 'Con cứ đọc hết câu, đồng hồ đang chờ. Đọc xong thì chạy đi hứng quả!'; K.para(c, vi, 40, 226, 480, 48, { max: 17, min: 14, col: K.SOFT }); K.button(c, GO, 'Go!', { key: 'E', tone: 'green', px: 23, state: this.goT > 0 ? 'pressed' : 'normal' });
    }));
  }
  checked(c, t) {
    const { h } = this, d = h.check, ok = d.kind === 'right', sheep = d.kind === 'sheep', k = K.pop(K.clamp(this.since / 0.28)), third = h.level === 3, [title, col] = ok ? [h.trying ? 'Well done!' : 'Right!', C.good] : !d.done ? ['Look again', C.orange] : d.kind === 'time' ? ['Time is up', C.bad] : ['Not this time', C.bad];
    K.at(c, 280, 170, { s: Math.max(0.02, k) }, () => K.at(c, -280, -170, {}, () => {
      K.card(c, 4, 22, 552, 322, { r: 20, lw: 4, tone: ok ? 'good' : 'paper' }); K.ribbon(c, title, 280, 24, { px: 23, col }); if (sheep) K.at(c, 58, 80, { s: 0.78 }, () => K.animal(c, 'sheep', 0, 0, 70, { t, mood: 'talk' })); else K.stampPortrait(c, HANA, 58, ok ? 92 : 66, ok ? 34 : 25, { t, mood: ok ? 'glad' : this.since < 2 ? 'talk' : 'happy' }); K.hearButton(c, HEAR);
      K.para(c, ok && h.trying ? SAY.tried : d.kind === 'lost' && !d.counts.rotten ? 'That was not what I needed.' : d.line, 98, 50, 392, 38, { max: 21, min: 16, align: 'left' });
      if (ok) { K.para(c, h.o.text, 98, 88, 440, 56, { max: 17, min: 15, align: 'left', col: K.SOFT }); basketRow(c, 92, 154, 376, d.basket, { size: 34, t }); if (!h.trying) { K.label(c, `+${d.pts} điểm`, 280, 232, 27, C.good); K.label(c, h.fixed ? 'Đúng sau khi sửa.' : d.gold ? 'Đúng ngay lần đầu, có cả táo vàng!' : 'Đúng ngay lần đầu!', 280, 262, 16, K.SOFT, { weight: 700 }); } else K.para(c, 'Giờ mới tính giờ và tính điểm. Hứng thừa quả thì mang ra đống ủ (compost heap) nhé!', 60, 216, 440, 60, { max: 18, min: 15, col: K.SOFT }); }
      else if (!d.done) { K.box(c, 24, 94, 512, 74, 12, '#fff8e2', '#d8b26a', 2); richText(c, h.o.text, 36, 96, 488, 70, { max: 21, min: 15, marks: d.marks, align: 'center' }); K.label(c, 'Giỏ của con:', 30, 200, 16, K.SOFT, { align: 'left', weight: 700 }); basketRow(c, 134, 178, 394, d.basket, { size: 34, bad: d.counts.rotten ? 'rotten' : '', t }); K.para(c, d.kind === 'rotten' ? 'Mang ra đống ủ: quả trên cùng ra trước, bỏ tới khi hết quả thối.' : 'Con được sửa một lần. Đọc lại những chữ tô vàng, thiếu thì hứng thêm, thừa thì bỏ ở đống ủ.', 34, 232, 492, 48, { max: 16, min: 14, col: K.SOFT }); }
      else {
        K.box(c, 24, 90, 512, 54, 12, '#fff8e2', '#d8b26a', 2); richText(c, h.o.text, 34, 91, 492, 52, { max: 18, min: 15, marks: d.marks, align: 'center' }); K.para(c, h.o.why, 30, 146, 500, 44, { max: 18, min: 15, col: '#1f7a34' });
        if (third) { K.label(c, h.o.closed ? 'Đáp án:' : 'Ví dụ:', 28, 204, 15, K.SOFT, { align: 'left', weight: 700 }); groups(c, 28, 236, h.o.goal, 28); places(c, 240, 192, h.o.place); } else { K.label(c, 'Giỏ của con', 28, 210, 15, K.SOFT, { align: 'left', weight: 700 }); basketRow(c, 120, 192, 330, d.basket, { size: 24, bad: d.counts.rotten ? 'rotten' : '', t }); K.label(c, h.o.closed ? 'Đáp án' : 'Ví dụ', 28, 254, 15, K.SOFT, { align: 'left', weight: 700 }); groups(c, 124, 254, h.o.goal, 32); K.tick(c, 480, 254, 12); }
      }
      K.button(c, GO, d.done ? 'Go on' : 'Try again', { key: 'E', tone: 'green', px: 21, state: this.goT > 0 ? 'pressed' : 'normal' });
    }));
  }
  ending(c, t) { const { res, h } = this; if (!res) return; levelEnd(c, LEVELS[h.level - 1], { title: res.goal ? 'A great harvest!' : 'Good try!', line: `Hana liked ${res.right} of your ${ORDERS} baskets.`, mask: this.mask, pts: res.pts, k: this.since * 1.6, t, x: 70, y: 40, w: 420, h: 254 }); }
}
/** What Hana says before the fruit falls: short after the first time. */
export function talk(lv) {
  const row = LEVELS[lv.level - 1], how = lv.level === 3 ? LINES.how3 : LINES.how, idea = { en: row.idea.en, vi: row.idea.vi }; return (lv.first ? (lv.level === 1 ? [LINES.hello, how, idea] : lv.level === 3 ? [idea, how] : [idea, LINES.heap]) : [idea]).map((x) => ({ who: 'Hana', ...x }));
}
