// (06/12, lượt 109) Living scenery from the 00GameDevs library (vendor/vfx00, MIT): "cây đung đưa, lá cây, gió thổi, nước sông biển".
//  - a few LANDMARK trees whose crowns sway and shed leaves (watercolor trees in the village, autumn trees in the forest), each standing
//    where a tree of the map already stood (that tree is left out of the instanced trees, common.js buildTrees `t.fx`), so nothing
//    new blocks a path and the trees' collision is unchanged;
//  - watercolor bushes beside them, swaying clumps of grass and flowers along the roads near the arrival point;
//  - mist creeping over the ground (forest, snow mountain, crystal cave);
//  - now and then a breaking wave on the harbour shore.
// The library's shaders know nothing of the scene's fog and light: `fit(mat)` adds both to their fragment shader (the colour is
// multiplied by LIGHT, then mixed into the fog colour with distance), so they darken at night and fade into the distance like the rest.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { PIERS } from '../core/regions/harbor.js';

const OBJ = '../../vendor/vfx00/objects/', ENGINE = '../../vendor/vfx00/engine.js', PRESETS = '../../vendor/vfx00/presets.js';
/** Shared uniforms of the patched shaders: main.js sets them each frame (`natureLight`). */
export const LIGHT = { value: new THREE.Color(1, 1, 1) }, FOG = { value: new THREE.Color(0xbfe4ff) }, NEAR = { value: 90 }, FAR = { value: 400 };
/** Called by main.js every frame: the light of the scene now (day, dusk, night) and the fog. */
export function natureLight(scene, dayNight) {
  const f = scene.fog; if (f) { FOG.value.copy(f.color); if (f.near != null) { NEAR.value = f.near; FAR.value = f.far; } }
  const ph = dayNight && dayNight.cur; if (!ph) return;
  const night = ph.night || 0, warm = ph.warm || 0;
  LIGHT.value.setRGB(1, 1, 1).lerp(new THREE.Color(1.05, 0.86, 0.72), warm * 0.6).lerp(new THREE.Color(0.42, 0.5, 0.78), night);
}
/** Adds the scene's light and fog to a library material (once). */
export function fit(mat) {
  if (!mat || !mat.isShaderMaterial || mat.userData.eqFit || typeof mat.fragmentShader !== 'string') return;
  const fs = mat.fragmentShader, end = fs.lastIndexOf('}'), main = fs.indexOf('void main'); if (end < 0 || main < 0) return;
  const tail = '\n  gl_FragColor.rgb *= eqLight; float eqD = gl_FragCoord.z / gl_FragCoord.w; gl_FragColor.rgb = mix(gl_FragColor.rgb, eqFog, smoothstep(eqNear, eqFar, eqD));\n';
  mat.fragmentShader = fs.slice(0, main) + 'uniform vec3 eqLight;\nuniform vec3 eqFog;\nuniform float eqNear;\nuniform float eqFar;\n' + fs.slice(main, end) + tail + fs.slice(end);
  mat.uniforms.eqLight = LIGHT; mat.uniforms.eqFog = FOG; mat.uniforms.eqNear = NEAR; mat.uniforms.eqFar = FAR;
  mat.userData.eqFit = true; mat.needsUpdate = true;
}
const fitAll = (o) => o.traverse((c) => { if (c.material) [].concat(c.material).forEach(fit); });

/** What each region gets. trees: [file, how many, height in metres (as tall as the game's trees, 5-7 m)]; bush; clumps near the roads; waves. (Ground mist was tried and dropped on 06/12: on the game's bright ground it could not be seen.) */
const PLAN = {
  village: { trees: [['watercolor-tree', 1, 9], ['watercolor-tree-v4', 1, 8.5]], bushes: 3, clumps: 14 },
  forest: { trees: [['round-tree', 3, 7.5]], bushes: 2, clumps: 8 },
  harbor: { clumps: 6, wide: true, waves: 3 },
  isle: { clumps: 8 },
  fairy: { trees: [['watercolor-tree-v4', 1, 6.5]], clumps: 8 },
};
const hash = (x, z) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;

/** Picks the landmark trees of this region (deterministic) and marks them `fx` so buildTrees leaves them out. Call before buildTrees. */
export function markTrees() {
  for (const t of L.TREES) delete t.fx;
  const plan = PLAN[L.NAME]; if (!plan || !plan.trees) return [];
  const want = plan.trees.reduce((n, [, k]) => n + k, 0), sp = L.SPAWN || { x: 0, z: 0 };
  // trees 4-14 m from a road (seen while walking, not in the way), nearest the arrival point first, at least 18 m apart
  const cand = L.TREES.filter((t) => { const d = L.pathDistance(t.x, t.z); return d > 4 && d < 14; }).sort((a, b) => Math.hypot(a.x - sp.x, a.z - sp.z) - Math.hypot(b.x - sp.x, b.z - sp.z));
  const out = [];
  for (const t of L.TREES) if (t.mark && out.length < want) { t.fx = true; out.push(t); }      // (12/12) a tree planted to be the landmark (regionkit `plant`, mark) comes first
  for (const t of cand) { if (out.length >= want) break; if (out.some((o) => Math.hypot(o.x - t.x, o.z - t.z) < 18)) continue; if (Math.hypot(t.x - sp.x, t.z - sp.z) < 8) continue; t.fx = true; out.push(t); }
  return out;
}

/** Builds the living scenery of the region; returns a group with userData.update(t). Never throws: a missing file only means less. */
export async function buildNature(spells) {
  const g = new THREE.Group(); g.name = 'nature-fx'; const plan = PLAN[L.NAME] || {}, live = []; let t0 = null;
  g.userData.update = (t) => { const dt = t0 == null ? 0 : Math.min(0.1, t - t0); t0 = t; for (const u of live) { try { u(dt); } catch (e) { /* one piece broken: the rest go on */ } } };
  const load = async (name) => { try { const m = await import(OBJ + name + '.js'); return m.createGameObject || m.default; } catch (e) { console.warn('nature', name, e); return null; } };
  const put = (obj, x, z, s, rot, tall) => { const o = obj.group; if (tall) { const b = new THREE.Box3().setFromObject(o), h = b.max.y - b.min.y; s = h > 0.01 ? tall / h : s; } o.position.set(x, L.groundHeight(x, z) - 0.05, z); o.rotation.y = rot; o.scale.setScalar(s); o.traverse((c) => { c.castShadow = false; c.receiveShadow = false; c.userData.noMerge = true; }); fitAll(o); g.add(o); live.push((dt) => obj.update(dt)); return o; };
  // landmark trees (marked by markTrees before the trees were built) and bushes round them
  const marks = L.TREES.filter((t) => t.fx);
  if (plan.trees && marks.length) {
    let i = 0;
    for (const [file, n, s] of plan.trees) {
      const make = await load(file); if (!make) { for (let k = 0; k < n && i < marks.length; k++) delete marks[i++].fx; continue; }
      for (let k = 0; k < n && i < marks.length; k++, i++) { const t = marks[i]; try { const o = make({ windStrength: 1 }); put(o, t.x, t.z, 1, t.rot || 0, s * Math.min(1.25, t.s || 1)); } catch (e) { console.warn('nature tree', e); } }
    }
  }
  if (plan.bushes && marks.length) {
    const make = await load('watercolor-bush');
    if (make) for (let k = 0; k < plan.bushes; k++) { const t = marks[k % marks.length], a = k * 2.4 + 0.7, x = t.x + Math.cos(a) * 3.6, z = t.z + Math.sin(a) * 3.6; if (L.pathDistance(x, z) < 2.5 || L.inWater(x, z)) continue; try { put(make({}), x, z, 1, a, 1.5); } catch (e) { /* skip */ } }
  }
  // grass and flower clumps along the roads near the arrival point (beside the road, never on it)
  if (plan.clumps) {
    const flower = await load('flower-clump'), grass = await load('grass-clump'), sp = L.SPAWN || { x: 0, z: 0 };
    let n = 0;
    for (let r = 6; r < 60 && n < plan.clumps; r += 3) for (let a = 0; a < 6.28 && n < plan.clumps; a += 0.5) {
      const x = sp.x + Math.cos(a + r) * r, z = sp.z + Math.sin(a + r) * r, d = L.pathDistance(x, z);
      if (d < 1.8 || d > (plan.wide ? 8 : 3.2) || L.inWater(x, z) || L.inWater(x + 1.5, z) || L.inWater(x - 1.5, z) || L.inWater(x, z + 1.5) || L.inWater(x, z - 1.5) || hash(x, z) < (plan.wide ? 0.3 : 0.55)) continue;
      const make = n % 2 ? grass : flower; if (!make) continue;
      try { put(make({}), x, z, 0.9 + hash(z, x) * 0.4, hash(x + 1, z) * 6.28); n++; } catch (e) { /* skip */ }
    }
  }
  // waves: a library effect (the same engine as the spells)
  if (plan.waves) {
    let make = null, P = null; try { const [e, p] = await Promise.all([import(ENGINE), import(PRESETS)]); make = e.createEffect; P = p.PRESETS; } catch (e) { console.warn('nature fx', e); }
    const effect = (id, o) => { const fx = make(P[id].preset, { ...P[id].defaults, ...o }); fx.group.traverse((c) => { c.frustumCulled = false; }); fitAll(fx.group); return fx; };
    if (make && plan.waves) {
      // spots where the sea meets a low beach (not beside a pier; the land 4 m in is near sea level), nearest the arrival point
      const sp = L.SPAWN || { x: 0, z: 0 }, spots = [], cand = [], pier = (x, z) => L.NAME === 'harbor' && PIERS.some((p) => Math.abs(z - p.z) < p.half + 5 && x > p.x0 - 6 && x < p.x1 + 6);
      for (let x = -150; x <= 150; x += 3) for (let z = -150; z <= 150; z += 3) {
        if (!L.inWater(x, z) || pier(x, z)) continue;
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2, lx = x + Math.sin(a) * 4, lz = z + Math.cos(a) * 4;
          if (L.inWater(lx, lz) || pier(lx, lz) || L.groundHeight(lx, lz) > 1.6) continue;
          cand.push({ x, z, yaw: a, d: Math.hypot(x - sp.x, z - sp.z) }); break;
        }
      }
      cand.sort((a, b) => a.d - b.d);
      for (const c of cand) { if (spots.length >= plan.waves) break; if (c.d < 10 || spots.some((s) => Math.hypot(s.x - c.x, s.z - c.z) < 16)) continue; spots.push(c); }
      g.userData.waves = spots;
      for (const s of spots) {
        let wait = 2 + hash(s.x, s.z) * 6, fx = null;
        live.push((dt) => {
          if (fx) { fx.update(dt); if (fx.finished) { fx.dispose(); fx = null; wait = 10 + Math.random() * 10; } return; }
          wait -= dt; if (wait > 0) return;
          try { fx = effect('tidal-surge', { size: 1.4 }); fx.group.position.set(s.x, L.waterSurface ? L.waterSurface(s.x, s.z) : 0, s.z); fx.group.rotation.y = s.yaw; g.add(fx.group); } catch (e) { fx = null; wait = 30; }
        });
      }
    }
  }
  return g;
}
