// Kart Race with levels (core/deep/race.js, ui/deep/race.js, ui/deep/race_pit.js; the 3D part is ui/race3d.js, looked at with tests/race_look.mjs).
//   node --test tests/game_race.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../src/core/deep/race.js';
import * as U from '../src/ui/deep/race.js';
import * as C from '../src/ui/deep/race_cup.js';
import { kart, thing } from '../src/ui/deep/race_pit.js';
import { lvOf, finish } from '../src/core/levels.js';
import { lastSaid } from '../src/ui/speech.js';
import { prng, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const src = readFileSync(new URL('../src/ui/race3d.js', import.meta.url), 'utf8').replace(/\r/g, ''), CURVE = JSON.parse(/const CURVE_PTS = (\[.*\]);/.exec(src)[1]);
const PTS = { village: CURVE, dream: CURVE }; for (const m of src.matchAll(/^ {2}(\w+): \{ title: '[^']*', pts: (\[\[.*?\]\]),/gm)) PTS[m[1]] = JSON.parse(m[2]);
const TRACKS = Object.fromEntries(Object.entries(PTS).map(([k, p]) => [k, G.trackOf(p)])), MID = [0.12, 0.33, 0.55, 0.78], CHILD = { miss: 0.45, beat: 0.65, pads: 0.35 };
const TEXTS = [...G.WEATHER.A, ...G.WEATHER.B, ...G.TROUBLE.A, ...G.TROUBLE.B, G.TRY], NAMES_OF = /groov|smooth|chunky|\bfan\b|spring|petrol can|\btyre/i;

/** One visit of a player made of rules. tyre, part: what she fits ('right', 'any', 'wrong', 'lure', or a function of the question). */
function visit({ track = 'village', level = 2, tyre = 'right', part = 'right', drive = {}, mode = 'drive', grade = 6, seed = 1 }) {
  const rnd = prng(seed), T = TRACKS[track], things = G.thingsOf(T.length, MID), s = G.raceSim({ length: T.length, bend: T.bend, things, rnd, level, ...G.PACE[level] });
  const d = G.driver(s, { things, length: T.length, bend: T.bend, rnd, ...drive }), picks = {}; let n = 0, st = 0;
  const pick = (q, how) => (typeof how === 'function' ? how(q, rnd) : how === 'right' ? q.a : how === 'lure' ? q.lure : how === 'any' ? q.options[Math.floor(rnd() * 3)] : q.options.filter((k) => k !== q.a)[Math.floor(rnd() * 2)]);
  while (!s.over && n++ < 20000) {
    if (s.stop) { const q = G.pitStop(grade, null, rnd), a = pick(q.tyre, tyre), b = pick(q.part, part); picks.tyre = a === q.tyre.a; picks.part = b === q.part.a; s.leave({ cond: q.tyre.cond, tyre: a, trouble: q.part.cond, part: b, patches: G.patchesOf(T.length, things, rnd, q.tyre.cond === 'mud' ? 14 : 11) }); }
    let i = mode === 'drive' ? d(1 / 30) : {}; if (mode === 'random') { if (n % 12 === 1) st = Math.floor(rnd() * 3) - 1; i = { steer: st, drift: rnd() < 0.3 }; if (rnd() < 0.03) s.use(); } s.step(1 / 30, i); s.ev.length = 0;
  } return { s, over: s.over, ...G.verdict(level, s, picks) };
}
const share = (o, n = 60) => { let k = 0; for (let i = 0; i < n; i++) k += +visit({ ...o, seed: i * 77 + 5 }).goal; return k / n; };

test('race: the rows, the words, the lines', () => {
  goodLevels(G.LEVELS); assert.equal(G.LEVELS.length, 4); goodLine(G.HELPER.en); for (const q of TEXTS) { for (const line of q.text.match(/[^.!?]+[.!?]+/g)) goodLine(line.trim().replace(/^"/, ''), 110); assert.ok(q.text.length <= 145, `${q.id} ${q.text.length}`); }
  for (const k of ['tyre', 'engine', 'petrol', 'grooved', 'smooth', 'chunky', 'spring']) assert.ok(new RegExp('(^|\\|)' + k).test(G.WORDS), k); assert.deepEqual([...Object.values(G.HOST), ...G.RIVALS.map((r) => r.name)].sort(), [...G.NAMES].sort()); for (const k of Object.keys(G.HOST)) assert.ok(U.FACE[k] && TRACKS[k], k);
});
test('race: every message has one answer, says what decides and never the name of the thing', () => {
  assert.equal(new Set(TEXTS.map((q) => q.id)).size, TEXTS.length);
  for (const q of TEXTS) { assert.ok(!NAMES_OF.test(q.text), q.text); assert.ok(q.text.includes(q.key), q.id); assert.equal(q.a, G.RIGHT[q.cond]); assert.ok(q.lure && q.lure !== q.a, q.id); }
  for (const p of [G.WEATHER, G.TROUBLE]) for (const k of 'AB') { const n = {}; for (const q of p[k]) n[q.a] = (n[q.a] || 0) + 1; assert.ok(Math.max(...Object.values(n)) - Math.min(...Object.values(n)) <= 1 && Object.keys(n).length === 3, JSON.stringify(n)); }
  for (const c of ['wet', 'dry', 'mud']) assert.equal(Object.keys(G.TYRES).filter((t) => G.grip(c, t) === 1).length, 1);
  // where the deciding words stand must not give it away: in both halves of the text
  for (const p of [G.WEATHER, G.TROUBLE]) for (const k of 'AB') { const late = p[k].filter((q) => q.text.indexOf(q.key) > q.text.length / 2.4).length / p[k].length; assert.ok(late > 0.2 && late < 0.8, `${k} ${late}`); }
  // the weather that one sees in the pit does not say it either
  const guess = { sun: 'smooth', cloud: 'grooved', rain: 'grooved', damp: 'grooved', washed: 'grooved' }; for (const k of 'AB') { const hit = G.WEATHER[k].filter((q) => guess[q.now] === q.a).length / 12; assert.ok(hit <= 0.35, `look only ${k} ${hit}`); }
});
test('race: a child who looks for single words is not right often', () => {
  const words = { grooved: /rain|water|umbrella|shower/i, smooth: /\bdry|sun/i, chunky: /mud|earth/i, fan: /engine|smoke|hot/i, can: /petrol|tank/i, springs: /hole|bump|road/i };
  for (const k of 'AB') for (const [p, all] of [[G.WEATHER[k], G.TYRES], [G.TROUBLE[k], G.PARTS]]) for (const last of [false, true]) { let hit = 0; for (const q of p) { const at = Object.keys(all).map((n) => { const m = [...q.text.matchAll(new RegExp(words[n].source, 'gi'))]; return [n, m.length ? m[last ? m.length - 1 : 0].index : last ? -1 : 999]; }).sort((a, b) => (last ? b[1] - a[1] : a[1] - b[1])); hit += +(at[0][0] === q.a); } assert.ok(hit / p.length <= 0.6, `${k} ${Object.keys(all)[0]} ${last ? 'last' : 'first'} word: ${(hit / p.length).toFixed(2)}`); }
});
test('race: new messages before old ones, missed ones come back, one set for grades 6-7 and one for 8-9', () => {
  assert.ok(G.sample(2, 6).length >= 20 && G.sample(2, 8).length >= 20 && !G.sample(1, 6).length); for (const grade of [6, 7]) assert.match(G.pitStop(grade, {}, prng(3)).tyre.id, /^a/); for (const grade of [8, 9]) assert.match(G.pitStop(grade, {}, prng(3)).part.id, /^q/);
  for (let i = 0; i < 60; i++) { const q = G.pitStop(6, { seen: G.WEATHER.A.slice(1).map((x) => x.id), miss: [] }, prng(i)); assert.equal(q.tyre.id, 'a01'); assert.deepEqual([...q.tyre.options].sort(), Object.keys(G.TYRES).sort()); }
});
test('race: the tracks are closed, the bends have two sides, nothing lies on a cone', () => {
  assert.equal(Object.keys(TRACKS).length, 6);
  for (const [k, T] of Object.entries(TRACKS)) { assert.ok(T.length > 550 && T.length < 750, k + T.length); const b = Array.from({ length: 300 }, (_, i) => T.bend(i / 300 * T.length)); assert.ok(b.some((x) => x > 0.3), k); assert.ok(b.filter((x) => Math.abs(x) > 0.3).length > 40, k); const things = G.thingsOf(T.length); for (const p of G.patchesOf(T.length, things, prng(2))) assert.ok(p.d >= 0 && p.d <= T.length && Math.abs(p.l) <= 4.6); }
});
test('race: level 1, today\'s race: steering is needed, a child who steers comes first or second', () => {
  for (const track of ['village', 'harbor', 'forest']) { assert.equal(share({ level: 1, track, mode: 'still' }, 20), 0, track); assert.ok(share({ level: 1, track, mode: 'random' }, 40) <= 0.05); assert.ok(share({ level: 1, track, drive: CHILD }, 40) >= 0.95, track); }
  const r = visit({ level: 1, seed: 9 }); assert.ok(!r.s.stopped && r.over && r.s.elapsed < 150);
});
for (const level of [2, 3]) test(`race: level ${level}, the message decides the last lap`, () => {
  for (const track of ['village', 'harbor', 'forest']) {
    const reader = share({ level, track }, 60), child = share({ level, track, drive: CHILD }, 60), any = share({ level, track, tyre: 'any', part: 'any', drive: CHILD }, 100), lure = share({ level, track, tyre: 'lure', part: 'lure' }, 40), random = share({ level, track, mode: 'random', tyre: 'any', part: 'any' }, 40);
    assert.ok(reader >= 0.93 && child >= 0.93, `${track} reader ${reader} child ${child}`); assert.ok(any < 0.25, `${track} any ${any}`); assert.ok(lure <= 0.05, `${track} lure ${lure}`); assert.ok(random <= 0.05, `${track} random ${random}`);
    assert.ok(share({ level, track, mode: 'still' }, 20) <= 0.35, track + ': reading alone does not win, one has to steer');
  } for (const seed of [1, 2, 3, 4]) { const r = visit({ level, tyre: 'wrong', part: 'wrong', seed }); assert.ok(r.over && r.s.elapsed < 190, 'wrong things slow the kart but the race can be finished: ' + r.s.elapsed); }
});
test('race: the drift is a gift, not a must; the shield stops one shot', () => {
  assert.ok(share({ level: 3, drive: { slide: false } }, 60) >= 0.93); assert.deepEqual([0, 0.4, 0.6, 1, 1.3].map(G.sparks), [0, 0, 1, 1, 2]); let blocks = 0, drifts = 0; for (let i = 0; i < 20; i++) { const s = visit({ level: 3, seed: i }).s; blocks += s.blocked; drifts += s.drifts; } assert.ok(blocks > 8 && drifts > 120, `${blocks} ${drifts}`);
  const T = TRACKS.village, s = G.raceSim({ length: T.length, bend: () => 0, things: [], rnd: prng(1), level: 3, ...G.PACE[3] }); for (let i = 0; i < 90; i++) s.step(1 / 30, { drift: true, steer: 0 }); assert.equal(s.drifts, 0); s.item = 'shield'; s.use(); assert.ok(s.shieldT > 4 && !s.item);
});
test('race: a good driver is not alone in front: in a level the rivals pass her now and then, one at a time, never near the end', () => {
  for (const level of [1, 2, 3]) { let ahead = 0, all = 0, passed = 0; for (let seed = 1; seed <= 12; seed++) { const T = TRACKS.village, rnd = prng(seed), things = G.thingsOf(T.length, MID), s = G.raceSim({ length: T.length, bend: T.bend, things, rnd, level, ...G.PACE[level] }), d = G.driver(s, { things, length: T.length, bend: T.bend, rnd }); for (let i = 0; i < 20000 && !s.over; i++) { if (s.stop) s.leave({ cond: 'dry', tyre: 'smooth', trouble: 'hot', part: 'fan' }); s.step(1 / 30, d(1 / 30)); all += 1; ahead += +s.rivals.some((r) => r.d > s.distance - 2 && r.d < s.distance + 45); if (s.surge) assert.ok(s.distance < s.finish - 0.1 * T.length); } passed += s.passed; } assert.ok(ahead / all > 0.4, `${level} somebody to chase ${ahead / all}`); assert.ok(passed >= 24, String(passed)); }
});
test('race: without a level it is the race of today', () => {
  const T = TRACKS.village, things = G.thingsOf(T.length, MID), s = G.raceSim({ length: T.length, bend: T.bend, things, rnd: prng(4), cruise: 16, rival: 0 }), d = G.driver(s, { things, length: T.length, bend: T.bend, rnd: prng(5) }); for (let i = 0; i < 9000 && !s.over; i++) { assert.ok(!s.stop && !s.drift && !s.danger && !s.surge); s.step(1 / 30, d(1 / 30)); } assert.ok(s.over && s.elapsed < 140);
});
test('race: the stars', () => {
  const s = (o) => ({ cones: 0, pads: 0, drifts: 0, blocked: 0, place: () => 1, ...o }); assert.deepEqual(G.verdict(1, s({ place: () => 3 }), {}).goal, false); assert.ok(G.verdict(1, s({ cones: 2, pads: 18 }), {}).skill); assert.ok(!G.verdict(1, s({ cones: 3 }), {}).clean); assert.ok(!G.verdict(2, s(), { tyre: true, part: false }).clean); assert.ok(G.verdict(2, s(), { tyre: true, part: true }).clean); assert.ok(!G.verdict(2, s({ place: () => 2 }), {}).skill); assert.ok(G.verdict(3, s({ drifts: 4, blocked: 1 }), {}).skill);
});

// ---------------------------------------------------------------- the boards on a made-up canvas
const ink = (g, t = 1) => { const f = fakeCanvas(); g.draw(f.ctx, t); for (const { s, px } of f.said) { assert.ok(!/undefined|NaN|null|\[object/.test(s), s); assert.ok(!/\p{Extended_Pictographic}/u.test(s), 'no emoji: ' + s); if (/^[A-Za-z][a-z' ,]{6,}/.test(s) && !/[^\x20-\x7e]/.test(s)) assert.ok(px >= 14.9, `${s} ${px}`); } return f.texts().join(' '); };
const steps = (g, sec) => { for (let t = 0; t < sec; t += 0.05) g.update(0.05); };
test('race: the pit with keys, with clicks, the try', () => {
  for (const q of [...G.WEATHER.A, ...G.WEATHER.B]) { const stop = { tyre: { ...q, options: Object.keys(G.TYRES) }, part: { ...G.TROUBLE.B[4], options: Object.keys(G.PARTS) } }, p = U.pitBoard({ stop, look: 'racer', name: 'Leo' }); steps(p, 0.1); const said = ink(p); for (const w of q.text.split(' ')) assert.ok(said.includes(w), `${q.id}: ${w}`); assert.ok(said.includes('grooved tyres') && said.includes('Choose')); }
  for (const how of ['keys', 'clicks']) {
    const stop = G.pitStop(8, {}, prng(6)), p = U.pitBoard({ stop, look: 'racer', name: 'Leo', helper: true }), box = [12, 194, 376]; assert.equal(p.result, null); p.key('Enter'); steps(p, 0.6); assert.equal(lastSaid(), stop.tyre.text); ink(p);
    p.key('Enter'); assert.deepEqual(p.picks, {}, 'Enter without a choice does nothing'); if (how === 'keys') { p.key('ArrowRight'); p.key('ArrowRight'); assert.equal(p.sel, 1); p.key('Enter'); } else { p.click(box[1] + 60, 220); assert.equal(p.sel, 1); p.click(470, 340); }
    assert.equal(p.picks.tyre, stop.tyre.options[1]); assert.ok(!/✔|Yes|Look again/.test(ink(p)), 'the pit does not say right or wrong'); p.key('Enter'); steps(p, 0.7); assert.equal(lastSaid(), stop.part.text); assert.ok(!p.picks.part, 'one Enter, one step'); steps(p, 0.6);
    if (how === 'keys') { p.key('Digit3'); ink(p); p.key('Space'); } else { p.click(box[2] + 60, 220); p.click(box[2] + 60, 220); assert.ok(!p.picks.part, 'a double click only chooses'); steps(p, 0.6); p.click(box[2] + 60, 220); } assert.equal(p.picks.part, stop.part.options[2]); steps(p, 1.5); ink(p); steps(p, 2); assert.deepEqual(p.result, { tyre: stop.tyre.options[1], part: stop.part.options[2] });
  }
  { const p = U.pitBoard({ stop: G.pitStop(6, {}, prng(3)) }); p.key('ArrowRight'); p.key('ArrowRight'); p.key('Enter'); steps(p, 0.6); assert.equal(p.sel, 1, 'keys pressed too early are kept in order'); assert.deepEqual(p.picks, {}, 'but never an Enter'); p.key('Enter'); p.key('Digit3'); p.key('Enter'); steps(p, 1.2); assert.equal(p.sel, 2); assert.ok(p.picks.tyre && !p.picks.part); }
  const t = U.pitBoard({ stop: { tyre: G.tryStop(prng(2)) }, trial: true, look: 'racer', name: 'Leo' }), o = t.stop, opts = G.tryStop(prng(2)).options, right = opts.indexOf('grooved'), wrong = (right + 1) % 3; steps(t, 0.6); t.key('Digit' + (wrong + 1)); t.key('Enter'); steps(t, 0.6); assert.match(ink(t), /Look again/); t.key('Enter'); steps(t, 0.5); assert.equal(t.result, null); t.key('Digit' + (right + 1)); t.key('Enter'); steps(t, 0.6); assert.match(ink(t), /Yes!/); t.key('Enter'); steps(t, 0.8); assert.ok(t.result); assert.equal(o, undefined);
});
test('race: cards, signs on the road, the look back, the end, the map', () => {
  const T = TRACKS.village, things = G.thingsOf(T.length), s = G.raceSim({ length: T.length, bend: T.bend, things, rnd: prng(1), level: 3, ...G.PACE[3] }), says = (o = {}) => ink({ draw: (c) => U.hud(c, s, { t: 1, level: 3, clock: '0:10.0', finger: 'none', flash: 'Vọt!', pop: 0.4, popFor: 0.5, ...o }) });
  s.item = 'shield'; s.danger = { t: 1, lane: 0, r: 0, gap: -20 }; assert.match(says({ finger: '' }), /Bật khiên! Space/); assert.match(says(), /Chạm ô khiên!/); s.item = null; assert.match(says(), /Đổi làn/); s.shieldT = 3; assert.match(says(), /Khiên đang bật/); s.fit = { tyre: 'smooth', part: 'can' }; const road = says({ trouble: ['Xe xóc quá', 'springs'] }); assert.ok(!/tyre|petrol|\bthe\b/i.test(road), 'no English while the kart drives');
  for (const m of src.match(/flash\((?:'[^']*'|`[^`]*`)/g)) assert.ok(!/\b(the|you|go|boost|hit|lap)\b/i.test(m), m);
  for (const l of [1, 2, 3, 4]) { const c = U.wideCard(G.LEVELS[l - 1], l, { look: 'racer', name: 'Leo', ...(l === 4 ? { pic: C.cupIdea } : {}) }); steps(c, 0.2); c.key('Enter'); assert.ok(c.open); steps(c, 1); assert.equal(lastSaid(), G.LEVELS[l - 1].idea.en); for (const t of [0.2, 1.3, 2.6, 3.5]) { c.t = t + 0.5; assert.ok(ink(c, t).includes("Let's try!")); } c.key('KeyA'); assert.ok(c.open); if (l === 2) c.click(430, 330); else c.key('Enter'); assert.ok(!c.open); }
  for (const grade of [6, 8]) for (let i = 0; i < 40; i++) { const stop = G.pitStop(grade, {}, prng(i)), any = { tyre: 'smooth', part: 'can' }, text = ink({ draw: (c) => U.pitReview(c, { stop, picks: i % 2 ? any : { tyre: stop.tyre.a, part: stop.part.a }, k: 1, t: 1 }) }); assert.ok(text.includes(G.TYRES[stop.tyre.a].en) && text.includes(G.PARTS[stop.part.a].en)); }
  for (const place of [1, 2, 4]) ink({ draw: (c) => U.finale(c, G.LEVELS[2], { place, goal: place < 3, clean: true, skill: false, pts: 500, line: 'You read both messages very well!' }, 1, 2) }); ink({ draw: (c) => U.garage(c, { name: 'Đỏ san hô', best: 400, t: 1 }) }); assert.match(ink({ draw: (c) => U.steerHint(c, true, 1) }), /nửa trái/); assert.match(ink({ draw: (c) => U.steerHint(c, false, 1) }), /← → Giữ để lái/);
  assert.equal(U.deepGame, null); for (const land of ['', 'desert', 'city', 'dream', 'harbor', 'forest', 'nowhere']) { const f = fakeCanvas(); U.MAP.scene(f.ctx, 1, land); } { const f = fakeCanvas(); for (const n of [...Object.keys(G.TYRES), ...Object.keys(G.PARTS)]) { thing(f.ctx, n, 50, 50, 60, 1); kart(f.ctx, 100, 100, 1, { wheel: G.TYRES[n] ? n : '', part: G.PARTS[n] ? n : '', look: 'nam' }); } }
});
test('race: what a visit leaves in the save', () => {
  const p = {}, res = { id: 'race2h', score: 300, goal: true, clean: true, skill: false, pts: 380, seen: ['a01', 'p01'], miss: ['p01'], keep: { tracks: { harbor: [0, 380] } }, study: 'reading', right: 1, asked: 2 }; finish(p, 'race', 3, 2, res); const st = lvOf(p, 'race', 3); assert.deepEqual(st.tracks, { harbor: [0, 380] }); assert.ok(st.seen.includes('a01') && st.miss.includes('p01')); assert.equal(st.stars[1], 2);
});
test('race: the 3D part keeps what other tests and main.js use', () => {
  for (const k of ['g.start =', 'g.laneNow =', "defineProperty(g, 'time'", "defineProperty(g, 'coins'", 'raceGame3d({ assets,', "withLevel(g, 'race'"]) assert.ok(src.includes(k), k); assert.ok(!/CHỮ CÁI/.test(src)); assert.ok(!/speak\(/.test(src));
  const help = src.split('\n').filter((l) => l.includes('g.help')).join(''); assert.match(help, /← →/); assert.match(help, /Màn hình chạm/);
});

// ---------------------------------------------------------------- level 4: the Grand Prix
const CUPTEXT = [...G.SKIES.A, ...G.SKIES.B, ...G.KART.A, ...G.KART.B, ...G.FORM.A, ...G.FORM.B, ...G.NEWS.A, ...G.NEWS.B], JOBS = ['tyre', 'part', 'plan'];
/** One Grand Prix of a player made of rules. pick(question, job, race, plan, rnd) gives what she fits. */
function prix({ track = 'village', grade = 6, seed = 1, pick = (q) => q.a, drive = {}, mode = 'drive', slow = 0 }) {
  const rnd = prng(seed), T = TRACKS[track], plan = G.cupPlan(grade, null, rnd, track), orders = [], picks = [], races = []; let cones = 0, secs = 0;
  for (const q of plan.races) {
    const bend = q.n ? (d) => -T.bend(-d) : T.bend, things = G.thingsOf(T.length, MID), s = G.raceSim({ length: T.length, bend, things, rnd, level: 4, ...G.PACE[4], laps: G.CUP.laps, slow }), a = {};
    for (const j of JOBS) { a[j] = pick(q[j], j, q, plan, rnd); picks.push(a[j] === q[j].a); } s.enter({ cond: q.tyre.cond, tyre: a.tyre, trouble: q.part.cond, part: a.part, plan: a.plan, trick: q.plan.cond, star: plan.star, patches: G.patchesOf(T.length, things, rnd, 8) });
    const d = G.driver(s, { things, length: T.length, bend, rnd, ...drive }); let n = 0, st = 0; while (!s.over && n++ < 9000) { let i = mode === 'drive' ? d(1 / 30) : {}; if (mode === 'random') { if (n % 12 === 1) st = Math.floor(rnd() * 3) - 1; i = { steer: st, drift: rnd() < 0.3 }; if (rnd() < 0.03) s.use(); } s.step(1 / 30, i); s.ev.length = 0; }
    orders.push(s.order); cones += s.cones; secs += s.elapsed; races.push(s);
  } const rows = G.table(orders); return { ...G.cupVerdict(rows, picks, cones), rows, orders, races, secs, plan };
}
const ANY = (q, j, r, p, rnd) => q.options[Math.floor(rnd() * 3)], prixShare = (o, n, test_ = (v) => v.place === 1) => { let k = 0; const names = Object.keys(TRACKS); for (let i = 0; i < n; i++) k += +test_(prix({ ...o, track: names[i % 6], grade: i % 2 ? 6 : 8, seed: i * 97 + 11 })); return k / n; };
test('race 4: every sentence is good English, has one answer and does not name the thing', () => {
  const ids = [...TEXTS, G.TRY_PLAN, ...CUPTEXT].map((q) => q.id); assert.equal(new Set(ids).size, ids.length, 'every id once');
  for (const q of CUPTEXT) for (const r of G.RIVALS) { const text = G.about(q.text, r), key = G.about(q.key, r); for (const line of text.match(/[^.!?]+[.!?]+/g)) goodLine(line.trim(), 110); assert.ok(text.includes(key), `${q.id} ${key}`); assert.ok(!NAMES_OF.test(text) && !/shield|front row|big boost/i.test(text), text); }
  for (const r of G.RIVALS) for (const line of [...r.says, r.won, r.lost, r.bye]) for (const one of line.match(/[^.!?]+[.!?]+/g)) goodLine(one.trim()); for (const x of Object.values(G.PLANS)) assert.ok(x.en && x.vi && x.does && x.cond);
  for (const line of ['Meet your rivals! They have all won a cup before.', 'You are the champion! You have won the Village Cup!', 'Second place! The silver cup is yours!', 'Third place! The bronze cup is yours!', 'Fourth place today. Read, plan and try again!', 'Yes! A shield stops the balls.', 'Well done! You have more points than me.', 'You read both messages perfectly!', 'Good reading! You found most of the facts.', 'Read about your rival again next time!', 'Turn round! Race two goes the other way.']) for (const one of line.match(/[^.!?]+[.!?]+/g)) goodLine(one.trim());
  for (const p of [G.SKIES, G.KART, G.FORM]) for (const k of 'AB') { const n = {}; for (const q of p[k]) n[q.cond] = (n[q.cond] || 0) + 1; assert.ok(Object.keys(n).length === 3 && new Set(Object.values(n)).size === 1, k + JSON.stringify(n)); } for (const k of 'AB') { const n = {}; for (const q of G.NEWS[k]) { n[q.from + q.cond] = (n[q.from + q.cond] || 0) + 1; assert.notEqual(q.from, q.cond); } assert.ok(Object.keys(n).length === 6 && Object.values(n).every((x) => x === 2)); }
  // "his balls" alone has a second, rude meaning: they are always tennis balls
  for (const line of [G.TRY_PLAN.text, ...CUPTEXT.map((q) => q.text), ...G.RIVALS.flatMap((r) => [...r.says, r.won, r.lost, r.bye])]) assert.ok(!/(?<!tennis )\bballs?\b/.test(line), line);
  // what one sees in the garage does not say which tyres
  const guess = { sun: 'dry', cloud: 'wet', rain: 'wet', damp: 'wet' }; for (const k of 'AB') { const hit = G.SKIES[k].filter((q) => guess[q.now] === q.cond).length / 9; assert.ok(hit <= 0.35, `look only ${k} ${hit}`); }
  // single words do not either: the trick whose word stands first, or last
  const words = { early: /start|first|begin/i, shots: /ball|throw/i, late: /last|end|finish/i }; for (const k of 'AB') for (const last of [false, true]) { const all = [...G.FORM[k], ...G.NEWS[k]]; let hit = 0; for (const q of all) { const at = Object.keys(words).map((n) => { const m = [...q.text.matchAll(new RegExp(words[n].source, 'gi'))]; return [n, m.length ? m[last ? m.length - 1 : 0].index : last ? -1 : 999]; }).sort((a, b) => (last ? b[1] - a[1] : a[1] - b[1])); hit += +(at[0][0] === q.cond); } assert.ok(hit / all.length <= 0.62, `words ${k} ${last} ${hit / all.length}`); }
});
test('race 4: race two is another race: other weather, the rival has changed, the briefing fits the card', () => {
  const seen = { star: {}, trick: {}, pos: [0, 0, 0] }; let long = 0;
  for (let i = 0; i < 400; i++) {
    const p = G.cupPlan(i % 2 ? 6 : 8, null, prng(i), Object.keys(TRACKS)[i % 6]), [a, b] = p.races; assert.notEqual(a.plan.cond, b.plan.cond); assert.notEqual(a.tyre.cond, b.tyre.cond); assert.match(b.text, /^Turn round! Race two goes the other way\./); assert.ok(a.text.includes(G.CUPS[Object.keys(TRACKS)[i % 6]].replace(/^the/, 'the')));
    for (const q of p.races) { long = Math.max(long, q.text.length); assert.ok(!/[{}]/.test(q.text), q.text); assert.equal(q.text.match(/[^.!?]+[.!?]+/g).length >= 4, true); for (const j of JOBS) { assert.ok(q.text.includes(q[j].key)); assert.equal(new Set(q[j].options).size, 3); assert.equal(q[j].options.filter((o) => o === q[j].a).length, 1); seen.pos[q[j].options.indexOf(q[j].a)]++; } seen.trick[q.plan.cond] = (seen.trick[q.plan.cond] || 0) + 1; } seen.star[p.star] = (seen.star[p.star] || 0) + 1;
  } assert.ok(long <= 330, 'longest ' + long); assert.ok(Object.values(seen.star).every((n) => n > 80) && Object.values(seen.trick).every((n) => n > 180) && seen.pos.every((n) => n > 700), JSON.stringify(seen));
  // race two never says something that race one has shown to be wrong; after every race one there is enough to choose from
  for (const k of 'AB') for (const t of G.SKIES[k]) for (const p of G.KART[k]) { const f = G.fitsAfter(t, p), sky = G.SKIES[k].filter(f.sky), kart = G.KART[k].filter(f.kart); assert.equal(new Set(sky.map((q) => q.cond)).size, 2, t.id); assert.equal(new Set(kart.map((q) => q.cond)).size, 2, p.id); for (const q of sky) { assert.ok(!/all morning|all day|yesterday, but/.test(q.text), q.text); if (t.cond === 'dry') assert.ok(!/mud (has gone|has been washed)|very muddy/.test(q.text), q.text); if (t.cond === 'mud') assert.ok(!/yesterday/.test(q.text), q.text); if (t.cond === 'wet') assert.ok(!/won't rain today|will stay dry/.test(q.text), q.text); } if (/no holes|filled the holes|bumps are very small|have (all )?been filled/.test(p.text)) for (const q of kart) if (q.cond === 'bumpy') assert.match(q.text, /lorries have broken/); }
  const st = { seen: G.FORM.A.slice(1).map((q) => q.id), miss: [] }; assert.equal(G.cupPlan(6, st, prng(2)).races[0].plan.id, G.FORM.A[0].id, 'new sentences first'); assert.equal(G.sample(4, 6, prng(1)).length, 20);
});
test('race 4: who reads gets a medal, who does not read does not get the cup', () => {
  const medal = prixShare({ drive: CHILD }, 90, (v) => v.place <= 3), silver = prixShare({ drive: CHILD }, 90, (v) => v.goal), gold = prixShare({ drive: CHILD }, 90), any = prixShare({ pick: ANY, drive: CHILD }, 120), anyGood = prixShare({ pick: ANY }, 120), lure = prixShare({ pick: (q) => q.lure || q.options.find((o) => o !== q.a) }, 40), still = prixShare({ mode: 'still' }, 30), random = prixShare({ pick: ANY, mode: 'random' }, 30);
  assert.ok(medal > 0.95 && silver > 0.9 && gold > 0.65, `reader ${medal} ${silver} ${gold}`); assert.ok(any < 0.15 && anyGood < 0.2, `does not read ${any} ${anyGood}`); assert.ok(lure <= 0.05 && still <= 0.1 && random <= 0.05, `${lure} ${still} ${random}`);
});
test('race 4: each plan answers one trick, and what opens during the race really happens', () => {
  const n = { early: [0, 0], shots: [0, 0], late: [0, 0] }, all = { early: 0, shots: 0, late: 0 }; let told = 0, blocked = 0, rockets = 0; for (let i = 0; i < 60; i++) for (const [k, pick] of [[0, (q) => q.a], [1, (q, j, r) => (j === 'plan' ? q.options.find((o) => o !== q.a && o !== r.plan.lure) || q.options.find((o) => o !== q.a) : q.a)]]) { const v = prix({ seed: i * 13 + 2, pick, grade: i % 2 ? 6 : 8 }); v.races.forEach((s, r) => { const c = v.plan.races[r].plan.cond; n[c][k] += +(v.orders[r].indexOf('me') < v.orders[r].indexOf(v.plan.star)); if (!k) { all[c]++; if (c === 'shots') blocked += s.blocked; if (c === 'late') rockets += +(s.cup.used || 0); if (c === 'early') told += +!!s.cup.met; } }); }
  for (const c of Object.keys(n)) assert.ok(n[c][0] / all[c] >= n[c][1] / all[c] + 0.25, `${c} with ${n[c][0]} without ${n[c][1]} of ${all[c]}`); assert.ok(blocked >= all.shots * 1.5, `balls stopped ${blocked} in ${all.shots}`);
});
test('race 4: the points, equal points, and nothing changes after the line', () => {
  const t = G.table([[0, 'me', 1, 2], ['me', 0, 1, 2]]); assert.deepEqual(t.map((r) => [r.who, r.total]), [['me', 17], [0, 17], [1, 10], [2, 6]]); assert.ok(t[0].tie && t[1].tie && !t[2].tie); assert.match(G.tieLine(t), /You and Duke both have 17 points\. You were in front in race two!/); assert.match(G.tieLine(G.table([['me', 1, 0, 2], [1, 'me', 0, 2]])), /Tilly was in front in race two/); assert.equal(G.tieLine(G.table([['me', 0, 1, 2], ['me', 0, 1, 2]])), '');
  for (const o of [[['me', 0, 1, 2], [0, 'me', 2, 1]], [[1, 2, 0, 'me'], [0, 'me', 2, 1]]]) assert.equal(G.table(o).reduce((a, r) => a + r.total, 0), 50);
  for (let i = 0; i < 12; i++) { const v = prix({ seed: i }); for (const [k, s] of v.races.entries()) { assert.deepEqual([...s.order].sort(), [0, 1, 2, 'me']); const was = [...s.order]; for (let q = 0; q < 200; q++) s.step(1 / 30, { steer: 1 }); assert.deepEqual(s.order, was); assert.ok(s.elapsed < 110 && v.orders[k].length === 4, 'secs ' + s.elapsed); } assert.ok(v.secs < 200); }
  assert.deepEqual(G.cupVerdict(t, [1, 1, 1, 1, 1, 0], 7), { place: 1, goal: true, clean: true, skill: true, right: 5 }); assert.ok(!G.cupVerdict(t, [1, 1, 1, 1, 0, 0], 5).clean && !G.cupVerdict(t, [1, 1, 1, 1, 1, 1], 8).skill);
});
test('race 4: a save with three levels opens the new one, the cups stay', () => {
  const p = {}; for (const l of [1, 2, 3]) finish(p, 'race', 3, l, { id: 'race2', score: 300, goal: true, clean: true, skill: false, pts: 380, keep: { tracks: { village: [100, 200, 380] } } }); const st = lvOf(JSON.parse(JSON.stringify(p)), 'race', G.LEVELS.length); assert.equal(st.top, 4); assert.deepEqual(st.stars, [2, 2, 2, 0]); assert.deepEqual(st.tracks.village, [100, 200, 380]);
  finish(p, 'race', 4, 4, { id: 'race2', score: 700, goal: true, clean: true, skill: true, pts: 1200, seen: ['k01', 'm01', 'r01'], miss: ['k01'], keep: { tracks: { village: [100, 200, 380, 1200] }, cups: { village: 1 } } }); const now = lvOf(p, 'race', 4); assert.deepEqual(now.stars, [2, 2, 2, 3]); assert.equal(now.cups.village, 1); assert.ok(now.miss.includes('k01'));
});
test('race 4: the briefing with keys, with clicks, the try', () => {
  const box = [12, 194, 376], plan = G.cupPlan(8, null, prng(5), 'desert');
  for (const how of ['keys', 'clicks']) for (const n of [0, 1]) {
    const q = plan.races[n], p = C.briefBoard({ q, star: plan.star, look: 'racer', name: 'Kamal', helper: n === 1 }); p.key('Enter'); steps(p, 0.6); assert.equal(lastSaid(), q.text); const said = ink(p); for (const w of q.text.split(' ')) assert.ok(said.includes(w), w); p.key('Enter'); assert.deepEqual(p.picks, {}, 'nothing chosen, nothing happens');
    for (const [k, j] of JOBS.entries()) { assert.equal(p.job(), j); const i = (k + 1) % 3; if (how === 'keys') { p.key('Digit' + (i + 1)); p.key('Enter'); p.key('Enter'); } else { p.click(box[i] + 80, 240); p.click(box[i] + 80, 240); assert.ok(!p.picks[j], 'a double click only chooses'); steps(p, 0.5); p.click(470, 340); } assert.equal(p.picks[j], q[j].options[i]); assert.ok(!/✔|Yes|Look again|right|Đúng|Sai/.test(ink(p)), 'never right or wrong before the race'); steps(p, 0.55); if (k < 2) { assert.equal(p.job(), JOBS[k + 1]); assert.ok(!p.picks[JOBS[k + 1]], 'one Enter, one step'); steps(p, 0.5); } }
    assert.match(ink(p), n ? /Last race!/ : /Race one!/); steps(p, 2.6); assert.deepEqual(p.result, Object.fromEntries(JOBS.map((j, k) => [j, q[j].options[(k + 1) % 3]])));
  }
  { const q = plan.races[0], p = C.briefBoard({ q, star: 0 }); p.key('Digit2'); p.key('ArrowRight'); steps(p, 0.6); assert.equal(p.sel, 2, 'early keys in order'); p.key('Enter'); steps(p, 1.1); p.key('ArrowUp'); steps(p, 0.6); assert.equal(p.job(), 'tyre'); assert.equal(p.sel, 2); p.key('Digit1'); p.key('Enter'); steps(p, 1.1); assert.equal(p.picks.tyre, q.tyre.options[0]); assert.equal(p.job(), 'part'); p.click(117, 343); steps(p, 0.5); assert.equal(p.job(), 'tyre', 'a click on the slot goes back'); }
  for (const click of [false, true]) { const p = C.briefBoard({ q: { plan: G.tryPlan(prng(3)) }, trial: true }), o = p.options(), right = o.indexOf('shields'), wrong = (right + 1) % 3; steps(p, 0.6); if (click) { p.click(box[wrong] + 50, 240); p.click(470, 340); } else { p.key('Digit' + (wrong + 1)); p.key('Enter'); p.key('Enter'); } steps(p, 0.6); assert.match(ink(p), /Look again/); assert.equal(p.result, null); if (click) p.click(470, 340); else p.key('Enter'); steps(p, 0.5); if (click) { p.click(box[right] + 50, 240); p.click(470, 340); } else { p.key('Digit' + (right + 1)); p.key('Enter'); } assert.match(ink(p), /Yes! A shield/); steps(p, 0.6); if (click) p.click(470, 340); else p.key('Enter'); steps(p, 1); assert.ok(p.result); }
});
test('race 4: rivals, look back, table, podium, the shelf, the faces on the road', () => {
  const cols = C.kartsOf(0); for (let k = 0; k < 6; k++) { const q = C.kartsOf(k); assert.equal(new Set([...q, k]).size, 4, 'four karts, four colours'); }
  const done = (b, enter = true) => { steps(b, 0.2); b.key('Enter'); assert.equal(b.result, null, 'an Enter that is still pressed closes nothing'); ink(b); steps(b, 1.6); const said = ink(b); steps(b, 2); ink(b); if (enter) b.key('Enter'); else b.click(470, 340); assert.ok(b.result); return said; };
  for (const track of Object.keys(TRACKS)) { assert.match(done(C.meetBoard({ track, look: 'racer', name: 'Leo', cols }), false), /Duke.*Tilly.*Jett/); assert.ok(lastSaid().startsWith('Meet your rivals')); }
  for (let i = 0; i < 40; i++) { const p = G.cupPlan(i % 2 ? 6 : 8, null, prng(i)), q = p.races[i % 2], good = i % 3, text = done(C.lookBack({ q, star: p.star, picks: Object.fromEntries(JOBS.map((j) => [j, good ? q[j].a : q[j].options.find((o) => o !== q[j].a)])), track: 'harbor', place: 1 + i % 4 })); for (const j of JOBS) assert.ok(text.includes({ ...G.TYRES, ...G.PARTS, ...G.PLANS }[q[j].a].en)); assert.ok(text.includes(good ? 'đúng cả ba' : 'đúng 0 trên 3')); }
  for (const orders of [[[0, 'me', 1, 2]], [[0, 'me', 1, 2], ['me', 0, 1, 2]], [[0, 1, 2, 'me'], [0, 1, 2, 'me']], [['me', 0, 1, 2], ['me', 1, 0, 2]], [[2, 1, 'me', 0], [1, 2, 'me', 0]]]) for (const star of [0, 1, 2]) {
    const rows = G.table(orders), text = done(C.tableBoard({ rows, was: orders.length > 1 ? G.table(orders.slice(0, 1)) : null, star, cols, track: 'city', look: 'hard', name: 'Turbo' })); for (const r of rows) assert.ok(text.includes(String(r.total))); assert.equal(/Bằng điểm/.test(text), orders.length > 1 && !!G.tieLine(rows)); if (orders.length < 2) continue; const last = done(C.podiumBoard({ rows, star, cols, track: 'dream' })); assert.match(last, { 1: /You are the champion!/, 2: /Second place!/, 3: /Third place!/, 4: /Well tried!/ }[rows.find((r) => r.who === 'me').place]); }
  for (const cups of [{}, { village: 1, dream: 3, city: 2 }]) ink({ draw: (c) => C.shelf(c, cups, 'city', 1) }); { const f = fakeCanvas(); C.cupIdea(f.ctx, 1); }
  const T = TRACKS.village, things = G.thingsOf(T.length), s = G.raceSim({ length: T.length, bend: T.bend, things, rnd: prng(1), level: 4, ...G.PACE[4], laps: 2 }); s.enter({ cond: 'wet', tyre: 'grooved', trouble: 'hot', part: 'fan', plan: 'rocket', trick: 'late', star: 1, patches: [] }); s.item = 'rocket'; const road = ink({ draw: (c) => { U.hud(c, s, { t: 1, level: 4, clock: '0:10.0', finger: '', flash: 'Vọt!', pop: 0.4, popFor: 0.5 }); C.cupHud(c, s, { cols, t: 1 }); C.tags(c, s, () => [200, 200], cols); } }); assert.match(road, /1\/2/); assert.ok(!/tyre|petrol|\bthe\b|boost/i.test(road), road);
});
