// The frame round every board (25/12, turn 155): ui/arcade.js (Escape asks first, the end card waits for OK, a broken board gives the gold back, the
// folded help), ui/levels.js (points in words, what is still missing) and the parts of main.js that belong to it (errors kept for the father, the
// sharpness of the picture, the frame that never stops). node --test tests/game_frame.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Arcade } from '../src/ui/arcade.js';
import * as UI from '../src/ui/levels.js';
import * as N from '../src/core/notes.js';
import * as R from '../src/core/review.js';
import * as W from '../src/core/weekly.js';
import { DEEP, DEEP_IDS } from '../src/core/deep/index.js';
import { BOARDS } from '../src/ui/deep/index.js';
import { PRIZES } from '../src/core/landgames.js';
import { pyramidGame } from '../src/ui/pyramid.js';
import { fakeCanvas, prng } from './deep_help.mjs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').replace(/\r/g, '');
/** A piece of main.js by itself: from the first text up to the second. */
const cut = (from, to) => { const a = main.indexOf(from), b = main.indexOf(to, a); assert.ok(a > 0 && b > a, `${from} … ${to}`); return main.slice(a, b); };

/** A page that has only what the frame touches. */
function page() {
  const made = new Map(), el = () => { const has = new Set(), ears = {}, kids = new Map(); return { has, ears, style: { setProperty() {} }, textContent: '', innerHTML: '', offsetHeight: 40, classList: { add: (c) => has.add(c), remove: (c) => has.delete(c), toggle: (c, on = !has.has(c)) => (on ? has.add(c) : has.delete(c)), contains: (c) => has.has(c) },
    addEventListener: (k, f) => { ears[k] = f; }, appendChild(x) { this.text = x.textContent; }, blur() { this.blurred = true; }, getContext: () => fakeCanvas().ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 560, height: 560 }), querySelector: (s) => { if (!kids.has(s)) kids.set(s, el()); made.set(s, kids.get(s)); return kids.get(s); } }; };
  return { made, doc: { head: el(), body: el(), createElement: el, createTextNode: (t) => ({ textContent: t }) } };
}
/** The real frame on that page. log: what onFinish was told; at: the clock, in seconds. */
function board() {
  const p = page(), was = globalThis.document, log = []; globalThis.document = p.doc; let a; try { a = new Arcade((g, r, e) => log.push([r, e])); } finally { globalThis.document = was; }
  const o = { a, log, at: 100, q: (s) => p.made.get(s), press: (s) => p.made.get(s).ears.click({}), step: (sec, dt = 0.1) => { for (let t = 0; t < sec - 1e-9 && a.open; t += dt) { o.at += dt; a.update(dt); } } }; a.now = () => o.at; a.holdMax = 25; globalThis.document = p.doc; const start = a.start.bind(a); a.start = (g) => { globalThis.document = p.doc; try { start(g); } finally { globalThis.document = was; } }; const cover = a.cover.bind(a); a.cover = (k) => { globalThis.document = p.doc; try { cover(k); } finally { globalThis.document = was; } }; globalThis.document = was; return o;
}
const game = (o = {}) => { const g = { title: 'Test', music: '', help: 'How to play.', level: 2, n: 0, keys: [], over: false, endT: 0, info: () => '1/8', update(dt) { g.n += 1; if (g.over) g.endT += dt; }, draw() {}, key(c) { g.keys.push(c); }, click() { g.keys.push('tap'); }, done: () => (g.over && g.endT > 3 ? { id: 'x', score: 7 } : null), ...o }; return g; };
const quiet = (run) => { const was = console.error; console.error = () => {}; try { return run(); } finally { console.error = was; } };
const asks = (b) => b.a.veil === 'ask' && !b.q('#arcveil').has.has('hidden');

test('frame: a board that breaks anywhere closes, tells the error and never throws', () => {
  for (const where of ['update', 'draw', 'info', 'done']) quiet(() => {
    const b = board(), seen = []; b.a.onError = (e, g) => seen.push([e.message, g.title]); const g = game({ [where]: () => { throw new Error('bad ' + where); } }); b.a.start(g); b.a.update(0.1); assert.equal(b.a.open, false, where); assert.equal(b.log.length, 1); assert.equal(b.log[0][0], null); assert.equal(b.log[0][1].message, 'bad ' + where); assert.deepEqual(seen, [['bad ' + where, 'Test']]); b.a.update(0.1); assert.equal(b.log.length, 1);
  });
  quiet(() => { const b = board(); b.a.start(game({ level: 0, over: true, done: () => { throw new Error('q'); } })); b.a.key('Escape'); assert.equal(b.log[0][1].message, 'q', 'done() breaks while she leaves'); });
  quiet(() => { const b = board(), seen = []; b.a.onError = (e) => seen.push(e.message); b.a.onFinish = () => { throw new Error('after'); }; b.a.start(game({ level: 0, done: () => ({ score: 1 }), dispose: () => { throw new Error('sweep'); } })); b.a.update(0.1); assert.deepEqual(seen, ['sweep', 'after']); assert.equal(b.a.open, false); });
  const b = board(); b.a.start(game({ level: 0 })); b.a.key('Escape'); assert.deepEqual(b.log, [[null, null]], 'leaving by choice is not an error');
});

test('frame: a board that breaks behind its end card still gives the result; one that breaks at a key can be left', () => {
  quiet(() => { const b = board(), g = game(); b.a.start(g); b.step(6); g.over = true; b.step(3.2); assert.ok(b.a.held); g.draw = () => { throw new Error('late'); }; b.a.update(0.1); assert.ok(!b.a.open); assert.equal(b.log.length, 1); assert.equal(b.log[0][0].score, 7); assert.equal(b.log[0][1], null, 'no gold back: she has her stars'); });
  const b = board(), g = game({ key: () => { throw new Error('k'); }, click: () => { throw new Error('c'); } }); b.a.start(g); b.step(6); assert.throws(() => b.a.key('Digit1'), /k/); assert.throws(() => b.a.click(5, 5), /c/); b.step(1); assert.ok(b.a.open); b.a.key('Escape'); b.at += 1; b.a.key('Escape'); assert.deepEqual(b.log, [[null, null]]);
});
test('frame: Escape in a level asks first; nothing moves behind the question; Enter plays on, a second Escape leaves', () => {
  const b = board(), g = game(); b.a.start(g); b.step(6); b.a.key('Escape'); assert.ok(asks(b) && b.a.open); assert.ok(b.q('#arcveil').querySelector('p').innerHTML.includes('Con muốn nghỉ à?') && b.q('#arcveil').querySelector('p').innerHTML.includes('Màn này sẽ phải chơi lại từ đầu.'));
  const n = g.n; b.step(3); assert.equal(g.n, n, 'the board stands still'); b.a.key('ArrowLeft'); b.a.key('Digit1'); b.a.click(5, 5); assert.deepEqual(g.keys, [], 'and hears nothing'); assert.ok(asks(b));
  b.a.key('Enter'); assert.ok(!b.a.veil && b.q('#arcveil').has.has('hidden')); assert.deepEqual(g.keys, [], 'the Enter is not for the game'); b.step(1); assert.ok(g.n > n);
  b.a.key('Escape'); b.a.key('Escape'); assert.ok(b.a.open, 'a double press does not leave'); b.at += 0.5; b.a.key('Escape'); assert.ok(b.a.open); b.at += 0.2; b.a.key('Escape'); assert.ok(!b.a.open); assert.deepEqual(b.log, [[null, null]]);
  // with the mouse or a finger: the button at the top asks too, the two buttons answer
  const c = board(), h = game(); c.a.start(h); c.step(6); c.press('#arcquit'); assert.ok(asks(c) && c.q('#arcquit').blurred, 'the button gives the keys back'); c.press('#arcveil .go'); assert.ok(!c.a.veil && c.a.open); c.press('#arcquit'); c.press('#arcquit'); assert.ok(asks(c) && c.a.open, 'a double click at the top is not an answer'); c.press('#arcveil .off'); assert.ok(!c.a.open); assert.equal(c.log.length, 1);
});
test('frame: the first Escape closes only the card of the idea', () => {
  const row = DEEP.cafe.LEVELS[3], b = board(), g = UI.withLevel(BOARDS.cafe.deepGame(prng(1), { level: 4, grade: 6, st: null, cards: [] }), 'cafe', { level: 4, rows: DEEP.cafe.LEVELS, st: { pts: [], stars: [] }, first: true }); assert.ok(row && g.card.open);
  b.a.start(g); b.step(0.3); b.a.key('Escape'); assert.ok(b.a.open && !g.card.open && !b.a.veil); b.step(0.3); b.a.key('Escape'); assert.ok(asks(b), 'and the second one asks, also in the first seconds'); assert.equal(b.log.length, 0);
});
test('frame: what stays as it was: a map, a game without levels, the first seconds, a game that is over, the pyramid', () => {
  const st = { top: 3, stars: [3, 1, 0], got: [7, 1, 0], pts: [130, 75, 0] };
  for (const g of [UI.levelMap(DEEP.shroom.LEVELS.slice(0, 3), st), game({ level: undefined }), pyramidGame(prng(2), 6, null, false)]) { const b = board(); b.a.start(g); b.step(8); b.a.key('Escape'); assert.ok(!b.a.open, g.title); assert.equal(b.log.length, 1); }
  { const b = board(); b.a.start(game()); b.step(2); b.a.key('Escape'); assert.deepEqual(b.log, [[null, null]]); }
  { const b = board(), g = game(); b.a.start(g); b.step(9); g.over = true; b.step(1); b.a.key('Escape'); assert.equal(b.log[0][0].score, 7, 'the result is kept'); }
  { const b = board(), g = game({ done: () => null }); b.a.start(g); b.step(9); g.endT = 0.5; g.hold = 2; b.a.key('Escape'); assert.ok(asks(b)); assert.deepEqual([g.endT, g.hold], [0.5, 2], 'the try to leave changes nothing in the game'); }
});

test('frame: the end card waits for OK, 25 seconds at most', () => {
  const ended = (o) => { const b = board(), g = game(o); b.a.start(g); b.step(6); g.over = true; b.step(3.2); return [b, g]; };
  for (const [what, end] of [['Enter', (b) => b.a.key('Enter')], ['Space', (b) => b.a.key('Space')], ['a tap', (b) => b.a.click(200, 300)], ['the OK button', (b) => b.press('#arcok')], ['Escape', (b) => b.a.key('Escape')]]) {
    const [b] = ended(); assert.ok(b.a.open && b.a.held, what); assert.ok(!b.q('#arcfoot').has.has('end')); if (what !== 'Escape') { b.a.key('Enter'); b.step(0.3); assert.ok(b.a.open, 'a press that belonged to the game does not close it'); } b.step(1.2); assert.ok(b.q('#arcfoot').has.has('end'), 'the green button is there'); b.step(8); assert.ok(b.a.open); end(b); b.step(0.1); assert.ok(!b.a.open, what); assert.equal(b.log[0][0].score, 7); assert.equal(b.log.length, 1);
  }
  { const [b] = ended(); b.step(23); assert.ok(b.a.open); b.step(3); assert.ok(!b.a.open, 'alone after 25 s'); }
  { const [b] = ended(); for (let i = 0; i < 9; i++) { b.at += 3; b.a.update(0.25); } assert.ok(!b.a.open, 'real time, also on a slow machine'); }
  { const [b] = ended({ hear() {} }); b.step(2); b.a.click(500, 30); b.step(0.2); assert.ok(b.a.open, 'the loudspeaker only speaks'); b.a.key('KeyR'); b.step(0.2); assert.ok(b.a.open); }
  { const b = board(); b.a.start(game({ level: undefined, over: true })); b.step(3.2); assert.ok(!b.a.open, 'a game without levels closes as before'); }
});
test('frame: a child who presses Enter again and again still sees the end card for a second', () => {
  for (const dt of [1 / 60, 0.05, 0.25]) { const b = board(), g = game(); b.a.start(g); b.step(6, dt); g.over = true; let shown = 0; for (let i = 0; i < 600 && b.a.open; i++) { b.a.key('Enter'); b.at += dt; b.a.update(dt); if (b.a.held) shown += dt; } assert.ok(!b.a.open); assert.ok(shown >= 0.9, `${dt}: ${shown}`); assert.equal(b.log[0][0].score, 7); }
});
test('frame: a child who ended the game herself is not asked twice, and an open book keeps the end card', () => {
  { const b = board(), g = game({ key: () => { if (g.over) g.endT = 99; } }); b.a.start(g); b.step(6); g.over = true; b.step(2); b.a.key('Enter'); b.a.update(0.1); assert.ok(!b.a.open, 'Enter on the card of the game itself'); }
  { let part = 0; const b = board(), g = game({ key: () => { if (g.over) part = 3; }, done: () => (part === 3 ? { score: 5 } : null) }); b.a.start(g); b.step(6); g.over = true; b.step(8); assert.ok(b.a.open && !b.a.held); b.a.key('Enter'); b.a.update(0.1); assert.ok(!b.a.open, 'the OK of the Kart Race'); }
  { const b = board(), g = game({ reading: -1, update(dt) { if (g.over && g.reading < 0) g.endT += dt; }, click: () => { g.reading = 0; }, key: () => { if (g.reading >= 0) { g.reading = -1; g.endT = 1; } } }); b.a.start(g); b.step(6); g.over = true; b.step(4.5); assert.ok(b.a.held);
    b.a.click(480, 440); b.step(40); assert.ok(b.a.open && b.a.held, 'the Dream Book may be read as long as she likes'); assert.ok(!b.q('#arcfoot').has.has('end')); b.a.key('Enter'); b.a.update(0.1); assert.ok(b.a.open && !b.a.held, 'Enter closed the book, not the board'); b.step(4); assert.ok(b.a.held); b.step(1); b.a.key('Enter'); b.a.update(0.1); assert.ok(!b.a.open); }
});

test('frame: the help is folded after the first visit; the question mark opens it and the board waits', () => {
  const b = board(), text = `Bấm phím 1–6. ${'Đúng 6/8 trở lên lần đầu: nhận một món đồ trang trí cho nhà.'}`, g = game({ foldHelp: true, noPrize: true, help: text }); b.a.start(g); assert.ok(b.q('#arcfoot').has.has('fold')); assert.equal(b.q('#archelp').textContent, 'Bấm phím 1–6.'); b.step(1);
  b.press('#arcmore'); const n = g.n; b.step(5); assert.equal(g.n, n); assert.ok(b.q('#arcveil').has.has('how')); assert.equal(b.q('#arcveil').querySelector('p').text, 'Bấm phím 1–6.'); b.a.key('Escape'); assert.ok(b.a.open && !b.a.veil, 'Escape closes the help, not the game'); g.help = 'Now draw.'; b.step(0.1); assert.equal(b.q('#archelp').textContent, 'Now draw.');
  const c = board(); c.a.start(game({ help: text })); assert.ok(!c.q('#arcfoot').has.has('fold')); assert.equal(c.q('#archelp').textContent, text); c.a.start(game({ level: undefined, foldHelp: true })); assert.ok(!c.q('#arcfoot').has.has('fold'));
  let cuts = 0; for (const id of DEEP_IDS) if (BOARDS[id].deepGame) DEEP[id].LEVELS.forEach((r, i) => { const h = BOARDS[id].deepGame(prng(4), { level: i + 1, grade: 8, st: null, cards: [] }), left = Object.assign(Object.create(Arcade.prototype), { game: { noPrize: true } }).helpOf(h.help); assert.ok(!left.includes('nhận một món đồ') && left.length > 60 && /[.!?)]$/.test(left), left); if (PRIZES[id] && left !== h.help) cuts += 1; }); assert.ok(cuts > 60, String(cuts));
});

test('levels: points are written in words, the talk names the stars that are missing', () => {
  assert.equal(UI.inWords('1/8 · ✔ 0 · 40đ'), '1/8 · ✔ 0 · 40 điểm'); assert.equal(UI.inWords('0/8 ✔ · 12đ · Sách 3/24'), '0/8 ✔ · 12 điểm · Sách 3/24'); assert.equal(UI.inWords('đua 3 vòng · 2 điểm'), 'đua 3 vòng · 2 điểm');
  const row = { goal: 'Đúng 6 trên 8', clean: 'Đúng cả 8', skill: 'Không nghe lại' }; assert.equal(UI.stillMissing(row, 7), ''); assert.equal(UI.stillMissing(row, 1), 'Còn thiếu: Đúng cả 8 · Không nghe lại.'); assert.equal(UI.stillMissing(row, 3), 'Còn thiếu: Không nghe lại.'); assert.equal(UI.stillMissing(row, 0), 'Còn thiếu: Đúng 6 trên 8.'); assert.equal(UI.stillMissing(undefined, 1), '');
  for (const id of DEEP_IDS) for (const r of DEEP[id].LEVELS) assert.ok(UI.stillMissing(r, 1).length <= 100, id);
});
test('main.js: the end of a visit: unit words that went wrong come back in the review, new stars in the week; no EXP', () => {
  const make = (weekly) => new Function('Weekly', 'Playtime', 'Review', 'profile', 'LandGames', 'track', cut('function afterLevel(', 'function hostQuiz(') + '; return afterLevel;')(weekly, { dayKey: () => '2026-12-25' }, R, p, { PRIZES }, (...a) => told.push(a)), told = [], p = { words: { 'g6_u01:school': { box: 3, due: 99999, seen: 4, right: 4, wrong: 0, firstTry: 4, hints: 0, ms: 0, last: 1 } }, stats: { exp: 5 } }, notes = [];
  make({ note: (...a) => notes.push(a) })({ miss: ['g6_u01:school', 'w4', 'g6_u01:school', 7], lost: ['g6_u02:kite', 'g6_u01:school'] }, { newStar: 2 }); assert.deepEqual(Object.keys(p.words).sort(), ['g6_u01:school', 'g6_u02:kite']); assert.deepEqual([p.words['g6_u01:school'].wrong, p.words['g6_u01:school'].box, p.words['g6_u02:kite'].wrong], [1, 0, 1], 'once each'); assert.equal(p.stats.exp, 5); assert.deepEqual(notes[0].slice(1), [{ stars: 2 }, '2026-12-25']);
  make(W)({ score: 3 }, { newStar: 1 }); make(W)({ miss: 'x', lost: null }, null); assert.deepEqual(told, [['star_new', 2], ['star_new', 1]], 'the daily job of a new star hears of it, and only of new stars');      // the real weekly table, with or without a column for the stars
  assert.ok(main.includes("still && !(gap && !lev.goal) ? still : ''")); assert.ok(main.includes('if (error) { const back = g.fee || 0; g.fee = 0; sorry(back); return; }')); assert.ok(/function sorry\(back\) \{\s+profile\.stats\.gold \+= back; save\(\);/.test(main)); assert.ok(main.includes("fishing.onTicketDone = () => track('mini')") && !/onFishCaught[\s\S]{0,700}track\('mini'\)/.test(main.slice(0, main.indexOf('/** Keys 5-8')))); assert.ok(main.includes('!switching && !ui.busy && !(arcade?.game?.directTouch')); assert.ok(main.includes('ui.onHint = () => { if (quest) quest.hint(); }'));
});

test('main.js: the last twenty different errors are kept, whatever the storage does; they travel in the file of the notes', () => {
  const make = (store, game = null) => { const errors = [], w = {}; new Function('localStorage', 'errors', 'where', 'L', 'started', 'arcade', 'out', cut('const ERRORS_KEY', "addEventListener('error'") + '; out.note = noteError; out.saved = savedErrors;')(store, errors, (e) => (e && e.stack ? ' @ ' + String(e.stack).slice(0, 900) : ''), { NAME: 'forest' }, true, { game }, w); return { ...w, errors }; };
  const mem = {}, store = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }, m = make(store, { gameId: 'cafe', level: 4 }); m.note('first', new Error('first')); for (let i = 0; i < 25; i++) m.note('e' + i); m.note('e20'); const l = JSON.parse(mem.eq_errors_v1);
  assert.equal(l.length, 20); assert.equal(m.errors.length, 27, 'the tests see every one'); assert.equal(l[19].msg, 'e20'); assert.equal(new Set(l.map((x) => x.msg)).size, 20); assert.deepEqual(Object.keys(l[0]).sort(), ['at', 'board', 'level', 'map', 'msg', 'stack']); assert.deepEqual([l[0].map, l[0].board, l[0].level], ['forest', 'cafe', 4]);
  for (const bad of ['{', '5', 'null', '[1,null]']) { mem.eq_errors_v1 = bad; m.note('x'); assert.deepEqual(m.saved().map((x) => x.msg), ['x']); } const shut = make({ getItem() { throw 1; }, setItem() { throw 1; } }); shut.note('y'); assert.deepEqual([shut.errors, shut.saved()], [['y'], []]);
  const file = N.parse(N.exportFile([], { build: 'b', errors: l })); assert.equal(file.game.errors.length, 20); assert.equal(file.game.errors[19].msg, 'e20'); assert.equal(N.parse(N.exportFile([], {})).game.errors, undefined); assert.ok(main.includes('errors: savedErrors() })'));
});
test('main.js: an error in one frame does not stop the game; three in a row close the board, then save once and say what to do', () => {
  const log = [], made = []; let open = true; const el = () => { const e = { style: {}, classList: { on: new Set(), add(c) { this.on.add(c); }, remove(c) { this.on.delete(c); } }, querySelector: () => ({}) }; made.push(e); return e; }, arcade = { get open() { return open; }, close: (r, e) => { open = false; log.push('close ' + e.message); } }, out = {};
  new Function('arcade', 'save', 'document', 'noteError', 'console', 'location', 'out', cut('let badFrames = 0', 'function frame()') + '; out.crashed = crashed; out.good = () => { badFrames = 0; if (crashBox) crashBox.classList.add("hidden"); };')(arcade, () => log.push('save'), { createElement: el, body: { appendChild() {} } }, (m) => log.push('note ' + m), { error() {} }, {}, out);
  const e = new Error('oops'); out.crashed(e); out.crashed(e); out.good(); out.crashed(e); assert.deepEqual(log, ['note oops'], 'one line for one message'); out.crashed(e); out.crashed(e); assert.deepEqual(log, ['note oops', 'close oops']); for (let i = 0; i < 9; i++) out.crashed(e); assert.deepEqual(log, ['note oops', 'close oops', 'save']); assert.equal(made.length, 1); assert.ok(/F5/.test(made[0].innerHTML) && /tiến độ đã lưu/.test(made[0].innerHTML)); assert.ok(!made[0].classList.on.has('hidden')); out.good(); assert.ok(made[0].classList.on.has('hidden')); for (let i = 0; i < 4; i++) out.crashed(e); assert.ok(!made[0].classList.on.has('hidden')); assert.equal(log.filter((x) => x === 'save').length, 1);
  assert.ok(/setAnimationLoop\(\(\) => \{ try \{ frame\(\);/.test(main));
});

/** The judge of the sharpness, fed with the frame times of a screen. ms(t, scale): the time of the frame at t. Returns the scale at every second. */
function screen(ms, seconds, { switchAt = -1 } = {}) {
  const o = {}, code = cut('const MIN_SCALE', 'function resize()'); new Function('quality', 'started', 'document', 'renderer', 'resize', 'out', `let switching = false; ${code}; out.judge = adaptResolution; out.get = () => renderScale; out.sw = (v) => { switching = v; };`)('high', true, { hidden: false }, { setPixelRatio() { o.steps = (o.steps || 0) + 1; } }, () => {}, o);
  const line = []; let t = 0, acc = 0, n = 0, worst = 0, next = 1; while (t < seconds) { const d = ms(t, o.get()) / 1000; t += d; acc += d; n += 1; worst = Math.max(worst, d * 1000); o.sw(t > switchAt && t < switchAt + 2); if (acc >= 0.5) { o.judge({ ms: acc / n * 1000, worst }, acc); acc = 0; n = 0; worst = 0; } while (t >= next) { line.push(+o.get().toFixed(2)); next += 1; } } return { line, steps: o.steps || 0, at: (s) => line[Math.min(line.length, s) - 1] };
}
test('main.js: the sharpness comes back at 60 and at 144 Hz, one hitch changes nothing, a weak machine does not go up and down', () => {
  for (const hz of [60, 144]) {
    const f = 1000 / hz, wobble = prng(3), calm = () => f + (wobble() - 0.5) * 0.4; assert.deepEqual([...new Set(screen(calm, 60).line)], [1], hz + ' Hz, quiet');
    assert.equal(screen((t) => (t > 20 && t < 20.4 ? 90 : calm()), 60).steps, 0, 'one hitch of half a second'); assert.equal(screen((t) => (Math.floor(t) % 7 === 0 && t % 1 < 0.1 ? 70 : calm()), 120).steps, 0, 'a short hitch every seven seconds');
    const slow = screen((t) => (t > 20 && t < 28 ? 40 : calm()), 180); assert.ok(slow.at(30) < 0.95, `eight heavy seconds make it coarser: ${slow.at(30)}`); assert.equal(slow.at(170), 1, hz + ' Hz: and it comes back'); assert.ok(slow.steps <= 8, String(slow.steps));
    assert.equal(screen((t) => (t > 20 && t < 25 ? 60 : calm()), 60, { switchAt: 20 }).steps, 0, 'a new region is loaded: not a slow machine');
  }
  // a machine that is too weak at full sharpness and well at 0.9: on a 60 Hz screen it waits for the next picture (33 ms)
  const edge = screen((t, k) => (k > 0.93 ? (Math.floor(t * 60) % 2 ? 33.4 : 16.7) : 16.7), 900); assert.ok(edge.steps <= 8, `no blinking: ${edge.steps} steps in fifteen minutes`); assert.ok(edge.at(890) <= 0.95);
  const weak = screen(() => 45, 60); assert.equal(weak.at(59), 0.8, 'never under 80 %'); assert.equal(weak.steps, 4);
});
test('main.js: a level of graphics the game took by itself is not kept for ever; a chosen one is', () => {
  const first = (m) => new Function('localStorage', cut('function firstQuality()', '/** keep: false') + '; return firstQuality();')({ getItem: (k) => m[k] ?? null }); assert.deepEqual([{}, { 'eq-quality': 'low' }, { 'eq-quality': 'low', 'eq-quality-manual': '1' }, { 'eq-quality': 'high' }, { 'eq-quality': 'medium' }].map(first), ['medium', 'medium', 'low', 'high', 'medium']);
  assert.ok(main.includes("setQuality(quality === 'high' ? 'medium' : 'low', false)")); assert.ok(main.includes("if (keep) localStorage.setItem('eq-quality', quality);")); assert.ok(main.includes('  setQuality(quality, false);'));
});
test('frame: on a phone on its side the board stands beside the words, the buttons before the help', async () => {
  const css = (await import('node:fs')).readFileSync(new URL('../src/ui/arcade.js', import.meta.url), 'utf8').replace(/\r/g, ''), at = css.indexOf('@media (max-height: 520px) and (min-aspect-ratio: 5/4)'); assert.ok(at > css.indexOf('#arcade.low.big'), 'after the rules for a low window, so that it wins');
  const side = css.slice(at, css.indexOf('\n}', at)); assert.match(side, /#arcade, #arcade\.big, #arcade\.slim:not\(\.big\), #arcade\.low, #arcade\.low\.big \{/); assert.match(side, /#arcwhy, #arcade #arcfoot #arcmore \{ order:-1/); assert.match(side, /max-height:calc\(100vh - 6px\)/);
});
