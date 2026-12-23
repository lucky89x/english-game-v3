// (23/12, turn 148) The pictures of the levels 4-6 of Rescue Run: the animals with what they wear, the helpers with their things, the night of the great
// eruption (ash, rain, the wind, the bus) and the three end pictures. Only drawing; everything is made of ui/art/kit.js and the places of rescue_art.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { burn, lavaFlow, sunlight } from '../art/rescue.js';
import { art, lamp, place, truck, helicopter } from './rescue_art.js';

const { C, INK } = K, still = new Map();
/** A picture that does not move, painted once: id, its box (w, h), and what paints it around the middle of the lower edge. */
function kept(c, id, x, y, w, h, paint, { s = 1, flip = false, r = 0, a = 1 } = {}) { let l = still.get(id); if (!l) { if (still.size > 220) still.clear(); l = K.layer(w, h, (d) => { d.translate(w / 2, h - 6); paint(d); }, 2); still.set(id, l); } K.at(c, x, y, { s, flip, r, a }, () => l.draw(c, -w / 2, -h + 6)); }

// ---------------------------------------------------------------- the animals of level 4
const HEAD = { dog: [21, -17, 0.98], cat: [0, -11, 1.06], rabbit: [0, -10, 0.94], sheep: [27, -10, 0.86] }, NECK = { dog: [16, 4], cat: [0, 9], rabbit: [0, 9], sheep: [22, 8] };
const WEAR = {
  hat(c) { K.oval(c, 0, -15, 25, 6, '#e8b53a'); K.shape(c, () => { c.moveTo(-15, -16); c.bezierCurveTo(-15, -40, 15, -40, 15, -16); c.quadraticCurveTo(0, -11, -15, -16); }, '#ffd25a'); K.line(c, [[-14.6, -19], [-7, -16.6], [7, -16.6], [14.6, -19]], C.red, 5); },
  glasses(c) { for (const k of [-10.5, 10.5]) { K.oval(c, k, -1, 9, 9, 'rgba(190,232,255,.55)', '#23405e', 4); K.line(c, [[k - 4, 1], [k + 1, -5]], '#ffffff', 2); } K.line(c, [[-2, -2], [2, -2]], '#23405e', 4); },
  flower(c) { K.at(c, -13, -18, { s: 1.2 }, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU; K.oval(c, Math.cos(a) * 8, Math.sin(a) * 8, 6.4, 6.4, '#ff7ab0', INK, 1.8); } K.oval(c, 0, 0, 5, 5, C.yellow, INK, 1.6); }); },
  bell(c) { K.line(c, [[-15, -4], [-7, 1], [7, 1], [15, -4]], C.red, 7); K.at(c, 0, 13, { s: 1.15 }, () => { K.shape(c, () => { c.moveTo(-12, 7); c.quadraticCurveTo(-8, 3, -8, -4); c.bezierCurveTo(-8, -14, 8, -14, 8, -4); c.quadraticCurveTo(8, 3, 12, 7); }, C.yellow); K.oval(c, 0, 8.6, 3.6, 3.4, '#c8861c', INK, 1.6); K.line(c, [[-4, -5], [-4, 1]], '#fff3b8', 2.4); }); },
  scarf(c) { K.box(c, -18, -7, 36, 13, 6, '#3d8edc'); K.shape(c, () => { c.moveTo(5, 3); c.lineTo(17, 1); c.lineTo(21, 26); c.lineTo(8, 29); }, '#3d8edc'); for (const x of [-10, 0, 10]) K.line(c, [[x, -6], [x - 2, 5]], '#ffffff', 3); K.line(c, [[8, 13], [18.6, 11]], '#ffffff', 3); K.line(c, [[9.4, 21], [20, 19]], '#ffffff', 3); },
  bow(c) { for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(0, 2); c.quadraticCurveTo(k * 13, -13, k * 22, -9); c.quadraticCurveTo(k * 26, 2, k * 22, 13); c.quadraticCurveTo(k * 13, 16, 0, 2); }, '#a45ad8'); for (const k of [-1, 1]) K.line(c, [[k * 7, 2], [k * 16, 2]], '#e2c0ff', 2.4); K.oval(c, 0, 2, 5.4, 6.4, '#8a3ac0'); },
};
/** The thing itself; the glass of the glasses stays thin, so that one sees the eyes. */
function worn(c, id) { if (id === 'glasses' && P.has('re_w_glasses')) for (const k of [-11, 11]) K.oval(c, k, -1, 8.6, 8.6, 'rgba(200,236,255,.42)', null); if (!art(c, 'w_' + id)) WEAR[id](c); }
/** Only the thing, for a button: around (x, y), about `size` wide. */
export const wear = (c, id, x, y, size = 40) => K.at(c, x, y + ({ hat: 25, bell: -8, scarf: -6, flower: 20 }[id] || 0) * size / 50, { s: size / 50 * ({ flower: 1.5 }[id] || 1) }, () => K.at(c, id === 'flower' ? 13 : 0, 0, {}, () => worn(c, id)));
const dress = (c, a, size) => { if (!WEAR[a.wear]) return; const top = ['hat', 'glasses', 'flower'].includes(a.wear), [x, y, k = 1] = top ? HEAD[a.kind] : NECK[a.kind]; K.at(c, 0, -size * 0.45, { s: size / 100 }, () => K.at(c, x, y, { s: 1.18 * k }, () => worn(c, a.wear))); };
/** An animal with what it wears, its feet at (x, y). It hops with o.hop. */
export function pet(c, a, x, y, size, { hop = 0, flip = false, s = 1, a: alpha = 1 } = {}) { K.shadow(c, x, y, size * 0.34 * s, size * 0.07 * s, 0.24 * alpha); kept(c, `pet ${a.kind} ${a.wear} ${size} ${a.col || ''}`, x, y - hop * size * 0.35, size * 1.6, size * 1.6, (d) => { K.animal(d, a.kind, 0, 0, size, { shade: false, ...(a.col ? { col: a.col } : {}) }); dress(d, a, size); }, { flip, s, a: alpha }); }
/** The little puppy that nobody has lost. */
export function puppy(c, x, y, size, t, { flip = false, happy = false } = {}) { const run = Math.abs(Math.sin(t * 9)); pet(c, { kind: 'dog', wear: '', col: '#f6ead2' }, x, y, size, { hop: happy ? run * 0.3 : run * 0.16, flip }); }

// ---------------------------------------------------------------- the helpers of level 5
export const CREW = {
  guard: { ...K.LOOKS.man, top: '#34507e', kind: 'coat', legs: '#28324a', hat: 'cap', hatCol: '#28426e', tash: true, hair: '#2c2220' }, firefighter: { ...K.LOOKS.builder, top: '#d8432c', kind: 'coat', legs: '#3a3440', hat: 'racer', hatCol: '#d8301f' },
  mechanic: { ...K.LOOKS.miner, top: '#3f7fc0', kind: 'overall', legs: '#2f5f98', hat: 'cap', hatCol: '#e8742a' }, nurse: { ...K.LOOKS.woman, top: '#ffffff', kind: 'dress', legs: '#cfe2ea', hat: 'cap', hatCol: '#ffffff', gold: false },
};
const THING = {
  guard(c) { K.at(c, 0, 0, { r: -0.7 }, () => { K.line(c, [[0, 0], [36, 0]], INK, 13); K.line(c, [[26, 0], [26, 13]], INK, 12); K.line(c, [[35, 0], [35, 11]], INK, 12); K.oval(c, -14, 0, 17, 17, '#ffcc33'); K.oval(c, -14, 0, 7, 7, '#fff8e2'); K.line(c, [[2, 0], [36, 0]], '#ffcc33', 7); K.line(c, [[26, 0], [26, 13]], '#ffcc33', 6); K.line(c, [[35, 0], [35, 11]], '#ffcc33', 6); }); },
  firefighter(c) { K.at(c, 0, 0, { r: 0.16 }, () => { for (const k of [-11, 11]) { K.line(c, [[k, -44], [k, 44]], INK, 9.4); } for (const y of [-32, -16, 0, 16, 32]) { K.line(c, [[-11, y], [11, y]], INK, 8); K.line(c, [[-11, y], [11, y]], '#ffe2a0', 4); } for (const k of [-11, 11]) K.line(c, [[k, -43], [k, 43]], '#e8a83c', 5); }); },
  mechanic(c) { K.box(c, -34, -4, 68, 36, 5, '#e0452c'); K.box(c, -34, -4, 68, 11, 4, '#f4705a', INK, 2.4); K.box(c, -8, 2, 16, 10, 2, '#ffd84a', INK, 2.4); K.arc(c, 0, -6, 17, Math.PI, K.TAU, INK, 9); K.arc(c, 0, -6, 17, Math.PI, K.TAU, '#8a94a8', 4.6); K.at(c, 27, -14, { r: 0.5 }, () => { K.line(c, [[0, 14], [0, -12]], INK, 11); K.line(c, [[0, 14], [0, -12]], '#c4ccd8', 6); K.arc(c, 0, -19, 8, 2.4, 0.74, INK, 10); K.arc(c, 0, -19, 8, 2.4, 0.74, '#c4ccd8', 5.4); }); },
  nurse(c) { K.arc(c, 0, -12, 14, Math.PI, K.TAU, INK, 9); K.arc(c, 0, -12, 14, Math.PI, K.TAU, '#8a94a8', 4.4); K.box(c, -33, -12, 66, 44, 8, '#ffffff'); for (const [w, h] of [[10, 30], [30, 10]]) K.box(c, -w / 2, 10 - h / 2, w, h, 1.5, C.red, null); },
};
const T_PIC = { guard: 't_key', firefighter: 't_ladder', mechanic: 't_tools', nurse: 't_medicine' };
/** What a helper brings: the key, the ladder, the tools, the medicine; about `size` wide. */
export const thing = (c, id, x, y, size = 40) => kept(c, `thing ${id} ${size}`, x, y + size / 2, size * 1.3, size * 1.3, (d) => K.at(d, 0, -size / 2, { s: size / 100 }, () => art(d, T_PIC[id]) || THING[id](d)));
/** Where a hand holds the thing, in its box of 100: the ring of the key, the side of the ladder, the handles of the two boxes. */
const GRIP = { guard: [-24, 14], firefighter: [-13, 0], mechanic: [-10, -22], nurse: [-10, -26] };
/** A helper with his thing, feet at (x, y), h high. */
export function crewMan(c, id, x, y, h, { mood = 'happy', arm = 'down', hop = 0, flip = false, item = true } = {}) { K.stampPerson(c, CREW[id], x, y, h, { mood, arm, hop, flip }); if (item) { const size = Math.round(h * 0.6), [gx, gy] = GRIP[id], hx = arm === 'down' ? 0.21 : 0.3; thing(c, id, x + (flip ? -1 : 1) * (h * hx - gx * size / 100), y - h * ((h < 64 ? 0.44 : 0.225) + hop * 0.26) - gy * size / 100, size); } }
/** A name on a small card above a place. */
export function pill(c, s, x, y, { tone = 'green', px = 15 } = {}) { const [fill, edge] = { green: ['#e2f6d4', '#3b8a36'], blue: ['#dcefff', '#2f6ab0'], sun: ['#fff0b8', '#c88a1c'] }[tone]; c.font = `800 ${px}px sans-serif`; const w = Math.min(140, c.measureText(s).width + 14); K.box(c, x - w / 2, y - 9, w, 18, 9, fill, edge, 2); K.label(c, s, x, y + 0.5, px, K.TEXT, { max: w - 4 }); }

// ---------------------------------------------------------------- the night of level 6
/** The bus with everybody who is safe already, wheels at (x, y). */
export function bus(c, x, y, t, looks = [], { flip = false, s = 1, roll = 0 } = {}) {
  K.shadow(c, x, y + 1, 42 * s, 6 * s); K.at(c, x, y - Math.abs(Math.sin(t * 16)) * 0.8, { s, flip }, () => { if (art(c, 'bus')) { for (const k of [-24, 24]) K.at(c, k, -2.6, { r: roll }, () => art(c, 'wheel_bus')); return; } K.box(c, -42, -34, 84, 30, 7, '#ffc62e'); K.box(c, -42, -13, 84, 5, 0, '#e8742a', null); K.box(c, -42, -34, 84, 30, 7, null); for (const k of [-31, -14, 3]) K.box(c, k - 6, -29, 15, 13, 2.5, '#d6f0fa', INK, 2); K.box(c, 22, -29, 15, 20, 2.5, '#bfe8f6', INK, 2); K.oval(c, 41, -9, 3, 3, '#fff6c0', INK, 1.6); for (const k of [-24, 24]) { K.oval(c, k, -3, 8, 8, '#3a3440'); K.oval(c, k, -3, 3.2, 3.2, '#d8dce6', null); K.line(c, [[k, -3], [k + Math.cos(roll + k) * 5, -3 + Math.sin(roll + k) * 5]], '#ffffff', 1.6); } });
  looks.slice(0, 3).forEach((l, i) => K.stampPortrait(c, l, x + (flip ? -1 : 1) * (-29.5 + i * 17) * s, y - 23 * s, 7.6 * s, { t: t + i, back: '#d6f0fa', edge: '#4a2a16' }));
}
/** A big volcano in the night, its foot at (x, y). power: 0-1. */
export function volcano(c, x, y, s, t, power = 1, painted = false) {
  K.at(c, x, y, { s }, () => {
    if (power && painted) { lamp(c, 0, -112, 104 + Math.sin(t * 3) * 5, '255,140,50', 0.5 * power); } else if (power) { K.oval(c, 0, -118, 92 + Math.sin(t * 3) * 6, 64, 'rgba(255,120,40,.2)', null); K.oval(c, 0, -112, 56 + Math.sin(t * 5) * 5, 40, 'rgba(255,190,80,.26)', null); }
    if (!painted) { K.shape(c, () => { c.moveTo(-118, 0); c.quadraticCurveTo(-52, -34, -27, -104); c.lineTo(27, -104); c.quadraticCurveTo(54, -32, 122, 0); }, '#5a4656', '#2a1c2c', 3); K.shape(c, () => { c.moveTo(16, -4); c.quadraticCurveTo(24, -46, 24, -100); c.lineTo(27, -104); c.quadraticCurveTo(54, -32, 122, 0); }, '#463446', null);
    K.oval(c, 0, -104, 28, 8, '#ff9a34', '#2a1c2c', 3); }
    if (painted) { fountain(c, t, power); return; } if (power) { for (const [a, b, d, w] of [[-10, -30, -44, 9], [6, 4, -22, 11], [18, 34, -60, 7]]) { K.line(c, [[a, -102], [(a + b) / 2 + 4, (d - 102) / 2 - 8], [b, d]], '#c83a18', w + 4); K.line(c, [[a, -102], [(a + b) / 2 + 4, (d - 102) / 2 - 8], [b, d]], '#ff8a2c', w); }
      for (let i = 0; i < 9; i++) { const k = (t * 0.6 + i / 9) % 1, a = (K.chance(i * 5) - 0.5) * 150 * power, px = a * k, py = -106 - Math.sin(k * Math.PI) * (54 + K.chance(i) * 46) * power + k * k * 20; K.oval(c, px, py, 4.4 - k * 2, 4.4 - k * 2, k < 0.5 ? '#ffe27a' : '#ff8a2c', '#a82a10', 1.4); } }
  });
}
/** What moves on the painted volcano: streams of lava that glow and pulse, and the stones that fly out of it. The mouth is at (0, -104). */
function fountain(c, t, power) {
  const flow = [[[-14, -103], [-19, -84], [-31, -64], [-38, -44], [-54, -24]], [[3, -103], [7, -80], [0, -56], [7, -34], [2, -13]], [[17, -103], [23, -86], [27, -70], [41, -52], [52, -36]]], big = power > 0.6; c.save(); for (const p of big ? flow : [flow[1].slice(0, 4)]) lavaFlow(c, p, 6, big ? 13 : 8, t + p[0][0], big ? 1 : 0.6);
  { const g = c.createRadialGradient(0, -104, 1, 0, -104, 27); g.addColorStop(0, '#ffec9a'); g.addColorStop(0.6, '#ffa032'); g.addColorStop(1, 'rgba(255,130,40,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -104, 25, 6, 0, 0, K.TAU); c.fill(); }
  for (let i = 0; i < 12; i++) { const k = (t * 0.6 + i / 12) % 1, a = (K.chance(i * 5) - 0.5) * 150 * power, x = a * k, y = -106 - Math.sin(k * Math.PI) * (54 + K.chance(i) * 46) * power + k * k * 20, r = 4.4 - k * 2; c.globalAlpha = 0.3; lamp(c, x, y, r * 3.4, '255,150,50', 1); c.globalAlpha = 1; K.oval(c, x, y, r, r, k < 0.5 ? '#ffe99a' : '#ffa84a', null); } c.restore();
}
const sky = (c, w, h, a, b, d) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(0.62, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const stars = (c, n, w, h, t) => { for (let i = 0; i < n; i++) { const x = K.chance(i + 5) * w, y = K.chance(i + 300) * h; c.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(t * 1.4 + i)); K.oval(c, x, y, 1.5, 1.5, '#fff6d8', null); } c.globalAlpha = 1; };
const ashCloud = (c, x, y, s, t) => { if (P.has('scene~cloud')) { for (const [a, b, k] of [[26, 7, 0.86], [-26, 5, 0.9], [2, -5, 1.15]]) K.cloud(c, x + a * s, y + (b + Math.sin(t * 1.3 + a) * 2) * s, s * k, '#96909e', '#5a5464'); return; } K.puffs(c, [[-46, 4, 17], [-24, -8, 22], [4, -12, 25], [32, -4, 20], [52, 7, 14], [-6, 9, 19], [24, 10, 15]].map(([a, b, r]) => [x + a * s, y + (b + Math.sin(t * 1.3 + a) * 2) * s, r * s]), '#77727c', '#3f3a46', 2.6); K.puffs(c, [[-24, -11, 13], [4, -16, 15], [31, -8, 11]].map(([a, b, r]) => [x + a * s, y + b * s, r * s]), '#a29da8', null); };
const ground = (c, y, col, dark) => { K.shape(c, () => { c.moveTo(-10, y + 14); c.quadraticCurveTo(130, y - 16, 280, y + 4); c.quadraticCurveTo(430, y + 22, 580, y - 6); c.lineTo(580, 700); c.lineTo(-10, 700); }, col, dark, 3); };
/** A place that stands in the open land of a big picture: the round edge of its island is gone, so that its grass runs into the meadow. dark: the light of the night on it. */
function planted(c, id, x, y, size, dark = '') {
  if (!P.has('re_farm')) { place(c, id, x, y, size); return; }
  K.oval(c, x, y + size * 0.35, size * 0.44, size * 0.09, 'rgba(20,34,14,.2)', null); kept(c, `planted ${id} ${size} ${dark} ${P.has('castle')}`, x, y + size * 0.62, size * 1.24, size * 1.34, (d) => {
    const u = size / 100, cy = -(size * 0.62 - 6) - 6 + size * 0; place(d, id, 0, cy, size); d.globalCompositeOperation = 'destination-in'; d.filter = `blur(${(1.6 * u * (d.kitScale || 1)).toFixed(1)}px)`; d.fillStyle = '#000'; d.beginPath(); d.rect(-62 * u, cy - 80 * u, 124 * u, 102 * u); d.ellipse(0, cy + 22 * u, 44 * u, 13.5 * u, 0, 0, K.TAU); d.fill(); d.filter = 'none';
    if (dark) { d.globalCompositeOperation = 'source-atop'; d.fillStyle = dark; d.fillRect(-size, -size * 2, size * 2, size * 2.4); } d.globalCompositeOperation = 'source-over'; });
}
/** The picture of the long night (762 x 286, the foot of its volcano at (236, 240)) with the volcano at (x, y), s big; and what moves on it. */
function nightAt(c, x, y, s, t) { const k = s / 1.32; if (!P.scene(c, 'rescue_night', x - 236 * k, y - 240 * k, 762 * k, 286 * k)) return false; volcano(c, x, y, s, t, 1, true); return true; }
/** The window on what happens now, 526 x 222 at (17, 150). part 'erupt' | 'wind' | 'rain'. */
export function film(c, part, t) {
  K.at(c, 17, 150, {}, () => {
    if (part === 'rain') { if (P.scene(c, 'rescue_rain', 0, 0, 526, 222)) volcano(c, 130, 182, 0.92, t, 0.45, true); else { sky(c, 526, 222, '#26344e', '#47617c', '#7a94a4'); volcano(c, 130, 182, 0.92, t, 0.45); K.cloud(c, 150, 40, 2.2, '#8a9ab2', '#66768e'); K.cloud(c, 330, 30, 2.6, '#7c8ca6', '#5c6c86'); K.cloud(c, 470, 48, 1.9, '#8a9ab2', '#66768e'); ground(c, 184, '#4d7c58', '#24402e'); } planted(c, 'library', 330, 166, 74, 'rgba(30,48,84,.24)'); planted(c, 'mill', 440, 166, 78, 'rgba(30,48,84,.24)'); c.strokeStyle = 'rgba(214,236,255,.62)'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 46; i++) { const k = (t * 1.3 + K.chance(i)) % 1, x = K.chance(i + 60) * 526 - k * 12, y = 40 + k * 176; c.moveTo(x, y); c.lineTo(x - 4, y + 13); } c.stroke(); return; }
    if (!nightAt(c, part === 'wind' ? 120 : 236, 190, part === 'wind' ? 1.05 : 1.32, t)) { sky(c, 526, 222, '#141a38', '#4a2f52', '#a8503a'); stars(c, 22, 526, 90, t); volcano(c, part === 'wind' ? 120 : 236, 190, part === 'wind' ? 1.05 : 1.32, t, 1); ground(c, 190, '#3c5a4c', '#1c2e26'); }
    if (part === 'erupt') { ashCloud(c, 420 + Math.sin(t * 0.5) * 6, 56, 1.25, t); for (let i = 0; i < 12; i++) { const k = (t * 0.3 + i / 12) % 1; K.oval(c, 360 + K.chance(i) * 130 + Math.sin(t + i) * 5, 82 + k * 96, 2.2, 2.2, '#b9b4be', null); } planted(c, 'farm', 430, 176, 70, 'rgba(44,26,64,.34)'); truck(c, 62, 206, t, { s: 1.15, roll: t * 8 }); return; }
    // the wind: the cloud of ash flies to the right, leaves and papers with it
    const k = K.ease(K.clamp(t % 5 / 2.6)); ashCloud(c, 150 + k * 260, 58, 1.35, t); planted(c, 'school', 410, 172, 78, 'rgba(44,26,64,.34)'); for (let i = 0; i < 6; i++) { const q = (t * 0.55 + i / 6) % 1, x = q * 620 - 50, y = 62 + i * 21; K.bend(c, [x - 46, y], [x - 16, y - 11], [x, y - 1], 'rgba(230,238,252,.5)', 2.4); K.arc(c, x + 2, y + 5, 6, -1.6, 1.8, 'rgba(230,238,252,.5)', 2.4); } for (let i = 0; i < 8; i++) { const q = (t * 0.7 + K.chance(i)) % 1; K.at(c, q * 600 - 30, 96 + i * 13 + Math.sin(t * 5 + i) * 7, { r: t * 6 + i }, () => K.oval(c, 0, 0, 6, 2.8, i % 2 ? '#7fae54' : '#d89a3c', null)); }
  });
}
/** Rain over the whole map: a few thin lines, never on the cards. */
export function rain(c, t, y0 = 104, y1 = 404) { c.strokeStyle = 'rgba(206,230,255,.42)'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 40; i++) { const k = (t * 1.1 + K.chance(i + 9)) % 1, x = K.chance(i + 77) * 560 - k * 14, y = y0 + k * (y1 - y0 - 12); c.moveTo(x, y); c.lineTo(x - 3.6, y + 11); } c.stroke(); }

// ---------------------------------------------------------------- the ends
const fire = (c, x, y, s, t) => { if (!P.has('re_logs')) K.oval(c, x, y - 8 * s, 62 * s, 34 * s, 'rgba(255,190,80,.24)', null); if (art(c, 'logs', x, y + 2 * s, s)) { lamp(c, x, y - 14 * s, 46 * s, '255,180,70', 0.55); for (const [dx, m] of [[-10, 0.7], [10, 0.76], [0, 1]]) burn(c, x + dx * s, y - 2 * s, 56 * s * m, t, dx); return; } for (const r of [-0.4, 0.4]) K.at(c, x, y, { r }, () => K.box(c, -21 * s, -4 * s, 42 * s, 9 * s, 4 * s, C.bark)); for (const [m, col] of [[1, '#f2682a'], [0.6, '#ffd25a']]) { const w = Math.sin(t * 7) * 4 * s, h = 40 * s * m * (1 + Math.sin(t * 9) * 0.06); K.shape(c, () => { c.moveTo(x - 13 * s * m, y - 2); c.bezierCurveTo(x - 22 * s * m, y - h * 0.5, x - 3, y - h * 0.5, x + w * m, y - h); c.bezierCurveTo(x + 6 * s * m, y - h * 0.6, x + 22 * s * m, y - h * 0.45, x + 13 * s * m, y - 2); }, col, m === 1 ? INK : null, 2.4); } };
/** Level 4: every family with its animal, and the puppy that is yours now. rows: [{ looks, animal, ok }]. */
export function petEnd(c, t, rows, mira, win) {
  const hop = (i) => (win ? Math.max(0, Math.sin(t * 5 + i * 1.3)) * 0.12 : 0); rows.forEach((r, i) => { const x = 58 + (i % 6) * 89, y = 398 + (i % 2) * 7; r.looks.forEach((l, j) => K.stampPerson(c, l, x - 17 + j * 32, y, 58, { mood: r.ok ? 'glad' : 'happy', arm: r.ok && j ? 'up' : 'down', hop: hop(i + j) })); if (r.ok) pet(c, r.animal, x + 4, y + 26, 46, { hop: hop(i + 3) * 1.6 }); else helicopter(c, x + 6, y - 82, t, []); });
  truck(c, 138, 520, t, { s: 1.7 }); puppy(c, 280, 522, 76, t, { happy: win }); K.at(c, 298, 446 + Math.sin(t * 4) * 2, {}, () => K.item(c, 'heart', 0, 0, 24)); K.stampPerson(c, 'nam', 356, 522, 92, { mood: 'glad', arm: 'up', hop: hop(2) }); K.stampPerson(c, mira, 470, 524, 104, { mood: 'glad', arm: win ? 'up' : 'wave', hop: hop(5) });
}
/** Level 5: the four helpers in one line, with their things, and the people behind them. */
export function crewEnd(c, t, folk, mira, win) {
  const hop = (i) => (win ? Math.max(0, Math.sin(t * 5 + i * 1.3)) * 0.12 : 0); folk.forEach((l, i) => K.stampPerson(c, l, 40 + i * (480 / Math.max(1, folk.length - 1)), 400 + (i % 2) * 7, 58, { mood: 'glad', arm: win && i % 2 ? 'up' : 'down', hop: hop(i) })); truck(c, 78, 520, t, { s: 1.45 }); ['guard', 'firefighter', 'nurse', 'mechanic'].forEach((id, i) => crewMan(c, id, 172 + i * 84, 522, 92, { mood: 'glad', arm: 'down', hop: hop(i + 2) })); K.stampPerson(c, mira, 516, 524, 98, { mood: 'glad', arm: win ? 'up' : 'wave', hop: hop(5) });
}
/** Level 6, the finale: the sun comes up, the volcano sleeps far away, and everybody sits around the fire beside the last shelter. k: 0-1 while the
 *  picture opens (the sky gets light, people arrive). folk: looks of the people who are safe. home: the shelter. */
let far = null;
export function finale(c, t, k, folk, home, mira, pup) {
  if (!far) far = K.layer(560, 560, (d) => { d.fillStyle = '#5e9a5c'; d.fillRect(0, 0, 560, 560); ground(d, 392, '#6fae5e', '#3a6a3c'); for (let i = 0; i < 26; i++) K.grass(d, K.chance(i + 4) * 560, 420 + K.chance(i + 90) * 130, 0.9, '#4a8648'); for (const [x, y] of [[26, 404], [534, 398]]) K.tree(d, x, y, 78); });
  const day = K.ease(K.clamp(k)), mix = (a, b) => K.mix(a, b, day);
  if (P.scene(c, 'rescue_dawn')) { sunlight(c, 420, 328, 40); if (day < 1) { c.globalAlpha = 1 - day; const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#141b44'); g.addColorStop(0.6, 'rgba(52,36,92,.94)'); g.addColorStop(0.72, 'rgba(60,40,84,.7)'); g.addColorStop(1, 'rgba(24,34,60,.6)'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); stars(c, 40, 560, 220, t); c.globalAlpha = 1; } } else {
  far.draw(c, 0, 0); c.save(); c.beginPath(); c.rect(0, 0, 560, 402); c.clip(); sky(c, 560, 400, mix('#18204a', '#5f8fd0'), mix('#4a3560', '#ffc48a'), mix('#a8583e', '#ffe6a8')); if (day < 1) { c.globalAlpha = 1 - day; stars(c, 40, 560, 220, t); c.globalAlpha = 1; } const sy = 420 - day * 92; K.oval(c, 420, sy, 92, 92, 'rgba(255,240,170,.3)', null); K.oval(c, 420, sy, 46, 46, '#fff0a0', '#f0b040', 3); volcano(c, 112, 398, 0.92, t, 0); K.cloud(c, 112 + Math.sin(t * 0.4) * 5, 270, 0.9, '#ffffff', '#e8d8d8', 0.85); c.restore(); K.at(c, 0, 0, {}, () => { K.shape(c, () => { c.moveTo(-10, 402); c.quadraticCurveTo(150, 376, 300, 392); c.quadraticCurveTo(430, 404, 580, 384); c.lineTo(580, 430); c.lineTo(-10, 430); }, '#6fae5e', null); }); }
  planted(c, home, 290, 366, 104); const n = folk.length, hop = (i) => Math.max(0, Math.sin(t * 5 + i * 1.3)) * 0.12; bus(c, 474, 420, t, [], { s: 1.05 }); truck(c, 92, 428, t, { s: 1.3 }); helicopter(c, 214 + Math.sin(t * 0.7) * 16, 318, t, ['captain']);
  const spots = Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.02 + (i + 0.5) / n * 0.96); return { x: 280 + Math.cos(a) * 232, y: 502 + Math.sin(a) * 58 }; }); spots.forEach((p, i) => { const q = K.clamp(k * 1.6 - i * 0.06); if (q > 0) K.stampPerson(c, folk[i], p.x + (1 - K.ease(q)) * (i < n / 2 ? -200 : 200), p.y, 66, { mood: 'glad', arm: i % 3 ? 'up' : 'wave', hop: hop(i) }); });
  fire(c, 280, 506, 1.15, t); K.stampPerson(c, mira, 176, 542, 86, { mood: 'glad', arm: 'up', hop: hop(3) }); K.stampPerson(c, 'nam', 386, 542, 80, { mood: 'glad', arm: 'up', hop: hop(6) }); if (pup) puppy(c, 446, 544, 50, t, { happy: true, flip: true });
}

// ---------------------------------------------------------------- the pictures of the idea cards (420 x 168)
export const lawn = (c, col = '#a4cf7c') => { if (P.scene(c, 'rescue_lawn', 0, 0, 420, 168)) return; c.fillStyle = col; c.fillRect(0, 0, 420, 168); for (let i = 0; i < 5; i++) K.oval(c, 40 + i * 90, 30 + (i % 2) * 90, 60, 22, K.lighter(col, 0.14), null); }, HALO = { halo: '#f6ffe8' };
/** A trodden way on the meadow of the small pictures. */
export const lane = (c, x0, y0, x1, y1) => { c.lineCap = 'round'; for (const [w, col] of [[19, 'rgba(120,90,40,.16)'], [16, '#cfae70'], [13, '#f2dca8']]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } const n = Math.hypot(x1 - x0, y1 - y0) / 11; for (let i = 1; i < n; i++) { const k = i / n, q = (K.chance(i * 3 + x0) - 0.5) * 9; K.oval(c, x0 + (x1 - x0) * k + (y1 === y0 ? 0 : q), y0 + (y1 - y0) * k + (y1 === y0 ? q : 0), 1.7, 1.1, '#d8bc80', null); } };
export const IDEAS = [
  (c, t) => { lawn(c, '#a4cf7c'); const h = Math.max(0, Math.sin(t * 5)) * 0.25; [['farmer', 'woman', 84, 'theirs', '#8a5a24'], ['ben', 'lily', 336, 'ours', '#145a28']].forEach(([a, b, x, s, col]) => { K.stampPerson(c, a, x - 20, 122, 62, { mood: 'glad', arm: 'wave' }); K.stampPerson(c, b, x + 20, 124, 58, { mood: 'glad' }); K.label(c, s, x, 148, 20, col, HALO); }); pet(c, { kind: 'dog', wear: 'hat' }, 178, 112, 62, { hop: h }); pet(c, { kind: 'dog', wear: 'scarf' }, 242, 112, 62, { hop: 0.25 - h, flip: true }); K.label(c, 'Whose?', 210, 32, 22, '#b81c08', HALO); K.arrow(c, 132, 88, 13, 'left'); K.arrow(c, 288, 88, 13, 'right'); },
  (c, t) => { lawn(c, '#a4cf7c'); lane(c, 70, 128, 350, 128); K.badge(c, '1', 96, 34, 15, C.orange); K.badge(c, '2', 336, 34, 15, C.good); crewMan(c, 'guard', 86, 122, 66, { arm: 'down', hop: Math.max(0, Math.sin(t * 4)) * 0.1 }); place(c, 'school', 336, 92, 78); K.stampPerson(c, 'ben', 318, 132, 40, { mood: 'calm', arm: 'wave' }); K.stampPerson(c, 'lily', 352, 134, 40, { mood: 'calm' }); const k = (t * 0.24) % 1; truck(c, 142 + k * 122, 134, t, { roll: k * 40, seats: [CREW.guard] }); K.label(c, 'first', 96, 152, 19, '#8a5a24', HALO); K.label(c, 'then', 336, 152, 19, '#145a28', HALO); },
  (c, t) => { if (!nightAt(c, 96, 140, 0.82, t)) { sky(c, 420, 168, '#141a38', '#4a2f52', '#a8503a'); stars(c, 16, 420, 70, t); volcano(c, 96, 140, 0.82, t, 1); ground(c, 136, '#3c5a4c', '#1c2e26'); } ashCloud(c, 206 + Math.sin(t * 0.8) * 12, 44, 0.86, t); place(c, 'school', 250, 112, 64); place(c, 'castle', 364, 110, 70); K.cross(c, 274, 82, 13); K.tick(c, 392, 76, 13); bus(c, 306 + Math.sin(t) * 7, 146, t, ['lily', 'ben', 'farmer'], { s: 0.86 }); K.arrow(c, 372, 140, 12, 'right'); },
];
