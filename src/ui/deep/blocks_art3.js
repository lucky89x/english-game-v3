// (23/12, turn 150) Max the Builder, what was made in Blender (tools/boards/b_blocks.py: the atlas b_blocks; scenes_works2.py: the yards): the bricks, the frame
// of the well, the signs, the walls and parts of the six buildings, the mole and the cat. Every function gives false while the pictures are not there yet;
// then blocks_art.js and blocks_art2.js draw the flat ones. The places are those of the old drawings.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

export const want = () => P.want('b_blocks');
const has = (n) => P.has(n), pic = (c, n, x = 0, y = 0, s = 1, tints = {}) => P.pic(c, n, x, y, s, tints);
/** One brick, 26 wide, its corner at (0, 0). The old wall and the earth get an edge, so that the child can count the places. */
export function brick(c, k) { if (!pic(c, 'bk_' + k, 13, 13)) return false; if (k === 10 || k === 13) K.box(c, 0.6, 0.6, 24.8, 24.8, 4, null, 'rgba(38,18,10,.72)', 1.5); return true; }
/** The yard. late: 0 day, 1 evening, 2 and 3 night; its ground begins at y. */
export function yard(c, ruins, y, late) {
  const k = Math.max(1, y / 432);      // ground lower than in the picture: a little bigger, so that the sky still reaches the top
  if (!P.scene(c, `blocks_${ruins ? 'ruins' : 'yard'}_${late > 1 ? 'night' : late ? 'eve' : ruins ? 'dusk' : 'day'}`, 280 - 280 * k, y - 432 * k, 560 * k, 560 * k)) return false;
  if (late > 1) K.moon(c, late > 2 ? 104 : 306, y - (late > 2 ? 150 : 184), 17); return true;
}
export const map = (c, ruins) => P.scene(c, ruins ? 'blocks_map_ruins' : 'blocks_map', 0, 0, 560, 560);
/** The frame of the well round (x, y), s = 1: a hole of 220 x 440. */
export const frame = (c, x, y, s, col) => pic(c, 'bl_frame', x, y, s, { wood: col });
export const sign = (c, x, y, w, h, col) => pic(c, { 172: 'bl_next', 280: 'bl_next3', 102: 'bl_box' }[w] || '', x + w / 2, y + h / 2, 1, { wood: col }), shelf = (c, x, y, col) => pic(c, 'bl_shelf', x, y, 1, { wood: col }), deck = (c, x, y, col) => pic(c, 'bl_deck', x, y, 1, { wood: col });

// ---------------------------------------------------------------- the buildings
const tints = (L, lit) => ({ wall: L.wall[0], roof: L.roof, trim: L.trim, door: L.door, flag: L.flag, pane: lit ? '#ffe88a' : '#a8def2' });
/** The wall up to the height `up`: the picture of the whole wall, uncovered from the ground. */
export function wall(c, lv, up, high, L) { if (!has('bw_' + lv)) return false; const paint = () => pic(c, 'bw_' + lv, 0, 0, 1, tints(L)); if (up >= high) paint(); else if (up > 0) K.inside(c, () => c.rect(-110, -up, 220, up + 12), paint); return true; }
export const merlons = (c, L) => { if (!has('bp_merlon')) return false; for (let q = -3; q < 4; q++) pic(c, 'bp_merlon', q * 24, -90, 1, tints(L)); return true; };
const FOOT = new Set(['door', 'gate', 'tower', 'gate2', 'column', 'door2', 'shop']);      // these stand on the ground, the others hang at their own height
/** One part with its own (x, y) of the lists PARTS and PARTS2. */
export function part(c, name, x, y, L, t, lit) {
  const T = tints(L, lit), n = { round2: 'round', flag: 'pole', bell: 'belfry' }[name] || name; if (!has('bp_' + n)) return false;
  if (name === 'lamp' && lit) for (const q of [-1, 1]) K.poly(c, [[x, y], [x + q * 110, y - 26 + Math.sin(t * 1.4) * 8], [x + q * 110, y + 16 + Math.sin(t * 1.4) * 8]], 'rgba(255,240,150,.5)', null);
  if (name === 'sails') { K.at(c, x, y, { r: t * 0.7 }, () => pic(c, 'bp_sails')); pic(c, 'bp_hub', x, y); return true; }
  pic(c, 'bp_' + n, x, name === 'round2' ? y - 12 : FOOT.has(name) ? 0 : y, name === 'round2' ? 0.93 : 1, T);
  if (name === 'flag') flag(c, x + 1, y - 22, 1, T, t); else if (name === 'spire') flag(c, x + 1, y - 84, 0.8, T, t); else if (name === 'bell') K.at(c, x, y - 24, { r: lit ? Math.sin(t * 5) * 0.3 : 0 }, () => pic(c, 'bp_bell'));
  if (name === 'roof' && lit) for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; K.oval(c, x + 32 + Math.sin(u * 5) * 5, y - 76 - u * 30, 5 + u * 7, 5 + u * 6, `rgba(255,255,255,${0.7 * (1 - u)})`, null); } return true;
}
const flag = (c, x, y, s, T, t) => K.at(c, x, y, { s, r: Math.sin(t * 4) * 0.05, sx: 1 + Math.sin(t * 4 + 1) * 0.04 }, () => pic(c, 'bp_cloth', 0, 0, 1, T));
export const cellar = (c) => pic(c, 'bp_cellar', 0, 0);

// ---------------------------------------------------------------- the mole, the cat, the hammer, the lock
const HAT = { boy: '#ffc93c', girl: '#f07aa8' };
/** The mole from his heap up; the circle of his portrait shows the same picture. */
export function moleBody(c, { t = 0, talk = false, mood = 'happy', girl = false } = {}) {
  const open = talk && Math.sin(t * 13) + Math.sin(t * 7.3) > -0.3, s = open ? '~talk' : t % 3.4 < 0.12 && t > 0 ? '~blink' : mood === 'calm' ? '~calm' : ''; if (!pic(c, 'ml_mole' + s, 0, 0, 1, { hat: girl ? HAT.girl : HAT.boy })) return false; if (girl) pic(c, 'ml_bow', 17, -59); return true;
}
export function mole(c, o, k) {
  if (!has('ml_heap')) return false; const { t = 0, wave = false } = o; pic(c, 'ml_den'); if (k > 0.02) K.inside(c, () => { c.moveTo(-60, -120); c.lineTo(60, -120); c.lineTo(60, 4); c.lineTo(-60, 4); }, () => K.at(c, 0, (1 - K.pop(K.clamp(k))) * 84, null, () => { moleBody(c, o); for (const q of [-1, 1]) K.at(c, q * 25, -4 + (wave && q > 0 ? -16 + Math.sin(t * 9) * 7 : 0), { flip: q < 0 }, () => pic(c, 'ml_paw')); })); pic(c, 'ml_heap', 0, 2); return true;
}
export const cat = (c) => pic(c, 'ml_cat'), hammer = (c) => pic(c, 'bl_hammer'), lock = (c, x, y, s) => pic(c, 'bl_lock', x, y, s / 24);
