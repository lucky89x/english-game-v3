// (24/12, turn 154) Quayside Crane with levels. Plan: docs/KE_HOACH_BA_TRO_234.md, section 1.
// Level 1 is today's game (core/crane.js, ui/crane.js). Levels 2 and 3 are played on one kind of place, the SITE: a quay with five loads and, beside it, a
// house (grades 6-7) or three boats (grades 8-9). An order is a small meaning, steps of { load, goal } or a chain of messages; its sentence is written from that
// meaning, and judge() asks the meaning, never the sentence. A new level is one more row of ROWS and one more maker in MAKERS. No DOM: node tests it.
// Levels 4 (the tower) and 5 (the ship) are at the end of the file: a JOB is a list of lines that are all true of the finished work, and the child builds it
// in the order she likes. Every line has a meaning (kind and things), check() asks the meaning of every line, and answersOf() lists every right answer.
import { THINGS, FAMILY, CARGO, BOATS, WALL, GAP, clock, placeIn, houseFits, houseWhy, roomName } from '../crane.js';

const ROWS = [
  { en: 'On the hook', vi: 'Treo trên móc', idea: { en: 'Read the order. Stop the swing. Then let it go!', vi: 'Đọc lệnh, phanh sớm, chờ đồ hết đung đưa rồi mới thả.' }, goal: 'Làm đúng 6 trong 8 lệnh', clean: 'Làm đúng cả 8 lệnh', skill: 'Đặt mạnh tay nhiều nhất 2 lần' },
  { en: 'Which one first?', vi: 'Món nào trước?', idea: { en: 'Two loads in one order. Which one goes first?', vi: 'Con tự chọn món để cẩu. Đọc kỹ xem món nào phải đi trước!' }, goal: 'Làm đúng 6 trong 8 lệnh', clean: 'Làm đúng cả 8 lệnh', skill: 'Đặt mạnh tay nhiều nhất 2 lần' },
  { en: 'Radio Gus', vi: 'Chú Gus gọi bộ đàm', idea: { en: 'Gus is on the radio, and he often changes his mind!', vi: 'Đồ đang treo thì chú Gus đổi ý. Nghe hết rồi hãy thả!' }, goal: 'Làm đúng 6 trong 8 lệnh', clean: 'Làm đúng cả 8 lệnh', skill: 'Đặt mạnh tay nhiều nhất 2 lần' },
  { en: 'The tall tower', vi: 'Ngọn tháp cao', idea: { en: 'Read the whole plan first. Then build the tower!', vi: 'Đọc hết bản vẽ rồi mới xếp. Chỉ có một cách xếp đúng cả bản vẽ!' }, goal: 'Được 6 trong 8 đèn (mỗi tháp 2 đèn)', clean: 'Cả 4 tháp đúng ngay lần kiểm tra đầu', skill: 'Đặt lệch nhiều nhất 3 viên' },
  { en: 'The level ship', vi: 'Con tàu thăng bằng', idea: { en: 'Everybody must be happy, and the ship must be level.', vi: 'Xếp hàng đúng ý từng người, và hai đầu tàu phải nặng bằng nhau!' }, goal: 'Được 6 trong 8 lá cờ (mỗi chuyến 2 cờ)', clean: 'Cả 4 chuyến đúng ngay lần kiểm tra đầu', skill: 'Dỡ hàng khỏi tàu nhiều nhất 3 lần' },
];
export const LEVELS = ROWS;
export const ALL = ROWS;
export const WORDS = 'kg:ki-lô-gam|squawk:quác quác (tiếng vẹt kêu)|dishwasher:máy rửa bát|cabin:buồng lái (trên tàu)|weigh:nặng (bao nhiêu cân)';
export const NAMES = ['Gus', 'Polly', 'Ellie'];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Chú Gus gạch chân những chữ quan trọng trong mỗi lệnh. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const TASKS = 8, HARD_MOST = 2, SOFT = { swing: 7, v: 45 };

const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- the loads
/** Farm loads: those of the old game and four more. kg: from the lightest to the heaviest of its kind. */
export const FARM = {
  pig: { ...CARGO.pig, kg: [60, 110] }, goat: { ...CARGO.goat, kg: [40, 70] }, sheep: { en: 'sheep', w: 44, h: 36, kg: [50, 90] }, ducks: { ...CARGO.ducks, many: true, kg: [4, 9] }, hay: { ...CARGO.hay, kg: [15, 40] },
  milk: { ...CARGO.milk, kg: [20, 50] }, eggs: { ...CARGO.eggs, many: true, kg: [3, 12] }, fruit: { ...CARGO.fruit, kg: [10, 30] }, cheese: { en: 'cheese', w: 36, h: 28, kg: [5, 25] }, bread: { en: 'bread', w: 38, h: 26, kg: [3, 10] }, melons: { en: 'melons', w: 42, h: 26, many: true, kg: [12, 35] },
};
const HOUSE_LOADS = ['fridge', 'chair', 'armchair', 'dishwasher', 'bookcase', 'bike', 'lamp', 'plant', 'bowl', 'clock', 'computer', 'teddy', 'cake'];
export const infoOf = (load) => THINGS[load] || FARM[load] || { en: load, w: 30, h: 28 };
export const nameOf = (load) => infoOf(load).en;
const it = (load) => (infoOf(load).many ? 'them' : 'it'), is = (load) => (infoOf(load).many ? 'are' : 'is');

// ---------------------------------------------------------------- the site
export const QUAY_X = [38, 96, 154, 212, 270], EDGE = 304, SPOTS = 3;
const INSIDE = { kitchen: ['cooker', 'table'], living: ['sofa', 'tv'] };
/** A small house of three rooms beside the quay; its shape is that of newHouse() in core/crane.js, so the same rules and pictures work. two: two bedrooms ('desks': with a desk in each). */
function newHome(rnd, two) {
  const owners = shuffle(Object.keys(FAMILY), rnd).slice(0, two ? 2 : 1), other = shuffle(['kitchen', 'living'], rnd), ids = two ? ['bed0', 'bed1', other[0]] : ['bed0', ...other];
  const house = { rooms: [], slots: [], owners, used: [] }; let x = EDGE + 8 + WALL;
  for (const id of shuffle(ids, rnd)) {
    const who = id.startsWith('bed') ? owners[+id[3]] : null, inside = who ? ['bed', id === 'bed1' && two !== 'desks' ? pick(['desk', 'chest'], rnd) : 'desk'] : INSIDE[id], room = { id: who ? 'bedroom' : id, owner: who, x0: x }, r = house.rooms.length, first = rnd() < 0.5;
    for (const f of shuffle(inside, rnd)) for (const item of first ? [null, f] : [f, null]) { const w = item ? THINGS[item].w + 6 : GAP; house.slots.push({ i: house.slots.length, room: r, x: x + w / 2, w, item, top: null, own: !!item }); x += w; }
    room.x1 = x; x += WALL; house.rooms.push(room);
  }
  house.x0 = EDGE + 8; house.end = x; house.width = x + 44; return house;
}
/** Three boats of three lengths and three leaving times; each has three places. */
function newBoats(rnd) {
  const lens = shuffle([164, 188, 212], rnd), t0 = pick([390, 420, 450, 480], rnd), times = shuffle([t0, t0 + 15, t0 + 45], rnd); let x = EDGE + 22;
  const boats = shuffle(['red', 'blue', 'green'], rnd).map((id, i) => { const b = { id, len: lens[i], x0: x, x: x + lens[i] / 2, time: times[i], piles: [0], loads: [], loose: 0 }; x += lens[i] + 22; return b; });
  const places = boats.flatMap((b, n) => Array.from({ length: SPOTS }, (_, k) => ({ i: n * SPOTS + k, boat: b.id, x: b.x0 + 32 + k * (b.len - 66) / (SPOTS - 1) * 0.92, y: 0, w: 46, load: null })));
  return { boats, places, width: x + 26 };
}
/** hard: grades 8-9. The five loads of the quay come with refill(). */
export function newSite(hard, rnd = Math.random, two = false) {
  const s = { hard, house: null, fleet: null, quay: QUAY_X.map((x) => ({ x, load: null, kg: 0 })), gone: [], cat: null };
  if (hard) { s.fleet = newBoats(rnd); s.width = s.fleet.width; } else { s.house = newHome(rnd, two); s.width = s.house.width; }
  return s;
}
/** Fills the empty places of the quay with loads this site has not seen yet; on a farm all five have different weights. */
export function refill(site, rnd = Math.random) {
  const here = () => site.quay.filter((q) => q.load).map((q) => q.load), pool = shuffle((site.hard ? Object.keys(FARM) : HOUSE_LOADS).filter((l) => !here().includes(l) && !site.gone.includes(l)), rnd);
  // three small things at least (they can go on top), and not five of them
  const small = (l) => !!THINGS[l] && THINGS[l].small;
  for (const q of site.quay) {
    if (q.load) continue; const need = !site.hard && here().filter(small).length < 3, many = !site.hard && here().filter(small).length >= 4, i = pool.findIndex((l) => (need ? small(l) : many ? !small(l) : true)); q.load = pool.splice(Math.max(0, i), 1)[0] || null; if (!q.load || !site.hard) continue;
    const [a, b] = FARM[q.load].kg, used = site.quay.filter((z) => z !== q && z.load).map((z) => z.kg), can = []; for (let w = a; w <= b; w++) if ((w < 10 || w % 5 === 0) && !used.includes(w)) can.push(w); q.kg = can.length ? pick(can, rnd) : b + 1 + used.length;
  }
  return site;
}
/** Every place where this load can stand now: { i, x, y (height above the floor), w }. The cat's place is one of them: a child may forget the cat. */
export function placesOf(site, load) {
  if (site.hard) return site.fleet.places.filter((p) => !p.load); return site.house.slots.filter((s) => (s.own || !s.item) && placeIn(s, load)).map((s) => ({ i: s.i, x: s.x, y: placeIn(s, load) === 'top' ? THINGS[s.item].seat : 0, w: (s.item ? THINGS[s.item].w : s.w) - 4 }));
}
export const nearest = (site, load, x) => placesOf(site, load).reduce((b, s) => (b && Math.abs(b.x - x) <= Math.abs(s.x - x) ? b : s), null);
/** The load stands on place i from now on (and is not on the quay any more). */
export function lay(site, load, i) {
  const q = site.quay.find((z) => z.load === load); if (q) q.load = null; site.gone.push(load);
  if (site.hard) site.fleet.places[i].load = load; else { const s = site.house.slots[i]; if (s.item) s.top = load; else s.item = load; }
}
const copy = (site) => ({ ...site, quay: site.quay.map((q) => ({ ...q })), gone: [...site.gone], house: site.house && { ...site.house, slots: site.house.slots.map((s) => ({ ...s })) }, fleet: site.fleet && { ...site.fleet, places: site.fleet.places.map((p) => ({ ...p })) } });
const boatOf = (site, id) => site.fleet.boats.find((b) => b.id === id);
/** Does load on place i do what the goal says? goal: { rel, ref, ref2, room } in a house, { boat } on the water. */
export const fits = (site, goal, load, i) => (site.hard ? site.fleet.places[i].boat === goal.boat : houseFits(site.house, { ...goal, load }, i));
export const accepts = (site, goal, load) => placesOf(site, load).filter((p) => p.i !== site.cat && fits(site, goal, load, p.i)).map((p) => p.i);
/** The cat makes its whole boat unfit, in a house only the thing it lies on. */
const catIn = (site, goal) => site.cat !== null && (site.hard ? site.fleet.places[site.cat].boat === goal.boat : site.house.slots[site.cat].item === goal.ref && site.house.slots[site.cat].room === goal.at);

// ---------------------------------------------------------------- words for places and loads
const roomOf = (house, r) => roomName(house, r), twice = (house, f) => house.slots.filter((s) => s.own && s.item === f).length > 1;
/** "on the desk", "next to Nam's bed", "between the bed and the desk in Nam's bedroom", "in the kitchen"; on the water "on the red boat". */
export function where(site, g) {
  if (site.hard) return `on ${g.words || BOATS[g.boat]}`; const h = site.house; if (g.rel === 'in') return `in ${roomOf(h, g.room)}`;
  const own = twice(h, g.ref) ? h.rooms[g.at].owner : null, f = own ? `${own}'s ${THINGS[g.ref].en}` : `the ${THINGS[g.ref].en}`; if (g.rel !== 'between') return `${g.rel === 'on' ? 'on' : 'next to'} ${f}`;
  const two = twice(h, g.ref) || twice(h, g.ref2); return `between the ${THINGS[g.ref].en} and the ${THINGS[g.ref2].en}${two ? ` in ${roomOf(h, g.at)}` : ''}`;
}
const putIt = (site, words, g, verb = 'put') => (!site.hard && g.rel === 'in' ? `take ${words} to ${roomOf(site.house, g.room)}` : `${verb} ${words} ${where(site, g)}`);
/** A goal in the house for this load, around a free place; null when its words would fit a second place that a child could mean. */
function homeGoal(site, load, rnd, rels = ['on', 'on', 'next', 'next', 'between', 'in']) {
  const h = site.house, free = placesOf(site, load).filter((p) => p.i !== site.cat); if (!free.length) return null; const s = h.slots[pick(free, rnd).i], rel = pick(rels, rnd), how = placeIn(s, load), by = [h.slots[s.i - 1], h.slots[s.i + 1]].filter((n) => n && n.room === s.room && n.own).map((n) => n.item);
  const g = { rel, ref: null, ref2: null, room: rel === 'in' ? s.room : null, at: s.room };
  if (rel === 'on') { if (how !== 'top' || !s.own) return null; g.ref = s.item; } else if (rel === 'next') { if (how !== 'floor' || !by.length) return null; g.ref = pick(by, rnd); } else if (rel === 'between') { if (how !== 'floor' || by.length < 2) return null; [g.ref, g.ref2] = by; }
  if (rel !== 'in' && twice(h, g.ref)) g.room = s.room;
  return g;
}
const boatGoal = (site, rnd) => { const free = site.fleet.places.filter((p) => !p.load); return free.length ? { boat: pick(free, rnd).boat } : null; };
/** The same boat in other words: by its length or its leaving time. */
function described(site, id, rnd) {
  const bs = site.fleet.boats, b = boatOf(site, id), by = (k) => [...bs].sort((p, q) => p[k] - q[k]), out = []; const t = by('time'), l = by('len');
  if (t[0] === b) out.push('the boat that leaves first'); if (t[2] === b) out.push('the boat that leaves last'); if (l[2] === b) out.push('the longest boat'); if (l[0] === b) out.push('the shortest boat');
  return out.length ? pick(out, rnd) : null;
}
/** A load of the quay in words that compare weights; only when they name exactly one load, now and when `first` has left the quay. */
function weighed(site, load, first, rnd) {
  const all = site.quay.filter((q) => q.load), left = all.filter((q) => q.load !== first), kg = (l) => all.find((q) => q.load === l).kg, out = [], w = kg(load), order = [...all].sort((a, b) => a.kg - b.kg), n = order.findIndex((q) => q.load === load);
  const only = (test) => [all, left].every((set) => set.filter(test).length === 1 && set.filter(test)[0].load === load);
  if (only((q) => all.every((z) => z.kg <= q.kg)) && left.every((z) => z.kg <= w)) out.push(['the heaviest thing on the quay', { how: 'max' }]);
  if (only((q) => all.every((z) => z.kg >= q.kg)) && left.every((z) => z.kg >= w)) out.push(['the lightest thing on the quay', { how: 'min' }]);
  if (n > 0 && n < 4) { const lo = order[n - 1].load, hi = order[n + 1].load; if (lo !== first && hi !== first) { const m = { how: 'mid', lo, hi }; out.push([`the thing that is lighter than the ${nameOf(hi)} but heavier than the ${nameOf(lo)}`, m], [`the thing that is heavier than the ${nameOf(lo)} but not as heavy as the ${nameOf(hi)}`, m]); } }
  for (const q of all) if (q.load !== load && q.load !== first && q.kg * 2 === w && only((z) => z.kg === w)) { const m = { how: 'twice', of: q.load }; out.push([`the thing that is twice as heavy as the ${nameOf(q.load)}`, m], [`the thing that is twice as heavy as the ${nameOf(q.load)}`, m]); }
  return out.length ? pick(out, rnd) : null;
}

// ---------------------------------------------------------------- level 2: two loads, one of them first
/** a goes first, b second; words: how each load is named. marks: the words that decide the order. */
const TWO = {
  then: { put: (a, b) => `${cap(a('put'))}, then ${b('put')}.`, marks: ['then'], why: (A) => `"Then" means after that. The ${A} first!` },
  first: { put: (a, b) => `${cap(b('put'))}, but ${a('put')} first.`, marks: ['first'], why: (A) => `Look at the last word: the ${A} first!` },
  after1: { put: (a, b) => `${cap(b('put'))} after you ${a('put')}.`, marks: ['after'], why: (A) => `"After" stands before the ${A}, so the ${A} goes first.` },
  after2: { put: (a, b) => `After you ${a('put')}, ${b('put')}.`, marks: ['After'], why: (A) => `"After" stands before the ${A}, so the ${A} goes first.` },
  before: { put: (a, b) => `Before you ${b('put')}, ${a('put')}.`, marks: ['Before'], why: (A, B) => `"Before" the ${B} means the ${A} goes first.` },
  start: { put: (a, b, A, B) => `${cap(b('put'))} and ${a('put')}. Don't start with the ${B}.`, marks: ["Don't start"], why: (A, B) => `Not the ${B} first! Start with the ${A}.` },
};
const TWO8 = {
  then: { put: (a, b) => `${cap(a('load'))}, then ${b('put')}.`, marks: ['then'], why: (A) => `"Then" means after that. The ${A} first!` },
  until: { put: (a, b, A, B, pa) => `Don't ${b('load')} until ${pa}.`, marks: ["Don't", 'until'], why: (A) => `"Not until" means wait. First the ${A}!` },
  before: { put: (a, b) => `Before you ${b('load')}, ${a('put')}.`, marks: ['Before'], why: (A, B) => `"Before" the ${B} means the ${A} goes first.` },
  after1: { put: (a, b) => `${cap(b('load'))} after you have ${a('put', true)}.`, marks: ['after'], why: (A) => `"After" stands before the ${A}, so the ${A} goes first.` },
  once: { put: (a, b, A, B, pa) => `Once ${pa}, ${b('load')}.`, marks: ['Once'], why: (A) => `"Once" means as soon as that is done. First the ${A}!` },
};
/** Two cats (one on the first place, one somewhere else), and three loads in one order as the last work of the day. */
export const PLAN2 = (hard, rnd) => { const flip = rnd() < 0.5, other = rnd() < 0.5; return hard ? ['then', 'until', 'both', flip ? 'after1' : 'once', 'cat', 'before', 'cat', 'three'] : ['then', other ? 'first' : 'start', 'both', flip ? 'after1' : 'after2', 'cat', 'before', 'cat', 'three']; };

function two(site, kind, k, rnd) {
  const hard = site.hard, F = (hard ? TWO8 : TWO)[kind], on = shuffle(site.quay.filter((q) => q.load).map((q) => q.load), rnd), [A, B] = on, ga = hard ? boatGoal(site, rnd) : homeGoal(site, A, rnd); if (!ga) return null;
  const early = accepts(site, ga, A); if (!early.length) return null; let gb = null, ok = true;
  gb = hard ? boatGoal(site, rnd) : homeGoal(site, B, rnd); if (!gb || (hard ? gb.boat === ga.boat : gb.at === ga.at)) return null;
  for (const i of early) { const s = copy(site); lay(s, A, i); if (!accepts(s, gb, B).length) ok = false; } if (!ok || !accepts(site, gb, B).length) return null;
  let na = `the ${nameOf(A)}`, nb = `the ${nameOf(B)}`, cmp = null;
  if (hard) {      // one load by its weight, and often one boat in other words
    const which = rnd() < 0.5 ? 'a' : 'b', w = weighed(site, which === 'a' ? A : B, which === 'a' ? null : A, rnd); if (!w || (k < 2 && w[0].length > 40) || (k > 4 && w[0].length < 40)) return null; if ((w[1].lo || w[1].of) && [w[1].lo, w[1].hi, w[1].of].includes(which === 'a' ? B : A)) return null;
    cmp = { load: which === 'a' ? A : B, ...w[1] }; if (which === 'a') na = w[0]; else nb = w[0]; const g = which === 'a' ? gb : ga; if (w[0].length < 40 && k > 1 && rnd() < 0.7) { const d = described(site, g.boat, rnd); if (d) g.words = d; }
  }
  const one = cmp && cmp.load === A, pa = `${na} ${one ? 'is' : is(A)} ${where(site, ga)}`, far = (w) => /on the quay$/.test(w), say = (words, g) => (verb, past = false) => (!hard ? putIt(site, words, g) : far(words) ? `${past ? 'taken' : 'take'} ${words} to ${where(site, g).slice(3)}` : verb === 'load' ? `load ${words} ${where(site, g).replace(/^on /, 'onto ')}` : `put ${words} ${where(site, g)}`);
  const text = F.put(say(na, ga), say(nb, gb), nameOf(A), nameOf(B), pa); if (text.length > 132) return null;
  return { id: `o_${kind}`, kind, text, steps: [{ load: A, goal: ga }, { load: B, goal: gb }], free: false, marks: F.marks, whyOrder: F.why(nameOf(A), nameOf(B)), cmp };
}
function both(site, k, rnd) {
  const on = shuffle(site.quay.filter((q) => q.load).map((q) => q.load), rnd), [A, B] = on;
  if (site.hard) {
    const ids = site.fleet.boats.map((b) => b.id), to = pick(ids, rnd), no = shuffle(ids.filter((id) => id !== to), rnd); if (site.fleet.places.filter((p) => p.boat === to && !p.load).length < 2) return null;
    const text = `Load both the ${nameOf(A)} and the ${nameOf(B)}, but neither of them can go on ${BOATS[no[0]]} or ${BOATS[no[1]]}.`; return { id: 'o_both', kind: 'both', text, steps: [A, B].map((load) => ({ load, goal: { boat: to } })), free: true, marks: ['both', 'neither'], no };
  }
  const g = homeGoal(site, A, rnd, ['in']); if (!g) return null; const a = accepts(site, g, A); for (const i of a) { const s = copy(site); lay(s, A, i); if (!accepts(s, g, B).length) return null; } for (const i of accepts(site, g, B)) { const s = copy(site); lay(s, B, i); if (!accepts(s, g, A).length) return null; } if (!accepts(site, g, B).length || [A, B].some((l) => accepts(site, g, l).length === placesOf(site, l).length)) return null;
  return { id: 'o_both', kind: 'both', text: `Take both the ${nameOf(A)} and the ${nameOf(B)} to ${roomOf(site.house, g.room)}.`, steps: [A, B].map((load) => ({ load, goal: g })), free: true, marks: ['both'] };
}
/** Three loads with three places and an order that is said in a roundabout way: exactly one order is right, and never the order in which the loads are named. */
const THREE = {
  last: { say: ([a, b, c]) => `The ${c.en} ${c.go} last. Don't start with the ${b.en}.`, marks: ['last', "Don't start"], why: ([a, b, c]) => `The ${c.en} ${c.go} last, so the ${b.en} must be second. Start with the ${a.en}.` },
  mid: { say: ([a, b, c]) => `The ${b.en} ${b.go} after the ${a.en} but before the ${c.en}.`, marks: ['after', 'before'], why: ([a, b, c]) => `After the ${a.en}, before the ${c.en}. So: ${a.en}, ${b.en}, ${c.en}.` },
  neither: { say: ([a, b, c]) => `Neither the ${b.en} nor the ${c.en} can go first, and the ${b.en} can't go last.`, marks: ['Neither', "can't go last"], why: ([a, b, c]) => `Only the ${a.en} can go first. So: ${a.en}, ${b.en}, ${c.en}.` },
};
function three(site, rnd) {
  const hard = site.hard, on = shuffle(site.quay.filter((q) => q.load).map((q) => q.load), rnd).slice(0, 3), T = THREE[pick(hard ? ['mid', 'neither'] : ['last', 'mid'], rnd)], named = shuffle(on, rnd); if (on.length < 3 || on.every((l, i) => l === named[i])) return null; let goals, text;
  if (hard) {
    const free = (id) => site.fleet.places.filter((p) => p.boat === id && !p.load).length, [x, y] = shuffle(site.fleet.boats.map((b) => b.id), rnd); if (free(x) < 2 || !free(y)) return null; goals = named.map((l, i) => ({ boat: i < 2 ? x : y }));
    text = `Load the ${nameOf(named[0])} and the ${nameOf(named[1])} onto ${BOATS[x]}, and the ${nameOf(named[2])} onto ${BOATS[y]}.`;
  } else {
    const rels = rnd() < 0.5 ? ['in'] : ['on', 'next']; goals = named.map((l) => homeGoal(site, l, rnd, rels)); if (goals.some((g, i) => !g || !accepts(site, g, named[i]).length) || new Set(goals.map((g) => g.at)).size < 3) return null;
    const at = named.map((l, i) => `the ${nameOf(l)} ${where(site, goals[i]).replace(/^in /, 'to ')}`); text = `${rels[0] === 'in' ? 'Take' : 'Put'} ${at[0]}, ${at[1]} and ${at[2]}.`;
  }
  const who = on.map((l) => ({ en: nameOf(l), go: infoOf(l).many ? 'go' : 'goes' })); text += ` ${T.say(who)}`; if (text.length > 156) return null;
  return { id: 'o_three', kind: 'three', text, steps: on.map((load) => ({ load, goal: goals[named.indexOf(load)] })), named, free: false, marks: T.marks, whyOrder: T.why(who) };
}
/** One load and a plan for the cat, which comes when the load hangs. here: does it lie down on the first place? */
function catTask(site, here, rnd) {
  const on = shuffle(site.quay.filter((q) => q.load && (site.hard || THINGS[q.load].small)).map((q) => q.load), rnd), A = on[0]; if (!A) return null; const goal = () => (site.hard ? boatGoal(site, rnd) : homeGoal(site, A, rnd, ['on'])), g1 = goal(), g2 = goal(); if (!g1 || !g2) return null;
  const same = site.hard ? g1.boat === g2.boat : g1.ref === g2.ref && g1.at === g2.at; if (same) return null; const at1 = accepts(site, g1, A), at2 = accepts(site, g2, A); if (!at1.length || !at2.length) return null;
  const spots = here ? at1 : placesOf(site, A).filter((p) => (site.hard || p.y > 0) && !at1.includes(p.i) && !at2.includes(p.i)).map((p) => p.i); if (!spots.length) return null; const cat = pick(spots, rnd);
  const text = site.hard ? `Load the ${nameOf(A)} onto ${BOATS[g1.boat]}, unless the cat is asleep there. If it is, use ${BOATS[g2.boat]}.` : `Put the ${nameOf(A)} ${where(site, g1)}. If the cat is asleep there, put the ${nameOf(A)} ${where(site, g2)}.`;
  return { id: here ? 'o_cat1' : 'o_cat2', kind: 'cat', text, steps: [{ load: A, goal: here ? g2 : g1 }], free: true, marks: site.hard ? ['unless', 'If it is'] : ['If'], cat, here, g1, g2 };
}
const tries = (n, make) => { for (let i = 0; i < n; i++) { const o = make(); if (o) return o; } return null; };
export function order2(site, plan, k, rnd = Math.random) {
  const kind = plan[k]; if (kind === 'cat') { const first = plan.cat1 === undefined ? (plan.cat1 = rnd() < 0.5) : plan.cat1, here = k < 6 ? first : !first; return tries(300, () => catTask(site, here, rnd)); }
  return (kind === 'three' ? tries(1500, () => three(site, rnd)) : kind === 'both' ? tries(300, () => both(site, k, rnd)) : tries(1500, () => two(site, kind, k, rnd)) || tries(1500, () => two(site, kind, 3, rnd))) || tries(1500, () => two(site, 'then', 0, rnd));
}

// ---------------------------------------------------------------- level 3: Gus and the parrot on the radio
export const PLAN3 = (hard, rnd) => {
  const a = shuffle(['side', 'load'], rnd), b = shuffle(['right', 'keep', 'load2'], rnd), plan = ['swap', a[0], hard ? 'later' : 'same', a[1], ...b, 'chain']; plan.mid = rnd() < 0.5 ? 'right' : 'load2'; return plan;      // mid: here the parrot speaks between two messages of Gus, so "the last voice is Polly" is no rule
};
/** The kinds that need two bedrooms. */
export const needsTwo = (kind) => kind === 'same';
/** The parrot speaks in the second half: always an old order or a wrong one, never the one that counts. */
const POLLY = (s) => `Squawk! ${cap(s)}! Squawk!`;
function radio(site, kind0, k, rnd, mid = false) {
  const hard = site.hard, kind = kind0 === 'load2' ? 'load' : kind0, on = shuffle(site.quay.filter((q) => q.load).map((q) => q.load), rnd); let [A, B] = on; const h = site.house; const chain = kind === 'chain'; if (!hard && (kind === 'side' || chain)) { const small = on.filter((l) => THINGS[l].small); A = small[0]; if (chain) B = small[1]; if (!A || !B) return null; }
  const turn = chain ? (hard && rnd() < 0.5 ? 'later' : 'side') : kind, rels = turn === 'side' ? (rnd() < 0.5 ? ['on'] : ['next']) : kind === 'same' ? ['on', 'next'] : ['on', 'next', 'between', 'in'], g1 = hard ? boatGoal(site, rnd) : homeGoal(site, A, rnd, rels); if (!g1 || !accepts(site, g1, A).length) return null;
  const msg = (text, marks = [], by = 'gus') => ({ by, text, marks }), at = (g) => where(site, g), them = it(A), go = infoOf(A).many ? 'They go' : 'It goes'; let load = A, g2 = null, tell = null, third = null, marks = [], old = g1, why = 'The last message counts.', other = null;
  const anyOther = () => tries(60, () => { const g = hard ? boatGoal(site, rnd) : homeGoal(site, A, rnd); return g && at(g) !== at(g1) && (hard ? g.boat !== g1.boat : !accepts(site, g, A).some((i) => accepts(site, g1, A).includes(i)) && g.at !== g1.at) && accepts(site, g, A).length ? g : null; });
  if (hard) {
    const bs = site.fleet.boats, b1 = boatOf(site, g1.boat), n = bs.indexOf(b1), room = (b) => b && site.fleet.places.some((p) => p.boat === b.id && !p.load);
    if (kind === 'swap') { g2 = anyOther(); if (!g2) return null; const d = described(site, g2.boat, rnd); if (!d) return null; g2.words = d; tell = pick([`Change of plan! Put ${them} ${at(g2)}.`, `The farmer has changed his mind. He wants ${them} ${at(g2)}.`], rnd); marks = [d]; why = `${cap(d)} is ${BOATS[g2.boat]}.`; }
    else if (turn === 'side') { const left = rnd() < 0.5, b = bs[n + (left ? -1 : 1)]; if (!room(b)) return null; g2 = { boat: b.id }; tell = `${chain ? 'Oh, and' : 'Sorry,'} not that boat! The one to the ${left ? 'left' : 'right'} of it, please.`; marks = [left ? 'left' : 'right']; why = `${cap(BOATS[b.id])} is to the ${left ? 'left' : 'right'} of ${BOATS[b1.id]}.`; }
    else if (turn === 'later') {
      const time = rnd() < 0.6, key = time ? 'time' : 'len', more = [...bs].sort((a, b) => a[key] - b[key]), up = rnd() < 0.6, m = more.indexOf(b1), b = more[m + (up ? 1 : -1)]; if (!room(b)) return null; g2 = { boat: b.id }; const mid = m !== 1;
      const w = time ? (up ? ['leaves too early', mid ? 'the one that leaves just after it' : 'the one that leaves later'] : ['leaves too late', mid ? 'the one that leaves just before it' : 'the one that leaves earlier']) : up ? ['is too short', mid ? 'the next longer one' : 'the longer one'] : ['is too long', mid ? 'the next shorter one' : 'the shorter one'];
      tell = `Wait! That boat ${w[0]}. Use ${w[1]}.`; marks = [w[0]]; why = time ? `${cap(BOATS[b1.id])} leaves at ${clock(b1.time)}, ${BOATS[b.id]} at ${clock(b.time)}.` : `${cap(BOATS[b.id])} is the next ${up ? 'longer' : 'shorter'} one after ${BOATS[b1.id]}.`;
    }
  } else if (kind === 'swap') { g2 = anyOther(); if (!g2) return null; tell = pick([`No, wait! Put it ${at(g2)}.`, `Oh, sorry! It goes ${at(g2)}.`], rnd); marks = [at(g2)]; why = 'Gus changed his mind. The last message counts.'; }
  else if (turn === 'side') {
    const up = g1.rel === 'next'; g2 = { ...g1, rel: up ? 'on' : 'next' }; if (!up && twice(h, g1.ref)) g2.room = g1.at; const it0 = chain ? where(site, g1).replace(/^(on|next to) /, '') : 'it'; tell = up ? `No, not next to ${it0}. On top of it, please!` : `Oh no, not on ${it0}! Next to it, please.`; marks = up ? ['On top of it'] : ['Next to it']; if (up && !THINGS[g1.ref].seat) return null;
    if (!up && h.slots.some((q) => q.room === g1.at && q.item !== g1.ref && placeIn(q, chain ? B : A) === 'top' && [h.slots[q.i - 1], h.slots[q.i + 1]].some((n) => n && n.room === q.room && n.item === g1.ref))) return null; why = `"${up ? 'On top of it' : 'Next to it'}" means ${at(g2)}.`;
  } else if (kind === 'same') {
    if (!h.rooms[g1.at].owner || !twice(h, g1.ref)) return null; const f = h.slots.find((s) => s.room === g1.at && s.own && s.item !== g1.ref); g2 = { rel: g1.rel, ref: f.item, ref2: null, room: g1.at, at: g1.at }; if (g1.rel === 'on' && !THINGS[f.item].seat) return null;
    tell = `Sorry, not the ${THINGS[g1.ref].en}. I mean the ${THINGS[f.item].en} in the same room!`; marks = ['the same room']; why = `The same room is ${roomOf(h, g1.at)}.`;
    if (g1.rel === 'next') tell = `Sorry, not next to the ${THINGS[g1.ref].en}. Next to the ${THINGS[f.item].en} in the same room!`;
  }
  let swap = null; const place = [tell, marks, why];
  if (kind === 'load' || chain) {
    if (chain && (!g2 || !accepts(site, g2, B).length || accepts(site, g1, B).some((i) => fits(site, g2, B, i)))) return null; if (!chain) g2 = g1; load = B; if (!accepts(site, g1, B).length) return null; if (hard) { const w = weighed(site, B, A, rnd); if (!w || (k < 4) !== (w[0].length < 40)) return null; tell = `Sorry, I said the ${nameOf(A)}, but I need ${w[0]}. Same boat!`; marks = [w[0]]; other = { load: B, ...w[1] }; } else { tell = `Stop! Not the ${nameOf(A)}. I need the ${nameOf(B)}. Put ${it(B)} in the same place!`; marks = [`I need the ${nameOf(B)}`]; }
    why = chain ? why : (hard ? `The same boat is ${BOATS[g1.boat]}.` : `The same place means ${at(g1)}.`); swap = `Gus needs the ${nameOf(B)} now, not the ${nameOf(A)}.`; if (chain) { third = place[0]; [, , why] = place; old = g1; }
  } else if (kind === 'right') { const g = anyOther(); if (!g) return null; old = g; g2 = g1; tell = hard ? `Sorry, wrong boat! Put ${them} ${at(g)}.` : `Sorry! Put it ${at(g)}.`; third = hard ? 'Forget my last message. I was right the first time.' : 'Oh, no! I was right the first time.'; marks = ['the first time']; why = `The first message was right: ${at(g1)}.`; }
  else if (kind === 'keep') { const g = anyOther(); if (!g) return null; if (!hard && (g.rel === 'in' || g.rel === 'between')) return null; old = g; g2 = g1; tell = hard ? `The captain of ${BOATS[g.boat]} wants the ${nameOf(A)} too, but I said no. Your order is still the same.` : `My lunch is ${at(g)}. It smells great! Your order is still the same.`; marks = ['still the same']; why = `Nothing changed: ${at(g1)}.`; }
  if (!g2 || !accepts(site, g2, load).length) return null;
  const wrong = kind === 'load' ? [] : accepts(site, g1, A).filter((i) => fits(site, g2, load, i)); if (kind !== 'load' && g2 !== g1 && wrong.length) return null;
  const msgs = [msg(`${cap(hard ? `load the ${nameOf(A)} ${where(site, g1).replace(/^on /, 'onto ')}` : putIt(site, `the ${nameOf(A)}`, g1))}.`), msg(tell, marks)]; if (third) { if (!chain) msgs[1].marks = []; msgs.push(msg(third, chain ? place[1] : marks)); }
  const polly = k >= 4 ? POLLY(kind === 'load' ? `the ${nameOf(A)}! The ${nameOf(A)}` : `${at(old)}! ${cap(at(old))}`) : null; if (polly) msgs.splice(mid ? msgs.length - 1 : msgs.length, 0, msg(polly, [], 'polly'));
  if (msgs.some((m) => m.text.length > 124)) return null;
  return { id: `r_${kind}`, kind, text: msgs[0].text, msgs, steps: [{ load, goal: g2 }], free: true, marks: [], first: { load: A, goal: g1 }, old: { load: kind === 'load' ? A : load, goal: old }, why, swap, cmp: other };
}
export const order3 = (site, plan, k, rnd = Math.random) => tries(4000, () => radio(site, plan[k], k, rnd, k >= 4 && plan[k] === plan.mid)) || tries(2500, () => radio(site, 'swap', k, rnd)) || tries(1500, () => radio(site, 'keep', k, rnd));

// ---------------------------------------------------------------- the first try, never scored
export function tryOrder(site, level, rnd = Math.random) {
  site.quay.forEach((q) => { q.load = null; q.kg = 0; }); const L = site.hard ? ['milk', 'eggs'] : ['plant', 'lamp']; site.quay[1].load = L[0]; site.quay[3].load = L[1]; if (site.hard) { site.quay[1].kg = 30; site.quay[3].kg = 5; }
  if (site.hard) { const [a, b] = site.fleet.boats.map((q) => ({ boat: q.id })); if (level === 2) return { id: 'try', kind: 'then', text: `Put the milk ${where(site, a)}. Then put the eggs ${where(site, b)}.`, steps: [{ load: 'milk', goal: a }, { load: 'eggs', goal: b }], marks: ['Then'], whyOrder: 'The milk first, please!' }; return { id: 'try', kind: 'swap', text: `Load the milk ${where(site, a).replace('on ', 'onto ')}.`, msgs: [{ by: 'gus', text: `Load the milk ${where(site, a).replace('on ', 'onto ')}.`, marks: [] }, { by: 'gus', text: `No, wait! Put it ${where(site, b)}.`, marks: [where(site, b)] }], steps: [{ load: 'milk', goal: b }], free: true, marks: [], why: 'Gus changed his mind. The last message counts.' }; }
  const h = site.house, bed = h.rooms.findIndex((r) => r.owner), other = h.rooms.findIndex((r) => !r.owner), a = { rel: 'in', ref: null, ref2: null, room: other, at: other }, b = { rel: 'in', ref: null, ref2: null, room: bed, at: bed };
  if (level === 2) return { id: 'try', kind: 'then', text: `Take the plant to ${roomOf(h, other)}. Then take the lamp to ${roomOf(h, bed)}.`, steps: [{ load: 'plant', goal: a }, { load: 'lamp', goal: b }], marks: ['Then'], whyOrder: 'The plant first, please!' };
  return { id: 'try', kind: 'swap', text: `Take the plant to ${roomOf(h, other)}.`, msgs: [{ by: 'gus', text: `Take the plant to ${roomOf(h, other)}.`, marks: [] }, { by: 'gus', text: `No, wait! Put it in ${roomOf(h, bed)}.`, marks: [roomOf(h, bed)] }], steps: [{ load: 'plant', goal: b }], free: true, marks: [], why: 'Gus changed his mind. The last message counts.' };
}

// ---------------------------------------------------------------- right or wrong
/** The words of a level 2 order that light up after a mistake: the ones that say which load, where, or which one first. */
export function marksFor(site, o, what, load, gone = []) {
  if (o.kind === 'cat' && what !== 'load') return o.marks; const s = o.steps.find((q) => q.load === load); if (what === 'place' && s) { const w = where(site, s.goal); return [o.kind === 'both' ? (site.hard ? 'neither' : w.slice(3)) : o.text.includes(w) ? w : w.replace(/^(on|in) /, '')]; }
  return what === 'load' ? o.steps.filter((q) => !gone.includes(q.load)).map((q) => (o.cmp && o.cmp.load === q.load ? wordsOf(o.cmp) : nameOf(q.load))).filter((w) => o.text.includes(w)) : o.marks;
}
const wordsOf = (m) => ({ max: 'the heaviest thing', min: 'the lightest thing', mid: 'the thing that is', twice: 'twice as heavy' }[m.how]);
/** The load has come down on place i. done: how many steps of the order are finished (their loads: gone). Returns { ok, step, what, text }: what is
 *  'load', 'order' or 'place', and text is one line that names what decided it. */
export function judge(site, o, load, i, gone = []) {
  const left = o.steps.filter((s) => !gone.includes(s.load)), n = left.findIndex((s) => s.load === load);
  if (n < 0) return { ok: false, what: 'load', text: whyLoad(site, o, load) };
  if (n > 0 && !o.free) return { ok: false, what: 'order', text: o.whyOrder };
  const s = left[n], onCat = i === site.cat || (o.cat !== undefined && catIn(site, { ...s.goal, at: s.goal.at })); if (!onCat && fits(site, s.goal, load, i)) return { ok: true, step: s };
  return { ok: false, what: 'place', text: whyPlace(site, o, s, i) };
}
function whyLoad(site, o, load) {
  const c = o.cmp, kg = (l) => { const q = site.quay.find((z) => z.load === l); return q ? q.kg : 0; };
  if (c && c.load !== load) { const L = cap(nameOf(c.load)), v = is(c.load), w = c.kg && c.kg[c.load] !== undefined ? c.kg : null, k = (l) => (w ? w[l] : kg(l)); if (o.steps.some((s) => s.load === c.load) && !(o.steps.length > 1 && !k(c.load))) return c.how === 'max' ? `The ${L.toLowerCase()} ${v} the heaviest: ${k(c.load)} kg.` : c.how === 'min' ? `The ${L.toLowerCase()} ${v} the lightest: ${k(c.load)} kg.` : c.how === 'twice' ? `Twice ${k(c.of)} kg is ${k(c.load)} kg: the ${nameOf(c.load)}.` : `The ${nameOf(c.load)}: ${k(c.load)} kg, between ${k(c.lo)} and ${k(c.hi)}.`; }
  if (o.msgs) return o.swap ? o.swap : `Gus asked for the ${nameOf(o.steps[0].load)}, not the ${nameOf(load)}.`;
  const [a, b, d] = o.steps; if (d) return `The order says the ${nameOf(o.named[0])}, the ${nameOf(o.named[1])} and the ${nameOf(o.named[2])}, not the ${nameOf(load)}.`; return b ? `The order says the ${nameOf(a.load)} and the ${nameOf(b.load)}, not the ${nameOf(load)}.` : `The order says the ${nameOf(a.load)}, not the ${nameOf(load)}.`;
}
function whyPlace(site, o, s, i) {
  if (o.msgs) { const old = o.old && fits(site, o.old.goal, o.old.load, i); return old && o.msgs.some((m) => m.by === 'polly') ? `That was Polly the parrot! ${o.why}` : o.why; }
  const go = infoOf(s.load).many ? 'go' : 'goes'; if (o.cat !== undefined) return o.here ? (i === o.cat || catIn(site, o.g1) ? `The cat is asleep there! The ${nameOf(s.load)} ${go} ${where(site, o.g2)}.` : `The cat is asleep ${where(site, o.g1)}, so use ${site.hard ? BOATS[o.g2.boat] : where(site, o.g2).replace(/^on /, '')}.`) : `The cat isn't ${where(site, o.g1)}, so the ${nameOf(s.load)} ${go} there.`;
  if (!site.hard) return houseWhy(site.house, { ...s.goal, load: s.load, room: s.goal.room, accept: accepts(site, s.goal, s.load) }, i);
  if (o.no) return `Neither of them can go on ${BOATS[site.fleet.places[i].boat]}.`; const id = s.goal.boat, w = s.goal.words;
  return w ? (/leaves/.test(w) ? `${cap(BOATS[id])} leaves ${/first/.test(w) ? 'first' : 'last'}, at ${clock(boatOf(site, id).time)}.` : `${cap(w)} is ${BOATS[id]}.`) : `That was ${BOATS[site.fleet.places[i].boat]}, not ${BOATS[id]}.`;
}
/** Which site an order needs: a new one for the first try, then for the orders 1, 4 and 7; two: a house with two bedrooms. */
export const newAt = (k) => k <= 0 || k === 3 || k === 6;
export const MAKERS = { 2: { plan: PLAN2, order: order2 }, 3: { plan: PLAN3, order: order3 } };
/** One order for the site, with the weights of this moment kept for the reasons. */
export function makeOrder(level, site, plan, k, rnd = Math.random) { const o = MAKERS[level].order(site, plan, k, rnd); if (o && o.cmp) o.cmp.kg = Object.fromEntries(site.quay.filter((q) => q.load).map((q) => [q.load, q.kg])); return o; }
export const siteFor = (level, hard, plan, k, rnd) => refill(newSite(hard, rnd, level === 3 ? (plan.slice(Math.max(0, k), k + 3).some(needsTwo) ? 'desks' : rnd() < 0.5) : k >= 3 && rnd() < 0.7), rnd);

// ================================================================ levels 4 and 5: the whole plan is read first
/** Four jobs in a visit, two lights each: both when the work is right at the first look, one when it is right after one repair. */
export const JOBS = 4, LIGHTS = 8, GOAL = 6, ASKEW = 12, ASKEW_MOST = 3, OFF_MOST = 3;
/** More than the card can hold in big letters: about 50 letters stand in a row, seven rows on the card. */
const tooLong = (lines, most) => lines.reduce((a, l) => a + l.text.length, 0) > most || lines.reduce((a, l) => a + Math.ceil(l.text.length / 49), 0) > 7;
/** Every ordered choice of n of the numbers 0 to m - 1. */
const LISTS = new Map(), HIGH = new Map(), TRUE = new Map();
function lists(m, n) {
  const id = `${m}/${n}`; if (LISTS.has(id)) return LISTS.get(id); const out = [], go = (a) => { if (a.length === n) { out.push(a); return; } for (let i = 0; i < m; i++) if (!a.includes(i)) go([...a, i]); }; go([]); LISTS.set(id, out); return out;
}

/** The same lists as heights: at which height does each number stand (-1: not there)? Worked out once, because a new tower asks thousands of them. */
const heights = (order, m) => { const p = Array(m).fill(-1); for (let i = 0; i < order.length; i++) p[order[i]] = i; return p; };
const highs = (m, n) => { const id = `${m}/${n}`; if (!HIGH.has(id)) HIGH.set(id, lists(m, n).map((o) => heights(o, m))); return HIGH.get(id); };

// ---------------------------------------------------------------- level 4: the tower
export const COLOURS = ['red', 'blue', 'green', 'yellow', 'white', 'purple', 'orange'], MARKS = ['door', 'window', 'clock', 'star', 'heart', 'fish', 'bell', 'stripes'];
const NTH = { 2: 'second', 3: 'third' }, MANY = ['no', 'one', 'two', 'three', 'four', 'five'];
/** The name of a block: by its colour ('col') or by the thing on it ('mark'). */
export const blockName = (b, how) => (how === 'col' ? `the ${b.col} block` : b.mark === 'stripes' ? 'the striped block' : `the ${b.mark}`);
const inOn = (b, how) => (how === 'col' || b.mark === 'stripes' ? '' : /door|window|bell/.test(b.mark) ? 'in ' : 'on ');
/** Where a block stands, in words that need no other block. */
const spotOf = (p, n) => (p === 0 ? 'at the bottom' : p === n - 1 ? 'at the top' : n % 2 && p === (n - 1) / 2 ? 'in the middle' : p < n / 2 ? `${NTH[p + 1]} from the bottom` : `${NTH[n - p]} from the top`);
const only = (n) => (n === 1 ? 'There is only one block' : n ? `There are ${MANY[n]} blocks` : 'There is no block');
/** Every kind of line. ok(p, n, k): is it true of a tower? p: the heights of its blocks (0 is the ground, -1 is not in the tower), n: how many blocks, k: a
 *  number of the line. Loose words are true in the widest sense ("above" may be far above, "between" may be either way round). say(names, k): the
 *  sentence; hot: the words that decide it; now(names, p, n): what is true instead. abs: a place that needs no other block; loose: several places fit. */
const relNow = ([A, B], [a, b]) => (a < b ? `${cap(A)} is under ${B} now.` : `${cap(A)} is above ${B} now, but not just above it.`), underNow = ([A, B], [a, b]) => (a > b ? `${cap(A)} is above ${B} now.` : `${cap(A)} is under ${B} now, but not just under it.`), isNow = ([A], [a], n) => `${cap(A)} is ${spotOf(a, n)} now.`;
export const TOWER = {
  top: { q: 1, abs: 1, ok: ([a], n) => a === n - 1, say: ([A]) => `${A} is at the top.`, hot: ['at the top'], now: isNow },
  bottom: { q: 1, abs: 1, ok: ([a]) => a === 0, say: ([A]) => `${A} is at the bottom.`, hot: ['at the bottom'], now: isNow },
  mid: { q: 1, abs: 1, odd: 1, ok: ([a], n) => a === (n - 1) / 2, say: ([A]) => `${A} is in the middle of the tower.`, hot: ['in the middle'], now: isNow },
  nthTop: { q: 1, abs: 1, ks: [2, 3], ok: ([a], n, k) => a === n - k, say: ([A], k, on) => `${A} is ${on}the ${NTH[k]} block from the top.`, hot: ['second', 'third', 'from the top'], now: isNow },
  nthLow: { q: 1, abs: 1, ks: [2, 3], ok: ([a], n, k) => a === k - 1, say: ([A], k, on) => `${A} is ${on}the ${NTH[k]} block from the bottom.`, hot: ['second', 'third', 'from the bottom'], now: isNow },
  on: { q: 2, ok: ([a, b]) => a === b + 1, say: ([A, B]) => `${A} is just above ${B}.`, hot: ['just above'], now: relNow },
  under: { q: 2, ok: ([a, b]) => a === b - 1, say: ([A, B]) => `${A} is just under ${B}.`, hot: ['just under'], now: underNow },
  above: { q: 2, loose: 1, ok: ([a, b]) => a > b, say: ([A, B]) => `${A} is somewhere above ${B}.`, hot: ['somewhere above'], now: relNow },
  below: { q: 2, loose: 1, ok: ([a, b]) => a < b, say: ([A, B]) => `${A} is somewhere under ${B}.`, hot: ['somewhere under'], now: underNow },
  notTop: { band: 6, q: 1, loose: 1, ok: ([a], n) => a !== n - 1, say: ([A]) => `${A} is not at the top.`, hot: ['not at the top'], now: isNow },
  notLow: { band: 6, q: 1, loose: 1, ok: ([a]) => a !== 0, say: ([A]) => `${A} is not at the bottom.`, hot: ['not at the bottom'], now: isNow },
  topThen: { band: 6, q: 2, abs: 1, ok: ([a, b], n) => a === n - 1 && b === n - 2, say: ([A, B]) => `${A} is at the top, and ${B} is just under it.`, hot: ['at the top', 'just under it'], now: (N, p, n) => (p[0] !== n - 1 ? isNow(N, p, n) : underNow([N[1], N[0]], [p[1], p[0]])) },
  between: { q: 3, ok: ([a, b, c]) => (a > b && a < c) || (a > c && a < b), tight: ([a, b, c]) => Math.abs(a - b) === 1 && Math.abs(a - c) === 1, say: ([A, B, C]) => `${A} is between ${B} and ${C}.`, hot: ['between'], now: ([A], [a, b]) => `${cap(A)} is ${a > b ? 'above' : 'under'} both of them now.` },
  gap: { q: 2, ks: [1, 2], ok: ([a, b], n, k) => Math.abs(a - b) === k + 1, say: ([A, B], k) => `${k === 1 ? 'There is one block' : 'There are two blocks'} between ${A} and ${B}.`, hot: ['one block between', 'two blocks between'], now: ([A, B], [a, b]) => `${only(Math.abs(a - b) - 1)} between ${A} and ${B} now.` },
  notTopAbove: { band: 8, q: 2, loose: 1, ok: ([a, b], n) => a > b && a !== n - 1, tight: ([a, b]) => a > b, say: ([A, B]) => `${A} is somewhere above ${B}, but it isn't at the top.`, hot: ['somewhere above', "isn't at the top"], now: (N, p, n) => (p[0] < p[1] ? relNow(N, p) : isNow(N, p, n)) },
  within: { band: 8, q: 3, loose: 1, ok: ([a, b, c]) => a > b && a < c, say: ([A, B, C]) => `${A} is higher than ${B} but lower than ${C}.`, hot: ['higher than', 'lower than'], now: ([A, B, C], [a, b, c]) => (a < b ? `${cap(A)} is lower than ${B} now.` : `${cap(A)} is higher than ${C} now.`) },
  norLow: { band: 8, q: 2, loose: 1, ok: ([a, b]) => a !== 0 && b !== 0, say: ([A, B]) => `Neither ${A} nor ${B} is at the bottom.`, hot: ['Neither', 'at the bottom'], now: (N, p, n) => (p[0] === 0 ? isNow(N, p, n) : isNow([N[1]], [p[1]], n)) },
  norTop: { band: 8, q: 2, loose: 1, ok: ([a, b], n) => a !== n - 1 && b !== n - 1, say: ([A, B]) => `Neither ${A} nor ${B} is at the top.`, hot: ['Neither', 'at the top'], now: (N, p, n) => (p[0] === n - 1 ? isNow(N, p, n) : isNow([N[1]], [p[1]], n)) },
  orTop: { band: 8, q: 2, loose: 1, ok: ([a, b], n) => a === n - 1 || b === n - 1, say: ([A, B]) => `Either ${A} or ${B} is at the top.`, hot: ['Either', 'at the top'], now: ([A, B]) => `Neither ${A} nor ${B} is at the top now.` },
  orLow: { band: 8, q: 2, loose: 1, ok: ([a, b]) => a === 0 || b === 0, say: ([A, B]) => `Either ${A} or ${B} is at the bottom.`, hot: ['Either', 'at the bottom'], now: ([A, B]) => `Neither ${A} nor ${B} is at the bottom now.` },
  lastBut: { band: 8, q: 2, abs: 1, ok: ([a, b], n) => a === n - 2 && b === n - 1, say: ([A, B]) => `The only block above ${A} is ${B}.`.replace(' is the door', ' has the door').replace(/ is the (window|clock|star|heart|fish|bell)\.$/, ' is the one with the $1.').replace(' has the door.', ' is the one with the door.'), hot: ['The only block above'], now: (N, p, n) => (p[0] === n - 1 ? isNow(N, p, n) : `${cap(only(n - 1 - p[0]).replace(' only', ''))} above ${N[0]} now.`.replace('There is one block above', 'There is another block above')) },
  notHigh: { band: 8, q: 2, loose: 1, ok: ([a, b]) => a < b, say: ([A, B]) => `${A} is not as high as ${B}.`, hot: ['not as high as'], now: underNow },
  last: { band: 8, q: 1, abs: 1, ok: ([a], n) => a === n - 1, say: ([A]) => `${A} goes on last.`, hot: ['last'], now: ([A]) => `${cap(A)} is under another block now.` },
  before: { band: 8, q: 2, loose: 1, ok: ([a, b]) => a < b, say: ([A, B]) => `${A} must go on before ${B}.`, hot: ['before'], now: ([A, B]) => `${cap(B)} is under ${A} now, so it went on first.` },
  notFirst: { band: 8, q: 1, loose: 1, ok: ([a]) => a !== 0, say: ([A]) => `Don't start with ${A}.`, hot: ["Don't start"], now: isNow },
  touch: { band: 8, q: 3, ok: ([a, b, c]) => Math.abs(a - b) === 1 && Math.abs(a - c) === 1, say: ([A, B, C]) => `${A} touches both ${B} and ${C}.`, hot: ['touches both'], now: ([A, B, C], [a, b]) => `${cap(A)} doesn't touch ${Math.abs(a - b) === 1 ? C : B} now.` },
  noTouch: { q: 2, loose: 1, ok: ([a, b]) => Math.abs(a - b) !== 1, say: ([A, B]) => `${A} doesn't touch ${B}.`, hot: ["doesn't touch"], now: ([A, B]) => `${cap(A)} touches ${B} now.` },
  out: { q: 1, ok: ([a]) => a < 0, say: ([A], k) => [`Don't use ${A}.`, `Leave ${A} on the quay.`, `Use all the blocks except ${A}.`, `You won't need ${A}.`][k], hot: ["Don't use", 'Leave', 'except', "won't need"], now: ([A]) => `${cap(A)} is in your tower now.` },
};
const TOWERS = { 6: [{ n: 4, max: 3 }, { n: 4, extra: true, max: 4 }, { n: 5, max: 4, old: true }, { n: 6, extra: true, max: 5 }], 8: [{ n: 4, max: 3 }, { n: 4, extra: true, max: 4, mix: true }, { n: 5, max: 4, old: true, mix: true }, { n: 6, extra: true, max: 5, mix: true }] };
/** One tower: { blocks, n, order: the only right tower from the ground up, lines, start: the blocks that stand there already }. */
export function newTower(hard, k, rnd = Math.random, tall = 238) {
  const cfg = TOWERS[hard ? 8 : 6][k], m = cfg.n + (cfg.extra ? 1 : 0), all = highs(m, cfg.n), every = all.map((_, i) => i), kinds = Object.keys(TOWER).filter((q) => { const T = TOWER[q]; return q !== 'out' && (!T.band || T.band === (hard ? 8 : 6)) && (!T.odd || cfg.n % 2) && (k || hard || q !== 'noTouch'); });
  // the right tower is always 0 1 2 … from the ground up: colours and marks are dealt out by chance, and the quay shows the blocks in another order
  const T = Array.from({ length: cfg.n }, (_, i) => i), at = heights(T, m), bits = (l) => { const id = `${m}/${cfg.n}/${l.kind}/${l.ids}/${l.k}`; if (!TRUE.has(id)) TRUE.set(id, Uint8Array.from(all, (o) => (lineOk(l, o, cfg.n) ? 1 : 0))); return TRUE.get(id); };
  for (let go = 0; go < 60000; go++) {
    const cols = shuffle(COLOURS, rnd), marks = shuffle(MARKS, rnd), how = Array.from({ length: m }, (_, i) => (marks[i] !== 'stripes' && rnd() < 0.42 ? 'col' : 'mark')), blocks = Array.from({ length: m }, (_, i) => ({ id: i, col: cols[i], mark: marks[i] })), lines = []; let left = every, abs = 0, loose = 0;
    const add = (kind, ids, x) => { const L = { kind, ids, k: x, how: ids.map((i) => (cfg.mix && marks[i] !== 'stripes' && rnd() < 0.4 ? (how[i] === 'col' ? 'mark' : 'col') : how[i])) }; lines.push(L); const B = bits(L); left = left.filter((i) => B[i]); };
    if (cfg.extra) add('out', [cfg.n], Math.floor(rnd() * 2) + (hard ? 2 : 0));
    for (let i = 0; i < 60 && left.length > 1 && lines.length < cfg.max + (cfg.extra ? 1 : 0); i++) {
      const kind = pick(kinds, rnd), Q = TOWER[kind], ids = shuffle(T, rnd).slice(0, Q.q), x = Q.ks ? pick(Q.ks, rnd) : 0, p = ids.map((id) => at[id]);
      if (lines.some((l) => l.kind === kind) || (Q.abs && abs > (k ? 0 : 1)) || (Q.loose && loose > (hard ? 2 : 1)) || !Q.ok(p, cfg.n, x) || (Q.tight && !Q.tight(p))) continue; const n = left.length; const was = left; add(kind, ids, x); if (left.length === n) { lines.pop(); left = was; continue; } if (Q.abs) abs += 1; if (Q.loose) loose += 1;
    }
    if (left.length !== 1 || (k && !loose) || (hard && !lines.some((l) => TOWER[l.kind].band === 8)) || lines.filter((l) => l.kind !== 'out').length < (k ? 3 : 2)) continue;
    // whoever builds in the order of the text from the ground up must be wrong; the first block of the text is seldom the lowest one
    const mixed = shuffle(lines, rnd), told = [...new Set(mixed.flatMap((l) => (l.kind === 'out' ? [] : l.ids)))]; if (told.every((id, i) => id === T[i]) || (told[0] === T[0] && rnd() < 0.8)) continue;
    const ls = mixed.map((l) => ({ ...l, text: lineText(blocks, l), marks: hotIn(TOWER[l.kind].hot, lineText(blocks, l)) })); if (tooLong(ls, tall) || ls.some((l) => l.text.length > 78)) continue;
    // without the loose lines only a few towers may be left (the rest is thinking, not guessing in the dark), and no line may be there for nothing
    const most = (hard ? 30 : 12) * (go > 3000 ? 3 : 1), count = (use, stop) => { const B = use.map(bits); let c = 0; for (let i = 0; i < all.length; i++) { let ok = 1; for (const b of B) if (!b[i]) { ok = 0; break; } if (ok && ++c > stop) break; } return c; };
    if (count(lines.filter((l) => !TOWER[l.kind].loose), most) > most || lines.some((L) => count(lines.filter((l) => l !== L), 1) === 1)) continue;
    const job = { level: 4, k, id: `t_${k}`, n: cfg.n, blocks, order: T, lines: ls, start: [], old: !!cfg.old }; if (cfg.old) { const keep = T.slice(0, cfg.n - 3); let top = shuffle(T.slice(cfg.n - 3), rnd); while (top[0] === T[cfg.n - 3]) top = shuffle(top, rnd); job.start = [...keep, ...top]; } return job;
  }
  return null;
}
const lineOk = (l, at, n) => { const p = []; for (const id of l.ids) p.push(at[id]); if (l.kind === 'out') return p[0] < 0; for (const q of p) if (q < 0) return false; return TOWER[l.kind].ok(p, n, l.k); };
const namesOf = (blocks, l) => l.ids.map((id, i) => blockName(blocks[id], l.how[i])), hotIn = (hot, text) => hot.filter((w) => text.includes(w));
export const lineText = (blocks, l) => cap(TOWER[l.kind].say(namesOf(blocks, l), l.k, inOn(blocks[l.ids[0]], l.how[0])));
/** The first try: three blocks, two of them have a place. */
export function tryTower() {
  const blocks = [{ id: 0, col: 'red', mark: 'star' }, { id: 1, col: 'blue', mark: 'door' }, { id: 2, col: 'yellow', mark: 'window' }], line = (kind, ids) => { const l = { kind, ids, k: 0, how: ids.map(() => 'mark') }; return { ...l, text: lineText(blocks, l), marks: TOWER[kind].hot }; };
  return { level: 4, k: -1, id: 'try', n: 3, blocks, order: [1, 2, 0], lines: [line('top', [0]), line('on', [2, 1])], start: [], old: false };
}

// ---------------------------------------------------------------- level 5: the ship
/** The places from the back of the ship to the front: 0 1 2, the cabin, 3 4 5. */
export const PLACES = 6, ELLIE = 'ellie';
const kgs = (a, b) => Array.from({ length: (b - a) / 10 + 1 }, (_, i) => a + i * 10);
export const SHIP = {
  pig: { ...CARGO.pig, kg: kgs(40, 60), by: 'farmer', eats: 1 }, goat: { ...CARGO.goat, kg: kgs(30, 50), by: 'farmer', eats: 1 }, sheep: { ...FARM.sheep, kg: kgs(30, 60), by: 'farmer', eats: 1 }, ducks: { ...CARGO.ducks, many: true, kg: kgs(10, 20), by: 'farmer', eats: 1 }, hay: { ...CARGO.hay, kg: kgs(10, 40), by: 'farmer', food: 1 },
  milk: { ...CARGO.milk, kg: kgs(20, 40), by: 'miner' }, eggs: { ...CARGO.eggs, many: true, kg: kgs(10, 20), by: 'woman' }, fruit: { ...CARGO.fruit, kg: kgs(10, 30), by: 'amina', food: 1 }, cheese: { ...FARM.cheese, kg: kgs(10, 30), by: 'miner', food: 1 }, bread: { ...FARM.bread, kg: kgs(10, 20), by: 'baker', food: 1 }, melons: { ...FARM.melons, kg: kgs(20, 40), by: 'amina', food: 1 },
  armchair: { ...THINGS.armchair, kg: kgs(20, 40), by: 'grandma' }, bike: { ...THINGS.bike, w: 44, kg: kgs(10, 20), by: 'nam' }, clock: { ...THINGS.clock, kg: kgs(10, 20), by: 'grandpa' }, plant: { ...THINGS.plant, kg: kgs(10, 20), by: 'vy', food: 1 }, cake: { ...THINGS.cake, kg: kgs(10, 20), by: 'baker', food: 1 }, computer: { ...THINGS.computer, kg: kgs(10, 20), by: 'nam' },
  piano: { en: 'piano', w: 44, h: 42, kg: kgs(50, 90), by: 'queen' }, suitcase: { en: 'suitcase', w: 34, h: 30, kg: kgs(10, 30), by: 'explorer' }, ellie: { en: 'elephant', w: 50, h: 42 },
};
export const shipInfo = (l) => SHIP[l] || infoOf(l);
const the = (l) => (l === ELLIE ? 'Ellie' : `the ${SHIP[l].en}`), noun = (l) => SHIP[l].en, be = (l) => (SHIP[l].many ? 'are' : 'is'), pro = (l) => (SHIP[l].many ? 'them' : 'it');
export const endOf = (i) => (i < 3 ? 'back' : 'front');
const near = (i) => (i < 3 ? 2 - i : i - 3), beside = (a, b) => Math.abs(a - b) === 1 && endOf(a) === endOf(b), pairNow = (a, b, s) => `${cap(the(a))} and ${the(b)} are ${s} now.`, endNow = ([a], [p]) => `${cap(the(a))} ${be(a)} at the ${endOf(p)} now.`;
/** The wishes of the customers, as TOWER: ok(p, all) with the places of the named loads and of everything on board. say: one or more ways to say it. */
export const WISH = {
  front: { q: 1, ok: ([a]) => a > 2, 6: ([a]) => [`Put my ${noun(a)} at the front, please.`, `Don't put my ${noun(a)} at the back.`], 8: ([a]) => [`I'd rather have my ${noun(a)} at the front than at the back.`, `My ${noun(a)} can go anywhere except the back.`], hot: ['at the front', "Don't", 'rather', 'except'], now: endNow },
  back: { q: 1, ok: ([a]) => a < 3, 6: ([a]) => [`Put my ${noun(a)} at the back, please.`, `Don't put my ${noun(a)} at the front.`], 8: ([a]) => [`I'd rather have my ${noun(a)} at the back than at the front.`, `My ${noun(a)} can go anywhere except the front.`], hot: ['at the back', "Don't", 'rather', 'except'], now: endNow },
  tip: { band: 6, q: 1, ok: ([a]) => a === 5, 6: ([a]) => [`My ${noun(a)} must be at the very front.`], hot: ['very front'], now: ([a]) => `${cap(the(a))} ${SHIP[a].many ? "aren't" : "isn't"} at the very front yet.` },
  tail: { band: 6, q: 1, ok: ([a]) => a === 0, 6: ([a]) => [`My ${noun(a)} must be at the very back.`], hot: ['very back'], now: ([a]) => `${cap(the(a))} ${SHIP[a].many ? "aren't" : "isn't"} at the very back yet.` },
  cabin: { q: 1, ok: ([a]) => near(a) === 0, 6: ([a]) => [`Put my ${noun(a)} next to the cabin, please.`], 8: ([a]) => [`My ${noun(a)} can't travel unless ${SHIP[a].many ? 'they are' : 'it is'} next to the cabin.`], hot: ['next to the cabin', 'unless'], now: ([a]) => `${cap(the(a))} ${SHIP[a].many ? "aren't" : "isn't"} next to the cabin yet.` },
  noCabin: { band: 6, q: 1, ok: ([a]) => near(a) > 0, 6: ([a]) => [`Don't put my ${noun(a)} next to the cabin.`], hot: ["Don't", 'next to the cabin'], now: ([a]) => `${cap(the(a))} ${be(a)} next to the cabin now.` },
  next: { q: 2, ok: ([a, b]) => beside(a, b), 6: ([a, b]) => [`My ${noun(a)} must be next to ${the(b)}.`], 8: ([a, b]) => [`I'll only be happy if my ${noun(a)} ${be(a)} next to ${the(b)}.`], hot: ['next to', 'only be happy'], now: ([a, b]) => `${cap(the(a))} and ${the(b)} aren't next to each other yet.` },
  notNext: { q: 2, ok: ([a, b]) => !beside(a, b), 6: ([a, b]) => [`My ${noun(a)} must not be next to ${the(b)}.`], 8: ([a, b]) => [SHIP[a].food && SHIP[b].eats ? `My ${noun(a)} would disappear if ${the(b)} stood next to ${pro(a)}.` : `I would be sad if my ${noun(a)} stood next to ${the(b)}.`], hot: ['must not', 'next to', 'would be sad if', 'would disappear if'], now: ([a, b]) => pairNow(a, b, 'next to each other') },
  same: { q: 2, ok: ([a, b]) => endOf(a) === endOf(b), 6: ([a, b]) => [`${cap(the(a))} and ${the(b)} must be at the same end.`], 8: ([a, b]) => [`Wherever you put ${the(a)}, ${the(b)} must be at the same end.`], hot: ['the same end', 'Wherever'], now: ([a, b]) => pairNow(a, b, 'at different ends') },
  apart: { q: 2, ok: ([a, b]) => endOf(a) !== endOf(b), 6: ([a, b]) => [`${cap(the(a))} and ${the(b)} can't be at the same end.`], 8: ([a, b]) => [`If ${the(a)} ${be(a)} at the front, ${the(b)} must be at the back, and the other way round.`, `${cap(the(a))} and ${the(b)} must travel at different ends.`], hot: ["can't be", 'the other way round', 'different ends'], now: ([a, b]) => pairNow(a, b, 'at the same end') },
  norCabin: { band: 8, q: 2, ok: ([a, b]) => near(a) > 0 && near(b) > 0, 8: ([a, b]) => [`Neither ${the(a)} nor ${the(b)} can be next to the cabin.`], hot: ['Neither', 'next to the cabin'], now: ([a, b], [p]) => `${cap(the(near(p) ? b : a))} ${be(near(p) ? b : a)} next to the cabin now.` },
  nearer: { band: 8, q: 2, ok: ([a, b]) => near(a) < near(b), 8: ([a, b]) => [`My ${noun(a)} must be nearer the cabin than ${the(b)}.`], hot: ['nearer the cabin than'], now: ([a, b], [p, q]) => (near(p) === near(q) ? `${cap(the(a))} ${SHIP[a].many ? "aren't" : "isn't"} nearer the cabin than ${the(b)} yet.` : `${cap(the(b))} ${be(b)} nearer the cabin now.`) },
  open: { band: 8, q: 1, ok: ([a], all) => all.every((i) => i <= a), 8: ([a]) => [`Nothing can be nearer the front than my ${noun(a)}. ${SHIP[a].many ? 'They want' : 'It wants'} to see the sea!`.replace(/ (It wants|They want) to see the sea!$/, SHIP[a].eats ? ' $1 to see the sea!' : '')], hot: ['Nothing', 'nearer the front than'], now: ([a]) => `Something is nearer the front than ${the(a)} now.` },
};
/** What the customers of each grade ask for; the ends of the ship and the neighbours more often than the exact places. */
const WISHES = Object.fromEntries([6, 8].map((b) => [b, [...Object.keys(WISH).filter((q) => WISH[q][b]), 'front', 'back', 'same', 'apart', 'notNext', 'same', 'apart', 'notNext']]));
/** The weight of a load without a number on its tag: [kind, the loads, a number]; w: its weight from the others. */
export const HEAVY = {
  eq: { q: 1, w: ([b]) => b, say: (a, [b]) => `${cap(the(a))} ${be(a)} as heavy as ${the(b)}.` },
  sum: { q: 2, w: ([b, c]) => b + c, say: (a, [b, c]) => `${cap(the(a))} ${be(a)} as heavy as ${the(b)} and ${the(c)} together.` },
  more: { q: 1, d: 1, w: ([b], d) => b + d, say: (a, [b], d) => `${cap(the(a))} ${be(a)} ${d} kg heavier than ${the(b)}.` },
  less: { q: 1, d: 1, w: ([b], d) => b - d, say: (a, [b], d) => `${cap(the(a))} ${be(a)} ${d} kg lighter than ${the(b)}.` },
  twice: { band: 8, q: 1, w: ([b]) => b * 2, say: (a, [b]) => `${cap(the(a))} ${be(a)} twice as heavy as ${the(b)}.` },
  half: { band: 8, q: 1, w: ([b]) => b / 2, say: (a, [b]) => `${cap(the(b))} ${be(b)} twice as heavy as ${the(a)}.` },
  fewer: { band: 8, q: 1, d: 1, w: ([b], d) => b - d, say: (a, [b], d) => `${cap(the(a))} ${SHIP[a].many ? 'weigh' : 'weighs'} ${d} kg less than ${the(b)}.` },
};
const HEAVY_HOT = ['as heavy as', 'together', 'heavier than', 'lighter than', 'twice', 'less than'];
const SHIPS = { 6: [{ n: 4, open: 0, wish: 2 }, { n: 5, open: 1, wish: 3 }, { n: 4, open: 0, wish: 3, ellie: true }, { n: 5, open: 2, wish: 3 }], 8: [{ n: 4, open: 1, wish: 2 }, { n: 5, open: 1, wish: 3 }, { n: 4, open: 0, wish: 3, ellie: true }, { n: 5, open: 2, wish: 3 }] };
/** places: what stands on each of the six places (null: nothing). */
const whereIs = (places) => { const p = {}; places.forEach((l, i) => { if (l) p[l] = i; }); return p; };
const wishOk = (w, at) => { const p = w.loads.map((l) => at[l]); return p.every((i) => i !== undefined) && WISH[w.kind].ok(p, Object.values(at)); };
/** [back, front] in kg. */
export const sums = (job, places) => places.reduce((s, l, i) => { if (l) s[i < 3 ? 0 : 1] += job.kg[l]; return s; }, [0, 0]);
/** Every right way to load the ship. wishes: other wishes than those of the job. */
export function answersOf(job, wishes = job.lines.filter((l) => l.wish)) {
  const free = Array.from({ length: PLACES }, (_, i) => i).filter((i) => !job.ellie || i !== job.ellie.at), all = [];
  for (const a of lists(free.length, job.loads.length)) { const places = Array(PLACES).fill(null); if (job.ellie) places[job.ellie.at] = ELLIE; a.forEach((f, i) => { places[free[f]] = job.loads[i]; }); const [b, f] = sums(job, places); if (b !== f) continue; const at = whereIs(places); if (wishes.every((w) => wishOk(w, at))) all.push(places); }
  return all;
}
/** One ship: { loads, kg, open: the loads without a number, ellie: { at }, lines, answers }. used: loads of the ships before. */
export function newShip(hard, k, rnd = Math.random, used = []) {
  const cfg = SHIPS[hard ? 8 : 6][k], band = hard ? 8 : 6, mine = (T) => Object.keys(T).filter((q) => !T[q].band || T[q].band === band);
  for (let go = 0; go < 60000; go++) {
    const fresh = shuffle(Object.keys(SHIP).filter((l) => l !== ELLIE && (go > 1500 || !used.slice(-9).includes(l))), rnd), loads = fresh.slice(0, cfg.n), kg = Object.fromEntries(loads.map((l) => [l, pick(SHIP[l].kg, rnd)])), job = { level: 5, k, id: `s_${k}`, loads, kg, open: [], ellie: cfg.ellie ? { at: rnd() < 0.5 ? pick([0, 1], rnd) : pick([4, 5], rnd) } : null, lines: [] }; let ok = true;
    const secret = [...(cfg.ellie ? [ELLIE] : []), ...shuffle(loads, rnd).slice(0, cfg.open)], ways = new Set();
    for (const a of secret) {
      const kind = pick(mine(HEAVY).filter((q) => !ways.has(q)), rnd), Q = HEAVY[kind], known = shuffle(loads.filter((l) => !secret.includes(l)), rnd).slice(0, Q.q), d = Q.d ? pick([10, 20, 30], rnd) : 0, w = Q.w(known.map((l) => kg[l]), d), range = a === ELLIE ? kgs(60, 120) : SHIP[a].kg; ways.add(kind);
      if (!range.includes(w)) { ok = false; break; } kg[a] = w; job.lines.push({ fact: true, kind, of: a, with: known, d, by: 'fisher', text: Q.say(a, known, d), marks: hotIn(HEAVY_HOT, Q.say(a, known, d)) });
    }
    if (!ok) continue; job.open = secret; const even = answersOf(job, []); if (even.length < 16) continue; const T = pick(even, rnd), at = whereIs(T), wishes = []; let left = even;
    for (let i = 0; i < 40 && wishes.length < cfg.wish; i++) {
      const kind = pick(WISHES[band], rnd), Q = WISH[kind], ls = shuffle([...loads, ...(cfg.ellie && Q.q > 1 && /ext|apart/.test(kind) ? [ELLIE] : [])], rnd).slice(0, Q.q); if (ls[0] === ELLIE || (/tip|tail/.test(kind) && wishes.some((w) => /tip|tail/.test(w.kind))) || (/^(open|tip|tail)$/.test(kind) && rnd() < 0.55) || wishes.some((w) => w.kind === kind || (w.loads.length === ls.length && ls.every((l) => w.loads.includes(l))))) continue; const w = { wish: true, kind, loads: ls, by: SHIP[ls[0]].by }; if (!wishOk(w, at)) continue;
      const now = left.filter((p) => wishOk(w, whereIs(p))); if (now.length > left.length * 0.67) continue; left = now; w.text = pick(Q[band](ls), rnd); w.marks = hotIn(Q.hot, w.text); wishes.push(w);
    }
    if (wishes.length < cfg.wish || !left.length || left.length > (k ? 4 : 5) || left.length > even.length * (go > 2500 ? 0.2 : k ? 0.06 : 0.1)) continue; if (wishes.some((w) => answersOf(job, wishes.filter((q) => q !== w)).length === left.length)) continue;
    job.lines = [...shuffle(wishes, rnd), ...job.lines]; if (tooLong(job.lines, 262)) continue; job.answers = left; return job;
  }
  return null;
}
/** The first try: two loads of the same weight, one of them has a place. */
export function tryShip() {
  const w = { wish: true, kind: 'front', loads: ['goat'], by: 'farmer', text: 'Put my goat at the front, please.', marks: ['at the front'] }, job = { level: 5, k: -1, id: 'try', loads: ['goat', 'milk'], kg: { goat: 40, milk: 40 }, open: [], ellie: null, lines: [w] }; job.answers = answersOf(job); return job;
}

// ---------------------------------------------------------------- both: is the work right?
export const newJob = (level, hard, k, rnd, used) => (k < 0 ? (level === 4 ? tryTower() : tryShip()) : level === 4 ? newTower(hard, k, rnd) : newShip(hard, k, rnd, used));
/** stand: the blocks from the ground up, or what stands on the six places. Returns { ok, line: the number of the first line that is not true (-1: the ship is
 *  not level), kind, text: what is true instead }. */
export function check(job, stand) {
  if (job.level === 4) { const at = heights(stand, job.blocks.length), i = job.lines.findIndex((l) => !lineOk(l, at, job.n)); if (i < 0) return { ok: true }; const l = job.lines[i], away = l.kind === 'out' ? -1 : l.ids.findIndex((id) => at[id] < 0); return { ok: false, line: i, kind: l.kind, text: away >= 0 ? `${cap(namesOf(job.blocks, l)[away])} is still on the quay.` : TOWER[l.kind].now(namesOf(job.blocks, l), l.ids.map((id) => at[id]), job.n) }; }
  const at = whereIs(stand), i = job.lines.findIndex((l) => l.wish && !wishOk(l, at)); if (i >= 0) { const l = job.lines[i]; return { ok: false, line: i, kind: l.kind, text: WISH[l.kind].now(l.loads, l.loads.map((q) => at[q])) }; }
  const [b, f] = sums(job, stand); return b === f ? { ok: true } : { ok: false, line: -1, kind: 'level', text: `The ${f > b ? 'front' : 'back'} is heavier: ${Math.max(b, f)} kg against ${Math.min(b, f)} kg.` };
}
/** The moves that mend the work, one after the other: { load, to: 'quay' or a place }. For a ship: to the right answer that is nearest to it now. */
export function mend(job, stand) {
  const out = []; if (job.level === 4) { let k = 0; while (k < stand.length && stand[k] === job.order[k]) k += 1; for (let i = stand.length - 1; i >= k; i--) out.push({ load: stand[i], to: 'quay' }); for (let i = k; i < job.n; i++) out.push({ load: job.order[i], to: i }); return out; }
  const best = job.answers.reduce((a, p) => { const n = p.filter((l, i) => l && stand[i] !== l).length; return !a || n < a.n ? { n, p } : a; }, null).p, now = [...stand], go = (load, to) => { const i = now.indexOf(load); if (i >= 0) now[i] = null; if (to !== 'quay') now[to] = load; out.push({ load, to }); };
  for (let i = 0; i < 20; i++) { const wrong = best.map((l, p) => ({ l, p })).filter((q) => q.l && now[q.p] !== q.l); if (!wrong.length) break; const free = wrong.find((q) => !now[q.p]); if (free) go(free.l, free.p); else go(now[wrong[0].p], 'quay'); } return out;
}

/** For tests/deep_print.mjs: the orders of one visit as { id, ask, answer }. */
export function sample(level, grade, rnd = Math.random) {
  if (level < 2) return []; if (level > 3) return sample2(level, grade >= 8, rnd); const hard = grade >= 8, plan = MAKERS[level].plan(hard, rnd), out = []; let site = null;
  for (let k = 0; k < TASKS; k++) {
    if (newAt(k)) site = siteFor(level, hard, plan, k, rnd); refill(site, rnd); let o = makeOrder(level, site, plan, k, rnd); while (!o) { site = siteFor(level, hard, plan, k, rnd); o = makeOrder(level, site, plan, k, rnd); }
    const scene = `Quay: ${site.quay.filter((q) => q.load).map((q) => nameOf(q.load) + (hard ? ` ${q.kg} kg` : '')).join(', ')}. ` + (hard ? `Boats from left to right: ${site.fleet.boats.map((b) => `${b.id} (length ${b.len}, leaves ${clock(b.time)})`).join(', ')}.` : `Rooms from left to right: ${site.house.rooms.map((r, i) => `${roomName(site.house, i)} [${site.house.slots.filter((s) => s.room === i).map((s) => (s.item ? nameOf(s.item) + (s.top ? ` with ${nameOf(s.top)} on it` : '') : 'free')).join(' | ')}]`).join(', ')}.`) + (o.cat !== undefined ? ` The cat lies down ${hard ? `on ${BOATS[site.fleet.places[o.cat].boat]}` : `on the ${nameOf(site.house.slots[o.cat].item)} in ${roomName(site.house, site.house.slots[o.cat].room)}`}.` : '');
    const ask = `${scene}\n     ${(o.msgs || [{ by: '', text: o.text }]).map((m) => (m.by ? `[${m.by}] ` : '') + m.text).join('\n     ')}`, answer = o.steps.map((s, i) => `${o.free ? '-' : i + 1} ${nameOf(s.load)} ${where(site, { ...s.goal, words: null })}`).join('; ') + (o.free && o.steps.length > 1 ? ' (any order)' : '');
    out.push({ id: o.id, ask, answer }); site.cat = null; for (const s of o.steps) { const a = accepts(site, s.goal, s.load).filter((i) => i !== o.cat); if (a.length) lay(site, s.load, a[Math.floor(rnd() * a.length)]); }
  }
  return out;
}
function sample2(level, hard, rnd) {
  const out = [], used = []; for (let k = 0; k < JOBS; k++) {
    const j = newJob(level, hard, k, rnd, used), text = j.lines.map((l) => `- ${l.text}`).join('\n     '); if (level === 5) used.push(...j.loads);
    out.push(level === 4 ? { id: j.id, ask: `Blocks on the quay: ${shuffle(j.blocks, rnd).map((b) => `${b.col} with ${b.mark === 'stripes' ? 'stripes' : `a ${b.mark}`}`).join(', ')}. The tower needs ${j.n} of them.${j.old ? ` Now, from the bottom to the top: ${j.start.map((i) => j.blocks[i].col).join(', ')}.` : ''}\n     ${text}`, answer: `from the bottom: ${j.order.map((i) => `${j.blocks[i].col} (${j.blocks[i].mark})`).join(', ')}` }
      : { id: j.id, ask: `Six places from the back to the front: 1 2 3 [cabin] 4 5 6. Loads: ${j.loads.map((l) => `${noun(l)} ${j.open.includes(l) ? '?' : j.kg[l]} kg`).join(', ')}.${j.ellie ? ` Ellie the elephant (? kg) sits on place ${j.ellie.at + 1} and stays there.` : ''} The back and the front must be equally heavy.\n     ${text}`, answer: j.answers.map((p) => p.map((l) => (l ? noun(l) : '-')).join(' ')).join('  OR  ') + `   (${j.open.map((l) => `${noun(l)} ${j.kg[l]} kg`).join(', ')})` });
  }
  return out;
}
