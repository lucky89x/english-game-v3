// (22/12, turn 141) Mushroom Says, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.1). The rules and the sentences are in
// core/deep/shroom.js. THE PILOT: the other games of ui/deep copy this shape: deepGame(rnd, o) keeps the rules of play (what the keys do, the clock,
// the points), painter(g) draws them and keeps only the motion; MAP is the ground of the level map. Without LEVELS the old game of ui/landgames.js runs.
import * as K from '../art/kit.js';
import { mushroom, shroomArt, topOf, spring, goOn, glow, stepOf, BIG, SMALL } from '../art/shroom.js';
import * as S from '../../core/deep/shroom.js';
import { Again, pickFresh } from '../../core/levels.js';
import { sayCard, hearAt, levelEnd, levelMask, flowTiles, stepTile, drawTiles, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const N = 6, HOME = { x: 98, y: 448 }, HOST = { x: 474, y: 450 }, ROW = 330, LOW = 262, STAY = { x: 170, y: 456, w: 220, h: 54 }, CHOICE = [{ x: 36, y: 388, w: 236, h: 84 }, { x: 288, y: 388, w: 236, h: 84 }];
const STRIP = { x: 14, y: 294, w: 330, h: 52 }, BACK = { x: 350, y: 294, w: 58, h: 52 }, SAY = { x: 414, y: 294, w: 132, h: 52 }, CALL_TIME = 90;
const sizeOf = (m) => { const z = m.size === 'big' ? BIG : SMALL; return m.closed ? CLOSED.get(z) : z; }, CLOSED = new Map([BIG, SMALL].map((z) => [z, { r: z.r * 0.6, up: z.up * 1.35, stem: z.stem * 0.62 }]));
const spot = (i, y) => ({ x: 52 + i * 91, y });
/** The seconds a sentence needs, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], TIME = (grade >= 8 ? 9 : 10) + (helper ? 2 : 0), ids = (lev, long) => S.framesOf(lev, grade, long).map((f) => f.id), pool = (list, k) => pickFresh(list.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id);
  const plan = S.heardPlan(rnd), lone = ids(1, false), short = ids(level, false), long = ids(level, true), some = pool(short, level === 1 ? 6 : 3), warm = level === 1 ? some.slice(3) : pool(lone, 3), ideas = some.slice(0, 3), longs = pool(long, 3), trick = level >= 3 ? Math.floor(rnd() * 2) : -1;
  const easy = level === 1 ? (grade >= 8 ? 'a6' : 'a2') : level === 2 ? 'p1' : ideas[0]; /* the very first try shows the idea, it is no test */
  const steps = [...(first ? [{ kind: 'hear', trial: true, says: true, ids: [easy, ...short] }] : []), ...warm.map((id, k) => ({ kind: 'hear', says: plan[k], ids: [id, ...lone] })), ...ideas.map((id, k) => ({ kind: 'pick', says: plan[S.WARM + k], ids: [id, ...short], longIds: [longs[k % longs.length], ...long] })), { kind: 'call', trick: trick === 0 }, { kind: 'call', trick: trick === 1 }];
  const g = { title: '🍄 Mushroom Says', help: `Nghe lệnh (phím R: nghe lại) cho tới HẾT câu. Có "Mushroom says": bấm đúng cây nấm (phím 1–6). KHÔNG có: đứng yên (phím 0, Space). Hai lượt cuối con ghép chữ để ra lệnh. ${prizeNote('shroom', guest)}`, music: 'acoustic', learn: 'listening', tap: true, look: 'elf', hostName: 'Clover',
    levelRow: row, phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, marks: [], q: null, call: null, built: [], sel: 0, tries: 0, res: null, row: level >= 3 ? S.newRow(level, rnd) : null, shown: null, left: 0, limit: TIME, quiet: 0, wait: 0, longRight: 0, slips: 0, endT: 0, over: false, helper, calm: 0 };
  const back = new Again(2), seen = [];
  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.res = null; g.calm = 0.5; g.gain = 0;
    const once = g.at < steps.length && !(g.step && g.step.extra) ? back.due(g.n) : null; g.step = once ? { kind: 'hear', extra: true, says: true, ids: [once.idea, ...short], id: once.id } : steps[g.at];
    if (!g.step) { g.phase = 'over'; g.over = true; g.result = outcome(); return; } if (!once) g.at += 1;
    if (g.step.kind === 'pick') { g.phase = 'pick'; g.wait = 14; say(g, 'Would you like a short order or a long one?'); } else if (g.step.kind === 'call') startCall(); else order(g.step.ids);
  };
  const order = (list) => {
    g.phase = 'hear'; g.q = S.makeOrder({ level, ids: list, says: g.step.says, row: level >= 3 && !g.step.trial ? g.row : null, rnd }); g.row = g.q.row; if (!g.step.trial) seen.push(g.q.id);
    g.limit = g.left = TIME; g.quiet = readIn(g.q.text) + 2; say(g, g.q.text);
  };
  const startCall = () => { g.phase = 'call'; g.call = S.makeCall({ level, trick: g.step.trick, rnd }); g.boxes = flowTiles(g.call.tiles); g.built = []; g.sel = 0; g.tries = 0; g.left = CALL_TIME; say(g, g.call.ask); };
  const mark = (ok) => { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) g.right += 1; }, earn = (p) => { g.pts += p; g.gain = p; };
  // ---- the answers
  const answer = (pick) => {
    if (g.phase !== 'hear' || g.shown) return; const q = g.q, ok = S.orderRight(q, pick), why = ok ? null : S.reason(q, pick), line = ok ? (q.says ? 'Well done!' : 'Good! Mushroom did not say it.') : why.line;
    if (g.step.extra) { if (ok) { back.mended(g.step.id); earn(5); } } else if (!g.step.trial) { mark(ok); if (ok) { earn(q.long ? 20 : 10); if (q.long) g.longRight += 1; } else back.missed(g.n, q.id, q.id); }
    g.shown = { pick, ok, why, line, counts: !g.step.extra && !g.step.trial, ...hold(ok ? 1.2 : 3, line) }; say(g, line, 0.85);
  };
  const tell = () => {
    if (g.phase !== 'call' || g.shown || !g.built.length) return; g.tries += 1; const res = S.judge(g.call, g.built.map((i) => g.call.tiles[i])), last = res.ok || g.tries > 1; g.res = res; g.model = !res.ok && last;
    if (!res.ok) g.slips += 1; if (last) { mark(res.ok); if (res.ok) earn(g.tries === 1 ? 20 : 10); }
    g.shown = { ok: res.ok, last, counts: last, line: res.line, ...hold(res.ok ? 1.9 : g.model ? 4.6 : 2.6, res.line) }; say(g, g.model ? `${res.line} Say: ${g.call.model}` : res.line, 0.85);
  };
  const put = (i) => { if (i < 0 || g.built.includes(i) || g.built.length >= 9) return; g.built.push(i); g.sel = i; }, undo = () => { g.built.pop(); };
  const outcome = () => ({ goal: g.right >= S.NEED, clean: g.right === S.ROUNDS && !g.slips, skill: g.longRight >= S.LONG_NEED && !helper, helper });
  // ---- hands
  g.hear = () => again(g);
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over || !g.step || skip(g)) return;
    if (g.phase === 'pick') { const i = pickIndex(code, 2); if (i >= 0) order(i ? g.step.longIds : g.step.ids); return; }
    if (g.phase === 'hear') { if (code === 'Space' || code === 'Digit0' || code === 'Numpad0') answer(-1); else { const i = pickIndex(code, N); if (i >= 0) answer(i); } return; }
    if (code === 'Backspace' || code === 'Delete') undo(); else if (code === 'Space') tell(); else if (code === 'Enter' || code === 'NumpadEnter') put(g.sel); else g.sel = stepTile(g.boxes, g.sel, code);
  };
  g.click = (x, y) => {
    if (g.over || !g.step) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return;
    if (g.phase === 'pick') { const i = CHOICE.findIndex((b) => inBox(x, y, b)); if (i >= 0) order(i ? g.step.longIds : g.step.ids); return; }
    if (g.phase === 'hear') { if (inBox(x, y, STAY)) { answer(-1); return; } if (y > ROW - 172 && y < ROW + 40) { const i = Math.floor((x - 7) / 91); if (i >= 0 && i < N) answer(i); } return; }
    if (inBox(x, y, SAY)) tell(); else if (inBox(x, y, BACK) || inBox(x, y, STRIP)) undo(); else put(g.boxes.findIndex((b) => inBox(x, y, b)));
  };
  // ---- the clock: nothing is counted before the sentence can have been read to its end
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    if (g.shown) {
      if (!wane(g, dt)) return; if (g.phase === 'hear') { if (level >= 3 && !g.step.trial) g.row = S.after(g.q); else if (level >= 3) g.row = S.newRow(level, rnd); next(); return; }
      if (g.shown.last) next(); else { g.shown = null; g.calm = 0.5; g.left = Math.max(g.left, 45); g.line = g.call.ask; } return;      // one chance to mend the order: her words are still there
    }
    if (g.phase === 'pick') { g.wait -= dt; if (g.wait <= 0) order(g.step.ids); return; }
    if (g.phase === 'hear' && g.quiet > 0) { g.quiet -= dt; return; } g.left -= dt; if (g.left > 0) return;
    if (g.phase === 'hear') answer(-1); else { g.res = { ok: false, err: 'late', line: 'Time is up! You can say it like this.', hits: [] }; g.model = true; g.slips += 1; mark(false); g.shown = { ok: false, last: true, counts: true, line: g.res.line, ...hold(4.6, g.res.line) }; say(g, `${g.res.line} ${g.call.model}`, 0.85); }
  };
  g.done = () => (g.over && g.endT > 2.4 ? { id: 'shroom', score: g.right, right: g.right, asked: S.ROUNDS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Mushroom Says: ${g.right} of ${S.ROUNDS} orders done right!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t);
  return g;
}

// ---------------------------------------------------------------- the pictures
const limb = (c, a, b, d, col = '#fff3dd') => { K.bend(c, a, b, d, K.INK, 6.4); K.bend(c, a, b, d, col, 3.2); };
const tune = (c, x, y, s, col) => K.at(c, x, y, { s }, () => { K.oval(c, -3, 5, 4.6, 3.4, col, K.INK, 1.6, -0.3); K.line(c, [[1, 4], [1, -9]], K.INK, 2.4); K.bend(c, [1, -9], [8, -7], [7, -1], K.INK, 2.4); });
/** What a mushroom is doing: arms and things over its stem. (x, y) is its foot. */
function doing(c, m, z, x, y, t, id) {
  const p = m.pose, w = z.r * 0.46, h = z.stem, k = h / 90, s = 0.72 + k * 0.28; if (!p || p === 'none') return;
  if (p === 'sleeping') { for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; K.at(c, x + z.r * 0.66 + u * 13 + Math.sin(u * 6) * 3, y - h * 0.42 - u * 34, { a: Math.sin(Math.PI * u) }, () => { const e = 3 + u * 2.4, z3 = [[-e, -e], [e, -e], [-e, e], [e, e]]; K.line(c, z3, '#ffffff', 5); K.line(c, z3, '#3a4a9a', 2.4); }); } K.box(c, x - w * 1.35, y - h * 0.24, w * 2.7, h * 0.24 + 3, 5, '#8fb4ee', K.INK, 2); K.line(c, [[x - w * 1.2, y - h * 0.15], [x + w * 1.2, y - h * 0.15]], '#ffffff', 2.4); }
  else if (p === 'singing') { for (let i = 0; i < 2; i++) { const u = (t * 0.55 + i / 2) % 1; K.at(c, x + (i ? -1 : 1) * (w + 11 + u * 7), y - h * 0.42 - u * 26, { a: Math.min(1, 3 * Math.sin(Math.PI * u)) }, () => tune(c, 0, 0, 0.95 * s, i ? '#e0559a' : '#3a86d8')); } limb(c, [x + w * 0.8, y - h * 0.26], [x + w + 8, y - h * 0.2], [x + w * 0.62, y - h * 0.24 + 6]); K.line(c, [[x + w * 0.5, y - h * 0.24 + 9], [x + w * 0.28, y - h * 0.24]], '#5a5a6a', 4); K.oval(c, x + w * 0.2, y - h * 0.24 - 3, 4.4 * s, 4.4 * s, '#8a8a9a', K.INK, 1.6); }
  else if (p === 'dancing') { const a = Math.sin(t * 7 + id) * 7; limb(c, [x - w * 0.8, y - h * 0.34], [x - w - 9, y - h * 0.34], [x - w - 11, y - h * 0.34 - 11 - a]); limb(c, [x + w * 0.8, y - h * 0.34], [x + w + 9, y - h * 0.34], [x + w + 11, y - h * 0.34 - 11 + a]); for (const q of [-1, 1]) { K.arc(c, x + q * (w + 7), y - 3, 8, q > 0 ? -1 : 2.6, q > 0 ? 0.5 : 4.1, '#ffffff', 2.6); K.arc(c, x + q * (w + 12), y - 3, 8, q > 0 ? -1 : 2.6, q > 0 ? 0.5 : 4.1, '#ffffff', 2.2); } }
  else if (p === 'reading') { K.item(c, 'book', x, y - h * 0.14, 38 * s, { col: '#c8443a' }); for (const q of [-1, 1]) K.oval(c, x + q * 15 * s, y - h * 0.1, 4, 4, '#fff3dd', K.INK, 1.8); }
  else if (p === 'eating') { const bite = Math.sin(t * 5 + id) * 2; limb(c, [x + w * 0.8, y - h * 0.2], [x + w + 10, y - h * 0.12], [x + w * 0.9, y - h * 0.3 + bite]); K.item(c, 'apple', x + w * 0.85, y - h * 0.36 + bite, 23 * s); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; K.oval(c, x + 2 + i * 4, y - h * 0.2 + u * 14, 1.8, 1.8, '#e8432f', null, 1, 0); } }
  else if (p === 'crying') { for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 0.8 + i / 2 + (q > 0 ? 0.2 : 0)) % 1; K.item(c, 'drop', x + q * (w * 0.62 + u * 12), y - h * 0.38 + u * u * h * 0.34, 13 * s); } K.oval(c, x, y + 3, w * 1.5, 4, '#7cc4ee', '#3a86b8', 1.6); }
  else if (p === 'waving') { const a = Math.sin(t * 6 + id) * 0.5, e = [x + w + 13 + Math.sin(a) * 9, y - h * 0.3 - 21 * s]; limb(c, [x + w * 0.8, y - h * 0.3], [x + w + 11, y - h * 0.24], e); K.oval(c, e[0], e[1], 5, 5, '#fff3dd', K.INK, 2); for (const q of [-1, 1]) K.arc(c, e[0], e[1], 11, q > 0 ? -0.9 : 2.6, q > 0 ? 0.3 : 3.7, '#ffffff', 2.4); limb(c, [x - w * 0.8, y - h * 0.3], [x - w - 6, y - h * 0.2], [x - w - 3, y - h * 0.08]); }
}
const LOOKS = { sleeping: 'shut', singing: 'oh', dancing: 'glad', reading: 'happy', eating: 'glad', crying: 'sad', waving: 'glad' };
/** One mushroom with everything that belongs to it. o: t, i (its own time), mood, sq, dx, shut (0-1 closing), side (its animal makes room). Gives back the height of its top. */
function draw1(c, m, x, y, { t = 0, i = 0, mood = '', sq = 0, dx = 0, shut = m.closed ? 1 : 0, side = 0, sad = false } = {}) {
  const a = m.size === 'big' ? BIG : SMALL, b = CLOSED.get(a), k = K.ease(shut), z = k <= 0 ? a : k >= 1 ? b : null, face = mood || (m.closed ? 'shut' : LOOKS[m.pose]) || 'happy', sway = m.pose === 'dancing' && !m.closed ? Math.sin(t * 7 + i) * 3 : 0;
  // while it closes, the open one is pressed flat into the closed one
  const q = z || (k < 0.5 ? a : b), press = z ? sq : k < 0.5 ? sq + k * 0.5 : sq + (1 - k) * -0.5, top = mushroom(c, m.colour, q, x + sway, y, { t: face === 'shut' ? 0.05 + 4.1 * 9 - (i * 0.9) % 4.1 : t, id: i, mood: face === 'shut' ? 'happy' : face, sq: press, dx });
  if (m.moved) K.at(c, x + sway + dx - q.r * 0.3, top + q.up * 0.52, { r: -0.5, s: 0.62 + q.r / 90 }, () => { for (const r of [0, Math.PI / 2]) K.at(c, 0, 0, { r }, () => { K.box(c, -13, -4.6, 26, 9.2, 4.6, '#ffd9b0', '#a8683a', 1.8); K.box(c, -4, -4.6, 8, 9.2, 1, '#fff2dc', null); }); });
  if (m.closed && k > 0.6) { const s = q.r / 26; K.line(c, [[x + dx - q.r * 0.78, top + q.up * 0.98], [x + dx + q.r * 0.78, top + q.up * 0.98]], '#fff2c8', 4.4); K.star(c, x + dx, top + q.up * 0.98, 6 * s, '#fff2c8', K.INK, 1.6, 4, 0.5); }
  if (!m.closed) doing(c, m, q, x + sway + dx, y, t, i);
  if (m.animal) { const fly = m.animal === 'butterfly', hop = side > 0 && side < 1 ? Math.sin(side * Math.PI) * 14 : 0; K.animal(c, m.animal, x + sway + dx + side * q.r * 0.55, top + (fly ? 2 - Math.abs(Math.sin(t * 1.6)) * 3 : 4) - hop, m.size === 'big' ? 42 : 38, { t: fly ? t * 0.5 : t + i, shade: false, mood: sad ? 'sad' : 'happy' }); }
  return top;
}
/** Pip: a small spirit of light, as in the forest. */
function pip(c, x, y, h, { t = 0, mood = 'happy', up = 0 } = {}) {
  const f = Math.sin(t * 3) * 3; K.shadow(c, x, y + 1, h * 0.2, h * 0.05, 0.16); K.at(c, x, y - h * 0.5 + f, { s: h / 60 }, () => {
    for (const [r, a] of [[34, 0.25], [26, 0.4]]) K.oval(c, 0, 0, r, r, `rgba(170,226,255,${a})`, null); K.shape(c, () => { c.moveTo(-17, 2); c.bezierCurveTo(-18, -20, -5, -22, 1, -32); c.bezierCurveTo(6, -22, 18, -20, 17, 2); c.quadraticCurveTo(17, 18, 8, 17); c.quadraticCurveTo(4, 24, 0, 17); c.quadraticCurveTo(-4, 24, -8, 17); c.quadraticCurveTo(-17, 18, -17, 2); }, '#d8f2ff', '#2f6f9a', 2.6); K.oval(c, -7, -9, 3.4, 5, 'rgba(255,255,255,.9)', null, 1, 0.5);
    for (const k of [-1, 1]) { K.oval(c, k * 6.4, -1, 2.6, mood === 'oh' ? 4 : 3.2, '#1c3a5a', null); K.oval(c, k * 11, 5, 3, 2, 'rgba(240,120,150,.5)', null); limb(c, [k * 15, 5], [k * 22, 6], [k * 24, up ? -8 : 11], '#d8f2ff'); } if (mood === 'glad') K.arc(c, 0, 4, 4.4, 0.2, Math.PI - 0.2, '#1c3a5a', 2.2); else if (mood === 'oh') K.oval(c, 0, 8, 2.8, 3.6, '#1c3a5a', null); else K.arc(c, 0, 4, 3.4, 0.5, Math.PI - 0.5, '#1c3a5a', 2);
  });
}
const wood = () => shroomArt({ at: (i) => spot(i, ROW), stay: STAY, hear: { x: 0, y: 0, w: 1, h: 1 }, off: () => false, rounds: S.ROUNDS, win: S.NEED });
/** The clearing without anybody (the painter of the old game draws only its ground while no question is open). */
function ground() { const art = wood(), empty = { q: null, shown: null }; return (c, t) => art(c, empty, t); }

const IDEA = [
  (c, t) => { back(c, 150); const row = [['red', 'big', ''], ['yellow', 'small', 'frog'], ['blue', 'small', ''], ['red', 'big', '']]; row.forEach(([colour, size, animal], i) => { const x = 58 + i * 100; if (i === 0 && t % 3 > 1.2) glow(c, x - 46, 14, 92, 131, t); draw1(c, { colour, size, animal }, x, 142, { t, i, mood: i === 0 && t % 3 > 1.2 ? 'glad' : '' }); }); K.label(c, 'next to the frog', 96, 157, 17, K.TEXT, { halo: '#f6ffe8' }); },
  (c, t) => { back(c, 150); [['purple', 'big', 'singing'], ['purple', 'big', 'sleeping'], ['yellow', 'big', 'dancing']].forEach(([colour, size, pose], i) => { const x = 78 + i * 132; draw1(c, { colour, size, pose, animal: '' }, x, 142, { t, i }); K.label(c, pose, x, 157, 17, K.TEXT, { halo: '#f6ffe8' }); }); },
  (c, t) => { back(c, 150); const u = t % 4, k = K.ease(K.clamp((u - 0.8) / 0.7)), far = 64 + k * 292, slide = K.clamp((u - 1.1) / 0.6) * 96; draw1(c, { colour: 'blue', size: 'big', animal: '' }, 160 - slide, 146, { t, i: 1 }); draw1(c, { colour: 'yellow', size: 'big', animal: '', closed: true }, 256 - slide, 146, { t, i: 2 }); draw1(c, { colour: 'red', size: 'small', animal: '', moved: k > 0.9 }, far, 146 - Math.sin(k * Math.PI) * 84, { t, i: 3, mood: k > 0 && k < 1 ? 'oh' : 'glad' }); K.label(c, 'closed', 256 - slide, 159, 17, K.TEXT, { halo: '#f6ffe8' }); if (k > 0.98) K.label(c, 'moved', far, 159, 17, K.TEXT, { halo: '#f6ffe8' }); },
];
/** The ground of an idea card. */
function back(c, y) { c.fillStyle = '#d8f0c8'; c.fillRect(0, 0, 420, 168); K.puffs(c, Array.from({ length: 10 }, (_, i) => [i * 48 - 4, y - 32 + (i % 3) * 4, 26]), '#a4d68a', null); c.fillStyle = '#93d06c'; c.fillRect(0, y - 22, 420, 60); }

function painter(g) {
  const base = ground(), fx = new K.Fx(), digits = K.layer(560, 28, (c) => { for (let i = 0; i < N; i++) K.keycap(c, String(i + 1), spot(i, 0).x, 13, 11.5); });
  const score = K.layer(170, 34, (c) => { K.card(c, 3, 3, 164, 26, { r: 13, lw: 2.2, lift: 2 }); K.steps(c, 17, 16, Array.from({ length: S.ROUNDS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 19, 6); });
  const tiles = K.layer(560, 208, (c) => K.at(c, 0, -345, {}, () => drawTiles(c, g.call.tiles, g.boxes, { used: g.built, sel: g.sel, tones: (s) => (s === 'Mushroom says:' ? 'pink' : S.VERBS.includes(s) ? 'sun' : /^(from|next|with|that)/.test(s) ? 'blue' : 'cream') })));
  const A = { last: 0, tiles: '', sh: null, shT: 0, qT: 0, key: null, marks: -1, x: new Map(), row: null, from: null, hero: { ...HOME, a: 0 }, landed: false, puffed: false, said: '' };
  const theRow = () => (g.phase === 'call' ? g.call.row : g.phase === 'hear' && g.q ? g.q.row : g.row);
  const party = (x, y) => { fx.sparkle(x, y, 12, 52); fx.confetti(x, y, 14, 0.85); };
  /** Where every mushroom is just now: they slide to their places, the one that was jumped on in a high arc. */
  function walk(row, y, dt) {
    const known = A.row && row.some((m) => A.x.has(m)); if (!known) { A.x = new Map(row.map((m, i) => [m, { x: spot(i, y).x, y, k: m.closed ? 1 : 0, arc: 0, d: 0, born: 0 }])); }
    A.row = row; row.forEach((m, i) => { let p = A.x.get(m); if (!p) { p = { x: spot(i, y).x, y, k: m.closed ? 1 : 0, arc: 0, d: 0, born: 0 }; A.x.set(m, p); } const to = spot(i, y).x; p.born += dt; if (Math.abs(to - p.x) > 200 && !p.d) p.d = to - p.x; const far = Math.abs(p.d); if (Math.abs(to - p.x) < 1.5) { p.x = to; p.d = 0; } else p.x += Math.sign(to - p.x) * Math.min(Math.abs(to - p.x), dt * (far ? 620 : 210)); p.arc = far ? Math.sin(Math.PI * K.clamp(1 - Math.abs(to - p.x) / far)) * 96 : 0; p.y += (y - p.y) * Math.min(1, dt * 9); p.k = K.clamp(p.k + (m.closed ? dt : -dt) * 2.4); });
  }
  function follow(dt) {
    const key = g.phase === 'call' ? g.call : g.phase === 'hear' ? g.q : g.step; if (key !== A.key) { A.key = key; A.qT = 0; A.from = { ...A.hero, a: 0 }; }
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; A.landed = A.puffed = false; A.from = { ...A.hero, a: 0 }; if (A.sh && A.sh.ok && A.sh.pick === -1) party(HOME.x, HOME.y - 60); }
    A.qT += dt; A.shT += dt; fx.update(dt); const sh = A.sh, h = A.hero, f = A.from || HOME, go = (to, k, high) => { const e = K.ease(K.clamp(k)); h.x = f.x + (to.x - f.x) * e; h.y = f.y + (to.y - f.y) * e - (Math.hypot(to.x - f.x, to.y - f.y) > 4 ? Math.sin(Math.PI * K.clamp(k)) * high : 0); };
    h.air = false; h.a = 0; if (!sh || g.phase !== 'hear' || sh.pick < 0) { go(HOME, A.qT / 0.42, 60); h.air = A.qT < 0.42 && Math.abs(f.x - HOME.x) > 6; return; }
    const p = spot(sh.pick, ROW), m = g.q.row[sh.pick], z = sizeOf(m), jump = g.q.verb === 'jump on', to = jump ? { x: p.x - (m.animal ? 13 : 0), y: p.y - topOf(z) * (1 - spring(A.shT - 0.42)) + 5 } : { x: p.x - 30, y: p.y + 24 };
    if (A.shT < 0.72 || sh.ok) { go(to, A.shT / 0.42, jump ? 74 : 30); h.air = A.shT < 0.42; if (A.shT >= 0.42 && !A.landed) { A.landed = true; if (sh.ok) party(p.x, p.y - topOf(z) - 34); else fx.puff(p.x, p.y - topOf(z), 6, '#ffffff', 24); } return; }
    // the wrong mushroom sneezes: up he goes, round and round, and home
    if (!A.puffed) { A.puffed = true; A.from = { ...h }; fx.puff(p.x, p.y - topOf(z), 14, '#fff2b0', 46); } const k = K.clamp((A.shT - 0.72) / 0.95), b = A.from; h.x = b.x + (HOME.x - b.x) * k; h.y = b.y + (HOME.y - b.y) * k - Math.sin(Math.PI * k) * 150; h.a = k < 1 ? k * Math.PI * 4 : 0; h.air = k < 1; if (k >= 1 && A.landed) { A.landed = false; fx.puff(HOME.x, HOME.y, 8, '#e8dcc0', 30); }
  }
  function drawRow(c, t) {
    const sh = g.shown, hear = g.phase === 'hear', q = hear ? g.q : null; theRow().forEach((m, i) => {
      const p = A.x.get(m), mine = hear && sh && sh.pick === i, right = hear && sh && q.says && i === q.a, u = A.shT - 0.42, on = mine && u >= 0, giggle = hear && sh && !sh.ok && !q.says && u > 0, star = g.phase === 'call' && i === g.call.a, z = sizeOf(m);
      if (right && !sh.ok && u > 0.4) glow(c, p.x - 44, p.y - topOf(z) - 8, 88, topOf(z) + 20, t); if (star) { const s = 1 + Math.sin(t * 4) * 0.04; K.box(c, p.x - 45 * s, p.y - 132, 90 * s, 142, 16, 'rgba(255,240,150,.5)', '#ffffff', 4); K.box(c, p.x - 45 * s, p.y - 132, 90 * s, 142, 16, null, '#e08a1c', 2.4); }
      const hot = g.phase === 'call' && sh && g.res && g.res.hits.includes(i);
      draw1(c, m, p.x, p.y - p.arc, { t, i, shut: p.k, mood: giggle ? 'glad' : right && sh.ok ? 'glad' : on && !sh.ok ? 'oh' : '', sq: on && g.q.verb === 'jump on' ? spring(u) : hot && A.shT > 0.5 ? spring(A.shT - 0.5, 0.1) : giggle ? Math.abs(Math.sin(A.shT * 11 + i)) * 0.05 : 0, dx: on && !sh.ok && u < 0.6 ? K.shake(u / 0.6, 5) : 0, side: mine && q.verb === 'jump on' ? K.ease(K.clamp((A.shT - 0.25) / 0.2)) : 0, sad: on && !sh.ok });
      if (star) K.star(c, p.x, p.y + 15, 14 + Math.sin(t * 4) * 1.2, K.C.yellow, K.INK, 2.6);
    });
  }
  const says = (c, x, y, w, h, tip, line, good, o = {}) => K.at(c, tip[0], tip[1], { s: Math.max(0.05, K.pop(A.shT / 0.25)) }, () => K.at(c, -tip[0], -tip[1], {}, () => { K.bubble(c, x, y, w, h, tip[0], tip[1], { tone: good ? 'good' : 'paper' }); K.para(c, line, x + 10, y + 3, w - 20, h - 6, { max: 20, min: 15, col: good ? '#145a28' : K.TEXT, ...o }); }));
  function hearing(c, t) {
    const q = g.q, sh = g.shown, h = A.hero, note = g.step.trial ? 'Just a try, no points. Listen…' : g.step.extra ? 'Once more! Listen…' : 'Listen…', talk = !sh && A.qT < Math.max(1.6, readTime(q.text));
    K.person(c, 'elf', HOST.x, HOST.y, 84, { t, flip: true, mood: !sh ? (talk ? 'talk' : 'happy') : sh.ok ? 'glad' : 'calm', arm: !sh ? 'hold' : sh.ok ? 'up' : 'hips' }); if (!h.air) K.shadow(c, h.x, h.y, 18, 4, 0.2); const home = Math.abs(h.x - HOME.x) < 4;
    K.at(c, h.x, h.y - 38, { r: h.a }, () => K.person(c, 'nam', 0, 38, 78, { t, shade: false, mood: !sh ? 'happy' : sh.ok ? 'glad' : A.shT > 0.4 ? 'sorry' : 'happy', arm: h.air ? 'up' : !sh ? 'down' : sh.pick < 0 && !q.says ? 'stop' : sh.ok ? (q.verb === 'touch' ? 'point' : 'up') : home ? 'cover' : 'up', hop: sh && sh.ok && q.verb !== 'touch' && A.shT > 0.42 ? Math.abs(Math.sin((A.shT - 0.42) * 8)) * 0.2 : 0 }));
    if (sh && A.shT > 0.4) { const k = K.clamp((A.shT - 0.4) / 0.3); if (sh.pick >= 0) { const p = spot(sh.pick, ROW); (sh.ok ? K.tick : K.cross)(c, p.x + 32, p.y - 18, 14, true, k); } if (!sh.ok && q.says) K.tick(c, spot(q.a, ROW).x + 32, ROW - 18, 14, true, k); }
    fx.draw(c); if (sh) says(c, 148, 374, 270, 70, [442, 410], sh.line, sh.ok);
    digits.draw(c, 0, ROW + 10); sayCard(c, 14, 10, 532, 110, q.text, { look: 'elf', name: note, t, talk, mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', right: 58, max: 23, min: 17, marks: sh && !sh.ok ? [sh.why.mark] : g.helper && !sh ? S.helpMarks(q) : [], style: sh ? 'glow' : 'line' });
    const good = sh && !q.says, bad = sh && sh.pick < 0 && q.says; K.button(c, STAY, 'Stay still', { key: '0', px: 21, state: good ? 'right' : bad ? 'wrong' : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1, iconW: 34, icon: (d, x, y) => K.stampPerson(d, 'nam', x + 2, y + 19, 38, { arm: 'stop', mood: 'calm' }) });
    if (!sh && g.quiet <= 0) K.timeBar(c, 24, 540, 512, g.left / g.limit, { t, h: 12 });
  }
  function choosing(c, t) {
    K.person(c, 'elf', 280, 372, 84, { t, mood: 'talk', arm: 'give' }); sayCard(c, 14, 10, 532, 92, 'Would you like a short order or a long one?', { look: 'elf', name: 'Clover asks…', t, talk: A.qT < 2.2, right: 58, max: 23, min: 17 });
    [['Short order', '+10', 'sun'], ['Long order', '+20', 'green']].forEach(([s, p, tone], i) => { K.button(c, CHOICE[i], s, { key: String(i + 1), tone, px: 22, iconW: 46, icon: (d, x, y) => { for (let k = 0; k < (i ? 4 : 2); k++) K.line(d, [[x - 14, y - (i ? 15 : 5) + k * 10], [x + (k % 2 ? 6 : 15), y - (i ? 15 : 5) + k * 10]], i ? '#ffffff' : K.C.brown || '#6a4420', 4.4); } }); K.badge(c, p, CHOICE[i].x + CHOICE[i].w - 16, CHOICE[i].y + 6, 18, i ? K.C.orange : '#5a9c3c'); });
    if (!g.helper) K.label(c, `Lệnh dài làm đúng: ${g.longRight}/${S.LONG_NEED} (sao kỹ năng)`, 280, 528, 16, '#24401a', { halo: '#eaffd8' });
  }
  function calling(c, t) {
    const q = g.call, sh = g.shown, res = g.res, name = !sh && g.tries ? `${q.who}: ${res.line}` : 'Your turn!'; let spoken = null;
    if (sh) {      // what Clover (or Pip) does with the order
      const hits = res.hits, on = hits.length === 1, k = K.clamp((A.shT - 0.15) / 0.5), m = on ? q.row[hits[0]] : null, home = { x: 92, y: 476 }, mid = hits.reduce((a, i) => a + spot(i, 0).x, 0) / (hits.length || 1), to = on ? { x: spot(hits[0], 0).x - (m.animal ? 12 : 0), y: LOW - topOf(sizeOf(m)) + 6 } : hits.length ? { x: mid, y: LOW + 26 } : home;
      const e = K.ease(k), x = home.x + (to.x - home.x) * e, y = home.y + (to.y - home.y) * e - (to === home ? 0 : Math.sin(Math.PI * k) * 60), mood = res.ok ? (q.trick ? 'oh' : 'glad') : 'talk', tall = to === home ? 88 : on ? 58 : 74;
      if (on && k >= 1 && !A.landed) { A.landed = true; if (res.ok) party(to.x, to.y - 20); else fx.puff(to.x, to.y, 7, '#ffffff', 26); }
      if (hits.length > 1) for (const i of hits) K.at(c, spot(i, 0).x, LOW - topOf(sizeOf(q.row[i])) - (q.row[i].animal ? 40 : 14), { s: K.pop(K.clamp((A.shT - 0.5) / 0.3)) + 0.01 }, () => K.badge(c, '?', 0, 0, 14, K.C.orange));
      if (q.trick) pip(c, x, y, tall * 0.9, { t, mood, up: on }); else K.person(c, 'elf', x, y, tall, { t, mood, shade: !on, arm: res.ok ? 'up' : hits.length > 1 ? 'think' : on ? 'cover' : 'hips', hop: res.ok && k >= 1 ? Math.abs(Math.sin(A.shT * 8)) * 0.2 : 0 });
      fx.draw(c); spoken = to === home ? [124, 412] : [K.clamp(x, 190, 520), 350];
    }
    sayCard(c, 14, 8, 532, 78, q.ask, { look: 'elf', name, t, talk: !sh && A.qT < 2.4, right: 58, max: 20, min: 15, marks: [q.verb, ...(q.trick ? ['must not'] : [])], style: 'line' });
    const words = g.built.map((i) => q.tiles[i]).join(' '); K.box(c, STRIP.x, STRIP.y, sh ? 532 : STRIP.w, STRIP.h, 10, '#fffdf2', sh ? (sh.ok ? K.C.good : K.C.bad) : '#6a4420', 2.8); if (words) K.para(c, words, STRIP.x + 11, STRIP.y + 3, sh ? 508 : STRIP.w - 20, STRIP.h - 6, { max: 21, min: 14, align: 'left' }); else K.label(c, 'Chạm vào chữ bên dưới để ghép lệnh', STRIP.x + 14, STRIP.y + STRIP.h / 2, 16, K.SOFT, { align: 'left', weight: 700, max: STRIP.w - 26 });
    if (!sh) { K.button(c, BACK, '', { tone: 'cream', state: g.built.length ? 'normal' : 'off', icon: (d) => K.arrow(d, 0, -2, 14, 'left', g.built.length ? K.C.orange : '#cfc4a4', g.built.length ? K.INK : '#a89c80') }); K.button(c, SAY, 'Say it!', { key: 'Space', tone: 'green', px: 21, state: g.built.length > 2 ? 'normal' : 'off' }); const is = `${g.at}|${g.sel}|${g.built}`; if (is !== A.tiles) { A.tiles = is; tiles.redraw(); } tiles.draw(c, 0, 345); if (g.left < 25) K.timeBar(c, 24, 551, 512, g.left / 25, { t, h: 9 }); return; }
    says(c, 170, 356, 372, 66, spoken, res.line, res.ok, { max: 22 });
    if (g.model) { K.card(c, 150, 440, 392, 82, { tone: 'good' }); K.label(c, 'You can say:', 166, 456, 15, '#2a6a34', { align: 'left' }); K.para(c, g.call.model, 166, 464, 364, 54, { max: 20, min: 15, align: 'left' }); } else if (!res.ok) K.label(c, 'Con sửa lại lệnh nhé: các chữ vẫn còn đó.', 346, 446, 16, '#24401a', { halo: '#eaffd8', max: 380 });
  }
  return (c, t) => {
    const dt = stepOf(A, t); base(c, t); if (g.phase === 'start') return; const row = theRow(), y = g.phase === 'call' ? LOW : ROW; if (row && g.phase !== 'over') walk(row, y, dt); follow(dt);
    if (g.over) { const win = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / ${S.ROUNDS}`, line: win ? 'You listened to the very end!' : 'Good try! Listen to the last words next time.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t }); K.person(c, 'nam', 190, 456, 94, { t, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); K.person(c, 'elf', 370, 456, 100, { t, flip: true, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); return; }
    if (row && g.phase !== 'pick') drawRow(c, t); if (g.phase === 'hear') hearing(c, t); else if (g.phase === 'pick') choosing(c, t); else calling(c, t);
    if (g.phase === 'pick') fx.draw(c); if (g.shown && g.gain) { const b = g.phase === 'hear' ? [152, 374] : [176, 358]; K.at(c, b[0], b[1], { s: Math.max(0.05, K.pop(K.clamp((A.shT - 0.3) / 0.3))) }, () => K.badge(c, `+${g.gain}`, 0, 0, 19, K.C.good)); }
    if (g.phase !== 'call') { if (A.marks !== g.marks.length) { A.marks = g.marks.length; score.redraw(); } score.draw(c, 392, 470); } hearAt(c); goOn(c, g);
  };
}

/** The level map: the same clearing, with a few mushrooms at its edge. */
const MAPGROUND = { art: null };
export const MAP = { title: '🍄 Mushroom Says', look: 'elf', music: 'acoustic', scene(c, t) { if (!MAPGROUND.art) MAPGROUND.art = ground(); MAPGROUND.art(c, t); } };
