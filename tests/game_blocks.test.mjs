// Max the Builder with levels (core/deep/blocks.js, ui/deep/blocks.js): node --test tests/game_blocks.test.mjs
// 1 the wall and its stones, 2 the orders, checked by a second reader who gets only the English sentence, the pieces that come and the box, 3 players made of
// rules on the real board, 4 whole visits with keys and with a finger, leaving, the old promises to the browser tests. VISITS=2000 plays the full number.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as BL from '../src/core/blocks.js';
import * as S from '../src/core/deep/blocks.js';
import { deepGame } from '../src/ui/deep/blocks.js';
import { PADS, BOX, ANSWERS, CHOICES, WELL } from '../src/ui/deep/blocks_art.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const W = 10, H = 20, BAND = [6, 8], NAMES = ['light blue', 'yellow', 'purple', 'green', 'red', 'dark blue', 'orange'], C = `(${NAMES.join('|')})`, D = '(left|right)';
// ---------------------------------------------------------------- the second reader: a sentence → who must do what
/** Gives { acts: [{ no | nth + since, box, side, stand, wall, on, stones, touch }], wait: the piece that must not come down before all acts are done }. Written from the English alone. */
function read(text, { win, box, b, cat = -1 }) {
  const cut = (re) => new RegExp('^' + re.replace(/\bC\b/g, C).replace(/\bS\b/g, D) + '\\.$').exec(text), one = (name) => { const all = [...win, ...(box ? [box] : [])].filter((p) => p.k === NAMES.indexOf(name)); assert.equal(all.length, 1, `"the ${name} piece" must be one piece: ${text}`); return all[0].no; };
  const at = (no) => win.findIndex((p) => p.no === no), me = win[0].no, rock = (p) => p.stone >= 0, firstRock = () => win.findIndex(rock), opp = (s) => (s === 'left' ? 'right' : 'left'); let m; const go = (acts, wait = 0, bans = []) => ({ acts, wait, bans });
  if ((m = cut('Put the C piece on the S and the C piece on the S'))) return go([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), side: m[4] }]);
  if ((m = cut('Put this piece on the S and the next two on the S'))) return go([{ no: me, side: m[1] }, { no: win[1].no, side: m[2] }, { no: win[2].no, side: m[2] }]);
  if ((m = cut('Both the C piece and the C piece go on the S'))) return go([{ no: one(m[1]), side: m[3] }, { no: one(m[2]), side: m[3] }]);
  if ((m = cut('Stand the C piece up on the S'))) return go([{ no: one(m[1]), side: m[2], stand: 'up' }]);
  if ((m = cut('Put the C piece next to the S wall'))) return go([{ no: one(m[1]), wall: m[2] }]);
  if ((m = cut('Put the C piece on the S and the C piece on top of it'))) { assert.ok(at(one(m[1])) < at(one(m[3])), text); return go([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), on: one(m[1]) }]); }
  if ((m = cut('Put the C piece on the S and the piece after it on the S'))) return go([{ no: one(m[1]), side: m[2] }, { no: win[at(one(m[1])) + 1].no, side: m[3] }]);
  if ((m = cut('Put this piece on the S. If the next piece is C, put it there too; otherwise, on the S'))) return go([{ no: me, side: m[1] }, { no: win[1].no, side: NAMES[win[1].k] === m[2] ? m[1] : m[3] }]);
  if ((m = cut('Put the C piece on the S, but the piece before it on the S'))) return go([{ no: win[at(one(m[1])) - 1].no, side: m[3] }, { no: one(m[1]), side: m[2] }]);
  if ((m = cut('The piece that comes after the C one goes on the S. The C one goes on the S'))) { assert.equal(m[1], m[3]); return go([{ no: one(m[1]), side: m[4] }, { no: win[at(one(m[1])) + 1].no, side: m[2] }]); }
  if ((m = cut('Stand the C piece up against the S wall'))) return go([{ no: one(m[1]), stand: 'up', wall: m[2] }]);
  if ((m = cut('The C piece and the C piece go on the S, but the C piece goes on the S'))) return go([{ no: one(m[1]), side: m[3] }, { no: one(m[2]), side: m[3] }, { no: one(m[4]), side: m[5] }]);
  if ((m = cut('The C piece goes S. The C one goes S. The C one goes S'))) return go([0, 2, 4].map((i) => ({ no: one(m[i + 1]), side: m[i + 2] })));
  if ((m = cut('Stand the C piece up on the S. Lay the C piece flat on the S'))) return go([{ no: one(m[1]), side: m[2], stand: 'up' }, { no: one(m[3]), side: m[4], stand: 'flat' }]);
  if ((m = cut('Put every piece on the S until the C one comes. The C one goes on the S'))) { assert.equal(m[2], m[3]); const n = at(one(m[2])); assert.ok(n >= 1); return go([...win.slice(0, n).map((p) => ({ no: p.no, side: m[1] })), { no: win[n].no, side: m[4] }]); }
  if ((m = cut('Whichever comes first, the C or the C piece, goes S, and the other goes S'))) { const l = [one(m[1]), one(m[2])].sort((a, b) => at(a) - at(b)); return go([{ no: l[0], side: m[3] }, { no: l[1], side: m[4] }]); }
  if ((m = cut('Keep the C piece in the box until the C piece is down'))) return go([{ no: one(m[1]), box: true }, { no: one(m[2]) }], one(m[1]));
  if ((m = cut('Place the C piece before the C piece'))) return go([{ no: one(m[1]) }], one(m[2]));
  if ((m = cut('Place the C piece after the C piece'))) return go([{ no: one(m[2]) }], one(m[1]));
  if ((m = cut('Put this piece in the box and the next one on the S'))) { assert.ok(!box, 'the box must be empty'); return go([{ no: me, box: true }, { nth: 1, since: me, side: m[1] }], me); }
  if ((m = cut('Put this piece in the box. The one that comes out goes on the S'))) return go([{ no: me, box: true }, { no: box.no, side: m[1] }], me);
  if ((m = cut('Take the C piece out of the box and put it on the S'))) { assert.equal(one(m[1]), box.no); return go([{ no: box.no, side: m[2] }]); }
  if ((m = cut('Save this piece for later. Place two other pieces first'))) return go([{ no: me, box: true }, { nth: 1, since: me }, { nth: 2, since: me }], me);
  if ((m = cut("Don't place the C piece until the C piece is down"))) return go([{ no: one(m[2]) }], one(m[1]));
  if ((m = cut('Before you place the C piece, put the C one on the S'))) return go([{ no: one(m[2]), side: m[3] }], one(m[1]));
  if ((m = cut('As soon as the C piece comes, put it in the box. Put the next piece on the S'))) { assert.ok(!box); return go([{ no: one(m[1]), box: true }, { nth: 1, since: one(m[1]), side: m[2] }], one(m[1])); }
  if ((m = cut('Swap this piece for the one in the box and put that one on the S'))) return go([{ no: me, box: true }, { no: box.no, side: m[1] }], me);
  if ((m = cut('The piece in the box has waited long enough. Put it on the S'))) return go([{ no: box.no, side: m[1] }]);
  if ((m = cut('Keep the C piece in the box while you put two other pieces on the S'))) return go([{ no: one(m[1]), box: true }, ...[1, 2].map((nth) => ({ nth, since: one(m[1]), side: m[2] }))], one(m[1]));
  if ((m = cut('Put this piece in the box, the next one on the S and the one after that on the S'))) { assert.ok(!box); return go([{ no: me, box: true }, { nth: 1, since: me, side: m[1] }, { nth: 2, since: me, side: m[2] }], me); }
  if ((m = cut('Put this piece in the box. The one that comes out goes on the S, and the next one goes on the S'))) { assert.ok(box); return go([{ no: me, box: true }, { nth: 1, since: me, side: m[1] }, { nth: 2, since: me, side: m[2] }], me); }
  if ((m = cut('The C piece goes on the S, but only after the C one is down on the S'))) return go([{ no: one(m[3]), side: m[4] }, { no: one(m[1]), side: m[2], after: one(m[3]) }]);
  if ((m = cut('Put the next piece with a stone in it on the S and the piece after it on the S'))) { const i = firstRock(); assert.ok(i >= 1); return go([{ no: win[i].no, side: m[1] }, { no: win[i + 1].no, side: m[2] }]); }
  if ((m = cut('Put the C piece on the side with (more|fewer) stones'))) return go([{ no: one(m[1]), stones: m[2] }]);
  if ((m = cut('Put this piece on top of a stone'))) return go([{ no: me, touch: 'below', kind: [8, 9] }]);
  if ((m = cut('Put this piece down next to a stone'))) return go([{ no: me, touch: 'beside', kind: [8, 9] }]);
  if ((m = cut("This piece must touch a stone that (has already cracked|hasn't cracked yet)"))) return go([{ no: me, touch: 'any', kind: [m[1].startsWith('has ') ? 9 : 8] }]);
  if ((m = cut('Look at this piece and the next one: the one with a stone goes on the S, the other on the S'))) { assert.equal(win.slice(0, 2).filter(rock).length, 1); return go(win.slice(0, 2).map((p) => ({ no: p.no, side: rock(p) ? m[1] : m[2] }))); }
  if ((m = cut('If this piece has a stone, it goes S; otherwise, it goes S. Do the same with the next one'))) return go(win.slice(0, 2).map((p) => ({ no: p.no, side: rock(p) ? m[1] : m[2] })));
  if ((m = cut('Put the next piece that has a stone in it on the S. The piece before it should go on the S'))) { const i = firstRock(); assert.ok(i >= 1); return go([{ no: win[i - 1].no, side: m[2] }, { no: win[i].no, side: m[1] }]); }
  if ((m = cut('Sort this piece and the next two: pieces with a stone go S, and the others go S'))) return go(win.slice(0, 3).map((p) => ({ no: p.no, side: rock(p) ? m[1] : m[2] })));
  if ((m = cut('Until the C piece comes, pieces with a stone go on the S and the others on the S'))) { assert.equal(m[2], opp(m[3])); return go(win.slice(0, at(one(m[1]))).map((p) => ({ no: p.no, side: rock(p) ? m[2] : m[3] }))); }
  if ((m = cut('The next piece with a stone in it must wait in the box while you put two other pieces on the S'))) { const i = firstRock(); assert.ok(i >= 1); const no = win[i].no; return go([{ no, box: true }, ...[1, 2].map((nth) => ({ nth, since: no, side: m[1] }))], no); }
  // levels 4-6: don't …, the chest, the cat, the hole, three things at once
  const chestSide = () => { const x = b.indexOf(11) % W; assert.ok(b.includes(11), 'a chest is needed: ' + text); return x <= 4 ? 'left' : 'right'; }, catSide = () => { assert.ok(cat >= 0, text); return cat <= 4 ? 'left' : 'right'; }, still = true, next = win[1].no, two = [me, next];
  if ((m = cut("Don't turn the C piece. Put it on the S"))) return go([{ no: one(m[1]), still, side: m[2] }]);
  if ((m = cut('Put the C piece on the side (with|without) the chest'))) return go([{ no: one(m[1]), side: m[2] === 'with' ? chestSide() : opp(chestSide()), chest: true }]);
  if ((m = cut("Don't clear a row with this piece. Use the next one for that"))) return go([{ no: me, rows: false }, { no: next, rows: true }]);
  if ((m = cut("Don't put this piece or the next one on the S"))) return go(two.map((no) => ({ no, side: opp(m[1]) })));
  if ((m = cut("Don't put this piece on top of an old brick"))) return go([{ no: me, old: false }]);
  if ((m = cut("Put the C piece on the S, but don't put it next to the wall"))) return go([{ no: one(m[1]), side: m[2], away: true }]);
  if ((m = cut('Put the C piece on the S without turning it'))) return go([{ no: one(m[1]), side: m[2], still }]);
  if ((m = cut("The C piece belongs on the side (where the chest is hidden|that doesn't have the chest)"))) return go([{ no: one(m[1]), side: m[2].startsWith('where') ? chestSide() : opp(chestSide()), chest: true }]);
  if ((m = cut("Don't clear any rows until the C piece comes"))) return go([{ no: one(m[1]) }], 0, [{ but: one(m[1]), rows: false }]);
  if ((m = cut('You can put this piece anywhere except on top of an old brick'))) return go([{ no: me, old: false }]);
  if ((m = cut('Neither the C nor the C piece should be turned'))) return go([1, 2].map((i) => ({ no: one(m[i]), still })));
  if ((m = cut('Neither this piece nor the next one should go on the S'))) return go(two.map((no) => ({ no, side: opp(m[1]) })));
  if ((m = cut("Don't put this piece or the next one on the cat's side"))) return go(two.map((no) => ({ no, side: opp(catSide()) })));
  if ((m = cut("Put this piece next to the cat, but don't put it on top of her")) || (m = cut('Put this piece as close to the cat as you can without waking her'))) return go([{ no: me, beside: cat }]);
  if ((m = cut("Put this piece on the cat's side, but don't wake her"))) return go([{ no: me, side: catSide(), empty: [cat, cat + 1] }]);
  if ((m = cut("Until the C piece comes, nothing may land on the cat's side"))) return go([{ no: one(m[1]) }], 0, [{ but: one(m[1]), side: opp(catSide()) }]);
  if ((m = cut('This piece and the next one must touch the wall that is farther from the cat'))) return go(two.map((no) => ({ no, wall: opp(catSide()), empty: [cat, cat + 1] })));
  if ((m = cut("Put the C piece on the S and the C piece on the S, but don't turn them"))) return go([{ no: one(m[1]), side: m[2], still }, { no: one(m[3]), side: m[4], still }]);
  if ((m = cut("Put this piece in the box. Don't take it out until you clear a row")) || (m = cut("Once this piece is in the box, it must stay there until you've cleared a row"))) { assert.ok(!box); return go([{ no: me, box: true }, { someRow: true }], me); }
  if ((m = cut("The C piece and the C one go on the S, but don't turn either of them"))) return go([1, 2].map((i) => ({ no: one(m[i]), side: m[3], still })));
  if ((m = cut('Nothing may go on the S until the C piece comes. Put that one on the S without turning it'))) { assert.equal(m[1], m[3]); return go([{ no: one(m[2]), side: m[3], still }], 0, [{ but: one(m[2]), side: opp(m[1]) }]); }
  const N = '(first|second|third|fourth|fifth)', n = (s) => ['first', 'second', 'third', 'fourth', 'fifth'].indexOf(s), at0 = (nth, s) => (s === 'left' ? n(nth) : 9 - n(nth)), col = (s) => { let q; if ((q = /^the (\w+) column from the (left|right)$/.exec(s))) return at0(q[1], q[2]); if ((q = /^the column next to the (left|right) wall$/.exec(s))) return q[1] === 'left' ? 0 : 9; if ((q = /^the column just (left|right) of the middle line$/.exec(s))) return q[1] === 'left' ? 4 : 5; if ((q = /^the column between the (\w+) and the (\w+) one from the (left|right)$/.exec(s))) { const [a, z] = [at0(q[1], q[3]), at0(q[2], q[3])]; assert.equal(Math.abs(a - z), 2, s); return (a + z) / 2; } return assert.fail('which column? ' + s); };
  const K = '(the (?:(?!but|stays).)*?)', clear3 = (...cols) => Object.assign(go([1, 2, 3].map((k) => ({ count: k, empty: cols }))), { holes: cols });
  if ((m = cut('A hole is coming next to the S wall. Keep that column free for three pieces'))) return clear3(m[1] === 'left' ? 0 : 9);
  for (const f of [`The next hole will be in ${K}. Keep it free for three pieces`, `Don't build in ${K} for three pieces. The hole will be there`, `Unless ${K} stays empty, the hole will be covered`, `You can build anywhere except in ${K}. The hole will be there`, `Whatever you do, leave ${K} open until three more pieces are down`, `I'm coming up in ${K}. Please keep it free for three pieces`, `Please don't put anything in ${K}. I'd like to come out there`, `I've dug my way to ${K}. Could you leave it open`]) if ((m = new RegExp('^' + f + '[.?]$').exec(text))) return clear3(col(m[1]));
  if ((m = cut(`Not ${K}, but the one on its S: keep that free for three pieces`))) return clear3(col(m[1]) + (m[2] === 'left' ? -1 : 1));
  if ((m = new RegExp(`^The hole won't be in the ${N} column from the ${D}. It will be in the ${N} one. Keep that free!$`).exec(text))) { assert.notEqual(m[1], m[3]); return clear3(at0(m[3], m[2])); }
  if ((m = cut(`If the next piece is C, the ${N} column from the S must stay free; if not, the ${N} one`))) return clear3(at0(NAMES[win[1].k] === m[1] ? m[2] : m[4], m[3]));
  if ((m = new RegExp(`^I need the ${N} column from the ${D}, not from the ${D}. Keep it free, please!$`).exec(text))) { assert.notEqual(m[2], m[3]); return clear3(at0(m[1], m[2])); }
  if ((m = new RegExp(`^I wanted the ${N} column from the ${D}, but I'll take the ${N} one instead. Keep it free, please!$`).exec(text))) return clear3(at0(m[3], m[2]));
  if ((m = new RegExp(`^My sister is coming, too! Keep the ${N} column from the ${D} and the ${N} from the ${D} free.$`).exec(text)) || (m = new RegExp(`^I'll take the ${N} column from the ${D} and my sister the ${N} from the ${D}. Leave us room!$`).exec(text))) return clear3(at0(m[1], m[2]), at0(m[3], m[4]));
  if ((m = new RegExp(`^There are two of us now. Please keep the ${N} and ${N} columns from the ${D} free!$`).exec(text)) || (m = new RegExp(`^Neither the ${N} nor the ${N} column from the ${D} may be covered. We're both coming up!$`).exec(text))) return clear3(at0(m[1], m[3]), at0(m[2], m[3]));
  const dug = (acts, ...cols) => Object.assign(go(acts, 0, [{ empty: cols }]), { holes: cols });
  if ((m = cut('The C piece goes S, the C one goes S, and the C one goes S'))) return go([1, 3, 5].map((i) => ({ no: one(m[i]), side: m[i + 1] })));
  if ((m = cut("Put this piece in the box and the next two on the S, but don't turn those two"))) { assert.ok(!box); return go([{ no: me, box: true }, ...[1, 2].map((nth) => ({ nth, since: me, side: m[1], still }))], me); }
  if ((m = cut("Keep the first and last columns free, put the C piece on the S and don't turn the C one"))) return dug([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), still }], 0, 9);
  if ((m = cut(`Keep ${K} free. The C piece goes S. Don't turn the C one`))) return dug([{ no: one(m[2]), side: m[3] }, { no: one(m[4]), still }], col(m[1]));
  if ((m = cut('Stand the C piece up, lay the C one flat and put the C one on the S'))) return go([{ no: one(m[1]), stand: 'up' }, { no: one(m[2]), stand: 'flat' }, { no: one(m[3]), side: m[4] }]);
  if ((m = cut("Put the C piece on the S and the C one on top of it, but don't turn the C one"))) return go([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), on: one(m[1]) }, { no: one(m[4]), still }]);
  if ((m = cut(`Keep ${K} free. The C piece goes S and the C one S`)) || (m = cut(`Nothing may cover ${K}. The C piece goes S and the C one S`))) return dug([{ no: one(m[2]), side: m[3] }, { no: one(m[4]), side: m[5] }], col(m[1]));
  if ((m = cut('This piece goes S, the next one goes S, and the one after that goes S'))) return go([1, 2, 3].map((i) => ({ no: win[i - 1].no, side: m[i] })));
  if ((m = cut(`Keep ${K} free. This piece goes S, and the next one goes S`))) return dug([{ no: me, side: m[2] }, { no: next, side: m[3] }], col(m[1]));
  if ((m = cut("Don't turn this piece or the next one, and make sure that the one after them goes on the S"))) return go([{ no: me, still }, { no: next, still }, { no: win[2].no, side: m[1] }]);
  if ((m = new RegExp(`^(The .*?) must stay empty while this piece and the next one go ${D}.$`).exec(text))) return dug(two.map((no) => ({ no, side: m[2] })), col(m[1].replace('The', 'the')));
  if ((m = cut('Neither the C nor the C piece should be turned, and the C one must go on the S'))) return go([{ no: one(m[1]), still }, { no: one(m[2]), still }, { no: one(m[3]), side: m[4] }]);
  if ((m = cut(`Leave ${K} empty. The C piece goes S, and the C one stands up`))) return dug([{ no: one(m[2]), side: m[3] }, { no: one(m[4]), stand: 'up' }], col(m[1]));
  if ((m = cut("The C piece goes S. If the one after it is C, it goes there too; if not, don't turn it"))) { const p = win[at(one(m[1])) + 1]; return go([{ no: one(m[1]), side: m[2] }, NAMES[p.k] === m[3] ? { no: p.no, side: m[2] } : { no: p.no, still }]); }
  if ((m = cut('As soon as the C piece is down on the S, put the C one on top of it without turning it'))) return go([{ no: one(m[1]), side: m[2] }, { no: one(m[3]), on: one(m[1]), still }]);
  if ((m = cut('Until the C piece comes, everything goes on the S. Stand that one up on the S'))) return go([{ no: one(m[1]), stand: 'up', side: m[3] }], 0, [{ but: one(m[1]), side: m[2] }]);
  if ((m = cut(`Keep ${K} free. Stand the C piece up. The C one goes S`))) return dug([{ no: one(m[2]), stand: 'up' }, { no: one(m[3]), side: m[4] }], col(m[1]));
  if ((m = cut('Neither outer column may be covered. The C piece and the C one both go S'))) return dug([1, 2].map((i) => ({ no: one(m[i]), side: m[3] })), 0, 9);
  if ((m = cut(`Keep ${K} free. Everything goes S, but the C piece goes S`))) return Object.assign(go([{ no: one(m[3]), side: m[4] }], 0, [{ empty: [col(m[1])] }, { but: one(m[3]), side: m[2] }]), { holes: [col(m[1])] });
  return assert.fail('the second reader does not understand: ' + text);
}
/** Is this place right for what the sentence asks of the piece? cs: its four cells, b / own: the wall before it. */
function right(a, cs, b, own, k = -1) {
  const xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]), wide = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys), has = (x, y) => cs.some((q) => q[0] === x && q[1] === y), get = (l, x, y) => (x < 0 || x > 9 || y < 0 || y > 19 || has(x, y) ? 0 : l[y * W + x]);
  const lefts = xs.every((x) => x <= 4), rights = xs.every((x) => x >= 5), side = (s) => (s === 'left' ? lefts : rights);
  if (a.side && !side(a.side)) return false; if (a.stand === 'up' && tall <= wide || a.stand === 'flat' && wide <= tall) return false; if (a.wall && !xs.includes(a.wall === 'left' ? 0 : 9)) return false; if (a.on && !cs.some(([x, y]) => get(own, x, y + 1) === a.on)) return false;
  if (a.empty && a.empty.some((c) => xs.includes(c))) return false; if (a.away && (xs.includes(0) || xs.includes(9))) return false; if (a.beside >= 0 && (xs.includes(a.beside) || xs.includes(a.beside + 1) || !(xs.includes(a.beside - 1) || xs.includes(a.beside + 2)))) return false;
  if (a.old === false && cs.some(([x, y]) => get(b, x, y + 1) === 10)) return false; if (a.rows !== undefined) { let n = 0; for (const y of new Set(ys)) { let c = 0; for (let x = 0; x < W; x++) if (b[y * W + x] || has(x, y)) c += 1; if (c === W) n += 1; } if (a.rows !== n > 0) return false; }
  if (a.still) { const id = (l) => { const u = Math.min(...l.map((q) => q[0])), v = Math.min(...l.map((q) => q[1])); return l.map(([x, y]) => `${x - u},${y - v}`).sort().join(' '); }; if (id(cs) !== id(BL.SHAPES[k])) return false; }
  if (a.stones) { let l = 0, r = 0; b.forEach((v, i) => { if (v > 7) { if (i % W < 5) l += 1; else r += 1; } }); if (!lefts && !rights) return false; if (l !== r && side('left') !== (a.stones === 'more' ? l > r : l < r)) return false; }
  if (a.touch) { const near = { below: [[0, 1]], beside: [[-1, 0], [1, 0]], any: [[0, 1], [-1, 0], [1, 0], [0, -1]] }[a.touch]; if (!cs.some(([x, y]) => near.some(([u, v]) => a.kind.includes(get(b, x + u, y + v))))) return false; }
  return true;
}
/** Follows the pieces beside the game: tell(event) → '' | 'ok' | 'bad' | 'gone'. */
class Reader {
  constructor(text, e) { Object.assign(this, read(text, e)); this.done = new Set(); this.downs = []; this.boxed = new Map(); }
  mine(no) { return this.acts.filter((a) => !this.done.has(a) && (a.someRow ? false : a.count ? this.downs.length + 1 === a.count : a.nth ? this.boxed.has(a.since) && this.downs.length + 1 - this.boxed.get(a.since) === a.nth : a.no === no)); }
  /** Rules for every piece (levels 4-6): those that hold for this one. */
  always(no) { return this.bans.filter((a) => a.but !== no); }
  tell(ev) {
    if (ev.type === 'hold') { if (!this.boxed.has(ev.no)) this.boxed.set(ev.no, this.downs.length); for (const a of this.acts) if (a.box && a.no === ev.no) this.done.add(a); return this.done.size === this.acts.length ? 'ok' : ''; }
    if (this.wait === ev.no) return 'bad'; const now = this.mine(ev.no); if (this.always(ev.no).some((a) => !right(a, ev.cells, ev.b, ev.own, ev.k))) return 'bad'; this.downs.push(ev.no); for (const a of this.acts) if (a.someRow && right({ rows: true }, ev.cells, ev.b, ev.own, ev.k)) this.done.add(a);
    for (const a of now) { if (a.chest && !ev.b.includes(11)) return 'gone'; if (a.on && !ev.own.includes(a.on)) return 'gone'; if (a.box || (a.after && !this.downs.includes(a.after)) || !right(a, ev.cells, ev.b, ev.own, ev.k)) return 'bad'; this.done.add(a); }
    return this.done.size === this.acts.length ? 'ok' : '';
  }
}

// ---------------------------------------------------------------- a quick player: every place of a piece, how good it is
const SHAPE = [0, 1, 2, 3, 4, 5, 6].map((k) => { const out = [], seen = new Set(); for (let r = 0; r < 4; r++) { const cs = BL.cells({ k, r, x: 0, y: 0 }), x0 = Math.min(...cs.map((q) => q[0])), id = cs.map(([x, y]) => `${x - x0},${y - Math.min(...cs.map((q) => q[1]))}`).sort().join(); if (seen.has(id)) continue; seen.add(id); const n = Math.max(...cs.map((q) => q[0])) - x0 + 1; out.push({ r, cs: cs.map(([x, y]) => [x - x0, y]), x0, low: Array.from({ length: n }, (_, i) => Math.max(...cs.filter((q) => q[0] - x0 === i).map((q) => q[1]))) }); } return out; });
/** The best place for a piece on the wall b among those with ok(cells): { r, x } or null. In an old wall (level 4) the gaps of its upper row count too: fill them, do not cover them. */
function best(b, k, ok, rnd, noise = 0) {
  let gapY = -1, gaps = []; const at = b.findIndex((v) => v === 10 || v === 11); if (at >= 0) { gapY = Math.floor(at / W); gaps = [...Array(W).keys()].filter((x) => !b[gapY * W + x]); }
  const top = new Array(W).fill(H); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (b[y * W + x]) { top[x] = y; break; } const free = new Array(H).fill(0); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!b[y * W + x]) free[y] += 1; let win = null, low = 1e9;
  for (const s of SHAPE[k]) for (let x = 0; x + s.low.length <= W; x++) {
    let y = 99; s.low.forEach((v, i) => { y = Math.min(y, top[x + i] - 1 - v); }); const cs = s.cs.map(([u, v]) => [x + u, y + v]); if (cs.some((q) => q[1] < 0) || !ok(cs)) continue;
    const t = [...top], add = {}; let holes = 0; s.low.forEach((v, i) => { holes += top[x + i] - (y + v) - 1; }); for (const [u, v] of cs) { t[u] = Math.min(t[u], v); add[v] = (add[v] || 0) + 1; } let rows = 0; for (const [v, n] of Object.entries(add)) if (free[v] === n) rows += 1;
    let bumps = 0, sum = 0; for (let i = 0; i < W; i++) { sum += H - t[i]; if (i) bumps += Math.abs(t[i] - t[i - 1]); } const v = 0.51 * (sum - rows * 10) + 2.2 * holes + 0.2 * bumps - 0.6 * rows + 0.15 * (H - Math.min(...t)) + rnd() * noise + (gapY < 0 ? 0 : gaps.reduce((a, c) => { const low = Math.max(-1, ...cs.filter((q) => q[0] === c).map((q) => q[1])), fill = cs.some((q) => q[0] === c && q[1] === gapY); return a + (fill ? -2 : low >= 0 && low < gapY && top[c] > gapY ? 3 : 0); }, 0)); if (v < low) { low = v; win = { r: s.r, x: x - s.x0 }; }
  }
  return win;
}
const place = (g, to, last = 'Space') => { let n = 0; while (g.piece.r % 4 !== to.r && n++ < 4) g.key('ArrowUp'); n = 0; while (g.piece.x !== to.x && n++ < 12) g.key(g.piece.x < to.x ? 'ArrowRight' : 'ArrowLeft'); if (last) g.key(last); };
const HANDS = {
  random: (g, r) => { for (let i = Math.floor(r() * 6); i >= 0; i--) g.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'KeyC'][Math.floor(r() * 4) % 4]); g.key('Space'); },
  still: null,
  blind: (g, r) => place(g, best(g.board, g.piece.k, () => true, r, 1.5) || { r: 0, x: g.piece.x }),
  half: (g, r) => follow(g, r, true),
  reader: (g, r) => follow(g, r, false),
};
/** Does what the sentence says. half: understands only the first half of it: the first piece it speaks of, one of two words, or (one word only) nothing in every second order. */
function follow(g, rnd, half, clumsy = 0) {
  const o = g.order, w = o && o.reader, p = g.piece; if (p.gift) clumsy = 0; if (!w) { place(g, best(g.board, p.k, () => true, rnd, clumsy) || { r: 0, x: p.x }); return; }
  if (w.cut === undefined) { w.cut = half && w.acts.length < 2 && rnd() < 0.5; w.all = half ? w.acts.slice(0, Math.max(1, Math.ceil(w.acts.length / 2))) : w.acts; }
  let mine = w.mine(p.no).filter((a) => w.all.includes(a)), keep = w.wait === p.no; if (w.cut) { mine = []; keep = false; } if (half && mine.length && w.acts.length === 1) mine = mine.map(({ side, stand, wall, on, stones, touch, kind, no, ...more }) => (stand ? { no, stand } : more.still ? { no, still: true } : { no, side, wall, on, stones, touch, kind, ...more, away: false }));
  if (w.holes && half && w.flip === undefined) w.flip = rnd() < 0.5; if (w.flip) mine = mine.map((a) => (a.empty ? { ...a, empty: a.empty.map((c) => 9 - c) } : a)); const all = half ? (w.acts.length > 1 || w.holes ? [] : w.cut ? [] : w.always(p.no)) : w.always(p.no);
  const late = mine.some((a) => a.after && !w.downs.includes(a.after)), out = !w.cut && g.box && !g.swapped && !mine.length && w.wait !== g.box.no && w.all.some((a) => !w.done.has(a) && a.no === g.box.no && (!a.after || w.downs.includes(a.after)));
  if (g.rules.box && !g.swapped && (keep || late || mine.some((a) => a.box) || out)) { g.key('KeyC'); return; }
  const own = g.wall.own, ok = (cs) => mine.every((a) => right(a, cs, g.board, own, p.k)) && all.every((a) => right(a, cs, g.board, own, p.k)); place(g, best(g.board, p.k, ok, rnd, clumsy) || best(g.board, p.k, () => true, rnd) || { r: 0, x: p.x });
}
/** One whole visit on the real board; the second reader goes along and must agree with the game about every order. Gives back the result. */
function visit(name, rnd, o, each = null) {
  const g = deepGame(rnd, o), hand = typeof name === 'function' ? name : HANDS[name]; let guard = 0; 
  while (!g.over && guard++ < 3000) {
    if (g.order && !g.order.reader) { const q = g.order.q, r = new Reader(q.text, { win: [{ ...g.piece }, ...g.queue].slice(0, S.WIN), box: g.box, b: g.board, cat: g.cat ? g.cat.x : -1 }), w = g.order.watch, old = w.tell.bind(w); g.order.reader = r; w.tell = (ev) => { const a = r.tell(ev.type === 'hold' ? ev : { type: 'land', no: ev.no, cells: ev.v.cells, k: ev.v.k, b: ev.wall.b, own: ev.wall.own }), v = old(ev), said = !v ? '' : v.void ? 'gone' : v.ok ? 'ok' : 'bad'; if (!(said === 'bad' && /I waited/.test(v.line))) assert.equal(said, a, `${q.text} ${JSON.stringify(ev.v || ev)} ${v && v.line}`); return v; }; }
    if (each) each(g); if (g.over) break; if (!hand) { g.update(0.5, new Set()); continue; }
    if (g.lifting > 0) { g.update(g.lifting + 0.01); continue; } if ((g.scene || g.scenes.length) && !g.shown) { g.update(0.7); continue; } if (g.shown) { g.update(9); continue; } if (g.calm > 0) { g.update(g.calm + 0.001); continue; }
    if (g.phase === 'gap') { g.key('Digit' + (1 + (name === 'reader' ? g.gap.a : Math.floor(rnd() * 3)))); continue; } if (g.phase === 'choose') { g.key('Digit1'); continue; } hand(g, rnd);
  }
  assert.ok(g.over, 'the visit ends'); g.update(4); return Object.assign(g.done(), { g });
}
const LV = process.env.LV ? process.env.LV.split(',').map(Number) : [1, 2, 3, 4, 5, 6];
const VISITS = +process.env.VISITS || 80, CARDS = JSON.parse(fs.readFileSync(new URL('../data/learning/g6_u04.json', import.meta.url), 'utf8')).vocabulary.map((v) => ({ id: 'g6_u04:' + v.word, word: v.word, vi: v.vi }));

test('blocks: the rows of the levels, the helper and what Max says', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 6); assert.equal(S.RULES.length, 7); assert.ok(S.HELPER.en && S.HELPER.vi); for (const s of [...S.CHEER, ...S.FREE, ...S.CRANE, S.FULL, S.HELPED, S.LOST, S.ASK, S.CHOOSE, S.HELPER.en, ...[1, 2, 3, 4, 5, 6].map(S.LAST)]) goodLine(s);
  S.LEVELS.forEach((r, i) => { assert.ok(r.goal.includes(`${S.NEED} trên ${S.ROUNDS}`) && r.goal.includes(`${S.RULES[i + 1].rows} hàng`) || (S.RULES[i + 1].ruin && r.goal.includes('rương'))); });
});
test('blocks: the big order of the first visit in grade 6 is two or three short sentences; the one with three pieces waits for level 2', () => {
  assert.deepEqual(S.framesOf(1, 6, true).map((f) => f.id), ['c2', 'c5']); assert.ok(S.framesOf(2, 6, true).some((f) => f.id === 'c1')); for (let l = 1; l <= 6; l++) for (const grade of BAND) assert.ok(S.framesOf(l, grade, true).length > 0, `level ${l} grade ${grade}`);
  const rnd = prng(5); let big = 0; for (let k = 0; k < 300; k++) { const bag = [0, 1, 2, 3, 4, 5, 6].map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), e = { win: bag.slice(0, 5).map((x, i) => ({ k: x, no: i + 1 })), box: null, b: Array(W * H).fill(0), own: Array(W * H).fill(0) }, q = S.makeOrder({ ids: S.planOf(1, 6, (l, n) => l.slice(0, n))[4].ids, e, grade: 6, rnd }); if (!/^c[25]$/.test(q.id)) continue; big += 1; for (const s of q.text.split('. ')) assert.ok(s.split(' ').length <= 11, q.text); }
  assert.ok(big > 200, 'nearly every first visit ends with the big order: ' + big);
});
test('blocks: a stone cracks in the first full row and stays, the bricks above come down around it, the second full row breaks it', () => {
  const w = S.newWall(), set = (y, s) => [...s].forEach((ch, x) => { w.b[y * W + x] = ch === '.' ? 0 : +ch; w.own[y * W + x] = ch === '.' ? 0 : 50; }), line = (y) => w.b.slice(y * W, y * W + W).map((v) => v || '.').join('');
  set(18, '1.......22'); set(19, '18111111..'); const r = S.settle(w, { k: 1, r: 0, x: 8, y: 18, no: 7, stone: -1 }); assert.deepEqual([r.rows, r.cracked, r.broken], [1, 1, 0]); assert.equal(line(19), '19......22'); assert.equal(line(18), '.'.repeat(10)); assert.equal(w.own[19 * W + 8], 7); assert.equal(r.full.filter((v) => v === 8).length, 1); assert.equal(r.burst.length, 9);
  set(19, '1911111...'); const q = S.settle(w, { k: 0, r: 1, x: 5, y: 16, no: 8, stone: 0 }); assert.equal(q.rows, 0); set(19, '1911111133'); w.b[19 * W + 7] = 0; const z = S.settle(w, { k: 0, r: 1, x: 5, y: 16, no: 9, stone: -1 }); assert.deepEqual([z.rows, z.broken], [1, 1]); assert.ok(!w.b.includes(9)); assert.ok(z.fell.every((v) => v >= 0 && v <= 4));
  // an ordinary wall behaves as the old game
  const rnd = prng(4); for (let i = 0; i < 200; i++) { const a = S.newWall(); a.b = a.b.map((_, k) => (k > 150 && rnd() < 0.93 ? 1 + Math.floor(rnd() * 7) : 0)); const old = [...a.b], k = Math.floor(rnd() * 7), all = S.places(a, k, 5); if (!all.length) continue; const p = all[Math.floor(rnd() * all.length)].p; assert.equal(S.settle(a, p).rows, BL.lock(old, p)); assert.deepEqual(a.b, old); }
  const l = S.newWall(); l.b[5] = 1; l.b[99] = 2; l.b[100] = 3; assert.equal(S.lift(l), 2); assert.equal(l.b.filter(Boolean).length, 1); assert.deepEqual([0, 1, 2].map(() => S.bagOf(1, 0.4, rnd).map((p) => p.k).sort().join('')), ['0123456', '0123456', '0123456']);
});

for (const level of LV) test(`blocks level ${level}: every order is true of the pieces that come, clear, good English and explained when it goes wrong`, () => {
  const seen = new Map(), texts = new Set();
  for (const grade of BAND) for (let i = 0; i < (level > 3 ? 110 : 60); i++) {
    const rnd = prng(level * 1000 + grade * 100 + i), hand = i % 3 ? 'blind' : 'random';
    visit((g, r) => (i % 2 && g.order && r() < 0.6 ? HANDS.reader(g, r) : HANDS[hand](g, r)), rnd, { level, grade }, (g) => {
      if (g.order && !g.order.checked) { g.order.checked = true; const q = g.order.q; seen.set(q.id, (seen.get(q.id) || 0) + 1); texts.add(q.text); goodLine(q.text, 104); assert.ok(q.text.split(' ').length <= 26, q.text); for (const s of [...q.hints, ...q.musts.map((m) => m.mark), ...q.musts.map((m) => m.mark2 || m.mark), ...(q.keep ? [q.keep.mark] : [])]) assert.ok(q.text.toLowerCase().includes(s.toLowerCase()), `"${s}" is not in: ${q.text}`); }
      if (g.shown && !g.shown.checked && !g.shown.gap) { g.shown.checked = true; goodLine(g.shown.line.replace(/I said: ".*"\.$/, 'I said it.'), 90); assert.ok(g.shown.line.length < 116, g.shown.line); if (!g.shown.ok && !g.shown.again) assert.ok(g.shown.mark && g.shown.q.text.includes(g.shown.mark) && g.shown.line.includes(g.shown.mark), g.shown.line); const place = /^That piece is (on the left|on the right)\./.exec(g.shown.line); if (place && g.shown.mark.includes(place[1])) assert.match(g.shown.mark, /don't|nothing|neither/i, 'the answer contradicts itself: ' + g.shown.line); }
    });
  }
  const want = new Set(BAND.flatMap((g) => [...S.framesOf(level, g), ...S.framesOf(level, g, true)].map((f) => f.id))); for (const id of want) if ((level > 1 || id !== 'a1') && id !== 'm0') assert.ok(seen.get(id) > 0, `${id} never came`); assert.ok(texts.size > 100, String(texts.size));
  for (const g of BAND) assert.ok(S.framesOf(level, g).length >= 5 && S.framesOf(level, g, true).length >= 2, 'enough ways');
});

for (const level of LV) test(`blocks level ${level}: guessing, standing still and good building without reading do not win, reading does (${VISITS} visits each)`, () => {
  const per = {}, rates = bots((name, rnd) => { const r = visit(name, rnd, { grade: rnd() < 0.5 ? 6 : 8, level, cards: rnd() < 0.3 ? CARDS : [] }, name === 'blind' || name === 'half' ? (g) => { if (g.shown && !g.shown.noted && !g.shown.gap && !g.shown.again) { g.shown.noted = true; const k = `${name} ${g.shown.q.id}`, v = per[k] || (per[k] = [0, 0]); v[0] += g.shown.ok ? 1 : 0; v[1] += 1; } } : null); return r; }, VISITS);
  if (process.env.VISITS) console.log(level, JSON.stringify(rates), Object.entries(per).map(([k, [a, b]]) => `${k} ${(a / b * 100).toFixed(0)}%`).join(', '));
  if (level > 3) { const b = Object.entries(per).filter(([k]) => k.startsWith('blind')).map((x) => x[1]), sum = (i) => b.reduce((n, v) => n + v[i], 0); assert.ok(sum(0) / sum(1) <= 0.2, `a good builder who reads nothing does ${sum(0)} of ${sum(1)} orders`); }
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.06], half: [0, 0.36], reader: [0.93, 1] } : {}), []);
});

// ---------------------------------------------------------------- whole visits in real time
const opts = (level, more = {}) => ({ grade: level === 2 ? 8 : 6, level, first: true, cards: CARDS, ...more });
const make = (rnd, o) => { const g = deepGame(rnd, o); return withLevel(g, 'blocks', { level: o.level, rows: S.LEVELS, st: {}, helper: !!o.helper, first: !!o.first }); };
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], padOf = (code) => mid(PADS.find((b) => b.code === code));
/** A child in real time: reads (0.35 s a word), thinks, then one key or one touch after the other. by: 'keys' | 'finger'. bad: how often an order is not followed. */
function child(g, rnd, by, { bad = 0, look = () => {}, limit = 900, clumsy = 0, key = 0.2, think = 1, more = 1.8, read = 0.35 } = {}) {
  let t = 0, plan = [], wait = 0.6, last = null, saw = null; const touch = (x, y) => { g.down(x, y); g.up(x, y); g.click(x, y); };
  const press = (code) => { if (by === 'keys') { g.key(code); return; } if (code === 'KeyC') touch(...mid(BOX)); else if (code === 'ArrowUp' && rnd() < 0.5) touch(WELL.x + 60, WELL.y + 200); else touch(...padOf(code)); };
  const pick = (i, list) => { if (by === 'keys') g.key('Digit' + (i + 1)); else touch(...mid(list[i])); };
  while (!g.over && t < limit) {
    g.update(0.05, new Set()); t += 0.05; if (Math.round(t * 20) % 12 === 0) look(g, t); if ((wait -= 0.05) > 1e-9) continue; wait = key;
    if (g.shown || g.lifting > 0 || g.calm > 0 || g.scene || g.scenes.length) { plan = []; continue; }
    if (g.phase === 'gap') { if (saw !== g.gap) { saw = g.gap; wait = 4; continue; } pick(rnd() < 0.8 ? g.gap.a : 0, ANSWERS); continue; } if (g.phase === 'choose') { if (saw !== g.choice) { saw = g.choice; wait = 1.5; continue; } pick(1, CHOICES); wait = 1; continue; }
    if (g.order && !g.order.reader) { const q = g.order.q; g.order.reader = new Reader(q.text, { win: [{ ...g.piece }, ...g.queue].slice(0, S.WIN), box: g.box, b: g.board, cat: g.cat ? g.cat.x : -1 }); const r = g.order.reader, w = g.order.watch, old = w.tell.bind(w); w.tell = (ev) => { r.tell(ev.type === 'hold' ? ev : { type: 'land', no: ev.no, cells: ev.v.cells, k: ev.v.k, b: ev.wall.b, own: ev.wall.own }); return old(ev); }; g.order.skip = rnd() < bad; wait = q.text.split(' ').length * read; plan = []; continue; }
    if (last !== `${g.piece.no}|${g.swapped}`) { last = `${g.piece.no}|${g.swapped}`; plan = []; const ghost = { ...g, key: (c) => { plan.push(c); if (c === 'ArrowUp' || c === 'ArrowLeft' || c === 'ArrowRight') { const d = c === 'ArrowUp' ? [0, 0, 1] : [c === 'ArrowLeft' ? -1 : 1, 0, 0]; ghost.piece = BL.shift(g.board, ghost.piece, ...d); } } }; if (g.order && g.order.skip) ghost.order = null; follow(ghost, rnd, false, clumsy); wait = think + rnd() * more; continue; }
    if (plan.length) press(plan.shift()); else press('Space');
  }
  return t;
}
for (const level of LV) for (const by of ['keys', 'finger']) test(`blocks level ${level}: whole first visits with ${by}, every picture drawn, a good length`, () => {
  let longest = 0, shortest = 999, won = 0; const seen = { shown: 0, wrong: 0, gap: 0, choose: 0, extra: 0, trial: 0, crane: 0 };
  for (let i = 0; i < 6; i++) {
    const rnd = prng(level * 77 + i + (by === 'keys' ? 0 : 500)), g = make(rnd, opts(level, { theme: i === 5 ? 'ruins' : '' })); frame(g, 0.1); assert.ok(g.card && g.card.open); g.update(0.05, new Set()); g.key('ArrowLeft'); assert.ok(g.card.open, 'an arrow does not close the idea card'); run(g, 0.6); if (by === 'keys') g.key('Enter'); else g.click(280, 300); if (g.card.open) g.key('Enter'); assert.ok(!g.card.open);
    const t = child(g, rnd, by, { bad: i % 2 ? 0.35 : 0, look: (x, at) => { frame(x, at); if (x.shown) { seen.shown += 1; if (!x.shown.ok) seen.wrong += 1; } if (x.phase === 'gap') seen.gap += 1; if (x.phase === 'choose') seen.choose += 1; if (x.lifting > 0) seen.crane += 1; if (x.order) { seen.extra += x.order.step.extra ? 1 : 0; seen.trial += x.order.step.trial ? 1 : 0; } } }); assert.ok(g.over, 'ends'); assert.equal(g.done(), null, 'the end is shown first');
    for (let k = 0; k < 8; k++) { g.update(0.4); frame(g, t + k); } const r = g.done(); assert.ok(r); if (i % 2 === 0) { won += r.goal ? 1 : 0; if (level < 4) assert.ok(r.goal, `${r.right} right, ${r.score}`); } longest = Math.max(longest, t); shortest = Math.min(shortest, t);
    assert.equal(r.id, 'blocks'); assert.equal(r.level, level); assert.equal(r.study, 'reading'); assert.equal(r.asked, 5); assert.ok(r.pts >= r.score && r.seen.length > 0 && r.miss.every((x) => r.seen.includes(x)) && Array.isArray(r.words)); assert.ok(!r.words.some((w) => g.known.includes(w.id)));
    const p = { mini: {} }, f = finish(p, 'blocks', 6, level, r); assert.ok(f); if (r.goal) assert.equal(lvOf(p, 'blocks', 6).top, Math.min(6, level + 1));
  }
  assert.ok(won > 1, `${won} of 3 careful visits reach the goal`);
  for (const k of ['shown', 'wrong', 'gap', 'choose', 'extra', 'trial']) assert.ok(seen[k] > 0, 'never seen: ' + k); if (process.env.VISITS) console.log(level, by, Math.round(shortest), Math.round(longest), JSON.stringify(seen)); assert.ok(longest < 480 && shortest > 100, `${shortest} – ${longest} s`);
});
for (const level of LV) test(`blocks level ${level}: a careful child who is no expert (1 s to think, a key every 0.25 s, not always the best place) reaches the goal`, () => {
  const N = process.env.VISITS ? Math.min(400, VISITS) : 24, sum = { goal: 0, clean: 0, skill: 0, cranes: 0, helped: 0, rows: 0, opened: 0 }, times = [], late = []; for (let i = 0; i < N; i++) { const rnd = prng(level * 9000 + i), g = deepGame(rnd, { grade: i % 2 ? 6 : 8, level, cards: CARDS }), t = child(g, rnd, 'keys', { clumsy: 4, key: 0.25, think: 1, more: 0.8, read: 0.45 }); g.update(4); const r = g.done(); for (const k of ['goal', 'clean', 'skill']) sum[k] += r[k] ? 1 / N : 0; sum.cranes += g.cranes / N; sum.helped += g.helped ? 1 / N : 0; sum.rows += g.rows / N; sum.opened += g.early ? 1 / N : 0; times.push(t); late.push(g.rows); }
  times.sort((a, b) => a - b); late.sort((a, b) => a - b); if (process.env.VISITS) console.log(level, 'average child', JSON.stringify(sum), 'seconds', [0, 0.1, 0.5, 0.9, 0.999].map((q) => Math.round(times[Math.floor(q * N)])).join(' '), 'rows', [0.1, 0.5, 0.9].map((q) => late[Math.floor(q * N)]).join(' ')); assert.ok(sum.goal >= 0.85, JSON.stringify(sum)); assert.ok(times[Math.floor(N / 2)] > (level > 3 ? 150 : 110) && times[N - 1] < 480, `${times[0]} - ${times[N - 1]} s`);
});
test('blocks levels 4-6: the old wall, the ground that comes up, the cellar, the gold', () => {
  const rnd = prng(8); for (let i = 0; i < 40; i++) {
    const w = S.newWall(), n = S.ruin(w, rnd), c = S.chestAt(w), row = (y) => w.b.slice(y * W, y * W + W); assert.equal(n, S.RULES[4].rows); assert.equal(S.oldRows(w), n); assert.ok(c >= 0 && c !== 4, 'the chest is wholly in one half'); assert.equal(w.b.filter((v) => v === S.CHEST).length, 2); for (let y = H - n; y < H; y++) assert.ok(row(y).includes(0), 'a gap in every old row');
    for (let k = n; k > 0; k--) { assert.ok(S.hammer(w)); assert.equal(S.oldRows(w), k - 1); assert.equal(S.chestAt(w) < 0, k === 1); } assert.equal(S.hammer(w), null);
  }
  const w = S.newWall(); for (const x of [3, 4, 5]) for (const y of [18, 19]) { w.b[y * W + x] = 2; w.own[y * W + x] = 7; } const free = { b: [...w.b], own: [...w.own] }, shut = { b: [...w.b], own: [...w.own] };
  assert.equal(S.rise(free, [4], true).length, 2); assert.equal(S.topOf(free, 4), H, 'dug out down to the bottom'); assert.equal(S.topOf(free, 3), 16); assert.equal(S.rise(shut, [4], false).length, 0); assert.equal(S.topOf(shut, 4), 16); assert.equal(shut.b[19 * W + 4], 0, 'the hole is under the bricks'); assert.equal(free.b.length, W * H); assert.equal(free.own.length, W * H);
  const long = { ...S.pieceAt({ k: 0, no: 99, stone: -1 }), r: 1 }; long.x = 4 - (Math.min(...BL.cells({ ...long, x: 0 }).map((q) => q[0]))); assert.equal(S.settle(free, BL.drop(free.b, long)).rows, 2, 'the long piece in the free hole fills the new rows at once');
  const three = S.newWall(); three.b.fill(3, 18 * W); three.own.fill(4, 18 * W); three.b[18 * W + 4] = 0; three.b[17 * W + 1] = 5; S.rise(three, [4], true, 3); assert.equal(S.topOf(three, 4), H); assert.equal(S.topOf(three, 1), 15, 'three rows of earth, but the wall goes up by two only'); const l2 = { ...long }; assert.equal(S.settle(three, BL.drop(three.b, l2)).rows, 4, 'the long piece fills four rows');
  const low = S.newWall(); for (let x = 0; x < W; x++) low.b[(H - 1 - x % 4) * W + x] = 3; const gone = S.sink(low); assert.equal(gone.length, S.SINK * W); assert.equal(low.b.length, W * H); assert.equal(low.b.filter(Boolean).length, 2);
  const g = S.newWall(), gold = S.pieceAt({ k: 2, no: 5, stone: -1, gold: true, gift: true }); assert.deepEqual(S.extras(gold), { gold: true, gift: true }); assert.equal(S.settle(g, BL.drop(g.b, gold)).rows, 2, 'gold fills every row it touches'); assert.equal(g.b.filter(Boolean).length, 0);
});
test('blocks level 5: a child who reads really gains; the same child who keeps no column free has fewer rows for the same bricks and needs the crane more often', () => {
  const sum = (bad) => { const o = { rows: 0, pieces: 0, cranes: 0, open: 0, all: 0 }; for (let i = 0; i < 24; i++) { const rnd = prng(700 + i), g = deepGame(rnd, { grade: i % 2 ? 6 : 8, level: 5, cards: CARDS }); let was = null, at = [0, 0], no = null, n = 0; child(g, rnd, 'keys', { clumsy: 3, bad, look: (x) => { if (x.scene && x.scene !== was && x.scene.kind === 'rise') { was = x.scene; o.all += 1; o.open += x.scene.open ? 1 : 0; } if (x.piece && x.piece.no !== no) { no = x.piece.no; n += 1; } if (x.n < 5) at = [x.rows, n]; } }); o.rows += at[0]; o.pieces += at[1]; o.cranes += g.cranes; } return o; };
  const reads = sum(0), not = sum(1); assert.ok(reads.open / reads.all > 0.9, JSON.stringify(reads)); assert.ok(not.open / not.all < 0.4, JSON.stringify(not)); assert.ok(reads.rows / reads.pieces > 1.2 * not.rows / not.pieces && reads.rows > not.rows, JSON.stringify([reads, not])); assert.ok(reads.cranes < not.cranes, JSON.stringify([reads, not]));
});
test('blocks levels 4-6: keys pressed while something happens are kept in their order, a drop is not; the cat, the mole and the cellar come in every visit', () => {
  const g = deepGame(prng(3), { grade: 6, level: 6 }); g.update(0.05); g.scenes.push({ kind: 'gold', dur: 1, line: S.GOLDEN, t: 0 }); g.update(0.05); assert.ok(g.scene); const x = g.piece.x, r = g.piece.r, no = g.piece.no; for (const k of ['ArrowRight', 'ArrowUp', 'ArrowRight', 'Space', 'ArrowRight']) g.key(k); assert.equal(g.piece.x, x, 'nothing moves now'); for (let i = 0; i < 24; i++) g.update(0.05); assert.equal(g.scene, null); assert.equal(g.piece.no, no); assert.deepEqual([g.piece.r - r, g.piece.x - x], [1, 3]);
  for (const [level, kinds] of [[4, ['cat', 'hammer']], [5, ['mole', 'rise']], [6, ['gold', 'sink']]]) for (const grade of BAND) for (let i = 0; i < 6; i++) { const met = new Set(); visit('reader', prng(level * 31 + i), { grade, level }, (q) => { if (q.scene) met.add(q.scene.kind); for (const z of q.scenes) met.add(z.kind); if (q.golden) met.add('gold'); if (q.sunk) met.add('sink'); if (q.mole) met.add('mole'); }); for (const k of kinds) assert.ok(met.has(k), `level ${level}, grade ${grade}: no ${k}`); }
});
test('blocks levels 5 and 6: the present for the last order can still be used before the building is ready; without the goal the visit ends at once', () => {
  let long = 0, gold = 0; for (const level of [5, 6]) for (let i = 0; i < 14; i++) {
    let last = null; const r = visit('reader', prng(i * 31 + level), { level, grade: i % 2 ? 6 : 8 }, (g) => { if (g.wrap && !g.over && !g.scene && !g.scenes.length && (g.piece.gold || g.piece.gift)) { last = { no: g.piece.no, gold: g.piece.gold, note: g.note }; } }); assert.ok(!r.g.piece.gift && !r.g.piece.gold, 'nobody takes the present away');
    if (last) { assert.ok(r.g.landed); if (last.gold) gold += 1; else long += 1; if (S.TREAT.includes(last.note)) goodLine(last.note); }
  }
  assert.ok(gold > 5 && long > 5, `${gold} gold, ${long} long`); for (const s of S.TREAT) goodLine(s);
});
test('blocks: a save from the time of three levels opens the fourth one and keeps its stars', () => {
  const p = { mini: { lv: { blocks: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [900, 800, 700] } } } }, st = lvOf(p, 'blocks', 6); assert.equal(st.stars[0], 3); assert.equal(st.stars[2], 1); assert.equal(st.stars[5] || 0, 0); assert.equal(st.top, 4, 'level 3 was won, so level 4 is open');
  const q = { mini: { lv: { blocks: { top: 3, stars: [3, 2, 0], got: [7, 3, 0], pts: [900, 800, 0] } } } }; assert.equal(lvOf(q, 'blocks', 6).top, 3);
});
test('blocks: the promises to the browser tests and the old records: arrows at once, Space leaves four bricks, over from outside', () => {
  const g = deepGame(prng(1), { level: 1, grade: 6, cards: CARDS }); assert.equal(g.board.filter(Boolean).length, 0); g.update(0.016, new Set());
  let was = JSON.stringify(g.piece); g.key('ArrowLeft'); assert.notEqual(JSON.stringify(g.piece), was); was = JSON.stringify(g.piece); g.key('ArrowUp'); if (g.piece.k !== 1) assert.notEqual(JSON.stringify(g.piece), was);
  g.key('Space'); assert.equal(g.board.filter(Boolean).length, 4); assert.ok(g.score >= 7); g.over = true; const r = g.done(); assert.ok(r && r.score >= 7 && r.goal === false, JSON.stringify(r)); frame(g, 3);
  const c = make(prng(2), opts(1)); c.over = true; assert.ok(c.done(), 'also under the idea card'); const draw = deepGame(prng(3), { level: 3 }); frame(draw, 0); assert.ok(draw.tap && draw.directTouch);
});
test('blocks: the pieces wait while a new order is read, a held key goes on, a press just after an answer does nothing, the order can be heard again', () => {
  const g = deepGame(prng(8), { level: 1, grade: 6 }); while (!g.order) { if (g.calm > 0) g.update(g.calm + 0.01); g.key('Space'); } const text = g.order.q.text, y = g.piece.y, x = g.piece.x; assert.equal(lastSaid(), clean(text)); assert.ok(g.quiet > 3); g.key('ArrowLeft'); assert.equal(g.piece.x, x, 'half a second of rest'); run(g, 2.5); assert.equal(g.piece.y, y, 'it hangs'); g.update(0.05, new Set(['ArrowDown'])); assert.equal(g.piece.y, y, 'a key still held from before is not a choice');
  g.key('ArrowLeft'); assert.equal(g.piece.x, x - 1); assert.ok(g.quiet <= 0); for (let i = 0; i < 12; i++) g.update(0.05, new Set(['ArrowLeft'])); assert.ok(g.piece.x < x - 3, 'the held arrow goes on'); g.hear(); assert.equal(lastSaid(), clean(text)); run(g, 1); assert.ok(g.piece.y > y, 'now it falls');
  const at = g.piece.no; for (let i = 0; i < 400 && g.piece.no === at; i++) g.update(0.05, new Set()); assert.notEqual(g.piece.no, at, 'it lands by itself');
});
test('blocks: a finger drags the piece, a touch turns it, a pull down drops it, two pads of 44 or more', () => {
  const g = deepGame(prng(5), { level: 2, grade: 6 }); g.update(0.02, new Set()); const x = g.piece.x, r = g.piece.r, X = WELL.x + 110, Y = WELL.y + 150; g.down(X, Y); g.drag(X + 47, Y + 3); g.up(X + 47, Y + 3); g.click(X + 47, Y + 3); assert.equal(g.piece.x, x + 2); assert.equal(g.piece.r, r); g.down(X, Y); g.up(X, Y); g.click(X, Y); if (g.piece.k !== 1) assert.notEqual(g.piece.r, r);
  g.click(...padOf('ArrowLeft')); assert.equal(g.piece.x, x + 1, 'a click alone is enough'); const no = g.piece.no; g.down(X, Y); g.drag(X + 4, Y + 40); g.drag(X + 6, Y + 90); g.up(X + 6, Y + 90); g.click(X + 6, Y + 90); assert.notEqual(g.piece.no, no); assert.equal(g.board.filter(Boolean).length, 4);
  const k = g.piece.no; g.click(...mid(BOX)); assert.equal(g.box.no, k); const now = g.piece.no; g.key('KeyC'); assert.equal(g.piece.no, now, 'one time for each piece'); g.key('Space'); g.key('KeyC'); assert.equal(g.piece.no, k); for (const b of [...PADS, ...ANSWERS, ...CHOICES, BOX]) assert.ok(b.w >= 44 && b.h >= 44);
  g.down(...padOf('ArrowRight')); const s = g.piece.x; for (let i = 0; i < 10; i++) g.update(0.05, new Set()); assert.ok(g.piece.x > s, 'a pad goes on while it is held'); g.up(...padOf('ArrowRight')); g.click(...padOf('ArrowRight'));
  const one = deepGame(prng(5), { level: 1 }); one.click(...mid(BOX)); one.key('KeyC'); assert.equal(one.box, null, 'no box on level 1');
});
test('blocks: a child who reads well but builds badly still finishes the building', () => {
  let goals = 0; for (let i = 0; i < 36; i++) { const r = visit((g, rnd) => follow(g, rnd, false, 9), prng(i * 7 + 1), { level: 1 + i % 3, grade: i % 2 ? 6 : 8 }); goals += r.goal; if (r.g.helped) assert.ok(r.goal && !r.skill && r.g.cranes === 2); } assert.ok(goals >= 33, String(goals));
});
test('blocks: the crane helps twice and then the visit ends; helper, guest, no words, both hosts; leaving at any moment', () => {
  const g = deepGame(prng(9), { level: 1, grade: 6 }); let n = 0; while (!g.over && n++ < 900) { if (g.shown || g.lifting > 0 || g.calm > 0) { g.update(0.5); frame(g, n / 3); continue; } g.key('Space'); if (g.lifting > 0) assert.ok(g.board.filter(Boolean).length < 120); } assert.equal(g.cranes, 2); assert.ok(g.tired); g.update(4); frame(g, 400); const r = g.done(); assert.equal(r.goal, false); assert.equal(r.skill, false);
  for (const o of [{ helper: true }, { guest: true }, { cards: [] }, { theme: 'ruins' }]) for (const level of [1, 2, 3]) { const x = deepGame(prng(level), { level, ...o }), stop = 100 + level * 37; let i = 0; while (!x.over && i++ < stop) { if (x.phase !== 'play') { x.update(1); continue; } if (x.shown || x.lifting > 0 || x.calm > 0) { x.update(1); continue; } HANDS.blind(x, prng(i)); if (i % 5 === 0) frame(x, i); } if (x.over) x.update(4); x.over = true; assert.ok(x.done()); assert.equal(x.hostName, o.theme ? 'Tobias' : 'Max'); }
});
