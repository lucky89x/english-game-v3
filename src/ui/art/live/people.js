// (23/12, turn 150) The people of the kit as puppets of Blender pictures (tools/boards/people.py): head, hair, hat, clothes, hands, shoes; every part takes its colour from the look,
// so all looks work, also the ones a board makes for itself. Arms and legs bend, so they are drawn here, round and shaded; eyes and mouths too, because they move.
import * as K from '../kit.js';
import * as P from '../pics.js';
export const ready = () => P.has('pe_head_bare') && P.has('pe_body_tee');
const TAU = Math.PI * 2, dark = (a, b) => K.darker(a, b), light = (a, b) => K.lighter(a, b), LINE = '#54301a';
const HAIRY = { short: 'short', spiky: 'spiky', fringe: 'fringe', bob: 'fringe', parted: 'parted', long: 'parted', bun: 'parted', pony: 'parted', plaits: 'parted', curly: 'curly', afro: 'curly', side: 'side' }, BACK = ['bob', 'long', 'plaits', 'pony', 'bun', 'curly', 'afro'];
const egg = (c, x, y, a, b, col, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fillStyle = col; c.fill(); };
const stroke = (c, col, w, trace) => { c.beginPath(); trace(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
/** A picture and, under it, its soft shadow on what is behind. */
const over = (c, name, tint, dy = 1.7, a = 0.2) => { const was = c.globalAlpha; c.globalAlpha = was * a; P.pic(c, name, 0.4, dy, 1, { hair: '#401c08', hat: '#401c08', skin: '#401c08' }); c.globalAlpha = was; P.pic(c, name, 0, 0, 1, tint); };
const hairOf = (L) => ({ hair: L.hair, tie: L.tie || K.C.red });
/** An arm or a leg: round, lighter on the left above. */
function limb(c, pts, w, col) {
  const go = (dx, dy) => () => { c.moveTo(pts[0][0] + dx, pts[0][1] + dy); if (pts.length > 2) c.quadraticCurveTo(pts[1][0] + dx, pts[1][1] + dy, pts[2][0] + dx, pts[2][1] + dy); else c.lineTo(pts[1][0] + dx, pts[1][1] + dy); };
  stroke(c, LINE, w + 1.5, go(0, 0)); stroke(c, dark(col, 0.24), w, go(0, 0)); stroke(c, dark(col, 0.08), w * 0.8, go(-w * 0.07, -w * 0.05)); stroke(c, col, w * 0.6, go(-w * 0.12, -w * 0.08)); stroke(c, light(col, 0.17), w * 0.26, go(-w * 0.2, -w * 0.12));
}
/** What is behind the head and the neck (unit: a head of radius 20). alone: a portrait without a body. */
export function hairBack(c, L, t = 0, alone = false) {
  if (BACK.includes(L.cut)) { const swing = L.cut === 'long' || L.cut === 'plaits' || L.cut === 'pony' ? Math.sin(t * 1.8) * 0.014 : 0; c.save(); c.rotate(swing); P.pic(c, L.cut === 'long' && alone ? 'pe_back_long_alone' : 'pe_back_' + L.cut, 0, 0, 1, hairOf(L)); c.restore(); }
  if (L.hat === 'scarf') P.pic(c, 'pe_scarf_back', 0, 0, 1, { hat: dark(L.hatCol, 0.18) });
}
export const drape = (c, L) => { if (L.hat === 'scarf') P.pic(c, 'pe_scarf_drape', 0, 0, 1, { hat: L.hatCol }); };
function eyesAndMouth(c, L, { mood, t, blink, says }) {
  const deep = L.skin === K.SKIN[4] || L.skin === K.SKIN[3], sad = mood === 'sad' || mood === 'sorry', brow = L.cut === 'none' || L.cut === 'side' ? (L.old ? '#b8b2ac' : '#3a2a22') : dark(L.hair, 0.2), gx = mood === 'think' ? 1.3 : 0, gy = mood === 'think' ? -1.5 : 0, big = mood === 'oh' ? 1.16 : 1;
  for (const k of [-1, 1]) {
    egg(c, k * 11.4, 6.8, 4, 2.7, deep ? 'rgba(226,84,60,.26)' : 'rgba(246,104,96,.34)'); egg(c, k * 11.4, 6.6, 2.5, 1.7, deep ? 'rgba(226,84,60,.14)' : 'rgba(246,104,96,.22)');
    const x = k * 7.3, open = !(mood === 'glad' || mood === 'sleep' || blink);
    if (mood === 'glad') stroke(c, '#38200f', 2.3, () => c.arc(x, 2.9, 3.5, Math.PI * 1.1, Math.PI * 1.9)); else if (mood === 'sleep') stroke(c, '#38200f', 2, () => c.arc(x, 0.2, 3.5, 0.3, Math.PI - 0.3)); else if (blink) stroke(c, '#38200f', 2, () => { c.moveTo(x - 3.1, 1.6); c.quadraticCurveTo(x, 2.6, x + 3.1, 1.6); });
    if (open) { egg(c, x + gx, 1.2 + gy, 3.05 * big, 4.1 * big, '#24130c'); egg(c, x + gx, 3 + gy, 2.1 * big, 1.9 * big, 'rgba(150,84,44,.75)'); egg(c, x + gx - 0.9, -0.5 + gy, 1.25, 1.5, '#ffffff'); egg(c, x + gx + 1.1, 2.9 + gy, 0.6, 0.7, 'rgba(255,255,255,.85)'); }
    const up = mood === 'oh' || mood === 'glad' ? -1.8 : mood === 'think' && k > 0 ? -2.4 : 0; stroke(c, brow, 1.9, () => { if (sad) { c.moveTo(k * 4.4, -8); c.quadraticCurveTo(k * 7.6, -7.4, k * 10.2, -4.8); } else { c.moveTo(k * 4.6, -6 + up); c.quadraticCurveTo(k * 7.8, -8.6 + up, k * 10.8, -5.6 + up); } });
  }
  if (L.freckles) for (const k of [-1, 1]) for (const [a, b] of [[8, 5], [11, 5.4], [9.6, 7.8]]) egg(c, k * a, b, 0.75, 0.7, '#c06a42'); if (L.old) for (const k of [-1, 1]) stroke(c, dark(L.skin, 0.22), 1.1, () => { c.moveTo(k * 13.4, 0.4); c.lineTo(k * 15.2, -0.6); });
  const m = L.tash ? 11 : 9.2, lip = L.beard === 'full' ? '#f0c4b0' : deep ? '#5a2016' : '#9a3a2a';
  if (mood === 'glad' || (mood === 'talk' && says)) {
    const d = mood === 'glad' ? 6 : 3.4 + Math.sin(t * 13) * 1.2, w = mood === 'glad' ? 6.2 : 4.2, trace = () => { c.moveTo(-w, m); c.quadraticCurveTo(0, m + 1.4, w, m); c.bezierCurveTo(w * 0.9, m + d * 0.9, w * 0.4, m + d, 0, m + d); c.bezierCurveTo(-w * 0.4, m + d, -w * 0.9, m + d * 0.9, -w, m); };
    c.save(); c.beginPath(); trace(); c.fillStyle = '#7e2018'; c.fill(); c.clip(); egg(c, 0, m + d + 0.4, w * 0.62, d * 0.46, '#f2857c'); if (mood === 'glad') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-w, m - 1); c.lineTo(w, m - 1); c.lineTo(w * 0.86, m + 1.7); c.quadraticCurveTo(0, m + 2.9, -w * 0.86, m + 1.7); c.fill(); } c.restore(); stroke(c, '#6a2418', 1.1, trace);
  } else if (sad) stroke(c, lip, 1.9, () => c.arc(0, m + 5.6, 4.6, Math.PI + 0.5, -0.5)); else if (mood === 'oh') { egg(c, 0, m + 3, 2.9, 3.6, '#6a2418'); egg(c, 0, m + 3.2, 2.1, 2.8, '#8e2a20'); } else if (mood === 'think') stroke(c, lip, 1.9, () => { c.moveTo(-3, m + 2.4); c.quadraticCurveTo(0.6, m + 2.6, 3.6, m + 1.2); }); else if (mood === 'sleep') egg(c, 0, m + 2.4, 2, 1.5 + Math.sin(t * 2) * 0.6, '#7e2018');
  else { const w = mood === 'calm' ? 4 : 5.6; stroke(c, lip, 2, () => c.arc(0, m - 2.6, w, 0.5, Math.PI - 0.5)); }
  if (mood === 'sorry') { const y = -8 + (t * 0.5 % 1) * 5; egg(c, 14, y, 2, 2.9, '#6cc4f0'); egg(c, 13.4, y - 0.8, 0.7, 1, 'rgba(255,255,255,.85)'); }
}
/** A head in head units; the canvas already stands in its middle. */
export function head(c, L, o) {
  const skin = { skin: L.skin }; if (o.back) hairBack(c, L, o.t, true); if (L.hat !== 'scarf' && L.hat !== 'racer') { P.pic(c, L.elf ? 'pe_ears_elf' : 'pe_ears', 0, 0, 1, skin); if (L.gold) P.pic(c, 'pe_ring_gold'); }
  P.pic(c, 'pe_head_bare', 0, 0, 1, skin); const beardCol = L.beard === 'short' && L.cut === 'none' ? '#3a2a24' : L.hair;
  if (L.beard) over(c, 'pe_beard_' + L.beard, { hair: beardCol }, 1.2, 0.16); eyesAndMouth(c, L, o); if (L.tash) over(c, 'pe_tash', { hair: L.hair }, 1, 0.16); if (L.glasses) P.pic(c, 'pe_glasses');
  const front = HAIRY[L.cut]; if (front && L.hat !== 'scarf' && L.hat !== 'racer') { if (L.hat && L.hat !== 'flowers' && L.hat !== 'leaves' && L.cut !== 'side') { c.save(); c.beginPath(); c.rect(-46, L.hat === 'crown' || L.hat === 'beret' ? -17 : -14.5, 92, 80); c.clip(); over(c, 'pe_hair_' + front, hairOf(L)); c.restore(); } else over(c, 'pe_hair_' + front, hairOf(L), L.cut === 'side' ? 0.6 : 1.7); }
  if (L.hat) over(c, 'pe_hat_' + L.hat, { hat: L.hatCol || K.C.blue }, 2, 0.24);
}
/** The whole person; the kit has worked out the pose q: s, bob, air, sit, walk, arms(side) → [shoulder, elbow, hand]. The canvas stands at the feet, 100 units are the height. */
export function body(c, L, q) {
  const { t, s, walk, sit } = q, skirt = L.kind === 'dress' || L.kind === 'robe', leg = L.legs || '#4a4a68', kind = ['tee', 'stripes', 'dots', 'dress', 'robe', 'apron', 'coat', 'chef', 'overall', 'vest'].includes(L.kind) ? L.kind : 'tee', shoe = { shoe: L.shoe || '#6a3f22' };
  if (L.wings) for (const k of [-1, 1]) { c.save(); c.translate(k * 5, -44); c.scale(k * (0.9 + 0.14 * Math.sin(t * 9)), 1); P.pic(c, 'pe_wing', 0, 0, 1, { wings: L.wings }); c.restore(); }
  c.save(); c.translate(0, -72 + q.air); c.scale(1.15, 1.15); hairBack(c, L, t); c.restore();
  for (const k of [-1, 1]) if (sit) { limb(c, [[k * 7, -21], [k * 12, -13]], 8.4, skirt ? L.skin : leg); P.pic(c, 'pe_shoe', k * 13, -10, 0.95, shoe); } else { const f = s * k * 9, up = Math.max(0, s * k) * 4; if (L.kind !== 'robe' || walk) limb(c, [[k * 6.4, -22], [k * 6.8 + f, -6 - up]], skirt ? 6.4 : 8.6, skirt ? L.skin : leg); c.save(); c.translate(k * 7.4 + f + 0.8, -4 - up); c.scale(k < 0 && !walk ? -1 : 1, 1); P.pic(c, 'pe_shoe', 0, 0, 0.98, shoe); c.restore(); }
  const sleeve = L.kind === 'vest' ? '#fff3dc' : L.top, arm = (side) => { const [a, e, h] = q.arms(side); limb(c, [a, e, h], 7.2, sleeve); const k = side ? -1 : 1; c.save(); c.translate(h[0], h[1]); c.scale(k, 1); P.pic(c, 'pe_hand', 0, 0, 1.02, { skin: L.skin }); c.restore(); return h; };
  if (q.front) arm(1); P.pic(c, 'pe_body_' + kind, 0, 0, 1, { top: L.top, belt: dark(L.top, 0.3), hem: light(L.top, 0.5), legs: leg, apron: L.apron || '#ffffff' });
  if (L.extra) P.pic(c, 'pe_extra_' + L.extra); if (L.shawl) P.pic(c, 'pe_extra_shawl', 0, 0, 1, { shawl: L.shawl });
  c.save(); c.translate(0, -72 + q.air); c.scale(1.15, 1.15); drape(c, L); c.restore(); if (!q.front) arm(1); let at = null; if (q.early) at = arm(0);
  if (q.thing && q.early) { K.item(c, q.thing, at[0] + 2, at[1] - q.itemSize * 0.42, q.itemSize, { t, hand: true }); P.pic(c, 'pe_hand', at[0], at[1], 0.94, { skin: L.skin }); }
  c.save(); c.translate(0, -72 + q.air); c.scale(1.15, 1.15); head(c, L, { ...q.face, back: false }); c.restore(); if (!q.early) arm(0);
}
