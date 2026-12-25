// Measures the bodies of the heroes for the armour that is built on them (game/gearwear.js): how far the clothes stand out round the chest and the waist, where
// the joints are. Writes src/core/bodyfit.js. Run it again when a hero model (chr_hero, chr_girl1, …) changes:   node tools/gear/measure_bodies.mjs
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { serve } from '../../tests/shot.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/** kind of body -> file, the heights (in the model's own metres) between which the chest is measured, how far the chest stands in front of the bones, and what is farther from the middle than this is hair or an ornament, not clothes (Luna's hair hangs all round her back). */
const BODIES = { hero: ['chr_hero_v01', 0.72, 1.08, 0.085], girl1: ['chr_girl1_v01', 0.76, 1.12, 0.038, 0.112], girl2: ['chr_girl2_v01', 0.76, 1.16], boy1: ['chr_boy1_v01', 0.4, 0.78], ngoc: ['chr_ngoc_adventurer_v05', 0.86, 1.28] };
function measure([y0, y1, fwd = 0, most = 0.4]) {      // in the page; window.G = the loaded glTF
  const { THREE, G } = window, v = new THREE.Vector3(), w = new THREE.Vector3(), B = {}, tris = []; let sk = null; G.scene.updateMatrixWorld(true);
  G.scene.traverse((o) => {
    if (!o.isSkinnedMesh || (o.userData && o.userData.eq_hidden)) return; if (!sk) { sk = o.skeleton; sk.bones.forEach((b, i) => { v.setFromMatrixPosition(sk.boneInverses[i].clone().invert()); B[b.name.replace('.', '')] = [v.x, v.y, v.z]; }); }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    for (let i = 0; i < p.count; i += 3) { const V = [], W = {}; for (let j = i; j < i + 3; j++) { v.fromBufferAttribute(p, j).applyMatrix4(o.bindMatrix); V.push(v.toArray()); for (let q = 0; q < 4; q++) { const n = o.skeleton.bones[si.getComponent(j, q)].name.replace('.', ''); W[n] = (W[n] || 0) + sw.getComponent(j, q) / 3; } } tris.push([V, W]); }
  });
  const ray = new THREE.Ray(), hitAt = (list, o, d) => { ray.origin.fromArray(o); ray.direction.fromArray(d).normalize(); const out = []; for (const [V, W] of list) { const t = ray.intersectTriangle(v.fromArray(V[0]), w.fromArray(V[1]), new THREE.Vector3().fromArray(V[2]), false, new THREE.Vector3()); if (t) out.push([t.distanceTo(ray.origin), W]); } return out.sort((a, b) => a[0] - b[0]); };
  const last = (h, gap, far) => { let r = 0, W = null; for (const [d, q] of h) { if (d > far) break; if (d < 0.045) continue; if (r && d - r > gap) break; r = d; W = q; } return [r, W]; };      // the outermost layer of the clothes, not the hair that hangs behind
  const bone = (W, re) => Object.entries(W).reduce((s, [n, x]) => s + (re.test(n) ? x : 0), 0), torso = tris.filter(([, W]) => bone(W, /arm|hand|head/) < 0.4), N = 32, rows = [];
  const at = (n, y) => { const k = ['hips', 'spine', 'chest', 'neck'], i = Math.max(0, Math.min(2, k.findIndex((q) => B[q][1] > y) - 1 < 0 ? 2 : k.findIndex((q) => B[q][1] > y) - 1)), a = B[k[i]], b = B[k[i + 1]], t = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[n] + (b[n] - a[n]) * t; };
  for (let y = y0; y < y1 + 1e-6; y += 0.02) {
    const near = torso.filter(([V]) => Math.min(V[0][1], V[1][1], V[2][1]) <= y && Math.max(V[0][1], V[1][1], V[2][1]) >= y), x = at(0, y); let z = at(2, y) + fwd;
    for (let k = 0; k < 2; k++) { const f = last(hitAt(near, [x, y, z], [0, 0, 1]), 0.045, most)[0], b = last(hitAt(near, [x, y, z], [0, 0, -1]), 0.045, most)[0]; if (f && b) z += (f - b) / 2; }
    const R = [], w3 = [0, 0, 0]; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, [r, W] = last(hitAt(near, [x, y, z], [Math.sin(a), 0, Math.cos(a)]), 0.045, most); R.push(+r.toFixed(3)); if (W) { w3[0] += bone(W, /hips|thigh/); w3[1] += bone(W, /spine/); w3[2] += bone(W, /chest|neck|shoulder/); } }
    const s = w3[0] + w3[1] + w3[2] || 1; rows.push({ y: +y.toFixed(3), x: +x.toFixed(3), z: +z.toFixed(3), R, w: w3.map((q) => +(q / s).toFixed(2)) });
  }
  let top = 0, low = 9; for (const [V, W] of tris) for (const q of V) { if (bone(W, /head/) > 0.5) top = Math.max(top, q[1]); low = Math.min(low, q[1]); }
  const J = {}; for (const n of ['hips', 'spine', 'chest', 'neck', 'head', 'shoulderL', 'shoulderR', 'upper_armL', 'upper_armR']) J[n] = B[n].map((q) => +q.toFixed(3));
  return { J, rows, top: +top.toFixed(3), low: +low.toFixed(3) };
}
const { server, url } = await serve(), browser = await chromium.launch(); const page = await browser.newPage(); page.setDefaultTimeout(300000); const out = {};
try {
  page.on('pageerror', (e) => console.log('page:', e.message));
  await page.route('**/measure.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="importmap">{ "imports": { "three": "./vendor/three.module.min.js", "three/addons/": "./vendor/addons/" } }</script><script type="module">import * as THREE from "three"; import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"; window.THREE = THREE; window.load = async (f) => { window.G = await new GLTFLoader().loadAsync(`./assets/models/${f}.glb`); };</script>' }));
  await page.goto(url + 'measure.html'); await page.waitForFunction(() => window.load);
  for (const [kind, [file, ...span]] of Object.entries(BODIES)) { await page.evaluate((f) => window.load(f), file); out[kind] = await page.evaluate(measure, span); console.log(kind, out[kind].rows.length, 'rows'); }
} finally { await browser.close(); server.close(); }
const mm = (l) => l.map((q) => Math.round(q * 1000)).join(','), row = (r) => `[[${mm([r.y, r.x, r.z])}],[${mm(r.R)}],[${r.w.join(',')}]]`, joint = (J) => Object.entries(J).map(([n, p]) => `${n}: [${p.join(', ')}]`).join(', ');
fs.writeFileSync(path.join(root, 'src/core/bodyfit.js'), `// Written by tools/gear/measure_bodies.mjs from the hero models; do not edit by hand (hand-made corrections belong in game/gearwear.js FIT).
// For each body, in the bind pose (arms held out, the model's own size): the joints in metres; all other lengths in millimetres; the clothes round the chest, a row each 2 cm:
// [[y, x of the middle, z of the middle], [32 distances from the middle going round from the front over the left side, how much hips / spine / chest move the row]];
// the top of the head and the ground (metres).
export const BODY = {
${Object.entries(out).map(([k, b]) => `  ${k}: { J: { ${joint(b.J)} }, top: ${b.top}, low: ${b.low},\n    rows: [\n      ${b.rows.map(row).join(',\n      ')}] },`).join('\n')}
};
`); console.log('src/core/bodyfit.js');
