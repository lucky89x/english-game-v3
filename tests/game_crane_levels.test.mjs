// Quayside Crane with levels (core/deep/crane.js, ui/deep/crane*.js): node --test tests/game_crane_levels.test.mjs
// 1 rows, words, map; 2 every order of levels 2 and 3 read again by a second reader who knows only the words; 3 players made of rules on the real board;
// 6 levels 4 and 5: every line of a plan read again by a second reader, the exact list of right answers, players, hands;  4 the surprises; 5 mistakes, keys and finger, leaving, helper, old saves. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/core/deep/crane.js';
import * as C from '../src/core/crane.js';
import * as A from '../src/ui/deep/crane_art.js';
import { deepGame, LINES, MAP } from '../src/ui/deep/crane.js';
import * as C3 from '../src/ui/deep/crane_art3.js';
import { IDEAS, PRAISE } from '../src/ui/deep/crane_art2.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { levelMap, withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const N = +process.env.VISITS || 200, GRADES = [6, 8], NEW = [2, 3], PLAN = [4, 5], none = new Set(), ROWS = R.ALL;
const lvl = (level, grade = 6, o = {}) => ({ id: 'crane', level, grade, rows: ROWS, st: lvOf({}, 'crane', 5), helper: false, first: false, ...o });
/** n visits of orders: fn(order, site, k). The site is played on as the board does it. */
function each(level, grade, n, fn) {
  let empty = 0, other = 0; const rnd = prng(level * 100 + grade); for (let v = 0; v < n; v++) { const plan = R.MAKERS[level].plan(grade >= 8, rnd); let site = null;
    for (let k = 0; k < 8; k++) { if (!site || R.newAt(k)) site = R.siteFor(level, grade >= 8, plan, k, rnd); R.refill(site, rnd); let o = R.makeOrder(level, site, plan, k, rnd); if (!o) { empty += 1; for (let i = 0; i < 12 && !o; i++) { site = R.siteFor(level, grade >= 8, plan, k, rnd); o = R.makeOrder(level, site, plan, k, rnd); } } assert.ok(o, `no order: ${plan[k]}`); site.cat = null; if (o.kind !== plan[k]) other += 1; fn(o, site, k); if (o.cat !== undefined) site.cat = o.cat; for (const s of o.steps) { const at = R.accepts(site, s.goal, s.load); assert.ok(at.length, o.text); R.lay(site, s.load, at[Math.floor(rnd() * at.length)]); } site.cat = null; } }
  if (level === 2) assert.ok(other <= n * 8 * 0.005, `${other} orders of another kind than the plan says`);
  assert.ok(empty <= n * 8 * 0.005, `${empty} times the board had to bring a new site`);
}

test('crane: the rows, the helper, the map, the words', () => {
  goodLevels(ROWS); assert.equal(R.LEVELS.length, 5); goodLine(R.HELPER.en); assert.ok(R.HELPER.vi.length <= 130); assert.equal(IDEAS.length, 5); for (const s of PRAISE) goodLine(s, 80);
  for (const top of [1, 3, 5]) { const m = levelMap(ROWS, lvOf({ mini: { lv: { crane: { top, stars: [3, 1, 0], got: [7, 1, 0], pts: [120, 90, 0] } } } }, 'crane', 5), { ...MAP, name: 'Gus' }); frame(m, 1); assert.ok(m.info()); } const { ctx } = fakeCanvas(); for (const h of [false, true]) for (const i of IDEAS) i(ctx, 1.2, h);
});
for (const level of NEW) for (const grade of GRADES) test(`crane level ${level}, grade ${grade}: every line is good English of known words`, () => {
  const seen = new Set(), say = (s, max) => { if (seen.has(s)) return; seen.add(s); goodLine(s, max); }; let long = 0;
  each(level, grade, 60, (o, site) => { for (const m of o.msgs || [{ text: o.text, marks: o.marks }]) { say(m.text, 158); long = Math.max(long, m.text.length); for (const w of m.marks) assert.ok(m.text.toLowerCase().includes(w.toLowerCase()), `${w} | ${m.text}`); } if (o.whyOrder) say(o.whyOrder, 104); if (o.why) say(o.why, 104);
    for (const s of site.quay.filter((q) => q.load)) for (const p of R.placesOf(site, s.load)) { const r = R.judge(site, o, s.load, p.i, []); if (!r.ok) { say(r.text, 124); for (const w of R.marksFor(site, o, r.what, s.load, [])) if (level === 2) assert.ok(o.text.toLowerCase().includes(w.toLowerCase()), `${w} | ${o.text}`); } } });
  const rnd = prng(3), t = R.tryOrder(R.siteFor(level, grade >= 8, R.MAKERS[level].plan(grade >= 8, rnd), 0, rnd), level, rnd); for (const m of t.msgs || [t]) say(m.text, 100); assert.ok(long > 50);
});

// ---------------------------------------------------------------- the second reader: only words, the picture and the clock times
const EN = (l) => R.nameOf(l), ITEMS = Object.entries(C.THINGS).map(([id, t]) => [t.en, id]);
const isRoom = (h, r) => { const q = h.rooms[r]; return q.owner ? `${q.owner}'s bedroom` : q.id === 'living' ? 'the living room' : `the ${q.id}`; };
function readLoad(site, s) {
  const on = site.quay.filter((q) => q.load), by = [...on].sort((a, b) => a.kg - b.kg), kg = (en) => on.find((q) => EN(q.load) === en).kg; let m;
  if (/the heaviest thing/.test(s)) return by.at(-1).load; if (/the lightest thing/.test(s)) return by[0].load; const one = (f) => { const l = on.filter(f); assert.equal(l.length, 1, `${s}: ${l.map((q) => q.load)}`); return l[0].load; };
  if ((m = /twice as heavy as the (\w+)/.exec(s))) return one((q) => q.kg === 2 * kg(m[1])); if ((m = /lighter than the (\w+) but heavier than the (\w+)/.exec(s))) return one((q) => q.kg < kg(m[1]) && q.kg > kg(m[2])); if ((m = /heavier than the (\w+) but not as heavy as the (\w+)/.exec(s))) return one((q) => q.kg > kg(m[1]) && q.kg < kg(m[2]));
  const hit = on.filter((q) => new RegExp(`the ${EN(q.load)}\\b`).test(s)); assert.equal(hit.length, 1, `${s}: ${hit.map((q) => q.load)}`); return hit[0].load;
}
/** The places the words allow, for this load. */
function readPlace(site, s, load) {
  const free = R.placesOf(site, load), id = (en) => ITEMS.find(([n]) => n === en)[1]; let m;
  if (site.hard) {
    const bs = site.fleet.boats, by = (k) => [...bs].sort((a, b) => a[k] - b[k]); const b = (m = /the (red|blue|green) boat/.exec(s)) ? m[1] : /leaves first/.test(s) ? by('time')[0].id : /leaves last/.test(s) ? by('time')[2].id : /longest boat/.test(s) ? by('len')[2].id : /shortest boat/.test(s) ? by('len')[0].id : null; assert.ok(b, s); return free.filter((p) => site.fleet.places[p.i].boat === b).map((p) => p.i);
  }
  const S = site.house.slots, own = (slot, who) => !who || site.house.rooms[slot.room].owner === who, side = (p, k) => S[p.i + k] && S[p.i + k].room === S[p.i].room ? S[p.i + k].item : null;
  if ((m = /between the ([a-z -]+?) and the ([a-z -]+?)(?: in (.+?))?[.,!]?$/i.exec(s))) return free.filter((p) => !p.y && [side(p, -1), side(p, 1)].sort().join() === [id(m[1]), id(m[2])].sort().join() && (!m[3] || isRoom(site.house, S[p.i].room) === m[3])).map((p) => p.i);
  if ((m = /next to (?:the|(\w+)'s) ([a-zA-Z -]+?)(?:[.,!]|$)/.exec(s))) return free.filter((p) => (side(p, -1) === id(m[2]) || side(p, 1) === id(m[2])) && own(S[p.i], m[1]) && !p.y).map((p) => p.i);
  if ((m = /\bon (?:the|(\w+)'s) ([a-zA-Z -]+?)(?:[.,!]|$)/.exec(s))) return free.filter((p) => p.y > 0 && S[p.i].item === id(m[2]) && own(S[p.i], m[1])).map((p) => p.i);
  if ((m = /\b(?:to|in) (the kitchen|the living room|\w+'s bedroom)/.exec(s))) return free.filter((p) => isRoom(site.house, S[p.i].room) === m[1]).map((p) => p.i); assert.fail('no place: ' + s);
}
/** The two halves of a level 2 order: [what is done first, what comes second]. */
function readOrder(s) {
  let m; const t = s.replace(/\.$/, '');
  if ((m = /^(.+), then (.+)$/.exec(t))) return [m[1], m[2]]; if ((m = /^(.+), but (.+) first$/.exec(t))) return [m[2], m[1]]; if ((m = /^After (.+), (put|take) (.+)$/.exec(t))) return [m[1], m[3]]; if ((m = /^Before (.+), (put|take) (.+)$/.exec(t))) return [m[3], m[1]];
  if ((m = /^Don't (.+) until (.+)$/.exec(t))) return [m[2], m[1]]; if ((m = /^Once (.+), (load|take) (.+)$/.exec(t))) return [m[1], m[3]]; if ((m = /^(.+)\. Don't start with the (\w+(?: \w+)?)$/.exec(t))) { const two = m[1].split(/ and (?=put|take)/); return two[0].includes(m[2]) ? [two[1], two[0]] : two; } if ((m = /^(.+) after you (?:have )?(.+)$/.exec(t))) return [m[2], m[1]]; assert.fail('no order: ' + s); return [];
}
/** Three loads: every order in which they can go; the words after the places leave exactly one. */
function readThree(site, s) {
  const at = {}, [head, tail] = s.split(/\. (?=The|Neither)/), part = (t) => t.replace(/^(Take|Put|Load) /, '').split(site.hard ? ', and ' : /, | and /); let m;
  for (const p of part(head)) { m = /^the (.+?)(?: and the (.+?))? (to|on|next to|onto) (.+)$/.exec(p); assert.ok(m, p); for (const n of [m[1], m[2]].filter(Boolean)) { const l = site.quay.find((q) => q.load && EN(q.load) === n).load; at[l] = readPlace(site, `${m[3]} ${m[4]}.`, l); } }
  const L = Object.keys(at), all = L.flatMap((a) => L.filter((b) => b !== a).map((b) => [a, b, L.find((c) => c !== a && c !== b)])), pos = (o, n) => o.findIndex((l) => EN(l) === n); assert.equal(L.length, 3, s);
  const test = (m = /^The (.+) goe?s? last\. Don't start with the (.+)\.$/.exec(tail)) ? (o) => pos(o, m[1]) === 2 && pos(o, m[2]) !== 0 : (m = /^The (.+) goe?s? after the (.+) but before the (.+)\.$/.exec(tail)) ? (o) => pos(o, m[2]) < pos(o, m[1]) && pos(o, m[1]) < pos(o, m[3]) : (m = /^Neither the (.+) nor the (.+) can go first, and the (.+) can't go last\.$/.exec(tail)) ? (o) => pos(o, m[1]) && pos(o, m[2]) && pos(o, m[3]) !== 2 : assert.fail(tail), ok = all.filter(test);
  assert.equal(ok.length, 1, s); return ok[0].map((l) => ({ load: l, at: at[l] }));
}
const same = (a, b, s) => { assert.deepEqual([...a].sort((x, y) => x - y), [...b].sort((x, y) => x - y), s); assert.ok(a.length, s); };
for (const grade of GRADES) test(`crane level 2, grade ${grade}: the words alone give the loads, their order and their places; the wrong order is really wrong`, () => {
  const kinds = new Set(); each(2, grade, 200, (o, site) => {
    kinds.add(o.id); const t = o.text, all = (s) => R.accepts(site, s.goal, s.load);
    if (o.kind === 'both') { for (const s of o.steps) { assert.ok(t.includes(`the ${EN(s.load)}`)); if (site.hard) { const no = [...t.matchAll(/the (red|blue|green) boat/g)].map((m) => m[1]); assert.equal(new Set(no).size, 2); same(all(s), R.placesOf(site, s.load).filter((p) => !no.includes(site.fleet.places[p.i].boat)).map((p) => p.i), t); } else same(all(s), readPlace(site, t, s.load), t); } assert.ok(o.free); return; }
    if (o.kind === 'three') { const r = readThree(site, t); assert.deepEqual(r.map((q) => q.load), o.steps.map((s) => s.load), t); r.forEach((q, i) => same(all(o.steps[i]), q.at, t)); assert.ok(!o.free && o.named.some((l, i) => l !== o.steps[i].load), t); for (const i of [1, 2]) assert.equal(R.judge(site, o, o.steps[i].load, all(o.steps[i])[0], []).what, 'order'); assert.equal(R.judge(site, o, o.steps[2].load, all(o.steps[2])[0], [o.steps[0].load]).what, 'order'); return; }
    if (o.kind === 'cat') { const L = readLoad(site, t), [a, b] = site.hard ? t.split(', unless ') : t.split('. If '); assert.equal(L, o.steps[0].load); const p1 = readPlace(site, a, L), p2 = readPlace(site, b.slice(b.indexOf(site.hard ? 'use ' : 'put ')), L); assert.ok(!p1.some((i) => p2.includes(i))); const there = site.hard ? site.fleet.places[o.cat].boat === o.g1.boat : p1.includes(o.cat); assert.equal(there, o.here, t); assert.ok(!p2.includes(o.cat)); if (site.hard) assert.ok(site.fleet.places[o.cat].boat !== o.g2.boat); same(all(o.steps[0]), there ? p2 : p1, t); return; }
    const [x, y] = readOrder(t), a = readLoad(site, x), b = readLoad(site, y); assert.deepEqual([a, b], o.steps.map((s) => s.load), t); same(all(o.steps[0]), readPlace(site, x, a), t); assert.ok(!o.free);
    for (const i of all(o.steps[0])) { const s2 = JSON.parse(JSON.stringify(site)); R.lay(s2, a, i); const now = readPlace(s2, y, b); same(R.accepts(s2, o.steps[1].goal, b), now, t); assert.equal(R.judge(s2, o, b, now[0], [a]).ok, true); if (site.hard) assert.equal(readLoad(s2, y), b, t); }
    for (const p of R.placesOf(site, b)) assert.equal(R.judge(site, o, b, p.i, []).what, 'order'); for (const q of site.quay) if (q.load && q.load !== a && q.load !== b) assert.equal(R.judge(site, o, q.load, R.placesOf(site, q.load).map((p) => p.i)[0] ?? 0, []).what, 'load');
  }); assert.ok(kinds.size >= 7, [...kinds].join());
});
for (const grade of GRADES) test(`crane level 3, grade ${grade}: the messages one after the other give exactly one load and its places; the old order and the parrot are wrong`, () => {
  const kinds = new Set(); let birds = 0, mids = 0; each(3, grade, 200, (o, site, k) => {
    kinds.add(o.id); const gus = o.msgs.filter((m) => m.by === 'gus').map((m) => m.text), bird = o.msgs.filter((m) => m.by === 'polly').map((m) => m.text), all = o.msgs.map((m) => m.text).join(' | '); assert.equal(bird.length, k >= 4 ? 1 : 0); assert.ok(o.msgs.length <= 4 && o.msgs[0].by === 'gus'); if (bird.length && o.msgs.at(-1).by !== 'polly') { mids += 1; assert.equal(o.msgs.at(-2).by, 'polly'); }
    const L = readLoad(site, gus[0]), first = readPlace(site, gus[0], L); let load = L, at = first; same(first, R.accepts(site, o.first.goal, L), all);
    for (const s of gus.slice(1)) {
      let m; if (/right the first time|still the same/.test(s)) { at = first; load = L; continue; }
      if ((m = /I need (.+?)(?:\.|!)/.exec(s))) { load = readLoad(site, m[1]); assert.match(s, /in the same place|Same boat/); at = readPlace(site, gus[0], load); continue; }
      if (site.hard) {
        const bs = site.fleet.boats, was = bs.find((b) => b.id === site.fleet.places[at[0]].boat), next = (key, d) => { const l = [...bs].sort((a, b) => a[key] - b[key]); return l[l.indexOf(was) + d]; }; let b = null;
        if ((m = /The one to the (left|right) of it/.exec(s))) b = bs[bs.indexOf(was) + (m[1] === 'left' ? -1 : 1)]; else if (/leaves too early/.test(s)) b = next('time', 1); else if (/leaves too late/.test(s)) b = next('time', -1); else if (/too short/.test(s)) b = next('len', 1); else if (/too long/.test(s)) b = next('len', -1);
        at = b ? R.placesOf(site, load).filter((p) => site.fleet.places[p.i].boat === b.id).map((p) => p.i) : readPlace(site, s, load); continue;
      }
      const S = site.house.slots, near = S[at[0]], item = /on (?:the|\w+'s) (.+?)\./.exec(gus[0]), beside = /next to (?:the|\w+'s) (.+?)\./.exec(gus[0]);
      if (/not next to .+\. On top of it/.test(s)) { at = readPlace(site, `on the ${beside[1]}.`, load).filter((i) => S[i].room === near.room); continue; } if (/not on .+! Next to it/.test(s)) { at = readPlace(site, `next to the ${item[1]}.`, load).filter((i) => S[i].room === near.room); continue; }
      if ((m = /(I mean|Next to) the ([a-z -]+?) in the same room/.exec(s))) { at = readPlace(site, `${m[1] === 'Next to' ? 'next to' : 'on'} the ${m[2]}.`, load).filter((i) => S[i].room === near.room); continue; }
      at = readPlace(site, s, load);
    }
    assert.equal(load, o.steps[0].load, all); same(at, R.accepts(site, o.steps[0].goal, load), all); if (!['r_keep', 'r_right'].includes(o.id) && load === L) assert.ok(!first.some((i) => at.includes(i)), all);
    if (bird.length) { birds += 1; const x = o.old; assert.ok(x.load !== load || !R.accepts(site, x.goal, load).some((i) => at.includes(i)), 'the parrot is right: ' + all); assert.ok(bird[0].toLowerCase().includes(x.load !== load ? EN(x.load) : R.where(site, x.goal).toLowerCase()), all); }
  }); assert.ok(kinds.size >= 7 && birds === 800 && mids === 200, [...kinds].join());
});
test('crane level 2: "after" and "before" are used both ways, and the first load is named first in about half of the orders', () => {
  for (const grade of GRADES) { let first = 0, n = 0; each(2, grade, 100, (o) => { if (o.free || o.kind === 'three') return; n += 1; const [x] = readOrder(o.text); if (o.text.indexOf(x) < 8) first += 1; }); assert.ok(first / n > 0.25 && first / n < 0.7, `${first / n}`); }
});

// ---------------------------------------------------------------- players on the real board
const mapX = (g, x) => A.STRIP.x + x * A.STRIP.w / g.site.width, pick = (a, r) => a[Math.floor(r() * a.length)], any = (g, l, r) => { const p = R.placesOf(g.site, l); return p.length ? pick(p, r).i : 'none'; }, into = (g, s, r) => { const a = R.accepts(g.site, s.goal, s.load); return a.length ? pick(a, r) : any(g, s.load, r); };
/** One visit. brain(g, rnd) gives { load, i }; think: seconds before an action; read: seconds for a letter; sloppy: how often the load still swings. */
function visit(g, brain, rnd, { think = 1.2, read = 0, sloppy = 0, dt = 0.05, max = 900, still = false } = {}) {
  let t = 0, wait = 0, job = null, msg = null; const what = {};
  while (!g.done() && t < max) {
    g.update(dt, none); t += dt; wait -= dt; if (g.ph === 'end' || still) continue;
    if (g.ph === 'news' || g.shown) { if (g.shown && !g.shown.seen) { g.shown.seen = true; what[g.shown.what || 'ok'] = (what[g.shown.what || 'ok'] || 0) + 1; } job = null; if (wait <= 0 && (g.ph === 'news' ? g.news.t > 1.2 : g.shown.min <= 0)) { g.key('Enter'); wait = think; } continue; }
    if (g.ph !== 'drive' || g.lift || g.fall || g.busy() || g.calm > 0) continue; if (msg !== g.msg) { msg = g.msg; wait = Math.max(wait, think + read * msg.text.length); job = null; } if (wait > 0) continue;
    if (!job) { job = brain(g, rnd); job.loose = rnd() < sloppy; wait = think * 0.5; continue; }
    const drive = (x, near, slow) => { if (Math.abs(g.s.x - x) < near && slow) { g.key('Space'); return true; } if (g.goal === null && Math.abs(g.s.x - x) >= Math.min(near, 10)) { g.down(mapX(g, x), 500); g.up(); wait = 0.3; } return false; }, slow = Math.abs(g.s.v) < 40;
    if (!g.carry) { const q = g.site.quay.find((z) => z.load === job.load); if (!q) { job = null; continue; } if (drive(q.x, 12, slow)) wait = 0.25 + think * 0.2; continue; }
    if (g.carry.load !== job.load || job.i === 'none') { if (drive(g.site.quay.find((z) => !z.load).x, 25, slow)) { wait = 0.5; job = null; } continue; } if (job.i === null || job.i === undefined) { job = { ...job, ...brain(g, rnd) }; continue; }
    if (drive(A.placeAt(g.site, job.i).x, 10, slow && C.swingOf(g.s, C.ROPE[g.k < 3 ? 0 : 1].rope) < (job.loose ? 16 : 6.5))) { wait = 0.5; job = null; }
  }
  return { ...(g.done() || { open: true }), t, what };
}
/** The two loads as they are mentioned, one after the other. */
const mention = (o) => { if (!o.steps[1]) return o.steps; if (o.named) return o.named.map((l) => o.steps.find((s) => s.load === l)); const [x] = o.kind === 'both' ? [''] : readOrder(o.text); return !x || o.text.indexOf(x) < 8 ? o.steps : [o.steps[1], o.steps[0]]; }, left = (g, l) => l.find((s) => !g.got.includes(s.load));
const BRAIN = {
  reader: (g, r) => { if (!g.carry && g.msgs.length) return { load: (g.q.first || g.q.steps[0]).load, i: null }; const s = left(g, g.q.steps); return { load: s.load, i: g.carry ? into(g, s, r) : null }; },
  random: (g, r) => { const l = g.carry ? g.carry.load : pick(g.site.quay.filter((q) => q.load), r).load; return { load: l, i: g.carry ? any(g, l, r) : null }; },
  blind: (g, r) => { const w = g.site.quay.filter((q) => q.load && g.q.text.includes(EN(q.load)) && !g.got.includes(q.load)).map((q) => q.load), l = g.carry ? g.carry.load : w.length ? pick(w, r) : pick(g.site.quay.filter((q) => q.load), r).load; return { load: l, i: g.carry ? any(g, l, r) : null }; },
  // level 2: right loads and places in the order of the sentence, "if" not understood; level 3: does what was said last, by anybody
  half: (g, r) => { const o = g.q; if (o.msgs) { if ((!g.carry && g.msgs.length) || !o.old) return BRAIN.reader(g, r); const s = g.msg.by === 'polly' ? o.old : o.steps[0]; return { load: s.load, i: g.carry ? into(g, s, r) : null }; } const s = left(g, mention(o)), goal = o.g1 && r() < 0.5 ? o.g1 : s.goal; return { load: s.load, i: g.carry ? into(g, { load: s.load, goal }, r) : null }; },
  first: (g, r) => { const s = g.q.first || g.q.steps[0]; return { load: s.load, i: g.carry ? into(g, s, r) : null }; },
};
for (const level of NEW) for (const grade of GRADES) test(`crane level ${level}, grade ${grade}: the players of the plan (${N} visits each) and the length of a visit`, () => {
  const rates = bots((name, rnd) => { const g = deepGame(rnd, lvl(level, grade)); return name === 'still' ? visit(g, BRAIN.random, rnd, { still: true, max: 900 }) : visit(g, BRAIN[name], rnd); }, N, ['random', 'blind', 'half', 'reader'], level + grade); assert.deepEqual(botFaults(rates), [], JSON.stringify(rates));
  assert.equal(visit(deepGame(prng(2), lvl(level, grade)), null, prng(1), { still: true, max: 1500 }).score || 0, 0); if (level === 3) { let w = 0; for (let i = 0; i < 60; i++) if (visit(deepGame(prng(i), lvl(level, grade)), BRAIN.first, prng(i)).goal) w += 1; assert.equal(w, 0, 'only the first message'); }
  // a child who reads slowly, thinks 2.6 seconds, sometimes lets go too early and is wrong now and then
  let good = 0, time = 0, top = 0, stars = 0; const n = Math.max(80, N / 4); for (let i = 0; i < n; i++) { const r = visit(deepGame(prng(i * 7 + 1), lvl(level, grade, { first: true })), (g, q) => (g.k >= 0 && q() < 0.045 ? BRAIN.blind(g, q) : BRAIN.reader(g, q)), prng(i + 50), { think: 2.6, read: 0.08, sloppy: 0.12 }); if (r.goal) good += 1; if (r.skill) stars += 1; time += r.t / 60; top = Math.max(top, r.t / 60); }
  assert.ok(good / n >= 0.85, `the slow child: ${good / n}`); assert.ok(time / n > 3.8 && top < 8, `minutes: ${(time / n).toFixed(1)}, longest ${top.toFixed(1)}`); assert.ok(stars / n > 0.3);
});

// ---------------------------------------------------------------- the surprises, mistakes, hands
/** Plays until `stop` is true (or the end). */
const until = (g, stop, brain = BRAIN.reader, seed = 5) => { const rnd = prng(seed), done = g.done; g.done = () => (stop(g) ? { stop: true } : done()); const r = visit(g, brain, rnd, { think: 0.4 }); g.done = done; return !!r.stop; };
test('crane level 2: every visit has the gull and two sleeping cats, one of them on the first place; the gull pays for a soft landing and never costs an order', () => {
  for (const grade of GRADES) for (let s = 0; s < 12; s++) { const g = deepGame(prng(s), lvl(2, grade)), cats = []; let gull = 0, was = null; const rnd = prng(s), done = g.done, look = () => { if (g.gull && was !== g.gull && g.gull.st === 'thanks') gull += 1; was = g.gull; if (g.cat && g.cat.t < 0.06) cats.push(g.q.here); return done(); }; g.done = look; const r = visit(g, BRAIN.reader, rnd); assert.ok(r.clean); assert.equal(gull, 1); assert.deepEqual([...new Set(cats)].sort(), [false, true]); assert.equal(r.pts, 130); }
  const g = deepGame(prng(3), lvl(2)); assert.ok(until(g, () => g.gull && g.gull.st === 'sit')); g.s.w = 6; const k = g.right; g.s.x = A.placeAt(g.site, R.accepts(g.site, g.q.steps[0].goal, g.carry.load)[0]).x; g.act(); run(g, 1.2); assert.ok(g.rough === 1 && (!g.gull || g.gull.st === 'off')); assert.equal(g.right, k); assert.ok(g.pts % 10 !== 9);
});
test('crane level 3: the news of the parrot comes once, before order 5; the load cannot be lost while the radio talks; R brings back Gus, not Polly', () => {
  for (const grade of GRADES) {
    const g = deepGame(prng(8), lvl(3, grade)); assert.ok(until(g, () => g.ph === 'news')); assert.equal(g.k, 4); goodLine(g.news.text, 120); frame(g, 1); run(g, 1.3); g.key('Enter'); g.update(0.05, none); g.clear = true;
    const l = g.q.first.load, q = g.site.quay.find((z) => z.load === l); run(g, 1.4); g.s.x = q.x; g.act(); assert.ok(g.lift); run(g, 1); assert.ok(g.carry && g.busy()); g.s.x = 420; g.act(); assert.ok(!g.fall && g.carry && g.tip, 'only a tip while the radio talks'); const left0 = g.left; run(g, 0.5); assert.equal(g.left, left0, 'the clock waits');
    for (let i = 0; i < 400 && g.busy(); i++) g.update(0.05, none); assert.equal(g.msg.by, g.q.msgs.at(-1).by); assert.ok(g.q.msgs.some((m) => m.by === 'polly')); frame(g, 1); const gus = g.q.msgs.filter((m) => m.by === 'gus').at(-1).text; g.hear(); assert.equal(g.msg.text, gus); assert.equal(g.line, gus); frame(g, 1); const all = g.q.msgs.filter((m) => m.by === 'gus').map((m) => m.text), seen = [g.msg.text]; for (let i = 1; i < all.length; i++) { g.hear(); seen.unshift(g.msg.text); frame(g, 1); } assert.deepEqual(seen, all, 'R goes back through all messages'); g.hear(); assert.equal(g.msg.text, gus);
  }
});
test('crane: a load may be put back on the quay without a mistake; three mistakes have three reasons; the crane then does the work and the site stays right', () => {
  for (const level of NEW) for (const grade of GRADES) { const seen = new Set(); for (let s = 0; s < 40; s++) { const g = deepGame(prng(s * 3 + 1), lvl(level, grade)), rnd = prng(s); run(g, 1); g.act(); const q = pick(g.site.quay.filter((z) => z.load), rnd), l = q.load; run(g, 0.5); g.s.x = q.x; g.s.v = 0; g.tip = null; g.act(); assert.ok(g.lift); run(g, 1.2); for (let i = 0; i < 400 && g.busy(); i++) g.update(0.05, none);
    g.s.x = q.x; g.s.a = 0; g.s.w = 0; g.s.v = 0; g.act(); run(g, 1); assert.equal(q.load, l); assert.equal(g.marks.length, 0, 'putting it back is free'); assert.equal(g.rough, 0);
    const g2 = deepGame(prng(s * 3 + 1), lvl(level, grade)); assert.ok(until(g2, () => g2.shown && !g2.shown.ok, BRAIN.random, s)); const o = g2.q, shown = g2.shown; seen.add(shown.what); frame(g2, 1); g2.act(); assert.equal(g2.shown, shown); while (g2.shown === shown) { g2.update(0.05, none); } for (const st of o.steps) { const at = g2.site.hard ? g2.site.fleet.places.filter((p) => p.load === st.load) : g2.site.house.slots.filter((z) => z.top === st.load || (z.item === st.load && !z.own)); if (g2.site.gone.includes(st.load)) { assert.equal(at.length, 1, o.text); if (at[0].item) { if (at[0].top) at[0].top = null; else at[0].item = null; } assert.ok(R.fits(g2.site, st.goal, st.load, at[0].i), o.text); } assert.ok(!g2.site.quay.some((z) => z.load === st.load && g2.site.gone.includes(z.load))); } }
    assert.ok(seen.size >= 2, [...seen].join()); }
});
test('crane: every picture of a visit can be drawn, with right and wrong answers; the game draws before its first step', () => {
  for (const level of [1, ...NEW]) for (const grade of GRADES) { const e = deepGame(prng(1), lvl(level, grade, { first: true })); if (level > 1) frame(e, 0); else { const f = fakeCanvas(); e.draw(f.ctx, 560, 560, 0); } if (level === 1) continue; for (const [b, helper] of [['reader', false], ['random', true]]) { const g = deepGame(prng(level * 9 + grade), lvl(level, grade, { first: true, helper })); let n = 0; const done = g.done; g.done = () => { if (n++ % 9 === 0) { frame(g, g.t); assert.ok(g.info().length < 30, g.info()); } return done(); }; const r = visit(g, BRAIN[b], prng(3)); assert.ok(!r.open); assert.equal(!!r.helper, helper); if (helper) assert.ok(!r.skill); assert.ok(r.miss.length <= 6); } }
});
test('crane: with the keys only, and with one finger that holds; a second press never answers twice; keys during a movement', () => {
  for (const level of NEW) for (const grade of GRADES) for (const hand of ['keys', 'hold']) {
    const g = deepGame(prng(31), lvl(level, grade)), rnd = prng(2); let t = 0, job = null, held = new Set(), down = false; const press = () => { if (hand === 'keys') g.key('Space'); else { if (down) { g.up(); down = false; } g.down(A.BTN.x + 20, A.BTN.y + 20); g.up(); } };
    while (!g.done() && t < 600) { g.update(1 / 30, held); t += 1 / 30; held = new Set(); if (g.ph === 'news' ? g.news.t > 1.1 : g.shown && g.shown.min <= 0) { if (hand === 'keys') g.key('Enter'); else { g.down(490, 490); g.up(); } job = null; continue; } if (g.ph !== 'drive' || g.lift || g.fall || g.busy() || g.shown || g.calm > 0) { if (down) { g.up(); down = false; } if (g.lift || g.fall) job = null; continue; }
      if (!job || (g.carry && job.i === null)) job = BRAIN.reader(g, rnd); if (g.carry && g.carry.load !== job.load) job.i = null; const back = g.carry && g.carry.load !== job.load, x = !g.carry ? g.site.quay.find((q) => q.load === job.load).x : back ? g.site.quay.find((q) => !q.load).x : A.placeAt(g.site, job.i).x, dx = x - g.s.x;
      if (Math.abs(dx) < 9 && Math.abs(g.s.v) < 40 && (!g.carry || back || C.swingOf(g.s, 150) < 6)) { press(); press(); press(); job = null; continue; }
      if (hand === 'keys') { if (Math.abs(dx) > Math.max(5, g.s.v * g.s.v / 1280 + 4)) held.add(dx > 0 ? 'ArrowRight' : 'ArrowLeft'); } else { const sx = Math.max(3, Math.min(557, (x - g.cam) * A.Z)); if (!down) { g.down(sx, 300); down = true; } else g.drag(sx, 300); } }
    const r = g.done(); assert.ok(r && r.goal, `${hand} level ${level} grade ${grade}: ${r ? r.score : 'open'}`); assert.equal(g.marks.length, 8);
  }
  for (const b of [A.BTN, HEAR_HIT, A.STRIP]) assert.ok(b.w >= 44 && b.h >= 44); assert.ok(A.STRIP.x + A.STRIP.w <= A.BTN.x);
});
test('crane level 1: today\'s game in the frame: eight orders, three stars, the hard landings are counted', () => {
  for (const grade of GRADES) for (const helper of [false, true]) {
    const g = deepGame(prng(grade * 5), lvl(1, grade, { helper })), i = g.inner; let t = 0, n = 0, off = false; const tap = (x, y) => { g.down(x, y); g.up(); off = true; };
    const aim = () => { if (i.k < 0) return { x: 146, v: 1 }; if (i.house) return { x: i.house.slots[i.q.accept[0]].x, v: 1 }; const b = i.fleet.boats.find((q) => q.id === i.q.boat), m = i.q.m; return { x: b.x0 + b.len / 2, v: !m || m.how === 'swing' ? 0.65 : m.over === 'Dad' ? 1 : m.over ? 0.55 : m.under === 'Dad' ? 0.55 : 0.27 }; };
    while (!g.done() && t < 600) {
      g.update(1 / 30, none); t += 1 / 30; if (n++ % 40 === 0) { const f = fakeCanvas(); g.draw(f.ctx, 560, 560, t); for (const s of f.said) assert.ok(!/undefined|NaN|null/.test(s.s) && !/\p{Extended_Pictographic}/u.test(s.s), s.s); assert.ok(g.info().length < 30, g.info()); }
      if (off) { off = false; continue; } if (i.ph === 'meet' && i.shown && i.shown.min <= 0) { tap(460, 296); continue; } if (i.ph !== 'drive' || i.fall || i.wait > 0) continue;
      const at = i.spots, to = aim(), w = i.house ? i.house.width : i.fleet.width; if (i.q.count && i.n === i.q.accept[0]) { tap(at.DONE.x + 30, at.DONE.y + 20); continue; }
      if (Math.abs(i.s.x - to.x) < 14 && C.swingOf(i.s, C.ROPE[i.k < 3 ? 0 : i.k < 6 ? 1 : 2].rope) < 3 && Math.abs(i.s.v) < 14 && !i.blow && (i.k < 3 || i.gust.t > 0.3) && i.hookT > 0.4) { const b = i.q.count ? at.DROP2 : at.DROP; tap(b.x + 30, b.y + 20); continue; }
      if (i.q.m && i.q.m.how === 'speed' && Math.abs(i.gear - to.v) > 0.02 && i.s.x < 100) { tap(20 + to.v * 520, at.BAND.y + 20); continue; } if (i.goal === null && Math.abs(to.x - i.s.x) > 3) tap(8 + to.x * 412 / w, at.STRIP.y + 40);
    }
    const r = g.done(); assert.ok(r && r.goal, `${r && r.score}`); assert.equal(r.id, 'crane'); assert.equal(r.asked, 8); assert.equal(r.skill, !helper); assert.ok(r.pts >= 80);
  }
});
test('crane: helper, a guest in the village, leaving, the idea card, an old save with a record', () => {
  for (const level of [1, ...NEW, ...PLAN]) { const card = withLevel(deepGame(prng(2), lvl(level, 6, { first: true })), 'crane', lvl(level, 6, { first: true })); frame(card, 0.5); run(card, 1); assert.ok(card.card.open); card.key('Enter'); assert.ok(!card.card.open); run(card, 0.5); assert.equal(card.done(), null); assert.match(card.title, /Màn/); const guest = deepGame(prng(2), lvl(level, 6, { guest: true })), own = deepGame(prng(2), lvl(level)); assert.notEqual(guest.help, own.help); assert.equal(own.hostName, 'Gus'); }
  const r = visit(deepGame(prng(6), lvl(2, 6, { helper: true })), BRAIN.reader, prng(1)); assert.ok(r.goal && r.helper && !r.skill && r.clean); assert.equal(r.id, 'crane'); assert.equal(r.asked, 8); assert.ok(r.score === 8 && r.seen.length > 3);
  const p = { mini: { best: { crane: 7 }, play: { crane: 3 } } }, st = lvOf(p, 'crane', 3); assert.equal(st.top, 2, 'she had the prize: level 2 is open'); finish(p, 'crane', 3, 2, { ...r, level: 2, helper: false }); assert.equal(p.mini.best.crane, 7); assert.equal(lvOf(p, 'crane', 3).top, 3); assert.equal(lvOf({ mini: { best: { crane: 4 } } }, 'crane', 3).top, 1);
});
test('crane: a sample prints for the blind reading', () => { for (const level of [...NEW, ...PLAN]) for (const grade of GRADES) { const s = R.sample(level, grade, prng(3)); assert.ok(s.length && JSON.stringify(s).length > 60); } });

// ================================================================ levels 4 and 5
const perms = (a, n) => (n ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)], n - 1).map((p) => [x, ...p])) : [[]]), jobs = (level, grade, n, fn) => { const rnd = prng(level * 31 + grade); for (let v = 0; v < n; v++) { const used = []; for (let k = 0; k < R.JOBS; k++) { const j = R.newJob(level, grade >= 8, k, rnd, used); assert.ok(j, 'no job'); if (level === 5) used.push(...j.loads); fn(j, k); } } };
/** All ways to finish a job. */
const allWays = (j) => (j.level === 4 ? perms(j.blocks.map((b) => b.id), j.n) : perms([0, 1, 2, 3, 4, 5].filter((i) => !j.ellie || i !== j.ellie.at), j.loads.length).map((p) => { const a = Array(6).fill(null); if (j.ellie) a[j.ellie.at] = 'ellie'; p.forEach((q, i) => { a[q] = j.loads[i]; }); return a; }));
/** The second reader of a tower: only the sentence. Gives a test for a tower (block numbers from the ground up). */
function readTower(blocks, n, s) {
  const id = (w) => { const m = /^(?:the )?(\w+) block$/i.exec(w), b = m ? blocks.filter((q) => (m[1] === 'striped' ? q.mark === 'stripes' : q.col === m[1])) : blocks.filter((q) => q.mark === w.replace(/^the /i, '')); assert.equal(b.length, 1, `${w} | ${s}`); return b[0].id; }, N = '([Tt]he (?:\\w+ block|door|window|clock|star|heart|fish|bell))', nth = { second: 2, third: 3 };
  const T = [
    [`^${N} is at the top\\.$`, (t, a) => t.at(-1) === a], [`^${N} goes on last\\.$`, (t, a) => t.at(-1) === a], [`^${N} is at the bottom\\.$`, (t, a) => t[0] === a], [`^${N} is in the middle of the tower\\.$`, (t, a) => t.indexOf(a) === (n - 1) / 2], [`^${N} is not at the top\\.$`, (t, a) => t.at(-1) !== a], [`^${N} is not at the bottom\\.$`, (t, a) => t[0] !== a], [`^Don't start with ${N}\\.$`, (t, a) => t[0] !== a],
    [`^${N} is just above ${N}\\.$`, (t, a, b) => t.indexOf(a) - t.indexOf(b) === 1], [`^${N} is just under ${N}\\.$`, (t, a, b) => t.indexOf(b) - t.indexOf(a) === 1], [`^${N} is somewhere above ${N}\\.$`, (t, a, b) => t.indexOf(a) > t.indexOf(b)], [`^${N} is somewhere under ${N}\\.$`, (t, a, b) => t.indexOf(a) < t.indexOf(b)], [`^${N} is not as high as ${N}\\.$`, (t, a, b) => t.indexOf(a) < t.indexOf(b)], [`^${N} must go on before ${N}\\.$`, (t, a, b) => t.indexOf(a) < t.indexOf(b)],
    [`^${N} is at the top, and ${N} is just under it\\.$`, (t, a, b) => t.at(-1) === a && t.at(-2) === b], [`^${N} is between ${N} and ${N}\\.$`, (t, a, b, c) => (t.indexOf(a) - t.indexOf(b)) * (t.indexOf(a) - t.indexOf(c)) < 0], [`^There is one block between ${N} and ${N}\\.$`, (t, a, b) => Math.abs(t.indexOf(a) - t.indexOf(b)) === 2], [`^There are two blocks between ${N} and ${N}\\.$`, (t, a, b) => Math.abs(t.indexOf(a) - t.indexOf(b)) === 3],
    [`^${N} is somewhere above ${N}, but it isn't at the top\\.$`, (t, a, b) => t.indexOf(a) > t.indexOf(b) && t.at(-1) !== a], [`^${N} is higher than ${N} but lower than ${N}\\.$`, (t, a, b, c) => t.indexOf(a) > t.indexOf(b) && t.indexOf(a) < t.indexOf(c)], [`^Neither ${N} nor ${N} is at the bottom\\.$`, (t, a, b) => t[0] !== a && t[0] !== b], [`^Neither ${N} nor ${N} is at the top\\.$`, (t, a, b) => t.at(-1) !== a && t.at(-1) !== b],
    [`^Either ${N} or ${N} is at the top\\.$`, (t, a, b) => [a, b].includes(t.at(-1))], [`^Either ${N} or ${N} is at the bottom\\.$`, (t, a, b) => [a, b].includes(t[0])], [`^The only block above ${N} is (?:the one with )?${N}\\.$`, (t, a, b) => t.at(-2) === a && t.at(-1) === b], [`^${N} touches both ${N} and ${N}\\.$`, (t, a, b, c) => [t[t.indexOf(a) - 1], t[t.indexOf(a) + 1]].sort().join() === [b, c].sort().join()], [`^${N} doesn't touch ${N}\\.$`, (t, a, b) => Math.abs(t.indexOf(a) - t.indexOf(b)) !== 1],
  ];
  let m; if ((m = new RegExp(`^(?:Don't use ${N}|Leave ${N} on the quay|Use all the blocks except ${N}|You won't need ${N})\\.$`).exec(s))) { const a = id(m.slice(1).find(Boolean)); return (t) => !t.includes(a); }
  if ((m = new RegExp(`^${N} is (?:in |on )?the (second|third) block from the (top|bottom)\\.$`).exec(s))) { const a = id(m[1]), k = nth[m[2]]; return (t) => t.indexOf(a) === (m[3] === 'top' ? n - k : k - 1); }
  for (const [re, f] of T) if ((m = new RegExp(re).exec(s))) { const w = m.slice(1).map(id); return (t) => w.every((q) => t.includes(q)) && f(t, ...w); } assert.fail('not read: ' + s);
}
/** The second reader of a ship: a wish gives a test, a weight gives a number. at: load name to place (0 back to 5 front). */
function readShip(j, s, kg) {
  const L = [...j.loads, ...(j.ellie ? ['ellie'] : [])], id = (w) => { const l = L.find((q) => (q === 'ellie' ? 'Ellie' : R.shipInfo(q).en) === w); assert.ok(l, `${w} | ${s}`); return l; }, W = '(?:[Tt]he |my |My )?(\\w+)', near = (i) => (i < 3 ? 2 - i : i - 3), same = (a, b) => (a < 3) === (b < 3), next = (a, b) => same(a, b) && Math.abs(a - b) === 1; let m; const R1 = (re) => (m = new RegExp(`^${re.replaceAll('#', W)}$`).exec(s)), w = (i) => id(m[i]);
  const num = (f) => { const a = w(1); kg[a] = f(); return null; };
  if (R1('# (?:is|are) as heavy as # and # together\\.')) return num(() => kg[w(2)] + kg[w(3)]); if (R1('# (?:is|are) twice as heavy as #\\.')) { const a = w(1), b = w(2); if (kg[a] === undefined) kg[a] = 2 * kg[b]; else kg[b] = kg[a] / 2; return null; } if (R1('# (?:is|are) as heavy as #\\.')) return num(() => kg[w(2)]); if (R1('# (?:is|are) (\\d+) kg heavier than #\\.')) return num(() => kg[id(m[3])] + +m[2]); if (R1('# (?:is|are) (\\d+) kg lighter than #\\.') || R1('# weighs? (\\d+) kg less than #\\.')) return num(() => kg[id(m[3])] - +m[2]);
  if (R1('Put # at the (front|back), please\\.')) { const a = w(1), f = m[2] === 'front'; return (p) => (p[a] > 2) === f; } if (R1("Don't put # at the (front|back)\\.") || R1('# can go anywhere except the (front|back)\\.')) { const a = w(1), f = m[2] === 'front'; return (p) => (p[a] > 2) !== f; } if (R1("I'd rather have # at the (front|back) than at the (?:front|back)\\.")) { const a = w(1), f = m[2] === 'front'; return (p) => (p[a] > 2) === f; } if (R1('# must be at the very (front|back)\\.')) { const a = w(1), i = m[2] === 'front' ? 5 : 0; return (p) => p[a] === i; }
  if (R1('Put # next to the cabin, please\\.') || R1("# can't travel unless (?:it is|they are) next to the cabin\\.")) { const a = w(1); return (p) => near(p[a]) === 0; } if (R1("Don't put # next to the cabin\\.")) { const a = w(1); return (p) => near(p[a]) > 0; } if (R1('Neither # nor # can be next to the cabin\\.')) { const a = w(1), b = w(2); return (p) => near(p[a]) > 0 && near(p[b]) > 0; }
  if (R1('# must be next to #\\.') || R1("I'll only be happy if # (?:is|are) next to #\\.")) { const a = w(1), b = w(2); return (p) => next(p[a], p[b]); } if (R1('# must not be next to #\\.') || R1('# would disappear if # stood next to (?:it|them)\\.') || R1('I would be sad if # stood next to #\\.')) { const a = w(1), b = w(2); return (p) => !next(p[a], p[b]); }
  if (R1('# and # must be at the same end\\.') || R1('Wherever you put #, # must be at the same end\\.')) { const a = w(1), b = w(2); return (p) => same(p[a], p[b]); } if (R1("# and # can't be at the same end\\.") || R1('If # (?:is|are) at the front, # must be at the back, and the other way round\\.') || R1('# and # must travel at different ends\\.')) { const a = w(1), b = w(2); return (p) => !same(p[a], p[b]); }
  if (R1('# must be nearer the cabin than #\\.')) { const a = w(1), b = w(2); return (p) => near(p[a]) < near(p[b]); } if (R1('Nothing can be nearer the front than #\\.(?: (?:It wants|They want) to see the sea!)?')) { const a = w(1); return (p) => Object.values(p).every((i) => i <= p[a]); } assert.fail('not read: ' + s);
}
const placesIn = (a) => Object.fromEntries(a.map((l, i) => [l, i]).filter(([l]) => l));
for (const grade of GRADES) test(`crane level 4, grade ${grade}: the words alone leave exactly one tower; no line is there for nothing; building in the order of the text is wrong`, () => {
  const kinds = new Set(), sizes = []; jobs(4, grade, 25, (j, k) => {
    sizes[k] = j.n; assert.equal(new Set(j.blocks.map((b) => b.col)).size, j.blocks.length); assert.equal(new Set(j.blocks.map((b) => b.mark)).size, j.blocks.length); const all = allWays(j), tests = j.lines.map((l) => readTower(j.blocks, j.n, l.text)), right = all.filter((t) => tests.every((f) => f(t))), text = j.lines.map((l) => l.text).join(' '); assert.equal(right.length, 1, text); assert.deepEqual(right[0], j.order, text);
    assert.ok(j.lines.length <= 6 && text.length <= 245, text); tests.forEach((_, i) => assert.ok(all.filter((t) => tests.every((f, q) => q === i || f(t))).length > 1, `not needed: ${j.lines[i].text} | ${text}`)); const told = [...new Set(j.lines.flatMap((l) => (l.kind === 'out' ? [] : l.ids)))]; assert.notDeepEqual(told, j.order);
    for (const l of j.lines) { kinds.add(l.kind); goodLine(l.text, 80); assert.ok(l.marks.length && l.marks.every((w) => l.text.includes(w)), l.text); } const rnd = prng(k + 1); for (let i = 0; i < 30; i++) { const t = all[Math.floor(rnd() * all.length)], c = R.check(j, t), bad = tests.findIndex((f) => !f(t)); assert.equal(c.ok, bad < 0); if (!c.ok) { assert.equal(c.line, bad, text); goodLine(c.text, 90); } const m = R.mend(j, t); assert.ok(m.length <= 12); const s = [...t]; for (const q of m) { if (q.to === 'quay') { assert.equal(s.at(-1), q.load); s.pop(); } else { assert.equal(q.to, s.length); s.push(q.load); } } assert.deepEqual(s, j.order); }
    if (j.old) { assert.equal(j.start.length, 5); assert.deepEqual(j.start.slice(0, 2), j.order.slice(0, 2)); assert.notEqual(j.start[2], j.order[2]); assert.ok(!R.check(j, j.start).ok); } else assert.equal(j.start.length, 0);
  }); assert.deepEqual(sizes, [4, 4, 5, 6]); assert.ok(kinds.size >= 14, [...kinds].join());
});
for (const grade of GRADES) test(`crane level 5, grade ${grade}: the words alone give the weights and exactly the listed ways to load the ship; every wish is needed`, () => {
  const kinds = new Set(); jobs(5, grade, 25, (j, k) => {
    const kg = Object.fromEntries(j.loads.filter((l) => !j.open.includes(l)).map((l) => [l, j.kg[l]])), text = j.lines.map((l) => l.text).join(' '), read = j.lines.map((l) => readShip(j, l.text, kg)), wish = read.filter(Boolean); assert.deepEqual(kg, j.kg, text); assert.equal(!!j.ellie, k === 2); assert.ok(text.length <= 268, text);
    const all = allWays(j), level = (a) => a.reduce((s, l, i) => s + (l ? (i < 3 ? -1 : 1) * kg[l] : 0), 0) === 0, ok = all.filter((a) => level(a) && wish.every((f) => f(placesIn(a)))); assert.deepEqual(ok.map(String).sort(), j.answers.map(String).sort(), text); assert.ok(ok.length >= 1 && ok.length <= 6); assert.ok(all.filter(level).length >= 16, 'many level ships are wrong ships');
    wish.forEach((_, i) => assert.ok(all.filter((a) => level(a) && wish.every((f, q) => q === i || f(placesIn(a)))).length > ok.length, `not needed: ${text}`)); for (const l of j.lines) { kinds.add(l.kind); goodLine(l.text, 100); assert.ok(l.marks.length, l.text); }
    const rnd = prng(k + 3); for (let i = 0; i < 40; i++) { const a = all[Math.floor(rnd() * all.length)], c = R.check(j, a), bad = read.findIndex((f) => f && !f(placesIn(a))); assert.equal(c.ok, bad < 0 && level(a)); if (!c.ok) { assert.equal(c.line, bad, text); goodLine(c.text, 90); } const s = [...a]; for (const q of R.mend(j, a)) { const n = s.indexOf(q.load); if (n >= 0) s[n] = null; if (q.to !== 'quay') { assert.equal(s[q.to], null); s[q.to] = q.load; } } assert.ok(R.check(j, s).ok); }
  }); assert.ok(kinds.size >= 12, [...kinds].join());
});
test('crane levels 4 and 5: the other lines, the first tries', () => {
  for (const level of PLAN) { goodLine(LINES.TOLD[level].text, 130); assert.ok(LINES.TOLD[level].vi.length < 110); for (const s of LINES.GOOD[level]) goodLine(s, 80); const j = R.newJob(level, false, -1); for (const l of j.lines) goodLine(l.text, 60); assert.ok(level === 4 ? allWays(j).filter((t) => R.check(j, t).ok).length === 1 : j.answers.length > 6); }
  for (const s of ['The tower needs 5 blocks.', 'Some loads are still on the quay.', 'The front is heavier. Sail anyway? Press again.', "Ellie won't move!", 'Put this down first.', 'This tower is wrong. Read the plan first!', 'The tower is high enough! Take a block off first.']) goodLine(s, 70);
});

// ---------------------------------------------------------------- players
const fits = (j, a, knows) => j.lines.every((l, i) => l.fact || !knows.has(i) || (() => { const r = R.check({ ...j, lines: [l] }, a); return r.ok || r.line < 0; })()), even = (j, a) => j.level === 4 || (([b, f]) => b === f)(R.sums(j, a)), some = (j, r, knows) => { const w = allWays(j).filter((a) => fits(j, a, knows)), e = w.filter((a) => even(j, a)); return pick(e.length ? e : w, r); }, part = (j, r, p) => new Set(j.lines.map((_, i) => i).filter(() => r() < p));
/** What a player builds first, and after Gus's answer. half: understands every second line, and the line that Gus explained. */
const HEAD = { random: (j, r) => { const go = () => pick(allWays(j), r); return { first: go, again: go }; }, blind: (j, r) => { if (j.level === 4) { const told = [...new Set(j.lines.flatMap((l) => (l.kind === 'out' ? [] : l.ids)))], rest = j.blocks.map((b) => b.id).filter((i) => !told.includes(i)).sort(() => r() - 0.5), o = [...told, ...rest].slice(0, j.n); return { first: () => o, again: () => [...o].reverse() }; } const go = () => some(j, r, new Set()); return { first: go, again: go }; }, half: (j, r) => { const k = part(j, r, 0.5); return { first: () => some(j, r, k), again: (q) => { k.add(q.line); return some(j, r, k); } }; }, reader: (j, r) => { const k = part(j, r, 0.97); return { first: () => some(j, r, k), again: () => some(j, r, new Set(j.lines.keys())) }; } };
/** The way from what stands to what is wanted, one load after the other. */
const wayTo = (j, stand, want) => (j.level === 4 ? R.mend({ ...j, order: want }, stand) : R.mend({ ...j, answers: [want] }, stand));
const SLOW = { read: 0.12, think: 2.6, react: 0.6, swing: 12, miss: 8 }, FAST = { read: 0.04, think: 0.5, react: 0.2, swing: 5, miss: 2 };
/** One visit of level 4 or 5 on the real board, with taps on the picture and the two buttons, or (keys) with the keys alone. */
function build(g, head, rnd, H = FAST, { max = 1500, dt = 1 / 30, keys = false, each: look = null } = {}) {
  const S = C3.SITE[g.level], over = () => g.done(); let t = 0, job = null, br = null, want = null; const step = (s, held = none) => { for (let i = 0; i < Math.max(1, Math.round(s / dt)); i++) { g.update(dt, held); t += dt; if (look) look(g, t); } }, tap = (x, y = 300) => { g.down(x, y); step(0.06); g.up(x, y); }, press = (c) => { if (keys) { step(0.05); g.key(c); step(0.05, new Set([c])); step(0.05); return; } const b = c === 'Space' ? C3.ACT : C3.GO; tap(b.x + 30, b.y + 30); }, close = () => { if (keys) press('Enter'); else tap(480, 505); };
  const drive = (x) => { let n = 0; if (!keys) { tap(x * S.Z); while (n++ < 300 && g.goal !== null && !g.lift) step(0.04); if (Math.abs(g.s.x - x) > 12 && !g.lift && !g.carry) { g.goal = x; while (n++ < 300 && g.goal !== null) step(0.04); } return; } while (n++ < 400 && (Math.abs(x - g.s.x) > 6 || Math.abs(g.s.v) > 30)) { const d = x - g.s.x; step(1 / 30, Math.abs(d) > 5 + g.s.v * g.s.v / 1500 && (g.s.v * d >= 0 || Math.abs(g.s.v) < 30) ? new Set([d > 0 ? 'ArrowRight' : 'ArrowLeft']) : none); } };
  while (!over() && t < max) {
    if (g.ph === 'news') { step(1.6); close(); step(0.6); continue; } if (g.ph !== 'work' && g.ph !== 'shown') { step(0.2); continue; }
    if (g.ph === 'shown') { const s = g.shown; step(1.7 + H.think * 0.5); if (g.shown !== s) continue; if (!s.ok && s.back) want = br.again(R.check(g.job, g.stand)); if (!s.ok && !s.back) step(4); close(); step(0.7); continue; }
    if (job !== g.job) { job = g.job; br = head(job, rnd); want = br.first(); step(0.6 + H.read * job.lines.reduce((a, l) => a + l.text.length, 0)); } if (g.canClear() && wayTo(job, g.stand, want).filter((m) => m.to === 'quay').length > 2) { if (keys) { g.key('KeyX'); step(0.5); } else { tap(C3.CLEAR.x + 20, C3.CLEAR.y + 14); step(0.5); } }
    for (const m of wayTo(job, g.stand, want)) {
      step(H.think); let n = 0; while (!g.carry && n++ < 6) { drive(g.footOf(m.load).x); step(H.react); if (!g.lift && !g.carry) press('Space'); step(0.8); } assert.ok(g.carry && g.carry.load === m.load, 'the wrong thing hangs');
      drive((m.to === 'quay' ? C3.spotX(S, g.quay.indexOf(null)) : g.level === 4 ? S.cx : C3.deckAt(S, m.to, g.tilt.a).x) + (rnd() - 0.5) * 2 * H.miss); step(H.react); n = 0; while (n++ < 150 && C.swingOf(g.s, 46) > H.swing) step(0.04); press('Space'); step(0.6);
    }
    step(H.think * 0.5); press('Enter'); step(0.5); if (g.ph === 'work' && g.sure) press('Enter'); step(0.1);
  }
  return { ...(g.done() || { open: true }), t };
}
for (const level of PLAN) for (const grade of GRADES) test(`crane level ${level}, grade ${grade}: who does not read does not win; who reads does; the slow child has time`, () => {
  const M = Math.max(6, N / 25), rates = bots((name, rnd) => { const g = deepGame(rnd, lvl(level, grade)); if (name === 'still') { run(g, 400, 0.25); return g.done() || { score: 0 }; } return build(g, HEAD[name], rnd); }, M, ['random', 'blind', 'reader'], level * 10 + grade); assert.ok(rates.random.goal === 0 && rates.blind.goal === 0 && rates.reader.goal === 1, JSON.stringify(rates));
  // the same players against the rules alone: many visits, no crane
  const win = { random: 0, blind: 0, half: 0, reader: 0 }, rnd = prng(level + grade); let n = 0; for (let v = 0; v < 36; v++) { const used = [], js = [0, 1, 2, 3].map((k) => { const j = R.newJob(level, grade >= 8, k, rnd, used); if (level === 5) used.push(...j.loads); return j; }); n += 3; for (const b in win) for (let i = 0; i < 3; i++) { let s = 0; for (const j of js) { const h = HEAD[b](j, rnd), a = R.check(j, h.first()); s += a.ok ? 2 : R.check(j, h.again(a)).ok ? 1 : 0; } if (s >= R.GOAL) win[b] += 1; } }
  assert.ok(win.random === 0 && win.blind / n < 0.03 && win.half / n < 0.36 && win.reader / n > 0.95, JSON.stringify(win) + n);
  let good = 0, time = 0, top = 0; const m = 14; for (let i = 0; i < m; i++) { const r = build(deepGame(prng(i * 7 + 1), lvl(level, grade, { first: true })), HEAD.reader, prng(i + 50), SLOW); if (r.goal) good += 1; time += r.t / 60 / m; top = Math.max(top, r.t / 60); } assert.ok(good / m >= 0.85, `${good}`); assert.ok(time > 3.8 && top < 9, `minutes ${time.toFixed(1)}, ${top.toFixed(1)}`);
});
test('crane levels 4 and 5: with the keys alone; every picture can be drawn; three stars; one repair costs one light', () => {
  for (const level of PLAN) for (const grade of GRADES) {
    let n = 0; const g = deepGame(prng(level + grade), lvl(level, grade, { first: true, helper: grade === 8 })); frame(g, 0); const right = (j) => ({ first: () => (j.level === 4 ? j.order : j.answers[0]) }), r = build(g, right, prng(2), FAST, { keys: true, each: (q, t) => { if (n++ % 25 === 0) { frame(q, t); assert.ok(q.info().length < 30, q.info()); } } }); assert.ok(r.goal && r.clean && r.score === 8, `${r.score}`); assert.equal(r.skill, grade !== 8); assert.equal(r.asked, 8); assert.ok(r.seen.length > 5 && !r.miss.length); assert.equal(g.marks.length, 8);
    const g2 = deepGame(prng(level * 3 + grade), lvl(level, grade)); n = 0; const twice = (j, q) => ({ first: () => pick(allWays(j).filter((a) => !R.check(j, a).ok), q), again: () => right(j).first() }), r2 = build(g2, twice, prng(4), FAST, { each: (q, t) => { if (n++ % 25 === 0) frame(q, t); } }); assert.equal(r2.score, 4); assert.ok(!r2.goal && r2.miss.length && r2.miss.length <= 6); assert.deepEqual(g2.marks, ['right', 'wrong', 'right', 'wrong', 'right', 'wrong', 'right', 'wrong']);
    const g3 = deepGame(prng(level * 5 + grade), lvl(level, grade)); n = 0; const never = (j, q) => { const w = allWays(j).filter((a) => !R.check(j, a).ok); return { first: () => pick(w, q), again: () => pick(w, q) }; }, r3 = build(g3, never, prng(4), FAST, { each: (q, t) => { if (n++ % 25 === 0) frame(q, t); } }); assert.equal(r3.score, 0); assert.ok(!r3.skill && !r3.goal);
  }
});
test('crane levels 4 and 5: the surprise in the middle, Ellie, READY too early, the leaning ship, Enter during a fall, CLEAR, a picture of the longest plans', () => {
  const at = (level, grade, stop) => { const g = deepGame(prng(9), lvl(level, grade)), d = g.done; g.done = () => (stop(g) ? { stop: true } : d()); const r = build(g, HEAD.reader, prng(3)); g.done = d; assert.ok(r.stop); return g; };
  for (const grade of GRADES) for (const level of PLAN) { const g = at(level, grade, (q) => q.ph === 'news'); assert.equal(g.k, 2); frame(g, 1); g.key('Enter'); assert.equal(g.ph, 'news', 'time to see it'); g.clear = true; run(g, 1.2); g.key('Enter'); run(g, 2.6); assert.equal(g.ph, 'work'); if (level === 4) { assert.equal(g.stand.length, 5); g.check(); assert.ok(g.ph === 'work' && /tower is wrong/.test(g.tip.s) && !g.ready(), 'the wrong tower of the night costs nothing before it is touched'); for (const l of g.quay.concat(g.stand).filter((q) => q !== null)) goodLine(`The block is ${C3.tagOf(g, l)}.`, 60); } else { assert.ok(g.stand.includes('ellie') && g.job.ellie.walk === 1 && Math.abs(g.tilt.a) > 0.05); g.s.x = g.footOf('ellie').x; g.s.v = 0; run(g, 0.1); g.act(); assert.ok(!g.lift && g.tip); } frame(g, 1); }
  { const g = deepGame(prng(4), lvl(4)); run(g, 1); g.check(); assert.equal(g.ph, 'work'); assert.match(g.tip.s, /needs 4 blocks/); assert.equal(g.tries, 0); const [a, b] = g.quay; for (const l of [a, b]) { g.s.x = g.footOf(l).x; g.s.v = 0; g.act(); run(g, 0.9); g.s.x = C3.SITE[4].cx; g.s.a = g.s.w = g.s.v = 0; g.act(); run(g, 0.7); } assert.deepEqual(g.stand, [a, b]); assert.ok(g.canClear()); g.key('KeyX'); assert.equal(g.stand.length, 0); assert.equal(g.quay.filter((q) => q !== null).length, 4); }
  { const g = deepGame(prng(4), lvl(5)); run(g, 1); const S = C3.SITE[5], left = [...g.job.loads]; left.forEach((l, i) => { g.s.x = g.footOf(l).x; g.s.v = 0; g.act(); run(g, 0.9); g.s.x = C3.deckAt(S, i, g.tilt.a).x; g.s.a = g.s.w = g.s.v = 0; g.act(); if (i < left.length - 1) run(g, 0.7); }); g.clear = true; g.key('Enter'); assert.ok(g.wantCheck, 'Enter during the fall waits'); run(g, 0.9); assert.ok(g.sure && g.ph === 'work', 'first only a tip'); frame(g, 1); run(g, 0.4); g.clear = true; g.key('Enter'); assert.equal(g.ph, 'check'); run(g, 4); assert.ok(g.shown && !g.shown.ok); assert.equal(g.slips, 0); goodLine(LINES.SHOWN, 60); goodLine(LINES.WATCH, 60); run(g, 40); assert.ok(g.shown, 'the reason stays until it is closed'); }
  // a tap on the tower while the block is still on its way up means the tower's middle, not another pick; a slow frame does not make the crane race afterwards
  { const g = deepGame(prng(4), lvl(4)), S = C3.SITE[4], tap = (x) => { g.down(x, 300); run(g, 0.06); g.up(x, 300); }; run(g, 1); const l = g.quay[0]; g.s.x = g.footOf(l).x; g.s.v = 0; run(g, 0.1); g.act(); run(g, 0.1); assert.ok(g.lift && !g.carry); tap(S.cx + 18); assert.equal(g.goal, S.cx); run(g, 6); assert.equal(g.carry.load, l); assert.ok(Math.abs(g.s.x - S.cx) < 3); for (let i = 0; i < 30; i++) g.update(1, none); assert.ok(g.acc <= 0.5); }
  const c = fakeCanvas().ctx; for (const level of PLAN) for (const grade of GRADES) jobs(level, grade, 20, (j) => { const f = C3.fitLines(c, j.lines); assert.ok(f.px >= 15, `${f.px}: ${j.lines.map((l) => l.text).join(' ')}`); });
  for (const b of [C3.ACT, C3.GO]) assert.ok(b.w >= 44 && b.h >= 44); const p = { mini: { best: { crane: 7 }, lv: { crane: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [120, 90, 60] } } } }; const st = lvOf(p, 'crane', 5); assert.equal(st.top, 4, 'who has done level 3 already may go on to level 4'); assert.deepEqual([...st.pts].slice(0, 3), [120, 90, 60]); finish(p, 'crane', 5, 4, { goal: true, clean: false, skill: false, score: 6, pts: 70 }); assert.equal(lvOf(p, 'crane', 5).top, 5); assert.equal(p.mini.best.crane, 7);
});
