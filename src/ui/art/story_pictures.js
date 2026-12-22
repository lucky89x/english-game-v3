// (22/12) The eight pictures of Dream Weaver, one for each story of core/landgames.js DREAMS6 and DREAMS8. A picture is 230 x 270 and grows with the
// story: stage 0 shows the first sentence only, stage 1 the first two, up to stage 4. It never shows anything that has not been told yet.
//   PICTURES[title] = { back(c, stage): the still part, painted once, live(c, stage, t): what moves, for every frame }
import * as K from './kit.js';

const { C, INK } = K, PW = 230, PH = 270;
const ELLA = { ...K.LOOKS.lily, cut: 'plaits', top: '#8a6ad0', kind: 'dress', legs: '#efe6ff', tie: '#ff8ab0' }, NICO = K.LOOKS.painter;
const BOY = { ...K.LOOKS.nam, hair: K.HAIR.chestnut, cut: 'fringe', top: '#7ab4e8', kind: 'stripes', legs: '#5a86c0' }, MUM = K.LOOKS.mum;
const MIA = K.LOOKS.mia, BRO = { ...K.LOOKS.nam, hair: K.HAIR.chestnut, top: '#4f9a6a', kind: 'tee', skin: K.SKIN[2] }, MAYOR = { ...K.LOOKS.grandpa, top: '#a83a4a', kind: 'coat', legs: '#3f3f56', hat: 'captain' };
const KEEPER = { ...K.LOOKS.grandpa, top: '#3f5fa8', kind: 'robe', beard: 'full', hat: 'beanie', hatCol: '#3f5fa8' };

// ---------------------------------------------------------------- pieces shared by the pictures
const nightSky = (c, n = 40) => { K.sky(c, PW, PH, '#232a5e', '#4b4594', '#9a74bc'); for (let i = 0; i < n; i++) K.oval(c, K.chance(i + 3) * PW, K.chance(i + 80) * 180, 0.8 + (i % 3) * 0.4, 0.8 + (i % 3) * 0.4, 'rgba(255,250,220,.75)', null); };
const smile = (c, r, mood, lw = 2) => { for (const k of [-1, 1]) { if (mood === 'sleep') K.arc(c, k * r * 0.34, 0, r * 0.13, 0.2, 2.9, INK, lw); else K.oval(c, k * r * 0.34, -r * 0.02, r * 0.1, r * 0.14, INK, null); K.oval(c, k * r * 0.56, r * 0.22, r * 0.13, r * 0.08, 'rgba(240,110,90,.5)', null); }
  if (mood === 'oh' || mood === 'talk') K.oval(c, 0, r * 0.32, r * 0.11, r * 0.13, '#8a2a20', null); else if (mood === 'sad') K.arc(c, 0, r * 0.46, r * 0.17, Math.PI + 0.4, -0.4, INK, lw); else K.arc(c, 0, r * 0.16, r * 0.2, 0.3, 2.84, INK, lw); };
function starFace(c, x, y, r, mood = 'happy', t = 0) { K.oval(c, x, y, r * 1.8, r * 1.8, `rgba(255,236,150,${0.2 + 0.05 * Math.sin(t * 2)})`, null); K.at(c, x, y, { r: Math.sin(t * 1.4 + x) * 0.08 }, () => { K.star(c, 0, 0, r, '#ffdf5a', INK, 2.2, 5, 0.56); smile(c, r * 0.86, mood, 1.7); }); }
function moonFace(c, x, y, r, mood, glow = 1) { K.oval(c, x, y, r * 1.6, r * 1.6, `rgba(255,244,190,${0.14 * glow})`, null); K.oval(c, x, y, r * 1.28, r * 1.28, `rgba(255,244,190,${0.2 * glow})`, null); K.oval(c, x, y, r, r, '#fdeeb8', INK, 2.4); for (const [a, b, q] of [[-0.62, -0.34, 0.14], [0.5, -0.55, 0.11], [0.2, 0.72, 0.13]]) K.oval(c, x + a * r, y + b * r, q * r, q * r, '#efd88e', null); K.at(c, x, y, {}, () => smile(c, r, mood, 2.4)); }
function cloudFace(c, x, y, s, mood) { K.at(c, x, y, { s }, () => { K.puffs(c, [[-22, 4, 12], [-6, -6, 16], [14, -3, 14], [28, 6, 10], [2, 8, 13]], '#ffffff', INK, 2.2); K.at(c, 2, 0, {}, () => smile(c, 15, mood, 1.8)); }); }
function note(c, x, y, s, col) { K.at(c, x, y, { s, r: -0.1 }, () => { K.oval(c, -3, 6, 4.6, 3.6, col, null, 0, -0.3); K.line(c, [[1, 5], [1, -9], [8, -6]], col, 2.4); }); }
function notes(c, x, y, t, n = 3, col = '#ffe08a', dx = -46) { for (let i = 0; i < n; i++) { const k = (t * 0.3 + i / n) % 1; c.globalAlpha = Math.sin(k * Math.PI); note(c, x + dx * k + Math.sin(k * 7 + i) * 5, y - k * 44, 1.1, col); } c.globalAlpha = 1; }
function think(c, x, y, w, h, tx, ty, fill = '#fffdf4') { for (const [k, r] of [[0.25, 3], [0.6, 5]]) K.oval(c, tx + (x + w / 2 - tx) * k * 0.8, ty + (y + h - ty) * k, r, r * 0.9, fill, INK, 1.8); K.puffs(c, [[x + w * 0.2, y + h * 0.5, h * 0.36], [x + w * 0.42, y + h * 0.36, h * 0.36], [x + w * 0.66, y + h * 0.38, h * 0.36], [x + w * 0.82, y + h * 0.56, h * 0.33], [x + w * 0.5, y + h * 0.64, h * 0.36]], fill, INK, 2.2); }
/** A window: 'night', 'dusk' or 'day' behind it. */
function pane(c, x, y, w, h, when, moon = true) { K.box(c, x, y, w, h, 5, { night: '#2a3270', dusk: '#e08a68', day: '#a8ddf4' }[when], INK, 2.4); if (when === 'night') { for (let i = 0; i < 7; i++) K.oval(c, x + 5 + K.chance(i + x) * (w - 10), y + 5 + K.chance(i + 40) * (h - 10), 1.2, 1.2, '#fff6cf', null); if (moon) K.stamp(c, 'moon', x + w * 0.68, y + h * 0.32, 22); } if (when === 'day') { K.oval(c, x + w * 0.7, y + h * 0.3, 9, 9, '#ffe07a', null); K.oval(c, x + w * 0.35, y + h * 0.66, 11, 5, '#ffffff', null); }
  K.line(c, [[x + w / 2, y], [x + w / 2, y + h]], INK, 2); K.line(c, [[x, y + h / 2], [x + w, y + h / 2]], INK, 2); K.box(c, x - 5, y + h - 1, w + 10, 6, 2, '#e0b478', INK, 2); }
function bed(c, x, y, w, col = '#7a9ae0') { K.shadow(c, x + w / 2, y + 40, w * 0.52, 7); K.box(c, x - 4, y - 32, 13, 70, 5, C.wood); K.box(c, x + w - 9, y - 12, 13, 50, 5, C.wood); K.box(c, x + 4, y, w - 10, 28, 6, '#fff3e0'); K.box(c, x + 9, y - 12, 44, 18, 8, '#ffffff'); K.box(c, x + 4, y + 12, w - 10, 18, 5, col); }
const quilt = (c, x, y, w, h, col) => { K.shape(c, () => { c.moveTo(x, y + h); c.lineTo(x, y + 9); c.bezierCurveTo(x + w * 0.2, y - 8, x + w * 0.7, y - 5, x + w, y + 8); c.lineTo(x + w, y + h); }, col); for (let i = 1; i < 5; i++) K.star(c, x + w * i / 5, y + h * (i % 2 ? 0.42 : 0.68), 4.6, 'rgba(255,255,255,.75)', null); };
function wave3(c, x, y, w, h) { K.inside(c, () => c.rect(x, y, w, h), () => { K.sky(c, 10, 10, '#a8ddf4', '#a8ddf4', '#a8ddf4'); c.fillStyle = '#bfe8f6'; c.fillRect(x, y, w, h); K.oval(c, x + w * 0.8, y + h * 0.22, h * 0.12, h * 0.12, '#ffe07a', null); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y + h); for (let q = 0; q <= w; q += 4) c.lineTo(x + q, y + h * (0.42 + k * 0.2) + Math.sin(q * 0.2 + k * 1.8) * h * 0.05); c.lineTo(x + w, y + h); c.closePath(); c.fillStyle = ['#6cc0e0', '#4aa4d0', '#3a86bc'][k]; c.fill(); } }); }
function dolphin(c, x, y, s, r) { K.at(c, x, y, { s, r }, () => { K.shape(c, () => { c.moveTo(-26, 6); c.bezierCurveTo(-14, -16, 12, -18, 24, -2); c.lineTo(33, 3); c.lineTo(23, 6); c.bezierCurveTo(10, 8, -10, 2, -26, 6); }, '#5a9ad0', INK, 2); K.poly(c, [[-24, 6], [-38, -2], [-34, 8], [-38, 16]], '#5a9ad0', INK, 2); K.poly(c, [[-4, -12], [-8, -22], [6, -13]], '#4484bc', INK, 2); K.oval(c, 16, -3, 1.8, 2, INK, null); }); }
function shell(c, x, y, s, col = '#ffb0a0') { K.at(c, x, y, { s }, () => { K.shape(c, () => { c.moveTo(-3, 7); c.lineTo(-10, -2); c.bezierCurveTo(-9, -11, 9, -11, 10, -2); c.lineTo(3, 7); }, col, INK, 1.8); for (const k of [-5, 0, 5]) K.line(c, [[k * 0.3, 5], [k, -7]], INK, 1.2); }); }
const floor = (c, y, col) => { c.fillStyle = col; c.fillRect(0, y, PW, PH - y); K.line(c, [[0, y], [PW, y]], K.darker(col, 0.35), 3); for (let i = 1; i < 4; i++) K.line(c, [[0, y + i * i * 7 + 6], [PW, y + i * i * 7 + 6]], K.darker(col, 0.14), 1.6); };
const lamp = (c, x, y, s, t, i = 0) => K.stamp(c, 'lantern', x, y, 60, { s: s / 60, r: Math.sin(t * 1.3 + i) * 0.07 });

// ---------------------------------------------------------------- grade 6-7
const HILL = [[36, 254, 0], [82, 258, 1], [132, 256, 2], [184, 256, 3], [58, 232, 4], [108, 234, 5], [158, 232, 6], [82, 210, 1], [134, 210, 0], [108, 188, 3]], SILK = ['#ffd2e0', '#ffffff', '#cfe0ff', '#ffe8b0', '#e2d0ff', '#c8f0e0', '#ffc8b0'];
const lostStar = {
  back(c, n) {
    nightSky(c); K.hills(c, PW, 206, 40, '#5a5aa4', { seed: 2, n: 3, deep: 70 }); K.stamp(c, 'castle', 46, 156, 62); K.hills(c, PW, 226, 22, '#4f7c86', { seed: 5, n: 2, deep: 60 });
    for (let i = 0; i < 9; i++) K.grass(c, 10 + i * 27, 236 + (i % 3) * 13, 1, '#3a6470');
    if (n >= 1) for (let i = 0; i < 24; i++) K.flower(c, 6 + K.chance(i) * 218, 222 + (i / 24) * 46, 0.75 + i * 0.012, ['#ffffff', '#ffc0dc', '#ffe6a0'][i % 3]);
    if (n >= 3) for (const [x, y, k] of HILL) { K.box(c, x - 29, y - 14, 58, 28, 13, SILK[k]); K.bend(c, [x - 18, y - 6], [x, y - 2], [x + 18, y - 6], 'rgba(80,60,120,.28)', 2); }
  },
  live(c, n, t) {
    if (n === 0) { const k = (t * 0.22) % 1, x = 178 - k * 66, y = 54 + k * 74; for (let i = 5; i > 0; i--) K.oval(c, x + i * 11, y - i * 12, 7 - i, 7 - i, `rgba(255,232,140,${0.65 - i * 0.1})`, null); starFace(c, x, y, 19, 'oh', t); }
    if (n === 1) { starFace(c, 122, 228, 24, 'oh', t); K.flower(c, 98, 262, 1.1, '#ffc0dc', t); K.flower(c, 146, 264, 1.1, '#ffffff', t); }
    if (n === 2) { K.animal(c, 'rabbit', 76, 262, 92, { t }); starFace(c, 144, 222, 24, 'happy', t); K.shape(c, () => { c.moveTo(121, 216); c.lineTo(145, 236); c.lineTo(168, 216); c.bezierCurveTo(182, 226, 184, 250, 186, 264); c.quadraticCurveTo(144, 272, 102, 264); c.bezierCurveTo(104, 246, 108, 224, 121, 216); }, '#e86a7a'); K.bend(c, [121, 217], [140, 244], [136, 266], '#b8465a', 2.4); for (const [q, w] of [[112, 250], [124, 240], [120, 258], [156, 246], [170, 238], [168, 256], [146, 257]]) K.oval(c, q, w, 2.7, 2.7, '#ffe0d8', null); }
    if (n === 3) { K.animal(c, 'rabbit', 92, 178, 66, { t }); starFace(c, 130, 158, 18, 'happy', t); }
    if (n === 4) { K.animal(c, 'rabbit', 106, 178, 66, { t, hop: Math.max(0, Math.sin(t * 4)) * 0.1 }); K.oval(c, 160, 62, 50 + Math.sin(t * 2) * 3, 50 + Math.sin(t * 2) * 3, 'rgba(255,240,160,.16)', null); for (let i = 0; i < 8; i++) { const a = i * K.TAU / 8 + t * 0.2; K.line(c, [[160 + Math.cos(a) * 36, 62 + Math.sin(a) * 36], [160 + Math.cos(a) * 45, 62 + Math.sin(a) * 45]], '#ffe88a', 3.4); } starFace(c, 160, 62, 27, 'happy', t); }
  },
};
const GRAN = '#b48ad0';
const sleepyDragon = {
  back(c, n) {
    const day = n >= 4; c.fillStyle = day ? '#f6d9b0' : '#4c4a8a'; c.fillRect(0, 0, PW, 210); for (let i = 0; i < 24; i++) K.star(c, 16 + (i % 6) * 40 + (Math.floor(i / 6) % 2) * 20, 18 + Math.floor(i / 6) * 48, 4, day ? '#fbe8cc' : '#5c5a9e', null);
    floor(c, 210, day ? '#c98f58' : '#7a5a7a'); pane(c, 144, 32, 62, 70, day ? 'day' : 'night'); for (const [x, k] of [[137, 1], [213, -1]]) K.shape(c, () => { c.moveTo(x, 24); c.lineTo(x + k * 18, 24); c.quadraticCurveTo(x + k * 12, 70, x - k * 6, 112); }, '#e07a6a', INK, 2);
    K.box(c, 26, 40, 48, 38, 4, '#e0b478'); K.box(c, 31, 45, 38, 28, 2, '#ffe8c8', null); K.stamp(c, 'toadstool', 50, 59, 26); K.oval(c, 118, 250, 100, 15, day ? '#e89a7a' : '#6a6ab8', null); bed(c, 18, 196, 122);
  },
  live(c, n, t) {
    if (n === 3) { K.at(c, 78, 200, {}, () => K.animal(c, 'dragon', 0, 0, 96, { t: t * 0.6, mood: 'sleep', shade: false })); quilt(c, 24, 176, 112, 50, '#7a9ae0'); think(c, 100, 26, 118, 76, 104, 128); for (const [x, y, s] of [[136, 62, 8], [160, 48, 11], [186, 66, 7]]) K.star(c, x, y + Math.sin(t * 2 + x) * 3, s, '#ffd85a', INK, 1.6); K.at(c, 186, 252, {}, () => K.animal(c, 'dragon', 0, 0, 92, { t, col: GRAN, flip: true })); specs(c, 186, 191, 0.92); return; }
    K.animal(c, 'dragon', 78, n === 4 ? 204 : 206, 98, { t, mood: n === 4 ? 'talk' : n === 2 ? 'happy' : 'sad', hop: n === 4 ? Math.max(0, Math.sin(t * 5)) * 0.08 : 0 });
    if (n === 1) for (const [x, y, s, f] of [[186, 206, 60, true], [150, 254, 72, true], [52, 262, 62, false]]) { const on = Math.sin(t * 3 + x) > 0; K.animal(c, 'sheep', x, y, s, { t, mood: on ? 'talk' : 'happy', flip: f, hop: on ? 0.05 : 0 }); if (on) for (const q of [-1, 0, 1]) { const hx = x + (f ? -1 : 1) * s * 0.52, d = f ? -1 : 1; K.line(c, [[hx + d * 4, y - s * 0.52 + q * 8], [hx + d * 13, y - s * 0.52 + q * 13]], '#ffe08a', 3); } }
    if (n === 2) { K.animal(c, 'dragon', 176, 254, 112, { t, mood: 'talk', col: GRAN, flip: true }); specs(c, 176, 180, 1.12); notes(c, 146, 160, t, 4, '#9ae4ff'); for (let i = 0; i < 2; i++) { const y = 92 + i * 13, d = Math.sin(t * 1.4 + i) * 6; c.beginPath(); c.moveTo(56 + d, y); for (let q = 0; q < 4; q++) c.quadraticCurveTo(62 + d + q * 14, y - 9, 70 + d + q * 14, y); c.strokeStyle = `rgba(140,220,255,${0.85 - i * 0.3})`; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); } }
    if (n === 4) { K.animal(c, 'dragon', 180, 256, 104, { t, col: GRAN, flip: true }); specs(c, 180, 187, 1.04); K.bubble(c, 80, 62, 56, 46, 94, 128, { r: 10 }); wave3(c, 86, 68, 44, 34); }
  },
};
/** The glasses and the shawl of the dragon's grandmother. */
function specs(c, x, y, s) { K.at(c, x, y, { s }, () => { for (const k of [-1, 1]) K.oval(c, k * 11, -4, 8.5, 8.5, 'rgba(255,255,255,.22)', '#5a3a6a', 2); K.line(c, [[-3, -4], [3, -4]], '#5a3a6a', 2); K.shape(c, () => { c.moveTo(-20, 21); c.quadraticCurveTo(0, 28, 20, 21); c.lineTo(6, 34); c.lineTo(0, 44); c.lineTo(-6, 34); }, '#ffc8d8', INK, 2); }); }
/** Ella's boat. o: silver, lamps, lit, rider (a look), t. (x, y) is the middle of the boat, about 110 wide at s = 1. */
function boat(c, x, y, s, o, t) { K.at(c, x, y, { s, r: o.up ? Math.sin(t * 1.2) * 0.04 : 0 }, () => {
  K.limb(c, [[0, 14], [0, -58]], 4, C.bark, INK, 2); if (o.silver) K.star(c, 0, -62, 9, '#ffdf5a', INK, 1.8); if (o.lamps) for (const k of [-1, 1]) K.bend(c, [0, -55], [k * 26, -44], [k * 49, -26], INK, 1.8); if (o.rider) K.person(c, o.rider, 17, 24, 58, { t, mood: 'glad', arm: 'wave', shade: false });
  K.shape(c, () => { c.moveTo(-56, -30); c.bezierCurveTo(-40, 14, 40, 14, 56, -30); c.bezierCurveTo(66, 48, -66, 48, -56, -30); }, o.silver ? '#dfe6f6' : '#a8794a'); K.bend(c, [-48, 2], [0, 42], [48, 2], o.silver ? '#ffffff' : '#c89a64', 4); if (o.lamps) for (const k of [-1, 1]) { K.line(c, [[k * 55, -30], [k * 63, -25]], INK, 2); K.item(c, 'lantern', k * 63, -9, 28, { lit: !!o.lit, t }); }
  if (o.silver) for (const k of [-24, 0, 24]) K.oval(c, k, 20 - Math.abs(k) * 0.14, 4.6, 4.6, '#a8b4d8', INK, 1.6); else { K.box(c, -26, 8, 17, 13, 2, '#c99a5e', INK, 1.8, 0); K.line(c, [[14, 24], [22, 15], [20, 26]], INK, 1.8); }
}); }
const garden = (c, tint) => { K.hills(c, PW, 214, 26, tint[0], { seed: 1, n: 3, deep: 70 }); c.fillStyle = tint[1]; c.fillRect(0, 214, PW, 60); K.stamp(c, 'house', 40, 180, 76, { look: { wall: '#ffe4c4', roof: '#c8604a' } }); K.fence(c, 84, 220, 142, 24); for (let i = 0; i < 7; i++) K.flower(c, 12 + i * 34, 264 - (i % 2) * 6, 0.8, [C.pink, '#ffffff', C.yellow][i % 3]); };
const moonBoat = {
  back(c, n) {
    if (n < 2) { K.sky(c, PW, PH, '#7a8ad0', '#f0b8b0', '#ffe2b0'); K.cloud(c, 176, 48, 0.9, '#ffe6e0', '#f0c0c0'); K.cloud(c, 60, 74, 0.6, '#ffe6e0', '#f0c0c0'); garden(c, ['#7aa87a', '#6fa860']); }
    if (n === 2) { nightSky(c); garden(c, ['#3f5f86', '#3f6a6a']); }
    if (n === 3) { nightSky(c, 60); K.cloud(c, 34, 150, 0.9, '#8a7ac4', '#6a5aa6'); K.cloud(c, 206, 178, 0.8, '#8a7ac4', '#6a5aa6'); K.hills(c, PW, 226, 20, '#3a5a80', { seed: 3, deep: 60 }); for (const [x, y, r] of [[62, 250, 34], [178, 242, 30]]) { K.oval(c, x, y, r, r * 0.3, '#8ab8ec', '#2a3f6a', 2); K.line(c, [[x - r * 0.4, y - 2], [x + r * 0.2, y - 2]], '#e4f2ff', 2); } for (const [x, y] of [[108, 226], [124, 230], [140, 225], [118, 246], [134, 248], [20, 222], [214, 222]]) { K.box(c, x - 6, y - 7, 12, 10, 1, '#6f6a9c', INK, 1.6); K.poly(c, [[x - 8, y - 7], [x, y - 14], [x + 8, y - 7]], '#a8506a', INK, 1.6); } }
    if (n === 4) { K.sky(c, PW, PH, '#8ac0ec', '#ffd6a8', '#fff0c0'); K.sun(c, 178, 150, 27); K.cloud(c, 60, 52, 0.9, '#fff2e6', '#f8d0c0'); garden(c, ['#8cc47a', '#7fc062']); }
  },
  live(c, n, t) {
    if (n === 0) { boat(c, 144, 226, 1.1, {}, t); K.person(c, ELLA, 38, 262, 84, { t, mood: 'oh', arm: 'point' }); }
    if (n === 1) { boat(c, 150, 224, 1.1, { silver: true, lamps: true }, t); K.person(c, ELLA, 38, 262, 84, { t, arm: 'give' }); brush(c, 66, 216, '#dfe6f6'); K.stamp(c, 'pot', 78, 254, 26); }
    if (n === 2) { const y = 120 + Math.sin(t * 1.3) * 5; for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i / 6) % 1; K.star(c, 76 + i * 20, y + 42 + k * 50, 5 * (1 - k), '#fff0a8', null, 0, 4, 0.3); } boat(c, 126, y, 1.1, { silver: true, lamps: true, lit: true, rider: ELLA, up: true }, t); }
    if (n === 3) boat(c, 116 + Math.sin(t * 0.5) * 8, 110 + Math.sin(t * 1.3) * 5, 1.35, { silver: true, lamps: true, lit: true, rider: ELLA, up: true }, t);
    if (n === 4) { boat(c, 150, 226, 1.1, { silver: true, lamps: true }, t); K.person(c, ELLA, 42, 262, 84, { t, mood: 'glad', arm: 'up', hop: Math.max(0, Math.sin(t * 5)) * 0.08 }); }
  },
};
function brush(c, x, y, tip) { K.at(c, x, y, { r: 0.7 }, () => { K.limb(c, [[0, 0], [0, -20]], 3, C.wood, INK, 1.8); K.shape(c, () => { c.moveTo(-4, -20); c.quadraticCurveTo(-4, -30, 0, -34); c.quadraticCurveTo(5, -30, 4, -20); }, tip, INK, 1.8); }); }
/** Mr Puff's shop on its cloud, drawn around (0, 0) = the middle of the cloud's top. */
function shop(c, n) {
  K.puffs(c, [[-84, 16, 24], [-52, 8, 27], [-14, 14, 32], [28, 10, 30], [64, 12, 27], [92, 20, 20], [-40, 30, 26], [6, 34, 28], [50, 32, 26]], '#ffffff', '#8aa8cc', 2.6); for (const [x, y, r] of [[-50, 30, 16], [4, 38, 17], [54, 32, 15]]) K.arc(c, x, y, r, 0.5, 2.4, '#cfe0f2', 3.4);
  K.box(c, -44, -104, 15, 30, 3, '#c8705a'); K.shape(c, () => { c.moveTo(-86, -62); c.lineTo(-22, -98); c.lineTo(42, -62); }, '#d8653e'); K.box(c, -76, -62, 108, 66, 3, '#ffeccb'); K.box(c, 2, -38, 24, 42, 4, '#a0683a'); K.oval(c, 21, -16, 2, 2, C.yellow, null); K.box(c, -68, -36, 60, 24, 3, n >= 1 ? '#8a5a3a' : '#a8d4ec'); if (n < 1) K.line(c, [[-38, -36], [-38, -12]], INK, 2); K.awning(c, -76, -62, 80, 18, { n: 5 }); K.box(c, -72, -13, 68, 7, 2, C.wood);
  if (n >= 1) for (let i = 0; i < (n >= 3 ? 1 : 3); i++) K.stamp(c, 'bread', -58 + i * 20, -20, 24); K.oval(c, -22, -78, 11, 11, '#fff6dc', INK, 2); K.stamp(c, 'bread', -22, -78, 15);
}
const PUFF = { ...K.LOOKS.baker }, SHOP_AT = [[112, 200, 0], [112, 200, 0], [112, 206, 0], [132, 188, -0.09], [130, 180, -0.02]];
const cloudBakery = {
  back(c, n) {
    if (n === 3) K.sky(c, PW, PH, '#6f8cc0', '#a8c0dc', '#d6dfe8'); else K.sky(c, PW, PH, '#6cbcec', '#bfe6f6', n === 4 ? '#ffe2c0' : '#eef8f4');
    if (n !== 3) { K.sun(c, 194, 40, 19); K.cloud(c, 48, n === 4 ? 26 : 40, 0.8); } else { K.cloud(c, 40, 46, 0.8, '#dfe6f0', '#b8c8dc'); K.cloud(c, 190, 60, 0.7, '#dfe6f0', '#b8c8dc'); K.hills(c, PW, 268, 14, '#8aa8b0', { deep: 20 }); }
    if (n === 4) { K.hills(c, PW, 266, 22, '#8cc878', { seed: 2, deep: 20 }); K.stamp(c, 'castle', 34, 246, 46); }
    const [x, y, r] = SHOP_AT[n]; K.at(c, x, y, { r, s: n === 3 ? 0.9 : 1 }, () => shop(c, n));
  },
  live(c, n, t) {
    const [x, y, r] = SHOP_AT[n], s = n === 3 ? 0.9 : 1; for (let i = 0; i < 3 && n < 3; i++) { const k = (t * 0.25 + i / 3) % 1; c.globalAlpha = 0.8 * (1 - k); K.oval(c, x - 36 + Math.sin(k * 6) * 5, y - 106 - k * 40, 5 + k * 8, 4 + k * 7, '#ffffff', null); } c.globalAlpha = 1;
    K.at(c, x, y, { r, s }, () => K.person(c, PUFF, 62, 24, 84, { t, mood: n === 3 ? 'oh' : n === 0 ? 'happy' : 'glad', arm: n === 1 || n === 2 ? 'give' : n >= 3 ? 'up' : 'hips', item: n === 1 || n === 2 ? 'bread' : null, itemSize: 32, shade: false }));
    if (n === 1) for (let i = 0; i < 9; i++) { const k = (t * 0.2 + i / 9) % 1; K.star(c, 20 + i * 24, 60 + k * 90, 3.6, 'rgba(255,255,255,.95)', null, 0, 6, 0.4, k * 3); }
    const BIRDS = [[44, 96, '#5aa8e0'], [150, 74, '#f0a03a'], [30, 158, '#e8687a']];
    if (n === 2) BIRDS.forEach(([bx, by, col], i) => { const q = Math.sin(t * 2.4 + i * 2) * 5; K.animal(c, 'bird', bx, by + q, 46, { t: t * 2, col, shade: false, flip: i === 1 }); K.stamp(c, 'bread', bx + (i === 1 ? -23 : 23), by - 16 + q, 19); });
    if (n === 3) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 6; i++) { const wx = (t * 130 + i * 63) % 330 - 80, wy = 34 + i * 40; c.moveTo(wx, wy); c.bezierCurveTo(wx + 22, wy - 8, wx + 38, wy + 6, wx + 62, wy - 2); } c.stroke(); BIRDS.forEach(([bx, by, col], i) => K.animal(c, 'bird', bx - 16, by + 40 - i * 22 + Math.sin(t * 5 + i) * 4, 40, { t: t * 2.4, col, mood: 'sad', shade: false })); }
    if (n === 4) BIRDS.forEach(([, , col], i) => { const bx = [22, 38, 66][i], by = [116, 76, 40][i] + Math.sin(t * 3 + i) * 4, tx = [16, 24, 32][i]; K.bend(c, [bx + 8, by - 12], [tx - 6 + i * 4, by + 60], [tx, 186], [C.red, C.purple, C.yellow][i], 3.4); K.star(c, tx, 187, 6, [C.red, C.purple, C.yellow][i], INK, 1.6, 4, 0.5); K.animal(c, 'bird', bx, by, 44, { t: t * 2.4, col, shade: false, flip: true }); });
  },
};

// ---------------------------------------------------------------- grade 8-9
const stoppedClock = {
  back(c, n) {
    c.fillStyle = '#6a5c9e'; c.fillRect(0, 0, PW, 214); for (let r = 0; r < 9; r++) for (let i = 0; i < 6; i++) K.box(c, i * 46 - (r % 2) * 23 + 2, r * 24 + 2, 42, 20, 4, '#75679f', null); for (const x of [8, 200]) { K.box(c, x, 14, 22, 200, 3, '#d8cfe8'); K.box(c, x - 5, 8, 32, 12, 3, '#efe8f8'); K.box(c, x - 5, 204, 32, 12, 3, '#efe8f8'); K.line(c, [[x + 8, 24], [x + 8, 200]], '#b8aed0', 3); }
    for (const x of [40, 156]) pane(c, x, 40, 34, 58, n >= 4 ? 'night' : 'dusk', x > 100); floor(c, 214, '#8a5a78'); K.shape(c, () => { c.moveTo(60, 270); c.lineTo(86, 216); c.lineTo(146, 216); c.lineTo(172, 270); }, '#b83a50', '#e8b84a', 4); K.shadow(c, 115, 216, 30, 5); K.box(c, 95, 92, 40, 122, 5, '#8a5630'); K.box(c, 103, 120, 24, 70, 4, '#5a3620'); K.box(c, 88, 206, 54, 12, 4, '#a86a3c'); K.oval(c, 115, 74, 44, 44, '#a86a3c'); if (n < 4) K.item(c, 'clock', 115, 74, 88, { hour: 7 });
    if (n >= 1) { K.limb(c, [[178, 262], [178, 178]], 6, C.wood, INK, 2.2); K.limb(c, [[158, 178], [200, 178]], 6, C.wood, INK, 2.2); K.box(c, 162, 256, 32, 9, 3, C.wood); }
    if (n === 3) { K.shape(c, () => { c.moveTo(112, 268); c.lineTo(104, 246); c.quadraticCurveTo(84, 236, 78, 220); c.quadraticCurveTo(112, 214, 128, 240); c.lineTo(150, 268); }, '#d85a68', '#e8b84a', 3); }
  },
  live(c, n, t) {
    const swing = n >= 4 ? Math.sin(t * 3) * 0.3 : 0; K.at(c, 115, 126, { r: swing }, () => { K.line(c, [[0, 0], [0, 44]], '#f2d070', 3); K.oval(c, 0, 48, 8, 8, '#f5be2e', INK, 2); }); if (n >= 4) { K.oval(c, 115, 74, 54 + Math.sin(t * 2) * 3, 54 + Math.sin(t * 2) * 3, 'rgba(255,236,150,.28)', null); K.item(c, 'clock', 115, 74, 88, { hour: 7, t }); for (let i = 0; i < 5; i++) { const k = (t * 0.4 + i / 5) % 1; K.star(c, 72 + i * 21, 40 - k * 24, 6 * Math.sin(k * Math.PI), '#fff0a8', null, 0, 4, 0.3); } }
    if (n >= 1) K.animal(c, 'owl', 178, 176, 58, { t, shade: false });
    if (n < 3) K.person(c, 'queen', 50, 262, 98, { t, mood: n === 0 ? 'oh' : n === 1 ? 'talk' : 'think', arm: n === 0 ? 'cover' : n === 1 ? 'give' : 'think' });
    if (n === 1) K.label(c, '?', 86, 158 + Math.sin(t * 3) * 3, 26, '#ffe08a', { halo: INK });
    if (n === 2) { think(c, 92, 4, 128, 84, 182, 128); K.face(c, KEEPER, 134, 50, 15, { mood: 'sad', back: false }); K.item(c, 'key', 170, 44, 34); K.label(c, '?', 196, 42, 24, C.red); }
    if (n === 3) { K.person(c, ELLA, 52, 262, 90, { t, mood: 'glad', arm: 'up' }); K.item(c, 'key', 114, 214 + Math.sin(t * 3) * 3, 32); for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; K.star(c, 98 + i * 11, 200 - k * 16, 6 * Math.sin(k * Math.PI), '#fff0a8', null, 0, 4, 0.3); } }
    if (n === 4) { K.person(c, ELLA, 46, 262, 86, { t, mood: 'happy', arm: 'hold' }); K.person(c, KEEPER, 144, 264, 100, { t, mood: 'glad', arm: 'give', item: 'key', itemSize: 34, flip: true }); }
  },
};
function easel(c, x, y, w, h, fn) { K.limb(c, [[x + w * 0.5, y - 14], [x + 4, y + h + 66]], 5, C.wood, INK, 2); K.limb(c, [[x + w * 0.5, y - 14], [x + w - 4, y + h + 66]], 5, C.wood, INK, 2); K.box(c, x - 4, y + h, w + 8, 8, 2, C.wood); K.box(c, x, y, w, h, 3, '#fffdf4'); fn(x + 4, y + 4, w - 8, h - 8); }
const painter = {
  back(c, n) {
    const day = n >= 4, room = n >= 3; c.fillStyle = day ? '#fbe2b8' : room ? '#4a5490' : '#7a6aa8'; c.fillRect(0, 0, PW, 212); floor(c, 212, day ? '#c98f58' : '#7a5a6c');
    if (!room) { pane(c, 14, 28, 52, 62, 'night'); for (const [x, y, k] of [[190, 26, 0], [200, 74, 1]]) { K.box(c, x - 22, y - 16, 40, 34, 3, '#e0b478', INK, 2); c.fillStyle = ['#2f3a7a', '#f0a8b8'][k]; c.fillRect(x - 17, y - 11, 30, 24); if (k) K.oval(c, x - 2, y + 3, 9, 6, '#ffffff', null); else K.star(c, x - 2, y + 1, 7, '#ffe07a', null); }
      easel(c, 88, 84, 92, 74, (x, y, w, h) => { if (n >= 2) { wave3(c, x, y, w, h); for (const [a, b, q] of [[0.2, 0.86, '#ffb0a0'], [0.52, 0.9, '#ffe0a0'], [0.8, 0.84, '#ffc8e0']]) shell(c, x + w * a, y + h * b, 0.72, q); } else { c.fillStyle = '#35407e'; c.fillRect(x, y, w, h); K.stamp(c, 'moon', x + w - 18, y + 16, 24); K.stamp(c, 'sheep', x + 30, y + h - 20, 38); for (const [a, b] of [[16, 12], [42, 18], [58, 44]]) K.star(c, x + a, y + b, 4, '#ffe88a', null); } });
      for (const [x, col] of [[30, C.red], [48, C.blue], [66, C.yellow]]) { K.box(c, x + 116, 246, 15, 17, 3, '#e8eef4', INK, 2); K.oval(c, x + 123.5, 246, 7, 3, col, INK, 1.6); } }
    else { K.box(c, 26, 34, 92, 66, 4, '#e0b478'); wave3(c, 32, 40, 80, 54); for (const [a, q] of [[48, '#ffb0a0'], [72, '#ffe0a0'], [96, '#ffc8e0']]) shell(c, a, 87, 0.7, q); pane(c, 156, 36, 56, 66, day ? 'day' : 'night'); K.oval(c, 118, 250, 100, 14, day ? '#8ac8c0' : '#5a6ab0', null); bed(c, 16, 194, n === 4 ? 108 : 176, '#e8a05a'); }
  },
  live(c, n, t) {
    if (n < 3) { K.person(c, NICO, n ? 58 : 60, 262, 98, { t, mood: n === 1 ? 'oh' : 'happy', arm: 'give' }); brush(c, (n ? 58 : 60) + 34, 212 + Math.sin(t * 3) * (n === 1 ? 0 : 3), n >= 2 ? '#4aa4d0' : '#ffe07a'); }
    if (n === 1 || n === 2) { K.person(c, BOY, 196, 262, 78, { t, mood: n === 1 ? 'sad' : 'glad', arm: n === 1 ? 'down' : 'up', flip: true }); if (n === 1) { think(c, 130, 88, 96, 78, 194, 182); wave3(c, 158, 108, 40, 32); K.label(c, '?', 178, 124, 24, '#ffffff', { halo: INK }); } }
    if (n === 3) { K.face(c, BOY, 47, 178, 21, { mood: 'sleep', t, tilt: -0.2 }); quilt(c, 62, 172, 122, 52, '#e8a05a'); think(c, 88, 92, 134, 92, 72, 168, '#d6f0fb'); for (let i = 0; i < 2; i++) { const k = (t * 0.28 + i * 0.5) % 1; dolphin(c, 118 + k * 62, 146 - Math.sin(k * Math.PI) * 22, 0.72, -0.7 + k * 1.4); } c.beginPath(); c.moveTo(108, 152); for (let q = 0; q < 6; q++) c.quadraticCurveTo(116 + q * 16, 144 + Math.sin(t * 3 + q) * 2, 124 + q * 16, 152); c.strokeStyle = '#3a94c8'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); }
    if (n === 4) { K.person(c, BOY, 104, 264, 80, { t, mood: 'glad', arm: 'give', hop: Math.max(0, Math.sin(t * 5)) * 0.05 }); K.person(c, MUM, 186, 264, 104, { t, mood: 'glad', arm: 'hold', flip: true }); K.bubble(c, 96, 112, 66, 48, 112, 176, { r: 10 }); wave3(c, 102, 118, 54, 36); dolphin(c, 128, 134 + Math.sin(t * 2) * 2, 0.55, -0.2); }
  },
};
const HOMES = [[24, 60], [66, 50], [170, 52], [208, 60]];
const lanternFeast = {
  back(c, n) {
    nightSky(c, 46); K.hills(c, PW, 206, 34, '#4a4a92', { seed: 1, deep: 40 }); HOMES.forEach(([x, s], i) => K.stamp(c, 'house', x, 206 - s * 0.45, s, { look: { wall: ['#ffdcb0', '#e8c8e0', '#d0e0d8', '#ffdcb0'][i], roof: ['#a8485a', '#5a5aa8', '#a8485a', '#4f7a8a'][i] } })); c.fillStyle = '#5a6a96'; c.fillRect(0, 204, PW, 66); K.oval(c, 115, 246, 108, 20, '#6e7eaa', null);
    for (const [y, d] of [[86, 26], [112, 18]]) { K.bend(c, [-4, y], [115, y + d * 2], [234, y], '#2f2a52', 2.4); for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9, x = -4 + 238 * k, q = y + d * 4 * k * (1 - k); K.poly(c, [[x - 7, q], [x + 7, q], [x, q + 14]], [C.red, C.yellow, C.teal, C.pink][i % 4], INK, 1.7); } }
    if (n === 1) { K.box(c, 84, 226, 62, 24, 4, C.wood); K.line(c, [[84, 238], [146, 238]], INK, 1.6); }
  },
  live(c, n, t) {
    if (n === 0) { K.person(c, 'man', 48, 258, 82, { t, arm: 'carry', item: 'basket', itemSize: 34 }); K.stampPerson(c, 'zoe', 112, 262, 66, { arm: 'up', mood: 'glad', hop: Math.max(0, Math.sin(t * 4)) * 0.08 }); K.person(c, 'woman', 178, 258, 80, { t, arm: 'give', item: 'flower', itemSize: 30, flip: true }); }
    if (n === 1) { K.person(c, MAYOR, 115, 228, 82, { t, mood: 'talk', arm: 'wave' }); K.bubble(c, 150, 118, 58, 56, 138, 172); lamp(c, 179, 147, 42, 0); [['zoe', 40, 62], ['man', 74, 74], ['mum', 160, 76], ['ben', 196, 62]].forEach(([w, x, h], i) => K.stampPerson(c, w, x, 266, h, { lean: Math.sin(t * 2 + i) * 0.03, flip: x > 115 })); }
    if (n === 2) { K.person(c, MIA, 84, 262, 86, { t, arm: 'give', mood: 'happy' }); lamp(c, 116, 218, 22, t); K.person(c, BRO, 176, 262, 96, { t, arm: 'stop', mood: 'think', flip: true }); lamp(c, 32, 236, 50, t, 2); }
    if (n >= 3) { for (const [x, y, s, i] of [[34, 116, 30, 1], [78, 92, 34, 2], [176, 100, 32, 3], [206, 134, 26, 4], [136, 134, 28, 5]]) lamp(c, x + Math.sin(t * 0.6 + i) * 5, y + Math.sin(t * 0.9 + i * 2) * 5, s, t, i); const y = 36 + Math.sin(t) * 3; K.oval(c, 116, y, 33, 33, 'rgba(255,236,150,.25)', null); for (let i = 0; i < 6; i++) { const a = i * K.TAU / 6 + t * 0.4; K.star(c, 116 + Math.cos(a) * 27, y + Math.sin(a) * 27, 4.4, '#fff0a8', null, 0, 4, 0.3); } lamp(c, 116, y, 25, t); }
    if (n === 3) { K.person(c, MIA, 92, 262, 84, { t, mood: 'glad', arm: 'up', hop: Math.max(0, Math.sin(t * 5)) * 0.08 }); K.person(c, BRO, 160, 262, 94, { t, mood: 'oh', arm: 'cover' }); }
    if (n === 4) { K.person(c, BRO, 100, 262, 96, { t, mood: 'happy', arm: 'give', lean: 0.05 }); K.person(c, MIA, 134, 264, 84, { t, mood: 'glad', arm: 'hold', flip: true, lean: -0.05 }); for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI); K.heart(c, 104 + i * 14 + Math.sin(k * 6 + i) * 4, 168 - k * 34, 7); } c.globalAlpha = 1; }
  },
};
const shyMoon = {
  back(c, n) {
    nightSky(c, 50); K.hills(c, PW, 214, 34, '#4a4a92', { seed: 4, n: 2, deep: 40 }); K.stamp(c, 'castle', 192, 178, 60); c.fillStyle = '#3f6a78'; c.fillRect(0, 212, PW, 60); K.line(c, [[0, 212], [PW, 212]], '#5f90a0', 3); for (const x of [14, 124, 218]) K.limb(c, [[x, 226], [x, 164]], 4, C.wood, INK, 2);
    for (const [a, b] of [[14, 124], [124, 218]]) { K.bend(c, [a, 166], [(a + b) / 2, 194], [b, 166], '#2f2a52', 2.2); for (let i = 1; i < 6; i++) { const k = i / 6, x = a + (b - a) * k, y = 166 + 56 * k * (1 - k); K.oval(c, x, y + 4, 4.6, 5.4, [C.red, C.yellow, C.lime, C.sky][i % 4], INK, 1.6); } }
    K.box(c, 72, 230, 56, 8, 3, '#fff6e2'); for (const x of [78, 120]) K.limb(c, [[x, 240], [x, 256]], 4, C.wood, INK, 1.8); K.stamp(c, 'cake', 88, 220, 26); K.stamp(c, 'teapot', 114, 221, 22);
  },
  live(c, n, t) {
    const FOLK = ['ben', 'mum', 'zoe', 'grandpa', 'lily'], glad = n === 4;
    if (n === 4) { moonFace(c, 112, 78, 44 + Math.sin(t * 2), 'happy', 1.7); for (let i = 0; i < 10; i++) { const a = i * K.TAU / 10 + t * 0.12; K.line(c, [[112 + Math.cos(a) * 58, 78 + Math.sin(a) * 58], [112 + Math.cos(a) * 67, 78 + Math.sin(a) * 67]], '#ffeeb0', 3.6); } cloudFace(c, 186, 100 + Math.sin(t * 1.4) * 3, 0.95, 'happy'); starFace(c, 30, 48, 13, 'happy', t); starFace(c, 200, 34, 13, 'happy', t); }
    else {
      // the moon hides behind a big dark cloud and comes out a little more each time
      const [mx, my] = [[84, 88], [88, 82], [92, 74], [96, 76]][n], d = Math.sin(t * 1.2) * 2; moonFace(c, mx, my + d, 34, n === 3 ? 'happy' : n === 2 ? 'talk' : 'sad', n === 3 ? 1 : 0.5); K.puffs(c, [[14, 126, 20], [40, 116, 24], [72, 120, 25], [104, 122, 23], [132, 128, 18], [70, 134, 20]], '#6a62ac', '#3f3a78', 2.4); for (const [x, y, r] of [[40, 124, 13], [96, 128, 12]]) K.arc(c, x, y, r, 3.6, 5.4, '#8a82c8', 3);
      if (n === 1) { starFace(c, 158, 48, 19, Math.sin(t * 5) > 0 ? 'talk' : 'happy', t); starFace(c, 200, 80, 16, 'happy', t); starFace(c, 34, 46, 15, Math.sin(t * 5 + 2) > 0 ? 'talk' : 'happy', t); }
      if (n === 2) { think(c, 122, 18, 104, 72, 124, 88); [[150, 48, BOY], [174, 58, 'zoe'], [198, 48, 'ben']].forEach(([x, y, w]) => K.stampPortrait(c, w, x, y, 12, { mood: 'glad' })); }
      if (n === 3) { cloudFace(c, 160, 92 + Math.sin(t * 1.4) * 3, 1.15, Math.sin(t * 5) > 0 ? 'talk' : 'happy'); K.heart(c, 128, 52 + Math.sin(t * 2) * 3, 7); starFace(c, 200, 40, 12, 'happy', t); starFace(c, 30, 44, 12, 'happy', t); }
    }
    FOLK.forEach((w, i) => K.stampPerson(c, w, [22, 52, 146, 178, 208][i], 264 - (i % 2) * 4, [58, 70, 58, 68, 56][i], { mood: glad ? 'glad' : 'calm', arm: glad ? 'up' : 'down', hop: glad ? Math.max(0, Math.sin(t * 5 + i * 1.4)) * 0.12 : 0 }));
  },
};
export const PICTURE = { w: PW, h: PH };
export const PICTURES = { 'The Lost Star': lostStar, 'The Sleepy Dragon': sleepyDragon, 'The Moon Boat': moonBoat, 'The Cloud Bakery': cloudBakery, 'The Clock That Stopped': stoppedClock, 'The Painter of Dreams': painter, 'The Lantern Festival': lanternFeast, 'The Shy Moon': shyMoon };
