// (22/12, turn 141) Max the Builder, the deeper falling blocks (docs/KE_HOACH_MINI_GAME_SAU.md, 2.4), levels 1-3; (23/12, turn 144) levels 4-6. Pure rules and
// sentences; the board is ui/deep/blocks.js. Without levels (or when something breaks) the old blocksGame of ui/arcade.js runs.
//
// A visit has 5 building orders; between them the child builds freely. A cleared row is a course of bricks of Max's building, an order done right is a
// part of it (door, windows, roof, flag), an order gone wrong puts something silly there. Five orders and the rows of the level: the visit ENDS WITH A WIN.
// AN ORDER is a list of `musts`, each about ONE piece (by its number in the stream, never by its colour alone), with the words of the sentence that ask
// for it (mark). A FRAME makes an order out of what really comes: make({ win: the piece in the crane and the next ones, box, board }, rnd) gives null when
// the sentence would not be true, not be clear or not be possible just now. So the pieces never change under the child's eyes and every "the red piece"
// means one piece. New levels: more frames with level: 4…, a row in LEVELS and in RULES.
// Level 4: the well begins with an old wall and a chest in its lowest row; orders with "don't"; a cat sleeps in the wall. Level 5: after an order the ground
// comes up with a hole in it; the order tells in which column, and whoever keeps that column free gets it dug open and a long piece for it (rise). Level 6:
// every order has three parts, an order done right turns the next piece to gold (it fills the rows it touches), a floor of the tower for every order.
import { W, H, cells, fits, spawn, shift, drop } from '../blocks.js';
import { exampleOf, gapChoices } from '../examples.js';

export const TITLE = 'Max the Builder', ROUNDS = 5, NEED = 4, WIN = 6, STONE = 8, CRACKED = 9, OLD = 10, CHEST = 11, GOLD = 12, EARTH = 13, CRANES = 2, HALF = W / 2, RISE = 2, SINK = 3, HOLD = 3, LONGEST = 104;
/** The colours of the pieces of core/blocks.js, as Max calls them. */
export const PIECES = ['light blue', 'yellow', 'purple', 'green', 'red', 'dark blue', 'orange'];
export const LEVELS = [
  { en: 'Left and right', vi: 'Bên trái, bên phải', goal: 'Đúng 4 trên 5 lời dặn và xây 4 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Không cần tới cần cẩu cứu',
    idea: { en: 'Fill the rows, and put each piece where Max wants it.', vi: 'Xây cho kín hàng, và đặt đúng khối, đúng bên bác Max dặn. Vạch giữa chia trái và phải.' } },
  { en: 'The box', vi: 'Chiếc hộp để dành', goal: 'Đúng 4 trên 5 lời dặn và xây 6 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Xóa 2 hàng một lúc, không cần cẩu cứu',
    idea: { en: 'Not now? Put the piece in the box and use it later.', vi: 'Chưa dùng thì cất khối vào hộp (phím C hoặc chạm vào hộp), lát nữa đổi lại lấy ra.' } },
  { en: 'Stone bricks', vi: 'Gạch đá', goal: 'Đúng 4 trên 5 lời dặn và xây 6 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Phá vỡ 3 viên đá, không cần cẩu cứu',
    idea: { en: 'A stone needs two full rows. The first one only cracks it!', vi: 'Hàng kín lần đầu chỉ làm đá nứt; kín thêm lần nữa đá mới vỡ.' } },
  { en: 'The old wall', vi: 'Bức tường cổ', goal: 'Đúng 4 trên 5 lời dặn và mở được rương', clean: 'Đúng cả 5 lời dặn', skill: 'Mèo ngủ yên, mở rương trước lời dặn thứ 5',
    idea: { en: 'Dig down to the chest! Every full row and every good order breaks an old row.', vi: 'Mỗi hàng kín, mỗi lời dặn làm đúng: vỡ một hàng gạch cũ. Đào tới rương nhé! Coi chừng chữ don’t.' } },
  { en: 'Rising ground', vi: 'Đất trồi lên', goal: 'Đúng 4 trên 5 lời dặn và xây 15 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Khối dài được tặng xóa 4 hàng một lúc',
    idea: { en: 'The ground comes up with a hole in it. Read where, and keep that column free!', vi: 'Đất sắp trồi lên và chừa một lỗ. Đọc xem lỗ ở cột nào, để trống cột đó 3 khối: con sẽ được khối dài!' } },
  { en: "Max's tower", vi: 'Tòa tháp của bác Max', goal: 'Đúng 4 trên 5 lời dặn và xây 20 hàng', clean: 'Đúng cả 5 lời dặn', skill: 'Bốn khối vàng, mỗi khối lấp 3 hàng một lúc',
    idea: { en: 'Do all three things, and the next piece turns to gold!', vi: 'Mỗi lời dặn có ba việc. Đúng cả ba thì được khối vàng: hàng nào nó chạm vào là đầy ngay!' } },
];
/** What a level plays with. fall: seconds for one step at the start; it gets a little faster with every row, never below `floor`. Levels 4-6 step more slowly:
 *  the wall is high there (half the way to fall) and there is more to think about; a child who is quick drops the piece anyway. */
export const RULES = [null, { rows: 4, free: 2, box: false, stones: 0, fall: 0.5, floor: 0.3 }, { rows: 6, free: 3, box: true, stones: 0, fall: 0.46, floor: 0.28 }, { rows: 6, free: 3, box: true, stones: 0.42, fall: 0.44, floor: 0.27 },
  { rows: 9, free: 6, box: true, stones: 0, fall: 0.8, floor: 0.62, ruin: true, cranes: 3 }, { rows: 15, free: 5, box: true, stones: 0, fall: 0.72, floor: 0.55, rise: 3 }, { rows: 20, free: 6, box: true, stones: 0, fall: 0.72, floor: 0.55, rise: 2, gold: true }];
export const HELPER = { en: 'I will underline the important words, and my crane will be slower.', vi: 'Bác Max gạch chân những chữ quan trọng và cho khối rơi chậm hơn. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'crack:làm nứt; nứt|cracks:làm nứt|cracked:đã nứt|swap:đổi chỗ, tráo|lay:đặt nằm|flat:nằm ngang, phẳng|sort:phân loại|whichever:cái nào cũng được, cái nào mà|against:dựa sát vào|chimney:ống khói|lighthouse:ngọn hải đăng|wait:chờ|builder:thợ xây|mole:chuột chũi|moles:những con chuột chũi|dig:đào|cellar:tầng hầm|column:cột|columns:các cột|outer:ngoài cùng|instead:thay vào đó|anywhere:bất cứ đâu|opposite:đối diện';
export const NAMES = ['Max', 'Tobias'];

// ---------------------------------------------------------------- the wall
export const newWall = () => ({ b: new Array(W * H).fill(0), own: new Array(W * H).fill(0) });
/** A piece of the stream: no (its number), k (its shape and colour), stone (which of its four bricks is a stone, -1: none). */
export const pieceAt = (p) => ({ ...spawn(p.k), no: p.no, stone: p.stone, ...extras(p) });
/** What stays with a piece in the box: it is made of gold, it was a present of the mole. */
export const extras = (p) => ({ ...(p.gold ? { gold: true } : {}), ...(p.gift ? { gift: true } : {}) });
const isStone = (v) => v === STONE || v === CRACKED;
/** Does a piece lie another way round than it came? (A square never does, a long one looks the same after half a turn.) */
export const turned = (p) => p.k !== 1 && (p.k === 0 || p.k === 3 || p.k === 4 ? p.r % 2 : p.r % 4) !== 0;
/** What can be said about a piece on its place, before it is part of the wall. */
export function look(wall, p) {
  const cs = cells(p), xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1, left = Math.min(...xs), right = Math.max(...xs), mine = (x, y) => cs.some((q) => q[0] === x && q[1] === y);
  let fills = 0, onOld = false; for (const y of new Set(ys)) { if (y < 0) continue; let all = true; for (let x = 0; x < W && all; x++) if (!wall.b[y * W + x] && !mine(x, y)) all = false; if (all) fills += 1; } for (const [x, y] of cs) if (y >= -1 && y + 1 < H && !mine(x, y + 1) && wall.b[(y + 1) * W + x] === OLD) onOld = true;
  const on = new Set(), kindOn = new Set(), kindBy = new Set(), kindAll = new Set(); for (const [x, y] of cs) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const u = x + dx, v = y + dy; if (u < 0 || u >= W || v < 0 || v >= H || mine(u, v)) continue; const i = v * W + u, kind = wall.b[i]; if (!kind) continue; if (dy > 0) on.add(wall.own[i]); if (isStone(kind)) { kindAll.add(kind); if (dy > 0) kindOn.add(kind); else if (dx) kindBy.add(kind); } }
  return { no: p.no, k: p.k, cells: cs, side: right < HALF ? 'left' : left >= HALF ? 'right' : '', stand: h > w ? 'up' : h < w ? 'flat' : '', wall: left === 0 ? 'left' : right === W - 1 ? 'right' : '', on, kindOn, kindBy, kindAll, fills, onOld, turned: turned(p) };
}
/** Puts the piece into the wall and clears the full rows. A stone in a full row only cracks and stays where it is while the bricks around it go and
 *  what was above them comes down; a cracked stone goes like a brick. Gives back { rows, cracked, broken, full (the wall before anything was cleared),
 *  burst: [cells that go], fell: how many rows each cell of the new wall came down } for the picture. */
export function settle(wall, p) {
  const { b, own } = wall; cells(p).forEach(([x, y], i) => { if (y >= 0) { b[y * W + x] = p.gold ? GOLD : i === p.stone ? STONE : p.k + 1; own[y * W + x] = p.no; } });
  if (p.gold) for (const y of new Set(cells(p).map((q) => q[1]))) if (y >= 0) for (let x = 0; x < W; x++) if (!b[y * W + x]) { b[y * W + x] = GOLD; own[y * W + x] = p.no; }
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
export const stonesIn = (wall) => { const n = [0, 0]; wall.b.forEach((v, i) => { if (isStone(v)) n[i % W < HALF ? 0 : 1] += 1; }); return n; };
/** Every place where a piece can come to rest: [{ r, x, p }]. */
export function places(wall, k, no = 0, stone = -1) {
  const out = [], seen = new Set(); for (let r = 0; r < (k === 1 ? 1 : 4); r++) for (let x = -2; x < W; x++) { let q = { k, r, x, y: -1, no, stone }; if (!fits(wall.b, q)) continue; q = drop(wall.b, q); const id = cells(q).map(([a, b]) => b * W + a).sort((a, b) => a - b).join(); if (seen.has(id) && stone < 0) continue; seen.add(id); out.push({ r, x, p: q }); } return out;
}

/** The old walls of level 4, the upper row first: '#' an old brick, '.' a gap, 'C' the chest. Half of the visits see them the other way round. */
export const RUINS = [
  ['####...###', '###...####', '##...#####', '#...######', '##...#####', '####..####', '#####...##', '######..##', '.CC####..#'],
  ['##...#####', '#...######', '##..######', '###...####', '#####..###', '######...#', '#####...##', '####..####', '#..##CC###'],
  ['######...#', '#####...##', '####...###', '###..#####', '#...######', '...#######', '##..######', '###...####', '##CC#...##'],
  ['...#######', '#...######', '##...#####', '####..####', '#####...##', '#######...', '######..##', '####...###', '#..#####CC'],
  ['#####..###', '####...###', '#####...##', '#######..#', '######...#', '####..####', '###...####', '#...######', '##...#CC##'],
  ['###...####', '####...###', '######..##', '#######...', '######...#', '####...###', '###..#####', '##...#####', 'CC###...##'],
  ['#...######', '##...#####', '####..####', '#####...##', '####...###', '##..######', '#...######', '###...####', '#CC##...##'],
  ['#######...', '#####...##', '####..####', '##...#####', '#...######', '###..#####', '####...###', '######...#', '#...#CC###'],
];
/** Puts an old wall into the well. Gives back how many rows it has. */
export function ruin(wall, rnd = Math.random) { const rows = pick(RUINS, rnd), back = rnd() < 0.5; rows.forEach((r, i) => [...r].forEach((ch, x) => { const at = (H - rows.length + i) * W + (back ? W - 1 - x : x); wall.b[at] = ch === '#' ? OLD : ch === 'C' ? CHEST : 0; wall.own[at] = ch === '.' ? 0 : -1; })); return rows.length; }
/** How many rows of the old wall are left; the left column of the chest, or -1 when it is out. */
export const oldRows = (wall) => { let n = 0; for (let y = 0; y < H; y++) if (wall.b.slice(y * W, y * W + W).some((v) => v === OLD || v === CHEST)) n += 1; return n; };
export const chestAt = (wall) => { const i = wall.b.indexOf(CHEST); return i < 0 ? -1 : i % W; };
/** The first brick from above in a column (H: none). */
export const topOf = (wall, x) => { for (let y = 0; y < H; y++) if (wall.b[y * W + x]) return y; return H; };
/** The ground comes up by n rows of earth with a hole in the columns `cols`. open: those columns were kept free, so everything in them is dug out first
 *  and the holes can be reached from above. More than RISE rows: the moles carry as many of the lowest rows away first, so the wall never goes up by
 *  more than RISE. Gives back the bricks that were dug out: [[x, y, kind]] (their places before the ground came up). */
export function rise(wall, cols, open, n = RISE) {
  const dug = Math.max(0, n - RISE); if (dug) sink(wall, dug);
  const out = []; if (open) for (const x of cols) for (let y = 0; y < H; y++) { const i = y * W + x; if (wall.b[i]) { out.push([x, y - dug, wall.b[i]]); wall.b[i] = 0; wall.own[i] = 0; } }
  for (let k = 0; k < n; k++) { wall.b.splice(0, W); wall.own.splice(0, W); for (let x = 0; x < W; x++) { const hole = cols.includes(x); wall.b.push(hole ? 0 : EARTH); wall.own.push(hole ? 0 : -2); } } return out;
}
/** One row of the old wall breaks: the upper one, with everything in its gaps (the row of the chest comes last). What was above comes down. Gives back
 *  { y, cells: that row as it was } or null when no old row is left. */
export function hammer(wall) {
  const y = Math.floor(wall.b.findIndex((v) => v === OLD || v === CHEST) / W); if (y < 0) return null;
  const cs = wall.b.slice(y * W, y * W + W); wall.b.splice(y * W, W); wall.own.splice(y * W, W); wall.b.unshift(...new Array(W).fill(0)); wall.own.unshift(...new Array(W).fill(0)); return { y, cells: cs };
}
/** The moles take the lowest n rows away: the whole wall goes down. Gives back what was in them. */
export function sink(wall, n = SINK) { const gone = wall.b.slice((H - n) * W); wall.b.length = (H - n) * W; wall.own.length = (H - n) * W; wall.b.unshift(...new Array(n * W).fill(0)); wall.own.unshift(...new Array(n * W).fill(0)); return gone; }

// ---------------------------------------------------------------- small helpers
const SIDES = ['left', 'right'], other = (s) => (s === 'left' ? 'right' : 'left'), pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const up = (s) => s[0].toUpperCase() + s.slice(1), col = (p) => PIECES[p.k];
/** The places in the stream whose colour comes only once in all that can be seen or will soon come, the box included. */
const lone = (e) => e.win.map((p, i) => i).filter((i) => e.win.every((q, j) => j === i || q.k !== e.win[i].k) && !(e.box && e.box.k === e.win[i].k));
/** `n` different pieces with clear names, among the first `to` of the stream, in the order in which they come; null when there are not so many. */
const named = (e, rnd, n, { from = 0, to = 4 } = {}) => { const l = mixed(lone(e).filter((i) => i >= from && i < to), rnd).slice(0, n); return l.length < n ? null : l.sort((a, b) => a - b).map((i) => ({ ...e.win[i], i })); };
/** An order. musts: see check(). keep: { no, mark }, a piece that must not come down before everything else is done. last: the place in the stream of the last piece. */
const order = (text, musts, { keep = null, last = 2, hints = null, ...more } = {}) => ({ text, musts, keep, last, hints: hints || musts.map((m) => m.mark), ...more });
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
  { id: 'c2', level: 1, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d || d.some((p) => p.k === 1)) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `Stand the ${col(p)} piece up ${on(s)}`, b = `Lay the ${col(q)} piece flat ${on(other(s))}`; return order(`${a}. ${b}.`, [{ no: p.no, stand: 'up', side: s, mark: a }, { no: q.no, stand: 'flat', side: other(s), mark: b }], { last: d[1].i }); } },
  { id: 'c5', level: 1, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 3); if (!d) return null; const s = pick(SIDES, rnd), l = mixed(d, rnd), side = [s, other(s), pick(SIDES, rnd)], m = l.map((p, i) => `The ${col(p)} ${i ? 'one' : 'piece'} goes ${side[i]}`); return order(m.join('. ') + '.', l.map((p, i) => ({ no: p.no, side: side[i], mark: m[i] })), { last: d[2].i }); } },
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
  // (25/12, turn 157) c1 names three pieces: too long for the first visit of a child in grade 6, so it waits for level 2
  { id: 'c1', level: 2, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 3); if (!d) return null; const s = pick(SIDES, rnd), [p, q, r] = mixed(d, rnd), a = `The ${col(p)} piece and the ${col(q)} piece go ${on(s)}`, b = `the ${col(r)} piece goes ${on(other(s))}`; return order(`${a}, but ${b}.`, [p, q].map((x) => ({ no: x.no, side: s, mark: a })).concat({ no: r.no, side: other(s), mark: b }), { last: d[2].i, hints: [on(s), 'but', on(other(s))] }); } },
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
// ---------------------------------------------------------------- the frames of levels 4-6
const NTH = ['first', 'second', 'third', 'fourth', 'fifth'];
/** A column seen from the nearer wall: [left or right, how many columns away]. */
const from = (c) => (c < HALF ? ['left', c] : ['right', W - 1 - c]);
/** The ways to name a column; all of them are true of this column only. */
export function colNames(c, more = false) {
  const [s, i] = from(c), out = [`the ${NTH[i]} column from the ${s}`]; if (i === 0) out.push(`the column next to the ${s} wall`); if (i === 4) out.push(`the column just ${s} of the middle line`);
  if (more && i > 0 && i < 4) out.push(`the column between the ${NTH[i - 1]} and the ${NTH[i + 1]} one from the ${s}`); return out;
}
/** Columns in which a hole makes sense: not too much lies there now. */
const lowCols = (e) => Array.from({ length: W }, (_, x) => x).filter((x) => H - topOf(e, x) <= 7);
/** One column for the hole, with its name. */
const hole = (e, rnd, more = false) => { const l = lowCols(e); if (!l.length) return null; const c = pick(l, rnd); return { c, name: pick(colNames(c, more), rnd) }; };
/** Two holes from the same wall, or null. */
const twin = (e, rnd, gap = 1) => { const l = lowCols(e), a = pick(l.length ? l : [0], rnd), [s] = from(a), o = l.filter((x) => from(x)[0] === s && Math.abs(x - a) >= gap); if (!o.length) return null; const b = pick(o, rnd), [p, q] = [a, b].sort((x, y) => from(x)[1] - from(y)[1]); return { s, p, q, a: NTH[from(p)[1]], b: NTH[from(q)[1]] }; };
const keepFree = (cols, mark) => [1, 2, 3].slice(0, HOLD).map((nth) => ({ nth, free: cols, mark: Array.isArray(mark) ? mark[0] : mark, marks: Array.isArray(mark) ? mark : null }));
const holed = (text, cols, mark, hints, more = {}) => order(text, keepFree(cols, mark), { last: HOLD - 1, hints, rise: cols, ...more });
/** The bed of the cat: two columns of nearly the same height in one half of the wall; null when there is none. */
const bed = (e, rnd) => { const l = []; for (let x = 0; x < W - 1; x++) { const a = topOf(e, x), b = topOf(e, x + 1); if (x !== HALF - 1 && Math.abs(a - b) <= 1 && Math.max(a, b) < H && Math.min(a, b) > 4) l.push(x); } if (!l.length) return null; const x = pick(l, rnd); return { x, side: x < HALF ? 'left' : 'right' }; };
/** Three pieces with clear names in the order in which they come, and a side for each. */
const three = (e, rnd) => { const d = named(e, rnd, 3, { to: 5 }); return d && { d, last: d[2].i, s: pick(SIDES, rnd) }; };
const chest = (e) => { const x = chestAt(e); return x < 0 ? null : x < HALF ? 'left' : 'right'; };
FRAMES.push(
  // level 4: don't
  { id: 'd1', level: 4, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d || d[0].k === 1) return null; const s = pick(SIDES, rnd), a = `Don't turn the ${col(d[0])} piece`; return order(`${a}. Put it ${on(s)}.`, [{ no: d[0].no, still: true, side: s, mark: a, mark2: on(s) }], { last: d[0].i, hints: ["Don't turn", on(s)] }); } },
  { id: 'd2', level: 4, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 2 }), at = chest(e); if (!d || !at) return null; const near = rnd() < 0.4, m = near ? 'on the side with the chest' : 'on the side without the chest'; return order(`Put the ${col(d[0])} piece ${m}.`, [{ no: d[0].no, side: near ? at : other(at), chest: true, mark: m }], { last: d[0].i, hints: [near ? 'with the chest' : 'without'] }); } },
  { id: 'd3', level: 4, bands: 'A', make: (e) => { const a = "Don't clear a row with this piece", b = 'Use the next one for that'; return order(`${a}. ${b}.`, [{ no: e.win[0].no, clear: false, mark: a }, { no: e.win[1].no, clear: true, mark: b }], { last: 1, hints: ["Don't clear", 'the next one'] }); } },
  { id: 'd4', level: 4, bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), a = "Don't put this piece or the next one", m = on(s); return order(`${a} ${m}.`, [e.win[0], e.win[1]].map((p) => ({ no: p.no, side: other(s), mark: `${a} ${m}` })), { last: 1, hints: ["Don't", 'or the next one', m] }); } },
  { id: 'd5', level: 4, bands: 'A', make: (e) => { const m = "Don't put this piece on top of an old brick"; return order(`${m}.`, [{ no: e.win[0].no, old: false, mark: m }], { last: 0, hints: ["Don't", 'an old brick'] }); } },
  { id: 'd6', level: 4, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const s = pick(SIDES, rnd), m = "don't put it next to the wall"; return order(`Put the ${col(d[0])} piece ${on(s)}, but ${m}.`, [{ no: d[0].no, side: s, inner: true, mark: on(s), markIn: m }], { last: d[0].i, hints: [on(s), "don't", 'next to the wall'] }); } },
  { id: 'e1', level: 4, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d || d[0].k === 1) return null; const s = pick(SIDES, rnd), m = 'without turning it'; return order(`Put the ${col(d[0])} piece ${on(s)} ${m}.`, [{ no: d[0].no, still: true, side: s, mark: m, mark2: on(s) }], { last: d[0].i, hints: [on(s), m] }); } },
  { id: 'e2', level: 4, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 2 }), at = chest(e); if (!d || !at) return null; const near = rnd() < 0.4, m = near ? 'the side where the chest is hidden' : "the side that doesn't have the chest"; return order(`The ${col(d[0])} piece belongs on ${m}.`, [{ no: d[0].no, side: near ? at : other(at), chest: true, mark: m }], { last: d[0].i, hints: [near ? 'where the chest is' : "doesn't have"] }); } },
  { id: 'e3', level: 4, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { from: 1, to: 4 }); if (!d) return null; const a = "Don't clear any rows", u = `until the ${col(d[0])} piece comes`; return order(`${a} ${u}.`, [{ no: d[0].no, mark: u }], { last: d[0].i, hints: [a, 'until'], bans: [{ until: d[0].no, clear: false, mark: `${a} ${u}` }] }); } },
  { id: 'e4', level: 4, bands: 'B', make: (e) => { const m = 'anywhere except on top of an old brick'; return order(`You can put this piece ${m}.`, [{ no: e.win[0].no, old: false, mark: m }], { last: 0, hints: ['except', 'an old brick'] }); } },
  { id: 'e5', level: 4, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d || d.some((p) => p.k === 1)) return null; const [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `Neither the ${col(p)} nor the ${col(q)} piece should be turned`; return order(`${a}.`, d.map((x) => ({ no: x.no, still: true, mark: a })), { last: d[1].i, hints: ['Neither', 'nor', 'turned'] }); } },
  { id: 'e6', level: 4, bands: 'B', make: (e, rnd) => { const s = pick(SIDES, rnd), a = 'Neither this piece nor the next one', m = `should go ${on(s)}`; return order(`${a} ${m}.`, [e.win[0], e.win[1]].map((p) => ({ no: p.no, side: other(s), mark: `${a} ${m}` })), { last: 1, hints: ['Neither', 'nor the next one', on(s)] }); } },
  { id: 'w1', level: 4, kind: 'cat', bands: 'A', make: (e, rnd) => { const b = bed(e, rnd); if (!b) return null; const m = "on the cat's side", a = "Don't put this piece or the next one"; return order(`${a} ${m}.`, [e.win[0], e.win[1]].map((p) => ({ no: p.no, side: other(b.side), cat: b.x, mark: `${a} ${m}` })), { last: 1, hints: ["Don't", 'or the next one', m], cat: b.x }); } },
  { id: 'w2', level: 4, kind: 'cat', bands: 'A', make: (e, rnd) => { const b = bed(e, rnd); if (!b) return null; const m = 'Put this piece next to the cat', n = "don't put it on top of her"; return order(`${m}, but ${n}.`, [{ no: e.win[0].no, byCat: b.x, cat: b.x, mark: m, mark2: n }], { last: 0, hints: ['next to the cat', "don't", 'on top of her'], cat: b.x }); } },
  { id: 'w5', level: 4, kind: 'cat', bands: 'A', make: (e, rnd) => { const b = bed(e, rnd); if (!b) return null; const m = "Put this piece on the cat's side", n = "don't wake her"; return order(`${m}, but ${n}.`, [{ no: e.win[0].no, side: b.side, cat: b.x, mark: "on the cat's side", markCat: n }], { last: 0, hints: ["on the cat's side", n], cat: b.x }); } },
  { id: 'w3', level: 4, kind: 'cat', bands: 'B', make: (e, rnd) => { const b = bed(e, rnd), d = named(e, rnd, 1, { from: 1, to: 4 }); if (!b || !d) return null; const u = `Until the ${col(d[0])} piece comes`, m = "nothing may land on the cat's side"; return order(`${u}, ${m}.`, [{ no: d[0].no, mark: u }], { last: d[0].i, hints: ['Until', 'nothing', "on the cat's side"], bans: [{ until: d[0].no, side: other(b.side), cat: b.x, mark: m }], cat: b.x }); } },
  { id: 'w4', level: 4, kind: 'cat', bands: 'B', make: (e, rnd) => { const b = bed(e, rnd); if (!b) return null; const m = 'touch the wall that is farther from the cat'; return order(`This piece and the next one must ${m}.`, [e.win[0], e.win[1]].map((p) => ({ no: p.no, wall: other(b.side), cat: b.x, mark: m })), { last: 1, hints: ['This piece and the next one', 'farther from the cat'], cat: b.x }); } },
  { id: 'w6', level: 4, kind: 'cat', bands: 'B', make: (e, rnd) => { const b = bed(e, rnd); if (!b) return null; const m = 'as close to the cat as you can', n = 'without waking her'; return order(`Put this piece ${m} ${n}.`, [{ no: e.win[0].no, byCat: b.x, cat: b.x, mark: m, mark2: n }], { last: 0, hints: [m, n], cat: b.x }); } },
  { id: 'f1', level: 4, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d || d.some((p) => p.k === 1)) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `the ${col(p)} piece ${on(s)}`, b = `the ${col(q)} piece ${on(other(s))}`, m = "don't turn them"; return order(`Put ${a} and ${b}, but ${m}.`, [{ no: p.no, side: s, still: true, mark: m, mark2: a }, { no: q.no, side: other(s), still: true, mark: m, mark2: b }], { last: d[1].i, hints: [on(s), on(other(s)), m] }); } },
  { id: 'f2', level: 4, big: true, box: 'empty', bands: 'A', make: (e) => { const p = e.win[0], a = 'Put this piece in the box', u = "Don't take it out until you clear a row"; return order(`${a}. ${u}.`, [{ no: p.no, box: true, mark: a }, { cleared: true, mark: u }], { keep: { no: p.no, mark: u }, last: 6, hints: ['in the box', "Don't take it out", 'until'] }); } },
  { id: 'g1', level: 4, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2, { to: 3 }); if (!d || d.some((p) => p.k === 1)) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], m = on(s), n = "don't turn either of them"; return order(`The ${col(p)} piece and the ${col(q)} one go ${m}, but ${n}.`, d.map((x) => ({ no: x.no, side: s, still: true, mark: n, mark2: m })), { last: d[1].i, hints: [m, n] }); } },
  { id: 'g2', level: 4, big: true, box: 'empty', bands: 'B', make: (e) => { const p = e.win[0], a = 'Once this piece is in the box, it must stay there', u = "until you've cleared a row"; return order(`${a} ${u}.`, [{ no: p.no, box: true, mark: a }, { cleared: true, mark: u }], { keep: { no: p.no, mark: u }, last: 6, hints: ['stay there', "until you've cleared a row"] }); } },
  { id: 'g3', level: 4, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { from: 1, to: 3 }); if (!d || d[0].k === 1) return null; const s = pick(SIDES, rnd), c = col(d[0]), a = `Nothing may go ${on(s)} until the ${c} piece comes`, b = `Put that one ${on(s)} without turning it`; return order(`${a}. ${b}.`, [{ no: d[0].no, side: s, still: true, mark: 'without turning it', mark2: `Put that one ${on(s)}` }], { last: d[0].i, hints: ['Nothing', 'until', 'without turning it'], bans: [{ until: d[0].no, side: other(s), mark: a }] }); } },
  // level 5: where is the hole? Three pieces long nothing may lie in that column.
  { id: 'm0', level: 5, kind: 'first', make: (e, rnd) => { const l = H - topOf(e, 0), r = H - topOf(e, W - 1), s = l === r ? pick(SIDES, rnd) : l < r ? 'left' : 'right', m = `next to the ${s} wall`; return holed(`A hole is coming ${m}. Keep that column free for three pieces.`, [s === 'left' ? 0 : W - 1], m, [m]); } },
  { id: 'm1', level: 5, bands: 'A', make: (e, rnd) => { const h = hole(e, rnd); return h && holed(`The next hole will be in ${h.name}. Keep it free for three pieces.`, [h.c], h.name, [h.name]); } },
  { id: 'm2', level: 5, bands: 'A', make: (e, rnd) => { const h = hole(e, rnd); return h && holed(`Don't build in ${h.name} for three pieces. The hole will be there.`, [h.c], h.name, ["Don't", h.name]); } },
  { id: 'm3', level: 5, bands: 'A', make: (e, rnd) => { const t = twin(e, rnd); if (!t || t.q - t.p !== (t.s === 'left' ? 1 : -1)) return null; const d = flip(rnd) ? 'left' : 'right', to = d === 'left' ? Math.min(t.p, t.q) : Math.max(t.p, t.q), at = to === t.p ? t.q : t.p, m = `the one on its ${d}`; return holed(`Not ${colNames(at)[0]}, but ${m}: keep that free for three pieces.`, [to], m, ['Not', m]); } },
  { id: 'm4', level: 5, bands: 'A', make: (e, rnd) => { const t = twin(e, rnd); if (!t) return null; const now = flip(rnd), [a, b, c] = now ? [t.a, t.b, t.q] : [t.b, t.a, t.p], m = `the ${b} one`; return holed(`The hole won't be in the ${a} column from the ${t.s}. It will be in ${m}. Keep that free!`, [c], m, ["won't", m]); } },
  { id: 'n1', level: 5, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd, true); return h && holed(`Unless ${h.name} stays empty, the hole will be covered.`, [h.c], h.name, ['Unless', h.name]); } },
  { id: 'n2', level: 5, bands: 'B', make: (e, rnd) => { const t = twin(e, rnd), n = e.win[1], yes = flip(rnd), c = yes ? n.k : pick([0, 1, 2, 3, 4, 5, 6].filter((k) => k !== n.k && k !== e.win[0].k), rnd); if (!t) return null; const [p, q, a, b] = flip(rnd) ? [t.p, t.q, t.a, t.b] : [t.q, t.p, t.b, t.a], m = yes ? `the ${a} column from the ${t.s}` : `the ${b} one`; return holed(`If the next piece is ${PIECES[c]}, the ${a} column from the ${t.s} must stay free; if not, the ${b} one.`, [yes ? p : q], m, [`If the next piece is ${PIECES[c]}`, 'if not']); } },
  { id: 'n3', level: 5, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd, true); return h && holed(`You can build anywhere except in ${h.name}. The hole will be there.`, [h.c], h.name, ['except', h.name]); } },
  { id: 'n4', level: 5, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd); return h && holed(`Whatever you do, leave ${h.name} open until three more pieces are down.`, [h.c], h.name, [h.name, 'until']); } },
  { id: 'v1', level: 5, kind: 'mole', bands: 'A', make: (e, rnd) => { const h = hole(e, rnd); return h && holed(`I'm coming up in ${h.name}. Please keep it free for three pieces.`, [h.c], h.name, [h.name], { who: 'mole' }); } },
  { id: 'v2', level: 5, kind: 'mole', bands: 'A', make: (e, rnd) => { const h = hole(e, rnd); return h && holed(`Please don't put anything in ${h.name}. I'd like to come out there.`, [h.c], h.name, ["don't", h.name], { who: 'mole' }); } },
  { id: 'v3', level: 5, kind: 'mole', bands: 'A', make: (e, rnd) => { const t = twin(e, rnd), l = lowCols(e); if (!t) return null; const c = l.includes(W - 1 - t.p) ? W - 1 - t.p : -1; if (c < 0) return null; const [s] = from(c), m = `the ${t.a} column from the ${s}`; return holed(`I need ${m}, not from the ${t.s}. Keep it free, please!`, [c], m, [m], { who: 'mole' }); } },
  { id: 'x1', level: 5, kind: 'mole', bands: 'B', make: (e, rnd) => { const h = hole(e, rnd, true); return h && holed(`I've dug my way to ${h.name}. Could you leave it open?`, [h.c], h.name, [h.name], { who: 'mole' }); } },
  { id: 'x2', level: 5, kind: 'mole', bands: 'B', make: (e, rnd) => { const t = twin(e, rnd); if (!t) return null; const [a, b, c] = flip(rnd) ? [t.a, t.b, t.q] : [t.b, t.a, t.p], m = `I'll take the ${b} one`; return holed(`I wanted the ${a} column from the ${t.s}, but ${m} instead. Keep it free, please!`, [c], m, ['I wanted', m], { who: 'mole' }); } },
  { id: 'y1', level: 5, kind: 'mole', big: true, bands: 'A', make: (e, rnd) => { const l = lowCols(e), a = pick(l.filter((x) => x < HALF).concat(0), rnd), b = pick(l.filter((x) => x >= HALF).concat(W - 1), rnd), m = `the ${NTH[a]} column from the left`, n = `the ${NTH[W - 1 - b]} from the right`; if (b - a < 2) return null; return holed(`My sister is coming, too! Keep ${m} and ${n} free.`, [a, b], [m, n], [m, n], { who: 'mole' }); } },
  { id: 'y2', level: 5, kind: 'mole', big: true, bands: 'A', make: (e, rnd) => { const t = twin(e, rnd, 2); if (!t) return null; const m = `the ${t.a} and ${t.b} columns from the ${t.s}`; return holed(`There are two of us now. Please keep ${m} free!`, [t.p, t.q], m, ['two of us', m], { who: 'mole' }); } },
  { id: 'z1', level: 5, kind: 'mole', big: true, bands: 'B', make: (e, rnd) => { const l = lowCols(e), a = pick(l.filter((x) => x < HALF).concat(0), rnd), b = pick(l.filter((x) => x >= HALF).concat(W - 1), rnd); if (b - a < 2) return null; const back = flip(rnd), [p, q] = back ? [b, a] : [a, b], m = `the ${NTH[from(p)[1]]} column from the ${from(p)[0]}`, n = `the ${NTH[from(q)[1]]} from the ${from(q)[0]}`; return holed(`I'll take ${m} and my sister ${n}. Leave us room!`, [p, q], [m, n], [m, n], { who: 'mole' }); } },
  { id: 'z2', level: 5, kind: 'mole', big: true, bands: 'B', make: (e, rnd) => { const t = twin(e, rnd, 2); if (!t) return null; const m = `Neither the ${t.a} nor the ${t.b} column from the ${t.s}`; return holed(`${m} may be covered. We're both coming up!`, [t.p, t.q], m, [m], { who: 'mole' }); } },
  // level 6: three things in one order
  { id: 'p1', level: 6, kind: 'easy', bands: 'A', make: (e, rnd) => { const t = three(e, rnd); if (!t) return null; const u = [t.s, other(t.s), flip(rnd) ? t.s : other(t.s)], m = t.d.map((p, i) => `the ${col(p)} ${i ? 'one' : 'piece'} goes ${u[i]}`); return order(`${up(m[0])}, ${m[1]}, and ${m[2]}.`, t.d.map((p, i) => ({ no: p.no, side: u[i], mark: i ? m[i] : up(m[i]) })), { last: t.last, hints: u.map((s, i) => `${col(t.d[i])} ${i ? 'one' : 'piece'} goes ${s}`) }); } },
  { id: 'p2', level: 6, kind: 'easy', bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), a = 'Put this piece in the box', b = `the next two ${on(s)}`, c = "don't turn those two"; if (e.win[1].k === 1 || e.win[2].k === 1 || e.box) return null; return order(`${a} and ${b}, but ${c}.`, [{ no: e.win[0].no, box: true, mark: a }, ...[1, 2].map((nth) => ({ nth, since: e.win[0].no, side: s, still: true, mark: c, mark2: b }))], { keep: { no: e.win[0].no, mark: a }, last: 2, hints: ['in the box', b, c] }); } },
  { id: 'p3', level: 6, bands: 'A', make: (e, rnd) => { const h = hole(e, rnd), d = named(e, rnd, 2); if (!h || !d || d[1].k === 1) return null; const s = pick(SIDES, rnd), a = `Keep ${h.name} free`, b = `The ${col(d[0])} piece goes ${s}`, c = `Don't turn the ${col(d[1])} one`; return order(`${a}. ${b}. ${c}.`, [{ no: d[0].no, side: s, mark: b }, { no: d[1].no, still: true, mark: c }], { last: d[1].i, hints: [h.name, `goes ${s}`, "Don't turn"], bans: [{ free: [h.c], mark: a }], rise: [h.c] }); } },
  { id: 'p4', level: 6, bands: 'A', make: (e, rnd) => { const t = three(e, rnd); if (!t) return null; const [p, q, r] = mixed(t.d, rnd); if (p.k === 1 || q.k === 1) return null; const a = `Stand the ${col(p)} piece up`, b = `lay the ${col(q)} one flat`, c = `put the ${col(r)} one ${on(t.s)}`; return order(`${a}, ${b} and ${c}.`, [{ no: p.no, stand: 'up', mark: a }, { no: q.no, stand: 'flat', mark: b }, { no: r.no, side: t.s, mark: c }], { last: t.last, hints: ['Stand', 'flat', on(t.s)] }); } },
  { id: 'p5', level: 6, bands: 'A', make: (e, rnd) => { const t = three(e, rnd); if (!t || t.d[2].k === 1) return null; const [p, q, r] = t.d, a = `the ${col(p)} piece ${on(t.s)}`, b = `the ${col(q)} one on top of it`, c = `don't turn the ${col(r)} one`; return order(`Put ${a} and ${b}, but ${c}.`, [{ no: p.no, side: t.s, mark: a }, { no: q.no, on: p.no, onName: col(p), mark: b }, { no: r.no, still: true, mark: c }], { last: t.last, hints: [on(t.s), 'on top of it', "don't turn"] }); } },
  { id: 'p6', level: 6, bands: 'A', make: (e, rnd) => { const h = hole(e, rnd), d = named(e, rnd, 2); if (!h || !d) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `Keep ${h.name} free`, b = `The ${col(p)} piece goes ${s}`, c = `the ${col(q)} one ${other(s)}`; return order(`${a}. ${b} and ${c}.`, [{ no: p.no, side: s, mark: b }, { no: q.no, side: other(s), mark: c }], { last: d[1].i, hints: [h.name, `goes ${s}`, `one ${other(s)}`], bans: [{ free: [h.c], mark: a }], rise: [h.c] }); } },
  { id: 'p7', level: 6, bands: 'A', make: (e, rnd) => { const s = pick(SIDES, rnd), u = [s, other(s), flip(rnd) ? s : other(s)], m = [`This piece goes ${u[0]}`, `the next one goes ${u[1]}`, `the one after that goes ${u[2]}`]; return order(`${m[0]}, ${m[1]}, and ${m[2]}.`, u.map((x, i) => ({ no: e.win[i].no, side: x, mark: m[i] })), { last: 2, hints: m }); } },
  { id: 'p8', level: 6, bands: 'A', make: (e, rnd) => { const h = hole(e, rnd), s = pick(SIDES, rnd); if (!h) return null; const a = `Keep ${h.name} free`, b = `This piece goes ${s}`, c = `the next one goes ${other(s)}`; return order(`${a}. ${b}, and ${c}.`, [s, other(s)].map((x, i) => ({ no: e.win[i].no, side: x, mark: [b, c][i] })), { last: 1, hints: [h.name, b, c], bans: [{ free: [h.c], mark: a }], rise: [h.c] }); } },
  { id: 'q1', level: 6, kind: 'easy', bands: 'B', make: (e, rnd) => { const t = three(e, rnd); if (!t) return null; const [p, q, r] = mixed(t.d, rnd); if (p.k === 1 || q.k === 1) return null; const a = `Neither the ${col(p)} nor the ${col(q)} piece should be turned`, c = `the ${col(r)} one must go ${on(t.s)}`; return order(`${a}, and ${c}.`, [p, q].map((x) => ({ no: x.no, still: true, mark: a })).concat({ no: r.no, side: t.s, mark: c }), { last: t.last, hints: ['Neither', 'turned', on(t.s)] }); } },
  { id: 'q2', level: 6, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd), d = named(e, rnd, 2); if (!h || !d || d[1].k === 1) return null; const s = pick(SIDES, rnd), a = `leave ${h.name} empty`, b = `the ${col(d[0])} piece goes ${s}`, c = `the ${col(d[1])} one stands up`; return order(`${up(a)}. ${up(b)}, and ${c}.`, [{ no: d[0].no, side: s, mark: up(b) }, { no: d[1].no, stand: 'up', mark: c }], { last: d[1].i, hints: [h.name, `goes ${s}`, 'stands up'], bans: [{ free: [h.c], mark: up(a) }], rise: [h.c] }); } },
  { id: 'q3', level: 6, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { to: 3 }); if (!d) return null; const n = e.win[d[0].i + 1], yes = flip(rnd), c = yes ? n.k : pick([0, 1, 2, 3, 4, 5, 6].filter((k) => k !== n.k && k !== d[0].k), rnd), s = pick(SIDES, rnd); if (n.k === 1 && !yes) return null; const a = `The ${col(d[0])} piece goes ${s}`, m = yes ? 'it goes there too' : "don't turn it"; return order(`${a}. If the one after it is ${PIECES[c]}, it goes there too; if not, don't turn it.`, [{ no: d[0].no, side: s, mark: a }, yes ? { no: n.no, side: s, mark: m } : { no: n.no, still: true, mark: m }], { last: d[0].i + 1, hints: [`goes ${s}`, `after it is ${PIECES[c]}`, 'if not', "don't turn it"] }); } },
  { id: 'q4', level: 6, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2); if (!d || d[1].k === 1) return null; const s = pick(SIDES, rnd), a = `the ${col(d[0])} piece is down ${on(s)}`, b = `put the ${col(d[1])} one on top of it`, c = 'without turning it'; return order(`As soon as ${a}, ${b} ${c}.`, [{ no: d[0].no, side: s, mark: a }, { no: d[1].no, still: true, on: d[0].no, onName: col(d[0]), mark: c, mark2: b }], { last: d[1].i, hints: [on(s), 'on top of it', c] }); } },
  { id: 'q5', level: 6, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd), d = named(e, rnd, 2); if (!h || !d) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = `Nothing may cover ${h.name}`, b = `The ${col(p)} piece goes ${s}`, c = `the ${col(q)} one ${other(s)}`; return order(`${a}. ${b} and ${c}.`, [{ no: p.no, side: s, mark: b }, { no: q.no, side: other(s), mark: c }], { last: d[1].i, hints: [h.name, `goes ${s}`, `one ${other(s)}`], bans: [{ free: [h.c], mark: a }], rise: [h.c] }); } },
  { id: 'q6', level: 6, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 1, { from: 1, to: 4 }); if (!d || d[0].k === 1) return null; const s = pick(SIDES, rnd), u = `Until the ${col(d[0])} piece comes, everything goes ${on(s)}`, m = 'Stand that one up', n = on(other(s)); return order(`${u}. ${m} ${n}.`, [{ no: d[0].no, stand: 'up', side: other(s), mark: m, mark2: `${m} ${n}` }], { last: d[0].i, hints: ['Until', on(s), 'Stand', n], bans: [{ until: d[0].no, side: s, mark: u }] }); } },
  { id: 'q7', level: 6, kind: 'easy', bands: 'B', make: (e, rnd) => { if (e.win[0].k === 1 || e.win[1].k === 1) return null; const s = pick(SIDES, rnd), a = "Don't turn this piece or the next one", b = `make sure that the one after them goes ${on(s)}`; return order(`${a}, and ${b}.`, [0, 1].map((i) => ({ no: e.win[i].no, still: true, mark: a })).concat({ no: e.win[2].no, side: s, mark: b }), { last: 2, hints: ["Don't turn", 'or the next one', `the one after them goes ${on(s)}`] }); } },
  { id: 'q8', level: 6, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd); if (!h) return null; const s = h.c < HALF ? 'left' : 'right', a = `${up(h.name)} must stay empty`, b = `while this piece and the next one go ${s}`; return order(`${a} ${b}.`, [0, 1].map((i) => ({ no: e.win[i].no, side: s, mark: `this piece and the next one go ${s}` })), { last: 1, hints: ['must stay empty', b], bans: [{ free: [h.c], mark: a }], rise: [h.c] }); } },
  { id: 'r1', level: 6, big: true, bands: 'A', make: (e, rnd) => { const d = named(e, rnd, 2), l = lowCols(e); if (!d || d[1].k === 1 || !l.includes(0) || !l.includes(W - 1)) return null; const s = pick(SIDES, rnd), a = 'keep the first and last columns free', b = `put the ${col(d[0])} piece ${on(s)}`, c = `don't turn the ${col(d[1])} one`; return order(`${up(a)}, ${b} and ${c}.`, [{ no: d[0].no, side: s, mark: b }, { no: d[1].no, still: true, mark: c }], { last: d[1].i, hints: ['the first and last columns', on(s), "don't turn"], bans: [{ free: [0, W - 1], mark: up(a) }], rise: [0, W - 1] }); } },
  { id: 'r2', level: 6, big: true, bands: 'A', make: (e, rnd) => { const h = hole(e, rnd), d = named(e, rnd, 2); if (!h || !d) return null; const [p, q] = mixed(d, rnd), s = pick(SIDES, rnd); if (p.k === 1) return null; const a = `Keep ${h.name} free`, b = `Stand the ${col(p)} piece up`, c = `The ${col(q)} one goes ${s}`; return order(`${a}. ${b}. ${c}.`, [{ no: p.no, stand: 'up', mark: b }, { no: q.no, side: s, mark: c }], { last: d[1].i, hints: [h.name, 'Stand', `goes ${s}`], bans: [{ free: [h.c], mark: a }], rise: [h.c] }); } },
  { id: 'r3', level: 6, big: true, bands: 'B', make: (e, rnd) => { const d = named(e, rnd, 2), l = lowCols(e); if (!d || !l.includes(0) || !l.includes(W - 1)) return null; const s = pick(SIDES, rnd), [p, q] = flip(rnd) ? d : [d[1], d[0]], a = 'Neither outer column may be covered', b = `The ${col(p)} piece and the ${col(q)} one both go ${s}`; return order(`${a}. ${b}.`, d.map((x) => ({ no: x.no, side: s, mark: b })), { last: d[1].i, hints: ['Neither outer column', `both go ${s}`], bans: [{ free: [0, W - 1], mark: a }], rise: [0, W - 1] }); } },
  { id: 'r4', level: 6, big: true, bands: 'B', make: (e, rnd) => { const h = hole(e, rnd), d = named(e, rnd, 1, { from: 1, to: 4 }); if (!h || !d) return null; const s = pick(SIDES, rnd), a = `Keep ${h.name} free`, b = `Everything goes ${s}`, c = `the ${col(d[0])} piece goes ${other(s)}`; return order(`${a}. ${b}, but ${c}.`, [{ no: d[0].no, side: other(s), mark: c }], { last: d[0].i, hints: [h.name, b, c], bans: [{ free: [h.c], mark: a }, { until: d[0].no, side: s, mark: b }], rise: [h.c] }); } },
);
/** Can somebody who builds well and reads everything do it now? Goes through the pieces, each time to the best place that breaks nothing. */
function can(q, e) {
  if (q.musts.some((m) => m.box)) return !q.musts.some((m) => m.cleared) || quickRow(e);
  const wall = { b: [...e.b], own: [...e.own] }, w = new Watch(q);
  for (const p of e.win.slice(0, q.last + 1)) {
    let best = null, low = 1e9; for (const x of places(wall, p.k, p.no, p.stone)) { const ev = { type: 'land', no: p.no, v: look(wall, x.p), wall }, said = w.fork().tell(ev); if (said && !said.ok) continue; const t = { b: [...wall.b], own: [...wall.own] }, v = worth(t, settle(t, x.p).rows) - (ev.v.fills && q.musts.some((m) => m.clear) ? 9 : 0); if (v < low) { low = v; best = x.p; } }
    if (!best) return false; const said = w.tell({ type: 'land', no: p.no, v: look(wall, best), wall: { b: [...wall.b], own: [...wall.own] } }); if (said) return !!said.ok; settle(wall, best);
  }
  return false;
}
/** Would a good builder clear a row with one of the next three pieces after this one, and not with the first of them? */
function quickRow(e) { const wall = { b: [...e.b], own: [...e.own] }; for (let i = 1; i < 4; i++) { const p = e.win[i]; let best = null, low = 1e9, n = 0; for (const x of places(wall, p.k, p.no, p.stone)) { const t = { b: [...wall.b], own: [...wall.own] }, r = settle(t, x.p).rows, v = worth(t, r); if (v < low) { low = v; best = x.p; n = r; } } if (!best) return false; if (n) return i > 1; settle(wall, best); } return false; }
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
/** Makes the first order of `ids` that asks for more than good building (lucky), is true and possible now; when none is, any short order of level 1. easy: the first try may ask for what good building does anyway. e: { win, box, b, own }. */
export function makeOrder({ ids, e, grade = 6, rnd = Math.random, easy = false }) {
  let spare = null, late = null;
  for (const id of [...ids, ...framesOf(1, grade).map((f) => f.id)]) {
    const f = FRAMES.find((x) => x.id === id); if (!f || (f.box === 'empty' && e.box) || (f.box === 'full' && !e.box)) continue;
    if (f.level > 3) { for (let i = 0; i < 9; i++) { const q = f.make(e, rnd); if (!q || q.text.length > LONGEST || !can(q, e)) continue; const o = { ...q, id, big: !!f.big, at: e.win[0].no }; if (easy || !lucky(q, e, rnd)) return o; late = late || o; } continue; } if (late) return late;
    for (let i = 0; i < 4; i++) { const q = f.make(e, rnd); if (!q) continue; const o = { ...q, id, big: !!f.big, at: e.win[0].no }; if (!lucky(q, e, rnd)) return o; spare = spare || o; }
  }
  return spare;
}
/** The frames of the five orders: one to warm up, three with the idea of the level, a big one. choose(list of ids, how many) → ids (pickFresh). Every
 *  step is a list: the first one that is possible at that moment is used. */
export function planOf(level, grade, choose) {
  if (level > 3) return latePlan(level, grade, choose);
  const ids = (l, big) => framesOf(l, grade, big).map((f) => f.id), warm = ids(1, false), own = ids(level, false), big = ids(level, true), mine = choose(own, own.length), start = level === 1 ? ['a1'] : choose(warm, warm.length), end = choose(big, big.length), turn = (n) => [...mine.slice(n), ...mine.slice(0, n)];
  return [{ ids: start }, { ids: turn(0).filter((x) => level > 1 || x !== 'a1') }, { ids: turn(1).filter((x) => level > 1 || x !== 'a1') }, { ids: turn(2).filter((x) => level > 1 || x !== 'a1') }, { ids: [...end, ...mine] }];
}

/** Levels 4-6: the warm-up comes from levels 1 and 2 (level 6: a short chain), the third order brings the surprise of level 4 (the cat), from the third
 *  order on the moles themselves speak on level 5. */
function latePlan(level, grade, choose) {
  const all = framesOf(level, grade), ids = (f) => { const l = all.filter(f).map((x) => x.id); return choose(l, l.length); }, big = framesOf(level, grade, true).map((f) => f.id), end = choose(big, big.length), old = [...framesOf(1, grade), ...framesOf(2, grade)].map((f) => f.id), turn = (l, n) => [...l.slice(n % l.length), ...l.slice(0, n % l.length)];
  if (level === 6) { const easy = ids((f) => f.kind === 'easy'), own = ids((f) => f.kind !== 'easy'); return [{ ids: [...easy, ...own] }, { ids: [...own, ...easy] }, { ids: [...turn(own, 1), ...easy] }, { ids: [...turn(own, 2), ...easy] }, { ids: [...end, ...own, ...easy] }]; }
  const own = ids((f) => !f.kind), kind = ids((f) => f.kind === (level === 4 ? 'cat' : 'mole')), warm = { ids: choose(old, old.length) };
  return level === 4 ? [warm, { ids: own }, { ids: [...kind, ...turn(own, 1)], cat: true }, { ids: turn(own, 1) }, { ids: [...end, ...own] }] : [warm, { ids: own }, { ids: [...kind, ...own], mole: true }, { ids: [...turn(own, 1), ...turn(kind, 1)] }, { ids: [...end, ...kind] }];
}

// ---------------------------------------------------------------- is it done?
/** Watches one order. tell(ev) gives null (go on), { ok: true }, { void: true } (nobody can judge it: the wall it speaks of is gone) or
 *  { ok: false, mark, line }. Events: { type: 'hold', no } and { type: 'land', no, v: look(…), wall: the wall BEFORE the piece became a part of it }.
 *  A must: no (which piece) or nth + since (the n-th piece that comes down after `since` went into the box); side, stand ('up'/'flat'), wall, on (lies
 *  on piece …), stones ('more'/'fewer'), touch + kind (stones), box, after. Levels 4-6: nth without since (the n-th piece that lands), still (not
 *  turned), clear (true/false: a full row or none), old: false (not on an old brick), free: [columns], inner (not at a wall), cat (its left column: not on
 *  her), byCat, chest: true (void when the chest is out), cleared (some piece makes a row). q.bans: the same for EVERY piece, or every one but `until`. */
export class Watch {
  constructor(q) { this.q = q; this.done = q.musts.map(() => false); this.landed = []; this.held = new Map(); }
  get count() { return this.done.filter(Boolean).length; }
  /** The same moment again, to try a place out. */
  fork() { const w = new Watch(this.q); w.done = [...this.done]; w.landed = [...this.landed]; w.held = new Map(this.held); return w; }
  tell(ev) {
    const { q, done } = this;
    if (ev.type === 'hold') { if (!this.held.has(ev.no)) this.held.set(ev.no, this.landed.length); q.musts.forEach((m, i) => { if (m.box && m.no === ev.no) done[i] = true; }); return done.every(Boolean) ? { ok: true } : null; }
    this.landed.push(ev.no); const sent = (no) => (this.held.has(no) ? this.landed.length - this.held.get(no) : 0);
    if (q.keep && q.keep.no === ev.no) return no(q.keep.mark, 'That piece came down too early.');
    if (q.bans) for (const m of q.bans) if (m.until !== ev.no) { const bad = faults(m, ev, this); if (bad) return no(bad.mark, bad.line, bad.col); }
    for (let i = 0; i < q.musts.length; i++) {
      const m = q.musts[i]; if (m.cleared) { if (ev.v.fills) done[i] = true; continue; } if (done[i] || !(m.nth ? (m.since ? sent(m.since) : this.landed.length) === m.nth : m.no === ev.no)) continue;
      if (m.chest && !ev.wall.b.includes(CHEST)) return { void: true };
      if (m.on && !ev.wall.own.includes(m.on)) return { void: true };
      const bad = faults(m, ev, this); if (bad) return no(bad.mark, bad.line, bad.col); done[i] = true;
    }
    if (done.every(Boolean)) return { ok: true };
    if (this.landed.length > q.last + 5) { const m = q.musts[done.indexOf(false)]; return no(m.mark, 'I waited, but nothing came.'); }
    return null;
  }
}
const no = (mark, what, col = -1) => ({ ok: false, mark, line: `${what} I said: "${mark}".`, ...(col >= 0 ? { col } : {}) });
const WHERE = { left: 'That piece is on the left.', right: 'That piece is on the right.', '': 'That piece is across the middle.' };
/** The first thing that is wrong with a piece: null, or { mark, line }. */
function faults(m, { v, wall }, w) {
  const mk = m.mark2 || m.mark;
  if (m.box) return { mark: m.mark, line: "That piece didn't go in the box." };
  if (m.after && !w.landed.slice(0, -1).includes(m.after)) return { mark: m.early, line: 'That piece came down too early.' };
  if (m.cat >= 0 && v.cells.some((q) => q[0] === m.cat || q[0] === m.cat + 1)) return { mark: m.markCat || mk, line: 'Oh no, that piece woke the cat!' };
  if (m.free) { const c = m.free.find((x) => v.cells.some((q) => q[0] === x)); if (c !== undefined) return { mark: m.marks ? m.marks[m.free.indexOf(c)] : m.mark, line: 'That piece covers the column.', col: c }; }
  if (m.still && v.turned) return { mark: m.mark, line: 'That piece was turned.' };
  if (m.clear === false && v.fills) return { mark: m.mark, line: 'That piece cleared a row.' };
  if (m.clear === true && !v.fills) return { mark: mk, line: "That piece didn't clear a row." };
  if (m.old === false && v.onOld) return { mark: m.mark, line: 'That piece is on an old brick.' };
  if (m.byCat >= 0 && !v.cells.some((q) => q[0] === m.byCat - 1 || q[0] === m.byCat + 2)) return { mark: m.mark, line: "That piece isn't next to the cat." };
  if (m.stand && v.stand !== m.stand) return { mark: m.mark, line: v.stand === 'up' ? 'That piece is standing up.' : 'That piece is lying flat.' };
  if (m.side && v.side !== m.side) return { mark: mk, line: WHERE[v.side] };
  if (m.wall && v.wall !== m.wall) return { mark: mk, line: `That piece doesn't touch the ${m.wall} wall.` };
  if (m.inner && v.wall) return { mark: m.markIn || mk, line: 'That piece is next to the wall.' };
  if (m.on && !v.on.has(m.on)) return { mark: mk, line: `That piece isn't on the ${m.onName} one.` };
  if (m.stones) { const n = stonesIn(wall), more = n[0] === n[1] ? '' : n[0] > n[1] ? 'left' : 'right', s = !more ? '' : m.stones === 'more' ? more : other(more); if (v.side === '') return { mark: mk, line: WHERE[''] }; if (s && v.side !== s) return { mark: mk, line: `There are ${m.stones === 'more' ? 'fewer' : 'more'} stones ${on(v.side)}.` }; }
  if (m.touch) { const set = m.touch === 'on' ? v.kindOn : m.touch === 'by' ? v.kindBy : v.kindAll, ok = m.kind === 'any' ? set.size > 0 : set.has(m.kind === 'cracked' ? CRACKED : STONE); if (!ok) return { mark: mk, line: set.size ? 'That is a different stone.' : m.touch === 'on' ? "That piece isn't on a stone." : m.touch === 'by' ? "That piece isn't next to a stone." : "That piece doesn't touch a stone like that." }; }
  return null;
}

// ---------------------------------------------------------------- what Max says
export const CHEER = ['Perfect! That is just right.', 'Well done! That part fits.', 'Good work, builder!', 'Yes! Look at it now.', 'Great! You read every word.'];
export const FREE = ['Build your wall. A full row makes it taller.', 'No order now. Fill the rows!', 'Keep building! My next order is coming soon.', 'No hurry now. Can you fill two rows at once?'];
export const LAST = (n) => (n > 6 ? `All my orders are done. ${n} more rows and we can open the door!` : n === 1 ? 'All my orders are done. One more row and we can open the door!' : `All my orders are done. ${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || 'A few'} more rows and we can open the door!`);
export const CRANE = ['Too high! My crane will take the top away.', 'Too high again! This is the last time my crane can help.'];
export const HELPED = 'My crane built the last rows for you. The building is ready!';
/** The last line of a visit that went well. */
export const READY = { 4: 'Our treasure has a museum now. You are a real builder!', 5: 'The windmill is turning, and the moles are happy!', 6: 'What a tower! You can see it from everywhere.' };
export const FULL = 'The wall is too high, and my crane is tired.', LOST = 'That wall is gone now. I will give you a new order.';
/** The last order brought a present: a long piece, a gold one. */
export const TREAT = ['The orders are done. Now stand your last long piece up!', 'The orders are done. Your last gold piece is for you!', 'The orders are done. Now stand both long pieces up!'];
/** What is said about the old wall, the cat, the moles and the gold. */
export const DIG = ['Dig down! A full row takes an old row away.', 'Can you see the chest? Fill the old rows above it.', 'Keep digging. The next order is coming soon.', 'No order now. Look for the gaps in the old rows!'];
export const DIG_LAST = 'All my orders are done. Now dig down to the chest!', FOUND = 'You found the chest! What a treasure!', CAT = ['Look! A cat is asleep on your wall.', 'Oh dear, the cat has gone back to sleep!'], HAMMER = ['An old row breaks!', 'My hammer breaks an old row for you!'], DUG_FOR_YOU = 'My crane dug the chest out for you. Look inside!', CAT_UP = ['Miaow! She jumps down and runs to me.', 'She has slept enough. Now she wants to help us.'];
export const RISE_FREE = ['The ground will come up soon.', 'My next order is about the next hole.', 'Fill the rows before the ground comes up.', 'No hurry. Use the long piece well!'];
export const DROP = ['The way is free. Stand the long piece in the hole!', 'Two long pieces for two holes. Stand them up!'], BLOCKED = 'Something is in the way. The hole is covered!';
export const MOLE = "Hello! I'm the mole. I push the ground up when I dig!", GOLDEN = 'Gold! It fills every row that it touches.', CELLAR = 'Surprise! We dug a cellar for your tower.';
export const TOWER_FREE = ['Build! The tower needs more rows.', 'A gold piece can go in the box until you need it.', 'Stand the gold piece up: it touches more rows.', 'The next floor is waiting for you.'];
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

/** What a must or a ban of levels 4-6 asks, in short words for the printed answers. */
const asked = (m) => [m.box && 'into the box', m.side && `all of it ${m.side}`, m.stand && `stand ${m.stand}`, m.still && 'not turned', m.wall && `touches the ${m.wall} wall`, m.inner && 'does not touch a side wall', m.clear === false && 'clears no row', m.clear && 'clears a row', m.old === false && 'not on an old brick', m.free && `nothing in column ${m.free.map((c) => c + 1).join(' and ')} (from the left)`, m.cat >= 0 && 'not on the cat', m.byCat >= 0 && 'in a column beside the cat', m.on && `on the ${m.onName} one`].filter(Boolean).join(', ');
/** The wall in letters: # old brick, C chest, o another brick, = earth, z the sleeping cat. */
const drawn = (wall, cat = -1) => { const top = Math.min(...Array.from({ length: W }, (_, x) => topOf(wall, x))), rows = []; for (let y = Math.max(0, top - 1); y < H; y++) rows.push('   ' + Array.from({ length: W }, (_, x) => { const v = wall.b[y * W + x]; return v === OLD ? '#' : v === CHEST ? 'C' : v === EARTH ? '=' : v ? 'o' : cat >= 0 && (x === cat || x === cat + 1) && y === Math.min(topOf(wall, cat), topOf(wall, cat + 1)) - 1 ? 'z' : '.'; }).join('')); return rows.join('\n'); };
/** For tests/deep_print.mjs: orders of a level as a person would read them, with the pieces that come; the answer apart. */
export function sample(level, grade, rnd) {
  const show = (p) => PIECES[p.k] + (p.stone >= 0 ? ' WITH A STONE' : ''), out = [];
  for (const f of [...framesOf(level, grade), ...framesOf(level, grade, true)]) for (let n = 0, k = 0; k < 400 && n < (level > 3 ? 3 : 1); k++) {
    const R = RULES[level], wall = newWall(), all = [...bagOf(1, R.stones, rnd), ...bagOf(8, R.stones, rnd)], start = Math.floor(rnd() * 5) + 6; let i = 0; if (R.ruin) ruin(wall, rnd);
    for (; i < start && i < 8; i++) { const list = places(wall, all[i].k, all[i].no, all[i].stone); let best = null, w = 1e9; for (const q of list) { const t = { b: [...wall.b], own: [...wall.own] }, r = settle(t, q.p).rows, v = worth(t, r) + rnd() * 3; if (v < w) { w = v; best = q; } } if (best) settle(wall, best.p); }
    const full = R.box && f.box !== 'empty' && (f.box === 'full' || rnd() < 0.4), box = full ? all[i++] : null, win = [...all, ...bagOf(15, R.stones, rnd)].slice(i, i + WIN), e = { ...wall, win, box }, q = makeOrder({ ids: [f.id], e, grade, rnd }); if (!q || q.id !== f.id) continue;
    const state = level > 3 ? `\n${drawn(wall, q.cat)}` : level === 3 ? `\n   stones in the wall: left ${stonesIn(wall)[0]}, right ${stonesIn(wall)[1]}` : ''; n += 1;
    out.push({ id: f.id, ask: `in the crane: ${show(win[0])}; then: ${win.slice(1, 5).map(show).join(', ')}${R.box ? `; in the box: ${box ? show(box) : 'nothing'}` : ''}${state}\n   "${q.text}"`, answer: (q.bans || []).map((m) => `every piece${m.until ? ` but ${show([...win, box].find((x) => x && x.no === m.until))} and only until that one lands` : ''}: ${asked(m)} | `).join('') + q.musts.map((m) => { if (m.cleared) return 'a row is cleared'; if (m.nth && !m.since) return `piece ${m.nth} that lands: ${asked(m)}`; if (level > 3) return `${m.nth ? `piece number ${m.nth} after the box` : show([...win, box].find((x) => x && x.no === m.no))}: ${asked(m) || 'comes down'}`; const p = [...win, box].find((x) => x && x.no === m.no), who = m.nth ? `piece number ${m.nth} that comes down after the ${show([...win, box].find((x) => x && x.no === m.since))} piece is in the box` : show(p); return `${who}: ${[m.box && 'into the box', m.side, m.stand && `stand ${m.stand}`, m.wall && `touches the ${m.wall} wall`, m.on && `on the ${m.onName} one`, m.stones && `side with ${m.stones} stones`, m.touch && `touches a stone (${m.touch}, ${m.kind})`, m.after && 'after the other one'].filter(Boolean).join(', ') || 'comes down'}`; }).join(' | ') + (q.keep ? ` | not before that: ${show([...win, box].find((x) => x && x.no === q.keep.no))}` : '') });
  }
  return out;
}
