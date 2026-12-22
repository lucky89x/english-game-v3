// Torchlight Tag (core/torch.js, ui/torch.js): node --test tests/game_torch.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/core/torch.js';
import { torchGame } from '../src/ui/torch.js';
import { PRIZES } from '../src/core/landgames.js';
import { explain } from '../src/core/explain.js';

const prng = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEED = PRIZES.torch.score;
/** A whole night at rules level: choose(clue, those who still hide, rnd) is the player. tries: the game itself compares more casts, so a careless
 *  reader does a little better here than in the game. */
function night(grade, rnd, choose, each = () => {}, tries = 1) {
  let right = 0, turns; const missed = [], seen = [], used = [];
  for (const half of [0, 1]) {
    const h = T.torchHalf(half, grade, rnd, { missed, seen, used, tries, ...(half && turns !== undefined ? { turns: 3 - turns } : {}) }); turns = h.turns; let left = h.cast; if (grade >= 8) seen.push(...h.clues.map((c) => c.scene));
    for (const c of h.clues) { each(c, left, h, half); const f = choose(c, left, rnd); if (f && f.id === c.target) right += 1; else missed.push(c.kind); const out = left.find((x) => x.id === c.target); used.push(...(out.pair || [out]).map((p) => p.name)); left = left.filter((x) => x !== out); }
  }
  return right;
}
const goodLine = (s) => {
  assert.match(s, /^["A-Z]/, s); assert.match(s, /[.!?]$/, s); assert.ok(!/undefined|null|NaN|\{|\}|  | ,|\.\./.test(s), s);
  assert.ok(!/\ba [aeiou]/i.test(s) && !/\ban [^aeiou]/i.test(s), 'a / an: ' + s); assert.ok(s.length <= 100, `${s.length} letters: ${s}`);
};

for (const grade of [6, 7, 8, 9]) test(`grade ${grade}: thousands of clues, each true of exactly one who hides, always with a trap`, () => {
  const rnd = prng(grade * 101); let n = 0; const kinds = {}, texts = new Set();
  for (let i = 0; i < 90; i++) {
    const right = night(grade, rnd, (c, left) => (i % 3 ? T.onlyOne(c, left) : left[0]), (c, left, h) => {
      n += 1; kinds[c.kind] = (kinds[c.kind] || 0) + 1; texts.add(c.text); assert.equal(h.cast.length, T.CAST); assert.equal(h.clues.length, T.HALF);
      const marks = left.map((f) => T.fits(c, f)); assert.equal(marks.filter((v) => v === true).length, 1, c.text); assert.equal(marks.filter((v) => v === null).length, 0, c.text);
      assert.equal(left[marks.indexOf(true)].id, c.target); assert.ok(T.traps(c, left).length >= 1, 'no trap: ' + c.text);
      goodLine(c.text); for (const f of left) if (f.id !== c.target) goodLine(T.wrongLine(c, f));
      const people = h.cast.flatMap((f) => f.pair || [f]); assert.equal(new Set(people.map((p) => p.name)).size, people.length); for (const p of people) assert.ok(!c.text.includes(p.name));
    });
    if (i % 3) assert.equal(right, T.CLUES);
  }
  assert.equal(n, 90 * 8); for (const k of grade >= 8 ? T.KINDS8 : T.KINDS6) assert.ok(kinds[k] > 14, `${k}: ${kinds[k]}`); assert.ok(texts.size > (grade >= 8 ? 120 : 320), String(texts.size));
});

test('grades 8-9: the hand-written pairs, their twins and the joining words', () => {
  const P = T.PAIRS8, twins = {}; assert.ok(P.length >= 120, String(P.length)); assert.equal(new Set(P.map((p) => p.text)).size, P.length);
  for (const p of P) { if (p.twin) (twins[p.twin] ||= []).push(p); assert.ok(new RegExp(`\\b${p.join}\\b`, 'i').test(p.text), p.text); if (!p.pair) assert.ok(T.SCENES[p.scene].say.a && T.SCENES[p.scene].say.b); if (['however', 'therefore', 'otherwise'].includes(p.join)) assert.ok(p.text.includes(`; ${p.join}, `), p.text); else assert.ok(p.text.includes(`, ${p.join} `), p.text); for (const sex of ['girl', 'boy']) goodLine(T.forSex(p.text, sex)); }
  for (const [k, two] of Object.entries(twins)) { assert.equal(two.length, 2, k); assert.notEqual(two[0].who, two[1].who, k); }
  const same = Object.values(twins).filter(([a, b]) => a.text.split(/[,;]/)[0] === b.text.split(/[,;]/)[0]); assert.ok(same.length >= 25, `${same.length} twins that begin with the same words`); assert.ok(P.filter((p) => p.twin).length >= P.length / 2);
  for (const [id, s] of Object.entries(T.SCENES)) for (const who of ['a', 'b']) assert.ok(s.lines.some((l) => l[0] === who), id);
  for (const j of ['so', 'but', 'however', 'therefore']) for (const who of ['a', 'b']) assert.ok(P.filter((p) => p.join === j && p.who === who).length >= 4, `${j} ${who}: one word must not always mean the same state`);
});

const night8 = (rnd, each) => night(8, rnd, (c, l) => T.onlyOne(c, l), each);
test('grades 8-9: with the end under the leaves only the joining word tells which friend is meant', () => {
  const P = T.PAIRS8, open = P.filter((p) => p.head); assert.ok(open.length >= 60, String(open.length));
  for (const p of open) {
    assert.ok(new RegExp(`[,;] ${p.join},?$`).test(p.head), p.head); assert.ok(p.text.startsWith(p.head + ' ') && p.text.length > p.head.length + 4, p.text); assert.match(p.head, T.SCENES[p.scene].about, 'the visible part must name the thing: ' + p.head);
    const start = p.head.replace(/[,;] \w+,?$/, ''), twin = open.find((o) => o !== p && o.scene === p.scene && o.who !== p.who && o.turn !== p.turn && o.head.replace(/[,;] \w+,?$/, '') === start);
    assert.ok(twin || (p.join === 'but' && /wanted|tried|almost|paintbrush/.test(p.head)) || /forgot/.test(p.head), 'no twin with the same beginning: ' + p.head); if (twin) assert.notEqual(twin.join, p.join);
  }
  // six of the eight clues of a night, three of them with a surprise: a player who always (or never) expects one cannot win
  const rnd = prng(21); let blind = 0; const N = 300; for (let i = 0; i < N; i++) { let hidden = 0, turn = 0, right = 0; night8(rnd, (c, left) => { if (!c.head) { right += 1; return; } hidden += 1; turn += c.turn ? 1 : 0; const two = left.filter((f) => f.scene === c.scene); assert.equal(two.length, 2); if (two[Math.floor(rnd() * 2)].id === c.target) right += 1; }); assert.equal(hidden, 6); assert.equal(turn, 3); assert.ok(8 - hidden + turn < NEED); if (right >= NEED) blind += 1; }
  assert.ok(blind / N < 0.45, `a reader who skips the joining word: ${blind} of ${N}`);
});

test('grades 8-9: he and she never point at an animal, and no line comes back all the time', () => {
  for (const [id, s] of Object.entries(T.SCENES)) for (const l of s.lines) { const [a, b = ''] = l[2].split(/[,;]/); if (/rabbit|squirrel|owl|bird/.test(a) && /\{he\}/.test(b)) assert.match(a, /^\{(He|His)\}/, `${id}: ${l[2]}`); assert.ok(!/^The (rabbit|squirrel|owl|birds)/.test(l[2]), l[2]); }
  const rnd = prng(33), seen = {}, N = 300; for (let i = 0; i < N; i++) night8(rnd, (c) => { const k = c.scene + c.who + c.join + c.text.length; seen[c.text] = (seen[c.text] || 0) + 1; seen[k] = seen[c.text]; }); const top = Math.max(...Object.values(seen)); assert.ok(top / N < 0.14, `one line in ${top} of ${N} nights`);
  for (const w of ['a', 'b']) for (const j of [['for'], ['or', 'otherwise']]) assert.ok(new Set(T.PAIRS8.filter((p) => p.who === w && j.includes(p.join)).map((p) => p.scene)).size >= 8, `${j} ${w}`);
});

test("grades 6-7: a child who reads over isn't, over tomorrow, or knows one fact only, misses often", () => {
  const rnd = prng(12), N = 120, won = { not: 0, time: 0, fact: 0 }, among = (list) => list[Math.floor(rnd() * list.length)];
  const only = { not: (c, l) => (c.tests?.some((t) => t.neg) ? among(l.filter((f) => T.careless(c, f, 'not'))) : T.onlyOne(c, l)), time: (c, l) => (c.lure && !c.trait ? among(l.filter((f) => T.careless(c, f, 'time'))) : T.onlyOne(c, l)), fact: (c, l) => { if (c.pair) return T.onlyOne(c, l); const t = c.tests.find((x) => x.k === 'act' && !x.neg) || c.tests.find((x) => x.k === 'plan') || c.tests[1]; return among(l.filter((f) => !f.pair && f.sex === c.sex && T.holds(f, t) !== false)); } };
  for (const who of Object.keys(only)) for (let i = 0; i < N; i++) if (night(6, rnd, only[who], (c, l) => {
    assert.ok(!/, but (he|she) isn't/.test(c.text), 'but needs a real contrast: ' + c.text); if (c.kind !== 'look') return;
    for (const t of c.tests.slice(1)) assert.ok(l.filter((f) => !f.pair && f.sex === c.sex && T.holds(f, t)).length >= 2, 'one half of the sentence is enough: ' + c.text);
  }, 4) >= NEED) won[who] += 1;
  assert.ok(won.not / N < 0.58 && won.time / N < 0.68 && won.fact / N < 0.4, JSON.stringify(won));
  // the misreading itself (isn't = is, tomorrow = now) always has a friend of its own to go to
  for (let i = 0; i < 60; i++) night(6, rnd, (c, l) => T.onlyOne(c, l), (c, l) => { if (c.tests?.some((t) => t.neg)) assert.ok(l.filter((f) => T.careless(c, f, 'not')).length >= 2, c.text); });
});

test('a friend caught by mistake always says something true about himself, never just "Not me!"', () => {
  const rnd = prng(41); for (const g of [6, 8]) for (let i = 0; i < 60; i++) night(g, rnd, (c, l) => T.onlyOne(c, l), (c, l) => { for (const f of l) if (f.id !== c.target) assert.ok(!/^Not |doing that/.test(T.wrongLine(c, f))); });
});

test('a plan for tomorrow always has a friend who does it now, and what was missed comes back', () => {
  const rnd = prng(5); let plans = 0; for (let i = 0; i < 100; i++) night(6, rnd, (c, l) => T.onlyOne(c, l), (c, left) => { if (!c.lure || c.trait) return; plans += 1; const v = c.tests.find((t) => t.k === 'plan').v; assert.ok(left.some((f) => f.sex === c.sex && f.act === v && f.id !== c.target), c.text); }); assert.ok(plans >= 300, String(plans));
  for (let i = 0; i < 60; i++) { assert.ok(T.kindsOf(1, 6, ['notAct'], rnd).includes('notAct')); assert.ok(T.kindsOf(1, 6, ['look'], rnd).includes('look')); for (const k of ['sobut', 'for', 'or', 'how']) assert.ok(T.kindsOf(1, 8, [k], rnd).includes(k)); assert.ok(T.kindsOf(1, 8, [], rnd).includes('pair')); }
});

test('without the English the prize is out of reach', () => {
  const players = { random: (c, l, r) => l[Math.floor(r() * l.length)], first: (c, l) => l[0], bubble: (c, l, r) => l.find((f) => f.plan) || l[Math.floor(r() * l.length)], pair: (c, l, r) => l.find((f) => f.pair) || l[Math.floor(r() * l.length)], 'the one with a hat': (c, l, r) => l.find((f) => f.head) || l[Math.floor(r() * l.length)] };
  for (const grade of [6, 8]) { const rnd = prng(grade * 7), won = {};
    for (let i = 0; i < 600; i++) { const got = {}; night(grade, rnd, players.random, (c, l) => { for (const [name, choose] of Object.entries(players)) if (choose(c, l, rnd)?.id === c.target) got[name] = (got[name] || 0) + 1; }); for (const name of Object.keys(got)) if (got[name] >= NEED) won[name] = (won[name] || 0) + 1; }
    for (const name of Object.keys(players)) assert.ok((won[name] || 0) < 6, `grade ${grade}, ${name}: ${won[name]} of 600`); }
  // grade 8: a player who knows the thing but always takes the friend who is using it never gets there either
  const rnd = prng(3); let best = 0; for (let i = 0; i < 500; i++) best = Math.max(best, night(8, rnd, (c, l) => l.find((f) => f.scene === c.scene && f.state === 'a'))); assert.ok(best < NEED, String(best));
});

test('every word of the clues and the answers has a meaning in the game', () => {
  assert.ok(explain('The zzqx is here.', new Map()).unknown.length, 'explain must be able to say no');
  const rnd = prng(17), lines = new Set(), strange = new Set(); for (const p of T.PAIRS8) for (const sex of ['girl', 'boy']) lines.add(T.forSex(p.text, sex));
  for (const g of [6, 8]) for (let i = 0; i < 50; i++) night(g, rnd, (c, l) => T.onlyOne(c, l), (c, l) => { lines.add(c.text); for (const f of l) if (f.id !== c.target) lines.add(T.wrongLine(c, f)); });
  for (const s of lines) for (const w of explain(s, new Map(), [...T.GIRLS, ...T.BOYS]).unknown) strange.add(w);
  assert.deepEqual([...strange].sort(), [], 'new words without a meaning');
});

test('places: eight homes in twelve places, and time enough to meet everybody', () => {
  const rnd = prng(8); for (let i = 0; i < 500; i++) { const h = T.homesFor(8, rnd); assert.equal(new Set(h).size, 8); for (const row of [0, 1, 2]) assert.ok(h.filter((x) => Math.floor(x / 4) === row).length < 4, 'a full row stands too close'); }
  assert.ok(T.OUT[0] >= 2.5 && T.IN[1] <= 1.6); assert.ok((T.BATTERY * T.LEAST + 5 + T.LATE) / (T.OUT[1] + T.IN[1]) >= 3, 'the friend must come out at least three times');
  assert.ok(T.quiet('one two three four five six seven eight nine ten.') >= 6); assert.ok(T.quiet('Hi.', 9) > 9); assert.ok(T.BATTERY + T.LATE > 6);
});

// ---------------------------------------------------------------- the real game object
const who = (g) => g.friends.find((fr) => fr.f.id === g.q.target);
/** Plays to the end; step(g, held) moves the light. Returns the result and the seconds. */
function play(g, dt, move, limit = 900) { let t = 0, r = null; while (!(r = g.done()) && t < limit) { const held = new Set(); move(g, held, t); g.update(dt, held); t += dt; assert.ok(!/undefined|NaN/.test(g.info())); } return { r, t }; }
const byPointer = (g) => { if (g.phase === 'seek' && g.pt > 1) { const fr = who(g); g.drag(fr.x, fr.y - 42); } };
const byKeys = (g, held) => { if (g.phase !== 'seek' || g.pt < 1) return; const fr = who(g), dx = fr.x - g.beam.x, dy = fr.y - 42 - g.beam.y; if (Math.abs(dx) > 12) held.add(dx > 0 ? 'ArrowRight' : 'KeyA'); if (Math.abs(dy) > 12) held.add(dy > 0 ? 'KeyS' : 'ArrowUp'); };

for (const grade of [6, 8]) for (const [name, move] of [['pointer', byPointer], ['keys', byKeys]]) test(`grade ${grade}: a full play by ${name} only finds all eight`, () => {
  for (let s = 1; s <= 4; s++) { const { r, t } = play(torchGame(prng(s * 31 + grade), grade), 1 / 60, move); assert.deepEqual([r.id, r.score, r.right, r.asked], ['torch', 8, 8, 8], `seed ${s}`); goodLine(r.text); assert.ok(t > 60 && t < 240, `${t} s`); }
});

test('the game ends and closes at 60 fps and at four pictures a second, for a player who does nothing too', () => {
  for (const dt of [1 / 60, 0.25]) for (const grade of [6, 8]) {
    const lazy = play(torchGame(prng(9 + grade), grade), dt, () => {}); assert.ok(lazy.r, 'closed'); assert.equal(lazy.r.score, 0);
    const slow = play(torchGame(prng(19 + grade), grade), dt, byPointer); assert.ok(slow.r); assert.ok(slow.r.score >= 7, `${dt}: ${slow.r.score}`);
  }
});

test('a light that stands still never answers, wherever it stands', () => {
  for (let k = 0; k < 12; k++) { const g = torchGame(prng(k + 1), k % 2 ? 8 : 6); g.drag(60 + (k % 6) * 88, 150 + (k % 4) * 78); let n = 0; while (g.n < 2 && n++ < 60 * 140) { g.drag(60 + (k % 6) * 88 + (n % 2) * 8, 150 + (k % 4) * 78); g.update(1 / 60); if (g.shown) assert.equal(g.shown.who, g.shown.right, 'somebody was caught by a still light'); } assert.equal(g.right, 0); }
});

test('the first full ring decides: a wrong friend gives no point, says why, and the right one shows up', () => {
  for (const grade of [6, 8]) for (let s = 1; s < 4; s++) {
    const g = torchGame(prng(s * 5), grade); let told = 0, last = null; const { r } = play(g, 1 / 60, (x) => { if (x.phase === 'seek' && x.pt > 1) { const fr = x.friends.find((f) => f.f.id !== x.q.target); x.drag(fr.x, fr.y - 42); } if (x.shown && x.shown !== last) { last = x.shown; told += 1; goodLine(x.line); assert.equal(x.shown.right.f.id, x.q.target); } });
    assert.equal(r.score, 0); assert.equal(told, 8);
  }
});

test('one press never acts twice, and lifting a finger after a chase skips nothing', () => {
  const g = torchGame(prng(4), 6); let t = 0; while (!g.shown && t++ < 60 * 200) { byPointer(g); g.update(1 / 60); } const n = g.n;
  for (let i = 0; i < 6; i++) { g.key('Space'); g.click(200, 200); } assert.equal(g.n, n); assert.ok(g.shown, 'the answer stays for its shortest time'); g.shown.t += 4; while (g.shown.min > 0) g.update(1 / 60);      // as when the voice is still reading
  g.down(200, 300); for (let i = 0; i < 9; i++) g.drag(200 + i * 9, 300); g.up(272, 300); g.click(272, 300); g.update(1 / 60); assert.equal(g.n, n); assert.ok(g.shown, 'a drag is not a press');
  g.key('Space'); g.key('Space'); g.click(200, 200); g.update(1 / 60); g.update(1 / 60); assert.equal(g.n, n + 1); g.key('Space'); g.click(200, 200); for (let i = 0; i < 30; i++) g.update(1 / 60); assert.equal(g.n, n + 1); assert.equal(g.right, 1);
});

test('the light sits above a finger and on a mouse; the battery waits for the reading; the hear button is not a target', () => {
  const g = torchGame(prng(2), 6); while (g.phase !== 'seek') g.update(1 / 60);
  g.down(300, 300); for (let i = 0; i < 60; i++) g.update(1 / 60); assert.ok(Math.abs(g.beam.y - 248) < 2); g.up(300, 300); g.drag(320, 330); for (let i = 0; i < 40; i++) g.update(1 / 60); assert.ok(Math.abs(g.beam.y - 330) < 2); g.down(320, 330); for (let i = 0; i < 30; i++) g.update(1 / 60); assert.ok(Math.abs(g.beam.y - 330) < 2); g.up(320, 330);
  const f = torchGame(prng(2), 6); while (f.phase !== 'seek') f.update(1 / 60); const q = f.quiet; assert.ok(q >= 5); for (let i = 0; i < 60 * 4; i++) f.update(1 / 60); assert.equal(f.battery, 1); const x = f.beam.x; f.down(500, 30); f.up(500, 30); f.click(500, 30); f.update(1 / 60); assert.equal(f.beam.x, x);
});

/** Runs until the first (or next) clue is on the board. */
const toClue = (g) => { while (g.phase !== 'seek') g.update(1 / 60); return g; };
const chaseTo = (g, fr, until) => { let n = 0; while (g.phase === 'seek' && !(until && until()) && n++ < 60 * 60) { g.drag(fr.x + (n % 2) * 8, fr.y - 42); g.update(1 / 60); } };

test('the first seconds: a long look in the light, and nobody runs before the child moves the light', () => {
  for (const grade of [6, 8]) for (let s = 1; s <= 12; s++) {
    const g = torchGame(prng(s * 3 + grade), grade); let lit = 0; while (g.phase !== 'seek') { g.update(1 / 60); if (g.dark < 0.1 && g.friends.every((fr) => fr.mode === 'home' && fr.out > 0.95)) lit += 1 / 60; } assert.ok(lit > 1.5, `everybody at home in the light for ${lit} s`);
    for (let i = 0; i < 60 * 12; i++) { g.update(1 / 60); assert.ok(g.friends.every((fr) => !fr.dashes && !fr.ring), 'somebody ran while the clue was read'); }
    assert.match(g.coach, /move your light|Which friend/); const fr = who(g); chaseTo(g, fr, () => fr.ring > 0.1); assert.match(g.coach, /Is this the friend/); chaseTo(g, fr, () => fr.dashes); g.update(1 / 60); assert.match(g.coach, /Follow!.*Let go!/); chaseTo(g, fr); assert.equal(g.right, 1);
    const old = g.n; while (g.n === old) g.update(1 / 60); toClue(g); for (let i = 0; i < 60 * 4; i++) { g.update(1 / 60); assert.ok(g.friends.every((x) => !x.dashes)); }
  }
});

test('a line that teaches stays long enough with the voice off, and the two friends stand apart', () => {
  for (const grade of [6, 8]) for (let s = 1; s <= 25; s++) {
    const g = toClue(torchGame(prng(s * 7 + grade), grade)), bad = g.friends.find((f) => f !== who(g) && (g.q.scene ? f.f.scene === g.q.scene : !f.f.pair)); chaseTo(g, bad); assert.ok(g.shown && !g.shown.ok); const shown = g.shown, words = g.line.split(' ').length; let t = 0, near = 999;
    while (g.shown) { g.update(1 / 60); t += 1 / 60; if (t > 1.5 && g.shown) near = Math.min(near, Math.hypot(shown.who.x - shown.right.x, shown.who.y - shown.right.y)); } assert.ok(t >= 3 + 0.45 * words, `${words} words in ${t} s`); assert.ok(near >= 115, `${near} apart`);
  }
});

test('the end that was under the leaves can be read after a right answer; Space goes on sooner', () => {
  for (let s = 1; s <= 6; s++) {
    const g = torchGame(prng(s * 23), 8); let n = 0; while (!(g.shown && g.q.head) && n++ < 60 * 200) { byPointer(g); g.update(1 / 60); } assert.ok(g.shown.ok); const q = g.q, fresh = q.text.split(' ').length - q.head.split(' ').length; let t = 0;
    while (g.shown && g.q === q) { g.update(1 / 60); t += 1 / 60; if (s > 4 && t > 2.7) g.key('Space'); } if (s > 4) assert.ok(t < 2.9, `${t}`); else assert.ok(t >= 1.3 + fresh * 0.5 && t < 7, `${fresh} new words in ${t} s: ${q.text}`);
  }
});

test('when the time is over the right friend steps out at home, stays there and stands alone', () => {
  for (const grade of [6, 8]) for (let s = 1; s <= 8; s++) {
    const g = toClue(torchGame(prng(s * 17 + grade), grade)), fr = who(g); let n = 0; while (!g.shown && n++ < 60 * 90) g.update(1 / 60); assert.ok(g.shown && g.shown.who === fr && g.shown.right === fr); const at = [fr.x, fr.y];
    for (let i = 0; i < 90; i++) g.update(1 / 60); assert.ok(g.shown); assert.deepEqual([fr.x, fr.y], at, 'the friend ran away from the ring'); for (const o of g.friends) if (o !== fr && o.out > 0.3) assert.ok(Math.hypot(o.x - fr.x, o.y - fr.y) >= 100, 'somebody stands beside the right friend');
  }
});

test('the chase can be lost, the battery is shared by a half, and a friend who got away is caught in the end', () => {
  let lost = 0, spent = 0; for (let s = 1; s <= 4; s++) {
    const g = torchGame(prng(s * 13), 6), past = []; let was = '', n = 0; while (!g.done() && n++ < 60 * 700) { g.update(1 / 60); if (g.phase !== 'seek') { past.length = 0; continue; } const fr = who(g); past.push([fr.x, fr.y - 42]); if (fr.mode === 'back' && was !== 'back') { lost += 1; assert.ok(fr.bye > 0); } was = fr.mode; if (g.pt > 6) g.drag(...past[Math.max(0, past.length - 40)]); if (g.n === 3) spent = Math.max(spent, 1 - g.battery); } assert.ok(g.done()); assert.ok(g.right >= 6, String(g.right));
  } assert.ok(lost >= 5, `${lost} chases lost by a slow hand`); assert.ok(spent > 0.2, String(spent));
  for (const n of [4, 5, 6, 7]) assert.ok(T.level(n).twist.includes('duck') && T.level(n).speed > T.level(0).speed * 1.4);
});

test('the owl gives the light back to the pointer, or to the place where the keys left it', () => {
  for (const keys of [false, true]) { const g = torchGame(prng(3), 6); while (g.n < 6) { byPointer(g); g.update(1 / 60); } toClue(g); if (keys) { for (let i = 0; i < 20; i++) g.update(1 / 60, new Set(['KeyA'])); } else { g.drag(280, 320); g.drag(280, 300); } while (!g.owl) g.update(1 / 60); const at = keys ? [g.beam.x, g.beam.y] : [280, 300]; while (g.owl) g.update(1 / 60); for (let i = 0; i < 60; i++) g.update(1 / 60); assert.ok(Math.hypot(g.beam.x - at[0], g.beam.y - at[1]) < 8, `${keys}: ${g.beam.x}, ${g.beam.y}`); }
});

test('the end: everybody at the fire, a missed sentence once more, the light that is left; Space closes it', () => {
  const g = torchGame(prng(6), 8); let first = null; while (!g.over) { if (g.phase === 'seek' && g.pt > 1) { const fr = g.n ? who(g) : g.friends.find((f) => f !== who(g)); first = first || g.q; g.drag(fr.x, fr.y - 42); } g.update(1 / 60); }
  assert.equal(g.right, 7); assert.equal(g.friends.length, 0); assert.equal(g.fire.length, 12); assert.equal(g.again.text, first.text); assert.equal(g.line, first.text); assert.ok(g.left > 0 && g.left <= 100); g.key('Space'); assert.equal(g.done(), null); for (let i = 0; i < 110; i++) g.update(1 / 60); assert.equal(g.done(), null, 'time to read the sentence'); g.key('Space'); assert.equal(g.done().score, 7);
  const ui = readFileSync(new URL('../src/ui/torch.js', import.meta.url), 'utf8'); for (const m of ui.matchAll(/\d00 (\d+)px/g)) assert.ok(+m[1] >= 15, m[0]);
});

test('help in Vietnamese names the keys and the prize; the guest game says where the prize is', () => {
  const g = torchGame(prng(1), 6); for (const k of ['WASD', 'Phím R', 'Space', '7/8']) assert.ok(g.help.includes(k), k); assert.ok(torchGame(prng(1), 8, true).help.includes('Rừng Ký Ức')); assert.equal(g.learn, 'reading');
  for (const file of ['../src/core/torch.js', '../src/ui/torch.js']) for (const [i, l] of readFileSync(new URL(file, import.meta.url), 'utf8').split(/\r?\n/).entries()) assert.ok(/^\s*\/\//.test(l) || !/\/\/.*[;{}]\s*$/.test(l.replace(/https?:\/\//g, '')), `${file}:${i + 1} code after a comment?`);
});
