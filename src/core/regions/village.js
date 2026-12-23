// Starter Village (Chapter I): open square, Tom's hall, shop, cottages, Ben's market,
// river with the curved bridge and the south bridge, dock, farm, orchard and the forest gate.
import { ZONES } from '../grounds.js';
import { makeRegion, P, gauss, smooth, BRIDGE_LEN } from '../regionkit.js';
const riverX = (z) => 22 + 3 * Math.sin(z * 0.08);      // the first course: the seeded trees were placed along it
const bw = (b, len = BRIDGE_LEN) => [b.x - len / 2 - 0.8, b.z], be = (b, len = BRIDGE_LEN) => [b.x + len / 2 + 0.8, b.z];
/** (12/12, the parent: "cho dòng sông rộng hơn nữa, gấp đôi") The river is twice as wide: 18.4 m between the banks (it was 9.2). The west
 *  bank stays where it was (the shop, the pet stall and the dock stand on it), so the middle moves 4.6 m east and the whole east bank
 *  moves EAST by 9.2 m: the orchard, the road, the path to the meadow, the first hunting grounds (core/zones.js), the Slime King.
 *  The two bridges are 21 m long now (and a little wider and higher). EAST = that shift, for the data that moved with the bank. */
export const EAST = 9.2, RIVER_HALF = 9.2, BRIDGE = { len: 21, rise: 1.15, wide: 1.25 };
/** (23/12, turn 149) Where Sam waits on the west bank: at least 3 m more than the reach of the boat gate, so E beside him is always Sam. */
export const SAM_HOME = [12.2, 14.5];
export const riverNow = (z) => 22 + EAST / 2 + 3 * Math.sin(z * 0.08);
/** Where the water ends on each bank (the ground is back at its full height about 2 m further out). */
export const bankWest = (z) => riverNow(z) - RIVER_HALF - 0.9, bankEast = (z) => riverNow(z) + RIVER_HALF + 0.9;
/** (12/12, the parent: "trong khuôn viên làng nhiều cây quá… cây chỉ ở trong rừng, liễu sát bờ sông… phải tư duy khi đặt cây, đá") Where
 *  things may stand. GROUNDS = the six hunting grounds (x, z, r, from core/grounds.js): open
 *  ground, nothing grows in them. inYard = the lived-in west bank inside the outer lane: no wild tree, rock or bush there, only what was
 *  planted on purpose (PLANTED below). treeOk = where a seeded tree may stay: the wood round the edge, the plateau above the waterfall
 *  and the wild east bank, never in a ground and never on the bank itself (the bank is the willows' row). */
export const GROUNDS = ZONES.village.map((z) => [z.x, z.z, z.r]);
export const inGround = (x, z, pad = 0) => GROUNDS.some(([gx, gz, r]) => Math.hypot(x - gx, z - gz) < r + pad);
export const eastBank = (x, z) => x > riverNow(z);
export const inYard = (x, z) => !eastBank(x, z) && Math.hypot(x, z) < 74 && !(z < -50 && x > -8);
export const treeOk = (x, z) => !inGround(x, z, 3) && !inYard(x, z) && Math.abs(x - riverNow(z)) > RIVER_HALF + 6;
export const rockOk = (x, z) => !inGround(x, z, 1) && (!inYard(x, z) || Math.abs(x - riverNow(z)) < RIVER_HALF + 5);
export const GATE = { x: -30, z: -44 };
/** D1: things that fill the empty south fields (windmill, pond, training dummies, campsite). */
export const SOUTH = { mill: [-30, 41], dummies: [[14, 45], [16, 48], [10, 52]], tent: [-21.5, 54.5], fire: [-15.5, 47] };      // (24/11) the pond is gone ("it looks ugly"); the tent is big now (TENT_SCALE)
export const FIRE_SCALE = 1.5, TENT_SCALE = 2.1;
/** (24/11) Ben's word-jar market moved from the square (next to Lily's old stall) to the campfire in the south: his stall, the four jars the
 *  customers want, where Ben stands and the spot the hero walks to. */
export const BEN_MARKET = { stall: [-9.5, 47.5], jars: [[-7.3, 45.2], [-7.3, 46.75], [-7.3, 48.3], [-7.3, 49.85]], npc: [-10.8, 47.5], spot: [-6.4, 49.5], centre: [-7.5, 47.5] };
/** 18/11: the children's own homes, two lots in the empty west fields, doors facing east (+x) like Lily's house; the
 *  furniture shop stands south of them. Each yard is the strip between the door and the lane at x = -40. */
export const HOMES = [-31.5, -10.5, 10.5, 31.5].map((z) => ({ x: -50, z, door: [-45.4, z], yard: [-42.6, z] }));      // (24/11) four lots, each a bigger plot (see PLOT in game/homes.js)
/** (24/11) the landmark of each mini game, a few metres from its sign and host: a candy shop, a shooting range, a start arch, a block tower.
 *  yaw: the way the front faces (radians, 0 = +z, so PI/2 faces west); r: its solid. Pure data: world/arcade_sites.js draws them. */
export const MINI_BUILDINGS = [
  { id: 'candy', kind: 'candy', x: -21, z: -76, yaw: -Math.PI / 2, r: 2.8 },
  { id: 'sling', kind: 'range', x: -59.2, z: -62.8, yaw: -Math.PI / 4, r: 2.6 },
  { id: 'race2', kind: 'arch', x: -65, z: 68, yaw: Math.PI / 2, r: 2.2 },
  { id: 'blocks', kind: 'tower', x: -86, z: 32, yaw: -Math.PI / 2, r: 2.2 },
];
/** (24/11) the mini game places moved out to the new outer ring of the village (x, z of each sign), joined to the village by roads of their own. */
export const MINI_SITES = { candy: [-25, -76], sling: [-62, -60], race2: [-61, 68], blocks: [-82, 32] };
/** (24/11) the new buildings and stalls from the user's set (assets/models/bld_*.glb, stall_*.glb): the forge next to Bram, an inn by the west lane, the quest tower by the forest road, the barn at the farm, and a row of three market stalls along the main road. yaw 0 faces +z. */
export const TOWN = [
  { file: 'bld_village_forge', name: 'Village Forge', x: 8.5, z: -18, yaw: 0, r: 3.2, scale: 1.3 },
  { file: 'bld_guest_inn', name: 'Guest Inn', x: -30, z: -10, yaw: Math.PI / 2, r: 3.6, scale: 1.3 },
  { file: 'bld_quest_tower', name: 'Quest Tower', x: -23, z: -30, yaw: -Math.PI / 2, r: 2.6, scale: 1.3 },
  { file: 'bld_farm_barn', name: 'Farm Barn', x: -35, z: 30, yaw: Math.PI / 2, r: 3.4, scale: 1.3 },

  // (24/11) the outer ring: cottages beside the new roads and a stall by each mini game place
  { file: 'bld_anna_house', name: '', x: -60, z: 45.5, yaw: 0.13, r: 3.2, scale: 1.3 },
  { file: 'bld_lily_house', name: '', x: -73, z: 36, yaw: 5.24, r: 3.2, scale: 1.3 },
  { file: 'bld_anna_house', name: '', x: -44, z: 66.5, yaw: 3.67, r: 3.2, scale: 1.3 },
  { file: 'bld_lily_house', name: '', x: -47, z: -51.5, yaw: 3.27, r: 3.2, scale: 1.3 },
  { file: 'bld_anna_house', name: '', x: -12.5, z: -65.5, yaw: 5.1, r: 3.2, scale: 1.3 },
  { file: 'bld_lily_house', name: '', x: -31, z: -68.5, yaw: 1.96, r: 3.2, scale: 1.3 },
  { file: 'bld_anna_house', name: '', x: -51, z: -67.5, yaw: 0.13, r: 3.2, scale: 1.3 },
  { file: 'stall_sweets', name: '🍭 Sweets', x: -28.5, z: -70, yaw: 2.61, r: 1.8, scale: 1.2 },
  { file: 'stall_potions', name: '🧪 Potions', x: -57, z: -55, yaw: -2.36, r: 1.8, scale: 1.2 },
  { file: 'stall_gifts', name: '🎁 Gifts', x: -84, z: 39, yaw: 2.86, r: 1.8, scale: 1.2 },
  { file: 'stall_fruit', name: '🍎 Fruit', x: -59, z: 61, yaw: -0.28, r: 1.8, scale: 1.2 },
];
export const MARKET_ROW = [
  { file: 'stall_bakery', name: '🥖 Bakery', x: -5, z: -13, yaw: Math.PI / 2, r: 1.8, scale: 1.2 },
  { file: 'stall_flowers', name: '🌸 Flowers', x: -5, z: -9.4, yaw: Math.PI / 2, r: 1.8, scale: 1.2 },
  { file: 'stall_sweets', name: '🍭 Sweets', x: -5, z: -5.8, yaw: Math.PI / 2, r: 1.8, scale: 1.2 },
];
/** (24/11) the new birch and apple trees from the user's plant pack, scattered round the outside of the village (x, z); each is solid (lateSolids). */
const NEW_TREES_0 = [[55.5, -7],  [-22.5, -40],  [56, 4],  [46, 0],  [13.5, -48],  [-5.5, -47],  [33, 17.5],  [-14, 36.5],  [47, -23],  [32, 32],  [-32, -2.5],  [-14.5, -54],  [4, -55.5],  [11, -25.5],  [27.5, -22],  [-25.5, -53.5],  [-2, 57],  [-5.5, -58],  [39.5, -44],  [38.5, -7.5],  [57, -16],  [51, 12],  [22.5, -54.5],  [-18.5, -24.5],  [69.5, -29.5],  [-28.5, 68.5],  [-79.5, -19.5],  [-16.5, 79],  [-85, 3.5],  [27, -64.5],  [44, -56],  [44.5, -76.5],  [79.5, 34],  [-72, -10.5],  [35.5, -70],  [-2.5, -69],  [7, 65],  [-56.5, -47],  [-86, 18.5],  [71, 56.5],  [64.5, -62.5],  [-25, -86],  [5, -89],  [17, -79],  [-15.5, 70],  [45, 54],  [65, 43.5],  [68.5, 8],  [11, 77],  [-31.5, 56.5],  [46, 65.5],  [64, 19],  [0.5, 86.5],  [69.5, -17.5],  [-2, 66.5],  [68, -53.5],  [76.5, 12.5],  [13, -62.5],  [57.5, -54],  [86, -19],  [27.5, -83.5],  [-80, -34.5],  [-88.5, -17],  [-81, -7.5],  [-63.5, -0.5],  [-67.5, -43.5],  [58, 62],  [48.5, 76],  [-43, -69.5]];
/** (12/12) only the ones that stand where a wood belongs (treeOk): 69 were scattered over the whole map, some now in the wider river. */
/** (13/12, turn 116, C5 "Đồng Hoang và bãi cỏ phía tây, nam rộng mà phẳng lì") Thickets on the open grass: a rock or a fallen log in the middle,
 *  bushes, ferns and wild flowers round it (world/plants.js). The spots are the emptiest grass of the map (no tree within 9 m), off the paths,
 *  the yards and the hunting grounds: five on the Wild Meadow side of the river, four in the west and south. [x, z, kind of middle]. */
export const THICKETS = [[82, 10, 'rock'], [58, 1, 'log'], [52, -41, 'rock'], [31, -56, 'rock'], [25, -80, 'log'], [-74, 19, 'rock'], [-65, 37, 'log'], [-38, 76, 'rock'], [-68, -32, 'rock']];
export const NEW_TREES = NEW_TREES_0.filter(([x, z]) => treeOk(x, z) && !(x > 37 && x < 64 && z > -6 && z < 28) && !(Math.abs(x - 44) < 5 && z > -26 && z < 8));      // nor in the orchard, nor on the meadow path
/** (12/12) trees planted on purpose inside the village: x, z, model, size, landmark tree (drawn by world/naturefx.js when its file loads). */
export const PLANTED = [[8, 25, 'oakg', 1.15, 1], [-27, 50.5, 'autumn', 1.1, 1], [-5.5, 14, 'pink', 0.8], [5.5, 14, 'pink', 0.8], [-32.5, 22, 'oakg', 0.95]];
export const FURNITURE = { x: -31, z: -26, door: [-26.1, -26] };      // east of the lane, out of the way of the lots
/** Two market stalls (18/11): Ben's fruit and vegetables south of his jar stall, Anna's instruments near her house. at: where E works. */
export const STALLS = { produce: { x: -7.5, z: 24.8, yaw: Math.PI / 2, at: [-4.6, 24.8] }, music: { x: -19, z: 21.5, yaw: Math.PI / 2, at: [-16.4, 21.5] },
  tailor: { x: 9.5, z: 21.5, yaw: Math.PI, at: [9.5, 18.9] },
  pets: { x: 13.6, z: 2, yaw: -Math.PI / 2, at: [11.0, 2] } };      // (21/11) Penny's pet shop east of the square: puppies, kittens, bunnies      // (20/11) potions and basic gear, beside the square where a fainted hero wakes up      // Mia's tailor shop (19/11), on the grass east of the square-to-market road, facing the square
/** No ponds in the village any more (24/11); the regionkit still supports them for other maps. */
export const PONDS = [];
export default makeRegion({
  ponds: PONDS,
  name: 'village', title: 'Starter Village', size: 230, playRadius: 96, seedRadius: 62, extraTrees: { n: 220, inner: 56, outer: 118, seed: 24112 }, seed: 4242, trees: 230, rocks: 40, roughness: 0.3, treeMix: [0.3, 0.85],
  riverX, riverHalf: () => 3.4, riverStart: -52, waterfall: true,
  bridges: [{ id: 'village', z: 6, name: 'Village Bridge' }, { id: 'south', z: 40, name: 'South Bridge', closed: true }], stonesZ: null,
  landmarks: [
    { id: 'hall', en: 'village hall', vi: 'nhà trưởng làng', label: 'Village Hall', x: 0, z: -25, spot: [0, -16.5] },
    { id: 'square', en: 'square', vi: 'quảng trường', label: 'Square', x: 0, z: 4 },
    { id: 'shop', en: 'shop', vi: 'cửa hàng', label: 'Shop', x: 12, z: -8 },
    { id: 'market', en: 'market', vi: 'chợ', label: "Ben's Word Jars", x: BEN_MARKET.stall[0] + 0.6, z: BEN_MARKET.stall[1], spot: BEN_MARKET.spot },
    { id: 'dock', en: 'dock', vi: 'bến thuyền', label: 'Dock', x: 16, z: 18 },
    { id: 'farm', en: 'farm', vi: 'nông trại', label: 'Farm', x: -24, z: 31 },
    { id: 'orchard', en: 'orchard', vi: 'vườn cây ăn quả', label: 'Orchard', x: 40 + EAST, z: 8 },
    { id: 'wild', en: 'wild meadow', vi: 'đồng hoang', label: 'Wild Meadow ⚔', x: 40 + EAST, z: -24 },
    { id: 'gate', en: 'forest gate', vi: 'cổng rừng', label: 'Forest Gate', x: GATE.x, z: GATE.z },
    // D1: the south fields
    { id: 'mill', en: 'windmill', vi: 'cối xay gió', label: 'Windmill', x: SOUTH.mill[0], z: SOUTH.mill[1] },
    { id: 'yard', en: 'training yard', vi: 'bãi tập', label: 'Training Yard', x: 12, z: 49 },
    { id: 'tent', en: 'campsite', vi: 'khu trại', label: 'Campsite', x: SOUTH.tent[0], z: SOUTH.tent[1] },
  ],
  entrance: GATE, spawn: { x: 0, z: 13 },
  exits: [{ x: GATE.x, z: GATE.z + 2.6, r: 2.6, to: 'forest', label: 'Vào Rừng Ký Ức', flag: 'forest_open' }],
  paths: (R) => { const [v, s] = R.BRIDGES; return [
    P(3.4, [0, -17], [0, -4], [0, 12], [-1, 24], [-2, 34], [4, 39.5], bw(s)),
    P(3.0, [0, 6], [8, 6], bw(v)),
    P(2.8, be(v), [36, 7], [41, 14], [40, 30], [36, 39], be(s)),
    P(2.8, [0, 0], [-10, -1], [-22, -14], [-28, -30], [GATE.x, GATE.z + 3]),
    P(2.4, [-1.5, 30], [-16, 30]),
    P(2.4, [-1, 19], [-5, 19.5]),
    P(2.4, [8, 6], [14, 12], [15.5, 16]),
    P(2.2, [0, -4], [8, -6]),
    P(2.2, [-10, -1], [-10, 8]),
  ]; },
  pathWiden: 1.7,
  // (12/12) the river after the trees were seeded: twice as wide, the east bank 9.2 m further east, 21 m bridges; the first roads again with
  // the east road moved with the bank (17/11: lateRiverHalf 4.6 made it 9.2 m wide)
  lateRiver: { x: riverNow, half: () => RIVER_HALF, bridgeLen: BRIDGE.len, rise: BRIDGE.rise, wide: BRIDGE.wide, fallHalf: 5.2,
    paths: (R) => { const [v, s] = R.BRIDGES, n = BRIDGE.len; return [
      P(3.4, [0, -17], [0, -4], [0, 12], [-1, 24], [-2, 34], [4, 39.5], bw(s, n)),
      P(3.0, [0, 6], [8, 6], bw(v, n)),
      P(2.8, be(v, n), [36 + EAST, 7], [41 + EAST, 14], [40 + EAST, 30], [36 + EAST, 39], be(s, n)),
      P(2.8, [0, 0], [-10, -1], [-22, -14], [-28, -30], [GATE.x, GATE.z + 3]),
      P(2.4, [-1.5, 30], [-16, 30]),
      P(2.4, [-1, 19], [-5, 19.5]),
      P(2.4, [8, 6], [14, 12], [15.5, 16]),
      P(2.2, [0, -4], [8, -6]),
      P(2.2, [-10, -1], [-10, 8]),
    ]; } },
  treeKeep: treeOk, rockKeep: rockOk,
  // (12/12) trees planted on purpose. A row of willows on each bank, 3 m back from the water, every 13 m (the two rows are half a step
  // apart so they do not face each other), none at the bridges, the dock or where a house or road is. Two big shade trees (mark: the
  // landmark trees of world/naturefx.js): one on the lawn by the dock, one at the camp. A pair of blossom trees where the main road enters the square, a shade tree by the barn.
  plant: (R) => { const out = [];
    const free = (x, z, road, gap) => Math.hypot(x, z) < R.PLAY_RADIUS - 2 && !R.inWater(x, z) && R.pathDistance(x, z) > road && R.SOLIDS.every((o) => Math.hypot(x - o.x, z - o.z) > o.r + gap) && [...R.TREES, ...out].every((t) => Math.hypot(x - t.x, z - t.z) > 6);
    let i = 0;
    for (const side of [-1, 1]) for (let z0 = -44; z0 <= 88; z0 += 13) { i++; const z = z0 + (side > 0 ? 6.5 : 0), x = riverNow(z) + side * (RIVER_HALF + 3.2);
      if (R.BRIDGES.some((b) => Math.abs(z - b.z) < 7.5) || (side < 0 && z > 8 && z < 29)) continue;
      if (free(x, z, 3.2, 3)) out.push({ x, z, look: 'willow', s: 0.86 + (i % 3) * 0.07, rot: i * 1.7 }); }
    for (const [x, z, look, s, mark] of PLANTED) if (free(x, z, 2.2, 2)) out.push({ x, z, look, s, rot: x * 0.7 + z, mark: !!mark });
    return out; },
  thinTrees: 0.5,             // (12/12) was 0.7 when trees stood all over the village; now none stand inside it (treeKeep), so the wood at the edge can be a wood
  thinOuter: 0.55,            // and in the scenery ring around it
  treeScale: 1.85,            // taller trees, in proportion with the people (feedback 17/11: "the trees are too low")
  // Quest Square (feedback 17/11): a round paved square with a fountain in the middle, where Tom, Anna and the quest
  // board stand; roads leave it towards every part of the village.
  latePaths: () => [P(2.4, [-2, 34], [-8, 42], [-16, 46], [-27, 44]), P(2.2, [-12, 44.5], [-8.5, 51.5]), P(2.0, [-12.2, 47.2], [-14, 47.4]), P(2.2, [-2, 34], [3, 41], [9, 44]),
    P(17, [0, 3.6], [0, 4.4]),                                               // the square itself
    P(2.6, [44, 6.4], [44, -4], [42.5, -12], [46, -20], [40 + EAST, -24]),      // across the bridge to the Wild Meadow (12/12: moved east with the bank)
    P(2.4, [0, -17], [-10, -19], [-20, -14]),                                // hall to the forest road
    P(2.4, [-10, 8], [-13, 18], [-16, 30]),                                  // west houses to the farm
    P(2.4, [0, -17], [8, -13], [8, -6]),                                     // hall to the shop
    P(2.2, [-10, -1], [-14, -16], [-12, -30], [-4, -36]),                    // west lane past the hall to the hill
    P(2.2, [-17.4, -4], [-12, -3.6]), P(2.2, [-17.8, 12.5], [-11.4, 12.2]),     // garden paths to the two moved houses
    P(2.2, [-12.5, -1.5], [-19, 2.5], [-30, 4]),                              // lane to Max's blocks yard
    P(2.6, [-24, -24], [-18, -40], [-20, -58], [-25, -72]), P(2.4, [-20, -58], [-40, -62], [-58, -60]),      // (24/11) roads out to the candy shop and the shooting range
    P(2.4, [-40, 34], [-40, 48], [-62, 52], [-78, 42], [-82, 34]), P(2.4, [-27, 44], [-42, 54], [-54, 62], [-60, 67]),      // and out to the blocks tower and the cart race
    P(2.4, [-30, 4], [-36, 2.5], [-40, 2.5]), P(2.2, [-40, -34], [-40, 34]),    // lane to the children's homes (18/11), now past all four lots
    ...HOMES.map((h) => P(1.8, h.door, [-40, h.z])),                           // garden paths to the four front doors
    P(2.2, [-40, -14], [-30, -14], [-24, -16], [-24, -22], [-26.1, -26]),       // on to the furniture shop
  ],
  lateSolids: [{ x: 0, z: 4, r: 3.8 }, ...THICKETS.map(([x, z]) => ({ x, z, r: 1.1 })), ...NEW_TREES.map(([x, z]) => ({ x, z, r: 0.9 })), ...TOWN.map((b) => ({ x: b.x, z: b.z, r: b.r })), ...MARKET_ROW.map((b) => ({ x: b.x, z: b.z, r: b.r })), ...MINI_BUILDINGS.map((b) => ({ x: b.x, z: b.z, r: b.r })),                                      // the plaza fountain (model r 3.7)
    ...HOMES.map((h) => ({ x: h.x, z: h.z, r: 4.4 })), { x: FURNITURE.x, z: FURNITURE.z, r: 4.6 }, ...Object.values(STALLS).map((t) => ({ x: t.x, z: t.z, r: 1.7 })), { x: STALLS.tailor.x - 2.6, z: STALLS.tailor.z - 0.6, r: 0.6 }, { x: STALLS.tailor.x + 2.6, z: STALLS.tailor.z - 0.6, r: 0.6 }],      // homes and the furniture shop (18/11)
  // 18/11 ("the houses are too close together"): Lily's and Anna's houses move further west, each with a garden path
  lateMove: [{ from: [-14.5, -8], to: [-22, -4] }, { from: [-15, 9], to: [-22.5, 12.5] }],
  lateClear: (x, z) => (x > -36 && x < 16 && z > 37 && z < 57) || (x > -57 && x < -33 && z > -44 && z < 44)      // south fields; west homesteads (four lots)
    || (x > 30 + EAST && x < 52 + EAST && z > -4 && z < 26) || (z < -52 && Math.abs(x - riverNow(-52)) < 9),      // (12/12) the orchard where it stands now; the wider waterfall
  hills: (x, z, h) => h + 3.2 * gauss(Math.hypot(x + 44, z + 20), 12) + 2.4 * gauss(Math.hypot(x - 46, z + 30), 11)
    + 8.5 * (1 - smooth(-57.5, -52.5, z)) * smooth(-4, 8, x),      // north-east cliff with the waterfall
  treeFree: (x, z) => (Math.abs(x) < 20 && z > -34 && z < 26) || (x < -12 && x > -36 && z > 22 && z < 40) || (x > 30 && x < 52 && z > -4 && z < 26),
  keepClear: [{ x: 0, z: 4, r: 9 }, { x: 16, z: 18, r: 5 }],
  solids: [
    { x: 0, z: -25.5, r: 7.2 }, { x: 12.5, z: -8, r: 4.6 }, { x: -14.5, z: -8, r: 4.4 }, { x: -15, z: 9, r: 4.6 },
    { x: BEN_MARKET.stall[0], z: BEN_MARKET.stall[1] - 1.3, r: 1.5 }, { x: BEN_MARKET.stall[0], z: BEN_MARKET.stall[1] + 1.3, r: 1.5 },               // Ben's stall by the campfire
    { x: GATE.x - 3.4, z: GATE.z, r: 0.9 }, { x: GATE.x + 3.4, z: GATE.z, r: 0.9 },
    ...[[36, 0], [42, 3], [46, 9], [38, 20], [45, 18], [34, 13]].map(([x, z]) => ({ x: x + EAST, z, r: 0.6 })),   // orchard trees (12/12: moved east with the bank)
    { x: -31.5, z: 28.5, r: 1.0 },                                            // scarecrow
    ...[-27.6, -23.2, -18.8].flatMap((x) => [26.5, 30.2, 33.9].map((z) => ({ x, z, r: 1.6 }))),      // the nine garden beds
    { x: SOUTH.mill[0], z: SOUTH.mill[1], r: 2.4 }, { x: SOUTH.tent[0], z: SOUTH.tent[1], r: 1.7 * TENT_SCALE * 0.8 },
    { x: SOUTH.fire[0], z: SOUTH.fire[1], r: 1.7 * FIRE_SCALE }, ...SOUTH.dummies.map(([x, z]) => ({ x, z, r: 0.45 })),
  ],
});
/** (20/11) orchard trees are taller (4.6 m trunk and crown 2.4 m): apples fall from the crown, about 5.9 m up, slowly. */
export const ORCHARD_H = 4.6, ORCHARD_R = 2.4, ORCHARD_CROWN = ORCHARD_H + ORCHARD_R * 0.55;
export const ORCHARD_TREES = [[36, 0], [42, 3], [46, 9], [38, 20], [45, 18], [34, 13]].map(([x, z]) => [x + EAST, z]);
