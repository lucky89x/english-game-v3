// (24/12, turn 154) Torchlight Tag with levels: the rules and all the English of levels 2 to 5 (docs/KE_HOACH_BA_TRO_234.md, section 2). Level 1 is the
// game of core/torch.js. The boards are in ui/deep/torch.js.
// Level 2, 'Where did they go?': a map of the forest in three parts: our side, the part between the stream and the hedge, the part behind the hedge. Two ways lead
// over the stream and two through the hedge. A way is DATA (which opening, his left or his right, which thing, behind or in front of it) with the sentence that
// tells it; end() walks it, and a way is kept only when it ends at exactly one place and other places fit a part of the sentence.
// Level 3, 'The fox in the camp': four to six friends say one thing each. A sentence is a list of facts; a fact is true or false of what the light shows. One friend is the fox
// and says one wrong fact, or nobody is. suspects() tries every friend (and nobody): exactly one answer may be left.
// Level 4, 'Ring the bell!': thirteen places, Robin's plan as a list of turns, each with the places that get light; safeWays() finds every way to the bell, a plan is kept only when
// few ways are safe and a careless reader is caught. Level 5, 'Your clue': tiles, parse() reads them as a small grammar, hits() are the friends whom the clue fits.
import { holds, ACTS, GIRLS, BOYS, LOOKS, forSex, looksOf } from '../torch.js';

const pick = (l, rnd) => l[Math.floor(rnd() * l.length) % l.length];
const mixed = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const band = (grade) => (grade >= 8 ? 'B' : 'A'), TASKS = 8, NEED = 7;

export const LEVELS = [
  { en: 'Who is it?', vi: 'Bạn nào đây?', idea: { en: 'Read the clue. Find the right friend, then follow with your light!', vi: 'Đọc gợi ý, soi đúng bạn rồi đuổi theo cho đầy vòng tròn!' }, goal: 'Tìm đúng 7 trên 8 bạn', clean: 'Tìm đúng cả 8 bạn', skill: 'Đuổi nhầm nhiều nhất 3 lần' },
  { en: 'Where did they go?', vi: 'Các bạn chạy đường nào?', idea: { en: 'Robin tells you the way. Follow it on the map in the dark!', vi: 'Đọc đường đi, soi đúng chỗ nấp. Trái, phải là của bạn đang chạy!' }, goal: 'Tìm được 7 trên 8 bạn (nhìn lại: 2 bạn)', clean: 'Tìm được cả 8 bạn (nhìn lại: 2 bạn)', skill: 'Cả ván soi nhầm nhiều nhất 1 lần' },
  { en: 'The fox in the camp', vi: 'Cáo trà trộn vào trại', idea: { en: 'One of them is the fox! The fox says something that is not true.', vi: 'Cáo giả làm bạn! Đọc lời từng người, nhìn kỹ: cáo nói sai một chỗ.' }, goal: 'Đúng 7 trên 8 lần', clean: 'Đúng cả 8 lần', skill: 'Chỉ chỗ nói sai: nhầm nhiều nhất 1 lần' },
  { en: 'Ring the bell!', vi: 'Lẻn về rung chuông', idea: { en: "Robin tells you her plan. Move while her light is somewhere else!", vi: 'Đọc kế hoạch soi đèn của Robin, rồi lẻn từng chặng về rung chuông!' }, goal: 'Rung chuông 7 trên 8 lần (làm lại: 1 lần)', clean: 'Rung chuông cả 8 lần (làm lại: 1 lần)', skill: 'Nhặt ít nhất 6 đom đóm' },
  { en: 'Your clue', vi: 'Gợi ý của con', idea: { en: "Now you make the clue! It must fit only the friend with the star.", vi: 'Ghép chữ thành gợi ý. Chỉ bạn có ngôi sao được khớp thôi nhé!' }, goal: 'Gợi ý đúng 7 trên 8 lần (sửa lại: 1 lần)', clean: 'Gợi ý đúng cả 8 lần (sửa lại: 1 lần)', skill: 'Cả ván gợi ý nhầm nhiều nhất 1 lần' },
];
export const ROWS = LEVELS;
export const HELPER = { en: 'I can underline the important words tonight.', vi: 'Robin gạch chân chữ quan trọng, đèn cũng lâu hết pin hơn. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };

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
  if (sel === 'next' || sel === 'beside') flips.push({ ...w, sel: { t: 'only', kind: w.sel.past } }); w.mirror = w.turn && near(flips[0]) >= 0 ? 1 : 0; w.lures = [...new Set(flips.map(near).filter((n) => n >= 0))]; const e = map.spots[w.end]; w.like = map.spots.filter((q) => q.n !== w.end && q.rel === e.rel && q.kind === e.kind).length; w.marks = marksOf(w);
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
/** Good ways have other places that nearly fit; the best ones have one on the other hand of the runner. */
const worth = (w) => w.lures.length * 2 + w.like + w.mirror * 6;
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
          for (let k = 0; k < 60; k++) { const who = { sex: rnd() < 0.5 ? 'girl' : 'boy', name: 'x' }, w = tryWay(map, f, who, rnd); if (!w || ends_.has(w.end) || (w.turn && pair.has(w.z + '|' + w.x + w.turn))) continue; if (move) { const m = makeMove(map, w, grade, rnd, [kinds[moves.indexOf(n)]]); if (!m || ends_.has(m.end)) continue; w.move = m; } if (!best || worth(w) > worth(best)) best = w; if (k > 24 && best) break; }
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

/** A second look counts for the goal two times in a visit, but not after a mistake with left and right: who mixes them up learns it here, and does not win with it. */
export const SECOND = 2;
/** He looked on the wrong hand of the runner: the right part of the forest, the wrong side. */
export const wrongSide = (map, w, s) => { const e = map.spots[w.end]; return !w.moved && !!w.turn && s.z === e.z && s.x !== w.x && (s.x < w.x) !== (w.turn === 'left'); };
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

// ================================================================ level 4: ring the bell. Robin tells her plan, turn by turn; the child moves from place to place and must never stand where the light goes.
/** The thirteen places to hide: five on the hill, four on the beach, four on the farm; the bell hangs by the fire in the middle. next: where one step leads. */
/** How often a second try counts for the goal in the levels 4 and 5. */
export const SECOND4 = 1;
export const BELL = 13, BELL_AT = [280, 398], AREAS = ['hill', 'beach', 'farm'], NX = [58, 168, 280, 392, 502], NY = [216, 338, 460];
export const HOLES = (() => {
  const l = [...NX.map((x, i) => [i, 0, 'hill']), [0, 1, 'beach'], [1, 1, 'beach'], [0, 2, 'beach'], [1, 2, 'beach'], [3, 1, 'farm'], [4, 1, 'farm'], [3, 2, 'farm'], [4, 2, 'farm']].map(([i, r, area], n) => ({ n, i, r, area, x: NX[i], y: NY[r], next: [] })), bell = { n: BELL, i: 2, r: 1.5, area: 'bell', x: BELL_AT[0], y: BELL_AT[1], next: [] };
  const join = (a, b) => { a.next.push(b.n); b.next.push(a.n); }; for (const a of l) for (const b of l) if (a.n < b.n && Math.abs(a.i - b.i) + Math.abs(a.r - b.r) === 1) join(a, b); for (const n of [2, 6, 8, 9, 11]) join(l[n], bell); return [...l, bell];
})();
/** How many steps it is from every place to the bell. */
export const STEPS = (() => { const d = HOLES.map(() => 9); d[BELL] = 0; for (let k = 0; k < 5; k++) for (const h of HOLES) for (const q of h.next) d[h.n] = Math.min(d[h.n], d[q] + 1); return d; })();
/** What stands at the thirteen places. Every kind stands in two parts or more, and every part has three kinds or more. */
export function makeWood(rnd = Math.random) {
  for (;;) { const kinds = mixed([...KINDS, ...KINDS, ...KINDS, pick(KINDS, rnd)], rnd), at = (area) => HOLES.filter((h) => h.area === area).map((h) => kinds[h.n]); if (AREAS.some((a) => new Set(at(a)).size < 3)) continue; if (KINDS.some((k) => AREAS.filter((a) => at(a).includes(k)).length < 2)) continue; if (HOLES.filter((h) => h.n < BELL && h.next.some((q) => q > h.n && kinds[q] === kinds[h.n])).length > 1) continue; return kinds; }
}
// ---------------------------------------------------------------- one turn of the light: the words in three forms, and the places that get light
const looks = (np, lit, extra = {}) => ({ do: `look ${np}`, done: `looked ${np}`, ing: `looking ${np}`, np, lit, ...extra });
const FIRESIDE = { do: 'sit by the fire', done: 'sat by the fire', ing: 'sitting by the fire', np: 'by the fire', lit: [BELL], fire: true };
const known = new WeakMap(), many = (k) => (k === 'bush' ? 'bushes' : `${k}s`);
export function turnsOf(kinds) {
  if (known.has(kinds)) return known.get(kinds);
  const of = (k, a) => HOLES.filter((h) => h.n < BELL && (!k || kinds[h.n] === k) && (!a || h.area === a)).map((h) => h.n), l = { kind: [], area: [], but: [], areaBut: [], one: [] };
  for (const k of KINDS) l.kind.push(looks(`behind every ${k}`, of(k), { kind: k })); for (const a of AREAS) l.area.push({ do: `search the whole ${a}`, done: `searched the whole ${a}`, ing: `searching the whole ${a}`, np: `the whole ${a}`, lit: of(null, a), area: a });
  for (const k of KINDS) for (const a of AREAS) { const here = of(k, a), all = of(k); if (here.length && all.length > here.length + 1) l.but.push(looks(`behind every ${k} except the ${here.length > 1 ? 'ones' : 'one'} on the ${a}`, all.filter((n) => !here.includes(n)), { kind: k, area: a, not: here })); if (here.length) { l.areaBut.push(looks(`everywhere on the ${a} except behind the ${here.length > 1 ? many(k) : k}`, of(null, a).filter((n) => !here.includes(n)), { kind: k, area: a, not: here })); l.one.push(looks(`behind the ${here.length > 1 ? many(k) : k} on the ${a}`, here, { kind: k, area: a })); } }
  known.set(kinds, l); return l;
}
/** All safe ways: from a place, through the turns of the light, to the bell. Each way is the list of places after every turn; it ends at the bell. */
export function safeWays(from, lits) { const out = [], go = (n, i, way) => { if (n === BELL) { out.push(way); return; } if (i >= lits.length) return; for (const q of [n, ...HOLES[n].next]) if (!lits[i].includes(q)) go(q, i + 1, [...way, q]); }; go(from, 0, []); return out; }
/** How often somebody gets home who only steps about: she takes any step each turn. */
export function byChance(from, lits) { const go = (n, i) => { if (n === BELL) return 1; if (i >= lits.length) return 0; const l = [n, ...HOLES[n].next]; let p = 0; for (const q of l) if (!lits[i].includes(q)) p += go(q, i + 1); return p / l.length; }; return go(from, 0); }
const WHY = { hill: ["because I'm too tired", "if I weren't so tired"], beach: ["because it's too wet there", "if it weren't so wet there"], farm: ['because the geese are asleep', "if the geese weren't asleep there"] };
/** The plans. n: turns; ask: a turn that has to be of one kind (0 'fire'); owl: this turn has two lights; not: a part that is named and not visited; as: the order in which the turns
 *  are named ('x': the part that is not visited), that is what a careless reader takes. time: the words that decide the order. */
export const PLANS4 = {
  A: [
    { id: 'p1', n: 3, as: [0, 1, 2], say: ([a, b, c]) => `First, I'll ${a.do}. Then I'll ${b.do}. After that, I'll ${c.do}.`, time: ['First', 'Then', 'After that'] },
    { id: 'p2', n: 3, as: [1, 0, 2], say: ([a, b, c]) => `Before I ${b.do}, I'll ${a.do}. Last of all, I'll ${c.do}.`, time: ['Before', 'Last of all'] },
    { id: 'p3', n: 3, as: [1, 0, 2], say: ([a, b, c]) => `I'll ${b.do} after I ${a.do}. Last of all, I'll ${c.do}.`, time: ['after', 'Last of all'] },
    { id: 'p4', n: 3, as: [0, 'x', 1, 2], say: ([a, b, c], x) => `First, I'll ${a.do}. I won't ${x.do}, ${WHY[x.area][0]}. Then I'll ${b.do}, and at the end I'll ${c.do}.`, time: ["won't", 'Then', 'at the end'] },
    { id: 'p5', n: 3, as: [2, 0, 1], say: ([a, b, c]) => `At the end, I'll ${c.do}. First, I'll ${a.do}, and then I'll ${b.do}.`, time: ['At the end', 'First', 'then'] },
    { id: 'p6', n: 3, as: [1, 0, 2], say: ([a, b, c]) => `I'm going to ${b.do}, but first I'm going to ${a.do}. Last of all, I'll ${c.do}.`, time: ['but first', 'Last of all'] },
    { id: 'p7', n: 4, as: [0, 2, 1, 3], say: ([a, b, c, d]) => `First, I'll ${a.do}. Before I ${c.do}, I'll ${b.do}. Last of all, I'll ${d.do}.`, time: ['First', 'Before', 'Last of all'] },
    { id: 'p8', n: 4, twice: true, as: [0, 2, 3], say: ([a, , c, d]) => `First, I'll sit by the fire for two turns. After that, I'll ${c.do}. At the end, I'll ${d.do}.`, time: ['for two turns', 'After that', 'At the end'] },
    { id: 'p9', n: 3, owl: 1, as: [0, 1, 'o', 2], say: ([a, b, c]) => `First, I'll ${a.do}. While I'm ${b.ing}, Owl will ${b.owl.do}. At the end, we'll both ${c.do}.`, time: ['First', 'While', 'At the end'] },
  ],
  B: [
    { id: 'q1', n: 3, as: [1, 0, 2], say: ([a, b, c]) => `I won't ${b.do} until I've ${a.done}. I'll ${c.do} last of all.`, time: ["won't", 'until', 'last of all'] },
    { id: 'q2', n: 3, as: [1, 0, 2], say: ([a, b, c]) => `I'll ${b.do} as soon as I've ${a.done}. Finally, I'll ${c.do}.`, time: ['as soon as', 'Finally'] },
    { id: 'q3', n: 3, as: ['x', 0, 1, 2], say: ([a, b, c], x) => `I was going to ${x.do}, but Owl has already done that. I'll ${a.do} before I ${b.do}. Finally, I'll ${c.do}.`, time: ['was going to', 'already', 'before', 'Finally'] },
    { id: 'q4', n: 3, as: [2, 0, 1], say: ([a, b, c]) => `By the time I ${c.do}, I'll have ${a.done} and then ${b.done}.`, time: ['By the time', 'and then'] },
    { id: 'q5', n: 3, as: ['x', 0, 2, 1], say: ([a, b, c], x) => `Instead of ${x.ing}, I'll ${a.do} first. I'll ${c.do} only after I've ${b.done}.`, time: ['Instead of', 'first', 'only after'] },
    { id: 'q6', n: 4, as: [0, 2, 1, 3], say: ([a, b, c, d]) => `I'll ${a.do} first. I won't ${c.do} until I've ${b.done}. Finally, I'll ${d.do}.`, time: ['first', 'until', 'Finally'] },
    { id: 'q7', n: 4, twice: true, as: [0, 3, 2], say: ([a, , c, d]) => `First of all, I'll sit by the fire for two turns. Then I'll ${d.do}, but only after I've ${c.done}.`, time: ['for two turns', 'only after'] },
    { id: 'q8', n: 3, owl: 1, as: [0, 1, 'o', 2], say: ([a, b, c]) => `I'll ${a.do} first. While I'm ${b.ing}, Owl will ${b.owl.do}. As soon as we've finished, we'll both ${c.do}.`, time: ['first', 'While', 'As soon as'] },
    { id: 'q9', n: 3, as: ['x', 1, 0, 2], say: ([a, b, c], x) => `I'd ${x.do} ${WHY[x.area][1]}. Instead, I'll ${b.do} after I've ${a.done}. Finally, I'll ${c.do}.`, time: ["I'd", 'Instead', 'after', 'Finally'] },
  ],
};
/** Robin changes her plan while it runs: the new words tell all the turns that are left. */
export const TURNS4 = {
  A: [
    { id: 'c1', n: 2, need: 'area', as: [0, 1], say: ([a, b]) => `Wait! I heard a noise on the ${a.area}, so I'll look everywhere there now. Then I'll ${b.do}.`, np: ['on the {area}, so I\'ll look everywhere there'], time: ['now', 'Then'] },
    { id: 'c2', n: 2, need: 'fire', as: [0, 1], say: ([a, b]) => `Wait! My feet are cold, so I'll sit by the fire now. After that, I'll ${b.do}.`, time: ['now', 'After that'] },
    { id: 'c3', n: 2, as: [1, 0], say: ([a, b]) => `Wait! I have a new plan. Before I ${b.do}, I'll ${a.do}.`, time: ['Before'] },
    { id: 'c4', n: 3, as: [0, 2, 1], say: ([a, b, c]) => `Wait! I have a new plan. First, I'll ${a.do}. Then I'll ${c.do}, but before that I'll ${b.do}.`, time: ['First', 'but before that'] },
  ],
  B: [
    { id: 'd1', n: 2, need: 'area', as: [0, 1], say: ([a, b]) => `Wait! Something has just moved on the ${a.area}, so I'll look everywhere there before I ${b.do}.`, np: ['on the {area}, so I\'ll look everywhere there'], time: ['before'] },
    { id: 'd2', n: 2, need: 'fire', as: [0, 1], say: ([a, b]) => `Wait! If I don't sit by the fire now, my feet will freeze! I'll ${b.do} afterwards.`, np: ['sit by the fire'], time: ['now', 'afterwards'] },
    { id: 'd3', n: 2, as: [1, 0], say: ([a, b]) => `Wait! I've just changed my mind. I'll ${b.do} as soon as I've ${a.done}.`, time: ['changed my mind', 'as soon as'] },
    { id: 'd4', n: 3, as: [0, 2, 1], say: ([a, b, c]) => `Wait! I've just changed my mind. I'll ${a.do} first, and I won't ${c.do} until I've ${b.done}.`, time: ['first', "won't", 'until'] },
  ],
};
const lights = (t) => [...new Set([...t.lit, ...(t.owl ? t.owl.lit : [])])];
/** What a careless reader believes: 'order': the turns come as they are named; 'all': words such as "except" are not seen. */
const believe = (plan, turns, x) => {
  const l = []; const seq = plan.as.map((q) => (q === 'x' ? x.lit : q === 'o' ? turns[plan.owl].owl.lit : turns[q].lit)).slice(0, turns.length); while (seq.length < turns.length) seq.push([]); if (!plan.as.every((q, i) => q === i)) l.push(seq); if (turns.some((t) => t.not)) l.push(turns.map((t) => [...lights(t), ...(t.not || [])])); return l;
};
/** How many of the ways that look safe to the careless reader end in the light. */
const caught = (from, lits, wrong) => { const w = safeWays(from, wrong); return w.length ? w.filter((way) => way.some((n, i) => lits[i].includes(n)) || way.length > lits.length).length / w.length : 1; };
const marksOfTurn = (plan, t, i) => (plan.np && i === 0 ? plan.np.map((s) => s.replace('{area}', t.area)) : [t.np, ...(t.owl ? [t.owl.np] : [])]);
/** Turns for a plan: at most one of them has an "except", no turn is like the one before. o: from (a place or several, all of them have to have a way), hard, old (the turns that Robin gives up). */
function fill(kinds, plan, rnd, { from, hard = 1, old = null, limit = 172, trap = 0.8 }) {
  const all = turnsOf(kinds), T = [], n = plan.n, starts = [from].flat(); let odd = 0;
  for (let i = 0; i < n; i++) {
    if (plan.twice && i < 2) { T.push(FIRESIDE); continue; } if (i === 0 && plan.need === 'fire') { T.push(FIRESIDE); continue; } const q = rnd(), group = i === 0 && plan.need === 'area' ? 'area' : !odd && q < 0.26 * hard ? 'but' : !odd && q < 0.4 * hard ? 'areaBut' : q < 0.74 ? 'kind' : q < 0.9 || T.includes(FIRESIDE) ? 'area' : 'fire'; if (group === 'but' || group === 'areaBut') odd += 1;
    const t = group === 'fire' ? FIRESIDE : pick(all[group], rnd); if (!t || T.some((p) => p.np === t.np || (p.kind && p.kind === t.kind) || (p.area && p.area === t.area))) return null; T.push(t);
  }
  if (T[n - 1] === FIRESIDE && rnd() < 0.7) return null; if (plan.owl !== undefined) { const i = plan.owl, mine = T[i]; if (mine === FIRESIDE) return null; const o = pick(mine.area && !mine.kind ? all.kind : all.area, rnd); if (T.some((p) => p.np === o.np || (p.kind && p.kind === o.kind) || (p.area && p.area === o.area))) return null; T[i] = { ...mine, owl: o }; }
  let x = null; if (plan.as.includes('x')) { x = pick(all.area.filter((a) => !T.some((t) => t.np === a.np)), rnd); if (!x) return null; }
  const lits = T.map(lights), text = plan.say(T, x); if (text.length > limit) return null; const wrong = believe(plan, T, x); if (old) wrong.push(old.slice(-n).map((l) => l));
  let ways = 0; for (const s of starts) { const w = safeWays(s, lits); if (!w.length) return null; ways += w.length; } ways /= starts.length; if (ways > (hard ? 7 : 12) || (starts.length < 2 && ways === 1 && rnd() < 0.65)) return null;
  const chance = starts.reduce((a, s) => a + byChance(s, lits), 0) / starts.length; if (hard && chance > 0.16) return null; const lure = wrong.length ? Math.min(...wrong.map((l) => starts.reduce((a, s) => a + caught(s, lits, l), 0) / starts.length)) : 1; if (hard && lure < trap) return null;
  return { frame: plan.id, turns: T, lits, text, time: plan.time, marks: T.map((t, i) => marksOfTurn(plan, t, i)), wrong, ways };
}
/** The eight rounds of a visit. kinds: what stands where (another wood for the last four). Rounds 4, 6 and 8 have a change of plan; owls join in the second half. */
export function makeSneak(grade = 6, st = null, rnd = Math.random) {
  const B = band(grade), list = PLANS4[B], seen = (st && st.seen) || [], miss = (st && st.miss) || [], rank = mixed(list, rnd).sort((a, b) => (miss.includes(b.id) - miss.includes(a.id)) || (seen.indexOf(a.id) - seen.indexOf(b.id))), woods = [makeWood(rnd), makeWood(rnd)], rounds = [], used = new Set(), names = new Set(), late = new Set(), slot = { A: [['p1'], 0, ['p4'], 0, 0, 0, ['p9'], 0], B: [0, 0, 1, 0, 1, 0, ['q8'], 0] }[B], special = B === 'A' ? ['p1', 'p4', 'p9'] : ['q3', 'q5', 'q9', 'q8'], changes = mixed(TURNS4[B], rnd);
  for (let n = 0; n < TASKS; n++) {
    const change = [3, 5, 7].includes(n); let r = null;
    for (let guard = 0; !r; guard++) {
      if (guard > 60000) throw new Error('torch: no plan found'); if (guard % 3000 === 2999 && n % 4 === 0) { r = null; woods[n >> 2] = makeWood(rnd); } const kinds = woods[n >> 2], want = slot[n], fit = rank.filter((p) => (want === 1 ? ['q3', 'q5', 'q9'].includes(p.id) : want ? want.includes(p.id) : !special.includes(p.id)) && (n > 1 || p.n === 3)), free = fit.filter((p) => !late.has(p.id) || guard > 2000), again = guard < 1200 ? free.filter((p) => miss.includes(p.id)) : [], pool = again.length ? again : free.length ? free : fit, p = pool[Math.floor(rnd() * Math.min(pool.length, 2 + (guard >> 8)))];
      const far = p.n === 4 ? pick([2, 3], rnd) : n < 2 ? 2 : pick([2, 2, 3], rnd), from = pick(HOLES.filter((h) => STEPS[h.n] === far), rnd).n; if (rounds.length && rounds[rounds.length - 1].from === from) continue; const f = fill(kinds, p, rnd, { from, hard: n < 1 ? 0 : 1, trap: guard < 1500 ? 0.92 : 0.6 }); if (!f) continue; if (f.lits.length > 1 && !change && n > 1 && safeWays(from, f.lits.map(() => [])).filter((w) => w.length === STEPS[from]).some((w) => w.every((q, i) => !f.lits[i].includes(q))) && rnd() < 0.8) continue;
      if (n > 0 && !change && (f.ways < 2 || flyFor(from, f.lits, rnd, true) < 0) && rnd() < 0.9) continue;
      r = { ...f, kinds, wood: n >> 2, from, n: f.turns.length, plan: p };
      if (change) {
        const at = 1, on = [...new Set(safeWays(from, f.lits).filter((w) => w.length > at).map((w) => w[at - 1]))], left = p.n - at, c = changes.filter((q) => q.n === left); if (!on.length || on.includes(BELL) || on.some((q) => STEPS[q] > left)) { r = null; continue; } let m = null; for (let k = 0; k < 160 && !m; k++) { m = fill(kinds, c[k % c.length], rnd, { from: on, hard: 1, old: f.lits.slice(at), trap: guard < 1500 ? 0.9 : 0.6 }); if (m && m.turns.some((t) => t.np === f.turns[0].np)) m = null; if (m && k < 100 && rounds.some((q) => q.change && q.change.frame === m.frame)) m = null; } if (!m) { r = null; continue; } r.change = { ...m, at };
      }
    }
    late.add(r.frame); used.add(r.frame); r.who = person(rnd, names); r.fly = r.change ? -1 : flyFor(r.from, r.lits, rnd); rounds.push(r);
  }
  return { woods, rounds };
}
/** The place of the firefly: on a safe way, but best not on all of them. */
export function flyFor(from, lits, rnd = Math.random, strict = false) { const ways = safeWays(from, lits), count = {}; for (const w of ways) for (const n of new Set(w)) if (n !== BELL && n !== from) count[n] = (count[n] || 0) + 1; const l = Object.entries(count).sort((a, b) => a[1] - b[1]), few = l.filter(([, c]) => c < ways.length); if (strict && !few.length) return -1; const from2 = few.length ? few.slice(0, 2) : l; return from2.length ? +pick(from2, rnd)[0] : -1; }
/** The easy first try: two turns, one step and the bell. */
export function trialSneak(grade = 6, rnd = Math.random) { for (;;) { const kinds = makeWood(rnd), all = turnsOf(kinds), from = pick([1, 3, 5, 7, 10, 12], rnd), a = pick(all.area.filter((t) => !t.lit.includes(from)), rnd), b = pick(all.kind, rnd), lits = [a.lit, b.lit], w = safeWays(from, lits); if (!w.length) continue; return { frame: 'try', trial: true, kinds, from, n: 2, turns: [a, b], lits, text: `First, I'll ${a.do}. Then I'll ${b.do}.`, time: ['First', 'Then'], marks: [[a.np], [b.np]], wrong: [], fly: -1, who: person(rnd, new Set()), wood: 0 }; } }
/** The new plan when she stands at a place that the old plan did not think of: the change of this round if it still leaves her a way, or another one. */
export function changeAt(r, from, grade, rnd = Math.random) {
  const m = r.change, left = r.n - m.at; if (safeWays(from, m.lits).length || STEPS[from] > left) return m; const l = TURNS4[band(grade)].filter((q) => q.n === left);
  for (let k = 0; k < 3000; k++) { const q = fill(r.kinds, pick(l, rnd), rnd, { from, hard: k < 1500 ? 1 : 0, old: r.lits.slice(m.at) }); if (q) return { ...q, at: m.at }; } return m;
}
/** Why the light found her in turn i (0…): the words of this turn. */
export function whyLit(r, i, n, name) { const t = r.turns[i], owl = t.owl && !t.lit.includes(n) ? t.owl : null, w = owl || t, who = owl ? 'Owl' : 'I'; return `In turn ${i + 1}, ${who} ${w.done}. ${w.fire ? `${name} ran into me!` : `${name} was there!`}`; }
/** The name of a place under the light: "behind the rock on the beach". */
export const holeName = (kinds, n) => (n === BELL ? 'the bell' : `behind the ${kinds[n]}`);

// ================================================================ level 5: your clue. The child puts a clue together from tiles; Robin takes it word by word and runs to the first friend it fits.
/** How many friends there are in the eight rounds, how many of them the clue has to name, and whether two of them swap hats before Robin runs. */
export const CLUES5 = [{ n: 4, best: 1 }, { n: 5, best: 2 }, { n: 6, best: 1 }, { n: 6, best: 2, swap: true }, { n: 6, best: 2, two: true }, { n: 7, best: 1 }, { n: 7, best: 2, swap: true }, { n: 8, best: 2, two: true }];
/** Robin remembers two things, no more: who only says what is true, without looking at the others, is not sure of the way. */
export const FACTS = 2;
/** Where the friends stand: two rows of four, one thing between each two of them. */
export const STAND = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ n: i, row: i > 3 ? 0 : 1, i: i % 4, x: [75, 195, 365, 485][i % 4], by: i >> 1 })), BY = [{ x: 135, row: 1 }, { x: 425, row: 1 }, { x: 135, row: 0 }, { x: 425, row: 0 }];
const NOUN = { curly: 'curly hair', straight: 'long straight hair', plaits: 'two plaits', short: 'short hair', ...ONE }, HAIR5 = ['curly', 'straight', 'plaits', 'short'];
/** Things that somebody has done or has not done yet: yes is the state of STATES in which it is done. */
export const DONE = {
  umbrella: { yes: 'a', s: 'opened {his} umbrella' }, lantern: { yes: 'a', s: 'turned on {his} lantern' }, balloon: { yes: 'b', s: 'lost {his} balloon' }, drink: { yes: 'b', s: 'finished {his} juice' }, paint: { yes: 'a', s: 'started {his} picture' }, glasses: { yes: 'b', s: 'taken off {his} glasses' }, hat: { yes: 'b', s: 'taken off {his} woolly hat' },
};
const NOW5 = ['read', 'eatS', 'eatA', 'violin', 'guitar', 'paint', 'drink', 'phone', 'bubbles', 'cake', 'juggle'];
/** One fact of one friend: true or false. */
export function is(f, q) {
  if (q.k === 'look') return !!holds(f, { k: 'look', v: q.v }); if (q.k === 'act') return f.act === q.v || (f.act === `${q.v}_a` && ['paint', 'drink'].includes(q.v)); if (q.k === 'by') return f.by === q.v;
  const mine = f.scene === q.v ? f.state : q.v === 'glasses' && f.glasses ? 'a' : q.v === 'hat' && f.head === 'hat' ? 'a' : null; return mine === null ? false : (mine === DONE[q.v].yes) !== !!q.no;
}
// ---------------------------------------------------------------- the tiles. t: head, small (a small word that opens a part), or what stands after it: hair, wear, act, by, done, whose
const HEADS = { girl: 'the girl', boy: 'the boy', all: 'everybody', girls: 'every girl', boys: 'every boy' }, SMALL = ['with', 'in', 'without', 'who is', "who isn't", 'wearing', 'next to', 'who has', "who hasn't", 'whose'];
export const headOf = (k) => ({ id: 'h_' + k, t: 'head', k, s: HEADS[k] }), smallOf = (s) => ({ id: s, t: 'small', s });
export function factTile(q) { const s = q.k === 'look' ? NOUN[q.v] : q.k === 'act' ? ACTS[q.v].ing : q.k === 'by' ? `the ${q.v}` : q.k === 'done' ? DONE[q.v].s : { curly: 'hair is curly', straight: 'hair is long and straight', stripes: 'scarf is striped', spots: 'scarf is spotted' }[q.v], t = q.k === 'look' ? (HAIR5.includes(q.v) ? 'hair' : 'wear') : q.k; return { id: `${q.k}_${q.v}`, t, s, q: q.k === 'whose' ? { k: 'look', v: q.v } : q }; }
const HIS = { girl: 'her', boy: 'his', girls: 'her', boys: 'his', all: 'their' };
/** What stands on a tile: "opened her umbrella" for a girl, "opened their umbrella" for everybody. */
export const tileText = (t, head) => t.s.replace('{his}', HIS[head] || 'their');
const TAKES = { with: ['hair', 'wear'], in: ['wear'], without: ['hair', 'wear'], 'who is': ['act'], "who isn't": ['act'], wearing: ['wear'], 'next to': ['by'], 'who has': ['done'], "who hasn't": ['done'], whose: ['whose'] };
/** Reads the tiles from left to right. Returns { head, parts, open, facts, bad }: bad is the number of the first tile that does not fit, open the small word that still waits for something. */
export function parse(tiles) {
  const r = { head: null, parts: [], open: null, facts: 0, bad: -1 }, end = (i) => ({ ...r, bad: i });
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i], last = r.parts[r.parts.length - 1]; if (!i) { if (t.t !== 'head') return end(0); r.head = t.k; continue; } if (t.t === 'head') return end(i);
    if (t.t === 'small') { if (t.s === 'wearing' && ['who is', "who isn't"].includes(r.open)) { r.open += ' wearing'; continue; } if (r.open) return end(i); r.open = t.s; continue; }
    if (r.open) { const w = r.open.replace(/^who (is|isn't) wearing$/, 'wearing'); if (!TAKES[w].includes(t.t)) return end(i); r.parts.push({ by: r.open, no: /without|n't/.test(r.open), t: t.t, q: [t.q], s: [t] }); r.open = null; }
    else if (t.t === 'act' && i) r.parts.push({ by: '', no: false, t: 'act', q: [t.q], s: [t] });      // "the girl reading a book" is good English, too
    else if (last && ['hair', 'wear'].includes(t.t) && (TAKES[last.by.replace(/^who (is|isn't) wearing$/, 'wearing')] || []).includes(t.t) && ['hair', 'wear'].includes(last.t)) { last.q.push(t.q); last.s.push(t); } else return end(i);
    r.facts += 1;
  } return r;
}
const RANK = (p) => (['with', 'in'].includes(p.by) ? 0 : p.by === 'without' ? 1 : p.by === 'next to' ? 2 : p.by === '' || p.by === 'wearing' ? 3 : 4);
/** The clue as a sentence, in the best order: looks, place, then the parts with "who" and "whose". After "without a scarf" or "next to the tree" it says "who is juggling": neither the scarf nor the tree juggles. open: a gap for what is still missing. */
export function sayClue(tiles) {
  const r = parse(tiles); if (!r.head) return 'Find ___'; const l = r.parts.map((p, i) => [RANK(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]); let s = `Find ${HEADS[r.head]}`, was = null;
  for (const p of l) { const words = p.s.map((t) => tileText(t, r.head)), tail = `${p.by ? p.by + ' ' : ''}${words.length > 1 ? `${words.slice(0, -1).join(', ')} ${p.no ? 'or' : 'and'} ${words[words.length - 1]}` : words[0]}`; s += (was === null ? ' ' : p.by === 'without' && was < 1 ? ' but ' : was === RANK(p) ? ' and ' : (was === 1 && RANK(p) === 3) || (was < 3 && p.by === '') ? ' who is ' : ' ') + tail; was = RANK(p); }
  return r.open ? `${s} ${was === 4 && /^who/.test(r.open) ? 'and ' : ''}${r.open} ___` : `${s}.`;
}
/** Does the clue fit this friend? Every part has to be true. */
export function fitsClue(r, f) { if (['girl', 'girls'].includes(r.head) && f.sex !== 'girl') return false; if (['boy', 'boys'].includes(r.head) && f.sex !== 'boy') return false; return r.parts.every((p) => p.q.every((q) => (p.t === 'done' ? is(f, { ...q, no: p.no }) : is(f, q) !== p.no))); }
export const hits = (tiles, cast) => { const r = parse(tiles); return cast.filter((f) => fitsClue(r, f)); };
const sameSet = (l, ids) => l.length === ids.length && l.every((f) => ids.includes(f.id));
/** Every clue that can be laid with these tiles and names exactly these friends: { key, facts, tiles }, the shortest first; only one row of tiles for each set of facts. */
export function answers(pile, cast, ids, max = 3) {
  const heads = pile.filter((t) => t.t === 'head'), small = pile.filter((t) => t.t === 'small'), rest = pile.filter((t) => t.q), found = new Map();
  const go = (l, r) => { if (r.facts && !r.open) { const key = [r.head, ...r.parts.flatMap((p) => p.s.map((t) => (p.no ? '-' : '+') + t.id)).sort()].join('|'), old = found.get(key); if ((!old || old.tiles.length > l.length) && sameSet(cast.filter((f) => fitsClue(r, f)), ids)) found.set(key, { key, facts: r.facts, tiles: l, no: r.parts.some((p) => p.no) }); } if (r.facts >= max) return; for (const t of r.open ? [...small.filter((q) => q.s === 'wearing'), ...rest] : [...small, ...rest]) { if (l.includes(t)) continue; const n = [...l, t], q = parse(n); if (q.bad < 0) go(n, q); } };
  for (const h of heads) go([h], parse([h])); return [...found.values()].sort((a, b) => a.facts - b.facts || a.tiles.length - b.tiles.length);
}
// ---------------------------------------------------------------- a round
/** High above the head: whoever has it stands in front, because the card would cover it behind. */
const TALL = ['umbrella_a', 'balloon_a', 'balloon_b'];
/** Friends for a clue: some of them do the same thing, wear the same things, stand at the same tree. */
function crew(n, rnd, used, B, hats) {
  const scenes = mixed(Object.keys(DONE).filter((k) => !hats || k !== 'hat'), rnd).slice(0, n > 5 ? 2 : 1).filter(() => B), acts = mixed(NOW5.filter((a) => !scenes.includes(a)), rnd).slice(0, n > 5 ? 3 : 2), stand = mixed(STAND, rnd).slice(0, n), looks = new Set(), girls = Math.ceil(n * (0.5 + rnd() * 0.2)), swap = rnd() < 0.5;
  const cast = Array.from({ length: n }, (_, i) => { let f; for (let k = 0; k < 40; k++) { const was = new Set(used); f = person(rnd, used, (i < girls) !== swap ? 'girl' : 'boy'); if (!(f.sex === 'girl' && f.hair === 'short') && !looks.has(f.shirt + f.sex) && !looks.has(f.hair + f.hairCol + f.sex)) break; used.clear(); for (const q of was) used.add(q); } looks.add(f.shirt + f.sex).add(f.hair + f.hairCol + f.sex); f.stand = stand[i]; f.act = acts[i % acts.length]; f.glasses = rnd() < 0.45; f.head = rnd() < 0.66 ? pick(['cap', 'hat'], rnd) : null; f.scarf = rnd() < 0.5 ? pick(['stripes', 'spots'], rnd) : null; if (scenes.length && rnd() < 0.7) { const v = pick(scenes, rnd), s = pick(['a', 'b'], rnd); Object.assign(f, { scene: v, state: s, act: `${v}_${s}` }); if (v === 'hat') f.head = s === 'a' ? 'hat' : null; if (v === 'glasses') f.glasses = s === 'a'; } return f; });
  const tall = (f) => TALL.includes(f.act); cast.forEach((f, i) => { if (!tall(f) || !f.stand.row) return; const q = cast.find((z) => !z.stand.row && !tall(z)); if (q) [f.stand, q.stand] = [q.stand, f.stand]; else Object.assign(f, { scene: null, state: null, act: acts[i % acts.length] }); });
  if (hats) { const l = mixed(cast, rnd); l[0].head = 'cap'; l[1].head = 'hat'; } return cast.sort((a, b) => a.stand.n - b.stand.n);
}
/** The tiles of a round: heads, small words and five or six facts. */
function pileOf(cast, targets, B, rnd, two) {
  const q = (k, l) => l.map((v) => ({ k, v })), worn = WEAR.filter((v) => cast.some((f) => is(f, { k: 'look', v }))), hair = HAIR5.filter((v) => cast.some((f) => f.hair === v) && cast.every((f) => holds(f, { k: 'look', v }) !== null)), acts = [...new Set(cast.map((f) => f.act).filter((a) => ACTS[a]))], done = [...new Set(cast.map((f) => f.scene).filter(Boolean))], whose = [...hair.filter((v) => v === 'curly' || v === 'straight'), ...worn.filter((v) => v === 'stripes' || v === 'spots')], near = [...new Set(cast.map((f) => f.by))];
  const pos = pick(B ? ['with', 'wearing'] : ['with', 'with', 'in', 'wearing'], rnd), neg = B ? pick(["who isn't", 'without'], rnd) : pick(["who isn't", 'without', "who isn't"], rnd), small = new Set([pos, neg]), facts = [], double = (l) => l.some((q) => q.k === 'done' && l.some((p) => p.k === 'look' && p.v === q.v)); if (neg === "who isn't") small.add('wearing'); const wear = mixed(q('look', worn), rnd); facts.push(...wear.slice(0, 2)); if (pos === 'with' && hair.length && rnd() < 0.6) facts.push({ k: 'look', v: pick(hair, rnd) }); else if (wear[2]) facts.push(wear[2]);
  if (B && done.length) { small.add('who has').add("who hasn't"); facts.push(...mixed(q('done', done), rnd).slice(0, 2)); } if (B && whose.length && rnd() < 0.6) { const v = pick(whose, rnd); if (!facts.some((f) => f.v === v)) { small.add('whose'); facts.push({ k: 'whose', v }); } }
  if (acts.length && (!B || rnd() < 0.5)) { if (!B || neg !== "who isn't") small.add('who is'); facts.push(...mixed(q('act', acts), rnd).slice(0, B ? 1 : 2)); } if (rnd() < (B ? 0.5 : 0.75)) { small.add('next to'); facts.push(...mixed(q('by', near), rnd).slice(0, 1)); }
  if (double(facts)) return []; const heads = two ? ['all', 'girls', 'boys'] : ['girl', 'boy']; return [...heads.map(headOf), ...SMALL.filter((s) => small.has(s)).map(smallOf), ...mixed(facts, rnd).map(factTile)];
}
/** In how many rows the tiles stand (the widths are those of flowTiles in ui/levels.js, letters of 16). */
export const TILE5 = { x: 14, y: 342, w: 532, h: 44, gap: 5, px: 16 };
export function tileRows(pile) { let at = 0, n = 1; for (const t of pile) { const w = Math.max(46, Math.round(tileText(t, 'all').length * TILE5.px * 0.56 + 20)); if (at && at + w > TILE5.w) { n += 1; at = 0; } at += w + TILE5.gap; } return n; }
/** Two friends swap hats: the camp afterwards. */
export const swapped = (cast, a, b) => { const x = cast.find((f) => f.id === a), y = cast.find((f) => f.id === b); return cast.map((f) => (f.id === a ? { ...f, head: y.head } : f.id === b ? { ...f, head: x.head } : f)); };
/** A child who says two true things about the friend and does not look at the others: how often is that enough? */
const lucky = (pile, cast, ids) => { const T = cast.filter((f) => ids.includes(f.id)), all = pile.filter((t) => t.q).flatMap((t) => (t.t === 'done' ? [t.q, { ...t.q, no: true }] : [t.q])), l = all.filter((q) => T.every((f) => is(f, q))); let n = 0, good = 0; const sex = T.every((f) => f.sex === T[0].sex) ? T[0].sex : null; for (let i = 0; i < l.length; i++) for (let j = i; j < l.length; j++) { n++; const h = cast.filter((f) => (!sex || f.sex === sex) && is(f, l[i]) && is(f, l[j])); if (sameSet(h, ids)) good++; } return n ? good / n : 0; };
export function makeRound5(n, grade = 6, rnd = Math.random, used = new Set(), o = CLUES5[n]) {
  const B = band(grade) === 'B';
  for (let guard = 0; guard < 40000; guard++) {
    const names = new Set(used), things = mixed(KINDS, rnd), cast = crew(o.n, rnd, names, B, o.swap); if (new Set(cast.map((f) => f.name)).size < o.n) continue; for (const f of cast) f.by = things[f.stand.by]; const T = mixed(cast, rnd).slice(0, o.two ? 2 : 1), ids = T.map((f) => f.id), pile = pileOf(cast, T, B, rnd, o.two); if (pile.length < 8 || pile.length > 13 || tileRows(pile) > 3) continue;
    if (n > 0 && lucky(pile, cast, ids) > (o.best < 2 ? 0.5 : 0.28)) continue; let after = cast, pair = null; if (o.swap) { const c = cast.filter((f) => f.head === 'cap'), h = cast.filter((f) => f.head === 'hat'), me = T[0]; if (!me.head && rnd() < 0.8) continue; const a = me.head === 'cap' ? me : pick(c, rnd), b = me.head === 'hat' ? me : pick(h, rnd); pair = [a.id, b.id]; after = swapped(cast, a.id, b.id); if (!pile.some((t) => t.id === 'look_cap') || !pile.some((t) => t.id === 'look_hat')) continue; }
    const good = answers(pile, after, ids, 2); if (!good.length || good[0].facts !== o.best) continue; const short = good.filter((q) => q.facts === o.best); if (short.length > 4) continue; let before = null;
    if (o.swap) { before = answers(pile, cast, ids, 2); if (!before.length || before[0].facts !== 2) continue; const still = before.filter((q) => sameSet(hits(q.tiles, after), ids)).length; if (still / before.length > 0.34) continue; }
    if (n === 0 && short.some((q) => q.no)) continue; if (n > 0 && o.best < 2 && short.length > 2) continue; for (const f of cast) used.add(f.name); return { n, cast, things, ids, pile, best: o.best, good, two: !!o.two, swap: pair, before };
  } throw new Error('torch: no clue found');
}
export function makeClues(grade = 6, rnd = Math.random) { const out = []; for (let n = 0; n < TASKS; n++) out.push(makeRound5(n, grade, rnd, new Set(n ? out[n - 1].cast.map((f) => f.name) : []))); return out; }
/** The easy first try: three friends, one of them wears glasses. */
export function trialClue(rnd = Math.random, not = []) {
  const used = new Set(not), girl = () => { let f; do f = person(rnd, new Set(used), 'girl'); while (f.hair === 'short'); used.add(f.name); return f; }, things = mixed(KINDS, rnd), at = [4, 5, 6], cast = mixed([{ glasses: true, head: null }, { glasses: false, head: 'cap' }, { glasses: false, head: null }], rnd).map((w, i) => ({ ...girl(), scarf: null, act: 'idle', shirt: ['#e070a0', '#8a6ad8', '#3f8fd8'][i], ...w, stand: STAND[at[i]], by: things[STAND[at[i]].by] })), T = cast.find((f) => f.glasses), pile = [headOf('girl'), smallOf('with'), smallOf('who is'), factTile({ k: 'act', v: 'read' }), factTile({ k: 'look', v: 'glasses' }), factTile({ k: 'look', v: 'cap' })]; return { n: 0, trial: true, best: 1, cast, things, ids: [T.id], pile, good: answers(pile, cast, [T.id]), two: false, swap: null };
}
/** A tile that does not fit into the sentence: one line for the child. */
export function notEnglish(tiles, t) { const r = parse(tiles), head = tiles.length ? tiles[0].k : 'all', s = tileText(t, head); if (!tiles.length) return 'Who shall I find? Start with green!'; if (t.t === 'head') return 'I already know who to find. Tell me more!'; if (r.open) return `${r.open} ${s}`.length < 26 ? `"${r.open} ${s}"? That isn't good English.` : "That isn't good English. Try another tile!"; return s.length < 18 ? `"${s}"? You need a small blue word before it.` : 'You need a small blue word before that.'; }
const short5 = (f, t, no) => { const He = f.sex === 'girl' ? 'She' : 'He', q = t.q || t; if (q.k === 'look') return HAIR5.includes(q.v) ? `${He} ${no ? "doesn't have" : 'has'} ${NOUN[q.v]}` : `${He} ${no ? "isn't" : 'is'} wearing ${NOUN[q.v]}`; if (q.k === 'act') return `${He} ${no ? "isn't" : 'is'} ${ACTS[q.v].ing}`; if (q.k === 'by') return `${He} ${no ? "isn't" : 'is'} next to the ${q.v}`; return forSex(`${He} ${no ? "hasn't" : 'has'} ${DONE[q.v].s}`, f.sex); };
/** Why the clue does not name the right friends: { line, who: the friend to whom Robin runs (or null), mark: words of the clue }. */
export function whyClue(tiles, cast, ids) {
  const r = parse(tiles), h = cast.filter((f) => fitsClue(r, f)), T = cast.filter((f) => ids.includes(f.id)), out = T.find((f) => !h.includes(f)), extra = h.find((f) => !ids.includes(f.id)) || null;
  if (out) { const sexOk = !((['girl', 'girls'].includes(r.head) && out.sex === 'boy') || (['boy', 'boys'].includes(r.head) && out.sex === 'girl')); if (!sexOk) return { line: `${out.name} is a ${out.sex}.`, who: extra, mark: HEADS[r.head] }; for (const p of r.parts) for (let i = 0; i < p.q.length; i++) { const ok = p.t === 'done' ? is(out, { ...p.q[i], no: p.no }) : is(out, p.q[i]) !== p.no; if (ok) continue; const has = p.t === 'done' ? (is(out, p.q[i]) ? 1 : is(out, { ...p.q[i], no: true }) ? 0 : -1) : is(out, p.q[i]) ? 1 : 0; return { line: `Your clue doesn't fit ${out.name}. ${has < 0 ? `${out.sex === 'girl' ? 'She' : 'He'} has no ${{ umbrella: 'umbrella', lantern: 'lantern', balloon: 'balloon', drink: 'juice', paint: 'picture', glasses: 'glasses', hat: 'woolly hat' }[p.q[i].v]}` : short5(out, p.q[i], !has)}.`, who: extra, mark: tileText(p.s[i], r.head) }; } }
  const more = h.filter((f) => !ids.includes(f.id)); return { line: ids.length > 1 ? `Your clue fits ${extra.name}, too. How are ${T.map((f) => f.name).join(' and ')} different?` : more.length > 1 ? `Your clue fits ${more.length + 1} friends. How is ${T[0].name} different?` : `Your clue fits ${extra.name}, too. How is ${T[0].name} different?`, who: extra, mark: '' };
}

// ================================================================ words, names, a page for the reader
export const WORDS = 'hedge:hàng rào cây|woken:(đã) thức dậy|foxes:những con cáo|noisy:ồn ào|lent:(đã) cho mượn|sneak:lẻn đi|freeze:đóng băng, lạnh cóng|swap:đổi cho nhau|swapped:(đã) đổi cho nhau|unseen:không bị nhìn thấy';
export const NAMES = [...GIRLS, ...BOYS, 'Robin'];
export function sample(level, grade, rnd) {
  if (level === 2) { const n = makeNight(grade, null, rnd), row = (m, z) => m.kinds[z].join(' '); return n.tasks.map((w, i) => { const m = n.maps[w.map]; return { id: w.frame + (w.move ? w.move.id : ''), ask: `MAP (you look up the map; left to right) our side: ${row(m, 0)} | stream (between 1 and 2, between 3 and 4 of the middle): ${m.open[0].join(', ')} | middle: ${row(m, 1)} | hedge (same two gaps): ${m.open[1].join(', ')} | behind the hedge: ${row(m, 2)}\n   ${w.text}${w.move ? '\n   ' + w.move.text : ''}`, answer: [w.end, ...(w.move ? [w.move.end] : [])].map((e) => `${tag(m.spots[e])} (part ${m.spots[e].z}, column ${m.spots[e].i})`).join(' THEN ') }; }); }
  if (level === 3) return makeCamps(grade, rnd).map((r) => ({ id: r.kind, ask: r.cast.map((f) => `${f.name} [${f.seat.row ? 'back' : 'front'} row ${f.seat.i + 1}; ${f.act}; ${WEAR.filter((v) => wears(f, v)).join(', ') || '-'}] says: ${f.says.text}`).join('\n   '), answer: r.fox === null ? 'no fox' : `${byId(r.cast, r.fox).name}: ${byId(r.cast, r.fox).says.parts[r.lie]} (${whyFalse(byId(r.cast, r.fox).says.facts[r.lie], r.cast)})` }));
  const lamp = (l) => (l.includes(BELL) ? 'the fire' : [...l].sort((x, y) => x - y).join(' '));
  if (level === 4) return makeSneak(grade, null, rnd).rounds.map((r) => { const m = r.change, way = (f, l) => { const w = safeWays(f, l); return `${w.length} safe ways, for example ${w[0].map((n) => (n === BELL ? 'bell' : n)).join(', ')}`; }, k = (n) => `${n} ${r.kinds[n]}`; return { id: r.frame + (m ? ' ' + m.frame : ''), ask: `WOOD hill: ${[0, 1, 2, 3, 4].map(k).join(', ')} | beach: ${[5, 6, 7, 8].map(k).join(', ')} | farm: ${[9, 10, 11, 12].map(k).join(', ')} | the friend starts at ${r.from}\n   ${r.text}${m ? `\n   after turn ${m.at}: ${m.text}` : ''}`, answer: `${r.lits.map((l, i) => `turn ${i + 1}: ${lamp(l)}`).join('; ')}; ${way(r.from, r.lits)}${m ? ` THEN ${m.lits.map((l, i) => `turn ${m.at + i + 1}: ${lamp(l)}`).join('; ')}` : ''}` }; });
  if (level === 5) return makeClues(grade, rnd).map((r) => { const see = (cast) => cast.map((f) => `${r.ids.includes(f.id) ? '* ' : ''}${f.name} [${f.sex}; ${NOUN[f.hair]}; ${f.act}; ${WEAR.filter((v) => wears(f, v)).map((v) => ONE[v]).join(', ') || '-'}; next to the ${f.by}]`).join('\n   '); return { id: `clue_${r.n}`, ask: `${see(r.cast)}${r.swap ? `\n   ${r.swap.map((id) => byId(r.cast, id).name).join(' and ')} have just swapped hats!` : ''}\n   TILES: ${r.pile.map((t) => tileText(t, 'all')).join(' | ')}   (one or two yellow facts)`, answer: r.good.map((q) => sayClue(q.tiles)).join(' / ') }; });
  return [];
}
