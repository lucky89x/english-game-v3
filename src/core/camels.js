// (22/12, turn 139) Camels Can Read, the direction puzzle of the Golden Desert (Unit 4). Pure rules and all the English; the board is ui/camels.js.
// A town is a small grid of crossings. Camels walk in from their gates and obey the word signs that the child puts on the crossings.
// THE RULES OF THE ROAD (one meaning for each sentence, tested in tests/game_camels.test.mjs):
//   no sign and nothing to remember: the camel goes straight on;
//   "Turn left." / "Turn right.": obeyed at the crossing where the sign stands;
//   "Turn left at the well.": remembered until the crossing of the well (or obeyed at once when the sign stands there);
//   "Go straight on, then take the second turning on the left.": the crossing of the sign is not counted, the next one is the first;
//   "Go past the well. Take the first turning on the left.": the crossing after the well (or after the sign, when it stands there);
//   a camel remembers only the last sign it has read; left and right are the camel's own.
// The board shows the rules of the long signs before town 2 and town 3 (ui/camels.js, the walking demonstration).
export const TOWNS = 3, CAMELS = [2, 3, 4], TOTAL = 9;
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];      // headings: 0 up, 1 right, 2 down, 3 left on the screen
const pick = (a, rnd) => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
const mix = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(rnd() * (i + 1))); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- the signs
export const MARKS6 = ['fountain', 'palm tree', 'bus stop', 'statue', 'well', 'tent'], MARKS8 = ['well', 'palm tree', 'waterwheel', 'wooden statue', 'big drum', 'tent'];
const NTH = ['', 'first', 'second'];
/** parts: the sentence in the pieces that light up; plank: the two short lines that fit on a crossing. */
export function makeSign(kind, dir, x = null) {
  const s = { kind, dir, mark: kind === 'at' || kind === 'past' ? x : null, n: kind === 'nth' ? x : kind === 'past' ? 1 : 0 };
  if (kind === 'now') { s.parts = [`Turn ${dir}.`]; s.plank = [`Turn ${dir}`]; }
  else if (kind === 'at') { s.parts = [`Turn ${dir}`, `at the ${x}.`]; s.plank = [`Turn ${dir} at`, `the ${x}`]; }
  else if (kind === 'nth') { s.parts = ['Go straight on,', `then take the ${NTH[x]} turning on the ${dir}.`]; s.plank = [`${NTH[x]} turning`, `on the ${dir}`]; }
  else { s.parts = [`Go past the ${x}.`, `Take the first turning on the ${dir}.`]; s.plank = [`past the ${x},`, `first ${dir}`]; }
  s.text = s.parts.join(' '); return s;
}
export const turn = (h, dir, flip = false) => (dir === 'back' ? (h + 2) % 4 : (h + ((dir === 'right') !== flip ? 1 : 3)) % 4);      // 'back': only the signs of core/deep/camels.js

// ---------------------------------------------------------------- walking
/** The place a street runs to: 'T0'… top, 'L0'… left, 'R0'… right, 'B0'… bottom. */
const endOf = (t, c, r) => (r < 0 ? 'T' + c : c < 0 ? 'L' + r : c >= t.cols ? 'R' + r : r >= t.rows ? 'B' + c : null);
export const edgeKey = (c, r, h) => { const a = [c, r], b = [c + DX[h], r + DY[h]], [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a]; return p.join() + '|' + q.join(); };
export function startOf(t, gate) { const i = +gate.slice(1); return gate[0] === 'B' ? [i, t.rows - 1, 0] : gate[0] === 'L' ? [0, i, 1] : gate[0] === 'R' ? [t.cols - 1, i, 3] : [i, 0, 2]; }
const CELL = Array.from({ length: 8 }, (_, c) => Array.from({ length: 8 }, (_, r) => c + ',' + r));
/** What a camel does at one crossing: { out, mem, act, lit, say }. mem is what it goes on remembering: null or { s, n, seen }. */
function decide(t, signs, at, c, r, h, mem, flip) {
  const k = CELL[c][r], here = t.marks[k] || null, id = at[k]; let act = null, lit = null, count = 0;
  if (id !== undefined && id !== null && id >= 0) {
    const s = signs[id]; mem = null;
    if (s.kind === 'now') act = s.dir;
    else if (s.kind === 'at') { if (here === s.mark) act = s.dir; else mem = { s, id, n: 0, seen: false }; }
    else mem = { s, id, n: s.n, seen: s.kind === 'nth' || here === s.mark };
    lit = act ? 'all' : s.kind === 'at' ? 1 : 0;
    return { out: act ? turn(h, act, flip) : h, mem, act, lit, id, read: id, count };
  }
  if (!mem) return { out: h, mem: null, act: null, lit: null, id: null, read: null, count };
  const s = mem.s, from = mem.id;
  if (s.kind === 'at') { if (here === s.mark) { act = s.dir; mem = null; } lit = act ? 'all' : 1; }
  else if (!mem.seen) { if (here === s.mark) mem = { ...mem, seen: true }; lit = 0; }
  else { count = s.n - mem.n + 1; if (mem.n === 1) { act = s.dir; mem = null; } else mem = { ...mem, n: mem.n - 1 }; lit = 1; }
  return { out: act ? turn(h, act, flip) : h, mem, act, lit, id: from, read: null, count };
}
/** One camel's walk with the signs of `at` ({ 'c,r': number of the sign }). { steps, end }: end is a street end, 'sand' or 'dizzy'. */
export function walk(t, gate, at, flip = false) {
  let [c, r, h] = startOf(t, gate), mem = null; const steps = [], seen = new Set();
  for (;;) {
    const key = c + 8 * (r + 8 * (h + 4 * (mem ? 1 + mem.id * 8 + mem.n * 2 + (mem.seen ? 1 : 0) : 0))); if (seen.has(key)) return { steps, end: 'dizzy' }; seen.add(key);
    const d = decide(t, t.signs, at, c, r, h, mem, flip); steps.push({ c, r, h, out: d.out, act: d.act, read: d.read, id: d.id, lit: d.lit, count: d.count }); mem = d.mem; h = d.out;
    if (t.sand && t.sand === edgeKey(c, r, h)) return { steps, end: 'sand' };
    c += DX[h]; r += DY[h]; const e = endOf(t, c, r); if (e) return { steps, end: e };
  }
}
/** Every set of signs that brings all the camels home. Only crossings that a camel really meets are tried, so this is quick. Stops with
 *  { fewer: true } as soon as a set needs fewer signs than there are, or with more than `max` sets. */
export function solve(t, max = 6, goals = t.camels.map((k) => k.end)) {
  const at = {}, open = t.signs.map(() => true), out = []; let fewer = false, used = 0;
  const camel = (i) => {
    if (i >= t.camels.length) { if (used < t.signs.length) fewer = true; else out.push(Object.fromEntries(Object.entries(at).filter(([, v]) => v >= 0))); return; }
    const [c, r, h] = startOf(t, t.camels[i].gate); step(i, c, r, h, null, 0);
  };
  const go = (i, c, r, h, mem, n) => {
    const d = decide(t, t.signs, at, c, r, h, mem, false); if (t.sand && t.sand === edgeKey(c, r, d.out)) return;
    const nc = c + DX[d.out], nr = r + DY[d.out], e = endOf(t, nc, nr); if (e) { if (e === goals[i]) camel(i + 1); return; } step(i, nc, nr, d.out, d.mem, n + 1);
  };
  const step = (i, c, r, h, mem, n) => {
    if (fewer || out.length > max || n > 22) return; const k = CELL[c][r];
    if (at[k] !== undefined) { go(i, c, r, h, mem, n); return; }
    at[k] = -1; go(i, c, r, h, mem, n); const tried = new Set();
    for (let s = 0; s < open.length; s++) if (open[s] && !tried.has(t.signs[s].text)) { tried.add(t.signs[s].text); open[s] = false; used += 1; at[k] = s; go(i, c, r, h, mem, n); open[s] = true; used -= 1; }
    delete at[k];
  };
  camel(0); return { sets: out, fewer, many: out.length > max };
}

// ---------------------------------------------------------------- the buildings
/** Grades 6-7: what stands once, and what stands twice so that the sentence has to be read to its end. */
export const ONCE6 = ['bank', 'cinema', 'museum', 'gym', 'post office', 'art gallery', 'railway station', 'school', 'hotel', 'library'], TWICE6 = ['café', 'restaurant', 'tower', 'park', 'shop'];
/** Grades 8-9. Goods: [plural or mass noun, countable, the noun before "stall"]. */
export const GOODS8 = [['baskets', true, 'basket'], ['gongs', true, 'gong'], ['flutes', true, 'flute'], ['scarves', true, 'scarf'], ['honey', false, 'honey'], ['tea', false, 'tea'], ['sticky rice', false, 'rice']];
export const ONCE8 = ['communal house', "weaver's house", 'gong yard', 'farmhouse', 'tree house'];
const COUNTED = new Set(GOODS8.filter((g) => g[1]).map((g) => g[0]));
const stall = (good, amount) => ({ kind: 'stall', good, amount, counted: COUNTED.has(good), noun: GOODS8.find((g) => g[0] === good)[2] + ' stall' });
const plain = (noun) => ({ kind: noun, noun });
export const endOfPlot = (p) => p.slice(0, 2);
/** Every building plot: two at the end of each upper street (T0a | T0b, opposite each other), one at the end of each side street. */
export const plotsOf = (t) => { const gates = new Set(t.camels.map((k) => k.gate)), out = []; for (let c = 0; c < t.cols; c++) out.push(`T${c}a`, `T${c}b`); for (let r = 0; r < t.rows; r++) for (const s of ['L', 'R']) if (!gates.has(s + r)) out.push(s + r); return out; };
export const opposite = (p, q) => p !== q && p[0] === 'T' && endOfPlot(p) === endOfPlot(q);
/** Touching walls, no street between them. */
export const nextTo = (p, q) => (p[0] === 'T' && q[0] === 'T' ? (p[2] === 'b' && q[2] === 'a' && +q[1] === +p[1] + 1) || (q[2] === 'b' && p[2] === 'a' && +p[1] === +q[1] + 1) : p[0] === q[0] && Math.abs(p[1] - q[1]) === 1);
/** Near enough for a child to call it "next to": also round the corner of the town. Never used for a wrong building without a street between. */
const near = (p, q, t) => nextTo(p, q) || [[p, q], [q, p]].some(([a, b]) => (a === 'L0' && b === 'T0a') || (a === 'R0' && b === `T${t.cols - 1}b`));

// ---------------------------------------------------------------- what the riders say
const MORE = { noise: { low: 'quieter', high: 'noisier' }, price: { low: 'cheaper', high: 'more expensive' }, height: { low: 'shorter', high: 'taller' }, size: { low: 'smaller', high: 'larger' } };
const LOOK = { café: 'noise', restaurant: 'price', tower: 'height', park: 'size' };
const WISH = {
  quieter: ['I want to read my book. Take me to the quieter café, please.', 'I have a headache. Is there a quieter café?', 'My baby is sleeping. The quieter café, please!', "I can't work with a lot of noise. Which café is quieter?"],
  noisier: ['I love loud music! Take me to the noisier café, please.', 'Quiet places are boring. I want the noisier café.', 'I want to dance! Which café is noisier? Take me there.', "My friends love loud places. Let's go to the noisier café."],
  cheaper: ["I don't have much money. Take me to the cheaper restaurant.", 'Lunch must not cost a lot. The cheaper restaurant, please!', 'I only have five coins. The cheaper restaurant, please.', 'I must save some money. Which restaurant is cheaper?'],
  'more expensive': ["It's Mum's birthday. The more expensive restaurant, please!", "I'm rich today! The more expensive restaurant, please.", 'I have a lot of coins. Which restaurant is more expensive?', "We're having a big party. The more expensive restaurant, please!"],
  shorter: ["I'm afraid of high places. Take me to the shorter tower.", "I don't like stairs. The shorter tower, please!", 'My legs are tired. Which tower is shorter? Take me there.', "The shorter tower, please. I can't climb a lot of stairs."],
  taller: ['I want to see the whole desert. Take me to the taller tower.', 'I love high places. The taller tower, please!', 'Which tower is taller? I want to see my house from the top.', 'I want to touch the clouds! The taller tower, please.'],
  smaller: ['I only want to sit under a tree. The smaller park, please.', "Big parks make me tired. Let's go to the smaller park.", 'My dog is very small. Take me to the smaller park.', "Which park is smaller? I don't want to walk a lot."],
  larger: ['My children want to run a lot. Take me to the larger park.', "Let's fly a kite! The larger park, please.", 'We want to play football. The larger park, please!', 'Which park is larger? I want to run a long way.'],
};
const an = (n) => (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n;
/** A place, for the grades 6-7 and 8-9: the noun and where it is. */
const PLACE6 = [(n, w) => `Please take me to the ${n} ${w}.`, (n, w) => `I'm going to the ${n} ${w}.`, (n, w) => `My friend is at the ${n} ${w}.`, (n, w) => `I left my bag at the ${n} ${w}.`, (n, w) => `Do you know the ${n} ${w}? Let's go there!`, (n, w) => `Hurry up! I must be at the ${n} ${w}.`, (n, w) => `My aunt works at the ${n} ${w}.`, (n, w) => `I want the ${n} ${w}.`, (n, w) => `The ${n} ${w}, please.`];
const PLACE8 = [(n, w) => `Which ${n} is ${w}? Take me there.`, (n, w) => `Is there ${an(n)} ${w}? Show me!`, (n, w) => `Where is the ${n} ${w}?`, (n, w) => `Can you take me to the ${n} ${w}?`, (n, w) => `My cousin is waiting at the ${n} ${w}.`, (n, w) => `Do you know the ${n} ${w}?`, (n, w) => `Let's try the ${n} ${w}.`, (n, w) => `The ${n} ${w}, please.`];
const NOT6 = [(n, x) => `Take me to the ${n}, but not the one next to the ${x}.`, (n, x) => `Not the ${n} next to the ${x}! The other one, please.`, (n, x) => `I don't like the ${n} next to the ${x}. The other one, please.`, (n, x) => `My friend isn't at the ${n} next to the ${x}. Try the other one!`];
const NOT8 = [(n, x) => `Which ${n} is not next to the ${x}? Take me there.`, (n, x) => `Is there another ${n}? Not the one next to the ${x}!`, (n, x) => `Not the ${n} next to the ${x}! Where is the other one?`, (n, x) => `I've already been to the ${n} next to the ${x}. Is there another one?`];
/** How much a stall has. g: the goods, k: the noun before "stall". Under "afew" to "toomuch" the goods are not named: only the grammar tells. */
const HEAP = {
  few: [(g) => `Who has only a few ${g} left? I'd like to buy the last ones.`, (g, k) => `Which ${k} stall doesn't have many left?`, (g) => `Which stall has only a few ${g} left? I must hurry!`, (g) => `How many ${g} are left? I want the stall with only three.`, (g) => `One stall has sold nearly all its ${g}. Which one is it?`],
  many: [(g) => `Where can I find a lot of ${g}? A few won't be enough.`, (g) => `Which stall still has many ${g}?`, (g) => `I need ten ${g}. How many are there at each stall?`, (g) => `My whole class wants ${g}. Who has enough?`, (g) => `A few ${g} are not enough for me. Who has more?`],
  little: [(g) => `Who has only a little ${g} left? I'd like to buy the last of it.`, (g, k) => `Which ${k} stall doesn't have much left?`, (g) => `Which stall has only a little ${g} left? I must hurry!`, (g) => `How much ${g} is left? I want the jar that is nearly empty.`, (g) => `One stall has sold nearly all its ${g}. Which one is it?`],
  lot: [(g) => `Where can I find a lot of ${g}? A little won't be enough.`, (g) => `Who still has a lot of ${g}? My whole village is coming!`, (g) => `I need a full jar of ${g}. How much is there at each stall?`, (g) => `My whole class wants ${g}. Who has enough?`, (g) => `A little ${g} is not enough for me. Who has more?`],
  any: [(g, k, n) => `${n ? 'Are' : 'Is'} there any ${g} left? One stall has nothing to sell.`, (g) => `Who still has some ${g}? One stall is empty.`, (g) => `I'm looking for some ${g}. One stall hasn't got any!`, (g) => `Does anyone still have any ${g}? One stall is empty.`],
  afew: [() => "Which stall has only a few left? I don't mind what they are.", () => "Which stall doesn't have many left? I'll buy them all.", () => 'There are only a few left at one stall. Take me there!', () => 'Who has just a few left to sell? I want to see them.'],
  alittle: [() => "Which stall has only a little left? I don't mind what it is.", () => "Which stall doesn't have much left? I'll buy it all.", () => "There's only a little left at one stall. Take me there!", () => 'Who has just a little left to sell? I want to see it.'],
  toomany: [() => 'Which stall has too many? I can take some of them.', () => 'There are too many at one stall. Take me there!', () => "Who has too many to sell today? I'll buy some of them.", () => 'Which stall has so many that nobody can carry them all?'],
  toomuch: [() => 'Which stall has too much? I can take some of it.', () => "There's too much at one stall. Take me there!", () => "Who has too much to sell today? I'll buy some of it.", () => 'Which stall has so much that nobody can carry it all?'],
};
const DOING = { gongs: ['Where are they playing the gongs? I want to listen.', 'Is anyone playing the gongs now? Take me there.', 'Who is making music now? I want to listen.', "I don't want to buy a gong. Where can I hear one?"], weaving: ['Where is the woman weaving a scarf? I want to watch.', 'Is anyone weaving today? Take me there, please.', 'Who is making a new scarf now? I want to watch.', "I don't want to buy a scarf. Where can I learn to make one?"] };
const UNDER = { yes: ['Which stilt house has animals under it?', 'Do any animals live under a stilt house here? Show me.', 'Where do the hen and the buffalo live? Take me there.'], no: ['Which stilt house has no animals under it?', "I'm afraid of animals. Is there a stilt house without any?", 'Which stilt house has nothing under it?'] };
/** The kinds of sentence where only countable or uncountable tells the door: what they say about the heap. */
export const GRAM = { afew: [true, 'few'], alittle: [false, 'few'], toomany: [true, 'many'], toomuch: [false, 'many'] };
export const LONGEST = 80;
/** Does a sentence fit on a rider's card in two lines of large letters? Widths of bold letters in thousandths of their size; the card holds 16.4 sizes. */
const WIDE = Object.fromEntries([[' .,;:Iijl', 278], ["'", 238], ['ft!-', 333], ['r', 389], ['z', 500], ['acekosvxy', 556], ['bdghnpqu?', 611], ['w', 778], ['m', 889]].flatMap(([k, w]) => [...k].map((ch) => [ch, w])));
const LONG = new Map();      // the width of each word met so far
export const onCard = (s) => { let lines = 1, x = 0; for (const w of s.split(' ')) { let n = LONG.get(w); if (n === undefined) { n = [...w].reduce((a, ch) => a + (WIDE[ch] || 740), 0); LONG.set(w, n); } if (x && x + 278 + n > 16400) { lines += 1; x = n; } else x += (x ? 278 : 0) + n; } return lines <= 2; };
const NOUN8 = (b) => (b.kind === 'stall' ? b.noun : b.kind);
/** Does this building fit the whole sentence? The only judge of what is right. t.town: plot -> building. */
export function fits(q, b, t) {
  const at = (noun) => Object.values(t.town).filter((o) => o.noun === noun).map((o) => o.plot), same = b.noun === q.noun;
  switch (q.type) {
    case 'opposite': return same && at(q.x).some((p) => opposite(p, b.plot));
    case 'next': return same && at(q.x).some((p) => nextTo(p, b.plot));
    case 'between': return same && at(q.x).some((p) => nextTo(p, b.plot)) && at(q.y).some((p) => nextTo(p, b.plot));
    case 'not': return same && !at(q.x).some((p) => near(p, b.plot, t));
    case 'more': return same && Object.values(t.town).every((o) => o === b || o.noun !== b.noun || (q.level === 'high' ? b.level > o.level : b.level < o.level));
    case 'few': case 'little': return b.good === q.good && b.amount === 'few';
    case 'many': case 'lot': return b.good === q.good && b.amount === 'many';
    case 'any': return b.good === q.good && b.amount !== 'none';
    case 'afew': case 'alittle': case 'toomany': case 'toomuch': return b.kind === 'stall' && b.counted === GRAM[q.type][0] && b.amount === GRAM[q.type][1];
    case 'doing': return b.doing === q.doing;
    case 'animals': return same && b.animals === q.has;
    default: return false;
  }
}
/** Does it fit only half of the sentence (the right noun, the right goods, the right size of heap)? The trap for half-readers. */
export const halfFits = (q, b, t) => !fits(q, b, t) && (b.noun === q.noun || (q.good && b.good === q.good) || (GRAM[q.type] && b.kind === 'stall' && b.amount === GRAM[q.type][1]) || (q.type === 'doing' && b.good === (q.doing === 'gongs' ? 'gongs' : 'scarves')));

/** Builds the sentence for a camel that must reach the end `end`, and puts its building, the trap and the landmark buildings on free plots. */
function request(type, end, t, free, words, rnd) {
  const mine = free.filter((p) => endOfPlot(p) === end), rest = (f) => mix(free.filter((p) => endOfPlot(p) !== end && f(p)), rnd), hard = t.grade >= 8; if (!mine.length) return null;
  const put = (p, b) => { t.town[p] = { ...b, plot: p, end: endOfPlot(p) }; free.splice(free.indexOf(p), 1); };
  const line = (key, list, ...a) => { const any = list.map((f, i) => [key + i, typeof f === 'string' ? f : f(...a)]), good = any.filter(([, x]) => x.length <= LONGEST && onCard(x)), all = good.length ? good : any, fresh = all.filter(([id]) => !words.said.has(id)), [id, x] = pick(fresh.length ? fresh : all, rnd); words.said.add(id); return x; };
  const full = (good) => (words.only && words.only[1] === 'many' && COUNTED.has(good) === words.only[0] ? 'few' : 'many'), free1 = (g) => !words.only || COUNTED.has(g) !== words.only[0];
  const once = () => words.once.shift(), stallPair = (counted, strict = false) => { const k = words.goods.findIndex((g) => (counted === null || COUNTED.has(g) === counted) && (!strict || free1(g))); return k < 0 ? null : words.goods.splice(k, 1)[0]; };
  const two = (kinds) => { const k = words.twice.findIndex((n) => !kinds || kinds.includes(n)); return k < 0 ? null : words.twice.splice(k, 1)[0]; };
  if (type === 'opposite' || type === 'next' || type === 'not' || type === 'between') {
    let home = pick(mine, rnd), x, y, trap; const good = hard && rnd() < 0.75 ? stallPair(null) : null, noun = good ? null : two(); if (!good && !noun) return null;
    if (type === 'opposite') { home = mine.find((p) => mine.some((q) => opposite(p, q))); if (!home) return null; if (rnd() < 0.5) home = mine.find((p) => p !== home); x = mine.find((q) => opposite(home, q)); trap = rest((p) => nextTo(p, x))[0] || rest((p) => !opposite(p, x))[0]; }
    else if (type === 'next') { x = rest((p) => nextTo(p, home))[0]; if (!x) return null; trap = rest((p) => opposite(p, x))[0] || rest((p) => p !== x && !near(p, x, t))[0]; }
    else if (type === 'between') { const by = rest((p) => nextTo(p, home)); if (by.length < 2) return null; [x, y] = by; trap = rest((p) => p !== x && p !== y && !near(p, x, t) && !near(p, y, t))[0]; }
    else { for (const p of rest(() => true)) { const q = rest((o) => nextTo(o, p) && !near(o, home, t) && !opposite(o, home))[0]; if (q) { trap = p; x = q; break; } } }
    if (!x || !trap || (type === 'not' && !trap)) return null;
    const b = good ? stall(good, full(good)) : hard ? { ...plain(noun), animals: false } : plain(noun), X = once(), Y = y ? once() : null; if (!X || (y && !Y)) return null;
    put(home, b); put(x, plain(X)); if (y) put(y, plain(Y)); put(trap, b); const n = b.noun, where = type === 'between' ? `between the ${X} and the ${Y}` : `${type === 'opposite' ? 'opposite' : 'next to'} the ${X}`;
    const text = type === 'not' ? line('not', hard ? NOT8 : NOT6, n, X) : line('place', hard ? PLACE8 : PLACE6, n, where);
    return { type, noun: n, x: X, y: Y, home, text, np: type === 'not' ? `the ${n} that is not next to the ${X}` : `the ${n} ${where}` };
  }
  const home = pick(mine, rnd), trap = rest(() => true)[0]; if (!trap) return null;
  if (type === 'more') {
    const noun = two(Object.keys(LOOK)); if (!noun) return null; const look = LOOK[noun], level = rnd() < 0.5 ? 'low' : 'high', w = MORE[look][level];
    put(home, { ...plain(noun), look, level: level === 'high' ? 2 : 1 }); put(trap, { ...plain(noun), look, level: level === 'high' ? 1 : 2 });
    return { type, noun, level, look, home, word: w, other: MORE[look][level === 'high' ? 'low' : 'high'], text: line(w, WISH[w]), np: `the ${w} ${noun}` };
  }
  if (['few', 'many', 'little', 'lot', 'any'].includes(type)) {
    const good = stallPair(type === 'any' ? null : type === 'few' || type === 'many', true); if (!good) return null; const n = COUNTED.has(good), low = type === 'few' || type === 'little';
    put(home, stall(good, low ? 'few' : 'many')); put(trap, stall(good, type === 'any' ? 'none' : low ? 'many' : 'few'));
    return { type, good, home, text: line(type, HEAP[type], good, GOODS8.find((g) => g[0] === good)[2], n), np: `the stall with ${{ few: 'only a few ' + good, many: 'a lot of ' + good, little: 'only a little ' + good, lot: 'a lot of ' + good, any: 'some ' + good }[type]}` };
  }
  if (GRAM[type]) {      // the goods are not named: only "a few" or "a little" ("too many" or "too much") tells which of the two stalls it is
    const [f, size] = GRAM[type], a = stallPair(f), b = stallPair(!f), third = rest((p) => p !== trap)[0]; if (!a || !b || !third || words.only) return null; words.only = GRAM[type];
    put(home, stall(a, size)); put(trap, stall(b, size)); put(third, stall(a, size === 'few' ? 'many' : 'few'));
    return { type, home, text: line(type, HEAP[type]), np: `the stall with ${{ afew: 'only a few', alittle: 'only a little', toomany: 'too many', toomuch: 'too much' }[type]} ${a}` };
  }
  if (type === 'doing') {
    const g = rnd() < 0.5, name = g ? 'gong yard' : "weaver's house", good = g ? 'gongs' : 'scarves', k = words.once.indexOf(name), j = words.goods.indexOf(good); if (k < 0 || j < 0) return null; words.once.splice(k, 1); words.goods.splice(j, 1);
    put(home, { ...plain(name), doing: g ? 'gongs' : 'weaving' }); put(trap, stall(good, full(good)));
    return { type, doing: g ? 'gongs' : 'weaving', home, text: line(name, DOING[g ? 'gongs' : 'weaving']), np: `the ${name}` };
  }
  if (type === 'animals') {
    if (!two(['stilt house'])) return null; const has = rnd() < 0.5; put(home, { ...plain('stilt house'), animals: has }); put(trap, { ...plain('stilt house'), animals: !has });
    return { type, noun: 'stilt house', has, home, text: line(has ? 'yes' : 'no', UNDER[has ? 'yes' : 'no']), np: `the stilt house ${has ? 'with' : 'without'} animals` };
  }
  return null;
}
export const TYPES6 = [['next', 'opposite', 'more'], ['next', 'opposite', 'more', 'between', 'more'], ['next', 'opposite', 'more', 'between', 'not', 'more']];
export const TYPES8 = [['few', 'many', 'little', 'lot', 'any', 'next', 'opposite'], ['afew', 'alittle', 'toomany', 'toomuch', 'few', 'many', 'little', 'lot', 'doing', 'animals', 'opposite', 'next', 'between'], ['afew', 'alittle', 'toomany', 'toomuch', 'few', 'little', 'many', 'lot', 'doing', 'animals', 'opposite', 'not', 'between', 'next']];

// ---------------------------------------------------------------- making a town
const SIZE = [[3, 2], [3, 3], [4, 3]];
/** A corner for each landmark, beside its crossing: [-1 or 1, -1 or 1]. Never two landmarks in one block of houses (their names would meet); null when that cannot be done. */
export function cornersFor(cols, rows, keys) {
  const out = {}, used = new Set(), go = (i) => {
    if (i >= keys.length) return true; const [c, r] = keys[i].split(',').map(Number);
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const bc = sx > 0 ? c : c - 1, br = sy > 0 ? r : r - 1, id = bc + ',' + br; if (bc < 0 || br < 0 || bc >= cols - 1 || br >= rows - 1 || used.has(id)) continue; used.add(id); out[keys[i]] = [sx, sy]; if (go(i + 1)) return true; used.delete(id); }
    return false;
  };
  return go(0) ? out : null;
}

function signsFor(n, grade, marks, rnd) {
  const dir = () => (rnd() < 0.5 ? 'left' : 'right'), now = (d = dir()) => makeSign('now', d), at = () => makeSign('at', dir(), pick(marks, rnd)), nth = (k) => makeSign('nth', dir(), k || (rnd() < 0.65 ? 2 : 1)), past = () => makeSign('past', dir(), pick(marks.filter((m) => m !== 'wooden statue'), rnd));      // that sentence is too long for the tray
  if (n === 0) return [now('left'), now('right')];
  const far = grade >= 8 && rnd() < 0.6 ? past : at;
  if (n === 1) return mix([now(), rnd() < 0.5 ? at() : far(), nth()], rnd);
  const l = dir(); return mix([now(l), rnd() < 0.5 ? now(l === 'left' ? 'right' : 'left') : nth(1), far(), nth(2)], rnd);
}
/** Where a street end lies, in crossings, for "the nearest one". */
const spot = (t, e) => { const i = +e.slice(1); return e[0] === 'T' ? [i, -1] : e[0] === 'B' ? [i, t.rows] : e[0] === 'L' ? [-1, i] : [t.cols, i]; };
/** The door a child takes who reads only the noun: the nearest building that fits half or all of the sentence. */
export function obvious(t, i) { const k = t.camels[i], [gx, gy] = spot(t, k.gate); return Object.values(t.town).filter((b) => fits(k.q, b, t) || halfFits(k.q, b, t)).map((b) => { const [x, y] = spot(t, b.end); return [Math.abs(x - gx) + Math.abs(y - gy), b.end]; }).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1))[0][1]; }
const door = (e, gates) => /^[TLR]/.test(e) && !gates.includes(e);
/** A random set of signs that sends every camel to a door of its own, and none where it would go without signs. Null when no luck in 150 looks. */
function scatter(t, gates, rnd) {
  const order = mix(t.camels, rnd), at = {}, open = t.signs.map(() => true), ends = []; let used = 0, looks = 0;
  const camel = (i) => {
    if (i >= order.length) return used === t.signs.length; if (looks++ > 150) return false; const w = walk(t, order[i].gate, at), next = w.steps.find((s) => at[s.c + ',' + s.r] === undefined);
    if (!next) { if (!door(w.end, gates) || ends.includes(w.end) || walk(t, order[i].gate, {}).end === w.end) return false; ends.push(w.end); if (camel(i + 1)) return true; ends.pop(); return false; }
    const k = next.c + ',' + next.r, tries = mix(open.map((o, j) => (o ? j : -1)).filter((j) => j >= 0), rnd).slice(0, 2); tries.splice(rnd() < 0.5 ? 0 : 1, 0, -1);
    for (const j of tries) { at[k] = j; if (j >= 0) { open[j] = false; used += 1; } if (camel(i)) return true; if (j >= 0) { open[j] = true; used -= 1; } } delete at[k]; return false;
  };
  if (!camel(0)) return null; return Object.fromEntries(Object.entries(at).filter(([, v]) => v >= 0));
}
function geometry(n, grade, rnd) {
  const [cols, rows] = SIZE[n], t = { n, grade, cols, rows, marks: {}, sand: null, town: {} }, all = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) all.push(c + ',' + r);
  let gates = mix(Array.from({ length: cols }, (_, i) => 'B' + i), rnd).slice(0, n === 0 ? 2 : n === 1 ? (rnd() < 0.5 ? 3 : 2) : 3); if (gates.length < CAMELS[n]) gates.push(pick(['L', 'R'], rnd) + Math.floor(rnd() * rows));
  gates = gates.sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] < b[0] ? -1 : 1)); t.camels = gates.map((gate) => ({ gate }));
  if (n > 0) { let spots = null; while (!t.corners) { spots = mix(all, rnd).slice(0, n === 1 ? 3 : 4); t.corners = cornersFor(cols, rows, spots); } const names = mix(grade >= 8 ? MARKS8 : MARKS6, rnd); spots.forEach((s, i) => { t.marks[s] = names[i]; }); }
  t.signs = signsFor(n, grade, Object.values(t.marks), rnd);
  // let the camels walk, and put a sign now and then on a crossing that they meet: the doors that they reach are where the riders want to go,
  // so an answer always exists
  const at = scatter(t, gates, rnd); if (!at) return null; const ways = (set) => new Set(t.camels.flatMap((k) => walk(t, k.gate, set).steps.map((s) => edgeKey(s.c, s.r, s.out)))); let wrong = 0;
  for (const k of t.camels) k.end = walk(t, k.gate, at).end;
  let s = solve(t); if (s.fewer || s.many || !s.sets.length) return null;
  if (n === 2) {      // the sand closes a street that matters: one that another good set of signs needs, or one that a camel would take without signs
    const mine = ways(at), inside = (e) => !mine.has(e) && e.split('|').every((p) => { const [c, r] = p.split(',').map(Number); return c >= 0 && r >= 0 && c < cols && r < rows; });
    const others = s.sets.flatMap((x) => [...ways(x)]).filter(inside), plainWays = [...ways({})].filter(inside), from = others.length ? others : plainWays; if (!from.length) return null;
    t.sand = pick(from, rnd); s = solve(t); if (s.fewer || s.sets.length < (grade >= 8 ? 1 : 2)) return null;      // two good answers or more for the younger child
  }
  for (const k of t.camels) {
    const w = walk(t, k.gate, at), f = walk(t, k.gate, at, true); if (f.end === w.end) return null; if (door(f.end, gates)) wrong += 1;
    // a street closed by sand is never one that the answer has to count
    if (t.sand && w.steps.some((s) => s.id !== null && s.count && t.sand === edgeKey(s.c, s.r, turn(s.h, t.signs[s.id].dir, false)))) return null;
  }
  if (wrong < Math.ceil(t.camels.length * 0.6)) return null;      // left for right leads to real wrong doors
  t.answer = at; t.sets = s.sets.length; return t;
}
/** The middle one of three buildings in a row: the only place that can be "between" two others. */
const middle = (g) => { const gates = g.camels.map((k) => k.gate[0]); return g.rows === 3 && g.camels.some((k) => /^[LR]1$/.test(k.end) && !gates.includes(k.end[0])); };
/** want: kinds of sentence that were missed; must: kinds that this town must have; past: what the play has already used. */
function people(g, want, must, past, rnd) {
  const t = { ...g, town: {}, camels: g.camels.map((k) => ({ ...k })) }, hard = t.grade >= 8, free = plotsOf(t), pool = mix((hard ? TYPES8 : TYPES6)[t.n], rnd).filter((p) => !GRAM[p]), miss = want.filter((w) => pool.includes(w));
  const words = { once: mix(hard ? ONCE8 : ONCE6, rnd), twice: hard ? ['stilt house'] : mix(TWICE6, rnd), goods: mix(GOODS8.map((x) => x[0]), rnd), said: new Set(past.said), only: null }, had = [], first = [...must]; let open = mix(t.camels, rnd);
  if (!hard) words.twice.sort((a, b) => (a === 'shop' ? -1 : 0) - (b === 'shop' ? -1 : 0));      // the plain shop goes to the first sentence about a place
  if (must.includes('between')) open.sort((a, b) => /^[LR]1$/.test(b.end) - /^[LR]1$/.test(a.end)); else if (t.n === 2 && middle(t) && !past.types.includes('between')) pool.unshift('between');
  for (const k of open) {
    let q = null; if (first.length) { const type = first.shift(); q = request(type, k.end, t, free, words, rnd); if (!q || !onCard(q.text)) return null; had.push(type); k.q = q; continue; }
    for (const type of [...miss.filter((m) => !had.includes(m)), ...pool.filter((p) => !had.includes(p)), ...(hard ? [] : ['more', 'next', 'opposite'])]) { q = request(type, k.end, t, free, words, rnd); if (q) { had.push(type); break; } }
    if (!q || !onCard(q.text)) return null; k.q = q;
  }
  // one more building with the same name where there is room: after a mistake, "then it must be the other one" is not enough
  const extra = mix(t.camels.map((k) => k.q).filter((q) => ['next', 'opposite', 'between', 'few', 'little', 'many', 'lot'].includes(q.type)), rnd);
  for (const q of [...extra, ...extra]) {
    if (free.length < 2) break;
    if (!q.good && t.camels.some((k) => ['more', 'not'].includes(k.q.type) && t.town[k.q.home].noun === t.town[q.home].noun)) continue;      // "the quieter one" and "the other one" speak of two
    const home = t.town[q.home]; if (Object.values(t.town).filter((b) => (q.good ? b.good === q.good : b.noun === home.noun)).length > 2) continue;
    const low = q.type === 'many' || q.type === 'lot', b = q.good ? stall(q.good, low ? 'few' : 'many') : { ...home }; if (q.good && words.only && words.only[0] === b.counted && words.only[1] === b.amount) continue;
    const far = (p) => ![q.x, q.y].some((n) => n && Object.values(t.town).some((o) => o.noun === n && (near(o.plot, p, t) || opposite(o.plot, p)))), p = mix(free, rnd).find((o) => q.good || far(o)); if (!p) continue;
    t.town[p] = { ...b, plot: p, end: endOfPlot(p) }; free.splice(free.indexOf(p), 1);
  }
  for (const p of mix(free, rnd)) { const n = words.once.shift(), good = n ? null : words.goods.shift(); if (!n && !good) return null; t.town[p] = { ...(n ? { ...plain(n), ...(n === 'gong yard' ? { doing: 'gongs' } : n === "weaver's house" ? { doing: 'weaving' } : {}) } : stall(good, words.only && words.only[1] === 'many' && COUNTED.has(good) === words.only[0] ? 'few' : 'many')), plot: p, end: endOfPlot(p) }; }
  for (const b of Object.values(t.town)) if (!b.doing && b.kind === 'gong yard') b.doing = 'gongs'; else if (!b.doing && b.kind === "weaver's house") b.doing = 'weaving';
  const all = Object.values(t.town);
  for (const k of t.camels) { const f = all.filter((b) => fits(k.q, b, t)); if (f.length !== 1 || f[0].end !== k.end || f[0].plot !== k.q.home || !all.some((b) => halfFits(k.q, b, t) && b.end !== k.end)) return null; }
  if (t.camels.filter((k, i) => obvious(t, i) !== k.end).length < Math.min(2, t.n + 1)) return null;      // whoever takes the nearest building with the right name goes wrong at least once, twice in the bigger towns
  if (miss.length && !t.camels.some((k) => miss.includes(k.q.type))) return null;
  t.said = words.said; return t;
}
/** Makes town n (0, 1, 2) for a grade a little at a time, so that the board never freezes: call it until it gives the town. want: kinds of
 *  sentence missed before, brought back when they fit. past: { said, types } of the towns before, so that no sentence comes twice in a play. */
export function townMaker(n, grade = 6, rnd = Math.random, want = [], past = {}) {
  const said = past.said || new Set(), types = past.types || [], hard = grade >= 8; let must = [];
  // grades 8-9: in towns 2 and 3 one rider names no goods, and only many or much, a few or a little tells the stall; another one each time
  if (hard && n > 0) { const heap = want.find((w) => ['few', 'many', 'little', 'lot'].includes(w)), all = Object.keys(GRAM).filter((k) => !heap || GRAM[k][0] !== (heap === 'few' || heap === 'many')), again = all.filter((k) => want.includes(k)), fresh = all.filter((k) => !types.includes(k)); must = [pick(again.length ? again : fresh.length ? fresh : all, rnd)]; if (n === 1 && rnd() < 0.5) must.unshift('between'); }
  if (!hard && n === 1 && rnd() < 0.85) must = ['between'];      // in town 3 it comes when a house in the middle of three is free: to insist there takes seconds
  let i = 0; return (tries = 12) => { for (const stop = i + tries; i < stop;) { i += 1; const g = geometry(n, grade, rnd), m = i < 4000 ? must : []; if (!g || (m.includes('between') && !middle(g))) continue; for (let j = 0; j < 14; j++) { const t = people(g, i < 3000 ? want : [], m, { said, types }, rnd); if (t) return t; } } return null; };
}
export function makeTown(n, grade = 6, rnd = Math.random, want = [], past = {}) { const make = townMaker(n, grade, rnd, want, past); for (;;) { const t = make(200); if (t) return t; } }

// ---------------------------------------------------------------- judging
export const buildingAt = (t, end) => Object.values(t.town).filter((b) => b.end === end);
/** All the walks for a set of signs: [{ steps, end, ok, seen (the building it goes to when it is wrong, or null) }]. */
export function runTown(t, at) {
  return t.camels.map((k) => { const w = walk(t, k.gate, at), all = buildingAt(t, w.end), home = all.find((b) => fits(k.q, b, t)); return { ...w, ok: !!home, signs: at, at: home || all.find((b) => halfFits(k.q, b, t)) || all[0] || null }; });
}
/** Points for a town. The second go gives at most all but one; only in the first town, where a child learns the game, one right camel on the
 *  first go (`first`) opens the way to both points. So one right door there and then mending every town gives 2 + 2 + 3 = 7 and the prize. */
export const points = (n, go, ok, first = 0) => (go === 1 || (n === 0 && first > 0) ? ok : Math.min(ok, CAMELS[n] - 1));
const AMOUNT = (b) => (b.amount === 'none' ? `There ${b.counted ? 'are no' : 'is no'} ${b.good} here.` : b.amount === 'few' ? `There ${b.counted ? 'are only a few' : 'is only a little'} ${b.good} here.` : `There ${b.counted ? 'are' : 'is'} a lot of ${b.good} here.`);
/** What a building is called with its article. */
export const nameOf = (b, t) => { const n = NOUN8(b), one = Object.values(t.town).filter((o) => NOUN8(o) === n).length < 2; return `${one ? 'the' : /^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`; };
const other = (d) => (d === 'left' ? 'right' : 'left');
/** Which sign sent camel i wrong, and how: { text, id (the sign), step (the crossing of the mistake) }. Every claim is tried out by walking: "the rider
 *  needed its right" is said only when that sign with the other side would have brought the camel home. Null when no sign can be named. */
export function blame(t, i, run) {
  const gate = t.camels[i].gate, home = t.camels[i].end, no = `camel ${i + 1}`, S = run.steps, reads = S.map((x, j) => [x, j]).filter(([x]) => x.read !== null); if (!reads.length) return null;
  const swap = (id, sign) => walk({ ...t, signs: t.signs.map((o, j) => (j === id ? sign : o)) }, gate, run.signs).end === home, name = (id) => `sign ${id + 1}`, turnOf = (id) => S.findLastIndex((x) => x.act && x.id === id), out = (text, id, step = -1) => ({ text: cap(text), id, step });
  for (let r = 0; r + 1 < reads.length; r++) {      // a sign that was still in its head when it read the next one
    const [a, j] = reads[r], [b, k] = reads[r + 1]; if (S.slice(j, k).some((x) => x.act)) continue; const less = { ...run.signs }; delete less[`${b.c},${b.r}`];
    if (walk(t, gate, less).end === home) return out(`${no} forgot ${name(a.id)} when it read ${name(b.id)}. It remembers only the last sign.`, b.id, k);
  }
  for (const [x] of [...reads].reverse()) { const s = t.signs[x.id], j = turnOf(x.id); if (j >= 0 && swap(x.id, makeSign(s.kind, other(s.dir), s.kind === 'nth' ? s.n : s.mark))) return out(`${no} turned to its own ${s.dir} because of ${name(x.id)}. It needed to turn ${other(s.dir)}.`, x.id, j); }
  for (const [x] of [...reads].reverse()) { const s = t.signs[x.id], j = turnOf(x.id); if (s.kind === 'nth' && j >= 0 && swap(x.id, makeSign('nth', s.dir, 3 - s.n))) return out(s.n === 1 ? `${no} took the first turning after ${name(x.id)}. It needed the second turning.` : `After ${name(x.id)}, ${no} counted one, two. It needed the first turning.`, x.id, j); }
  const [x, j] = reads[reads.length - 1], s = t.signs[x.id];
  if (turnOf(x.id) < 0) return out(s.kind === 'nth' ? `There was no ${NTH[s.n]} turning for ${no} after ${name(x.id)}.` : S.slice(j).some((q) => t.marks[q.c + ',' + q.r] === s.mark) ? `There was no turning for ${no} after the ${s.mark}.` : `${no} never came to the ${s.mark} after ${name(x.id)}, so it went straight on.`, x.id, j);
  const last = S[S.findLastIndex((q) => q.act)].id, to = run.at ? nameOf(run.at, t) : null, q = t.camels[i].q, hidden = GRAM[q.type] || q.type === 'doing', text = to ? `${name(last)} sent ${no} to ${to}. ${hidden ? 'Read its rider\'s words again.' : `The rider wanted ${q.np}.`}` : `${name(last)} sent ${no} out of the town. Plan its way again.`;
  // a riddle about the goods or the gongs is not given away before the second go
  return out(text.length <= 96 ? text : `${name(last)} sent ${no} to ${to}. The rider wanted ${an(q.noun || GOODS8.find((g) => g[0] === q.good)[2] + ' stall')}.`, last, turnOf(last));
}
/** One short line that says why this end is wrong for this rider: the sentence was read by half (a building that fits half of it), or a sign sent the
 *  camel somewhere else. */
export function why(t, i, run) {
  const q = t.camels[i].q, b = run.at, no = `Camel ${i + 1}`;
  if (run.end === 'sand') return `${no} met a street full of sand. Nobody can walk there.`;
  if (run.end === 'dizzy') return `Your signs sent ${no.toLowerCase()} round and round!`;
  if (b && halfFits(q, b, t)) {
    if (q.type === 'more') return `This ${b.noun} is ${q.other}. The rider wanted the ${q.word} one.`;
    if (q.type === 'opposite') return `This ${b.noun} is not opposite the ${q.x}. Opposite = across the street, face to face.`;
    if (q.type === 'next') return `This ${b.noun} is not next to the ${q.x}. Next to = no street between them.`;
    if (q.type === 'between') return `This ${b.noun} is not between the ${q.x} and the ${q.y}.`;
    if (q.type === 'not') return `This is the ${b.noun} next to the ${q.x}. The rider wanted the other one.`;
    if (GRAM[q.type] && b.amount === GRAM[q.type][1]) { const [f, size] = GRAM[q.type], [much, many] = size === 'many' ? ['too much', 'too many'] : /many|much/.test(q.text) ? ['much', 'many'] : ['a little', 'a few']; return f ? `We don't count ${b.good}, so we say "${much}", not "${many}".` : `We can count ${b.good}, so we say "${many}", not "${much}".`; }
    if (q.type === 'doing') return `This stall sells ${b.good}. ${q.doing === 'gongs' ? 'Nobody is playing them' : 'Nobody is weaving'} here.`;
    if (q.type === 'animals') return b.animals ? 'There are animals under this stilt house.' : 'There are no animals under this stilt house.';
    return `${AMOUNT(b)} The rider wanted ${{ few: 'the stall with only a few', little: 'the stall with only a little', many: 'a lot', lot: 'a lot', any: 'some' }[q.type]}.`;
  }
  const s = blame(t, i, run); if (s) return s.text;
  return b ? `${no} saw no sign, so it went straight on to ${nameOf(b, t)}.` : `${no} saw no sign and walked out of the town.`;
}
/** The joke at the wrong door: what the camel is doing there. */
export const SILLY = {
  bank: 'is waiting in the queue', cinema: 'is eating all the popcorn', museum: 'is pretending to be a statue', gym: 'is lifting weights', 'post office': 'is sitting in a parcel', 'art gallery': 'is hiding in a picture frame', 'railway station': 'is waiting for a train', school: 'is doing maths', hotel: 'is asleep already', library: 'is reading a book', café: 'is drinking iced tea', restaurant: 'is waiting for lunch', tower: 'is counting the stairs', park: 'is eating the flowers', shop: 'is trying on a hat',
  'communal house': 'is listening to an old story', "weaver's house": 'is wearing a long scarf', 'gong yard': 'is dancing to the gongs', farmhouse: 'is eating the hay', 'tree house': 'is too big for the ladder', 'stilt house': 'is having a nap in the shade',
  baskets: 'is wearing a basket as a hat', gongs: 'is dancing to a gong', flutes: 'is trying to play a flute', scarves: 'is wearing a long scarf', honey: 'has honey on its nose', tea: 'is drinking tea', 'sticky rice': 'is chewing sticky rice', empty: 'is looking at an empty stall', sand: 'is digging in the sand', dizzy: 'is dizzy', out: 'is going back to the desert',
};
/** The key of the joke, for its words (SILLY) and its picture (ui/camels.js JOKES). */
export const jokeOf = (run) => (run.at ? (run.at.good && run.at.amount === 'none' ? 'empty' : run.at.good || run.at.kind) : run.end === 'sand' || run.end === 'dizzy' ? run.end : 'out');
export const sillyOf = (run) => SILLY[jokeOf(run)];
