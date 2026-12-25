// Catch of the Day, the deeper game, levels 1-3 (level 4, Old Whiskers: the second half of this file): the rules (core/deep/fishing.js) and the board (ui/deep/fishing.js) played by made-up children.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../src/core/deep/fishing.js';
import { deepGame, MAP, TIME, BEAT, GRACE, HUNT_ASK, HUNT_SAY, tellClue, tellFish, tellDeed } from '../src/ui/deep/fishing.js';
import { BUBBLES, BIG, KEEP, DEEP as BEDS, boxesOf } from '../src/ui/deep/fishing_art2.js';
import { DEPTH, BOX, X0, pullBox } from '../src/ui/deep/fishing_art.js';
import { FISH, MONSTER_ENTRIES } from '../src/core/sea.js';
import { withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { lvOf, finish } from '../src/core/levels.js';
import { prng, fakeCanvas, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const VISITS = +process.env.VISITS || 200, LEVELS = [1, 2, 3], GRADES = [6, 8], NONE = new Set(), SPACE = new Set(['Space']);

// ---------------------------------------------------------------- a second reader: what each sentence means, written down again by hand
const WHO = {
  a1: 'turtle', a2: 'lobster', a4: 'mackerel', a5: 'clownfish', a6: 'starfish', a7: 'seahorse', a8: 'pufferfish', a9: 'salmon', a10: 'squid', a11: 'octopus', a12: 'jelly', a13: 'lobster', a14: 'tuna', a15: 'shrimp', a16: 'starfish', a17: 'jelly starfish',
  b1: 'turtle', b2: 'lobster', b3: 'mackerel', b4: 'clownfish', b5: 'starfish', b6: 'seahorse', b7: 'salmon', b8: 'pufferfish', b9: 'squid', b10: 'octopus', b11: 'jelly', b12: 'lobster', b13: 'tuna', b14: 'shrimp', b15: 'starfish', b16: 'jelly starfish', b17: 'tuna',
  s1: 'starfish', s2: 'seahorse', s3: 'crab', s4: 'swordfish', s5: 'octopus', s6: 'turtle', s7: 'jelly', s8: 'pufferfish', t1: 'starfish', t2: 'seahorse', t3: 'crab', t4: 'swordfish', t5: 'octopus', t6: 'turtle', t7: 'jelly', t8: 'pufferfish',
};
/** Animals about which people could argue: they must never swim beside the right one. */
const ARGUE = { a1: 'shrimp starfish seahorse', b1: 'shrimp starfish seahorse', a4: 'shrimp lobster seahorse', b3: 'shrimp lobster seahorse', a7: '', a12: 'crab lobster shrimp starfish', b11: 'crab lobster shrimp starfish', a14: 'sardine swordfish anchovy mackerel', b13: 'sardine swordfish anchovy mackerel', a9: 'octopus starfish turtle crab squid', b7: 'octopus starfish turtle crab squid', b17: 'turtle squid octopus', a16: 'jelly crab', a10: '', s5: 'squid', t5: 'squid', s3: 'lobster', s8: 'octopus' };
const DEEP = { pa1: 0, pa2: 0, pa3: 0, pa4: 1, pa5: 1, pa6: 1, pa7: 2, pa8: 2, pa9: 2, pb1: 0, pb2: 0, pb3: 0, pb4: 1, pb5: 1, pb6: 1, pb7: 2, pb8: 2, pb9: 2 };
/** Each food as a list of what it is, and each sentence as a question to it. */
const FOOD = { seaweed: { plant: 1 }, shrimp: { animal: 1, legs: 1, swims: 1, eyes: 1 }, fish: { animal: 1, fins: 1, swims: 1, eyes: 1 }, mussel: { animal: 1, two: 1 } };
const WANTS = {
  fa1: (f) => f.plant, fa2: (f) => f.plant, fa3: (f) => f.plant, fa4: (f) => f.legs, fa5: (f) => f.legs, fa6: (f) => f.legs, fa7: (f) => f.fins, fa8: (f) => f.fins, fa9: (f) => !f.legs && !f.two && !f.plant, fa10: (f) => f.two, fa11: (f) => f.two, fa12: (f) => !f.swims && !f.legs && !f.plant,
  fb1: (f) => f.plant, fb2: (f) => !f.eyes && !f.two, fb3: (f) => f.plant, fb4: (f) => f.legs, fb5: (f) => f.animal && !f.fins && !f.two, fb6: (f) => f.legs && !f.plant && !f.fins, fb7: (f) => f.fins, fb8: (f) => !f.plant && !f.legs && !f.two, fb9: (f) => f.fins, fb10: (f) => f.two, fb11: (f) => f.two && !f.fins && !f.legs, fb12: (f) => f.animal && !f.fins && !f.legs,
};
const STAYS = { ka1: true, ka2: true, ka3: true, ka4: true, kb1: true, kb2: true, kb3: true, kb4: true, ra1: false, ra2: false, ra3: false, ra4: false, rb1: false, rb2: false, rb3: false, rb4: false };
/** The rule of level 3 read from its words, not from its number in the list. */
function ruleSays(s, len, tag) {
  const n = /half a metre/.test(s) && !/quarter/.test(s) ? 50 : /quarter of a metre/.test(s) ? 25 : +(/(\d+) centimetres/.exec(s) || [])[1];
  if (/^Keep it if it is longer/.test(s) || /^It must be longer/.test(s) || /^Unless it is longer/.test(s)) return len > n; if (/^Set it free if it is shorter/.test(s) || /^Keep it unless it is shorter/.test(s) || /at least/.test(s) || /less than half/.test(s)) return !(len < n);
  if (/^Don't keep it if it is longer/.test(s) || /^Set it free if it is longer/.test(s) || /want it if it is over/.test(s) || /isn't more than a quarter/.test(s)) return !(len > n); if (/only if it is longer/.test(s)) return len > n && !tag; if (/yellow tag/.test(s)) return !tag; throw new Error('what does it mean? ' + s);
}
/** Which of the animals of one kind (from the longest to the shortest). */
function sizeSays(s, lens) {
  const l = [...lens].sort((a, b) => b - a); if (/neither the longest|second longest/.test(s)) return l[1]; if (/Two of the three/.test(s) || /smallest/.test(s)) return l[2]; if (/biggest/.test(s)) return l[0];
  if (/Don't take the bigger|smaller \w+( \w+)?\.$|shorter one|isn't as long/.test(s) && !/Leave/.test(s)) return l[1]; if (/bigger|Leave the smaller|the longer of/.test(s)) return l[0]; throw new Error('which one? ' + s);
}
const orders = (level, grade, times, see) => { const rnd = prng(level * 100 + grade), ids = level === 1 ? ['name', 'single', 'pair'].flatMap((k) => F.poolOf(k, grade)) : level === 2 ? F.poolOf('pair', grade) : F.RULES.filter((r) => r.g === F.bandOf(grade)).map((r) => r.id); for (let i = 0; i < times; i++) for (const id of ids) for (const keep of [true, false]) { if (keep && !F.canKeep(id)) continue; see(F.makeOrder({ level, grade, id, keep, rnd }), id); } };

test('fishing: the levels, every sentence and every fact are good English with known words', () => {
  goodLevels(F.LEVELS); assert.equal(F.LEVELS.length, 4); for (const x of [...F.PAIRS, ...F.SINGLES, ...F.PLACES, ...F.FOODS, ...F.ACTS]) { goodLine(x.en, 75); for (const m of x.mark ? [x.mark] : x.p.map((p) => p[1])) assert.ok(x.en.includes(m), `${x.id}: ${m}`); }
  assert.equal(F.FACTS.length, 54); assert.equal(new Set(F.FACTS.map((f) => f.en)).size, 54); for (const f of F.FACTS) goodLine(f.en, 70); goodLine(F.HELPER.en); assert.ok(F.HELPER.vi.length > 20);
  for (const r of F.RULES) goodLine(r.en(20), 90); for (const sp of F.IDS) { goodLine(`It is ${F.SEA[sp].a}.`); for (const s of F.SIZES) goodLine(s.en(F.nameOf(sp), F.SEA[sp].pl), 75); assert.ok(F.SEA[sp].vi && F.SEA[sp].zones.length && F.SEA[sp].eats.every((b) => F.BAITS.includes(b))); }
  const ids = [...F.PAIRS, ...F.SINGLES, ...F.PLACES, ...F.FOODS, ...F.ACTS, ...F.SIZES, ...F.RULES].map((x) => x.id); assert.equal(new Set(ids).size, ids.length);
});
test('fishing: every animal is in the album of the sea', () => { const album = new Set([...FISH, ...MONSTER_ENTRIES].map((x) => x.id)); for (const sp of F.IDS) assert.ok(album.has(sp), sp); });
test('fishing: a second reader understands every sentence as the game does', () => {
  for (const c of [...F.PAIRS, ...F.SINGLES]) assert.deepEqual(F.answersOf(c).sort(), WHO[c.id].split(' ').sort(), c.en); for (const p of F.PLACES) assert.equal(DEEP[p.id], p.z, p.en); for (const a of F.ACTS) assert.equal(STAYS[a.id], a.keep, a.en);
  for (const f of F.FOODS) assert.deepEqual(F.BAITS.filter((b) => WANTS[f.id](FOOD[b])), [f.bait], f.en); for (const r of F.RULES) for (const len of [5, 19, 20, 21, 24, 25, 26, 49, 50, 51, 90]) for (const tag of [true, false]) { const n = r.n || 20; assert.equal(ruleSays(r.en(n), len, tag), !!r.keep(len, tag, n), `${r.en(n)} ${len} ${tag}`); }
});
for (const level of LEVELS) test(`fishing: level ${level}: one right answer, and lures for whoever reads only half`, () => {
  let longest = 0; for (const grade of GRADES) orders(level, grade, level === 3 ? 12 : 4, (q, id) => {
    longest = Math.max(longest, q.text.length); assert.equal(q.animals.length, 7, q.text); for (const z of [0, 1, 2]) assert.ok([2, 3].includes(q.animals.filter((a) => a.z === z).length)); for (const a of q.animals) assert.ok(F.SEA[a.sp].zones.includes(a.z), a.sp); for (const p of q.parts) for (const m of p.marks) assert.ok(p.en.includes(m), `${p.en} ${m}`);
    const me = q.animals[q.a]; if (q.keep) assert.ok(!F.SEA[me.sp].free, `${me.sp} must go home`); const last = q.parts[q.parts.length - 1];
    if (level < 3) { const who = id.startsWith('n:') ? [id.slice(2)] : WHO[id].split(' '), argue = (ARGUE[id] || '').split(' ').filter(Boolean), is = q.animals.map((a, i) => i).filter((i) => who.includes(q.animals[i].sp)); assert.equal(STAYS[last.id], q.keep);
      const near = level === 1 ? q.animals.filter((a) => a.z === q.z) : q.animals; for (const a of near) assert.ok(!argue.includes(a.sp), `${a.sp} beside: ${q.text}`);
      if (level === 1) { const z = DEEP[q.parts[1].id]; assert.deepEqual(is.filter((i) => q.animals[i].z === z), [q.a], q.text); assert.ok(is.length > 1, 'who it is alone is not enough: ' + q.text); }
      else { assert.deepEqual(is, [q.a], q.text); assert.equal(q.bait, F.BAITS.find((b) => WANTS[q.parts[1].id](FOOD[b]))); assert.ok(F.SEA[me.sp].eats.includes(q.bait), `${me.sp} never eats ${q.bait}`); for (const [clue] of F.coreOf(id).p) assert.ok(q.animals.filter((a) => F.fits(a.sp, clue) === 1).length > 1, `${clue} alone gives it away: ${q.text}`); assert.ok(q.animals.some((a, i) => i !== q.a && F.takes(q, i, q.bait)), 'somebody else likes this food, too'); }
    } else { const kind = q.animals.filter((a) => a.sp === me.sp), len = sizeSays(q.parts[0].en, kind.map((a) => a.len)); assert.equal(len, me.len, q.parts[0].en); assert.equal(kind.filter((a) => a.len === len).length, 1); assert.equal(ruleSays(last.en, me.len, me.tag), q.keep, `${last.en} ${me.len}`); for (const a of kind) if (a !== me) assert.ok(Math.max(a.len, me.len) / Math.min(a.len, me.len) > 1.25, 'the difference must be seen'); assert.equal(q.len, me.len); }
    goodLine(q.text, 175); for (let i = 0; i < 7; i++) if (i !== q.a) { const r = F.reason(q, i); assert.ok(q.text.includes(r.mark), `${r.mark} | ${q.text}`); goodLine(r.line, 80); assert.ok(!r.line.includes(F.nameOf(me.sp)) || q.text.includes(F.nameOf(me.sp)), 'the reason does not tell the answer'); } const w = F.whyAct(q); goodLine(w.line, 90); if (w.mark) assert.ok(q.text.includes(w.mark), `${w.mark} | ${q.text}`);
  }); assert.ok(longest <= 170, String(longest));
});

// ---------------------------------------------------------------- the board, played by made-up children
/** plan(q, g, rnd): { zone, wants(i), bait, keep } for an order; undefined: this child does nothing. */
function visit(level, grade, seed, plan, o = {}) {
  const rnd = prng(seed), mine = prng(seed + 7777), g = deepGame(rnd, { grade, level, ...o.lv }); let at = null, p = null, t = 0;
  while (!(g.over && g.endT > 7) && t < 3600) { if (g.shown || g.over || !g.q) { g.update(0.25, NONE); t += 0.25; if (g.shown && g.shown.min <= 0 && !o.slow) { g.key('Space'); } continue; }
    if (at !== g.q) { at = g.q; p = plan(g.q, g, mine); } if (!p) { g.update(1, NONE); t += 1; continue; }
    if (g.phase === 'bait') { g.update(0.2, NONE); t += 0.2; const b = p.bait(g.tried); g.key('Digit' + (F.BAITS.indexOf(b) + 1)); }
    else if (g.phase === 'sea') { const v = g.guest; if (g.zone !== p.zone) g.key(g.zone < p.zone ? 'ArrowDown' : 'ArrowUp'); else if (v && v.here && v.takes && (v.i < 0 || p.wants(v.i))) g.key('Space'); else if (v && v.here && !v.takes && v.i >= 0 && p.wants(v.i) && level === 2 && g.tried.length < 2) g.key('KeyB'); g.update(0.1, NONE); t += 0.1; }
    else if (g.phase === 'wind') { const h = g.w.T < (g.w.lo + g.w.hi) / 2 ? SPACE : NONE; g.update(0.1, h); t += 0.1; if (g.phase !== 'wind') g.update(0.05, NONE); }
    else if (g.phase === 'deck') { g.update(0.4, NONE); t += 0.4; if (o.look) o.look(g, t); g.key(p.keep(g.q) ? 'Digit1' : 'Digit2'); } else { g.update(0.1, NONE); t += 0.1; } if (o.look) o.look(g, t); }
  assert.ok(g.done(), 'the visit ends'); return { ...g.done(), t, g };
}
const pick = (a, r) => a[Math.floor(r() * a.length)], wrongBait = (q, r) => pick(F.BAITS.filter((b) => b !== q.bait), r), knows = (q) => ({ zone: q.z, wants: (i) => i === q.a, bait: () => q.bait, keep: () => q.keep });
const guessBait = (r) => (tried) => pick(F.BAITS.filter((b) => !tried.includes(b)), r), some = (q, r, ok) => { const l = q.animals.map((a, i) => i).filter(ok), i = pick(l, r); return { i, zone: q.animals[i].z, wants: (k) => k === i }; };
const CHILD = {
  still: () => undefined,
  random: (q, g, r) => ({ ...some(q, r, () => true), wants: () => true, bait: guessBait(r), keep: () => r() < 0.5 }),
  blind: (q, g, r) => { const s = some(q, r, () => true), k = r() < 0.5; return { ...s, bait: guessBait(r), keep: () => k }; },
  keeper: (q, g, r) => ({ ...some(q, r, () => true), bait: guessBait(r), keep: () => true }),
  reader: (q, g, r) => { const p = knows(q); if (r() < 0.05) return CHILD.blind(q, g, r); return p; },
};
/** Children who understand one half of an order and guess the other one. */
const HALF = {
  1: { 'not where': (q, g, r) => ({ ...some(q, r, (i) => F.answersOf(q.core).includes(q.animals[i].sp) || (q.core.sp && q.animals[i].sp === q.core.sp)), keep: () => q.keep }), 'not who': (q, g, r) => ({ ...some(q, r, (i) => q.animals[i].z === q.z), keep: () => q.keep }), 'not what then': (q, g, r) => ({ ...knows(q), keep: () => r() < 0.5 }), 'always keeps': (q) => ({ ...knows(q), keep: () => true }) },
  2: { 'not the food': (q, g, r) => ({ ...knows(q), bait: guessBait(r) }), 'one clue': (q, g, r) => { const [clue] = F.coreOf(q.id).p[r() < 0.5 ? 0 : 1]; return { ...knows(q), ...some(q, r, (i) => F.fits(q.animals[i].sp, clue) === 1) }; }, 'not what then': (q, g, r) => ({ ...knows(q), keep: () => r() < 0.5 }), 'always sets free': (q) => ({ ...knows(q), keep: () => false }) },
  3: { 'not which': (q, g, r) => { const s = some(q, r, (i) => q.animals[i].sp === q.animals[q.a].sp); return { ...s, keep: () => q.keep }; }, 'not the rule': (q, g, r) => ({ ...knows(q), keep: () => r() < 0.5 }), 'long ones stay': (q) => ({ ...knows(q), keep: () => (q.n ? q.len > q.n : true) }), 'always keeps': (q) => ({ ...knows(q), keep: () => true }) },
};
const wins = (level, plan, n, seed = 1) => { let w = 0, k = 0; for (let i = 0; i < n; i++) { const r = visit(level, GRADES[i % 2], seed + i * 31, plan); if (r.goal) w++; if (r.skill) k++; } return { win: w / n, skill: k / n }; };
for (const level of LEVELS) test(`fishing: level ${level}: who reads wins, who guesses does not`, () => {
  assert.equal(wins(level, CHILD.still, 2).win, 0); const n = VISITS, say = []; for (const [k, max] of [['random', 0.01], ['blind', 0.03], ['keeper', 0.03]]) { const r = wins(level, CHILD[k], n); say.push(`${k} ${r.win}`); assert.ok(r.win <= max + (n < 300 ? 0.01 : 0), `${k}: ${r.win}`); }
  for (const [k, plan] of Object.entries(HALF[level])) { const r = wins(level, plan, n, 5); say.push(`${k} ${r.win}`); assert.ok(r.win < 0.31, `${k}: ${r.win}`); } const r = wins(level, CHILD.reader, Math.min(n, 120)); say.push(`reader ${r.win} star ${r.skill}`); assert.ok(r.win > 0.95, `reader: ${r.win}`); assert.ok(r.skill > 0.8, `star: ${r.skill}`); if (process.env.SHOW) console.log(level, say.join(' | '));
});
test('fishing: the skill star needs a plan', () => {
  // level 1: tries the depths one after the other; level 2: guesses the food, then changes it; level 3: opens the order again
  const down = visit(1, 6, 3, (q, g) => { let z = 0; return { get zone() { if (g.zone === z && z !== q.z && g.guest) z++; return z; }, wants: (i) => i === q.a, keep: () => q.keep }; }); assert.ok(down.goal && !down.skill, 'going down step by step is no plan'); const food = visit(2, 6, 4, (q, g, r) => ({ ...knows(q), bait: (tried) => (tried.length ? q.bait : wrongBait(q, r)) })); assert.ok(food.goal && !food.skill && food.clean, 'the second food still catches it');
  const peek = visit(3, 6, 5, (q) => ({ ...knows(q), keep: () => q.keep }), { look: (g) => { if (g.folded) g.key('KeyR') || g.hear(); } }); assert.ok(peek.goal && !peek.skill); const helped = visit(1, 6, 6, knows, { lv: { helper: true } }); assert.ok(helped.goal && helped.helper && !helped.skill); const own = visit(3, 8, 7, knows); assert.ok(own.skill && own.clean);
});
test('fishing: the result fits the save, the album and the notebook', () => {
  const r = visit(1, 6, 11, knows); assert.equal(r.id, 'fishing'); assert.equal(r.score, 7); assert.equal(r.right, 7); assert.equal(r.asked, 7); assert.ok(!('fish' in r)); assert.ok(r.found.length > 2 && r.found.every((x) => F.IDS.includes(x))); assert.equal(new Set(r.keep.book).size, r.keep.book.length); assert.ok(r.keep.book.length >= 5); goodLine(r.text, 140); assert.ok(r.pts >= 100);
  const old = visit(1, 6, 12, knows, { lv: { st: { book: ['crab0', 'nothing', 'tuna1'], seen: [], miss: [] } } }); assert.ok(old.keep.book.includes('crab0') && !old.keep.book.includes('nothing')); const pr = {}; finish(pr, 'fishing', 3, 1, r); const st = lvOf(pr, 'fishing', 3); assert.deepEqual(st.book, r.keep.book); assert.ok(st.stars[0] === 3 && st.top >= 2, JSON.stringify(st)); deepGame(prng(3), { grade: 6, level: 2, st });
});
test('fishing: a wrong animal, a wrong end, a wrong food twice, and too late', () => {
  for (const level of LEVELS) for (const grade of GRADES) { let bad = 0, act = 0; const r = visit(level, grade, 20 + level, (q, g) => { const k = g.n; if (k === 1) { const i = q.animals.findIndex((a, j) => j !== q.a && a.z === q.z && F.takes(q, j, q.bait)), j = i < 0 ? q.animals.findIndex((a, m) => m !== q.a && F.takes(q, m, q.bait)) : i; return { ...knows(q), zone: q.animals[j].z, wants: (x) => x === j }; } if (k === 2) return { ...knows(q), keep: () => !q.keep }; return knows(q); }, { look: (g) => { if (g.shown && !g.shown.ok) { if (g.shown.kind === 'animal') bad++; else act++; frame(g, 1); } } }); assert.equal(r.right, 5, `level ${level}`); assert.ok(r.goal && !r.clean); assert.equal(r.miss.length, r.miss.filter((x) => typeof x === 'string').length); }
  const g = deepGame(prng(5), { grade: 6, level: 2 }); run(g, 0.6); g.key('Digit' + (F.BAITS.indexOf(F.BAITS.find((b) => b !== g.q.bait)) + 1)); for (let i = 0; i < 3 && g.zone !== g.q.z; i++) g.key('ArrowDown'); for (let i = 0; i < 400 && !(g.guest && g.guest.here && g.guest.i === g.q.a); i++) g.update(0.1, NONE); assert.ok(!g.guest.takes, 'it does not like that'); g.key('Space'); assert.equal(g.phase, 'sea'); g.key('KeyB'); assert.equal(g.phase, 'bait'); g.key('Digit' + (F.BAITS.indexOf(g.tried[0]) + 1)); assert.equal(g.phase, 'bait', 'the food that did not work is closed'); g.key('Digit' + (F.BAITS.findIndex((b) => b !== g.q.bait && b !== g.tried[0]) + 1)); for (let i = 0; i < 3 && g.zone !== g.q.z; i++) g.key('ArrowDown'); for (let i = 0; i < 400 && !g.shown; i++) g.update(0.1, NONE); assert.equal(g.shown.kind, 'food'); assert.ok(!g.shown.line.includes(g.q.bait)); goodLine(g.shown.line); frame(g, 2);
  const late = deepGame(prng(6), { grade: 8, level: 1 }); for (let i = 0; i < 400 && !late.shown; i++) late.update(1, NONE); assert.equal(late.shown.kind, 'late'); assert.ok(late.t > TIME + 10, 'time to read first'); goodLine(late.shown.line); frame(late, 1);
});
/** One order brought up to the moment when the right animal is at the hook. */
const ready = (level, seed, grade = 6) => { const g = deepGame(prng(seed), { grade, level }); run(g, 0.6); if (level === 2) g.key('Digit' + (F.BAITS.indexOf(g.q.bait) + 1)); for (let i = 0; i < 3 && g.zone !== g.q.z; i++) g.key('ArrowDown'); for (let i = 0; i < 900 && !(g.guest && g.guest.here && g.guest.i === g.q.a); i++) g.update(0.05, NONE); assert.ok(g.guest.takes); return g; };
test('fishing: the line: too tight and too loose both lose it, it comes back, and the green part grows', () => {
  for (const [name, held] of [['tight', SPACE], ['loose', NONE]]) { const g = ready(1, 8); g.key('Space'); assert.equal(g.phase, 'wind'); const wide = g.w.hi - g.w.lo; let s = 0; for (; s < 12 && g.phase === 'wind'; s += 0.05) g.update(0.05, held); assert.equal(g.phase, 'sea', name); assert.ok(s > 1.5 && s < 6, `${name}: ${s}`); assert.ok(g.note && g.losses === 1 && !g.shown && g.n === 0, 'the order is not lost'); frame(g, 1); for (let i = 0; i < 900 && !(g.guest && g.guest.here && g.guest.i === g.q.a); i++) g.update(0.05, NONE); g.update(0.05, NONE); g.key('Space'); assert.equal(g.phase, 'wind', 'it comes back'); assert.ok(g.w.hi - g.w.lo > wide); }
  // a slow child who presses for half a second and rests for half a second gets every animal in
  let lost = 0; for (let i = 0; i < 20; i++) { const g = ready(1 + i % 3, 40 + i); g.key('Space'); for (let k = 0; k < 600 && g.phase === 'wind'; k++) g.update(0.05, k % 20 < 10 ? SPACE : NONE); if (g.phase === 'sea') lost++; } assert.ok(lost <= 8, `a simple rhythm loses ${lost} of 20`);
});
test('fishing: keys: held Space does not run on, quick keys are not lost, left and right never decide', () => {
  const g = ready(1, 9); g.key('Space'); for (let i = 0; i < 600 && g.phase === 'wind'; i++) g.update(0.05, g.w.T < 0.55 ? SPACE : NONE); assert.equal(g.phase, 'land'); g.key(g.q.keep ? 'Digit1' : 'Digit2'); run(g, 2, 0.05); assert.ok(g.shown && g.shown.ok, 'a key during the landing counts afterwards'); assert.equal(g.n, 1); run(g, 1.5); g.update(0.1, SPACE); g.key('Space'); g.update(0.1, SPACE); g.key('Space'); g.update(0.1, SPACE); assert.equal(g.zone, -1, 'closing the card starts nothing'); assert.equal(g.phase, 'sea');
  const d = deepGame(prng(4), { grade: 6, level: 1 }); run(d, 0.6); d.key('ArrowDown'); d.key('ArrowDown'); d.key('ArrowDown'); assert.equal(d.zone, 2); d.key('ArrowDown'); assert.equal(d.zone, 2); d.key('KeyW'); assert.equal(d.zone, 1); d.key('Digit1'); assert.equal(d.zone, 0); d.key('ArrowUp'); assert.equal(d.zone, 0); for (let i = 0; i < 40; i++) d.key('Space'); assert.equal(d.phase, 'sea');
  const e = ready(1, 10); e.key('Space'); for (let i = 0; i < 600 && e.phase === 'wind'; i++) e.update(0.05, e.w.T < 0.55 ? SPACE : NONE); run(e, 2); assert.equal(e.phase, 'deck'); for (const k of ['Space', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp']) e.key(k); run(e, 0.2); assert.ok(!e.shown, 'keep or free needs its own key');
});
test('fishing: one finger is enough, with taps or with a held finger', () => {
  for (const level of LEVELS) for (const mode of ['tap', 'touch']) { const g = deepGame(prng(60 + level), { grade: 6, level }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], press = (x, y) => { if (mode === 'touch') { g.down(x, y); g.update(0.02, NONE); g.up(x, y); } g.click(x, y); }; let t = 0, on = false;
    while (!g.over && t < 1500) { const q = g.q; if (g.shown || !q) { g.update(0.2, NONE); t += 0.2; if (g.shown && g.shown.min <= 0) press(280, 300); continue; }
      if (g.phase === 'bait') { g.update(0.2, NONE); press(...mid(BOX.baits[F.BAITS.indexOf(q.bait)])); } else if (g.phase === 'sea') { if (g.zone !== q.z) press(X0 + 150, DEPTH[q.z]); else if (g.guest && g.guest.here && (g.guest.i === q.a || g.guest.i < 0)) press(...(t % 2 < 1 ? mid(pullBox(level)) : [X0 + 10, DEPTH[q.z]])); g.update(0.1, NONE); t += 0.1; }
      else if (g.phase === 'wind') { const want = g.w.T < (g.w.lo + g.w.hi) / 2; if (want && !on) { g.down(200, 300); on = true; } if (!want && on) { g.up(200, 300); g.click(200, 300); on = false; } g.update(0.05, NONE); t += 0.05; if (g.phase !== 'wind' && on) { g.up(200, 300); g.click(200, 300); on = false; } } else if (g.phase === 'deck') { g.update(0.4, NONE); press(...mid(q.keep ? BOX.keep : BOX.free)); } else { g.update(0.1, NONE); t += 0.1; } }
    assert.equal(g.right, 7, `level ${level} ${mode}`); run(g, 2); press(280, 300); g.update(0.1, NONE); assert.ok(g.done()); }
});
test('fishing: rubbish on the hook is never wrong', () => { let bag = 0; for (let s = 0; s < 6; s++) { const r = visit(1 + s % 3, 6, 200 + s, knows); assert.equal(r.right, 7); bag += r.g.cleaned; } assert.ok(bag >= 3, `cleaned ${bag}`); });
test('fishing: small promises: "it" is always the animal to catch, the first refused food is explained, no star for the extra order', () => {
  for (const x of F.SIZES) if (/bigger|smaller|too long/.test(x.en('squid', 'squid')) && !/^Catch the/.test(x.en('squid', 'squid'))) assert.match(x.en('squid', 'squid'), /Catch the other one\.$/, 'the rule after it says "it": that must be the one to catch');
  const g = deepGame(prng(5), { grade: 6, level: 2 }), said = []; run(g, 0.6); const wrong = F.BAITS.find((b) => b !== g.q.bait); g.key('Digit' + (F.BAITS.indexOf(wrong) + 1)); for (let i = 0; i < 3 && g.zone !== g.q.z; i++) g.key('ArrowDown'); for (let i = 0; i < 500; i++) { g.update(0.1, NONE); if (g.note && !said.includes(g.note)) said.push(g.note); } assert.equal(said.filter((n) => /want this food/.test(n.en)).length, 1); for (const n of said) { goodLine(n.en); assert.ok(n.vi); }
  let star = 0, extra = 0; visit(1, 6, 31, (q, h) => (h.n === 0 && !h.step.extra ? { ...knows(q), keep: () => !q.keep } : knows(q)), { look: (h) => { if (h.step && h.step.extra && h.shown && h.shown.ok) { extra++; if (h.shown.star) star++; } } }); assert.ok(extra > 0 && star === 0);
});
test('fishing: a mistake comes back once, for points only', () => { let extra = 0; const r = visit(1, 6, 31, (q, g) => (g.n === 0 && !g.step.extra ? { ...knows(q), keep: () => !q.keep } : knows(q)), { look: (g) => { if (g.step && g.step.extra) extra++; } }); assert.ok(extra > 0); assert.equal(r.right, 6); assert.equal(r.g.marks.length, 7); assert.equal(r.miss.length, 0, 'mended'); });
test('fishing: the first visit starts with a try that does not count', () => {
  for (const level of LEVELS) for (const grade of GRADES) { const g = withLevel(deepGame(prng(2), { grade, level, first: true }), 'fishing', { level, rows: F.LEVELS, st: {}, first: true }); frame(g, 0); g.update(0.5, NONE); frame(g, 0.5); assert.ok(g.card.open); g.down(300, 300); g.key('Enter'); assert.ok(!g.card.open); run(g, 0.6); assert.ok(g.step.trial); const q = g.q; goodLine(q.text, 100); assert.equal(q.animals.length, 7); if (level === 2) g.key('Digit' + (F.BAITS.indexOf(q.bait) + 1)); g.key('Digit' + (q.z + 1)); for (let i = 0; i < 900 && !(g.guest && g.guest.here && g.guest.i === q.a); i++) { g.update(0.05, NONE); if (i % 20 === 0) frame(g, i / 20); } g.key('Space'); for (let i = 0; i < 600 && g.phase === 'wind'; i++) g.update(0.05, g.w.T < 0.5 ? SPACE : NONE); run(g, 2); frame(g, 3); g.key(q.keep ? 'Digit1' : 'Digit2'); run(g, 0.5); assert.ok(g.shown.ok); goodLine(g.shown.line); frame(g, 4); assert.equal(g.n, 0); assert.equal(g.pts, 0); run(g, 12); assert.ok(!g.step.trial); assert.match(g.info(), /^1\/7 · ✔ 0 · 0 điểm/); }
});
test('fishing: the pictures: readable words, no holes, a map, the cards; leaving half way harms nothing', () => {
  for (const level of LEVELS) for (const grade of GRADES) { let k = 0; const said = new Set(); const r = visit(level, grade, 80 + level, knows, { look: (g, t) => { if (k++ % 9 === 0 || g.phase === 'deck') for (const s of frame(g, t)) said.add(s); assert.ok(g.info().length < 24, g.info()); } }); run(r.g, 1); for (const s of frame(r.g, 5)) said.add(s); assert.ok([...said].some((s) => /Barney's notebook/.test(s))); for (const w of ['Pull!', 'Keep it', 'Set it free']) assert.ok(said.has(w), w); }
  const c = fakeCanvas(); MAP.scene(c.ctx, 1); for (const level of LEVELS) deepGame(prng(1), { grade: 6, level }).ideaPic(c.ctx, 1.5); assert.ok(MAP.title && MAP.look && MAP.music); const g = deepGame(prng(1), { grade: 6, level: 3 }); assert.equal(g.done(), null); g.key('Space'); g.click(100, 300); g.up(1, 1); run(g, 1); g.click(HEAR_HIT.x + 5, HEAR_HIT.y + 5); assert.equal(g.zone, -1, 'the loudspeaker is only a loudspeaker'); assert.equal(g.done(), null); g.update(60, NONE); g.update(60, NONE); g.update(60, NONE); frame(g, 100);
});

// ================================================================ level 4: Old Whiskers
/** The second reader: for which answers is each sentence true? Written down again by hand. */
const TRUE_FOR = {
  place: { u: 'wpa1 wpa2 wpb1 wpb2', r: 'wpa3 wpa4 wpb3 wpb4', s: 'wpa5 wpa6 wpb5 wpb6', rs: 'wpa7 wpa8 wpb7 wpb8', us: 'wpa9 wpa10 wpb9 wpb10', ur: 'wpa11 wpa12 wpb11 wpb12' },
  food: { w: 'wea1 wea2 web1 web2', h: 'wea3 wea4 web3 web4', f: 'wea5 wea6 web5 web6', m: 'wea7 wea8 web7 web8', fhm: 'wea9 web9', fmw: 'wea10 web10', hmw: 'wea11 web11', fhw: 'wea12 web12', mw: 'wea13 web13', fh: 'wea14 web14' },
  time: { m: 'wta1 wta2 wtb1 wtb2', a: 'wta3 wta4 wtb3 wtb4', e: 'wta5 wta6 wtb5 wtb6', n: 'wta7 wta8 wtb7 wtb8', aen: 'wta9 wtb9', emn: 'wta10 wtb10', amn: 'wta11 wtb11', aem: 'wta12 wtb12', en: 'wta13 wtb13', am: 'wta14 wtb14' },
  fear: { l: 'wxa1 wxa2 wxb1 wxb2', r: 'wxa3 wxa4 wxb3 wxb4', c: 'wxa5 wxa6 wxb5 wxb6', u: 'wxa7 wxa8 wxb7 wxb8', cru: 'wxa9 wxb9', clu: 'wxa10 wxb10', lru: 'wxa11 wxb11', clr: 'wxa12 wxb12', lr: 'wxa13 wxb13', cr: 'wxa14 wxb14', lu: 'wxa15 wxb15' },
};
const trueFor = (topic, id) => Object.entries(TRUE_FOR[topic]).find(([, l]) => l.split(' ').includes(id))[0];
/** When to pull, read from the words: P or L for each move of a list. */
const HOLD = {
  wga1: (m) => m === 'r', wga2: (m) => m !== 'j', wga3: (m) => m !== 'd', wga4: (m) => m === 'd' || m === 'r', wga5: (m) => m === 'r' || m === 's', wga6: (m) => m === 'd' || m === 'r', wga7: (m, b) => b.includes('j'), wga8: (m, b) => !b.includes('d'), wga9: (m, b) => !b.includes('s'), wga10: (m, b) => b.split('j').length > 2, wga11: (m, b) => b.split('d').length < 3,
  wgb1: (m) => m !== 'j', wgb2: (m) => m !== 'd', wgb3: (m) => m === 'r', wgb4: (m) => m === 'r' || m === 's', wgb5: (m) => m === 'r' || m === 's', wgb6: (m) => m === 'd' || m === 'r', wgb7: (m, b) => b.includes('j'), wgb8: (m, b) => !b.includes('d'), wgb9: (m, b) => b.includes('s'), wgb10: (m, b) => b.split('j').length > 2, wgb11: (m, b) => b.split('d').length < 3, wgb12: (m, b) => { const j = (b + m).indexOf('j'); return j < 0 || (b + m).indexOf('r', j) >= 0; },
};
const DO = { wna1: 'hook', wna2: 'food', wna3: 'song', wna4: 'once', wna5: 'photo', wnb1: 'hook', wnb2: 'food', wnb3: 'song', wnb4: 'once', wnb5: 'photo' };
const hunts = (grade, n, see) => { const rnd = prng(900 + grade), mix = (ids, k) => [...ids].map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, k); for (let i = 0; i < n; i++) see(F.makeHunt({ grade, rnd, fresh: mix })); };

test('fishing: level 4: every sentence is good English with known words, and the marked words are in it', () => {
  for (const t of F.TALES) { goodLine(t.en, 60); assert.ok(t.en.includes(t.mark), t.en); assert.ok(t.is.split('').every((x) => F.TOPICS[t.topic].what[x])); } for (const m of F.GOSSIP) { goodLine(m.en('Grandma'), 60); assert.ok(m.en('Ben').includes(m.mark('Ben'))); } for (const t of Object.values(F.TOPICS)) { goodLine(t.ask, 75); for (const w of Object.values(t.what)) { goodLine(w[1]); assert.ok(w[2].length > 8); } }
  for (const p of F.PORTRAITS) for (let k = 0; k < 8; k++) { const f = { long: !!(k & 1), tail: !!(k & 2), whole: !!(k & 4) }; goodLine(p.en(f), 150); goodLine(tellFish(f), 110); } for (const w of F.WISHES) { goodLine(w.en, 125); assert.ok(w.en.includes(w.mark)); assert.equal(w.do, DO[w.id]); assert.ok(!w.not.includes(w.do) && w.not.length === 2); } for (const f of F.FIGHTS) { goodLine(f.en, 95); assert.ok(f.en.includes(f.mark)); }
  for (const x of F.GIFTS) { goodLine(x.say); goodLine(x.fact); goodLine('He is a sturgeon.'); goodLine(`This is really true: ${x.fact.charAt(0).toLowerCase()}${x.fact.slice(1)}`, 130); } for (const g of ['A', 'B']) { goodLine(F.TRUE_STORY[g]); goodLine(F.DEED_WHY[g]); } for (const s of [...Object.values(HUNT_ASK), HUNT_SAY.look, HUNT_SAY.trial, ...HUNT_SAY.near, HUNT_SAY.one, ...HUNT_SAY.bye, HUNT_SAY.give, HUNT_SAY.last, ...Object.values(HUNT_SAY.deed), ...Object.keys(F.DEEDS).map((right) => tellDeed({ right }))]) goodLine(s, 80);
  const ids = [...F.TALES, ...F.GOSSIP, ...F.PORTRAITS, ...F.WISHES, ...F.FIGHTS, ...F.PAIRS, ...F.SINGLES, ...F.PLACES, ...F.FOODS, ...F.ACTS, ...F.SIZES, ...F.RULES].map((x) => x.id); assert.equal(new Set(ids).size, ids.length);
});
test('fishing: level 4: the three people leave exactly one answer, for a second reader too', () => {
  for (const t of F.TALES) assert.equal([...t.is].sort().join(''), [...trueFor(t.topic, t.id)].sort().join(''), t.en); const met = new Set();
  for (const grade of GRADES) hunts(grade, 400, (h) => {
    assert.deepEqual(h.clues.map((q) => q.topic), ['place', 'food', 'time', 'fear']); assert.equal(new Set(h.clues.flatMap((q) => q.people.map((p) => p.name))).size, 12); assert.equal(h.letter.length, 2 + 1); assert.ok(!h.letter.join(' ').includes(h.deed.en), 'the end of the letter is still wet'); if (h.clues[3].right === 'l') assert.ok('en'.includes(h.clues[2].right), 'a lamp shines when it is dark');
    for (const q of h.clues) { const claims = q.people.map((p) => (p.id.startsWith('wm') ? null : trueFor(q.topic, p.id))), who = q.people.findIndex((p) => p.id.startsWith('wm')); if (who >= 0) { const m = F.GOSSIP.find((x) => x.id === q.people[who].id), i = q.people.findIndex((p, k) => k !== who && q.people[who].en.includes(p.name)); assert.ok(i >= 0); claims[who] = m.good ? claims[i] : q.opts.filter((o) => !claims[i].includes(o)).join(''); }
      assert.deepEqual(q.opts.filter((o) => claims.filter((c) => !c.includes(o)).length === 1), [q.right], q.people.map((p) => p.en).join(' | ')); assert.ok(!claims[q.bad].includes(q.right)); goodLine(tellClue(q), 110); for (const o of q.opts) if (o !== q.right) { const y = F.whyClue(q, o, grade); assert.ok(y.who.length > 1); goodLine(y.line, 100); assert.ok(!y.line.includes(F.TOPICS[q.topic].what[q.right][0])); } q.people.forEach((p) => met.add(p.id)); }
    const l = h.look; assert.deepEqual(l.fish.map((x) => ['long', 'tail', 'whole'].filter((k) => x[k] !== l.f[k]).length).sort(), [0, 1, 1, 1]); l.fish.forEach((x, i) => { if (i !== l.right) goodLine(F.whyFish(x, l.f)); }); assert.ok(l.en.includes(l.f.tail ? 'tail' : 'head'));
    assert.deepEqual(h.fights.map((q) => q.f.no), [1, 2, 3, 4]); for (const q of h.fights) { assert.equal(q.moves.length, F.BEATS); q.moves.forEach((m, i) => { if (q.want[i] !== null) assert.equal(q.want[i], !!HOLD[q.id](m, q.moves.slice(0, i).join('')), `${q.en} ${q.moves.join('')} ${i}`); }); for (const did of [q.moves.map(() => true), q.moves.map(() => false), q.want.map((w) => !w)]) { assert.ok(!F.roundOk(q.f, q.moves, did), q.en); goodLine(F.whyFight(q, did).line, 90); } assert.ok(F.roundOk(q.f, q.moves, q.want.map((w) => w !== false))); q.moves.forEach((m, i) => { if (i) assert.notEqual(m, q.moves[i - 1]); }); met.add(q.id); }
    assert.equal(h.deed.right, DO[h.deed.id]); assert.equal(new Set(h.deed.opts).size, 4); assert.ok(h.deed.opts.includes(h.deed.right) && h.deed.opts.includes('tank')); met.add(h.deed.id); met.add(l.id);
  }); const all = [...F.TALES, ...F.GOSSIP, ...F.FIGHTS, ...F.WISHES, ...F.PORTRAITS]; assert.equal(met.size, all.length, 'every sentence is met');
});

/** A visit to Old Whiskers. mind: { clue(q, r): { cross, opt }, line(q, r), fight(q, r): (i) => pull?, deed(q, r) }; undefined: does nothing.
 *  o.think(words, r): seconds before an answer; o.late(r): seconds until the hand follows a new move. */
function hunt(grade, seed, mind, o = {}) {
  const r = prng(seed + 5151), g = deepGame(prng(seed), { grade, level: 4, ...o.lv }), press = (k) => g.key(k), wait = (s, h = NONE) => { for (let k = 0; k < s - 1e-9 && !g.done(); k += 0.1) { g.update(0.1, h); t += 0.1; if (o.look) o.look(g, t); } }; let t = 0, q = null, p = null, plan = null, lag = 0, at = -9, on = false;
  const think = (s) => (o.think ? o.think(s.split(' ').length, r) : 0.4);
  while (!g.done() && t < 4000) {
    if (g.shown) { wait(o.think ? Math.max(1.8, think(g.shown.line)) : 1.8); press('Space'); wait(0.6); continue; } if (g.over) { wait(2); press('Space'); wait(0.1); continue; } if (q !== g.q) { q = g.q; plan = null; p = mind && q && mind[q.kind]; }
    if (!mind) { g.update(1, NONE); t += 1; continue; } if (g.phase === 'haul') { wait(0.1, SPACE); continue; } if (g.phase === 'pages' && g.trusted && (!g.page || g.page === 4)) { wait(0.1); continue; } if (['letter', 'pages', 'ready'].includes(g.phase)) { wait(1.3 + think(g.phase === 'letter' ? g.letter.join(' ') : g.topText())); press('Space'); at = -9; continue; }
    if (g.phase === 'fight') { if (!plan) plan = p(q, r); if (g.f.i !== at) { at = g.f.i; lag = o.late ? o.late(r) : 0.2; } if (g.f.i >= 0 && g.f.k >= lag) on = plan(g.f.i); else if (g.f.i < 0) on = false; wait(0.1, on ? SPACE : NONE); continue; }
    if (g.phase === 'clue' && !(g.calm > 0)) { wait(think(g.closed.length ? q.people[0].en + q.people[1].en : q.people.map((x) => x.en).join(' ') + q.ask)); if (g.phase !== 'clue') continue; const a = p(q, r); if (a.cross >= 0 && g.cross !== a.cross) press('Digit' + (a.cross + 1)); let i = q.opts.indexOf(a.opt); if (g.closed.includes(i)) i = pick([0, 1, 2, 3].filter((k) => k < q.opts.length && !g.closed.includes(k)), r); for (let k = 0; k < 9 && g.sel !== i; k++) press('ArrowRight'); wait(0.3); press('Enter'); wait(0.2); continue; }
    if ((g.phase === 'line' || g.phase === 'deed') && !(g.calm > 0)) { wait(think(g.topText() + ' ' + q.en)); if (g.shown) continue; let i = p(q, r); if (g.closed.includes(i)) i = pick([0, 1, 2, 3].filter((k) => !g.closed.includes(k)), r); press('Digit' + (i + 1)); wait(0.2); continue; } wait(0.1);
  }
  assert.ok(g.done(), 'the visit ends'); return { ...g.done(), t, g };
}
const KNOW = { clue: (q) => ({ cross: q.bad, opt: q.right }), line: (q) => q.right, fight: (q) => (i) => q.want[i] !== false, deed: (q) => q.opts.indexOf(q.right) }, any = (n, r) => Math.floor(r() * n);
const WILD = { clue: (q, r) => ({ cross: any(3, r), opt: pick(q.opts, r) }), line: (q, r) => any(4, r), fight: (q, r) => { const l = q.moves.map(() => r() < 0.5); return (i) => l[i]; }, deed: (q, r) => any(4, r) };
/** Reads, but understands only every k-th thing. */
const good = (share) => Object.fromEntries(Object.keys(KNOW).map((k) => [k, (q, r) => (r() < share ? KNOW : WILD)[k](q, r)]));
const verb = (q) => { const m = Object.keys(F.MOVES).find((x) => F.MOVES[x].some((w) => q.en.includes(w)) || (x === 'j' && q.en.includes('jump'))); return (i) => q.moves[i] === m; };
const WHISKERS = {
  random: WILD, always: { ...WILD, fight: () => () => true }, never: { ...WILD, fight: () => () => false }, first: { ...WILD, clue: (q) => ({ cross: 2, opt: q.opts.find((o) => q.people[0].is.includes(o)) }), fight: verb },
  half: { clue: (q, r) => { const x = r() < 0.5; return { cross: x ? q.bad : q.people.findIndex((p) => p.is === q.right), opt: x ? q.right : q.other }; }, line: (q, r) => { const k = ['long', 'tail', 'whole'], lost = pick(k, r); return pick([0, 1, 2, 3].filter((i) => k.every((x) => x === lost || q.fish[i][x] === q.f[x])), r); }, fight: verb, deed: (q, r) => q.opts.indexOf(pick([q.right, ...F.WISHES.find((w) => w.id === q.id).not], r)) },
};
test('fishing: level 4: who reads and thinks wins, who guesses or reads half does not', () => {
  assert.equal(hunt(6, 1, null).right, 0); const n = VISITS, out = {}, limit = { random: 0.01, always: 0.01, never: 0.01, first: 0.03, half: 0.25 }; for (const [name, mind] of Object.entries(WHISKERS)) { let w = 0; for (let i = 0; i < n; i++) if (hunt(GRADES[i % 2], 3 + i * 17, mind).goal) w++; out[name] = w / n; assert.ok(w / n <= limit[name] + (n < 1000 ? 0.02 : 0), `${name}: ${w / n}`); }
  let w = 0, k = 0; const m = Math.min(n, 400); for (let i = 0; i < m; i++) { const r = hunt(GRADES[i % 2], 9 + i * 13, good(0.95)); if (r.goal) w++; if (r.skill) k++; } out.reader = w / m; assert.ok(w / m > 0.95, `reader ${w / m}`); if (process.env.VISITS) console.log(out, 'skill of the reader', k / m);
  const blindClues = { ...KNOW, clue: (q, r) => ({ cross: any(3, r), opt: q.right }) }; let s = 0; for (let i = 0; i < 60; i++) if (hunt(6, 70 + i, blindClues).skill) s++; assert.ok(s < 15, `the star for finding the wrong person: ${s} of 60 by guessing`);
});
test('fishing: level 4: a slow child who thinks before every answer and is two seconds late in the fight reaches the goal', () => {
  const n = Math.min(VISITS, 400), think = (words, r) => 2 + words * (0.42 + r() * 0.18), late = (r) => 0.6 + r() * 1.4; let w = 0, sum = 0, max = 0, min = 1e9, sum1 = 0, n1 = 0; for (let i = 0; i < n; i++) { const one = i % 4 === 0, r = hunt(GRADES[i % 2], 200 + i * 7, good(0.88), { think, late, lv: { first: one } }); if (r.goal) w++; if (one) { sum1 += r.t; n1++; assert.ok(r.t < 530, `the first visit: ${r.t}`); continue; } sum += r.t; max = Math.max(max, r.t); min = Math.min(min, r.t); }
  if (process.env.VISITS) console.log('slow child', w / n, 'minutes', (min / 60).toFixed(1), (sum / (n - n1) / 60).toFixed(1), (max / 60).toFixed(1)); assert.ok(w / n >= 0.85, String(w / n)); sum /= n - n1; if (process.env.VISITS) console.log('first visit', (sum1 / n1 / 60).toFixed(1)); assert.ok(sum1 / n1 < 445, `the first visit is not much longer: ${sum1 / n1}`); assert.ok(max < 480 && sum > 240, `${sum} ${max}`); const r = hunt(6, 5, KNOW, { late: () => 2 }); assert.equal(r.right, 10, 'two seconds late is never too late'); assert.ok(BEAT - GRACE > 1.5);
});
test('fishing: level 4: the first visit has two tries that do not count; a save with three levels opens it; the gifts are kept', () => {
  let trials = 0; const r = hunt(6, 4, { ...KNOW, clue: (q) => (q.trial ? { cross: 0, opt: 's' } : KNOW.clue(q)), fight: (q) => (q.trial ? () => false : KNOW.fight(q)) }, { lv: { first: true }, look: (g) => { if (g.q && g.q.trial && g.shown && !g.shown.told) { g.shown.told = true; trials++; assert.equal(g.n, g.q.kind === 'clue' ? 0 : 5); } } }); assert.equal(trials, 4, 'two answers to the first question, and the first fight comes back once'); assert.equal(r.right, 10); assert.ok(r.clean && r.skill);
  let fights = 0, was = null; hunt(6, 4, { ...KNOW, fight: (q) => (q.trial ? (i) => (fights > 1 ? q.want[i] : false) : KNOW.fight(q)) }, { lv: { first: true }, look: (g) => { const f = g.q && g.q.trial && g.phase === 'fight' ? g.f : null; if (f && f !== was) fights++; was = f || was; } }); assert.equal(fights, 2);
  const pr = { mini: { lv: { fishing: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [100, 90, 80], seen: ['a1'], miss: [], tries: 0, book: ['crab0'] } } } }; let st = lvOf(pr, 'fishing', 4); assert.equal(st.top, 4); assert.deepEqual(st.stars, [3, 2, 1, 0]); const have = new Set();
  for (let k = 0; k < 7; k++) { const v = hunt(6, 30 + k, KNOW, { lv: { st } }); finish(pr, 'fishing', 4, 4, v); st = lvOf(pr, 'fishing', 4); assert.deepEqual(st.book, ['crab0']); assert.equal(st.gifts.length, Math.min(6, k + 1)); st.gifts.forEach((x) => have.add(x)); } assert.equal(have.size, 6); assert.deepEqual(st.stars, [3, 2, 1, 3]);
  const bad = hunt(8, 8, WILD, { lv: { st } }); assert.ok(!bad.goal); assert.equal(bad.keep.gifts.length, 6); assert.ok(bad.miss.length > 3); const album = new Set([...FISH, ...MONSTER_ENTRIES].map((x) => x.id)); for (const v of [r, bad]) { assert.ok(v.found.length >= 3); for (const x of v.found) assert.ok(album.has(x), x); } assert.ok(!hunt(6, 6, KNOW, { lv: { helper: true } }).skill);
});
test('fishing: level 4: mistakes, waiting too long, and presses at the wrong moment', () => {
  const g = deepGame(prng(12), { grade: 6, level: 4 }); run(g, 1.2); const q = g.q; g.key('Enter'); assert.equal(g.phase, 'clue', 'nothing chosen yet'); g.key('Digit1'); assert.equal(g.cross, 0); g.key('Digit1'); assert.equal(g.cross, -1); const w = q.opts.findIndex((o) => o !== q.right); while (g.sel !== w) g.key('ArrowRight'); g.key('Enter'); run(g, 1.5); assert.ok(g.shown && !g.shown.ok); assert.equal(g.right, 0); assert.equal(g.n, 1); run(g, 2); g.key('Enter'); g.update(0.05, NONE); g.key('Enter'); run(g, 0.2); assert.equal(g.phase, 'clue'); assert.deepEqual(g.closed, [w]); run(g, 0.6);
  const v = q.opts.findIndex((o, i) => o !== q.right && i !== w); while (g.sel !== v) { g.key('ArrowRight'); assert.notEqual(g.sel, w); } g.key('Enter'); run(g, 1.5); assert.ok(g.shown.reveal); assert.equal(g.n, 1, 'one mistake counts once'); assert.match(g.shown.line, new RegExp(q.people[q.bad].name + ' is wrong')); run(g, 40); assert.notEqual(g.q, q);
  const late = deepGame(prng(13), { grade: 8, level: 4 }); let t = 0; while (!late.shown && t < 400) { late.update(0.5, NONE); t += 0.5; } assert.ok(late.shown.reveal && t > TIME + 10); let last = 0; const c = hunt(8, 77, WILD, { look: (h) => { const n = +h.info().split('/')[0]; assert.ok(n >= last && n <= 10, h.info()); last = n; } }); assert.ok(c.text.includes('Old Whiskers'));
  // a press that closes the answer never starts the next fight, and a held key does not pull before the fight has begun
  const f = deepGame(prng(14), { grade: 6, level: 4 }); let closed = 0; hunt(6, 14, KNOW, { look: (h) => { if (h.phase === 'ready' && h.phaseT < 0.5) { h.key('Space'); h.key('Enter'); closed++; assert.equal(h.phase, 'ready'); } } }); assert.ok(closed > 3); f.update(0.1, SPACE); assert.equal(f.pulling, false);
});
test('fishing: level 4: one finger is enough', () => {
  for (const grade of GRADES) { const g = deepGame(prng(90 + grade), { grade, level: 4, first: true }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], tap = (x, y) => { g.down(x, y); g.update(0.05, NONE); g.up(x, y); g.click(x, y); }; let t = 0, on = false;
    while (!g.done() && t < 900) { g.update(0.1, NONE); t += 0.1; const q = g.q; if (g.over || g.shown) { if (on) { g.up(); g.click(280, 400); on = false; } tap(280, 300); continue; } if (!q || g.phaseT < 1.4) continue;
      if (g.phase === 'clue') { if (g.cross !== q.bad) tap(...mid(BUBBLES[q.bad])); else if (q.topic === 'place' && g.sel !== q.opts.indexOf(q.right)) { tap(300, BEDS['urs'.indexOf(q.right)]); assert.equal(g.phase, 'clue', 'a tap in the sea lowers the hook, the button answers'); } else tap(...mid(boxesOf('clue', q.opts.length)[q.opts.indexOf(q.right)])); } else if (g.phase === 'line') tap(...mid(boxesOf('line', 4)[q.right])); else if (g.phase === 'deed') tap(...mid(boxesOf('deed', 4)[q.opts.indexOf(q.right)])); else if (g.phase === 'ready') tap(...mid(BIG)); else if (g.phase === 'letter') tap(...mid(KEEP)); else if (g.phase === 'pages') tap(460, 520);
      else if (g.phase === 'haul' || g.phase === 'fight') { const want = g.phase === 'haul' || (g.f && g.f.i >= 0 && q.want[g.f.i] !== false); if (want !== on) { if (want) g.down(300, 400); else { g.up(300, 400); g.click(300, 400); } on = want; } } }
    assert.equal(g.right, 10, `grade ${grade}`); assert.ok(g.done().skill); }
});
test('fishing: level 4: the pictures: readable words, no holes, the longest sentences, the end with and without his trust', () => {
  for (const grade of GRADES) for (const mind of [KNOW, WILD]) for (let k = 0; k < 3; k++) { let n = 0; const said = new Set(), r = hunt(grade, 500 + k, mind, { lv: { first: k === 0, helper: k === 1 }, look: (g, t) => { if (n++ % 6 === 0) frame(g, t).forEach((s) => said.add(s)); } }); assert.ok(said.has(r.goal ? 'He trusts you!' : r.right > 5 ? 'Nearly there!' : 'See you next time!')); assert.ok([...said].some((s) => s.includes('letter'))); }
  const g = withLevel(deepGame(prng(3), { grade: 6, level: 4, first: true }), 'fishing', { level: 4, rows: F.LEVELS, st: {}, first: true }); frame(g, 0); g.update(0.5, NONE); frame(g, 0.5);
  const long = (l, f) => [...l].sort((a, b) => f(b).length - f(a).length)[0].en; const h = deepGame(prng(5), { grade: 8, level: 4 }); run(h, 1); for (const topic of ['place', 'food', 'time', 'fear']) for (const b of 'AB') { h.q.people.forEach((p) => { p.en = long(F.TALES.filter((t) => t.topic === topic && t.g === b), (t) => t.en); p.mark = 'zz'; }); frame(h, 1); }
});
