// (23/12, turn 143) Kart Race, the pit stop of levels 2 and 3 on the 2D canvas (560 x 373), and the look back at the end. The kart and the clock stand still:
// the host reads a short message about the weather, the child chooses tyres; then one about the kart, and she chooses a part. Nothing says "right" or
// "wrong" here: the last lap shows it, and pitReview explains it. The texts and the rules are in core/deep/race.js.
import * as K from '../art/kit.js';
import * as R from '../../core/deep/race.js';
import { sayCard, richText, hearAt, HEAR_HIT } from '../levels.js';
import { inBox, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';

export const W = 560, H = 373;
const YES = ['Enter', 'NumpadEnter', 'Space'];
const RUBBER = '#3b3a42', RUBBER2 = '#55535e';

// ---------------------------------------------------------------- pictures of the things
/** A tyre: its tread from the front and its side behind it, 100 high around (0, 0), on the ground it was made for. */
function tyre(c, kind, { ground = true } = {}) {
  const water = kind === 'grooved', mud = kind === 'chunky';
  if (ground) { K.oval(c, 0, 42, 62, 12, water ? '#7cc4ea' : mud ? '#8a5a34' : '#a9a6b0', null); if (water) for (const [x, y] of [[-40, 42], [38, 45], [0, 50]]) K.arc(c, x, y, 8, 0.2, 2.9, '#e2f5ff', 2); if (mud) for (const [x, y, r] of [[-46, 40, 7], [46, 42, 8], [-22, 49, 5]]) K.oval(c, x, y, r, r * 0.6, '#6d4426', null); if (!water && !mud) K.line(c, [[-46, 44], [-26, 44]], '#fff4d0', 3); }
  // the side of the wheel, half hidden
  K.oval(c, 22, -4, 38, 42, RUBBER, K.INK, 2.6); K.oval(c, 25, -4, 23, 27, '#d8dbe4', K.INK, 2.2); K.oval(c, 25, -4, 7, 8, '#e5482f', K.INK, 1.8); for (let i = 0; i < 5; i++) { const a = i * K.TAU / 5 - 0.4; K.line(c, [[25 + Math.cos(a) * 9, -4 + Math.sin(a) * 10], [25 + Math.cos(a) * 20, -4 + Math.sin(a) * 23]], '#8d92a4', 3.4); }
  if (mud) for (let i = 0; i < 6; i++) { K.box(c, -49, -44 + i * 14, 9, 9, 2, RUBBER2, K.INK, 2); K.box(c, 1, -44 + i * 14, 9, 9, 2, RUBBER2, K.INK, 2); }
  K.box(c, -42, -47, 45, 88, 14, RUBBER, K.INK, 2.6); const t = () => { c.moveTo(-40, -45); c.lineTo(1, -45); c.lineTo(1, 39); c.lineTo(-40, 39); };
  K.inside(c, t, () => {
    if (water) { for (let i = -1; i < 7; i++) { const y = -50 + i * 15; K.line(c, [[-42, y], [-24, y + 13]], '#a9dcf5', 4); K.line(c, [[3, y], [-15, y + 13]], '#a9dcf5', 4); } K.line(c, [[-19.5, -46], [-19.5, 40]], '#a9dcf5', 4.6); }
    else if (mud) { for (let i = 0; i < 7; i++) for (let k = 0; k < 2; k++) K.box(c, -37 + k * 20 + (i % 2) * 4 - 2, -46 + i * 13, 14, 8, 2, '#75727f', '#25242a', 1.6); }
    else { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-34, -46, 9, 90); c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(-20, -46, 4, 90); }
  });
  if (water) for (const [x, y, r] of [[-54, 18, 0.5], [-60, 0, 0.4], [-50, -14, 0.32]]) K.at(c, x, y, { s: r }, () => { K.shape(c, () => { c.moveTo(0, -16); c.bezierCurveTo(4, -6, 12, 0, 12, 8); c.arc(0, 8, 12, 0, Math.PI); c.bezierCurveTo(-12, 0, -4, -6, 0, -16); }, '#6cc0ee', K.INK, 3); });
}
const THING = {
  fan(c, t) { K.box(c, -20, 34, 40, 11, 4, '#4a6a9a'); K.box(c, -5, 24, 10, 14, 2, '#8d92a4'); K.oval(c, 0, -8, 39, 39, '#e8f4fa'); for (let i = 0; i < 4; i++) K.at(c, 0, -8, { r: t * 7 + i * Math.PI / 2 }, () => K.shape(c, () => { c.moveTo(0, 0); c.bezierCurveTo(-3, -14, -2, -28, 11, -33); c.bezierCurveTo(22, -26, 14, -9, 0, 0); }, '#5ab4e8', K.INK, 2)); K.oval(c, 0, -8, 7, 7, '#ffd15a'); for (const r of [24, 39]) K.oval(c, 0, -8, r, r, null, 'rgba(74,42,22,.55)', r > 30 ? 4 : 1.6); for (const [x, y] of [[48, -26], [54, -8], [48, 10]]) K.bend(c, [x, y], [x + 8, y - 6], [x + 16, y], '#7cc4ea', 3); },
  can(c) { K.shape(c, () => { c.moveTo(-30, -20); c.lineTo(-20, -34); c.lineTo(24, -34); c.lineTo(32, -24); c.lineTo(32, 42); c.lineTo(-30, 42); }, '#e5482f', K.INK, 2.8); K.line(c, [[-12, -34], [-12, -46], [14, -46], [14, -34]], K.INK, 9); K.line(c, [[-12, -34], [-12, -46], [14, -46], [14, -34]], '#b8341f', 5); K.limb(c, [[-26, -28], [-44, -42]], 9, '#ffd15a'); K.line(c, [[-20, -10], [22, 32]], '#b8341f', 5); K.line(c, [[22, -10], [-20, 32]], '#b8341f', 5); K.oval(c, 1, 11, 15, 15, '#fff3cf'); K.at(c, 1, 11, { s: 0.7 }, () => K.shape(c, () => { c.moveTo(0, -15); c.bezierCurveTo(4, -6, 10, 0, 10, 6); c.arc(0, 6, 10, 0, Math.PI); c.bezierCurveTo(-10, 0, -4, -6, 0, -15); }, '#f5a52e', K.INK, 2.4)); K.oval(c, -25, -4, 3, 9, 'rgba(255,255,255,.4)', null); },
  springs(c) { for (const x of [-23, 23]) { K.box(c, x - 17, -44, 34, 10, 4, '#8d92a4'); K.box(c, x - 17, 34, 34, 10, 4, '#8d92a4'); for (let i = 0; i < 6; i++) { const y = -33 + i * 11.4; K.limb(c, [[x - 14, y + 7], [x + 14, y + 1]], 6, i % 2 ? '#ffd15a' : '#ffe08a', K.INK, 2); } } },
};
/** A tyre or a part by name, `size` high around (x, y). */
export function thing(c, name, x, y, size = 80, t = 0) { K.at(c, x, y, { s: size / 100 }, () => (R.TYRES[name] ? tyre(c, name) : THING[name] ? THING[name](c, t) : null)); }

/** The kart from the side, 100 long, standing on (x, y). wheel: a name of TYRES (nothing: plain), part: a name of PARTS on its back, look: who drives. */
export function kart(c, x, y, s, { col = K.C.red, wheel = '', part = '', look = '', t = 0, up = 0, spin = 0, tilt = 0, flip = false, wheels = true } = {}) {
  K.shadow(c, x, y + 1, 62 * s, 7 * s, 0.24);
  K.at(c, x, y - up * s, { s, r: tilt, flip }, () => {
    const d = K.darker(col, 0.28), l = K.lighter(col, 0.35); if (part) K.at(c, -46, -44, { s: 0.3 }, () => THING[part](c, t));
    K.box(c, -52, -31, 10, 20, 3, '#6a6f80'); K.shape(c, () => { c.moveTo(-50, -14); c.lineTo(-46, -30); c.quadraticCurveTo(-34, -36, -22, -28); c.lineTo(4, -26); c.quadraticCurveTo(26, -34, 44, -22); c.quadraticCurveTo(60, -18, 58, -9); c.lineTo(-48, -8); }, col, K.INK, 2.8); K.shape(c, () => { c.moveTo(6, -24); c.quadraticCurveTo(26, -31, 42, -21); c.quadraticCurveTo(30, -18, 8, -18); }, l, null); K.box(c, -50, -13, 108, 7, 3, d, K.INK, 2.2); K.oval(c, 24, -18, 7.5, 6.5, '#fffdf4', K.INK, 1.8); K.label(c, '1', 24, -17.5, 10);
    K.limb(c, [[-30, -26], [-36, -48]], 8, '#4a4d5e'); if (look) K.inside(c, () => { c.moveTo(-60, -100); c.lineTo(40, -100); c.lineTo(40, -25); c.lineTo(-60, -25); }, () => K.person(c, look, -17, 14, 86, { arm: 'down', mood: 'happy', shade: false, t })); K.line(c, [[14, -26], [9, -38]], K.INK, 3.4); K.line(c, [[4, -41], [14, -35]], K.INK, 4.6);
    if (wheels) for (const [q, r] of [[-33, 15], [37, 13]]) { if (wheel === 'chunky') for (let i = 0; i < 12; i++) { const a = i * K.TAU / 12 + spin; K.at(c, q + Math.cos(a) * r, -r + 1 + Math.sin(a) * r, { r: a }, () => K.box(c, -2.5, -3, 6, 6, 1, RUBBER2, K.INK, 1.5)); } K.oval(c, q, -r + 1, r, r, RUBBER, K.INK, 2.4); if (wheel === 'grooved') K.oval(c, q, -r + 1, r - 3, r - 3, null, '#8ed0f0', 2.4); K.oval(c, q, -r + 1, r * 0.55, r * 0.55, '#d8dbe4', K.INK, 1.8); K.at(c, q, -r + 1, { r: spin }, () => K.line(c, [[-r * 0.5, 0], [r * 0.5, 0]], '#8d92a4', 2)); }
  });
}

// ---------------------------------------------------------------- the ground behind it all
const SKY = { sun: ['#6cc2f0', '#c9ecf6'], cloud: ['#9fb3c4', '#d5dde2'], rain: ['#7f94ac', '#b8c6d2'], damp: ['#a4b4c0', '#d9dfe0'] };
function ground(c, now) {
  const fine = now === 'sun' || now === 'washed', [top, low] = SKY[now] || SKY.sun, wet = now !== 'sun' && now !== 'cloud', grey = fine ? 0 : 0.18; K.sky(c, W, 200, top, K.mix(top, low, 0.6), low); if (fine) K.sun(c, 40, 142, 17);
  for (const [x, y, s] of fine ? [[500, 138, 0.7]] : [[70, 134, 0.8], [210, 128, 0.7], [380, 132, 0.85], [510, 130, 0.8]]) K.cloud(c, x, y, s, fine ? '#ffffff' : '#c8d2da', fine ? '#dcecf6' : '#93a2b0');
  K.hills(c, W, 172, 12, K.mix('#a4d078', '#8296a0', grey), { seed: 4 }); c.fillStyle = K.mix('#84c260', '#7a8e90', grey); c.fillRect(0, 186, W, H); K.fence(c, 0, 206, W, 24, K.mix('#e8c490', '#9aa0a0', grey));
  c.fillStyle = wet ? '#6d7486' : '#8c8894'; c.fillRect(0, 214, W, H - 214); c.fillStyle = wet ? '#5e6577' : '#7d7986'; c.fillRect(0, 300, W, H - 300); for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#fff3e0' : '#d8503c'; c.fillRect(i * 40, 212, 40, 6); } if (wet) for (const [x, y, r] of [[60, 356, 40], [250, 364, 46], [470, 246, 40]]) { K.oval(c, x, y, r, r * 0.16, '#a9c6dc', null); K.oval(c, x - r * 0.2, y - 1.4, r * 0.5, r * 0.05, '#e2f0fa', null); }
}
const LAYERS = new Map();
const back = (now) => { if (!LAYERS.has(now)) LAYERS.set(now, K.layer(W, H, (c) => ground(c, now))); return LAYERS.get(now); };

// ---------------------------------------------------------------- the stop itself
const CARDS = [12, 194, 376].map((x) => ({ x, y: 160, w: 172, h: 150 })), OK = { x: 388, y: 318, w: 160, h: 50 };
/** o: { stop: pitStop(…) or a trial { tyre } alone, trial, look, name, helper, look2 (the driver), col }. Ends with g.result = { tyre, part } (names), after a short scene of the crew. */
export function pitBoard({ stop, trial = false, look = 'racer', name = 'Leo', helper = false, driver = 'nam', col = K.C.red } = {}) {
  const jobs = trial ? [['tyre', stop.tyre]] : [['tyre', stop.tyre], ['part', stop.part]], tyres = jobs.map(([, q]) => K.layer(W, 160, (c) => q.options.forEach((id, i) => { const x = (R.TYRES[id] || R.PARTS[id]), b = CARDS[i]; if (R.TYRES[id]) thing(c, id, b.x + 86, 48, 76); K.label(c, x.en, b.x + 86, 102, 18, K.TEXT, { max: 160 }); K.label(c, x.vi, b.x + 86, 121, 15, '#6a4420', { max: 160 }); K.label(c, x.does, b.x + 86, 138, 13.5, K.SOFT, { weight: 700, max: 160 }); })));
  const p = { n: 0, sel: -1, picks: {}, t: 0, calm: 0.5, answer: null, out: 0, result: null, trial, line: '', wait: 0, tries: 0, queue: [], chosen: -9 }, fx = new K.Fx(), job = () => jobs[p.n], read = () => say(p, job()[1].text, 0.88);
  const next = () => { p.answer = null; p.sel = -1; p.calm = 0.5; p.n += 1; if (p.n >= jobs.length) { p.out = 0.01; p.n = jobs.length - 1; } else read(); };
  const fit = () => { if (p.calm > 0 || p.out || p.answer || p.sel < 0) return; const [k, q] = job(), id = q.options[p.sel]; p.picks[k] = id; if (trial) { p.answer = { ok: id === q.a, id, t: 0 }; p.tries += 1; if (id === q.a) fx.sparkle(CARDS[p.sel].x + 86, 212, 12, 60); } else { p.answer = { id, t: 0 }; p.wait = 0.55; fx.sparkle(CARDS[p.sel].x + 86, 212, 8, 50, '#ffffff'); } };
  const later = (code) => { if (!YES.includes(code) && p.queue.length < 4) p.queue.push(code); };      // pressed while something moves: kept in order. Enter is not kept: it would choose for a message she has not read
  const close = () => { if (p.answer.t < 0.5) return; if (p.answer.ok) next(); else { p.answer = null; p.sel = -1; p.calm = 0.3; } };
  p.key = (code) => {
    if (p.out) { if (p.out > 0.5 && ['Enter', 'NumpadEnter', 'Space'].includes(code)) p.out = 9; return; } if (p.answer) { if (!trial) later(code); else if (YES.includes(code)) close(); return; } if (p.calm > 0) { later(code); return; }
    const i = pickIndex(code, 3); if (i >= 0) { p.sel = i; return; } if (code === 'ArrowLeft' || code === 'KeyA') p.sel = p.sel < 0 ? 0 : (p.sel + 2) % 3; else if (code === 'ArrowRight' || code === 'KeyD') p.sel = (p.sel + 1) % 3; else if (['Enter', 'NumpadEnter', 'Space'].includes(code)) fit();
  };
  p.click = (x, y) => { if (p.out) { if (p.out > 0.5) p.out = 9; return; } const i = CARDS.findIndex((b) => inBox(x, y, b)); if (p.answer) { if (trial) close(); else if (i >= 0) later('Digit' + (i + 1)); return; } if (inBox(x, y, HEAR_HIT)) { again(p); return; } if (inBox(x, y, OK)) { fit(); return; } if (i < 0) return; if (p.calm > 0) later('Digit' + (i + 1)); else if (i !== p.sel) { p.sel = i; p.chosen = p.t; } else if (p.t - p.chosen > 0.45) fit(); };      // the second tap on a card fits it, but not a double click
  p.hear = () => again(p);
  // "Chưa hiểu" (ui/arcade.js): the message of this job
  p.whyLine = () => (p.out ? '' : job()[1].text);
  p.update = (dt) => { if (!p.t) read(); p.t += dt; fx.update(dt); if (p.answer) { p.answer.t += dt; if (!trial) { p.wait -= dt; if (p.wait <= 0) next(); } } if (p.calm > 0) { p.calm -= dt; if (p.calm <= 0 && !p.out) for (const q of p.queue.splice(0)) p.key(q); } if (p.out) { p.out += dt; if (p.out > (trial ? 0.6 : 2)) p.result = { ...p.picks }; } };
  p.options = () => job()[1].options;      // test hook: what stands on the three cards
  p.info = () => (p.out ? 'Xong! Ra đường đua' : trial ? 'Tập chọn lốp · không tính điểm' : `Trạm dừng ${p.n + 1}/2 · đồng hồ đang dừng`);
  p.draw = (c, t) => {
    const now = stop.tyre.now, [k, q] = job(), a = p.answer, tell = trial && a; back(now).draw(c); if (now === 'rain') K.rain(c, W, H, t, 30, 'rgba(225,240,252,.55)');
    if (p.out) { crew(c, p, t, { look, driver, col, trial }); return; }
    sayCard(c, 10, 7, 540, 112, q.text, { look, name: `${name} says…`, t, talk: p.t % 60 < 3, right: 58, max: 19, min: 15, marks: tell ? [q.key] : helper ? [q.key] : [], style: tell ? 'glow' : 'line' }); hearAt(c);
    const head = trial ? 'Tập thử: chọn lốp cho đường này' : k === 'tyre' ? '1 · Chọn lốp cho vòng cuối' : '2 · Chọn một món lắp thêm'; K.box(c, 140, 125, 280, 28, 14, '#5a3a78', '#ffffff', 2.2); K.label(c, head, 280, 139.5, 16, '#ffffff', { max: 262 });
    q.options.forEach((id, i) => { const b = CARDS[i], on = p.sel === i, bad = tell && !a.ok && on, good = tell && a.ok && on; K.at(c, bad ? K.shake(a.t / 0.5) : 0, 0, {}, () => { K.card(c, b.x, b.y, b.w, b.h, { tone: good ? ['#dff6d4', K.C.good] : bad ? ['#ffe0d2', K.C.bad] : on ? ['#fff3c0', K.C.orange] : 'paper', lw: on ? 4.4 : 3 }); K.keycap(c, String(i + 1), b.x + 19, b.y + 19, 11); if (!R.TYRES[id]) thing(c, id, b.x + 86, b.y + 48, 74, on ? t : 0); if (good) K.tick(c, b.x + b.w - 16, b.y + 16, 13); if (bad) K.cross(c, b.x + b.w - 16, b.y + 16, 13); }); });
    c.save(); tyres[p.n].draw(c, 0, 160); c.restore();
    kart(c, 74, 366, 0.62, { col, look: driver, wheel: p.picks.tyre || '', t, up: 5 }); K.box(c, 52, 360, 44, 6, 3, '#6a6f80');
    if (tell) { const s = a.ok ? 'Yes! The road is wet, so the water must go away.' : `Look again: "${q.key}".`; K.card(c, 134, 320, 246, 46, { tone: a.ok ? ['#dff6d4', K.C.good] : ['#ffe9dc', K.C.bad], r: 11 }); K.para(c, s, 142, 322, 230, 42, { max: 17, min: 15 }); K.button(c, OK, a.ok ? 'Race!' : 'Try again', { key: 'Enter', tone: 'green', px: 21 }); }
    else { K.box(c, 134, 326, 240, 34, 10, 'rgba(255,251,234,.92)', '#6a4420', 2); K.label(c, p.sel < 0 ? 'Đọc kỹ rồi bấm vào một ô' : 'Bấm Choose để lắp vào xe', 254, 343.5, 15.5, '#5a3a10', { max: 226 }); K.button(c, OK, 'Choose', { key: 'Enter', tone: 'green', px: 21, state: p.sel < 0 ? 'off' : a ? 'pressed' : 'normal' }); }
    fx.draw(c);
  };
  return p;
}
/** The crew at work: the kart comes down, everybody jumps. */
function crew(c, p, t, { look, driver, col, trial }) {
  const k = K.clamp(p.out / 0.7), up = 26 * (1 - K.ease(k)), go = K.clamp((p.out - 1.35) / 0.6); K.stampPerson(c, 'farmer', 92, 318, 104, { arm: k >= 1 ? 'up' : 'down', mood: 'glad', hop: k >= 1 ? Math.abs(Math.sin(t * 7)) * 0.4 : 0 }); K.stampPerson(c, look, 470, 318, 112, { arm: k >= 1 ? 'up' : 'wave', mood: 'glad', hop: k >= 1 ? Math.abs(Math.sin(t * 7 + 1)) * 0.4 : 0, flip: true });
  kart(c, 280 + go * go * 420, 332, 1.7, { col, look: driver, wheel: p.picks.tyre, part: p.picks.part || '', t, up, spin: go * 14, tilt: go ? -0.06 : 0 }); if (up > 2) K.box(c, 262, 332 - up * 1.7 - 12, 36, up * 1.7 + 12, 4, '#6a6f80');
  const s = trial ? 'Now the real race!' : 'Ready! Last lap!'; K.at(c, 280, 70, { s: K.pop(K.clamp(p.out / 0.35)) }, () => K.ribbon(c, s, 0, 0, { px: 30, col: K.C.orange }));
}

// ---------------------------------------------------------------- after the race: what the message said
/** Both messages with the words that decided them, what was fitted and what was right. o: { stop, picks, k (0-1 while it opens), t }. */
export function pitReview(c, { stop, picks, k = 1, t = 0 }) {
  K.veil(c, W, H, 0.4 * K.clamp(k)); K.at(c, W / 2, H / 2, { s: Math.max(0.02, K.pop(K.clamp(k))) }, () => K.at(c, -W / 2, -H / 2, {}, () => {
    K.card(c, 8, 16, 544, 348, { r: 18, lw: 4 }); K.ribbon(c, 'What did the messages say?', 280, 19, { px: 20, col: K.C.orange });
    [['tyre', stop.tyre], ['part', stop.part]].forEach(([w, q], i) => { const y = 44 + i * 134, ok = picks[w] === q.a, all = { ...R.TYRES, ...R.PARTS }; K.box(c, 18, y, 524, 128, 12, ok ? '#e6f7dc' : '#fdeadd', ok ? K.C.good : '#d9905c', 2.4);
      sayText(c, q, 30, y + 5, 322, 92); K.label(c, `${R.CONDS[q.cond]}: cần ${all[q.a].vi}.`, 30, y + 111, 15.5, ok ? '#1d6a30' : '#8a3a18', { align: 'left', max: 324 });
      if (ok) { thing(c, q.a, 448, y + 48, 76, t); K.tick(c, 500, y + 22, 14); K.label(c, all[q.a].en, 448, y + 110, 16, K.TEXT, { max: 168 }); }
      else { K.at(c, 0, 0, { a: 0.75 }, () => thing(c, picks[w], 394, y + 48, 54, 0)); K.cross(c, 418, y + 22, 11); K.arrow(c, 440, y + 50, 11); thing(c, q.a, 494, y + 48, 58, t); K.label(c, all[q.a].en, 452, y + 110, 16, K.TEXT, { max: 168 }); } });
    K.button(c, NEXT, 'OK', { key: 'Enter', tone: 'green', px: 19 });
  }));
}
const sayText = (c, q, x, y, w, h) => richText(c, q.text, x, y, w, h, { max: 17, min: 15, marks: [q.key] });
export const NEXT = { x: 220, y: 313, w: 120, h: 47 };
