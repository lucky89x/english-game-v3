// (30/11, phase 2 of the review roadmap) Characters out of view are skipped by the renderer.
// Every person, walker, game host and monster had `frustumCulled = false` on its meshes, because the renderer's own test uses the
// resting shape of a skinned mesh, which is wrong once the skeleton moves it. So all of them were drawn (and drawn again for the
// shadows) wherever they stood: behind the camera, at the other end of the village. Here each skinned mesh gets a sphere measured
// from its vertices AS POSED: in the pose it has now and at three moments of every clip it can play (the resting pose alone is not
// enough: some models rest small and are only brought to size by their clips; a first try with the resting pose left one monster
// reaching 2.3 times outside its sphere). The sphere is then made PAD times wider. With that the renderer's own test is safe.
// A mesh that cannot be measured keeps `frustumCulled = false` (always drawn, as before).
import * as THREE from 'three';

export const PAD = 2;
const SAMPLES = 500, MEMO = new Map();      // geometry.uuid -> { c: Vector3, r } measured once per model (clones share the geometry), or null

function reach(o, box, v) {
  const pos = o.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / SAMPLES));
  for (let i = 0; i < pos.count; i += step) { o.getVertexPosition(i, v); if (Number.isFinite(v.x + v.y + v.z)) box.expandByPoint(v); }
}
/** (01/12, review step 2.3) A character far from the hero casts no shadow. The shadow map follows the hero (a box of 55 m on the medium
 *  level), and every character inside it was drawn a second time for it: about 0.5 million triangles in the village. Beyond `far`
 *  metres the shadow of a small figure is a few pixels. Two distances, so a shadow at the edge does not blink. The meshes are found
 *  when the switch happens (castShadow is set by the callers after cullable). */
const CAST = [], at = new THREE.Vector3();
export function cullShadows(x, z, far = 18) {
  for (let i = CAST.length - 1; i >= 0; i--) {
    const e = CAST[i]; if (!e.root.parent) { if (CAST.length > 600) CAST.splice(i, 1); continue; }
    e.root.getWorldPosition(at); const off = Math.hypot(at.x - x, at.z - z) > (e.off ? far : far + 3); if (off === e.off) continue;
    e.off = off;
    e.root.traverse((o) => { if (!o.isMesh) return; if (off) { if (o.castShadow) { o.castShadow = false; o.userData.shadowFar = true; } } else if (o.userData.shadowFar) { o.castShadow = true; o.userData.shadowFar = false; } });
  }
}
/** Makes every mesh under root cullable. `clips`: the animations the model can play. Call once, right after the model is built. */
export function cullable(root, clips = [], pad = PAD) {
  const skinned = [];
  if (!CAST.some((e) => e.root === root)) CAST.push({ root, off: false });
  root.traverse((o) => {
    if (!o.isMesh || o.userData.outline) return;
    if (o.isSkinnedMesh) skinned.push(o); else { if (o.geometry && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.frustumCulled = true; }
  });
  const todo = skinned.filter((o) => !MEMO.has(o.geometry.uuid));
  if (todo.length) {
    const boxes = todo.map(() => new THREE.Box3()), v = new THREE.Vector3();
    const measure = () => { root.updateMatrixWorld(true); todo.forEach((o, i) => reach(o, boxes[i], v)); };
    let ok = true;
    try {
      measure();
      if (clips && clips.length) {
        const mixer = new THREE.AnimationMixer(root);
        for (const c of clips) { const a = mixer.clipAction(c); a.play(); for (const k of [0.1, 0.5, 0.9]) { a.time = c.duration * k; mixer.update(0); measure(); } a.stop(); }
        mixer.stopAllAction(); mixer.uncacheRoot(root); root.updateMatrixWorld(true);      // stopping gives the model its own pose back
      }
    } catch (e) { ok = false; }
    todo.forEach((o, i) => {
      const b = boxes[i]; if (!ok || b.isEmpty()) { MEMO.set(o.geometry.uuid, null); return; }
      const c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2;
      MEMO.set(o.geometry.uuid, r > 0 && Number.isFinite(r) ? { c, r } : null);
    });
  }
  for (const o of skinned) {
    const s = MEMO.get(o.geometry.uuid);
    if (!s) { o.boundingSphere = null; o.frustumCulled = false; continue; }
    o.boundingSphere = new THREE.Sphere(s.c.clone(), s.r * pad); o.userData.cullPad = pad; o.frustumCulled = true;
  }
  return root;
}
/** For tests: how far the posed vertices of each padded skinned mesh reach right now, as a share of its sphere (above 1 = it could be cut off). */
export function cullCheck(root) {
  const out = [], v = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isSkinnedMesh || !o.userData.cullPad || !o.boundingSphere || o.userData.outline) return;
    const pos = o.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 2000)), s = o.boundingSphere; let far = 0;
    for (let i = 0; i < pos.count; i += step) { o.getVertexPosition(i, v); const d = v.distanceTo(s.center); if (d > far) far = d; }
    out.push({ name: (o.parent && o.parent.parent && o.parent.parent.name) || o.name, share: far / s.radius });
  });
  return out;
}
