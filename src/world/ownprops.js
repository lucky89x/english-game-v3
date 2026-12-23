// (23/12, point 37) The things of the lands' own stories (core/landquests.js `props`): a sign, a lantern, a sheep, a robot… Small shapes drawn by code,
// not solid (nothing to bump into), standing where the story put them. main.js calls `sync` with the list of the moment: it builds again only when
// the list changed, and `clear` when the region changes. Words are shown on a label that always turns to the camera, so they can be read from every side.
import * as THREE from 'three';
import { label } from './common.js';

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, n = 12) => new THREE.SphereGeometry(r, n, 8), tube = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n);
const WOOD = '#9a6a3a', DARK = '#5a3a1e', WHITE = '#fbf8f0', STONE = '#8f8a84';
/** One part: geometry, colour, place, and if wanted a turn, a scale or a glow. */
function part(g, geo, color, x = 0, y = 0, z = 0, { rot, scale, glow = 0, alpha = 1 } = {}) {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...(glow ? { emissive: color, emissiveIntensity: glow } : {}), ...(alpha < 1 ? { transparent: true, opacity: alpha } : {}) }));
  m.position.set(x, y, z); if (rot) m.rotation.set(...rot); if (scale) m.scale.set(...scale); m.castShadow = alpha === 1; m.receiveShadow = true; g.add(m); return m;
}
const tag = (g, text, y, size = 30, scale = 0.62) => { const s = label(text, { size, scale }); s.position.y = y; g.add(s); return s; };
function sheep(g, x, z, k, scarf) {
  const s = new THREE.Group(); part(s, ball(0.42), WHITE, 0, 0.55, 0, { scale: [1, 0.85, 1.3] }); part(s, ball(0.2), '#3a3430', 0, 0.72, 0.6, { scale: [0.85, 1, 1.1] }); part(s, ball(0.17), WHITE, 0, 0.88, 0.5);
  for (const [a, b] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]]) part(s, tube(0.05, 0.05, 0.32, 6), '#3a3430', a, 0.16, b);
  if (scarf) part(s, new THREE.TorusGeometry(0.2, 0.07, 6, 12), '#e0483a', 0, 0.62, 0.42, { rot: [0.3, 0, 0] }); s.position.set(x, 0, z); s.scale.setScalar(k); g.add(s);
}
const frog = (g, x, z, k, color) => { part(g, ball(0.2 * k), color, x, 0.16 * k, z, { scale: [1, 0.8, 1.15] }); for (const e of [-0.09, 0.09]) part(g, ball(0.06 * k, 8), WHITE, x + e * k, 0.34 * k, z + 0.1 * k); };

const DRAW = {
  plank(g) { part(g, box(1.1, 0.06, 0.42), WOOD, 0, 0.12, 0, { rot: [0.12, 0.5, 0.06] }); part(g, box(0.5, 0.02, 0.1), DARK, 0, 0.17, 0, { rot: [0.12, 0.5, 0.06] }); },
  post(g, t) {
    part(g, tube(0.07, 0.09, 1.7, 8), DARK, 0, 0.85, 0); part(g, box(1.2, 0.5, 0.08), WOOD, 0, 1.45, 0.06); if (t.text) tag(g, t.text, 2.35);
    if (t.rock) { part(g, new THREE.DodecahedronGeometry(0.55), STONE, 1.1, 0.3, -0.6); part(g, new THREE.DodecahedronGeometry(0.28), STONE, 0.7, 0.14, 0.5); }
  },
  board(g, t) { for (const x of [-0.75, 0.75]) part(g, tube(0.07, 0.08, 2, 8), DARK, x, 1, 0); part(g, box(1.9, 1.1, 0.08), '#2f4a42', 0, 1.45, 0.03); part(g, box(2.05, 0.1, 0.14), WOOD, 0, 2.02, 0.03); if (t.text) tag(g, t.text, 2.9, 26, 0.6); },
  cart(g) { part(g, box(1.5, 0.5, 2), WOOD, 0, 0.8, 0); for (const [x, z] of [[-0.85, 0.6], [0.85, 0.6], [-0.85, -0.6], [0.85, -0.6]]) part(g, tube(0.42, 0.42, 0.12, 14), DARK, x, 0.42, z, { rot: [0, 0, Math.PI / 2] }); ['#c0483a', '#3f7fb8', '#48a060', '#e0b03a', '#8a5ab0'].forEach((c, i) => part(g, box(0.5, 0.14, 0.7), c, (i % 2) * 0.55 - 0.28, 1.13 + Math.floor(i / 2) * 0.15, (i % 3) * 0.4 - 0.4, { rot: [0, i * 0.4, 0] })); part(g, ball(0.09, 8), '#f2c62e', 0, 1.15, 1.1, { glow: 0.4 }); },
  tent(g) { part(g, cone(1.7, 2, 8), '#e8b45a', 0, 1.5, 0); part(g, tube(1.7, 1.7, 0.55, 8), '#c0483a', 0, 0.3, 0); part(g, box(0.8, 1, 0.1), '#4a2a18', 0, 0.55, 1.6); part(g, box(0.5, 0.1, 0.36), '#3f7fb8', 1.2, 0.08, 1.9, { rot: [0, 0.4, 0] }); part(g, box(0.5, 0.1, 0.36), '#48a060', -1.1, 0.08, 2, { rot: [0, -0.5, 0] }); tag(g, 'THE READING TENT', 3, 28); },
  prints(g, t) {      // six feet in a row; as many toes as the text says, as big as the text says
    const k = t.size || 1; for (let i = 0; i < 6; i++) { const x = (i % 2 ? 0.2 : -0.2) * k, z = i * 0.42 * k - 1; part(g, ball(0.1 * k, 8), '#5f7a96', x, 0.05, z, { scale: [1, 0.16, 1.1] }); for (let n = 0; n < t.toes; n++) { const a = (n - (t.toes - 1) / 2) * 0.62; part(g, ball(0.055 * k, 6), '#5f7a96', x + Math.sin(a) * 0.17 * k, 0.05, z + Math.cos(a) * 0.17 * k, { scale: [1, 0.2, 1.7], rot: [0, a, 0] }); } } g.rotation.y = 1.4;
  },
  sheep(g, t) { sheep(g, 0, 0, 1, false); sheep(g, 0.75, 0.35, 0.5, t.tag); if (t.rock) { part(g, new THREE.DodecahedronGeometry(1), STONE, -1.3, 0.5, -1); part(g, new THREE.DodecahedronGeometry(0.7), STONE, 0.1, 0.35, -1.4); } if (t.gift) tag(g, t.gift, 1.6, 26, 0.5); },
  heap(g) { part(g, ball(0.6), WHITE, 0, 0.1, 0, { scale: [1.2, 0.55, 0.9] }); part(g, ball(0.35), WHITE, 0.6, 0.06, 0.2, { scale: [1.1, 0.6, 1] }); },
  stone(g) { part(g, box(0.9, 1, 0.24), STONE, 0, 0.45, 0, { rot: [-0.14, 0, 0.05] }); for (let i = 0; i < 3; i++) part(g, box(0.6 - i * 0.1, 0.05, 0.02), '#5a554f', 0, 0.72 - i * 0.18, 0.17, { rot: [-0.14, 0, 0.05] }); },
  slab(g, t) { part(g, tube(0.8, 0.9, 0.3, 9), '#f0ecff', 0, 0.12, 0); if (t.gift) { part(g, tube(0.14, 0.14, 0.34, 10), '#cfe6ff', -0.3, 0.45, 0, { alpha: 0.6 }); part(g, box(0.3, 0.02, 0.22), WHITE, 0.05, 0.29, 0.3, { rot: [0, 0.3, 0] }); if (t.gift === 'lamp') { part(g, tube(0.05, 0.12, 0.3), '#b07a3c', 0.32, 0.42, 0); part(g, ball(0.13), '#ffe9a0', 0.32, 0.65, 0, { glow: 1.6 }); } else if (t.gift === 'pillow') part(g, ball(0.28), '#ffc2dc', 0.32, 0.38, 0, { scale: [1.2, 0.45, 0.9] }); else part(g, box(0.36, 0.1, 0.28), '#e0483a', 0.32, 0.33, 0, { rot: [0, 0.4, 0] }); } },
  paper(g) { part(g, box(0.5, 0.04, 0.36), DARK, 0, 0.1, 0, { rot: [0.1, 0.4, 0] }); part(g, box(0.44, 0.03, 0.3), WHITE, 0, 0.14, 0, { rot: [0.1, 0.4, 0] }); },
  bell(g) { for (const x of [-0.4, 0.4]) part(g, tube(0.05, 0.06, 1.3, 8), WOOD, x, 0.65, 0); part(g, box(1, 0.09, 0.1), WOOD, 0, 1.32, 0); part(g, tube(0.1, 0.25, 0.36, 12), '#e8b83a', 0, 1.02, 0, { glow: 0.2 }); part(g, ball(0.06, 8), DARK, 0, 0.82, 0); },
  lantern(g, t) { const y = t.up || 0.3, a = { glow: t.lit ? 1.5 : 0.05 }; part(g, tube(0.2, 0.28, 0.5, 8), t.lit ? '#ffb84a' : '#b89a78', 0, y, 0, a); part(g, tube(0.14, 0.2, 0.06, 8), '#c0483a', 0, y + 0.28, 0); if (!t.lit) g.rotation.z = 0.5; },
  pole(g, t) { part(g, tube(0.08, 0.1, 1.7, 8), t.tone, 0, 0.85, 0); part(g, box(0.62, 0.34, 0.04), t.tone, 0.34, 1.5, 0); part(g, ball(0.12, 8), WHITE, 0, 1.75, 0); },
  frogs(g) { frog(g, -0.5, 0.1, 1.1, '#3f9a48'); frog(g, 0.05, 0.3, 1.2, '#7ab82e'); frog(g, 0.55, 0.15, 0.75, '#a8d84a'); part(g, tube(0.16, 0.08, 0.26, 10), '#f2c62e', 0.55, 0.42, -0.25, { glow: 0.25 }); part(g, tube(0.2, 0.24, 0.26, 10), STONE, 0.55, 0.13, -0.25); },
  hole(g, t) { part(g, new THREE.TorusGeometry(0.75, 0.24, 7, 14), '#4a4340', 0, 0.08, 0, { rot: [Math.PI / 2, 0, 0] }); part(g, tube(0.65, 0.65, 0.05, 14), t.tone, 0, 0.06, 0, { glow: 0.8 }); },
  spring(g, t) {
    part(g, new THREE.TorusGeometry(1.1, 0.26, 7, 16), '#6a625c', 0, 0.08, 0, { rot: [Math.PI / 2, 0, 0] }); part(g, tube(1, 1, 0.05, 16), '#5ac8d8', 0, 0.08, 0, { glow: 0.25 }); for (let i = 0; i < 5; i++) part(g, cone(0.1, 0.42, 6), '#48a848', Math.sin(i * 1.3) * 1.25, 0.24, Math.cos(i * 1.3) * 1.25);
    if (t.tortoise) { part(g, ball(0.75), '#7a8a3a', 0, 0.2, -0.1, { scale: [1, 0.75, 1.1] }); part(g, ball(0.24), '#a8b060', 0, 0.3, 0.85); for (const e of [-0.1, 0.1]) part(g, box(0.09, 0.02, 0.02), DARK, e, 0.36, 1.06); } if (t.text) tag(g, t.text, 1.9, 26);
  },
  shard(g, t) { const k = t.big ? 1.7 : 1, c = t.tone || '#7ad8ff', o = { glow: 0.7 }; part(g, new THREE.OctahedronGeometry(0.3 * k), c, 0, 0.55 * k, 0, { ...o, scale: [0.7, 1.7, 0.7] }); part(g, new THREE.OctahedronGeometry(0.17 * k), c, 0.3 * k, 0.26 * k, 0.1, { ...o, scale: [0.7, 1.5, 0.7], rot: [0, 0, -0.4] }); part(g, new THREE.OctahedronGeometry(0.15 * k), c, -0.26 * k, 0.24 * k, 0.12, { ...o, scale: [0.7, 1.5, 0.7], rot: [0, 0, 0.4] }); },
  table(g) { part(g, tube(0.3, 0.42, 0.6, 8), STONE, 0, 0.3, 0); part(g, tube(0.95, 0.9, 0.14, 12), '#a8a0b8', 0, 0.66, 0); for (let i = 0; i < 4; i++) part(g, new THREE.OctahedronGeometry(0.12), '#7ad8ff', Math.cos(i * 1.57) * 0.55, 0.85, Math.sin(i * 1.57) * 0.55, { glow: 0.8 }); },
  robot(g, t) {
    part(g, box(0.75, 0.8, 0.55), '#e8eef4', 0, 0.8, 0); part(g, box(0.5, 0.4, 0.42), '#d0dae6', 0, 1.42, 0); for (const x of [-0.11, 0.11]) part(g, ball(0.055, 8), '#2a3a4a', x, 1.45, 0.22); part(g, tube(0.32, 0.36, 0.28, 12), '#4a5a6a', 0, 0.22, 0); part(g, box(0.42, 0.26, 0.03), '#1c3a4a', 0, 0.85, 0.29, { glow: 0.3 });
    part(g, ball(0.1), t.umbrella ? '#4ae06a' : '#3f8cff', 0, 1.7, 0, { glow: 1.8 }); part(g, tube(0.07, 0.07, 0.75, 8), '#a8b6c4', 0.52, 1.25, 0, { rot: [0, 0, -0.35] }); part(g, tube(0.07, 0.07, 0.6, 8), '#a8b6c4', -0.46, 0.75, 0, { rot: [0, 0, -0.12] });
    if (t.nest) { part(g, new THREE.TorusGeometry(0.2, 0.09, 6, 12), '#d8c49a', 0.62, 1.68, -0.05, { rot: [Math.PI / 2, 0, 0] }); for (const [a, b] of [[-0.07, 0.03], [0.07, 0.04], [0, -0.08]]) if (t.birds) { part(g, ball(0.09, 8), '#f2c62e', 0.62 + a, 1.76, b - 0.05); part(g, cone(0.03, 0.08, 6), '#e8762a', 0.62 + a, 1.78, b + 0.05, { rot: [Math.PI / 2, 0, 0] }); } else part(g, ball(0.075, 8), '#cfe8f4', 0.62 + a, 1.72, b - 0.05); }
    if (t.umbrella) { part(g, tube(0.025, 0.025, 1.1, 6), DARK, 0.95, 2, -0.05); part(g, cone(0.85, 0.42, 12), '#e0483a', 0.75, 2.6, -0.05); }
  },
  crate(g, t) { part(g, box(0.9, 0.75, t.tone === '#8ad8e8' ? 0.1 : 0.8), t.tone, 0, 0.4, 0, { rot: [0, 0.4, 0] }); },
  umbrella(g) { part(g, cone(0.7, 0.4, 12), '#e0483a', 0, 0.42, 0, { rot: [1.9, 0, 0.3] }); part(g, tube(0.025, 0.025, 1, 6), DARK, 0, 0.3, 0.4, { rot: [1.9, 0, 0.3] }); },
  box(g) { part(g, box(0.6, 0.4, 0.45), '#b07a3c', 0, 0.2, 0, { rot: [0, 0.3, 0] }); part(g, box(0.64, 0.1, 0.49), DARK, 0, 0.42, 0, { rot: [0, 0.3, 0] }); part(g, box(0.1, 0.12, 0.04), '#f2c62e', 0.07, 0.36, 0.24, { rot: [0, 0.3, 0], glow: 0.2 }); },
};
/** Things that lie flat follow the slope of the ground: on a hillside the footprints were half under the snow. */
const FLAT = new Set(['prints', 'plank', 'paper', 'hole', 'spring', 'heap', 'umbrella']), Y = new THREE.Vector3(0, 1, 0), UP = new THREE.Vector3(), TILT = new THREE.Quaternion();
export class OwnProps {
  constructor(scene) { this.root = new THREE.Group(); this.root.name = 'ownquest'; scene.add(this.root); this.key = ''; }
  /** list: landquests.props(); height(x, z): the floor there. */
  sync(land, list, height) {
    const key = land + JSON.stringify(list); if (key === this.key) return; this.clear(); this.key = key;
    for (const t of list) { const draw = DRAW[t.prop]; if (!draw) continue; const g = new THREE.Group(); g.name = 'own:' + t.id; draw(g, t); const [x, z] = t.at; g.position.set(x, height(x, z), z);
      if (FLAT.has(t.prop)) { UP.set((height(x - 1, z) - height(x + 1, z)) / 2, 1, (height(x, z - 1) - height(x, z + 1)) / 2).normalize(); g.quaternion.premultiply(TILT.setFromUnitVectors(Y, UP)); }
      this.root.add(g); }
  }
  clear() { this.key = ''; for (const g of this.root.children.splice(0)) { g.parent = null; g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } }
}
