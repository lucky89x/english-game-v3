// Max the Builder with levels (core/deep/blocks.js, ui/deep/blocks.js): node --test tests/game_blocks.test.mjs
// 1 the wall and its stones, 2 the orders, checked by a second reader who gets only the English sentence, the pieces that come and the box, 3 players made of
// rules on the real board, 4 whole visits with keys and with a finger, leaving, the old promises to the browser tests. VISITS=2000 plays the full number.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as BL from '../src/core/blocks.js';
import * as S from '../src/core/deep/blocks.js';
import { deepGame } from '../src/ui/deep/blocks.js';
import { PADS, BOX, ANSWERS, CHOICES, WELL } from '../src/ui/deep/blocks_art.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const W = 10, H = 20, BAND = [6, 8], NAMES = ['light blue', 'yellow', 'purple', 'green', 'red', 'dark blue', 'orange'], C = `(${NAMES.join('|')})`, D = '(left|right)';
// ---------------------------------------------------------------- the second reader: a sentence → who must do what
/** Gives { acts: [{ no | nth + since, box, side, stand, wall, on, stones, touch }], wait: the piece that must not come down before all acts are done }. Written from the English alone. */
function read(text, { win, box }) {
  const cut = (re) => new RegExp('^' + re.replace(/\bC\b/g, C).replace(/\bS\b/g, D) + '\\.$').exec(text), one = (name) => { const all = [...win, ...(box ? [box] : [])].filter((p) => p.k === NAMES.indexOf(name)); assert.equal(all.length, 1, `"the ${name} piece" must be one piece: ${text}`); return all[0].no; };
  const at = (no) => win.findIndex((p) => p.no === no), me = win[0].no, rock = (p) => p.stone >= 0, firstRock = () => win.findIndex(rock), opp = (s) => (s === 'left' ? 'right' : 'left'); let m; const go = (acts, wait = 0) => ({ acts, wait });
  if ((m = cut('Put the C piece on the S and the C piece on the S'))) return go([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), side: m[4] }]);
  if ((m = cut('Put this piece on the S and the next two on the S'))) return go([{ no: me, side: m[1] }, { no: win[1].no, side: m[2] }, { no: win[2].no, side: m[2] }]);
  if ((m = cut('Both the C piece and the C piece go on the S'))) return go([{ no: one(m[1]), side: m[3] }, { no: one(m[2]), side: m[3] }]);
  if ((m = cut('Stand the C piece up on the S'))) return go([{ no: one(m[1]), side: m[2], stand: 'up' }]);
  if ((m = cut('Put the C piece next to the S wall'))) return go([{ no: one(m[1]), wall: m[2] }]);
  if ((m = cut('Put the C piece on the S and the C piece on top of it'))) { assert.ok(at(one(m[1])) < at(one(m[3])), text); return go([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), on: one(m[1]) }]); }
  if ((m = cut('Put the C piece on the S and the piece after it on the S'))) return go([{ no: one(m[1]), side: m[2] }, { no: win[at(one(m[1])) + 1].no, side: m[3] }]);
  if ((m = cut('Put this piece on the S. If the next piece is C, put it there too; otherwise, on the S'))) return go([{ no: me, side: m[1] }, { no: win[1].no, side: NAMES[win[1].k] === m[2] ? m[1] : m[3] }]);
  if ((m = cut('Put the C piece on the S, but the piece before it on the S'))) return go([{ no: win[at(one(m[1])) - 1].no, side: m[3] }, { no: one(m[1]), side: m[2] }]);
  if ((m = cut('The piece that comes after the C one goes on the S. The C one goes on the S'))) { assert.equal(m[1], m[3]); return go([{ no: one(m[1]), side: m[4] }, { no: win[at(one(m[1])) + 1].no, side: m[2] }]); }
  if ((m = cut('Stand the C piece up against the S wall'))) return go([{ no: one(m[1]), stand: 'up', wall: m[2] }]);
  if ((m = cut('The C piece and the C piece go on the S, but the C piece goes on the S'))) return go([{ no: one(m[1]), side: m[3] }, { no: one(m[2]), side: m[3] }, { no: one(m[4]), side: m[5] }]);
  if ((m = cut('Stand the C piece up on the S and lay the C piece flat on the S'))) return go([{ no: one(m[1]), side: m[2], stand: 'up' }, { no: one(m[3]), side: m[4], stand: 'flat' }]);
  if ((m = cut('Put every piece on the S until the C one comes. The C one goes on the S'))) { assert.equal(m[2], m[3]); const n = at(one(m[2])); assert.ok(n >= 1); return go([...win.slice(0, n).map((p) => ({ no: p.no, side: m[1] })), { no: win[n].no, side: m[4] }]); }
  if ((m = cut('Whichever comes first, the C or the C piece, goes S, and the other goes S'))) { const l = [one(m[1]), one(m[2])].sort((a, b) => at(a) - at(b)); return go([{ no: l[0], side: m[3] }, { no: l[1], side: m[4] }]); }
  if ((m = cut('Keep the C piece in the box until the C piece is down'))) return go([{ no: one(m[1]), box: true }, { no: one(m[2]) }], one(m[1]));
  if ((m = cut('Place the C piece before the C piece'))) return go([{ no: one(m[1]) }], one(m[2]));
  if ((m = cut('Place the C piece after the C piece'))) return go([{ no: one(m[2]) }], one(m[1]));
  if ((m = cut('Put this piece in the box and the next one on the S'))) { assert.ok(!box, 'the box must be empty'); return go([{ no: me, box: true }, { nth: 1, since: me, side: m[1] }], me); }
  if ((m = cut('Put this piece in the box. The one that comes out goes on the S'))) return go([{ no: me, box: true }, { no: box.no, side: m[1] }], me);
  if ((m = cut('Take the C piece out of the box and put it on the S'))) { assert.equal(one(m[1]), box.no); return go([{ no: box.no, side: m[2] }]); }
  if ((m = cut('Save this piece for later. Place two other pieces first'))) return go([{ no: me, box: true }, { nth: 1, since: me }, { nth: 2, since: me }], me);
  if ((m = cut("Don't place the C piece until the C piece is down"))) return go([{ no: one(m[2]) }], one(m[1]));
  if ((m = cut('Before you place the C piece, put the C one on the S'))) return go([{ no: one(m[2]), side: m[3] }], one(m[1]));
  if ((m = cut('As soon as the C piece comes, put it in the box. Put the next piece on the S'))) { assert.ok(!box); return go([{ no: one(m[1]), box: true }, { nth: 1, since: one(m[1]), side: m[2] }], one(m[1])); }
  if ((m = cut('Swap this piece for the one in the box and put that one on the S'))) return go([{ no: me, box: true }, { no: box.no, side: m[1] }], me);
  if ((m = cut('The piece in the box has waited long enough. Put it on the S'))) return go([{ no: box.no, side: m[1] }]);
  if ((m = cut('Keep the C piece in the box while you put two other pieces on the S'))) return go([{ no: one(m[1]), box: true }, ...[1, 2].map((nth) => ({ nth, since: one(m[1]), side: m[2] }))], one(m[1]));
  if ((m = cut('Put this piece in the box, the next one on the S and the one after that on the S'))) { assert.ok(!box); return go([{ no: me, box: true }, { nth: 1, since: me, side: m[1] }, { nth: 2, since: me, side: m[2] }], me); }
  if ((m = cut('Put this piece in the box. The one that comes out goes on the S, and the next one goes on the S'))) { assert.ok(box); return go([{ no: me, box: true }, { nth: 1, since: me, side: m[1] }, { nth: 2, since: me, side: m[2] }], me); }
  if ((m = cut('The C piece goes on the S, but only after the C one is down on the S'))) return go([{ no: one(m[3]), side: m[4] }, { no: one(m[1]), side: m[2], after: one(m[3]) }]);
  if ((m = cut('Put the next piece with a stone in it on the S and the piece after it on the S'))) { const i = firstRock(); assert.ok(i >= 1); return go([{ no: win[i].no, side: m[1] }, { no: win[i + 1].no, side: m[2] }]); }
  if ((m = cut('Put the C piece on the side with (more|fewer) stones'))) return go([{ no: one(m[1]), stones: m[2] }]);
  if ((m = cut('Put this piece on top of a stone'))) return go([{ no: me, touch: 'below', kind: [8, 9] }]);
  if ((m = cut('Put this piece down next to a stone'))) return go([{ no: me, touch: 'beside', kind: [8, 9] }]);
  if ((m = cut("This piece must touch a stone that (has already cracked|hasn't cracked yet)"))) return go([{ no: me, touch: 'any', kind: [m[1].startsWith('has ') ? 9 : 8] }]);
  if ((m = cut('Look at this piece and the next one: the one with a stone goes on the S, the other on the S'))) { assert.equal(win.slice(0, 2).filter(rock).length, 1); return go(win.slice(0, 2).map((p) => ({ no: p.no, side: rock(p) ? m[1] : m[2] }))); }
  if ((m = cut('If this piece has a stone, it goes S; otherwise, it goes S. Do the same with the next one'))) return go(win.slice(0, 2).map((p) => ({ no: p.no, side: rock(p) ? m[1] : m[2] })));
  if ((m = cut('Put the next piece that has a stone in it on the S. The piece before it should go on the S'))) { const i = firstRock(); assert.ok(i >= 1); return go([{ no: win[i - 1].no, side: m[2] }, { no: win[i].no, side: m[1] }]); }
  if ((m = cut('Sort this piece and the next two: pieces with a stone go S, and the others go S'))) return go(win.slice(0, 3).map((p) => ({ no: p.no, side: rock(p) ? m[1] : m[2] })));
  if ((m = cut('Until the C piece comes, pieces with a stone go on the S and the others on the S'))) { assert.equal(m[2], opp(m[3])); return go(win.slice(0, at(one(m[1]))).map((p) => ({ no: p.no, side: rock(p) ? m[2] : m[3] }))); }
  if ((m = cut('The next piece with a stone in it must wait in the box while you put two other pieces on the S'))) { const i = firstRock(); assert.ok(i >= 1); const no = win[i].no; return go([{ no, box: true }, ...[1, 2].map((nth) => ({ nth, since: no, side: m[1] }))], no); }
  return assert.fail('the second reader does not understand: ' + text);
}
/** Is this place right for what the sentence asks of the piece? cs: its four cells, b / own: the wall before it. */
function right(a, cs, b, own) {
  const xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]), wide = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys), has = (x, y) => cs.some((q) => q[0] === x && q[1] === y), get = (l, x, y) => (x < 0 || x > 9 || y < 0 || y > 19 || has(x, y) ? 0 : l[y * W + x]);
  const lefts = xs.every((x) => x <= 4), rights = xs.every((x) => x >= 5), side = (s) => (s === 'left' ? lefts : rights);
  if (a.side && !side(a.side)) return false; if (a.stand === 'up' && tall <= wide || a.stand === 'flat' && wide <= tall) return false; if (a.wall && !xs.includes(a.wall === 'left' ? 0 : 9)) return false; if (a.on && !cs.some(([x, y]) => get(own, x, y + 1) === a.on)) return false;
  if (a.stones) { let l = 0, r = 0; b.forEach((v, i) => { if (v > 7) { if (i % W < 5) l += 1; else r += 1; } }); if (!lefts && !rights) return false; if (l !== r && side('left') !== (a.stones === 'more' ? l > r : l < r)) return false; }
  if (a.touch) { const near = { below: [[0, 1]], beside: [[-1, 0], [1, 0]], any: [[0, 1], [-1, 0], [1, 0], [0, -1]] }[a.touch]; if (!cs.some(([x, y]) => near.some(([u, v]) => a.kind.includes(get(b, x + u, y + v))))) return false; }
  return true;
}
/** Follows the pieces beside the game: tell(event) → '' | 'ok' | 'bad' | 'gone'. */
class Reader {
  constructor(text, e) { Object.assign(this, read(text, e)); this.done = new Set(); this.downs = []; this.boxed = new Map(); }
  mine(no) { return this.acts.filter((a) => !this.done.has(a) && (a.nth ? this.boxed.has(a.since) && this.downs.length + 1 - this.boxed.get(a.since) === a.nth : a.no === no)); }
  tell(ev) {
    if (ev.type === 'hold') { if (!this.boxed.has(ev.no)) this.boxed.set(ev.no, this.downs.length); for (const a of this.acts) if (a.box && a.no === ev.no) this.done.add(a); return this.done.size === this.acts.length ? 'ok' : ''; }
    if (this.wait === ev.no) return 'bad'; const now = this.mine(ev.no); this.downs.push(ev.no);
    for (const a of now) { if (a.on && !ev.own.includes(a.on)) return 'gone'; if (a.box || (a.after && !this.downs.includes(a.after)) || !right(a, ev.cells, ev.b, ev.own)) return 'bad'; this.done.add(a); }
    return this.done.size === this.acts.length ? 'ok' : '';
  }
}

// ---------------------------------------------------------------- a quick player: every place of a piece, how good it is
const SHAPE = [0, 1, 2, 3, 4, 5, 6].map((k) => { const out = [], seen = new Set(); for (let r = 0; r < 4; r++) { const cs = BL.cells({ k, r, x: 0, y: 0 }), x0 = Math.min(...cs.map((q) => q[0])), id = cs.map(([x, y]) => `${x - x0},${y - Math.min(...cs.map((q) => q[1]))}`).sort().join(); if (seen.has(id)) continue; seen.add(id); const n = Math.max(...cs.map((q) => q[0])) - x0 + 1; out.push({ r, cs: cs.map(([x, y]) => [x - x0, y]), x0, low: Array.from({ length: n }, (_, i) => Math.max(...cs.filter((q) => q[0] - x0 === i).map((q) => q[1]))) }); } return out; });
/** The best place for a piece on the wall b among those with ok(cells): { r, x } or null. */
function best(b, k, ok, rnd, noise = 0) {
  const top = new Array(W).fill(H); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (b[y * W + x]) { top[x] = y; break; } const free = new Array(H).fill(0); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!b[y * W + x]) free[y] += 1; let win = null, low = 1e9;
  for (const s of SHAPE[k]) for (let x = 0; x + s.low.length <= W; x++) {
    let y = 99; s.low.forEach((v, i) => { y = Math.min(y, top[x + i] - 1 - v); }); const cs = s.cs.map(([u, v]) => [x + u, y + v]); if (cs.some((q) => q[1] < 0) || !ok(cs)) continue;
    const t = [...top], add = {}; let holes = 0; s.low.forEach((v, i) => { holes += top[x + i] - (y + v) - 1; }); for (const [u, v] of cs) { t[u] = Math.min(t[u], v); add[v] = (add[v] || 0) + 1; } let rows = 0; for (const [v, n] of Object.entries(add)) if (free[v] === n) rows += 1;
    let bumps = 0, sum = 0; for (let i = 0; i < W; i++) { sum += H - t[i]; if (i) bumps += Math.abs(t[i] - t[i - 1]); } const v = 0.51 * (sum - rows * 10) + 2.2 * holes + 0.2 * bumps - 0.6 * rows + 0.15 * (H - Math.min(...t)) + rnd() * noise; if (v < low) { low = v; win = { r: s.r, x: x - s.x0 }; }
  }
  return win;
}
const place = (g, to, last = 'Space') => { let n = 0; while (g.piece.r % 4 !== to.r && n++ < 4) g.key('ArrowUp'); n = 0; while (g.piece.x !== to.x && n++ < 12) g.key(g.piece.x < to.x ? 'ArrowRight' : 'ArrowLeft'); if (last) g.key(last); };
const HANDS = {
  random: (g, r) => { for (let i = Math.floor(r() * 6); i >= 0; i--) g.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'KeyC'][Math.floor(r() * 4) % 4]); g.key('Space'); },
  still: null,
  blind: (g, r) => place(g, best(g.board, g.piece.k, () => true, r, 1.5) || { r: 0, x: g.piece.x }),
  half: (g, r) => follow(g, r, true),
  reader: (g, r) => follow(g, r, false),
};
/** Does what the sentence says. half: understands only the first half of it: the first piece it speaks of, one of two words, or (one word only) nothing in every second order. */
function follow(g, rnd, half, clumsy = 0) {
  const o = g.order, w = o && o.reader, p = g.piece; if (!w) { place(g, best(g.board, p.k, () => true, rnd, clumsy) || { r: 0, x: p.x }); return; }
  if (w.cut === undefined) { w.cut = half && w.acts.length < 2 && rnd() < 0.5; w.all = half ? w.acts.slice(0, Math.max(1, Math.ceil(w.acts.length / 2))) : w.acts; }
  let mine = w.mine(p.no).filter((a) => w.all.includes(a)), keep = w.wait === p.no; if (w.cut) { mine = []; keep = false; } if (half && mine.length && w.acts.length === 1) mine = mine.map(({ side, stand, wall, on, stones, touch, kind, no }) => (stand ? { no, stand } : { no, side, wall, on, stones, touch, kind }));
  const late = mine.some((a) => a.after && !w.downs.includes(a.after)), out = !w.cut && g.box && !g.swapped && !mine.length && w.wait !== g.box.no && w.all.some((a) => !w.done.has(a) && a.no === g.box.no && (!a.after || w.downs.includes(a.after)));
  if (g.rules.box && !g.swapped && (keep || late || mine.some((a) => a.box) || out)) { g.key('KeyC'); return; }
  const own = g.wall.own, ok = (cs) => mine.every((a) => right(a, cs, g.board, own)); place(g, best(g.board, p.k, ok, rnd, clumsy) || best(g.board, p.k, () => true, rnd) || { r: 0, x: p.x });
}
/** One whole visit on the real board; the second reader goes along and must agree with the game about every order. Gives back the result. */
function visit(name, rnd, o, each = null) {
  const g = deepGame(rnd, o), hand = typeof name === 'function' ? name : HANDS[name]; let guard = 0; 
  while (!g.over && guard++ < 3000) {
    if (g.order && !g.order.reader) { const q = g.order.q, r = new Reader(q.text, { win: [{ ...g.piece }, ...g.queue].slice(0, S.WIN), box: g.box }), w = g.order.watch, old = w.tell.bind(w); g.order.reader = r; w.tell = (ev) => { const a = r.tell(ev.type === 'hold' ? ev : { type: 'land', no: ev.no, cells: ev.v.cells, b: ev.wall.b, own: ev.wall.own }), v = old(ev), said = !v ? '' : v.void ? 'gone' : v.ok ? 'ok' : 'bad'; if (!(said === 'bad' && /I waited/.test(v.line))) assert.equal(said, a, `${q.text} ${JSON.stringify(ev.v || ev)} ${v && v.line}`); return v; }; }
    if (each) each(g); if (g.over) break; if (!hand) { g.update(0.5, new Set()); continue; }
    if (g.lifting > 0) { g.update(g.lifting + 0.01); continue; } if (g.shown) { g.update(9); continue; } if (g.calm > 0) { g.update(g.calm + 0.001); continue; }
    if (g.phase === 'gap') { g.key('Digit' + (1 + (name === 'reader' ? g.gap.a : Math.floor(rnd() * 3)))); continue; } if (g.phase === 'choose') { g.key('Digit1'); continue; } hand(g, rnd);
  }
  assert.ok(g.over, 'the visit ends'); g.update(4); return Object.assign(g.done(), { g });
}
const VISITS = +process.env.VISITS || 80, CARDS = JSON.parse(fs.readFileSync(new URL('../data/learning/g6_u04.json', import.meta.url), 'utf8')).vocabulary.map((v) => ({ id: 'g6_u04:' + v.word, word: v.word, vi: v.vi }));

test('blocks: the rows of the levels, the helper and what Max says', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); assert.equal(S.RULES.length, 4); assert.ok(S.HELPER.en && S.HELPER.vi); for (const s of [...S.CHEER, ...S.FREE, ...S.CRANE, S.FULL, S.HELPED, S.LOST, S.ASK, S.CHOOSE, S.HELPER.en, ...[1, 2, 3, 4, 5, 6].map(S.LAST)]) goodLine(s);
  S.LEVELS.forEach((r, i) => { assert.ok(r.goal.includes(`${S.NEED} trên ${S.ROUNDS}`) && r.goal.includes(`${S.RULES[i + 1].rows} hàng`)); });
});
test('blocks: a stone cracks in the first full row and stays, the bricks above come down around it, the second full row breaks it', () => {
  const w = S.newWall(), set = (y, s) => [...s].forEach((ch, x) => { w.b[y * W + x] = ch === '.' ? 0 : +ch; w.own[y * W + x] = ch === '.' ? 0 : 50; }), line = (y) => w.b.slice(y * W, y * W + W).map((v) => v || '.').join('');
  set(18, '1.......22'); set(19, '18111111..'); const r = S.settle(w, { k: 1, r: 0, x: 8, y: 18, no: 7, stone: -1 }); assert.deepEqual([r.rows, r.cracked, r.broken], [1, 1, 0]); assert.equal(line(19), '19......22'); assert.equal(line(18), '.'.repeat(10)); assert.equal(w.own[19 * W + 8], 7); assert.equal(r.full.filter((v) => v === 8).length, 1); assert.equal(r.burst.length, 9);
  set(19, '1911111...'); const q = S.settle(w, { k: 0, r: 1, x: 5, y: 16, no: 8, stone: 0 }); assert.equal(q.rows, 0); set(19, '1911111133'); w.b[19 * W + 7] = 0; const z = S.settle(w, { k: 0, r: 1, x: 5, y: 16, no: 9, stone: -1 }); assert.deepEqual([z.rows, z.broken], [1, 1]); assert.ok(!w.b.includes(9)); assert.ok(z.fell.every((v) => v >= 0 && v <= 4));
  // an ordinary wall behaves as the old game
  const rnd = prng(4); for (let i = 0; i < 200; i++) { const a = S.newWall(); a.b = a.b.map((_, k) => (k > 150 && rnd() < 0.93 ? 1 + Math.floor(rnd() * 7) : 0)); const old = [...a.b], k = Math.floor(rnd() * 7), all = S.places(a, k, 5); if (!all.length) continue; const p = all[Math.floor(rnd() * all.length)].p; assert.equal(S.settle(a, p).rows, BL.lock(old, p)); assert.deepEqual(a.b, old); }
  const l = S.newWall(); l.b[5] = 1; l.b[99] = 2; l.b[100] = 3; assert.equal(S.lift(l), 2); assert.equal(l.b.filter(Boolean).length, 1); assert.deepEqual([0, 1, 2].map(() => S.bagOf(1, 0.4, rnd).map((p) => p.k).sort().join('')), ['0123456', '0123456', '0123456']);
});

for (const level of [1, 2, 3]) test(`blocks level ${level}: every order is true of the pieces that come, clear, good English and explained when it goes wrong`, () => {
  const seen = new Map(), texts = new Set();
  for (const grade of BAND) for (let i = 0; i < 60; i++) {
    const rnd = prng(level * 1000 + grade * 100 + i), hand = i % 3 ? 'blind' : 'random';
    visit((g, r) => (i % 2 && g.order && r() < 0.6 ? HANDS.reader(g, r) : HANDS[hand](g, r)), rnd, { level, grade }, (g) => {
      if (g.order && !g.order.checked) { g.order.checked = true; const q = g.order.q; seen.set(q.id, (seen.get(q.id) || 0) + 1); texts.add(q.text); goodLine(q.text, 104); assert.ok(q.text.split(' ').length <= 26, q.text); for (const s of [...q.hints, ...q.musts.map((m) => m.mark), ...q.musts.map((m) => m.mark2 || m.mark), ...(q.keep ? [q.keep.mark] : [])]) assert.ok(q.text.toLowerCase().includes(s.toLowerCase()), `"${s}" is not in: ${q.text}`); }
      if (g.shown && !g.shown.checked && !g.shown.gap) { g.shown.checked = true; goodLine(g.shown.line.replace(/I said: ".*"\.$/, 'I said it.'), 90); assert.ok(g.shown.line.length < 116, g.shown.line); if (!g.shown.ok && !g.shown.again) assert.ok(g.shown.mark && g.shown.q.text.includes(g.shown.mark) && g.shown.line.includes(g.shown.mark), g.shown.line); }
    });
  }
  const want = new Set(BAND.flatMap((g) => [...S.framesOf(level, g), ...S.framesOf(level, g, true)].map((f) => f.id))); for (const id of want) if (level > 1 || id !== 'a1') assert.ok(seen.get(id) > 0, `${id} never came`); assert.ok(texts.size > 100, String(texts.size));
  for (const g of BAND) assert.ok(S.framesOf(level, g).length >= 5 && S.framesOf(level, g, true).length >= 2, 'enough ways');
});

for (const level of [1, 2, 3]) test(`blocks level ${level}: guessing, standing still and good building without reading do not win, reading does (${VISITS} visits each)`, () => {
  const per = {}, rates = bots((name, rnd) => { const r = visit(name, rnd, { grade: rnd() < 0.5 ? 6 : 8, level, cards: rnd() < 0.3 ? CARDS : [] }, name === 'blind' || name === 'half' ? (g) => { if (g.shown && !g.shown.noted && !g.shown.gap && !g.shown.again) { g.shown.noted = true; const k = `${name} ${g.shown.q.id}`, v = per[k] || (per[k] = [0, 0]); v[0] += g.shown.ok ? 1 : 0; v[1] += 1; } } : null); return r; }, VISITS);
  if (process.env.VISITS) console.log(level, JSON.stringify(rates), Object.entries(per).map(([k, [a, b]]) => `${k} ${(a / b * 100).toFixed(0)}%`).join(', '));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.06], half: [0, 0.36], reader: [0.93, 1] } : {}), []);
});

// ---------------------------------------------------------------- whole visits in real time
const opts = (level, more = {}) => ({ grade: level === 2 ? 8 : 6, level, first: true, cards: CARDS, ...more });
const make = (rnd, o) => { const g = deepGame(rnd, o); return withLevel(g, 'blocks', { level: o.level, rows: S.LEVELS, st: {}, helper: !!o.helper, first: !!o.first }); };
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], padOf = (code) => mid(PADS.find((b) => b.code === code));
/** A child in real time: reads (0.35 s a word), thinks, then one key or one touch after the other. by: 'keys' | 'finger'. bad: how often an order is not followed. */
function child(g, rnd, by, { bad = 0, look = () => {}, limit = 900 } = {}) {
  let t = 0, plan = [], wait = 0.6, last = null, saw = null; const touch = (x, y) => { g.down(x, y); g.up(x, y); g.click(x, y); };
  const press = (code) => { if (by === 'keys') { g.key(code); return; } if (code === 'KeyC') touch(...mid(BOX)); else if (code === 'ArrowUp' && rnd() < 0.5) touch(WELL.x + 60, WELL.y + 200); else touch(...padOf(code)); };
  const pick = (i, list) => { if (by === 'keys') g.key('Digit' + (i + 1)); else touch(...mid(list[i])); };
  while (!g.over && t < limit) {
    g.update(0.05, new Set()); t += 0.05; if (Math.round(t * 20) % 12 === 0) look(g, t); if ((wait -= 0.05) > 0) continue; wait = 0.2;
    if (g.shown || g.lifting > 0 || g.calm > 0) { plan = []; continue; }
    if (g.phase === 'gap') { if (saw !== g.gap) { saw = g.gap; wait = 4; continue; } pick(rnd() < 0.8 ? g.gap.a : 0, ANSWERS); continue; } if (g.phase === 'choose') { if (saw !== g.choice) { saw = g.choice; wait = 1.5; continue; } pick(1, CHOICES); wait = 1; continue; }
    if (g.order && !g.order.reader) { const q = g.order.q; g.order.reader = new Reader(q.text, { win: [{ ...g.piece }, ...g.queue].slice(0, S.WIN), box: g.box }); const r = g.order.reader, w = g.order.watch, old = w.tell.bind(w); w.tell = (ev) => { r.tell(ev.type === 'hold' ? ev : { type: 'land', no: ev.no, cells: ev.v.cells, b: ev.wall.b, own: ev.wall.own }); return old(ev); }; g.order.skip = rnd() < bad; wait = q.text.split(' ').length * 0.35; plan = []; continue; }
    if (last !== `${g.piece.no}|${g.swapped}`) { last = `${g.piece.no}|${g.swapped}`; plan = []; const ghost = { ...g, key: (c) => { plan.push(c); if (c === 'ArrowUp' || c === 'ArrowLeft' || c === 'ArrowRight') { const d = c === 'ArrowUp' ? [0, 0, 1] : [c === 'ArrowLeft' ? -1 : 1, 0, 0]; ghost.piece = BL.shift(g.board, ghost.piece, ...d); } } }; if (g.order && g.order.skip) place(ghost, best(g.board, g.piece.k, () => true, rnd) || { r: 0, x: g.piece.x }); else follow(ghost, rnd, false); wait = 1 + rnd() * 1.8; continue; }
    if (plan.length) press(plan.shift()); else press('Space');
  }
  return t;
}
for (const level of [1, 2, 3]) for (const by of ['keys', 'finger']) test(`blocks level ${level}: whole first visits with ${by}, every picture drawn, a good length`, () => {
  let longest = 0, shortest = 999; const seen = { shown: 0, wrong: 0, gap: 0, choose: 0, extra: 0, trial: 0, crane: 0 };
  for (let i = 0; i < 6; i++) {
    const rnd = prng(level * 77 + i + (by === 'keys' ? 0 : 500)), g = make(rnd, opts(level, { theme: i === 5 ? 'ruins' : '' })); frame(g, 0.1); assert.ok(g.card && g.card.open); g.update(0.05, new Set()); g.key('ArrowLeft'); assert.ok(g.card.open, 'an arrow does not close the idea card'); run(g, 0.6); if (by === 'keys') g.key('Enter'); else g.click(280, 300); if (g.card.open) g.key('Enter'); assert.ok(!g.card.open);
    const t = child(g, rnd, by, { bad: i % 2 ? 0.35 : 0, look: (x, at) => { frame(x, at); if (x.shown) { seen.shown += 1; if (!x.shown.ok) seen.wrong += 1; } if (x.phase === 'gap') seen.gap += 1; if (x.phase === 'choose') seen.choose += 1; if (x.lifting > 0) seen.crane += 1; if (x.order) { seen.extra += x.order.step.extra ? 1 : 0; seen.trial += x.order.step.trial ? 1 : 0; } } }); assert.ok(g.over, 'ends'); assert.equal(g.done(), null, 'the end is shown first');
    for (let k = 0; k < 8; k++) { g.update(0.4); frame(g, t + k); } const r = g.done(); assert.ok(r); if (i % 2 === 0) assert.ok(r.goal, `${r.right} right, ${r.score}`); longest = Math.max(longest, t); shortest = Math.min(shortest, t);
    assert.equal(r.id, 'blocks'); assert.equal(r.level, level); assert.equal(r.study, 'reading'); assert.equal(r.asked, 5); assert.ok(r.pts >= r.score && r.seen.length > 0 && r.miss.every((x) => r.seen.includes(x)) && Array.isArray(r.words)); assert.ok(!r.words.some((w) => g.known.includes(w.id)));
    const p = { mini: {} }, f = finish(p, 'blocks', 3, level, r); assert.ok(f); if (r.goal) assert.equal(lvOf(p, 'blocks', 3).top, Math.min(3, level + 1));
  }
  for (const k of ['shown', 'wrong', 'gap', 'choose', 'extra', 'trial']) assert.ok(seen[k] > 0, 'never seen: ' + k); if (process.env.VISITS) console.log(level, by, Math.round(shortest), Math.round(longest), JSON.stringify(seen)); assert.ok(longest < 480 && shortest > 100, `${shortest} – ${longest} s`);
});
test('blocks: the promises to the browser tests and the old records: arrows at once, Space leaves four bricks, over from outside', () => {
  const g = deepGame(prng(1), { level: 1, grade: 6, cards: CARDS }); assert.equal(g.board.filter(Boolean).length, 0); g.update(0.016, new Set());
  let was = JSON.stringify(g.piece); g.key('ArrowLeft'); assert.notEqual(JSON.stringify(g.piece), was); was = JSON.stringify(g.piece); g.key('ArrowUp'); if (g.piece.k !== 1) assert.notEqual(JSON.stringify(g.piece), was);
  g.key('Space'); assert.equal(g.board.filter(Boolean).length, 4); assert.ok(g.score >= 7); g.over = true; const r = g.done(); assert.ok(r && r.score >= 7 && r.goal === false, JSON.stringify(r)); frame(g, 3);
  const c = make(prng(2), opts(1)); c.over = true; assert.ok(c.done(), 'also under the idea card'); const draw = deepGame(prng(3), { level: 3 }); frame(draw, 0); assert.ok(draw.tap && draw.directTouch);
});
test('blocks: the pieces wait while a new order is read, a held key goes on, a press just after an answer does nothing, the order can be heard again', () => {
  const g = deepGame(prng(8), { level: 1, grade: 6 }); while (!g.order) { if (g.calm > 0) g.update(g.calm + 0.01); g.key('Space'); } const text = g.order.q.text, y = g.piece.y, x = g.piece.x; assert.equal(lastSaid(), clean(text)); assert.ok(g.quiet > 3); g.key('ArrowLeft'); assert.equal(g.piece.x, x, 'half a second of rest'); run(g, 2.5); assert.equal(g.piece.y, y, 'it hangs'); g.update(0.05, new Set(['ArrowDown'])); assert.equal(g.piece.y, y, 'a key still held from before is not a choice');
  g.key('ArrowLeft'); assert.equal(g.piece.x, x - 1); assert.ok(g.quiet <= 0); for (let i = 0; i < 12; i++) g.update(0.05, new Set(['ArrowLeft'])); assert.ok(g.piece.x < x - 3, 'the held arrow goes on'); g.hear(); assert.equal(lastSaid(), clean(text)); run(g, 1); assert.ok(g.piece.y > y, 'now it falls');
  const at = g.piece.no; for (let i = 0; i < 400 && g.piece.no === at; i++) g.update(0.05, new Set()); assert.notEqual(g.piece.no, at, 'it lands by itself');
});
test('blocks: a finger drags the piece, a touch turns it, a pull down drops it, two pads of 44 or more', () => {
  const g = deepGame(prng(5), { level: 2, grade: 6 }); g.update(0.02, new Set()); const x = g.piece.x, r = g.piece.r, X = WELL.x + 110, Y = WELL.y + 150; g.down(X, Y); g.drag(X + 47, Y + 3); g.up(X + 47, Y + 3); g.click(X + 47, Y + 3); assert.equal(g.piece.x, x + 2); assert.equal(g.piece.r, r); g.down(X, Y); g.up(X, Y); g.click(X, Y); if (g.piece.k !== 1) assert.notEqual(g.piece.r, r);
  g.click(...padOf('ArrowLeft')); assert.equal(g.piece.x, x + 1, 'a click alone is enough'); const no = g.piece.no; g.down(X, Y); g.drag(X + 4, Y + 40); g.drag(X + 6, Y + 90); g.up(X + 6, Y + 90); g.click(X + 6, Y + 90); assert.notEqual(g.piece.no, no); assert.equal(g.board.filter(Boolean).length, 4);
  const k = g.piece.no; g.click(...mid(BOX)); assert.equal(g.box.no, k); const now = g.piece.no; g.key('KeyC'); assert.equal(g.piece.no, now, 'one time for each piece'); g.key('Space'); g.key('KeyC'); assert.equal(g.piece.no, k); for (const b of [...PADS, ...ANSWERS, ...CHOICES, BOX]) assert.ok(b.w >= 44 && b.h >= 44);
  g.down(...padOf('ArrowRight')); const s = g.piece.x; for (let i = 0; i < 10; i++) g.update(0.05, new Set()); assert.ok(g.piece.x > s, 'a pad goes on while it is held'); g.up(...padOf('ArrowRight')); g.click(...padOf('ArrowRight'));
  const one = deepGame(prng(5), { level: 1 }); one.click(...mid(BOX)); one.key('KeyC'); assert.equal(one.box, null, 'no box on level 1');
});
test('blocks: a child who reads well but builds badly still finishes the building', () => {
  let goals = 0; for (let i = 0; i < 36; i++) { const r = visit((g, rnd) => follow(g, rnd, false, 9), prng(i * 7 + 1), { level: 1 + i % 3, grade: i % 2 ? 6 : 8 }); goals += r.goal; if (r.g.helped) assert.ok(r.goal && !r.skill && r.g.cranes === 2); } assert.ok(goals >= 33, String(goals));
});
test('blocks: the crane helps twice and then the visit ends; helper, guest, no words, both hosts; leaving at any moment', () => {
  const g = deepGame(prng(9), { level: 1, grade: 6 }); let n = 0; while (!g.over && n++ < 900) { if (g.shown || g.lifting > 0 || g.calm > 0) { g.update(0.5); frame(g, n / 3); continue; } g.key('Space'); if (g.lifting > 0) assert.ok(g.board.filter(Boolean).length < 120); } assert.equal(g.cranes, 2); assert.ok(g.tired); g.update(4); frame(g, 400); const r = g.done(); assert.equal(r.goal, false); assert.equal(r.skill, false);
  for (const o of [{ helper: true }, { guest: true }, { cards: [] }, { theme: 'ruins' }]) for (const level of [1, 2, 3]) { const x = deepGame(prng(level), { level, ...o }), stop = 100 + level * 37; let i = 0; while (!x.over && i++ < stop) { if (x.phase !== 'play') { x.update(1); continue; } if (x.shown || x.lifting > 0 || x.calm > 0) { x.update(1); continue; } HANDS.blind(x, prng(i)); if (i % 5 === 0) frame(x, i); } if (x.over) x.update(4); x.over = true; assert.ok(x.done()); assert.equal(x.hostName, o.theme ? 'Tobias' : 'Max'); }
});
