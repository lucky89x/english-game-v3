// (22/12) The board of Dream Weaver (ui/landgames.js dreamGame): an open storybook in a night sky. The story is written on the left page, the right
// page holds a picture that is woven a little further with every sentence (ui/art/story_pictures.js). Only drawing: the rules stay in dreamGame.
import * as K from './kit.js';
import * as P from './pics.js';
import { skipNote } from './rescue.js';
import { PICTURE, PICTURES } from './story_pictures.js';

const { C, INK } = K, W = 560, MID = 300, PIC = { x: 311, y: 60, ...PICTURE }, NELL = K.LOOKS.weaver, PLUM = '#4a2a78', LEFT = { x: 34, w: 248, top: 60 };
/** A sea of clouds made with Blender, w wide, its top at y, in the colour tint. False while the picture is not there. */
const SEAS = new Map();
export function cloudSea(c, y, w = 560, tint = '', k = 0.5) {
  const id = [w, tint, k].join(), h = Math.round(w * 0.365); let l = SEAS.get(id);
  if (!l) { l = { there: false }; l.pic = K.layer(w, h, (d) => { l.there = P.scene(d, 'balloon_clouds', 0, 0, w, h); if (l.there && tint) { d.globalCompositeOperation = 'source-atop'; d.globalAlpha = k; d.fillStyle = tint; d.fillRect(0, 0, w, h); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over'; } }); SEAS.set(id, l); }
  l.pic.draw(c, 0, y); return l.there;
}
const paintSky = (c) => {
  K.sky(c, W, W, '#1f2656', '#4d419a', '#b47ac4'); K.stars(c, W, 540, 90); if (cloudSea(c, 452, 560, '#8a62cc', 0.62)) return;
  for (let i = 0; i < 8; i++) K.cloud(c, i * 84 - 12, 548 + (i % 2) * 8, 1.7 + (i % 3) * 0.25, '#a78ad6', '#8468ba', 1); for (let i = 0; i < 7; i++) K.cloud(c, i * 96 + 20, 566 + (i % 2) * 4, 1.7, '#cdb4ec', '#a78ad6', 1);
};
/** The open book, h high from the top of the board: a leather cover with gold corners, a stack of leaves, two pages. */
function paintBook(c, h) {
  const top = 12, bot = top + h, page = (x0, x1) => { const d = x1 > x0 ? 1 : -1; c.moveTo(x0, top + 14); c.bezierCurveTo(x0 + d * 24, top + 2, x1 - d * 90, top + 2, x1, top + 6); c.lineTo(x1, bot - 12); c.bezierCurveTo(x1 - d * 90, bot - 16, x0 + d * 24, bot - 16, x0, bot - 5); };
  K.box(c, 8, top + 3, 544, h, 14, 'rgba(20,12,50,.35)', null); K.box(c, 8, top - 4, 544, h + 2, 13, '#7a4aa6', INK, 3); K.box(c, 12, top, 536, h - 6, 10, null, '#a678cc', 2);
  for (const [x, y, a, b] of [[8, top - 4, 1, 1], [552, top - 4, -1, 1], [8, bot - 2, 1, -1], [552, bot - 2, -1, -1]]) K.poly(c, [[x, y], [x + a * 26, y], [x, y + b * 26]], '#f0c04a', INK, 2.2);
  for (let i = 3; i >= 0; i--) for (const [x0, x1] of [[MID, 15 + i * 2.4 - 3], [MID, 545 - i * 2.4 + 3]]) K.at(c, 0, i ? 4 - i : 0, {}, () => K.shape(c, () => page(x0, x1), i ? '#e9dcc0' : '#fffaec', i ? '#b99f78' : '#8a6a44', i ? 1.2 : 2));
  for (const d of [-1, 1]) { const g = c.createLinearGradient(MID, 0, MID + d * 34, 0); g.addColorStop(0, 'rgba(110,70,40,.34)'); g.addColorStop(1, 'rgba(110,70,40,0)'); c.fillStyle = g; c.fillRect(d < 0 ? MID - 34 : MID, top + 12, 34, h - 24); } K.line(c, [[MID, top + 13], [MID, bot - 6]], '#8a6a44', 2);
  // a pale moon and stars printed in the paper, under the words
  K.shape(c, () => { c.arc(158, bot - 76, 42, 0.5, 5.2); c.bezierCurveTo(150, bot - 100, 156, bot - 60, 194, bot - 56); }, '#f8edd2', null); for (const [x, y, q] of [[208, 104, 9], [100, 122, 7], [226, 60, 6], [84, 48, 8]]) K.star(c, x, bot - y, q, '#f8edd2', null);
  // the title line and small stitches down the edge of the written page
  K.line(c, [[34, 51], [282, 51]], '#d8b8ea', 2); K.star(c, 158, 51, 6, '#f0c04a', '#8a6a44', 1.4, 4, 0.4);
}

/** A sentence to choose: one line when it fits (17 down to 15 units), or else two lines of about the same length. */
const LINES = new Map();
function choice(c, s, w) {
  let f = LINES.get(s); if (f) return f; c.font = '800 16px sans-serif'; const long = c.measureText(s).width, one = Math.floor(Math.min(17, w / long * 16 - 0.05) * 2) / 2;
  if (one >= 15) f = { px: one, lines: [s] }; else { let at = Math.min(w, long * 0.54); do { f = { px: 16, lines: K.wrapText(c, s, 16, at) }; at += 12; } while (f.lines.length > 2 && at <= w); }
  if (LINES.size > 200) LINES.clear(); LINES.set(s, f); return f;
}

/** Keeps the layers and the small motion of one game. draw(c, g, t, { btn, NEXT, HEAR, off, steps, total, stories, good, guest }) */
export function dreamArt() {
  let last = 0, seen = null, age = 9, q = null, name = '', stage = 0, wove = 9, px = 18, memo = '', set = null, sheet = 0, moonUp = 0, done = false, log = []; const fx = new K.Fx();
  const sky = K.layer(W, W, paintSky), low = K.layer(W, 344, (c) => paintBook(c, 326)), tall = K.layer(W, 398, (c) => paintBook(c, 380));
  // two pictures: the one that is there and the one that is being woven over it
  const pics = [0, 1].map(() => { const p = { name: '', stage: 0 }; p.layer = K.layer(PIC.w, PIC.h, (c) => { const s = PICTURES[p.name]; if (s) s.back(c, p.stage); }); return p; });
  const put = (p, n, s) => { if (p.name === n && p.stage === s) return; p.name = n; p.stage = s; p.layer.redraw(); };
  function step(g, t, told) {
    const dt = K.clamp(t - last, 0, 0.1); last = t; age += dt; wove += dt; sheet += dt; fx.update(dt); if (g.q !== q) { q = g.q; sheet = 0; }
    if (g.shown !== seen) { seen = g.shown; age = 0; if (seen) { log[g.k - 1] = seen.ok ? 'right' : 'wrong'; if (seen.ok) fx.sparkle(PIC.x + PIC.w / 2, PIC.y + 110, 14, 100); } }
    const open = g.hold > 0 || g.pause > 0 || g.over; moonUp = K.clamp(moonUp + (open ? dt : -dt * 3) * 1.6);
    if (!g.q) return; const s = Math.min(4, g.q.so.length - 1 + (told ? 1 : 0));
    if (g.q.title !== name) { name = g.q.title; stage = s; wove = 9; px = 18; log = []; put(pics[0], name, s); }
    else if (s > stage) { stage = s; wove = 0; pics.reverse(); put(pics[0], name, s); }
  }
  function picture(c, t) {
    const { x, y, w, h } = PIC, k = K.ease(K.clamp(wove / 0.9)), show = (p) => { p.layer.draw(c); const s = PICTURES[p.name]; if (s) s.live(c, p.stage, t); };
    K.box(c, x - 6, y - 5, w + 12, h + 12, 9, 'rgba(90,60,40,.2)', null); K.box(c, x - 6, y - 7, w + 12, h + 13, 9, '#f2d9a4', INK, 2.4);
    c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); if (k < 1) { show(pics[1]); c.beginPath(); c.rect(0, 0, w * k, h); c.clip(); } show(pics[0]); c.restore();
    // golden stitches round the picture, and the needle that weaves the new part
    c.setLineDash?.([7, 5]); K.box(c, x - 2, y - 3, w + 4, h + 5, 6, null, '#b9782e', 2); c.setLineDash?.([]);
    if (k < 1) { const nx = x + w * k, ny = y + h * (0.5 + 0.42 * Math.sin(k * 24)); K.line(c, [[nx, y], [nx, y + h]], 'rgba(255,214,90,.9)', 3); K.at(c, nx, ny, { r: Math.cos(k * 24) > 0 ? 0.5 : -0.5 + Math.PI }, () => { K.poly(c, [[-3, -16], [3, -16], [0, 18]], '#eef2fa', INK, 1.8); K.oval(c, 0, -13, 1.2, 2.6, INK, null); }); }
  }
  /** The written page: the biggest letters that fit, never growing again inside one story. */
  function words(c, g, told, page) {
    const lines = [...g.q.so, ...(told ? [g.q.right] : [])], room = (page ? 380 : 326) - LEFT.top - 6 - (told || page ? 0 : 25), key = lines.length + '|' + g.q.title + '|' + page + '|' + !!told;
    if (memo !== key) { memo = key; if (page) px = 18; for (; ; px -= 0.5) { set = lines.map((s) => K.wrapText(c, s, px, LEFT.w, 700)); const high = set.reduce((n, ls) => n + ls.length * px * 1.2 + px * 0.42, 0); if (high <= room || px <= 14) break; } }
    let y = LEFT.top + px * 0.72; set.forEach((ls, i) => { const fresh = g.shown && i === set.length - 1; if (fresh) { K.box(c, LEFT.x - 7, y - px * 0.72, LEFT.w + 12, ls.length * px * 1.2 + px * 0.24, 6, g.shown.ok ? '#d6f3cd' : '#fff0b4', null); if (!g.shown.ok) K.tick(c, LEFT.x - 9, y, 7.5, true, K.clamp(age / 0.3)); } for (const ln of ls) { K.label(c, ln, LEFT.x + (fresh && !g.shown.ok ? 3 : 0), y, px, fresh ? '#125a26' : '#2a1a40', { align: 'left', weight: 700 }); y += px * 1.2; } y += px * 0.42; });
    foot = y;
  }
  function quill(c, t) {
    // the empty line that waits for its sentence, with a quill
    const y = foot + 1; K.label(c, '…?', LEFT.x, y, 19, '#7a4aa6', { align: 'left' }); c.setLineDash?.([6, 6]); K.line(c, [[LEFT.x + 30, y + 7], [LEFT.x + LEFT.w, y + 7]], '#b99ad4', 2.2); c.setLineDash?.([]);
    K.at(c, LEFT.x + 40 + Math.sin(t * 1.6) * 5, y + 6, { r: 1.18 + Math.sin(t * 3.2) * 0.05, s: 0.95 }, () => { K.shape(c, () => { c.moveTo(-1, -5); c.bezierCurveTo(-9, -16, -7, -32, 3, -40); c.bezierCurveTo(9, -28, 7, -14, 1, -5); }, '#8fc0ee', INK, 1.8); K.line(c, [[0, 0], [2, -34]], INK, 1.8); });
  }
  /** Between two stories a leaf turns over. */
  function leaf(c, g) { const k = K.ease(K.clamp((1.2 - g.pause) / 0.9)); if (k <= 0 || k >= 1) return; const s = Math.cos(k * Math.PI), x = MID + s * 244, up = Math.sin(k * Math.PI) * 14; K.shape(c, () => { c.moveTo(MID, 25); c.quadraticCurveTo(MID + s * 120, 14 - up, x, 18 - up); c.lineTo(x, 326 - up); c.quadraticCurveTo(MID + s * 120, 320 - up, MID, 333); }, s > 0 ? '#fff6df' : '#f3e4c6', '#8a6a44', 2); if (s > 0.1) for (let i = 0; i < 5; i++) K.star(c, MID + s * (50 + i * 40), 90 + (i % 2) * 120, 8 * s, '#f0d8a0', null, 0, 4, 0.35); }
  function night(c, t) {
    sky.draw(c); const k = K.ease(moonUp); if (k <= 0) return; c.globalAlpha = k; K.moon(c, 486, 462 + (1 - k) * 50, 32); c.globalAlpha = 1;
    for (const [x, y, s, v] of [[430, 498, 1.05, 5], [40, 440, 0.8, 8], [532, 420, 0.7, 6]]) K.cloud(c, x + Math.sin(t * 0.3 + v) * 10, y, s, '#b9a0e2', '#957acb', k);
  }
  function choices(c, g, o) {
    for (let i = 0; i < 3; i++) {
      const sh = g.shown, right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok, born = K.clamp((sheet - i * 0.05) / 0.25), b = o.btn(i); if (born < 1) c.globalAlpha = 0.4 + 0.6 * born;
      const k = K.clamp(age / 0.45), ink = right ? '#144a22' : bad ? '#6e2210' : K.TEXT; K.button(c, b, '', { key: String(i + 1), tone: 'cream', state: right ? 'right' : bad ? 'wrong' : 'normal', k });
      // the sentence keeps clear of the corner where the tick or the cross appears
      K.at(c, b.x + b.w / 2 + (bad ? K.shake(k) : 0), b.y + b.h / 2, { s: right && k < 1 ? 1 + Math.sin(k * Math.PI) * 0.06 : 1 }, () => { const f = choice(c, g.q.options[i], b.w - 62); f.lines.forEach((ln, n) => K.label(c, ln, -b.w / 2 + 40, -2.5 + (n - (f.lines.length - 1) / 2) * 19.5, f.px, ink, { align: 'left' })); }); c.globalAlpha = 1;
    }
  }
  // the words and the sentences to choose stand still most of the time: they are kept as one finished picture until something changes
  let G = null, O = null, was = '', foot = 0; const still = K.layer(W, W, (c) => { if (G) written(c, G, O); });
  function written(c, g, o) {
    const page = g.hold > 0 || g.over, told = !!g.shown || page; K.label(c, g.q.title, 158, 35, 20, PLUM, { max: 246 }); K.steps(c, 330, 36, Array.from({ length: o.steps }, (_, i) => log[i] || (i === g.k - 1 && !page ? 'now' : '')), 26, 7.5); K.hearButton(c, o.HEAR, o.off); words(c, g, told, page); if (!page && g.pause <= 0) choices(c, g, o);
  }
  function panels(c, g, o) {
    if ((g.shown && age < 0.5) || sheet < 0.5) { written(c, g, o); was = ''; return; }
    const key = [g.si, g.k, g.shown ? g.shown.i : 'ask', g.hold > 0, g.pause > 0, g.over, o.off].join('|'); if (key !== was) { was = key; G = g; O = o; still.redraw(); } still.draw(c);
  }
  function lower(c, g, t, o) {
    if (g.hold > 0) {
      const who = K.ease(K.clamp(g.held / 0.4)); K.person(c, NELL, 96, 548 + (1 - who) * 120, 118, { t, mood: 'glad', arm: 'give', item: 'book', itemSize: 40 });
      K.button(c, o.NEXT, 'Next', { key: 'Space', tone: 'sun', px: 22, state: g.held > 0.5 ? 'normal' : 'off' }); K.arrow(c, 326, 442, 9, 'right', C.orange, INK);
    } else if (g.over) {
      if (!done) { done = true; fx.confetti(320, 440, g.right >= o.good ? 34 : 12); } const k = K.clamp(g.endT / 0.45); fx.draw(c); K.person(c, NELL, 58, 548, 118, { t, mood: 'glad', arm: g.right >= o.good ? 'up' : 'wave', hop: Math.max(0, Math.sin(t * 5)) * 0.06 });
      K.endCard(c, `${g.right} / ${o.total}`, g.right >= o.good ? (o.guest ? 'What a lovely story!' : 'Your story became a painting!') : 'Weave another story!', { x: 116, y: 402, w: 380, h: 146, got: Math.floor(g.right / o.total * 3), of: 3, k, t, tone: 'lilac' });
    } else if (g.pause > 0) K.ribbon(c, 'A new story begins…', 280, 424, { px: 21, col: '#8a55b8' });
  }
  return { draw(c, g, t, o) {
    const page = g.hold > 0 || (g.over && !!g.q), told = !!g.shown || page; step(g, t, told); night(c, t); (page ? tall : low).draw(c); if (!g.q) return;
    panels(c, g, o); if (!told && g.pause <= 0) quill(c, t); picture(c, t); if (g.pause > 0) leaf(c, g); if (page) K.ribbon(c, 'The end', PIC.x + PIC.w / 2, 362, { px: 18, col: '#8a55b8' });
    lower(c, g, t, o); skipNote(c, g, 549); if (!done) fx.draw(c);
  } };
}
