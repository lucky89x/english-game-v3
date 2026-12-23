// (22/12, turn 140) The pictures of Pyramid Doors (ui/pyramid.js): torch-lit sandstone, stones with carvings, clumsy mummies, a small explorer,
// the cut-away pyramid of the opening and the little scenes between the floors. Everything is drawn with ui/art/kit.js; nothing is loaded.
// (23/12) The figures, stones and walls are pictures made in Blender (tools/boards/b_pyramid.py, scenes_desert.py); the drawings here stay for when a picture is missing.
// Still things are painted once into layers (roomArt, mapArt); the figures are drawn in every frame.
// Never draw a torch in a room whose sentences speak of a lamp, never draw a crack before the child has stepped wrong, and never use a lamp,
// statue, jar, chair or drum as decoration: the sentences point at these things.
import * as K from './art/kit.js';
import * as P from './art/pics.js';
const { INK, TAU, at, box, oval, poly, line, bend, arc, shape, inside, limb, star, label, layer, chance, clamp, ease } = K;

export const SCARF = { blue: '#2f6fd0', red: '#d8382e', green: '#2f9a4c', yellow: '#efb21c' };
const LINEN = '#f4ead0', FOLD = '#cbb98c', FLOOR = '#e8c690', JOINT = '#c79a60', TOP = '#8f5a36', TOP2 = '#a86e44', GOLD = '#f2b92e';
const STONE = '#a9b0bd', STONE2 = '#c9cfd8', STONE3 = '#6d7485';
export const TH = 78;
const sq = (c, name, x, y, cw, ch) => P.has('py_' + name) && (at(c, x + cw / 2, y + ch / 2, { sx: cw / 100, sy: ch / 94 }, () => P.pic(c, 'py_' + name)), true);
/** A stone box in the wall for a thing that stands there. */
const let_in = (c, x, y, w, h) => P.has('py_niche') && (at(c, x + w / 2, y + h / 2, { sx: w / 34, sy: h / 56 }, () => P.pic(c, 'py_niche')), true);
/** A piece of a wall: the picture with its middle at (ax, ay), cut to the box (x, y, w, h). */
const part = (c, name, x, y, w, h, ax, ay, flip = false) => { if (!P.has('py_' + name)) return false; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); at(c, ax, ay, { flip }, () => P.pic(c, 'py_' + name)); c.restore(); return true; };

// ---------------------------------------------------------------- the ten carved pictures, inside a circle of radius 24 round (0, 0)
const PICS = {
  sun(c) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly(c, [[Math.cos(a - 0.22) * 13, Math.sin(a - 0.22) * 13], [Math.cos(a) * 24, Math.sin(a) * 24], [Math.cos(a + 0.22) * 13, Math.sin(a + 0.22) * 13]], '#ffb81e', INK, 2); } oval(c, 0, 0, 13.5, 13.5, '#ffd84a', INK, 2.4); },
  moon(c) { shape(c, () => { c.arc(-2, 0, 21, 0.75, TAU - 0.75); c.quadraticCurveTo(-4, -8, -4, 0); c.quadraticCurveTo(-4, 8, 13.4, 14.3); }, '#eef4ff', INK, 2.6); oval(c, -14, -3, 2.6, 2.6, '#b9c8e8', null); oval(c, -11, 8, 1.9, 1.9, '#b9c8e8', null); },
  eye(c) { bend(c, [-6, 9], [-6, 20], [-14, 21], INK, 4); bend(c, [6, 9], [12, 20], [21, 17], INK, 4); shape(c, () => { c.moveTo(-24, 0); c.quadraticCurveTo(0, -22, 24, 0); c.quadraticCurveTo(0, 18, -24, 0); }, '#ffffff', INK, 2.8); oval(c, 0, -1, 8.6, 8.6, '#2aa7b8', INK, 2.2); oval(c, 0, -1, 3.6, 3.6, INK, null); bend(c, [-24, -9], [0, -29], [24, -9], INK, 3.4); },
  cat(c) { poly(c, [[-19, -4], [-19, -24], [-5, -14]], '#f0913a', INK, 2.6); poly(c, [[19, -4], [19, -24], [5, -14]], '#f0913a', INK, 2.6); oval(c, 0, 2, 20, 17, '#f0913a', INK, 2.6); for (const k of [-1, 1]) { oval(c, k * 8, -1, 3, 4, INK, null); line(c, [[k * 12, 7], [k * 24, 4]], INK, 1.8); line(c, [[k * 12, 10], [k * 23, 12]], INK, 1.8); line(c, [[k * 4, -15], [k * 4, -9]], '#a85418', 2.6); } poly(c, [[-3, 5], [3, 5], [0, 9]], '#ffd8d0', INK, 1.6); },
  fish(c) { poly(c, [[10, 0], [24, -14], [21, 0], [24, 14]], '#2f86d8', INK, 2.6); shape(c, () => { c.moveTo(-24, 1); c.quadraticCurveTo(-6, -22, 14, -1); c.quadraticCurveTo(-6, 23, -24, 1); }, '#4aa8ee', INK, 2.6); oval(c, -13, -3, 3, 3, '#ffffff', INK, 1.8); arc(c, -9, 1, 9, -0.9, 0.9, '#ffffff', 2.4); arc(c, -2, 1, 8, -0.8, 0.8, '#ffffff', 2.2); },
  bird(c) { line(c, [[-3, 12], [-3, 22], [-8, 22]], INK, 2.6); line(c, [[4, 12], [4, 22], [-1, 22]], INK, 2.6); shape(c, () => { c.moveTo(-12, -8); c.quadraticCurveTo(-10, 16, 8, 14); c.lineTo(24, 16); c.lineTo(15, 4); c.quadraticCurveTo(8, -6, 1, -12); }, '#e8473c', INK, 2.6); oval(c, -7, -12, 9, 9, '#e8473c', INK, 2.6); poly(c, [[-14, -14], [-25, -9], [-14, -7]], '#ffc83a', INK, 2.2); oval(c, -9, -13, 2, 2, '#ffffff', INK, 1.4); bend(c, [-1, 0], [6, 10], [17, 8], '#8e1f1a', 3); },
  snake(c) { const p = () => { c.beginPath(); c.moveTo(20, 18); c.bezierCurveTo(-34, 22, -22, 0, 0, 2); c.bezierCurveTo(24, 4, 20, -14, -4, -14); c.stroke(); }; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 12; p(); c.strokeStyle = '#59b948'; c.lineWidth = 8; p(); line(c, [[-16, -14], [-24, -14]], '#e0332a', 2.4); line(c, [[-24, -14], [-27, -17]], '#e0332a', 2); line(c, [[-24, -14], [-27, -11]], '#e0332a', 2); oval(c, -9, -14, 9, 7, '#59b948', INK, 2.4); oval(c, -11, -16, 1.9, 1.9, INK, null); },
  boat(c) { line(c, [[0, 8], [0, -24]], INK, 3.2); poly(c, [[3, -22], [20, 2], [3, 2]], '#fffaf0', INK, 2.4); poly(c, [[-3, -17], [-15, 2], [-3, 2]], '#f7a13a', INK, 2.4); shape(c, () => { c.moveTo(-25, 3); c.quadraticCurveTo(-19, 8, 0, 8); c.quadraticCurveTo(19, 8, 25, 3); c.quadraticCurveTo(20, 21, 0, 21); c.quadraticCurveTo(-20, 21, -25, 3); }, '#a8602c', INK, 2.6); },
  flower(c) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - 1.57; oval(c, Math.cos(a) * 13, Math.sin(a) * 13, 10, 8, '#f47ab4', INK, 2.2, a); } oval(c, 0, 0, 7.4, 7.4, '#ffd84a', INK, 2.2); },
  star(c) { star(c, 0, 1, 24, '#b98cf0', INK, 2.6, 5, 0.46); },
};
export const pic = (c, name, x, y, r) => P.pic(c, 'py_' + name, x, y, r / 24) || at(c, x, y, { s: r / 24 }, () => PICS[name](c));

// ---------------------------------------------------------------- the things the sentences point at: 100 units tall, the foot at (0, 0)
const THINGS = {
  lamp(c) { poly(c, [[-22, 0], [22, 0], [12, -9], [-12, -9]], '#c98a1e', INK, 3); limb(c, [[0, -8], [0, -46]], 7, '#e0a52c', INK, 3); oval(c, 0, -26, 8, 5, '#f7c648', INK, 2.6); shape(c, () => { c.moveTo(-26, -58); c.quadraticCurveTo(0, -30, 26, -58); }, '#e0a52c', INK, 3); oval(c, 0, -58, 26, 6.5, '#8a4f16', INK, 3); shape(c, () => { c.moveTo(-13, -58); c.bezierCurveTo(-17, -78, -3, -80, 0, -100); c.bezierCurveTo(4, -84, 18, -78, 13, -58); c.quadraticCurveTo(0, -52, -13, -58); }, '#ff9a24', '#b8480e', 2.6); shape(c, () => { c.moveTo(-6, -58); c.bezierCurveTo(-8, -70, 0, -74, 1, -84); c.bezierCurveTo(3, -74, 9, -68, 6, -58); }, '#fff0a0', null); },
  statue(c) { box(c, -24, -13, 48, 13, 2, '#8f98a8', INK, 3); shape(c, () => { c.moveTo(-15, -13); c.lineTo(-17, -52); c.lineTo(17, -52); c.lineTo(15, -13); }, '#b7becb', INK, 3); line(c, [[0, -14], [0, -36]], '#7c8494', 3); poly(c, [[-15, -36], [15, -36], [9, -20], [-9, -20]], '#d6dbe4', INK, 2.4); limb(c, [[-15, -49], [3, -42]], 7, '#b7becb', INK, 2.8); limb(c, [[15, -49], [-3, -44]], 7, '#b7becb', INK, 2.8); shape(c, () => { c.moveTo(-14, -90); c.quadraticCurveTo(0, -104, 14, -90); c.lineTo(23, -54); c.lineTo(-23, -54); }, '#8f98a8', INK, 3); for (const k of [-1, 1]) for (const y of [-64, -72, -80]) line(c, [[k * 12, y], [k * 18.5, y + 1]], '#5f6878', 2.4); shape(c, () => { c.moveTo(-11, -87); c.lineTo(11, -87); c.quadraticCurveTo(12, -62, 0, -58); c.quadraticCurveTo(-12, -62, -11, -87); }, '#d6dbe4', INK, 2.4); for (const k of [-1, 1]) line(c, [[k * 4 - 2, -77], [k * 4 + 2, -77]], INK, 2.4); bend(c, [-4, -67], [0, -64], [4, -67], INK, 2.2); },
  jar(c) { const b = () => { c.moveTo(-11, 0); c.bezierCurveTo(-44, -28, -32, -66, -12, -72); c.lineTo(-13, -84); c.lineTo(13, -84); c.lineTo(12, -72); c.bezierCurveTo(32, -66, 44, -28, 11, 0); }; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 11, -78); c.quadraticCurveTo(k * 36, -80, k * 27, -52); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#c96a36'; c.lineWidth = 4.6; c.stroke(); } shape(c, b, '#d97b42', INK, 3); inside(c, b, () => { c.fillStyle = '#2f7f94'; c.fillRect(-44, -56, 88, 13); c.fillStyle = '#f7e3ae'; c.fillRect(-44, -43, 88, 3.4); c.fillRect(-44, -59, 88, 3.4); for (let i = -3; i < 4; i++) poly(c, [[i * 13 - 6, -24], [i * 13, -35], [i * 13 + 6, -24]], '#8a3a1c', null); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-24, -74, 7, 74); }); box(c, -17, -90, 34, 9, 3, '#e8935a', INK, 3); },
  chair(c) { for (const k of [-1, 1]) limb(c, [[k * 18, -26], [k * 20, 0]], 6, '#c98a1e', INK, 3); box(c, -23, -92, 46, 60, 7, '#e0a52c', INK, 3); box(c, -16, -84, 32, 44, 4, '#c23a34', INK, 2.4); star(c, 0, -63, 9, '#ffd84a', INK, 2, 6, 0.55); box(c, -28, -40, 56, 14, 4, '#d85048', INK, 3); box(c, -28, -29, 56, 6, 2, '#e0a52c', INK, 2.4); for (const k of [-1, 1]) { limb(c, [[k * 26, -40], [k * 26, -56]], 5, '#e0a52c', INK, 2.6); oval(c, k * 26, -58, 6, 5, '#ffd05a', INK, 2.4); oval(c, k * 19, -93, 6, 6, '#ffd05a', INK, 2.6); } },
  drum(c) { shape(c, () => { c.moveTo(-32, -58); c.lineTo(-24, 0); c.quadraticCurveTo(0, 11, 24, 0); c.lineTo(32, -58); }, '#c8402f', INK, 3); for (let i = 0; i < 4; i++) { const a = -30 + i * 15; line(c, [[a, -52], [-19 + i * 12.6, 2], [a + 15, -52]], '#ffe6b0', 3); } oval(c, 0, -58, 33, 13, '#ffeccb', INK, 3); oval(c, 0, -59, 23, 8, '#fff8e8', null); limb(c, [[-12, -64], [-36, -88]], 4.4, '#b87a3a', INK, 2.6); oval(c, -12, -63, 6, 5, '#fff3d6', INK, 2.4); limb(c, [[12, -62], [32, -90]], 4.4, '#b87a3a', INK, 2.6); oval(c, 12, -62, 6, 5, '#fff3d6', INK, 2.4); },
};
export const thing = (c, name, x, y, h) => at(c, x, y, { s: h / 100 }, () => { oval(c, 0, 0, 30, 8, 'rgba(50,22,6,.28)', null); if (!P.pic(c, 'py_' + name)) THINGS[name](c); });

// ---------------------------------------------------------------- the explorer: feet at (x, y), h tall. dir as in core (0 up, 1 right, 2 down, 3 left)
/** o: dir, p (the phase of the legs), go (0-1 how much they swing), push (0-1), mood 'happy' | 'glad' | 'oops' | 'think', up (arms up, 0-1), t, wrap (0-1: rolled in bandages). */
export function explorer(c, x, y, h, o = {}) {
  const { dir = 2, p = 0, go = 0, push = 0, mood = 'happy', up = 0, t = 0, wrap = 0, a = 1 } = o, side = dir === 1 || dir === 3, back = dir === 0, s = Math.sin(p) * go, bob = Math.abs(Math.cos(p)) * go * 3, lean = side ? push * 0.2 : 0;
  oval(c, x, y, h * 0.25, h * 0.085, 'rgba(50,22,6,.3)', null);
  if (P.has('py_ex~fstand')) {
    const v = wrap ? 'f' : side ? 's' : back ? 'b' : 'f', step = s > 0.3 ? 1 : s < -0.3 ? 2 : 0, shut = t % 4.1 < 0.12 && t > 0.2, frame = wrap ? 'wrap' : push > 0.3 ? 'p' + (step || 1) : up > 0.35 && !back ? 'up' : step ? 'w' + step : mood === 'oops' && !back ? 'oops' : mood === 'think' && v === 'f' ? 'think' : shut && !back ? 'blink' : 'stand';
    at(c, x, y - bob * h / 100, { s: h / 100, flip: dir === 3 && !wrap, r: wrap ? Math.sin(t * 7) * 0.04 : 0, a }, () => P.pic(c, `py_ex~${v}${frame}`)); return;
  }
  at(c, x, y - bob * h / 100, { s: h / 100, flip: dir === 3, r: dir === 3 ? -lean : lean, a }, () => {
    const boot = '#6b3d1e', leg = '#a98a56', coat = '#22978c', coat2 = '#17756d', skin = '#f7c89c', hat = '#f3dfae';
    const arm = (pts) => { limb(c, pts, 8, coat, INK, 2.6); const e = pts[pts.length - 1]; oval(c, e[0], e[1], 5, 5, skin, INK, 2.2); };
    if (!wrap) {
      if (side) { for (const k of [-1, 1]) { const f = s * k * 12 - push * (k < 0 ? 12 : 0); limb(c, [[0, -22], [f, -5]], 9, leg, INK, 2.6); oval(c, f + 3, -3.5 - Math.max(0, s * k) * 4, 8.6, 5, boot, INK, 2.4); } } else for (const k of [-1, 1]) { const l = Math.max(0, s * k) * 6; limb(c, [[k * 7, -22], [k * 7, -5 - l]], 9, leg, INK, 2.6); oval(c, k * 7.6, -3.5 - l, 7.6, 5, boot, INK, 2.4); }
      if (side) { box(c, -27, -50, 17, 27, 6, '#b5653a', INK, 2.6); box(c, -27, -56, 17, 8, 4, '#e6c27a', INK, 2.4); arm(push || up ? [[2, -42], [24, -44 - up * 24]] : [[0, -42], [7 - s * 11, -26]]); }
      shape(c, () => { c.moveTo(-15, -20); c.quadraticCurveTo(-17, -48, -8, -51); c.lineTo(8, -51); c.quadraticCurveTo(17, -48, 15, -20); }, coat, INK, 2.8);
      if (back) { box(c, -14, -49, 28, 28, 7, '#b5653a', INK, 2.6); box(c, -10, -36, 20, 11, 3, '#d98a52', INK, 2); box(c, -17, -56, 34, 9, 4.5, '#e6c27a', INK, 2.4); line(c, [[-8, -56], [-8, -47]], '#8a4a24', 2.4); line(c, [[8, -56], [8, -47]], '#8a4a24', 2.4); }
      else { line(c, [[side ? 5 : 0, -44], [side ? 5 : 0, -21]], coat2, 2.2); box(c, side ? -14 : -15.5, -26, side ? 29 : 31, 5.4, 2, '#6b3d1e', INK, 1.8); box(c, side ? 4 : -4, -27, 8, 7, 1.5, GOLD, INK, 1.6); }
      if (side) arm(push || up ? [[-2, -41], [25, -37 - up * 28]] : [[-3, -42], [-4 + s * 11, -26]]);
      else for (const k of [-1, 1]) arm(up ? [[k * 13, -43], [k * 24, -48 - up * 22]] : push ? (back ? [[k * 14, -43], [k * 19, -56]] : [[k * 14, -43], [k * 12, -24]]) : [[k * 14, -43], [k * 19, -25 + s * k * 5]]);
      if (!back) shape(c, () => { c.moveTo(-11, -51); c.lineTo(11, -51); c.quadraticCurveTo(4, -42, side ? 4 : 0, -39); c.quadraticCurveTo(-5, -43, -11, -51); }, '#e8473c', INK, 2.2);
    } else { shape(c, () => { c.moveTo(-17, 0); c.quadraticCurveTo(-24, -36, -10, -52); c.lineTo(10, -52); c.quadraticCurveTo(24, -36, 17, 0); }, LINEN, INK, 2.8); for (let i = 0; i < 6; i++) bend(c, [-18, -6 - i * 8], [0, -1 - i * 8 + (i % 2) * -8], [18, -7 - i * 8], FOLD, 2.4); bend(c, [16, -14], [32, -16 + Math.sin(t * 7) * 4], [36, -4], INK, 7); bend(c, [16, -14], [32, -16 + Math.sin(t * 7) * 4], [36, -4], LINEN, 4); }
    // the head, then the hat
    oval(c, 0, -65, 18, 17, back ? '#5a3218' : skin, INK, 2.8);
    if (!back) {
      shape(c, () => { c.moveTo(-18, -62); c.quadraticCurveTo(-20, -80, 0, -81); c.quadraticCurveTo(20, -80, side ? 14 : 18, side ? -72 : -62); c.quadraticCurveTo(side ? 6 : 12, -74, side ? -2 : 0, -72); c.quadraticCurveTo(-12, -72, side ? -10 : -18, -62); }, '#5a3218', null);
      const ex = side ? [4, 13] : [-7, 7], blink = t % 4.1 < 0.12 && t > 0.2;
      for (const e of ex) { if (mood === 'glad' || blink) arc(c, e, -62, 3.2, Math.PI, TAU, INK, 2.4); else if (mood === 'oops') { oval(c, e, -64, 4.4, 4.8, '#ffffff', INK, 1.8); oval(c, e, -64, 1.7, 1.7, INK, null); } else { oval(c, e, -63, 2.7, 3.7, INK, null); oval(c, e + 0.9, -64.4, 1, 1.1, '#fff', null); } }
      oval(c, side ? 0 : -12, -57, 3.6, 2.4, 'rgba(238,110,84,.42)', null); if (!side) oval(c, 12, -57, 3.6, 2.4, 'rgba(238,110,84,.42)', null);
      const m = side ? 9 : 0; if (wrap) box(c, -17, -60, 34, 9, 4, LINEN, INK, 2); else if (mood === 'oops') oval(c, m, -54.5, 2.6, 3, '#8a2a20', INK, 1.4); else if (mood === 'think') line(c, [[m - 3, -54], [m + 3, -55]], INK, 2); else if (push) line(c, [[m - 3, -54.5], [m + 3.5, -54.5]], INK, 2.4); else bend(c, [m - 4, -56], [m, -51.6], [m + 4, -56], INK, 2.2);
    }
    shape(c, () => { c.moveTo(-17, -76); c.bezierCurveTo(-17, -102, 17, -102, 17, -76); }, hat, INK, 2.8); shape(c, () => { c.moveTo(-17.4, -76); c.lineTo(-16.6, -83); c.quadraticCurveTo(0, -78, 16.6, -83); c.lineTo(17.4, -76); }, '#c4512e', INK, 2);
    oval(c, side ? 3 : 0, -75, side ? 28 : 29, 7.4, hat, INK, 2.8); oval(c, side ? 3 : 0, -76.6, side ? 21 : 22, 3.2, '#fdf1cf', null);
  });
}

// ---------------------------------------------------------------- the mummies: a kind has its own body, and its scarf its own colour and pattern
const FORM = { walk: { w: 15, hw: 17, hh: 18, tall: 1.06 }, look: { w: 17, hw: 25, hh: 21, tall: 1 }, copy: { w: 22, hw: 19, hh: 16, tall: 0.88 } };
function scarf(c, col, y, w, side, back, t) {
  const C0 = SCARF[col], tail = back ? -4 : side ? -w * 0.7 : w * 0.35, wave = Math.sin(t * 2.6) * 2; const ring = () => c.ellipse(0, y, w + 5, 7.4, 0, 0, TAU), end = () => { c.moveTo(tail - 6, y); c.lineTo(tail - 8 + wave, y + 25); c.lineTo(tail + 5 + wave, y + 25); c.lineTo(tail + 7, y); };
  for (const f of back ? [ring, end] : [end, ring]) { shape(c, f, C0, INK, 2.6); inside(c, f, () => {
    if (col === 'blue') for (let i = -4; i < 6; i++) line(c, f === ring ? [[i * 8 - 3, y - 9], [i * 8 + 1, y + 9]] : [[tail - 12, y + i * 6.5], [tail + 12, y + i * 6.5]], '#ffffff', 2.8);
    else if (col === 'red') for (let i = -3; i < 5; i++) oval(c, f === ring ? i * 9 : tail - 3 + (i % 2) * 6, f === ring ? y + (i % 2) * 3 - 0.5 : y + 6 + i * 6, 2.3, 2.3, '#ffffff', null);
    else if (col === 'green') { const z = []; for (let i = -5; i < 6; i++) z.push(f === ring ? [i * 5.4, y + (i % 2 ? 4 : -4)] : [tail + (i % 2 ? 6 : -7), y + 12 + i * 4.4]); line(c, z, '#ffffff', 2.6); }
    else for (let i = -4; i < 5; i++) { c.fillStyle = '#7a4a10'; if (f === ring) c.fillRect(i * 8, y - 8 + (i % 2 ? 8 : 0), 5, 8); else c.fillRect(tail - 9 + (i % 2 ? 9 : 0), y + 6 + i * 6, 8, 6); }
  }); }
  if (back) oval(c, -2, y + 1, 6, 5.4, C0, INK, 2.4);
}
function snores(c, x, y, h, t) {
  for (let i = 0; i < 2; i++) { const q = (t * 0.35 + i / 2) % 1; at(c, 0, 0, { a: Math.sin(q * Math.PI) }, () => label(c, 'z', x + h * (0.3 + q * 0.14), y - h * (0.85 + q * 0.3), h * (0.17 + q * 0.08), '#eef4ff', { halo: INK })); }
}
/** o: k 'walk' | 'look' | 'copy', scarf, dir, p, go, asleep, knot, foot (a slow mummy that steps on the next turn), slow, t, mood 'hug' | '', id. */
export function mummy(c, x, y, h, o = {}) {
  const { k = 'walk', scarf: col = 'blue', dir = 2, p = 0, go = 0, asleep = false, knot = false, foot = false, slow = false, t = 0, mood = '', id = 0, peek = false } = o, F = FORM[k], side = dir === 1 || dir === 3, back = dir === 0 && !knot, s = Math.sin(p) * go, hug = mood === 'hug';
  if (!peek) oval(c, x, y, h * 0.27, h * 0.09, 'rgba(50,22,6,.3)', null);
  if (P.has(`py_${k}~fstand`)) {
    const v = hug || (knot && !side) ? 'f' : side ? 's' : back ? 'b' : 'f', shut = (t + id * 1.3) % 3.6 < 0.13, frame = hug ? 'hug' : asleep ? 'sleep' : foot ? 'foot' : s > 0.3 ? 'w1' : s < -0.3 ? 'w2' : shut && v !== 'b' ? 'blink' : 'stand';
    at(c, x, y - Math.abs(Math.cos(p)) * go * 0.03 * h, { s: h / 100 * F.tall, flip: dir === 3 && !hug, r: (go ? s * 0.05 : 0) + (asleep ? 0.05 * Math.sin(t * 1.3) : Math.sin(t * 1.7 + id) * 0.015) }, () => { P.pic(c, `py_${k}~${v}${frame}`); P.pic(c, `py_${k}~${v}~${col}`); if (slow) P.pic(c, 'py_cane', v === 's' ? 30 : -F.w - 12, 0); });
    if (asleep) snores(c, x, y, h, t); return;
  }
  at(c, x, y - Math.abs(Math.cos(p)) * go * 0.03 * h, { s: h / 100 * F.tall, flip: dir === 3 && !knot, r: (go ? s * 0.05 : 0) + (asleep ? 0.05 * Math.sin(t * 1.3) : Math.sin(t * 1.7 + id) * 0.015) }, () => {
    const w = F.w, eyes = '#fff6c8', arm = (pts) => { limb(c, pts, 8.4, LINEN, INK, 2.6); const e = pts[pts.length - 1]; oval(c, e[0], e[1], 5.4, 5.4, LINEN, INK, 2.4); };
    // feet: a slow mummy shows its raised foot
    for (const q of [-1, 1]) { const f = side ? s * q * 10 : 0, l = Math.max(0, s * q) * 7 + (foot && q > 0 ? 9 : 0); limb(c, [[q * w * 0.45, -20], [q * w * 0.5 + f + (foot && q > 0 && side ? 6 : 0), -5 - l]], 10, LINEN, INK, 2.6); oval(c, q * w * 0.52 + f + (side ? 3 : 0) + (foot && q > 0 && side ? 6 : 0), -4 - l, 9, 5.6, LINEN, INK, 2.6); }
    if (side && !hug) { if (k === 'walk') arm([[2, -42], [29, -44 + s * 3]]); else arm([[4, -42], [15, -26 - s * 6]]); }
    shape(c, () => { c.moveTo(-w * 0.8, -14); c.quadraticCurveTo(-w * 1.25, -36, -w * 0.7, -52); c.lineTo(w * 0.7, -52); c.quadraticCurveTo(w * 1.25, -36, w * 0.8, -14); c.quadraticCurveTo(0, -8, -w * 0.8, -14); }, LINEN, INK, 2.8);
    for (let i = 0; i < 4; i++) bend(c, [-w * 0.98, -18 - i * 8], [0, -11 - i * 8 - (i % 2) * 7], [w * 0.98, -19 - i * 8], FOLD, 2.3);
    if (!side && !hug) { if (k === 'walk') for (const q of [-1, 1]) arm(back ? [[q * w, -43], [q * (w + 3), -30 + s * q * 4]] : [[q * w, -43], [q * (w + 5), -32 + s * q * 4], [q * (w - 1), -25 + s * q * 4]]); else if (k === 'look') { arm([[-w, -42], [-w - 6, -25]]); arm(back ? [[w, -42], [w + 6, -25]] : [[w, -42], [w + 15, -52], [w + 9, -69]]); } else for (const q of [-1, 1]) arm([[q * w * 0.9, -42], [q * (w + 11), -36 + s * q * 6], [q * (w + 13), -50 + s * q * 6]]); }
    if (hug) for (const q of [-1, 1]) arm([[q * w, -42], [q * (w + 10), -48], [q * 7, -34]]);
    if (side && !hug) { if (k === 'walk') arm([[0, -40], [31, -37 - s * 3]]); else if (k === 'look') arm([[3, -40], [22, -52], [19, -68]]); else arm([[-2, -40], [-10, -26 + s * 6]]); }
    const hy = -52 - F.hh + 3; if (k === 'copy') { const f = Math.sin(t * 2.2 + id) * 2; for (const q of [-1, 1]) oval(c, q * 11, hy - F.hh - 6 + f * q * 0.4, 11, 6.4, LINEN, INK, 2.6, q * -0.55); oval(c, 0, hy - F.hh - 1, 4.6, 4.6, FOLD, INK, 2.2); }
    if (k === 'walk') bend(c, [-6, hy - F.hh + 2], [-16, hy - F.hh - 10], [-22 - Math.sin(t * 3) * 3, hy - F.hh - 2], INK, 6.4), bend(c, [-6, hy - F.hh + 2], [-16, hy - F.hh - 10], [-22 - Math.sin(t * 3) * 3, hy - F.hh - 2], LINEN, 3.4);
    const head = () => c.ellipse(0, hy, F.hw, F.hh, 0, 0, TAU); shape(c, head, LINEN, INK, 2.8);
    inside(c, head, () => {
      for (const [a, b] of [[-F.hh * 0.72, 5], [-F.hh * 0.42, -4], [F.hh * 0.62, 5], [F.hh * 0.9, -2]]) bend(c, [-F.hw, hy + a], [0, hy + a + b], [F.hw, hy + a - 1], FOLD, 2.3);
      if (back) for (const a of [-0.1, 0.25]) bend(c, [-F.hw, hy + F.hh * a + 5], [0, hy + F.hh * a - 5], [F.hw, hy + F.hh * a + 4], FOLD, 2.3); else box(c, side ? -F.hw * 0.25 : -F.hw * 1.1, hy - F.hh * 0.32, F.hw * (side ? 1.5 : 2.2), F.hh * 0.78, 5, '#4a3038', INK, 2);
    });
    if (!back) {
      const R = k === 'look' ? 8.4 : k === 'copy' ? 5.8 : 5.2, gap = k === 'look' ? 9.4 : 7.4, ey = hy + F.hh * 0.06, look = side ? 1.8 : 0, cx = side ? F.hw * 0.42 : 0, d = side ? gap * 0.78 : gap;
      for (const q of [-1, 1]) { if (asleep) { arc(c, cx + q * d, ey - 1, R * 0.7, 0.2, Math.PI - 0.2, eyes, 2.6); continue; } if (hug || (knot && q < 0)) { arc(c, cx + q * d, ey + 2, R * 0.72, Math.PI + 0.1, TAU - 0.1, eyes, 3); continue; }
        const shut = (t + id * 1.3) % 3.6 < 0.13; oval(c, cx + q * d, ey, R, shut ? 1 : R, eyes, null); if (!shut) { oval(c, cx + q * d + look, ey + (k === 'look' ? 0.6 : 1), R * 0.46, R * 0.5, INK, null); oval(c, cx + q * d + look + 1, ey - 1, R * 0.17, R * 0.17, '#fff', null); } }
      if (k === 'look') { for (const q of [-1, 1]) arc(c, cx + q * d, ey, R + 1.8, 0, TAU, '#d99a1e', 3); line(c, [[cx - 1.6, ey], [cx + 1.6, ey]], '#d99a1e', 3); }
      if (!asleep) for (const q of [-1, 1]) oval(c, cx + q * (d + R * 0.75), ey + R + 3.4, 3.4, 2, 'rgba(240,130,110,.5)', null);
    }
    scarf(c, col, -51, w, side, back, t + id);
    if (slow) { const q = side ? 30 : back ? -w - 10 : -w - 10; limb(c, [[q, 0], [q, -38]], 3.6, '#9a5a24', INK, 2.4); bend(c, [q, -38], [q + 1, -48], [q + 9, -43], INK, 6.6); bend(c, [q, -38], [q + 1, -48], [q + 9, -43], '#9a5a24', 3.4); oval(c, q, -31, 5, 5, LINEN, INK, 2.2); }
    if (asleep) { poly(c, [[-F.hw * 0.86, hy - F.hh * 0.5], [F.hw * 0.86, hy - F.hh * 0.5], [F.hw * 0.7, hy - F.hh * 1.2], [F.hw * 1.25, hy - F.hh * 0.9]], '#5a78c8', INK, 2.6); box(c, -F.hw * 0.95, hy - F.hh * 0.66, F.hw * 1.9, 8, 4, '#fff6e0', INK, 2.4); oval(c, F.hw * 1.27, hy - F.hh * 0.86, 5, 5, '#fff6e0', INK, 2.2); }
  });
  if (asleep) snores(c, x, y, h, t);
}
// Figures that stand still are finished pictures (they breathe and blink); only what walks, hugs or waves is drawn line by line.
const STILL = new Map();
const still = (id, w, h, fn) => { let l = STILL.get(id); if (!l) { if (STILL.size > 140) STILL.clear(); l = layer(w, h, fn, 1.1); STILL.set(id, l); } return l; };
export function mummyNow(c, x, y, h, o) {
  if (o.go || o.mood) { mummy(c, x, y, h, o); return; } const t = o.t || 0, id = o.id || 0, shut = (t + id * 1.3) % 3.6 < 0.13, w = Math.ceil(h * 1.5), H = Math.ceil(h * 1.6), f = h * 0.15, s = Math.sin(t * 1.7 + id);
  const l = still(['m', o.k, o.scarf, o.dir, +!!o.slow, +!!o.foot, +!!o.asleep, +!!o.knot, +shut, id, Math.round(h)].join('|'), w, H, (d) => mummy(d, w / 2, H - f, h, { ...o, t: (shut ? 0.05 : 0.5) + 3.6 * 3 - id * 1.3, p: 0, asleep: o.asleep }));
  at(c, x, y, { r: s * 0.018, sy: 1 + s * 0.012 }, () => l.draw(c, -w / 2, -H + f));
}
export function explorerNow(c, x, y, h, o) {
  if (o.go || o.push || o.up || o.wrap || o.a < 1) { explorer(c, x, y, h, o); return; } const t = o.t || 0, shut = t % 4.1 < 0.12 && t > 0.2, w = Math.ceil(h * 1.1), H = Math.ceil(h * 1.25), f = h * 0.12, s = Math.sin(t * 2.1);
  const l = still(['e', o.dir, o.mood, +shut, Math.round(h)].join('|'), w, H, (d) => explorer(d, w / 2, H - f, h, { ...o, t: shut ? 4.15 : 1, p: 0 })); at(c, x, y, { sy: 1 + s * 0.013 }, () => l.draw(c, -w / 2, -H + f));
}
/** Bandages wound round two mummies that met. */
/** A small mummy's head in its scarf, as a mark beside a line of the wall that speaks of this mummy. */
export function scarfMark(c, col, x, y) { at(c, x, y, {}, () => { oval(c, 0, -3.4, 7, 6.6, LINEN, INK, 1.7); box(c, -5.6, -5.8, 11.2, 4.6, 2, '#4a3038', null); for (const q of [-2.5, 2.5]) oval(c, q, -3.5, 1.4, 1.4, '#fff6c8', null); box(c, -7.2, 2, 14.4, 6.6, 3.2, SCARF[col], INK, 1.7); for (const q of [-3, 1.4]) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(q, 3, 1.7, 4.6); } }); }
/** A quiet carving for an inscription with much room below it: a mummy waves, a snail walks by. None of the things a line can speak of. */
export function carving(c, x, y, s = 1) {
  at(c, x, y, { s, a: 0.5 }, () => {
    const col = '#a9743c', w = 2.6; line(c, [[-58, 2], [58, 2]], col, w); for (let i = -5; i <= 5; i++) line(c, [[i * 11, 2], [i * 11 - 4, 8]], col, 1.8);
    c.beginPath(); c.ellipse(-20, -44, 15, 13, 0, 0, TAU); c.moveTo(-31, -32); c.quadraticCurveTo(-36, -12, -30, 0); c.moveTo(-9, -32); c.quadraticCurveTo(-4, -12, -10, 0); c.moveTo(-20, -8); c.lineTo(-20, 0); c.moveTo(-7, -26); c.lineTo(5, -36); c.lineTo(2, -49); c.moveTo(-33, -26); c.lineTo(-40, -14); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    for (const q of [-26, -14]) oval(c, q, -44, 2.4, 2.6, col, null); bend(c, [-34, -50], [-20, -54], [-6, -50], col, 1.8); bend(c, [-33, -36], [-20, -33], [-8, -37], col, 1.8); for (let i = 0; i < 3; i++) bend(c, [-32, -24 + i * 7], [-20, -20 + i * 7], [-8, -25 + i * 7], col, 1.8);
    arc(c, 33, -8, 9, 0, TAU, col, w); arc(c, 33, -8, 4.4, 0.4, 5.4, col, 2); bend(c, [22, 1], [36, 3], [47, 0], col, w); bend(c, [44, 1], [50, -4], [50, -12], col, w); line(c, [[50, -12], [54, -17]], col, 1.8); line(c, [[49, -12], [48, -18]], col, 1.8);
  });
}
/** What lies hidden under a stone shows at its foot: gold for a gold tile, red for a button. */
export function under(c, x, y, cw, ch, what) { if (what === '_' || what === '=') box(c, x + cw * 0.17, y + ch - 9, cw * 0.66, 6, 3, what === '_' ? GOLD : '#e2432f', INK, 1.8); }
export function knotBands(c, x, y, h) { at(c, x, y, { s: h / 100 }, () => { for (let i = 0; i < 4; i++) { bend(c, [-31, -20 - i * 9], [0, -8 - i * 9 + (i % 2) * -10], [31, -22 - i * 9], INK, 8); bend(c, [-31, -20 - i * 9], [0, -8 - i * 9 + (i % 2) * -10], [31, -22 - i * 9], '#fff7e2', 5); } for (const q of [-1, 1]) oval(c, q * 9, -64, 9, 6, '#fff7e2', INK, 2.4, q * 0.5); oval(c, 0, -62, 4, 4, FOLD, INK, 2); }); }

// ---------------------------------------------------------------- stones, floor marks, gates, the door
const STONES = new Map();
/** A stone that stands on the square whose top left corner is (x, y). sink (0-1): how deep it has gone into a hole. */
export function stone(c, name, x, y, cw, ch) {
  const id = `${name}|${cw}|${ch}`; let l = STONES.get(id); const hh = Math.round(cw * 0.29);
  if (!l) { if (STONES.size > 60) STONES.clear(); l = layer(cw + 8, ch + hh + 8, (d) => {
    if (P.has('py_stone')) { oval(d, 4 + cw / 2, hh + ch - 1, cw * 0.48, ch * 0.13, 'rgba(50,22,6,.3)', null); sq(d, name ? 'stone' : 'stone~plain', 4, hh + 1, cw, ch); if (name) pic(d, name, 4 + cw / 2, hh + 1 + ch / 2 - cw * 0.243, cw * 0.31); return; }
    const w = cw - 6, h = ch - 7; oval(d, 4 + cw / 2, hh + ch - 1, cw * 0.5, ch * 0.16, 'rgba(50,22,6,.34)', null);
    box(d, 7, 6 + 10, w, h + hh - 10, 7, STONE3, INK, 2.6); d.fillStyle = 'rgba(255,190,110,.16)'; d.fillRect(10, 6 + h, w - 6, hh * 0.5);
    line(d, [[7 + w * 0.32, h + 12], [7 + w * 0.32, h + hh + 3]], '#545b6c', 1.8); line(d, [[7 + w * 0.68, h + 9], [7 + w * 0.68, h + hh + 3]], '#545b6c', 1.8);
    box(d, 7, 5, w, h, 7, STONE, INK, 2.6); box(d, 10, 8, w - 6, h - 6, 5, STONE2, null); d.fillStyle = 'rgba(255,255,255,.5)'; d.fillRect(12, 9, w - 12, 2);
    if (name) { oval(d, 7 + w / 2, 5 + h / 2 + 0.5, w * 0.415, h * 0.44, '#7d8595', null); oval(d, 7 + w / 2, 5 + h / 2 + 1.6, w * 0.4, h * 0.42, '#e6e3d8', null); pic(d, name, 7 + w / 2, 5 + h / 2 + 1, Math.min(w, h) * 0.39); }
    else { for (let i = 0; i < 9; i++) oval(d, 13 + chance(i + 3) * (w - 12), 11 + chance(i + 40) * (h - 12), 1 + chance(i) * 2, 1 + chance(i) * 1.4, '#8f97a6', null); line(d, [[12 + w * 0.2, 12], [14 + w * 0.32, 8 + h * 0.3], [10 + w * 0.42, 8 + h * 0.42]], '#8f97a6', 2); line(d, [[w - 2, h - 2], [w - 10, h * 0.7]], '#8f97a6', 2); }
  }, 1.2); STONES.set(id, l); }
  l.draw(c, x - 4, y - hh - 4 + 3);
}
/** The gold tile; k (0-1): how far it is pressed. */
function tilePaint(c, x, y, cw, ch, k) { if (sq(c, `tile~${k > 0.5 ? 1 : 0}`, x, y, cw, ch)) return; const m = cw * 0.1; box(c, x + m, y + m * 0.8, cw - m * 2, ch - m * 1.6, 5, '#7a4a14', INK, 2.2); const d = k * 3.4; box(c, x + m + 2 + k, y + m * 0.8 + 1 + d, cw - m * 2 - 4 - k * 2, ch - m * 1.6 - 5, 4, K.mix('#ffd552', '#ffb52a', k), '#a86a10', 1.8);
  const X = x + cw / 2, Y = y + ch / 2 - 1 + d; box(c, x + m * 1.9, y + m * 1.7 + d, cw - m * 3.8, ch - m * 3.6, 3, null, '#c78412', 1.8); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) oval(c, X + a * cw * 0.2, Y + b * ch * 0.18, 2, 1.8, '#c78412', null); poly(c, [[X - cw * 0.12, Y], [X, Y - ch * 0.12], [X + cw * 0.12, Y], [X, Y + ch * 0.12]], '#fff0a8', '#c78412', 1.6); }
export function tile(c, x, y, cw, ch, k) { const q = Math.round(k * 6) / 6; still(`t|${cw}|${ch}|${q}`, cw + 4, ch + 8, (d) => tilePaint(d, 2, 2, cw, ch, q)).draw(c, x - 2, y - 2); }
/** The round button in the floor. */
function buttonPaint(c, x, y, cw, ch, k) { if (sq(c, `button~${k > 0.5 ? 1 : 0}`, x, y, cw, ch)) return; const X = x + cw / 2, Y = y + ch / 2 + 1; oval(c, X, Y + 2, cw * 0.36, ch * 0.33, '#6a3a1a', INK, 2.2); const u = (1 - k) * 5; oval(c, X, Y + 1, cw * 0.28, ch * 0.24, '#8e2a1c', INK, 2); oval(c, X, Y + 1 - u, cw * 0.28, ch * 0.24, k > 0.5 ? '#c8492e' : '#ec5a3a', INK, 2.2); oval(c, X, Y - u, cw * 0.17, ch * 0.13, null, 'rgba(255,240,200,.75)', 2); }
export function button(c, x, y, cw, ch, k) { const q = Math.round(k * 6) / 6; still(`b|${cw}|${ch}|${q}`, cw + 4, ch + 10, (d) => buttonPaint(d, 2, 6, cw, ch, q)).draw(c, x - 2, y - 6); }
/** The arrow painted on a square. */
export function floorArrow(c, x, y, cw, ch, d) { if (sq(c, `arrow~${d}`, x, y, cw, ch)) return; box(c, x + 4, y + 4, cw - 8, ch - 8, 5, '#4aa6a0', '#2a6f6c', 2); at(c, x + cw / 2, y + ch / 2, { r: [-Math.PI / 2, 0, Math.PI / 2, Math.PI][d], s: ch / 58 }, () => { for (const q of [-7, 7]) poly(c, [[q - 9, -15], [q - 1, -15], [q + 11, 0], [q - 1, 15], [q - 9, 15], [q + 3, 0]], '#f7f0d0', '#2a6f6c', 2); }); }
/** An open hole, or what lies in it. drop (0-1): the thing is still falling in. */
export function hole(c, x, y, cw, ch, filled, o = {}) {
  const m = 3, frame = () => { c.moveTo(x + m, y + m); c.lineTo(x + cw - m, y + m); c.lineTo(x + cw - m, y + ch - m); c.lineTo(x + m, y + ch - m); };
  const made = P.has('py_hole');
  if (filled && !o.drop && filled.stone !== undefined) { if (sq(c, 'hole~full', x, y, cw, ch)) { if (o.pic) at(c, 0, 0, { a: 0.6 }, () => pic(c, o.pic, x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.3)); return; } box(c, x + m, y + m, cw - m * 2, ch - m * 2, 5, '#6a4526', INK, 2); box(c, x + m + 3, y + m + 3, cw - m * 2 - 6, ch - m * 2 - 6, 4, '#aeb3bb', '#6d7485', 2); if (o.pic) at(c, 0, 0, { a: 0.55 }, () => pic(c, o.pic, x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.3)); else line(c, [[x + cw * 0.3, y + ch * 0.35], [x + cw * 0.45, y + ch * 0.5]], '#8a919f', 2); return; }
  if (made) sq(c, 'hole', x, y, cw, ch); else shape(c, frame, '#24120a', INK, 2.6); inside(c, frame, () => { if (!made) { c.fillStyle = '#8a5a32'; c.fillRect(x, y, cw, ch * 0.3); c.fillStyle = '#5f3a1e'; c.fillRect(x, y + ch * 0.24, cw, ch * 0.17); line(c, [[x + cw * 0.35, y], [x + cw * 0.35, y + ch * 0.25]], '#5f3a1e', 2); line(c, [[x + cw * 0.7, y], [x + cw * 0.7, y + ch * 0.25]], '#5f3a1e', 2); poly(c, [[x, y], [x + cw * 0.14, y + ch * 0.4], [x + cw * 0.14, y + ch], [x, y + ch]], '#4a2a16', null); poly(c, [[x + cw, y], [x + cw * 0.86, y + ch * 0.4], [x + cw * 0.86, y + ch], [x + cw, y + ch]], '#4a2a16', null); }
    if (filled && filled.mummy !== undefined) { const u = o.drop ? (1 - o.drop) * -ch * 0.7 : 0; mummy(c, x + cw / 2, y + ch * 1.28 + u, cw * 1.02, { ...o.who, dir: 2, asleep: false, knot: false, slow: false, foot: false, t: o.t || 0, peek: true }); }
    else if (filled && o.drop) stone(c, o.pic, x, y + o.drop * ch * 0.35, cw, ch); });
  if (!made) shape(c, frame, null, INK, 2.6); if (filled && filled.mummy !== undefined && !o.drop) for (const q of [0.2, 0.8]) { if (P.pic(c, 'py_mitt', x + cw * q, y + ch - m - 3, cw / 105)) continue; oval(c, x + cw * q, y + ch - m - 1, 6, 4.4, LINEN, INK, 2); }
}
/** A gate of bronze bars; k (0-1): how far it has gone into the floor. */
export function gate(c, x, y, cw, ch, k) { if (P.has('py_gate')) { sq(c, 'slot', x, y, cw, ch); if (k < 0.97) { c.save(); c.beginPath(); c.rect(x - 4, y - cw, cw + 8, cw + ch * 0.6); c.clip(); P.pic(c, 'py_gate', x + cw / 2, y + ch * 0.62 + cw * 0.74 * k, cw / 100); c.restore(); } return; } const H = cw * 0.72, top = y + ch * 0.62 - H * (1 - k); box(c, x + 2, y + ch * 0.5, cw - 4, ch * 0.24, 3, '#5a3418', INK, 2.2); if (k < 0.97) { for (let i = 0; i < 5; i++) { const X = x + cw * (0.14 + i * 0.18); limb(c, [[X, y + ch * 0.62], [X, top + 4]], 4, '#4fae9a', INK, 2.2); poly(c, [[X - 4, top + 5], [X, top - 4], [X + 4, top + 5]], '#ffd05a', INK, 1.8); } if (k < 0.6) box(c, x + 3, top + H * 0.3, cw - 6, 6, 2, '#3a8a7a', INK, 2.2); } else for (let i = 0; i < 5; i++) oval(c, x + cw * (0.14 + i * 0.18), y + ch * 0.62, 3, 2, '#ffd05a', INK, 1.4); }
/** The door in a wall: a sleepy stone face. k: 0 shut … 1 open (light behind it). It sinks into the sill. */
export function door(c, x, y, w, h, k, t = 0, peek = 0) {
  const f = () => { c.moveTo(x, y + h); c.lineTo(x, y + 9); c.quadraticCurveTo(x, y, x + 9, y); c.lineTo(x + w - 9, y); c.quadraticCurveTo(x + w, y, x + w, y + 9); c.lineTo(x + w, y + h); };
  if (P.has('py_door~0')) {
    const e = Math.max(clamp(k / 0.25), peek) > 0.3 ? 1 : 0, put = (name, dy) => at(c, x + w / 2, y + h + dy, { sx: w / 48, sy: h / 62 }, () => P.pic(c, name));
    if (k > 0.02) inside(c, f, () => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fffbe6'); g.addColorStop(1, '#ffd266'); c.fillStyle = g; c.fillRect(x, y, w, h); for (let i = 0; i < 3; i++) box(c, x + w * 0.12, y + h * (0.62 + i * 0.13), w * 0.76, h * 0.07, 2, 'rgba(214,146,52,.45)', null); });
    if (k < 0.995) inside(c, f, () => put('py_door~' + e, ease(clamp((k - 0.25) / 0.75)) * h * 1.02)); put('py_frame', 0); return;
  }
  shape(c, () => { const m = 6; c.moveTo(x - m, y + h); c.lineTo(x - m, y + 4); c.quadraticCurveTo(x - m, y - m, x + 6, y - m); c.lineTo(x + w - 6, y - m); c.quadraticCurveTo(x + w + m, y - m, x + w + m, y + 4); c.lineTo(x + w + m, y + h); }, GOLD, INK, 2.6);
  shape(c, f, '#fff3b8', INK, 2.4); inside(c, f, () => {
    if (k > 0.02) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fffbe6'); g.addColorStop(1, '#ffd266'); c.fillStyle = g; c.fillRect(x, y, w, h); for (let i = 0; i < 3; i++) box(c, x + w * 0.12, y + h * (0.62 + i * 0.13), w * 0.76, h * 0.07, 2, 'rgba(214,146,52,.45)', null); }
    const Y = y + ease(clamp((k - 0.25) / 0.75)) * h * 1.02; if (k < 0.995) { box(c, x, Y, w, h + 4, 8, '#b98a5a', INK, 2.2); box(c, x + 4, Y + 4, w - 8, h - 6, 6, '#cfa270', null); const e = Math.max(clamp(k / 0.25), peek), ex = w * 0.23, ey = Y + h * 0.38, r = Math.min(w, h) * 0.15, X = x + w / 2;
      for (const q of [-1, 1]) { if (e < 0.08) arc(c, X + q * ex, ey - 1, r, 0.25, Math.PI - 0.25, INK, 2.8); else { oval(c, X + q * ex, ey, r, r * e, '#fffbe6', INK, 2.2); if (e > 0.4) oval(c, X + q * ex, ey + 1, r * 0.45, r * 0.5, '#2a7f94', null); } line(c, [[X + q * (ex - r), ey - r - 4], [X + q * (ex + r), ey - r - 4 + (k > 0.1 ? -2 : 1)]], '#8a5a30', 3); }
      poly(c, [[X - 4, ey + r + 4], [X + 4, ey + r + 4], [X, ey + 2]], '#a87848', null); if (k > 0.1) bend(c, [X - w * 0.17, Y + h * 0.7], [X, Y + h * 0.86], [X + w * 0.17, Y + h * 0.7], INK, 2.6); else line(c, [[X - w * 0.13, Y + h * 0.75], [X + w * 0.13, Y + h * 0.75]], INK, 2.6); }
  }); shape(c, f, null, INK, 2.4);
}
export function crack(c, x, y, cw, ch, k = 1) { at(c, x + cw / 2, y + ch / 2, { s: cw / 60 * (0.6 + 0.4 * k), a: clamp(k * 2) }, () => { for (const p of [[[0, 0], [9, -8], [15, -20]], [[0, 0], [14, 3], [25, -2]], [[0, 0], [5, 12], [16, 20]], [[0, 0], [-10, 6], [-17, 19]], [[0, 0], [-14, -3], [-25, 3]], [[0, 0], [-6, -10], [-3, -22]]]) line(c, p, '#5a2c10', 3.2); }); }

// ---------------------------------------------------------------- the room
/** Where everything of a room lies on the board: { w, h, cw, ch, x, y (the first square), top, sides, bottom, X(), Y() }. */
export function layout(room, area = { x: 6, y: 4, w: 348, h: 409 }) {
  const w = room.map[0].length, h = room.map.length, has = (s) => room.door[0] === s || Object.keys(room.wall || {}).some((k) => k[0] === s), wl = has('L') ? 38 : 15, wr = has('R') ? 38 : 15, wb = has('B') ? 46 : 17;
  const cw = Math.min(62, Math.floor((area.w - wl - wr) / w)), ch = Math.min(Math.round(cw * 0.94), Math.floor((area.h - TH - wb) / h)), W = wl + wr + cw * w, H = TH + wb + ch * h, x = Math.round(area.x + (area.w - W) / 2) + wl, y = Math.round(area.y + (area.h - H) / 2) + TH;
  return { w, h, cw, ch, x, y, wl, wr, wb, rise: Math.round(cw * 0.27), X: (a) => x + a * cw, Y: (b) => y + b * ch, left: x - wl, right: x + cw * w + wr, top: y - TH, foot: y + ch * h + wb };
}
/** The rectangle of the door face for each wall. */
export function doorBox(L, side, n) { const { cw, ch } = L; return side === 'T' ? { x: L.X(n) + cw * 0.11, y: L.y - 62, w: cw * 0.78, h: 62 } : side === 'B' ? { x: L.X(n) + cw * 0.11, y: L.Y(L.h) + 7, w: cw * 0.78, h: 38 } : { x: side === 'L' ? L.left + 5 : L.right - 33, y: L.Y(n) - 7, w: 28, h: ch + 3 }; }
function masonry(c, x, y, w, h, seed, a, b, bh = 15, bw = 34) { c.fillStyle = a; c.fillRect(x, y, w, h); for (let r = 0, yy = y; yy < y + h; r++, yy += bh) { line(c, [[x, yy], [x + w, yy]], b, 1.6); for (let xx = x + (r % 2 ? bw / 2 : 0) + chance(seed + r) * 8; xx < x + w; xx += bw) { line(c, [[xx, yy], [xx, Math.min(y + h, yy + bh)]], b, 1.6); if (chance(seed + r * 7 + xx) > 0.72) { c.fillStyle = 'rgba(255,220,160,.07)'; c.fillRect(xx + 1, yy + 1, Math.min(bw - 2, x + w - xx - 1), Math.min(bh - 2, y + h - yy - 1)); } } } }
/** A frieze of carved shapes that are not among the pictures of the stones: waves, leaves, steps, triangles. */
function frieze(c, x, y, w, h, seed) { c.fillStyle = '#e4b468'; c.fillRect(x, y, w, h); c.fillStyle = '#2f7f94'; c.fillRect(x, y, w, 3.4); c.fillRect(x, y + h - 3.4, w, 3.4); const n = Math.max(1, Math.round(w / 21)), s = w / n; for (let i = 0; i < n; i++) { const X = x + (i + 0.5) * s, Y = y + h / 2, k = Math.floor(chance(seed + i * 3) * 4); if (k === 0) for (const d of [-3.6, 0.4]) { bend(c, [X - 7, Y + d + 2], [X - 3.5, Y + d - 4], [X, Y + d + 2], '#8a3f1c', 2); bend(c, [X, Y + d + 2], [X + 3.5, Y + d + 7], [X + 7, Y + d + 2], '#8a3f1c', 2); } else if (k === 1) for (const a of [-0.8, 0, 0.8]) oval(c, X + a * 6, Y - Math.cos(a) * 1.5, 2.6, 6, '#c8512c', '#7a3414', 1.4, a); else if (k === 2) poly(c, [[X - 7, Y + 5], [X - 7, Y + 1], [X - 3, Y + 1], [X - 3, Y - 3], [X + 3, Y - 3], [X + 3, Y + 1], [X + 7, Y + 1], [X + 7, Y + 5]], '#2f7f94', '#1f5564', 1.4); else for (const a of [-4.4, 4.4]) poly(c, [[X + a - 4, Y + 5], [X + a, Y - 5], [X + a + 4, Y + 5]], '#c8512c', '#7a3414', 1.4); } }
export const GLOW = layer(200, 200, (c) => { const g = c.createRadialGradient(100, 100, 4, 100, 100, 100); g.addColorStop(0, 'rgba(255,206,110,.62)'); g.addColorStop(0.45, 'rgba(255,184,84,.24)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 200, 200); });
/** A torch on the back wall (only where no sentence speaks of a lamp). */
function torchPaint(c, x, y, f) { if (P.pic(c, 'py_torch', x, y)) { c.translate(0, 2); for (const [w, h, col] of [[8, 25, '#ff7a1a'], [6, 19, '#ffa92e'], [3.4, 12, '#fff2b0']]) shape(c, () => { c.moveTo(x - w * 0.6, y - 10); c.bezierCurveTo(x - w * 1.5, y - 10 - h * 0.5, x - 1, y - 10 - h * 0.55, x + f, y - 10 - h); c.bezierCurveTo(x + 2, y - 10 - h * 0.6, x + w * 1.5, y - 10 - h * 0.45, x + w * 0.6, y - 10); }, col, null); return; } limb(c, [[x, y + 14], [x, y - 6]], 5.4, '#8a5426', INK, 2.2); poly(c, [[x - 8, y - 12], [x + 8, y - 12], [x + 5, y - 2], [x - 5, y - 2]], '#5a5f6e', INK, 2.2); shape(c, () => { c.moveTo(x - 7, y - 12); c.bezierCurveTo(x - 11, y - 23, x - 1, y - 24, x + f, y - 35); c.bezierCurveTo(x + 2, y - 26, x + 11, y - 22, x + 7, y - 12); }, '#ff8f22', '#b8480e', 2); shape(c, () => { c.moveTo(x - 3, y - 12); c.bezierCurveTo(x - 5, y - 18, x, y - 20, x + f * 0.5, y - 26); c.bezierCurveTo(x + 2, y - 19, x + 5, y - 17, x + 3, y - 12); }, '#fff0a0', null); }
export function torch(c, x, y, t) { const f = Math.round(Math.sin(t * 5 + x) * 4) * 0.4; GLOW.draw(c, x - 62, y - 76, 0.62); still(`f|${f}`, 44, 64, (d) => torchPaint(d, 22, 42, f)).draw(c, x - 22, y - 42); }
/** All the still pictures of a room: { L, base (floor and outer walls), rows [what stands in each row], torches, lamps, shade }. */
export function roomArt(room, L) {
  const { w, h, cw, ch, x, y, rise } = L, seed = room.number * 13, wall = (a, b) => a < 0 || b < 0 || a >= w || b >= h || room.map[b][a] === '#', marks = room.wall || {}, LAND = { L: 'lamp', S: 'statue', J: 'jar', C: 'chair', D: 'drum' };
  const speaksOfLamp = Object.values(marks).includes('lamp') || room.map.join('').includes('L'), torches = [], lamps = [];
  if (!speaksOfLamp) { const free = []; for (let a = 0; a < w; a++) if (!marks['T' + a] && room.door !== 'T' + a) free.push(a); if (free.length) { torches.push(free[0]); if (free.length > 2) torches.push(free[free.length - 1]); } }
  const niche = (c, s, n, name) => {
    if (s === 'T') { const X = L.X(n) + cw / 2; shape(c, () => { c.moveTo(X - cw * 0.36, y); c.lineTo(X - cw * 0.36, y - 46); c.arc(X, y - 46, cw * 0.36, Math.PI, 0); c.lineTo(X + cw * 0.36, y); }, '#5a3218', INK, 2.6); thing(c, name, X, y - 3, 56); return; }
    if (s === 'B') { const X = L.X(n) + cw / 2, Y = L.Y(h); if (!let_in(c, X - cw * 0.42, Y - 3, cw * 0.84, 44)) { box(c, X - cw * 0.42, Y - 3, cw * 0.84, 44, 6, '#d8b078', INK, 2.4); c.fillStyle = 'rgba(80,40,14,.32)'; c.fillRect(X - cw * 0.4, Y, cw * 0.8, 8); } thing(c, name, X, Y + 37, 41); return; }
    const X = s === 'L' ? L.left + 5 : L.right - 35, Y = L.Y(n) - 1; if (!let_in(c, X, Y - 4, 30, ch + 3)) { box(c, X, Y - 4, 30, ch + 3, 5, '#d8b078', INK, 2.4); c.fillStyle = 'rgba(80,40,14,.32)'; c.fillRect(X + 2, Y - 2, 26, 8); } thing(c, name, X + 15, Y + ch - 6, 43);
  };
  const base = layer(360, 560, (c) => {
    if (!P.scene(c, 'pyramid_room', 0, 0, 360, 560)) masonry(c, 0, 0, 360, 560, seed, '#3b2215', '#2c180e', 26, 58), at(c, 0, 0, { a: 0.5 }, () => { frieze(c, 22, 422, 316, 15, seed + 3); frieze(c, 22, 487, 316, 15, seed + 8); }); box(c, L.left - 3, L.top - 3, L.right - L.left + 6, L.foot - L.top + 6, 8, TOP, INK, 3.4); masonry(c, L.left, L.top, L.right - L.left, 13, seed + 5, TOP2, TOP, 13, 40); masonry(c, L.left, L.y - 6, L.wl - 2, L.foot - L.y + 5, seed, TOP, '#7a4a2c', 21, 40); masonry(c, L.right - L.wr + 2, L.y - 6, L.wr - 3, L.foot - L.y + 5, seed + 9, TOP, '#7a4a2c', 21, 40); masonry(c, L.left, L.Y(h) + 2, L.right - L.left, L.wb - 4, seed + 3, TOP, '#7a4a2c', 16, 44);
    if (P.has('py_side')) {
      const W = L.right - L.left, H = L.foot - L.top, mx = L.left + W / 2; part(c, 'side', L.left, L.top + 6, L.wl, H - 6, L.left + L.wl - 19, L.top + 215); part(c, 'side', L.right - L.wr, L.top + 6, L.wr, H - 6, L.right - L.wr + 19, L.top + 215, true); part(c, 'head', L.left, L.top - 1, W, 15, mx, L.top + 6.5); part(c, 'foot', L.left, L.Y(h), W, L.wb, mx, L.Y(h) + 23.5);
    }
    // the back wall: bricks, the frieze, light from the torches
    if (!part(c, 'back', x - 2, L.top + 13, w * cw + 4, TH - 13, x + w * cw / 2, L.top + 13 + 34)) { masonry(c, x - 2, L.top + 13, w * cw + 4, TH - 13, seed + 2, '#c98f55', '#a26a38', 16, 38); frieze(c, x - 2, L.top + 13, w * cw + 4, 17, seed); } const g = c.createLinearGradient(0, L.top + 13, 0, y); g.addColorStop(0, 'rgba(60,24,6,.42)'); g.addColorStop(0.5, 'rgba(60,24,6,0)'); g.addColorStop(1, 'rgba(60,24,6,.34)'); c.fillStyle = g; c.fillRect(x - 2, L.top + 13, w * cw + 4, TH - 13); line(c, [[x - 2, L.top + 13], [x + w * cw + 2, L.top + 13]], INK, 2.4);
    // the floor
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const X = L.X(a), Y = L.Y(b), q = chance(seed + a * 5 + b * 31); if (sq(c, `floor~${Math.floor(q * 3.99)}`, X, Y, cw, ch)) continue; c.fillStyle = K.mix(FLOOR, (a + b) % 2 ? '#dcb678' : '#f0d3a2', 0.35 + q * 0.4); c.fillRect(X, Y, cw, ch); box(c, X + 1, Y + 1, cw - 2, ch - 2, 3, null, JOINT, 1.7); c.fillStyle = 'rgba(255,246,220,.5)'; c.fillRect(X + 3, Y + 2.4, cw - 6, 1.6); for (let i = 0; i < 4; i++) oval(c, X + 6 + chance(seed + a * 9 + b * 17 + i) * (cw - 12), Y + 7 + chance(seed + a + b * 23 + i * 5) * (ch - 13), 1.1, 0.9, 'rgba(150,100,50,.45)', null); }
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const d = '^>v<'.indexOf(room.map[b][a]); if (d >= 0) floorArrow(c, L.X(a), L.Y(b), cw, ch, d); if (!wall(a, b) && wall(a, b - 1)) { c.fillStyle = 'rgba(70,32,8,.26)'; c.fillRect(L.X(a), L.Y(b), cw, 8); } if (!wall(a, b) && wall(a - 1, b)) { c.fillStyle = 'rgba(70,32,8,.18)'; c.fillRect(L.X(a), L.Y(b), 6, ch); } }
    box(c, x - 1, y - 1, w * cw + 2, h * ch + 2, 2, null, INK, 2.8); for (const [k, name] of Object.entries(marks)) niche(c, k[0], +k.slice(1), name);
  });
  // the blocks: plain light tops, bricks only on the fronts; a block right in front of a tile, a button, a hole or an arrow is low, so that it hides nothing
  const up = (a, b) => (b > 0 && '_=*^>v<G'.includes(room.map[b - 1][a]) ? Math.min(rise, 5) : rise);
  const rows = room.map.map((row, b) => ({ y: L.Y(b) - rise - 40, l: layer(360, ch + rise + 46, (c) => { const Y = 40 + rise, made = P.has('py_block~0');
    if (made) [...row].forEach((g, a) => { if (g === '#') sq(c, up(a, b) < rise ? 'low' : `block~${Math.floor(chance(seed + a * 3 + b * 7) * 2.99)}`, L.X(a), Y, cw, ch); });
    if (!made) [...row].forEach((g, a) => { if (g !== '#') return; const X = L.X(a), lit = wall(a, b + 1), up1 = up(a, b), T = Y - up1; box(c, X, T, cw, ch + up1, lit && b < h - 1 ? 0 : 3, '#b87c48', INK, 2.4);
      if (b === h - 1 || !lit) { c.save(); c.beginPath(); c.rect(X + 1, T + ch, cw - 2, up1 - 1); c.clip(); masonry(c, X, T + ch, cw, up1, seed + a, '#c48a50', '#96602f', 10, 25); const q = c.createLinearGradient(0, T + ch, 0, Y + ch); q.addColorStop(0, 'rgba(60,24,6,0)'); q.addColorStop(1, 'rgba(60,24,6,.36)'); c.fillStyle = q; c.fillRect(X, T + ch, cw, up1); if (up1 > 8) { c.fillStyle = '#2f7f94'; c.fillRect(X, T + ch + 1, cw, 3); c.fillStyle = '#e4b468'; c.fillRect(X, T + ch + 4, cw, 2); } c.restore(); } });
    if (!made) [...row].forEach((g, a) => { if (g !== '#') return; const X = L.X(a), up1 = up(a, b), T = Y - up1, same = (p) => wall(p, b) && p >= 0 && p < w && up(p, b) === up1, l = same(a - 1), r = same(a + 1), u = b > 0 && wall(a, b - 1), d = b < h - 1 && wall(a, b + 1), q = chance(seed + a * 3 + b);
      c.fillStyle = K.mix('#bd8655', q > 0.5 ? '#cc9764' : '#b17a4b', 0.35); c.fillRect(X + (l ? 0 : 1.2), T + (u ? 0 : 1.2), cw - (l ? 0 : 1.2) - (r ? 0 : 1.2), ch - (d ? -1 - rise + up1 : 0)); if (!u) line(c, [[X + 3, T + 3.4], [X + cw - 3, T + 3.4]], '#dfb27e', 2.6);
      const E = [[!u, [X, T], [X + cw, T]], [!l, [X, T], [X, T + ch]], [!r, [X + cw, T], [X + cw, T + ch]], [!d, [X, T + ch], [X + cw, T + ch]]]; for (const [on, p, q2] of E) if (on) line(c, [p, q2], INK, 2.4); });
    [...row].forEach((g, a) => { if (LAND[g]) thing(c, LAND[g], L.X(a) + cw / 2, Y + ch - 6, Math.min(cw * 1.12, 64)); });
  }) }));
  room.map.forEach((row, b) => [...row].forEach((g, a) => { if (g === 'L') lamps.push([L.X(a) + cw / 2, L.Y(b) + ch - 46]); })); for (const [k, name] of Object.entries(marks)) if (name === 'lamp') { const n = +k.slice(1); lamps.push(k[0] === 'T' ? [L.X(n) + cw / 2, y - 48] : k[0] === 'B' ? [L.X(n) + cw / 2, L.Y(h) + 4] : [k[0] === 'L' ? L.left + 20 : L.right - 20, L.Y(n) + 10]); }
  const shade = layer(360, 560, (c) => { const X = (L.left + L.right) / 2, Y = y + h * ch * 0.42, g = c.createRadialGradient(X, Y, 90, X, Y, 270); g.addColorStop(0, 'rgba(40,12,20,0)'); g.addColorStop(0.62, 'rgba(40,12,20,.16)'); g.addColorStop(1, 'rgba(30,8,20,.36)'); c.fillStyle = g; c.fillRect(0, 0, 360, 560); if (speaksOfLamp) for (const [a, s] of [[0.24, 1], [0.72, 0.8]]) for (let e = 0; e < 7; e++) { const q = c.createLinearGradient(0, y, 0, y + h * ch), bx = x + w * cw * a, k = e * 2.6; q.addColorStop(0, 'rgba(255,240,190,0)'); q.addColorStop(0.22, 'rgba(255,240,190,.055)'); q.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(bx - 4 + k * 0.8, y); c.lineTo(bx + 4 + 30 * s - k * 0.8, y); c.lineTo(bx + 14 + 84 * s - k * 2.2, y + h * ch); c.lineTo(bx - 2 + k * 2, y + h * ch); c.closePath(); c.fill(); } });
  return { L, base, rows, torches: torches.map((a) => L.X(a) + cw / 2), lamps, shade };
}

// ---------------------------------------------------------------- the opening: the pyramid cut open
export const FLOOR_Y = (f) => 540 - f * 78;
const WIDE = (f) => 544 - (f - 1) * 47;
/** The chamber of room n (1-30) in the cut-away pyramid; 31 is the golden top (the rooms without end). */
export function chamber(n) { if (n > 30) return { x: 280 - 52, y: 66, w: 104, h: 78 }; const f = Math.ceil(n / 6), k = (n - 1) % 6, W = WIDE(f) - 50, p = W / 6; return { x: 280 - W / 2 + k * p + 2, y: FLOOR_Y(f) + 8, w: p - 4, h: 62 }; }
export const mapArt = () => layer(560, 560, (c) => {
  P.want('b_pyramid'); if (P.scene(c, 'pyramid_map', 0, 0, 560, 560)) return;
  K.sky(c, 560, 560, '#2b2a66', '#c8587a', '#ffbe78'); for (let i = 0; i < 34; i++) { const r = 0.8 + chance(i) * 1.2; oval(c, chance(i + 7) * 560, chance(i + 60) * 170, r, r, 'rgba(255,246,216,.85)', null); }
  K.moon(c, 500, 190, 20); K.hills(c, 560, 470, 34, '#c77a4e', { seed: 2, deep: 100 }); K.hills(c, 560, 508, 26, '#dc9a58', { seed: 5, deep: 60 }); c.fillStyle = '#eab56c'; c.fillRect(0, 534, 560, 30); line(c, [[0, 536], [560, 536]], '#b87a3c', 2.6);
  poly(c, [[280, 58], [222, 150], [338, 150]], '#f6c43c', INK, 3); poly(c, [[280, 58], [338, 150], [296, 150]], '#d99a22', null); poly(c, [[280, 58], [222, 150], [338, 150]], null, INK, 3);
  for (let f = 5; f >= 1; f--) { const W = WIDE(f), X = 280 - W / 2, Y = FLOOR_Y(f); box(c, X, Y - 3, W, 81, 3, '#d9a764', INK, 3); masonry(c, X + 2, Y - 1, W - 4, 77, f * 11, '#dcae6c', '#b98448', 19, 44); c.fillStyle = '#f2cf92'; c.fillRect(X + 2, Y - 1.4, W - 4, 4); c.fillStyle = 'rgba(90,40,10,.24)'; c.fillRect(X + W - 15, Y, 13, 76); box(c, X + 14, Y + 5, W - 28, 68, 5, '#6a3f22', INK, 2.6); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X + 16, Y + 7, W - 32, 9); }
  for (const [x, y, h, s] of [[20, 534, 62, 0], [540, 538, 78, 0.05]]) K.palm(c, x, y, h, { sway: s });
});
const archOf = (b) => (c) => { c.moveTo(b.x + 1, b.y + b.h); c.lineTo(b.x + 1, b.y + 13); c.quadraticCurveTo(b.x + 1, b.y + 1, b.x + 13, b.y + 1); c.lineTo(b.x + b.w - 13, b.y + 1); c.quadraticCurveTo(b.x + b.w - 1, b.y + 1, b.x + b.w - 1, b.y + 13); c.lineTo(b.x + b.w - 1, b.y + b.h); };
/** One chamber of the map, still: state 'done' | 'next' | 'shut'; who: the mummies that live there (they show when the room is done). */
export function cell(c, n, state, got, who = []) {
  const b = chamber(n), X = b.x + b.w / 2, arch = archOf(b), made = P.scene(c, 'pyramid_map', 0, 0, 0, 0) && P.scene(c, 'pyramid_open', 0, 0, 0, 0);
  if (made && state === 'shut') { label(c, String(n), X, b.y + 13, 13, '#5f3a1c', { weight: 900 }); return; }
  if (made) { c.save(); c.beginPath(); c.rect(b.x, b.y - 1, b.w, b.h + 1); c.clip(); P.scene(c, 'pyramid_open', 0, 0, 560, 560); c.restore(); } else shape(c, arch, state === 'shut' ? '#472a18' : state === 'done' ? '#ffcb74' : '#ffe69a', INK, 2.4);
  if (state === 'shut') { box(c, X - 13, b.y + 19, 26, b.h - 20, 5, '#7a5233', INK, 2); for (const q of [-1, 1]) arc(c, X + q * 5, b.y + 32, 3, 0.2, Math.PI - 0.2, INK, 1.8); line(c, [[X - 3, b.y + 42], [X + 3, b.y + 42]], INK, 1.8); label(c, String(n), X, b.y + 11, 13, '#c79a68'); return; }
  if (!made) inside(c, arch, () => { const g = c.createRadialGradient(X, b.y + 20, 4, X, b.y + 30, b.w * 0.62); g.addColorStop(0, 'rgba(255,250,214,.85)'); g.addColorStop(1, 'rgba(226,130,44,.3)'); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#d9a04e'; c.fillRect(b.x, b.y + b.h - 9, b.w, 9); line(c, [[b.x, b.y + b.h - 9], [b.x + b.w, b.y + b.h - 9]], '#a86a2a', 1.6); }); if (!made) shape(c, arch, null, INK, 2.4);
  if (state === 'done') { who.slice(0, b.w > 60 ? 2 : 1).forEach((m, i, l) => mummy(c, X + (i - (l.length - 1) / 2) * 27, b.y + b.h - 3, 27, { k: m.k, scarf: m.scarf, dir: 2, mood: 'hug' })); for (let i = 0; i < 3; i++) star(c, X + (i - 1) * 14, b.y + 26 - (i === 1 ? 2 : 0), 7, i < got ? '#ffb81e' : '#e9c98c', i < got ? INK : '#a87e4a', 1.8); }
  label(c, String(n), X, b.y + 10, 13, '#6a3410', { weight: 900 });
}
/** What moves on a chamber: the light of the next door, the frame of the chosen one. n = 31: the golden top. */
export function cellGlow(c, n, state, sel, t) {
  const b = chamber(n), X = b.x + b.w / 2, arch = archOf(b), g = 0.5 + 0.5 * Math.sin(t * 2.2); if (n > 30) { if (state === 'shut') label(c, '?', X, b.y + 60, 26, '#8a5a10'); else { at(c, 0, 0, { a: 0.5 + g * 0.4 }, () => GLOW.draw(c, X - 100, b.y - 46)); if (!P.scene(c, 'pyramid_map', 0, 0, 0, 0)) poly(c, [[280, 58], [222, 150], [338, 150]], '#ffd84a', INK, 3); oval(c, X, b.y + 52, 15, 18, '#7a4a14', INK, 2.4); label(c, '∞', X, b.y + 53, 22, '#ffe99a'); } if (sel) { poly(c, [[280, 52], [215, 153], [345, 153]], null, '#ffffff', 5); poly(c, [[280, 52], [215, 153], [345, 153]], null, '#e2542c', 2.6); } return; }
  if (state === 'next') { GLOW.draw(c, X - 60, b.y - 28, 0.6); at(c, 0, 0, { a: 0.35 + 0.5 * g }, () => shape(c, arch, null, '#fffbe0', 5)); } if (sel) { shape(c, arch, null, '#ffffff', 5); shape(c, arch, null, '#e2542c', 2.6); }
}

// ---------------------------------------------------------------- the small scenes between the floors
/** f: the floor that is finished (1-5); 6: the end of an ordinary visit; t seconds since the scene began. */
export const sceneArt = (f) => layer(560, 400, (c) => {
  if (P.scene(c, f >= 5 ? 'pyramid_out' : 'pyramid_stairs', 0, 0, 560, 400)) { if (f < 5) GLOW.draw(c, 424, 30, 1); return; }
  if (f >= 5) { K.sky(c, 560, 400, '#3a6fc0', '#f7b28a', '#ffe6b0'); K.sun(c, 440, 92, 30); K.hills(c, 560, 270, 40, '#d99a5a', { seed: 1, deep: 130 }); poly(c, [[60, 290], [190, 96], [320, 290]], '#e0ae66', INK, 3); poly(c, [[190, 96], [320, 290], [230, 290]], '#b98346', null); poly(c, [[190, 96], [166, 132], [214, 132]], '#ffd84a', INK, 2.6); for (let i = 1; i < 6; i++) line(c, [[60 + (6 - i) * 21.6 + 4, 290 - (6 - i) * 32.3], [320 - (6 - i) * 21.6 - 4, 290 - (6 - i) * 32.3]], '#a87440', 1.8); c.fillStyle = '#efc07a'; c.fillRect(0, 288, 560, 112); line(c, [[0, 289], [560, 289]], '#b87a3c', 2.4); for (const [x, y, s] of [[470, 312, 90], [526, 336, 116]]) K.palm(c, x, y, s); return; }
  masonry(c, 0, 0, 560, 400, f * 7, '#8a5531', '#6d4024', 28, 66); frieze(c, 0, 22, 560, 26, f * 5); const g = c.createRadialGradient(290, 190, 40, 290, 190, 330); g.addColorStop(0, 'rgba(255,196,96,.5)'); g.addColorStop(1, 'rgba(40,10,10,.5)'); c.fillStyle = g; c.fillRect(0, 0, 560, 400); c.fillStyle = '#e0b87a'; c.fillRect(0, 316, 560, 84); line(c, [[0, 316], [560, 316]], INK, 3);
  for (let i = 0; i < 6; i++) box(c, 360 + i * 26, 316 - (i + 1) * 27, 200, (i + 1) * 27 + 4, 2, K.mix('#e6be82', '#c08a50', i / 9), INK, 2.6); door(c, 498, 72, 50, 82, 1); GLOW.draw(c, 424, 30, 1);
});
export function scene(c, art, f, t) {
  art.draw(c); const y = 356, up = clamp((t - 1) / 3.4), hop = Math.abs(Math.sin(t * 4));
  if (f < 5) { const X = 286 + up * 232, st = clamp(Math.floor((X - 354) / 26) + 1, 0, 6); GLOW.draw(c, X - 110, 210 - st * 27, 1.1); explorer(c, X, st ? 318 - st * 27 : 340 - clamp((X - 330) / 24) * 22, 84, { dir: 1, p: t * 9, go: up > 0 && up < 1 ? 1 : 0, t, up: up >= 1 ? 1 : 0, mood: 'glad' }); }
  if (f === 1) { mummy(c, 130, y, 128, { k: 'look', scarf: 'red', dir: 2, slow: true, t, mood: t % 3 < 1.4 ? 'hug' : '', id: 1 }); for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; at(c, 0, 0, { a: Math.sin(q * Math.PI) }, () => K.heart(c, 176 + i * 16, y - 120 - q * 50, 9)); } }
  if (f === 2) { hole(c, 76, 300, 128, 96, { mummy: 0 }, { who: { k: 'walk', scarf: 'blue' }, t }); const q = 0.5 + 0.5 * Math.sin(t * 3); at(c, 188, 318 - q * 16, { r: -0.2 }, () => { if (P.pic(c, 'py_sandwich', 0, 0)) { P.pic(c, 'py_mitt', 3, 12, 1.1); return; } box(c, -17, -6, 34, 7, 3, '#e8b264', INK, 2); box(c, -17, 0, 34, 4, 1, '#6cbc4a', INK, 1.6); box(c, -17, 3, 34, 7, 3, '#f2cf92', INK, 2); }); }
  if (f === 3) { box(c, 56, 116, 214, 150, 6, '#d99a22', INK, 3.4); box(c, 68, 128, 190, 126, 3, '#fff1cc', INK, 2.4); pic(c, 'cat', 106, 192, 28); pic(c, 'bird', 164, 188, 28); pic(c, 'snake', 222, 194, 28); mummy(c, 170, y + 26, 92, { k: 'copy', scarf: 'green', dir: 0, t, id: 2 }); }
  if (f === 4) { mummy(c, 122, y, 118, { k: 'walk', scarf: 'blue', dir: 1, knot: true, t, id: 1 }); mummy(c, 178, y, 118, { k: 'look', scarf: 'red', dir: 3, knot: true, t: t + 1, id: 2 }); knotBands(c, 150, y, 124); if (Math.sin(t * 2) > -0.3) { label(c, 'Ha ha!', 82, y - 128 - hop * 3, 19, '#fff3c8', { halo: INK }); label(c, 'Hee hee!', 226, y - 134 + hop * 3, 17, '#fff3c8', { halo: INK }); } }
  if (f === 5) { mummy(c, 362, y + 8, 96, { k: 'walk', scarf: 'blue', dir: 2, t, id: 1, mood: 'hug' }); mummy(c, 436, y + 8, 100, { k: 'look', scarf: 'red', dir: 2, t, id: 2 }); mummy(c, 120, y + 8, 100, { k: 'copy', scarf: 'green', dir: 2, t, id: 3 }); thing(c, 'chair', 240, y - 4, 118); at(c, 240, y - 24, {}, () => { mummy(c, 0, 0, 108, { k: 'copy', scarf: 'yellow', dir: 2, t, id: 4 }); if (!P.pic(c, 'py_crown', 0, -78, 0.84)) poly(c, [[-20, -92], [-24, -122], [-10, -106], [0, -128], [10, -106], [24, -122], [20, -92]], '#ffd84a', INK, 2.8); }); explorer(c, 304, y + 24, 86, { dir: 2, t, mood: 'glad', up: 0.5 + 0.5 * Math.sin(t * 3) }); for (const [x, q] of [[268, 0], [338, 1]]) { if (P.pic(c, 'py_stand', x, y + 14)) P.pic(c, 'py_cup', x, y - 3); else if (!P.pic(c, 'py_cup', x, y - 3)) { box(c, x - 9, y - 16, 18, 13, 4, '#ffffff', INK, 2.2); arc(c, x + 10, y - 10, 4, -1.4, 1.4, INK, 2.2); } for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i / 2 + q * 0.3) % 1; at(c, 0, 0, { a: (1 - k) * 0.7 }, () => bend(c, [x - 3 + i * 6, y - 18 - k * 14], [x + 3 + i * 6, y - 24 - k * 14], [x - 2 + i * 6, y - 31 - k * 14], '#ffffff', 2.4)); } } }
  if (f === 6) { explorer(c, 300 + Math.min(1, t / 2) * 60, y, 96, { dir: t < 2 ? 1 : 2, p: t * 9, go: t < 2 ? 1 : 0, t, mood: 'glad', up: t < 2 ? 0 : 0.6 + 0.4 * Math.sin(t * 4) }); mummy(c, 176, 306, 66, { k: 'walk', scarf: 'blue', dir: 1, t, id: 1 }); mummy(c, 222, 312, 66, { k: 'look', scarf: 'red', dir: 1, t, id: 2 }); mummy(c, 128, 312, 62, { k: 'copy', scarf: 'green', dir: 1, t, id: 3 }); }
}
