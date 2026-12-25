// (25/12) The armour on the hero's body. Every piece is built on the measured body of that hero (core/bodyfit.js): the breastplate follows the chest and the
// waist, the shoulder pieces sit on the shoulder joints, and all of it is skinned to the hero's own bones, so it bends, runs and strikes with her.
// One mesh for the painted parts and one for the glowing parts: two draw calls a piece. What a piece looks like is in core/gearlooks.js (wearOf);
// tools/icons builds the same thing on a tailor's dummy for the picture in the shop.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BODY } from '../core/bodyfit.js';
import { ITEMS } from '../core/rules.js';
import { wearOf, lookOf, EL_STYLE } from '../core/gearlooks.js';
import { Kit, M4, MARKS, claw } from './gearlook.js';
import { lightHero } from './herolight.js';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (t) => t * t * (3 - 2 * t), bump = (x, w) => Math.exp(-(x / w) * (x / w));
/** Where things sit on each body (metres of the bind pose): hem, waist and the top edge of the breastplate in front, behind and under the arm; the shoulder
 *  [x, y, z, radius of the sleeve]; how far the shoulder piece leans outward; how big its ornament is; which hips have room for plates.
 *  badge: the size of the emblem (on the dummy larger: at 56 pixels it tells the lands apart); band: where the shoulder straps begin when a scarf lies over the top edge; wide: the clothes are not the same on both sides, take the wider one; sign: where the emblem goes when a scarf covers the chest [y, z]; behind: how far
 *  a cape keeps off the ribbons on the back; tail: how far it leans away from a wide skirt; long: how long it is (Luna's hair, whose tips go with her legs, must fall over it); neck: where the stone of an amulet lies [y, z] (Mika has a bell there: hers hangs from the belt). */
export const FIT = {
  hero: { hem: 0.835, waist: 0.875, front: 0.954, back: 0.96, side: 0.945, band: 1.0, add: 0.004, arm: [0.15, 1.06, 0.078, 0.082], lean: 0.75, skirt: 0, cap: 0.135, wide: true, sign: [0.96, 0.259], behind: 0.06, tail: 0.18, neck: [1.06, 0.178], charm: [0.3, 0.775] },
  girl1: { hem: 0.875, waist: 0.93, front: 1.078, back: 1.075, side: 1.03, arm: [0.112, 1.102, -0.045, 0.047], lean: 0.7, skirt: 1, cap: 0.125, tail: 0.02, long: 0.31, neck: [1.112, 0.012], charm: [0.75, 0.83] },
  girl2: { hem: 0.895, waist: 0.95, front: 1.09, back: 1.1, side: 1.055, arm: [0.108, 1.122, -0.05, 0.045], lean: 0.7, skirt: 0, cap: 0.14, tail: 0.17, charm: [-0.75, 0.85] },
  boy1: { hem: 0.475, waist: 0.54, front: 0.725, back: 0.735, side: 0.625, arm: [0.175, 0.71, -0.06, 0.082], lean: 1.05, skirt: 0, cap: 0.24, wide: true, behind: 0.015, neck: [0.752, 0.125], charm: [0.75, 0.42] },
  ngoc: { hem: 0.965, waist: 1.03, front: 1.215, back: 1.235, side: 1.11, arm: [0.165, 1.214, 0, 0.08], lean: 0.75, skirt: 0, cap: 0.16, wide: true, behind: 0.02, neck: [1.225, 0.13], tail: 0.15, charm: [0.3, 0.88] },
  dummy: { hem: 0.545, waist: 0.6, front: 0.765, back: 0.775, side: 0.69, arm: [0.135, 0.765, 0, 0.05], lean: 0.7, skirt: 1, cap: 0.2, badge: 0.95, neck: [0.72, 0.112], charm: [0.75, 0.5] },
};
/** The tailor's dummy of the shop's pictures: a slim body with a waist. */
const oval = (y, a, c) => [[y * 1000, 0, 0], Array.from({ length: 32 }, (_, i) => { const t = i / 32 * TAU; return 1000 / Math.hypot(Math.sin(t) / a, Math.cos(t) / c); }), y < 0.56 ? [1, 0, 0] : y < 0.68 ? [0, 1, 0] : [0, 0, 1]];
BODY.dummy = { J: {}, top: 1.1, low: 0, rows: [[0.46, 0.125, 0.098], [0.5, 0.122, 0.095], [0.54, 0.112, 0.086], [0.58, 0.1, 0.077], [0.6, 0.097, 0.075], [0.62, 0.099, 0.077], [0.66, 0.108, 0.086], [0.7, 0.115, 0.093], [0.74, 0.114, 0.09], [0.77, 0.1, 0.078], [0.8, 0.076, 0.062]].map((r) => oval(...r)) };

const BONES = ['hips', 'spine', 'chest', 'shoulderL', 'shoulderR', 'upper_armL', 'upper_armR', 'thighL', 'thighR'], only = (i) => () => [[i, 1]];
const tops = new Map();
/** The clothes of a body as a smooth closed surface: at(angle, y, off) -> [x, y, z], angle 0 = front, a quarter turn = the left side. Bags, bows and the gaps under
 *  the arms are left out: each row is made the same on both sides, spanned like a tight ribbon, and evened out from row to row. */
export function torso(kind) {
  if (tops.has(kind)) return tops.get(kind);
  const { rows } = BODY[kind], { cap, wide, add = 0 } = FIT[kind], N = 64, ang = (i) => i / N * TAU, zs = rows.map(([c]) => c[2] / 1000), z0 = zs.map((_, i) => (zs[Math.max(0, i - 2)] + zs[Math.max(0, i - 1)] + zs[i] + zs[Math.min(zs.length - 1, i + 1)] + zs[Math.min(zs.length - 1, i + 2)]) / 5), x0 = rows.reduce((s, [c]) => s + c[1], 0) / rows.length / 1000;
  let R = rows.map(([, r], j) => {
    const pts = []; for (let i = 0; i < 32; i++) { const a = r[i] / 1000, b = r[(32 - i) % 32] / 1000, d = Math.min(cap, wide ? Math.max(a, b) : Math.min(a || b, b || a)); if (d > 0.045) { const t = i / 32 * TAU; pts.push([Math.sin(t) * d, Math.cos(t) * d + zs[j] - z0[j]]); } }
    // the ribbon: how far the convex hull reaches along each angle
    const h = Array.from({ length: 128 }, (_, i) => { const t = i / 128 * TAU; return Math.max(0.01, ...pts.map(([x, z]) => x * Math.sin(t) + z * Math.cos(t))); });
    return Array.from({ length: N }, (_, i) => { let m = 9; for (let q = 0; q < 128; q++) { const c = Math.cos(ang(i) - q / 128 * TAU); if (c > 0.05) m = Math.min(m, h[q] / c); } return m; });
  });
  const R0 = R; for (let k = 0; k < 2; k++) R = R.map((r, j) => r.map((v, i) => { const a = R[Math.max(0, j - 1)], b = R[Math.min(R.length - 1, j + 1)], s = (r[(i + 1) % N] + r[(i + N - 1) % N]) / 2; return v * 0.4 + (a[i] + b[i]) * 0.2 + s * 0.2; }));
  R = R.map((r, j) => r.map((v, i) => Math.max(v, R0[j][i])));
  const ys = rows.map(([c]) => c[0] / 1000), find = (y) => { let j = 0; while (j < ys.length - 2 && ys[j + 1] < y) j++; return [j, clamp((y - ys[j]) / (ys[j + 1] - ys[j]))]; };
  const radius = (t, y) => { const [j, k] = find(y), u = ((t / TAU) % 1 + 1) % 1 * N, i = Math.floor(u) % N, f = u - Math.floor(u), n = (i + 1) % N, a = R[j][i] * (1 - f) + R[j][n] * f, b = R[j + 1][i] * (1 - f) + R[j + 1][n] * f; return a * (1 - k) + b * k; };
  const mid = (y) => { const [j, k] = find(y); return z0[j] * (1 - k) + z0[j + 1] * k; };
  const at = (t, y, off = 0) => { const r = radius(t, y) + off + add; return [x0 + Math.sin(t) * r, y, mid(y) + Math.cos(t) * r]; };
  const weights = (x, y) => { const [j, k] = find(y), a = rows[j][2], b = rows[j + 1][2]; return [0, 1, 2].map((i) => [i, a[i] * (1 - k) + b[i] * k]); };
  const o = { at, radius, mid, weights, x0 }; tops.set(kind, o); return o;
}

const C = new THREE.Color();
/** A colour made lighter (k > 0, towards white) or darker (k < 0). */
const tone = (hex, k) => { const c = C.set(hex); return k >= 0 ? c.lerp(new THREE.Color('#ffffff'), Math.min(0.75, k)) : c.multiplyScalar(1 + k); };
/** The kit of gearlook.js, every vertex tied to the bones as `this.w` says, and smooth surfaces with a colour that runs. */
class WearKit extends Kit {
  constructor() { super(); this.w = only(2); }
  add(geo, color, m = null, glow = false) {
    const keep = geo.attributes.color && (geo.index ? geo.toNonIndexed() : geo).attributes.color.array.slice(); super.add(geo, color || '#ffffff', m, glow);
    const list = glow ? this.glow : this.paint, g = list[list.length - 1], p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    if (keep) g.setAttribute('color', new THREE.BufferAttribute(keep, 3));
    for (let i = 0; i < n; i++) { const w = this.w(p.getX(i), p.getY(i), p.getZ(i)).filter(([, q]) => q > 0.001).slice(0, 4), s = w.reduce((a, [, q]) => a + q, 0) || 1; w.forEach(([b, q], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = q / s; }); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return this;
  }
  bones(w, fn) { const old = this.w; this.w = w; fn(); this.w = old; return this; }
  /** A smooth skin over f(u, v) -> [x, y, z], u and v 0..1; col(u, v) -> [colour, lighter or darker]. wrap: u closes on itself. */
  skin(nu, nv, f, col, { wrap = false, flip = false, glow = false } = {}) {
    const P = [], K = [], I = [], cols = wrap ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { P.push(...f(i / nu, j / nv)); const [hex, k = 0] = col(i / nu, j / nv), c = tone(hex, k); K.push(c.r, c.g, c.b); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * cols + i, b = j * cols + (i + 1) % cols, c = a + cols, d = b + cols; if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return this.add(g, null, null, glow);
  }
  /** A small round lump (moss, petals, rivets): few triangles. */
  pea(r, color, x, y, z, sx = 1, sy = sx, sz = sx, glow = false) { return this.add(new THREE.SphereGeometry(r, 7, 5), color, M4(x, y, z, 0, 0, 0, sx, sy, sz), glow); }
  /** A rounded border along a line of points. */
  cord(pts, r, color, { closed = false, seg = 0, glow = false, sides = 5 } = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.5), seg || pts.length * (closed ? 1 : 2), r, sides, closed), color, null, glow); }
}

// ---------------------------------------------------------------- the pieces
/** Heights that change round the body: keys [angle from the front 0..PI, y]. */
const edge = (keys) => (t) => { const a = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < a) i++; const [x0, y0] = keys[i], [x1, y1] = keys[i + 1]; return y0 + (y1 - y0) * smooth(clamp((a - x0) / (x1 - x0))); };
const topEdge = (F, d = 0) => edge([[0, F.front - 0.022 + d], [0.3, F.front - 0.008 + d], [0.62, F.front + 0.008 + d], [1.2, F.side + 0.012 + d], [1.6, F.side + d], [1.95, F.side + 0.012 + d], [2.5, F.back + d], [Math.PI, F.back - 0.008 + d]]);
const loop = (f, n = 36) => Array.from({ length: n }, (_, i) => f(i / n * TAU));
const near = (t) => Math.abs(Math.atan2(Math.sin(t), Math.cos(t)));

/** A breastplate: polished chest with a ridge, a belt, and three bands below it that overlap like a lobster's tail. */
function plate(k, T, F, L) {
  const top = topEdge(F), low = edge([[0, F.hem - 0.028], [0.45, F.hem - 0.004], [1.6, F.hem + 0.006], [Math.PI, F.hem - 0.004]]), h = F.front - F.waist, off = 0.011;
  const shine = (t, v) => 0.3 * bump(near(t) - 0.62, 0.24) * bump(v - 0.66, 0.24) - 0.3 * bump(v, 0.2) - 0.12 * bump(near(t), 0.07);
  k.skin(40, 8, (u, v) => { const t = u * TAU, y = F.waist + (top(t) - F.waist) * v, a = near(t); return T.at(t, y, off + 0.01 * bump(a, 0.2) * smooth(clamp(v * 1.6)) + 0.005 * bump(v - 0.55, 0.3) * bump(a - 0.6, 0.5)); }, (u, v) => [L.main, shine(u * TAU, v)], { wrap: true });
  for (let i = 0; i < 3; i++) k.skin(36, 2, (u, v) => { const t = u * TAU, y1 = F.waist + 0.006, q = (i + 1 - v * 1.12) / 3; return T.at(t, y1 + (low(t) - y1) * q, off - 0.003 + (1 - v) * 0.007 + i * 0.0012 + 0.006 * bump(near(t), 0.2)); }, (u, v) => [L.main, v < 0.2 ? 0.16 : v > 0.8 ? -0.38 : -0.06], { wrap: true });
  k.cord(loop((t) => T.at(t, top(t), off + 0.002)), 0.0065, L.trim, { closed: true }); k.cord(loop((t) => T.at(t, low(t), off + 0.006)), 0.006, L.trim, { closed: true });
  belt(k, T, F, L, off + 0.004);
  for (const s of [-1, 1]) k.cord(Array.from({ length: 9 }, (_, i) => { const q = i / 8, t = s * (0.16 + 0.9 * q), y = F.waist + h * (0.16 + 0.62 * q ** 1.4); return T.at(t, Math.min(y, top(t) - 0.006), off + 0.004); }), 0.0038, L.trim, { seg: 10, sides: 4 });
}
function belt(k, T, F, L, off, buckle = true) {
  const w = 0.0125; k.skin(40, 3, (u, v) => T.at(u * TAU, F.waist + (v - 0.5) * 2 * w, off + 0.004 * Math.sin(v * Math.PI) + 0.001), (u, v) => [L.dark, v > 0.6 ? 0.12 : 0], { wrap: true });
  if (buckle) { const [x, y, z] = T.at(0, F.waist, off + 0.009); k.plate([[-0.019, -0.016], [0.019, -0.016], [0.019, 0.016], [-0.019, 0.016]], 0.008, L.trim, M4(x, y, z)); k.plate([[-0.011, -0.0085], [0.011, -0.0085], [0.011, 0.0085], [-0.011, 0.0085]], 0.012, L.dark, M4(x, y, z)); }
}
/** Rows of small round scales over a dark shirt. */
function scales(k, T, F, L, { hem = F.hem - 0.03, rows = 0 } = {}) {
  const top = topEdge(F, -0.004), low = edge([[0, hem - 0.012], [0.8, hem], [Math.PI, hem]]), off = 0.007;
  k.skin(40, 8, (u, v) => { const t = u * TAU; return T.at(t, low(t) + (top(t) - low(t)) * v, off - 0.002); }, () => [L.main, -0.55], { wrap: true });
  const span = F.front - hem, R = rows || Math.round(span / 0.03), n = Math.round(TAU * T.radius(0.8, F.waist) / 0.034), dy = span / R;
  for (let j = 0; j < R; j++) for (let i = 0; i < n; i++) {
    const t = (i + (j % 2) / 2) / n * TAU, y = low(t) + (j + 1.12) * dy; if (y - dy * 0.4 > top(t)) continue;
    const w = Math.PI / n * 1.06, hh = dy * 1.32, p = (a, b, o) => T.at(t + a * w, Math.min(top(t + a * w), y + b * hh), off + o), k0 = 0.26 * bump(near(t) - 0.6, 0.35) * bump(j / R - 0.62, 0.3) - 0.2 * bump(j / R, 0.22) + ((i * 7 + j * 3) % 5 - 2) * 0.02;
    scale(k, [p(-1, 0, 0), p(-0.92, -0.5, 0.006), p(-0.5, -0.88, 0.0095), p(0, -1, 0.0105), p(0.5, -0.88, 0.0095), p(0.92, -0.5, 0.006), p(1, 0, 0)], p(0, -0.42, 0.0125), p(0, 0, 0.001), j % 3 === 1 ? L.second : L.main, k0);
  }
  k.cord(loop((t) => T.at(t, top(t), off + 0.002)), 0.0068, L.trim, { closed: true }); belt(k, T, F, L, off + 0.0115);
}
/** One scale: a small shell with a raised middle, dark at the top and light at the lower rim. */
function scale(k, rim, mid, back, color, k0) {
  const P = [], K = [], put = (p, q) => { P.push(...p); const c = tone(color, q); K.push(c.r, c.g, c.b); };
  put(mid, k0 + 0.05); rim.forEach((p, i) => put(p, k0 + (i && i < 6 ? 0.18 : -0.4))); put(back, k0 - 0.4);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex([1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [0, i, i % 8 + 1])); g.computeVertexNormals(); k.add(g, null);
}
/** A soft waistcoat, open in front and laced. */
function vest(k, T, F, L) {
  const low = edge([[0, F.hem - 0.02], [0.5, F.hem - 0.004], [Math.PI, F.hem]]), top = topEdge(F, 0.004), off = 0.008, open = (v) => 0.2 + 0.34 * smooth(clamp((v - 0.45) / 0.55)), at = (u, v) => { const g = open(v), t = g + (TAU - 2 * g) * u; return [t, low(t) + (top(t) - low(t)) * v]; };
  k.skin(44, 9, (u, v) => { const [t, y] = at(u, v); return T.at(t, y, off + 0.004 * bump(v - 0.7, 0.25)); }, (u, v) => { const [t] = at(u, v); return [L.main, 0.2 * bump(near(t) - 0.8, 0.3) * bump(v - 0.65, 0.3) - 0.28 * bump(v, 0.18) - 0.2 * bump(near(t) - 1.57, 0.12)]; });
  const line = (f, n = 24) => Array.from({ length: n }, (_, i) => f(i / (n - 1))), P = (u, v, o = 0.002) => { const [t, y] = at(u, v); return T.at(t, y, off + o); };
  k.cord([...line((q) => P(0, q)), ...line((q) => P(q, 1), 40).slice(1), ...line((q) => P(1, 1 - q)).slice(1), ...line((q) => P(1 - q, 0), 40).slice(1, -1)], 0.0055, L.dark, { closed: true });
  for (let i = 0; i < 4; i++) { const v = 0.1 + i * 0.13, a = P(0.012, v, 0.006), b = P(0.988, v + 0.1, 0.006), c = P(0.988, v, 0.006), d = P(0.012, v + 0.1, 0.006), m = T.at(0, a[1] + 0.008, off + 0.012); k.cord([a, m, b], 0.0032, L.trim); k.cord([c, m, d], 0.0032, L.trim); for (const p of [a, c]) k.pea(0.0055, L.trim, ...p); }
  for (const s of [-1, 1]) { const g = (q, y) => T.at(s * (0.62 + q * 0.5), y, off + 0.004); k.cord([g(0, F.waist + 0.012), g(0.1, F.waist - 0.02), g(0.5, F.waist - 0.026), g(0.95, F.waist - 0.018), g(1.05, F.waist + 0.012), g(0.5, F.waist + 0.016)], 0.0035, L.dark, { closed: true, seg: 18 }); k.pea(0.006, L.trim, ...g(0.5, F.waist - 0.004)); }      // two pockets
  strap(k, T, F, L, 0.021);
}
/** Bands over the shoulders, from the chest to the back. */
function strap(k, T, F, L, w) {
  const [ax, ay, az, r] = F.arm; for (const s of [-1, 1]) {
    const x = s * ax * 0.66, a = T.at(s * 0.6, (F.band || F.front) + 0.004, 0.01), b = T.at(Math.PI - s * 0.6, (F.band || F.back) + 0.002, 0.01), topY = ay + r * 0.86, mid = [x, topY + 0.006, az], line = new THREE.CatmullRomCurve3([a, [(a[0] + x) / 2, (a[1] * 0.4 + topY * 0.6), (a[2] * 0.55 + az * 0.45)], mid, [(b[0] + x) / 2, (b[1] * 0.4 + topY * 0.6), (b[2] * 0.55 + az * 0.45)], b].map((p) => new THREE.Vector3(...p)));
    k.skin(14, 2, (u, v) => { const p = line.getPoint(u); return [p.x + (v - 0.5) * 2 * w, p.y + 0.003 * Math.sin(v * Math.PI) - Math.abs(v - 0.5) * 0.004, p.z]; }, (u, v) => [L.main, v === 0.5 ? 0.12 : -0.18], { flip: false });
  }
}
/** Slabs of bark side by side, each a little different, with moss on the upper edge and a creeper for a belt. */
function bark(k, T, F, L) {
  const top = topEdge(F), low = edge([[0, F.hem - 0.026], [0.5, F.hem - 0.008], [Math.PI, F.hem - 0.004]]), off = 0.007, n = 11;
  k.skin(40, 6, (u, v) => { const t = u * TAU; return T.at(t, low(t) + (top(t) - low(t)) * (v * 0.94 + 0.03), off - 0.002); }, () => [L.dark, -0.25], { wrap: true });
  for (let i = 0; i < n; i++) {
    const c = i / n * TAU, w = Math.PI / n * 0.95, up = ((i * 5) % 4 - 1.5) * 0.006, dn = ((i * 3) % 5 - 2) * 0.005, hue = ((i * 7) % 3 - 1) * 0.1;
    k.skin(5, 8, (u, v) => { const a = c + (u * 2 - 1) * w * (1 - 0.12 * bump(v - 1, 0.12) - 0.16 * bump(v, 0.12)), y0 = low(a) + dn - 0.01 * Math.abs(u - 0.5), y1 = top(a) + up - 0.016 * Math.abs(u - 0.5); return T.at(a, y0 + (y1 - y0) * v, off + 0.0105 * Math.sin(clamp(u, 0.03, 0.97) * Math.PI) ** 0.6 + 0.0025 * Math.sin(v * 13 + i * 2)); },
      (u, v) => [L.main, hue + (u === 0 || u === 1 ? -0.4 : 0.1) + 0.12 * Math.sin(v * 13 + i * 2) + (Math.round(u * 5) === 2 ? -0.22 : 0) - 0.18 * bump(v, 0.2)]);
    for (let q = 0; q < 2; q++) { const a = c + (q - 0.5) * w, p = T.at(a, top(a) + up + 0.002, off + 0.004); k.pea(0.0125, L.trim, ...p, 1.25, 0.72 + (i % 3) * 0.14, 0.8); }
  }
  k.cord(loop((t) => T.at(t, F.waist + 0.008 * Math.sin(t * 5), off + 0.0145), 48), 0.0055, L.glowless, { closed: true }); for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7 * TAU, [x, y, z] = T.at(t, F.waist + 0.008 * Math.sin(t * 5), off + 0.02); k.in(M4(x, y, z, 0, t, i % 2 ? 0.8 : 2.2), () => leaf(k, 0.03, L.glow)); }
}
/** A leaf that lies in the plane of the emblem, folded along its middle; its stalk at the origin, its tip along +y. */
function leaf(k, r, color, w = 0.42, bend = 0.12) { k.skin(4, 7, (u, v) => { const x = u * 2 - 1, q = Math.sin(clamp(v, 0.03, 0.995) ** 0.72 * Math.PI) * w * r; return [x * q, v * r, Math.abs(x) * q * 0.3 - bend * r * v * v]; }, (u, v) => [color, Math.abs(u - 0.5) < 0.1 ? 0.3 : -0.12 + v * 0.12]); }

/** Shoulder pieces: a dome on the joint (it stays with the shoulder) and one or two bands that go with the arm. */
function shoulders(k, F, L, style) {
  const [ax, ay, az, r0] = F.arm;
  for (const s of [-1, 1]) {
    const r = r0 * 1.0 + 0.014, lean = F.lean, big = style === 'plate' ? 1.12 : 1, frame = M4(s * (ax + r0 * 0.12), ay + r0 * 0.02, az, 0, s < 0 ? Math.PI : 0, 0).multiply(M4(0, 0, 0, 0, 0, -lean));      // +y of the frame: up and outward; the frame of the right shoulder is the left one turned round
    k.bones(only(s > 0 ? 3 : 4), () => k.in(frame, () => dome(k, r * big, L, style)));
    k.bones(only(s > 0 ? 5 : 6), () => { if (style === 'bark') return; for (let i = 0; i < (style === 'plate' ? 2 : 1); i++) band(k, s, F, L, style, i); });
  }
}
function dome(k, r, L, style) {
  const open = (a) => 1.32 + (style === 'plate' ? 0.16 * Math.abs(Math.cos(a)) ** 3 - 0.06 : 0), P = (a, q, o = 0) => { const R = (r + o) * (1 + 0.1 * smooth(q)), e = open(a) * q; return [Math.sin(e) * Math.cos(a) * R * 1.06, Math.cos(e) * R * 0.86, Math.sin(e) * Math.sin(a) * R * 1.08]; };
  if (style === 'bark') {      // a round piece of bark with moss round its rim and three leaves that stand up
    k.skin(22, 7, (u, v) => P(-u * TAU, v, 0.0035 * Math.sin(u * TAU * 7) * v), (u, v) => [L.main, 0.2 * bump(v - 0.35, 0.2) - 0.25 * smooth(v) + 0.13 * Math.sin(u * TAU * 7)], { wrap: true });
    for (let i = 0; i < 11; i++) k.pea(r * 0.17, i % 3 ? L.trim : L.main, ...P(i / 11 * TAU, 0.98, 0.002), 1.1, 0.7 + (i % 2) * 0.25, 1);
    for (const [a, q] of [[0.75, 0.95], [-0.75, 0.95], [0, 1.25]]) k.in(M4(0, r * 0.78, 0, a * 0.7, 0, a * 0.8).multiply(M4(0, 0, 0, 0, 0.8, 0)), () => leaf(k, r * q, a ? L.trim : L.glow, 0.36, 0.1)); k.ball(r * 0.16, L.dark, 0, r * 0.86, 0, 1, 0.7); return;
  }
  if (style === 'mail') {
    k.skin(20, 6, (u, v) => P(-u * TAU, v, -0.003), () => [L.main, -0.5], { wrap: true });
    for (let j = 0; j < 4; j++) { const n = [6, 10, 13, 15][j]; for (let i = 0; i < n; i++) { const a = -(i + (j % 2) / 2) / n * TAU, w = Math.PI / n * 1.08, q = 0.3 + j * 0.235, p = (x, y, o) => P(a + x * w, clamp(q + y * 0.3 - 0.3, 0.01, 1.04), o); scale(k, [p(-1, 0, 0), p(-0.9, 0.55, 0.005), p(-0.5, 0.9, 0.008), p(0, 1.02, 0.009), p(0.5, 0.9, 0.008), p(0.9, 0.55, 0.005), p(1, 0, 0)], p(0, 0.45, 0.0105), p(0, 0, 0.001), j % 3 === 1 ? L.second : L.main, 0.1 - j * 0.05); } }
    k.cord(loop((a) => P(a, 1.03, 0.003), 26), 0.0055, L.trim, { closed: true }); k.disc(r * 0.24, 0.012, L.trim, 0, 0, 0); k.in(M4(0, r * 0.88, 0, -Math.PI / 2, 0, 0), () => { k.disc(r * 0.3, 0.014, L.trim); k.ball(r * 0.17, L.glow, 0, 0, 0.007, 1, 1, 0.7, 0, true); }); return;
  }
  k.skin(22, 5, (u, v) => P(-u * TAU, v), (u, v) => [L.main, 0.34 * bump(v - 0.34, 0.2) - 0.24 * smooth(v)], { wrap: true });
  k.cord(loop((a) => P(a, 1, 0.001), 24), 0.0062, L.trim, { closed: true }); k.cord(loop((a) => P(a, 0.62, 0.0015), 18), 0.0032, L.trim, { closed: true, sides: 4 });
  k.in(M4(0, r * 0.84, 0), () => ornament(k, r, L));
}
/** What stands on the shoulder of a plate tells the land. +y: away from the shoulder, +z: the front of the hero (for the left one). */
function ornament(k, r, L) {
  const fan = (pts, col, glow) => k.in(M4(0, 0, 0, 0, 0.9, 0), () => k.plate(pts, r * 0.12, col, null, glow));
  switch (L.mark) {
    case 'sun': for (let i = -2; i <= 2; i++) k.in(M4(0, -r * 0.1, 0, i * 0.42, 0, -i * 0.3), () => k.in(M4(0, 0, 0, 0, 0.9, 0), () => k.plate([[-0.13 * r, 0], [0.13 * r, 0], [0, (i % 2 ? 0.62 : 0.82) * r]], r * 0.12, L.trim))); k.ball(r * 0.22, L.glow, 0, r * 0.04, 0, 1, 0.8, 1, 0, true); break;
    case 'peaks': for (const [z, h, w] of [[0, 0.95, 0.24], [0.34, 0.62, 0.18], [-0.34, 0.62, 0.18]]) k.crystal(r * w, r * h, z ? L.trim : L.glow, M4(0, -r * 0.12, z * r, z * 0.9, 0, 0)); break;
    case 'rune': k.in(M4(0, r * 0.02, 0), () => { k.add(new THREE.BoxGeometry(r * 0.5, r * 0.2, r * 1.15), L.dark); k.add(new THREE.BoxGeometry(r * 0.32, r * 0.24, r * 0.86), L.trim); k.add(new THREE.BoxGeometry(r * 0.1, r * 0.28, r * 0.6), L.glow, null, true); }); break;
    case 'wings': for (let i = 0; i < 3; i++) k.in(M4(0, 0, 0, -0.35 - i * 0.5, 0, 0), () => fan([[-0.1 * r, 0], [0.12 * r, 0], [0.22 * r, 0.6 * r], [0.06 * r, (1.25 - i * 0.22) * r], [-0.16 * r, 0.6 * r]], i === 1 ? L.trim : '#ffffff')); k.ball(r * 0.17, L.glow, 0, 0.03 * r, 0, 1, 1, 1, 0, true); break;
    case 'flower': for (let i = 0; i < 5; i++) k.in(M4(0, 0, 0, 0, i * TAU / 5, 0), () => k.pea(r * 0.27, i % 2 ? '#ffc4e4' : '#ffffff', 0, r * 0.03, r * 0.3, 0.9, 0.42, 1.1)); k.ball(r * 0.17, L.glow, 0, r * 0.1, 0, 1, 0.8, 1, 0, true); break;
    case 'horns': k.in(M4(0, -r * 0.08, 0, 0, Math.PI / 2, 0), () => { claw(k, r * 0.62, 0, 1.75, r * 0.17, r * 0.02, L.trim, -r * 0.62, 0); }); k.ring(r * 0.2, r * 0.07, L.glow, 0, 0, 0, true, 14); break;
    case 'cluster': for (const [a, b, h, w, g] of [[0, 0, 1.0, 0.22, 1], [0.6, 0.3, 0.72, 0.17, 0], [-0.6, 0.3, 0.66, 0.17, 0], [0, -0.6, 0.6, 0.15, 0]]) k.crystal(r * w, r * h, g ? L.glow : L.trim, M4(0, -r * 0.14, 0, a, 0, b)); break;
    case 'ring': k.in(M4(0, 0, 0, Math.PI / 2, 0, 0), () => { k.ring(r * 0.36, r * 0.055, L.glow, 0, 0, 0, true, 20); }); k.in(M4(0, r * 0.05, 0, 0, Math.PI / 2, 0), () => k.plate([[-0.5 * r, -0.05 * r], [0.5 * r, -0.05 * r], [0.28 * r, 0.3 * r], [-0.42 * r, 0.42 * r]], r * 0.08, L.trim)); break;
    case 'moon': k.in(M4(0, r * 0.34, 0, 0, 0.7, 0).multiply(M4(0, 0, 0, 0, 0, Math.PI / 2)), () => MARKS.moon(k, r * 0.46, { metal: L.trim, gem: L.glow })); break;
    case 'shell': for (let i = -2; i <= 2; i++) k.in(M4(0, -r * 0.1, 0, i * 0.4, 0, 0), () => fan([[-0.05 * r, 0], [0.05 * r, 0], [0.13 * r, 0.6 * r], [0, 0.72 * r], [-0.13 * r, 0.6 * r]], i % 2 ? L.glow : L.trim)); break;
    default: k.ball(r * 0.2, L.trim, 0, 0, 0, 1, 0.8);
  }
}
/** A band round the upper arm below the dome. In the bind pose the arm points sideways; when it hangs, the band lies on its outer side. */
function band(k, s, F, L, style, i) {
  const [ax, ay, az, r0] = F.arm, r = r0 + 0.012 - i * 0.003, x0 = ax + r0 * (0.55 + i * 0.5), len = r0 * 0.72, span = 1.25 - i * 0.12;
  k.skin(12, 3, (u, v) => { const a = (u * 2 - 1) * span * (1 - 0.22 * v * v), R = r * (1.06 - 0.02 * v) + 0.003 * Math.sin(v * Math.PI); return [s * (x0 + len * v + len * 0.25 * bump(u - 0.5, 0.18) * v), ay + Math.cos(a) * R, az + Math.sin(a) * R]; }, (u, v) => [style === 'mail' ? L.second : L.main, 0.22 * bump(u - 0.62, 0.14) - 0.3 * (1 - v) + (v > 0.9 ? 0.1 : 0)], { flip: s > 0 });
  k.cord(Array.from({ length: 11 }, (_, j) => { const u = j / 10, a = (u * 2 - 1) * span * 0.78; return [s * (x0 + len + len * 0.25 * bump(u - 0.5, 0.18)), ay + Math.cos(a) * r * 1.045, az + Math.sin(a) * r * 1.045]; }), 0.0045, L.trim, { seg: 10, sides: 4 });
}
/** Plates on the hips. */
function hips(k, T, F, L) {
  for (const s of [-1, 1]) k.bones((x) => [[0, 0.55], [x > 0 ? 7 : 8, 0.45]], () => { for (let i = 1; i >= 0; i--) {
    const y1 = F.hem + 0.004 - i * 0.032, h = 0.058, c = s * 1.35, w = 0.62 - i * 0.05, P = (u, v) => { const a = (u * 2 - 1), t = c + a * w * (1 - 0.18 * v), y = y1 - h * v * (1 - 0.35 * a * a); return T.at(t, y, 0.013 + 0.012 * v - i * 0.004); };
    k.skin(10, 4, P, (u, v) => [L.main, 0.2 * bump(u - 0.4, 0.2) - 0.25 * (1 - v)], { flip: true }); k.cord(Array.from({ length: 11 }, (_, j) => P(j / 10, 1)), 0.0045, L.trim, { seg: 10, sides: 4 }); } });
}
/** The emblem of the land on the chest. */
function sign(k, T, F, L, off) {
  if (!L.mark) return; const y = F.sign ? F.sign[0] : F.waist + (F.front - F.waist) * 0.6, r = L.r * clamp((F.front - F.waist) / 0.14, 0.85, 1.2) * (F.badge || 0.74), [x, , z0] = T.at(0, y, off), [, , up] = T.at(0, y + r, off), [, , dn] = T.at(0, y - r, off), z = F.sign ? F.sign[1] : Math.max(z0, (up + dn) / 2);      // no wider than half the chest: the breastplate is what one should see
  k.in(M4(x, y, z, F.sign ? -0.1 : Math.atan2(dn - up, 2 * r) * -0.8, 0, 0, 1, 1, 0.55), () => { k.disc(r * 1.3, r * 0.2, L.trim, 0, 0, -r * 0.16, false, 24); k.disc(r * 1.14, r * 0.26, L.dark, 0, 0, -r * 0.16, false, 24); MARKS[L.mark](k, r * 0.8, L.style); });
}

// ---------------------------------------------------------------- cloaks
/** A short cape round the shoulders, closed with the clasp of the land, and a long one behind in folds, that comes out from under it. */
function cloak(k, T, F, L, clasp = true) {
  const [ax, ay, az, r] = F.arm, zc = az * 0.6 + T.mid(F.front) * 0.4, nx = Math.min(0.075, ax * 0.62), nz = nx * 0.95, ox = ax + r * 1.18, y1 = ay + r * 1.0 + 0.022, y0 = ay - r * 0.55, zf = Math.max(T.mid(F.front) + T.radius(0, F.front) + 0.022 - zc, nz + 0.03), zb = Math.max(zc - T.mid(F.back) + T.radius(Math.PI, F.back) + 0.04, nz + 0.03) + (F.behind || 0);
  const depth = (t) => zf + (zb - zf) * smooth(0.5 - 0.5 * Math.cos(t));
  const P = (u, v, o = 0) => { const g = 0.1 + 0.36 * v, t = g + (TAU - 2 * g) * u, q = Math.sin(v * Math.PI / 2), f = 0.006 * v * Math.cos(t * 11), a = nx + (ox - nx) * q + f + o, c = nz + (depth(t) - nz) * q + f + o, drop = 1 - Math.cos(v * Math.PI / 2); return [Math.sin(t) * a, y1 - (y1 - y0) * drop - 0.012 * bump(near(t), 0.6), zc + Math.cos(t) * c]; };
  k.skin(48, 6, (u, v) => P(u, v), (u, v) => { const g = 0.1 + 0.36 * v, t = g + (TAU - 2 * g) * u; return [L.main, 0.14 * v * Math.cos(t * 11) + 0.12 * bump(v - 0.45, 0.25) - 0.18 * (1 - v)]; });
  k.cord(Array.from({ length: 57 }, (_, i) => P(i / 56, 1, 0.001)), 0.005, L.trim, { seg: 48, sides: 4 }); for (const u of [0, 1]) k.cord(Array.from({ length: 8 }, (_, i) => P(u, i / 7, 0.001)), 0.0045, L.trim);
  k.cord(Array.from({ length: 25 }, (_, i) => { const p = P(i / 24, 0, 0.004); p[1] += 0.004; return p; }), 0.011, L.second, { seg: 40, sides: 7 });      // the rolled collar
  if (clasp) { const a = P(0, 0.24, 0.008); k.in(M4(0, a[1], a[2] + 0.004, -0.3, 0, 0, 1, 1, 0.6), () => MARKS[L.mark](k, L.r * 0.62, L.style)); }
  cape(k, F, L, y0, (u) => { const t = Math.PI - u * 1.12; return [Math.sin(t) * (ox - 0.02), y0 + 0.03, zc + Math.cos(t) * (depth(t) - 0.03)]; });
}
/** top(u): the upper edge, u from -1 (right) to 1, just inside the hem of the short cape. */
function cape(k, F, L, y0, top) {
  const N = 36, H = F.long || Math.min((y0 - F.hem) * 3.1, 0.5), lean = F.tail || 0.1, fold = (u) => Math.cos(u * Math.PI * 3);
  const at = (i, d, back) => { const u = i * 2 - 1, [x, y, z] = top(u), f = fold(u); return [x * (1 + 0.62 * d ** 0.85), y - d * H + 0.045 * d * u ** 4 + 0.012 * d * f, z - lean * d + 0.02 * d * u * u - 0.036 * smooth((d - 0.05) / 0.6) * f * (1 - 0.4 * u * u) - (back ? 0.007 : 0)]; };
  k.bones((x, y) => { const q = clamp((y0 - y) / H); return [[2, 1 - 0.5 * q], [0, 0.5 * q]]; }, () => {
    for (const back of [1, 0]) k.skin(N, 9, (u, v) => at(u, v, back), (u, v) => { const x = u * 2 - 1; return v > 0.93 ? [L.trim, 0] : [back ? L.main : L.second, 0.26 * (back ? 1 : -1) * fold(x) * v ** 0.5 - 0.1]; }, { flip: !back });
    k.cord(Array.from({ length: 25 }, (_, i) => at(i / 24, 1, 0.5)), 0.006, L.trim, { seg: 36, sides: 4 }); });
}

/** The charm: hangs from the belt (or, for an amulet, on a cord round the neck), no bigger than the hero's palm. */
function charm(k, T, F, id) {
  const it = ITEMS[id], l = lookOf(id); if (!l) return; const el = it.el && EL_STYLE[it.el];
  const stone = () => { k.disc(0.021, 0.008, '#e2a53c', 0, 0, 0, false, 16); k.disc(0.0168, 0.012, el.blade[0], 0, 0, 0, false, 16); k.in(M4(0, 0, 0.0065), () => MARKS[{ fire: 'fire', ice: 'snow', wind: 'swirl', thunder: 'zap' }[it.el]](k, it.el === 'fire' ? 0.0125 : 0.0118, { trim: '#ffffff', metal: '#ffffff', gem: '#ffffff' })); };
  if (el && F.neck) {
    const [y, z] = F.neck, side = (s) => { const p = T.at(s * 1.05, y + 0.045, -0.02); return [p[0] * 0.72, p[1], p[2]]; }, a = side(-1), b = side(1), m = (p) => [p[0] * 0.55, y + 0.026, z * 0.75 + p[2] * 0.25];
    k.cord([a, m(a), [0, y + 0.02, z], m(b), b], 0.0028, '#a8783c', { seg: 14, sides: 4 }); k.in(M4(0, y, z, -0.12, 0, 0), stone); return;
  }
  const [t, y] = F.charm, [x, , z] = T.at(t, y, 0.022), r = 0.026, [hx, hy, hz] = T.at(t, F.waist, 0.018);
  k.cord([[hx, hy, hz], [(hx + x) / 2 + 0.002, (hy + y + r * 1.5) / 2, (hz + z) / 2 + 0.004], [x, y + r * 1.42, z]], 0.003, '#8a5426', { seg: 6 });
  k.in(M4(x, y, z, 0, t * 0.8, 0), () => { if (el) stone(); else MARKS[l.mark](k, r, l.style); k.ring(0.008, 0.003, '#e2b04a', 0, r * 1.42, 0, false, 10); });
}

const CUTS = {
  plate(k, T, F, L) { plate(k, T, F, L); strap(k, T, F, { main: L.dark }, 0.014); if (F.skirt) hips(k, T, F, L); shoulders(k, F, L, 'plate'); sign(k, T, F, L, 0.022); },
  mail(k, T, F, L) { scales(k, T, F, L); strap(k, T, F, { main: L.dark }, 0.014); shoulders(k, F, L, 'mail'); sign(k, T, F, L, 0.02); },
  bark(k, T, F, L) { bark(k, T, F, L); shoulders(k, F, L, 'bark'); sign(k, T, F, L, 0.031); },
  vest(k, T, F, L) { vest(k, T, F, L); },
  cloak(k, T, F, L) { cloak(k, T, F, L); },
  cloakmail(k, T, F, L) { scales(k, T, F, L); sign(k, T, F, L, 0.018); cloak(k, T, F, L, false); },
};
/** Lit like the hero who wears it, so that the back is not nearly black. */
const PAINT = new THREE.MeshStandardMaterial({ name: 'gear_wear', vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.DoubleSide }), GLOW = new THREE.MeshBasicMaterial({ name: 'gear_wear_glow', vertexColors: true, side: THREE.DoubleSide });
const lamp = new THREE.Group(); lamp.add(new THREE.Mesh(new THREE.BufferGeometry(), PAINT)); lightHero(lamp, { lift: 0.92, sat: 1.05, fill: 0.12, rim: 0.3, tone: [1, 1, 1.08] });

const made = new Map();
/** The shapes of an armour or a charm on a body: [painted, glowing], or null for anything else. */
export function wearShapes(id, kind) {
  const L = wearOf(id), it = ITEMS[id]; if (!L && !(it && it.slot === 'charm')) return null; const key = id + '|' + kind;
  if (!made.has(key)) { const k = new WearKit(), T = torso(kind), F = FIT[kind]; if (L) k.bones(T.weights, () => CUTS[L.cut](k, T, F, L)); else k.bones(/_amulet$/.test(id) ? only(2) : only(0), () => charm(k, T, F, id)); made.set(key, [k.paint, k.glow].map((l) => (l.length ? mergeGeometries(l) : null))); }
  return made.get(key);
}
/** The armour as still meshes in the bind pose (for the picture in the shop). */
export function stillWear(id, kind = 'dummy') { const g = new THREE.Group(); (wearShapes(id, kind) || []).forEach((geo, i) => { if (geo) { const m = new THREE.Mesh(geo, i ? GLOW : PAINT); m.castShadow = true; g.add(m); } }); return g; }
/** The armour or the charm on a hero: a group for the chest bone whose meshes move with the hero's own skeleton. */
export function wearOn(id, kind, skeleton) {
  const shapes = FIT[kind] && wearShapes(id, kind); if (!shapes) return null; const index = BONES.map((n) => skeleton.bones.findIndex((b) => b.name.replace('.', '') === n)); if (index.includes(-1)) return null;
  const g = new THREE.Group(); g.name = 'gear_' + id; shapes.forEach((geo, i) => { if (!geo) return; const own = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'skinWeight']) own.setAttribute(n, geo.attributes[n]);
    own.toJSON = () => ({ uuid: own.uuid });      // the hero is copied for the house, and a copy writes out what userData points at (the outline's owner): not every vertex of it
    const from = geo.attributes.skinIndex.array, to = new Uint16Array(from.length); for (let q = 0; q < from.length; q++) to[q] = index[from[q]]; own.setAttribute('skinIndex', new THREE.BufferAttribute(to, 4));
    const m = new THREE.SkinnedMesh(own, i ? GLOW : PAINT); m.bind(skeleton, new THREE.Matrix4()); m.castShadow = true; m.frustumCulled = false; g.add(m); }); return g;
}
