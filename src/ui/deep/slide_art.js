// (22/12, turn 142) The pictures of the deeper Snow Slide (the rules of play are in ui/deep/slide.js). The slope, the posts of a gate and the child on the
// sledge are those of the old game (ui/art/sky.js, which keeps most of them to itself): slopeBack, gatePost, sledgeRider and the things beside the run are copies.
// New: gates without words, everything that lies on the snow, the card with a sentence and its gap, the lift between two runs. Nothing here decides anything.
// What the levels 4-6 add (passengers, loads, the night, the Yeti) is in slide_art2.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { goOn } from '../art/shroom.js';
import { lump as heap } from '../art/sky.js';
import * as S from '../../core/deep/slide.js';
import { sayCard, hearAt, levelEnd, levelMask } from '../levels.js';
import * as L from './slide_art2.js';

const { C, INK, TEXT, clamp, ease, chance } = K, NAVY = '#1e3a5a';
const FAR = 540, CREST = 206, GROUND = 516, LANES = [130, 280, 430], JUMP = 235, UP = { x: 494, y: 402, w: 60, h: 54 }, DOWN = { x: 494, y: 462, w: 60, h: 54 };
/** Depth: d is the way still to go to the sledge. size(d) is 0.7 far off and 1 at the sledge, so signs can be read from the first moment. */
export const size = (d) => 1 / (1 + 0.4286 * Math.max(-400, d) / 500), groundY = (s) => GROUND - (1 - s) / 0.3 * 286; const loop = (v, n) => ((v % n) + n) % n;
export const RIDER = { ...K.LOOKS.nam, hat: 'beanie', hatCol: '#e5482f', top: '#2f7fc4', cut: 'short', hair: K.HAIR.chestnut };
/** A kept picture copied pixel for pixel: the quickest way for the big ones. */
const flat = (c, l, x = 0, y = 0) => { const k = c.canvas && c.canvas.width > 0 ? c.canvas.width / 560 : 1; c.imageSmoothingEnabled = false; l.draw(c, Math.round(x * k) / k, Math.round(y * k) / k); c.imageSmoothingEnabled = true; };
const PICS = new Map();
/** A finished picture that is kept: at most 60 of them. */
const pic = (id, w, h, fn, zoom = 1.1) => { let l = PICS.get(id); if (!l) { if (PICS.size > 60) PICS.clear(); l = K.layer(w, h, fn, zoom); PICS.set(id, l); } return l; };

// ---------------------------------------------------------------- from the old game
/** Everything that stands still: sky, mountains, the valley wood, the white slope with its two snow banks. light: the colours of a level of slide_art2.js. */
function slopeBack(c, light = null) {
  if (P.scene(c, light ? light.scene : 'slide_day')) return;      // (turn 150) made in Blender: tools/boards/scenes_sky.py
  const o = light || { sky: ['#6fb6e8', '#bfe2f5', '#ffe9d2'], sun: [470, 128, 20], far: '#a9bfde', near: '#8ba6cd' }; K.sky(c, 560, 230, ...o.sky); if (o.sun) K.sun(c, ...o.sun); if (o.night) L.nightSky(c);
  if (!o.night) { K.cloud(c, 60, 128, 0.9); K.cloud(c, 372, 122, 0.7); }
  K.mountains(c, 560, 212, 104, o.far, { n: 5, seed: 0.35 }); K.mountains(c, 640, 214, 70, o.near, { n: 4, seed: 1.7 });
  // the wood in the valley, two rows of small tops
  for (const [y, h, col] of [[212, 26, '#6f9fae'], [216, 20, '#4f8792']]) for (let i = 0; i < 48; i++) { const x = i * 12 + chance(i + h) * 8 - 4, k = h * (0.7 + chance(i * 3 + h) * 0.5); K.poly(c, [[x - k * 0.34, y], [x, y - k], [x + k * 0.34, y]], col, null); }
  // the slope beside the run, a little blue
  const bank = c.createLinearGradient(0, CREST, 0, 560); bank.addColorStop(0, '#dbeaf8'); bank.addColorStop(1, '#b9d5ee');
  K.shape(c, () => { c.moveTo(-4, CREST + 14); c.quadraticCurveTo(130, CREST - 10, 280, CREST - 4); c.quadraticCurveTo(430, CREST - 10, 564, CREST + 14); c.lineTo(564, 564); c.lineTo(-4, 564); }, bank, null);
  for (let i = 0; i < 18; i++) { const y = CREST + 22 + i * 19, side = i % 2 ? 1 : -1, x = 280 + side * (222 + chance(i) * 62); K.oval(c, x, y, 26 + chance(i + 9) * 34, 5 + i * 0.3, i % 3 ? '#edf6ff' : '#a9c9e6', null); }
  // the run itself
  const run = c.createLinearGradient(0, CREST, 0, 560); run.addColorStop(0, '#ffffff'); run.addColorStop(0.5, '#f4faff'); run.addColorStop(1, '#e2effb');
  const edge = () => { c.moveTo(112, CREST - 1); c.quadraticCurveTo(280, CREST - 10, 448, CREST - 1); c.lineTo(536, 564); c.lineTo(24, 564); };
  K.shape(c, edge, run, null);
  for (const k of [-1, 1]) { K.line(c, [[280 + k * 168, CREST], [280 + k * 256, 564]], '#9fc2e2', 5); K.line(c, [[280 + k * 171, CREST], [280 + k * 261, 564]], '#ffffff', 5); }
  // fine grooves of the snow machine, and the two borders of the lanes
  for (let i = -10; i <= 10; i++) { const k = i * 25; K.line(c, [[280 + k * 0.66, CREST + 4], [280 + k, GROUND + 40]], 'rgba(150,190,225,.22)', 1.6); }
  for (const k of [-75, 75]) K.line(c, [[280 + k * 0.67, CREST + 4], [280 + k * 1.05, 564]], 'rgba(120,170,215,.5)', 3);
  if (o.over) { c.fillStyle = o.over; c.fillRect(0, o.night ? 186 : 0, 560, 560); }
}
/** One post of a gate, 60 wide, its foot at (25, 178); the stripes are red or blue. */
function gatePost(c, blue) {
  P.want('b_slide'); K.oval(c, 28, 178, 20, 5, 'rgba(70,110,160,.28)', null); if (P.pic(c, blue ? 'sl_gate~blue' : 'sl_gate~red', 25, 178)) return;
  { const x = 25; K.oval(c, x + 3, 178, 20, 5, 'rgba(70,110,160,.28)', null);
    K.box(c, x - 5.5, 16, 11, 162, 3, '#b3743a', INK, 2.4); K.line(c, [[x + 2.4, 24], [x + 2.4, 170]], '#8c5628', 2.4);
    for (let q = 0; q < 3; q++) K.poly(c, [[x - 5.5, 118 + q * 16], [x + 5.5, 112 + q * 16], [x + 5.5, 119 + q * 16], [x - 5.5, 125 + q * 16]], blue ? '#3f8fd6' : '#e5482f', null);
    K.box(c, x - 5.5, 16, 11, 162, 3, null, INK, 2.4);
    K.puffs(c, [[x - 5, 176, 7], [x + 5, 177, 8], [x + 14, 180, 5], [x - 13, 180, 5]], '#ffffff', '#a9c9e6', 1.4); K.puffs(c, [[x - 4, 14, 5], [x + 3, 13, 6]], '#ffffff', INK, 1.6); }
}
/** The child on the sledge from behind, the snow under it at (0, 0), about 120 high. turn: the head and the coat turned to us. */
export function sledgeRider(c, { t = 0, turn = false, mood = 'happy', cheer = 0, wind = 1, snowy = false }) {
  P.want('b_slide'); if (P.pic(c, 'sl_sledge')) {
    const up = cheer >= 0.5, wave = up ? Math.sin(t * 14) * 0.05 : 0;
    K.at(c, 0, -10, { s: 0.94, r: wave }, () => {
      K.at(c, 9, -58, { r: Math.sin(t * 13) * 0.16 * wind - 0.08, sx: 0.8 + 0.2 * Math.min(1, wind) }, () => P.pic(c, 'sl_tail'));
      if (turn) { P.pic(c, up ? 'sl_front~up' : 'sl_front'); K.at(c, 0, -78, { r: Math.sin(t * 5) * 0.05 }, () => K.face(c, RIDER, 0, 0, 22, { mood, t, back: false })); } else P.pic(c, up ? 'sl_rider~up' : 'sl_rider');
      if (snowy) { K.puffs(c, [[-9, -100, 6], [1, -103, 7], [10, -99, 5]], '#ffffff', null); K.puffs(c, [[-17, -56, 5], [18, -52, 5]], '#ffffff', null); }
    }); return; }
  const flap = Math.sin(t * 13) * 4 * wind, col = RIDER.top, dk = K.darker(col, 0.25);
  for (const k of [-1, 1]) K.limb(c, [[k * 38, 3], [k * 33, -24], [k * 31, -42], [k * 26, -49], [k * 20, -47]], 5.4, C.red);
  for (let i = 0; i < 4; i++) { const y = -32 + i * 9.4, w = 28.5 + i * 2.6; K.box(c, -w, y, w * 2, 8.6, 3, i % 2 ? '#d99a52' : '#eab56e', INK, 2.2); for (const k of [-1, 1]) K.oval(c, k * (w - 5), y + 4.3, 1.4, 1.4, C.dark, null); }
  K.at(c, 0, -10, { s: 0.94 }, () => {
    for (const k of [-1, 1]) { K.limb(c, [[k * 10, -18], [k * 19, -28]], 11, '#3d4a78'); K.oval(c, k * 22, -33, 6.4, 7.6, '#6e3f26'); }
    // the ends of the scarf in the wind
    K.limb(c, [[8, -58], [22, -60 + flap * 0.4], [35, -56 + flap]], 7, C.yellow, INK, 2.2); K.limb(c, [[8, -58], [20, -53 + flap * 0.3], [30, -45 + flap * 0.8]], 6.4, C.orange, INK, 2.2);
    const arm = (k) => { const up = cheer, hx = k * (29 + 4 * up), hy = -30 - 56 * up + (up ? Math.sin(t * 14 + k) * 3 : 0); K.limb(c, [[k * 15, -52], [k * (27 + 1 * up), -45 - 13 * up], [hx, hy]], 10, col); K.oval(c, hx, hy, 6.6, 6.6, C.red); };
    if (cheer < 0.5) { arm(-1); arm(1); }
    const body = () => { c.moveTo(-12, -60); c.lineTo(12, -60); c.quadraticCurveTo(21, -52, 22, -34); c.quadraticCurveTo(25, -18, 20, -9); c.quadraticCurveTo(0, -3, -20, -9); c.quadraticCurveTo(-25, -18, -22, -34); c.quadraticCurveTo(-21, -52, -12, -60); };
    K.shape(c, body, col); K.inside(c, body, () => { c.fillStyle = '#ffffff'; c.fillRect(-30, -37, 60, 6); c.fillStyle = C.red; c.fillRect(-30, -31, 60, 3.4); c.fillStyle = 'rgba(20,30,70,.18)'; c.beginPath(); c.moveTo(9, -62); c.quadraticCurveTo(16, -34, 10, -4); c.lineTo(30, -4); c.lineTo(30, -62); c.fill(); K.bend(c, [-26, -12], [0, -6], [26, -12], dk, 3); if (turn) K.line(c, [[0, -58], [0, -6]], dk, 2.4); });
    K.shape(c, body, null); if (cheer >= 0.5) { arm(-1); arm(1); }
    if (turn) K.at(c, 0, -78, { r: Math.sin(t * 5) * 0.05 }, () => K.face(c, RIDER, 0, 0, 22, { mood, t, back: false }));
    else {
      K.shape(c, () => { c.moveTo(-16, -74); c.quadraticCurveTo(-15, -57, 0, -55); c.quadraticCurveTo(15, -57, 16, -74); }, RIDER.skin, INK, 2.2);
      for (const k of [-1, 1]) { K.oval(c, k * 21, -74, 4.8, 6.2, RIDER.skin, INK, 2.2); K.arc(c, k * 21.4, -74, 2.2, k > 0 ? -1.4 : 1.7, k > 0 ? 1.4 : 4.6, K.darker(RIDER.skin, 0.25), 1.4); }
      const hair = () => { c.moveTo(-20, -84); c.quadraticCurveTo(-20, -72, -16, -64); c.lineTo(-11, -68); c.lineTo(-7, -61.5); c.lineTo(-2, -67); c.lineTo(3, -61.5); c.lineTo(8, -67.5); c.lineTo(13, -62.5); c.quadraticCurveTo(20, -72, 20, -84); }; K.shape(c, hair, RIDER.hair, INK, 2.2);
      for (const x of [-11, -3, 5, 12]) K.bend(c, [x, -76], [x - 1, -73], [x * 0.9, -70], K.lighter(RIDER.hair, 0.3), 2);
      K.shape(c, () => { c.moveTo(-22, -80); c.bezierCurveTo(-24, -110, 24, -110, 22, -80); }, RIDER.hatCol); K.bend(c, [-13, -86], [-13, -99], [-3, -103], '#ff8a70', 3); K.box(c, -24, -86, 48, 11, 5.5, '#fff6e2', INK, 2.3); for (const x of [-14, -5, 4, 13]) K.line(c, [[x, -83], [x, -78]], '#d8c8a8', 2);
      K.oval(c, 0, -107, 7.4, 7.4, '#fff6e2', INK, 2.3);
    }
    K.limb(c, [[-13, -56], [0, -52], [13, -56]], 7.4, C.yellow, INK, 2.2);
    if (snowy) { K.puffs(c, [[-9, -100, 6], [1, -103, 7], [10, -99, 5]], '#ffffff', '#9fc2e2', 1.4); K.puffs(c, [[-17, -56, 5], [18, -52, 5]], '#ffffff', '#9fc2e2', 1.4); }
  });
}
/** One thing beside the run: number n of the endless row. */
const ROW = 60, KINDS = ['snowpine', 'snowpine', 'pine', 'snowpine', 'snowman', 'snowpine', 'pine', 'rock'];
/** Pictures of these things in close frames and in two sizes (h = 60 and 130), so that little has to be copied and scaled. */
const sidePictures = (night = false) => Object.fromEntries([...new Set(KINDS)].map((kind) => [kind, [60, 130].map((h) => { const wide = /pine/.test(kind) ? 0.76 : 1.2; return { h, wide, l: K.layer(h * wide, h * 1.16, (c) => { K.item(c, kind, h * wide / 2, h * 0.65, h); if (night) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(20,30,96,.46)'; c.fillRect(0, 0, h * wide, h * 1.16); c.globalCompositeOperation = 'source-over'; } }) }; })]));


// ---------------------------------------------------------------- gates
/** One board with its word: 164 x 100, the board in the middle. */
function signBoard(c, s, state) {
  const [fill, dark, ink] = state === 'right' ? ['#bff0c4', '#2a8a3e', '#12491f'] : state === 'wrong' ? ['#ffcdbb', '#c0442a', '#6e1c0e'] : ['#ffe2a6', '#c98d47', TEXT];
  if (P.pic(c, 'sl_board~sign', 82, 52, 1, { col: fill, edge: dark })) { K.para(c, s, 16, 23, 132, 60, { max: 25, min: 21, col: ink }); return; }
  for (const x of [26, 138]) K.line(c, [[x, 10], [x, 24]], '#7a5030', 3.4); K.box(c, 9, 23, 146, 68, 7, 'rgba(60,40,20,.25)', null); K.box(c, 9, 18, 146, 68, 7, fill, INK, 2.8);
  if (!state) { K.line(c, [[17, 34], [30, 34]], '#f0c67e', 2); K.line(c, [[134, 70], [148, 70]], '#f0c67e', 2); } K.box(c, 13, 22, 138, 60, 5, null, dark, 1.6); K.para(c, s, 16, 22, 132, 60, { max: 25, min: 21, col: ink });
  K.shape(c, () => { c.moveTo(7, 21); c.quadraticCurveTo(5, 11, 18, 12); c.quadraticCurveTo(44, 7, 72, 11); c.quadraticCurveTo(110, 6, 144, 11); c.quadraticCurveTo(159, 11, 157, 21); c.quadraticCurveTo(149, 27, 140, 20); c.quadraticCurveTo(110, 25, 92, 19); c.quadraticCurveTo(60, 25, 42, 20); c.quadraticCurveTo(22, 28, 7, 21); }, '#ffffff', INK, 1.8);
}
const WIDE = [62, 96, 134], HIGH = [80, 116, 152], PAINT = { red: ['#e5482f', '#b8301c'], blue: ['#3f8fd6', '#24639e'], yellow: ['#ffcf3a', '#d69a14'] };
/** A gate without a word in a box 164 x 212, its feet at (82, 200): height, width and colour; the plate shows its age, the flags are counted. */
function pictureArch(c, m) {
  const w = WIDE[m.w], h = HIGH[m.h], old = m.age >= 50 ? 2 : m.age >= 10 ? 1 : 0, [col0, dk0] = PAINT[m.colour], worn = [0, 0.08, 0.2][old], col = K.mix(col0, '#9a8f86', worn), dk = K.mix(dk0, '#6a625c', worn), x0 = 82 - w / 2, top = 200 - h;
  for (let i = 0; i < m.flags; i++) { const x = 82 + (i - (m.flags - 1) / 2) * Math.min(19, (w - 4) / Math.max(1, m.flags - 1)), y = top - 1; K.line(c, [[x, y], [x, y - 29]], INK, 2.6); K.poly(c, [[x, y - 30], [x + 15, y - 22.5], [x, y - 15]], '#62c04e', INK, 1.8); }
  const real = P.has('sl_post_72'); if (real) { for (const k of [0, 1]) { const x = x0 + k * (w - 13) + 6.5; K.oval(c, x + 3, 200, 15, 4.5, 'rgba(70,110,160,.28)', null); P.pic(c, `sl_post_${h - 8}`, x, 200, 1, { col }); } P.pic(c, `sl_beam_${w + 14}`, 82, top + 9.5, 1, { col }); }
  else { for (const k of [0, 1]) { const x = x0 + k * (w - 13); K.oval(c, x + 8, 200, 15, 4.5, 'rgba(70,110,160,.28)', null); K.box(c, x, top + 8, 13, h - 8, 2.5, col, INK, 2.4); K.box(c, x + 8, top + 10, 4, h - 13, 1, dk, null); for (let y = top + 34; y < 190; y += 24) K.box(c, x + 1.2, y, 10.6, 8, 1, old ? '#e8e2d8' : '#ffffff', null); }
  K.box(c, x0 - 7, top, w + 14, 19, 4, col, INK, 2.6); K.box(c, x0 - 5, top + 13, w + 10, 5, 2, dk, null); }
  if (old === 0) { K.line(c, [[x0, top + 4.5], [x0 + w * 0.5, top + 4.5]], 'rgba(255,255,255,.85)', 2.6); K.star(c, x0 + w + 1, top + 3, 7, '#ffffff', '#e8b428', 1.4, 4, 0.3); }
  if (old === 2) {      // cracks, moss, a crooked nail, icicles
    for (const [a, b] of [[0.18, 4], [0.66, 3]]) K.line(c, [[x0 + w * a, top + b], [x0 + w * a + 5, top + b + 6], [x0 + w * a + 1, top + b + 12]], INK, 1.8); K.line(c, [[x0 + 3, 150], [x0 + 9, 158], [x0 + 5, 168]], INK, 1.8); K.line(c, [[x0 + w - 4, 128], [x0 + w - 10, 138], [x0 + w - 5, 147]], INK, 1.8);
    for (const x of [x0 + 1, x0 + w - 3, x0 + w * 0.42]) K.puffs(c, [[x - 3, top + 1, 4], [x + 3, top + 2, 3.4]], '#7da05a', '#4e6e34', 1.2); for (let i = 0; i < Math.floor(w / 15); i++) { const x = x0 + 14 + i * 15; if (Math.abs(x - 82) > 28) K.poly(c, [[x - 3, top + 19], [x + 3, top + 19], [x, top + 29 + (i % 2) * 5]], '#dff2ff', '#7ab0d4', 1.2); }
  } else if (old === 1) K.puffs(c, [[x0 + 2, top + 1, 4], [x0 + 9, top, 5], [x0 + 16, top + 1, 3.6]], '#ffffff', '#9fc2e2', 1.2);
  if (!real) for (const k of [0, 1]) K.puffs(c, [[x0 + k * (w - 13), 199, 6], [x0 + k * (w - 13) + 9, 200, 7]], '#ffffff', '#a9c9e6', 1.3);
  for (const k of [-1, 1]) K.line(c, [[82 + k * 13, top + 18], [82 + k * 13, top + 27]], INK, 2.2); K.box(c, 82 - 24, top + 26, 48, 33, 7, '#fff8e4', INK, 2.4); K.label(c, String(m.age), 82, top + 43.5, 25, TEXT);
}
const archPic = (m) => pic(`g|${m.colour}|${m.h}|${m.w}|${m.age}|${m.flags}`, 164, 212, (c) => pictureArch(c, m), 1.15);

// ---------------------------------------------------------------- things on the snow
const TALL = { rock: 66, pine: 118, snowman: 88, log: 86 }, THING = { rock: 'rock', pine: 'snowpine', snowman: 'snowman', log: 'log' };
const thing = (c, kind, x, y, s, a) => { const z = TALL[kind]; K.oval(c, x, y + 1, z * 0.42 * s, 6 * s, 'rgba(60,100,150,.28)', null); K.stamp(c, THING[kind], x, y - z * 0.43 * s, z, { s, a }); };
/** A penguin that walks across. (x, y) its feet, h high. */
export function penguin(c, x, y, h, t, dir = 1, oh = false) {
  const w = Math.sin(t * 9); K.oval(c, x, y + 1, h * 0.32, h * 0.07, 'rgba(60,100,150,.3)', null); K.at(c, x, y, { s: h / 100, r: w * 0.09 }, () => {
    P.want('b_slide'); if (P.has('sl_penguin')) { for (const k of [-1, 1]) P.pic(c, 'sl_foot', k * 12 + dir * 3, -5 - Math.max(0, w * k) * 7); K.at(c, 0, 0, { flip: dir < 0 }, () => P.pic(c, oh ? 'sl_penguin~oh' : 'sl_penguin')); return; }
    for (const k of [-1, 1]) K.oval(c, k * 13, -3 - Math.max(0, w * k) * 6, 11, 5, '#f6a02c'); for (const k of [-1, 1]) K.oval(c, k * 29, -40, 7, 22, '#26344e', INK, 2.6, k * (-0.3 - (oh ? 0.8 : Math.abs(w) * 0.2)));
    K.oval(c, 0, -46, 29, 43, '#2f4060', INK, 2.8); K.oval(c, dir * 3, -36, 20, 31, '#fffaf0', null); K.oval(c, dir * 3, -68, 18, 14, '#fffaf0', null); for (const k of [-1, 1]) { K.oval(c, dir * 4 + k * 7, -70, oh ? 4 : 3, oh ? 5 : 3.8, '#1c2436', null); K.oval(c, dir * 4 + k * 12, -61, 3.4, 2.2, 'rgba(240,120,140,.5)', null); } K.poly(c, [[dir * 4 - 5, -63], [dir * 4 + 5, -63], [dir * 5, -54]], '#f6a02c', INK, 2);
    K.limb(c, [[-19, -52], [0, -47], [19, -52]], 7, C.red, INK, 2.2); K.limb(c, [[12, -50], [18, -34]], 7, C.red, INK, 2.2);
  });
}
/** A ramp of snow with arrows, its edge at (0, 0), 96 wide. */
const rampPic = () => pic('ramp', 150, 84, (c) => { K.oval(c, 75, 72, 62, 8, 'rgba(60,100,150,.3)', null); if (P.pic(c, 'sl_ramp', 75, 66)) return; K.poly(c, [[14, 74], [26, 22], [124, 22], [136, 74]], '#dcefff', '#3a6a9a', 2.8); K.poly(c, [[26, 22], [124, 22], [124, 34], [26, 34]], '#5aa8e0', '#3a6a9a', 2.4); for (const y of [44, 57]) K.poly(c, [[75, y - 6], [97, y + 6], [90, y + 11], [75, y + 3], [60, y + 11], [53, y + 6]], C.orange, INK, 1.8); K.puffs(c, [[22, 72, 7], [12, 74, 5], [128, 72, 7], [139, 74, 5]], '#ffffff', '#a9c9e6', 1.3); });
/** Ice across the whole run between two depths. */
function icePatch(c, d0, d1, t) {
  if (d0 > FAR || d1 < -90) return; const a = clamp(d0, -90, FAR), b = clamp(d1, -90, FAR), s0 = size(a), s1 = size(b), y0 = Math.min(560, groundY(s0)), y1 = groundY(s1); if (y0 - y1 < 2) return; const e = (s, k) => 280 + k * 238 * s;
  // the edge is soft like melted snow; its waves belong to the ice, so they come nearer together with it
  const long = d1 - d0, at = (d, k) => { const s = size(clamp(d, -90, FAR)); return [280 + k * 238 * s, Math.min(566, groundY(s)), s]; }, rim = [];
  for (let i = 0; i <= 8; i++) { const [x, y, s] = at(d0 + 9 * Math.sin(i * 2.3) * (d0 > -80 ? 1 : 0), -1 + i / 4); rim.push([x, y, s]); }
  for (let i = 1; i < 6; i++) rim.push(at(d0 + long * i / 6, 1.0 + 0.045 * Math.sin(i * 2.7))); for (let i = 0; i <= 8; i++) rim.push(at(d1 + 11 * Math.sin(i * 1.9 + 1), 1 - i / 4)); for (let i = 5; i > 0; i--) rim.push(at(d0 + long * i / 6, -1.0 - 0.045 * Math.sin(i * 3.1)));
  const round = () => { rim.forEach(([x, y], i) => { const n = rim[(i + 1) % rim.length], m = [(x + n[0]) / 2, (y + n[1]) / 2]; if (i) c.quadraticCurveTo(x, y, m[0], m[1]); else c.moveTo(m[0], m[1]); }); const n = rim[1]; c.quadraticCurveTo(rim[0][0], rim[0][1], (rim[0][0] + n[0]) / 2, (rim[0][1] + n[1]) / 2); c.closePath(); };
  const deep = c.createLinearGradient(0, y1, 0, y0); deep.addColorStop(0, '#d3f0fb'); deep.addColorStop(0.45, '#9bd7f2'); deep.addColorStop(1, '#6bbbe6'); c.lineJoin = 'round'; c.beginPath(); round(); c.fillStyle = deep; c.fill();
  K.inside(c, round, () => {
    c.fillStyle = 'rgba(255,255,255,.3)'; for (const [k, w] of [[-0.62, 0.2], [-0.3, 0.07], [0.34, 0.26]]) { const [xa, ya] = at(d0, k), [xb, yb] = at(d1, k + 0.24), wa = 238 * s0 * w, wb = 238 * s1 * w; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xa + wa, ya); c.lineTo(xb + wb, yb); c.lineTo(xb, yb); c.fill(); }
    for (let i = 0; i < 4; i++) { const [x, y, s] = at(d0 + long * (0.2 + i * 0.2), -0.7 + chance(i + 5) * 1.3); K.line(c, [[x, y], [x + 17 * s, y - 5 * s], [x + 25 * s, y - 1 * s], [x + 44 * s, y - 8 * s]], 'rgba(240,252,255,.85)', 1.5 * s); K.line(c, [[x + 17 * s, y - 5 * s], [x + 20 * s, y - 13 * s]], 'rgba(240,252,255,.85)', 1.3 * s); }
    c.beginPath(); round(); c.strokeStyle = 'rgba(56,132,186,.5)'; c.lineWidth = 9 * s0; c.stroke();
  });
  c.beginPath(); round(); c.strokeStyle = '#fbfeff'; c.lineWidth = 6.5 * (s0 + s1) / 2; c.stroke();
  for (let i = 0; i < 4; i++) { const k = -0.75 + i * 0.5, [x, y, s] = at(d0 + long * (0.25 + chance(i + 3) * 0.5), k), q = Math.sin(t * 2.6 + i * 2.1); if (q > 0) K.star(c, x, y, 9 * q * s, '#ffffff', null, 0, 4, 0.22); }
}
/** A small heap of snow in the colours of the hour. */
const lump = (level) => pic('lump' + level, 60, 26, (c) => heap(c, ...(LUMP[level] || LUMP[1])), 1.2);
const LUMP = { 1: ['#ffffff', '#b8d2ec'], 4: ['#fff8ee', '#c9bbe4'], 5: ['#fbfdff', '#b3c9de'], 6: ['#c9d4fb', '#7684cc'] };
/** The colours of the small lines in the snow that show the speed: a soft shade and a light one. */
const SPARK = { 1: ['rgba(150,186,222,.6)', '#ffffff'], 4: ['rgba(168,150,212,.5)', '#fff6e6'], 5: ['rgba(140,172,202,.55)', '#ffffff'], 6: ['rgba(82,98,178,.6)', '#d3dcff'] };
/** The snowman a child becomes who takes the wrong gate: her hat is on top. */
function snowed(c, t, k) {
  K.at(c, 0, 0, { s: K.pop(clamp(k)) || 0.01, r: Math.sin(t * 17) * 0.035 }, () => {
    K.oval(c, 0, 0, 46, 9, 'rgba(60,100,150,.3)', null); if (P.pic(c, 'sl_snowed')) return; K.puffs(c, [[-26, -10, 20], [0, -12, 26], [27, -10, 19], [-12, -28, 20], [14, -28, 20]], '#ffffff', '#7a9cc0', 2.6); K.oval(c, 0, -62, 25, 23, '#ffffff', '#7a9cc0', 2.6);
    for (const q of [-1, 1]) { K.oval(c, q * 9, -66, 4, 4.8, '#2a2020', null); K.oval(c, q * 9 + 1, -68, 1.3, 1.5, '#ffffff', null); K.oval(c, q * 15, -57, 4, 2.6, 'rgba(240,120,130,.45)', null); K.limb(c, [[q * 24, -34], [q * 42, -44 - Math.sin(t * 8 + q) * 5]], 7, RIDER.top, INK, 2.2); K.oval(c, q * 43, -46 - Math.sin(t * 8 + q) * 5, 6, 6, C.red); } K.arc(c, 0, -49, 5, Math.PI + 0.4, -0.4, INK, 2.4);
    K.shape(c, () => { c.moveTo(-22, -74); c.bezierCurveTo(-22, -104, 22, -104, 22, -74); }, RIDER.hatCol); K.box(c, -24, -80, 48, 11, 5.5, '#fff6e2', INK, 2.3); K.oval(c, 0, -101, 7, 7, '#fff6e2', INK, 2.3);
  });
}

// ---------------------------------------------------------------- the card with the sentence
/** The sentence with its gap. fill: the word that stands in the gap after the gate. marks: words that decided ('glow') or that help ('line'). */
function sentence(c, s, x, y, w, h, { fill = '', good = true, marks = [], style = 'glow', max = 22, min = 16 } = {}) {
  const hot = []; for (const m of marks) { const i = m ? s.toLowerCase().indexOf(m.toLowerCase()) : -1; if (i >= 0) hot.push([i, i + m.length]); }
  let px = max, rows, sp, wide; const lay = (px, w) => { c.font = `800 ${px}px sans-serif`; sp = c.measureText(' ').width; const gap = px * 3.6; wide = (tk) => { const k = tk.indexOf('___'); return k < 0 ? c.measureText(tk).width : (fill ? c.measureText(fill).width + 16 : gap) + c.measureText(tk.slice(k + 3)).width + 2; }; const rows = [[]]; let u = 0, at = 0; for (const tk of s.split(' ')) { const n = wide(tk); if (u && u + n > w) { rows.push([]); u = 0; } rows[rows.length - 1].push({ tk, u, n, at }); u += n + sp; at += tk.length + 1; } return rows; };
  for (; ; px--) { rows = lay(px, w); if (px <= min || rows.length * px * 1.3 <= h) break; } if (rows.length > 1) for (let q = w - 20; q > w * 0.5; q -= 20) { const r = lay(px, q); if (r.length > rows.length) break; rows = r; }      // lines of about the same length, no lonely last word
  const gapY = px * 1.3; rows.forEach((r, i) => { const last = r[r.length - 1], x0 = x + (w - last.u - last.n) / 2, yy = y + h / 2 + (i - (rows.length - 1) / 2) * gapY;
    for (const [a, b] of hot) { const list = r.filter((o) => o.at < b && o.at + o.tk.length > a); if (!list.length) continue; c.font = `800 ${px}px sans-serif`; const f = list[0], l = list[list.length - 1], u0 = f.u + (f.tk.includes('___') ? 0 : c.measureText(f.tk.slice(0, Math.max(0, a - f.at))).width), u1 = l.u + (l.tk.includes('___') ? l.n : c.measureText(l.tk.slice(0, b - l.at)).width); if (style === 'line') K.line(c, [[x0 + u0, yy + px * 0.62], [x0 + u1, yy + px * 0.62]], C.orange, 3.4); else K.box(c, x0 + u0 - 3, yy - px * 0.64, u1 - u0 + 6, px * 1.24, 5, '#ffe36e', '#e0a820', 1.6); }
    for (const { tk, u, n } of r) { const k = tk.indexOf('___'); if (k < 0) { K.label(c, tk, x0 + u, yy, px, NAVY, { align: 'left' }); continue; } const end = tk.slice(k + 3); c.font = `800 ${px}px sans-serif`; const q = n - c.measureText(end).width - 2;
      if (fill) { K.box(c, x0 + u, yy - px * 0.66, q, px * 1.28, 7, good ? '#c9f2cc' : '#e2f6dc', '#2a8a3e', 2.2); K.label(c, fill, x0 + u + q / 2, yy, px, '#12491f'); } else { K.box(c, x0 + u, yy - px * 0.62, q, px * 1.22, 7, '#ffffff', '#3a78a8', 2.2); K.line(c, [[x0 + u + 9, yy + px * 0.34], [x0 + u + q - 9, yy + px * 0.34]], '#8ab6d8', 2.6); } if (end) K.label(c, end, x0 + u + q + 2, yy, px, NAVY, { align: 'left' }); } });
}
const pill = (c, s, x, y, col = '#3a78a8', px = 16) => { c.font = `800 ${px}px sans-serif`; const w = c.measureText(s).width + 26; K.box(c, x - w / 2, y - 12.5, w, 25, 12.5, col, '#ffffff', 2); K.label(c, s, x, y + 0.5, px, '#ffffff'); };

// ---------------------------------------------------------------- the painter
export function painter(g) {
  P.want('b_slide');
  const light = L.LIGHT[g.level] || null, late = g.level > 3, night = !!(light && light.night), back = K.layer(560, 560, (c) => slopeBack(c, light)), posts = [false, true].map((blue) => K.layer(60, 190, (c) => gatePost(c, blue))), row = sidePictures(night), fx = new K.Fx(), A = { last: null, seen: 0, lean: 0, beat: 0, spray: 0, cheer: 0, hintN: 0, hintQ: null, run: 0, paper: '', ev: 0 };
  const paper = K.layer(560, 112, (c) => { const p = A.p; if (!p) return; K.card(c, 14, 8, 532, 86, { tone: p.tone || 'sky' }); sentence(c, p.s, 26, 12, 440, 78, p.o); if (p.tag) pill(c, p.tag, 280, 96, p.tagCol); });
  const signs = [0, 1, 2].map((i) => K.layer(164, 100, (c) => { if (A.sq) signBoard(c, A.sq.signs[i], A.st[i]); }, 1.2));
  const trails = [0, 1, 2].map((i) => K.layer(160, 122, (c) => { if (A.sq && A.sq.paths) L.trailSign(c, A.sq, i, A.st[i], A.st[i] === 'wrong' ? A.sq.why(i).fact : ''); }, 1.15)), arches = [0, 1, 2].map((i) => K.layer(176, 262, (c) => { const q = A.sq; if (q && q.load) L.loadArch(c, q.gates[i], A.st[i], A.st[i] === 'wrong' ? ['h', 'w', 'kg'].filter((k) => q.gates[i][k] < q.load[k]) : []); }, 1.1));
  const at = (x, s) => 280 + (x - 280) * s, need = (id, p) => { if (A.paper !== id) { A.paper = id; A.p = p; paper.redraw(); } };
  /** Reads what has happened since the last picture. */
  function news(t) {
    const x = g.x; for (const e of g.events.splice(0)) {
      if (e.what === 'gem' || e.what === 'air') { const y = e.what === 'air' ? 400 : 492; fx.sparkle(x, y, 6, 30, '#bfeaff'); fx.word(`+${e.n}`, x + 40, y - 20, '#14618a', 20); } else if (e.what === 'crash') { fx.puff(x, 505, 14, '#ffffff', 100); fx.splash(x, 505, 12, '#ffffff', 1.1); if (e.lost) { fx.word(`−${e.lost}`, x + 44, 440, C.bad, 22); for (let i = 0; i < 5; i++) fx.add({ kind: 'spark', x, y: 490, vx: (i - 2) * 60, vy: -90 - i * 8, g: 300, life: 0.8, r: 7, col: '#7ad0f4', spin: 5 }); } }
      else if (e.what === 'right') { A.cheer = 1; for (const k of [-1, 1]) fx.sparkle(LANES[e.lane] + k * 60, 470, 7, 40, '#ffc93a'); if (e.gain) fx.word(`+${e.gain}`, x + 52, 452, '#1f7a36', 25); } else if (e.what === 'wrong') { fx.puff(x, 500, 18, '#ffffff', 120); fx.splash(x, 500, 16, '#ffffff', 1.2); if (e.heart) A.beat = 0.001; } else if (e.what === 'jump') fx.puff(x, 520, 8, '#ffffff', 60); else if (e.what === 'slide') { for (let i = 0; i < 6; i++) fx.add({ kind: 'spark', x: x - e.dir * i * 8, y: 530, vx: -e.dir * 50, vy: -20, life: 0.4, r: 5, col: '#ffffff', spin: 3 }); } else if (e.what === 'run' || e.what === 'home') A.run = 2.4;
      else if (e.what === 'on') { A.on = 0; A.pax = e.who; A.sad = 0; if (e.guest) (g.guests = g.guests || []).push(A.pax); } else if (e.what === 'off') { A.bye = { who: e.who, ok: e.ok, x, t: 0 }; if (e.ok) fx.love(x, 430, 4); } else if (e.what === 'speed') { if (e.ok) { fx.love(x, 430, 5); fx.word(`+${e.gain}`, x + 52, 440, '#1f7a36', 22); } } else if (e.what === 'asked') fx.word(`+${e.gain}`, 470, 340, '#1f7a36', 26); else if (e.what === 'question') { A.q0 = 0; fx.puff(280, 300, 14, '#ffffff', 90); }
      if (e.what === 'wrong') { A.sad = 1; if (g.load) for (let i = 0; i < 7; i++) fx.add({ kind: 'paper', x, y: 470, vx: (i - 3) * 50, vy: -150 - (i % 3) * 40, g: 420, life: 1.1, r: 8, spin: 6 + i, col: '#d3924c' }); } if (e.what === 'right') A.sad = 0; if (e.what === 'gate' && g.load) A.cloth = 0;
    }
  }
  function beside(c, from, to) {
    const n0 = Math.floor((g.pos - 90) / ROW), n1 = Math.ceil((g.pos + FAR) / ROW);
    for (let n = n1; n >= n0; n--) { const d = n * ROW - g.pos; if (d < -90 || d > FAR || d < from || d >= to) continue; const y = groundY(size(d)), k = (y - CREST) / (560 - CREST), side = n % 2 ? 1 : -1, kind = KINDS[Math.floor(chance(n) * KINDS.length)], h = (34 + 104 * k) * (/pine/.test(kind) ? 0.95 + chance(n + 50) * 0.35 : 0.62), x = 280 + side * (206 + 96 * k + chance(n + 7) * 34), q = row[kind][h > 76 ? 1 : 0], z = h / q.h, w = h * q.wide; if (x + w / 2 < 0 || x - w / 2 > 560) continue; c.globalAlpha = clamp((FAR - d) / 50); q.l.draw(c, x - w / 2, y - h * 1.1, z); } c.globalAlpha = 1;
  }
  /** The gate at depth d. p: how it was passed (null while it comes). */
  function gate(c, q, d, p, t) {
    if (d < -86) return; const s = size(d), y = groundY(s), a = Math.min(clamp((GATE_IN - d) / 34), clamp((90 + d) / 70)), shown = p ? p.i : -1, st = [0, 1, 2].map((i) => (!p ? '' : i === q.a ? 'right' : i === p.i ? 'wrong' : '')), u = p ? A.pt : 0; if (a <= 0) return;
    if (q.signs) { if (A.sq !== q || A.st.join() !== st.join()) { A.sq = q; A.st = st; for (const l of signs) l.redraw(); } K.at(c, 280, y, { a }, () => { for (let i = 0; i < 4; i++) posts[i % 2].draw(c, (i * 150 - 250) * s, -178 * s, s); }); }
    if ((q.paths || q.load) && (A.sq !== q || A.st.join() !== st.join())) { A.sq = q; A.st = st; for (const l of q.paths ? trails : arches) l.redraw(); } if (q.paths) K.at(c, 280, y, { a }, () => { for (let i = 0; i < 4; i++) posts[i % 2].draw(c, (i * 150 - 250) * s, -178 * s, s); });
    for (let i = 0; i < 3; i++) {
      const x = at(LANES[i], s), swing = st[i] === 'wrong' ? 0.09 + Math.sin(u * 9) * 0.12 * Math.exp(-u * 2) : q.signs ? Math.sin(t * 2.2 + i * 2) * 0.012 : 0, mine = g.phase === 'gate' && i === g.lane;
      if (mine) K.oval(c, x, y + 4 * s, 66 * s, 11 * s, 'rgba(255,214,70,.55)', null); if (st[i] === 'right' && !p.ok) K.oval(c, x, y + 4 * s, 68 * s, 13 * s, 'rgba(120,220,120,.7)', null);
      if (q.signs) K.at(c, x, y - 158 * s, { r: swing, a }, () => { signs[i].draw(c, -82 * s, -10 * s, s); if (st[i]) (st[i] === 'right' ? K.tick : K.cross)(c, 66 * s, 10 * s, 14, true, clamp(u / 0.25)); });
      else if (q.paths) K.at(c, x, y - 168 * s, { r: swing, a }, () => { trails[i].draw(c, -80 * s, -8 * s, s); if (st[i]) (st[i] === 'right' ? K.tick : K.cross)(c, 66 * s, 2 * s, 15, true, clamp(u / 0.25)); });
      else if (q.load) K.at(c, x, y, { a, r: swing * 0.4 }, () => { arches[i].draw(c, -88 * s, -250 * s, s); if (st[i]) (st[i] === 'right' ? K.tick : K.cross)(c, 50 * s, (-q.gates[i].h * L.M - 88) * s, 15, true, clamp(u / 0.25)); });
      else K.at(c, x, y, { a, r: swing * 0.6 }, () => { const m = q.gates[i]; archPic(m).draw(c, -82 * s, -200 * s, s); if (st[i]) (st[i] === 'right' ? K.tick : K.cross)(c, (WIDE[m.w] / 2 + 4) * s, (-HIGH[m.h] - 4) * s, 15, true, clamp(u / 0.25)); });
    }
  }
  function drawItem(c, x, t) {
    const d = x.at - g.pos; if (d > FAR || d < -80 || (x.gone && x.kind !== 'ramp')) return; const s = size(d), y = groundY(s), X = at(x.x, s), a = Math.min(clamp((FAR - d) / 60), clamp((80 + d) / 60)); c.globalAlpha = a;
    if (x.kind === 'crystal') { K.oval(c, X, y + 1, 15 * s, 4 * s, 'rgba(60,100,150,.25)', null); K.stamp(c, 'gem', X, y - (24 + Math.sin(t * 4 + x.at) * 4) * s, 42, { s, a, r: Math.sin(t * 2 + x.at) * 0.12, look: g.pace ? { col: '#f6b83a' } : { col: '#4ab8ee' } }); }
    else if (x.kind === 'air') { for (const q of [0, 1, 2, 3]) K.oval(c, X, y - (22 + q * 18) * s, 2.6 * s, 2.6 * s, 'rgba(60,130,190,.6)', null); K.oval(c, X, y - 112 * s, 30 * s, 30 * s, 'rgba(255,255,255,.5)', null); K.stamp(c, 'gem', X, y - (112 + Math.sin(t * 3) * 4) * s, 56, { s, a, look: { col: '#c07af0' } }); }
    else if (x.kind === 'ramp') { rampPic().draw(c, X - 75 * s, y - 70 * s, s); if (d > 30 && d < 380 && x.lane === g.lane && !g.armed) K.at(c, X, y - 82 * s - 6 + Math.sin(t * 7) * 3, {}, () => K.keycap(c, 'Space', 0, 0, 12)); }
    else if (x.kind === 'penguin') penguin(c, X, y, 74 * s, t + x.w, Math.cos(x.w + d * 0.011) < 0 ? 1 : -1, d < 120); else thing(c, x.kind, X, y, s, a); c.globalAlpha = 1;
  }
  const p0 = () => g.passed && g.passed.q.load;
  function rider(c, t, dt) {
    const air = g.pos - g.jumpAt, up = air < JUMP ? Math.sin(Math.PI * clamp(air / JUMP)) * 84 : g.hop > 0 ? Math.sin(Math.PI * clamp(g.hop / 0.35)) * 12 : 0, stuck = g.phase === 'stuck' && A.pt > 0.12, spin = g.crash > 0 ? Math.sin((0.9 - g.crash) * 11) * 0.35 * clamp(g.crash / 0.5) : 0, joy = A.cheer > 0.25 || (g.over && g.result.goal), push = (LANES[g.lane] - g.x) * 12, fast = clamp(g.v / 150, 0.15, 1.7);
    A.lean += ((g.phase === 'stuck' ? 0 : clamp(push / 2600, -0.34, 0.34)) - A.lean) * Math.min(1, dt * 14); const bump = Math.sin(g.pos * 0.12) * 1.1 * clamp(g.v / 120), y = 530 - up + bump;
    if (!up && !stuck) for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(g.x + k * 25, 530); c.lineTo(g.x + k * 29, 530); c.lineTo(g.x + k * 33 - A.lean * 70, 562); c.lineTo(g.x + k * 25 - A.lean * 70, 562); }, 'rgba(130,175,215,.55)', null); K.oval(c, g.x, 532, 42 - up * 0.2, 7.5 - up * 0.03, 'rgba(60,100,150,.3)', null);
    if (stuck) { K.at(c, g.x, late ? 540 : 530, { s: snowSize() }, () => snowed(c, t, (A.pt - 0.12) / 0.25)); const k = clamp((A.pt - 0.2) / 0.3); if (g.level === 4 && A.pax) L.rider2(c, A.pax, g.x + (g.lane === 2 ? -78 : 78), 540, (A.pax === 'yeti' ? 70 : 60) * (0.3 + 0.7 * K.pop(k)), { t, mood: 'sad' }); if (g.load) for (const [i, a, b, r] of [[0, -62, 0, 0.3], [1, 60, -4, -0.24], [2, 84, 10, 0.5]]) K.at(c, g.x + a * k, 532 + b, { r: r * k }, () => L.boxes(c, 1, 1, 30, i === 1 ? g.stow : '', t)); return; }
    if (g.pace && g.phase !== 'stuck') for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const u = loop(t * 3 + i / 3 + (k > 0 ? 0.17 : 0), 1); K.line(c, [[g.x + k * (48 + i * 7), y - 66 + i * 26 + u * 20], [g.x + k * (54 + i * 7), y - 34 + i * 26 + u * 34]], `rgba(255,255,255,${0.9 * (1 - u)})`, 3.4); }
    K.at(c, g.x, y, { s: 0.84 + up * 0.0012, r: A.lean + spin }, () => {
      const w = g.load ? g.load.w : 0, off = g.load ? -16 - (g.phase === 'gate' ? 34 : Math.max(10, w * 8)) : g.pax && g.pax.who === 'yeti' ? -34 : 0; K.at(c, off, 0, { r: off ? -0.16 : 0 }, () => sledgeRider(c, { t, turn: joy && !late, mood: joy ? 'glad' : 'happy', cheer: joy && !g.pax ? 1 : up > 30 ? 0.8 : 0, wind: fast, snowy: g.crash > 0 }));
      if (g.level === 4 && g.pax) L.basket(c, g.pax.who, t, { mood: A.sad ? 'sad' : 'happy', k: K.pop(clamp((A.on || 0) / 0.45)), hop: joy ? 0.5 + 0.5 * Math.sin(t * 9) : g.pace ? 0.25 * Math.abs(Math.sin(t * 11)) : g.road && g.phase === 'ski' ? g.road.bump * 0.2 * Math.abs(Math.sin(t * 8)) : 0 });
      if (g.load && !g.over) { if (g.phase === 'gate') L.cloth(c, g.load, t, K.pop(clamp((A.cloth || 0) / 0.35))); else { K.box(c, -Math.max(26, w * 11), -7, Math.max(52, w * 22), 8, 3, '#8f5a2c', INK, 2); K.at(c, 0, -6, { r: Math.sin(t * 7) * 0.012 * g.load.h }, () => L.boxes(c, g.load.h, g.load.w, 20, A.pt < 2.6 && p0() && /^u.0$/.test(g.passed.q.id) ? '' : g.stow, t)); if (A.pt < 2.6 && g.stow && p0() && /^u.0$/.test(g.passed.q.id)) L.rider2(c, g.stow, 0, -8 - g.load.h * 20, 54 * K.pop(clamp(A.pt / 0.4)) * clamp((2.6 - A.pt) * 4), { t, hop: Math.abs(Math.sin(t * 7)) * 0.6 }); if (A.pt < 2.6 && p0()) K.at(c, g.x > 380 ? -w * 10 - 66 : w * 10 + 60, -58, { a: clamp((2.6 - A.pt) * 3) }, () => L.numbers(c, g.load, { head: 'Now', tone: '#d8f6da' })); } } });
    A.spray += dt * g.v / 150; while (A.spray > 0.05) { A.spray -= 0.05; if (up > 12) continue; const side = Math.abs(A.lean) > 0.05 ? -Math.sign(A.lean) : (Math.random() < 0.5 ? -1 : 1), k = 1 + Math.abs(A.lean) * 5; fx.add({ kind: 'puff', x: g.x + side * 26, y: 526, vx: side * (26 + Math.random() * 44) * k, vy: -10 - Math.random() * 34 * k, g: 90, life: 0.4 + Math.random() * 0.25, r: 3 + Math.random() * 3.4 * k, col: Math.random() < 0.6 ? '#ffffff' : '#cfe3f5' }); }
  }
  /** The two buttons: faster (or go now) and slower. */
  function buttons(c) {
    const at0 = g.phase === 'gate', key = `b|${at0}|${g.pace}|${g.rush}`; pic(key, 70, 124, (d) => K.at(d, -490, -398, {}, () => {
      K.button(d, UP, '', { tone: at0 ? 'green' : g.pace ? 'pink' : 'sun', state: g.rush ? 'pressed' : 'normal' }); K.label(d, at0 ? 'Go!' : 'Fast', UP.x + 30, UP.y + 36, 17, at0 ? '#ffffff' : TEXT, at0 ? { halo: '#1f6a2c' } : {}); K.arrow(d, UP.x + 30, UP.y + 16, 10, 'up', '#ffffff', INK);
      K.button(d, DOWN, '', { tone: 'cream', state: g.pace ? 'normal' : 'off' }); K.label(d, 'Slow', DOWN.x + 30, DOWN.y + 15, 17, g.pace ? TEXT : '#8d8064'); K.arrow(d, DOWN.x + 30, DOWN.y + 35, 10, 'down', g.pace ? C.blue : '#d8ccb0', g.pace ? INK : '#a89c80');
    })).draw(c, 490, 398); if (g.pace) K.badge(c, '×2', UP.x + 4, UP.y + 2, 15, C.red);
  }
  const lives = (c) => { K.box(c, 5, 478, 26, 76, 12, 'rgba(255,255,255,.9)', '#8ab0d4', 1.8); for (let i = 0; i < 3; i++) K.hearts(c, 18, 493 + i * 23, i < g.hearts ? 1 : 0, 1, 8.5, i === g.hearts ? A.beat : 0); };
  /** What is said in the levels 4-6: a passenger, Olaf, the Yeti, or Olaf and the Yeti together. */
  function spoken(c, t) {
    const at0 = g.phase === 'gate' || g.phase === 'stuck', q = at0 ? g.gate : g.toast ? g.toast.q : null, sh = g.shown, wrong = g.phase === 'stuck', tst = !at0 && g.toast;
    if (g.wish && g.phase === 'ski') { L.sayBy(c, g.wish.who, g.wish.line, 14, 8, 532, 74, t, { talk: g.wish.t < 2.2 }); hearAt(c); note(c, 'Muốn nhanh hơn: ↑ · Muốn chậm lại: ↓ · Vừa ý: giữ nguyên', 98); return; } if (!q) return;
    if (tst && tst.say) { L.sayBy(c, tst.say.who, tst.say.line, 14, 8, 532, 74, t, { talk: tst.t > 1, tone: tst.say.who === 'yeti' ? null : 'good', mood: 'happy' }); hearAt(c); return; }
    const marks = wrong ? [sh.why.mark] : g.helper && at0 ? q.marks : [], style = wrong ? 'glow' : 'line', o = { marks, style, talk: g.phase === 'gate' && g.age < 2.4, tone: tst ? 'good' : null };
    if (q.who === 'both') { K.card(c, 14, 8, 532, 112, { tone: tst ? 'good' : 'paper' }); K.box(c, 19, 8 + (q.first === 'yeti' ? 5 : 57), 522, 50, 10, '#dfeaff', null); const two = q.first === 'yeti' ? ['yeti', 'olaf'] : ['olaf', 'yeti']; two.forEach((w, i) => L.sayBy(c, w, q[w], 18, 13 + i * 51, 524, 50, t, { ...o, bare: true, name: '', right: i ? 10 : 62, talk: o.talk && (i ? g.age > 1.2 : true) })); }
    else L.sayBy(c, q.who, q.text, 14, 8, 532, q.text.length > 84 ? 108 : 98, t, o);
    hearAt(c); const tag = !at0 ? '' : g.step.trial ? 'Just a try!' : g.step.extra ? 'Once more!' : g.closed && g.phase === 'gate' ? 'For fun!' : ''; if (tag) pill(c, tag, 454, q.who === 'both' ? 124 : 112, '#5a9c3c');
    if (wrong) { const k = clamp((A.pt - 0.25) / 0.25); if (k > 0) K.at(c, 280, 158, { s: K.pop(k) }, () => K.at(c, -280, -158, {}, () => { sayCard(c, 40, 126, 480, 66, sh.line, { look: 'fisher', name: 'Olaf', mood: 'calm', t, talk: A.pt < 2.4, max: 20, min: 16 }); if (sh.end) { K.box(c, 90, 200, 380, 30, 10, '#fff0c4', '#e0b45c', 1.8); K.label(c, 'Hết tim rồi: từ giờ chỉ trượt để nhặt pha lê.', 280, 216, 15.5, '#5a3a10', { weight: 700, max: 364 }); } if (q.load) L.nowRow(c, q.load, sh.end ? 252 : 218, ['h', 'w', 'kg'].filter((x) => q.gates[sh.i][x] < q.load[x])); })); }
    if (g.phase === 'gate' && g.quiet > 0) { if (q.paths) note(c, 'Biển báo: ' + q.facts.map((k) => S.FACTS[k].vi).join(' · '), 361); else { if (A.hintQ !== q) { A.hintQ = q; A.hintN += 1; } if (A.hintN < 5) note(c, q.load ? 'Biển trên cổng: cao, rộng, chở được bao nhiêu kg' : 'Olaf nói thật · Yeti nói ngược · số = tuổi của cổng', q.load ? 361 : 361); } }
  }
  const note = (c, s, y) => { K.box(c, 72, y - 14, 416, 29, 12, 'rgba(255,255,255,.92)', '#8ab0d4', 1.6); K.label(c, s, 280, y + 1, 15.5, NAVY, { weight: 700, max: 400 }); };
  function top(c, t) {
    const q = g.phase === 'gate' || g.phase === 'stuck' ? g.gate : g.toast ? g.toast.q : null, sh = g.shown; if (!q) return; const tag = g.phase !== 'gate' && g.phase !== 'stuck' ? '' : g.step.trial ? 'Just a try!' : g.step.extra ? 'Once more!' : g.closed && g.phase === 'gate' ? 'For fun!' : q.kind === 'form' ? q.adj : '', wrong = g.phase === 'stuck', ok = !!g.toast && g.phase !== 'gate';
    need(`${q.text}|${tag}|${wrong}|${ok}|${g.helper}`, { s: q.text, tone: ok ? 'good' : 'sky', tag, tagCol: g.step.trial || g.step.extra ? '#5a9c3c' : '#3a78a8', o: { fill: (wrong || ok) && q.signs ? q.right : '', good: ok, marks: wrong ? [sh.why.mark] : ok ? [] : g.helper ? q.marks : [], style: wrong ? 'glow' : 'line' } });
    paper.draw(c); hearAt(c); if (g.phase === 'gate' && g.brave) K.badge(c, '×2', 536, 90, 17, C.red);
    if (wrong) { const k = clamp((A.pt - 0.25) / 0.25); if (k > 0) K.at(c, 280, 148, { s: K.pop(k) }, () => K.at(c, -280, -148, {}, () => { sayCard(c, 40, 116, 480, 66, sh.line, { look: 'fisher', name: 'Olaf', mood: 'calm', t, talk: A.pt < 2.4, max: 20, min: 16 }); if (sh.end) { K.box(c, 90, 194, 380, 30, 10, '#fff0c4', '#e0b45c', 1.8); K.label(c, 'Hết tim rồi: từ giờ chỉ trượt để nhặt pha lê.', 280, 210, 15.5, '#5a3a10', { weight: 700, max: 364 }); } })); }
    if (g.phase === 'gate' && q.gates && g.quiet > 0) { if (A.hintQ !== q) { A.hintQ = q; A.hintN += 1; } if (A.hintN < 4) { K.box(c, 116, 346, 328, 30, 12, 'rgba(255,255,255,.88)', '#8ab0d4', 1.6); K.label(c, 'Số trên biển = tuổi của cổng (năm)', 280, 361.5, 15.5, NAVY, { weight: 700, max: 310 }); } }
  }
  const LINES = late ? L.CARDS[g.level] : [['', ''], ['Run two! The gates are trickier now.', 'Chặng 2: cổng khó hơn một chút, nhớ đọc hết câu.'], ['The last run! Read every word.', 'Chặng cuối! Đọc kỹ từng chữ nhé.']];
  /** A wrong gate in the new levels: she is a small snowman, so that the sign she is told about can still be read. */
  const snowSize = () => { const p = g.passed, m = p && p.q.gates && p.q.gates[p.i]; return !late ? 0.78 : m && m.h < 2 ? 0.5 : 0.74; };
  /** The Yeti stands in front of her now, so he is not on his sledge. */
  const talking = () => g.phase === 'ask' && g.ask.wait <= 0;
  function lift(c, t) {
    const sh = g.shown, k = K.pop(clamp(A.st0 / 0.3)), good = sh.was.filter((x) => x === 'right').length; K.veil(c, 560, 560, 0.28 * clamp(A.st0 / 0.2)); K.at(c, 280, 270, { s: Math.max(0.02, k) }, () => K.at(c, -280, -270, {}, () => {
      K.card(c, 70, 96, 420, 350, { r: 20, lw: 4 }); liftPic().draw(c, 82, 110); if (night) { K.box(c, 84, 112, 392, 152, 12, 'rgba(24,30,92,.62)', null); K.star(c, 118, 134, 4, '#fff6c8', null); K.star(c, 214, 126, 3, '#fff6c8', null); K.star(c, 330, 140, 3.4, '#fff6c8', null); } const u = (A.st0 * 0.12) % 1, x = 130 + u * 250, y = 226 - u * 66; chair(c, x, y, t); K.ribbon(c, `Run ${g.run + 1} of 3`, 280, 98, { px: 25, col: C.orange });
      K.para(c, LINES[g.run][0], 90, 270, 380, 34, { max: 22, min: 17 }); K.para(c, LINES[g.run][1], 90, 302, 380, 24, { max: 16, min: 13, col: K.SOFT }); K.steps(c, 128, 348, sh.was, 32, 10); K.label(c, `${good}/4`, 268, 349, 20, TEXT, { align: 'left' }); K.item(c, 'gem', 356, 348, 34); K.label(c, `${sh.gems}`, 378, 349, 20, TEXT, { align: 'left' });
      K.button(c, { x: 200, y: 376, w: 160, h: 56 }, 'Go on', { key: 'Enter', tone: 'green', px: 21, state: sh.min > 0 ? 'off' : 'normal' });
    }));
  }
  return (c, t) => {
    const dt = A.last === null ? 0 : clamp(t - A.last, 0, 0.1); A.last = t; const p = g.passed; if (p !== A.pass) { A.pass = p; A.pt = 0; } A.pt = (A.pt || 0) + dt; A.cheer = Math.max(0, A.cheer - dt); A.run = Math.max(0, A.run - dt); if (A.on !== undefined) A.on += dt; if (A.cloth !== undefined) A.cloth += dt; if (A.beat) { A.beat += dt / 0.9; if (A.beat >= 1) A.beat = 0; } if (g.shown !== A.sh) { A.sh = g.shown; A.st0 = 0; } if (!(g.shown && g.shown.wait > 0)) A.st0 = (A.st0 || 0) + dt; news(t); fx.update(dt);
    flat(c, back); K.line(c, [[-10, 150], [570, 186]], 'rgba(60,80,120,.55)', 1.4); const cx = loop(t * 9 + 90, 640) - 40, cy = 150 + (cx + 10) * 36 / 580; if (!P.pic(c, 'sl_cabin', cx, cy)) { K.line(c, [[cx, cy], [cx, cy + 7]], '#4a5a7a', 1.6); K.box(c, cx - 9, cy + 7, 18, 13, 4, '#e5482f', INK, 1.6); K.box(c, cx - 6, cy + 10, 12, 5, 1.5, '#d8f0ff', null); }
    if (g.phase === 'ski') for (const [a, b] of g.ice || []) icePatch(c, a - g.pos, b - g.pos, t);
    const [thin, shine] = SPARK[g.level] || SPARK[1]; for (let i = 0; i < 24; i++) { const d = loop(i * 26.3 - g.pos, 632) - 92, s = size(d), y = groundY(s), x = 280 + (chance(i) * 470 - 235) * s, l = 7 + 13 * (y - CREST) / 350; c.globalAlpha = clamp((FAR - d) / 60); if (i % 4) K.line(c, [[x, y], [280 + (x - 280) * 1.022, y + l]], i % 3 ? thin : shine, 2.4); else lump(LUMP[g.level] ? g.level : 1).draw(c, x - l * 1.5, y - l * 0.62, l / 20); } c.globalAlpha = 1;
    for (let n = Math.ceil((g.pos + FAR) / 90); n >= (g.pos - 70) / 90; n--) { const d = n * 90 - g.pos; if (d > FAR || d < -70) continue; const s = size(d), y = groundY(s), q = Math.sin(t * 6 + n) * 2 * s; c.globalAlpha = clamp((FAR - d) / 50); if (night) { for (const k of [-1, 1]) if ((n + (k > 0)) % 2) K.at(c, 280 + k * 247 * s, y, { s, a: clamp((FAR - d) / 50) }, () => L.lamp(c, t, n)); continue; } for (const k of [-1, 1]) { const x = 280 + k * 247 * s, gold = (n + (k > 0)) % 2 ? 'sl_flag~red' : 'sl_flag~gold'; if (P.has(gold)) { K.at(c, x, y, { s, flip: k < 0, a: clamp((FAR - d) / 50), sx: 0.94 + 0.06 * Math.sin(t * 6 + n) }, () => P.pic(c, gold)); c.globalAlpha = clamp((FAR - d) / 50); continue; } K.line(c, [[x, y], [x, y - 40 * s]], '#6b4a34', 2.6 * s); K.poly(c, [[x, y - 40 * s], [x + k * 19 * s, y - 33 * s + q], [x, y - 25 * s]], (n + (k > 0)) % 2 ? '#e5482f' : '#f6c02c', INK, 1.7); } } c.globalAlpha = 1;
    c.imageSmoothingQuality = 'low'; beside(c, 0, 9999); if (g.level === 6 && (g.run === 2 || g.home) && !g.over) { A.lead = A.lead === undefined ? 120 : A.lead + (120 + g.lead - A.lead) * Math.min(1, dt * 1.6); if (A.lead > 0 && !talking()) L.racer(c, A.lead, t); } if (g.home && !g.over && g.last - g.pos < FAR) finish(c, g.last - g.pos); K.snowfall(c, 560, 560, t, 26, 'rgba(255,255,255,.95)');
    const list = g.phase === 'ski' ? g.items : []; for (let i = list.length - 1; i >= 0; i--) if (list[i].at > g.pos) drawItem(c, list[i], t);
    if (g.phase === 'gate') gate(c, g.gate, g.d, null, t); else if (p && g.pos - p.at < 1) gate(c, p.q, 0, p, t); c.imageSmoothingQuality = 'high'; if (night) K.at(c, g.x, 500, {}, () => L.shine(c, 230, 100, 0.6)); if (g.shadow && g.phase === 'ski' && g.n) L.shadow(c, g.shadow[g.n - 1] - g.trace[g.n - 1], t); rider(c, t, dt); if (g.level === 6 && (g.run === 2 || g.home) && !g.over && A.lead <= 0 && !talking()) L.racer(c, A.lead, t); if (A.bye) { A.bye.t += dt; const u = A.bye.t / 1.5; if (u >= 1 || g.phase === 'stuck') A.bye = null; else L.rider2(c, A.bye.who, A.bye.x + (A.bye.x > 300 ? 1 : -1) * 170 * u, 530 - Math.sin(Math.PI * Math.min(1, u * 1.6)) * 60 + u * 40, A.bye.who === 'yeti' ? 92 : 62, { t, hop: 1 - u }); }
    if (p && g.phase !== 'gate' && g.pos - p.at >= 1 && !(g.phase === 'ask' && g.ask.wait <= 0)) gate(c, p.q, p.at - g.pos, p, t); for (let i = list.length - 1; i >= 0; i--) if (list[i].at <= g.pos) drawItem(c, list[i], t); c.imageSmoothingQuality = 'low'; beside(c, -999, 0); c.imageSmoothingQuality = 'high'; fx.draw(c);
    if (g.over && late) { const win = g.result.goal; if (win && night) L.fireworks(c, t); L.endScene(c, g, t); if (win && !A.end) { A.end = true; fx.confetti(60, 420, 16); fx.confetti(500, 420, 16); } levelEnd(c, g.levelRow, { title: `${g.right} / ${S.GATES}`, line: L.LAST[g.level][win ? 0 : 1], mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t }); return; }
    if (g.over) { const win = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / ${S.GATES}`, line: win ? 'What a ride! You read like a champion.' : 'Good try! Read to the end, then choose.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t }); return; }
    lives(c); if (g.phase === 'ask') { const o = g.ask; if (o.wait <= 0) { A.q0 = (A.q0 || 0) + dt; o.since = o.pick >= 0 ? (o.since || 0) + dt : 0; (o.q.kind === 'pack' ? L.packAsk : L.talkAsk)(c, g, g.askBoxes, t, clamp(A.q0 / 0.5)); hearAt(c); if (g.shown) goOn(c, g); } else spoken(c, t); return; }
    if (g.phase === 'card' && !(g.shown.wait > 0)) { lift(c, t); return; } if (g.phase !== 'stuck') buttons(c); if (late) spoken(c, t); else top(c, t); if (g.shadow && g.phase === 'ski' && g.n) { const n = g.trace[g.n - 1] - g.shadow[g.n - 1]; pill(c, n < 0 ? `Your best run: ${-n} ahead` : n ? `You lead by ${n}!` : 'As fast as your best run!', 280, 545, n < 0 ? '#5a6ec4' : '#5a9c3c', 15.5); }
    if (A.run > 0 && g.phase === 'ski' && !g.toast && !g.wish) K.at(c, 0, 0, { a: clamp(A.run * 3) }, () => K.ribbon(c, g.home ? (g.level === 6 ? 'Race the Yeti home!' : 'The way home!') : 'Run 1 of 3', 280, 60, { px: 25, col: g.home ? '#5a9c3c' : C.orange }));
    if (g.phase === 'stuck' && A.pt > 0.5) goOn(c, g);
  };
}
const GATE_IN = 500;
/** The banner at the end of the way home. */
function finish(c, d) { const s = size(d), y = groundY(s); K.at(c, 280, y, { s, a: clamp((FAR - d) / 60) }, () => { if (P.pic(c, 'sl_finish')) { K.label(c, 'FINISH', 0, -134, 24, '#ffffff', { halo: '#a02a18' }); return; } for (const k of [-1, 1]) K.box(c, k * 236 - 6, -170, 12, 170, 3, '#b3743a', INK, 2.4); K.box(c, -236, -168, 472, 46, 6, '#e5482f', INK, 2.8); for (let i = 0; i < 24; i++) for (const q of [0, 1]) if ((i + q) % 2) K.box(c, -233 + i * 19.5, -165 + q * 8, 19.5, 8, 0, '#ffffff', null); K.label(c, 'FINISH', 0, -134, 24, '#ffffff'); }); }
const liftPic = () => pic('lift', 396, 156, (c) => { K.inside(c, () => c.roundRect ? c.roundRect(2, 2, 392, 152, 12) : c.rect(2, 2, 392, 152), () => { if (P.scene(c, 'slide_lift', 0, 0, 396, 156)) { K.line(c, [[0, 86], [396, -18]], '#4a5a7a', 2.2); return; } K.sky(c, 396, 156, '#7cc0ec', '#c8e8f8', '#fff4e4'); K.mountains(c, 396, 150, 100, '#a9bfde', { n: 4, seed: 0.4 }); K.poly(c, [[0, 156], [0, 140], [120, 118], [260, 86], [396, 60], [396, 156]], '#f4faff', '#9fc2e2', 2); for (const [x, y, h] of [[40, 146, 46], [92, 140, 36], [250, 132, 60], [330, 118, 44], [368, 140, 62]]) K.pine(c, x, y, h, { snow: true }); K.line(c, [[0, 86], [396, -18]], '#4a5a7a', 2.4); for (const x of [70, 320]) { const y = 86 - x * 0.263; K.line(c, [[x, y - 2], [x, y + 62]], '#6a7a9a', 6); K.line(c, [[x - 12, y], [x + 12, y - 6]], '#4a5a7a', 4); } }); K.box(c, 2, 2, 392, 152, 12, null, '#6a4420', 2.6); });
/** The chair of the lift with the child in it, hanging at (x, y). */
function chair(c, x, y, t) { K.at(c, x, y - 40, { r: Math.sin(t * 2) * 0.05 }, () => { if (P.pic(c, 'sl_chair')) { K.at(c, 0, 34, { s: 0.42 }, () => K.face(c, RIDER, 0, -4, 24, { mood: 'glad', t })); return; } K.line(c, [[0, 0], [0, 26]], '#4a5a7a', 3); K.box(c, -21, 30, 42, 26, 5, '#e5482f', INK, 2.2); K.at(c, 0, 34, { s: 0.42 }, () => K.face(c, RIDER, 0, -4, 24, { mood: 'glad', t })); K.limb(c, [[-9, 46], [-9, 62]], 6, '#3d4a78'); K.limb(c, [[9, 46], [9, 62]], 6, '#3d4a78'); K.box(c, -24, 47, 48, 7, 3, '#c0361f', INK, 2); }); }

// ---------------------------------------------------------------- the idea cards and the map
/** The run with its mountains, small and pale, behind the pictures of the idea cards. Kept, so it costs nothing. */
export const farView = (c, scene, pale) => { if (!P.scene(c, scene, 0, -78, 420, 420)) return false; c.fillStyle = pale; c.fillRect(0, 0, 420, 168); return true; };
const snow = (c) => { if (farView(c, 'slide_day', 'rgba(244,250,255,.34)')) return; const s = c.createLinearGradient(0, 0, 0, 168); s.addColorStop(0, '#bfe2f5'); s.addColorStop(0.45, '#e8f5fd'); s.addColorStop(1, '#ffffff'); c.fillStyle = s; c.fillRect(0, 0, 420, 168); K.oval(c, 210, 176, 260, 52, '#ffffff', '#c3daf0', 2); };
export const ideaPics = [
  (c, t) => { snow(c); K.box(c, 34, 10, 352, 36, 9, '#eaf6ff', '#3a78a8', 2); sentence(c, 'I am so cold! I need a ___ coat.', 40, 11, 340, 34, { max: 19, min: 16, marks: t % 4 > 1.3 ? ['so cold'] : [], fill: t % 4 > 2.4 ? 'warmer' : '' }); ['colder', 'warmer', 'warmest'].forEach((s, i) => K.at(c, 78 + i * 132, 52, { s: 0.74 }, () => { for (const k of [-1, 1]) K.line(c, [[k * 60, 20], [k * 60, 112]], '#8a5a30', 7); signBoard2(c, s, i === 1 && t % 4 > 2.4 ? 'right' : ''); })); },
  (c, t) => { snow(c); [['blue', 0, 1, 12, 2], ['red', 1, 1, 12, 2], ['yellow', 2, 1, 12, 2]].forEach(([colour, w, h, age, flags], i) => { const x = 78 + i * 132; if (i === 1 && t % 3 > 1.2) K.oval(c, x, 128, 56, 13, 'rgba(120,220,120,.75)', null); K.at(c, x, 134, { s: 0.68 }, () => archPic({ colour, w, h, age, flags }).draw(c, -82, -200)); }); K.label(c, 'wider than the blue one, but not the widest', 210, 154, 17, NAVY, { max: 404 }); },
  (c, t) => { snow(c); [['red', 0], ['blue', 1]].forEach(([colour, w], i) => K.at(c, 60 + i * 92, 132, { s: 0.66 }, () => archPic({ colour, w, h: 1, age: 12, flags: 1 }).draw(c, -82, -200))); K.line(c, [[14, 55], [198, 55]], C.orange, 2.6); K.label(c, 'as tall as', 106, 152, 18, NAVY); icePatch2(c); const u = (t * 0.45) % 1, x = 300, h = Math.sin(Math.PI * clamp((u - 0.25) / 0.6)) * 58; K.at(c, x, 112, { s: 0.6 }, () => rampPic().draw(c, -75, -40)); K.at(c, x, 134 - 26 * clamp(u * 4) - h, { s: 0.42 }, () => sledgeRider(c, { t, cheer: h > 14 ? 0.8 : 0 })); K.keycap(c, 'Space', 370, 128, 12); },
];
const signBoard2 = (c, s, st) => K.at(c, -82, 0, {}, () => signBoard(c, s, st)), icePatch2 = (c) => { K.oval(c, 316, 150, 93, 14, '#ffffff', null); K.oval(c, 316, 150, 89, 11.5, '#8fd0ee', null); K.oval(c, 316, 152, 84, 8.5, '#b9e6f7', null); K.line(c, [[260, 150], [290, 147]], '#ffffff', 3); K.line(c, [[330, 154], [352, 151]], '#ffffff', 3); };
let ground = null;
/** The ground of the level map: the snow field under the peaks. */
export function mapScene(c, t) {
  if (!ground) ground = K.layer(560, 560, (d) => { if (P.scene(d, 'slide_map')) return; K.sky(d, 560, 200, '#6fb6e8', '#c8e8f8', '#fff0e0'); K.sun(d, 492, 112, 20); K.mountains(d, 560, 176, 92, '#a9bfde', { n: 5, seed: 0.35 }); K.mountains(d, 640, 178, 60, '#8ba6cd', { n: 4, seed: 1.7 }); K.hills(d, 560, 150, 14, '#e4f1fb', { seed: 3 }); K.hills(d, 560, 186, 12, '#f6fbff', { seed: 7 }); const s = d.createLinearGradient(0, 200, 0, 560); s.addColorStop(0, '#f6fbff'); s.addColorStop(1, '#cfe3f5'); d.fillStyle = s; d.fillRect(0, 198, 560, 362); for (let i = 0; i < 16; i++) K.oval(d, chance(i) * 560, 214 + chance(i + 40) * 130, 30 + chance(i + 9) * 30, 5, i % 2 ? '#dcebf8' : '#ffffff', null); for (const [x, y, h] of [[28, 200, 84], [70, 190, 60], [534, 206, 92], [494, 192, 58], [330, 338, 62], [534, 338, 70]]) K.pine(d, x, y, h, { snow: true }); K.item(d, 'snowman', 152, 318, 48); });
  ground.draw(c); K.snowfall(c, 560, 350, t, 26, 'rgba(255,255,255,.95)');
}
