// Rune Decoder with levels (core/deep/rune.js, ui/deep/rune.js): node --test tests/game_rune.test.mjs
// 1 the rows and the lines; 2 every sentence: a second reader who knows only English finds the same place, the lists of right orders are exact;
// 3 players made of rules; 4 the board with keys and with a finger; 5 side door, chalk, mistakes, leaving, helper, the older game.
// VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/rune.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { explain } from '../src/core/explain.js';
import { prng, goodLine, goodLevels, frame, run, fakeCanvas } from './deep_help.mjs';
import { deepGame, MAP } from '../src/ui/deep/rune.js';
import { AT, floorTiles, slabTiles } from '../src/ui/deep/rune_art.js';
import { runeGame } from '../src/ui/landgames.js';

const ALL = [0, 1, 2, 3, 4, 5], BAND = [6, 8], NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'], row = (i) => Math.floor(i / 3), side = (a, b) => row(a) === row(b) && Math.abs(a - b) === 1;
/** Second reader, written from the English alone: the places of the wall that a phrase like "the lever under the red urn" can mean. */
function places(s, w) {
  let m; const pick = (f) => ALL.filter(f), of = (re) => (m = re.exec(s)), COL = '(red|blue|green|yellow)';
  if (of(/^the (?:smallest|biggest) (\w+)(?: in the (top|bottom) row)?$/)) { const l = pick((i) => w[i].k === m[1] && (!m[2] || row(i) === (m[2] === 'top' ? 0 : 1))), z = l.map((i) => w[i].size), e = /smallest/.test(s) ? Math.min(...z) : Math.max(...z); return l.filter((i) => w[i].size === e); }
  if (of(/^the only (\w+) that isn't (\w+)$/)) return pick((i) => w[i].k === m[1] && w[i].col !== m[2]);
  if (of(/^(.+?) that is neither (.+) nor (.+)$/)) { const [a, x, y] = m.slice(1), bad = (q) => (q === 'sleeping' ? (i) => w[i].sleep : q === 'wearing a crown' ? (i) => !!w[i].crown : q === 'next to an urn' ? (i) => ALL.some((j) => w[j].k === 'urn' && side(i, j)) : (i) => w[i].col === q); return places(a, w).filter((i) => !bad(x)(i) && !bad(y)(i)); }
  if (of(/^(.+?) that is not next to an urn$/)) return places(m[1], w).filter((i) => !ALL.some((j) => w[j].k === 'urn' && side(i, j)));
  if (of(new RegExp(`^(.+?) between the two ${COL} urns$`))) return places(m[1], w).filter((i) => i % 3 === 1 && [i - 1, i + 1].every((j) => w[j].k === 'urn' && w[j].col === m[2]));
  if (of(/^(.+?) that is between (.+) and (.+)$/)) { const [a, x, y] = m.slice(1), X = places(x, w), Y = places(y, w); return places(a, w).filter((i) => i % 3 === 1 && (X.includes(i - 1) && Y.includes(i + 1) || X.includes(i + 1) && Y.includes(i - 1))); }
  if (of(/^(the \w+) (under|above) (.+)$/)) { const [a, r, b] = m.slice(1), B = places(b, w); return places(a, w).filter((i) => B.includes(r === 'under' ? i - 3 : i + 3)); }
  if (of(/^(the \w+) (?:that is )?next to (.+)$/)) { const [a, b] = m.slice(1), B = places(b, w); return places(a, w).filter((i) => B.some((j) => side(i, j))); }
  if (of(/^(the \w+) to the (left|right) of (.+)$/)) { const [a, r, b] = m.slice(1), B = places(b, w); return places(a, w).filter((i) => B.some((j) => side(i, j) && (r === 'left' ? i < j : i > j))); }
  if (of(/^(.+?) with a (\w+) (snake|moon|sun|fish|star) on it$/)) { const [a, c, p] = m.slice(1); return places(a, w).filter((i) => w[i].pic === p && w[i].picCol === c); }
  if (of(/^(.+?) with the (\w+) crown$/)) { const [a, c] = m.slice(1); return places(a, w).filter((i) => w[i].crown === c); } if (of(/^(.+?) (?:without a lid|whose lid is missing)$/)) return places(m[1], w).filter((i) => !w[i].lid);
  if (of(/^(.+?) (?:that has|with) a broken lock$/)) return places(m[1], w).filter((i) => w[i].lock === 'broken'); if (of(/^(.+?) with two locks$/)) return places(m[1], w).filter((i) => w[i].locks === 2); if (of(/^(.+?) which is holding something (\w+)$/)) { const [a, c] = m.slice(1); return places(a, w).filter((i) => w[i].hold && w[i].holdCol === c); }
  if (of(/^(the \w+) that is (bigger|smaller) than the (\w+) one$/)) { const [a, r, c] = m.slice(1), A = places(a, w), one = A.filter((i) => w[i].col === c); assert.equal(one.length, 1); return A.filter((i) => (r === 'bigger' ? w[i].size > w[one[0]].size : w[i].size < w[one[0]].size)); }
  if (of(/^the (?:(big|small) )?(?:(red|blue|green|yellow) )?(chest|urn|lever|wheel|torch|statue)$/)) { const [z, c, k] = m.slice(1); return pick((i) => w[i].k === k && (!z || w[i].size === (z === 'big' ? 2 : 0)) && (!c || w[i].col === c)); }
  if (of(/^the (sleeping )?(\w+)$/)) { const [z, b] = m.slice(1); return pick((i) => w[i].who === b && (!z || w[i].sleep)); } throw new Error('cannot read: ' + s);
}
/** The answer of a question: a number of the wall or the text of a plate. */
function reply(s, w) {
  let m; const of = (re) => (m = re.exec(s)), n = (f) => NUM[ALL.filter(f).length], aThing = (x) => `${/^[aeiou]/.test(x) ? 'An' : 'A'} ${x}`, one = (l) => { assert.equal(l.length, 1, `${s}: ${l}`); return l[0]; };
  if (of(/^How many (\w+)s are there\?$/)) return n((i) => w[i].who === m[1]); if (of(/^How many statues are holding an? (\w+)\?$/)) return n((i) => w[i].hold === m[1]); if (of(/^How many of the torches are not burning\?$/)) return n((i) => w[i].k === 'torch' && !w[i].lit); if (of(/chests are open\?$/)) return n((i) => w[i].open);
  if (of(/^How many locks does (.+) have\?$/)) return NUM[w[one(places(m[1], w))].locks]; if (of(/^What colour is (.+)\?$/)) { const c = w[one(places(m[1], w))].col; return c[0].toUpperCase() + c.slice(1); }
  if (of(/^(?:Who has got|Where is) the (\w+) (\w+)\?$/) || of(/^Tell me where the (\w+) (\w+) is\.$/)) return one(ALL.filter((i) => w[i].hold === m[2] && w[i].holdCol === m[1])); if (of(/^Which statue is wearing a (\w+) crown\?$/)) return one(ALL.filter((i) => w[i].crown === m[1]));
  if (of(/^Which statue is (taller|shorter) than the (\w+)\?$/)) { const z = w[one(places('the ' + m[2], w))].size; return one(ALL.filter((i) => w[i].k === 'statue' && (m[1] === 'taller' ? w[i].size > z : w[i].size < z))); } if (of(/^Whose crown is the same colour as the (\w+)'s\?$/)) { const a = one(places('the ' + m[1], w)); return one(ALL.filter((i) => i !== a && w[i].crown && w[i].crown === w[a].crown)); }
  if (of(/^Is there an? (\w+) on (.+)\?$/)) return w[one(places(m[2], w))].pic === m[1] ? 'Yes, there is.' : "No, there isn't."; if (of(/^What can you see on (.+)\?$/)) return aThing(w[one(places(m[1], w))].pic);
  if (of(/^(?:What is|Can you tell me what) (.+?)(?: is)? holding\?$/)) return aThing(w[one(places(m[1], w))].hold); throw new Error('cannot answer: ' + s);
}
/** Level 3: what the picture must show. */
const DOES = [[/carried|carry two|used to carry|carrying/, 'carry'], [/\b(?:eating|ate|eats?)\b/, 'eat'], [/feeds/, 'feed'], [/sleeping|slept|asleep/, 'sleep'], [/danced|dance/, 'dance'], [/built/, 'build'], [/bigger/, 'big'], [/read/, 'read']];
function shows(s, p) {
  const t = s.toLowerCase(), all = p.cast.map((c) => c.n), who = (x) => p.cast.find((c) => c.n === x), has = (x) => new RegExp(`\\b${x}s?\\b`).test(t), PEOPLE = ['giant', 'queen', 'baker', 'farmer', 'dragon', 'cat', 'dog', 'owl', 'rabbit', 'frog', 'snail', 'sheep'], asked = PEOPLE.filter((x) => has(x)); let m;
  if ((m = /^(?:while |since )?the (\w+) (?:was sleeping|has been asleep),? (?:since )?the (\w+) ate his (\w+)/.exec(t))) return who(m[1])?.do === 'sleep' && who(m[2])?.do === 'eat' && who(m[2]).x === m[3];
  if ((m = /the (\w+) ate all the (\w+)'s (\w+)/.exec(t))) return who(m[1])?.do === 'eat' && who(m[1]).x === m[3] && who(m[2])?.do === 'cry';
  if ((m = /too many (\w+)s in the (\w+)/.exec(t))) return p.cast[0].n === m[1] && p.cast[0].do === 'crowd' && p.set === m[2]; if ((m = /feeds \w+ three (\w+?)s?\.$/.exec(t))) return all.includes(asked[0]) && who(asked.find((x) => x !== m[1]))?.do === 'feed' && who(m[1])?.x === '3';
  if (!asked.every((x) => all.includes(x) || /carry two (?:sheep)/.test(t) && x === 'sheep')) return false; const does = DOES.find(([re]) => re.test(t)); assert.ok(does, s); const act = does[1], main = p.cast[0]; if (!main.do.startsWith(act)) return false; if (/\bthe (\w+) and the (\w+)\b/.test(t) && p.cast.length < 2) return false;
  if (act === 'carry') { const two = /two/.test(t), x = /(rock|chest|log|sheep)/.exec(t)[1]; return main.x === x && main.do === (two ? 'carry2' : 'carry') && (!/hill/.test(t) || p.set === 'hill'); } if (act === 'eat') return main.x === /(fish|cake|apple|carrot|bread|cheese)/.exec(t)[1]; if (act === 'dance') return p.cast[1]?.do === 'dance';
  if (act === 'sleep') { const q = /(tree|boat|roof)/.exec(t); return !q || p.set === q[1]; } if (act === 'big') { const q = /the (\w+) house/.exec(t); return q ? p.set === q[1] + 'house' : p.set === 'people'; } if (act === 'build') { if (/taller than the trees/.test(t)) return p.set === 'talltower'; const q = /(bridge|tower|boat)/.exec(t); return p.set === q[1] && (/three/.test(t) ? main.x === '3' : main.x === '1'); } return true;
}
/** Where the second reader puts her finger. */
function finger(q) {
  if (q.world === 'paint') { const l = ALL.filter((i) => shows(q.text, q.wall[i])); assert.equal(l.length, 1, `${q.id}: ${q.text} ${q.wall.map((x) => x.s)} -> ${l}`); return l[0]; }
  if (q.mark === '?' || q.id === 'r1') { const r = reply(q.text, q.wall); return q.plates ? q.plates.indexOf(r) : r; } const m = /^(open|pull|turn|look into|light|touch|blow out) (.+)\.$/i.exec(q.text), l = places(m[2], q.wall); assert.equal(l.length, 1, `${q.id}: ${q.text} ${q.wall.map(S.tellThing)} -> ${l}`);
  const K = { open: ['chest'], pull: ['lever'], turn: ['wheel'], 'look into': ['urn'], light: ['torch'], touch: ['statue'], 'blow out': ['torch'] }[m[1].toLowerCase()]; assert.ok(K.includes(q.wall[l[0]].k)); if (m[1] === 'Light') assert.ok(!q.wall[l[0]].lit); if (m[1] === 'Blow out') assert.ok(q.wall[l[0]].lit); return l[0];
}
const sorted = (s) => s.split(' ').sort().join(' ');

test('rune: the rows of the levels, the helper, every line the guardian can say', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 130); for (const l of [...Object.values(S.RULES)]) goodLine(l, 90); assert.equal(new Set(S.FRAMES.map((f) => f.id)).size, S.FRAMES.length);
  for (const level of [1, 2, 3]) for (const grade of BAND) { const p = S.plan(level, grade); assert.equal(p.length, S.ROOMS); assert.ok(p.every((ids) => ids.length >= 3), JSON.stringify(p)); assert.ok(S.framesOf(level, grade, 4).length >= 1); assert.equal(S.framesOf(level, grade, 0).length, 1); }
});
for (const level of [1, 2, 3]) test(`rune level ${level}: one right place, found by a second reader; the right orders are complete; every mistake has its line`, () => {
  const rnd = prng(level * 31), texts = new Set(); let long = '';
  for (const f of S.FRAMES.filter((x) => x.level === level)) for (let i = 0; i < 60; i++) {
    const q = S.makeRoom(f.id, rnd), real = q.stones.slice(0, q.need), words = sorted(S.joined(real)); texts.add(q.text); if (q.text.length > long.length) long = q.text; goodLine(q.text, 75); assert.ok(q.loose.length <= 9 && q.loose.length === q.stones.length, q.id); assert.equal(finger(q), q.a, `${q.id}: ${q.text}`);
    assert.ok(q.need >= (f.tier ? 5 : 3), q.id); for (const s of [...q.alts, ...q.near]) { assert.equal(sorted(s), words, `${q.id}: ${s}`); goodLine(S.written(q, s), 80); } assert.equal(new Set([...q.alts, ...q.near]).size, q.alts.length + q.near.length, q.id); assert.ok(q.alts.every((a) => a !== S.joined(q.loose))); assert.equal(S.joined(real), q.alts[0]);
    for (const x of q.stones) assert.deepEqual(explain(x.t).unknown, [], x.t); assert.equal(q.wall.length, 6); if (q.plates) { assert.equal(new Set(q.plates).size, 4); q.plates.forEach((p) => goodLine(/[.?]$/.test(p) ? p : p + '.')); }
    for (const [k, m] of q.tells.entries()) { if (k === q.a) assert.equal(m, ''); else assert.ok(m && q.text.toLowerCase().includes(m.toLowerCase()), `${q.id}: "${m}" in ${q.text}`); } assert.ok(q.half.length && q.half.every((h) => h.includes(q.a) && h.length > 1), q.id); if (level < 3 && q.world === 'hall') for (const h of q.half) for (const k of h) assert.ok(k < (q.plates ? 4 : 6));
    // any two stones changed: never right by chance, always an answer; a false stone gets the reason why it is false
    for (let a = 0; a < real.length; a++) for (let b = a + 1; b < real.length; b++) { const l = [...real]; [l[a], l[b]] = [l[b], l[a]]; const r = S.judge(q, l), s = S.joined(l); assert.equal(r.ok, q.alts.includes(s)); if (!r.ok) goodLine(r.line, 90); if (r.why === 'order') { const { n } = S.goodStart(q, l); assert.ok(n < q.need && q.alts.some((x) => (x + ' ').startsWith(S.joined(l.slice(0, n)) + (n ? ' ' : '')))); } }
    for (const x of q.stones.slice(q.need)) { goodLine(x.lie, 90); const l = [x, ...real.slice(1)]; assert.equal(S.judge(q, l).why, 'lie'); assert.ok(S.judge(q, [...real, x]).free); } assert.ok(S.judge(q, real.slice(1)).free);
  }
  assert.ok(texts.size > [0, 150, 75, 90][level], String(texts.size)); if (process.env.VISITS) console.log(level, texts.size, long.length, long);
});
test('rune: stones fit the floor and the wall, in every order', () => {
  const rnd = prng(8); for (const f of S.FRAMES) for (let i = 0; i < 12; i++) { const q = S.makeRoom(f.id, rnd), w = q.loose.map((x) => x.t), a = floorTiles(w); assert.ok(Math.max(...a.map((b) => b.row)) < 2, w.join('/')); for (const b of a) assert.ok(b.x >= 6 && b.x + b.w <= 554 && b.px >= 15, JSON.stringify(b));
    for (let k = 0; k < 12; k++) { const l = S.mixed(w, rnd), s = slabTiles(l, w); for (const b of s) assert.ok(b.row < 2 && b.x + b.w <= (b.row ? 540 : 474), `${l.join('/')} ${JSON.stringify(b)}`); } }
});

// ---- players: 'keys' presses the keys, 'finger' only touches the picture
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
const tap = (g, b) => { const [x, y] = mid(b); g.down(x, y); g.up(x, y); g.click(x, y); };
const STILL = (g) => { run(g, 5, 0.25); };
/** One visit. how: which player; o.hands 'keys' or 'finger'; o.lays / o.deeds: chance to do it right. */
function visit(g, how, rnd, o = {}) {
  const finger1 = o.hands === 'finger', put = (i) => (finger1 ? tap(g, g.floor[i]) : g.key('Digit' + (i + 1))), ready = () => (finger1 ? tap(g, AT.lay) : g.key('Space')), rand = (n) => Math.floor(rnd() * n); let guard = 0, secs = 0; const wait = (s) => { run(g, s, 0.1); secs += s; };
  wait(0.7); while (!g.over && guard++ < 400) {
    if (how === 'still') { STILL(g); if (guard > 60) break; continue; } if (g.shown) { wait(1); continue; } if (g.calm > 0) { wait(0.3); continue; } if (o.look) o.look(g);
    if (g.phase === 'door') { const yes = how === 'reader' || rnd() < 0.5; if (finger1) tap(g, AT.door(yes ? 0 : 1)); else g.key(yes ? 'Digit1' : 'Digit2'); wait(0.6); continue; }
    if (g.phase === 'lay') {
      if (how === 'random') { const list = S.mixed(g.q.loose.map((_, i) => i), rnd).slice(0, g.q.need); while (g.laid.length) g.key('Backspace'); list.forEach(put); ready(); wait(0.5); if (!g.shown && g.phase === 'lay') wait(0.4); continue; }
      const want = g.q.stones.slice(0, g.q.need).map((s) => g.q.loose.indexOf(s)); while (g.laid.length) { if (finger1) tap(g, g.slab[g.laid.length - 1]); else g.key('Backspace'); } want.forEach(put); if (o.pace) wait(o.pace * g.q.need); ready(); wait(0.5); continue;
    }
    if (g.phase === 'do') { const n = g.q.plates ? 4 : 6, half = g.q.half[rand(g.q.half.length)], a = how === 'reader' ? finger(g.q) : how === 'half' ? half[rand(half.length)] : rand(n); if (o.pace) wait(5); if (finger1) tap(g, g.q.plates ? AT.plate(a) : AT.niche(a)); else g.key('Digit' + (a + 1)); wait(0.3); continue; } wait(0.3);
  }
  if (how === 'still') return { goal: false, clean: false, skill: false }; run(g, 7, 0.25); assert.ok(g.over, `${how} ${g.phase}`); return { ...g.done(), secs };
}
const VISITS = +process.env.VISITS || 160, LOOSE = VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05], half: [0, 0.28] } : {};
for (const level of [1, 2, 3]) for (const grade of BAND) test(`rune level ${level}, grade ${grade}: players`, () => {
  const rates = bots((how, rnd) => visit(deepGame(rnd, { grade, level }), how, rnd), VISITS, ['random', 'blind', 'half', 'reader'], level * 10 + grade), still = bots((how, rnd) => visit(deepGame(rnd, { grade, level }), how, rnd), 3, ['still']);
  if (process.env.VISITS) console.log(level, grade, JSON.stringify(rates)); assert.deepEqual(botFaults({ ...rates, ...still }, LOOSE), []); assert.ok(rates.reader.clean > 0.99 && rates.reader.skill > 0.99, JSON.stringify(rates.reader)); assert.equal(rates.random.skill, 0);
});

// ---- the board
for (const level of [1, 2, 3]) for (const hands of ['keys', 'finger']) test(`rune level ${level}: a whole visit with ${hands}; the picture says only good things`, () => {
  for (const grade of BAND) { const g = deepGame(prng(level * 7 + grade), { grade, level, first: hands === 'keys' }); let frames = 0; frame(g, 0); const r = visit(g, 'reader', prng(2), { hands, pace: 2.2, look: (x) => { frame(x, (frames += 1) * 0.7); assert.ok(x.info().length < 24, x.info()); } }); frame(g, 90);
    assert.equal(r.score, 6); assert.equal(r.id, 'rune'); assert.ok(r.goal && r.clean && r.skill); assert.deepEqual(r.miss, []); assert.equal(r.asked, 6); assert.equal(r.pts, 6 * S.PAY.first + S.PAY.side + 3 * S.PAY.chalk); assert.equal(new Set(r.seen).size, 7); assert.ok(r.secs > 150 && r.secs < 480, String(r.secs)); if (process.env.VISITS) console.log('visit', level, grade, Math.round(r.secs), 's'); }
});
const start = (level = 1, o = {}, seed = 5) => { const g = deepGame(prng(seed), { grade: 6, level, ...o }); run(g, 0.8); return g; }, lay = (g, list) => { for (let i = 0; i < 9 && g.calm > 0; i++) run(g, 0.1); for (let i = 0; i < 12 && g.laid.length; i++) g.key('Backspace'); list.forEach((s) => g.key('Digit' + (g.q.loose.indexOf(s) + 1))); g.key('Space'); }, right = (g) => g.q.stones.slice(0, g.q.need), over = (g) => { for (let i = 0; i < 60 && g.shown; i++) run(g, 0.5); run(g, 0.7); };
test('rune: one wrong try costs ten points and the clean star, two cost the room; the missed idea comes back once', () => {
  let g = start(); lay(g, [...right(g)].reverse()); assert.ok(g.shown && !g.shown.ok && !g.shown.last); frame(g, 3); over(g); assert.equal(g.phase, 'lay'); assert.equal(g.laid.length, g.q.need, 'the stones stay'); lay(g, right(g)); run(g, 0.6); g.key('Digit' + (g.q.a + 1)); assert.equal(g.right, 1); assert.equal(g.firsts, 0); assert.equal(g.pts, 10);
  g = start(); const id = g.q.id; for (let k = 0; k < 2; k++) { lay(g, [...right(g)].reverse()); frame(g, 3); over(g); } assert.equal(g.phase, 'do'); assert.equal(S.joined(g.laid.map((i) => g.q.loose[i])), g.q.alts[0], 'the guardian mends it'); frame(g, 4); g.key('Digit' + (g.q.a + 1)); assert.equal(g.right, 0); assert.equal(g.pts, 5); assert.equal(g.n, 1); over(g);
  let extra = 0; const r = visit(g, 'reader', prng(1), { look: (x) => { if (x.step.kind === 'extra') { extra = 1; assert.equal(x.q.id, id); } } }); assert.ok(extra); assert.equal(r.score, 5); assert.ok(r.goal && !r.clean); assert.deepEqual(r.miss, [], 'mended');
});
/** A visit in which the next room is the wanted one. */
function seek(level, want) { for (let seed = 1; seed < 80; seed++) { const g = start(level, {}, seed); for (let k = 0; k < 9 && !g.over; k++) { if (g.phase === 'lay' && want(g.q)) return g; if (g.phase === 'lay') { lay(g, right(g)); run(g, 0.6); g.key('Digit' + (g.q.a + 1)); } else if (g.phase === 'door') g.key('Digit2'); over(g); } } throw new Error('not found'); }
test('rune: too few stones, too many, and good English that does not fit cost nothing', () => {
  let g = start(); lay(g, right(g).slice(1)); assert.equal(g.tries, 0); assert.ok(g.tip); g.key('Space'); assert.equal(g.tries, 0);
  g = seek(1, (q) => q.near.length); const s = g.q.near[0]; let t = s; const list = []; while (t) { const x = right(g).filter((q) => !list.includes(q) && (t === q.t || t.startsWith(q.t + ' '))).sort((a, b) => b.t.length - a.t.length)[0]; list.push(x); t = t.slice(x.t.length).trim(); } lay(g, list); assert.equal(g.tries, 0); assert.match(g.tip.line, /Good English/); frame(g, 2);
  g = seek(3, (q) => q.stones.length > q.need); const lie = g.q.stones[g.q.need]; lay(g, [...right(g), lie]); assert.equal(g.tries, 0); assert.match(g.tip.line, /stay on the floor/); lay(g, [lie, ...right(g).slice(1)]); assert.equal(g.tries, 1); assert.equal(g.shown.line, lie.lie);
});
test('rune: chalk answers three times, never for nothing; not behind the side door', () => {
  const g = start(3); g.key('KeyX'); assert.equal(g.chalk, 3, 'nothing laid'); g.key('KeyZ'); assert.equal(g.chalk, 2); assert.equal(g.q.loose[g.asked.first], g.q.stones[0]); g.key('KeyZ'); assert.equal(g.chalk, 2, 'known already'); const w = right(g); g.key('Digit' + (g.q.loose.indexOf(w[0]) + 1)); g.key('Digit' + (g.q.loose.indexOf(w[2]) + 1)); g.key('KeyX'); assert.equal(g.chalk, 1); assert.deepEqual(g.note, { good: 1, bad: true }); frame(g, 2); g.key('Backspace'); assert.equal(g.note, null); g.key('KeyX'); assert.equal(g.chalk, 0); g.key('KeyX'); g.key('KeyC'); assert.equal(g.chalk, 0); frame(g, 3);
  const h = start(1); visitTo(h, 'door'); assert.equal(h.phase, 'door'); frame(h, 2); run(h, 0.6); h.key('Digit1'); run(h, 0.6); assert.equal(h.step.kind, 'side'); h.key('KeyZ'); assert.equal(h.chalk, 3); const n = h.n; lay(h, [...right(h)].reverse()); assert.ok(h.shown.last); over(h); over(h); assert.equal(h.n, n); assert.equal(h.side, false); assert.notEqual(h.step.kind, 'side'); const r = visit(h, 'reader', prng(1)); assert.ok(r.goal && r.clean && !r.skill);
});
function visitTo(g, phase) { for (let k = 0; k < 200 && g.phase !== phase; k++) { if (g.shown || g.calm > 0) { run(g, 0.5); continue; } if (g.phase === 'lay') lay(g, right(g)); else if (g.phase === 'do') g.key('Digit' + (g.q.a + 1)); run(g, 0.5); } }
test('rune: hands: insert, take out, drag, arrows, double presses', () => {
  const g = start(1); g.key('Digit1'); g.key('Digit2'); g.key('Digit3'); assert.deepEqual(g.laid, [0, 1, 2]); g.key('Digit2'); assert.deepEqual(g.laid, [0, 2]); g.key('Digit4'); assert.deepEqual(g.laid, [0, 3, 2], 'the gap stays open'); tap(g, g.slab[0]); assert.deepEqual(g.laid, [3, 2]); tap(g, g.floor[0]); assert.deepEqual(g.laid, [0, 3, 2]);
  const [x, y] = mid(g.slab[2]); g.down(x, y); g.drag(x - 60, y); g.drag(20, y); g.up(12, y); g.click(12, y); assert.deepEqual(g.laid, [2, 0, 3], 'dragged to the front'); const [u, v] = mid(g.slab[0]); g.down(u, v); g.drag(300, 440); frame(g, 2); g.up(300, 440); g.click(300, 440); assert.deepEqual(g.laid, [0, 3], 'dragged back to the floor');
  while (g.laid.length) g.key('Backspace'); g.key('Backspace'); g.key('ArrowRight'); assert.ok(g.sel >= 0); g.key('Enter'); assert.equal(g.laid.length, 1); g.key('ArrowRight'); g.key('Enter'); assert.equal(g.laid.length, 2); for (let i = 0; i < 4; i++) g.key('ArrowUp'); assert.equal(g.row, 'slab'); frame(g, 3); g.key('ArrowLeft'); g.key('Enter'); assert.equal(g.laid.length, 1); g.key('ArrowDown'); assert.equal(g.row, 'floor');
  lay(g, right(g)); assert.equal(g.phase, 'do'); g.key('Space'); g.key('Enter'); assert.equal(g.shown, null, 'the second press does nothing'); run(g, 0.5); g.key('Enter'); assert.equal(g.shown, null, 'no place chosen yet'); g.key('ArrowDown'); g.key('Enter'); assert.ok(g.shown); const at = g.n; g.key('Digit1'); g.key('Digit2'); assert.equal(g.n, at); run(g, 3.4); for (let k = 0; k < 3; k++) g.key('Enter'); run(g, 0.3); assert.equal(g.laid.length, 0); assert.equal(g.phase, 'lay');
});
test('rune: leaving, guest, helper, the same seed, the save, the ground, the older game', () => {
  const g = start(2); assert.equal(g.done(), null); assert.match(deepGame(prng(1), { guest: true }).help, /Trò khách/); assert.match(g.title, /Rune Decoder/); assert.ok(!/Màn/.test(g.title)); assert.equal(g.look, 'tailor'); assert.equal(g.hostName, 'Iris'); assert.equal(g.learn, 'reading'); assert.equal(start(2, {}, 9).q.text, start(2, {}, 9).q.text);
  const h = start(1, { helper: true }); assert.equal(h.chalk, 5); lay(h, right(h)); frame(h, 1); const r = visit(h, 'reader', prng(1)); assert.ok(r.goal && r.clean && !r.skill && r.helper); const first = start(1, { first: true }); assert.equal(first.step.kind, 'trial'); lay(first, right(first)); run(first, 0.6); first.key('Digit' + (first.q.a + 1)); assert.equal(first.pts, 0); assert.equal(first.n, 0);
  const p = {}, a = finish(p, 'rune', 3, 1, r); assert.ok(a.goal && a.opened === 2); assert.equal(lvOf(p, 'rune', 3).stars[0], 2); const again = deepGame(prng(4), { grade: 6, level: 1, st: lvOf(p, 'rune', 3) }); run(again, 0.6); assert.ok(again.q);
  const f = fakeCanvas(); for (let i = 1; i < 4; i++) for (const t of [0, 1, 3, 5]) deepGame(prng(1), { level: i }).ideaPic(f.ctx, t); MAP.scene(f.ctx, 1, null); assert.equal(MAP.look, 'tailor'); for (const level of [1, 2, 3]) for (const grade of BAND) assert.ok(S.sample(level, grade, prng(2)).length >= 8); const old = runeGame(prng(3), 6); run(old, 0.5); frame(old, 1); assert.ok(old.q);
});
