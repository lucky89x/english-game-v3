// Active region facade. Every module reads the map through this file, so render, collision,
// pathfinding and minimap always agree. setRegion() swaps the whole map (live ES bindings).
import forest from './regions/forest.js';
import harbor from './regions/harbor.js';
import isle from './regions/isle.js';
import village from './regions/village.js';
import { desert, mountain, ruins, sky, fairy, volcano, crystal, city, dream } from './regions/lands.js';
export { mulberry32, WATER_LEVEL } from './regionkit.js';
export const REGIONS = { forest, village, harbor, isle, desert, mountain, ruins, sky, fairy, volcano, crystal, city, dream };      // (26/11) maps 4-7: core/regions/lands.js
let cur = forest;
export let NAME, TITLE, SIZE, PLAY_RADIUS, RIVER_START, RIVER_END, WATERFALL, BRIDGES, STONES_Z, STONES, LANDMARKS, ENTRANCE, SPAWN, EXITS, PATHS, SOLIDS, TREES, ROCKS;
export let BRIDGE_LEN, BRIDGE_RISE, BRIDGE_WIDE;      // (12/12) of the region now: the village's bridges are longer and wider than the forest's
const listeners = [];
export function onRegionChange(f) { listeners.push(f); }
/** Opens or closes a bridge of any region; listeners (nav grid, minimap) refresh when the active map changed. */
export function setBridgeOpen(region, id, open) {
  const r = REGIONS[region]; if (!r || !r.setBridgeOpen(id, open)) return false;
  if (r === cur) for (const f of listeners) f(cur.NAME);
  return true;
}
export function setRegion(name) {
  cur = REGIONS[name] || forest;
  ({ NAME, TITLE, SIZE, PLAY_RADIUS, RIVER_START, RIVER_END, WATERFALL, BRIDGES, STONES_Z, STONES, LANDMARKS, ENTRANCE, SPAWN, EXITS, PATHS, SOLIDS, TREES, ROCKS, BRIDGE_LEN, BRIDGE_RISE, BRIDGE_WIDE } = cur);
  for (const f of listeners) f(name);
}
setRegion('forest');
export const treeScale = () => cur.TREE_SCALE || 1;
/** A map in open sea (Sunny Harbour, Treasure Isle): no mountains, boardwalk roads, blue minimap. */
export const isSea = () => !!cur.sea;
export const riverX = (z) => cur.riverX(z);
export const riverHalf = (z) => cur.riverHalf(z);
export const riverDistance = (x, z) => cur.riverDistance(x, z);
export const pathDistance = (x, z) => cur.pathDistance(x, z);
export const groundHeight = (x, z) => cur.groundHeight(x, z);
export const walkHeight = (x, z) => cur.walkHeight(x, z);
export const onBridge = (x, z) => cur.onBridge(x, z);
export const inWater = (x, z) => cur.inWater(x, z);
export const waterDepth = (x, z) => cur.waterDepth(x, z);
export const waterSurface = (x, z) => cur.waterSurface(x, z);
export const solidsNear = (x, z) => cur.solidsNear(x, z);
export const walkable = (x, z, r) => cur.walkable(x, z, r);
export const canStep = (ax, az, bx, bz, r) => cur.canStep(ax, az, bx, bz, r);
