// (23/12) Robot Builder, the pictures of the last two levels (rules of play: ui/deep/robot.js; the robot, the shelf and the track: ui/deep/robot_art.js, whose
// painter(g, late) takes these). shop: level 4, a tired robot on the belt and the ticket with the changes. fair: level 5, two robots side by side, the
// fairground behind the track in the morning, by day, in the dark and in the storm, the four robots of the child, the news and the great end.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import * as S from '../../core/deep/robot.js';
import { painter, scene, robot, still, crisp, partPic, outside, workshop, spannerPic, ideaBack, PAINT, CARD, AT, MAPBACK } from './robot_art.js';
import * as A3 from './robot_art3.js';

const { INK } = K, FEET = [96, 505], LAND = 424, NIGHT = '#141c44', STORM = '#2c3856';
export const AT5 = { bot: (i) => ({ x: 6, y: 121 + i * 207, w: 188, h: 202 }), other: { x: 10, y: 510, w: 178, h: 46 }, crew: (i) => ({ x: 9 + i * 136, y: 184, w: 134, h: 266 }), go: { x: 170, y: 484, w: 220, h: 62 } };
const COLS = ['#e8604a', '#f5be2e', '#4a97dc', '#5cae58', '#b06cc8', '#f28ab0'];

// ---------------------------------------------------------------- the ticket and the tired robot
const blob = (c, part, x, y, k = 0.62) => { if (PAINT[part]) { K.box(c, x - 13, y - 9, 26, 18, 6, PAINT[part], INK, 2); K.box(c, x - 9, y - 6, 12, 4, 2, 'rgba(255,255,255,.6)', null); } else partPic(c, part, x, y - 1, k); };
/** The ticket on the wall: how many parts must be changed, and what has been changed so far (old, arrow, new). full: 0-0.6 after a try to change too much. */
function ticket(c, g, x, y, w, name = '') {
  const n = g.q.max, list = S.changes(g.q.from, g.robot).sort((a, b) => !a.now - !b.now), h = 32 + n * 39; K.at(c, x + w / 2 + K.shake(1 - g.full / 0.6, 6), y, {}, () => {
    K.box(c, -w / 2, 4, w, h, 9, 'rgba(60,30,10,.22)', null); K.box(c, -w / 2, 0, w, h, 9, '#fffbea', g.full > 0 ? K.C.bad : '#8a5630', 3.4); K.box(c, -w / 2 + 2, 2, w - 4, 26, 7, '#f28a30', null); K.oval(c, 0, -1, 5, 5, '#e5482f', INK, 2);
    K.label(c, name ? `${name}: change ${n}` : `Change ${n} parts`, 0, 16, 16.5, '#ffffff', { halo: '#8a4410', max: w - 14 });
    for (let i = 0; i < n; i++) { const q = list[i], yy = 49 + i * 39; if (i) K.line(c, [[-w / 2 + 10, yy - 20], [w / 2 - 10, yy - 20]], '#e6d6ae', 1.8); K.oval(c, -w / 2 + 17, yy, 9.5, 9.5, q && q.now ? K.C.good : '#e9dcbb', INK, 1.8); K.label(c, String(i + 1), -w / 2 + 17, yy + 0.5, 15, q && q.now ? '#ffffff' : '#8a7a54');
      if (!q) { for (let k = 0; k < 3; k++) K.oval(c, -6 + k * 18, yy, 3.4, 3.4, '#d8c79a', null); continue; } blob(c, q.old, -28, yy); K.line(c, [[-46, yy + 13], [-10, yy - 13]], K.C.bad, 4); K.arrow(c, 14, yy, 10); if (q.now) blob(c, q.now, 56, yy); else K.label(c, '?', 56, yy, 24, K.C.orange); }
  });
}
/** A plaster, a loose spring and a little smoke: this robot needs help. */
function hurt(c, t) {
  K.at(c, -30, -158, { r: -0.5 }, () => { K.box(c, -17, -6.5, 34, 13, 6, '#f6d3a8', INK, 2.2); K.box(c, -6, -6.5, 12, 13, 0, '#fbe6cc', null); for (const k of [-3, 3]) K.oval(c, k, 0, 1.3, 1.3, '#c98a5a', null); });
  K.at(c, 34, -84, { r: 0.4 }, () => K.box(c, -14, -5.5, 28, 11, 5, '#f6d3a8', INK, 2)); for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; K.oval(c, 62 + Math.sin(q * 6 + i) * 7, -150 - q * 62, 6 + q * 9, 5 + q * 8, `rgba(110,118,134,${0.5 * (1 - q)})`, null); }
}
/** The robot on the belt with its ticket (level 4, and the one that was sent in level 5). */
function onBelt(c, g, t, A, name = '') {
  const inn = K.ease(K.clamp(A.qT / 0.5)), all = !S.missing(g.robot, 2) && S.changes(g.q.from, g.robot).length === g.q.max, slide = g.fixing || g.q.call ? 0 : (1 - inn) * 210, well = g.q.call || g.q.of; K.shadow(c, FEET[0] - slide, FEET[1] + 1, 62, 6, 0.3);
  K.at(c, FEET[0] - slide, FEET[1], { s: 0.76 }, () => { robot(c, g.robot, { t, look: all ? 'glad' : well ? 'happy' : 'sorry', pop: A.pop, roll: (1 - inn) * -8, arm: all ? 0.35 : 0 }); if (!all && !well) hurt(c, t); }); ticket(c, g, 9, 124, 182, name);
}
const lampsRow = (c, x0, x1, y, dip, n, on) => { const p = (k) => [x0 + (x1 - x0) * k, y + Math.sin(k * Math.PI) * dip]; K.line(c, Array.from({ length: 13 }, (_, i) => p(i / 12)), '#4a3a34', 1.8); for (let i = 0; i <= n; i++) { const [a, b] = p(i / n); if (on) K.oval(c, a, b + 5, 10, 10, 'rgba(255,226,120,.32)', null); K.oval(c, a, b + 5, 4.4, 5, on ? ['#ffe36e', '#ff9a7a', '#8fe0ff', '#b4f08a'][i % 4] : '#69708a', INK, 1.4); } };
const CHANGE_HINT = 'The green parts are on the robot now. Which ones must change?';
export const shop = {
  room: (c) => {      // the repair shop: a wooden wall with tools, no window
    if (A3.scene(c, 'robot_repair', 0, 0, 560, 560)) { for (const [x, r] of [[24, 0.2], [176, -0.2]]) spannerPic(c, x, 262, 0.62, r); K.label(c, 'REPAIR SHOP', 100, 260, 15.5, '#fff6dc', { halo: '#6a3c14' }); return; }
    workshop(c, true); K.box(c, 4, 238, 192, 40, 6, '#c98a4a', '#6a4420', 2.6); K.line(c, [[8, 250], [192, 250]], '#e8b47a', 2); for (const [x, r] of [[24, 0.2], [176, -0.2]]) spannerPic(c, x, 262, 0.62, r); K.label(c, 'REPAIR SHOP', 100, 260, 15.5, '#fff6dc', { halo: '#6a3c14' });
  },
  left: (c, g, t, A) => onBelt(c, g, t, A), note: (g) => (g.q.of ? 'An old friend!' : ''), hint: () => CHANGE_HINT,
  owner: (c, r, x, t, i) => { if (r.who) K.stampPerson(c, r.who, x + (i % 2 ? -34 : 34), 497, 92, { mood: 'glad', arm: 'up', hop: Math.max(0, Math.sin(t * 4 + i)) * 0.2 }); },
};

// ---------------------------------------------------------------- the fairground
const shade = (mode) => (col) => (mode === 'dark' ? K.mix(col, NIGHT, 0.74) : mode === 'storm' ? K.mix(col, STORM, 0.6) : mode === 'lit' ? K.mix(col, '#5a3a7a', 0.12) : col);
/** The big wheel. u: how far it has turned; built: false = half of the cabins are still missing. */
const veilOf = (mode) => (mode === 'dark' ? [NIGHT, 0.74] : mode === 'storm' ? [STORM, 0.6] : null);
export function wheel(c, x, y, R, u, mode, built = true) {
  if (A3.wheel(c, x, y, R, u, { lit: mode === 'lit', half: !built, veil: veilOf(mode), cols: COLS })) return;
  const f = shade(mode), lit = mode === 'lit', edge = mode === 'dark' ? '#0c1230' : INK; for (const k of [-1, 1]) K.limb(c, [[x, y], [x + k * R * 0.62, LAND]], 7, f('#c8d0dc'), edge, 2.4); K.arc(c, x, y, R, 0, K.TAU, edge, 8); K.arc(c, x, y, R, 0, K.TAU, f('#f2f5fa'), 4); K.arc(c, x, y, R * 0.72, 0, K.TAU, f('#c8d0dc'), 3);
  for (let i = 0; i < 10; i++) { const a = u + i * K.TAU / 10; K.line(c, [[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]], f('#dfe6ee'), 2.2); if (lit) K.oval(c, x + Math.cos(a + 0.31) * R, y + Math.sin(a + 0.31) * R, 4.4, 4.4, '#fff0a0', null); }
  for (let i = 0; i < 10; i++) { if (!built && i % 2) continue; const a = u + i * K.TAU / 10, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R, col = f(COLS[i % 6]); if (lit) K.oval(c, px, py + 9, 19, 18, 'rgba(255,226,120,.26)', null); K.box(c, px - 11, py + 4, 22, 14, 5, col, edge, 2); K.box(c, px - 9, py - 1, 18, 8, 2, lit ? '#fff3b0' : f('#e4f4fb'), edge, 1.6); K.poly(c, [[px - 13, py - 1], [px + 13, py - 1], [px, py - 10]], col, edge, 2); }
  K.oval(c, x, y, 11, 11, f('#f5be2e'), edge, 2.6); K.star(c, x, y, 7, f('#ffffff'), null);
}
function tent(c, x, w, h, col, mode, built = true) {
  const f = shade(mode), a = f(col), b = f('#fff6e4'), edge = mode === 'dark' ? '#0c1230' : INK, top = LAND - h; if (!built) { for (const k of [-1, 0, 1]) K.line(c, [[x + k * w * 0.42, LAND], [x + k * w * 0.3, top + 26]], f('#c98a4a'), 5); K.box(c, x - w * 0.4, LAND - 22, w * 0.8, 22, 8, a, edge, 2.2); K.line(c, [[x - w * 0.3, LAND - 14], [x + w * 0.3, LAND - 14]], b, 4); return; }
  for (let i = 0; i < 6; i++) K.box(c, x - w / 2 + i * w / 6, top + h * 0.42, w / 6 + 0.6, h * 0.58, 0, i % 2 ? b : a, null); K.box(c, x - w / 2, top + h * 0.42, w, h * 0.58, 0, null, edge, 2.4); K.poly(c, [[x - 13, LAND], [x - 9, top + h * 0.58], [x + 9, top + h * 0.58], [x + 13, LAND]], mode === 'lit' ? '#ffe9a0' : f('#5a3a5a'), edge, 2);
  for (let i = 0; i < 6; i++) K.poly(c, [[x, top], [x - w * 0.58 + i * w * 1.16 / 6, top + h * 0.44], [x - w * 0.58 + (i + 1) * w * 1.16 / 6, top + h * 0.44]], i % 2 ? a : b, null); K.poly(c, [[x, top], [x - w * 0.58, top + h * 0.44], [x + w * 0.58, top + h * 0.44]], null, edge, 2.4); K.line(c, [[x, top], [x, top - 18]], edge, 2.4); K.poly(c, [[x, top - 18], [x + 17, top - 12], [x, top - 6]], f('#e5482f'), edge, 1.8);
}
function clock(c, x, h, mode) { const f = shade(mode), edge = mode === 'dark' ? '#0c1230' : INK; K.box(c, x - 22, LAND - h, 44, h, 3, f('#d9a877'), edge, 2.6); for (let i = 0; i < 5; i++) K.line(c, [[x - 20, LAND - h * 0.6 + i * 26], [x + 20, LAND - h * 0.6 + i * 26]], f('#b9824f'), 1.8); K.poly(c, [[x - 28, LAND - h], [x + 28, LAND - h], [x, LAND - h - 44]], f('#b8553c'), edge, 2.6); K.oval(c, x, LAND - h + 24, 15, 15, mode === 'lit' ? '#fff3b0' : f('#fffbea'), edge, 2.4); K.line(c, [[x, LAND - h + 24], [x, LAND - h + 14]], edge, 2.4); K.line(c, [[x, LAND - h + 24], [x + 7, LAND - h + 27]], edge, 2.4); for (const y of [0.42, 0.62]) K.box(c, x - 7, LAND - h * y, 14, 20, 6, mode === 'lit' ? '#ffe36e' : f('#6b5a78'), edge, 2); }
/** The wheel stands behind the tents: it is painted first, on a sheet of its own. */
const BEHIND = new Map(), behind = (c, mode, built) => { let l = BEHIND.get(mode); if (!l) BEHIND.set(mode, l = K.layer(700, LAND + 4, (d) => wheel(d, 236, LAND - 138, 104, 0.2, mode, built))); l.draw(c); };
/** All that stands on the fairground, 700 wide. mode: morning | day | dark | storm | lit. turning: the wheel is drawn by somebody else. */
function ground(c, mode, turning = false) {
  const built = mode !== 'morning', lit = mode === 'lit'; if (A3.fairScene(c, mode, veilOf(mode), 700, LAND + 4)) { if (!turning) { c.save(); c.globalCompositeOperation = 'destination-over'; behind(c, mode, built); c.restore(); } return; } clock(c, 512, 196, mode); if (!turning) wheel(c, 236, LAND - 138, 104, 0.2, mode, built); tent(c, 66, 120, 112, COLS[0], mode); tent(c, 398, 112, 96, COLS[2], mode, built); tent(c, 622, 118, 116, COLS[3], mode, built);
  if (built) { lampsRow(c, 66, 236, LAND - 128, 26, 8, lit); lampsRow(c, 398, 512, LAND - 116, 20, 6, lit); lampsRow(c, 512, 640, LAND - 142, 22, 6, lit); } else for (const [x, s] of [[320, 1], [350, 0.8], [566, 0.9]]) { K.box(c, x - 15 * s, LAND - 24 * s, 30 * s, 24 * s, 3, '#d9a060', INK, 2.2); K.line(c, [[x - 15 * s, LAND - 12 * s], [x + 15 * s, LAND - 12 * s]], '#a8703a', 2); }
}
const FAIR = new Map(), fairLayer = (mode, turning = false) => { const id = mode + turning; let l = FAIR.get(id); if (!l) FAIR.set(id, l = K.layer(700, LAND + 4, (d) => ground(d, mode, turning))); return l; };
const modeOf = (g) => (g.act === 1 ? 'morning' : g.act === 2 ? 'day' : g.news), sky = { dark: { wet: false, night: true }, storm: { wet: true, night: true }, day: null, morning: null, lit: { wet: false, night: true } };
const tag = (c, s, x, y, col = '#fffbea') => { const w = Math.max(56, s.length * 9.6 + 20); K.box(c, x - w / 2, y - 13, w, 26, 12, col, INK, 2.4); K.label(c, s, x, y + 0.5, 16); };
/** The visitors of the fair: they dance in front of the robots until the news comes, then they stand close together and leave room for the button. */
const dancers = (c, bad, t) => PEOPLE.slice(0, 6).forEach((p, i) => { const x = bad ? [34, 82, 130, 430, 478, 526][i] : 48 + i * 93 + Math.sin(t * 2.5 + i * 2) * 12; K.shadow(c, x, 545, 24, 4, 0.3); K.stampPerson(c, p, x, 544, 78, { mood: bad ? 'oh' : 'glad', arm: bad ? 'down' : 'up', hop: bad ? 0 : Math.max(0, Math.sin(t * 6 + i * 1.7)) * 0.22 }); });
/** The news, over the whole board: the lights go out, or the storm comes. */
function news(c, g, t) {
  const u = g.newsT, at = S.NEWS_AT, bad = u > at + 0.6 || (u > at && Math.floor(u * 14) % 3 > 0), mode = bad ? g.news : 'lit'; outside(c, sky[mode], 40, t); crisp(c, fairLayer(mode), -40, 0); if (bad && g.news === 'storm') { K.clouds(c, t * 6, { y: 176, n: 4, s: 1.15, a: 0.95, col: '#6f7c94', low: '#4a566e' }); K.rain(c, 560, 470, t, 46, 'rgba(190,214,250,.6)'); const z = t % 2.6; if (z < 0.14) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, 120, 560, 310); } if (z < 0.3) K.line(c, [[470, 150], [446, 214], [468, 218], [438, 292]], '#fff6b0', 5); }
  g.crew.forEach((r, i) => { const x = 80 + i * 133; K.shadow(c, x, 455, 34, 5, 0.3); still(c, r.robot, x, 455 - (bad ? Math.abs(Math.sin(t * 7 + i)) * 4 : Math.abs(Math.sin(t * 5 + i * 1.3)) * 16), 140, bad ? 'oh' : 'glad'); }); dancers(c, bad, t); if (bad && g.news === 'dark') { c.fillStyle = 'rgba(12,16,52,.34)'; c.fillRect(0, 118, 560, 442); }
  K.card(c, CARD.x, CARD.y, CARD.w, CARD.h); K.stampPortrait(c, HOST_FACES.Tess, 50, 63, 30, { t, mood: bad ? 'sorry' : 'happy' }); richText(c, S.NEWS[g.news][u >= at ? 'line' : 'before'], 90, 14, 382, 97, { max: 22, min: 16 }); hearAt(c);
  if (u > at + 1) K.button(c, AT5.go, "Let's help!", { key: 'Enter', tone: 'green', px: 24 });
}
/** Which of her robots does the child send? */
function sending(c, g, t, order) {
  const mode = g.news; outside(c, sky[mode], 40, t); crisp(c, fairLayer(mode), -40, 0); if (mode === 'storm') K.rain(c, 560, 470, t, 34, 'rgba(190,214,250,.4)'); K.ribbon(c, 'Your robots', 280, 148, { px: 20, col: K.C.orange });
  g.crew.forEach((r, i) => { const b = AT5.crew(i), off = g.away.includes(i), sel = i === g.pick && !off, x = b.x + b.w / 2; K.card(c, b.x + 2, b.y, b.w - 4, b.h - 6, { tone: off ? 'paper' : sel ? 'sun' : 'sky', r: 14, lw: sel ? 4 : 2.6 }); if (sel) K.box(c, b.x + 1, b.y - 1, b.w - 2, b.h - 4, 15, null, K.C.orange, 4);
    K.at(c, 0, 0, { a: off ? 0.35 : 1 }, () => still(c, r.robot, x, b.y + 212 - (sel ? Math.abs(Math.sin(t * 4)) * 6 : 0), 172, sel ? 'glad' : 'happy')); if (!off) K.badge(c, i + 1, b.x + 19, b.y + 19, 12, K.C.orange); K.label(c, r.name, x, b.y + 238, 19); if (off) { K.at(c, x, b.y + 118, { r: -0.14 }, () => { K.box(c, -42, -17, 84, 34, 9, '#ffffff', K.C.good, 3.4); K.label(c, 'busy', 0, 1, 20, K.C.good); }); } });
  const n = g.call.max, tip = g.tip; K.card(c, 40, 466, 480, 72, { tone: tip ? 'sun' : 'paper' }); K.para(c, tip ? tip.line : `Which robot can do it? You will change ${n === 1 ? 'only one part' : `${n} parts`}.`, 56, 470, 448, 62, { max: 21, min: 16 }); order(c, t, null);
}
/** The end: the lights are back, the wheel turns, the four robots are on the stage. The card comes after the show. */
const burst = (c, x, y, u, col, n = 14) => { if (u <= 0 || u >= 1) return; const r = K.ease(Math.min(1, u * 1.6)) * 62; for (let i = 0; i < n; i++) { const a = i * K.TAU / n, q = r * (i % 2 ? 0.66 : 1); K.at(c, 0, 0, { a: 1 - u * u }, () => { K.line(c, [[x + Math.cos(a) * q * 0.5, y + Math.sin(a) * q * 0.55 + u * 14], [x + Math.cos(a) * q, y + Math.sin(a) * q + u * 18]], col, 4.6); K.oval(c, x + Math.cos(a) * q, y + Math.sin(a) * q + u * 18, 4, 4, '#fffbe0', null); }); } };
const SHOW = 4.4, PEOPLE = ['vy', 'grandpa', 'ben', 'mum', 'zoe', 'dad', 'lily', 'farmer'];
function show(c, g, t, fx) {
  const u = g.endT, on = u > 0.7, mode = on ? 'lit' : g.news; outside(c, sky[on ? 'lit' : g.news], 40, t); if (on) for (let i = 0; i < 4; i++) { const q = (u * 0.55 + i * 0.27) % 1; burst(c, [92, 444, 300, 186][i] + Math.floor(u * 0.55 + i * 0.27) % 3 * 24, [172, 160, 146, 206][i], q, ['#ffd84a', '#ff8a9a', '#8fe0ff', '#b4f08a'][i]); } wheel(c, 196, LAND - 138, 104, 0.2 + (on ? (u - 0.7) * 0.5 : 0), mode); crisp(c, fairLayer(mode, true), -40, 0);
  // the stage
  if (!A3.stage(c, 280, 468)) { K.box(c, -8, 470, 576, 60, 0, '#b8553c', INK, 3); for (let i = 0; i < 15; i++) K.poly(c, [[i * 40 - 8, 484], [i * 40 + 32, 484], [i * 40 + 12, 502]], COLS[i % 6], INK, 1.8); K.box(c, -8, 466, 576, 18, 0, '#e0a860', INK, 3); } if (on) for (let i = 0; i < 14; i++) K.oval(c, 20 + i * 40, 475, 4.4, 4.4, (i + Math.floor(t * 4)) % 2 ? '#fff0a0' : '#ff9a6a', INK, 1.4);
  g.crew.forEach((r, i) => { const k = K.ease(K.clamp((u - 1 - i * 0.4) / 0.6)), x = 82 + i * 132, y = 466 - Math.max(0, Math.sin(t * 5 + i * 1.4)) * 12 * k - Math.sin(k * Math.PI) * 60, from = i < 2 ? -90 : 650, px = from + (x - from) * k; K.shadow(c, px, 467, 34, 5, 0.3); still(c, r.robot, px, y, 142, i % 2 === Math.floor(t * 1.4) % 2 ? 'glad' : 'happy'); if (k >= 1) tag(c, r.name, x, 508); });
  PEOPLE.forEach((p, i) => K.stampPerson(c, p, 34 + i * 70, 594 - (i % 2) * 5, 64, { mood: on ? 'glad' : 'happy', arm: on ? 'up' : 'down', hop: on ? Math.max(0, Math.sin(t * 6 + i * 2)) * 0.2 : 0 })); if (on) fx.draw(c);
  if (u < SHOW) { K.card(c, 40, 16, 480, 74, { tone: 'sun', r: 16 }); K.para(c, g.endLine, 56, 20, 448, 64, { max: 22, min: 16 }); } else levelEnd(c, g.levelRow, { title: `${g.right} / ${S.ROUNDS}`, line: g.endLine, mask: levelMask(g.result), pts: g.pts, k: (u - SHOW) / 0.35, t, y: 40, h: 250 });
}
/** The two robots of a text, one above the other, each on its own stand with its name. */
function pair(c, g, t, A) {
  if (g.q.call) { onBelt(c, g, t, A, g.crew[g.q.bot].name); K.button(c, AT5.other, 'Other robot', { key: 'Q', tone: 'cream', px: 17 }); return; }
  for (const i of [0, 1]) {
    const b = AT5.bot(i), sel = i === g.cur, r = sel ? g.robot : g.bots[i], ready = !S.missing(r, 2), shut = g.only >= 0 && !sel, x = b.x + b.w / 2, q = g.team[i]; K.at(c, 0, 0, { a: shut ? 0.4 : 1 }, () => {
      K.box(c, b.x, b.y + 3, b.w, b.h - 2, 14, 'rgba(60,30,10,.2)', null); K.box(c, b.x, b.y, b.w, b.h - 3, 14, sel ? '#fff6d8' : '#d8eef2', sel ? K.C.orange : '#5d8aa0', sel ? 4 : 2.4); K.oval(c, x, b.y + 166, 64, 9, sel ? '#f3cf8a' : '#a9cdd6', null);
      if (sel) K.at(c, x, b.y + 164, { s: 0.48 }, () => robot(c, r, { t, look: ready ? 'glad' : 'happy', pop: A.pop, arm: ready ? 0.35 : 0 })); else still(c, r, x, b.y + 164, 144, 'happy'); K.box(c, x - 74, b.y + 170, 148, 25, 11, sel ? K.C.orange : '#5d8aa0', INK, 2.4); K.label(c, `${q.name} (${q.he})`, x, b.y + 183, 17, '#ffffff', { halo: sel ? '#8a4410' : '#2c4c5c' });
      if (ready) K.tick(c, b.x + b.w - 17, b.y + 18, 11); if (!sel && !shut) K.keycap(c, 'Q', b.x + 20, b.y + 19, 13);
    }); if (!sel && !shut && !ready && !S.missing(g.robot, 2)) K.arrow(c, b.x + b.w - 24 + Math.sin(t * 6) * 5, b.y + 96, 15, 'left');
  }
}
const fair = {
  room: (c) => workshop(c, true), left: pair, facts: (g) => sky[modeOf(g)], behind: (c, g, x) => K.at(c, 0, 0, { a: g.act < 3 ? 0.82 : 1 }, () => crisp(c, fairLayer(modeOf(g)), -Math.min(136, x * 0.12), 0)),
  note: (g) => ['10 a.m.', '3 p.m.', '9 p.m.'][g.act - 1], hint: (g) => (g.q.call ? CHANGE_HINT : ''), spot: (g, x, y) => (!g.q || g.q.call ? [x, y] : [x + 4, AT5.bot(g.cur).y + 164 - (505 - y) * 0.6]),
  tag: (c, g, x, low) => { if (g.phase === 'track') tag(c, g.q.call ? g.crew[g.q.bot].name : g.q.name, x, 58); }, parade: show,
  scene: (c, g, t, A, order) => { if (g.phase === 'news') { news(c, g, t); return true; } if (g.phase === 'send') { sending(c, g, t, order); return true; } return false; },
};
export const fairPainter = (g) => painter(g, fair);

/** The map: the city with the whole fairground, small and far away, behind the last stones. */
let FAR = null;
export function mapScene(c, t = 0) { if (!FAR) FAR = K.layer(130, 68, (d) => K.at(d, -21, -43, { s: 0.26 }, () => { d.save(); tent(d, 188, 100, 96, COLS[0], 'day'); tent(d, 420, 110, 104, COLS[2], 'day'); wheel(d, 306, LAND - 138, 104, 0.2, 'day'); d.restore(); })); scene(c, t); if (!MAPBACK.pic) FAR.draw(c, 398, 77); }

// ---------------------------------------------------------------- the pictures of the ideas
export const IDEAS2 = [
  (c, t) => {
    ideaBack(c); const done = t % 5 > 2.6, k = K.clamp((t % 5 - 2.6) / 0.3), pop = { base: k, hands: k }; K.at(c, 86, 145, { s: 0.46 }, () => { robot(c, { head: 'camera', hands: ['mop', done ? 'hose' : 'drill'], base: done ? 'legs' : 'wheels', colour: 'yellow' }, { look: done ? 'glad' : 'sorry', t, pop: done ? pop : {}, arm: done ? 0.5 : 0 }); if (!done) hurt(c, t); });
    [['mop', ''], ['wheels', 'legs'], ['drill', 'hose']].forEach(([a, b], i) => { const y = 31 + i * 53; K.card(c, 186, y - 23, 214, 47, { r: 11, lw: 2.4, lift: 2, tone: b ? 'paper' : 'good' }); blob(c, a, 222, y, 0.8); if (b) { K.cross(c, 250, y - 9, 9); K.arrow(c, 291, y, 13); K.at(c, 350, y, { s: done ? K.pop(k) + 0.01 : 0.01 }, () => blob(c, b, 0, 0, 0.8)); if (!done) K.label(c, '?', 350, y, 25, K.C.orange); } else { K.tick(c, 291, y, 13); K.label(c, 'keep it!', 346, y, 17); } });
  },
  (c, t) => {
    K.at(c, 0, -80, { s: 0.6 }, () => { outside(c, { wet: false, night: true }, 40, t); wheel(c, 236, LAND - 138, 104, t * 0.4, 'lit'); crisp(c, fairLayer('lit', true), 0, 0); }); K.at(c, 108, 158, { s: 0.4 }, () => robot(c, { head: 'speaker', hands: ['drill', 'magnet'], base: 'legs', colour: 'blue' }, { look: 'glad', t, arm: 0.5 })); K.at(c, 312, 158, { s: 0.4 }, () => robot(c, { head: 'lamp', hands: ['mop', 'hose'], base: 'boat', colour: 'pink' }, { look: 'happy', t: t + 1 }));
    K.bubble(c, 26, 10, 66, 34, 84, 62); K.label(c, 'he', 59, 27, 19); K.bubble(c, 340, 10, 66, 34, 338, 62); K.label(c, 'she', 373, 27, 19);
  },
];
