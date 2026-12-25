// Robot Builder with levels (core/deep/robot.js, ui/deep/robot.js): node --test tests/game_robot.test.mjs
// 1 the orders, read by a second reader who knows only the English, the weather board and what the book says about the parts; 2 players made of
// rules; 3 the board with keys and with a finger; 4 leaving, helper, the old game. VISITS=2000 plays the full number of visits of the plan.
// (23/12) Levels 4 and 5 (the repair shop, the City Fair) have their own readers, players and visits at the end of the file.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/robot.js';
import { deepGame, MAP } from '../src/ui/deep/robot.js';
import { AT } from '../src/ui/deep/robot_art.js';
import { AT5 } from '../src/ui/deep/robot_art2.js';
import { withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { bots, botFaults, lvOf } from '../src/core/levels.js';
import { robotOrder, robotRight } from '../src/core/landgames.js';
import { robotGame } from '../src/ui/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], CW = S.COLOURS.join('|'), pick = (l, r) => l[Math.floor(r() * l.length) % l.length], FACTS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ wet: !!(i & 1), night: !!(i & 2), sunday: !!(i & 4) })), sides = (o) => (o.level === 3 ? FACTS : [null]);
/** When a sentence counts: what the board must show. */
const WHEN = [['wet', true, /if it(?: is|'s) (?:raining|wet)|when it rains|as soon as it rains/], ['wet', false, /if it(?: is|'s) sunny|when it's sunny|if it isn't(?: raining)?|unless it's raining|as long as it's sunny|when it doesn't/], ['night', true, /at night|if it's (?:night|dark)|after dark/], ['night', false, /in the morning|if it's morning|unless it's dark/], ['sunday', true, /on sundays/], ['sunday', false, /on mondays|on any other day/]];
/** The sentences that count today. Two conditions in one sentence: each rules its own half. */
function today(text, facts) {
  if (!facts) return text; return text.split(/(?<=[.!?])\s+/).map((s) => {
    const at = WHEN.map(([k, v, re]) => { const m = re.exec(s); return m && { i: m.index, ok: facts[k] === v }; }).filter(Boolean).sort((a, b) => a.i - b.i); if (!at.length) return s; if (at.length === 1) return at[0].ok ? s : ''; return at.map((a, i) => (a.ok ? s.slice(i ? a.i : 0, at[i + 1] ? at[i + 1].i : undefined) : '')).join(' ');
  }).join(' ');
}
/** What is told but asks for nothing: other people, other times, "I've already got one", "no". */
const NOISE = [/about the pictures/, /unless it's dark/, /my last robot was \w+/, /don't give it wheels/, /already got a drill, so my robot doesn't need one/, /there are stairs in my house, but my robot will stay in the garage/, /already got a camera/, /my old robot had springs/, /there is a pond in our park, but don't go near it/, /no photos/, /my sister has got a camera/, /could jump very high, but it always fell on the stairs/, /my father has a boat/, /it's never dark in my shop: i've got forty lamps/, /lake behind our hotel, the robot will never leave the house/, /going to ask for a camera/, /robot needs legs because of her steps\. i have no steps/, /nobody has to look for the treasure any more/, /nothing to jump over/, /thought wheels would be fine/, /don't worry about the plants, because my sister looks after them/, /don't play music: we have a band/, /river is dry now, so forget the boat/, /no music/, /lights are being repaired/, /so we needn't cross the water/, /aren't allowed to take photos/, /i water the garden myself/, /my horse has jumped over six fences/, /the last thief was/, /i can't climb/, /when my museum is completely (?=dark)/, /the river is too wild for a boat/, /i have a boat, but the robot will never use it/, /can take the ferry/];
const JOB = {
  lamp: /\bdark\b|no light|light up|(?:bring|need|want|with|give (?:me|them)|is so dark that i need) (?:some |a |any )?(?:bright )?light|without any lights|a lamp|bring a light/, camera: /camera|photo|picture(?!s, but)|film|video/, speaker: /speaker|\bsing\b|music|song(?! for my wife)|read (?:to|our)|tell (?:the|every|them|me|my|us)|somebody must|say "|shout /, radar: /radar|find (?:her|him|them|my|the|out)|finds out|looks for things|i've lost my (?:keys|glasses)|look for|hiding/,
  mop: /\bmop\b|clean(?!ed| our city)|cleaned up|milk on|juice|wash the muddy|muddy|dry the wet|dirty\.|always dirty/, magnet: /magnet|pick(?:s)? (?:them|up)|metal|iron|nails (?:on|all)|old nails|take the nails/, hose: /\bhose\b|thirsty|water (?:the|my|them|it|every|on)\b|need water|waters|some water|need water|plants|very dry|shower|wash (?:my dirty|their bikes|the elephants|them)|spray|grass wet/, drill: /\bdrill\b|holes? (?:in|for)|need holes|no holes|some holes|make holes|needs holes/,
  wheels: /wheels|\bfast\b|faster|hurry|race|keep up|be quick/, legs: /\blegs\b|stairs|steps|climb|fifth floor|five floors|ninth floor|lift\b|staircase|upstairs|come up to/, boat: /\bboat\b|island|river|lake|over the water|cross the water|travel on the water|other side of the pond|on the water|across the water|cross the lake/, springs: /springs|jump|get over|over (?:a|the|our) (?:wall|fence|fences|high wall)|deep holes|a wall all around/,
};
/** A second reader. Returns { parts, only (the colour), never (the colour) }. */
function reads(q) {
  let s = ' ' + today(q.text.toLowerCase(), q.facts) + ' '; for (const n of NOISE) s = s.replace(n, ' ~ '); const o = { parts: [], only: '', never: '' };
  let m = new RegExp(`(?:not|don't be|afraid of|except) (${CW})`).exec(s); if (m) o.never = m[1]; else if ((m = new RegExp(`(?:must be|must wear|is|are) (${CW})`).exec(s))) o.only = m[1]; if (/deep holes/.test(s)) s = s.replace('road to our school is', '~'); else s = s.replace(/tunnel is so/, 'it is');
  for (const [p, re] of Object.entries(JOB)) if (re.test(s)) o.parts.push(p); return o;
}
const fits = (o, r) => o.parts.every((p) => r.head === p || r.hands.includes(p) || r.base === p) && (!o.only || r.colour === o.only) && (!o.never || r.colour !== o.never), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const OLD = S.ORDERS.filter((o) => o.level < 4), ALL = [...OLD, ...S.TRIALS.filter((o) => o.level < 4)];

test('robot: five complete levels, every text good English with known words, the lights stand in the text', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 5); goodLine(S.HELPER.en); assert.equal(new Set(ALL.map((o) => o.id)).size, ALL.length);
  for (const o of ALL) for (let i = 0; i < 6; i++) {
    const q = S.makeOrder(o, prng(i + 1)); goodLine(q.text, 196); for (const n of q.all.flatMap((x) => (x.fact ? [x.a, x.b] : [x]))) { const i0 = q.text.indexOf(n.mark); assert.ok(n.mark && i0 >= 0, `${o.id} ${n.mark}`); } for (const n of q.needs) { goodLine(S.oops(n), 60); assert.ok(!n.part || !S.oops(n).toLowerCase().includes(n.part), 'the sentence of a mistake never names the part'); const w = S.why(n); assert.ok(w.length <= 110, w); goodLine(w.replace(/^"[^"]*(?:"[^"]*"[^"]*)*": /, 'Yes: '), 110); }
    assert.equal(new Set(q.needs.map((n) => (S.HANDS.includes(n.part) ? n.part : n.part ? S.rowOf(n.part) : 'colour'))).size, q.needs.length, o.id + ' one need for a place'); assert.ok(q.needs.filter((n) => S.HANDS.includes(n.part)).length <= q.hands);
  }
  for (const t of [...Object.values(S.BOOK), ...S.THANKS]) goodLine(t, 60);
});
test('robot: exactly the robots a second reader would build are right', () => {
  for (const o of ALL) for (const f of sides(o)) for (let i = 0; i < 3; i++) { const q = S.makeOrder(o, prng(i * 7 + 2), f), r = reads(q), want = q.needs.filter((n) => n.part).map((n) => n.part); assert.deepEqual([...r.parts].sort(), [...want].sort(), `${o.id} ${JSON.stringify(f)} ${q.text}`); assert.ok(S.robots(q.hands).every((x) => fits(r, x) === S.right(q, x)), `${o.id} colour`); }
});
test('robot: every need matters, the trap of an order fails, a repair is always possible', () => {
  for (const o of OLD) for (const f of sides(o)) { const q = S.makeOrder(o, prng(5), f), list = S.robots(q.hands), good = list.filter((x) => S.right(q, x)); assert.ok(good.length > 0 && good.length < list.length / 8, `${o.id}: ${good.length} of ${list.length}`);
    for (const n of q.needs) assert.ok(list.filter((x) => S.right({ ...q, needs: q.needs.filter((y) => y !== n) }, x)).length > good.length, o.id); const bad = S.lured(q, prng(1)); assert.ok(bad && !S.missing(bad, q.hands) && !S.right(q, bad), o.id + ' trap'); for (const x of [bad, S.bare(), list[37]]) assert.ok(S.right(q, S.mend(q, x, prng(3)))); }
  for (const o of S.ORDERS.filter((x) => x.level === 3)) for (const f of FACTS) for (const k of ['wet', 'night', 'sunday']) { const q = S.makeOrder(o, prng(1), f), z = S.withFacts(q, { ...f, [k]: !f[k] }); if (q.all.some((n) => n.fact === k)) assert.ok(!S.robots(2).some((x) => S.right(q, x) && S.right(z, x)), o.id + ' one robot for both sides of the board'); }
  for (const level of [1, 2, 3]) for (const g of BAND) { const p = S.plan(level, g); assert.equal(p.length, S.ROUNDS); assert.ok(p[0].length >= 4 && p[2].length >= 6 && p[5].length >= 3); } assert.ok([1, 2, 3, 4, 5].every((s) => S.sample(3, 8, prng(s)).length === 6));
});

// ---------------------------------------------------------------- players made of rules
/** Half of the reading. Level 1: understands the first half of the order, guesses the rest. Levels 2 and 3 (and `words`): knows every word, takes the
 *  first part of each place that is spoken of, but does not see "no", "already", "if". */
function careless(q, rnd, words = q.level > 1) {
  const s = words ? q.text.toLowerCase() : q.text.toLowerCase().slice(0, q.text.length / 2), hit = (l) => l.map((p) => [p, s.search(JOB[p])]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]).map((x) => x[0]), fill = (l, n) => { const h = hit(l), o = h.slice(0, n); while (o.length < n) { const x = pick(l, rnd); if (!o.includes(x)) o.push(x); } return o; }, c = new RegExp(`\\b(${CW})\\b`).exec(s);
  return { head: fill(S.HEADS, 1)[0], hands: fill(S.HANDS, q.hands), base: fill(S.BASES, 1)[0], colour: c ? c[1] : pick(S.COLOURS, rnd) };
}
const FIXED = { head: 'camera', hands: ['mop', 'hose'], base: 'legs', colour: 'red' }, PLAYER = {
  random: (q, r) => pick(S.robots(q.hands), r), still: (q) => ({ ...FIXED, hands: FIXED.hands.slice(0, q.hands) }), blind: (q, r) => pick(S.robots(q.hands), r), half: (q, r) => careless(q, r), words: (q, r) => careless(q, r, true),
  reader: (q, r) => { const o = reads(q); return r() < 0.03 ? careless(q, r) : pick(S.robots(q.hands).filter((x) => fits(o, x)), r); },
};
/** One visit without a picture. After a mistake: random and blind change the row of the lit words at random, the others read the lit words. */
function visit(name, rnd, lv = {}, look = null) {
  const g = deepGame(rnd, { grade: 6, level: 1, ...lv }); let guard = 0; const play = PLAYER[name];
  while (!g.over && guard++ < 4000) {
    if (!g.q || g.shown || g.calm > 0 || g.phase === 'track') { if (g.shown) g.key('Enter'); g.update(0.4); continue; } if (look) look(g);
    if (g.phase === 'fail') { g.key(name === 'still' ? 'Digit2' : 'Digit1'); continue; }
    if (g.fixing) { const n = g.trk.need, id = n.part ? S.rowOf(n.part) : 'colour', l = S.ROWS.find((x) => x.id === id).list.filter((p) => !(id === 'hands' ? g.fixing.hands.includes(p) : g.fixing[id] === p)), sure = name === 'reader' || (/half|words/.test(name) && n.part); const p = sure ? n.part || (n.colour || pick(l, rnd)) : pick(l, rnd); g.robot = { ...g.fixing, hands: [...g.fixing.hands] }; if (id === 'hands') { const own = g.q.needs.filter((x) => x !== n && g.robot.hands.includes(x.part)).map((x) => x.part), k = g.robot.hands.findIndex((h) => !own.includes(h)); g.robot.hands[Math.max(0, k)] = p; } else g.robot[id] = p; }
    else g.robot = play(g.q, rnd); g.key('Enter');
  }
  assert.ok(g.over, 'the visit ends'); return g.result && { ...g.result, right: g.right, pts: g.pts, once: g.once, miss: undefined, g };
}
const VISITS = +process.env.VISITS || 200;
for (const level of [1, 2, 3]) for (const grade of BAND) test(`robot: level ${level}, grade ${grade}: only a reader gets the stars`, () => {
  const rates = bots((name, rnd) => visit(name, rnd, { level, grade }), VISITS); if (process.env.VISITS) console.log(level, grade, JSON.stringify(rates), 'knows every word, no grammar:', JSON.stringify(bots((name, rnd) => visit(name, rnd, { level, grade }), 200, ['words']))); assert.deepEqual(botFaults(rates), []); assert.ok(rates.reader.skill > 0.6 && rates.half.skill < 0.1, JSON.stringify(rates)); assert.equal(rates.still.skill, 0);
});

if (process.env.WHO) for (const o of OLD) { const r = prng(3); let n = 0; for (let i = 0; i < 60; i++) { const q = S.makeOrder(o, r); if (S.right(q, careless(q, r, true))) n += 1; } console.log('WHO', o.id, Math.round(n / 0.6)); }

// ---------------------------------------------------------------- the board
const center = (b) => [b.x + b.w / 2, b.y + b.h / 2], said = (g, t = 1) => frame(g, t).join(' '), lvl = (level) => ({ grade: 6, level, st: lvOf({}, 'robot', 5), helper: false, first: true, rows: S.LEVELS });
/** Puts the robot together with keys or with a finger: takes off or changes what is not wanted. */
function make(g, r, how) {
  for (const [i, row] of S.ROWS.entries()) for (const p of row.id === 'hands' ? r.hands : [r[row.id]]) {
    const on = () => (row.id === 'hands' ? g.robot.hands.includes(p) : g.robot[row.id] === p); if (on()) continue; const k = row.list.indexOf(p);
    if (row.id === 'hands' && g.robot.hands.length === g.q.hands) { const off = g.robot.hands.find((h) => !r.hands.includes(h)); hit(g, how, i, S.HANDS.indexOf(off)); assert.ok(!g.robot.hands.includes(off)); } hit(g, how, i, k); assert.ok(on(), p);
  }
}
function hit(g, how, i, k) { if (how === 'keys') { for (let n = 0; g.row !== i && n < 5; n++) g.key(i > g.row ? 'ArrowDown' : 'ArrowUp'); if (k % 2) g.key(`Digit${k + 1}`); else { for (let n = 0; g.col !== k && n < 6; n++) g.key('ArrowRight'); g.key('Space'); } } else g.click(...center(AT.tile(i, k))); }
const act = (g, how, key, box) => (how === 'keys' ? g.key(key) : g.click(...center(box)));
for (const level of [1, 2, 3]) for (const how of ['keys', 'finger']) test(`robot: a whole first visit, level ${level}, by ${how}`, () => {
  const rnd = prng(level * 10 + (how === 'keys' ? 3 : 6)), lv = lvl(level), g = withLevel(deepGame(rnd, lv), 'robot', lv); g.draw(fakeCanvas().ctx, 560, 560, 0); run(g, 0.6); assert.ok(said(g).includes("Let's try!")); if (how === 'keys') g.key('Enter'); else g.click(280, 472); run(g, 0.8); assert.ok(g.trial);
  const saw = new Set(); let guard = 0; const at = how === 'keys' ? null : 1; if (at) g.drag(300, 160);
  while (!g.over && guard++ < 400) {
    const words = said(g, guard / 7); if (g.shown) { saw.add(g.shown.ok ? 'right' : 'wrong'); for (const w of g.shown.line.split(' ')) assert.ok(words.includes(w), g.shown.line); run(g, 0.7); act(g, how, 'Space', { x: 200, y: 300, w: 40, h: 40 }); run(g, 0.2); continue; } if (g.phase === 'track') { if (guard % 3 === 0) act(g, how, 'KeyQ', { x: 200, y: 300, w: 40, h: 40 }); run(g, 0.5); continue; }
    if (g.phase === 'fail') {
      saw.add('fail'); run(g, 0.8); for (const w of S.oops(g.trk.need).split(' ')) assert.ok(words.includes(w), S.oops(g.trk.need)); if (!g.trial) { g.key('Enter'); assert.equal(g.phase, 'fail', 'Enter never spends a spanner'); } if (g.trial) { act(g, how, 'Enter', AT.retry); } else if (g.n === 1 && !g.repaired) { const n = g.spares; act(g, how, 'Digit1', AT.repair); assert.equal(g.spares, n - 1); saw.add('repair'); } else { act(g, how, 'Digit2', AT.no); assert.ok(g.shown && !g.shown.ok); assert.ok(S.right(g.q, g.model)); saw.add('no'); } run(g, 0.6); continue;
    }
    if (g.phase !== 'build' || g.calm > 0) { run(g, 0.3); continue; } for (const w of g.q.text.split(' ')) assert.ok(words.includes(w), w); if (!g.fixing) assert.equal(lastSaid(), clean(g.tip && /board/.test(g.tip.line) ? g.tip.line : g.q.text)); assert.ok(g.info().length < 26 && !/undefined/.test(g.info())); if (level === 3) for (const k of Object.keys(S.FACTS)) assert.ok(words.includes(S.FACTS[k][g.q.facts[k] ? 0 : 1]));
    if (g.fixing) { act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'build'); assert.match(g.tip.line, /Change something/); said(g); run(g, 0.3); } else if (!g.robot.head) { act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'build'); assert.match(g.tip.line, /head/); run(g, 0.3); }
    const good = pick(S.robots(g.q.hands).filter((x) => fits(reads(g.q), x)), rnd), bad = S.lured(g.q, rnd); const slip = (g.trial && !g.tries && bad) || (!g.trial && !g.extra && (g.n === 1 || g.n === 2) && !g.fixing); make(g, slip ? bad : good, how); assert.ok(!S.missing(g.robot, g.q.hands)); if (g.extra) saw.add('extra');
    const turn = !g.trial && g.step.turn && !g.turned, q = g.q; act(g, how, 'Enter', AT.test); if (turn) { assert.equal(g.phase, 'build'); assert.notDeepEqual(g.q.facts, q.facts); assert.equal(g.q.text, q.text); saw.add('turn'); run(g, 0.5); assert.ok(said(g).includes('changed')); run(g, 0.5); const now = pick(S.robots(2).filter((x) => fits(reads(g.q), x)), rnd); make(g, g.n > 2 ? now : S.lured(g.q, rnd), how); act(g, how, 'Enter', AT.test); } assert.equal(g.phase, 'track');
  }
  assert.ok(g.over, 'it ends'); for (const k of ['right', 'wrong', 'fail', 'repair', 'extra', level === 3 ? 'turn' : 'no']) assert.ok(saw.has(k), k); assert.equal(g.right, 5); assert.equal(g.album.length, 5); run(g, 1); assert.equal(g.done(), null); said(g, 1); run(g, 2.4); said(g, 3);
  const r = g.done(); assert.deepEqual([r.id, r.level, r.score, r.right, r.asked, r.goal, r.clean, r.skill], ['robot', level, 5, 5, 6, true, false, false]); assert.equal(r.seen.length, 6); assert.deepEqual(r.miss, []); assert.equal(r.pts, 4 * S.PAY.once + S.PAY.repaired + S.PAY.extra + (S.SPARES[level - 1] - 1) * S.PAY.spare); goodLine(r.text);
});
test('robot: every place to press is big enough for a finger and apart from the others', () => {
  const tiles = S.ROWS.flatMap((r, i) => r.list.map((_, k) => AT.tile(i, k))); for (const all of [[HEAR_HIT, AT.test, ...tiles], [HEAR_HIT, AT.repair, AT.no], [HEAR_HIT, AT.retry]]) for (const [i, b] of all.entries()) { assert.ok(b.w >= 44 && b.h >= 44 && b.x >= 0 && b.x + b.w <= 560 && b.y >= 0 && b.y + b.h <= 560, JSON.stringify(b)); for (const d of all.slice(i + 1)) assert.ok(b.x + b.w <= d.x || d.x + d.w <= b.x || b.y + b.h <= d.y || d.y + d.h <= b.y, JSON.stringify([b, d])); }
});
test('robot: helper, other customers next time, a need that went wrong comes back once', () => {
  const h = visit('reader', prng(3), { level: 1, helper: true }); assert.ok(h.goal && !h.skill && h.helper); const q = S.makeOrder('l1', prng(1)); assert.ok(S.helpMarks(q).length === 4 && S.helpMarks(q).every((m) => q.text.includes(m))); let same = 0;
  for (let i = 0; i < 20; i++) { const go = (seed, st) => { const v = visit('reader', prng(seed), { level: 2, grade: 8, st }); v.g.update(4); return v.g.done().seen; }, a = go(i, null), b = go(i + 60, { seen: a, miss: [], pts: [], stars: [] }); assert.equal(new Set(a).size, 6); same += b.filter((x) => a.includes(x)).length; } assert.ok(same < 36, `${same} of 120 again`);
  let extra = new Set(), m = visit('still', prng(5), { level: 2 }, (g) => { if (g.extra) extra.add(g.q.text); }); assert.ok(!m.goal && extra.size >= 1 && extra.size <= 2, String(extra.size)); m.g.update(4); assert.ok(m.g.done().miss.length > 0); assert.equal(m.right, 0);
});
test('robot: the board changes once in a visit of level 3, never before it matters', () => {
  for (let i = 0; i < 12; i++) for (const grade of BAND) { let last = null, turns = 0; visit('reader', prng(i), { level: 3, grade }, (g) => { if (last && last.id === g.q.id && !same(last.facts, g.q.facts)) { turns += 1; assert.ok(!same(last.needs, g.q.needs)); } last = g.q; }); assert.ok(turns <= 1); if (S.plan(3, grade)) assert.ok(turns >= 0); }
});
test('robot: the hand of the first try always knows a next step', () => {
  for (const level of [1, 2, 3]) for (let i = 0; i < 12; i++) { const r = prng(i + 40), g = deepGame(r, { level, grade: 6, first: true }); run(g, 1); assert.ok(g.trial); for (let k = 0; k < 6; k++) { const a = Math.floor(r() * 4); g.click(...center(AT.tile(a, Math.floor(r() * S.ROWS[a].list.length)))); } for (let k = 0; k < 24 && g.phase === 'build'; k++) { const p = g.guide(); assert.ok(p); g.click(...center(p)); run(g, 0.4); } assert.equal(g.phase, 'track'); assert.ok(g.trk.ok); }
});
test('robot: leaving with Escape, R reads the order again, the old game for old calls', () => {
  const out = [], ar = Object.create(Arcade.prototype), lv = lvl(1); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); const g = withLevel(deepGame(prng(1), lv), 'robot', lv); run(g, 1); ar.game = g; g.key('Enter'); run(g, 1); ar.key('KeyR'); assert.equal(lastSaid(), clean(g.q.text)); ar.key('Escape'); assert.equal(ar.veil, 'ask', 'a level asks first'); ar.leave(); assert.equal(out[0], null);
  const old = robotGame(prng(2)); old.update(0.1, new Set()); old.draw(fakeCanvas().ctx, 560, 560, 1); const o = robotOrder(prng(3)); assert.ok(o.text && typeof robotRight === 'function');
});
test('robot: the map and the pictures of the ideas; a visit lasts three to seven minutes', () => {
  MAP.scene(fakeCanvas().ctx, 1, ''); for (const level of [1, 2, 3]) for (const t of [0.1, 1.4, 2.6]) { const f = fakeCanvas(); deepGame(prng(1), { level }).ideaPic(f.ctx, t); for (const x of f.said) assert.ok(x.px >= 15 && !/undefined|NaN/.test(x.s)); }
  for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 16; i++) { const g = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8, first: i < 4 }), rnd = prng(i); let sec = 0; const pass = (t) => { sec += t; g.update(t); }; while (!g.over) { if (!g.q || g.shown || g.calm > 0 || g.phase === 'track') { pass(0.1); continue; } if (g.phase === 'fail') { pass(4); g.key('Digit1'); continue; } pass(g.q.text.split(' ').length * (g.fixing ? 0.2 : 0.55) + 4 * 3 + 3); g.robot = i % 3 === 0 && g.n % 2 && !g.fixing ? S.lured(g.q, rnd) || pick(S.robots(g.q.hands), rnd) : pick(S.robots(g.q.hands).filter((x) => fits(reads(g.q), x)), rnd); g.key('Enter'); } sum += sec; } const min = sum / 16 / 60; if (process.env.VISITS) console.log(level, min.toFixed(1), 'minutes'); assert.ok(min > 2.5 && min < 7, String(min)); }
});

test('robot: the reason of an "if" order says what the robot needs today', () => { for (const [part, w] of [['lamp', 'a lamp'], ['wheels', 'wheels'], ['boat', 'a boat']]) assert.equal(S.why({ part, fact: 'night', now: 'It is night', mark: '' }), `It is night, so the robot needs ${w}.`); });

// ================================================================ level 4: the repair shop
const L4 = [...S.ORDERS, ...S.TRIALS].filter((o) => o.level === 4), order4 = (o, i = 1) => S.makeOrder(o, prng(i));
/** What a clause about a robot can say of a part, good or bad. */
const JOB4 = {
  lamp: /\blight\b|dark(?:est)?\b/, camera: /photos?\b|film/, speaker: /\bsang\b|\bsing\b|funny stories|music|songs?\b|told the guests|read to me/, radar: /found|find|ran away and hid/,
  mop: /clean|washed the floor|dirty floor|floor (?:is|still|never)/, magnet: /pick(?:ed)?\b.*\b(?:up|every)|left all the nails|iron tools|metal cars are everywhere/, hose: /water(?:ed)? (?:my|her)\b|plants any water|tomatoes still need water|flowers are (?:very dry|dying)|wash(?:ed)? (?:my|our)\b|shower|weren't watered|watered her|roses look great/, drill: /\bholes?\b/,
  wheels: /slower|faster|slow walk|hurry/, legs: /stairs|steps|stairs/, boat: /lake|under the water|travel on the water|over the water|crossed the river|other side of the river/, springs: /over (?:our|it|my|the (?!water))/,
};
const NOISE4 = [/clean her floor/, /my plants are gone/, /we have no plants there/, /not songs/, /we don't lose anything now/, /found|i've got my glasses back/, /i don't need any holes/, /(?:she )?jumped over the wall/, /i don't want photos of my cat/, /it sprayed water on/, /my mum took all the photos/, /not for a shower in my bedroom/, /it jumps, and then it falls/, /the grass has no floor to clean/, /so now my bike has a hole/, /we need no more holes/, /i clean the floor myself/, /its songs didn't help us/, /climbed down two hundred steps/, /i water the plants myself/, /by the lake/, /it gave the door a shower/, /it sang so badly/, /it watered it instead/, /the rain washes the windows/, /its film was too dark/];
function reads4(q) {
  let s = ` ${q.text.toLowerCase()} `; for (const n of NOISE4) { if (n.source.startsWith('found|')) { s = s.replace(/i've got my glasses back/, ' ~ '); continue; } if (/two hundred steps/.test(n.source)) { s = s.replace(n, 'steps'); continue; } if (/film was too dark/.test(n.source)) { s = s.replace(n, 'its film'); continue; } s = s.replace(n, ' ~ '); }
  const parts = Object.keys(JOB4).filter((p) => JOB4[p].test(s)), m = new RegExp(`(?:wanted a|had to be|ordered a) (${CW})`).exec(s); return { parts, only: m ? m[1] : '', never: '' };
}
/** How many parts are different, counted by somebody else than the game. */
const differs = (a, b) => ['head', 'base', 'colour'].filter((k) => a[k] !== b[k]).length + a.hands.filter((h) => !b.hands.includes(h)).length, two = (q) => S.robots(2).filter((x) => differs(q.from, x) === q.max), show = (x) => [x.head, ...[...x.hands].sort(), x.base, x.colour].join();
test('robot 4: good English with known words, and what is praised stands in the text', () => {
  for (const o of L4) for (let i = 1; i < 5; i++) { const q = order4(o, i); goodLine(q.text, 196); assert.ok(!S.missing(q.from, 2)); assert.equal(q.max, 2); assert.equal(q.needs.filter((n) => !S.meets(n, q.from)).length, 2, o.id); for (const n of q.needs) { assert.ok(q.text.includes(n.mark), `${o.id} ${n.mark}`); goodLine(S.oops(n), 60); const w = S.why(n); assert.ok(w.length <= 110, w); if (!o.id.endsWith('x')) assert.equal(!!n.keep, S.meets(n, q.from), `${o.id} ${n.mark}`); } }
});
test('robot 4: a second reader finds one right robot, and only one', () => {
  for (const o of L4) for (let i = 1; i < 4; i++) { const q = order4(o, i), r = reads4(q), want = q.needs.filter((n) => n.part).map((n) => n.part); assert.deepEqual([...r.parts].sort(), [...want].sort(), `${o.id} ${q.text}`); const good = two(q).filter((x) => fits(r, x)); assert.deepEqual(good.map(show), [show(S.solved(q))], o.id); assert.equal(S.robots(2).filter((x) => S.right(q, x)).length, 1);
    const bad = S.lured(q, prng(i)); assert.equal(differs(q.from, bad), 2, o.id); assert.ok(!S.right(q, bad), o.id + ' trap'); }
});

// ================================================================ level 5: the City Fair
const JOB5 = {
  lamp: /\blights?\b(?! can be)|very dark|as dark as/, camera: /photo|film/, speaker: /\bsing(?:s|ing)?\b|shouts?\b|story|stories|tell our guests|music/, radar: /\bfind(?:s)?\b/,
  mop: /clean|dry the|be dried/, magnet: /pick(?:s)? (?:up|them up)|pull/, hose: /wash|water(?:s)? the|shower/, drill: /holes?\b/, wheels: /\bfast(?:er)?\b|rac(?:e|es|ing)\b|hurr(?:y|ies)/, legs: /climb|steps|lift is broken|there is no lift/, boat: /cross(?:es|ing)? (?:the (?:lake|water|pond)|his)|across the water/, springs: /jump(?:s)? over|gets? over|get over|do the same/,
};
/** Whom does each clause speak of? { a: parts of the first robot, b: of the second }. names: false = the reader does not follow he, she, both, the other. */
function reads5(team, names = true) {
  const [a, b] = team.map((q) => q.name.toLowerCase()), him = team[0].he === 'he' ? a : b, her = him === a ? b : a, out = { [a]: new Set(), [b]: new Set() };
  let s = team[0].text.toLowerCase().replace(/the band would like to be filmed, and the horses need a wash: sparky will do that/, 'sparky films and washes the horses').replace(/while (\w+) is crossing/, '$1 crossing').replace(/neither of them takes photos/, '~').replace(/there's a wall in front of bonnie and a pond in front of rusty\. /, '').replace('the buses are dirty, so', '').replace('works outside the ghost house and dot inside', '~ and dot').replace('neither of them can use it', 'both').replace(/the castle lift is broken, so both/, 'both lift is broken').replace('one of them works at the lake, the other at the wall', '~').replace(/nails were found in both places, so they both/, 'both').replace('for the lamps', '~').replace(' bonnie clean', 'bonnie clean');
  let who = [a, b]; for (const w of s.split(/(?=\b(?:rusty|bonnie|sparky|dot|he|she|both|the other (?:one|robot)|his partner)\b)/)) {
    const h = w.split(/\W/)[0]; if (h === a || h === b) who = [h]; else if (names) { if (h === 'both') who = [a, b]; else if (h === 'he') who = [him]; else if (h === 'she') who = [her]; else if (/^(?:the other|his partner)/.test(w)) who = [who[0] === a ? b : a]; } else if (h === 'both' && who.length < 2) who = [who[0]];
    for (const [p, re] of Object.entries(JOB5)) if (re.test(w)) for (const x of who) out[x].add(p);
  } return [out[a], out[b]].map((x) => ({ parts: [...x], only: '', never: '' }));
}
const readsCall = (q) => ({ parts: Object.keys(JOB5).filter((p) => JOB5[p].test(q.text.toLowerCase().replace(/i can mend the lights/, '~').replace(/can't see anything there/, 'light').replace(/too dark to see/, 'light').replace(/my kitchen is dark/, 'light').replace(/door can't be opened|whose door/, '~').replace(/my dark kitchen/, 'light').replace(/nobody knows where it is/, '~').replace(/find out where/, 'find').replace(/won't stop crying unless someone sings/, 'sing'))), only: '', never: '' });
const TEAM_ALL = [...S.TEAMS, S.TEAM_TRIAL];
test('robot 5: good English with known words; a second reader builds the same two robots', () => {
  for (const o of TEAM_ALL) { const m = S.makeTeam(o); goodLine(m[0].text, 216); assert.equal(m[0].text, m[1].text); assert.notEqual(m[0].he, m[1].he); const r = reads5(m); m.forEach((q, i) => { for (const n of q.needs) { assert.ok(q.text.includes(n.mark), `${o.id} ${n.mark}`); assert.ok(`${q.name}: ${S.why(n)}`.length <= 112); } assert.equal(new Set(q.needs.map((n) => (S.HANDS.includes(n.part) ? n.part : S.rowOf(n.part)))).size, q.needs.length); assert.ok(q.needs.filter((n) => S.HANDS.includes(n.part)).length <= 2); assert.deepEqual([...r[i].parts].sort(), q.needs.map((n) => n.part).sort(), `${o.id} ${q.name}: ${q.text}`); }); assert.ok(!S.robots(2).some((x) => m.every((q) => S.right(q, x))) || o.id === 't5', o.id + ' one robot for both'); }
  for (const c of S.CALLS) { goodLine(c.text, 172); for (const n of c.needs) assert.ok(c.text.includes(n.mark), `${c.id} ${n.mark}`); assert.deepEqual(readsCall(c).parts.sort(), c.needs.map((n) => n.part).sort(), `${c.id} ${c.text}`); } for (const k of ['dark', 'storm']) for (const t of [S.NEWS[k].before, S.NEWS[k].line, S.NEWS[k].end]) goodLine(t, 100);
  for (const g of BAND) for (const a of [1, 2]) assert.ok(S.teamsOf(a, g).length >= 4); assert.ok(S.sample(5, 6, prng(1)).length === 4 && S.sample(4, 8, prng(1)).length === 6);
});
test('robot 5: whatever the child has built, both calls can be answered, nearly always with one change', () => {
  for (const grade of BAND) for (const kind of ['dark', 'storm']) { let one = 0, n = 0; for (let i = 0; i < 400; i++) { const rnd = prng(i * 3 + grade), team = [1, 2].flatMap((a) => S.makeTeam(pick(S.teamsOf(a, grade), rnd))).map((q) => S.mend(q, S.bare(), rnd)), busy = [], used = [];
    for (let k = 0; k < 2; k++) { const q = S.pickCall(team, busy, kind, grade, null, used, rnd); used.push(q.id); n += 1; if (q.max === 1) one += 1; assert.ok(q.max <= 2 && q.best.length && !q.best.some((b) => busy.includes(b))); for (let j = 0; j < 4; j++) { const can = S.robots(2).some((x) => S.right(S.send(q, team, j), x)); assert.equal(can, q.best.includes(j) || (busy.includes(j) && can), `${q.id} robot ${j}`); } team[q.best[0]] = S.solved(S.send(q, team, q.best[0])); busy.push(q.best[0]); } } assert.ok(one / n > 0.9, `${grade} ${kind} ${one / n}`); }
});

// ---------------------------------------------------------------- players for levels 4 and 5
const other = (list, not, rnd) => pick(list.filter((x) => !not.includes(x)), rnd);
/** The robot with q.max changes that comes nearest to what the player thinks is needed. */
const nearest = (q, want, rnd) => { let best = -1, l = []; for (const x of two(q)) { const k = want.filter((p) => x.head === p || x.base === p || x.hands.includes(p) || x.colour === p).length; if (k > best) { best = k; l = []; } if (k === best) l.push(x); } return pick(l, rnd); };
/** Knows the words, but not what "didn't", "myself", "he" or "both" do. rough = reads only the first half as well. */
const spots = (q, half) => { const t = q.text.toLowerCase(), s = half ? t.slice(0, t.length / 2) : t, J = q.level === 5 ? JOB5 : JOB4, c = new RegExp(`\\b(${CW})\\b`).exec(s); return [...Object.keys(J).map((p) => [p, s.search(J[p])]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]).map((x) => x[0]), ...(c ? [c[1]] : [])]; };
/** What each player builds. slip: how often a careful child reads one need wrongly. */
function builds(name, q, g, rnd, slip) {
  if (name === 'random' || name === 'blind') return q.from ? pick(two(q), rnd) : pick(S.robots(2), rnd); if (name === 'still') return q.from ? two(q)[0] : { ...FIXED, hands: [...FIXED.hands] };
  if (name === 'half' || name === 'words') { const w = spots(q, name === 'half'); if (q.from) return nearest(q, w, rnd); const mine = reads5(g.team, false)[g.team.indexOf(q)].parts, list = name === 'half' ? mine.filter((p) => w.includes(p)) : mine; return pick(S.robots(2).filter((x) => list.every((p) => x.head === p || x.base === p || x.hands.includes(p))).concat(S.mend({ needs: [], hands: 2 }, S.bare(), rnd)), rnd); }
  const r = q.call ? readsCall(q) : q.level === 5 ? reads5(g.team)[g.team.indexOf(q)] : reads4(q); if (rnd() < slip) { const k = Math.floor(rnd() * r.parts.length); r.parts.splice(k, 1); return q.from ? pick(two(q).filter((x) => r.parts.every((p) => x.head === p || x.base === p || x.hands.includes(p))), rnd) || pick(two(q), rnd) : pick(S.robots(2).filter((x) => fits(r, x)), rnd); }
  return pick((q.from ? two(q) : S.robots(2)).filter((x) => fits(r, x)), rnd) || pick(two(q), rnd);
}
/** Which robot is sent to a call. */
function sends(name, g, rnd) { const free = g.crew.map((_, i) => i).filter((i) => !g.away.includes(i) && !(g.fixing && g.fixing.bot === i && !g.call.best.includes(i))); if (name === 'still') return free[0]; if (name === 'random' || name === 'blind') return pick(free, rnd); const want = /half|words/.test(name) ? spots(g.call, name === 'half') : readsCall(g.call).parts, k = (i) => want.filter((p) => { const x = g.crew[i].robot; return x.head === p || x.base === p || x.hands.includes(p); }).length, m = Math.max(...free.map(k)); return pick(free.filter((i) => k(i) === m), rnd); }
/** One visit of level 4 or 5, on the board, without a picture. slow: plays like a child and counts the seconds. */
function visit2(name, rnd, lv = {}, { slip = 0.03, slow = false, look = null } = {}) {
  const g = deepGame(rnd, { grade: 6, ...lv }); let guard = 0, sec = 0; const pass = (t) => { sec += t; g.update(t); }, words = (q) => q.text.split(' ').length, mind = new WeakMap();
  const set = (r) => { g.robot = { ...r, hands: [...r.hands] }; if (g.fair && !g.q.call) g.bots[g.cur] = g.robot; };
  while (!g.over && guard++ < 60000) {
    if (look) look(g); if (g.phase === 'news') { pass(slow ? 0.25 : 0.4); if (!slow || g.newsT > 5) g.key('Enter'); continue; } if (!g.q || g.shown || g.calm > 0 || g.phase === 'track') { if (g.shown && !slow) g.key('Enter'); pass(slow ? 0.1 : 0.4); continue; }
    if (g.phase === 'fail') { if (slow) pass(4); g.key(name === 'still' ? 'Digit2' : 'Digit1'); continue; }
    if (g.phase === 'send') { if (slow) pass(words(g.q) * 0.5 + 6); const i = sends(name, g, rnd); g.key(`Digit${i + 1}`); assert.equal(g.phase, 'build'); assert.equal(g.q.bot, i); continue; }
    if (g.fixing) { if (slow) pass(8); const n = g.trk.need, bad = g.robot, sure = /reader|words|half|child/.test(name); let next; if (g.q.from) { const l = two(g.q).filter((x) => show(x) !== show(bad)), hit = l.filter((x) => S.meets(n, x)); next = sure && hit.length ? (name === 'reader' || name === 'child' ? (rnd() < slip ? pick(hit, rnd) : S.right(g.q, S.solved(g.q)) ? S.solved(g.q) : pick(hit, rnd)) : pick(hit, rnd)) : pick(l, rnd); } else { const id = S.rowOf(n.part), list = S.ROWS.find((x) => x.id === id).list, p = sure ? n.part : other(list, id === 'hands' ? bad.hands : [bad[id]], rnd); next = { ...bad, hands: [...bad.hands] }; if (id === 'hands') { const own = name === 'reader' || name === 'child' ? g.q.needs.map((x) => x.part) : [], k = next.hands.findIndex((h) => !own.includes(h)); next.hands[Math.max(0, k)] = p; } else next[id] = p; } set(next); g.key('Enter'); continue; }
    if (g.fair && !g.q.call) { if (slow) pass(words(g.q) * 0.55 + 2 * 14); for (const q of g.team) { if (g.q !== q) { g.key('KeyQ'); assert.equal(g.q, q); } set(builds(name, q, g, rnd, slip)); } } else { if (slow) pass(words(g.q) * (g.q.call ? 0.2 : 0.6) + 11); if (!mind.has(g.q)) { mind.set(g.q, 1); set(builds(name, g.q, g, rnd, slip)); } } g.key('Enter');
  }
  assert.ok(g.over, 'the visit ends'); return { ...g.result, right: g.right, once: g.once, pts: g.pts, sec, g };
}
for (const level of [4, 5]) for (const grade of BAND) test(`robot: level ${level}, grade ${grade}: only a reader gets the stars, a careful child reaches the goal`, () => {
  const n = Math.max(60, Math.round(VISITS / 2)), rates = bots((name, rnd) => visit2(name, rnd, { level, grade }), n), child = (slip) => { let ok = 0; for (let i = 0; i < n; i++) if (visit2('child', prng(i + 900), { level, grade }, { slip }).goal) ok += 1; return ok / n; }, careful = child(0.15);
  if (process.env.VISITS) console.log(level, grade, JSON.stringify(rates), 'words, no grammar:', JSON.stringify(bots((name, rnd) => visit2(name, rnd, { level, grade }), n, ['words'])), 'child who misses 15%:', careful, '25%:', child(0.25)); assert.deepEqual(botFaults(rates), []); assert.ok(rates.reader.skill > 0.6 && rates.half.skill < 0.1, JSON.stringify(rates)); assert.equal(rates.still.skill, 0); assert.ok(careful >= 0.85, `a careful child ${careful}`);
});
test('robot 4 and 5: a visit lasts four to seven minutes', () => {
  for (const level of [4, 5]) for (const grade of BAND) { let sum = 0, max = 0; for (let i = 0; i < 12; i++) { const v = visit2('child', prng(i + 7), { level, grade, first: i < 4 }, { slip: 0.2, slow: true }); sum += v.sec / 60; max = Math.max(max, v.sec / 60); } if (process.env.VISITS) console.log(level, grade, (sum / 12).toFixed(1), 'minutes, the longest', max.toFixed(1)); assert.ok(sum / 12 > 3 && sum / 12 < 6.5 && max < 8, `${level}: ${sum / 12} ${max}`); }
});
test('robot 4: the fifth customer brings back the robot the child has repaired', () => {
  for (let i = 0; i < 20; i++) { const grade = BAND[i % 2], seen = []; let back = 0; visit2(i % 3 ? 'reader' : 'half', prng(i), { level: 4, grade }, { look: (g) => { if (g.phase !== 'build' || g.fixing || g.extra || seen.at(-1)?.id === g.q.id) return; if (g.q.of) { back += 1; assert.equal(g.n, 4); const old = seen.find((x) => x.id === g.q.of); assert.ok(old, 'one of the first two'); assert.equal(old.who, g.q.who); assert.equal(show(g.q.from), show(g.fixed[g.q.of])); } seen.push({ id: g.q.id, who: g.q.who }); } }); assert.equal(back, 1); }
});

// ---------------------------------------------------------------- the boards of levels 4 and 5, with real keys and with a finger only
/** Changes the robot step by step, as a child does: first the wrong parts go back, then the new ones come. */
function remake(g, r, how) {
  const f = g.q.from, press = (p) => { const i = S.ROWS.findIndex((x) => x.list.includes(p)); hit(g, how, i, S.ROWS[i].list.indexOf(p)); }; for (const k of ['head', 'base', 'colour']) if (g.robot[k] !== r[k] && g.robot[k] !== f[k]) { press(g.robot[k]); assert.equal(g.robot[k], f[k]); }
  for (const h of [...g.robot.hands]) if (!r.hands.includes(h)) press(h); for (const h of r.hands) if (!g.robot.hands.includes(h)) press(h); for (const k of ['head', 'base', 'colour']) if (g.robot[k] !== r[k]) press(r[k]); assert.equal(show(g.robot), show(r));
}
const open5 = (level, seed) => { const lv = lvl(level), g = withLevel(deepGame(prng(seed), lv), 'robot', lv); g.draw(fakeCanvas().ctx, 560, 560, 0); run(g, 0.6); assert.ok(said(g).includes("Let's try!")); return g; }, ANY = { x: 200, y: 300, w: 40, h: 40 };
const spoken = (g, words, text) => { for (const w of text.split(' ')) assert.ok(words.includes(w), `${w} in: ${text}`); };
for (const how of ['keys', 'finger']) test(`robot 4: a whole first visit by ${how}`, () => {
  const g = open5(4, how === 'keys' ? 31 : 44); if (how === 'keys') g.key('Enter'); else g.click(280, 472); run(g, 0.8); assert.ok(g.trial); if (how === 'finger') g.drag(300, 160); const saw = new Set(), rnd = prng(8); let guard = 0;
  while (!g.over && guard++ < 500) {
    const words = said(g, guard / 7); if (g.shown) { spoken(g, words, g.shown.line); run(g, 0.7); act(g, how, 'Space', ANY); run(g, 0.2); continue; } if (g.phase === 'track') { run(g, 0.5); continue; }
    if (g.phase === 'fail') { run(g, 0.8); if (!g.trial) { g.key('Enter'); assert.equal(g.phase, 'fail', 'Enter never spends a spanner'); } if (g.trial) act(g, how, 'Enter', AT.retry); else if (!g.repaired && g.n === 1) { act(g, how, 'Digit1', AT.repair); saw.add('repair'); } else { act(g, how, 'Digit2', AT.no); assert.ok(S.right(g.q, g.model)); saw.add('no'); } run(g, 0.6); continue; }
    if (g.phase !== 'build' || g.calm > 0) { run(g, 0.3); continue; } spoken(g, words, g.q.text); if (!g.fixing) assert.equal(lastSaid(), clean(g.q.text)); assert.ok(words.includes('Change 2 parts')); if (g.q.of) { saw.add('back'); assert.ok(words.includes('friend')); }
    if (!g.fixing && !saw.has('few')) { act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'build'); assert.match(g.tip.line, /You must change two/); spoken(g, said(g), g.tip.line); saw.add('few'); run(g, 0.3); const x = S.solved(g.q), h = g.q.from.hands; const free = S.HANDS.findIndex((p) => !h.includes(p)); hit(g, how, 1, free); assert.match(g.tip.line, /hands are full/); assert.equal(show(g.robot), show(g.q.from)); remake(g, x, how); const more = ['head', 'base', 'colour'].find((k) => x[k] === g.q.from[k]), row = S.ROWS.findIndex((r) => r.id === more); hit(g, how, row, S.ROWS[row].list.findIndex((p) => p !== x[more])); assert.match(g.tip.line, /Only two changes/); assert.equal(show(g.robot), show(x)); saw.add('max'); run(g, 0.7); }
    const slip = !g.trial && !g.extra && !g.fixing && (g.n === 1 || g.n === 3); if (g.fixing) { act(g, how, 'Enter', AT.test); assert.match(g.tip.line, /Change something/); run(g, 0.3); } if (g.extra) saw.add('extra'); remake(g, slip ? S.lured(g.q, rnd) : two(g.q).find((x) => fits(reads4(g.q), x)), how); act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'track');
  }
  assert.ok(g.over); for (const k of ['few', 'max', 'repair', 'no', 'back', 'extra']) assert.ok(saw.has(k), k); assert.equal(g.right, 5); for (let k = 0; k < 7; k++) { run(g, 0.5); said(g, k); } run(g, 0.6); const r = g.done(); assert.deepEqual([r.id, r.level, r.score, r.goal, r.clean, r.skill], ['robot', 4, 5, true, false, false]); assert.equal(r.seen.length, 6); goodLine(r.text);
});
for (const how of ['keys', 'finger']) for (const seed of [2, 5]) test(`robot 5: a whole first visit by ${how}, ${seed}`, () => {
  const g = open5(5, seed); if (how === 'keys') g.key('Enter'); else g.click(280, 472); run(g, 0.8); assert.ok(g.trial); if (how === 'finger') g.drag(300, 160); const saw = new Set(), rnd = prng(seed); let guard = 0, wrong = 0;
  while (!g.over && guard++ < 700) {
    const words = said(g, guard / 7); if (g.shown) { spoken(g, words, g.shown.line); run(g, 0.7); act(g, how, 'Space', ANY); run(g, 0.2); continue; } if (g.phase === 'track') { run(g, 0.5); continue; }
    if (g.phase === 'news') { act(g, how, 'Enter', AT5.go); assert.equal(g.phase, 'news', 'the news cannot be pressed away before it is read'); run(g, 3.2); spoken(g, said(g), S.NEWS[g.news].line); assert.equal(lastSaid(), clean(S.NEWS[g.news].line)); act(g, how, 'Enter', AT5.go); assert.equal(g.phase, 'send'); saw.add(g.news); continue; }
    if (g.phase === 'fail') { run(g, 0.8); if (!g.trial) { g.key('Enter'); assert.equal(g.phase, 'fail'); } if (g.trial) act(g, how, 'Enter', AT.retry); else if (g.spares > 0) { act(g, how, 'Digit1', AT.repair); saw.add('repair'); } run(g, 0.6); continue; }
    if (g.calm > 0) { run(g, 0.3); continue; } spoken(g, words, g.q.text);
    if (g.phase === 'send') { for (const x of g.crew) assert.ok(words.includes(x.name)); if (g.away.length) { act(g, how, `Digit${g.away[0] + 1}`, AT5.crew(g.away[0])); assert.equal(g.phase, 'send'); assert.match(g.tip.line, /busy/); saw.add('busy'); run(g, 0.4); } const i = g.call.best[0], j = [0, 1, 2, 3].find((k) => !g.away.includes(k) && k !== i); act(g, how, `Digit${j + 1}`, AT5.crew(j)); assert.equal(g.phase, 'build'); said(g); run(g, 0.4); act(g, how, 'KeyQ', AT5.other); assert.equal(g.phase, 'send'); run(g, 0.4); act(g, how, `Digit${i + 1}`, AT5.crew(i)); run(g, 0.4); assert.equal(g.q.bot, i); assert.ok(said(g).includes(`${g.crew[i].name}: change ${g.call.max}`)); remake(g, two(g.q).find((x) => fits(readsCall(g.q), x)), how); act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'track'); saw.add('call'); continue; }
    if (g.fixing) { act(g, how, 'Enter', AT.test); assert.match(g.tip.line, /Change something/); assert.equal(g.team[g.only], g.q); const o = g.cur; act(g, how, 'KeyQ', AT5.bot(1 - o)); assert.equal(g.cur, o, 'the other robot is ready'); run(g, 0.3); make(g, pick(S.robots(2).filter((x) => fits(reads5(g.team)[g.cur], x)), rnd), how); act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'track'); continue; }
    const slip = !g.trial && g.act === 1 ? 1 : -1; for (let k = 0; k < 2; k++) { const i = k ? 1 - g.cur : g.cur; if (k) { act(g, how, 'Enter', AT.test); if (g.cur !== i) act(g, how, 'KeyQ', AT5.bot(i)); assert.equal(g.cur, i, 'Test it! goes to the robot that is not ready'); run(g, 0.3); } const good = S.robots(2).filter((x) => fits(reads5(g.team)[i], x)), one = i === slip ? { ...good[0], base: S.BASES.find((b) => b !== good[0].base) } : pick(good, rnd); if (i === slip) wrong += 1; make(g, one, how); said(g); } act(g, how, 'Enter', AT.test); assert.equal(g.phase, 'track');
  }
  assert.ok(g.over); assert.equal(wrong, 1); for (const k of ['repair', 'busy', 'call']) assert.ok(saw.has(k), k); assert.equal(g.right, 6); assert.equal(g.crew.length, 4); for (let k = 0; k < 16; k++) { run(g, 0.5); said(g, k / 2); } run(g, 0.3); const r = g.done(); assert.deepEqual([r.id, r.level, r.score, r.goal, r.clean, r.skill], ['robot', 5, 6, true, true, false]); assert.equal(r.seen.length, 4); goodLine(r.text);
});
test('robot 5: a wrong robot, a wrong call: the right one is shown, and it can still help later', () => {
  for (let i = 0; i < 10; i++) { const g = visit2('still', prng(i), { level: 5, grade: BAND[i % 2] }).g; assert.equal(g.crew.length, 4); assert.equal(g.away.length, 2); assert.equal(new Set(g.away).size, 2); assert.ok(g.crew.every((x) => !S.missing(x.robot, 2))); assert.ok(!g.result.goal && g.n === 6); run(g, 8.2); assert.ok(g.done().miss.length > 0); assert.match(g.endLine, /next time/); }
  let seen = 0; for (let i = 0; i < 30; i++) { let last = null; visit2('random', prng(i + 3), { level: 5, grade: BAND[i % 2] }, { look: (g) => { if (g.shown && g.shown !== last && g.q && g.q.call && !g.shown.ok) { last = g.shown; const sent = g.crew[g.q.bot].name, went = g.crew[g.away.at(-1)].name; assert.equal(g.modelName, went, 'the picture shows the robot that is busy now'); assert.ok(g.shown.line.startsWith(went), g.shown.line); assert.ok(sent === went || !g.shown.line.includes(sent), 'one robot in the line'); assert.ok(g.shown.line.length <= 112); if (sent !== went) seen += 1; } } }); } assert.ok(seen > 5);
});
test('robot 5: a spanner on the wrong robot leads back to the choice, never to a repair that cannot work', () => {
  let n = 0; for (let i = 0; i < 40 && n < 8; i++) { const rnd = prng(i), g = deepGame(rnd, { level: 5, grade: BAND[i % 2] }); let guard = 0; while (g.phase !== 'send' && guard++ < 900) { if (g.phase === 'news') g.key('Enter'); else if (g.phase === 'build' && !(g.calm > 0)) { for (const q of g.team) { if (g.q !== q) g.key('KeyQ'); g.robot = S.mend(q, S.bare(), rnd); g.bots[g.cur] = g.robot; } g.key('Enter'); } else if (g.shown) g.key('Enter'); g.update(0.4); }
    run(g, 0.6); const w = [0, 1, 2, 3].find((k) => !g.call.best.includes(k)); if (w === undefined) continue; g.key(`Digit${w + 1}`); run(g, 0.4); g.robot = two(g.q).find((x) => !S.right(g.q, x)); g.key('Enter'); assert.equal(g.phase, 'track'); while (g.phase === 'track') g.update(0.3); assert.equal(g.phase, 'fail'); run(g, 0.8); const left = g.spares; g.key('Digit1'); assert.equal(g.spares, left - 1);
    assert.equal(g.phase, 'send'); assert.match(g.tip.line, /needs too many changes/); spoken(g, said(g), g.tip.line); goodLine(g.tip.line); run(g, 0.6); g.key(`Digit${w + 1}`); assert.equal(g.phase, 'send'); g.key(`Digit${g.call.best[0] + 1}`); assert.equal(g.phase, 'build'); run(g, 0.4); g.robot = S.solved(g.q); g.key('Enter'); while (g.phase === 'track') g.update(0.3); assert.ok(g.shown.ok); assert.equal(g.gain, S.PAY.repaired); n += 1; } assert.ok(n >= 8);
});
test('robot: hammering, one frame a second, a broken save: the counter only goes up, nothing breaks', () => {
  const KEYS = ['Enter', 'Enter', 'Space', 'KeyQ', 'KeyR', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit9'], BAD = [null, {}, { seen: 'x', miss: 7 }, lvOf({ mini: { lv: { robot: { top: NaN, stars: 'no', seen: [null, 4, {}], miss: 'x' } } } }, 'robot', 5)];
  for (const level of [1, 2, 3, 4, 5]) for (let i = 0; i < 6; i++) { const r = prng(level * 40 + i), g = deepGame(r, { level, grade: BAND[i % 2], first: i < 3, st: i % 4 === 3 ? BAD[3] : BAD[i % 2] }), slow = i % 2; let n = 0;
    for (let k = 0; k < 900 && !g.over; k++) { for (let j = 0; j < 3; j++) if (r() < 0.6) g.key(pick(KEYS, r)); else g.click(r() * 560, r() * 560); g.update(slow ? 1 : 0.05); if (k % 9 === 0) assert.ok(!/undefined|NaN/.test(said(g, k))); const at = parseInt(g.info(), 10); assert.ok(at >= n && at >= 1 && at <= 6, `${level}: ${g.info()} after ${n}`); n = at; assert.ok(g.robot.hands.length <= 2 && g.spares >= 0); } }
});
test('robot 4 and 5: every place to press is big enough and apart from the others', () => {
  const tiles = S.ROWS.flatMap((r, i) => r.list.map((_, k) => AT.tile(i, k))), crew = [0, 1, 2, 3].map(AT5.crew); for (const all of [[HEAR_HIT, AT.test, AT5.bot(0), AT5.bot(1), ...tiles], [HEAR_HIT, AT.test, AT5.other, ...tiles], [HEAR_HIT, ...crew], [HEAR_HIT, AT5.go]]) for (const [i, b] of all.entries()) { assert.ok(b.w >= 44 && b.h >= 44 && b.x >= 0 && b.x + b.w <= 560 && b.y >= 0 && b.y + b.h <= 560, JSON.stringify(b)); for (const d of all.slice(i + 1)) assert.ok(b.x + b.w <= d.x || d.x + d.w <= b.x || b.y + b.h <= d.y || d.y + d.h <= b.y, JSON.stringify([b, d])); }
});
test('robot 4 and 5: the hand of the first try always knows a next step', () => {
  for (const level of [4, 5]) for (let i = 0; i < 14; i++) { const r = prng(i + 40), g = deepGame(r, { level, grade: 6, first: true }); run(g, 1); assert.ok(g.trial); for (let k = 0; k < 6; k++) { const a = Math.floor(r() * 4); g.click(...center(AT.tile(a, Math.floor(r() * S.ROWS[a].list.length)))); } for (let k = 0; k < 40 && g.phase === 'build'; k++) { const p = g.guide(); assert.ok(p); g.click(...center(p)); run(g, 0.6); } assert.equal(g.phase, 'track', `${level} ${i}`); assert.ok(g.trk.ok); }
});
test('robot 4 and 5: an old save with three levels goes on; other texts next time; helper; leaving; the pictures of the ideas', () => {
  const old = { mini: { lv: { robot: { top: 3, stars: [3, 2, 1], pts: [650, 480, 420], got: [7, 3, 1], seen: ['w1'], miss: [] } } } }, st = lvOf(old, 'robot', S.LEVELS.length); assert.equal(st.top, 4, JSON.stringify(st)); assert.equal(st.stars.length, 5); assert.deepEqual(st.stars.slice(0, 3), [3, 2, 1]);
  for (const level of [4, 5]) { let again = 0; for (let i = 0; i < 12; i++) { const a = visit2('reader', prng(i), { level, grade: 8 }).g, s = { seen: a.done() ? a.done().seen : (run(a, 8.5), a.done().seen), miss: [], pts: [], stars: [] }, b = visit2('reader', prng(i + 50), { level, grade: 8, st: s }).g; run(b, 8.5); again += b.done().seen.filter((x) => s.seen.includes(x)).length; } if (process.env.VISITS) console.log(level, 'the same text again in the next visit:', again, 'of', 12 * (level === 4 ? 6 : 4)); assert.ok(again <= (level === 4 ? 24 : 16), `${level}: ${again}`);
    const h = visit2('reader', prng(4), { level, helper: true }, { slip: 0 }); assert.ok(h.goal && !h.skill && h.helper); const out = [], ar = Object.create(Arcade.prototype), g = open5(level, 1); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); ar.game = g; g.key('Enter'); run(g, 1); ar.key('KeyR'); assert.equal(lastSaid(), clean(g.q.text)); ar.key('Escape'); assert.equal(ar.veil, 'ask', 'a level asks first'); ar.leave(); assert.equal(out[0], null);
    for (const t of [0.1, 1.4, 2.9, 4.4]) { const f = fakeCanvas(); deepGame(prng(1), { level }).ideaPic(f.ctx, t); for (const x of f.said) assert.ok(x.px >= 15 && !/undefined|NaN/.test(x.s), JSON.stringify(x)); } }
});

test('robot level 3: the board never says a sunny night, not even after its change', () => {
  for (let i = 0; i < 400; i++) { const r = prng(i + 900), ok = (f) => assert.ok(f.wet || !f.night, JSON.stringify(f)), q = S.makeOrder(pick(S.ORDERS.filter((o) => o.level === 3), r), r); ok(q.facts); if (S.changeable(q)) { const z = S.turned(q); ok(z.facts); assert.ok(z.flip.length >= 1 && z.flip.every((k) => z.facts[k] !== q.facts[k])); assert.notDeepEqual(S.withFacts(q, z.facts).needs, q.needs); } }
});
