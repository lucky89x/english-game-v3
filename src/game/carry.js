// (25/12) How the hero carries a weapon. It hangs on the hand bone but is turned by itself: at rest a blade points forward, outward
// and down, a staff stands upright beside the hero with its foot just above the ground; walking and running it follows the hand a little; in a stroke it goes
// with the hand altogether (a staff leans back and comes down). Sizes are metres of the world, whatever the scale of the hand bone (Leo's is a half, and his body is stretched from front to back).
import * as THREE from 'three';
import { ITEMS } from '../core/rules.js';
import { lookOf } from '../core/gearlooks.js';

/** palm: the middle of the hand from the wrist while the arm hangs (metres; x < 0 outward); hand: its height above the ground; out, fwd: how far a staff leans outward and forward (radians), so that it clears the head and the shoulder pieces. */
const HOLD = { hero: { palm: [-0.027, -0.05, 0.05], hand: 0.62, out: 0.12, fwd: 0.1 }, girl1: { palm: [0.012, -0.072, 0.045], hand: 0.89, out: 0.1, fwd: 0.1 }, girl2: { palm: [-0.022, -0.1, 0.01], hand: 0.8, out: 0.1, fwd: 0.1 }, boy1: { palm: [-0.08, -0.045, 0.05], hand: 0.45, out: 0.3, fwd: 0.16 }, ngoc: { palm: [-0.03, -0.086, 0.01], hand: 0.81, out: 0.12, fwd: 0.1 } };
/** How long the whole weapon is (metres; the heroes stand about 1.6). */
const LONG = { blade: 0.98, greatblade: 1.32, staff: 1.5 };
const FIRST = { wood_sword: 0.82, iron_sword: 0.9, crystal_blade: 0.92 };
export const kindOf = (id) => { const it = ITEMS[id], l = lookOf(id); return it.kind === 'staff' ? 'staff' : l && l.kind === 'greatblade' ? 'greatblade' : 'blade'; };

const box = new THREE.Box3(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), I = new THREE.Quaternion();
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _h = new THREE.Quaternion(), _m = new THREE.Matrix4(), _t = new THREE.Vector3(), _t2 = new THREE.Quaternion();
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

const shapes = new Map();
/** The first swords and staffs were modelled small (gear_sword_*, weapon_*): grown to the size of today a blade would be a stick and the head of a staff a pumpkin. Blades are made broader, heads smaller. */
export function shaped(mesh, id, type = kindOf(id)) {
  const look = lookOf(id); if (look && look.kind !== 'paint') return mesh;
  if (!shapes.has(id)) {
    const g = new THREE.Group(); mesh.updateMatrixWorld(true); mesh.traverse((o) => { if (o.isMesh) g.add(new THREE.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld), o.material)); }); const b = new THREE.Box3().setFromObject(g, true), k = type === 'staff' ? 0.34 + 0.059 / (b.max.x - b.min.x) : 1.4;
    for (const o of g.children) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (type === 'staff') { if (y > 0.7) p.setXYZ(i, p.getX(i) * k, 0.7 + (y - 0.7) * k, p.getZ(i) * k); else p.setXYZ(i, p.getX(i) * 0.8, y, p.getZ(i) * 0.8); } else if (y > 0.1) p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * 1.25); } }
    shapes.set(id, g);
  }
  return shapes.get(id).clone(true);
}
/** Puts a weapon (grip at the origin, blade along +y) for the right hand; the caller adds it to the bone. root: the hero; hand: the bone; swing(): seconds left of the stroke (0.42 .. 0). */
export function carry(mesh, id, kind, root, hand, skeleton, swing) {
  const H = HOLD[kind] || HOLD.hero, type = kindOf(id), w = new THREE.Group(), inner = new THREE.Group(); mesh = shaped(mesh, id, type); inner.add(mesh); box.setFromObject(mesh, true);
  const k = (type === 'blade' && FIRST[id] || LONG[type]) / (box.max.y - box.min.y); inner.scale.setScalar(k);
  if (type === 'staff') inner.position.y = -(H.hand - 0.05) - box.min.y * k;      // the foot of the staff just above the ground, whoever holds it
  w.add(inner); w.name = 'weapon';
  // the hand of the bind pose (arm straight out to the side), brought down to hang: from there on the stroke counts
  const i = skeleton.bones.indexOf(hand), bind = new THREE.Quaternion(); new THREE.Matrix4().copy(skeleton.boneInverses[i]).invert().decompose(_t, bind, _s); const down = new THREE.Quaternion().setFromAxisAngle(Z, 1.3).multiply(bind).invert(); _s.set(1, 1, 1);
  const len = (box.max.y) * k, drop = Math.min(0.62, (H.hand - 0.1) / len), rest = new THREE.Quaternion();
  if (type === 'staff') rest.setFromEuler(new THREE.Euler(H.fwd, 0, H.out)); else { const flat = Math.sqrt(1 - drop * drop), y = new THREE.Vector3(-0.5 * flat, -drop, 0.866 * flat), z = new THREE.Vector3().crossVectors(y, new THREE.Vector3(0.866, 0, 0.5)).normalize(), x = new THREE.Vector3().crossVectors(y, z); rest.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
  w.matrixAutoUpdate = false;
  w.updateMatrixWorld = function () {
    const par = this.parent; if (!par) return; const left = swing ? swing() : 0, t = 1 - left / 0.42, hit = left > 0 ? smooth(t / 0.18) * smooth((1 - t) / 0.25) : 0, follow = type === 'staff' ? 0.16 : 0.4 * (1 - hit) + hit;
    root.getWorldQuaternion(_r); par.matrixWorld.decompose(_p, _h, _t);
    _q.copy(_r).invert().multiply(_h).multiply(down);      // how the hand is turned against its rest, in the hero's own frame
    _p.add(_d.set(...H.palm).applyQuaternion(_q).applyQuaternion(_r));
    _q.slerpQuaternions(I, _t2.copy(_q), follow); if (left > 0 && type === 'staff') _q.premultiply(_t2.setFromAxisAngle(X, t < 0.32 ? -0.5 * smooth(t / 0.32) : t < 0.62 ? -0.5 + 1.75 * smooth((t - 0.32) / 0.3) : 1.25 * (1 - smooth((t - 0.62) / 0.38))));      // a staff would stand on its head if it went with the raised hand: it leans back and comes down forward
    _q.multiply(rest).premultiply(_r);
    this.matrixWorld.compose(_p, _q, _s); this.matrix.copy(_m.copy(par.matrixWorld).invert()).multiply(this.matrixWorld); this.matrixWorldNeedsUpdate = false;
    for (const c of this.children) c.updateMatrixWorld(true);
  };
  w.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return w;
}
