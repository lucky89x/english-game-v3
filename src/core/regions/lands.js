// (26/11) Maps 4-7: the Golden Desert, the Snowy Peaks, the Ancient Ruins and the Sky Kingdom. One file for the four, because
// they are built the same way: a dry land without a river, a town by the south gate (keeper, merchant, hunt board), roads out to
// the hunting grounds and a boss arena in the north. Pure data (ground, roads, places, things that stand in the way); the
// scenery is drawn by world/lands.js from `decor` and `scatter`, the people and the rules read LAND below.
// Each land has its own shape of roads so the four do not feel like one map: a town by an oasis with long caravan trails,
// a winding valley road, a square of old streets, a ring road round a palace.
import { makeRegion, P, smooth, gauss } from '../regionkit.js';
import { HOST_LOOKS } from '../hostlooks.js';
import { ZONES } from '../grounds.js';
import { GATES, RIM } from '../world.js';
/** (16/12, Gói 4 D6) 1 in open land, 0 near any of the places given ([x, z, r]: flat inside r, rising over the next 16 m): the landforms
 *  (dunes, slopes, cliffs) grow only away from the hunting grounds, the landmarks and the camps, so nothing that stood flat tilts. */
// (17/12, turn 126) the game masters of every land stand in a row by the gate (LAND_GAMES below: x ±16 or ±20, z 52): always flat
const HOST_ROW = [[20, 52, 8], [-20, 52, 8], [16, 52, 8], [-16, 52, 8]];
/** (18/12, turn 131, gates at the edge of the map) Each gate of a land and the road that leads to it stay flat: [x, z, r] for openLand. */
const gateFlat = (id) => (GATES[id] || []).flatMap((g) => [[g.x, g.z, 7], [(g.x + g.arrive[0]) / 2, (g.z + g.arrive[1]) / 2, 6]]);
/** The road to each gate: from the nearest point of the land's own roads out through the arch and on past the rim (the road goes on into
 *  the next land). Added as late paths, so the seeded trees keep their places and the ones on the new road go. */
function gateRoads(id, R) {
  const near = (x, z) => { let best = null, bd = 1e9; for (const p of R.PATHS) for (let i = 0; i < p.pts.length - 1; i++) { const a = p.pts[i], b = p.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2)), qx = a.x + dx * t, qz = a.z + dz * t, d = Math.hypot(x - qx, z - qz); if (d < bd) { bd = d; best = [qx, qz]; } } return best; };
  return (GATES[id] || []).filter((g) => g.kind === 'walk').map((g) => { const q = near(g.arrive[0], g.arrive[1]) || g.arrive, out = (RIM.lands + 14) / RIM.lands; return P(2.6, q, g.arrive, [g.x, g.z], [g.x * out, g.z * out]); });
}
/** A land of maps 4-12: makeRegion with the roads to its gates added (turn 131). */
const makeLand = (cfg) => makeRegion({ ...cfg, passes: (GATES[cfg.name] || []).filter((g) => g.rim).map((g) => [Math.sin(g.a), Math.cos(g.a)]), latePaths: (R) => [...(cfg.latePaths ? cfg.latePaths(R) : []), ...gateRoads(cfg.name, R)] });
const openLand = (pts0, w = 16) => { const pts = [...pts0, ...HOST_ROW]; return (x, z) => { let k = 1; for (const [px, pz, r] of pts) { k *= smooth(r, r + w, Math.hypot(x - px, z - pz)); if (k <= 0) return 0; } return k; }; };
/** The segment distance: how far (x, z) is from the line a → b. */
const segDist = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };

const DRY = { riverX: () => 999, riverHalf: () => 0, riverStart: 9999, riverEnd: 9999, bridges: [], stonesZ: null };
/** [file, x, z, rot, solid radius (0 = walk through), scale] */
const D = (f, x, z, rot = 0, r = 0, s = 1) => ({ f, x, z, rot, r, s });
const solidsOf = (decor) => decor.filter((d) => d.r > 0).map((d) => ({ x: d.x, z: d.z, r: d.r }));
const clearOf = (decor, more = []) => [...decor.filter((d) => d.r >= 2).map((d) => ({ x: d.x, z: d.z, r: d.r + 3 })), ...more];

// ---------------------------------------------------------------- Map 4: the Golden Desert (Unit 4)
const DESERT_DECOR = [
  D('map3_oasis_pool_v01', 12, 20, 0.3, 4.4), D('desert_inn_v01', -15, 15, 0.35, 6.4), D('desert_house_big_v01', -17, 33, 1.2, 5.7), D('desert_house_dome_v01', 17, 36, -0.8, 4.9, 1.15),
  D('desert_house_tower_v01', 22, 8, 0, 3.4, 0.85), D('desert_stall_rugs_v01', 6.5, 31.5, 0, 2.4), D('desert_well_v01', -4, 20, 0, 1.2, 0.6), D('desert_stall_spice_v01', -34.4, 24.6, -1.06, 0), { ...D('map3_house_home_v01', -30, 22, 0.9, 6.5, 1.3), lighten: 0xe2bd84, keep: ['doorway_dark', 'wood_dark', 'leaf', 'clay', 'gold', 'window_glow'], paint: { roof_tint: 0xc07c4e } },
  // (29/11) "bigger houses; a market quarter, and outside it the pyramids, the sphinx and the scorpions": more stalls along the market street
  D('desert_stall_spice_v01', -10, 30, Math.PI / 2, 2.4, 1.2), D('desert_stall_lamps_v01', 10, 40, -Math.PI / 2, 2.4, 1.3), D('desert_stall_spice_v01', -14, 40, Math.PI / 2, 2.4, 1.2), D('map3_crate_sack_v01', -12, 26, 0.8, 0.9), D('map3_carpet_v01', 12, 43, 1.1, 0),
  D('desert_palm_v01', 17, 15, 0, 0.5), D('desert_palm_v01', 8, 13, 1, 0.5, 0.9), D('desert_palm_v01', 16.5, 25.5, 2, 0.5, 1.1), D('desert_palm_v01', -9, 10, 3, 0.5, 0.95), D('desert_palm_v01', -22, 40, 1.4, 0.5),
  D('desert_temple_v01', 0, -46, 0, 0), D('desert_obelisk_v01', -6.5, -44, 0, 0.8), D('desert_obelisk_v01', 6.5, -44, 0, 0.8), D('desert_obelisk_v02', 46, -6, 0.4, 0.8),
  D('map3_ruin_arch_v01', -48, -12, 0.5, 0), D('map3_ruin_pillar_v01', -44, -8, 0, 0.9), D('map3_ruin_pillar_v01', -52, -17, 1, 0.9), D('map3_ruin_pillar_v01', -43, -18, 2, 0.9),
  D('desert_camel_v01', 30, 31, -1, 1.1), D('desert_camel_v01', 33, 35, 0.6, 1.1), D('vil_tent_v01', 36, 30, 0.8, 2.2), D('map3_crate_sack_v01', 10, 34, 0.4, 0.9), D('map3_carpet_v01', 4, 29, 0.2, 0),
  D('map3_skeleton_v01', -36, 44, 1.1, 0), D('map3_sand_skiff_v01', -40, 8, 0.7, 1.4), D('map3_signpost_v01', 2.6, 44, 0, 0.5), D('map3_signpost_v01', 2.4, 2, 0.6, 0.5),
  // (06/12, turn 109) Tripo G1-G3: the pyramids (solid circles come from PYRAMIDS below) and the sphinx (solid from lateSolids, so the seeded rocks stay put)
  D('desert_pyramid_big_v01', -25, -43, 0, 0), D('desert_pyramid_big_v01', 23, -67, 0.4, 0, 0.94), D('desert_pyramid_small_v01', -49, -52, 0.8, 0), D('desert_sphinx_v01', 11, -13, -Math.PI / 2, 0),
  D('map3_lantern_pole_v01', -3, 40, 0, 0.3), D('map3_lantern_pole_v01', 3, 12, 0, 0.3), D('map3_lantern_pole_v01', -3, -20, 0, 0.3), D('map3_sandstorm_post_v01', 3, -34, 0, 0.4),
  // (16/12, Gói 3 C4) two small stops in the empty desert (solids in lateSolids so the seeded rocks keep their places): the dig camp of
  // the archaeologists between the pyramids (a fossil in the trench, two tents, a fire, crates) and a caravan's rest in the north-west
  D('vil_tent_v01', -26, -69, 0.6, 0, 1), D('vil_tent_v01', -19.5, -71, -0.3, 0, 0.9), D('vil_campfire_logs_v01', -22, -65.5, 0, 0, 0.5), D('map3_crate_sack_v01', -27.5, -64.5, 1.1, 0, 1), D('map3_crate_sack_v01', -16.5, -67, 2.2, 0, 1),
  D('ev_dig_spot_v01', -18, -61.5, 0.3, 0, 1.2), D('ev_dig_spot_v01', -24, -60.5, 1.4, 0, 1.1), D('map3_skeleton_v01', -21, -59, 0.4, 0, 2.2), D('map3_signpost_v01', -15, -63, -1.2, 0, 1),
  // (29/12) the house west of the market shows the scorpion ground a bare side wall: two palms, crates and a carpet stand against it (solids in lateSolids)
  D('desert_palm_v01', -36, 19.5, 0.8, 0, 0.75), D('map3_palm_date_a_v01', -37.5, 23, 2.1, 0, 0.6), D('map3_crate_sack_v01', -35, 25, 2.4, 0, 1), D('map3_carpet_v01', -36, 21.5, 0.9, 0),
  D('desert_camel_v01', -23.5, 59.5, 1.2, 0, 1.1), D('desert_camel_v01', -25, 55.5, 0.7, 0, 1), D('desert_palm_v01', -27, 65, 0.5, 0, 0.8), D('map3_palm_date_a_v01', -35, 64.5, 1.5, 0, 0.8), D('map3_carpet_v01', -28, 60, 0.3, 0, 1.2), D('map3_crate_sack_v01', -25.5, 62, 0.4, 0, 1), D('map3_lantern_pole_v01', -31, 57, 0, 0, 1),
];
/** (29/11) The pyramids of the open desert south of the town (06/12: Tripo models in DESERT_DECOR; this list keeps their ground clear and solid): [x, z, half width, height].
 *  Places checked free of roads, hunting grounds, chests and the boss; (11, -13) is kept for the sphinx (Tripo G3). */
const PYRAMIDS = [[-25, -43, 9, 12], [23, -67, 8.5, 11], [-49, -52, 6.5, 8]];
const DESERT_OPEN = openLand([...gateFlat('desert'), ...ZONES.desert.map((g) => [g.x, g.z, g.r + 4]), [12, 20, 10], [-15, 15, 12], [6.5, 31.5, 8], [0, -46, 12], [46, -6, 6], [-48, -12, 8], [33, 32, 8],
  [-25, -43, 12], [23, -67, 11], [-49, -52, 9], [-22, -66, 8], [-28, 60, 8], [0, -60, 14], [0, 56, 10]], 9);      // sand slopes gently: 9 m from flat to full dune      // grounds, oasis, inn, bazaar, temple, obelisk, ruins, camp, the three pyramids, the dig, the caravan, the arena, the gate
const desert = makeLand({
  name: 'desert', title: 'Golden Desert', land: true, size: 200, playRadius: 82, seed: 20261126, trees: 0, rocks: 26, roughness: 0.3, ...DRY, rolling: 1.4,
  horizon: { peak: [0xd9b876, 0xe6c98a], cap: null, hill: [0xe2c88a, 0xd6b674], height: 0.45, width: 1.7 }, palette: { a: 0xe8d08c, b: 0xf2dea2, far: 0xdcbc74, patch: 0xc89452, patchK: 0.75, path: 0xd0ac70, dirt: 0xc8a062, sand: 0xf4e4b4, rock: 0xc9a070, rockL: 0xdcb88a }, flora: 'none', sun: 1.1,
  landmarks: [
    { id: 'oasis', en: 'oasis', vi: 'ốc đảo', label: 'Oasis', x: 12, z: 20, spot: [6, 22] },
    { id: 'inn', en: 'inn', vi: 'quán trọ', label: 'Oasis Inn', x: -15, z: 15, spot: [-9, 19] },
    { id: 'bazaar', en: 'bazaar', vi: 'chợ', label: 'Bazaar', x: 6.5, z: 31.5, spot: [3, 31] },
    { id: 'temple', en: 'temple', vi: 'ngôi đền', label: 'Sun Temple', x: 0, z: -46, spot: [0, -40] },
    { id: 'obelisk', en: 'obelisk', vi: 'cột đá', label: 'Obelisk', x: 46, z: -6, spot: [43, -3] },
    { id: 'ruins', en: 'ruins', vi: 'tàn tích', label: 'Sand Ruins', x: -48, z: -12, spot: [-44, -13] },
    { id: 'camp', en: 'camel camp', vi: 'trại lạc đà', label: 'Camel Camp', x: 33, z: 32, spot: [29, 28] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'forest', label: 'Cổng dịch chuyển' }],
  paths: () => [
    P(3.2, [0, 67], [0, 46], [0, 26], [0, 8]), P(2.8, [0, 8], [-2, -14], [2, -30], [0, -41]), P(2.6, [0, -41], [0, -52]),
    P(2.4, [0, 26], [14, 30], [28, 30]), P(2.4, [0, 8], [22, 2], [40, -4]), P(2.4, [0, 8], [-22, 2], [-42, -10]),
    P(2.2, [0, 46], [-18, 46], [-32, 40]), P(2.2, [28, 30], [34, 40]), P(2.2, [-2, -14], [-24, -22], [-38, -22]), P(2.2, [2, -30], [18, -36], [24, -38]),
  ],
  hills: (x, z, h) => {
    const town = smooth(22, 40, Math.hypot(x, z - 22)), road = smooth(2, 9, Math.abs(x)) * 0.6 + 0.4;
    const dune = Math.max(0, Math.sin(x * 0.12 + Math.sin(z * 0.06) * 1.6) * Math.cos(z * 0.1 - 0.4)) * 1.5 + Math.max(0, Math.sin((x - z) * 0.09 + 1.2)) * 0.8;
    const open = DESERT_OPEN(x, z);
    h = 0.45 + (h - 0.35) * 0.5 + dune * town * road * (1 + 1.4 * open);      // (16/12, Gói 4 D6) the dunes of the open sand are 2.4 times as tall
    h += 4.6 * Math.pow(Math.max(0, Math.sin(x * 0.075 + Math.sin(z * 0.045) * 1.8 + 0.6)), 1.6) * (0.6 + 0.4 * Math.sin(z * 0.05)) * open * town;      // and long ridges of sand, up to 4.6 m (turn 126; 3 m in turn 125), cross the open desert
    h += 1.6 * gauss(Math.hypot(x, z + 58), 14);            // the temple stands on a rise
    return Math.max(0.2, h);
  },
  decor: DESERT_DECOR, clump: true, plazas: [{ x: -15, z: 15, r: 8.6, tone: 'sand' }, { x: 46, z: -6, r: 2.3, tone: 'sand' }, { x: -47, z: -12, r: 5.2, tone: 'sand' }],      // (14/12, Gói 3 C1, C6)
  lateSolids: [{ x: 11, z: -13, r: 4.2 }, { x: -36, z: 19.5, r: 0.5 }, { x: -37.5, z: 23, r: 0.5 }, { x: -35, z: 25, r: 0.8 }, { x: -34.4, z: 24.6, r: 1.6 }, { x: 46, z: -6, r: 1.5 }, { x: -26, z: -69, r: 1.8 }, { x: -19.5, z: -71, r: 1.6 }, { x: -27.5, z: -64.5, r: 0.8 }, { x: -16.5, z: -67, r: 0.8 }, { x: -15, z: -63, r: 0.3 }, { x: -23.5, z: 59.5, r: 1.1 }, { x: -25, z: 55.5, r: 1.1 }, { x: -27, z: 65, r: 0.6 }, { x: -35, z: 64.5, r: 0.6 }, { x: -25.5, z: 62, r: 0.8 }, { x: -31, z: 57, r: 0.2 }], keepClear: clearOf(DESERT_DECOR, [{ x: 0, z: -60, r: 12 }, ...PYRAMIDS.map(([x, z, r]) => ({ x, z, r: r + 2 }))]), solids: [...solidsOf(DESERT_DECOR), ...PYRAMIDS.map(([x, z, r]) => ({ x, z, r: r * 0.92 }))],
  scatter: [['map3_cactus_a_v01', 46, 1.2], ['map3_cactus_b_v01', 46, 1.2], ['map3_cactus_flower_v01', 34, 1.3], ['map3_dry_bush_v01', 70, 1.3], ['map3_dune_rock_a_v01', 30, 1.2], ['map3_dune_rock_b_v01', 16, 1.1], ['map3_dune_rock_c_v01', 8, 1]],
});

// ---------------------------------------------------------------- Map 5: the Snowy Peaks (Unit 5)
const MOUNTAIN_DECOR = [
  D('mountain_lodge_v01', -12, 30, 1.2, 5.4), D('vil_tent_v01', 10, 36, -0.6, 2.2), D('vil_campfire_logs_v01', 4, 30, 0, 1.2, 0.8), D('mountain_stall_v01', 9, 26, 0, 1.8),
  D('ev_tree_xmas_v01', -2, 22, 0, 1.2, 1.4), D('ev_snowman_v01', 14, 44, -0.6, 0.7), D('ev_snowman_v01', -24, 18, 0.9, 0.7), D('ev_snowman_v01', 28, 2, 2.4, 0.7),
  D('snow_ice_cave_v01', -50, -30, 0.9, 4.2), D('snow_watchtower_v01', 40, 8, 0.4, 2.4), D('for_gate_arch_v01', 4, -44, 0, 0), D('for_bridge_wood_v01', -20, -6, 1.2, 0),
  D('for_woodpile_v01', -18, 36, 0.3, 1.2), D('nat_rock_c_v01', 30, -30, 1, 2.2), D('nat_rock_c_v01', -34, 12, 2, 2.2), D('nat_rock_cluster_v01', 20, 20, 0.5, 1.4), D('nat_rock_cluster_v01', -8, -24, 1.5, 1.4),
  D('nat_log_v01', 16, 30, 0.8, 0.7), D('vil_lamp_v01', -3, 40, 0, 0.3), D('vil_lamp_v01', 3, 12, 0, 0.3), D('vil_lamp_v01', 12, -18, 0, 0.3), D('vil_lamp_v01', -3, 52, 0, 0.3),
];
const valley = (z) => 14 * Math.sin((z - 40) * 0.045);      // the road winds up the valley
const MOUNTAIN_OPEN = openLand([...gateFlat('mountain'), ...ZONES.mountain.map((g) => [g.x, g.z, g.r + 4]), [-12, 30, 10], [-26, -4, 12], [40, 8, 8], [-50, -30, 9], [4, -44, 10], [-2, 22, 6], [4, 30, 8], [0, 56, 12], [0, -60, 14]]);
const mountain = makeLand({
  name: 'mountain', title: 'Snowy Peaks', land: true, size: 200, playRadius: 82, seed: 20261127, trees: 240, rocks: 60, treeMix: [1, 1], roughness: 0.5, ...DRY, rolling: 3.0,
  horizon: { hill: [0xe8f0fa, 0xd6e2f2] }, palette: { a: 0xf2f6fc, b: 0xe0eaf6, far: 0xcfdcee, patch: 0xb0c8ea, patchK: 0.75, path: 0xbcc8d6, dirt: 0xaab6c4, sand: 0xdde6f0, rock: 0x8f98a8, rockL: 0xb6becb }, flora: 'none', snow: true,
  landmarks: [
    { id: 'lodge', en: 'lodge', vi: 'nhà nghỉ trên núi', label: 'Mountain Lodge', x: -12, z: 30, spot: [-6, 31] },
    { id: 'lake', en: 'frozen lake', vi: 'hồ băng', label: 'Frozen Lake', x: -26, z: -4, spot: [-20, -2] },
    { id: 'tower', en: 'watchtower', vi: 'tháp canh', label: 'Watchtower', x: 40, z: 8, spot: [36, 10] },
    { id: 'cave', en: 'ice cave', vi: 'hang băng', label: 'Ice Cave', x: -50, z: -30, spot: [-45, -27] },
    { id: 'gate', en: 'summit gate', vi: 'cổng đỉnh núi', label: 'Summit Gate', x: 4, z: -44, spot: [4, -40] },
    { id: 'tree', en: 'winter tree', vi: 'cây mùa đông', label: 'Winter Tree', x: -2, z: 22, spot: [1, 24] },
    { id: 'camp', en: 'campfire', vi: 'lửa trại', label: 'Campfire', x: 4, z: 30, spot: [5, 33] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'desert', label: 'Cổng dịch chuyển' }],
  paths: () => { const pts = []; for (let z = 46; z >= -40; z -= 8) pts.push([valley(z), z]); return [
    P(3.0, [0, 67], [0, 54], [valley(46), 46]), P(2.8, ...pts), P(2.6, [valley(-34), -34], [4, -44], [6, -54]),
    P(2.2, [valley(30), 30], [-10, 34]), P(2.2, [valley(14), 14], [22, 10], [36, 10]), P(2.2, [valley(-2), -2], [-14, -4], [-20, -2]),
    P(2.2, [valley(38), 38], [20, 42], [34, 38]), P(2.2, [-10, 34], [-24, 40], [-32, 42]), P(2.2, [valley(-18), -18], [-24, -26], [-44, -27]), P(2.2, [36, 10], [44, -6]),
  ]; },
  hills: (x, z, h) => {
    h = 0.5 + (h - 0.35) * 0.8;
    h += 2.6 * gauss(Math.hypot(x - 40, z - 8), 11) + 2.2 * gauss(Math.hypot(x + 50, z + 30), 12) + 1.8 * gauss(Math.hypot(x - 6, z + 60), 14);      // the watchtower knoll, the cave slope, the summit
    h -= 0.5 * gauss(Math.hypot(x + 26, z + 4), 9);      // the lake lies in a hollow
    { const d = Math.hypot(x, z), a = Math.atan2(x, z), ridge = 0.55 + 0.3 * Math.sin(a * 5 + 1.3) + 0.15 * Math.sin(a * 13 + 0.4);      // (16/12, Gói 4 D6) slopes up to the snowy ridges round the land, a steep step (a cliff) near the rim
      h += (5.5 * smooth(52, 74, d) + 3.5 * smooth(74, 80, d)) * ridge * MOUNTAIN_OPEN(x, z); }
    return Math.max(0.22, h);
  },
  decor: MOUNTAIN_DECOR, clump: true, plazas: [{ x: 40, z: 8, r: 5.2, tone: 'snowstone' }, { x: -50, z: -30, r: 6.4, tone: 'snowstone' }],      // (14/12, Gói 3 C1, C6)
  keepClear: clearOf(MOUNTAIN_DECOR, [{ x: 6, z: -60, r: 12 }, { x: -26, z: -4, r: 10 }, { x: 0, z: 30, r: 16 }]), solids: solidsOf(MOUNTAIN_DECOR),
  scatter: [['nat_rock_a_v01', 60, 1.2], ['nat_rock_b_v01', 26, 1.1], ['nat_stump_v01', 24, 1], ['nat_log_v01', 14, 1]],
});

// ---------------------------------------------------------------- Map 6: the Ancient Ruins (Unit 6)
// (05/12, stage 5) "the ruins look like the village and the forest mixed": their own stone city, drawn in code by world/lands.js
// from this data (the same list gives the solids): crumbled walls at the corners of the old blocks (one stone block a metre,
// a few missing), a ring of columns round the Stone Giant's arena, a stone gate at the arrival, a stepped temple behind the arena.
const hash = (a, b) => Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5453) % 1;
const RUIN_WALLS = [[[20, 10], [28, 10], [28, 2]], [[-20, 10], [-28, 10], [-28, 2]], [[12, -16], [24, -16], [24, -26]], [[-24, -15], [-12, -15]], [[14, 22], [22, 22]], [[-44, 14], [-44, 24]], [[44, 14], [44, 22]]];
const wallBlocks = () => { const out = [];
  for (const line of RUIN_WALLS) for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.round(len), yaw = Math.atan2(bx - ax, bz - az);
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, h = hash(x, z); if (k > 0 && k < n && h < 0.14) continue;      // a gap here and there
      out.push({ x: +x.toFixed(2), z: +z.toFixed(2), yaw, h: k === 0 || k === n ? 2.2 + h * 0.8 : 0.7 + h * 1.9 }); }
  }
  return out; };
const ARENA = { x: 0, z: -58, r: 11.5 };
const arenaCols = () => Array.from({ length: 11 }, (_, i) => { const a = (i + 1) * Math.PI / 6, x = ARENA.x + ARENA.r * Math.sin(a), z = ARENA.z + ARENA.r * Math.cos(a), h = hash(i, 3);
  return { x: +x.toFixed(2), z: +z.toFixed(2), h: i === 3 || i === 8 ? 0 : h < 0.35 ? 2.2 + h * 3 : 5.6, fallen: i === 3 || i === 8, yaw: a }; });      // a = 0 would stand on the road in
export const RUINS_ART = { walls: wallBlocks(), cols: arenaCols(), arena: ARENA, gate: { x: 0, z: 48, w: 3.4 }, temple: { x: 0, z: -88, half: 14, h: 15, tiers: 6 }, court: { x: 0, z: 6, half: 11 },
  braziers: [[-3, 42], [3, 18], [-3, -20], [-3, -47], [3, -47]] };
const RUINS_SOLIDS = [...RUINS_ART.walls.map((b) => ({ x: b.x, z: b.z, r: 0.7 })), ...RUINS_ART.cols.map((c) => ({ x: c.x, z: c.z, r: c.fallen ? 1.1 : 0.85 })),
  { x: -RUINS_ART.gate.w, z: RUINS_ART.gate.z, r: 0.95 }, { x: RUINS_ART.gate.w, z: RUINS_ART.gate.z, r: 0.95 }, { x: -3, z: -47, r: 0.45 }, { x: 3, z: -47, r: 0.45 },
  ...[-9, -4.5, 0, 4.5, 9].map((x) => ({ x, z: -79, r: 4.2 }))];

const RUINS_DECOR = [
  D('ruins_hall_v01', -14, 24, 0.3, 4.4), D('ruins_stall_v01', 10, 30, 0, 1.8), D('vil_campfire_logs_v01', 3, 34, 0, 1.2, 0.8), D('vil_tent_v01', 14, 38, -0.5, 2.2),
  D('ruins_statue_v01', 0, 6, 0, 1.4), D('map3_ruin_arch_v01', 28, -8, 1.57, 0), D('map3_ruin_arch_v01', -28, -8, 1.57, 0), D('map3_temple_gate_v01', 0, -44, 0, 0),
  D('ruins_tower_fallen_v01', 42, -24, 0.6, 2.4), D('ruins_library_v01', -40, 2, 2.2, 4.4), D('map3_obelisk_v01', 30, 30, 0, 0.8, 1.5), D('map3_obelisk_v01', -30, 30, 0, 0.8, 1.5), D('map3_obelisk_v01', 30, -36, 0, 0.8, 1.5), D('map3_obelisk_v01', -30, -36, 0, 0.8, 1.5),
  D('ruins_column_v01', -6, 12, 0, 0.9), D('ruins_column_v01', 6, 12, 1, 0.9), D('ruins_column_v01', -6, 0, 2, 0.9), D('ruins_column_v01', 6, 0, 3, 0.9),
  D('ruins_column_v01', 22, -2, 0.5, 0.9), D('ruins_column_v01', 34, -2, 1.5, 0.9), D('ruins_column_v01', -22, -2, 2.5, 0.9), D('ruins_column_v01', -34, -14, 0.2, 0.9),
  D('ruins_column_v01', -5, -38, 0, 0.9), D('ruins_column_v01', 5, -38, 1.2, 0.9), D('nat_rock_c_v01', 20, 14, 0.4, 2.2), D('nat_rock_cluster_v01', -18, -24, 1, 1.4),
  D('@brazier', -3, 42, 0, 0.3), D('@brazier', 3, 18, 0, 0.3), D('@brazier', -3, -20, 0, 0.3), D('map3_chest_v01', -41, -1, 0.6, 0.6),      // (05/12) stone braziers (world/lands.js) instead of the village lamps
];
const RUINS_OPEN = openLand([...gateFlat('ruins'), ...ZONES.ruins.map((g) => [g.x, g.z, g.r + 4]), [0, 10, 26], [0, 48, 10], [-14, 24, 9], [42, -24, 9], [-40, 2, 10], [0, -44, 10], [30, 30, 8], [0, -58, 16], [0, -88, 22],
  [24, 6, 8], [-24, 6, 8], [18, -21, 9], [-18, -15, 7], [18, 22, 6], [-44, 19, 7], [44, 18, 7], [-34.6, 5.6, 5], [37.2, -19.4, 5]], 12);      // grounds, the old city, the landmarks, the arena, the temple, the walls, the two residents
const ruins = makeLand({
  name: 'ruins', title: 'Ancient Ruins', land: true, size: 200, playRadius: 82, seed: 20261128, trees: 170, rocks: 70, treeMix: [0.12, 0.8], roughness: 0.45, ...DRY, rolling: 2.2,
  horizon: { peak: [0x8a9e8c, 0x9db09a], cap: null }, palette: { a: 0x9ea06a, b: 0xb7ae7e, far: 0x7f8a58, patch: 0x7c8e50, path: 0xc6b696, dirt: 0xa8977a, sand: 0xcfc2a2, rock: 0x9a9488, rockL: 0xbab3a6 }, flora: 'sparse',      // (05/12) dry olive and old stone, not the village's green
  landmarks: [
    { id: 'gate', en: 'old gate', vi: 'cổng cũ', label: 'Old Gate', x: 0, z: 48, spot: [0, 44] },
    { id: 'hall', en: 'broken hall', vi: 'sảnh đổ nát', label: 'Broken Hall', x: -14, z: 24, spot: [-8, 26] },
    { id: 'court', en: 'pillar court', vi: 'sân cột đá', label: 'Pillar Court', x: 0, z: 6, spot: [0, 9] },
    { id: 'tower', en: 'fallen tower', vi: 'tháp đổ', label: 'Fallen Tower', x: 42, z: -24, spot: [38, -21] },
    { id: 'library', en: 'lost library', vi: 'thư viện bị lãng quên', label: 'Lost Library', x: -40, z: 2, spot: [-34, 3] },
    { id: 'vault', en: 'vault door', vi: 'cửa hầm', label: 'Vault Door', x: 0, z: -44, spot: [0, -39] },
    { id: 'sundial', en: 'sundial', vi: 'đồng hồ mặt trời', label: 'Sundial', x: 30, z: 30, spot: [27, 27] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'mountain', label: 'Cổng dịch chuyển' }],
  paths: () => [      // old streets on a square grid
    P(3.2, [0, 67], [0, 40], [0, 16]), P(2.8, [0, 16], [0, -6], [0, -40]), P(2.6, [0, -40], [0, -52]),
    P(2.6, [-34, 16], [0, 16], [34, 16]), P(2.6, [-34, -8], [0, -8], [34, -8]), P(2.4, [-34, 30], [-34, 16], [-34, -8], [-34, -30]), P(2.4, [34, 30], [34, 16], [34, -8], [34, -30]),
    P(2.2, [34, -8], [48, -10]), P(2.2, [-34, -8], [-46, -14]), P(2.2, [0, 40], [20, 40], [34, 30]), P(2.2, [0, 40], [-20, 40], [-34, 30]),
  ],
  hills: (x, z, h) => {
    h = 0.5 + (h - 0.35) * 0.7 + 2.4 * gauss(Math.hypot(x - 42, z + 24), 11) + 1.8 * gauss(Math.hypot(x, z + 58), 14) + 1.4 * gauss(Math.hypot(x + 40, z - 2), 12);
    h += 3.4 * Math.pow(Math.max(0, Math.sin(x * 0.085 + 0.9) * Math.sin(z * 0.075 - 0.3)), 1.3) * RUINS_OPEN(x, z);      // (17/12, turn 126, Gói 4 D6) grassy knolls between the ruins, away from the old city
    return Math.max(0.22, h);
  },
  decor: RUINS_DECOR, clump: true, treeSet: 'olive',      // (14/12, Gói 3 C2) dusty olive trees and dark cypress-like pines, not the village's green, pink and red
  plazas: [{ x: -14, z: 24, r: 6.6, tone: 'flag' }, { x: -40, z: 2, r: 6.6, tone: 'flag' }, { x: 42, z: -24, r: 5.6, tone: 'flag' }],      // (14/12, Gói 3 C1, C6)
  keepClear: clearOf(RUINS_DECOR, [{ x: 0, z: -58, r: 12 }, { x: 0, z: 6, r: 12 }, { x: 4, z: 34, r: 14 }]), solids: solidsOf(RUINS_DECOR),
  scatter: [['map3_ruin_pillar_v01', 34, 1.1], ['nat_rock_a_v01', 50, 1.2], ['nat_rock_b_v01', 24, 1.1], ['nat_stump_v01', 20, 1]],      // (05/12) no forest mushrooms
  thinTrees: 0.5, lateSolids: RUINS_SOLIDS, lateClear: (x, z) => Math.abs(x - RUINS_ART.court.x) < RUINS_ART.court.half + 1 && Math.abs(z - RUINS_ART.court.z) < RUINS_ART.court.half + 1,      // (05/12) half the trees; none on the paved court
  ruinsArt: RUINS_ART,
});

// ---------------------------------------------------------------- Map 7: the Sky Kingdom (Unit 7)
const RING = 34;      // the ring road round the palace
const ringPts = (a0, a1, n = 9) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [+(Math.sin(a) * RING).toFixed(1), +(-Math.cos(a) * RING + 4).toFixed(1)]; });
const SKY_DECOR = [
  D('@skygate', 0, 50, 0, 0), D('cloud_palace_v01', 0, 4, 0, 3.4, 0.75), D('sky_stall_v01', 10, 44, 0, 1.8), D('@pavilion', -11, 46, 0.5, 2.2),
  { ...D('ev_arena_v01', 0, -58, 0, 0), lighten: 0xfff3cf }, D('for_portal_v01', 0, -30, 0, 0), D('sky_bell_tower_v01', 44, 10, 0.4, 2.6), D('sky_lookout_v01', -44, 6, -0.4, 2.4), D('sky_star_gazebo_v01', -28.5, -36, 0.3, 0),      // (14/12) Tripo đợt 3 (docs/YEU_CAU_MO_HINH_TRIPO_DOT3.md): M1, M2 instead of the bell tower and lookout drawn in skyTown; M24 in the Star Garden (solid in lateSolids, so the seeded rocks stay put)
  D('nat_blossom_v01', 14, 16, 0, 0.6), D('nat_blossom_v01', -14, 16, 1, 0.6), D('nat_blossom_v01', 16, -8, 2, 0.6), D('nat_blossom_v01', -16, -8, 3, 0.6), D('nat_blossom_v01', 30, 40, 1.4, 0.6), D('nat_blossom_v01', -30, 40, 0.4, 0.6),
  D('nat_blossom_v01', 46, -18, 0.9, 0.6), D('nat_blossom_v01', -46, -18, 2.2, 0.6), D('nat_autumn_v01', 24, -40, 0.3, 0.6), D('nat_autumn_v01', -24, -40, 1.3, 0.6),
  D('ev_lantern_star_v01', -28, -32, 0, 0.3), D('ev_lantern_star_v01', -32, -36, 1, 0.3), D('ev_lantern_star_v01', -25, -38, 2, 0.3), D('ev_lantern_star_v01', -34, -30, 3, 0.3), D('ev_lantern_star_v01', -30, -41, 1.5, 0.3),
  D('map3_obelisk_v01', 30, -34, 0, 0.8, 1.6), D('ev_lantern_star_v01', -3, 56, 0, 0.3), D('ev_lantern_star_v01', 3, 40, 0, 0.3), D('ev_lantern_star_v01', -3, -24, 0, 0.3), D('ev_ghost_friendly_v01', 36, 42, -0.8, 0.5),
  // (16/12, Gói 3 C4) two small stops in the empty sky island (solids in lateSolids): a windmill garden in the south-east, a picnic and
  // a kite stall in the north-east
  D('vil_windmill_v01', 33, -66, -0.6, 0, 0.8), D('nat_blossom_v01', 25, -67, 1, 0, 0.45), D('nat_blossom_v01', 37, -59, 2, 0, 0.4), D('yard_bench_v01', 28, -60, 2.6, 0, 0.7), D('yard_bench_v01', 33.5, -60.5, -2.8, 0, 0.7), D('ev_lantern_star_v01', 26, -62, 0, 0, 0.9),
  D('map3_carpet_v01', 30, 60, 0.4, 0, 1.4), D('yard_bench_v01', 34, 62.5, -2.2, 0, 0.7), D('vil_stall_market_v01', 26, 64, 0.6, 0, 0.9), D('ev_lantern_star_v01', 33, 57, 0, 0, 0.9), D('ev_lantern_star_v01', 27, 57.5, 1, 0, 0.9), D('nat_blossom_v01', 35, 66, 0.5, 0, 0.45),
];
const SKY_OPEN = openLand([...gateFlat('sky'), ...ZONES.sky.map((g) => [g.x, g.z, g.r + 4]), [0, 4, 16], [0, 50, 12], [44, 10, 9], [-44, 6, 9], [-30, -36, 9], [30, -34, 8], [0, -58, 16], [0, -30, 6], [30, -62, 8], [30, 61, 8], [8, 44, 10]], 12);      // grounds, palace, gate, landmarks, arena, portal, the two stops, the town
const sky = makeLand({
  name: 'sky', title: 'Sky Kingdom', land: true, size: 200, playRadius: 82, seed: 20261129, trees: 0, rocks: 18, roughness: 0.25, ...DRY,
  palette: { a: 0xb4d2ec, b: 0xe6f0fa, far: 0xc2d6ee, patch: 0xa4c4ea, patchK: 0.5, side: 0x8fa4de, sideK: 0.7, top: 0xffffff, topH: [1.3, 2.9],      /* (17/12, turn 128) white tops on the cloud mounds */      /* (14/12, Gói 3 D1) more blue in the cloud ground: it was white on white */ path: 0xfff0b8, dirt: 0xf2dc9c, sand: 0xfdf6e0, rock: 0xc9cfe6, rockL: 0xe6eaf6 }, flora: 'none', noFar: true, clouds: true,      // (05/12) an island of cloud, not a mint meadow
  rim: () => 0,      // (05/12) no hills round the edge: the island ends in a cliff over the clouds (hills below)
  landmarks: [
    { id: 'gate', en: 'sky gate', vi: 'cổng trời', label: 'Sky Gate', x: 0, z: 50, spot: [0, 46] },
    { id: 'palace', en: 'cloud palace', vi: 'cung điện mây', label: 'Cloud Palace', x: 0, z: 4, spot: [0, 10] },
    { id: 'belltower', en: 'wind bell tower', vi: 'tháp chuông gió', label: 'Wind Bell Tower', x: 44, z: 10, spot: [40, 12] },
    { id: 'lookout', en: 'lookout', vi: 'đài quan sát', label: 'Lookout', x: -44, z: 6, spot: [-40, 8] },
    { id: 'garden', en: 'star garden', vi: 'vườn sao', label: 'Star Garden', x: -30, z: -36, spot: [-27, -31] },
    { id: 'sundial', en: 'sun stone', vi: 'đá mặt trời', label: 'Sun Stone', x: 30, z: -34, spot: [27, -30] },
    { id: 'arena', en: 'sun arena', vi: 'đấu trường mặt trời', label: 'Sun Arena', x: 0, z: -58, spot: [0, -48] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'ruins', label: 'Cổng dịch chuyển' }],
  paths: () => [
    P(3.2, [0, 67], [0, 50], [0, 38]), P(2.8, ...ringPts(Math.PI, Math.PI * 3, 25)), P(2.6, [0, -30], [0, -48]), P(2.4, [0, 38], [0, 12]),
    P(2.2, [RING, 4], [40, 12]), P(2.2, [-RING, 4], [-40, 8]), P(2.2, [-24, -20], [-27, -31]), P(2.2, [24, -20], [27, -30]), P(2.2, [24, 28], [34, 40]), P(2.2, [-24, 28], [-34, 40]),
  ],
  hills: (x, z, h) => {
    const d = Math.hypot(x, z);
    h = 0.6 + (h - 0.35) * 0.4 + 1.2 * gauss(Math.hypot(x, z - 4), 10);      // the palace stands on a low mound
    h += 0.9 * Math.max(0, Math.sin(d * 0.16)) * smooth(40, 60, d);            // soft cloud terraces towards the rim
    h += 2.6 * Math.pow(Math.max(0, Math.sin(x * 0.1 + 0.4) * Math.cos(z * 0.09 + 0.8)), 1.5) * SKY_OPEN(x, z);      // (17/12, turn 126, Gói 4 D6) round mounds of cloud
    if (d > 85) return 0.25 - 30 * smooth(85, 93, d);                         // (05/12) past the play ring the island ends: a cliff down to the sea of clouds
    return Math.max(0.25, h);
  },
  decor: SKY_DECOR, clump: true, plazas: [{ x: 44, z: 10, r: 6, tone: 'skygold' }, { x: -44, z: 6, r: 6, tone: 'skygold' }],      // (14/12, Gói 3 C1, C6)
  lateSolids: [{ x: 44, z: 10, r: 3.8 }, { x: -28.5, z: -36, r: 2.6 }, { x: 33, z: -66, r: 2.6 }, { x: 25, z: -67, r: 0.6 }, { x: 37, z: -59, r: 0.6 }, { x: 26, z: 64, r: 1.6 }, { x: 35, z: 66, r: 0.6 }], keepClear: clearOf(SKY_DECOR, [{ x: 0, z: -58, r: 13 }]), solids: solidsOf(SKY_DECOR),
  rockPale: 0x9aa6d8, scatter: [['nat_rock_a_v01', 20, 1.2]],      // (05/12) no forest mushrooms in the sky
});

export { desert, mountain, ruins, sky };

// ================================================================ (26/11, turn 63) Maps 8-12 on the same frame
// Fairy Isle, Volcano Valley, the Crystal Cave, the Future City and the Dream Kingdom. Their own scenery (giant flowers, lava,
// crystals, towers of glass, stars) is drawn in code by world/lands.js from the lists below (`lava`, `towers`, `gems` …), so a
// land can be built before any model exists; models from Blender or Tripo replace the code pieces later, one by one.
/** A round thing drawn in code that stands in the way: [x, z, r]. */
const blocks = (list) => list.map(([x, z, r]) => ({ x, z, r }));

// ---------------------------------------------------------------- Map 8: Fairy Isle (Unit 8)
const FAIRY_DECOR = [
  D('for_gate_arch_v01', 0, 50, 0, 0), D('fairy_mushroom_house_v01', -14, 36, 0.4, 3.0), D('nat_mushroom_big_v01', 15, 40, 1.2, 2.6, 4.2), D('nat_mushroom_big_v01', -24, 24, 2.2, 2.4, 3.8),
  D('stall_flowers', 9, 30, 0, 1.8), D('stall_sweets', -6, 27, 0.3, 1.6), D('fairy_waterfall_v01', -54, -4, 0.9, 6), D('fairy_windmill_v01', 46, 6, -0.6, 3.2), D('for_portal_v01', 0, -44, 0, 0),
  D('nat_blossom_v01', 10, 14, 0, 0.6), D('nat_blossom_v01', -10, 14, 1, 0.6), D('nat_blossom_v01', 12, -6, 2, 0.6), D('nat_blossom_v01', -12, -6, 3, 0.6), D('nat_blossom_v01', 24, 46, 1.4, 0.6), D('nat_blossom_v01', -24, 46, 0.4, 0.6),
  D('nat_blossom_v01', 40, -30, 0.9, 0.6), D('nat_blossom_v01', -40, -30, 2.2, 0.6), D('nat_blossom_v01', 6, -34, 0.3, 0.6), D('nat_blossom_v01', -6, -34, 1.3, 0.6),
  D('nat_mushroom_group_v01', 20, 22, 0, 1.2, 4), D('nat_mushroom_group_v01', -34, 12, 1, 1.2, 4), D('nat_mushroom_group_v01', 34, -12, 2, 1.2, 4), D('yard_flowerbed_v01', 4, 40, 0, 0.8), D('yard_flowerbed_v01', -5, 42, 1.57, 0.8),
  D('vil_lantern_hang_v01', -3, 44, 0, 0.3), D('vil_lantern_hang_v01', 3, 22, 0, 0.3), D('vil_lantern_hang_v01', -3, -26, 0, 0.3), D('yard_bench_v01', 6, 36, -1.2, 0.7),
  ...[[9, 42], [10.4, 43.2], [9.2, 44.4], [11.6, 41.8], [11.2, 44.9], [-9.5, 45], [-10.8, 46.2], [-11.9, 44.8], [-10.2, 47.4]].map(([x, z], i) => D('flower_sunflower_v01', x, z, i * 1.3, 0, 0.9 + (i % 3) * 0.08)),      // (06/12, turn 112) Tripo L10 sunflowers in two clumps by the flowerbeds
];
const FAIRY_OPEN = openLand([...gateFlat('fairy'), ...ZONES.fairy.map((g) => [g.x, g.z, g.r + 4]), [0, 50, 12], [-14, 36, 9], [0, 4, 13], [-34, -24, 9], [-52, -4, 10], [46, 6, 9], [0, -44, 10], [0, -58, 16], [2, 34, 14]], 12);      // grounds, gate, houses, pond, flower, falls, mill, ring, arena, the town
const fairy = makeLand({
  name: 'fairy', title: 'Fairy Isle', land: true, size: 200, playRadius: 82, seed: 20261201, trees: 150, rocks: 30, treeMix: [0.7, 0.95], roughness: 0.4, ...DRY, rolling: 2.4,
  palette: { a: 0x86d67a, b: 0xb4ee98, far: 0x5fb07a, patch: 0x4fae5a, patchK: 0.5, top: 0xe8f8a8, topH: [1.4, 3.4],      /* (17/12, turn 128) sunny tops on the green hills */ path: 0xf2cfe6, dirt: 0xe0b8d2, sand: 0xf8e6f2, rock: 0xa9a4c0, rockL: 0xcfc8e6 }, flora: 'full', noFar: true,
  landmarks: [
    { id: 'gate', en: 'fairy gate', vi: 'cổng tiên', label: 'Fairy Gate', x: 0, z: 50, spot: [0, 46] },
    { id: 'house', en: 'mushroom house', vi: 'nhà nấm', label: 'Mushroom House', x: -14, z: 36, spot: [-9, 37] },
    { id: 'pond', en: 'moon pond', vi: 'hồ trăng', label: 'Moon Pond', x: 0, z: 4, spot: [0, 13] },
    { id: 'flower', en: 'giant flower', vi: 'bông hoa khổng lồ', label: 'Giant Flower', x: -34, z: -24, spot: [-30, -20] },
    { id: 'waterfall', en: 'waterfall', vi: 'thác nước', label: 'Rainbow Falls', x: -52, z: -4, spot: [-46, -2] },
    { id: 'mill', en: 'windmill', vi: 'cối xay gió', label: 'Petal Mill', x: 46, z: 6, spot: [41, 8] },
    { id: 'ring', en: 'fairy ring', vi: 'vòng tròn tiên', label: 'Thorn Garden', x: 0, z: -44, spot: [0, -40] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'sky', label: 'Cổng dịch chuyển' }],
  paths: () => [      // two arcs that part at the gate and meet again in the north: the shape of a leaf
    P(3.2, [0, 67], [0, 46], [0, 26]), P(2.6, [0, 26], [-18, 20], [-30, 4], [-28, -16], [-14, -32], [0, -40]), P(2.6, [0, 26], [18, 20], [30, 4], [28, -16], [14, -32], [0, -40]),
    P(2.6, [0, -40], [0, -50]), P(2.4, [0, 26], [0, 13]), P(2.2, [-30, 4], [-46, -2]), P(2.2, [30, 4], [41, 8]), P(2.2, [-28, -16], [-30, -20]),
    P(2.2, [0, 46], [-16, 46], [-30, 42]), P(2.2, [0, 46], [16, 46], [30, 42]), P(2.2, [28, -16], [42, -22]),
  ],
  hills: (x, z, h) => {
    h = 0.55 + (h - 0.35) * 0.6 + 1.6 * gauss(Math.hypot(x + 52, z + 6), 12) + 1.4 * gauss(Math.hypot(x - 46, z - 6), 11) + 1.2 * gauss(Math.hypot(x, z + 58), 14);
    h -= 0.35 * gauss(Math.hypot(x, z - 4), 8);      // the pond lies in a hollow
    h += 3.2 * Math.pow(Math.max(0, Math.sin(x * 0.09 + 1) * Math.sin(z * 0.08 - 0.5)), 1.2) * FAIRY_OPEN(x, z);      // (17/12, turn 126, Gói 4 D6) round green hills
    return Math.max(0.25, h);
  },
  decor: FAIRY_DECOR, clump: true, treeSet: 'fairy', plazas: [{ x: 46, z: 6, r: 5.5, tone: 'pink' }, { x: -52, z: -4, r: 5.5, tone: 'pink' }],      // (14/12, Gói 3 C1, C2, C6)
  keepClear: clearOf(FAIRY_DECOR, [{ x: 0, z: -58, r: 12 }, { x: 0, z: 4, r: 9 }, { x: 2, z: 34, r: 14 }, { x: -34, z: -24, r: 6 }]), solids: [...solidsOf(FAIRY_DECOR), ...blocks([[-34, -24, 2.2]])],
  scatter: [['nat_mushroom_big_v01', 40, 1.5], ['nat_mushroom_group_v01', 40, 2.4], ['nat_stump_v01', 14, 1], ['nat_rock_a_v01', 18, 1]],
  flowers: [[-34, -24, 9, 0xff7ac8], [22, 30, 4.5, 0xffd24a], [-20, -40, 5, 0xb48cff], [36, -34, 5.5, 0xff9a5a], [-44, 24, 4.5, 0x7ad8ff], [50, 26, 4, 0xff7ac8]],      // [x, z, height, colour]
});

// ---------------------------------------------------------------- Map 9: Volcano Valley (Unit 9)
const LAVA = [[-22, 38, 5], [26, 22, 6], [-30, -2, 7], [30, -16, 5.5], [-20, -36, 6], [48, 40, 6], [-52, 20, 5]];      // pools of lava: [x, z, r]
/** (05/12, stage 5) clusters of basalt columns drawn in code (world/lands.js volcanoArt): [x, z, radius]; solid. Places checked free of roads, pools, grounds and people. */
/** (16/12, Gói 4 D6) streams of lava from pool to pool (indices in LAVA), drawn by world/lands.js: only the two pairs whose line crosses
 *  no road (found with pathDistance along the line); not solid: a crust with glowing cracks the child may step over. */
const LAVA_STREAMS = [[1, 5], [2, 6]];
const BASALT = [[30, 40, 2.6], [-28, 14, 2.4], [36, -30, 2.4], [-16, -46, 2.6], [-44, 8, 2.2], [22, 4, 2.0]];
const VOLCANO_DECOR = [
  D('bld_village_forge', -13, 46, 1.4, 4.8), D('vil_tent_v01', 11, 48, -0.6, 2.2), D('vil_campfire_logs_v01', 4, 42, 0, 1.2, 0.8), D('volcano_stall_v01', 10, 38, 0, 1.8),
  D('volcano_watchtower_v01', -44, -18, 0.6, 2.4), D('volcano_ash_cave_v01', 50, -6, -0.9, 4.2), D('volcano_forge_gate_v01', 0, -42, 0, 0),
  D('nat_rock_c_v01', 14, 30, 1, 2.2), D('nat_rock_c_v01', -12, 16, 2, 2.2), D('nat_rock_c_v01', 12, -4, 0.4, 2.2), D('nat_rock_c_v01', -14, -22, 1.7, 2.2), D('nat_rock_c_v01', 40, 6, 2.6, 2.2), D('nat_rock_c_v01', -44, 36, 0.8, 2.2),
  D('nat_rock_cluster_v01', 36, 34, 0.5, 1.4), D('nat_rock_cluster_v01', -36, 12, 1.5, 1.4), D('nat_rock_cluster_v01', 22, -34, 2.5, 1.4), D('for_woodpile_v01', -18, 40, 0.3, 1.2), D('map3_skeleton_v01', 34, -30, 0.6, 0),
  D('@brazier', -3, 52, 0, 0.3), D('@brazier', 3, 36, 0, 0.3), D('@brazier', -3, -30, 0, 0.3), D('map3_signpost_v01', 2.6, 34, 0, 0.5),      // (05/12) fire bowls instead of the village lamps
];
const volcano = makeLand({
  name: 'volcano', title: 'Volcano Valley', land: true, size: 200, playRadius: 82, seed: 20261202, trees: 0, rocks: 90, roughness: 0.6, ...DRY, rolling: 2.0,
  horizon: { peak: [0x40302c, 0x52403a], cap: 0xff8a3a, hill: [0x4c3c36, 0x5e4c44] }, palette: { a: 0x7c665a, b: 0x8e7566, far: 0x5c4a42, patch: 0x433634, patchK: 0.75, path: 0xb89070, dirt: 0x90705a, sand: 0x8a766a, rock: 0x4a4040, rockL: 0x645656 }, flora: 'none', hour: 16.8, embers: true,
  landmarks: [
    { id: 'forge', en: 'forge', vi: 'lò rèn', label: 'Ember Forge', x: -13, z: 46, spot: [-7, 45] },
    { id: 'camp', en: 'camp', vi: 'trại', label: 'Ember Camp', x: 4, z: 42, spot: [5, 45] },
    { id: 'pool', en: 'lava pool', vi: 'hồ dung nham', label: 'Lava Pool', x: 26, z: 22, spot: [18, 20] },
    { id: 'tower', en: 'fire watch', vi: 'chòi canh lửa', label: 'Fire Watch', x: -44, z: -18, spot: [-39, -15] },
    { id: 'cave', en: 'ash cave', vi: 'hang tro', label: 'Ash Cave', x: 50, z: -6, spot: [44, -4] },
    { id: 'gate', en: 'fire gate', vi: 'cổng lửa', label: 'Fire Gate', x: 0, z: -42, spot: [0, -38] },
    { id: 'mountain', en: 'volcano', vi: 'núi lửa', label: 'Fire Mountain', x: 0, z: -58, spot: [0, -48] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'fairy', label: 'Cổng dịch chuyển' }],
  paths: () => [      // a road that zigzags up between the pools of lava
    P(3.0, [0, 67], [0, 50], [0, 34]), P(2.8, [0, 34], [-10, 26], [8, 12], [-12, -2], [10, -16], [0, -30], [0, -40]), P(2.6, [0, -40], [0, -50]),
    P(2.2, [8, 12], [18, 20]), P(2.2, [-12, -2], [-26, -10], [-39, -15]), P(2.2, [10, -16], [28, -4], [44, -4]), P(2.2, [0, 50], [20, 52], [34, 50]), P(2.2, [0, 50], [-22, 54], [-36, 50]), P(2.2, [-10, 26], [-34, 26], [-40, 28]),
  ],
  hills: (x, z, h) => {
    h = 0.5 + (h - 0.35) * 0.9 + 2.4 * gauss(Math.hypot(x + 44, z + 18), 10) + 2.0 * gauss(Math.hypot(x - 50, z + 6), 12) + 2.2 * gauss(Math.hypot(x, z + 62), 13);
    for (const [lx, lz, r] of LAVA) h -= 0.45 * gauss(Math.hypot(x - lx, z - lz), r);      // every pool lies in a dip
    for (const [i, j] of LAVA_STREAMS) h -= 0.35 * gauss(segDist(x, z, LAVA[i], LAVA[j]), 1.6);      // (16/12, Gói 4 D6) the streams run in a channel
    return Math.max(0.2, h);
  },
  decor: VOLCANO_DECOR, clump: true, plazas: [{ x: -44, z: -18, r: 5.5, tone: 'basalt' }, { x: 50, z: -6, r: 6, tone: 'basalt' }],      // (14/12, Gói 3 C1, C6)
  lava: LAVA, lavaStreams: LAVA_STREAMS.map(([i, j]) => [LAVA[i], LAVA[j]]), keepClear: clearOf(VOLCANO_DECOR, [{ x: 0, z: -58, r: 12 }, { x: 3, z: 42, r: 13 }, ...LAVA.map(([x, z, r]) => ({ x, z, r: r + 2 }))]), solids: [...solidsOf(VOLCANO_DECOR), ...blocks(LAVA)], lateSolids: [...BASALT.map(([x, z, r]) => ({ x, z, r })), { x: -44, z: -18, r: 3.3 }], basalt: BASALT, rockTint: 0x2f2826,      // (05/12) dark basalt rocks, no green moss
  scatter: [['nat_rock_a_v01', 70, 1.3], ['nat_rock_b_v01', 40, 1.2], ['map3_dune_rock_a_v01', 30, 1.3], ['map3_dune_rock_c_v01', 24, 0.6]],      // (05/12) no tree stumps or logs
});

// ---------------------------------------------------------------- Map 10: the Crystal Cave (Unit 10)
const HUB = 15, hubPts = (n = 25) => Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * Math.PI * 2; return [+(Math.sin(a) * HUB).toFixed(1), +(Math.cos(a) * HUB + 4).toFixed(1)]; });
const GEMS = [[46, -22, 9, 0x6ad8ff], [-48, -20, 8, 0xd08cff], [44, 32, 7, 0xff8ad8], [-44, 34, 7, 0x8affc8], [0, -44, 6, 0xb48cff], [14, 22, 4, 0x6ad8ff], [-14, 22, 4, 0xff8ad8], [22, -8, 4.5, 0x8affc8], [-22, -8, 4.5, 0xd08cff]];      // great crystals: [x, z, height, colour]
const CRYSTAL_DECOR = [
  D('crystal_miner_hut_v01', -12, 42, 0.6, 2.2, 0.8), D('crystal_stall_v01', 10, 38, 0, 1.8), D('crystal_ore_pile_v01', -6, 46, 0.4, 1.0), D('crystal_scaffold_v01', 14, 46, 0.3, 1.2),      // (06/12, turn 111) Tripo K5, K8, K4 in place of the village tent, a crate stack and a woodpile D('vil_campfire_logs_v01', 3, 42, 0, 1.2, 0.8),
  D('for_cave_v01', -58, 6, 1.5, 4.2), D('crystal_mine_entrance_v01', 58, 4, -1.57, 4.2), D('crystal_giant_blue_v01', 46, -22, 0.4, 0), D('crystal_giant_purple_v01', -48, -20, -0.5, 0),      // (06/12, turn 112) Tripo K1 mine entrance at the East Mine (was a second cave mouth)
  D('crystal_mushroom_house_v01', -26, 40, 0.3, 0), D('crystal_cluster_round_v01', 6, 30, 0, 0), D('crystal_cluster_round_v01', -6, 26, 1, 0), D('crystal_cluster_round_v01', 34, 10, 2, 0, 0.8), D('crystal_cluster_round_v01', -34, 0, 0.5, 0, 0.8), D('crystal_cluster_round_v01', 20, -20, 1.2, 0, 1.2), D('crystal_cluster_round_v01', -20, -22, 2, 0, 1.2), D('crystal_cluster_round_v01', 6, -30, 0.7, 0, 0.7), D('crystal_cluster_round_v01', -30, 32, 1.5, 0),      // (06/12, turn 112) Tripo crystal mushroom house and round crystal clusters; solids in lateSolids so the seeded rocks keep their places D('@crystalgate', 0, -36, 0, 0), D('crystal_gate_v01', 0, -74, 0, 0), D('map3_chest_v01', 46, 28, -0.6, 0.6),
  D('nat_rock_c_v01', 28, 14, 1, 2.2), D('nat_rock_c_v01', -28, 14, 2, 2.2), D('nat_rock_c_v01', 30, -30, 0.4, 2.2), D('nat_rock_c_v01', -30, -30, 1.7, 2.2), D('nat_rock_c_v01', 20, 50, 2.6, 2.2), D('nat_rock_c_v01', -22, 52, 0.8, 2.2),
  D('nat_rock_cluster_v01', 8, -24, 0.5, 1.4), D('nat_rock_cluster_v01', -8, -24, 1.5, 1.4), D('crystal_mine_cart_v01', 29, -4, 0.2, 0), D('crystal_mine_cart_v01', -34, -4, -0.3, 0), D('crystal_mine_cart_v01', 20, 32, 0.8, 0),      // (06/12) Tripo K2 at the MINE_CARTS places (the region's `carts` list is empty so world/lands.js draws no code cart; MINE_CARTS still makes them solid) D('@gemlamp', -3, 52, 0, 0.3), D('@gemlamp', 3, 30, 0, 0.3), D('@gemlamp', -3, -30, 0, 0.3), D('crystal_lamp_post_v01', 30, 2, 0, 0.3), D('crystal_lamp_post_v01', -30, 2, 0, 0.3),      // (05/12, stage 5) miners' lamps with a glowing crystal, drawn in world/lands.js crystalArt
];
/** (29/11) "make the crystal cave a mine": loaded carts by the roads [x, z, turn]; rails, timber frames and lamps along the tunnels are drawn in world/lands.js. */
const MINE_CARTS = [[29, -4, 0.2], [-34, -4, -0.3], [20, 32, 0.8]];
const crystal = makeLand({
  name: 'crystal', title: 'Crystal Cave', land: true, size: 200, playRadius: 82, seed: 20261203, trees: 0, rocks: 110, roughness: 0.55, ...DRY, rolling: 1.6,
  horizon: { peak: [0x24204a, 0x302c60], cap: 0x6a5cd8, hill: [0x2a2650, 0x38346a], height: 1.9, width: 1.3 }, palette: { a: 0x4c4776, b: 0x645e98, far: 0x2a2650, patch: 0x7a5cc0, path: 0xa29cd8, dirt: 0x6a64a0, sand: 0x9a94cc, rock: 0x45416e, rockL: 0x6e6aa8 }, flora: 'none', hour: 21.5, lift: { k: 2.3, sun: 1.6, sky: 0xe6dcff, ground: 0x9a8ad0, fog: 0x4a3e88 },      // (16/12, Gói 3 D1) still night in the cave, but lit by the crystals: game/daynight.js
  landmarks: [
    { id: 'camp', en: 'miners\' camp', vi: 'trại thợ mỏ', label: 'Miners\' Camp', x: -12, z: 42, spot: [-7, 43] },
    { id: 'lake', en: 'glow lake', vi: 'hồ phát sáng', label: 'Glow Lake', x: 0, z: 4, spot: [0, 21] },
    { id: 'blue', en: 'blue crystal', vi: 'tinh thể xanh', label: 'Echo Crystal', x: 46, z: -22, spot: [40, -18] },
    { id: 'purple', en: 'purple crystal', vi: 'tinh thể tím', label: 'Whisper Crystal', x: -48, z: -20, spot: [-42, -17] },
    { id: 'tunnel', en: 'tunnel', vi: 'đường hầm', label: 'West Tunnel', x: -58, z: 6, spot: [-51, 6] },
    { id: 'mine', en: 'mine', vi: 'hầm mỏ', label: 'East Mine', x: 58, z: 4, spot: [51, 4] },
    { id: 'hollow', en: 'dragon\'s hollow', vi: 'hốc rồng', label: 'Dragon\'s Hollow', x: 0, z: -42, spot: [0, -38] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'volcano', label: 'Cổng dịch chuyển' }],
  paths: () => [      // a ring round the Glow Lake and tunnels out to every chamber, like the spokes of a wheel
    P(3.0, [0, 67], [0, 46], [0, 19]), P(2.6, ...hubPts()), P(2.6, [0, -11], [0, -38], [0, -50]),
    P(2.4, [13, -3.5], [28, -12], [40, -18]), P(2.4, [-13, -3.5], [-28, -12], [-42, -17]), P(2.4, [15, 4], [34, 4], [51, 4]), P(2.4, [-15, 4], [-34, 4], [-51, 6]),
    P(2.2, [10.6, 14.6], [26, 26], [40, 30]), P(2.2, [-10.6, 14.6], [-26, 26], [-40, 32]), P(2.2, [0, 46], [-18, 50], [-32, 50]), P(2.2, [0, 46], [18, 50], [32, 50]),
  ],
  hills: (x, z, h) => {
    const d = Math.hypot(x, z);
    h = 0.5 + (h - 0.35) * 0.9 + 2.2 * gauss(Math.hypot(x - 58, z - 4), 10) + 2.2 * gauss(Math.hypot(x + 58, z - 6), 10) + 1.8 * gauss(Math.hypot(x, z + 60), 13);
    h -= 0.5 * gauss(Math.hypot(x, z - 4), 9);      // the lake
    h += 5 * smooth(84, 98, d);                     // the walls of the cave rise round the rim
    h += 9 * smooth(86, 97, d) * (0.7 + 0.3 * Math.sin(Math.atan2(x, z) * 9 + 0.7));      // (16/12, Gói 4 D6) and on, jagged, to 14 m: a cave, not a plain
    return Math.max(0.22, h);
  },
  decor: CRYSTAL_DECOR, clump: true, plazas: [{ x: 44, z: -20, r: 6, tone: 'cavestone' }, { x: -46, z: -18, r: 5.5, tone: 'cavestone' }],      // (16/12, Gói 3 C1, C6)
  gems: GEMS, gemModels: new Set(['46,-22', '-48,-20']), keepClear: clearOf(CRYSTAL_DECOR, [{ x: 0, z: -58, r: 12 }, { x: 0, z: 4, r: 11 }, { x: 2, z: 42, r: 13 }, ...GEMS.map(([x, z, hgt]) => ({ x, z, r: hgt * 0.5 + 2 }))]), carts: [], rockTint: 0x3a3550, lateSolids: [{ x: -3.7, z: -36, r: 0.9 }, { x: 3.7, z: -36, r: 0.9 }, { x: 46, z: -22, r: 3.2 }, { x: -48, z: -20, r: 3.0 }, { x: -26, z: 40, r: 3.2 }, ...[[6, 30, 1], [-6, 26, 1], [34, 10, 0.8], [-34, 0, 0.8], [20, -20, 1.2], [-20, -22, 1.2], [6, -30, 0.7], [-30, 32, 1]].map(([x, z, k]) => ({ x, z, r: 0.9 * k }))],      // (05/12) violet cave rock, no green moss; the pillars of the crystal arch
  solids: [...blocks(MINE_CARTS.map(([x, z]) => [x, z, 1.1])), ...solidsOf(CRYSTAL_DECOR), ...blocks(GEMS.map(([x, z, hgt]) => [x, z, hgt * 0.28]))],
  scatter: [['nat_rock_a_v01', 70, 1.3], ['nat_rock_b_v01', 40, 1.2], ['map3_dune_rock_b_v01', 20, 1.2]],
});

// ---------------------------------------------------------------- Map 11: the Future City (Unit 11)
/** Towers of glass drawn in code: [x, z, width, depth, height, colour of the lights]. They stand in the blocks between the avenues. */
const TOWERS = [
  [-18, 28, 9, 8, 22, 0x6ad8ff], [18, 27, 8, 9, 30, 0xff8ad8], [-19, 2, 10, 9, 38, 0x8affc8], [19, 1, 9, 10, 26, 0xffd24a], [-18, -26, 9, 8, 34, 0xb48cff], [18, -26, 10, 8, 42, 0x6ad8ff],
  [-52, 28, 9, 9, 28, 0xffd24a], [52, 27, 9, 8, 20, 0x8affc8], [-52, -26, 8, 9, 24, 0xff8ad8], [52, -27, 9, 9, 36, 0xb48cff], [-34, 58, 8, 7, 18, 0x6ad8ff], [34, 58, 8, 7, 24, 0xff8ad8],
  // (29/11) "a modern street with many tall buildings": seven more, in the empty blocks off the avenues (checked free of roads, grounds and landmarks)
  [-22, -14, 7, 7, 30, 0x8affc8], [26, -14, 7, 7, 24, 0xffd24a], [-46, -2, 7, 7, 20, 0x6ad8ff], [46, -10, 7, 7, 32, 0xff8ad8], [-46, -14, 7, 7, 16, 0xb48cff],
  [-22, -50, 7, 7, 26, 0x6ad8ff], [-34, -50, 7, 7, 22, 0xff8ad8],
];
const CITY_DECOR = [      // (05/12, stage 5) '@citylamp': modern street lamps drawn in world/lands.js cityPark (old harbour lamps before)
  D('future_station_v01', -13, 62, Math.PI / 2, 0), D('@citylamp', -4, 56, 0, 0.3), D('@citylamp', 4, 34, 0, 0.3), D('@citylamp', -4, 8, 0, 0.3), D('@citylamp', 4, -30, 0, 0.3),
  D('@citylamp', 32, 44, 0, 0.3), D('@citylamp', -32, 44, 0, 0.3), D('city_streetlamp_v01', 40, 10, 0, 0.3), D('city_streetlamp_v01', -40, 10, 0, 0.3), D('city_streetlamp_v01', 32, -42, 0, 0.3), D('city_streetlamp_v01', -32, -42, 0, 0.3),
  D('city_tram_v01', 50, 4, 0.3, 2.4), D('city_hovercar_v01', 53, 0, 1.2, 2.4), D('city_monorail_pillar_v01', -56, 0, 0.8, 3.0), D('city_vending_robot_v01', -48, 6, 0.4, 1.0),      // (06/12, turn 111) Tripo I5, I6, I12, I9 in place of the harbour's containers, crane and crates
  D('nat_oak_a_v01', 14, -50, 0, 0.7), D('nat_oak_b_v01', -14, -50, 1, 0.7), D('nat_blossom_v01', 8, 20, 2, 0.6), D('nat_blossom_v01', -8, 20, 3, 0.6), D('city_planter_bench_v01', 6, 22, -1.2, 0.7), D('city_planter_bench_v01', -6, 22, 1.2, 0.7),
  D('city_kiosk_food_v01', 10, 8, -Math.PI / 2, 0.8), D('yard_flowerbed_v01', -10, 8, 0, 0.8), D('city_kiosk_holo_v01', -12, 40, 0.5, 1.0),
  // (06/12) Tripo I1-I4 stand where four outer glass towers of TOWERS were drawn (towerModels: world/lands.js skips them; their solids stay)
  D('city_solar_tower_v01', 0, -12, 0, 0), D('city_lab_v01', -19, 2, Math.PI / 2, 0), D('city_factory_v01', -46, -2, 0, 0), D('city_playground_v01', 14.5, 19.5, -Math.PI / 2, 2.6, 0.85),      // (14/12) Tripo đợt 3 (docs/YEU_CAU_MO_HINH_TRIPO_DOT3.md): M9 Solar Tower (solarModel: world/lands.js skips the console tower), M10 lab and M11 factory where two TOWERS stood (towerModels), M12 playground in the park
  // (16/12, Gói 3 C4) two small stops in the empty west and east of the city: Ivy's green garden and a food corner (solids in lateSolids)
  D('yard_flowerbed_v01', -67, 17, 0.2, 0, 0.9), D('yard_flowerbed_v01', -63, 22, 1.7, 0, 0.9), D('city_planter_bench_v01', -68.5, 22, 2.2, 0, 0.7), D('nat_blossom_v01', -70, 13.5, 1, 0, 0.55), D('nat_blossom_v01', -61.5, 15.5, 2, 0, 0.5), D('yard_garden_lamp_v01', -64, 18.5, 0, 0, 1),
  D('city_kiosk_food_v01', 67, 20, -Math.PI / 2, 0, 0.8), D('city_vending_robot_v01', 66.5, 15.5, -1.2, 0, 1.0), D('yard_bench_v01', 62, 18, 1.4, 0, 0.7), D('yard_bench_v01', 62.5, 22.5, 1.8, 0, 0.7), D('city_streetlamp_v01', 63.5, 13.5, 0, 0, 1),
  D('city_tower_terrace_v01', -52, 28, 0.2, 0, 0.55), D('city_dome_mall_v01', 52, 27, -1.4, 0, 0.6), D('city_tower_glass_v01', -52, -26, 0.4, 0, 0.65), D('city_tower_twist_v01', 52, -27, 0, 0, 0.82),
];
const city = makeLand({
  name: 'city', title: 'Future City', land: true, size: 200, playRadius: 82, seed: 20261204, trees: 0, rocks: 0, roughness: 0.12, ...DRY,
  horizon: { shape: 'tower', peak: [0x8e88c8, 0xa49ee0], cap: null, hill: null, height: 1.5 }, palette: { a: 0xcfc8ea, b: 0xdcd6f2, far: 0xb4aedc, path: 0x7a74ae, dirt: 0x9690c4, sand: 0xe4def6, rock: 0x8a84b8, rockL: 0xaaa4d0 }, flora: 'none', noCobbles: true,      // (30/11) a lavender plaza with purple lanes, as in the owner's picture      // smooth dark roads, not village cobbles
 
  landmarks: [
    { id: 'station', en: 'station', vi: 'nhà ga', label: 'Sky Station', x: -13, z: 62, spot: [-6, 60] },      // (29/12) the station stood across the road, round the arrival camera: now beside it
    { id: 'tower', en: 'solar tower', vi: 'tháp năng lượng mặt trời', label: 'Solar Tower', x: 0, z: -12, spot: [0, 1] },
    { id: 'park', en: 'park', vi: 'công viên', label: 'Green Park', x: 0, z: 20, spot: [0, 24] },
    { id: 'lab', en: 'laboratory', vi: 'phòng thí nghiệm', label: 'Nova\'s Lab', x: -19, z: 2, spot: [-12, 8] },
    { id: 'factory', en: 'factory', vi: 'nhà máy', label: 'Robot Factory', x: -46, z: -2, spot: [-46, 10] },
    { id: 'port', en: 'spaceport', vi: 'sân bay vũ trụ', label: 'Spaceport', x: 52, z: 2, spot: [44, 10] },
    { id: 'core', en: 'control centre', vi: 'trung tâm điều khiển', label: 'Warden\'s Core', x: 0, z: -46, spot: [0, -42] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'crystal', label: 'Cổng dịch chuyển' }],
  paths: () => [      // wide avenues on a grid; the Solar Tower stands in the middle of the main one, a ring road goes round it
    P(3.6, [0, 67], [0, 42], [0, 0]), P(3.0, ...ringPts(0, Math.PI * 2, 21).map(([x, z]) => [+(x * 12 / RING).toFixed(1), +((z - 4) * 12 / RING - 12).toFixed(1)])), P(3.2, [0, -24], [0, -40], [0, -50]),
    P(3.0, [-46, 42], [0, 42], [46, 42]), P(3.0, [-48, 14], [-12, 14], [0, 14], [12, 14], [48, 14]), P(3.0, [-46, -40], [0, -40], [46, -40]),
    P(2.8, [-36, 42], [-36, 14], [-36, -40]), P(2.8, [36, 42], [36, 14], [36, -40]), P(2.4, [-36, 14], [-46, 10]), P(2.4, [36, 14], [44, 10]),
  ],
  hills: (x, z, h) => Math.max(0.3, 0.5 + (h - 0.35) * 0.12 + 1.2 * gauss(Math.hypot(x, z + 60), 14)),      // a city is flat
  decor: CITY_DECOR, clump: true, plazas: [{ x: -44, z: 0, r: 7, tone: 'tech' }, { x: 50, z: 4, r: 7, tone: 'tech' }], lateSolids: [{ x: -13, z: 57.5, r: 3.2 }, { x: -13, z: 62, r: 3.2 }, { x: -13, z: 66.5, r: 3.2 }, { x: -67, z: 17, r: 1.1 }, { x: -63, z: 22, r: 1.1 }, { x: -68.5, z: 22, r: 0.8 }, { x: -70, z: 13.5, r: 0.6 }, { x: -61.5, z: 15.5, r: 0.6 }, { x: 67, z: 20, r: 1.6 }, { x: 66.5, z: 15.5, r: 0.7 }, { x: 63.5, z: 13.5, r: 0.3 }],      // (16/12, Gói 3 C1, C4, C6)
  towers: TOWERS, towerModels: new Set(['-52,28', '52,27', '-52,-26', '52,-27', '-19,2', '-46,-2']), solarModel: true, keepClear: clearOf(CITY_DECOR, [{ x: 0, z: -58, r: 12 }, { x: 0, z: -12, r: 8 }, { x: 0, z: 46, r: 12 }]),
  kiosks: [[9, 46, 0], [-8, 48, 0.2]],      // (29/11) the shop counters: futuristic kiosks, not the village's market stalls
  solids: [...solidsOf(CITY_DECOR), ...blocks(TOWERS.map(([x, z, w, d]) => [x, z, Math.max(w, d) * 0.62])), ...blocks([[0, -12, 4.2], [9, 46, 1.8], [-8, 48, 1.8]])],
  scatter: [],
});

// ---------------------------------------------------------------- Map 12: the Dream Kingdom (Unit 12)
const STAR = [90, 162, 234, 306, 18].map((deg) => { const a = deg * Math.PI / 180; return [+(Math.cos(a) * 46).toFixed(1), +(-Math.sin(a) * 46).toFixed(1)]; });      // the five points of the star of roads; the first one is in the north
const [S0, S1, S2, S3, S4] = STAR;
const DREAM_DECOR = [
  D('@dreamgate', 0, 52, 0, 0), D('dream_castle_star_v01', 0, -84, 0, 0),      // (05/12, stage 5) a candy arch drawn in world/lands.js dreamArt (the forest's leafy arch before) D('for_portal_v01', 0, -50, 0, 0),
  D('ev_lantern_star_v01', -4, 40, 0, 0.3), D('ev_lantern_star_v01', 4, 24, 1, 0.3), D('ev_lantern_star_v01', -4, 8, 2, 0.3), D('ev_lantern_star_v01', 4, -8, 3, 0.3), D('ev_lantern_star_v01', -4, -30, 1.5, 0.3),
  D('ev_lantern_star_v01', S1[0] + 3, S1[1], 0, 0.3), D('ev_lantern_star_v01', S4[0] - 3, S4[1], 0, 0.3), D('ev_lantern_star_v01', S2[0] - 3, S2[1] + 2, 0, 0.3), D('ev_lantern_star_v01', S3[0] + 3, S3[1] + 2, 0, 0.3),
  D('dream_toy_dragon_v01', 20, 14, -0.8, 1.6, 0.8), D('dream_rainbow_bridge_v01', -22, 10, 1.2, 1.6), D('dream_stall_sweets_v01', 14, -24, 0, 1.0),      // (06/12, turn 111) Tripo J7, J13, J4 in place of a gift box, a gift box and a candy bucket
  D('dream_house_teapot_v01', -34, 2, 1.5, 0), D('dream_house_moon_v01', -28, -22, 0.8, 0), D('dream_stall_lanterns_v01', -8, 48, 0.2, 0), D('dream_house_candy_v01', 29, 20, -2.2, 0), D('dream_house_candy_v01', 23, -22, -0.9, 0),      // (06/12) Tripo J2, J3, J5 where the code drew a teapot, a moon house and the star kiosk (their solids stay in `solids` below) D('ev_candy_bucket_v01', -16, -22, 1, 1.0, 3.5), D('ev_ghost_friendly_v01', -12, 44, 0.8, 0.5),
  D('nat_blossom_v01', 30, 50, 0, 0.6), D('nat_blossom_v01', -30, 50, 1, 0.6), D('nat_blossom_v01', 52, 10, 2, 0.6), D('nat_blossom_v01', -52, 10, 3, 0.6), D('nat_autumn_v01', 34, -42, 0.3, 0.6), D('nat_autumn_v01', -34, -42, 1.3, 0.6),
  D('yard_bench_v01', 6, 4, -1.2, 0.7), D('yard_bench_v01', -6, 4, 1.2, 0.7),
  // (16/12, Gói 3 C4) two small stops in the empty west and north-east: a lantern picnic and a sweet garden with a sweets stall (solids in lateSolids)
  D('dream_stall_lanterns_v01', -66, 8, 1.4, 0, 0.8), D('yard_bench_v01', -62, 13, 2.4, 0, 0.7), D('yard_bench_v01', -61, 5, 0.6, 0, 0.7), D('nat_blossom_v01', -69, 14, 1, 0, 0.55), D('ev_gift_box_v01', -63, 9.5, 0.4, 0, 2.4), D('ev_candy_bucket_v01', -60.5, 9, 1, 0, 2.4), D('ev_lantern_star_v01', -59, 12, 0, 0, 0.9),
  D('ev_peach_blossom_v01', 30, 66, 0.5, 0, 2.6), D('ev_peach_blossom_v01', 22, 70, 2, 0, 2.3), D('yard_bench_v01', 26, 64, -0.3, 0, 0.7), D('dream_stall_sweets_v01', 31, 61.5, -2.4, 0, 0.9), D('ev_candy_bucket_v01', 20.5, 66, 2.2, 0, 2.4), D('ev_lantern_star_v01', 25, 68.5, 0, 0, 0.9),
  D('dream_moon_bridge_v01', S1[0] - 5, S1[1] - 4, 0.6, 0), D('dream_pillow_bed_v01', S4[0] - 6, S4[1] - 6, -0.8, 0),      // (14/12) Tripo đợt 3 (docs/YEU_CAU_MO_HINH_TRIPO_DOT3.md): M4 castle, M3 Moon Bridge (the code torus before), M23 bed in the Pillow Garden (solids in lateSolids)
];
const seg = (a, b, w = 2.6) => P(w, a, [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)], b);
/** (29/11) "the dream kingdom is bare: no houses, and its stalls are the village's": fairy-tale cottages drawn in code (world/lands.js):
 *  [x, z, turn, kind]; places checked free of roads, grounds, people, chests and bubbles. */
const DREAM_HOUSES = [[26, 8, -1.6, 'mushroom'], [-34, 2, 1.5, 'teapot'], [29, 20, -2.2, 'candy'], [-28, -22, 0.8, 'moon'], [23, -22, -0.9, 'candy'], [-34, 17, 1.9, 'mushroom']];
const DREAM_OPEN = openLand([...gateFlat('dream'), ...ZONES.dream.map((g) => [g.x, g.z, g.r + 4]), [0, 52, 12], [0, 0, 9], [S1[0], S1[1], 10], [20, 14, 8], [S4[0], S4[1], 10], [0, -50, 8], [0, -60, 16], [0, 44, 12],
  ...DREAM_HOUSES.map(([x, z]) => [x, z, 6]), [-63, 10, 8], [26, 66, 8], [14, -24, 5]], 12);      // grounds, gate, fountain, bridge, toys, garden, door, arena, town, the houses, the two stops, the sweets stall
const dream = makeLand({
  name: 'dream', title: 'Dream Kingdom', land: true, size: 200, playRadius: 82, seed: 20261205, trees: 0, rocks: 14, roughness: 0.2, ...DRY, rolling: 2.2,
  palette: { a: 0xc6b6f0, b: 0xe0d2fa, far: 0xf4ecff, patch: 0xbfeee0, patchK: 0.6, top: 0xfff2fb, topH: [1.2, 2.8],      /* (17/12, turn 128) pale pink tops on the pillow hills */ path: 0xfff0c2, dirt: 0xeedca8, sand: 0xfaf2ff, rock: 0xd8ccf4, rockL: 0xffffff }, flora: 'none', noFar: true, clouds: true, hour: 16.75,      // (16/12, Gói 3 D1) a golden late afternoon (18.25 before: dusk, "dark and sad" in the review); the stars and the moon are drawn bright anyway
 
  landmarks: [
    { id: 'gate', en: 'dream gate', vi: 'cổng mộng mơ', label: 'Dream Gate', x: 0, z: 52, spot: [0, 48] },
    { id: 'fountain', en: 'star fountain', vi: 'đài phun nước ngôi sao', label: 'Star Fountain', x: 0, z: 0, spot: [0, 7] },
    { id: 'bridge', en: 'moon bridge', vi: 'cầu trăng', label: 'Moon Bridge', x: S1[0], z: S1[1], spot: [S1[0] + 4, S1[1] + 1] },
    { id: 'toys', en: 'toy box', vi: 'hộp đồ chơi', label: 'Toy Box', x: 20, z: 14, spot: [16, 17] },
    { id: 'garden', en: 'pillow garden', vi: 'vườn gối bông', label: 'Pillow Garden', x: S4[0], z: S4[1], spot: [S4[0] - 4, S4[1] + 1] },
    { id: 'castle', en: 'star castle', vi: 'lâu đài ngôi sao', label: 'Star Castle', x: 0, z: -84, spot: [0, -47] },
    { id: 'door', en: 'silent door', vi: 'cánh cửa im lặng', label: 'Silent Door', x: 0, z: -50, spot: [0, -42] },
  ],
  entrance: { x: 0, z: 64 }, spawn: { x: 0, z: 56 }, exits: [{ x: 0, z: 64, r: 2.6, to: 'city', label: 'Cổng dịch chuyển' }],
  paths: () => [      // five roads that cross to draw a star, with the fountain in its heart
    P(3.2, [0, 67], [0, 50], [0, 40]), P(2.6, S2, [0, 40], S3), seg(S0, S2), seg(S2, S4), seg(S4, S1), seg(S1, S3), seg(S3, S0), P(2.6, S0, [0, -52]), P(2.4, [0, 40], [0, 7]),
  ],
  hills: (x, z, h) => {
    const d = Math.hypot(x, z);
    h = 0.6 + (h - 0.35) * 0.3 + 0.8 * Math.max(0, Math.sin(d * 0.14 + 1)) * smooth(52, 70, d) + 1.6 * gauss(Math.hypot(x, z + 62), 13);
    h += 2.4 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.11 + Math.cos(z * 0.07) * 2), 2) * DREAM_OPEN(x, z);      // (17/12, turn 126, Gói 4 D6) soft pillowy hills
    return Math.max(0.25, h);
  },
  decor: DREAM_DECOR, clump: true, plazas: [{ x: S1[0], z: S1[1], r: 6, tone: 'candy' }, { x: S4[0], z: S4[1], r: 6, tone: 'candy' }],      // (16/12, Gói 3 C1, C4, C6)
  keepClear: clearOf(DREAM_DECOR, [{ x: 0, z: -60, r: 13 }, { x: 0, z: 0, r: 7 }, { x: 0, z: 46, r: 12 }]), kiosks: [[9, 46, 0, 'cupcake']], cottages: DREAM_HOUSES.filter((h) => h[3] === 'mushroom'), rockTint: 0xeadcff, lateSolids: [{ x: -3.9, z: 52, r: 0.7 }, { x: 3.9, z: 52, r: 0.7 }, { x: -66, z: 8, r: 1.6 }, { x: -69, z: 14, r: 0.6 }, { x: -63, z: 9.5, r: 0.6 }, { x: -60.5, z: 9, r: 0.5 }, { x: 30, z: 66, r: 0.7 }, { x: 22, z: 70, r: 0.7 }, { x: 31, z: 61.5, r: 1.5 }, { x: 20.5, z: 66, r: 0.6 }, { x: S4[0] - 6, z: S4[1] - 6, r: 2.5 }, { x: S1[0] - 1.3, z: S1[1] - 6.5, r: 1.4 }, { x: S1[0] - 8.7, z: S1[1] - 1.5, r: 1.4 }],      // (05/12) pastel rocks; the candy arch's two posts
  solids: [...blocks([[9, 46, 1.8], [-8, 48, 1.8], ...DREAM_HOUSES.map(([x, z]) => [x, z, 3.2])]), ...solidsOf(DREAM_DECOR), ...blocks([[0, 0, 2.6]])],
  scatter: [['ev_lantern_star_v01', 26, 1], ['ev_gift_box_v01', 16, 1.8], ['ev_candy_bucket_v01', 12, 1.8]],
});

export { fairy, volcano, crystal, city, dream };

/** What stands where in each land (people, board, boss, chests, word bubbles) and what the land is called. The road in: `from`.
 *  (12/12, the parent: "bỏ mấy cái hộp ở các bãi quái") no word chest stands within 12 m of a hunting ground any more: the ones that did
 *  moved to the nearest roadside (the same chest, the same number in the save). */
// (01/12, review bug 18) `horizon` of a region: what stands far away round the land (world/common.js mountains): the colours of the
// peaks (two), of their caps (null: none), of the foothills (two; null: none), how tall and how wide, and shape 'tower' for the
// far towers of the city. A land without it gets the blue snowy mountains and green hills of the first maps.
// (14/12, Gói 3 B3 of docs/PHE_BINH_TOAN_DIEN_2026-12-13.md) the chests of maps 4-6 no longer stand bare by the roads: each one hides
// BEHIND a far landmark (the side away from the nearest road), found by a probe over the map: walkable, out of the solids, 8.5 m or
// more from every hunting ground, away from the people and the boss, and reachable on foot from the arrival. The order of the list is
// kept (a save remembers chests by their number), only the places changed. (14/12, turn 121) The same for maps 7-9; a land whose fifth
// far landmark has no reachable back side keeps one chest at its old place by the town.
export const LAND = {
  desert: { no: 4, from: 'forest', vi: 'Sa mạc Cát Vàng', keeper: [-4, 36, 2.6], merchant: [6.5, 34.4, 0], shopAt: [6.5, 36.2], board: { x: -8, z: 44 }, boss: { x: 0, z: -60 }, arrive: [0, 56],
    chests: [[17.2, 17], [-20, 23.7], [47.4, -11.4], [-53.6, -12], [34.4, 26.6]], spots: [[2, 50], [-2, 34], [14, 26], [-8, 24], [2, 14], [20, 4], [-20, 4], [-2, -8], [2, -24], [-26, -22]], safe: [[0, 56, 9], [0, 30, 15]] },
  mountain: { no: 5, from: 'desert', vi: 'Núi Tuyết', keeper: [-5, 34, 2.4], merchant: [9, 26.4, 0], shopAt: [9, 29], board: { x: 12, z: 50 }, boss: { x: 6, z: -60 }, arrive: [0, 56],
    chests: [[-16, 42], [-38.3, -6], [45.2, 11], [-56.8, -33.9], [9.4, -42.6]], spots: [[0, 50], [6, 42], [10, 32], [14, 22], [8, 10], [0, -2], [-8, -12], [-12, -22], [-6, -32], [4, -40]], safe: [[0, 56, 9], [2, 30, 14]] },
  ruins: { no: 6, from: 'mountain', vi: 'Di tích Cổ', keeper: [-5, 36, 2.6], merchant: [10, 30.4, 0], shopAt: [10, 33], board: { x: 9, z: 44 }, boss: { x: 0, z: -58 }, arrive: [0, 56],
    chests: [[26, 26], [5.6, 6], [-48, 2], [46.2, -28.2], [-5.4, -42.6]], spots: [[0, 50], [0, 28], [-16, 16], [16, 16], [-34, 4], [34, 4], [-16, -8], [16, -8], [0, -18], [0, -34]], safe: [[0, 56, 9], [3, 34, 13]] },
  sky: { no: 7, from: 'ruins', vi: 'Vương quốc trên Trời', keeper: [-4, 42, 2.8], merchant: [10, 44.4, 0], shopAt: [10, 47], board: { x: -9, z: 54 }, boss: { x: 0, z: -58 }, arrive: [0, 56],
    chests: [[26, 39], [51.1, 8.1], [-49.2, 9], [-34.8, -33.2], [34, -38]], spots: [[0, 46], [0, 24], [16, 34], [-16, 34], [34, 6], [-34, 6], [22, -22], [-22, -22], [0, -30], [0, -44]], safe: [[0, 56, 9], [0, 44, 11]] },
  // (26/11, turn 63) maps 8-12
  fairy: { no: 8, from: 'sky', vi: 'Đảo Thần Tiên', keeper: [-5, 40, 2.6], merchant: [9, 30.4, 0], shopAt: [9, 33], board: { x: 10, z: 52 }, boss: { x: 0, z: -58 }, arrive: [0, 56],
    chests: [[-30, 46], [0.3, -9.5], [-38.1, -28.1], [52.8, 6], [5.4, -42.6]], spots: [[0, 50], [0, 34], [-12, 22], [12, 22], [0, 13], [-30, 4], [30, 4], [-22, -24], [22, -24], [0, -40]], safe: [[0, 56, 9], [0, 38, 13]] },
  volcano: { no: 9, from: 'fairy', vi: 'Thung lũng Núi Lửa', keeper: [-6, 42, 2.4], merchant: [10, 38.4, 0], shopAt: [10, 41], board: { x: 10, z: 54 }, boss: { x: 0, z: -58 }, arrive: [0, 56],
    chests: [[30.2, 32.2], [-35, 54], [-50, -21.5], [57.5, -8], [5.6, -42]], spots: [[0, 50], [0, 40], [-5, 30], [0, 19], [-2, 5], [-1, -9], [5, -23], [0, -34], [-26, -10], [28, -4]], safe: [[0, 56, 9], [2, 44, 12]] },
  crystal: { no: 10, from: 'volcano', vi: 'Hang Tinh Thể', keeper: [-5, 40, 2.6], merchant: [10, 38.4, 0], shopAt: [10, 41], board: { x: 9, z: 54 }, boss: { x: 0, z: -58 }, arrive: [0, 56],
    chests: [[-18, 45], [44.2, -28.6], [-43.3, -24.7], [-65.8, 6], [65.8, 4]], spots: [[0, 50], [0, 34], [0, 21], [15, 4], [-15, 4], [0, -11], [34, 4], [-34, 4], [0, -26], [0, -38]], safe: [[0, 56, 9], [2, 42, 12]] },
  city: { no: 11, from: 'crystal', vi: 'Thành phố Tương Lai', keeper: [-5, 44, 2.6], merchant: [9, 46.4, 0], shopAt: [9, 49], board: { x: -10, z: 56 }, boss: { x: 0, z: -58 }, arrive: [0, 56],
    chests: [[39, 33], [-23.4, -5.6], [-52, 1.5], [57.4, 3.4], [26, -19.5]], spots: [[0, 50], [0, 34], [0, 24], [-24, 14], [24, 14], [0, 1], [-36, -12], [36, -12], [0, -30], [0, -44]], safe: [[0, 56, 9], [0, 46, 12]] },
  dream: { no: 12, from: 'city', vi: 'Vương quốc Mộng Mơ', keeper: [-5, 44, 2.6], merchant: [9, 46.4, 0], shopAt: [9, 49], board: { x: -10, z: 56 }, boss: { x: 0, z: -60 }, arrive: [0, 56],
    chests: [[S2[0], S2[1] + 4], [-48.5, -11.4], [49.1, -12.8], [26.4, 14.6], [2.1, -3.6]], spots: [[0, 48], [0, 30], [0, 16], [0, 7], [-14, 18], [14, 18], [-22, -7], [22, -7], [-9, -18], [9, -18]], safe: [[0, 56, 9], [0, 46, 12]] },
};
export const LAND_IDS = Object.keys(LAND);
export const isLand = (name) => !!LAND[name];

// (26/11, turn 63) A game master in every land of maps 4-12, by the gate: somewhere to spend the gold of that land. For now each one runs
// a game the arcade already has (`game`; `variant` = the race circuit) under the land's own name; games made for a land replace them one by one
// (docs/THIET_KE_12_MAP.md lists what is planned).
export const LAND_GAMES = [
  { id: 'g_desert', game: 'race2', variant: 'desert', region: 'desert', x: 16, z: 52, text: 'E · Đua xe cồn cát với chú Kamal', sign: '🏎 Dune Rally', board: true, host: { name: 'Kamal', file: 'npc_desert_smith_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Kamal, hello: 'The dunes are fast today!' } },
  { id: 'g_bazaar', game: 'bazaar', region: 'desert', x: -16, z: 52, text: 'E · Chợ mặc cả với cô Layla', sign: '🧺 Bazaar Bargain', board: true, host: { name: 'Layla', file: 'npc_lily_druid_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Layla, hello: 'Customers are waiting! Can you count?' } },      // (27/11, turn 68) the first games made for a land: core/landgames.js
  { id: 'g_camels', game: 'camels', region: 'desert', x: 7, z: 51, text: 'E · Chỉ đường cho lạc đà với bác Salim', sign: '🐪 Camels Can Read', board: true, host: { name: 'Salim', file: 'npc_desert_merchant_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Salim, hello: 'My camels can read, and they do exactly what the signs say!' } },      // (22/12, turn 139) core/camels.js
  { id: 'g_pyramid', game: 'pyramid', region: 'desert', x: -22.5, z: -32.5, text: 'E · Giải đố kim tự tháp với giáo sư Digby', sign: '🔺 Pyramid Doors', board: true, host: { name: 'Digby', file: 'npc_professor_v02', tint: [1.2, 1.05, 0.8], hello: 'The mummies move only when you do. Read the wall first!' } },      // (22/12, turn 141) core/pyramid.js, beside the door of the big pyramid
  { id: 'g_slide', game: 'slide', region: 'mountain', x: 20, z: 52, text: 'E · Trượt tuyết với bác Olaf', sign: '🛷 Snow Slide', board: true, host: { name: 'Olaf', file: 'npc_sam_fisherman_v02', tint: [1.0, 1.0, 1.0], look: HOST_LOOKS.Olaf, hello: 'Faster than the wind! Pick the right gate!' } },
  { id: 'g_mine', game: 'mine', region: 'crystal', x: 16, z: 56, text: 'E · Đào mỏ đá quý với bác Garnet', sign: '💎 Gem Mine', board: true, host: { name: 'Garnet', file: 'npc_forge_blacksmith_v01', tint: [1.0, 0.9, 1.25], hello: 'Ten strokes of the pick. Good luck!' } },
  { id: 'g_rune', game: 'rune', region: 'ruins', x: -20, z: 52, text: 'E · Giải mã phiến đá với cô Iris', sign: '🗿 Rune Decoder', board: true, host: { name: 'Iris', file: 'npc_mia_tailor_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Iris, hello: 'The stones are mixed up. Put the words in order!' } },
  { id: 'g_balloon', game: 'balloon', region: 'sky', x: 20, z: 52, text: 'E · Bay khinh khí cầu với chú Felix', sign: '🎈 Balloon Ride', board: true, host: { name: 'Felix', file: 'npc_sam_fisherman_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Felix, hello: 'Catch the letters in the right order!' } },
  { id: 'g_robot', game: 'robot', region: 'city', x: -28, z: 52, text: 'E · Lắp robot với kỹ sư Tess', sign: '🤖 Robot Builder', board: true, host: { name: 'Tess', file: 'npc_nova_inventor_v01', tint: [1.15, 1.15, 1.15], look: HOST_LOOKS.Tess, hello: 'Read the order and paint the robot!' } },
  { id: 'g_mountain', game: 'sling', region: 'mountain', x: -20, z: 52, text: 'E · Ném bóng tuyết với cô Ingrid', sign: '🎯 Snowball Shot', board: true, host: { name: 'Ingrid', file: 'npc_nova_inventor_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Ingrid, hello: 'Aim at the snowmen!' } },
  { id: 'g_ruins', game: 'blocks', region: 'ruins', x: 20, z: 52, text: 'E · Xếp đá cổ với bác Tobias', sign: '🧱 Rune Blocks', board: true, host: { name: 'Tobias', file: 'npc_forge_blacksmith_v01', tint: [0.95, 0.95, 0.85], hello: 'Every stone has its place.' } },
  { id: 'g_sky', game: 'candy', region: 'sky', x: -20, z: 52, text: 'E · Xếp kẹo mây với cô Skye', sign: '🍬 Cloud Candy', board: true, host: { name: 'Skye', file: 'npc_rose_baker_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Skye, hello: 'Sweet clouds, three in a row!' } },
  { id: 'g_fairy', game: 'fireflies', region: 'fairy', x: 20, z: 52, text: 'E · Lối đom đóm với tiên Twinkle', sign: '✨ Firefly Path', board: true, host: { name: 'Twinkle', file: 'npc_luma_dreamweaver_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Twinkle, hello: 'Follow the fireflies and join the letters!' } },
  { id: 'g_fairygames', game: 'fairygames', region: 'fairy', x: -20, z: 48, text: 'E · Hội thao tiên với tiên Bluebell', sign: '🧚 Fairy Games', board: true, host: { name: 'Bluebell', file: 'npc_flora_fairy_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Bluebell, hello: 'Three fairy games today: run, throw and hop!' } },      // (21/12, turn 136) a game made for the Fairy Isle: core/landgames.js fairyRace, fairyToss, fairyHop, fairyRetell
  { id: 'g_rescue', game: 'rescue', region: 'volcano', x: 20, z: 52, text: 'E · Cứu hộ dân làng với cô Mira', sign: '🚨 Rescue Run', board: true, host: { name: 'Mira', file: 'npc_opal_miner_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Mira, hello: 'Read the warning and lead everyone to safety!' } },      // (20/12, turn 133) a game made for the Volcano Valley: core/landgames.js RESCUE
  { id: 'g_volcano', game: 'sling', region: 'volcano', x: -20, z: 52, text: 'E · Bắn đá lửa với chú Ash', sign: '🎯 Lava Shot', board: true, host: { name: 'Ash', file: 'npc_bram_blacksmith_v01', tint: [1.1, 1.1, 1.1], hello: 'Hit the targets before they melt!' } },
  { id: 'g_crystal', game: 'vault', region: 'crystal', x: -16, z: 52, text: 'E · Hầm khóa tinh thể với cô Jade', sign: '🔐 Crystal Vault', board: true, host: { name: 'Jade', file: 'npc_luma_dreamweaver_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Jade, hello: 'Find the right word and the lock opens.' } },
  { id: 'g_city', game: 'race2', variant: 'city', region: 'city', x: 20, z: 52, text: 'E · Đua xe đèn neon với anh Turbo', sign: '🏎 Neon Grand Prix', board: true, host: { name: 'Turbo', file: 'npc_sam_fisherman_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Turbo, hello: 'Three, two, one… go!' } },
  { id: 'g_city2', game: 'workshop', region: 'city', x: -20, z: 52, text: 'E · Phá án cùng cô Pixel', sign: '🔎 Case Files', board: true, host: { name: 'Pixel', file: 'npc_mia_tailor_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Pixel, hello: 'Read the clues and find out who did it!' } },
  { id: 'g_weaver', game: 'dream', region: 'dream', x: -18, z: 42, text: 'E · Dệt truyện mộng với bà Nell', sign: '🌙 Dream Weaver', board: true, host: { name: 'Nell', file: 'npc_herbalist_v02', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Nell, hello: 'Help me weave tonight\'s dream, one line at a time!' } },      // (20/12, turn 134) a game made for the Dream Kingdom: core/landgames.js DREAMS6, DREAMS8
  { id: 'g_dream', game: 'candy', region: 'dream', x: 20, z: 52, text: 'E · Xếp kẹo mộng mơ với bé Sandy', sign: '🍬 Dream Candy', board: true, host: { name: 'Sandy', file: 'npc_bella_girl_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Sandy, hello: 'Sweet dreams are made of candy!' } },
  { id: 'g_dream2', game: 'race2', variant: 'dream', region: 'dream', x: -20, z: 52, text: 'E · Đua xe ngôi sao với anh Comet', sign: '🏎 Star Race', board: true, host: { name: 'Comet', file: 'npc_sam_fisherman_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Comet, hello: 'Race me across the stars!' } },
];
