// (26/11) The scenery of maps 4-12 (core/regions/lands.js): the buildings and landmarks listed in the region's `decor`, the small
// things scattered over the ground (`scatter`: cacti, rocks, broken pillars…) drawn as instanced meshes, and a few touches of
// each land made in code: falling snow and a frozen lake in the peaks, drifting dust in the desert, glowing runes in the ruins,
// cloud banks, floating clouds and a rainbow in the sky. Everything is static except the particles (one draw call each).
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { TIME, peekAll } from './common.js';
import { ZONES } from '../core/zones.js';
import { LAND, LAND_GAMES } from '../core/regions/lands.js';

function mulberry32(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Points that fall (or drift) in a box that follows the camera: snow, dust, sparkles. One draw call. */
function drift({ n = 700, color = 0xffffff, size = 60, fall = 2.2, sway = 0.6, box = 56, high = 26, opacity = 0.85 }) {
  const pos = new Float32Array(n * 3), ph = new Float32Array(n), r = mulberry32(91);
  for (let i = 0; i < n; i++) { pos.set([r() * box, r() * high, r() * box], i * 3); ph[i] = r() * 6.28; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: TIME, uColor: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false,
    vertexShader: `uniform float uTime; attribute float phase; varying float vA;
      void main(){ vec3 p = position; p.y = mod(p.y - uTime * ${fall.toFixed(2)} * (0.6 + 0.4 * sin(phase)), ${high.toFixed(1)});
        p.x += sin(uTime * 0.7 + phase) * ${sway.toFixed(2)}; p.z += cos(uTime * 0.5 + phase * 1.3) * ${sway.toFixed(2)};
        p.xz = cameraPosition.xz + mod(p.xz - cameraPosition.xz, ${box.toFixed(1)}) - ${(box / 2).toFixed(1)};
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vA = smoothstep(${(box / 2).toFixed(1)}, ${(box / 2 - 8).toFixed(1)}, length(p.xz - cameraPosition.xz));
        gl_PointSize = ${size.toFixed(1)} / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor, vA * ${opacity.toFixed(2)} * smoothstep(0.5, 0.15, d)); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.userData.particles = true; return pts;
}
/** Many copies of every mesh of a loaded model, placed by a list of { x, z, s, ry }. */
function instances(root, scene, list) {
  scene.updateMatrixWorld(true);
  const tmp = new THREE.Matrix4(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const inst = new THREE.InstancedMesh(o.geometry, o.material, list.length), local = o.matrixWorld;
    list.forEach((p, i) => { q.setFromEuler(e.set(0, p.ry, 0)); mm.compose(v.set(p.x, L.groundHeight(p.x, p.z) - 0.04, p.z), q, sc.set(p.s, p.s, p.s)); tmp.multiplyMatrices(mm, local); inst.setMatrixAt(i, tmp); });
    inst.instanceMatrix.needsUpdate = true; inst.castShadow = true; inst.receiveShadow = true; inst.computeBoundingSphere(); root.add(inst);
  });
}
function puff(parts, x, y, z, r, rnd) { for (let k = 0; k < 5; k++) { const g = new THREE.SphereGeometry(r * (0.55 + rnd() * 0.5), 9, 6); g.scale(1.3, 0.62, 1); g.translate(x + (rnd() - 0.5) * r * 2.2, y + (rnd() - 0.5) * r * 0.4, z + (rnd() - 0.5) * r * 1.4); parts.push(g); } }
function merged(parts, mat) { let n = 0; for (const g of parts) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = []; let o = 0;
  for (const g of parts) { const gi = g.index ? g.index.array : null, c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (gi) for (const i of gi) idx.push(i + o); else for (let i = 0; i < c; i++) idx.push(i + o); o += c; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setIndex(idx); return new THREE.Mesh(out, mat); }

/** Like `merged`, with a colour for every part: [geometry, hex] pairs become one mesh with vertex colours. */
function mergedC(parts, mat) { let n = 0; for (const [g] of parts) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], c = new THREE.Color(); let o = 0;
  for (const [g, hex] of parts) { const gi = g.index ? g.index.array : null, k = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); c.set(hex); for (let i = 0; i < k; i++) col.set([c.r, c.g, c.b], (o + i) * 3); if (gi) for (const i of gi) idx.push(i + o); else for (let i = 0; i < k; i++) idx.push(i + o); o += k; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setIndex(idx); return new THREE.Mesh(out, mat); }
const gy = (x, z) => L.groundHeight(x, z);
/** A geometry moved (and turned) into place. */
function put(g, x, y, z, rx = 0, ry = 0, rz = 0) { if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; }
/** A ring of soft banks round the land (clouds, mist) and a few drifting overhead. */
function banks(R, color, emissive, overhead = 22, near = 20) {
  const parts = [], cr = mulberry32(42);
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + cr() * 0.1, d = R.PLAY_RADIUS + 10 + cr() * 22; puff(parts, Math.cos(a) * d, 1 + cr() * 4, Math.sin(a) * d, 7 + cr() * 6, cr); }
  for (let i = 0; i < overhead; i++) { const a = cr() * 6.283, d = near + cr() * (130 - near); puff(parts, Math.cos(a) * d, 24 + cr() * 16, Math.sin(a) * d, 4 + cr() * 5, cr); }
  const m = merged(parts, new THREE.MeshStandardMaterial({ color, roughness: 1, emissive, emissiveIntensity: 0.25 })); m.userData.far = true; return m;
}
/** A still pool that glows a little (pond, lake, lava): a disc just above the ground; `pulse` makes it breathe. */
function pool(x, z, r, color, { y = 0.14, opacity = 0.9, pulse = 0, glow = false, hot = null } = {}) {
  const mat = glow ? new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false }) : new THREE.MeshStandardMaterial({ color, roughness: 0.12, metalness: 0.1, transparent: true, opacity, emissive: color, emissiveIntensity: 0.25 });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, gy(x, z) + y, z); m.receiveShadow = !glow;
  if (pulse) { const base = new THREE.Color(color), top = hot === null ? base.clone().lerp(new THREE.Color(0xffffff), 0.35) : new THREE.Color(hot); m.userData.update = (t) => { mat.color.copy(base).lerp(top, 0.5 + 0.5 * Math.sin(t * pulse + x)); }; }
  return m;
}
/** One crystal: a six-sided shaft with a point, leaning a little. */
function gem(parts, x, y, z, h, r, rnd) { const tilt = (rnd() - 0.5) * 0.7, turn = rnd() * 6.28; const a = new THREE.CylinderGeometry(r * 0.62, r, h * 0.78, 6), b = new THREE.ConeGeometry(r * 0.62, h * 0.22, 6); b.translate(0, h * 0.5, 0); for (const g of [a, b]) { g.translate(0, h * 0.39, 0); parts.push(put(g.toNonIndexed(), x, y, z, tilt, turn, 0)); } }
const flat = (g) => { g.computeVertexNormals(); return g; };

const darken = (m, hex, k = 0.7) => m.traverse((c) => { if (c.isMesh && c.material && !Array.isArray(c.material)) { c.material = c.material.clone(); c.material.color.lerp(new THREE.Color(hex), k); } });
/** (29/12) The bank of a still pool: `n` stones round it, sunk a little, left open where a road comes in. Looks only, nothing to bump into. */
function shore(x, z, r, n, cols, seed, size = 0.55) {
  const rr = mulberry32(seed), parts = [];
  for (let k = 0; k < n; k++) { const a = k / n * 6.283 + rr() * 0.05, d = r + rr() * 0.6, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, sz = size * (0.45 + rr() * rr());
    if (L.pathDistance(px, pz) < 1.8) continue;
    const g = new THREE.DodecahedronGeometry(sz, 0); g.scale(1.35, 0.55, 1); parts.push([put(g.toNonIndexed(), px, gy(px, pz) + 0.08, pz, 0, a + Math.PI / 2 + (rr() - 0.5), 0), cols[k % cols.length]]); }
  return mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }));
}
/** (29/12) The Moon Pond was a flat pale disc: a bank of pink stones, lily pads with flowers, reeds, and the moon lying on the water. */
function moonPond(add, shadowed, x, z, r, top) {
  add(shadowed(shore(x, z, r, 76, [0xf6e8ee, 0xe4c8d8, 0xfff6f0], 2913)));
  const rr = mulberry32(31), parts = [];
  for (let k = 0; k < 16; k++) { const a = rr() * 6.283, d = 2.6 + rr() * (r - 3.4), px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, size = 0.34 + rr() * 0.28;
    const pad = new THREE.CircleGeometry(size, 12, rr() * 6.283, 5.6); pad.rotateX(-Math.PI / 2); parts.push([put(pad.toNonIndexed(), px, top + 0.02 + k * 0.0005, pz), k % 2 ? 0x55b45a : 0x3f9c52]);
    if (k % 3) continue;
    for (let j = 0; j < 7; j++) { const b = j / 7 * 6.283, petal = new THREE.ConeGeometry(0.08, 0.3, 5); petal.rotateZ(-0.95); petal.translate(0.13, 0.1, 0); petal.rotateY(b); parts.push([put(petal.toNonIndexed(), px, top + 0.03, pz), j % 2 ? 0xffb6d8 : 0xfff0f8]); }
    parts.push([put(new THREE.SphereGeometry(0.08, 7, 5).toNonIndexed(), px, top + 0.14, pz), 0xffd24a]); }
  for (let c = 0; c < 9; c++) { const a = (c + rr() * 0.5) / 9 * 6.283, cx = x + Math.sin(a) * (r - 0.4), cz = z + Math.cos(a) * (r - 0.4); if (L.pathDistance(cx, cz) < 2.4) continue;
    for (let j = 0; j < 7; j++) { const px = cx + (rr() - 0.5) * 0.9, pz = cz + (rr() - 0.5) * 0.9, h = 0.6 + rr() * 0.7, y = gy(px, pz);
      parts.push([put(new THREE.CylinderGeometry(0.012, 0.035, h, 4).toNonIndexed(), px, y + h / 2, pz, (rr() - 0.5) * 0.3, 0, (rr() - 0.5) * 0.3), 0x6cae54]);
      if (j % 3 === 0) parts.push([put(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 6).toNonIndexed(), px, y + h, pz), 0x9a5c38]); } }
  add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }))));
  const moon = new THREE.Shape(); moon.absarc(0, 0, 1.5, Math.PI * 0.5, Math.PI * 1.5, false); moon.absarc(0.9, 0, 1.75, Math.PI * 1.5 - 0.54, Math.PI * 0.5 + 0.54, true);
  const lie = new THREE.Mesh(new THREE.ShapeGeometry(moon, 24), new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0.75, depthWrite: false }));
  lie.renderOrder = 1; lie.rotation.set(-Math.PI / 2, 0, 0.5); lie.position.set(x - 1.2, top + 0.03, z - 1.4); lie.userData.update = (t) => { lie.material.opacity = 0.62 + 0.18 * Math.sin(t * 0.9); }; add(lie);
}
/** (29/12) The Glow Lake was one bright disc: dark rocks and small crystals on its shore, deep water in the middle, rings spreading out. */
function glowShore(add, shadowed, x, z, r, top) {
  add(shadowed(shore(x, z, r, 84, [0x4a4484, 0x383270, 0x5c56a0], 2914, 0.7)));
  const rr = mulberry32(57), tints = [0x6ad8ff, 0xd08cff, 0x8affc8], byTint = tints.map(() => []);
  for (let c = 0; c < 14; c++) { const a = (c + rr() * 0.6) / 14 * 6.283, cx = x + Math.sin(a) * (r + 0.7), cz = z + Math.cos(a) * (r + 0.7); if (L.pathDistance(cx, cz) < 2.4) continue;
    for (let j = 0; j < 3; j++) { const px = cx + (rr() - 0.5) * 0.9, pz = cz + (rr() - 0.5) * 0.9, h = j ? 0.35 + rr() * 0.3 : 0.7 + rr() * 0.4; gem(byTint[c % 3], px, gy(px, pz), pz, h, h * 0.2, rr); } }
  byTint.forEach((parts, i) => { if (parts.length) add(merged(parts.map(flat), new THREE.MeshStandardMaterial({ color: tints[i], emissive: tints[i], emissiveIntensity: 0.85, roughness: 0.25, flatShading: true }))); });
  const deep = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55, 40), new THREE.MeshBasicMaterial({ color: 0x14608c, transparent: true, opacity: 0.5, depthWrite: false }));
  deep.renderOrder = 1; deep.rotation.x = -Math.PI / 2; deep.position.set(x, top + 0.008, z); add(deep);
  const rings = new THREE.Group();
  for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 56), new THREE.MeshBasicMaterial({ color: 0xc8f6ff, transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, top + 0.016 + i * 0.001, z); ring.userData.k = i / 3; ring.renderOrder = 2; rings.add(ring); }
  rings.userData.update = (t) => { for (const ring of rings.children) { const u = (t * 0.16 + ring.userData.k) % 1; ring.scale.setScalar(1 + u * (r - 1.5)); ring.material.opacity = 0.55 * (1 - u) * Math.min(1, u * 6); } }; add(rings);
}
/** (25/12, turn 161) Mossy stones on a land of cloud: a tint only makes a dark picture darker, so the stone gets a light of its own colour (hex) and loses most of its green. */
const paleStone = (m, hex) => m.traverse((c) => { if (c.isMesh && c.material && !Array.isArray(c.material)) { c.material = c.material.clone(); c.material.color.setRGB(1.05, 1.08, 1.4); if (c.material.emissive) { c.material.emissive = new THREE.Color(hex); c.material.emissiveMap = null; c.material.emissiveIntensity = 0.27; } } });
export async function landExtras(add, loadModel, shadowed) {
  const R = L.REGIONS[L.NAME], rnd = mulberry32(R.seed || 7), cache = {};
  const get = async (f) => { if (!(f in cache)) { try { cache[f] = await loadModel(f); } catch (e) { console.warn('land model', f, e.message); cache[f] = null; } } return cache[f]; };
  // the buildings and landmarks
  for (const d of R.decor || []) { if (d.f[0] === '@') continue; const src = await get(d.f); if (!src) continue; const m = shadowed(src.clone(true)); m.position.set(d.x, L.groundHeight(d.x, d.z) - 0.05, d.z); m.rotation.y = d.rot; m.scale.setScalar(d.s);
    if (R.rockTint && /rock/.test(d.f)) darken(m, R.rockTint);      // (05/12) the volcano's rocks in dark basalt
    if (d.lighten) m.traverse((c) => { if (c.isMesh && c.material && !Array.isArray(c.material)) { const n = c.material.name, own = d.paint && d.paint[n]; if (!own && d.keep && d.keep.includes(n)) return; c.material = c.material.clone(); if (own) c.material.color.set(own); else c.material.color.lerp(new THREE.Color(d.lighten), 0.6); } });      // (05/12) e.g. the sky arena in white and gold
    if (/_(stall|station|gate_arch|arena)_v01$/.test(d.f)) peekAll(m);      // (25/12) seen through a merchant's stall roof; (29/12) also the arch, the station and the arena's banners that stand between the camera and the hero. After `lighten`: a cloned material loses the effect
    add(m); }
  // the small things on the ground: off the roads, out of the towns, the hunting grounds and the boss's arena
  const zones = ZONES[L.NAME] || [], clear = R.keepClear || [];
  const free = (x, z) => Math.hypot(x, z) < R.PLAY_RADIUS + 10 && (Math.hypot(x, z) > R.PLAY_RADIUS || (L.walkable(x, z, 0.6) && L.pathDistance(x, z) > 2.2 && !clear.some((c) => Math.hypot(x - c.x, z - c.z) < c.r) && !zones.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 1)));
  for (const [f, n, s] of R.scatter || []) {
    const src = await get(f); if (!src) continue; const list = [];
    if (R.clump) {      // (14/12, Gói 3 C1) "rắc muối tiêu": the rocks, cacti and stumps grow in clumps of three to six, open ground between the clumps
      for (let k = 0; k < n * 30 && list.length < n; k++) { const a = rnd() * 6.283, d = 8 + Math.sqrt(rnd()) * (R.PLAY_RADIUS - 2), cx = Math.sin(a) * d, cz = Math.cos(a) * d; if (!free(cx, cz)) continue;
        const m = 3 + Math.floor(rnd() * 4), big = 1 + rnd() * 0.35;
        for (let j = 0, put1 = 0; j < m * 4 && put1 < m && list.length < n; j++) { const b = rnd() * 6.283, e = 0.8 + rnd() * (2.2 + m * 0.45), x = cx + Math.sin(b) * e, z = cz + Math.cos(b) * e; if (!free(x, z)) continue; list.push({ x, z, s: s * big * (0.6 + rnd() * 0.6) * (e < 1.8 ? 1.15 : 0.9), ry: rnd() * 6.283 }); put1 += 1; } }
    } else for (let k = 0; k < n * 30 && list.length < n; k++) { const a = rnd() * 6.283, d = 6 + Math.sqrt(rnd()) * (R.PLAY_RADIUS + 4), x = Math.sin(a) * d, z = Math.cos(a) * d; if (free(x, z)) list.push({ x, z, s: s * (0.8 + rnd() * 0.5), ry: rnd() * 6.283 }); }
    const g = new THREE.Group(), one = shadowed(src.clone(true)); if (R.rockTint && /rock/.test(f)) darken(one, R.rockTint, /dune/.test(f) ? 0.88 : 0.7); if (R.rockPale && /rock/.test(f)) paleStone(one, R.rockPale); instances(g, one, list); add(g);
  }
  // (14/12, Gói 3 C6, D2) a paved floor under the far landmarks, so a tower or a library does not grow straight out of flat sand or snow:
  // flagstones in the colours of the land, each lying on the ground where it is, a rim of small stones round the edge
  if (R.plazas && R.plazas.length) {
    const TONES = { sand: [0xd9bd86, 0xceaf74, 0xe3c896, 0xc8a66c], snowstone: [0x9aa4b2, 0x8a94a2, 0xaab3c0, 0xb8c0cc], flag: [0xb3a98f, 0xa49b82, 0xc0b79e, 0x978f78],
      skygold: [0xe8d9a8, 0xdcc88e, 0xf2e6c0, 0xc8ac66], pink: [0xe8c4d0, 0xdcb0c0, 0xf2d4de, 0xc898aa], basalt: [0x4a4040, 0x5a4e4a, 0x3e3636, 0x7a5a48],
      cavestone: [0x8a82b8, 0x7a72a8, 0x9a92c8, 0x5c5490], tech: [0xdde2ec, 0xccd2de, 0xeef1f6, 0x7ab4d8], candy: [0xf6d8ec, 0xd8e4fa, 0xfaf0c8, 0xc8b0e8] }, parts = [], pr = mulberry32(1412);
    for (const { x, z, r, tone } of R.plazas) { const cols = TONES[tone] || TONES.flag, step = 1.15;
      for (let i = -Math.ceil(r / step); i <= Math.ceil(r / step); i++) for (let j = -Math.ceil(r / step); j <= Math.ceil(r / step); j++) {
        const px = x + (i + (j & 1) * 0.5) * step, pz = z + j * step * 0.866; if (Math.hypot(px - x, pz - z) > r - 0.4 + pr() * 0.6) continue;
        parts.push([put(new THREE.CylinderGeometry(0.5 + pr() * 0.06, 0.56, 0.14, 6).toNonIndexed(), px, gy(px, pz) + 0.02, pz, 0, pr() * 0.5, 0), cols[Math.floor(pr() * cols.length)]]); }
      const rim = Math.round(r * 2 * Math.PI / 1.5); for (let k = 0; k < rim; k++) { const a = k / rim * 6.283 + pr() * 0.2, rx = x + Math.sin(a) * (r + 0.2), rz = z + Math.cos(a) * (r + 0.2), g = new THREE.DodecahedronGeometry(0.3 + pr() * 0.16, 0); g.scale(1.2, 0.55, 1); parts.push([put(g.toNonIndexed(), rx, gy(rx, rz) + 0.05, rz, 0, pr() * 6, 0), cols[3]]); }
    }
    const floor = mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })); floor.receiveShadow = true; add(floor);
  }
  // touches of each land
  if (L.NAME === 'desert') add(drift({ n: 420, color: 0xf2dca0, size: 34, fall: 0.35, sway: 1.6, high: 9, opacity: 0.5 }));
  if (L.NAME === 'desert' && R.pyramids) {      // (29/11) stepped pyramids of warm sandstone in the open desert, a dark door, a gold cap on the biggest
    const parts = [], cols = [0xdcbc7c, 0xe6c88a, 0xd2b070];
    for (const [k, [x, z, half, h]] of R.pyramids.entries()) { const y = gy(x, z) - 0.4, tiers = 8;
      for (let i = 0; i < tiers; i++) { const s = half * 2 * (1 - i / tiers), th = h / tiers; parts.push([put(new THREE.BoxGeometry(s, th, s).toNonIndexed(), x, y + th * (i + 0.5), z, 0, k * 0.4, 0), cols[i % 3]]); }
      parts.push([put(new THREE.ConeGeometry(half * 2 / tiers * 0.72, h / tiers * 1.4, 4).toNonIndexed(), x, y + h + h / tiers * 0.7, z, 0, k * 0.4 + Math.PI / 4, 0), k ? 0xe6c88a : 0xf2c43a]);
      const dx = Math.sin(k * 0.4), dz = Math.cos(k * 0.4); parts.push([put(new THREE.BoxGeometry(1.8, 2.6, 0.4).toNonIndexed(), x + dx * half * 1.0, y + 1.7, z + dz * half * 1.0, 0, k * 0.4, 0), 0x3a2a1a]); }
    add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }))));
  }
  if (L.NAME === 'mountain') {
    add(drift({ n: 900, color: 0xffffff, size: 62, fall: 2.4, sway: 0.7 }));
    const lm = R.LANDMARKS.find((l) => l.id === 'lake'), ice = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.92 }));
    ice.rotation.x = -Math.PI / 2; ice.position.set(lm.x, L.groundHeight(lm.x, lm.z) + 0.16, lm.z); ice.receiveShadow = true; add(ice);
    // (29/12) the lake read as a flat blue disc: a bank of snow round it (open at the road and the bridge), a paler patch and cracks on the ice
    const ir = mulberry32(2912), snow = [], lines = [], top = ice.position.y + 0.012;
    for (let k = 0; k < 104; k++) { const a = k / 104 * 6.283 + ir() * 0.04, d = 9 + ir() * 0.8, x = lm.x + Math.sin(a) * d, z = lm.z + Math.cos(a) * d, size = 0.28 + ir() * ir() * 0.7;
      if (L.pathDistance(x, z) < 1.8 || Math.hypot(x + 20, z + 6) < 4.2) continue;
      const g = new THREE.SphereGeometry(size, 8, 5); g.scale(1.45, 0.5, 1.0); snow.push([put(g.toNonIndexed(), x, gy(x, z) + 0.06, z, 0, a + Math.PI / 2 + (ir() - 0.5) * 0.7, 0), k % 3 ? 0xf6fbff : 0xdfeefa]); }
    for (let k = 0; k < 7; k++) { let a = ir() * 6.283, x = lm.x + Math.sin(a) * ir() * 6, z = lm.z + Math.cos(a) * ir() * 6;
      for (let j = 0; j < 4; j++) { a += (ir() - 0.5) * 1.3; const len = 0.6 + ir() * 1.1, nx = x + Math.sin(a) * len, nz = z + Math.cos(a) * len; if (Math.hypot(nx - lm.x, nz - lm.z) > 8.2) break;
        lines.push([put(new THREE.BoxGeometry(0.07 - j * 0.012, 0.008, len).toNonIndexed(), (x + nx) / 2, top, (z + nz) / 2, 0, a, 0), 0xf2fbff]); x = nx; z = nz; } }
    add(shadowed(mergedC(snow, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))));
    add(mergedC(lines, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 })));
    const sheen = new THREE.Mesh(new THREE.CircleGeometry(4.6, 28), new THREE.MeshStandardMaterial({ color: 0xe6f6ff, roughness: 0.08, transparent: true, opacity: 0.45, depthWrite: false }));
    sheen.renderOrder = 1; sheen.rotation.x = -Math.PI / 2; sheen.scale.set(1.25, 0.7, 1); sheen.position.set(lm.x - 1.6, top - 0.006, lm.z - 1.2); add(sheen);
  }
  if (L.NAME === 'ruins') {      // runes that glow on the vault door and round the pillar court
    if (R.ruinsArt) ruinsCity(R.ruinsArt, add, shadowed);      // (05/12, stage 5) walls, columns, gate, temple, braziers, paving
    const mat = new THREE.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true, opacity: 0.9 }), g = new THREE.Group();
    for (const [x, z, y] of [[-3.2, -43.2, 2.2], [3.2, -43.2, 2.2], [0, -43.2, 4.4], [-6, 12, 2.6], [6, 12, 2.6], [-6, 0, 2.6], [6, 0, 2.6]]) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), mat); c.position.set(x, L.groundHeight(x, z) + y, z); g.add(c); }
    g.userData.update = (t) => { g.children.forEach((c, i) => { c.rotation.y = t * 1.2 + i; c.position.y += Math.sin(t * 2 + i) * 0.002; }); }; add(g);
    add(drift({ n: 260, color: 0xbfffe0, size: 26, fall: -0.5, sway: 0.9, high: 8, opacity: 0.7 }));
  }
  if (L.NAME === 'sky') {
    const parts = [], cr = mulberry32(42);
    for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283 + cr() * 0.1, d = R.PLAY_RADIUS + 12 + cr() * 50; puff(parts, Math.cos(a) * d, -11 + cr() * 5, Math.sin(a) * d, 7 + cr() * 7, cr); }      // (05/12) the sea of clouds below the island's cliff
    for (let i = 0; i < 8; i++) { const a = cr() * 6.283, d = 75 + cr() * 55;      // (14/12, Gói 3 C3) 8 clouds overhead, out at the rim (22 drifted over the play area and hid the land from a raised camera)
 puff(parts, Math.cos(a) * d, 24 + cr() * 16, Math.sin(a) * d, 4 + cr() * 5, cr); }      // clouds drifting overhead
    const clouds = merged(parts, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfd8ff, emissiveIntensity: 0.25 })); clouds.userData.far = true; add(clouds);
    const bow = new THREE.Group(), cols = [0xff5a5a, 0xffa040, 0xffe050, 0x6fd86a, 0x5ab0ff, 0x7a6aff, 0xc070ff];      // a rainbow behind the arena
    cols.forEach((c, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(46 - i * 1.1, 0.55, 5, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, depthWrite: false, fog: false })); bow.add(t); });
    bow.position.set(0, -2, -96); add(bow);
    skyTown(R, add, shadowed, free);      // (05/12, stage 5) bell tower, lookout, pavilion, floating islets, the cloud sheet, tufts on the ground
    add(drift({ n: 300, color: 0xfff6c0, size: 30, fall: -0.4, sway: 1.2, high: 12, opacity: 0.8 }));
  }
  // ------------------------------------------------ (26/11, turn 63) maps 8-12: their own scenery, drawn in code
  if (L.NAME === 'fairy') {
    add(banks(R, 0xffe6f4, 0xffb8e0, 4, 75));      // the isle floats in a pink mist; (14/12, Gói 3 C3) 4 clouds overhead at the rim, not 12 over the isle
    add(pool(0, 4, 7.5, 0x9ad8ff, { pulse: 0.8 }));      // the Moon Pond
    moonPond(add, shadowed, 0, 4, 7.5, gy(0, 4) + 0.14);
    const parts = [], fr = mulberry32(8);      // the giant flowers: a stem, a ring of petals, a golden heart
    for (const [x, z, h, col] of R.flowers || []) {
      const y = gy(x, z), pr = h * 0.42;
      parts.push([put(new THREE.CylinderGeometry(h * 0.035, h * 0.06, h, 7).toNonIndexed(), x, y + h / 2, z), 0x5aa850]);
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, g = new THREE.SphereGeometry(1, 8, 5); g.scale(pr * 0.5, pr * 0.1, pr * 0.26); g.translate(pr * 0.55, 0, 0); parts.push([put(flat(g.toNonIndexed()), x, y + h, z, 0, a, 0.28), col]); }
      parts.push([put(new THREE.SphereGeometry(pr * 0.3, 10, 7).toNonIndexed(), x, y + h + pr * 0.1, z), 0xffd24a]);
      for (let k = 0; k < 2; k++) { const a = fr() * 6.283, g = new THREE.SphereGeometry(1, 7, 4); g.scale(h * 0.16, h * 0.02, h * 0.07); g.translate(h * 0.16, 0, 0); parts.push([put(flat(g.toNonIndexed()), x, y + h * (0.3 + k * 0.2), z, 0, a, 0.5), 0x6cbf5a]); }
    }
    const fl = shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }))); add(fl);
    add(drift({ n: 360, color: 0xffc8f0, size: 30, fall: -0.35, sway: 1.3, high: 10, opacity: 0.8 }));
  }
  if (L.NAME === 'volcano') {
    for (const [x, z, r] of R.lava || []) add(pool(x, z, r - 0.6, 0xf03a00, { y: 0.22, opacity: 1, pulse: 1.4, glow: true, hot: 0xff9a18 }));
    // (16/12, Gói 4 D6) streams of lava from pool to pool (core/regions/lands.js LAVA_STREAMS): a dark crust that follows the ground, a
    // glowing core in its middle that wanders a little; not solid (no road crosses them)
    for (const [[ax, az, ar], [bx, bz, br]] of R.lavaStreams || []) {
      const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, nx = -uz, nz = ux, steps = Math.ceil(len / 0.8);
      const strip = (w, lift) => { const pos = [], idx = [];
        for (let k = 0; k <= steps; k++) { const t = ar * 0.6 / len + (k / steps) * (1 - (ar + br) * 0.6 / len), wob = Math.sin(t * 9 + ax) * 0.9, cx = ax + (bx - ax) * t + nx * wob, cz = az + (bz - az) * t + nz * wob, ww = w * (0.65 + 0.35 * Math.sin(t * 23 + w * 7) * Math.sin(t * 5.3));
          for (const sd of [-1, 1]) { const x = cx + nx * ww * sd, z = cz + nz * ww * sd; pos.push(x, gy(x, z) + lift, z); }
          if (k) { const o = (k - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
      const crust = new THREE.Mesh(strip(1.0, 0.1), new THREE.MeshStandardMaterial({ color: 0x2e2420, roughness: 1, side: THREE.DoubleSide })); crust.receiveShadow = true; add(crust);
      const core = new THREE.Mesh(strip(0.62, 0.16), new THREE.MeshBasicMaterial({ color: 0xff5a10, toneMapped: false, side: THREE.DoubleSide })), cm = core.material, base = new THREE.Color(0xff4a08), hot = new THREE.Color(0xffa020);
      core.userData.update = (t) => { cm.color.copy(base).lerp(hot, 0.5 + 0.5 * Math.sin(t * 1.6 + ax)); }; add(core);
    }
    volcanoArt(R, add, shadowed, free);      // (05/12, stage 5) crusts and glow round the pools, cracks, basalt columns, fire bowls
    // Fire Mountain behind the gate: a broken cone with a glowing mouth and rivers of lava down its side
    const cone = new THREE.Group(), rock = new THREE.MeshStandardMaterial({ color: 0x2c2626, roughness: 1, flatShading: true }), fire = new THREE.MeshBasicMaterial({ color: 0xff5a10, fog: false, toneMapped: false });
    cone.add(new THREE.Mesh(new THREE.CylinderGeometry(11, 52, 62, 22, 4, true), rock));
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(10.6, 22), fire); mouth.rotation.x = -Math.PI / 2; mouth.position.y = 30.5; cone.add(mouth);
    for (const a of [0.3, 1.5, 2.6, 4.0, 5.2]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(11.15, 52.15, 62, 3, 1, true, a, 0.07 + (a % 1) * 0.05), fire); cone.add(st); }
    const smoke = new THREE.Group(), sm = new THREE.MeshBasicMaterial({ color: 0x3a3232, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(7 + i * 1.4, 10, 8), sm); b.userData.k = i; smoke.add(b); }
    smoke.userData.update = (t) => { for (const b of smoke.children) { const u = ((t * 0.035 + b.userData.k / 7) % 1); b.position.set(Math.sin(u * 5 + b.userData.k) * 6 + u * 26, 64 + u * 46, 0); b.scale.setScalar(0.6 + u * 1.3); } fire.color.setHSL(0.05, 1, 0.5 + 0.05 * Math.sin(t * 2)); };
    cone.position.set(0, 30, -128); cone.userData.far = true; add(cone); smoke.position.set(0, 0, -128); smoke.userData.far = true; add(smoke);
    add(drift({ n: 420, color: 0xff9a3a, size: 30, fall: -1.1, sway: 1.1, high: 13, opacity: 0.85 }));
  }
  if (L.NAME === 'crystal') {
    add(pool(0, 4, 10, 0x2aa8d8, { y: 0.18, opacity: 0.7, pulse: 0.7, glow: true }));      // the Glow Lake
    glowShore(add, shadowed, 0, 4, 10, gy(0, 4) + 0.18);
    const cr = mulberry32(77), byCol = new Map(), bucket = (c) => { if (!byCol.has(c)) byCol.set(c, []); return byCol.get(c); };
    for (const [x, z, h, col] of R.gems || []) { if (R.gemModels && R.gemModels.has(x + ',' + z)) continue; const y = gy(x, z) - 0.2, parts = bucket(col); gem(parts, x, y, z, h, h * 0.2, cr); for (let k = 0; k < 5; k++) { const a = cr() * 6.283, d = h * (0.22 + cr() * 0.18); gem(parts, x + Math.cos(a) * d, y, z + Math.sin(a) * d, h * (0.35 + cr() * 0.3), h * 0.1, cr); } }
    const cols = [0x6ad8ff, 0xd08cff, 0xff8ad8, 0x8affc8];      // small crystals all over the floor of the cave, thick along the walls
    for (let k = 0, n = 0; k < 9000 && n < 110; k++) { const a = cr() * 6.283, d = 8 + Math.sqrt(cr()) * (R.PLAY_RADIUS + 12), x = Math.sin(a) * d, z = Math.cos(a) * d; if (!free(x, z)) continue; n++; gem(bucket(cols[n % 4]), x, gy(x, z) - 0.1, z, 0.9 + cr() * (d > R.PLAY_RADIUS ? 5 : 1.6), 0.22 + cr() * 0.25, cr); }      // (29/11) "too many jagged gems": a third of them
    for (const [col, parts] of byCol) { const m = merged(parts.map(flat), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85, roughness: 0.25, flatShading: true })); add(m); }
    add(drift({ n: 320, color: 0xbfe8ff, size: 26, fall: -0.3, sway: 0.8, high: 10, opacity: 0.8 }));
    add(mine(R, gy, shadowed));
    { // (16/12, Gói 4 D6) stalactites: dark rock hanging from the unseen roof over the outer cave (tips 18 m up or more, far above the camera)
      const parts = [], sr = mulberry32(1612);
      for (let k = 0; k < 70; k++) { const a = sr() * 6.283, d = 48 + sr() * 50, x = Math.sin(a) * d, z = Math.cos(a) * d, len = 8 + sr() * 14, top = 40 + sr() * 8, g = new THREE.ConeGeometry(1.2 + sr() * 2.2, len, 6); g.rotateX(Math.PI); parts.push(put(g.toNonIndexed(), x, top - len / 2, z, (sr() - 0.5) * 0.15, sr() * 3, 0)); }
      const m = merged(parts.map(flat), new THREE.MeshStandardMaterial({ color: 0x2c2748, roughness: 1, flatShading: true, emissive: 0x1a1430, emissiveIntensity: 0.4 })); m.userData.far = true; add(m); }
    crystalArt(R, add, shadowed, free);      // (05/12, stage 5) a roof of rock with hanging crystals, the crystal arch, gem lamps, glowing mushrooms
  }
  if (L.NAME === 'city') {
    // (29/11) "a modern street with many tall futuristic buildings": glass towers with rows of lit windows, a podium of shops at the
    // foot, a narrower top tier on the tall ones, a roof with a garden or an antenna; plain boxes with stripes before.
    const body = [], lights = [], glass = [], tr = mulberry32(1104);
    const glassBox = (w, h, d, x, y, z, col) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < pos.count; i++) { const nx = Math.abs(nor.getX(i)), nz = Math.abs(nor.getZ(i)), py = pos.getY(i) + h / 2; uv.setXY(i, nx > 0.5 ? (pos.getZ(i) + d / 2) / 3.2 : nz > 0.5 ? (pos.getX(i) + w / 2) / 3.2 : 0.02, nx > 0.5 || nz > 0.5 ? py / 3.4 : 0.02); }
      glass.push([put(g, x, y + h / 2, z), col]); };
    // (30/11) "the future city is boring; I want it like the picture" (docs/ref/city_style.webp): an arcade town. The blocks along the avenues
    // are chunky cream shops with coloured roofs, glowing shop windows, big neon signs in English and giant game buttons on their walls;
    // the glass towers stay only as the skyline behind them. Signs: one atlas (signsTex), each sign a lit panel.
    const signs = [], B = (w, h, d) => new THREE.BoxGeometry(w, h, d).toNonIndexed(), box = (list, w, h, d, x, y, z, col, ry = 0) => list.push([put(B(w, h, d), x, y, z, 0, ry, 0), col]);
    const sign = (cell, wd, ht, x, y, z, ry) => { const g = new THREE.PlaneGeometry(wd, ht).toNonIndexed(), uv = g.attributes.uv, u0 = (cell % 4) / 4, v0 = 1 - (Math.floor(cell / 4) + 1) / 4; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) / 4, v0 + uv.getY(i) / 4); signs.push([put(g, x, y, z, 0, ry, 0), 0xffffff]); };
    let bi = 0; const tubs = [];
    for (const [x, z, w, d, h, col] of R.towers || []) {
      if (R.towerModels && R.towerModels.has(x + ',' + z)) continue;      // (06/12) a Tripo building stands here (CITY_DECOR)
      if (Math.abs(x) < 30 && Math.abs(z) < 60) {
        const y = gy(x, z), k = bi++, H = Math.min(15, Math.max(8.5, h * 0.36)), dark = k % 4 === 3, wall = dark ? 0x4a3f78 : [0xffecc8, 0xffe4ea, 0xfff0bc][k % 3], trim = [0xff9a3a, 0x3fc8d8, 0xff6fa8, 0xffc23a][k % 4], roof = dark ? 0x2f2752 : [0x9a6a3a, 0x7a6ab0, 0xb0703a][k % 3];
        const W = w + 1, D = d + 1, sx = x > 0 ? -1 : 1, sz = z > 14 ? -1 : 1, yS = y + H * 0.52 + 2.3;      // sx, sz: the walls that look at the main avenue and at the square
        box(body, W + 0.7, 0.5, D + 0.7, x, y + 0.25, z, 0x8a84b8); box(body, W, H, D, x, y + H / 2, z, wall); box(body, W + 0.9, 0.8, D + 0.9, x, y + H + 0.4, z, roof); box(body, W + 0.4, 0.5, D + 0.4, x, y + H * 0.52, z, trim); box(body, W - 2, 1.2, D - 2, x, y + H + 1.2, z, wall);
        box(body, W + 0.5, 0.3, D + 0.5, x, y + 3.4, z, trim);      // the awning over the shop windows
        { const glassC = dark ? 0xffd24a : 0x4ab8dc, frame = dark ? 0x2f2752 : 0xffffff;      // (30/11) three lit shop windows on every wall, each a panel standing out of the wall in a white frame (a glass band behind piers before: it did not show)
          for (const i of [-1, 0, 1]) for (const q of [-1, 1]) { const pz = D / 3 - 0.8, px = W / 3 - 0.8;
            box(body, 0.12, 2.6, pz + 0.3, x + q * (W / 2 + 0.04), y + 2.0, z + i * D / 3, frame); box(lights, 0.12, 2.3, pz, x + q * (W / 2 + 0.11), y + 2.0, z + i * D / 3, glassC);
            box(body, px + 0.3, 2.6, 0.12, x + i * W / 3, y + 2.0, z + q * (D / 2 + 0.04), frame); box(lights, px, 2.3, 0.12, x + i * W / 3, y + 2.0, z + q * (D / 2 + 0.11), glassC); } }
        for (const q of [-1, 0, 1]) { box(lights, 0.12, 1.5, 1.3, x - sx * (W / 2 + 0.02), y + H * 0.78, z + q * D * 0.3, 0xffe9a8); box(lights, 1.3, 1.5, 0.12, x + q * W * 0.3, y + H * 0.78, z - sz * (D / 2 + 0.02), 0x9fe8ff); }      // upstairs windows on the back walls
        if (k % 3 === 1) {      // giant game buttons on the wall that looks at the avenue: a cross on the left, four coloured buttons on the right
          const fx = x + sx * (W / 2 + 0.12), cy = yS - 0.2; box(body, 0.3, 0.8, 2.6, fx, cy, z - D * 0.24, 0x4a4466); box(body, 0.3, 2.6, 0.8, fx, cy, z - D * 0.24, 0x4a4466);
          [[0, 1, 0xffd23a], [1, 0, 0xe2483e], [0, -1, 0x4ac86a], [-1, 0, 0x3a8ae8]].forEach(([a2, b2, c2]) => { const g = new THREE.CylinderGeometry(0.62, 0.62, 0.34, 16).toNonIndexed(); body.push([put(g, fx, cy + b2 * 0.95, z + D * 0.24 + a2 * 0.95, 0, 0, Math.PI / 2), c2]); });
        } else sign(k % 8, Math.min(D - 0.6, 7), Math.min(D - 0.6, 7) * 0.5, x + sx * (W / 2 + 0.07), yS, z, sx * Math.PI / 2);
        sign((k + 3) % 8, Math.min(W - 0.6, 7), Math.min(W - 0.6, 7) * 0.5, x, yS, z + sz * (D / 2 + 0.07), sz > 0 ? 0 : Math.PI);
        box(lights, 0.2, 2.8, 0.2, x + W * 0.3, y + H + 2.9, z - D * 0.2, trim); body.push([put(new THREE.SphereGeometry(0.45, 10, 8).toNonIndexed(), x + W * 0.3, y + H + 4.5, z - D * 0.2), trim]);      // a mast with a ball on the roof
        for (const q of [-1, 1]) { const tx2 = x + sx * (W / 2 + 0.9), tz2 = z + q * (D / 2 - 0.6), ty2 = gy(tx2, tz2); box(body, 0.9, 0.5, 0.9, tx2, ty2 + 0.25, tz2, 0xb8b0dc); tubs.push([tx2, ty2 + 0.5, tz2]); }      // tubs by the door: the owner's small pine stands in each (below; a cone before, which he found crude)
        continue;
      }
      const y = gy(x, z), tall = h > 26, base = 4.2, upper = tall ? h * 0.32 : 0, tint = new THREE.Color(col).lerp(new THREE.Color(0xdfe9f4), 0.72).getHex();
      body.push([put(new THREE.BoxGeometry(w + 1.6, base, d + 1.6).toNonIndexed(), x, y + base / 2, z), 0xe6ecf3]);      // podium
      lights.push([put(new THREE.BoxGeometry(w + 1.7, 0.9, d + 1.7).toNonIndexed(), x, y + 2.4, z), col]);      // the shop windows' glowing band
      // (29/12) the foot of an outer tower was a blank grey box next to the hunting grounds: framed windows below the band, small ones above it
      { const pw = w + 1.6, pd = d + 1.6;
        for (const q of [-1, 1]) for (const i of [-1, 0, 1]) {
          box(body, 0.1, 1.5, pd / 4 + 0.2, x + q * (pw / 2 + 0.03), y + 1.05, z + i * pd / 3.4, 0x8a84b8); box(lights, 0.1, 1.3, pd / 4, x + q * (pw / 2 + 0.08), y + 1.05, z + i * pd / 3.4, 0x6fc8e8);
          box(body, pw / 4 + 0.2, 1.5, 0.1, x + i * pw / 3.4, y + 1.05, z + q * (pd / 2 + 0.03), 0x8a84b8); box(lights, pw / 4, 1.3, 0.1, x + i * pw / 3.4, y + 1.05, z + q * (pd / 2 + 0.08), 0x6fc8e8);
          box(lights, 0.1, 0.7, pd / 5, x + q * (pw / 2 + 0.03), y + 3.45, z + i * pd / 3.4, 0xffe9a8); box(lights, pw / 5, 0.7, 0.1, x + i * pw / 3.4, y + 3.45, z + q * (pd / 2 + 0.03), 0xffe9a8);
        } }
      glassBox(w, h - base - upper, d, x, y + base, z, tint);
      if (tall) { glassBox(w * 0.72, upper, d * 0.72, x, y + h - upper, z, tint); body.push([put(new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3).toNonIndexed(), x, y + h - upper, z), 0xf2f6fa]); }
      const top = y + h, tw = tall ? w * 0.72 : w, td = tall ? d * 0.72 : d;
      body.push([put(new THREE.BoxGeometry(tw + 0.3, 0.6, td + 0.3).toNonIndexed(), x, top + 0.3, z), 0xf2f6fa]);
      if (tr() < 0.5) { body.push([put(new THREE.CylinderGeometry(tw * 0.32, tw * 0.32, 0.25, 18).toNonIndexed(), x, top + 0.72, z), 0x5fae5a]); body.push([put(new THREE.SphereGeometry(tw * 0.18, 8, 6).toNonIndexed(), x, top + 1.2, z), 0x4f9a4a]); }      // a roof garden
      else { lights.push([put(new THREE.BoxGeometry(0.25, 5, 0.25).toNonIndexed(), x + tw * 0.25, top + 3, z), col]); body.push([put(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 14).toNonIndexed(), x - tw * 0.2, top + 0.72, z - td * 0.15), 0x9aa6b4]); }      // an antenna and a landing pad
      for (let fy = base + 6.8; fy < h - upper - 1; fy += 6.8) lights.push([put(new THREE.BoxGeometry(w + 0.08, 0.16, d + 0.08).toNonIndexed(), x, y + fy, z), col]);      // thin neon lines
    }
    // the Solar Tower in the middle of the main avenue (30/11: a giant game console on a stepped purple base, as in the picture): a screen with
    // glowing lines, a cross and two buttons under it, neon seams down the shaft; a little sun turns over it. Both faces look the same.
    const tx = 0, tz = -12, ty = gy(tx, tz);
    if (!R.solarModel) {      // (14/12) Tripo M9 stands here (CITY_DECOR)      // (05/12) the base is light with neon edges now (dark purple blocks before)
    box(body, 11, 1.2, 8, tx, ty + 0.6, tz, 0xc8bce8); box(body, 9, 2.2, 6.6, tx, ty + 2.3, tz, 0xe6def6); box(lights, 11.1, 0.16, 8.1, tx, ty + 1.15, tz, 0x6ad8ff); box(lights, 9.1, 0.16, 6.7, tx, ty + 3.35, tz, 0xff9a3a); box(body, 5.2, 12, 3.6, tx, ty + 9.4, tz, 0xf2ecf6); box(body, 7.4, 13, 4.2, tx, ty + 21.9, tz, 0xf6f0fa); box(body, 7.9, 0.7, 4.7, tx, ty + 28.7, tz, 0xcfc6e6); box(body, 5.8, 0.6, 4.0, tx, ty + 15.4, tz, 0xcfc6e6);
    for (const q of [-1, 1]) { const fz = tz + q * 2.14;
      box(body, 5.8, 4.8, 0.2, tx, ty + 24.8, fz, 0x2a2050); for (let i = 0; i < 3; i++) box(lights, 3.8 - i * 0.9, 0.36, 0.1, tx - i * 0.45, ty + 25.9 - i * 1.0, fz + q * 0.12, i === 1 ? 0xffd24a : 0xff8a3a);      // the screen and its glowing lines
      box(body, 1.9, 0.6, 0.22, tx - q * 1.7, ty + 19.6, fz, 0x4a4466); box(body, 0.6, 1.9, 0.22, tx - q * 1.7, ty + 19.6, fz, 0x4a4466);      // the cross
      for (const [bx, by] of [[1.2, 19.2], [2.3, 20.0]]) body.push([put(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14).toNonIndexed(), tx + q * bx, ty + by, fz, Math.PI / 2, 0, 0), 0xd85a9a]);
      for (let i = 0; i < 3; i++) box(body, 0.9, 0.14, 0.2, tx + q * 1.9, ty + 17.6 - i * 0.4, fz, 0x9a94b8);      // the speaker slits
      const sf = tz + q * 1.84; for (const e of [-1, 1]) box(lights, 0.22, 11.4, 0.1, tx + e * 1.3, ty + 9.5, sf, 0xff9a3a); box(lights, 2.8, 0.22, 0.1, tx, ty + 15.0, sf, 0xff9a3a);      // neon seams down the shaft
      box(body, 2.6, 2.4, 0.3, tx, ty + 4.6, tz + q * 3.2, 0x2a2050); box(lights, 3.0, 0.2, 0.34, tx, ty + 5.9, tz + q * 3.2, 0xffc23a); }      // the dark doorway in the base
    }
    add(shadowed(mergedC(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.02 })))); add(mergedC(lights, new THREE.MeshBasicMaterial({ vertexColors: true })));      // (30/11) matte: with metal in it the cream walls of the arcade shops turned grey
    const winTex = windowsTex(); add(shadowed(mergedUV(glass, new THREE.MeshStandardMaterial({ vertexColors: true, map: winTex, emissiveMap: winTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.35 }))));
    add(streets(R, gy));
    for (const [kx, kz, ry] of R.kiosks || []) add(shadowed(kiosk(kx, gy(kx, kz), kz, ry)));
    try { const pine = await loadModel('nat_tree_pine_v02_lo'); tubs.forEach(([x2, y2, z2], i) => { const m = shadowed(pine.clone(true)); m.position.set(x2, y2, z2); m.scale.setScalar(0.42); m.rotation.y = i * 1.7; add(m); }); } catch (e) { /* empty tubs */ }
    const signTex = signsTex(); if (signs.length) add(mergedUV(signs, new THREE.MeshBasicMaterial({ map: signTex, vertexColors: true, toneMapped: false })));
    // giant game pads floating in the sky and soap bubbles drifting over the streets
    const padOf = (cA, cB) => { const ps = [], S2 = (r, x, y, z, c, sx2 = 1, sy2 = 1, sz2 = 1) => { const g = new THREE.SphereGeometry(r, 14, 10).toNonIndexed(); g.scale(sx2, sy2, sz2); ps.push([put(g, x, y, z), c]); };
      S2(1.9, 0, 0, 0, 0xf4f0fa, 1.7, 0.85, 0.5); S2(1.6, -2.7, -0.7, 0, cA, 1, 1.25, 0.6); S2(1.6, 2.7, -0.7, 0, cB, 1, 1.25, 0.6);
      ps.push([put(B(1.5, 0.45, 0.3), -2.5, 0.1, 0.95), 0x4a4466]); ps.push([put(B(0.45, 1.5, 0.3), -2.5, 0.1, 0.95), 0x4a4466]);
      [[0, 0.6, 0xffd23a], [0.6, 0, 0xe2483e], [0, -0.6, 0x4ac86a], [-0.6, 0, 0x3a8ae8]].forEach(([dx2, dy2, c]) => ps.push([put(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 12).toNonIndexed(), 2.5 + dx2, 0.1 + dy2, 0.95, Math.PI / 2, 0, 0), c]));
      for (const q of [-1, 1]) ps.push([put(new THREE.CylinderGeometry(0.36, 0.36, 0.4, 12).toNonIndexed(), q * 0.9, -0.5, 0.95, Math.PI / 2, 0, 0), 0x6a6488]);
      return mergedC(ps, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); };
    [[-40, 36, 22, 3.4, 0xff9ac8, 0x8ae0a0, 0.5], [46, 31, 4, 3.0, 0x7ab8ff, 0xffe27a, -0.7], [8, 44, -66, 3.8, 0xc8a0ff, 0xffb070, 0.1]].forEach(([px, py, pz, sc, cA, cB, ry], i) => { const m = padOf(cA, cB); m.castShadow = false; m.position.set(px, py, pz); m.scale.setScalar(sc); m.rotation.set(-0.35, ry, 0.15); m.userData.far = true; m.userData.update = (t) => { m.position.y = py + Math.sin(t * 0.5 + i * 2) * 1.2; m.rotation.z = 0.15 + Math.sin(t * 0.35 + i) * 0.08; }; add(m); });
    { const bub = new THREE.Group(), br = mulberry32(77), film = new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.22, depthWrite: false }), rim = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
      for (let i = 0; i < 10; i++) { const r = 1.3 + br() * 1.6, g = new THREE.Group(), a = br() * 6.283, d2 = 10 + br() * 50; g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), film)); const hi = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 8, 6), rim); hi.position.set(-r * 0.45, r * 0.5, r * 0.5); g.add(hi);
        const toy = new THREE.Mesh(i % 2 ? new THREE.OctahedronGeometry(r * 0.38) : new THREE.TorusGeometry(r * 0.3, r * 0.1, 6, 14), new THREE.MeshBasicMaterial({ color: [0xff8ad8, 0xffd24a, 0x8affc8, 0x6ad8ff][i % 4] })); g.add(toy); g.position.set(Math.cos(a) * d2, 12 + br() * 16, Math.sin(a) * d2); g.userData = { y: g.position.y, p: br() * 6, toy }; bub.add(g); }
      bub.userData.update = (t) => { for (const g of bub.children) { g.position.y = g.userData.y + Math.sin(t * 0.4 + g.userData.p) * 1.5; g.userData.toy.rotation.y = t + g.userData.p; } }; add(bub); }
    // hologram boards by the main avenue (walk-through; pictures only, because a turning board shows its words mirrored from behind): a cyan panel with a pixel sign, turning slowly on a ring of light
    { const holoM = new THREE.MeshBasicMaterial({ map: signTex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), ringM = new THREE.MeshBasicMaterial({ color: 0x6ad8ff });
      // (23/12) the first one stood at z = 30, in front of the robot Tik of the city's own story (core/landquests.js): moved behind it
      [[-3.6, 14, 6], [3.6, 50, 0], [3.6, 10, 6], [-3.6, -34, 0]].forEach(([hx, hz, cell], i) => { const g = new THREE.Group(), pg = new THREE.PlaneGeometry(2.2, 1.1), uv = pg.attributes.uv, u0 = (cell % 4) / 4, v0 = 1 - (Math.floor(cell / 4) + 1) / 4; for (let q = 0; q < uv.count; q++) uv.setXY(q, u0 + uv.getX(q) / 4, v0 + uv.getY(q) / 4);
        const pl = new THREE.Mesh(pg, holoM); pl.position.y = 2.3; g.add(pl); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 6, 24), ringM); rg.rotation.x = Math.PI / 2; rg.position.y = 0.12; g.add(rg); const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 6), ringM); beam.position.y = 0.95; g.add(beam);
        g.position.set(hx, gy(hx, hz), hz); g.userData.update = (t) => { pl.rotation.y = t * 0.6 + i; pl.position.y = 2.3 + Math.sin(t * 1.4 + i) * 0.08; }; add(g); }); }
    if (!R.solarModel) { const sun = new THREE.Mesh(new THREE.SphereGeometry(2.4, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffe27a, fog: false })); sun.position.set(tx, ty + 33.5, tz); add(sun);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.22, 6, 40), new THREE.MeshBasicMaterial({ color: 0x8affc8 })); halo.position.copy(sun.position); halo.userData.update = (t) => { halo.rotation.set(1.2 + Math.sin(t * 0.4) * 0.3, t * 0.6, 0); }; add(halo); }
    // the sky train: a rail on tall legs all round the city, three cars that never stop
    const rail = [], RR = 74, RY = 15;
    { const g = new THREE.TorusGeometry(RR, 0.4, 5, 120); g.rotateX(Math.PI / 2); rail.push([put(g.toNonIndexed(), 0, RY, 0), 0xdfe6ee]); }
    // (29/12) the phase keeps every pillar more than 2 degrees to one side of each hunting ground: one stood just behind the guard robots
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + 0.135, x = Math.cos(a) * RR, z = Math.sin(a) * RR, y = gy(x, z); rail.push([put(new THREE.CylinderGeometry(0.45, 0.6, RY - y, 6).toNonIndexed(), x, (RY + y) / 2, z), 0x8f9cab]); }
    add(mergedC(rail, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })));
    const train = new THREE.Group(), carM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }), win = new THREE.MeshBasicMaterial({ color: 0x6ad8ff });
    for (let i = 0; i < 3; i++) { const a = i * 0.105, car = new THREE.Group(), b = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 4.6, 4, 10), carM); b.rotation.x = Math.PI / 2; car.add(b); const wn = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.6, 4.4), win); wn.position.y = 0.35; car.add(wn); car.position.set(Math.cos(a) * RR, RY + 1.6, Math.sin(a) * RR); car.rotation.y = -a; train.add(car); }
    train.userData.update = (t) => { train.rotation.y = -t * 0.12; }; add(train);
    const cars = new THREE.Group();      // little flying cars on a higher ring, the other way round
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 2.4), new THREE.MeshBasicMaterial({ color: [0xff8ad8, 0xffd24a, 0x8affc8][i % 3] })); c.position.set(Math.cos(a) * (38 + (i % 2) * 14), 24 + (i % 3) * 5, Math.sin(a) * (38 + (i % 2) * 14)); c.rotation.y = -a; cars.add(c); }
    cars.userData.update = (t) => { cars.rotation.y = t * 0.2; }; add(cars);
    cityPark(R, add, shadowed, free, (x, z) => L.walkable(x, z, 0.6) && L.pathDistance(x, z) > 2.2 && !clear.some((c) => Math.hypot(x - c.x, z - c.z) < c.r), (x, z) => zones.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 1));      // (05/12, stage 5) lawns, round trees, modern street lamps
  }
  if (L.NAME === 'dream') {
    add(banks(R, 0xf4ecff, 0xd8c8ff, 6, 75));      // (16/12, Gói 3 C3) 6 clouds overhead, out at the rim (22 hid half the kingdom from a raised camera)
    const parts = [], dr = mulberry32(12), y0 = gy(0, 0);      // the Star Fountain, pillows in the garden, the Moon Bridge
    parts.push([put(new THREE.CylinderGeometry(2.6, 2.9, 0.7, 20).toNonIndexed(), 0, y0 + 0.35, 0), 0xf6eeff]); parts.push([put(new THREE.CylinderGeometry(0.5, 0.7, 2.6, 10).toNonIndexed(), 0, y0 + 1.6, 0), 0xe6dcff]); parts.push([put(new THREE.CylinderGeometry(1.5, 0.6, 0.4, 16).toNonIndexed(), 0, y0 + 2.9, 0), 0xf6eeff]);
    const garden = R.LANDMARKS.find((l) => l.id === 'garden'), pcol = [0xffc8e0, 0xc8e0ff, 0xfff0b8, 0xd8c8ff, 0xc8ffe6];
    for (let i = 0; i < 16; i++) { const a = dr() * 6.283, d = 4.6 + dr() * 8, x = garden.x + Math.cos(a) * d - 6, z = garden.z + Math.sin(a) * d - 6; if (!free(x, z)) continue; const g = new THREE.SphereGeometry(1, 10, 7); g.scale(1.5 + dr(), 0.55, 1.1 + dr() * 0.6); parts.push([put(g.toNonIndexed(), x, gy(x, z) + 0.45, z, 0, dr() * 3, 0), pcol[i % 5]]); }
    add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))));
    add(pool(0, 0, 2.3, 0xbfe8ff, { y: 0.72, pulse: 1 }));
    const gold = new THREE.MeshBasicMaterial({ color: 0xffe89a, fog: false }), star = new THREE.Mesh(new THREE.OctahedronGeometry(0.8), gold); star.position.set(0, y0 + 4.2, 0); star.scale.y = 1.5; star.userData.update = (t) => { star.rotation.y = t * 1.5; star.position.y = y0 + 4.2 + Math.sin(t * 2) * 0.2; }; add(star);
    const sky = [], sr = mulberry32(5);      // stars that hang low over the kingdom, and a great crescent moon behind the castle
    for (let i = 0; i < 70; i++) { const a = sr() * 6.283, d = 14 + sr() * 110, g = new THREE.OctahedronGeometry(0.5 + sr() * 0.9); g.scale(1, 1.6, 1); sky.push(put(g, Math.cos(a) * d, 14 + sr() * 30, Math.sin(a) * d, 0, sr() * 3, 0)); }
    const stars = merged(sky.map(flat), gold); stars.userData.far = true; stars.userData.update = (t) => { stars.position.y = Math.sin(t * 0.5) * 0.8; }; add(stars);
    const sh = new THREE.Shape(); sh.absarc(0, 0, 22, -Math.PI * 0.42, Math.PI * 0.42, false); sh.absarc(-9, 0, 20, Math.PI * 0.32, -Math.PI * 0.32, true);
    const moon = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xfff2b8, fog: false })); moon.position.set(46, 58, -150); moon.rotation.z = 0.5; moon.userData.far = true; add(moon);
    const bow = new THREE.Group(); [0xff9ac0, 0xffd08a, 0xfff0a0, 0xa0e8b0, 0x9ad0ff, 0xc0a8ff].forEach((c, i) => { bow.add(new THREE.Mesh(new THREE.TorusGeometry(52 - i * 1.2, 0.6, 5, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false, fog: false }))); }); bow.position.set(-30, -4, -120); bow.userData.far = true; add(bow);
    add(drift({ n: 360, color: 0xfff0b0, size: 32, fall: -0.3, sway: 1.2, high: 12, opacity: 0.85 }));
    for (const [x, z, ry, kind] of R.cottages || []) add(shadowed(cottage(x, gy(x, z), z, ry, kind)));
    for (const [x, z, ry, kind] of R.kiosks || []) add(shadowed(dreamStall(x, gy(x, z), z, ry, kind)));
    dreamArt(R, add, shadowed, free);      // (05/12, stage 5) the candy arch, giant lollipops, cloud bushes, star flowers
  }
}

/** (29/11) Rows of windows for the city's towers: lit warm or cool, some dark, with frames; also used as the glow map. */
/** (05/12, stage 5) The Ancient Ruins in stone, from RUINS_ART (core/regions/lands.js: the same data gives the solids). One baked mesh
 *  for the stone (walls, arena columns, gate, stepped temple, brazier stands), two paved floors that follow the ground, five flames. */
function ruinsCity(A, add, shadowed) {
  const parts = [], H = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
  const STONE = [0xb9ad94, 0xa99d84, 0xc7bca4, 0x9c917c], MOSS = 0x86955c, DARK = 0x4a4136;
  const box = (w, h, d, x, y, z, ry, c) => parts.push([put(new THREE.BoxGeometry(w, h, d).toNonIndexed(), x, y, z, 0, ry, 0), c]);
  const cyl = (r0, r1, h, x, y, z, c, seg = 10, rx = 0, ry = 0, rz = 0) => parts.push([put(new THREE.CylinderGeometry(r0, r1, h, seg).toNonIndexed(), x, y, z, rx, ry, rz), c]);
  // crumbled walls: a block a metre, moss on some tops, a fallen stone at the foot of some
  for (const w of A.walls) { const y = gy(w.x, w.z) - 0.25, k = H(w.x, w.z), c = STONE[Math.floor(k * 4)];
    box(1.04, w.h + 0.25, 0.9, w.x, y + (w.h + 0.25) / 2, w.z, w.yaw + Math.PI / 2, c);
    if (k > 0.72) box(0.9, 0.1, 0.8, w.x, y + w.h + 0.3, w.z, w.yaw + Math.PI / 2, MOSS);
    if (k < 0.3) { const o = k < 0.15 ? 1.1 : -1.1, ox = Math.cos(w.yaw) * o, oz = -Math.sin(w.yaw) * o; box(0.55, 0.42, 0.6, w.x + ox, gy(w.x + ox, w.z + oz) + 0.12, w.z + oz, k * 9, STONE[(Math.floor(k * 40)) % 4]); } }
  // the arena: standing columns (a capital on the whole ones), broken stumps, two fallen in pieces
  for (const c of A.cols) { const y = gy(c.x, c.z) - 0.1; box(1.6, 0.45, 1.6, c.x, y + 0.22, c.z, c.yaw, STONE[1]);
    if (c.fallen) { const tx = Math.cos(c.yaw), tz = -Math.sin(c.yaw); cyl(0.62, 0.62, 3.6, c.x + tx * 2.2, y + 0.62, c.z + tz * 2.2, STONE[0], 10, 0, c.yaw, Math.PI / 2); cyl(0.66, 0.66, 1.1, c.x - tx * 0.9, y + 0.55, c.z - tz * 0.9, STONE[2], 10, 0.3, c.yaw, Math.PI / 2); cyl(0.6, 0.66, 0.9, c.x, y + 0.9, c.z, STONE[3]); continue; }
    cyl(0.6, 0.68, c.h, c.x, y + 0.45 + c.h / 2, c.z, STONE[c.h > 5 ? 0 : 2]);
    if (c.h > 5) { box(1.45, 0.4, 1.45, c.x, y + 0.65 + c.h, c.z, c.yaw, STONE[1]); box(1.5, 0.12, 1.5, c.x, y + 0.9 + c.h, c.z, c.yaw, MOSS); }
    else cyl(0.36, 0.55, 0.5, c.x + 0.12, y + 0.7 + c.h, c.z, STONE[3], 7); }
  // the stone gate at the arrival: two pillars on stepped feet, a lintel broken at one end, a dark carved band
  { const G = A.gate, y = gy(G.x, G.z) - 0.1;
    for (const s of [-1, 1]) { box(2.2, 0.6, 2.2, G.x + s * G.w, y + 0.3, G.z, 0, STONE[1]); box(1.9, 0.4, 1.9, G.x + s * G.w, y + 6.85, G.z, 0, STONE[3]);
      // (29/12) each pillar was one smooth slab: now courses of blocks with dark joints, moss on some, a fallen block at the foot
      box(1.36, 6.2, 1.36, G.x + s * G.w, y + 3.6, G.z, 0, DARK);
      for (let i = 0; i < 7; i++) { const k = H(i + 3, s * 5), by = y + 0.6 + 6.2 / 7 * (i + 0.5), wide = i % 2 ? 1.56 : 1.7;
        box(wide, 6.2 / 7 - 0.07, wide, G.x + s * G.w + (k - 0.5) * 0.07, by, G.z, (k - 0.5) * 0.07, STONE[(i + (s > 0 ? 0 : 2)) % 4]);
        if (k > 0.55) box(wide * (k - 0.2), 0.09, 0.14, G.x + s * G.w + (k - 0.75) * 0.5, by + 6.2 / 14 - 0.05, G.z + wide / 2 - 0.02, 0, MOSS); }
      box(0.7, 0.62, 0.62, G.x + s * (G.w + 1.45), y + 0.34, G.z + 0.8, s * 0.6, STONE[s > 0 ? 2 : 0]); }
    box(8.4, 1.1, 1.8, G.x - 0.7, y + 7.6, G.z, 0, STONE[0]); box(5.2, 0.45, 1.86, G.x - 0.7, y + 7.6, G.z, 0, DARK); box(1.2, 0.8, 1.6, G.x + G.w + 0.6, y + 7.4, G.z, 0.3, STONE[2]);
    for (const [vx, vh] of [[-3.6, 2.2], [-2.1, 1.4], [0.4, 2.8], [1.8, 1.6]]) box(0.12, vh, 0.12, G.x + vx, y + 7.05 - vh / 2, G.z + 0.95, 0, MOSS);      // hanging vines
    box(8.6, 0.16, 1.9, G.x - 0.7, y + 8.2, G.z, 0, MOSS); }
  // the stepped temple behind the arena: six tiers, a stair in front, a shrine with a dark door on top, moss on every other tier
  { const T = A.temple, y0 = gy(T.x, T.z) - 0.6, th = T.h / T.tiers, top = T.half * 2 / T.tiers;
    for (let i = 0; i < T.tiers; i++) { const sz = T.half * 2 * (1 - i / T.tiers); box(sz, th, sz, T.x, y0 + th * (i + 0.5), T.z, 0, STONE[i % 4]); if (i % 2) box(sz + 0.12, 0.22, sz + 0.12, T.x, y0 + th * (i + 1) - 0.1, T.z, 0, MOSS); }
    const n = 20, zf = T.z + T.half, run = (T.half - top / 2) / n;
    for (let k = 0; k < n; k++) { const h = (k + 1) * T.h / n; box(4.6, h, run + 0.02, T.x, y0 + h / 2, zf - (k + 0.5) * run, 0, STONE[k % 2 ? 2 : 0]); }
    const ys = y0 + T.h; box(5.6, 3.8, 5.6, T.x, ys + 1.9, T.z, 0, STONE[2]); box(6.8, 0.6, 6.8, T.x, ys + 4.1, T.z, 0, STONE[3]); box(4.2, 0.9, 4.2, T.x, ys + 4.85, T.z, 0, STONE[0]); box(1.8, 2.6, 0.2, T.x, ys + 1.3, T.z + 2.82, 0, DARK); }
  add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }))));
  // paved floors that follow the ground: the pillar court (square tiles) and the arena (rings of stone)
  const floor = (geo, tone) => { geo = geo.toNonIndexed(); geo.deleteAttribute('uv'); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) { const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3; c.setHex(tone(cx, cz)); for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
    for (let i = 0; i < pos.count; i++) pos.setY(i, gy(pos.getX(i), pos.getZ(i)) + 0.08);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 })); m.receiveShadow = true; add(m); };
  const TILE = [0xc4b99f, 0xb9ad93, 0xcbc0a7, 0xb2a68c];
  { const C = A.court, g = new THREE.PlaneGeometry(C.half * 2, C.half * 2, 40, 40); g.rotateX(-Math.PI / 2); g.translate(C.x, 0, C.z);
    floor(g, (x, z) => { const u = x - C.x, v = z - C.z; if (Math.max(Math.abs(u), Math.abs(v)) > C.half - 0.8) return 0x8f8573; const tx = Math.floor((u + C.half) / 1.1), tz = Math.floor((v + C.half) / 1.1), k = H(tx, tz); return k < 0.05 ? MOSS : TILE[Math.floor(k * 4)]; }); }
  { const Ar = A.arena, g = new THREE.RingGeometry(0.02, Ar.r - 1, 72, 18); g.rotateX(-Math.PI / 2); g.translate(Ar.x, 0, Ar.z);
    floor(g, (x, z) => { const r = Math.hypot(x - Ar.x, z - Ar.z), a = Math.atan2(z - Ar.z, x - Ar.x), ring = Math.floor(r / 1.5), seg = Math.floor((a + Math.PI) / 6.2832 * (8 + ring * 5)), k = H(ring, seg);
      if (r < 2.2) return 0x8f8573; if (r > Ar.r - 1.6) return 0x9c917c; return k < 0.05 ? MOSS : TILE[(ring + seg) % 4]; }); }
  fireBowls(A.braziers, add, shadowed, STONE[1]);
}
/** (05/12, stage 5) The Sky Kingdom in code: the white bell tower with a golden bell, the lookout with a telescope, a domed pavilion
 *  ('@' decor of core/regions/lands.js, their solids stay there), islets floating round the island, a sheet of cloud far below the
 *  cliff and little cloud tufts on the ground instead of grass. */
function skyTown(R, add, shadowed, free) {
  const parts = [], at = (id) => (R.decor || []).find((d) => d.f === id), WHITE = 0xf4f6fc, PEARL = 0xe4e9f6, GOLD = 0xf0c24a, ROOF = 0x8c97e8;
  const cyl = (r0, r1, h, x, y, z, c, seg = 16) => parts.push([put(new THREE.CylinderGeometry(r0, r1, h, seg).toNonIndexed(), x, y + h / 2, z), c]);
  const geo = (g, x, y, z, c, rx = 0, ry = 0, rz = 0) => parts.push([put(g.index ? g.toNonIndexed() : g, x, y, z, rx, ry, rz), c]);
  const b = at('@belltower');
  if (b) { const { x, z } = b, y = gy(x, z) - 0.15;
    cyl(2.7, 2.9, 1.0, x, y, z, PEARL); cyl(2.1, 2.3, 7.2, x, y + 1, z, WHITE); cyl(2.2, 2.2, 0.35, x, y + 4.2, z, GOLD); cyl(2.45, 2.45, 0.35, x, y + 8.1, z, GOLD);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; cyl(0.22, 0.22, 2.7, x + Math.cos(a) * 1.7, y + 8.45, z + Math.sin(a) * 1.7, WHITE, 8); }
    geo(new THREE.SphereGeometry(0.85, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), x, y + 9.55, z, GOLD); cyl(0.95, 0.95, 0.16, x, y + 9.45, z, GOLD); cyl(0.1, 0.1, 0.5, x, y + 10.3, z, GOLD, 6);
    cyl(2.6, 2.6, 0.3, x, y + 11.15, z, PEARL); geo(new THREE.ConeGeometry(2.7, 3.4, 16), x, y + 13.15, z, ROOF); cyl(0.12, 0.2, 1.4, x, y + 14.8, z, GOLD, 6); geo(new THREE.SphereGeometry(0.3, 10, 8), x, y + 16.3, z, GOLD);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; geo(new THREE.BoxGeometry(0.5, 1.1, 0.12), x + Math.cos(a) * 2.13, y + 6.1, z + Math.sin(a) * 2.13, 0x9fc4ff, 0, -a + Math.PI / 2, 0); } }      // blue windows
  const l = at('@lookout');
  if (l) { const { x, z } = l, y = gy(x, z) - 0.15;
    cyl(1.9, 2.4, 0.8, x, y, z, PEARL); cyl(1.2, 1.5, 5.6, x, y + 0.8, z, WHITE); cyl(3.3, 3.0, 0.45, x, y + 6.4, z, PEARL);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; cyl(0.07, 0.07, 0.9, x + Math.cos(a) * 3.05, y + 6.85, z + Math.sin(a) * 3.05, GOLD, 6); }
    geo(new THREE.TorusGeometry(3.05, 0.08, 6, 40), x, y + 7.75, z, GOLD, Math.PI / 2);
    const tx = x + Math.cos(l.rot) * 1.2, tz = z - Math.sin(l.rot) * 1.2; cyl(0.05, 0.05, 1.3, tx, y + 6.85, tz, 0x6a5a40, 6);
    geo(new THREE.CylinderGeometry(0.16, 0.24, 1.8, 10), tx, y + 8.35, tz, GOLD, 0, l.rot, 1.1); }
  const g = at('@skygate');      // the sky gate: two white pillars, a golden half ring, a small star on top
  if (g) { const { x, z } = g, y = gy(x, z) - 0.1;
    for (const s of [-1, 1]) { cyl(1.0, 1.2, 0.6, x + s * 3.2, y, z, PEARL); cyl(0.55, 0.65, 5.2, x + s * 3.2, y + 0.6, z, WHITE, 12); geo(new THREE.SphereGeometry(0.75, 12, 8), x + s * 3.2, y + 6.1, z, GOLD); }
    geo(new THREE.TorusGeometry(3.2, 0.32, 8, 32, Math.PI), x, y + 6.1, z, GOLD); geo(new THREE.TorusGeometry(2.7, 0.16, 6, 28, Math.PI), x, y + 6.1, z, 0x9fc4ff);
    geo(new THREE.OctahedronGeometry(0.7, 0), x, y + 10.0, z, 0xffe27a); }
  const v = at('@pavilion');
  if (v) { const { x, z } = v, y = gy(x, z) - 0.1;
    cyl(2.9, 3.1, 0.4, x, y, z, PEARL); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; cyl(0.18, 0.2, 2.9, x + Math.cos(a) * 2.35, y + 0.4, z + Math.sin(a) * 2.35, WHITE, 8); }
    cyl(2.75, 2.75, 0.3, x, y + 3.3, z, GOLD); geo(new THREE.SphereGeometry(2.7, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), x, y + 3.6, z, 0xbcd9ff); geo(new THREE.SphereGeometry(0.28, 10, 8), x, y + 6.5, z, GOLD); }
  // islets floating round the island: a rock pointing down, a green top, sometimes a little tree
  const ir = mulberry32(77);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + ir() * 0.3, d = R.PLAY_RADIUS + 18 + ir() * 40, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 3 + ir() * 16, r = 2.5 + ir() * 3.5, h = r * (1.6 + ir());
    geo(new THREE.ConeGeometry(r, h, 7), x, y - h / 2, z, ir() < 0.5 ? 0xd6cfee : 0xc8c0e6, Math.PI, ir() * 6, 0); cyl(r * 1.02, r * 0.96, 0.7, x, y - 0.1, z, 0xc6ecd4, 10);
    if (ir() < 0.6) { cyl(0.18, 0.22, 1.4, x, y + 0.6, z, 0x8a6a4a, 6); geo(new THREE.IcosahedronGeometry(1.1 + r * 0.12, 0), x, y + 2.4, z, ir() < 0.5 ? 0xffc6e0 : 0x9ed9a8); } }
  add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }))));
  // the sheet of cloud far below, so the cliff does not open onto empty sky
  const sheet = new THREE.Mesh(new THREE.CircleGeometry(700, 48), new THREE.MeshStandardMaterial({ color: 0xf6f9ff, roughness: 1, emissive: 0xcfdcff, emissiveIntensity: 0.35 }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.y = -12; sheet.userData.far = true; add(sheet);
  // cloud tufts on the ground (the grass of the other lands)
  const tuft = [], tr = mulberry32(19);
  for (let k = 0, n = 0; k < 900 && n < 70; k++) { const a = tr() * 6.283, d = 8 + Math.sqrt(tr()) * (R.PLAY_RADIUS - 6), x = Math.cos(a) * d, z = Math.sin(a) * d; if (d > R.PLAY_RADIUS || !free(x, z)) continue; puff(tuft, x, gy(x, z) + 0.35, z, 0.55 + tr() * 0.6, tr); n++; }
  if (tuft.length) { const m = merged(tuft, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xdfe8ff, emissiveIntensity: 0.3 })); m.receiveShadow = true; add(m); }
}
/** (05/12) Fire bowls on stone stands with flames that flicker (no point lights): the ruins and the volcano. */
function fireBowls(pts, add, shadowed, stone = 0x6a625c) {
  if (!pts.length) return; const parts = [];
  for (const [x, z] of pts) { const y = gy(x, z) - 0.05; parts.push([put(new THREE.CylinderGeometry(0.32, 0.45, 1.05, 8).toNonIndexed(), x, y + 0.52, z), stone], [put(new THREE.CylinderGeometry(0.58, 0.3, 0.38, 10).toNonIndexed(), x, y + 1.2, z), 0x5a4632]); }
  add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }))));
  const fl = new THREE.Group(), hot = new THREE.MeshBasicMaterial({ color: 0xff7a1e, transparent: true, opacity: 0.9 }), core = new THREE.MeshBasicMaterial({ color: 0xffe27a });
  for (const [x, z] of pts) { const f = new THREE.Group(), y = gy(x, z) + 1.4; const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), hot), tip = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.7, 8), hot), i = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), core), t2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), core);
    ball.position.y = 0.22; ball.scale.y = 0.8; tip.position.y = 0.6; i.position.y = 0.2; t2.position.y = 0.46; f.add(ball, tip, i, t2); f.position.set(x, y, z); fl.add(f); }
  fl.userData.update = (t) => fl.children.forEach((f, i) => { f.scale.set(1, 0.85 + 0.25 * Math.abs(Math.sin(t * 7 + i * 1.7)), 1); f.rotation.y = t * 2 + i; }); add(fl);
}
/** (05/12, stage 5) The volcano's own ground: each lava pool ringed by broken black rocks with plates of crust floating on it and a
 *  glow on the ground round it; glowing cracks between the roads; clusters of basalt columns (solids in core/regions/lands.js BASALT);
 *  fire bowls instead of the village lamps. */
function volcanoArt(R, add, shadowed, free) {
  const parts = [], vr = mulberry32(909), BLACK = [0x241c1a, 0x2e2422, 0x3a2e2a];
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xff5a14, transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false });
  for (const [x, z, r] of R.lava || []) {
    const n = Math.round(r * 2.6); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + vr() * 0.2, d = r - 0.25 + vr() * 0.5, s = 0.45 + vr() * 0.55, g = new THREE.DodecahedronGeometry(s, 0); g.scale(1.2, 0.55 + vr() * 0.4, 1); parts.push([put(g, x + Math.cos(a) * d, gy(x + Math.cos(a) * d, z + Math.sin(a) * d) + 0.1, z + Math.sin(a) * d, 0, vr() * 6, 0), BLACK[k % 3]]); }
    for (let k = 0; k < 3 + Math.round(r / 2); k++) { const a = vr() * 6.283, d = vr() * r * 0.55, w = 0.6 + vr() * 0.9; parts.push([put(new THREE.CylinderGeometry(w, w * 1.1, 0.12, 5 + (k % 3)).toNonIndexed(), x + Math.cos(a) * d, gy(x, z) + 0.27, z + Math.sin(a) * d, 0, vr() * 6, 0), 0x3b2a24]); }
    const ring = new THREE.RingGeometry(r - 0.2, r + 2.2, 40, 2); ring.rotateX(-Math.PI / 2); const pos = ring.attributes.position;
    for (let i = 0; i < pos.count; i++) { const px = x + pos.getX(i), pz = z + pos.getZ(i); pos.setXYZ(i, px, gy(px, pz) + 0.07, pz); }
    const rc = new Float32Array(pos.count * 3), c = new THREE.Color(); for (let i = 0; i < pos.count; i++) { const d = Math.hypot(pos.getX(i) - x, pos.getZ(i) - z), k = 1 - Math.min(1, Math.max(0, (d - r) / 2.2)); c.setRGB(k, k * 0.45, k * 0.12); rc.set([c.r, c.g, c.b], i * 3); }
    ring.setAttribute('color', new THREE.BufferAttribute(rc, 3)); const gm = new THREE.Mesh(ring, glowMat.clone()); gm.material.vertexColors = true; gm.material.color.set(0xffffff); gm.material.blending = THREE.AdditiveBlending; add(gm);
  }
  // basalt columns: tall six-sided stones packed together, a lighter worn top on each
  for (const [x, z, r] of R.basalt || []) { const y = gy(x, z) - 0.3, n = 7 + Math.round(r * 1.5);
    for (let k = 0; k < n; k++) { const a = vr() * 6.283, d = Math.sqrt(vr()) * r * 0.78, w = 0.42 + vr() * 0.3, h = 1.2 + (1 - d / r) * 2.8 + vr() * 1.2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      parts.push([put(new THREE.CylinderGeometry(w, w, h, 6).toNonIndexed(), px, y + h / 2, pz, 0, vr(), 0), k % 2 ? 0x34302e : 0x2b2826], [put(new THREE.CylinderGeometry(w * 0.96, w * 0.96, 0.08, 6).toNonIndexed(), px, y + h + 0.03, pz, 0, 0, 0), 0x55504c]); } }
  add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }))));
  // glowing cracks in the ground: short zigzags between the roads
  const cracks = [];
  for (let t = 0, n = 0; t < 4000 && n < 46; t++) { let x = (vr() - 0.5) * 2 * (R.PLAY_RADIUS - 6), z = (vr() - 0.5) * 2 * (R.PLAY_RADIUS - 6); if (Math.hypot(x, z) > R.PLAY_RADIUS - 4 || !free(x, z)) continue; n++;
    let a = vr() * 6.283; for (let k = 0, m = 3 + Math.floor(vr() * 4); k < m; k++) { const len = 0.7 + vr() * 1.2, nx = x + Math.cos(a) * len, nz = z + Math.sin(a) * len;
      cracks.push(put(new THREE.BoxGeometry(0.11 + vr() * 0.06, 0.04, len + 0.1).toNonIndexed(), (x + nx) / 2, gy((x + nx) / 2, (z + nz) / 2) + 0.05, (z + nz) / 2, 0, Math.atan2(nx - x, nz - z), 0)); x = nx; z = nz; a += (vr() - 0.5) * 1.6; } }
  if (cracks.length) add(merged(cracks, new THREE.MeshBasicMaterial({ color: 0xff7a24, toneMapped: false })));
  fireBowls((R.decor || []).filter((d) => d.f === '@brazier').map((d) => [d.x, d.z]), add, shadowed, 0x3a302c);
}
/** (05/12, stage 5) The Crystal Cave's own look: a roof of dark rock over the whole cave with stalactites hanging from it (some
 *  tipped with glowing crystal), an arch of crystal on the road north (decor '@crystalgate'), miners' lamps with a glowing gem
 *  ('@gemlamp'), and clumps of glowing mushrooms on the floor. No point lights (see world/lands.js fireBowls). */
function crystalArt(R, add, shadowed, free) {
  const cr = mulberry32(1203), GLOW = [0x6ad8ff, 0xd08cff, 0xff8ad8, 0x8affc8];
  // the roof: a flattened dome seen from inside, rock colours in patches, darker towards the top
  const dome = new THREE.SphereGeometry(300, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(); dome.scale(1, 0.5, 1);
  const dp = dome.attributes.position, dc = new Float32Array(dp.count * 3), c = new THREE.Color();
  for (let i = 0; i < dp.count; i += 3) { const y = (dp.getY(i) + dp.getY(i + 1) + dp.getY(i + 2)) / 3, k = cr(); c.set(k < 0.12 ? 0x3a3266 : k < 0.5 ? 0x231f40 : 0x2a2550).lerp(new THREE.Color(0x15122a), Math.min(1, y / 150) * 0.7); for (let j = 0; j < 3; j++) dc.set([c.r, c.g, c.b], (i + j) * 3); }
  dome.setAttribute('color', new THREE.BufferAttribute(dc, 3));
  const roof = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: true })); roof.userData.keep = true; add(roof);
  // stalactites: long rock cones hanging from the roof, thicker towards the walls; a glowing crystal on the tip of some
  const hang = [], tips = new Map(); const roofY = (d) => 150 * Math.sqrt(Math.max(0, 1 - (d / 300) ** 2));
  for (let k = 0; k < 150; k++) { const a = cr() * 6.283, d = 70 + Math.sqrt(cr()) * 200, x = Math.cos(a) * d, z = Math.sin(a) * d, top = roofY(d) + 2, len = 10 + cr() * 26 + (d / 270) * 20, w = 2 + cr() * 3 + len * 0.12;
    const g = new THREE.ConeGeometry(w, len, 6, 2); g.rotateX(Math.PI); hang.push([put(g.toNonIndexed(), x, top - len / 2, z, 0, cr() * 6, 0), k % 3 ? 0x2b2650 : 0x37315e]);
    if (k % 4 === 0) { const col = GLOW[k % 4 === 0 ? (k / 4) % 4 : 0]; if (!tips.has(col)) tips.set(col, []); const t = new THREE.OctahedronGeometry(w * 0.45); t.scale(1, 2.2, 1); tips.get(col).push(put(t, x, top - len - w * 0.5, z)); } }
  const st = mergedC(hang, new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })); st.userData.keep = true; add(st);
  for (const [col, parts] of tips) { const m = merged(parts, new THREE.MeshBasicMaterial({ color: col, fog: true, toneMapped: false })); m.userData.keep = true; add(m); }
  const stone = [], glow = new Map(), lit = (col, g) => { if (!glow.has(col)) glow.set(col, []); glow.get(col).push(g); };
  // the crystal arch: two rock pillars grown over with crystals and a bow of rock with crystals standing on it
  for (const d of (R.decor || []).filter((d) => d.f === '@crystalgate')) { const y = gy(d.x, d.z) - 0.1;
    for (const sx of [-1, 1]) { const px = d.x + sx * 3.7; stone.push([put(new THREE.CylinderGeometry(0.75, 1.05, 5.2, 7).toNonIndexed(), px, y + 2.6, d.z, 0, cr(), 0), 0x5a5288], [put(new THREE.DodecahedronGeometry(1.2, 0), px, y + 0.4, d.z), 0x463f6e]);
      for (let k = 0; k < 4; k++) { const p = []; gem(p, px + sx * (0.5 + cr() * 0.4), y, d.z + (cr() - 0.5) * 1.4, 1.6 + cr() * 1.8, 0.35, cr); for (const g of p) lit(GLOW[(k + (sx > 0 ? 1 : 0)) % 4], g); } }
    const bow = new THREE.TorusGeometry(3.7, 0.62, 6, 18, Math.PI); stone.push([put(bow.toNonIndexed(), d.x, y + 5.2, d.z), 0x5a5288]);
    for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8, p = []; gem(p, 0, 0, 0, 1 + (k % 2) * 0.9 + (k === 4 ? 1.2 : 0), 0.3, cr); for (const g of p) { g.applyMatrix4(new THREE.Matrix4().makeRotationZ(a - Math.PI / 2)); g.translate(d.x + Math.cos(a) * 4.1, y + 5.2 + Math.sin(a) * 4.1, d.z); lit(GLOW[k % 4], g); } } }
  // miners' lamps: a timber post and arm, a small cage hanging from it with a glowing crystal inside
  for (const d of (R.decor || []).filter((d) => d.f === '@gemlamp')) { const y = gy(d.x, d.z) - 0.05, ax = d.x + 0.55;
    stone.push([put(new THREE.BoxGeometry(0.2, 2.8, 0.2).toNonIndexed(), d.x, y + 1.4, d.z), 0x5a4030], [put(new THREE.BoxGeometry(0.75, 0.14, 0.14).toNonIndexed(), d.x + 0.3, y + 2.7, d.z), 0x5a4030], [put(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 6).toNonIndexed(), ax, y + 1.95, d.z), 0x2a2a30], [put(new THREE.CylinderGeometry(0.06, 0.22, 0.14, 6).toNonIndexed(), ax, y + 2.5, d.z), 0x2a2a30]);
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.785; stone.push([put(new THREE.BoxGeometry(0.03, 0.5, 0.03).toNonIndexed(), ax + Math.cos(a) * 0.2, y + 2.22, d.z + Math.sin(a) * 0.2), 0x2a2a30]); }
    const g = new THREE.OctahedronGeometry(0.16); g.scale(1, 1.7, 1); lit(0x8ae8ff, put(g, ax, y + 2.22, d.z)); }
  if (stone.length) add(shadowed(mergedC(stone, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }))));
  // patches of grey gravel and flat slabs on the floor so the ground is not one colour
  const peb = [], PEB = [0x5a5674, 0x6a6684, 0x4a4664];
  for (let t = 0, n = 0; t < 6000 && n < 90; t++) { const a = cr() * 6.283, d = 6 + Math.sqrt(cr()) * (R.PLAY_RADIUS - 4), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z)) continue; n++;
    for (let k = 0, m = 5 + Math.floor(cr() * 8); k < m; k++) { const px = x + (cr() - 0.5) * 3.4, pz = z + (cr() - 0.5) * 3.4, s = 0.12 + cr() * 0.28 + (k === 0 ? 0.4 : 0), g = new THREE.DodecahedronGeometry(s, 0); g.scale(1.3, k === 0 ? 0.25 : 0.5, 1.1); peb.push([put(g, px, gy(px, pz) + s * 0.08, pz, 0, cr() * 6, 0), PEB[(n + k) % 3]]); } }
  if (peb.length) add(mergedC(peb, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })));
  // glowing mushrooms: small clumps on the cave floor, off the roads and grounds
  const stems = [];
  for (let t = 0, n = 0; t < 6000 && n < 70; t++) { const a = cr() * 6.283, d = 10 + Math.sqrt(cr()) * (R.PLAY_RADIUS - 8), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z)) continue; n++; const col = n % 3 ? 0x7ae6ff : 0xc69aff;
    for (let k = 0, m = 2 + Math.floor(cr() * 3); k < m; k++) { const px = x + (cr() - 0.5) * 0.9, pz = z + (cr() - 0.5) * 0.9, h = 0.18 + cr() * 0.3, r = 0.1 + cr() * 0.12, y = gy(px, pz);
      stems.push(put(new THREE.CylinderGeometry(0.03, 0.045, h, 5).toNonIndexed(), px, y + h / 2, pz)); const cap = new THREE.SphereGeometry(r, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2); lit(col, put(cap.toNonIndexed(), px, y + h - 0.02, pz)); } }
  if (stems.length) add(merged(stems, new THREE.MeshStandardMaterial({ color: 0xd8d0f0, emissive: 0x6a6090, emissiveIntensity: 0.5, roughness: 0.8 })));
  for (const [col, parts] of glow) add(merged(parts.map(flat), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.25, flatShading: true })));
}
/** (05/12, stage 5) The Future City's ground was an empty lavender plain: small lawns with a white kerb, round trees and bushes in
 *  the free blocks (as in docs/ref/city_style.webp), and modern street lamps ('@citylamp' decor, their solids in core/regions/lands.js)
 *  instead of the old harbour lamps. A flat lawn may lie in a hunting ground (`open`), its trees only outside one (`inZone`). */
function cityPark(R, add, shadowed, free, open, inZone) {
  const pr = mulberry32(1105), parts = [], glow = [], TOP = [0x5fbf5a, 0x8ad06a, 0x6ac87a, 0xf29ac0];
  const nearShop = (x, z) => (R.towers || []).some(([tx, tz, w, d]) => Math.abs(x - tx) < (w + 1.7) / 2 + 3.4 && Math.abs(z - tz) < (d + 1.7) / 2 + 3.4);      // the shops' and towers' footprints and a lawn's half
  const tree = (x, z, s) => { const y = gy(x, z); parts.push([put(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 1.7 * s, 6).toNonIndexed(), x, y + 0.85 * s, z), 0xf0ecf6]);
    const c = new THREE.IcosahedronGeometry(1.05 * s, 1); c.scale(1, 0.92, 1); parts.push([put(c, x, y + 2.25 * s, z, 0, pr() * 6, 0), TOP[Math.floor(pr() * 4)]]); };
  let n = 0;
  for (let gx = -74; gx <= 74; gx += 5.6) for (let gz = -74; gz <= 74; gz += 5.6) {
    const x = gx + (pr() - 0.5) * 0.5, z = gz + (pr() - 0.5) * 0.5; if (n >= 160 || Math.hypot(x, z) > R.PLAY_RADIUS - 8 || nearShop(x, z) || busyNear(x, z, 5)) continue;
    let ok = true; for (const [ox, oz] of [[0, 0], [-2.7, -2.7], [2.7, -2.7], [-2.7, 2.7], [2.7, 2.7], [0, 2.9], [0, -2.9], [2.9, 0], [-2.9, 0]]) if (!open(x + ox, z + oz)) { ok = false; break; }
    if (!ok) continue; n++; const y = gy(x, z), ry = 0;
    parts.push([put(new THREE.BoxGeometry(5.0, 0.22, 5.0).toNonIndexed(), x, y + 0.06, z, 0, ry, 0), 0xeeeaf8], [put(new THREE.BoxGeometry(4.5, 0.3, 4.5).toNonIndexed(), x, y + 0.12, z, 0, ry, 0), 0x86c86e]);
    if (!inZone(x, z)) { tree(x + (pr() - 0.5) * 1.4, z + (pr() - 0.5) * 1.4, 1 + pr() * 0.35); if (pr() < 0.5) tree(x + (pr() < 0.5 ? -1.4 : 1.4), z + (pr() < 0.5 ? -1.4 : 1.4), 0.7 + pr() * 0.2); }
    for (let k = 0; k < 4; k++) { const bx = x + (pr() - 0.5) * 3.4, bz = z + (pr() - 0.5) * 3.4, b = new THREE.IcosahedronGeometry(0.42 + pr() * 0.2, 0); b.scale(1.2, 0.8, 1.2); parts.push([put(b, bx, y + 0.45, bz), k % 2 ? 0x4fa84a : 0x62b85a]); } }
  // street lamps: a slim white post, an arm over the road, a glowing strip under the head, a ring of light half way up
  for (const d of (R.decor || []).filter((d) => d.f === '@citylamp')) { const y = gy(d.x, d.z);
    let best = 0, bd = 1e9; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ax, az], i) => { const v = L.pathDistance(d.x + ax * 1.5, d.z + az * 1.5); if (v < bd) { bd = v; best = i; } });
    const [ax, az] = [[1, 0], [-1, 0], [0, 1], [0, -1]][best], ry = Math.atan2(ax, az);
    parts.push([put(new THREE.CylinderGeometry(0.08, 0.13, 4.2, 8).toNonIndexed(), d.x, y + 2.1, d.z), 0xf4f2fa], [put(new THREE.CylinderGeometry(0.24, 0.3, 0.3, 10).toNonIndexed(), d.x, y + 0.15, d.z), 0x9a94c0]);
    parts.push([put(new THREE.BoxGeometry(0.12, 0.12, 1.3).toNonIndexed(), d.x + ax * 0.6, y + 4.15, d.z + az * 0.6, 0, ry, 0), 0xf4f2fa], [put(new THREE.BoxGeometry(0.42, 0.14, 0.9).toNonIndexed(), d.x + ax * 1.15, y + 4.1, d.z + az * 1.15, 0, ry, 0), 0xf4f2fa]);
    glow.push([put(new THREE.BoxGeometry(0.3, 0.05, 0.8).toNonIndexed(), d.x + ax * 1.15, y + 4.02, d.z + az * 1.15, 0, ry, 0), 0x9ff0ff]);
    const ring = new THREE.TorusGeometry(0.16, 0.04, 5, 14); ring.rotateX(Math.PI / 2); glow.push([put(ring.toNonIndexed(), d.x, y + 2.6, d.z), 0x6ad8ff]); }
  if (parts.length) add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }))));
  if (glow.length) add(mergedC(glow, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
}
/** (05/12) The places in this land where someone stands or something is picked up (people, board, boss, chests, word bubbles, mini
 *  game hosts): new things drawn on the ground keep `r` metres away from them. */
function busyNear(x, z, r) {
  const d = LAND[L.NAME]; if (!d) return false;
  const pts = [d.keeper, d.merchant, d.shopAt, d.arrive, d.board && [d.board.x, d.board.z], d.boss && [d.boss.x, d.boss.z], ...(d.chests || []), ...(d.spots || []), ...LAND_GAMES.filter((g) => g.region === L.NAME).map((g) => [g.x, g.z])];
  return pts.some((p) => p && Math.hypot(p[0] - x, p[1] - z) < r);
}
/** (05/12, stage 5) The Dream Kingdom's ground was bare lilac: a candy arch on the road in ('@dreamgate': two striped posts, a rainbow
 *  bow, a star on top), giant lollipops, puffy cloud bushes and small star flowers in the free ground. */
function dreamArt(R, add, shadowed, free) {
  const dr = mulberry32(1206), parts = [], glow = [], PASTEL = [0xff9ac0, 0xffd08a, 0xfff0a0, 0xa0e8b0, 0x9ad0ff, 0xc0a8ff];
  const cane = (x, z, h, r, c) => { const y = gy(x, z); for (let i = 0, n = Math.round(h / 0.45); i < n; i++) parts.push([put(new THREE.CylinderGeometry(r, r, h / n + 0.01, 12).toNonIndexed(), x, y + (i + 0.5) * h / n, z), i % 2 ? c : 0xfffaff]); return y; };
  for (const d of (R.decor || []).filter((d) => d.f === '@dreamgate')) { const H = 5.2, W = 3.9;
    let y = 0; for (const sx of [-1, 1]) { y = cane(d.x + sx * W, d.z, H, 0.42, sx < 0 ? 0xff7ab0 : 0x8ab8ff); parts.push([put(new THREE.SphereGeometry(0.62, 14, 10).toNonIndexed(), d.x + sx * W, y + H + 0.3, d.z), 0xfff0a0]); }
    PASTEL.forEach((c, i) => { const g = new THREE.TorusGeometry(W + 0.75 - i * 0.3, 0.17, 6, 30, Math.PI); parts.push([put(g.toNonIndexed(), d.x, y + H, d.z), c]); });
    const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.45 : 1.05; k ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new THREE.ExtrudeGeometry(st, { depth: 0.3, bevelEnabled: false }); sg.translate(0, 0, -0.15); glow.push([put(sg, d.x, y + H + W + 1.3, d.z), 0xffe27a]); }
  const lolly = (x, z, h, c1, c2) => { const y = gy(x, z); parts.push([put(new THREE.CylinderGeometry(0.09, 0.09, h, 6).toNonIndexed(), x, y + h / 2, z), 0xfffaff]);
    const ry = dr() * 6.283; for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.22 + i * 0.24, 0.13, 6, 18); parts.push([put(g.toNonIndexed(), x, y + h + 0.95, z, 0, ry, 0), i % 2 ? c1 : c2]); }
    parts.push([put(new THREE.CylinderGeometry(0.2, 0.2, 0.24, 10).toNonIndexed(), x, y + h + 0.95, z, Math.PI / 2, ry, 0), c2]); };
  const bush = (x, z, s, c) => { const y = gy(x, z); for (let k = 0; k < 4; k++) { const g = new THREE.IcosahedronGeometry((0.55 + dr() * 0.35) * s, 1); parts.push([put(g, x + (dr() - 0.5) * 1.4 * s, y + 0.35 * s + dr() * 0.3 * s, z + (dr() - 0.5) * 1.4 * s), k % 3 ? c : 0xffffff]); } };
  const spots = []; for (let t = 0; t < 8000 && spots.length < 70; t++) { const a = dr() * 6.283, d = 8 + Math.sqrt(dr()) * (R.PLAY_RADIUS - 4), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!busyNear(x, z, 4) && free(x, z) && free(x + 1, z) && free(x - 1, z) && free(x, z + 1) && free(x, z - 1) && !spots.some(([px, pz]) => Math.hypot(px - x, pz - z) < 5)) spots.push([x, z]); }
  spots.forEach(([x, z], i) => { if (i % 3 === 0) lolly(x, z, 1.6 + dr() * 1.4, PASTEL[i % 6], 0xfffaff); else bush(x, z, 0.9 + dr() * 0.6, [0xffd6ea, 0xe4d8ff, 0xd6f0ff, 0xfff0c8][i % 4]); });
  // star flowers: a thin stem and a small star-shaped head that glows faintly
  const fl = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.07 : 0.17; k ? fl.lineTo(Math.cos(a) * r, Math.sin(a) * r) : fl.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const stems = []; let n = 0;
  for (let t = 0; t < 9000 && n < 160; t++) { const a = dr() * 6.283, d = 6 + Math.sqrt(dr()) * (R.PLAY_RADIUS - 2), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z) || busyNear(x, z, 1.5)) continue; n++; const y = gy(x, z), h = 0.3 + dr() * 0.3;
    stems.push(put(new THREE.CylinderGeometry(0.018, 0.024, h, 4).toNonIndexed(), x, y + h / 2, z)); const g = new THREE.ShapeGeometry(fl); glow.push([put(g.toNonIndexed(), x, y + h + 0.05, z, -0.5, dr() * 6.283, 0), [0xfff0a0, 0xffb8d8, 0xb8e0ff, 0xd8c0ff][n % 4]]); }
  if (stems.length) add(merged(stems, new THREE.MeshStandardMaterial({ color: 0x8acb8a, roughness: 0.9 })));
  if (parts.length) add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }))));
  if (glow.length) add(mergedC(glow, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })));
}
function windowsTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = mulberry32(4411);
  g.fillStyle = '#26364a'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = r(); g.fillStyle = v < 0.26 ? '#ffe7a8' : v < 0.44 ? '#bdeeff' : '#34485f'; g.fillRect(i * 32 + 4, j * 32 + 5, 24, 20); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(i * 32 + 4, j * 32 + 5, 24, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** (30/11) The neon signs of the arcade town: 8 panels on one sheet (4 across; each 256 x 128): pixel creatures, English words, icons. */
function signsTex() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
  const panel = (i, glow, draw) => { const x = (i % 4) * 256, y = Math.floor(i / 4) * 128; c.save(); c.translate(x, y); c.fillStyle = '#241a4a'; c.fillRect(0, 0, 256, 128); c.strokeStyle = glow; c.lineWidth = 6; c.shadowColor = glow; c.shadowBlur = 12; c.strokeRect(8, 8, 240, 112); c.fillStyle = glow; draw(); c.restore(); };
  const word = (t) => { c.font = '900 ' + (t.length > 5 ? 50 : 62) + 'px "Trebuchet MS", "Nunito", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 128, 68); };
  const bug = (px, py, col, rows) => { c.fillStyle = col; c.shadowColor = col; rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') c.fillRect(px + i * 8, py + j * 8, 8, 8); })); };
  const A = ['..#..#..', '.######.', '##.##.##', '########', '.#.##.#.', '#......#'], Bg = ['.##..##.', '########', '#.####.#', '########', '..#..#..', '.#....#.'];
  panel(0, '#7af0a0', () => { bug(28, 40, '#7af0a0', A); bug(98, 40, '#ff8ad8', Bg); bug(168, 40, '#ffe27a', A); });
  panel(1, '#ffe27a', () => word('PLAY')); panel(2, '#ff8ad8', () => word('ARCADE')); panel(3, '#6ad8ff', () => word('GAME ON'));
  panel(4, '#8affc8', () => word('ROBOT')); panel(5, '#ffb070', () => word('HELLO!'));
  panel(6, '#6ad8ff', () => { c.fillStyle = '#ff6f8a'; c.shadowColor = '#ff6f8a'; c.beginPath(); c.moveTo(64, 96); c.bezierCurveTo(10, 56, 40, 20, 64, 46); c.bezierCurveTo(88, 20, 118, 56, 64, 96); c.fill(); c.fillStyle = '#ffe27a'; c.shadowColor = '#ffe27a'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 15 : 36; c[k ? 'lineTo' : 'moveTo'](190 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); });
  panel(7, '#ffd24a', () => word('SHOP'));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** mergedC with the uv of each part kept (for the window texture). */
function mergedUV(parts, mat) {
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let o = 0; const c = new THREE.Color();
  for (const [g, hex] of parts) { const k = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); c.setHex(hex); for (let i = 0; i < k; i++) col.set([c.r, c.g, c.b], (o + i) * 3); o += k; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m;
}
/** (29/11) A city street: a dashed white line down the middle of each avenue, light kerbs and pavements along both sides. */
function streets(R, gy) {
  const parts = [];
  for (const path of R.PATHS || []) { const pts = path.pts; if (!pts || pts.length < 2) continue; const half = path.w / 2;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z); if (len < 0.5) continue; const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, ry = Math.atan2(dx, dz);
      for (let s = 1; s < len - 0.6; s += 3.2) { const x = a.x + dx * s, z = a.z + dz * s; if (path.w >= 2.8) parts.push([put(new THREE.BoxGeometry(0.16, 0.04, 1.4).toNonIndexed(), x, gy(x, z) + 0.04, z, 0, ry, 0), 0xf6f6f0]); }
      for (const side of [-1, 1]) for (let s = 0; s < len; s += 2) { const seg = Math.min(2.05, len - s), x = a.x + dx * (s + seg / 2) - dz * side * (half + 0.55), z = a.z + dz * (s + seg / 2) + dx * side * (half + 0.55);
        parts.push([put(new THREE.BoxGeometry(1.0, 0.14, seg).toNonIndexed(), x, gy(x, z) + 0.06, z, 0, ry, 0), 0xc9d2dc]); } } }
  const m = mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); m.receiveShadow = true; return m;
}
/** (29/11) "the shops should not look like the village's": a round white kiosk with a glowing counter, a curved roof and a hologram. */
function kiosk(x, y, z, ry) {
  const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.3, metalness: 0.2 }), teal = new THREE.MeshBasicMaterial({ color: 0x5fe0d0 }), glassM = new THREE.MeshStandardMaterial({ color: 0x9fd8f0, roughness: 0.1, metalness: 0.4, transparent: true, opacity: 0.55 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 1.05, 24, 1, false, 0.5, Math.PI * 2 - 1.0), white); base.position.y = 0.52; g.add(base);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.07, 6, 32, Math.PI * 2 - 1.0), teal); band.rotation.set(Math.PI / 2, 0, 0.5); band.position.y = 1.08; g.add(band);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.6, 1.4, 24, 1, true), glassM); top.position.y = 1.8; g.add(top);
  const roof = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), white); roof.scale.y = 0.45; roof.position.y = 2.45; g.add(roof);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), white); pole.position.y = 3.3; g.add(pole);
  const holo = new THREE.Mesh(new THREE.TorusKnotGeometry(0.32, 0.08, 48, 6), new THREE.MeshBasicMaterial({ color: 0x8affc8, transparent: true, opacity: 0.8 })); holo.position.y = 4.1; g.add(holo);
  g.userData.update = (t) => { holo.rotation.set(t * 0.8, t * 1.3, 0); };
  g.position.set(x, y, z); g.rotation.y = ry; return g;
}

/** (29/11) "the crystal cave should look like a mine": rails on wooden sleepers along the tunnels to the East Mine and the West Tunnel,
 *  timber frames with a hanging lamp every few metres over them, and carts full of crystals (their places are solid in the region). */
function mine(R, gy, shadowed) {
  const g = new THREE.Group(), parts = [], lamps = [];
  const runs = (R.PATHS || []).filter((p) => p.pts && p.pts.length >= 2 && Math.abs(p.pts[p.pts.length - 1].x) > 40);      // the spokes out to the side chambers
  for (const path of runs) { const pts = path.pts, half = path.w / 2;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z); if (len < 0.5) continue; const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, ry = Math.atan2(dx, dz);
      for (let s = 0; s < len; s += 0.8) { const x = a.x + dx * s, z = a.z + dz * s, y = gy(x, z); parts.push([put(new THREE.BoxGeometry(1.5, 0.1, 0.24).toNonIndexed(), x, y + 0.05, z, 0, ry, 0), 0x6a4a2a]); }
      for (const side of [-0.45, 0.45]) { const mx = (a.x + b.x) / 2 - dz * side, mz = (a.z + b.z) / 2 + dx * side; parts.push([put(new THREE.BoxGeometry(0.08, 0.1, len).toNonIndexed(), mx, gy(mx, mz) + 0.14, mz, 0, ry, 0), 0x9aa0aa]); }
      for (let s = 4; s < len - 1; s += 9) { const cx = a.x + dx * s, cz = a.z + dz * s, y = gy(cx, cz);
        for (const side of [-1, 1]) { const px = cx - dz * side * (half + 0.7), pz = cz + dx * side * (half + 0.7); parts.push([put(new THREE.BoxGeometry(0.32, 3.4, 0.32).toNonIndexed(), px, gy(px, pz) + 1.7, pz, 0, ry, 0), 0x7a5230]); }
        parts.push([put(new THREE.BoxGeometry(path.w + 2.1, 0.36, 0.36).toNonIndexed(), cx, y + 3.45, cz, 0, ry + Math.PI / 2, 0), 0x7a5230]);
        lamps.push([put(new THREE.OctahedronGeometry(0.22), cx, y + 2.9, cz), 0xffd890]); } } }
  for (const [x, z, ry] of R.carts || []) { const y = gy(x, z);
    parts.push([put(new THREE.BoxGeometry(1.4, 0.8, 1.0).toNonIndexed(), x, y + 0.75, z, 0, ry, 0), 0x6e6a72]); parts.push([put(new THREE.BoxGeometry(1.5, 0.12, 1.1).toNonIndexed(), x, y + 1.16, z, 0, ry, 0), 0x4e4a52]);
    for (const [wx, wz] of [[-0.5, -0.52], [0.5, -0.52], [-0.5, 0.52], [0.5, 0.52]]) { const c = Math.cos(ry), s = Math.sin(ry); parts.push([put(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10).toNonIndexed(), x + wx * c + wz * s, y + 0.25, z - wx * s + wz * c, Math.PI / 2, ry, 0), 0x2e2a30]); }
    for (let k = 0; k < 5; k++) lamps.push([put(new THREE.OctahedronGeometry(0.22 + (k % 2) * 0.08), x + (k - 2) * 0.22, y + 1.32 + (k % 2) * 0.1, z + ((k * 7) % 3 - 1) * 0.2), [0x6ad8ff, 0xd08cff, 0xff8ad8][k % 3]]); }
  g.add(shadowed(mergedC(parts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })))); g.add(mergedC(lamps, new THREE.MeshBasicMaterial({ vertexColors: true })));
  return g;
}
/** (29/11) A fairy-tale cottage of the Dream Kingdom: a pastel round house with a door and windows under a roof of its kind. */
function cottage(x, y, z, ry, kind) {
  const g = new THREE.Group(), M = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, emissive: e ? c : 0x000000, emissiveIntensity: e });
  const wallC = { mushroom: 0xfff2e0, teapot: 0xbfe0ff, candy: 0xffd8ec, moon: 0xd8ccff }[kind] || 0xfff2e0;
  if (kind === 'teapot') { const pot = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), M(wallC)); pot.scale.y = 0.85; pot.position.y = 2.2; g.add(pot); const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 2.4, 10), M(wallC)); spout.position.set(2.7, 2.8, 0); spout.rotation.z = -0.9; g.add(spout); const lid = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffd36a)); lid.position.y = 4.2; g.add(lid); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), M(0xffd36a)); knob.position.y = 5.3; g.add(knob); }
  else { const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 3.2, 18), M(wallC)); wall.position.y = 1.6; g.add(wall);
    if (kind === 'mushroom') { const cap = new THREE.Mesh(new THREE.SphereGeometry(3.4, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe8504a)); cap.scale.y = 0.62; cap.position.y = 3.1; g.add(cap); for (let i = 0; i < 9; i++) { const a = i * 2.4, dot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), M(0xffffff)); dot.position.set(Math.cos(a) * 2.4, 3.1 + 1.2 + (i % 3) * 0.25, Math.sin(a) * 2.4); dot.scale.y = 0.45; g.add(dot); } }
    else if (kind === 'candy') { const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 2.8, 18), M(0xfff6fa)); roof.position.y = 4.6; g.add(roof); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, cane = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.4, 8), M(i % 2 ? 0xff5a7a : 0xffffff)); cane.position.set(Math.cos(a) * 2.35, 1.7, Math.sin(a) * 2.35); g.add(cane); } const drop = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.28, 8, 24), M(0xff9ac8)); drop.rotation.x = Math.PI / 2; drop.position.y = 3.3; g.add(drop); }
    else { const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.6, 18), M(0x6a5ac0)); roof.position.y = 5; g.add(roof); const sh = new THREE.Shape(); sh.absarc(0, 0, 0.9, -1.2, 1.2, false); sh.absarc(-0.4, 0, 0.8, 1.0, -1.0, true); const moon = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.15, bevelEnabled: false }), M(0xffe27a, 0.6)); moon.position.set(0, 7.2, 0); g.add(moon); } }
  const door = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 16, 1, false, 0, Math.PI), M(0x8a5a3a)); door.rotation.set(Math.PI / 2, 0, Math.PI / 2); door.position.set(0, 0.62, kind === 'teapot' ? 2.45 : 2.2); door.scale.set(1, 1, 1.6); g.add(door);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), M(0xfff0a8, 0.7)); w.position.set(s * 1.25, 1.9, kind === 'teapot' ? 2.2 : 1.85); w.rotation.y = s * 0.5; g.add(w); }
  g.position.set(x, y - 0.05, z); g.rotation.y = ry; return g;
}
/** (29/11) A stall of the Dream Kingdom (not the village's): a cupcake stall with sweets, or a deep-blue stall hung with star lanterns. */
function dreamStall(x, y, z, ry, kind) {
  const g = new THREE.Group(), M = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, emissive: e ? c : 0x000000, emissiveIntensity: e });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 1.1), M(kind === 'star' ? 0x3a3a8a : 0xffe0ec)); counter.position.y = 0.5; g.add(counter);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8), M(0xfff6d8)); post.position.set(s * 1.3, 1.2, -0.4); g.add(post); }
  if (kind === 'star') { const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 1.8), M(0x2a2a6a)); roof.position.set(0, 2.45, 0); g.add(roof); for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), M(0xffe27a, 0.9)); st.scale.y = 1.5; st.position.set(-1.2 + i * 0.6, 2.0 - (i % 2) * 0.2, 0.6); g.add(st); } }
  else { const top = new THREE.Mesh(new THREE.SphereGeometry(1.8, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xff9ac8)); top.scale.set(1, 0.55, 0.7); top.position.y = 2.4; g.add(top); const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), M(0xe8304a)); cherry.position.y = 3.45; g.add(cherry); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), M([0xff8ad8, 0x8affc8, 0xffd24a][i % 3], 0.4)); c.position.set(-1.0 + i * 0.4, 1.1, 0.2); g.add(c); } }
  g.position.set(x, y, z); g.rotation.y = ry; return g;
}