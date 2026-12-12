// Builds the scenery of the current region (core/layout.js): shared ground, water and plants from common.js, then
// the region's own landmarks (village.js or forest.js). Returns handles for detail level, bridges and jar labels.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { paint, PAINT, label, mergeStatic, buildTerrain, buildCobbles, buildWater, buildTrees, loadTreeModels, buildRocks, buildGrass, buildFlowers, buildFences, mountains, critters, fallRocks, riverside, bushes, creatures } from './common.js';
import { MARKET_JARS, villageExtras, brokenBits } from './village.js';
import { forestExtras } from './forest.js';
import { harborExtras } from './harbor.js';
import { isleExtras } from './isle.js';
import { landExtras } from './lands.js';
import { markTrees, buildNature } from './naturefx.js';

/** The three animals made in Blender; any that fails to load falls back to the animals drawn by code. */
async function animalModels(loadModel, loadAnimated) {
  const out = {}, get = async (key, fn) => { try { out[key] = await fn(); } catch (e) { console.warn('animal model', key, e); } };
  await Promise.all([get('rabbit', () => loadModel('animal_rabbit_cream_v01')), get('chicken', () => loadModel('animal_chicken_white_v01')), loadAnimated && get('dog', () => loadAnimated('animal_dog_shiba_v01'))]);
  return out;
}

export async function buildWorld(scene, loadModel, loadAnimated) {
  const root = new THREE.Group(); root.name = 'world:' + L.NAME; scene.add(root);
  const updaters = [], add = (o) => { root.add(o); if (o.userData.update) updaters.push(o.userData.update); return o; };
  add(buildTerrain());
  const HERE = L.REGIONS[L.NAME], flora = HERE.flora || 'full', none = () => { const g = new THREE.Group(); g.userData.full = 0; return g; };      // (26/11) maps 4-7: no meadow grass on sand and snow, no far mountains round the sky island
  const detail = { cobbles: add(HERE.noCobbles ? none() : buildCobbles()), grass: add(flora === 'none' ? none() : buildGrass()), flowers: add(flora === 'full' ? buildFlowers() : none()), far: add(L.isSea() || HERE.noFar ? new THREE.Group() : mountains()), critters: add(flora === 'full' ? critters() : none()) };      // no mountains round a harbour: open sea to the horizon
  markTrees();      // (06/12, lượt 109) the few landmark trees of naturefx.js are drawn there, not with the instanced trees
  const treeModels = L.TREES.length ? await loadTreeModels(loadModel) : {};      // (30/11) the owner's Tripo trees
  if (HERE.land) { add(buildTrees(treeModels)); add(buildRocks()); if (flora === 'sparse') add(bushes()); }      // a dry land: no river, no fences, no farm animals
  else { add(buildWater()); add(buildTrees(treeModels)); add(buildRocks()); add(buildFences()); add(riverside()); add(bushes()); add(creatures(await animalModels(loadModel, loadAnimated))); if (L.WATERFALL) add(fallRocks()); }
  // models from files (houses, bridge, gate) get the same painted surface as the generated scenery
  const shadowed = (o) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; for (const m of [].concat(c.material)) if (m.isMeshStandardMaterial && !m.userData.painted) { m.userData.painted = true; paint(m); } } }); return o; };
  const bridges = {};
  for (const b of L.BRIDGES) {
    const m = shadowed(await loadModel('prop_bridge_curved_v02'));
    const base = (L.groundHeight(b.x - L.BRIDGE_LEN / 2 - 0.9, b.z) + L.groundHeight(b.x + L.BRIDGE_LEN / 2 + 0.9, b.z)) / 2;
    m.position.set(b.x, base, b.z); m.rotation.y = Math.PI / 2; add(m);
    m.scale.set(L.BRIDGE_WIDE, L.BRIDGE_RISE / 0.95, L.BRIDGE_LEN / 11.5);      // (12/12) the file is an 11.5 m bridge: a wider river stretches it (its length lies along the model's z)
    bridges[b.id] = { model: m, bridge: b, broken: add(brokenBits(b, base)) };
  }
  // A closed bridge: its middle is clipped away (own material copies, so the other bridge is untouched),
  // loose planks float below and a warning sign stands at the west end.
  const setBridgeOpen = (id, open) => {
    const e = bridges[id]; if (!e) return;
    if (!e.own) { e.own = true; e.model.traverse((c) => { if (c.isMesh) c.material = Array.isArray(c.material) ? c.material.map((m) => m.clone()) : c.material.clone(); }); }
    const gap = 1.7, x = e.bridge.x;
    const planes = open ? [] : [new THREE.Plane(new THREE.Vector3(-1, 0, 0), x - gap), new THREE.Plane(new THREE.Vector3(1, 0, 0), -(x + gap))];
    e.model.traverse((c) => { if (c.isMesh) [].concat(c.material).forEach((m) => { m.clippingPlanes = planes; m.clipIntersection = true; m.needsUpdate = true; }); });
    e.broken.visible = !open;
  };
  for (const b of L.BRIDGES) setBridgeOpen(b.id, b.open);
  if (HERE.land) await landExtras(add, loadModel, shadowed); else if (L.NAME === 'forest') await forestExtras(add, loadModel, shadowed); else if (L.NAME === 'harbor') await harborExtras(add, loadModel, shadowed); else if (L.NAME === 'isle') await isleExtras(add, loadModel, shadowed); else await villageExtras(add, loadModel, shadowed);
  // (01/12, review step 2.3) still things that share a material: one mesh per square (common.js mergeStatic). Not the bridges (their
  // middle is clipped away while they are broken) and not the layers the graphics level thins out or hides.
  const apart = new Set([...Object.values(detail), ...Object.values(bridges).flatMap((b) => [b.model, b.broken])]);
  const packed = mergeStatic(root, (o) => apart.has(o));
  try { add(await buildNature()); } catch (e) { console.warn('nature fx', e); }      // swaying trees, mist, waves (lượt 109): after mergeStatic, they move
  // jar labels (village market): four pooled sprites, text swapped per customer
  const jarLabels = [];
  // (30/11, review step 2.2) the trees stand in squares (common.js instancedCells): the lowest quality hides the far squares
  const treeCells = []; let fineTrees = true;
  root.traverse((o) => { if (o.userData.treeCell) treeCells.push(o); });
  return {
    root, detail, setBridgeOpen, treeCells, packed,
    cullTrees(x, z, far) { for (const o of treeCells) { const c = o.userData.treeCell, kind = o.userData.treeFine ? fineTrees : o.userData.treeLight ? !fineTrees : true; o.visible = kind && Math.hypot(c.x - x, c.z - z) < far; } },
    update(t) { for (const u of updaters) u(t); },
    setDetail(density, particles, far) {
      for (const k of ['grass', 'flowers']) detail[k].count = Math.floor(detail[k].userData.full * density);
      detail.cobbles.count = Math.floor(detail.cobbles.userData.full * Math.max(0.5, density));
      root.traverse((o) => { if (o.userData.particles) o.visible = particles; });
      detail.far.visible = far;
      fineTrees = !!far;
      root.traverse((o) => { if (o.userData.treeFine) o.visible = far; else if (o.userData.treeLight) o.visible = !far; });      // (30/11) the fine tree models beside the roads; the lowest quality shows the light ones instead
    },
    setJars(texts) {
      for (const s of jarLabels.splice(0)) { root.remove(s); s.material.map.dispose(); s.material.dispose(); }
      if (!texts) return;
      texts.forEach((text, i) => { const [x, z] = MARKET_JARS[i], s = label(text, { size: 30, scale: 0.62 }); s.position.set(x, L.groundHeight(x, z) + 2.0, z); s.material.depthTest = false; s.renderOrder = 5; root.add(s); jarLabels.push(s); });
    },
    dispose() {
      scene.remove(root);
      // (01/12, review bug 22) the pictures of the models too: they stayed on the graphics card for every region visited. The files stay
      // in the model cache, so a region entered again uploads them again.
      const MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap'];
      root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { for (const k of MAPS) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); });
    },
  };
}

export { TIME, compact, label, PAINT, PEEK } from './common.js';
export { bridgeItem, MARKET_JARS } from './village.js';
