// Cartoon outline for characters (inverted hull): every mesh gets a twin drawn from the back faces, pushed out along
// its normals and coloured dark warm brown, so Ngọc and the villagers read clearly against busy backgrounds, as in
// painted storybooks. Skinned meshes share the skeleton, so the outline follows every animation.
import * as THREE from 'three';

const all = [];
function hullMaterial(color, thick) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uThick = { value: thick };
    sh.vertexShader = 'uniform float uThick;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3(position) + normalize(normal) * uThick;');
  };
  m.customProgramCacheKey = () => 'outline';
  return m;
}
/** Adds outlines to every mesh under root except those whose material name matches skip (the face decal). */
export function addOutline(root, { color = 0x3a2010, thick = 0.012, skip = /Face|Eye|Brow|Mouth/i } = {}) {
  const mat = hullMaterial(color, thick), meshes = [];
  const shown = (m) => { for (let o = m; o && o !== root; o = o.parent) if (!o.visible) return false; return true; };     // no hull for hidden spare pieces
  root.traverse((m) => { if (m.isMesh && !m.userData.outline && shown(m) && !skip.test(m.material.name || '') && !skip.test(m.name)) meshes.push(m); });
  for (const m of meshes) {
    const o = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, mat) : new THREE.Mesh(m.geometry, mat);
    if (m.isSkinnedMesh) o.bind(m.skeleton, m.bindMatrix);
    o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale);
    o.userData.outline = true; o.userData.outlineOf = m; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = false;
    if (m.frustumCulled && (!m.isSkinnedMesh || m.boundingSphere)) { o.frustumCulled = true; if (m.isSkinnedMesh) o.boundingSphere = m.boundingSphere; }      // (30/11) out of view with its owner (render/cull.js)
    m.parent.add(o); all.push(o);
  }
}
/** Outlines follow the quality level (off on "low"). */
let outlinesOn = true;
export function showOutlines(on) { outlinesOn = on; for (const o of all) o.visible = on && o.userData.outlineOf.visible && !o.userData.far; }
/** (30/11, review step 2.3) Beyond `far` metres from the hero the outline is thinner than a pixel, yet it drew every far character a
 *  second time (about 0.4 million triangles in the village). Two distances, so an outline at the edge does not blink. */
const at = new THREE.Vector3();
export function cullOutlines(x, z, far = 20) {
  for (const o of all) {
    const m = o.userData.outlineOf; m.getWorldPosition(at);
    o.userData.far = Math.hypot(at.x - x, at.z - z) > (o.userData.far ? far : far + 3);
    o.visible = outlinesOn && m.visible && !o.userData.far;
  }
}
/** Call after hiding or showing a mesh that has an outline twin. */
export function syncOutlines(root) { root.traverse((o) => { if (o.userData.outline) o.visible = outlinesOn && o.userData.outlineOf.visible && !o.userData.far; }); }
