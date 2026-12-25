// (25/12, turn 155) Paints a host of a mini game: host.tint multiplies everything (as before), host.look (core/hostlooks.js) gives hair and clothes their
// own colours and leaves the skin alone. The dye is worked out in the shader from the model's own picture: no second picture in memory, and
// every dyed host shares one program.
import * as THREE from 'three';
import { tintBody } from './tint.js';

const MAX = 8;
const FS = `
uniform int uDyeN; uniform vec4 uDyeHS[${MAX}]; uniform vec4 uDyeVY[${MAX}]; uniform vec4 uDyeX[${MAX}]; uniform vec4 uDyeTo[${MAX}]; varying vec3 vDyePos;
vec3 dyeHsv(vec3 c) { float v = max(c.r, max(c.g, c.b)), d = v - min(c.r, min(c.g, c.b)), h = 0.0;
  if (d > 1e-4) { if (v == c.r) h = mod((c.g - c.b) / d, 6.0); else if (v == c.g) h = (c.b - c.r) / d + 2.0; else h = (c.r - c.g) / d + 4.0; }
  return vec3(h * 60.0, v > 1e-4 ? d / v : 0.0, v); }
float dyeIn(float x, float a, float b, float soft) { return smoothstep(a - soft, a + soft, x) * (1.0 - smoothstep(b - soft, b + soft, x)); }
vec3 dyed(vec3 c) {
  vec3 q = dyeHsv(pow(max(c, 0.0), vec3(1.0 / 2.2)));
  vec3 sum = vec3(0.0); float rest = 1.0;
  for (int i = 0; i < ${MAX}; i++) { if (i >= uDyeN || rest < 0.01) break;
    vec4 hs = uDyeHS[i], vy = uDyeVY[i], X = uDyeX[i], to = uDyeTo[i];
    float h = hs.x > hs.y ? max(1.0 - smoothstep(hs.y - 3.0, hs.y + 3.0, q.x), smoothstep(hs.x - 3.0, hs.x + 3.0, q.x)) : dyeIn(q.x, hs.x, hs.y, 3.0);
    float w = rest * h * dyeIn(q.y, hs.z, hs.w, 0.05) * dyeIn(q.z, vy.x, vy.y, 0.04) * dyeIn(vDyePos.y, vy.z, vy.w, 0.012) * dyeIn(vDyePos.x, X.x, X.y, 0.008) * dyeIn(vDyePos.z, X.z, X.w, 0.012);
    if (to.w < -1.5) sum += w * c; else if (to.w < 0.0) { if (w > 0.4) discard; w = 0.0; } else sum += w * to.rgb * pow(clamp(q.z / to.w, 0.0, 1.35), 2.2);
    rest -= w; }
  return sum + rest * c; }
`;
function dye(m, rules) {
  const fill = (of, def) => Array.from({ length: MAX }, (_, i) => (rules[i] ? of(rules[i]) : def())), zero = () => new THREE.Vector4(), range = (r, lo, hi) => r || [lo, hi];
  const U = {
    uDyeN: { value: Math.min(MAX, rules.length) }, uDyeHS: { value: fill((r) => new THREE.Vector4(...range(r.h, -9, 369), ...open01(r.s)), zero) },
    uDyeVY: { value: fill((r) => new THREE.Vector4(...open01(r.v), ...range(r.y, -9, 9)), zero) }, uDyeX: { value: fill((r) => new THREE.Vector4(...range(r.x, -9, 9), ...range(r.z, -9, 9)), zero) },
    uDyeTo: { value: fill((r) => { const c = new THREE.Color(r.to || '#ffffff'); return new THREE.Vector4(c.r, c.g, c.b, r.keep ? -2 : r.cut ? -1 : r.mid || 0.8); }, zero) },
  };
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vDyePos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDyePos = position;');
    sh.fragmentShader = FS + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\ndiffuseColor.rgb = diffuse * dyed(sampledDiffuseColor.rgb);\n#endif\n');
  };
  m.customProgramCacheKey = () => prevKey() + '|eqdye'; m.userData.dye = rules; m.needsUpdate = true;
}
/** 0 and 1 mean "no limit": the soft edge must not cut black, white and full colours. */
const open01 = (r) => { const [a, b] = r || [0, 1]; return [a <= 0 ? -1 : a, b >= 1 ? 2 : b]; };
/** Dresses the body of a host. Its materials must be its own already (main.js ownLook makes them). */
export function dressHost(root, { tint, look } = {}) {
  if (look && look.parts) tintBody(root, look.parts);
  const t = new THREE.Color(...(tint || [1, 1, 1]));
  root.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { if (m.color) m.color.multiply(t); if (look && look.dye && m.map) dye(m, look.dye); } });
}
/** (turn 156) Dresses a friend, a resident or her copy (the guest at home): f.look (core/friendlooks.js), f.mul brightens a Tripo model. A body with a look must have its own materials.
 *  The first friend with a model wears the materials of the file itself, so a copy made later has been brightened already: `raw` remembers the colour of the file,
 *  and a guest at home is neither lighter nor darker than in her land. */
export function dressFriend(root, f) {
  root.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.color) { if (m.userData.raw) m.color.fromArray(m.userData.raw); else m.userData.raw = m.color.toArray(); } });
  dressHost(root, { look: f.look, tint: f.mul ? [f.mul, f.mul, f.mul] : null });
}
