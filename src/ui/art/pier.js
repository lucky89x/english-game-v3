// (22/12) The picture of Fishing at the pier (the game is ui/fish.js): a child with a rod on the pier, a cat that hopes for a fish, boats,
// gulls, the shadows of the fish under the water, the strike bar, the card of the catch and the row of the five casts.
import * as K from './kit.js';
import * as P from './pics.js';
import { artOf, passed, calm } from './classic.js';

const { C, INK } = K, KID = { ...K.LOOKS.nam, hat: 'straw', top: '#f08a3c' };
const SEA = 172, BOB = [386, 300], HAND = [136, 298];
/** The frame colour of a catch for each rarity (common, uncommon, rare, very rare). */
const RARE = ['#5c7388', '#2f8a3c', '#2f6fd0', '#c26a1a'];

function boot(c) { K.shape(c, () => { c.moveTo(-22, -38); c.lineTo(10, -38); c.lineTo(9, 4); c.quadraticCurveTo(38, 6, 38, 26); c.lineTo(38, 34); c.lineTo(-22, 34); }, '#9a6a3c'); K.box(c, -25, -43, 38, 12, 4, '#b98a52'); K.box(c, -24, 32, 64, 9, 3, '#5e4326'); for (const y of [-18, -6, 6]) K.line(c, [[-2, y], [9, y + 3]], '#f0dcae', 2.6); K.shape(c, () => { c.arc(26, 18, 7, 0, K.TAU); }, '#5e4326', INK, 1.8); K.line(c, [[-16, -26], [-16, 26]], '#b98a52', 3); }
function weed(c) { for (const [x, h, r, col] of [[-16, 60, -0.3, '#3f9a4c'], [16, 58, 0.34, '#358644'], [0, 78, 0.02, '#58b45a']]) K.at(c, x * 0.5, 42, { r }, () => { K.shape(c, () => { c.moveTo(-6, 0); c.bezierCurveTo(-20, -h * 0.3, 8, -h * 0.5, -8, -h * 0.75); c.quadraticCurveTo(-6, -h, 4, -h - 4); c.bezierCurveTo(10, -h * 0.7, -2, -h * 0.55, 14, -h * 0.34); c.quadraticCurveTo(12, -h * 0.1, 6, 0); }, col); K.bend(c, [0, -4], [6, -h * 0.4], [0, -h * 0.8], K.lighter(col, 0.35), 2.2); }); K.oval(c, 0, 42, 17, 6, '#8a6a44'); }
function can(c) { K.at(c, 0, 6, { r: -0.14, s: 0.94 }, () => { K.oval(c, 15, -45, 23, 12, '#dfe5ee', INK, 2.6, -0.42); K.oval(c, 15, -45, 15, 7, null, '#a9b4c2', 2, -0.42); K.shape(c, () => { c.moveTo(-24, -28); c.lineTo(-24, 36); c.bezierCurveTo(-24, 45, 24, 45, 24, 36); c.lineTo(24, -28); }, '#c3ccd8'); K.box(c, -24, -14, 48, 38, 0, C.red, INK, 2); K.item(c, 'fish', 0, 5, 38, { col: '#fff3cf', col2: '#ffd84a' }); K.oval(c, 0, -28, 24, 7.5, '#6f7a88'); K.oval(c, 0, -26, 18, 4.4, '#4d5764', null); K.line(c, [[-19, 28], [-19, 34]], 'rgba(255,255,255,.7)', 3); }); }
const JUNKS = { boot, seaweed: weed, can }, PICS = new Map(), JUNK3 = { boot: 'fi_boot', seaweed: 'fi_weed', can: 'fi_can' };
/** The picture of a catch, kept at the size it is shown: the painted fish once it has loaded, a drawn one before, and drawn rubbish. */
function catchPic(c, item, x, y, size, img, o) {
  const id = item.id + (img ? '+' : '-') + size; if (!PICS.has(id)) { if (PICS.size > 60) PICS.clear(); PICS.set(id, K.layer(size, size, (d) => { if (img) { d.imageSmoothingQuality = 'high'; d.drawImage(img, 0, 0, size, size); } else if (JUNKS[item.id]) K.at(d, size / 2, size / 2, { s: size / 108 }, () => { if (!P.pic(d, JUNK3[item.id], 0, 0, 1.1)) JUNKS[item.id](d); }); else K.item(d, 'fish', size / 2, size / 2, size * 0.8, {}); }, 1.1)); }
  K.at(c, x, y, o || null, () => PICS.get(id).draw(c, -size / 2, -size / 2));
}
function harbour(c) {      // everything that stands still behind the child
  if (P.scene(c, 'fish_pier')) { K.sun(c, 196, 58, 22); return; }
  K.sky(c, 560, SEA + 6, '#6fc2ee', '#bfe6f6', '#fff0d0'); K.sun(c, 196, 58, 26);
  for (const [x, w, h, q] of [[60, 130, 46, '#a9cfd2'], [500, 150, 62, '#9cc6c0'], [404, 90, 30, '#b4d6d4']]) K.shape(c, () => { c.moveTo(x - w, SEA + 2); c.bezierCurveTo(x - w * 0.5, SEA - h, x - w * 0.1, SEA - h * 1.3, x + w * 0.2, SEA - h * 0.7); c.quadraticCurveTo(x + w * 0.6, SEA - h * 0.5, x + w, SEA + 2); }, q, null);
  K.at(c, 508, SEA - 38, { s: 0.7 }, () => { K.poly(c, [[-11, 6], [-7, -62], [7, -62], [11, 6]], '#fffdf4'); for (const y of [-52, -26, 0]) K.poly(c, [[-7.4 - (y + 52) * 0.07, y], [7.4 + (y + 52) * 0.07, y], [8.2 + (y + 52) * 0.07, y + 12], [-8.2 - (y + 52) * 0.07, y + 12]], C.red, null); K.poly(c, [[-11, 6], [-7, -62], [7, -62], [11, 6]], null); K.box(c, -10, -66, 20, 5, 2, '#5c6478'); K.box(c, -6, -78, 12, 12, 2, '#ffe58a'); K.poly(c, [[-9, -78], [0, -90], [9, -78]], C.red); });
  const g = c.createLinearGradient(0, SEA, 0, 560); g.addColorStop(0, '#8fdbe6'); g.addColorStop(0.16, '#54bfd8'); g.addColorStop(0.55, '#2b93bf'); g.addColorStop(1, '#17618f'); c.fillStyle = g; c.fillRect(0, SEA, 560, 560 - SEA); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(0, SEA, 560, 2.4);
  for (let i = 0; i < 12; i++) K.oval(c, 268 + (K.chance(i) - 0.5) * (30 + i * 7), SEA + 7 + i * 7, 16 - i * 0.6, 1.6, 'rgba(255,250,214,.55)', null);
}
function pier(c) {
  if (P.pic(c, 'fi_pier', 120, 410, 1)) return;
  for (const [x, h] of [[26, 96], [104, 104], [178, 92]]) { K.oval(c, x, 384 + h, 24, 6, 'rgba(255,255,255,.35)', null); K.box(c, x - 9, 380, 18, h + 4, 4, '#8a5a34', INK, 2.6); K.line(c, [[x - 4, 392], [x - 4, 376 + h]], '#ab7848', 2.4); K.box(c, x - 10, 366 + h, 20, 9, 3, '#4f7a4a', INK, 2); }
  K.line(c, [[26, 416], [104, 446]], INK, 7); K.line(c, [[26, 416], [104, 446]], '#a06c3e', 3.6); K.line(c, [[178, 414], [104, 446]], INK, 7); K.line(c, [[178, 414], [104, 446]], '#a06c3e', 3.6);
  K.poly(c, [[-8, 356], [186, 356], [208, 384], [-8, 384]], '#d9a468', INK, 2.8); for (let i = 0; i < 6; i++) K.line(c, [[8 + i * 33, 357], [8 + i * 36, 383]], '#a8743e', 2.2); K.line(c, [[0, 360], [186, 360]], '#f0c48c', 2);
  K.box(c, -8, 383, 217, 17, 3, '#b67c44', INK, 2.8); K.line(c, [[0, 388], [203, 388]], '#d9a468', 2); for (let i = 0; i < 6; i++) K.oval(c, 16 + i * 36, 393, 1.9, 1.9, '#6a4422', null);
  // a post with a rope at the end of the pier, and the bucket
  K.limb(c, [[196, 382], [196, 336]], 13, '#a06c3e'); K.oval(c, 196, 331, 8, 4, '#d9a468', INK, 2.2); for (const y of [350, 356]) K.line(c, [[189, y], [203, y + 2]], '#f3e2b8', 4);
  K.poly(c, [[22, 344], [58, 344], [53, 374], [27, 374]], '#5f9fd4', INK, 2.6); K.line(c, [[28, 350], [31, 370]], '#b4dcf4', 3); K.oval(c, 40, 344, 18, 5, '#3a7ab0', INK, 2.4); K.arc(c, 40, 344, 19, 0.35, Math.PI - 0.35, '#e8eef4', 2.6);
}
function ledger(c) {      // the board with the five casts
  K.box(c, 13, 501, 534, 52, 12, 'rgba(8,40,66,.35)', null); K.plank(c, 12, 496, 536, 52, { r: 12, nails: false }); for (let i = 0; i < 5; i++) K.box(c, 98 + i * 87, 501, 80, 42, 9, '#fff3d2', INK, 2.2); K.at(c, 54, 522, { r: -0.5 }, () => K.item(c, 'fish', 0, 0, 58, { col: '#f08a3c' }));
}
function gull(c, x, y, s, t) { const f = Math.sin(t * 5) * 7; K.at(c, x, y, { s }, () => { K.limb(c, [[-3, 0], [-13, -7 - f], [-26, -1 - f * 1.6]], 4.4, '#ffffff', INK, 1.8); K.limb(c, [[3, 0], [13, -7 - f], [26, -1 - f * 1.6]], 4.4, '#ffffff', INK, 1.8); K.oval(c, 0, 1.5, 9, 5, '#ffffff', INK, 1.8); K.oval(c, 8, -1.4, 4.4, 4, '#ffffff', INK, 1.8); K.poly(c, [[12, -2], [18, 0], [12, 1.4]], '#f2a23a', INK, 1.4); K.oval(c, 9, -2, 1, 1, INK, null); }); }
/** The shadow of a fish that swims under the water. */
function under(c, x, y, s, flip, w, a) { K.at(c, x, y, { s, flip, sy: 0.55, a }, () => { c.fillStyle = '#0d5578'; c.beginPath(); c.ellipse(0, 0, 26, 11, 0, 0, K.TAU); c.moveTo(-20, 0); c.lineTo(-42, -13 + w); c.quadraticCurveTo(-35, w * 0.6, -42, 13 + w); c.closePath(); c.fill(); }); }

function strike(c, g, t) {      // the bar: 360 units for the whole way of the marker, from x = 100
  const y = 455, z = 100 + g.zone[0], w = g.zone[1] - g.zone[0], m = 100 + g.marker; K.card(c, 70, 394, 420, 94, { r: 16, lw: 3.4 }); K.label(c, 'Click now when the line is in the green!', 280, 412, 18, K.TEXT, { max: 396 });
  K.box(c, 94, y - 14, 372, 28, 14, '#5b4a3e', INK, 2.8); K.box(c, 98, y - 10, 364, 20, 10, '#e9d3a6', null); K.box(c, z, y - 12.6, w, 25.2, 9, '#35b04e', '#12622a', 2.4); K.box(c, z + 5, y - 9, w - 10, 6, 3, 'rgba(255,255,255,.45)', null); const n = Math.max(1, Math.floor(w / 26)); for (let i = 0; i < n; i++) { const x = z + w * (i + 0.5) / n; K.line(c, [[x - 5, y + 1], [x - 1.5, y + 5], [x + 5.5, y - 4]], 'rgba(255,255,255,.95)', 2.8); }
  K.line(c, [[m, y - 17], [m, y + 21]], '#ffffff', 9); K.line(c, [[m, y - 17], [m, y + 21]], '#b3261a', 4.4); K.poly(c, [[m, y + 13], [m - 9, y + 28], [m + 9, y + 28]], '#e5482f', INK, 2.2); K.poly(c, [[m, y - 12], [m - 8, y - 25], [m + 8, y - 25]], '#e5482f', INK, 2.2);
}
function catchCard(c, g, t, img, k) {      // all but the catch itself is one kept picture, made when this card opens
  const it = g.item, junk = it.junk, a = g.art; if (a.cardOf !== a.n) { a.cardOf = a.n; a.card = K.layer(312, 336, (d) => K.at(d, 156, 162, null, () => catchPaper(d, g.msg, it, g.rare(it))), 1.05); }
  K.at(c, 340, 214, { s: Math.max(0.01, K.pop(k)) }, () => { a.card.draw(c, -156, -162); catchPic(c, it, 0, -38 + Math.sin(t * 3) * 3, 136, img, { r: Math.sin(t * 2.2) * 0.05 }); if (!junk) for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; K.star(c, [-62, 58, 40][i], [-70, -52, 8][i], 9 * Math.sin(q * Math.PI), '#ffffff', null, 1, 4, 0.3); } });
}
function catchPaper(c, msg, it, text) {
  const junk = it.junk, col = junk ? '#7f8c98' : RARE[it.r || 0], n = junk ? 0 : (it.r || 0) + 1;
  K.card(c, -148, -146, 296, 306, { tone: ['#fffbea', col], r: 20, lw: 5, lift: 6 }); K.oval(c, 0, -34, 82, 76, junk ? '#dfe3e2' : '#b9e6f2', null);
  K.inside(c, () => c.ellipse(0, -34, 82, 76, 0, 0, K.TAU), () => { if (!junk) for (let i = 0; i < 12; i++) { const q = i * K.TAU / 12; K.poly(c, [[0, -34], [Math.cos(q) * 110, -34 + Math.sin(q) * 110], [Math.cos(q + 0.26) * 110, -34 + Math.sin(q + 0.26) * 110]], 'rgba(255,255,255,.55)', null); } c.fillStyle = junk ? '#b9c6c6' : '#7fcbe2'; c.fillRect(-90, 12, 180, 40); K.line(c, [[-90, 12], [90, 12]], '#ffffff', 2.4); }); K.oval(c, 0, -34, 82, 76, null, col, 3);
  K.ribbon(c, msg, 0, -140, { px: 20, col: junk ? '#6f7d8a' : '#2f9e48' }); K.label(c, it.en, 0, 70, 33, '#1f4f94', { max: 272 }); K.label(c, it.vi, 0, 102, 20, '#7a3e00', { max: 272, weight: 700 });
  c.font = '800 16px sans-serif'; const w = c.measureText(text).width, x = -(w + n * 20) / 2; for (let i = 0; i < n; i++) K.star(c, x + 9 + i * 20, 132, 8.4, C.yellow, INK, 1.8); K.label(c, text, x + n * 20 + 3, 133, 16, K.darker(col, 0.35), { align: 'left' });
}
function endPaper(c, g, picture) {
  const fish = g.caught.filter((x) => !x.junk).length, names = g.caught.map((x) => x.en).join(', ') || 'No catches today'; K.card(c, -178, -122, 356, 234, { r: 22, lw: 4.5, tone: 'sun' }); K.ribbon(c, 'Nice fishing!', 0, -118, { px: 26, col: '#2f7fc0' }); K.label(c, `${fish} fish · ${g.score} points`, 0, -66, 24, '#b8361c');
  const n = g.caught.length; g.caught.forEach((it, i) => { const x = (i - (n - 1) / 2) * 66; K.oval(c, x, -10, 31, 31, it.junk ? '#e2e2da' : '#c4ebf5', it.junk ? '#7f8c98' : RARE[it.r || 0], 2.6); catchPic(c, it, x, -10, 54, it.junk ? null : picture(it)); }); if (!n) K.item(c, 'fish', 0, -10, 70, { col: '#b9c6cc' }); K.para(c, names, -160, 32, 320, 68, { max: 20, min: 14, col: '#1f4f94' });
}
/** The big word when a fish pulls: a kept picture. */
const BITE = K.layer(176, 176, (d) => K.at(d, 88, 88, null, () => { K.star(d, 0, 0, 82, '#ffd84a', INK, 3.4, 14, 0.76); K.star(d, 0, 0, 67, '#fff6cf', null, 1, 14, 0.8); K.label(d, 'BITE!', 0, 1, 40, '#d0301c'); }));
export function drawPier(c, g, t = 0, picture) {
  P.want('b_fish');
  const a = artOf(g, () => ({ back: K.layer(560, 560, harbour), pier: K.layer(240, 170, (d) => K.at(d, 0, -325, null, () => pier(d))), ledger: K.layer(560, 70, (d) => K.at(d, 0, -490, null, () => ledger(d))), n: 0, log: [], phase: 'ready', wet: false })), dt = passed(a, t);
  if (g.n > a.n) { a.n = g.n; a.log.push(g.ok ? g.item : null); } const turned = g.phase !== a.phase; a.phase = g.phase;
  if (turned && g.phase === 'wait') a.wet = false; if (turned && g.phase === 'bite') a.fx.splash(BOB[0], BOB[1] + 8, 9, '#e2f7ff', 0.8);
  if (turned && g.phase === 'result') { a.fx.splash(BOB[0], BOB[1] + 8, 16, '#e2f7ff', 1.2); if (g.ok && g.item && !g.item.junk) a.late = 0.36; } if (a.late > 0) { a.late -= dt; if (a.late <= 0) for (const x of [206, 474]) a.fx.confetti(x, 150, 10 + 5 * (g.item ? g.item.r || 0 : 0), 1); }
  c.imageSmoothingQuality = 'low'; a.back.draw(c); for (let i = 0; i < 3; i++) K.cloud(c, 620 - (t * (5 + i * 1.6) + i * 260 + 90) % 720, 34 + i * 27, 0.95 - i * 0.2);
  const s1 = 640 - (t * 9 + 60) % 760, s2 = (t * 6 + 250) % 700 - 60; K.stamp(c, 'boat', s1, SEA - 6 + Math.sin(t * 1.3), 46, { r: Math.sin(t * 1.1) * 0.05, flip: true }); K.stamp(c, 'boat', s2, SEA + 1 + Math.sin(t * 1.5 + 1), 30, { r: Math.sin(t * 1.4) * 0.05, look: { col: '#3f8ad0' } });
  gull(c, (t * 26 + 130) % 700 - 60, 98 + Math.sin(t * 0.9) * 9, 0.85, t); gull(c, (t * 19 + 470) % 700 - 60, 62 + Math.sin(t * 0.7 + 2) * 8, 0.6, t + 0.8);
  // the living water: rows of waves that grow towards us, and the fish under them
  for (let i = 0; i < 6; i++) { const q = t * (0.13 + i * 0.022) + i * 1.9, y = 232 + (i * 53) % 236, x = 366 + Math.sin(q) * (120 + i * 12); under(c, x, y + Math.sin(q * 2.3) * 12, 0.7 + (y - 230) / 330, Math.cos(q) < 0, Math.sin(t * 6 + i) * 4, 0.26); }
  if (g.phase === 'bite') under(c, BOB[0] - 14 + Math.sin(t * 13) * 5, BOB[1] + 30, 1.25, false, Math.sin(t * 20) * 6, 0.5);
  for (let r = 0; r < 6; r++) { const y = SEA + 16 + r * r * 7 + r * 16, n = 7 + r * 2.4, len = 80 + r * 19; c.beginPath(); for (let x = -len + ((t * (7 + r * 3) + r * 61) % len); x < 570; x += len) { c.moveTo(x, y); c.quadraticCurveTo(x + n, y - n * 0.42 + Math.sin(t * 1.7 + x * 0.02 + r), x + n * 2, y); c.quadraticCurveTo(x + n * 3, y + n * 0.3, x + n * 4, y); } c.strokeStyle = `rgba(255,255,255,${0.5 - r * 0.035})`; c.lineWidth = 1.5 + r * 0.24; c.lineCap = 'round'; c.stroke(); }
  a.pier.draw(c, 0, 325);
  // the rod: back and forward while casting, bent while something pulls
  const glad = g.phase === 'result' && g.ok, lost = g.phase === 'result' && !g.ok, cast = g.phase === 'wait' ? g.t : 9, swing = cast < 0.22 ? -1.1 * K.ease(cast / 0.22) : cast < 0.36 ? -1.1 + 1.45 * K.ease((cast - 0.22) / 0.14) : cast < 0.7 ? 0.35 * (1 - (cast - 0.36) / 0.34) : 0;
  const pull = g.phase === 'bite' ? 1 : 0, ang = -0.86 + swing + pull * 0.1 + Math.sin(t * 1.6) * 0.012 - (glad ? 0.25 : 0), tip = [HAND[0] + Math.cos(ang) * 176, HAND[1] + Math.sin(ang) * 176 + pull * (12 + Math.sin(t * 22) * 4)], mid = [HAND[0] + Math.cos(ang - pull * 0.16) * 100, HAND[1] + Math.sin(ang - pull * 0.16) * 100], butt = [HAND[0] - Math.cos(ang) * 24, HAND[1] - Math.sin(ang) * 24];
  // the line and the float: hanging, flying, waiting, pulled under
  let bob = [tip[0] + Math.sin(t * 1.7) * 5, tip[1] + 62], wet = false; const out = g.phase === 'wait' || g.phase === 'bite';
  if (out) { if (cast < 0.26) bob = [tip[0] - 6, tip[1] + 36]; else if (cast < 0.62) { const k = (cast - 0.26) / 0.36; bob = [tip[0] + (BOB[0] - tip[0]) * k, tip[1] + 30 + (BOB[1] - tip[1] - 30) * k * k - Math.sin(k * Math.PI) * 40]; } else { wet = true; bob = [BOB[0] + (pull ? Math.sin(t * 17) * 4 : 0), BOB[1] + (pull ? 9 + Math.sin(t * 24) * 5 : Math.sin(t * 2.4) * 2.6)]; if (!a.wet) { a.wet = true; a.fx.splash(BOB[0], BOB[1] + 6, 8, '#e2f7ff', 0.7); } } }
  if (g.phase !== 'end') { const sag = pull ? 0 : wet ? 34 : 6; K.bend(c, tip, [(tip[0] + bob[0]) / 2, (tip[1] + bob[1]) / 2 + sag], [bob[0], bob[1] - 13], 'rgba(255,255,255,.95)', 1.8); }
  if (wet) for (let i = 0; i < 3; i++) { const k = (t * (pull ? 1.5 : 0.5) + i / 3) % 1; K.oval(c, BOB[0], BOB[1] + 8, 9 + k * 30, 3 + k * 10, null, `rgba(255,255,255,${0.8 * (1 - k)})`, 2.2); }
  if (g.phase !== 'end') { const float = () => { K.line(c, [[bob[0], bob[1] - 16], [bob[0], bob[1] - 6]], INK, 2.6); K.oval(c, bob[0], bob[1], 9, 10.5, '#fffdf4', INK, 2.4); K.shape(c, () => { c.moveTo(bob[0] - 9, bob[1] - 1); c.bezierCurveTo(bob[0] - 9, bob[1] - 14, bob[0] + 9, bob[1] - 14, bob[0] + 9, bob[1] - 1); }, C.red, INK, 2.2); }; if (wet) K.inside(c, () => c.rect(bob[0] - 30, 0, 60, BOB[1] + 7), float); else float(); }
  const caught = a.log.filter((x) => x && !x.junk).length; for (let i = 0; i < Math.min(3, caught); i++) K.poly(c, [[34 + i * 7, 344], [27 + i * 7, 330], [34 + i * 7, 334], [41 + i * 7, 329]], ['#f08a3c', '#4a9ad4', '#e8485a'][i], INK, 1.8);
  K.person(c, KID, 80, 374, 146, { t, mood: glad ? (g.item && g.item.junk ? 'oh' : 'glad') : lost ? 'sorry' : g.phase === 'bite' ? 'oh' : g.phase === 'end' ? 'glad' : 'happy', arm: g.phase === 'end' ? 'up' : 'point', hop: glad ? Math.abs(Math.sin(g.t * 8)) * 0.16 * Math.max(0, 1 - g.t) : 0 });
  if (g.phase !== 'end') { K.bend(c, butt, mid, tip, '#7a4824', 6); K.bend(c, butt, mid, tip, '#d99a56', 3.6); K.bend(c, [butt[0] - 0.8, butt[1] - 0.8], [mid[0] - 0.8, mid[1] - 0.8], [tip[0] - 0.4, tip[1] - 0.4], 'rgba(255,238,200,.7)', 1.2); K.limb(c, [butt, [HAND[0] + Math.cos(ang) * 22, HAND[1] + Math.sin(ang) * 22]], 6, '#7a4a28', INK, 2.2); K.oval(c, HAND[0] + Math.cos(ang) * 30 + 5, HAND[1] + Math.sin(ang) * 30 + 7, 7, 7, '#c9d2de', INK, 2.2); K.oval(c, HAND[0] - 2, HAND[1] + 1, 7.5, 7, KID.skin, INK, 2.2); }
  K.animal(c, 'cat', 160, 376, 50, { t, mood: lost ? 'sad' : 'happy', hop: glad && !g.item.junk ? Math.abs(Math.sin(g.t * 9)) * 0.5 : 0 });
  // the five casts
  a.ledger.draw(c, 0, 490); for (let i = 0; i < 5; i++) { const x = 138 + i * 87, it = a.log[i]; if (it) catchPic(c, it, x, 522, 40, it.junk ? null : picture(it)); else if (it === null) K.cross(c, x, 522, 11); else { K.arc(c, x - 3, 525, 6, 0, Math.PI, i === a.n ? '#b0601e' : '#c9ae80', 3); K.line(c, [[x + 3, 525], [x + 3, 511]], i === a.n ? '#b0601e' : '#c9ae80', 3); } if (i === a.n && g.phase !== 'end') K.box(c, x - 40, 501, 80, 42, 9, null, '#f08a2c', 3.4); }
  if (g.phase === 'ready' || g.phase === 'wait') { const say = g.phase === 'wait' ? 'Wait for a bite…' : g.n === 0 ? 'Click to cast your line!' : 'Click to cast again!'; K.card(c, 236, 14, 300, 50, { tone: g.phase === 'wait' ? 'sky' : 'sun', r: 16 }); K.label(c, say, 386, 40, 22, K.TEXT, { max: 280 }); if (g.phase === 'ready') K.hand(c, BOB[0], BOB[1] - 30 + Math.sin(t * 5) * 5, 1.1); }
  if (g.phase === 'bite') { K.at(c, 406, 182, { s: 1 + Math.sin(t * 11) * 0.03, r: -0.05 }, () => BITE.draw(c, -88, -88)); strike(c, g, t); }
  a.fx.draw(c);
  if (g.phase === 'result') {
    if (g.ok && g.item) { const img = g.item.junk ? null : picture(g.item), k = K.clamp(g.t / 0.32); if (k < 1) catchPic(c, g.item, BOB[0] + (340 - BOB[0]) * k, BOB[1] + (176 - BOB[1]) * k - Math.sin(k * Math.PI) * 70, 136, img, { s: 0.4 + 0.6 * k, r: (1 - k) * 2.4 }); else catchCard(c, g, t, img, K.clamp((g.t - 0.32) / 0.28)); }
    else K.at(c, 356, 196, { s: Math.max(0.01, K.pop(K.clamp(g.t / 0.28))) }, () => { K.card(c, -160, -76, 320, 162, { tone: 'sky', r: 20, lw: 4 }); for (let i = 0; i < 3; i++) K.oval(c, 0, 48, 24 + i * 19, 6 + i * 4, null, 'rgba(47,126,176,.55)', 2.4); K.at(c, 0, 46, { r: Math.sin(t * 7) * 0.16 }, () => { if (P.pic(c, 'fi_tail', 0, 0)) return; K.shape(c, () => { c.moveTo(-9, 0); c.quadraticCurveTo(-6, -22, -4, -30); c.quadraticCurveTo(-22, -36, -28, -56); c.quadraticCurveTo(-8, -56, 0, -42); c.quadraticCurveTo(8, -56, 28, -56); c.quadraticCurveTo(22, -36, 4, -30); c.quadraticCurveTo(6, -22, 9, 0); }, '#4a9ad4'); K.line(c, [[-16, -48], [-6, -40]], '#a8d8f2', 2.4); }); for (const [x, y] of [[-46, 22], [48, 16], [-34, 2], [36, -4]]) K.item(c, 'drop', x, y, 18); K.label(c, g.msg, 0, -46, 21, K.TEXT, { max: 294 }); });
  }
  if (g.phase === 'end') { if (!a.last) a.last = K.layer(380, 270, (d) => K.at(d, 190, 146, null, () => endPaper(d, g, picture))); K.at(c, 364, 226, { s: Math.max(0.01, K.pop(K.clamp(g.endT / 0.35))) }, () => a.last.draw(c, -190, -146)); }
  calm(c);
}
