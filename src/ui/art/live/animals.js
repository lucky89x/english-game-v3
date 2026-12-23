// (23/12, turn 150) The animals of the kit, put together from pictures made in Blender (body, head, legs, wings), so that they still breathe, walk and blink.
//   name: { needs: [the pictures], draw(c, o) }      in the units of the old drawing: a box of 100, feet on y = 45, facing right
// tools/boards/animals.py makes the pictures; it prints where the eyes and the mouth of a head are seen ("spot").
import * as K from '../kit.js';
import { pic } from '../pics.js';
const DARK = '#33180f', TAU = Math.PI * 2, R = 21;      // R: half the height of the picture of an eye with its line
/** The eyes are shut for a moment every 3.4 s (the boards know these moments: d is the same as in the flat drawing), and while the animal sleeps. */
const shutNow = (o, d = 0) => o.mood === 'sleep' || ((o.t || 0) > 0 && ((o.t || 0) + d) % 3.4 < 0.13);
const down = (o) => o.mood === 'sad' || o.mood === 'sorry', open = (o) => o.mood === 'talk' || o.mood === 'oh';
/** A picture turned by r round the point (x, y), moved by dy, mirrored round x = 0 with flip, squeezed with sx, sy. */
const part = (c, name, x, y, r, tints, dy = 0, o = {}) => { if (!r && !dy && !o.flip && !o.sx && !o.sy) { pic(c, name, 0, 0, 1, tints); return; } c.save(); if (o.flip) c.scale(-1, 1); c.translate(x, y + dy); if (r) c.rotate(r); if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1); pic(c, name, -x, -y, 1, tints); c.restore(); };
const stroke = (c, w, col = DARK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
/** Eyes: [[x, y, r, how wide (1), side of the face (-1 left, 1 right)], …]. back: 'white' or 'amber' behind a smaller black eye. lift: how high the sad brows are (0.6: on the rim of the eye). */
function eyes(c, list, o, d = 0, back = '', line = DARK, lift = 1) {
  const shut = shutNow(o, d), sad = down(o); list.forEach(([x, y, r, w = 1, side = 0], i) => {
    if (shut) { c.beginPath(); c.ellipse(x, y - r * 0.1, r * 0.86 * w, r * 0.62, 0, 0.3, Math.PI - 0.3); stroke(c, Math.max(1.7, r * 0.34), line); return; }
    c.save(); c.translate(x, y); c.scale(w, 1); if (back) { pic(c, 'an_eye~' + back, 0, 0, r / R); pic(c, 'an_eye', r * (back === 'amber' ? 0 : 0.12), sad ? r * 0.16 : 0, r / R * (back === 'amber' ? 0.72 : 0.68)); } else pic(c, 'an_eye', 0, 0, r / R); c.restore();
    if (sad) { const k = side || (i ? 1 : -1), u = r * 0.85 * w; c.beginPath(); c.moveTo(x - k * u, y - r * 1.75 * lift); c.quadraticCurveTo(x, y - r * 1.62 * lift, x + k * u, y - r * 1.12 * lift); stroke(c, Math.max(1.6, r * 0.32), line); }
  });
}
/** A small mouth: a smile, a sad line, or open (talk, oh). w: half its width. turn: how the face is turned. */
function mouth(c, x, y, w, o, col = DARK, turn = 0) {
  c.save(); c.translate(x, y); if (turn) c.rotate(turn); const t = o.t || 0;
  if (open(o)) { const h = w * (o.mood === 'talk' ? 0.35 + Math.abs(Math.sin(t * 9)) * 0.7 : 0.95); c.beginPath(); c.ellipse(0, w * 0.35, w * 0.82, h, 0, 0, TAU); c.fillStyle = '#7a1f1c'; c.fill(); c.beginPath(); c.ellipse(0, w * 0.35 + h * 0.45, w * 0.5, h * 0.4, 0, 0, TAU); c.fillStyle = '#ff8f8a'; c.fill(); }
  else { c.beginPath(); if (down(o)) c.arc(0, w * 1.1, w, Math.PI + 0.55, -0.55); else c.arc(0, -w * 0.45, w, 0.4, Math.PI - 0.4); stroke(c, Math.max(1.5, w * 0.36), col); }
  c.restore();
}
/** The mouth of a cat or a rabbit: two small bows under the nose. */
function bows(c, x, y, w, o) { if (down(o) || open(o)) { mouth(c, x, y + w * 0.4, w, o); return; } c.beginPath(); c.moveTo(x - w * 1.5, y - w * 0.1); c.quadraticCurveTo(x - w * 0.9, y + w * 1.1, x, y); c.quadraticCurveTo(x + w * 0.9, y + w * 1.1, x + w * 1.5, y - w * 0.1); stroke(c, Math.max(1.5, w * 0.36)); }
/** Everything grows and shrinks a little from the ground: breath. */
function breath(c, o, speed, k, fn) { const b = Math.sin((o.t || 0) * speed) * k; c.save(); c.translate(0, 45); c.scale(1 - b * 0.6, 1 + b); c.translate(0, -45); fn(b); c.restore(); }
const paints = (col, dark = 0.2) => ({ col, dark: K.darker(col, dark) });
/** The line of a mouth on a coat of this colour: light on a very dark one. */
const lineOn = (col) => (/^#[0-9a-f]{6}$/i.test(col) && parseInt(col.slice(1, 3), 16) * 0.3 + parseInt(col.slice(3, 5), 16) * 0.59 + parseInt(col.slice(5, 7), 16) * 0.11 < 84 ? '#ffd9c8' : DARK);

export const LIVE_ANIMALS = {
  dog: { needs: ['an_dog', 'an_dog~head', 'an_dog~mouth', 'an_dog~leg', 'an_dog~tail', 'an_eye'], draw(c, o) {
    const { t = 0, walk = 0, col = '#d8904a' } = o, sad = down(o), p = paints(col, 0.24), far = { col: p.dark }, s = Math.sin(t * 12) * walk, leg = (x, y, k, q) => { c.save(); c.translate(x, y); part(c, 'an_dog~leg', 0, 20, -s * k * 0.36, q, -Math.max(0, Math.cos(t * 12) * k) * walk * 2.4); c.restore(); };
    part(c, 'an_dog~tail', -25, 8, sad ? -0.95 + Math.sin(t * 2) * 0.05 : Math.sin(t * 9) * 0.24, p); leg(-13, -2.4, 1, far); leg(21, -2.4, -1, far); leg(-19, 0, -1, p); leg(14, 0, 1, p);
    breath(c, o, 2.4, 0.008, () => { pic(c, 'an_dog', 0, 0, 1, p); c.save(); c.translate(19, -2); c.rotate(Math.sin(t * 2.4) * 0.035 + (sad ? 0.16 : 0)); c.translate(-19, 2 + Math.abs(s) * -0.8); pic(c, 'an_dog~head', 0, 0, 1, p); if (sad || o.mood === 'sleep') mouth(c, 33.8, sad ? -4 : -2.4, 4, o); else pic(c, 'an_dog~mouth'); eyes(c, [[24.1, -15.9, 5.8], [39, -17.3, 5.6, 0.86]], o); c.restore(); });
  } },
  frog: { needs: ['an_frog', 'an_frog~head', 'an_eye', 'an_eye~white'], draw(c, o) {
    const { t = 0, col = '#6cbc4a' } = o, p = { ...paints(col), light: K.lighter(col, 0.18) }, b = Math.sin(t * 2.6) * 0.9; part(c, 'an_frog', 0, 45, 0, p, 0, { sy: 1 - b * 0.008, sx: 1 + b * 0.008 });
    c.save(); c.translate(0, -b); pic(c, 'an_frog~head', 0, 0, 1, p); eyes(c, [[-17, -25, 9.4], [17, -25, 9.4]], o, 1, 'white', DARK, 0.66); if (open(o)) mouth(c, 0, 1, 7, o); else { c.beginPath(); if (down(o)) c.arc(0, 13, 13, Math.PI + 0.7, -0.7); else { c.moveTo(-18, -4.5); c.quadraticCurveTo(0, 12, 18, -4.5); } stroke(c, 2.5, lineOn(col)); } c.restore();
  } },
  snail: { needs: ['an_snail', 'an_snail~shell', 'an_snail~stalk', 'an_eye', 'an_eye~white'], draw(c, o) {
    const { t = 0 } = o, s = Math.sin(t * 2), sad = down(o); part(c, 'an_snail', 38, 45, 0, undefined, 0, { sx: 1 + s * 0.02 }); part(c, 'an_snail~shell', -4, 38, s * 0.025);
    for (const [x, y, r] of [[30, -5, -0.16], [39.5, -4, 0.2]]) { const q = r + s * 0.06 + (sad ? r * 1.6 : 0); c.save(); c.translate(x, y); c.rotate(q); pic(c, 'an_snail~stalk'); c.translate(0, -22.4); c.rotate(-q); eyes(c, [[0.7, 0, 5, 1, r < 0 ? -1 : 1]], o, 0, 'white', DARK, 0.66); c.restore(); }
    mouth(c, 39, 6, 4.4, o, DARK, -0.12);
  } },
  ladybird: { needs: ['an_ladybird', 'an_ladybird~head', 'an_ladybird~leg', 'an_eye', 'an_eye~white'], draw(c, o) {
    const { t = 0, walk = 0 } = o; for (const [x, k] of [[-31, 1], [-10, -1], [11, 1]]) { c.save(); c.translate(x, 0); part(c, 'an_ladybird~leg', 0, 30, Math.sin(t * 12) * walk * k * 0.3); c.restore(); }
    breath(c, o, 3, 0.01, () => { pic(c, 'an_ladybird'); c.save(); c.translate(24, 14); c.rotate(Math.sin(t * 3) * 0.035 + (down(o) ? 0.12 : 0)); c.translate(-24, -14); pic(c, 'an_ladybird~head'); eyes(c, [[32.1, 12, 6.4, 0.95], [42.8, 10.8, 6.2, 0.8]], o, 2, 'white', '#ffd9c8'); mouth(c, 38.5, 21, 4, o, '#ffd9c8', -0.1); c.restore(); });
  } },
  butterfly: { needs: ['an_butterfly', 'an_butterfly~wing', 'an_eye'], draw(c, o) {
    const { t = 0, col = '#f29a3a', col2 = '#ffd86a' } = o, p = { ...paints(col, 0.14), col2 }, f = t ? 0.62 + 0.38 * Math.abs(Math.cos(t * 5)) : 1; for (const k of [-1, 1]) part(c, 'an_butterfly~wing', 0, 0, 0, p, 0, { sx: k * f }); pic(c, 'an_butterfly'); eyes(c, [[-4.7, -10.8, 4], [4.7, -10.8, 4]], o); mouth(c, 0, -4.8, 2.7, o);
  } },
  sheep: { needs: ['an_sheep', 'an_sheep~head', 'an_sheep~leg', 'an_eye', 'an_eye~white'], draw(c, o) {
    const { t = 0, walk = 0 } = o, s = Math.sin(t * 11) * walk; for (const [x, y, k] of [[-11, -2, -1], [18, -2, 1], [-20, 0, 1], [8, 0, -1]]) { c.save(); c.translate(x, y); part(c, 'an_sheep~leg', 0, 20, -s * k * 0.3, undefined, -Math.max(0, Math.cos(t * 11) * k) * walk * 2); c.restore(); }
    breath(c, o, 2.2, 0.01, () => { pic(c, 'an_sheep'); c.save(); c.translate(25, 0); c.rotate(Math.sin(t * 1.9) * 0.04 + (down(o) ? 0.12 : 0)); c.translate(-25, 0); pic(c, 'an_sheep~head'); eyes(c, [[27.3, -5.6, 4.9, 0.95], [37.5, -6.4, 4.7, 0.82]], o, 1, 'white', '#ffe6d8'); mouth(c, 33.4, 4.6, 3.4, o, '#ffd3cc'); c.restore(); });
  } },
  dragon: { needs: ['an_dragon', 'an_dragon~head', 'an_dragon~wing', 'an_dragon~tail', 'an_eye'], draw(c, o) {
    const { t = 0, col = '#58b89a' } = o, p = { ...paints(col), light: K.lighter(col, 0.32) }, b = Math.sin(t * 2) * 0.8, f = Math.sin(t * 3) * 0.08; part(c, 'an_dragon~tail', -12, 34, Math.sin(t * 1.6) * 0.04, p); for (const k of [-1, 1]) part(c, 'an_dragon~wing', 11, 4, f, undefined, 0, { flip: k < 0 });
    part(c, 'an_dragon', 0, 45, 0, p, 0, { sy: 1 - b * 0.01, sx: 1 + b * 0.008 }); c.save(); c.translate(0, -4 + b); c.rotate(o.mood === 'sleep' ? 0.12 : Math.sin(t * 1.5) * 0.03); c.translate(0, 4); pic(c, 'an_dragon~head', 0, 0, 1, p); eyes(c, [[-11, -23, 6.6], [11, -23, 6.6]], o); mouth(c, 0, -4.4, 5.6, o, lineOn(K.lighter(col, 0.32))); c.restore();
  } },
  fish: { needs: ['an_fish', 'an_fish~tail', 'an_fish~fin', 'an_eye', 'an_eye~white'], draw(c, o) {
    const { t = 0, col = '#4a9ad8', col2 = '#ffd86a' } = o, p = { ...paints(col), light: K.lighter(col, 0.6), col2, dark2: K.darker(col2, 0.2) }, w = Math.sin(t * 6) * 0.16; part(c, 'an_fish~tail', -22, 0, w * 0.5, p, 0, { sx: 1 - Math.abs(w) }); pic(c, 'an_fish', 0, 0, 1, p); part(c, 'an_fish~fin', 12, 9, w * 1.6, p); eyes(c, [[30, -4, 7.6]], o, 0, 'white'); mouth(c, 36.6, 7, 4.6, o, DARK, -0.42);
  } },
  bird: { needs: ['an_bird', 'an_bird~head', 'an_bird~bill', 'an_bird~wing', 'an_eye'], draw(c, o) {
    const { t = 0, col = '#5aa8e0' } = o, p = paints(col), b = Math.sin(t * 4), f = Math.sin(t * 7) * 0.12; pic(c, 'an_bird', 0, 0, 1, p); c.save(); c.translate(0, b * 0.8); c.translate(14, 0); c.rotate(Math.sin(t * 2.1) * 0.04 + (down(o) ? 0.14 : 0)); c.translate(-14, 0); const g = o.mood === 'talk' ? 0.12 + Math.abs(Math.sin(t * 9)) * 0.2 : o.mood === 'oh' ? 0.3 : 0; if (g) { c.beginPath(); c.moveTo(30, -6); c.lineTo(41, -4.6); c.lineTo(32, 1); c.closePath(); c.fillStyle = '#7a1f1c'; c.fill(); } part(c, 'an_bird~bill', 29, -7, g); pic(c, 'an_bird~head', 0, 0, 1, p); eyes(c, [[25.2, -14.2, 5.9, 0.95], [36.8, -16, 5.2, 0.5]], o); c.restore(); part(c, 'an_bird~wing', 8, 0, f, p, b * 0.3);
  } },
  rabbit: { needs: ['an_rabbit', 'an_rabbit~head', 'an_rabbit~ear', 'an_eye'], draw(c, o) {
    const { t = 0, col = '#fbefe0' } = o, p = paints(col), b = Math.sin(t * 2.8) * 0.8, sad = down(o); part(c, 'an_rabbit', 0, 45, 0, p, 0, { sy: 1 - b * 0.008 });
    c.save(); c.translate(0, b); for (const k of [-1, 1]) part(c, 'an_rabbit~ear', 8, -22, Math.sin(t * 2 + k) * 0.04 * k + (sad ? 0.5 : 0), p, 0, { flip: k < 0 }); pic(c, 'an_rabbit~head', 0, 0, 1, p); eyes(c, [[-8.8, -8.4, 5.4], [8.8, -8.4, 5.4]], o); bows(c, 0, 1.2, 2.6, o); c.restore();
  } },
  owl: { needs: ['an_owl', 'an_owl~head', 'an_owl~wing', 'an_eye', 'an_eye~amber'], draw(c, o) {
    const { t = 0, col = '#9a6e42' } = o, p = paints(col); breath(c, o, 2, 0.008, (b) => { pic(c, 'an_owl', 0, 0, 1, p); for (const k of [-1, 1]) part(c, 'an_owl~wing', 25, 6, -Math.max(0, b * 5) - (o.hop || 0) * 0.5, p, 0, { flip: k < 0 }); c.save(); c.translate(0, 2); c.rotate(Math.sin(t * 0.9) * 0.05); c.translate(0, -2); pic(c, 'an_owl~head', 0, 0, 1, p); eyes(c, [[-11.6, -8, 9.8], [11.6, -8, 9.8]], o, 0, 'amber'); c.restore(); });
  } },
  cat: { needs: ['an_cat', 'an_cat~head', 'an_cat~tail', 'an_eye'], draw(c, o) {
    const { t = 0, col = '#f0a850' } = o, p = paints(col, 0.22), b = Math.sin(t * 2.2) * 0.7, sad = down(o); part(c, 'an_cat~tail', 14, 37, Math.sin(t * 2) * 0.1, p); part(c, 'an_cat', 0, 45, 0, p, 0, { sy: 1 - b * 0.01 });
    c.save(); c.translate(0, b); c.rotate(Math.sin(t * 1.3) * 0.02); pic(c, 'an_cat~head', 0, 0, 1, p); for (const k of [-1, 1]) for (const q of [-2.6, 2.2]) { c.beginPath(); c.moveTo(k * 13, q - 1.6); c.quadraticCurveTo(k * 21, q * 1.3 - 3, k * 30, q * 2.2 - (sad ? 0 : 2.6)); stroke(c, 1.1, 'rgba(92,58,34,.75)'); } eyes(c, [[-10.4, -10, 5.9], [10.4, -10, 5.9]], o); bows(c, 0, 1.6, 3, o); c.restore();
  } },
};
// The feet of an animal that sits and looks at the child are nearer than its middle, so they are seen lower: up to y = 45 again, [units, how big].
for (const [n, [k, s]] of Object.entries({ frog: [3.6, 0.97], rabbit: [3.2, 0.95], dragon: [2.2, 0.98], cat: [1.8, 0.99], owl: [1.4, 0.99] })) { const f = LIVE_ANIMALS[n].draw; LIVE_ANIMALS[n].draw = (c, o) => { c.save(); c.translate(0, 45); c.scale(s, s); c.translate(0, -45 - k); f(c, o); c.restore(); }; }
