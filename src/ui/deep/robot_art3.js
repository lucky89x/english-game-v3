// (23/12, turn 150) Robot Builder, what was made in Blender (tools/boards/b_robot.py: the atlas b_robot): the parts of the robot, the stations of the track,
// the big wheel, the stage. Every function gives false while the pictures are not there yet; then robot_art.js and robot_art2.js draw the flat ones.
// The places are those of the old drawings, so nothing that is pressed or read has moved.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

export const want = () => P.want('b_robot');
/** Light that gets weaker towards its edge: no hard rim. rgb: '255,240,150'. */
export function light(c, x, y, rx, ry, rgb, a) { K.at(c, x, y, { sx: rx, sy: ry }, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.6})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); }); }
const has = (n) => P.has(n), pic = (c, n, x = 0, y = 0, s = 1, tints = {}) => P.pic(c, n, x, y, s, tints);
/** A long part between two points; long: how long it is in the picture. */
function between(c, n, x0, y0, x1, y1, long, wide = 1) { const d = Math.hypot(x1 - x0, y1 - y0); K.at(c, x0, y0, { r: Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, sx: wide, sy: d / long }, () => pic(c, n)); }

// ---------------------------------------------------------------- the robot
/** What sits on the head, with the light, the flash, the sound or the waves while it works. */
export function gadget(c, id, on, t) {
  if (!has('rb_' + id)) return false;
  if (id === 'lamp') {
    if (on) light(c, 0, -28, 76, 70, '255,240,150', 0.85); pic(c, on ? 'rb_lamp~on' : 'rb_lamp');
    if (on) for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + i * 0.16), r = 37 + Math.sin(t * 9 + i) * 2.4; K.line(c, [[Math.cos(a) * r, -28 + Math.sin(a) * r], [Math.cos(a) * (r + 10), -28 + Math.sin(a) * (r + 10)]], '#ffb21e', 3.6); }
  } else if (id === 'camera') { pic(c, 'rb_camera'); if (on) K.star(c, -10, -54, 22, '#fffbe0', '#ffb21e', 2.4, 8, 0.42); } else if (id === 'speaker') {
    K.at(c, 0, 0, { s: on ? 1 + Math.sin(t * 24) * 0.035 : 1 }, () => pic(c, 'rb_speaker')); if (on) for (const k of [-1, 1]) for (let i = 0; i < 2; i++) K.arc(c, k * 36, -28, 9 + i * 9 + (t * 20) % 5, k > 0 ? -0.7 : Math.PI - 0.7, k > 0 ? 0.7 : Math.PI + 0.7, '#7a4fb0', 3);
  } else {
    pic(c, 'rb_radar'); const s = on ? Math.cos(t * 5) : 0.94; K.at(c, 0, -20, { sx: Math.abs(s) < 0.3 ? 0.3 : s, r: -0.18 }, () => pic(c, 'rb_dish'));
    if (on) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; K.at(c, 0, -50, { a: 1 - u }, () => K.arc(c, 0, 0, 10 + u * 48, Math.PI * 1.15, Math.PI * 1.85, '#18a06a', 4)); }
  }
  return true;
}
/** What a hand holds; (0, 0) is the hand. */
export function tool(c, id, on, t) {
  if (!has('rb_' + id)) return false;
  if (id === 'mop') K.at(c, 0, 0, { r: on ? Math.sin(t * 16) * 0.16 : 0 }, () => pic(c, 'rb_mop')); else if (id === 'drill') pic(c, 'rb_drill', on ? Math.sin(t * 60) * 1.6 : 0, 0); else pic(c, 'rb_' + id);
  if (id === 'magnet' && on) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; K.at(c, 3, 92 - u * 22, { a: Math.sin(u * Math.PI) }, () => K.arc(c, 0, -14, 15, 0.5, Math.PI - 0.5, '#e8443a', 3)); }
  if (id === 'hose' && !on) K.item(c, 'drop', 43, 27, 15); return true;
}
/** What it moves on; the hip is at y = -60. */
export function base(c, id, m) {
  if (!has('rb_' + ({ wheels: 'wheel', legs: 'shoe', boat: 'boat', springs: 'spring' }[id] || 'stand'))) return false;
  if (id === 'wheels') { pic(c, 'rb_chassis'); for (const k of [-1, 1]) K.at(c, k * 38, -25, { r: m.roll }, () => pic(c, 'rb_wheel')); } else if (id === 'boat') pic(c, 'rb_boat', 0, Math.sin(m.t * 2.4) * 1.4); else if (id === 'legs') {
    for (const k of [-1, 1]) { const s = Math.sin(m.t * 11) * m.walk * k, up = Math.max(0, s) * 9, x = k * 27 + s * 9, kx = k * 30 + s * 6, ky = -36 - up * 0.6; between(c, 'rb_shin', k * 25, -60, kx, ky, 40, 0.86); between(c, 'rb_shin', kx, ky, x, -12 - up, 40, 0.86); pic(c, 'rb_knee', kx, ky, 0.94); pic(c, 'rb_shoe', x, -up); } pic(c, 'rb_hip', 0, -60);
  } else if (id === 'springs') { const top = -56 + m.press * 22; for (const k of [-1, 1]) { K.at(c, k * 26, top, { sy: (-11 - top) / 48 }, () => pic(c, 'rb_spring')); pic(c, 'rb_foot', k * 26, 0); } pic(c, 'rb_hip', 0, top - 3); } else pic(c, 'rb_stand');
  return true;
}
export const solid = () => has('rb_body') && has('rb_head');
/** One arm from the shoulder over the elbow to the hand; empty: the hand is a claw. */
export function arm(c, sx, sy, ex, ey, hx, hy) { between(c, 'rb_tube', sx, sy, ex, ey, 40, 1.05); between(c, 'rb_tube', ex, ey, hx, hy, 40, 1.05); pic(c, 'rb_hand', ex, ey, 0.82); }
export const claw = (c, x, y, up) => K.at(c, x, y, { r: up ? Math.PI : 0 }, () => pic(c, 'rb_claw')), joints = (c, sx, sy, hx, hy) => { pic(c, 'rb_hand', hx, hy, 0.94); pic(c, 'rb_shoulder', sx, sy); };
export const neck = (c) => pic(c, 'rb_neck'), body = (c, col) => pic(c, 'rb_body', 0, 0, 1, { col }), head = (c, col) => pic(c, 'rb_head', 0, 0, 1, { col }), aerial = (c) => pic(c, 'rb_aerial', 0, -74);
export const spanner = (c, off) => pic(c, 'rb_spanner', 0, 0, 0.92, { col: off ? '#a4aebc' : '#f28a30' });

// ---------------------------------------------------------------- the stations of the track
/** What stands still at a station; (0, 0) is the ground in its middle. */
const BACK = {
  lamp: (c) => pic(c, 'rs_cave'), camera: (c) => { K.flower(c, 84, 0, 1.1, K.C.pink); K.flower(c, 12, 0, 0.9, '#ffffff'); return pic(c, 'rs_post'); }, speaker: (c) => pic(c, 'rs_bench'), hose: (c, n) => n.pic === 'wash' || pic(c, 'rs_pot'), drill: (c) => pic(c, 'rs_planks'),
  wheels: (c) => { pic(c, 'rs_lane', 0, 25); return pic(c, 'rs_flag'); }, legs: (c) => { pic(c, 'rs_stairs'); K.flower(c, 108, -86, 1, K.C.pink); return true; }, boat: (c) => { for (const x of [-94, 96]) pic(c, 'rs_reeds', x, 12, 0.9); return pic(c, 'rs_pond', 0, 14); }, springs: (c, n) => pic(c, n.pic === 'gap' ? 'rs_hole' : 'rs_bricks'),
};
export const back = (c, n) => has('rs_cave') && !!BACK[n.part] && BACK[n.part](c, n);
export const mud = (c, a) => has('rs_mud') && K.at(c, 0, 3, { a }, () => pic(c, 'rs_mud')) !== null, bits = (c, keys, i) => pic(c, keys ? 'rs_key' : 'rs_nail', 0, 0, 1, { col: i % 2 ? '#f2c230' : '#dfe6ee' });
export const bloom = (c, col) => pic(c, 'rs_bloom', 0, 0, 1, { col }), goal = (c, x) => pic(c, 'rs_goal', x, 0), belt = (c, x, y) => pic(c, 'rs_belt', x, y), stage = (c, x, y) => pic(c, 'rf_stage', x, y);

// ---------------------------------------------------------------- the big wheel
const RINGS = new Map(), veiled = (id, w, h, veil, paint) => { let l = RINGS.get(id); if (!l) RINGS.set(id, l = K.layer(w, h, (d) => { K.at(d, w / 2, h / 2, {}, () => paint(d)); if (veil) { d.save(); d.globalCompositeOperation = 'source-atop'; d.globalAlpha *= veil[1]; d.fillStyle = veil[0]; d.fillRect(0, 0, w, h); d.restore(); } })); return l; };
/** u: how far it has turned; half: every second cabin is still missing; veil: [colour, 0-1], the dark or the storm that lies on it. */
export function wheel(c, x, y, R, u, { lit = false, half = false, veil = null, cols }) {
  if (!has('rf_ring')) return false; const s = R / 104, v = veil ? veil[0] : '', put = (id, w, h, paint, px, py, r = 0) => { const l = veiled(id + v, w, h, veil, paint); K.at(c, px, py, { s, r }, () => l.draw(c, -w / 2, -h / 2)); };
  put('legs', 180, 300, (d) => pic(d, 'rf_legs'), x, y); put('ring', 230, 230, (d) => pic(d, 'rf_ring'), x, y, u); if (lit) for (let i = 0; i < 10; i++) { const a = u + i * K.TAU / 10 + 0.31; K.oval(c, x + Math.cos(a) * R, y + Math.sin(a) * R, 5, 5, '#fff0a0', null); }
  for (let i = 0; i < 10; i++) { if (half && i % 2) continue; const a = u + i * K.TAU / 10, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R; if (lit) light(c, px, py + 9 * s, 34 * s, 33 * s, '255,226,120', 0.55); put('cabin' + i % 6, 40, 52, (d) => pic(d, 'rf_cabin', 0, 0, 1, { col: cols[i % 6] }), px, py); }
  put('hub', 36, 36, (d) => pic(d, 'rf_hub'), x, y); return true;
}
/** A finished picture of the fair without its wheel, with the dark or the storm on it. */
export function fairScene(c, mode, veil, w, h) { if (!P.scene(c, 'robot_fair_' + ({ morning: 'morning', lit: 'lit' }[mode] || 'day'), 0, 0, w, h)) return false; if (veil) { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha *= veil[1]; c.fillStyle = veil[0]; c.fillRect(0, 0, w, h); c.restore(); } return true; }
export const scene = P.scene;
