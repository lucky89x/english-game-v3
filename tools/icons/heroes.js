// The head pictures of the children's own heroes (assets/ui/hero_<id>.webp): the card at the top left, the list of players, the choice of the hero. The real model with the light and
// the colours it has in the game (game/herolight.js, game/herotint.js), seen from the front, before a round of one colour each.
import { THREE, renderer, scene, load } from './render.js';
import { HERO_FILES } from '../../src/core/icons.js';
import { tintHero, HERO_COLORS } from '../../src/game/herotint.js';
import { lightHero } from '../../src/game/herolight.js';
import { tintBody, setHairStyle } from '../../src/game/tint.js';

const W = 176, K = 4;
/** two colours of the ground behind; clip and second of the pose; turn of the body; r: half the height of the picture as a share of the hero's height; up: how far its middle lies under the top of the head. */
const SET = {
  hero: { sky: ['#fff0c4', '#f6b86a'], turn: 0.24, r: 0.225, up: 0.2, dx: -0.03 },
  girl1: { sky: ['#e6ecff', '#a9b6ee'], turn: -0.24, r: 0.108, up: 0.097 },
  girl2: { sky: ['#dff6ff', '#8fd0ee'], turn: 0.24, r: 0.128, up: 0.125 },
  boy1: { sky: ['#e6f7d6', '#9ad18a'], turn: -0.24, r: 0.3, up: 0.265 },
  ngoc: { sky: ['#ffe6de', '#f3b09c'], turn: 0.24 },
};
export async function head(id, o = {}) {
  const s = { clip: 'Idle', t: 0.2, r: 0.235, up: 0.205, ...SET[id], ...o }, g = await load(HERO_FILES[id]), root = g.scene;
  root.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.frustumCulled = false; if (id !== 'ngoc' && m.material.color) m.material.color.setScalar(1.15); } });
  if (id === 'ngoc') { tintBody(root, { hair: '#8c4a22', top: '#f4e9d2', bottom: '#cfb487' }); setHairStyle(root, 'short'); }
  if (id === 'hero') tintHero(root, { top: null, bottom: null, sleeves: HERO_COLORS.sleeves, cream: HERO_COLORS.cream, boots: HERO_COLORS.boots, hair: HERO_COLORS.hair });
  lightHero(root);
  const mix = new THREE.AnimationMixer(root), clip = g.animations.find((c) => c.name === s.clip) || g.animations[0]; mix.clipAction(clip).play(); mix.setTime(s.t * clip.duration);
  const box = new THREE.Group(); box.add(root); box.rotation.y = s.turn; scene.add(box); box.updateMatrixWorld(true);
  const b = new THREE.Box3(), v = new THREE.Vector3(); root.traverseVisible((m) => { if (!m.isMesh) return; const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); b.expandByPoint(v.applyMatrix4(m.matrixWorld)); } });
  const h = b.max.y - b.min.y, hb = root.getObjectByName('head'), at = hb ? hb.getWorldPosition(new THREE.Vector3()) : b.getCenter(new THREE.Vector3()), half = h * s.r, cy = b.max.y - h * s.up;
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 50); cam.position.set(at.x + (s.dx || 0), cy, b.max.z + 4);
  renderer.setSize(W * K, W * K, false); renderer.render(scene, cam);
  const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const gr = x.createRadialGradient(W * 0.5, W * 0.38, W * 0.05, W * 0.5, W * 0.5, W * 0.72); gr.addColorStop(0, s.sky[0]); gr.addColorStop(1, s.sky[1]); x.fillStyle = gr; x.fillRect(0, 0, W, W);
  const src = renderer.domElement, sil = document.createElement('canvas'); sil.width = sil.height = W * K; const sx = sil.getContext('2d'); sx.drawImage(src, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#46260f'; sx.fillRect(0, 0, W * K, W * K);
  x.globalAlpha = 0.75; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.drawImage(sil, Math.cos(a) * 1.4, Math.sin(a) * 1.4, W, W); } x.globalAlpha = 1; x.drawImage(src, 0, 0, W, W);
  scene.remove(box); renderer.setSize(512, 512, false);
  return c.toDataURL('image/webp', 0.86);
}
