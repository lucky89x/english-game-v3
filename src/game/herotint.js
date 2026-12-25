// (25/11) Colours for the Tripo hero (Ruby). Her clothes and hair are painted into baked textures (no tint materials like Ngoc's),
// so the colour is changed in the shader: the texels of one colour family (the red of the vest and skirt, the cream of the sleeves, the
// brown of the boots and of the hair) are replaced by the chosen colour with the texture's own light and dark kept (target * luma / mean luma).
// Which parts take which colour: the red scarf on her chest -> top; dress -> top above the waist, bottom below it; sleeves -> top; boots -> feet; hair -> hair colour
// (eyes and brows keep their colour: they lie ON the face, the fringe hangs in front of it). Pass null for "the painted original".
// (25/12, turn 156) The sleeve file also holds the arm and the hand: only the first 27 cm from the middle are cloth, a red blouse no longer paints the hands. The skin was deep orange: a little more green and blue makes it peach.
import * as THREE from 'three';

const FS_HEAD = `uniform int uMode; uniform vec3 uTop; uniform vec3 uBot; uniform vec3 uCream; uniform float uTopOn; uniform float uBotOn; uniform float uCreamOn; varying vec3 vHP;
vec3 eqHsv(vec3 c) { vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x); }
`;
const FS_BODY = `
{
  vec3 lin = sampledDiffuseColor.rgb; vec3 hv = eqHsv(pow(max(lin, vec3(0.0)), vec3(0.4545)));
  float hd = hv.x * 360.0; if (hd > 180.0) hd -= 360.0;
  float lum = dot(lin, vec3(0.2126, 0.7152, 0.0722)), w = 0.0, ref = 0.1, on = 0.0; vec3 tgt = uTop;
  float brown = smoothstep(8.0, 14.0, hd) * (1.0 - smoothstep(32.0, 40.0, hd)) * smoothstep(0.42, 0.55, hv.y) * (1.0 - smoothstep(0.58, 0.68, hv.z));
  if (uMode == 1) {
    w = smoothstep(-40.0, -20.0, hd) * (1.0 - smoothstep(12.0, 20.0, hd)) * smoothstep(0.4, 0.55, hv.y) * smoothstep(0.3, 0.4, hv.z); ref = 0.099;
    if (vHP.y > 0.84) { tgt = uTop; on = uTopOn; } else { tgt = uBot; on = uBotOn; }
    float cream = smoothstep(12.0, 18.0, hd) * (1.0 - smoothstep(48.0, 56.0, hd)) * (1.0 - smoothstep(0.6, 0.67, hv.y)) * smoothstep(0.82, 0.92, hv.z);
    if (cream > w) { w = cream; ref = 0.58; tgt = uCream; on = uCreamOn; }
  } else if (uMode == 5) {
    w = smoothstep(-40.0, -20.0, hd) * (1.0 - smoothstep(12.0, 20.0, hd)) * smoothstep(0.4, 0.55, hv.y) * smoothstep(0.3, 0.4, hv.z); ref = 0.1; tgt = uTop; on = uTopOn;
  } else if (uMode == 2) { w = smoothstep(0.2, 0.3, hv.y) * smoothstep(0.55, 0.7, hv.z) * (1.0 - smoothstep(0.268, 0.276, abs(vHP.x))); ref = 0.56; tgt = uTop; on = uTopOn; }
  else if (uMode == 3) { w = brown; ref = 0.09; tgt = uTop; on = uTopOn; }
  else if (uMode == 4) {
    float dy = vHP.y - 1.32, x2 = vHP.x * vHP.x, skinZ = 0.22 - 2.613 * x2 - 99.1 * x2 * x2 + 0.152 * dy - 1.865 * dy * dy;
    float face = step(abs(vHP.x), 0.135) * step(1.22, vHP.y) * step(vHP.y, vHP.x > 0.03 ? 1.398 : 1.357) * step(0.14, vHP.z) * (1.0 - smoothstep(0.014, 0.022, vHP.z - skinZ));
    w = brown * (1.0 - face); ref = 0.093; tgt = uTop; on = uTopOn;
    // the blouse itself is painted on the body in the colour of the skin: a round neck (lower at the back) and two straps, measured in the file
    float ax = abs(vHP.x), neck = (vHP.z > 0.03 ? 1.07 : 1.055) + 7.5 * x2;
    float blouse = step(0.8, vHP.y) * step(vHP.y, 1.145) * (1.0 - smoothstep(0.092, 0.096, vHP.y > 1.03 ? ax : ax - 0.03)) * max(1.0 - smoothstep(neck - 0.002, neck + 0.002, vHP.y), smoothstep(0.062, 0.065, ax) * (1.0 - smoothstep(0.08, 0.083, ax)));
    if (blouse > 0.0) { w = blouse; ref = 0.56; tgt = uCream; on = uCreamOn; }
  }
  float skin = (uMode == 4 || uMode == 2) ? smoothstep(12.0, 18.0, hd) * (1.0 - smoothstep(36.0, 44.0, hd)) * smoothstep(0.76, 0.88, hv.z) * smoothstep(0.25, 0.35, hv.y) * (1.0 - w) : 0.0;
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 1.09, 1.4), skin);
  float k = clamp(lum / ref, 0.5, 1.6);
  diffuseColor.rgb = mix(diffuseColor.rgb, tgt * k * diffuse, w * on);
}
`;
const MODE = { Hero: 4, Outfit_dress: 1, Outfit_scarf: 5, Outfit_sleeve_l: 2, Outfit_sleeve_r: 2, Outfit_boot_a: 3, Outfit_boot_b: 3 };

function patch(m, mode) {
  if (m.userData.heroU) return m.userData.heroU;
  const U = m.userData.heroU = { uMode: { value: mode }, uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uCream: { value: new THREE.Color() }, uCreamOn: { value: 0 }, uTopOn: { value: 0 }, uBotOn: { value: 0 } };
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vHP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHP = position;');
    sh.fragmentShader = FS_HEAD + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\n' + FS_BODY + '#endif\n');
  };
  m.customProgramCacheKey = () => prevKey() + '|eqhero';
  m.needsUpdate = true; return U;
}

/** Ruby without anything bought: the painted file is brown on brown on orange, dark from behind; a white blouse and lighter hair and boots part it. */
export const HERO_COLORS = { hair: '#a85a2c', sleeves: '#fff4e4', cream: '#fff4e4', boots: '#9a6238' };
/** parts: { top, bottom, sleeves, cream (blouse and apron), boots, hair } as '#rrggbb' (or null for the painted original) */
export function tintHero(root, parts) {
  root.traverse((o) => {
    if (!o.isMesh || o.userData.outline || !o.material || !MODE[o.name]) return;
    const mode = MODE[o.name], mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      const U = patch(m, mode);
      const set = (key, hex, flag) => { U[key].value.set(hex || '#ffffff'); U[flag].value = hex ? 1 : 0; };
      if (mode === 1) { set('uTop', parts.top, 'uTopOn'); set('uBot', parts.bottom, 'uBotOn'); set('uCream', parts.cream, 'uCreamOn'); }
      else if (mode === 5) set('uTop', parts.top, 'uTopOn');
      else if (mode === 2) set('uTop', parts.sleeves || parts.top, 'uTopOn');
      else if (mode === 3) set('uTop', parts.boots, 'uTopOn');
      else if (mode === 4) { set('uTop', parts.hair, 'uTopOn'); set('uCream', parts.sleeves || parts.cream, 'uCreamOn'); }
    }
  });
}
