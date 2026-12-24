// (24/12, turn 151) The Card Vault, the single pictures: the figures on the cards, the candle, the round door, what a child holds, the two hosts, the idea cards and the
// ground of the level map. The board: vault_art.js. Pictures: atlas b_vault, scenes lantern_vault_* (tools/boards/b_vault.py, scenes_lantern_vault.py); while they are
// not there simple canvas drawings.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

export const GOLD = '#ffd46a', NIGHT = '#241c34', PALE = '#fff0cc';
const LEO = { ...K.LOOKS.chef }, JADE = { skin: K.SKIN[2], hair: K.HAIR.black, cut: 'long', top: '#2fa08c', kind: 'robe', legs: '#1f6a62', shoe: '#2a3a3a', gold: true };
export const hostOf = (theme) => (theme === 'crystal' ? { name: 'Jade', look: JADE } : { name: 'Leo', look: LEO });
/** The face on the level map: the scene of the map is drawn first and says who is at home. */
export const KEEPER = { ...LEO };
const COLD = new Set(['crystal']), cold = (theme) => COLD.has(theme);

// ---------------------------------------------------------------- the figures of the cards, in a box of about 80 round (0, 0)
const eyes = (c, y = -4, d = 7, col = '#2a2030') => { for (const q of [-1, 1]) K.oval(c, q * d, y, 2.8, 3.6, col, null); };
const FLAT = {
  key: (c) => K.item(c, 'key', 0, 0, 74), lamp: (c) => K.item(c, 'lantern', 0, 0, 78), umbrella: (c) => K.item(c, 'umbrella', 0, 0, 78), cake: (c) => K.item(c, 'cake', 0, 2, 76), dragon: (c) => K.animal(c, 'dragon', 0, 34, 74, { shade: false }), gold: (c) => K.star(c, 0, 0, 34, GOLD),
  bat: (c) => { for (const s of [-1, 1]) K.at(c, 0, 0, { sx: s }, () => K.shape(c, () => { c.moveTo(0, 0); c.quadraticCurveTo(14, -26, 38, -18); c.quadraticCurveTo(30, -8, 34, 8); c.quadraticCurveTo(20, 0, 14, 14); c.lineTo(0, 6); }, '#6a5494')); K.oval(c, 0, 2, 13, 16, '#7a62a8'); eyes(c, -2, 5, '#ffe28a'); },
  ghost: (c) => { K.shape(c, () => { c.moveTo(-24, 30); c.quadraticCurveTo(-30, -36, 0, -36); c.quadraticCurveTo(30, -36, 24, 30); c.quadraticCurveTo(16, 18, 8, 30); c.quadraticCurveTo(0, 18, -8, 30); c.quadraticCurveTo(-16, 18, -24, 30); }, '#eef2ff'); eyes(c, -10); K.oval(c, 0, 4, 4, 5, '#4a4664', null); },
  shield: (c) => { K.shape(c, () => { c.moveTo(-26, -24); c.lineTo(0, -32); c.lineTo(26, -24); c.quadraticCurveTo(26, 18, 0, 34); c.quadraticCurveTo(-26, 18, -26, -24); }, '#3f9a8c'); K.star(c, 0, -2, 12, GOLD); },
  potion: (c) => { K.box(c, -7, -34, 14, 20, 3, '#c89a68'); K.oval(c, 0, 10, 24, 24, '#fff4e0'); K.oval(c, 0, 13, 19, 17, '#e0607a', null); K.oval(c, -8, 4, 4, 6, '#ffd0d8', null); },
  doctor: (c) => K.face(c, 'grandma', 0, 0, 30), thief: (c) => { K.oval(c, 0, 0, 26, 28, '#f2c096'); K.shape(c, () => { c.moveTo(-28, -8); c.quadraticCurveTo(0, -48, 28, -8); }, '#3a4060'); K.box(c, -25, -10, 50, 14, 6, '#2a2a3a'); eyes(c, -3, 9, '#ffffff'); },
  wind: (c) => { K.item(c, 'cloud', -6, -8, 62); for (const y of [12, 22, 32]) K.bend(c, [-26, y], [4, y - 8], [30, y], '#8fc4e8', 4); },
  cloak: (c) => K.shape(c, () => { c.moveTo(-10, -32); c.lineTo(10, -32); c.quadraticCurveTo(34, 0, 30, 34); c.quadraticCurveTo(0, 24, -30, 34); c.quadraticCurveTo(-34, 0, -10, -32); }, '#b8405a'), mirror: (c) => { K.oval(c, 0, -8, 22, 26, '#d8a040'); K.oval(c, 0, -8, 16, 20, '#cfeaf6'); K.box(c, -5, 16, 10, 20, 4, '#d8a040'); },
  broom: (c) => { K.line(c, [[14, -34], [-6, 8]], '#5a3414', 8); K.line(c, [[14, -34], [-6, 8]], '#c88a4a', 4.5); K.shape(c, () => { c.moveTo(-14, 2); c.lineTo(4, 10); c.quadraticCurveTo(6, 26, 2, 36); c.lineTo(-34, 24); c.quadraticCurveTo(-22, 14, -14, 2); }, '#e8b84a'); for (let i = 0; i < 4; i++) K.line(c, [[-10 + i * 4, 10 + i * 2], [-24 + i * 7, 26 + i * 2.6]], '#a8782a', 1.8); K.line(c, [[-15, 4], [5, 13]], '#c8405a', 5); },
  wand: (c) => { K.line(c, [[-26, 32], [10, -10]], '#2a1c30', 9); K.line(c, [[-26, 32], [10, -10]], '#6a4a9a', 5.5); K.star(c, 16, -16, 19, GOLD); K.star(c, -16, -20, 7, '#fff6c8', null); K.star(c, 24, 18, 6, '#fff6c8', null); },
  moon: (c) => { K.shape(c, () => { c.arc(0, 0, 32, -1.1, 2.3); c.quadraticCurveTo(18, 14, 14.5, -28.5); }, '#ffe89a'); K.line(c, [[4, 4], [12, 4]], '#6a5a3a', 2.6); K.label(c, 'z', -18, -14, 20, '#ffffff'); K.label(c, 'z', -4, -28, 14, '#ffffff'); },
  copycat: (c) => K.animal(c, 'cat', 0, 34, 74, { shade: false }), eraser: (c) => { K.at(c, 0, 0, { r: -0.3 }, () => { K.box(c, -34, -16, 68, 32, 7, '#f08aa0'); K.box(c, -8, -16, 42, 32, 7, '#5a8ad0'); K.line(c, [[4, -10], [4, 10]], '#ffffff', 3); }); },
  warden: (c) => { K.shape(c, () => { c.moveTo(-26, 32); c.lineTo(-27, -4); c.quadraticCurveTo(-24, -32, 0, -34); c.quadraticCurveTo(24, -32, 27, -4); c.lineTo(26, 32); }, '#aab4c8'); K.box(c, -22, -8, 44, 14, 5, '#2a2436'); for (const q of [-1, 1]) K.oval(c, q * 9, -1, 4, 4, '#ffd46a', null); K.bend(c, [0, -34], [16, -50], [30, -30], '#d8405a', 8); K.bend(c, [0, 14], [-12, 22], [-22, 16], '#f4efe4', 6); K.bend(c, [0, 14], [12, 22], [22, 16], '#f4efe4', 6); },
  bell: (c) => { K.shape(c, () => { c.moveTo(-26, 20); c.quadraticCurveTo(-18, 10, -18, -8); c.quadraticCurveTo(-16, -30, 0, -30); c.quadraticCurveTo(16, -30, 18, -8); c.quadraticCurveTo(18, 10, 26, 20); }, GOLD); K.oval(c, 0, 26, 6, 6, '#a8702a'); },
};
/** The figure of a card: kind is a value of KINDS; size: how wide it may be. */
export function figure(c, kind, x, y, size, o = {}) {
  P.want('b_vault'); K.at(c, x, y, { s: size / 80, r: o.r || 0, a: o.a === undefined ? 1 : o.a, sx: o.sx || 1 }, () => { if (P.has('vt_' + kind)) P.pic(c, 'vt_' + kind, 0, 0, 1); else FLAT[kind](c); });
}

// ---------------------------------------------------------------- the candle
const WAX = 15;
/** A candle of n pieces; its foot at (x, y). burn: 0-1, how much of the top piece has melted. */
export function candle(c, x, y, n, t, { burn = 0, theme = '', out = false } = {}) {
  const r = 19; if (P.has('vt_stick')) P.pic(c, cold(theme) ? 'vt_stick_c' : 'vt_stick', x, y, 1); else { K.oval(c, x, y + 6, 34, 9, '#b8843a'); K.box(c, x - 8, y - 4, 16, 9, 3, '#d8a84e'); }
  for (let i = 0; i < n; i++) { const yy = y - 6 - i * WAX, h = i === n - 1 ? WAX * (1 - burn) : WAX, w = r * (i === n - 1 && burn ? 1 + burn * 0.25 : 1); if (h < 1) continue; if (P.has('vt_wax')) K.at(c, x, yy, { sx: w / r, sy: h / WAX }, () => P.pic(c, 'vt_wax', 0, 0, 1)); else { K.box(c, x - w, yy - h, w * 2, h + 2, 5, i % 2 ? '#ffe9c4' : '#fff6e0', '#c8965a', 1.8); } }
  const top = y - 6 - (n - (n ? burn : 0)) * WAX; if (out || !n) { for (let i = 0; i < 3; i++) K.oval(c, x + Math.sin(t * 2 + i) * 4, y - 14 - i * 11 - (t * 9 % 9), 4 + i, 3 + i, `rgba(210,205,225,${0.4 - i * 0.12})`, null); return; }
  K.line(c, [[x, top + 1], [x, top - 6]], '#4a3020', 2.6); const f = 1 + Math.sin(t * 11) * 0.07 + Math.sin(t * 17) * 0.04, low = n <= 1 ? 0.75 + Math.sin(t * 6) * 0.15 : 1, g = c.createRadialGradient(x, top - 14, 2, x, top - 14, 54); g.addColorStop(0, 'rgba(255,214,120,.6)'); g.addColorStop(1, 'rgba(255,190,90,0)'); K.oval(c, x, top - 14, 54, 54, g, null);
  K.at(c, x, top - 5, { sx: low, sy: f * low }, () => { K.shape(c, () => { c.moveTo(0, 2); c.bezierCurveTo(-11, -4, -7, -14, 0, -26); c.bezierCurveTo(7, -14, 11, -4, 0, 2); }, '#ff9a34', null); K.shape(c, () => { c.moveTo(0, 1); c.bezierCurveTo(-6, -3, -4, -9, 0, -16); c.bezierCurveTo(4, -9, 6, -3, 0, 1); }, '#fff0a8', null); });
}

// ---------------------------------------------------------------- the round door
/** The door in front of its hole: middle (x, y), r: half its size. open: 0-1; locks: how many, on: how many keys are in. inside: what lies behind it. */
export function door(c, x, y, r, { open = 0, locks = 2, on = 0, t = 0, theme = '', find = null } = {}) {
  const k = K.ease(K.clamp(open)); if (k > 0) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, '#fff3c0'); g.addColorStop(0.6, '#f0b050'); g.addColorStop(1, '#8a4a20'); K.oval(c, x, y, r * 0.94, r * 0.94, g, null); for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.3; K.poly(c, [[x, y], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92], [x + Math.cos(a + 0.2) * r * 0.92, y + Math.sin(a + 0.2) * r * 0.92]], 'rgba(255,250,210,.22)', null); } if (find) { K.oval(c, x, y + r * 0.56, r * 0.6, r * 0.13, 'rgba(90,40,10,.3)', null); if (find === 'cat' || find === 'snail') K.animal(c, find, x, y + r * 0.56, r * 1.05, { t }); else K.item(c, find, x, y + r * 0.02, r * 1.1, { t }); } }
  K.at(c, x - r * k * 0.98, y, { sx: 1 - k * 0.86 }, () => { const u = r * k * 0.98; if (P.has('vt_door')) P.pic(c, cold(theme) ? 'vt_door_c' : 'vt_door', 0, 0, r / 88); else { K.oval(c, 0, 0, r, r, cold(theme) ? '#5a9aa8' : '#b8823a'); K.oval(c, 0, 0, r * 0.8, r * 0.8, cold(theme) ? '#7cc4cc' : '#d8a450'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; K.line(c, [[0, 0], [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62]], '#7a4a20', 7); } K.oval(c, 0, 0, r * 0.24, r * 0.24, '#f2cc78'); } void u;
    for (let i = 0; i < locks; i++) { const lx = (i - (locks - 1) / 2) * r * 0.44, ly = r * 0.5, lit = i < on; if (lit) K.oval(c, lx, ly, 15, 15, 'rgba(255,240,150,.55)', null); K.oval(c, lx, ly, 10.5, 10.5, lit ? '#ffe88a' : '#3a2a24', '#5a3a1a', 2.4); if (lit) { K.at(c, lx, ly, { r: 0 }, () => figure(c, 'key', 0, 0, 24)); } else { K.oval(c, lx, ly - 2, 3, 3, '#0f0a0a', null); K.poly(c, [[lx - 1.6, ly - 1], [lx + 1.6, ly - 1], [lx + 2.8, ly + 6], [lx - 2.8, ly + 6]], '#0f0a0a', null); } } });
}

// ---------------------------------------------------------------- the room behind everything
const walls = (theme) => K.layer(560, 560, (c) => { const cool = cold(theme), g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, cool ? '#1d3a4e' : '#3b2b44'); g.addColorStop(0.4, cool ? '#2a5668' : '#55405a'); g.addColorStop(1, cool ? '#1a3040' : '#2c2034'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) K.box(c, i * 68 - 30 + (r % 2) * 32, r * 38 + 2, 64, 34, 6, `rgba(255,240,220,${0.04 + K.chance(r * 9 + i) * 0.05})`, null); c.fillStyle = cool ? '#3a6a78' : '#7a5238'; c.fillRect(0, 192, 560, 8); });
const WALL = { warm: walls(''), cool: walls('crystal') };
export const room = (c, theme) => { if (!P.scene(c, cold(theme) ? 'lantern_vault_cave' : 'lantern_vault_room', 0, 0, 560, 560)) (cold(theme) ? WALL.cool : WALL.warm).draw(c); };

// ---------------------------------------------------------------- the idea cards (420 x 168) and the map
const slip = (c, x, y, w, h, kind, text, o = {}) => { K.at(c, x, y, { r: o.r || 0 }, () => { K.box(c, -w / 2, -h / 2 + 4, w, h, 10, 'rgba(20,10,20,.35)', null); K.box(c, -w / 2, -h / 2, w, h, 10, o.gold ? '#ffe9a4' : '#fff8e6', o.gold ? '#c8922a' : '#6a4420', 2.6); figure(c, kind, -w / 2 + (kind === 'broom' ? 22 : 30), 0, kind === 'broom' ? 33 : 46); K.para(c, text, -w / 2 + 56, -h / 2 + 4, w - 64, h - 8, { max: 17, min: 15, align: 'left' }); }); };
const shelf = (c, theme) => { if (P.scene(c, cold(theme) ? 'lantern_vault_cave' : 'lantern_vault_room', 0, -8, 420, 420)) return; const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, '#4a3a5a'); g.addColorStop(1, '#2c2034'); c.fillStyle = g; c.fillRect(0, 0, 420, 168); };
const gain = (c, x, y, n, t, bad) => { const k = K.pop(K.clamp((t % 3.2) * 2 - 1.4)); K.at(c, x, y, { s: Math.max(0.01, k) }, () => { K.box(c, -34, -17, 68, 34, 12, bad ? '#ffd6cc' : '#dff2cc', bad ? K.C.bad : K.C.good, 2.4); K.label(c, n, -11, 1, 19, bad ? '#a03020' : '#2f6a2a'); K.heart(c, 15, 1, 9); }); };
export const IDEAS = [
  (c, t, theme) => { shelf(c, theme); slip(c, 118, 54, 206, 74, 'bat', 'This bat is nice. It gives you one heart.', { r: -0.03 }); slip(c, 118, 126, 206, 62, 'potion', 'It is bad! You lose one heart.', { r: 0.02 }); gain(c, 266, 54, '+1', t); gain(c, 266, 126, '−1', t + 0.3, true); K.stampPerson(c, hostOf(theme).look, 356, 158, 116, { mood: 'glad', arm: 'up', t }); },
  (c, t, theme) => { shelf(c, theme); const on = t % 4 > 2; slip(c, 126, 84, 226, 92, 'key', 'You may take this key only if you have a shield.'); K.box(c, 262, 40, 66, 84, 12, 'rgba(255,248,226,.9)', '#6a4420', 2.4); if (on) figure(c, 'shield', 295, 74, 48); else K.oval(c, 295, 74, 19, 21, null, '#a08a70', 2.4); if (on) K.tick(c, 295, 110, 12); else K.cross(c, 295, 110, 12); K.stampPerson(c, hostOf(theme).look, 374, 160, 104, { mood: on ? 'glad' : 'think', t }); },
  (c, t, theme) => { shelf(c, theme); slip(c, 112, 48, 200, 70, 'cloak', 'Keep this card. Play it later!', { r: -0.04 }); slip(c, 112, 122, 200, 66, 'dragon', 'You lose two hearts.', { r: 0.02 }); const k = K.ease(K.clamp((t % 4) / 1.4)); K.at(c, 214 + k * 66, 50 + k * 70, { s: 1 }, () => figure(c, 'cloak', 0, 0, 44)); if (k >= 1) K.tick(c, 310, 118, 12); K.stampPerson(c, hostOf(theme).look, 368, 160, 108, { mood: k >= 1 ? 'glad' : 'happy', arm: k >= 1 ? 'up' : 'down', t }); },
  (c, t, theme) => { shelf(c, theme); const k = K.clamp((t % 4.4) / 1.6 - 0.5), a = K.ease(k); slip(c, 114, 50, 208, 74, 'broom', 'The broom sweeps away the card under this one.', { r: -0.03 }); if (a < 1) K.at(c, a * 190, a * -20, { a: 1 - a * a, r: a * 0.4 }, () => slip(c, 114, 126, 208, 62, 'dragon', 'The dragon takes three hearts!')); else K.box(c, 12, 97, 204, 58, 10, 'rgba(20,12,28,.3)', 'rgba(255,230,180,.5)', 2); if (k > 0 && k < 1) figure(c, 'broom', 90 + a * 200, 122, 62, { r: Math.sin(t * 14) * 0.3 }); K.stampPerson(c, hostOf(theme).look, 362, 160, 110, { mood: a >= 1 ? 'glad' : 'think', arm: a >= 1 ? 'up' : 'down', t }); },
  (c, t, theme) => { shelf(c, theme); const w = ['Every', 'Only', 'No'][Math.floor(t / 1.5) % 3]; K.box(c, 84, 18, 250, 76, 10, '#e9dfcb', '#7a6248', 3); K.label(c, `${w === 'Every' ? 'All' : w} bats can hurt you.`, 209, 57, 21, K.TEXT, { max: 232 }); figure(c, 'warden', 46, 60, 74); ['All', 'Only', 'No'].forEach((s, i) => { const on = s === (w === 'Every' ? 'All' : w); K.box(c, 62 + i * 92, 108 - (on ? 3 : 0), 84, 42, 9, on ? '#ffe9a0' : '#fffaec', on ? '#f08a1e' : '#6a4420', on ? 4 : 2.4); K.label(c, s, 104 + i * 92, 130 - (on ? 3 : 0), 20, K.TEXT); }); K.stampPerson(c, hostOf(theme).look, 380, 160, 100, { mood: 'think', t }); },
];
const plainMap = (theme) => K.layer(560, 560, (c) => { const cool = cold(theme), g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, cool ? '#28506a' : '#4a3a62'); g.addColorStop(1, cool ? '#3f8a90' : '#8a6248'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 7; i++) K.box(c, -10, 120 + i * 34, 580, 32, 6, cool ? `rgba(180,240,240,${0.1 + i * 0.03})` : `rgba(255,220,170,${0.08 + i * 0.03})`, null); });
const FLOOR = { warm: plainMap(''), cool: plainMap('crystal') };
export function scene(c, t, theme) {
  for (const k of Object.keys(KEEPER)) delete KEEPER[k]; Object.assign(KEEPER, hostOf(theme).look); const cool = cold(theme); P.want('b_vault'); if (!P.scene(c, cool ? 'lantern_vault_map_cave' : 'lantern_vault_map', 0, 0, 560, 560)) { (cool ? FLOOR.cool : FLOOR.warm).draw(c); door(c, 280, 128, 40, { theme, locks: 2, on: 0, t }); }
  for (const [x, y] of [[52, 150], [508, 150]]) { const g = c.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, `rgba(255,214,120,${0.3 + Math.sin(t * 5 + x) * 0.05})`); g.addColorStop(1, 'rgba(255,190,90,0)'); K.oval(c, x, y, 46, 46, g, null); }
}
