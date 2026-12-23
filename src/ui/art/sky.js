// (22/12, turn 140) The pictures of two mini games of ui/landgames.js: Snow Slide and Balloon Ride. Only drawing: the rules, times and
// scores stay in the games. slideArt() and balloonArt() keep small states of their own (how far the snow has run, flying letters, sparks);
// they find out what happened by looking at the game (g.flash, g.gate, g.row) and take the time from g.t.
import * as K from './kit.js';
import * as P from './pics.js';

const { C, INK, TEXT, clamp, ease, chance } = K, NAVY = '#1e3a5a';
/** Seconds since the last picture (0 for the first one, never a jump). */
const clock = () => { let last = null; return (t) => { const dt = last === null ? 0 : clamp(t - last, 0, 0.1); last = t; return dt; }; };
/** The rest of a division that is never negative. */
const loop = (v, n) => ((v % n) + n) % n;
/** A kept picture copied pixel for pixel (on whole pixels of the screen, without smoothing): the quickest way for the big ones. */
const flat = (c, l, x = 0, y = 0) => { const k = c.canvas && c.canvas.width > 0 ? c.canvas.width / 560 : 1; c.imageSmoothingEnabled = false; l.draw(c, Math.round(x * k) / k, Math.round(y * k) / k); c.imageSmoothingEnabled = true; };
/** 1, 2 or 3 stars: three from the score of the prize on. */
const starsOf = (right, need) => (right >= need ? 3 : right >= need / 2 ? 2 : right > 0 ? 1 : 0);

/** The three hearts at the left edge, below each other: no lane and no column is there. */
function lives(c, n, beat) { K.box(c, 5, 478, 24, 74, 12, 'rgba(255,255,255,.88)', '#8ab0d4', 1.8); for (let i = 0; i < 3; i++) K.hearts(c, 17, 493 + i * 22, i < n ? 1 : 0, 1, 8, i === n ? beat : 0); }

// ================================================================ Snow Slide
// Depth: d is the way still to go to the sledge, in the units of the game (the gate starts 500 away). size(d) is 0.7 far off and 1 at the sledge,
// so the words on the boards can be read from the first moment.
const FAR = 540, CREST = 206, GROUND = 516, LANES = [130, 280, 430];
const size = (d) => 1 / (1 + 0.4286 * d / 500);
const groundY = (s) => GROUND - (1 - s) / 0.3 * 286;
const RIDER = { ...K.LOOKS.nam, hat: 'beanie', hatCol: '#e5482f', top: '#2f7fc4', cut: 'short', hair: K.HAIR.chestnut };

/** Everything that stands still: sky, mountains, the valley wood, the white slope with its two snow banks. */
function slopeBack(c) {
  if (P.scene(c, 'slide_day')) return;
  K.sky(c, 560, 230, '#6fb6e8', '#bfe2f5', '#ffe9d2'); K.sun(c, 470, 128, 20);
  K.cloud(c, 60, 128, 0.9); K.cloud(c, 372, 122, 0.7);
  K.mountains(c, 560, 212, 104, '#a9bfde', { n: 5, seed: 0.35 }); K.mountains(c, 640, 214, 70, '#8ba6cd', { n: 4, seed: 1.7 });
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
}
/** A small soft heap of snow, 60 x 25, in its light and its shady colour. */
export function lump(c, body, shade) {
  const g = c.createRadialGradient(24, 7, 2, 30, 14, 28); g.addColorStop(0, body); g.addColorStop(0.55, body); g.addColorStop(1, shade); K.oval(c, 33, 18.5, 25, 5.4, shade, null);
  c.beginPath(); c.moveTo(4, 19); c.quadraticCurveTo(8, 9, 19, 9.5); c.quadraticCurveTo(28, 2, 38, 8); c.quadraticCurveTo(51, 8, 56, 19); c.quadraticCurveTo(30, 24, 4, 19); c.fillStyle = g; c.fill();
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
/** One board with its word: 164 × 88, the board in the middle. */
function signBoard(c, s, state) {
  const [fill, dark, ink] = state === 'right' ? ['#bff0c4', '#2a8a3e', '#12491f'] : state === 'wrong' ? ['#ffcdbb', '#c0442a', '#6e1c0e'] : ['#ffe2a6', '#c98d47', TEXT];
  if (P.has('sl_board~sign')) { K.at(c, 82, 46.5, { sx: 0.96, sy: 0.84 }, () => P.pic(c, 'sl_board~sign', 0, 0, 1, { col: fill, edge: dark })); K.para(c, s, 20, 22, 124, 49, { max: 22, min: 19, col: ink }); return; }
  for (const x of [26, 138]) K.line(c, [[x, 10], [x, 24]], '#7a5030', 3.4);
  K.box(c, 12, 22, 140, 57, 7, 'rgba(60,40,20,.25)', null); K.box(c, 12, 18, 140, 57, 7, fill, INK, 2.8);
  if (!state) { K.line(c, [[20, 37], [32, 37]], '#f0c67e', 2); K.line(c, [[132, 58], [145, 58]], '#f0c67e', 2); }
  K.box(c, 16, 22, 132, 49, 5, null, dark, 1.6);
  K.para(c, s, 20, 22, 124, 49, { max: 22, min: 19, col: ink });
  K.shape(c, () => { c.moveTo(10, 21); c.quadraticCurveTo(8, 11, 20, 12); c.quadraticCurveTo(44, 7, 72, 11); c.quadraticCurveTo(110, 6, 142, 11); c.quadraticCurveTo(156, 11, 154, 21); c.quadraticCurveTo(146, 27, 138, 20); c.quadraticCurveTo(110, 25, 92, 19); c.quadraticCurveTo(60, 25, 42, 20); c.quadraticCurveTo(24, 28, 10, 21); }, '#ffffff', INK, 1.8);
}
/** The paper with the sentence; ___ is an empty place, after the gate the right word stands in it. */
function sentenceCard(c, gate, flash) {
  K.card(c, 20, 14, 520, 88, { tone: 'sky' }); if (!gate) return;
  const word = flash ? gate.right : '', toks = gate.sentence.split(' '); let px = 22, rows, wide;
  for (; px >= 16; px--) { c.font = `800 ${px}px sans-serif`; const sp = c.measureText(' ').width; wide = (tk) => (tk === '___' ? (word ? c.measureText(word).width + 16 : 84) : c.measureText(tk).width); rows = [[]]; let x = 0; for (const tk of toks) { const w = wide(tk); if (x && x + w > 488) { rows.push([]); x = 0; } rows[rows.length - 1].push([tk, x, w]); x += w + sp; } if (rows.length < 2 || (rows.length === 2 && px <= 20)) break; }
  rows.forEach((row, i) => { const [, lx, lw] = row[row.length - 1], x0 = 280 - (lx + lw) / 2, y = (rows.length > 1 ? 34 : 45) + i * 26;
    for (const [tk, x, w] of row) { if (tk !== '___') { K.label(c, tk, x0 + x, y, px, NAVY, { align: 'left' }); continue; }
      if (word) { K.box(c, x0 + x, y - 14, w, 27, 7, flash.ok ? '#c9f2cc' : '#ffe08a', flash.ok ? '#2a8a3e' : '#a8662a', 2.2); K.label(c, word, x0 + x + w / 2, y, px, flash.ok ? '#12491f' : TEXT); }
      else { K.box(c, x0 + x, y - 13, w, 26, 7, '#ffffff', '#3a78a8', 2.2); K.line(c, [[x0 + x + 10, y + 7], [x0 + x + w - 10, y + 7]], '#8ab6d8', 2.6); } } });
  c.font = '800 16px sans-serif'; const w = c.measureText(gate.adj).width + 28; K.box(c, 280 - w / 2, 74, w, 23, 11.5, '#3a78a8', null); K.label(c, gate.adj, 280, 86, 16, '#ffffff');
}
/** The child on the sledge from behind, the snow under it at (0, 0), about 120 high. turn: the head and the coat turned to us. */
function sledgeRider(c, { t = 0, turn = false, mood = 'happy', cheer = 0, wind = 1, snowy = false }) {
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
const sidePictures = () => Object.fromEntries([...new Set(KINDS)].map((kind) => [kind, [60, 130].map((h) => { const wide = /pine/.test(kind) ? 0.76 : 1.2; return { h, wide, l: K.layer(h * wide, h * 1.16, (c) => K.item(c, kind, h * wide / 2, h * 0.65, h)) }; })]));

export function slideArt() {
  const heap = K.layer(60, 26, (c) => lump(c, '#ffffff', '#b8d2ec'), 1.2), back = K.layer(560, 560, slopeBack), posts = [false, true].map((blue) => K.layer(60, 190, (c) => gatePost(c, blue))), tick = clock(), fx = new K.Fx(), row = sidePictures();
  const signs = [0, 1, 2].map((i) => K.layer(164, 88, (c) => { if (gate) signBoard(c, gate.signs[i], state(i)); }, 1.2)), paper = K.layer(560, 112, (c) => sentenceCard(c, gate, flash));
  let gate = null, flash = null, lane = 1, dist = 0, v = 0, lean = 0, spray = 0, beat = 0;
  const state = (i) => (flash && i === gate.a ? 'right' : flash && !flash.ok && i === lane ? 'wrong' : '');
  const fresh = () => { for (const l of signs) l.redraw(); paper.redraw(); };
  const watch = (g, dt) => {
    if (g.gate !== gate) { gate = g.gate; fresh(); }
    if (g.flash !== flash && !g.over) { flash = g.flash; lane = g.lane; fresh(); if (flash && flash.ok) { for (const k of [-1, 1]) { fx.sparkle(LANES[lane] + k * 75, 352, 7, 34, '#ffc93a'); fx.confetti(LANES[lane] + k * 75, 350, 12, 0.8); } fx.word('+1', LANES[lane], 346, '#1f7a36', 24); } else if (flash) { fx.puff(g.x, 500, 16, '#ffffff', 120); fx.splash(g.x, 500, 16, '#ffffff', 1.2); beat = 0.001; } }
    // after the last gate its sentence stays complete on the card
    const want = g.over ? 0 : flash ? (flash.ok ? g.speed * 0.45 : 0) : g.speed; v += (want - v) * Math.min(1, dt * (g.over ? 2.5 : flash && !flash.ok ? 9 : 5)); dist += v * dt;
    const push = (LANES[g.lane] - g.x) * 12; lean += (clamp(push / 2600, -0.34, 0.34) - lean) * Math.min(1, dt * 14);
    spray += dt * v / 150; while (spray > 0.05) { spray -= 0.05; const side = Math.abs(lean) > 0.05 ? -Math.sign(lean) : (Math.random() < 0.5 ? -1 : 1), k = 1 + Math.abs(lean) * 5; fx.add({ kind: 'puff', x: g.x + side * 26, y: 526, vx: side * (26 + Math.random() * 44) * k, vy: -10 - Math.random() * 34 * k, g: 90, life: 0.4 + Math.random() * 0.25, r: 3 + Math.random() * 3.4 * k, col: Math.random() < 0.6 ? '#ffffff' : '#cfe3f5' }); }
    if (beat) { beat += dt / 0.9; if (beat >= 1) beat = 0; } fx.update(dt);
  };
  /** The things beside the run between two depths, far ones first. */
  const beside = (c, from, to) => {
    const n0 = Math.floor((dist - 90) / ROW), n1 = Math.ceil((dist + FAR) / ROW);
    for (let n = n1; n >= n0; n--) { const d = n * ROW - dist; if (d < -90 || d > FAR || d < from || d >= to) continue;
      const y = groundY(size(d)), k = (y - CREST) / (560 - CREST), side = n % 2 ? 1 : -1, kind = KINDS[Math.floor(chance(n) * KINDS.length)], h = (34 + 104 * k) * (kind === 'snowpine' || kind === 'pine' ? 0.95 + chance(n + 50) * 0.35 : 0.62), x = 280 + side * (206 + 96 * k + chance(n + 7) * 34), a = clamp((FAR - d) / 50);
      const q = row[kind][h > 76 ? 1 : 0], z = h / q.h, w = h * q.wide; if (x + w / 2 < 0 || x - w / 2 > 560) continue; c.globalAlpha = a; q.l.draw(c, x - w / 2, y - h * 1.1, z); } c.globalAlpha = 1;
  };
  const drawGate = (c, g) => {
    const d = Math.max(0, 430 - g.y), s = size(d), y = groundY(s), old = flash && flash.ok ? clamp((0.3 - flash.t) / 0.3) : 0, a = Math.min(clamp((500 - d) / 34), 1 - old), z = s * (1 + old * 0.06);
    if (a <= 0) return; K.at(c, 280, y, { a }, () => { for (let i = 0; i < 4; i++) posts[i % 2].draw(c, (i * 150 - 250) * z, -178 * z, z); });
    const gone = flash ? (flash.ok ? 0.8 : 2) - flash.t : 0;
    for (let i = 0; i < 3; i++) { const st = state(i), swing = st === 'wrong' ? 0.09 + Math.sin(gone * 9) * 0.12 * Math.exp(-gone * 2) : Math.sin(g.t * 2.2 + i * 2) * 0.012, up = st === 'right' ? 1 + 0.1 * Math.sin(clamp(gone / 0.35) * Math.PI) : 1;
      K.at(c, 280 + (LANES[i] - 280) * z, y - 152 * z, { r: swing, a }, () => { signs[i].draw(c, -82 * z * up, (-10 - 5 * (up - 1) * 10) * z, z * up); if (st) (st === 'right' ? K.tick : K.cross)(c, 64 * z, 9 * z, 14, true, clamp(gone / 0.25)); }); }
  };
  return { fx, draw(c, g, t = 0) {
    watch(g, tick(g.t)); flat(c, back);
    // a cable car over the valley
    K.line(c, [[-10, 150], [570, 186]], 'rgba(60,80,120,.55)', 1.4); const cx = loop(g.t * 9 + 90, 640) - 40, cy = 150 + (cx + 10) * 36 / 580; if (!P.pic(c, 'sl_cabin', cx, cy)) { K.line(c, [[cx, cy], [cx, cy + 7]], '#4a5a7a', 1.6); K.box(c, cx - 9, cy + 7, 18, 13, 4, '#e5482f', INK, 1.6); K.box(c, cx - 6, cy + 10, 12, 5, 1.5, '#d8f0ff', null); }
    // marks in the snow run towards us
    for (let i = 0; i < 26; i++) { const d = loop(i * 24.3 - dist, 632) - 92, s = size(d), y = groundY(s), x = 280 + (chance(i) * 470 - 235) * s, l = 7 + 13 * (y - CREST) / 350; c.globalAlpha = clamp((FAR - d) / 60); if (i % 4) K.line(c, [[x, y], [280 + (x - 280) * 1.022, y + l]], i % 3 ? 'rgba(150,186,222,.6)' : '#ffffff', 2.4); else heap.draw(c, x - l * 1.5, y - l * 0.62, l / 20); }
    c.globalAlpha = 1;
    for (let n = Math.ceil((dist + FAR) / 90); n >= (dist - 70) / 90; n--) { const d = n * 90 - dist; if (d > FAR || d < -70) continue; const s = size(d), y = groundY(s), q = Math.sin(g.t * 6 + n) * 2 * s; c.globalAlpha = clamp((FAR - d) / 50); for (const k of [-1, 1]) { const x = 280 + k * 247 * s, flag = (n + (k > 0)) % 2 ? 'sl_flag~red' : 'sl_flag~gold'; if (P.has(flag)) { K.at(c, x, y, { s, flip: k < 0, a: clamp((FAR - d) / 50), sx: 0.94 + 0.06 * Math.sin(g.t * 6 + n) }, () => P.pic(c, flag)); c.globalAlpha = clamp((FAR - d) / 50); continue; } K.line(c, [[x, y], [x, y - 40 * s]], '#6b4a34', 2.6 * s); K.poly(c, [[x, y - 40 * s], [x + k * 19 * s, y - 33 * s + q], [x, y - 25 * s]], (n + (k > 0)) % 2 ? '#e5482f' : '#f6c02c', INK, 1.7); } } c.globalAlpha = 1;
    c.imageSmoothingQuality = 'low'; const gateD = gate && !g.over ? Math.max(0, 430 - g.y) : -999; beside(c, gateD, 9999); K.snowfall(c, 560, 560, g.t, 30, 'rgba(255,255,255,.95)'); c.imageSmoothingQuality = 'high'; if (gate && !g.over) drawGate(c, g);
    // the sledge
    const gone = flash ? (flash.ok ? 0.8 : 2) - flash.t : 0, crash = flash && !flash.ok, sit = crash ? ease(clamp(gone / 0.25)) * ease(clamp(flash.t / 0.3)) : 0, joy = (flash && flash.ok) || (g.over && g.hearts > 0), hop = flash && flash.ok ? Math.sin(clamp(gone / 0.55) * Math.PI) * 13 : crash ? Math.sin(clamp(gone / 0.35) * Math.PI) * 10 : g.over && joy ? Math.abs(Math.sin(g.endT * 7)) * 7 : 0, bump = Math.sin(dist * 0.12) * 1.1 * clamp(v / 120);
    for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(g.x + k * 25, 530); c.lineTo(g.x + k * 29, 530); c.lineTo(g.x + k * 33 - lean * 70, 562); c.lineTo(g.x + k * 25 - lean * 70, 562); }, 'rgba(130,175,215,.55)', null);
    K.oval(c, g.x, 532, 42 - hop * 0.5, 7.5, 'rgba(60,100,150,.3)', null);
    K.at(c, g.x + (crash ? K.shake(clamp(gone / 0.5), 9) : 0), 530 - hop + bump, { s: 0.84, r: lean + sit * 0.2 }, () => sledgeRider(c, { t: g.t, turn: !!(joy && (g.over || gone > 0.08)) || (crash && gone > 0.2) || (g.over && !joy), mood: joy ? 'glad' : 'sorry', cheer: joy ? ease(clamp((g.over ? g.endT : gone) / 0.16)) : 0, wind: clamp(v / 150, 0.15, 1.4), snowy: (crash && gone > 0.2) || (g.over && !joy) }));
    c.imageSmoothingQuality = 'low'; beside(c, -999, gateD === -999 ? -998 : gateD); c.imageSmoothingQuality = 'high'; fx.draw(c);
    flat(c, paper); lives(c, g.hearts, beat);
    if (g.over) K.endCard(c, `${g.right} / ${g.of}`, g.hearts > 0 ? 'What a ride!' : 'Brr… try again!', { y: 178, k: clamp(g.endT / 0.35), t: g.t, tone: 'sky', got: starsOf(g.right, g.need) });
  } };
}

// ================================================================ Balloon Ride
// The balloon stands at the bottom and the world sinks: high goes from 0 (over the fields) to 1 (over the clouds) while the words are spelled.
const COL = (k) => 80 + k * 100, TOP = 386, WORD_Y = 44;
/** Where a row of bubbles is drawn: the game counts from -50 to 400, the picture starts right under the word card. */
const rowY = (y) => 147 + clamp((y + 50) / 450) * (370 - 147);
const PILOT = { ...K.LOOKS.vy, top: '#e8705a' };

/** Far mountains with the blue land in front of them; it goes on far below, so there is never a hole between it and the fields. */
function farLand(c) {
  if (P.scene(c, 'balloon_far', 0, 0, 560, 330)) return;
  K.mountains(c, 560, 132, 126, '#a3bfdf', { n: 4, seed: 0.6 }); K.mountains(c, 600, 136, 70, '#8fb0d6', { n: 5, seed: 0.2 }); c.fillStyle = '#9cc4cf'; c.fillRect(0, 131, 560, 200);
  for (const [y, amp, col, seed] of [[150, 20, '#9cc4cf', 1], [182, 22, '#a4cfb8', 3.1], [226, 26, '#a9d5a0', 5]]) K.hills(c, 560, y, amp, col, { seed, deep: 200, n: 3 });
  for (let i = 0; i < 26; i++) { const x = i * 22 + chance(i) * 12, y = 176 + chance(i + 5) * 12; K.puffs(c, [[x, y, 5], [x + 6, y + 1, 4], [x - 5, y + 2, 4]], '#7fb59a', null); }
}
function fields(c) {
  if (P.scene(c, 'balloon_fields', 0, 0, 560, 250)) return;
  K.hills(c, 560, 62, 40, '#9fcf7c', { seed: 2.2, deep: 200, n: 3 });
  for (const [x, y, w, col] of [[60, 74, 74, '#e8cf6a'], [210, 66, 60, '#c6dc74'], [470, 70, 80, '#e8b85e'], [350, 82, 66, '#86c168']]) { K.oval(c, x, y, w, 14, col, null); for (let i = -3; i <= 3; i++) K.line(c, [[x + i * w * 0.2 - 6, y - 8 + Math.abs(i)], [x + i * w * 0.26 + 4, y + 9 - Math.abs(i)]], K.darker(col, 0.1), 1.6); }
  K.hills(c, 560, 126, 34, '#82c262', { seed: 0.4, deep: 160, n: 2 });
  K.shape(c, () => { c.moveTo(330, 98); c.bezierCurveTo(300, 124, 410, 134, 360, 164); c.bezierCurveTo(330, 190, 420, 206, 400, 250); c.lineTo(476, 250); c.bezierCurveTo(470, 200, 384, 188, 402, 164); c.bezierCurveTo(440, 134, 326, 124, 340, 98); }, '#6fc0e6', null);
  K.bend(c, [352, 128], [386, 140], [378, 156], '#c8ecfa', 2.4); K.bend(c, [386, 196], [414, 210], [424, 236], '#c8ecfa', 2.6);
  for (const [n, x, y, s] of [['house', 92, 120, 40], ['house', 136, 132, 46], ['tower', 498, 108, 48], ['house', 470, 134, 38]]) K.item(c, n, x, y, s, n === 'house' && x > 100 && x < 200 ? { roof: '#4a86b8' } : {});
  for (const [x, y, h] of [[24, 128, 40], [52, 142, 46], [184, 128, 36], [236, 120, 32], [254, 134, 40], [540, 146, 46], [438, 132, 30], [300, 118, 28]]) K.tree(c, x, y, h, { leaf: x % 3 ? 'green' : 'dark' });
  K.hills(c, 560, 196, 26, '#63ac50', { seed: 4, deep: 90, n: 3 });
  for (const [x, w] of [[30, 60], [200, 54], [286, 40], [520, 64]]) K.bush(c, x, 206, w, { edge: null, col: '#4f9a45' });
}
/** A bank of clouds that fills the lower edge high up in the sky. */
function cloudSea(c) {
  if (P.scene(c, 'balloon_clouds', 0, 0, 576, 210)) return;
  for (const [y, col, r, n] of [[52, '#e9d3ee', 34, 11], [82, '#f8e6f2', 40, 9], [116, '#ffffff', 46, 8]]) { const list = []; for (let i = 0; i <= n; i++) list.push([i * 576 / n + chance(i + y) * 16 - 8, y + chance(i * 3 + y) * 14, r * (0.75 + chance(i + 40 + y) * 0.45)]); K.puffs(c, list, col, null); c.fillStyle = col; c.fillRect(0, y + 10, 576, 200); }
}
const envelope = (c, k = 1) => { c.moveTo(-11 * k, 98); c.bezierCurveTo(-27 * k, 76, -52 * k, 64, -52 * k, 40); c.bezierCurveTo(-52 * k, 13, -29 * k, 0, 0, 0); c.bezierCurveTo(29 * k, 0, 52 * k, 13, 52 * k, 40); c.bezierCurveTo(52 * k, 64, 27 * k, 76, 11 * k, 98); };
/** The silk of the balloon: 116 × 112, its top in the middle at (58, 6). */
function silk(c) {
  P.want('b_balloon'); if (P.pic(c, 'bl_silk', 58, 6)) return;
  K.at(c, 58, 6, {}, () => {
    K.shape(c, () => envelope(c), C.red, null);
    K.inside(c, () => envelope(c), () => {
      for (const [k, col] of [[0.8, '#ffd24a'], [0.52, C.red], [0.2, '#ffd24a']]) K.shape(c, () => envelope(c, k), col, null);
      K.shape(c, () => { c.moveTo(-56, 44); c.quadraticCurveTo(0, 62, 56, 44); c.lineTo(56, 56); c.quadraticCurveTo(0, 76, -56, 56); }, '#2f8fb8', '#1f6a90', 1.6);
      for (let i = -2; i <= 2; i++) K.star(c, i * 20, 60 - i * i * 1.7, 5.6 - Math.abs(i) * 0.7, '#fff6d8', null);
      c.fillStyle = 'rgba(90,20,10,.16)'; c.beginPath(); c.moveTo(22, -4); c.bezierCurveTo(46, 26, 36, 66, 8, 100); c.lineTo(60, 100); c.lineTo(60, -4); c.fill();
      K.oval(c, -26, 24, 6, 14, 'rgba(255,255,255,.6)', null, 0, 0.5); K.oval(c, -34, 44, 3, 5, 'rgba(255,255,255,.5)', null, 0, 0.3); });
    K.shape(c, () => envelope(c), null, INK, 2.8); K.box(c, -13, 95, 26, 7, 3, '#b3743a', INK, 2.2);
  });
}
/** The basket: 60 × 40, its rim in the middle at (30, 8). */
function basket(c) {
  P.want('b_balloon'); if (P.pic(c, 'bl_basket', 30, 8)) return;
  K.at(c, 30, 8, {}, () => {
    const b = () => { c.moveTo(-20, 0); c.lineTo(20, 0); c.quadraticCurveTo(20, 24, 15, 27); c.lineTo(-15, 27); c.quadraticCurveTo(-20, 24, -20, 0); }; K.shape(c, b, '#dfa357', null);
    K.inside(c, b, () => { for (let r = 0; r < 4; r++) for (let i = -3; i <= 3; i++) K.box(c, i * 9 - 3.6 + (r % 2) * 4.5, 4 + r * 6, 7, 4, 2, r % 2 ? '#c9853c' : '#f0bd74', null); c.fillStyle = 'rgba(90,40,10,.16)'; c.fillRect(8, 0, 20, 30); }); K.shape(c, b, null, INK, 2.6);
    K.box(c, -23.5, -3.5, 47, 8, 4, '#edb96c', INK, 2.4);
    for (const k of [-1, 1]) K.oval(c, k * 22, 14, 5, 6.5, '#b98a52', INK, 2);
  });
}
/** A soap bubble for a letter: 76 × 76. state: '' | 'right' | 'wrong'. */
function soap(c, state) {
  if (P.pic(c, 'bl_bubble', 38, 38, 1, { col: state === 'right' ? '#b4ecbc' : state === 'wrong' ? '#ffc2ae' : '#e2f2fd' })) { P.pic(c, 'bl_shine', 38, 38); return; }
  const g = c.createRadialGradient(30, 26, 4, 38, 38, 32); const [a, b, e] = state === 'right' ? ['#f2fff2', '#a5e6ae', '#1f7a36'] : state === 'wrong' ? ['#fff4ee', '#ffb9a2', '#b03a20'] : ['#ffffff', '#d3ecfb', '#2f6fa8']; g.addColorStop(0, a); g.addColorStop(0.6, a); g.addColorStop(1, b);
  K.oval(c, 38, 38, 32, 32, g, e, 3);
  if (!state) { K.arc(c, 38, 38, 27.6, 0.25, 1.25, '#f7a8d0', 3); K.arc(c, 38, 38, 27.6, 1.35, 2.1, '#ffd98a', 3); K.arc(c, 38, 38, 27.6, -0.75, 0.12, '#9fe0c8', 3); }
  K.oval(c, 22, 20, 7, 3.6, 'rgba(255,255,255,.95)', null, 0, -0.8); K.oval(c, 38, 11.6, 3, 1.7, 'rgba(255,255,255,.95)', null);
}
/** A small bird with moving wings that flies to the right. */
function gull(c, x, y, s, t, flip) { const f = Math.sin(t * 7); K.at(c, x, y, { s, flip }, () => { if (P.pic(c, f > 0.35 ? 'bl_gull~up' : f < -0.35 ? 'bl_gull~down' : 'bl_gull~mid')) return; K.bend(c, [-1, 0], [-7, -8 * f - 3], [-15, -3 * f], NAVY, 2.6); K.bend(c, [1, 0], [7, -8 * f - 3], [15, -3 * f], NAVY, 2.6); K.oval(c, 1, 0.6, 5, 2.6, '#ffffff', NAVY, 1.8); }); }

export function balloonArt() {
  const tick = clock(), fx = new K.Fx(), low = K.layer(560, 560, (c) => { K.sky(c, 560, 560, '#5fb4ea', '#b4e0f5', '#fff2d4'); K.sun(c, 530, 158, 26); }), high = K.layer(560, 560, (c) => { K.sky(c, 560, 560, '#3d5fb4', '#8f86cc', '#ffc6b0'); K.stars(c, 560, 330, 34, 0); K.moon(c, 530, 158, 22); });
  const peaks = K.layer(560, 330, farLand), land = K.layer(560, 250, fields), sea = K.layer(576, 210, cloudSea), puff = (z) => K.layer(130 * z, 80 * z, (c) => K.cloud(c, 66 * z, 50 * z, 1.7 * z)), clouds = [puff(0.42), puff(0.72), puff(1.05)], silkL = K.layer(116, 112, silk, 1.2), basketL = K.layer(60, 40, basket, 1.3), paper = K.layer(560, 112, (c) => K.card(c, 20, 14, 520, 88, { tone: 'sky' }));
  const pearl = { '': K.layer(76, 76, (c) => soap(c, ''), 1.15), right: K.layer(76, 76, (c) => soap(c, 'right'), 1.15), wrong: K.layer(76, 76, (c) => soap(c, 'wrong'), 1.15) };
  let flash = null, row = null, fly = null, landed = null, ghosts = [], up = 0, lean = 0, glow = 0, beat = 0, age = 0;
  const slot = (n, i) => { const w = Math.min(50, 470 / n); return [280 + (i - (n - 1) / 2) * w, w - 6]; };
  const watch = (g, dt, wd, total) => {
    if (g.row !== row) { if (row && !(flash && !flash.ok)) row.cols.forEach((col, k) => { if (!(flash && k === row.a)) ghosts.push({ ch: row.letters[k], x: COL(col), y: rowY(400), t: 0 }); }); row = g.row; age = 0; }
    if (g.flash !== flash) { const f = g.flash;
      if (f && f.ok) { const i = g.i - 1; fly = { ch: g.row.letters[g.row.a], x: COL(g.col), y: rowY(400), to: slot(wd.word.length, i)[0], i, n: g.n, t: 0 }; fx.sparkle(COL(g.col), rowY(400), 10, 48); glow = 1; if (f.end) { for (const k of [-1, 1]) fx.confetti(280 + k * 150, 150, 18, 0.8); for (const k of [-1, 1]) fx.love(clamp(g.x + k * 72, 24, 536), 452, 2); } }
      else if (f) { fx.splash(COL(g.col), rowY(400) + 36, 12, '#ffffff', 0.5); beat = 0.001; }
      flash = f; }
    if (fly) { fly.t += dt / 0.36; if (fly.t >= 1) { landed = { i: fly.i, n: fly.n, t: 0 }; fly = null; } }
    if (landed && (landed.t += dt / 0.35) >= 1) landed = null;
    ghosts = ghosts.filter((q) => (q.t += dt / 0.55) < 1); age += dt; glow = Math.max(0, glow - dt * 1.4); if (beat) { beat += dt / 0.9; if (beat >= 1) beat = 0; }
    const goal = g.over ? (g.hearts > 0 ? 1 : 0.1) : (g.n + (wd ? g.i / wd.word.length : 0)) / Math.max(1, total); up += (goal - up) * Math.min(1, dt * (g.over ? 1.6 : 0.8));
    lean += (clamp((COL(g.col) - g.x) * 12 / 3600, -0.24, 0.24) - lean) * Math.min(1, dt * 9); fx.update(dt);
  };
  const bubble = (c, ch, x, y, state, o = {}) => K.at(c, x, y, o, () => { pearl[state].draw(c, -38, -38); K.label(c, ch, 0, 1, 34, state === 'right' ? '#12491f' : state === 'wrong' ? '#6e1c0e' : NAVY); });
  const ride = (c, g) => {
    const wrong = flash && !flash.ok, gone = flash ? (flash.ok ? (flash.end ? 1.3 : 0.25) : 1.2) - flash.t : 0, fall = g.over && g.hearts <= 0, joy = (flash && flash.end) || (g.over && !fall), mood = joy ? 'glad' : wrong || fall ? 'sorry' : glow > 0.3 ? 'glad' : 'happy';
    const y = TOP + Math.sin(g.t * 1.7) * 3 + (wrong ? Math.sin(clamp(gone / 0.9) * Math.PI) * 12 : 0) - (joy ? Math.abs(Math.sin(g.t * 5)) * 5 : 0) - glow * 4 + (fall ? Math.min(26, g.endT * 22) : 0), x = g.x + (wrong ? K.shake(clamp(gone / 0.6), 8) : 0), puffed = 1 + Math.sin(g.t * 2.1) * 0.012 + glow * 0.05 - (wrong || fall ? 0.05 : 0);
    K.at(c, x, y + 98, { r: lean + Math.sin(g.t * 1.2) * 0.02 }, () => {
      for (const k of [-1, 1]) { K.line(c, [[k * 11, 0], [k * 20, 30]], '#6b4423', 2.2); K.line(c, [[k * 34, -28], [k * 21, 30]], 'rgba(107,68,35,.75)', 1.6); }
      K.at(c, 0, 0, { sx: puffed, sy: wrong || fall ? 0.95 : 1 }, () => silkL.draw(c, -58, -104));
      const f = 6 + Math.sin(g.t * 23) * 1.6 + glow * 9; K.oval(c, 0, 1 - f * 0.6, 4.6, f, '#ff9a2e', null); K.oval(c, 0, 2 - f * 0.4, 2.4, f * 0.6, '#fff0a0', null);
      K.at(c, 0, 0, { r: -lean * 0.8 }, () => {
        K.shape(c, () => { c.moveTo(-9, 27); c.quadraticCurveTo(0, 22, 9, 27); c.lineTo(12, 40); c.lineTo(-12, 40); }, PILOT.top, INK, 2.2);
        K.face(c, PILOT, 0, 17, 14.5, { mood, t: g.t, tilt: lean * 0.6 });
        const hands = (k) => { const hx = joy ? k * 25 : k * 13, hy = joy ? 8 + Math.sin(g.t * 13 + k) * 3 : 31; K.limb(c, joy ? [[k * 9, 30], [k * 19, 24], [hx, hy]] : [[k * 9, 29], [hx, hy]], 5, PILOT.top, INK, 2); return [hx, hy]; };
        if (joy) for (const k of [-1, 1]) { const [hx, hy] = hands(k); K.oval(c, hx, hy, 3.8, 3.8, PILOT.skin, INK, 1.9); }
        basketL.draw(c, -30, 24); if (!joy) for (const k of [-1, 1]) K.oval(c, k * 12, 31, 4, 3.4, PILOT.skin, INK, 1.9); });
    });
  };
  return { fx, draw(c, g, { word: wd = null, total = 5 } = {}) {
    watch(g, tick(g.t), wd, total); const far = ease(clamp((up - 0.3) / 0.6));
    if (far < 1) flat(c, low); if (far > 0) K.at(c, 0, 0, { a: far }, () => flat(c, high));
    if (up < 0.98) { flat(c, peaks, 0, 262 + up * 230); }
    // clouds in depth sink past the balloon: small and slow far away, big and quick near by
    for (let i = 0; i < 5; i++) K.at(c, 0, 0, { a: 0.75 }, () => clouds[0].draw(c, loop(i * 127 + 60 + g.t * 3, 640) - 67, loop(i * 131 + 120 + g.t * 9, 620) - 57));
    if (up < 0.9) flat(c, land, 0, 372 + up * 330);
    if (up > 0.45) { const k = ease(clamp((up - 0.45) / 0.45)); flat(c, sea, Math.sin(g.t * 0.3) * 6 - 8, 566 - 138 * k); }
    for (let i = 0; i < 4; i++) { const z = i < 2 ? 1.05 : 0.72; clouds[i < 2 ? 2 : 1].draw(c, [40, 520, 200, 380][i] + Math.sin(g.t * 0.2 + i) * 10 - 65 * z, loop(i * 173 + 90 + g.t * 24, 690) - 60 - 40 * z); }
    for (let i = 0; i < 3; i++) { const q = g.t * 26 - i * 24; gull(c, loop(q, 760) - 80, 188 + (i % 2) * 15 + i * 6 + Math.sin(g.t + i) * 5, 0.8, g.t + i * 0.4); } gull(c, 620 - loop(g.t * 19 + 200, 800), 318 + Math.sin(g.t * 0.8) * 10, 1.05, g.t * 0.9 + 2, true);
    for (const q of ghosts) bubble(c, q.ch, q.x, q.y + q.t * 74, '', { a: 1 - q.t });
    ride(c, g);
    if (row && g.showT <= 0 && !g.over) row.cols.forEach((col, k) => { const caught = flash && flash.ok && k === row.a, bad = flash && !flash.ok && col === g.col, good = flash && !flash.ok && k === row.a, rest = flash && !bad && !good; if (caught) return;
      const gone = bad || good ? 1.2 - flash.t : 0, q = flash && flash.ok ? clamp((flash.end ? 1.3 : 0.25) - flash.t, 0, 0.5) / 0.5 : 0, st = bad ? 'wrong' : good ? 'right' : '', x = COL(col) + Math.sin(g.t * 1.9 + k * 2) * 3 + (bad ? K.shake(clamp(gone / 0.6), 9) : 0), y = rowY(g.y) + Math.sin(g.t * 2.6 + k * 1.7) * 2.4 + q * 60;
      bubble(c, row.letters[k], x, y, st, { s: Math.max(0.01, K.pop(age / 0.3)) * (good ? 1 + 0.12 * Math.sin(clamp(gone / 0.4) * Math.PI) : 1), a: rest ? (flash.ok ? (flash.end ? 1 - q : 1 - q * 0.6) : 0.55) : 1, sx: 1 + Math.sin(g.t * 3.1 + k) * 0.015, sy: 1 - Math.sin(g.t * 3.1 + k) * 0.015 });
      if (st) (good ? K.tick : K.cross)(c, x + 25, y - 25, 13, true, clamp(gone / 0.25)); });
    // the word card
    fx.draw(c); flat(c, paper); if (wd) { const n = wd.word.length, full = g.showT > 0 || (flash && flash.end) || g.over;
      for (let i = 0; i < n; i++) { const [x, w] = slot(n, i), here = (full || i < g.i) && !(fly && fly.n === g.n && fly.i === i), next = !full && i === g.i && !here, hop = flash && flash.end ? Math.max(0, Math.sin(g.t * 9 - i * 0.7)) * 4 : 0;
        const big = landed && landed.i === i && landed.n === g.n ? Math.sin(landed.t * Math.PI) * 4 : 0;
        K.box(c, x - w / 2 - big * 0.6, WORD_Y - 21 - hop - big * 0.6, w + big * 1.2, 43 + big * 1.2, 8, here ? (full ? '#c9f2cc' : '#ffe9a8') : next ? '#fff7d8' : '#e6f1f9', here ? (full ? '#2a8a3e' : '#a8662a') : next ? C.orange : '#9fc0d8', next ? 3 : 2.2);
        if (here) K.label(c, wd.word[i], x, WORD_Y + 1 - hop, 30 + Math.round(big), full ? '#12491f' : TEXT); else K.line(c, [[x - w * 0.26, WORD_Y + 13], [x + w * 0.26, WORD_Y + 13]], next ? C.orange : '#7fa6c4', 3); }
      K.label(c, `${wd.vi}${g.showT > 0 ? ' · Remember the word!' : ''}`, 280, 85, 17, NAVY, { max: 490, weight: 700 }); }
    if (fly) { const k = ease(clamp(fly.t)); bubble(c, fly.ch, fly.x + (fly.to - fly.x) * k, fly.y + (WORD_Y - fly.y) * k - Math.sin(k * Math.PI) * 20, '', { s: 1 - 0.35 * k }); }
    lives(c, g.hearts, beat);
    if (g.over) K.endCard(c, `${g.right} / ${total}`, g.hearts > 0 ? 'A lovely flight!' : 'The balloon came down…', { y: 178, k: clamp(g.endT / 0.35), t: g.t, tone: 'sky', got: starsOf(g.right, g.need) });
  } };
}
