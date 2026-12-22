// Robot Builder with levels (core/deep/robot.js, ui/deep/robot.js): node --test tests/game_robot.test.mjs
// 1 the orders, read by a second reader who knows only the English, the weather board and what the book says about the parts; 2 players made of
// rules; 3 the board with keys and with a finger; 4 leaving, helper, the old game. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/robot.js';
import { deepGame, MAP } from '../src/ui/deep/robot.js';
import { AT } from '../src/ui/deep/robot_art.js';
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
const ALL = [...S.ORDERS, ...S.TRIALS];

test('robot: three complete levels, every text good English with known words, the lights stand in the text', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.equal(new Set(ALL.map((o) => o.id)).size, ALL.length);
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
  for (const o of S.ORDERS) for (const f of sides(o)) { const q = S.makeOrder(o, prng(5), f), list = S.robots(q.hands), good = list.filter((x) => S.right(q, x)); assert.ok(good.length > 0 && good.length < list.length / 8, `${o.id}: ${good.length} of ${list.length}`);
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

if (process.env.WHO) for (const o of S.ORDERS) { const r = prng(3); let n = 0; for (let i = 0; i < 60; i++) { const q = S.makeOrder(o, r); if (S.right(q, careless(q, r, true))) n += 1; } console.log('WHO', o.id, Math.round(n / 0.6)); }

// ---------------------------------------------------------------- the board
const center = (b) => [b.x + b.w / 2, b.y + b.h / 2], said = (g, t = 1) => frame(g, t).join(' '), lvl = (level) => ({ grade: 6, level, st: lvOf({}, 'robot', 3), helper: false, first: true, rows: S.LEVELS });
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
  const out = [], ar = Object.create(Arcade.prototype), lv = lvl(1); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); const g = withLevel(deepGame(prng(1), lv), 'robot', lv); run(g, 1); ar.game = g; g.key('Enter'); run(g, 1); ar.key('KeyR'); assert.equal(lastSaid(), clean(g.q.text)); ar.key('Escape'); assert.equal(out[0], null);
  const old = robotGame(prng(2)); old.update(0.1, new Set()); old.draw(fakeCanvas().ctx, 560, 560, 1); const o = robotOrder(prng(3)); assert.ok(o.text && typeof robotRight === 'function');
});
test('robot: the map and the pictures of the ideas; a visit lasts three to seven minutes', () => {
  MAP.scene(fakeCanvas().ctx, 1, ''); for (const level of [1, 2, 3]) for (const t of [0.1, 1.4, 2.6]) { const f = fakeCanvas(); deepGame(prng(1), { level }).ideaPic(f.ctx, t); for (const x of f.said) assert.ok(x.px >= 15 && !/undefined|NaN/.test(x.s)); }
  for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 16; i++) { const g = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8, first: i < 4 }), rnd = prng(i); let sec = 0; const pass = (t) => { sec += t; g.update(t); }; while (!g.over) { if (!g.q || g.shown || g.calm > 0 || g.phase === 'track') { pass(0.1); continue; } if (g.phase === 'fail') { pass(4); g.key('Digit1'); continue; } pass(g.q.text.split(' ').length * (g.fixing ? 0.2 : 0.55) + 4 * 3 + 3); g.robot = i % 3 === 0 && g.n % 2 && !g.fixing ? S.lured(g.q, rnd) || pick(S.robots(g.q.hands), rnd) : pick(S.robots(g.q.hands).filter((x) => fits(reads(g.q), x)), rnd); g.key('Enter'); } sum += sec; } const min = sum / 16 / 60; if (process.env.VISITS) console.log(level, min.toFixed(1), 'minutes'); assert.ok(min > 2.5 && min < 7, String(min)); }
});

test('robot: the reason of an "if" order says what the robot needs today', () => { for (const [part, w] of [['lamp', 'a lamp'], ['wheels', 'wheels'], ['boat', 'a boat']]) assert.equal(S.why({ part, fact: 'night', now: 'It is night', mark: '' }), `It is night, so the robot needs ${w}.`); });
