// (24/11) The outer ring of the harbour and the forest maps (grown to play radius 92): cottages for the new houses, planted round the edge.
// Pure data (no three.js): each cottage is also a solid of its region (lateSolids), so nothing walks through it or grows in it.
// The spots were found by a probe over the real terrain: land above the water line, gentle slope, away from paths, trees and landmarks.
const FILES = ['bld_anna_house', 'bld_lily_house', 'bld_cottage_red_v02', 'bld_house_blue_v02'];
const spot = (list) => list.map(([x, z], i) => ({ file: FILES[i % FILES.length], x, z, yaw: Math.atan2(-x, -z), r: 3.2, scale: 1.3 }));      // (13/12, turn 116) no more random tilt of ±10°: houses that face the same centre look like neighbours
export const OUTER = {
  harbor: spot([[10, 80.5], [8, -55.5], [-15, -63], [-35.5, -43.5], [-61, -38.5], [-58, -2], [-79.5, 9], [-55.5, 29.5], [-59, 54], [-35, 71]]),
  forest: spot([[10.5, 82.5], [-67.5, -50], [-80.5, -30.5], [-56, -5], [-79, 34.5], [-63, 57], [-44, 70.5], [-28, 80.5]]),
};
// (30/11) "harbour houses are too sparse": ten more along the new lanes of the harbour town, doors facing the nearest road (found by a probe like the ring's).
export const TOWN = {
  // (16/12, C5 "nhà rải lỏng, không thành dãy phố") the town houses stand in two streets now, both sides of each lane, 7.5-8 m from its
  // middle and 9 m apart: the north-west lane to the hills ([-24, -8] → [-44, -28]) and the south-west lane to the Coast Race
  // ([-24, 14] → [-56, 38]); the stilt hut keeps its place. Doors face the lane (roadYaw). [x, z, kind]: b blue, y yellow, f fish shop, h hut
  harbor: [[-27.2, -21.8, 'b'], [-34.3, -28.9, 'f'], [-37.8, -11.2, 'y'], [-44.9, -18.3, 'b'], [-52, -28, 'h'],
    [-21.8, 22.7, 'y'], [-28.7, 28.5, 'b'], [-34.9, 34.2, 'y'], [-44.2, 41.9, 'b'], [-52.5, 45.2, 'y'], [-39.1, 16.4, 'b'], [-46.2, 22.9, 'y']]
    .map(([x, z, k]) => (k === 'f' ? { file: 'harbor_fish_shop_v02', x, z, yaw: 0, r: 3.3, scale: 1.1 } : k === 'h' ? { file: 'harbor_hut_v02', x, z, yaw: 1.57, r: 3.3, scale: 1 } : { file: k === 'y' ? 'harbor_house_yellow_v02' : 'harbor_house_blue_v02', x, z, yaw: 0, r: 3.3, scale: 0.95 })),
};
/** Every house of a map (ring and town). */
export const housesOf = (name) => [...(OUTER[name] || []), ...(TOWN[name] || [])];
export const outerSolids = (name) => housesOf(name).map((b) => ({ x: b.x, z: b.z, r: b.r }));
/** (13/12, turn 116, C5 "nhà Cảng mỗi nhà một hướng") The way a house should face: its front (yaw 0 = +z) turned to the nearest road, so
 *  the houses along a lane stand in a row facing it. pathDistance(x, z) of the region; a house with no road within `far` metres keeps
 *  its own yaw. The direction is the one of the 32 around the house where the road is nearest (the road's perpendicular). */
/** Where a model's door is when its yaw is 0, if not towards +z (seen in pictures of the game: the yellow Tripo house has its door on its side). */
export const FRONT = { harbor_house_yellow_v02: Math.PI / 2, harbor_hut_v02: Math.PI / 2 };      // the stilt hut's ladder is on its side too
export function roadYaw(b, pathDistance, far = 14) {
  if (pathDistance(b.x, b.z) > far + b.r) return b.yaw;
  let best = null;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2, d = [b.r + 1.5, b.r + 4, b.r + 7].reduce((t, k) => t + pathDistance(b.x + Math.sin(a) * k, b.z + Math.cos(a) * k), 0);
    if (!best || d < best.d) best = { a, d };
  }
  return best.a + (FRONT[b.file] || 0);
}
