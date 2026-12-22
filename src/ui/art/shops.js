// (22/12) What the three shops of the harbour share (Style Studio, Seaside Café, Beauty Salon): the order card, the choice cards, the two
// buttons, the speech bubble of the customer, and the people who wait, are served and walk out again. Drawing only: the rules stay in the games.
import * as K from './kit.js';
import { noEnglishVoice } from '../speech.js';

/** Where the two buttons of every shop are (the click zones of the games cover them: y 486–540, x 236–390 and from 400). */
const LISTEN = { x: 236, y: 487, w: 150, h: 52 }, SERVE = { x: 400, y: 487, w: 150, h: 52 };

/** The three shades of a named colour: m the colour itself, d its folds, l its light side. White folds are cool grey, black shows a soft shine. */
const SHADES = new Map();
export function shades(col) {
  let s = SHADES.get(col); if (s) return s;
  if (col === '#f4f4f4') s = { m: '#fdfdff', d: '#c9cedd', l: '#ffffff', trim: '#aab2c8' };
  else if (col === '#2a2a30') s = { m: '#34343e', d: '#17171d', l: '#6d6d80', trim: '#8a8aa0' };
  else s = { m: col, d: K.darker(col, 0.3), l: K.lighter(col, 0.38), trim: K.lighter(col, 0.72) };
  SHADES.set(col, s); return s;
}

/** A small picture painted once and kept: pic('id', w, h, (c) => …) gives the layer back. */
const KEPT = new Map();
export function pic(id, w, h, paint, zoom = 1) { let l = KEPT.get(id); if (!l) { if (KEPT.size > 90) KEPT.clear(); l = K.layer(w, h, paint, zoom); KEPT.set(id, l); } return l; }

/** The place nearest to v that falls on a whole dot of the canvas: a kept picture is copied several times faster there. */
export const onDot = (c, v) => { const k = c.canvas && c.canvas.width > 0 ? c.canvas.width / 560 : 1; return Math.round(v * k) / k; };

/** The right half of the board (tabs and choice cards): painted again only when key changes, copied in every other frame. */
export function halfBoard(paint) { let was = null; const l = K.layer(336, 400, (c) => { c.save(); c.translate(-224, -86); paint(c); c.restore(); }); return (c, key) => { if (key !== was) { was = key; l.redraw(); } l.draw(c, onDot(c, 224), onDot(c, 86)); }; }

/** One picture that is kept while its key stays the same: slot(w, h) gives draw(c, key, x, y, paint). For a dish, a dressed figure, hands. */
export function slot(w, h, zoom = 1) { let was = null, fn = null; const l = K.layer(w, h, (c) => fn(c), zoom); return (c, key, x, y, paint) => { fn = paint; if (key !== was) { was = key; l.redraw(); } l.draw(c, x, y); }; }

/** One thing to choose: a white card, or a sunny one with a tick when it is chosen. */
export function choice(c, x, y, w, h, on) {
  K.box(c, x, y + 3.5, w, h, 12, on ? '#c9761e' : 'rgba(70,36,14,.26)', null); K.box(c, x, y, w, h, 12, on ? '#ffe48a' : '#fffdf6', on ? '#a8521a' : '#8a6a4c', on ? 3.4 : 2);
  if (on) K.tick(c, x + w - 7, y + 6, 8.6);
}
/** A tab: the chosen one is coloured and stands a little higher. */
export function tab(c, x, y, w, h, on, col) { K.box(c, x, y + 3, w, h, 9, on ? K.darker(col, 0.35) : 'rgba(70,36,14,.26)', null); K.box(c, x, y, w, h, 9, on ? col : '#fffdf6', on ? K.INK : '#8a6a4c', on ? 2.6 : 2); if (on) K.box(c, x + 4, y + 2.6, w - 8, 4, 2, 'rgba(255,255,255,.4)', null); }

// The card, the bubble and the buttons are kept pictures: fitting a sentence again in every frame would cost more than all the rest.
const CARD = slot(560, 90), BUBBLE = slot(236, 104), FOOT = slot(330, 66);
/** The order at the top: who asks (a portrait), the name line, the sentence as big as it fits. face(c, x, y, r) draws the portrait. */
export function orderCard(c, name, sentence, tone, face) {
  CARD(c, name + sentence + tone[1], 0, 0, (d) => { K.card(d, 10, 6, 540, 77, { tone }); K.label(d, name, 86, 21, 14, tone[1], { align: 'left' }); K.para(d, sentence, 86, 30, 452, 48, { max: 19, min: 14, align: 'left' }); }); face(c, 47, 44.5, 28);
}
/** What the customer says about the work: a bubble under the figure, its tip pointing up at the speaker. a: how clear (it fades at the end).
 *  gone(c, x, y, r): when the speaker has left already (the child works for the next customer), the bubble has no tip and shows this small face. */
export function reply(c, text, ok, tipX, tipY, a, gone = null) {
  if (a <= 0) return; const s = Math.min(1, a * 3);
  K.at(c, 117, 508, { a: s, s: 0.9 + 0.1 * s }, () => BUBBLE(c, text + ok + tipY + !!gone, -118, -56, (d) => K.at(d, 118, 56, {}, () => { K.box(d, -109, -36, 218, 82, 13, 'rgba(60,30,10,.25)', null); if (gone) K.card(d, -109, -40, 218, 82, { tone: ok ? 'good' : 'paper', r: 13, lift: 0 }); else K.bubble(d, -109, -40, 218, 82, tipX - 117, tipY - 508, { tone: ok ? 'good' : 'paper', r: 13 }); K.para(d, text, -101, -37, 202, 76, { max: 19, min: 13 }); })));
  if (gone && a > 0.35) gone(c, 23, 459, 15);
}
/** "Listen again" and the button that ends a customer. down: 'hear' or 'done' while it is pressed. */
export function buttons(c, word, tone, down, off = false) {
  const mute = noEnglishVoice(); FOOT(c, word + tone + down + off + mute, onDot(c, 228), onDot(c, 481), (q) => K.at(q, -228, -481, {}, () => {
    K.button(q, LISTEN, 'Listen again', { tone: 'cream', px: 16, state: down === 'hear' ? 'pressed' : 'normal', iconW: 26, icon: (d, x, y) => K.speaker(d, x, y, 9.5, mute) });
    K.button(q, SERVE, word, { tone, px: 21, state: off ? 'off' : down === 'done' ? 'pressed' : 'normal', iconW: 30, icon: off ? null : (d, x, y) => K.tick(d, x + 6, y, 12) });
  }));
}

const mixUp = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** The customers of one game. pool: looks; fits(look, order) says who may ask for what (never the seeded chance of the game: Math.random).
 *  serve(show, ok) keeps the finished work on the stage for some seconds, so the child sees the reaction to it; touch() ends that at once
 *  (the child already works for the next one). view() is what to draw now. */
export class Folk {
  constructor(pool, total, fits = () => true) { this.wait = mixUp(pool); this.total = total; this.fits = fits; this.now = null; this.last = null; this.lastT = 0; this.age = 0; this.hold = 1; this.log = []; this.past = []; this.fx = new K.Fx(); this.down = ''; this.downT = 0; }
  next(order) { const i = Math.max(0, this.wait.findIndex((l) => this.fits(l, order))); this.now = this.wait.splice(i, 1)[0]; this.age = 0; return this.now; }
  /** ok: 1 all right, 0 some of it, -1 nothing. more: the next order, or null after the last customer. */
  serve(show, ok, points, more, hold = 2.4) { this.last = { who: this.now, ok, ...show }; this.lastT = this.hold = hold; this.stay = !more; this.log.push(ok); this.past.push(this.now); this.press('done'); if (more) this.next(more); if (points > 0) this.fx.word('+' + points, 40, 250, ok > 0 ? K.C.good : K.C.orange, 26); if (ok > 0) { this.fx.confetti(44, 300, 11, 0.6); this.fx.confetti(188, 300, 11, 0.6); for (const [x, y] of [[30, 190], [202, 180], [196, 260]]) this.fx.love(x, y, 1); } }
  touch() { if (!this.stay && this.lastT > 0) { this.lastT = 0; this.age = 1; } }
  press(what) { this.down = what; this.downT = 0.16; }
  update(dt) { this.fx.update(dt); this.downT = Math.max(0, this.downT - dt); if (!this.downT) this.down = ''; if (this.lastT > 0) { if (!this.stay || this.lastT > 0.6) this.lastT = Math.max(0, this.lastT - dt); if (!this.lastT) this.age = 0; } else this.age += dt; }
  /** { who, show, ok, k (seconds since the reaction began), dx (walking in from the left or out to it), walk } */
  view() {
    if (this.lastT > 0) { const k = this.hold - this.lastT, out = this.stay ? 0 : K.clamp(1 - this.lastT / 0.4); return { who: this.last.who, show: this.last, ok: this.last.ok, k, dx: -230 * out * out, walk: out > 0 ? 1 : 0 }; }
    const a = K.clamp(this.age / 0.45); return { who: this.now, show: null, ok: null, k: 0, dx: -230 * (1 - a) * (1 - a), walk: a < 1 ? 1 : 0 };
  }
  /** Those who still wait, in the order of the line. */
  line() { return this.wait.slice(0, Math.max(0, this.total - this.log.length - 1)); }
}
/** People who wait on the floor (the same small people as in the other games), and the owner of the shop at the right end. */
export function waiting(c, folk, looks, owner, t, glad) {
  looks.forEach((l, i) => K.stampPerson(c, l, 264 + i * 49, 479, 66, { mood: 'happy', hop: glad ? Math.abs(Math.sin(t * 8 + i)) * 0.18 : 0, lean: Math.sin(t * 1.3 + i * 1.9) * 0.025 }));
  K.stampPerson(c, owner, 510, 479, 96, { mood: glad ? 'glad' : 'happy', arm: glad ? 'up' : 'hips', hop: glad ? Math.abs(Math.sin(t * 8)) * 0.14 : 0, lean: Math.sin(t * 1.1) * 0.012 });
}
