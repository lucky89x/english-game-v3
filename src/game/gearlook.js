// (25/12) Builds the gear of maps 3-12 from core/gearlooks.js: blades, greatblades, staffs and charms from simple shapes, and the emblem on the armours.
// One mesh for the painted parts and one for the glowing parts, colours in the vertices, materials shared: two draw calls a piece, no picture files.
// Used by the hero's hand and body (main.js setSword, gearOnBody) and by tools/icons (the pictures in the shop), so the picture is the thing itself.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { lookOf } from '../core/gearlooks.js';

const PAINT = new THREE.MeshStandardMaterial({ name: 'gear_paint', vertexColors: true, roughness: 0.45, metalness: 0.04, side: THREE.DoubleSide });
const GLOW = new THREE.MeshBasicMaterial({ name: 'gear_glow', vertexColors: true, side: THREE.DoubleSide });
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

/** Collects shapes; every shape is put through the matrices on the stack. */
class Kit {
  constructor() { this.paint = []; this.glow = []; this.at = [new THREE.Matrix4()]; }
  in(m, fn) { this.at.push(this.at[this.at.length - 1].clone().multiply(m)); fn(); this.at.pop(); return this; }
  add(geo, color, m = null, glow = false) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(m ? this.at[this.at.length - 1].clone().multiply(m) : this.at[this.at.length - 1]);
    const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); (glow ? this.glow : this.paint).push(g); return this;
  }
  group() {
    const g = new THREE.Group();
    for (const [list, mat] of [[this.paint, PAINT], [this.glow, GLOW]]) if (list.length) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = true; g.add(m); }
    return g;
  }
  // ---- shapes; the front of an emblem looks along +z
  ball(r, color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rz = 0, glow = false) { return this.add(new THREE.SphereGeometry(r, 12, 8), color, M4(x, y, z, 0, 0, rz, sx, sy, sz), glow); }
  rod(r1, r2, h, color, x = 0, y = 0, z = 0, rx = 0, rz = 0, seg = 8) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), color, M4(x, y, z, rx, 0, rz)); }
  disc(r, h, color, x = 0, y = 0, z = 0, glow = false, seg = 16) { return this.add(new THREE.CylinderGeometry(r, r, h, seg), color, M4(x, y, z, Math.PI / 2, 0, 0), glow); }
  ring(r, t, color, x = 0, y = 0, z = 0, glow = false, seg = 18, arc = Math.PI * 2, rz = 0) { return this.add(new THREE.TorusGeometry(r, t, 6, seg, arc), color, M4(x, y, z, 0, 0, rz), glow); }
  /** A flat shape cut out of a plate with bevelled edges: points [[x, y], …]. */
  plate(pts, t, color, m = null, glow = false) {
    const b = Math.min(t * 0.45, 0.008), g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: Math.max(1e-4, t - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelOffset: -b * 0.8, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, -t / 2 + b); return this.add(g, color, m, glow);
  }
  /** A cut crystal: a six-sided rod with a point at the top. */
  crystal(r, h, color, m = null, glow = false) { const a = new THREE.LatheGeometry([[r * 0.7, 0], [r, h * 0.22], [r * 0.9, h * 0.66], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 6).toNonIndexed(); a.computeVertexNormals(); return this.add(a, color, m, glow); }
}

// ---------------------------------------------------------------- blades
/** A blade: stations [y 0..1, left, right] in half widths; three layers (edge, body, core line), each with a ridge down the middle. */
const SHAPES = {
  royal: [[0, -0.8, 0.8], [0.06, -1.05, 1.05], [0.5, -0.92, 0.92], [0.8, -0.8, 0.8], [1, 0, 0]],
  scimitar: [[0, -0.8, 0.8], [0.2, -1.0, 0.95], [0.42, -0.9, 1.45], [0.62, -0.45, 2.3], [0.74, 0.0, 2.9], [0.8, 0.3, 3.35], [0.89, 1.3, 3.2], [1, 3.1, 3.1]],
  peak: [[0, -0.85, 0.85], [0.12, -0.85, 0.85], [0.6, -1.05, 1.05], [0.66, -1.7, 1.7], [0.72, -1.4, 1.4], [0.86, -0.55, 0.55], [1, 0, 0]],
  slab: [[0, -0.8, 0.8], [0.16, -0.8, 0.8], [0.161, -1.25, 1.25], [0.34, -1.25, 1.25], [0.341, -0.85, 0.85], [0.44, -0.85, 0.85], [0.441, -1.25, 1.25], [0.86, -1.25, 1.25], [1, 0, 0]],
  feather: [[0, -0.6, 0.6], [0.12, -0.8, 0.8], [0.28, -2.0, 0.9], [0.285, -1.0, 0.9], [0.5, -2.1, 0.8], [0.505, -1.0, 0.8], [0.72, -1.95, 0.7], [0.725, -0.8, 0.7], [1, -0.3, -0.3]],
  petal: [[0, -0.45, 0.45], [0.12, -0.7, 0.7], [0.32, -1.45, 1.45], [0.5, -1.75, 1.75], [0.66, -1.5, 1.5], [0.84, -0.75, 0.75], [1, 0, 0]],
  jag: [[0, -0.9, 0.9], [0.18, -1.5, 1.1], [0.2, -0.9, 1.2], [0.33, -1.1, 1.75], [0.35, -1.2, 1.0], [0.52, -1.75, 1.15], [0.54, -0.95, 1.2], [0.7, -1.0, 1.6], [0.72, -0.95, 0.8], [1, 0.15, 0.15]],
  prism: [[0, -0.6, 0.6], [0.14, -1.35, 1.35], [0.62, -1.35, 1.35], [0.8, -1.05, 0.7], [1, -0.35, -0.35]],
  cutter: [[0, -1.0, 1.0], [0.08, -1.0, 1.0], [0.081, -1.3, 1.3], [0.7, -1.3, 1.3], [1, 1.28, 1.3]],
  moon: [[0, -0.7, 0.7], [0.15, -0.5, 1.0], [0.32, 0.1, 1.9], [0.5, 0.5, 2.4], [0.68, 0.35, 2.3], [0.84, -0.4, 1.3], [1, -1.7, -1.7]],
  thorn: [[0, -0.7, 0.7], [0.14, -0.75, 0.75], [0.2, -1.75, 0.8], [0.27, -0.85, 0.85], [0.4, -0.9, 0.95], [0.47, -0.9, 2.0], [0.55, -0.9, 0.9], [0.68, -0.85, 0.85], [0.73, -1.6, 0.8], [0.79, -0.65, 0.65], [1, 0, 0]],
  // ---- the elements
  flame: [[0, -0.8, 0.8], [0.1, -1.3, 1.0], [0.22, -1.7, 0.7], [0.34, -0.8, 1.5], [0.46, -0.5, 1.8], [0.58, -1.3, 0.9], [0.7, -1.45, 0.5], [0.82, -0.5, 0.95], [0.91, 0.05, 0.85], [1, 0.75, 0.75]],
  icicle: [[0, -0.6, 0.6], [0.1, -1.0, 1.0], [0.24, -1.75, 1.75], [0.32, -1.15, 1.15], [0.6, -0.95, 0.95], [1, 0, 0]],
  gust: [[0, -0.8, 0.8], [0.14, -1.45, 0.9], [0.32, -1.6, 1.1], [0.5, -1.15, 1.7], [0.66, -0.3, 2.35], [0.8, 0.75, 2.85], [0.92, 2.1, 3.0], [1, 3.7, 3.7]],
  bolt: [[0, -0.8, 0.6], [0.27, 0.5, 2.0], [0.28, -1.6, 2.0], [0.32, -1.75, 0.6], [0.58, -0.1, 1.9], [0.59, -1.9, 1.9], [0.63, -1.9, 0.4], [1, 0.9, 0.9]],
};
function layer(st, len, w, t, y0, k = 1, trim = 0) {
  const P = [], tri = (...v) => { for (const q of v) P.push(...q); };
  const S = st.map(([y, l, r]) => { const m = (l + r) / 2, h = (r - l) / 2, yy = trim + y * (1 - 2.2 * trim); return { y: y0 + yy * len, l: (m - h * k) * w, r: (m + h * k) * w, m: m * w, t: h < 0.03 ? 0.001 : t * Math.min(1, 0.35 + h * 0.65) }; });
  for (let i = 0; i + 1 < S.length; i++) {
    const a = S[i], b = S[i + 1];
    for (const s of [1, -1]) {
      const L0 = [a.l, a.y, 0], R0 = [a.r, a.y, 0], C0 = [a.m, a.y, s * a.t], L1 = [b.l, b.y, 0], R1 = [b.r, b.y, 0], C1 = [b.m, b.y, s * b.t];
      if (s > 0) { tri(L0, C0, C1, L0, C1, L1); tri(C0, R0, R1, C0, R1, C1); } else { tri(L0, C1, C0, L0, L1, C1); tri(C0, R1, R0, C0, C1, R1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
function blade(kit, look, y0, len, w) {
  const big = look.kind === 'greatblade', bent = ['scimitar', 'moon'].includes(look.shape), st = big && bent ? SHAPES[look.shape].map(([y, l, r]) => [y, l - (r - l) * 0.2, r + (r - l) * 0.2]) : SHAPES[look.shape], [edge, body, core] = look.blade, glowing = look.el || ['jag', 'slab', 'cutter', 'moon', 'royal'].includes(look.shape);
  kit.add(layer(st, len, w, 0.009, y0), edge); kit.add(layer(st, len, w, 0.022, y0, look.el ? 0.74 : 0.72, look.el ? 0.05 : 0.035), body); kit.add(layer(st, len, w, 0.0265, y0, 0.26, 0.1), core, null, !!glowing);
  if (look.shape === 'icicle') for (const s of [-1, 1]) kit.crystal(w * 0.55, len * 0.34, body, M4(s * w * 0.8, y0, 0, 0, 0, -s * 0.5));
  if (look.shape === 'prism') for (const s of [-1, 1]) kit.crystal(w * 0.5, len * 0.36, s < 0 ? look.gem : look.trim, M4(s * w * 1.1, y0 - 0.005, 0, 0, 0, -s * 0.36));
  if (look.shape === 'moon') star(kit, w * 0.62, look.gem, -w * 0.9, y0 + len * 0.72, 0, true);
}

// ---------------------------------------------------------------- the emblems, r: about half their width
const starPts = (r, n = 5, inner = 0.46, turn = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + turn + i * Math.PI / n, q = i % 2 ? r * inner : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const star = (kit, r, color, x = 0, y = 0, z = 0, glow = false) => kit.plate(starPts(r), r * 0.42, color, M4(x, y, z), glow);
const flamePts = (k) => [[0, -0.55], [0.36, -0.42], [0.55, -0.1], [0.42, 0.2], [0.34, 0.02], [0.24, 0.42], [0.02, 1.0], [-0.02, 0.5], [-0.24, 0.2], [-0.34, 0.42], [-0.52, 0.02], [-0.42, -0.38]].map(([x, y]) => [x * k, y * k]);
const boltPts = (k) => [[0.22, 1.0], [-0.5, -0.08], [-0.06, -0.08], [-0.24, -1.0], [0.5, 0.2], [0.06, 0.2], [0.42, 1.0]].map(([x, y]) => [x * k, y * k]);
/** A tapering tube along an arc in the plane of the emblem: horns, curls, crescents. */
function claw(kit, r, a0, a1, w0, w1, color, x = 0, y = 0, glow = false, n = 9) {
  const out = [], inn = []; for (let i = 0; i <= n; i++) { const k = i / n, a = a0 + (a1 - a0) * k, w = w0 + (w1 - w0) * k; out.push([Math.cos(a) * (r + w), Math.sin(a) * (r + w)]); inn.push([Math.cos(a) * (r - w), Math.sin(a) * (r - w)]); }
  const pts = [...out, ...inn.reverse()]; kit.plate(a1 < a0 ? pts.reverse() : pts, Math.max(w0, w1) * 1.7, color, M4(x, y, 0), glow);
}
const MARKS = {
  sun(k, r, s) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.in(M4(0, 0, 0, 0, 0, a), () => k.plate([[-0.2 * r, 0.6 * r], [0, (i % 2 ? 1.0 : 1.25) * r], [0.2 * r, 0.6 * r]], r * 0.26, s.trim)); } k.disc(r * 0.66, r * 0.42, s.metal); k.disc(r * 0.44, r * 0.56, s.gem, 0, 0, 0, true); },
  peaks(k, r, s) { for (const [x, h, w] of [[-0.62, 0.95, 0.5], [0.62, 0.95, 0.5], [0, 1.6, 0.68]]) { const z = x ? 0.3 : 0.44; k.plate([[(x - w) * r, -0.5 * r], [x * r, (h - 0.5) * r], [(x + w) * r, -0.5 * r]], r * z, s.metal); k.plate([[(x - w * 0.44) * r, (h * 0.56 - 0.5) * r], [x * r, (h - 0.42) * r], [(x + w * 0.44) * r, (h * 0.56 - 0.5) * r], [(x + 0.1) * r, (h * 0.42 - 0.5) * r]], r * (z + 0.16), s.trim); } k.plate([[0, -0.72 * r], [0.26 * r, -0.4 * r], [0, -0.08 * r], [-0.26 * r, -0.4 * r]].reverse(), r * 0.72, s.gem, null, true); },
  rune(k, r, s) { const o = [[-0.95, -0.55], [-0.55, -0.95], [0.55, -0.95], [0.95, -0.55], [0.95, 0.55], [0.55, 0.95], [-0.55, 0.95], [-0.95, 0.55]].map(([x, y]) => [x * r, y * r]); k.plate(o, r * 0.42, s.trim); k.plate(o.map(([x, y]) => [x * 0.76, y * 0.76]), r * 0.52, s.metal);
    for (const [x, y, h, a] of [[-0.08, 0, 1.0, 0], [0.16, 0.24, 0.62, 0.9], [0.14, -0.12, 0.5, -0.9]]) k.add(new THREE.BoxGeometry(r * 0.17, r * h, r * 0.64), s.gem, M4(x * r, y * r, 0, 0, 0, a), true); },
  wings(k, r, s) { for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 0.28 - i * 0.42, L = [1.75, 1.45, 1.05][i]; k.in(M4(m * r * 0.18, -i * r * 0.14, 0, 0, m < 0 ? Math.PI : 0, 0), () => k.in(M4(0, 0, 0, 0, 0, a + 0.24), () => k.plate([[0, -0.2 * r], [L * 0.7 * r, -0.17 * r], [L * r, 0.12 * r], [L * 0.6 * r, 0.24 * r], [0, 0.2 * r]], r * (0.34 - i * 0.05), i === 1 ? '#dbe9ff' : s.trim))); } k.disc(r * 0.46, r * 0.5, s.metal); k.disc(r * 0.3, r * 0.66, s.gem, 0, 0, 0, true); },
  flower(k, r, s) { for (const a of [-0.55, Math.PI + 0.55]) k.in(M4(0, 0, 0, 0, 0, a), () => k.plate([[0.3 * r, 0], [0.85 * r, -0.28 * r], [1.5 * r, 0], [0.85 * r, 0.28 * r]], r * 0.24, s.metal)); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 0.4; k.ball(r * 0.42, i % 2 ? '#ffc4e4' : s.trim, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, 0, 1, 1, 0.5); } k.ball(r * 0.34, s.gem, 0, 0, 0, 1, 1, 0.85); },
  horns(k, r, s) { for (const m of [-1, 1]) claw(k, r * 0.95, m > 0 ? -Math.PI / 2 : -Math.PI / 2, m > 0 ? 0.5 : -Math.PI - 0.5, r * 0.3, r * 0.03, s.trim, 0, r * 0.62); k.plate(flamePts(r * 0.72), r * 0.5, s.gem, M4(0, r * 0.1, 0), true); k.disc(r * 0.3, r * 0.42, s.metal, 0, -r * 0.36, 0); },
  cluster(k, r, s) { for (const [a, h, w, c] of [[0.95, 1.05, 0.26, s.trim], [-0.95, 1.05, 0.26, s.gem], [0.48, 1.35, 0.3, s.metal], [-0.48, 1.35, 0.3, s.trim], [0, 1.75, 0.36, s.gem]]) k.crystal(r * w, r * h, c, M4(0, -r * 0.5, 0, 0, 0, a)); k.disc(r * 0.3, r * 0.4, s.metal, 0, -r * 0.44, 0); },
  ring(k, r, s) { const hex = (q) => Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * q, Math.sin(i * Math.PI / 3) * q]); k.plate(hex(r), r * 0.4, s.metal); k.plate(hex(r * 0.78), r * 0.48, s.gem, null, true); k.plate(hex(r * 0.56), r * 0.56, s.grip); k.plate(boltPts(r * 0.44), r * 0.66, s.trim, null, true); for (const m of [-1, 1]) k.add(new THREE.BoxGeometry(r * 0.62, r * 0.2, r * 0.3), s.trim, M4(m * r * 1.18, 0, 0), true); },
  moon(k, r, s) { claw2(k, r, s.metal); star(k, r * 0.5, s.gem, r * 0.34, r * 0.06, 0, true); },
  leaf(k, r, s) { for (const [a, L] of [[0, 1.3], [0.95, 1.1], [-0.95, 1.1]]) k.in(M4(0, -r * 0.3, 0, 0, 0, a), () => { k.plate([[0, 0], [0.34 * r, L * 0.45 * r], [0.2 * r, L * 0.8 * r], [0, L * r], [-0.2 * r, L * 0.8 * r], [-0.34 * r, L * 0.45 * r]], r * 0.26, s.trim); k.add(new THREE.BoxGeometry(r * 0.07, r * L * 0.8, r * 0.34), '#4d8a2c', M4(0, r * L * 0.42, 0)); }); k.ball(r * 0.3, s.gem, 0, -r * 0.34, 0, 1, 1.15, 1); },
  heart(k, r, s) { const p = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return [0.062 * r * 16 * Math.sin(a) ** 3, 0.062 * r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }).reverse(); k.plate(p, r * 0.4, s.metal); k.plate(p.map(([x, y]) => [x * 0.72, y * 0.72]), r * 0.54, s.gem, null, true); },
  clover(k, r) { for (let i = 0; i < 4; i++) k.in(M4(0, r * 0.12, 0, 0, 0, Math.PI / 4 + i * Math.PI / 2), () => { k.plate([[0, 0], [0.42 * r, 0.42 * r], [0.52 * r, 0.8 * r], [0.34 * r, 1.08 * r], [0.1 * r, 1.08 * r], [0, 0.92 * r], [-0.1 * r, 1.08 * r], [-0.34 * r, 1.08 * r], [-0.52 * r, 0.8 * r], [-0.42 * r, 0.42 * r]], r * 0.3, i % 2 ? '#49b53c' : '#5fcb48'); k.plate([[0, 0.12 * r], [0.24 * r, 0.62 * r], [0, 0.8 * r], [-0.24 * r, 0.62 * r]], r * 0.36, '#b2ec84'); }); claw(k, r * 1.5, Math.PI, Math.PI * 1.24, r * 0.09, r * 0.12, '#2f8a34', r * 1.5, 0); k.ball(r * 0.15, '#f4d24a', 0, r * 0.12, r * 0.12); },
  feather(k, r) { k.in(M4(0, -0.1 * r, 0, 0, 0, Math.PI + 0.16), () => { const L = [[-0.62, 0.1, 0.12], [-0.3, 0.5, 0.42], [0.1, 0.6, 0.5], [0.12, 0.44, 0.5], [0.5, 0.58, 0.48], [0.9, 0.46, 0.4], [0.92, 0.46, 0.26], [1.3, 0.28, 0.22], [1.72, 0.04, 0.02]], cut = (a, b) => { const q = L.filter(([y]) => y > a && y < b), at = (y) => { const i = Math.max(1, L.findIndex((l) => l[0] >= y)), [y0, l0, r0] = L[i - 1], [y1, l1, r1] = L[i], t = (y - y0) / (y1 - y0); return [y, l0 + (l1 - l0) * t, r0 + (r1 - r0) * t]; }, all = [at(a), ...q, at(b)]; return [...all.map(([y, , x]) => [x * r, (y - x * 0.1) * r]), ...all.reverse().map(([y, x]) => [-x * r, (y - x * 0.1) * r])]; };
    [[-0.62, -0.2, '#fffaf0'], [-0.2, 0.14, '#9c6230'], [0.14, 0.42, '#fff0d2'], [0.42, 0.76, '#9c6230'], [0.76, 1.04, '#fff0d2'], [1.04, 1.72, '#6e4020']].forEach(([a, b, c]) => k.plate(cut(a, b), r * 0.2, c)); k.rod(r * 0.035, r * 0.075, r * 2.5, '#ffffff', 0, 0.2 * r, r * 0.1); }); },
  fire(k, r) { k.plate(flamePts(r * 0.95), r * 0.26, '#ff8a1a', M4(0, -r * 0.08, 0), true); k.plate(flamePts(r * 0.52), r * 0.4, '#ffee7a', M4(0, -r * 0.24, 0), true); },
  zap(k, r) { k.plate(boltPts(r), r * 0.3, '#fff08a', null, true); },
  snow(k, r, s) { for (let i = 0; i < 3; i++) k.in(M4(0, 0, 0, 0, 0, i * Math.PI / 3), () => { k.add(new THREE.BoxGeometry(r * 0.2, r * 2, r * 0.3), '#ffffff', null, true); for (const m of [-1, 1]) for (const q of [-1, 1]) k.add(new THREE.BoxGeometry(r * 0.15, r * 0.48, r * 0.3), '#ffffff', M4(q * r * 0.17, m * r * 0.68, 0, 0, 0, -m * q * 0.8), true); }); },
  star(k, r, s) { star(k, r * 1.15, '#e0921c'); k.plate(starPts(r * 0.86), r * 0.62, '#ffd63c'); k.plate(starPts(r * 0.4), r * 0.74, '#fff6b8', null, true); },
  shell(k, r, s) { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.46; k.in(M4(0, -r * 0.7, 0, 0, 0, a), () => k.plate([[-0.06 * r, 0], [0.06 * r, 0], [0.27 * r, 1.35 * r], [0, 1.58 * r], [-0.27 * r, 1.35 * r]], r * (0.4 - Math.abs(i - 2) * 0.05), i % 2 ? s.gem : s.trim)); } k.ball(r * 0.24, s.metal, 0, -r * 0.68, 0); },
  sunstone(k, r) { for (let i = 0; i < 12; i++) k.in(M4(0, 0, 0, 0, 0, i * Math.PI / 6), () => k.plate([[-0.16 * r, 0.7 * r], [0, (i % 2 ? 1.0 : 1.3) * r], [0.16 * r, 0.7 * r]], r * 0.22, i % 2 ? '#ff8a2c' : '#ffc93c')); k.disc(r * 0.76, r * 0.36, '#d98618'); const g = new THREE.IcosahedronGeometry(r * 0.58, 0); k.add(g, '#ffa51e', M4(0, 0, r * 0.04, 0.3, 0.2, 0, 1, 1, 0.8)); k.ball(r * 0.16, '#fff3b0', -r * 0.16, r * 0.2, r * 0.42, 1, 1, 0.4, 0, true); },
  wisp(k, r) { k.plate(flamePts(r * 1.15), r * 0.4, '#3fb8d8', M4(0, 0, 0)); k.plate(flamePts(r * 0.82), r * 0.52, '#b6f6ff', M4(0, -r * 0.08, 0), true); for (const m of [-1, 1]) k.ball(r * 0.1, '#1c4a66', m * r * 0.17, -r * 0.12, r * 0.25, 1, 1.5, 0.5); k.ring(r * 0.12, r * 0.035, '#1c4a66', 0, -r * 0.32, r * 0.27, false, 8, Math.PI, Math.PI); },
  foxtail(k, r) { const P = [[0, 0.95, 0.2], [0.2, 0.62, 0.34], [0.28, 0.24, 0.44], [0.16, -0.16, 0.46], [-0.1, -0.5, 0.36]]; for (const [x, y, q] of P) k.ball(q * r, '#f07a22', x * r, y * r, 0, 1, 1.05, 0.8); k.ball(r * 0.3, '#fff3dc', -0.32 * r, -0.76 * r, 0, 1, 1, 0.8); k.add(new THREE.ConeGeometry(r * 0.27, r * 0.6, 10), '#fff3dc', M4(-0.55 * r, -1.0 * r, 0, 0, 0, 2.36, 1, 1, 0.8)); k.rod(r * 0.22, r * 0.22, r * 0.2, '#ffcf4a', 0, r * 1.06, 0); },
  golem(k, r) { const p = [[0, -1.0], [0.72, -0.5], [0.95, 0.2], [0.6, 0.82], [0.14, 0.6], [-0.5, 0.9], [-0.95, 0.3], [-0.76, -0.46]].map(([x, y]) => [x * r, y * r]); k.plate(p, r * 0.5, '#8a8f98'); k.plate(p.map(([x, y]) => [x * 0.7, y * 0.7]), r * 0.6, '#5c626e'); k.plate(p.map(([x, y]) => [x * 0.4, y * 0.42]), r * 0.76, '#ff7a2a', null, true); for (const [x, y, h, a] of [[0.5, 0.34, 0.5, -1.0], [-0.5, 0.36, 0.5, 1.0], [0.1, -0.62, 0.44, 0.2]]) k.add(new THREE.BoxGeometry(r * 0.09, r * h, r * 0.68), '#ffb04a', M4(x * r, y * r, 0, 0, 0, a), true); },
};
/** A crescent open to the right. */
function claw2(k, r, color) { const o = [], q = []; for (let i = 0; i <= 16; i++) { const a = 0.75 + i / 16 * (Math.PI * 2 - 1.5); o.push([Math.cos(a) * r, Math.sin(a) * r]); } const x0 = 0.42 * r, R = Math.hypot(o[0][0] - x0, o[0][1]), a0 = Math.atan2(o[0][1], o[0][0] - x0); for (let i = 1; i < 14; i++) { const a = -a0 - i / 14 * (Math.PI * 2 - 2 * a0); q.push([x0 + Math.cos(a) * R, Math.sin(a) * R]); } k.plate([...o, ...q], r * 0.42, color); }

// ---------------------------------------------------------------- hilts, staffs, charms
function hilt(kit, look, big) {
  const k = big ? 1.35 : 1, g0 = big ? -0.17 : -0.085;
  kit.rod(0.019 * k, 0.021 * k, 0.075 - g0, look.grip, 0, (0.075 + g0) / 2, 0); for (let i = 0; i < (big ? 4 : 3); i++) kit.rod(0.0245 * k, 0.0245 * k, 0.011, look.trim, 0, 0.045 - i * 0.05, 0);
  kit.ball(0.032 * k, look.metal, 0, g0 - 0.018, 0); kit.ball(0.019 * k, look.gem, 0, g0 - 0.018, 0.02 * k, 1, 1, 1, 0, true); kit.ball(0.019 * k, look.gem, 0, g0 - 0.018, -0.02 * k, 1, 1, 1, 0, true);
  kit.plate([[-0.105 * k, -0.004], [0, -0.022], [0.105 * k, -0.004], [0.118 * k, 0.03], [0.095 * k, 0.026], [0, 0.026], [-0.095 * k, 0.026], [-0.118 * k, 0.03]], 0.034 * k, look.metal, M4(0, 0.092, 0));
  kit.in(M4(0, big ? 0.118 : 0.106, 0), () => MARKS[look.mark](kit, big ? 0.092 : look.el ? 0.1 : 0.068, look));
}
function weapon(kit, look) { const big = look.kind === 'greatblade'; blade(kit, look, 0.11, big ? 0.84 : 0.58, big ? 0.112 : look.el ? 0.06 : 0.056); if (big) { const w = 0.082; kit.plate([[-w * 1.15, 0], [w * 1.15, 0], [w * 1.5, 0.05], [w * 0.75, 0.16], [0, 0.2], [-w * 0.75, 0.16], [-w * 1.5, 0.05]], 0.046, look.metal, M4(0, 0.1, 0)); kit.plate([[-w * 0.7, 0], [w * 0.7, 0], [0, 0.15]], 0.056, look.trim, M4(0, 0.11, 0)); } hilt(kit, look, big); }
const HEADS = {
  flame(k, r, e) { k.plate(flamePts(r * 1.25), r * 0.5, e.dark, M4(0, r * 0.05, 0)); k.plate(flamePts(r), r * 0.66, e.blade[0], M4(0, 0, 0)); k.plate(flamePts(r * 0.56), r * 0.8, e.blade[1], M4(0, -r * 0.14, 0), true); },
  ice(k, r, e) { for (const [a, h, w] of [[1.0, 1.0, 0.24], [-1.0, 1.0, 0.24], [0.5, 1.4, 0.3], [-0.5, 1.4, 0.3]]) k.crystal(r * w, r * h, e.dark, M4(0, -r * 0.6, 0, 0, 0, a)); k.crystal(r * 0.42, r * 2.0, e.blade[0], M4(0, -r * 0.7, 0)); k.crystal(r * 0.2, r * 1.5, e.blade[1], M4(0, -r * 0.45, r * 0.26), true); },
  swirl(k, r, e) { for (const m of [0, Math.PI]) k.in(M4(0, 0, 0, 0, 0, m), () => { claw(k, r * 0.72, -0.3, Math.PI * 1.02, r * 0.3, r * 0.05, m ? e.dark : e.blade[0], 0, 0); }); k.ring(r * 0.66, r * 0.045, e.blade[1], 0, 0, r * 0.32, true, 18, Math.PI * 0.8, 0.3); k.ball(r * 0.3, e.blade[1], 0, 0, 0, 1, 1, 1, 0, true); },
  bolt(k, r, e) { k.plate(boltPts(r * 1.3), r * 0.46, e.dark); k.plate(boltPts(r * 1.02), r * 0.62, e.blade[0]); k.plate(boltPts(r * 0.52), r * 0.74, e.blade[1], null, true); },
};
/** short: the shaft is cut for the picture (a whole staff at 56 pixels is a line). */
function staff(kit, look, short) {
  const y0 = short ? 0.34 : -0.3;
  kit.rod(0.02, 0.024, 0.76 - y0, look.grip, 0, (0.76 + y0) / 2, 0); kit.rod(0.029, 0.029, 0.16, look.metal, 0, short ? 0.47 : 0.0, 0); for (const y of [0.09, -0.09]) kit.rod(0.034, 0.034, 0.02, look.trim, 0, (short ? 0.47 : 0) + y, 0);
  kit.ball(0.036, look.metal, 0, y0, 0); kit.rod(0.045, 0.024, 0.08, look.metal, 0, 0.73, 0); kit.rod(0.05, 0.05, 0.018, look.trim, 0, 0.77, 0);
  kit.in(M4(0, 0.73, 0.0), () => MARKS[look.mark](kit, 0.1, look)); kit.in(M4(0, 0.925, 0), () => HEADS[look.head](kit, 0.115, look.el));
}
function charm(kit, look, big) { const r = 0.05; kit.in(M4(0, 0, 0), () => MARKS[look.mark](kit, r, look.style)); kit.ring(0.013, 0.0045, '#e2b04a', 0, r * 1.42 + 0.012, 0, false, 10); if (big) { for (const m of [-1, 1]) kit.add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.085, 6), '#a8602c', M4(m * 0.02, r * 1.42 + 0.058, 0, 0, 0, -m * 0.48)); } else kit.rod(0.004, 0.004, 0.05, '#a8602c', 0, r * 1.42 + 0.045, 0); }

const made = new Map();
/** The weapon or the charm of this id as a group of its own (grip at the origin, blade along +Y; a charm's middle at the origin), or null when it is
 *  a Blender piece. opt.icon: as the picture shows it (a staff without the lower end of its shaft). The geometry is made once and shared. */
export function buildGear(id, opt = {}) {
  const look = lookOf(id); if (!look || look.kind === 'armor' || look.kind === 'paint') return null;
  const key = id + (opt.icon ? '|i' : ''); if (!made.has(key)) { const kit = new Kit(); if (look.kind === 'staff') staff(kit, look, opt.icon); else if (look.kind === 'charm') charm(kit, look, opt.icon); else weapon(kit, look); made.set(key, kit.group()); }
  return made.get(key).clone(true);
}
/** Where the emblem sits on the chest, in the bind pose of the hero (metres): [x, y, z]. */
const CHEST = { iron_armor: [0, 0.69, 0.165], bark_armor: [0, 0.68, 0.165], leather_vest: [0, 0.68, 0.15], frost_mail: [0, 0.66, 0.165], flame_mail: [0, 0.66, 0.185], storm_plate: [0, 0.66, 0.185], wind_cloak: [0, 0.66, 0.165] };
/** The stone of an amulet: the snowflake of the ice one was sunk in it, only a dot of it showed. */
const AMULET = [0, 0.7, 0.173];
/** The emblem of an armour (or the sign on an amulet) as a group in the bind pose, or null. */
export function armorMark(id) {
  const look = lookOf(id); if (!look || !look.mark || (look.kind !== 'armor' && look.kind !== 'paint')) return null;
  if (!made.has(id)) { const kit = new Kit(), [x, y, z] = look.like ? CHEST[look.like] : AMULET; kit.in(M4(x, y, z, -0.12, 0, 0, 1, 1, 0.8), () => MARKS[look.mark](kit, look.r * 1.4, look.style)); made.set(id, kit.group()); }
  return made.get(id).clone(true);
}
/** The cape of the two cloaks was a flat board, eight squares wide: behind the hero and in the shop it read as a rug. This one hangs from the shoulders in folds. */
const capes = new WeakMap();
function cape(old, hood) {
  if (capes.has(old)) return capes.get(old);
  const flat = old.index ? old.toNonIndexed() : old, p = flat.attributes.position, P = [], C = [], all = (f) => [f(0), f(1), f(2)], keep = (i) => Math.max(...all((k) => p.getZ(i + k))) >= -0.135 || (hood && Math.min(...all((k) => p.getY(i + k))) >= 0.745 && Math.max(...all((k) => Math.abs(p.getX(i + k)))) < 0.1);      // the straps in front, and the hood
  for (let i = 0; i < p.count; i += 3) if (keep(i)) for (let j = i; j < i + 3; j++) { P.push(p.getX(j), p.getY(j), p.getZ(j)); C.push(1, 1, 1); }
  const N = 40, R = 12, fold = (u) => Math.cos(u * Math.PI * 3), at = (i, j, back) => {
    const u = i / N * 2 - 1, t = j / R, w = 0.165 + 0.165 * t ** 0.8;
    return [u * w, 0.815 - 0.05 * u * u - t * 0.545 + 0.05 * t * u ** 4 + 0.012 * t * fold(u), -0.17 - 0.1 * t + 0.13 * u * u * (1 - 0.35 * t) - 0.034 * t ** 0.6 * fold(u) - (back ? 0.009 : 0)];
  };
  const tone = (i, j, back) => { const u = i / N * 2 - 1, t = j / R; return t > 0.9 ? 1.5 : 0.92 + 0.34 * (back ? 1 : -1) * fold(u) * t ** 0.5; };
  const tri = (...v) => { for (const [i, j, b] of v) { P.push(...at(i, j, b)); const c = tone(i, j, b); C.push(c, c, c); } };
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { tri([i, j, 0], [i, j + 1, 0], [i + 1, j + 1, 0]); tri([i, j, 0], [i + 1, j + 1, 0], [i + 1, j, 0]); tri([i, j, 1], [i + 1, j + 1, 1], [i, j + 1, 1]); tri([i, j, 1], [i + 1, j, 1], [i + 1, j + 1, 1]); }
  for (let i = 0; i < N; i++) { tri([i, R, 0], [i, R, 1], [i + 1, R, 1]); tri([i, R, 0], [i + 1, R, 1], [i + 1, R, 0]); }
  for (let j = 0; j < R; j++) { tri([0, j, 0], [0, j, 1], [0, j + 1, 1]); tri([0, j, 0], [0, j + 1, 1], [0, j + 1, 0]); tri([N, j, 0], [N, j + 1, 1], [N, j, 1]); tri([N, j, 0], [N, j + 1, 0], [N, j + 1, 1]); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g = toCreasedNormals(g, 0.9); capes.set(old, g); return g;
}
/** Paints a clone of a Blender piece with the colours of this piece; its materials become its own. */
export function paintGear(root, id) {
  const look = lookOf(id); if (!look || !look.paint) return root;
  if (/_cloak$/.test(look.like || id)) root.traverse((o) => { if (o.isMesh && /^(armor_trim|cloak_green_dark)$/.test(o.material.name)) { o.geometry = cape(o.geometry, o.material.name !== 'armor_trim'); o.material = o.material.clone(); o.material.vertexColors = true; } });
  if (look.drop) { const out = []; root.traverse((o) => { if (o.isMesh && look.drop.includes(o.material.name)) out.push(o); }); out.forEach((o) => o.removeFromParent()); }
  if (look.head) { const k = id + '|head'; if (!made.has(k)) { const kit = new Kit(); kit.in(M4(0, 0.905, 0), () => { HEADS[look.head](kit, 0.115, look.el); kit.ring(0.168, 0.013, look.ring, 0, 0, 0, false, 28); }); made.set(k, kit.group()); } root.add(made.get(k).clone(true)); }
  root.traverse((o) => { if (!o.isMesh || !o.material || !look.paint[o.material.name]) return; const c = o.material.clone(); c.color.set(look.paint[c.name]); if (c.emissive && c.emissive.getHex()) c.emissive.set(look.paint[c.name]); c.metalness = Math.min(c.metalness, 0.1); c.roughness = 0.45; o.material = c; });
  return root;
}
