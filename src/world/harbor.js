// Sunny Harbor scenery (Map 2): the open sea, wooden piers, a striped lighthouse with a turning beam, a big sailing
// ship at anchor, the fish market, palm trees and umbrellas on the beach, and three shop buildings with signs. Simple
// shapes merged with bake(); models from files where the village already has them (houses, boats).
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { PIERS, HARBOR } from '../core/regions/harbor.js';
import { ISLET, stairLine } from '../core/regions/islet.js';
import { inPoly, polyDist } from '../core/regionkit.js';
import { waterMaterial, bake, label } from './common.js';
import { hangSign } from './village.js';
import { campStall } from './stall.js';

const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const mesh = (g, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };

function piers(g) {
  const plank = M(0xb98a52), dark = M(0x6b4024);
  for (const p of PIERS) {
    for (let x = p.x0 - 2; x < p.x1 + 1; x += 0.55) mesh(g, new THREE.BoxGeometry(0.5, 0.12, p.half * 2 + 0.3), (Math.round(x * 2) % 3) ? plank : M(0xa87a46), x, 0.16, p.z);
    for (let x = p.x0; x <= p.x1; x += 4) for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.16, 0.18, 3.2, 7), dark, x, -1.2, p.z + s * (p.half + 0.1));
    for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(p.x1 - p.x0 + 2, 0.1, 0.1), dark, (p.x0 + p.x1) / 2, 0.85, p.z + s * (p.half + 0.1));      // rails
    for (let x = p.x0; x <= p.x1; x += 4) for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.1, 0.75, 0.1), dark, x, 0.55, p.z + s * (p.half + 0.1));
  }
}
const tint = (m, f) => m.traverse((c) => { if (c.isMesh) f(c); });
/** Lighthouse on its rocky islet (29/11: Tripo D1, before that a Blender tower) with the turning beam kept from the code version (the lamp sits near the top of the tower). */
async function lighthouse(add, loadModel, shadowed) {
  const { x, z } = HARBOR.lighthouse, y = L.groundHeight(x, z) - 0.2, g = new THREE.Group();
  let m = null, top = 12.2 * 1.6, ax = 0, az = 0; try { m = shadowed(await loadModel('lighthouse_isle_v01')); m.scale.setScalar(1.125); top = 14.8; ax = 0.75; az = -0.5; } catch { try { m = shadowed(await loadModel('harbor_lighthouse_v01')); m.scale.setScalar(1.6); } catch { /* the beam alone */ } }      // the islet model is 16 m tall: 18 m in the harbor, lamp at ~80 % of it; (22/12) ax, az: the middle of its lamp room, so the beam leaves through the glass
  if (m) { m.position.set(x, y, z); g.add(m); }
  const lampY = y + top;
  const lx = x + ax, lz = z + az, lamp = mesh(g, new THREE.SphereGeometry(0.01, 4, 3), M(0xfff2b0, 0.3, { emissive: 0xffd060, emissiveIntensity: 2.4 }), lx, lampY, lz);
  const pivot = new THREE.Group(); pivot.position.set(lx, lampY, lz); g.add(pivot);
  // (30/12) the light thins out on its way: one flat even cone read at night as a sheet of paper across the screen
  const geo = new THREE.ConeGeometry(5, 50, 20, 5, true); geo.translate(0, -25, 0); geo.rotateZ(Math.PI / 2);      // apex at the lamp, opening along +x
  const pos = geo.attributes.position, rgba = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) rgba.set([1, 1, 1, Math.max(0, 1 - pos.getX(i) / 50) ** 1.6], i * 4);
  geo.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
  const beam = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xfff2b0, vertexColors: true, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }));
  beam.rotation.z = -Math.atan2(lampY - L.WATER_LEVEL, 50) - 0.02; pivot.add(beam);      // tilted so the far end lands on the water
  g.userData.update = (t) => { pivot.rotation.y = t * 0.45; lamp.material.emissiveIntensity = 2.2 + Math.sin(t * 3) * 0.3; };
  add(g);
}
/** (22/12, turn 137) What the lighthouse rock needed to be climbed and to stand on its hill: two more steps from the sand to the red stairs
 *  (the model's lowest tread hangs 60 cm up), a few planks from the boardwalk to them, boulders packed under the overhanging north and east
 *  side (the model's flat underside floated up to 4 m above the slope), and the telescope on the grass top. One baked mesh. */
function islet(add) {
  const g = new THREE.Group(), rnd = L.mulberry32(22127), gh = (x, z) => L.groundHeight(x, z), wood = [M(0xb5522c), M(0xa84a28)], v = new THREE.Vector3();
  for (let k = 0; k < 2; k++) {      // the stairs go on down to the sand, each step a little wider
    const x = 32.36 - k * 0.09, z = -32.36 + k * 0.36, top = stairLine(x, z).y + 0.02, s = mesh(g, new THREE.BoxGeometry(1.95 + k * 0.22, 0.5, 0.44), wood[k % 2], x, top - 0.25, z); s.rotation.y = -0.245;
  }
  const way = [[26.4, -33.9], [27.4, -32.8], [28.8, -31.9], [30.4, -31.3], [31.7, -31.0]], plank = [M(0x9a6b3e), M(0x8a5d34)]; let left = 0, n = 0;
  for (let i = 1; i < way.length; i++) {
    const [ax, az] = way[i - 1], [bx, bz] = way[i], len = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az);
    for (let rise = 0; left < len; left += 0.62 / Math.hypot(1, rise)) { const x = ax + (bx - ax) * left / len, z = az + (bz - az) * left / len, e = 0.3; rise = (gh(x + Math.sin(yaw) * e, z + Math.cos(yaw) * e) - gh(x - Math.sin(yaw) * e, z - Math.cos(yaw) * e)) / (2 * e); const p = mesh(g, new THREE.BoxGeometry(1.5 + rnd() * 0.2, 0.08, 0.34), plank[n++ % 2], x, gh(x, z) + 0.05, z); p.rotation.order = 'YXZ'; p.rotation.y = yaw + (rnd() - 0.5) * 0.12; p.rotation.x = -Math.atan(rise); }
    left -= len;
  }
  // the boulders: warm stone on the sunny east side, blue-grey on the others, as the model has them; big ones with a few small ones at their feet
  const warm = [M(0xb9a693, 0.95), M(0xa89a8c, 0.95), M(0x9a9088, 0.95)], cold = [M(0x77757a, 0.95), M(0x686b76, 0.95), M(0x858083, 0.95)], cx = 34.3, cz = -40.8, w = new THREE.Vector3();
  const boulder = (x, y, z, r, tall) => {
    const geo = new THREE.IcosahedronGeometry(1, r > 0.7 ? 2 : 1), p = geo.attributes.position, sx = rnd() * 9, turn = rnd() * 6.28, list = x > 37.5 - rnd() * 2 ? warm : cold;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.88 + 0.13 * Math.sin(v.x * 2.6 + sx) * Math.cos(v.y * 2.2 + v.z * 1.9 + sx) + 0.05 * Math.sin(v.y * 6 + v.x * 5 + sx); p.setXYZ(i, v.x * k * r, v.y * k * tall, v.z * k * r); }
    geo.computeVertexNormals(); const nor = geo.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); w.fromBufferAttribute(nor, i).multiplyScalar(0.7).add(v.set(v.x / r, v.y / tall, v.z / r).normalize()).normalize(); nor.setXYZ(i, w.x, w.y, w.z); }      // rounded like the rocks of the model
    mesh(g, geo, list[Math.floor(rnd() * 3)], x, y, z).rotation.y = turn;
  };
  const F = ISLET.foot; let walk = 0.7;
  for (let i = 0; i < F.length; i++) {
    const [ax, az] = F[i], [bx, bz] = F[(i + 1) % F.length], len = Math.hypot(bx - ax, bz - az);
    for (; walk < len; walk += 1.35 + rnd() * 0.7) {
      const ex = ax + (bx - ax) * walk / len, ez = az + (bz - az) * walk / len, d = Math.hypot(cx - ex, cz - ez), r = 1.0 + rnd() * 0.65;
      if (inPoly(ISLET.deck, ex, ez) || polyDist(ISLET.deck, ex, ez) < 0.6 && ez > -36) continue;      // not on the stairs
      const at = (k) => [ex + (cx - ex) / d * k, ez + (cz - ez) / d * k], [x, z] = at(r * 0.92), low = gh(x, z), gap = 9.2 - low; if (gap < 0.45) continue;
      const m = Math.max(1, Math.round(gap / 1.55)); for (let k = 0; k < m; k++) { const q = r * (1.05 - rnd() * 0.3), [px, pz] = at(r * (0.85 + rnd() * 0.35)); boulder(px, low + (k + 0.38 + rnd() * 0.12) * gap / m, pz, q, Math.max(0.7, gap / m * 0.72)); }
      if (gap > 1.2 && rnd() < 0.6) { const q = 0.32 + rnd() * 0.22, [sx, sz] = at(q * 0.8); boulder(sx, gh(sx, sz) + q * 0.12, sz, q, q * 0.8); }
    }
    walk -= len;
  }
  mesh(g, new THREE.CylinderGeometry(5.4, 5.6, 5.4, 20), cold[1], cx, 6.4, cz);      // the dark heart of the rock, seen only between the boulders
  { const [x, z] = HARBOR.lookout.glass, y = L.walkHeight(x, z), t = new THREE.Group(), brass = M(0xd9a441, 0.35), dark = M(0x4a3222), ship = HARBOR.ship; t.position.set(x, y, z); t.rotation.y = Math.atan2(ship.x - x, ship.z - z);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5, l = mesh(t, new THREE.CylinderGeometry(0.03, 0.045, 1.02, 6), dark, Math.sin(a) * 0.17, 0.5, Math.cos(a) * 0.17); l.rotation.set(-Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34, 'XYZ'); }
    const tube = new THREE.Group(); tube.position.y = 1.1; tube.rotation.x = Math.PI / 2 + 0.1; t.add(tube);
    mesh(tube, new THREE.CylinderGeometry(0.12, 0.1, 0.5, 12), brass, 0, 0.3, 0); mesh(tube, new THREE.CylinderGeometry(0.08, 0.075, 0.4, 12), M(0xb5452c, 0.5), 0, -0.1, 0); mesh(tube, new THREE.CylinderGeometry(0.095, 0.095, 0.06, 12), brass, 0, -0.32, 0); mesh(tube, new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), brass, 0, 0.56, 0);
    g.add(t); }
  add(bake(g));
}
/** The big Blender cargo ship at anchor off the main pier (hull lies along z, bottom 2 m under the deck line). */
async function ship(add, loadModel, shadowed) {
  const { x, z } = HARBOR.ship; let m = null;
  try { m = shadowed(await loadModel('harbor_cargo_ship_v01')); } catch { return; }
  const g = new THREE.Group(); m.position.y = L.WATER_LEVEL + 0.9; g.add(m); g.position.set(x, 0, z); g.rotation.y = 0.06;
  g.userData.update = (t) => { g.rotation.z = Math.sin(t * 0.6) * 0.01; g.position.y = Math.sin(t * 0.8) * 0.06; };
  add(g);
}
export function palm(still, x, z, k) {
  const y = L.groundHeight(x, z), trunk = M(0x9a7044), leaf = M(k % 2 ? 0x3f9a3a : 0x52b04a, 0.8, { side: THREE.DoubleSide });
  let px = x, py = y, lean = 0.12 + (k % 3) * 0.05, dir = k * 1.7;
  for (let i = 0; i < 7; i++) { const s = mesh(still, new THREE.CylinderGeometry(0.17 - i * 0.01, 0.2 - i * 0.01, 0.75, 7), trunk, px, py + 0.37, z + (px - x) * 0.2); s.rotation.z = -lean * i * 0.3; px += Math.cos(dir) * lean * 0.6; py += 0.72; }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, f = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4), leaf); f.scale.set(1.6, 0.12, 0.42); f.position.set(px + Math.cos(a) * 1.3, py - 0.25, z + (px - x) * 0.2 + Math.sin(a) * 1.3); f.rotation.y = -a; f.rotation.z = -0.35; still.add(f); }
  for (let i = 0; i < 3; i++) mesh(still, new THREE.SphereGeometry(0.17, 8, 6), M(0x6a4a24), px + Math.cos(i * 2) * 0.25, py - 0.35, z + (px - x) * 0.2 + Math.sin(i * 2) * 0.25);
}
function umbrella(still, x, z, col) {
  const y = L.groundHeight(x, z);
  mesh(still, new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), M(0xf0f0f0), x, y + 1.15, z);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.55, 8, 1, true, i * Math.PI / 4, Math.PI / 4), M(i % 2 ? col : 0xffffff, 0.8, { side: THREE.DoubleSide })); c.position.set(x, y + 2.35, z); still.add(c); }
  mesh(still, new THREE.BoxGeometry(0.8, 0.04, 1.8), M(col, 0.9), x + 1.2, y + 0.04, z + 0.4);      // towel
}


/** Blender props: container yard + quay crane, pier furniture, mannequins at the boutique door, fish nets. */
async function props(add, loadModel, shadowed) {
  const got = {}, get = async (k) => { if (!(k in got)) { try { got[k] = await loadModel(/_v0\d$/.test(k) ? `harbor_${k}` : `harbor_${k}_v01`); } catch { got[k] = null; } } return got[k]; };
  const put = async (k, x, z, rot = 0, y = null, scale = 1, keep = null) => {
    const src = await get(k); if (!src) return null; const m = shadowed(src.clone(true));
    if (keep) m.children.forEach((c) => { if (c.name && c.name.startsWith('mannequin') && c.name !== keep) c.visible = false; });
    m.position.set(x, y ?? L.groundHeight(x, z), z); m.rotation.y = rot; m.scale.setScalar(scale); add(m); return m;
  };
  const gh = (x, z) => L.groundHeight(x, z), Y = HARBOR.yard;
  // container yard: two rows, two high in places
  const cols = ['red', 'blue', 'green', 'orange'];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = Y.x - 3 + c * 6.4, z = Y.z - 1.4 + r * 2.9, base = gh(x, z);
    await put(`container_${cols[(r * 3 + c) % 4]}`, x, z, 0, base);
    if ((r + c) % 2 === 0) await put(`container_${cols[(r * 3 + c + 2) % 4]}`, x, z, 0, base + 2.6);
  }
  await put('container_blue', Y.x + 4, Y.z + 6.2, 0.25, gh(Y.x + 4, Y.z + 6.2));
  await put('crane', HARBOR.crane.x, HARBOR.crane.z, 0, gh(HARBOR.crane.x, HARBOR.crane.z), 0.45);
  // main pier: benches, lamps, bollards, crates (the pier deck top is y 0.22)
  for (const [x, z, r] of [[22, 0.75, 0], [31, 0.75, 0], [27, 3.25, Math.PI]]) await put('pier_bench', x, z, r, 0.22);
  for (const [x, z] of [[16, 4.05], [28, 4.05], [40, 4.05], [22, -0.05], [34, -0.05]]) await put('lamp_v02', x, z, 0, 0.22);      // (06/12) Tripo H9
  for (const [x, z] of [[47, 0.15], [47, 3.85], [14, 0.15], [14, 3.85]]) await put('bollard', x, z, 0, 0.22);
  for (const [x, z, r] of [[18.5, 3.2, Math.PI], [36, 3.2, Math.PI]]) await put('crates_v02', x, z, r, 0.22);      // (06/12) Tripo H8
  // fishing pier: nets, bench and a bollard
  await put('fish_net', 24, 29.3, Math.PI, 0.22); await put('pier_bench', 30, 26.9, 0, 0.22); await put('bollard', 35, 29.2, 0, 0.22);
  await put('crate_stack', 18, 26.9, 0, 0.22, 0.8);
  // two mannequins flanking the boutique door (dress and coat), and a rack beside them
  const bd = HARBOR.boutique.door;
  await put('mannequin', bd[0] + 0.2, bd[1] - 3.4, Math.PI / 2, gh(bd[0], bd[1] - 3.4), 1, 'mannequin_dress');
  await put('mannequin', bd[0] + 0.2, bd[1] + 3.4, Math.PI / 2, gh(bd[0], bd[1] + 3.4), 1, 'mannequin_coat');
}

/** (05/12, lượt 100) "the square is just sand with two boardwalks crossing": a round paved plaza with a compass rose,
 *  an anchor on a fountain in the middle, benches, flower tubs and lamps round the rim. One baked group + the paving disc. */
const PLAZA_R = 6.6;
async function plaza(add, loadModel, shadowed) {
  const S = HARBOR.square, gh = (x, z) => L.groundHeight(x, z), g = new THREE.Group();
  // paving: a disc that follows the ground; each triangle coloured by where it lies (rim band, compass rose, stone rings)
  let geo = new THREE.RingGeometry(0.02, PLAZA_R, 96, 30); geo.rotateX(-Math.PI / 2); geo = geo.toNonIndexed(); geo.deleteAttribute('uv');
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), q = Math.PI / 8;
  const tone = (r, a) => {
    if (r > PLAZA_R - 0.45) return 0x8f8374;
    if (r > PLAZA_R - 0.8) return 0xeadfc8;
    const d1 = Math.abs(((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4), main = Math.PI / 4 - d1, diag = d1;      // angle to the nearest N/E/S/W point and to the nearest diagonal
    const rMain = 4.7 - main * 3.7 / q, rDiag = 3.1 - diag * 2.1 / q;
    if (r < Math.max(1, rMain) && main < q) return Math.sin(a * 4) > 0 ? 0x2f5f9e : 0xf3ecd9;      // the four long points, half blue half white
    if (r < Math.max(1, rDiag) && diag < q) return Math.sin(a * 4) < 0 ? 0xd2a54a : 0x9b7433;       // the four short gold points
    if (r > 4.85 && r < 5.1) return 0x2f5f9e;                                                         // a blue ring round the rose
    const ring = Math.floor(r / 0.75), seg = Math.floor((a + Math.PI) / (Math.PI * 2) * (12 + ring * 6));
    return [0xd9cdb3, 0xcbbd9f, 0xe2d6bd][(ring + seg) % 3];
  };
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    c.setHex(tone(Math.hypot(cx, cz), Math.atan2(cz, cx)));
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  for (let i = 0; i < pos.count; i++) { const x = S.x + pos.getX(i), z = S.z + pos.getZ(i); pos.setXYZ(i, x, gh(x, z) + 0.09, z); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const paving = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); paving.receiveShadow = true; add(paving);
  // the fountain: a stone basin with water, a pedestal and a big bronze anchor on it
  let base = 0; for (let k = 0; k < 8; k++) base += gh(S.x + 2 * Math.cos(k * 0.785), S.z + 2 * Math.sin(k * 0.785)) / 8;
  const stone = M(0xcfc6b6), dark = M(0x9d9282), bronze = M(0xb57a3a, 0.45, { metalness: 0.25 });
  mesh(g, new THREE.CylinderGeometry(2.1, 2.25, 0.95, 40), stone, S.x, base + 0.08, S.z);
  mesh(g, new THREE.TorusGeometry(2.05, 0.16, 8, 40), dark, S.x, base + 0.56, S.z).rotation.x = Math.PI / 2;
  mesh(g, new THREE.CylinderGeometry(1.92, 1.92, 0.06, 40), M(0x3d90c8, 0.2, { metalness: 0.1 }), S.x, base + 0.53, S.z);
  mesh(g, new THREE.CylinderGeometry(0.55, 0.7, 1.5, 16), stone, S.x, base + 1.2, S.z);
  mesh(g, new THREE.CylinderGeometry(0.75, 0.75, 0.16, 16), dark, S.x, base + 2.0, S.z);
  const a0 = base + 2.08;      // the anchor stands on the pedestal, facing the pier (east)
  mesh(g, new THREE.CylinderGeometry(0.12, 0.12, 2.3, 10), bronze, S.x, a0 + 1.25, S.z);                                  // shank
  mesh(g, new THREE.BoxGeometry(0.16, 0.16, 1.4), bronze, S.x, a0 + 2.05, S.z);                                            // stock
  mesh(g, new THREE.TorusGeometry(0.26, 0.07, 8, 20), bronze, S.x, a0 + 2.55, S.z).rotation.y = Math.PI / 2;              // ring
  mesh(g, new THREE.TorusGeometry(0.8, 0.12, 8, 24, Math.PI), bronze, S.x, a0 + 0.95, S.z).rotation.set(Math.PI, Math.PI / 2, 0);      // arms
  for (const s of [-1, 1]) { const f = mesh(g, new THREE.ConeGeometry(0.24, 0.5, 4), bronze, S.x, a0 + 1.12, S.z + s * 0.8); f.rotation.x = s * 0.5; }      // flukes
  // round the rim, away from the boardwalks into the square: benches facing the anchor, flower tubs, lamps
  const at = (deg, r) => { const a = deg * Math.PI / 180; return [S.x + r * Math.cos(a), S.z + r * Math.sin(a)]; };
  const pot = M(0xc0663a), soil = M(0x5a3b22), leaf = M(0x4f9a3c), flowers = [0xf25c7a, 0xffd23f, 0xffffff, 0xb05cf2];
  [22, 68, -22, -68, 140, -140].forEach((deg, k) => {
    const [x, z] = at(deg, 5.9), y = gh(x, z) + 0.09;
    mesh(g, new THREE.CylinderGeometry(0.55, 0.42, 0.55, 12), pot, x, y + 0.27, z); mesh(g, new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12), soil, x, y + 0.53, z);
    mesh(g, new THREE.IcosahedronGeometry(0.48, 0), leaf, x, y + 0.78, z).scale.set(1, 0.7, 1);
    for (let j = 0; j < 5; j++) { const b = j * 1.26 + k; mesh(g, new THREE.IcosahedronGeometry(0.11, 0), M(flowers[(j + k) % 4], 0.7), x + 0.33 * Math.cos(b), y + 0.92 + (j % 2) * 0.08, z + 0.33 * Math.sin(b)); }
  });
  add(bake(g));
  try {
    const bench = await loadModel('harbor_pier_bench_v01');
    for (const deg of [45, 90, -45, 160, -160]) { const [x, z] = at(deg, 4.9), m = shadowed(bench.clone(true)); m.position.set(x, gh(x, z) + 0.09, z); m.rotation.y = Math.atan2(S.x - x, S.z - z) + Math.PI; add(m); }
  } catch { /* no bench file: the tubs are enough */ }
  try {
    const lamp = await loadModel('harbor_lamp_post_v01');
    for (const deg of [34, -34, 150, -150]) { const [x, z] = at(deg, 6.2), m = shadowed(lamp.clone(true)); m.position.set(x, gh(x, z) + 0.09, z); add(m); }
  } catch { /* no lamp file */ }
}

export async function harborExtras(add, loadModel, shadowed) {
  // the open sea: one big water sheet; the land hides it where the ground is higher
  const seaGeo = new THREE.PlaneGeometry(1000, 1000, 1, 1); seaGeo.rotateX(-Math.PI / 2);      // the sea closes round the whole island and runs to the horizon
  const sea = new THREE.Mesh(seaGeo, waterMaterial(false)); sea.position.set(0, L.WATER_LEVEL, 0); add(sea);
  const still = new THREE.Group(); piers(still);
  // the three shops with mini games: boutique (fashion), café (cooking), salon (beauty)
  const place = async (name, x, z, rot, tint) => { const m = shadowed(await loadModel(name)); m.position.set(x, L.groundHeight(x, z) - 0.05, z); m.rotation.y = rot; m.scale.setScalar(1.3); if (tint) m.traverse((c) => { if (c.isMesh) { c.material = c.material.clone(); c.material.color.multiply(new THREE.Color(...tint)); } }); add(m); return m; };
  const B = HARBOR;
  const house = async (name, spot, rot) => { try { const m = shadowed(await loadModel(name)); m.position.set(spot.x, L.groundHeight(spot.x, spot.z) - 0.05, spot.z); m.rotation.y = rot; m.scale.setScalar(1.12); add(m); } catch { /* keep the shop door sign alone */ } };
  await house('harbor_house_boutique_v01', B.boutique, Math.PI / 2);
  await house('harbor_house_cafe_v01', B.cafe, Math.PI / 2);
  await house('harbor_house_salon_v01', B.salon, 0);
  const gh = (x, z) => L.groundHeight(x, z);
  still.add(hangSign('STYLE BOUTIQUE', 'Clothes · Shoes · Hats', B.boutique.door[0] - 0.3, gh(...B.boutique.door) + 4.9, B.boutique.door[1], Math.PI / 2));
  still.add(hangSign('SEASIDE CAFÉ', 'Cakes · Drinks · Ice cream', B.cafe.door[0] - 0.3, gh(...B.cafe.door) + 4.7, B.cafe.door[1], Math.PI / 2));
  still.add(hangSign('BEAUTY SALON', 'Hair · Nails · Make-up', B.salon.door[0], gh(...B.salon.door) + 4.7, B.salon.door[1] - 0.3, 0));
  // fish market: two stalls with blue awnings
  for (const sx of [-1, 5]) add(campStall(sx, gh(sx, 18), 18, Math.PI, 0x2f6fd0));
  { const n = label('🐟 Fish Market', { size: 28, scale: 0.8 }); n.position.set(2, gh(2, 18) + 3.4, 18); add(n); }
  { const sx = B.shop.x, sz = B.shop.z; add(campStall(sx, gh(sx, sz), sz, Math.PI / 2 + 0.3)); const n = label("🌿 Willow's Harbour Stall", { size: 28, scale: 0.8 }); n.position.set(sx, gh(sx, sz) + 3.4, sz); add(n); }      // the Map 2 gear counter
  { const n = label('⛵ Boat to Treasure Isle', { size: 26, scale: 0.75 }); n.position.set(B.isle.x, L.WATER_LEVEL + 3.2, B.isle.z + 2.6); add(n); }
  // boats at the fishing pier
  for (const [bx, bz, r] of [[22, 31.2, 0.2], [30, 24.8, -0.3], [44, 5.6, 1.6]]) { try { const b = shadowed(await loadModel('prop_boat_v01')); b.position.set(bx, L.WATER_LEVEL - 0.25, bz); b.rotation.y = r; b.scale.setScalar(1.2); add(b); } catch { /* no boat model: the piers are enough */ } }
  // palms and umbrellas on the beach, crates and barrels on the main pier
  const palmSpots = [];
  [[10, 34], [16, 46], [4, 42], [14, 22], [-2, 30], [20, 52], [-6, -8], [-18, 22], [-4, 24], [10, -14], [-22, -14], [-26, 4], [-14, 36], [-2, 50], [-18, 46], [-8, -34], [4, -40], [-26, -36], [-34, 30], [22, 40]]
    .filter(([x, z]) => L.walkable(x, z, 1.0) && L.pathDistance(x, z) > 3.2 && !L.inWater(x, z)).forEach(([x, z], k) => palmSpots.push([x, z, k]));      // palms instead of forest
  [[10, 40, 0xe2483e], [15, 34, 0x2f6fd0], [6, 47, 0xffb020], [18, 44, 0x2e9a5a]].forEach(([x, z, c]) => umbrella(still, x, z, c));
  for (const [x, z] of [[22, 0.5], [38, 0.6]]) mesh(still, new THREE.CylinderGeometry(0.4, 0.4, 0.95, 12), M(0x7a4a24), x, 0.7, z);
  // (30/11) "the palms look cut into pieces": the two smooth Blender palms of Treasure Isle; the code palm only if their files are missing
  const palms = []; for (const f of ['harbor_palm_v02', 'isle_palm_v01', 'isle_palm_v02']) { try { palms.push(await loadModel(f)); } catch { /* fall back below */ } }
  for (const [x, z, k] of palmSpots) {
    if (!palms.length) { palm(still, x, z, k); continue; }
    const m = shadowed(palms[k % palms.length].clone(true)); m.position.set(x, L.groundHeight(x, z) - 0.05, z); m.rotation.y = k * 1.9; m.scale.setScalar(0.85 + (k % 3) * 0.12); add(m);
  }
  add(bake(still));
  await props(add, loadModel, shadowed);
  await lighthouse(add, loadModel, shadowed); islet(add); await ship(add, loadModel, shadowed);
  // (06/12, turn 111) Tripo H6 shell piles and H7 rowboats pulled up on the sand, beside some of the palms
  try { const sh = await loadModel('harbor_shells_v01'), rb = await loadModel('harbor_rowboat_v02');
    palmSpots.forEach(([x, z, k]) => { if (k % 3 === 0) { const s = shadowed(sh.clone(true)), a = k * 2.3; s.position.set(x + Math.sin(a) * 1.6, L.groundHeight(x, z) + 0.02, z + Math.cos(a) * 1.6); s.rotation.y = k; add(s); }
      if (k % 7 === 3) { const b = shadowed(rb.clone(true)), a = k * 1.3; b.position.set(x + Math.sin(a) * 2.6, L.groundHeight(x, z), z + Math.cos(a) * 2.6); b.rotation.y = k * 0.9; add(b); } });
  } catch (e) { /* the code shells below are enough */ }
  add(shells()); add(fishSchools());      // (29/11) "shells on the sand, more fish in the sea"
  await plaza(add, loadModel, shadowed);
  const sq = label('HARBOUR SQUARE', { size: 30, scale: 0.9 }); sq.position.set(B.square.x, gh(B.square.x, B.square.z) + 5.6, B.square.z); add(sq);
}

/** (29/11) Shells and starfish lying on the beach all along the shore (one instanced mesh each, a few hundred). */
function shells() {
  const g = new THREE.Group(), rnd = L.mulberry32(29113), spots = [];
  for (let k = 0; spots.length < 260 && k < 6000; k++) { const z = -80 + rnd() * 160, x = 4 + rnd() * 30; const h = L.groundHeight(x, z); if (h > L.WATER_LEVEL + 0.04 && h < 0.7 && x > 10 && !L.solidsNear(x, z).some((s) => Math.hypot(x - s.x, z - s.z) < s.r)) spots.push([x, z, rnd(), rnd()]); }
  const shellGeo = new THREE.ConeGeometry(0.11, 0.07, 9, 1, false); shellGeo.rotateX(Math.PI / 2); shellGeo.scale(1, 1, 0.55);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.05 : 0.14; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } star.closePath();
  const starGeo = new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false }); starGeo.rotateX(-Math.PI / 2);
  const sh = spots.filter((s) => s[2] > 0.25), st = spots.filter((s) => s[2] <= 0.25), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  const put = (geo, list, cols, y) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.7 }), list.length); list.forEach(([x, z, a, b], i) => { q.setFromEuler(e.set(0, b * 6.28, 0)); m4.compose(new THREE.Vector3(x, L.groundHeight(x, z) + y, z), q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.8 + a * 0.6)); im.setMatrixAt(i, m4); im.setColorAt(i, col.setHex(cols[Math.floor(b * cols.length)])); }); im.receiveShadow = true; g.add(im); };
  put(shellGeo, sh, [0xfff1e6, 0xffc9b8, 0xf6d9a8, 0xe8b4d0, 0xffffff], 0.03); put(starGeo, st, [0xff8a4a, 0xff6f8a, 0xf2b03a], 0.02);
  return g;
}
/** (29/11) Little fish swimming in loops under the water by the piers and along the coast: nine schools, eight fish each. */
function fishSchools() {
  const body = new THREE.SphereGeometry(0.16, 8, 6); body.scale(1, 0.55, 2.1); const tail = new THREE.ConeGeometry(0.11, 0.18, 4); tail.rotateX(-Math.PI / 2); tail.translate(0, 0, -0.38);
  const geo = new THREE.BufferGeometry(); const parts = [body.toNonIndexed(), tail.toNonIndexed()]; let n = 0; for (const p of parts) n += p.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0; for (const p of parts) { pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); o += p.attributes.position.count; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const schools = [[30, -6], [40, 8], [34, 14], [44, 34], [33, 46], [56, -40], [46, -18], [52, 22], [38, -60], [24, 60], [36, 40]].map(([x, z], k) => ({ x, z, r: 2.2 + (k % 3), w: (k % 2 ? 1 : -1) * (0.35 + (k % 4) * 0.08), c: [0xff9a3a, 0x4ab0ff, 0xffd84a, 0x7ad0a0, 0xff6f8a][k % 5] }));
  const N = schools.length * 8, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1, emissive: 0x332211, depthWrite: true }), N); im.renderOrder = 2; im.frustumCulled = false;
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1.6, 1.6, 1.6);      // big enough to see from the pier
  schools.forEach((s, k) => { for (let i = 0; i < 8; i++) im.setColorAt(k * 8 + i, col.setHex(s.c)); });
  im.userData.update = (t) => {
    schools.forEach((s, k) => { for (let i = 0; i < 8; i++) {
      const a = t * s.w + i * 0.32 + k, rr = s.r + Math.sin(i * 1.7) * 0.6, jump = Math.max(0, Math.sin(t * 0.9 + k * 2.1 + i * 0.7) - 0.97) * 22, y = L.WATER_LEVEL - 0.06 - (i % 3) * 0.05 + Math.sin(t * 2 + i) * 0.03 + jump;      // now and then one leaps out
      v.set(s.x + Math.cos(a) * rr, y, s.z + Math.sin(a) * rr); q.setFromEuler(e.set(0, -a + (s.w > 0 ? 0 : Math.PI), Math.sin(t * 8 + i) * 0.15)); m4.compose(v, q, one); im.setMatrixAt(k * 8 + i, m4);
    } });
    im.instanceMatrix.needsUpdate = true;
  };
  return im;
}
