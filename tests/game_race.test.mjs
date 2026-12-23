// Kart Race with levels (core/deep/race.js, ui/deep/race.js, ui/deep/race_pit.js; the 3D part is ui/race3d.js, looked at with tests/race_look.mjs).
//   node --test tests/game_race.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../src/core/deep/race.js';
import * as U from '../src/ui/deep/race.js';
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
  goodLevels(G.LEVELS); assert.equal(G.LEVELS.length, 3); goodLine(G.HELPER.en); for (const q of TEXTS) { for (const line of q.text.match(/[^.!?]+[.!?]+/g)) goodLine(line.trim().replace(/^"/, ''), 110); assert.ok(q.text.length <= 145, `${q.id} ${q.text.length}`); }
  for (const k of ['tyre', 'engine', 'petrol', 'grooved', 'smooth', 'chunky', 'spring']) assert.ok(new RegExp('(^|\\|)' + k).test(G.WORDS), k); assert.deepEqual(Object.values(G.HOST).sort(), [...G.NAMES].sort()); for (const k of Object.keys(G.HOST)) assert.ok(U.FACE[k] && TRACKS[k], k);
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
  for (const l of [1, 2, 3]) { const c = U.wideCard(G.LEVELS[l - 1], l, { look: 'racer', name: 'Leo' }); steps(c, 0.2); c.key('Enter'); assert.ok(c.open); steps(c, 1); assert.equal(lastSaid(), G.LEVELS[l - 1].idea.en); for (const t of [0.2, 1.3, 2.6, 3.5]) { c.t = t + 0.5; assert.ok(ink(c, t).includes("Let's try!")); } c.key('KeyA'); assert.ok(c.open); if (l === 2) c.click(430, 330); else c.key('Enter'); assert.ok(!c.open); }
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
