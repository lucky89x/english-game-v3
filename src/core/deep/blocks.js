// (22/12, turn 141) Max the Builder, the deeper falling blocks (docs/KE_HOACH_MINI_GAME_SAU.md, 2.4), levels 1-3. Pure rules and sentences; the board
// is ui/deep/blocks.js. Without levels (or when something breaks) the old blocksGame of ui/arcade.js runs.
//
// A visit has 5 building orders; between them the child builds freely. A cleared row is a course of bricks of Max's building, an order done right is a
// part of it (door, windows, roof, flag), an order gone wrong puts something silly there. Five orders and the rows of the level: the visit ENDS WITH A WIN.
// AN ORDER is a list of `musts`, each about ONE piece (by its number in the stream, never by its colour alone), with the words of the sentence that ask
// for it (mark). A FRAME makes an order out of what really comes: make({ win: the piece in the crane and the next ones, box, board }, rnd) gives null when
// the sentence would not be true, not be clear or not be possible just now. So the pieces never change under the child's eyes and every "the red piece"
// means one piece. New levels: more frames with level: 4…, a row in LEVELS and in RULES.
import { W, H, cells, fits, spawn, shift, drop } from '../blocks.js';
import { exampleOf, gapChoices } from '../examples.js';

export const TITLE = 'Max the Builder', ROUNDS = 5, NEED = 4, WIN = 6, STONE = 8, CRACKED = 9, CRANES = 2, HALF = W / 2;
/** The colours of the pieces of core/blocks.js, as Max calls them. */
export const PIECES = ['light blue', 'yellow', 'purple', 'green', 'red', 'dark blue', 'orange'];
export const LEVELS = [
  { en: 'Left and right', vi: 'Bên trái, bên phải', goal: 'Đúng 4 trên 5 lời dặn và xây 4 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Không cần tới cần cẩu cứu',
    idea: { en: 'Fill the rows, and put each piece where Max wants it.', vi: 'Xây cho kín hàng, và đặt đúng khối, đúng bên bác Max dặn. Vạch giữa chia trái và phải.' } },
  { en: 'The box', vi: 'Chiếc hộp để dành', goal: 'Đúng 4 trên 5 lời dặn và xây 6 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Xóa 2 hàng một lúc, không cần cẩu cứu',
    idea: { en: 'Not now? Put the piece in the box and use it later.', vi: 'Chưa dùng thì cất khối vào hộp (phím C hoặc chạm vào hộp), lát nữa đổi lại lấy ra.' } },
  { en: 'Stone bricks', vi: 'Gạch đá', goal: 'Đúng 4 trên 5 lời dặn và xây 6 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Phá vỡ 3 viên đá, không cần cẩu cứu',
    idea: { en: 'A stone needs two full rows. The first one only cracks it!', vi: 'Hàng kín lần đầu chỉ làm đá nứt; kín thêm lần nữa đá mới vỡ.' } },
];
/** What a level plays with. fall: seconds for one step at the start; it gets a little faster with every row, never below `floor`. */
export const RULES = [null, { rows: 4, free: 2, box: false, stones: 0, fall: 0.5, floor: 0.3 }, { rows: 6, free: 3, box: true, stones: 0, fall: 0.46, floor: 0.28 }, { rows: 6, free: 3, box: true, stones: 0.42, fall: 0.44, floor: 0.27 }];
export const HELPER = { en: 'I will underline the important words, and my crane will be slower.', vi: 'Bác Max gạch chân những chữ quan trọng và cho khối rơi chậm hơn. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'crack:làm nứt; nứt|cracks:làm nứt|cracked:đã nứt|swap:đổi chỗ, tráo|lay:đặt nằm|flat:nằm ngang, phẳng|sort:phân loại|whichever:cái nào cũng được, cái nào mà|against:dựa sát vào|chimney:ống khói|lighthouse:ngọn hải đăng|wait:chờ|builder:thợ xây';
export const NAMES = ['Max', 'Tobias'];

// ---------------------------------------------------------------- the wall
export const newWall = () => ({ b: new Array(W * H).fill(0), own: new Array(W * H).fill(0) });
/** A piece of the stream: no (its number), k (its shape and colour), stone (which of its four bricks is a stone, -1: none). */
export const pieceAt = (p) => ({ ...spawn(p.k), no: p.no, stone: p.stone });
/** What can be said about a piece on its place, before it is part of the wall. */
export function look(wall, p) {
  const cs = cells(p), xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1, left = Math.min(...xs), right = Math.max(...xs), mine = (x, y) => cs.some((q) => q[0] === x && q[1] === y);
  const on = new Set(), kindOn = new Set(), kindBy = new Set(), kindAll = new Set(); for (const [x, y] of cs) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const u = x + dx, v = y + dy; if (u < 0 || u >= W || v < 0 || v >= H || mine(u, v)) continue; const i = v * W + u, kind = wall.b[i]; if (!kind) continue; if (dy > 0) on.add(wall.own[i]); if (kind >= STONE) { kindAll.add(kind); if (dy > 0) kindOn.add(kind); else if (dx) kindBy.add(kind); } }
  return { no: p.no, k: p.k, cells: cs, side: right < HALF ? 'left' : left >= HALF ? 'right' : '', stand: h > w ? 'up' : h < w ? 'flat' : '', wall: left === 0 ? 'left' : right === W - 1 ? 'right' : '', on, kindOn, kindBy, kindAll };
}
/** Puts the piece into the wall and clears the full rows. A stone in a full row only cracks and stays where it is while the bricks around it go and
 *  what was above them comes down; a cracked stone goes like a brick. Gives back { rows, cracked, broken, full (the wall before anything was cleared),
 *  burst: [cells that go], fell: how many rows each cell of the new wall came down } for the picture. */
export function settle(wall, p) {
  const { b, own } = wall; cells(p).forEach(([x, y], i) => { if (y >= 0) { b[y * W + x] = i === p.stone ? STONE : p.k + 1; own[y * W + x] = p.no; } });
  const full = [...b], from = b.map((_, i) => Math.floor(i / W)), out = { rows: 0, cracked: 0, broken: 0, full, burst: [], fell: null };
  for (let y = H - 1; y >= 0; y--) {
    let all = true; for (let x = 0; x < W; x++) if (!b[y * W + x]) all = false; if (!all) continue; out.rows += 1;
    for (let x = 0; x < W; x++) { const i = y * W + x; if (b[i] === STONE) { b[i] = CRACKED; out.cracked += 1; continue; } if (b[i] === CRACKED) out.broken += 1; out.burst.push(from[i] * W + x); for (let v = y; v > 0; v--) { const a = v * W + x, up = a - W; b[a] = b[up]; own[a] = own[up]; from[a] = from[up]; } b[x] = 0; own[x] = 0; from[x] = 0; }
    y += 1;
  }
  out.fell = b.map((v, i) => (v ? Math.max(0, Math.floor(i / W) - from[i]) : 0)); return out;
}
/** Max's crane takes the upper half of the wall away. Gives back how many bricks it took. */
export function lift(wall) { let n = 0; for (let i = 0; i < W * H / 2; i++) if (wall.b[i]) { n += 1; wall.b[i] = 0; wall.own[i] = 0; } return n; }
/** Stones in the left and in the right half of the wall. */
export const stonesIn = (wall) => { const n = [0, 0]; wall.b.forEach((v, i) => { if (v >= STONE) n[i % W < HALF ? 0 : 1] += 1; }); return n; };
/** Every place where a piece can come to rest: [{ r, x, p }]. */
export function places(wall, k, no = 0, stone = -1) {
  const out = [], seen = new Set(); for (let r = 0; r < (k === 1 ? 1 : 4); r++) for (let x = -2; x < W; x++) { let q = { k, r, x, y: -1, no, stone }; if (!fits(wall.b, q)) continue; q = drop(wall.b, q); const id = cells(q).map(([a, b]) => b * W + a).sort((a, b) => a - b).join(); if (seen.has(id) && stone < 0) continue; seen.add(id); out.push({ r, x, p: q }); } return out;
}

// ---------------------------------------------------------------- small helpers
const SIDES = ['left', 'right'], other = (s) => (s === 'left' ? 'right' : 'left'), pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const up = (s) => s[0].toUpperCase() + s.slice(1), col = (p) => PIECES[p.k];
/** The places in the stream whose colour comes only once in all that can be seen or will soon come, the box included. */
const lone = (e) => e.win.map((p, i) => i).filter((i) => e.win.every((q, j) => j === i || q.k !== e.win[i].k) && !(e.box && e.box.k === e.win[i].k));
/** `n` different pieces with clear names, among the first `to` of the stream, in the order in which they come; null when there are not so many. */
const named = (e, rnd, n, { from = 0, to = 4 } = {}) => { const l = mixed(lone(e).filter((i) => i >= from && i < to), rnd).slice(0, n); return l.length < n ? null : l.sort((a, b) => a - b).map((i) => ({ ...e.win[i], i })); };
/** An order. musts: see check(). keep: { no, mark }, a piece that must not come down before everything else is done. last: the place in the stream of the last piece. */
const order = (text, musts, { keep = null, last = 2, hints = null } = {}) => ({ text, musts, keep, last, hints: hints || musts.map((m) => m.mark) });
const on = (s) => `on the ${s}`;
/** Can this piece be put down like this now, and is it not nearly everywhere so? */
const rare = (e, p, f, most = 0.34) => { const all = places(e, p.k, p.no, p.stone), n = all.filter((q) => f(look(e, q.p))).length; return n > 0 && n / all.length <= most; };
/** For three words that name a side or a colour: which one comes first in the sentence is left to chance, so the stream does not give it away. */
const flip = (rnd) => rnd() < 0.5;

// ---------------------------------------------------------------- the frames
// bands: A = grades 6 and 7, B = 8 and 9. big: the last order of a visit (three things to do, or two at once). box: 'empty' or 'full' when the sentence needs it.
export const FRAMES = [
  // level 1: which piece, which side, standing or lying, before and after
  { id: 'a1', level: 1, make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], m = [`the ${col(p)} piece ${on(s)}`, `the ${col(q)} piece ${on(other(s))}`]; return order(`Put ${m[0]} and ${m[1]}.`, [{ no: p.no, side: s, mark: m[0] }, { no: q.no, side: other(s), mark: m[1] }], { last: d[1].i }); } },
  { id: 'a2', level: 1, bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), t = other(s), a = `this piece ${on(s)}`, b = `the next two ${on(t)}`; return order(`Put ${a} and ${b}.`, [{ no: e.win[0].no, side: s, mark: a }, { no: e.win[1].no, side: t, mark: b }, { no: e.win[2].no, side: t, mark: b }], { hints: [a, b] }); } },
  { id: 'a3', level: 1, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], m = `Both the ${col(p)} piece and the ${col(q)} piece`; return order(`${m} go ${on(s)}.`, [p, q].map((x) => ({ no: x.no, side: s, mark: on(s) })), { last: d[1].i, hints: ['Both', on(s)] }); } },
  { id: 'a4', level: 1, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d || d[0].k === 1) return null; const s = pick(SIDES, rnd), c = col(d[0]), st = `Stand the ${c} piece up`; return order(`${st} ${on(s)}.`, [{ no: d[0].no, stand: 'up', side: s, mark: st, mark2: on(s) }], { last: d[0].i, hints: ['Stand', 'up', on(s)] }); } },
  { id: 'a5', level: 1, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const s = pick(SIDES, rnd), m = `next to the ${s} wall`; return order(`Put the ${col(d[0])} piece ${m}.`, [{ no: d[0].no, wall: s, mark: m }], { last: d[0].i }); } },
  { id: 'a6', level: 1, make: (e, rnd) => { const d = named(e, rnd, 2, { to: 3 }); if (!d) return null; const s = pick(SIDES, rnd), a = `the ${col(d[0])} piece ${on(s)}`, b = `the ${col(d[1])} piece on top of it`; return order(`Put ${a} and ${b}.`, [{ no: d[0].no, side: s, mark: a }, { no: d[1].no, on: d[0].no, onName: col(d[0]), mark: b }], { last: d[1].i, hints: [on(s), 'on top of it'] }); } },
  { id: 'a7', level: 1, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const s = pick(SIDES, rnd), a = `the ${col(d[0])} piece ${on(s)}`, b = `the piece after it ${on(other(s))}`; return order(`Put ${a} and ${b}.`, [{ no: d[0].no, side: s, mark: a }, { no: e.win[d[0].i + 1].no, side: other(s), mark: b }], { last: d[0].i + 1 }); } },
  { id: 'b1', level: 1, bands: 'B', make: (e, rnd) => { const s = pick(SIDES, rnd), t = other(s), n = e.win[1], yes = flip(rnd), c = yes ? n.k : pick([0, 1, 2, 3, 4, 5, 6].filter((k) => k !== n.k && k !== e.win[0].k), rnd), a = `this piece ${on(s)}`, m = yes ? 'put it there too' : `otherwise, ${on(t)}`; return order(`Put ${a}. If the next piece is ${PIECES[c]}, put it there too; otherwise, ${on(t)}.`, [{ no: e.win[0].no, side: s, mark: a }, { no: n.no, side: yes ? s : t, mark: m }], { last: 1, hints: [a, 'If the next piece is', 'there too', 'otherwise'] }); } },
  { id: 'b2', level: 1, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { from: 1, to: 4 }); if (!d) return null; const s = pick(SIDES, rnd), a = `the ${col(d[0])} piece ${on(s)}`, b = `the piece before it ${on(other(s))}`; return order(`Put ${a}, but ${b}.`, [{ no: d[0].no, side: s, mark: a }, { no: e.win[d[0].i - 1].no, side: other(s), mark: b }], { last: d[0].i, hints: [on(s), 'before it', on(other(s))] }); } },
  { id: 'b3', level: 1, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const s = pick(SIDES, rnd), c = col(d[0]), a = `The piece that comes after the ${c} one goes ${on(s)}`, b = `The ${c} one goes ${on(other(s))}`; return order(`${a}. ${b}.`, [{ no: e.win[d[0].i + 1].no, side: s, mark: a }, { no: d[0].no, side: other(s), mark: b }], { last: d[0].i + 1, hints: ['comes after', on(s), on(other(s))] }); } },
  { id: 'b4', level: 1, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d || d[0].k === 1) return null; const s = pick(SIDES, rnd), st = `Stand the ${col(d[0])} piece up`, m = `against the ${s} wall`; return order(`${st} ${m}.`, [{ no: d[0].no, stand: 'up', wall: s, mark: st, mark2: m }], { last: d[0].i, hints: ['Stand', 'up', m] }); } },
  { id: 'c1', level: 1, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 3); if (!d) return null; const s = pick(SIDES, rnd), [p, q, r] = mixed(d, rnd), a = `The ${col(p)} piece and the ${col(q)} piece go ${on(s)}`, b = `the ${col(r)} piece goes ${on(other(s))}`; return order(`${a}, but ${b}.`, [p, q].map((x) => ({ no: x.no, side: s, mark: a })).concat({ no: r.no, side: other(s), mark: b }), { last: d[2].i, hints: [on(s), 'but', on(other(s))] }); } },
  { id: 'c2', level: 1, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d || d.some((p) => p.k === 1)) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `Stand the ${col(p)} piece up ${on(s)}`, b = `lay the ${col(q)} piece flat ${on(other(s))}`; return order(`${a} and ${b}.`, [{ no: p.no, stand: 'up', side: s, mark: a }, { no: q.no, stand: 'flat', side: other(s), mark: b }], { last: d[1].i }); } },
  { id: 'c3', level: 1, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { from: 2, to: 4 }); if (!d) return null; const s = pick(SIDES, rnd), c = col(d[0]), a = `Put every piece ${on(s)} until the ${c} one comes`, b = `The ${c} one goes ${on(other(s))}`; return order(`${a}. ${b}.`, [...e.win.slice(0, d[0].i).map((x) => ({ no: x.no, side: s, mark: a })), { no: d[0].no, side: other(s), mark: b }], { last: d[0].i, hints: [`every piece ${on(s)}`, 'until', on(other(s))] }); } },
  { id: 'c4', level: 1, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `goes ${s}`, b = `the other goes ${other(s)}`; return order(`Whichever comes first, the ${col(p)} or the ${col(q)} piece, ${a}, and ${b}.`, [{ no: d[0].no, side: s, mark: a }, { no: d[1].no, side: other(s), mark: b }], { last: d[1].i, hints: ['Whichever comes first', a, b] }); } },
  // level 2: the box. In all "before" orders the piece that must wait comes first, so the box is needed.
  { id: 'h1', level: 2, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const [p, q] = d, u = `until the ${col(q)} piece is down`; return order(`Keep the ${col(p)} piece in the box ${u}.`, [{ no: p.no, box: true, mark: 'in the box' }, { no: q.no, mark: u }], { keep: { no: p.no, mark: u }, last: q.i }); } },
  { id: 'h2', level: 2, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const [p, q] = d, first = flip(rnd), m = first ? `before the ${col(p)} piece` : `after the ${col(q)} piece`; return order(first ? `Place the ${col(q)} piece ${m}.` : `Place the ${col(p)} piece ${m}.`, [{ no: q.no, mark: m }], { keep: { no: p.no, mark: m }, last: q.i, hints: [first ? 'before' : 'after'] }); } },
  { id: 'h3', level: 2, box: 'empty', bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), a = 'this piece in the box', b = `the next one ${on(s)}`; return order(`Put ${a} and ${b}.`, [{ no: e.win[0].no, box: true, mark: a }, { nth: 1, since: e.win[0].no, side: s, mark: b }], { keep: { no: e.win[0].no, mark: a }, last: 1 }); } },
  { id: 'h4', level: 2, box: 'full', bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), a = 'this piece in the box', b = `The one that comes out goes ${on(s)}`; return order(`Put ${a}. ${b}.`, [{ no: e.win[0].no, box: true, mark: a }, { no: e.box.no, side: s, mark: b }], { keep: { no: e.win[0].no, mark: a }, last: 1, hints: ['in the box', 'comes out', on(s)] }); } },
  { id: 'h5', level: 2, box: 'full', bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), a = `Take the ${col(e.box)} piece out of the box`; if (e.win.some((p) => p.k === e.box.k)) return null; return order(`${a} and put it ${on(s)}.`, [{ no: e.box.no, side: s, mark: a, mark2: on(s) }], { last: 1, hints: ['out of the box', on(s)] }); } },
  { id: 'h6', level: 2, bands: 'A', make: (e) => { const p = e.win[0], a = 'Save this piece for later', m = 'Place two other pieces first'; return order(`${a}. ${m}.`, [{ no: p.no, box: true, mark: a }, { nth: 1, since: p.no, mark: m }, { nth: 2, since: p.no, mark: m }], { keep: { no: p.no, mark: m }, last: p.i + 2, hints: ['for later', 'two other pieces first'] }); } },
  { id: 'k1', level: 2, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const [p, q] = d, u = `until the ${col(q)} piece is down`; return order(`Don't place the ${col(p)} piece ${u}.`, [{ no: q.no, mark: u }], { keep: { no: p.no, mark: u }, last: q.i, hints: ["Don't", 'until'] }); } },
  { id: 'k2', level: 2, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const [p, q] = d, s = pick(SIDES, rnd), a = `Before you place the ${col(p)} piece`, b = `put the ${col(q)} one ${on(s)}`; return order(`${a}, ${b}.`, [{ no: q.no, side: s, mark: b }], { keep: { no: p.no, mark: a }, last: q.i, hints: ['Before', on(s)] }); } },
  { id: 'k3', level: 2, box: 'empty', bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const p = d[0], s = pick(SIDES, rnd), a = 'put it in the box', b = `Put the next piece ${on(s)}`; return order(`As soon as the ${col(p)} piece comes, ${a}. ${b}.`, [{ no: p.no, box: true, mark: a }, { nth: 1, since: p.no, side: s, mark: b }], { keep: { no: p.no, mark: a }, last: p.i + 1, hints: ['As soon as', 'in the box', on(s)] }); } },
  { id: 'k4', level: 2, box: 'full', bands: 'B', make: (e, rnd) => { const s = pick(SIDES, rnd), a = 'Swap this piece for the one in the box', b = `put that one ${on(s)}`; return order(`${a} and ${b}.`, [{ no: e.win[0].no, box: true, mark: a }, { no: e.box.no, side: s, mark: b }], { keep: { no: e.win[0].no, mark: a }, last: 1, hints: ['Swap', 'that one', on(s)] }); } },
  { id: 'k5', level: 2, box: 'full', bands: 'B', make: (e, rnd) => { const s = pick(SIDES, rnd), a = 'The piece in the box has waited long enough', b = `Put it ${on(s)}`; return order(`${a}. ${b}.`, [{ no: e.box.no, side: s, mark: a, mark2: b }], { last: 1, hints: ['in the box', on(s)] }); } },
  { id: 'i1', level: 2, big: true, make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const p = d[0], s = pick(SIDES, rnd), a = `Keep the ${col(p)} piece in the box`, b = `you put two other pieces ${on(s)}`; return order(`${a} while ${b}.`, [{ no: p.no, box: true, mark: a }, { nth: 1, since: p.no, side: s, mark: b }, { nth: 2, since: p.no, side: s, mark: b }], { keep: { no: p.no, mark: a }, last: p.i + 2, hints: ['while', 'two other pieces', on(s)] }); } },
  { id: 'i2', level: 2, big: true, box: 'empty', bands: 'A', make: (e, rnd) => { const p = e.win[0], s = pick(SIDES, rnd), a = 'this piece in the box', b = `the next one ${on(s)}`, c = `the one after that ${on(other(s))}`; return order(`Put ${a}, ${b} and ${c}.`, [{ no: p.no, box: true, mark: a }, { nth: 1, since: p.no, side: s, mark: b }, { nth: 2, since: p.no, side: other(s), mark: c }], { keep: { no: p.no, mark: a }, last: 2 }); } },
  { id: 'i3', level: 2, big: true, box: 'full', bands: 'A', make: (e, rnd) => { const p = e.win[0], s = pick(SIDES, rnd), a = 'this piece in the box', b = `The one that comes out goes ${on(s)}`, c = `the next one goes ${on(other(s))}`; return order(`Put ${a}. ${b}, and ${c}.`, [{ no: p.no, box: true, mark: a }, { nth: 1, since: p.no, side: s, mark: b }, { nth: 2, since: p.no, side: other(s), mark: c }], { keep: { no: p.no, mark: a }, last: 2 }); } },
  { id: 'i4', level: 2, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d) return null; const [p, q] = d, s = pick(SIDES, rnd), u = `only after the ${col(q)} one is down ${on(s)}`, c = `The ${col(p)} piece goes ${on(other(s))}`; return order(`${c}, but ${u}.`, [{ no: q.no, side: s, mark: u }, { no: p.no, side: other(s), after: q.no, mark: c, early: u }], { last: q.i + 2, hints: [on(other(s)), 'only after', on(s)] }); } },
  // level 3: stones
  { id: 's1', level: 3, bands: 'A', make: (e, rnd) => { const i = e.win.findIndex((p) => p.stone >= 0); if (i < 1 || i > 3) return null; const s = pick(SIDES, rnd), a = `the next piece with a stone in it ${on(s)}`, b = `the piece after it ${on(other(s))}`; return order(`Put ${a} and ${b}.`, [{ no: e.win[i].no, side: s, mark: a }, { no: e.win[i + 1].no, side: other(s), mark: b }], { last: i + 1, hints: ['with a stone', on(s), 'after it', on(other(s))] }); } },
  { id: 's2', level: 3, make: (e, rnd) => { const n = stonesIn(e), gap = n[0] - n[1]; if (Math.abs(gap) < 2) return null; const d = named(e, rnd, 1, { to: 2 }); if (!d) return null; const more = flip(rnd), m = `on the side with ${more ? 'more' : 'fewer'} stones`; return order(`Put the ${col(d[0])} piece ${m}.`, [{ no: d[0].no, stones: more ? 'more' : 'fewer', mark: m }], { last: d[0].i, hints: [more ? 'more stones' : 'fewer stones'] }); } },
  { id: 's3', level: 3, make: (e, rnd) => { const p = e.win[0]; if (!rare(e, p, (v) => v.kindOn.size > 0)) return null; return order('Put this piece on top of a stone.', [{ no: p.no, touch: 'on', kind: 'any', mark: 'on top of a stone' }], { last: 0 }); } },
  { id: 's4', level: 3, bands: 'A', make: (e, rnd) => { const p = e.win[0]; if (!rare(e, p, (v) => v.kindBy.size > 0)) return null; return order('Put this piece down next to a stone.', [{ no: p.no, touch: 'by', kind: 'any', mark: 'next to a stone' }], { last: 0 }); } },
  { id: 's5', level: 3, bands: 'A', make: (e, rnd) => { const d = [e.win[0], e.win[1]]; if ((d[0].stone >= 0) === (d[1].stone >= 0)) return null; const s = pick(SIDES, rnd), a = `the one with a stone goes ${on(s)}`, b = `the other ${on(other(s))}`; return order(`Look at this piece and the next one: ${a}, ${b}.`, d.map((p) => (p.stone >= 0 ? { no: p.no, side: s, mark: a } : { no: p.no, side: other(s), mark: b })), { last: 1, hints: ['with a stone', on(s), 'the other', on(other(s))] }); } },
  { id: 't1', level: 3, bands: 'B', make: (e, rnd) => { const s = pick(SIDES, rnd), t = other(s), a = `If this piece has a stone, it goes ${s}`, b = `otherwise, it goes ${t}`, c = 'Do the same with the next one', d = [e.win[0], e.win[1]]; if (d.every((p) => p.stone < 0) && rnd() < 0.7) return null; return order(`${a}; ${b}. ${c}.`, d.map((p, i) => { const m = p.stone >= 0 ? a : b; return { no: p.no, side: p.stone >= 0 ? s : t, mark: i ? c : m, mark2: m }; }), { last: 1, hints: ['If this piece has', `goes ${s}`, 'otherwise', `goes ${t}`, 'the same'] }); } },
  { id: 't2', level: 3, bands: 'B', make: (e, rnd) => { const all = e.b.filter((v) => v >= STONE), kinds = new Set(all); if (kinds.size < 2) return null; const p = e.win[0], crack = flip(rnd), kind = crack ? CRACKED : STONE, m = crack ? 'that has already cracked' : "that hasn't cracked yet"; if (!rare(e, p, (v) => v.kindAll.has(kind), 0.4)) return null; return order(`This piece must touch a stone ${m}.`, [{ no: p.no, touch: 'all', kind: crack ? 'cracked' : 'whole', mark: m }], { last: 0 }); } },
  { id: 't3', level: 3, bands: 'B', make: (e, rnd) => { const i = e.win.findIndex((p, k) => k > 0 && p.stone >= 0), s = pick(SIDES, rnd); if (i < 1 || i > 3 || e.win[0].stone >= 0) return null; const a = `Put the next piece that has a stone in it ${on(s)}`, b = `The piece before it should go ${on(other(s))}`; return order(`${a}. ${b}.`, [{ no: e.win[i].no, side: s, mark: a }, { no: e.win[i - 1].no, side: other(s), mark: b }], { last: i, hints: ['has a stone', on(s), 'before it', on(other(s))] }); } },
  { id: 'u1', level: 3, big: true, bands: 'A', make: (e, rnd) => { const d = e.win.slice(0, 3), n = d.filter((p) => p.stone >= 0).length; if (n < 1 || n > 2) return null; const s = pick(SIDES, rnd), a = `pieces with a stone go ${s}`, b = `the others go ${other(s)}`; return order(`Sort this piece and the next two: ${a}, and ${b}.`, d.map((p) => (p.stone >= 0 ? { no: p.no, side: s, mark: a } : { no: p.no, side: other(s), mark: b })), { last: 2, hints: ['with a stone', `go ${s}`, 'the others', `go ${other(s)}`] }); } },
  { id: 'u2', level: 3, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { from: 2, to: 5 }); if (!d || e.win.slice(0, d[0].i).filter((p) => p.stone >= 0).length < 1) return null; const s = pick(SIDES, rnd), c = col(d[0]), t = other(s), a = `pieces with a stone go ${on(s)}`, b = `the others ${on(t)}`; return order(`Until the ${c} piece comes, ${a} and ${b}.`, e.win.slice(0, d[0].i).map((p) => (p.stone >= 0 ? { no: p.no, side: s, mark: a } : { no: p.no, side: t, mark: b })), { last: d[0].i - 1, hints: ['Until', 'with a stone', on(s), 'the others', on(t)] }); } },
  { id: 'u3', level: 3, big: true, make: (e, rnd) => { const i = e.win.findIndex((p) => p.stone >= 0); if (i < 1 || i > 2) return null; const p = e.win[i], s = pick(SIDES, rnd), a = 'The next piece with a stone in it must wait in the box', b = `two other pieces ${on(s)}`; return order(`${a} while you put ${b}.`, [{ no: p.no, box: true, mark: a }, { nth: 1, since: p.no, side: s, mark: b }, { nth: 2, since: p.no, side: s, mark: b }], { keep: { no: p.no, mark: a }, last: i + 2, hints: ['with a stone', 'in the box', 'while', b] }); } },
];
const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');
export const framesOf = (level, grade, big = false) => FRAMES.filter((f) => f.level === level && !!f.big === big && (!f.bands || f.bands === bandOf(grade)));
/** Would a child who only builds well, and reads nothing, do what the order says? Two tries: the best place for every piece, and nearly the best. */
function lucky(q, e, rnd) {
  for (const noise of [0, 2.5]) {
    const wall = { b: [...e.b], own: [...e.own] }, w = new Watch(q);
    for (const p of e.win.slice(0, q.last + 1)) {
      let best = null, low = 1e9; for (const x of places(wall, p.k, p.no, p.stone)) { const t = { b: [...wall.b], own: [...wall.own] }, v = worth(t, settle(t, x.p).rows) + rnd() * noise; if (v < low) { low = v; best = x.p; } }
      if (!best) break; const said = w.tell({ type: 'land', no: p.no, v: look(wall, best), wall: { b: [...wall.b], own: [...wall.own] } }); if (said) { if (said.ok) return true; break; } settle(wall, best);
    }
  }
  return false;
}
/** Makes the first order of `ids` that asks for more than good building (lucky), is true and possible now; when none is, any short order of level 1. e: { win, box, b, own }. */
export function makeOrder({ ids, e, grade = 6, rnd = Math.random }) {
  let spare = null;
  for (const id of [...ids, ...framesOf(1, grade).map((f) => f.id)]) {
    const f = FRAMES.find((x) => x.id === id); if (!f || (f.box === 'empty' && e.box) || (f.box === 'full' && !e.box)) continue;
    for (let i = 0; i < 4; i++) { const q = f.make(e, rnd); if (!q) continue; const o = { ...q, id, big: !!f.big, at: e.win[0].no }; if (!lucky(q, e, rnd)) return o; spare = spare || o; }
  }
  return spare;
}
/** The frames of the five orders: one to warm up, three with the idea of the level, a big one. choose(list of ids, how many) → ids (pickFresh). Every
 *  step is a list: the first one that is possible at that moment is used. */
export function planOf(level, grade, choose) {
  const ids = (l, big) => framesOf(l, grade, big).map((f) => f.id), warm = ids(1, false), own = ids(level, false), big = ids(level, true), mine = choose(own, own.length), start = level === 1 ? ['a1'] : choose(warm, warm.length), end = choose(big, big.length), turn = (n) => [...mine.slice(n), ...mine.slice(0, n)];
  return [{ ids: start }, { ids: turn(0).filter((x) => level > 1 || x !== 'a1') }, { ids: turn(1).filter((x) => level > 1 || x !== 'a1') }, { ids: turn(2).filter((x) => level > 1 || x !== 'a1') }, { ids: [...end, ...mine] }];
}

// ---------------------------------------------------------------- is it done?
/** Watches one order. tell(ev) gives null (go on), { ok: true }, { void: true } (nobody can judge it: the wall it speaks of is gone) or
 *  { ok: false, mark, line }. Events: { type: 'hold', no } and { type: 'land', no, v: look(…), wall: the wall BEFORE the piece became a part of it }.
 *  A must: no (which piece) or nth + since (the n-th piece that comes down after `since` went into the box); side, stand ('up'/'flat'), wall, on (lies
 *  on piece …), stones ('more'/'fewer'), touch + kind (stones), box, after. */
export class Watch {
  constructor(q) { this.q = q; this.done = q.musts.map(() => false); this.landed = []; this.held = new Map(); }
  get count() { return this.done.filter(Boolean).length; }
  tell(ev) {
    const { q, done } = this;
    if (ev.type === 'hold') { if (!this.held.has(ev.no)) this.held.set(ev.no, this.landed.length); q.musts.forEach((m, i) => { if (m.box && m.no === ev.no) done[i] = true; }); return done.every(Boolean) ? { ok: true } : null; }
    this.landed.push(ev.no); const sent = (no) => (this.held.has(no) ? this.landed.length - this.held.get(no) : 0);
    if (q.keep && q.keep.no === ev.no) return no(q.keep.mark, 'That piece came down too early.');
    for (let i = 0; i < q.musts.length; i++) {
      const m = q.musts[i]; if (done[i] || !(m.nth ? sent(m.since) === m.nth : m.no === ev.no)) continue;
      if (m.on && !ev.wall.own.includes(m.on)) return { void: true };
      const bad = faults(m, ev, this); if (bad) return no(bad.mark, bad.line); done[i] = true;
    }
    if (done.every(Boolean)) return { ok: true };
    if (this.landed.length > q.last + 5) { const m = q.musts[done.indexOf(false)]; return no(m.mark, 'I waited, but nothing came.'); }
    return null;
  }
}
const no = (mark, what) => ({ ok: false, mark, line: `${what} I said: "${mark}".` });
const WHERE = { left: 'That piece is on the left.', right: 'That piece is on the right.', '': 'That piece is across the middle.' };
/** The first thing that is wrong with a piece: null, or { mark, line }. */
function faults(m, { v, wall }, w) {
  const mk = m.mark2 || m.mark;
  if (m.box) return { mark: m.mark, line: "That piece didn't go in the box." };
  if (m.after && !w.landed.slice(0, -1).includes(m.after)) return { mark: m.early, line: 'That piece came down too early.' };
  if (m.stand && v.stand !== m.stand) return { mark: m.mark, line: v.stand === 'up' ? 'That piece is standing up.' : 'That piece is lying flat.' };
  if (m.side && v.side !== m.side) return { mark: mk, line: WHERE[v.side] };
  if (m.wall && v.wall !== m.wall) return { mark: mk, line: `That piece doesn't touch the ${m.wall} wall.` };
  if (m.on && !v.on.has(m.on)) return { mark: mk, line: `That piece isn't on the ${m.onName} one.` };
  if (m.stones) { const n = stonesIn(wall), more = n[0] === n[1] ? '' : n[0] > n[1] ? 'left' : 'right', s = !more ? '' : m.stones === 'more' ? more : other(more); if (v.side === '') return { mark: mk, line: WHERE[''] }; if (s && v.side !== s) return { mark: mk, line: `There are ${m.stones === 'more' ? 'fewer' : 'more'} stones ${on(v.side)}.` }; }
  if (m.touch) { const set = m.touch === 'on' ? v.kindOn : m.touch === 'by' ? v.kindBy : v.kindAll, ok = m.kind === 'any' ? set.size > 0 : set.has(m.kind === 'cracked' ? CRACKED : STONE); if (!ok) return { mark: mk, line: set.size ? 'That is a different stone.' : m.touch === 'on' ? "That piece isn't on a stone." : m.touch === 'by' ? "That piece isn't next to a stone." : "That piece doesn't touch a stone like that." }; }
  return null;
}

// ---------------------------------------------------------------- what Max says
export const CHEER = ['Perfect! That is just right.', 'Well done! That part fits.', 'Good work, builder!', 'Yes! Look at it now.', 'Great! You read every word.'];
export const FREE = ['Build your wall. A full row makes it taller.', 'No order now. Fill the rows!', 'Keep building! My next order is coming soon.', 'No hurry now. Can you fill two rows at once?'];
export const LAST = (n) => (n === 1 ? 'All my orders are done. One more row and we can open the door!' : `All my orders are done. ${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || 'A few'} more rows and we can open the door!`);
export const CRANE = ['Too high! My crane will take the top away.', 'Too high again! This is the last time my crane can help.'];
export const HELPED = 'My crane built the last rows for you. The building is ready!';
export const FULL = 'The wall is too high, and my crane is tired.', LOST = 'That wall is gone now. I will give you a new order.';
export const ASK = 'Which word fits? Then you can choose your next piece!', CHOOSE = 'That is the word! Now choose your next piece.';

/** A sentence with a gap about a word the child got for a row: { card, text, opts: three cards, a }, or null. Only words whose examples stand no other
 *  word of the unit (gapChoices) are asked. */
export function makeGap(words, cards, asked, rnd = Math.random) {
  for (const c of mixed(words.filter((x) => !asked.includes(x.id) && exampleOf(x.id)), rnd)) {
    const near = new Set(gapChoices(c.id)), pool = [...new Map([...words, ...cards].map((x) => [x.id, x])).values()].filter((x) => x.id !== c.id && x.id.split(':')[0] === c.id.split(':')[0] && near.has(x.id.slice(x.id.indexOf(':') + 1)) && x.word.length < 19);
    const wrong = [...mixed(pool.filter((x) => words.some((w) => w.id === x.id)), rnd), ...mixed(pool.filter((x) => !words.some((w) => w.id === x.id)), rnd)].slice(0, 2); if (wrong.length < 2) continue;
    const opts = mixed([c, ...wrong], rnd); return { card: c, text: exampleOf(c.id), opts, a: opts.indexOf(c) };
  }
  return null;
}
/** The next seven pieces: one of each colour, in any order; at level 3 some carry a stone. no: the number of the first one. */
export function bagOf(no, stones, rnd = Math.random) { return mixed([0, 1, 2, 3, 4, 5, 6], rnd).map((k, i) => ({ k, no: no + i, stone: stones && rnd() < stones ? Math.floor(rnd() * 4) % 4 : -1 })); }

/** Moves for a player made of rules: how good is a wall? (lower is better: height, holes, bumps, rows) */
export function worth(wall, rows = 0) {
  let holes = 0, bumps = 0, high = 0, sum = 0, last = -1; for (let x = 0; x < W; x++) { let top = 0; for (let y = 0; y < H; y++) if (wall.b[y * W + x]) { top = H - y; break; } for (let y = H - top; y < H; y++) if (!wall.b[y * W + x]) holes += 1; sum += top; high = Math.max(high, top); if (last >= 0) bumps += Math.abs(top - last); last = top; } return 0.51 * sum + 0.9 * holes + 0.18 * bumps + 0.2 * high - 1.4 * rows;
}
export { shift };

/** For tests/deep_print.mjs: orders of a level as a person would read them, with the pieces that come; the answer apart. */
export function sample(level, grade, rnd) {
  const show = (p) => PIECES[p.k] + (p.stone >= 0 ? ' WITH A STONE' : ''), out = [];
  for (const f of [...framesOf(level, grade), ...framesOf(level, grade, true)]) for (let n = 0, k = 0; k < 400 && n < 1; k++) {
    const R = RULES[level], wall = newWall(), all = [...bagOf(1, R.stones, rnd), ...bagOf(8, R.stones, rnd)], start = Math.floor(rnd() * 5) + 6; let i = 0;
    for (; i < start && i < 8; i++) { const list = places(wall, all[i].k, all[i].no, all[i].stone); let best = null, w = 1e9; for (const q of list) { const t = { b: [...wall.b], own: [...wall.own] }, r = settle(t, q.p).rows, v = worth(t, r) + rnd() * 3; if (v < w) { w = v; best = q; } } if (best) settle(wall, best.p); }
    const full = R.box && f.box !== 'empty' && (f.box === 'full' || rnd() < 0.4), box = full ? all[i++] : null, win = [...all, ...bagOf(15, R.stones, rnd)].slice(i, i + WIN), e = { ...wall, win, box }, q = makeOrder({ ids: [f.id], e, grade, rnd }); if (!q || q.id !== f.id) continue;
    const state = level >= 3 ? `\n   stones in the wall: left ${stonesIn(wall)[0]}, right ${stonesIn(wall)[1]}` : ''; n += 1;
    out.push({ id: f.id, ask: `in the crane: ${show(win[0])}; then: ${win.slice(1, 5).map(show).join(', ')}${R.box ? `; in the box: ${box ? show(box) : 'nothing'}` : ''}${state}\n   "${q.text}"`, answer: q.musts.map((m) => { const p = [...win, box].find((x) => x && x.no === m.no), who = m.nth ? `piece number ${m.nth} that comes down after the ${show([...win, box].find((x) => x && x.no === m.since))} piece is in the box` : show(p); return `${who}: ${[m.box && 'into the box', m.side, m.stand && `stand ${m.stand}`, m.wall && `touches the ${m.wall} wall`, m.on && `on the ${m.onName} one`, m.stones && `side with ${m.stones} stones`, m.touch && `touches a stone (${m.touch}, ${m.kind})`, m.after && 'after the other one'].filter(Boolean).join(', ') || 'comes down'}`; }).join(' | ') + (q.keep ? ` | not before that: ${show([...win, box].find((x) => x && x.no === q.keep.no))}` : '') });
  }
  return out;
}
