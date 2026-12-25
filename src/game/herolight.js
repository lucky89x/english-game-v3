// (25/12, turn 156, the father: "nhân vật chính nhìn tối tối") The child's own hero stands out from the land. The camera looks at the hero's back, which is
// the side away from the sun, and the painted pictures of the heroes are dark brown there; everybody else is seen from the front, in the light.
//  - lift: the dark parts of the picture (hair, leather, folds) come up, the light ones (skin, cream cloth) hardly change,
//  - sat: a little more colour, so that lifting does not turn it grey,
//  - fill: light of the hero's own, in the hero's own colours, so that the shaded side is never nearly black,
//  - tone: a little more blue against the warm sun, so that skin stays pink and white cloth white and not orange,
//  - rim: a thin warm edge that parts the hero from the trees behind.
// All materials of one hero share the uniforms (root.userData.heroLight). Outlines are left alone.
import * as THREE from 'three';

export const HERO_LIGHT = { lift: 0.82, sat: 1, fill: 0.1, rim: 0.25, tone: [1, 1.02, 1.22] };
const HEAD = 'uniform vec4 uHeroLight; uniform vec3 uHeroRim; uniform vec3 uHeroTone;\n';
const LIFT = `
{ vec3 c = max(diffuseColor.rgb, vec3(0.0)); float l = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-4), up = pow(min(l, 1.0), uHeroLight.x) / min(l, 1.0);
  c *= min(up, 2.6); float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = max(mix(vec3(l2), c, uHeroLight.y), vec3(0.0)) * uHeroTone; }
`;
const GLOW = `
{ float edge = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * uHeroLight.z + (diffuseColor.rgb * 0.6 + 0.4) * uHeroRim * edge * uHeroLight.w; }
`;
export function lightHero(root, o = HERO_LIGHT) {
  const U = root.userData.heroLight || (root.userData.heroLight = { uHeroLight: { value: new THREE.Vector4() }, uHeroRim: { value: new THREE.Color('#ffe9c4') }, uHeroTone: { value: new THREE.Vector3(1, 1, 1) } });
  U.uHeroLight.value.set(o.lift, o.sat, o.fill, o.rim); U.uHeroTone.value.set(...(o.tone || [1, 1, 1]));
  root.traverse((n) => {
    if (!n.isMesh || n.userData.outline || !n.material) return;
    for (const m of [].concat(n.material)) {
      if (!m.isMeshStandardMaterial || m.userData.heroLit) continue; m.userData.heroLit = true;
      const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
      m.onBeforeCompile = (sh, r) => {
        if (prev) prev(sh, r); Object.assign(sh.uniforms, U);
        sh.fragmentShader = HEAD + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + LIFT).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + GLOW);
      };
      m.customProgramCacheKey = () => prevKey() + '|eqherolight'; m.needsUpdate = true;
    }
  });
}
