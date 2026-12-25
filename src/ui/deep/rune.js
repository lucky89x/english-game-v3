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
import { more, AT2, MIDDLE, pairPx, pairTiles, roomFor, endLine, idea2 } from './rune_art2.js';

export const CHALKS = [{ id: 'first', key: 'KeyZ', name: 'First one?' }, { id: 'sofar', key: 'KeyX', name: 'OK so far?' }, { id: 'false', key: 'KeyC', name: 'False one?' }];
const SIDE_AFTER = 3;

export const deepGame = (rnd = Math.random, o = {}) => ((o.level || 1) > 3 ? laterGame : firstGame)(rnd, o);

function firstGame(rnd, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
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
  // "Chưa hiểu" (ui/arcade.js): the words on the stones in the order in which they LIE there, never the sentence
  g.whyLine = () => { const { q, shown: sh, phase } = g, said = sh ? sh.line : ''; return !q || phase === 'door' ? '' : phase === 'lay' ? [said, q.loose.map((s) => s.t).join(' · ')] : [said, g.solved]; };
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

// ================================================================ levels 4 to 6 (23/12, turn 147)
// The same hands and the same judge, with more in the room. g.sets: the tablets (one or two), g.on: the one that is used now; laid, cur and slab always mean
// that one. Level 4: two tablets, two deeds (g.deeds), a tablet that is right stays (locked). Level 5: g.hide are the letters that are still signs; phase
// 'name' after a sentence asks for one of them, phase 'write' lets the child write the answer in signs on the door. Level 6: g.tale is the legend, g.book
// (while it is open everything else waits) shows its chapters again; phase 'tale' is the turning point before the last two rooms: the wind has mixed the pages (g.book.mix) and the child puts them in
// order. A visit of level 4 is a pair (two gems), two talking pairs (one picture and one gem each), a side door and a hard pair (two gems).
const PAGES_HELP = 'Gió thổi lẫn trang mất rồi! Chuyện nào xảy ra trước thì con bấm trước. Bấm nhầm không sao cả, con thử lại nhé.', LATER = {
  4: { help: 'Đá của hai bia bị trộn. Bấm vào một bia (phím C: đổi bia) rồi bấm đá để xếp. Dùng hết đá, bấm Ready (Space), rồi bấm tranh của từng câu.', chalks: CHALKS.slice(0, 2) },
  5: { help: 'Bốn chữ cái biến thành dấu lạ. Con xếp câu, đoán chữ, rồi làm điều câu nói. Hai phòng cuối: viết câu trả lời bằng dấu lạ. Phấn C: hiện một chữ (mất sao thứ ba).', chalks: [...CHALKS.slice(0, 2), { id: 'letter', key: 'KeyC', name: 'One letter?' }] },
  6: { help: 'Mỗi câu xếp được là một đoạn của truyện cổ. Đọc và nhớ nhé: hai phòng cuối hỏi về truyện ấy. Phím C: mở lại sách.', chalks: [...CHALKS.slice(0, 2), { id: 'book', key: 'KeyC', name: 'The book' }] },
};
/** Chosen, open, lit: the sentence stands on the slab. */
const STANDS = ['do', 'read', 'name', 'write'];

function laterGame(rnd, { grade = 6, level = 4, st = null, helper = false, first = false, guest = false } = {}) {
  const pairs = level === 4, coded = level === 5, told = level === 6, used = [], fresh = (list) => { const [f] = pickFresh(list.filter((id) => !used.includes(id)).map((id) => ({ id })), 1, st || {}, rnd); used.push(f.id); return f.id; }, back = new Again(2, 1), seen = [], lost = new Set();
  const key = coded ? fresh(S.CODES.map((x) => x.id)) : '', code = coded ? S.CODES.find((x) => x.id === key) : null, legend = told ? S.makeLegend(fresh(S.LEGENDS), grade, rnd) : null, lists = told ? [] : S.plan(level, grade), side = pairs ? fresh(S.framesOf(4, grade, 4).map((f) => f.id)) : '';
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...lists.map((ids) => ({ kind: 'room', ids })), ...(coded ? [{ kind: 'gate' }, { kind: 'gate', last: true }] : []), ...(told ? [...legend.chapters.map((q) => ({ kind: 'room', q })), { kind: 'tale' }, ...legend.rooms.map((q) => ({ kind: 'room', q, final: true }))] : [])]; if (pairs) steps.splice(steps.length - 1, 0, { kind: 'door' });
  const g = { title: '🗿 Rune Decoder', help: `${LATER[level].help} Phấn (Z, X) chỉ giúp vài lần. R: nghe câu. ${prizeNote('rune', guest)}`, music: 'chiptune', learn: 'reading', tap: true, directTouch: true, look: 'tailor', hostName: 'Iris', levelRow: S.LEVELS[level - 1], level, helper, chalks: LATER[level].chalks,
    phase: 'start', step: null, at: 0, n: 0, right: 0, firsts: 0, side: false, pts: 0, gain: 0, marks: [], q: null, sets: [], on: 0, sel: -1, row: 'floor', tries: 0, solved: '', chalk: S.CHALK + (helper ? 2 : 0), asked: {}, note: null, tip: null, act: null, focus: -1, door: 0, held: null, shown: null, calm: 0, floor: [], moved: 0, room: 0, bad: 0, endT: 0, over: false, ate: 0,
    set: code ? [...code.set] : [], known: [], signs: code ? S.mixed([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd).slice(0, 5) : [], hide: [], named: 0, given: 0, ask: null, word: [], rack: [], tale: legend, pages: 0, book: null, peeked: false, deeds: [], deed: 0, whole: true };
  const only = { laid: [], cur: 0, slab: [] }; g.sets = [only]; for (const k of ['laid', 'cur', 'slab']) Object.defineProperty(g, k, { get: () => g.sets[g.on][k], set: (v) => { g.sets[g.on][k] = v; } });
  // ---- the signs of level 5: a letter that nobody has read yet is drawn as its sign
  g.signOf = (ch) => { const i = g.hide.indexOf(ch); return i < 0 ? -1 : g.trial ? g.signs[4] : g.signs[g.set.indexOf(ch)]; };
  const secret = (s) => g.hide.some((ch) => s.toLowerCase().includes(ch)), learnt = (ch) => { if (!g.known.includes(ch) && !g.trial) g.known.push(ch); g.hide = g.hide.filter((x) => x !== ch); g.flip = { ch, t: 0 }; };
  // ---- the steps of a visit
  const next = () => {
    const extra = coded && !(g.step && g.step.kind === 'extra') ? back.due(g.at < steps.length ? g.n : 99) : null; g.step = extra ? { kind: 'extra', id: extra.idea, mend: extra.id } : steps[g.at]; g.trial = false; g.sets = [only]; g.on = 0;
    Object.assign(g, { shown: null, tip: null, note: null, act: null, solved: '', laid: [], cur: 0, slab: [], sel: -1, row: 'floor', tries: 0, asked: {}, focus: -1, held: null, calm: 0.5, gain: 0, bad: 0, ask: null, word: [], deeds: [], deed: 0, part: null, done1: [], hide: g.set.filter((ch) => !g.known.includes(ch)) }); if (!g.step) { finish(); return; } if (!extra) g.at += 1; const s = g.step;
    if (s.kind === 'door') { g.phase = 'door'; g.q = null; g.door = -1; say(g, 'A side door! Two more tablets, and one false stone. Would you like to try it?'); return; }
    if (s.kind === 'tale') { g.phase = 'tale'; openBook('tale'); return; } enter(s);
  };
  const pair = (id) => S.makeRoom(id, rnd);
  const enter = (s) => {
    if (s.kind === 'trial') { g.trial = true; if (coded) { const ch = ['e', 'h'].find((x) => !g.set.includes(x)); g.hide = [ch]; g.q = S.codeRoom(['e5'], [ch], rnd); } else g.q = S.makeRoom(S.framesOf(level, grade, 0)[0].id, rnd); }
    else if (s.q) g.q = s.q; else if (s.kind === 'gate') g.q = S.gateRoom(code, !!s.last, rnd); else if (s.kind === 'side') g.q = pair(side); else if (s.kind === 'extra') g.q = S.makeRoom(s.id, rnd); else if (pairs) g.q = pair(fresh(s.ids)); else { const lead = fresh(s.ids); g.q = S.codeRoom([lead, ...S.mixed(s.ids.filter((x) => !used.includes(x)), rnd)], g.hide, rnd); used.push(g.q.id); }
    if (s.kind !== 'trial') seen.push(told ? legend.id : coded && s.kind === 'gate' ? code.id : g.q.id); g.room += 1; g.moved = 0; g.floor = floorTiles(g.q.loose.map((x) => x.t)); g.phase = 'lay'; g.sets = g.q.two ? [0, 1].map(() => ({ laid: [], cur: 0, slab: [], lock: false, late: false, done: false, text: '' })) : [only]; g.on = 0; g.px = g.q.two ? pairPx(g.q) : 0; place();
    const q = g.q, line = q.two ? (q.one ? (g.n < 3 ? 'These tablets talk! One asks, and the other one answers.' : 'Two more tablets that talk! What do they say?') : s.kind === 'trial' ? 'The stones of two tablets are mixed! Build both sentences.' : s.kind === 'side' ? 'One stone is false. Leave it on the floor!' : g.n ? 'Two more broken tablets. Use all the stones!' : 'Two broken tablets! Build a sentence on each of them.')
      : q.gate ? (q.last ? 'The last door asks a new question. Build it!' : 'This door can only read secret letters! What does it ask?') : coded ? (s.kind === 'trial' ? 'Look, one letter is a secret sign! Build the sentence.' : g.known.length ? 'New signs! Build the sentence, then crack the code.' : 'Now FOUR letters are secret signs! Build the sentence.')
        : s.kind === 'trial' ? 'Build the sentence. Then press its picture.' : s.final ? (s.q.chapter === 4 ? 'Do you remember my story? Build my question.' : 'My last question! Then I can wake up.') : ['An old legend! This is how it begins.', 'What happened next?', 'Oh! And then?', 'How does the legend end?'][g.n] || 'And then?'; tell(line, 5); say(g, line);
  };
  const finish = () => { g.phase = 'over'; g.over = true; const goal = g.right >= S.NEED; g.left = g.chalk; g.pts += Math.min(S.CHALK, g.chalk) * S.PAY.chalk; const star = pairs ? g.side : coded ? g.named === 4 && !g.given : g.finals === 2 && !g.peeked; g.star = star; g.result = { goal, clean: g.firsts === S.ROOMS, skill: star && !helper, helper }; g.endLine = endLine(g); say(g, g.endLine, 0.9); };
  const tell = (line, t = 3.6) => { g.tip = { line, t }; };
  const place = () => { g.sets.forEach((s, k) => { const w = s.laid.map((i) => g.q.loose[i].t); s.slab = g.q.two ? pairTiles(w, k, g.px) : slabTiles(w, g.q.loose.map((x) => x.t)); }); };
  // ---- the stones. A stone lies on the floor or on one of the tablets.
  g.isUsed = (i) => g.sets.some((s) => s.laid.includes(i)); const stonesOf = (s) => s.laid.map((i) => g.q.loose[i]), use = (k) => { if (g.q.two && !g.sets[k].lock) g.on = k; };
  const changed = () => { g.note = null; g.bad = 0; g.tip = null; place(); };
  const put = (i, at = g.cur) => { if (g.isUsed(i) || !g.q.loose[i] || g.sets[g.on].lock) return; if (g.q.two && !roomFor([...g.laid, i].map((j) => g.q.loose[j].t))) { tell('This tablet is full. Use the other one, too!'); return; } g.laid.splice(at, 0, i); g.cur = at + 1; changed(); };
  const take = (at) => { if (at < 0 || at >= g.laid.length || g.sets[g.on].lock) return; g.laid.splice(at, 1); g.cur = at; changed(); };
  const toggle = (i) => { const k = g.sets.findIndex((s) => s.laid.includes(i)); if (k < 0) put(i); else if (!g.sets[k].lock) { g.on = k; take(g.laid.indexOf(i)); } };
  const lay = () => {
    if (g.phase !== 'lay') return; if (!g.sets.some((s) => s.laid.length)) { tell(g.q.two ? 'Put some stones on the tablets first.' : 'Put some stones on the wall first.'); return; } const q = g.q, two = q.two, r = two ? S.judgePair(q, g.sets.map(stonesOf)) : S.judge(q, stonesOf(g.sets[0])), door = g.step.kind === 'side', all = two ? r.ok[0] && r.ok[1] : r.ok; g.note = null;
    if (r.free) { tell(r.line, 4.4); say(g, r.line, 0.95); g.calm = 0.35; return; } g.tries += 1; if (two && !door) g.sets.forEach((s, k) => { if (r.ok[k] && !s.lock) { s.lock = true; s.late = g.tries > 1; } });
    if (all) { solve(two ? r.plain : [S.joined(stonesOf(g.sets[0]))], two ? r.who : [0], [false, false]); return; }
    g.bad = r.why === 'lie' ? 2 : 1; g.lie = r.why === 'lie' ? q.loose.findIndex((x) => x.lie) : -1; const last = g.tries >= (door ? 1 : S.LAYS), kept = two && !door && (r.ok[0] || r.ok[1]); if (door) g.marks.side = false; if (kept && !last) use(r.ok[0] ? 1 : 0); g.fix = last ? r : null; if (last) miss();
    const line = kept && !last ? `One tablet is right! ${r.line}` : r.line; g.shown = { kind: 'lay', ok: false, last, line, more: last ? (door ? 'The side door closes. These were the sentences:' : 'I will put the stones in order for you.') : '', ...hold(1.6, line) }; if (last) g.shown.t += 1.6; say(g, line, 0.9);
  };
  const miss = () => { const k = g.step.kind; if (k === 'room' || k === 'gate') { if (coded && k === 'room') back.missed(g.n, g.q.id, g.q.id); else lost.add(coded ? code.id : g.q.id); } };
  /** The sentence stands (or both). who: which sentence of the pair is on which tablet; late: the guardian put it right. */
  const solve = (plain, who, late) => {
    const q = g.q, two = q.two, fixed = late[0] || late[1]; if (two) { if (fixed) S.mendPair(q, who, plain, late.map((x) => !x)).forEach((l, k) => { g.sets[k].laid = l.map((x) => q.loose.indexOf(x)); }); g.sets.forEach((s, k) => { s.lock = true; if (late[k]) s.mended = true; s.text = S.written({ mark: q.marks[k], alts: [], clauses: [] }, S.joined(stonesOf(s))); s.who = who[k]; s.done = false; }); g.deeds = q.one ? [{ k: 0, tabs: [0, 1] }] : [{ k: who[0], tabs: [0] }, { k: who[1], tabs: [1] }]; g.solved = g.sets.map((s) => s.text).join(' '); }
    else { if (fixed) g.laid = q.stones.slice(0, q.need).map((x) => q.loose.indexOf(x)); g.solved = S.written(q, fixed ? q.alts[0] : plain[0]); g.deeds = [{ k: 0, tabs: [0] }]; } g.fixed = fixed; g.deed = 0; place(); Object.assign(g, { fuse: 0, focus: -1, calm: 0.35, note: null, asked: {} });
    const ch = coded && !q.gate ? S.askLetter(q, g.hide, g.known.length < 2 || g.trial, rnd) : ''; if (ch && g.step.kind !== 'extra') { g.ask = { ch, opts: S.letterChoices(ch, rnd, (x) => S.couldBe(q, ch, x, g.hide)), word: S.showWord(q, ch, g.hide), pick: -1, t: 0 }; g.phase = 'name'; tell('Crack the code! Which letter is this sign?', 9); say(g, 'Which letter is this sign?'); return; } deed();
  };
  /** Now the child does what it says. */
  const deed = () => {
    const q = g.q; if (q.gate) { g.phase = 'write'; g.rack = S.mixed(g.set, rnd); tell(q.last ? 'Write the answer with all four signs.' : 'Now YOU write the answer in secret letters!', 9); say(g, g.solved); return; } g.phase = 'do'; g.focus = -1; const d = g.deeds[g.deed]; g.part = q.two ? S.partOf(q, d.k, d.tabs.length > 1 ? g.solved : g.sets[d.tabs[0]].text) : q; if (q.two) g.on = d.tabs[0];
    tell(q.one ? 'They talk about one picture. Which one?' : q.two ? (g.deed ? 'And the other tablet? Which picture is it?' : 'Which picture belongs to the first tablet?') : q.recall ? 'The answer is in the legend. Do you remember?' : q.plates ? 'Now give the answer. I am hungry!' : q.mark === '?' ? 'Where is the answer? Press it on the wall.' : q.world === 'paint' ? 'Which picture is it?' : 'Now do it on the wall!', 7); say(g, q.two && !q.one ? g.part.text : g.solved);
  };
  const guess = (i) => {
    const a = g.ask; if (g.phase !== 'name' || g.shown || g.calm > 0 || !a || i < 0 || i >= a.opts.length) return; const ok = a.opts[i] === a.ch, big = a.ch.toUpperCase(); a.pick = i; a.ok = ok; a.t = 0; let gain = 0; if (ok && !g.trial) { g.named += 1; gain = S.PAY.second; } g.pts += gain; g.gain = gain; learnt(a.ch); g.tip = null;
    const line = ok ? `Yes! This sign is ${big}.` : `It is ${big}, as in "${a.word}".`; g.shown = { kind: 'name', ok, line, last: false, ...hold(1.3, line, 4) }; say(g, line);
  };
  // ---- chalk. The book of level 6 is no chalk: it is free, but the third star wants the last two rooms from memory.
  const rub = (k) => {
    const q = g.q, c = g.chalks[k]; if (!c || g.phase !== 'lay') return; if (c.id === 'book') { openBook('again'); return; } if (g.step.kind === 'side') { tell('No chalk behind the side door!'); return; } if (g.chalk < 1) { tell('You have no more chalk.'); return; } const stones = g.sets.map(stonesOf), any = stones.some((l) => l.length);
    if (c.id === 'first' && g.asked.first !== undefined) { tell(q.two ? 'You know the first stones already.' : 'You know the first stone already.'); return; } if (c.id === 'sofar' && (!any || g.note)) { tell(any ? 'Change something first.' : 'Put some stones on the wall first.'); return; } const many = coded ? S.often(q, g.hide) : []; if (c.id === 'letter' && (!many.length || g.trial)) { tell(g.trial ? 'Try this one without chalk!' : 'You can read all the letters here.'); return; }
    g.chalk -= 1; g.tip = null; if (c.id === 'first') g.asked.first = q.two ? firsts(q).map((x) => q.loose.indexOf(x)) : q.loose.indexOf(q.stones[0]); else if (c.id === 'letter') { g.given += 1; learnt(many[0][0]); tell(`This sign is ${many[0][0].toUpperCase()}.`); say(g, g.tip.line); } else if (q.two) { const { n } = S.pairStart(q, stones); g.note = { good: n, bad: n.map((x, i) => x < stones[i].length) }; } else { const { n } = S.goodStart(q, stones[0]); g.note = { good: n, bad: n < stones[0].length }; }
  };
  /** The first stone of each sentence. */
  const firsts = (q) => [0, 1].map((k) => { const s = q.rights[0][k][0]; return q.stones.find((x) => !x.lie && x.k === k && (s === x.t || s.startsWith(x.t + ' '))) || q.stones.find((x) => !x.lie && s.startsWith(x.t + ' ')); });
  // ---- the book of the legend
  const openBook = (why) => { if (!told || g.book || g.over || (why === 'again' && (g.shown || g.trial))) return; if (why === 'again' && !g.pages) { tell('The book is still empty.'); return; } if (why === 'again' && g.step && g.step.final) g.peeked = true; g.held = null; g.book = { why, t: 0, n: g.pages }; if (why === 'tale') Object.assign(g.book, { mix: S.mixPages(rnd), at: 0, slips: 0, focus: -1, no: null, swap: null, line: 'Whoosh! The wind mixed up the pages! Which one comes first?', help: g.help }), g.help = PAGES_HELP; say(g, why === 'tale' ? g.book.line : legend.story.slice(0, g.pages).join(' '), 0.9); };
  /** The pages of the legend are put in order again: row i is pressed. A wrong page costs nothing (without one: ten points). */
  const page = (i) => {
    const b = g.book; if (!b || b.why !== 'tale' || b.at > 3 || b.t < 0.7 || !(i >= b.at && i < 4)) return; if (!S.nextPages(b.mix, b.at, legend.either).includes(b.mix[i])) { b.slips += 1; b.no = { i, t: b.t }; b.line = 'Not yet! Something happened before that.'; say(g, b.line, 0.95); return; }
    [b.mix[i], b.mix[b.at]] = [b.mix[b.at], b.mix[i]]; b.swap = { a: b.at, b: i, t: b.t }; b.no = null; b.focus = -1; b.at += 1; b.line = b.at < 3 ? 'Good! And what happened next?' : ''; if (b.at < 3) { say(g, b.line, 0.95); return; } b.at = 4; g.help = b.help; b.swap.t = 0; b.t = 0; b.gain = b.slips ? 0 : S.PAY.second; g.pts += b.gain; say(g, `That was my story! ${legend.story.join(' ')}`, 0.9);
  };
  const shutBook = () => { const b = g.book; if (!b || (b.why === 'tale' && b.at < 4) || b.t < (b.why === 'tale' ? 1.2 : 0.4)) return; g.book = null; g.calm = 0.4; if (b.why === 'tale') next(); else g.line = STANDS.includes(g.phase) ? g.solved : ''; };
  g.openBook = () => openBook('again');
  // ---- the deed
  const spots = () => (g.q.plates ? g.q.plates.length : 6);
  const score = (won, clean) => { g.n += 1; g.marks[g.n - 1] = won ? (clean ? 2 : 1) : 0; if (won) { g.right += 1; if (clean) g.firsts += 1; } return won ? (clean ? S.PAY.first : S.PAY.second) : 0; };
  const answer = (i, ok) => {
    const q = g.part || g.q, kind = g.step.kind, why = ok ? null : S.reason(q, i), d = g.deeds[g.deed], line = ok ? S.gladLine(q, g.room + g.deed) : why.gag; let gain = 0, won = false; const more = g.deed < g.deeds.length - 1;
    if (kind === 'room' || kind === 'gate') { { const s = q.two && !q.one ? g.sets[d.tabs[0]] : null, late = s ? !!s.mended : g.fixed; won = ok && !late; gain = score(won, s ? !s.late : g.tries === 1) || (ok ? S.PAY.late : 0); } if (!ok) miss(); if (ok && g.step.final) g.finals = (g.finals || 0) + (won ? 1 : 0); }
    else if (kind === 'extra') { won = ok && !g.fixed; if (won) { back.mended(g.step.mend); gain = S.PAY.extra; } } else if (kind === 'side') { won = ok; if (!ok) g.marks.side = false; else if (!more) { g.side = true; g.marks.side = true; gain = S.PAY.side; } } else won = ok;
    if (q.legend && kind === 'room' && q.chapter < 4) g.pages = Math.max(g.pages, q.chapter + 1); g.pts += gain; g.gain = gain; if (ok && q.plates) g.ate += 1; if (ok && q.two) g.done1.push(i); g.act = { i, ok, t: 0 }; g.focus = i; g.tip = null; const all = ok ? line : `${line} ${why.line}`;
    g.shown = { kind: 'do', ok, won, i, a: q.a, line, why, last: true, more: more && !(kind === 'side' && !ok), counts: kind === 'room' || kind === 'gate', ...hold(ok ? (more ? 1.3 : 1.9) : 3, all, 7) }; if (!ok) g.shown.t = Math.max(g.shown.t, 5.2); say(g, all, 0.9);
  };
  const choose = (i) => { if (g.phase !== 'do' || g.shown || i < 0 || i >= spots() || g.done1.includes(i)) return; answer(i, i === g.part.a); };
  // ---- the door of level 5
  const type = (i) => { if (i < 0 || i >= g.rack.length || g.shown) return; const at = g.word.indexOf(i); if (at >= 0) g.word.splice(at, 1); else if (g.word.length < g.q.word.length) { g.word.push(i); if (g.word.length === g.q.word.length) g.tip = null; } else tell('The door has no more room. Take a sign out first.'); };
  const open = () => { const q = g.q, w = g.word.map((i) => g.rack[i]).join(''); if (g.phase !== 'write' || g.shown || g.calm > 0) return; if (w.length < q.word.length) { tell(`The answer has ${q.word.length} letters.`); return; } if (w !== q.word && !S.isWord(q.set, w)) { const line = 'Hmm, that is no word. Look at your code again.'; tell(line, 4); say(g, line); g.calm = 0.35; return; } g.wrote = w; answer(-1, w === q.word); };
  const goSide = (yes) => { if (g.phase !== 'door' || g.calm > 0) return; if (!yes) { next(); return; } g.step = { kind: 'side' }; enter(g.step); g.calm = 0.4; };
  // ---- hands
  g.hear = () => { if (g.book) { again(g); return; } if (g.shown || g.phase === 'door') { again(g); return; } if (g.phase === 'lay') { const s = stonesOf(g.sets[g.on]).map((x) => x.t).join(' '); if (s && secret(s)) { tell('I cannot read secret letters yet!'); g.line = g.tip.line; } else if (s) g.line = s; else if (g.tip) g.line = g.tip.line; } else if (g.phase === 'name') g.line = 'Which letter is this sign?'; else if (g.phase === 'do' || g.phase === 'write') g.line = g.q.two && !g.q.one ? g.part.text : g.solved; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the words on the stones in the order in which they LIE there, never the sentence; no signs that she cannot read yet
  g.whyLine = () => {
    const { q, shown: sh, phase, book: b } = g; if (b) return b.why === 'tale' ? b.mix.map((n) => g.tale.chapters[n].text) : g.tale.chapters.slice(0, b.n).map((x) => x.text); if (phase === 'door' || phase === 'tale' || !q) return ''; const can = (s) => (coded && secret(s) ? '' : s), said = sh ? sh.line : '';
    if (phase === 'lay') return [said, q.loose.map((s) => can(s.t)).filter(Boolean).join(' · ')]; if (!STANDS.includes(phase)) return said; return [said, ...(q.two ? g.sets.map((s) => can(s.text || '')) : [can(g.solved || '')])];
  };
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), S.ROOMS)}/${S.ROOMS} · ✔ ${g.right} · ${g.pts}đ`;
  const nextFree = () => { const n = g.q.loose.length; for (let k = 1; k <= n; k++) { const i = (g.sel + k) % n; if (!g.isUsed(i)) { g.sel = i; return; } } g.sel = -1; };
  const arrows = (code2) => {
    const two = g.q.two; if (g.row === 'slab') { if (code2 === 'ArrowDown') { if (two && g.on === 0 && !g.sets[1].lock) { g.on = 1; return; } g.row = 'floor'; if (g.sel < 0 || g.isUsed(g.sel)) nextFree(); } else if (code2 === 'ArrowUp') { if (two && g.on === 1) use(0); } else if (code2 === 'ArrowLeft') g.cur = Math.max(0, g.cur - 1); else g.cur = Math.min(g.laid.length, g.cur + 1); return; }
    if (g.sel < 0) { nextFree(); if (g.sel >= 0) return; } if (code2 === 'ArrowUp' && (g.sel < 0 || g.floor[g.sel].row === 0) && (two || g.laid.length)) { g.row = 'slab'; return; } if (g.sel < 0) return; let i = g.sel; for (let k = 0; k < g.floor.length; k++) { const j = stepTile(g.floor, i, code2); if (j === i) break; i = j; if (!g.isUsed(i)) { g.sel = i; break; } if (/Up|Down/.test(code2)) break; }
  };
  g.key = (k) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(k)) g.endT = 99; return; } if (!g.step) return; const enter2 = k === 'Enter' || k === 'NumpadEnter', arrow = /^Arrow/.test(k), space = k === 'Space'; if (g.book) { if (/^(Shift|Control|Alt|Meta)/.test(k)) return; const b = g.book; if (k === 'KeyR') { g.hear(); return; } if (b.why === 'tale' && b.at < 4) { if (arrow) b.focus = b.focus < b.at ? b.at : b.at + (b.focus - b.at + (/Up|Left/.test(k) ? -1 : 1) + 4 - b.at) % (4 - b.at); else page(enter2 || space ? b.focus : pickIndex(k, 4)); return; } shutBook(); return; }
    if (!g.shown && g.calm > 0 && g.phase === 'lay' && pickIndex(k, g.q.loose.length) >= 0) { g.sel = -1; toggle(pickIndex(k, g.q.loose.length)); return; } if (skip(g)) return;
    if (g.phase === 'door') { const i = pickIndex(k, 2); if (i >= 0) goSide(!i); else if (arrow) g.door = g.door === 0 ? 1 : 0; else if ((enter2 || space) && g.door >= 0) goSide(!g.door); return; }
    if (told && k === 'KeyC') { openBook('again'); return; }
    if (g.phase === 'name') { const n = g.ask.opts.length; if (enter2 || space) guess(g.focus); else if (arrow) g.focus = g.focus < 0 ? 0 : (g.focus + (/Left|Up/.test(k) ? -1 : 1) + n) % n; else guess(pickIndex(k, n)); return; }
    if (g.phase === 'write') { if (space || (enter2 && g.focus < 0)) open(); else if (enter2) type(g.focus); else if (k === 'Backspace') { g.word.pop(); } else if (arrow) g.focus = g.focus < 0 ? 0 : (g.focus + (/Left|Up/.test(k) ? -1 : 1) + g.rack.length) % g.rack.length; else { const i = pickIndex(k, g.rack.length); if (i >= 0) g.focus = -1; type(i); } return; }
    if (g.phase === 'do') { const n = spots(), wide = g.q.plates ? n : 3; if (enter2 || space) { choose(g.focus); return; } if (arrow) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: g.q.plates ? 0 : -wide, ArrowDown: g.q.plates ? 0 : wide }[k]; g.focus = g.focus < 0 ? 0 : (g.focus + d + n) % n; return; } choose(pickIndex(k, n)); return; }
    if (g.phase !== 'lay') return; if (g.q.two && (k === 'KeyC' || k === 'Tab')) { use(1 - g.on); return; } const c = g.chalks.findIndex((x) => x.key === k); if (c >= 0) { rub(c); return; } if (space) { lay(); return; } if (k === 'Backspace') { take(g.cur > 0 ? g.cur - 1 : g.laid.length - 1); return; } if (k === 'Delete') { take(g.cur); if (g.cur > g.laid.length) g.cur = g.laid.length; return; }
    if (arrow) { arrows(k); return; } if (enter2) { if (g.row === 'slab') take(g.cur - 1); else if (g.sel < 0) lay(); else if (!g.isUsed(g.sel)) { put(g.sel); nextFree(); } return; } const i = pickIndex(k, g.q.loose.length); if (i >= 0) { g.sel = -1; toggle(i); }
  };
  const low = AT.slab.y + AT.slab.h + 40, tabAt = (y) => (y > MIDDLE ? 1 : 0);
  /** The place in the sentence that is nearest to a point of the slab. */
  const gapAt = (x, y, slab = g.slab) => { if (!slab.length) return 0; const row = !g.q.two && Math.max(...slab.map((b) => b.row)) > 0 && y > AT.row2 ? 1 : 0; let k = 0; slab.forEach((b, i) => { if (b.row < row || (b.row === row && x > b.x + b.w / 2)) k = i + 1; }); return k; };
  const stoneAt = (x, y) => { for (const s of g.sets) { const i = s.slab.findIndex((b, j) => j < s.laid.length && inBox(x, y, b)); if (i >= 0) return s.laid[i]; } return g.floor.findIndex((b, i) => !g.isUsed(i) && inBox(x, y, b)); }, locked = (i) => g.sets.some((s) => s.lock && s.laid.includes(i)), hearBox = () => (g.q && g.q.two && g.phase === 'lay' ? AT.chalk(2, 3) : HEAR_HIT);
  g.down = (x, y) => { g.held = null; g.dropped = false; if (g.over || g.book || g.phase !== 'lay' || g.shown || g.calm > 0 || inBox(x, y, hearBox())) return; const i = stoneAt(x, y); if (i >= 0 && !locked(i) && !(g.tip && inBox(x, y, AT.card))) g.held = { i, x, y, x0: x, y0: y, on: false }; };
  g.drag = (x, y) => { const d = g.held; if (!d) return; d.x = x; d.y = y; if (!d.on && Math.hypot(x - d.x0, y - d.y0) > 12) { d.on = true; const k = g.sets.findIndex((s) => s.laid.includes(d.i)); if (k >= 0) { g.on = k; take(g.laid.indexOf(d.i)); } g.sel = -1; } if (d.on) { d.gap = -1; if (y < low) { if (g.q.two) use(tabAt(y)); d.gap = gapAt(x, y); } } };
  g.up = (x, y) => { const d = g.held; g.held = null; if (!d || !d.on) return; g.dropped = true; if (g.phase === 'lay' && y < low) { if (g.q.two) use(tabAt(y)); put(d.i, gapAt(x, y)); } else place(); };
  g.click = (x, y) => {
    if (g.dropped) { g.dropped = false; return; } if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (!g.step) return; if (g.book) { if (g.book.why === 'tale' && g.book.at < 4) page([0, 1, 2, 3].findIndex((i) => inBox(x, y, AT2.page(i)))); else shutBook(); return; } if (inBox(x, y, hearBox())) { g.hear(); return; } if (skip(g)) return;
    if (g.phase === 'door') { const i = [0, 1].findIndex((k) => inBox(x, y, AT.door(k))); if (i >= 0) goSide(!i); return; } if (g.phase === 'name') { guess(g.ask.opts.findIndex((_, i) => inBox(x, y, AT2.letter(i)))); return; }
    if (g.phase === 'write') { if (g.tip && inBox(x, y, AT.card)) { g.tip = null; return; } if (inBox(x, y, AT.lay)) { open(); return; } g.focus = -1; const s = Array.from(g.q.word, (_, i) => i).findIndex((i) => inBox(x, y, AT2.hole(i, g.q.word.length))); if (s >= 0) { if (s < g.word.length) g.word.splice(s, 1); return; } type(g.rack.findIndex((_, i) => inBox(x, y, AT2.sign(i)))); return; }
    if (g.phase === 'do') { if (told && !g.trial && g.pages && inBox(x, y, AT2.book)) { openBook('again'); return; } choose(Array.from({ length: spots() }, (_, i) => i).findIndex((i) => inBox(x, y, g.q.plates ? AT.plate(i) : AT.niche(i)))); return; }
    if (g.phase !== 'lay') return; if (g.tip && inBox(x, y, AT.card)) { g.tip = null; return; } const i = stoneAt(x, y); if (i >= 0) { g.sel = -1; if (!locked(i)) toggle(i); return; } if (inBox(x, y, AT.lay)) { lay(); return; } const k = g.chalks.findIndex((_, n) => inBox(x, y, AT.chalk(n, 3))); if (k >= 0) { rub(k); return; } if (inBox(x, y, AT.slab)) { if (g.q.two) use(tabAt(y)); if (g.laid.length) g.cur = gapAt(x, y); }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } g.moved += dt; if (g.over) { g.endT += dt; return; } if (g.flip) { g.flip.t += dt; if (g.flip.t > 1.2) g.flip = null; } if (g.book) { g.book.t += dt; return; } if (g.fuse !== undefined) g.fuse += dt; if (g.ask) g.ask.t += dt; if (g.act) g.act.t += dt; if (g.tip && !g.shown) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; }
    if (!g.shown || !wane(g, dt)) return; const s = g.shown; if (s.kind === 'name') { g.shown = null; g.calm = Math.max(g.calm, 0.3); g.gain = 0; deed(); return; } if (s.kind === 'do') { if (s.more) { for (const k of g.deeds[g.deed].tabs) g.sets[k].done = true; g.deed += 1; Object.assign(g, { shown: null, act: null, gain: 0, calm: 0.3 }); deed(); return; } next(); return; } g.shown = null; g.calm = Math.max(g.calm, 0.4); g.bad = 0; if (!s.last) return; const r = g.fix, two = g.q.two, late = two ? r.ok.map((x) => !x) : [true];
    solve(two ? r.plain : [''], two ? r.who : [0], late); if (g.step.kind !== 'side') return; g.phase = 'read'; g.tip = null; g.shown = { kind: 'do', ok: false, won: false, i: -1, line: 'These were the sentences. Maybe next time!', why: null, last: true, ...hold(1.6, g.solved, 7) }; g.shown.t = Math.max(4.6, g.shown.t);
  };
  g.done = () => (g.over && g.endT > 6 ? { id: 'rune', score: g.right, right: g.right, asked: S.ROOMS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: told ? (g.right < S.NEED ? [legend.id] : []) : [...back.miss, ...lost], text: `Rune Decoder: ${g.right} of ${S.ROOMS} rooms are open!` } : null);
  const art = painter(g, more(g)); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => idea2(level, c, t); return g;
}
export const MAP = { title: 'Rune Decoder', look: 'tailor', music: 'chiptune', scene };
