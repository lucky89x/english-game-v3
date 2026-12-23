// (23/12, turn 150) The Beauty Salon with the pictures made in Blender (tools/boards/scenes_shops_parts.py, atlas b_salon): the hair in every length and style, the
// clothes under the head, the hands, the tools. Everything answers false while the atlas is not there: then salon_art.js draws its old flat shapes.
// Head units: a head of radius 20, the middle of the face at (0, 0).
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

const TIE = '#ff7aa6';
export const want = () => P.want('b_salon');
export const ready = () => P.has('sa_cap_part');
const pic = (c, n, tints, x = 0, y = 0, s = 1) => P.pic(c, 'sa_' + n, x, y, s, tints), kind = (h) => (h.style === 'curly' || h.style === 'wavy' ? h.style : 'plain');
/** Behind the head and the shoulders. sw: how far the hair swings. */
export function hairBack(c, h, s, sw) {
  if (!ready()) return false; const t = { hair: s.m, tie: TIE }, back = { hair: K.mix(s.m, s.d, 0.45), tie: TIE };
  if (h.style === 'ponytail') { K.at(c, 13, -16, { s: h.len === 3 ? 1 : 0.68, r: -sw * 0.02 }, () => pic(c, 'back_pony', t)); return true; }
  if (h.style === 'braids') return pic(c, 'back_braids', back);
  if (h.wet || fullOf(h)) { K.at(c, 0, 0, {}, () => { c.scale(h.wet ? 0.84 : 0.87, 1); pic(c, h.wet ? 'back_plain' + h.len : `back_${kind(h)}${h.len}`, back); }); return true; }
  return pic(c, `back_${kind(h)}${h.len}`, back);
}
/** The locks in front of the shoulders, the braids. */
export function locks(c, h, s, sw) {
  if (!ready()) return false; const t = { hair: s.m, tie: TIE };
  if (h.style === 'braids') { for (const k of [-1, 1]) K.at(c, k * 19, 6, { flip: k < 0, r: -sw * 0.012 }, () => pic(c, h.len === 3 ? 'braid6' : 'braid3', t, -19, -6)); return true; }
  if (h.style === 'ponytail' || fullOf(h) || (h.len === 1 && kind(h) === 'plain')) return true;
  K.at(c, 0, 0, { r: sw * 0.004 }, () => pic(c, `locks_${h.wet && kind(h) === 'plain' ? 'wet' : kind(h)}${h.len}`, t)); return true;
}
/** Long, straight or wavy hair is one picture from the parting to its ends: null when the hair has another shape. */
function fullOf(h) { if (kind(h) === 'plain' && h.style && h.style !== 'plain' || h.style === 'curly') return null; const n = `full_${h.style === 'wavy' ? 'wavy' : h.wet ? 'wet' : 'plain'}${h.len}`; return P.has('sa_' + n) ? n : null; }
/** The hair on the head, over the locks; under it lies its soft shadow on the face. */
export function hairFront(c, h, s) {
  if (!ready()) return false; const all = fullOf(h); if (all) { const was = c.globalAlpha; c.globalAlpha = was * 0.2; pic(c, all, { hair: '#401c08' }, 0.3, 1.9); c.globalAlpha = was; return pic(c, all, { hair: s.m }); }
  const n = h.style === 'curly' ? 'curly' : h.style === 'ponytail' ? 'pony' : h.len === 1 && h.style !== 'wavy' ? 'short' : h.wet ? 'wet' : 'part'; return pic(c, 'cap_' + n, { hair: s.m, tie: TIE });
}
/** The bare head with its ears. */
export function skull(c, skin, ears) { if (!P.has('pe_head_bare') || !ready()) return false; if (ears) P.pic(c, 'pe_ears', 0, 0, 1, { skin }); P.pic(c, 'pe_head_bare', 0, 0, 1, { skin }); return true; }
/** The clothes under the head: who.dress a costume of the theatre, else her own top. */
export function torso(c, who) {
  const n = 'torso_' + (who.dress || (['stripes', 'dots', 'collar'].includes(who.kind) ? who.kind : 'plain')); if (!ready() || !P.has('sa_' + n)) return false; pic(c, n, { top: who.top, skin: who.skin }); if (who.pearls) pic(c, 'pearls'); return true;
}
export const hand = (c, k, who, nail) => { if (!ready()) return false; K.at(c, 0, 0, { flip: k > 0 }, () => pic(c, 'hand', { skin: who.skin, top: who.top, nail: nail || K.lighter(who.skin, 0.5) })); return true; };
const PROPS = { crown: 'crown', ears: 'ears', patch: 'patch_', glasses: 'specs', hat: 'tophat' };
/** What stands on, over or in the hair. */
export function prop(c, v, s) { if (!ready()) return false; if (v === 'glasses') for (const k of [-1, 1]) K.oval(c, k * 7.8, 1.6, 6, 5.8, 'rgba(210,240,255,.34)', null); return v === 'flower' ? pic(c, 'flower', {}, -13, -15.6, 1.1) : !!PROPS[v] && pic(c, PROPS[v], { hair: s.m }); }
const TOOL = { wash: 't_wash', dry: 't_dry', face: 't_face', wait: 't_wait' }, STYLES = { curly: 's_curly', wavy: 's_wavy', braids: 's_braids', ponytail: 's_ponytail' }, SIGN = { crown: [0, 26, 0.98], ears: [0, 22, 0.92], patch: [-7, 2, 1.35], glasses: [0, 0, 1.12], hat: [0, 21, 0.76] };
/** The sign of a tool or a step, about 40 units big. */
export function sign(c, k, v, o, HUE) {
  if (!ready()) return false; if (TOOL[k]) return pic(c, TOOL[k]);
  if (k === 'cut') { const w = o.open === undefined ? 0.42 : o.open; for (const q of [-1, 1]) K.at(c, 0, 2, {}, () => { if (q > 0) c.scale(-1, 1); c.rotate(-w); pic(c, 't_blade'); }); return true; }
  if (k === 'style') return v ? !!STYLES[v] && pic(c, STYLES[v]) : pic(c, 't_brush');
  if (k === 'col') { pic(c, 't_bowl', { col: v ? HUE[v] : '#ff8fc0' }); if (!v) pic(c, 't_mix'); return true; }
  if (k === 'paint' && !v) return pic(c, 't_mask');
  if (k === 'prop' && v === 'flower') return pic(c, 'flower', {}, 0, 0, 1.5);
  if (k === 'prop' && SIGN[v]) { const [x, y, s] = SIGN[v]; return pic(c, PROPS[v], { hair: '#ffb562' }, x, y, s); }
  if (k === 'prop' && !v) { pic(c, 'crown', {}, -5, 24, 0.86); pic(c, 'patch_', {}, 3, 12, 1.05); return true; }
  return false;
}
export const bottle = (c, col, x, y, s) => ready() && pic(c, 't_bottle', { col }, x, y, s);
/** The table under the mirror (n '' or '2'), the wall before the stage: they lie over what stands behind them. */
export const table = (c, n = '') => ready() && pic(c, 'table' + n, {}, 0, 427);
export const wall = (c) => ready() && pic(c, 'wall', {}, 0, 426);
/** The curtain of the theatre, w wide, at the left (side -1) or the right; the short one above it. */
export function drape(c, w, side) { if (!ready() || !P.has('sa_drape')) return false; c.save(); c.translate(side < 0 ? 0 : 560, 408); c.scale(side < 0 ? w / 141 : -w / 141, 1); pic(c, 'drape', {}); c.restore(); return true; }
export const pelmet = (c, y) => ready() && pic(c, 'pelmet', {}, 0, y);
/** The hair that falls over her eyes. */
export const fringe = (c, col, x, y, s) => ready() && pic(c, 'fringe', { hair: col }, x, y, s);
/** A soft card under words that stand on the wall of the room: the furniture behind them stays quiet. */
export function soft(c, x, y, w, h) { if (ready()) K.box(c, x, y, w, h, 12, 'rgba(255,251,255,.86)', 'rgba(122,80,160,.35)', 1.6); }
