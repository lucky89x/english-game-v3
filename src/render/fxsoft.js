// (14/12, lượt 118, V1 of docs/NGHIEN_CUU_AERFALL.md) Effects that MEET the ground softly. render/post.js draws the world first,
// copies its depth into a texture (linear metres from the camera), then draws the spell effects in a second pass; every effect
// material is patched here to read that depth:
//  - 'soft' (bodies, flames, pillars, particles): the part within FX_SOFT metres of the ground behind it fades out, so a flame
//    or a pillar no longer stops on a hard straight line where it enters the grass;
//  - 'decal' (flat marks lying on the ground: circles, rings, scorch): drawn without the hardware depth test, but the shader keeps
//    every part that is in front of the ground or buried less than DECAL_SINK metres in it, so a magic circle hugs a slope
//    instead of being cut in half by it; a part behind a hill is still hidden.
// When the effect pass is off (low quality, no post-processing) uFxOn is 0 and the materials draw as before.
import * as THREE from 'three';

export const FX_SOFT = 0.22, DECAL_SINK = 0.8;
const blank = new THREE.DataTexture(new Uint16Array([0x7bff, 0, 0, 0x3c00]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); blank.needsUpdate = true;
/** Shared by every patched material: post.js changes the values, the materials see them at once. */
export const FXD = { tFxDepth: { value: blank }, uFx: { value: new THREE.Vector4(1, 1, 0.1, 1000) }, uFxOn: { value: 0 } };
const done = new WeakMap();
const HEAD = 'uniform sampler2D tFxDepth;\nuniform vec4 uFx;\nuniform float uFxOn;\n';
const tail = (decal, rgb) => `
  if (uFxOn > 0.5) {
    float fxScene = texture2D(tFxDepth, gl_FragCoord.xy * uFx.xy).r;
    float fxSelf = (uFx.z * uFx.w) / ((uFx.w - uFx.z) * gl_FragCoord.z - uFx.w);
    float fxGap = fxScene + fxSelf;
    float fxK = ${decal ? `1.0 - smoothstep(${(DECAL_SINK * 0.4).toFixed(2)}, ${DECAL_SINK.toFixed(2)}, -fxGap)` : `smoothstep(0.0, ${FX_SOFT.toFixed(2)}, fxGap)`};
    gl_FragColor.a *= fxK;${rgb ? '\n    gl_FragColor.rgb *= fxK;' : ''}
  }
`;
/** Is this mesh a flat mark on the ground? Its thinnest side is much thinner than its widest, and that thin side points up in
 *  the world (a circle lying on the grass), not sideways (a standing wall of flame). */
export function flatMark(o) {
  const g = o.geometry; if (!g || !o.isMesh) return false;
  if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if (!b || b.isEmpty()) return false;
  const s = new THREE.Vector3(); b.getSize(s); const big = Math.max(s.x, s.y, s.z, 0.001), thin = Math.min(s.x, s.y, s.z);
  if (thin > 0.12 * big) return false;
  const axis = thin === s.x ? new THREE.Vector3(1, 0, 0) : thin === s.y ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  return Math.abs(axis.applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())).y) > 0.8;
}
const decals = new Set();
/** Decals draw without the hardware depth test only while the effect pass runs; otherwise they test depth as before. */
export function decalPass(on) { for (const m of decals) m.depthTest = !on; }
/** Patches one material (once) for the effect pass. A material already drawn is rebuilt once. */
export function soften(m, decal = false) {
  if (!m || typeof m !== 'object' || done.has(m) || m.isRawShaderMaterial || !m.transparent || m.userData.fxsoft === m.uuid) return;
  m.userData.fxsoft = m.uuid;
  const rgb = m.premultipliedAlpha || (m.blending === THREE.CustomBlending && m.blendSrc === THREE.OneFactor);
  done.set(m, decal ? 'decal' : 'soft');
  if (decal) { decals.add(m); m.addEventListener('dispose', () => decals.delete(m)); }
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey.bind(m), code = tail(decal, rgb);
  m.onBeforeCompile = function (shader, renderer) {
    if (prev) prev.call(this, shader, renderer);
    Object.assign(shader.uniforms, FXD);
    const fs = shader.fragmentShader, at = fs.lastIndexOf('}'); if (fs.includes('uniform float uFxOn;')) return;      // a clone that carried the patch over
    shader.fragmentShader = HEAD + fs.slice(0, at) + code + fs.slice(at);
  };
  m.customProgramCacheKey = () => prevKey() + '|fxsoft' + (decal ? 'd' : 's') + (rgb ? 'p' : '');
  m.needsUpdate = true;
}
/** Patches every material under the effect roots that is not patched yet (new spells add new materials). */
export function softenAll(roots) {
  for (const r of roots) if (r) r.traverse((o) => { if (!o.material) return; const flat = o.isMesh && flatMark(o); for (const m of [].concat(o.material)) if (m && !done.has(m)) soften(m, flat); });
}
