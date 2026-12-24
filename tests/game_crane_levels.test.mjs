// Quayside Crane with levels (core/deep/crane.js, ui/deep/crane*.js): node --test tests/game_crane_levels.test.mjs
// 1 rows, words, map; 2 every order of levels 2 and 3 read again by a second reader who knows only the words; 3 players made of rules on the real board;
// 4 the surprises; 5 mistakes, keys and finger, leaving, helper, old saves. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/core/deep/crane.js';
import * as C from '../src/core/crane.js';
import * as A from '../src/ui/deep/crane_art.js';
import { deepGame, MAP } from '../src/ui/deep/crane.js';
import { IDEAS, PRAISE } from '../src/ui/deep/crane_art2.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { levelMap, withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const N = +process.env.VISITS || 200, GRADES = [6, 8], NEW = [2, 3], none = new Set(), ROWS = R.ALL;
const lvl = (level, grade = 6, o = {}) => ({ id: 'crane', level, grade, rows: ROWS, st: lvOf({}, 'crane', 3), helper: false, first: false, ...o });
/** n visits of orders: fn(order, site, k). The site is played on as the board does it. */
function each(level, grade, n, fn) {
  let empty = 0, other = 0; const rnd = prng(level * 100 + grade); for (let v = 0; v < n; v++) { const plan = R.MAKERS[level].plan(grade >= 8, rnd); let site = null;
    for (let k = 0; k < 8; k++) { if (!site || R.newAt(k)) site = R.siteFor(level, grade >= 8, plan, k, rnd); R.refill(site, rnd); let o = R.makeOrder(level, site, plan, k, rnd); if (!o) { empty += 1; for (let i = 0; i < 12 && !o; i++) { site = R.siteFor(level, grade >= 8, plan, k, rnd); o = R.makeOrder(level, site, plan, k, rnd); } } assert.ok(o, `no order: ${plan[k]}`); site.cat = null; if (o.kind !== plan[k]) other += 1; fn(o, site, k); if (o.cat !== undefined) site.cat = o.cat; for (const s of o.steps) { const at = R.accepts(site, s.goal, s.load); assert.ok(at.length, o.text); R.lay(site, s.load, at[Math.floor(rnd() * at.length)]); } site.cat = null; } }
  if (level === 2) assert.ok(other <= n * 8 * 0.005, `${other} orders of another kind than the plan says`);
  assert.ok(empty <= n * 8 * 0.005, `${empty} times the board had to bring a new site`);
}

test('crane: the rows, the helper, the map, the words', () => {
  goodLevels(ROWS); assert.equal(R.LEVELS.length, 3); goodLine(R.HELPER.en); assert.ok(R.HELPER.vi.length <= 130); assert.equal(IDEAS.length, 3); for (const s of PRAISE) goodLine(s, 80);
  for (const top of [1, 3]) { const m = levelMap(ROWS, lvOf({ mini: { lv: { crane: { top, stars: [3, 1, 0], got: [7, 1, 0], pts: [120, 90, 0] } } } }, 'crane', 3), { ...MAP, name: 'Gus' }); frame(m, 1); assert.ok(m.info()); } const { ctx } = fakeCanvas(); for (const h of [false, true]) for (const i of IDEAS) i(ctx, 1.2, h);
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
  for (const level of [1, ...NEW]) { const card = withLevel(deepGame(prng(2), lvl(level, 6, { first: true })), 'crane', lvl(level, 6, { first: true })); frame(card, 0.5); run(card, 1); assert.ok(card.card.open); card.key('Enter'); assert.ok(!card.card.open); run(card, 0.5); assert.equal(card.done(), null); assert.match(card.title, /Màn/); const guest = deepGame(prng(2), lvl(level, 6, { guest: true })), own = deepGame(prng(2), lvl(level)); assert.notEqual(guest.help, own.help); assert.equal(own.hostName, 'Gus'); }
  const r = visit(deepGame(prng(6), lvl(2, 6, { helper: true })), BRAIN.reader, prng(1)); assert.ok(r.goal && r.helper && !r.skill && r.clean); assert.equal(r.id, 'crane'); assert.equal(r.asked, 8); assert.ok(r.score === 8 && r.seen.length > 3);
  const p = { mini: { best: { crane: 7 }, play: { crane: 3 } } }, st = lvOf(p, 'crane', 3); assert.equal(st.top, 2, 'she had the prize: level 2 is open'); finish(p, 'crane', 3, 2, { ...r, level: 2, helper: false }); assert.equal(p.mini.best.crane, 7); assert.equal(lvOf(p, 'crane', 3).top, 3); assert.equal(lvOf({ mini: { best: { crane: 4 } } }, 'crane', 3).top, 1);
});
test('crane: a sample prints for the blind reading', () => { for (const level of NEW) for (const grade of GRADES) { const s = R.sample(level, grade, prng(3)); assert.ok(s.length && JSON.stringify(s).length > 60); } });
