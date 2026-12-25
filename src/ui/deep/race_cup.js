// (23/12, turn 144) Kart Race, level 4: the Grand Prix (docs/KE_HOACH_MINI_GAME_SAU.md, 2.19) on the 2D canvas (560 x 373). Everything here stands still: the rivals
// introduce themselves, the host's briefing with three choices (tyres, part, plan), the look back, the table, the podium. The races are ui/race3d.js, the rules and
// the texts core/deep/race.js. A board has t, key, click, hear, update(dt), draw(c, t), info() and ends with `result`.
import * as K from '../art/kit.js';
import * as R from '../../core/deep/race.js';
import { W, H, kart, thing } from './race_pit.js';
import { above, gear, COLS } from './race.js';
import { richText, hearAt, HEAR_HIT } from '../levels.js';
import { inBox, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';

const YES = ['Enter', 'NumpadEnter', 'Space'], ALL = { ...R.TYRES, ...R.PARTS, ...R.PLANS }, JOBS = ['tyre', 'part', 'plan'];
const METAL = { 1: ['#fbcb42', '#dc9c1e', '#fff0b0'], 2: ['#d9dfe8', '#a3adbd', '#ffffff'], 3: ['#e3a06a', '#b06e3a', '#ffdcb8'] };
/** The faces of the rivals; the coat has the colour of the kart each of them likes best. */
export const FACES = {
  duke: { ...K.LOOKS.racer, skin: K.SKIN[2], hair: K.HAIR.black, top: '#8a5cc0', legs: '#4c3a78', hat: 'racer', hatCol: '#8a5cc0' },
  tilly: { ...K.LOOKS.vy, skin: K.SKIN[0], hair: K.HAIR.ginger, cut: 'plaits', top: '#f08ab4', kind: 'coat', legs: '#8a4468', freckles: true, tie: '#ffffff' },
  jett: { ...K.LOOKS.nam, skin: K.SKIN[3], hair: K.HAIR.black, cut: 'spiky', top: '#4f9a4a', kind: 'vest', legs: '#2f4a3a', glasses: true },
};
const faceOf = (i) => FACES[R.RIVALS[i].id], BACK = ['#ddd0f2', '#ffdce8', '#d5efcb'];
/** The colours of the three rivals' karts when the child drives kart number `mine`. */
export const kartsOf = (mine) => { const used = [mine]; const out = R.RIVALS.map((r) => (r.kart !== mine ? (used.push(r.kart), r.kart) : -1)); return out.map((k) => (k >= 0 ? k : [1, 2, 0].find((q) => !used.includes(q)))); };

// ---------------------------------------------------------------- pictures
/** The cup, 100 high around (0, 0): gold, silver or bronze by the place. */
export function cup(c, x, y, size, place = 1, { t = 0, a = 1, flash = true } = {}) {
  const [col, low, hi] = METAL[place] || METAL[1];
  K.at(c, x, y, { s: size / 100, a }, () => {
    for (const k of [-1, 1]) for (const [q, w] of [[K.INK, 10], [low, 5.4]]) { K.bend(c, [k * 25, -36], [k * 54, -36], [k * 40, -12], q, w); K.bend(c, [k * 40, -12], [k * 34, 0], [k * 16, 0], q, w); }
    K.shape(c, () => { c.moveTo(-30, -46); c.lineTo(30, -46); c.bezierCurveTo(30, -8, 18, 8, 0, 8); c.bezierCurveTo(-18, 8, -30, -8, -30, -46); }, col, K.INK, 2.8);
    K.inside(c, () => { c.moveTo(-30, -46); c.lineTo(30, -46); c.bezierCurveTo(30, -8, 18, 8, 0, 8); c.bezierCurveTo(-18, 8, -30, -8, -30, -46); }, () => { K.shape(c, () => { c.moveTo(12, -48); c.lineTo(34, -48); c.lineTo(20, 10); c.lineTo(0, 10); c.quadraticCurveTo(14, -10, 12, -48); }, low, null); K.oval(c, -17, -28, 4.5, 14, hi, null, 1, 0.12); });
    K.oval(c, 0, -46, 30, 5.6, hi, K.INK, 2.4); K.star(c, 0, -21, 12, '#fffbe6', K.INK, 2); K.poly(c, [[-5, 7], [5, 7], [9, 25], [-9, 25]], low, K.INK, 2.4); K.oval(c, 0, 14, 8, 3.4, col, K.INK, 2); K.box(c, -23, 24, 46, 20, 4, '#7a4a2a', K.INK, 2.6); K.box(c, -14, 29, 28, 9, 2, hi, K.INK, 1.6);
    if (flash) { const k = (t * 0.7) % 1; if (k < 0.5) K.star(c, -20 + k * 46, -36 + k * 20, 9 * Math.sin(k * 2 * Math.PI), '#ffffff', null, 1, 4, 0.25); }
  });
}
/** A plan as a picture, about 100 wide. */
function planPic(c, name, t = 0) {
  if (name === 'front') {
    K.box(c, -52, -44, 104, 88, 8, '#6c6976', K.INK, 2.4); for (let i = 0; i < 13; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fffdf4' : '#35323c'; c.fillRect(-52 + i * 8, -41 + j * 6, 8, 6); }
    for (const [x, y] of [[-24, 0], [22, 18]]) K.line(c, [[x - 13, y - 14], [x + 13, y - 14]], '#fffdf4', 2.6); K.at(c, 0, Math.sin(t * 5) * 1.4, {}, () => above(c, -24, 6, 0.78, COLS[0])); above(c, 22, 25, 0.62, '#b9b4c4');
  } else if (name === 'shields') for (const [x, y, s] of [[-29, 8, 1.35], [29, 8, 1.35], [0, -4, 1.75]]) gear(c, 'shield', x, y + (x ? 0 : Math.sin(t * 4) * 2), s);
  else { for (const [y, l] of [[-22, 18], [-6, 26], [12, 22], [26, 14]]) K.line(c, [[-52, y], [-52 + l, y]], '#9ad4f0', 4); K.at(c, 8, 0, { r: -0.22, s: 2.1 + Math.sin(t * 9) * 0.03 }, () => gear(c, 'rocket', 0, 0, 1)); }
}
/** A tyre, a part or a plan by name, `size` high around (x, y). */
export function gadget(c, name, x, y, size, t = 0) { if (R.PLANS[name]) K.at(c, x, y, { s: size / 100 }, () => planPic(c, name, t)); else thing(c, name, x, y, size, t); }
/** The picture on the card of the new idea, 250 x 196: the podium, the cup, the rivals. */
export function cupIdea(c, t) {
  K.sky(c, 250, 140, '#f29a6a', '#fbc98a', '#fff0cf'); K.hills(c, 250, 118, 9, '#c4a26a', { seed: 5 }); c.fillStyle = '#7dbb5c'; c.fillRect(0, 134, 250, 62); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff3e0' : '#d8503c'; c.fillRect(i * 32, 186, 32, 10); }
  for (const [x, y, h, n, col] of [[36, 118, 72, '2', '#d5dce6'], [94, 96, 94, '1', '#ffd45a'], [152, 128, 62, '3', '#e6aa78']]) { K.box(c, x, y + 6, 58, h, 5, col); K.label(c, n, x + 29, y + 30, 25, '#ffffff', { halo: K.INK }); }
  K.stampPerson(c, FACES.duke, 65, 126, 66, { arm: 'down' }); K.stampPerson(c, 'nam', 123, 104, 72, { arm: 'up', mood: 'glad', hop: Math.abs(Math.sin(t * 5)) * 0.2 }); K.stampPerson(c, FACES.tilly, 181, 136, 64, { arm: 'wave' }); cup(c, 222, 150, 56, 1, { t }); K.stampPerson(c, FACES.jett, 20, 190, 62, { arm: 'up', mood: 'glad' });
}

// ---------------------------------------------------------------- the grounds
const FIELD = { village: ['#8ccb68', '#a4d078'], harbor: ['#ecd9a0', '#f4e6ba'], forest: ['#5d9a4c', '#7ab060'], desert: ['#e8cc86', '#f2dca4'], city: ['#76879a', '#92a2b4'], dream: ['#c4b2ee', '#d8caf6'] };
/** The people on the stand: rows of small heads. */
function stand(c, x, y, w, rows, seed = 0) { const cols = ['#e8583e', '#3f8ad6', '#f0b43a', '#8a5cc0', '#4f9a4a', '#f08ab4', '#ffffff']; for (let r = 0; r < rows; r++) { const yy = y + r * 15; c.fillStyle = r % 2 ? '#8d97ab' : '#a1abbd'; c.fillRect(x, yy, w, 15); for (let i = 0; i * 14 < w - 8; i++) { const q = K.chance(i * 7 + r * 31 + seed), xx = x + 8 + i * 14 + (r % 2) * 5; if (xx > x + w - 5) continue; K.oval(c, xx, yy + 9, 5.6, 5, cols[Math.floor(q * 7)], null); K.oval(c, xx, yy + 1, 4.2, 4.4, K.SKIN[Math.floor(q * 37) % 5], null); K.arc(c, xx, yy, 4.2, Math.PI, 0, Object.values(K.HAIR)[Math.floor(q * 53) % 5], 2.4); } } }
function arena(c, track, late) {
  const [grass, light] = FIELD[track] || FIELD.village, night = track === 'city' || track === 'dream'; if (late) K.sky(c, W, 190, night ? '#4a3f86' : '#f0905e', night ? '#c07ab0' : '#fbc486', '#ffe9c4'); else K.sky(c, W, 190, night ? '#5a5aa8' : '#6cc2f0', night ? '#a898de' : '#bfe6f6', '#eef8f6'); if (night) K.stars(c, W, 120, 24, 0); else K.sun(c, late ? 486 : 60, late ? 128 : 60, 20);
  K.hills(c, W, 150, 14, K.mix(light, late ? '#e0a070' : '#ffffff', 0.3), { seed: 3 }); K.box(c, 26, 92, 508, 10, 3, '#5a4a78'); stand(c, 34, 106, 492, 5); K.awning(c, 22, 78, 516, 20, { a: '#d8503c', n: 22 }); for (const x of [30, 530]) K.box(c, x - 4, 84, 8, 104, 2, '#5a4a78'); K.box(c, 26, 180, 508, 14, 3, '#fff3e0'); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#d8503c' : '#fff3e0'; c.fillRect(28 + i * 31.5, 182, 31.5, 10); }
  c.fillStyle = grass; c.fillRect(0, 194, W, H); K.meadow(c, W, 194, H - 194, grass); c.fillStyle = '#7d7986'; c.fillRect(0, 308, W, H); for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#fff3e0' : '#d8503c'; c.fillRect(i * 40, 304, 40, 7); }
}
const GROUND = new Map(), ground = (track, late) => { const id = track + late; if (!GROUND.has(id)) GROUND.set(id, K.layer(W, H, (c) => arena(c, track, late))); return GROUND.get(id); };
const NEXT = { x: 396, y: 315, w: 152, h: 52 };
/** What every board of the Grand Prix does with keys, clicks and time. first: seconds in which nothing can be pressed. */
function board({ track, late = false, rest = 0.6, line = '' }) {
  const b = { t: 0, result: null, line: '', fx: new K.Fx(), back: ground(track, late), close: () => { if (b.t > rest) b.result = true; } };
  b.key = (code) => { if (YES.includes(code)) b.close(); }; b.click = (x, y) => { if (line && inBox(x, y, b.ear || HEAR_HIT)) again(b); else b.close(); }; b.hear = () => again(b); b.update = (dt) => { if (!b.t && line) say(b, line, 0.88); b.t += dt; b.fx.update(dt); }; return b;
}

// ---------------------------------------------------------------- the rivals say hello
export function meetBoard({ track = 'village', name = 'Leo', look = 'racer', cols = [3, 5, 4], pick = 0 }) {
  const title = R.CUPS[track].replace(/^the/, 'The'), b = board({ track, rest: 0.8, line: 'Meet your rivals! They have all won a cup before.' }); b.ear = { x: 326, y: 312, w: 60, h: 56 }; b.info = () => 'Gặp các đối thủ';
  const cards = K.layer(W, 260, (c) => R.RIVALS.forEach((r, i) => { const x = 14 + i * 180; K.card(c, x, 8, 172, 246, { r: 16 }); K.box(c, x + 8, 82, 156, 124, 12, BACK[i], null); K.label(c, r.name, x + 86, 222, 22, K.TEXT); K.label(c, `đi xe ${KOLOR[cols[i]]}`, x + 86, 242, 14.5, K.SOFT, { weight: 700 }); }));
  b.draw = (c, t) => {
    b.back.draw(c); const k = K.clamp(b.t / 0.35); cards.draw(c, 0, 42 + (1 - K.pop(k)) * 60);
    R.RIVALS.forEach((r, i) => { const x = 100 + i * 180, on = K.clamp((b.t - 0.25 - i * 0.3) / 0.3), hop = b.t > 0.6 + i * 0.5 && b.t < 1.4 + i * 0.5 ? Math.abs(Math.sin(b.t * 9)) * 0.3 : 0; if (on <= 0) return; kart(c, x + 6, 244, 1.24 * K.pop(on), { col: COLS[cols[i]], look: FACES[r.id], t, up: hop * 12 }); K.at(c, x, 82, { s: K.pop(on) }, () => { K.bubble(c, -80, -26, 160, 48, 0, 36); K.para(c, r.says[pick % r.says.length], -73, -25, 146, 46, { max: 17, min: 15 }); }); });
    K.ribbon(c, title, 280, 26, { px: 25, col: K.C.orange }); K.card(c, 12, 314, 376, 52, { r: 13 }); K.stampPortrait(c, look, 40, 340, 19, { mood: b.t < 3 ? 'talk' : 'happy', t }); K.label(c, 'Meet your rivals!', 68, 332, 18, K.TEXT, { align: 'left', max: 250 }); K.label(c, 'Hôm nay họ chạy thế nào? Nghe tiếp nhé.', 68, 353, 14, K.SOFT, { align: 'left', weight: 700, max: 262 }); K.hearButton(c, { x: 334, y: 322, w: 46, h: 28 }); K.button(c, NEXT, 'Next', { key: 'Enter', tone: 'green', px: 21 });
  }; return b;
}
const KOLOR = ['đỏ', 'xanh biển', 'vàng', 'tím', 'xanh lá', 'hồng'];

// ---------------------------------------------------------------- the briefing: one text, three choices
const CARDS = [12, 194, 376].map((x) => ({ x, y: 188, w: 172, h: 124 })), OK = { x: 402, y: 318, w: 148, h: 50 }, EAR = { x: 470, y: 4, w: 78, h: 44 }, SLOT = [0, 1, 2].map((i) => ({ x: 92 + i * 54, y: 319, w: 50, h: 48 }));
const SKY = { sun: ['#6cc2f0', '#c9ecf6'], cloud: ['#9fb3c4', '#d5dde2'], rain: ['#7f94ac', '#b8c6d2'], damp: ['#a4b4c0', '#d9dfe0'] };
function garage(c, now) {
  const fine = now === 'sun', wet = now === 'rain' || now === 'damp', [top, low] = SKY[now] || SKY.sun; K.sky(c, W, 215, top, K.mix(top, low, 0.6), low); if (fine) K.sun(c, 40, 170, 15); else for (const [x, y, s] of [[60, 172, 0.7], [300, 168, 0.6], [505, 172, 0.8]]) K.cloud(c, x, y, s, '#c8d2da', '#93a2b0');
  K.hills(c, W, 196, 9, K.mix('#a4d078', '#8296a0', fine ? 0 : 0.2), { seed: 4 }); c.fillStyle = K.mix('#84c260', '#7a8e90', fine ? 0 : 0.2); c.fillRect(0, 206, W, 60); c.fillStyle = wet ? '#6d7486' : '#8c8894'; c.fillRect(0, 236, W, H); for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#fff3e0' : '#d8503c'; c.fillRect(i * 40, 233, 40, 6); } c.fillStyle = wet ? '#5e6577' : '#7d7986'; c.fillRect(0, 314, W, H);
  if (wet) for (const [x, y, r] of [[190, 370, 40], [330, 366, 30]]) K.oval(c, x, y, r, r * 0.16, '#a9c6dc', null);
}
const SHEDS = new Map(), shed = (now) => { if (!SHEDS.has(now)) SHEDS.set(now, K.layer(W, H, (c) => garage(c, now))); return SHEDS.get(now); };
/** What has to be read: the briefing without its first words, which stand in the row with the name. */
const factsOf = (q) => q.text.slice(q.hello.length).trim();
const HEAD = { tyre: 'Chọn lốp', part: 'Chọn món lắp thêm', plan: 'Chọn kế hoạch thắng' };
/** o: { q: a race of cupPlan (or { plan: tryPlan } with trial), star, look, name, helper, col, driver }. Ends with result = { tyre, part, plan }. Nothing says right or wrong (only the trial does). */
export function briefBoard({ q, star = 0, trial = false, look = 'racer', name = 'Leo', helper = false, driver = 'nam', col = K.C.red }) {
  const jobs = trial ? ['plan'] : JOBS, text = trial ? q.plan.text : q.text, body = trial ? text : factsOf(q), now = trial ? 'sun' : q.now, fx = new K.Fx(), p = { t: 0, n: 0, sel: -1, picks: {}, calm: 0.5, wait: 0, chosen: -9, out: 0, answer: null, result: null, trial, line: '', queue: [], tries: 0 };
  const words = Object.fromEntries(jobs.map((j) => [j, K.layer(W, 130, (c) => q[j].options.forEach((id, i) => { const x = ALL[id], b = CARDS[i]; if (R.TYRES[id]) thing(c, id, b.x + 86, 37, 62); K.label(c, x.en, b.x + 86, 80, 17.5, K.TEXT, { max: 160 }); K.label(c, x.vi, b.x + 86, 97, 14.5, '#6a4420', { max: 160 }); K.label(c, x.does, b.x + 86, 112, 13, K.SOFT, { weight: 700, max: 162 }); }))]));
  const job = () => jobs[p.n], opts = () => q[job()].options, go = (n) => { p.n = n; p.sel = p.picks[jobs[n]] ? q[jobs[n]].options.indexOf(p.picks[jobs[n]]) : -1; p.calm = 0.45; p.chosen = p.t; };
  const later = (code) => { if (!YES.includes(code) && p.queue.length < 4) p.queue.push(code); };
  const next = () => { const open = jobs.findIndex((j) => !p.picks[j]); if (open < 0) { p.out = 0.01; p.queue.length = 0; } else go(open); };
  const fit = () => { if (p.calm > 0 || p.wait > 0 || p.out || p.answer || p.sel < 0) return; const id = opts()[p.sel]; fx.sparkle(CARDS[p.sel].x + 86, 228, 8, 50, '#ffffff'); if (trial) { p.answer = { ok: id === q.plan.a, t: 0 }; p.tries += 1; if (p.answer.ok) p.picks.plan = id; return; } p.picks[job()] = id; p.wait = 0.5; };
  const close = () => { if (p.answer.t < 0.5) return; if (p.answer.ok) p.out = 0.01; else p.calm = 0.3; p.sel = p.answer.ok ? p.sel : -1; p.answer = null; };
  p.key = (code) => {
    if (p.out) { if (p.out > 0.6 && YES.includes(code)) p.out = 9; return; } if (p.answer) { if (YES.includes(code)) close(); return; } if (p.calm > 0 || p.wait > 0) { later(code); return; } const i = pickIndex(code, 3); if (i >= 0) { p.sel = i; return; }
    if (code === 'ArrowLeft' || code === 'KeyA') p.sel = p.sel < 0 ? 0 : (p.sel + 2) % 3; else if (code === 'ArrowRight' || code === 'KeyD') p.sel = (p.sel + 1) % 3; else if ((code === 'ArrowUp' || code === 'KeyW' || code === 'Backspace') && p.n > 0) go(p.n - 1); else if (YES.includes(code)) fit();
  };
  p.click = (x, y) => {
    if (p.out) { if (p.out > 0.6) p.out = 9; return; } if (p.answer) { close(); return; } if (inBox(x, y, EAR)) { again(p); return; } if (inBox(x, y, OK)) { fit(); return; } const s = trial ? -1 : SLOT.findIndex((b) => inBox(x, y, b)); if (s >= 0) { if (p.calm <= 0 && p.wait <= 0 && p.picks[jobs[s]] && s !== p.n) go(s); return; }
    const i = CARDS.findIndex((b) => inBox(x, y, b)); if (i < 0) return; if (p.calm > 0 || p.wait > 0) later('Digit' + (i + 1)); else if (i !== p.sel) { p.sel = i; p.chosen = p.t; } else if (p.t - p.chosen > 0.45) fit();
  };
  p.hear = () => again(p); p.q = q; p.options = () => opts(); p.job = () => job();
  // "Chưa hiểu" (ui/arcade.js): the message with the three places that decide
  p.whyLine = () => (p.out ? '' : body);
  p.update = (dt) => { if (!p.t) say(p, text, 0.88); p.t += dt; fx.update(dt); if (p.answer) p.answer.t += dt; if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) next(); } else if (p.calm > 0) { p.calm -= dt; if (p.calm <= 0 && !p.out) for (const k of p.queue.splice(0)) p.key(k); } if (p.out) { p.out += dt; if (p.out > (trial ? 0.6 : 2.3)) p.result = { ...p.picks }; } };
  p.info = () => (p.out ? 'Xong! Ra đường đua' : trial ? 'Tập thử · không tính điểm' : `Chuẩn bị ${p.n + 1}/3 · cuộc đua ${q.n + 1}/2`);
  p.draw = (c, t) => {
    shed(now).draw(c); if (now === 'rain') K.rain(c, W, H, t, 28, 'rgba(225,240,252,.5)'); if (p.out) { ready(c, p, t, { look, driver, col, trial, q }); return; } const j = job(), a = p.answer, keys = a || helper ? [q[j].key] : [];
    K.card(c, 10, 6, 540, 150, { r: 14 }); K.stampPortrait(c, look, 46, 44, 29, { mood: p.t % 60 < 4 ? 'talk' : 'happy', t }); K.label(c, trial ? `${name} says…` : `${name}: ${q.hello}`, 86, 23, 16.5, '#8a4a10', { align: 'left', max: 380 }); hearAt(c, 9); K.label(c, trial ? 'đối thủ' : R.RIVALS[star].name, 46, 144, 13.5, K.SOFT, { max: 68 }); K.stampPortrait(c, trial ? FACES.jett : faceOf(star), 46, 110, 23, { back: BACK[trial ? 2 : star], t: t + 1.4 });
    richText(c, body, 86, 39, 456, trial ? 90 : 115, { max: 19, min: 15, marks: keys, style: a ? 'glow' : 'line' });
    K.box(c, 134, 160, 292, 25, 12, '#5a3a78', '#ffffff', 2.2); K.label(c, trial ? 'Tập thử: chọn kế hoạch' : `${p.n + 1}/3 · ${HEAD[j]}`, 280, 173, 15.5, '#ffffff', { max: 274 });
    q[j].options.forEach((id, i) => { const b = CARDS[i], on = p.sel === i, bad = a && !a.ok && on, good = a && a.ok && on; K.at(c, bad ? K.shake(a.t / 0.5) : 0, 0, {}, () => { K.card(c, b.x, b.y, b.w, b.h, { tone: good ? ['#dff6d4', K.C.good] : bad ? ['#ffe0d2', K.C.bad] : on ? ['#fff3c0', K.C.orange] : 'paper', lw: on ? 4.4 : 3 }); if (!R.TYRES[id]) gadget(c, id, b.x + 90, b.y + 37, 56, on ? t : 0); K.keycap(c, String(i + 1), b.x + 18, b.y + 18, 11); if (good) K.tick(c, b.x + b.w - 16, b.y + 16, 13); if (bad) K.cross(c, b.x + b.w - 16, b.y + 16, 13); }); }); words[j].draw(c, 0, 188);
    if (trial) { if (a) { K.card(c, 14, 319, 376, 48, { tone: a.ok ? ['#dff6d4', K.C.good] : ['#ffe9dc', K.C.bad], r: 11 }); K.para(c, a.ok ? 'Yes! A shield stops the balls.' : `Look again: "${q.plan.key}".`, 24, 321, 356, 44, { max: 18, min: 15 }); } else note(c, 14, 376, p.sel < 0 ? 'Đối thủ làm gì? Chọn cách thắng bạn ấy.' : 'Bấm Choose để chọn.'); K.button(c, OK, a ? (a.ok ? 'Race!' : 'Try again') : 'Choose', { key: 'Enter', tone: 'green', px: 21, state: !a && p.sel < 0 ? 'off' : 'normal' }); fx.draw(c); return; }
    kart(c, 46, 364, 0.6, { col, look: driver, wheel: p.picks.tyre || '', part: p.picks.part || '', t }); SLOT.forEach((b, i) => { const id = p.picks[jobs[i]], on = i === p.n; K.box(c, b.x, b.y, b.w, b.h, 10, on ? '#fff3c0' : 'rgba(255,251,234,.92)', on ? K.C.orange : '#6a4420', on ? 3.4 : 2); if (id) gadget(c, id, b.x + 25, b.y + 24, 36); else K.label(c, String(i + 1), b.x + 25, b.y + 25, 20, '#c9b48a'); });
    note(c, 258, 138, p.sel < 0 ? 'Đọc kỹ rồi chọn' : 'Bấm Choose'); K.button(c, OK, 'Choose', { key: 'Enter', tone: 'green', px: 21, state: p.sel < 0 ? 'off' : p.wait > 0 ? 'pressed' : 'normal' }); fx.draw(c);
  };
  return p;
}
const note = (c, x, w, s) => { K.box(c, x, 327, w, 32, 10, 'rgba(255,251,234,.92)', '#6a4420', 2); K.label(c, s, x + w / 2, 343.5, 15, '#5a3a10', { max: w - 10 }); };
/** All is fitted: the crew cheers, the kart drives to the start. */
function ready(c, p, t, { look, driver, col, trial, q }) {
  const go = K.clamp((p.out - 1.5) / 0.7), n = q.n || 0; K.stampPerson(c, 'farmer', 84, 322, 104, { arm: 'up', mood: 'glad', hop: Math.abs(Math.sin(t * 7)) * 0.4 }); K.stampPerson(c, look, 478, 322, 112, { arm: 'up', mood: 'glad', hop: Math.abs(Math.sin(t * 7 + 1)) * 0.4, flip: true }); kart(c, 280 + go * go * 430, 336, 1.7, { col, look: driver, wheel: p.picks.tyre || '', part: p.picks.part || '', t, spin: go * 14, tilt: go ? -0.06 : 0 });
  const s = trial ? 'Now the real cup!' : n ? 'Last race! Good luck!' : 'Race one! Good luck!'; K.at(c, 280, 60, { s: K.pop(K.clamp(p.out / 0.35)) }, () => K.ribbon(c, s, 0, 0, { px: 29, col: K.C.orange }));
  if (!trial) JOBS.forEach((j, i) => { const k = K.pop(K.clamp((p.out - 0.15 - i * 0.12) / 0.3)); if (k > 0.02) K.at(c, 196 + i * 84, 134, { s: k }, () => { K.card(c, -37, -36, 74, 72, { r: 12 }); gadget(c, p.picks[j], 0, 0, 52, t); }); });
}

// ---------------------------------------------------------------- after a race
const COND = { wet: 'Đường ướt', dry: 'Đường khô', mud: 'Đường đầy bùn', hot: 'Máy quá nóng', low: 'Sắp hết xăng', bumpy: 'Đường rất xóc' };
/** What the briefing said: the three places that decided, what was fitted and what was right. */
export function lookBack({ q, star, picks, track, place }) {
  const b = board({ track, late: q.n > 0, rest: 0.8 }), r = R.RIVALS[star], right = JOBS.filter((j) => picks[j] === q[j].a).length; b.info = () => `Xem lại cuộc đua ${q.n + 1}/2`;
  b.draw = (c, t) => {
    b.back.draw(c); K.veil(c, W, H, 0.3); K.at(c, W / 2, H / 2, { s: Math.max(0.02, K.pop(K.clamp(b.t / 0.3))) }, () => K.at(c, -W / 2, -H / 2, {}, () => {
      K.card(c, 8, 18, 544, 348, { r: 18, lw: 4 }); K.ribbon(c, `Race ${q.n ? 'two' : 'one'}: ${['first', 'second', 'third', 'fourth'][place - 1]} place${place < 3 ? '!' : '.'}`, 280, 22, { px: 21, col: place < 3 ? K.C.good : K.C.orange }); K.box(c, 18, 44, 524, 126, 12, '#fff6d8', '#e0b45c', 2); richText(c, factsOf(q), 28, 46, 504, 122, { max: 18, min: 15, marks: JOBS.map((j) => q[j].key) });
      JOBS.forEach((j, i) => { const x = 18 + i * 177, ok = picks[j] === q[j].a, id = q[j].a; K.box(c, x, 176, 170, 134, 12, ok ? '#e6f7dc' : '#fdeadd', ok ? K.C.good : '#d9905c', 2.4); K.para(c, j === 'plan' ? `${r.name} ${R.TRICKS[q.plan.cond]}` : COND[q[j].cond], x + 5, 178, 160, 24, { max: 15, min: 13, col: ok ? '#1d6a30' : '#8a3a18' });
        if (ok) { gadget(c, id, x + 85, 240, 62, t); K.tick(c, x + 148, 214, 13); } else { K.at(c, 0, 0, { a: 0.7 }, () => gadget(c, picks[j], x + 38, 242, 44)); K.cross(c, x + 58, 216, 10); K.arrow(c, x + 80, 242, 10); gadget(c, id, x + 126, 240, 52, t); } K.label(c, ALL[id].en, x + 85, 293, 16.5, K.TEXT, { max: 160 }); });
      K.label(c, right === 3 ? 'Con đọc rất giỏi: đúng cả ba!' : `Con chọn đúng ${right} trên 3 món.`, 24, 340, 16, '#5a3a10', { align: 'left', max: 360 }); K.button(c, NEXT, 'Next', { key: 'Enter', tone: 'green', px: 21 });
    }));
  }; return b;
}
/** The table. rows: core table(orders) now, was: the table before this race (or none), star, cols: the karts, n: 1 or 2 races. The rows slide to their new places. */
export function tableBoard({ rows, was = null, star, cols, mine = 0, track, driver = 'nam', look, name }) {
  const n = rows[0].pts.length, end = n === 2, me = rows.find((r) => r.who === 'me'), him = rows.find((r) => r.who === star), r = R.RIVALS[star], tie = end ? R.tieLine(rows) : '', quote = me.place < him.place ? (end ? 'Well done! You have more points than me.' : r.lost) : r.won, line = tie || quote, b = board({ track, late: end, rest: 0.9, line }); b.ear = { x: 330, y: 306, w: 60, h: 62 }; b.info = () => (end ? 'Bảng điểm cuối cùng' : 'Bảng điểm sau cuộc đua 1');
  const start = was || [...rows].sort((a, q) => (a.who === 'me' ? -1 : a.who) - (q.who === 'me' ? -1 : q.who)), from = (who) => start.findIndex((x) => x.who === who), mineCol = COLS[mine];
  const strips = new Map(rows.map((x) => [x.who, K.layer(520, 50, (c) => { const you = x.who === 'me'; K.box(c, 2, 2, 516, 44, 12, you ? '#fff0b4' : '#fffbea', you ? K.C.orange : '#6a4420', you ? 3.6 : 2.2); K.portrait(c, you ? driver : faceOf(x.who), 74, 24, 18, { back: you ? '#cfe9f2' : BACK[x.who] }); K.label(c, you ? 'You' : R.RIVALS[x.who].name, 102, 24.5, 20, K.TEXT, { align: 'left' }); above(c, 212, 24, 0.62, you ? mineCol : COLS[cols[x.who]], Math.PI / 2); for (let i = 0; i < n; i++) K.label(c, `+${x.pts[i]}`, 302 + i * 76, 24.5, 20, '#5a3a10'); if (!end) K.label(c, '…', 378, 20, 20, '#c9b48a'); })]));
  b.draw = (c, t) => {
    b.back.draw(c); K.veil(c, W, H, 0.16); K.card(c, 10, 17, 540, 285, { r: 18, lw: 4 }); K.ribbon(c, end ? 'The final table' : 'After race one', 280, 23, { px: 22, col: K.C.orange }); for (const [s, x] of [['Race 1', 322], ['Race 2', 398], ['Points', 482]]) K.label(c, s, x, 60, 15.5, K.SOFT);
    const k = K.ease(K.clamp((b.t - 0.9) / 0.8)); [...rows].reverse().forEach((x) => { const i = rows.indexOf(x), y = 72 + (from(x.who) + (i - from(x.who)) * k) * 53, up = i < from(x.who) && k > 0 && k < 1; K.at(c, 280, y + 24, { s: up ? 1.03 : 1 }, () => K.at(c, -280, -y - 24, {}, () => { strips.get(x.who).draw(c, 20, y); const total = Math.round(x.total - x.pts[n - 1] + x.pts[n - 1] * K.clamp((b.t - 0.3) / 0.6)); K.label(c, String(total), 482, y + 24.5, 25, x.who === 'me' ? '#b8421a' : K.TEXT); if (k > 0.98) { if (end && i < 3) cup(c, 50, y + 23, 34, i + 1, { t, flash: false }); else K.badge(c, i + 1, 48, y + 24, 14, i ? '#8a6a9a' : K.C.orange); if (x.tie && end) K.label(c, '=', 512, y + 24, 20, K.C.orange); } })); });
    if (tie && k > 0.98) K.label(c, 'Bằng điểm: ai về trước ở cuộc đua 2 thì xếp trên.', 280, 291, 14, '#8a4a10', { max: 500 });
    K.card(c, 12, 308, 378, 58, { r: 13 }); K.stampPortrait(c, tie ? look : FACES[r.id], 42, 337, 21, { mood: b.t < 3.4 ? 'talk' : 'happy', back: tie ? '#cfe9f2' : BACK[star], t }); K.para(c, line, 70, 309, 260, 56, { max: 18, min: 15, align: 'left' }); K.hearButton(c, { x: 334, y: 323, w: 46, h: 28 }); K.button(c, NEXT, 'Next', { key: 'Enter', tone: 'green', px: 21 });
  }; return b;
}

// ---------------------------------------------------------------- the end: the podium
/** A firework: a line that climbs, then two rings of lights that open, sink and go out. */
function firework(c, { x, y, t, col }) { if (t < 0.4) { const k = t / 0.4; K.line(c, [[x, y + 150 * (1 - k) + 16], [x, y + 150 * (1 - k)]], col, 3); return; } const k = Math.min(1, (t - 0.4) / 1.1); if (k >= 1) return; const open = 1 - (1 - k) ** 3; K.at(c, x, y + 16 * k * k, { a: k < 0.55 ? 1 : (1 - k) / 0.45 }, () => { for (const [n, r, w] of [[14, 50, 4.4], [9, 28, 3.6]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r, cx = Math.cos(a), cy = Math.sin(a); K.line(c, [[cx * r * open * 0.62, cy * r * open * 0.62], [cx * r * open, cy * r * open]], col, w * 0.55); K.oval(c, cx * r * open, cy * r * open, w * 0.75, w * 0.75, '#ffffff', null); } }); }
const BLOCK = [{ x: 280, y: 188, w: 106 }, { x: 172, y: 214, w: 104 }, { x: 388, y: 228, w: 104 }];
/** rows: the final table. Fireworks for the gold cup, the cup in the hands of the winner, and what the strongest rival says to the child. */
export function podiumBoard({ rows, star, cols, mine = 0, track, driver = 'nam' }) {
  const place = rows.find((r) => r.who === 'me').place, name = R.CUPS[track], line = place === 1 ? `You are the champion! You have won ${name}!` : place === 2 ? 'Second place! The silver cup is yours!' : place === 3 ? 'Third place! The bronze cup is yours!' : 'Fourth place today. Read, plan and try again!', b = board({ track, late: true, rest: 1.4, line }), says = place === 1 ? R.RIVALS[star].bye : ''; b.ear = { x: 330, y: 306, w: 60, h: 62 }; b.info = () => 'Lễ trao cúp';
  const steps = K.layer(W, 180, (c) => BLOCK.forEach((q, i) => { const y = q.y - 180, [col, low] = METAL[i + 1]; K.box(c, q.x - q.w / 2, y, q.w, 324 - q.y, 6, col); K.box(c, q.x - q.w / 2, y, q.w, 11, 5, K.lighter(col, 0.45)); K.label(c, rows[i].who === 'me' ? 'You' : R.RIVALS[rows[i].who].name, q.x, y + 25, 18, K.TEXT); K.oval(c, q.x, y + 55, 18, 18, low, K.INK, 2.6); K.label(c, String(i + 1), q.x, y + 56, 23, '#ffffff', { halo: K.INK }); })), upd = b.update; b.rockets = []; let boom = 1, n2 = 0;
  b.update = (dt) => { upd(dt); for (const q of b.rockets) q.t += dt; if (place === 1 && b.t > 1.2) { boom -= dt; if (boom <= 0) { boom = 0.55; n2 += 1; const x = [64, 492, 118, 448, 40][n2 % 5]; b.rockets.push({ x, y: 48 + (n2 * 17) % 34, t: 0, col: ['#ffe36e', '#ff7ab0', '#6ad0ff', '#9af08a'][n2 % 4] }); if (b.rockets.length > 4) b.rockets.shift(); b.fx.confetti(x < 280 ? 110 : 450, 190, 14, 0.9); } } else if (place < 4 && b.t > 1.2 && boom > 0) { boom = 0; b.fx.confetti(BLOCK[place - 1].x, 180, 26); } };
  b.draw = (c, t) => {
    b.back.draw(c); for (const q of b.rockets) firework(c, q); b.fx.draw(c); steps.draw(c, 0, 180); const n = [2, 1, 0]; for (const i of n) { const row = rows[i], q = BLOCK[i], on = K.clamp((b.t - 0.2 - (2 - i) * 0.4) / 0.35), you = row.who === 'me'; if (on <= 0) continue; const h = i ? 84 : 94, y = q.y + 7 - (1 - K.ease(on)) * 60, hop = (you || !i) && on >= 1 ? Math.abs(Math.sin(t * (you ? 5.5 : 4) + i)) * 0.16 : 0; K.stampPerson(c, you ? driver : faceOf(row.who), q.x, y, h, { arm: i ? 'wave' : 'up', mood: 'glad', hop }); if (on >= 1) { if (!i) K.at(c, q.x, y - h - 8 - hop * h * 0.26, { r: Math.sin(t * 3) * 0.06, s: K.pop(K.clamp((b.t - 1.4) / 0.4)) }, () => cup(c, 0, 0, 56, 1, { t })); else cup(c, q.x + 38, y - 24, 40, i + 1, { t }); } if (you && i && on >= 1) K.arrow(c, q.x, y - h - 20 + Math.sin(t * 5) * 4, 11, 'down'); }
    const last = rows[3], you = last.who === 'me'; K.stampPerson(c, you ? driver : faceOf(last.who), 492, 300, 82, { arm: 'up', mood: you ? 'happy' : 'glad', flip: true }); kart(c, 66, 300, 0.95, { col: rows[0].who === 'me' ? COLS[mine] : COLS[cols[rows[0].who]], t }); if (you) K.arrow(c, 492, 200 + Math.sin(t * 5) * 4, 11, 'down');
    K.at(c, 280, 26, { s: K.pop(K.clamp((b.t - 0.9) / 0.4)) }, () => K.ribbon(c, place === 1 ? 'You are the champion!' : ['', '', 'Second place!', 'Third place!', 'Well tried!'][place], 0, 0, { px: 27, col: place === 1 ? K.C.good : K.C.orange }));
    K.card(c, 12, 308, 378, 58, { r: 13 }); if (says && b.t > 2.6) K.stampPortrait(c, faceOf(star), 42, 337, 21, { mood: 'talk', back: BACK[star], t }); else cup(c, 42, 337, 44, Math.min(3, place), { t, a: place > 3 ? 0.35 : 1 }); K.para(c, says && b.t > 2.6 ? says : line, 72, 310, 256, 54, { max: 18, min: 15, align: 'left' }); K.hearButton(c, { x: 334, y: 323, w: 46, h: 28 }); K.button(c, NEXT, 'Next', { key: 'Enter', tone: 'green', px: 21 });
  }; return b;
}
/** The shelf in the garage: the best cup of every track. cups: { village: 1, … }. */
export function shelf(c, cups, track, t) { const all = Object.keys(R.CUPS), n = all.filter((k) => cups[k]).length; K.card(c, 120, 100, 320, 50, { r: 13 }); K.label(c, 'Tủ cúp', 158, 117, 14.5, K.SOFT); K.label(c, `${n}/6`, 158, 135, 14.5, K.TEXT); all.forEach((k, i) => { const x = 212 + i * 39, own = cups[k]; if (k === track) K.box(c, x - 19, 103, 38, 43, 9, '#fff0b4', K.C.orange, 2.4); if (own) cup(c, x, 125, 36, own, { t: t + i * 0.3 }); else { K.at(c, 0, 0, { a: 0.22 }, () => cup(c, x, 125, 36, 2, { flash: false })); K.label(c, '?', x, 122, 16, '#a89468'); } }); }

// ---------------------------------------------------------------- on the road (pictures and Vietnamese only)
/** The order of the race as four small faces under the map, and what was fitted. o: { cols, mine, driver, star, t } */
export function cupHud(c, s, { cols, mine = 0, driver = 'nam', t = 0 }) {
  if (s.over) return; const order = s.ranks(); K.box(c, W - 46, 112, 38, 150, 12, 'rgba(46,34,58,.72)', '#ffffff', 1.6); order.forEach((who, i) => { const you = who === 'me', y = 132 + i * 36; K.stampPortrait(c, you ? driver : faceOf(who), W - 27, y, you ? 14 : 12, { back: you ? '#ffe36e' : BACK[who], edge: you ? '#ff8a2a' : COLS[cols[who]] }); });
  K.box(c, 10, 110, 100, 36, 10, 'rgba(255,251,234,.92)', '#6a4420', 2); ['tyre', 'part', 'plan'].forEach((k, i) => { if (s.fit[k]) gadget(c, s.fit[k], 28 + i * 32, 127, 25, 0); });
}
/** A face above every rival's kart. spot(d, lane, height) gives the place on the picture. */
export function tags(c, s, spot, cols) { s.rivals.map((r, i) => [r, i]).sort((a, b) => b[0].d - a[0].d).forEach(([r, i]) => { const gap = r.d - s.distance; if (gap < 1.5 || gap > 75) return; const [x, y] = spot(r.d, r.lane, 2), k = K.clamp(16 / (gap + 9) * 1.5, 0.42, 1), rad = [9, 12, 15][k > 0.8 ? 2 : k > 0.55 ? 1 : 0]; if (y < 100 || x < 16 || x > W - 60) return; K.stampPortrait(c, faceOf(i), x, y - rad, rad, { back: BACK[i], edge: COLS[cols[i]], mood: s.cup && s.cup.star === r && s.cup.rush > 0 ? 'glad' : 'happy' }); }); }
