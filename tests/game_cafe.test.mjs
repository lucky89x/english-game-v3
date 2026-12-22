// Seaside Café with levels (core/deep/cafe.js, ui/deep/cafe.js): node --test tests/game_cafe.test.mjs
// 1 the orders, read by a second reader who knows only English; 2 the plate check; 3 players made of rules; 4 the board with keys and with a finger;
// 5 the grill, orders kept in mind, leaving, the old café. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/cafe.js';
import { deepGame, MAP } from '../src/ui/deep/cafe.js';
import { atOf } from '../src/ui/deep/cafe_art.js';
import { cafeGame } from '../src/ui/cafe.js';
import { withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], F = S.FOODS.join('|'), D = S.DISHES.join('|'), M = S.HOT.join('|');
/** A second reader, written from the English alone: { dish, fill, hot }. */
function reads(text, menu) {
  let s = text.toLowerCase(), q; const off = new Set(), on = new Set(), re = (t) => new RegExp(t.replace(/@/g, `(${F})`).replace(/#/g, `(${D})`).replace(/%/g, `(${M})`)), cut = (t) => { const m = re(t).exec(s); if (m) s = `${s.slice(0, m.index)} ~ ${s.slice(m.index + m[0].length)}`; return m; }, no = (t) => { for (let m; (m = cut(t));) for (const w of m.slice(1)) if (S.FOODS.includes(w)) off.add(w); };
  // how it is grilled
  const well = /mine well done|prefers? (it|the \w+) well done|longer you cook|the darker|dark brown/.test(s), light = /not well done|for too long|but i don't!|can't stand|isn't well done|shouldn't be well|rather not|just right|don't make the \w+ well/.test(s), done = well ? 'well' : light ? 'right' : /well done/.test(s) ? 'well' : '';
  // other people, other days
  no('my (?:sister|brother|friend) had an? #? ?\\w* ?with @'); cut('my friend wants an? #'); no('i love @, but not (?:in|on) an? #'); no('i love @, but not today'); no('says the @ here (?:is|are) great, but i don\'t want any'); no('usually have @ (?:in|on) my'); no('told me to try the @'); no('going to ask for @'); cut('i\'ve had (?:it|them) twice');
  for (const t of ['my (?:mum|dad) had %', 'my friends had %', 'i don\'t eat %', 'everyone says % is best', '(?:mum|dad) likes h(?:er|is) %']) cut(t);
  if ((q = cut('don\'t normally like @, but yours looks? great'))) on.add(q[1]);
  if ((q = cut('swap the @ for @'))) { off.add(q[1]); on.add(q[2]); }
  for (const t of ['neither @ nor @', '@ and @ both make me sneeze', 'except @ and @', 'apart from the @ and the @', 'apart from the @', 'doesn\'t like @ or @', 'no @', 'without (?:the )?@', 'leave out the @', 'don\'t like @', 'can\'t eat @', 'aren\'t any @', 'isn\'t any @', 'allergic to @', 'instead of (?:the usual )?@', 'rather than @', 'hates @', 'not @', 'enough @', 'can\'t sing with @']) no(t);
  const dish = re('#').exec(s)[1], hot = (re('%').exec(s) || [])[1]; for (const f of S.FOODS) if (new RegExp(`\\b${f}\\b`).test(s)) on.add(f);
  const base = /\bhouse\b/.test(s) ? menu[dish] : /everything (?!well)/.test(s) ? S.SHELF[dish] : []; for (const f of base) on.add(f); for (const f of off) on.delete(f);
  return { dish, fill: S.SHELF[dish].filter((f) => on.has(f)), extra: [...on].filter((f) => !S.SHELF[dish].includes(f)), hot: hot ? { what: hot, done } : null };
}
const full = (q) => ({ dish: q.dish, fill: [...q.fill], hot: q.hot && { what: q.hot.what, done: q.hot.done } });
const lvl = (level, grade = 6, more = {}) => ({ id: 'cafe', level, grade, rows: S.LEVELS, row: S.LEVELS[level - 1], st: lvOf({}, 'cafe'), helper: false, first: false, cards: [], theme: '', guest: false, ...more });

test('café: the rows of the levels, the helper, the names', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 130); for (const l of [...Object.values(S.THANKS).flat().map((x) => x.replace('{m}', 'beef')), S.MODEL]) goodLine(l); assert.ok(S.NAMES.includes('Leo')); });

test('café: every order has one right plate, a second reader finds it, and a food that must stay off', () => {
  const r = prng(11); let longest = '';
  for (const f of S.FRAMES) for (let i = 0; i < 250; i++) {
    const menu = S.makeMenu(r), q = S.makeOrder(f.id, menu, r, f.level), me = reads(q.text, menu); if (i < 40) goodLine(q.text, 160); if (q.text.length > longest.length) longest = q.text;
    assert.deepEqual([me.dish, me.fill, me.hot, me.extra], [q.dish, q.fill, q.hot, []], `${f.id}: ${q.text}`); assert.deepEqual(S.check(q, full(q)), []); assert.ok(q.fill.length >= 1 && new Set(q.fill).size === q.fill.length); assert.equal(!!q.hot, !!f.hot, f.id); if (f.level > 1 && q.dish === 'burger') assert.ok(q.hot, 'a burger has something from the grill');
    for (const p of q.parts) { assert.ok(q.text.toLowerCase().includes(p.mark.toLowerCase()), `${f.id}: ${p.mark}`); if (i < 40) goodLine(p.line, 80); if (p.kind === 'off') assert.ok(!q.fill.includes(p.id) && S.SHELF[q.dish].includes(p.id)); if (p.kind === 'on') assert.ok(q.fill.includes(p.id)); } for (const x of q.fill) assert.ok(q.parts.some((p) => p.kind === 'on' && p.id === x), f.id + x); if (q.hot) assert.ok(q.parts.some((p) => p.kind === 'done'));
    if (!q.parts.some((p) => p.kind === 'off')) assert.ok(q.hot || f.id === 'a4', f.id + ' has a lure');
  }
  for (let l = 1; l <= 3; l++) { const q = { ...S.TRIALS[l - 1]() }; goodLine(q.text); const me = reads(q.text, {}); assert.deepEqual([me.dish, me.fill, me.hot], [q.dish, q.fill, q.hot]); } assert.ok(longest.length < 160, longest);
});

test('café: plans: six plates, three or more ways for each, no way twice in a visit', () => {
  for (let l = 1; l <= 3; l++) for (const grade of [6, 7, 8, 9]) { const p = S.plan(l, grade); assert.equal(p.length, S.PLATES); for (const pool of p) assert.ok(pool.length >= 3, `${l} ${grade} ${pool.map((f) => f.id)}`); const g = deepGame(prng(l * grade), lvl(l, grade)); assert.equal(new Set(g.orders.map((q) => q.id)).size, 6); assert.equal(new Set(g.faces).size, 6); assert.equal(S.sample(l, grade, prng(2)).length, 6); }
  assert.ok(!S.plan(1, 6).flat().some((f) => f.bands === 'B') && S.plan(1, 8).flat().some((f) => f.bands === 'B'));
});

test('café: the plate check names what is wrong, with the words of the order', () => {
  const r = prng(5), seen = new Set();
  for (const f of S.FRAMES) for (let i = 0; i < 40; i++) {
    const menu = S.makeMenu(r), q = S.makeOrder(f.id, menu, r, f.level), say = (p, kind, n = 1) => { const b = S.check(q, p); assert.equal(b.length, n, f.id); assert.equal(b[0].kind, kind); goodLine(b[0].line, 80); if (b[0].mark) assert.ok(q.text.toLowerCase().includes(b[0].mark.toLowerCase())); seen.add(kind); return b[0]; };
    say({ ...full(q), fill: q.fill.slice(1) }, 'missing'); for (const x of S.SHELF[q.dish]) if (!q.fill.includes(x)) { const b = say({ ...full(q), fill: [...q.fill, x] }, 'extra'); assert.equal(b.id, x); } say({ ...full(q), dish: S.DISHES.find((d) => d !== q.dish) }, 'dish'); say({ dish: null, fill: [], hot: null }, 'dish');
    if (!q.hot) say({ ...full(q), hot: { what: 'beef', done: 'right' } }, 'hot'); else { say({ ...full(q), hot: null }, 'nohot'); say({ ...full(q), hot: { ...q.hot, what: S.HOT.find((h) => h !== q.hot.what) } }, 'hot'); for (const d of ['raw', 'burnt', q.hot.done === 'well' ? 'right' : 'well']) say({ ...full(q), hot: { ...q.hot, done: d } }, 'done'); }
    if (q.fill.length > 1) assert.equal(S.check(q, { ...full(q), fill: [] }).length, q.fill.length);
  }
  assert.equal(seen.size, 6); assert.equal(S.cookedAt(0), 'raw'); assert.equal(S.cookedAt(S.GRILL.right), 'right'); assert.equal(S.cookedAt(S.GRILL.well), 'well'); assert.equal(S.cookedAt(S.GRILL.burnt), 'burnt'); assert.ok(S.GRILL.burnt - S.GRILL.smoke >= 4);
});

// ---------------------------------------------------------------- hands
const me = (g) => g.seats[g.cur];
/** Waits until the child may act again. */
const settle = (g) => { for (let i = 0; i < 400 && !g.over && (g.shown || g.calm > 0); i++) run(g, 0.1, 0.1); };
const cook = (g, hot, press) => { let k = g.grill.findIndex((x) => x && x.what === hot.what && S.cookedAt(x.s) !== 'burnt'); if (k < 0) { if (g.grill.every(Boolean)) { for (let i = 0; i < 400 && S.cookedAt(g.grill[0].s) !== 'burnt'; i++) run(g, 0.1, 0.1); press.fire(0); } press.raw(S.HOT.indexOf(hot.what)); k = g.grill.findIndex((x) => x && x.what === hot.what); assert.ok(k >= 0, JSON.stringify([hot, g.grill, g.shown, g.calm, g.tip, g.level, me(g)])); } for (let i = 0; i < 400 && S.cookedAt(g.grill[k].s) !== hot.done && S.cookedAt(g.grill[k].s) !== 'burnt'; i++) run(g, 0.1, 0.1); press.fire(k); };
const KEYS = (g) => ({ dish: (d) => { g.key('Digit' + (d + 1)); if (me(g).plate.dish !== S.DISHES[d]) for (let i = 0; i < 4 && me(g).plate.dish !== S.DISHES[d]; i++) g.key('ArrowRight'); }, food: (i) => g.key('Digit' + (i + 1)), raw: (i) => g.key('Digit' + (i + 7)), fire: (i) => g.key('ZX'[i] ? 'Key' + 'ZX'[i] : ''), serve: () => g.key('Enter'), guest: () => g.key('ArrowUp'), empty: () => g.key('Backspace'), ask: () => g.hear() });
const TAP = (g) => { const A = atOf(g.level), at = (b) => g.click(b.x + b.w / 2, b.y + b.h / 2); return { dish: (d) => at(me(g).plate.dish ? A.tab(d) : A.dish(d)), food: (i) => at(A.food(i)), raw: (i) => at(A.raw(i)), fire: (i) => at(A.fire(i)), serve: () => at(A.serve), guest: (i) => at(A.guest(i)), empty: () => at(A.bin), ask: () => at(A.guest(g.cur)) }; };
/** Makes one plate for the guest whose turn it is. */
function make(g, p, press) { if (p.dish !== me(g).plate.dish) press.dish(S.DISHES.indexOf(p.dish)); for (const f of S.SHELF[p.dish]) if (p.fill.includes(f) !== me(g).plate.fill.includes(f)) press.food(S.SHELF[p.dish].indexOf(f)); if (p.hot && !(me(g).plate.hot && me(g).plate.hot.what === p.hot.what && me(g).plate.hot.done === p.hot.done)) cook(g, p.hot, press); press.serve(); settle(g); }
/** A child who plans: what the other guest wants from the grill goes on it first. */
function planned(g, p, press) { const o = g.seats.find((s) => s && s !== me(g)); if (o && o.q.hot && !g.grill.some((x) => x && x.what === o.q.hot.what)) press.raw(S.HOT.indexOf(o.q.hot.what)); make(g, p, press); }

const some = (a, n, r) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o.slice(0, n); };
const HANDS = {
  random: (q, g, r) => { const d = some(S.DISHES, 1, r)[0]; return { dish: d, fill: some(S.SHELF[d], 1 + Math.floor(r() * 4), r), hot: g.level > 1 && r() < 0.6 ? { what: some(S.HOT, 1, r)[0], done: r() < 0.5 ? 'right' : 'well' } : null }; },
  blind: (q, g, r) => { const d = some(S.DISHES, 1, r)[0]; return { dish: d, fill: r() < 0.5 ? g.menu[d] : some(S.SHELF[d], 2, r), hot: g.level > 1 ? { what: 'beef', done: 'right' } : null }; },
  // knows the names of foods and dishes, not the little words: everything that is named goes on the plate
  half: (q, g) => { const t = q.text.toLowerCase(), all = [...t.matchAll(new RegExp(`\\b(${D})\\b`, 'g'))].map((m) => m[1]), d = all[all.length - 1], h = new RegExp(`\\b(${M})\\b`).exec(t); return { dish: d, fill: [...new Set([...S.SHELF[d].filter((f) => new RegExp(`\\b${f}\\b`).test(t)), ...(/\bhouse\b/.test(t) ? g.menu[d] : [])])], hot: h ? { what: h[1], done: /well done/.test(t) ? 'well' : 'right' } : null }; },
  // knows only 'no' and 'without': takes them off, believes every other food that is named
  early: (q, g) => { const p = HANDS.half(q, g), t = q.text.toLowerCase(); p.fill = p.fill.filter((f) => !new RegExp(`(no|without|without the) ${f}\\b`).test(t)); return p; },
  reader: (q, g, r) => { const p = reads(q.text, g.menu); if (r() < 0.04) p.fill = p.fill.slice(1); return p; },
};
function visit(level, name, rnd, grade) {
  const g = deepGame(rnd, lvl(level, grade)); if (name === 'still') { run(g, 200, 0.5); assert.ok(!g.over); return { goal: false }; }
  for (let i = 0; i < 40 && !g.over; i++) { settle(g); if (g.over) break; const p = HANDS[name](me(g).q, g, rnd), pr = KEYS(g); if (!p.fill.length && !p.hot) p.fill = [S.SHELF[p.dish][0]]; (name === 'reader' && level > 1 ? planned : make)(g, p, pr); } assert.ok(g.over, name); return g.result;
}
test('café: players who press at random, wait, or read only half do not get the star; a reader does', () => {
  const n = +process.env.VISITS || 150, rows = [];
  for (let level = 1; level <= 3; level++) for (const grade of BAND) { const rates = bots((name, rnd) => visit(level, name, rnd, grade), n, undefined, 7 + level); rows.push(`L${level} g${grade} ` + Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(1)}/${(v.skill * 100).toFixed(1)}`).join('  ')); assert.deepEqual(botFaults(rates), [], rows.at(-1)); for (const k of ['random', 'blind', 'half']) assert.ok(rates[k].goal < 0.25); }
  // 'with and without' is what level 1 teaches, so a child who knows just that may reach its first star about every other time; not the second one
  for (let level = 1; level <= 3; level++) { const e = bots((name, rnd) => visit(level, name, rnd, 6), Math.min(n, 400), ['early'], 3).early; rows.push(`L${level} g6, knows only no and without: ${JSON.stringify(e)}`); assert.ok(e.goal < (level === 1 ? 0.6 : 0.3), rows.at(-1)); }
  if (process.env.VISITS) console.log(rows.join('\n'));
});

// ---------------------------------------------------------------- the board
function play(level, grade, seed, HAND, { first = false, slips = [], helper = false, look = false } = {}) {
  const lv = lvl(level, grade, { first, helper }), g = withLevel(deepGame(prng(seed), lv), 'cafe', lv); let n = 0, wrong = 0, t = 0; const step = (s) => { run(g, s); t += s; if (look) frame(g, t); }; step(0.6); if (g.card) { step(3); for (let i = 0; i < 30 && g.card.open; i++) { g.key('Enter'); step(0.5); } step(0.6); assert.equal(me(g).kind, 'trial'); }
  while (!g.over && n < 60) { settle(g); if (g.over) break; const s = me(g), q = s.q, right = full(q), press = HAND(g), bad = slips.includes(n); if (look) { const words = frame(g, t += 0.3).join(' '); if (s.open) assert.ok(q.text.split(' ').every((w) => words.includes(w)), q.text); }
    if (bad) { make(g, { ...right, fill: right.fill.length > 1 ? right.fill.slice(1) : [...right.fill, S.SHELF[q.dish].find((f) => !q.fill.includes(f))] }, press); wrong += 1; if (me(g)) assert.equal(me(g).tries, 1, 'the plate comes back'); } else make(g, right, press); n += 1; }
  assert.ok(g.over); assert.equal(g.done(), null); run(g, 3.6); if (look) frame(g, t + 5); return { g, r: g.done(), n, wrong };
}
test('café: a whole visit with keys only and with a finger only, all levels, with the first try', () => {
  for (const HAND of [KEYS, TAP]) for (let level = 1; level <= 3; level++) for (const grade of BAND) {
    const { r, g } = play(level, grade, level * 10 + grade, HAND, { first: true, look: grade === 8 }); assert.equal(r.id, 'cafe'); assert.ok(r.goal && r.clean, JSON.stringify(r)); assert.equal(r.right, 6); assert.equal(r.asked, 6); assert.equal(r.seen.length, 6); assert.deepEqual(r.miss, []); assert.equal(r.score, r.pts); assert.ok(r.pts >= 600); if (level !== 2) assert.ok(r.skill); assert.equal(r.study, 'reading'); assert.ok(g.info().length < 26, g.info());
    const w = finish({}, 'cafe', level, { ...r, rows: S.LEVELS.length }, '2026-12-22'); assert.ok(w); 
  }
});
test('café: one mistake: the plate comes back once; the guest comes again later; two mistakes show the right plate', () => {
  for (let level = 1; level <= 3; level++) { const { r, n } = play(level, 6, 40 + level, KEYS, { slips: [0], look: true }); assert.equal(r.right, 5); assert.ok(r.goal && !r.clean); assert.equal(r.miss.length, 0, 'the guest who came again mended it'); assert.equal(n, 8, 'six plates, one mended, one more guest'); }
  { const { r, n } = play(1, 6, 44, KEYS, { slips: [5] }); assert.equal(r.miss.length, 1, 'kept for the next visit'); assert.equal(n, 7); }
  const g = deepGame(prng(3), lvl(1)); run(g, 1); const q = me(g).q, no = S.SHELF[q.dish].filter((f) => !q.fill.includes(f)); make2(g, q.dish, no.slice(0, 2)); assert.ok(g.shown.last && !g.shown.ok); run(g, 2); assert.ok(frame(g, 9).some((x) => /should be/.test(x))); settle(g); assert.equal(me(g).no, 2); assert.equal(g.right, 0); assert.equal(g.pts, 0);
  function make2(g, d, fill) { g.key('Digit' + (S.DISHES.indexOf(d) + 1)); for (const f of fill) g.key('Digit' + (S.SHELF[d].indexOf(f) + 1)); g.key('Enter'); }
});
test('café: level 1: a wrong food taken back costs the third star only, and it is asked for by reading', () => {
  const g = deepGame(prng(8), lvl(1)); run(g, 1); const q = me(g).q, p = KEYS(g); p.dish(S.DISHES.indexOf(q.dish)); const w = S.SHELF[q.dish].findIndex((f) => !q.fill.includes(f)); p.food(w); p.food(w); while (!g.over) { make(g, full(me(g).q), p); } run(g, 4); const r = g.done(); assert.ok(r.goal && r.clean && !r.skill);
});
test('café: level 2: the grill runs while another guest is served, stands still while a guest speaks, and burns', () => {
  const g = deepGame(prng(21), lvl(2)), p = KEYS(g); run(g, 1); g.key('Digit7'); run(g, 3); assert.equal(S.cookedAt(g.grill[0].s), 'raw'); g.key('KeyZ'); assert.ok(g.grill[0] && /raw/.test(g.tip.line)); run(g, 5); g.key('KeyZ'); assert.ok(!g.grill[0]); assert.deepEqual(me(g).plate.hot, { what: 'beef', done: 'right' }); p.empty(); assert.equal(me(g).plate.hot, null);
  g.key('Digit8'); g.key('Digit9'); g.key('Digit7'); assert.match(g.tip.line, /full/); g.key('ArrowUp'); assert.equal(g.cur, 1); g.key('Digit1'); g.key('Digit1'); g.key('Enter'); assert.ok(g.shown); const s = g.grill[0].s; run(g, 1); assert.equal(g.grill[0].s, s); settle(g); run(g, 32); assert.equal(S.cookedAt(g.grill[0].s), 'burnt'); g.key('KeyZ'); assert.ok(!g.grill[0]); assert.equal(g.binned, 1);
  let stars = 0; for (let k = 0; k < 30; k++) { const h = deepGame(prng(k + 60), lvl(2)), pr = KEYS(h); while (!h.over) { settle(h); if (!h.over) planned(h, full(me(h).q), pr); } stars += h.result.skill; } assert.ok(stars >= 27, 'a child who plans gets the third star: ' + stars);
  let lone = 0; for (let k = 0; k < 30; k++) lone += play(2, 6, k + 60, KEYS).r.skill; assert.equal(lone, 0, 'one after the other does not');
});
test('café: level 3: the order closes, asking again is free, the second time she yawns', () => {
  const g = deepGame(prng(31), lvl(3)); run(g, 1); const q = me(g).q, A = atOf(3).guest(0), has = () => frame(g, 4).some((x) => x.includes(q.text.split(' ').slice(0, 3).join(' '))); assert.ok(has()); g.key('Digit1'); assert.ok(!me(g).open && !has()); g.click(A.x + 50, A.y + 90); assert.ok(me(g).open && has()); assert.equal(g.yawns, 0); g.key('Digit1'); assert.ok(!me(g).open); g.hear(); assert.equal(g.yawns, 1); assert.ok(me(g).yawn > 0); assert.ok(frame(g, 5).includes('Yawn…')); g.key('Digit1'); g.hear(); assert.equal(g.yawns, 1, 'one guest yawns once');
  g.key('ArrowDown'); assert.equal(g.cur, 1); assert.ok(me(g).open); while (!g.over) { settle(g); if (!g.over) make(g, full(me(g).q), KEYS(g)); } assert.ok(g.result.goal && g.result.clean && !g.result.skill);
});
test('café: every place to press is big enough for a finger and apart from the others', () => {
  for (let l = 1; l <= 3; l++) { const A = atOf(l), n = l > 1 ? 2 : 1, common = [...Array(n)].map((_, i) => A.guest(i)).concat([0, 1, 2, 3].map(A.tab), [A.bin, A.serve, HEAR_HIT], l > 1 ? [0, 1, 2].map(A.raw).concat([0, 1].map(A.fire)) : []); for (const extra of [[0, 1, 2, 3, 4, 5].map(A.food), [0, 1, 2, 3].map(A.dish)]) { const all = [...common, ...extra]; all.forEach((a, i) => { assert.ok(a.w >= 44 && a.h >= 44, JSON.stringify(a)); assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= 560 && a.y + a.h <= 560); all.forEach((b, j) => { if (i < j) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, JSON.stringify([a, b])); }); }); } }
});
test('café: a double press, an empty plate, keys on a message, the voice, leaving', () => {
  const lv = lvl(1), g = withLevel(deepGame(prng(1), lv), 'cafe', lv); g.key('Enter'); assert.ok(!g.shown); run(g, 1); assert.equal(lastSaid(), clean(me(g).q.text)); g.key('Enter'); assert.match(g.tip.line, /dish/); g.key('Digit1'); g.key('Enter'); assert.match(g.tip.line, /no food/); const p = KEYS(g), q = me(g).q; p.empty(); p.dish(S.DISHES.indexOf(q.dish)); for (const f of q.fill) p.food(S.SHELF[q.dish].indexOf(f)); g.key('Enter'); g.key('Enter'); assert.equal(g.n, 1); assert.ok(g.shown); for (let i = 0; i < 200 && g.shown; i++) { run(g, 0.05); if (g.shown && g.shown.min <= 0) g.key('Enter'); } assert.equal(me(g).no, 2); assert.equal(g.tip, null, 'Enter that closes the message does not serve the next plate'); g.key('Enter'); assert.equal(g.n, 1);
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); ar.game = g; ar.key('KeyR'); ar.key('Escape'); assert.equal(out[0], null, 'leaving in the middle keeps nothing');
});
test('café: the helper, other orders next time, the pictures, the length of a visit', () => {
  const h = play(3, 8, 5, KEYS, { helper: true, look: true }).r; assert.ok(h.helper && h.goal && !h.skill); const a = deepGame(prng(1), lvl(2, 6, { helper: true })); run(a, 1); a.key('Digit7'); run(a, 7); assert.equal(S.cookedAt(a.grill[0].s), 'right', 'as fast as without help'); run(a, 60); assert.equal(S.cookedAt(a.grill[0].s), 'well', 'nothing burns'); for (const f of S.FRAMES) { const r = prng(3), q = S.makeOrder(f.id, S.makeMenu(r), r); for (const m of S.helpMarks(q)) assert.ok(q.text.includes(m), f.id + m); }
  let same = 0; for (let k = 0; k < 40; k++) { const A = deepGame(prng(k), lvl(1)), ids = A.orders.map((q) => q.id), st = { ...lvOf({}, 'cafe'), seen: ids }; const B = deepGame(prng(k + 500), lvl(1, 6, { st })); same += B.orders.filter((q) => ids.includes(q.id)).length; } assert.ok(same / 40 < 3.2, `${same / 40} old orders in a new visit`);
  const f = fakeCanvas(); for (let l = 1; l <= 3; l++) for (const t of [0, 1.2, 2.4, 3.6]) deepGame(prng(1), lvl(l)).ideaPic(f.ctx, t); MAP.scene(f.ctx, 1, ''); MAP.scene(f.ctx, 2, 'sky'); assert.equal(MAP.look, 'chef');
  // a second for a word, 6 s to think, 2 s for each food, and the messages: about what a child needs
  for (let level = 1; level <= 3; level++) { let sum = 0; for (let k = 0; k < 20; k++) { const g = deepGame(prng(k), lvl(level)); let t = 0; const go = g.update; g.update = (d) => { t += d; go(d); }; while (!g.over) { settle(g); if (g.over) break; const q = me(g).q; run(g, q.text.split(' ').length * 1 + 6 + q.fill.length * 2, 0.1); make(g, full(q), KEYS(g)); } sum += t; } const min = sum / 20 / 60; assert.ok(min > 1.6 && min < 7, `level ${level}: ${min.toFixed(1)} min`); if (process.env.VISITS) console.log(`level ${level}: ${min.toFixed(1)} minutes`); }
});
test('café: the old café still runs for old calls', () => { const g = cafeGame(prng(1), 1); g.click(236 + 79 * 2 + 5, 110); assert.equal(g.dish, 'pizza'); assert.equal(g.done(), null); });
