// Pyramid Doors (core/pyramid.js): the laws of the pyramid, the thirty rooms proved by the solver, the words on the wall, the endless rooms. node --test tests/game_pyramid.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/core/pyramid.js';
import { explain } from '../src/core/explain.js';

const seeded = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const [UP, RIGHT, DOWN, LEFT, WAIT] = [0, 1, 2, 3, 4];
const small = (map, more = {}) => ({ map, door: 'T0', me: [0, 0], stones: [], mummies: [], rules: [], ...more });
const go = (room, moves) => { let st = P.newState(room); const kinds = []; for (const m of moves) { const o = P.step(st, m); kinds.push(o.kind); st = o.state; } return { st, kinds, v: P.view(st) }; };
/** Words that the dictionary of the game (core/explain.js) does not have yet: they were handed over to be added. */
const NEW_WORDS = new Set(P.NEW_WORDS.map(([w]) => w));

// ---------------------------------------------------------------- the laws
test('stones: one at a time, never pulled, never out of the room; a hole is filled once', () => {
  const stones = [{ pic: 'cat', at: [1, 0] }, { pic: null, at: [2, 1] }], map = ['..*..', '.....'];
  let g = go(small(map, { stones, me: [0, 0] }), [RIGHT]); assert.deepEqual(g.v.stones[0].at, null); assert.deepEqual(g.v.holes[0].filled, { stone: 0 }); assert.deepEqual(g.v.me, [1, 0]);
  g = go(small(map, { stones, me: [0, 0] }), [RIGHT, RIGHT, RIGHT]); assert.deepEqual(g.v.me, [3, 0], 'the filled hole is floor');
  g = go(small(map, { stones: [stones[1], { pic: null, at: [3, 1] }], me: [1, 1] }), [RIGHT]); assert.deepEqual(g.kinds, ['cannot'], 'two stones are too heavy');
  g = go(small(map, { stones: [{ pic: null, at: [0, 1] }], me: [0, 0], door: 'B0' }), [DOWN]); assert.deepEqual(g.kinds, ['cannot'], 'a stone never leaves by the door');
  g = go(small(map, { me: [1, 0] }), [RIGHT]); assert.deepEqual(g.kinds, ['cannot'], 'the child does not walk into a hole');
});
test('gold tiles, buttons and gates feel stones and mummies, not the child', () => {
  const room = small(['._.', '.=G'], { me: [0, 0], stones: [{ pic: 'cat', at: [1, 1] }], rules: [{ k: 'any', t: 0 }, { k: 'link', b: 0, g: 0 }] });
  let v = P.view(P.newState(room)); assert.equal(v.gates[0].open, true); assert.equal(v.door.open, false);
  v = go({ ...room, stones: [] }, [RIGHT]).v; assert.equal(v.door.open, false, 'the child is too light');
  v = P.view(P.newState({ ...room, stones: [], mummies: [{ k: 'walk', at: [1, 0], dir: 0, scarf: 'blue' }] })); assert.equal(v.door.open, true, 'a mummy is heavy enough');
  assert.deepEqual(go({ ...room, stones: [], me: [2, 0] }, [DOWN]).kinds, ['cannot'], 'a closed gate');
});
test('an arrow lets child, stone and mummy leave only its own way', () => {
  const map = ['.>.', '...'];
  assert.deepEqual(go(small(map, { me: [1, 0] }), [DOWN, LEFT, RIGHT]).kinds, ['cannot', 'cannot', 'step']);
  assert.deepEqual(go(small(map, { me: [1, 1], stones: [{ pic: 'cat', at: [1, 0] }], door: 'L0' }), [UP]).kinds, ['cannot']);
  assert.deepEqual(go(small(map, { me: [0, 0], stones: [{ pic: 'cat', at: [1, 0] }] }), [RIGHT]).v.stones[0].at, [2, 0]);
  assert.deepEqual(go(small(map, { me: [0, 1], mummies: [{ k: 'copy', at: [1, 0], dir: 2, scarf: 'green' }], rules: [{ k: 'copy', m: 0 }], door: 'B2' }), [RIGHT]).v.mummies[0].at, [2, 0]);
});
test('the walking mummy goes straight on and turns the way the wall says', () => {
  const at = (turn, n) => go(small(['....', '....', '....', '....'], { me: [0, 0], door: 'L3', mummies: [{ k: 'walk', at: [2, 2], dir: 1, scarf: 'blue' }], rules: [{ k: 'walk', m: 0, turn }] }), Array(n).fill(WAIT)).v.mummies[0];
  assert.deepEqual(at('left', 1).at, [3, 2]); assert.deepEqual(at('left', 2).at, [3, 1]); assert.deepEqual(at('right', 2).at, [3, 3]); assert.deepEqual(at('back', 2).at, [2, 2]); assert.equal(at('left', 2).dir, UP);
});
test('the mummy that sees: straight lines only, stones and walls hide the child, holes do not', () => {
  const room = (more) => small(['.....', '.....'], { me: [0, 0], door: 'B0', mummies: [{ k: 'look', at: [4, 0], dir: 3, scarf: 'red' }], rules: [{ k: 'look', m: 0 }], ...more });
  assert.deepEqual(go(room(), [WAIT, WAIT]).v.mummies[0].at, [2, 0]); assert.deepEqual(go(room({ me: [0, 1] }), [WAIT]).v.mummies[0].at, [4, 0]);
  assert.deepEqual(go(room({ stones: [{ pic: null, at: [2, 0] }] }), [WAIT]).v.mummies[0].at, [4, 0]);
  assert.deepEqual(go(room({ rules: [{ k: 'look', m: 0, away: true }], mummies: [{ k: 'look', at: [2, 0], dir: 3, scarf: 'red' }] }), [WAIT, WAIT, WAIT]).v.mummies[0].at, [4, 0]);
  const slow = room({ mummies: [{ k: 'look', at: [4, 0], dir: 3, scarf: 'red', slow: true }] }); assert.deepEqual([1, 2, 3, 4].map((n) => go(slow, Array(n).fill(WAIT)).v.mummies[0].at[0]), [4, 3, 3, 2]);
  const holed = { ...room(), map: ['..*..', '.....'] }, h = go(holed, [WAIT, WAIT]); assert.equal(h.v.mummies[0].at, null); assert.deepEqual(h.v.holes[0].filled, { mummy: 0 }, 'it never looks down');
});
test('the copycat, the sleeper, the hug and the knot', () => {
  const room = (opposite, more = {}) => small(['.....', '.....', '.....'], { me: [1, 1], door: 'B0', mummies: [{ k: 'copy', at: [3, 1], dir: 2, scarf: 'green' }], rules: [{ k: 'copy', m: 0, opposite }], ...more });
  assert.deepEqual(go(room(false), [UP, LEFT]).v.mummies[0].at, [2, 0]); assert.deepEqual(go(room(true), [UP, LEFT]).v.mummies[0].at, [4, 2]); assert.deepEqual(go(room(false), [WAIT]).v.mummies[0].at, [3, 1]);
  const hug = go(room(true), [RIGHT]); assert.deepEqual(hug.kinds, ['hug']); assert.deepEqual(hug.v.me, [1, 1], 'back where the child was'); assert.equal(hug.st.hugs, 1); assert.equal(hug.st.steps, 0);
  const s = small(['......', '......'], { me: [0, 0], door: 'B0', stones: [{ pic: 'moon', at: [1, 0] }], mummies: [{ k: 'walk', at: [5, 1], dir: 3, scarf: 'blue' }], rules: [{ k: 'walk', m: 0, turn: 'left' }, { k: 'sleep', m: 0, s: 0 }] });
  assert.deepEqual(go(s, [WAIT, WAIT]).v.mummies[0].at, [5, 1]); assert.deepEqual(go(s, [WAIT, RIGHT]).v.mummies[0].at, [4, 1]);
  const k = go(small(['......', '......'], { me: [0, 1], door: 'B0', mummies: [{ k: 'walk', at: [2, 0], dir: 1, scarf: 'blue' }, { k: 'walk', at: [5, 0], dir: 3, scarf: 'yellow' }], rules: [{ k: 'walk', m: 0, turn: 'left' }, { k: 'walk', m: 1, turn: 'left' }] }), [WAIT, WAIT, WAIT]);
  assert.ok(k.v.mummies.every((m) => m.knot) && String(k.v.mummies[0].at) === String(k.v.mummies[1].at));
});
test('forbidden things take the step back and say why', () => {
  const stones = [{ pic: 'cat', at: [1, 1] }, { pic: 'fish', at: [3, 1] }], room = (rules, more = {}) => small(['.....', '.....', '.....'], { me: [0, 1], door: 'T0', stones, rules, ...more });
  const no = (rules, moves, more) => { const g = go(room(rules, more), moves); assert.equal(g.kinds.at(-1), 'forbidden', JSON.stringify(rules)); assert.equal(g.st.slips, 1); const o = P.step(go(room(rules, more), moves.slice(0, -1)).st, moves.at(-1)); assert.ok(o.say.en && o.say.vi); assert.equal(o.say.rule, 0); };
  no([{ k: 'notfirst', s: 0 }], [RIGHT]); no([{ k: 'first', s: 1 }], [RIGHT]); no([{ k: 'apart', s: 0, by: 1 }], [RIGHT]); no([{ k: 'never', s: 0, d: 1 }], [RIGHT]); no([{ k: 'weak', c: 7 }], [RIGHT]); no([{ k: 'keepoff', c: 6 }], [RIGHT]);
  no([{ k: 'times', s: 0, n: 1 }], [RIGHT, RIGHT], { stones: [stones[0]] }); no([{ k: 'last', s: 0 }], [UP, RIGHT, DOWN, UP, RIGHT, RIGHT, DOWN], { me: [0, 1], stones: [{ pic: 'cat', at: [1, 1] }, { pic: 'fish', at: [3, 1] }], map: ['.....', '.....', '.....', '.....'] });
  no([{ k: 'until', s: 0, by: 1 }], [RIGHT]);
});

// ---------------------------------------------------------------- the words on the wall, read back by somebody else
/** A second, independent reader: from a sentence to what it asks for. Exactly one of these must understand each line. */
const PLACE = '(?: (next to the \\w+|between the two \\w+|between the \\w+ and the \\w+|in front of the \\w+|on the left|on the right|at the top|at the bottom|nearer to the door|further from the door|in the corner))?', NTH = '(?:(first|second|third) )?', FROM = '(?: from the (left|right))?';
const T = `the ${NTH}gold tile${FROM}${PLACE}`, B = `the ${NTH}button${FROM}${PLACE}`, G = `the ${NTH}gate${FROM}${PLACE}`, F = `the floor${PLACE}`, WHO = 'the mummy with the (\\w+) scarf', AN = '(?:a|an|the) (\\w+)', W = '(up|down|to the left|to the right)', HEAVY = '(?:a stone|something heavy)', TM = '(once|twice|three times|four times)';
const place = (nth, from, p) => (nth ? `${nth} from the ${from}` : p || '');
const READ = [
  [`(?:put|\\w*) ?the stone with the (\\w+) (?:on|must be on) ${T}\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]], [`the (\\w+) stone belongs on ${T}\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]],
  [`the door won't open unless the (\\w+) stone is on ${T}\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]], [`the stone that has ${AN} on it must be pushed onto ${T}\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]],
  [`unless ${T} is covered by the (\\w+) stone, the door will stay shut\\.`, (m) => ['on', m[4], place(m[1], m[2], m[3])]], [`${T} is only for the stone which has ${AN} on it\\.`, (m) => ['on', m[4], place(m[1], m[2], m[3])]],
  [`${T} is the place for the (\\w+) stone\\.`, (m) => ['on', m[4], place(m[1], m[2], m[3])]], [`the door stays shut until the (\\w+) stone is on ${T}\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]], [`if the (\\w+) stone isn't on ${T}, the door won't open\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]], [`the (\\w+) stone has to be placed on ${T}\\.`, (m) => ['on', m[1], place(m[2], m[3], m[4])]],
  [`there must be ${HEAVY} on ${T}\\.`, (m) => ['any', '', place(m[1], m[2], m[3])]], [`${T} needs ${HEAVY} on it\\.`, (m) => ['any', '', place(m[1], m[2], m[3])]], [`the door won't open unless there is ${HEAVY} on ${T}\\.`, (m) => ['any', '', place(m[1], m[2], m[3])]], [`if ${T} is empty, the door will stay shut\\.`, (m) => ['any', '', place(m[1], m[2], m[3])]],
  [`the door will open as soon as there is ${HEAVY} on the gold tile\\.`, () => ['any', '', '']], [`there must be ${HEAVY} on every gold tile\\.`, () => ['all', '', '']], [`unless there is ${HEAVY} on every gold tile, the door will stay shut\\.`, () => ['all', '', '']], [`the door won't open unless there is ${HEAVY} on every gold tile\\.`, () => ['all', '', '']],
  [`${T} must stay empty\\.`, (m) => ['empty', '', place(m[1], m[2], m[3])]], [`there mustn't be anything heavy on ${T}\\.`, (m) => ['empty', '', place(m[1], m[2], m[3])]], [`if there is something heavy on ${T}, the door will stay shut\\.`, (m) => ['empty', '', place(m[1], m[2], m[3])]], [`the door won't open until ${T} is empty\\.`, (m) => ['empty', '', place(m[1], m[2], m[3])]],
  [`${WHO} must stand on ${T}\\. a stone is no good there\\.`, (m) => ['mummy', m[1], place(m[2], m[3], m[4])]], [`${T} is not for a stone\\. ${WHO} must stand on it\\.`, (m) => ['mummy', m[4], place(m[1], m[2], m[3])]], [`the door won't open unless ${WHO} is standing on ${T}\\.`, (m) => ['mummy', m[1], place(m[2], m[3], m[4])]], [`${T} was made for ${WHO}, not for a stone\\.`, (m) => ['mummy', m[4], place(m[1], m[2], m[3])]],
  ['always push the (\\w+) stone first\\.|you must push the (\\w+) stone before the other stones?\\.|before (?:any|the) other stone is moved, the (\\w+) stone must be pushed\\.|don\'t move the other stones? until you have pushed the (\\w+) stone\\.', (m) => ['first', m[1] || m[2] || m[3] || m[4], '']],
  ['never push the (\\w+) stone first\\.|the (\\w+) stone must not be the first stone you push\\.|before you push the (\\w+) stone, you must push (?:another|the other) one\\.|the (\\w+) stone mustn\'t be pushed until (?:another|the other) stone has moved\\.', (m) => ['notfirst', m[1] || m[2] || m[3] || m[4], '']],
  ['never push (?:another|the other) stone after the (\\w+) stone\\.|the (\\w+) stone must be the last stone you push\\.|after the (\\w+) stone has been pushed, (?:no other stone can|the other stone can\'t) be moved\\.|once you push the (\\w+) stone, you can\'t move the other(?:s| one) any more\\.', (m) => ['last', m[1] || m[2] || m[3] || m[4], '']],
  ['don\'t push the (\\w+) stone before the (\\w+) stone is on its gold tile\\.', (m) => ['until', m[1], m[2]]], ['the (\\w+) stone must be on its gold tile before you push the (\\w+) stone\\.', (m) => ['until', m[2], m[1]]], ['the (\\w+) stone mustn\'t be pushed until the (\\w+) stone is on its gold tile\\.', (m) => ['until', m[1], m[2]]], ['unless the (\\w+) stone is on its gold tile, the (\\w+) stone can\'t be moved\\.', (m) => ['until', m[2], m[1]]],
  ['(?:never push )?the (\\w+) stone (?:and|must never be next to|must be kept away from) the (\\w+) stone(?: next to each other| must never be neighbours, not even for a moment|: they can never be next to each other)?\\.', (m) => ['apart', m[1], m[2]]],
  [`you can push the (\\w+) stone only ${TM}\\.|never push the (\\w+) stone more than ${TM}\\.|the (\\w+) stone mustn't be pushed more than ${TM}\\.|if you have pushed the (\\w+) stone ${TM}, you can't push it again\\.`, (m) => ['times', m[1] || m[3] || m[5] || m[7], m[2] || m[4] || m[6] || m[8]]],
  [`(?:never|you mustn't) push the (\\w+) stone ${W}\\.|the (\\w+) stone must never be pushed ${W}\\.|you can push the (\\w+) stone any way you like, but never ${W}\\.`, (m) => ['never', m[1] || m[3] || m[5], m[2] || m[4] || m[6]]],
  [`${F} (?:is too weak for|isn't strong enough to hold) a stone\\.`, (m) => ['weak', '', m[1]]], [`never push a stone onto ${F}\\. it is too weak!`, (m) => ['weak', '', m[1]]], [`if a stone is pushed onto ${F}, the floor will break\\.`, (m) => ['weak', '', m[1]]],
  [`(?:you mustn't|never) step on ${F}\\.`, (m) => ['keepoff', '', m[1]]], [`if you step on ${F}, it will break\\.`, (m) => ['keepoff', '', m[1]]], [`${F} isn't safe enough to step on\\.`, (m) => ['keepoff', '', m[1]]],
  [`(?:at a wall or a stone|at a wall, a stone or a closed gate|when something is in its way|when its way is blocked), ${WHO} always turns (left|right|round)(?: and walks back)?\\.`, (m) => ['walk', m[1], m[2]]], [`${WHO} always turns (left|right|round) (?:at a wall or a stone|at a wall, a stone or a closed gate|when something is in its way)\\.`, (m) => ['walk', m[1], m[2]]], [`if something is in its way, ${WHO} will turn (left|right|round)\\.`, (m) => ['walk', m[1], m[2]]],
  [`${WHO} copies you: when you step left, it steps left too\\.|${WHO} copies everything you do: if you go left, it will go left too\\.|every time you take a step, ${WHO} takes one in the same direction\\.`, (m) => ['copy', m[1] || m[2] || m[3], 'same']],
  [`${WHO} does the opposite of what you do: when you step left, it steps right\\.|${WHO} always does the opposite: if you go left, it will go right\\.|every time you take a step, ${WHO} takes one in the opposite direction\\.`, (m) => ['copy', m[1] || m[2] || m[3], 'opposite']],
  [`${WHO} is shy\\. when it sees you, it walks away from you\\.|when ${WHO} sees you, it walks away from you\\.|${WHO}, which is very shy, walks away from you when it sees you\\.|if ${WHO} can see you, it will walk away from you\\. if it can't, it will stand still\\.`, (m) => ['look', m[1] || m[2] || m[3] || m[4], 'away']],
  [`when ${WHO} sees you, it walks towards you\\.|${WHO} walks towards you, but only when it sees you\\.|if ${WHO} can see you, it will walk towards you\\. if it can't, it will stand still\\.|unless ${WHO} sees you, it stands still\\. if it sees you, it walks towards you\\.`, (m) => ['look', m[1] || m[2] || m[3] || m[4], 'towards']],
  [`${WHO} (?:sleeps until you push|won't wake up unless|will wake up as soon as) (?:the (\\w+)|a) stone(?: is pushed)?\\.`, (m) => ['sleep', m[1], m[2] || '']],
  [`${B} opens ${G}\\.`, (m) => ['link', place(m[1], m[2], m[3]), place(m[4], m[5], m[6])]], [`${G} (?:is open only when something heavy is on|is opened by|stays open only while something heavy is on) ${B}\\.`, (m) => ['link', place(m[4], m[5], m[6]), place(m[1], m[2], m[3])]],
  [`${B} wakes ${WHO}\\.`, (m) => ['alarm', place(m[1], m[2], m[3]), m[4]]], [`if ${B} is pressed, ${WHO} will wake up\\.`, (m) => ['alarm', place(m[1], m[2], m[3]), m[4]]], [`${WHO} won't wake up unless ${B} is pressed\\.`, (m) => ['alarm', place(m[2], m[3], m[4]), m[1]]],
  ['a mummy (?:never looks down|that comes to a hole).*', () => ['fact', 'fall', '']], ['(?:you are too light|you aren\'t heavy enough) .*', () => ['fact', 'press', '']], ['(?:when|if) two mummies meet.*', () => ['fact', 'knot', '']], ['(?:a stone can fill|if a hole is filled with).*', () => ['fact', 'fill', '']],
].map(([re, f]) => [new RegExp('^(?:' + re + ')$'), f]);
const read = (s) => READ.map(([re, f]) => { const m = s.toLowerCase().match(re); return m && f(m); }).filter(Boolean);
/** What a rule means, in the same three words, from the data and not from the sentence. */
const words = (p) => (!p ? '' : ({ next: () => `next to the ${p[1]}`, between: () => (p[1] === p[2] ? `between the two ${p[1]}s` : `between the ${p[1]} and the ${p[2]}`), side: () => (p[1] === 'left' || p[1] === 'right' ? `on the ${p[1]}` : `at the ${p[1]}`), near: () => 'nearer to the door', far: () => 'further from the door', nth: () => `${['', 'first', 'second', 'third'][p[1]]} from the ${p[2]}`, door: () => 'in front of the door', front: () => `in front of the ${p[1]}`, corner: () => 'in the corner' })[p[0]]());
function meaning(room, q) {
  const pic = (s) => room.stones[s].pic, who = () => room.mummies[q.m].scarf;
  switch (q.k) {
    case 'on': return ['on', pic(q.s), words(q.at)]; case 'any': case 'empty': case 'weak': case 'keepoff': return [q.k, '', words(q.at)]; case 'all': return P.squares(room, 'tile').length === 1 ? ['any', '', ''] : ['all', '', ''];
    case 'mummy': return ['mummy', who(), words(q.at)]; case 'first': case 'notfirst': case 'last': return [q.k, pic(q.s), '']; case 'until': return ['until', pic(q.s), pic(q.by)]; case 'apart': return ['apart', pic(q.s), pic(q.by)];
    case 'times': return ['times', pic(q.s), ['', 'once', 'twice', 'three times', 'four times'][q.n]]; case 'never': return ['never', pic(q.s), ['up', 'to the right', 'down', 'to the left'][q.d]]; case 'walk': return ['walk', who(), q.turn === 'back' ? 'round' : q.turn];
    case 'copy': return ['copy', who(), q.opposite ? 'opposite' : 'same']; case 'look': return ['look', who(), q.away ? 'away' : 'towards']; case 'sleep': return ['sleep', who(), q.s === null ? '' : pic(q.s)]; case 'link': return ['link', words(q.at), words(q.to)]; case 'alarm': return ['alarm', words(q.at), who()]; default: return ['fact', q.f, ''];
  }
}
/** Which squares does this place point at? Written again here, apart from the game. */
function squaresOf(room, sort, p) {
  const all = P.squares(room, sort), M = P.marks(room), D = P.doorSquare(room), dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); if (!p) return all; const N = (n) => M.filter((m) => m.name === n).map((m) => [m.x, m.y]);
  const pickBy = (v) => { const best = Math.min(...all.map(v)); return all.filter((c) => v(c) === best); };
  switch (p[0]) {
    case 'next': case 'front': return all.filter((c) => N(p[1]).some((m) => dist(c, m) === 1)); case 'between': return all.filter((c) => N(p[1]).some((m) => N(p[2]).some((o) => String(m) !== String(o) && dist(c, m) === 1 && dist(c, o) === 1 && dist(m, o) === 2 && (m[0] === o[0] || m[1] === o[1]))));
    case 'side': return pickBy((c) => ({ left: c[0], right: -c[0], top: c[1], bottom: -c[1] })[p[1]]); case 'near': return pickBy((c) => dist(c, D)); case 'far': return pickBy((c) => -dist(c, D)); case 'door': return all.filter((c) => dist(c, D) === 0);
    case 'nth': { const l = [...all].sort((a, b) => (p[2] === 'left' ? a[0] - b[0] : b[0] - a[0])); return [l[p[1] - 1]]; } case 'corner': return all.filter((c) => [0, room.map[0].length - 1].includes(c[0]) && [0, room.map.length - 1].includes(c[1])); default: return [];
  }
}
/** The rooms whose idea is how somebody moves, not which stone goes where: there a child may pass without the words. */
const LESSONS = ['A Very Slow Hello', 'Look Down!'];
const allFloor = (room) => ({ ...room, map: room.map.map((r) => r.replace(/[^LSJCD#]/g, '_')) });
function checkWords(room) {
  assert.ok(room.rules.length >= 1 && room.rules.length <= 4, `${room.id}: 1 to 4 lines on the wall`);
  for (const grade of [6, 8]) {
    const { lines, words: help } = P.inscription(room, grade); assert.equal(new Set(lines).size, lines.length); assert.ok(help.length <= 6);
    for (const w of ['unless', 'until']) assert.ok(lines.filter((s) => new RegExp(`\\b${w}\\b`, 'i').test(s)).length <= 1, `${room.id} grade ${grade}: "${w}" twice\n${lines.join('\n')}`); const plain = lines.map((s) => s.toLowerCase().replace(/the (\w+) stone|with (the|a) \w+/g, 'X')); assert.equal(new Set(plain).size, plain.length);
    if (room.stones.length === 2) assert.ok(!/other stones|others|any other|another/.test(lines.join(' ')), lines.join(' ')); if (room.map.join('').includes('G')) assert.ok(!/ (a wall or a stone)/.test(lines.join(' ')), room.id);
    lines.forEach((s, i) => { const r = read(s); assert.equal(r.length, 1, `${room.id}: ${r.length} readings of: ${s}`); assert.deepEqual(r[0], meaning(room, room.rules[i]), `${room.id}: ${s}`); assert.ok(s.length <= 118, `${room.id}: too long (${s.length}): ${s}`); });
  }
  const w = room.map[0].length;
  room.rules.forEach((q) => {
    const many = (s) => P.squares(room, s).length > 1, one = (sort, p, n) => { const l = squaresOf(room, sort, p); assert.equal(l.length, 1, `${room.id}: ${words(p)} shows ${l.length}`); assert.deepEqual(l[0], P.squares(room, sort)[n]); };
    if ('t' in q) one('tile', many('tile') ? q.at || ['?'] : null, q.t); if ('b' in q) one('button', many('button') ? q.at || ['?'] : null, q.b); if ('g' in q) one('gate', many('gate') ? q.to || ['?'] : null, q.g);
    if (q.k === 'weak' || q.k === 'keepoff') { const l = squaresOf(allFloor(room), 'tile', q.at); assert.deepEqual(l, [[q.c % w, q.c / w | 0]], `${room.id}: the floor ${words(q.at)}`); }
    if (q.k === 'any' || q.k === 'on' || q.k === 'empty') assert.ok(!room.rules.some((o) => o !== q && o.t === q.t && 't' in o), 'one rule for one tile');
  });
  // no landmark that is not there: each name in a sentence stands in the room, and names used alone stand once
  for (const q of room.rules) for (const p of [q.at, q.to]) if (p && (p[0] === 'next' || p[0] === 'front')) assert.equal(P.marks(room).filter((m) => m.name === p[1]).length, 1);
}

// ---------------------------------------------------------------- the thirty rooms, proved
const BIG = { cap: 1500000 }, memo = new Map(), base = (room) => { if (!memo.has(room.id)) memo.set(room.id, P.solve(P.compile(room), undefined, BIG)); return memo.get(room.id); };
const cost = (room, off = [], rules = room.rules) => { const s = P.solve(P.compile(room, rules, off), undefined, BIG); assert.ok(!s.full, room.id + ': the search gave up'); return s.moves ? s.steps : Infinity; };
const mis = new Map(), wrong = (room) => { if (!mis.has(room.id)) mis.set(room.id, P.misreadings(room).map((m) => ({ ...m, ...P.believe(room, m, BIG), rules: m.rules }))); return mis.get(room.id); };

test('thirty rooms on five floors, each with its own name, story and shape', () => {
  assert.equal(P.ROOMS.length, 30); assert.equal(new Set(P.ROOMS.map((r) => r.name)).size, 30); assert.equal(new Set(P.ROOMS.map((r) => r.story)).size, 30);
  P.ROOMS.forEach((r, i) => {
    assert.equal(r.number, i + 1); assert.equal(r.id, 'p' + String(i + 1).padStart(2, '0')); assert.equal(r.floor, Math.floor(i / 6) + 1);
    const w = r.map[0].length, h = r.map.length; assert.ok(w >= 5 && h >= 5 && w <= 9 && h <= 8, `${r.id} is ${w}x${h}`); assert.ok(r.map.every((x) => x.length === w && /^[.#LSJCD_=*G^>v<]+$/.test(x)));
    const busy = [r.me, ...r.stones.map((s) => s.at), ...r.mummies.map((m) => m.at)]; assert.equal(new Set(busy.map(String)).size, busy.length, r.id + ': two things on one square'); assert.ok(busy.every(([x, y]) => '._=^>v<G'.includes(r.map[y][x])), r.id + ': something stands in a wall');
    const pics = r.stones.filter((s) => s.pic).map((s) => s.pic); assert.equal(new Set(pics).size, pics.length); assert.equal(new Set(r.mummies.map((m) => m.scarf)).size, r.mummies.length); for (const t of r.tips) assert.ok(P.TIPS[t], t);
  });
  // no room is another one turned round
  const shape = (r) => Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((t) => { const x = P.transform(r, t), s = x.map.join('/') + x.me + x.stones.map((o) => o.at).join(); let z = 7; for (const c of s) z = Math.imul(z ^ c.charCodeAt(0), 16777619) >>> 0; return z; })); assert.equal(new Set(P.ROOMS.map(shape)).size, 30);
});
test('every room can be opened, and the best number of steps is the one that the stars use', () => {
  let states = 0; const t0 = Date.now();
  for (const room of P.ROOMS) { const s = base(room); assert.ok(s.moves, room.id); assert.equal(s.steps, room.best, room.id); states += s.seen; let st = P.newState(room); s.moves.forEach((m, i) => { const o = P.step(st, m); assert.equal(o.kind, i === s.moves.length - 1 ? 'out' : 'step', `${room.id} move ${i}`); st = o.state; }); assert.equal(st.steps, room.best); assert.equal(P.stars(room, st.steps), 3); assert.equal(P.stars(room, st.steps, 1), 2); assert.equal(P.stars(room, st.steps * 4), 1); assert.equal(P.stars(room, st.steps, 9), 1); }
  assert.ok(Date.now() - t0 < 12000, `all thirty in ${Date.now() - t0} ms, ${states} states`);
});
test('nobody can walk straight to the door', () => {
  for (const room of P.ROOMS) { const bare = { ...room, stones: [], mummies: [], rules: [], map: room.map.map((r) => r.replace(/[G*]/g, '.')) }, walk = P.solve(P.compile(bare)); assert.ok(walk.moves, room.id); assert.ok(walk.steps < room.best, room.id); let st = P.newState(room), out = false; for (const m of walk.moves) { const o = P.step(st, m); st = o.state; out ||= o.kind === 'out'; } assert.ok(!out, room.id + ' is open to everybody'); }
});
test('every stone and every mummy is needed', () => {
  for (const room of P.ROOMS) {
    room.stones.forEach((s, i) => { assert.notEqual(cost(room, ['stone' + i]), room.best, `${room.id}: stone ${i} never has to move`); assert.notEqual(cost(room, ['gone' + i]), room.best, `${room.id}: stone ${i} is not missed`); });
    room.mummies.forEach((m, i) => assert.notEqual(cost(room, ['mummy' + i]), room.best, `${room.id}: mummy ${i} is not missed`));
  }
});
test('the idea of each room cannot be walked round', () => {
  for (const room of P.ROOMS) for (const law of room.idea || []) { const c = cost(room, law.split('+')); assert.ok(c >= room.best * 1.4, `${room.id} without ${law}: ${c} against ${room.best}`); }
});
test('every line on the wall is needed: read it wrongly and the best plan fails where the child can see it', () => {
  for (const room of P.ROOMS) {
    const list = wrong(room); for (const m of list) assert.ok(!['out', 'gave up'].includes(m.end), `${room.id}: line ${m.i} read as "${m.how}" still opens the door`);
    room.rules.forEach((q, i) => { if (q.k !== 'all' && !(q.k === 'any' && room.rules.filter((x) => 't' in x).length === 1)) assert.ok(list.some((m) => m.i === i || m.and === i), `${room.id}: line ${i} has no wrong reading`); });
    assert.ok(list.some((m) => ['hug', 'forbidden', 'shut', 'cannot'].includes(m.end)), room.id + ': no tempting plan');
  }
});
test('"next to" has one meaning: the way that also keeps the corners apart is nearly as short', () => {
  for (const room of P.ROOMS) if (room.rules.some((q) => q.k === 'apart')) assert.equal(P.stars(room, cost(room, [], room.rules.map((q) => (q.k === 'apart' ? { ...q, wide: true } : q)))), 3, room.id);
});
test('a child who does not read (picks one of the readings) gets stuck', () => {
  const rnd = seeded(5), visits = 4000; let rooms = 0, open = 0, whole = 0;
  const chance = P.ROOMS.map((room) => { const list = wrong(room), by = room.rules.map((_, i) => 1 / (1 + list.filter((m) => m.i === i).length)); return by.reduce((a, b) => a * b, 1); });
  for (let v = 0; v < visits; v++) { const n = Math.floor(rnd() * 10) * 3; let all = true; for (let k = n; k < n + 3; k++) { rooms++; if (rnd() < chance[k]) open++; else all = false; } if (all) whole++; }
  assert.ok(open / rooms < 0.3, `rooms opened by guessing: ${(100 * open / rooms).toFixed(1)}%`); assert.ok(whole / visits < 0.05, `whole visits by guessing: ${(100 * whole / visits).toFixed(1)}%`);
});
test('the wall must be read: whoever only puts any stone on every gold tile stays inside; a few rooms teach the walking first', () => {
  const lessons = P.ROOMS.filter((r) => P.careless(r, BIG)).map((r) => r.name); assert.deepEqual(lessons, LESSONS);
});
test('the words on the wall are true and have one reading, in both grades', () => { for (const room of P.ROOMS) checkWords(room); });
test('every sentence that the game can make is understood in one way, and only one', () => {
  const s = (pic) => ({ pic, at: [0, 0] }), room = { id: 'words', map: ['_._=.=G.G'], wall: { L0: 'lamp', T3: 'jar', B2: 'statue' }, stones: [s('cat'), s('eye'), s('sun')], mummies: [{ k: 'walk', at: [1, 0], dir: 0, scarf: 'blue' }] };
  const at = ['next', 'lamp'], all = [{ k: 'on', s: 0, t: 0, at }, { k: 'on', s: 1, t: 0, at: ['nth', 2, 'left'] }, { k: 'on', s: 2, t: 0, at: ['between', 'lamp', 'jar'] }, { k: 'any', t: 0, at }, { k: 'empty', t: 0, at }, { k: 'mummy', m: 0, t: 0, at }, { k: 'all' }, { k: 'first', s: 0 }, { k: 'notfirst', s: 0 }, { k: 'last', s: 0 }, { k: 'until', s: 0, by: 1 }, { k: 'apart', s: 0, by: 1 }, ...[1, 2, 3, 4].map((n) => ({ k: 'times', s: 0, n })), ...[0, 1, 2, 3].map((d) => ({ k: 'never', s: 0, d })), { k: 'weak', c: 0, at: ['front', 'lamp'] }, { k: 'keepoff', c: 0, at: ['between', 'lamp', 'lamp'] }, ...['left', 'right', 'back'].map((turn) => ({ k: 'walk', m: 0, turn })), { k: 'copy', m: 0, opposite: true }, { k: 'copy', m: 0, opposite: false }, { k: 'look', m: 0, away: true }, { k: 'look', m: 0, away: false }, { k: 'sleep', m: 0, s: 0 }, { k: 'sleep', m: 0, s: null }, { k: 'link', b: 0, g: 0, at: ['next', 'jar'], to: ['side', 'left'] }, { k: 'alarm', b: 1, m: 0, at: ['far'] }, ...['fall', 'press', 'knot', 'fill'].map((f) => ({ k: 'fact', f }))];
  for (const q of all) for (const grade of [6, 8]) for (let v = 0; v < P.VARIANTS[q.k][grade >= 8 ? 1 : 0]; v++) { const r = { ...room, rules: [q] }, line = P.sentence(r, 0, grade, v), got = read(line); assert.equal(got.length, 1, `${got.length} readings: ${line}`); assert.deepEqual(got[0], meaning(r, q), line); assert.ok(/^[A-Z"].*[.!]$/.test(line), line); assert.ok(!/undefined|null|\s\s/.test(line), line); }
});
test('a line that forbids something, and a gate, really change the room', () => {
  for (const room of P.ROOMS) {
    room.rules.forEach((q, i) => { if (['until', 'last', 'first', 'notfirst', 'apart', 'times', 'never', 'weak', 'keepoff'].includes(q.k)) assert.ok(cost(room, [], room.rules.filter((_, k) => k !== i)) <= room.best - 2, `${room.id}: "${P.sentence(room, i, 6)}" costs nothing`); });
    P.squares(room, 'gate').forEach(([x, y], n) => { const rules = room.rules.filter((q) => q.k !== 'link' || q.g !== n).map((q) => (q.k === 'link' && q.g > n ? { ...q, g: q.g - 1 } : q)), as = (ch) => cost({ ...room, map: room.map.map((r, k) => (k === y ? r.slice(0, x) + ch + r.slice(x + 1) : r)) }, [], rules); assert.notEqual(as('.'), room.best, `${room.id}: gate ${n} could be floor`); assert.notEqual(as('#'), room.best, `${room.id}: gate ${n} could be wall`); });
    room.map.forEach((row, y) => [...row].forEach((ch, x) => { if ('*^>v<'.includes(ch)) assert.notEqual(cost({ ...room, map: room.map.map((r, k) => (k === y ? r.slice(0, x) + '.' + r.slice(x + 1) : r)) }), room.best, `${room.id}: ${ch} at ${x},${y} could be floor`); }));
  }
});

// ---------------------------------------------------------------- what the child reads
test('every word is in the dictionary of the game or on the short list of new words', () => {
  const src = [], strange = new Set(), add = (s) => src.push(s);
  for (const r of [...P.ROOMS, ...Array.from({ length: 33 }, (_, i) => P.endlessRoom(31 + i))]) { add(r.name + '.'); add(r.story); for (const g of [6, 8]) r.rules.forEach((q, i) => { for (let v = 0; v < P.VARIANTS[q.k][g >= 8 ? 1 : 0]; v++) add(P.sentence(r, i, g, v)); }); }
  for (const t of Object.values(P.TIPS)) { add(t.en); assert.ok(t.vi); }
  for (const s of src) for (const w of explain(s).unknown) { const b = [w, w.replace(/s$/, ''), w.replace(/ed$/, ''), w.replace(/ies$/, 'y')]; if (!b.some((x) => NEW_WORDS.has(x))) strange.add(w); }
  assert.deepEqual([...strange], []); assert.ok(NEW_WORDS.size <= 14);
});
test('failures are explained in one short line, in English and Vietnamese, without the answer', () => {
  const seen = {}; let empty = 0;
  for (const room of P.ROOMS) for (const m of wrong(room)) {
    if (!m.moves) continue; let st = P.newState(room), last = null; for (const mv of m.moves) { const o = P.step(st, mv); last = o; st = o.state; if (o.kind !== 'step') break; }
    if (!['hug', 'forbidden', 'shut'].includes(last.kind)) continue; seen[last.kind] = (seen[last.kind] || 0) + 1; const s = last.say; assert.ok(s.en.length <= 90 && s.vi.length <= 100, s.en); assert.ok(/[.!]$/.test(s.en) && !/undefined/.test(s.en + s.vi), s.en + s.vi); if (last.kind !== 'shut') { assert.ok(room.rules[s.rule], room.id + ' ' + last.kind); assert.ok(Array.isArray(s.at)); } else {
      // never the answer: an empty tile lights no line and no square; a wrong thing on a tile is framed, and the lit line is the one that speaks of this thing (not of this tile)
      if (!s.at) { assert.equal(s.rule, -1); empty += 1; } else { const v = P.view(st), on = v.stones.findIndex((o) => String(o.at) === String(s.at)), q = room.rules[s.rule]; assert.ok(on >= 0 || v.mummies.some((m) => String(m.at) === String(s.at)), 'a frame on an empty tile'); if (on >= 0 && q && q.k !== 'empty') assert.equal(q.s, on, `${room.id}: ${s.en}`); }
    }
    for (const w of explain(s.en).unknown) assert.ok(NEW_WORDS.has(w) || NEW_WORDS.has(w.replace(/ed$|s$/, '')), w);
    if (last.kind === 'shut') for (const q of room.rules) if (q.k === 'on' && P.squares(room, 'tile').length > 1) assert.ok(!(s.en.includes(room.stones[q.s].pic) && s.en.includes(words(q.at))), 'it gives the answer away: ' + s.en);
  }
  assert.ok(empty >= 3); assert.ok(seen.hug >= 3 && seen.forbidden >= 5 && seen.shut >= 5, JSON.stringify(seen));
});

// ---------------------------------------------------------------- hints, stars, progress
test('hints: always a good push, and following them opens the door', () => {
  for (const room of P.ROOMS) {
    let st = P.newState(room), n = 0; for (; n < 60; n++) { const h = P.hint(st); assert.ok(h.moves.length && h.en && h.vi, room.id); let out = false; for (const m of h.moves) { const o = P.step(st, m); st = o.state; out = o.kind === 'out'; assert.ok(out || o.kind === 'step', room.id); } if (out) break; } assert.ok(n < 60, room.id); assert.equal(st.steps, room.best, room.id + ': the hints show the best way');
  }
});
test('no silent dead end: the game knows it, and how far to go back', () => {
  const room = P.ROOMS[0], history = [P.newState(room)]; const rnd = seeded(9); let dead = null;
  for (let i = 0; i < 3000 && !dead; i++) { const o = P.step(history.at(-1), Math.floor(rnd() * 4)); if (o.kind === 'step') history.push(o.state); if (o.kind === 'out') history.length = 1; if (o.kind === 'step' && !P.alive(o.state)) dead = history; }
  assert.ok(dead, 'a stone in a corner'); const h = P.hint(dead.at(-1)); assert.equal(h.dead, true); assert.ok(/undo/i.test(h.en)); const n = P.rescue(dead); assert.equal(n, 1); assert.ok(P.alive(dead[dead.length - 1 - n]));
  // the same after "Again": the list still holds the first try, and only the last one counts
  const twice = [...dead, ...dead.map((s, i) => (i ? s : P.restart({ ...dead.at(-1), slips: 2 })))]; assert.equal(P.rescue(twice), 1); assert.equal(twice[dead.length].slips, 2);
  const back = P.undo({ ...dead.at(-1), slips: 2, hugs: 1 }, dead[0]); assert.equal(back.slips, 2); assert.equal(back.hugs, 1); assert.equal(back.steps, 0);
});
test('hint lines and the dead-end line use words the child can look up', () => {
  const lines = new Set(); for (const room of P.ROOMS) { let st = P.newState(room); for (let n = 0; n < 60; n++) { const h = P.hint(st); lines.add(h.en); let out = false; for (const m of h.moves) { const o = P.step(st, m); st = o.state; out = o.kind === 'out'; } if (out) break; } }
  lines.add("The door can't be opened from here any more. Undo a few steps."); for (const s of lines) { assert.ok(!/undefined|null/.test(s), s); for (const w of explain(s).unknown) assert.ok(NEW_WORDS.has(w), w + ': ' + s); }
});
test('two hugging mummies: the one that reached the child is named', () => {
  const room = small(['.....', '.....', '.....'], { me: [2, 1], mummies: [{ k: 'walk', at: [0, 0], dir: 1, scarf: 'blue' }, { k: 'look', at: [4, 1], dir: 3, scarf: 'red' }], rules: [{ k: 'walk', m: 0, turn: 'left' }, { k: 'look', m: 1, away: false }] }); let st = P.newState(room), o; for (let i = 0; i < 5; i++) { o = P.step(st, P.WAIT); st = o.state; if (o.kind === 'hug') break; }
  assert.equal(o.kind, 'hug'); assert.equal(o.mummy, 1); assert.equal(o.say.rule, 1); assert.deepEqual(P.step(st, P.WAIT).state.a, st.a, 'the hug takes the step back'); assert.ok(st.hugs === 1);
});
test('a tap: a neighbour is a step, a far square is a walk in a straight line over free floor', () => {
  const st = P.newState(small(['.....', '..#..', '.....'], { me: [0, 0], stones: [{ pic: 'cat', at: [0, 2] }], door: 'R2' })); assert.deepEqual(P.tap(st, [3, 0]), [1, 1, 1]); assert.deepEqual(P.tap(st, [0, 1]), [2]); assert.deepEqual(P.tap(st, [0, 2]), []); assert.deepEqual(P.tap(st, [2, 1]), []); assert.deepEqual(P.tap(st, [0, 0]), [4]);
});
test('progress: broken saves start again, stars never get fewer, a visit has up to three rooms', () => {
  for (const bad of [undefined, null, 5, 'x', [], {}, { room: 'abc' }, { room: -3, stars: null }, { room: NaN, stars: 7 }, { room: Infinity }]) assert.deepEqual(P.tidyProgress(bad), { room: 1, stars: {} }, JSON.stringify(bad));
  assert.deepEqual(P.tidyProgress({ room: '7', stars: { p01: 9, p02: '2', p03: -1, p99: 3, x: {} } }), { room: 7, stars: { p01: 3, p02: 2 } });
  let p = P.record(null, P.ROOMS[0], 2); assert.deepEqual(p, { room: 2, stars: { p01: 2 } }); p = P.record(p, P.ROOMS[0], 1); assert.deepEqual(p, { room: 2, stars: { p01: 2 } }); p = P.record({ room: 9, stars: {} }, P.ROOMS[3], 3); assert.deepEqual(p, { room: 9, stars: { p04: 3 } }); assert.deepEqual(P.record({ room: 31 }, P.endlessRoom(31), 3), { room: 32, stars: {}, more: 3 }); assert.deepEqual(P.record({ room: 32, stars: {}, more: 3 }, P.endlessRoom(31), 2), { room: 32, stars: {}, more: 3 }, 'an old endless room again adds nothing'); assert.deepEqual(P.tidyProgress({ room: 40, stars: {}, more: 'x' }), { room: 40, stars: {} });
  const ids = (from) => P.pyramidRound({ grade: 8, from }).rooms.map((r) => r.id); assert.deepEqual(ids(1), ['p01', 'p02', 'p03']); assert.deepEqual(ids(29), ['p29', 'p30']); assert.deepEqual(ids(31), ['e31', 'e32', 'e33']); assert.deepEqual(ids(undefined), ['p01', 'p02', 'p03']);
  const r = P.pyramidRound({ grade: 6, from: 4 }).rooms[0]; assert.equal(r.lines.length, r.rules.length); assert.ok(r.words.every(([a, b]) => a && b)); assert.equal(r.grade, 6); assert.notDeepEqual(r.lines, P.pyramidRound({ grade: 8, from: 4 }).rooms[0].lines);
});

// ---------------------------------------------------------------- the endless rooms
test('endless rooms: made quickly, always with a way out, as good as the rooms of the pyramid, and they must be read', () => {
  P.endlessRoom(31); const times = [], shapes = new Set(), best = [], names = [], laws = [];
  for (let n = 31; n < 121; n++) {
    const t = performance.now(), room = P.endlessRoom(n); times.push(performance.now() - t); const s = P.solve(P.compile(room)); assert.ok(s.moves, room.id); assert.equal(s.steps, room.best, room.id); best.push(s.steps); shapes.add(room.map.join('/') + room.me + room.stones.map((o) => o.at)); names.push(room.name); laws.push(room.rules.map((q) => q.k).sort().join()); checkWords(room); assert.ok(room.story);
    room.stones.forEach((_, i) => { assert.notEqual(cost(room, ['stone' + i]), room.best, `${room.id} stone ${i}`); assert.notEqual(cost(room, ['gone' + i]), room.best, `${room.id} stone ${i}`); }); room.mummies.forEach((_, i) => assert.notEqual(cost(room, ['mummy' + i]), room.best, `${room.id} mummy ${i}`));
    for (const m of P.misreadings(room)) assert.notEqual(P.believe(room, m).end, 'out', `${room.id}: ${m.how}`); assert.ok(!P.careless(room), `${room.id} opens without reading`); assert.ok(room.rules.length >= 2 || room.stones.length > 1, room.id + ': a decoy or a second line'); assert.ok(room.map.length <= 8 && room.map[0].length <= 8);
  }
  times.sort((a, b) => a - b); assert.ok(times[45] < 150, `typical ${times[45].toFixed(0)} ms`); assert.ok(times[85] < 600, `slowest twentieth ${times[85].toFixed(0)} ms (the machine may be busy)`);
  assert.ok(shapes.size >= 86, `${shapes.size} different rooms of 90`); assert.equal(new Set(names.slice(0, 90)).size, 90, 'names do not come back'); assert.deepEqual(P.endlessRoom(77), P.endlessRoom(77), 'the same number is the same room');
  // a visit is a wave: middling, hard, a short one; and no set of laws comes twice within nine rooms
  const avg = (k) => best.filter((_, i) => i % 3 === k).reduce((a, b) => a + b, 0) / 30; assert.ok(avg(1) > avg(0) + 5 && avg(0) > avg(2) + 4, [0, 1, 2].map(avg).join()); assert.ok(Math.min(...best) >= 13 && Math.max(...best) >= 40, `${Math.min(...best)}-${Math.max(...best)} steps`);
  let near = 0; laws.forEach((l, i) => { if (laws.slice(Math.max(0, i - 8), i).includes(l)) near++; }); assert.ok(near <= 3, `${near} sets of laws come back too soon`);
});

// ---------------------------------------------------------------- the board (ui/pyramid.js) on a made-up canvas, without a browser
const board = async () => ({ B: await import('../src/ui/pyramid.js'), A: await import('../src/ui/pyramid_art.js'), Arcade: (await import('../src/ui/arcade.js')).Arcade });
const fakeCanvas = () => { const said = []; let depth = 0; return { said, depth: () => depth, ctx: new Proxy({}, { get: (o, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 8 }) : k === 'fillText' ? (s) => said.push(String(s)) : k === 'save' ? () => { depth += 1; } : k === 'restore' ? () => { depth -= 1; } : k in o ? o[k] : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } }) }; };
const KEYS = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Space'];
const run = (g, sec, held) => { const f = fakeCanvas(); let t = 0; for (; t < sec; t += 1 / 60) g.update(1 / 60, held); g.info(); g.draw(f.ctx, 560, 560, g.t); assert.equal(f.depth(), 0, 'every save has its restore'); return f.said; };
const open = async (n, grade = 6, stars = {}) => { const { B } = await board(), g = B.pyramidGame(seeded(1), grade, { room: n, stars }); run(g, 0.1); g.key('Enter'); run(g, 0.7); assert.equal(g.room.number, n); return g; };
const best = (n, grade = 6) => P.solve(P.compile(P.roomFor(n, grade))).moves;
const playOut = (g, moves) => { for (const m of moves) { g.key(KEYS[m]); run(g, 0.5); } run(g, 1.2); };

test('board: a visit of three rooms with keys; progress is up to date after every door; leaving in the middle keeps the doors', async () => {
  const { B } = await board(), g = B.pyramidGame(seeded(1), 6, null), told = []; g.onProgress = (p, d) => told.push([p.room, d.room, d.stars, d.fresh]); assert.ok(g.title.startsWith('🔺 Pyramid Doors')); assert.equal(g.learn, 'reading');
  const map = run(g, 0.2); assert.ok(map.includes('Good Morning, Stone')); assert.equal(g.done(), null); g.key('ArrowRight'); g.key('Enter'); assert.equal(g.ph, 'map', 'room 2 is still shut'); g.key('ArrowLeft'); g.key('Enter'); run(g, 0.7);
  for (let n = 1; n <= 3; n++) { assert.equal(g.room.number, n); playOut(g, best(n)); assert.equal(g.ph, 'win'); assert.equal(g.progress.room, n + 1); assert.equal(g.progress.stars['p0' + n], 3); assert.equal(g.done(), null); g.key('Enter'); run(g, 0.7); }
  assert.deepEqual(told, [[2, 1, 3, true], [3, 2, 3, true], [4, 3, 3, true]]); assert.equal(g.ph, 'end'); assert.ok(g.over); run(g, 1.2); g.key('Enter'); const r = g.done(); assert.deepEqual([r.id, r.score, r.stars, r.rooms, r.fresh, r.progress.room], ['pyramid', 3, 9, [1, 2, 3], [1, 2, 3], 4]); assert.equal(r.asked, 5); assert.equal(r.right, 5);
  // Arcade.quit(): a game with endT > 0 gives its result; a visit without a door gives nothing
  const w = await open(1); best(1).forEach((m, i, all) => { assert.equal(w.progress.room, 1); w.key(KEYS[m]); run(w, i === all.length - 1 ? 0.05 : 0.5); }); assert.equal(w.ph, 'play'); assert.equal(w.progress.room, 2, 'written down at the step through the door');
  const h = await open(4), quit = (q) => { if (!(q.over || q.endT > 0)) return null; q.endT = 99; return q.done(); }; assert.equal(quit(h), null); playOut(h, best(4)); h.key('Enter'); run(h, 0.7); h.key('ArrowLeft'); run(h, 0.3); const e = quit(h); assert.deepEqual(e.rooms, [4]); assert.equal(e.progress.room, 5);
});
test('board: every room can be drawn and played to the end in both grades, and its words fit on the wall with letters of 15 or more', async () => {
  const { A } = await board();
  for (const room of P.ROOMS) { const L = A.layout(room), name = room.id; assert.ok(L.left >= 2 && L.right <= 358 && L.top >= 0 && L.foot <= 416, `${name}: outside its place ${JSON.stringify(L)}`); assert.ok(L.cw >= 42 && L.ch >= 38, `${name}: squares of ${L.cw} x ${L.ch}`); }
  for (const room of P.ROOMS) for (const grade of [6, 8]) { const g = await open(room.number, grade), w = g.words; assert.ok(!w.over && w.px >= 15, `${room.id} grade ${grade}: ${w.px}`); if (grade === 8 || room.number % 5 === 0) { for (const m of best(room.number, grade)) { g.key(KEYS[m]); for (let i = 0; i < 9; i++) run(g, 0.05); } run(g, 1); assert.equal(g.ph, 'win', room.id); } }
  for (const n of [31, 40, 77]) { const g = await open(n, 8); assert.ok(!g.words.over); playOut(g, best(n, 8)); assert.equal(g.ph, 'win'); assert.equal(g.progress.room, n + 1); }
});
test('board: a hug, a forbidden push and a shut door take the step back, light the right line and say why', async () => {
  const find = (n, kind) => { const q = [[P.newState(P.roomFor(n, 6)), []]], seen = new Set(); while (q.length) { const [s, p] = q.shift(); for (let d = 0; d < 5; d++) { const o = P.step(s, d), k = o.state.a.join(); if (o.kind === kind) return { path: p, d, say: o.say, steps: s.steps }; if (o.kind === 'step' && !seen.has(k)) { seen.add(k); q.push([o.state, [...p, d]]); } } } return null; };
  for (const [n, kind] of [[10, 'hug'], [16, 'forbidden'], [6, 'forbidden'], [1, 'shut'], [2, 'shut']]) { const g = await open(n), f = find(n, kind); for (const m of f.path) { g.key(KEYS[m]); run(g, 0.5); } g.key(KEYS[f.d]); const said = run(g, 0.4).join(' '); assert.ok(f.say.en.split(' ').every((w) => said.includes(w)), kind + ': ' + said); assert.equal(g.note.rule, f.say.rule); run(g, 1.6); assert.equal(g.st.steps, f.steps); assert.equal(g.st.hugs + g.st.slips, 1); assert.equal(g.anim, null); if (f.say.rule >= 0) assert.ok(g.blamed.has(f.say.rule)); else assert.equal(g.broken, null, 'an empty tile is not framed'); }
});
test('board: undo, again, wait, quick fingers lose nothing, help lines', async () => {
  const g = await open(1); g.key('KeyZ'); assert.equal(g.st.steps, 0); g.key('ArrowDown'); g.key('Space'); g.key('ArrowDown'); run(g, 1); assert.equal(g.st.steps, 3, 'every press is played'); g.key('KeyZ'); g.key('KeyZ'); run(g, 0.4); assert.equal(g.st.steps, 1); g.key('Backspace'); run(g, 0.3); assert.equal(g.st.steps, 0);
  g.key('Space'); run(g, 0.4); assert.equal(g.st.steps, 1); g.key('KeyX'); run(g, 0.5); assert.equal(g.st.steps, 0); g.key('KeyZ'); run(g, 0.3); assert.equal(g.st.steps, 1, 'Again can be undone too');
  // the whole best plan of six rooms with a press every 80 thousandths of a second; a press too many is taken back by an undo that comes at once
  for (const n of [1, 2, 7, 13, 20, 25]) { const q = await open(n), p = best(n); for (const m of p) { q.key(KEYS[m]); run(q, 0.08); } run(q, 2.4); assert.equal(q.ph, 'win', `room ${n} at 80 ms a key`); assert.equal(q.card.steps, P.ROOMS[n - 1].best); }
  const u = await open(1); u.key('ArrowDown'); u.key('ArrowDown'); u.key('KeyZ'); run(u, 0.6); assert.equal(u.st.steps, 1); assert.equal(u.hist.length, 1);
  g.key('Digit1'); assert.equal(g.note.rule, 0); assert.ok(g.note.vi.includes('gold tile')); g.hear(); assert.equal(g.line, g.room.lines.join(' ')); g.key('KeyM'); assert.equal(g.ph, 'map');
  // the map keeps the room as it stands, on Enter and on M; another door starts afresh, and what the room has cost stays until its door is passed
  const m = await open(5, 6, { p01: 1 }); m.key('ArrowUp'); m.key('Space'); run(m, 0.6); m.key('KeyH'); m.key('KeyH'); run(m, 0.2); const steps = m.st.steps; assert.ok(steps > 0); assert.equal(m.hints, 1); m.key('KeyM'); run(m, 0.2); assert.equal(m.sel, 5); m.key('Enter'); run(m, 0.2); assert.equal(m.ph, 'play'); assert.equal(m.st.steps, steps); assert.equal(m.hints, 1); m.key('KeyM'); m.key('KeyM'); assert.equal(m.ph, 'play'); assert.equal(m.st.steps, steps);
  m.key('KeyM'); m.sel = 1; m.key('Enter'); run(m, 0.7); assert.equal(m.room.number, 1); assert.equal(m.hints, 0); m.key('KeyM'); m.sel = 5; m.key('Enter'); run(m, 0.7); assert.equal(m.room.number, 5); assert.equal(m.st.steps, 0); assert.equal(m.hints, 1, 'the paid hint is remembered');
  const h = await open(2); const held = new Set(['ArrowUp']); h.key('ArrowUp'); run(h, 2, held); const top = P.view(h.st).me; assert.equal(P.step(h.st, UP).kind, 'cannot'); assert.ok(h.st.steps >= 1 && top, 'a held key walks to the wall and stops');
});
test('board: a hint asks first, costs a star and points at a stone; a hopeless room offers the way back', async () => {
  const g = await open(7); g.key('KeyH'); run(g, 0.1); assert.equal(g.hints, 0); g.key('KeyH'); run(g, 0.1); assert.equal(g.hints, 1); assert.ok(g.hintAt.stone >= 0); const h = P.hint(P.newState(g.room)); assert.equal(g.note.en, h.en); g.key('KeyH'); assert.equal(g.hints, 1, 'the same hint again is free'); playOut(g, best(7)); assert.equal(g.card.s, 2);
  const d = await open(1); let st = P.newState(d.room), path = null; const q = [[st, []]], seen = new Set(); while (!path) { const [s, p] = q.shift(); for (let m = 0; m < 4; m++) { const o = P.step(s, m), k = o.state.a.join(); if (o.kind !== 'step' || seen.has(k)) continue; seen.add(k); if (!P.alive(o.state)) { path = [...p, m]; break; } q.push([o.state, [...p, m]]); } }
  for (const m of path) { d.key(KEYS[m]); run(d, 0.4); } d.key('KeyH'); run(d, 0.1); assert.equal(d.note.kind, 'offer'); assert.equal(d.hints, 0, 'being told that the room is lost is not a hint'); d.key('Enter'); run(d, 0.5); assert.ok(P.alive(d.st)); assert.equal(d.hist.length, path.length - 1);
  for (const m of path.slice(-1)) d.key(KEYS[m]); run(d, 0.4); for (let i = 0; i < 24; i++) { d.key('Space'); run(d, 0.3); } run(d, 1.5); assert.equal(d.note.kind, 'offer', 'after some twenty useless steps the game says so by itself');
});
test('board: taps: near the child the direction counts, far away a straight walk, a thing in the room tells its name; small floors show the danger', async () => {
  const g = await open(1), pk = g.peek(), mid = (x, y) => [pk.L.X(x) + pk.L.cw / 2, pk.L.Y(y) + pk.L.ch / 2], me = () => P.view(g.st).me; const [x, y] = me(); g.note = null; g.click(...mid(x, y + 1)); run(g, 0.4); assert.deepEqual(me(), [x, y + 1]);
  const s = await open(3), L = s.peek().L, at = (a, b) => [L.X(a) + L.cw / 2, L.Y(b) + L.ch / 2]; s.click(...at(4, 2)); run(s, 0.4); s.click(...at(2, 2)); run(s, 0.8); assert.deepEqual(P.view(s.st).me, [2, 2], 'a walk of two squares'); s.click(...at(4, 4)); run(s, 0.1); assert.equal(s.note.thing, 'jar'); s.down(...at(2, 2)); s.up(at(2, 2)[0], at(2, 2)[1] + 60); s.click(...at(2, 3)); run(s, 0.5); assert.deepEqual(P.view(s.st).me, [2, 3], 'a swipe is one step, and the click after it is none');
  const b = s.peek().BTN; s.click(b.undo.x + 5, b.undo.y + 5); run(s, 0.3); assert.deepEqual(P.view(s.st).me, [2, 2]); for (const k of Object.values(b)) assert.ok(k.w >= 44 && k.h >= 44 && k.x + k.w <= 358 && k.y + k.h <= 560);
  assert.ok((await open(4)).peek().danger.soft.length > 0); assert.equal((await open(24)).peek().danger.soft.length, 0);
  // a tap on a mummy says which one it is; a walk that began with one tap stops when a mummy is near
  const m = await open(4), who = P.view(m.st).mummies[0], M = m.peek().L; m.click(M.X(who.at[0]) + M.cw / 2, M.Y(who.at[1]) + M.ch / 2); run(m, 0.1); assert.equal(m.note.kind, 'who'); assert.equal(m.note.en, 'This is the mummy with the red scarf.'); assert.equal(m.st.steps, 0);
});
// 'mmmf' is a noise; 'hint' is the word on a button (the help line under the board says what it does) and still has to go into core/explain.js
test('board: the words of the board are words the child can look up; no emoji flicker, help of three lines at most', async () => {
  const { B } = await board(), names = new Set(['mmmf', 'hint']), miss = new Set(); for (const s of B.BOARD_LINES) for (const w of s.toLowerCase().replace(/[^a-z']/g, ' ').split(/\s+/)) { const v = w.replace(/^'|'$/g, ''); if (v && !names.has(v) && !NEW_WORDS.has(v) && explain(v).unknown.length) miss.add(v); } assert.deepEqual([...miss], []);
  assert.ok(B.pyramidGame().help.length < 330);
});
test('board: a sleeping mummy shows which way it will walk: from behind when it looks up, and turned to its side', async () => {
  const { A } = await board(), draw = (o) => { const log = [], c = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 8 }) : k in t ? t[k] : (...a) => { log.push(String(k) + a.map((v) => (typeof v === 'number' ? v.toFixed(1) : '')).join()); }), set: (t, k, v) => { t[k] = v; return true; } }); A.mummy(c, 50, 100, 80, { k: 'walk', scarf: 'blue', asleep: true, t: 1, ...o }); return log; };
  const [up, right, down] = [0, 1, 2].map((dir) => draw({ dir })), eyes = (l) => l.filter((s) => s.startsWith('arc')).length; assert.ok(eyes(down) > eyes(up), 'shut eyes, but none from behind'); assert.notDeepEqual(right, down);
});
