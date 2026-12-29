// A portal (24/11): a stone arch with a swirling light inside and a board with the places it leads to. One per map edge; the child
// presses E in front of it (the card that opens is src/ui/worldmap.js). Built from boxes and one shader, a few hundred triangles.
import * as THREE from 'three';
import { TIME, label } from './common.js';

const SWIRL = `
  uniform float uTime; uniform vec3 uA; uniform vec3 uB; varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;
    float a = atan(p.y, p.x), k = sin(a * 4.0 + uTime * 1.6 - r * 7.0) * 0.5 + 0.5, k2 = sin(a * 7.0 - uTime * 2.1 + r * 11.0) * 0.5 + 0.5;
    vec3 c = mix(uA, uB, k * 0.7 + k2 * 0.3) * (0.55 + 0.7 * (1.0 - r));
    float edge = smoothstep(1.0, 0.82, r);
    gl_FragColor = vec4(c, (0.5 + 0.35 * k) * edge);
  }`;

/** x, z: the place; yaw: which way the arch faces; names: what the board says ("Rừng xanh · Biển cả"). Returns a Group; group.userData.update(t). */
export function makePortal(x, y, z, yaw, names) {
  const g = new THREE.Group(), stone = new THREE.MeshStandardMaterial({ color: 0xa9a6b4, roughness: 0.9, flatShading: true }), moss = new THREE.MeshStandardMaterial({ color: 0x6f8f55, roughness: 1 });
  const box = (w, h, d, m, px, py, pz, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.rotation.y = ry; o.castShadow = true; g.add(o); return o; };
  const W = 3.2, H = 4.6;      // inner width and height
  for (const s of [-1, 1]) { box(0.9, H, 0.9, stone, s * (W / 2 + 0.45), H / 2, 0); box(1.1, 0.35, 1.1, stone, s * (W / 2 + 0.45), 0.17, 0); box(1.0, 0.3, 1.0, stone, s * (W / 2 + 0.45), H + 0.1, 0); box(0.5, 0.3, 0.5, moss, s * (W / 2 + 0.7), 0.5, 0.3); }
  // the arch: a ring of wedge blocks above the pillars
  const N = 9; for (let i = 0; i < N; i++) { const a = Math.PI * (i + 0.5) / N, rr = W / 2 + 0.45; box(0.95, 0.8, 0.95, stone, Math.cos(a) * rr, H + 0.15 + Math.sin(a) * (W / 2 + 0.2), 0, 0).rotation.z = a - Math.PI / 2; }
  box(0.7, 0.7, 1.0, moss, 0, H + W / 2 + 0.75, 0);      // keystone
  const swirl = new THREE.Mesh(new THREE.CircleGeometry(W / 2 + 0.15, 40), new THREE.ShaderMaterial({ uniforms: { uTime: TIME, uA: { value: new THREE.Color(0x58d6ff) }, uB: { value: new THREE.Color(0xc78bff) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SWIRL, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  swirl.position.set(0, H / 2 + 0.5, 0); swirl.scale.set(1, (H + 1) / (W + 0.3), 1); swirl.userData.noOutline = true; g.add(swirl);
  const light = new THREE.PointLight(0x9fd8ff, 6, 10, 1.6); light.position.set(0, 2.4, 0.8); g.add(light);
  const board = label(names, { size: 30, scale: 1.0 }); board.position.set(0, H + W / 2 + 2.0, 0); g.add(board);
  g.position.set(x, y, z); g.rotation.y = yaw; g.userData.update = (t) => { light.intensity = 5 + Math.sin(t * 3) * 1.2; };
  return g;
}

/**
 * (18/12, turn 131, "hướng 2") A GATE at the edge of a map (core/world.js GATES): the same stone arch without the swirl and its light
 * (the road simply goes on through it), the board with the land beyond, and past the rim a glimpse of that land: a few hills and peaks
 * in its own colours. A boat gate (village dock, harbour pier) is only a signpost. g: { x, z, a (outward), kind }; y: the ground there;
 * land: the region beyond (its palette and horizon colours); gh(x, z): the ground height of this map.
 */
export function makeGate(g, y, name, land, gh) {
  const root = new THREE.Group(); root.userData.update = () => {};
  const stone = new THREE.MeshStandardMaterial({ color: 0xb4ada0, roughness: 0.9, flatShading: true }), wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2e, roughness: 0.9 });
  const box = (grp, w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = true; grp.add(o); return o; };
  const g0 = new THREE.Group(); g0.position.set(g.x, y, g.z); g0.rotation.y = g.a; root.add(g0);
  if (g.own) return root;      // the map's own gate stands there (the wooden Forest Gate)
  if (g.kind === 'boat') {
    // (29/12) at the village dock the boat lands on the sign's own spot: the hero stood inside the post. It stands beside them now.
    const side = g.arrive && Math.hypot(g.arrive[0] - g.x, g.arrive[1] - g.z) < 1 ? 1.4 : 0;
    box(g0, 0.22, 2.4, 0.22, wood, side, 1.2, 0); box(g0, 1.5, 0.5, 0.1, wood, side, 2.2, 0);
    const b = label('⛵ ' + name, { size: 28, scale: 0.85 }); b.position.set(side, 3.2, 0); g0.add(b);
    return root;
  }
  const W = 4.2, H = 4.4;
  for (const s of [-1, 1]) { box(g0, 0.9, H, 0.9, stone, s * (W / 2 + 0.45), H / 2, 0); box(g0, 1.2, 0.35, 1.2, stone, s * (W / 2 + 0.45), 0.17, 0); }
  const N = 9; for (let i = 0; i < N; i++) { const a = Math.PI * (i + 0.5) / N, rr = W / 2 + 0.45; box(g0, 0.95, 0.8, 0.95, stone, Math.cos(a) * rr, H + 0.1 + Math.sin(a) * (W / 2 + 0.2), 0).rotation.z = a - Math.PI / 2; }
  const board = label(name, { size: 30, scale: 1.0 }); board.position.set(0, H + W / 2 + 0.9, 0); g0.add(board);
  // the glimpse: hills and peaks of the land beyond, 20-45 m past the arch, fanned out (merged colours, flat shaded, no shadows)
  if (land) {
    const P = land.palette || {}, hz = land.horizon || {}, C = (c, d) => new THREE.Color(c ?? d);
    const peak = C(hz.peak && hz.peak[0], P.far ?? 0x6f9a5a), hill = C(P.a, 0x7ac25a), hill2 = C(P.b ?? P.a, 0x9ad852), cap = hz.cap ? C(hz.cap) : null;
    const ox = Math.sin(g.a), oz = Math.cos(g.a), tx = Math.cos(g.a), tz = -Math.sin(g.a);
    // (19/12, turn 132) inside the saddle the rim now leaves behind each gate (core/regionkit.js passes): near hills, then three peaks
    const parts = [[-9, 22, 'hill', 8, 3.4], [9, 24, 'hill2', 9, 4], [0, 28, 'hill', 6, 2.6], [-15, 38, 'peak', 9, 17], [1, 44, 'peak', 12, 23], [15, 37, 'peak', 8, 15]];
    for (const [side, out, kind, r, h] of parts) {
      const x = g.x + ox * out + tx * side, z = g.z + oz * out + tz * side, by = Math.min(gh(x, z), y + 1) - 0.4;
      const geo = kind === 'peak' ? new THREE.ConeGeometry(r, h, 7) : new THREE.SphereGeometry(r, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      if (kind !== 'peak') geo.scale(1, h / r, 1);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: kind === 'peak' ? peak : kind === 'hill' ? hill : hill2, roughness: 1, flatShading: true }));
      m.position.set(x, by + (kind === 'peak' ? h / 2 : 0), z); m.rotation.y = side; root.add(m);
      if (kind === 'peak' && cap) { const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 7), new THREE.MeshStandardMaterial({ color: cap, roughness: 1, flatShading: true })); c.position.set(x, by + h * 0.83, z); c.rotation.y = side; root.add(c); }
    }
  }
  return root;
}
