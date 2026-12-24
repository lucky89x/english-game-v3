// (24/12, turn 154) Camels Can Read with levels (docs/KE_HOACH_BA_TRO_234.md, section 3): pure rules and all the English. The board is ui/deep/camels.js.
// Level 1 is the game of core/camels.js. Levels 2 and 3 have a small town of 3 x 3 crossings that is made here.
// Level 4: signs made of words (FORMS), of which a monkey has changed some; every right change is listed (changesOf). Level 5: letters made of lines (LINES, readLetter); every right letter is listed.
// ONE MEANING FOR EACH SENTENCE (tested in tests/game_camels_levels.test.mjs):
//   Signs of level 2: "Turn left." and "Turn back." are obeyed where the sign stands. "Turn left at the well." is remembered until the well (or obeyed at once there).
//     "Take the second turning on the left.": the crossing of the sign is not counted. A camel remembers only the last sign. No sign: straight on.
//   Going past a thing = the camel comes to the crossing where it stands. The camel stops there for its own rider only.
//   "I must buy bread before I go to the hotel": the way has the bread in it and ends at the hotel. What else the camel passes does not matter.
//   "bread, then the statue": the bread comes before a visit to the statue (passing the statue earlier is no fault: the rider says "Not yet!" and must come again). "bread or water": one of them is enough, both are fine.
//   "not past the lion", "neither the lion nor the snake": never at that crossing.
//   Signs of level 3: every camel reads every sign. If the sentence is true for this camel AT THIS MOMENT it obeys; if not, it goes straight on
//     (or does what "If not, …" / "Otherwise, …" says). "Turn right unless you are thirsty" = everybody who is not thirsty.
//   A thirsty camel drinks at the well and is not thirsty any more; a hungry camel eats at the hay and is not hungry any more.
// Every town is tried out with every way of putting down its signs (table): so the fewest signs are known, an answer always exists, and a child who
// reads only the end of a sentence (or does not see "not", "unless", "until") finds signs that look right and are wrong.
import { turn, DX, DY } from '../camels.js';

export const ROWS = [
  { en: 'Turn left!', vi: 'Rẽ trái, rẽ phải', kind: 'old', goal: 'Được 7 trên 9 điểm', clean: 'Không hiểu nhầm câu nào của khách', skill: 'Thị trấn 3: đúng cả 4 ngay lần đầu',
    idea: { en: "Put signs on the crossings. Left and right are the camel's own!", vi: 'Cắm biển cho lạc đà đọc. Trái, phải là của LẠC ĐÀ!' } },
  { en: 'On the way', vi: 'Ghé dọc đường', kind: 'way', few: 4, goal: 'Được 7 trên 9 điểm', clean: 'Cả 9 lạc đà đi đúng ngay lần đầu', skill: '4 thị trấn dùng số biển ít nhất',
    idea: { en: 'The riders want to do something on the way. Read where they must go first!', vi: 'Đường đi cũng phải đúng, không chỉ nơi đến.' } },
  { en: 'If you are thirsty', vi: 'Biển có chữ "nếu"', kind: 'if', few: 4, goal: 'Được 7 trên 9 điểm', clean: 'Cả 9 lạc đà đi đúng ngay lần đầu', skill: '4 thị trấn dùng số biển ít nhất',
    idea: { en: 'Every camel reads the sign, but only some of them must obey it. Look at the camels!', vi: 'Chỉ con nào ĐÚNG như câu trên biển mới rẽ.' } },
  { en: 'Monkey business', vi: 'Chú khỉ sửa biển', kind: 'swap', few: 4, goal: 'Được 7 trên 9 điểm', clean: 'Cả 9 lạc đà đi đúng ngay lần đầu', skill: '4 thị trấn đúng ngay, không bấm Watch',
    idea: { en: 'A monkey has changed a word on my signs. Find the word and put it right!', vi: 'Khỉ đổi một chữ. Con tìm ra và sửa lại nhé!' } },
  { en: 'One letter for all', vi: 'Một lá thư cho mọi con', kind: 'letter', few: 4, goal: 'Được 7 trên 9 điểm', clean: 'Cả 5 lá thư đúng ngay lần đầu', skill: '4 lá thư ngắn nhất có thể',
    idea: { en: 'One letter for all the camels! Everybody reads it, and everybody must find the party.', vi: 'Chỉ một lá thư, con nào cũng phải tới nơi.' } },
];
export const LEVELS = ROWS;
export const HELPER = { en: 'I will help you a little in every town.', vi: 'Bác Salim làm sẵn giúp con một chỗ đúng ở mỗi thị trấn. Con có muốn không? (Sao kỹ năng để lần sau.)' };
export const NAMES = [];
export const WORDS = 'sandstorm:bão cát|post box:thùng thư|postbox:thùng thư|snake:con rắn|lion:sư tử|hay:cỏ khô|blanket:tấm chăn|blankets:những tấm chăn|thirsty:khát nước|unless:trừ khi|otherwise:nếu không thì|obey:làm theo|obeys:làm theo|postcard:bưu thiếp|biscuits:bánh quy|salty:mặn|neither:cả hai đều không|nor:cũng không|except:trừ ra|rider:người cưỡi|riders:những người cưỡi|carrying:đang chở|crossing:ngã tư|crossings:các ngã tư|monkey:con khỉ|ahead:phía trước|anywhere:bất cứ đâu';
export const TOTAL = 9, NEED = 7, N = 3, CELLS = 9;
export const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');

// ---------------------------------------------------------------- places
/** Where a street ends: 0-2 the top, 3-5 the right side, 6-8 the left side, 9-11 the gates at the bottom. */
export const SAND = 12, DIZZY = 13;
const outOf = (c, r) => (r < 0 ? c : c > 2 ? 3 + r : c < 0 ? 6 + r : 9 + c);
/** The number of the street between two crossings that touch: 0-5 across, 6-11 up and down. */
export const edgeOf = (a, b) => { const [p, q] = a < b ? [a, b] : [b, a]; return q - p === 1 ? Math.floor(p / 3) * 2 + (p % 3) : 6 + (p % 3) * 2 + Math.floor(p / 3); };
export const HOUSES = ['bank', 'cinema', 'museum', 'gym', 'school', 'hotel', 'library', 'café', 'park', 'shop', 'tower'];
/** What stands at a crossing. do / pp / n: what a rider does there; zoo: what he may be afraid of. */
export const THINGS = {
  well: { do: ['get some water', 'drink some water'], pp: ['got some water', 'drunk some water'], n: 'some water', got: 'Water!' }, bread: { do: ['buy some bread'], pp: ['bought some bread'], n: 'some bread', got: 'Bread!' },
  flowers: { do: ['buy some flowers'], pp: ['bought some flowers'], n: 'some flowers', got: 'Flowers!' }, hats: { do: ['buy a hat', 'buy a new hat'], pp: ['bought a hat', 'bought a new hat'], n: 'a new hat', got: 'A hat!' },
  statue: { do: ['see the statue', 'take a photo of the statue'], pp: ['seen the statue', 'taken a photo of the statue'], got: 'Click!' }, 'post box': { do: ['post my letter', 'send a postcard'], pp: ['posted my letter', 'sent a postcard'], got: 'Posted!' },
};
export const ZOO = ['lion', 'snake'], STOPS = Object.keys(THINGS), GOODS = STOPS.filter((k) => THINGS[k].n);
const pick = (a, rnd) => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
const mix = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(rnd() * (i + 1))); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- the signs of level 2
const NTH = ['', 'first', 'second'];
export function waySign(kind, dir, x = null) {
  const s = { kind, dir, mark: kind === 'at' ? x : null, n: kind === 'nth' ? x : 0 };
  if (kind === 'now') { s.text = `Turn ${dir}.`; s.plank = [`Turn ${dir}`]; } else if (kind === 'at') { s.text = `Turn ${dir} at the ${x}.`; s.plank = [`Turn ${dir}`, `at the ${x}`]; }
  else { s.text = `Take the ${NTH[x]} turning on the ${dir}.`; s.plank = [`${NTH[x]} turning`, `on the ${dir}`]; }
  return s;
}
// ---------------------------------------------------------------- the camels and the signs of level 3
/** What can be true for a camel. is: after "you …"; not: the same with not; who: a group of camels. */
export const STATES = {
  dry: { is: 'are thirsty', not: 'are not thirsty', who: 'thirsty camels', adj: 'thirsty', yes: 'is thirsty', no: "isn't thirsty" },
  hungry: { is: 'are hungry', not: 'are not hungry', who: 'hungry camels', adj: 'hungry', yes: 'is hungry', no: "isn't hungry" },
  water: { is: 'are carrying water', not: 'are not carrying water', who: 'camels with water', yes: 'is carrying water', no: "isn't carrying water" },
  red: { is: 'have a red blanket', not: 'do not have a red blanket', who: 'camels with red blankets', yes: 'has a red blanket', no: "doesn't have a red blanket" },
  little: { is: 'are little', not: 'are not little', who: 'little camels', adj: 'little', yes: 'is little', no: "isn't little" },
};
/** How a condition is said. test(camel): true = the camel obeys. half: what somebody sees who does not notice the small word. */
export const CONDS = {
  is: { bands: 'AB', dims: 1, test: (k, d) => k[d], text: (d, act) => [`If you ${STATES[d].is}, ${act}.`, `${cap(act)} if you ${STATES[d].is}.`], plank: (d) => `If ${short(d)}` },
  all: { bands: 'A', dims: 1, test: (k, d) => k[d], text: (d, act) => [`All ${STATES[d].who}, ${act}!`], plank: (d) => `All ${short(d)}` },
  not: { bands: 'AB', dims: 1, neg: true, test: (k, d) => !k[d], text: (d, act) => [`If you ${STATES[d].not}, ${act}.`, `${cap(act)} if you ${STATES[d].not}.`], plank: (d) => `If not ${short(d)}` },
  and: { bands: 'A', dims: 2, test: (k, d, e) => k[d] && k[e], text: (d, act, e) => [`If you ${STATES[d].is} and ${STATES[e].adj}, ${act}.`], plank: (d, e) => `If ${short(d)} and…` },
  unless: { bands: 'B', dims: 1, neg: true, test: (k, d) => !k[d], text: (d, act) => [`${cap(act)} unless you ${STATES[d].is}.`, `Unless you ${STATES[d].is}, ${act}.`], plank: (d) => `Unless ${short(d)}` },
  except: { bands: 'B', dims: 1, neg: true, test: (k, d) => !k[d], text: (d, act) => [`Everybody except ${STATES[d].who}, ${act}!`], plank: (d) => `Except ${short(d)}` },
  either: { bands: 'B', dims: 2, test: (k, d, e) => k[d] || k[e], text: (d, act, e) => [`If you are either ${STATES[d].adj} or ${STATES[e].adj}, ${act}.`], plank: (d, e) => `${short(d)} or…` },
  nand: { bands: '', dims: 2, neg: true, test: (k, d, e) => !(k[d] && k[e]) },
  neither: { bands: 'B', dims: 2, neg: true, test: (k, d, e) => !k[d] && !k[e], text: (d, act, e) => [`If you are neither ${STATES[d].adj} nor ${STATES[e].adj}, ${act}.`], plank: (d) => `Neither ${short(d)}…` },
};
function short(d) { return { dry: 'thirsty', hungry: 'hungry', water: 'water', red: 'red', little: 'little' }[d]; }
const TURN = { left: 'turn left', right: 'turn right' }, FLIP = { left: 'right', right: 'left' };
/** cond: a key of CONDS or null (everybody). other: also a sentence for the camels that it does not fit. */
export function ifSign(cond, dims, dir, { other = false, band = 'A', form = 0 } = {}) {
  const s = { kind: 'if', cond, dims, dir, other: other ? FLIP[dir] : null, id: cond || 'plain' };
  if (!cond) { s.text = `${cap(TURN[dir])}.`; s.plank = [`Turn ${dir}`]; return s; }
  const list = CONDS[cond].text(dims[0], TURN[dir], dims[1]), t = other ? list[0] : list[form % list.length]; s.text = other ? `${t} ${band === 'B' ? 'Otherwise' : 'If not'}, ${TURN[FLIP[dir]]}.` : t;
  const p = CONDS[cond].plank(dims[0], dims[1]); s.plank = [cap(p)]; return s;
}
/** Does the sentence of a sign fit this camel now? mode 'half': small words (not, unless, except, nor) are not noticed; 'none': the condition is not read. */
export function fitsSign(s, k, mode = '') { if (!s.cond || mode === 'none') return true; const C = CONDS[s.cond], v = !!C.test(k, s.dims[0], s.dims[1]); return mode === 'half' && C.neg ? !v : v; }

// ---------------------------------------------------------------- walking
/** One camel's walk. T: { kind, marks: [name or null for each crossing], signs, sand (a street or -1), camels }. at: for each crossing the number of the sign or -1.
 *  Gives { end, vis: the things it came to, in order, edges: bits of the streets, hit: signs that fitted / missed }, with steps (for the picture) when rec is true.
 *  mode: how the signs of level 3 are read (fitsSign); 'dry': as if nobody drank. */
export function walk(T, i, at, rec = false, mode = '') {
  const k = T.camels[i], st = T.kind === 'if' ? { ...k.st } : null, vis = [], steps = rec ? [] : null; let c = k.gate, r = 2, h = 0, mem = -1, left = 0, edges = 0, hit = 0;
  for (let n = 0; n < 40; n++) {
    const x = c + 3 * r, id = at[x], mark = T.marks[x]; let act = null, from = -1, read = -1, fit = null, count = 0, change = null; if (mark) vis.push(mark);
    if (T.kind === 'way') {
      if (id >= 0) { const s = T.signs[id]; read = id; from = id; mem = -1; if (s.kind === 'now' || (s.kind === 'at' && s.mark === mark)) act = s.dir; else { mem = id; left = s.n; } }
      else if (mem >= 0) { const s = T.signs[mem]; from = mem; if (s.kind === 'at') { if (s.mark === mark) { act = s.dir; mem = -1; } } else { count = s.n - left + 1; if (left === 1) { act = s.dir; mem = -1; } else left -= 1; } }
    } else {
      if (mode !== 'dry') { if (mark === 'well' && st.dry) { st.dry = false; change = 'dry'; } else if (mark === 'hay' && st.hungry) { st.hungry = false; change = 'hungry'; } }
      if (id >= 0) { const s = T.signs[id]; read = id; from = id; fit = fitsSign(s, st, mode); act = fit ? s.dir : s.other; hit |= 1 << (id * 2 + (fit ? 0 : 1)); }
    }
    const out = act ? turn(h, act) : h; if (rec) steps.push({ x, c, r, h, out, act, read, id: from, count, fit, change, mark, st: st ? { ...st } : null }); h = out;
    c += DX[h]; r += DY[h]; if (c < 0 || r < 0 || c > 2 || r > 2) return { end: outOf(c, r), vis, edges, hit, steps };
    const e = edgeOf(x, c + 3 * r); edges |= 1 << e; if (T.sand === e) return { end: SAND, vis, edges, hit, steps };
  }
  return { end: DIZZY, vis, edges, hit, steps };
}

// ---------------------------------------------------------------- every way of putting the signs down
const WAYS = new Map();
/** All ways of putting k signs on the free crossings (also only some of them, or none). */
function places(k, free) {
  const id = k + '|' + free.join(''); let out = WAYS.get(id); if (out) return out; out = []; const at = new Int8Array(CELLS).fill(-1);
  const go = (s) => { if (s === k) { out.push(Int8Array.from(at)); return; } go(s + 1); for (const x of free) if (at[x] < 0) { at[x] = s; go(s + 1); at[x] = -1; } }; go(0); if (WAYS.size > 80) WAYS.clear(); WAYS.set(id, out); return out;
}
export const countOf = (at) => at.reduce((n, v) => n + (v >= 0 ? 1 : 0), 0);
/** Free crossings: in level 3 no sign can stand where the well or the hay is. */
export const freeOf = (T) => Array.from({ length: CELLS }, (_, x) => x).filter((x) => T.kind === 'way' || !T.marks[x]);
/** Two signs with the same words: only one order of them is tried. */
function twins(T) { const out = []; T.signs.forEach((s, i) => { for (let j = i + 1; j < T.signs.length; j++) if (T.signs[j].text === s.text) out.push([i, j]); }); return out; }
export function table(T, mode = '') {
  const same = twins(T), rows = []; for (const at of places(T.signs.length, freeOf(T))) {
    if (same.length && same.some(([a, b]) => { const p = at.indexOf(a), q = at.indexOf(b); return q >= 0 && (p < 0 || p > q); })) continue;
    rows.push({ at, n: countOf(at), runs: T.camels.map((_, i) => walk(T, i, at, false, mode)) });
  } return rows;
}

// ---------------------------------------------------------------- what the riders of level 2 want
/** What is wrong with a walk for this rider: null (nothing), 'end', 'zoo', 'miss' or 'order'. The only judge of what is right. */
export function faultOf(q, run) {
  const { vis } = run, in_ = (x) => vis.includes(x); for (const z of [q.z, q.w]) if (z && in_(z)) return 'zoo'; if (run.end !== q.end) return 'end';
  if (q.any) return in_(q.x) || in_(q.y) ? null : 'miss'; if (q.x && !in_(q.x)) return 'miss'; if (q.y && !in_(q.y)) return 'miss';
  return q.order && !(vis.indexOf(q.x) < vis.lastIndexOf(q.y)) ? 'order' : null;
}
export const TYPES = { stop: 'x', avoid: 'z', order: 'xy', neither: 'zw', either: 'nn', both: 'nn', mix: 'xz', grand: 'xyz', already: 'xo' };
/** The sentences. X, Y: "buy some bread"; PX, PY: "bought some bread"; NX, NY: "some bread"; PN, AY: with "any" after a not; Z, W: lion, snake; D: the building; O: what the rider has already done. */
export const SAY = {
  stop: { A: ['I must X before I go to the D.', 'I want to X on my way to the D.', 'First I want to X. Then take me to the D, please.', 'Take me to the D, but I must X first.', "Let's go to the D. Oh, and I must X on the way!"],
    B: ['By the time I get to the D, I must have PX.', "Don't take me to the D until I've PX.", "I can't go to the D unless I X first.", "As soon as I've PX, take me to the D.", "I haven't PN yet. Let me do that before we go to the D."] },
  avoid: { A: ["Take me to the D, but don't go past the Z!", "I'm afraid of the Z. Is there another way to the D?", 'I want to go to the D, but not past the Z.', "I don't like the Z. Find another way to the D, please!"],
    B: ["I'd rather not see the Z on my way to the D.", 'Take me to the D without going past the Z.', "I don't mind which way we go to the D, as long as we don't pass the Z.", 'Last time the Z looked hungry. Take me to the D another way!'] },
  order: { A: ['I want to X and then Y. After that, take me to the D.', 'First I must X, then I must Y. Then we can go to the D.', 'I want to Y after I X. Then take me to the D.', 'Before I Y, I must X. Then take me to the D.'],
    B: ["I'd like to Y after I've PX, and then go to the D.", "I can't AY until I've PX. The D comes last.", "Once I've PX, I want to Y. After that, take me to the D.", "I won't AY before I've PX. Our last stop is the D."] },
  neither: { A: ["I don't want to see the Z or the W. Take me to the D, please.", 'No Z and no W, please! I only want to go to the D.'], B: ['I want to see neither the Z nor the W on my way to the D.', 'I like neither the Z nor the W. Take me to the D another way!'] },
  either: { A: ["I need NX or NY before I go to the D. I don't mind which.", 'I want to take NX or NY to my friend at the D.'], B: ['I need either BX or BY before we get to the D.', 'Either BX or BY will be enough. Then take me to the D.'] },
  both: { A: ['I need NX and NY for my friend at the D.', 'My friend at the D wants NX and NY. Can we get them on the way?'], B: ['I need both BX and BY before I go to the D.', 'I want to get not only BX but also BY. Then take me to the D.'] },
  mix: { A: ["I want to X on my way to the D, but I don't want to see the Z.", "I must X before I go to the D. Please don't go past the Z!"], B: ["Let me X before we go to the D, but I'd rather not meet the Z.", "Don't take me to the D until I've PX, and stay away from the Z!"] },
  grand: { A: ["First I want to X, and then Y. The D comes last. Don't go past the Z!", 'Before I Y, I must X. Then take me to the D, but not past the Z!'], B: ["Once I've PX, I'd like to Y. The D comes last. I'd rather not see the Z.", "I can't AY until I've PX. Then take me to the D without going past the Z."] },
  already: { B: ["I've already PO. I only need to X before I go to the D.", "I've PO, but I haven't PN yet. Let me do that, then take me to the D."] },
};
/** Turns a pattern into a sentence, and remembers which words belong to what: { text, hot: { end, x, y, z, order } }. */
export function sentence(type, no, band, q, form = 0) {
  const one = (l) => l[form % l.length], X = q.x && THINGS[q.x], Y = q.y && THINGS[q.y], O = q.o && THINGS[q.o], put = { D: q.house, X: X && one(X.do), PX: X && one(X.pp), PN: X && one(X.pp).replace('got some ', 'drunk some ').replace('some ', 'any '), BX: X && X.n && X.n.replace('some ', ''), BY: Y && Y.n && Y.n.replace('some ', ''), Y: Y && one(Y.do), AY: Y && one(Y.do).replace('some ', 'any '), PY: Y && one(Y.pp), NX: X && X.n, NY: Y && Y.n, Z: q.z, W: q.w, PO: O && one(O.pp) };
  const s = SAY[type][band][no], text = cap(s.replace(/\b(PX|PN|PY|AY|NX|NY|BX|BY|PO|X|Y|Z|W|D)\b/g, (m) => put[m])), have = (l) => l.filter((x) => x && text.toLowerCase().includes(x.toLowerCase()));
  return { text, hot: { end: have(['the ' + q.house]), x: have([put.PX, put.PN, put.NX, put.X, put.BX]).slice(0, 1), y: have([put.PY, put.NY, put.Y, put.AY, put.BY]).slice(0, 1), z: have(['the ' + q.z, 'No ' + q.z]).slice(0, 1), w: have(['the ' + q.w, 'no ' + q.w]).slice(0, 1), order: have(['after that', 'once', 'after', 'before', 'until', 'and then', 'first']).slice(0, 1) } };
}
/** Can a rider who went this way have wanted this? Gives the wish, or null. vis: the things on the way; here: all things in the town. */
function wish(type, vis, here, rnd) {
  const got = mix([...new Set(vis)].filter((x) => THINGS[x]), rnd), out = mix(here.filter((x) => ZOO.includes(x) && !vis.includes(x)), rnd), goods = got.filter((x) => THINGS[x].n);
  if (type === 'stop') return got.length ? { x: got[0] } : null; if (type === 'avoid') return out.length ? { z: out[0] } : null; if (type === 'neither') return out.length > 1 ? { z: out[0], w: out[1] } : null;
  if (type === 'grand' && !out.length) return null; if (type === 'order' || type === 'grand') { const l = got.filter((x) => vis.indexOf(x) === vis.lastIndexOf(x)).sort((a, b) => vis.indexOf(a) - vis.indexOf(b)); return l.length > 1 ? { x: l[0], y: l[1], order: true, ...(type === 'grand' ? { z: out[0] } : {}) } : null; }
  if (type === 'both') return goods.length > 1 ? { x: goods[0], y: goods[1] } : null; if (type === 'either') { const o = mix(here.filter((x) => GOODS.includes(x) && !vis.includes(x)), rnd)[0]; return goods.length && o ? { x: goods[0], y: o, any: true } : null; }
  if (type === 'mix') return got.length && out.length ? { x: got[0], z: out[0] } : null; const o = mix(here.filter((x) => THINGS[x] && !vis.includes(x)), rnd)[0]; return got.length && o ? { x: got[0], o } : null;
}

// ---------------------------------------------------------------- the plan of a visit
/** One row for each town. n: camels, k: signs in the tray, min: how few signs can do it, marks: things at the crossings, types / conds: a kind for each camel / sign,
 *  back: the sign "Turn back" is new and needed; storm: when the gate opens for the first time, one street closes; news: a camel changes at the gate; eat: the well or the hay is needed. */
export const PLAN = {
  way: [
    { n: 2, k: 3, min: [2, 2], marks: 3, types: { A: [['stop', 'stop']], B: [['stop', 'stop']] } },
    { n: 2, k: 3, min: [2, 2], marks: 4, lazy: 0.4, types: { A: [['avoid', 'stop']], B: [['avoid', 'already'], ['avoid', 'stop']] } },
    { n: 1, k: 4, min: [1, 3], marks: 5, lazy: 0.4, storm: true, types: { A: [['either'], ['neither'], ['both']], B: [['either'], ['neither'], ['both']] } },
    { n: 1, k: 4, min: [2, 3], marks: 5, lazy: 0.4, back: true, types: { A: [['order']], B: [['order']] } },
    { n: 2, k: 4, min: [2, 3], marks: 5, lazy: 0.4, maybe: 0.4, types: { A: [['mix', 'order'], ['mix', 'both']], B: [['mix', 'order'], ['mix', 'both']] } },
    { n: 1, k: 4, min: [3, 3], marks: 5, lazy: 0.34, maybe: 0.5, types: { A: [['grand']], B: [['grand']] } },
  ],
  if: [
    { n: 2, k: 2, min: [1, 2], conds: { A: ['is', 'all'], B: ['is', 'unless'] }, gates: 1 },
    { n: 1, k: 3, min: [2, 2], eat: true, conds: { A: ['is', 'all', 'not'], B: ['unless', 'not', 'is'] }, gates: 1 },
    { n: 2, k: 3, min: [2, 2], neg: true, conds: { A: ['not', 'is', 'all'], B: ['unless', 'except', 'not'] }, gates: 1 },
    { n: 1, k: 3, min: [2, 3], neg: true, conds: { A: ['and', 'not'], B: ['neither', 'either', 'except'] }, gates: 1 },
    { n: 1, k: 3, min: [2, 3], eat: true, conds: { A: ['is', 'not', 'and'], B: ['unless', 'neither', 'either'] }, gates: 1 },
    { n: 2, k: 3, min: [2, 3], news: true, neg: true, conds: { A: ['not', 'is', 'and'], B: ['neither', 'unless', 'except', 'either'] }, gates: 1 },
  ],
  // level 4. kind: riders or camels, words: how many words the monkey has changed, slots: what kind of words, again: he comes back at the gate
  swap: [
    { kind: 'way', n: 2, k: 3, words: 1, marks: 4, slots: [['mark'], ['dir']], types: { A: [['stop', 'stop']], B: [['stop', 'stop']] } },
    { kind: 'if', n: 2, k: 3, words: 1, slots: [['cond']] },
    { kind: 'way', n: 1, k: 4, words: 1, marks: 5, again: true, slots: [['place']], types: { A: [['order'], ['mix']], B: [['order'], ['mix']] } },
    { kind: 'if', n: 1, k: 3, words: 1, eat: true, slots: [['cond']] },
    { kind: 'way', n: 1, k: 4, words: 2, marks: 5, slots: [['dir', 'place'], ['place', 'place']], types: { A: [['order'], ['mix']], B: [['order'], ['mix']] } },
    { kind: 'if', n: 2, k: 3, words: 2, slots: [['cond', 'dir'], ['cond', 'cond']] },
  ],
  // level 5. n: camels (doors: so many of them start at a house), k: lines to choose from, min: the shortest letter, conds: a line with a condition is needed, pts: points
  letter: [
    { n: 2, doors: 0, k: 5, min: [3, 3], marks: 2, kinds: ['step', 'turn', 'turn', 'at', 'to', 'last'], conds: [], pts: 1 },
    { n: 2, doors: 0, k: 6, min: [3, 4], marks: 3, kinds: ['step', 'turn', 'turn', 'at', 'to', 'last'], conds: ['at'], pts: 2 },
    { n: 2, doors: 1, k: 6, min: [3, 4], marks: 3, kinds: ['step', 'turn', 'turn', 'at', 'at', 'to', 'last'], conds: { A: ['gate', 'see'], B: ['gate'] }, pts: 2, guest: true },
    { n: 2, doors: 1, k: 6, min: [3, 4], marks: 3, kinds: ['step', 'turn', 'turn', 'at', 'to', 'last'], conds: ['ifat', 'see', 'gate', 'from'], pts: 2 },
    { n: 3, doors: 1, k: 6, min: [4, 4], marks: 3, kinds: ['step', 'turn', 'turn', 'at', 'to', 'last'], conds: ['both', 'see', 'gate', 'from'], pts: 2 },
  ],
};
export const townsOf = (level) => PLAN[ROWS[level - 1].kind];

// ---------------------------------------------------------------- making a town
const houses = (rnd) => mix(HOUSES, rnd).slice(0, 9);
/** The least number of signs, the good ways, and what a child finds who reads half: { sols, min, best }. */
export function study(T, rows = table(T)) { const sols = rows.filter((w) => w.runs.every((r, i) => right(T, i, r))), min = sols.reduce((m, w) => Math.min(m, w.n), 9); return { rows, sols, min, best: sols.filter((w) => w.n === min) }; }
/** Is camel i right with this walk? */
export const right = (T, i, run) => (T.kind === 'way' ? !faultOf(T.camels[i].q, run) : run.end === T.camels[i].end);
/** The two small things that are easily not read: which comes first, and what the rider is afraid of. */
const OVER = [{ max: 0.6, on: (q) => q.order, read: (q) => ({ ...q, order: false }) }, { max: 0.6, on: (q) => q.z, read: (q) => ({ ...q, z: null, w: null }) }];
const share = (part, all) => (all.length ? part.length / all.length : 1);

function wayTown(no, band, rnd, want, past) {
  const P = PLAN.way[no], T = { kind: 'way', no, band, marks: Array(CELLS).fill(null), signs: [], sand: -1, camels: [], houses: houses(rnd), back: false };
  const types = mix(pick(want.length ? [...P.types[band].filter((l) => l.some((t) => want.includes(t))), ...P.types[band]].slice(0, 1) : P.types[band], rnd), rnd), zoo = types.includes('neither') ? 2 : types.some((t) => t === 'avoid' || t === 'mix' || t === 'grand') ? 1 : 0;
  const here = [...mix(ZOO, rnd).slice(0, zoo), ...mix(types.some((t) => t === 'either' || t === 'both') ? [...mix(GOODS, rnd).slice(0, 3), ...mix(STOPS, rnd)].filter((x, i, a) => a.indexOf(x) === i) : STOPS, rnd)].slice(0, P.marks); mix([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd).slice(0, P.marks).forEach((x, i) => { T.marks[x] = here[i]; });
  const gates = mix([0, 1, 2], rnd).slice(0, P.n).sort(); T.camels = gates.map((gate) => ({ gate }));
  const dir = () => (rnd() < 0.5 ? 'left' : 'right'), l = dir(), back = P.back || (!!P.maybe && rnd() < P.maybe), at = () => waySign('at', dir(), pick(here, rnd)), far = () => (band === 'B' && rnd() < 0.5 ? waySign('nth', dir(), rnd() < 0.7 ? 2 : 1) : at());
  T.signs = P.k === 2 ? [waySign('now', l), waySign('now', FLIP[l])] : [waySign('now', l), rnd() < 0.6 ? waySign('now', FLIP[l]) : waySign('now', l)]; if (back) T.signs.push(waySign('now', 'back')); while (T.signs.length < P.k) T.signs.push(far()); if (new Set(T.signs.map((s) => s.text)).size < T.signs.length - (T.signs[0].text === T.signs[1].text ? 1 : 0)) return null;
  T.signs = mix(T.signs, rnd); const rows = table(T), size = P.min[0] + (P.min[1] > P.min[0] && rnd() < 0.6 ? 1 : 0), free = rows.find((w) => !w.n);
  const turnsBack = (w) => T.signs.some((s, j) => s.dir === 'back' && w.at.includes(j)), fine = (w) => { const e = w.runs.map((r) => r.end); return e.every((x, i) => x < 9 && x !== free.runs[i].end && e.indexOf(x) === i) && (!back || turnsBack(w)); };
  const by = new Map(), keyOf = (w) => w.runs.map((r) => r.end).join(); for (const w of rows) { const id = keyOf(w); if (by.has(id)) by.get(id).push(w); else by.set(id, [w]); }
  const other = (w) => by.get(keyOf(w)).some((o) => o.n <= w.n && o.runs.some((r, i) => r.vis.join() !== w.runs[i].vis.join()));
  for (const w of mix(rows.filter((x) => x.n === size && fine(x) && (!no || other(x))), rnd).slice(0, 40)) for (let go = 0; go < 3; go++) {
    const ends = w.runs.map((r) => r.end), arrive = by.get(keyOf(w)); T.camels.forEach((k, i) => { const q = wish(types[i], w.runs[i].vis, here, rnd); k.q = q && { ...q, type: types[i], end: ends[i], house: T.houses[ends[i]] }; }); if (T.camels.some((k) => !k.q)) break; if (P.n > 1 && T.camels[0].q.x && T.camels[0].q.x === T.camels[1].q.x && rnd() < 0.8) continue;
    // whoever reads only where the riders want to go finds signs that bring them there, mostly on a wrong way; each rider's wish matters
    const sols = arrive.filter((b) => b.runs.every((r, i) => right(T, i, r))), min = sols.reduce((m, b) => Math.min(m, b.n), 9), S = { sols, min, best: sols.filter((b) => b.n === min) }; if (min < P.min[0] || min > P.min[1] || S.best.length > 9 || (P.back && share(S.best.filter(turnsBack), S.best) < 0.5)) continue;
    const few = arrive.filter((b) => b.n <= min), good = few.filter((b) => sols.includes(b)); if (share(good, few) > (P.lazy || 0.5) || (no && !T.camels.every((k, i) => arrive.some((b) => b.n <= min + 1 && faultOf(k.q, b.runs[i]))))) continue;
    // whoever does not notice the order ("before", "until"), or the lion, finds a way that looks right to him and is wrong
    if (!OVER[types.includes('grand') ? 'some' : 'every']((over) => !T.camels.some((k) => over.on(k.q)) || share(good, few.filter((b) => b.runs.every((r, i) => !faultOf(over.read(T.camels[i].q), r)))) <= over.max)) continue;
    // left for right is wrong
    const flip = { ...T, signs: T.signs.map((s) => ({ ...s, dir: FLIP[s.dir] || s.dir })) }; if (S.best.some((b) => T.camels.every((_, i) => right(flip, i, walk(flip, i, b.at))))) continue;
    if (P.storm) { T.closing = closings(T, S); if (!T.closing.length || share(S.best.filter((b) => T.closing.some((c) => c.hits(b))), S.best) < 1 || share(S.sols.filter((b) => T.closing.some((c) => c.hits(b))), S.sols) < 0.6) continue; }
    T.camels.forEach((k) => { const list = SAY[k.q.type][band].map((_, i) => i), fresh = list.filter((i) => !past.has(k.q.type + i)), no1 = pick(fresh.length ? fresh : list, rnd); past.add(k.q.type + no1); Object.assign(k.q, sentence(k.q.type, no1, band, k.q, Math.floor(rnd() * 2)), { id: 'w_' + k.q.type }); });
    T.min = S.min; T.best = S.best.map((b) => b.at); T.sols = S.sols.map((b) => b.at); return T;
  } return null;
}
/** The streets that a storm can close: between two things, and there is still a good way. */
function closings(T, S) {
  const out = []; for (let x = 0; x < CELLS; x++) for (const y of [x % 3 < 2 ? x + 1 : -1, x < 6 ? x + 3 : -1]) if (y >= 0 && T.marks[x] && T.marks[y]) { const e = edgeOf(x, y), bit = 1 << e, left = S.sols.filter((w) => !w.runs.some((r) => r.edges & bit)); if (left.length && left.some((w) => w.n <= 3)) out.push({ e, a: T.marks[x], b: T.marks[y], left: left.map((w) => w.at), hits: (w) => w.runs.some((r) => r.edges & bit) }); } return out;
}

/** What a sign of level 3 means: the same for two sentences that say the same. */
const SAME = { is: '+', all: '+', not: '-', unless: '-', except: '-', and: '&', either: '|', neither: '0' }, sense = (s) => (s.cond ? SAME[s.cond] : '') + [...s.dims].sort().join() + s.dir + (s.other || '');
const DIMS = ['dry', 'hungry', 'water', 'red', 'little'];
function ifTown(no, band, rnd, want, past) {
  const P = PLAN.if[no], T = { kind: 'if', no, band, marks: Array(CELLS).fill(null), signs: [], sand: -1, camels: [], houses: houses(rnd) }, list = P.conds[band], main = pick(want.filter((w) => list.includes(w)).concat(list).slice(0, want.some((w) => list.includes(w)) ? 1 : 9), rnd), eat = P.eat ? pick(['dry', 'hungry'], rnd) : null;
  const gates = P.gates === 1 ? Array(P.n).fill(pick([0, 1, 2], rnd)) : (() => { const [a, b] = mix([0, 1, 2], rnd); return [a, b].sort(); })();
  T.camels = gates.map((gate) => ({ gate, st: Object.fromEntries(DIMS.map((d) => [d, rnd() < (d === 'little' ? (P.n > 1 ? 0.25 : 0) : 0.5)])) })); if (T.camels.filter((k) => k.st.little).length > 1) return null; if (T.camels.some((k, i) => T.camels.some((o, j) => j > i && DIMS.filter((d) => o.st[d] !== k.st[d]).length < 1))) return null;
  if (eat) { T.marks[pick([0, 1, 2, 3, 4, 5], rnd)] = eat === 'dry' ? 'well' : 'hay'; }
  const dir = () => (rnd() < 0.5 ? 'left' : 'right'), dimsOf = (c) => (CONDS[c].dims === 2 ? mix(['dry', 'hungry'], rnd) : [eat && rnd() < 0.8 ? eat : pick(P.n > 1 ? DIMS : DIMS.slice(0, 4), rnd)]), make = (c) => { const d = dimsOf(c), other = ['is', 'and'].includes(c) && rnd() < (no ? 0.34 : 0); return ifSign(c, d, dir(), { other, band, form: Math.floor(rnd() * 2) }); };
  T.signs = [make(main)]; while (T.signs.length < P.k) { const v = rnd(); T.signs.push(v < 0.3 ? ifSign(null, [], dir(), {}) : make(pick(list, rnd))); } if (new Set(T.signs.map(sense)).size < T.signs.length || T.signs.filter((s) => !s.cond).length > 1 || T.signs.some((s) => s.dims.includes('little') && !T.camels.some((k) => k.st.little))) return null; T.signs = mix(T.signs, rnd);
  const rows = table(T), half = table(T, 'half'), none = table(T, 'none'), dry = eat ? table(T, 'dry') : null, free = rows.find((w) => !w.n), size = P.min[0] + (P.min[1] > P.min[0] && rnd() < 0.6 ? 1 : 0);
  const fine = (w) => { const e = w.runs.map((r) => r.end); return e.every((x, i) => x < 9 && e.indexOf(x) === i) && e.filter((x, i) => x === free.runs[i].end).length < Math.min(2, P.n); };
  for (const w of mix(rows.filter((x) => x.n === size && fine(x)), rnd).slice(0, 40)) {
    const ends = w.runs.map((r) => r.end); T.camels.forEach((k, i) => { k.end = ends[i]; k.house = T.houses[ends[i]]; });
    const S = study(T, rows); if (S.min < P.min[0] || S.min > P.min[1] || S.best.length > 8) continue;
    // one sign does different things: in every shortest way some sign fits one camel and not another
    const both = (b) => T.signs.some((_, j) => b.runs.some((r) => r.hit >> (j * 2) & 1) && b.runs.some((r) => r.hit >> (j * 2 + 1) & 1)); if (P.n > 1 && !S.best.every(both)) continue; if (!S.best.some((b) => T.signs.some((s, j) => s.cond === main && b.at.includes(j)))) continue;
    const looks = (rows_) => rows_.filter((b) => b.n && b.n <= S.min && b.runs.every((r, i) => r.end === ends[i])), good = (l) => l.filter((b) => T.camels.every((_, i) => right(T, i, walk(T, i, b.at)))), h = looks(half), v = looks(none); if (h.length && share(good(h), h) > (P.neg ? 0.6 : CONDS[main].neg ? 0.5 : 1)) continue; if (v.length && share(good(v), v) > (P.n > 1 ? 0.4 : 0.6)) continue;
    if (eat) { const need = S.best.filter((b) => T.camels.some((_, i) => !right(T, i, walk(T, i, b.at, false, 'dry')))); if (share(need, S.best) < (P.n > 1 ? 1 : 0.5)) continue; }
    if (dry && P.n > 1 && !dry.some((b) => b.n && b.n <= S.min + 1 && b.runs.every((r, i) => r.end === ends[i]))) continue;
    if (P.news) { T.changes = changes(T, S, band); if (!T.changes.length || share(S.sols.filter((b) => T.changes.some((c) => c.hits(b))), S.sols) < 1) continue; }
    T.min = S.min; T.best = S.best.map((b) => b.at); T.sols = S.sols.map((b) => b.at); for (const s of T.signs) past.add(s.id); T.main = main; return T;
  } return null;
}
/** What can happen to a camel at the gate, so that the same signs still have an answer, but another one. */
const NEWS = {
  dry0: { A: (n) => `Oh no! Camel ${n} has drunk all my tea. It isn't thirsty any more!`, B: (n) => `Oh no! Camel ${n} has drunk all my tea. It is no longer thirsty!` }, hungry0: { A: (n) => `Hey! Camel ${n} has eaten my lunch. It isn't hungry any more!`, B: (n) => `Hey! Camel ${n} has eaten my lunch. It is no longer hungry!` },
  dry1: { A: (n) => `Camel ${n} has eaten a box of salty biscuits. Now it is thirsty!`, B: (n) => `Camel ${n} has eaten a box of salty biscuits. It has become thirsty!` }, water1: { A: (n) => `Wait! Camel ${n}, please take this water with you.`, B: (n) => `Wait! Camel ${n}, would you mind taking this water with you?` },
  red1: { A: (n) => `It's cold tonight. Camel ${n}, take my red blanket!`, B: (n) => `It's going to be cold tonight. Camel ${n} has been given my red blanket!` },
};
function changes(T, S, band) {
  const out = []; T.camels.forEach((k, i) => { for (const id of Object.keys(NEWS)) { const d = id.slice(0, -1), v = id.endsWith('1'); if (k.st[d] === v || !T.signs.some((s) => s.dims && s.dims.includes(d))) continue; const t = { ...T, camels: T.camels.map((o, j) => (j === i ? { ...o, st: { ...o.st, [d]: v } } : o)) }, left = study(t); if (!left.sols.length || left.min > 3) continue; const ok = new Set(left.sols.map((w) => w.at)); out.push({ i, d, v, id, text: NEWS[id][band](i + 1), min: left.min, left: left.sols.map((w) => w.at), best: left.best.map((w) => w.at), hits: (w) => ![...ok].some((o) => o.join() === w.at.join()) }); } }); return out;
}
/** Makes a town a little at a time. want: kinds that were missed before; past: a Set of sentence patterns that this visit has already used. */
export function townMaker(level, no, grade = 6, rnd = Math.random, want = [], past = new Set()) {
  const kind = ROWS[level - 1].kind, band = bandOf(grade), wants = want.map((w) => w.replace(/^[wc]_/, '')); let i = 0, T = null; const one = () => ({ way: wayTown, if: ifTown, swap: swapTown, letter: letterTown })[kind](no, band, rnd, i < (kind === 'letter' ? 4000 : 500) ? wants : [], past);
  // level 5: the kind of line that this letter is about is chosen once, and not twice in a visit
  if (kind === 'letter') { const all = condsOf(PLAN.letter[no], band), miss = all.filter((c) => wants.includes(c)), fresh = all.filter((c) => !past.has('m_' + c)); if (all.length) wants.splice(0, 9, pick(miss.length ? miss : fresh.length ? fresh : all, rnd)); }
  return { tick(n = 4) { for (let j = 0; j < n && !T; j++) { i += 1; T = one(); } return !!T; }, now() { while (!T) this.tick(50); return T; }, get tries() { return i; } };
}
export const makeTown = (level, no, grade = 6, rnd = Math.random, want = [], past = new Set()) => townMaker(level, no, grade, rnd, want, past).now();

// ---------------------------------------------------------------- level 4: the signs stand already, but a monkey has changed a word
/** Signs made of words that can be changed. {0}: a word with a choice, {#}: a word that stays. k: what kind of word it is. */
export const FORMS = {
  now: { say: 'Turn {0}.', k: ['dir'] }, at: { say: 'Turn {0} at the {1}.', k: ['dir', 'mark'] }, nth: { say: 'Take the {0} turning on the {1}.', k: ['n', 'dir'] },
  be: { say: 'If you {0} {1}, turn {2}.', k: ['neg', 'dim', 'dir'], neg: ['are', "aren't"] }, load: { say: 'Camels {0} {#}, turn {1}!', k: ['neg', 'dir'], neg: ['with', 'without'] }, two: { say: 'If you are thirsty {0} hungry, turn {1}.', k: ['op', 'dir'] },
  un: { say: '{0} you are {1}, turn {2}.', k: ['neg', 'dim', 'dir'], neg: ['If', 'Unless'] }, un2: { say: '{0} you are thirsty {1} hungry, turn {2}.', k: ['neg', 'op', 'dir'], neg: ['If', 'Unless'] },
};
const DIM = { thirsty: 'dry', hungry: 'hungry', little: 'little' }, LOAD = { water: 'water', red: 'a red blanket' }, COND = ['neg', 'dim', 'op'], MADE = new Map();
/** The sign for these words: the same fields as waySign and ifSign, so that walk() reads it. */
export function wordSign(form, v, opts, fix = '') {
  const id = [form, fix, ...v].join('|'); let made = MADE.get(id); if (!made) {
    const F = FORMS[form], get = (k) => v[F.k.indexOf(k)], text = F.say.replace(/\{(.)\}/g, (_, x) => (x === '#' ? LOAD[fix] : v[+x])), dir = get('dir'); made = { form, fix, text, dir };
    if (/^(now|at|nth)$/.test(form)) Object.assign(made, { kind: form, mark: form === 'at' ? get('mark') : null, n: form === 'nth' ? NTH.indexOf(get('n')) : 0 });
    else { const neg = F.k.includes('neg') && get('neg') === F.neg[1], two = F.k.includes('op'); Object.assign(made, { kind: 'if', dims: two ? ['dry', 'hungry'] : [fix || DIM[get('dim')]], other: null, cond: two ? (get('op') === 'and' ? (neg ? 'nand' : 'and') : neg ? 'neither' : 'either') : neg ? 'not' : 'is' }); } if (MADE.size > 2000) MADE.clear(); MADE.set(id, made);
  } return { ...made, v, opts };
}
/** The words of a sign as pieces: { t: text } or { slot, t, tail }. */
export const pieces = (s) => FORMS[s.form].say.replace('{#}', LOAD[s.fix] || '').split(' ').map((w) => { const m = /^\{(\d)\}(.*)$/.exec(w); return m ? { slot: +m[1], t: s.v[+m[1]], tail: m[2] } : { t: w }; });
/** The same signs with one word more or less changed. */
export const setWord = (T, s, k, v) => ({ ...T, signs: T.signs.map((g, i) => (i === s ? wordSign(g.form, g.v.map((w, j) => (j === k ? v : w)), g.opts, g.fix) : g)) });
export const changedFrom = (T, base = T.base) => T.signs.flatMap((s, i) => s.v.map((w, k) => (w === base[i][k] ? null : [i, k])).filter(Boolean));
const wordsOf = (signs) => signs.map((s) => [...s.v]), allRight = (T) => T.camels.every((_, i) => right(T, i, walk(T, i, T.at)));
/** Every way to change at most max words of the monkey's signs: { n, T, list }. This is the exact list of what a child can do. */
export function changesOf(T, max) {
  const from = { ...T, signs: T.signs.map((s, i) => wordSign(s.form, T.base[i], s.opts, s.fix)) }, slots = from.signs.flatMap((s, i) => s.v.map((_, k) => [i, k])), out = [{ n: 0, T: from, list: [] }];
  const go = (U, j, n, list) => { if (n === max) return; for (let q = j; q < slots.length; q++) { const [i, k] = slots[q]; for (const v of from.signs[i].opts[k]) if (v !== from.signs[i].v[k]) { const V = setWord(U, i, k, v), l = [...list, [i, k, v]]; out.push({ n: n + 1, T: V, list: l }); go(V, q + 1, n + 1, l); } } }; go(from, 0, 0, []); return out;
}
/** What is right in a town of level 4, and the towns that a careless reader would be happy with. */
export function studyWords(T, max = T.words) { const all = changesOf(T, max), sols = all.filter((w) => allRight(w.T)), min = sols.reduce((m, w) => Math.min(m, w.n), 9); return { all, sols, min, best: sols.filter((w) => w.n === min) }; }

function swapTown(no, band, rnd, want, past) {
  const P = PLAN.swap[no], way = P.kind === 'way', T = { kind: P.kind, swap: true, no, band, marks: Array(CELLS).fill(null), signs: [], sand: -1, camels: [], houses: houses(rnd), words: P.words, at: new Int8Array(CELLS).fill(-1) }, dir = () => (rnd() < 0.5 ? 'left' : 'right');
  const types = way ? mix(pick(want.length ? [...P.types[band].filter((l) => l.some((t) => want.includes(t))), ...P.types[band]].slice(0, 1) : P.types[band], rnd), rnd) : null; let here = [];
  if (way) {
    const zoo = types.some((t) => t === 'avoid' || t === 'mix' || t === 'grand') ? 1 : 0; here = [...mix(ZOO, rnd).slice(0, zoo), ...mix(STOPS, rnd)].slice(0, P.marks); const cells = mix([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd); here.forEach((m, i) => { T.marks[cells[i]] = m; });
    T.camels = mix([0, 1, 2], rnd).slice(0, P.n).sort().map((gate) => ({ gate })); while (T.signs.length < P.k) { const v = rnd(), form = v < 0.3 ? 'now' : v < 0.72 ? 'at' : 'nth', w = form === 'now' ? [dir()] : form === 'at' ? [dir(), pick(here, rnd)] : [pick(['first', 'second'], rnd), dir()]; T.signs.push(wordSign(form, w, null)); }
  } else {
    const gate = pick([0, 1, 2], rnd), eat = P.eat ? pick(['dry', 'hungry'], rnd) : null; T.camels = Array.from({ length: P.n }, () => ({ gate, st: Object.fromEntries(DIMS.map((d) => [d, rnd() < (d === 'little' ? (P.n > 1 ? 0.3 : 0) : 0.5)])) })); if (T.camels.filter((k) => k.st.little).length > 1 || (P.n > 1 && DIMS.every((d) => T.camels[0].st[d] === T.camels[1].st[d]))) return null; if (eat) T.marks[pick([0, 1, 2, 3, 4, 5], rnd)] = eat === 'dry' ? 'well' : 'hay';
    const small = T.camels.some((k) => k.st.little), dims = small ? ['thirsty', 'hungry', 'little'] : ['thirsty', 'hungry'], forms = band === 'A' ? ['be', 'be', 'load', 'two', 'now'] : ['un', 'un', 'load', 'un2', 'now'];
    while (T.signs.length < P.k) { const form = pick(forms, rnd), F = FORMS[form]; if (form === 'now' && T.signs.some((s) => s.form === 'now')) continue; T.signs.push(wordSign(form, F.k.map((k) => (k === 'dir' ? dir() : k === 'neg' ? pick(F.neg, rnd) : k === 'dim' ? pick(dims, rnd) : pick(['and', 'or'], rnd))), null, form === 'load' ? pick(['water', 'red'], rnd) : '')); }
    T.dims = dims; if (T.signs.some((s) => s.cond === 'nand')) return null;
  }
  if (new Set(T.signs.map((s) => s.text)).size < T.signs.length - (way ? 1 : 0)) return null; // a sign after the other goes to a crossing that a camel comes to
  for (let i = 0; i < P.k; i++) { const way1 = walk(T, i % P.n, T.at, true).steps.map((x) => x.x).filter((x) => T.at[x] < 0 && (way || !T.marks[x])); if (!way1.length) return null; T.at[pick(way1, rnd)] = i; }
  // the plan of Salim: everybody comes to another house, and every sign is read
  const runs = T.camels.map((_, i) => walk(T, i, T.at, true)), ends = runs.map((r) => r.end), read = new Set(runs.flatMap((r) => r.steps.filter((x) => x.read >= 0).map((x) => x.read))); if (ends.some((e, i) => e >= 9 || ends.indexOf(e) !== i) || read.size < P.k || runs.some((r) => r.steps.length > 9)) return null;
  const wishes = () => { const l = T.camels.map((k, i) => { const q = wish(types[i], runs[i].vis, here, rnd); return q && { ...q, type: types[i], end: ends[i], house: T.houses[ends[i]] }; }); if (l.some((q) => !q) || (P.n > 1 && l[0].x && l[0].x === l[1].x)) return false; T.camels = T.camels.map((k, i) => ({ ...k, q: l[i] })); return true; };
  if (way) { if (!wishes()) return null; } else { T.camels.forEach((k, i) => { k.end = ends[i]; k.house = T.houses[ends[i]]; }); if (P.n > 1 && !T.signs.some((_, j) => runs.some((r) => r.hit >> (j * 2) & 1) && runs.some((r) => r.hit >> (j * 2 + 1) & 1))) return null; }
  // the monkey: which words can stand in each place, and which he has changed
  const slots = []; T.signs = T.signs.map((s, i) => { const opts = FORMS[s.form].k.map((k, j) => (k === 'dir' ? (s.form === 'now' && way ? ['left', 'right', 'back'] : ['left', 'right']) : k === 'n' ? ['first', 'second'] : k === 'op' ? ['and', 'or'] : k === 'neg' ? FORMS[s.form].neg : k === 'dim' ? T.dims : (() => { const o = [s.v[j], ...mix(here.filter((m) => m !== s.v[j]), rnd).slice(0, 3)]; return here.filter((m) => o.includes(m)); })())); FORMS[s.form].k.forEach((k, j) => slots.push({ i, j, k })); return wordSign(s.form, s.v, opts, s.fix); });
  T.plan = wordsOf(T.signs); for (let go = 0; go < 12; go++) { if (way && go % 3 === 2 && !wishes()) continue; const U = monkeyAt(T, P, slots, rnd, way, no); if (U) { if (way) say(U, band, rnd, past); return U; } } return null;
}
/** The monkey changes words in Salim's plan; null if the town is then too easy, has no single answer, or has no wrong answer that looks right. */
function monkeyAt(T0, P, slots, rnd, way, no) {
  const kinds = pick(P.slots, rnd), fits = (k, l) => (l === 'cond' ? COND.includes(k) : l === 'place' ? k === 'mark' || k === 'n' : k === l), took = [];
  for (const l of kinds) { const s = pick(slots.filter((q) => fits(q.k, l) && !took.some((o) => o.i === q.i)), rnd); if (!s) return null; took.push(s); } let B = T0; for (const s of took) B = setWord(B, s.i, s.j, pick(B.signs[s.i].opts[s.j].filter((v) => v !== T0.plan[s.i][s.j]), rnd)); const T = { ...B }; T.base = wordsOf(B.signs); T.took = took.map((s) => [s.i, s.j]);
  const S = studyWords(T); if (S.min !== P.words || S.best.length > (P.words === 1 ? 2 : 3) || S.sols.some((w) => w.T.signs.some((s) => s.cond === 'nand'))) return null; const bad = T.camels.filter((_, i) => !right(B, i, walk(B, i, T.at))).length; if (!no && bad !== 1) return null;
  // whoever reads only where they want to go, or does not see a small word, finds another word that looks right to him
  const looks = (mode, ok) => S.all.filter((w) => w.n === S.min && w.T.camels.every((k, i) => ok(k, walk(w.T, i, T.at, false, mode)))), good = (l) => share(l.filter((w) => S.sols.includes(w)), l);
  if (way) { const e = looks('', (k, r) => r.end === k.q.end); if (no && good(e) > 0.5) return null; if (T.camels.some((k) => k.q.z) && !e.some((w) => w.T.camels.every((k, i) => { const f = faultOf(k.q, walk(w.T, i, T.at)); return !f || f === 'zoo' || f === 'order'; }) && !S.sols.includes(w))) return null; }
  else { const h = looks('half', (k, r) => r.end === k.end); if (T.signs.some((s) => CONDS[s.cond]?.neg) && h.length && good(h) > 0.6) return null; const v = looks('none', (k, r) => r.end === k.end); if (v.length && good(v) > 0.6) return null; if (P.eat && S.best.some((w) => w.T.camels.every((_, i) => right(w.T, i, walk(w.T, i, T.at, false, 'dry'))))) return null; }
  if (P.n > 1 && no && !T.camels.every((_, i) => S.all.some((w) => w.n <= S.min && right(w.T, i, walk(w.T, i, T.at)) && !S.sols.includes(w)))) return null;
  if (P.again) { T.tricks = []; for (const q of slots) if (!took.some((o) => o.i === q.i)) for (const v of T.signs[q.i].opts[q.j]) if (v !== T.plan[q.i][q.j] && !allRight(setWord(T, q.i, q.j, v))) T.tricks.push([q.i, q.j, v]); if (new Set(T.tricks.map((x) => x[0])).size < 2 || !S.sols.every((w) => T.tricks.some(([i, k, v]) => !w.list.some(([a]) => a === i) && !allRight(setWord(w.T, i, k, v))))) return null; }
  return settle(T, S);
}
function settle(T, S = studyWords(T)) { T.min = S.min; T.best = S.best.map((w) => wordsOf(w.T.signs)); T.sols = S.sols.map((w) => wordsOf(w.T.signs)); return T; }
/** Gives every rider of a town a sentence that this visit has not used yet. */
function say(T, band, rnd, past) { T.camels.forEach((k) => { const list = SAY[k.q.type][band].map((_, i) => i), fresh = list.filter((i) => !past.has(k.q.type + i)), no1 = pick(fresh.length ? fresh : list, rnd); past.add(k.q.type + no1); Object.assign(k.q, sentence(k.q.type, no1, band, k.q, Math.floor(rnd() * 2)), { id: 'w_' + k.q.type }); }); }
/** The monkey comes back when the child opens the gate: another word is changed on a sign that the child has not touched. He tells where it is not. */
export function trickFor(T, rnd = Math.random) {
  const mine = changedFrom(T), free = T.tricks.filter(([i, k]) => !mine.some(([a, b]) => a === i && b === k)), calm = free.filter(([i]) => !mine.some(([a]) => a === i)), hurt = calm.filter((x) => !allRight(setWord(T, ...x))), [i, k, v] = pick(hurt.length ? hurt : calm.length ? calm : free, rnd), base = T.base.map((w, a) => w.map((x, b) => (a === i && b === k ? v : x))), not = mix(T.signs.map((_, a) => a).filter((a) => a !== i), rnd).sort((a, b) => mine.some(([m]) => m === b) - mine.some(([m]) => m === a)).slice(0, 2).sort().map((a) => a + 1);
  const text = T.band === 'B' ? `Hee hee! I've just changed another word. It is on neither sign ${not[0]} nor sign ${not[1]}!` : `Hee hee! I've just changed another word. It isn't on sign ${not[0]} or sign ${not[1]}!`; const U = { ...setWord({ ...T, base }, i, k, v), words: T.words + 1, tricks: null, news: { text } }; return { text, i, k, v, not, U: settle(U) };
}
/** What the monkey had written: "well" for "statue". */
export const monkeyWords = (T) => T.base.flatMap((w, i) => w.map((v, k) => (v === T.plan[i][k] ? null : { i, k, was: v, plan: T.plan[i][k] })).filter(Boolean));

/** What is said when everybody is at the right place: which words the monkey had written, if the child has put the old words back. */
export function cured(T) { const l = monkeyWords(T), same = T.signs.every((s, i) => s.v.join() === T.plan[i].join()); return same ? `The monkey wrote ${l.map((x) => `"${x.was}" for "${x.plan}"`).join(' and ')}. Everybody is happy again!` : 'Everybody is at the right place. Your words work, too!'; }

// ---------------------------------------------------------------- level 5: one letter for all
/** The camels stand on a crossing and look into the town. Each reads the letter line after line; every line is obeyed before the next one is read.
 *  "the next / the last crossing on your road": straight ahead. "Walk to the well": the well must be straight ahead (or under its feet). A house is the end: nobody reads on in there. */
export const GATE0 = 9, startOf = (from) => (from >= GATE0 ? { x: 6 + from - GATE0, h: 0 } : from < 3 ? { x: from, h: 2 } : from < 6 ? { x: 2 + 3 * (from - 3), h: 3 } : { x: 3 * (from - 6), h: 1 });
export const LINES = {
  step: { A: ['Go to the next crossing.'], B: ['Go as far as the next crossing.'] }, last: { A: ['Go to the last crossing on your road.'], B: ['Keep going as far as the last crossing.'] }, turn: { A: ['Turn W.'], B: ['Turn W.'] },
  to: { A: ['Walk to the M.', 'Go straight on to the M.'], B: ['Keep walking until you reach the M.', 'Go straight on until you see the M next to you.'].slice(0, 1) }, at: { A: ['Walk to the M and turn W.'], B: ['Keep going, and turn W when you reach the M.'] },
  end: { A: ['Go into the house at the end of your road.'], B: ["Don't stop until you have reached a house."] },
  ifat: { A: ['If you are at the M, turn W.'], B: ['Turn W unless you are at the M.'] }, both: { A: ['If you are at the M, turn W. If not, turn V.'], B: ['At the M, turn W. Anywhere else, turn V.'] },
  see: { A: ['If you can see the M in front of you, turn W.'], B: ['Unless you can see the M ahead of you, turn W.'] },
  gate: { A: ['If you started at a gate, turn W.'], B: ['Unless you started at a gate, turn W.'] }, from: { A: ['If you came from the H, turn W.'], B: ['All except the camel from the H, turn W!'] },
};
export const MARKS5 = ['well', 'statue', 'post box', 'flowers', 'lion', 'snake'];
export function letterLine(kind, band, { dir = '', mark = '', house = '', from = -1 } = {}, form = 0) { const l = LINES[kind][band], no = band === 'B' && /^(ifat|see|gate|from)$/.test(kind); return { kind, dir, mark, from, no, text: l[form % l.length].replace(/\b[MWVH]\b/g, (m) => ({ M: mark, W: dir, V: FLIP[dir], H: house })[m]) }; }
const on = (x, h) => { const c = x % 3 + DX[h], r = Math.floor(x / 3) + DY[h]; return c < 0 || r < 0 || c > 2 || r > 2 ? -1 : c + 3 * r; }, doorOf = (x, h) => outOf(x % 3 + DX[h], Math.floor(x / 3) + DY[h]);
/** One camel reads the letter: { end, steps: [{ line, from, path, h0, h, skip, lost, in }], fault }. fault: null, 'lost' (a line it cannot obey), 'short' (still in the street), 'end' (a wrong house). */
export function readLetter(T, i, letter) {
  const k = T.camels[i], s = startOf(k.from), steps = []; let { x, h } = s, end = -1, fault = null, same = false;
  for (let n = 0; n < letter.length && end < 0 && !fault; n++) {
    const l = T.lines[letter[n]], st = { line: n, card: letter[n], from: x, path: [], h0: h, h, skip: false, lost: false, in: -1 }; steps.push(st); const fwd = () => { const y = on(x, h); if (y < 0) return false; x = y; st.path.push(x); return true; };
    if (l.kind === 'step') st.lost = !fwd(); else if (l.kind === 'last') { while (fwd()); } else if (l.kind === 'end') { while (fwd()); end = doorOf(x, h); st.in = end; }
    else if (l.kind === 'to' || l.kind === 'at') { if (T.marks[x] === l.mark) same = true; else { let y = x; while (y >= 0 && T.marks[y] !== l.mark) y = on(y, h); if (y < 0) st.lost = true; else while (x !== y) fwd(); } if (l.kind === 'at' && !st.lost) h = turn(h, l.dir); }
    else if (l.kind === 'turn') h = turn(h, l.dir);
    else { let v; if (l.kind === 'see') { let y = on(x, h); while (y >= 0 && T.marks[y] !== l.mark) y = on(y, h); v = y >= 0; if (T.marks[x] === l.mark) same = true; } else v = l.kind === 'gate' ? k.from >= GATE0 : l.kind === 'from' ? k.from === l.from : T.marks[x] === l.mark; if (l.kind === 'both') h = turn(h, v ? l.dir : FLIP[l.dir]); else if (v !== l.no) h = turn(h, l.dir); else st.skip = true; }
    st.h = h; if (st.lost) fault = 'lost';
  }
  if (!fault) fault = end < 0 ? 'short' : end === T.goal ? null : 'end'; return { end, x, h, steps, fault, ok: !fault, same };
}
const LETTERS = new Map();
/** Every letter of at most max lines from n cards. */
export function letters(n, max) { const id = n * 10 + max; let out = LETTERS.get(id); if (out) return out; out = []; const go = (l) => { if (l.length) out.push(l); if (l.length === max) return; for (let i = 0; i < n; i++) if (!l.includes(i)) go([...l, i]); }; go([]); LETTERS.set(id, out); return out; }
export const MAXLINES = 4;
export function studyLetter(T) { const all = letters(T.lines.length, MAXLINES), sols = all.filter((l) => T.camels.every((_, i) => readLetter(T, i, l).ok)), min = sols.reduce((m, l) => Math.min(m, l.length), 9); return { all, sols, min, best: sols.filter((l) => l.length === min) }; }
const condsOf = (P, band) => P.conds[band] || P.conds;
function letterTown(no, band, rnd, want, past) {
  const P = PLAN.letter[no], size = P.n + (P.guest ? 1 : 0), T = { kind: 'letter', no, band, marks: Array(CELLS).fill(null), lines: [], camels: [], houses: houses(rnd), sand: -1 }, dir = () => (rnd() < 0.5 ? 'left' : 'right');
  // the camels at the gates have the first numbers, from left to right
  const gates = mix([9, 10, 11], rnd), doors = mix([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd), froms = [...gates.slice(0, size - P.doors), ...doors.slice(0, P.doors)]; if (new Set(froms.map((f) => startOf(f).x)).size < size) return null; T.camels = froms.sort((a, b) => (b >= GATE0) - (a >= GATE0) || a - b).map((from) => ({ from }));
  const used = froms.map((f) => startOf(f).x), here = mix(MARKS5, rnd).slice(0, P.marks), cells = mix([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !used.includes(x)), rnd); here.forEach((m, i) => { T.marks[cells[i]] = m; });
  const make = (kind) => { const from = pick(froms.filter((f) => f < 9).concat(P.doors ? [] : [-1]), rnd); const mark = pick(here, rnd); if ((kind === 'from' && from < 0) || (mark === 'post box' && /^(see|both)$/.test(kind))) return null; return letterLine(kind, band, { dir: kind === 'turn' && rnd() < 0.1 ? 'back' : dir(), mark, from, house: from >= 0 ? T.houses[from] : '' }, Math.floor(rnd() * 2)); };
  const conds = condsOf(P, band), must = pick(want.length && conds.some((c) => want.includes(c)) ? conds.filter((c) => want.includes(c)) : conds.length ? conds : [null], rnd), herd = T.camels; let aim = -1, sure = null;
  // first a letter that brings all of them to one house, then lines that do not belong to it
  for (let go = 0; go < 60 && !sure; go++) { const size1 = pick(P.min, rnd), l = [...mix([...(must ? [must] : []), ...mix(P.kinds, rnd)].slice(0, size1 - 1), rnd), 'end'].map(make); if (l.some((x) => !x) || new Set(l.map((x) => x.text)).size < l.length) continue; const U = { ...T, lines: l, goal: -2 }, ends = herd.map((_, i) => readLetter(U, i, l.map((_, j) => j)).end); if (ends[0] >= 0 && ends[0] < 9 && !froms.includes(ends[0]) && ends.every((e) => e === ends[0])) { sure = l; aim = ends[0]; } } if (!sure) return null;
  const more = [...sure]; for (let go = 0; go < 20 && more.length < P.k; go++) { const l = make(pick(P.kinds, rnd)); if (l && !more.some((x) => x.text === l.text)) more.push(l); } if (more.length < P.k) return null; T.lines = mix(more, rnd);
  const all = letters(P.k, MAXLINES), runs = all.map((l) => herd.map((_, i) => readLetter({ ...T, goal: -2 }, i, l)));
  for (const goal of [aim]) for (let late = P.guest ? herd.length - 1 : -1; late >= -1; late--) {
    if (P.guest && late < 0) break; const who = herd.map((_, i) => i).filter((i) => i !== late), good = (l) => all.map((_, j) => (l.every((i) => runs[j][i].end === goal) ? j : -1)).filter((j) => j >= 0), ok = good(who); if (!ok.length) continue;
    const least = (l) => { const min = Math.min(...l.map((j) => all[j].length)); return { min, best: l.filter((j) => all[j].length === min) }; }, { min, best } = least(ok); if (min < P.min[0] || min > P.min[1] || best.length > 3 || best.some((j) => who.some((i) => runs[j][i].same))) continue;
    if (must && !P.guest && !best.every((j) => all[j].some((c) => T.lines[c].kind === must))) continue;
    // a letter that is right for one camel only: there must be some
    const one = who.map((i) => all.filter((l, j) => l.length <= min && runs[j][i].end === goal && !ok.includes(j)).length); if (Math.max(...one) < (no && !P.guest ? 2 : 1) || (no > 1 && Math.min(...one) < (no < 3 ? 1 : 2)) || share(best, best.concat(Array(Math.max(...one)).fill(0))) > (no && !P.guest ? 0.4 : 0.5)) continue;
    if (P.guest) { const ok3 = good(herd.map((_, i) => i)); if (!ok3.length || best.some((j) => ok3.includes(j))) continue; const q = least(ok3); if (q.best.length > 5 || q.best.some((j) => runs[j].some((r) => r.same))) continue; T.guests = [{ from: herd[late].from, sols: ok3.map((j) => all[j]), min: q.min, best: q.best.map((j) => all[j]) }]; }
    past.add('m_' + must); T.camels = who.map((i) => herd[i]); return Object.assign(T, { goal, house: T.houses[goal], sols: ok.map((j) => all[j]), min, best: best.map((j) => all[j]), main: must || 'to', pts: P.pts });
  } return null;
}
/** The guest who wants to come as well when the letter is ready. */
export function guestFor(T, rnd = Math.random) {
  const q = T.guests[0], at = q.from >= GATE0 ? `at the ${['left', 'middle', 'right'][q.from - GATE0]} gate` : `from the ${T.houses[q.from]}`, B = T.band === 'B';
  const text = pick(B ? [`Wait! The camel ${at} would like to come, too. Will the letter work for it as well?`, `Stop! I've forgotten the camel ${at}. It has to read the same letter!`] : [`Wait! The camel ${at} wants to come, too. It will read the same letter!`, `Stop! We forgot the camel ${at}. It gets the same letter!`], rnd);
  return { text, from: q.from, U: { ...T, camels: [...T.camels, { from: q.from, late: true }], sols: q.sols, min: q.min, best: q.best, guests: null } };
}
/** Points of a town of level 5: every camel that does not come costs one; from the third town on the second letter gives one point less. */
export const letterPoints = (T, go, ok) => { const n = T.camels.length, p = Math.max(0, T.pts - (n - ok)); return go === 1 || T.pts === 1 || T.no === 1 ? p : Math.min(p, T.pts - 1); };
/** One line that says why camel i did not come: { text, line }. */
export function whyLetter(T, i, run, length = 0) {
  const no = `Camel ${i + 1}`, st = run.steps[run.steps.length - 1], l = st && T.lines[st.card], n = st ? st.line + 1 : 0;
  if (run.fault === 'lost') return { text: l.kind === 'step' ? `${no} read line ${n}, but there was no other crossing on its road.` : `${no} read line ${n}, but there was no ${l.mark} on its road.`.replace('was no flowers', 'were no flowers'), line: st.line };
  if (run.fault === 'short') return { text: `${no} read the whole letter, but it is still in the street.`, line: -1 };
  const c = run.steps.find((s) => s.skip), h = T.houses[run.end]; if (run.end >= GATE0) return { text: `At line ${n}, ${no.toLowerCase()} walked out of the gate. There is no house at that end!`, line: st.line }; if (n < length) return { text: `Line ${n} took ${no.toLowerCase()} into the ${h}, so it never read line ${n + 1}.`, line: st.line }; if (c) return { text: `Line ${c.line + 1} was not for ${no.toLowerCase()}. It came to the ${h}, not to the party.`, line: c.line };
  return { text: `${no} obeyed every line and came to the ${h}. The party is at the ${T.house}!`, line: -1 };
}

// ---------------------------------------------------------------- the easy first try, not counted
export function trial(level, grade = 6) {
  const band = bandOf(grade), marks = Array(CELLS).fill(null);
  if (level === 4) {
    marks[3] = 'well'; marks[5] = 'statue'; const T = { kind: 'way', swap: true, no: -1, trial: true, band, marks, sand: -1, words: 1, at: new Int8Array(CELLS).fill(-1), signs: [wordSign('now', ['left'], [['left', 'right']])], houses: ['museum', 'park', 'bank', 'café', 'cinema', 'gym', 'hotel', 'school', 'shop'], camels: [{ gate: 1, q: { type: 'stop', x: 'well', end: 7, house: 'school', id: 'w_stop' } }] }; T.at[4] = 0; Object.assign(T.camels[0].q, sentence('stop', 1, 'A', T.camels[0].q)); T.plan = wordsOf(T.signs); T.base = [['right']]; T.signs = [wordSign('now', ['right'], [['left', 'right']])]; return settle(T);
  }
  if (level === 5) { marks[4] = 'statue'; const T = { kind: 'letter', no: -1, trial: true, band, marks, sand: -1, camels: [{ from: 10 }, { from: 11 }], houses: ['bank', 'park', 'hotel', 'café', 'cinema', 'gym', 'library', 'shop', 'school'], goal: 8, house: 'school', pts: 0, main: 'to', lines: [letterLine('turn', band, { dir: 'right' }), letterLine('end', band), letterLine('turn', band, { dir: 'left' })] }, S = studyLetter(T); return Object.assign(T, { sols: S.sols, min: S.min, best: S.best }); }
  if (level === 2) { marks[3] = 'well'; marks[5] = 'statue'; const T = { kind: 'way', no: -1, trial: true, band, marks, sand: -1, signs: [waySign('now', 'left')], houses: ['museum', 'park', 'bank', 'café', 'cinema', 'gym', 'hotel', 'school', 'shop'], camels: [{ gate: 1, q: { type: 'stop', x: 'well', end: 7, house: 'school', id: 'w_stop' } }] }; Object.assign(T.camels[0].q, sentence('stop', 1, 'A', T.camels[0].q)); return done(T); }
  const st = { dry: false, hungry: false, water: false, red: false, little: false }, T = { kind: 'if', no: -1, trial: true, band, marks, sand: -1, signs: [ifSign('is', ['dry'], 'left', { band })], houses: ['museum', 'hotel', 'bank', 'café', 'cinema', 'gym', 'library', 'park', 'shop'], camels: [{ gate: 1, st: { ...st, dry: true, red: true }, end: 7, house: 'park' }, { gate: 1, st: { ...st, hungry: false }, end: 1, house: 'hotel' }] }; return done(T);
}
function done(T) { const S = study(T); T.min = S.min; T.best = S.best.map((b) => b.at); T.sols = S.sols.map((b) => b.at); return T; }

// ---------------------------------------------------------------- the surprises at the gate
/** Level 2: which street the storm closes: one that the child's signs use, if there is one that leaves a good way. keep: a sign the helper has put down ([crossing, sign]). */
export function stormFor(T, at, rnd = Math.random, keep = null) {
  const used = T.camels.reduce((m, _, i) => m | walk(T, i, at).edges, 0), ok = T.closing.filter((c) => !keep || c.left.some((w) => w[keep[0]] === keep[1])), all = ok.length ? ok : T.closing, hit = all.filter((c) => used & (1 << c.e)), c = pick(hit.length ? hit : all, rnd), [a, b] = rnd() < 0.5 ? [c.a, c.b] : [c.b, c.a];
  const text = T.band === 'B' ? pick([`The street between the ${a} and the ${b} has been closed by the storm.`, `You can no longer walk straight from the ${a} to the ${b}. There is too much sand!`], rnd) : pick([`Sand has closed the street between the ${a} and the ${b}.`, `There is a lot of sand between the ${a} and the ${b}. No camel can walk there!`], rnd);
  return { e: c.e, text, a, b, left: c.left, min: Math.min(...c.left.map(countOf)) };
}
/** Level 3: what happens to a camel. */
export function newsFor(T, at, rnd = Math.random, keep = null) { const w = { at }, ok = T.changes.filter((c) => !keep || c.left.some((o) => o[keep[0]] === keep[1])), all = ok.length ? ok : T.changes, hit = all.filter((c) => c.hits(w)); return pick(hit.length ? hit : all, rnd); }
/** The town after the surprise. */
export function after(T, ev) { return T.kind === 'way' ? { ...T, sand: ev.e, sols: ev.left, min: ev.min, best: ev.left.filter((w) => countOf(w) === ev.min), closing: null, news: ev } : { ...T, camels: T.camels.map((k, i) => (i === ev.i ? { ...k, st: { ...k.st, [ev.d]: ev.v } } : k)), sols: ev.left, min: ev.min, best: ev.best, changes: null, news: ev }; }

// ---------------------------------------------------------------- judging
/** All the walks for a set of signs. */
export const runTown = (T, at) => T.camels.map((k, i) => { const r = walk(T, i, at, true); return { ...r, ok: right(T, i, r), fault: T.kind === 'way' ? faultOf(k.q, r) : r.end === k.end ? null : 'end' }; });
/** Points for a town: the second go gives at most all but one; in the first town a child is still learning, so mending counts more there. */
export const points = (no, go, ok, n, first = 0) => (go === 1 || n === 1 || (no === 0 && first > 0) ? ok : Math.min(ok, n - 1));
export const houseAt = (T, end) => (end < 9 ? T.houses[end] : null);
/** One line that says why camel i is wrong, and which words of its rider decided it: { text, marks, sign }. It never says what to do instead. */
export function why(T, i, run) {
  const k = T.camels[i], no = `Camel ${i + 1}`, h = houseAt(T, run.end), q = k.q;
  if (run.end === SAND) return { text: `${no} met a street full of sand. Nobody can walk there!`, marks: [], sign: -1 };
  if (run.end === DIZZY) return { text: `Your signs sent ${no.toLowerCase()} round and round!`, marks: [], sign: -1 };
  if (T.kind === 'way') {
    if (run.fault === 'zoo') { const z = run.vis.includes(q.z) ? 'z' : 'w'; return { text: `${no} went past the ${q[z]}! Its rider was very afraid.`, marks: q.hot[z], sign: -1 }; }
    if (run.fault === 'end') return { text: h ? `${no} is at the ${h}. Its rider didn't want to go there.` : `${no} walked out of the town.`, marks: q.hot.end, sign: lastSign(run) };
    if (run.fault === 'order') return { text: `${no} came to the ${q.y} too early. What must its rider do first?`, marks: q.hot.order, sign: -1 };
    if (q.any) return { text: `${no} found the ${q.house}, but its rider has nothing in his bag.`.replace('his', 'the'), marks: [...q.hot.x, ...q.hot.y], sign: -1 };
    const m = run.vis.includes(q.x) ? 'y' : 'x'; return { text: `${no} found the ${q.house}, but it never came to the ${q[m]}.`, marks: q.hot[m], sign: -1 };
  }
  const s = run.steps.filter((x) => x.read >= 0), where = h ? `came to the ${h}` : 'left the town'; if (!s.length) return { text: `${no} read no sign, so it went straight on.`, marks: [], sign: -1 };
  const x = s[s.length - 1], sg = T.signs[x.read]; if (!sg.cond) return { text: `Sign ${x.read + 1} is for everybody, so ${no.toLowerCase()} turned ${sg.dir} and ${where}.`, marks: [], sign: x.read };
  const gone = (e) => !x.st[e] && run.steps.some((o) => o.change === e && o.x !== x.x), said = sg.dims.map((e) => STATES[e][x.st[e] ? 'yes' : 'no'] + (gone(e) ? ' any more' : '')), was = sg.dims.length > 1 && x.st[sg.dims[0]] !== x.st[sg.dims[1]] && /^(and|nand|neither|either)$/.test(sg.cond) ? `${said[0]} but it ${said[1]}` : sg.dims.length > 1 ? said.join(' and it ') : said[0];
  const did = x.act ? `turned ${x.act}` : 'went straight on'; return { text: `${no} ${was}, so at sign ${x.read + 1} it ${did}.`, marks: [], sign: x.read };
}
const lastSign = (run) => { const s = run.steps.filter((x) => x.act); return s.length ? s[s.length - 1].id : -1; };

/** Tasks for a second reader (tests/deep_print.mjs). */
export function sample(level, grade, rnd) {
  if (level < 2) return []; const out = [], past = new Set(), GRID = ['top left', 'top middle', 'top right', 'middle left', 'centre', 'middle right', 'bottom left', 'bottom middle', 'bottom right'], put = (w) => [...w].map((v, x) => (v >= 0 ? `${v + 1} on ${GRID[x]}` : '')).filter(Boolean).join(', ');
  const words = (T, w) => w.flatMap((v, i) => v.map((x, k) => (x === T.base[i][k] ? '' : `sign ${i + 1}: "${T.base[i][k]}" -> "${x}"`))).filter(Boolean).join(' and '), said = (T, all) => (T.swap ? all.map((w) => words(T, w)) : all.map((l) => l.map((x) => x + 1).join(' '))).join(' OR ');
  townsOf(level).forEach((_, no) => { const T = makeTown(level, no, grade, rnd, [], past); if (level > 3) { out.push({ id: `${ROWS[level - 1].kind}${no + 1}`, ask: describe(T, GRID), answer: T.swap ? said(T, T.sols) : `fewest ${T.min}: ${said(T, T.best)}` + (T.sols.length > T.best.length ? `; longer: ${said(T, T.sols.filter((l) => l.length > T.min))}` : '') + (T.guests ? `. With the guest, fewest ${T.guests[0].min}: ${said(T, T.guests[0].best)}` : '') }); return; } out.push({ id: `${ROWS[level - 1].kind}${no + 1}`, ask: describe(T, GRID), answer: `fewest ${T.min}: ` + T.best.map(put).join(' OR ') }); }); return out;
}
export function describe(T, GRID) {
  const H = T.houses, S = (k) => DIMS.map((d) => STATES[d][k.st[d] ? 'yes' : 'no']).join(', ');
  const place = `houses: top ${H.slice(0, 3).join(' | ')}; right side from the top ${H.slice(3, 6).join(' | ')}; left side from the top ${H.slice(6, 9).join(' | ')}. Crossings: ${T.marks.map((m, x) => (m ? `${m} at ${GRID[x]}` : '')).filter(Boolean).join(', ') || 'nothing'}. `, start = (from) => { const s = startOf(from); return `on the ${GRID[s.x]} crossing, looking ${['up', 'right', 'down', 'left'][s.h]} (it came from the ${from >= GATE0 ? 'gate below' : H[from]})`; };
  if (T.kind === 'letter') return `${place}The party is at the ${T.house}. ${T.camels.map((k, i) => `Camel ${i + 1} stands ${start(k.from)}.`).join(' ')}${T.guests ? ` GUEST (in the second question): one more camel ${start(T.guests[0].from)}.` : ''} Lines: ${T.lines.map((l, i) => `(${i + 1}) ${l.text}`).join(' ')}`;
  if (T.swap) return `${place}${T.camels.map((k, i) => `Camel ${i + 1} comes in at the bottom ${['left', 'middle', 'right'][k.gate]} gate, walking up: ${T.kind === 'way' ? `"${k.q.text}"` : `goes to the ${k.house}; it ${S(k)}.`}`).join(' ')} The signs now (${T.words} ${T.words === 1 ? 'word is' : 'words are'} wrong; words that can be changed stand in [ ] with everything that can stand there): ${T.signs.map((s, i) => `(${i + 1}, on ${GRID[T.at.indexOf(i)]}) ${pieces(s).map((p) => (p.slot === undefined ? p.t : `[${p.t}: ${s.opts[p.slot].join('/')}]${p.tail}`)).join(' ')}`).join(' ')}`;
  return `houses: top ${H.slice(0, 3).join(' | ')}; right side from the top ${H.slice(3, 6).join(' | ')}; left side from the top ${H.slice(6, 9).join(' | ')}. Crossings: ${T.marks.map((m, x) => (m ? `${m} at ${GRID[x]}` : '')).filter(Boolean).join(', ') || 'nothing'}. ` + T.camels.map((k, i) => `Camel ${i + 1} comes in at the bottom ${['left', 'middle', 'right'][k.gate]} gate, walking up: ${T.kind === 'way' ? `"${k.q.text}"` : `goes to the ${k.house}; it ${S(k)}.`}`).join(' ') + ' Signs: ' + T.signs.map((s, i) => `(${i + 1}) ${s.text}`).join(' ');
}
