// The user's plant and produce pack (24/11): birch and apple trees, berry and flower bushes, grass, ferns and wild flowers scattered over the
// village, pumpkins and corn by the farm, apples under the orchard trees, crates and baskets by the stalls. Each kind is drawn as instanced meshes
// (a few draw calls for hundreds of plants). Positions come from a seeded generator of its own, so the older scenery does not move.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { restyle } from './foliage.js';
import { loadTreeModels, instanced, mergeStatic } from './common.js';
import { NEW_TREES, ORCHARD_TREES, STALLS, EAST, inYard, inGround, THICKETS } from '../core/regions/village.js';

const FILES = ['tree_birch', 'tree_apple', 'bush_red_berries', 'bush_white_flowers', 'grass_daisies', 'grass_buttercups', 'grass_lavender', 'grass_meadow', 'grass_dense', 'fern_lush', 'fern_upright', 'dandelion', 'wild_herb', 'clover_patch',
  'pumpkin', 'corn_plant_ripe', 'cabbage', 'apple_pile', 'apple_basket', 'apple_crate', 'corn_crate', 'orange_basket'];
function mulberry32(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const CELL = 40, ROOTS = new Set();
let DENSITY = 1;
function applyDetail(root) { for (const c of root.userData.cells || []) if (c.thin) c.inst.count = Math.max(1, Math.ceil(c.full * DENSITY)); }
/** Share of the grass, ferns and flowers that is drawn (graphics level): 1 = all of them. */
export function plantDetail(density) { DENSITY = Math.max(0.05, Math.min(1, density)); for (const r of [...ROOTS]) { if (!r.parent) { ROOTS.delete(r); continue; } applyDetail(r); } }
/** Hides the squares of small plants farther than `far` metres from the hero (called a few times a second). */
export function plantCull(x, z, far) { for (const r of ROOTS) if (r.visible) for (const c of r.userData.cells) c.inst.visible = Math.hypot(c.x - x, c.z - z) < far + CELL * 0.7; }
/** load(name) -> Promise<Object3D> (a clone of assets/models/<name>.glb). Returns a Group (add it to the scene; hide it outside the village). */
export async function buildPlants(load, region = 'village') {
  const V = region === 'village', R = L.REGIONS[region], root = new THREE.Group(); root.name = 'plants-' + region;
  const src = {};
  await Promise.all(FILES.map(async (f) => { try { src[f] = await load(`plants/${f}`); } catch (e) { /* the file is missing: that kind is skipped */ } }));
  for (const f of Object.keys(src)) restyle(f, src[f]);      // (25/11) soft crowns instead of the pack's paper-leaf cards (world/foliage.js)
  // (01/12, review step 2.3) the pieces of one plant that share a material become one mesh: the berry bush was ten meshes (nine berry
  // clusters), so ten instanced meshes in EVERY square of bushes
  for (const f of Object.keys(src)) mergeStatic(src[f], null, Infinity);
  const lists = {}; const rnd = mulberry32(240411);
  const put = (kind, x, z, s = 1, ry = 0, dy = 0) => { if (!src[kind]) return; (lists[kind] || (lists[kind] = [])).push({ x, z, s, ry, dy }); };
  const solids = [...(R.solids || []), ...(R.lateSolids || [])];
  const ok = (x, z, clear = 0.7) => R.walkable(x, z, 0.3) && !R.inWater(x, z) && R.pathDistance(x, z) > 1.3 && R.groundHeight(x, z) > 0.05 && R.riverDistance(x, z) > 5.6 && !solids.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + clear);
  // trees (solid: NEW_TREES is also in the region's lateSolids)
  // (30/11) "the round trees look crude": these extra trees are now the owner's Tripo trees (green oak, willow, autumn oak, pink blossom); the pack's restyled round crowns only when those files are missing
  if (V) { const tm = await loadTreeModels(load), kinds = ['oakg', 'autumn'].filter((k) => tm[k]), per = {};      // (12/12) no willow or blossom tree at random in the wood: willows stand on the river bank, blossom trees where they were planted; the south wood is the autumn one
    NEW_TREES.forEach(([x, z], i) => { const ry = rnd() * 6.28; if (!kinds.length) { put(i % 2 ? 'tree_apple' : 'tree_birch', x, z, 1.55 + (i % 3) * 0.12, ry); return; } const want = z > 40 || (x > 30 && i % 3 === 0) ? 'autumn' : 'oakg', k = kinds.includes(want) ? want : kinds[i % kinds.length]; (per[k] || (per[k] = [])).push({ x, z, ry, s: 1.35 + (i % 3) * 0.13 }); });
    for (let i = NEW_TREES.length; i < 69; i++) rnd();      // (12/12) 69 trees stood here: the seeded scatter below goes on from where it always did
    for (const [k, list] of Object.entries(per)) root.add(instanced(tm[k][2], tm[k][1], list, (t, p, e, s) => { p.set(t.x, R.groundHeight(t.x, t.z) - 0.08, t.z); e.set(0, t.ry, 0); s.setScalar(t.s); })); }
  // bushes
  let n = 0; for (let k = 0; k < 2400 && n < (V ? 110 : 90); k++) { const a = rnd() * 6.28, r = (V ? 12 : 8) + rnd() * 82, x = Math.sin(a) * r, z = Math.cos(a) * r; if (!ok(x, z, 1.4) || R.lateClear && R.lateClear(x, z)) continue; put(n % 2 ? 'bush_red_berries' : 'bush_white_flowers', x, z, 0.9 + rnd() * 0.45, rnd() * 6.28); n++; }
  if (V) for (const k of ['bush_red_berries', 'bush_white_flowers']) if (lists[k]) lists[k] = lists[k].filter((t) => !inYard(t.x, t.z) && !inGround(t.x, t.z, 1));      // (12/12) a bush belongs to the wood and the wild bank, not to a lawn or a hunting ground (filtered after the seeded scatter, so the grass below stays where it was)
  // grass, ferns and wild flowers: many small ones, clustered
  const GROUND = [['grass_meadow', 1.5, 90], ['grass_dense', 1.4, 80], ['grass_daisies', 1.5, 60], ['grass_buttercups', 1.5, 60], ['grass_lavender', 1.5, 45], ['fern_lush', 1.3, 30], ['fern_upright', 1.4, 30], ['dandelion', 1.5, 35], ['wild_herb', 1.5, 30], ['clover_patch', 2.0, 40]];
  const KIND = { village: null, harbor: /meadow|daisies|buttercups|lavender|dandelion|clover/, forest: /dense|fern|herb|lavender|clover|meadow/ }[region];
  for (const [kind, s, count] of GROUND) { if (KIND && !KIND.test(kind)) continue; let m = 0; for (let k = 0; k < count * 30 && m < count * 2.1; k++) { const a = rnd() * 6.28, r = 4 + Math.sqrt(rnd()) * 90, x = Math.sin(a) * r, z = Math.cos(a) * r; if (!ok(x, z, 0.5) || R.lateClear && R.lateClear(x, z) && rnd() < 0.7) continue; put(kind, x, z, s * (0.8 + rnd() * 0.5), rnd() * 6.28); m++; } }
  if (V) {
  // the farm: pumpkins at the south edge of the beds, cabbages in front, a row of corn along the east side
  for (let i = 0; i < 7; i++) put('pumpkin', -28.5 + i * 1.9 + rnd() * 0.4, 37.6 + rnd() * 0.6, 1.5 + rnd() * 0.4, rnd() * 6.28);
  for (let i = 0; i < 5; i++) put('cabbage', -29.2 + i * 2.6, 23.4 + rnd() * 0.3, 1.7, rnd() * 6.28);
  for (const z of [26.5, 30.2, 33.9]) for (const dx of [-0.9, 0, 0.9]) put('corn_plant_ripe', -18.8 + dx + rnd() * 0.15, z + (rnd() - 0.5) * 0.3, 1.2 + rnd() * 0.2, rnd() * 6.28);      // (29/11) the corn grows in the soil of the east beds, not in a row on the grass
  // the orchard: windfall apples under the trees, a basket and a crate by the gate
  ORCHARD_TREES.forEach(([x, z], i) => { for (let k = 0; k < 2; k++) put('apple_pile', x + 1.3 * Math.cos(i * 2 + k * 3), z + 1.3 * Math.sin(i * 2 + k * 3), 1.5, rnd() * 6.28); });
  // (13/12, turn 116, C5) the thickets on the open grass: bushes in a loose ring round the middle stone or log, ferns and flowers at their feet.
  // A random source of their own, so every plant placed above keeps its spot
  { const r2 = mulberry32(131216), fine = (x, z) => R.walkable(x, z, 0.3) && !R.inWater(x, z) && R.pathDistance(x, z) > 1.3 && !inGround(x, z, 1) && !inYard(x, z);
    for (const [cx, cz] of THICKETS) {
      const a0 = r2() * 6.28, nb = 4 + Math.floor(r2() * 2);
      for (let i = 0; i < nb; i++) { const a = a0 + i * (5.2 / nb) + r2() * 0.4, d = 2.0 + r2() * 1.1, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (fine(x, z)) put(i % 3 === 2 ? 'bush_white_flowers' : 'bush_red_berries', x, z, 1.2 + r2() * 0.5, r2() * 6.28); }
      for (let i = 0; i < 7; i++) { const a = r2() * 6.28, d = 1.4 + r2() * 3.4, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (fine(x, z)) put(['fern_lush', 'fern_upright', 'grass_lavender', 'wild_herb', 'grass_daisies'][i % 5], x, z, 1.3 + r2() * 0.4, r2() * 6.28); }
    }
    // the middle of each thicket: a low cluster of stones or a fallen log (its solid is in the region's lateSolids, r 1.1)
    const mids = {}; for (const f of ['nat_rock_cluster_v01', 'nat_log_v01']) { try { mids[f] = await load(f); } catch (e) { /* missing: bushes only */ } }
    const mg = new THREE.Group(); mg.name = 'thickets';
    for (const [x, z, kind] of THICKETS) { const f = kind === 'log' ? 'nat_log_v01' : 'nat_rock_cluster_v01'; if (!mids[f]) continue; const m = mids[f].clone(true); m.position.set(x, R.groundHeight(x, z) - 0.08, z); m.rotation.y = r2() * 6.28; m.scale.setScalar(kind === 'log' ? 1.05 : 0.8); m.traverse((c) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; }); mg.add(m); }
    root.add(mg); }
  put('apple_basket', 38.4 + EAST, 14.4, 1.5, 0.6); put('apple_crate', 40.6 + EAST, 14.8, 1.5, -0.4); put('apple_basket', 33.6 + EAST, 8.2, 1.4, 1.2);
  // by the fruit and vegetable stall
  const sp = STALLS.produce; put('corn_crate', sp.x - 0.3, sp.z - 2.7, 1.5, 0.3); put('apple_crate', sp.x - 0.2, sp.z + 2.7, 1.5, -0.2); put('orange_basket', sp.x - 1.6, sp.z + 2.9, 1.4, 0.8);
  }
  // draw each kind as instanced meshes
  // (26/11) The grass, ferns and bushes are cut into CELL-metre squares, each its own instanced mesh with a bounding sphere, so the
  // squares behind the camera are not drawn, the far ones are hidden (plantCull) and the low graphics levels draw fewer of them
  // (plantDetail). Before, every plant of the map (about four million triangles in the village) was drawn in every frame.
  const tmp = new THREE.Matrix4(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const groundKind = new Set(GROUND.map((g) => g[0])), cells = [];
  for (const [kind, list] of Object.entries(lists)) {
    const scene = src[kind]; scene.updateMatrixWorld(true);
    const small = groundKind.has(kind) || /^bush_/.test(kind), groups = new Map();
    for (const p of list) { const key = small ? Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL) : 'all'; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(p); }
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const local = o.matrixWorld;
      for (const part of groups.values()) {
        const inst = new THREE.InstancedMesh(o.geometry, o.material, part.length); let cx = 0, cz = 0;
        part.forEach((p, i) => { const y = R.groundHeight(p.x, p.z) + p.dy; q.setFromEuler(e.set(0, p.ry, 0)); mm.compose(v.set(p.x, y, p.z), q, sc.set(p.s, p.s, p.s)); tmp.multiplyMatrices(mm, local); inst.setMatrixAt(i, tmp); cx += p.x; cz += p.z; });
        inst.instanceMatrix.needsUpdate = true; inst.castShadow = /tree|bush|crate|basket|pumpkin|corn/.test(kind); inst.receiveShadow = false;
        inst.computeBoundingSphere(); inst.frustumCulled = true;
        if (small) cells.push({ inst, x: cx / part.length, z: cz / part.length, full: part.length, thin: groundKind.has(kind) });
        root.add(inst);
      }
    });
  }
  root.userData.cells = cells; ROOTS.add(root); applyDetail(root);
  return root;
}
