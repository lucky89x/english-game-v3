// The Card Vault, levels 1-5 (src/core/deep/vault.js, src/ui/deep/vault.js). VISITS=2000 for the long run of the players, GRADES=6 LV=1 for a part of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../src/core/deep/vault.js';
import { explain } from '../src/core/explain.js';
import { finish, lvOf, botFaults } from '../src/core/levels.js';
import { levelMap, withLevel } from '../src/ui/levels.js';
import { deepGame, MAP } from '../src/ui/deep/vault.js';
import { AT } from '../src/ui/deep/vault_art.js';
import { prng, goodLevels, goodLine, frame, run } from './deep_help.mjs';

const LV = [1, 2, 3, 4, 5], OLD = [1, 2, 3], dice = (n) => prng(n);

// ---------------------------------------------------------------- a second reader: from the English alone to what the card does
const NUM = { one: 1, a: 1, another: 1, two: 2, three: 3 }, neg = (c) => ({ ...c, no: !c.no }), has = (c, s) => { let v; if (c.kind === 'heart') v = c.max !== undefined ? s.h <= c.max : s.h >= c.min; else v = s[{ key: 'k', shield: 's', lamp: 'l' }[c.kind]] > 0; return c.no ? !v : v; };
/** The condition in a piece of a sentence. last: the condition before it ("if not", "after that"), topic: what "one" and "none" stand for. */
function condition(low, last, topic) {
  let m; if (/^(if not|otherwise|after that|from then on|before that|until then)$/.test(low)) return neg(last); if (/^(without one|if you have none)$/.test(low)) return { kind: topic, no: true }; if (/^(with one|(if|once) you (already )?have one|if you have any)$/.test(low)) return { kind: topic };
  if ((m = low.match(/(only one|one or two|two or more|three or more|at least three|more than two|fewer than three|no more than two) hearts?|if you have only one$|^only one heart$|^two or more$|you have (?:three or more|more than two)$/))) { const w = m[1] || (low.match(/two or more|three or more|more than two/) || ['only one'])[0], c = { 'only one': { max: 1 }, 'one or two': { max: 2 }, 'two or more': { min: 2 }, 'three or more': { min: 3 }, 'at least three': { min: 3 }, 'more than two': { min: 3 }, 'fewer than three': { max: 2 }, 'no more than two': { max: 2 } }[w]; const q = { kind: 'heart', ...c }; return /unless/.test(low) ? neg(q) : q; }
  m = low.match(/(key|shield|lamp)/); assert.ok(m, `a condition without a thing: ${low}`); let c = { kind: m[1] }; if (/\bno (key|shield|lamp)|without|don't/.test(low)) c = neg(c); if (/unless|until|before/.test(low)) c = neg(c); return c;
}
const COND = /\b(if not|otherwise|after that|from then on|before that|until then|without one|with one|if you have none|if you (?:already )?have one|if you have any|only one heart|two or more(?=$)|(?:only )?(?:if|unless|as long as|until|before|once|after) you (?:don't |already )?(?:have|get) (?:only |at least |no more than |more than |fewer than )?(?:a key|a shield|a lamp|no key|no shield|no lamp|one or two hearts?|one heart|one|two or more hearts|three or more hearts|three hearts|two hearts)|(?:with|without) (?:a|no) (?:key|shield|lamp)|(?:if|as long as) you have (?:three or more|more than two)(?! hearts))\b/g;
/** What one clause does. one: the thing that "one" stands for, many: the thing that a number without a name stands for. */
function action(low, out, s, one, many) {
  let m; const stay = /except one|leaves one|one shield (stays|can stay)/.test(low) ? 1 : 0;
  if (/as many hearts|for every shield/.test(low)) { out.h += s.s; return; }
  if ((/\ball\b|every/.test(low) && !/that is all/.test(low)) || /(?<!of )your shields$|your hearts$|only one shield can/.test(low)) { if (/heart/.test(low)) out.h -= s.h - stay; else out.s -= Math.max(0, s.s - stay); return; } if (stay) { out[/for you/.test(low) ? 'h' : 's'] += /for you/.test(low) || s.s ? 1 : 0; return; }
  if (/does nothing|get nothing|find nothing|lose nothing|goes home|empty/.test(low)) { Object.assign(out, { h: 0, s: 0, l: 0, k: 0, w: 0 }); return; }
  const gain = /\b(get|find|gives?|brings?|leaves|another|more after|key for you)\b/.test(low), loss = /\b(lose|costs?|takes?|breaks?|burns?|wants)\b/.test(low); if (!gain && !loss) return;
  m = low.match(/\b(one|two|three|a|your) (more )?(piece|(?:of your )?(?:key|shield|lamp|heart))/); let what = m && m[3].replace('of your ', ''), n = m && NUM[m[1]] ? NUM[m[1]] : 1; if (!m) { const x = low.match(/\b(one|two|three)\b/); if (x) { n = NUM[x[1]]; what = n === 1 ? one : many; } else if (/\b(it|lamp|key)\b/.test(low)) what = /lamp/.test(low) ? 'lamp' : one; else return; }
  if (what === 'piece') { out.w += n; return; } const k = { key: 'k', shield: 's', lamp: 'l', heart: 'h' }[what]; if (loss) out[k] -= k === 'h' ? n : Math.min(n, s[k]); else out[k] += n;
}
/** Reads a card of the table for a child in state s: { may, h, s, l, k, w }. */
export function readCard(text, kind, s) {
  const out = { may: true, h: 0, s: 0, l: 0, k: 0, w: 0 }; let low = text.toLowerCase().replace(/whether or not you have a shield|even if you have a shield|with or without a shield/g, '').replace(/one shield: one heart.*$/, 'you get as many hearts as you have shields.').replace(/these two shields cost you/, 'you get two shields. you lose').replace(/this lamp costs you/, 'you get a lamp. you lose')
    .replace(/burns your shields, but one shield stays with you/, 'burns all your shields except one').replace(/ but one\b/g, ' except one').replace(/, but not if/, ' unless').replace(/, but only (if|as long as|before)/, ' $1').replace(/^the wind doesn't stop until you have a lamp: /, 'until you have a lamp, ').replace(/the ghost doesn't wake up/, 'the ghost sleeps').replace(/it is too dark in here|it is dark in here/, 'dark');
  let topic = ['bat', 'thief', 'doctor', 'dragon'].includes(kind) ? 'shield' : kind, last = null; const many = kind === 'shield' ? 'shield' : 'heart';
  const give = low.match(/give (?:him|the thief|the dragon|it) (your lamp|one shield)/), pass = /lets? you pass|can't pass|can pass/.test(low), take = low.match(/(may not|may|can't) (take|drink|see)/);
  if (pass || take) {
    const no = pass ? /doesn't let|won't let|can't pass/.test(low) : take[1] !== 'may', first = low.split('. ')[0]; if (give) out.may = s[/lamp/.test(give[1]) ? 'l' : 's'] > 0;
    else { const c = condition(first.match(COND)[0].replace(/^only (?=if)/, ''), null, topic); out.may = no ? !has(c, s) : has(c, s); }
    if (!out.may) return out; if (give) out[/lamp/.test(give[1]) ? 'l' : 's'] -= 1; const rest = low.split('. ').slice(1).join('. ') || (/gives you/.test(first) ? first.split(', but')[0] : ''); if (/(two|three) (more|hearts)/.test(rest)) out.h += NUM[rest.match(/(two|three)/)[1]]; else if (/two shields/.test(first)) out.s += 2; else if (/this key/.test(first)) out.k += 1; else if (/this lamp/.test(first)) out.l += 1; return out;
  }
  let on = true, how = ''; for (const [, sent, end] of low.matchAll(/([^.!?;:]+)([.!?;:])/g)) {
    const conds = [...sent.matchAll(COND)].map((m) => m[0]), before = conds.length ? sent.slice(0, sent.indexOf(conds[0])) : ''; let rest = sent; for (const x of conds) rest = rest.replace(x, ' # '); let v = how === ':' || how === '?' ? on : true;
    if (conds.length) { const near = [...before.matchAll(/(key|shield|lamp)/g)].pop(), c = condition(conds[0].replace(/^only (?=if)/, ''), last, near ? near[1] : topic); last = c; if (c.kind !== 'heart') topic = c.kind; v = has(c, s); }
    const parts = rest.split(/,? but |,? and /), lead = /^[\s,]*#/.test(rest) || parts.length === 1; for (const x of parts) if (lead || !conds.length ? v : !x.includes('#') || v) action(x.replace(/[#,]/g, ' ').trim(), out, s, topic, many);
    const t = [...rest.matchAll(/(keys?|shield|lamp)/g)].pop(); if (t && !conds.length) topic = t[1].replace(/s$/, ''); on = v; how = end;
  } return out;
}
const STATES = []; for (const h of [1, 2, 3, 4]) for (const s of [0, 1, 2]) for (const l of [0, 1]) for (const k of [0, 1]) STATES.push({ h, s, l, k });
const SPECIAL = (r) => r.gold || r.keep || /_later/.test(r.id) || r.act || r.copy;
test('the vault: a reader of the English alone gets the same thing from every card in every state', () => {
  let n = 0; const bad = [];
  for (const r of V.RULE_LIST) { if (SPECIAL(r)) continue; for (const band of ['A', 'B']) for (const v of [0, 1]) for (const q of STATES) {
    n += 1; const text = V.textOf({ r: r.id, v }, band), a = readCard(text, r.kind, q), d = { piles: [[{ r: r.id, v }]], need: 3, sign: '' }, st = { ...V.begin({ piles: [[]], h: q.h }), ...q, p: [0] }, b = V.step(d, st, 0); const cap = (x) => Math.max(0, Math.min(V.MAX_H, x));
    const mine = a.may ? [cap(q.h + a.h), q.s + a.s, Math.max(0, Math.min(1, q.l + a.l)), q.k + a.k, 1 + a.w] : [q.h, q.s, q.l, q.k, 1], real = [b.h, b.s, b.l, b.k, b.cost]; if (JSON.stringify(mine) !== JSON.stringify(real) || a.may === !!b.ev.no) if (!bad.some((x) => x.includes(`"${text}"`))) bad.push(`${r.id} ${band}${v} ${JSON.stringify(q)} "${text}" read ${mine} rule ${real}`);
  } }
  assert.deepEqual(bad.slice(0, 30), [], `${bad.length} of ${n}`);
});

test('the vault: words of time, kept cards, golden cards and signs do what they say', () => {
  const S0 = { h: 3, s: 1, l: 0, k: 0 }, plain = { r: 's1_plain', v: 0 }, card = (r, v = 0) => ({ r, v }), start = (piles, o = {}) => { const d = { piles, need: 3, sign: '', h: 3, ...o }; return [d, { ...V.begin(d), ...S0 }]; };
  for (const r of V.RULE_LIST.filter((x) => SPECIAL(x) && x.lv < 4)) for (const band of ['A', 'B']) for (const v of [0, 1]) {
    const low = V.textOf({ r: r.id, v }, band).toLowerCase(), n = (re) => NUM[(low.match(re) || [])[1]];
    if (/_later/.test(r.id)) { const e = r.branches[0][1], after = n(/after you take (one|two|another) (?:more )?cards?|until you take (one) more/) || (/your next card/.test(low) ? 1 : 0) || (/until you take one more/.test(low) ? 1 : 0); assert.equal(e.later.n, after, low); assert.ok(/(after|until) you take/.test(low)); const what = /hearts?/.test(low) ? 'h' : /key/.test(low) ? 'k' : 's', num = what === 'h' ? -n(/takes (one|two) hearts?/) : 1; assert.equal(e.later[what], num, low); assert.equal(!!e.s, /one shield/.test(low) && what === 's', low); }
    if (r.keep) { assert.match(low, /^keep (this|it)/); const e = r.branches.at(-1)[1]; if (r.kind === 'cloak') { assert.equal(e.safe, n(/next (two) cards/) || 1); assert.match(low, /hearts/); } if (r.kind === 'umbrella') assert.ok(e.dry && /wind.*until (you get )?your next key/.test(low)); if (r.kind === 'bell') assert.ok(e.hush && /ghost.*until (you get )?your next key/.test(low)); if (r.kind === 'mirror') assert.equal(e.two, /key/.test(low) ? 2 : 1); }
    if (r.gold) { const [kind, e] = r.gold; assert.ok(low.includes(kind === 'thief' ? 'thie' : kind), low); assert.match(low, /^from now on/); for (const t of [low, r.short.toLowerCase()]) { if (/asleep/.test(t)) assert.deepEqual(e, {}); else { const m = t.match(/(gives|takes) (?:you )?(one|two|a) (heart|shield|lamp)/), x = { heart: 'h', shield: 's', lamp: 'l' }[m[3]]; assert.deepEqual(e, { [x]: (m[1] === 'takes' ? -1 : 1) * NUM[m[2]] }, t); } } }
  }
  const go = (d, st, ms) => ms.reduce((a, m) => { const q = V.step(d, a, m); assert.ok(q); return q; }, st);
  let [d, st] = start([[card('b3_later'), plain, plain], [plain], []]); let a = go(d, st, [0]); assert.equal(a.h, 3); a = go(d, a, [0]); assert.equal(a.h, 2, 'after one more card'); a = go(d, a, [0]); assert.equal(a.h, 2);
  [d, st] = start([[card('r3_later'), plain, plain], [plain], []]); a = go(d, st, [0, 0]); assert.equal(a.h, 3); a = go(d, a, [1]); assert.equal(a.h, 1, 'after two more cards');
  [d, st] = start([[card('c3_one'), card('p1_old'), card('p1_old')], [], []]); a = go(d, st, [0]); assert.equal(a.hand.length, 1); assert.equal(a.cost, 1); a = go(d, a, [3]); assert.equal(a.cost, 1, 'playing a kept card burns nothing'); a = go(d, a, [0]); assert.equal(a.h, 3); a = go(d, a, [0]); assert.equal(a.h, 2, 'only the next card');
  [d, st] = start([[card('u3_until'), card('w1_plain'), card('k1_plain'), card('w1_plain')], [], []]); a = go(d, st, [0, 3, 0]); assert.equal(a.cost, 2); a = go(d, a, [0, 0]); assert.equal(a.cost, 5, 'the wind is back after the next key');
  [d, st] = start([[card('m3_twice'), card('s1_plain'), card('s1_plain')], [], []]); a = go(d, st, [0, 3, 0]); assert.equal(a.s, 3); a = go(d, a, [0]); assert.equal(a.s, 4);
  [d, st] = start([[card('m3_nokey'), card('k1_plain')], [], []]); assert.equal(go(d, st, [0, 3, 0]).k, 1); [d, st] = start([[card('m3_twice'), card('k1_plain')], [], []]); assert.equal(go(d, st, [0, 3, 0]).k, 2);
  [d, st] = start([[card('o_batbad'), card('b1_nice')], [], []]); assert.equal(go(d, st, [0, 0]).h, 1, 'the golden rule is stronger than the card');
  [d, st] = start([[plain, plain], [plain], []], { sign: 'q2_row' }); a = go(d, st, [0]); let b = go(d, a, [0]); assert.equal(b.ev.no, 'sign'); assert.equal(b.p[0], 1); assert.equal(b.cost, 2, 'a refused card burns a piece'); assert.equal(go(d, a, [1, 0]).ev.no, undefined);
  [d, st] = start([[card('k1_plain'), plain], [], []], { sign: 'q2_key' }); assert.equal(go(d, st, [0]).k, 1); assert.equal(go(d, { ...st, s: 0 }, [0]).ev.no, 'sign'); [d, st] = start([[card('b1_nice')], [], []], { sign: 'q2_bat' }); assert.equal(go(d, st, [0]).h, 4); assert.equal(go(d, { ...st, k: 1 }, [0]).ev.no, 'sign');
  for (const [sign, f] of [['q3_dragon', (x) => x.h === 2], ['q3_wind', (x) => x.cost === 3], ['q3_sun', (x) => x.h === 4]]) { [d, st] = start([[card('k1_plain'), plain], [], []], { sign }); a = go(d, st, [0]); assert.equal(a.h, 3, 'the key itself costs nothing more'); assert.equal(a.cost, 1); assert.ok(f(go(d, a, [0])), sign); }
  [d, st] = start([[card('c3_one'), card('c3_two'), card('m3_twice')], [], []]); a = go(d, st, [0, 0]); assert.equal(V.step(d, a, 0), null, 'only two cards in the hand');
});
// ---- levels 4 and 5: a second reader of the cards that change cards and of the rule with a gap; the piles are plain lists here
/** What the English of a changing card says: { who, how, to }. */
export function readChange(text) {
  const low = text.toLowerCase(), who = /(but|except) the keys/.test(low) ? 'nokeys' : /(other top cards|both other piles|both of the other piles)/.test(low) ? 'tops' : /(each|every|every single) pile/.test(low) && /last card/.test(low) ? 'bottoms' : /(all the cards|every card|everything|none of the cards) under this/.test(low) ? 'pile' : /(the card|whatever is) (right )?under this/.test(low) ? 'under' : (low.match(/(?:every|each|all the|not one) (bat|ghost)s?/) || [])[1];
  const into = low.match(/into (?:a )?(key|potion|bat)s?/) || low.match(/is now a (key)/), how = into ? 'turn' : /(twice|two times)/.test(low) ? 'twice' : /asleep/.test(low) ? 'sleep' : /(sweeps away|go away|goes away|loses?) ?/.test(low) ? 'gone' : ''; return { who, how, to: into ? into[1] : '' };
}
/** Does this to lists of cards { kind, state }: at: the pile of the changing card (already taken). */
function change(piles, at, { who, how, to }) {
  const hit = (c, i, j) => (who === 'nokeys' ? c.kind !== 'key' : who === 'tops' ? i !== at && j === 0 : who === 'bottoms' ? j === piles[i].length - 1 : who === 'pile' ? i === at : who === 'under' ? i === at && j === 0 : c.kind === who);
  return piles.map((p, i) => p.flatMap((c, j) => (!hit(c, i, j) ? [c] : how === 'gone' ? [] : how === 'sleep' ? [{ ...c, state: 'z' }] : how === 'twice' ? [{ ...c, state: c.state === 'z' ? 'z' : '2' }] : [{ kind: to, state: '' }])));
}
test('the vault 4: a second reader changes the same cards in the same way', () => {
  const pool = V.RULE_LIST.filter((r) => r.lv === 4 && !r.act && !r.copy), rnd = dice(12), some = () => ({ r: pool[Math.floor(rnd() * pool.length)].id, v: 0 }); let n = 0;
  for (const r of V.RULE_LIST.filter((x) => x.act)) for (const band of ['A', 'B']) for (const v of [0, 1]) for (let k = 0; k < 30; k++) {
    const text = V.textOf({ r: r.id, v }, band), at = k % 3, piles = [0, 1, 2].map((i) => Array.from({ length: i === at ? k % 4 : (k + i) % 3 }, some)), d = { live: true, need: 3, h: 3, piles: piles.map((p, i) => (i === at ? [{ r: r.id, v }, ...p] : p)) }, b = V.step(d, V.begin(d), at), what = readChange(text); assert.ok(what.who && what.how, text);
    const mine = change(piles.map((p) => p.map((c) => ({ kind: V.RULE[c.r].kind, state: '' }))), at, what), real = b.m.map((p) => p.map((c) => ({ kind: V.RULE[c.r].kind, state: c.z ? 'z' : c.two ? '2' : '' }))); assert.deepEqual(real, mine, text); assert.equal(b.cost, 1); n += 1;
  }
  assert.ok(n > 1000);
  const C = (r) => ({ r, v: 0 }), go = (piles, ms, h = 3) => { const d = { live: true, need: 3, h, piles: piles.map((p) => p.map(C)) }; return ms.reduce((a, m) => V.step(d, a, m), V.begin(d)); };
  assert.equal(go([['k4_plain'], ['a4_last'], []], [0, 1]).k, 2, 'the cat brings a second key'); assert.equal(go([['a4_last'], [], []], [0]).k, 0, 'nothing to copy'); assert.equal(go([['a4_under', 'k4_heart'], [], []], [0, 0]).k, 2); assert.equal(go([['a4_under', 'k4_heart'], [], []], [0, 0]).h, 1);
  assert.equal(go([['z4_under', 'b4_two'], ['a4_last'], []], [0, 0, 1]).h, 3, 'a sleeping card did nothing, so the cat does nothing'); assert.deepEqual(go([['t4_under', 'r4_three', 'k4_plain'], ['a4_last', 'r4_two', 'p4_one'], []], [0, 1]).m.map((p) => p.map((c) => c.r)), [['k4_plain'], ['p4_one'], []], 'the cat sweeps under itself');
  assert.equal(go([['m4_under', 'k4_plain'], [], []], [0, 0]).k, 2); assert.equal(go([['m4_under', 'b4_one'], [], []], [0, 0]).h, 1); assert.equal(go([['g4_key'], ['k4_plain', 'g4_key'], []], [0, 1, 1]).k, 0, 'the ghost takes a key only when there is one');
});
/** What the whole rule on the wall says: { hurt(kind, s), asleep(pile, last), door(s, taken) }, from the English alone. */
export function readWall(text) {
  const low = text.toLowerCase().replace(/^in (this room|pile \d), /, (m) => (m.startsWith('in this') ? '' : `@${m[8]} `)), all = { hurt: () => true, asleep: () => false, door: () => true }; let m, at = (low.match(/@(\d)/) || low.match(/pile (\d)/) || [])[1] - 1;
  if ((m = low.match(/^(all|no|only|nothing but) (bat|ghost|dragon)s can hurt you/))) return { ...all, hurt: { all: () => true, no: (k) => k !== m[2], only: (k) => k === m[2], 'nothing but': (k) => k === m[2] }[m[1]] };
  if (/no card can hurt you/.test(low)) { const c = low.match(/have (a key|no key|only one heart|two hearts or more)/)[1], f = { 'a key': (s) => s.k > 0, 'no key': (s) => !s.k, 'only one heart': (s) => s.h === 1, 'two hearts or more': (s) => s.h >= 2 }[c], un = /unless/.test(low); return { ...all, hurt: (k, s) => (un ? f(s) : !f(s)) }; }
  if ((m = low.match(/take (both cards|only one card|just one card|no cards|neither card) from pile/))) { const n = m[1].startsWith('both') ? 2 : /one/.test(m[1]) ? 1 : 0; return { ...all, door: (s, taken) => taken[at] === n }; }
  if (/asleep/.test(low)) { const f = /(every card|everything) but the last/.test(low) ? (l) => !l : /(only|nothing but) the last/.test(low) ? (l) => l : () => true; return { ...all, asleep: (p, l) => p === at && f(l) }; }
  if ((m = low.match(/(more hearts than|fewer hearts than|as many hearts as) keys/))) return { ...all, door: (s) => (m[1][0] === 'm' ? s.h > s.k : m[1][0] === 'f' ? s.h < s.k : s.h === s.k) };
  m = low.match(/your (first|second|third) key/); assert.ok(m, text); return { ...all, need: { first: 1, second: 2, third: 3 }[m[1]] };
}
test('the vault 5: a second reader of the wall opens the same doors, for every word', () => {
  const rnd = dice(5), C = (r) => ({ r, v: 0 }); let n = 0;
  for (const q of V.GAPS) for (const band of ['A', 'B']) for (const gv of [0, 1]) for (const w of [0, 1, 2]) {
    const d = { live: true, gap: q.id, gv, order: [0, 1, 2], rub: 0, need: 2, piles: [0, 1, 2].map(() => ['b4_one', 'g4_two', 'r4_two', 'k4_heart', 'p4_one', 'k4_plain'].map((r) => [rnd(), r]).sort().slice(0, 2).map(([, r]) => C(r))) }, text = V.gapText(d, band, w).text, wall = readWall(text), need = wall.need || 2; goodLine(text, 70);
    for (let i = 0; i < 40; i++) { let s = V.step(d, { ...V.begin({ ...d, h: 1 + i % 5 }) }, 6 + w), me = { h: 1 + i % 5, k: 0 }, taken = [0, 0, 0]; while (me.h > 0) { const open = me.k >= need && wall.door(me, taken); assert.equal(V.won(d, s), open, `${text} ${JSON.stringify(me)}`); n += 1; const l = [0, 1, 2].filter((x) => taken[x] < 2); if (open || !l.length) break; const p = l[Math.floor(rnd() * l.length)], c = d.piles[p][taken[p]].r, kind = V.RULE[c].kind, e = { b4_one: -1, g4_two: -2, r4_two: -2, k4_heart: -1, p4_one: 1, k4_plain: 0 }[c]; if (!wall.asleep(p, taken[p] === 1)) { const h = e < 0 && !wall.hurt(kind, me) ? 0 : e; me = { h: Math.max(0, Math.min(5, me.h + h)), k: me.k + (kind === 'key') }; } taken[p] += 1; s = V.step(d, s, p); assert.deepEqual([s.h, s.k], [me.h, me.k], `${text} ${c}`); } }
  }
  assert.ok(n > 3000);
});
test('the vault 4 and 5: every deal has a way, only one word leads there, and a card or a rule really matters', () => {
  const N = +(process.env.DEALS || 2); for (const level of [4, 5]) for (let no = 1; no <= V.LETTERS; no++) { const rnd = dice(level * 100 + no); for (let i = 0; i < N; i++) {
    const d = V.makeRoom(level, no, null, rnd), w = V.wayOut(d, V.begin(d), 9), used = V.walk(d, w.path); assert.ok(d.live && w && w.cost === d.wax - 1, `${level} ${no}`); assert.equal(d.need, no === 6 ? 3 : 2); assert.ok(d.gap === 'q5_when' || !d.piles.some((p) => V.RULE[p[0].r].kind === 'key')); assert.ok(d.piles.flat().every((c) => V.RULE[c.r].lv === 4));
    if (level === 4) { assert.ok(d.trap || used.some((e) => e.hit.length || e.copied), 'a card changes a card'); if (d.trap) assert.ok(d.piles.some((p) => V.RULE[p[0].r].act && V.RULE[p[1].r].kind === 'key') && !used.some((e) => e.hit.length), 'the way leaves the trap alone'); if (no === 4) assert.ok(used.some((e) => e.copied), 'the copycat works'); }
    else { const alone = [0, 1, 2].filter((x) => { const o = V.wayOut(d, { ...V.begin(d), word: x, rub: 0 }, d.wax); return !!o; }); if (d.rub) { assert.equal(no, 4); assert.deepEqual(alone, [], 'one word is not enough'); assert.equal(used.filter((e) => e.word !== undefined).length, 2); } else { assert.deepEqual(alone, d.good, 'one word leads to the door'); assert.equal(alone.length, 1); } if (d.gap.match(/bat|ghost|dragon/)) assert.deepEqual(V.wayOut({ ...d, strict: true }, V.begin(d), 9).cost, w.cost, 'the same way for somebody who thinks that a key may always cost hearts'); }
  } }
});
test('the vault: rows, texts and every word can be tapped', () => {
  goodLevels(V.ROWS); assert.ok(V.ROWS.every((r) => r.en.length <= 18)); const vi = { test: (x) => /[\u0300-\u036f\u0111]/i.test(String(x).normalize('NFD')) };
  for (const r of V.RULE_LIST) for (const band of ['A', 'B']) for (const v of [0, 1]) { const t = V.textOf({ r: r.id, v }, band); goodLine(t, 100); const raw = V.plain(V.RULE[r.id][band][v]); r.branches.forEach((_, i) => { for (const m of raw.marks[i] || []) assert.ok(t.includes(m)); }); if (r.may) assert.ok(raw.marks.n, r.id); if (r.branches.length > 1) assert.ok(raw.marks[1] || raw.marks[0], r.id); }
  for (const r of V.RULE_LIST) { for (const [, , why] of r.branches) assert.ok(vi.test(why) && why.length < 75, `${r.id}: ${why}`); if (r.may) assert.ok(vi.test(r.no), r.id); if (r.gold) goodLine(r.short, 40); }
  for (const r of V.RULE_LIST.filter((x) => x.lv === 4)) for (const band of ['A', 'B']) for (const v of [0, 1]) assert.ok(V.textOf({ r: r.id, v }, band).length <= 78, 'levels 4 and 5 have short cards'); for (const q of V.GAPS) { assert.ok(q.vi.every((x) => vi.test(x) && x.length < 75)); for (const band of ['A', 'B']) for (const [, l] of q[band]) assert.ok(new Set(l).size === 3 && l.every((x) => x.length <= 28)); } goodLine(V.ASLEEP);
  for (const q of V.SIGNS) for (const band of ['A', 'B']) goodLine(q[band], 112); for (const l of Object.values(V.LINES).flat()) if (!vi.test(l)) goodLine(l, 66); for (const [, n] of V.FINDS) assert.deepEqual(explain(n).unknown, []); assert.equal(V.HELPER.vi.length > 5, true);
});
test('the vault: every deal has a way out, guessing does not find it, and the rules of its room hold', () => {
  const N = +(process.env.DEALS || 2); let worst = 0, ms = 0, n = 0; for (const level of OLD) for (let no = 1; no <= V.LETTERS; no++) { const rnd = dice(level * 100 + no); for (let i = 0; i < N; i++) {
    const t0 = performance.now(), d = V.makeRoom(level, no, null, rnd), t = performance.now() - t0; worst = Math.max(worst, t); ms += t; n += 1; const w = V.wayOut(d, V.begin(d), 9), ids = d.piles.flat().map((c) => c.r); assert.ok(w && w.cost === d.wax - 1, 'one piece more than the shortest way'); assert.equal(new Set(ids).size, ids.length, 'no card twice');
    assert.equal(d.need, no === 6 ? 3 : 2); assert.ok(ids.filter((x) => V.RULE[x].kind === 'key').length >= d.need); assert.ok(ids.every((x) => V.RULE[x].lv <= level)); assert.ok(!d.piles.some((p) => V.RULE[p[0].r].kind === 'key'), 'no key on top at the start'); assert.ok(V.luck(d, d.wax) <= 0.35 && V.luck(d, d.wax, V.PICTURES) <= 0.6);
    if (level === 2 && no !== 5) assert.ok(ids.some((x) => V.RULE[x].lv === 2)); if (level === 3) assert.ok(ids.some((x) => V.RULE[x].keep)); if (level === 3 && !d.sign) assert.ok(V.walk(d, w.path).some((e) => e.played), 'a kept card has to be played'); assert.equal(!!d.sign, level > 1 && (no === 4 || no === 6)); if (d.sign) assert.equal(V.SIGN[d.sign].lv, level); assert.ok(d.piles.every((p) => p.length <= 3)); if ((level === 1 && (no === 4 || no === 6)) || (level === 2 && no === 5)) assert.ok(ids.some((x) => V.RULE[x].gold));
    let st = V.begin(d); for (const m of w.path) { st = V.step(d, st, m); assert.ok(st && !st.ev.no); } assert.ok(V.won(d, st)); assert.ok(V.wayText(d).split(', ').length === w.path.length);
  } }
  if (process.env.DEALS) console.log(`rooms ${n}: ${Math.round(ms / n)} ms, worst ${Math.round(worst)}`);
  for (const level of LV) { const d = V.trial(level); assert.ok(d.way && d.wax >= d.way.cost + 2); } const h = V.makeRoom(1, 2, null, dice(3), { helper: true }); assert.equal(h.wax, h.way.cost + 2);
});

// ---------------------------------------------------------------- players on the real board
const VISITS = +(process.env.VISITS || 3), GRADES = (process.env.GRADES || '6,8').split(',').map(Number), LVS = (process.env.LV || '1,2,3,4,5').split(',').map(Number), mid = (b) => [b.x + b.w / 2, b.y + Math.min(b.h, 144) / 2];
const lvl = (level, o = {}) => ({ id: 'vault', level, grade: 6, rows: V.ROWS, st: lvOf({}, 'vault', 5), helper: false, first: false, theme: '', ...o });
/** What a player believes about the cards of a room. */
const believes = { pictures: () => V.PICTURES, half: (d, rnd) => { const b = { ...V.RULE }; for (const c of d.piles.flat()) if (rnd() < 0.5) b[c.r] = V.PICTURES[c.r]; return b; }, reader: () => V.RULE };
function plan(d, st, book, not, rnd) { const l = V.moves(d, st).filter((m) => m !== not); let best = 99, out = []; for (const m of l) { const n = V.step(d, st, m, book), w = n.ev.no ? null : V.wayOut(d, n, Math.max(1, d.wax - n.cost + 1), book), v = w ? n.cost - st.cost + w.cost : 98; if (v < best) { best = v; out = [m]; } else if (v === best) out.push(m); } return out.length ? out[Math.floor(rnd() * out.length)] : V.moves(d, st)[0]; }
/** A heap of ready rooms, so that thousands of visits do not make every room anew. */
const POOL = new Map(), SIZE = +(process.env.POOL || 2), heap = (level, rnd) => (no) => { const id = `${level}${no}`; if (!POOL.has(id)) { const r = dice(level * 5003 + no * 17 + +(process.env.SEED || 0)); POOL.set(id, Array.from({ length: SIZE }, () => V.makeRoom(level, no, null, r))); } const l = POOL.get(id); return l[Math.floor(rnd() * l.length)]; };
/** One visit. child: the seconds of a child: she reads the two upper rows (11 letters a second and 0.8 s for the tap), a card of the third row when it has come up, the wall and
 *  the golden card, and thinks 2.5 s before every card; what she has not read she takes for what it looks like. touch: only taps. */
function visit(name, rnd, o = {}) {
  const g = deepGame(rnd, { ...lvl(o.level || 1, o), make: SIZE ? heap(o.level || 1, rnd) : null }), touch = !!o.touch, slow = name === 'child'; let t = 0, guard = 0, room = null, book = null, not = -1, read = new Set(); const upd = g.update; g.update = (dt, h) => { t += dt; upd(dt, h); }; const wait = (s) => run(g, s, slow ? 0.1 : 0.2), letters = (s) => { if (slow) wait(s.length / 11); };
  if (name === 'still') { wait(300); assert.equal(g.done(), null); g.endT = 99; return { goal: false, clean: false, skill: false, t: 300, g }; }
  while (!g.done() && guard++ < 900) {
    if (o.frames) frame(g, t); if (g.over || g.phase === 'start' || g.phase === 'fly') { wait(0.2); continue; } const go = () => (touch ? g.click(g.phase === 'lost' ? AT.next.x + 60 : 280, g.phase === 'lost' ? AT.next.y + 20 : 420) : g.key('Enter'));
    if (g.phase !== 'play') { if (g.phase === 'event') letters(g.ev.sign + g.ev.en + (g.ev.card ? V.textOf(g.ev.card, g.band) : '')); if (g.phase === 'lost') { letters(g.lost.en + g.lost.vi + (g.lost.card ? V.textOf(g.lost.card, g.band) : '')); if (o.skip && !g.trial && !g.second) { wait(1.3); if (touch) g.click(...mid(AT.skip)); else g.key('KeyN'); continue; } } wait(1.6); go(); continue; }
    if (room !== g.deal) { room = g.deal; not = -1; read = new Set(); book = name === 'random' ? {} : slow ? { ...V.RULE } : believes[name](g.deal, rnd); if (slow && !g.second) for (const c of g.deal.piles.flat()) book[c.r] = V.PICTURES[c.r]; }
    if (slow) { for (let j = 0; j < 2; j++) g.deal.piles.forEach((p, i) => { const c = p[g.st.p[i] + j]; if (!c || read.has(c)) return; read.add(c); wait(g.second ? 0.4 : 0.8); if (!g.second) { letters(V.textOf(c, g.band)); if (rnd() > 0.08) book[c.r] = V.RULE[c.r]; } }); wait(g.deal.gap && !g.writing ? 1.6 : 2.5); }
    if (g.writing) { 
      // a word: the reader knows it, others guess; the child thinks it out (3.5 seconds and the reading; less in the second try, where the wrong word is crossed out) and is wrong now and then
      const good = g.deal.good || [0], sure = name === 'reader' || (slow && rnd() > 0.1) || (name === 'half' && rnd() < 0.5), w = sure ? good[0] : Math.floor(rnd() * 3) % 3, at = g.deal.order.indexOf(w); if (slow) { wait(g.second ? 2 : 3.5); if (!g.second) for (let j = 0; j < 3; j++) letters(V.wordAt(g.deal, g.band, j)); letters(V.gapText(g.deal, g.band, w).text); }
      if (touch) { g.click(...mid(AT.word(at))); wait(0.5); if (rnd() < 0.5) g.click(...mid(AT.word(at))); else g.click(...mid(AT.write)); } else { g.key('Digit' + (4 + at)); wait(0.5); g.key('Enter'); } wait(0.5); if (g.writing) wait(0.5); continue; }
    const l = V.moves(g.deal, g.st), m = name === 'random' ? l[Math.floor(rnd() * l.length)] : slow ? V.kidMove(g.deal, g.st, g.deal.wax, rnd, book, not) : plan(g.deal, g.st, book, not, rnd), before = g.st; if (m > 5) { const at = g.deal.order.indexOf(m - 6); if (slow) wait(2); if (touch) { g.click(...mid(AT.rub)); wait(0.5); g.click(...mid(AT.word(at))); wait(0.5); g.click(...mid(AT.write)); } else { g.key('Digit4'); wait(0.3); g.key('Digit' + (4 + at)); wait(0.3); g.key('Enter'); } wait(0.5); assert.notEqual(g.st, before, 'the word is changed'); not = -1; continue; } const b = m > 2 ? AT.hand(m - 3) : AT.top(m, g.tall);
    if (touch) { g.click(...mid(b)); wait(0.5); if (rnd() < 0.5) g.click(...mid(b)); else g.click(...mid(AT.take)); } else { g.key('Digit' + (m + 1)); wait(slow ? 0.2 : 0.5); g.key('Enter'); } wait(0.1); if (g.st === before) { wait(0.4); continue; } const ev = g.st.ev; not = ev.no ? m : -1; if (book && name !== 'random') book = { ...book, [ev.card.r]: V.RULE[ev.card.r] };
  }
  const r = g.done(); assert.ok(r, `${name}: the visit ends (${g.phase})`); return { ...r, t, g };
}
test('the vault: only reading reaches the goal', () => {
  for (const level of LVS) for (const grade of GRADES) { const rates = {}, lens = [];
    for (const name of ['reader', 'half', 'pictures', 'random', 'still', 'child']) { const n = name === 'still' ? 1 : VISITS, rnd = dice(level * 7919 + grade * 131 + name.length * 17 + +(process.env.SEED || 0)), sum = { goal: 0, clean: 0, skill: 0, first: 0 }; for (let i = 0; i < n; i++) { const r = visit(name, rnd, { level, grade }); for (const k of ['goal', 'clean', 'skill']) if (r[k]) sum[k] += 1; sum.first += r.right || 0; if (name === 'child') lens.push(r.t / 60); if (name === 'reader') assert.ok(r.goal && r.clean, 'a reader opens every door'); } rates[name] = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / n])); }
    lens.sort((a, b) => a - b); if (process.env.VISITS) console.log(`level ${level} grade ${grade}: ${Object.entries(rates).map(([k, r]) => `${k} ${(r.goal * 100).toFixed(1)}/${(r.clean * 100).toFixed(1)}/${(r.skill * 100).toFixed(1)} (${r.first.toFixed(2)})`).join(' · ')} · child ${lens[Math.floor(lens.length / 2)].toFixed(1)} min, longest ${lens.at(-1).toFixed(1)}`);
    if (VISITS >= 100) { assert.deepEqual(botFaults({ reader: rates.reader, half: rates.half, blind: rates.pictures, random: rates.random, still: rates.still }), []); assert.ok(rates.child.goal >= 0.85, `child ${rates.child.goal}`); if (level > 3) assert.ok(lens.at(-1) < 8.05, `longest visit ${lens.at(-1)}`); }
  }
});

// ---------------------------------------------------------------- the board itself
const open = (o = {}, s = 5) => { const g = deepGame(dice(s), lvl(o.level || 1, o)); while (g.phase === 'start') run(g, 0.05); run(g, 0.3); while (g.phase === 'event') { run(g, 1.4); g.key('Enter'); run(g, 0.4); } run(g, 0.4); return g; }, texts = (g) => frame(g).join(' ');
const deal = (piles, o = {}) => { const d = { piles, need: 2, sign: '', h: 3, s: 0, l: 0, wax: 9, no: 1, ...o }; d.way = V.wayOut(d, V.begin(d), 9) || { cost: 3, path: [] }; return d; }, C = (r, v = 0) => ({ r, v }), fixed = (d, o = {}) => open({ make: () => d, ...o });
test('the vault: whole visits with keys only and with a finger only, both houses, every frame drawn', () => {
  for (const level of LV) for (const theme of ['', 'crystal']) for (const touch of [false, true]) { const r = visit('reader', dice(level * 10 + touch), { level, theme, touch, frames: true, first: !touch, grade: touch ? 9 : 6 }); assert.ok(r.goal && r.clean, `level ${level}`); assert.equal(r.score, 120); assert.equal(r.id, 'lantern_vault'); assert.ok(r.seen.length > 15 && r.seen.length < 60, String(r.seen.length)); assert.deepEqual(r.miss, []); assert.match(r.text, /6 of 6/); }
  for (const level of LV) for (const o of [{ touch: true }, { skip: true }, { touch: true, skip: true }]) { const r = visit('random', dice(level), { level, frames: true, grade: 8, ...o }); assert.equal(r.score, 20 * r.right); assert.ok(r.miss.length || r.right > 4); assert.ok(r.g.marks.length === 6); }
});
test('the vault: reading is free, lower cards can be read and not taken, a double click takes nothing', () => {
  const g = fixed(deal([[C('s1_plain'), C('k1_plain')], [C('p1_old'), C('k1_heart')], [C('b1_nice')]])), wax = g.st.cost; g.click(...mid(AT.low(0, 1, g.tall))); assert.deepEqual(g.sel, { i: 0, j: 1 }); assert.ok(texts(g).includes('Read only')); const low = g.whyLine()[0]; assert.match(low, /key/); g.key('Enter'); assert.match(g.tip.en, /under another/); assert.ok(!g.whyLine().includes(low), 'the hint covers the lower card: "Chưa hiểu" does not show it'); frame(g); assert.equal(g.st.cost, wax); run(g, 6); assert.equal(g.whyLine()[0], low);
  g.click(...mid(AT.top(0, g.tall))); g.click(...mid(AT.top(0, g.tall))); assert.equal(g.st.cost, 0, 'a double click'); run(g, 0.5); g.click(...mid(AT.top(0, g.tall))); assert.equal(g.st.cost, 1); assert.equal(g.st.s, 1); assert.equal(g.phase, 'fly'); g.key('Digit1'); g.key('Digit1'); run(g, 1.4); assert.equal(g.st.k, 1, 'keys during the flight are kept in order');
  g.key('ArrowRight'); assert.ok(g.sel); g.key('ArrowDown'); assert.equal(g.sel.j, 1); g.key('ArrowUp'); assert.equal(g.sel.j, 0); g.key('KeyR'); g.key('Enter'); run(g, 1); assert.equal(g.st.cost, 3); const h = open({}, 9); h.key('Enter'); assert.match(h.tip.en, /Choose a card/);
  const e = fixed(deal([[C('k1_plain')], [C('k1_plain', 1)], [C('s1_plain')]], { sign: 'q2_row', no: 4 }), { level: 2 }); assert.equal(e.phase, 'play'); const f = deepGame(dice(6), lvl(2, { make: () => deal([[C('k1_plain')], [C('k1_plain', 1)], [C('s1_plain')]], { sign: 'q2_row' }) })); run(f, 2); assert.equal(f.phase, 'event'); f.click(...mid(AT.hear2)); assert.equal(f.phase, 'event', 'the speaker does not close the card'); f.click(280, 418); assert.equal(f.phase, 'play');
});
test('the vault: a refused card stays, burns a piece and is explained; a full hand says so; a kept card is played', () => {
  let g = fixed(deal([[C('k2_shield'), C('k1_plain')], [C('s1_plain')], [C('k1_plain')]]), { level: 2 }); g.key('Digit1'); run(g, 0.5); g.key('Enter'); assert.equal(g.refused, 1); frame(g); run(g, 1); assert.equal(g.st.p[0], 0); assert.equal(g.st.cost, 1); assert.ok(g.last.vi.length > 10); assert.ok(g.last.mark.length); assert.ok(texts(g).includes(V.RULE.k2_shield.no)); assert.equal(g.phase, 'play');
  g = fixed(deal([[C('c3_one'), C('p1_old')], [C('m3_twice'), C('k1_plain')], [C('u3_until'), C('k1_plain', 1)]]), { level: 3 }); for (const k of [1, 2, 3]) { g.key('Digit' + k); run(g, 0.5); g.key('Enter'); run(g, 1); } assert.equal(g.st.hand.length, 2); assert.match(g.tip.en, /only two cards/); assert.equal(g.st.cost, 2); g.click(...mid(AT.hand(0))); run(g, 0.5); assert.ok(texts(g).includes('Play it!')); g.click(...mid(AT.take)); run(g, 1); assert.equal(g.st.safe, 1); assert.equal(g.st.cost, 2); g.key('Digit1'); run(g, 0.5); g.key('Digit1'); run(g, 1); assert.equal(g.st.h, 3, 'the cloak kept the heart');
});
test('the vault: a lost room: the card that decided, one more try for the record, then the way; one tap closes one message', () => {
  const d = deal([[C('p1_old'), C('p1_old', 1), C('k1_plain')], [C('k1_plain')], []], { h: 1 }); d.way = { cost: 2, path: [1] }; const g = fixed(d); g.key('Digit1'); run(g, 0.5); g.key('Enter'); g.key('Enter'); run(g, 0.9); assert.equal(g.phase, 'lost'); g.key('Enter'); assert.equal(g.phase, 'lost', 'a key that comes too early closes nothing'); assert.ok(g.lost.vi !== undefined); frame(g); assert.equal(g.done(), null);
  run(g, 1.2); g.click(...mid(AT.next)); assert.equal(g.phase, 'play'); assert.equal(g.sel, null, 'the tap does not press what lies behind'); assert.equal(g.second, true); assert.equal(g.st.cost, 0); run(g, 0.5); g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.phase, 'lost'); g.key('Enter'); assert.equal(g.phase, 'way'); frame(g); run(g, 1.2); g.key('Enter'); assert.equal(g.room, 2); assert.equal(g.second, false);
});
test('the vault 5: the word on the wall: a double tap writes nothing, a card waits, a wrong word is named and crossed out, the way shows the word', () => {
  const d = () => deal([[C('r4_three'), C('k4_plain')], [C('g4_two'), C('k4_plain', 1)], [C('w4_one')]], { live: true, gap: 'q5_when', gv: 0, order: [2, 0, 1], rub: 0, h: 2, wax: 5, good: [1] }), g = fixed(d(), { level: 5 });
  assert.equal(g.writing, true); assert.ok(texts(g).includes('Write it!')); g.key('Digit1'); assert.deepEqual(g.sel, { i: 0, j: 0 }); run(g, 0.5); g.key('Enter'); assert.equal(g.st.cost, 0, 'first the word'); assert.match(g.tip.en, /Write a word first/);
  g.click(...mid(AT.word(1))); g.click(...mid(AT.word(1))); assert.equal(g.st.word, -1, 'a double tap only chooses'); assert.ok(g.line.includes('a key')); run(g, 0.5); g.click(...mid(AT.write)); assert.equal(g.st.word, 0); assert.equal(g.st.cost, 0, 'writing is free'); assert.equal(g.writing, false); run(g, 0.5);
  g.key('Digit4'); assert.equal(g.writing, false, 'no eraser in this room'); g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.phase, 'lost'); assert.equal(g.lost.word, 0); assert.match(g.lost.vi, /có chìa khoá rồi/); const seen = texts(g); assert.ok(!/no key/.test(seen), 'the right word is not told'); assert.deepEqual(g.lostIds, ['q5_when']);
  g.key('Enter'); assert.equal(g.second, true); assert.equal(g.writing, true); assert.equal(g.wrong, 0); frame(g); run(g, 0.5); g.key('Digit4'); run(g, 0.5); g.key('Enter'); run(g, 0.5); g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.phase, 'lost'); g.key('Enter'); assert.equal(g.phase, 'way'); assert.deepEqual(g.way[0], { word: 1 }); frame(g); run(g, 1.2); g.click(...mid(AT.next)); assert.equal(g.room, 2); assert.equal(g.wrong, -1);
});
test('the vault 5: the eraser changes the word once; to keep the word costs nothing', () => {
  const d = deal([[C('b4_two'), C('k4_two')], [C('g4_one')], [C('k4_plain')]], { live: true, gap: 'q5_bat', gv: 0, order: [0, 1, 2], rub: 1, h: 2, wax: 5, good: [1, 2] }), g = fixed(d, { level: 5 });
  g.key('Digit5'); run(g, 0.5); g.key('Enter'); run(g, 0.5); assert.equal(g.st.word, 1); assert.equal(g.st.rub, 1); g.key('Digit4'); assert.equal(g.writing, true); assert.ok(texts(g).includes('Keep it')); g.key('Enter'); run(g, 0.5); assert.equal(g.writing, false); assert.equal(g.st.rub, 1, 'the eraser is still there');
  g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.st.h, 2, 'no bat hurts'); g.click(...mid(AT.rub)); run(g, 0.5); g.click(...mid(AT.word(2))); run(g, 0.5); g.click(...mid(AT.word(2))); run(g, 0.5); assert.equal(g.st.word, 2); assert.equal(g.st.rub, 0); g.key('Digit4'); assert.equal(g.writing, false, 'only once'); frame(g); g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.st.h, 2, 'only bats hurt: the key is free'); assert.equal(g.st.k, 1);
});
test('the vault 5: a card from a pile that her own rule forbids: the rule is named, not the keys; an early mistake says so', () => {
  const g = fixed(deal([[C('b4_nice'), C('b4_one')], [C('p4_two'), C('k4_plain')], [C('w4_one'), C('k4_plain', 1)]], { live: true, gap: 'q5_pile1', gv: 0, order: [0, 1, 2], rub: 0, h: 2, wax: 6, good: [2] }), { level: 5 }); g.key('Digit6'); run(g, 0.5); g.key('Enter'); run(g, 0.5); g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2);
  assert.equal(g.phase, 'lost'); assert.equal(g.lost.end, 'broke'); assert.match(g.lost.en, /rule/); assert.match(g.lost.vi, /không được lấy lá nào của chồng 1/); assert.equal(g.lost.early, false); frame(g);
  const h = fixed(deal([[C('w4_two'), C('b4_one')], [C('p4_bad', 1), C('k4_plain', 1)], [C('b4_nice'), C('k4_plain')]], { live: true, h: 1, wax: 5 }), { level: 4 }); h.key('Digit1'); run(h, 0.5); h.key('Enter'); run(h, 2); assert.equal(h.phase, 'play'); h.key('Digit1'); run(h, 0.5); h.key('Enter'); run(h, 2); assert.equal(h.lost.end, 'lost'); assert.equal(h.lost.early, true, 'the wind closed the way, not the bat'); frame(h);
});
test('the vault 4: changed cards say so on the board; the card that swept the key away is blamed', () => {
  const g = fixed(deal([[C('z4_under'), C('b4_two')], [C('m4_under'), C('k4_plain')], [C('t4_under'), C('k4_heart')]], { live: true, h: 3, wax: 7 }), { level: 4 }); for (const k of [1, 2]) { g.key('Digit' + k); run(g, 0.5); g.key('Enter'); for (let i = 0; i < 12; i++) { run(g, 0.15); frame(g); } } const s = texts(g); assert.ok(s.includes('asleep'), s); assert.match(s, /twice/);
  assert.equal(S_(g, 0), true); g.key('Digit3'); run(g, 0.5); g.key('Enter'); run(g, 2); g.key('Digit1'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.st.h, 3, 'the sleeping bat took nothing'); g.key('Digit2'); run(g, 0.5); g.key('Enter'); run(g, 2); assert.equal(g.st.k, 2, 'one key card, two keys'); assert.equal(g.phase, 'open');
  const h = fixed(deal([[C('t4_tops')], [C('k4_plain')], [C('k4_heart')]], { live: true, h: 3, wax: 5 }), { level: 4 }); h.key('Digit1'); run(h, 0.5); h.key('Enter'); run(h, 2.4); assert.equal(h.phase, 'lost'); assert.equal(h.lost.end, 'key'); assert.equal(h.lost.card.r, 't4_tops'); assert.match(h.lost.vi, /chìa khoá/); frame(h);
});
const S_ = (g, i) => !!V.pileOf(g.deal, g.st, i)[0].z;
test('the vault: the way through five levels: an old save of three levels opens the fourth, the map shows five stones', () => {
  const p = { mini: { lv: { vault: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [150, 120, 90], seen: ['k1_plain'], miss: ['k3_none', 'k2_shield'] } } } }, st = lvOf(p, 'vault', 5); assert.equal(st.stars.length, 5); assert.ok(st.top >= 3); const r = { ...visit('reader', dice(3), { level: 3 }) }; delete r.g; finish(p, 'vault', 5, 3, r); assert.equal(lvOf(p, 'vault', 5).top, 4);
  for (const level of [4, 5]) { const q = { ...visit('reader', dice(level), { level, st: lvOf(p, 'vault', 5) }) }; assert.ok(q.seen.every((x) => V.RULE[x] ? V.RULE[x].lv === 4 : /^q5/.test(x)), q.seen.join()); delete q.g; finish(p, 'vault', 5, level, q); } const end = lvOf(p, 'vault', 5); assert.equal(end.top, 5); assert.deepEqual(end.stars.slice(3), [3, 3]);
  for (const top of [4, 5]) { const s = lvOf({ mini: { lv: { vault: { top, stars: [3, 2, 1, top - 4, 0], got: [7, 3, 1, top - 4, 0], pts: [150, 120, 90, 0, 0] } } } }, 'vault', 5), t = frame(levelMap(V.LEVELS, s, { ...MAP, name: 'Leo' })).join(' '); assert.ok(t.includes('Card against') && t.includes('You write')); }
});
test('the vault: helper, leaving, an old save, a new visit brings new cards, the map and the pictures of the ideas', () => {
  const a = open({ helper: true }); assert.equal(a.deal.wax, a.deal.way.cost + 2); a.endT = 99; assert.equal(a.done(), null, 'leaving in the middle pays nothing');
  const p = { mini: { best: { lantern_vault: 80 }, play: { lantern_vault: 3 } } }, st = lvOf(p, 'vault', 3); assert.equal(st.top, 1); assert.deepEqual(st.stars, [0, 0, 0]); const r = { ...visit('reader', dice(2)), level: 1, helper: false }; delete r.g; const f = finish(p, 'vault', 3, 1, r); assert.equal(f.opened, 2); assert.equal(lvOf(p, 'vault', 3).top, 2); assert.equal(p.mini.best.lantern_vault, 80);
  for (const level of LV) { const w = withLevel(deepGame(dice(4), lvl(level, { first: true })), 'vault', lvl(level, { first: true })); for (const t of [0.2, 1.6, 3.4]) { frame(w, t); run(w, 0.6); } w.key('Enter'); run(w, 1); assert.equal(w.trial, true); assert.match(w.title, new RegExp(`Màn ${level}`)); assert.ok(w.info().length < 24, w.info()); }
  for (const theme of ['', 'crystal']) for (const top of [1, 3]) { const s = lvOf({ mini: { lv: { vault: { top, stars: [3, 2, 0], got: [7, 3, 0], pts: [150, 120, 0] } } } }, 'vault', 3), m = levelMap(V.ROWS, s, { ...MAP, scene: (c, t) => MAP.scene(c, t, theme), name: 'Leo' }); assert.ok(frame(m).join(' ').includes('Read, then take')); }
  let old = 0, all = 0; for (let i = 0; i < 6; i++) { const one = visit('reader', dice(50 + i), { level: 1 }), two = [1, 2, 3].flatMap((no) => V.makeRoom(1, no, { seen: one.seen.slice(0, 16), miss: [] }, dice(i * 9 + no)).piles.flat().map((c) => c.r)); all += two.length; old += two.filter((x) => one.seen.slice(0, 16).includes(x)).length; } assert.ok(old / all < 0.6, `${old}/${all} old cards`);
});
test('the vault: no card may be taken any more, a harmless card that closes the way, a room that is not ready, a broken save', () => {
  const g = fixed(deal([[C('s1_plain'), C('k1_plain')], [C('l1_plain')], [C('p1_plain'), C('k1_heart')]], { sign: 'q2_row' }), { level: 2 }); for (const k of [1, 2, 1, 3]) { assert.equal(g.phase, 'play'); g.key('Digit' + k); run(g, 0.5); g.key('Enter'); run(g, 1); }
  assert.equal(g.phase, 'lost', 'the same pile twice is not allowed and no other pile is left'); assert.equal(g.lost.end, 'stuck'); assert.equal(g.refused, 0, 'she did nothing forbidden'); assert.equal(g.lost.card.r, 'k1_plain'); assert.match(g.lost.vi, /không xấu/); frame(g);
  const w = deepGame(dice(5), lvl(3)); assert.equal(w.phase, 'start'); assert.ok(frame(w).join(' ').includes('One moment')); w.key('Enter'); w.click(280, 300); let n = 0; while (w.phase === 'start' && n++ < 4000) w.update(1 / 60, new Set()); assert.equal(w.room, 1); assert.match(w.info(), /^1\/6/);
  for (const st of [{ seen: null, miss: 5 }, { seen: 'x' }, { seen: [1, null, 'zz'], miss: ['zz', 'k1_plain', null] }]) { const q = open({ st }, 8); assert.equal(q.room, 1); frame(q); }
  // the last key may burn more candle than there is: nothing is left over, and nothing below zero
  const c = fixed(deal([[C('k1_plain'), C('k1_heart')], [C('s1_plain')], []], { sign: 'q3_wind', wax: 2 }), { level: 3 }); for (let i = 0; i < 2; i++) { c.key('Digit1'); run(c, 0.5); c.key('Enter'); run(c, 1); } assert.equal(c.phase, 'open'); assert.equal(c.leftNow, 0); assert.equal(c.pts, V.PAY.room + 2 * V.PAY.heart);
});
