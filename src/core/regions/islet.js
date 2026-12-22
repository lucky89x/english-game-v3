// The lighthouse islet of Sunny Harbour as ground to walk on (22/12, turn 137: the parent could not climb the last stairs). The model
// lighthouse_isle_v01 (scale 1.125, middle at 34, -40) is a rock with a grass top 2-4 m above the hill: before, the hero followed the hill
// UNDER it and vanished inside the stone. All numbers were measured on the model with rays every 25 cm. Pure data, so node can test it.
import { smooth, inPoly } from '../regionkit.js';

/** The outline of the rock on the ground (with the boulders world/harbor.js packs under its overhanging north and east side). */
const FOOT = [
  [31.7, -32.7], [31.7, -33.9], [30.9, -34.1], [30.4, -34.6], [29.35, -34.75], [29, -35.05], [28.7, -35.6], [28.1, -36.05], [26.9, -36], [25.9, -36.3], [25.8, -36.9],
  [26.6, -37.5], [26.6, -38.2], [27.1, -39.4], [26.4, -39.8], [26.2, -40.5], [26.6, -41.1], [27.3, -41.2], [27.3, -42.1], [26.8, -42.7], [26.7, -43.6], [27, -44.7],
  [27.7, -45.1], [28.8, -45], [29.5, -45.3], [29.4, -46.3], [30.2, -47.2], [31.1, -47.7], [32.6, -47.6], [32.9, -48.2], [33.9, -48.3], [34.6, -47.9], [36.1, -47.7],
  [36.8, -47.1], [37.6, -47], [38.4, -46.4], [39.5, -46.1], [41.1, -45.3], [41.8, -43.9], [41.7, -42.5], [41.3, -41.9], [41.4, -40.9], [42.1, -40.4], [42.4, -39.2],
  [42.2, -38], [41.5, -37.2], [40.9, -37], [40.8, -36.4], [40, -35.8], [39.3, -35.5], [39.2, -34.7], [38.6, -33.9], [37.7, -33.45], [36.5, -33.5], [35.9, -34],
  [35.3, -33.6], [34.9, -33.4], [34.4, -33.7], [33.6, -33.8], [33.6, -32.7],
];
/** Where the hero may stand on it (the stairs with straight sides, so nothing catches her while she holds W or S): the two added steps, the red stairs, the grass top as far as the boulders on the east side. */
const DECK = [
  [30.5, -30.8], [30.5, -32.6], [31.7, -32.6], [31.7, -34.8], [30.4, -34.85], [29.5, -34.85], [28.8, -35.2], [28.2, -36.1], [27.8, -36.7],
  [27.8, -37.4], [28.9, -37.9], [31, -38.6], [34.75, -42.4], [38.1, -43.15], [40.15, -43.15], [40.2, -42.3], [40.6, -41.7], [40.6, -40.6], [40.1, -39], [39.5, -37.6],
  [39.3, -36.4], [39.1, -35.5], [38.8, -34.7], [38, -34.3], [36.3, -34.3], [35.5, -34.4], [33.6, -34.4], [33.6, -32.6], [34.6, -32.6],
  [34.6, -30.8],
];
/** The keeper's house. */
const HOUSE = [[29.25, -37.45], [32.1, -36.25], [32.85, -38.2], [32.5, -39.2], [30.3, -39.85]];
/** Height of the top in centimetres above 9 m, one number a metre: x 26..42 across, z -48..-33 down. */
const TOP = [
  [27, 29, 34, 42, 51, 53, 55, 17, 22, 51, 84, 68, 62, 54, 48, 43, 41],
  [25, 27, 31, 40, 57, 82, 102, 50, 154, 180, 143, 59, 64, 52, 48, 41, 38],
  [22, 21, 23, 31, 53, 121, 149, 168, 236, 231, 222, 166, 142, 41, 50, 35, 32],
  [19, 11, 11, 56, 140, 163, 260, 229, 215, 214, 232, 231, 242, 209, 119, 18, 23],
  [25, 31, 65, 105, 192, 196, 233, 200, 196, 192, 198, 210, 245, 260, 179, 24, 19],
  [24, 12, 92, 158, 176, 207, 192, 202, 216, 214, 210, 162, 235, 228, 249, 47, 29],
  [36, 55, 173, 191, 194, 196, 200, 211, 219, 220, 220, 225, 193, 220, 130, 0, 21],
  [28, 38, 150, 190, 209, 192, 211, 218, 227, 229, 225, 218, 198, 199, 205, 134, 55],
  [45, 70, 211, 238, 207, 194, 217, 225, 240, 244, 234, 222, 195, 200, 179, 97, 22],
  [138, 249, 260, 259, 212, 216, 226, 225, 260, 260, 246, 241, 218, 199, 177, 89, 36],
  [114, 214, 210, 211, 241, 225, 228, 184, 260, 260, 236, 215, 203, 183, 145, 63, 33],
  [34, 132, 244, 216, 212, 213, 236, 220, 189, 212, 185, 200, 185, 143, 55, 12, 22],
  [31, 46, 159, 204, 235, 219, 222, 189, 191, 187, 199, 168, 150, 54, 68, 34, 32],
  [39, 41, 29, 182, 183, 123, 181, 199, 175, 186, 205, 113, 101, 46, 53, 44, 41],
  [46, 49, 58, 92, 58, 0, 75, 120, 125, 164, 107, 110, 82, 60, 54, 49, 46],
  [50, 53, 60, 69, 57, 42, 67, 81, 56, 19, 61, 72, 64, 60, 55, 51, 48],
];
const table = (x, z) => {
  const u = Math.min(15.999, Math.max(0, x - 26)), v = Math.min(14.999, Math.max(0, z + 48)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return 9 + ((TOP[j][i] * (1 - a) + TOP[j][i + 1] * a) * (1 - b) + (TOP[j + 1][i] * (1 - a) + TOP[j + 1][i + 1] * a) * b) / 100;
};
/** The line of the stairs: height at (x, z), and how far (x, z) is off to the side of the treads (0 on them). */
export const stairLine = (x, z) => ({ y: 10.09 + 0.183 * (x - 32.6) - 0.716 * (z + 33.7), off: Math.max(0, Math.abs(x - 32.65 + 0.25 * (z + 33.7)) - 0.95) });
/** The plate for regionkit: outside the rock the stair line runs on down to the sand; on the rock it ends in the grass top. */
export const ISLET = {
  foot: FOOT, deck: DECK, holes: [HOUSE],
  top(x, z, ground) {
    const s = stairLine(x, z); if (!inPoly(FOOT, x, z)) return Math.max(ground, s.y - 0.9 * s.off);
    const k = Math.max(smooth(10.9, 11.3, s.y), smooth(0, 0.5, s.off)); return Math.max(ground, Math.min(s.y, 10.98) * (1 - k) + table(x, z) * k);
  },
};
/** Round things on the islet the hero walks round. top: the height of the thing, for the camera (game/actors.js): it stays out of the tower and the house. */
export const ISLET_SOLIDS = [
  { x: 34.75, z: -40.5, r: 3.3, top: 27 }, { x: 31.1, z: -38, r: 1.7, top: 14.9 },      // the tower with its stone foot, the keeper's house
  { x: 35.2, z: -34.65, r: 0.22 },                                                       // the telescope
  { x: 37.6, z: -37.1, r: 0.42 }, { x: 38.05, z: -43.9, r: 0.75 },      // boulders on the grass
];
