// (24/12, turn 154) Torchlight Tag with levels: the rules and all the English of levels 2 and 3 (docs/KE_HOACH_BA_TRO_234.md, section 2). Level 1 is the
// game of core/torch.js. The boards are in ui/deep/torch.js.
// Level 2, 'Where did they go?': a map of the forest in three parts: our side, the part between the stream and the hedge, the part behind the hedge. Two ways lead
// over the stream and two through the hedge. A way is DATA (which opening, his left or his right, which thing, behind or in front of it) with the sentence that
// tells it; end() walks it, and a way is kept only when it ends at exactly one place and other places fit a part of the sentence.
// Level 3, 'The fox in the camp': four to six friends say one thing each. A sentence is a list of facts; a fact is true or false of what the light shows. One friend is the fox
// and says one wrong fact, or nobody is. suspects() tries every friend (and nobody): exactly one answer may be left.
import { holds, ACTS, GIRLS, BOYS, LOOKS, forSex, looksOf } from '../torch.js';

const pick = (l, rnd) => l[Math.floor(rnd() * l.length) % l.length];
const mixed = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const band = (grade) => (grade >= 8 ? 'B' : 'A'), TASKS = 8, NEED = 7;

export const LEVELS = [
  { en: 'Who is it?', vi: 'Bạn nào đây?', idea: { en: 'Read the clue. Find the right friend, then follow with your light!', vi: 'Đọc gợi ý, soi đúng bạn rồi đuổi theo cho đầy vòng tròn!' }, goal: 'Tìm đúng 7 trên 8 bạn', clean: 'Tìm đúng cả 8 bạn', skill: 'Đuổi nhầm nhiều nhất 3 lần' },
  { en: 'Where did they go?', vi: 'Các bạn chạy đường nào?', idea: { en: 'Robin tells you the way. Follow it on the map in the dark!', vi: 'Đọc đường đi, soi đúng chỗ nấp. Trái, phải là của bạn đang chạy!' }, goal: 'Tìm được 7 trên 8 bạn', clean: 'Tìm được cả 8 bạn', skill: 'Cả ván soi nhầm nhiều nhất 1 lần' },
  { en: 'The fox in the camp', vi: 'Cáo trà trộn vào trại', idea: { en: 'One of them is the fox! The fox says something that is not true.', vi: 'Cáo giả làm bạn! Đọc lời từng người, nhìn kỹ: cáo nói sai một chỗ.' }, goal: 'Đúng 7 trên 8 lần', clean: 'Đúng cả 8 lần', skill: 'Chỉ chỗ nói sai: nhầm nhiều nhất 1 lần' },
];
export const ROWS = LEVELS;
export const HELPER = { en: 'I can underline the important words tonight.', vi: 'Robin gạch chân chữ quan trọng, đèn cũng lâu hết pin hơn. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };

// ================================================================ level 2: the map
/** Columns of the things in the parts 1 and 2 (between them: the openings), the two things on our side, and the ground lines of the three parts. */
export const COLS = [62, 236, 324, 498], OPEN = [150, 410], HOME = [74, 486], LINE = [462, 340, 196], FIRE = [280, 474], STREAM = 384, HEDGE = 232;
export const KINDS = ['tree', 'rock', 'bush', 'tent'];
export const RISE = { tree: 46, rock: 46, bush: 46, tent: 54 };
/** The ways over the stream and through the hedge. go: how somebody passes; np: its name; no: "didn't go …" says the same. */
export const WAYS = {
  bridge: { go: 'over the bridge', np: 'the bridge', part: 0 }, stones: { go: 'across the stepping stones', np: 'the stepping stones', part: 0, many: true }, log: { go: 'along the fallen log', np: 'the fallen log', part: 0 },
  gate: { go: 'through the gate', np: 'the gate', part: 1 }, branch: { go: 'under the big branch', np: 'the big branch', part: 1 }, lamps: { go: 'between the two lamps', np: 'the two lamps', part: 1, many: true },
};
/** A forest: two openings in the stream, two in the hedge, ten things. In the parts 1 and 2 one kind stands twice. not: the openings of the map before. */
export function makeMap(rnd = Math.random, not = null) {
  const two = (l, old) => { let q; do q = mixed(l, rnd).slice(0, 2); while (old && q.every((x) => old.includes(x))); return q; };
  const open = [two(['bridge', 'stones', 'log'], not && not.open[0]), two(['gate', 'branch', 'lamps'], not && not.open[1])], part = () => { const k = mixed(KINDS, rnd), l = rnd() < 0.5 ? [k[0], k[0], k[1], k[1]] : [k[0], k[0], k[1], k[2]]; const twice = rnd() < 0.25; let q; do q = mixed(l, rnd); while (q[1] === q[2] || (!twice && (q[0] === q[2] || q[1] === q[3]))); return q; };
  let kinds; do kinds = [mixed(KINDS, rnd).slice(0, 2), part(), part()]; while (KINDS.some((k) => kinds.flat().filter((x) => x === k).length < 2)); const things = [], spots = [];
  kinds.forEach((row, z) => row.forEach((kind, i) => { const x = z ? COLS[i] : HOME[i], t = { z, i, kind, x, y: LINE[z] }; things.push(t); for (const rel of ['behind', 'front']) spots.push({ n: spots.length, z, i, kind, rel, x, y: rel === 'behind' ? t.y - RISE[kind] : t.y + 13 }); }));
  for (const z of [1, 2]) { const [a, b] = [kinds[z][1], kinds[z][2]]; spots.push({ n: spots.length, z, i: 1.5, kind: `${a}+${b}`, rel: 'between', x: 280, y: LINE[z] - 12 }); }
  return { open, kinds, things, spots };
}
const REL = { behind: 'behind', front: 'in front of', between: 'between' };
/** What the light shows under a place: "behind the tree". */
export const tag = (s) => (s.rel === 'between' ? `between the ${s.kind.replace('+', ' and the ')}` : `${REL[s.rel]} the ${s.kind}`);
const thing = (map, z, i) => map.things.find((t) => t.z === z && t.i === i), spotOf = (map, z, i, rel) => map.spots.find((s) => s.z === z && s.i === i && s.rel === rel);
/** The things on one side of an opening, the nearest first. */
const side = (map, z, x, turn) => map.things.filter((t) => t.z === z && (turn === 'left' ? t.x < x : t.x > x)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
/** All places where a way can end. way: { z, x (where he comes in, or where he stands), turn, sel: { t, kind, n, past }, rel }. */
export function ends(map, w) {
  if (w.sel.t === 'mid') { const k = map.kinds[w.z]; return k[0] === k[2] || k[1] === k[3] ? [] : map.spots.filter((s) => s.z === w.z && s.rel === 'between'); }      // the same two things must not stand left and right of an opening, too
  const list = w.turn ? side(map, w.z, w.x, w.turn) : map.things.filter((t) => t.z === w.z), of = list.filter((t) => t.kind === w.sel.kind); let hit = [];
  if (w.sel.t === 'only') hit = of; else if (w.sel.t === 'ord') hit = of.length > 1 && of[w.sel.n] ? [of[w.sel.n]] : [];
  else if (w.sel.t === 'next') { const p = list.filter((t) => t.kind === w.sel.past); hit = p.length === 1 ? list.slice(list.indexOf(p[0]) + 1).filter((t) => t.kind === w.sel.kind).slice(0, 1) : []; }
  else if (w.sel.t === 'far' || w.sel.t === 'near') { const d = [...of].sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x)); hit = d.length === 2 && Math.abs(Math.abs(d[0].x - w.x) - Math.abs(d[1].x - w.x)) >= 70 ? [w.sel.t === 'near' ? d[0] : d[1]] : []; }
  else if (w.sel.t === 'beside') { const a = list.filter((t) => t.kind === w.sel.past); hit = a.length === 1 ? map.things.filter((t) => t.z === w.z && Math.abs(t.i - a[0].i) === 1 && t.kind === w.sel.kind) : []; if (!hit.every((t) => list.includes(t))) hit = []; }      // and on the side to which he turned
  return hit.map((t) => spotOf(map, t.z, t.i, w.rel));
}
const theWay = (w) => (w.sel.t === 'ord' ? `${['first', 'second'][w.sel.n]} ${w.sel.kind}` : w.sel.kind), middle = (map, z) => `the ${map.kinds[z][1]} and the ${map.kinds[z][2]}`;
// ---------------------------------------------------------------- the sentences. Each frame: z (where it ends), sel (how the thing is named), say(o). o: P, P2 (the ways he takes), Q, Q2 (the other two), T, R, K, w, map
// {N} the name, {He} {he} {his} {him} the runner. at 2: he turns at the opening of the hedge but stays in front of it.
export const FRAMES = {
  A: [
    { id: 'a1', z: 1, sel: ['only', 'ord'], say: (o) => `{N} ran ${o.P.go} and turned to {his} ${o.T}. {He} is hiding ${o.R} the ${o.K}.` },
    { id: 'a2', z: 1, sel: ['only', 'ord'], trap: 1, say: (o) => `{N} didn't go ${o.Q.go}. {He} went ${o.P.go}, turned to {his} ${o.T} and hid ${o.R} the ${o.K}.` },
    { id: 'a3', z: 1, sel: ['next'], say: (o) => `{N} went ${o.P.go}, turned to {his} ${o.T} and ran past the ${o.w.sel.past}. {He} is ${o.R} the next ${o.K}.` },
    { id: 'a4', z: 1, sel: ['mid'], trap: 1, say: (o) => `{N} crossed the stream, but {he} didn't go through the hedge. {He} is hiding between ${o.M}.` },
    { id: 'a5', z: 2, sel: ['only', 'ord'], say: (o) => `First, {N} went ${o.P.go}. Then {he} ran ${o.P2.go} and turned to {his} ${o.T}. {He} is ${o.R} the ${o.K}.` },
    { id: 'a6', z: 2, sel: ['only', 'ord'], say: (o) => `{N} ran ${o.P.go} and then ${o.P2.go}. After that, {he} turned to {his} ${o.T}. {He} is hiding ${o.R} the ${o.K}.` },
    { id: 'a7', z: 2, sel: ['only', 'ord'], trap: 1, say: (o) => `{N} wanted to go ${o.Q2.go}, but {he} saw a big owl there. {He} ran ${o.P2.go}, turned to {his} ${o.T} and hid ${o.R} the ${o.K}.` },
    { id: 'a8', z: 2, sel: ['mid'], say: (o) => `{N} ran ${o.P.go} and then ${o.P2.go}. {He} is hiding between ${o.M}.` },
    { id: 'a9', z: 0, sel: ['only'], trap: 1, say: (o) => `{N} wanted to go ${o.P.go}, but {he} was afraid of the water. {He} is still on our side, ${o.R} the ${o.K}.` },
    { id: 'a10', z: 2, sel: ['next'], say: (o) => `{N} went ${o.P2.go} and turned to {his} ${o.T}. {He} ran past the ${o.w.sel.past} and hid ${o.R} the next ${o.K}.` },
  ],
  B: [
    { id: 'b1', z: 1, sel: ['only', 'ord'], trap: 1, say: (o) => `Instead of going ${o.Q.go}, {N} went ${o.P.go}. {He} turned to {his} ${o.T} and hid ${o.R} the ${o.K}.` },
    { id: 'b2', z: 2, sel: ['only', 'ord'], say: (o) => `{N} had crossed the stream before {he} went ${o.P2.go}. Then {he} turned to {his} ${o.T} and hid ${o.R} the ${o.K}.` },
    { id: 'b3', z: 1, at: 2, sel: ['only', 'ord'], trap: 1, say: (o) => `{N} went as far as ${o.P2.np}, but {he} didn't go through the hedge. {He} turned to {his} ${o.T} there and hid ${o.R} the ${o.K}.` },
    { id: 'b4', z: 2, sel: ['beside'], trap: 1, say: (o) => `{N} went ${o.P2.go} and turned to {his} ${o.T}. {He} would be ${o.R} the ${o.w.sel.past} if it weren't so noisy there. Instead, {he} is ${o.R} the ${o.K} next to it.` },
    { id: 'b5', z: 1, sel: ['far', 'near'], say: (o) => `{N} crossed the stream, but {he} didn't go through the hedge. {He} is ${o.R} the ${o.K} that is ${o.w.sel.t === 'far' ? 'farther from' : 'nearer to'} ${o.P.np}.`, trap: 1 },
    { id: 'b6', z: 1, sel: ['mid'], trap: 1, say: (o) => `Although {N} had crossed the stream, {he} went neither ${o.P2.go} nor ${o.Q2.go}. {He} is hiding between ${o.M}.` },
    { id: 'b7', z: 0, sel: ['only'], trap: 1, say: (o) => `{N} was going to run ${o.P.go}, but {he} changed {his} mind. {He} has never left our side: {he} is ${o.R} the ${o.K}.` },
    { id: 'b8', z: 2, sel: ['next'], say: (o) => `After running ${o.P2.go}, {N} turned to {his} ${o.T}. {He} didn't stop until {he} had passed the ${o.w.sel.past}. {He} is ${o.R} the next ${o.K}.` },
    { id: 'b9', z: 2, sel: ['only', 'ord'], trap: 1, say: (o) => `{N} would have gone ${o.Q2.go} if there hadn't been an owl. {He} went ${o.P2.go} instead, turned to {his} ${o.T} and hid ${o.R} the ${o.K}.` },
    { id: 'b10', z: 2, sel: ['far', 'near'], say: (o) => `{N} went ${o.P2.go} a minute ago. {He} is hiding ${o.R} the ${o.K} that is ${o.w.sel.t === 'far' ? 'farther from' : 'nearer to'} ${o.P2.np}.` },
  ],
};
/** Somebody has moved: from the place where he was (s) to a new one. to(map, s): all places the sentence can mean. */
export const MOVES = {
  A: [
    { id: 'm1', to: (map, s) => (s.rel === 'between' ? [] : [spotOf(map, s.z, s.i, s.rel === 'behind' ? 'front' : 'behind')]), say: (o) => `Wait! {N} has just moved to the other side of the ${o.k}.` },
    { id: 'm2', to: beside, say: (o) => `Wait! {N} has just run away. Now {he} is ${o.R} the ${o.K} ${o.nx}.` },
    { id: 'm3', to: backTo, say: (o) => `Wait! {N} has just come back ${o.back}. Now {he} is ${o.R} the ${o.K}.` },
    { id: 'm4', to: onTo, say: (o) => `Wait! {N} has just gone ${o.on}. Now {he} is ${o.R} the ${o.K}.` },
  ],
  B: [
    { id: 'm1', to: (map, s) => (s.rel === 'between' ? [] : [spotOf(map, s.z, s.i, s.rel === 'behind' ? 'front' : 'behind')]), say: (o) => `Wait! It was too windy here for {N}, so {he} has moved to the other side of the ${o.k}.` },
    { id: 'm2', to: beside, say: (o) => `Wait! {N} would still be here if the owl hadn't woken up. Now {he} is ${o.R} the ${o.K} ${o.nx}.` },
    { id: 'm3', to: backTo, say: (o) => `Wait! {N} has already gone back ${o.back}, because {he} heard a noise. Now {he} is ${o.R} the ${o.K}.` },
    { id: 'm4', to: onTo, say: (o) => `Wait! {N} has gone ${o.on}, although {he} is afraid of the dark. Now {he} is ${o.R} the ${o.K}.` },
  ],
};
function beside(map, s, p) { return s.rel === 'between' ? [] : map.things.filter((t) => t.z === s.z && t.z > 0 && Math.abs(t.i - s.i) === 1 && t.kind === p.kind).map((t) => spotOf(map, t.z, t.i, p.rel)); }
function backTo(map, s, p) { return s.z < 1 ? [] : map.things.filter((t) => t.z === s.z - 1 && t.kind === p.kind).map((t) => spotOf(map, t.z, t.i, p.rel)); }
function onTo(map, s, p) { return s.z > 1 ? [] : map.things.filter((t) => t.z === s.z + 1 && t.kind === p.kind).map((t) => spotOf(map, t.z, t.i, p.rel)); }

let serial = 0;
const person = (rnd, used, want = null) => { const sex = want || (rnd() < 0.5 ? 'girl' : 'boy'), free = (sex === 'girl' ? GIRLS : BOYS).filter((n) => !used.has(n)), name = pick(free.length ? free : sex === 'girl' ? GIRLS : BOYS, rnd); used.add(name); const f = looksOf(sex, rnd, { act: 'idle' }); return { ...f, id: ++serial, name, plan: null }; };
/** The words of a way that decide, as they stand in its sentence (the helper underlines them, a mistake marks one of them). */
function marksOf(w) { const l = [w.z === 2 && w.o.P2.go, w.z === 1 && !w.at && w.turn && w.o.P.go, w.at && `as far as ${w.o.P2.np}`, w.z === 1 && w.sel.t !== 'mid' && !w.turn && w.o.P.np, w.z === 0 && 'our side', w.turn && `to {his} ${w.turn}`, w.sel.t === 'mid' ? 'between' : w.o.R, w.sel.t === 'ord' && theWay(w), w.sel.t === 'next' && 'past the ' + w.sel.past, w.sel.t === 'next' && 'next ' + w.sel.kind, w.sel.t === 'beside' && 'next to it', w.sel.t === 'far' && 'farther from', w.sel.t === 'near' && 'nearer to', /didn't go through/.test(w.text) && !w.turn && "didn't go through", /neither/.test(w.text) && 'neither']; return l.filter(Boolean).map((s) => forSex(s, w.who.sex)).filter((s) => w.text.toLowerCase().includes(s.toLowerCase())); }
/** One way on this map from a frame, or null. */
function tryWay(map, frame, who, rnd) {
  const s = Math.floor(rnd() * 2), h = Math.floor(rnd() * 2), sel = pick(frame.sel, rnd), T = pick(['left', 'right'], rnd), rel = pick(['behind', 'front'], rnd), kinds = mixed(KINDS, rnd), z = frame.z;
  const turns = !['mid', 'far', 'near'].includes(sel) && z > 0, w = { frame: frame.id, z, at: frame.at || 0, x: z === 0 ? 280 : OPEN[z === 2 || frame.at ? h : s], s, h, turn: turns ? T : null, sel: { t: sel, kind: kinds[0], past: kinds[1], n: sel === 'ord' ? Math.floor(rnd() * 2) : 0 }, rel: sel === 'mid' ? 'between' : rel, who };
  if (sel === 'next' && rnd() < 0.5) w.sel.past = kinds[1]; const hit = ends(map, w); if (hit.length !== 1) return null; w.end = hit[0].n;
  const W = (p, i) => WAYS[map.open[p][i]], o = { P: W(0, s), Q: W(0, 1 - s), P2: W(1, h), Q2: W(1, 1 - h), T, R: REL[rel], K: theWay(w), M: z ? middle(map, z) : '', w }; w.o = o; w.text = forSex(frame.say(o).replace(/\{N\}/g, who.name), who.sex); w.path = pathOf(map, w);
  const near = (v) => { const e = ends(map, v); return e.length === 1 && e[0].n !== w.end ? e[0].n : -1; }, flips = []; if (w.turn) flips.push({ ...w, turn: T === 'left' ? 'right' : 'left' }, { ...w, x: OPEN[0] + OPEN[1] - w.x }); if (w.z) flips.push({ ...w, z: 3 - w.z }); if (sel === 'ord') flips.push({ ...w, sel: { ...w.sel, n: 1 - w.sel.n } }); if (sel === 'far' || sel === 'near') flips.push({ ...w, sel: { ...w.sel, t: sel === 'far' ? 'near' : 'far' } });
  if (sel === 'next' || sel === 'beside') flips.push({ ...w, sel: { t: 'only', kind: w.sel.past } }); w.lures = [...new Set(flips.map(near).filter((n) => n >= 0))]; const e = map.spots[w.end]; w.like = map.spots.filter((q) => q.n !== w.end && q.rel === e.rel && q.kind === e.kind).length; w.marks = marksOf(w);
  return w.lures.length && (w.like || sel === 'mid') ? w : null;
}
/** The points of the way from the fire to a place: for the runner, his footprints and the test. Each point: [x, y, what he passes]. */
export function pathOf(map, w) {
  const e = map.spots[w.end], p = [[...FIRE, 'fire']]; if (e.z > 0 || w.at) { const x = OPEN[w.s]; p.push([x, STREAM + 34], [x, STREAM, 'stream'], [x, LINE[1] + 22]); } if (e.z === 1 && w.at) p.push([OPEN[w.h], LINE[1] + 22], [OPEN[w.h], HEDGE + 26, 'at'], [OPEN[w.h], LINE[1] + 22]); if (e.z === 2) { const x = OPEN[w.h]; if (x !== OPEN[w.s]) p.push([x, LINE[1] + 22]); p.push([x, HEDGE, 'hedge'], [x, LINE[2] + 20]); }
  return lastSteps(p, e);
}
/** From the lane in front of the things to the place itself: round the thing when he hides behind it. */
function lastSteps(p, e) { const lane = LINE[e.z] + (e.z ? (e.z === 1 ? 22 : 20) : 14); if (e.rel === 'behind') { const from = p[p.length - 1][0], x = e.x + (from < e.x ? -46 : 46); p.push([x, lane], [x, e.y + 12]); } else p.push([e.x, lane]); p.push([e.x, e.y, 'end']); return p; }
/** Where he runs when he moves: from one place to another one. */
export function movePath(map, a, b, w) { const p = [[a.x, a.y]]; if (a.rel === 'behind') { const x = a.x + (b.x < a.x || (b.x === a.x && a.x > 280) ? -46 : 46); p.push([x, a.y + 12], [x, LINE[a.z] + 20]); } if (a.z !== b.z) { const lo = Math.min(a.z, b.z), x = OPEN[lo ? w.h : w.s], y = lo ? HEDGE : STREAM; p.push([x, LINE[a.z] + 20], [x, y, lo ? 'hedge' : 'stream'], [x, LINE[b.z] + 20]); } return lastSteps(p, b); }
/** The place is empty: he has moved. Returns { id, text, end, marks, path } or null. was: the openings he has used. */
export function makeMove(map, w, grade, rnd = Math.random, ids = null) {
  const s = map.spots[w.end], list = MOVES[band(grade)].filter((m) => !ids || ids.includes(m.id)), good = [];
  for (const m of mixed(list, rnd)) for (const kind of m.id === 'm1' ? [s.kind] : mixed(KINDS, rnd)) for (const rel of m.id === 'm1' ? ['x'] : mixed(['behind', 'front'], rnd)) { const e = m.to(map, s, { kind, rel }); if (e.length !== 1 || !e[0]) continue; if (m.id === 'm3' && !(s.z === 2 ? w.z === 2 : true)) continue; const lo = m.id === 'm3' ? s.z - 1 : s.z, P = m.id === 'm3' || m.id === 'm4' ? WAYS[map.open[lo][lo ? w.h : w.s]] : null; if (P && lo === 0 && !w.text.includes(P.np)) continue; good.push({ m, kind, rel, e: e[0], P }); break; }
  if (!good.length) return null; const { m, kind, rel, e, P } = good[0], go = P ? P.go : '', o = { k: s.rel === 'between' ? '' : s.kind, K: kind, R: REL[rel], back: go, on: go, nx: kind === s.kind ? 'next to this one' : `next to this ${s.kind}` };
  const text = forSex(m.say(o).replace(/\{N\}/g, w.who.name), w.who.sex); return { id: m.id, text, end: e.n, path: movePath(map, s, e, w), marks: [m.id === 'm1' ? 'the other side' : m.id === 'm2' ? o.nx : go, ...(m.id === 'm1' ? [] : [`${REL[rel]} the ${kind}`])].filter((q) => text.includes(q)), P };
}
/** The night of level 2: two maps with four ways each. Four friends run on (tasks 4, 6, 7 and 8). st: the save (frames not seen lately come first). */
export function makeNight(grade = 6, st = null, rnd = Math.random) {
  const B = band(grade), used = new Set(), seen = (st && st.seen) || [], miss = (st && st.miss) || [], all = FRAMES[B], maps = [], tasks = [], plan = B === 'A' ? [[1], [1], [1, 0], [2], [2], [1], [2], [2]] : [[2], [1], [1, 0], [2], [2], [1], [1, 0], [2]], done = [];
  const order = mixed(all, rnd).sort((a, b) => (miss.includes(b.id) - miss.includes(a.id)) || (seen.indexOf(a.id) - seen.indexOf(b.id))), moves = [3, 5, 6, 7]; let kinds = [];
  for (const half of [0, 1]) {
    for (let guard = 0; ; guard++) {
      if (guard > 900) throw new Error('torch: no map found'); if (!half) { const [a, c, d] = mixed(['m1', 'm2', 'm3'], rnd); kinds = [a, rnd() < 0.7 ? 'm4' : d, c, d]; } const map = makeMap(rnd, maps[0]), mine = [], ends_ = new Set(), took = [], pair = new Set();
      for (let i = 0; i < 4; i++) {
        const n = half * 4 + i, move = moves.includes(n); let best = null;
        for (const f of order.filter((q) => plan[n].includes(q.z) && (guard > 60 || !done.includes(q.id)) && !took.includes(q.id))) {
          if (n === 0 && f.trap) continue; if (move && f.sel.includes('mid')) continue;
          for (let k = 0; k < 60; k++) { const who = { sex: rnd() < 0.5 ? 'girl' : 'boy', name: 'x' }, w = tryWay(map, f, who, rnd); if (!w || ends_.has(w.end) || (w.turn && pair.has(w.z + '|' + w.x + w.turn))) continue; if (move) { const m = makeMove(map, w, grade, rnd, [kinds[moves.indexOf(n)]]); if (!m || ends_.has(m.end)) continue; w.move = m; } if (!best || w.lures.length * 2 + w.like > best.lures.length * 2 + best.like) best = w; if (k > 24 && best) break; }
          if (best) break;
        }
        if (!best) break; mine.push(best); took.push(best.frame); ends_.add(best.end); if (best.move) ends_.add(best.move.end); if (best.turn) pair.add(best.z + '|' + best.x + best.turn);
      }
      if (mine.length < 4 || new Set(mine.map((w) => w.end)).size < 4) continue; if (mine.filter((w) => w.turn === 'left').length > 3 || mine.filter((w) => w.turn === 'right').length > 3) continue;
      done.push(...took); maps.push(map); for (const w of mine) tasks.push({ ...dress(map, w, grade, rnd, used), map: half }); break;
    }
  }
  return { maps, tasks };
}
/** Gives a way its person: the names are chosen last, so that no name comes twice. */
function dress(map, w, grade, rnd, used) {
  const who = person(rnd, used, w.who.sex), name = (s) => s.replace(/\bx\b/g, who.name), out = { ...w, who, text: name(w.text), marks: w.marks.map(name) }; if (w.move) { out.move = { ...w.move, text: name(w.move.text) }; who.head = 'hat'; } return out;      // his woolly hat is what he leaves behind
}
/** The easy first try: over the stream, one turn, the footprints are lit. */
export function trialWay(grade = 6, rnd = Math.random, not = []) { for (;;) { const map = makeMap(rnd), used = new Set(not), who = { sex: 'girl', name: 'x' }, w = tryWay(map, { id: 'trial', z: 1, sel: ['only'], say: FRAMES.A[0].say }, who, rnd); if (w) return { map, task: { ...dress(map, w, grade, rnd, used), trial: true } }; } }
/** Robin hides, too: for the record only. */
export function robinWay(grade, map, rnd = Math.random) {
  for (;;) { const w = tryWay(map, { id: 'robin', z: 2, sel: ['only', 'ord'], say: () => '' }, { sex: 'girl', name: 'Robin' }, rnd); if (!w) continue; const o = w.o; w.who = { ...ROBIN, id: ++serial };
    w.text = grade >= 8 ? `Now find me! I'm going to run ${o.P2.go}. As soon as I'm there, I'll turn to my ${o.T}. I'll be ${o.R} the ${o.K}.` : `Now find me! I'm going to run ${o.P2.go}. Then I'm going to turn to my ${o.T} and hide ${o.R} the ${o.K}.`; w.marks = [o.P2.go, `to my ${o.T}`, `${o.R} the ${o.K}`]; w.robin = true; return w; }
}
export const ROBIN = { sex: 'girl', name: 'Robin', hair: 'straight', hairCol: '#7a4a26', skin: '#ffd9b8', shirt: '#e8483a', head: null, scarf: null, glasses: false, act: 'idle', plan: null };

/** Nobody is at place s: one line that names the part of the sentence that does not fit, and the words to mark. */
export function whyNot(map, w, s) {
  const e = map.spots[w.move && w.moved ? w.move.end : w.end], He = w.who.sex === 'girl' ? 'She' : 'He', he = He.toLowerCase(), his = he === 'she' ? 'her' : 'his', r = (line, ...mark) => ({ line: `Nobody is here. ${line}`, marks: mark.filter((m) => m && (w.moved ? w.move : w).text.includes(m)) }), P = w.o.P, P2 = w.o.P2;
  if (w.robin) { const a = whyNot(map, { ...w, robin: false, who: { ...w.who } }, s); return { line: a.line.replace(/\bShe is\b/, 'Robin is').replace(/\bShe\b/, 'Robin'), marks: w.marks }; }
  if (w.moved) { const m = w.move; if (s.n === w.end) return r(`${He} has moved. Read the new words.`, m.marks[0]); if (m.id === 'm1') return r(`${He} is on the OTHER side of the same ${e.kind}.`, 'the other side'); if (s.z !== e.z) return r(m.id === 'm2' ? `${He} stayed near the first place.` : `Think about the words "${m.P.go}".`, m.marks[0]); if (s.kind !== e.kind) return r(`${He} is ${REL[e.rel]} the ${e.kind.toUpperCase()}.`, m.marks[1]); if (s.i !== e.i) return r(`Which ${e.kind} is NEXT to the first place?`, m.marks[0]); return r(`${He} is ${REL[e.rel].toUpperCase()} the ${e.kind}.`, m.marks[1]); }
  if (s.z !== e.z) { if (e.z === 0) return r(`${He} didn't cross the stream.`, 'our side'); if (e.z === 2) return r(`${He} went ${P2.go.toUpperCase()}.`, P2.go); return s.z === 2 ? r(`${He} didn't go through the hedge.`, "didn't go through", 'neither', P.go) : r(`${He} crossed the stream.`, 'crossed the stream', P.go, `as far as ${P2.np}`); }
  if (e.rel === 'between') return r(`${He} is BETWEEN two things.`, 'between'); if (s.rel === 'between') return r(`${He} isn't between two things.`, w.o.R);
  if (s.kind !== e.kind) return w.sel.t === 'beside' && s.kind === w.sel.past ? r(`It is too noisy here, so ${he} chose the ${e.kind.toUpperCase()}.`, 'next to it') : r(`${He} is ${REL[e.rel]} the ${e.kind.toUpperCase()}, not the ${s.kind}.`, `${w.o.R} the ${w.o.K}`, `next ${e.kind}`);
  if (s.i !== e.i) {
    if (w.turn) { const from = w.z === 2 || w.at ? P2 : P, left = s.x < w.x; if (left !== (w.turn === 'left')) return r(`${He} turned to ${his.toUpperCase()} ${w.turn.toUpperCase()} at ${from.np}.`, `to ${his} ${w.turn}`); }
    if (w.sel.t === 'ord') return r(`This is not the ${['FIRST', 'SECOND'][w.sel.n]} ${e.kind} after ${(w.z === 2 || w.at ? P2 : P).np}.`, theWay(w)); if (w.sel.t === 'next') return r(`${He} ran PAST the ${w.sel.past} before ${he} stopped.`, 'past the ' + w.sel.past, 'passed the ' + w.sel.past); if (w.sel.t === 'beside') return r(`Which ${e.kind} is next to the ${w.sel.past}?`, 'next to it'); return r(`Which ${e.kind} is ${w.sel.t === 'far' ? 'FARTHER from' : 'NEARER to'} ${(w.z === 2 ? P2 : P).np}?`, w.sel.t === 'far' ? 'farther from' : 'nearer to');
  }
  return r(`${He} is ${REL[e.rel].toUpperCase()} the ${e.kind}.`, w.o.R);
}

// ================================================================ level 3: the fox in the camp
export const FRIENDS = [4, 4, 5, 5, 5, 6, 6, 6];
/** Seats of n friends: row 1 is the log behind the fire, row 0 the log in front. */
export function seatsOf(n) { const back = n > 5 ? 3 : 2, X = (k) => (k === 2 ? [185, 375] : [100, 280, 460]); return [...X(back).map((x, i) => ({ row: 1, i, x })), ...X(n - back).map((x, i) => ({ row: 0, i, x }))]; }
export const nextTo = (a, b) => a.seat.row === b.seat.row && Math.abs(a.seat.i - b.seat.i) === 1;
/** Things that are already done, or not yet (grades 8-9). Two states a and b of the same thing: what the friend says himself and what is said about him. */
export const STATES = {
  hat: { a: ["I've already put on my woolly hat", 'has already put on {his} woolly hat'], b: ["I've just taken off my woolly hat", 'has just taken off {his} woolly hat'] },
  umbrella: { a: ["I've already opened my umbrella", 'has already opened {his} umbrella'], b: ["I haven't opened my umbrella yet", "hasn't opened {his} umbrella yet"] },
  lantern: { a: ["I've already turned on my lantern", 'has already turned on {his} lantern'], b: ["I haven't turned on my lantern yet", "hasn't turned on {his} lantern yet"] },
  paint: { a: ["I've almost finished my picture", 'has almost finished {his} picture'], b: ["I haven't started my picture yet", "hasn't started {his} picture yet"] },
  glasses: { a: ["I've just put on my glasses", 'has just put on {his} glasses'], b: ["I've just taken off my glasses", 'has just taken off {his} glasses'] },
  balloon: { a: ["I'm still holding my balloon", 'is still holding {his} balloon'], b: ["I've just lost my balloon", 'has just lost {his} balloon'] },
  drink: { a: ["I haven't drunk my juice yet", "hasn't drunk {his} juice yet"], b: ["I've already drunk all my juice", 'has already drunk all {his} juice'] },
  guitar: { a: ["I'm still playing my guitar", 'is still playing {his} guitar'], b: ["I've stopped playing my guitar", 'has stopped playing {his} guitar'] },
  phone: { a: ["I'm still talking on the phone", 'is still talking on the phone'], b: ["My phone has run out of battery", "can't use {his} phone"] },
  scarf: { a: ["I'm still wearing my scarf", 'is still wearing {his} scarf'], b: ["I've lent my scarf to a rabbit", 'has lent {his} scarf to a rabbit'] },
};
const WEAR = ['glasses', 'cap', 'hat', 'stripes', 'spots'], DOING = ['read', 'eatS', 'eatA', 'violin', 'guitar', 'paint', 'drink', 'phone', 'lantern', 'bubbles', 'cake', 'juggle'], ONE = { glasses: 'glasses', cap: 'a cap', hat: 'a woolly hat', stripes: 'a striped scarf', spots: 'a spotted scarf' };
export const wears = (f, v) => holds(f, { k: 'look', v });
const byId = (cast, id) => cast.find((f) => f.id === id);
/** One fact against the camp: true or false. fox: the friend who is taken for the fox (null: nobody); only 'lies', 'honest', 'either' ask for it. */
export function truth(fact, cast, fox = null) {
  const me = byId(cast, fact.of), y = fact.who && byId(cast, fact.who); let v;
  switch (fact.k) {
    case 'look': v = wears(me, fact.v); break; case 'act': v = me.act === fact.v; break; case 'state': v = me.act === `${fact.v}_${fact.s}`; break;
    case 'next': v = nextTo(me, y); break; case 'row': v = me.seat.row === fact.v; break; case 'only': v = cast.every((f) => wears(f, fact.v) === (f === me)); break;
    case 'both': v = wears(me, fact.v) && wears(y, fact.v); break; case 'neither': v = !wears(me, fact.v) && !wears(y, fact.v); break; case 'nobody': v = cast.every((f) => !wears(f, fact.v)); break;
    case 'lies': v = fox === fact.who; break; case 'honest': v = fox !== fact.who; break; case 'either': v = fact.two.includes(fox); break; default: throw new Error('torch: ' + fact.k);
  } return fact.neg ? !v : v;
}
/** Everybody who can be the fox (an id, or null for nobody): the fox says something wrong, all the others are right. */
export const suspects = (cast) => [null, ...cast.map((f) => f.id)].filter((h) => cast.every((f) => f.says.facts.every((q) => truth(q, cast, h)) === (f.id !== h)));

// ---------------------------------------------------------------- the words of a fact. mine: the friend speaks about himself, else he speaks about somebody else (fact.of is not the speaker).
const isNot = (s) => s.replace("I'm wearing", "I'm not wearing").replace('is wearing', "isn't wearing");
export function tell(fact, cast, speaker) {
  const f = byId(cast, fact.of), mine = fact.of === speaker, y = fact.who && byId(cast, fact.who), N = f.name;
  if (fact.k === 'look') { const s = mine ? LOOKS[fact.v].I : `${N} ${LOOKS[fact.v].has}`; return fact.neg ? isNot(s) : s; }
  if (fact.k === 'act') return forSex(mine ? `I'm ${ACTS[fact.v].ing}`.replace(/\{his\}/g, 'my') : `${N} is ${ACTS[fact.v].ing}`, f.sex);
  if (fact.k === 'state') return mine ? STATES[fact.v][fact.s][0] : `${N} ${forSex(STATES[fact.v][fact.s][1], f.sex)}`;
  if (fact.k === 'next') return fact.neg ? `I'm not sitting next to ${y.name}` : `I'm sitting next to ${y.name}`;
  if (fact.k === 'row') return `I'm sitting in the ${fact.v ? 'back' : 'front'} row`; if (fact.k === 'only') return fact.if ? `If I took off my ${fact.v === 'hat' ? 'woolly hat' : fact.v}, nobody here would be wearing ${fact.v === 'glasses' ? 'any' : 'one'}` : `I'm the only one here with ${ONE[fact.v]}`;
  if (fact.k === 'both') return `${y.name} and I are both wearing ${fact.v === 'glasses' ? 'glasses' : ONE[fact.v].replace(/^a (.*)$/, '$1s').replace('scarfs', 'scarves')}`;
  if (fact.k === 'neither') return `Neither ${y.name} nor I am wearing ${ONE[fact.v]}`; if (fact.k === 'nobody') return `Nobody here is wearing ${ONE[fact.v]}`;
  if (fact.k === 'lies') return `${y.name} isn't telling the truth`; if (fact.k === 'honest') return `${y.name} is telling the truth`; return `Either ${byId(cast, fact.two[0]).name} or ${byId(cast, fact.two[1]).name} is the fox`;
}
/** Why a wrong fact is wrong: what the light shows. */
export function whyFalse(fact, cast) {
  const f = byId(cast, fact.of), y = fact.who && byId(cast, fact.who), N = f.name, He = f.sex === 'girl' ? 'She' : 'He', has = (g, v) => `${g.name} is wearing ${ONE[v]}`, hasNot = (g, v) => `${g.name} isn't wearing ${ONE[v]}`;
  switch (fact.k) {
    case 'look': { if (fact.neg) return `Look! ${has(f, fact.v)}.`; const twin = { cap: 'hat', hat: 'cap', stripes: 'spots', spots: 'stripes' }[fact.v]; return `${hasNot(f, fact.v)}.${twin && wears(f, twin) ? ` ${He} is wearing ${ONE[twin]}.` : ''}`; }
    case 'act': return `${N} isn't ${forSex(ACTS[fact.v].ing, f.sex)}. ${He} is ${forSex(ACTS[f.act].ing, f.sex)}.`; case 'state': return `Look! ${N} ${forSex(STATES[fact.v][fact.s === 'a' ? 'b' : 'a'][1], f.sex)}.`;
    case 'next': return fact.neg ? `${N} IS sitting next to ${y.name}.` : `${N} isn't sitting next to ${y.name}.`; case 'row': return `${N} is sitting in the ${fact.v ? 'FRONT' : 'BACK'} row.`;
    case 'only': { const z = cast.find((g) => g !== f && wears(g, fact.v)); return z ? `${has(z, fact.v)}, too.` : `${hasNot(f, fact.v)}.`; }
    case 'both': { const l = [f, y].filter((g) => !wears(g, fact.v)); return `${hasNot(l[0], fact.v)}.`; } case 'neither': return `Look! ${has([f, y].find((g) => wears(g, fact.v)), fact.v)}.`; case 'nobody': return `Look! ${has(cast.find((g) => wears(g, fact.v)), fact.v)}.`;
    case 'lies': return `${y.name} is telling the truth. Read ${y.sex === 'girl' ? 'her' : 'his'} words again.`; case 'either': return `${byId(cast, fact.two[0]).name} and ${byId(cast, fact.two[1]).name} are both telling the truth.`; default: return `${y.name} isn't telling the truth.`;
  }
}

// ---------------------------------------------------------------- a camp
/** All facts of one kind of truth (yes: true ones, no: wrong ones that look right) that friend f can say. */
function factsOf(f, cast, B, want) {
  const others = cast.filter((g) => g !== f), l = [], add = (q, w = 1) => { if (truth(q, cast) === want) for (let i = 0; i < w; i++) l.push(q); }, worn = WEAR.filter((v) => cast.some((g) => wears(g, v))), twin = { cap: 'hat', hat: 'cap', stripes: 'spots', spots: 'stripes' }, me = { of: f.id };
  for (const v of WEAR) { const has = wears(f, v); if (has === null) continue; if (want ? has : has === false && ((twin[v] && wears(f, twin[v])) || v === 'glasses')) add({ k: 'look', v, ...me }, 3); if (worn.includes(v) || has) add({ k: 'look', v, neg: true, ...me }, want ? 1 : 2); if (worn.includes(v) && has) add({ k: 'only', v, if: B && v !== 'stripes' && v !== 'spots', ...me }, 3); }
  if (f.state) add({ k: 'state', v: f.scene, s: want ? f.state : f.state === 'a' ? 'b' : 'a', ...me }, 6); else if (ACTS[f.act]) { if (want) add({ k: 'act', v: f.act, ...me }, 3); else for (const g of others) if (ACTS[g.act] && g.act !== f.act) add({ k: 'act', v: g.act, ...me }); }
  for (const g of others) {
    const who = g.id; if (want ? nextTo(f, g) : g.seat.row === f.seat.row || Math.abs(g.seat.x - f.seat.x) >= 110) add({ k: 'next', who, ...me }, want ? 2 : 3);
    for (const v of WEAR) { if (wears(f, v) === null || wears(g, v) === null) continue; if (wears(f, v) || wears(g, v)) { add({ k: 'both', who, v, ...me }, 2); if (B) add({ k: 'neither', who, v, ...me }, 1); } else if (B && worn.includes(v)) add({ k: 'neither', who, v, ...me }, 1); }
    if (nextTo(f, g)) { for (const v of WEAR) { const has = wears(g, v); if (has === null) continue; if (want ? has : !has && twin[v] && wears(g, twin[v])) add({ k: 'look', v, of: who }, 2); } if (g.state) add({ k: 'state', v: g.scene, s: want ? g.state : g.state === 'a' ? 'b' : 'a', of: who }, 2); else if (want && ACTS[g.act]) add({ k: 'act', v: g.act, of: who }, 2); }
  }
  add({ k: 'row', v: want ? f.seat.row : 1 - f.seat.row, ...me }, 1); if (B) for (const v of WEAR) if (cast.every((g) => wears(g, v) !== null)) { const n = cast.filter((g) => wears(g, v)).length; if (want ? n === 0 : n === 1) add({ k: 'nobody', v, ...me }, 1); } return l;
}
/** Two parts of one sentence about the same thing: his glasses and that he has just put them on. */
const same = (a, b) => [[a, b], [b, a]].some(([q, w]) => q.k === 'state' && w.v && w.k !== 'state' && w.k !== 'act' && (q.v === 'scarf' ? ['stripes', 'spots'] : [q.v]).includes(w.v) && (w.of === q.of || w.who === q.of));
const cap = (s) => s[0].toUpperCase() + s.slice(1), low = (s, cast) => (/^(I\b|I')/.test(s) || cast.some((f) => s.startsWith(f.name)) ? s : s[0].toLowerCase() + s.slice(1)), topic = (q) => (q.k === 'look' || q.k === 'only' || q.k === 'both' || q.k === 'neither' || q.k === 'nobody' ? 'v' + q.v : q.k === 'act' || q.k === 'state' ? 'a' + q.of : q.k === 'next' || q.k === 'row' ? 'seat' : 'word');
/** The sentence of one or two facts: { facts, parts, text }. */
export function speak(facts, cast, speaker, B) {
  const parts = facts.map((q) => tell(q, cast, speaker)); let text = cap(parts[0]) + '.'; const join = facts.length > 1 && facts[1].neg && !facts[0].neg && facts[0].of === facts[1].of && facts[0].k === 'look' && facts[1].k === 'look';
  if (parts.length > 1) text = join && B ? `Although ${low(parts[0], cast)}, ${low(parts[1], cast)}.` : `${cap(parts[0])}, ${join ? 'but' : 'and'} ${low(parts[1], cast)}.`; return { facts, parts, text };
}
const PEOPLE = (n, rnd, used, B, idle = false) => {
  const g = n >> 1, sexes = mixed([...Array(g).fill('girl'), ...Array(n - g).fill('boy')], rnd), acts = mixed(DOING, rnd), states = mixed(Object.keys(STATES), rnd), seats = seatsOf(n);
  const looks = new Set(), one = (sex) => { const w = new Set(used); let f; for (let k = 0; k < 40; k++) { used.clear(); for (const n of w) used.add(n); f = person(rnd, used, sex); if (!looks.has(f.shirt) && !looks.has(f.hair + f.hairCol)) break; } looks.add(f.shirt).add(f.hair + f.hairCol); return f; };      // no two friends look like twins
  return sexes.map((sex, i) => { const f = one(sex), st = B && i % 3 !== 2 ? states.pop() : null; f.seat = seats[i]; f.act = idle ? 'idle' : acts.pop(); if (st) { const s = rnd() < 0.5 ? 'a' : 'b'; Object.assign(f, { scene: st, state: s, act: `${st}_${s}` }); if (st === 'hat') f.head = s === 'a' ? 'hat' : null; if (st === 'glasses') f.glasses = s === 'a'; if (st === 'scarf') f.scarf = s === 'a' ? f.scarf || pick(['stripes', 'spots'], rnd) : null; } return f; });
};
const round = (cast, fox, n, extra = {}) => ({ cast, fox, n, ...extra });
/** One camp. n: the number of the round (0-7); kind: 'fox', 'none' (nobody is the fox) or 'word' (somebody speaks about the truth of somebody else, grades 8-9). */
export function makeCamp(n, grade, kind, rnd = Math.random, used = new Set(), size = FRIENDS[n]) {
  const B = band(grade) === 'B', two = n >= 3;
  for (let guard = 0; guard < 4000; guard++) {
    const names = new Set(used), cast = PEOPLE(size, rnd, names, B); if (WEAR.filter((v) => cast.some((f) => wears(f, v))).length < 3) continue; if (WEAR.some((v) => cast.filter((f) => wears(f, v)).length > 3)) continue;
    const fox = kind === 'none' ? null : pick(cast, rnd), sizes = mixed(cast.map((_, i) => (two && i < Math.ceil(size * 0.6) ? 2 : 1)), rnd), kinds = {}, topics = {}; let ok = true;
    const choose = (f, want, not) => { const l = factsOf(f, cast, B, want).filter((q) => !(kinds[q.k] >= 2) && !(not && (topic(not) === topic(q) || same(not, q))) && !(not && not.of === q.of && not.of !== f.id) && !((topics[topic(q)] || 0) >= 2) && !(not && not.k === q.k && q.k !== 'look')); if (!l.length) return null; const k = pick([...new Set(l.map((q) => q.k))].flatMap((q) => (q === 'row' ? [q] : [q, q])), rnd); return pick(l.filter((q) => q.k === k), rnd); }, count = (q) => { kinds[q.k] = (kinds[q.k] || 0) + 1; topics[topic(q)] = (topics[topic(q)] || 0) + 1; };
    const talk = kind === 'word' ? mixed(cast, rnd).slice(0, 2) : [];
    for (const f of mixed(cast, rnd)) {
      const len = f === fox && two ? 2 : sizes[cast.indexOf(f)], facts = [];
      if (talk.includes(f)) { const other = cast.filter((g) => g !== f), q = f === fox ? { k: 'lies', of: f.id, who: pick(other, rnd).id } : pick([{ k: 'lies', of: f.id, who: fox.id }, { k: 'either', of: f.id, two: mixed([fox, pick(other.filter((g) => g !== fox), rnd)], rnd).map((g) => g.id) }, { k: 'honest', of: f.id, who: pick(other.filter((g) => g !== fox), rnd).id }], rnd); if (kinds[q.k]) { ok = false; break; } count(q); f.says = speak([q], cast, f.id, B); continue; }
      const wrong = f === fox ? Math.floor(rnd() * len) : -1; for (let k = 0; k < len; k++) { const q = choose(f, k !== wrong, facts[0]); if (!q) { ok = false; break; } facts.push(q); count(q); } if (!ok) break;
      if (facts.length > 1 && /^(Neither|Nobody|If)/.test(tell(facts[0], cast, f.id)) && facts[0].k !== 'only') facts.reverse(); if (facts.some((q) => q.if)) { if (facts.length > 1) facts.forEach((q) => { if (q.if) q.if = false; }); }
      if (facts.length > 1 && facts[0].neg && !facts[1].neg) facts.reverse(); f.says = speak(facts, cast, f.id, B);
    }
    if (!ok || cast.some((f) => !f.says) || new Set(cast.map((f) => f.says.text.replace(/^[A-Z][a-z]+ /, ''))).size < size || new Set(cast.flatMap((f) => f.says.parts)).size < cast.flatMap((f) => f.says.parts).length || Math.max(...cast.map((f) => f.says.text.length)) > 112) continue;
    if (!cast.some((f) => f !== fox && f.says.facts.some((q) => q.neg || !['look', 'act', 'state', 'row'].includes(q.k)))) continue;      // somebody tells the truth and still has to be looked at twice
    if (kind === 'word' && !talk.some((f) => f !== fox && f.says.facts[0].k !== 'honest') && !talk.includes(fox)) continue; const s = suspects(cast); if (s.length !== 1 || s[0] !== (fox ? fox.id : null)) continue; for (const f of cast) used.add(f.name);
    return round(cast, fox ? fox.id : null, n, { kind, lie: fox ? fox.says.facts.findIndex((q) => !truth(q, cast, fox.id)) : -1 });
  } throw new Error('torch: no camp found');
}
/** The eight camps of a visit: one or two of them without a fox, never one of the first three. */
export function makeCamps(grade = 6, rnd = Math.random) {
  const B = band(grade) === 'B', none = new Set([pick([3, 4], rnd)]); if (rnd() < 0.5) none.add(pick([6, 7], rnd)); let used = new Set(); const out = [];
  for (let n = 0; n < TASKS; n++) { if (n % 3 === 0) used = new Set(out.length ? out[out.length - 1].cast.map((f) => f.name) : []); out.push(makeCamp(n, grade, none.has(n) ? 'none' : B && (n === 5 || n === 7 || (n === 6 && none.has(7))) ? 'word' : 'fox', rnd, used)); } return out;
}
/** The easy first try: three friends, everybody speaks about what he is wearing. */
export function trialCamp(grade = 6, rnd = Math.random, not = []) {
  const used = new Set(not), cast = PEOPLE(3, rnd, used, false, true); cast.forEach((f, i) => { f.seat = { row: 0, i, x: [100, 280, 460][i] }; f.act = 'idle'; f.scene = f.state = undefined; }); const [a, b, c] = mixed(cast, rnd); Object.assign(a, { glasses: true, head: null, scarf: null }); Object.assign(b, { glasses: false, head: 'cap', scarf: null }); Object.assign(c, { glasses: false, head: null, scarf: 'stripes' });
  a.says = speak([{ k: 'look', v: 'glasses', of: a.id }], cast, a.id); b.says = speak([{ k: 'look', v: 'cap', of: b.id }], cast, b.id); c.says = speak([{ k: 'look', v: 'hat', of: c.id }], cast, c.id); return round(cast, c.id, 0, { kind: 'fox', lie: 0, trial: true });
}
/** What the fox says when he is found, and when he was never there. */
export const FOXY = {
  A: ['Was it my tail? It is always my tail!', 'Oh no! I practised all day!', 'I only came for the sandwiches!', 'My mum said I look just like a boy!', 'How did you know? I washed my ears!', 'Next time I will wear a bigger hat!', 'Can I stay for the cake, please?', 'I told only one little lie!'],
  B: ["If my tail were shorter, you wouldn't have found me!", "I've been practising that voice for a week!", 'I only came because of the sandwiches.', "My mum said nobody would notice. She was wrong!", "I should have read the words more carefully!", "I'll borrow a bigger hat next time.", 'Would you mind if I stayed for the cake?', 'It was only one little lie, wasn\'t it?'],
};
export const PEEP = { A: ["I'm not in the camp. I'm here! Hello!", "You can't catch me tonight! I'm in the bush!"], B: ["I wasn't in the camp at all. I've been here all the time!", "Did you miss me? I've just been to dinner!"] };

// ================================================================ words, names, a page for the reader
export const WORDS = 'hedge:hàng rào cây|woken:(đã) thức dậy|foxes:những con cáo|noisy:ồn ào|lent:(đã) cho mượn';
export const NAMES = [...GIRLS, ...BOYS, 'Robin'];
export function sample(level, grade, rnd) {
  if (level === 2) { const n = makeNight(grade, null, rnd), row = (m, z) => m.kinds[z].join(' '); return n.tasks.map((w, i) => { const m = n.maps[w.map]; return { id: w.frame + (w.move ? w.move.id : ''), ask: `MAP (you look up the map; left to right) our side: ${row(m, 0)} | stream (between 1 and 2, between 3 and 4 of the middle): ${m.open[0].join(', ')} | middle: ${row(m, 1)} | hedge (same two gaps): ${m.open[1].join(', ')} | behind the hedge: ${row(m, 2)}\n   ${w.text}${w.move ? '\n   ' + w.move.text : ''}`, answer: [w.end, ...(w.move ? [w.move.end] : [])].map((e) => `${tag(m.spots[e])} (part ${m.spots[e].z}, column ${m.spots[e].i})`).join(' THEN ') }; }); }
  if (level === 3) return makeCamps(grade, rnd).map((r) => ({ id: r.kind, ask: r.cast.map((f) => `${f.name} [${f.seat.row ? 'back' : 'front'} row ${f.seat.i + 1}; ${f.act}; ${WEAR.filter((v) => wears(f, v)).join(', ') || '-'}] says: ${f.says.text}`).join('\n   '), answer: r.fox === null ? 'no fox' : `${byId(r.cast, r.fox).name}: ${byId(r.cast, r.fox).says.parts[r.lie]} (${whyFalse(byId(r.cast, r.fox).says.facts[r.lie], r.cast)})` }));
  return [];
}
