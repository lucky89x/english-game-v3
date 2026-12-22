// (22/12, turn 143) Rune Decoder, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.13). The sentences, the walls and the judge are
// in core/deep/rune.js, the pictures in ui/deep/rune_art.js. Without LEVELS the old game of ui/landgames.js runs. Nothing runs against a clock.
// phase 'lay': loose stones become a sentence on the slab. g.laid: the stones on it (indexes of g.q.loose), g.cur: where the next one goes in. READY (Space) is
// the only moment that counts (stones may be called by number at any time, also while a card goes away); what cannot be a sentence yet costs nothing. phase 'do': the wall (or an answer plate) is pressed, once. phase 'door': the
// side door after the third room. A stone may be tapped, dragged, or called by its number; chalk (3 pieces a visit) answers a question about the order.
import * as S from '../../core/deep/rune.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT, stepTile } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, AT, idea, scene, floorTiles, slabTiles } from './rune_art.js';

export const CHALKS = [{ id: 'first', key: 'KeyZ', name: 'First one?' }, { id: 'sofar', key: 'KeyX', name: 'OK so far?' }, { id: 'false', key: 'KeyC', name: 'False one?' }];
const SIDE_AFTER = 3;

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const used = [], frames = S.plan(level, grade).map((ids) => { const [f] = pickFresh(ids.filter((id) => !used.includes(id)).map((id) => ({ id })), 1, st || {}, rnd); used.push(f.id); return f.id; });
  const [side] = pickFresh(S.framesOf(level, grade, 4), 1, st || {}, rnd), steps = [...(first ? [{ kind: 'trial', id: S.framesOf(level, grade, 0)[0].id }] : []), ...frames.map((id) => ({ kind: 'room', id }))]; steps.splice(steps.length - S.ROOMS + SIDE_AFTER, 0, { kind: 'door' });
  const g = { title: '🗿 Rune Decoder', help: `Xếp các viên đá thành câu (bấm, kéo, hoặc phím số), rồi bấm Ready (Space). Sau đó LÀM đúng điều câu nói: bấm vào đúng chỗ trên tường. Backspace: lấy đá ra. Phấn (Z, X${level > 2 ? ', C' : ''}) chỉ giúp vài lần. R: nghe câu. ${prizeNote('rune', guest)}`, music: 'chiptune', learn: 'reading', tap: true, directTouch: true, look: 'tailor', hostName: 'Iris',
    levelRow: S.LEVELS[level - 1], level, helper, phase: 'start', step: null, at: 0, n: 0, right: 0, firsts: 0, side: false, pts: 0, gain: 0, marks: [], q: null, laid: [], cur: 0, sel: -1, row: 'floor', tries: 0, solved: '', chalk: S.CHALK + (helper ? 2 : 0), asked: {}, note: null, tip: null, act: null, focus: -1, door: 0, held: null, shown: null, calm: 0, floor: [], slab: [], moved: 0, room: 0, bad: 0, endT: 0, over: false, ate: 0 };
  const back = new Again(2, 1), seen = [], chalks = CHALKS.slice(0, level > 2 ? 3 : 2); g.chalks = chalks;
  // ---- the rooms of a visit
  const next = () => {
    const extra = !(g.step && g.step.kind === 'extra') ? back.due(g.at < steps.length ? g.n : 99) : null; g.step = extra ? { kind: 'extra', id: extra.idea, mend: extra.id } : steps[g.at];
    Object.assign(g, { shown: null, tip: null, note: null, act: null, solved: '', laid: [], cur: 0, sel: -1, row: 'floor', tries: 0, asked: {}, focus: -1, held: null, calm: 0.5, gain: 0, bad: 0 }); if (!g.step) { finish(); return; } if (!extra) g.at += 1;
    if (g.step.kind === 'door') { g.phase = 'door'; g.q = null; g.door = -1; say(g, 'A side door! Behind it is a long sentence. Would you like to try it?'); return; } enter(g.step.id);
  };
  const enter = (id) => { g.q = S.makeRoom(id, rnd); if (g.step.kind !== 'trial') seen.push(id); g.room += 1; g.moved = 0; g.floor = floorTiles(g.q.loose.map((s) => s.t)); g.phase = 'lay'; place(); tell(g.q.mark === '?' ? 'What does the door ask? Build the question.' : g.q.world === 'paint' ? 'Build the old sentence. Which picture is it about?' : 'Build the sentence. Then do what it says.', 5); say(g, g.tip.line); };
  const finish = () => {
    g.phase = 'over'; g.over = true; const goal = g.right >= S.NEED; g.left = g.chalk; g.pts += Math.min(S.CHALK, g.chalk) * S.PAY.chalk;
    g.result = { goal, clean: g.firsts === S.ROOMS, skill: g.side && !helper, helper }; say(g, goal ? 'Good morning! Did I sleep for a hundred years?' : 'Just five more minutes, please!', 0.9);
  };
  const tell = (line, t = 3.6) => { g.tip = { line, t }; };
  /** Where the stones on the slab stand now. */
  const place = () => { g.slab = slabTiles(g.laid.map((i) => g.q.loose[i].t), g.q.loose.map((x) => x.t)); };
  // ---- the stones
  const changed = () => { g.note = null; g.bad = 0; g.tip = null; place(); };
  const put = (i, where = g.cur) => { if (g.laid.includes(i) || !g.q.loose[i]) return; g.laid.splice(where, 0, i); g.cur = where + 1; changed(); };
  const take = (at) => { if (at < 0 || at >= g.laid.length) return; g.laid.splice(at, 1); g.cur = at; changed(); };
  const toggle = (i) => { const at = g.laid.indexOf(i); if (at >= 0) take(at); else put(i); };
  const lay = () => {
    if (g.phase !== 'lay' || !g.laid.length) { if (g.phase === 'lay') tell('Put some stones on the wall first.'); return; } const q = g.q, r = S.judge(q, g.laid.map((i) => q.loose[i])), door = g.step.kind === 'side'; g.note = null;
    if (r.free) { tell(r.line, 4); say(g, r.line, 0.95); g.calm = 0.35; return; } g.tries += 1; if (r.ok) { solve(S.joined(g.laid.map((i) => q.loose[i])), false); return; }
    g.bad = r.why === 'lie' ? 2 : 1; g.lie = r.why === 'lie' ? g.laid.findIndex((i) => q.loose[i].lie) : -1; const last = g.tries >= (door ? 1 : S.LAYS); if (door) { g.marks.side = false; } if (last && g.step.kind === 'room') back.missed(g.n, q.id, q.id);
    g.shown = { kind: 'lay', ok: false, last, line: r.line, more: last ? (door ? 'The side door closes. This was the sentence:' : 'I will put the stones in order for you.') : '', ...hold(1.6, r.line) }; if (last) g.shown.t += 1.6; say(g, r.line, 0.9);
  };
  /** The sentence stands: now the child does what it says. fixed: the guardian put it right. */
  const solve = (plain, fixed) => {
    const q = g.q; if (fixed) g.laid = q.stones.slice(0, q.need).map((x) => q.loose.indexOf(x)); g.solved = S.written(q, plain); g.fixed = fixed; place(); Object.assign(g, { phase: 'do', fuse: 0, focus: -1, calm: 0.35, note: null, asked: {} });
    tell(q.plates ? 'Now give the answer. I am hungry!' : q.mark === '?' ? 'Where is the answer? Press it on the wall.' : q.world === 'paint' ? 'Which picture is it?' : q.id === 'r1' ? 'Show me the place on the wall.' : 'Now do it on the wall!', 7); say(g, g.solved);
  };
  // ---- chalk: a question about the order. Whatever cannot be answered costs nothing.
  const rub = (k) => {
    const q = g.q, c = chalks[k]; if (!c || g.phase !== 'lay') return; if (g.step.kind === 'side') { tell('No chalk behind the side door!'); return; } if (g.chalk < 1) { tell('You have no more chalk.'); return; } if (c.id === 'first' && g.asked.first >= 0) { tell('You know the first stone already.'); return; }
    if (c.id === 'false' && g.asked.false >= 0) { tell('You know the false stone already.'); return; } if (c.id === 'sofar' && (!g.laid.length || g.note)) { tell(g.laid.length ? 'Change something first.' : 'Put some stones on the wall first.'); return; }
    g.chalk -= 1; g.tip = null; if (c.id === 'first') g.asked.first = q.loose.findIndex((s) => s === q.stones[0]); else if (c.id === 'false') g.asked.false = q.loose.findIndex((s) => s.lie); else { const n = S.goodStart(q, g.laid.map((i) => q.loose[i])).n; g.note = { good: n, bad: n < g.laid.length }; }
  };
  // ---- the deed
  const spots = () => (g.q.plates ? g.q.plates.length : 6);
  const choose = (i) => {
    if (g.phase !== 'do' || g.shown || i < 0 || i >= spots()) return; const q = g.q, ok = i === q.a, kind = g.step.kind, why = ok ? null : S.reason(q, i), clean = g.tries === 1 && !g.fixed, line = ok ? S.gladLine(q, g.room) : why.gag; let gain = 0, won = false;
    if (kind === 'room') { g.n += 1; won = ok && !g.fixed; g.marks[g.n - 1] = won ? (clean ? 2 : 1) : 0; if (won) { g.right += 1; if (clean) g.firsts += 1; } if (!won) back.missed(g.n, q.id, q.id); gain = won ? (clean ? S.PAY.first : S.PAY.second) : ok ? S.PAY.late : 0; }
    else if (kind === 'extra') { won = ok && !g.fixed; if (won) { back.mended(g.step.mend); gain = S.PAY.extra; } } else if (kind === 'side') { won = ok; g.side = ok; g.marks.side = ok; gain = ok ? S.PAY.side : 0; } else won = ok;
    g.pts += gain; g.gain = gain; if (ok && q.plates) g.ate += 1; g.act = { i, ok, t: 0 }; g.focus = i; g.tip = null; g.shown = { kind: 'do', ok, won, i, line, why, last: true, counts: kind === 'room', ...hold(ok ? 1.9 : 3, ok ? line : `${line} ${why.line}`, 7) }; if (!ok) g.shown.t = Math.max(g.shown.t, 5.2); say(g, ok ? line : `${line} ${why.line}`, 0.9);
  };
  const goSide = (yes) => { if (g.phase !== 'door' || g.calm > 0) return; if (!yes) { next(); return; } g.step = { kind: 'side', id: side.id }; enter(side.id); g.calm = 0.4; };
  // ---- hands
  g.hear = () => { if (g.phase === 'lay' && !g.shown) { const s = g.laid.map((i) => g.q.loose[i].t).join(' '); if (s) g.line = s; else if (g.tip) g.line = g.tip.line; } else if (g.phase === 'do' && !g.shown) g.line = g.solved; again(g); };
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), S.ROOMS)}/${S.ROOMS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(code)) g.endT = 99; return; } if (!g.step) return; const enter = code === 'Enter' || code === 'NumpadEnter', arrow = /^Arrow/.test(code); if (!g.shown && g.calm > 0 && g.phase === 'lay' && pickIndex(code, g.q.loose.length) >= 0) { g.sel = -1; toggle(pickIndex(code, g.q.loose.length)); return; } if (skip(g)) return;
    if (g.phase === 'door') { const i = pickIndex(code, 2); if (i >= 0) goSide(!i); else if (arrow) g.door = g.door === 0 ? 1 : 0; else if ((enter || code === 'Space') && g.door >= 0) goSide(!g.door); return; }
    if (g.phase === 'do') { const n = spots(), wide = g.q.plates ? n : 3; if (enter || code === 'Space') { choose(g.focus); return; } if (arrow) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: g.q.plates ? 0 : -wide, ArrowDown: g.q.plates ? 0 : wide }[code]; g.focus = g.focus < 0 ? 0 : (g.focus + d + n) % n; return; } choose(pickIndex(code, n)); return; }
    if (g.phase !== 'lay') return; const c = chalks.findIndex((x) => x.key === code); if (c >= 0) { rub(c); return; } if (code === 'Space') { lay(); return; } if (code === 'Backspace') { take(g.cur > 0 ? g.cur - 1 : g.laid.length - 1); return; } if (code === 'Delete') { take(g.cur); if (g.cur > g.laid.length) g.cur = g.laid.length; return; }
    if (arrow) { arrows(code); return; } if (enter) { if (g.row === 'slab') take(g.cur - 1); else if (g.sel < 0) lay(); else if (!g.laid.includes(g.sel)) { put(g.sel); nextFree(); } return; } const i = pickIndex(code, g.q.loose.length); if (i >= 0) { g.sel = -1; toggle(i); }
  };
  /** The frame of the arrow keys goes to the next loose stone. */
  const nextFree = () => { const n = g.q.loose.length; for (let k = 1; k <= n; k++) { const i = (g.sel + k) % n; if (!g.laid.includes(i)) { g.sel = i; return; } } g.sel = -1; };
  const arrows = (code) => {
    if (g.row === 'slab') { if (code === 'ArrowDown') { g.row = 'floor'; if (g.sel < 0 || g.laid.includes(g.sel)) nextFree(); } else if (code === 'ArrowLeft') g.cur = Math.max(0, g.cur - 1); else if (code === 'ArrowRight') g.cur = Math.min(g.laid.length, g.cur + 1); return; }
    if (g.sel < 0) { nextFree(); if (g.sel >= 0) return; } if (code === 'ArrowUp' && (g.sel < 0 || g.floor[g.sel].row === 0) && g.laid.length) { g.row = 'slab'; return; } if (g.sel < 0) return; let i = g.sel; for (let k = 0; k < g.floor.length; k++) { const j = stepTile(g.floor, i, code); if (j === i) break; i = j; if (!g.laid.includes(i)) { g.sel = i; break; } if (/Up|Down/.test(code)) break; }
  };
  /** The place in the sentence that is nearest to a point of the slab. */
  const gapAt = (x, y) => { if (!g.slab.length) return 0; const row = Math.max(...g.slab.map((b) => b.row)) > 0 && y > AT.row2 ? 1 : 0; let k = 0; g.slab.forEach((b, i) => { if (b.row < row || (b.row === row && x > b.x + b.w / 2)) k = i + 1; }); return k; };
  const stoneAt = (x, y) => { const s = g.slab.findIndex((b, i) => i < g.laid.length && inBox(x, y, b)); if (s >= 0) return g.laid[s]; return g.floor.findIndex((b, i) => !g.laid.includes(i) && inBox(x, y, b)); };
  g.down = (x, y) => { g.held = null; g.dropped = false; if (g.over || g.phase !== 'lay' || g.shown || g.calm > 0 || inBox(x, y, HEAR_HIT)) return; const i = stoneAt(x, y); if (i >= 0 && !(g.tip && inBox(x, y, AT.card))) g.held = { i, x, y, x0: x, y0: y, on: false }; };
  g.drag = (x, y) => { const d = g.held; if (!d) return; d.x = x; d.y = y; if (!d.on && Math.hypot(x - d.x0, y - d.y0) > 12) { d.on = true; const at = g.laid.indexOf(d.i); if (at >= 0) take(at); g.sel = -1; } if (d.on) d.gap = y < AT.slab.y + AT.slab.h + 40 ? gapAt(x, y) : -1; };
  g.up = (x, y) => { const d = g.held; g.held = null; if (!d || !d.on) return; g.dropped = true; if (g.phase === 'lay' && y < AT.slab.y + AT.slab.h + 40) put(d.i, gapAt(x, y)); else place(); };
  g.click = (x, y) => {
    if (g.dropped) { g.dropped = false; return; } if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (!g.step) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return;
    if (g.phase === 'door') { const i = [0, 1].findIndex((k) => inBox(x, y, AT.door(k))); if (i >= 0) goSide(!i); return; } if (g.phase === 'do') { choose(Array.from({ length: spots() }, (_, i) => i).findIndex((i) => inBox(x, y, g.q.plates ? AT.plate(i) : AT.niche(i)))); return; }
    if (g.phase !== 'lay') return; if (g.tip && inBox(x, y, AT.card)) { g.tip = null; return; } const i = stoneAt(x, y); if (i >= 0) { g.sel = -1; toggle(i); return; } if (inBox(x, y, AT.lay)) { lay(); return; } const k = chalks.findIndex((_, n) => inBox(x, y, AT.chalk(n, chalks.length))); if (k >= 0) { rub(k); return; } if (inBox(x, y, AT.slab) && g.laid.length) { g.cur = gapAt(x, y); }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } g.moved += dt; if (g.over) { g.endT += dt; return; } if (g.fuse !== undefined) g.fuse += dt; if (g.act) g.act.t += dt; if (g.tip && !g.shown) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; }
    if (!g.shown || !wane(g, dt)) return; const s = g.shown; if (s.kind === 'do') { next(); return; } g.shown = null; g.calm = Math.max(g.calm, 0.4); g.bad = 0;
    if (!s.last) return; if (g.step.kind === 'side') { solve(g.q.alts[0], true); g.phase = 'read'; g.tip = null; g.shown = { kind: 'do', ok: false, won: false, i: -1, line: 'This was the sentence. Maybe next time!', why: null, last: true, ...hold(1.6, g.solved, 6) }; g.shown.t = Math.max(3.6, g.shown.t); return; } solve(g.q.alts[0], true);
  };
  g.done = () => (g.over && g.endT > 6 ? { id: 'rune', score: g.right, right: g.right, asked: S.ROOMS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Rune Decoder: ${g.right} of ${S.ROOMS} rooms are open!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => idea(level, c, t); return g;
}
export const MAP = { title: 'Rune Decoder', look: 'tailor', music: 'chiptune', scene };
