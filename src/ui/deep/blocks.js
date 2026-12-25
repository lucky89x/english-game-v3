// (22/12, turn 141) Max the Builder, the deeper falling blocks: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.4). The sentences and the wall are in
// core/deep/blocks.js, the drawing in ui/deep/blocks_art.js; here are the rules of play: the keys, the finger, the clock, the orders, the points.
// g.board, g.piece, g.score and g.over mean what they mean in the old game of ui/arcade.js (the browser tests read them): the arrows work at once,
// Space leaves four bricks, and over = true set from outside ends the game with its score.
// (23/12, turn 144) Levels 4-6: between two moments of play something may happen (g.scene): the cat is found, the mole says hello, the ground comes up
// (or goes down), the chest opens, a piece turns to gold. Scenes wait in g.scenes and run one after the other when no verdict is on the board.
import * as BL from '../../core/blocks.js';
import { HOST_FACES } from '../art/hosts.js';
import * as S from '../../core/deep/blocks.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';
import { boardArt, ideaArt, mapScene, WELL, BOX, PADS, ANSWERS, CHOICES } from './blocks_art.js';

/** The seconds a sentence needs, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);
const GAP_TIME = 40, REPEAT = 0.24, EVERY = 0.055, REST = 0.5, LIFT_TIME = 2;
const TRIAL = { 1: { A: ['a1'], B: ['a1'] }, 2: { A: ['h3', 'h2'], B: ['k3', 'k1'] }, 3: { A: ['s5', 's1'], B: ['t1', 't3'] }, 4: { A: ['d1', 'd6'], B: ['e1', 'e6'] }, 5: { A: ['m0'], B: ['m0'] }, 6: { A: ['p1'], B: ['p1'] } };
const HINT = { 4: ' Xóa hàng gạch cũ để đào tới rương.', 5: ' Để trống đúng cột bác dặn thì được khối dài.', 6: ' Đúng cả ba việc thì được khối vàng.' };
const LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], TURN = ['ArrowUp', 'KeyW'], DOWN = ['ArrowDown', 'KeyS'];

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, cards = [], theme = '', guest = false } = {}) {
  const row = S.LEVELS[level - 1], R = S.RULES[level], ruins = theme === 'ruins', fresh = (list, k) => pickFresh(list.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id);
  const steps = [...(first ? [{ trial: true, ids: TRIAL[level][grade >= 8 ? 'B' : 'A'] }] : []), ...S.planOf(level, grade, fresh)], pool = [...(cards || [])].filter(Boolean).sort(() => rnd() - 0.5), wall = S.newWall(), dig = R.ruin ? S.ruin(wall, rnd) : 0, notesOf = R.ruin ? S.DIG : R.gold ? S.TOWER_FREE : R.rise ? S.RISE_FREE : S.FREE;
  const g = { title: ruins ? '🧱 Rune Blocks' : '🧱 Max the Builder', music: 'blocks', tap: true, directTouch: true, look: ruins ? HOST_FACES.Tobias : HOST_FACES.Max, hostName: ruins ? 'Tobias' : 'Max', theme, guest,
    help: `Đọc lời dặn (phím R: nghe lại) rồi đặt khối: ← → di chuyển, ↑ xoay, ↓ rơi nhanh, Space thả ngay${R.box ? ', C cất vào hộp' : ''}. Trên màn hình: kéo khối, chạm để xoay, vuốt xuống để thả. Đúng ${S.NEED}/${S.ROUNDS} lời dặn và ${dig ? 'mở được rương' : `xây ${R.rows} hàng`} là xong công trình.${HINT[level] || ''}`,
    levelRow: row, level, rules: R, wall, board: wall.b, queue: [], piece: null, box: null, swapped: false, phase: 'play', order: null, at: 0, n: 0, right: 0, parts: [], score: 0, lines: 0, rows: 0, need: dig || R.rows, best: 0, broken: 0, cranes: 0, lifting: 0, took: null,
    free: first ? 2 : 3, note: notesOf[0], quiet: 0, timer: 0, landed: null, held: null, shown: null, calm: 0, line: '', words: [], word: null, wordT: 0, known: [], asked: [], gap: null, choice: null, left: 0, wrap: false, gain: 0, bonus: 0, extra: 0, endT: 0, over: false, helper,
    scene: null, scenes: [], later: [], cat: null, catHome: false, mole: false, opened: false, early: false, sunk: false, met: false, woken: false, craneLine: S.CRANE[0], fell: 0, golden: 0, gifts: 0, golds: 0, asking: false, waiting: false };
  const back = new Again(2), seen = [], tried = [], most = R.cranes || S.CRANES; let made = 1, das = { code: '', t: 0 }, press = null, drag = null, eaten = false, notes = 0;
  // ---- the pieces
  const fill = () => { while (g.queue.length < 9) { g.queue.push(...S.bagOf(made, R.stones, rnd)); made += 7; } };
  const take = (p = null) => {
    fill(); g.piece = S.pieceAt(p || g.queue.shift()); fill(); g.timer = 0; drag = null; if (BL.fits(wall.b, g.piece)) return;
    if (g.cranes >= most) { if (g.wrap) { if (dig) g.opened = true; else g.rows = g.need; g.helped = true; } finish(!g.wrap); return; }      // too high for the third time; with every order done Max lays the last rows himself
    g.took = [...wall.b]; g.cranes += 1; S.lift(wall); g.lifting = LIFT_TIME; const keep = g.line; g.craneLine = S.CRANE[g.cranes >= most ? 1 : 0]; say(g, g.craneLine); g.note = g.craneLine; if (g.order) g.line = keep;
  };
  const speed = () => Math.max(R.floor, R.fall - g.rows * 0.012) * (helper ? 1.3 : 1) * (g.order ? 1.45 : 1);      // slower while an order runs: it is about reading, not about speed
  const land = () => {
    const p = g.piece, chest = dig && S.chestAt(wall) >= 0, was = dig ? S.oldRows(wall) : 0, ev = { type: 'land', no: p.no, v: S.look(wall, p), wall: { b: [...wall.b], own: [...wall.own] } }, res = S.settle(wall, p); let word = null;
    g.landed = { ...res, p, cells: ev.v.cells, id: (g.landed ? g.landed.id : 0) + 1 }; g.rows += res.rows; g.lines = g.rows; if (g.order && g.order.q.rise && ev.v.cells.some((q) => g.order.q.rise.includes(q[0]))) g.order.covered = true; if (g.cat && ev.v.cells.some((q) => q[0] === g.cat.x || q[0] === g.cat.x + 1)) g.cat.up = g.woken = true;
    if (dig && res.rows) { if (chest && S.chestAt(wall) < 0) found(); for (let i = was - S.oldRows(wall); i < res.rows; i++) knock(0); } if (p.gift && res.rows > R.rise) g.gifts += 1; if (p.gold && res.rows > 2) g.golds += 1; g.broken += res.broken; g.best = Math.max(g.best, res.rows); g.score += BL.LINE_SCORE[Math.min(4, res.rows)] + 5; g.swapped = false; g.fell = res.rows ? 0.45 : 0;
    if (res.rows && pool.length) { word = pool.find((c) => !g.words.includes(c)) || pool[g.rows % pool.length]; if (!g.words.includes(word)) g.words.push(word); g.word = word; g.wordT = 4; }      // a word for every row, as always
    const said = g.order ? g.order.watch.tell(ev) : null; take(); if (g.over) return;
    if (said) { conclude(said); return; } if (word && !g.lifting) { const keep = g.line; say(g, word.word, 0.8); g.line = keep; }
    if (g.wrap && ready()) { if (!g.scenes.length && !treat()) finish(); return; } if (g.wrap) g.note = left(); else if (!g.order) { g.free -= 1; if (g.free <= 0) { if (g.scenes.length) g.waiting = true; else begin(); } }
  };
  const swap = () => {
    if (!R.box || g.swapped) return false; const p = g.piece, out = g.box; g.box = { k: p.k, no: p.no, stone: p.stone, ...S.extras(p) }; g.held = { id: (g.held ? g.held.id : 0) + 1, k: p.k }; take(out); g.swapped = true; if (g.over) return true;
    const said = g.order ? g.order.watch.tell({ type: 'hold', no: p.no }) : null; if (said) conclude(said); return true;
  };
  // ---- the orders
  const seeing = () => { fill(); return { ...wall, win: [{ k: g.piece.k, no: g.piece.no, stone: g.piece.stone }, ...g.queue].slice(0, S.WIN), box: g.box }; };
  // calm: a child who drops pieces fast must not throw one away in the second in which a new order comes
  const begin = () => {
    const once = g.wrap || (steps[g.at] && steps[g.at].trial) ? null : g.pending || back.due(g.n); g.pending = null; const step = once ? { extra: true, ids: [once.idea], id: once.id } : steps[g.at]; if (!step) { wrapUp(); return; }
    const used = (l) => [0, 1, 2].flatMap((k) => l.filter((x) => (seen.includes(x) ? 2 : level > 3 && tried.includes(x) ? 1 : 0) === k)), q = S.makeOrder({ ids: once ? [once.idea, ...steps[steps.length - 1].ids] : used(step.ids), e: seeing(), grade, rnd, easy: !!step.trial }); if (!q) { g.free = 1; g.pending = once; return; } if (!once) g.at += 1; (step.trial ? tried : seen).push(q.id);
    if (q.cat >= 0) { g.cat = { x: q.cat, up: false }; g.met = true; later('cat', 2, S.CAT[g.catHome ? 1 : 0], { end: () => { g.catHome = false; open(q, step); } }); return; } if (q.who === 'mole' && !g.mole) { g.mole = true; later('mole', 3.2, S.MOLE, { end: () => open(q, step) }); return; } open(q, step);
  };
  const open = (q, step) => {
    g.order = { q, step, watch: new S.Watch(q), covered: false }; g.quiet = readIn(q.text) + 2; g.calm = 1; das.code = ''; press = null; drag = null; say(g, q.text);
  };
  const conclude = (v) => {
    const { q, step } = g.order, line = v.void ? S.LOST : v.ok ? S.CHEER[(g.n + g.extra) % S.CHEER.length] : v.line; g.gain = 0;
    if (v.void) { if (step.extra) g.pending = { idea: step.ids[0], id: step.id }; else g.at -= 1; }
    else if (step.extra) { g.extra += 1; if (v.ok) { back.mended(step.id); g.gain = 50; const i = g.parts.indexOf('wrong'); if (i >= 0) g.parts[i] = 'mended'; } }
    else if (!step.trial) { g.n += 1; g.parts.push(v.ok ? 'right' : 'wrong'); if (v.ok) { g.right += 1; g.gain = 100; } else back.missed(g.n, q.id, q.id); }
    g.shown = { ok: !!v.ok, again: !!v.void, line, mark: v.mark || '', col: v.col === undefined ? -1 : v.col, q, step, ...hold(v.ok ? 1.3 : 3, line) }; say(g, line, 0.85);
  };
  const after = () => {
    const { step, q, ok, again: lost } = g.shown, { covered } = g.order; g.shown = null; g.order = null; g.gain = 0; g.calm = Math.max(g.calm, 0.15); notes += 1; const talk = g.opened ? S.FREE : notesOf; g.note = talk[notes % talk.length]; g.line = g.note; if (level > 3 && !lost) happens(q, ok, covered);
    if (g.at >= steps.length) { g.pending = g.pending || back.due(g.n); if (!g.pending) { wrapUp(); return; } }
    g.free = R.free + (ok && R.gold && q.rise ? 1 : 0); if (!lost && !step.extra && !step.trial && (g.n === 2 || g.n === 4)) { if (g.scenes.length) g.asking = true; else ask(); }
  };
  /** All orders are done: the building is ready as soon as its rows are there. */
  const wrapUp = () => { g.wrap = true; if (g.scenes.length) return; if (g.right < S.NEED || (ready() && !treat())) finish(); else { g.note = ready() ? S.TREAT[g.piece.gold ? 1 : g.piece.gift && g.queue[0].gift ? 2 : 0] : left(); say(g, g.note); } };
  /** The present for the last order is still in the crane or comes next: the child may use it before the building is ready. */
  const treat = () => [g.piece, g.queue[0]].some((p) => p && (p.gold || p.gift));
  const ready = () => (dig ? g.opened : g.rows >= g.need), left = () => (dig ? S.DIG_LAST : S.LAST(g.need - g.rows));
  // ---- what happens on levels 4-6
  const later = (kind, dur, line, { begin: first = null, end = null, quiet = false } = {}) => { g.scenes.push({ kind, dur, line, first, end, quiet, t: 0 }); };
  const long = (gold) => { made += 1; return { k: 0, no: made + 1000, stone: -1, gift: true, ...(gold ? { gold: true } : {}) }; };
  const found = () => { if (g.opened) return; g.opened = true; g.early = g.n < S.ROUNDS - 1; g.bonus += 100; later('chest', 2.4, S.FOUND); };
  /** An old row breaks (level 4): by: 0 a full row did it, 1 Max's hammer after an order. */
  const knock = (by) => { if (!g.opened) later('hammer', by ? 1.3 : 0.8, S.HAMMER[by], { quiet: !by, begin: (s) => { s.by = by; s.was = [...wall.b]; s.hit = S.hammer(wall); if (!s.hit) { s.t = s.dur; return; } g.knocked = (g.knocked || 0) + 1; if (S.chestAt(wall) < 0) found(); if (!BL.fits(wall.b, g.piece)) take(g.piece); } }); };
  /** After an order: the cat goes home, the ground comes up, the next piece turns to gold, the cellar. */
  const happens = (q, ok, covered) => {
    if (g.cat) { g.note = S.CAT_UP[ok ? 1 : 0]; g.line = g.note; g.cat = null; g.catHome = true; }
    if (dig && ok) knock(1);
    if (q.rise) { const way = !covered, gold = ok && !!R.gold; later('rise', 2.1, way ? S.DROP[q.rise.length > 1 ? 1 : 0] : S.BLOCKED, { begin: (s) => { const p = g.piece; s.cols = q.rise; s.open = way; s.hold = { k: p.k, no: p.no, stone: p.stone, ...S.extras(p) }; s.out = S.rise(wall, q.rise, way, way ? R.rise : S.RISE); }, end: (s) => { g.queue.unshift(...(way ? q.rise.map((_, i) => long(gold && !i)) : []), s.hold); g.golden += gold && way ? 1 : 0; take(); g.note = s.line; g.line = s.line; } }); }
    if (ok && R.gold && !(q.rise && !covered)) { g.golden += 1; g.piece.gold = true; if (g.golden === 1) later('gold', 1.6, S.GOLDEN); else { g.note = S.GOLDEN; g.line = g.note; } }
    if (R.gold && g.n === 3 && !g.sunk) { g.sunk = true; later('sink', 2.6, S.CELLAR, { begin: (s) => { s.gone = S.sink(wall); } }); }
  };
  /** One scene after the other; says whether the board has to wait. */
  const act2 = (dt) => {
    if (!g.scene && g.fell > 0) { g.fell -= dt; return true; }
    if (!g.scene) { g.scene = g.scenes.shift() || null; if (!g.scene) return false; das.code = ''; press = null; drag = null; if (g.scene.first) g.scene.first(g.scene); if (!g.scene.quiet) { const keep = g.line; say(g, g.scene.line, 0.95); if (g.order) g.line = keep; else if (!['hammer', 'mole'].includes(g.scene.kind)) g.note = g.scene.line; } }
    g.scene.t += dt; if (g.scene.t < g.scene.dur) return true; const s = g.scene; g.scene = null; if (s.end) s.end(s); if (g.over) return true; if (g.wrap && !g.scenes.length && !g.order) { wrapUp(); if (g.over) return true; }
    if (g.scenes.length) return true; if (g.waiting) { g.waiting = false; if (!g.order && !g.wrap) begin(); } else if (g.asking) { g.asking = false; ask(); } else if (!g.order && !g.lifting) for (const code of g.later) act(code); g.later = []; return true;
  };
  const finish = (tired = false) => { g.phase = 'over'; g.over = true; g.tired = tired; g.order = null; g.shown = null; g.result = outcome(); };
  const outcome = () => { const goal = g.right >= S.NEED && ready() && !g.tired, own = !helper && (level > 3 || !g.cranes); return { goal, clean: g.right === S.ROUNDS, skill: own && [true, g.best >= 2, g.broken >= 3, g.early && g.met && !g.woken, g.gifts > 0, g.golds > 3][level - 1], helper }; };
  // ---- the shelf: a sentence with a gap about a word of this visit; the right word lets the child choose the next piece
  const ask = () => { const q = S.makeGap(g.words, cards, g.asked, rnd); if (!q) return; g.gap = q; g.asked.push(q.card.id); g.phase = 'gap'; g.left = GAP_TIME; g.calm = 0.5; g.picked = -1; say(g, S.ASK); };
  const fits = (i) => { if (i < 0 || g.picked >= 0) return; g.picked = i; const ok = i === g.gap.a, line = ok ? S.CHOOSE : `The word is "${g.gap.card.word}".`; if (ok) { g.known.push(g.gap.card.id); g.gain = 30; g.bonus += 30; } g.shown = { gap: true, ok, line, mark: '', ...hold(ok ? 1.2 : 2.6, line) }; say(g, line, 0.85); };
  const choose = (i) => { if (i < 0) return; g.queue.unshift({ k: g.choice[i], no: made + 1000, stone: -1 }); made += 1; g.phase = 'play'; g.choice = null; g.note = 'Here it comes!'; g.quiet = 0; g.calm = 0.3; };
  // ---- hands
  const move = (dx, dy = 0, dr = 0) => { const q = BL.shift(wall.b, g.piece, dx, dy, dr), ok = q !== g.piece; g.piece = q; return ok; };
  const fall = (soft) => { if (move(0, 1)) { g.timer = 0; if (soft) g.score += 1; return true; } return false; };
  const plunge = () => { g.piece = BL.drop(wall.b, g.piece); g.score += 2; land(); };
  const still = () => g.over || g.lifting > 0 || g.phase !== 'play' || !!g.scene || g.scenes.length > 0;
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the card of Max, then the bubble over the yard
  g.whyLine = () => {
    const q = g.order && g.order.q, sh = g.shown; if (g.phase === 'gap') return g.picked >= 0 ? g.gap.text.replace('___', g.gap.card.word) : g.gap.text; if (g.phase === 'choose') return S.CHOOSE;
    return [sh && !sh.gap ? sh.line : g.lifting > 0 ? g.craneLine : g.scene && !g.scene.quiet ? g.scene.line : '', q ? q.text : g.note];      // the verdict lies over the bubble of the crane
  };
  g.dug = () => (g.opened ? g.need : g.need - S.oldRows(wall));
  g.info = () => `✔ ${g.right}/${S.ROUNDS} · ${dig ? `Tường cũ ${g.dug()}/${g.need}` : `Hàng ${Math.min(g.rows, g.need)}/${g.need}`} · ${g.score}đ`;
  const act = (code) => {
    if (LEFT.includes(code)) move(-1); else if (RIGHT.includes(code)) move(1); else if (TURN.includes(code)) move(0, 0, 1); else if (DOWN.includes(code)) { if (!fall(true)) { land(); return; } }
    else if (code === 'Space') { plunge(); return; } else if (code === 'KeyC' || code === 'ShiftLeft') { swap(); return; } else return; g.quiet = 0;
  };
  g.key = (code) => {
    if (g.over || skip(g)) return; if (g.phase === 'gap') { fits(pickIndex(code, 3)); return; } if (g.phase === 'choose') { choose(pickIndex(code, 3)); return; } if (still()) { if ((g.scene || g.scenes.length) && g.later.length < 6 && [...LEFT, ...RIGHT, ...TURN].includes(code)) g.later.push(code); return; }
    if (LEFT.includes(code) || RIGHT.includes(code)) das = { code, t: 0 }; act(code);
  };
  const padAt = (x, y) => PADS.find((b) => inBox(x, y, b)), inWell = (x, y) => x >= WELL.x - 12 && x <= WELL.x + WELL.w + 12 && y >= WELL.y - 10;
  g.click = (x, y) => {
    if (eaten) { eaten = false; return; } if (g.over) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return;
    if (g.phase === 'gap') { fits(ANSWERS.findIndex((b) => inBox(x, y, b))); return; } if (g.phase === 'choose') { choose(CHOICES.findIndex((b) => inBox(x, y, b))); return; } if (still()) return;
    const b = padAt(x, y); if (b) act(b.code); else if (R.box && inBox(x, y, BOX)) act('KeyC'); else if (inWell(x, y)) act('ArrowUp');
  };
  // a finger (or the mouse): a pad repeats while it is held; in the well the piece follows the finger, a short touch turns it, a pull down drops it
  g.down = (x, y) => {
    eaten = false; drag = null; press = null; if (g.shown || g.calm > 0 || still()) return; const b = padAt(x, y); if (b) { eaten = true; act(b.code); if (b.code === 'ArrowLeft' || b.code === 'ArrowRight') press = { b, t: 0 }; return; }
    if (inWell(x, y)) drag = { x, y, from: g.piece.x, no: g.piece.no, moved: false };
  };
  g.drag = (x, y) => {
    if (press && !inBox(x, y, press.b)) press = null; if (!drag || drag.no !== g.piece.no || g.shown || still()) return; const want = Math.round((x - drag.x) / WELL.cs), at = g.piece.x - drag.from; if (Math.abs(x - drag.x) > 9 || Math.abs(y - drag.y) > 12) drag.moved = true;
    for (let d = want - at; d; d -= Math.sign(d)) if (!move(Math.sign(d))) break; else g.quiet = 0;
  };
  g.up = (x, y) => { press = null; const d = drag; drag = null; if (!d || !d.moved) return; eaten = true; if (d.no === g.piece.no && !g.shown && !still() && y - d.y > 58 && y - d.y > Math.abs(x - d.x) * 1.3) act('Space'); };
  // ---- the clock
  const repeat = (dt, keys) => {
    const code = press ? press.b.code : keys && (LEFT.find((k) => keys.has(k)) || RIGHT.find((k) => keys.has(k))) || ''; if (!code) { das.code = ''; return; } if (press) { press.t += dt; if (press.t < REPEAT) return; press.t -= EVERY; act(code); return; }
    if (das.code !== code) return; das.t += dt; while (das.t >= REPEAT) { das.t -= EVERY; act(code); }      // only a key that was pressed for THIS piece or order goes on by itself
  };
  g.update = (dt, keys) => {
    rest(g, dt); g.wordT = Math.max(0, g.wordT - dt); if (g.over) { g.endT += dt; return; } if (!g.piece) take();
    if (g.lifting > 0) { g.lifting = Math.max(0, g.lifting - dt); return; }
    if (g.shown) { if (!wane(g, dt)) return; if (!g.shown.gap) { after(); return; } const ok = g.shown.ok; g.shown = null; g.gain = 0; if (ok) { g.phase = 'choose'; g.left = GAP_TIME; g.choice = [0, 1, 2, 3, 4, 5, 6].map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]); } else g.phase = 'play'; return; }
    if ((g.scene || g.scenes.length) && act2(dt)) return;
    if (g.phase !== 'play') { g.left -= dt; if (g.left <= 0) { g.phase = 'play'; g.choice = null; } return; }
    if (g.calm > 0) return; repeat(dt, keys); if (g.quiet > 0) { g.quiet -= dt; return; } if (g.shown || still()) return;
    const soft = !!keys && DOWN.some((k) => keys.has(k)), step = soft ? Math.min(speed(), 0.045) : speed(); g.timer += dt; if (g.timer < step) return;
    if (!fall(soft) && g.timer >= Math.max(step, REST)) land();
  };
  const result = () => { const words = g.words.filter((c) => !g.known.includes(c.id)), pts = g.score + g.right * 100 + g.parts.filter((x) => x === 'mended').length * 50 + g.bonus;
    return { id: 'blocks', score: g.score, ...g.result, pts, seen: [...new Set(seen)], miss: back.miss, words, study: 'reading', right: g.right, asked: S.ROUNDS, text: `${ruins ? 'Rune Blocks' : 'Max the Builder'}: ${g.right} of ${S.ROUNDS} orders and ${g.rows} rows!` }; };
  g.done = () => { if (!g.over) return null; if (!g.result) { g.result = { goal: false, clean: false, skill: false, helper }; return result(); } return g.endT > 3 ? result() : null; };
  take(); g.ready = ready; const art = boardArt(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaArt[level - 1](c, t, ruins);
  return g;
}

/** The level map: the building yard, in the Village or among the old temples. */
export const MAP = { title: '🧱 Max the Builder', look: HOST_FACES.Max, faceOf: (theme) => (theme === 'ruins' ? { name: 'Tobias', look: HOST_FACES.Tobias } : { name: 'Max', look: HOST_FACES.Max }), music: 'blocks', scene: mapScene };
