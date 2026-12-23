// The deeper apple (core/deep/apple.js, ui/deep/apple.js, the apple branches of game/minigames.js): node --test tests/game_apple.test.mjs
// Longer run of the bots: VISITS=2000 node --test tests/game_apple.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../src/core/deep/apple.js';
import { finish, lvOf, bots, botFaults } from '../src/core/levels.js';
import { ORCHARD_TREES, ORCHARD_CROWN } from '../src/core/regions/village.js';
import village from '../src/core/regions/village.js';
const ORCHARD_BOX = { x0: 39.2, x1: 62.2, z0: -5, z1: 25 };      // the fence of world/village.js (three.js: not to be loaded here; a test below reads the numbers)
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

// ---------------------------------------------------------------- the second reader of levels 4 and 5: which tree, which guest (facts of the map, not of the rules)
const TREES6 = ORCHARD_TREES, gap = ([x, z]) => Math.min(x - ORCHARD_BOX.x0, ORCHARD_BOX.x1 - x, z - ORCHARD_BOX.z0, ORCHARD_BOX.z1 - z), KINDS6 = ['apple', 'orange', 'pear', 'lemon', 'peach', 'plum'];
/** The trees that fit the words, as numbers. bird: where it sits. */
function treesOf(text, s, bird = -1) {
  const all = [0, 1, 2, 3, 4, 5], rib = (i) => i === s.both || i === s.ribbon, lad = (i) => i === s.both || i === s.ladder, tall = (i) => i === s.tall, thing = { swing: s.swing, kite: s.kite, scarecrow: s.scarecrow }; let m;
  const nearest = (a) => { const o = [...a].sort((p, q) => gap(TREES6[p]) - gap(TREES6[q])); assert.ok(gap(TREES6[o[1]]) - gap(TREES6[o[0]]) >= 3, 'nearer to the fence at one look'); return o[0]; };
  if ((m = /two (?:[a-z ]+) (?:under|from) the (taller|shorter) tree with a ribbon and .* under the tree (?:with|next to) the (\w+)\.$/.exec(text))) return [all.find((i) => rib(i) && tall(i) === (m[1] === 'taller')), thing[m[2]]];
  if ((m = /from the tree (?:with|next to) the (\w+) and twice .* from the (taller|shorter) tree with a ribbon\.$/.exec(text))) return [thing[m[1]], all.find((i) => rib(i) && tall(i) === (m[2] === 'taller'))];
  if ((m = /each (?:of the )?trees? (?:with|that have) a (ladder|ribbon)/.exec(text))) return all.filter(m[1] === 'ladder' ? lad : rib);
  if ((m = /between the (\w+) tree and the (\w+) tree/.exec(text))) { const [a, b] = [m[1], m[2]].map((w) => TREES6[KINDS6.indexOf(w)]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); return all.filter((i) => { const [x, z] = TREES6[i], k = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / L / L, off = Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / L; return k > 0.3 && k < 0.7 && off < L * 0.22; }); }
  if ((m = /(?:Don't go to|Forget) the tree .*?(swing|kite|scarecrow).*under the one .*?(swing|kite|scarecrow)/.exec(text))) { assert.notEqual(m[1], m[2]); return [thing[m[2]]]; }
  if (/Unless a tree has a ribbon.*tallest tree isn't/.test(text) || /a tree with a ribbon, but not in the tallest/.test(text)) return all.filter((i) => rib(i) && !tall(i)); if ((m = /Two trees have a ribbon\. Go to the (taller|shorter) one/.exec(text)) || (m = /the (taller|shorter) tree with a ribbon/.exec(text))) return all.filter((i) => rib(i) && tall(i) === (m[1] === 'taller'));
  if (/from a tree with a ribbon, but not from the one that is nearer to the fence/.test(text)) return all.filter((i) => rib(i) && i !== nearest(all.filter(rib))); if (/two trees with a ribbon, go to the one nearer to the fence/.test(text)) return [nearest(all.filter(rib))];
  if (/bird is sitting in (?:the wrong one|one of the trees with a ladder)/.test(text)) { assert.ok(lad(bird)); return all.filter((i) => lad(i) && i !== bird); }
  if (/ladder.*(?:without a ribbon|no ribbon)/.test(text)) return all.filter((i) => lad(i) && !rib(i)); if (/ribbon, but no ladder/.test(text)) return all.filter((i) => rib(i) && !lad(i)); if (/ladder.*(?:with|also has|and) a ribbon/.test(text)) return all.filter((i) => lad(i) && rib(i));
  if (/^The tallest tree/.test(text)) return all.filter(tall); if ((m = /with the (red|blue) ribbon/.exec(text))) return all.filter((i) => rib(i) && (i === s.red) === (m[1] === 'red')); if ((m = /the tree (?:with|next to) the (swing|kite|scarecrow)/i.exec(text))) return [thing[m[1]]]; assert.fail('no tree: ' + text);
}
const LOOKS5 = { Tom: { man: 1, glasses: 1, beard: 1 }, Sam: { man: 1, hat: 'yellow' }, Finn: { man: 1, glasses: 1 }, Rose: { hat: 'white' }, Anna: { red: 1 } }, PEOPLE = Object.keys(LOOKS5);
/** The guests who fit the words (Hana for the last basket). */
function guestsOf(text, s) {
  const row = s.seats.map((g) => G.GUESTS[g].name), fits = (f) => PEOPLE.filter((n) => f(LOOKS5[n], n)); let m; if (/five guests/.test(text)) return ['Hana'];
  if ((m = /^(\w+) and (\w+) (?:are sharing|share) a basket/.exec(text))) { assert.equal(!!LOOKS5[m[1]].man, !LOOKS5[m[2]].man, 'he and she'); return [m[1], m[2]]; }
  if ((m = /between (\w+) and (\w+)/.exec(text))) { const [a, b] = [row.indexOf(m[1]), row.indexOf(m[2])]; assert.equal(Math.abs(a - b), 2, text); return [row[(a + b) / 2]]; }
  if (/woman who isn't wearing a hat/.test(text)) return fits((p) => !p.man && !p.hat); if (/glasses,? but (?:no|hasn't got a) beard/.test(text)) return fits((p) => p.man && p.glasses && !p.beard); if (/woman with a hat/.test(text)) return fits((p) => !p.man && p.hat); if (/man (?:isn't wearing|without) glasses/.test(text)) return fits((p) => p.man && !p.glasses);
  if (/a hat or glasses, except/.test(text)) return fits((p) => !p.hat && !p.glasses); if (/hat is white|white hat/.test(text)) return fits((p) => p.hat === 'white'); if (/yellow hat/.test(text)) return fits((p) => p.hat === 'yellow'); if (/white beard/.test(text)) return fits((p) => p.beard); if (/red hair/.test(text)) return fits((p) => p.red);
  const named = PEOPLE.filter((n) => new RegExp(`\\b${n}\\b`).test(text)); assert.equal(named.length, 1, text); return named;
}
READ.push(...[
  [`Catch ${W} ${F} and ${W} ${F} there\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[4])]: N(m[3]) })], [`Take two ${F} from each (?:tree|of the trees)`, (m) => ({ [K(m[1])]: 4 })], [`(?:sisters|neighbours) want two ${F} each\\.$`, (m) => ({ [K(m[1])]: 4 })],
  [`^Catch two ${F} under .* and two ${F} under`, (m) => ({ [K(m[1])]: 2, [K(m[2])]: 2 })], [`^Get two ${F} from .* and twice as many ${F} from`, (m) => ({ [K(m[1])]: 2, [K(m[2])]: 4 })], [`^I have a ${F}, but I need ${W}\\. You can find the rest`, (m) => ({ [K(m[1])]: N(m[2]) - 1 })],
  [`^Take ${W} ${F} from a tree with a ribbon, but not from the one`, (m) => ({ [K(m[2])]: N(m[1]) })],
  [`(?:Bring me|I need) the key and ${W} ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]), key: 1 })], [`(?:[Cc]atch|I need) ${W} ${F}(?: there| under the (?:one|other one).*)?[.?]$`, (m) => ({ [K(m[2])]: N(m[1]) })],
  [`^Take ${W} ${F} and ${W} ${F} to \\w+, please\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[4])]: N(m[3]) })], [`^Catch ${W} ${F} and take it to Tom`, (m) => ({ [K(m[2])]: N(m[1]) })], [`(?:would like|wants|Take h(?:im|er)) ${W} ${F} and ${W} ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[4])]: N(m[3]) })], [`^(?!My five|Each).*(?:would like|wants) ${W} ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]) })],
  [`wants ${W} pieces of fruit, but no ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && !c[K(m[2])]], [`wants ${W} ${F} and the same number of ${F}\\.$`, (m) => ({ [K(m[2])]: N(m[1]), [K(m[3])]: N(m[1]) })], [`can't eat apples\\. Take her ${W} pieces of fruit\\.$`, (m) => (c) => sum(c) === N(m[1]) && !c.red && !c.green],
  [`would like ${W} pieces of fruit, as long as there are no ${F}\\.$`, (m) => (c) => sum(c) === N(m[1]) && !c[K(m[2])]], [`has eaten ${W} of \\w+'s ${W} ${F}! Please replace the ones it ate\\.$`, (m) => ({ [K(m[3])]: N(m[1]) })], [`had ${W} ${F}, but now s?he has only ${W}\\. Bring h(?:im|er) the missing ones\\.$`, (m) => ({ [K(m[2])]: N(m[1]) - N(m[3]) })],
  [`has left \\w+ only ${W} of h(?:is|er) ${W} ${F}\\. Please replace the ones it ate\\.$`, (m) => ({ [K(m[3])]: N(m[2]) - N(m[1]) })], [`has eaten half of \\w+'s ${W} ${F}\\. Replace them, and add ${W} ${F} because s?he is sad\\.$`, (m) => ({ [K(m[2])]: N(m[1]) / 2, [K(m[4])]: 1 })],
  [`He doesn't like ${F}, and she doesn't like ${F}\\. They want ${W} pieces that they both like\\.$`, (m) => (c) => sum(c) === N(m[3]) && !c[K(m[1])] && !c[K(m[2])]], [`She wants ${W} ${F}, and he wants one more than she does\\.$`, (m) => ({ [K(m[2])]: 2 * N(m[1]) + 1 })], [`only eats apples, and s?he doesn't like anything red\\. They want ${W} pieces that they both like\\.$`, (m) => ({ green: N(m[1]) })],
  [`only eats apples and ${F}\\. S?[Hh]e can't eat apples\\. They want ${W} pieces that they can both eat\\.$`, (m) => ({ [K(m[1])]: N(m[2]) })], [`Neither likes ${F}, and she can't eat ${F}\\. They want ${W} pieces that they can both eat\\.$`, (m) => (c) => sum(c) === N(m[3]) && !c[K(m[1])] && !c[K(m[2])]], [`She wants two ${F}, and he wants twice as many\\. Add a ${F}, too\\.$`, (m) => ({ [K(m[1])]: 6, [K(m[2])]: 1 })],
  [`^Bring me a ${F} for each of my five guests, and two ${F} for myself\\.$`, (m) => ({ [K(m[1])]: 5, [K(m[2])]: 2 })], [`^My five guests want a ${F} each, but \\w+ wants a ${F} instead\\.`, (m) => ({ [K(m[1])]: 4, [K(m[2])]: 1 })], [`^My five guests want a ${F} each, except for \\w+ and \\w+, who would rather have a ${F}\\.`, (m) => ({ [K(m[1])]: 3, [K(m[2])]: 2 })], [`^Each of my five guests wants a ${F}, and so do I\\. Bring them to me with a ${F} for the sheep\\.$`, (m) => ({ [K(m[1])]: 6, [K(m[2])]: 1 })],
].map(([re, f]) => [new RegExp(re), f]));
/** A whole order of levels 4 and 5 from the English and from what is to be seen: { ok, place, trees, key }. */
function readNew(o) {
  const text = o.text, hits = READ.map(([re, f]) => [re.exec(text), f]).filter(([m]) => m); assert.ok(hits.length, 'nobody understands: ' + text); const [m, f] = hits[0], a = f(m), key = typeof a === 'function' ? 0 : a.key || 0, ok = typeof a === 'function' ? a : (c) => only(c, a) && (c.key || 0) === key;
  if (o.scene.seats) { const who = guestsOf(text, o.scene); return { ok, key, exact: typeof a !== 'function', place: who.map((n) => (n === 'Hana' ? 'hana' : 's' + o.scene.seats.findIndex((g) => G.GUESTS[g].name === n))) }; } return { ok, key, exact: typeof a !== 'function', place: ['hana'], trees: treesOf(text, o.scene, o.bird) };
}

test('apple: five levels, their texts, the trees of the village', () => {
  assert.equal(G.LEVELS.length, 5); goodLevels(G.LEVELS); assert.deepEqual(G.TREES, ORCHARD_TREES.slice(0, 3)); assert.ok(Math.abs(G.CROWN - (ORCHARD_CROWN - 0.6)) < 0.01);
  for (const l of [...Object.values(G.LINES).map((x) => x.en), ...G.PRAISE, ...Object.values(G.SAY), G.HELPER.en]) goodLine(l, 110); for (const l of Object.values(G.LINES)) assert.ok(l.vi.length > 10 && l.vi.length < 150 && !/—/.test(l.vi));
  for (const [id, p] of Object.entries(G.PLACES)) { assert.ok(village.walkable(p.stand[0], p.stand[1], 0.5), id + ' can be reached'); assert.ok(Math.hypot(p.stand[0] - 42.7, p.stand[1] - 6) < 20, id + ' is not too far from Hana (22 m end the visit)'); assert.ok(p.stand[0] > 39.2 && p.stand[0] < 62.2 && p.stand[1] > -5 && p.stand[1] < 25, id + ' is inside the fence'); for (const [x, z] of ORCHARD_TREES) assert.ok(Math.hypot(p.at[0] - x, p.at[1] - z) > 1.6, id + ' stands in a tree'); }
  for (const lv of [1, 2, 3, 4, 5]) { const z = G.zonesOf(lv).map((id) => G.PLACES[id]); for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) assert.ok(Math.hypot(z[i].stand[0] - z[j].stand[0], z[i].stand[1] - z[j].stand[1]) > z[i].r + z[j].r - 0.01, 'two rings do not touch'); }
  // level 4: every tree can be stood under, its ring touches no other ring, the fence and the name boards are those of the village
  assert.deepEqual(G.ALL_TREES, ORCHARD_TREES); assert.deepEqual(G.BOARD, KINDS6); assert.deepEqual(G.FENCE, ORCHARD_BOX); const W3 = readFileSync(new URL('../src/world/village.js', import.meta.url), 'utf8').replace(/\r/g, ''); assert.ok(W3.includes('ORCHARD_BOX = { x0: 30 + EAST, x1: 53 + EAST, z0: -5, z1: 25,')); assert.ok(/en: 'Apple'.*en: 'Orange'.*en: 'Pear'.*\n.*en: 'Lemon'.*en: 'Peach'.*en: 'Plum'/.test(W3));
  for (const [i, [x, z]] of G.ALL_TREES.entries()) { for (const id of ['hana', 'compost']) assert.ok(Math.hypot(x - G.PLACES[id].stand[0], z - G.PLACES[id].stand[1]) > G.UNDER + G.PLACES[id].r, `tree ${i} and ${id}`); for (const [j, q] of G.ALL_TREES.entries()) if (j !== i) assert.ok(Math.hypot(x - q[0], z - q[1]) > 2 * G.UNDER, 'two trees'); assert.ok(Math.hypot(x - 42.7, z - 6) + G.UNDER + 1.5 < 22, 'the visit does not end there'); let free = 0; for (let k = 0; k < 40; k++) { const a = k * 0.157, r = 1.1 + (k % 5) * 0.4; if (village.walkable(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.5)) free += 1; } assert.ok(free > 30, `fruit has room under tree ${i}: ${free}`); }
});
test('apple: every order is good English, can be done with eight places, and a second reader finds the same baskets', () => {
  const rnd = prng(3), texts = new Set();
  for (const f of G.FRAMES.filter((x) => x.level < 4)) for (let i = 0; i < 40; i++) {
    const o = G.makeOrder(f.id, rnd), r = readOrder(o.text), mine = BASKETS.filter((c) => o.ok(c)), theirs = BASKETS.filter((c) => r.ok(c)); texts.add(o.text);
    goodLine(o.text, 120); goodLine(o.why, 96); assert.deepEqual(mine, theirs, o.text); assert.equal(o.place, r.place, o.text); assert.ok(mine.length >= 1); assert.ok(o.ok({ ...o.goal, ...E0 }), o.text + JSON.stringify(o.goal)); assert.equal(o.closed, mine.length === 1 && r.exact, o.text);
    for (const k of o.no) assert.equal(o.goal[k], 0); for (const m of o.marks) assert.ok(o.text.toLowerCase().includes(m.toLowerCase()), `"${m}" is not in: ${o.text}`); assert.ok(o.marks.length);
    // a golden apple never spoils an order that has a place left for it
    if (sum(o.goal) < 8) assert.ok(o.ok({ ...o.goal, gold: 1, rotten: 0 }), 'gold: ' + o.text); if (o.closed) assert.ok(sum(o.goal) <= 7, 'a place for gold: ' + o.text);
  }
  assert.ok(texts.size > 400, String(texts.size)); assert.equal(new Set(G.FRAMES.map((f) => f.id)).size, G.FRAMES.length); for (const l of [1, 2, 3]) { const p = G.practice(l); goodLine(p.text); goodLine(p.why); assert.ok(p.ok({ ...p.goal, ...E0 })); assert.equal(Object.keys(WHERE).find((id) => p.text.includes(WHERE[id])) || 'hana', p.place); }
  for (const l of [1, 2, 3]) for (const g of [6, 7, 8, 9]) for (let s = 0; s < 20; s++) { const v = G.makeVisit(l, g, {}, prng(s)); assert.equal(v.length, 6); assert.equal(new Set(v.map((o) => o.id)).size, 6, 'six different ways of asking'); assert.deepEqual(v.map((o) => o.part), ['warm', 'twist', 'twist', 'twist', 'final', 'final']); for (const o of v) assert.ok(!G.frame(o.id).bands || G.frame(o.id).bands === (g >= 8 ? 'B' : 'A')); }
  // levels 4 and 5: the same, and one right tree or guest, found by the second reader
  const seen = new Set(), NEW = G.FRAMES.filter((x) => x.level > 3); for (const f of NEW) for (let i = 0; i < 120; i++) {
    const o = G.makeOrder(f.id, rnd), r = readNew(o), key = r.key, mine = BASKETS.filter((c) => o.ok({ ...c, key })), theirs = BASKETS.filter((c) => r.ok({ ...c, key })), full = { ...o.goal, ...E0, key }; seen.add(o.text);
    goodLine(o.text, 132); goodLine(o.why, 96); assert.deepEqual(mine, theirs, o.text); assert.deepEqual([o.place].flat().sort(), [...r.place].sort(), o.text); if (o.trees) assert.deepEqual([...o.trees].sort(), [...r.trees].sort(), `${o.text} ${G.tellScene(4, o.scene)}`); else assert.equal(o.who.length, r.place.length); assert.equal(!!o.key, !!key);
    assert.ok(mine.length); assert.ok(o.ok(full), o.text); if (key) assert.ok(!o.ok({ ...full, key: 0 })); assert.equal(o.closed, r.exact, o.text); assert.ok(sum(o.goal) + key <= 7, 'a place for gold: ' + o.text); assert.ok(o.ok({ ...full, gold: 1 })); for (const k of o.no) assert.equal(o.goal[k], 0);
    assert.ok(o.marks.length); for (const m of o.marks) assert.ok(o.text.includes(m), `"${m}" is not in: ${o.text}`); if (o.wrong !== undefined) { assert.ok(!o.trees.includes(o.wrong), o.text); } if (o.bird !== undefined) assert.ok(!o.trees.includes(o.bird));
  } assert.ok(seen.size > 900, String(seen.size)); for (const l of [4, 5]) for (const g of [6, 9]) for (const p of new Set(G.partsOf(l))) { const n = G.partsOf(l).filter((x) => x === p).length; assert.ok(G.framesOf(l, g, p).length >= n * 2, `${l} ${g} ${p}: something new next time`); }
  for (const l of [4, 5]) for (let s = 0; s < 40; s++) { const sc = G.makeScene(l, prng(s)), p = G.practice(l, sc); goodLine(p.text); goodLine(p.why); assert.ok(p.ok({ ...p.goal, ...E0, key: 0 })); if (l === 4) assert.deepEqual(treesOf(p.text, sc), p.trees); else assert.equal(p.place, 's' + sc.seats.indexOf('tom')); for (const g of [6, 8]) { const v = G.makeVisit(l, g, {}, prng(s)); assert.deepEqual(v.map((o) => o.part), G.partsOf(l)); assert.equal(new Set(v.map((o) => o.id)).size, 6); assert.ok(v.every((o) => o.scene === v[0].scene), 'one orchard for the whole visit'); } }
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
/** Who knows half of the words sees "ladder" or "ribbon" in the order and goes to one of the trees with it; or takes a guest whose name or hat it says. */
function halfTrees(o, rnd) { const s = o.scene, t = o.text, on = { ribbon: [s.both, s.ribbon], ladder: [s.both, s.ladder], swing: [s.swing], kite: [s.kite], scarecrow: [s.scarecrow], tallest: [s.tall], 'the taller': [s.tall], 'the shorter': [s.both === s.tall ? s.ribbon : s.both], ...Object.fromEntries(KINDS6.map((k, i) => [k + ' tree', [i]])) }, ks = Object.keys(on).filter((k) => t.includes(k)); return Array.from({ length: o.trees.length }, () => pick(on[pick(ks, rnd)] || [0, 1, 2, 3, 4, 5], rnd)); }
function halfGuest(o, rnd) { const t = o.text, s = o.scene, on = { ...Object.fromEntries(PEOPLE.map((n) => [n, [n]])), 'woman': ['Rose', 'Anna'], 'man': ['Tom', 'Sam', 'Finn'], hat: ['Sam', 'Rose'], glasses: ['Tom', 'Finn'], beard: ['Tom'] }, ks = Object.keys(on).filter((k) => new RegExp(`\\b${k}\\b`).test(t)); if (t.includes('ring me ') || t.includes('to me')) return 'hana'; const who = pick(ks.length ? on[pick(ks, rnd)] : PEOPLE, rnd); return 's' + s.seats.findIndex((g) => G.GUESTS[g].name === who); }
const IDEA = {
  reader: (o) => { if (o.scene) { const r = readNew(o); return { goal: o.goal, place: r.place[0], trees: r.trees }; } const r = readOrder(o.text); return { goal: o.goal, place: r.place }; }, half: (o, rnd) => { const h = halfIdea(o.text.replace(/a (ribbon|ladder|hat|beard|tree|sheep)/g, '$1').replace(/(one|two) (tree|of|man|person|sister|neighbour)/gi, '$2'), rnd); return o.trees ? { ...h, place: 'hana', trees: halfTrees(o, rnd) } : o.who ? { ...h, place: halfGuest(o, rnd) } : h; },
  blind: (o, rnd) => ({ goal: null, n: 2 + Math.floor(rnd() * 5), place: 'any', trees: o.trees && [Math.floor(rnd() * 6)] }), random: (o, rnd) => ({ goal: null, n: 1 + Math.floor(rnd() * 8), place: 'any', trees: o.trees && [Math.floor(rnd() * 6)] }), still: () => null,
};
IDEA.child = IDEA.reader;
/** One visit on the real rules, a tenth of a second a step. */
export function visit(name, rnd, { level = 1, grade = 6, first = false, dt = 0.1, speed = 5.6, dodge = 0.9, think = 0, shaky = 0 } = {}) {
  // think: seconds of standing still when an order begins and before each new thing; shaky: how far beside the fruit it walks
  const h = new G.Harvest({ level, grade, rnd, first, free: (x, z) => village.walkable(x, z, 0.5) }), pos = { x: 43.2, z: 6.6 }; let pause = 0, todo = '', idea, seen = null, near = null, wait = 0, t = 0, tries = 0, round = 0, side = 0;
  while (h.phase !== 'over' && t < 1200) {
    t += dt; if (h.phase === 'check') { wait += dt; if (wait > 1.6) { const again = !h.check.done; wait = 0; h.close(); if (again && idea && idea.goal && name === 'half') { idea.goal = { ...idea.goal }; const k = pick(G.KINDS.filter((x) => idea.goal[x]).concat(pick(G.KINDS, rnd)), rnd); idea.goal[k] = Math.max(0, Math.min(5, idea.goal[k] + pick([-2, -1, 1, 2], rnd))); if (!sum(idea.goal)) idea.goal[k] = 1; } if (again && idea && !idea.goal) idea.n = Math.max(1, Math.min(8, idea.n + pick([-1, 1, 2], rnd))); } continue; }
    if (h.o !== seen) { seen = h.o; idea = IDEA[name](h.o, rnd); near = null; tries = 0; pause = think; todo = ''; } h.update(dt, pos); if (think && h.phase === 'read' && h.at > G.readSecs(h.o.text) + 1) h.close(); if (h.phase !== 'play' || !idea) continue;
    if (pause > 0) { pause -= dt; continue; }
    const c = G.countOf(h.basket), goal = idea.goal, spare = G.SLOTS - h.basket.length; let to = null;
    const useful = (k) => (k === 'gold' ? spare > (goal ? sum(goal) - G.KINDS.reduce((s, x) => s + Math.min(goal[x], c[x]), 0) : 0) : k === 'rotten' ? !goal && name === 'random' : goal ? c[k] < goal[k] : true);
    const bad = goal ? c.rotten > 0 || G.KINDS.some((k) => c[k] > goal[k]) : false, ready = goal ? !bad && G.KINDS.every((k) => c[k] === goal[k]) : h.basket.length >= idea.n;
    // level 4: the next tree that still has something for the basket
    const tree = idea.trees && !ready && !bad ? idea.trees.find((i) => !h.open.includes(i) || (goal && h.o.from && h.o.trees.includes(i) ? c[h.o.from[i]] < goal[h.o.from[i]] : goal && h.o.per && idea.trees.length > 1 ? h.src.filter((x, j) => x === i && goal[h.basket[j]]).length < h.o.per : true)) ?? idea.trees.at(-1) : -1, there = tree >= 0 && h.open.includes(tree), key = h.pool.find((f) => f.live && f.kind === 'key' && f.y < 3), stage = bad ? 'heap' : ready ? 'bring' : 'tree' + tree;
    if (stage !== todo) { todo = stage; pause = think * 0.6; } const mid = tree >= 0 ? G.ALL_TREES[tree] : G.CENTRE;
    if (key && spare && name !== 'blind' && name !== 'random') to = [key.x, key.z]; else if (tree >= 0 && !there && !bad) { const a = Math.atan2(pos.z - mid[1], pos.x - mid[0]); to = [mid[0] + Math.cos(a) * 1.7, mid[1] + Math.sin(a) * 1.7]; if (h.spent === tree && h.under === tree) to = [mid[0] + Math.cos(a) * 3.4, mid[1] + Math.sin(a) * 3.4]; } else if (h.o.key && h.open.length && ready && !h.basket.includes('key') && (name === 'reader' || name === 'child' || name === 'half')) to = [mid[0] + 1.6, mid[1] + 1.6]; else if (bad) to = G.PLACES.compost.stand; else if (ready) { if (idea.place === 'any') near = near || pick(h.zones.filter((z) => z !== 'compost'), rnd); to = G.PLACES[idea.place === 'any' ? near : idea.place].stand; if (h.zone && !h.ready(h.zone) && h.basket.length && ++tries > 20) idea.n = Math.min(8, h.basket.length + 1); }
    else { let best = Infinity; for (const f of h.pool) if (f.live && useful(f.kind) && f.y < 4.7) { const d = Math.max(0, Math.hypot(f.x - pos.x, f.z - pos.z) - 0.7), left = (f.y - 0.25) / f.v; if (d / speed < left && left < best) { best = left; to = [f.x, f.z]; } } if (to && shaky) to = [to[0] + (rnd() - 0.5) * shaky, to[1] + (rnd() - 0.5) * shaky]; if (!to) to = tree >= 0 ? [mid[0] + 1.5, mid[1] + 1.5] : [G.CENTRE[0], G.CENTRE[1]];
      if (h.bird && h.bird.state === 'down' && spare > 1 && ['reader', 'child'].includes(name)) to = [h.bird.x, h.bird.z]; }
    // step out of the way of a fruit nobody wants
    if (goal && !(tree >= 0 && !there)) for (const f of h.pool) if (f.live && f.kind !== 'key' && !useful(f.kind) && f.y < 3.4 && f.y > 0.3) { const d = Math.hypot(f.x - pos.x, f.z - pos.z); if (d < 1.7 && rnd() < dodge) { const k = d || 1; to = [pos.x + (pos.x - f.x) / k * 2 + 0.1, pos.z + (pos.z - f.z) / k * 2]; break; } }
    if (name === 'random' && rnd() < 0.3) to = [pos.x + (rnd() - 0.5) * 8, pos.z + (rnd() - 0.5) * 8]; const d = Math.hypot(to[0] - pos.x, to[1] - pos.z), s = Math.min(d, speed * dt); if (d > 0.35) {      // trees and crates stand in the way: round them
      let a = Math.atan2(to[1] - pos.z, to[0] - pos.x); if (round > 0) { round -= dt; a += side; } const x = pos.x + Math.cos(a) * s, z = pos.z + Math.sin(a) * s; if (village.walkable(x, z, 0.4)) { pos.x = x; pos.z = z; } else { round = 0.5; side = rnd() < 0.5 ? 1.5 : -1.5; }
    }
  }
  return { ...h.result(), t, log: h.log };
}
const LEVELS_RUN = process.env.LEVEL ? [+process.env.LEVEL] : [1, 2, 3, 4, 5];
test('apple: who does not read does not win, who reads does', () => {
  for (const level of LEVELS_RUN) for (const grade of [6, 8]) {
    let time = 0, runs = 0; const rates = bots((name, rnd) => { const r = visit(name, rnd, { level, grade }); if (name === 'reader') { time += r.t; runs += 1; } return r; }, VISITS); const slack = VISITS < 500 ? { random: [0, 0.04], blind: [0, 0.07], half: [0, 0.32], reader: [0.93, 1] } : {};
    if (process.env.SHOW) console.log(level, grade, Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(0)}/${(v.skill * 100).toFixed(0)}`).join('  '), 'reader', (time / runs).toFixed(0) + ' s');
    if (level > 3) { const N = Math.max(20, Math.floor(VISITS / 2)); let ok = 0, sec = 0, long = 0, star = 0; for (let i = 0; i < N; i++) { const r = visit('child', prng(900 + i), { level, grade, first: i % 2 === 0, think: 2.6, speed: 4.6, dodge: 0.5, shaky: 1.2 }); ok += r.goal; sec += r.t; star += r.skill; long = Math.max(long, r.t); } if (process.env.SHOW) console.log('   a careful child', (100 * ok / N).toFixed(0), (sec / N).toFixed(0) + ' s, longest', long.toFixed(0), 'four golden apples', (100 * star / N).toFixed(0)); assert.ok(ok / N >= 0.85, `a careful child wins ${ok} of ${N}`); assert.ok(long < 480); } assert.deepEqual(botFaults(rates, slack), [], `level ${level} grade ${grade}`);
  }
});

// ---------------------------------------------------------------- the rules of play, with made-up fruit
const AT = (id) => ({ x: G.PLACES[id].stand[0], z: G.PLACES[id].stand[1] }), FAR = { x: 46, z: 6.5 };
function playing({ level = 1, n = 0, seed = 5, order = null, ...o } = {}) { const said = [], h = new G.Harvest({ level, grade: 6, rnd: prng(seed), on: (name, d) => said.push([name, d]), ...o }); if (n) { h.n = n; h.ask(h.orders[n]); } if (order) { h.o = order; if (order.scene) h.scene = order.scene; } h.start(); h.spawn = () => {}; h.said = said; return h; }
const spotFor = (o) => [o.place].flat()[0], fill = (o) => [...G.KINDS.flatMap((k) => Array(o.goal[k]).fill(k)), ...(o.key ? ['key'] : [])], wait = (h, pos, sec, dt = 0.05) => { for (let t = 0; t < sec; t += dt) h.update(dt, pos); };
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
  for (const level of [1, 2, 3, 4, 5]) { const h = playing({ level, first: true }); assert.ok(h.trying); wait(h, FAR, 100, 0.5); assert.equal(h.phase, 'play', 'no clock while trying'); h.basket = ['rotten']; h.zone = h.o.place; h.judge(h.zone); assert.equal(h.check.done, false); h.close(); h.basket = fill(h.o); h.judge(h.o.place); assert.equal(h.check.kind, 'right'); assert.equal(h.pts, 0); h.close(); assert.equal(h.n, 0); assert.equal(h.log.length, 0); }
  { const a = playing({ helper: true }), b = playing(); assert.equal(a.left, b.left + 15); }
  const h = playing(); h.score = 200; h.reds = 90; h.goldCaught = 9; for (let i = 0; i < 6; i++) { h.start(); h.basket = [...fill(h.o), 'gold'].slice(0, 8); h.judge('hana'); h.close(); } assert.equal(h.phase, 'over'); const r = h.result(), p = { mini: { stars: [], best: {} } }; assert.deepEqual([r.goal, r.clean, r.skill, r.reds + r.golds, r.golds, r.asked, r.right], [true, true, true, G.BAG_MAX, 4, 6, 6]);
  const f = finish(p, 'apple', 3, 1, r); assert.equal(f.stars, 3); assert.equal(f.opened, 2); assert.equal(p.mini.lv.apple.seen.length, 6); goodLine(r.text); { const x = playing(); x.finish(); const q = x.result(); assert.deepEqual([q.goal, q.asked, q.seen.length], [false, 0, 0]); }
});
test('apple: level 4: the right tree shakes, the wrong one ends the order, the tree under the feet of the reader does not count', () => {
  const at = (i, r = 1.7) => ({ x: G.ALL_TREES[i][0] + r, z: G.ALL_TREES[i][1] });
  for (let s = 0; s < 40; s++) {
    const h = playing({ level: 4, seed: s }), good = h.o.trees[0], bad = [0, 1, 2, 3, 4, 5].find((i) => !h.o.trees.includes(i)); wait(h, FAR, 0.5); wait(h, at(bad), 1); assert.equal(h.phase, 'play', 'walking past is not choosing'); wait(h, FAR, 0.5); wait(h, at(good), 2.8); assert.deepEqual(h.open, [good]); assert.equal(h.phase, 'play');
    h.basket = []; wait(h, at(good), 6); assert.ok(h.said.some(([n, f]) => n === 'spawn' && f.from === good)); assert.ok(h.pool.every((f) => !f.live || Math.hypot(f.x - G.ALL_TREES[good][0], f.z - G.ALL_TREES[good][1]) < 5)); wait(h, FAR, 1); assert.equal(h.shaking, -1, 'nobody there: the tree rests');
    h.open = []; wait(h, at(bad), 3); assert.equal(h.check.kind, 'tree'); assert.equal(h.check.tree, bad); assert.ok(h.check.done); assert.equal(h.check.why, h.o.why); h.close(); const o = h.o; h.start(); if (o.trees.includes(bad)) continue; wait(h, at(bad), 6); assert.equal(h.phase, 'play', 'the child still stands there: not a choice'); wait(h, FAR, 0.3); wait(h, at(bad), 2.8); assert.equal(h.check.kind, 'tree', 'walked away and came back');
  }
  { const h = playing({ level: 4 }), good = h.o.trees[0]; h.update(0.05, at(good)); h.update(0.05, at(good)); assert.equal(h.act(), true, 'the key E chooses at once'); assert.deepEqual(h.open, [good]); assert.equal(h.act(), false); }
  { const h = playing({ level: 4, first: true }), bad = [0, 1, 2, 3, 4, 5].find((i) => !h.o.trees.includes(i)); wait(h, FAR, 0.3); wait(h, at(bad), 3); assert.equal(h.check.kind, 'again', 'the first try can be done again'); assert.equal(h.check.done, false); h.close(); wait(h, at(bad), 5); assert.equal(h.phase, 'play', 'not asked again and again'); }
  // two each from two trees: each tree gives no more than two of them; two kinds: each tree has its own
  for (const id of ['y2', 'z2', 'y1', 'z1']) for (let s = 0; s < 12; s++) { const h = playing({ level: 4, seed: s, order: G.makeOrder(id, prng(s)) }), [a, b] = h.o.trees, k = G.KINDS.find((x) => h.o.goal[x]); h.open = [a, b]; if (h.o.per) { h.basket = [k, k]; h.src = [a, a]; for (let i = 0; i < 80; i++) assert.notEqual(h.kind(a), k); assert.ok(Array.from({ length: 80 }, () => h.kind(b)).includes(k)); } else for (const t of [a, b]) { const other = h.o.from[t === a ? b : a], mine = h.o.from[t]; for (let i = 0; i < 80; i++) assert.notEqual(h.kind(t), other); h.basket = []; assert.ok(Array.from({ length: 80 }, () => h.kind(t)).includes(mine)); } }
});
test('apple: level 4: with all the right trees found, a rest under another tree on the way back costs nothing; E still chooses', () => {
  for (let s = 0; s < 40; s++) {
    const h = playing({ level: 4, seed: s }), at = (i) => ({ x: G.ALL_TREES[i][0] + 1, z: G.ALL_TREES[i][1] + 1 }), bad = [0, 1, 2, 3, 4, 5].find((i) => !h.o.trees.includes(i)); wait(h, FAR, 0.3); assert.equal(h.found, false); wait(h, at(h.o.trees[0]), 2.8); assert.equal(h.found, h.o.trees.length === 1); if (!h.found) continue;
    wait(h, at(bad), 5); assert.equal(h.phase, 'play'); assert.equal(h.act(), true); assert.equal(h.check.kind, 'tree');
  }
});
test('apple: level 4: the key in the tree, and the bird', () => {
  for (const id of ['x1', 'x2', 'x3', 'x4']) for (let s = 0; s < 10; s++) {
    const o = G.makeOrder(id, prng(s)), h = playing({ level: 4, seed: s, order: o, n: 3 }), [x, z] = G.ALL_TREES[o.trees[0]]; h.o = o; h.start(); wait(h, FAR, 0.3); wait(h, { x: x + 1.7, z }, 9); const lying = h.pool.find((f) => f.live && f.kind === 'key'); assert.ok(lying || h.basket.includes('key'), 'the key comes down and stays'); if (lying) { const p = { x: lying.x, z: lying.z }; h.basket = h.basket.slice(0, 3); wait(h, p, 4); assert.ok(h.basket.includes('key')); }
    h.basket = ['key', 'rotten', 'key'].slice(0, 2); h.zone = 'compost'; h.act(); assert.deepEqual(h.basket, ['key'], 'rotten apples go'); assert.equal(h.act(), false, 'the key never goes into the heap'); h.basket = fill(o).filter((k) => k !== 'key'); h.zone = 'hana'; h.judge('hana'); assert.equal(h.check.kind, 'again', 'fruit without the key'); h.close(); h.basket = fill(o); h.judge('hana'); assert.equal(h.check.kind, 'right'); assert.equal(h.check.line, G.SAY.key);
  }
  const h = playing({ level: 5, n: 1 }); h.bird.next = 0; let t = 0; while (h.bird.state !== 'down' && t++ < 400) h.update(0.05, FAR); assert.equal(h.bird.state, 'down'); h.pool.forEach((f) => { f.live = false; }); Object.assign(h.pool[0], { live: true, kind: 'pear', x: h.bird.x + 0.6, z: h.bird.z, y: 2.9, v: 0.2 }); wait(h, { x: h.bird.x + 3, z: h.bird.z }, 3); assert.ok(h.said.some(([n]) => n === 'peck'), 'it eats'); h.pool.forEach((f) => { f.live = false; }); h.update(0.05, { x: h.bird.x + 1, z: h.bird.z }); assert.equal(h.bird.state, 'away'); assert.ok(h.pool.some((f) => f.live && f.gold), 'and drops a golden apple');
});
test('apple: level 5: the wrong guest, two who share, the last basket for Hana, everybody eats; level 4: the present of the bird', () => {
  for (let s = 0; s < 30; s++) {
    const h = playing({ level: 5, seed: s }), wrong = G.SEATS.find((q) => q !== h.o.place); assert.ok(!h.zones.includes('hana')); h.basket = fill(h.o); wait(h, AT(wrong), 1.4); assert.equal(h.phase, 'play', 'looking at a guest is not giving'); wait(h, FAR, 0.3); wait(h, AT(wrong), 2.1); assert.equal(h.check.kind, 'guest'); assert.ok(h.check.done); h.close(); assert.equal(h.miss.length, 1);
    for (let i = 1; i < 6; i++) { h.start(); h.basket = fill(h.o); if (i === 4) { assert.equal(h.o.place.length, 2); assert.equal(h.o.who.length, 2); } if (i === 5) assert.deepEqual(h.zones, ['hana', 'compost']); if (i === 3) assert.ok(h.o.sheep); const p = [h.o.place].flat(); wait(h, AT(p[s % p.length]), 2.1); assert.equal(h.check.kind, 'right', h.o.text); h.close(); }
    assert.equal(h.phase, 'feast'); assert.equal(h.act(), false, 'not at once'); wait(h, FAR, s % 2 ? 9 : 2); if (!(s % 2)) h.close(); assert.equal(h.phase, 'over'); assert.equal(h.result().goal, true); assert.equal(h.result().right, 5);
  }
  for (const right of [3, 4]) { const h = playing({ level: 4, n: 5 }); h.right = right; h.check = { done: true }; h.phase = 'check'; const g = h.goldCaught; h.close(); assert.equal(h.phase, right < 4 ? 'over' : 'feast'); assert.equal(h.goldCaught, g + (right < 4 ? 0 : 1)); assert.equal(h.golds, 0, 'a present is no star'); }
  // a save with three levels opens the new ones; the clock turned down ends the feast, too
  for (const [stars, got, want] of [[[3, 2, 1], [7, 3, 1], 4], [[1, 1, 1], [1, 1, 1], 4], [[3, 2, 0], [7, 3, 0], 3]]) { const p = { mini: { best: { apple: 50 }, stars: [], lv: { apple: { top: 3, stars: [...stars], got: [...got], pts: [90, 80, stars[2] * 70], seen: ['f1'], miss: ['f2'], tries: 0 } } } }, st = lvOf(p, 'apple', G.LEVELS.length); assert.equal(st.top, want); assert.deepEqual(st.stars, [...stars, 0, 0]); if (want < 4) continue; const h = playing({ level: 4 }); h.right = 4; const f = finish(p, 'apple', 5, 4, h.result()); assert.equal(f.opened, 5); assert.deepEqual(p.mini.lv.apple.stars, [...stars, 1, 0]); }
});
test('apple: the old bargain of tests/e2e.mjs: fruit falls by itself, three catches in ten seconds, the clock turned down ends it', () => {
  for (let s = 1; s <= 200; s++) { const h = new G.Harvest({ level: 1, grade: 6, first: true, rnd: prng(s) }), pos = { x: 42.7, z: 6 }; let n = 0; while (n < 40 && h.score < 3) { const a = h.pool.find((q) => q.live && q.y < 3.5); if (a) { pos.x = a.x; pos.z = a.z; } for (let i = 0; i < 5; i++) h.update(0.05, pos); n++; } assert.ok(n < 38, `seed ${s}: ${n}`); assert.notEqual(h.phase, 'check'); }
  for (const s of ["this.api.levels.choose('apple', 'Hana', 'apples', talk", 'if (lv) this.harvest(this.active)', 'const cut = a.time < a.shown - 0.5', 'if (cut) a.deep.finish()', "this.api.levels.finish('apple', a.lv.level, res); best.apple = "]) assert.ok(FARM.includes(s), s);
});

// ---------------------------------------------------------------- the strip and the cards
test('apple: every card and the strip on a made-up canvas; keys and presses', async () => {
  const U = await import('../src/ui/deep/apple.js'), { frame, fakeCanvas } = await import('./deep_help.mjs'); assert.equal(typeof U.MAP.scene, 'function'); { const f = fakeCanvas(); U.MAP.scene(f.ctx, 1); }
  for (const level of [1, 2, 3, 4, 5]) for (const first of [true, false]) assert.ok(U.talk({ level, first }).every((x) => x.who === 'Hana' && x.en && x.vi));
  const see = (v) => { v.since = 5; return frame({ draw: (c, w, h, t) => v.draw(c, w, h, t) }).join(' ').replace(/ +/g, ' '); };
  for (const f of G.FRAMES) for (let s = 0; s < 3; s++) {
    const left = [], h = playing({ level: f.level, seed: s, helper: s === 2, order: G.makeOrder(f.id, prng(s)) }), v = new U.HarvestView(h, { leave: () => left.push(1) }); h.on = (n, d) => v.event(n, d); h.phase = 'read'; const all = (x) => { const t = see(v); assert.ok(t.includes(x), `${x} | ${t}`); };
    all(h.o.text); all('Go!'); v.calm = 0; assert.equal(v.key('KeyE'), true); assert.equal(h.phase, 'play'); v.calm = 0; all(h.o.text); assert.equal(v.key('Space'), false, 'the jump stays a jump'); assert.equal(v.key('KeyW'), false); assert.equal(v.key('KeyE'), true, 'E never talks to somebody else here'); assert.equal(h.phase, 'play'); v.click(U.BOXES.out.x + 5, U.BOXES.out.y + 5); assert.equal(left.length, 1);
    h.basket = f.level > 1 ? ['rotten', 'red', 'gold'] : ['red', 'gold']; h.zone = spotFor(h.o); if (!h.o.ok(G.countOf(h.basket)) || h.basket[0] === 'rotten') { h.judge(spotFor(h.o)); all('Try again'); all(h.o.text); v.click(280, 300); assert.equal(h.phase, 'check', 'a press at once is not taken'); v.calm = 0; v.click(280, 300); assert.equal(h.phase, 'play'); h.basket.push('plum'); if (!h.o.ok(G.countOf(h.basket)) || h.basket[0] === 'rotten') { h.judge(spotFor(h.o)); assert.ok(h.check.done); all(h.o.why); all('Go on'); v.calm = 0; v.key('Enter'); assert.equal(h.n, 1); h.start(); } }
    h.basket = [...fill(h.o)]; h.judge(spotFor(h.o)); const n = h.n; all('Right!'); v.since = 0; for (let i = 0; i < 80; i++) v.step(0.05); assert.equal(h.n, n + 1, 'praise goes by itself');
    h.finish(); v.end(h.result()); all('điểm'); assert.equal(v.key('KeyE'), false, 'the last words belong to the game'); v.dispose(); v.dispose();
  }
});
test('apple: the cards of levels 4 and 5: the wrong tree, the wrong guest, the feast, the last picture; clicks only', async () => {
  const U = await import('../src/ui/deep/apple.js'), { frame } = await import('./deep_help.mjs'), see = (v) => { v.since = 5; const x = frame({ draw: (c, w, h, t) => v.draw(c, w, h, t) }).join(' ').replace(/ +/g, ' '); assert.ok(!/true|false|undefined|NaN|null/.test(x), x); return x; };
  for (const level of [4, 5]) for (let s = 0; s < 8; s++) {
    const h = new G.Harvest({ level, grade: s % 2 ? 6 : 8, first: s > 3, rnd: prng(s) }), v = new U.HarvestView(h, {}); h.on = (n, d) => v.event(n, d); const go = () => { v.calm = 0; v.click(280, 300); }, has = (x) => { const t = see(v); assert.ok(t.includes(x), `${x} | ${t}`); };
    if (s > 3) { has('First try'); has('Tập thử'); go(); assert.equal(h.phase, 'play'); has('chưa tính giờ'); if (level === 4) { h.under = (h.o.trees[0] + 1) % 6; h.act(); has('Look again'); has('Chưa đúng cây'); } else { h.basket = ['plum']; h.judge(h.o.place === 's0' ? 's1' : 's0'); has('Look again'); has('Chưa đúng người'); } go(); assert.equal(h.phase, 'play'); h.basket = fill(h.o); h.judge(spotFor(h.o)); has('Well done!'); go(); assert.equal(h.n, 0); }
    has('Basket 1 of 6'); has(level === 4 ? 'apple' : 'Finn'); go(); h.update(0.05, FAR); see(v); if (level === 4) { const t = [0, 1, 2, 3, 4, 5].find((i) => !h.o.trees.includes(i)); h.under = t; has('Đứng yên để chọn cây này'); v.calm = 0; v.click(200, 40); } else { h.basket = ['plum']; h.judge(G.SEATS.find((q) => q !== h.o.place)); } has('Not this time'); has(h.o.why); go(); assert.equal(h.n, 1);
    for (let i = 1; i < 6; i++) { has(h.o.text); go(); see(v); h.basket = fill(h.o); h.judge(spotFor(h.o)); has('Right!'); go(); } assert.equal(h.phase, 'feast'); assert.equal(v.height, U.STRIP); has(level === 5 ? G.SAY.eat : G.SAY.gift); h.update(1.6, FAR); go(); assert.equal(h.phase, 'over'); v.end(h.result()); has(level === 5 ? 'What a lovely fair!' : 'A great harvest!'); v.dispose();
  }
});
test('apple: level 3: the right basket with the wrong fruit: only the words about the fruit are marked, and the answer names the fruit', () => {
  const r = prng(77); for (const f of G.FRAMES.filter((x) => x.level === 3)) for (let i = 0; i < 40; i++) {
    const h = new G.Harvest({ level: 3, rnd: r }); h.ask(G.makeOrder(f.id, r)); h.start(); const { o } = h, w = G.PLACES[o.place].words; h.basket = ['red', 'green', 'pear', 'plum', 'plum', 'pear', 'green']; h.judge(o.place); assert.equal(h.check.kind, 'again');
    assert.ok(h.check.marks.length && h.check.marks.every((m) => o.text.includes(m) && !m.includes(w)), `${f.id}: ${h.check.marks}`); assert.deepEqual(h.marks, h.check.marks); h.close(); h.basket.pop(); h.judge(o.place); assert.equal(h.check.kind, 'lost'); assert.match(o.why, /apple|pear|plum|pieces|others|put (one|two|three)/, `${f.id}: ${o.why}`);
    const k = new G.Harvest({ level: 3, rnd: r }); k.ask(o); k.start(); k.basket = ['red']; k.judge(G.BASKETS.find((b) => b !== o.place)); assert.equal(k.check.kind, 'sheep'); assert.ok(k.check.marks.length && k.check.marks.every((m) => m.includes(w)), f.id);
  }
});
