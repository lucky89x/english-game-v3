// The child's house as a little map of its own (21/11: "after E at the house the hero walks inside; arrange the furniture,
// change the colours; one floor first, more floors open when bought"). The floors are the ones of world/interior.js;
// a copy of the hero (same clothes and gear) walks with WASD or a click on the floor, goes up and down the stairs, and
// the camera follows from the open front side. Floors above the hero are hidden so the view stays clear.
// Arrange mode (owner only): press on a piece, pull it and let go to put it down there (22/12), or click a piece, move and click again; R turns
// it, and the hero can walk with it, up and down the stairs too.
// Rules (walls, stairs, colours, saved places) are in core/house.js, where the furniture stands in core/homespots.js.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { GROUPS, floorPlan, roomOf, FLOOR_H, stairOf, stairX, inStairColumn, stairY, freeAt, placeOf, dims, cellsOf } from '../core/house.js';
import { spotOf, startOf, settleAll, standNear, canStand as standAt, dropAt, spanOf, COMPASS } from '../core/homespots.js';
import { houseFloor, homeThings, compassPedestal } from './interior.js';

const WALL_ITEMS = new Set(['clock', 'picture', 'violin', 'mirror']);      // hung on a wall: they stay where they are

/** opts: { house, items, model, jar (handfuls of stars in the star jar), pieces, avatar: { root (to clone), clips }, editable, onPlace(id, at), hint(text), nameOf(id) (the name shown for a piece in hand) } */
export function buildHomeWalk(opts) {
  const h = { floors: 1, villa: false, garden: 0, ...(opts.house || {}) }, items = opts.items || [], plan = floorPlan(h), CELLS = cellsOf(h), { hw, hd } = dims(h), STAIR = stairOf(h);
  const scene = new THREE.Scene(), g = new THREE.Group(), lights = []; scene.add(g);
  scene.background = new THREE.Color(0x2a1a10);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6a5a48, 1.35));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.0); sun.position.set(-3, 8, 12); scene.add(sun);
  const floors = [], pieces = [], spins = [];      // spins: (25/12, turn 155) parts that turn by themselves (the carousel of the music box)
  for (let f = 0; f < h.floors; f++) floors.push(houseFloor(g, f, h, lights));
  // a doormat with the way out at the open front of the ground floor
  { const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshStandardMaterial({ color: 0x8a3a2a, roughness: 1 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-hw / 2, 0.05, hd - 0.7); floors[0].add(mat); }
  /** One piece of furniture as its own group, centred on its footprint, so it can be moved and turned. */
  const makePiece = (id, f, cx, cz) => {
    const tmp = new THREE.Group(); homeThings(tmp, [id], lights, opts.model, opts.jar); if (!tmp.children.length) return null;
    tmp.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(tmp); if (box.isEmpty()) return null;
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), piece = new THREE.Group();
    for (const ch of [...tmp.children]) { ch.position.x -= c.x; ch.position.z -= c.z; piece.add(ch); }
    const d = spotOf(h, id); piece.position.set(d ? d.x : cx + c.x, 0, d ? d.z : cz + c.z); piece.rotation.y = d ? d.ry : 0; piece.userData = { id, f, hx: size.x / 2, hz: size.z / 2, top: box.max.y, flat: size.y < 0.15, wall: WALL_ITEMS.has(id) || box.min.y > 0.8 };
    const saved = placeOf(h, id); if (saved && saved.f < h.floors && !piece.userData.wall) { piece.userData.f = saved.f; piece.userData.placed = true; piece.position.set(saved.x, 0, saved.z); piece.rotation.y = saved.ry || 0; }
    const spin = piece.getObjectByName('spin'); if (spin) spins.push(spin);
    floors[piece.userData.f].add(piece); pieces.push(piece); return piece;
  };
  const where = roomOf(h);      // (25/11) every group of furniture has a room (the kitchen shares the living room in a one-floor house)
  for (const [grp, ids] of Object.entries(GROUPS)) { const [f, k] = where[grp]; for (const id of ids.filter((x) => items.includes(x))) makePiece(id, f, CELLS[k][0], CELLS[k][1]); }
  { const [f, k] = where.living; const cell = new THREE.Group(); cell.position.set(CELLS[k][0], 0, CELLS[k][1]); compassPedestal(cell, opts.pieces || [], lights); floors[f].add(cell); pieces.push(Object.assign(cell, { userData: { id: 'compass', f, hx: 0.4, hz: 0.4, fixed: true, x0: CELLS[k][0] + COMPASS.x, z0: CELLS[k][1] + COMPASS.z } })); }
  /** The pieces as plain footprints for the rules of core/homespots.js. */
  const flatOf = (p) => { const u = p.userData; return { id: u.id, own: !u.placed && !u.fixed, f: u.f, x: u.fixed ? u.x0 : p.position.x, z: u.fixed ? u.z0 : p.position.z, ry: p.rotation.y, hx: u.hx, hz: u.hz, flat: !!u.flat, wall: !!u.wall, fixed: !!u.fixed }; }, feet = (skip) => pieces.filter((p) => p !== skip).map(flatOf);
  // (22/12) a place saved before the stairs were there (or a sofa pushed into a wall) is put right in this room only, and a piece at its default place
  // makes room for the ones the child has placed; the saved places stay as they are
  { const fs = feet(); settleAll(h, fs); fs.forEach((q, i) => { const p = pieces[i]; if (!q.fixed && !q.wall) { p.position.x = q.x; p.position.z = q.z; } }); }
  // (27/11, turn 65) today's guest (core/guests.js): stands just inside the door, breathing; F beside them starts the visit
  let guestG = null, guestMix = null;
  if (opts.guest && opts.guest.root) {
    guestG = opts.guest.root; guestG.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    let gx = -hw / 2 + 2.6, gz = hd - 3.4; for (const [dx, dz] of [[0, 0], [1.2, 0], [0, -1.2], [-1.4, 0], [2.4, -1], [0, 1.2]]) if (freeAt(h, 0, gx + dx, gz + dz, 0.4) && !pieces.some((p) => p.userData.f === 0 && !p.userData.flat && Math.hypot(p.position.x - gx - dx, p.position.z - gz - dz) < Math.max(p.userData.hx, p.userData.hz) + 0.5)) { gx += dx; gz += dz; break; }
    guestG.position.set(gx, 0, gz); guestG.rotation.y = 0.5; floors[0].add(guestG);
    guestG.userData = { id: 'guest', f: 0, hx: 0.35, hz: 0.35, top: 1.7, fixed: true, guest: true, x0: gx, z0: gz }; pieces.push(guestG);
    guestMix = new THREE.AnimationMixer(guestG); const idle = (opts.guest.clips || []).find((c) => c.name === 'Idle') || (opts.guest.clips || [])[0]; if (idle) guestMix.clipAction(idle).play();
  }
  // the hero: a copy wearing what the hero wears, with the walk and idle clips
  const av = opts.avatar && opts.avatar.root ? SkeletonUtils.clone(opts.avatar.root) : new THREE.Group();
  av.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  scene.add(av); const mixer = new THREE.AnimationMixer(av), acts = {};
  for (const c of (opts.avatar && opts.avatar.clips) || []) acts[c.name] = mixer.clipAction(c);
  let cur = ''; const play = (n) => { if (cur === n || !acts[n]) return; acts[n].reset().play(); if (acts[cur]) acts[cur].crossFadeTo(acts[n], 0.2, false); cur = n; }; play('Idle');
  const me = { ...startOf(h), y: 0, stair: -1, yaw: Math.PI, route: null };      // just inside, on the doormat of the front-left room
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 90), camAt = new THREE.Vector3(0, 3, 12), look = new THREE.Vector3();
  let t = 0, editing = false, held = null, heldWas = null, hover = null, onOff = '', bad = ''; const off = new THREE.Vector3();      // off: from the pointer's spot on the floor to the middle of the piece in hand; bad: why it cannot be put down there
  // ---------------------------------------------------------------- walking
  const canStand = (f, x, z) => standAt(h, stepFeet || feet(held), f, x, z); let stepFeet = null;      // the piece in hand is never in the hero's own way
  /** (22/12) The hero stands in a piece of furniture, a wall or a closed-in gap (a counter on the doormat, a house built bigger around them): moved to the nearest place with room to walk. */
  const unstick = () => { if (me.stair >= 0) return; const s = standNear(h, feet(held), me.f, me.x, me.z); if (s && (s.x !== me.x || s.z !== me.z)) { me.x = s.x; me.z = s.z; me.route = null; } };
  function step(dx, dz) {
    if (!dx && !dz) return false;
    if (me.stair >= 0) {      // on the stairs: along them only; off at the bottom (this floor) or the top (the floor above)
      const s = me.stair, nx = Math.max(stairX(s, h) - STAIR.half + 0.3, Math.min(stairX(s, h) + STAIR.half - 0.3, me.x + dx)), nz = me.z + dz;
      if (nz > STAIR.z0 + 0.02) { if (freeAt(h, s, nx, nz, 0.2)) { me.stair = -1; me.f = s; me.x = nx; me.z = nz; me.y = s * FLOOR_H; } return true; }
      if (nz < STAIR.z1) { me.stair = -1; me.f = s + 1; me.x = nx; me.z = nz; me.y = (s + 1) * FLOOR_H; return true; }
      me.x = nx; me.z = nz; me.y = stairY(s, nz, h); return true;
    }
    const nx = me.x + dx, nz = me.z + dz, f = me.f;
    if (f < h.floors - 1 && inStairColumn(f, nx, h) && me.z >= STAIR.z0 - 0.05 && nz < STAIR.z0) { me.stair = f; me.x = nx; me.z = nz; me.y = stairY(f, nz, h); return true; }      // onto the stairs from the bottom
    if (f > 0 && inStairColumn(f - 1, nx, h) && me.z <= STAIR.z1 + 0.05 && nz > STAIR.z1) { me.stair = f - 1; me.f = f - 1; me.x = nx; me.z = nz; me.y = stairY(f - 1, nz, h); return true; }      // down from the top
    if (canStand(f, nx, nz)) { me.x = nx; me.z = nz; return true; }
    if (canStand(f, nx, me.z)) { me.x = nx; return true; }
    if (canStand(f, me.x, nz)) { me.z = nz; return true; }
    return false;
  }
  // ---------------------------------------------------------------- arrange mode
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  const floorPoint = (ndc, f) => { ray.setFromCamera(ndc, camera); plane.constant = -f * FLOOR_H; return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null; };
  const pieceAt = (ndc) => { ray.setFromCamera(ndc, camera); const list = pieces.filter((p) => p.userData.f === me.f && floors[p.userData.f].visible); const hits = ray.intersectObjects(list, true); if (!hits.length) return null; let o = hits[0].object; while (o && !pieces.includes(o)) o = o.parent; return o; };
  const glow = (p, on, no = false) => p && p.traverse((o) => { if (o.isMesh && o.material && o.material.emissive) { if (on) { if (!o.userData.e0) { o.userData.e0 = o.material.emissive.clone(); o.material = o.material.clone(); } if (no) o.material.emissive.setRGB(0.55, 0.04, 0.02); else o.material.emissive.setRGB(0.35, 0.28, 0.05); } else if (o.userData.e0) o.material.emissive.copy(o.userData.e0); } });
  const nameOf = (id) => (opts.nameOf && opts.nameOf(id)) || id, WHY = { wall: 'Chỗ này vướng tường hoặc cầu thang, chọn chỗ khác nhé', way: 'Chỗ này là lối đi, chừa trống để còn đi lại nhé', piece: 'Chỗ này có đồ khác rồi, đặt sang bên cạnh nhé' };
  const holding = (p) => `Đang cầm: ${nameOf(p.userData.id)} · kéo rồi thả, hoặc bấm chỗ muốn đặt · đi lại, lên xuống cầu thang được · R xoay · Esc thôi`;
  /** Takes a piece in hand; where it stood is remembered for `putBack`. */
  const take = (p) => { if (hover && hover !== p) glow(hover, false); hover = null; held = p; heldWas = { p: p.position.clone(), r: p.rotation.y, f: p.userData.f }; bad = ''; off.set(0, 0, 0); glow(p, true); say(holding(p)); };
  const toFloor = (p, f) => { if (p.userData.f !== f) { floors[f].add(p); p.userData.f = f; off.set(0, 0, 0); } };
  /** Not after all: the piece goes back to the place and the floor it was taken from. */
  const putBack = () => { const p = held; if (!p) return; held = null; toFloor(p, heldWas.f); p.position.copy(heldWas.p); p.rotation.y = heldWas.r; glow(p, false); unstick(); };
  /** Puts the piece in hand down where it is. Refused (in a wall, on the way in, in another piece): it stays in hand and the hint says why. */
  const putDown = () => {
    if (me.stair >= 0) { say('Đang ở cầu thang: đi hết cầu thang rồi mới đặt đồ xuống được nhé'); return; }
    const r = dropAt(h, flatOf(held), feet(held)); if (!r.ok) { say(WHY[r.why]); return; }
    const p = held; held = null; glow(p, false); p.position.set(r.x, 0, r.z); unstick();
    if (opts.onPlace) opts.onPlace(p.userData.id, { f: p.userData.f, x: r.x, z: r.z, ry: p.rotation.y }); say(`✔ Đã đặt ${nameOf(p.userData.id)}. Kéo đồ khác để sắp xếp tiếp · B xong`);
  };
  /** The piece in hand follows a point of the screen on its floor (snapped to 25 cm, never out of the house). */
  const follow = (ndc) => { const at = floorPoint(ndc, held.userData.f); if (!at) return; const [ex, ez] = spanOf(held.userData.hx, held.userData.hz, held.rotation.y), snap = (v, m) => Math.max(-m, Math.min(m, Math.round(v * 4) / 4)); held.position.x = snap(at.x + off.x, hw - ex); held.position.z = snap(at.z + off.z, hd - ez); };
  const inFront = () => { const d = 0.9 + Math.max(held.userData.hx, held.userData.hz); held.position.x = me.x + Math.sin(me.yaw) * d; held.position.z = me.z + Math.cos(me.yaw) * d; };
  const say = (s) => { if (opts.hint && s !== onOff) { onOff = s; opts.hint(s); } };
  // (27/11) the piece the hero stands by (word labels, Find it!): the nearest one within reach on the hero's floor, with its name floating over it
  let nearP = null, tag = null, aim = null;      // aim: the piece she tapped; it is the one she means, also when its neighbour stands nearer
  const nearest = () => {
    if (me.stair >= 0) return null; let best = null, bd = 1.5;
    for (const p of pieces) { const u = p.userData; if (u.f !== me.f || (u.fixed && !u.guest)) continue; const d = Math.max(0, Math.hypot(p.position.x - me.x, p.position.z - me.z) - Math.max(u.hx, u.hz) * 0.8) + (u.flat ? 0.7 : 0); if (d < 1.5 && p === aim) return p; if (d < bd) { bd = d; best = p; } }
    return best;
  };
  const retag = () => {
    if (tag) { tag.removeFromParent(); if (tag.material) { if (tag.material.map) tag.material.map.dispose(); tag.material.dispose(); } tag = null; }
    if (!nearP || !opts.tag) return; tag = opts.tag(nearP.userData.id); if (!tag) return;
    tag.position.set(nearP.position.x, Math.min(FLOOR_H - 0.5, Math.max(1.1, (nearP.userData.top || 1) + 0.45)), nearP.position.z); tag.renderOrder = 5; floors[nearP.userData.f].add(tag);
  };
  unstick();
  return {
    scene, camera, walk: true, me,
    get editing() { return editing; },
    setEditing(on) { if (!opts.editable) return false; if (!on) putBack(); editing = on; say(on ? '🛠 Sắp xếp: giữ một món đồ, kéo tới chỗ mới rồi thả (hoặc bấm để nhấc, bấm để đặt) · kéo chỗ trống để xoay máy quay · B xong' : ''); return true; },
    /** A click (ndc = pointer in -1..1); walk: only go there, even in arrange mode (the right button). Returns true when used. */
    click(ndc, walk = false) {
      if (editing && !walk) {
        if (held) { if (me.stair < 0) { toFloor(held, me.f); follow(ndc); } putDown(); return true; }
        const p = pieceAt(ndc); if (!p) return true;
        if (p.userData.wall || p.userData.fixed) { say(p.userData.fixed ? 'Chỗ này đứng yên, không dời được' : 'Đồ này gắn vào tường, không dời được'); return true; }
        take(p); return true;
      }
      const at = floorPoint(ndc, me.stair >= 0 ? me.stair : me.f); aim = null; if (at) me.route = { x: at.x, z: at.z }; return true;
    },
    /** (22/12) A press in arrange mode: takes the piece under the pointer (or keeps the one in hand, when it is the one pressed). True when a piece is now being pulled;
     *  false on empty floor: that press turns the camera. */
    grab(ndc) {
      if (!editing) return false; const p = pieceAt(ndc); if (held ? p !== held : !p || p.userData.wall || p.userData.fixed) return false;
      if (!held) take(p); const at = floorPoint(ndc, p.userData.f); if (at) off.set(p.position.x - at.x, 0, p.position.z - at.z); return true;
    },
    /** (25/12, turn 158) The id of the thing under a point of the screen (a finger asks for its name), or null. */
    idAt(ndc) { const p = pieceAt(ndc); return p ? p.userData.id : null; },
    /** The hero walks up to a thing or to the guest and stops beside it. (The floor under the finger lies BEHIND what was touched: she ran past the guest and never came within reach.) */
    walkTo(id) {
      const p = pieces.find((x) => x.userData.id === id); if (!p || me.stair >= 0 || p.userData.f !== me.f) return false;
      aim = p; const dx = me.x - p.position.x, dz = me.z - p.position.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, Math.max(p.userData.hx, p.userData.hz) + 0.55); me.route = { x: p.position.x + dx / d * r, z: p.position.z + dz / d * r }; return true;
    },
    unstick,
    /** The press did not move: the piece stays in hand and from now on its middle is under the pointer, so the next click says exactly where it goes. */
    centre() { off.set(0, 0, 0); },
    /** (25/11) Picks up a piece (the one just bought): arrange mode starts with it in the hero's hands, in front of the hero. */
    pickUp(id) {
      if (!opts.editable) return false; const p = pieces.find((x) => x.userData.id === id); if (!p || p.userData.fixed) return false;
      if (p.userData.wall) { say(`✔ ${nameOf(id)}: đã treo lên tường`); setTimeout(() => { if (!editing) say(''); }, 6000); return false; }
      if (!editing) this.setEditing(true); if (held && held !== p) putBack();
      take(p); if (me.stair < 0) { toFloor(p, me.f); inFront(); } return true;
    },
    get holding() { return !!held; },
    /** (22/12) The piece in hand: { id, f, x, z, why (why it cannot stand there, or '') } or null. */
    get inHand() { return held ? { id: held.userData.id, f: held.userData.f, x: held.position.x, z: held.position.z, why: bad } : null; },
    /** (27/11) The id of the piece the hero stands by (null on the stairs, while arranging, or away from everything). */
    get nearId() { return nearP ? nearP.userData.id : null; },
    /** Draws the floating name again (after the piece got its label). */
    retag,
    /** The pieces of the house for Find it!: [{ id, f, x, z }] (the compass stand is not one). */
    list() { return pieces.filter((p) => !p.userData.fixed).map((p) => ({ id: p.userData.id, f: p.userData.f, x: p.position.x, z: p.position.z, wall: !!p.userData.wall, flat: !!p.userData.flat })); },
    /** (27/11, turn 65) Where today's guest stands ({ x, z }) or null. */
    get guestAt() { return guestG ? { x: guestG.position.x, z: guestG.position.z } : null; },
    /** A piece lights up for a moment (the right or the wrong answer). */
    flash(id, ms = 900) { const p = pieces.find((x) => x.userData.id === id); if (!p) return; glow(p, true); setTimeout(() => glow(p, false), ms); },
    /** The on-screen buttons: 'arrange' (on/off), 'turn', 'drop' (put the piece down where it is), 'cancel'. */
    tool(name) {
      if (name === 'arrange') return this.setEditing(!editing);
      if (name === 'turn' && held) { held.rotation.y += Math.PI / 4; return true; }
      if (name === 'drop' && held) { putDown(); return true; }
      if (name === 'cancel') { if (held) { putBack(); say('Đã thôi, đồ về chỗ cũ'); return true; } return this.setEditing(false); }
      return false;
    },
    key(code) {
      if (code === 'KeyB' && opts.editable) { this.setEditing(!editing); return true; }
      if (editing && held && code === 'KeyR') { held.rotation.y += Math.PI / 4; return true; }
      if (editing && code === 'Escape') { this.tool('cancel'); return true; }      // the piece goes back first, a second Escape ends the arranging
      return false;
    },
    /** dt, aspect, ctl: { input {x, z, run}, yaw (camera turn from the mouse drag), mouse ndc or null } */
    update(dt, aspect, ctl = {}) {
      t += dt; if (Math.abs(camera.aspect - aspect) > 1e-3) { camera.aspect = aspect; camera.updateProjectionMatrix(); }
      const yaw = ctl.yaw || 0, inp = ctl.input || {};      // (24/11) the camera turns all the way round, looks up and down, zooms: drag with the mouse, wheel
      let mx = 0, mz = 0, speed = 0;
      if (inp.x || inp.z) { me.route = aim = null; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw); mx = fx * inp.z + rx * inp.x; mz = fz * inp.z + rz * inp.x; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; speed = inp.run ? 6.4 : 4.6; }      // (29/11) "slow inside the house"
      else if (me.route) { const dx = me.route.x - me.x, dz = me.route.z - me.z, d = Math.hypot(dx, dz); if (d < 0.25) me.route = null; else { mx = dx / d; mz = dz / d; speed = 4.6; } }
      let moved = false;
      if (speed) { stepFeet = feet(held); const n = Math.ceil(speed * dt / 0.12); for (let i = 0; i < n; i++) moved = step(mx * speed * dt / n, mz * speed * dt / n) || moved; stepFeet = null; if (!moved) me.route = null; let d = Math.atan2(mx, mz) - me.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); me.yaw += d * Math.min(1, dt * 12); }
      for (const s of spins) s.rotation.y += dt * 0.45;
      play(moved ? (speed > 3.5 ? 'Run' : 'Walk') : 'Idle'); mixer.update(dt); if (guestMix) guestMix.update(dt);
      av.position.set(me.x, me.y, me.z); av.rotation.set(0, me.yaw, 0);      // (22/12) all three: the copy came with the heading of the world outside, which three.js may write as (PI, y, PI), and she walked backwards
      // what is shown: the hero's floor and those below (the floor above appears once the hero is high on the stairs)
      const top = me.stair >= 0 ? (me.y - me.stair * FLOOR_H > FLOOR_H * 0.65 ? me.stair + 1 : me.stair) : me.f;
      floors.forEach((fl, i) => { fl.visible = i <= top; });
      // the camera: from the open front, a little above, following the hero
      // (25/11) the camera keeps the direction the child chose and only comes CLOSER when a wall or the ceiling is in the way (it used to be
      // pushed sideways into the room, which swung the view round wildly in the corners)
      const pit = Math.max(-0.7, Math.min(1.45, ctl.pitch === undefined ? 0.5 : ctl.pitch)), dist = Math.max(2.4, Math.min(16, (ctl.dist || 9.5) * 0.8)), base = Math.floor((me.y + 0.01) / FLOOR_H) * FLOOR_H;
      look.set(me.x, me.y + 1.2, me.z);
      const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).normalize();
      const lim = [[-hw + 0.45, hw - 0.45], [base + 0.4, base + FLOOR_H - 0.7], [-hd + 0.45, hd + 14]];
      let tMax = dist; ['x', 'y', 'z'].forEach((k, i) => { const d = dir[k], o = look[k]; if (Math.abs(d) < 1e-4) return; const tb = ((d > 0 ? lim[i][1] : lim[i][0]) - o) / d; if (tb < tMax) tMax = Math.max(0.9, tb); });
      const want = look.clone().addScaledVector(dir, tMax);
      camAt.lerp(want, Math.min(1, dt * 8)); camera.position.copy(camAt); camera.lookAt(look);
      { const n = editing ? null : nearest(); if (n !== nearP) { nearP = n; retag(); } }      // (27/11) the name of the piece the hero stands by
      // arrange mode: the piece in hand follows the pointer on the hero's floor; with keys or a joystick only, it goes in front of the hero;
      // on the stairs she carries it over her head and it comes down on the floor she reaches (25/11: "up and down the stairs with the hero")
      if (held && me.stair >= 0) { toFloor(held, me.stair); held.position.set(me.x, me.y - me.stair * FLOOR_H + 1.75, me.z); if (bad) { bad = ''; glow(held, true); say(holding(held)); } }
      else if (held) {
        const from = held.userData.f !== me.f || held.position.y > 1.2; toFloor(held, me.f); if (ctl.mouse) follow(ctl.mouse); else if (moved || from) inFront(); held.position.y = (bad ? 0.5 : 0.04) + Math.sin(t * 6) * 0.03;
        const no = dropAt(h, flatOf(held), feet(held)).why; if (no !== bad) { bad = no; glow(held, true, !!no); say(no ? WHY[no] : holding(held)); }      // red where it cannot stand, with the reason
      }
      if (editing && !held && ctl.mouse) { const p = pieceAt(ctl.mouse); if (p !== hover) { if (hover) glow(hover, false); hover = p && !p.userData.wall && !p.userData.fixed ? p : null; if (hover) glow(hover, true); } }
      else if (hover && !editing) { glow(hover, false); hover = null; }
      for (const l of lights) if (l.isPointLight) { if (l.userData.base === undefined) l.userData.base = l.intensity; l.intensity = l.userData.base * (1 + Math.sin(t * 7 + l.position.x) * 0.03); }
    },
    dispose() { held = null; mixer.stopAllAction(); if (guestMix) guestMix.stopAllAction(); if (guestG) guestG.removeFromParent(); av.removeFromParent(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); },      // the hero's copy shares the hero's geometry: left alone
  };
}
