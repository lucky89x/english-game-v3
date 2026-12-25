// The portraits of the merchants of maps 4-12 (and of Poppy, the greengrocer of the village) for the shop window: the real model in the clothes of the map (game/hostlook.js), holding a blade of the land,
// before a simple view of that land. Same size and framing as the painted keepers of the first maps (head and chest in the upper square, the shop shows that).
import { THREE, renderer, scene, load } from './render.js';
import { FRIENDS } from '../../src/game/content.js';
import { dressFriend } from '../../src/game/hostlook.js';
import { buildGear } from '../../src/game/gearlook.js';

const W = 240, H = 320, K = 3;
/** sky top, sky bottom, far, near, and what stands on the horizon; clip and second of the pose; what is held, and in which hand; turn of the body. */
const SET = {
  omar: { sky: ['#fff3d0', '#ffd994'], far: '#f0b765', near: '#dd9a48', draw: 'dunes', hold: 'dune_blade', out: 0 },
  greta: { sky: ['#e6f4ff', '#c4e2f8'], far: '#9cc4e6', near: '#f4faff', draw: 'peaks', hold: 'frostpeak_blade', out: 0 },
  milo: { sky: ['#fbf3d8', '#dfe6bd'], far: '#b9b694', near: '#93a56c', draw: 'columns', hold: 'runic_blade' },
  nimbus: { sky: ['#cfeaff', '#f2fbff'], far: '#ffffff', near: '#ffffff', draw: 'clouds', hold: 'skyforged_blade' },
  thistle: { sky: ['#ffe9f4', '#ffd0e4'], far: '#f5a6c8', near: '#8fce76', draw: 'hills', hold: 'petal_blade' },
  cinder: { sky: ['#ffe2bd', '#ffb27a'], far: '#8a4a3c', near: '#6a3a34', draw: 'volcano', hold: 'ember_blade' },
  flint: { sky: ['#efe2ff', '#d0b8f6'], far: '#a884e4', near: '#7c5cc4', draw: 'crystals', hold: 'prism_blade' },
  bolt: { sky: ['#d9f6ff', '#a9e0f4'], far: '#6ea9cc', near: '#47759c', draw: 'city', hold: 'neon_blade' },
  poppy: { friend: 'greengrocer', sky: ['#dff4ff', '#f6fbe4'], far: '#a8d27c', near: '#7cb552', draw: 'garden', front: 'basket', turn: 0.2 },      // the greengrocer of the village: a basket of fruit in front of her in place of a blade
  dozy: { sky: ['#e6dcff', '#bfb0f2'], far: '#9a8ae0', near: '#7667c2', draw: 'moon', hold: 'starlight_blade' },
};
function background(x, s) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s.sky[0]); g.addColorStop(0.8, s.sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const poly = (c, pts) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); }, disc = (c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, hill = (c, a, b, rx, ry) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); };
  const cloud = (a, b, k, c = '#ffffff') => { for (const [u, v, r] of [[-22, 4, 14], [0, -4, 20], [22, 4, 15], [0, 8, 18]]) disc(c, a + u * k, b + v * k, r * k); };
  const D = {
    dunes() { disc('#fff9e2', 196, 44, 22); hill(s.far, 40, 250, 150, 70); hill(s.far, 220, 262, 120, 90); poly('#e6a857', [[14, 190], [52, 128], [92, 190]]); poly('#cf8c3e', [[52, 128], [92, 190], [66, 190]]); },
    peaks() { for (const [a, h, w] of [[36, 96, 74], [206, 70, 88], [120, 130, 70]]) { poly(s.far, [[a - w, 250], [a, h], [a + w, 250]]); poly('#ffffff', [[a - w * 0.28, h + (250 - h) * 0.28], [a, h], [a + w * 0.28, h + (250 - h) * 0.28], [a + 8, h + (250 - h) * 0.2], [a - 6, h + (250 - h) * 0.3]]); } for (const [a, b] of [[24, 40], [70, 70], [200, 34], [226, 120], [160, 60], [12, 130]]) disc('#ffffff', a, b, 3); },
    columns() { hill('#c9d49a', 120, 280, 180, 60); for (const [a, h] of [[18, 90], [58, 130], [186, 120], [222, 80]]) { x.fillStyle = s.far; x.fillRect(a - 11, h, 22, 180); x.fillStyle = '#d5d2b4'; x.fillRect(a - 11, h, 8, 180); x.fillRect(a - 16, h - 10, 32, 11); } },
    clouds() { disc('#fff3b8', 40, 40, 22); cloud(200, 60, 0.9); cloud(30, 130, 1); cloud(214, 176, 1.1); cloud(60, 230, 1.6); cloud(180, 246, 1.7); },
    hills() { hill('#ffb8d6', 30, 250, 110, 80); hill('#f8a8cc', 210, 256, 120, 96); for (const [a, b, c] of [[28, 60, '#ff86b8'], [206, 44, '#ffffff'], [222, 128, '#ff86b8'], [14, 146, '#ffffff'], [70, 28, '#ffffff']]) for (let i = 0; i < 5; i++) { const q = i * 1.2566; disc(c, a + Math.cos(q) * 6, b + Math.sin(q) * 6, 5); disc('#ffd84a', a, b, 4); } },
    volcano() { poly(s.far, [[-30, 260], [40, 100], [74, 100], [140, 260]]); poly('#ffcf4a', [[40, 100], [74, 100], [66, 136], [58, 116], [50, 150]]); cloud(58, 64, 0.8, '#c98f7c'); poly('#9a5644', [[130, 260], [212, 130], [280, 260]]); for (const [a, b] of [[200, 60], [178, 96], [226, 90], [110, 40]]) disc('#ff8a2e', a, b, 3); },
    crystals() { for (const [a, h, w, c] of [[20, 90, 26, '#b896f0'], [56, 150, 20, '#d8b4ff'], [220, 70, 28, '#b896f0'], [184, 140, 22, '#f0a8e8'], [100, 180, 18, '#a884e4']]) { poly(c, [[a - w, 270], [a - w * 0.8, h + 36], [a, h], [a + w * 0.8, h + 36], [a + w, 270]]); poly('rgba(255,255,255,.35)', [[a - w * 0.8, h + 36], [a, h], [a - 2, 270], [a - w, 270]]); } },
    city() { for (const [a, h, w, c] of [[6, 110, 40, '#7db8d8'], [50, 70, 34, '#8cc6e2'], [160, 96, 36, '#7db8d8'], [198, 52, 44, '#8cc6e2']]) { x.fillStyle = c; x.fillRect(a, h, w, 200); x.fillStyle = '#eafcff'; for (let r = 0; r < 9; r++) for (let q = 0; q < 3; q++) if ((r * 3 + q * 5 + a) % 4) x.fillRect(a + 6 + q * (w - 10) / 3, h + 10 + r * 16, 6, 8); } },
    moon() { disc('#fff6c8', 44, 56, 26); disc(s.sky[0], 56, 48, 23); for (const [a, b, r] of [[110, 28, 5], [190, 40, 6], [222, 100, 4], [18, 130, 5], [160, 84, 3]]) { x.fillStyle = '#fff2a8'; x.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; x.lineTo(a + Math.cos(q) * k, b + Math.sin(q) * k); } x.fill(); } cloud(28, 226, 1.4, '#d8ccfa'); cloud(214, 214, 1.5, '#d8ccfa'); },
    garden() { hill(s.far, 40, 258, 140, 74); hill(s.far, 220, 262, 120, 80); disc('#fff3b8', 40, 40, 20); cloud(196, 56, 0.8); for (const [a, b] of [[22, 176], [214, 168]]) { x.fillStyle = '#8a5a32'; x.fillRect(a - 5, b, 10, 60); disc('#5fa344', a, b - 12, 34); disc('#74b954', a - 10, b - 22, 20); for (const [u, v] of [[-14, -8], [10, -24], [14, 4], [-4, 8]]) disc('#e2412f', a + u, b - 12 + v, 5); } },
  };
  D[s.draw](); x.globalAlpha = 0.6; hill(s.near, 40, 300, 170, 58); hill(s.near, 210, 304, 150, 60); x.globalAlpha = 1; x.fillStyle = s.near; x.fillRect(0, 286, W, H - 286); hill(s.near, 120, 336, 170, 62);
}
/** A wicker basket of fruit and vegetables at the lower edge of the picture (the shop shows the upper square: it stays inside). */
function basket(x) {
  const line = '#46260f', ball = (c, a, b, r, hi = 'rgba(255,255,255,.45)') => { x.fillStyle = c; x.strokeStyle = line; x.lineWidth = 2; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); x.fillStyle = hi; x.beginPath(); x.ellipse(a - r * 0.35, b - r * 0.4, r * 0.28, r * 0.18, -0.6, 0, 7); x.fill(); };
  const leaf = (a, b, q) => { x.save(); x.translate(a, b); x.rotate(q); x.fillStyle = '#4c9a3a'; x.strokeStyle = line; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, -9, 5, 11, 0, 0, 7); x.fill(); x.stroke(); x.restore(); };
  const carrot = (a, b, q) => { x.save(); x.translate(a, b); x.rotate(q); for (const t of [-0.5, 0, 0.5]) { x.save(); x.rotate(t); leaf(0, 2, 0); x.restore(); } x.fillStyle = '#f58a26'; x.strokeStyle = line; x.lineWidth = 2; x.beginPath(); x.moveTo(-8, 0); x.quadraticCurveTo(0, -6, 8, 0); x.lineTo(0, 40); x.closePath(); x.fill(); x.stroke(); x.restore(); };
  x.save(); x.translate(178, 214); x.scale(0.92, 0.92);
  carrot(-34, -30, -0.35); carrot(34, -30, 0.4); ball('#e2412f', -18, -16, 15); leaf(-16, -30, 0.5); ball('#f7a21c', 14, -20, 15); ball('#8cc63f', -40, -6, 13); ball('#e2412f', 38, -6, 14); leaf(40, -19, -0.4); ball('#f6d23c', 0, -4, 13);
  x.fillStyle = '#c98b4a'; x.strokeStyle = line; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-56, 0); x.lineTo(56, 0); x.lineTo(44, 44); x.quadraticCurveTo(0, 54, -44, 44); x.closePath(); x.fill(); x.stroke();
  x.save(); x.clip(); x.fillStyle = 'rgba(120,70,30,.38)'; for (let r = 0; r < 5; r++) for (let q = -6; q < 6; q++) if ((r + q) % 2) x.fillRect(q * 11, r * 10, 10, 9); x.restore(); x.fillStyle = '#dfa663'; x.beginPath(); x.roundRect(-60, -5, 120, 11, 5); x.fill(); x.stroke(); x.restore();
}
export async function portrait(id, o = {}) {
  const s = { clip: 'Wave', t: 0.45, turn: 0.12, ...SET[id], ...o }, f = FRIENDS[s.friend || id], g = await load(f.file), root = g.scene;      // one use of each file at a time: the materials are put back below
  const keep = new Map(); root.traverse((m) => { if (m.isMesh) { keep.set(m, m.material); m.material = m.material.clone(); m.frustumCulled = false; } }); dressFriend(root, f);
  const clips = g.animations.length ? g.animations : (await load('chr_ngoc_adventurer_v04')).animations;      // the old people have no clips of their own, as in the game
  const mix = new THREE.AnimationMixer(root), clip = clips.find((c) => c.name === s.clip) || clips[0]; mix.clipAction(clip).play(); mix.setTime(s.t * clip.duration);
  const box = new THREE.Group(); box.add(root); box.rotation.y = s.turn; scene.add(box); box.updateMatrixWorld(true);
  const L = root.getObjectByName('handL'), R = root.getObjectByName('handR'), p = (b) => b.getWorldPosition(new THREE.Vector3()), up = p(L).y > p(R).y ? R : L;      // the goods are in the hand that does not wave
  const at = p(up), b = new THREE.Box3(), v = new THREE.Vector3(); root.traverse((m) => { if (!m.isMesh) return; const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); b.expandByPoint(v.applyMatrix4(m.matrixWorld)); } });
  const h = b.max.y - b.min.y, left = at.x < (b.min.x + b.max.x) / 2 ? -1 : 1, blade = new THREE.Group(); if (s.hold) blade.add(buildGear(s.hold, { icon: true })); blade.scale.setScalar(h * 0.62); blade.position.copy(at).add(new THREE.Vector3(left * (s.out ?? 0.075) * h, 0, 0.05 * h)); blade.rotation.set(0.12, 0.3, -left * 0.34); scene.add(blade);
  const half = h * 0.56, cx = (b.min.x + b.max.x) / 2 + left * h * (s.out === 0 ? 0.085 : 0.05), cam = new THREE.OrthographicCamera(-half * W / H, half * W / H, half, -half, 0.01, 50); cam.position.set(cx, b.min.y + h * 0.5 + h * 0.02, b.max.z + 4); cam.rotation.x = 0;
  renderer.setSize(W * K, H * K, false); renderer.render(scene, cam);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; background(x, s);
  const src = renderer.domElement, sil = document.createElement('canvas'); sil.width = W * K; sil.height = H * K; const sx = sil.getContext('2d'); sx.drawImage(src, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#46260f'; sx.fillRect(0, 0, W * K, H * K);
  x.fillStyle = 'rgba(60,34,20,.28)'; x.beginPath(); x.ellipse(W / 2, 303, 62, 11, 0, 0, 7); x.fill(); x.globalAlpha = 0.8; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.drawImage(sil, Math.cos(a) * 1.5, Math.sin(a) * 1.5, W, H); } x.globalAlpha = 1; x.drawImage(src, 0, 0, W, H); if (s.front === 'basket') basket(x);
  scene.remove(box); scene.remove(blade); box.remove(root); mix.stopAllAction(); mix.uncacheRoot(root); for (const [m, mat] of keep) m.material = mat; renderer.setSize(512, 512, false);
  return c.toDataURL('image/webp', 0.84);
}
