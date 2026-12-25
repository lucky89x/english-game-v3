// The page side of make_icons.mjs: builds each thing with the game's own code and models and photographs it, always with the same light, outline and shadow.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ITEMS } from '../../src/core/rules.js';
import { lookOf } from '../../src/core/gearlooks.js';
import { buildGear, amuletMark, paintGear } from '../../src/game/gearlook.js';
import { stillWear, torso } from '../../src/game/gearwear.js';
import { shaped } from '../../src/game/carry.js';
import { GEAR_FILE } from '../../src/game/gear.js';
import { homeThings } from '../../src/world/interior.js';
import { HOME_FILE } from '../../src/core/house.js';
import { restyle } from '../../src/world/foliage.js';
import { FOOD } from './food.js';

const YARD_FILE = { flowers: 'yard_flowerbed_v01', veg_patch: 'prop_vegetable_garden_v01', fruit_tree: 'plants/tree_apple', bench: 'yard_bench_v01', mailbox: 'yard_mailbox_v01', garden_lamp: 'yard_garden_lamp_v01' };      // as main.js gives them to game/homes.js
const S = 512, OUT = 128, loader = new GLTFLoader(), cache = new Map();
export const load = (f) => { if (!cache.has(f)) cache.set(f, loader.loadAsync(`./assets/models/${f}.glb`)); return cache.get(f); };
const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(S, S, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
{ // a bright studio all round for metal and glass
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 p; void main(){ float t = p.y * 0.5 + 0.5; vec3 c = mix(vec3(0.42, 0.33, 0.27), vec3(1.0, 1.0, 1.02), smoothstep(0.25, 0.8, t)); c += 1.6 * smoothstep(0.86, 0.95, dot(p, normalize(vec3(-0.6, 0.7, 0.5)))); gl_FragColor = vec4(c, 1.0); }' }));
  s.add(dome); scene.environment = pm.fromScene(s, 0.02).texture; scene.environmentIntensity = 0.62;
}
const fill = new THREE.HemisphereLight(0xffffff, 0xd8b48c, 0.72); scene.add(fill);
const key = new THREE.DirectionalLight(0xfff1d8, 2.2); key.position.set(-2.2, 3.2, 3.0); scene.add(key);
const side = new THREE.DirectionalLight(0xbfd8ff, 0.9); side.position.set(3, 0.6, 1.2); scene.add(side);

const v = new THREE.Vector3();
/** The box of the thing as the camera sees it (every vertex counts: a sword on the diagonal has a thin box). */
function seen(root) {
  const b = new THREE.Box3(); root.updateMatrixWorld(true);
  root.traverseVisible((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); b.expandByPoint(v.applyMatrix4(o.matrixWorld)); } });
  return b;
}
/** view: rx, ry, rz of the thing before the camera, k: how much of the frame it fills. */
export function shoot(obj, { rx = 0.42, ry = -0.55, rz = 0, k = 1, outline = 9, out = OUT, twist = 0, lit = 1 } = {}) {
  const inner = new THREE.Group(), turn = new THREE.Group(), tilt = new THREE.Group(); inner.add(obj); inner.rotation.y = twist || ry; turn.add(inner); turn.rotation.x = rx; tilt.add(turn); tilt.rotation.z = rz; scene.add(tilt);
  const b = seen(tilt), c = b.getCenter(new THREE.Vector3()), pad = outline / S * 2 + 0.035, half = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 / k / (1 - pad), cam = new THREE.OrthographicCamera(c.x - half, c.x + half, c.y + half, c.y - half, 0.01, 100);
  cam.position.set(0, 0, b.max.z + 1); fill.intensity = 0.72 * lit; renderer.render(scene, cam); fill.intensity = 0.72; scene.remove(tilt);
  const mk = (w) => { const e = document.createElement('canvas'); e.width = e.height = w; const x = e.getContext('2d'); x.imageSmoothingQuality = 'high'; return [e, x]; };
  const [sil, sx] = mk(S); sx.drawImage(canvas, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#46260f'; sx.fillRect(0, 0, S, S);
  // a see-through thing (a flask, a tank) gets a full outline, not a grey haze
  const px = sx.getImageData(0, 0, S, S); for (let i = 3; i < px.data.length; i += 4) px.data[i] = px.data[i] > 24 ? 255 : 0; sx.putImageData(px, 0, 0);
  const [ring, gx] = mk(S); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; gx.drawImage(sil, Math.cos(a) * outline, Math.sin(a) * outline); }
  const [all, ax] = mk(S); ax.filter = 'blur(9px)'; ax.globalAlpha = 0.34; ax.drawImage(ring, 0, 9); ax.filter = 'none'; ax.globalAlpha = 0.92; ax.drawImage(ring, 0, 0); ax.globalAlpha = 1; ax.drawImage(canvas, 0, 0);
  const [mid, mx] = mk(out * 2); mx.drawImage(all, 0, 0, out * 2, out * 2); const [end, ex] = mk(out); ex.drawImage(mid, 0, 0, out, out);
  return end.toDataURL('image/png');
}

// ---------------------------------------------------------------- what each thing is, and from where it looks best
const still = (root) => { const g = new THREE.Group(); root.updateMatrixWorld(true); root.traverseVisible((o) => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.isSkinnedMesh ? new THREE.Matrix4() : o.matrixWorld); g.add(m); } }); return g; };      // skinned pieces in their bind pose
const TWIST = 0.42, RING = 2.5;
export async function gearOf(id) {
  const it = ITEMS[id], look = lookOf(id); if (it.slot === 'armor') { const o = stillWear(id); o.add(dummy()); return [o, { rx: 0.1, ry: /cloak/.test(id) ? -0.16 : -0.36, k: 1, lit: 1.0 }]; }
  const made = buildGear(id, { icon: true }); let o = made;
  if (!o) { const g = await load(GEAR_FILE[id]); o = new THREE.Group(); o.add(paintGear(still(g.scene), id)); const m = amuletMark(id); if (m) o.add(m); }
  if (it.slot === 'weapon') {
    const st = it.kind === 'staff', big = look && look.kind === 'greatblade'; if (!made && !st) o = shaped(o, id);      // a staff keeps its big head in the picture: at 56 pixels it is all one sees
    if (st && !made) cutShaft(o);
    return [o, { rx: 0, twist: st && !made ? RING : TWIST, rz: -Math.PI / 4, k: big ? 1.0 : st ? 0.97 : 0.85, lit: st ? 1.2 : 1.9 }];
  }
  if (/_amulet$/.test(id)) o.traverse((m) => { if (!m.isMesh) return; m.geometry = m.geometry.clone(); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.752 && p.getZ(i) > 0.13) p.setXYZ(i, p.getX(i) * 2.1, 0.752 + (p.getY(i) - 0.752) * 2.1, 0.17 + (p.getZ(i) - 0.17) * 2.1); });      // the stone of an amulet, the part that tells the four apart, is shown twice as big
  return [o, /_amulet$/.test(id) ? { rx: 0.1, ry: -0.25 } : { rx: 0, ry: -0.35, rz: 0.12, k: 0.98 }];
}
/** The lower half of a staff's shaft is left out of the picture: moves its vertices up. */
function cutShaft(root) { root.traverse((o) => { if (!o.isMesh) return; o.geometry = o.geometry.clone(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.6) p.setY(i, 0.6 + (p.getY(i) - 0.6) * 0.5); }); }

/** The tailor's dummy under the armours (the body they are cut for: game/gearwear.js BODY.dummy): without it the shoulder pieces hang in the air. */
function dummy() {
  const g = new THREE.Group(), T = torso('dummy'), m = new THREE.MeshStandardMaterial({ color: 0x8b8399, roughness: 0.95 }), P = [], I = [], R = 40, N = 18, add = (geo, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= R; i++) P.push(...T.at(i / R * Math.PI * 2, 0.47 + j / N * 0.33, -0.004));
  for (let j = 0; j < N; j++) for (let i = 0; i < R; i++) { const a = j * (R + 1) + i, b = a + R + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); t.setIndex(I); t.computeVertexNormals(); add(t, 0, 0, 0);
  add(new THREE.SphereGeometry(0.073, 24, 12).scale(1, 0.62, 0.84), 0, 0.797, 0); add(new THREE.CylinderGeometry(0.036, 0.044, 0.08, 20), 0, 0.86, 0); add(new THREE.CylinderGeometry(0.046, 0.046, 0.016, 20), 0, 0.905, 0);
  for (const s of [-1, 1]) add(new THREE.CapsuleGeometry(0.038, 0.09, 6, 18), s * 0.135, 0.745, 0, s * 0.75);
  return g;
}

const FLAT = { rug: 1, gm_carpet: 1 }, WALL = { clock: 1, picture: 1, gm_dreampainting: 1, chalkboard: 1, tv: 1 };
const TURN = { wardrobe: -Math.PI / 2, mirror: -Math.PI / 2, sofa: Math.PI / 2, violin: 2.3, fruit_tree: 3.1, armchair: -Math.PI / 2, fridge: Math.PI, stove: Math.PI, counter: Math.PI };
export async function furnitureOf(id) {
  const yard = YARD_FILE[id], file = HOME_FILE[id], g = new THREE.Group();
  if (yard) { const o = (await load(yard)).scene.clone(true); restyle(yard.replace('plants/', ''), o); g.add(o); }
  else { const scenes = {}; if (file) scenes[file] = (await load(file + '_v01')).scene; homeThings(g, [id], [], (f) => (scenes[f] ? scenes[f].clone(true) : null), 3); }
  const lights = []; g.traverse((o) => { if (o.isLight) lights.push(o); }); lights.forEach((l) => l.removeFromParent());
  if (/^sv_/.test(id)) { const legs = []; g.traverse((o) => { if (o.isMesh && o.material.name === 'wood') legs.push(o); }); legs.forEach((o) => o.removeFromParent()); }      // the souvenir itself, without the little table it stands on
  g.traverse((o) => { if (o.isMesh && /mirror/.test(o.material.name)) { o.material = o.material.clone(); o.material.metalness = 0; o.material.color.set(0xc4e8f8); } });      // a mirror of metal photographs grey
  const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), mid = new THREE.Group(), back = new THREE.Group(); g.position.sub(c); mid.add(g); mid.rotation.y = TURN[id] || 0; back.add(mid);
  return [back, FLAT[id] ? { rx: 0.95, ry: -0.5 } : id === 'flowers' ? { rx: 0.62, ry: -0.85 } : id === 'beanbag' ? { rx: 0.3, ry: -0.45 } : WALL[id] ? { rx: 0.08, ry: -0.3 } : { rx: 0.36, ry: -0.55 }];
}
export async function foodOf(id) { const f = FOOD[id]; const [o, view = {}] = await f(load); return [o, { rx: 0.3, ry: -0.4, ...view }]; }
export async function picture(id) {
  const it = ITEMS[id === 'trophy_boss' ? 'trophy_boss1' : id], [o, view] = FOOD[id] ? await foodOf(id) : ['weapon', 'armor', 'charm'].includes(it.slot) ? await gearOf(id) : await furnitureOf(id === 'trophy_boss' ? 'trophy_boss1' : id);
  return shoot(o, view);
}
export { THREE, renderer, scene };
