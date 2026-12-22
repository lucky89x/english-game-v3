// (22/12, turn 139) Quayside Crane, the harbour's own game: the pure rules and all the English. No DOM, so node can test it; ui/crane.js draws it.
// The scene is data (a house of slots, or a fleet of boats). An order is a small meaning (relation, furniture, room; or boat, amount, manner)
// and its sentence is written from that meaning. The order is kept only when the test of the meaning, run over every possible place, gives
// what was planned and leaves at least one place that fits half of the sentence.
export const CRANE_ROUNDS = 8;
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const an = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const stageOf = (k) => (k < 3 ? 0 : k < 6 ? 1 : 2);

// ---------------------------------------------------------------- the crane: a trolley on a rail and a load on a rope
export const CRANE_STEP = 1 / 120;
const GRAVITY = 720;
/** Rope length, how fast the swing dies, sideways push of a gust, for the three stages. */
export const ROPE = [{ rope: 40, damp: 2.3, wind: 0 }, { rope: 54, damp: 1.35, wind: 150 }, { rope: 68, damp: 1.0, wind: 170 }];
/** One fixed step. s: { x, v, a (angle), w (its speed) }; want: the wished speed, -1 to 1; o: { rope, damp, top, acc, brake, min, max }; push: the wind. */
export function craneStep(s, want, o, push = 0) {
  const goal = want * o.top, slower = goal * s.v < 0 || Math.abs(goal) < Math.abs(s.v), most = (slower ? o.brake : o.acc) * CRANE_STEP;
  const dv = Math.max(-most, Math.min(most, goal - s.v)); s.v += dv; s.x += s.v * CRANE_STEP;
  if (s.x < o.min) { s.x = o.min; s.v = 0; } if (s.x > o.max) { s.x = o.max; s.v = 0; }
  s.w += (-(GRAVITY / o.rope) * Math.sin(s.a) - o.damp * s.w - (dv / CRANE_STEP / o.rope) * Math.cos(s.a) + push / o.rope) * CRANE_STEP;
  s.a += s.w * CRANE_STEP; if (Math.abs(s.a) > 1.1) { s.a = Math.sign(s.a) * 1.1; s.w *= -0.3; }
}
/** How much the load swings, in degrees: the height the swing would reach if it were left alone. */
export const swingOf = (s, rope) => Math.hypot(s.a, s.w * Math.sqrt(rope / GRAVITY)) * 180 / Math.PI;

// ---------------------------------------------------------------- grades 6-7: the house
/** w, h: size in the picture; seat: height of the surface a small thing can stand on (none: nothing goes on it); small: fits on a surface; home: rooms where one expects it. */
export const THINGS = {
  cooker: { en: 'cooker', w: 44, h: 46 }, sink: { en: 'sink', w: 44, h: 46 }, table: { en: 'table', w: 58, h: 38, seat: 38 },
  sofa: { en: 'sofa', w: 78, h: 44, seat: 25 }, tv: { en: 'TV', w: 54, h: 58 }, chest: { en: 'chest of drawers', pl: 'chests of drawers', w: 50, h: 44, seat: 44 },
  bath: { en: 'bath', w: 80, h: 36 }, bed: { en: 'bed', w: 84, h: 46, seat: 29 }, desk: { en: 'desk', w: 58, h: 40, seat: 40 },
  fridge: { en: 'fridge', w: 40, h: 72, seat: 72, home: ['kitchen'] }, chair: { en: 'chair', w: 32, h: 50, seat: 25, home: ['kitchen', 'living', 'bedroom'] },
  armchair: { en: 'armchair', w: 46, h: 48, seat: 26, home: ['living', 'bedroom'] }, dishwasher: { en: 'dishwasher', w: 40, h: 44, seat: 44, home: ['kitchen'] },
  bookcase: { en: 'bookcase', w: 42, h: 70, seat: 70, home: ['living', 'bedroom'] }, bike: { en: 'bike', w: 48, h: 34, home: [] },
  lamp: { en: 'lamp', w: 26, h: 36, small: true, home: ['bedroom', 'living'] }, plant: { en: 'plant', w: 30, h: 38, small: true, home: ['living', 'kitchen'] },
  bowl: { en: 'bowl', w: 34, h: 22, small: true, home: ['kitchen'] }, clock: { en: 'clock', w: 28, h: 32, small: true, home: ['bedroom', 'living'] },
  computer: { en: 'computer', w: 38, h: 32, small: true, home: ['bedroom'] }, teddy: { en: 'teddy bear', w: 30, h: 34, small: true, home: ['bedroom'] },
  cat: { en: 'cat', w: 36, h: 30, small: true, home: ['living', 'bedroom'] }, cake: { en: 'cake', w: 32, h: 30, small: true, home: ['kitchen'] },
};
const POOL = ['fridge', 'chair', 'chair', 'armchair', 'dishwasher', 'bookcase', 'bike', 'lamp', 'lamp', 'plant', 'plant', 'bowl', 'clock', 'computer', 'teddy', 'cat', 'cake'];
/** The family. likes: what hangs in the bedroom, the only sign of whose room it is; sign: its words. */
export const FAMILY = {
  Grandma: { he: 'she', his: 'her', likes: 'wool', sign: 'a ball of wool', line: 'Grandma loves making scarves.' },
  Nam: { he: 'he', his: 'his', likes: 'football', sign: 'a football', line: 'Nam loves football.' },
  Vy: { he: 'she', his: 'her', likes: 'guitar', sign: 'a guitar', line: 'Vy loves music.' },
};
const name = (k) => THINGS[k].en, plural = (k) => THINGS[k].pl || name(k) + 's';
export const GAP = 48, HOUSE_X = 200, WALL = 8;
/** A new house: five rooms in a new order, two of them bedrooms of two different people. slots: from left to right, a piece of furniture or a gap. */
export function newHouse(rnd = Math.random) {
  const owners = shuffle(Object.keys(FAMILY), rnd).slice(0, 2), second = pick(['desk', 'chest', 'desk'], rnd);
  const inside = { kitchen: ['cooker', pick(['table', 'sink'], rnd)], living: ['sofa', 'tv'], bathroom: ['bath', 'sink'], bedroom0: ['bed', 'desk'], bedroom1: ['bed', second] };
  const house = { rooms: [], slots: [], owners, used: [] }; let x = HOUSE_X + WALL;
  for (const id of shuffle(Object.keys(inside), rnd)) {
    const kind = id.replace(/\d/, ''), owner = kind === 'bedroom' ? owners[+id.slice(-1)] : null, room = { id: kind, owner, x0: x }, r = house.rooms.length, row = [], first = rnd() < 0.5;
    for (const f of shuffle(inside[id], rnd)) row.push(...(first ? [null, f] : [f, null]));
    for (const item of row) { const w = item ? THINGS[item].w + 6 : GAP; house.slots.push({ i: house.slots.length, room: r, x: x + w / 2, w, item, top: null, own: !!item }); x += w; }
    room.x1 = x; x += WALL; house.rooms.push(room);
  }
  house.end = x; house.width = x + 50; return house;
}
/** Can this load stand here? 'floor', 'top' (on the furniture) or null. */
export function placeIn(s, load) { if (!s.item) return 'floor'; return THINGS[load].small && THINGS[s.item].seat && !s.top ? 'top' : null; }
export const placesFor = (house, load) => house.slots.filter((s) => placeIn(s, load));
/** The place nearest to where the load comes down: the slot it is over when that one is free, else the closest free one. */
export const nearestPlace = (house, load, x) => placesFor(house, load).reduce((b, s) => (b && Math.abs(b.x - x) <= Math.abs(s.x - x) ? b : s), null);
export function put(house, i, load) { const s = house.slots[i]; if (s.item) s.top = load; else s.item = load; }
const beside = (house, s) => [house.slots[s.i - 1], house.slots[s.i + 1]].filter((n) => n && n.room === s.room);
const count = (house, kind, room = null) => house.slots.filter((s) => room === null || s.room === room).reduce((n, s) => n + (s.item === kind) + (s.top === kind), 0);
export const roomName = (house, r) => { const o = house.rooms[r]; return o.owner ? `${o.owner}'s bedroom` : o.id === 'living' ? 'the living room' : `the ${o.id}`; };
/** Does this load at this slot do what the relation says? (The room is asked separately.) */
function relation(house, o, s) {
  const how = placeIn(s, o.load), by = beside(house, s).map((n) => n.item);
  if (!how) return false; if (o.rel === 'in') return true;
  if (o.rel === 'on') return how === 'top' && s.item === o.ref;
  if (o.rel === 'next') return how === 'floor' && by.includes(o.ref);
  return how === 'floor' && by.includes(o.ref) && by.includes(o.ref2);
}
export const houseFits = (house, o, i) => { const s = house.slots[i]; return relation(house, o, s) && (o.room === null || s.room === o.room); };
/** Half right: the right words in the wrong room, or the right furniture in the wrong way. */
function halfFits(house, o, i) {
  const s = house.slots[i]; if (!placeIn(s, o.load) || houseFits(house, o, i)) return false;
  if (o.rel === 'in') return !!(THINGS[o.load].home || []).includes(house.rooms[s.room].id) || (!!house.rooms[o.room].owner && !!house.rooms[s.room].owner);
  return relation(house, o, s) || s.item === o.ref || beside(house, s).some((n) => n.item === o.ref || (o.ref2 && n.item === o.ref2));
}
const where = (o, of = 'the') => (o.rel === 'on' ? `on ${of} ${name(o.ref)}` : o.rel === 'next' ? `next to ${of} ${name(o.ref)}` : o.rel === 'between' ? `between the ${name(o.ref)} and the ${name(o.ref2)}` : '');
/** The three kinds of the first stage, then two-sentence orders with 's and There is, then orders that ask for more thought. */
const HOUSE_KINDS = [['on', 'next', 'between', 'in'], ['whose', 'there', 'between', 'missing'], ['my', 'byroom', 'dont', 'my']];
const KIND_RELS = { on: ['on'], next: ['next'], between: ['between'], in: ['in'], whose: ['on', 'next'], there: ['on', 'next'], missing: ['on', 'next'], my: ['on', 'next', 'in'], byroom: ['on', 'next'], dont: ['on', 'next'] };
/** One try at an order of this kind with this load (when the first of two sentences names the room, the thing itself must stand in two rooms, or the first sentence could be skipped), for one free place; null when the sentence would not be natural, true or clear. */
function tryOrder(house, kind, load, s, rel, rnd) {
  const r = s.room, room = house.rooms[r], who = room.owner, near = beside(house, s).map((n) => n.item).filter((k) => k && !THINGS[k].small);
  const o = { kind, load, rel, ref: null, ref2: null, room: null, by: pick(['Mum', 'Dad'], rnd) };
  if (rel === 'on') { if (placeIn(s, load) !== 'top') return null; o.ref = s.item; }
  else if (rel === 'next') { if (placeIn(s, load) !== 'floor' || !near.length) return null; o.ref = pick(near, rnd); }
  else if (rel === 'between') { if (placeIn(s, load) !== 'floor' || near.length < 2 || near[0] === near[1]) return null; [o.ref, o.ref2] = shuffle(near, rnd); }
  if (o.ref === load || o.ref2 === load) return null;
  // a thing on top of a neighbour of the bed is "next to the bed" too: such an order would have two right answers
  if (rel === 'next' && THINGS[load].small && house.slots.some((q) => q.room === r && q.item !== o.ref && placeIn(q, load) === 'top' && beside(house, q).some((n) => n.item === o.ref))) return null;
  const L = name(load), one = o.ref && count(house, o.ref, r) === 1 && (!o.ref2 || count(house, o.ref2, r) === 1); if (o.ref && !one) return null;
  const alone = o.ref && count(house, o.ref) === 1, inRoom = `in ${roomName(house, r)}`;
  if (kind === 'on' || kind === 'next' || kind === 'between') {
    const clear = alone || (o.ref2 && count(house, o.ref2) === 1), say = !clear || rnd() < 0.35; if (say) o.room = r; o.text = `Put the ${L} ${where(o)}${say ? ' ' + inRoom : ''}.`;
  } else if (kind === 'in') { if ((THINGS[load].home || []).includes(room.id) && !who) return null; o.room = r; o.text = `Put the ${L} ${inRoom}.`; }
  else if (kind === 'whose') {      // the owner by name, or only by the picture on the wall
    if (!who || count(house, o.ref) < 2) return null; o.room = r; o.sign = rnd() < 0.5;
    o.text = o.sign ? `One bedroom has a picture of ${FAMILY[who].sign}. Put the ${L} ${where(o)} in that room.` : `Put the ${L} ${where(o, who + "'s")}.`;
  }
  else if (kind === 'there') { if (count(house, o.ref) < 2) return null; o.room = r; o.text = `There is ${an(name(o.ref))} ${inRoom}. Put the ${L} ${rel === 'on' ? 'on it' : 'next to it'}.`; }
  else if (kind === 'missing') { if (count(house, load, r) || (count(house, o.ref) < 2 && rnd() < 0.85)) return null; o.room = r; const her = who && rnd() < 0.6 ? FAMILY[who].his : 'the'; o.text = `${rnd() < 0.5 ? `There isn't ${an(L)}` : `There aren't any ${plural(load)}`} ${inRoom}. Put this one ${where(o, her)}.`; }
  else if (kind === 'my') { if (!who) return null; o.room = r; o.by = who; o.text = rel === 'in' ? `Put the ${L} in my bedroom, please.` : `Put the ${L} ${where(o, 'my')}, please.`; }
  else if (kind === 'byroom') {
    if (!who || count(house, o.ref) < 2) return null; const rooms = house.rooms, other = rooms.findIndex((q, i) => q.owner && i !== r), mate = [r - 1, r + 1].filter((i) => rooms[i] && !rooms[i].owner && Math.abs(i - other) !== 1); if (!mate.length) return null;
    o.room = r; o.text = `${who}'s bedroom is next to ${roomName(house, pick(mate, rnd))}. Put the ${L} ${where(o, FAMILY[who].his)}.`;
  } else if (kind === 'dont') {
    const trap = { ...o, rel: rel === 'on' ? 'next' : 'on', room: r }; if (!house.slots.some((q) => houseFits(house, trap, q.i))) return null;
    o.room = r; const mine = who ? who + "'s" : 'the'; if (!who && !alone) return null; o.text = `Don't put the ${L} ${where(trap, mine)}. Put it ${where(o)}.`;
  }
  const free = placesFor(house, load); o.accept = free.filter((q) => houseFits(house, o, q.i)).map((q) => q.i); o.half = free.filter((q) => halfFits(house, o, q.i)).map((q) => q.i);
  const most = rel === 'in' ? 4 : rel === 'next' ? 2 : 1;
  return o.accept.includes(s.i) && o.accept.length <= most && o.half.length && free.length >= o.accept.length * 3 ? o : null;
}
/** The next order for this house. kind: from the plan; another kind of the same stage stands in when the house has no place for it. */
export function houseOrder(house, kind, k, rnd = Math.random) {
  const left = [...POOL]; for (const u of house.used) left.splice(left.indexOf(u), 1);
  // two of one thing in a room give the family a "There are two …" at the end: first a load of which there are two, later its twin beside it
  const double = (l) => POOL.indexOf(l) !== POOL.lastIndexOf(l), twins = house.used.filter((u) => double(u) && left.includes(u)), paired = house.rooms.some((q, r) => POOL.some((l) => count(house, l, r) > 1));
  for (const want of [kind, ...HOUSE_KINDS[stageOf(k)], 'next', 'on', 'in']) for (let n = 0; n < 80; n++) {
    const rel = pick(KIND_RELS[want], rnd), can = left.filter((l) => rel !== 'on' || THINGS[l].small), twin = !paired && k > 2 && n < 40 ? twins.filter((l) => can.includes(l)) : [], first = !twins.length && k < 4 && n < 12 ? can.filter(double) : [];
    const load = pick(twin.length ? twin : first.length ? first : can, rnd), s = pick(placesFor(house, load).filter((q) => !twin.length || count(house, load, q.room)), rnd); if (!s) continue;
    const usual = (THINGS[load].home || []).includes(house.rooms[s.room].id); if (usual && rnd() < 0.6) continue;
    const o = tryOrder(house, want, load, s, rel, rnd); if (o) { o.why = houseWhy; return o; }
  }
  return null;
}
/** One short line after a mistake: what was different. i: where the load came down (null: the time was up). */
export function houseWhy(house, o, i) {
  const goes = o.rel === 'in' ? `It goes in ${roomName(house, o.room)}.` : `It goes ${where(o)}${o.room !== null ? ` in ${roomName(house, o.room)}` : ''}.`;
  if (i === null) return `Time is up! ${goes}`;
  const s = house.slots[i];
  if (o.sign && s.room !== o.room) return `The picture of ${FAMILY[house.rooms[o.room].owner].sign} is in ${roomName(house, o.room)}.`;
  if (o.room !== null && s.room !== o.room) return o.kind === 'my' ? `${o.by} said it, so "my" means ${o.by}'s.` : `That was ${roomName(house, s.room)}, not ${roomName(house, o.room)}.`;
  if (o.rel === 'on' && !s.item && beside(house, s).some((n) => n.item === o.ref)) return `"On" the ${name(o.ref)} means on top of it.`;
  if (o.rel === 'next' && s.item === o.ref) return `"Next to" the ${name(o.ref)} means at its side.`;
  if (o.rel === 'between' && beside(house, s).some((n) => n.item === o.ref || n.item === o.ref2)) return '"Between" means in the middle of the two things.';
  if (o.room === null) { const at = o.accept.length ? house.slots[o.accept[0]].room : null; if (at !== null && at !== s.room) return `The ${name(o.ref)} is in ${roomName(house, at)}.`; }
  return goes;
}
/** What the family says about each load in each kind of room: kitchen, living room, bathroom, bedroom. */
const SAYS = {
  fridge: ['Great! Now our food stays cold.', 'Cold drinks in the living room? Perfect!', 'A cold drink in the bath? Great idea!', 'Ice cream in bed? I love it!'],
  chair: ['Good. Now I can sit down and eat.', 'One more seat for our friends!', 'I can sit here and brush my teeth!', 'Good. I can put my clothes on it.'],
  armchair: ['I can sit and smell the soup!', 'Ah, the best seat in the house!', 'I can sit and wait for my bath!', 'I can sit here and read.'],
  dishwasher: ['Hooray! No more dirty dishes!', 'I cannot hear the TV now!', 'Look! A bath for the dishes!', 'How can I sleep? It is so noisy!'],
  bookcase: ['I can read and cook!', 'So many books! I love it.', 'I can read in the bath!', 'One more story before I sleep!'],
  bike: ['Can I ride my bike to the table?', 'I can ride and watch TV!', 'I can wash my bike here!', 'I can ride my bike to bed!'],
  lamp: ['Now I can see my soup!', 'That is a warm light. Lovely!', 'Now I can see in the mirror!', 'Now I can read at night.'],
  plant: ['It is green and fresh. Lovely!', 'The living room looks lovely now.', 'This plant will get a lot of water!', 'Good morning, little plant!'],
  bowl: ['Good. Dinner is ready!', 'Noodles and a film? Great!', 'Noodles in the bathroom? Oh no!', 'Is that my breakfast?'],
  clock: ['Good. Dinner will never be late now!', 'Now we know the time. Thank you!', 'I must not stay in the bath too long!', 'Ring, ring! Time to get up!'],
  computer: ["Let's watch cooking videos!", 'We can all play games here!', 'A computer in the bathroom? Oh no!', 'Good. I can write emails here.'],
  teddy: ['The teddy bear is hungry!', 'The teddy bear likes TV!', 'The teddy bear wants a bath!', 'Sleep well, teddy bear!'],
  cat: ['The cat can smell the fish!', 'Miaow! The cat likes it here.', 'Cats do not like baths. Poor cat!', 'The cat wants to sleep here!'],
  cake: ['Is it ready? I am so hungry!', 'Cake and TV! What a nice evening!', 'Cake in the bathroom? Yum!', 'Cake for breakfast? Yes, please!'],
};
const THANKS = ['Thank you! It looks great there.', 'Well done! That is the right place.', 'Good job! It looks nice there.'];
/** What is said about a load in its right place. said: what this play has heard already; no line comes twice. */
export function reaction(house, load, i, rnd = Math.random, said = new Set()) {
  const line = SAYS[load][['kitchen', 'living', 'bathroom', 'bedroom'].indexOf(house.rooms[house.slots[i].room].id)], left = THANKS.filter((t) => !said.has(t)), text = said.has(line) ? pick(left.length ? left : THANKS, rnd) : line;
  said.add(text); return text;
}
/** Three true sentences about the finished house for the family's walk at the end: [{ text, slots }]. The child's own work comes first. */
export function houseFacts(house, rnd = Math.random) {
  const pairs = [], singles = [], mine = (s) => !s.own || !!s.top;
  house.rooms.forEach((room, r) => { for (const k of new Set(house.slots.filter((s) => s.room === r).flatMap((s) => [s.item, s.top]).filter(Boolean))) { const at = house.slots.filter((s) => s.room === r && (s.item === k || s.top === k)); if (at.length >= 2) pairs.push({ text: `There are ${NUMBER[at.length]} ${plural(k)} in ${roomName(house, r)}.`, slots: at.map((s) => s.i) }); } });
  for (const s of house.slots.filter(mine)) {
    const load = s.top || s.item, of = house.rooms[s.room].owner, tag = of ? ` in ${of}'s bedroom` : '', by = beside(house, s).filter((n) => n.item && n.own); if (count(house, load, s.room) > 1) continue;
    if (s.top && (count(house, s.item) === 1 || of) && count(house, s.item, s.room) === 1) singles.push({ text: `There is ${an(name(load))} on ${of ? of + "'s" : 'the'} ${name(s.item)}.`, slots: [s.i] });
    else if (!s.top && by.length === 2 && by[0].item !== by[1].item && rnd() < 0.7) singles.push({ text: `There is ${an(name(load))} between the ${name(by[0].item)} and the ${name(by[1].item)}${tag}.`, slots: [s.i] });
    else singles.push({ text: `There is ${an(name(load))} in ${roomName(house, s.room)}.`, slots: [s.i] });
  }
  if (!pairs.length) {      // no room has two of one thing: two in the whole house, the child's own work before the beds
    const two = (k) => ({ k, slots: house.slots.filter((s) => s.item === k || s.top === k).map((s) => s.i) }), all = [...new Set(house.used)].map(two).filter((q) => q.slots.length > 1), q = all.length ? pick(all, rnd) : two('bed');
    pairs.push({ text: `There are ${NUMBER[q.slots.length]} ${plural(q.k)} in our house.`, slots: q.slots });
  }
  return [...shuffle(pairs, rnd).slice(0, 2), ...shuffle(singles, rnd)].slice(0, 3);
}

// ---------------------------------------------------------------- grades 8-9: four boats at the canal landing
export const BOATS = { red: 'the red boat', blue: 'the blue boat', green: 'the green boat', ferry: 'the ferry' };
export const CARGO = { pig: { en: 'pig', w: 40, h: 26 }, ducks: { en: 'ducks', w: 40, h: 26 }, goat: { en: 'goat', w: 38, h: 32 }, hay: { en: 'hay', w: 38, h: 28 }, milk: { en: 'milk', w: 34, h: 30 }, eggs: { en: 'eggs', w: 34, h: 26 }, fruit: { en: 'fruit', w: 36, h: 28 } };
export const QUAY = 172, NET = 6;
/** The two drivers whose marks stand on the needle's scale: share of the top speed, and degrees of swing. */
export const DRIVERS = { Grandpa: { speed: 0.36, swing: 5 }, Dad: { speed: 0.72, swing: 11 } };
export const amount = (b) => b.piles.reduce((n, p) => n + p, 0), height = (b) => Math.max(...b.piles);
export const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
/** Four boats: no two of one length or one time. good: 'sack' (one heap) or 'crate' (piles: how high each is, so "as many" and "as high" are two things). */
export function newFleet(good, rnd = Math.random) {
  const lens = shuffle([130, 158, 186, 214], rnd), times = shuffle([390, 405, 420, 435, 450, 465, 480, 495, 510, 525], rnd), lots = shuffle(good === 'sack' ? pick([[1, 2, 4, 7], [1, 3, 5, 8], [2, 3, 5, 7], [1, 3, 4, 7]], rnd) : [1, 2, 3, 4], rnd), twin = rnd() < 0.5 ? 2 : 3;
  let x = QUAY + 22; const boats = shuffle(Object.keys(BOATS), rnd).map((id, i) => { const b = { id, len: lens[i], x0: x, x: x + lens[i] / 2, time: times[i], piles: good === 'crate' && lots[i] === twin ? [twin, twin] : [lots[i]], loads: [], loose: 0 }; x += lens[i] + 24; return b; });
  return { good, boats, width: x + 30 };
}
export const roomOn = (b) => b.loads.length < Math.max(1, Math.floor((b.len - 92) / 42));
const VALUE = { len: (b) => b.len, time: (b) => b.time, amount, height }, better = (op, a, b) => (op === 'more' ? a > b : op === 'less' ? a < b : a === b);
/** A clause: { attr, op, ref } with ref a boat id or 'others'. */
const clauseFits = (fleet, c, b) => fleet.boats.filter((o) => o !== b && (c.ref === 'others' || o.id === c.ref)).length > 0 && b.id !== c.ref && fleet.boats.every((o) => o === b || (c.ref !== 'others' && o.id !== c.ref) || better(c.op, VALUE[c.attr](b), VALUE[c.attr](o)));
const refName = (c) => (c.ref === 'others' ? 'the others' : BOATS[c.ref]);
function clauseText(fleet, c) {
  const g = fleet.good + 's', R = refName(c);
  if (c.attr === 'len') return c.op === 'more' ? `is longer than ${R}` : c.not ? `is not as long as ${R}` : `is shorter than ${R}`;
  if (c.attr === 'time') return `leaves ${c.op === 'more' ? 'later' : 'earlier'} than ${R}`;
  return `has ${c.op === 'more' ? 'more' : 'fewer'} ${g} than ${R}`;
}
/** One boat that fits, said with one clause or two; null when the words would fit none or several. */
function boatWords(fleet, two, rnd, open, attrs = two ? ['len', 'time', 'amount'] : ['len', 'len', 'time']) {
  for (let n = 0; n < 60; n++) {
    const make = () => ({ attr: pick(attrs, rnd), op: pick(['more', 'less'], rnd), ref: pick([...Object.keys(BOATS), ...(two ? [] : ['others'])], rnd), not: rnd() < 0.5 }), cs = two ? [make(), make()] : [make()];
    if (two && (cs[0].attr === cs[1].attr || cs[0].ref === cs[1].ref)) continue;
    if (cs.some((c) => c.ref === 'others') && cs[0].not) cs[0].not = false;
    const fits = fleet.boats.filter((b) => cs.every((c) => clauseFits(fleet, c, b))); if (fits.length !== 1 || !open(fits[0])) continue;
    // with two clauses each one alone must leave another boat open, so both have to be read
    if (two && cs.some((c) => fleet.boats.filter((b) => clauseFits(fleet, c, b)).length < 2)) continue;
    return { boat: fits[0].id, cs, words: `the boat that ${cs.map((c) => clauseText(fleet, c)).join(' and ')}` };
  }
  return null;
}
const FLEET_KINDS = [['choice', 'same', 'between'], ['speed', 'choice', 'high'], ['manner', 'twice']];
/** Which goods a stage needs: height is asked of crates. */
export const goodFor = (kinds, rnd = Math.random) => (kinds.includes('high') ? 'crate' : kinds.includes('twice') ? 'sack' : pick(['sack', 'crate'], rnd));
function countOrder(fleet, kind, rnd) {
  const g = fleet.good + 's';
  for (let n = 0; n < 200; n++) {
    const [t, a, b] = shuffle(fleet.boats, rnd), wide = (p, q) => Math.max(p.x0 + p.len, q.x0 + q.len) - Math.min(p.x0, q.x0) > 540, T = BOATS[t.id], A = BOATS[a.id], B = BOATS[b.id], o = { kind, boat: t.id, count: true, from: amount(t) }; if (t.piles.length > 1) continue;
    if (n < 160 && wide(t, a)) continue;      // close together, so both heaps can be counted in one picture
    if (kind === 'same') { o.needs = [{ attr: 'amount', op: 'same', ref: a.id }]; o.text = `Load ${g} onto ${T} until it has as many ${g} as ${A}.`; }
    else if (kind === 'between') { if (amount(b) - amount(a) < 2 || (n < 160 && wide(t, b))) continue; o.needs = [{ attr: 'amount', op: 'more', ref: a.id }, { attr: 'amount', op: 'less', ref: b.id }]; o.text = rnd() < 0.5 ? `${cap(T)} must have more ${g} than ${A}, but fewer than ${B}.` : `Load ${g} onto ${T}. It needs more ${g} than ${A}, but not as many as ${B}.`; }
    else if (kind === 'twice') { if (amount(a) < 2) continue; o.needs = [{ attr: 'amount', op: 'same', ref: a.id, times: 2 }]; o.text = `Load ${g} onto ${T} until it has twice as many ${g} as ${A}.`; }
    else { if (fleet.good !== 'crate') return null; if (rnd() < 0.6 || height(b) - height(a) < 2) { o.needs = [{ attr: 'height', op: 'same', ref: a.id }]; o.text = `Stack crates on ${T} until they are as high as the crates on ${A}.`; } else { o.needs = [{ attr: 'height', op: 'more', ref: a.id }, { attr: 'height', op: 'less', ref: b.id }]; o.text = `Stack crates on ${T}. They must be higher than those on ${A}, but not as high as those on ${B}.`; } }
    o.accept = []; for (let k = 1; k <= NET; k++) if (countFits(fleet, o, k)) o.accept.push(k);
    if (!o.accept.length || o.accept.length > 2 || o.accept[0] < 2 || o.accept[o.accept.length - 1] > 5) continue;
    return o;
  }
  return null;
}
/** After k more sacks or crates (all on one heap, so the height grows by one each time), is every need met? */
export const countFits = (fleet, o, k) => { const t = fleet.boats.find((b) => b.id === o.boat); return o.needs.every((c) => better(c.op, o.from + k, VALUE[c.attr](fleet.boats.find((b) => b.id === c.ref)) * (c.times || 1))) && k > 0 && !!t; };
const MANNERS = [
  { how: 'speed', under: 'Grandpa', say: 'more slowly than Grandpa does' }, { how: 'speed', under: 'Dad', not: 'as fast as Dad does' }, { how: 'speed', over: 'Dad', say: 'faster than Dad does' },
  { how: 'speed', over: 'Grandpa', under: 'Dad', say: 'faster than Grandpa does, but more slowly than Dad does' },
  { how: 'swing', under: 'Dad', say: 'more gently than Dad does' }, { how: 'swing', under: 'Grandpa', say: 'more gently than Grandpa does' },
];
/** Did the driving fit? d: { over: { Grandpa, Dad } the load went faster than that driver for a moment, swing: degrees when it was let go }. */
export const mannerFits = (m, d) => (m.how === 'swing' ? d.swing < DRIVERS[m.under].swing : (!m.under || !d.over[m.under]) && (!m.over || d.over[m.over]));
/** The next order at the landing. An order about the driving names its boat or its length, never its leaving time: looking for the time spoils a slow trip. load: a cargo the play has not used yet. */
export function fleetOrder(fleet, kind, k, load, rnd = Math.random) {
  const L = CARGO[load].en, open = (b) => roomOn(b), late = stageOf(k) > 0;
  if (kind === 'choice') for (const two of late ? [true, false] : [false]) { const w = boatWords(fleet, two, rnd, open); if (w) return { kind, load, boat: w.boat, cs: w.cs, text: `Put the ${L} on ${w.words}.`, accept: [w.boat] }; }
  if (kind === 'speed' || kind === 'manner') {
    const ms = MANNERS.filter((m) => (kind === 'speed' ? m.how === 'speed' : true));
    for (let n = 0; n < 60; n++) {
      const m = pick(ms, rnd), w = late && kind === 'manner' ? boatWords(fleet, false, rnd, open, ['len']) : null, b = w ? fleet.boats.find((x) => x.id === w.boat) : pick(fleet.boats.filter(open), rnd);
      if (m.over && b === fleet.boats[0]) continue;      // too near to pick up speed on the way
      const to = w ? w.words : BOATS[b.id], it = L === 'ducks' || L === 'eggs' ? 'them' : 'it';
      const text = m.how === 'swing' ? (w ? `Put the ${L} on ${to}. Put ${it} down ${m.say}.` : `Put the ${L} down on ${to} ${m.say}.`) : m.not ? `${w ? 'Put' : 'Carry'} the ${L} ${w ? 'on' : 'to'} ${to}. Don't go ${m.not}.` : w ? `Put the ${L} on ${to}. Go ${m.say}.` : `Carry the ${L} to ${to} ${m.say}.`;
      return { kind, load, boat: b.id, cs: w ? w.cs : null, m, text, accept: [b.id] };
    }
  }
  return countOrder(fleet, kind, rnd) || countOrder(fleet, 'same', rnd) || countOrder(fleet, 'between', rnd) || fleetOrder(fleet, 'choice', 0, load, rnd);
}
/** out: { boat, n (sacks let go), over, swing }. */
export function fleetFits(fleet, o, out) { if (out.boat !== o.boat) return false; if (o.count) return countFits(fleet, o, out.n); return !o.m || mannerFits(o.m, out); }
/** A true sentence that compares two boats. */
function compare(fleet, attr, a, b, past = false) {
  const g = fleet.good + 's', A = cap(BOATS[a.id]), B = BOATS[b.id], x = VALUE[attr](a), y = VALUE[attr](b);
  if (attr === 'len') return `${A} is ${x > y ? 'longer' : 'shorter'} than ${B}.`;
  if (attr === 'time') return `${A} leaves ${x > y ? 'later' : 'earlier'} than ${B}.`;
  if (attr === 'height') return `${A}'s crates ${past ? 'were' : 'are'} ${x === y ? 'as high as' : x > y ? 'higher than' : 'lower than'} ${B}'s.`;
  const has = past ? 'had' : 'has'; return x === y ? `${A} ${has} as many ${g} as ${B}.` : `${A} ${has} ${x > y ? 'more' : 'fewer'} ${g} than ${B}.`;
}
/** Why it was wrong, as a true sentence about what is on the water now. For an order of amounts the sacks must already be on the boat. */
export function fleetWhy(fleet, o, out) {
  const at = (id) => fleet.boats.find((b) => b.id === id);
  if (!out) return o.count ? `Time is up! Look at ${BOATS[o.boat]}.` : `Time is up! It is ${BOATS[o.boat]}.${!o.m ? '' : o.m.how === 'swing' ? ` Be gentler than ${o.m.under}.` : ` Be ${[o.m.over && `faster than ${o.m.over}`, o.m.under && `slower than ${o.m.under}`].filter(Boolean).join(', but ')}.`}`;
  if (out.boat !== o.boat) {
    const bad = o.cs && o.cs.find((c) => !clauseFits(fleet, c, at(out.boat))); if (!bad) return `That was ${BOATS[out.boat]}, not ${BOATS[o.boat]}.`;
    if (bad.ref === out.boat) return compare(fleet, bad.attr, at(o.boat), at(out.boat));
    const ref = bad.ref === 'others' ? at(o.boat) : at(bad.ref); return compare(fleet, bad.attr, at(out.boat), ref);
  }
  if (o.count) {
    const c = o.needs.find((q) => !better(q.op, VALUE[q.attr](at(o.boat)), VALUE[q.attr](at(q.ref)) * (q.times || 1))); if (!c) return 'Well done!';
    if (c.times) return `Twice as many as ${NUMBER[amount(at(c.ref))]} is ${NUMBER[amount(at(c.ref)) * 2]}.`;
    return compare(fleet, c.attr, at(o.boat), at(c.ref), true);
  }
  if (o.m.how === 'swing') return `It was swinging too much. ${o.m.under} is gentler.`;
  return o.m.under && out.over[o.m.under] ? `Too fast! You went faster than ${o.m.under}.` : `Too slow! You went more slowly than ${o.m.over}.`;
}
/** After a right order: what the child has just made true, in the words of the order. */
export function fleetPraise(fleet, o) {
  const at = (id) => fleet.boats.find((b) => b.id === id), it = o.load === 'ducks' || o.load === 'eggs' ? 'them' : 'it', m = o.m;
  if (o.count) { const c = o.needs[0], n = amount(at(c.ref)); return c.times ? `Exactly right! Twice as many as ${NUMBER[n]} is ${NUMBER[n * 2]}.` : `Exactly right! ${compare(fleet, c.attr, at(o.boat), at(c.ref), false)}`; }
  if (m) return m.how === 'swing' ? `Well done! You put ${it} down more gently than ${m.under}.` : `Well done! You went ${[m.over && `faster than ${m.over}`, m.under && `more slowly than ${m.under}`].filter(Boolean).join(' but ')}.`;
  const c = o.cs[0]; return `Well done! ${compare(fleet, c.attr, at(o.boat), c.ref === 'others' ? fleet.boats.filter((b) => b.id !== o.boat).sort((a, b) => Math.abs(VALUE[c.attr](a) - VALUE[c.attr](at(o.boat))) - Math.abs(VALUE[c.attr](b) - VALUE[c.attr](at(o.boat))))[0] : at(c.ref))}`;
}
/** Which boats, and which quality, the picture should measure after a mistake. */
export const fleetShow = (o) => (o.count ? { attr: o.needs[0].attr, ids: [o.boat, ...o.needs.map((c) => c.ref)] } : o.cs ? { attr: o.cs[0].attr, ids: [o.boat, ...o.cs.map((c) => c.ref).filter((r) => r !== 'others')], also: o.cs[1] && o.cs[1].attr } : { attr: null, ids: [o.boat] });

// ---------------------------------------------------------------- the plan of a play
export function cranePlan(grade, rnd = Math.random) {
  if (grade >= 8) return [...FLEET_KINDS[0].slice(0, 1), ...shuffle(FLEET_KINDS[0].slice(1), rnd), ...shuffle(FLEET_KINDS[1], rnd), ...shuffle(FLEET_KINDS[2], rnd)];
  return [...shuffle(HOUSE_KINDS[0], rnd).slice(0, 3), ...shuffle(HOUSE_KINDS[1], rnd).slice(0, 3), ...shuffle([...new Set(HOUSE_KINDS[2])], rnd).slice(0, 2)];
}
/** A missed kind comes back once, as order 6 or order 8, at most twice in a play: the child practises it again and still meets the new kinds. */
export function comeBack(plan, k, kind, back = new Map()) {
  if ([...back.values()].includes(kind)) return -1; const later = plan.indexOf(kind, k + 1); if (later > k) { back.set(later, kind); return later; }
  for (const j of [5, 7]) if (j > k && j < plan.length && !back.has(j)) { plan[j] = kind; back.set(j, kind); return j; } return -1;
}
