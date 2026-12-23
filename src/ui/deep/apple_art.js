// (22/12, turn 142) The things of Hana's Harvest that stand in the 3D orchard (rules: core/deep/apple.js): the falling fruit, a dark spot where each one will
// land, the basket on the hero's head that fills up, the rings to stand in, the compost heap, and on level 3 the long table, the ladder, the barrels, the five
// baskets and the sheep. Only game/minigames.js imports this file: three.js is not there in the tests. Everything is made of a few merged meshes in one
// group, which goes away with dispose().
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLACES, SLOTS, zonesOf } from '../../core/deep/apple.js';
import { peek } from '../../world/common.js';
import { Fair, Grove, keyShape } from './apple_art2.js';

const COL = new THREE.Color();
/** One piece of a merged mesh: a geometry with one colour, moved and turned. */
export function part(geo, col, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new Float32Array(n * 3); COL.set(col); for (let i = 0; i < n; i++) { c[i * 3] = COL.r; c[i * 3 + 1] = COL.g; c[i * 3 + 2] = COL.b; } for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))); return g;
}
export const ball = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), rod = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), plank = (w, h, d) => new THREE.BoxGeometry(w, h, d), hoop = (r, q, n = 18) => new THREE.TorusGeometry(r, q, 6, n);
export const matte = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, ...o });

/** The shapes of the fruit: { red, green, gold, rotten, pear, plum }, about 0.6 m across, much bigger than real ones so that a child sees which is which. */
function fruitShapes() {
  const leaf = (y) => part(ball(0.11, 6, 5), 0x4fa03c, 0.11, y, 0, { rz: 0.5, sx: 1.2, sy: 0.3, sz: 0.7 }), stalk = (y) => part(rod(0.022, 0.03, 0.17, 5), 0x6a4420, 0, y, 0, { rz: -0.15 }), apple = (c, more = []) => mergeGeometries([part(ball(0.29), c, 0, 0, 0, { sy: 0.92 }), stalk(0.3), ...more]);
  const pear = new THREE.LatheGeometry([[0, -0.32], [0.16, -0.31], [0.28, -0.2], [0.3, -0.07], [0.23, 0.08], [0.14, 0.2], [0.11, 0.3], [0.05, 0.36], [0, 0.37]].map(([x, y]) => new THREE.Vector2(x, y)), 12);
  return { red: apple(0xd81e1e, [leaf(0.31)]), green: apple(0x86c832, [leaf(0.31)]), gold: apple(0xffbe1e, [leaf(0.31)]), rotten: apple(0x6e5230, [part(ball(0.12, 7, 6), 0x33260f, 0.17, 0.05, 0.16), part(ball(0.1, 7, 6), 0x33260f, -0.2, -0.08, 0.13), part(ball(0.09, 7, 6), 0x90a84a, 0.02, 0.14, -0.2)]), pear: mergeGeometries([part(pear, 0xf0d02c), stalk(0.43), leaf(0.42)]), plum: mergeGeometries([part(ball(0.24), 0x6a2ea0, 0, 0, 0, { sy: 1.22 }), stalk(0.33), leaf(0.34)]) };
}
const wicker = (r, h) => [part(new THREE.CylinderGeometry(r, r * 0.76, h, 14, 1, true), 0xd89c52, 0, h / 2, 0), part(new THREE.CircleGeometry(r * 0.76, 14), 0x9a6530, 0, 0.03, 0, { rx: -Math.PI / 2 }), part(hoop(r, 0.045), 0xa86a30, 0, h, 0, { rx: Math.PI / 2 }), part(hoop(r * 0.89, 0.028), 0xb87a3a, 0, h * 0.5, 0, { rx: Math.PI / 2 })];
/** A small sign with an English word over a thing. */
function sign(s) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 256; cv.height = 64; c.font = '800 34px sans-serif'; const w = Math.min(250, c.measureText(s).width + 36); c.fillStyle = '#fff6dc'; c.strokeStyle = '#7a4a20'; c.lineWidth = 5; c.beginPath(); c.roundRect(128 - w / 2, 6, w, 52, 16); c.fill(); c.stroke(); c.fillStyle = '#4a2a10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 128, 34, w - 20);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false })); sp.scale.set(2, 0.5, 1); sp.renderOrder = 5; return sp;
}
/** How high the head of the hero is over the feet: the body as it stands (through its bones: the file of a hero may be of another size), without a sword or a pet. */
function headOf(root) {
  let top = 0; const b = new THREE.Box3(); if (root) { root.updateWorldMatrix(true, true); const y0 = root.getWorldPosition(new THREE.Vector3()).y; root.traverse((o) => { if (!o.isSkinnedMesh || !o.visible) return; o.computeBoundingBox(); b.copy(o.boundingBox).applyMatrix4(o.matrixWorld); o.boundingBox = null; top = Math.max(top, b.max.y - y0); }); } return top > 0.8 && top < 2.6 ? top : 1.65;
}
/** Everything of one visit. root: the group of the village, pool: the falling things of the game ({ m, live, x, y, z, kind }), ground(x, z), hero: the model of the player. */
export class HarvestArt {
  constructor({ root, pool, level, ground, hero = null }) {
    const g = this.g = new THREE.Group(); g.name = 'harvest'; root.add(g); this.pool = pool; this.ground = ground; this.hero = hero; this.t = 0; this.todo = []; this.more = null; this.flights = []; this.level = level; this.free = []; this.shapes = fruitShapes(); this.mat = peek(matte({ roughness: 0.42 })); this.shine = peek(matte({ roughness: 0.3, emissive: 0xc07800, emissiveIntensity: 0.55 }));
    this.was = pool.map((f) => [f.m.geometry, f.m.material]); const dark = new THREE.MeshBasicMaterial({ color: 0x1e3010, transparent: true, opacity: 0.34, depthWrite: false }), disc = new THREE.CircleGeometry(1, 20); this.free.push(dark, disc, this.mat, this.shine);
    this.spots = pool.map(() => { const m = new THREE.Mesh(disc, dark); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; g.add(m); return m; });
    // the basket on the head: eight places, five below and three on top
    const wood = matte({ side: THREE.DoubleSide }); this.wood = wood; this.free.push(wood); this.head = new THREE.Group(); const own = new THREE.Mesh(mergeGeometries(wicker(0.44, 0.3)), wood); own.castShadow = true; this.head.add(own); this.up = headOf(hero) - 0.06; g.add(this.head);
    this.load = Array.from({ length: SLOTS }, (_, i) => { const m = new THREE.Mesh(this.shapes.red, this.mat), a = i < 5 ? i * Math.PI * 0.4 : (i - 5) * Math.PI * 2 / 3 + 0.4, r = i < 5 ? 0.25 : 0.14; m.position.set(Math.cos(a) * r, i < 5 ? 0.24 : 0.46, Math.sin(a) * r); m.rotation.set(0.3 * Math.sin(i * 2), i, 0.3 * Math.cos(i * 3)); m.scale.setScalar(0.62); m.visible = false; m.castShadow = true; this.head.add(m); return m; });
    // the rings
    const rim = new THREE.RingGeometry(0.93, 1, 40), fill = new THREE.CircleGeometry(0.93, 36); this.free.push(rim, fill); this.rings = {};
    for (const id of zonesOf(level)) { const p = PLACES[id], a = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: id === 'compost' ? 0xffa04a : 0xfff2a0, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })), b = new THREE.Mesh(fill, new THREE.MeshBasicMaterial({ color: id === 'compost' ? 0xff8a2a : 0xffd83a, transparent: true, opacity: 0.55, depthWrite: false })), y = Math.max(...[0, 1, 2, 3].map((i) => ground(p.stand[0] + Math.cos(i * 1.57) * p.r * 0.8, p.stand[1] + Math.sin(i * 1.57) * p.r * 0.8)), ground(...p.stand)); for (const m of [a, b]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.position.set(p.stand[0], y + (m === a ? 0.07 : 0.06), p.stand[1]); m.scale.setScalar(p.r); g.add(m); this.free.push(m.material); } b.scale.setScalar(0.001); this.rings[id] = { a, b, r: p.r }; }
    this.build(level); if (level > 3) this.shapes.key = keyShape(); for (const s of Object.values(this.shapes)) this.free.push(s);
  }
  put(parts, x, z, y = 0) { const m = new THREE.Mesh(mergeGeometries(parts), this.wood); m.position.set(x, this.ground(x, z) + y, z); m.castShadow = m.receiveShadow = true; this.g.add(m); this.free.push(m.geometry); return m; }
  label(s, x, z, h) { const sp = sign(s); sp.position.set(x, this.ground(x, z) + h, z); this.g.add(sp); this.free.push(sp.material.map, sp.material); return sp; }
  build(level) {
    const [cx, cz] = PLACES.compost.at, heap = [part(ball(0.75, 12, 8), 0x8a6034, 0, 0.12, 0, { sy: 0.75 }), part(ball(0.4, 9, 7), 0x9c7040, 0.42, 0.2, 0.2, { sy: 0.8 }), part(ball(0.4, 9, 7), 0x7a522a, -0.4, 0.16, 0.12, { sy: 0.8 })];
    for (const [i, c] of [0x7ea03a, 0xd8a63a, 0x5f8f30, 0xb85a2a, 0x8fb045, 0xc98a30].entries()) heap.push(part(ball(0.17, 6, 5), c, Math.cos(i * 1.1) * 0.45, 0.6 - (i % 3) * 0.07, Math.sin(i * 1.1) * 0.4, { sx: 1.3, sy: 0.35, rz: i }));
    for (const [x, z, w, d] of [[0, 0.72, 2, 0.1], [0, -0.72, 2, 0.1], [0.95, 0, 0.1, 1.5], [-0.95, 0, 0.1, 1.5]]) heap.push(part(plank(w, 0.3, d), 0xa06a34, x, 0.16, z)); for (const x of [-0.95, 0.95]) for (const z of [-0.72, 0.72]) heap.push(part(plank(0.14, 0.62, 0.14), 0x855428, x, 0.31, z)); this.put(heap, cx, cz); this.label('compost heap', cx, cz, 1.55);
    if (level > 3) { if (level === 5) this.addSheep(); return; } if (level !== 3) return;
    // the long table (one basket on its left end, one under its right end), the step-ladder, the barrels
    const P = PLACES, tx = (P.on.at[0] + P.under.at[0]) / 2, tz = P.on.at[1], wide = P.under.at[0] - P.on.at[0] + 1.9, table = [part(plank(wide, 0.12, 1.25), 0xc98a4a, 0, 1.12, 0), part(plank(wide, 0.05, 0.03), 0xe0aa68, 0, 1.13, 0.63), part(plank(wide - 0.3, 0.13, 0.09), 0x9a6230, 0, 0.99, -0.5)]; for (const x of [-wide / 2 + 0.12, 0, wide / 2 - 0.12]) for (const z of [-0.5, 0.5]) table.push(part(plank(0.13, 1.08, 0.13), 0xa86c34, x, 0.54, z)); this.put(table, tx, tz); this.label('table', tx, tz, 2.45);
    const [lx, lz] = P.ladder.at, ladder = []; for (const s of [-1, 1]) for (const z of [-0.42, 0.42]) ladder.push(part(plank(0.11, 2.75, 0.09), z > 0 ? 0xb8783a : 0x9a6230, s * 0.52, 1.3, z, { rz: s * 0.29 })); for (const [h, w] of [[0.95, 1.3], [1.45, 1], [1.95, 0.72]]) for (const z of [-0.42, 0.42]) ladder.push(part(plank(w, 0.08, 0.13), 0xd09a58, 0, h, z)); ladder.push(part(plank(0.62, 0.09, 1.02), 0xe0aa68, 0, 2.6, 0)); this.put(ladder, lx, lz); this.label('ladder', lx, lz, 3.25);
    const [bx, bz] = P.barrels.at, tun = new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.47, 0.35], [0.5, 0.6], [0.47, 0.85], [0.36, 1.2], [0.3, 1.2], [0, 1.16]].map(([x, y]) => new THREE.Vector2(x, y)), 14); for (const s of [-1, 1]) { this.put([part(tun.clone(), 0xb0703a), part(hoop(0.475, 0.035), 0x6a707c, 0, 0.32, 0, { rx: Math.PI / 2 }), part(hoop(0.475, 0.035), 0x6a707c, 0, 0.88, 0, { rx: Math.PI / 2 })], bx + s * 1.05, bz); this.label('barrel', bx + s * 1.05, bz, 1.6); }
    for (const id of ['on', 'under', 'gap', 'ladder', 'barrels']) this.put(wicker(0.42, 0.42), P[id].at[0], P[id].at[1], id === 'on' ? 1.18 : 0.02);
    this.addSheep();
  }
  addSheep() {
    // the sheep: it comes out where the fruit went into the wrong basket
    const wool = [[0, 0.72, 0, 0.42], [-0.34, 0.74, 0, 0.34], [0.3, 0.76, 0, 0.35], [0, 0.95, 0.05, 0.32], [-0.1, 0.7, 0.24, 0.3], [0.1, 0.7, -0.24, 0.3]].map(([x, y, z, r]) => part(ball(r, 9, 7), 0xf6f0e4, x, y, z)); for (const x of [-0.3, 0.3]) for (const z of [-0.18, 0.18]) wool.push(part(rod(0.055, 0.05, 0.45, 6), 0x4a3c44, x, 0.22, z)); wool.push(part(ball(0.21, 9, 7), 0x5a4a52, 0.66, 0.9, 0, { sx: 1.2, sy: 1.05 }), part(ball(0.15, 7, 6), 0xf6f0e4, 0.6, 1.1, 0)); for (const z of [-0.2, 0.2]) wool.push(part(ball(0.09, 6, 5), 0x5a4a52, 0.58, 0.98, z, { sy: 0.5, sz: 1.5 })); for (const z of [-0.1, 0.1]) wool.push(part(ball(0.045, 6, 5), 0xffffff, 0.83, 0.97, z), part(ball(0.025, 5, 4), 0x141014, 0.87, 0.97, z)); this.sheep = this.put(wool, 0, 0); this.sheep.visible = false; this.sheepT = 0;
  }
  look(m, kind) { m.geometry = this.shapes[kind] || this.shapes.red; m.material = kind === 'gold' || kind === 'key' ? this.shine : this.mat; }
  /** What the rules report. */
  event(name, d) {
    if (name === 'shoo' || name === 'fed' || name === 'peck' || name === 'shake' || name === 'feast' || name === 'check' || name === 'order') this.todo.push([name, d]);
    if (name === 'spawn') { this.look(d.m, d.kind); d.m.rotation.set(0, Math.random() * 6, 0); d.m.scale.setScalar(1); } else if (name === 'tip') this.toss(d);
    else if (name === 'check' && d.kind === 'sheep' && this.sheep && PLACES[d.z]) { const [x, z] = PLACES[d.z].stand; this.sheep.position.set(x + 0.9, this.ground(x + 0.9, z), z - 0.35); this.sheep.rotation.y = 2.4; this.sheepT = 4; }
  }
  /** The top fruit flies from the head into the heap. */
  toss(kind) { const m = new THREE.Mesh(this.shapes.red, this.mat), [x, z] = PLACES.compost.at; this.look(m, kind); m.scale.setScalar(0.62); this.g.add(m); this.flights.push({ m, t: 0, a: this.head.position.clone().add(new THREE.Vector3(0, 0.4, 0)), b: new THREE.Vector3(x, this.ground(x, z) + 0.6, z) }); }
  /** h: the rules, pos: the feet of the hero. */
  update(dt, h, pos) {
    this.t += dt; const play = h.phase === 'play'; if (h.scene && !this.more) this.more = this.level === 5 ? new Fair(this, h) : new Grove(this, h); if (this.more) { for (const [n, d] of this.todo) this.more.event(n, d, h); this.more.update(dt, h, pos); } this.todo.length = 0;
    this.pool.forEach((f, i) => { const s = this.spots[i]; f.m.visible = f.live; s.visible = f.live; if (!f.live) return; const g = this.ground(f.x, f.z); f.m.position.set(f.x, g + f.y, f.z); f.m.rotation.y += dt * 1.6; f.m.rotation.z = Math.sin(this.t * 3 + i) * 0.18; s.position.set(f.x, g + 0.05, f.z); s.scale.setScalar(0.62 - Math.min(0.34, f.y * 0.06)); });
    const up = this.hero ? this.hero.position.y : pos.y === undefined ? this.ground(pos.x, pos.z) : pos.y; this.head.position.set(pos.x, up + this.up, pos.z); this.head.rotation.y = this.hero ? this.hero.rotation.y : 0; this.load.forEach((m, i) => { const k = h.basket[i]; m.visible = !!k; if (k) this.look(m, k); });
    for (const [id, r] of Object.entries(this.rings)) { if (h.level === 5) { r.a.visible = r.b.visible = h.zones.includes(id) && h.phase !== 'feast'; } const on = play && h.zone === id && h.ready(id), k = on ? Math.min(1, h.hold / (h.level === 5 ? h.need(id) : 0.9)) : 0; r.a.material.opacity = play ? (h.basket.length ? 0.75 + Math.sin(this.t * 4) * 0.2 : 0.4) : 0.3; r.b.scale.setScalar(Math.max(0.001, k * r.r)); r.a.scale.setScalar(r.r * (h.zone === id ? 1.04 : 1)); }
    for (const q of this.flights) { q.t += dt * 2.2; const k = Math.min(1, q.t); q.m.position.lerpVectors(q.a, q.b, k); q.m.position.y += Math.sin(Math.PI * k) * 0.9; q.m.rotation.x += dt * 9; if (q.t >= 1) q.m.removeFromParent(); } this.flights = this.flights.filter((q) => q.t < 1);
    if (this.sheep) { this.sheepT -= dt; const s = this.sheep; s.visible = this.sheepT > 0; if (s.visible) { const k = Math.min(1, (4 - this.sheepT) * 3, this.sheepT * 3); s.scale.setScalar(Math.max(0.01, k) * 1.15); s.position.y += (this.ground(s.position.x, s.position.z) + Math.abs(Math.sin(this.t * 7)) * 0.13 - s.position.y) * 0.5; } }
  }
  /** The orchard as it was. */
  dispose() { if (this.more) this.more.dispose(); this.pool.forEach((f, i) => { [f.m.geometry, f.m.material] = this.was[i]; f.m.rotation.set(0, 0, 0); f.m.visible = false; }); this.g.removeFromParent(); this.head.children[0].geometry.dispose(); for (const x of this.free) x.dispose(); }
}
