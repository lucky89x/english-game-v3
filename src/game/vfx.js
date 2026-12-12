// (27/11, turn 72) The building blocks of the redrawn spell effects ("the skill effects are ugly and weak").
// The old effects were flat coloured rings, plain spheres and round dots. These are the usual tools of stylised game
// effects instead, all made here in code (no picture files):
//   - noise textures that scroll through every shape, so fire licks, wind streams and frost creeps;
//   - "erosion": a shape does not just fade, it is eaten away from its thin parts first (uErode), like a flame dying;
//   - three-tone colour ramps (deep -> mid -> white-hot core) instead of one flat colour;
//   - bands with their own UVs (crescents, rings, walls, ribbons behind a missile), orbs with a bright rim, ground decals
//     drawn per element (a magic circle with the element's sign, cracks, a scorch), crystals, and bolts that re-jag.
// game/spells.js puts them together; game/fx.js still does the small particles.
import * as THREE from 'three';

// ---------------------------------------------------------------- textures (made once)
const cache = {};
const canvasTex = (cv, repeat = true) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
/** Tileable cloudy noise (four octaves of value noise that wrap), white on black. */
export function noiseTex() {
  if (cache.noise) return cache.noise;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), img = c.createImageData(S, S);
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layers = [8, 16, 32, 64].map((n) => ({ n, v: Float32Array.from({ length: n * n }, rand) }));
  const at = (l, x, y) => { const n = l.n, fx = x * n, fy = y * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const g = (i, j) => l.v[((j % n + n) % n) * n + ((i % n + n) % n)]; return (g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx) * (1 - sy) + (g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx) * sy; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0, a = 0.5; for (const l of layers) { v += at(l, x / S, y / S) * a; a *= 0.5; } const k = Math.max(0, Math.min(255, Math.round((v / 0.9375) * 255))), i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = k; img.data[i + 3] = 255; }
  c.putImageData(img, 0, 0); return (cache.noise = canvasTex(cv));
}
const SIGN = {
  fire(c) { c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(46, -18, 52, 26, 0, 62); c.bezierCurveTo(-52, 26, -30, -8, -12, -22); c.bezierCurveTo(-8, -2, 6, -8, 0, -62); c.stroke(); c.beginPath(); c.moveTo(0, 44); c.bezierCurveTo(20, 28, 14, 8, 2, -6); c.bezierCurveTo(-14, 10, -18, 30, 0, 44); c.stroke(); },
  ice(c) { for (let k = 0; k < 6; k++) { c.save(); c.rotate(k * Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -66); c.moveTo(0, -34); c.lineTo(-16, -50); c.moveTo(0, -34); c.lineTo(16, -50); c.moveTo(0, -54); c.lineTo(-9, -64); c.moveTo(0, -54); c.lineTo(9, -64); c.stroke(); c.restore(); } },
  wind(c) { for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI * 2 / 3); c.beginPath(); for (let a = 0; a <= 4.4; a += 0.1) { const r = 6 + a * 13, x = Math.cos(a) * r, y = Math.sin(a) * r; if (a === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.restore(); } },
  thunder(c) { c.beginPath(); c.moveTo(14, -66); c.lineTo(-22, -4); c.lineTo(2, -4); c.lineTo(-14, 66); c.lineTo(26, -14); c.lineTo(2, -14); c.closePath(); c.stroke(); },
};
/** The magic circle of an element: rings, ticks, a star and the element's sign; white lines with a soft glow. */
export function circleTex(el) {
  const key = 'circle_' + el; if (cache[key]) return cache[key];
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.translate(S / 2, S / 2);
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 14;
  const ring = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  ring(244, 5); ring(226, 2); ring(168, 3); ring(96, 2);
  for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24, r0 = k % 4 ? 230 : 226, r1 = k % 4 ? 240 : 244; c.lineWidth = k % 4 ? 2 : 4; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); }
  const pts = el === 'ice' ? 6 : el === 'wind' ? 3 : el === 'thunder' ? 4 : 5, step = el === 'fire' ? 2 : 1;
  c.lineWidth = 3; for (let rep = 0; rep < (el === 'wind' || el === 'thunder' ? 2 : 1); rep++) { c.beginPath(); for (let k = 0; k <= pts; k++) { const a = -Math.PI / 2 + rep * Math.PI / pts + k * step * 2 * Math.PI / pts; if (k === 0) c.moveTo(Math.cos(a) * 168, Math.sin(a) * 168); else c.lineTo(Math.cos(a) * 168, Math.sin(a) * 168); } c.stroke(); }
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + 0.26; c.save(); c.translate(Math.cos(a) * 197, Math.sin(a) * 197); c.rotate(a + Math.PI / 2); c.lineWidth = 2.5; c.beginPath(); if (k % 3 === 0) c.arc(0, 0, 9, 0, 7); else if (k % 3 === 1) { c.moveTo(-8, 8); c.lineTo(0, -9); c.lineTo(8, 8); c.closePath(); } else { c.moveTo(-8, -8); c.lineTo(8, 8); c.moveTo(8, -8); c.lineTo(-8, 8); } c.stroke(); c.restore(); }
  c.lineWidth = 5; c.shadowBlur = 20; SIGN[el](c);
  return (cache[key] = canvasTex(cv, false));
}
/** Cracks running out from the middle (the ground under a heavy hit). */
export function crackTex() {
  if (cache.crack) return cache.crack;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.translate(S / 2, S / 2); c.strokeStyle = '#fff'; c.lineCap = 'round';
  let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const branch = (x, y, a, len, w) => { if (len < 8 || w < 0.6) return; const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); branch(nx, ny, a + (rand() - 0.5) * 0.9, len * 0.78, w * 0.8); if (rand() < 0.45) branch(nx, ny, a + (rand() < 0.5 ? 1 : -1) * (0.5 + rand() * 0.5), len * 0.6, w * 0.6); };
  for (let k = 0; k < 9; k++) branch(0, 0, k * 0.7 + rand() * 0.4, 26 + rand() * 12, 4.5);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 44); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill();
  return (cache.crack = canvasTex(cv, false));
}

// ---------------------------------------------------------------- materials
const COMMON = `uniform sampler2D uNoise; uniform float uTime, uErode, uSoft, uAlpha, uSeed, uBoost, uHeat; uniform vec3 uCore, uMid, uDeep; uniform vec2 uTile, uScroll;
float noise2(vec2 uv) { float a = texture2D(uNoise, uv * uTile + uScroll * uTime + uSeed).r; float b = texture2D(uNoise, uv * uTile * 2.13 - uScroll * uTime * 0.6 + uSeed * 3.7 + 0.31).r; return a * 0.62 + b * 0.38; }
vec3 ramp(float h) { vec3 c = mix(uDeep, uMid, smoothstep(0.0, 0.5, h)); return mix(c, uCore, smoothstep(0.5, 0.95, h)); }
float eaten(float body) { return smoothstep(uErode, uErode + uSoft, body); }`;
const uni = (C, o = {}) => ({ uNoise: { value: noiseTex() }, uTime: { value: 0 }, uErode: { value: o.erode ?? 0 }, uSoft: { value: o.soft ?? 0.12 }, uAlpha: { value: o.alpha ?? 1 }, uSeed: { value: Math.random() * 10 }, uBoost: { value: o.boost ?? (o.add ? 1.25 : 1.0) }, uHeat: { value: o.heat ?? 1.0 },
  uCore: { value: new THREE.Color(C.core) }, uMid: { value: new THREE.Color(C.mid) }, uDeep: { value: new THREE.Color(C.deep) }, uTile: { value: new THREE.Vector2(...(o.tile || [2, 1])) }, uScroll: { value: new THREE.Vector2(...(o.scroll || [1, 0])) } });
const base = (o) => ({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending });      // bodies keep their colour on bright grass (normal blending); only edges, cores and light itself are added (add: true)
const VS_UV = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/** A band (crescent, ring, wall, ribbon): u runs along it, v across. Bright towards uEdge (0..1 across), thin at both ends,
 *  torn by scrolling noise, eaten away as uErode goes from 0 to 1. o: tile, scroll, soft, edge, sharp, add, taper, alpha, boost,
 *  heat (below 1: more of the deep and mid colour, less white). */
export function bandMat(C, o = {}) {
  const u = uni(C, o); u.uEdge = { value: o.edge ?? 0.5 }; u.uSharp = { value: o.sharp ?? 1.6 }; u.uTaper = { value: new THREE.Vector2(...(o.taper || [0.12, 0.3])) };
  return new THREE.ShaderMaterial({ ...base(o), uniforms: u, vertexShader: VS_UV, fragmentShader: `${COMMON} uniform float uEdge, uSharp; uniform vec2 uTaper; varying vec2 vUv;
    void main() { float across = 1.0 - abs(vUv.y - uEdge) / max(uEdge, 1.0 - uEdge); across = pow(clamp(across, 0.0, 1.0), uSharp);
      float along = uTaper.x + uTaper.y > 0.0 ? smoothstep(0.0, max(uTaper.x, 0.0001), vUv.x) * (1.0 - smoothstep(1.0 - max(uTaper.y, 0.0001), 1.0, vUv.x)) : 1.0; float n = noise2(vUv);
      float body = across * along * (0.45 + 1.1 * n); float a = eaten(body) * uAlpha; if (a < 0.004) discard;
      gl_FragColor = vec4(ramp(body * 1.15 * uHeat) * uBoost, a); }` });
}
/** An orb (a ball of fire, an explosion, a dome of frost): a bright rim, noise crawling over it, and it bulges with the noise.
 *  o: tile, scroll, soft, rim (power), bulge, add, fill (how solid the middle is). */
export function orbMat(C, o = {}) {
  const u = uni(C, { tile: [3, 2], scroll: [0.3, 0.9], ...o }); u.uRim = { value: o.rim ?? 2 }; u.uBulge = { value: o.bulge ?? 0 }; u.uFill = { value: o.fill ?? 0.5 };
  return new THREE.ShaderMaterial({ ...base(o), side: o.side ?? THREE.FrontSide, uniforms: u,
    vertexShader: `uniform sampler2D uNoise; uniform float uTime, uBulge, uSeed; uniform vec2 uTile, uScroll; varying vec2 vUv; varying vec3 vN, vV;
      void main() { vUv = uv; float n = texture2D(uNoise, uv * uTile + uScroll * uTime + uSeed).r; vec3 p = position + normal * (n - 0.45) * uBulge; vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${COMMON} uniform float uRim, uFill; varying vec2 vUv; varying vec3 vN, vV;
      void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uRim); float n = noise2(vUv); float body = (uFill + (1.0 - uFill) * f) * (0.5 + n);
        float a = eaten(body) * uAlpha; if (a < 0.004) discard; gl_FragColor = vec4(ramp((body * (0.6 + 0.7 * n) + f * 0.25) * uHeat) * uBoost, a); }` });
}
/** A flat mark on the ground. kind 'ring': a wave ring of radius uRadius (0..1 of the quad) with a torn edge; 'map': a
 *  texture (magic circle, cracks) tinted by the ramp and eaten by noise; 'disc': a filled noisy disc (frost, scorch, swirl). */
export function groundMat(C, o = {}) {
  const u = uni(C, { tile: [3, 3], scroll: [0, 0], ...o }); u.uMap = { value: o.map || null }; u.uRadius = { value: o.radius ?? 0.8 }; u.uWidth = { value: o.width ?? 0.16 }; u.uSpin = { value: o.spin ?? 0 }; u.uReveal = { value: o.reveal ?? 1 };
  const kind = o.kind || 'ring';
  return new THREE.ShaderMaterial({ ...base(o), uniforms: u, vertexShader: VS_UV, fragmentShader: `${COMMON} uniform sampler2D uMap; uniform float uRadius, uWidth, uSpin, uReveal; varying vec2 vUv;
    void main() { vec2 p = vUv * 2.0 - 1.0; float r = length(p), ang = atan(p.y, p.x); vec2 pol = vec2(ang / 6.2832 + 0.5 + uSpin * uTime, r);
      float n = noise2(${kind === 'map' ? 'vUv' : 'pol * vec2(4.0, 1.0)'}); float body, heat, shape = 1.0;
      ${kind === 'ring' ? 'float d = abs(r - uRadius) / uWidth; body = clamp(1.0 - d, 0.0, 1.0) * (0.5 + n); body *= smoothstep(1.0, 0.92, r); heat = body * 1.2;'
      : kind === 'map' ? 'float c = cos(uSpin * uTime), s = sin(uSpin * uTime); vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y) * 0.5 + 0.5; float m = texture2D(uMap, q).a * step(r, 1.0); float wipe = 1.0 - smoothstep(uReveal * 1.1 - 0.1, uReveal * 1.1, fract(ang / 6.2832 + 0.75)); shape = m * wipe; body = 0.3 + 0.9 * n; heat = m * (0.55 + 0.6 * n);'
      : 'body = smoothstep(uRadius, uRadius * 0.25, r) * (0.35 + 1.0 * n); heat = body;'}
      float a = eaten(body) * shape * uAlpha; if (a < 0.004) discard; gl_FragColor = vec4(ramp(heat * uHeat) * uBoost, a); }` });      // a drawn mark keeps the softness of its lines (shape): the noise only eats it away
}
/** Ice: flat facets, a cold rim and a bright glint; lit by itself so it reads the same in every land. */
export function crystalMat(C, o = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: true, toneMapped: false, uniforms: { uCore: { value: new THREE.Color(C.core) }, uMid: { value: new THREE.Color(C.mid) }, uDeep: { value: new THREE.Color(C.deep) }, uAlpha: { value: o.alpha ?? 0.95 } },
    vertexShader: 'varying vec3 vP; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = mv.xyz; vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uCore, uMid, uDeep; uniform float uAlpha; varying vec3 vP; varying vec3 vV;
      void main() { vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float f = pow(1.0 - abs(dot(n, vV)), 2.2); float up = n.y * 0.5 + 0.5; float glint = pow(max(0.0, dot(n, normalize(vec3(0.4, 0.8, 0.5)))), 12.0);
        vec3 c = mix(uDeep, uMid, up); c = mix(c, uCore, f * 0.8 + glint); gl_FragColor = vec4(c * 1.15, uAlpha * (0.72 + 0.28 * f)); }` });
}

// ---------------------------------------------------------------- shapes
/** A flat arc band in the XZ plane: inner radius r0, outer r1, from angle a0 over `sweep` radians. u runs along the arc, v from the inside out. */
export function arcGeo(r0, r1, a0, sweep, seg = 48, lift = 0) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = a0 + sweep * t, c = Math.cos(a), s = Math.sin(a), y = Math.sin(t * Math.PI) * lift; pos.push(c * r0, y, s * r0, c * r1, y, s * r1); uv.push(t, 0, t, 1); if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/** An upright wall round a circle (a cone when r1 differs from r0): u runs round, v goes up. */
export function wallGeo(r0, r1, h, seg = 40, turns = 1) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = t * Math.PI * 2; pos.push(Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * r1, h, Math.sin(a) * r1); uv.push(t * turns, 0, t * turns, 1); if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/** A ground quad lying flat (for groundMat). */
export const groundGeo = (r) => { const n = Math.max(2, Math.min(22, Math.round(r * 2.4))), g = new THREE.PlaneGeometry(r * 2, r * 2, n, n); g.rotateX(-Math.PI / 2); g.userData.drape = true; return g; };      // (12/12) cut into a grid so that spells.js `lay` can drape it over the ground (a flat quad was cut off by every slope)
/** A crystal: a six-sided prism with a point (and a short point below), standing on its base. */
export function crystalGeo(r = 0.2, h = 1) {
  const g = new THREE.CylinderGeometry(r * 0.55, r, h * 0.62, 6, 1), tip = new THREE.ConeGeometry(r * 0.55, h * 0.38, 6); g.translate(0, h * 0.31, 0); tip.translate(0, h * 0.81, 0);
  const pos = [...g.toNonIndexed().attributes.position.array, ...tip.toNonIndexed().attributes.position.array], out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.dispose(); tip.dispose(); return out;
}
/** A ribbon that follows a moving point (the tail of a missile): feed it the head's position every frame. u = 0 at the head. */
export class Ribbon {
  constructor(mat, width = 0.5, n = 22, upright = false) {
    this.n = n; this.w = width; this.upright = upright; this.pts = []; const g = new THREE.BufferGeometry(), uv = [], idx = [];
    for (let i = 0; i < n; i++) { uv.push(i / (n - 1), 0, i / (n - 1), 1); if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false;
  }
  push(p, camera) {
    this.pts.unshift(p.clone()); if (this.pts.length > this.n) this.pts.length = this.n;
    const a = this.mesh.geometry.attributes.position.array, P = this.pts, side = new THREE.Vector3(), dir = new THREE.Vector3(), view = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) {
      const c = P[Math.min(i, P.length - 1)], prev = P[Math.max(0, Math.min(i, P.length - 1) - 1)], next = P[Math.min(P.length - 1, i + 1)]; dir.subVectors(prev, next); if (dir.lengthSq() < 1e-8) dir.set(0, 0, 1);
      if (this.upright) side.set(0, 1, 0); else { view.subVectors(camera ? camera.position : new THREE.Vector3(0, 10, 0), c); side.crossVectors(dir, view).normalize(); }
      const w = this.w * 0.5; a[i * 6] = c.x + side.x * w; a[i * 6 + 1] = c.y + side.y * w; a[i * 6 + 2] = c.z + side.z * w; a[i * 6 + 3] = c.x - side.x * w; a[i * 6 + 4] = c.y - side.y * w; a[i * 6 + 5] = c.z - side.z * w;
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}
/** The points of a jagged bolt from A to B: `rough` metres of sideways jitter, more in the middle. */
export function jagPoints(A, B, rough = 0.5, rnd = Math.random, count = 0) {
  const n = count || Math.max(7, Math.round(A.distanceTo(B) * 1.8)), pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = A.clone().lerp(B, t), k = Math.sin(t * Math.PI) * rough; if (i && i < n) p.add(new THREE.Vector3((rnd() - 0.5) * 2 * k, (rnd() - 0.5) * 2 * k, (rnd() - 0.5) * 2 * k)); pts.push(p); }
  return pts;
}
/** A camera-facing strip through points (a bolt of lightning): bright in the middle, soft at the sides. */
export function stripGeo(pts, width, camera) {
  const pos = [], uv = [], idx = [], side = new THREE.Vector3(), dir = new THREE.Vector3(), view = new THREE.Vector3(), n = pts.length;
  for (let i = 0; i < n; i++) { const c = pts[i]; dir.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]); view.subVectors(camera ? camera.position : new THREE.Vector3(0, 10, 0), c); side.crossVectors(dir, view).normalize(); const w = width * 0.5 * (0.55 + 0.45 * Math.sin(i / (n - 1) * Math.PI));
    pos.push(c.x + side.x * w, c.y + side.y * w, c.z + side.z * w, c.x - side.x * w, c.y - side.y * w, c.z - side.z * w); uv.push(i / (n - 1), 0, i / (n - 1), 1); if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/** (01/12, review bug 14) Several camera-facing strips in ONE geometry that is rewritten in place. A bolt of lightning re-jags about
 *  eighteen times a second, and each time it threw away and rebuilt up to ten meshes (Judgement: about 1,500 meshes in five seconds).
 *  strips: [{ pts, width }]. Pass the geometry back in to refill it; a new one is made only when the number of points changed. */
const STRIP_EYE = new THREE.Vector3(0, 10, 0);
export function stripsGeo(strips, camera, geo = null) {
  let total = 0; for (const s of strips) total += s.pts.length;
  const fresh = !geo || !geo.attributes.position || geo.attributes.position.count !== total * 2;
  const pos = fresh ? new Float32Array(total * 6) : geo.attributes.position.array, uv = fresh ? new Float32Array(total * 4) : null, idx = fresh ? [] : null;
  const side = new THREE.Vector3(), dir = new THREE.Vector3(), view = new THREE.Vector3(), eye = camera ? camera.position : STRIP_EYE; let v = 0;
  for (const { pts, width } of strips) {
    const n = pts.length;
    for (let i = 0; i < n; i++, v++) {
      const c = pts[i]; dir.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]); view.subVectors(eye, c); side.crossVectors(dir, view).normalize();
      const w = width * 0.5 * (0.55 + 0.45 * Math.sin(i / (n - 1) * Math.PI)), k = v * 6;
      pos[k] = c.x + side.x * w; pos[k + 1] = c.y + side.y * w; pos[k + 2] = c.z + side.z * w; pos[k + 3] = c.x - side.x * w; pos[k + 4] = c.y - side.y * w; pos[k + 5] = c.z - side.z * w;
      if (fresh) { uv[v * 4] = i / (n - 1); uv[v * 4 + 1] = 0; uv[v * 4 + 2] = i / (n - 1); uv[v * 4 + 3] = 1; if (i < n - 1) { const q = v * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    }
  }
  if (!fresh) { geo.attributes.position.needsUpdate = true; return geo; }
  if (geo) geo.dispose();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/** (01/12, review bug 14) One small material of every shader the spells use: Spells keeps them compiled (spells.js `kept`). */
export function guardMats() {
  const C = { core: 0xffffff, mid: 0xffffff, deep: 0xffffff };
  return [bandMat(C), orbMat(C), orbMat(C, { side: THREE.DoubleSide }), orbMat(C, { side: THREE.BackSide }), groundMat(C, { kind: 'ring' }), groundMat(C, { kind: 'map', map: markTex('target') }), groundMat(C, { kind: 'disc' }), crystalMat(C), toonMat(C)];
}
/** Easing used everywhere: fast out, a little past the end and back (things pop instead of sliding). */
export const easeOut = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
export const overshoot = (k) => { k = Math.min(1, Math.max(0, k)); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

// ---------------------------------------------------------------- (30/11, turn 84) toon pieces after the owner's reference sheets (docs/ref/chieu_*.webp)
/** Ground marks drawn in white (their alpha is the shape; groundMat kind 'map' colours them): 'target' = the ring under something that is
 *  about to be hit, 'frost' = a snowflake circle, 'starcrack' = cracks running out like a star, 'swirl' = three spiral arms. */
export function markTex(kind) {
  const key = 'mark_' + kind; if (cache[key]) return cache[key];
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.translate(S / 2, S / 2);
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 12;
  const line = (x0, y0, x1, y1, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  if (kind === 'target') {
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 232, a + 0.2, a + Math.PI / 2 - 0.2); c.stroke(); c.save(); c.rotate(a); c.beginPath(); c.moveTo(244, 0); c.lineTo(214, -14); c.lineTo(196, 0); c.lineTo(214, 14); c.closePath(); c.fill(); c.restore(); }
    c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 196, 0, 7); c.stroke();
  } else if (kind === 'frost') {
    c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 240, 0, 7); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 222, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 120, 0, 7); c.stroke();
    for (let k = 0; k < 6; k++) { c.save(); c.rotate(k * Math.PI / 3); line(0, 0, 0, -214, 6); for (const [d, l] of [[80, 34], [130, 44], [176, 30]]) { line(0, -d, -l, -d - l * 0.8, 4); line(0, -d, l, -d - l * 0.8, 4); } c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, -200); c.lineTo(9, -186); c.lineTo(0, -172); c.lineTo(-9, -186); c.closePath(); c.fill(); line(0, -30, 0, -112, 3); c.restore(); }
  } else if (kind === 'starcrack') {
    let seed = 7; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 11; k++) { let a = k / 11 * 6.283 + rr() * 0.3, x = 0, y = 0; const len = 150 + rr() * 95, n = 6; for (let i = 0; i < n; i++) { const t = (i + 1) / n, an = a + (rr() - 0.5) * 0.9, nx = Math.cos(an) * len * t, ny = Math.sin(an) * len * t; line(x, y, nx, ny, 13 * (1 - t) + 2); if (i === 2 || i === 4) line(nx, ny, nx + Math.cos(an + 0.9) * 34, ny + Math.sin(an + 0.9) * 34, 3); x = nx; y = ny; } }
    c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
  } else {      // swirl
    for (let k = 0; k < 3; k++) for (let i = 0; i < 60; i++) { const t = i / 60, t1 = (i + 1) / 60, a = k * 2.094 + t * 4.4, a1 = k * 2.094 + t1 * 4.4, r = 26 + 214 * t, r1 = 26 + 214 * t1; line(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a1) * r1, Math.sin(a1) * r1, 3 + 12 * Math.sin(t * Math.PI)); }
  }
  return (cache[key] = canvasTex(cv, false));
}
/** Small coloured toon pictures for billboards (drawn flat, no outline): 'flame', 'boom' (a puffy blast), 'burst_fire|ice|wind|thunder'
 *  (a spiky star where something is hit), 'cloud' / 'cloud_wind' (storm clouds), 'snow' (a snowflake), 'cut' (the white line of a wind blade). */
export function toonTex(kind) {
  const key = 'toon_' + kind; if (cache[key]) return cache[key];
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const star = (n, R, r, col, turn = 0) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = turn + i * Math.PI / n, rad = i % 2 ? r : R * (0.72 + 0.28 * ((i * 7) % 5) / 4); c[i ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * rad, 128 + Math.sin(a) * rad); } c.closePath(); c.fill(); };
  if (/^flame[1-3]$/.test(kind)) {      // (04/12, step 6.1) three more flame shapes: a few tongues of different heights over a round base, so a ring of flames is not one picture repeated
    const T = { flame1: [[-40, 150, -25, 38], [10, 232, 15, 48], [56, 128, 30, 32]], flame2: [[-18, 205, -48, 56], [42, 150, -12, 38]], flame3: [[-46, 118, -20, 30], [0, 180, -6, 42], [36, 218, 24, 40], [72, 108, 34, 26]] }[kind];
    const layer = (k, col) => { c.save(); c.translate(128, 248); c.scale(k, k); c.fillStyle = col; c.beginPath(); c.ellipse(8, -58, 84, 58, 0, 0, 7); c.fill();
      for (const [x, h, lean, wb] of T) { c.beginPath(); c.moveTo(x - wb, -40); c.bezierCurveTo(x - wb * 1.15, -40 - h * 0.45, x + lean * 0.2 - wb * 0.35, -h * 0.8, x + lean, -h); c.bezierCurveTo(x + lean * 0.4 + wb * 0.5, -h * 0.72, x + wb * 1.2, -40 - h * 0.42, x + wb, -40); c.closePath(); c.fill(); }
      c.restore(); };
    layer(1, '#e8421a'); layer(0.78, '#ff8a1e'); layer(0.55, '#ffc93a'); layer(0.3, '#fff3c4');
  } else if (kind === 'flame') {
    const flame = (k, col) => { c.save(); c.translate(128, 248); c.scale(k, k); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-95, -10, -100, -110, -48, -150); c.bezierCurveTo(-52, -120, -30, -105, -22, -120); c.bezierCurveTo(-30, -180, 0, -215, 22, -240); c.bezierCurveTo(14, -190, 52, -170, 60, -130); c.bezierCurveTo(70, -150, 66, -170, 62, -182); c.bezierCurveTo(105, -140, 100, -20, 0, 0); c.closePath(); c.fill(); c.restore(); };
    flame(1, '#e8421a'); flame(0.78, '#ff8a1e'); flame(0.55, '#ffc93a'); flame(0.3, '#fff3c4');
  } else if (kind === 'boom') {
    for (let k = 0; k < 9; k++) disc(128 + Math.cos(k * 0.7) * 62, 128 + Math.sin(k * 0.7) * 62, 44, '#ff6a1a');
    for (let k = 0; k < 8; k++) disc(128 + Math.cos(k * 0.79 + 0.3) * 42, 128 + Math.sin(k * 0.79 + 0.3) * 42, 42, '#ffa62a');
    disc(128, 128, 58, '#ffd65a'); disc(128, 128, 32, '#fff6d0');
  } else if (kind.startsWith('burst_')) {
    const P = { fire: ['#ff5a1a', '#ffb02e', '#fff3c4', 12], ice: ['#3f9ae8', '#9fe2ff', '#ffffff', 9], wind: ['#2fae62', '#9af0b4', '#ffffff', 10], thunder: ['#8a5cf0', '#ffe84a', '#ffffff', 11] }[kind.slice(6)] || ['#888', '#ccc', '#fff', 10];
    star(P[3], 124, 34, P[0]); star(P[3], 96, 28, P[1], 0.12); star(P[3], 56, 18, P[2], 0.05);
  } else if (kind === 'cloud' || kind === 'cloud_wind') {
    const P = kind === 'cloud' ? ['#3d2f78', '#5c4aa8', '#8f7fdc'] : ['#1f5a3c', '#2f8a5a', '#6fcf96'];
    for (const [x, y, r] of [[52, 158, 40], [92, 166, 44], [134, 168, 46], [178, 164, 42], [212, 156, 34]]) disc(x, y, r, P[0]);
    for (const [x, y, r] of [[84, 124, 42], [136, 108, 54], [186, 128, 38]]) disc(x, y, r, P[1]);
    for (const [x, y, r] of [[74, 110, 20], [128, 88, 30], [180, 112, 18]]) disc(x, y, r, P[2]);
  } else if (kind === 'snow') {
    c.translate(128, 128); c.lineCap = 'round'; for (const [col, wide] of [['#2f8fe0', 8], ['#f2fbff', 0]]) { c.strokeStyle = col;
    for (let k = 0; k < 6; k++) { c.save(); c.rotate(k * Math.PI / 3); c.lineWidth = 11 + wide; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -104); c.stroke(); c.lineWidth = 8 + wide; for (const [d, l] of [[50, 26], [80, 20]]) { c.beginPath(); c.moveTo(-l, -d - l * 0.8); c.lineTo(0, -d); c.lineTo(l, -d - l * 0.8); c.stroke(); } c.restore(); } }      // a blue rim under white arms: it reads on bright grass and on snow
  } else {      // cut
    c.translate(128, 128); c.shadowColor = '#5fe08c'; c.shadowBlur = 18; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-122, 0); c.quadraticCurveTo(0, -13, 122, 0); c.quadraticCurveTo(0, 13, -122, 0); c.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return (cache[key] = t);
}
/** A clean strip for wind streaks and thin arcs (u along, v across): pointed at both ends, a bright core, the element's colour at the rim.
 *  uTail..uHead is the part of the strip that shows (0..1 along it). */
export function toonMat(C, o = {}) {
  return new THREE.ShaderMaterial({ ...base(o), uniforms: { uCore: { value: new THREE.Color(C.core) }, uMid: { value: new THREE.Color(C.mid) }, uDeep: { value: new THREE.Color(C.deep) }, uAlpha: { value: o.alpha ?? 1 }, uHead: { value: 1 }, uTail: { value: 0 } }, vertexShader: VS_UV,
    fragmentShader: `uniform vec3 uCore, uMid, uDeep; uniform float uAlpha, uHead, uTail; varying vec2 vUv;
      void main() { float t = clamp((vUv.x - uTail) / max(0.001, uHead - uTail), 0.0, 1.0); float w = sin(t * 3.14159); float d = abs(vUv.y - 0.5) * 2.0;
        float body = 1.0 - smoothstep(w * 0.72, w, d); float a = body * step(0.001, w) * uAlpha; if (a < 0.01) discard;
        vec3 col = mix(uDeep, uMid, 1.0 - smoothstep(0.35, 1.0, d / max(w, 0.001))); col = mix(col, uCore, 1.0 - smoothstep(0.0, w * 0.5, d)); gl_FragColor = vec4(col * 1.08, a); }` });
}
/** An upright ribbon winding up a funnel (a tornado's spiral band): from radius r0 at the ground to r1 at height h. u runs along it, v across. */
export function helixGeo(r0, r1, h, turns, width, seg = 72) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t, y = t * h, w = width * (0.45 + 0.75 * t) / 2, cs = Math.cos(a), sn = Math.sin(a); pos.push(cs * r, y - w, sn * r, cs * (r + w * 0.25), y + w, sn * (r + w * 0.25)); uv.push(t, 0, t, 1); if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
