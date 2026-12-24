// (22/12, turn 139) Torchlight Tag (the Forest of Memories, Unit 3): the rules and all the English. The board that draws it is ui/torch.js.
// Night hide-and-seek. A clue names one friend (or one pair) of the eight who hide; the friends are data (hair, glasses, cap, scarf, what
// they are doing now, what they are doing tomorrow), a clue is a sentence plus the tests it states, and a clue is kept only when exactly
// one of the friends still hiding passes every test for certain. A test answers true, false or null (cannot be seen for certain).
// Grades 6-7: appearance, the present continuous, negatives, plans for tomorrow, behaviour that shows a personality.
// Grades 8-9: whole sentences written by hand about a friend and a twin who carries the same thing in the other state (SCENES). In six of the
// eight clues the end of the sentence is hidden ("She has an umbrella, but ..."), so only the joining word tells which of the two is meant.

export const CLUES = 8, HALF = 4, CAST = 8;
/** Hiding places: x and the ground line, for a board 560 wide and 500 high. */
export const SPOTS = [[62, 206, 'tree'], [206, 202, 'bush'], [348, 206, 'tree'], [492, 203, 'rock'], [74, 304, 'rock'], [214, 307, 'tree'], [354, 301, 'bush'], [494, 307, 'tree'], [60, 402, 'bush'], [202, 405, 'rock'], [346, 404, 'tree'], [490, 400, 'bush']];
export const SIDE = 40, DASH_MIN = 105, DASH_MAX = 260;
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
const shuffle = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const GIRLS = ['Daisy', 'Emma', 'Grace', 'Holly', 'Kate', 'Molly', 'Sally', 'Tina', 'Amy', 'Zoe', 'Lucy', 'Nina', 'Polly', 'Maya', 'Alice', 'Ruth'];
export const BOYS = ['Adam', 'Billy', 'Danny', 'Eric', 'Harry', 'Jack', 'Luke', 'Oscar', 'Peter', 'Toby', 'Fred', 'George', 'Alex', 'Hugo', 'Simon', 'Paul'];
const WORDS = { girl: { He: 'She', he: 'she', His: 'Her', his: 'her', him: 'her', x: 'girl' }, boy: { He: 'He', he: 'he', His: 'His', his: 'his', him: 'him', x: 'boy' } };
/** '{He} has {his} hat' for a girl or a boy. */
export const forSex = (line, sex) => line.replace(/\{(\w+)\}/g, (_, k) => WORDS[sex][k]);

// ---------------------------------------------------------------- grades 6-7
/** What a friend can be doing. ing: after "is"; verb: the family that "isn't eating" speaks about. */
export const ACTS = {
  read: { ing: 'reading a book', verb: 'read' }, eatS: { ing: 'eating a sandwich', verb: 'eat' }, eatA: { ing: 'eating an apple', verb: 'eat' },
  violin: { ing: 'playing the violin' }, guitar: { ing: 'playing the guitar' }, paint: { ing: 'painting a picture', verb: 'paint' }, photo: { ing: 'taking photos' },
  drink: { ing: 'drinking juice' }, phone: { ing: 'talking on the phone' }, brush: { ing: 'brushing {his} hair', girl: true }, lantern: { ing: 'holding a lantern' },
  bubbles: { ing: 'blowing bubbles' }, cake: { ing: 'making a cake' }, juggle: { ing: 'juggling' }, sleep: { ing: 'sleeping', verb: 'sleep' },
  share: { ing: 'sharing {his} sandwich' }, homework: { ing: 'doing {his} homework' }, nap: { ing: 'sleeping on {his} homework', verb: 'sleep' }, shy: { ing: 'hiding {his} face behind a book' },
};
const PLAIN = ['read', 'eatS', 'eatA', 'violin', 'guitar', 'paint', 'photo', 'drink', 'phone', 'lantern', 'bubbles', 'cake', 'juggle', 'sleep'];
/** Things a child can have planned for tomorrow; each is also something a friend can be doing now, so a plan always can have a trap. */
export const PLANS = ['violin', 'guitar', 'paint', 'photo', 'cake'];
const VERBS = { read: 'reading', eat: 'eating', sleep: 'sleeping', paint: 'painting' };
export const PAIR_ACTS = { shareS: { ing: 'sharing a sandwich', verb: 'eat' }, shareU: { ing: 'sharing an umbrella' }, sing: { ing: 'singing together' }, map: { ing: 'reading a map together', verb: 'read' } };
export const LOOKS = {
  curly: { has: 'has curly hair', one: 'with curly hair', I: 'I have curly hair', hair: true }, straight: { has: 'has long straight hair', one: 'with long straight hair', I: 'I have long straight hair', hair: true, girl: true },
  plaits: { has: 'has two plaits', one: 'with two plaits', I: 'I have two plaits', hair: true, girl: true }, short: { has: 'has short hair', one: 'with short hair', I: 'I have short hair', hair: true },
  glasses: { has: 'is wearing glasses', one: 'with glasses', I: "I'm wearing glasses", not: "I'm not wearing glasses" }, cap: { has: 'is wearing a cap', one: 'in a cap', I: "I'm wearing a cap", not: "I'm not wearing a cap" },
  hat: { has: 'is wearing a woolly hat', one: 'in a woolly hat', I: "I'm wearing a woolly hat", not: "I'm not wearing a woolly hat" },
  stripes: { has: 'is wearing a striped scarf', one: 'with a striped scarf', I: "I'm wearing a striped scarf", not: "I'm not wearing a striped scarf" },
  spots: { has: 'is wearing a spotted scarf', one: 'with a spotted scarf', I: "I'm wearing a spotted scarf", not: "I'm not wearing a spotted scarf" },
};
const HAIR = ['curly', 'straight', 'plaits', 'short'], ACC = ['glasses', 'cap', 'hat', 'stripes', 'spots'];
const isnt = (has) => has.replace('is wearing', "isn't wearing"), not = (has) => has.replace('is ', 'is NOT ');

/** One friend against one test: true, false, or null when a child could not be certain. */
export function holds(f, t) {
  let v = null;
  if (t.k === 'sex') v = f.sex === t.v;
  else if (t.k === 'look') {
    if (HAIR.includes(t.v)) v = f.hair === t.v ? true : (t.v === 'short' && f.hair === 'curly') || (t.v === 'straight' && f.hair === 'short') ? null : false;
    else if (t.v === 'glasses') v = f.act === 'photo' || f.act === 'shy' ? null : f.glasses;
    else v = t.v === 'cap' || t.v === 'hat' ? f.head === t.v : f.scarf === t.v;
  } else if (t.k === 'act') v = f.act === t.v ? true : (t.v === 'read' && ['shy', 'map'].includes(f.act)) || (t.v === 'eatS' && ['share', 'shareS'].includes(f.act)) ? null : false;
  else if (t.k === 'verb') { const a = ACTS[f.act] || PAIR_ACTS[f.act]; v = a && a.verb === t.v ? true : (t.v === 'eat' && f.act === 'share') || (t.v === 'read' && ['shy', 'homework', 'nap'].includes(f.act)) ? null : false; }
  else if (t.k === 'plan') v = f.plan === t.v;
  return v === null ? null : t.neg ? !v : v;
}
const all = (f, tests) => { let r = true; for (const t of tests) { const v = holds(f, t); if (v === false) return false; if (v === null) r = null; } return r; };
/** The whole clue against one figure that hides (a friend, or two friends together). */
export function fits(clue, f) {
  if (clue.scene) return f.scene === clue.scene && f.state === clue.who && (!!f.pair === !!SCENES[clue.scene].pair) && (f.pair ? true : f.sex === clue.sex);
  if (clue.pair) return !!f.pair && f.act === clue.pair;
  if (!f.pair) return all(f, clue.tests);
  const two = f.pair.map((p) => all({ ...p, act: f.act, plan: null }, clue.tests)); return two.some((v) => v !== false) ? null : false;      // a clue about ONE friend must not fit a member of a pair either
}
/** The one friend a clue names among those who still hide, or null when it is not exactly one for certain. */
export function onlyOne(clue, present) { const v = present.map((f) => fits(clue, f)); return v.some((x) => x === null) || v.filter(Boolean).length !== 1 ? null : present[v.indexOf(true)]; }
/** Friends who fit part of the sentence: the traps. */
export function traps(clue, present) {
  if (clue.scene) return present.filter((f) => f.scene === clue.scene && !fits(clue, f));
  if (clue.pair) return present.filter((f) => f.pair && f.act !== clue.pair);
  const main = clue.tests.filter((t) => t.k !== 'sex');
  return present.filter((f) => !f.pair && f.sex === clue.sex && !fits(clue, f) && (main.length === 1 ? (clue.lure || []).some((t) => holds(f, t)) : main.some((t) => holds(f, t))));
}

const SKIN = ['#ffd9b8', '#f3c39a', '#d99a6c', '#a86c44'], HAIRC = ['#4a2c18', '#2a201c', '#c8622a', '#e8b84a', '#7a4a26'], SHIRT = ['#e8574a', '#3f8fd8', '#4fae5a', '#f0a030', '#9a62c8', '#e070a0', '#2fa8a0'];
/** The parts nobody tests: colours only. */
const paint = (rnd) => ({ skin: pick(SKIN, rnd), hairCol: pick(HAIRC, rnd), shirt: pick(SHIRT, rnd) });
export const looksOf = (sex, rnd, given = {}) => {
  const f = { sex, hair: sex === 'girl' ? pick(['straight', 'straight', 'curly', 'curly', 'plaits', 'plaits', 'short'], rnd) : pick(['short', 'curly'], rnd), glasses: rnd() < 0.35, head: rnd() < 0.42 ? pick(['cap', 'hat'], rnd) : null, scarf: rnd() < 0.42 ? pick(['stripes', 'spots'], rnd) : null, ...paint(rnd), ...given };
  if (f.act === 'photo' || f.act === 'shy') f.glasses = false;
  if (f.act === 'brush') f.head = null;
  return f;
};
const setLook = (o, v, yes = true) => {
  if (HAIR.includes(v)) o.hair = yes ? v : null; else if (v === 'glasses') o.glasses = yes; else if (v === 'cap' || v === 'hat') o.head = yes ? v : null; else o.scarf = yes ? v : null;
  return o;
};
const otherHair = (sex, v, rnd) => pick((sex === 'girl' ? ['curly', 'straight', 'plaits'] : ['curly', 'short']).filter((h) => h !== v), rnd);
const unlook = (o, v, rnd) => { setLook(o, v, false); if (HAIR.includes(v)) o.hair = otherHair(o.sex, v, rnd); return o; };
const looksFor = (sex) => Object.keys(LOOKS).filter((v) => (sex === 'girl' ? v !== 'short' : !LOOKS[v].girl));
const actsFor = (sex) => (sex === 'girl' ? [...PLAIN, 'brush'] : PLAIN);

/** The kinds of clue for grades 6-7: each makes its sentence, the friends it must have (need: the one who is meant first, then its traps)
 *  and more traps that are used when there is room (more). */
const KIND6 = {
  look: (sex, rnd) => {      // looks + what the friend is doing now: one trap for each half of the sentence
    const L = pick(looksFor(sex), rnd), [A, B] = shuffle(actsFor(sex), rnd), d = LOOKS[L], tests = [{ k: 'sex', v: sex }, { k: 'look', v: L }, { k: 'act', v: A }];
    const text = pick([`{He} ${d.has}, and {he} is ${ACTS[A].ing}.`, `Find the {x} ${d.one}. {He} is ${ACTS[A].ing}.`, `{He} is ${ACTS[A].ing}, and {he} ${d.has}.`], rnd);
    return { text, tests, need: [setLook({ sex, act: A }, L), setLook({ sex, act: B }, L), unlook({ sex, act: A }, L, rnd)], more: [] };
  },
  notLook: (sex, rnd) => {      // the boy who is ... and isn't wearing ...
    const X = pick(ACC, rnd), hair = pick(looksFor(sex).filter((v) => LOOKS[v].hair), rnd), A = pick(actsFor(sex).filter((a) => !(a === 'photo' && X === 'glasses') && !(a === 'brush')), rnd), byAct = rnd() < 0.5;
    const base = byAct ? { k: 'act', v: A } : { k: 'look', v: hair }, own = byAct ? { act: A } : { hair }, no = isnt(LOOKS[X].has);
    const text = byAct ? pick([`Look for the {x} who is ${ACTS[A].ing}. {He} ${no}.`, `Find the {x} who is ${ACTS[A].ing}. {He} ${no}.`], rnd) : pick([`Look for the {x} ${LOOKS[hair].one}. {He} ${no}.`, `Find the {x} ${LOOKS[hair].one} who ${no}.`], rnd);
    return { text, tests: [{ k: 'sex', v: sex }, base, { k: 'look', v: X, neg: true }], need: [setLook({ sex, ...own }, X, false), setLook({ sex, ...own }, X), setLook({ sex, ...own }, X)], more: [] };
  },
  notAct: (sex, rnd) => {      // the girl with ... who isn't eating
    const V = pick(['read', 'eat', 'sleep', 'paint'], rnd), L = pick(looksFor(sex), rnd), d = LOOKS[L], bad = () => pick(PLAIN.filter((a) => ACTS[a].verb === V), rnd), ok = pick(actsFor(sex).filter((a) => ACTS[a].verb !== V && a !== 'photo'), rnd);
    const text = pick([`Find the {x} ${d.one} who isn't ${VERBS[V]}.`, `Look for the {x} ${d.one}. {He} isn't ${VERBS[V]}.`], rnd);
    return { text, tests: [{ k: 'sex', v: sex }, { k: 'look', v: L }, { k: 'verb', v: V, neg: true }], need: [setLook({ sex, act: ok }, L), setLook({ sex, act: bad() }, L), setLook({ sex, act: bad() }, L)], more: [] };
  },
  plan: (sex, rnd) => {      // the present continuous for a plan against now: a trap does it NOW, another does the same now but plans something else
    const [P, N, O] = shuffle(PLANS, rnd), p = ACTS[P].ing, n = ACTS[N].ing, short = rnd() < 0.25;
    const text = short ? `Find the {x} who is ${p} tomorrow, not now.` : pick([`{He} is ${p} tomorrow. {He} is ${n} now.`, `{He} is ${n} now, but {he} is ${p} tomorrow.`, `Find the {x} who is ${p} tomorrow. {He} is ${n} now.`], rnd);
    const tests = [{ k: 'sex', v: sex }, { k: 'plan', v: P }, ...(short ? [] : [{ k: 'act', v: N }])], swap = { sex, act: P, plan: N };
    return { text, tests, lure: [{ k: 'act', v: P }], need: [{ sex, act: N, plan: P }, swap, ...(short ? [] : [{ sex, act: N, plan: O }])], more: [{ ...swap }] };
  },
  planNot: (sex, rnd) => {      // a plan for tomorrow + what the friend is not doing now
    const [P, N, O] = shuffle(PLANS, rnd), p = ACTS[P].ing, n = ACTS[N].ing, both = { sex, act: N, plan: P };
    const text = pick([`{He} is ${p} tomorrow. {He} isn't ${n} now.`, `Find the {x} who is ${p} tomorrow. {He} isn't ${n} now.`, `{He} isn't ${n} now, and {he} is ${p} tomorrow.`], rnd);
    return { text, tests: [{ k: 'sex', v: sex }, { k: 'plan', v: P }, { k: 'act', v: N, neg: true }], lure: [{ k: 'act', v: P }], need: [{ sex, act: O, plan: P }, both, { sex, act: P, plan: O }], more: [{ ...both }] };
  },
  planLook: (sex, rnd) => {      // a plan for tomorrow + what the friend isn't wearing
    const [P, N, O] = shuffle(PLANS, rnd), X = pick(ACC, rnd), p = ACTS[P].ing, no = isnt(LOOKS[X].has);
    const text = pick([`Find the {x} who is ${p} tomorrow. {He} ${no}.`, `{He} ${no}, and {he} is ${p} tomorrow.`, `Look for the {x} who ${no}. {He} is ${p} tomorrow.`], rnd);
    return { text, tests: [{ k: 'sex', v: sex }, { k: 'plan', v: P }, { k: 'look', v: X, neg: true }], lure: [{ k: 'act', v: P }], need: [setLook({ sex, act: N, plan: P }, X, false), setLook({ sex, plan: P }, X), setLook({ sex, act: P }, X, false)], more: [setLook({ sex, plan: P }, X), setLook({ sex, act: P, plan: O }, X, false)] };
  },
  trait: (sex, rnd) => {      // the behaviour shows the personality
    const T = TRAITS[pick(Object.keys(TRAITS), rnd)];
    return { text: T.text, tests: [{ k: 'sex', v: sex }, { k: 'act', v: T.act }], lure: [{ k: 'act', v: T.trap }], trait: T.act, need: [{ sex, act: T.act }, { sex, act: T.trap }], more: [] };
  },
};
/** Who a careless reader could still take: 'not' reads over "isn't ..." (those tests drop out), 'time' reads both activities but not when. */
export function careless(clue, f, what) {
  if (!clue.tests || f.pair) return false; const does = (v) => f.act === v || f.plan === v;
  return clue.tests.every((t) => (what === 'not' ? t.neg || holds(f, t) !== false : t.k === 'plan' || t.k === 'act' ? does(t.v) !== !!t.neg : holds(f, t) !== false));
}
const TRAITS = {
  generous: { act: 'share', trap: 'eatS', text: 'Find the generous {x}. {He} is sharing {his} sandwich.', say: "I'm eating my sandwich alone. A generous {x} shares." },
  hardWorking: { act: 'homework', trap: 'nap', text: 'Find the hard-working {x}. {He} is doing {his} homework.', say: "I'm sleeping on my homework. A hard-working {x} does it." },
  shy: { act: 'shy', trap: 'read', text: 'Find the shy {x}. {He} is hiding {his} face.', say: 'You can see my face. A shy {x} hides it.' },
};

export const KINDS6 = ['look', 'notLook', 'notAct', 'plan', 'planNot', 'planLook', 'trait', 'pair'], KINDS8 = ['sobut', 'how', 'for', 'or', 'pair'];
let serial = 0;
const names = (rnd, used) => (sex) => { const n = pick((sex === 'girl' ? GIRLS : BOYS).filter((x) => !used.has(x)), rnd) || (sex === 'girl' ? 'Rosie' : 'Bobby'); used.add(n); return n; };
const makePair = (more, rnd, name) => { const sexes = rnd() < 0.5 ? ['girl', 'boy'] : pick([['girl', 'girl'], ['boy', 'boy']], rnd), two = sexes.map((sex) => ({ ...looksOf(sex, rnd, { glasses: rnd() < 0.2, head: null, scarf: null }), name: name(sex) })); return { id: ++serial, pair: two, name: `${two[0].name} and ${two[1].name}`, plan: null, ...more }; };

/** Can one friend play both parts? */
const joins = (a, b) => Object.keys(b).every((k) => a[k] === undefined || a[k] === b[k]) && (a.act || b.act) !== (a.plan || b.plan || 'none');
function tryHalf6(kinds, rnd, used) {
  const nobody = () => '', cast = [], done = new Set(), later = [], clues = [], room = CAST - 2 * kinds.filter((k) => k === 'pair').length, pairs = [];
  // one friend can be the trap of several clues, and the right friend of a later one, but nobody who already sits at the fire
  const put = (need, must, not = []) => { const old = cast.filter((f) => !done.has(f) && !not.includes(f) && joins(f, need)); if (old.length && rnd() < 0.8) return Object.assign(pick(old, rnd), need); if (cast.length >= room) return old.length ? Object.assign(old[0], need) : must ? null : false; const f = { ...need }; cast.push(f); return f; };
  for (const kind of kinds) {
    if (kind === 'pair') {
      const [P, Q] = shuffle(Object.keys(PAIR_ACTS), rnd), text = pick([`Find two friends. They are ${PAIR_ACTS[P].ing}.`, `Look for two friends who are ${PAIR_ACTS[P].ing}.`], rnd);
      const one = makePair({ act: P }, rnd, nobody); pairs.push(one, makePair({ act: Q }, rnd, nobody)); clues.push({ kind, text, pair: P, one }); continue;
    }
    const sex = rnd() < 0.5 ? 'girl' : 'boy', k = KIND6[kind](sex, rnd), one = put(k.need[0], true); if (!one) return null; done.add(one);
    const mine = []; for (const n of k.need.slice(1)) { const f = put(n, true, mine); if (!f) return null; mine.push(f); }
    later.push(...k.more.map((n) => [clues.length, n])); clues.push({ kind, sex, text: k.text, tests: k.tests, lure: k.lure, trait: k.trait, one });
  }
  const gone = clues.map((c) => c.one); for (const [i, n] of shuffle(later, rnd)) { const free = cast.filter((f) => !(gone.indexOf(f) >= 0 && gone.indexOf(f) <= i) && joins(f, n) && !clues.some((c) => c.one === f)); if (cast.length < room) cast.push({ ...n }); else if (free.length) Object.assign(pick(free, rnd), n); }
  while (cast.length < room) cast.push({ sex: rnd() < 0.5 ? 'girl' : 'boy' });
  const planned = clues.some((c) => c.lure && !c.trait);
  const full = [...pairs, ...cast.map((f) => {
    const act = f.act || pick(actsFor(f.sex), rnd), g = { ...looksOf(f.sex, rnd, { ...f, act }), id: ++serial, plan: f.plan || null };
    if (!g.plan && planned && rnd() < 0.4) g.plan = pick(PLANS.filter((p) => p !== act), rnd);
    if (g.plan === act) g.plan = null;
    for (const c of clues) if (c.one === f) c.target = g.id; return g;
  })];
  for (const c of clues) { if (c.pair) c.target = c.one.id; delete c.one; }
  let left = full, worth = 0;
  for (const cl of clues) {
    const one = onlyOne(cl, left); if (!one || one.id !== cl.target || !traps(cl, left).length) return null;
    if (cl.tests) {
      const mates = left.filter((f) => !f.pair && f.sex === cl.sex), count = (fn) => mates.filter(fn).length;
      if (cl.lure && !mates.some((f) => f !== one && holds(f, cl.lure[0]))) return null;
      if (!cl.trait && cl.tests.some((t) => t.k !== 'sex' && t.k !== 'plan' && !t.neg && count((f) => holds(f, t)) < 2)) return null;      // no single fact about the looks or the action may be enough
      if (cl.tests.some((t) => t.neg)) { const n = count((f) => careless(cl, f, 'not')); if (n < 2) return null; worth -= 1 / n; }
      if (cl.lure && !cl.trait) { const n = count((f) => careless(cl, f, 'time')); if (n < 2) return null; worth -= 1 / n; }
    }
    left = left.filter((f) => f !== one);
  }
  for (const c of clues) if (c.sex) c.text = forSex(c.text, c.sex);
  const name = names(rnd, new Set(used)); for (const f of full) if (f.pair) { for (const p of f.pair) p.name = name(p.sex); f.name = `${f.pair[0].name} and ${f.pair[1].name}`; } else f.name = name(f.sex);
  return { cast: shuffle(full, rnd), clues, worth };
}

// ---------------------------------------------------------------- grades 8-9
// One scene = one thing that two friends of the same sex both have, in two states: a and b. Every line is a whole sentence written by hand,
// true of one state only; [who, joining word, sentence, twin]. Lines with the same twin number begin alike and mean the other friend.
// The bar | is where the leaves begin when the end is hidden: only lines whose end can be told from the beginning and the joining word have one.
// want: ends "You want the girl who ..."; say: what the friend says about herself; about: words that name the thing in the visible part.
export const SCENES = {
  hat: { uses: ['head'], about: /hat/, say: { a: 'My hat is on my head.', b: 'My hat is in my hand.' }, want: { a: 'is wearing {his} hat', b: 'is holding {his} hat' }, lines: [
    ['a', 'so', 'It is cold and {he} has a woolly hat, so | {he} is wearing it.', 1], ['b', 'but', 'It is cold and {he} has a woolly hat, but | it is in {his} hand.', 1],
    ['a', 'therefore', '{He} has a woolly hat; therefore, | {his} ears are warm.', 2], ['b', 'however', '{He} has a woolly hat; however, | {his} ears are cold.', 2],
    ['b', 'or', '{He} must put on {his} woolly hat, or {his} ears will get cold.', 3], ['a', 'or', "{He} mustn't take off {his} woolly hat, or {his} ears will get cold.", 3],
    ['b', 'for', "{His} ears are cold, for {he} isn't wearing {his} woolly hat."], ['a', 'for', '{His} ears are warm, for {he} is wearing {his} woolly hat.'], ['a', 'but', '{He} wanted to take off {his} woolly hat, but | it was too cold.']] },
  umbrella: { uses: [], about: /umbrella|raining/, say: { a: 'My umbrella is open.', b: 'My umbrella is closed.' }, want: { a: 'is dry under an open umbrella', b: 'is getting wet' }, lines: [
    ['a', 'so', '{He} has an umbrella, so | {he} is dry.', 1], ['b', 'but', '{He} has an umbrella, but | {he} is wet.', 1],
    ['a', 'therefore', 'It is raining; therefore, | {his} umbrella is open.', 2], ['b', 'however', 'It is raining; however, | {his} umbrella is closed.', 2],
    ['b', 'otherwise', '{He} must open {his} umbrella; otherwise, {he} will catch a cold.', 3], ['a', 'otherwise', "{He} mustn't close {his} umbrella; otherwise, {he} will catch a cold.", 3],
    ['b', 'for', '{He} is wet, for {he} forgot to open {his} umbrella.'], ['a', 'for', '{He} is dry, for {his} umbrella is open.'], ['a', 'but', '{He} wanted to close {his} umbrella, but | it was still raining.']] },
  lantern: { uses: [], about: /lantern|light/, say: { a: 'My lantern is on.', b: 'My lantern is off.' }, want: { a: 'has a bright lantern', b: 'has a dark lantern' }, lines: [
    ['b', 'so', "{He} wants to save {his} lantern's battery, so | {his} lantern is off.", 1], ['a', 'but', "{He} wants to save {his} lantern's battery, but | {his} lantern is still on.", 1],
    ['a', 'therefore', '{He} needs light on {his} way home; therefore, | {his} lantern is on.', 2], ['b', 'however', '{He} needs light on {his} way home; however, | {his} lantern is off.', 2],
    ['b', 'or', '{He} must turn on {his} lantern, or {he} will lose {his} way.', 3], ['a', 'or', "{He} mustn't turn off {his} lantern, or {he} will lose {his} way.", 3], ['b', 'otherwise', '{He} should turn on {his} lantern; otherwise, nobody will see {him}.'],
    ['a', 'for', "{He} won't turn off {his} lantern, for {he} is afraid of the dark."], ['b', 'for', "{He} can't see {his} way, for {his} lantern is off."], ['b', 'but', '{He} tried to turn on {his} lantern, but | the battery was dead.']] },
  book: { uses: [], about: /book|reading/, say: { a: "I'm reading my book.", b: "I'm sleeping. My book is closed." }, want: { a: 'is reading a book', b: 'is sleeping by a closed book' }, lines: [
    ['b', 'so', '{His} eyes are tired from reading, so | {he} has closed {his} book.', 1], ['a', 'but', '{His} eyes are tired from reading, but | {he} is still reading.', 1],
    ['a', 'therefore', "{His} book is exciting; therefore, | {he} isn't sleeping.", 2], ['b', 'however', '{His} book is exciting; however, | {he} is sleeping.', 2],
    ['a', 'but', '{He} wanted to close {his} book, but | it was too exciting.', 3], ['b', 'but', '{He} wanted to finish {his} book, but | {he} fell asleep.', 3],
    ['b', 'for', '{He} closed {his} book, for {his} eyes were tired.'], ['a', 'for', "{He} can't stop reading, for {his} book is exciting."], ['a', 'otherwise', '{He} must stop reading soon; otherwise, {he} will be tired tomorrow.']] },
  guitar: { uses: [], about: /guitar/, say: { a: "I'm playing my guitar.", b: "I'm not playing my guitar." }, want: { a: 'is playing the guitar', b: 'has a guitar but no music' }, lines: [
    ['a', 'however', 'A guitar string is broken; however, | {he} is still playing.', 1], ['b', 'therefore', "A guitar string is broken; therefore, | {he} can't play.", 1],
    ['a', 'so', '{He} loves {his} guitar, so | {he} is playing it again.', 2], ['b', 'but', "{He} loves {his} guitar, but | {he} isn't playing it.", 2],
    ['b', 'for', '{His} guitar is quiet, for a string is broken.'], ['a', 'for', "The forest isn't quiet, for {he} is playing {his} guitar."],
    ['b', 'or', "{He} must mend {his} guitar, or {he} won't be able to play tonight."], ['a', 'or', '{He} must play more quietly, or {his} guitar will wake the birds.'], ['a', 'but', '{He} wanted to put down {his} guitar, but | the birds asked for more.']] },
  phone: { uses: [], about: /phone|call/, say: { a: "I'm talking on my phone.", b: 'My phone has no battery.' }, want: { a: 'is talking on the phone', b: "can't use {his} phone" }, lines: [
    ['a', 'so', '{He} wanted to call {his} mum, so | {he} is talking on the phone.', 1], ['b', 'but', '{He} wanted to call {his} mum, but | {his} phone has no battery.', 1],
    ['a', 'however', '{His} phone battery was low; however, | {he} is still talking.', 2], ['b', 'therefore', '{His} phone battery was low; therefore, | {he} had to stop talking.', 2],
    ['b', 'or', "{He} must charge {his} phone, or {he} won't be able to call home."], ['a', 'otherwise', '{He} must stop talking soon; otherwise, {his} phone battery will be empty.'],
    ['b', 'for', "{He} isn't calling home, for {his} phone has no battery."], ['a', 'for', '{He} is talking on the phone, for {he} misses {his} mum.'], ['a', 'but', "{He} wanted to stop talking on the phone, but | {his} friend didn't."]] },
  sandwich: { uses: [], about: /sandwich|squirrel/, say: { a: "I'm eating my sandwich.", b: "I'm giving my sandwich to the squirrel." }, want: { a: 'is eating {his} sandwich', b: 'is giving {his} sandwich away' }, lines: [
    ['a', 'so', '{He} is hungry and {he} has a sandwich, so | {he} is eating it.', 1], ['b', 'but', '{He} is hungry and {he} has a sandwich, but | {he} is giving it away.', 1],
    ['a', 'however', '{He} can see a hungry squirrel; however, | {he} is eating {his} sandwich alone.', 2], ['b', 'therefore', '{He} can see a hungry squirrel; therefore, | {he} is giving {his} sandwich away.', 2],
    ['a', 'but', '{He} wanted to share {his} sandwich, but | {he} was too hungry.', 3], ['b', 'but', '{He} wanted to eat {his} sandwich, but | the squirrel was hungrier.', 3],
    ['b', 'for', "{He} isn't eating {his} sandwich, for the squirrel needs it more."], ['a', 'for', "{He} isn't sharing {his} sandwich, for {he} is very hungry."]] },
  scarf: { uses: ['scarf'], about: /scarf|rabbit/, say: { a: "I'm wearing my scarf.", b: 'The rabbit is wearing my scarf.' }, want: { a: 'is wearing {his} scarf', b: 'gave {his} scarf away' }, lines: [
    ['a', 'so', '{He} was cold and {he} had a striped scarf, so | {he} put it on.', 1], ['b', 'but', '{He} was cold and {he} had a striped scarf, but | {he} gave it to a rabbit.', 1],
    ['a', 'however', '{He} can see a cold rabbit; however, | {he} is still wearing {his} own scarf.', 2], ['b', 'therefore', '{He} can see a cold rabbit; therefore, | {he} gave it {his} scarf.', 2],
    ['b', 'for', '{His} neck is cold, for {he} gave {his} scarf to the rabbit.'], ['a', 'for', '{His} neck is warm, for {he} is wearing {his} striped scarf.'], ['a', 'or', '{He} must keep {his} striped scarf on, or {he} will be cold.'],
    ['a', 'and', '{He} has a striped scarf, and {he} is wearing it.'], ['a', 'but', '{He} wanted to give {his} scarf to the rabbit, but | {he} was too cold.']] },
  paint: { uses: [], about: /paint|picture/, say: { a: "I'm painting. My picture is almost finished.", b: 'My paper is still white.' }, want: { a: 'has almost finished {his} picture', b: 'has only white paper' }, lines: [
    ['a', 'however', 'It is too dark to paint; however, | {his} picture is almost finished.', 1], ['b', 'therefore', 'It is too dark to paint; therefore, | {his} paper is still white.', 1],
    ['b', 'so', '{He} had no ideas for {his} picture, so | {his} paper is still white.', 2], ['a', 'but', '{He} had no ideas for {his} picture, but | {he} is painting now.', 2],
    ['a', 'and', '{He} has a paintbrush, and {he} is using it.'], ['b', 'but', "{He} has a paintbrush, but | {he} isn't using it."],
    ['b', 'for', '{His} paper is still white, for {he} has no ideas.'], ['a', 'for', "{He} is still painting, for {his} picture isn't finished."], ['b', 'or', "{He} must start {his} picture, or it won't be ready in time."]] },
  radio: { uses: [], about: /radio|dancing|dance/, say: { a: "I'm dancing to the radio.", b: "I'm sitting by the radio." }, want: { a: 'is dancing', b: 'is sitting by the radio' }, lines: [
    ['b', 'so', '{His} legs are tired from dancing, so | {he} is sitting down.', 1], ['a', 'but', '{His} legs are tired from dancing, but | {he} is still dancing.', 1],
    ['a', 'therefore', '{His} favourite song is on the radio; therefore, | {he} is dancing.', 2], ['b', 'however', "{His} favourite song is on the radio; however, | {he} isn't dancing.", 2],
    ['a', 'but', "{He} wanted to stop dancing, but | the song was too good.", 3], ['b', 'but', '{He} wanted to dance to the radio, but | {his} feet hurt.', 3],
    ['b', 'for', "{He} isn't dancing to the radio, for {his} feet hurt."], ['a', 'for', '{He} is dancing, for {his} favourite song is on the radio.'], ['a', 'or', '{He} must keep dancing to the radio, or {he} will get cold.']] },
  glasses: { uses: ['glasses'], about: /glasses/, say: { a: 'My glasses are on my nose.', b: 'My glasses are in my hand.' }, want: { a: 'is wearing {his} glasses', b: 'is holding {his} glasses' }, lines: [
    ['a', 'so', "{He} can't see well without glasses, so | {he} is wearing them.", 1], ['b', 'but', "{He} can't see well without glasses, but | they are in {his} hand.", 1],
    ['a', 'therefore', '{He} needs {his} glasses; therefore, | {he} has put them on.', 2], ['b', 'however', '{He} needs {his} glasses; however, | {he} has taken them off.', 2],
    ['b', 'or', "{He} must put on {his} glasses, or {he} won't see you.", 3], ['a', 'or', "{He} mustn't take off {his} glasses, or {he} won't see you.", 3], ['a', 'for', '{He} can see you well, for {he} is wearing {his} glasses.'], ['b', 'for', "{He} can't see you well, for {his} glasses are in {his} hand."],
    ['b', 'otherwise', "{He} should put on {his} glasses; otherwise, {he} won't find us."]] },
  balloon: { uses: [], about: /balloon/, say: { a: 'I still have my balloon.', b: 'My balloon is flying away.' }, want: { a: 'still has {his} balloon', b: 'is losing {his} balloon' }, lines: [
    ['b', 'so', "{He} didn't hold {his} balloon tightly, so | the wind took it.", 1], ['a', 'but', "{He} didn't hold {his} balloon tightly, but | {he} still has it.", 1],
    ['a', 'therefore', "{He} held {his} balloon tightly; therefore, | the wind didn't take it.", 2], ['b', 'however', '{He} held {his} balloon tightly; however, | the wind took it.', 2],
    ['a', 'or', '{He} must hold {his} balloon tightly, or it will fly away.'], ['b', 'or', "{He} must catch {his} balloon quickly, or {he} won't see it again."],
    ['b', 'for', '{He} is sad, for the wind took {his} balloon.'], ['a', 'for', "{He} isn't sad, for {he} still has {his} balloon."], ['a', 'and', '{He} has a balloon, and {he} is holding it tightly.']] },
  drink: { uses: [], about: /juice|glass|thirsty/, say: { a: 'My glass is full of juice.', b: 'My glass is empty.' }, want: { a: 'has a full glass', b: 'has an empty glass' }, lines: [
    ['a', 'so', '{He} is thirsty, so | {he} is drinking {his} juice.', 1], ['b', 'but', '{He} is thirsty, but | {his} glass is empty.', 1],
    ['b', 'for', '{He} needs more juice, for {his} glass is empty.'], ['a', 'for', "{He} doesn't need more juice, for {his} glass is full."], ['b', 'or', '{He} must fill {his} glass again, or {he} will be thirsty.'], ['a', 'or', '{He} must hold {his} glass carefully, or the juice will fall out.']] },
  photo: { uses: ['glasses'], about: /photo|owl|camera/, say: { a: "I'm taking a photo.", b: "I'm not using my camera." }, want: { a: 'is taking a photo', b: "isn't using {his} camera" }, lines: [
    ['a', 'however', 'It is too dark for photos; however, | {he} is taking one.', 1], ['b', 'therefore', "It is too dark for photos; therefore, | {he} isn't using {his} camera.", 1],
    ['a', 'so', '{He} wants a photo of the owl, so | {he} is using {his} camera.', 2], ['b', 'but', "{He} wants a photo of the owl, but | {he} isn't using {his} camera.", 2],
    ['b', 'or', '{He} must use {his} camera now, or {he} will miss the owl.'], ['a', 'or', "{He} must hold {his} camera still, or the photo won't be good."],
    ['b', 'for', "{He} isn't using {his} camera, for it is too dark."], ['a', 'for', '{He} is using {his} camera, for {he} can see an owl.'], ['a', 'but', '{He} wanted to put away {his} camera, but | an owl flew by.']] },
  coat: { uses: ['scarf'], about: /coat/, say: { a: "I'm wearing a blanket.", b: "I'm wearing my coat." }, want: { a: 'is wearing a blanket', b: 'is wearing a coat' }, lines: [
    ['a', 'so', '{He} forgot {his} coat, so | {he} is wearing a blanket.'], ['b', 'but', '{He} almost forgot {his} coat, but | {he} is wearing it now.'],
    ['a', 'however', '{He} has a warm coat; however, | it is at home.', 1], ['b', 'therefore', "{He} has a warm coat; therefore, | {he} doesn't need a blanket.", 1],
    ['a', 'for', '{He} is wearing a blanket, for {his} coat is wet.'], ['b', 'for', "{He} didn't bring a blanket, for {his} coat is warm enough."],
    ['a', 'or', '{He} must keep the blanket on, or {he} will be cold.', 2], ['b', 'or', '{He} must keep {his} coat on, or {he} will be cold.', 2]] },
  twoUmbrella: { pair: true, not: 'umbrella', about: /umbrella/, say: { a: "We're sharing our umbrella.", b: "We aren't sharing our umbrella." }, want: { a: 'are both dry', b: "aren't sharing" }, lines: [
    ['a', 'so', 'They have only one umbrella, so | they are sharing it.', 1], ['b', 'but', "They have only one umbrella, but | they aren't sharing it.", 1],
    ['a', 'therefore', 'They have an umbrella; therefore, | both of them are dry.', 2], ['b', 'however', 'They have an umbrella; however, | one of them is wet.', 2]] },
  twoBook: { pair: true, not: 'book', about: /book|reading|tired/, say: { a: "We're reading together.", b: "One of us is reading. We aren't reading together." }, want: { a: 'are reading together', b: "aren't reading together" }, lines: [
    ['a', 'so', 'They have only one book, so | they are reading it together.', 1], ['b', 'but', "They have only one book, but | they aren't reading it together.", 1],
    ['b', 'therefore', "One of them was tired; therefore, | they aren't reading together.", 2], ['a', 'however', 'One of them was tired; however, | they are still reading together.', 2]] },
  twoTalk: { pair: true, about: /argument|friends/, say: { a: "We're talking.", b: "We aren't talking." }, want: { a: 'are talking', b: "aren't talking" }, lines: [
    ['b', 'so', "They had an argument, so | they aren't talking.", 1], ['a', 'but', 'They had an argument, but | they are talking again.', 1],
    ['a', 'therefore', 'They are best friends; therefore, | they are talking again.', 2], ['b', 'however', "They are best friends; however, | they aren't talking.", 2]] },
};
const GROUP = { so: 'sobut', but: 'sobut', and: 'for', for: 'for', or: 'or', otherwise: 'or', however: 'how', therefore: 'how' };
/** What the joining word tells, written under the clue after an answer. */
export const JOIN = { so: 'so = the result', but: 'but = a surprise', and: 'and = one more fact', for: 'for = because', or: 'or = if not', otherwise: 'otherwise = if not', however: 'however = but', therefore: 'therefore = so' };
/** Every hand-written sentence with the friend it means. head: the visible part when the end can be hidden, or null; turn: the end is a surprise. */
export const PAIRS8 = Object.entries(SCENES).flatMap(([scene, s]) => s.lines.map(([who, join, line, twin]) => ({ scene, who, join, kind: s.pair ? 'pair' : GROUP[join], text: line.replace('| ', ''), head: line.includes('|') ? line.split(' |')[0] : null, turn: join === 'but' || join === 'however', twin: twin ? scene + twin : null, pair: !!s.pair })));
const HIDDEN = ['sobut', 'how', 'pair'];

/** turns: how many of the hidden ends of this half are a surprise (but, however); the game makes it three of six over a whole night. */
function tryHalf8(kinds, rnd, used, seen, turns) {
  const name = names(rnd, new Set(used)), scenes = [], clues = [], sexes = shuffle(['girl', 'girl', 'boy', 'boy'], rnd), whos = shuffle(['a', 'a', 'b', 'b'], rnd), n = kinds.filter((k) => HIDDEN.includes(k)).length, turn = shuffle(Array.from({ length: n }, (_, i) => i < turns), rnd);
  for (const [i, kind] of kinds.entries()) {
    const t = HIDDEN.includes(kind) ? turn.pop() : null, free = PAIRS8.filter((p) => p.kind === kind && p.who === whos[i] && (t === null || (p.head && p.turn === t)) && !scenes.includes(p.scene) && !seen.has(p.scene) && !scenes.some((s) => SCENES[s].not === p.scene || SCENES[p.scene].not === s));
    if (!free.length) return null; const p = pick(free, rnd); scenes.push(p.scene); clues.push({ ...p, sex: sexes[i] });
  }
  const uses = new Set(scenes.flatMap((s) => SCENES[s].uses || [])), cast = [];
  clues.forEach((cl, i) => { for (const state of ['a', 'b']) {
    if (cl.pair) { const f = makePair({ scene: cl.scene, state, act: `${cl.scene}_${state}` }, rnd, name); cast.push(f); if (state === cl.who) cl.target = f.id; continue; }
    const f = looksOf(sexes[i], rnd); if (uses.has('glasses')) f.glasses = false; if (uses.has('head')) f.head = null; if (uses.has('scarf')) f.scarf = null;
    if (cl.scene === 'hat' && state === 'a') f.head = 'hat'; if (cl.scene === 'scarf' && state === 'a') f.scarf = 'stripes'; if (cl.scene === 'glasses' && state === 'a') f.glasses = true;
    Object.assign(f, { id: ++serial, scene: cl.scene, state, act: `${cl.scene}_${state}`, plan: null, name: name(sexes[i]) }); cast.push(f); if (state === cl.who) cl.target = f.id;
  } });
  const done = clues.map((cl) => ({ ...cl, text: cl.pair ? cl.text : forSex(cl.text, cl.sex), head: !cl.head || !HIDDEN.includes(cl.kind) ? null : cl.pair ? cl.head : forSex(cl.head, cl.sex) }));
  let left = cast; for (const cl of done) { const one = onlyOne(cl, left); if (!one || one.id !== cl.target || !traps(cl, left).length) return null; left = left.filter((f) => f !== one); }
  return { cast: shuffle(cast, rnd), clues: done, turns, worth: 1 };
}

/** The kinds of the four clues of a half: 0 the first, 1 the second (what was missed comes back, plus a pair and, in grade 6, plans). */
export function kindsOf(half, grade, missed = [], rnd = Math.random) {
  if (grade >= 8) { if (!half) return ['for', 'sobut', 'how', 'sobut']; const three = shuffle([missed.includes('for') && !missed.includes('or') ? 'for' : 'or', 'sobut', 'how'], rnd); return [three[0], 'pair', three[1], three[2]]; }
  if (!half) return [rnd() < 0.7 ? 'look' : 'trait', 'notLook', 'plan', 'notAct'];
  const back = [...new Set(missed)].filter((k) => k !== 'plan').slice(0, 2), two = shuffle([...back, ...['planNot', 'planLook'].slice(back.length)], rnd);
  return [two[0], 'pair', two[1], 'plan'];
}
/** Half a night: eight who hide and four clues, each true of exactly one who still hides when its turn comes (the friend of a clue goes to
 *  the fire after it, found or not). used: names already sitting at the fire; seen: grade 8 scenes already played; turns: see tryHalf8;
 *  tries: how many good casts to compare in grades 6-7 (the one with the most traps is taken). */
export function torchHalf(half, grade, rnd = Math.random, { missed = [], used = [], seen = [], turns = rnd() < 0.5 ? 1 : 2, tries = 16 } = {}) {
  let best = null, ok = 0, kinds = null; const hard = grade >= 8, old = new Set(seen);
  for (let n = 0; n < 9000 && ok < (hard ? 1 : tries); n++) { if (n % 900 === 0) kinds = kindsOf(half, grade, missed, rnd); const h = hard ? tryHalf8(kinds, rnd, used, old, turns) : tryHalf6(kinds, rnd, used); if (!h) continue; ok += 1; if (!best || h.worth > best.worth) best = h; }
  if (!best) throw new Error('torch: no night found'); return best;
}

/** One short line from the friend who was caught by mistake: what is true of him or her, and who was wanted. */
export function wrongLine(clue, f) {
  if (clue.scene) {
    const s = SCENES[clue.scene], who = clue.pair ? `the two friends who ${s.want[clue.who]}` : `the ${clue.sex} who ${forSex(s.want[clue.who], clue.sex)}`;
    if (!!f.pair === !!clue.pair) return `${SCENES[f.scene].say[f.state]} You want ${who}.`;
    return `${f.pair ? 'There are two of us' : "I'm alone"}. You want ${who}.`;
  }
  if (clue.pair) { const who = `the two friends who are ${PAIR_ACTS[clue.pair].ing}`; return f.pair ? `We're ${PAIR_ACTS[f.act].ing}. You want ${who}.` : `I'm alone. You want ${who}.`; }
  const the = `the ${clue.sex} who`;
  if (f.pair) return `There are two of us. You want one ${clue.sex}.`;
  const bad = clue.tests.find((t) => holds(f, t) === false) || clue.tests[0], my = (s) => s.replace('{his}', 'my'), its = (s) => forSex(s, clue.sex);
  const next = clue.tests[1];
  if (bad.k === 'sex') return `I'm a ${f.sex}. You want a ${clue.sex}.`;
  if (clue.trait) { const T = Object.values(TRAITS).find((x) => x.act === clue.trait); return f.act === T.trap ? forSex(T.say, clue.sex) : `I'm ${my(ACTS[f.act].ing)}. You want ${the} is ${its(ACTS[next.v].ing)}.`; }
  if (bad.k === 'look') { const d = LOOKS[bad.v], fact = bad.neg ? d.I : d.hair ? LOOKS[f.hair].I : d.not; return `${fact}. You want ${the} ${bad.neg ? not(d.has) : d.has}.`; }
  if (bad.k === 'verb') return `I'm ${my(ACTS[f.act].ing)}. You want ${the} is NOT ${VERBS[bad.v]}.`;
  const ing = its(ACTS[bad.v].ing);
  if (bad.neg) return `I'm ${ing} NOW. You want ${the} is NOT ${ing} now.`;
  if (bad.k === 'plan') return f.act === bad.v ? `I'm ${ing} NOW. You want ${the} is ${ing} TOMORROW.` : f.plan ? `I'm ${ACTS[f.plan].ing} tomorrow. You want ${the} is ${ing} TOMORROW.` : `I'm not ${ing} tomorrow. You want ${the} is.`;
  return f.plan === bad.v ? `I'm ${ing} TOMORROW. You want ${the} is ${ing} NOW.` : `I'm ${my(ACTS[f.act].ing)}. You want ${the} is ${ing}.`;
}

// ---------------------------------------------------------------- places and times
/** Homes for the eight: never a full row (four in a row stand too close), and each has a free place to dash to: spot numbers in the order of the cast. */
export function homesFor(n, rnd = Math.random) {
  for (let k = 0; k < 400; k++) { const h = shuffle(SPOTS.map((_, i) => i), rnd).slice(0, n); if ([0, 1, 2].every((r) => h.filter((i) => Math.floor(i / 4) === r).length < 4) && h.every((i) => SPOTS.some((_, j) => !h.includes(j) && far(i, j)))) return h; }
  return [0, 1, 3, 4, 6, 7, 8, 10].slice(0, n);
}
export const far = (i, j) => { const d = Math.hypot(SPOTS[i][0] - SPOTS[j][0], SPOTS[i][1] - SPOTS[j][1]); return d >= DASH_MIN && d <= DASH_MAX; };
/** How hard clue n (0-7) is. dashes and speed; keep: how near the light must stay to a runner; twist: what the runner does on the way
 *  (turn: runs one way and doubles back, duck: slips behind something and comes out again); mist; owl. */
export const level = (n, grade = 6) => ({ dashes: n < 2 ? 1 : 2, speed: [80, 80, 100, 112, 124, 132, 142, 150][n] + (grade >= 8 ? 8 : 0), keep: n < 2 ? 88 : n < 4 ? 80 : 72, twist: n < 2 ? [] : n < 4 ? [null, 'turn'] : n < 6 ? [null, 'duck'] : ['turn', 'duck'], mist: n >= 5 ? Math.min(3, n - 4) : 0, owl: n === 6 });
/** Quiet seconds before the battery starts to drain: enough to read the clue slowly. voice: the length of the reading voice. */
export const quiet = (line, voice = 0) => Math.max(5, 2 + line.split(' ').length * 0.42, voice + 1.5);
/** Seconds a line that teaches stays when nobody presses anything: slow reading, then a look at the two friends. */
export const stay = (line, voice = 0) => Math.max(voice + 3, 4 + line.split(' ').length * 0.5);
// One battery lasts for the four clues of a half; a clue never starts with less than LEAST of it.
export const BATTERY = 26, LEAST = 0.4, FLY = 0.16, LATE = 11, OUT = [2.7, 3.6], IN = [1.2, 1.5], STILL = 1.6, CHASE = 2.2;
