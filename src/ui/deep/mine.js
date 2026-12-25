// (22/12, turn 142) Gem Mine, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.16). The sentences and the walls are in
// core/deep/mine.js, the pictures in mine_art.js. There is no clock at all: the strokes of the pickaxe are what a child has to plan with.
// A visit: (a first try without points,) three caves, maybe one more note when a big stone was missed, the end card.
// phase: 'start' | 'lift' (going down) | 'dig' | 'lock' (the sentence with a gap) | 'page' (a page of the diary) | 'reveal' (where the stone was) | 'over'.
// (23/12, turn 145) Level 4: two notes, one is a joke (cave.joke); 'box' = Opal jumps out of a box before the last cave. Level 5: one note with a chain of three
// crystals (cave.big), a door that shows them in an order and has ten lamps; 'door' = the door at the end. Their pictures are in mine_art2.js.
import * as M from '../../core/deep/mine.js';
import { Again, pickFresh } from '../../core/levels.js';
import { inBox, prizeNote, skip, wane, rest, say, again, HEAR_HIT } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';
import { painter, IDEAS, mapScene, FLINT, GARNET } from './mine_art.js';
import { latePainter, IDEAS2 } from './mine_art2.js';

const N = M.N, ENTER = ['Enter', 'NumpadEnter', 'Space'], GO = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
/** Where everything stands: the wall, the two buttons at its right, the jewels that turn the notes of the last cave, the three words of a lock. */
export const PLACE = { X0: 95, Y0: 138, S: 70, chalk: { x: 456, y: 330, w: 94, h: 62 }, lift: { x: 456, y: 400, w: 94, h: 82 }, tabs: [{ x: 20, y: 13, w: 52, h: 54 }, { x: 20, y: 71, w: 52, h: 54 }], opt: (i) => ({ x: 70, y: 316 + i * 58, w: 420, h: 52 }) };
/** Seconds to read a line, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.5 + 1.2), hold = (min, s) => ({ min, t: Math.max(min, readIn(s)) });
const EASY = ['over', 'side', 'mline', 'mid'];

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, cards = [], guest = false } = {}) {
  const row = M.LEVELS[level - 1], late = level > 3 ? M.LATE[level] : null, jokes = level === 4, door = level === 5, poolOf = (k) => (jokes ? M.jokesOf(k, grade) : M.chainsOf(k)), fresh = (pool, n) => pickFresh(pool.map((id) => ({ id })), n, st || {}, rnd).map((x) => x.id);
  const ids = late ? [] : M.framesOf(level, grade), mine = late ? [1, 2, 3].map((k) => fresh(poolOf(k), 1)[0]) : fresh(ids, M.STONES), base = M.strokesOf(level) + (helper ? M.HELP_STROKES : 0), ALL_BIG = M.stonesOf(level), pages0 = M.pagesOf(st), jokes0 = M.countOf(st, 'jokes', M.RIDDLES.length), letters0 = M.countOf(st, 'letters', (1 << M.LETTERS.length) - 1);
  if (level === 1) mine.sort((a, b) => EASY.includes(b) - EASY.includes(a));      // the shortest clues come first
  const list = (id) => [id, ...ids.filter((x) => !mine.includes(x)), ...ids.filter((x) => mine.includes(x) && x !== id)], plan = late ? [...(first ? [{ trial: true, stage: 0, id: '' }] : []), ...mine.map((id, k) => ({ no: k + 1, stage: k + 1, id }))] : [...(first ? [{ trial: true, ids: [[['over', 'nk', 'mcn'][level - 1], ...ids]] }] : []), { no: 1, ids: [list(mine[0])] }, { no: 2, ids: [list(mine[1])] }, { no: 3, ids: [list(mine[2]), list(mine[3])] }];
  const keys = level === 1 ? '' : ' X (hoặc nút Chalk): gạch chéo tảng không phải.';
  const LATE_HELP = { 4: `Hai tờ giấy (N: đổi tờ, R: nghe), một tờ là ĐÙA: câu nào trong đó cũng sai. So từng câu với bức tường để biết tờ nào sai, rồi đào theo tờ thật. Đào theo tờ đùa thì viên lớn vỡ, chỉ còn 1! Số ✨: bao nhiêu tảng quanh đó có viên nhỏ. X: gạch tảng, J: gạch tờ giấy. L: xuống hang sau. ${prizeNote('mine', guest)}`,
    5: `Xem AI viết giấy (R: nghe): mine là đèn của người viết. Từ đèn đi tới viên pha lê, từ viên đó đi tới viên sau. Đi nhầm đèn: hộp lò xo làm mất thêm một cuốc! Không đào hụt thì viên cuối của hang được 2. Sao kỹ năng: đào theo thứ tự vẽ trên cửa. 10 viên thì cửa mở. X: gạch tảng. L: xuống hang sau. ${prizeNote('mine', guest)}` };
  const g = { title: '💎 Gem Mine', help: late ? LATE_HELP[level] : `Đọc giấy của ông Flint (R: nghe) để biết viên LỚN nằm ở tảng nào. Bấm vào tảng để đào (hoặc mũi tên + Space); đào hụt thì viên lớn bị mẻ bớt. Số ✨: bao nhiêu tảng quanh đó có viên NHỎ (không tính viên lớn). L: xuống hang sau.${keys} ${prizeNote('mine', guest)}`, music: 'chiptune', learn: 'reading', tap: true, look: FLINT, hostName: 'Flint',
    levelRow: row, level, helper, grade, phase: 'start', step: null, cave: null, open: [], found: [], chalk: new Set(), tool: 'dig', sel: 12, keys: false, left: 0, carry: 0, shakes: 0, note: 0, gems: 0, pts: 0, stones: 0, slips: 0, locks: 0, asked: 0, pages: 0, words: [], lost: [], msg: null, lock: null, page: null, shown: null, calm: 0, busy: 0, queue: [], pause: null, sure: false, liftT: 0, endT: 0, over: false, at: 0, n: 0,
    crossed: new Set(), boom: false, orders: 0, dug: 0, inOrder: true, jokes: 0, letters: 0, box: null, doorT: 0, lamps: 0, opened: false, inDoor: [] };
  const back = new Again(late ? 1 : 2, 1), seen = [], cost = () => !g.step.trial && !g.step.extra;
  const noteNow = () => (g.cave ? g.cave.notes[g.note] : null), keepLine = () => { const x = noteNow(); if (x) g.line = [x.text, x.ps === undefined ? g.cave.psText : x.ps].filter(Boolean).join(' '); };
  /** Garnet says something in his strip. It does not stop the game; R still reads the note. */
  const tell = (line, mood = 'happy', aloud = true) => { g.msg = { line, mood, no: (g.msg ? g.msg.no : 0) + 1 }; if (aloud) say(g, line); keepLine(); };
  const bigs = () => g.cave.big || g.cave.notes, hidden = () => bigs().filter((x) => !g.open[x.cell]), small = () => g.cave.wall.filter((k, i) => (k === 'gem' || k === 'lock') && !g.open[i]).length;
  // ---- going down
  const next = () => {
    g.shown = null; g.pause = null; g.page = g.lock = null; g.queue = []; g.calm = 0.4; let s = plan[g.at]; if (s) g.at += 1; else if (!(g.step && g.step.extra)) { const a = back.due(g.n); s = a && (late ? { extra: true, stage: jokes ? M.jokeStage(a.id) : M.chainStage(a.id), id: a.id } : { extra: true, ids: [[a.idea, ...ids]], id: a.id }); }
    if (!s) { if (door) atDoor(); else finish(); return; } g.step = s; g.cave = late ? (jokes ? M.makeJokeCave : M.makeDoorCave)({ grade, no: s.no || 0, stage: s.stage, id: s.id, rnd }) : M.makeCave({ level, grade, no: s.no || 0, lists: s.ids, trial: !cost(), rnd }); if (cost()) for (const x of g.cave.notes) seen.push(x.id);
    g.open = []; g.mark = []; g.chalk = new Set(); g.tool = 'dig'; g.shakes = 0; g.note = 0; g.sure = false; g.found = []; if (g.cave.start >= 0) g.open[g.cave.start] = 'none'; for (const i of g.cave.open || []) g.open[i] = 'none'; g.crossed = new Set(); g.boom = false; g.pic = null; g.dug = 0; g.inOrder = true; g.why = null;
    g.left = s.trial ? 3 : s.extra ? (door ? 4 : 2) : base + g.carry; g.sel = g.cave.start >= 0 ? g.cave.start : 12; while (g.cave.wall[g.sel] === 'thing') g.sel = (g.sel + 1) % M.CELLS; g.phase = 'lift'; g.liftT = 1; g.msg = null;
  };
  const arrive = () => {
    if (jokes && g.step.no === M.CAVES && !g.box) { g.box = { text: M.OPAL_SAYS }; g.phase = 'box'; g.shown = { ok: true, ...hold(1.4, M.OPAL_SAYS) }; g.shown.t += 6; say(g, M.OPAL_SAYS); return; }
    g.phase = 'dig'; g.calm = 0.2; const L = late || { ...M.LINES_OF, hello: M.HELLO }; tell(g.step.trial ? L.trial : g.step.extra ? L.extra : L.hello[g.step.no - 1], 'talk', false); const x = noteNow(); say(g, x.text, 0.88); keepLine();
  };
  const goDown = () => {
    const h = hidden(), S = M.LINES_OF, last = cost() && g.step.no === M.CAVES;
    if (!g.sure && g.left > 0 && cost() && (h.length || (!last && g.left > M.CARRY && small()) || (last && small()))) { g.sure = true; tell(h.length ? (door ? M.LATE.stillC(h.length) : S.sure(h[0].stone)) : last ? S.stay(g.left) : S.lose, 'think'); return; }
    leave();
  };
  const leave = () => {      // a big stone that nobody found shows itself before the lift goes
    const h = hidden(); g.pause = null; g.queue = []; g.sure = false; g.tool = 'dig'; if (!h.length) { down(); return; }
    if (cost()) for (const x of late ? h.slice(0, g.boom ? 0 : 1) : h) back.missed(g.n + (late ? 1 : g.cave.notes.length), x.id, x.id); g.phase = 'reveal'; if (late) { if (jokes) { g.note = 1 - g.cave.joke; g.crossed = new Set([g.cave.joke]); } } else if (!h.includes(noteNow())) g.note = g.cave.notes.indexOf(h[0]); const line = door ? M.LATE.wasC(h.length) : h.length > 1 ? M.LINES_OF.wereTwo : M.LINES_OF.was(h[0].stone); tell(line, 'calm'); g.shown = { ok: false, ...hold(1.6, line), reveal: true }; g.shown.t += 3;
  };
  const down = () => { if (cost()) { g.n += late ? 1 : g.cave.notes.length; g.carry = Math.min(M.CARRY, g.left); if (g.step.no === M.CAVES) g.pts += g.left * 5; } next(); };
  const finish = () => { g.phase = 'over'; g.over = true; g.result = { goal: g.gems >= M.NEED, clean: g.stones === ALL_BIG && !g.slips, skill: (door ? g.orders >= M.ORDERS_NEED : g.gems >= (jokes ? M.RICH_JOKE : M.RICH)) && !helper }; };
  /** Level 5: every gem lights a lamp of the door; ten of them open it. */
  const LAMP = 0.17, lampsOf = () => Math.min(M.NEED, g.gems), atDoor = () => { g.phase = 'door'; g.doorT = 0; g.lamps = 0; g.opened = false; g.cave = null; g.msg = null; g.line = ''; };
  const doorStep = (dt) => {
    g.doorT += dt; const full = 0.9 + lampsOf() * LAMP; g.lamps = Math.min(lampsOf(), Math.max(0, Math.floor((g.doorT - 0.9) / LAMP))); if (g.doorT < full + 0.4) return;
    if (!g.door) { const ok = g.gems >= M.NEED; g.opened = ok; g.door = { t: 0, ok, text: ok ? M.SECRET : M.LATE.shut(lampsOf()) }; tell(ok ? M.LATE.open : M.LATE.shut(lampsOf()), ok ? 'glad' : 'calm', !ok); g.line = g.door.text; }
    g.door.t += dt; if (g.door.ok && !g.door.said && g.door.t > 1.7) { g.door.said = true; say(g, M.SECRET); } if (g.door.t > (g.door.ok ? 2.2 : 0.8) + readIn(g.door.text) + 5) finish();
  };
  // ---- one stroke
  const dig = (i) => {
    g.sel = i; g.sure = false; const kind = g.cave.wall[i], L = M.LINES_OF; if (kind === 'thing') { const s = Object.keys(g.cave.things).find((k) => g.cave.things[k] === i); tell(M.WHO[s] ? M.LATE.lamp(s) : L.thing(s)); return; } if (g.open[i] || g.left <= 0) return;
    g.left -= 1; g.busy = 0.34; g.chalk.delete(i); g.open[i] = kind; g.msg = null; const pay = (n, p) => { if (cost()) { g.gems += n; g.pts += p; } };
    if (kind === 'big' && door) { crystal(bigs().find((x) => x.cell === i), pay); return; }
    if (kind === 'big') {
      const note = bigs().find((x) => x.cell === i), v = M.worth(g.shakes); g.worthOf = v; g.found.push(note.stone); if (cost()) g.stones += 1; else if (g.step.extra) { back.mended(g.step.id); g.pts += 10; } pay(v, v * 10); const more = late ? -1 : g.cave.notes.findIndex((x) => !g.open[x.cell]); if (jokes) g.crossed.add(g.cave.joke);
      if (!cost()) { tell(g.step.trial ? (late || L).tried : (late || L).again, 'glad'); after(readIn(g.msg.line) + 0.6, down, true); return; }
      if (note.hidden) { after(1.1, () => { g.page = { k: (jokes0 + g.jokes) % M.RIDDLES.length, stone: note.stone, v, kind: 'joke' }; g.page.text = M.RIDDLES[g.page.k]; g.jokes += 1; showPage(); }); return; }
      after(1.1, () => { g.page = { k: (pages0 + g.pages) % M.DIARY.length, stone: note.stone, v }; g.page.text = M.DIARY[g.page.k]; g.pages += 1; showPage(); if (more >= 0) g.note = more; }); return;
    }
    if (kind === 'gem') { pay(1, 10); const h = hidden(); tell(h.length ? L.gemStill(h[0].stone) : L.gem, 'glad'); settle(); return; }
    if (kind === 'lock') { const q = M.makeLock(cards, g.words.map((c) => c.id), rnd); if (!q) { g.open[i] = 'gem'; pay(1, 10); tell(L.rusty, 'glad'); settle(); return; } after(0.7, () => { g.lock = { ...q, i }; g.phase = 'lock'; g.msg = null; say(g, q.text.replace('___', 'blank'), 0.88); }); return; }
    const found = M.FINDS[Math.floor(rnd() * M.FINDS.length) % M.FINDS.length], f = kind === 'joke' ? { id: 'jack', en: 'Boing!' } : found, h = hidden(); g.pic = { i, id: f.id };
    if (late && (h.length || door)) {
      if (!h.length && !small()) { tell(`${f.en} ${g.step.no === M.CAVES ? L.allLast : L.all}`, 'calm'); settle(); return; }
      const took = door && kind === 'joke' && cost() && h.length > 0 && g.left > 1; if (took) g.left -= 1; const why = jokes ? M.jokeReason(g.cave, i) : M.chainReason(g.cave, i, (k) => !!g.open[k], took); if (h.length) { g.shakes += jokes && why.boing ? M.BOING : 1; if (cost()) g.slips += 1; } if (why.note >= 0) { g.note = why.note; g.why = { i, note: why.note, mark: why.mark }; } else g.why = { i, note: -1 };
      if (jokes && (why.boing || i === g.cave.notes[1 - g.cave.joke].psCell)) { g.crossed = new Set([g.cave.joke]); if (cost() && !g.boom) back.missed(g.n + 1, bigs()[0].id, bigs()[0].id); g.boom = true; } tell(why.boing ? why.line : `${f.en} ${why.line}`, 'calm'); settle(); return;
    }
    if (h.length) { const x = h.includes(noteNow()) ? noteNow() : h[0], why = M.reason(g.cave.things, x, i); g.note = g.cave.notes.indexOf(x); g.shakes += 1; if (cost()) g.slips += 1; g.why = { i, note: g.note, mark: why.mark }; tell(`${f.en} ${why.line}`, 'calm'); } else tell(`${f.en} ${L.none(M.sparkles(g.cave.wall, i))}`, 'calm'); settle();
  };
  const showPage = () => { g.phase = 'page'; g.msg = null; g.shown = { ok: true, ...hold(0.9, g.page.text) }; g.shown.t += 2; say(g, g.page.text); };
  /** Level 5: one crystal of the family comes out of the wall. */
  const crystal = (b, pay) => {
    const h = hidden(), v = M.worthIn(5, g.shakes, h.length + 1), S = M.LATE; g.worthOf = v; g.found.push(b.stone); if (cost()) { g.stones += 1; g.inDoor.push(b.stone); } pay(v, v * 10); const want = g.cave.order[g.dug]; if (want !== b.stone) g.inOrder = false; g.dug += 1;
    if (h.length) { tell(!g.step.trial && g.inOrder && cost() ? S.inOrder(b.stone, g.dug - 1) : S.crystal(b.stone, h.length), 'glad'); settle(); return; }
    if (!cost()) { if (g.step.extra) { back.mended(g.step.id); g.pts += 10; } tell(g.step.trial ? late.tried : late.again, 'glad'); after(readIn(g.msg.line) + 0.6, down, true); return; }
    if (g.inOrder) { g.orders += 1; g.pts += 15; tell(S.all3, 'glad'); } after(g.inOrder ? 1.8 : 1.1, () => { g.page = { k: M.letterFor(letters0, g.step.no), stone: b.stone, v, kind: 'letter', writer: g.cave.writer }; g.page.text = M.LETTERS[g.page.k]; g.letters |= 1 << g.page.k; showPage(); });
  };
  const after = (t, go, free = false) => { g.pause = { t, go, free, age: 0 }; g.queue = []; };
  /** After a stroke: is there anything left to do in this cave? */
  const settle = () => { const none = !hidden().length && !small() && cost(); if (none && g.left > 0) { tell(g.step.no === M.CAVES ? M.LINES_OF.allLast : M.LINES_OF.all, 'glad'); return; } if (g.left <= 0) { after(readIn(g.msg ? g.msg.line : '') + 0.8, leave, true); } };
  const word = (k) => { if (!g.lock || g.shown || k < 0) return; const q = g.lock, ok = k === q.a, line = q.text.replace('___', q.card.word); g.words.push(q.card); if (!ok) g.lost.push(q.card.id); g.asked += 1; if (ok) { g.locks += 1; g.gems += M.LOCK; g.pts += 20; } g.open[q.i] = ok ? 'gem2' : 'shut'; g.shown = { i: k, ok, ...hold(ok ? 1.2 : 2.4, line) }; g.shown.t += 1; say(g, line); };
  const closed = () => { const was = g.phase; g.phase = 'dig'; g.shown = null; if (was === 'reveal') { down(); return; } if (was === 'box') { arrive(); return; } const ok = g.lock && g.open[g.lock.i] === 'gem2', lock = !!g.lock; g.page = g.lock = null; if (lock) tell(ok ? M.LINES_OF.open : M.LINES_OF.shut, ok ? 'glad' : 'calm', false); else if (hidden().length) tell(M.LINES_OF.one(hidden()[0].stone), 'talk'); else if (door) tell(!g.left ? M.LATE.noLeft(g.step.no === M.CAVES) : small() ? M.LATE.lockLeft : g.step.no === M.CAVES ? M.LINES_OF.allLast : M.LINES_OF.all, 'glad', false); else tell(!g.left ? M.LINES_OF.bigLast(g.step.no === M.CAVES) : small() ? M.LINES_OF.big : M.LINES_OF.all, 'glad', false); settle(); };
  const chalk = (i) => { g.sel = i; if (level < 2 || g.open[i] || g.cave.wall[i] === 'thing') return; if (g.chalk.has(i)) g.chalk.delete(i); else g.chalk.add(i); }, turn = (k) => { if (k >= 0 && k < g.cave.notes.length && k !== g.note) { g.note = k; if (!late) g.why = null; say(g, noteNow().text, 0.88); keepLine(); } }, cross = (k) => { if (jokes && k < g.cave.notes.length) { if (g.crossed.has(k)) g.crossed.delete(k); else g.crossed.add(k); } };
  // ---- hands
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the note at the top, its second part, then what Garnet says
  g.whyLine = () => {
    if (g.phase === 'lock' && g.lock) return g.shown ? g.lock.text.replace('___', g.lock.card.word) : g.lock.text; if (g.phase === 'page') return g.page && g.page.text; if (g.phase === 'box') return g.box && g.box.text; if (g.phase === 'door') return g.door && (!g.door.ok || g.door.t > 2.4) && g.door.text;
    const x = g.phase === 'dig' || g.phase === 'reveal' ? noteNow() : null; return x ? [x.text, x.ps === undefined ? g.cave.psText : x.ps, g.msg ? g.msg.line : ''] : '';
  };
  g.info = () => `${g.over ? 'Xong' : g.phase === 'door' ? 'Cửa pha lê' : !g.step || g.step.trial ? 'Thử' : g.step.extra ? 'Thêm' : `Hang ${g.step.no}/${M.CAVES}`} · 💎 ${g.gems}/${M.NEED} · ${g.pts}đ`;
  /** What a key or a finger does in a cave. { k: 'dig' | 'chalk' | 'go' | 'move' | 'turn', i } */
  const act = (a) => {
    if (a.k === 'move') { g.keys = true; const x = g.sel % N + a.i[0], y = Math.floor(g.sel / N) + a.i[1]; if (x >= 0 && y >= 0 && x < N && y < N) g.sel = y * N + x; return; }
    if (a.k === 'turn') { turn(a.i); return; } if (a.k === 'cross') { cross(a.i < 0 ? g.note : a.i); return; } if (a.k === 'tool') { g.tool = g.tool === 'dig' ? 'chalk' : 'dig'; return; } if (a.k === 'chalk') { chalk(a.i < 0 ? g.sel : a.i); return; } if (a.k === 'go') { goDown(); return; } dig(a.i < 0 ? g.sel : a.i);
  };
  /** Presses while the pickaxe is in the air are kept in their order; while a stone or the end of a cave is shown, they only make it go faster. */
  const want = (a) => { if (g.pause) { if (g.pause.free && g.pause.age > 0.9) g.pause.t = 0; return; } if (g.phase !== 'dig' || g.calm > 0) return; if (g.busy > 0 || g.queue.length) { if (g.queue.length < 8) g.queue.push(a); } else act(a); };
  g.key = (code) => {
    if (g.over || g.phase === 'start' || g.phase === 'lift') return; if (g.phase === 'door') { leaveDoor(); return; } if (g.phase !== 'dig') { if (g.shown) skip(g); else if (g.phase === 'lock' && g.calm <= 0) word(pickIndex(code, 3)); return; }
    if (GO[code]) want({ k: 'move', i: GO[code] }); else if (ENTER.includes(code)) want({ k: 'dig', i: -1 }); else if (code === 'KeyX') want({ k: 'chalk', i: -1 }); else if (code === 'KeyL') want({ k: 'go' }); else if (code === 'KeyN' && g.cave.notes.length > 1) want({ k: 'turn', i: 1 - g.note }); else if (code === 'KeyJ' && jokes) want({ k: 'cross', i: -1 });
  };
  const leaveDoor = () => { if (g.door && g.door.t > (g.door.ok ? 3 : 1)) finish(); };
  g.click = (x, y) => {
    if (g.over || g.phase === 'start' || g.phase === 'lift') return; g.keys = false; if (g.phase === 'door') { leaveDoor(); return; } if (inBox(x, y, HEAR_HIT) && !g.page) { again(g); return; } if (g.phase !== 'dig') { if (g.shown) skip(g); else if (g.phase === 'lock' && g.calm <= 0) word([0, 1, 2].findIndex((i) => inBox(x, y, PLACE.opt(i)))); return; }
    if (inBox(x, y, PLACE.lift)) { want({ k: 'go' }); return; } if (level > 1 && inBox(x, y, PLACE.chalk)) { want({ k: 'tool' }); return; } const k = g.cave.notes.length > 1 ? PLACE.tabs.findIndex((b) => inBox(x, y, b)) : -1; if (k >= 0) { want({ k: jokes && g.tool === 'chalk' ? 'cross' : 'turn', i: k }); return; }
    const a = Math.floor((x - PLACE.X0) / PLACE.S), b = Math.floor((y - PLACE.Y0) / PLACE.S); if (a >= 0 && b >= 0 && a < N && b < N) want({ k: g.tool, i: b * N + a }); else if (g.pause) want({ k: '' });
  };
  g.drag = (x, y) => { g.mx = x; g.my = y; };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.phase === 'door') { doorStep(dt); return; } if (g.phase === 'lift') { g.liftT -= dt; if (g.liftT <= 0) arrive(); return; }
    g.busy = Math.max(0, g.busy - dt); if (g.pause) { g.pause.t -= dt; g.pause.age += dt; if (g.pause.t <= 0) { const { go } = g.pause; g.pause = null; g.calm = 0.5; go(); } return; }
    if (g.shown) { if (wane(g, dt)) { g.calm = Math.max(g.calm, 0.3); closed(); } return; }
    while (g.busy <= 0 && g.queue.length && !g.pause && g.phase === 'dig') act(g.queue.shift());
  };
  g.done = () => (g.over && g.endT > 2.6 ? { id: 'mine', score: g.gems, right: g.stones + g.locks, asked: ALL_BIG + g.asked, ...g.result, helper, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, words: g.words, lost: [...new Set(g.lost)], keep: { diary: Math.min(M.DIARY.length, pages0 + g.pages), ...(jokes ? { jokes: Math.min(M.RIDDLES.length, jokes0 + g.jokes) } : door ? { letters: letters0 | g.letters } : {}) }, text: `Gem Mine: ${M.gemsOf(g.gems)}!` } : null);
  g.pagesRead = () => Math.min(M.DIARY.length, pages0 + g.pages); g.book = () => (jokes ? ['Truyện cười của Opal', Math.min(M.RIDDLES.length, jokes0 + g.jokes), M.RIDDLES.length] : ['Thư của gia đình Flint', M.lettersRead(letters0 | g.letters), M.LETTERS.length]);
  const art = painter(g, PLACE, late ? latePainter(g, PLACE) : null); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => [...IDEAS, ...IDEAS2][level - 1](c, t);
  return g;
}
export const MAP = { title: '💎 Gem Mine', look: GARNET, music: 'chiptune', scene: mapScene };
