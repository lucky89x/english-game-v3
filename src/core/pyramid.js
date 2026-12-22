// (22/12, turn 140) Pyramid Doors, the stone puzzle of the Golden Desert. Pure rules, rooms and all the English; the board is ui/pyramid.js.
// Square rooms seen from above. NOTHING moves until the child takes a step; no clock; undo is free. The words on the wall (the inscription)
// say what the eye cannot see: which picture belongs on which gold tile, which way a mummy turns, what must never be done.
// THE LAWS OF THE PYRAMID (the same in every room, one meaning each, tested in tests/game_pyramid.test.mjs):
//   the child walks up, right, down, left or waits; one stone at a time can be pushed, never pulled; a stone never leaves the room;
//   a stone (or a mummy) that comes to a hole falls in and fills it: from then on it is floor. The child never walks into an open hole;
//   gold tiles and buttons feel stones and mummies; the child is too light. A gate is open while its button is pressed;
//   an arrow on the floor: child, stones and mummies leave that square only the way the arrow points;
//   mummies step after the child, in their order, and never pass stones, walls, statues or a closed gate. One that steps on the child hugs
//   (the step is taken back). Two mummies on one square tie themselves into a knot and stay there;
//   the way out is the door: walking against it counts as a turn only when it is open.
const DX = [0, 1, 0, -1, 0], DY = [-1, 0, 1, 0, 0];
export const DIRS = ['up', 'right', 'down', 'left'], WAIT = 4;
const NONE = 255;
const pick = (a, rnd) => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
/** The letters of a map (inner squares only; the board draws the outer wall itself). */
export const LAND = { L: 'lamp', S: 'statue', J: 'jar', C: 'chair', D: 'drum' };
const ARROWS = '^>v<';

// ---------------------------------------------------------------- a room made ready for playing
/** room: { map: rows, door: 'T2' | 'R1' | 'B0' | 'L3' (side and number of the row or column, from 0), me: [x, y], stones: [{ pic | null, at }],
 *  mummies: [{ k: 'walk'|'copy'|'look', at, dir, scarf, slow }], rules: [...] }. Tiles, buttons, holes and gates are numbered row by row.
 *  off: laws switched off, only for proofs in the tests: 'fill', 'fall', 'knot', 'press', 'shield' (stones hide the child), 'stop' (stones stop mummies), 'wait', 'stone0'…, 'mummy0'…. */
export function compile(room, rules = room.rules, off = []) {
  const h = room.map.length, w = room.map[0].length, n = w * h, no = new Set(off);
  const cells = room.map.join(''), at = ([x, y]) => y * w + x, list = (ch) => [...cells].flatMap((c, i) => (c === ch ? [i] : []));
  const r = { room, rules, w, h, n, no, solid: new Uint8Array(n), arrow: new Uint8Array(n).fill(9), hole: new Uint8Array(n).fill(NONE), gate: new Uint8Array(n).fill(NONE), tiles: list('_'), buttons: list('='), holes: list('*'), gates: list('G') };
  for (let i = 0; i < n; i++) { const c = cells[i]; if (c === '#' || LAND[c]) r.solid[i] = 1; if (ARROWS.includes(c)) r.arrow[i] = ARROWS.indexOf(c); }
  r.holes.forEach((c, i) => { r.hole[c] = i; }); r.gates.forEach((c, i) => { r.gate[c] = i; });
  r.next = new Int16Array(n * 4);
  for (let i = 0; i < n; i++) for (let d = 0; d < 4; d++) { const x = i % w + DX[d], y = (i / w | 0) + DY[d]; r.next[i * 4 + d] = x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; }
  const side = 'TRBL'.indexOf(room.door[0]), num = +room.door.slice(1); r.doorDir = side; r.doorAt = side === 0 ? num : side === 2 ? (h - 1) * w + num : side === 1 ? num * w + w - 1 : num * w;
  // carved stones keep their number; plain stones come last, so that the solver may swap them freely
  r.S = room.stones.length; r.M = room.mummies ? room.mummies.length : 0; r.carved = room.stones.filter((s) => s.pic).length;
  // rules by what they do
  r.need = []; r.kind = Array.from({ length: r.M }, () => ({ k: 'still' })); r.taboo = []; r.link = r.gates.map(() => []); r.alarm = []; r.wake = [];
  r.latch = 0; r.count = -1; r.max = 0; r.weak = new Uint8Array(n).fill(NONE); r.keep = new Uint8Array(n).fill(NONE);
  rules.forEach((q, i) => {
    if (['on', 'any', 'mummy', 'empty'].includes(q.k)) r.need.push({ ...q, i, c: r.tiles[q.t] });
    else if (q.k === 'all') r.tiles.forEach((c, t) => r.need.push({ k: 'any', t, i, c }));
    else if (q.k === 'walk' || q.k === 'copy' || q.k === 'look') r.kind[q.m] = { ...q, turn: q.turn === 'left' ? 3 : q.turn === 'right' ? 1 : 2, slow: !!room.mummies[q.m].slow };
    else if (q.k === 'sleep') { r.wake.push({ ...q, i }); }
    else if (q.k === 'link') { r.link[q.g].push(r.buttons[q.b]); if (q.stays) r.latch |= 2 << q.g; }
    else if (q.k === 'alarm') r.alarm.push({ m: q.m, c: r.buttons[q.b], i });
    else if (q.k === 'weak') r.weak[q.c] = i;
    else if (q.k === 'keepoff') r.keep[q.c] = i;
    else if (q.k === 'fact') { if (q.no) no.add(q.f); }
    else { r.taboo.push({ ...q, i }); if (q.k === 'times') { r.count = q.s; r.max = q.n; } }
  });
  for (const q of r.taboo) if (q.k === 'until') { const t = rules.find((x) => x.k === 'on' && x.s === q.by); q.c = t ? r.tiles[t.t] : -1; }
  r.order = r.taboo.some((q) => ['first', 'notfirst', 'last'].includes(q.k)); r.pace = r.kind.some((k) => k.slow);
  r.asleep = r.kind.map((_, m) => r.wake.some((q) => q.m === m) || r.alarm.some((q) => q.m === m));
  r.fill = !no.has('fill'); r.fall = !no.has('fall'); r.knot = !no.has('knot'); r.heavy = !no.has('press'); r.shield = !no.has('shield'); r.stop = !no.has('stop');
  // the record of a state: child, stones, mummies (square, heading + 4 when asleep), holes filled, flags: turn parity (and gates that stay open, in a wrong reading), stones already pushed, pushes of the counted stone
  r.mAt = 1 + r.S; r.hAt = r.mAt + 2 * r.M; r.K = r.hAt + 4; r.why = -1;
  const a = new Uint8Array(r.K); a[0] = at(room.me); room.stones.forEach((s, i) => { a[1 + i] = no.has('gone' + i) ? NONE : at(s.at); });
  (room.mummies || []).forEach((m, i) => { a[r.mAt + 2 * i] = no.has('mummy' + i) ? NONE : at(m.at); a[r.mAt + 2 * i + 1] = (m.dir ?? 2) + (r.asleep[i] ? 4 : 0); });
  r.start = a; return r;
}
const KNOT = 8;

// ---------------------------------------------------------------- one turn (a, i) -> (o, j). 0 cannot, 1 done, 2 hug, 3 forbidden (r.why = rule), 4 the door is shut, 5 out
const stoneOn = (r, a, i, c) => { for (let s = 1; s <= r.S; s++) if (a[i + s] === c) return s; return 0; };
const mummyOn = (r, a, i, c) => { for (let m = 0; m < r.M; m++) if (a[i + r.mAt + 2 * m] === c) return m + 1; return 0; };
const pressed = (r, a, i, c) => stoneOn(r, a, i, c) || (r.heavy && mummyOn(r, a, i, c));
const gateShut = (r, a, i, c) => { const g = r.gate[c]; if (g === NONE || (r.latch && a[i + r.hAt + 1] & (2 << g))) return false; for (const b of r.link[g]) if (pressed(r, a, i, b)) return false; return true; };
const holeOpen = (r, a, i, c) => { const h = r.hole[c]; return h !== NONE && !(a[i + r.hAt] & (1 << h)); };
/** Is this need of the door met? */
function met(r, a, i, q) {
  const s = stoneOn(r, a, i, q.c), m = r.heavy ? mummyOn(r, a, i, q.c) : 0;
  return q.k === 'on' ? s === q.s + 1 : q.k === 'any' ? !!(s || m) : q.k === 'mummy' ? m === q.m + 1 : !s && !m;
}
function open(r, a, i) { for (const q of r.need) if (!met(r, a, i, q)) return false; return true; }
function forbidden(r, a, i, s, d, from, to) {
  for (const q of r.taboo) {
    const did = a[i + r.hAt + 2];
    if (q.k === 'first') { if (!did && s !== q.s) return q.i; }
    else if (q.k === 'notfirst') { if (!did && s === q.s) return q.i; }
    else if (q.k === 'last') { if (s !== q.s && (did & (1 << q.s))) return q.i; }
    else if (q.k === 'until') { if (s === q.s && a[i + 1 + q.by] !== q.c) return q.i; }
    else if (q.k === 'never') { if (s === q.s && d === q.d) return q.i; }
    else if (q.k === 'times') { if (s === q.s && a[i + r.hAt + 3] >= q.n) return q.i; }
    else if (q.k === 'apart') { const o = s === q.s ? a[i + 1 + q.by] : s === q.by ? a[i + 1 + q.s] : NONE; if (o !== NONE && !holeOpen(r, a, i, to)) { const x = Math.abs(to % r.w - o % r.w), y = Math.abs((to / r.w | 0) - (o / r.w | 0)); if (x + y === 1 || (q.wide && x === 1 && y === 1)) return q.i; } }
  }
  return r.weak[to] !== NONE ? r.weak[to] : -1;
}
/** May a mummy step on c? (An open hole looks like floor to a mummy.) */
const freeForMummy = (r, a, i, c) => c >= 0 && !r.solid[c] && !(r.stop && stoneOn(r, a, i, c)) && !gateShut(r, a, i, c) && !(holeOpen(r, a, i, c) && !r.fall) && !knotted(r, a, i, c) && !(!r.knot && mummyOn(r, a, i, c));
const knotted = (r, a, i, c) => { for (let m = 0; m < r.M; m++) if (a[i + r.mAt + 2 * m] === c && a[i + r.mAt + 2 * m + 1] === KNOT) return true; return false; };
/** The heading in which mummy m sees the child, or -1. Stones, walls, statues, closed gates and other mummies hide the child; holes do not. */
function sees(r, a, i, m) {
  const from = a[i + r.mAt + 2 * m], me = a[i], x = from % r.w, y = from / r.w | 0, X = me % r.w, Y = me / r.w | 0; if (x !== X && y !== Y) return -1;
  const d = x === X ? (Y < y ? 0 : 2) : X > x ? 1 : 3;
  for (let c = r.next[from * 4 + d]; c !== me; c = r.next[c * 4 + d]) if (r.solid[c] || (r.shield && stoneOn(r, a, i, c)) || gateShut(r, a, i, c) || mummyOn(r, a, i, c)) return -1;
  return d;
}
function mummyStep(r, o, j, m, d) {
  // -1 stays, 0 moved, 2 hug
  const p = j + r.mAt + 2 * m, c = o[p], t = r.next[c * 4 + d]; if ((r.arrow[c] !== 9 && r.arrow[c] !== d) || !freeForMummy(r, o, j, t)) return -1;
  if (t === o[j]) return 2;
  const other = mummyOn(r, o, j, t); o[p] = t;
  if (other) { o[p + 1] = KNOT; o[j + r.mAt + 2 * (other - 1) + 1] = KNOT; } else if (holeOpen(r, o, j, t)) { o[j + r.hAt] |= 1 << r.hole[t]; o[p] = NONE; }
  return 0;
}
function turn(r, a, i, o, j, mv) {
  for (let k = 0; k < r.K; k++) o[j + k] = a[i + k];
  let moved = false, push = -1; const me = a[i];
  if (mv < 4) {
    if (r.arrow[me] !== 9 && r.arrow[me] !== mv) return 0;
    if (me === r.doorAt && mv === r.doorDir) return open(r, a, i) ? 5 : 4;
    const to = r.next[me * 4 + mv]; if (to < 0 || r.solid[to] || holeOpen(r, a, i, to) || gateShut(r, a, i, to) || mummyOn(r, a, i, to)) return 0;
    const s = stoneOn(r, a, i, to);
    if (s) {
      if (r.arrow[to] !== 9 && r.arrow[to] !== mv) return 0;
      if (r.no.has('stone' + (s - 1))) return 0;
      const t = r.next[to * 4 + mv]; if (t < 0 || r.solid[t] || stoneOn(r, a, i, t) || gateShut(r, a, i, t) || mummyOn(r, a, i, t) || (holeOpen(r, a, i, t) && !r.fill)) return 0;
      const bad = forbidden(r, a, i, s - 1, mv, to, t); if (bad >= 0) { r.why = bad; return 3; }
      push = s - 1; o[j + s] = t; if (holeOpen(r, a, i, t)) { o[j + r.hAt] |= 1 << r.hole[t]; o[j + s] = NONE; }
      if (r.order) o[j + r.hAt + 2] |= 1 << push; if (r.count === push) o[j + r.hAt + 3] += 1;
    }
    if (r.keep[to] !== NONE) { r.why = r.keep[to]; return 3; }
    o[j] = to; moved = true;
  } else if (r.no.has('wait')) return 0;
  if (r.M) {
    for (const q of r.wake) if (push >= 0 && (q.s === null || q.s === undefined || q.s === push)) { const p = j + r.mAt + 2 * q.m + 1; if (o[p] >= 4 && o[p] < KNOT) o[p] -= 4; }
    for (const q of r.alarm) if (pressed(r, o, j, q.c)) { const p = j + r.mAt + 2 * q.m + 1; if (o[p] >= 4 && o[p] < KNOT) o[p] -= 4; }
    if (r.pace) o[j + r.hAt + 1] ^= 1;
    for (let m = 0; m < r.M; m++) {
      const p = j + r.mAt + 2 * m, k = r.kind[m]; if (o[p] === NONE || o[p + 1] >= 4 || (k.slow && o[j + r.hAt + 1] & 1)) continue;
      if (k.k === 'walk') {
        const d = o[p + 1]; let g = mummyStep(r, o, j, m, d); if (g === -1) { const e = (d + k.turn) & 3; o[p + 1] = e; g = mummyStep(r, o, j, m, e); } if (g === 2) return 2;
      } else if (k.k === 'copy') { if (moved) { const d = k.opposite ? (mv + 2) & 3 : mv; o[p + 1] = d; if (mummyStep(r, o, j, m, d) === 2) return 2; } }
      else if (k.k === 'look') { const e = sees(r, o, j, m); if (e >= 0) { const d = k.away ? (e + 2) & 3 : e; if (!k.away || o[p + 1] !== KNOT) o[p + 1] = d; if (mummyStep(r, o, j, m, d) === 2) return 2; } }
    }
  }
  // only in a wrong reading: a gate that stays open for ever
  if (r.latch) r.gates.forEach((c, g) => { if ((r.latch & (2 << g)) && !gateShut(r, o, j, c)) o[j + r.hAt + 1] |= 2 << g; });
  return 1;
}

// ---------------------------------------------------------------- the solver: every state once, nearest first
/** { moves, steps, seen } of the shortest way out from the record `from`, or { moves: null, seen, full } (full: gave up at `cap` states).
 *  goal(record, offset): another aim than the door (used for hints). */
export function solve(r, from = r.start, { cap = 1500000, goal = null, order = [0, 1, 2, 3, 4] } = {}) {
  const K = r.K; let size = 4096, rec = new Uint8Array(size * K), par = new Int32Array(size), how = new Uint8Array(size), bits = 13, table = new Int32Array(1 << bits).fill(-1);
  const plain = 1 + r.carved, P = [...r.no].some((x) => x.startsWith('stone')) ? 0 : r.S - r.carved;
  // (a stone that is nailed down in a proof keeps its number, so nothing is swapped then)
  const tidy = (o) => { for (let x = plain + 1; x <= r.S; x++) { const v = rec[o + x]; let y = x - 1; while (y >= plain && rec[o + y] > v) { rec[o + y + 1] = rec[o + y]; y--; } rec[o + y + 1] = v; } };
  const hash = (o) => { let z = 2166136261; for (let k = 0; k < K; k++) z = Math.imul(z ^ rec[o + k], 16777619); z ^= z >>> 15; return z >>> 0; };
  const find = (o) => { let z = hash(o) & ((1 << bits) - 1); for (;;) { const e = table[z]; if (e < 0) return z; let same = true, p = e * K; for (let k = 0; k < K; k++) if (rec[p + k] !== rec[o + k]) { same = false; break; } if (same) return -1; z = (z + 1) & ((1 << bits) - 1); } };
  const grow = () => { size *= 2; const a = new Uint8Array(size * K); a.set(rec); rec = a; const b = new Int32Array(size); b.set(par); par = b; const c = new Uint8Array(size); c.set(how); how = c; bits += 1; table = new Int32Array(1 << bits).fill(-1); for (let e = 0; e < n; e++) { let z = hash(e * K) & ((1 << bits) - 1); while (table[z] >= 0) z = (z + 1) & ((1 << bits) - 1); table[z] = e; } };
  const path = (e, last) => { const m = last === null ? [] : [last]; while (e > 0) { m.push(how[e]); e = par[e]; } return m.reverse(); };
  let n = 1; rec.set(from, 0); if (P > 1) tidy(0); table[find(0)] = 0; const most = order.length;
  for (let e = 0; e < n; e++) {
    if (goal && goal(rec, e * K)) return { moves: path(e, null), steps: 0, seen: n };
    for (let q = 0; q < most; q++) {
      const mv = order[q]; if (mv === 4 && !r.M) continue; if (n + 1 >= size) grow();
      const code = turn(r, rec, e * K, rec, n * K, mv); if (code === 5) { if (goal) continue; const moves = path(e, mv); return { moves, steps: moves.length, seen: n }; }
      if (code !== 1) continue; if (P > 1) tidy(n * K); const z = find(n * K); if (z < 0) continue;
      table[z] = n; par[n] = e; how[n] = mv; n += 1; if (n > cap) return { moves: null, seen: n, full: true };
    }
  }
  return { moves: null, seen: n };
}
/** Plays a list of moves from the start; { end: 'out'|'inside'|code name, at: number of the move that failed, why, trace }. */
export function run(r, moves, from = r.start) {
  let a = new Uint8Array(from); const trace = [a];
  for (let i = 0; i < moves.length; i++) { const o = new Uint8Array(r.K), c = turn(r, a, 0, o, 0, moves[i]); if (c === 5) return { end: 'out', at: i, trace }; if (c !== 1) return { end: ['cannot', '', 'hug', 'forbidden', 'shut'][c], at: i, why: r.why, trace }; a = o; trace.push(a); }
  return { end: 'inside', at: moves.length, trace };
}

// ---------------------------------------------------------------- wrong readings of an inscription
/** Every way to misread one sentence: { i: number of the rule (and: the other one when two are mixed up), rules: the rules as this child believes them, how }. */
export function misreadings(room) {
  const out = [], R = room.rules, put = (i, q, how) => out.push({ i, how, rules: R.map((x, k) => (k === i ? q : x)).filter(Boolean) }), tiles = [...room.map.join('')].filter((c) => c === '_').length;
  R.forEach((q, i) => {
    if (q.k === 'on' || q.k === 'mummy') {
      const list = R.flatMap((x, k) => (x.k === q.k ? [k] : []));
      for (const k of list) if (k > i) { const rules = [...R]; rules[i] = { ...q, t: R[k].t, at: R[k].at }; rules[k] = { ...R[k], t: q.t, at: q.at }; out.push({ i, and: k, how: 'swapped', rules }); }
      if (q.k === 'on') R.forEach((x, k) => { if (x.k === 'mummy') { const rules = [...R]; rules[i] = { ...q, t: x.t, at: x.at }; rules[k] = { ...x, t: q.t, at: q.at }; out.push({ i, and: k, how: 'swapped', rules }); } });
      if (q.k === 'on') room.stones.forEach((s, k) => { if (s.pic && k !== q.s && !R.some((x) => x.k === 'on' && x.s === k)) put(i, { ...q, s: k }, 'other stone'); });
      if (q.k === 'mummy' || (list.length === 1 && room.stones.some((s) => !s.pic))) put(i, { ...q, k: 'any' }, 'anything');
      for (let t = 0; t < tiles; t++) if (!R.some((x) => x.t === t)) put(i, { ...q, t }, 'other place');
      const e = R.findIndex((x) => x.k === 'empty'); if (e >= 0) { const rules = [...R]; rules[i] = { ...q, t: R[e].t }; rules[e] = { ...R[e], t: q.t }; out.push({ i, and: e, how: 'swapped', rules }); }
    } else if (q.k === 'any' || q.k === 'empty') { for (let k = 0; k < R.length; k++) if (k !== i && 't' in R[k] && R[k].k !== q.k) { const rules = [...R]; rules[i] = { ...q, t: R[k].t }; rules[k] = { ...R[k], t: q.t }; out.push({ i, and: k, how: 'swapped', rules }); } if (q.k === 'empty') put(i, { ...q, k: 'any' }, 'filled'); }
    else if (q.k === 'first') { put(i, { ...q, k: 'notfirst' }, 'opposite'); put(i, null, 'missed'); }
    else if (q.k === 'notfirst') { put(i, { ...q, k: 'first' }, 'opposite'); put(i, null, 'missed'); }
    else if (q.k === 'last') { put(i, { ...q, k: 'first' }, 'opposite'); put(i, null, 'missed'); }
    else if (q.k === 'until') put(i, null, 'missed');
    else if (q.k === 'never') { put(i, { ...q, d: (q.d + 2) & 3 }, 'opposite'); put(i, null, 'missed'); }
    else if (q.k === 'times' || q.k === 'apart' || q.k === 'weak' || q.k === 'keepoff') put(i, null, 'missed');
    else if (q.k === 'walk') for (const turn of ['left', 'right', 'back']) { if (turn !== q.turn) put(i, { ...q, turn }, turn); }
    else if (q.k === 'copy') put(i, { ...q, opposite: !q.opposite }, 'opposite');
    else if (q.k === 'look') put(i, { ...q, away: !q.away }, 'opposite');
    else if (q.k === 'sleep') { put(i, null, 'awake'); room.stones.forEach((s, k) => { if (s.pic && q.s !== null && k !== q.s) put(i, { ...q, s: k }, 'other stone'); }); }
    else if (q.k === 'link') { const k = R.findIndex((x, y) => y !== i && (x.k === 'link' || x.k === 'alarm') && x.b !== q.b); if (k > i || (k >= 0 && R[k].k === 'alarm')) { const rules = [...R]; rules[i] = { ...q, b: R[k].b }; rules[k] = { ...R[k], b: q.b }; out.push({ i, and: k, how: 'swapped', rules }); } else if (!R.some((x, y) => y !== i && (x.k === 'link' || x.k === 'alarm'))) put(i, { ...q, stays: true }, 'stays open'); }
    else if (q.k === 'fact') put(i, { ...q, no: true }, 'not known');
  });
  return out;
}
/** Plays the best plan of a child who believes `m.rules` in the real room: { moves (null: this child sees no way at all), end, at, why }. */
export function believe(room, m, opt = {}) {
  const plan = solve(compile(room, m.rules), undefined, opt); if (!plan.moves) return { moves: null, end: plan.full ? 'gave up' : 'no plan' };
  const r = compile(room), p = run(r, plan.moves); return { moves: plan.moves, ...p, trace: undefined };
}

const MOVING = new Set(['walk', 'copy', 'look', 'sleep', 'link', 'alarm']);
/** The child who does not read at all: lays anything heavy on every gold tile, thinks that nothing is forbidden, and knows only what can be seen by watching (how a
 *  mummy walks, which button opens which gate). True when the best plan of this child opens the real door: then the words on the wall are not the puzzle. */
export function careless(room, opt = {}) { return believe(room, { rules: [...room.rules.filter((q) => MOVING.has(q.k)), { k: 'all' }] }, opt).end === 'out'; }

// ---------------------------------------------------------------- places: the words that point at one square and no other
const NUMBER = ['', 'first', 'second', 'third', 'fourth'], SCARVES = { walk: 'blue', look: 'red', copy: 'green' };
export const NAMES = { blue: 'Toddle', red: 'Peek', green: 'Echo', yellow: 'Wobble' };
/** Everything that a sentence can use to show a place: inside the room (letters of the map) and in the outer wall (room.wall: { T2: 'lamp' }). */
export function marks(room) {
  const out = [], h = room.map.length, w = room.map[0].length;
  room.map.forEach((row, y) => [...row].forEach((ch, x) => { if (LAND[ch]) out.push({ name: LAND[ch], x, y }); }));
  for (const [k, name] of Object.entries(room.wall || {})) { const n = +k.slice(1); out.push({ name, wall: k, x: k[0] === 'L' ? -1 : k[0] === 'R' ? w : n, y: k[0] === 'T' ? -1 : k[0] === 'B' ? h : n }); }
  return out;
}
const GLYPH = { tile: '_', button: '=', gate: 'G', hole: '*' };
/** The squares of one sort, numbered row by row: 'tile', 'button', 'gate', 'hole'. */
export const squares = (room, sort) => room.map.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === GLYPH[sort] ? [[x, y]] : [])));
export const doorSquare = (room) => { const h = room.map.length, w = room.map[0].length, n = +room.door.slice(1); return { T: [n, 0], B: [n, h - 1], L: [0, n], R: [w - 1, n] }[room.door[0]]; };
const side = (a, x, y) => Math.abs(a.x - x) + Math.abs(a.y - y) === 1;
/** Does this place fit the square (x, y)? One plain test for each phrase. sort 'floor': any square. */
export function fitsPlace(room, sort, place, [x, y]) {
  const m = marks(room), all = sort === 'floor' ? [] : squares(room, sort), [kind, a, b] = place;
  if (kind === 'next') return m.some((q) => q.name === a && side(q, x, y));
  if (kind === 'between') return m.some((p) => p.name === a && side(p, x, y) && m.some((q) => q !== p && q.name === b && q.x + p.x === 2 * x && q.y + p.y === 2 * y));
  if (kind === 'side') { const v = ([p, q]) => (a === 'left' ? p : a === 'right' ? -p : a === 'top' ? q : -q); return all.every((o) => (o[0] === x && o[1] === y) || v(o) > v([x, y])); }
  if (kind === 'nth') { const l = all.map(([p]) => p).sort((p, q) => (b === 'left' ? p - q : q - p)); return l[a - 1] === x; }
  if (kind === 'near' || kind === 'far') { const D = doorSquare(room), d = ([p, q]) => Math.abs(p - D[0]) + Math.abs(q - D[1]); return all.every((o) => (o[0] === x && o[1] === y) || (kind === 'near' ? d(o) > d([x, y]) : d(o) < d([x, y]))); }
  if (kind === 'door') { const D = doorSquare(room); return D[0] === x && D[1] === y; }
  if (kind === 'front') return m.some((q) => q.wall && q.name === a && side(q, x, y));
  if (kind === 'corner') return (x === 0 || x === room.map[0].length - 1) && (y === 0 || y === room.map.length - 1);
  return false;
}
/** Every phrase that shows square number i of this sort beyond doubt: it fits this one only, and no other one is nearly right. */
export function places(room, sort, i) {
  const all = squares(room, sort), [x, y] = all[i], m = marks(room), out = [], one = (n) => m.filter((q) => q.name === n).length === 1, D = doorSquare(room), only = (p) => all.every((o, k) => (k === i) === fitsPlace(room, sort, p, o));
  const add = (p) => { if (only(p)) out.push(p); };
  for (const q of m) if (one(q.name) && side(q, x, y) && all.every((o, k) => k === i || Math.max(Math.abs(o[0] - q.x), Math.abs(o[1] - q.y)) > 1)) add(['next', q.name]);
  for (const p of m) for (const q of m) if (p !== q && side(p, x, y) && q.x + p.x === 2 * x && q.y + p.y === 2 * y && (p.x < q.x || p.y < q.y) && (p.name === q.name ? m.filter((o) => o.name === p.name).length === 2 : one(p.name) && one(q.name))) add(['between', p.name, q.name]);
  if (all.length === 2) {
    const [u, v] = all[1 - i]; if (x <= u - 2) add(['side', 'left']); if (x >= u + 2) add(['side', 'right']); if (y <= v - 2) add(['side', 'top']); if (y >= v + 2) add(['side', 'bottom']);
    const d = (p, q) => Math.abs(p - D[0]) + Math.abs(q - D[1]); if (d(x, y) <= d(u, v) - 2) add(['near']); if (d(x, y) >= d(u, v) + 2) add(['far']);
  }
  if (all.length === 3 && new Set(all.map((o) => o[0])).size === 3) for (const from of ['left', 'right']) for (const k of [1, 2]) if (fitsPlace(room, sort, ['nth', k, from], [x, y])) out.push(['nth', k, from]);
  add(['door']); if (all.length > 1) add(['corner']); return out;
}
/** The same for a square of the floor that looks like any other: only words that fit a single square of the whole room. */
export function floorPlaces(room, [x, y]) {
  const m = marks(room), out = [], one = (n) => m.filter((q) => q.name === n).length === 1, D = doorSquare(room);
  for (const p of m) for (const q of m) if (p !== q && side(p, x, y) && q.x + p.x === 2 * x && q.y + p.y === 2 * y && (p.x < q.x || p.y < q.y) && (p.name === q.name ? m.filter((o) => o.name === p.name).length === 2 : one(p.name) && one(q.name))) out.push(['between', p.name, q.name]);
  for (const q of m) if (q.wall && one(q.name) && side(q, x, y)) out.push(['front', q.name]);
  if (D[0] === x && D[1] === y) out.push(['door']); return out;
}
const the = (a, b) => (a === b ? `the two ${a}s` : `the ${a} and the ${b}`);
/** "the gold tile next to the lamp". place null: there is only one. */
export function placeText(noun, place) {
  if (!place) return `the ${noun}`; const [k, a, b] = place;
  return k === 'nth' ? `the ${NUMBER[a]} ${noun} from the ${b}` : `the ${noun} ` + ({ next: `next to the ${a}`, between: `between ${the(a, b)}`, side: a === 'top' || a === 'bottom' ? `at the ${a}` : `on the ${a}`, near: 'nearer to the door', far: 'further from the door', door: 'in front of the door', front: `in front of the ${a}`, corner: 'in the corner' })[k];
}

// ---------------------------------------------------------------- the inscriptions
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1), WAY = ['up', 'to the right', 'down', 'to the left'], TIMES = ['', 'once', 'twice', 'three times', 'four times', 'five times'];
const UNIQUE = new Set(['sun', 'moon']), aPic = (p) => (UNIQUE.has(p) ? 'the ' : /^[aeiou]/.test(p) ? 'an ' : 'a ') + p;
/** The sentences: [grades 6-7, grades 8-9], several of each; o: the words of this rule in this room. Each has one meaning (read back in the tests). */
const SAY = {
  on: [[(o) => `Put the stone with the ${o.pic} on ${o.tile}.`, (o) => `The ${o.pic} stone belongs on ${o.tile}.`, (o) => `The stone with the ${o.pic} must be on ${o.tile}.`, (o) => `${cap(o.tile)} is the place for the ${o.pic} stone.`],
    [(o) => `The door won't open unless the ${o.pic} stone is on ${o.tile}.`, (o) => `The stone that has ${aPic(o.pic)} on it must be pushed onto ${o.tile}.`, (o) => `Unless ${o.tile} is covered by the ${o.pic} stone, the door will stay shut.`, (o) => `${cap(o.tile)} is only for the stone which has ${aPic(o.pic)} on it.`,
      (o) => `The door stays shut until the ${o.pic} stone is on ${o.tile}.`, (o) => `If the ${o.pic} stone isn't on ${o.tile}, the door won't open.`, (o) => `The ${o.pic} stone has to be placed on ${o.tile}.`]],
  any: [[(o) => `There must be ${o.weight} on ${o.tile}.`, (o) => `${cap(o.tile)} needs ${o.weight} on it.`],
    [(o) => `The door won't open unless there is ${o.weight} on ${o.tile}.`, (o) => `If ${o.tile} is empty, the door will stay shut.`]],
  all: [[(o) => (o.single ? `There must be ${o.weight} on the gold tile.` : `There must be ${o.weight} on every gold tile.`)],
    [(o) => (o.single ? `The door will open as soon as there is ${o.weight} on the gold tile.` : `Unless there is ${o.weight} on every gold tile, the door will stay shut.`),
      (o) => `The door won't open unless there is ${o.weight} on ${o.single ? 'the' : 'every'} gold tile.`]],
  empty: [[(o) => `${cap(o.tile)} must stay empty.`, (o) => `There mustn't be anything heavy on ${o.tile}.`], [(o) => `If there is something heavy on ${o.tile}, the door will stay shut.`, (o) => `The door won't open until ${o.tile} is empty.`]],
  mummy: [[(o) => `${cap(o.who)} must stand on ${o.tile}. A stone is no good there.`, (o) => `${cap(o.tile)} is not for a stone. ${cap(o.who)} must stand on it.`],
    [(o) => `The door won't open unless ${o.who} is standing on ${o.tile}.`, (o) => `${cap(o.tile)} was made for ${o.who}, not for a stone.`]],
  first: [[(o) => `Always push the ${o.pic} stone first.`, (o) => `You must push the ${o.pic} stone before the other ${o.others}.`], [(o) => `Before ${o.two ? 'the' : 'any'} other stone is moved, the ${o.pic} stone must be pushed.`, (o) => `Don't move the other ${o.others} until you have pushed the ${o.pic} stone.`]],
  notfirst: [[(o) => `Never push the ${o.pic} stone first.`, (o) => `The ${o.pic} stone must not be the first stone you push.`], [(o) => `Before you push the ${o.pic} stone, you must push ${o.two ? 'the other' : 'another'} one.`, (o) => `The ${o.pic} stone mustn't be pushed until ${o.two ? 'the other' : 'another'} stone has moved.`]],
  last: [[(o) => `Never push ${o.two ? 'the other' : 'another'} stone after the ${o.pic} stone.`, (o) => `The ${o.pic} stone must be the last stone you push.`], [(o) => `After the ${o.pic} stone has been pushed, ${o.two ? "the other stone can't" : 'no other stone can'} be moved.`, (o) => `Once you push the ${o.pic} stone, you can't move the other${o.two ? ' one' : 's'} any more.`]],
  until: [[(o) => `Don't push the ${o.pic} stone before the ${o.other} stone is on its gold tile.`, (o) => `The ${o.other} stone must be on its gold tile before you push the ${o.pic} stone.`], [(o) => `The ${o.pic} stone mustn't be pushed until the ${o.other} stone is on its gold tile.`, (o) => `Unless the ${o.other} stone is on its gold tile, the ${o.pic} stone can't be moved.`]],
  apart: [[(o) => `Never push the ${o.pic} stone and the ${o.other} stone next to each other.`, (o) => `The ${o.pic} stone must never be next to the ${o.other} stone.`], [(o) => `The ${o.pic} stone and the ${o.other} stone must never be neighbours, not even for a moment.`, (o) => `The ${o.pic} stone must be kept away from the ${o.other} stone: they can never be next to each other.`]],
  times: [[(o) => `You can push the ${o.pic} stone only ${o.times}.`, (o) => `Never push the ${o.pic} stone more than ${o.times}.`], [(o) => `The ${o.pic} stone mustn't be pushed more than ${o.times}.`, (o) => `If you have pushed the ${o.pic} stone ${o.times}, you can't push it again.`]],
  never: [[(o) => `Never push the ${o.pic} stone ${o.way}.`, (o) => `You mustn't push the ${o.pic} stone ${o.way}.`], [(o) => `The ${o.pic} stone must never be pushed ${o.way}.`, (o) => `You can push the ${o.pic} stone any way you like, but never ${o.way}.`]],
  weak: [[(o) => `${cap(o.floor)} is too weak for a stone.`, (o) => `Never push a stone onto ${o.floor}. It is too weak!`], [(o) => `${cap(o.floor)} isn't strong enough to hold a stone.`, (o) => `If a stone is pushed onto ${o.floor}, the floor will break.`]],
  keepoff: [[(o) => `You mustn't step on ${o.floor}.`, (o) => `Never step on ${o.floor}.`], [(o) => `If you step on ${o.floor}, it will break.`, (o) => `${cap(o.floor)} isn't safe enough to step on.`]],
  // (the way of a mummy is blocked by walls, stones and closed gates, and by a lamp or a statue in the middle of a room: o.stop names what this room has)
  walk: [[(o) => `${cap(o.stop)}, ${o.who} always turns ${o.turn === 'back' ? 'round and walks back' : o.turn}.`, (o) => `${cap(o.who)} always turns ${o.turn === 'back' ? 'round' : o.turn} ${o.stop}.`],
    [(o) => `When its way is blocked, ${o.who} always turns ${o.turn === 'back' ? 'round and walks back' : o.turn}.`, (o) => `If something is in its way, ${o.who} will turn ${o.turn === 'back' ? 'round' : o.turn}.`]],
  copy: [[(o) => (o.opposite ? `${cap(o.who)} does the opposite of what you do: when you step left, it steps right.` : `${cap(o.who)} copies you: when you step left, it steps left too.`)],
    [(o) => (o.opposite ? `${cap(o.who)} always does the opposite: if you go left, it will go right.` : `${cap(o.who)} copies everything you do: if you go left, it will go left too.`), (o) => `Every time you take a step, ${o.who} takes one in ${o.opposite ? 'the opposite' : 'the same'} direction.`]],
  look: [[(o) => (o.away ? `${cap(o.who)} is shy. When it sees you, it walks away from you.` : `When ${o.who} sees you, it walks towards you.`), (o) => (o.away ? `When ${o.who} sees you, it walks away from you.` : `${cap(o.who)} walks towards you, but only when it sees you.`)],
    [(o) => (o.away ? `${cap(o.who)}, which is very shy, walks away from you when it sees you.` : `If ${o.who} can see you, it will walk towards you. If it can't, it will stand still.`), (o) => (o.away ? `If ${o.who} can see you, it will walk away from you. If it can't, it will stand still.` : `Unless ${o.who} sees you, it stands still. If it sees you, it walks towards you.`)]],
  sleep: [[(o) => `${cap(o.who)} sleeps until you push ${o.pic ? `the ${o.pic} stone` : 'a stone'}.`], [(o) => `${cap(o.who)} won't wake up unless ${o.pic ? `the ${o.pic} stone` : 'a stone'} is pushed.`, (o) => `${cap(o.who)} will wake up as soon as ${o.pic ? `the ${o.pic} stone` : 'a stone'} is pushed.`]],
  link: [[(o) => `${cap(o.button)} opens ${o.gate}.`, (o) => `${cap(o.gate)} is open only when something heavy is on ${o.button}.`], [(o) => `${cap(o.gate)} is opened by ${o.button}.`, (o) => `${cap(o.gate)} stays open only while something heavy is on ${o.button}.`]],
  alarm: [[(o) => `${cap(o.button)} wakes ${o.who}.`], [(o) => `If ${o.button} is pressed, ${o.who} will wake up.`, (o) => `${cap(o.who)} won't wake up unless ${o.button} is pressed.`]],
  fact: [[(o) => ({ fall: 'A mummy never looks down. It walks into a hole and fills it.', press: 'You are too light for a gold tile or a button, but a mummy is heavy enough.', knot: 'When two mummies meet, they are tied together and can never walk again.', fill: 'A stone can fill a hole. Then you can walk over it.' })[o.fact]],
    [(o) => ({ fall: "A mummy that comes to a hole doesn't see it, so it falls in and fills it.", press: "You aren't heavy enough to press a gold tile or a button, but a mummy is.", knot: 'If two mummies meet, they will be tied together and will never walk again.', fill: 'If a hole is filled with a stone, you can walk over it.' })[o.fact]]],
};
export const VARIANTS = Object.fromEntries(Object.entries(SAY).map(([k, v]) => [k, v.map((l) => l.length)]));
/** The words of rule i of a room, for the templates. */
export function wordsOf(room, i) {
  const q = room.rules[i], mums = room.mummies || [], tiles = squares(room, 'tile').length, o = { single: tiles === 1, weight: mums.length ? 'something heavy' : 'a stone' };
  if ('t' in q) o.tile = placeText('gold tile', q.at); if ('s' in q && q.s !== null) o.pic = room.stones[q.s].pic; if ('m' in q) o.who = `the mummy with the ${mums[q.m].scarf} scarf`;
  if ('b' in q) o.button = placeText('button', q.at); if ('g' in q) o.gate = placeText('gate', q.to);
  if (q.k === 'until' || q.k === 'apart') o.other = room.stones[q.by].pic;
  o.two = room.stones.length === 2; o.others = o.two ? 'stone' : 'stones'; const cells = room.map.join('');
  if (q.k === 'walk') o.stop = /[LSJCD]/.test(cells) ? 'when something is in its way' : cells.includes('G') ? 'at a wall, a stone or a closed gate' : 'at a wall or a stone';
  if (q.k === 'times') o.times = TIMES[q.n]; if (q.k === 'never') o.way = WAY[q.d]; if (q.k === 'weak' || q.k === 'keepoff') o.floor = placeText('floor', q.at); if (q.k === 'fact') o.fact = q.f;
  return Object.assign(o, { turn: q.turn, opposite: q.opposite, away: q.away });
}
/** Rule i in English. v: which of the sentences (room.rules[i].v or any number). */
export function sentence(room, i, grade, v = null) {
  const q = room.rules[i], hard = grade >= 8 ? 1 : 0, list = SAY[q.k][hard], n = v ?? (Array.isArray(q.v) ? q.v[hard] : q.v) ?? i; return list[n % list.length](wordsOf(room, i));
}
/** What is carved on the wall: { lines: one for each rule, words: [[English, Vietnamese], …] help for the hard words in them, at most 5 }. */
export function inscription(room, grade) {
  const hard = grade >= 8 ? 1 : 0;
  // each rule in all the ways it can be said, its own way first; then the choice in which the fewest lines share a pattern, a beginning, an "unless" or an "until"
  const ways = room.rules.map((q, i) => { const n = SAY[q.k][hard].length, from = (Array.isArray(q.v) ? q.v[hard] : q.v) ?? i; return Array.from({ length: n }, (_, k) => { const v = (from + k) % n, line = sentence(room, i, grade, v), low = line.toLowerCase(); return { line, k, tags: [q.k + v, low.split(' ').slice(0, 3).join(' '), ...['unless', 'until'].filter((w) => new RegExp(`\\b${w}\\b`).test(low)).flatMap((w) => [w, w + '!'])] }; }); });
  let best = null; const look = (i, got, used, price) => { if (best && price >= best.price) return; if (i === ways.length) { best = { price, lines: got }; return; } for (const w of ways[i]) look(i + 1, [...got, w.line], [...used, ...w.tags], price + w.k + 50 * w.tags.filter((t) => used.includes(t)).length); }; look(0, [], [], 0);
  return { lines: best.lines, words: hardWords(best.lines.join(' ')) };
}
const HELP = [['gold tile', 'ô gạch vàng trên sàn'], ['belongs on', 'có chỗ đúng là ở'], ['only if', 'chỉ khi'], ['unless', 'trừ khi, nếu không'], ['as soon as', 'ngay khi'], ['until', 'cho tới khi'], ['between', 'ở giữa hai vật'], ['next to each other', 'sát cạnh nhau'], ['next to', 'ngay sát bên'], ['in front of', 'ở ngay trước'], ['nearer', 'gần hơn'], ['further', 'xa hơn'], ['neighbours', 'hàng xóm, ở sát nhau'], ['not even', 'thậm chí cũng không'], ['kept away', 'giữ cho ở xa'], ['the opposite', 'điều ngược lại, hướng ngược lại'], ['copies', 'bắt chước'], ['direction', 'hướng'], ['turns round', 'quay ngược lại'], ['turn round', 'quay ngược lại'], ['way is blocked', 'đường đi bị chặn'], ['in its way', 'chắn đường nó'], ['closed gate', 'cánh cổng đang đóng'], ['is only for', 'chỉ dành cho'], ['has to be placed', 'phải được đặt'], ['is the place for', 'là chỗ của'], ['towards', 'về phía'], ['away from', 'ra xa khỏi'], ['shy', 'nhút nhát'], ['still', 'yên, không nhúc nhích'], ['too weak', 'quá yếu'], ['strong enough', 'đủ chắc'], ['safe enough', 'đủ an toàn'], ['heavy enough', 'đủ nặng'], ['too light', 'quá nhẹ'], ['something heavy', 'một vật nặng'], ['hold', 'đỡ, giữ'], ['twice', 'hai lần'], ['once', 'một khi; một lần'], ['more than', 'nhiều hơn'], ['any more', 'nữa (không còn)'], ['is covered by', 'được … đè lên'], ['was made for', 'được làm ra cho'], ['stay shut', 'vẫn đóng kín'], ['stays shut', 'vẫn đóng kín'], ['stay empty', 'để trống'], ['is no good', 'không dùng được'], ['wake up', 'thức dậy'], ['wakes', 'đánh thức'], ['tied together', 'bị buộc vào nhau'], ['fills', 'lấp đầy'], ['fill', 'lấp đầy'], ['is filled with', 'được lấp bằng'], ['stays open', 'cứ mở'], ['is opened by', 'được … mở ra'], ['mustn\'t', 'không được phép'], ['pressed', 'bị đè xuống']];
export function hardWords(text, most = 5) { const low = ' ' + text.toLowerCase().replace(/[^a-z' ]/g, ' ') + ' ', out = []; for (const [en, vi] of HELP) if (out.length < most && low.includes(` ${en} `) && !out.some(([x]) => x.includes(en))) out.push([en, vi]); return out; }

// ---------------------------------------------------------------- playing: what the board calls
const cellOf = (r, c) => (c === NONE ? null : [c % r.w, c / r.w | 0]);
/** A fresh state. States never change: keep the old ones in a list and undo is free (see undo). fill: what lies in each hole. */
export function newState(room) { const r = compile(room); return { room, r, a: r.start, steps: 0, hugs: 0, slips: 0, fill: {} }; }
/** Everything the board draws. Squares are [x, y], null when a thing is gone (it lies in a hole). */
export function view(st) {
  const { r, a, room } = st, on = (c) => { const s = stoneOn(r, a, 0, c), m = mummyOn(r, a, 0, c); return s ? { stone: s - 1 } : m ? { mummy: m - 1 } : null; };
  return {
    me: cellOf(r, a[0]), stones: room.stones.map((s, i) => ({ i, pic: s.pic || null, at: cellOf(r, a[1 + i]) })),
    mummies: (room.mummies || []).map((m, i) => { const d = a[r.mAt + 2 * i + 1]; return { i, k: m.k, scarf: m.scarf, slow: !!m.slow, at: cellOf(r, a[r.mAt + 2 * i]), dir: d & 3, asleep: d >= 4 && d < KNOT, knot: d === KNOT, foot: !!m.slow && (a[r.hAt + 1] & 1) === 1 }; }),
    tiles: r.tiles.map((c) => ({ at: cellOf(r, c), on: on(c) })), buttons: r.buttons.map((c) => ({ at: cellOf(r, c), on: on(c) })), gates: r.gates.map((c) => ({ at: cellOf(r, c), open: !gateShut(r, a, 0, c) })),
    holes: r.holes.map((c, i) => ({ at: cellOf(r, c), filled: a[r.hAt] & (1 << i) ? st.fill[i] || { stone: null } : null })), door: { side: room.door[0], n: +room.door.slice(1), at: cellOf(r, r.doorAt), open: open(r, a, 0) },
  };
}
/** One turn. move: 0 up, 1 right, 2 down, 3 left, 4 wait. Gives { state, kind, events, say }.
 *  kind: 'step' | 'cannot' (nothing happens) | 'hug' | 'forbidden' | 'shut' (the three failures: the state stays as it was before the step) | 'out'.
 *  say: { en, vi, rule, at } for the failures: rule is the number of the line on the wall to light up, at the square to point at. */
export function step(st, move) {
  const { r, a, room } = st, o = new Uint8Array(r.K); r.why = -1; const code = turn(r, a, 0, o, 0, move), events = [];
  if (code === 0) return { state: st, kind: 'cannot', events, say: null };
  if (code === 4) return { state: { ...st, slips: st.slips + 1 }, kind: 'shut', events, say: whyShut(st) };
  if (code === 3) { const at = r.next[r.next[a[0] * 4 + move] * 4 + move]; return { state: { ...st, slips: st.slips + 1 }, kind: 'forbidden', events, say: whyForbidden(room, r.why, room.rules[r.why].k === 'keepoff' ? cellOf(r, r.next[a[0] * 4 + move]) : cellOf(r, at)) }; }
  if (code === 2) { const m = hugger(r, a, move); return { state: { ...st, hugs: st.hugs + 1 }, kind: 'hug', events, say: whyHug(room, m, r, a), mummy: m }; }
  if (code === 5) return { state: { ...st, steps: st.steps + 1 }, kind: 'out', events: [{ k: 'out', from: cellOf(r, a[0]), dir: move }], say: null };
  const next = { ...st, a: o, steps: st.steps + 1, fill: st.fill }, was = view(st), now = view(next); if (a[0] !== o[0]) events.push({ k: 'walk', from: was.me, to: now.me, dir: move }); else events.push({ k: 'wait' });
  for (let s = 0; s < r.S; s++) if (a[1 + s] !== o[1 + s]) { const to = now.stones[s].at || cellOf(r, r.next[a[1 + s] * 4 + move]); events.push({ k: 'push', stone: s, from: was.stones[s].at, to, dir: move }); if (!now.stones[s].at) { const h = r.hole[to[1] * r.w + to[0]]; next.fill = { ...next.fill, [h]: { stone: s } }; events.push({ k: 'fill', hole: h, stone: s, at: to }); } }
  for (let m = 0; m < r.M; m++) {
    const p = was.mummies[m], q = now.mummies[m]; if (p.asleep && !q.asleep) events.push({ k: 'wake', mummy: m });
    if (p.at && !q.at) { let h = -1; for (let i = 0; i < r.holes.length; i++) if (now.holes[i].filled && !was.holes[i].filled && !(next.fill[i])) h = i; next.fill = { ...next.fill, [h]: { mummy: m } }; events.push({ k: 'fall', mummy: m, from: p.at, to: cellOf(r, r.holes[h]), hole: h }); }
    else if (q.at) { if (String(p.at) !== String(q.at)) events.push({ k: 'mummy', mummy: m, from: p.at, to: q.at, dir: q.dir }); else if (p.dir !== q.dir && !q.knot) events.push({ k: 'turn', mummy: m, dir: q.dir }); if (q.knot && !p.knot) events.push({ k: 'knot', mummy: m, at: q.at }); }
  }
  now.gates.forEach((g, i) => { if (g.open !== was.gates[i].open) events.push({ k: 'gate', gate: i, open: g.open }); }); if (now.door.open !== was.door.open) events.push({ k: 'door', open: now.door.open });
  return { state: next, kind: 'step', events, say: null };
}
/** Goes back to an earlier state and keeps the counts of hugs and slips. */
export const undo = (now, before) => ({ ...before, hugs: now.hugs, slips: now.slips });
/** Which mummy hugged? The first one whose step reaches the child. */
function hugger(r, a, move) {
  const kinds = r.kind, o = new Uint8Array(r.K);
  for (let m = 0; m < r.M; m++) { r.kind = kinds.map((x, i) => (i > m ? { k: 'still' } : x)); const c = turn(r, a, 0, o, 0, move); r.kind = kinds; if (c === 2) return m; }
  return 0;
}
/** Moves for a tap on square [x, y]: one step to a neighbour (it may push), or a walk in a straight line over free floor; [] when neither. */
export function tap(st, [x, y]) {
  const { r, a } = st, me = a[0], X = me % r.w, Y = me / r.w | 0; if (x === X && y === Y) return [WAIT]; if (x !== X && y !== Y) return [];
  const d = x === X ? (y < Y ? 0 : 2) : x > X ? 1 : 3, n = Math.abs(x - X) + Math.abs(y - Y); if (n === 1) return [d];
  for (let c = me, i = 0; i < n; i++) { c = r.next[c * 4 + d]; if (c < 0 || r.solid[c] || stoneOn(r, a, 0, c) || mummyOn(r, a, 0, c) || holeOpen(r, a, 0, c) || gateShut(r, a, 0, c)) return []; }
  return Array(n).fill(d);
}

// ---------------------------------------------------------------- why it did not work: one plain line, never the answer itself
const VI = { sun: 'mặt trời', moon: 'mặt trăng', eye: 'con mắt', cat: 'con mèo', fish: 'con cá', bird: 'con chim', snake: 'con rắn', boat: 'chiếc thuyền', flower: 'bông hoa', star: 'ngôi sao', blue: 'xanh dương', red: 'đỏ', green: 'xanh lá', yellow: 'vàng' }, WAYVI = ['lên trên', 'sang phải', 'xuống dưới', 'sang trái'], NVI = ['', 'một', 'hai', 'ba', 'bốn', 'năm'];
export const picVi = (p) => VI[p] || p;
/** The door refuses. Never the answer: an empty gold tile lights no line and no square; a wrong thing on a tile is framed, and the line that speaks of THIS THING
 *  is lit (so the child reads again where it belongs), never the line that says what this tile is waiting for. rule -1, at null: nothing to show. */
function whyShut(st) {
  const { r, a, room } = st, bad = r.need.filter((q) => !met(r, a, 0, q)).map((q) => ({ q, s: stoneOn(r, a, 0, q.c), m: mummyOn(r, a, 0, q.c) }));
  const { q, s, m } = bad.find((b) => (b.s || b.m) && b.q.k !== 'empty') || bad.find((b) => b.q.k !== 'empty') || bad[0], at = cellOf(r, q.c), out = (en, vi, rule = -1, sq = at) => ({ en, vi, rule, at: sq }), line = (f) => room.rules.findIndex(f);
  if (q.k === 'empty') return out('Something heavy is on a gold tile that must stay empty.', 'Có vật nặng nằm trên ô vàng phải để trống.', q.i);
  if (s && q.k === 'mummy') return out('A stone is on this gold tile, but the wall asks for somebody else.', 'Ô vàng này có hòn đá, nhưng chữ trên tường đòi "người" khác cơ.', room.stones[s - 1].pic ? line((x) => x.k === 'on' && x.s === s - 1) : -1);
  if (s) { const p = room.stones[s - 1].pic; return p ? out(`This gold tile is not the right place for the ${p} stone.`, `Ô vàng này không phải chỗ của hòn đá hình ${VI[p]}.`, line((x) => x.k === 'on' && x.s === s - 1)) : out('This gold tile wants a stone with a picture on it.', 'Ô vàng này cần hòn đá có hình khắc.'); }
  if (m) return out('The mummy is on the wrong gold tile.', 'Xác ướp đang đứng nhầm ô vàng.', line((x) => x.k === 'mummy' && x.m === m - 1));
  return out('There is a gold tile that still needs something. Read the wall again.', 'Còn một ô vàng đang chờ một thứ gì đó. Con đọc lại chữ trên tường nhé.', -1, null);
}
function whyForbidden(room, i, at) {
  const q = room.rules[i], pic = (s) => room.stones[s].pic, v = (s) => 'hòn đá hình ' + VI[pic(s)], out = (en, vi) => ({ en, vi, rule: i, at });
  switch (q.k) {
    case 'first': return out(`This is not the ${pic(q.s)} stone. Another stone comes first.`, `Đây không phải ${v(q.s)}. Có hòn đá khác phải đẩy trước.`);
    case 'notfirst': return out(`You pushed the ${pic(q.s)} stone first. The wall says no.`, `Con đẩy ${v(q.s)} đầu tiên. Chữ trên tường không cho.`);
    case 'last': return out(`You pushed the ${pic(q.s)} stone too early. Now the other stone${room.stones.length === 2 ? '' : 's'} can't move.`, `Con đẩy ${v(q.s)} quá sớm. Giờ ${room.stones.length === 2 ? 'hòn đá kia' : 'các hòn đá khác'} không được đẩy nữa.`);
    case 'until': return out(`It is too early to push the ${pic(q.s)} stone.`, `Chưa tới lúc đẩy ${v(q.s)}.`);
    case 'apart': return out(`The ${pic(q.s)} stone and the ${pic(q.by)} stone are next to each other. Oh no!`, `${v(q.s)[0].toUpperCase() + v(q.s).slice(1)} và ${v(q.by)} sát cạnh nhau rồi. Không được!`);
    case 'times': return out(`You have already pushed the ${pic(q.s)} stone ${TIMES[q.n]}. One square is one push.`, `Con đã đẩy ${v(q.s)} ${NVI[q.n]} lần rồi (đi một ô là một lần).`);
    case 'never': return out(`You pushed the ${pic(q.s)} stone ${WAY[q.d]}. That way is not allowed.`, `Con đẩy ${v(q.s)} ${WAYVI[q.d]}. Hướng đó không được phép.`);
    case 'weak': return out('Crack! This floor is too weak for the stone.', 'Rắc! Chỗ sàn này quá yếu, không đỡ được hòn đá.');
    default: return out('Crack! This floor is not safe for you.', 'Rắc! Chỗ sàn này không an toàn cho con.');
  }
}
/** Said wherever a mummy turns left or right: whose left it is. */
export const OWN = 'Trái, phải là của xác ướp.';
function whyHug(room, m, r, a) {
  const q = room.mummies[m], rule = room.rules.findIndex((x) => x.m === m && ['walk', 'copy', 'look'].includes(x.k)), who = `The mummy with the ${q.scarf} scarf`, vi = `Xác ướp khăn ${VI[q.scarf]}`, at = cellOf(r, a[r.mAt + 2 * m]);
  const [e, w] = q.k === 'walk' ? ['walked into you and gave you a big hug!', 'đi trúng con và ôm chặt một cái!'] : q.k === 'copy' ? (room.rules[rule]?.opposite ? ['took the opposite step and gave you a big hug!', 'bước ngược hướng con và ôm chặt một cái!'] : ['took the same step and gave you a big hug!', 'bước y như con và ôm chặt một cái!']) : ['saw you and gave you a big hug!', 'nhìn thấy con và chạy tới ôm một cái!'];
  return { en: `${who} ${e}`, vi: `${vi} ${w}${q.k === 'walk' && room.rules[rule]?.turn !== 'back' ? ' ' + OWN : ''}`, rule, at };
}
const DEAD = { en: "The door can't be opened from here any more. Undo a few steps.", vi: 'Từ thế này thì không mở được cửa nữa. Con lùi lại vài bước nhé.' };
/** A small kind hint: the next push that leads to the door, from where the child is now. { dead } when there is none any more.
 *  { en, vi, moves (the whole way to that push), stone, from, dir } ; without a push left: the way to go. */
// (among ways of the same length the one that waits instead of walking to and fro)
export function hint(st, cap = 400000) {
  const { r, a, room } = st, s = solve(r, a, { cap, order: [WAIT, 0, 1, 2, 3] }); if (!s.moves) return s.full ? { en: 'Try the stone nearest to you.', vi: 'Con thử hòn đá gần con nhất xem.', moves: [], full: true } : { ...DEAD, dead: true, moves: [] };
  const t = run(r, s.moves, a).trace;
  for (let i = 1; i < t.length; i++) for (let k = 1; k <= r.S; k++) if (t[i][k] !== t[i - 1][k]) {
    const d = s.moves[i - 1], p = room.stones[k - 1].pic, waits = s.moves.slice(0, i).filter((x) => x === WAIT).length;
    return { waits, en: `${waits ? `Follow the arrows and wait ${TIMES[waits] || waits + ' times'}. Then push` : 'Push'} ${p ? `the ${p} stone` : r.carved ? 'the stone with no picture' : 'this stone'} ${WAY[d]}.`, vi: `${waits ? `Đi theo mũi tên, chờ ${waits} lượt, rồi đẩy` : 'Đẩy'} hòn đá ${p ? 'hình ' + VI[p] : r.carved ? 'không có hình' : 'này'} ${WAYVI[d]}.`, moves: s.moves.slice(0, i), stone: k - 1, from: cellOf(r, t[i - 1][k]), dir: d };
  }
  const first = s.moves.slice(0, 4); return { en: `The stones are right. Now ${first.map((d) => (d === WAIT ? 'wait' : ['up', 'right', 'down', 'left'][d])).join(', ')}.`, vi: 'Các hòn đá đã đúng chỗ. Giờ con đi theo mũi tên.', moves: first, stone: -1 };
}
/** Can the door still be opened from here? (true also when the search gives up) */
export const alive = (st, cap = 400000) => { const s = solve(st.r, st.a, { cap }); return !!(s.moves || s.full); };
/** How many undos from the end of the history bring the child back to a state from which the door can be opened. The list may hold several runs
 *  ("Again" starts a new one and keeps the old): only the last one counts. Inside a run no dead state comes back to life, so halving finds the place. */
export function rescue(history) { let hi = history.length - 1, lo = hi; while (lo > 0 && history[lo].steps > 0) lo--; const n = hi; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (alive(history[m])) lo = m; else hi = m - 1; } return n - lo; }
/** The same room from the beginning: the wrong tries of this visit to the room are kept, so that a fresh start does not wash them away. */
export const restart = (st) => ({ ...newState(st.room), hugs: st.hugs, slips: st.slips });
/** 1 star for the door, 2 for few steps, 3 for (nearly) the best way. Each hint costs a star; so does a third slip (a door that refused, a forbidden push). */
export function stars(room, steps, hints = 0, slips = 0) { const { three, two } = limits(room), n = steps <= three ? 3 : steps <= two ? 2 : 1; return Math.max(1, Math.min(n - hints, slips >= 3 ? 2 : 3)); }

// ---------------------------------------------------------------- the laws in the child's words, shown once, in the room where a thing is new
export const TIPS = {
  push: { en: 'Walk into a stone to push it. You can never pull a stone.', vi: 'Đi vào hòn đá là đẩy nó. Không kéo lại được. Đẩy nhầm thì bấm Z để lùi.' },
  tile: { en: 'Only something heavy can press a gold tile. You are too light.', vi: 'Ô vàng chỉ nhận vật nặng (đá, xác ướp). Con đứng lên thì chưa đủ nặng.' },
  turns: { en: 'Nothing moves until you move. Take your time and read the wall.', vi: 'Con chưa đi thì không ai đi. Cứ thong thả đọc chữ trên tường.' },
  look: { en: "A mummy sees in straight lines. It can't see through a stone or a wall.", vi: 'Xác ướp nhìn theo đường thẳng, không nhìn xuyên qua đá hay tường.' },
  slow: { en: 'The mummy with the walking stick is slow: it takes one step every two turns.', vi: 'Xác ướp chống gậy đi chậm: con đi hai lượt nó mới đi một bước.' },
  hole: { en: 'A stone fills a hole. Then you can walk over it.', vi: 'Đẩy đá xuống hố là lấp được hố, rồi con đi qua được.' },
  walk: { en: 'A walking mummy goes straight on until something is in its way.', vi: 'Xác ướp khăn xanh dương cứ đi thẳng tới khi có gì chắn đường.' },
  fall: { en: 'A mummy never looks down. It walks into a hole and fills it.', vi: 'Xác ướp không bao giờ nhìn xuống chân: gặp hố là rơi xuống và lấp luôn cái hố.' },
  heavy: { en: 'A mummy is heavy enough for a gold tile or a button.', vi: 'Xác ướp đủ nặng để đè ô vàng hay cái nút trên sàn.' },
  gate: { en: 'A gate is open only while something heavy is on its button.', vi: 'Cổng chỉ mở khi còn vật nặng đè lên nút của nó.' },
  arrow: { en: 'You can leave an arrow only the way it points. So can stones and mummies.', vi: 'Đứng trên ô mũi tên thì chỉ đi ra được theo chiều mũi tên. Hòn đá, xác ướp cũng vậy.' },
  copy: { en: 'This mummy takes a step only when you take one. If you wait, it waits.', vi: 'Xác ướp này chỉ bước khi con bước. Con đứng chờ thì nó cũng đứng.' },
  knot: { en: 'When two mummies meet, they are tied together and can never walk again.', vi: 'Hai xác ướp đụng nhau thì băng quấn vào nhau, đứng yên luôn.' },
  sleep: { en: "A sleeping mummy stands in the way, but it doesn't move and doesn't see you.", vi: 'Xác ướp đang ngủ thì đứng yên, không thấy con, nhưng vẫn chắn đường.' },
  own: { en: "Left and right here are the mummy's own left and right, not yours.", vi: 'Trái, phải ở đây là của XÁC ƯỚP, không phải của con. Mũi tên chỉ hướng nó đi.' },
  count: { en: 'One square is one push, so count the squares.', vi: 'Hòn đá đi một ô là tính một lần đẩy, nên con đếm số ô nhé.' },
  lines: { en: 'Press a line on the wall to hear it and to see its hard words.', vi: 'Bấm vào một câu (hoặc phím 1-4) để nghe câu đó và xem từ khó.' },
  side: { en: '"Next to" means side by side or one above the other. A corner is fine.', vi: '"Next to" ở đây là sát cạnh nhau (trái, phải, trên, dưới). Chạm góc thì không sao.' },
};
// The rooms without end: 144 names (a word for how it feels, a word for what it once was) and a story that fits what lives in the room.
const FEEL = ['Quiet', 'Laughing', 'Golden', 'Forgotten', 'Whispering', 'Sleepy', 'Secret', 'Windy', 'Hidden', 'Noisy', 'Lonely', 'Strange'], PLACE = ['Kitchen', 'Bathroom', 'Library', 'Cupboard', 'Garden', 'Hall', 'Bedroom', 'Classroom', 'Museum', 'Theatre', 'Tunnel', 'Corner'];
const STORIES = {
  sleep: ['Shh! The mummy has only slept for two hundred years.', 'Somebody is dreaming of a very big sandwich.', 'A note on the door says: "Do not wake the baby!"', 'Please walk quietly. The mummy went to bed late.'],
  gate: ['Somebody has lost the key, so the king used buttons.', 'Every button here has a secret.', 'The king closed the gates because he wanted to eat alone.', 'Click! It is always nice to hear a gate open.'],
  shy: ['This mummy wants to make friends, but it is not easy.', 'It has never danced in front of other people.', 'This mummy is reading a book about being brave.', 'Say hello, and it goes red under its bandages.'],
  copy: ['One of you is the mirror. Which one?', 'It loves your hat. It wants the same one.', 'It has no ideas of its own today.', 'When you laugh, it laughs too.'],
  look: ['It has lost its glasses, but it can still see you.', 'It only wants to say hello. With both arms.', 'It has waited a long time for a visitor.', 'It is very good at finding people.'],
  walk: ['This mummy walks ten thousand steps every day.', 'It is looking for the way out too.', 'It has never asked anybody the way.', 'It never stops to read the wall. You should!'],
  none: ['The king loved puzzles and bad jokes.', 'You can hear your own feet in this room.', 'There is a whole hill of sand above your head.', 'Even the king had to do this one again.', 'The door laughs. Something in this room is funny.', 'Nobody has walked here for a long time.'],
};
function title(room, n) {
  const k = (n * 35 + 7) % 144, R = room.rules, kind = R.some((q) => q.k === 'sleep' || q.k === 'alarm') ? 'sleep' : R.some((q) => q.k === 'link') ? 'gate' : R.some((q) => q.k === 'look' && q.away) ? 'shy' : ['copy', 'look', 'walk'].find((x) => R.some((q) => q.k === x)) || 'none', l = STORIES[kind];
  return { name: `The ${FEEL[k % 12]} ${PLACE[k / 12 | 0]}`, story: l[(Math.floor(n / 3) + n) % l.length] };
}

// ---------------------------------------------------------------- landmarks for the words, turned rooms
const seeded = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(rnd() * (i + 1))); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Puts lamps, statues, jars … in the walls so that every square named in a rule can be shown with words, and writes the places into the rules.
 *  Gives a new room, or null when no choice of landmarks speaks clearly enough. */
export function decorate(room, rnd, tries = 60) {
  const h = room.map.length, w = room.map[0].length, D = doorSquare(room), wants = [], count = (s) => squares(room, s).length;
  room.rules.forEach((q, i) => {
    if ('t' in q && count('tile') > 1) wants.push({ i, key: 'at', sort: 'tile', n: q.t }); if ('b' in q && count('button') > 1) wants.push({ i, key: 'at', sort: 'button', n: q.b });
    if ('g' in q && count('gate') > 1) wants.push({ i, key: 'to', sort: 'gate', n: q.g }); if (q.k === 'weak' || q.k === 'keepoff') wants.push({ i, key: 'at', sort: 'floor', xy: [q.c % w, q.c / w | 0] });
  });
  const free = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? room.map[y][x] === '#' : !(room.door[0] === 'T' && y < 0 && x === D[0]) && !(room.door[0] === 'B' && y >= h && x === D[0]) && !(room.door[0] === 'L' && x < 0 && y === D[1]) && !(room.door[0] === 'R' && x >= w && y === D[1]));
  const wall = (x, y) => (y < 0 ? 'T' + x : y >= h ? 'B' + x : x < 0 ? 'L' + y : 'R' + y), LET = Object.fromEntries(Object.entries(LAND).map(([k, v]) => [v, k]));
  for (let n = 0; n < tries; n++) {
    const map = room.map.map((r) => [...r]), out = {}, names = mix(Object.values(LAND), rnd); let used = 0;
    const put = (x, y, name) => { if (x >= 0 && y >= 0 && x < w && y < h) { if (map[y][x] !== '#') return false; map[y][x] = LET[name]; } else { const k = wall(x, y); if (out[k]) return false; out[k] = name; } return true; };
    for (const t of wants) {
      const [x, y] = t.xy || squares(room, t.sort)[t.n], spots = [0, 1, 2, 3].map((d) => [x + DX[d], y + DY[d]]), pairs = [[0, 2], [1, 3]].filter(([p, q]) => free(...spots[p]) && free(...spots[q])), singles = spots.filter((s) => free(...s) && (t.sort !== 'floor' || s[0] < 0 || s[1] < 0 || s[0] >= w || s[1] >= h));
      const z = rnd(); if (pairs.length && used + 2 <= names.length && z < 0.7) { const [p, q] = pick(pairs, rnd), a = names[used++], b = rnd() < 0.35 ? a : names[used++]; put(...spots[p], a); put(...spots[q], b); } else if (singles.length && used < names.length && (z < 0.93 || t.sort === 'floor')) put(...pick(singles, rnd), names[used++]);
    }
    const made = { ...room, map: map.map((r) => r.join('')), wall: out, rules: room.rules.map((q) => ({ ...q })) }; let ok = true; const taken = new Set();
    for (const t of wants) { const all = t.sort === 'floor' ? floorPlaces(made, t.xy) : places(made, t.sort, t.n), list = all.filter((p) => !taken.has(p[0])).length ? all.filter((p) => !taken.has(p[0])) : all; if (!list.length) { ok = false; break; } const p = pick(list, rnd); taken.add(p[0]); made.rules[t.i][t.key] = p; }
    if (ok) return made;
  }
  return null;
}
/** The same room turned or seen in a mirror. t: 0-7 (1 left-right, 2 top-bottom, 4 rows become columns). Words are left out: decorate() writes new ones. */
export function transform(room, t) {
  const w = room.map[0].length, h = room.map.length, f = ([x, y]) => { let p = t & 1 ? w - 1 - x : x, q = t & 2 ? h - 1 - y : y; return t & 4 ? [q, p] : [p, q]; }, W = t & 4 ? h : w, H = t & 4 ? w : h;
  const dir = (d) => { const [p, q] = [DX[d] * (t & 1 ? -1 : 1), DY[d] * (t & 2 ? -1 : 1)], [x, y] = t & 4 ? [q, p] : [p, q]; return [0, 1, 2, 3].find((e) => DX[e] === x && DY[e] === y); }, odd = ((t & 1) + (t >> 1 & 1) + (t >> 2 & 1)) % 2 === 1;
  const map = Array.from({ length: H }, () => Array(W).fill('.')); room.map.forEach((r, y) => [...r].forEach((ch, x) => { const [p, q] = f([x, y]); map[q][p] = ARROWS.includes(ch) ? ARROWS[dir(ARROWS.indexOf(ch))] : LAND[ch] ? '#' : ch; }));
  const rows = map.map((r) => r.join('')), number = (sort, n) => { const [x, y] = f(squares(room, sort)[n]); return squares({ map: rows }, sort).findIndex(([p, q]) => p === x && q === y); }, D = f(doorSquare(room)), s = 'TRBL'[dir('TRBL'.indexOf(room.door[0]))];
  const rules = room.rules.map(({ at, to, v, ...q }) => { const o = { ...q }; if ('t' in q) o.t = number('tile', q.t); if ('b' in q) o.b = number('button', q.b); if ('g' in q) o.g = number('gate', q.g); if ('c' in q) { const [x, y] = f([q.c % w, q.c / w | 0]); o.c = y * W + x; } if (q.k === 'never') o.d = dir(q.d); if (q.k === 'walk' && odd && q.turn !== 'back') o.turn = q.turn === 'left' ? 'right' : 'left'; return o; });
  return { ...room, wall: {}, map: rows, door: s + (s === 'T' || s === 'B' ? D[0] : D[1]), me: f(room.me), stones: room.stones.map((x) => ({ ...x, at: f(x.at) })), mummies: (room.mummies || []).map((m) => ({ ...m, at: f(m.at), dir: dir(m.dir) })), rules };
}

// ---------------------------------------------------------------- endless rooms, made while the child plays
const PICS = ['sun', 'moon', 'eye', 'cat', 'fish', 'bird', 'snake', 'boat', 'flower', 'star'];
const LIMITS = new Set(['until', 'last', 'first', 'notfirst', 'apart', 'times', 'never', 'weak', 'keepoff']);
/** Is a made room good enough? Every stone and mummy counts, every line that forbids something costs steps, the wrong readings all fail, and so does the child who does not read. */
export function goodRoom(room, best, cap) {
  const lean = { cap }, cost = (off) => { const s = solve(compile(room, room.rules, off), undefined, lean); return s.moves ? s.steps : s.full ? -1 : Infinity; };
  for (let s = 0; s < room.stones.length; s++) if ([-1, best].includes(cost(['stone' + s])) || [-1, best].includes(cost(['gone' + s]))) return false;
  for (let m = 0; m < room.mummies.length; m++) if ([-1, best].includes(cost(['mummy' + m]))) return false;
  for (let i = 0; i < room.rules.length; i++) if (LIMITS.has(room.rules[i].k)) { const s = solve(compile(room, room.rules.filter((_, k) => k !== i)), undefined, lean); if (!s.moves || s.steps > best - 2) return false; }
  for (const m of misreadings(room)) if (['out', 'gave up'].includes(believe(room, m, lean).end)) return false; return !careless(room, lean);
}
/** One small change of a room: a wall more, a wall less, another start for a stone, a mummy or the child. */
function change(room, rnd) {
  const w = room.map[0].length, h = room.map.length, map = room.map.map((r) => [...r]), busy = new Set([room.me, ...room.stones.map((s) => s.at), ...room.mummies.map((m) => m.at)].map(String)), spots = room.rules.filter((q) => 'c' in q).map((q) => q.c), D = doorSquare(room);
  const free = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (map[y][x] === '.' && !busy.has(`${x},${y}`) && !spots.includes(y * w + x) && !(x === D[0] && y === D[1])) free.push([x, y]); if (!free.length) return room;
  const [x, y] = pick(free, rnd), z = rnd(), close = ([p, q]) => { const l = free.filter((c) => Math.abs(c[0] - p) + Math.abs(c[1] - q) <= 2); return l.length ? pick(l, rnd) : [x, y]; }, walls = []; map.forEach((r, q) => r.forEach((c, p) => { if (c === '#') walls.push([p, q]); }));
  if (z < 0.35 && walls.length) { const [p, q] = pick(walls, rnd); map[q][p] = '.'; map[y][x] = '#'; return { ...room, map: map.map((r) => r.join('')) }; }
  if (z < 0.75) { const i = Math.floor(rnd() * room.stones.length); return { ...room, stones: room.stones.map((s, k) => (k === i ? { ...s, at: close(s.at) } : s)) }; }
  if (z < 0.9 || !room.mummies.length) return { ...room, me: close(room.me) };
  return { ...room, mummies: room.mummies.map((m, k) => (k === 0 ? { ...m, at: close(m.at) } : m)) };
}
/** The three rooms of a visit in the golden top come as a wave: a middling one, a hard one, a short one to breathe. */
const WAVE = ['middle', 'long', 'short'];
/** Endless room number n (31, 32, …): always the same one for the same number. A proved plan is turned, changed a little, tried by the solver and given new pictures
 *  and new words; when no change is good enough the proved plan itself is used (proved in the tests), so there is always a way out. The plans of each sort stand in the
 *  order in which they are dealt: rising, and never the same set of laws twice within ten rooms. */
export function endlessRoom(n, { tries = 14 } = {}) {
  const rnd = seeded(n * 2654435761 % 4294967296 | 0), list = STOCK[WAVE[(n - LASTROOM - 1) % 3]], deal = Math.floor((n - LASTROOM - 1) / 3); for (let k = 0; k < 8; k++) rnd();
  for (let round = 0; ; round++) {
    const plan = unpack(list[(deal + round) % list.length]); const fine = [0, 1, 2, 3, 4, 5, 6, 7].filter((t) => plan.turns >> t & 1); let room = transform(plan, pick(fine, rnd)), best = plan.best;
    for (let k = 0; k < (plan.best > 36 ? 0 : tries); k++) {
      let next = change(room, rnd); if (rnd() < 0.5) next = change(next, rnd); const s = solve(compile(next), undefined, { cap: 9000 }); if (!s.moves || s.steps < plan.best * 0.85 || s.steps > plan.best * 1.3) continue;
      const t = run(compile(next), s.moves).trace; let pushes = 0; for (let i = 1; i < t.length; i++) for (let x = 1; x <= next.stones.length; x++) if (t[i][x] !== t[i - 1][x]) pushes++;
      if (pushes < plan.pushes * 0.75 || !goodRoom(next, s.steps, 12000)) continue; room = next; best = s.steps; break;
    }
    const keep = room.rules.some((q) => q.k === 'apart'), pics = mix(PICS, rnd), stones = room.stones.map((s, i) => (s.pic && !keep ? { ...s, pic: pics[i] } : s)), nice = decorate({ ...room, stones }, rnd); if (!nice) continue;
    nice.rules.forEach((q) => { q.v = [Math.floor(rnd() * 12), Math.floor(rnd() * 12)]; });
    return { ...nice, id: 'e' + n, floor: 6, number: n, ...title(nice, n), best, tips: [] };
  }
}
/** Short form of a plan (the last number: which of its eight turns and mirrors are proved, one bit each; ways of the same length are tried in another order there, so a wrong reading may slip through in some): map rows / door / child / stones / mummies / rules. */
export function pack(room, best, pushes) { return JSON.stringify([room.map.map((r) => r.replace(/[LSJCD]/g, '#')).join('/'), room.door, room.me, room.stones.map((s) => [s.pic, ...s.at]), (room.mummies || []).map((m) => [m.k, ...m.at, m.dir, m.scarf, m.slow ? 1 : 0]), room.rules.map(({ at, to, v, ...q }) => q), best, pushes]); }
export function unpack(p) { const [m, door, me, s, k, rules, best, pushes, turns = 255] = p; return { turns, map: m.split('/'), door, me, stones: s.map(([pic, x, y]) => ({ pic, at: [x, y] })), mummies: k.map(([kind, x, y, dir, scarf, slow]) => ({ k: kind, at: [x, y], dir, scarf, slow: !!slow })), rules, best, pushes }; }

// ---------------------------------------------------------------- a visit, and what is kept between visits
export const VISIT = 3, LASTROOM = 30, FLOORS = 5;
/** Progress as it is saved: { room: number of the next room (1, 2, … 31, …), stars: { p01: 1-3 }, more: stars of all the endless rooms together (only when there are any) }. Anything missing or broken becomes a fresh start. */
export function tidyProgress(p) {
  const o = p && typeof p === 'object' ? p : {}, n = Math.floor(Number(o.room)), stars = {}; if (o.stars && typeof o.stars === 'object') for (const r of ROOMS) { const v = Math.floor(Number(o.stars[r.id])); if (v >= 1) stars[r.id] = Math.min(3, v); }
  const more = Math.floor(Number(o.more)); return { room: n >= 1 && n < 1e6 ? n : 1, stars, ...(more > 0 && more < 1e7 ? { more } : {}) };
}
/** After a room: the best number of stars stays, and the next room opens when this was the newest one. A room without end is never met again, so its stars go into one sum (`more`), once. */
export function record(p, room, n) {
  const o = tidyProgress(p), stars = { ...o.stars }; let more = o.more || 0; if (/^p\d\d$/.test(room.id)) stars[room.id] = Math.max(stars[room.id] || 0, n); else if (room.number >= o.room) more += n;
  return { room: Math.max(o.room, room.number + 1), stars, ...(more ? { more } : {}) };
}
/** Up to how many steps are three stars, and two? */
export const limits = (room) => ({ three: room.best + Math.max(2, Math.round(room.best * 0.15)), two: Math.round(room.best * 1.6) + 2 });
/** Room number n (1-30 the pyramid, from 31 on endless), ready for the board: with .lines and .words for the grade. */
export function roomFor(n, grade) { const room = n <= LASTROOM ? ROOMS[Math.max(1, n) - 1] : endlessRoom(n), { lines, words } = inscription(room, grade); return { ...room, grade, lines, words, tips: (room.tips || []).map((k) => ({ k, ...TIPS[k] })) }; }
/** One visit: up to three new rooms from number `from` on; the last visit inside the pyramid ends with room 30. */
export function pyramidRound({ grade = 6, from = 1, count = VISIT } = {}) { const n = tidyProgress({ room: from }).room, rooms = []; for (let k = n; k < n + count && !(n <= LASTROOM && k > LASTROOM); k++) rooms.push(roomFor(k, grade)); return { grade, from: n, rooms }; }

// ---------------------------------------------------------------- the thirty rooms (best: the fewest steps, found by the solver; idea: the laws without which the room cannot be opened, or only by a much longer way)
export const ROOMS = [
  { id: 'p01', number: 1, floor: 1, name: 'Good Morning, Stone', story: 'The door opens one eye. Nobody has said hello to it for a long time.', map: ['....#', '..#..', '#.#.#', '#....', '_....'], wall: {}, door: 'T1', me: [3, 1], stones: [{ pic: 'sun', at: [3, 2] }, { pic: 'moon', at: [1, 3] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, v: [0, 1] }], tips: ['turns', 'push', 'tile', 'lines'], idea: [], best: 14 },
  { id: 'p02', number: 2, floor: 1, name: 'One Tile Too Many', story: 'Two gold tiles, two stones and one small problem.', map: ['#.._.', '.##..', '.....', '.#...', '_....'], wall: { L4: 'jar', T3: 'drum' }, door: 'B1', me: [0, 2], stones: [{ pic: null, at: [1, 2] }, { pic: null, at: [3, 0] }], mummies: [], rules: [{ k: 'any', t: 1, at: ['near'], v: [0, 0] }, { k: 'empty', t: 0, at: ['next', 'drum'], v: [0, 0] }], tips: [], idea: [], best: 18 },
  { id: 'p03', number: 3, floor: 1, name: 'After You', story: 'The sun is in a hurry. So is the moon.', map: ['...#.', '#._..', '#....', '....#', '..._J'], wall: {}, door: 'R2', me: [4, 1], stones: [{ pic: 'sun', at: [3, 1] }, { pic: 'moon', at: [2, 3] }], mummies: [], rules: [{ k: 'on', s: 0, t: 1, at: ['next', 'jar'], v: [0, 1] }, { k: 'on', s: 1, t: 0, at: ['side', 'top'], v: [1, 2] }], tips: [], idea: [], best: 16 },
  { id: 'p04', number: 4, floor: 1, name: 'A Very Slow Hello', story: 'An old mummy with a walking stick lives here. It loves hugs.', map: ['.....', '...._', '###..', '##..#', '....#'], wall: {}, door: 'T3', me: [1, 4], stones: [{ pic: null, at: [3, 3] }], mummies: [{ k: 'look', slow: true, dir: 0, at: [3, 0], scarf: 'red' }], rules: [{ k: 'all', v: [0, 0] }, { k: 'look', m: 0, away: false, v: [0, 0] }], tips: ['look', 'slow'], idea: ['shield+stop'], best: 18 },
  { id: 'p05', number: 5, floor: 1, name: "Don't Look Now", story: 'Its eyes are much better than its legs.', map: ['...##', '....#', '...##', '....#', '...._'], wall: {}, door: 'B3', me: [0, 0], stones: [{ pic: 'eye', at: [1, 1] }, { pic: 'fish', at: [2, 1] }], mummies: [{ k: 'look', slow: true, dir: 0, at: [1, 3], scarf: 'red' }], rules: [{ k: 'on', s: 0, t: 0, v: [1, 3] }, { k: 'look', m: 0, away: false, v: [1, 1] }], tips: [], idea: ['shield+stop'], best: 15 },
  { id: 'p06', number: 6, floor: 1, name: 'Mind the Floor', story: 'This floor is older than the king and his grandmother.', map: ['##..._', '#S.J..', '...#..', '......', '##....'], wall: {}, door: 'R1', me: [3, 0], stones: [{ pic: null, at: [4, 1] }], mummies: [{ k: 'look', slow: true, dir: 1, at: [3, 4], scarf: 'red' }], rules: [{ k: 'all', v: [0, 0] }, { k: 'keepoff', p: 0, c: 8, at: ['between', 'statue', 'jar'], v: [0, 0] }, { k: 'look', m: 0, away: false, v: [1, 1] }], tips: [], idea: [], best: 22 },
  { id: 'p07', number: 7, floor: 2, name: 'Goodbye, Stone', story: 'One of these two stones will not stay with us for long.', map: ['....._', '......', '..#...', '#.....', '#..*##'], wall: {}, door: 'B3', me: [5, 1], stones: [{ pic: 'eye', at: [4, 3] }, { pic: 'fish', at: [2, 1] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, v: [2, 2] }], tips: ['hole'], idea: ['fill'], best: 24 },
  { id: 'p08', number: 8, floor: 2, name: 'Look Down!', story: 'This mummy is thinking about lunch, not about its feet.', map: ['####..', '#*....', '...##.', '...#..', '#...#.'], wall: {}, door: 'R3', me: [3, 4], stones: [{ pic: null, at: [2, 3] }, { pic: null, at: [1, 2] }], mummies: [{ k: 'walk', dir: 2, at: [1, 4], scarf: 'blue' }], rules: [{ k: 'fact', f: 'fall', v: [0, 0] }, { k: 'walk', m: 0, turn: 'back', v: [1, 1] }], tips: ['walk'], idea: ['fall'], best: 18 },
  { id: 'p09', number: 9, floor: 2, name: 'Crack!', story: 'Somebody has walked here in very heavy shoes.', map: ['#.._..', '...#..', '...#..', '......', '.#...*'], wall: { T2: 'jar' }, door: 'R4', me: [0, 1], stones: [{ pic: 'boat', at: [3, 4] }, { pic: 'star', at: [1, 1] }], mummies: [], rules: [{ k: 'on', s: 1, t: 0, v: [0, 4] }, { k: 'weak', p: 0, c: 2, at: ['front', 'jar'], v: [0, 0] }], tips: [], idea: ['fill'], best: 25 },
  { id: 'p10', number: 10, floor: 2, name: 'A Corner for a Mummy', story: 'Is there no wall in the right place? Then make one.', map: ['#L.....', '._.....', '.......', '....S..', '...._..'], wall: { B4: 'statue' }, door: 'B1', me: [2, 4], stones: [{ pic: null, at: [1, 3] }], mummies: [{ k: 'walk', dir: 0, at: [6, 1], scarf: 'blue' }], rules: [{ k: 'mummy', m: 0, t: 0, at: ['side', 'top'], v: [0, 0] }, { k: 'empty', t: 1, at: ['between', 'statue', 'statue'], v: [0, 0] }, { k: 'walk', m: 0, turn: 'left', v: [0, 0] }], tips: ['heavy', 'own'], idea: ['stop'], best: 22 },
  { id: 'p11', number: 11, floor: 2, name: 'Hide and Seek', story: 'Two stones, two tiles, and somebody who is always looking.', map: ['...###', '.#..##', '.....#', '...._D', '_C#.##', '..#...'], wall: { L4: 'statue' }, door: 'B3', me: [5, 5], stones: [{ pic: 'eye', at: [3, 4] }, { pic: 'moon', at: [2, 3] }], mummies: [{ k: 'look', slow: true, dir: 3, at: [3, 1], scarf: 'red' }], rules: [{ k: 'on', s: 0, t: 0, at: ['next', 'drum'], v: [2, 0] }, { k: 'on', s: 1, t: 1, at: ['side', 'left'], v: [0, 1] }, { k: 'look', m: 0, away: false, v: [0, 0] }], tips: [], idea: ['shield+stop'], best: 29 },
  { id: 'p12', number: 12, floor: 2, name: 'The Helpful Mummy', story: 'Sometimes the problem is also the answer.', map: ['..#....', '....*..', '..#.#..', '#.#_##.', '#......', '##.#..#'], wall: {}, door: 'R1', me: [3, 1], stones: [{ pic: 'cat', at: [1, 3] }, { pic: null, at: [2, 1] }], mummies: [{ k: 'walk', dir: 3, at: [0, 0], scarf: 'blue' }, { k: 'look', dir: 0, at: [5, 1], scarf: 'red' }], rules: [{ k: 'on', s: 0, t: 0, v: [0, 2] }, { k: 'walk', m: 0, turn: 'left', v: [1, 0] }, { k: 'look', m: 1, away: false, v: [0, 1] }], tips: ['fall'], idea: ['fall', 'stop'], best: 33 },
  { id: 'p13', number: 13, floor: 3, name: 'The Family Photo', story: 'The cat, the bird and the snake want to be in one picture.', map: ['#_.#._', '...##.', '...##.', 'L.....', '_.....'], wall: { T1: 'chair', T5: 'drum', B0: 'statue' }, door: 'L2', me: [2, 4], stones: [{ pic: 'cat', at: [2, 3] }, { pic: 'bird', at: [5, 2] }, { pic: 'snake', at: [1, 3] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, at: ['nth', 2, 'right'], v: [0, 0] }, { k: 'on', s: 1, t: 1, at: ['next', 'drum'], v: [1, 1] }, { k: 'on', s: 2, t: 2, at: ['between', 'lamp', 'statue'], v: [2, 3] }], tips: [], idea: [], best: 29 },
  { id: 'p14', number: 14, floor: 3, name: 'Cat and Fish', story: 'The cat is hungry, and the fish knows it.', map: ['...#.', '.....', '...._', '.....', '_.#..'], wall: { B0: 'drum', R2: 'lamp' }, door: 'R3', me: [3, 4], stones: [{ pic: 'cat', at: [3, 3] }, { pic: 'fish', at: [1, 2] }], mummies: [], rules: [{ k: 'on', s: 0, t: 1, at: ['corner'], v: [2, 1] }, { k: 'on', s: 1, t: 0, at: ['near'], v: [1, 2] }, { k: 'apart', s: 0, by: 1, v: [0, 0] }], tips: ['side'], idea: [], best: 29 },
  { id: 'p15', number: 15, floor: 3, name: 'Me First!', story: 'This cat has never waited for anyone.', map: ['...##', '...##', '#_.#.', '.....', '.....'], wall: {}, door: 'L3', me: [1, 0], stones: [{ pic: 'flower', at: [2, 1] }, { pic: 'cat', at: [1, 1] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, v: [1, 0] }, { k: 'first', s: 1, v: [0, 1] }], tips: [], idea: [], best: 21 },
  { id: 'p16', number: 16, floor: 3, name: 'The Snake Says No', story: 'There is one thing that this snake will never do.', map: ['#.#..#', '...._.', '#.....', '....S#', '#..._#'], wall: { B4: 'drum' }, door: 'T3', me: [5, 1], stones: [{ pic: 'snake', at: [3, 2] }, { pic: 'bird', at: [3, 1] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, at: ['side', 'top'], v: [0, 0] }, { k: 'on', s: 1, t: 1, at: ['far'], v: [1, 1] }, { k: 'never', s: 0, d: 3, v: [0, 0] }], tips: [], idea: [], best: 30 },
  { id: 'p17', number: 17, floor: 3, name: 'Time for Bed', story: 'The moon is always the last one to go to bed.', map: ['##.##.', '##..#.', '....#.', '......', '_...._'], wall: { L4: 'jar', B5: 'drum' }, door: 'R2', me: [0, 2], stones: [{ pic: 'sun', at: [1, 2] }, { pic: 'moon', at: [1, 3] }, { pic: 'eye', at: [5, 2] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, at: ['next', 'jar'], v: [0, 1] }, { k: 'on', s: 1, t: 1, at: ['near'], v: [1, 0] }, { k: 'last', s: 1, v: [0, 0] }], tips: [], idea: [], best: 32 },
  { id: 'p18', number: 18, floor: 3, name: 'Day and Night', story: 'First the morning, then the evening. The king liked rules.', map: ['...#...', '.......', '......#', '.._..._', '.......', '...#...'], wall: { R3: 'chair' }, door: 'B4', me: [4, 1], stones: [{ pic: 'sun', at: [3, 1] }, { pic: 'moon', at: [5, 1] }], mummies: [{ k: 'walk', dir: 1, at: [5, 5], scarf: 'blue' }], rules: [{ k: 'on', s: 0, t: 1, at: ['next', 'chair'], v: [2, 0] }, { k: 'on', s: 1, t: 0, at: ['side', 'left'], v: [0, 3] }, { k: 'until', s: 1, by: 0, v: [0, 0] }, { k: 'walk', m: 0, turn: 'right', v: [0, 0] }], tips: [], idea: [], best: 39 },
  { id: 'p19', number: 19, floor: 4, name: 'The Mummy in the Mirror', story: 'It has put on a green scarf, only for you.', map: ['..#..', '#.#.#', '..#..', '.....', '.#.._'], wall: {}, door: 'R3', me: [1, 0], stones: [{ pic: null, at: [1, 1] }], mummies: [{ k: 'copy', dir: 0, at: [3, 4], scarf: 'green' }], rules: [{ k: 'mummy', m: 0, t: 0, v: [0, 0] }, { k: 'copy', m: 0, opposite: false, v: [1, 1] }], tips: ['copy'], idea: ['press'], best: 15 },
  { id: 'p20', number: 20, floor: 4, name: 'Two Gates', story: 'Click! Something opens. But where?', map: ['..._#..', '.G.=J.G', '#......', '#...=.#', '###..##', '###.###'], wall: { R1: 'lamp' }, door: 'T2', me: [3, 5], stones: [{ pic: 'boat', at: [5, 1] }, { pic: null, at: [3, 4] }], mummies: [], rules: [{ k: 'on', s: 0, t: 0, v: [0, 1] }, { k: 'link', b: 0, g: 1, at: ['next', 'jar'], to: ['side', 'right'], v: [0, 0] }, { k: 'link', b: 1, g: 0, at: ['far'], to: ['near'], v: [1, 1] }], tips: ['gate'], idea: [], best: 33 },
  { id: 'p21', number: 21, floor: 4, name: 'Too Shy for Hugs', story: 'This mummy is more afraid of you than you are of it.', map: ['_C*.#..', '.#...#.', '.#.....', '....###', '.._.###'], wall: { L0: 'drum', B2: 'lamp' }, door: 'L1', me: [6, 2], stones: [{ pic: null, at: [5, 2] }], mummies: [{ k: 'look', dir: 0, at: [2, 1], scarf: 'red' }], rules: [{ k: 'any', t: 0, at: ['near'], v: [1, 1] }, { k: 'empty', t: 1, at: ['next', 'lamp'], v: [0, 0] }, { k: 'look', m: 0, away: true, v: [0, 0] }], tips: [], idea: ['fall'], best: 28 },
  { id: 'p22', number: 22, floor: 4, name: 'The Mummy Who Says No', story: 'You say yes, it says no. You go in, it goes out.', map: ['##.#.#', '...#..', '......', '#.#...', '....._'], wall: {}, door: 'B1', me: [3, 4], stones: [{ pic: null, at: [3, 3] }], mummies: [{ k: 'copy', dir: 2, at: [1, 4], scarf: 'green' }], rules: [{ k: 'mummy', m: 0, t: 0, v: [0, 0] }, { k: 'copy', m: 0, opposite: true, v: [0, 0] }], tips: [], idea: ['press', 'stop'], best: 23 },
  { id: 'p23', number: 23, floor: 4, name: 'Heavy Sleeper', story: 'Shh! Somebody useful is sleeping here.', map: ['#.#....', '....#..', '=...###', '.....G.', '..#_...', '###....'], wall: {}, door: 'B5', me: [4, 5], stones: [{ pic: 'moon', at: [5, 4] }, { pic: 'boat', at: [4, 4] }], mummies: [{ k: 'walk', dir: 1, at: [2, 1], scarf: 'blue' }], rules: [{ k: 'on', s: 1, t: 0, v: [2, 4] }, { k: 'sleep', m: 0, s: 0, v: [0, 1] }, { k: 'walk', m: 0, turn: 'right', v: [0, 0] }, { k: 'link', b: 0, g: 0, v: [1, 1] }], tips: ['sleep'], idea: ['press'], best: 32 },
  { id: 'p24', number: 24, floor: 4, name: 'Two Old Friends', story: 'These two have not met for three thousand years.', map: ['#......', '#...._.', 'D_D....', '.##..#.', '.......', '#......'], wall: {}, door: 'R0', me: [0, 4], stones: [{ pic: null, at: [1, 4] }], mummies: [{ k: 'walk', dir: 3, at: [6, 2], scarf: 'blue' }, { k: 'look', dir: 1, at: [3, 5], scarf: 'red' }], rules: [{ k: 'any', t: 1, at: ['far'], v: [0, 0] }, { k: 'empty', t: 0, at: ['near'], v: [0, 0] }, { k: 'walk', m: 0, turn: 'left', v: [0, 1] }, { k: 'look', m: 1, away: false, v: [1, 0] }], tips: ['knot'], idea: ['knot'], best: 34 },
  { id: 'p25', number: 25, floor: 5, name: 'Follow the Arrow', story: 'The king painted arrows because he was always lost.', map: ['#.<.^#', '......', '..L_..', '....^.', '#...#.', '##..D_'], wall: { R5: 'chair' }, door: 'R3', me: [1, 4], stones: [{ pic: 'cat', at: [4, 2] }, { pic: 'fish', at: [3, 4] }], mummies: [], rules: [{ k: 'on', s: 0, t: 1, at: ['side', 'bottom'], v: [1, 0] }, { k: 'on', s: 1, t: 0, at: ['next', 'lamp'], v: [0, 1] }, { k: 'notfirst', s: 0, v: [0, 0] }], tips: ['arrow'], idea: [], best: 30 },
  { id: 'p26', number: 26, floor: 5, name: 'The Wrong Button', story: 'One button is good news. The other one is not.', map: ['.#.##.#', '=.....#', '..#....', '._.##..', '#.=....', '.G..###'], wall: { L1: 'chair' }, door: 'T2', me: [2, 3], stones: [{ pic: 'eye', at: [5, 3] }, { pic: null, at: [1, 2] }], mummies: [{ k: 'walk', dir: 0, at: [3, 5], scarf: 'blue' }], rules: [{ k: 'on', s: 0, t: 0, v: [1, 0] }, { k: 'link', b: 1, g: 0, at: ['side', 'bottom'], v: [0, 0] }, { k: 'alarm', b: 0, m: 0, at: ['next', 'chair'], v: [0, 0] }, { k: 'walk', m: 0, turn: 'left', v: [1, 0] }], tips: [], idea: ['press'], best: 42 },
  { id: 'p27', number: 27, floor: 5, name: 'More Holes Than Floor', story: 'A small room with two big surprises.', map: ['#.*..', '..*..', '.#_..', '.....', '.#..#'], wall: {}, door: 'R1', me: [0, 4], stones: [{ pic: 'snake', at: [1, 1] }, { pic: null, at: [1, 3] }], mummies: [{ k: 'copy', dir: 1, at: [3, 3], scarf: 'green' }], rules: [{ k: 'on', s: 0, t: 0, v: [0, 1] }, { k: 'times', s: 0, n: 2, v: [1, 0] }, { k: 'copy', m: 0, opposite: false, v: [0, 0] }], tips: [], idea: ['fill', 'fall'], best: 24 },
  { id: 'p28', number: 28, floor: 5, name: 'Three Is a Party', story: 'One is shy, one copies you, and one has to think. That is you.', map: ['.....#.', '#.#....', '###....', '.....*#', '....S_L', '..##._.'], wall: { B5: 'chair' }, door: 'R2', me: [0, 3], stones: [{ pic: 'sun', at: [3, 2] }], mummies: [{ k: 'look', dir: 0, at: [3, 3], scarf: 'red' }, { k: 'copy', dir: 0, at: [5, 2], scarf: 'green' }], rules: [{ k: 'on', s: 0, t: 0, at: ['between', 'statue', 'lamp'], v: [2, 0] }, { k: 'mummy', m: 1, t: 1, at: ['next', 'chair'], v: [0, 0] }, { k: 'look', m: 0, away: true, v: [1, 0] }, { k: 'copy', m: 1, opposite: false, v: [0, 1] }], tips: [], idea: ['fall', 'press'], best: 34 },
  { id: 'p29', number: 29, floor: 5, name: 'Not Enough Stones', story: 'Count the stones. Then count them again.', map: ['._.#.##', '#.#._D.', '#......', '.....#.', '##...#.', '###.##.', '###..#.', '###...*'], wall: { T1: 'jar' }, door: 'R1', me: [5, 2], stones: [{ pic: 'eye', at: [3, 6] }, { pic: null, at: [6, 3] }], mummies: [{ k: 'walk', dir: 2, at: [1, 1], scarf: 'blue' }], rules: [{ k: 'on', s: 0, t: 1, at: ['next', 'drum'], v: [0, 0] }, { k: 'any', t: 0, at: ['side', 'left'], v: [0, 0] }, { k: 'walk', m: 0, turn: 'left', v: [1, 1] }], tips: [], idea: ['fill', 'press', 'stop'], best: 55 },
  { id: 'p30', number: 30, floor: 5, name: "The King's Last Door", story: 'The last door smiles. Nobody has come this far before.', map: ['......', '#.#_..', '#.#J..', '#.##_L', '#.....', '##.#..', '##.#..'], wall: {}, door: 'T1', me: [5, 5], stones: [{ pic: 'moon', at: [4, 4] }, { pic: 'boat', at: [4, 1] }, { pic: 'eye', at: [5, 1] }], mummies: [{ k: 'walk', dir: 0, at: [3, 0], scarf: 'blue' }], rules: [{ k: 'on', s: 1, t: 0, at: ['near'], v: [0, 1] }, { k: 'mummy', m: 0, t: 1, at: ['side', 'bottom'], v: [0, 0] }, { k: 'sleep', m: 0, s: 0, v: [0, 1] }, { k: 'walk', m: 0, turn: 'left', v: [1, 1] }], tips: [], idea: ['press', 'stop'], best: 55 },
];
/** Proved plans for the endless rooms: see pack / unpack. */
const STOCK = {
  middle: [
    ["##.*.../##...../....#../..._..#/_.##..#","L3",[5,4],[[null,5,3]],[["look",5,0,0,"red",0]],[{"k":"any","t":1},{"k":"empty","t":0},{"k":"look","m":0,"away":true}],22,10,255],
    ["._...../..#...#/......./......./....#_.","T3",[4,2],[[null,5,2]],[["walk",0,0,0,"blue",0]],[{"k":"mummy","m":0,"t":1},{"k":"empty","t":0},{"k":"walk","m":0,"turn":"left"}],25,12,255],
    ["....##/....../..#_._/#.##../####.#/##....","R2",[5,5],[["moon",4,4],["star",4,1]],[["walk",0,0,2,"blue",0]],[{"k":"on","s":1,"t":0},{"k":"empty","t":1},{"k":"sleep","m":0,"s":0},{"k":"walk","m":0,"turn":"right"}],25,8,255],
    ["...*../...#../....../#...._/#..##.","T3",[2,4],[[null,2,2],[null,1,3]],[],[{"k":"all"},{"k":"weak","p":0,"c":2}],26,13,255],
    ["#.#.._./......./..##.../#.._#../.......","B1",[2,3],[[null,1,2]],[["walk",1,0,0,"blue",0]],[{"k":"any","t":1},{"k":"empty","t":0},{"k":"walk","m":0,"turn":"left"}],26,13,255],
    ["#..##../..._.../......./.#...../.#._.#.","R3",[6,2],[[null,5,1]],[["walk",5,0,0,"blue",0]],[{"k":"mummy","m":0,"t":1},{"k":"empty","t":0},{"k":"walk","m":0,"turn":"left"}],25,12,255],
    ["#_..../..#.../##_.../##...#/##...#","T2",[4,0],[["cat",4,2],["fish",3,1]],[["copy",4,4,0,"green",0]],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"apart","s":0,"by":1},{"k":"copy","m":0,"opposite":false}],27,9,255],
    ["_..####/#..#.##/......./#_...../.....##","T2",[1,0],[[null,2,1]],[["walk",0,4,2,"blue",0],["look",3,3,3,"red",0]],[{"k":"any","t":0},{"k":"empty","t":1},{"k":"walk","m":0,"turn":"left"},{"k":"look","m":1,"away":false}],24,11,255],
    ["#....#/....*#/._.#../....../#...#_","R2",[0,1],[[null,1,3],[null,2,2]],[["walk",3,3,1,"blue",0]],[{"k":"any","t":1},{"k":"empty","t":0},{"k":"weak","p":0,"c":23},{"k":"walk","m":0,"turn":"left"}],28,12,255],
    ["#...#./_..##./_#..../....../.....#","L4",[5,3],[["flower",1,1],["cat",4,2]],[["walk",1,0,2,"blue",0]],[{"k":"on","s":0,"t":1},{"k":"empty","t":0},{"k":"first","s":1},{"k":"walk","m":0,"turn":"right"}],28,8,255],
    [".G...#./..#.#../..#..../.....#./_.#..#=/####...","L2",[4,3],[["moon",2,3],["boat",3,3]],[["walk",5,2,3,"blue",0]],[{"k":"on","s":1,"t":0},{"k":"sleep","m":0,"s":0},{"k":"walk","m":0,"turn":"right"},{"k":"link","b":0,"g":0}],30,13,255],
    [".#..../_...._/...#.#/####../##...#","T2",[1,1],[[null,2,1]],[["copy",4,3,1,"green",0]],[{"k":"mummy","m":0,"t":0},{"k":"empty","t":1},{"k":"copy","m":0,"opposite":true}],29,11,255],
    [".....#/#.._../_*..../###.../##....","L0",[5,3],[[null,4,3],[null,5,2]],[["walk",5,4,0,"blue",0]],[{"k":"any","t":1},{"k":"empty","t":0},{"k":"weak","p":0,"c":11},{"k":"walk","m":0,"turn":"left"}],31,13,255],
    ["#_#.../#.#.../....../#.#.../....._","R2",[2,4],[["sun",2,2],["moon",4,1],["eye",4,4]],[],[{"k":"on","s":0,"t":0},{"k":"on","s":1,"t":1},{"k":"last","s":1},{"k":"notfirst","s":0}],30,11,255],
    ["##.#._#/#....../_...#../##.*.../##..#.#","T2",[6,1],[[null,5,1]],[["look",3,2,0,"red",0]],[{"k":"any","t":1},{"k":"empty","t":0},{"k":"look","m":0,"away":true}],30,14,255],
    ["###._./##.=../..G..#/....=./#..#../#.....","T3",[0,2],[["flower",2,3],["star",1,3]],[["walk",4,1,0,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"link","b":1,"g":0},{"k":"alarm","b":0,"m":0},{"k":"walk","m":0,"turn":"right"}],30,14,225],
    ["...###/_...../#...>./_#.v.#/....<#/...###","L4",[4,3],[["cat",3,1],["fish",2,3]],[],[{"k":"on","s":0,"t":0},{"k":"on","s":1,"t":1},{"k":"notfirst","s":0}],30,13,255],
    ["..##../...*#_/.._.#./.#..../##....","R2",[4,3],[["star",2,1],["boat",2,3]],[["look",3,2,2,"red",0]],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"look","m":0,"away":true},{"k":"first","s":1}],31,12,255],
    ["..#..#/....../.#_.../....._/.#..#.","T3",[4,3],[["flower",2,1],["cat",0,2]],[["walk",1,0,1,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"first","s":1},{"k":"walk","m":0,"turn":"right"}],32,9,255],
    ["....#../...#.._/...##../..#..../......_/#.#..#.","R0",[1,5],[[null,1,4]],[["walk",1,0,0,"blue",0],["look",0,2,3,"red",0]],[{"k":"any","t":0},{"k":"empty","t":1},{"k":"walk","m":0,"turn":"left"},{"k":"look","m":1,"away":false}],31,14,255],
    ["...._./..#.../....../....../#..._.","R4",[3,3],[["sun",4,3],["moon",3,1]],[["walk",5,4,1,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"on","s":1,"t":1},{"k":"until","s":1,"by":0},{"k":"walk","m":0,"turn":"back"}],30,13,255],
    [".....#/.._.../...#../..##../_.....","B1",[4,2],[["cat",0,3],["fish",4,1],["snake",0,1]],[],[{"k":"on","s":1,"t":1},{"k":"empty","t":0},{"k":"apart","s":0,"by":1},{"k":"apart","s":2,"by":0}],32,15,255],
    ["#..#../.....=/.....G/#=..../.#..._/.....#","T5",[3,3],[["flower",3,1],["star",2,3]],[["walk",4,2,0,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"link","b":0,"g":0},{"k":"alarm","b":1,"m":0},{"k":"walk","m":0,"turn":"right"}],29,10,255],
    ["...##_/#...../....../.....#/..._##/.....#","R2",[2,5],[["moon",3,5],["star",1,1]],[["walk",1,0,3,"blue",0]],[{"k":"on","s":1,"t":0},{"k":"empty","t":1},{"k":"sleep","m":0,"s":0},{"k":"walk","m":0,"turn":"right"}],32,12,91],
    ["....../_#..../.#.#_./....../..#..#","L2",[2,0],[[null,2,1]],[["copy",5,3,1,"green",0]],[{"k":"mummy","m":0,"t":0},{"k":"empty","t":1},{"k":"copy","m":0,"opposite":true}],29,10,255],
    ["....../....../._..../....../#._...","T5",[0,1],[["sun",1,1],["moon",1,3]],[["walk",3,4,3,"blue",0]],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"until","s":1,"by":0},{"k":"walk","m":0,"turn":"back"}],32,11,255],
  ],
  long: [
    ["##..G./#..=../#.#.G./#.#.#./..._#./##..=.","B3",[1,3],[["boat",4,1],["star",2,1]],[],[{"k":"on","s":0,"t":0},{"k":"link","b":0,"g":0},{"k":"link","b":1,"g":1},{"k":"notfirst","s":0}],33,12,255],
    ["#...._/#...##/....._/.#..../.#..#.","T4",[0,2],[["snake",3,3],["bird",1,2]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"never","s":0,"d":3}],33,15,255],
    ["..._..#/...#.=./#.##.../#...G../#.G.#../##=....","T2",[6,4],[["boat",3,3],[null,5,2]],[],[{"k":"on","s":0,"t":0},{"k":"link","b":0,"g":0},{"k":"link","b":1,"g":1}],33,15,255],
    ["_##.../....._/..^.##/.....#/<...##","T4",[1,4],[["cat",2,1],["fish",1,3]],[],[{"k":"on","s":0,"t":0},{"k":"on","s":1,"t":1},{"k":"notfirst","s":0},{"k":"apart","s":0,"by":1}],34,15,255],
    ["_...###/......#/.#...../....##./#..=.G./###..##","L3",[1,4],[["moon",2,3],["boat",5,2]],[["walk",6,4,3,"blue",0]],[{"k":"on","s":1,"t":0},{"k":"sleep","m":0,"s":0},{"k":"walk","m":0,"turn":"right"},{"k":"link","b":0,"g":0}],35,10,255],
    ["..####/..G..#/.=.#../G..=../....../#..#_#","R3",[3,4],[["boat",1,4],["star",2,3]],[],[{"k":"on","s":0,"t":0},{"k":"link","b":0,"g":0},{"k":"link","b":1,"g":1},{"k":"notfirst","s":0}],34,16,255],
    ["......#/=##..._/#....../.#...../.G..#../...=..#","B3",[6,4],[["eye",2,3],["boat",4,3]],[["walk",5,2,0,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"link","b":0,"g":0},{"k":"alarm","b":1,"m":0},{"k":"walk","m":0,"turn":"left"}],40,16,255],
    ["##>.##/##_..#/##...#/.>..../_.....","B1",[3,3],[["cat",3,1],["fish",2,3]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"notfirst","s":0},{"k":"apart","s":0,"by":1}],34,14,255],
    ["##..###/##...../##.#.../.#.=..=/_.....#/#G#..G#","B1",[1,4],[["boat",5,4],[null,2,4]],[],[{"k":"on","s":0,"t":0},{"k":"link","b":1,"g":0},{"k":"link","b":0,"g":1}],34,16,255],
    ["#..._#/#...../....#./..#.../.._...","B3",[0,4],[["sun",3,2],["moon",4,1],["eye",1,4]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"last","s":1},{"k":"notfirst","s":0}],36,14,255],
    ["#...._./#....../#..##../...##_#/....###/#..####","T2",[5,1],[[null,4,1]],[["walk",6,1,1,"blue",0],["look",2,0,0,"red",0]],[{"k":"any","t":1},{"k":"empty","t":0},{"k":"walk","m":0,"turn":"left"},{"k":"look","m":1,"away":false}],33,15,255],
    ["......./._G...#/.=...=#/.###G.#/##.#.../....._.","B3",[3,0],[["boat",5,1],["star",4,2]],[],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"link","b":1,"g":0},{"k":"link","b":0,"g":1}],52,23,255],
    ["..._#_/....#./..#.#./....../......","R2",[5,3],[["snake",2,1],["bird",4,3]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"never","s":0,"d":3}],34,16,255],
    ["..#.../..#.#./..#.../__..../.#..._","B4",[1,0],[["cat",0,1],["bird",3,2],["snake",1,1]],[],[{"k":"on","s":0,"t":0},{"k":"on","s":1,"t":2},{"k":"on","s":2,"t":1},{"k":"last","s":1}],36,14,255],
    ["..#.../_..##./....../.##.../....../...#._","T5",[1,0],[["snake",3,3],["bird",0,2]],[["copy",1,1,1,"green",0]],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"never","s":0,"d":3},{"k":"copy","m":0,"opposite":true}],43,7,255],
    ["..G..#./.....#./._#..#./...G.#./#_#..../#.=.=..","T2",[6,5],[["boat",5,4],["star",1,3]],[],[{"k":"on","s":0,"t":1},{"k":"empty","t":0},{"k":"link","b":1,"g":0},{"k":"link","b":0,"g":1}],52,23,255],
    ["_....#./......./._.#.../......./##....#/###..##","T1",[4,3],[["sun",5,2],["moon",4,1]],[["walk",3,3,0,"blue",0]],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"until","s":1,"by":0},{"k":"walk","m":0,"turn":"right"}],50,17,255],
    ["_.._#./....#./....._/.#..../......","L1",[5,0],[["cat",1,0],["bird",3,2],["snake",5,1]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"on","s":2,"t":2},{"k":"last","s":1}],35,12,255],
    [".##.#=./..._#.#/......./##.##../=....../#G.#..#","B1",[2,5],[["eye",4,4],["boat",1,2]],[["walk",6,0,2,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"link","b":0,"g":0},{"k":"alarm","b":1,"m":0},{"k":"walk","m":0,"turn":"left"}],54,13,255],
  ],
  short: [
    ["..##_/..._./...../..#../....#","L3",[0,3],[[null,3,3]],[["copy",4,2,3,"green",0]],[{"k":"mummy","m":0,"t":1},{"k":"empty","t":0},{"k":"copy","m":0,"opposite":true}],17,8,255],
    ["#..###/#...../..#.../.._.*#/_...##","B2",[3,3],[["fish",3,2],["boat",2,4]],[],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"notfirst","s":0}],21,9,255],
    ["#...#/...../#.#_./._.../#...#","B3",[2,4],[[null,3,3]],[["look",1,1,2,"red",0]],[{"k":"mummy","m":0,"t":1},{"k":"empty","t":0},{"k":"look","m":0,"away":true}],20,7,255],
    ["...##/...../_#._./....#/....#","L1",[2,1],[["star",1,3],["sun",1,1]],[],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"keepoff","p":0,"c":21}],21,12,255],
    [".####/..##./_..#_/...../.....","B3",[4,3],[[null,3,3]],[["copy",2,2,0,"green",0]],[{"k":"mummy","m":0,"t":1},{"k":"empty","t":0},{"k":"copy","m":0,"opposite":true}],19,8,255],
    ["#_..../..#*../....../...._./.....#","T2",[3,3],[["fish",1,3],["boat",0,2]],[],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"notfirst","s":0}],21,11,255],
    ["_..._/...../..#../...../....#","L1",[1,2],[["flower",1,0],["cat",2,1]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"first","s":1}],21,12,255],
    ["#..../_.#../...../.#.../.#.._","L3",[3,4],[["star",3,3],["sun",2,2]],[],[{"k":"on","s":0,"t":1},{"k":"empty","t":0},{"k":"keepoff","p":0,"c":19}],21,10,255],
    [".###./_##../...../...../...##","R2",[2,4],[["flower",2,3],["cat",1,3]],[],[{"k":"on","s":0,"t":0},{"k":"first","s":1}],21,11,255],
    ["..#._#/....../....../#.#.../_.....","B2",[5,1],[["moon",3,1]],[["walk",3,0,2,"blue",0]],[{"k":"on","s":0,"t":1},{"k":"empty","t":0},{"k":"walk","m":0,"turn":"left"}],21,10,255],
    ["...._/....#/...../#...#/#.._.","T1",[3,0],[["flower",3,2],["cat",2,2]],[],[{"k":"on","s":0,"t":1},{"k":"on","s":1,"t":0},{"k":"first","s":1}],21,10,255],
    [".#..../.._.../..#._#/....../......","L3",[4,3],[[null,3,3]],[["look",4,1,3,"red",0]],[{"k":"mummy","m":0,"t":1},{"k":"empty","t":0},{"k":"look","m":0,"away":true}],21,9,255],
    ["...##/#..../#.#../...../.._..","L4",[1,3],[["flower",3,3],["cat",1,4]],[],[{"k":"on","s":0,"t":0},{"k":"first","s":1}],21,11,255],
    ["#_...#/##_..#/#.#.../....../....#.","T2",[4,3],[["moon",3,3]],[["walk",2,3,2,"blue",0]],[{"k":"on","s":0,"t":0},{"k":"empty","t":1},{"k":"walk","m":0,"turn":"left"}],21,9,255],
  ],
};
/** Words used here that core/explain.js did not know when this was written, with their meanings: to be added there. */
export const NEW_WORDS = [['hint', 'gợi ý'], ['mummy', 'xác ướp'], ['push', 'đẩy'], ['tile', 'viên gạch, ô gạch lát sàn'], ['button', 'cái nút (để bấm)'], ['snake', 'con rắn'], ['stick', 'cái gậy'], ['direction', 'hướng, chiều'], ['moment', 'khoảnh khắc, một lúc rất ngắn'], ['crack', 'vết nứt; tiếng rắc khi vật bị nứt'], ['bandage', 'băng vải (quấn vết thương, quấn xác ướp)'], ['pyramid', 'kim tự tháp'], ['undo', 'lùi lại một bước (nút Undo, phím Z)']];
