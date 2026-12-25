// (24/12, turn 154) Quayside Crane with levels: the whole board of levels 2 and 3 (cards, lamps, small map, button), the panel under level 1,
// the end, the pictures of the idea cards and the ground of the level map. The site and the crane are in crane_art.js.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import { hearAt, levelEnd, levelMask, richText, sayCard } from '../levels.js';
import { infoOf, TASKS } from '../../core/deep/crane.js';
import { drawBoat, thing } from '../crane.js';
import * as A from './crane_art.js';
import * as C from './crane_art3.js';

const { clamp, ease } = K, NEED = 6, PANEL = 430;
export const PRAISE = ["Great! That's exactly what I asked for.", 'Well done! Everything is on the right boat.', 'Lovely! You read that very carefully.', 'Good work! The boats can leave on time.', 'Perfect! You are a real crane driver.', 'Brilliant! Nothing went wrong.', 'Super! That was a difficult order.', 'Excellent! I can go and drink my tea now.'];
export const hear = (c) => hearAt(c);

// ---------------------------------------------------------------- the wooden panel: time, lamps, soft landings
const wood = K.layer(560, 130, (c) => { c.fillStyle = '#b9824c'; c.fillRect(0, 0, 560, 130); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#c08a54' : '#b27a44'; c.fillRect(0, 5 + i * 32, 560, 31); c.fillStyle = 'rgba(80,44,14,.35)'; c.fillRect(0, 35 + i * 32, 560, 2); } c.fillStyle = '#5e3818'; c.fillRect(0, 0, 560, 5); });
/** The lamps of the eight orders, then the number of hard landings (two are allowed for the star). */
function lamps(c, x, y, marks, now, rough, { gap = 25, r = 9 } = {}) {
  K.box(c, x - 16, y - 14, gap * (TASKS - 1) + 32, 28, 14, 'rgba(70,38,12,.42)', null);
  for (let i = 0; i < TASKS; i++) { const a = x + i * gap, m = marks[i]; if (m === 'right') K.tick(c, a, y, r); else if (m === 'wrong') K.cross(c, a, y, r); else K.oval(c, a, y, r - 1, r - 1, i === now ? '#ffe27a' : '#8a5c30', i === now ? '#ffffff' : '#5e3818', i === now ? 2.6 : 1.6); }
  const u = x + gap * TASKS + 12; K.label(c, 'Mạnh tay', u, y + 0.5, 14, '#fff3d6', { align: 'left', halo: '#5e3818' }); for (let i = 0; i < 2; i++) { const on = i < rough; K.oval(c, u + 82 + i * 20, y, 7, 7, on ? '#e0602e' : '#e9d9b4', '#5e3818', 1.8); if (on) K.line(c, [[u + 78 + i * 20, y - 4], [u + 86 + i * 20, y + 4]], '#fff', 2); } if (rough > 2) K.label(c, `+${rough - 2}`, u + 118, y + 0.5, 14, '#ffe0c8', { align: 'left', halo: '#5e3818' });
}
/** Below the board of level 1. */
export function panel(c, g, h, t) {
  c.save(); c.translate(0, h); c.scale(1, (560 - h) / 130); wood.draw(c, 0, 0); c.restore(); const y = h + (560 - h) / 2, marks = (g.results || []).map((q) => (q.ok ? 'right' : 'wrong')); K.stampPortrait(c, HOST_FACES.Gus, 48, y, Math.min(34, (560 - h) * 0.36), { t, mood: 'happy' }); lamps(c, 116, y - 14, marks, g.k, g.rough || 0);
  K.label(c, g.k < 0 ? 'Lần này chỉ thử, chưa tính điểm.' : `Đúng ${NEED} trong ${TASKS} lệnh là qua màn. Thả thật nhẹ nhé!`, 100, y + 20, 15, '#fff3d6', { align: 'left', halo: '#5e3818', max: 440 });
}

// ---------------------------------------------------------------- levels 2 and 3
function world(c, g, t) {
  c.save(); c.beginPath(); c.rect(0, 100, 560, PANEL - 100); c.clip(); c.translate(0, A.OY + (g.bump > 0 ? Math.sin(t * 60) * g.bump * 7 : 0)); c.scale(A.Z, A.Z); c.translate(-g.cam, 0); A.site(c, g, t);
  if (g.carry && !g.fall && g.ph === 'drive' && !g.lift) { const z = infoOf(g.carry.load), p = g.at(z.h), to = g.target(p.x, g.carry.load); A.marker(c, to.x, to.y, z.w + 8, p.x); }
  for (const h of g.hits) { c.globalAlpha = clamp((2.4 - h.t) * 2); A.goalMark(c, h.x, h.y, g.q.steps.length > 1 ? h.n : 0, t); c.globalAlpha = 1; }
  if (g.bad && !g.bad.away) { A.cargo(c, g.bad.load, g.bad.x, g.bad.y, t); K.cross(c, g.bad.x, g.bad.y - infoOf(g.bad.load).h - 14, 13); }
  A.crane(c, g, t); const m = g.moves.find((q) => q.on && !q.done);
  if (m && !m.dead) { const k = ease(clamp(m.t)), z = infoOf(m.load), x = m.from.x + (m.to.x - m.from.x) * k, y = m.from.y + (m.to.y - m.from.y) * k - Math.sin(k * Math.PI) * 74; if (m.t >= 0) K.line(c, [[x, A.RAIL + 8], [x, y - z.h - A.SLING]], '#4a3a34', 2.6); if (m.t >= 0) K.line(c, [[x - z.w / 2 + 2, y - z.h * 0.6], [x, y - z.h - A.SLING], [x + z.w / 2 - 2, y - z.h * 0.6]], '#6a4a30', 1.8); A.cargo(c, m.load, x, y, t); if (m.n && g.q.steps.length > 1) K.badge(c, m.n, x + z.w / 2 + 8, y - z.h - 2, 11, '#1e9a3a'); }
  A.hanging(c, g, t, !!m && !m.dead && m.t >= 0); if (g.fall) { const f = g.fall; A.cargo(c, f.load, f.x, f.y, t); if (g.site.hard) A.tag(c, f.kg, f.x, f.y + 13); if (g.gull && g.gull.st === 'sit') A.gull(c, f.x, f.y - infoOf(f.load).h, t, true); }
  if (g.gull && g.gull.st !== 'sit') { const u = g.gull; if (u.st === 'come') { const k = ease(clamp(u.t / 1.3)), z = infoOf(g.carry ? g.carry.load : 'eggs'), p = g.at(0); A.gull(c, p.x + (1 - k) * 210, p.y - (1 - k) * 60, t, true, false); } else { const wait = u.st === 'thanks' ? 1.2 : 0, k = clamp((u.t - wait) / 1.8); if (u.t < wait) A.gull(c, u.x, u.y, t); else A.gull(c, u.x + k * 260, u.y - k * 170, t, true, true); if (u.st === 'thanks' && u.t < 1.6) K.stamp(c, 'coin', u.x - 30, u.y - 30 - u.t * 14, 26); } }
  const h = g.guide(); if (h) { const y = h.y - 34 + Math.sin(t * 5) * 5; K.arrow(c, h.x, y, 15, 'down', h.there ? '#3fae4a' : K.C.orange); }
  if (g.ph !== 'end') g.fx.draw(c); c.restore();
}
const CARDTONE = { polly: ['#e2f5d2', '#2a7a3e'], gus: ['#fffbea', '#6a4420'] };
function message(c, g, t) {
  const m = g.msg; if (!m) return; const B = A.CARD, polly = m.by === 'polly', age = t - g.msgT, talk = g.ph === 'drive' && age < Math.min(4, m.text.length * 0.055), pop = age < 0.35 ? 1 + Math.sin(age / 0.35 * Math.PI) * 0.025 : 1, wrong = g.shown && !g.shown.ok, marks = wrong || g.helper ? m.marks : [];
  K.at(c, 280, B.y + B.h / 2, { s: pop }, () => K.at(c, -280, -B.y - B.h / 2, {}, () => {
    if (polly) { K.card(c, B.x, B.y, B.w, B.h, { tone: CARDTONE.polly }); A.pollyFace(c, B.x + 46, B.y + B.h / 2, 34, t, talk); K.label(c, 'Polly', B.x + 92, B.y + 17, 15, '#1e6a30', { align: 'left' }); richText(c, m.text, B.x + 92, B.y + 25, B.w - 92 - 80, B.h - 52, { max: 23, min: 16 }); K.label(c, 'Muốn xem lại lời bác Gus: bấm R', B.x + 92, B.y + B.h - 15, 14, '#2a6a3a', { align: 'left', weight: 700 }); }
    else sayCard(c, B.x, B.y, B.w, B.h, m.text, { look: HOST_FACES.Gus, name: g.level === 3 ? `Gus · radio${g.heard.length > 1 ? ` ${g.heard.indexOf(m) + 1}/${g.heard.length}` : ''}` : 'Gus', t, talk, right: 78, max: 23, min: 16, marks, style: wrong ? 'glow' : 'line', mood: wrong ? 'oh' : 'happy' });
  })); if (g.level === 3 && g.ph === 'drive') { const on = g.busy() || g.lift; K.oval(c, 508, 72, 9, 9, on ? '#e8402e' : '#3fae4a', '#4a2a16', 2); K.label(c, on ? 'WAIT' : 'OK', 508, 92, 15, on ? '#a8281a' : '#1e6a30'); }
  hearAt(c);
}
function button(c, g, t) {
  const B = A.BTN, wait = g.carry && g.busy(), can = g.carry ? !wait : !!g.under, s = g.carry ? (wait ? 'WAIT' : 'DROP') : 'PICK UP', off = g.lift || g.fall; K.button(c, B, '', { tone: wait ? 'stone' : g.carry ? 'orange' : 'green', state: off || !can ? 'off' : 'normal', r: 16 });
  const x = B.x + B.w / 2, ink = off || !can ? '#7a6e52' : wait ? K.TEXT : '#ffffff', d = can && !off ? Math.sin(t * 5) * 2 : 0; K.arrow(c, x, B.y + 23 + d, 11, g.carry ? 'down' : 'up', off || !can ? '#c8bc9c' : '#ffe27a'); K.label(c, s, x, B.y + 49, 20, ink, off || !can || wait ? {} : { halo: g.carry ? '#a8421a' : '#25722f' }); K.keycap(c, 'Space', x, B.y + 70, 10, off || !can);
}
function foot(c, g, t) {
  wood.draw(c, 0, PANEL); const s = g.shown, low = PANEL + 17;
  if (!s) { lamps(c, 222, low, g.marks, g.extra ? -1 : g.k, g.rough); K.timeBar(c, 12, low - 6, 176, g.k < 0 ? 1 : g.left / g.limit, { h: 12, t }); A.strip(c, g, t); button(c, g, t); return; }
  const ok = s.ok, y = PANEL + 8; K.at(c, 0, (1 - ease(clamp(g.t2 / 0.25))) * 60, {}, () => { K.card(c, 8, y, 544, 116, { tone: ok ? 'good' : 'bad', r: 16 }); if (ok) K.tick(c, 42, y + 56, 20, true, clamp(g.t2 / 0.4)); else K.cross(c, 42, y + 56, 20, true, clamp(g.t2 / 0.4)); const next = s.min <= 0; K.para(c, s.text, 74, y + 8, next ? 352 : 464, 98, { max: 22, min: 16, align: 'left' }); if (next) K.button(c, { x: 440, y: y + 32, w: 100, h: 52 }, 'Next', { key: 'Enter', tone: ok ? 'green' : 'orange', px: 19 }); });
}
function news(c, g, t) {
  const n = g.news, k = K.pop(clamp(n.t / 0.4)); K.veil(c, 560, 560, 0.42); K.at(c, 280, 290, { s: Math.max(0.02, k) }, () => { K.card(c, -236, -146, 472, 292, { r: 20, lw: 4 }); K.ribbon(c, 'A second radio!', 0, -144, { px: 23, col: K.C.orange }); A.parrot(c, -168, 6, 1.5, t, true); A.radio(c, -98, 22, 1.15, true, t); K.para(c, n.text, -56, -112, 276, 128, { max: 22, min: 17, align: 'left' }); K.para(c, n.vi, -218, 44, 436, 44, { max: 16, min: 14, col: K.SOFT }); if (n.t > 1) K.button(c, { x: -70, y: 92, w: 140, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 20 }); });
}
function tip(c, g, t) { const s = g.tip; if (!s) return; const k = K.pop(clamp((g.t - s.t0) / 0.25)); K.at(c, 280, PANEL - 22, { s: Math.max(0.02, k), a: clamp(s.t * 3) }, () => { c.font = '800 18px sans-serif'; const w = c.measureText(s.s).width + 34; K.box(c, -w / 2, -17, w, 34, 17, '#fffbea', K.C.orange, 2.6); K.label(c, s.s, 0, 1, 18, K.TEXT); }); }
export function board(c, g, t) {
  if (!g.site) { mapScene(c, t); return; } A.sky(c, g, t); world(c, g, t); foot(c, g, t); message(c, g, t); if (g.ph === 'drive') tip(c, g, t);
  if (g.wipe < 1 && g.ph === 'drive') { const x = g.wipe * 720 - 80; c.save(); c.beginPath(); c.rect(x, 120, 720, PANEL - 120); c.clip(); c.fillStyle = '#cdeaf2'; c.fillRect(0, 120, 560, PANEL - 120); K.waves(c, 0, 560, 330, 110, t); c.restore(); K.at(c, x, 410, {}, () => K.at(c, 0, -A.DECK, {}, () => drawBoat(c, { id: 'blue', len: 150, x0: -75, x: 0, time: 480, piles: [0], loads: [], loose: 0 }, 'sack', t, { mini: true }))); }
  if (g.ph === 'news') news(c, g, t); if (g.ph === 'end') { finish(c, g, g.endT); g.fx.draw(c); }
}
/** The end of every level: the harbour, the people and the stars. */
export function finish(c, g, endT) {
  mapScene(c, g.t); K.veil(c, 560, 560, 0.2); const r = typeof g.result === 'function' ? g.result() : g.result, pts = typeof g.pts === 'function' ? g.pts() : g.pts, glad = r.goal;
  [HOST_FACES.Gus, 'nam', 'vy', 'grandma', 'captain'].forEach((n, i) => K.stampPerson(c, n, 88 + i * 96, 530 + (i % 2) * 10, 118, { mood: glad ? 'glad' : 'happy', arm: glad ? (i % 2 ? 'up' : 'wave') : 'down', hop: glad ? Math.max(0, Math.sin(g.t * 4 + i * 1.4)) * 0.18 : 0 }));
  levelEnd(c, g.levelRow, { title: glad ? 'Crane driver!' : 'Nearly there!', line: `${g.right} of ${TASKS} ${g.word || 'orders done right'}${glad ? '!' : `. You need ${NEED}!`}`, mask: levelMask(r), pts, k: endT / 0.35, t: g.t });
}

// ---------------------------------------------------------------- the ground of the level map
const harbour = K.layer(560, 560, (c) => {
  K.sky(c, 560, 260); K.hills(c, 560, 116, 24, '#a9cfb4', { seed: 2 }); K.hills(c, 560, 140, 16, '#86bb8c', { seed: 7 }); c.fillStyle = '#5ab2d0'; c.fillRect(0, 150, 560, 410); for (let i = 0; i < 26; i++) K.bend(c, [K.chance(i) * 540, 160 + K.chance(i + 40) * 170], [K.chance(i) * 540 + 11, 155 + K.chance(i + 40) * 170], [K.chance(i) * 540 + 22, 160 + K.chance(i + 40) * 170], 'rgba(255,255,255,.4)', 2.2);
  c.fillStyle = '#d8b484'; c.fillRect(0, 330, 560, 230); c.fillStyle = '#f0d4a4'; c.fillRect(0, 330, 560, 6); for (let x = 0; x < 560; x += 40) { c.fillStyle = 'rgba(150,104,56,.5)'; c.fillRect(x, 336, 2, 224); }
  K.box(c, 494, 96, 12, 238, 2, '#d8602e', '#7a2c10', 2); K.box(c, 534, 96, 12, 238, 2, '#d8602e', '#7a2c10', 2); for (let y = 118; y < 300; y += 46) K.line(c, [[504, y + 40], [536, y]], '#d8602e', 5); K.box(c, 172, 94, 384, 16, 3, '#f08038', '#7a2c10', 2.4); K.box(c, 320, 96, 48, 26, 5, '#ffcf3a', '#7a5210', 2.2); K.line(c, [[344, 122], [344, 164]], '#4a3a34', 2.4); thing(c, 'crate', 344, 188, 0);
});
export function mapScene(c, t = 0) {
  if (!P.scene(c, 'crane_map', 0, 0, 560, 560)) harbour.draw(c);
  const k = (t * 0.03) % 1.3; if (k < 1.2) K.at(c, 640 - k * 640, 152, { s: 0.42 }, () => K.at(c, 0, -A.DECK, {}, () => drawBoat(c, { id: 'green', len: 164, x0: -82, x: 0, time: 480, piles: [0], loads: [], loose: 0 }, 'sack', t, { mini: true }))); for (let i = 0; i < 2; i++) A.gull(c, ((t * (22 + i * 9) + i * 300) % 700) - 60, 98 + i * 20 + Math.sin(t + i) * 8, t + i, true, true);
}

// ---------------------------------------------------------------- the pictures of the idea cards, 420 x 168
const bay = K.layer(420, 168, (c) => { if (P.scene(c, 'crane_idea', 0, 0, 420, 168)) return; K.sky(c, 420, 168); c.fillStyle = '#6cb8d4'; c.fillRect(0, 118, 420, 30); c.fillStyle = '#d8b484'; c.fillRect(0, 142, 420, 26); c.fillStyle = '#f0d4a4'; c.fillRect(0, 142, 420, 4); K.box(c, -6, 6, 432, 12, 2, '#f08038', '#7a2c10', 2); });
const hook = (c, x, y, load, t, a = 0) => { K.box(c, x - 22, 2, 44, 20, 5, '#ffcf3a', '#7a5210', 2); K.at(c, x, 18, { r: a }, () => { const z = infoOf(load); K.line(c, [[0, 0], [0, y - 18 - z.h - 10]], '#4a3a34', 2.6); K.line(c, [[-z.w / 2 + 3, y - 18 - z.h * 0.6], [0, y - 28 - z.h], [z.w / 2 - 3, y - 18 - z.h * 0.6]], '#6a4a30', 1.8); A.cargo(c, load, 0, y - 18, t); }); };
const slip = (c, s, x, y, w, h, tone = 'paper') => { K.card(c, x, y, w, h, { tone, r: 10, lw: 2.4, lift: 3 }); K.para(c, s, x + 7, y + 2, w - 14, h - 4, { max: 18, min: 15 }); };
export const IDEAS = [
  (c, t, hard) => { bay.draw(c); const k = Math.sin(t * 1.1) * 0.5 + 0.5; if (hard) { drawIdeaBoat(c, 'red', 150, t); drawIdeaBoat(c, 'blue', 330, t); hook(c, 180 + k * 130, 96, 'pig', t, Math.sin(t * 2) * 0.08); slip(c, 'The pig goes on the longest boat.', 8, 30, 146, 62); } else { A.cargo(c, 'bed', 210, 145, t); A.cargo(c, 'table', 330, 145, t); hook(c, 200 + k * 130, 92, 'teddy', t, Math.sin(t * 2) * 0.08); slip(c, 'Put the teddy bear next to the bed.', 8, 30, 138, 66); } },
  (c, t, hard) => { bay.draw(c); const [a, b] = hard ? ['pig', 'eggs'] : ['clock', 'teddy']; slip(c, hard ? 'Load the pig after the eggs.' : 'Put the clock down after the teddy bear.', 92, 28, 236, 46); const q = (t * 0.5) % 2 < 1; A.cargo(c, a, 90, 144, t); A.cargo(c, b, 300, 144 - (q ? Math.abs(Math.sin(t * 6)) * 6 : 0), t); K.badge(c, 2, 90, 88, 14, '#1e9a3a'); K.badge(c, 1, 300, 88, 14, K.C.orange); K.arrow(c, 214, 118, 16, 'left'); A.catAsleep(c, 380, 145, t); },
  (c, t, hard) => { bay.draw(c); A.radio(c, 40, 145, 1.15, true, t); const [first, last] = hard ? ['Red boat!', 'No, the blue one!'] : ['On the bed!', 'No, next to it!']; slip(c, first, 78, 28, 130, 34); K.line(c, [[84, 46], [202, 44]], K.C.bad, 3.4); slip(c, last, 78, 74, 130, 44, 'good'); hook(c, 290 + Math.sin(t * 1.4) * 34, 116, hard ? 'eggs' : 'teddy', t, Math.sin(t * 2) * 0.08); A.parrot(c, 388, 124, 1.05, t, true, true); },
  (c, t, hard) => C.IDEAS[0](c, t, hard, () => bay.draw(c)), (c, t, hard) => C.IDEAS[1](c, t, hard, () => bay.draw(c)),
];
function drawIdeaBoat(c, id, x, t) { K.at(c, x, 128, { s: 0.62 }, () => K.at(c, 0, -A.DECK, {}, () => drawBoat(c, { id, len: id === 'blue' ? 250 : 170, x0: id === 'blue' ? -125 : -85, x: 0, time: 480, piles: [0], loads: [], loose: 0 }, 'sack', t, { mini: true }))); }
