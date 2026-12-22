// Rescue Run with levels (core/deep/rescue.js, ui/deep/rescue.js): node --test tests/game_rescue.test.mjs   Pattern: tests/game_shroom.test.mjs.
// 1 the sentences (checked by a second reader who knows nothing of the rules file), 2 the towns: everybody can be saved, 3 players made of rules,
// 4 the board played with keys and with a finger, 5 leaving, guests, helper. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/core/deep/rescue.js';
import * as P from '../src/ui/deep/rescue_art.js';
import { deepGame, MAP } from '../src/ui/deep/rescue.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { PRIZES } from '../src/core/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, fakeCanvas, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], ALL = [...Array(12).keys()], pick = (a, r) => a[Math.floor(r() * a.length) % a.length];
const go = (i, dir, n = 1) => { const x = i % 4 + { west: -n, east: n }[dir] || i % 4, X = ['west', 'east'].includes(dir) ? i % 4 + (dir === 'west' ? -n : n) : i % 4, Y = Math.floor(i / 4) + (dir === 'north' ? -n : dir === 'south' ? n : 0); return X < 0 || X > 3 || Y < 0 || Y > 2 ? -1 : Y * 4 + X; };
/** A second reader: at which place are they now? Written from the English alone (at: the names of the twelve places). */
function means(at, text) {
  const W = '(?:at|in|on|by) ', i = (n) => { const k = at.indexOf(n); assert.ok(k >= 0, `${n} is not on the map: ${text}`); return k; }, A = (re) => re.exec(text); let q;
  if ((q = A(/just (\w+) of the (\w+)\./))) return go(i(q[2]), q[1]); if ((q = A(/^The (\w+) is just (\w+) of us/))) return go(i(q[1]), { north: 'south', south: 'north', east: 'west', west: 'east' }[q[2]]);
  if ((q = A(/between the (\w+) and the (\w+)/))) { const [a, b] = [i(q[1]), i(q[2])]; assert.ok(Math.abs(a - b) === 2 && Math.floor(a / 4) === Math.floor(b / 4) || Math.abs(a - b) === 8, text); return (a + b) / 2; }
  if ((q = A(/^Start at the (\w+) and go two stops (\w+)/) || A(new RegExp(`^We started ${W}the (\\w+) and walked two stops (\\w+)`)))) return go(i(q[1]), q[2], 2);
  if ((q = A(/^Drive to the (\w+) first, then go one more stop (\w+)/) || A(new RegExp(`^We were ${W}the (\\w+) an hour ago. Then we walked one stop (\\w+)`)) || A(/away from the (\w+), so we have walked one stop (\w+)/))) return go(i(q[1]), q[2]); if ((q = A(/drive one stop (\w+) from the (\w+)/))) return go(i(q[2]), q[1]);
  for (const re of ['This is the (\\w+)!', 'the sign says it is the (\\w+)', `[Tt]he two of us are ${W}the (\\w+)`, `We are waiting for you ${W}the (\\w+)`, `we are actually ${W}the (\\w+)`, `but now we are ${W}the (\\w+)`, `^We were ${W}the (\\w+) this morning, and we are still here`, 'and walked to the (\\w+)\\. Now', `Now we are ${W}the (\\w+)`, `Today we are still ${W}the (\\w+)`, `^We are ${W}the (\\w+) now`, `but we stayed ${W}the (\\w+)`, `having lunch ${W}the (\\w+), and we are still here`, `We have been ${W}the (\\w+) since`, `we have stayed ${W}the (\\w+)`, 'We reached the (\\w+) ten minutes ago', "We haven't left the (\\w+) yet", `it stopped ${W}the (\\w+)\\. We are still sitting`, `(?:^|\\. )We are ${W}the (\\w+)[.,!]`]) if ((q = A(new RegExp(re)))) return i(q[1]);
  return assert.fail('the second reader does not understand: ' + text);
}
/** The second reader of the radio: the closed roads, as pairs of names. */
function closed(text) {
  let q; const A = (re) => re.exec(text); if (/^(Two roads are closed|Both roads are blocked)/.test(text)) return [...text.matchAll(/from the (\w+) to the (\w+)/g)].map((x) => [x[1], x[2]]);
  if ((q = A(/you can't drive from the (\w+) to the (\w+)/) || A(/between the (\w+) and the (\w+) is closed/) || A(/the one from the (\w+) to the (\w+) is still (?:broken|blocked)/) || A(/hole in the road between the (\w+) and the (\w+)/) || A(/that joins the (\w+) and the (\w+) has been closed/) || A(/fallen across the road between the (\w+) and the (\w+)/))) return [[q[1], q[2]]];
  if ((q = A(/from the (\w+) to the \w+, although the road to the (\w+) was damaged/))) return [[q[1], q[2]]]; return assert.fail(text);
}
const named = (at, text) => [...text.matchAll(/the (\w+)/gi)].map((m) => at.indexOf(m[1])).filter((i) => i >= 0);

test('rescue: the rows of the levels, the names and the words', () => {
  goodLevels(R.LEVELS); assert.equal(R.LEVELS.length, 3); assert.equal(PRIZES.rescue.score, R.NEED); assert.equal(PRIZES.rescue.of, R.GROUPS); assert.ok(R.HELPER.en && R.HELPER.vi); assert.ok(MAP.title.endsWith(R.TITLE) && R.TITLE === 'Rescue Run');
  for (const id of Object.keys(R.PLACES)) goodLine(`We are ${R.at(id)}.`); for (const f of R.FOLK) goodLine(f.name.replace(/$/, ' wait for you.'));
  for (const w of R.WARNINGS) for (const id of Object.keys(R.PLACES)) { goodLine(R.says.took(w, id)); goodLine(R.says.soon(w, id, 1)); goodLine(R.says.soon(w, id, 3)); goodLine(R.says.danger(w, true)); goodLine(R.says.danger(w, false)); goodLine(R.says.saved(id)); goodLine(R.says.full(id)); goodLine(R.says.aboard(id)); }
  for (const f of R.FOLK) goodLine(R.says.lost(f)); for (const s of [R.says.none(), R.says.far(), R.says.shut(), R.says.out(), R.says.late(), R.says.home(), ...R.THANKS, ...R.PETS.map(R.says.pet), ...R.SURPRISE.map(R.says.empty)]) goodLine(s);
});
test('rescue: every warning names one shelter and two places to keep away from, and says why', () => {
  for (const w of R.WARNINGS) for (const grade of BAND) { const s = R.warnText(w, grade); goodLine(s, 175); assert.equal(new Set([w.to, ...w.no]).size, 3); for (const id of [w.to, ...w.no]) assert.match(s, new RegExp(`the (old )?${id}\\b`, 'i')); for (const id of w.no) { const y = R.warnWhy(w, grade, id); goodLine(y.line, 70); assert.ok(s.includes(y.mark), y.mark); } for (const id of Object.keys(R.PLACES)) if (![w.to, ...w.no].includes(id)) assert.ok(!new RegExp(`the ${id}\\b`, 'i').test(s), `${id} is in ${s}`); }
});
for (const level of [1, 2, 3]) test(`rescue level ${level}: every message means one place, also for a second reader; everybody can be saved in every town`, () => {
  const rnd = prng(level * 91), texts = new Set(), long = []; let near = 0, last = 0;
  for (const grade of BAND) {
    const own = R.framesOf(Math.min(2, level), grade).map((f) => f.id); assert.ok(own.length >= 7, 'enough ways of saying it');
    for (let v = 0; v < 45; v++) {
      const ids = R.plan(level, grade, (list, k) => [...list].sort(() => rnd() - 0.5).slice(0, k), rnd); assert.equal(new Set(ids).size, 6); const said = ids.map(R.frame); assert.ok(said.every((f) => f.level <= level && f.bands.includes(grade === 8 ? 'B' : 'A'))); if (level === 2) assert.ok(said.some((f) => / stay$/.test(f.id)) && said.some((f) => !/ stay$/.test(f.id)), 'some stayed, some walked away');
      for (let k = 0; k < 3; k++) {
        const road = level === 3 ? pick(R.roadsOf(grade), rnd).id : null, M = R.mission({ level, grade, k, frames: ids.slice(k * (k + 1) / 2, k * (k + 1) / 2 + k + 1), warn: pick(R.WARNINGS, rnd).id, folk: [v, v + 1, v + 2], road, rnd }), T = M.town;
        assert.equal(new Set(T.at).size, 12); assert.equal(M.who.length, k + 1); assert.equal(new Set(M.who.map((g) => g.at)).size, k + 1); assert.equal(new Set(M.who.map((g) => g.name)).size, k + 1); assert.deepEqual([...M.flags].sort().map((i) => T.at[i]).sort(), [R.warning(M.warn).to, ...R.warning(M.warn).no].sort());
        for (const g of M.who) {
          texts.add(g.text); long.push(g.text.length); goodLine(g.text, 125); assert.equal(means(T.at, g.text), g.at, `${g.text} ${T.at}`); assert.ok(![T.shelter, T.origin, M.start].includes(g.at)); for (const i of named(T.at, g.text)) assert.ok(i === g.at || !M.who.some((x) => x !== g && x.at === i) || !(g.m.q === T.at[i] || g.m.r === T.at[i]), 'nobody else waits at the wrong place');
          for (const x of T.at) if (x !== T.at[g.at]) { const y = R.reason(g, x); assert.ok(g.text.includes(y.mark), `${y.mark} | ${g.text}`); goodLine(y.line, 90); } for (const w of R.helpMarks(g)) assert.ok(g.text.includes(w), w);
        }
        if (road) { const c = closed(M.road.text).map((p) => R.edge(...p.map((n) => T.at.indexOf(n)))).sort(); goodLine(M.road.text, 135); assert.deepEqual(c, [...M.road.shut].sort(), M.road.text); assert.deepEqual(c, [...T.shut].sort()); for (const e of c) assert.ok(T.roads.has(e), 'it stands on the old map'); assert.ok(M.road.text.includes(R.roadMark(M.road))); } else assert.equal(T.shut.size, 0);
        // the plan of the rules works in the real drive, also when one move was lost at the warning
        for (const late of [0, 1]) { const D = new R.Drive(M, { spare: 0, late }), s = R.solve(D.T, { pos: D.pos, t: D.t, who: D.who }); assert.ok(s); if (!late) assert.equal(s.moves, M.best); for (const x of s.plan) { const r = x === 'horn' ? D.horn() : D.go(x); assert.ok(['go', 'right'].includes(r.kind), r.kind); } assert.ok(D.over && D.who.every((g) => g.state === 'saved')); }
        if (k === 2) { last += 1; if (R.nearestFirst(T, M.start, M.who.map((g) => g.at)) < 3) near += 1; } if (M.pet) assert.ok(k > 0 && !M.who.some((g) => g.at === M.pet.at));
      }
    }
  }
  assert.equal(near, last, 'driving to the nearest group first never saves everybody in the last mission'); assert.ok(texts.size > 200, String(texts.size));
});
test('rescue: the danger never shuts the truck in, wherever she drives', () => {
  const rnd = prng(41); let n = 0; for (let v = 0; v < 500; v++) { const M = R.mission({ level: 3, grade: 6, k: v % 3, frames: ['a1', 'a5', 'p1'].slice(0, v % 3 + 1), warn: pick(R.WARNINGS, rnd).id, road: 'r5', rnd }), D = new R.Drive(M, { spare: 1, late: v % 2 }); for (let k = 0; k < 40; k++) { const can = ALL.filter((i) => M.town.roads.has(R.edge(D.pos, i)) && !D.found.has(R.edge(D.pos, i))); const from = D.pos; let moved = false; for (const i of can.sort(() => rnd() - 0.5)) { const t = D.t, r = D.go(i); if (D.t > t) { moved = true; n += 1; break; } assert.equal(r.kind, 'danger'); } assert.ok(moved, `shut in at ${M.town.at[from]}, move ${D.t}`); } assert.ok(!D.trapped(-1)); } assert.ok(n > 10000);
});

// ---------------------------------------------------------------- players
/** Someone who drives: where: what she thinks (a list of places for each group), known: the closed roads she knows. One press. */
function steer(g, mind, r) {
  const D = g.D, T = D.T, wait = D.who.map((q, i) => [q, i]).filter(([q]) => q.state === 'wait'); for (const m of mind.where) { const gone = () => m[0] === T.shelter || D.covered(m[0]) && D.pos !== m[0]; while (m.length > 1 && gone()) m.shift(); if (gone()) m.push(...ALL.filter((i) => !D.covered(i) && i !== T.shelter)); while (gone()) m.shift(); }
  const who = D.who.map((q, i) => (q.state === 'on' ? { at: 0, state: 'on' } : q.state !== 'wait' || D.left <= 0 ? { at: 0, state: 'saved' } : { at: mind.where[i].find((x) => !D.covered(x) && x !== T.shelter) ?? D.pos, state: 'wait' })); const known = new Set([...D.found, ...mind.known]); if (g.moves.length > 40) mind.known = [];
  let s = R.solve(T, { pos: D.pos, t: D.t, who }, true, known);
  if ((!s || !s.plan.length || s.plan[0] === 'horn') && wait.length && D.on.length < 2 && D.left > 0 && D.pos !== T.shelter && wait.some(([, i]) => mind.where[i][0] === D.pos)) { const at = D.pos, before = D.waiting.length; g.key('Space'); if (D.waiting.length === before) for (const m of mind.where) { const k = m.indexOf(at); if (k >= 0) m.splice(k, 1); if (!m.length) m.push(...ALL.filter((i) => i !== at).sort(() => r() - 0.5)); } return; }
  if (!s || !s.plan.length || s.plan[0] === 'horn') { const list = who.filter((q) => q.state === 'wait').map((q) => R.way(T, D.pos, q.at, D.t, true, known)).filter((w) => w && w.length); const w = D.on.length ? R.way(T, D.pos, T.shelter, D.t, true, known) : list[0]; s = { plan: w && w.length ? w : [ALL.find((i) => T.roads.has(R.edge(D.pos, i)) && !known.has(R.edge(D.pos, i)) && !(R.dueAt(T, i) <= D.t + 1)) ?? -1] }; }
  if (s.plan[0] < 0) { mind.known = []; return; } g.click(P.cell(s.plan[0]).x, P.cell(s.plan[0]).y);
}
/** Someone who reads well and drives without a plan: always to the nearest group, to the shelter when the truck is full. */
function plain(g, mind) {
  const D = g.D, T = D.T, wait = D.who.map((q, i) => [q, i]).filter(([q]) => q.state === 'wait'), known = new Set([...D.found, ...mind.known]); if (D.on.length < 2 && D.left > 0 && wait.some(([, i]) => mind.where[i][0] === D.pos)) { g.key('Space'); return; }
  const to = (i) => R.way(T, D.pos, i, D.t, true, known), list = D.on.length < 2 ? wait.map(([, i]) => to(mind.where[i][0])).filter(Boolean).sort((a, b) => a.length - b.length) : [], w = list[0] || to(T.shelter); g.click(P.cell(w[0]).x, P.cell(w[0]).y);
}
const HANDS = {
  blind: { flag: (g, r) => Math.floor(r() * 3), where: (g, q, r) => [...ALL].filter((i) => i !== g.M.town.shelter && i !== g.M.start && i !== g.M.town.origin).sort(() => r() - 0.5), roads: () => [] },
  half: { flag: (g, r) => Math.floor(r() * 3), where: (g, q, r) => { const at = g.M.town.at, list = [...new Set(named(at, q.text))].sort(() => r() - 0.5), round = list.flatMap((i) => ALL.filter((j) => g.M.town.roads.has(R.edge(i, j)))).sort(() => r() - 0.5); return [...new Set([...list, ...round])]; }, roads: (g, r) => { const n = named(g.M.town.at, g.M.road.text); return [R.edge(n[0], n[1 + Math.floor(r() * (n.length - 1))])]; } },
  reader: { flag: (g) => g.M.flags.indexOf(g.M.town.at.indexOf(R.warning(g.M.warn).to)), where: (g, q) => [means(g.M.town.at, q.text)], roads: (g) => closed(g.M.road.text).map((p) => R.edge(...p.map((n) => g.M.town.at.indexOf(n)))) },
};
HANDS.plain = { ...HANDS.reader, plain: true };
/** One whole visit on the real board. each(g): looks at every step. */
function visit(name, rnd, o, each = null) {
  const g = deepGame(rnd, o), hand = HANDS[name]; let guard = 0, mind = null, mission = null; if (name === 'still') { run(g, 200, 0.5); assert.ok(!g.over); return { goal: false }; }
  while (!g.over && guard++ < 900) {
    if (g.phase === 'start' || g.phase === 'scene' || g.shown || g.calm > 0 || g.wait > 0) { g.update(g.shown || g.wait > 0 ? 9 : 0.6); continue; } if (each) each(g);
    if (name === 'random') { const x = rnd(); if (g.phase === 'report' || x < 0.25) g.key('Enter'); else if (g.phase === 'flag') g.key('Digit' + (1 + Math.floor(rnd() * 3))); else if (x < 0.8) g.click(P.cell(Math.floor(rnd() * 12)).x, P.cell(Math.floor(rnd() * 12)).y); else g.key(pick(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Digit4'], rnd)); if (g.phase === 'radio' && g.msgs[g.sel].who < 0) { const e = pick(g.roadList(), rnd), p = P.roadMiddle(...e.split('-').map(Number)); g.click(p.x, p.y); } continue; }
    if (g.phase === 'flag') g.key('Digit' + (hand.flag(g, rnd) + 1)); else if (g.phase === 'report') g.key('Enter'); else if (g.phase === 'check') { const p = P.cell(hand.where(g, g.M.who[0], rnd)[0]); g.click(p.x, p.y); }
    else if (g.phase === 'radio') { if (mission !== g.M) { mission = g.M; mind = { where: g.M.who.map((q) => hand.where(g, q, rnd)), known: g.M.road ? hand.roads(g, rnd) : [] }; } if (g.asked) { g.key('Enter'); continue; } const m = g.msgs[g.sel]; if (m.who < 0) { const list = mind.known.filter((e) => !g.bars.includes(e) && g.roadList().includes(e)), e = list[0] || g.roadList().find((x) => !g.bars.includes(x)), p = P.roadMiddle(...e.split('-').map(Number)); g.click(p.x, p.y); } else { const p = P.cell(mind.where[m.who][0]); g.click(p.x, p.y); } }
    else if (hand.plain) plain(g, mind); else steer(g, mind, rnd);
  }
  if (!g.over) { assert.equal(name, 'random', 'the visit ends: ' + name + ' ' + g.phase + (g.D ? JSON.stringify([g.D.pos, g.D.t, g.D.left, g.D.who.map((q) => [q.at, q.state]), mind, g.M.town.shelter, g.M.town.front, g.D.T.due, [...g.M.town.roads], g.note]) : '')); return { goal: false }; } g.update(3); const r = g.done(); r.extra = g.extra; return r;
}
test('rescue: "one stop", "two stops": there is an open road all the way', () => {
  const ride = ['a8', 'a10', 'b2', 'p5', 'p9', 'h7']; let seen = 0;
  for (let s = 0; s < 90; s++) { const id = ride[s % 6], rnd = prng(700 + s), f = R.FRAMES.find((x) => x.id === id), grade = f.bands.includes('A') ? 6 : 8, road = s % 3 ? null : R.ROADS.find((x) => x.bands.includes(grade === 8 ? 'B' : 'A')).id, { town: T, who: [q] } = R.mission({ level: road ? 3 : 2, grade, k: 0, frames: [id], warn: R.WARNINGS[s % R.WARNINGS.length].id, road, rnd });
    const n = f.need === 'by2' ? 2 : 1; let at = T.at.indexOf(q.m.ref); for (let i = 0; i < n; i++) { const to = R.stepTo(at, q.m.dir), e = R.edge(at, to); assert.ok(T.roads.has(e) && !T.shut.has(e), `${q.text} ${e}`); at = to; seen += 1; } assert.equal(at, q.at); }
  assert.ok(seen > 90);
});

test('rescue: Enter never blows the horn, and a press just after a message has gone does nothing', () => {
  const g = deepGame(prng(5), { level: 1, grade: 6 }), D = () => g.D, pass = () => { let k = 0; while ((g.shown || g.wait > 0 || g.calm > 0 || g.phase === 'scene' || g.phase === 'start') && k++ < 400) run(g, 0.2); };
  pass(); g.key('Digit' + (g.M.flags.indexOf(g.M.town.shelter) + 1)); pass(); const p = P.cell(g.M.who[0].at); g.click(p.x, p.y); pass(); run(g, 0.2); g.key('Enter');
  assert.equal(g.phase, 'drive'); run(g, 1); const had = D().left; g.key('Enter'); run(g, 0.1); assert.equal(D().left, had); g.key('Space'); assert.equal(D().left, had - 1); assert.ok(g.shown); while (g.shown) run(g, 1 / 60); g.key('Space'); assert.equal(D().left, had - 1, 'the late press is lost'); run(g, 0.8); assert.equal(g.phase, 'drive');
});

const VISITS = +process.env.VISITS || 120;
for (const level of (process.env.LEVEL ? [+process.env.LEVEL] : [1, 2, 3])) test(`rescue level ${level}: guessing and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = {}; for (const name of ['random', 'still', 'blind', 'half', 'reader']) Object.assign(rates, bots((n, rnd) => visit(n, rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), name === 'still' ? 5 : VISITS, [name])); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { reader: [0.9, 1], ...(VISITS < 1000 ? { random: [0, 0.04], blind: [0, 0.07], half: [0, 0.35] } : {}) }), []); assert.ok(rates.reader.clean > 0.95 && rates.reader.skill > 0.9, JSON.stringify(rates.reader)); assert.ok(rates.half.clean < 0.03);
  const easy = bots((n, rnd) => visit(n, rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS, ['plain']).plain; if (process.env.VISITS) console.log('reads well, drives to the nearest', JSON.stringify(easy)); assert.ok(easy.goal > 0.5 && easy.clean > 0.45, JSON.stringify(easy)); assert.ok(easy.skill < 0.02, 'the skill star needs a plan');
});
test('rescue: the points, the ids and the ideas that come back', () => {
  const r = visit('reader', prng(3), { level: 2, grade: 6 }); assert.deepEqual([r.id, r.score, r.right, r.asked, r.goal, r.clean, r.skill], ['rescue', 6, 6, 6, true, true, true]); assert.equal(r.pts % 10, 0); assert.ok(r.pts >= 120 && r.pts <= 140, String(r.pts)); assert.equal(r.seen.filter((x) => R.frame(x)).length, 6); assert.equal(r.seen.filter((x) => /^w /.test(x)).length, 3); assert.deepEqual(r.miss, []);
  const st = { seen: r.seen, miss: [], pts: [], stars: [] }, two = visit('reader', prng(3), { level: 2, grade: 6, st }); assert.ok(two.seen.filter((x) => r.seen.includes(x)).length < 6, 'the next visit brings other messages and other dangers');
  const helped = visit('reader', prng(3), { level: 2, grade: 6, helper: true }); assert.ok(helped.goal && helped.clean && !helped.skill && helped.helper, 'the helper keeps the skill star for another day');
  // one empty honk in the second mission: the idea comes back before the third, in a new message, and is mended
  let done = false; const extra = []; const w = visit('reader', prng(4), { level: 1, grade: 6 }, (g) => { if (g.phase === 'drive' && g.mi === 1 && !done && g.D.pos !== g.M.town.shelter && !g.D.who.some((q) => q.at === g.D.pos)) { done = true; const n = g.D.left; g.key('Space'); assert.equal(g.D.left, n - 1); assert.ok(!g.shown.ok && g.shown.beast && g.msgs[g.sel].text.includes(g.shown.mark), 'the words of the message'); goodLine(g.shown.line, 130); g.lure = g.msgs[g.sel].q.id; } if (g.phase === 'check') { extra.push(g.mi); assert.equal(g.M.who[0].id, g.lure); } });
  assert.ok(done && w.goal && !w.clean); assert.deepEqual(extra, [1], 'once, between the second and the third mission'); assert.deepEqual(w.miss, [], 'and is mended'); assert.equal(w.score, 6);
  const bad = visit('blind', prng(5), { level: 1 }); assert.ok(!bad.goal && bad.miss.length > 0 && bad.score < 5);
});
test('rescue: a wrong flag costs one move and says why; a closed road turns the truck round once; the helicopter takes care of the others', () => {
  const g = deepGame(prng(12), { level: 1, grade: 6 }), pass = () => { let k = 0; while ((g.shown || g.wait > 0 || g.calm > 0 || g.phase === 'scene' || g.phase === 'start') && k++ < 400) run(g, 0.2); }; pass(); assert.equal(g.phase, 'flag'); const no = g.M.flags.findIndex((i) => i !== g.M.town.shelter); g.key('Digit' + (no + 1)); assert.ok(!g.shown.ok && g.M.text.includes(g.shown.mark)); goodLine(g.shown.line, 90); assert.ok(g.shown.line.includes('The shelter is ' + R.the(g.M.town.at[g.M.town.shelter]))); pass(); assert.equal(g.pts, 0);
  assert.equal(g.phase, 'radio'); const p = P.cell(g.M.who[0].at); g.click(p.x, p.y); pass(); run(g, 0.2); g.key('Enter'); assert.equal(g.phase, 'drive'); assert.equal(g.D.t, 1, 'one move is gone'); const far = ALL.find((i) => i !== g.D.pos && !R.dirOf(g.D.pos, i)), q = P.cell(far); pass(); g.click(q.x, q.y); assert.equal(g.note.line, R.says.far()); assert.equal(g.D.t, 1, 'a tap too far away costs nothing');
  // honk until there is nothing left: the visit goes on, the group is safe all the same
  for (let k = 0; k < 9 && g.phase === 'drive'; k++) { if (g.D.pos === g.M.who[0].at) break; g.key('Space'); pass(); } assert.equal(g.phase, 'report'); assert.equal(g.right, 0); assert.equal(g.marks[0], 'wrong'); assert.equal(g.D.who[0].state, 'lost'); g.key('Enter'); assert.notEqual(g.phase, 'report');
  const h = deepGame(prng(31), { level: 3, grade: 8 }), wait = () => { let k = 0; while ((h.shown || h.wait > 0 || h.calm > 0 || h.phase === 'scene' || h.phase === 'start') && k++ < 400) run(h, 0.2); }; wait(); h.key('Digit' + (h.M.flags.indexOf(h.M.town.shelter) + 1)); wait(); while (!h.asked) { const m = h.msgs[h.sel]; if (m.who < 0) { const e = h.roadList().find((x) => !h.bars.includes(x)), b = P.roadMiddle(...e.split('-').map(Number)); h.click(b.x, b.y); } else { const b = P.cell(m.q.at); h.click(b.x, b.y); } wait(); run(h, 0.1); } h.key('Enter'); wait();
  let hit = false; for (let k = 0; k < 40 && !hit && h.phase === 'drive'; k++) { const s = R.solve(h.D.T, { pos: h.D.pos, t: h.D.t, who: h.D.who }, true); if (!s) break; if (s.plan[0] === 'horn') h.key('Space'); else { const from = h.D.pos, t = h.D.t; h.key({ north: 'ArrowUp', south: 'ArrowDown', west: 'ArrowLeft', east: 'ArrowRight' }[R.dirOf(from, s.plan[0])]); if (h.shown && !h.shown.ok) { hit = true; assert.equal(h.D.pos, from); assert.equal(h.D.t, t + 1); assert.ok(h.M.road.text.includes(h.shown.mark)); assert.equal(h.msgs[h.sel].who, -1); assert.ok(frame(h, 3).join(' ').includes('This road is closed')); wait(); h.click(P.cell(s.plan[0]).x, P.cell(s.plan[0]).y); assert.equal(h.D.t, t + 1, 'the second time she is only told'); } } wait(); } assert.ok(hit, 'who does not read the radio drives into the closed road');
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: R.LEVELS, st: lvOf({}, 'rescue', 3), ...o }), KEY = { north: 'ArrowUp', south: 'ArrowDown', west: 'ArrowLeft', east: 'ArrowRight' };
for (const how of ['keys', 'finger']) test(`rescue: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of [1, 2, 3]) for (const grade of BAND) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade }), 'rescue', lv), tap = (p) => g.click(p.x, p.y), mid = (e) => P.roadMiddle(...e.split('-').map(Number)); let trial = 0, guard = 0, missed = false; const seen = new Set();
    run(g, 0.2); g.key('Digit1'); assert.ok(g.card.open && g.phase === 'start', 'nothing moves under the card'); run(g, 0.4); assert.ok(frame(g).join(' ').includes(R.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); run(g, 0.7); assert.ok(g.isTrial(), 'one try without points');
    while (!g.over && guard++ < 900) {
      const words = frame(g, guard * 0.31).join(' '); seen.add(g.phase); assert.ok(g.info().length > 5); if (g.isTrial()) { trial += 1; assert.equal(g.pts, 0); }
      if (g.phase === 'scene') { for (const w of g.M.text.split(' ')) assert.ok(words.includes(w), w); assert.equal(lastSaid(), clean(g.M.text)); if (how === 'keys') g.key('Enter'); else g.click(280, 300); run(g, 0.1); }
      else if (g.shown || g.calm > 0 || g.wait > 0) { run(g, 0.3); continue; }
      else if (g.phase === 'flag') { const k = g.M.flags.indexOf(g.M.town.shelter); if (how === 'keys') g.key('Digit' + (k + 1)); else if (guard % 2) tap({ x: P.cell(g.M.flags[k]).x, y: P.cell(g.M.flags[k]).y + 32 }); else tap({ x: 100 + k * 180, y: 462 }); assert.ok(g.shown && g.shown.ok); }
      else if (g.phase === 'radio') {
        const m = g.msgs[g.sel]; for (const w of m.text.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); if (g.asked) { if (how === 'keys') g.key('Enter'); else tap({ x: 450, y: 432 }); assert.equal(g.phase, 'drive'); continue; } assert.equal(lastSaid(), clean(m.text));
        if (m.who < 0) { const e = g.M.road.shut.find((x) => !g.bars.includes(x)); if (how === 'finger') tap(mid(e)); else { const want = g.roadList().indexOf(e); const from = g.cur, had = g.edgeAt; let list = [[had, from, []]], keys = null; const been = new Set(); while (list.length && !keys) { const [at, cur, path] = list.shift(); if (at === want) keys = path; for (const c of Object.values(KEY)) { g.edgeAt = at; g.cur = cur; g.key(c); const id = g.edgeAt + ' ' + g.cur; if (!been.has(id)) { been.add(id); list.push([g.edgeAt, g.cur, [...path, c]]); } } } assert.ok(keys && keys.length <= 8, `the arrows reach every road quickly: ${keys}`); g.edgeAt = had; g.cur = from; for (const c of keys) g.key(c); assert.equal(g.edgeAt, want, 'the arrows reach the road'); g.key('Enter'); } assert.ok(g.bars.includes(e)); }
        else { const at = m.q.at; if (how === 'finger') tap(P.cell(at)); else { for (let k = 0; k < 9 && g.cur !== at; k++) g.key(g.cur % 4 < at % 4 ? KEY.east : g.cur % 4 > at % 4 ? KEY.west : g.cur < at ? KEY.south : KEY.north); g.key('Enter'); } assert.equal(g.pins[m.who], at); }
      } else if (g.phase === 'drive') {
        const D = g.D; if (g.mi === 1 && !missed && D.pos !== g.M.town.shelter && !D.who.some((q) => q.at === D.pos)) { missed = true; if (how === 'keys') g.key('Space'); else tap({ x: 450, y: 432 }); assert.ok(!g.shown.ok); run(g, 0.7); const s = frame(g, guard).join(' '); assert.ok(s.includes('Nobody') && s.includes('said')); continue; }
        const s = R.solve(D.T, { pos: D.pos, t: D.t, who: D.who }), x = s.plan[0]; if (x === 'horn') { const n = D.on.length; if (how === 'keys') g.key('Space'); else tap(guard % 2 ? P.cell(D.pos) : { x: 450, y: 432 }); assert.equal(D.on.length, n + 1); } else { if (how === 'keys') g.key(KEY[R.dirOf(D.pos, x)]); else tap(P.cell(x)); assert.equal(D.pos, x); }
      } else if (g.phase === 'check') { const at = g.M.who[0].at; if (how === 'finger') tap(P.cell(at)); else { for (let k = 0; k < 9 && g.cur !== at; k++) g.key(g.cur % 4 < at % 4 ? KEY.east : g.cur % 4 > at % 4 ? KEY.west : g.cur < at ? KEY.south : KEY.north); g.key('Enter'); } assert.ok(g.shown.ok); }
      else if (g.phase === 'report') { if (how === 'keys') g.key('Enter'); else tap({ x: 280, y: 380 }); }
    }
    assert.ok(g.over && trial > 5 && missed); for (const p of ['scene', 'flag', 'radio', 'drive', 'report', 'check']) assert.ok(seen.has(p), p); run(g, 1.6); assert.ok(frame(g).includes('6 / 6')); run(g, 1.2); const r = g.done(); assert.equal(r.level, level); assert.ok(r.goal && !r.clean && r.skill && !r.helper, JSON.stringify(r));
  }
});
test('rescue: a double press answers once, everything a finger presses is big enough, the longest texts fit, a visit lasts two to eight minutes', () => {
  const g = deepGame(prng(8), { level: 1 }); run(g, 0.2); g.key('Enter'); run(g, 0.6); assert.equal(g.phase, 'flag'); const a = 'Digit' + (g.M.flags.indexOf(g.M.town.shelter) + 1); g.key(a); g.key(a); assert.equal(g.pts, 10); run(g, 9); assert.equal(g.phase, 'radio'); assert.equal(Object.keys(g.pins).length, 0, 'the second press puts no pin');
  const mids = P.ALL_EDGES.map((e) => P.roadMiddle(...e.split('-').map(Number))); for (const [i, p] of mids.entries()) for (const q of mids.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 60, 'the roads lie far enough from each other'); for (let i = 1; i < 12; i++) assert.ok(Math.hypot(P.cell(i).x - P.cell(i - 1).x, P.cell(i).y - P.cell(i - 1).y) >= 90);
  // the three-line texts: the longest warning and the longest message are written completely, never smaller than 15
  for (const grade of BAND) for (const w of R.WARNINGS) { const h = deepGame(prng(3), { level: 1, grade }); run(h, 0.3); h.M = { ...h.M, warn: w.id, text: R.warnText(w, grade), flags: h.M.flags }; const f = fakeCanvas(); h.draw(f.ctx, 560, 560, 2); const parts = R.warnText(w, grade).split(' '); for (const s of f.said) if (parts.includes(s.s)) assert.ok(s.px >= 15, `${s.px} ${s.s}`); assert.ok(parts.every((x) => f.texts().join(' ').includes(x))); }
  for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 6; i++) { let sec = 0, last = ''; const rnd = prng(100 + i), h = visit('reader', rnd, { level, grade: i % 2 ? 6 : 8 }, (v) => { if (v.phase === 'flag') sec += v.M.text.split(' ').length * 0.5 + 6; else if (v.phase === 'radio') sec += v.asked ? 6 : v.msgs[v.sel].text.split(' ').length * 0.5 + 5; else if (v.phase === 'report') sec += 6; else sec += 2.6; if (last !== v.phase) { sec += 1.5; last = v.phase; } }); assert.ok(h.goal); sum += sec; } const min = sum / 6 / 60; if (process.env.VISITS) console.log(`level ${level}: ${min.toFixed(1)} minutes`); assert.ok(min > 2 && min < 8, String(min)); }
});
test('rescue: leaving in the middle keeps nothing, leaving at the score keeps it; R reads again; the guest is told where the prize is', () => {
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); const lv = lvl(1);
  { const g = withLevel(deepGame(prng(2), lv), 'rescue', lv); run(g, 0.2); ar.game = g; ar.key('KeyR'); assert.equal(lastSaid(), clean(g.M.text)); ar.key('Escape'); assert.equal(out[0], null); }
  const g = deepGame(prng(1), { level: 1, guest: true }); assert.ok(g.help.includes('Trò khách')); assert.ok(g.help.length < 345, String(g.help.length)); assert.ok(g.learn === 'reading' && g.tap && g.hostName === 'Mira');
  const r = visit('reader', prng(2), { level: 1 }); const p = {}; assert.equal(finish(p, 'rescue', 3, 1, { ...r, level: 1 }).opened, 2);
  for (const [i] of R.LEVELS.entries()) { const f = fakeCanvas(); deepGame(prng(1), { level: i + 1 }).ideaPic(f.ctx, 1); for (const { s } of f.said) assert.ok(!/undefined/.test(s)); } MAP.scene(fakeCanvas().ctx, 1); frame(deepGame(prng(1), { level: 1 }), 0);
});
