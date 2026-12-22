// Region kit: turns a region config (river, paths, bridges, landmarks, hills) into the full map API:
// height, water, walkability, seeded trees/rocks and a spatial grid of solids. Pure math, no three.js.
import { ZONES } from './grounds.js';
export const WATER_LEVEL = -0.35;
export const BRIDGE_LEN = 11.5;
export const BRIDGE_RISE = 0.95;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const gauss = (d, s) => Math.exp(-(d * d) / (2 * s * s));
function segDist(px, pz, a, b) {
  const abx = b.x - a.x, abz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((px - a.x) * abx + (pz - a.z) * abz) / (abx * abx + abz * abz || 1)));
  return Math.hypot(px - (a.x + abx * t), pz - (a.z + abz * t));
}
/** Is (x, z) inside the polygon [[x, z], ...]? How far is it from its edge? (the plates below) */
export function inPoly(p, x, z) { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; }
export function polyDist(p, x, z) { let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) d = Math.min(d, segDist(x, z, { x: p[j][0], z: p[j][1] }, { x: p[i][0], z: p[i][1] })); return d; }
export const P = (w, ...pts) => ({ w, pts: pts.map(([x, z]) => ({ x, z })) });

/** cfg: { name, title, size, playRadius, riverX(z), riverHalf(z), riverStart, riverEnd, bridges:[{id,z,name}], stonesZ|null,
 *  landmarks, entrance, spawn, exits, paths(R), hills(x, z, h) -> h, keepClear, solids, trees, rocks, seed, waterfall } */
export function makeRegion(cfg) {
  const R = { ...cfg, WATER_LEVEL, BRIDGE_LEN, BRIDGE_RISE, NAME: cfg.name, TITLE: cfg.title, SIZE: cfg.size, PLAY_RADIUS: cfg.playRadius,
    RIVER_START: cfg.riverStart, RIVER_END: cfg.riverEnd ?? 1e9, WATERFALL: !!cfg.waterfall, ENTRANCE: cfg.entrance, SPAWN: cfg.spawn, EXITS: cfg.exits || [], LANDMARKS: cfg.landmarks };
  R.riverX = cfg.riverX; R.riverHalf = cfg.riverHalf;
  R.BRIDGE_WIDE = 1;      // (12/12) a region may have longer, wider bridges (lateRiver below): R.BRIDGE_LEN, R.BRIDGE_RISE, R.BRIDGE_WIDE
  const hasRiver = (z) => z >= R.RIVER_START && z <= R.RIVER_END;
  R.riverDistance = (x, z) => (hasRiver(z) ? Math.abs(x - R.riverX(z)) : 99);
  R.BRIDGES = cfg.bridges.map((b) => ({ ...b, x: R.riverX(b.z), open: !b.closed }));
  // A closed (broken) bridge is drawn but is water for walking, collision and pathfinding.
  R.setBridgeOpen = (id, open) => { const b = R.BRIDGES.find((x) => x.id === id); if (!b || b.open === !!open) return false; b.open = !!open; return true; };
  const openBridges = () => R.BRIDGES.filter((b) => b.open);
  R.PONDS = cfg.ponds || [];      // (20/11) round ponds that are water to swim in even though the ground under them is not lowered
  R.STONES_Z = cfg.stonesZ ?? null;
  R.STONES = [];
  if (R.STONES_Z !== null) { const cx = R.riverX(R.STONES_Z); for (let i = -3; i <= 3; i++) R.STONES.push({ x: cx + i * 1.55, z: R.STONES_Z + (i % 2 ? 0.35 : -0.25), r: 0.72 }); }
  R.PATHS = cfg.paths(R);
  R.pathDistance = (x, z) => {
    let best = 1e9;
    for (const p of R.PATHS) for (let i = 0; i < p.pts.length - 1; i++) best = Math.min(best, segDist(x, z, p.pts[i], p.pts[i + 1]) - p.w / 2);
    return best;
  };
  const noise = (x, z) => Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09 - 0.4) * 0.55 + Math.sin(x * 0.043 - z * 0.051) * 0.6 + Math.sin(x * 0.27 + z * 0.31) * 0.08;
  // (30/11) "every map is a ring of hills round a circle": on the lands of maps 4-12 the rim is a broken range instead, peaks and saddles of
  // different heights starting at different distances (never inside the play radius); maps 1-3 keep their old rim (their trees are seeded on it).
  const ph = ((cfg.seed || 1) % 997) * 0.37;
  const rimAt = (x, z) => {
    const d = Math.hypot(x, z); if (d < R.PLAY_RADIUS + 2) return 0;
    if (!cfg.land) return 7.0 * smooth(R.PLAY_RADIUS + 2, R.PLAY_RADIUS + 16, d);
    const a = Math.atan2(z, x), peaks = 1 + 0.55 * Math.sin(a * 3 + ph) + 0.3 * Math.sin(a * 7 + ph * 2.1) + 0.18 * Math.sin(a * 13 - ph);
    const start = R.PLAY_RADIUS + 2 + 2 * (1 + Math.sin(a * 5 + ph * 1.7)), k = smooth(start, start + 6 + 2 * (1 + Math.sin(a * 4 - ph)), d);      // full height by the edge of the ground (r 98)
    return (7.0 * Math.max(0.7, peaks) * k + 3.0 * k * Math.max(0, Math.sin(x * 0.09 + ph) * Math.cos(z * 0.08 - ph))) * passK(x, z);      // knobbly crests
  };
  // (19/12, turn 132) passes: [sin a, cos a] of the gates at the edge (core/world.js GATES): the rim range dips to a low saddle behind each
  // gate, so the land beyond (the hills drawn past the arch) shows through it. Only beyond the play area: nothing inside moves.
  function passK(x, z) { let k = 1; for (const [s, c] of cfg.passes || []) { if (x * s + z * c <= 0) continue; k = Math.min(k, 0.12 + 0.88 * smooth(7, 24, Math.abs(x * c - z * s))); } return k; }
  const roll = (x, z) => Math.max(0, Math.sin(x * 0.075 + ph) * Math.cos(z * 0.062 - ph * 0.7) + 0.45 * Math.sin((x + z) * 0.041 + ph * 1.3) + 0.15);
  const clear = [...(cfg.keepClear || []), ...((cfg.landmarks || []).map((l) => ({ x: l.x, z: l.z, r: 5 }))), ...(cfg.entrance ? [{ ...cfg.entrance, r: 8 }] : []), ...R.PONDS.map((p) => ({ x: p.x, z: p.z, r: (p.r || 4) + 2 }))];
  const clearMask = (x, z) => { let m = 1; for (const c of clear) { const d = Math.hypot(x - c.x, z - c.z); if (d < c.r + 8) m *= smooth(c.r, c.r + 8, d); } return m; };
  R.groundHeight = (x, z) => {
    let h = 0.35 + noise(x, z) * (cfg.roughness ?? 0.55);
    h = cfg.hills(x, z, h);
    const pd = R.pathDistance(x, z);
    if (cfg.rolling) h += cfg.rolling * roll(x, z) * smooth(3, 12, pd) * smooth(WATER_LEVEL + 0.4, WATER_LEVEL + 1.4, h) * clearMask(x, z);      // (30/11) "the ground should go up and down": gentle knolls away from roads and places
    if (pd < 1.5) h = h * (0.75 + 0.25 * smooth(-0.5, 1.5, pd));
    h += rimAt(x, z) * (cfg.rim ? cfg.rim(x, z) : 1);      // rim hills hide the map edge (not over a sea)
    if (z > R.RIVER_START - 3 && z < R.RIVER_END + 3) {
      const d = Math.abs(x - R.riverX(z)), hw = R.riverHalf(z);
      const k = 1 - smooth(hw - 0.6, hw + 2.6, d);
      const fade = smooth(R.RIVER_START - 3, R.RIVER_START + 1, z) * (1 - smooth(R.RIVER_END - 1, R.RIVER_END + 3, z));
      h = h * (1 - k * fade) + (-1.25) * k * fade;
    } else if (R.WATERFALL && z <= R.RIVER_START - 3 && z > R.RIVER_START - 20) {
      const d = Math.abs(x - R.riverX(R.RIVER_START)), fh = R.FALL_HALF || 2.2, k = 1 - smooth(fh, fh + 2, d);      // (12/12) FALL_HALF: a wider river has a wider fall
      h -= 0.9 * k;
    }
    return h;
  };
  // (22/12, turn 137) plates: a model of rock one can climb (the lighthouse islet). foot: its outline on the ground, deck: where the hero may
  // stand on it (the deck reaches past the foot at the stairs, the only way up), holes: walls on the deck, top(x, z, ground): the height of
  // its surface. Whatever stands over the foot stands ON the rock, never inside it. A region without plates walks exactly as before.
  R.PLATES = (cfg.plates || []).map((p) => { const all = [...p.foot, ...p.deck], xs = all.map((q) => q[0]), zs = all.map((q) => q[1]); return { ...p, x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, z0: Math.min(...zs) - 1, z1: Math.max(...zs) + 1 }; });
  const byPlate = (x, z) => R.PLATES.find((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1);
  const nearPlate = (x, z) => R.PLATES.some((p) => x > p.x0 - 5 && x < p.x1 + 5 && z > p.z0 - 5 && z < p.z1 + 5);
  R.plateAt = (x, z) => { const p = byPlate(x, z); return p && (inPoly(p.foot, x, z) || inPoly(p.deck, x, z)) ? p : null; };
  const plateBlocks = (x, z, r) => {
    const p = byPlate(x, z); if (!p) return false;
    const at = [[x, z], [x - r, z], [x + r, z], [x, z - r], [x, z + r]], on = (q) => ([a, b]) => inPoly(q, a, b);      // her middle and four sides: she slides along the walls beside the stairs instead of catching on a round corner
    return (at.some(on(p.foot)) && !at.every(on(p.deck))) || (p.holes || []).some((h) => at.some(on(h)));
  };
  /** What the camera must stay above: the ground, or the rock of a plate. */
  R.camFloor = (x, z) => { const p = R.plateAt(x, z); return p ? p.top(x, z, R.groundHeight(x, z)) : R.groundHeight(x, z); };
  R.onBridge = (x, z) => openBridges().some((b) => Math.abs(z - b.z) < 1.45 * R.BRIDGE_WIDE && Math.abs(x - b.x) < R.BRIDGE_LEN / 2 + 0.9);
  R.walkHeight = (x, z) => {
    const pl = R.plateAt(x, z); if (pl) return pl.top(x, z, R.groundHeight(x, z));
    for (const b of openBridges()) {
      const dx = x - b.x;
      if (Math.abs(z - b.z) < 1.45 * R.BRIDGE_WIDE && Math.abs(dx) < R.BRIDGE_LEN / 2 + 0.9) {
        const base = (R.groundHeight(b.x - R.BRIDGE_LEN / 2 - 0.9, b.z) + R.groundHeight(b.x + R.BRIDGE_LEN / 2 + 0.9, b.z)) / 2;
        const deck = base + R.BRIDGE_RISE * Math.cos(Math.PI * Math.max(-0.5, Math.min(0.5, dx / R.BRIDGE_LEN))) - 0.03;
        return Math.max(deck, R.groundHeight(x, z));
      }
    }
    for (const s of R.STONES) if (Math.hypot(x - s.x, z - s.z) < s.r) return WATER_LEVEL + 0.22;
    return R.groundHeight(x, z);
  };
  R.inWater = (x, z) => {
    if (R.onBridge(x, z)) return false;
    if (R.PONDS.some((p) => Math.hypot(x - p.x, z - p.z) < p.r)) return true;
    if (R.STONES.some((s) => Math.hypot(x - s.x, z - s.z) < s.r)) return false;
    return R.groundHeight(x, z) < WATER_LEVEL + 0.12;
  };
  /** How deep the water is here (negative on dry land): the sea and rivers by the ground, a pond by its distance from the middle. */
  R.waterDepth = (x, z) => { let d = WATER_LEVEL - R.groundHeight(x, z); for (const p of R.PONDS) { const k = 1 - Math.hypot(x - p.x, z - p.z) / p.r; if (k > 0) d = Math.max(d, 0.4 + 0.9 * Math.min(1, k * 2.2)); } return d; };
  /** The height of the water surface: a pond sits on the ground, the rest at WATER_LEVEL. */
  R.waterSurface = (x, z) => { for (const p of R.PONDS) if (Math.hypot(x - p.x, z - p.z) < p.r) return R.groundHeight(p.x, p.z) + 0.1; return WATER_LEVEL; };
  const KEEP = [...R.LANDMARKS.filter((l) => l.spot).map((l) => ({ x: l.spot[0], z: l.spot[1], r: 3.2 })), ...(cfg.keepClear || []), { x: R.ENTRANCE.x, z: R.ENTRANCE.z, r: 7 }, { x: R.SPAWN.x, z: R.SPAWN.z, r: 5 }];
  const clearOf = (x, z, extra = 0) => KEEP.every((c) => Math.hypot(x - c.x, z - c.z) > c.r + extra);
  const slopeAt = (x, z) => Math.hypot(R.groundHeight(x + 0.6, z) - R.groundHeight(x - 0.6, z), R.groundHeight(x, z + 0.6) - R.groundHeight(x, z - 0.6)) / 1.2;
  R.SOLIDS = [...cfg.solids]; R.TREES = []; R.ROCKS = [];
  const rnd = mulberry32(cfg.seed);
  let guard = 0;
  const SEED_R = cfg.seedRadius ?? R.PLAY_RADIUS;      // (24/11) the radius the first, seeded scenery was made for: a larger play area adds trees on its own seed, the old ones stay where they were
  const spread = SEED_R + 14;
  while (R.TREES.length < cfg.trees && guard++ < cfg.trees * 25) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * spread, x = Math.cos(a) * d, z = Math.sin(a) * d;
    const inside = d < SEED_R + 2;
    if (inside && (R.pathDistance(x, z) < 3.6 || R.riverDistance(x, z) < R.riverHalf(z) + 2.4 || !clearOf(x, z, 1.5))) continue;
    if (inside && cfg.treeFree && cfg.treeFree(x, z)) continue;
    if (R.WATERFALL && z < R.RIVER_START && Math.abs(x - R.riverX(R.RIVER_START)) < 5) continue;
    if (R.groundHeight(x, z) < 0 || (inside && slopeAt(x, z) > 0.75)) continue;
    if (R.TREES.some((t) => Math.hypot(t.x - x, t.z - z) < 3.1)) continue;
    const k = rnd(), mix = cfg.treeMix || [0.56, 0.9];
    R.TREES.push({ x, z, kind: k < mix[0] ? 'pine' : k < mix[1] ? 'oak' : 'birch', s: 0.8 + rnd() * 0.55, rot: rnd() * 6.28 });
  }
  guard = 0;
  while (R.ROCKS.length < cfg.rocks && guard++ < cfg.rocks * 45) {
    const x = (rnd() - 0.5) * SEED_R * 2, z = (rnd() - 0.5) * SEED_R * 2;
    const rd = R.riverDistance(x, z), nearRiver = rd < R.riverHalf(z) + 3.5 && rd > R.riverHalf(z) + 0.6;
    if (!nearRiver && rnd() > 0.25) continue;
    if (R.pathDistance(x, z) < 1.6 || !clearOf(x, z, 0.5) || Math.hypot(x, z) > SEED_R) continue;
    if (R.BRIDGES.some((b) => Math.abs(z - b.z) < 4 && Math.abs(x - b.x) < 10)) continue;
    if (R.STONES_Z !== null && Math.abs(z - R.STONES_Z) < 3 && rd < 12) continue;
    if (cfg.treeFree && cfg.treeFree(x, z)) continue;
    if (R.TREES.some((t) => Math.hypot(t.x - x, t.z - z) < 2.2)) continue;
    R.ROCKS.push({ x, z, s: 0.5 + rnd() * 0.9, rot: rnd() * 6.28 });
  }
  if (cfg.extraTrees) {      // the ring added by a larger play area: its own generator, the same rules as inside
    const X = cfg.extraTrees, rx = mulberry32(X.seed || 77), mix2 = cfg.treeMix || [0.56, 0.9]; let g2 = 0, n2 = 0;
    while (n2 < X.n && g2++ < X.n * 40) {
      const a = rx() * Math.PI * 2, d = X.inner + Math.sqrt(rx()) * (X.outer - X.inner), x = Math.cos(a) * d, z = Math.sin(a) * d, inside = d < R.PLAY_RADIUS + 2;
      if (inside && (R.pathDistance(x, z) < 3.6 || R.riverDistance(x, z) < R.riverHalf(z) + 2.4 || !clearOf(x, z, 1.5))) continue;
      if (inside && (X.free || cfg.treeFree) && (X.free || cfg.treeFree)(x, z)) continue;
      if (R.groundHeight(x, z) < 0 || (inside && slopeAt(x, z) > 0.75)) continue;
      if (R.TREES.some((t) => Math.hypot(t.x - x, t.z - z) < 3.1)) continue;
      const k = rx(); R.TREES.push({ x, z, kind: k < mix2[0] ? 'pine' : k < mix2[1] ? 'oak' : 'birch', s: 0.8 + rx() * 0.55, rot: rx() * 6.28 }); n2++;
    }
  }
  // Later additions (latePaths, lateClear) are applied after the seeded trees and rocks, so adding a place to a map
  // only removes the trees standing on it and never reshuffles the rest of the forest.
  if (cfg.lateRiverHalf) R.riverHalf = cfg.lateRiverHalf;                    // wider river carved after the trees were placed
  // (12/12, "cho dòng sông rộng gấp đôi") lateRiver: { x(z), half(z), bridgeLen, rise, wide, fallHalf, paths(R) }: the river gets a new
  // course and width AFTER the seeded trees and rocks were placed (they keep their places; the ones now in the water or on a road go),
  // the bridges move to the new middle and grow, and the first roads are replaced by paths(R) (they are widened like the old ones).
  if (cfg.lateRiver) {
    const q = cfg.lateRiver; R.riverX = q.x; R.riverHalf = q.half; R.BRIDGE_LEN = q.bridgeLen || BRIDGE_LEN; R.BRIDGE_RISE = q.rise || BRIDGE_RISE; R.BRIDGE_WIDE = q.wide || 1; R.FALL_HALF = q.fallHalf || 0;
    for (const b of R.BRIDGES) b.x = R.riverX(b.z);
    if (q.paths) R.PATHS = q.paths(R);
  }
  if (cfg.pathWiden) for (const p of R.PATHS) p.w *= cfg.pathWiden;          // wider roads, trees on them are removed below
  if (cfg.latePaths) R.PATHS.push(...cfg.latePaths(R));
  if (cfg.latePaths || cfg.lateClear || cfg.pathWiden || cfg.lateRiverHalf || cfg.lateRiver || cfg.thinTrees || cfg.lateMove) {
    // thinTrees: share removed inside the play area; thinOuter: share removed beyond it (the scenery ring)
    const thin = (x, z) => { const k = Math.abs(Math.sin(x * 91.7 + z * 47.3) * 43758.5) % 1; return Math.hypot(x, z) < SEED_R ? k < (cfg.thinTrees || 0) : k < (cfg.thinOuter || 0); };
    const gone = (x, z, pad) => (cfg.lateClear && cfg.lateClear(x, z)) || R.pathDistance(x, z) < pad || R.riverDistance(x, z) < R.riverHalf(z) + pad * 0.5;
    const pad = 3.6 * (cfg.treeScale || 1);          // bigger trees keep further from the roads
    R.TREES = R.TREES.filter((t) => !gone(t.x, t.z, pad) && !thin(t.x, t.z)); R.ROCKS = R.ROCKS.filter((r) => !gone(r.x, r.z, 1.6));
    if (cfg.lateMove) for (const mv of cfg.lateMove) {          // a building moved after the trees were placed: its solid follows, trees at the new spot go
      const sd = R.SOLIDS.find((q) => Math.abs(q.x - mv.from[0]) < 0.01 && Math.abs(q.z - mv.from[1]) < 0.01); if (!sd) continue;
      sd.x = mv.to[0]; sd.z = mv.to[1]; R.TREES = R.TREES.filter((t) => Math.hypot(t.x - sd.x, t.z - sd.z) > sd.r + 2.5);
    }
    if (cfg.lateSolids) { const add = cfg.lateSolids; R.TREES = R.TREES.filter((t) => add.every((s) => Math.hypot(t.x - s.x, t.z - s.z) > s.r + 2)); R.SOLIDS.push(...add); }
  }
  // (12/12, the parent: "phải tư duy khi đặt cây, không thể đặt lung tung") treeKeep(x, z): a seeded tree stays only where the map wants
  // trees at all (the woods at the edge, not the yards of the village); plant: trees placed on purpose ({ x, z, look, s, rot }: `look` is
  // the model buildTrees draws, e.g. 'willow' on the river bank). Both after everything else, so nothing above removes a planted tree.
  // (12/12, review of the twelve maps) a hunting ground is a clearing: in six maps trees stood inside the grounds, the camera sat in
  // their crowns and the monsters could not be seen. No seeded tree within the ring of a ground (and 1.5 m round it) in any map.
  { const gs = ZONES[cfg.name] || []; if (gs.length) { R.TREES = R.TREES.filter((t) => gs.every((g) => Math.hypot(t.x - g.x, t.z - g.z) > g.r + 1.5)); R.ROCKS = R.ROCKS.filter((k) => gs.every((g) => Math.hypot(k.x - g.x, k.z - g.z) > g.r + 0.8)); } }
  if (cfg.treeKeep) R.TREES = R.TREES.filter((t) => cfg.treeKeep(t.x, t.z, t));
  if (cfg.rockKeep) R.ROCKS = R.ROCKS.filter((r) => cfg.rockKeep(r.x, r.z, r));
  if (cfg.plant) for (const t of (typeof cfg.plant === 'function' ? cfg.plant(R) : cfg.plant)) R.TREES.push({ kind: 'oak', s: 1, rot: 0, ...t, planted: true });
  R.TREE_SCALE = cfg.treeScale || 1;
  for (const t of R.TREES) R.SOLIDS.push({ x: t.x, z: t.z, r: (0.45 * t.s + 0.15) * Math.sqrt(R.TREE_SCALE) });
  for (const r of R.ROCKS) if (r.s > 0.75) R.SOLIDS.push({ x: r.x, z: r.z, r: 0.75 * r.s });
  const CELL = 4, GRID = new Map();
  for (const s of R.SOLIDS) for (let gx = Math.floor((s.x - s.r - 0.6) / CELL); gx <= Math.floor((s.x + s.r + 0.6) / CELL); gx++)
    for (let gz = Math.floor((s.z - s.r - 0.6) / CELL); gz <= Math.floor((s.z + s.r + 0.6) / CELL); gz++) { const k = gx + ',' + gz; if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(s); }
  R.solidsNear = (x, z) => GRID.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) || [];
  R.walkable = (x, z, r = 0.38) => {
    if (Math.hypot(x, z) > R.PLAY_RADIUS) return false;
    if (R.inWater(x, z)) return false;
    // (29/11) "walking past the bridge railing drops you into the water": the railings hold. Over the river (away from the two ends)
    // a band beside the deck is blocked, so the hero stays on the planks and cannot step off sideways onto the low bank or the water.
    for (const b of openBridges()) { const dz = Math.abs(z - b.z); if (dz > 1.0 * R.BRIDGE_WIDE && dz < 2.8 * R.BRIDGE_WIDE && Math.abs(x - b.x) < R.BRIDGE_LEN / 2 - 0.2) return false; }
    for (const s of R.solidsNear(x, z)) if (Math.hypot(x - s.x, z - s.z) < s.r + r) return false;
    return !plateBlocks(x, z, r);
  };
  R.canStep = (ax, az, bx, bz, r = 0.38) => {
    if (!R.walkable(bx, bz, r)) return false;
    const d = Math.hypot(bx - ax, bz - az) || 1e-6;
    // (22/12) round a plate a long step (the grid of core/nav.js: 1 m) is tried in quarters, as the hero walks it: the hill below the lighthouse
    // is steep in the middle of some cells, and the way found over it stopped her half way up. Only there: over the whole map every search took four times as long.
    if (d > 0.7 && nearPlate(bx, bz)) { for (let k = 0; k < 4; k++) { const q = k / 4, w = (k + 1) / 4; if (!R.canStep(ax + (bx - ax) * q, az + (bz - az) * q, ax + (bx - ax) * w, az + (bz - az) * w, r)) return false; } return true; }
    return (R.walkHeight(bx, bz) - R.walkHeight(ax, az)) / d < 1.15 || R.onBridge(bx, bz);
  };
  return R;
}
