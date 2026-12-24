// The Card Vault, levels 1-3 (src/core/deep/vault.js, src/ui/deep/vault.js). VISITS=2000 for the long run of the players, GRADES=6 LV=1 for a part of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../src/core/deep/vault.js';
import { explain } from '../src/core/explain.js';
import { finish, lvOf, botFaults } from '../src/core/levels.js';
import { levelMap, withLevel } from '../src/ui/levels.js';
import { deepGame, MAP } from '../src/ui/deep/vault.js';
import { AT } from '../src/ui/deep/vault_art.js';
import { prng, goodLevels, goodLine, frame, run } from './deep_help.mjs';

const LV = [1, 2, 3], dice = (n) => prng(n);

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
  const gain = /\b(get|find|gives?|brings?|leaves|another|more after)\b/.test(low), loss = /\b(lose|costs?|takes?|breaks?|burns?|wants)\b/.test(low); if (!gain && !loss) return;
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
const SPECIAL = (r) => r.gold || r.keep || /_later/.test(r.id);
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
  for (const r of V.RULE_LIST.filter(SPECIAL)) for (const band of ['A', 'B']) for (const v of [0, 1]) {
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
test('the vault: rows, texts and every word can be tapped', () => {
  goodLevels(V.ROWS); assert.ok(V.ROWS.every((r) => r.en.length <= 18)); const vi = /[àáảãạăâđèéẻẽẹêìíỉĩịòóỏõọôơùúủũụưỳýỷỹỵ]/i;
  for (const r of V.RULE_LIST) for (const band of ['A', 'B']) for (const v of [0, 1]) { const t = V.textOf({ r: r.id, v }, band); goodLine(t, 100); const raw = V.plain(V.RULE[r.id][band][v]); r.branches.forEach((_, i) => { for (const m of raw.marks[i] || []) assert.ok(t.includes(m)); }); if (r.may) assert.ok(raw.marks.n, r.id); if (r.branches.length > 1) assert.ok(raw.marks[1] || raw.marks[0], r.id); }
  for (const r of V.RULE_LIST) { for (const [, , why] of r.branches) assert.ok(vi.test(why) && why.length < 75, `${r.id}: ${why}`); if (r.may) assert.ok(vi.test(r.no), r.id); if (r.gold) goodLine(r.short, 40); }
  for (const q of V.SIGNS) for (const band of ['A', 'B']) goodLine(q[band], 112); for (const l of Object.values(V.LINES).flat()) goodLine(l, 60); for (const [, n] of V.FINDS) assert.deepEqual(explain(n).unknown, []); assert.equal(V.HELPER.vi.length > 5, true);
});
test('the vault: every deal has a way out, guessing does not find it, and the rules of its room hold', () => {
  const N = +(process.env.DEALS || 2); let worst = 0, ms = 0, n = 0; for (const level of LV) for (let no = 1; no <= V.LETTERS; no++) { const rnd = dice(level * 100 + no); for (let i = 0; i < N; i++) {
    const t0 = performance.now(), d = V.makeRoom(level, no, null, rnd), t = performance.now() - t0; worst = Math.max(worst, t); ms += t; n += 1; const w = V.wayOut(d, V.begin(d), 9), ids = d.piles.flat().map((c) => c.r); assert.ok(w && w.cost === d.wax - 1, 'one piece more than the shortest way'); assert.equal(new Set(ids).size, ids.length, 'no card twice');
    assert.equal(d.need, no === 6 ? 3 : 2); assert.ok(ids.filter((x) => V.RULE[x].kind === 'key').length >= d.need); assert.ok(ids.every((x) => V.RULE[x].lv <= level)); assert.ok(!d.piles.some((p) => V.RULE[p[0].r].kind === 'key'), 'no key on top at the start'); assert.ok(V.luck(d, d.wax) <= 0.35 && V.luck(d, d.wax, V.PICTURES) <= 0.6);
    if (level === 2 && no !== 5) assert.ok(ids.some((x) => V.RULE[x].lv === 2)); if (level === 3) assert.ok(ids.some((x) => V.RULE[x].keep)); if (level === 3 && !d.sign) assert.ok(V.walk(d, w.path).some((e) => e.played), 'a kept card has to be played'); assert.equal(!!d.sign, level > 1 && (no === 4 || no === 6)); if (d.sign) assert.equal(V.SIGN[d.sign].lv, level); assert.ok(d.piles.every((p) => p.length <= 3)); if ((level === 1 && (no === 4 || no === 6)) || (level === 2 && no === 5)) assert.ok(ids.some((x) => V.RULE[x].gold));
    let st = V.begin(d); for (const m of w.path) { st = V.step(d, st, m); assert.ok(st && !st.ev.no); } assert.ok(V.won(d, st)); assert.ok(V.wayText(d).split(', ').length === w.path.length);
  } }
  if (process.env.DEALS) console.log(`rooms ${n}: ${Math.round(ms / n)} ms, worst ${Math.round(worst)}`);
  for (const level of LV) { const d = V.trial(level); assert.ok(d.way && d.wax >= d.way.cost + 2); } const h = V.makeRoom(1, 2, null, dice(3), { helper: true }); assert.equal(h.wax, h.way.cost + 2);
});

// ---------------------------------------------------------------- players on the real board
const VISITS = +(process.env.VISITS || 3), GRADES = (process.env.GRADES || '6,8').split(',').map(Number), LVS = (process.env.LV || '1,2,3').split(',').map(Number), mid = (b) => [b.x + b.w / 2, b.y + Math.min(b.h, 144) / 2];
const lvl = (level, o = {}) => ({ id: 'vault', level, grade: 6, rows: V.ROWS, st: lvOf({}, 'vault', 3), helper: false, first: false, theme: '', ...o });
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
    if (slow) { for (let j = 0; j < 2; j++) g.deal.piles.forEach((p, i) => { const c = p[g.st.p[i] + j]; if (!c || read.has(c)) return; read.add(c); wait(g.second ? 0.4 : 0.8); if (!g.second) { letters(V.textOf(c, g.band)); if (rnd() > 0.08) book[c.r] = V.RULE[c.r]; } }); wait(2.5); }
    const l = V.moves(g.deal, g.st), m = name === 'random' ? l[Math.floor(rnd() * l.length)] : slow ? V.kidMove(g.deal, g.st, g.deal.wax, rnd, book, not) : plan(g.deal, g.st, book, not, rnd), before = g.st, b = m > 2 ? AT.hand(m - 3) : AT.top(m, g.tall);
    if (touch) { g.click(...mid(b)); wait(0.5); if (rnd() < 0.5) g.click(...mid(b)); else g.click(...mid(AT.take)); } else { g.key('Digit' + (m + 1)); wait(slow ? 0.2 : 0.5); g.key('Enter'); } wait(0.1); if (g.st === before) { wait(0.4); continue; } const ev = g.st.ev; not = ev.no ? m : -1; if (book && name !== 'random') book = { ...book, [ev.card.r]: V.RULE[ev.card.r] };
  }
  const r = g.done(); assert.ok(r, `${name}: the visit ends (${g.phase})`); return { ...r, t, g };
}
test('the vault: only reading reaches the goal', () => {
  for (const level of LVS) for (const grade of GRADES) { const rates = {}, lens = [];
    for (const name of ['reader', 'half', 'pictures', 'random', 'still', 'child']) { const n = name === 'still' ? 1 : VISITS, rnd = dice(level * 7919 + grade * 131 + name.length * 17 + +(process.env.SEED || 0)), sum = { goal: 0, clean: 0, skill: 0, first: 0 }; for (let i = 0; i < n; i++) { const r = visit(name, rnd, { level, grade }); for (const k of ['goal', 'clean', 'skill']) if (r[k]) sum[k] += 1; sum.first += r.right || 0; if (name === 'child') lens.push(r.t / 60); if (name === 'reader') assert.ok(r.goal && r.clean, 'a reader opens every door'); } rates[name] = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / n])); }
    lens.sort((a, b) => a - b); if (process.env.VISITS) console.log(`level ${level} grade ${grade}: ${Object.entries(rates).map(([k, r]) => `${k} ${(r.goal * 100).toFixed(1)}/${(r.clean * 100).toFixed(1)}/${(r.skill * 100).toFixed(1)} (${r.first.toFixed(2)})`).join(' · ')} · child ${lens[Math.floor(lens.length / 2)].toFixed(1)} min, longest ${lens.at(-1).toFixed(1)}`);
    if (VISITS >= 100) { assert.deepEqual(botFaults({ reader: rates.reader, half: rates.half, blind: rates.pictures, random: rates.random, still: rates.still }), []); assert.ok(rates.child.goal >= 0.85, `child ${rates.child.goal}`); }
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
  const g = fixed(deal([[C('s1_plain'), C('k1_plain')], [C('p1_old'), C('k1_heart')], [C('b1_nice')]])), wax = g.st.cost; g.click(...mid(AT.low(0, 1, g.tall))); assert.deepEqual(g.sel, { i: 0, j: 1 }); assert.ok(texts(g).includes('Read only')); g.key('Enter'); assert.match(g.tip.en, /under another/); assert.equal(g.st.cost, wax); run(g, 6);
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
