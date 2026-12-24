// (24/12, turn 151) Firefly Path: words, sentences, pictures and stars (docs/KE_HOACH_TRO_DEN_LONG.md, section 7). A child draws a path through fireflies with words: any
// English sentence that is true in the picture. No canvas in here; the board is ui/deep/fireflies.js. Four parts:
//   1 LEX and the grammar: start() / feed(state, word) follow a sentence word by word, so the first word that cannot come next is known
//   2 the pictures (scenes): who is where, does what, wears what; judge(ast, world) says T true, M a kind person would say true, F false, U good English that is not in here
//   3 imagine(ast, world): the picture does what a false sentence says
//   4 the wishes and the boards of 5 x 5 words, each searched completely (search) before the child sees it
export const WISHES = 6, NEED = 5, SCORE = 20, SIDE = 5, MAXLEN = 13, PAY = { word: 5, first: 20, star: 10, second: 10 };
const ROWS = [
  { en: 'Make it true', vi: 'Nói cho đúng tranh', idea: { en: 'Draw a path through the words. Make a sentence that is true in the picture!', vi: 'Nối các từ cạnh nhau thành một câu đúng với tranh!' }, goal: 'Đúng 5 trên 6 câu ngay lần đầu', clean: 'Đúng cả 6 câu ngay lần đầu', skill: 'Hai câu dài từ 8 từ trở lên' },
  { en: 'One more light', vi: 'Thêm một vế', idea: { en: 'A star word joins two sentences. A longer sentence gives more light!', vi: 'Từ có ngôi sao (and, but…) nối thêm một vế, đèn sáng hơn.' }, goal: 'Đúng 5 trên 6 câu ngay lần đầu', clean: 'Đúng cả 6 câu ngay lần đầu', skill: 'Hai câu dài từ 10 từ trở lên' },
  { en: 'Then and now', vi: 'Đêm qua, đêm nay', idea: { en: 'There are two pictures now. Last night it was. Tonight it is!', vi: 'Có hai tranh: đêm qua thì dùng was, were; đêm nay thì dùng is, are.' }, goal: 'Đúng 5 trên 6 câu ngay lần đầu', clean: 'Đúng cả 6 câu ngay lần đầu', skill: 'Ba câu nối đêm qua với đêm nay' },
  { en: 'Six lanterns', vi: 'Sáu chiếc đèn số', idea: { en: 'Seven words light lantern 7. Each lantern can only be lit once!', vi: 'Câu có mấy từ thì đèn mang số đó sáng. Mỗi đèn chỉ thắp một lần!' }, goal: 'Đúng 5 trên 6 câu ngay lần đầu', clean: 'Đúng cả 6 câu ngay lần đầu', skill: 'Thắp lần lượt từ đèn to xuống đèn nhỏ' },
  { en: 'The Firefly Queen', vi: 'Nữ hoàng Đom Đóm', idea: { en: "Each thing you name is a jewel for the Queen's crown. Never name a thing twice!", vi: 'Mỗi thứ con gọi tên là một viên ngọc cho Nữ hoàng. Không gọi tên thứ nào hai lần!' }, goal: 'Đúng 5 trên 6 câu ngay lần đầu', clean: 'Đúng cả 6 câu ngay lần đầu', skill: 'Vương miện có từ 14 viên ngọc' },
];
export const LEVELS = ROWS;
export { ROWS };
export const WORDS = 'moth:bướm đêm|firefly:đom đóm|fireflies:đom đóm|glow:toả sáng|awake:còn thức|asleep:đang ngủ', NAMES = ['Twinkle'];
export const HELPER = { en: 'Shall I light the first two words of a sentence for you?', vi: 'Twinkle thắp sáng sẵn hai từ đầu của một câu đúng (màn này sẽ không tính sao kỹ năng).' };
export const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');

// ================================================================ 1 words and grammar
/** The animals: plural, Vietnamese, colours they come in (the first is their own), how big a common one is, where they may be, what they can hold or wear on. */
export const KIND = {
  frog: { pl: 'frogs', vi: 'con ếch', cols: ['green'], big: 0.9, at: ['pond', 'log', 'rock', 'under'], can: 1 },
  owl: { pl: 'owls', vi: 'con cú', cols: ['brown'], big: 1, at: ['branch', 'log', 'rock', 'sky'], can: 1, bird: 1 },
  duck: { pl: 'ducks', vi: 'con vịt', cols: ['yellow', 'white'], big: 0.95, at: ['pond', 'log', 'under'], can: 1, bird: 1 },
  rabbit: { pl: 'rabbits', vi: 'con thỏ', cols: ['white', 'brown'], big: 1, at: ['log', 'under', 'behind', 'rock'], can: 1 },
  cat: { pl: 'cats', vi: 'con mèo', cols: ['orange', 'black', 'white'], big: 1.05, at: ['log', 'under', 'branch', 'rock', 'behind'], can: 1 },
  dog: { pl: 'dogs', vi: 'con chó', cols: ['brown', 'white'], big: 1.15, at: ['under', 'log', 'rock'], can: 1 },
  dragon: { pl: 'dragons', vi: 'con rồng', cols: ['green', 'purple'], big: 1.15, at: ['under', 'log', 'behind'], can: 1 },
  sheep: { pl: 'sheep', vi: 'con cừu', cols: ['white'], big: 1.15, at: ['under', 'log'], can: 1 },
  bird: { pl: 'birds', vi: 'con chim', cols: ['blue', 'red', 'yellow'], big: 0.8, at: ['branch', 'sky', 'rock', 'log'], can: 0, bird: 1 },
};
export const PLACES = { pond: 'cái ao', log: 'khúc gỗ', rock: 'tảng đá', tree: 'cái cây' };
export const THINGS = { hat: ['hats', 'mũ', 'wear'], scarf: ['scarves', 'khăn', 'wear'], umbrella: ['umbrellas', 'ô', 'hold'], balloon: ['balloons', 'bóng bay', 'hold'], lantern: ['lanterns', 'đèn lồng', 'hold'], book: ['books', 'sách', 'read'], apple: ['apples', 'quả táo', 'eat'], carrot: ['carrots', 'cà rốt', 'eat'], cake: ['cakes', 'bánh', 'eat'] };
export const COLOURS = ['red', 'blue', 'yellow', 'green', 'white', 'black', 'brown', 'orange', 'purple'];
const SIZE = ['big', 'small'], MOOD = ['happy', 'sad'], STATE = ['asleep', 'awake'], NUM = { one: 1, two: 2, three: 3, four: 4 };
export const DOING = { sitting: 'ngồi', sleeping: 'ngủ', singing: 'hát', reading: 'đọc sách', eating: 'ăn', swimming: 'bơi', flying: 'bay', jumping: 'nhảy', fishing: 'câu cá', wearing: 'mặc', holding: 'cầm' };
const PREP = ['in', 'on', 'under', 'behind', 'next to', 'near', 'over', 'above'], JOIN = ['and', 'but', 'because', 'so', 'while', 'although'], NOWS = ['now', 'tonight'], PASTS = ['last night'];
export const STARS = JOIN, VERBS = /^(is|are|was|were|has|have|looks?|has moved|have moved|used to)$|n.t$/;
/** One entry for each noun form: { n, num: 'sg' | 'pl', what: 'animal' | 'place' | 'thing' }. */
const NOUN = new Map(); for (const [n, k] of Object.entries(KIND)) { NOUN.set(n, { n, num: n === k.pl ? 'both' : 'sg', what: 'animal' }); if (n !== k.pl) NOUN.set(k.pl, { n, num: 'pl', what: 'animal' }); }
for (const n of Object.keys(PLACES)) { NOUN.set(n, { n, num: 'sg', what: 'place' }); NOUN.set(n + 's', { n, num: 'pl', what: 'place' }); } for (const [n, [pl]] of Object.entries(THINGS)) { NOUN.set(n, { n, num: 'sg', what: 'thing' }); NOUN.set(pl, { n, num: 'pl', what: 'thing' }); }
export const nounOf = (w) => NOUN.get(w), plural = (n) => (KIND[n] ? KIND[n].pl : THINGS[n] ? THINGS[n][0] : n + 's');
const vowel = (w) => /^[aeiou]/.test(w), adjKind = (w) => (SIZE.includes(w) ? 'size' : MOOD.includes(w) ? 'mood' : COLOURS.includes(w) ? 'colour' : null);
const BE = { is: ['sg', 'now', 0], are: ['pl', 'now', 0], was: ['sg', 'past', 0], were: ['pl', 'past', 0], "isn't": ['sg', 'now', 1], "aren't": ['pl', 'now', 1], "wasn't": ['sg', 'past', 1], "weren't": ['pl', 'past', 1] };
export const wordsIn = (tiles) => tiles.reduce((n, w) => n + w.split(' ').length, 0);
/** The tiles as a written sentence. */
export const written = (tiles, end = '.') => { const s = tiles.join(' '); return s ? s[0].toUpperCase() + s.slice(1) + end : ''; };

// The grammar is written with small parsers p(i, k): i the place in the sentence, k(value, i2) what comes after. They give back what may stand next:
// [{ i, t: word => value | null, k }] or { ok: tree } when the sentence may end here. Nothing in here goes round in circles: every loop eats a word.
const tok = (t) => (i, k) => [{ i, t, k }], word = (...ws) => tok((w) => (ws.includes(w) ? w : null)), none = (v) => (i, k) => k(v, i), alt = (...ps) => (i, k) => ps.flatMap((p) => p(i, k));
const seq = (ps, f) => (i, k) => { const go = (n, at, vals) => (n === ps.length ? k(f(vals, i, at), at) : (typeof ps[n] === 'function' ? ps[n] : ps[n])(at, (v, j) => go(n + 1, j, [...vals, v]))); return go(0, i, []); };
const then = (p, q) => (i, k) => p(i, (v, j) => q(v, i)(j, k)), opt = (p, v = null) => alt(none(v), p);
/** Adjectives and the noun. num: 'sg' | 'pl' | ''. an: null, or whether the first word must begin with a vowel (after a / an). */
const nounGroup = (num, an, need = null) => (i, k) => {
  const go = (at, adjs, soft) => [
    { i: at, t: (w) => (at === i && an !== null && vowel(w) !== an ? null : adjs.length < 3 && adjKind(w) && !adjs.some((a) => a.kind === adjKind(w)) ? { w, kind: adjKind(w), i: at } : null), k: (a) => go(at + 1, [...adjs, a], soft || adjs.some((q) => q.kind === 'ing') || (a.kind !== 'colour' && adjs.some((q) => q.kind === 'colour'))) },
    { i: at, t: (w) => (at === i && an !== null && vowel(w) !== an ? null : need !== 'thing' && adjs.length < 2 && ['sleeping', 'singing', 'swimming', 'flying', 'jumping'].includes(w) && !adjs.some((a) => a.kind === 'ing') ? { w, kind: 'ing', i: at } : null), k: (a) => go(at + 1, [...adjs, a], soft) },
    { i: at, t: (w) => { const n = NOUN.get(w); return !n || (at === i && an !== null && vowel(w) !== an) || (num && n.num !== 'both' && n.num !== num) || (need && n.what !== need) ? null : n; }, k: (n) => k({ n: n.n, what: n.what, ...(n.num === 'both' ? { same: true } : {}), num: num || (n.num === 'both' ? '' : n.num), adjs, soft, i, j: at + 1 }, at + 1) },
  ]; return go(i, [], false);
};
/** A thing or somebody: { det, count, n, what, num, adjs, mods, i, j }. deep: how many more groups may hang on it. */
const np = (deep = 1, o = {}) => (i, k) => {
  const end = (det, count = 0) => (g, j) => (deep > 0 && !o.bare ? mods(deep - 1, g.num)(j, (m, z) => k({ ...g, det, count, mods: m, i, j: z }, z)) : k({ ...g, det, count, mods: [], i, j }, j)), G = (num, an = null) => nounGroup(num, an, o.need);
  const list = [], A = o.agree || '', S = A !== 'pl', P = A !== 'sg';
  if (!o.indef) list.push({ i, t: (w) => (w === 'the' ? w : null), k: (_, j) => [...G('')(j, end('the')), ...tok((w) => (w === 'two' || w === 'three' ? w : null))(j, (n, z) => G('pl')(z, end('the', NUM[n])))] });
  if (S) list.push({ i, t: (w) => (w === 'a' ? w : null), k: (_, j) => G('sg', false)(j, end('a')) }, { i, t: (w) => (w === 'an' ? w : null), k: (_, j) => G('sg', true)(j, end('a')) }, { i, t: (w) => (w === 'one' ? w : null), k: (_, j) => G('sg')(j, end('num', 1)) });
  if (P) list.push({ i, t: (w) => (NUM[w] > 1 ? w : null), k: (n, j) => G('pl')(j, end('num', NUM[n])) }, { i, t: (w) => (w === 'some' ? w : null), k: (_, j) => G('pl')(j, end('some')) }); list.push({ i, t: (w) => (w === 'no' ? w : null), k: (_, j) => G(A)(j, end('no')) });
  if (!o.indef) list.push(...seq([word('both'), opt(seq([opt(word('of')), word('the')], () => 1)), G('pl')], (v) => v[2])(i, end('both')), ...seq([word('neither'), word('of'), word('the'), G('pl')], (v) => ({ ...v[3], num: 'sg' }))(i, end('neither')));
  if (P) list.push(...G('pl')(i, (g, j) => (g.same && o.pron === 'obj' ? [] : end('bare')(g, j))));
  if (o.pron) list.push({ i, t: (w) => (w === 'it' ? w : null), k: (_, j) => k({ det: 'it', num: 'sg', adjs: [], mods: [], i, j }, j) }, { i, t: (w) => (w === (o.pron === 'obj' ? 'them' : 'they') ? w : null), k: (_, j) => k({ det: 'they', num: 'pl', adjs: [], mods: [], i, j }, j) });
  return list;
};
/** the owl and the frog */
const nps = (deep, o) => (i, k) => np(deep, o)(i, (a, j) => [...k(a, j), ...(o.join ? word('and')(j, (_, z) => np(0, { ...o, pron: null, bare: true })(z, (b, y) => k({ list: [a, b], num: 'pl', i, j: y }, y))) : [])]);
const pp = (deep = 0) => (i, k) => [
  ...tok((w) => (PREP.includes(w) ? w : null))(i, (p, j) => nps(deep, { pron: 'obj', join: p === 'next to' || p === 'near' })(j, (x, z) => k({ k: 'pp', p, x, i, j: z }, z))),
  ...word('between')(i, (_, j) => np(0, { bare: true })(j, (a, z) => word('and')(z, (_q, y) => np(0, { bare: true })(y, (b, q) => k({ k: 'pp', p: 'between', x: a, y: b, i, j: q }, q))))),
];
/** One thing or two: a hat, a hat and a scarf, a hat but not a scarf. */
const things = (deep, o = {}) => (i, k) => np(deep, { ...o, need: 'thing' })(i, (a, j) => { const more = (z, not_) => np(0, { need: 'thing', bare: true })(z, (b, y) => k({ list: [a, not_ ? { ...b, not: true } : b], num: 'pl', i, j: y }, y)); return [...k(a, j), ...word('and')(j, (_, z) => more(z, false)), ...word('but')(j, (_, z) => word('not')(z, (_n, y) => more(y, true)))]; });
/** What hangs on a noun: on the log, with a hat, that is wearing a hat, holding a lantern. */
/** More good English that levels 1 to 3 do not use on their boards: "a cat sleeping in the tree", "on the log there is a frog", "is now on the rock", "that is a big dog". It is
 *  switched on for levels 4 and 5 (judge5, feed5) and in knows(): levels 1 to 3 never call such a sentence wrong, their boards stay as they are. */
const wide = { on: false }, widely = (fn) => { const was = wide.on; wide.on = true; try { return fn(); } finally { wide.on = was; } }, nowOr = (go) => (z) => [...go(z, false), ...(wide.on ? word(...NOWS)(z, (_, y) => go(y, true)) : [])];
const mods = (deep, num) => (i, k) => {
  const one = alt((a, q) => pp(0)(a, q), (a, q) => word('with')(a, (_, j) => np(0, { need: 'thing', bare: true })(j, (x, z) => q({ k: 'have', x, i: a, j: z }, z))), (a, q) => ing(a, (v, z) => [...q(v, z), ...(wide.on ? pp(0)(z, (l, y) => q({ k: 'all', list: [v, l], i: a, j: y }, y)) : [])]),
    (a, q) => tok((w) => (w === 'that' || w === 'who' ? w : null))(a, (_, j) => be(num, 'now')(j, (b, z) => pred(1)(z, (p, y) => q({ ...p, neg: b.neg, i: a, j: y }, y)))));
  return [...k([], i), ...one(i, (m, j) => [...k([m], j), ...(m.k === 'pp' && deep >= 0 ? one(j, (m2, z) => k([m, m2], z)) : [])])];
};
/** is / are / was / were, with or without not. */
const be = (num, time = '') => (i, k) => tok((w) => { const b = BE[w]; return b && (!num || b[0] === num) && (!time || b[1] === time) ? b : null; })(i, (b, j) => [...k({ num: b[0], past: b[1] === 'past', neg: !!b[2], i }, j), ...(b[2] ? [] : word('not')(j, (_, z) => k({ num: b[0], past: b[1] === 'past', neg: true, i }, z)))]);
/** sleeping, reading a book, wearing a red hat */
const ing = (i, k) => tok((w) => (DOING[w] ? w : null))(i, (w, j) => {
  const obj = () => things(0, { bare: true })(j, (x, z) => k({ k: 'ing', w, x, i, j: z }, z));
  if (w === 'wearing' || w === 'holding') return obj(); const plain = k({ k: 'ing', w, x: null, i, j }, j); return w === 'reading' || w === 'eating' ? [...plain, ...obj()] : plain;
});
const adj = (i, k) => {
  const many = (v) => (i2, q) => q(v, i2);
  return [...tok((w) => (adjKind(w) || STATE.includes(w) ? w : null))(i, (w, j) => many({ k: 'adj', w, i, j })(j, k)), ...word('very')(i, (_, j) => tok((w) => (['size', 'mood'].includes(adjKind(w)) ? w : null))(j, (w, z) => k({ k: 'adj', w, i, j: z }, z))), ...word('bigger', 'smaller')(i, (w, j) => word('than')(j, (_, z) => np(0, { pron: 'obj' })(z, (x, y) => k({ k: 'than', w, x, i, j: y }, y))))];
};
/** What is said about somebody: one part, or two with and / but between them. */
const predOne = (depth) => (i, k) => [
  ...adj(i, (a, j) => [...k(a, j), ...(a.k === 'adj' ? pps(1)(j, (l, z) => k(all([a, ...l], i, z), z)) : [])]),
  ...ing(i, (a, j) => [...k(a, j), ...pps(2)(j, (l, z) => k(all([a, ...l], i, z), z))]),
  ...tok((w) => (w === 'there' ? w : null))(i, (_, j) => k({ k: 'over there', i, j }, j)), ...pps(2)(i, (l, j) => { const a = all(l, i, j); return [...k(a, j), ...(depth ? ing(j, (b, z) => k(all([a, b], i, z), z)) : [])]; }),
];
const all = (list, i, j) => (list.length === 1 ? list[0] : { k: 'all', list, i, j });
const pps = (n) => (i, k) => pp(1)(i, (a, j) => [...k([a], j), ...(n > 1 ? pp(0)(j, (b, z) => k([a, b], z)) : [])]);
const pred = (depth = 1) => (i, k) => predOne(depth)(i, (a, j) => [...k(a, j), ...word('and', 'but')(j, (jw, z) => [...predOne(0)(z, (b, y) => k({ ...all([a, b], i, y), joint: jw }, y)), ...word('not')(z, (_n, y) => predOne(0)(y, (b, x) => k({ ...all([a, { ...b, neg: true }], i, x), joint: jw }, x)))])]);
const time = (past) => (i, k) => tok((w) => ((past ? PASTS : NOWS).includes(w) ? w : null))(i, (w, j) => k({ w, i }, j));
/** One clause. first: the first one of the sentence (then no 'it is not' without the rest). prev: the clause before; share: it may lend its subject (the frog is on the log and HAS a hat). */
const clause = (first, prev = null, share = false) => (i, k) => [...core(first, null, prev, share)(i, k), ...tok((w) => (NOWS.includes(w) || PASTS.includes(w) ? w : null))(i, (w, j) => core(first, PASTS.includes(w), prev, share)(j, (c, z) => k({ ...c, i, timed: true }, z)))];
const late = (c, k) => (j) => (c.timed ? k(c, j) : [...k(c, j), ...time(c.past)(j, (_, z) => k({ ...c, timed: true, j: z }, z)), ...(c.neg && !c.past ? word('any more')(j, (_, z) => k({ ...c, anymore: true, timed: true, j: z }, z)) : [])]);
const core = (first, past, prev = null, share = false) => (i, k) => {
  const okTime = (b) => past === null || b.past === past, fin = (c, j) => (past === null ? late(c, k)(j) : k({ ...c, timed: true }, j));
  const there = word('there')(i, (_, j) => be('')(j, (b, z) => {
    if (!okTime(b)) return []; const at_ = z, after = (z, late_) => { const done = late_ ? (x, y) => k({ k: 'there', x, neg: b.neg, past: b.past, timed: true, i, j: y }, y) : (x, y) => fin({ k: 'there', x, neg: b.neg, past: b.past, i, j: y }, y), two = (x, y) => [...done(x, y), ...pps(1)(y, (l, q) => done({ ...x, mods: l }, q))];
    return [...np(1, { indef: true, agree: b.num })(z, (x, y) => [...done(x, y), ...(wide.on ? word('there')(y, (_t, q) => done(x, q)) : []), ...(x.mods.length ? word('and')(y, (_a, q) => np(1, { indef: true })(q, (x2, r) => (x2.mods.length ? done({ list: [x, x2], num: 'pl' }, r) : []))) : word('and')(y, (_a, q) => np(0, { indef: true, bare: true })(q, (x2, r) => two({ list: [x, x2], num: 'pl' }, r))))]), ...(b.num === 'pl' ? np(0, { indef: true, bare: true, agree: 'sg' })(z, (x, y) => word('and')(y, (_a, q) => np(0, { indef: true, bare: true })(q, (x2, r) => two({ list: [x, x2], num: 'pl' }, r)))) : [])]; }; return b.past || past !== null ? after(at_, false) : nowOr(after)(at_);
  }));
  const verb = (s, j) => [
    ...be(s.num === '' ? '' : s.num)(j, (b, z) => (!okTime(b) ? [] : [...pred()(z, (p, y) => fin({ k: 'be', s, p, neg: b.neg, past: b.past, i, j: y, b }, y)), ...(wide.on && past === null && !b.past ? word(...NOWS)(z, (_w, z2) => pred()(z2, (p, y) => k({ k: 'be', s, p, neg: b.neg, past: false, timed: true, i, j: y, b }, y))) : []), ...np(0, { bare: true, need: 'animal' })(z, (x, y) => (x.num && s.num && x.num !== s.num ? [] : fin({ k: 'isa', s, x, neg: b.neg, past: b.past, i, j: y }, y))), ...(first ? [] : b.neg ? fin({ k: 'same', s, neg: true, past: b.past, i, j: z }, z) : prev && prev.k === 'be' && prev.neg ? (s.det !== 'it' || prev.past !== b.past ? fin({ k: 'same', s, neg: false, contrast: true, past: b.past, i, j: z }, z) : []) : s.det === 'it' ? [] : word('too')(z, (_, y) => fin({ k: 'same', s, neg: false, past: b.past, i, j: y }, y)))])),
    ...(past === true ? [] : [...tok((w) => (w === 'has' && s.num !== 'pl') || (w === 'have' && s.num !== 'sg') ? w : null)(j, (_, z) => things(1)(z, (x, y) => fin({ k: 'have', s, x, i, j: y }, y))), ...tok((w) => ((w === 'looks' && s.num !== 'pl') || (w === 'look' && s.num !== 'sg') ? w : null))(j, (_, z) => adj(z, (p, y) => { const c = { k: 'be', s, neg: false, i }; return [...fin({ ...c, p, j: y }, y), ...(p.k === 'adj' ? pps(1)(y, (l, q) => fin({ ...c, p: { ...all([p, ...l], z, q), looks: true }, j: q }, q)) : [])]; })),
      ...tok((w) => (w === 'has moved' && s.num !== 'pl') || (w === 'have moved' && s.num !== 'sg') ? w : null)(j, (_, z) => [...k({ k: 'moved', s, i, j: z, timed: true }, z), ...word('from')(z, (_f, y) => np(0, { bare: true, need: 'place' })(y, (a, x) => [...k({ k: 'moved', s, from: a, i, j: x, timed: true }, x), ...word('to')(x, (_t, v) => np(0, { bare: true, need: 'place' })(v, (b, u) => k({ k: 'moved', s, from: a, to: b, i, j: u, timed: true }, u)))])), ...word('to')(z, (_t, y) => np(0, { bare: true, need: 'place' })(y, (b, x) => k({ k: 'moved', s, to: b, i, j: x, timed: true }, x)))])]),
    ...(past !== null ? [] : word('used to')(j, (_, z) => word('be')(z, (_b, y) => pred()(y, (p, x) => k({ k: 'used', s, p, past: true, i, j: x, timed: true }, x))))),
  ], subj = nps(1, { pron: 'subj', join: true })(i, verb), lent = share && prev && prev.s && !['neither', 'no'].includes(prev.s.det) ? prev.s.num || (prev.b && prev.b.num) || 'sg' : '', again = lent ? verb({ det: lent === 'pl' ? 'they' : 'it', num: lent, shared: true, adjs: [], mods: [], i, j: i }, i) : [];
  const rain = word('it')(i, (_, j) => be('sg')(j, (b, z) => (okTime(b) ? word('raining')(z, (_r, y) => fin({ k: 'rain', neg: b.neg, past: b.past, i, j: y }, y)) : []))); return [...there, ...subj, ...again, ...rain];
};
/** The whole sentence: one clause, more behind joining words, or one with although / while / because in front. */
const sentence = (i, k) => {
  const more = (list, joins, j) => [...k({ list, joins }, j), ...(list.length < 3 ? tok((w) => (JOIN.includes(w) ? w : null))(j, (w, z) => {
    const p = list[list.length - 1], go = (c, y) => more([...list, c], [...joins, w], y), out = clause(false, p, w === 'and' || w === 'but')(z, go);
    // "… but not now"
    if (w === 'but' && p.k === 'be' && p.past && !p.neg) out.push(...word('not')(z, (_, y) => time(false)(y, (_t, x) => go({ k: 'same', s: { det: 'it', num: 'sg', shared: true, adjs: [], mods: [], i: z, j: z }, neg: true, past: false, timed: true, i: z, j: x }, x)))); return out;
  }) : [])];
  return [...clause(true)(i, (c, j) => more([c], [], j)), ...tok((w) => (['although', 'while', 'because'].includes(w) ? w : null))(i, (w, j) => clause(true)(j, (a, z) => clause(false, a)(z, (b, y) => k({ list: [a, b], joins: [w], front: true }, y))))];
};
/** "on the log there is a frog", "under the tree is a cat": the same as "there is a frog on the log". "that is a big dog", "that dog is big": good, but nobody can point here ({ free }). */
const fronted = (i, k) => (wide.on ? [...pp(0)(i, (l, j) => { const say_ = (z) => be('sg')(z, (b, y) => (b.past || b.neg ? [] : np(0, { indef: true, agree: 'sg', bare: true })(y, (x, q) => (x.what === 'animal' && !(l.x.list) ? k({ list: [{ k: 'there', x: { ...x, mods: [l] }, neg: false, past: false, i, j: q }], joins: [], turned: true }, q) : [])))); return [...word('there')(j, (_, z) => say_(z)), ...say_(j)]; }),
  ...word('that')(i, (_, j) => [...be('sg')(j, (_b, z) => np(1, { bare: false })(z, (_x, y) => k({ free: true }, y))), ...nounGroup('sg', null)(j, (_g, z) => be('sg')(z, (_b, y) => pred()(y, (_p, q) => k({ free: true }, q))))])] : []);
/** Good English in other shapes: a question. */
const question = (i, k) => tok((w) => (BE[w] && !BE[w][2] ? BE[w] : null))(i, (b, j) => nps(0, { pron: 'subj', join: true })(j, (s, z) => (s.num && s.num !== b[0] ? [] : pred()(z, (_, y) => k({ question: true }, y)))));
const FIRST = [...sentence(0, (v) => [{ ok: v }]), ...question(0, (v) => [{ ok: v }])], WIDE = widely(() => [...FIRST, ...fronted(0, (v) => [{ ok: v }])]);
/** The state before the first word. A state is a list of what may come next; feed() gives the next state, an empty list when the word cannot stand there. */
export const start = () => (wide.on ? WIDE : FIRST);
export function feed(state, w) { const out = []; for (const p of state) if (!p.ok) { const v = p.t(w); if (v !== null && v !== undefined) out.push(...p.k(v, p.i + 1)); } return out; }
/** feed() with the wider grammar, for the boards of levels 4 and 5. */
export const feed5 = (state, w) => widely(() => feed(state, w));
/** Good English that the levels 1 to 3 do not know: it costs nothing there. */
export const knows = (tiles) => widely(() => read(tiles).trees.length > 0);
export const trees = (state) => state.filter((p) => p.ok).map((p) => p.ok);
/** Reads a sentence: { trees } when it is good English, { open: true } when it could go on but may not end yet, { broken: i } the first word that cannot follow. */
export function read(tiles) { let s = start(); for (let i = 0; i < tiles.length; i++) { s = feed(s, tiles[i]); if (!s.length) return { broken: i, trees: [] }; } const t = trees(s); if (!t.length && tiles[0] === 'there' && BE[tiles[1]] && BE[tiles[1]][0] === 'pl' && ['a', 'an', 'one'].includes(tiles[2]) && !tiles.includes('and')) return { broken: 2, trees: [] }; return t.length ? { trees: t, open: s.some((p) => !p.ok) } : { trees: [], open: true, unfinished: true }; }

// ================================================================ 2 the pictures, and what is true in them
/** Where things stand in a picture (units; y is where the feet are). wide: one picture 560 x 190; half: two pictures 272 x 186. The backgrounds of Blender are made to these numbers.
 *  spots: { x, y, pl }; pl: pond, log, rock, behind (the rock), branch (of the tree), under (the tree), sky (over the pond). box: from where to where a place goes. */
export const GEO = {
  wide: { w: 560, h: 190, spots: [{ x: 62, y: 148, pl: 'pond' }, { x: 150, y: 158, pl: 'pond' }, { x: 104, y: 74, pl: 'sky' }, { x: 256, y: 122, pl: 'log' }, { x: 320, y: 122, pl: 'log' }, { x: 398, y: 116, pl: 'rock' }, { x: 398, y: 128, pl: 'behind' }, { x: 472, y: 72, pl: 'branch' }, { x: 463, y: 166, pl: 'under' }, { x: 529, y: 172, pl: 'under' }], box: { pond: [8, 205], log: [224, 352], rock: [366, 430], tree: [440, 560] }, size: 62 },
  half: { w: 272, h: 186, spots: [{ x: 46, y: 152, pl: 'pond' }, { x: 50, y: 70, pl: 'sky' }, { x: 122, y: 122, pl: 'log' }, { x: 174, y: 122, pl: 'log' }, { x: 222, y: 74, pl: 'branch' }, { x: 234, y: 166, pl: 'under' }], box: { pond: [2, 92], log: [98, 198], rock: [900, 901], tree: [205, 272] }, size: 54 },
};
export const F = 0, U = 1, M = 2, T = 3; const not = (v) => (v === T ? F : v === F ? T : v), min = (l) => (l.length ? Math.min(...l) : T), max = (l) => (l.length ? Math.max(...l) : F);
/** Everything somebody has: [{ thing, col, how: 'wear' | 'hold' | 'read' | 'eat' }]. */
export const thingsOf = (f) => [...(f.wear || []).map((q) => ({ ...q, how: 'wear' })), ...(f.hold || []).map((q) => ({ ...q, how: 'hold' })), ...(f.doing === 'reading' ? [{ thing: 'book', col: null, how: 'read' }] : []), ...(f.doing === 'eating' ? [{ thing: f.food, col: null, how: 'eat' }] : [])];
const PLACE_OF = { pond: 'pond', sky: '', log: 'log', rock: 'rock', behind: 'rock', branch: 'tree', under: 'tree' };
const COLOUR_OF = { pond: ['blue'], log: ['brown', 'orange'], rock: ['blue', 'purple'], tree: ['green', 'brown'], apple: ['red'], carrot: ['orange'], cake: ['white', 'brown', 'red', 'yellow'], book: ['blue', 'red', 'green'], lantern: ['yellow', 'orange', 'red'] };
const SITS = ['frog', 'owl', 'rabbit', 'cat', 'dragon'];
const sizeOf = (f) => KIND[f.kind].big * (f.size === 'big' ? 1.35 : f.size === 'small' ? 0.68 : 1);
export { sizeOf };
/** Up in the tree there is little room: how tall (in points) somebody can be drawn there, with the hat and the jump. Levels 4 and 5 compare the sizes the child sees. */
export const roomFor = (f) => (f.pl === 'branch' || (f.pl === 'free' && f.y < 90) ? f.y / (1 + ((f.wear || []).some((q) => q.thing === 'hat') ? 0.14 : 0) + (f.doing === 'jumping' ? 0.12 : 0)) : Infinity);
const seenSize = (f) => (soft.on ? Math.min(sizeOf(f), roomFor(f) / 63) : sizeOf(f));
function placeRel(f, p, n, sc) {
  const g = GEO[sc.geo].box[n], gap = f.x < g[0] ? g[0] - f.x : f.x > g[1] ? f.x - g[1] : 0, close = f.pl === 'sky' ? F : gap < 40 ? M : F, near = f.pl === 'sky' ? (gap < 30 ? M : F) : gap < 45 ? T : gap < 90 ? M : F;
  if (n === 'pond') return p === 'in' ? (f.pl === 'pond' ? T : F) : p === 'on' ? (f.pl === 'pond' ? (f.kind === 'duck' ? T : M) : F) : p === 'over' || p === 'above' ? (f.pl === 'sky' ? T : F) : p === 'next to' ? (f.pl === 'pond' ? F : close) : p === 'near' ? (f.pl === 'pond' ? M : near) : F;
  if (n === 'log') return p === 'on' ? (f.pl === 'log' ? T : F) : p === 'next to' ? (f.pl === 'log' ? F : close) : p === 'near' ? (f.pl === 'log' ? M : near) : p === 'over' || p === 'above' ? (f.pl === 'log' ? M : F) : F;
  if (n === 'rock') return p === 'on' ? (f.pl === 'rock' ? T : F) : p === 'behind' ? (f.pl === 'behind' ? T : F) : p === 'next to' ? (f.pl === 'rock' ? F : f.pl === 'behind' ? M : close) : p === 'near' ? (f.pl === 'rock' ? M : near) : F;
  return p === 'in' ? (f.pl === 'branch' ? T : F) : p === 'on' ? (f.pl === 'branch' ? M : F) : p === 'under' ? (f.pl === 'under' ? T : F) : p === 'next to' ? (f.pl === 'under' ? T : close) : p === 'near' ? (f.pl === 'branch' ? M : near) : p === 'behind' ? F : F;
}
/** Levels 4 and 5: where a kind person would not be sure (almost the same size, near but not side by side) nobody is wrong. soft.on is set by judge5 only; soft.hit says what it was. */
const soft = { on: false, hit: '' }, unsure = (what) => { soft.hit = what; return U; };
const row = (f) => ({ pond: 2, log: 1, rock: 1, behind: 1, under: 2, branch: 0, sky: 0 })[f.pl];
function animalRel(f, p, o) {
  if (f === o) return F; const dx = Math.abs(f.x - o.x), dy = Math.abs(f.y - o.y);
  if (p === 'next to') return f.pl === o.pl && dx <= 92 ? T : dx <= 100 && dy < 60 ? M : soft.on && dx <= 112 && dy < 60 ? unsure('gap') : F; if (p === 'near') return f.pl === o.pl && dx <= 92 ? T : dx <= 130 ? M : F;
  if (p === 'under') return row(f) > row(o) && dx < 80 ? M : F; if (p === 'over' || p === 'above') return row(f) < row(o) && dx < 80 ? M : F; return F;
}
/** Does this thing fit what is said of it? (a red hat) A thing without a colour of its own comes only from imagine(): the owl that eats a blue scarf. */
const thingFits = (x, q) => (x.n !== q.thing ? F : min(x.adjs.map((a) => (a.kind === 'colour' ? (q.col ? (q.col === a.w ? T : F) : !COLOUR_OF[q.thing] || COLOUR_OF[q.thing].includes(a.w) ? M : F) : a.kind === 'size' ? M : F))));
function hasThing(x, l, many) { if (x.list) return min(x.list.map((q) => hasThing(q, l, many))); if (x.not) return not(hasThing({ ...x, not: false }, l, many)); const hit = l.map((q) => thingFits(x, q)).filter((v) => v > F), n = hit.length; if (x.mods && x.mods.length) return U; return x.det === 'no' ? (n ? F : T) : !n ? F : x.det === 'num' ? (n === x.count || (many && x.count === 1) ? min(hit) : F) : x.num === 'pl' && !many ? (n > 1 ? min(hit) : F) : min(hit); }
/** How true is "he is NOT …"? Not asleep but singing: the second part is so. Not flying and singing: neither of them is so (one of them: nobody knows what is meant). */
function deny(p, f, sc) { if (p.k !== 'all' || !p.joint) return not(holds(p, f, sc)); const [a, b] = p.list; if (p.joint === 'but' || b.neg) return min([not(holds(a, f, sc)), holds(b, f, sc)]); const l = [holds(a, f, sc), holds(b, f, sc)]; return max(l) < M ? min(l.map(not)) : min(l) >= M ? F : U; }
/** How true is this of him? p: a part of a sentence (adj, ing, pp, than, have, all). */
function holds(p, f, sc) {
  if (p.neg) return not(holds({ ...p, neg: false }, f, sc)); if (p.k === 'all') return min(p.list.map((q) => holds(q, f, sc)));
  if (p.k === 'adj') return adjHolds(p.w, f); if (p.k === 'have') return hasThing(p.x, thingsOf(f));
  if (p.k === 'ing') { const l = thingsOf(f); if (p.w === 'wearing') return hasThing(p.x, l.filter((q) => q.how === 'wear'), true); if (p.w === 'holding') { const v = hasThing(p.x, l.filter((q) => q.how === 'hold'), true); return v ? v : min([hasThing(p.x, l.filter((q) => q.how !== 'wear' && q.how !== 'hold'), true), M]); }
    const v = doing(p.w, f); return p.x ? min([v, hasThing(p.x, l.filter((q) => q.how === (p.w === 'reading' ? 'read' : 'eat')), true)]) : v; }
  if (p.k === 'than') { const l = refs(p.x, sc).filter((o) => o !== f); if ((p.x.what && p.x.what !== 'animal') || (!l.length && refs(p.x, sc).length)) return U; return max(l.map((o) => { const q = seenSize(f) / seenSize(o) * (p.w === 'bigger' ? 1 : -1); const big = p.w === 'bigger' ? q > 1.25 : -q < 0.8, no = p.w === 'bigger' ? q < 1.02 : -q > 0.98; return big ? T : no ? (soft.on && Math.abs(q) > 0.8 && Math.abs(q) < 1.25 ? unsure('size') : F) : M; })); }
  if (p.k === 'pp') return ppHolds(p, f, sc); return U;
}
const adjHolds = (w, f) => { const k = adjKind(w); if (k === 'colour') return f.col ? (f.col === w ? T : F) : M; if (k === 'size') return f.size ? (f.size === w ? T : F) : M; if (w === 'asleep') return f.doing === 'sleeping' ? T : F; if (w === 'awake') return f.doing === 'sleeping' ? F : T; if (w === 'sad') return f.mood === 'sad' ? T : F; if (w === 'happy') return f.mood === 'sad' ? F : f.mood === 'happy' ? T : M; return U; };
const doing = (w, f) => { if (w === 'sleeping') return f.doing === 'sleeping' ? T : F; if (w === 'swimming') return f.pl === 'pond' ? T : F; if (w === 'flying') return f.pl === 'sky' ? T : F; if (w === 'sitting') return f.pl === 'sky' || f.doing === 'jumping' ? F : f.pl === 'pond' ? M : SITS.includes(f.kind) && f.pl !== 'behind' && f.doing !== 'sleeping' ? T : M; return f.doing === w ? T : F; };
function ppHolds(p, f, sc) {
  if (p.p === 'between') { const A = refs(p.x, sc), B = refs(p.y, sc), l = []; for (const a of A) for (const b of B) if (a !== b && a !== f && b !== f) l.push((f.x - a.x) * (f.x - b.x) < 0 ? (f.pl === a.pl && f.pl === b.pl ? T : M) : F); return max(l); }
  const x = p.x; if (x.list) return min(x.list.map((q) => ppHolds({ ...p, x: q }, f, sc))); if (x.det === 'it' || x.det === 'they') { const l = (sc.it || []).filter((o) => o !== f); return l.length ? max(l.map((o) => animalRel(f, p.p, o))) : F; }
  if (x.what === 'place') { if (x.num === 'pl' || x.det === 'num' && x.count > 1) return F; if (x.mods.length) return F; const v = placeRel(f, p.p, x.n, sc); return x.det === 'no' ? not(v) : min([v, ...x.adjs.map((a) => (a.kind === 'colour' ? (COLOUR_OF[x.n].includes(a.w) ? T : U) : M))]); }
  if (x.what === 'thing') { const own = thingsOf(f); if (p.p === 'in') return hasThing(x, own.filter((q) => q.how === 'wear')); if (p.p === 'under' && x.n === 'umbrella') return hasThing(x, own); if (['next to', 'near', 'behind'].includes(p.p)) return hasThing(x, own) ? M : max(sc.figs.filter((o) => o !== f && hasThing(x, thingsOf(o))).map((o) => min([M, animalRel(f, 'next to', o)]))); return F; }
  const l = refs(x, sc).filter((o) => o !== f), v = l.map((o) => animalRel(f, p.p, o)); if (x.det === 'no') return not(max(v)); if (x.num === 'pl' || x.det === 'num') { const n = x.det === 'num' || x.count ? x.count : 2, k = v.filter((q) => q >= M); return (x.det === 'the' || x.det === 'num' ? k.length === n : k.length >= n) ? min(k) : F; } return max(v);
}
/** Whom these words can mean. */
export function refs(x, sc) { if (x.det === 'it' || x.det === 'they') return sc.it || []; if (x.what !== 'animal') return []; return sc.figs.filter((f) => (f.kind === x.n || (x.n === 'bird' && KIND[f.kind].bird)) && x.adjs.every((a) => (a.kind === 'ing' ? doing(a.w, f) : adjHolds(a.w, f)) >= M) && (x.mods || []).every((m) => holds(m, f, sc) >= M)); }
/** The same, but "the frog" is the one that was asked about when there are two frogs. */
export function who(x, sc) { if (x.list) return x.list.flatMap((q) => who(q, sc)); const R = refs(x, sc); if (x.det !== 'the' || x.num === 'pl' || R.length < 2 || !sc.ask) return R; const l = R.filter((f) => sc.ask.includes(f.id)); return l.length ? l : R; }
/** Is it true of those the subject means? test(f) => value. Gives { v, bad } (bad: 'who' nobody is so, 'count' another number). */
function about(x, num, sc, test) {
  if (x.list) { const l = x.list.map((q) => about(q, q.num, sc, test)); return l.find((q) => q.v === min(l.map((z) => z.v))); } if (x.soft) return { v: U };
  const all_ = refs(x, sc).length, R = who(x, sc), v = R.map(test), hit = v.filter((q) => q >= M), n = x.num === '' ? num : x.num; if (x.what && x.what !== 'animal') return { v: U }; if (v.includes(U) && !hit.length) return { v: U };
  if (x.det === 'it') return R.length ? { v: v[0] === T ? T : max(v) >= M ? M : F } : { v: U }; if (x.det === 'they') return R.length > 1 ? { v: min(v) } : { v: U };
  if (x.det === 'the') { if (!R.length) return { v: F, bad: 'who' }; if (x.count && R.length !== x.count) return { v: F, bad: 'count' }; if (n === 'pl') return R.length < 2 ? { v: F, bad: 'count' } : { v: min(v) }; return { v: all_ > 1 && max(v) === T ? M : max(v) }; }
  if (x.det === 'a') return R.length ? { v: max(v) } : { v: F, bad: 'who' }; if (x.det === 'num') return hit.length === x.count ? { v: min(hit) } : { v: F, bad: 'count' }; if (x.det === 'no') return { v: not(max(v)), bad: max(v) ? 'count' : '' };
  if (x.det === 'both') return R.length === 2 ? { v: min(v) } : { v: F, bad: 'count' }; if (x.det === 'neither') return R.length === 2 ? { v: not(max(v)) } : { v: F, bad: 'count' }; return R.length ? hit.length > 1 ? { v: min(hit) } : { v: F, bad: 'count' } : { v: F, bad: 'who' };
}
const mentioned = (c, sc) => { const out = []; const add = (x) => { if (!x) return; if (x.list) x.list.forEach(add); else if (x.what === 'animal') out.push(...who(x, sc)); (x.mods || []).forEach((m) => look(m)); }, look = (p) => { if (!p) return; if (p.list && p.k === 'all') p.list.forEach(look); add(p.x); add(p.y); }; add(c.s); if (c.k === 'there') add(c.x); look(c.p); return [...new Set(out)]; };
/** The smallest part of p that is not so. */
const smallest = (p, f, sc) => { if (p.k !== 'all' || p.neg) return p; return smallest(p.list.find((q) => holds(q, f, sc) === F) || p.list[0], f, sc); };
const partKind = (p) => (p.neg ? 'not' : p.k === 'pp' ? 'where' : p.k === 'than' ? 'size' : p.k === 'adj' ? { colour: 'colour', size: 'size', mood: 'mood' }[adjKind(p.w)] || 'doing' : p.k === 'ing' ? (p.w === 'wearing' || p.w === 'holding' ? 'have' : 'doing') : 'have');
/** One clause in the world { now, past }. it: whom it / they can mean. Gives { v, why: { kind, i, j, p, f, x } }. */
function judgeClause(c, w, it, before) {
  if (c.past && !w.past) return { v: U }; const in_ = (o) => ({ ...o, ask: w.ask, it: it.map((f) => o.figs.find((z) => z.id === f.id) || f) }), sc = in_(c.past ? w.past : w.now);
  if (c.k === 'rain') { const v = c.neg ? (sc.rain ? F : T) : sc.rain ? T : F; return { v, why: { kind: 'rain', i: c.i, j: c.j } }; }
  if (c.k === 'there') {
    const one = (x) => { if (x.soft) return { v: U }; if (x.what === 'place') return { v: x.mods.length || x.adjs.length ? U : x.det === 'no' || x.num === 'pl' ? F : T, bad: 'count' }; if (x.what === 'thing') { if (x.mods.length) return { v: U }; const n = sc.figs.flatMap(thingsOf).filter((q) => thingFits(x, q) >= M).length, want = x.det === 'num' ? x.count : 1; return { v: x.det === 'no' ? (n ? F : T) : x.det === 'num' ? (n === want ? T : F) : n >= (x.num === 'pl' ? 2 : 1) ? T : F, bad: 'count' }; } return about(x, x.num, sc, (f) => min([...x.adjs.map((a) => (a.kind === 'ing' ? doing(a.w, f) : adjHolds(a.w, f))), ...x.mods.map((m) => holds(m, f, sc))])); };
    const parts = c.x.list ? c.x.list.map((x) => one({ ...x, mods: c.x.mods || x.mods })) : [one(c.x)], v = min(parts.map((q) => q.v)), q = parts.find((z) => z.v === v), x = c.x.list ? c.x.list[parts.indexOf(q)] : c.x, v2 = c.neg ? not(v) : v;
    // the noun is there, but not so: blame what hangs on it
    const f = sc.figs.find((z) => z.kind === x.n), m_ = v2 === F && !c.neg && f && x.mods && x.mods.find((z) => holds(z, f, sc) === F), m = m_ && m_.k === 'all' ? smallest(m_, f, sc) : m_, other = soft.on && !m && v2 === F && !c.neg && x.det === 'a'; return { v: v2, why: { kind: c.neg ? 'not' : m && x.det === 'a' ? partKind(m) : other ? 'who' : 'count', i: m ? m.i : x.i, j: m ? m.j : x.j, f: f || null, x, p: m || null } };
  }
  const s = c.s, num = c.b ? c.b.num : s.num, f0 = () => who(s, sc)[0] || sc.figs.find((z) => z.kind === (s.list ? s.list[0].n : s.n)) || null;
  if (c.k === 'moved') { if (!w.past) return { v: U }; const r = about(s, num, sc, (f) => { const o = w.past.figs.find((z) => z.id === f.id); if (!o) return F; const a = PLACE_OF[o.pl], b = PLACE_OF[f.pl]; if (c.from && c.from.n !== a) return F; if (c.to && c.to.n !== b) return F; return o.pl === f.pl ? F : a === b ? M : T; }); return { ...r, why: { kind: r.bad || 'moved', i: c.i, j: c.j, f: f0(), x: s } }; }
  if (c.k === 'used') { if (!w.past) return { v: U }; const old = in_(w.past), r = about(s, num, old, (f) => holds(c.p, f, old)); if (r.v < M) return { ...r, why: { kind: r.bad || 'usedF', i: c.p.i, j: c.p.j, f: f0(), p: c.p, x: s } }; const n = about(s, num, in_(w.now), (f) => holds(c.p, f, w.now)); return { v: n.v === T ? F : n.v === F ? r.v : M, why: { kind: 'still', i: c.p.i, j: c.p.j, f: f0(), p: c.p, x: s } }; }
  if (s.what === 'thing' && c.k === 'be' && c.p.k === 'adj' && adjKind(c.p.w) === 'colour') { const l = sc.figs.flatMap(thingsOf).filter((q) => thingFits(s, q) >= M), v = l.length ? max(l.map((q) => (q.col === c.p.w ? T : q.col || (soft.on && COLOUR_OF[q.thing] && !COLOUR_OF[q.thing].includes(c.p.w)) ? F : M))) : F; return { v: c.neg ? not(v) : v, why: { kind: 'colour', i: c.p.i, j: c.p.j } }; }
  let test, p = c.p; if (c.k === 'same') { if (!before || before.k !== 'be') return { v: U }; p = before.p; test = (f) => (c.neg ? deny(p, f, sc) : holds(p, f, sc)); }
  else if (c.k === 'have') test = (f) => hasThing(c.x, thingsOf(f), s.num === 'pl'); else if (c.k === 'isa') test = (f) => { const v = min([f.kind === c.x.n || (c.x.n === 'bird' && KIND[f.kind].bird) ? T : F, ...c.x.adjs.map((a) => adjHolds(a.w, f))]); return c.neg ? not(v) : v; }; else test = (f) => (c.neg ? deny(p, f, sc) : holds(p, f, sc));
  const r = about(s, num, sc, test), f = f0(); if (c.anymore && !p) return { v: U }; if (c.anymore && r.v >= M) { const old = in_(w.past || w.now), q = w.past ? about(s, num, old, (z) => holds(p, z, old)) : { v: U }; if (q.v < M) return { v: q.v, why: { kind: 'never', i: p.i, j: p.j, f, p, x: s } }; }
  const small = c.k === 'be' && f && !c.neg ? smallest(p, f, sc) : null; return { v: r.v, why: { kind: r.bad || (c.k === 'same' ? 'not' : c.neg ? 'not' : c.k === 'have' ? 'have' : c.k === 'isa' ? 'who' : partKind(small || p)), i: r.bad ? s.i : (small || p || c.x || c).i, j: r.bad ? s.j : (small || p || c.x || c).j, f, p: small || p || null, x: r.bad ? s : c.x || s, c } };
}
/** Is the sentence true? world: { now, past, topic }. Gives { v, why, clauses, funny } for one tree; judge() takes the kindest reading of a sentence. */
function judgeTree(tree, w) {
  if (tree.question) return { v: U, question: true }; if (tree.free) return { v: U, tree }; let it = w.topic ? [w.topic, ...w.now.figs.filter((f) => f.id === w.topic.id && f !== w.topic)] : [], subj = [], before = null; const out = [];
  for (const c of tree.list) { const past = c.past && w.past, from = c.s && c.s.shared ? subj : it, sc = { ...(past ? w.past : w.now), ask: w.ask }, here = from.map((f) => (past || (c.k === 'used' && w.past) ? w.past : w.now).figs.find((z) => z.id === f.id) || f), r = judgeClause(c, w, here, before); out.push(r); const at = { ...sc, it: here }, m = mentioned(c, at); subj = c.s && !c.s.shared ? who(c.s, at) : subj; if (m.length) it = m; before = c.k === 'same' ? before : c; }
  if (odd(tree)) return { v: U, odd: true, tree, why: out[0].why, clause: 0 }; const v = min(out.map((r) => r.v)), bad = out.find((r) => r.v === v), k = out.indexOf(bad), umb = (c) => JSON.stringify(c).includes('"umbrella"'), food = (c) => /cake|apple|carrot/.test(JSON.stringify(c));
  const why = tree.joins.indexOf('because'), funny = why >= 0 && !(tree.list.some((c) => c.k === 'rain' && !c.neg) && tree.list.some(umb)) && !(tree.list.some(food) && /"happy"/.test(JSON.stringify(tree.list)));
  return { v, why: bad.why, clause: k, tree, funny };
}
/** Words that only stand in a row to make it longer, or that nobody would put so: not wrong, not counted either ("Can you say it in another way?"). */
export function odd(tree) {
  if (tree.question || tree.free) return false; const same_ = (s) => JSON.stringify([s.adjs, s.mods], (k, v) => (['i', 'j'].includes(k) ? undefined : v)); let bad = false; const seen = new Set();
  const each = (x, fn) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach((y) => each(y, fn)); return; } fn(x); for (const q of ['list', 's', 'p', 'x', 'y', 'mods']) each(x[q], fn); };
  const group = (l, looks = false) => { const pps_ = l.filter((q) => q.k === 'pp'), place = (q) => q.x && q.x.what === 'place' && !['next to', 'near', 'over', 'above'].includes(q.p); if (pps_.length > 2 || pps_.filter(place).length > 1 || pps_.filter((q) => !place(q)).length > 1) return true; const a = l[0], b = l[1]; if (a.k === 'adj' && b.k === 'pp' && adjKind(a.w) && !looks) return true; const k = l.findIndex((q) => q.k === 'pp'), g = l.findIndex((q) => q.k === 'ing'); return k >= 0 && g > k && !['reading', 'eating', 'wearing', 'holding', 'singing', 'sleeping'].includes(l[g].w); };
  for (const c of tree.list) {
    const apart = c.k === 'there' && c.x.list && c.x.list.every((q) => (q.mods || []).length), no_ = c.neg || (c.s && ['no', 'neither'].includes(c.s.det)), words = new Map(), use = (w, tag = '') => { const l = words.get(w) || []; if (l.includes(tag) || (l.length && (!tag || l.includes('')) && KIND[w])) bad = true; l.push(tag); words.set(w, l); };
    each(c, (x) => {
      if (x.n && x.what) { const z = x.adjs.find((a) => a.kind === 'size'); use(x.n, z ? z.w : apart && KIND[x.n] ? 'n' + x.i : ''); if (x.num === 'pl' && words.get(x.n).length > 1) bad = true; for (const a of x.adjs) { if (a.kind !== 'size' && a.kind !== 'colour') use(a.w); if (a.kind === 'ing' && x.what !== 'animal') bad = true; if (x.what !== 'animal' && a.kind === 'mood') bad = true; if (x.what === 'place' && a.kind === 'size') bad = true; } if (x.soft) bad = true;
        for (const m of x.mods || []) { if (x.what === 'thing' || (x.what === 'place' && !(m.k === 'pp' && (m.p === 'next to' || m.p === 'near')))) bad = true; if (m.k === 'ing' && !m.x && x !== c.x) bad = true; if (m.k === 'pp' && m.x && m.x.det === 'it') bad = true; } if ((x.mods || []).length > 1 && group(x.mods)) bad = true; }
      if (x.k === 'adj' || x.k === 'ing') use(x.w); if (x.k === 'adj' && c.s && c.s.adjs && c.s.adjs.some((q) => q.w === x.w)) bad = true; if (x.k === 'all' && x.list.every((q) => q.k !== 'all') && group(x.list, x.looks)) bad = true; if (x.k === 'all' && x.list.filter((q) => q.k === 'ing' && !q.neg).length > 1 && !x.joint) bad = true; if (x.k === 'all' && x.joint === 'but' && !no_ && x.list.filter((q) => !q.neg && (q.k === 'ing' || (q.k === 'adj' && STATE.includes(q.w)))).length > 1) bad = true;
      if (x.k === 'all' && no_ && x.list.some((q) => q.w === 'swimming') && x.list.some((q) => q.k === 'pp' && q.x && q.x.what === 'place' && q.x.n !== 'pond')) bad = true;
      if (x.k === 'ing' && x.x && x.x.n && (no_ || x.neg) && ((x.w === 'reading' && x.x.n !== 'book') || (x.w === 'eating' && THINGS[x.x.n][2] !== 'eat') || (x.w === 'wearing' && THINGS[x.x.n][2] !== 'wear') || (x.w === 'holding' && THINGS[x.x.n][2] === 'wear'))) bad = true;
      if (x.k === 'pp' && x.x && !x.x.list) { const t = x.x; if ((no_ || x.neg) && ((x.p === 'in' && ['rock', 'log'].includes(t.n)) || (x.p === 'behind' && t.n === 'pond'))) bad = true; if (['it', 'they'].includes(t.det) && tree.list.indexOf(c) === 0) bad = true; if (t.what === 'thing' && !(x.p === 'in' && THINGS[t.n][2] === 'wear') && !(x.p === 'under' && t.n === 'umbrella')) bad = true; if (t.what === 'animal' && x.p === 'in') bad = true; if (['no', 'both', 'neither', 'some'].includes(t.det) || (t.det === 'it' && c.s && c.s.det === 'it')) bad = true; if (t.det === 'num' && t.count === 1) bad = true; if (t.what === 'place' && t.num === 'pl') bad = true; }
    });
    if (c.k === 'used' && (c.p.k === 'ing' || (c.p.k === 'all' && c.p.list.some((q) => q.k === 'ing')))) bad = true; if (c.k === 'isa' && (c.x.det !== 'a' || (c.s.n === c.x.n && !c.x.adjs.length))) bad = true; if (c.k === 'have' && c.s.mods && c.s.mods.some((m) => m.k === 'have')) bad = true;
    const id = JSON.stringify(c, (k, v) => (['i', 'j', 'b', 'timed'].includes(k) ? undefined : v)); if (seen.has(id)) bad = true; seen.add(id); if (c.k === 'same' && !c.neg && c.s && c.s.shared) bad = true; if (c.k === 'same') { const b = tree.list[tree.list.indexOf(c) - 1]; if (b && b.s && c.s && b.past === c.past && (c.s.det === 'it' || (b.s.n === c.s.n && same_(b.s) === same_(c.s)))) bad = true; }
  }
  const core = (p) => (p.w === 'awake' ? 'awake' : p.w === 'asleep' ? 'sleeping' : p.k === 'ing' && !p.x || p.k === 'adj' ? p.w : JSON.stringify(p, (k, v) => (['i', 'j'].includes(k) ? undefined : v))); tree.list.forEach((c, n) => { const b = tree.list[n - 1]; if (b && c.s && b.s && c.p && b.p && (c.s.det === 'it' || b.s.det === 'it' || c.s.n === b.s.n) && c.past === b.past && c.neg === b.neg && core(c.p) === core(b.p)) bad = true; if (b && c.s && b.s && c.p && b.p && (tree.front ? tree.joins[0] === 'although' : ['but', 'although'].includes(tree.joins[n - 1])) && c.neg === b.neg && (c.past === b.past || c.s.det === 'it' || c.s.n === b.s.n) && core(c.p) === core(b.p)) bad = true; });
  return bad;
}
/** tiles -> { v, … }: T true, M true if you are kind, F false (why: what is not so), U good English that this game does not know; broken: the first word that cannot follow; unfinished. */
export function judge(tiles, w) {
  const r = read(tiles); if (r.broken !== undefined) return { v: -1, broken: r.broken }; if (r.unfinished) return { v: -1, unfinished: true };
  if (['but', 'because', 'although', 'while', 'so'].some((j) => tiles.filter((x) => x === j).length > 1)) return { v: U, odd: true, tree: r.trees[0] };
  const l = r.trees.map((t) => judgeTree(t, w)), v = max(l.map((q) => (q.odd ? -2 : q.v))); return l.find((q) => (q.odd ? -2 : q.v) === v);
}

// ================================================================ 3 the picture does what the sentence says
const copy = (f) => ({ ...f, wear: (f.wear || []).map((q) => ({ ...q })), hold: (f.hold || []).map((q) => ({ ...q })) });
/** The picture after a false sentence: the frog really sits on the owl for a moment. res: what judge() gave. Returns { past, scene } or null when there is nothing to show. */
export function imagine(res, w) {
  const c = res.tree && res.tree.list[res.clause]; if (!c || !res.why) return null; const past = !!(c.past && w.past && c.k !== 'used'), from = past ? w.past : w.now, sc = { ...from, figs: from.figs.map(copy) }, G = GEO[sc.geo], y = res.why, at = (id) => sc.figs.find((f) => f.id === id);
  const used = (pl) => sc.figs.filter((f) => f.pl === pl).map((f) => f.x), spot = (pl) => { const l = G.spots.filter((s) => s.pl === pl), u = used(pl); return l.find((s) => !u.includes(s.x)) || (l[0] && { ...l[0], x: l[0].x + 34, y: l[0].y + 4 }); }, put = (f, s) => { if (s) Object.assign(f, { x: s.x, y: s.y, pl: s.pl }); if (f.doing === 'swimming') f.doing = null; };
  const give = (f, x, how) => { if (x.list) { for (const q of x.list) if (q.not) { f.wear = f.wear.filter((z) => z.thing !== q.n); f.hold = f.hold.filter((z) => z.thing !== q.n); } else give(f, q, how); return; } const t = { thing: x.n, col: (x.adjs.find((a) => a.kind === 'colour') || {}).w || { hat: 'red', scarf: 'blue', umbrella: 'yellow', balloon: 'red', lantern: null }[x.n] || null }, wear = THINGS[x.n][2]; if (how === 'eat' || wear === 'eat') { f.doing = 'eating'; f.food = x.n; } else if (wear === 'read') f.doing = 'reading'; else if (wear === 'wear') f.wear = [t, ...f.wear.filter((q) => q.thing !== t.thing)]; else f.hold = [t]; };
  const make = (f, p) => {
    if (p.neg) { undo(f, { ...p, neg: false }); return; } if (p.k === 'all') { p.list.forEach((q) => { if (holds(q, f, sc) === F || p.neg) make(f, q); }); return; }
    if (p.k === 'adj') { const k = adjKind(p.w); if (k === 'colour') f.col = p.w; else if (k === 'size') f.size = p.w; else if (k === 'mood') f.mood = p.w; else f.doing = p.w === 'asleep' ? 'sleeping' : null; }
    else if (p.k === 'have') { if (p.x.det === 'no') { f.wear = []; f.hold = []; if (['reading', 'eating'].includes(f.doing)) f.doing = null; } else give(f, p.x); } else if (p.k === 'than') { f.size = p.w === 'bigger' ? 'big' : 'small'; for (const o of refs(p.x, sc)) if (o !== f) o.size = p.w === 'bigger' ? 'small' : 'big'; }
    else if (p.k === 'ing') { if (p.w === 'swimming') put(f, spot('pond')); else if (p.w === 'flying') put(f, { x: f.x, y: Math.max(66, f.y - 70), pl: 'free' }); else if (p.x) give(f, p.x, p.w === 'eating' ? 'eat' : ''); else if (p.w === 'sitting') { if (f.pl === 'pond' || f.pl === 'sky') put(f, spot('log')); f.doing = null; } else { f.doing = p.w; if (p.w === 'eating') f.food = f.food || 'apple'; } }
    else if (p.k === 'pp') { const x = p.x.list ? p.x.list[0] : p.x;
      if (x.what === 'place') { const pl = { pond: { in: 'pond', on: 'pond', over: 'sky', above: 'sky' }, log: { on: 'log' }, rock: { on: 'rock', behind: 'behind' }, tree: { in: 'branch', on: 'branch', under: 'under', 'next to': 'under', near: 'under' } }[x.n][p.p]; if (pl && spot(pl)) put(f, spot(pl)); else { const b = G.box[x.n]; if (b[0] > G.w) return; const m = (b[0] + b[1]) / 2, near = p.p === 'next to' || p.p === 'near'; put(f, { x: near ? Math.min(G.w - 30, b[1] + 22) : m, y: p.p === 'over' || p.p === 'above' ? 62 : p.p === 'behind' ? 128 : near ? 160 : 172, pl: 'free' }); } }
      else if (x.what === 'thing') give(f, x); else { const o = refs(x, sc).filter((z) => z !== f)[0] || arrive(x); if (!o || o === f) return; const h = G.size * 0.72 * sizeOf(o);
        if (p.p === 'on' || p.p === 'in' || p.p === 'over' || p.p === 'above') put(f, { x: o.x, y: Math.max(50, o.y - h - (p.p === 'over' || p.p === 'above' ? 16 : 0)), pl: 'free' }); else if (p.p === 'under') put(o, { x: f.x, y: Math.max(50, f.y - G.size * 0.72 * sizeOf(f)), pl: 'free' }); else put(f, { x: Math.max(30, Math.min(G.w - 28, o.x + (o.x > G.w - 80 ? -1 : 1) * (p.p === 'behind' ? 20 : G.size * 0.9))), y: o.y - (p.p === 'behind' ? 5 : 0), pl: 'free' }); } }
  };
  const undo = (f, p) => {
    if (p.k === 'all') { p.list.forEach((q) => undo(f, q)); return; } if (p.k === 'adj') { const k = adjKind(p.w); if (k === 'colour') f.col = p.w === 'blue' ? 'orange' : 'blue'; else if (k === 'size') f.size = p.w === 'big' ? 'small' : 'big'; else if (k === 'mood') f.mood = p.w === 'sad' ? 'happy' : 'sad'; else f.doing = p.w === 'asleep' ? null : 'sleeping'; }
    else if (p.k === 'ing') { if (p.w === 'wearing') f.wear = []; else if (p.w === 'holding') f.hold = []; else if (p.w === 'swimming' || p.w === 'flying') put(f, spot('log')); else f.doing = p.w === 'sitting' ? 'jumping' : null; } else if (p.k === 'have') { f.wear = []; f.hold = []; } else if (p.k === 'pp') put(f, spot(f.pl === 'under' ? 'log' : 'under')); else if (p.k === 'than') f.size = p.w === 'bigger' ? 'small' : 'big';
  };
  const arrive = (x) => { if (!KIND[x.n]) return null; const s = spot(['under', 'log', 'pond'][sc.figs.length % 3]); const f = { id: 'n' + sc.figs.length, kind: x.n, x: s.x, y: s.y, pl: s.pl, size: null, col: KIND[x.n].cols[0], doing: null, wear: [], hold: [], mood: null, fresh: true }; for (const a of x.adjs) if (a.kind !== 'ing') make(f, { k: 'adj', w: a.w }); else make(f, { k: 'ing', w: a.w, x: null }); sc.figs.push(f); for (const m of x.mods || []) make(f, m); return f; };
  if (y.kind === 'rain') sc.rain = !sc.rain; else if (['moved', 'usedF', 'still', 'never'].includes(y.kind)) return null;
  else if (c.k === 'isa') { const f = y.f && at(y.f.id); if (!f) return null; if (c.neg) f.kind = f.kind === 'cat' ? 'dog' : 'cat'; else { f.kind = c.x.n; for (const a of c.x.adjs) make(f, { k: 'adj', w: a.w }); } f.col = KIND[f.kind].cols[0]; }
  else if (c.k === 'there' || y.kind === 'count' || y.kind === 'who') {
    const x = c.k === 'there' ? (c.x.list ? y.x : c.x) : c.s.list ? y.x || c.s.list[0] : c.s; if (!x || !KIND[x.n]) return null; const mine = () => sc.figs.filter((f) => f.kind === x.n), full = { ...x, mods: x.mods && x.mods.length ? x.mods : (c.x && c.x.mods) || [] };
    if (x.det === 'no' || (c.k === 'there' && c.neg)) sc.figs = sc.figs.filter((f) => f.kind !== x.n); else { const want = x.count || (x.det === 'both' || x.num === 'pl' ? 2 : 1), ok = () => refs(full, sc); for (const f of mine()) if (ok().length < want) { for (const a of x.adjs) make(f, a.kind === 'ing' ? { k: 'ing', w: a.w, x: null } : { k: 'adj', w: a.w }); for (const m of full.mods) if (holds(m, f, sc) === F) make(f, m); } while (ok().length < want && sc.figs.length < 9) if (!arrive(full)) break; const extra = ok().slice(want); if (x.count || x.det === 'num') sc.figs = sc.figs.filter((f) => !extra.includes(f)); }
    if (c.p && !c.neg) for (const f of refs(full, sc)) if (holds(c.p, f, sc) === F) make(f, c.p);
  } else { const f = y.f && at(y.f.id); if (!f) return null; const p = c.k === 'have' ? { k: 'have', x: c.x } : c.k === 'same' ? null : c.p; if (!p) f.doing = 'jumping'; else for (const q of c.s && c.s.num === 'pl' && !c.s.list ? refs(c.s, sc) : [f]) if (c.neg) undo(q, p); else if (holds(p, q, sc) === F) make(q, p); }
  return { past, scene: sc };
}

// ================================================================ 4 scenes, wishes, boards
const pick = (l, rnd) => l[Math.floor(rnd() * l.length) % l.length], mixed = (l, rnd) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const TCOL = ['red', 'blue', 'yellow', 'green'];
/** A picture. o: geo, n (how many animals), pair (two of a kind, one big and one small), rain, not (kinds that are not wanted). */
export function makeScene(rnd, { geo = 'wide', n = 5, pair = true, rain = false, not: bad = [] } = {}) {
  for (let round = 0; ; round++) {
    const spots = mixed(GEO[geo].spots, rnd), figs = [], take = (kind) => { const i = spots.findIndex((s) => KIND[kind].at.includes(s.pl) && !(s.pl === 'behind' && figs.some((f) => f.pl === 'rock')) && !(s.pl === 'rock' && figs.some((f) => f.pl === 'behind'))); return i < 0 ? null : spots.splice(i, 1)[0]; };
    const kinds = mixed(Object.keys(KIND).filter((k) => !bad.includes(k)), rnd); const twin = pair ? kinds.find((k) => !['sheep', 'dragon', 'owl'].includes(k)) : null; if (twin) { kinds.splice(kinds.indexOf(twin), 1); kinds.unshift(twin, twin); }
    for (const k of kinds) { if (figs.length >= n) break; if (k === 'bird' && figs.some((f) => KIND[f.kind].bird && f.kind !== 'bird')) continue; if (KIND[k].bird && k !== 'bird' && figs.some((f) => f.kind === 'bird')) continue; const s = take(k); if (!s) continue; figs.push({ id: figs.length + 1, kind: k, x: s.x, y: s.y, pl: s.pl, size: null, col: KIND[k].cols.length > 1 ? pick(KIND[k].cols, rnd) : KIND[k].cols[0], doing: null, wear: [], hold: [], mood: null }); }
    if (figs.length < n || (twin && figs.filter((f) => f.kind === twin).length < 2)) { if (round < 60) continue; }
    if (twin) { const [a, b] = figs.filter((f) => f.kind === twin); if (a && b) { a.size = rnd() < 0.5 ? 'big' : 'small'; b.size = a.size === 'big' ? 'small' : 'big'; b.col = a.col; } }
    dress(figs, rnd, rain); return { geo, rain, figs };
  }
}
/** What everybody does, holds and wears: no two do the same thing, so that every other animal gives a wrong answer that sounds right. */
function dress(figs, rnd, rain) {
  const jobs = mixed(['sleeping', 'singing', 'reading', 'eating', 'eating', 'jumping', 'fishing', 'sleeping'], rnd), foods = mixed(['apple', 'carrot', 'cake'], rnd), gear = mixed([['wear', 'hat'], ['wear', 'scarf'], ['hold', 'balloon'], ['hold', 'lantern'], ['wear', 'hat']], rnd), cols = mixed(TCOL, rnd); let umb = rain, k = 0, sad = rnd() < 0.5;
  for (const f of mixed(figs, rnd)) {
    f.wear = []; f.hold = []; f.doing = null; f.food = null; f.mood = null; const water = f.pl === 'pond' || f.pl === 'sky', can = KIND[f.kind].can; let i = jobs.findIndex((j) => (water ? j === 'singing' && f.pl === 'pond' && rnd() < 0.5 : j === 'fishing' ? f.pl === 'log' && can && !figs.some((q) => q.pl === 'log' && q.x < f.x) && !(f.pl === 'log' && f.x > GEO.wide.w / 2) : j === 'jumping' ? f.pl !== 'behind' && f.pl !== 'branch' : ['reading', 'eating'].includes(j) ? can : true)); if (f.pl === 'behind' && ['eating', 'reading'].includes(jobs[i])) i = jobs.indexOf('sleeping');
    if (i >= 0) { f.doing = jobs.splice(i, 1)[0]; if (f.doing === 'eating') f.food = foods.pop() || 'apple'; }
    if (umb && can && !water && !['reading', 'eating', 'fishing', 'sleeping', 'jumping'].includes(f.doing)) { f.hold = [{ thing: 'umbrella', col: cols[k++ % 4] }]; umb = false; } else if (can && f.pl !== 'sky' && gear.length && rnd() < 0.72) { const j = gear.findIndex(([how, what]) => (how === 'wear' && !(what === 'scarf' && f.pl === 'behind')) || (!['reading', 'eating', 'fishing', 'sleeping', 'jumping'].includes(f.doing) && f.pl !== 'pond' && f.pl !== 'behind')); if (j >= 0) { const [how, thing] = gear.splice(j, 1)[0]; f[how].push({ thing, col: thing === 'lantern' ? null : cols[k++ % 4] }); } }
    if (sad && !f.doing && !water) { f.mood = 'sad'; sad = false; } else if (f.doing === 'eating' || f.doing === 'jumping') f.mood = 'happy';
  }
  if (rain && umb) { const f = figs.find((q) => KIND[q.kind].can && !['pond', 'sky', 'behind'].includes(q.pl)); if (f) { f.doing = null; f.food = null; f.mood = null; f.hold = [{ thing: 'umbrella', col: pick(TCOL, rnd) }]; } }
}
/** Tonight, made from last night: everybody is somewhere else or does something else. */
export function nextNight(sc, rnd) {
  for (let round = 0; round < 80; round++) {
    const figs = sc.figs.map((f) => ({ ...f, wear: [], hold: [] })), spots = mixed(GEO[sc.geo].spots, rnd); let ok = true; const move = mixed(figs.map((f) => f.id), rnd).slice(0, 2);
    for (const f of figs) if (!move.includes(f.id)) { const i = spots.findIndex((s) => s.x === f.x && s.pl === f.pl); if (i >= 0) spots.splice(i, 1); } for (const f of figs) if (move.includes(f.id)) { const i = spots.findIndex((s) => KIND[f.kind].at.includes(s.pl) && PLACE_OF[s.pl] !== PLACE_OF[f.pl]); if (i < 0) { ok = false; break; } Object.assign(f, spots.splice(i, 1)[0]); } if (!ok) continue;
    dress(figs, rnd, false); if (figs.every((f) => { const o = sc.figs.find((q) => q.id === f.id); return f.pl !== o.pl || (f.doing !== o.doing && (f.doing || o.doing)); }) && figs.some((f) => f.doing)) return { ...sc, figs };
  } return { ...sc, figs: sc.figs.map((f) => ({ ...copy(f), doing: f.doing === 'sleeping' ? null : 'sleeping' })) };
}
const the = (f) => ['the', ...(f.size ? [f.size] : []), f.kind], an = (w) => (vowel(w) ? 'an' : 'a'), a_ = (...ws) => [an(ws[0]), ...ws];
const thing = (q) => a_(...(q.col ? [q.col] : []), q.thing), vary = (q, rnd) => ({ ...q, col: q.col && pick(TCOL.filter((c) => c !== q.col), rnd) });
/** What could be said of somebody after "is": { w: words, t: 'where' | 'doing' | 'have' | 'look' | 'who' }, true and false ones together; judge() decides. */
function tails(f, sc, rnd, band) {
  const others = sc.figs.filter((o) => o !== f && (!o.size || o.kind !== f.kind)), places = [['in', 'the', 'pond'], ['on', 'the', 'log'], ...(sc.geo === 'wide' ? [['on', 'the', 'rock'], ['behind', 'the', 'rock']] : []), ['in', 'the', 'tree'], ['under', 'the', 'tree'], ...(sc.figs.some((o) => o.pl === 'sky') ? [['over', 'the', 'pond']] : [])], out = [];
  for (const w of places) out.push({ w, t: 'where' }); for (const o of others) out.push({ w: ['next to', ...the(o)], t: 'where' });
  for (const w of ['sleeping', 'singing', 'swimming', 'jumping', 'fishing', 'flying', 'sitting']) out.push({ w: [w], t: 'doing' }); out.push({ w: ['reading', 'a', 'book'], t: 'doing' }, { w: ['reading'], t: 'doing' }); for (const q of ['apple', 'carrot', 'cake']) out.push({ w: ['eating', ...a_(q)], t: 'doing' });
  const wear = sc.figs.flatMap((o) => o.wear), hold = sc.figs.flatMap((o) => o.hold); for (const q of wear) out.push({ w: ['wearing', ...thing(q)], t: 'have' }, { w: ['wearing', ...thing(vary(q, rnd))], t: 'have' }); for (const q of hold) out.push({ w: ['holding', ...thing(q)], t: 'have' }, ...(q.col ? [{ w: ['holding', ...thing(vary(q, rnd))], t: 'have' }] : []));
  for (const w of ['asleep', 'awake', 'sad']) out.push({ w: [w], t: 'look' }); if (KIND[f.kind].cols.length > 1 || f.kind === 'frog') for (const w of new Set([f.col, ...sc.figs.map((o) => o.col)])) if (w) out.push({ w: [w], t: 'look' }); if (f.size) out.push({ w: ['big'], t: 'look' }, { w: ['small'], t: 'look' });
  if (band === 'B') { for (const o of others) { const k = sizeOf(f) / sizeOf(o); if (k > 1.3 || k < 0.77) out.push({ w: ['bigger', 'than', ...the(o)], t: 'look' }, { w: ['smaller', 'than', ...the(o)], t: 'look' }); } }
  return out;
}
const PARTS = (x, k, fn) => { if (!x) return; if (Array.isArray(x)) { x.forEach((y) => PARTS(y, k, fn)); return; } if (typeof x !== 'object') return; fn(x); for (const q of ['list', 's', 'p', 'x', 'y', 'mods']) PARTS(x[q], k, fn); };
/** Does a good sentence answer the wish? '' when it does, else what is missing: 'who', 'where', 'doing', 'have', 'count', 'not', 'join', 'long', 'past', 'now', 'both', 'gold'. */
export function misses(wish, tiles, tree, w, path = null) {
  if (!tree || tree.question || tree.free) return 'who'; const l = tree.list, kindOf = (id) => w.now.figs.find((q) => q.id === id), night = (c) => (c.past && w.past ? w.past : w.now);
  // is x the one that was asked about? "a dog" and "there is a dog" can be the other dog: then the sentence must be so of the right one
  const hits = (c, x, id) => { if (!x || x.what !== 'animal') return false; const sc = night(c), f = kindOf(id), g = sc.figs.find((q) => q.id === id), twins = w.now.figs.filter((q) => q.kind === f.kind).length > 1, size = x.adjs.find((a) => a.kind === 'size'); if (x.n !== f.kind || (twins && size && size.w !== f.size)) return refs(x, sc).some((q) => q.id === id);
    if (!twins || size || x.det !== 'a' || wish.dream || wish.count || !g) return true; return c.k === 'there' ? refs(x, sc).some((q) => q.id === id) : c.k === 'be' ? (c.neg ? deny(c.p, g, sc) : holds(c.p, g, sc)) >= M : c.k === 'have' ? hasThing(c.x, thingsOf(g)) >= M : true; };
  const own = (c) => { const x = c.s || (c.k === 'there' ? c.x : null); return x && x.list ? x.list : [x]; }, mine = (id) => { let m = id === wish.who[0]; return l.map((c) => { const xs = own(c); if (!xs[0]) return false; if (xs[0].det === 'it' || xs[0].det === 'they') return tree.front || m; m = xs.some((x) => hits(c, x, id)); return m; }); };
  const topicOf = (id) => { if (mine(id).some(Boolean) && !(tree.front && !l.some((c) => own(c).some((x) => hits(c, x, id))))) return true; if (!wish.join) return false; let hit = false; PARTS(l, '', (x) => { if (x.k === 'pp' && x.x && x.x.what === 'animal' && x.x.n === kindOf(id).kind) hit = true; }); return hit; };
  if (wish.who.some((id) => !topicOf(id))) return 'who'; const his_ = mine(wish.who[0]), fit_ = l.filter((c, i) => (wish.who.length > 1 || his_[i]) && (wish.tense === 'past' ? c.past || c.k === 'used' : wish.tense === 'now' ? !c.past : true)); let where = false, doingIs = false, have = false, count = false, neg = false, past = false, now = false, both = false;
  for (const c of l) { if (c.neg) neg = true; if (c.k === 'moved' || c.k === 'used' || c.anymore) both = true; if (c.past) past = true; else now = true; if (c.k === 'same' && c.neg) neg = true; }
  // "it is not flying" does not say what it does, "it is wearing a hat" neither
  const says = fit_.flatMap((c) => (!c.neg || c.anymore || wish.dream || wish.neg ? [c] : c.p && c.p.k === 'all' && c.p.joint === 'but' ? [c.p.list[1]] : []));
  PARTS(says, '', (x) => { if (x.k === 'pp') where = true; if (x.k === 'ing' && !['wearing', 'holding'].includes(x.w)) doingIs = true; if (x.k === 'adj' && STATE.includes(x.w)) doingIs = true; if (x.k === 'have' || (x.k === 'ing' && ['wearing', 'holding', 'reading', 'eating'].includes(x.w))) have = true; });
  PARTS(l, '', (x) => { if (x.neg) neg = true; if (x.what === 'animal') { const all = w.now.figs.filter((f) => f.kind === x.n).length; if ((x.det === 'num' && x.count !== all && x.count > 1) || ((x.det === 'num' || (x.det === 'the' && x.count)) && x.count === all) || (['no', 'both', 'neither'].includes(x.det) && !x.adjs.length)) count = true; } });
  if (wish.where && !where && !l.some((c) => c.k === 'moved')) return wish.tense === 'past' ? 'whereWas' : 'where'; if (wish.doing && !doingIs) return wish.tense === 'past' ? 'did' : 'doing'; if (wish.have && !have) return 'have'; if (wish.count && !count) return 'count'; if (wish.neg && !neg) return 'not'; if (wish.join && l.length < 2 && !l.some((c) => (c.s && c.s.list) || (c.x && c.x.list)) && wish.who.length < 2) return 'join'; if (wish.long && wordsIn(tiles) < wish.long) return 'long';
  if (wish.tense === 'past' && !past) return 'past'; if (wish.tense === 'now' && !now) return 'now';
  if (wish.tense === 'both' && !both) { const kind = w.now.figs.find((q) => q.id === wish.who[0]).kind, his = (c) => { const x = c.s || c.x; return !!x && (x.det === 'it' || x.n === kind); }, was = l.find((c) => c.past && his(c)), is = l.find((c) => !c.past && his(c)); if (!was || !is) return 'both'; const f = w.now.figs.find((q) => q.id === wish.who[0]), g = w.past.figs.find((q) => q.id === f.id), turn = (c, to) => { if (c.k !== 'be') return F; const v = holds(c.p, to === 'now' ? f : g, to === 'now' ? w.now : w.past); return c.neg ? not(v) : v; }; if (turn(was, 'now') >= M && turn(is, 'past') >= M) return 'same'; } if (wish.gold !== undefined && path && !path.includes(wish.gold)) return 'gold'; if (l.some((c) => c.k === 'isa' && c.neg && c.s && c.s.n && c.s.n !== c.x.n)) return 'easy'; return '';
}
export const neighbours = (a, b) => a !== b && Math.abs(a % SIDE - b % SIDE) < 2 && Math.abs(Math.floor(a / SIDE) - Math.floor(b / SIDE)) < 2;
export const NEAR = Array.from({ length: SIDE * SIDE }, (_, i) => Array.from({ length: SIDE * SIDE }, (_x, j) => j).filter((j) => neighbours(i, j)));
/** Every sentence that lies on a board (grid: 25 words, '' = no firefly), each with one of its paths: [{ path, tiles, v, fit }]. fit: it answers the wish. */
export function search(grid, w, wish, { max: most = 11, limit = 60000 } = {}) {
  const found = new Map(), path = [], on = new Array(grid.length).fill(false); let nodes = 0;
  const go = (state) => {
    if (nodes++ > limit) return; if (state.some((p) => p.ok)) { const tiles = path.map((i) => grid[i]), id = tiles.join(' '); if (!found.has(id)) { const r = judge(tiles, w); found.set(id, { path: [...path], tiles, v: r.v, r, fit: !misses(wish, tiles, r.tree, w) }); } }
    if (path.length >= most) return; const next = path.length ? NEAR[path[path.length - 1]] : grid.map((_, i) => i), tried = new Map(); for (const i of next) { if (on[i] || !grid[i]) continue; let s = tried.get(grid[i]); if (!s) { s = feed(state, grid[i]); tried.set(grid[i], s); } if (!s.length) continue; on[i] = true; path.push(i); go(s); path.pop(); on[i] = false; }
  }; go(start()); const out = [...found.values()]; out.full = nodes > limit; out.nodes = nodes; return out;
}
/** Right for this wish: true and to the point; for a dream wish false and to the point. */
export const right = (q, wish) => q.fit && (wish.dream ? q.v === F : q.v >= M);

/** Everything that can be said for a wish, true and false: lists of tiles made from patterns. */
function sayings(wish, w, rnd, band, level) {
  const sc = wish.tense === 'past' ? w.past : w.now, f = sc.figs.find((q) => q.id === wish.who[0]), out = [], S = the(f), is = wish.tense === 'past' ? 'was' : 'is', add = (...ws) => out.push(ws.flat()), ts = mixed(tails(f, sc, rnd, band), rnd), where = ts.filter((t) => t.t === 'where'), doings = ts.filter((t) => t.t === 'doing'), haves = ts.filter((t) => t.t === 'have'), looks = ts.filter((t) => t.t === 'look');
  const colour = f.col && !f.size && !['owl', 'sheep'].includes(f.kind) ? ['the', f.col, f.kind] : S, twins = sc.figs.filter((q) => q.kind === f.kind), P = plural(f.kind);
  const one = (g, scene, be, ts2 = null) => { const t = ts2 || tails(g, scene, rnd, band); return t.map((q) => [...the(g), be, ...q.w]); };
  if (wish.tense === 'both' || (wish.want === 'both' && rnd() < 0.62)) {
    const b = w.now.figs.find((q) => q.id === f.id), a = w.past.figs.find((q) => q.id === f.id), then = tails(a, w.past, rnd, band).filter((t) => t.t !== 'look'), now = tails(b, w.now, rnd, band).filter((t) => t.t !== 'look');
    for (let i = 0; i < 70; i++) { const p = pick(then, rnd), q = pick(now, rnd), late_ = rnd() < 0.5 && wish.live === undefined ? ['last night'] : []; add(S, 'was', p.w, late_, pick(['but', 'and'], rnd), pick([['now'], []], rnd), 'it', 'is', q.w); } for (const p of then) if (band === 'B') { if (p.t === 'where') add(S, 'used to', 'be', p.w); if (p.t === 'where') add(S, 'is', 'not', p.w, 'any more'); else add(S, "isn't", p.w, 'any more'); }
    if (band === 'B') for (const x of ['pond', 'log', 'tree']) for (const y of ['pond', 'log', 'tree']) if (x !== y) add(S, 'has moved', 'from', 'the', x, 'to', 'the', y); return out;
  }
  if (wish.join || wish.long > 8) {
    const g = sc.figs.find((q) => q.id === wish.who[1]) || pick(sc.figs.filter((q) => q !== f), rnd), A = mixed([...ts], rnd), B = mixed(tails(g, sc, rnd, band), rnd), joins = band === 'B' ? ['and', 'but', 'while', 'although'] : ['and', 'but'];
    for (let i = 0; i < 90; i++) { const x = pick(A, rnd), y = pick(B, rnd); add(S, is, x.w, pick(joins, rnd), wish.who.length > 1 || rnd() < 0.5 ? [...the(g), is] : ['it', is], wish.who.length > 1 || rnd() < 0.5 ? y.w : pick(A, rnd).w); if (i % 5 === 0) add(S, is, x.w, 'but', the(g), is, 'not'); if (sc.rain && i % 3 === 0) add(S, is, pick(ts.filter((q) => q.w[0] === 'holding').concat(ts), rnd).w, 'because', 'it', 'is', 'raining'); } if (wish.who.length > 1) for (const x of A.slice(0, 12)) add('there', is, a_(f.size || f.kind, ...(f.size ? [f.kind] : [])), 'and', a_(g.size || g.kind, ...(g.size ? [g.kind] : [])), x.w); return out;
  }
  if (wish.count) { const n = twins.length; for (const t of [...where, ...doings.slice(0, 5)]) { add('there', 'are', 'two', P, t.w); add('two', P, 'are', t.w); add('there', 'is', 'one', f.kind, t.w); if (band === 'B') { add('both', P, 'are', t.w); add('neither', 'of', 'the', P, 'is', t.w); } } for (const k of ['two', 'three', 'four']) { add('there', 'are', k, P); add('there', 'are', k, f.col || 'big', P); } add('there', 'is', 'one', f.kind); add('there', 'is', 'one', 'big', f.kind); add('there', 'is', 'one', 'small', f.kind); add('there', 'are', 'no', P); return n ? out : out; }
  if (wish.moth) { for (const q of haves) { add(S, 'has', q.w.slice(1)); add(colour, 'has', q.w.slice(1)); } for (const q of ['apple', 'carrot', 'cake', 'book']) add(S, 'has', a_(q)); for (const g of ['sad', 'happy', 'asleep', 'awake']) add(S, 'looks', g); if (f.size) for (const t of where) add('there', 'are', 'two', P, t.w); for (const g of sc.figs.filter((q) => q !== f)) { add(S, 'has', 'the', pick(COLOURS, rnd), pick(['hat', 'scarf', 'balloon'], rnd)); } for (const t of where.slice(0, 4)) for (const q of haves) add(['the', f.kind], t.w, 'has', q.w.slice(1)); return out; }
  if (wish.neg) { for (const t of ts) { add(S, is, 'not', t.w); add(S, is + "n't", t.w); } for (const t of doings) for (const p of where) add(S, is, 'not', t.w, p.w); return out; }
  const D = wish.where ? [] : [...doings, ...haves], E2 = wish.doing ? doings.concat(haves) : wish.have ? haves : D; if (!wish.doing && !wish.have) for (const t of where) { add(S, is, t.w); add(S, is, 'sitting', t.w); add('there', is, a_(...(f.size ? [f.size] : []), f.kind), t.w); }
  for (const t of E2) { add(S, is, t.w); if (!f.size) add(colour, is, t.w); for (const p of mixed(where, rnd).slice(0, 5)) { add(S, is, t.w, p.w); if (!f.size) add(colour, is, t.w, p.w); if (!wish.tense) add('there', is, a_(...(f.size ? [f.size] : []), f.kind), t.w, p.w); } } if (!wish.where && !wish.doing) { for (const t of haves) add(S, is === 'was' ? 'was' : 'has', is === 'was' ? t.w : t.w.slice(1)); if (!wish.have) for (const t of looks) add(S, is, t.w); }
  if (wish.where) for (const t of where) for (const p of mixed(where, rnd).slice(0, 4)) if (p !== t) add(S, is, t.w, p.w); if (wish.tense === 'past') for (const l of out.slice()) if (rnd() < 0.5) out.push([...l, 'last night']); if (band === 'B' && f.size) for (const h of f.wear.concat(f.hold)) for (const t of [...where, ...doings]) add('the', f.kind, 'that', is, f.wear.includes(h) ? 'wearing' : 'holding', thing(h), is, t.w); return out;
}
/** Lays a sentence into the grid; it may go over words that lie there already. Returns its path or null. new_: how many empty places it may use. */
function lay(grid, tiles, rnd, new_) {
  const path = []; let steps = 0; const go = (n, left) => { if (n === tiles.length) return true; if (steps++ > 400) return false; const near = path.length ? NEAR[path[path.length - 1]] : grid.map((_, i) => i), same = mixed(near.filter((i) => grid[i] === tiles[n] && !path.includes(i)), rnd), empty = mixed(near.filter((i) => !grid[i] && !path.includes(i)), rnd); for (const i of [...same, ...(left > 0 ? empty.slice(0, 3) : [])]) { path.push(i); if (go(n + 1, left - (grid[i] ? 0 : 1))) return true; path.pop(); } return false; };
  if (!go(0, new_)) return null; path.forEach((i, n) => { grid[i] = tiles[n]; }); return path;
}
/** Makes the board for a wish, in small steps: a generator, so that the work can be cut into bites; it hands out the best board so far. Its value: { grid, all: every sentence, good: the right ones, share, tries }. */
export function* boardMaker(wish, w, level, grade, rnd, { tries = 80 } = {}) {
  const band = bandOf(grade), ban = wish.moth ? ['is', "isn't"] : []; let best = null; const most = level === 1 ? 10 : 12;
  for (let n = 0; n < tries; n++) {
    const say = new Map(), doer = (wish.tense === 'past' && w.past ? w.past : w.now).figs.find((f) => f.id === wish.who[0]), job = doer && (doer.doing || (doer.pl === 'pond' ? 'swimming' : doer.pl === 'sky' ? 'flying' : 'sitting')), doesIt = (q) => q.tiles.includes(job) || (job === 'sleeping' && q.tiles.includes('asleep')); for (const l of mixed(sayings(wish, w, rnd, band, level), rnd)) if (l.length <= most && !l.some((q) => ban.includes(q))) say.set(l.join(' '), l); const T3 = [], F3 = []; for (const l of say.values()) { const r = judge(l, w), q = { tiles: l, v: r.v, n: wordsIn(l), fit: !misses(wish, l, r.tree, w) }; if (!q.fit) continue; if (wish.dream ? q.v === F : q.v === T) T3.push(q); else if (wish.dream ? q.v >= M : q.v === F) F3.push(q); if (T3.length > 26 && F3.length > 50) break; } yield best;
    if (T3.length < 2) continue; const grid = new Array(SIDE * SIDE).fill(''), long = level === 1 ? 8 : level === 2 ? 10 : 8, first = pick(T3.filter((q) => (wish.count ? q.tiles.includes('two') : wish.doing && !doesIt(q) ? false : wish.moth ? true : q.n >= Math.max(long, wish.long || 0))).concat(T3.length ? [] : []), rnd) || pick(T3, rnd); if (!first || !lay(grid, first.tiles, rnd, 25)) continue;
    const near = (l) => l.map((q) => [q.tiles.filter((x) => grid.includes(x)).length / q.tiles.length + rnd() * 0.35, q]).sort((a, b) => b[0] - a[0]).map((q) => q[1]), free = () => grid.filter((q) => !q).length; let good = 1; const heads = new Set([first.tiles.join(' ')]);
    for (const q of near(T3)) { if (good >= 3) break; if (heads.has(q.tiles.join(' '))) continue; if (lay(grid, q.tiles, rnd, Math.min(5, free() - 5))) { good++; heads.add(q.tiles.join(' ')); } } let bad = 0; for (const q of near(F3)) { if (bad >= 7 || free() < 1) break; if (lay(grid, q.tiles, rnd, Math.min(3, free()))) bad++; }
    const loose = mixed([...F3.flatMap((q) => q.tiles.slice(3)), 'the', 'the', ...(ban.length ? ['has', 'are'] : ['is'])], rnd); grid.forEach((q, i) => { if (!q) grid[i] = pick(loose.length ? loose : ['the'], rnd); }); yield best;
    const list = search(grid, w, wish, { max: most }), fits = list.filter((q) => q.fit && q.v !== U), ok = fits.filter((q) => right(q, wish)), share = ok.length / Math.max(1, fits.length); let gold; const longs = ok.filter((q) => wordsIn(q.tiles) >= long).length;
    if (wish.golden) { const c = grid.map((_, i) => ok.filter((q) => q.path.includes(i)).length); const l = c.map((k, i) => [k, i]).filter(([k, i]) => k >= 2 && k < ok.length * 0.8 && !['the', 'is', 'a', 'an', f0(w, wish).kind].includes(grid[i]) && (!wish.star || STARS.includes(grid[i]))); if (l.length) gold = pick(l, rnd)[1]; }
    const score = (ok.length >= 3 ? 0 : 5 - ok.length) + Math.max(0, share - (wish.dream ? 0.36 : level === 1 ? 0.27 : level === 2 ? 0.18 : 0.24)) * 20 + (wish.want && !ok.some((q) => q.tiles.some((x) => STARS.includes(x)) && q.tiles.some((x) => x === 'was' || x === 'used to')) ? 1 : 0) + (wish.golden && gold === undefined ? 2 : 0) + (wish.star && !ok.some((q) => q.tiles.includes(wish.star)) ? 3 : 0) + (list.full ? 5 : 0) + (longs || wish.moth || wish.count ? 0 : 1) + (fits.length < 7 ? 1 : 0) + (wish.count && !ok.some((q) => q.tiles.includes('two')) ? 4 : 0) + (wish.doing && !ok.some(doesIt) ? 4 : 0) + (ok.some((q) => q.tiles.length <= (level === 1 ? 6 : 9)) || wish.long ? 0 : 1); if (!best || score < best.score) best = { grid, all: list, good: ok, share, score, gold, tries: n + 1 }; if (score === 0 || (score <= 1 && n > 14) || (score < 2.2 && n > 45)) break; yield best;
  } return best;
}
const f0 = (w, wish) => w.now.figs.find((q) => q.id === wish.who[0]);

// ================================================================ a visit
const TEXT = {
  about: (x) => [`Tell me about the ${x}!`, 'Kể về'], where: (x) => [`Where is the ${x}?`, 'Ở đâu:'], doing: (x) => [`What is the ${x} doing?`, 'Đang làm gì:'], count: (x, y, f) => [`How many ${plural(f.kind)} can you see?`, 'Có mấy con:'],
  moth: (x) => [`No "is" now! Tell me about the ${x}!`, 'Không có is, kể về'], neg: (x) => [`Use "not"! Tell me about the ${x}.`, 'Dùng not, kể về'], gold: (x) => [`Use the golden word! Tell me about the ${x}.`, 'Dùng từ vàng, kể về'],
  two: (x, y) => [`Tell me about the ${x} and the ${y}!`, 'Kể về cả hai:'], long: (x) => [`Eight words or more! Tell me about the ${x}.`, 'Từ 8 từ trở lên, kể về'], dream: (x) => [`Say something about the ${x} that is NOT true!`, 'Nói một điều KHÔNG đúng về'], star: (x) => [`Use the golden star word! Tell me about the ${x}.`, 'Dùng từ có sao vàng, kể về'],
  was: (x) => [`Where was the ${x} last night?`, 'Đêm qua ở đâu:'], did: (x) => [`What was the ${x} doing last night?`, 'Đêm qua làm gì:'], tonight: (x) => [`Tell me about the ${x} tonight!`, 'Đêm nay thế nào:'], both: (x) => [`Tell me about the ${x} last night AND tonight!`, 'Kể cả đêm qua lẫn đêm nay:'], live: (x) => [`Where was the ${x} before, and what about now?`, 'Kể cả lúc nãy lẫn bây giờ:'], free: (x) => [`Tell me about the ${x}, then or now!`, 'Đêm qua hay đêm nay đều được:'],
};
const SHAPE = { where: { where: 1 }, doing: { doing: 1 }, count: { count: 1 }, moth: { moth: 1 }, neg: { neg: 1 }, gold: { golden: 1 }, two: { join: 1 }, long: { long: 8 }, dream: { dream: 1 }, star: { join: 1, golden: 1, long: 0 }, was: { where: 1, tense: 'past', want: 'both' }, did: { doing: 1, tense: 'past', want: 'both' }, tonight: { tense: 'now', want: 'both' }, both: { tense: 'both' }, live: { tense: 'both', live: 1 }, free: { want: 'both' }, about: {} };
const nameOf = (f) => (f.size ? `${f.size} ${f.kind}` : f.kind);
export function makeWish(type, f, g = null) { const [en, vi] = TEXT[type](nameOf(f), g ? nameOf(g) : '', f), size = (q) => (q.size === 'big' ? ' to' : q.size === 'small' ? ' nhỏ' : ''); return { type, en, vi: `${vi} ${KIND[f.kind].vi}${type === 'count' ? '' : size(f)}${g ? ' và ' + KIND[g.kind].vi + size(g) : ''}`, who: g ? [f.id, g.id] : [f.id], ...SHAPE[type] }; }
/** Somebody goes to another place while the child looks: { past: a moment ago, now }. */
export function stir(sc, rnd) {
  for (let n = 0; n < 60; n++) { const f0_ = pick(sc.figs, rnd), free = GEO[sc.geo].spots.filter((s) => KIND[f0_.kind].at.includes(s.pl) && PLACE_OF[s.pl] !== PLACE_OF[f0_.pl] && !sc.figs.some((q) => q.x === s.x && q.pl === s.pl)); if (!free.length) continue; const s = pick(free, rnd), figs = sc.figs.map(copy), f = figs.find((q) => q.id === f0_.id); Object.assign(f, { x: s.x, y: s.y, pl: s.pl, doing: null, food: null }); return { past: sc, now: { ...sc, figs }, who: f.id }; } return null;
}
/** The six rounds of a visit: [{ wish, world: { now, past, topic }, event: '' | 'moth' | 'dream' | 'live', fresh: a new picture }]. */
export function makeVisit(level, grade, st = null, rnd = Math.random) {
  const out = [], miss = st && Array.isArray(st.miss) ? st.miss : [], one = (l) => l.find((t) => miss.includes(`f${level}_${t}`) && rnd() < 0.8) || pick(l, rnd), used = []; const add = (type, w, f, o = {}, g = null) => { used.push(f.id); const { g: _, ...more } = o; out.push({ wish: { id: `f${level}_${type}`, ...makeWish(type, f, g), ...more.wish }, world: { ...w, topic: f, ask: g ? [f.id, g.id] : [f.id] }, event: more.event || '', fresh: !!more.fresh }); };
  const free = (sc, ok = () => true) => { const l = sc.figs.filter(ok); return pick(l.filter((f) => !used.includes(f.id)).length ? l.filter((f) => !used.includes(f.id)) : l.length ? l : sc.figs, rnd); }, busy = (f) => f.doing || f.pl === 'pond' || f.pl === 'sky' || f.wear.length + f.hold.length > 0, has = (f) => f.wear.length + f.hold.length > 0;
  const wet = (sc) => sc.figs.some((f) => f.pl === 'pond');
  if (level === 1) {
    let a; do a = makeScene(rnd); while (!wet(a) || !a.figs.some((f) => !f.size && has(f)) || a.figs.filter((f) => !f.size && busy(f)).length < 2); const A = { now: a, past: null }, thief = pick(a.figs.filter((f) => !f.size && has(f)), rnd); used.push(thief.id); add('about', A, free(a, (f) => !f.size), { fresh: true }); add(one(['where', 'doing']), A, free(a, busy)); add('moth', A, thief, { event: 'moth' });
    used.length = 0; let b; do b = makeScene(rnd, { not: a.figs.slice(0, 2).map((f) => f.kind) }); while (!wet(b) || !b.figs.some((f) => f.size) || b.figs.filter((f) => !f.size && busy(f)).length < 2); const B = { now: b, past: null }; add('count', B, b.figs.find((f) => f.size), { fresh: true }); add(one(['neg', 'doing', 'where']), B, free(b, (f) => !f.size && busy(f))); add('gold', B, free(b, busy));
  } else if (level === 2) {
    let a; do a = makeScene(rnd, { rain: rnd() < 0.5 }); while (!wet(a) || a.figs.filter((f) => !f.size && busy(f)).length < 2); const A = { now: a, past: null }, pair = (sc) => { const f = free(sc, (q) => !q.size && busy(q)), g = pick(sc.figs.filter((q) => q !== f && q.kind !== f.kind && busy(q)).concat(sc.figs.filter((q) => q !== f && q.kind !== f.kind)).slice(0, 2), rnd); return [f, g]; };
    let [f, g] = pair(a); add('two', A, f, { fresh: true }, g); add('long', A, free(a, busy)); add('dream', A, free(a, (q) => !q.size), { event: 'dream' });
    used.length = 0; let b; do b = makeScene(rnd, { rain: !a.rain, not: a.figs.slice(0, 2).map((q) => q.kind) }); while (!wet(b) || b.figs.filter((q) => !q.size && busy(q)).length < 2); const B = { now: b, past: null }, umb = b.figs.find((q) => q.hold.some((h) => h.thing === 'umbrella')), star = b.rain && umb ? 'because' : bandOf(grade) === 'B' ? pick(['while', 'although'], rnd) : 'but'; add('star', B, b.rain && umb ? umb : free(b, busy), { fresh: true, wish: { star } }); [f, g] = pair(b); add('two', B, f, {}, g); add('long', B, free(b, busy));
  } else {
    const nights = () => { for (;;) { const past = makeScene(rnd, { geo: 'half', n: 3, pair: false }), now = nextNight(past, rnd); if (past.figs.length === 3 && now.figs.filter((f) => PLACE_OF[f.pl] !== PLACE_OF[past.figs.find((q) => q.id === f.id).pl]).length >= 2 && past.figs.filter((f) => f.doing).length >= 2) return { now, past }; } }, A = nights(), moved = (w, f) => PLACE_OF[f.pl] !== PLACE_OF[w.past.figs.find((q) => q.id === f.id).pl], did = (w, f) => !!w.past.figs.find((q) => q.id === f.id).doing;
    const t1 = one(['was', 'did']); add(t1, A, free(A.now, (f) => t1 === 'was' || did(A, f)), { fresh: true }); add('tonight', A, free(A.now, busy)); add('both', A, free(A.now, (f) => moved(A, f)));
    const live = stir(A.now, rnd), L = live ? { now: live.now, past: live.past } : A; used.length = 0; add(live ? 'live' : 'both', L, live ? live.now.figs.find((f) => f.id === live.who) : free(A.now), { event: live ? 'live' : '' });
    used.length = 0; const B = nights(), t2 = t1 === 'was' ? 'did' : 'was'; add(t2, B, free(B.now, (f) => t2 === 'was' || did(B, f)), { fresh: true }); add('free', B, free(B.now, (f) => moved(B, f)));
  } return out;
}
/** Three small boards for the try that is not counted: they have few words and one way. */
export function trialRound(level) {
  if (level > 3) return trial5(level);
  const fig = (id, kind, geo, n, o = {}) => { const s = GEO[geo].spots[n]; return { id, kind, x: s.x, y: s.y, pl: s.pl, size: null, col: KIND[kind].cols[0], doing: null, food: null, wear: [], hold: [], mood: null, ...o }; }, pack = (rows) => rows.flatMap((r) => r.split(',').map((q) => q.trim()));
  if (level === 3) { const past = { geo: 'half', rain: false, figs: [fig(1, 'frog', 'half', 2), fig(2, 'owl', 'half', 4, { doing: 'sleeping' })] }, now = { ...past, figs: [fig(1, 'frog', 'half', 0), fig(2, 'owl', 'half', 4)] }; return { wish: { id: 't3', ...makeWish('both', now.figs[0]) }, world: { now, past, topic: now.figs[0] }, trial: true, fresh: true, event: '', grid: pack(['the,frog,was,on,', ',,log,the,', ',,but,now,', 'pond,,is,it,', 'the,in,,,']), way: [0, 1, 2, 3, 8, 7, 12, 13, 18, 17, 21, 20, 15] }; }
  const now = { geo: 'wide', rain: false, figs: [fig(1, 'frog', 'wide', 4), fig(2, 'owl', 'wide', 7, { doing: 'sleeping' })] }, w = { now, past: null, topic: now.figs[0] };
  if (level === 2) return { wish: { id: 't2', ...makeWish('two', now.figs[0], now.figs[1]) }, world: w, trial: true, fresh: true, event: '', grid: pack(['the,frog,is,on,', ',,log,the,', 'owl,the,and,,', 'is,asleep,,,', ',singing,,,']), way: [0, 1, 2, 3, 8, 7, 12, 11, 10, 15, 16] };
  return { wish: { id: 't1', ...makeWish('about', now.figs[0]) }, world: w, trial: true, fresh: true, event: '', grid: pack([',the,frog,,', ',is,on,,', ',in,the,,', ',pond,log,,', ',,,,']), way: [1, 2, 6, 7, 12, 17] };
}

// ================================================================ what to say when a sentence does not work
/** The reason why the word at i cannot follow, in one Vietnamese line. */
export function brokenWhy(tiles, i) {
  const w = tiles[i], p = tiles[i - 1] || '', n = NOUN.get(w), b = BE[w], last = tiles.slice(0, i).reverse().find((q) => NOUN.has(q)), q = `“${w}”`, was = `“${p}”`;
  if ((p === 'a' || p === 'an') && n && n.num === 'pl') return `“${p}” chỉ đi với một con, một thứ; ${q} là nhiều.`; if (p === 'a' && vowel(w)) return `Trước ${q} (bắt đầu bằng u, e, o, a, i) phải là an, không phải a.`; if (p === 'an' && !vowel(w)) return `“an” chỉ đứng trước u, e, o, a, i; trước ${q} phải là a.`;
  if (n && NUM[p] > 1 && n.num === 'sg') return `${was} là nhiều con, nên danh từ phải có s.`; if (n && (p === 'one') && n.num === 'pl') return `“one” là một con thôi, không đi với ${q}.`;
  if (BE[p] && BE[p][0] === 'pl' && ['a', 'an', 'one'].includes(w)) return `${was} là nói nhiều con, không đi với ${q}. Một con thì dùng is, was.`; if (BE[p] && BE[p][0] === 'sg' && NUM[w] > 1) return `${was} là nói một con, không đi với ${q}. Nhiều con thì dùng are, were.`;
  if (i > 1 && ['the', 'a', 'an', 'one', ...Object.keys(NUM)].includes(tiles[i - 2]) && adjKind(p) && !n && !adjKind(w) && !DOING[w]) return `Sau ${was} còn thiếu tên con vật hay đồ vật (the ${p} …), chưa nói ${q} được.`;
  if (w === 'used to' || (w === 'last night' && tiles.slice(0, i).includes('used to'))) { if (tiles.slice(0, i).includes('last night') || w === 'last night') return '“used to” đã là nói ngày trước rồi, không đi cùng “last night”.'; }
  if (i === 0) return n ? `Trước ${q} còn thiếu the hoặc a.` : `Câu không thể bắt đầu bằng ${q}. Thử bắt đầu bằng the, a hoặc there.`;
  if (n && p !== 'a' && tiles[i - 2] === 'there' && BE[p]) return BE[p][0] === 'pl' ? `${was} là nói nhiều con: ${q} phải có s, hoặc đổi sang there is a…` : `Sau there ${p} còn thiếu a, an hoặc one.`; if (n && n.num !== 'pl' && !['the', 'a', 'an', 'one'].includes(p) && !adjKind(p)) return `Trước ${q} còn thiếu the hoặc a.`; if (PASTS.includes(w) && tiles.some((z) => ['is', 'are', "isn't"].includes(z))) return '“last night” là đêm qua, không đi với is. Đêm qua thì dùng was, were.'; if (NOWS.includes(w) && tiles.slice(0, i).some((z) => ['was', 'were'].includes(z))) return `${q} là nói đêm nay, không đi với was, were.`;
  if (b && last && NOUN.get(last).num === 'pl' && b[0] === 'sg') return `“${last}” là nhiều con, không đi với ${q}.`; if (b && last && NOUN.get(last).num === 'sg' && b[0] === 'pl') return `“${last}” là một con, không đi với ${q}.`; if ((w === 'has' || w === 'have' || w === 'looks' || b) && tiles.slice(0, i).some((z) => BE[z] || z === 'has' || z === 'looks') && !tiles.slice(0, i).some((z) => JOIN.includes(z))) return `Câu đã có động từ rồi, thêm ${q} nữa là thừa. Muốn nối thêm vế thì cần từ có ngôi sao.`;
  const art = ['the', 'a', 'an'], look = COLOURS.includes(w) || SIZE.includes(w) || MOOD.includes(w); if (art.includes(p) && art.includes(w)) return `${was} và ${q} không đứng cạnh nhau: chỉ dùng một từ thôi.`; if (n && n.what !== 'animal' && tiles.slice(0, i).some((z) => z === 'is' || z === 'was') && !tiles.slice(0, i).some((z) => PREP.includes(z) || DOING[z])) return `Con vật không LÀ ${q} được. Muốn nói nó có ${q} thì dùng has a… hoặc is wearing a…`; if (art.includes(p) && n && DOING[tiles[i - 2]]) return `“${tiles[i - 2]}” không đi với ${q}.`; if (art.includes(p)) return `Sau ${was} phải có tên con vật hay đồ vật, không phải ${q}.`;
  if (look && NOUN.has(p)) return `Từ tả như ${q} đứng TRƯỚC tên con vật, đồ vật (a red hat), hoặc sau is.`; if ((w === 'has' || w === 'have' || w === 'looks' || w === 'look') && last) return NOUN.get(last).num === 'pl' ? `“${last}” là nhiều con: dùng have, look, không dùng ${q}.` : `“${last}” là một con: dùng has, looks, không dùng ${q}.`;
  if (tiles[i - 2] === 'there' && BE[p] && w === 'the') return 'Sau there is, there are thì dùng a, an, one, two… chứ không dùng the.'; if (BE[p] && (JOIN.includes(w) || BE[w])) return `Sau ${was} phải nói nốt đã: ở đâu, đang làm gì, trông thế nào.`; if (JOIN.includes(w) && last === p) return `Phải nói nốt về ${was} (is, has…) rồi mới tới ${q}.`; if (p === 'used to') return 'Sau “used to” phải là be: used to be.';
  if (PREP.includes(p)) return `Sau ${was} phải là một con vật hay một chỗ (the log, the owl…).`; if (JOIN.includes(p)) return `Sau ${was} phải là một câu nữa, có con vật và động từ.`; if (p === 'wearing' || p === 'holding') return `Sau ${was} phải nói rõ là cái gì (a hat, a lantern…).`; if (DOING[w] && NOUN.has(p)) return `Giữa ${was} và ${q} còn thiếu is.`; if (PREP.includes(w) && p === 'the') return `Sau “the” phải có tên con vật hay đồ vật.`;
  if (w === 'not') return '“not” đứng ngay sau is, are, was.'; if (w === 'the' || w === 'a' || w === 'an') return `${was} rồi tới ${q}: giữa hai từ này còn thiếu một từ (is, on, next to…).`; return `Đèn tắt ở ${q}: sau ${was} không nói ${q} được.`;
}
/** Why the sentence is not true: { en: what Twinkle says, vi, from, to: the words that decide }. */
export function falseWhy(res, tiles, w) {
  const y = res.why || { kind: '' }, c = res.tree.list[res.clause], x = y.x, f = y.f, name = f ? KIND[f.kind].vi : 'con vật', who = f ? nameOf(f) : x && x.n ? x.n : 'picture', be = c.past ? 'was' : 'is', part = tiles.slice(y.i, y.j).join(' '), of = { from: y.i || 0, to: y.j || tiles.length };
  if (w.past && f && c.k === 'be') { const o = c.past ? w.now : w.past, g = o.figs.find((q) => q.id === f.id), v = g && holds(c.p, g, o); if (v === T && !c.neg) return { ...of, en: c.past ? `That is ${w.live ? 'now' : 'tonight'}, not ${w.live ? 'then' : 'last night'}!` : `That was ${w.live ? 'before' : 'last night'}, not now!`, vi: c.past ? `Điều này đúng với tranh ${w.live ? 'bây giờ' : 'đêm nay'}, mà was là nói ${w.live ? 'lúc nãy' : 'đêm qua'}.` : `Điều này đúng với tranh ${w.live ? 'lúc nãy' : 'đêm qua'}, mà is là nói ${w.live ? 'bây giờ' : 'đêm nay'}.` }; }
  if (y.kind === 'where' && f && y.p && y.p.x && y.p.x.what === 'place') { const n = y.p.x.n; if (['in', 'on', 'under', 'behind', 'over'].some((q) => q !== y.p.p && placeRel(f, q, n, c.past ? w.past : w.now) === T)) return { ...of, en: 'The right place, but the wrong little word!', vi: `Đúng là ở chỗ ${PLACES[n]}, nhưng không phải “${y.p.p}”. Nhìn xem: trong, trên, dưới hay sau?` }; }
  const S = { where: [`Look again! Where ${be} the ${who}?`, `Câu đúng tiếng Anh, nhưng trong tranh ${name} ở chỗ khác. Con nhìn lại chỗ đó nhé.`], doing: [`Look again! What ${be} the ${who} doing?`, `Câu đúng tiếng Anh, nhưng trong tranh ${name} không làm vậy.`], have: [`Look again! What has the ${who} got?`, `Con nhìn kỹ đồ của ${name}: món gì, màu gì?`], colour: ['Look at the colours!', `Xem lại màu nhé: “${part}” không khớp với tranh.`], size: ['Look again! Which one is big?', 'Con so lại to với nhỏ (big, small) nhé.'], mood: [`Look at the ${who}'s face!`, `Nhìn mặt ${name}: vui hay buồn?`], count: ['Count again!', `Con đếm lại nhé: “${part}” chưa đúng số.`], not: ['Read the word "not" again!', 'Có not là nói KHÔNG. Điều đó trong tranh lại có thật.'], who: [`I can't see that here!`, `Trong tranh không có “${part}” như vậy.`], rain: ['Look at the sky!', 'Nhìn lên trời: mưa hay không mưa?'], moved: ['Look at both pictures!', 'So hai tranh: từ đâu, tới đâu?'], usedF: ['Look at last night again!', '“used to” là trước đây có. Con xem lại tranh đêm qua.'], still: ['It is still true tonight!', '“used to” là trước có, nay không còn. Mà đêm nay vẫn vậy.'], never: ['It was never like that!', '“any more” là trước có, nay hết. Mà đêm qua cũng đâu có.'] }[y.kind] || ['Look at the picture again!', 'Câu đúng tiếng Anh, nhưng tranh không như vậy.'];
  return { ...of, en: S[0], vi: S[1] };
}
/** The sentence is good and true, but it does not answer the wish. */
export const MISSING = { who: ['But who did I ask about?', 'Đúng rồi! Nhưng câu hỏi là về con khác. Đọc lại điều ước nhé.'], where: ['But WHERE is it?', 'Đúng rồi! Nhưng câu hỏi là Ở ĐÂU: cần in, on, under, next to…'], whereWas: ['But WHERE was it last night?', 'Đúng rồi! Nhưng câu hỏi là đêm qua Ở ĐÂU: cần was và in, on, under…'], did: ['But what was it DOING last night?', 'Đúng rồi! Nhưng câu hỏi là đêm qua LÀM GÌ: was sleeping, was eating… (mặc gì thì chưa phải).'], doing: ['But what is it DOING?', 'Đúng rồi! Nhưng câu hỏi là ĐANG LÀM GÌ: is sleeping, is eating… (mặc gì thì chưa phải).'], have: ['But what has it got?', 'Đúng rồi! Nhưng câu hỏi là nó CÓ gì.'], count: ['But how many are there in the whole picture?', 'Đúng rồi! Nhưng câu hỏi là CÓ MẤY CON trong cả tranh.'], not: ['But I need the word "not"!', 'Đúng rồi! Nhưng lần này câu phải có not.'], join: ['But I need a star word!', 'Đúng rồi! Nhưng lần này cần thêm một vế, qua từ có ngôi sao.'], long: ['But I need eight words or more!', 'Đúng rồi! Nhưng câu phải dài từ 8 từ trở lên.'], past: ['But what about LAST NIGHT?', 'Đúng rồi! Nhưng câu hỏi về đêm qua: cần was.'], now: ['But what about TONIGHT?', 'Đúng rồi! Nhưng câu hỏi về đêm nay: cần is.'], both: ['But I need then AND now!', 'Đúng rồi! Nhưng phải nói cả trước (was) lẫn bây giờ (is).'], same: ['But what has CHANGED?', 'Đúng rồi! Nhưng điều đó đâu có thay đổi. Cái gì khác cơ?'], easy: ['But I know that without looking!', 'Đúng rồi! Nhưng câu này không cần nhìn tranh cũng biết. Kể điều con thấy cơ!'], gold: ['But I need the golden word!', 'Đúng rồi! Nhưng đường nối phải đi qua con đom đóm vàng.'], true: ['But that is TRUE! Say something funny!', 'Câu này lại đúng thật rồi! Lần này phải nói điều KHÔNG đúng cơ.'] };

const AT_ = { pond: 'in the pond', log: 'on the log', rock: 'on the rock', behind: 'behind the rock', branch: 'in the tree', under: 'under the tree', sky: 'flying over the pond' };
/** The picture in words, for the printed tasks. */
export const describe = (sc) => sc.figs.map((f) => `${f.size ? f.size + ' ' : ''}${f.col || ''} ${f.kind} ${AT_[f.pl] || 'somewhere'}${f.doing ? ', ' + f.doing + (f.food ? ' ' + f.food : '') : ''}${f.wear.map((q) => `, wears ${q.col} ${q.thing}`).join('')}${f.hold.map((q) => `, holds ${q.col || ''} ${q.thing}`).join('')}${f.mood === 'sad' ? ', sad' : ''}`).join('; ') + (sc.rain ? '; it is raining' : '');
export function sample(level, grade, rnd) {
  if (level > 3) return sample5(level, grade, rnd);
  return makeVisit(level, grade, null, rnd).map((q) => { const it = roundMaker(q, level, grade, rnd); let b; do b = it.next(); while (!b.done); b = b.value; const rows = Array.from({ length: SIDE }, (_, i) => b.grid.slice(i * SIDE, i * SIDE + SIDE).map((x) => x.padEnd(11)).join(' ')).join('\n      '), pics = q.world.past ? `BEFORE: ${describe(q.world.past)}\n   NOW: ${describe(q.world.now)}` : describe(q.world.now), l = [...b.good].sort((x, y) => x.tiles.length - y.tiles.length);
    return { id: q.wish.id, ask: `${q.wish.en}${b.gold !== undefined ? ` (golden word: ${b.grid[b.gold]})` : ''}\n   ${pics}\n      ${rows}`, answer: `${b.good.length} right of ${b.all.filter((x) => x.fit).length} that fit: ${[l[0], l[Math.floor(l.length / 2)], l[l.length - 1]].map((x) => written(x.tiles)).join(' / ')}` }; });
}
/** The board of a round, whatever the picture is: when no good board can be made for a wish, the wish becomes an easier one about the same animal. Generator as boardMaker; the round is changed. */
export function* roundMaker(q, level, grade, rnd) {
  if (q.grid) return { grid: q.grid, gold: undefined, good: search(q.grid, q.world, q.wish, { max: MAXLEN }).filter((x) => right(x, q.wish)), share: 0 };
  for (const type of ['', ...(level === 2 ? ['two'] : []), 'about', ...new Array(12).fill('where')]) { if (type) { const f = q.world.now.figs.find((x) => x.id === q.wish.who[0]), o = q.world.now.figs.filter((x) => x !== f && x.kind !== f.kind); q.wish = { id: q.wish.id, ...makeWish(type, f, type === 'two' ? pick(o, rnd) : null), ...(level === 3 ? { tense: 'now' } : {}) }; q.world.ask = q.wish.who; q.event = ''; } const b = yield* boardMaker(q.wish, q.world, level, grade, rnd); if (b && b.good.length) return b; } return null;
}
/** The rest of a sentence on the board behind this path, or null. */
export function trace(grid, tiles, path) { const p = [...path], go = (n) => { if (n === tiles.length) return true; for (const i of p.length ? NEAR[p[p.length - 1]] : grid.map((_, k) => k)) if (grid[i] === tiles[n] && !p.includes(i)) { p.push(i); if (go(n + 1)) return true; p.pop(); } return false; }; return go(p.length) ? p : null; }
/** How far a sentence is from a good example: about seven words, with the name of the animal in it, then before now. */
const like = (q) => Math.abs(q.tiles.length - 7) + (q.tiles[0] === 'it' ? 6 : 0) + (q.tiles.includes('was') && q.tiles.indexOf('is') >= 0 && q.tiles.indexOf('is') < q.tiles.indexOf('was') ? 5 : 0) + (/\b(because|although|so)\b/.test(q.tiles.join(' ')) ? 4 : 0) + (new Set(q.tiles.filter((w) => NOUN.has(w))).size < q.tiles.filter((w) => NOUN.has(w)).length ? 2 : 0);
export const example = (good) => good.reduce((a, b) => (like(b) < like(a) ? b : a));
/** Levels 4 and 5 have more ways to say a thing: the example is a plain sentence, not "on the log is a sheep" or "the owl is brown but awake". */
const plain = (q) => { const s = q.tiles.join(' '); return like(q) + (/^(on|in|under|behind|next to|over|now) /.test(s) ? 3 : 0) + (/\bis now\b/.test(s) ? 1 : 0) + (/\b(and|but)\b/.test(s) ? 2 : 0) + (/\b(and|but) is\b|(eat|sit|sleep|read|sing|jump|fish)ing$/.test(s) && !/\bis \w+ing$/.test(s) ? 2 : 0) + (/\bon (a|the) (\w+ )?pond\b|\bunder (a|the) (\w+ )?(cat|dog|dragon|owl|bird|sheep|duck|frog|rabbit)\b/.test(s) ? 6 : 0); };
export const example5 = (good) => good.reduce((a, b) => (plain(b) < plain(a) ? b : a));
/** The next word that leads on from this path to a right sentence: { i, back } back: how many of the last words must go first; whole: the sentence is ready. Sentences of about seven words first. */
export function nextWord(good, path, grid, five = false) {
  const words = path.map((i) => grid[i]), list = [...good].sort((a, b) => (five ? plain(a) - plain(b) : like(a) - like(b))); if (good.some((q) => q.tiles.join(' ') === words.join(' '))) return { i: -1, back: 0, whole: true };
  for (let n = path.length; n >= 0; n--) for (const q of list) if (q.tiles.length > n && words.slice(0, n).every((w, k) => q.tiles[k] === w)) { const p = trace(grid, q.tiles, path.slice(0, n)); if (p) return { i: p[n], back: path.length - n, whole: false }; } return null;
}
/** Does a sentence speak about then AND now? (the star of level 3) */
export const spans = (tree) => !!tree && !!tree.list && (tree.list.some((c) => c.k === 'used' || c.k === 'moved' || c.anymore) || (tree.list.some((c) => c.past) && tree.list.some((c) => !c.past)));

// ================================================================ 5 levels 4 and 5: the board of a round is made when it is known what has been said before
//   level 4: six lanterns with the numbers 5 to 10; a sentence of seven words lights lantern 7, each lantern once. The child plans which one to fill while the board is good for it.
//   level 5: the Firefly Queen: each noun may be named once in the whole visit and is a jewel of her crown. Who names all at once has nothing left to say.
/** The numbers on the lanterns: A 4 to 9, B 5 to 10. CROWN: so many jewels make the third star of level 5; PAIR: a sentence for the Queen names two things or more. */
export const lampsOf = (grade) => (bandOf(grade) === 'B' ? [5, 6, 7, 8, 9, 10] : [4, 5, 6, 7, 8, 9]), CROWN = 14, PAIR = 2;
/** The nouns in a sentence, each once: frogs and frog are the same one. */
export const nouns = (tiles) => [...new Set(tiles.filter((w) => NOUN.has(w)).map((w) => NOUN.get(w).n))];
/** Everything in a picture that has a name: animals, places, things. */
export const allNouns = (sc) => [...new Set([...sc.figs.map((f) => f.kind), ...sc.figs.flatMap(thingsOf).map((q) => q.thing), ...Object.keys(PLACES)])];
/** Do all words of base stand in these tiles, in the same order? */
export const keeps = (tiles, base) => { let n = 0; for (const w of tiles) if (w === base[n]) n++; return n === base.length; };
/** What keeps a sentence from being sent in levels 4 and 5, before anybody looks whether it is true: '' or 'lamp', 'named', 'twice', 'thin' (one name only). st: { left: numbers of the dark lanterns, used: nouns that were named }. */
export function holdsBack(level, wish, tiles, st) {
  if (level === 4) return st.left.includes(wordsIn(tiles)) ? '' : 'lamp'; const all_ = tiles.filter((w) => NOUN.has(w)).map((w) => NOUN.get(w).n); return all_.some((n) => st.used.includes(n)) ? 'named' : new Set(all_).size < all_.length ? 'twice' : all_.length < PAIR && !st.one ? 'thin' : '';
}
/** As misses(), for levels 4 and 5: 'base' (Twinkle's words are not all there), 'see' (only what can be seen counts for the Queen). */
export function misses5(level, wish, tiles, tree, w) {
  if (!tree || tree.question || tree.free) return 'who'; if (level === 4) return wish.base && !keeps(tiles, wish.base) ? 'base' : misses(wish, tiles, tree, w); let no = tree.list.some((c) => c.neg || c.k === 'isa' || c.k === 'rain'); PARTS(tree.list, '', (x) => { if (x.neg || x.not || ['no', 'neither'].includes(x.det)) no = true; }); return no ? 'see' : nouns(tiles).length ? '' : 'who';
}
/** "a sleeping green dragon" is as good as "a green sleeping dragon": the second one is what the grammar knows. null: nothing to turn. */
const turned = (tiles) => { const i = tiles.findIndex((x, n) => DOING[x] && COLOURS.includes(tiles[n + 1]) && KIND[tiles[n + 2]]); if (i < 1) return null; const l = [...tiles]; [l[i], l[i + 1]] = [l[i + 1], l[i]]; if (['a', 'an'].includes(l[i - 1])) l[i - 1] = an(l[i]); return l; };
/** "the duck is singing and the small duck is yellow" sounds like two ducks when there is one: true, but nobody says it. "There is a duck here and the duck is singing" is good. */
const sameAgain = (s, w) => { const c = s.split(/ (?:and|but) /); if (c.length < 2 || c[0].startsWith('there')) return false; const [a, b] = c.map((x) => x.split(' ').find((q) => KIND[q])); return !!a && a === b && w.now.figs.filter((q) => q.kind === a).length === 1; };
/** falseWhy() for levels 4 and 5: "bigger than the swimming dragon" when no dragon swims is not a question of size. */
export function falseWhy5(res, tiles, w) {
  const y = res.why, x = y && y.p && (y.p.k === 'than' || y.p.k === 'pp') ? y.p.x : null; if (x && x.what === 'animal' && !refs(x, w.now).length) return { from: x.i, to: x.j, en: "I can't see that here!", vi: `Trong tranh không có “${tiles.slice(x.i, x.j).join(' ')}”.` }; return falseWhy(res, tiles, w);
}
/** judge() for levels 4 and 5, a little stricter: "the small dog is big", "is eating and is eating", "is eating but purple" cost nothing and count nothing. */
const COL = COLOURS.join('|'), STRANGE = [new RegExp(`(but|and) (${COL})( now)?$`), new RegExp(`\\b(is|looks) (${COL}) now\\b`), new RegExp(`^now .*\\bis (${COL})\\b`), /^now .* than |than .* now$/, /\bis (\w+ing)\b.* (and|but) (is )?\1\b/, /\bthere is an? \w+ but\b/, /\bnext to the \w+ next to\b/, /\bnow (and|but) now\b/, new RegExp(`\\bnow (is|looks) (${COL})\\b`), new RegExp(`(^|and |but |now )an? (\\w+ )?(${Object.keys(THINGS).join('|')}) is (${COL})\\b`), new RegExp(`\\bis now (${COL})\\b`), /\bis in (a|the) (\w+ )?(hat|scarf)\b/, /\bnow\b.*\bnow\b/];
/** One clause: "a rabbit is white" (nobody says that of one rabbit in a picture), "now the cat is black". */
const GENERAL = new RegExp(`^(now )?an? .*\\bis (very )?(${COL}|big|small)( now)?$`), TURNS = new RegExp(`^now .*\\bis (${COL})\\b`);
/** the sleeping frog, a sleeping white dog */
const SLEEPY = new RegExp(`\\bsleeping (\\w+ )?(${Object.entries(KIND).flatMap(([n, k]) => [k.pl, n]).join('|')})\\b.*\\b(asleep|sleeping)\\b`);
/** "is sitting but under the tree", "is eating but has a carrot": nothing there is against the first half. "but not", "but sad", "but asleep" are good, and so is "but the owl is …". */
const flatBut = (s) => { const t = s.split(/ but /)[1]; return !!t && new RegExp(`^(is|has|looks|there|${PREP.join('|')}|${Object.keys(DOING).join('|')})\\b`).test(t) && !/^there (is|are)\b/.test(t) && !/\bnot\b|n't\b|\b(happy|sad|asleep|awake|big|small|bigger|smaller)\b/.test(t); };
export function judge5(tiles, w) { return widely(() => judgeWide(tiles, w)); }
function judgeWide(tiles, w) {
  soft.on = true; soft.hit = ''; let r; try { r = judge(tiles, w); if (r.odd) { const l = turned(tiles); if (l) { const q = judge(l, w); if (q.v >= 0) r = q; } } } finally { soft.on = false; } if (!r.odd && soft.hit && (r.v === U || (r.v === F && ['count', 'who'].includes(r.why.kind)))) r = { ...r, v: U, close: soft.hit };
  if (r.v < 0 || r.odd) return r; const s = tiles.join(' '); let bad = STRANGE.some((x) => x.test(s)); for (const c of s.split(/ (?:and|but) /)) { const m = c.match(/^(?:now )?(?:the|a) (?:\w+ )?(small|big) .*\bis (small|big)( now)?$/); if (m && m[1] !== m[2]) bad = true; if (SLEEPY.test(c) || GENERAL.test(c) || TURNS.test(c)) bad = true; } return bad || flatBut(s) || sameAgain(s, w) ? { ...r, v: U, odd: true } : r;
}
const FILL = { where: ['in the pond', 'on the log', 'on the rock', 'behind the rock', 'in the tree', 'under the tree'].map((s) => s.split(' ')) };
/** Everything that can be said about one animal in many lengths, true and false: long lists of tiles. */
function* tellings(f, sc, rnd, band, { base = null, free = () => true } = {}) {
  const plain_ = { frog: 'green', owl: 'brown', sheep: 'white' }[f.kind], ts = mixed(tails(f, sc, rnd, band), rnd).filter((t) => free(t.w) && !(t.w.length === 1 && [plain_, 'sitting', 'awake'].includes(t.w[0]))), where = ts.filter((t) => t.t === 'where'), acts = ts.filter((t) => ['doing', 'have'].includes(t.t) && t.w[0] !== 'flying' && t.w[0] !== 'swimming'), z = f.size ? [f.size] : [], cols = COLOURS.filter((c) => c === f.col || sc.figs.some((q) => q.col === c));
  const S = () => (rnd() < 0.45 ? ['the', ...z, f.kind] : rnd() < 0.8 ? ['the', ...z, f.col, f.kind] : ['the', ...z, pick(cols, rnd), f.kind]), now = () => (rnd() < 0.3 ? ['now'] : []), others = sc.figs.filter((q) => q !== f && (q.kind !== f.kind) && free([q.kind]));
  for (;;) {
    const r = rnd(), t = pick(ts, rnd), a = acts.length ? pick(acts, rnd) : t, p = pick(where.length ? where : ts, rnd); let l;
    if (r < 0.2) l = [...S(), 'is', ...t.w, ...now()]; else if (r < 0.34) l = [...S(), 'is', 'sitting', ...p.w, ...now()]; else if (r < 0.52) l = [...S(), 'is', ...a.w, ...p.w, ...now()]; else if (r < 0.62) l = a.t === 'have' ? [...S(), 'has', ...a.w.slice(1), ...now()] : [...S(), 'looks', pick(['sad', 'happy', 'very sad', 'very happy'], rnd).split(' ')].flat(); else if (r < 0.8) { const c = rnd() < 0.5 ? [f.col] : []; l = ['there', 'is', ...a_(...z, ...c, f.kind), ...(rnd() < 0.7 ? p.w : a.w), ...(rnd() < 0.2 ? now() : [])]; }
    else if (r < 0.95 && others.length) { const g = pick(others, rnd), u = tails(g, sc, rnd, band).filter((q) => free(q.w)); if (!u.length) { yield null; continue; } l = [...S(), 'is', ...t.w, pick(['and', 'but'], rnd), ...the(g), 'is', ...pick(u, rnd).w]; } else if (band === 'B' && a.t === 'have') l = ['the', ...z, f.kind, 'that', 'is', ...a.w, 'is', ...pick(ts, rnd).w]; else l = [...S(), 'is', ...t.w];
    if (base && !keeps(l, base)) { const b = base.slice(), k = b.indexOf(f.kind); if (rnd() < 0.7 && !b.includes(f.col)) b.splice(k, 0, rnd() < 0.5 ? f.col : pick(cols, rnd)); if (rnd() < 0.5) { const q = b.indexOf('is'); if (q > 0 && PREP.includes(b[q + 1])) b.splice(q + 1, 0, pick(['sitting', 'sleeping', 'singing', 'not'], rnd)); } if (rnd() < 0.4) b.push('now'); if (rnd() < 0.4) b.push(...p.w); l = b; } yield l;
  }
}
/** Every short sentence about one animal, true and false. */
const shortOnes = (f, sc, rnd, band) => { const t = tails(f, sc, rnd, band).filter((q) => q.w.length < 3).map((q) => q.w), out = []; for (const S of [['the', f.kind], a_(f.kind), ...(f.size ? [['the', f.size, f.kind]] : []), ...(f.col ? [['the', f.col, f.kind]] : [])]) { for (const q of [...t, ['white'], ['green'], ['sitting']]) out.push([...S, 'is', ...q]); for (const q of ['happy', 'sad']) out.push([...S, 'looks', q]); } out.push(['there', 'is', ...a_(f.kind)], ['there', 'is', ...a_(f.kind), 'now']); for (const q of [f.col, f.size, 'red', 'small'].filter(Boolean)) out.push(['there', 'is', ...a_(q, f.kind)]); return out; };
/** search() in small bites, for sentences of at most `cap` words. */
function* searchSlow(grid, w, ok, { max: most = 10, cap = 10, limit = 26000 } = {}) {
  const found = new Map(), path = [], on = new Array(grid.length).fill(false); let nodes = 0;
  const go = function* (state, words) {
    if (nodes++ > limit) return; if (nodes % 60 === 0) yield null; if (state.some((p) => p.ok)) { const tiles = path.map((i) => grid[i]), id = tiles.join(' '); if (!found.has(id)) { const r = judge5(tiles, w); found.set(id, { path: [...path], tiles, v: r.v, r, fit: r.v !== -1 && !r.odd && ok(tiles, r) }); } }
    if (path.length >= most) return; const next = path.length ? NEAR[path[path.length - 1]] : grid.map((_, i) => i), tried = new Map(); for (const i of next) { if (on[i] || !grid[i]) continue; const n = words + grid[i].split(' ').length; if (n > cap) continue; let s = tried.get(grid[i]); if (!s) { s = feed5(state, grid[i]); tried.set(grid[i], s); } if (!s.length) continue; on[i] = true; path.push(i); yield* go(s, n); path.pop(); on[i] = false; }
  }; yield* go(WIDE, 0); const out = [...found.values()]; out.full = nodes > limit; return out;
}
/** Twinkle's short sentence for "Make it longer": two or three words less than n, true, and good English. */
function shorter(long, w, wish, n) {
  const out = []; for (let i = 1; i < long.length; i++) for (let j = i; j < long.length; j++) for (let k = j; k < long.length; k++) { const l = long.filter((_, q) => q !== i && q !== j && q !== k), m = wordsIn(l); if (n - m < 2 || n - m > 3 || m < 4) continue; const r = judge5(l, w); if (r.v >= M && !r.odd && !misses({ ...wish, base: null }, l, r.tree, w) && !l.includes('now')) out.push(l); } return out;
}
/** The board of a round of level 4 or 5. st: { left, used }; q.wish.exact: only this number (level 4). Generator as boardMaker. */
export function* openMaker(q, level, grade, rnd, st) {
  const band = bandOf(grade), w = q.world, sc = w.now, wish = q.wish, left = wish.exact ? [wish.exact] : st.left || lampsOf(grade), want = wish.exact ? 4 : 5, used = st.used || [], big = Math.max(...left), free = (l) => !l.some((x) => NOUN.has(x) && used.includes(NOUN.get(x).n)); let best = null;
  const okFor = (tiles, r) => r.v !== U && !holdsBack(level, wish, tiles, { left, used, one: wish.one }) && !misses5(level, wish, tiles, r.tree, w), cap = level === 4 ? big : 11, tries = 44;
  for (let n = 0; n < tries; n++) {
    let open = sc.figs.filter((f) => !used.includes(f.kind)); const guest_ = q.guest && sc.figs.find((z) => z.id === q.guest), f = level === 4 ? sc.figs.find((z) => z.id === wish.who[0]) : null, talk = f ? [f] : mixed(open, rnd).sort((a, b) => (b === guest_) - (a === guest_)).slice(0, 4); if (!talk.length) return null; const T3 = [], F3 = [], had = new Set();
    if (wish.type === 'longer') { wish.base = null; const it = tellings(f, sc, rnd, band); let tryN = 0; while (!wish.base && tryN++ < 900) { const l = it.next().value; if (tryN % 40 === 0) yield best; if (!l || wordsIn(l) !== big || l.includes('and') || l.includes('but')) continue; const r = judge5(l, w); if (r.v !== T || r.odd || misses(wish, l, r.tree, w)) continue; const s = shorter(l, w, wish, big); if (s.length) { wish.base = pick(s, rnd); T3.push({ tiles: l, n: big }); had.add(l.join(' ')); } } if (!wish.base) continue; }
    const its = talk.map((x) => tellings(x, sc, rnd, band, { base: wish.base, free })); let quota = 0; while (quota++ < 1100 && (T3.length < 24 || F3.length < 44)) { if (quota % 30 === 0) yield best; const l = its[quota % its.length].next().value; if (!l) continue; const m = wordsIn(l); if (l.length > 12 || m > (level === 4 ? big : 12) || (level === 4 && !left.includes(m)) || had.has(l.join(' '))) continue; had.add(l.join(' ')); const r = judge5(l, w); if (r.v === -1 || r.odd || r.v === U || !okFor(l, r)) continue; if (r.v === T && T3.length < 30) T3.push({ tiles: l, n: m }); else if (r.v === F && F3.length < 60) F3.push({ tiles: l, n: m }); }
    // a lantern of four or five words has few sentences: then the plain ones are added ("the sheep is white", "there is a sheep")
    if (level === 4 && T3.length < 3) for (const l of mixed(shortOnes(f, sc, rnd, band), rnd)) { if (!left.includes(wordsIn(l)) || had.has(l.join(' '))) continue; had.add(l.join(' ')); const r = judge5(l, w); if (r.v === -1 || r.odd || r.v === U || !okFor(l, r)) continue; if (r.v >= M) T3.push({ tiles: l, n: wordsIn(l) }); else if (F3.length < 30) F3.push({ tiles: l, n: wordsIn(l) }); }
    if (T3.length < (n > 20 ? 1 : 2)) continue; const grid = new Array(SIDE * SIDE).fill(''), rich = (z) => nouns(z.tiles).length, order = level === 4 ? [...T3].sort((a, b) => (b.n === big) - (a.n === big)) : [...T3].sort((a, b) => Math.min(3, rich(b)) - Math.min(3, rich(a))), first = pick(order.slice(0, Math.max(1, Math.min(6, order.filter((z) => (level === 4 ? z.n === big : rich(z) >= 3)).length))), rnd); if (!lay(grid, first.tiles, rnd, 25)) continue;
    const near = (l) => l.map((z) => [z.tiles.filter((x) => grid.includes(x)).length / z.tiles.length + rnd() * 0.35, z]).sort((a, b) => b[0] - a[0]).map((z) => z[1]), room = () => grid.filter((z) => !z).length, about = (z) => NOUN.get(z.tiles.find((x) => KIND[x]) || '') || {}, sizes = new Set([first.n]), kinds = new Set([about(first).n]); let good = 1;
    for (const z of near(T3)) { if (good >= (level === 4 ? 3 : 4)) break; if (z === first || (level === 4 && !wish.exact && sizes.has(z.n) && left.length > sizes.size) || (level === 5 && kinds.has(about(z).n) && kinds.size < Math.min(open.length, w.dark ? 3 : 2))) continue; if (lay(grid, z.tiles, rnd, Math.min(level === 5 ? 7 : 5, room() - 4))) { good++; sizes.add(z.n); kinds.add(about(z).n); } }
    let bad = 0; for (const z of near(F3)) { if (bad >= 7 || room() < 1) break; if (lay(grid, z.tiles, rnd, Math.min(3, room()))) bad++; } yield best;
    const loose = mixed([...F3.flatMap((z) => z.tiles.slice(2)), 'the', 'the', 'is', ...(level === 5 ? used.slice(-3) : ['now'])], rnd), times = (x) => grid.reduce((k, z) => k + (z === x), 0);
    // the places that are left: of four words the one that is on the board least often, so that it is not "now now dog dog now"
    grid.forEach((z, i) => { if (z) return; let x = pick(loose, rnd); for (let k = 0; k < 3; k++) { const y = pick(loose, rnd); if (times(y) < times(x)) x = y; } grid[i] = x; }); yield best;
    const list = yield* searchSlow(grid, w, okFor, { max: Math.min(11, cap), cap }), fits = list.filter((z) => z.fit), ok = fits.filter((z) => z.v >= M), share = ok.length / Math.max(1, fits.length), lens = new Set(ok.map((z) => wordsIn(z.tiles))), who_ = new Set(ok.flatMap((z) => nouns(z.tiles).filter((x) => KIND[x])));
    const score = Math.max(0, want - ok.length) * 0.7 + Math.max(0, share - (level === 4 ? 0.23 : 0.27)) * 20 + (fits.length < 7 ? 1 : 0) + (list.full ? 2 : 0) + (level === 4 && !wish.exact ? (lens.has(big) ? 0 : 1.6) + (lens.size < Math.min(3, left.length) ? 1 : 0) + (left.some((x) => x > 6) && ![...lens].some((x) => x > 6) ? 2 : 0) : 0) + (level === 5 ? (who_.size < Math.min(w.dark ? 3 : 2, open.length) ? 1.6 : 0) + (ok.some((z) => nouns(z.tiles).length >= 3) ? 0 : 0.8) + (guest_ && !who_.has(guest_.kind) ? 2.4 : 0) : 0);
    if (ok.length && (!best || score < best.score)) best = { grid, all: list, good: ok, share, score, gold: undefined, tries: n + 1, base: wish.base || null }; if (best && (best.score === 0 || (best.score <= 1 && n > 8) || (best.score < 2.2 && n > 22))) break; yield best;
  } if (best && wish.type === 'longer') wish.base = best.base; return best;
}
/** The board for a round, always: if a wish does not work with this animal, another animal is asked about; in level 5 all names are free again. */
export function* openRound(q, level, grade, rnd, st) {
  if (q.grid) { const all_ = yield* searchSlow(q.grid, q.world, (t, r) => !holdsBack(level, q.wish, t, q) && !misses5(level, q.wish, t, r.tree, q.world), { max: 9, cap: 9 }); return { grid: q.grid, gold: undefined, all: all_, good: all_.filter((z) => z.fit && z.v >= M), share: 0 }; }
  let b = yield* openMaker(q, level, grade, rnd, st); if (b && (level === 5 || b.share <= 0.4)) return b;
  // level 4: a board with hardly a wrong way to go on is no task: two other animals may be asked about, the best board is taken
  let best = b, mine = { ...q.wish }, about = [q.world.topic, q.world.ask], n = 0, again = q.wish.type === 'longer';
  for (const f of mixed(q.world.now.figs, rnd)) {
    if (best && n++ > 1) break; if (level === 4) { if (again && (f === q.world.topic || f.size)) continue; q.wish = { ...makeWish4(again ? 'longer' : 'about', f, mine.exact), id: again ? 'f4_longer' : 'f4_about' }; again = false; if (q.last) q.wish.en = `The last lantern! ${q.wish.en}`; Object.assign(q.world, { topic: f, ask: [f.id] }); } else if (!q.wish.one) { q.wish.one = true; q.wish.vi = 'Sắp hết thứ mới rồi! Lần này câu chỉ cần gọi tên một thứ mới.'; } else { st.used.length = 0; q.again = true; q.wish.vi = 'Con đã gọi tên hết cả rồi! Giờ được gọi lại từ đầu.'; }
    b = yield* openMaker(q, level, grade, rnd, st); if (b && (level === 5 || b.share <= 0.4)) return b; if (b && (!best || b.share < best.share)) { best = b; mine = { ...q.wish }; about = [q.world.topic, q.world.ask]; }
  } if (best) { q.wish = mine; [q.world.topic, q.world.ask] = about; if (best.base) q.wish.base = best.base; } return best;
}
const SAY4 = { about: (x) => [`Tell me about the ${x}!`, 'Kể về'], where: (x) => [`Where is the ${x}?`, 'Ở đâu:'], doing: (x) => [`What is the ${x} doing?`, 'Đang làm gì:'], longer: () => ['Make my sentence longer!', 'Giữ đủ các từ của Twinkle, thêm từ cho đủ số. Kể về'], have: (x) => [`What has the ${x} got?`, 'Có gì, mặc gì:'] };
export function makeWish4(type, f, exact = 0) { const [en, vi] = SAY4[type](nameOf(f)); return { type, en: exact ? `Exactly ${exact} words! ${en}` : en, vi: `${vi} ${KIND[f.kind].vi}${f.size === 'big' ? ' to' : f.size === 'small' ? ' nhỏ' : ''}`, who: [f.id], ...(exact ? { exact } : {}), ...(type === 'where' ? { where: 1 } : type === 'doing' ? { doing: 1 } : type === 'have' ? { have: 1 } : {}) }; }
export const QUEEN = [['Tell me about my forest!', 'Kể cho Nữ hoàng một điều con thấy trong tranh.'], ['Lovely! What else can you see?', 'Kể điều khác. Thứ đã có ngọc thì không gọi tên nữa.'], ['It is dark! What can you remember?', 'Tối rồi! Kể một điều con còn nhớ trong tranh.'], ['The moon is back! What else can you see?', 'Sáng lại rồi. Kể thêm một điều mới nhé.'], ['A guest is here! What can you see now?', 'Có khách mới! Kể về khách, hoặc về ai chưa có ngọc.'], ['One last sentence for my crown!', 'Câu cuối cùng! Càng gọi tên nhiều thứ mới, càng nhiều ngọc.']];
/** The six rounds of a visit of level 4 or 5, still without boards; what depends on the child is set by prepare(). */
export function makeVisit5(level, grade, st = null, rnd = Math.random) {
  const wet = (sc) => sc.figs.some((f) => f.pl === 'pond'), busy = (f) => f.doing || f.pl === 'pond' || f.wear.length + f.hold.length > 0, round = (type, sc, f, o = {}) => ({ wish: { id: `f${level}_${type}`, ...makeWish4(type, f) }, world: { now: sc, past: null, topic: f, ask: [f.id] }, event: '', fresh: false, ...o });
  if (level === 4) {
    const miss = st && Array.isArray(st.miss) ? st.miss : [], one = (l) => l.find((t) => miss.includes(`f4_${t}`) && rnd() < 0.8) || pick(l, rnd), some = () => { let s; do s = makeScene(rnd); while (!wet(s) || s.figs.filter((f) => busy(f)).length < 4); return s; }, a = some(), b = some(), A = mixed(a.figs.filter(busy), rnd), B = mixed(b.figs.filter(busy), rnd).sort((x, y) => !!x.size - !!y.size), t = one(['where', 'doing', 'have']), can = (f) => (t === 'have' ? f.wear.length + f.hold.length > 0 || ['reading', 'eating'].includes(f.doing) : t === 'doing' ? !!f.doing : true), g = A.slice(1).find(can);
    return [round('about', a, A[0], { fresh: true }), round(g ? t : 'where', a, g || A[1]), round('about', a, A.find((f) => f !== A[0] && f !== (g || A[1])), { event: 'wind', exact: true }), round('longer', b, B[0], { fresh: true, exact: true }), round('about', b, B[1]), round('about', b, B[2], { last: true })];
  }
  let s; do s = makeScene(rnd, { n: 6, pair: false }); while (!wet(s) || s.figs.length < 6 || s.figs.filter(busy).length < 5); return QUEEN.map(([en, vi], i) => ({ wish: { id: `f5_${['first', 'more', 'dark', 'back', 'guest', 'last'][i]}`, type: 'queen', en, vi, who: [] }, world: { now: s, past: null, topic: null, ask: [], ...(i === 2 ? { dark: true } : {}) }, event: i === 0 ? 'queen' : i === 2 ? 'dark' : '', fresh: !i }));
}
/** Somebody new comes to the pond: another kind of animal that has not been named. When there is no place for him, one who has been named goes home. Gives { scene, who, gone }. */
export function guest(sc, used, rnd) {
  const kinds = mixed(Object.keys(KIND).filter((k) => !used.includes(k) && !sc.figs.some((f) => f.kind === k)), rnd).sort((a, b) => (a === 'bird') - (b === 'bird')), old = mixed(sc.figs.filter((f) => used.includes(f.kind)), rnd), clash = (k, f) => KIND[k].bird && KIND[f.kind].bird && (k === 'bird' || f.kind === 'bird');
  for (const gone of [...(sc.figs.length < 7 ? [null] : []), ...old]) for (const kind of kinds) {
    const figs = sc.figs.filter((f) => f !== gone && !(gone && used.includes(f.kind) && clash(kind, f))).map(copy); if (figs.some((f) => clash(kind, f))) continue; const s = mixed(GEO[sc.geo].spots.filter((p) => KIND[kind].at.includes(p.pl) && !figs.some((f) => (f.x === p.x && f.pl === p.pl) || (['rock', 'behind'].includes(f.pl) && ['rock', 'behind'].includes(p.pl)))), rnd).sort((a, b) => ['pond', 'sky', 'behind'].includes(a.pl) - ['pond', 'sky', 'behind'].includes(b.pl))[0]; if (!s) continue;
    const have = figs.flatMap(thingsOf).map((q) => q.thing), t = ['hat', 'scarf', 'balloon', 'lantern'].filter((x) => !used.includes(x)), fresh = t.filter((x) => !have.includes(x)), can = KIND[kind].can && !['pond', 'sky', 'behind'].includes(s.pl), x = can && t.length ? pick(fresh.length ? fresh : t, rnd) : null;
    const f = { id: Math.max(...sc.figs.map((q) => q.id)) + 1, kind, x: s.x, y: s.y, pl: s.pl, size: null, col: pick(KIND[kind].cols, rnd), doing: s.pl === 'sky' || s.pl === 'pond' ? null : 'singing', food: null, wear: [], hold: [], mood: null }; if (x) f[THINGS[x][2]].push({ thing: x, col: x === 'lantern' ? null : pick(TCOL, rnd) }); figs.push(f); return { scene: { ...sc, figs }, who: f.id, gone };
  } return null;
}
/** Sets what depends on the child: which number is asked for, who comes. st: { left, used, guests }. Changes q and the rounds behind it. */
export function prepare(rounds, i, level, rnd, st) {
  const q = rounds[i]; if (level === 4) { if (q.exact || q.last || st.left.length === 1) { const f = q.world.topic, n = Math.max(...st.left); q.wish = { id: q.wish.id, ...makeWish4(q.wish.type, f, n) }; if (q.last) q.wish.en = `The last lantern! ${q.wish.en}`; } return q; }
  if (q.trial) return q; const open = q.world.now.figs.filter((f) => !st.used.includes(f.kind)).length, late_ = rounds.length - i === 2 && !st.guests; if ((open < 2 || late_) && i > 0) { const g = guest(q.world.now, st.used, rnd); if (g) { st.guests = (st.guests || 0) + 1; q.gone = g.gone ? KIND[g.gone.kind].vi : ''; for (const z of rounds.slice(i)) z.world = { ...z.world, now: g.scene }; q.guest = g.who; if (!q.event) q.event = 'guest'; if (q.event === 'guest') Object.assign(q.wish, i === rounds.length - 1 ? { en: 'A guest is here! One last sentence, please!', vi: 'Câu cuối! Kể về khách mới, hoặc về ai chưa có ngọc.' } : { en: QUEEN[4][0], vi: QUEEN[4][1] }); } } else if (q.wish.id === 'f5_guest') Object.assign(q.wish, { en: QUEEN[1][0], vi: QUEEN[1][1] });
  return q;
}
/** A sentence for the Queen that is not sent yet: too few names, one twice. */
export const BACK = { thin: ['Only one jewel! Name two things, please!', 'Câu cần gọi tên hai thứ: ai, và ở đâu, cạnh ai, cầm gì? Không mất gì.'], twice: ['You named one thing twice!', 'Trong câu có một thứ được gọi tên hai lần. Đổi một chỗ nhé.'], named: ['One of these has its jewel already!', 'Có thứ đã gọi tên ở câu trước. Đổi sang thứ khác nhé.'] };
MISSING.base = ['But keep all my words!', 'Đúng rồi! Nhưng phải giữ đủ các từ của Twinkle, đúng thứ tự, rồi mới thêm từ.']; MISSING.see = ['But tell me what you CAN see!', 'Nữ hoàng chỉ muốn nghe điều có trong tranh: không dùng not, no.'];
const trial5 = (level) => {
  const fig = (id, kind, n, o = {}) => { const s = GEO.wide.spots[n]; return { id, kind, x: s.x, y: s.y, pl: s.pl, size: null, col: KIND[kind].cols[0], doing: null, food: null, wear: [], hold: [], mood: null, ...o }; }, pack = (rows) => rows.flatMap((r) => r.split(',').map((q) => q.trim())), now = { geo: 'wide', rain: false, figs: [fig(1, 'frog', 4), fig(2, 'owl', 7, { doing: 'sleeping' })] };
  if (level === 4) return { wish: { id: 't4', ...makeWish4('about', now.figs[0], 7) }, world: { now, past: null, topic: now.figs[0], ask: [1] }, trial: true, fresh: true, event: '', left: [7], used: [], grid: pack(['the,green,frog,is,', ',,,on,', ',,log,the,', ',,,,', ',,,,']), way: [0, 1, 2, 3, 8, 13, 12] };
  return { wish: { id: 't5', type: 'queen', en: 'Tell me about my forest!', vi: 'Kể về con cú nhé.', who: [] }, world: { now, past: null, topic: null, ask: [] }, trial: true, fresh: true, event: '', left: [], used: ['frog', 'log'], grid: pack([',the,frog,,', ',owl,is,,', ',log,in,,', ',tree,the,,', ',,,,']), way: [1, 6, 7, 12, 17, 16] };
};
/** The printed tasks of levels 4 and 5: a visit in which a child says one of the right sentences each time. */
function sample5(level, grade, rnd) {
  const rounds = makeVisit5(level, grade, null, rnd), st = { left: lampsOf(grade), used: [], guests: 0 }, out = [];
  rounds.forEach((_, i) => { const q = prepare(rounds, i, level, rnd, st), it = openRound(q, level, grade, rnd, st); let b; do b = it.next(); while (!b.done); b = b.value; const l = [...b.good].sort((x, y) => x.tiles.length - y.tiles.length), rows = Array.from({ length: SIDE }, (_x, k) => b.grid.slice(k * SIDE, k * SIDE + SIDE).map((x) => x.padEnd(11)).join(' ')).join('\n      '), rule = level === 4 ? `(dark lanterns: ${(q.wish.exact ? [q.wish.exact] : st.left).join(', ')})${q.wish.base ? ` Twinkle: "${written(q.wish.base)}"` : ''}` : `(named already: ${st.used.join(', ') || 'nothing'})`;
    out.push({ id: q.wish.id, ask: `${q.wish.en} ${rule}\n   ${describe(q.world.now)}\n      ${rows}`, answer: `${b.good.length} right of ${b.all.filter((x) => x.fit).length} that fit: ${[l[0], l[Math.floor(l.length / 2)], l[l.length - 1]].map((x) => written(x.tiles)).join(' / ')}` }); const say = pick(l, rnd); if (level === 4) st.left = st.left.filter((n) => n !== wordsIn(say.tiles)); else st.used.push(...nouns(say.tiles)); }); return out;
}
