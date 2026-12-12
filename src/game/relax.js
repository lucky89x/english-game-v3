// Relaxed arms (24/11). The new character models are modelled with the arms held out straight, and their clips keep that pose, so the people
// look stiff. When a model is loaded this lowers both upper arms in every clip (the clips keep their own motion on top) and, if the walk and
// run clips barely move the arms, adds a gentle swing. Works on the rest pose: the arm direction is turned towards "down, a little outward".
import * as THREE from 'three';

const ARM = /^upper_?arm\.?([LR])$/i;
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _pi = new THREE.Quaternion(), _r = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();

/** gltf: { scene, animations }. Returns the report { arms: n, clips: k } (arms 0 when the model has no such bones; clips = clips lowered).
 *  (25/11) Each clip is measured in its OWN first pose: a clip whose arms already hang down (the new models of 24/11) is left alone, because
 *  turning the T-pose rest direction to "down" on top of an arm that is already down pushed it inside the body ("the people lost their arms"). */
export function relaxArms(gltf, opts = {}) {
  const { out = 0.2, swing = 0, already = 0.9 } = opts;      // (12/12) the old sine swing is off: swingArms below writes a real one, in step with the feet
  if (!gltf || !gltf.scene || !gltf.animations || !gltf.animations.length || gltf.scene.userData.relaxed) return { arms: 0, clips: 0 };
  gltf.scene.userData.relaxed = true; gltf.scene.updateMatrixWorld(true);
  const arms = [];
  gltf.scene.traverse((o) => { const m = ARM.exec(o.name || ''); if (m && o.isBone && o.children[0]) arms.push({ bone: o, side: m[1].toUpperCase() }); });
  if (arms.length < 2) return { arms: 0, clips: 0 };
  const cx = arms.reduce((s, a) => s + a.bone.getWorldPosition(_v).x, 0) / arms.length;
  const down = new THREE.Vector3(0, -1, 0), axisX = new THREE.Vector3(1, 0, 0), mixer = new THREE.AnimationMixer(gltf.scene);
  const rest = new Map(); gltf.scene.traverse((o) => { if (o.isBone) rest.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone()]); });
  let lowered = 0;
  for (const clip of gltf.animations) {
    mixer.stopAllAction(); const act = mixer.clipAction(clip); act.play(); mixer.setTime(0); gltf.scene.updateMatrixWorld(true);      // the clip's own first pose
    const fix = new Map();
    for (const a of arms) {
      const b = a.bone, child = b.children.find((c) => c.isBone) || b.children[0];
      b.getWorldPosition(_a); child.getWorldPosition(_b); const dir = _b.sub(_a).normalize(); const sgn = _a.x >= cx ? 1 : -1;
      if (dir.angleTo(down) < already) { fix.set(b.name, { off: null, sgn }); continue; }      // already hanging: keep the pose
      const want = _w.set(sgn * Math.sin(out), -Math.cos(out), 0.0).normalize();
      _r.setFromUnitVectors(dir, want); b.parent.getWorldQuaternion(_p); _pi.copy(_p).invert();
      fix.set(b.name, { off: _pi.clone().multiply(_r).multiply(_p), sgn });
    }
    act.stop(); mixer.uncacheAction(clip);
    if ([...fix.values()].some((f) => f.off)) lowered++;
    const walky = /walk|run|move/i.test(clip.name);
    for (const t of clip.tracks) {
      const m = /^(.*)\.quaternion$/.exec(t.name); if (!m) continue;
      const f = fix.get(m[1]) || fix.get(m[1].replace(/^upper_arm/, 'upper_arm.')); if (!f || (!f.off && !walky)) continue;
      if (!f.off && walky) { const v = t.values; let moves = 0; for (let i = 4; i < v.length; i += 4) moves = Math.max(moves, 1 - Math.abs(v[i] * v[0] + v[i + 1] * v[1] + v[i + 2] * v[2] + v[i + 3] * v[3])); if (moves > 0.002) continue; }      // the clip swings its own arms
      const v = t.values, n = t.times.length, dur = clip.duration || 1;
      for (let i = 0; i < n; i++) {
        _q.fromArray(v, i * 4); if (f.off) _q.premultiply(f.off);
        if (walky && swing) { const ph = (t.times[i] / dur) * Math.PI * 2, ang = Math.sin(ph) * swing * -f.sgn; _r.setFromAxisAngle(axisX, ang); _q.premultiply(_r); }
        _q.toArray(v, i * 4);
      }
    }
  }
  let swung = 0;
  for (const clip of gltf.animations) { const S = /run/i.test(clip.name) ? SWING.run : /walk|move/i.test(clip.name) ? SWING.walk : null; if (S) swung += swingArms(gltf.scene, mixer, clip, arms, cx, S); }
  mixer.uncacheRoot(gltf.scene);
  for (const [o, [p, q, sc]] of rest) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(sc); }      // back to the rest pose
  gltf.scene.updateMatrixWorld(true);
  return { arms: arms.length, clips: lowered, swung };
}

/** (12/12, the parent: "nhân vật chính và một số NPC đi lại thấy hai cánh tay buông xuống cứng lắm, để tay đung đưa tự nhiên") The walk
 *  and run clips of these models move the legs and leave the arms hanging. Here each such clip gets a real arm swing, written into its
 *  own keyframes once, when the model is loaded: the upper arm swings forward and back about the body's left-right axis, opposite to
 *  the leg of the same side (the phase is read from the feet of the clip itself, so it can never be out of step), and the elbow bends
 *  more as the hand comes forward. Measured 12/12 on the hero and the villagers: their clips did swing the upper arm (19 degrees each
 *  way walking, 29 running) but with the elbow dead straight, so the arms read as two sticks; a runner's elbows are bent.
 *  SWING: a = half the swing in radians, bend = the elbow's bend when the hand is behind, more = added as it comes forward. */
export const SWING = { walk: { a: 0.5, bend: 0.22, more: 0.4 }, run: { a: 0.8, bend: 0.95, more: 0.35 } };
const FOOT = /foot|ankle/i, FORE = /fore_?arm|lower_?arm/i, AX = new THREE.Vector3(1, 0, 0);
function swingArms(scene, mixer, clip, arms, cx, S) {
  const A = S.a;
  const feet = []; scene.traverse((o) => { if (o.isBone && FOOT.test(o.name || '')) feet.push(o); });
  const N = 24, dur = clip.duration || 1, act = mixer.clipAction(clip); mixer.stopAllAction(); act.play();
  const step = [], rows = arms.map((a) => { const fore = a.bone.children.find((c) => c.isBone) || a.bone.children[0]; return { a, fore, hand: fore && (fore.children.find((c) => c.isBone) || fore.children[0]), q: [], P: [], ang: [], fq: [], fP: [], bend: 0 }; });
  const left = feet.filter((f) => f.getWorldPosition(_v).x >= cx)[0], right = feet.filter((f) => f.getWorldPosition(_v).x < cx)[0];
  for (let i = 0; i <= N; i++) {
    mixer.setTime(i < N ? dur * i / N : dur - 1e-4); scene.updateMatrixWorld(true);
    step.push(left && right ? left.getWorldPosition(_a).z - right.getWorldPosition(_b).z : Math.sin(i / N * Math.PI * 2));      // > 0: the left foot is in front
    for (const r of rows) {
      const b = r.a.bone; b.getWorldPosition(_a); r.fore.getWorldPosition(_b); const d = _b.sub(_a).normalize(); r.ang.push(Math.atan2(d.z, -d.y));      // 0 = hanging straight down, > 0 = forward
      r.q.push(b.quaternion.clone()); r.P.push(b.parent.getWorldQuaternion(new THREE.Quaternion()));
      if (r.hand && FORE.test(r.fore.name || '')) { r.fq.push(r.fore.quaternion.clone()); r.fP.push(b.getWorldQuaternion(new THREE.Quaternion())); r.fore.getWorldPosition(_a); r.hand.getWorldPosition(_w); r.bend += d.angleTo(_w.sub(_a).normalize()) / (N + 1); }
    }
  }
  act.stop(); mixer.uncacheAction(clip);
  const big = Math.max(...step.map(Math.abs)); if (!(big > 1e-4)) return 0;
  const put = (bone, values) => { const name = `${bone.name}.quaternion`, times = Array.from({ length: N + 1 }, (_, i) => dur * i / N), t = new THREE.QuaternionKeyframeTrack(name, times, values), at = clip.tracks.findIndex((k) => k.name === name); if (at >= 0) clip.tracks[at] = t; else clip.tracks.push(t); };
  let done = 0;
  for (const r of rows) {
    const mean = r.ang.reduce((s, v) => s + v, 0) / r.ang.length, own = (Math.max(...r.ang) - Math.min(...r.ang)) / 2; if (own >= A * 1.2 && r.bend > 0.5) continue;      // this clip already swings bent arms widely
    const isLeft = r.a.bone.getWorldPosition(_v).x >= cx, vals = [], fvals = [];
    for (let i = 0; i <= N; i++) {
      const want = (isLeft ? -1 : 1) * A * step[i] / big, add = want - (r.ang[i] - mean);      // the arm goes forward with the OTHER foot
      _r.setFromAxisAngle(AX, -add); _pi.copy(r.P[i]).invert(); _q.copy(_pi).multiply(_r).multiply(r.P[i]).multiply(r.q[i]).normalize(); vals.push(_q.x, _q.y, _q.z, _q.w);      // about +X a positive turn takes "down" to the back
      if (r.fq.length && r.bend < 0.5) { const flex = S.bend + S.more * Math.max(0, want / A); _r.setFromAxisAngle(AX, -flex); _pi.copy(r.fP[i]).invert(); _q.copy(_pi).multiply(_r).multiply(r.fP[i]).multiply(r.fq[i]).normalize(); fvals.push(_q.x, _q.y, _q.z, _q.w); }
    }
    put(r.a.bone, vals); if (fvals.length) put(r.fore, fvals); done++;
  }
  return done;
}

/** (25/11) "Seen from the side the people are flat": the new person models are thin from front to back. Their children go into an inner
 *  group stretched along the model's own forward axis (+Z), so the whole posed figure (and what hangs on its bones) gets deeper while the
 *  height and width stay. Skinning stays right: the stretch sits above every bone. Called once per loaded model with arm bones. */
export const THICK = 1.3;
export function thicken(gltf, k = THICK) {
  const s = gltf && gltf.scene; if (!s || s.userData.thick) return false;
  const inner = new THREE.Group(); inner.name = 'thick'; inner.scale.set(1, 1, k);
  for (const c of [...s.children]) inner.add(c);
  s.add(inner); s.userData.thick = k; s.updateMatrixWorld(true); return true;
}
/** A person model: it has the two upper-arm bones (monsters, buildings and props do not). */
export function isPerson(gltf) { let n = 0; gltf && gltf.scene && gltf.scene.traverse((o) => { if (o.isBone && ARM.test(o.name || '')) n++; }); return n >= 2; }
