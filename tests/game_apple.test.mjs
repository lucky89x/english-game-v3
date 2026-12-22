// The deeper apple (core/deep/apple.js, ui/deep/apple.js, the apple branches of game/minigames.js): node --test tests/game_apple.test.mjs
// Longer run of the bots: VISITS=2000 node --test tests/game_apple.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../src/core/deep/apple.js';
import { finish, bots, botFaults } from '../src/core/levels.js';
import { ORCHARD_TREES, ORCHARD_CROWN } from '../src/core/regions/village.js';
import village from '../src/core/regions/village.js';
import { prng, goodLine, goodLevels } from './deep_help.mjs';

const VISITS = +process.env.VISITS || 60, E0 = { gold: 0, rotten: 0 }, FARM = readFileSync(new URL('../src/game/minigames.js', import.meta.url), 'utf8').replace(/\r/g, '');
const allBaskets = (max = 8) => { const out = []; for (let a = 0; a <= max; a++) for (let b = 0; a + b <= max; b++) for (let c = 0; a + b + c <= max; c++) for (let d = 0; a + b + c + d <= max; d++) out.push({ red: a, green: b, pear: c, plum: d, ...E0 }); return out; }, BASKETS = allBaskets();
const N = (w) => (/^an?$/.test(w) ? 1 : w === 'no' ? 0 : G.NUM.indexOf(w.toLowerCase())), K = (w) => G.KINDS.find((k) => G.FRUIT[k].slice(0, 2).includes(w)), sum = (c) => c.red + c.green + c.pear + c.plum;

// ---------------------------------------------------------------- a second reader: from the English alone, written without looking at the rules
const F = '(red apples?|green apples?|pears?|plums?)', W = '(an?|one|two|three|four|five|six|seven|eight)';
const only = (c, m) => G.KINDS.every((k) => c[k] === (m[k] || 0));
const READ = [
  [`^(?:Catch|I need|Could you bring me) ${W} ${F} and ${W} ${F}(?:, please\\.| for a cake\\.|, please\\?)$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[4])]: N(m[3]) })],
  [`^I have ${W} ${F}, but I need ${W}\\. (?:Bring me|Put) the rest`, (m) => ({ [K(m[2])]: N(m[3]) - N(m[1]) })],
  [`^Catch ${W} ${F} and the same number of ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[3])]: N(m[1]) })],
  [`^There are ${W} of us, and everyone wants a ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]) })],
  [`^My ${W} (?:sisters|cousins|brothers) want ${W} ${F} each\\.`, (m) => ({ [K(m[3])]: N(m[1]) * N(m[2]) })],
  [`^I need ${W} apples: ${W} red ones, and the rest green\\.$`, (m) => ({ red: N(m[2]), green: N(m[1]) - N(m[2]) })],
  [`^Catch ${W} ${F}\\. I want one more ${F} than ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[3])]: N(m[1]) + 1 })],
  [`^I've (?:already )?got ${W} of the ${W} ${F} I need\\.`, (m) => ({ [K(m[3])]: N(m[2]) - N(m[1]) })],
  [`^I'd like two ${F} and twice as many ${F}\\.$`, (m) => ({ [K(m[1])]: 2, [K(m[2])]: 4 })], [`^I'd like four ${F} and half as many ${F}\\.$`, (m) => ({ [K(m[1])]: 4, [K(m[2])]: 2 })],
  [`^Bring me as many ${F} as ${F}\\. I need ${W} pieces of fruit altogether\\.$`, (m) => ({ [K(m[1])]: N(m[3]) / 2, [K(m[2])]: N(m[3]) / 2 })],
  [`^Both of my neighbours want ${W} ${F} each, and I only want one\\.$`, (m) => ({ [K(m[2])]: 2 * N(m[1]) + 1 })],
  [`^I need half a dozen apples\\. Only ${W} should be red\\. The others must be green\\.$`, (m) => ({ red: N(m[1]), green: 6 - N(m[1]) })],
  [`^A bird has eaten ${W} of my ${W} ${F}\\. Please replace the ones it ate\\.$`, (m) => ({ [K(m[3])]: N(m[1]) })],
  [`^There are ${W} of us\\. Everyone wants a ${F}, and I also want two ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[3])]: 2 })],
  [`^I have a ${F} and no ${F}\\. I need ${W} ${F} and ${W} ${F}\\.$`, (m) => ({ [K(m[1])]: N(m[3]) - 1, [K(m[2])]: N(m[5]) })],
  [`^My two sisters want two ${F} each, and my brother wants ${W} ${F}\\.$`, (m) => ({ [K(m[1])]: 4, [K(m[3])]: N(m[2]) })],
  [`^I've got a ${F} and two ${F}, but I need ${W} of each\\.$`, (m) => ({ [K(m[1])]: N(m[3]) - 1, [K(m[2])]: N(m[3]) - 2 })],
  [`^Each of my ${W} sons wants a ${F} and ${W} ${F}\\.`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[4])]: N(m[1]) * N(m[3]) })],
  [`^Bring me two ${F}, twice as many ${F}, and a ${F}\\.$`, (m) => ({ [K(m[1])]: 2, [K(m[2])]: 4, [K(m[3])]: 1 })],
  [`^Catch ${W} pieces of fruit, but no ${F}(?:, please)?\\.(?: Put them.*)?$`, (m) => (c) => sum(c) === N(m[1]) && !c[K(m[2])]],
  [`^I'd like ${W} pieces of fruit\\. Any kind is fine except ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && !c[K(m[2])]],
  [`^Catch ${W} apples of the same colour, and nothing else\\.$`, (m) => (c) => only(c, { red: N(m[1]) }) || only(c, { green: N(m[1]) })],
  [`^I don't like ${F}, but I like everything else\\. Catch ${W} pieces of fruit\\.$`, (m) => (c) => sum(c) === N(m[2]) && !c[K(m[1])]],
  [`^Bring me ${F} or ${F}, but don't mix them\\. I need ${W}\\.$`, (m) => (c) => only(c, { [K(m[1])]: N(m[3]) }) || only(c, { [K(m[2])]: N(m[3]) })],
  [`^Catch at least two ${F}, but only ${W} pieces of fruit altogether\\.$`, (m) => (c) => c[K(m[1])] >= 2 && sum(c) === N(m[2])],
  [`^Catch ${W} or ${W} ${F}\\. You can add one ${F}, but not two\\.$`, (m) => (c) => [N(m[1]), N(m[2])].some((n) => only(c, { [K(m[3])]: n }) || only(c, { [K(m[3])]: n, [K(m[4])]: 1 }))],
  [`^I'd like either ${W} ${F} or ${W} ${F}, but not both\\.$`, (m) => (c) => only(c, { [K(m[2])]: N(m[1]) }) || only(c, { [K(m[4])]: N(m[3]) })],
  [`^Neither ${F} nor ${F} are allowed today\\. Catch ${W} pieces of fruit\\.$`, (m) => (c) => sum(c) === N(m[3]) && !c[K(m[1])] && !c[K(m[2])]],
  [`^Anything but ${F}, please! I need ${W} pieces of fruit\\.$`, (m) => (c) => sum(c) === N(m[2]) && !c[K(m[1])]],
  [`^Unless it is an apple, I don't want it\\. Catch ${W}\\.$`, (m) => (c) => c.red + c.green === N(m[1]) && sum(c) === N(m[1])],
  [`^Bring me at least ${W} ${F}, no more than one ${F}, and nothing else\\.$`, (m) => (c) => { const a = K(m[2]), b = K(m[3]); return c[a] >= N(m[1]) && c[b] < 2 && sum(c) === c[a] + c[b]; }],
  [`^Catch ${W} pieces of fruit, but no ${F}\\. At least three must be ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && !c[K(m[2])] && c[K(m[3])] >= 3],
  [`^I need ${W} pieces of fruit\\. Half of them must be ${F}, and I don't want any ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && c[K(m[2])] === N(m[1]) / 2 && !c[K(m[3])]],
  [`^Fill the whole basket with fruit, but leave the ${F} on the ground\\.$`, (m) => (c) => sum(c) === 8 && !c[K(m[1])]],
  [`^Catch ${W} pieces of fruit\\. No more than two can be ${F}, and none can be ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && c[K(m[2])] <= 2 && !c[K(m[3])]],
  [`^I need ${W} pieces of fruit\\. Most of them should be ${F}, but don't bring any ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && c[K(m[2])] > N(m[1]) / 2 && !c[K(m[3])]],
  [`^You can bring anything except ${F}, as long as at least three are ${F}\\. I need ${W}\\.$`, (m) => (c) => sum(c) === N(m[3]) && !c[K(m[1])] && c[K(m[2])] >= 3],
  [`^Put ${W} ${F}(?: and ${W} ${F})? in the basket`, (m) => ({ [K(m[2])]: N(m[1]), ...(m[4] ? { [K(m[4])]: N(m[3]) } : {}) })],
  [`(?:\\. Put|, so put|, so hide) ${W} ${F} in the (?:one|basket)`, (m) => ({ [K(m[2])]: N(m[1]) })],
  [`^Put either ${W} ${F} or ${W} ${F} in the basket .*, but not both\\.$`, (m) => (c) => only(c, { [K(m[2])]: N(m[1]) }) || only(c, { [K(m[4])]: N(m[3]) })],
  [`^There are three of us\\. Everyone wants a ${F} and a ${F}\\.`, (m) => ({ [K(m[1])]: 3, [K(m[2])]: 3 })],
  [`^Catch ${W} pieces of fruit\\. Half of them must be ${F}\\. Use`, (m) => (c) => sum(c) === N(m[1]) && c[K(m[2])] === N(m[1]) / 2],
  [`^I need ${W} pieces of fruit, and at least three must be ${F}\\. Use`, (m) => (c) => sum(c) === N(m[1]) && c[K(m[2])] >= 3],
].map(([re, f]) => [new RegExp(re), f]);
const WHERE = { on: 'on the table', under: 'under the table', gap: 'between the table and the ladder', ladder: 'under the ladder', barrels: 'between the barrels' };
/** { ok(count), place } from the words of the order. */
function readOrder(text) {
  const hits = READ.map(([re, f]) => [re.exec(text), f]).filter(([m]) => m); assert.ok(hits.length >= 1, 'nobody understands: ' + text); const [m, f] = hits[0], a = f(m), ok = typeof a === 'function' ? a : (c) => only(c, a);
  const rest = text.replace(/Don't use the basket .*?\. /, '').replace(/^The basket .*? has a hole, /, '').replace(/^Everyone will look .*? first, /, ''), found = Object.keys(WHERE).filter((id) => rest.includes(WHERE[id]));
  assert.ok(found.length <= 1, text); return { ok, place: found[0] || 'hana', exact: typeof a !== 'function' };
}

test('apple: three levels, their texts, the trees of the village', () => {
  assert.equal(G.LEVELS.length, 3); goodLevels(G.LEVELS); assert.deepEqual(G.TREES, ORCHARD_TREES.slice(0, 3)); assert.ok(Math.abs(G.CROWN - (ORCHARD_CROWN - 0.6)) < 0.01);
  for (const l of [...Object.values(G.LINES).map((x) => x.en), ...G.PRAISE, ...Object.values(G.SAY), G.HELPER.en]) goodLine(l, 110); for (const l of Object.values(G.LINES)) assert.ok(l.vi.length > 10 && l.vi.length < 150 && !/—/.test(l.vi));
  for (const [id, p] of Object.entries(G.PLACES)) { assert.ok(village.walkable(p.stand[0], p.stand[1], 0.5), id + ' can be reached'); assert.ok(p.stand[0] > 39.2 && p.stand[0] < 62.2 && p.stand[1] > -5 && p.stand[1] < 25, id + ' is inside the fence'); for (const [x, z] of ORCHARD_TREES) assert.ok(Math.hypot(p.at[0] - x, p.at[1] - z) > 1.6, id + ' stands in a tree'); }
  for (const lv of [1, 2, 3]) { const z = G.zonesOf(lv).map((id) => G.PLACES[id]); for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) assert.ok(Math.hypot(z[i].stand[0] - z[j].stand[0], z[i].stand[1] - z[j].stand[1]) > z[i].r + z[j].r - 0.01, 'two rings do not touch'); }
});
test('apple: every order is good English, can be done with eight places, and a second reader finds the same baskets', () => {
  const rnd = prng(3), texts = new Set();
  for (const f of G.FRAMES) for (let i = 0; i < 40; i++) {
    const o = G.makeOrder(f.id, rnd), r = readOrder(o.text), mine = BASKETS.filter((c) => o.ok(c)), theirs = BASKETS.filter((c) => r.ok(c)); texts.add(o.text);
    goodLine(o.text, 118); goodLine(o.why, 96); assert.deepEqual(mine, theirs, o.text); assert.equal(o.place, r.place, o.text); assert.ok(mine.length >= 1); assert.ok(o.ok({ ...o.goal, ...E0 }), o.text + JSON.stringify(o.goal)); assert.equal(o.closed, mine.length === 1 && r.exact, o.text);
    for (const k of o.no) assert.equal(o.goal[k], 0); for (const m of o.marks) assert.ok(o.text.toLowerCase().includes(m.toLowerCase()), `"${m}" is not in: ${o.text}`); assert.ok(o.marks.length);
    // a golden apple never spoils an order that has a place left for it
    if (sum(o.goal) < 8) assert.ok(o.ok({ ...o.goal, gold: 1, rotten: 0 }), 'gold: ' + o.text); if (o.closed) assert.ok(sum(o.goal) <= 7, 'a place for gold: ' + o.text);
  }
  assert.ok(texts.size > 400, String(texts.size)); assert.equal(new Set(G.FRAMES.map((f) => f.id)).size, G.FRAMES.length); for (const l of [1, 2, 3]) { const p = G.practice(l); goodLine(p.text); goodLine(p.why); assert.ok(p.ok({ ...p.goal, ...E0 })); assert.equal(Object.keys(WHERE).find((id) => p.text.includes(WHERE[id])) || 'hana', p.place); }
  for (const l of [1, 2, 3]) for (const g of [6, 7, 8, 9]) for (let s = 0; s < 20; s++) { const v = G.makeVisit(l, g, {}, prng(s)); assert.equal(v.length, 6); assert.equal(new Set(v.map((o) => o.id)).size, 6, 'six different ways of asking'); assert.deepEqual(v.map((o) => o.part), ['warm', 'twist', 'twist', 'twist', 'final', 'final']); for (const o of v) assert.ok(!G.frame(o.id).bands || G.frame(o.id).bands === (g >= 8 ? 'B' : 'A')); }
  { const v = G.makeVisit(1, 6, { miss: ['b4'], seen: [] }, prng(4)); assert.ok(v.some((o) => o.id === 'b4'), 'what went wrong comes back'); }
});

// ---------------------------------------------------------------- players: each has an idea of the order and runs about with it
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
/** Somebody who only picks out numbers, fruit words and the thing the basket has to do with. */
function halfIdea(text, rnd) {
  const c = { red: 0, green: 0, pear: 0, plum: 0 }, words = text.replace(/[.,!?:]/g, '').split(' '); let n = 0, T = 0;
  words.forEach((w, i) => { const v = N(w); if (v > 0) n = v; const two = K(`${w} ${words[i + 1]}`), k = two || K(w); if (k) { c[k] = Math.max(c[k], n || 1 + Math.floor(rnd() * 3)); n = 0; } else if (/^fruit|^apples$/.test(w) && !/^(red|green)$/.test(words[i - 1] || '') && n) { T = n; n = 0; } });
  if (n && sum(c)) { const k = G.KINDS.find((x) => c[x]); if (rnd() < 0.5) c[k] = n; } while (T && sum(c) < T) { const named = G.KINDS.filter((k) => c[k]); c[pick(named.length && rnd() < 0.7 ? named : G.KINDS, rnd)] += 1; } while (sum(c) > 8) c[G.KINDS.find((k) => c[k])] -= 1; if (!sum(c)) c[pick(G.KINDS, rnd)] = 2;
  const near = G.BASKETS.filter((b) => G.PLACES[b].nouns.some((x) => text.includes(x))); return { goal: c, place: near.length ? pick(near, rnd) : 'hana' };
}
const IDEA = {
  reader: (o) => { const r = readOrder(o.text); return { goal: o.goal, place: r.place }; }, half: (o, rnd) => halfIdea(o.text, rnd),
  blind: (o, rnd) => ({ goal: null, n: 2 + Math.floor(rnd() * 5), place: 'any' }), random: (o, rnd) => ({ goal: null, n: 1 + Math.floor(rnd() * 8), place: 'any' }), still: () => null,
};
/** One visit on the real rules, a tenth of a second a step. */
export function visit(name, rnd, { level = 1, grade = 6, first = false, dt = 0.1, speed = 5.6, dodge = 0.9 } = {}) {
  const h = new G.Harvest({ level, grade, rnd, first, free: (x, z) => village.walkable(x, z, 0.5) }), pos = { x: 43.2, z: 6.6 }; let idea, seen = null, near = null, wait = 0, t = 0, tries = 0, round = 0, side = 0;
  while (h.phase !== 'over' && t < 1200) {
    t += dt; if (h.phase === 'check') { wait += dt; if (wait > 1.6) { const again = !h.check.done; wait = 0; h.close(); if (again && idea && idea.goal && name === 'half') { idea.goal = { ...idea.goal }; const k = pick(G.KINDS.filter((x) => idea.goal[x]).concat(pick(G.KINDS, rnd)), rnd); idea.goal[k] = Math.max(0, Math.min(5, idea.goal[k] + pick([-2, -1, 1, 2], rnd))); if (!sum(idea.goal)) idea.goal[k] = 1; } if (again && idea && !idea.goal) idea.n = Math.max(1, Math.min(8, idea.n + pick([-1, 1, 2], rnd))); } continue; }
    if (h.o !== seen) { seen = h.o; idea = IDEA[name](h.o, rnd); near = null; tries = 0; } h.update(dt, pos); if (h.phase !== 'play' || !idea) continue;
    const c = G.countOf(h.basket), goal = idea.goal, spare = G.SLOTS - h.basket.length; let to = null;
    const useful = (k) => (k === 'gold' ? spare > (goal ? sum(goal) - G.KINDS.reduce((s, x) => s + Math.min(goal[x], c[x]), 0) : 0) : k === 'rotten' ? !goal && name === 'random' : goal ? c[k] < goal[k] : true);
    const bad = goal ? c.rotten > 0 || G.KINDS.some((k) => c[k] > goal[k]) : false, ready = goal ? !bad && G.KINDS.every((k) => c[k] === goal[k]) : h.basket.length >= idea.n;
    if (bad) to = G.PLACES.compost.stand; else if (ready) { if (idea.place === 'any') near = near || pick(h.zones.filter((z) => z !== 'compost'), rnd); to = G.PLACES[idea.place === 'any' ? near : idea.place].stand; if (h.zone && !h.ready(h.zone) && h.basket.length && ++tries > 20) idea.n = Math.min(8, h.basket.length + 1); }
    else { let best = Infinity; for (const f of h.pool) if (f.live && useful(f.kind) && f.y < 4.7) { const d = Math.max(0, Math.hypot(f.x - pos.x, f.z - pos.z) - 0.7), left = (f.y - 0.25) / f.v; if (d / speed < left && left < best) { best = left; to = [f.x, f.z]; } } if (!to) to = [G.CENTRE[0], G.CENTRE[1]]; }
    // step out of the way of a fruit nobody wants
    if (goal) for (const f of h.pool) if (f.live && !useful(f.kind) && f.y < 3.4 && f.y > 0.3) { const d = Math.hypot(f.x - pos.x, f.z - pos.z); if (d < 1.7 && rnd() < dodge) { const k = d || 1; to = [pos.x + (pos.x - f.x) / k * 2 + 0.1, pos.z + (pos.z - f.z) / k * 2]; break; } }
    if (name === 'random' && rnd() < 0.3) to = [pos.x + (rnd() - 0.5) * 8, pos.z + (rnd() - 0.5) * 8]; const d = Math.hypot(to[0] - pos.x, to[1] - pos.z), s = Math.min(d, speed * dt); if (d > 0.35) {      // trees and crates stand in the way: round them
      let a = Math.atan2(to[1] - pos.z, to[0] - pos.x); if (round > 0) { round -= dt; a += side; } const x = pos.x + Math.cos(a) * s, z = pos.z + Math.sin(a) * s; if (village.walkable(x, z, 0.4)) { pos.x = x; pos.z = z; } else { round = 0.5; side = rnd() < 0.5 ? 1.5 : -1.5; }
    }
  }
  return { ...h.result(), t, log: h.log };
}
test('apple: who does not read does not win, who reads does', () => {
  for (const level of [1, 2, 3]) for (const grade of [6, 8]) {
    let time = 0, runs = 0; const rates = bots((name, rnd) => { const r = visit(name, rnd, { level, grade }); if (name === 'reader') { time += r.t; runs += 1; } return r; }, VISITS); const slack = VISITS < 500 ? { random: [0, 0.04], blind: [0, 0.07], half: [0, 0.32], reader: [0.93, 1] } : {};
    if (process.env.SHOW) console.log(level, grade, Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(0)}/${(v.skill * 100).toFixed(0)}`).join('  '), 'reader', (time / runs).toFixed(0) + ' s'); assert.deepEqual(botFaults(rates, slack), [], `level ${level} grade ${grade}`);
  }
});

// ---------------------------------------------------------------- the rules of play, with made-up fruit
const AT = (id) => ({ x: G.PLACES[id].stand[0], z: G.PLACES[id].stand[1] }), FAR = { x: 46, z: 6.5 };
function playing({ level = 1, n = 0, seed = 5, order = null, ...o } = {}) { const said = [], h = new G.Harvest({ level, grade: 6, rnd: prng(seed), on: (name, d) => said.push([name, d]), ...o }); if (n) { h.n = n; h.ask(h.orders[n]); } if (order) h.o = order; h.start(); h.spawn = () => {}; h.said = said; return h; }
const fill = (o) => G.KINDS.flatMap((k) => Array(o.goal[k]).fill(k)), wait = (h, pos, sec, dt = 0.05) => { for (let t = 0; t < sec; t += dt) h.update(dt, pos); };
test('apple: catching, the full basket, the compost heap, standing still and the key E', () => {
  const h = playing(); h.pool[0] = Object.assign(h.pool[0], { live: true, x: FAR.x + 0.5, z: FAR.z, y: 2.1, v: 1.7, kind: 'plum' }); h.pool[1] = Object.assign(h.pool[1], { live: true, x: FAR.x + 3, z: FAR.z, y: 2.1, v: 1.7, kind: 'pear' }); wait(h, FAR, 1.6); assert.deepEqual(h.basket, ['plum']); assert.equal(h.score, 1); assert.ok(h.said.some(([n]) => n === 'splash')); assert.ok(!h.pool.some((f) => f.live));
  h.catchIt({ kind: 'gold', gold: true }); assert.equal(h.score, 4); while (h.basket.length < 8) h.catchIt({ kind: 'red' }); const s = h.score; h.catchIt({ kind: 'red' }); assert.equal(h.basket.length, 8); assert.equal(h.score, s); assert.equal(h.said.at(-1)[0], 'full');
  h.basket = ['red', 'pear', 'plum', 'green']; wait(h, AT('compost'), 0.6); assert.equal(h.basket.length, 4, 'walking through the ring does nothing'); wait(h, AT('compost'), 0.5); assert.deepEqual(h.basket, ['red', 'pear', 'plum'], 'the top one first'); wait(h, AT('compost'), 0.55); assert.equal(h.basket.length, 2, 'then faster'); assert.equal(h.act(), true); assert.equal(h.basket.length, 1);
  { const p = AT('hana'); for (let i = 0; i < 40; i++) { p.x += i % 2 ? 0.1 : -0.1; h.update(0.05, p); } assert.equal(h.phase, 'play', 'who runs about in the ring is not asked'); } h.basket = []; wait(h, AT('hana'), 3); assert.equal(h.phase, 'play', 'an empty basket is not looked at'); assert.equal(h.act(), false); h.basket = ['red']; h.update(0.05, AT('hana')); assert.equal(h.act(), true); assert.equal(h.phase, 'check');
});
test('apple: right, one repair, then the explanation; the clock stops while the child reads', () => {
  const h = playing(); wait(h, FAR, 2); const left = h.left; h.basket = fill(h.o); wait(h, AT('hana'), 1); assert.equal(h.check.kind, 'right'); assert.ok(h.pts >= 20); assert.equal(h.clean, 1); const l1 = h.left; wait(h, FAR, 20); assert.equal(h.left, l1); assert.ok(l1 < left); h.close(); assert.equal(h.phase, 'read'); assert.equal(h.n, 1); assert.equal(h.basket.length, 0); const l2 = h.left; wait(h, FAR, 3); assert.equal(h.left, l2, 'reading is free'); wait(h, { x: 48, z: 6 }, 0.1); assert.equal(h.phase, 'play', 'the first step starts the clock');
  h.basket = [...fill(h.o), 'plum', 'pear', 'red', 'green'].slice(0, 8); wait(h, AT('hana'), 1); assert.equal(h.check.kind, 'again'); assert.equal(h.check.done, false); h.close(); assert.equal(h.phase, 'play'); wait(h, AT('hana'), 3); assert.equal(h.phase, 'play', 'the same basket is not looked at twice'); h.basket = fill(h.o); wait(h, AT('hana'), 1); assert.equal(h.check.kind, 'right'); assert.equal(h.log[1].fixed, true); assert.equal(h.clean, 1); h.close();
  h.start(); h.basket = ['red']; h.o = { ...h.o, ok: () => false }; wait(h, AT('hana'), 1); h.close(); h.basket = ['red', 'red']; wait(h, AT('hana'), 1); assert.equal(h.check.kind, 'lost'); assert.equal(h.check.line, h.o.why); assert.equal(h.miss.length, 1); h.close(); assert.equal(h.n, 3);
  h.start(); wait(h, FAR, 80, 0.5); assert.equal(h.check.kind, 'time'); h.close(); assert.equal(h.n, 4); assert.ok(h.left >= 60, 'a new round, a new clock'); h.start(); h.left = 3; h.basket = fill(h.o); wait(h, AT('hana'), 1); h.close(); assert.ok(h.left >= 45, 'the second order of a round has time enough');
});
test('apple: rotten apples, golden apples, the wrong basket and the sheep', () => {
  const o = G.makeOrder('f1', prng(2)), h = playing({ level: 2, order: o }); h.basket = [...fill(o), 'rotten']; wait(h, AT('hana'), 1); assert.equal(h.check.kind, 'rotten'); h.close(); h.basket = [...fill(o), 'gold']; wait(h, AT('hana'), 1); assert.equal(h.check.kind, 'right'); assert.equal(h.golds, 1); h.close();
  const k = G.makeOrder('l1', prng(7)), s = playing({ level: 3, order: k }), other = G.BASKETS.find((b) => b !== k.place); assert.equal(s.zoneAt(AT('hana')), null, 'on level 3 the fruit goes into a basket, not to Hana'); s.basket = fill(k); wait(s, AT(other), 1); assert.equal(s.check.kind, 'sheep'); assert.equal(s.check.done, true); assert.equal(s.right, 0); s.close(); s.start(); s.basket = fill(s.o); wait(s, AT(s.o.place), 1); assert.equal(s.check.kind, 'right');
});
test('apple: the first visit, the helper, the end and what goes into the bag', () => {
  for (const level of [1, 2, 3]) { const h = playing({ level, first: true }); assert.ok(h.trying); wait(h, FAR, 100, 0.5); assert.equal(h.phase, 'play', 'no clock while trying'); h.basket = ['rotten']; h.zone = h.o.place; h.judge(h.zone); assert.equal(h.check.done, false); h.close(); h.basket = fill(h.o); h.judge(h.o.place); assert.equal(h.check.kind, 'right'); assert.equal(h.pts, 0); h.close(); assert.equal(h.n, 0); assert.equal(h.log.length, 0); }
  { const a = playing({ helper: true }), b = playing(); assert.equal(a.left, b.left + 15); }
  const h = playing(); h.score = 200; h.reds = 90; h.goldCaught = 9; for (let i = 0; i < 6; i++) { h.start(); h.basket = [...fill(h.o), 'gold'].slice(0, 8); h.judge('hana'); h.close(); } assert.equal(h.phase, 'over'); const r = h.result(), p = { mini: { stars: [], best: {} } }; assert.deepEqual([r.goal, r.clean, r.skill, r.reds + r.golds, r.golds, r.asked, r.right], [true, true, true, G.BAG_MAX, 4, 6, 6]);
  const f = finish(p, 'apple', 3, 1, r); assert.equal(f.stars, 3); assert.equal(f.opened, 2); assert.equal(p.mini.lv.apple.seen.length, 6); goodLine(r.text); { const x = playing(); x.finish(); const q = x.result(); assert.deepEqual([q.goal, q.asked, q.seen.length], [false, 0, 0]); }
});
test('apple: the old bargain of tests/e2e.mjs: fruit falls by itself, three catches in ten seconds, the clock turned down ends it', () => {
  for (let s = 1; s <= 200; s++) { const h = new G.Harvest({ level: 1, grade: 6, first: true, rnd: prng(s) }), pos = { x: 42.7, z: 6 }; let n = 0; while (n < 40 && h.score < 3) { const a = h.pool.find((q) => q.live && q.y < 3.5); if (a) { pos.x = a.x; pos.z = a.z; } for (let i = 0; i < 5; i++) h.update(0.05, pos); n++; } assert.ok(n < 38, `seed ${s}: ${n}`); assert.notEqual(h.phase, 'check'); }
  for (const s of ["this.api.levels.choose('apple', 'Hana', 'apples', talk", 'if (lv) this.harvest(this.active)', 'const cut = a.time < a.shown - 0.5', 'if (cut) a.deep.finish()', "this.api.levels.finish('apple', a.lv.level, res); best.apple = "]) assert.ok(FARM.includes(s), s);
});

// ---------------------------------------------------------------- the strip and the cards
test('apple: every card and the strip on a made-up canvas; keys and presses', async () => {
  const U = await import('../src/ui/deep/apple.js'), { frame, fakeCanvas } = await import('./deep_help.mjs'); assert.equal(typeof U.MAP.scene, 'function'); { const f = fakeCanvas(); U.MAP.scene(f.ctx, 1); }
  for (const level of [1, 2, 3]) for (const first of [true, false]) assert.ok(U.talk({ level, first }).every((x) => x.who === 'Hana' && x.en && x.vi));
  const see = (v) => { v.since = 5; return frame({ draw: (c, w, h, t) => v.draw(c, w, h, t) }).join(' ').replace(/ +/g, ' '); };
  for (const f of G.FRAMES) for (let s = 0; s < 3; s++) {
    const left = [], h = playing({ level: f.level, seed: s, helper: s === 2, order: G.makeOrder(f.id, prng(s)) }), v = new U.HarvestView(h, { leave: () => left.push(1) }); h.on = (n, d) => v.event(n, d); h.phase = 'read'; const all = (x) => { const t = see(v); assert.ok(t.includes(x), `${x} | ${t}`); };
    all(h.o.text); all('Go!'); v.calm = 0; assert.equal(v.key('KeyE'), true); assert.equal(h.phase, 'play'); v.calm = 0; all(h.o.text); assert.equal(v.key('Space'), false, 'the jump stays a jump'); assert.equal(v.key('KeyW'), false); assert.equal(v.key('KeyE'), true, 'E never talks to somebody else here'); assert.equal(h.phase, 'play'); v.click(U.BOXES.out.x + 5, U.BOXES.out.y + 5); assert.equal(left.length, 1);
    h.basket = f.level > 1 ? ['rotten', 'red', 'gold'] : ['red', 'gold']; h.zone = h.o.place; if (!h.o.ok(G.countOf(h.basket)) || h.basket[0] === 'rotten') { h.judge(h.o.place); all('Try again'); all(h.o.text); v.click(280, 300); assert.equal(h.phase, 'check', 'a press at once is not taken'); v.calm = 0; v.click(280, 300); assert.equal(h.phase, 'play'); h.basket.push('plum'); if (!h.o.ok(G.countOf(h.basket)) || h.basket[0] === 'rotten') { h.judge(h.o.place); assert.ok(h.check.done); all(h.o.why); all('Go on'); v.calm = 0; v.key('Enter'); assert.equal(h.n, 1); h.start(); } }
    h.basket = [...fill(h.o)]; h.judge(h.o.place); const n = h.n; all('Right!'); v.since = 0; for (let i = 0; i < 80; i++) v.step(0.05); assert.equal(h.n, n + 1, 'praise goes by itself');
    h.finish(); v.end(h.result()); all('điểm'); assert.equal(v.key('KeyE'), false, 'the last words belong to the game'); v.dispose(); v.dispose();
  }
});
test('apple: level 3: the right basket with the wrong fruit: only the words about the fruit are marked, and the answer names the fruit', () => {
  const r = prng(77); for (const f of G.FRAMES.filter((x) => x.level === 3)) for (let i = 0; i < 40; i++) {
    const h = new G.Harvest({ level: 3, rnd: r }); h.ask(G.makeOrder(f.id, r)); h.start(); const { o } = h, w = G.PLACES[o.place].words; h.basket = ['red', 'green', 'pear', 'plum', 'plum', 'pear', 'green']; h.judge(o.place); assert.equal(h.check.kind, 'again');
    assert.ok(h.check.marks.length && h.check.marks.every((m) => o.text.includes(m) && !m.includes(w)), `${f.id}: ${h.check.marks}`); assert.deepEqual(h.marks, h.check.marks); h.close(); h.basket.pop(); h.judge(o.place); assert.equal(h.check.kind, 'lost'); assert.match(o.why, /apple|pear|plum|pieces|others|put (one|two|three)/, `${f.id}: ${o.why}`);
    const k = new G.Harvest({ level: 3, rnd: r }); k.ask(o); k.start(); k.basket = ['red']; k.judge(G.BASKETS.find((b) => b !== o.place)); assert.equal(k.check.kind, 'sheep'); assert.ok(k.check.marks.length && k.check.marks.every((m) => m.includes(w)), f.id);
  }
});
