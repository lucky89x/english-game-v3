// Hunting grounds (24/11, "bãi quái"): every kind of monster lives in a ground of its own, never mixed with another kind, and the
// grounds climb with the level from the town outwards. The level of a monster is fixed by its kind (rules.js MONSTERS); this file only says
// WHERE it lives. Pure data and a seeded scatter (no three.js), tested in node: every monster stands on dry, walkable land outside the
// safe places. The centres were found by a probe over the real terrain (a circle of 6-7 m of clear ground).
import * as L from './layout.js';
import { inSafe } from './safe.js';

export { ZONES } from './grounds.js';
import { ZONES } from './grounds.js';

/** (25/11) The grounds are spread over the whole map (village: all along the east bank, which the bridge quest opens; harbour and forest:
 *  a different side of the map for each ground) and the monsters of a ground stand apart: at least `GAP` metres from each other. */
export const GAP = 4.5;
/** Positions of the monsters of one ground: a sunflower spiral inside the circle, keeping only dry walkable spots outside the safe places,
 *  each at least GAP from the ones before. */
export function zoneSpots(region, z) {
  const R = L.REGIONS[region], out = [];
  for (let i = 0; out.length < z.n && i < z.n * 30; i++) {
    const a = i * 2.399963, rr = z.r * Math.sqrt((i + 0.5) / (z.n * 3)), x = +(z.x + Math.sin(a) * rr).toFixed(1), zz = +(z.z + Math.cos(a) * rr).toFixed(1);
    if (rr > z.r) break;
    if (out.some(([, ox, oz]) => Math.hypot(ox - x, oz - zz) < GAP)) continue;
    if (R.walkable(x, zz, 1.0) && !R.inWater(x, zz) && R.groundHeight(x, zz) > 0.02 && !inSafe(region, x, zz, 1.5)) out.push([z.kind, x, zz]);
  }
  return out;
}
/** [kind, x, z] of every monster of a map, ground after ground. */
export const spawnsOf = (region) => (ZONES[region] || []).flatMap((z) => zoneSpots(region, z));
/** The ground a monster kind lives in (its first ground on that map), or null. */
export const zoneOf = (region, kind) => (ZONES[region] || []).find((z) => z.kind === kind) || null;
