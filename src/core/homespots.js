// (22/12, turn 137) Where the furniture of the child's home stands: the default place of every piece in every size of house, what a
// piece may not stand in, and the nearest free spot for a piece or for the hero. Pure maths (no three.js), tested in node; world/homewalk.js draws it.
// Before this the places were literals in world/interior.js: a counter stood on the doormat and locked the hero in, and in a house
// with stairs the armchair and the statue stood inside the stair block.
import { dims, stairOf, stairX, inStairColumn, freeAt, cellsOf, roomOf, placeOf, GROUPS, SOUVENIRS, TROPHIES, STAIR_HALF, DOOR_HALF } from './house.js';

/** Half sizes of each piece as it is built (metres along x and z, measured in the game); 'flat' is walked over, 'wall' hangs and is never moved. */
export const FOOT = {
  sofa: [0.513, 1.08], lamp: [0.255, 0.255], plant: [0.593, 0.608], picture: [0.595, 0.051, 'wall'], clock: [0.32, 0.072, 'wall'], rug: [2.268, 1.606, 'flat'], armchair: [0.515, 0.53], coffee_table: [0.65, 0.375],
  tv: [1.1, 0.25], fireplace: [1.15, 0.375], aquarium: [0.8, 0.3], beanbag: [0.605, 0.59], statue: [0.501, 0.4], vase: [0.234, 0.24], palm: [1.04, 1.073],
  sv_cactus: [0.282, 0.235], sv_snowglobe: [0.323, 0.323], sv_vase: [0.253, 0.252], sv_cloudlamp: [0.379, 0.351], sv_mushroom: [0.256, 0.236], sv_lavalamp: [0.2, 0.2], sv_crystal: [0.252, 0.2], sv_toyrobot: [0.216, 0.2], sv_nightlight: [0.252, 0.2],
  gm_carpet: [0.882, 1.165, 'flat'], gm_snowman: [0.651, 0.574], gm_gemchest: [0.424, 0.42], gm_runestone: [0.707, 0.708], gm_starlamp: [0.261, 0.228], gm_robot: [0.667, 0.593], gm_rescuebell: [0.505, 0.373], gm_dreampainting: [0.465, 0.474], gm_mushroomlamp: [0.442, 0.438], gm_fairymedal: [0.251, 0.182], gm_toycrane: [0.38, 0.21], gm_fireflyjar: [0.29, 0.29], gm_camelsign: [0.3, 0.292], gm_pyramidlamp: [0.31, 0.354],
  gm_starjar: [0.295, 0.295], gm_toykart: [0.434, 0.462], gm_musicbox: [0.383, 0.353],
  table: [0.75, 1.05], bookcase: [0.75, 0.24], desk: [0.78, 0.406], globe: [0.35, 0.312], telescope: [0.367, 0.551], trophy: [0.65, 0.232], computer: [0.7, 0.68], chalkboard: [1.175, 0.09],
  bed: [0.75, 1.045], wardrobe: [0.387, 0.704], mirror: [0.328, 0.406, 'wall'], nightstand: [0.275, 0.232], teddy: [0.29, 0.234], toybox: [0.47, 0.32], dresser: [0.65, 0.25],
  guitar: [0.19, 0.31], piano: [0.862, 0.704], drum: [0.52, 0.405], violin: [0.222, 0.208, 'wall'],
  fridge: [0.45, 0.4], stove: [0.45, 0.36], counter: [0.95, 0.36], dining: [1.2, 1.09],
  ...Object.fromEntries(TROPHIES.map((id) => [id, [0.273, 0.193]])),
};
/** The Compass stand: always at this spot of the living room (centre of its cell), never moved. */
export const COMPASS = { x: 2.45, z: -1.25, half: 0.44 };
/** The default place of every piece, from the centre of its room: { id: [x, z, turn] }. The back wall, the side walls and the middle wall are
 *  nearer or farther with the size of the house, so the pieces that belong against a wall are measured from it. */
export function defaultsOf(h) {
  const { hw, hd } = dims(h), back = -hd / 2, side = hw / 2, room = roomOf(h), own = room.kitchen !== room.living;
  const at = {
    // the living room: a sitting corner round the rug, things along the back wall, the prizes in front with the carpet as the way through
    rug: [-0.2, -0.25], sofa: [3.3, 0.7], coffee_table: [1.8, 0.6], armchair: [-4.0, 0.4], beanbag: [-3.2, -1.35], lamp: [4.5, -1.0], plant: [5.5, 0], statue: [7.2, -1.4], palm: [6.6, -3.3], vase: [6.5, 4.5],
    fireplace: [-3.4, back + 0.6], tv: [2.35, back + 0.65], aquarium: [5.6, back + 0.75], picture: [h.villa ? 0.95 : 0, back + 0.06], clock: [4.2, back + 0.08],
    gm_mushroomlamp: [-4.2, 2.5], gm_snowman: [-3.05, 2.4], gm_gemchest: [-1.9, 2.4], gm_carpet: [-0.3, 2.6], gm_runestone: [1.5, 2.4], gm_starlamp: [2.55, 2.4], gm_robot: [3.55, 2.45], gm_rescuebell: [4.8, 2.4], gm_dreampainting: [5.85, 2.35], gm_fairymedal: [6.7, 2.4],
    gm_toycrane: [3.2, 3.75], gm_fireflyjar: [4.35, 3.75], gm_camelsign: [5.45, 3.75], gm_pyramidlamp: [2.05, 3.75],      // (22/12, turn 139) a second row behind the first
    gm_starjar: [1.05, 3.75], gm_musicbox: [-1.75, 3.75], gm_toykart: [2.7, 5.05],      // (25/12, turn 155) left and right of the carpet; the kart in front of the row, clear of the dining table
    // the study
    table: [-0.2, 0.9], desk: [-2.0, 2.3], globe: [5.2, 1.5], telescope: [-5.5, -4.3], trophy: [-3.5, back + 0.66], chalkboard: [0, back + 0.4], bookcase: [2.6, back + 0.4], computer: [5.4, back + 1.7],
    // the bedroom and the music room
    bed: [-2.8, -1.95], wardrobe: [-3.6, 0.9], mirror: [-3.68, 2.3], nightstand: [-1.6, -2.8], teddy: [-1.2, 0.5], toybox: [2.8, 3.8], dresser: [2.2, back + 0.55],
    guitar: [-0.55, -2.85], piano: [1.35, -2.04], drum: [2.3, 2.0], violin: [side - 0.32, 1.2],
    // the kitchen: a row against the middle wall when it has a room of its own, against the left wall when it shares the living room
    ...(own ? { counter: [side - 0.5, -2.9, Math.PI / 2], stove: [side - 0.5, -1.3, Math.PI / 2], fridge: [side - 0.54, -0.2, Math.PI / 2], dining: [3.4, -1.2] }
      : { fridge: [-side + 0.55, -3.2, -Math.PI / 2], stove: [-side + 0.51, -2.15, -Math.PI / 2], counter: [-side + 0.51, -0.6, -Math.PI / 2], dining: [-3.4, 5.6] }),
  };
  SOUVENIRS.forEach((id, k) => { at[id] = [-3.3 + k * 0.78, -2.75]; });
  TROPHIES.forEach((id, k) => { at[id] = [-3.6 + k * 0.6, -2.8]; });
  return at;
}
const groupOf = Object.fromEntries(Object.entries(GROUPS).flatMap(([g, ids]) => ids.map((id) => [id, g])));
/** The default place of a piece in this house: { f, x, z, ry } in the house's own coordinates (null for a thing that is not furniture). */
export function spotOf(h, id) { const g = groupOf[id], d = g && defaultsOf(h)[id]; if (!d) return null; const [f, k] = roomOf(h)[g], c = cellsOf(h)[k]; return { f, x: c[0] + d[0], z: c[1] + d[1], ry: d[2] || 0 }; }

// ---------------------------------------------------------------- footprints. A piece here is { id, f, x, z, ry, hx, hz, flat, wall }
/** Half the room a turned piece takes along x and z. */
export const spanOf = (hx, hz, ry = 0) => { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)); return [c * hx + s * hz, s * hx + c * hz]; };
/** Is a body of radius r at (x, z) in the footprint of piece q? */
export function inFoot(q, x, z, r = 0) { const c = Math.cos(q.ry || 0), s = Math.sin(q.ry || 0), dx = x - q.x, dz = z - q.z; return Math.abs(dx * c - dz * s) < q.hx + r && Math.abs(dx * s + dz * c) < q.hz + r; }
const solid = (q) => !q.flat && !q.wall;
/** Do two standing pieces share floor? (boxes round the turned footprints; rugs and things on a wall never do) */
export function clash(a, b, gap = 0) { if (a.f !== b.f || !solid(a) || !solid(b)) return false; const [ax, az] = spanOf(a.hx, a.hz, a.ry), [bx, bz] = spanOf(b.hx, b.hz, b.ry); return Math.abs(a.x - b.x) < ax + bx + gap && Math.abs(a.z - b.z) < az + bz + gap; }
/** Does the whole footprint (half sizes ex, ez) lie on free floor: inside the walls, off the middle wall, the stairs and the stairwell? */
export function fits(h, f, x, z, ex, ez) {
  const { hw, hd } = dims(h), s = stairOf(h), e = 1e-6;
  if (Math.abs(x) + ex > hw + e || Math.abs(z) + ez > hd + e) return false;
  if (Math.abs(x) < 0.08 + ex - e && Math.abs(z) + ez > DOOR_HALF + e) return false;
  const inRun = z + ez > s.z1 + e && z - ez < s.z0 - e;
  if (f < (h.floors || 1) - 1 && inRun && Math.abs(x - stairX(f, h)) < STAIR_HALF + ex - e) return false;
  if (f > 0 && inRun && Math.abs(x - stairX(f - 1, h)) < STAIR_HALF + 0.2 + ex - e) return false;
  return true;
}
/** The nearest spot to (x, z) where the piece fits (and touches none of `others`), up to `max` metres away: { x, z } or null. */
export function settle(h, p, others = [], max = 14) {
  const [ex, ez] = spanOf(p.hx, p.hz, p.ry), ok = (x, z) => fits(h, p.f, x, z, ex, ez) && !others.some((q) => q.id !== p.id && clash({ ...p, x, z }, q, 0.02));
  if (ok(p.x, p.z)) return { x: p.x, z: p.z };
  for (let r = 0.05; r <= max; r += r < 1 ? 0.05 : 0.15) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (ok(x, z)) return { x, z }; }
  return null;
}
/** Just inside the front door: where the hero comes in. */
export const startOf = (h) => { const { hw, hd } = dims(h); return { f: 0, x: -hw / 2, z: hd - 1.6 }; };
/** The places that stay free to walk through on floor f: the way in, the doorway in the middle wall, the foot and the head of the stairs: [{ x0, x1, z0, z1 }]. */
export function waysOf(h, f) {
  const { hd } = dims(h), s = stairOf(h), st = startOf(h), out = [{ x0: -0.3, x1: 0.3, z0: -DOOR_HALF, z1: DOOR_HALF }];
  if (f === 0) out.push({ x0: st.x - 0.5, x1: st.x + 0.5, z0: st.z - 0.5, z1: hd });
  if (f < (h.floors || 1) - 1) out.push({ x0: stairX(f, h) - STAIR_HALF, x1: stairX(f, h) + STAIR_HALF, z0: s.z0, z1: hd });
  if (f > 0) out.push({ x0: stairX(f - 1, h) - STAIR_HALF, x1: stairX(f - 1, h) + STAIR_HALF, z0: s.z1 - 1.2, z1: s.z1 });
  return out;
}
export const inWay = (h, p) => { if (!solid(p)) return false; const [ex, ez] = spanOf(p.hx, p.hz, p.ry); return waysOf(h, p.f).some((w) => p.x + ex > w.x0 && p.x - ex < w.x1 && p.z + ez > w.z0 && p.z - ez < w.z1); };
/** Does one of the two stand IN the other (its middle in the other's footprint)? Side by side, or a chair pushed a little under a table, is fine. */
export const standsIn = (a, b) => a.f === b.f && solid(a) && solid(b) && (inFoot(b, a.x, a.z) || inFoot(a, b.x, b.z));
/** How deep two standing pieces are in each other, in metres, with their turn counted (0 or less: they are apart). */
export function depth(a, b) {
  if (a.f !== b.f || !solid(a) || !solid(b)) return 0; let min = Infinity;
  const half = (q, u, v) => { const c = Math.cos(q.ry || 0), s = Math.sin(q.ry || 0); return q.hx * Math.abs(u * c - v * s) + q.hz * Math.abs(u * s + v * c); };
  for (const ry of [a.ry || 0, b.ry || 0]) for (const [u, v] of [[Math.cos(ry), -Math.sin(ry)], [Math.sin(ry), Math.cos(ry)]]) min = Math.min(min, half(a, u, v) + half(b, u, v) - Math.abs((a.x - b.x) * u + (a.z - b.z) * v));
  return min;
}
const TUCK = 0.25;      // a chair pushed this far under a table is the child's own doing and stays; deeper than that, a piece at its default place makes room
/** Can the child put this piece down here? A piece that only pokes into a wall or the stairs is pushed out of it (up to 0.8 m).
 *  { ok, x, z, why: '' | 'wall' | 'way' | 'piece', with (the id of the piece in the way) }. Pieces may stand close together: only one standing IN another is refused. */
export function dropAt(h, p, others = []) {
  const s = settle(h, p, [], 0.8); if (!s) return { ok: false, why: 'wall' };
  const q = { ...p, ...s }; if (inWay(h, q)) return { ok: false, why: 'way' };
  const o = others.find((b) => b.id !== q.id && standsIn(q, b)); if (o) return { ok: false, why: 'piece', with: o.id };
  return { ok: true, why: '', x: s.x, z: s.z };
}
/** Puts right, for this house, the pieces that stand in a wall or in the stairs (a place saved before the second floor was bought): the pieces
 *  are changed in place, the saved places are not. A piece that is moved keeps clear of the others and of the ways.
 *  Then a piece nobody has moved yet (`own`: it stands at its default place) makes room when it stands in one the child has placed
 *  (after an update, a second floor, a new prize). */
export function settleAll(h, pieces) {
  const move = (p) => {
    const ways = waysOf(h, p.f).map((w, i) => ({ id: 'way' + i, f: p.f, x: (w.x0 + w.x1) / 2, z: (w.z0 + w.z1) / 2, hx: (w.x1 - w.x0) / 2, hz: (w.z1 - w.z0) / 2 }));
    return settle(h, p, [...pieces, ...ways]);
  };
  for (const p of pieces) {
    if (p.wall || p.fixed) continue; const [ex, ez] = spanOf(p.hx, p.hz, p.ry); if (fits(h, p.f, p.x, p.z, ex, ez)) continue;
    const s = move(p) || settle(h, p); if (s) { p.x = s.x; p.z = s.z; }
  }
  for (const p of pieces) if (p.own && !p.wall && !p.fixed && pieces.some((q) => !q.own && q !== p && (standsIn(p, q) || depth(p, q) > TUCK))) { const s = move(p); if (s) { p.x = s.x; p.z = s.z; } }
  return pieces;
}
/** The furniture of a house as footprints: saved place or default place, put right for this size of house. */
export function layout(h, items) {
  return settleAll(h, items.filter((id) => FOOT[id] && groupOf[id]).map((id) => { const [hx, hz, kind] = FOOT[id], s = placeOf(h, id), d = spotOf(h, id), own = !s || s.f >= h.floors || kind === 'wall', at = own ? d : s; return { id, own, f: at.f, x: at.x, z: at.z, ry: at.ry || 0, hx, hz, flat: kind === 'flat', wall: kind === 'wall' }; }));
}

// ---------------------------------------------------------------- the hero among the furniture
export const canStand = (h, pieces, f, x, z, skip = null) => freeAt(h, f, x, z, 0.28) && !pieces.some((q) => q !== skip && q.f === f && solid(q) && inFoot(q, x, z, 0.22));
/** Is there room to walk from here (about 4 square metres, or the stairs), or is it a gap closed in by furniture? */
function roomy(h, pieces, f, x, z, skip) {
  const seen = new Set(['0,0']), queue = [[0, 0]], st = stairOf(h);
  while (queue.length) {
    const [i, k] = queue.shift(); if (seen.size > 45) return true;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = k + b, key = u + ',' + v, px = x + u * 0.3, pz = z + v * 0.3; if (seen.has(key)) continue; if (f < (h.floors || 1) - 1 && inStairColumn(f, px, h) && Math.abs(pz - st.z0) < 0.35) return true; if (canStand(h, pieces, f, px, pz, skip)) { seen.add(key); queue.push([u, v]); } }
  }
  return false;
}
/** The nearest place to (x, z) on floor f where the hero can stand and walk away from; the same place when it is fine already; null only on a floor packed full. */
export function standNear(h, pieces, f, x, z, skip = null) {
  const good = (a, b) => canStand(h, pieces, f, a, b, skip) && roomy(h, pieces, f, a, b, skip); if (good(x, z)) return { x, z };
  for (let r = 0.25; r < 50; r += r < 6 ? 0.25 : 1) for (let i = 0; i < 24; i++) { const a = Math.PI / 2 + i / 24 * Math.PI * 2, u = x + Math.cos(a) * r, v = z - Math.sin(a) * r; if (good(u, v)) return { x: u, z: v }; }
  return null;
}
