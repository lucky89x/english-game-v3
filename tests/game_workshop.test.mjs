// The Clock Workshop, levels 1-5 (src/core/deep/workshop.js, src/ui/deep/workshop.js). VISITS=2000 for the long run of the bots.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/core/deep/workshop.js';
import { explain } from '../src/core/explain.js';
import { finish, lvOf, bots, botFaults } from '../src/core/levels.js';
import { levelMap, withLevel } from '../src/ui/levels.js';
import { deepGame, MAP } from '../src/ui/deep/workshop.js';
import { AT } from '../src/ui/deep/workshop_art.js';
import { prng, goodLevels, goodLine, frame, run } from './deep_help.mjs';

const LV = [1, 2, 3], ALL5 = [1, 2, 3, 4, 5], THEMES = ['', 'city'], dice = (n) => prng(n);
const three = (level, grade, theme, rnd) => W.storiesFor(level, theme, null, rnd).map((story, i) => W.makeCase({ level, grade, theme, no: i + 1, story, rnd }));
let pool = null; const SEEDS = +(process.env.SEEDS || 1), FROM = +(process.env.FROM || 0);
/** The same pile of cases for all tests: 3 levels, 4 grades, both houses, 3 cases each (72; more with SEEDS). */
const cases = (_, f) => { if (!pool) { pool = []; for (const level of LV) for (const grade of [6, 7, 8, 9]) for (const theme of THEMES) for (let s = FROM; s < FROM + SEEDS; s++) three(level, grade, theme, dice(level * 1000 + grade * 100 + s * 7919 + (theme ? 50 : 0))).forEach((c) => pool.push([c, level, grade, theme])); } for (const x of pool) f(...x); };

test('the workshop: rows, idea texts and stories', () => {
  assert.equal(W.LEVELS.length, 5); goodLevels(W.LEVELS); assert.ok(W.LEVELS.every((r) => r.en.length <= 16));
  for (const lv of ALL5) for (const city of [false, true]) assert.ok(W.STORIES.filter((s) => s.lv === lv && !!s.city === city).length >= 3, `three stories for level ${lv}`);
  for (const s of W.STORIES) { if (s.introB) goodLine(s.introB, 90); goodLine(s.intro.replace('{P}', 'Anna'), 80); goodLine(s.say, 70); assert.ok(W.FORMS[s.form]); assert.ok(!/—/.test(s.q + s.intro + s.say)); }
  assert.equal(new Set(W.STORIES.map((s) => s.id)).size, W.STORIES.length); assert.ok(W.HELPER.en && W.HELPER.vi);
});
test('the workshop: every case has exactly one evening, before and after the note, and every sentence is needed', () => {
  cases(3, (c, level) => {
    const f1 = W.fitting(c.clues, c.m), given = level === 0 ? [] : c.fixed.map((h) => [h, c.e]), one = W.fitting(c.clues, c.m, given); assert.ok(f1.length >= one.length); assert.deepEqual(one, [c.e]); assert.ok(c.clues.every((q) => q.s(c.e, 0, c.m)), 'true in the strictest reading');
    assert.ok(c.no === 1 ? c.fixed.length === 1 : !c.fixed.length); assert.ok(c.clues.length <= 7 && c.clues.some((q) => !q.meta && !q.fix), 'two sentences have to be read together'); assert.ok(c.rounds >= 1, 'no guessing');
    assert.equal(!!c.note, c.no === 2); if (c.note) { assert.deepEqual(W.fitting(c.clues2, c.m2), [c.e2]); assert.notDeepEqual(c.e, c.e2); assert.ok(c.clues2.every((q) => q.s(c.e2, 0, c.m2))); assert.equal(c.clues.filter((q, i) => q !== c.clues2[i]).length, 1, 'one sentence is corrected'); assert.equal(c.clues2[c.note.old], c.note.clue); if (level === 1) assert.deepEqual(c.e.slice(0, 6), c.e2.slice(0, 6), 'only the last hour'); }
    c.clues.forEach((q, i) => { if (q.meta) return; const a = W.fitting(c.clues.filter((_, k) => k !== i), c.m, given).length > 1, b = c.note && W.fitting(c.clues2.filter((_, k) => k !== i), c.m2).length > 1; assert.ok(a || b, `needed: ${q.text}`); });
  });
});

// A second reader: makes sense of the English alone (names, rooms, times by pattern) and must find the same evening.
const NUMS = { six: -1, seven: 0, eight: 1, nine: 2, ten: 3, eleven: 4 }, N = '(six|seven|eight|nine|ten|eleven)';
function reader(text, c, m) {
  const people = c.people.map((p) => p.name), rooms = [...c.rooms.map((r) => `the ${r.en}`)], low = text.toLowerCase().replace(/^(when|while|as|at|by|before|after|until|from|it was|the|for|nobody|neither|apart|there|in)\b/, (x) => x);
  const find = (list) => { const o = []; for (let k = 0; k < low.length; k++) list.forEach((w, i) => { if (low.startsWith(w.toLowerCase(), k)) o.push({ i, k }); }); return o; }, acts = c.acts ? find(c.acts.map((a) => a.en)).map((x) => x) : [], R = [...find(rooms), ...acts].sort((a, b) => a.k - b.k).map((x) => x.i), P = find(people).map((x) => x.i), p = P[0], r = R[0], q = P[1], z = R[1];
  const hall = /hall clock|clock in the hall/.test(low), off = hall ? m.shift : 0, half = low.match(new RegExp(`half past ${N}`)), h = half ? NUMS[half[1]] - off : -9, span = low.match(new RegExp(`from ${N} to ${N}`)), oc = low.match(new RegExp(`${N} o'clock`)) || low.match(new RegExp(`struck ${N}`)), t = oc ? NUMS[oc[1]] - off : -9, lamp = /lamp went out/.test(low), L = m.lamp;
  const is = (e, a, b, k) => k >= 0 && k < 3 && e[k * 3 + a] === b, cnt = (e, a, b) => [0, 1, 2].filter((k) => is(e, a, b, k)).length, H = [0, 1, 2], free = (e, k, b) => H.every((a) => !is(e, a, b, k)), upto = (e, a, b, n) => n > 0 && H.every((k) => k >= n || is(e, a, b, k));
  if (/^(it was half past \w+ when |at half past \w+, )?the lamp (suddenly )?went out( at half past \w+)?\.$/.test(low) || (hall && !P.length)) return null;
  if (/same room|one room/.test(low)) return (e) => cnt(e, p, e[p]) === 3;
  if (/changed places|swapped rooms/.test(low)) return (e) => e[(t - 1) * 3 + p] === e[t * 3 + q] && e[(t - 1) * 3 + q] === e[t * 3 + p];
  if (/only one who|except|apart from/.test(low)) return (e) => cnt(e, p, r) > 0 && H.every((a) => a === p || !cnt(e, a, r));
  if (/twice as long/.test(low)) return (e) => cnt(e, p, r) === 2 && cnt(e, p, z) === 1; if (/two hours in .*only one in/.test(low)) return (e) => cnt(e, p, r) === 2 && cnt(e, p, z) === 1; if (/one hour in .*two hours in/.test(low)) return (e) => cnt(e, p, r) === 1 && cnt(e, p, z) === 2;
  if (/empty until|nobody had been|had been empty/.test(low)) return (e) => H.every((k) => k >= t || free(e, k, r)) && is(e, p, r, t);
  if (/neither|both .* somewhere else/.test(low)) return (e) => !is(e, p, r, h) && !is(e, q, r, h);
  if (/had already left|had left/.test(low)) { const [first, then] = /^by the time|^when/.test(low) ? [q, p] : [p, q]; return (e) => H.some((k) => is(e, first, r, k) && H.some((g) => g > k && is(e, then, r, g))); }
  if (/since seven|had (already )?been in .* for (an hour|two hours)\.$/.test(low) && oc) return (e) => upto(e, p, r, t);
  if (/went to .* after .* had been/.test(low) || /was in .* after .* was in/.test(low)) return (e) => H.some((k) => is(e, p, z, k) && H.some((g) => g > k && is(e, p, r, g)));
  if (/had been .* before|had spent an hour|was in .* before .* went to|first and to .* later/.test(low)) return (e) => H.some((k) => is(e, p, r, k) && H.some((g) => g > k && is(e, p, z, g)));
  if (lamp) {
    if (/an hour (after|before) the lamp/.test(low)) return (e) => is(e, p, r, L + (/an hour after/.test(low) ? 1 : -1)); if (/nobody/.test(low)) return (e) => free(e, L, r); if (/had (already )?finished/.test(low)) return (e) => !is(e, p, r, L) && H.some((k) => k < L && is(e, p, r, k)); if (/not started|hadn't started/.test(low)) return (e) => H.every((k) => k > L || !is(e, p, r, k));
    if (/until the lamp/.test(low)) return (e) => upto(e, p, r, L + 1); if (/wasn't|was not/.test(low)) return (e) => !is(e, p, r, L); return (e) => is(e, p, r, L);
  }
  if (/never|at all|didn't go into/.test(low)) return (e) => !cnt(e, p, r); if (/two hours/.test(low)) return (e) => cnt(e, p, r) >= 2;
  if (span) return (e) => H.every((k) => k < NUMS[span[1]] || k >= NUMS[span[2]] || is(e, p, r, k));
  if (/didn't leave|did not leave|until/.test(low)) return (e) => upto(e, p, r, t);
  if (/empty|nobody/.test(low)) return (e) => free(e, h, r); if (half) return (e) => (/was not|wasn't/.test(low) ? !is(e, p, r, h) : is(e, p, r, h));
  if (/ went (from|to)| left /.test(low)) return (e) => is(e, p, r, t - 1) && is(e, p, z, t);
  if (/after nine o'clock|finished the evening/.test(low)) return (e) => is(e, p, r, 2); if (/before eight o'clock|started the evening/.test(low)) return (e) => is(e, p, r, 0);
  if (/when|while|^as /.test(low)) return (e) => H.some((k) => is(e, p, r, k) && is(e, q, z, k));
  throw new Error(`cannot read: ${text}`);
}
test('the workshop: a reader of the English alone finds the same evening', () => {
  const all = []; for (const a of W.PERM) for (const b of W.PERM) for (const c of W.PERM) all.push([...a, ...b, ...c]);
  const solve = (c, clues, m) => { let l = all.filter((e) => c.fixed.every((h) => [0, 1, 2].every((p) => e[h * 3 + p] === c.e[h * 3 + p]))); for (const q of clues) { const f = reader(q.text, c, m); if (f) l = l.filter(f); } return l; };
  cases(3, (c) => { assert.deepEqual(solve(c, c.clues, c.m), [c.e], c.clues.map((q) => q.text).join('\n')); if (c.note) assert.deepEqual(solve(c, c.clues2, c.m2), [c.e2], c.clues2.map((q) => q.text).join('\n')); });
});
test('the workshop: the question has one right answer, which the notebook does not say word for word', () => {
  cases(4, (c) => {
    const a = c.ask, e = c.e2, at = (h, p) => e[h * 3 + p], P = c.people.map((p) => p.name), R = c.rooms.map((r) => r.en), room = R.findIndex((r) => a.text.includes(`the ${r}`)), half = a.text.match(/half past (\w+)/), g = half ? NUMS[half[1]] : -9; let right;
    assert.ok(a.answer >= 0 && a.answer < a.options.length); assert.equal(new Set(a.options).size, a.options.length); goodLine(a.text, 130);
    const col = (r) => [0, 1, 2].map((h) => [0, 1, 2].find((p) => at(h, p) === r)).filter((p) => p !== undefined), f = c.story.form;
    if (f === 'first') right = [col(room)[0]]; if (f === 'last') right = [col(room).at(-1)]; if (f === 'never') right = [0, 1, 2].filter((p) => ![0, 1, 2].some((h) => at(h, p) === room)); if (f === 'empty') right = [0, 1, 2, 3].filter((r) => ![0, 1, 2].some((p) => at(g, p) === r));
    if (f === 'at') { const t = half ? g : NUMS[a.text.match(/(?:between|from) (\w+)/)[1]]; right = [0, 1, 2].filter((p) => at(t, p) === room); } if (f === 'hallwho') right = [0, 1, 2].filter((p) => at(g - c.m2.shift, p) === room); if (f === 'hallwhere') right = [at(g - c.m2.shift, P.findIndex((n) => a.text.includes(n)))];
    if (f === 'hallsay') { const p = P.findIndex((n) => a.text.includes(n)); right = [0, 1, 2].filter((h) => at(h, p) === room).map((h) => h + c.m2.shift); } if (f === 'whodoing') { const d = c.acts.findIndex((x) => a.text.includes(x.en)); right = [0, 1, 2].filter((p) => at(c.m2.lamp, p) === d); }
    if (f === 'doing' || f === 'hourdoing') { const p = P.findIndex((n) => a.text.includes(`was ${n}`)); right = [at(c.m2.lamp + (/an hour after/.test(a.text) ? 1 : /an hour before/.test(a.text) ? -1 : 0), p)]; } if (f === 'whiledoing') { const [x, y] = a.text.split(' while '), p = P.findIndex((n) => x.includes(n)), q = P.findIndex((n) => y.includes(n)), d = c.acts.findIndex((k) => y.includes(k.en)); right = [0, 1, 2].filter((h) => at(h, q) === d).map((h) => at(h, p)); }
    assert.equal(right.length, 1, `${a.text} ${right}`); assert.equal(a.options[a.answer], right[0], a.text);
  });
});
test('the workshop: a broken board stops at the first impossible hour, a right one runs through', () => {
  const rnd = dice(4); cases(1, (c) => {
    assert.equal(W.firstBreak(c.clues, c.e, c.m), null); const b = [...c.e]; const h = Math.floor(rnd() * 3), p = Math.floor(rnd() * 3), q = (p + 1) % 3; [b[h * 3 + p], b[h * 3 + q]] = [b[h * 3 + q], b[h * 3 + p]]; const x = W.firstBreak(c.clues, b, c.m); if (c.fixed.includes(h)) return; assert.ok(x, 'another evening breaks something'); assert.ok(x.who >= 0 && x.who < 3); assert.ok(!c.clues[x.i].meta && c.clues[x.i].vi.length > 10);
  });
  for (const level of LV) for (const theme of THEMES) { const c = W.trialCase({ level, theme }); assert.deepEqual(W.fitting(c.clues, c.m, c.fixed.map((h) => [h, c.e])), [c.e], `first try ${level}`); assert.ok(W.complete(c.e)); }
});
test('the workshop: every word can be tapped, no line is too long', () => {
  const texts = new Set(); cases(4, (c) => { c.clues.forEach((q) => texts.add(q.text)); texts.add(c.ask.text); texts.add(c.intro); texts.add(c.story.say); if (c.note) { texts.add(c.note.say); texts.add(c.note.clue.text); } });
  const bad = new Set(), max = { l: 0 }; for (const t of texts) { goodLine(t, 130); max.l = Math.max(max.l, t.length); for (const w of explain(t).unknown || []) bad.add(w); } assert.deepEqual([...bad], []);
});

// ================================================================ levels 4 and 5 (turn 153)
const NEW = [4, 5], late = []; const newCases = (f) => { if (!late.length) for (const level of NEW) for (const grade of [6, 8]) for (const theme of THEMES) for (let s = FROM; s < FROM + SEEDS * 2; s++) three(level, grade, theme, dice(level * 1000 + grade * 100 + s * 7919 + (theme ? 50 : 0))).forEach((c) => late.push([c, level, grade, theme])); for (const x of late) f(...x); };
const PERM4 = W.PERM.map((q) => [...q, 6 - q[0] - q[1] - q[2]]), EVENINGS = {}; const evenings = (n) => { if (!EVENINGS[n]) { const l = EVENINGS[n] = [], R = n === 4 ? PERM4 : W.PERM; for (const a of R) for (const b of R) for (const c of R) l.push([...a, ...b, ...c]); } return EVENINGS[n]; };
/** A second reader for levels 4 and 5: the English alone. me: who says 'I', or is the witness ('she', 'he'). */
function reader2(text, c, me) {
  const n = c.people.length, name = (p) => c.people[p].name.toLowerCase(), rep = /^(the|this) witness said that |^(she|he) (told me|added|also said) that /; let low = text.toLowerCase(); const told = rep.test(low); low = low.replace(rep, ''); if (told) low = low.replace(new RegExp(`\\b(${c.people[me].he}|${c.people[me].he === 'she' ? 'her' : 'him'})\\b`, 'g'), name(me)); else if (me >= 0) low = low.replace(/\b(i|me)\b/g, name(me));
  const find = (list) => { const o = []; for (let k = 0; k < low.length; k++) list.forEach((w, i) => { if (low.startsWith(w, k)) o.push(i); }); return o; }, [p, q] = find(c.people.map((x) => x.name.toLowerCase())), [r, z] = find(c.rooms.map((x) => `the ${x.en}`)), H = [0, 1, 2], E = H.concat(3).slice(0, n);
  const is = (e, h, k, room) => h >= 0 && h < 3 && e[h * n + k] === room, cnt = (e, k, room) => H.filter((h) => is(e, h, k, room)).length, seq = (e, a, f, b, g) => H.some((h) => is(e, h, a, f) && H.some((k) => k > h && is(e, k, b, g))), upto = (e, k, room, t) => H.every((h) => h >= t || is(e, h, k, room));
  const half = low.match(new RegExp(`half past ${N}`)), h = half ? NUMS[half[1]] : -9, oc = low.match(new RegExp(`${N} o'clock`)) || low.match(new RegExp(`struck ${N}`)), t = oc ? NUMS[oc[1]] : -9;
  if (/changed places/.test(low)) return (e) => e[(t - 1) * n + p] === e[t * n + q] && e[(t - 1) * n + q] === e[t * n + p]; if (/ window/.test(low)) { const w = c.rooms.findIndex((x) => low.includes(`the ${x.en} window`)); return (e) => H.some((k) => is(e, k, p, w) && is(e, k, q, 3)); }
  if (/^neither/.test(low)) return (e) => !is(e, h, p, r) && !is(e, h, q, r); if (/ except /.test(low)) return (e) => E.every((k) => (cnt(e, k, r) > 0) === ((k === p) === /^nobody/.test(low))); if (/ always /.test(low)) return (e) => cnt(e, p, r) === 3;
  if (/the (first|last) (person|robot) in/.test(low)) return (e) => is(e, /first/.test(low) ? 0 : 2, p, r); if (/(more|less) time in/.test(low)) return (e) => (/more/.test(low) ? cnt(e, p, r) > cnt(e, p, z) : cnt(e, p, r) < cnt(e, p, z)); if (/an hour (before|after)/.test(low) && q !== undefined && !/for an hour/.test(low)) return (e) => H.some((k) => is(e, k, p, r) && is(e, k + (/an hour before/.test(low) ? 1 : -1), q, r));
  if (/had already left/.test(low)) { const [a, b] = /^when|^by the time/.test(low) ? [q, p] : [p, q]; return (e) => seq(e, a, r, b, r); } if (/twice as long/.test(low)) return (e) => cnt(e, p, r) === 2 && cnt(e, p, z) === 1; if (/one hour in .*two hours in/.test(low)) return (e) => cnt(e, p, r) === 1 && cnt(e, p, z) === 2;
  if (/since seven|had been in .* for (an hour|two hours)\.$/.test(low)) return (e) => upto(e, p, r, t); if (/had been in .* for an hour before|had spent an hour in/.test(low)) return (e) => seq(e, p, r, p, z); if (/two hours/.test(low)) return (e) => cnt(e, p, r) >= 2;
  if (/didn't go into .* until/.test(low)) return (e) => is(e, 2, p, r) && !is(e, 0, p, r) && !is(e, 1, p, r); if (/didn't go into .* after nine/.test(low)) return (e) => !is(e, 2, p, r); if (/never|at all/.test(low)) return (e) => !cnt(e, p, r); if (/until/.test(low)) return (e) => upto(e, p, r, t);
  if (/after nine o'clock|finished the evening/.test(low)) return (e) => is(e, 2, p, r); if (/before eight o'clock|started the evening/.test(low)) return (e) => is(e, 0, p, r); if (h >= 0) return (e) => is(e, h, p, r); if (/came into .* after/.test(low)) return (e) => seq(e, q, r, p, r); if (z === undefined && / before /.test(low)) return (e) => seq(e, p, r, q, r); if (z === undefined && / after /.test(low)) return (e) => seq(e, q, r, p, r);
  if (/ went to .* after .* went to/.test(low)) return (e) => seq(e, p, z, p, r); if (/ before .* went to/.test(low)) return (e) => seq(e, p, r, p, z); if (/ went from | left |had gone from/.test(low)) return (e) => is(e, t - 1, p, r) && is(e, t, p, z); if (/when|while/.test(low)) return (e) => H.some((k) => is(e, k, p, r) && is(e, k, q, z)); throw new Error(`cannot read: ${text}`);
}
const fixedOk = (c, hs) => (e) => hs.every((h) => c.people.every((_, p) => e[h * c.people.length + p] === c.e[h * c.people.length + p]));
/** All readings of the notebook of level 4: [who tells, evening]; hours: how many of them are told about. */
const tellers = (c, clues, page, hs, not, hours = 3) => c.people.flatMap((w, i) => { const mine = clues.filter((q) => q.page === page); if (i === not || mine.some((q) => q.text.includes(w.name)) || (c.tell === 'rep' && !new RegExp(`\\b(${w.he}|${w.he === 'she' ? 'her' : 'him'})\\b`, 'i').test(mine.map((q) => q.text).join(' ')))) return []; let l = evenings(3).filter(fixedOk(c, hs)); for (const q of clues) l = l.filter(reader2(q.text, c, q.page === undefined ? -1 : i)); return [...new Set(l.map((e) => String(e.slice(0, hours * 3))))].map((e) => [i, e]); });
test('the workshop: level 4 has one teller and one evening, read by a second reader from the English alone', () => {
  newCases((c, level) => { if (level !== 4) return; const text = c.clues.map((q) => q.text).join('\n'), me = c.m.me[0];
    if (!c.note) { assert.deepEqual(tellers(c, c.clues, 0, c.fixed, -1), [[me, String(c.e)]], text); assert.equal(c.writer, me); }
    else { assert.equal(c.no, 2); assert.deepEqual(tellers(c, c.clues, 0, [], -1, 2), [[me, String(c.e.slice(0, 6))]], text); assert.deepEqual(tellers(c, c.clues2, 1, [0, 1], me), [[c.m2.me[1], String(c.e)]], c.clues2.map((q) => q.text).join('\n')); assert.notEqual(me, c.m2.me[1]); assert.equal(c.writer, me); if (/writer|witness/.test(c.ask.text)) { assert.match(c.ask.text, /The first (writer|witness)/, 'two pages: which of the two writers?'); assert.equal(c.ask.hour, 2); } }
    for (const [clues, m] of c.note ? [[c.clues, c.m], [c.clues2, c.m2]] : [[c.clues, c.m]]) { assert.ok(clues.every((q) => q.s(c.e, 0, m)), 'true in the strictest reading'); assert.equal(W.firstBreak(clues, c.e, m, c.note && clues === c.clues ? 2 : 3), null); assert.ok(clues.length >= 2 && clues.length <= 6 && c.rounds >= 1); }
    // another teller: the film stops, or she is called by her name
    for (const w of [0, 1, 2]) if (w !== me) assert.ok(W.notWriter(c.clues, 0, w, c.people, c.tell === 'rep') || !evenings(3).filter(fixedOk(c, c.fixed)).some((e) => c.clues.every((q) => q.t(e, 0, { ...c.m, me: [w] }))), 'another teller is impossible'); if (c.no === 3) assert.ok([0, 1, 2].some((w) => w !== me && !W.notWriter(c.clues, 0, w, c.people, c.tell === 'rep')), 'in the last case two people can be the teller at first sight'); });
});
test('the workshop: level 5, one evening for each word, the wrong word does not fit, the last case has two endings', () => {
  newCases((c, level) => { if (level !== 5) return; const say = (w) => c.clues.map((q) => W.textOf(q, { ...c.m, word: w })), solve = (w, hs) => { let l = evenings(4).filter(fixedOk(c, hs)); for (const s of say(w)) l = l.filter(reader2(s, c, c.letter.from)); return l; }, r = c.m.word;
    assert.deepEqual(solve(r, c.fixed), [c.e], say(r).join('\n')); assert.equal(c.people.length, 4); assert.ok(W.complete(c.e, 3)); const words = say(r).join(' ').split(' ').length; assert.ok(words <= 64 && c.clues.length <= 7, `${words} words`);
    if (c.no === 1) { assert.equal(c.fixed.length, 1); assert.deepEqual(solve(1 - r, c.fixed), [], 'the other word does not fit the hour that is there'); } else { assert.deepEqual(solve(1 - r, []), [c.e2]); assert.notDeepEqual(c.e, c.e2); }
    if (c.no === 2) assert.ok(c.note && c.m2.word === 1 - r && c.note.say.toLowerCase().includes(`"${c.twin.twin.words[1 - r].toLowerCase()}"`)); if (c.no === 3) { assert.equal(c.ends.length, 2); assert.notEqual(...c.ends.map((x) => x.ask.options[x.ask.answer])); assert.equal(c.ends[0].ask.text, c.ends[1].ask.text); assert.ok(words >= 40); c.ends.forEach((x) => assert.deepEqual(W.truthOf(c, { word: x.word }), x.e)); }
    assert.ok([[c.e, c.m], [c.e2, c.no === 1 ? c.m : { ...c.m, word: 1 - r }]].every(([e, m]) => c.clues.every((q) => q.s(e, 0, m))), 'true in the strictest reading'); for (const p of c.quiet) assert.ok(!say(r).join(' ').includes(c.people[p].name)); });
});
test('the workshop: levels 4 and 5, one right answer, known words, short lines, the first tries', () => {
  const texts = new Set(); newCases((c, level) => {
    for (const [a, e] of c.ends ? c.ends.map((x) => [x.ask, x.e]) : [[c.ask, c.e2]]) { const n = c.people.length, H = [0, 1, 2], E = c.people.map((_, i) => i), at = (h, p) => e[h * n + p], room = c.rooms.findIndex((r) => a.text.includes(`the ${r.en}`)), half = a.text.match(/half past (\w+)/), g = half ? NUMS[half[1]] : -9, col = H.map((h) => E.find((p) => at(h, p) === room)).filter((p) => p !== undefined), f = c.story.form; let right;
      if (f === 'at') right = E.filter((p) => at(g, p) === room); if (f === 'first') right = [col[0]]; if (f === 'last') right = [col.at(-1)]; if (f === 'never') right = E.filter((p) => !col.includes(p)); if (f === 'mywhere') right = [at(g, c.writer)]; if (f === 'quiet') { const p = E.find((k) => a.text.includes(c.people[k].name)); assert.ok(c.quiet.includes(p)); right = [at(g, p)]; }
      if (f === 'next') { const k = H.filter((h) => at(h, c.writer) === room).at(-1); right = [H.filter((h) => h > k).map((h) => E.find((p) => at(h, p) === room)).find((p) => p !== undefined)]; } if (f === 'saying') { const s = a.text.match(/"(.+)"/)[1]; right = E.filter((p) => !s.includes(c.people[p].name) && reader2(s, c, p)(e)); }
      assert.deepEqual([...new Set(right)], [a.options[a.answer]], `${a.text} ${right}`); assert.equal(new Set(a.options).size, a.options.length); texts.add(a.text); assert.ok(a.vi.length > 10); if (['at', 'quiet'].includes(f)) assert.ok(!c.fixed.includes(g), 'the answer does not stand in the hour that is there'); }
    for (const q of c.clues.concat(c.clues2)) { (q.texts || [q.text]).forEach((s) => texts.add(s)); assert.ok(q.vi.length > 10 && q.vi.length < 170, q.vi); assert.ok(q.text.length <= 104, q.text); } texts.add(c.intro); texts.add(c.story.say); if (c.note) texts.add(c.note.say); void level; });
  for (const level of NEW) for (const theme of THEMES) for (const grade of [6, 8]) { const c = W.trialCase({ level, theme, grade }), n = c.people.length; c.clues.forEach((q) => (q.texts || [q.text]).forEach((s) => texts.add(s))); texts.add(c.intro); assert.ok(c.clues.every((q) => q.s(c.e, 0, c.m))); if (level === 4) assert.deepEqual(tellers(c, c.clues, 0, [0, 1], -1), [[0, String(c.e)]]); else { const l = (w) => evenings(4).filter(fixedOk(c, [0, 1])).filter((e) => c.clues.every((q) => reader2(W.textOf(q, { word: w }), c, 3)(e))); assert.deepEqual([l(1), l(0)], [[c.e], []]); } assert.equal(n, level === 5 ? 4 : 3); }
  const bad = new Set(); for (const t of texts) { goodLine(t, 135); for (const w of explain(t).unknown || []) bad.add(w); } assert.deepEqual([...bad], []);
});

// ---------------------------------------------------------------- players on the real board
const VISITS = +(process.env.VISITS || 8), lvl = (level, o = {}) => ({ id: 'workshop', level, grade: 6, rows: W.LEVELS, st: lvOf({}, 'workshop', 5), helper: false, first: false, ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], one = (l, rnd) => l[Math.floor(rnd() * l.length)];
const EVEN = []; for (const a of W.PERM) for (const b of W.PERM) for (const c of W.PERM) EVEN.push([...a, ...b, ...c]);
const seenIn = (e, p, r) => [0, 1, 2].some((h) => e[h * 3 + p] === r);
/** Which rooms a sentence names together with which doll, without any word of time. */
function mentions(q, c) { const out = []; let p = -1; const low = q.text.toLowerCase(), names = c.people.map((x) => x.name.toLowerCase()), rooms = c.rooms.map((r) => `the ${r.en}`), acts = (c.acts || []).map((a) => a.en); if (/not|never|nobody|neither|n't|empty/.test(low)) return out; const at = []; [[names, 'p'], [rooms, 'r'], [acts, 'r']].forEach(([l, k]) => l.forEach((w, i) => { const x = low.indexOf(w); if (x >= 0) at.push([x, k, i]); })); for (const [, k, i] of at.sort((a, b) => a[0] - b[0])) if (k === 'p') p = i; else if (p >= 0) out.push([p, i]); return out; }
/** What a player puts into the house. right: how the sentences are really meant. */
const PLAYERS = {
  reader: (c, clues, m, e) => e, child: (c, clues, m, e, rnd) => { if (rnd() > 0.22) return e; const b = [...e], h = rnd() < 0.5 ? 1 : 2, k = Math.floor(rnd() * 3), q = (k + 1) % 3; [b[h * 3 + k], b[h * 3 + q]] = [b[h * 3 + q], b[h * 3 + k]]; return b; },
  random: (c, clues, m, e, rnd) => one(EVEN, rnd), blind: (c, clues, m, e, rnd) => { const all = clues.flatMap((q) => mentions(q, c)), l = EVEN.filter((x) => all.every(([p, r]) => seenIn(x, p, r))); return one(l.length ? l : EVEN, rnd); },
  half: (c, clues, m, e, rnd) => { const mine = clues.filter((q) => q.meta || rnd() < 0.5), l = EVEN.filter((x) => mine.every((q) => q.t(x, 0, m))); return one(l, rnd); },
};
/** Levels 4 and 5: what a player builds, as { e (the evening), w (who tells, or the word) }. */
const thing = (c, noted) => (c.tell ? (noted ? c.m2 : c.m).me[noted ? 1 : 0] : c.pick === 'free' ? -1 : (noted ? c.m2 : c.m).word), LATE = {
  reader: (c, g, e, rnd) => { const w = thing(c, g.noted), k = w < 0 ? Math.floor(rnd() * 2) : w; return { w: k, e: w < 0 ? W.truthOf(c, { word: k }) : e }; },
  child: (c, g, e, rnd) => { const r = LATE.reader(c, g, e, rnd), x = rnd(), n = c.people.length; if (x < 0.78) return r; if (x < 0.86 && c.tell) return { ...r, w: one([0, 1, 2].filter((p) => p !== r.w && !(g.page && p === g.m.me[0])), rnd) }; const h = one([0, 1, 2].filter((k) => k < g.hours && !g.locked.includes(k)), rnd), b = [...r.e], k = Math.floor(rnd() * n), q = (k + 1) % n; [b[h * n + k], b[h * n + q]] = [b[h * n + q], b[h * n + k]]; return { ...r, e: b }; },
  random: (c, g, e, rnd) => ({ w: one(ways(c, g), rnd), e: one(evenings(c.people.length).filter(fixed2(c, g)), rnd) }),
  blind: (c, g, e, rnd) => { const teller = c.tell ? one(ways(c, g).filter((w) => !g.clues.some((q) => q.page === g.page && q.names.includes(w))), rnd) : c.letter.from, w = c.tell ? teller : one([0, 1], rnd), n = c.people.length, all = g.clues.flatMap((q) => mentions({ text: W.textOf(q, { ...g.m, word: w }).replace(/^(The|This) witness said that |^(She|He) (told me|added|also said) that /, '').replace(/\b(I|me)\b/g, c.people[teller].name) }, c)), l = evenings(n).filter(fixed2(c, g)).filter((x) => all.every(([p, r]) => [0, 1, 2].some((h) => x[h * n + p] === r))); return { w, e: one(l.length ? l : evenings(n), rnd) }; },
  half: (c, g, e, rnd) => { const mine = g.clues.filter(() => rnd() < 0.5), all = []; for (const w of ways(c, g)) { const M = c.tell ? { ...g.m, me: g.page ? [g.m.me[0], w] : [w] } : { ...g.m, word: w }; if (c.tell && mine.some((q) => q.page === g.page && q.names.includes(w))) continue; for (const x of evenings(c.people.length).filter(fixed2(c, g))) if (mine.every((q) => q.t(x, 0, M))) all.push({ w, e: x }); } return all.length ? one(all, rnd) : LATE.random(c, g, e, rnd); },
}, ways = (c, g) => (c.tell ? [0, 1, 2].filter((p) => !(g.page && p === g.m.me[0])) : c.pick === 'flip' ? [g.m.word] : [0, 1]), fixed2 = (c, g) => fixedOk(c, g.locked);
const answers = { reader: (a) => a.answer, child: (a, c, rnd) => (rnd() < 0.92 ? a.answer : 0), random: (a, c, rnd) => Math.floor(rnd() * a.options.length), blind: (a, c, rnd) => { if (a.type !== 'who') return Math.floor(rnd() * a.options.length); const r = c.rooms.findIndex((x) => a.text.includes(`the ${x.en}`)), l = r < 0 || c.people.length > 3 ? a.options : [0, 1, 2].filter((p) => seenIn(c.e2, p, r)); const k = a.options.indexOf(one(l.length ? l : [0, 1, 2], rnd)); return Math.max(0, k); }, half: (a, c, rnd) => (rnd() < 0.5 ? a.answer : Math.floor(rnd() * a.options.length)) };
/** One visit. touch: only taps. The seconds of a child: she reads (about 11 letters a second), thinks 2.4 s for each sentence, needs 1.3 s for each doll; after a broken film she goes over the notebook again, faster. */
function visit(name, rnd, o = {}) {
  const g = deepGame(rnd, lvl(o.level || 1, o)), touch = !!o.touch, tap = (b) => { g.down(...mid(b)); g.up(...mid(b)); g.click(...mid(b)); }, wait = (s) => run(g, s, 0.1), go = () => { if (touch) g.click(280, 530); else g.key('Enter'); }, slow = name === 'child', NEWL = (o.level || 1) > 3, pace = NEWL ? 8 : 11, read = (s) => { if (slow) wait(s.length / pace); }; let t = 0, guard = 0, plans = 0, cases = 0;
  const upd = g.update; g.update = (dt, h) => { t += dt; upd(dt, h); }; if (name === 'still') { wait(600); return { goal: false, clean: false, skill: false, t: 600, g }; }
  while (!g.done() && guard++ < 400) {
    if (o.frames) frame(g, t); wait(0.5); if (g.over) continue; if (g.phase === 'intro' || g.phase === 'note' || g.phase === 'after') { if (g.phase === 'intro') { read(g.c.intro); cases += 1; } if (g.phase === 'note') read(g.c.note.say); if (g.phase === 'after') wait(slow ? 2 : 0); if (g.phase !== 'film') go(); continue; }
    if (g.phase === 'why') { read(g.clues[g.brk.i].text + g.clues[g.brk.i].vi); if (slow) wait(2); go(); continue; } if (g.phase === 'film') { wait(0.5); continue; }
    if (g.phase === 'ask') { read(g.c.ask.text); if (slow) wait(3.5); const a = answers[name](g.c.ask, g.c, rnd); if (touch) g.click(...mid(AT.options(g.c.ask.options.length)[a])); else g.key('Digit' + (a + 1)); continue; }
    if (g.given && W.complete(g.b, g.hours)) { wait(0.4); if (touch) tap(AT.low(g.n, g.level).play); else g.key('Space'); continue; }
    if (slow && (!g.noted || g.page) && !g.given) for (const q of g.clues) wait(g.wrongsNow ? q.text.length / 16 : q.text.length / pace + 3); else if (slow) for (const q of g.clues) wait(NEWL ? q.text.length / 16 + 0.6 : 1.6); plans += 1; if (o.first && g.trial && g.level === 3 && !touch) g.key('KeyH');
    const e = g.noted ? g.c.e2 : g.c.e, n = g.n, plan = NEWL ? LATE[name](g.c, g, e, rnd) : null, want = plan ? plan.e : PLAYERS[name](g.c, g.clues, g.m, e, rnd), low = AT.low(n, g.level);
    if (plan && !(g.c.twin && g.c.pick === 'flip')) { let k = 0; while ((g.c.tell ? g.m.me[g.page] : g.m.word) !== plan.w && k++ < 4) { if (touch) tap(k % 2 || !g.spot ? low.hall : g.spot); else g.key('KeyH'); wait(slow ? 1.2 : 0.05); } assert.equal(g.c.tell ? g.m.me[g.page] : g.m.word, plan.w); }
    for (let h = 0; h < g.hours; h++) { if (g.locked.includes(h)) continue; if (touch) tap(AT.tabs[h]); else g.key('Digit' + (7 + h)); wait(0.1); for (let p = 0; p < n; p++) if (g.b[h * n + p] !== want[h * n + p]) { if (touch) { if (g.sel !== p) tap(low.faces[p]); tap(AT.rooms[want[h * n + p]]); } else { g.key('Digit' + (p + 1)); g.key('Key' + g.rooms[want[h * n + p]].key); } wait(slow ? 1.3 : 0.05); } }
    assert.ok(W.complete(g.b, g.hours), 'every place'); wait(0.2); if (touch) tap(low.play); else g.key('Space'); assert.equal(g.phase, 'film');
  }
  const r = g.done(); assert.ok(r, 'the visit ends'); return { ...r, t, g, plans, cases };
}
const SETS = new Map(), setOf = (level, grade, rnd) => { const k = `${level}|${grade}`, n = Math.min(60, Math.max(4, VISITS >> 1)); if (!SETS.has(k)) SETS.set(k, []); const l = SETS.get(k); if (l.length < n) l.push(visit('reader', prng(l.length * 91 + level * 7 + grade), { level, grade }).g.made); return one(l, rnd); };
test('the workshop: the players of the plan on the real board, visits of 4 to 8 minutes', () => {
  const only = process.env.ONLY ? [+process.env.ONLY] : ALL5; for (const level of only) for (const grade of [6, 8]) {
    const rates = bots((name, rnd) => visit(name, rnd, { level, grade, cases: setOf(level, grade, rnd) }), VISITS >> 1, ['random', 'blind', 'half', 'reader', 'child'], level * 10 + grade); if (process.env.SHOW) console.log(level, grade, JSON.stringify(rates));
    assert.deepEqual(botFaults(rates, { child: [VISITS < 200 ? 0.7 : 0.85, 1], ...(VISITS < 400 ? { random: [0, 0.05], blind: [0, 0.1], half: [0, 0.35] } : {}) }), []); assert.deepEqual([rates.reader.clean, rates.reader.skill], [1, 1]); assert.ok(rates.half.clean < 0.1);
    let sum = 0, max = 0; const long = []; const n = Math.max(4, VISITS >> 2); for (let i = 0; i < n; i++) { const v = visit('child', prng(i * 31 + level), { level, grade, cases: setOf(level, grade, prng(i)) }); sum += v.t; max = Math.max(max, v.t); long.push(v.t); } if (process.env.SHOW) console.log('   minutes', (sum / n / 60).toFixed(1), 'longest', (max / 60).toFixed(1), 'over 8:', long.filter((x) => x > 480).length, 'of', n); assert.ok(sum / n > 200 && sum / n < 440, `${(sum / n / 60).toFixed(1)} minutes`); assert.ok(max < (VISITS > 200 ? 600 : 510), `${(max / 60).toFixed(1)} minutes`);
  }
  assert.equal(visit('still', prng(1)).goal, false);
});
test('the workshop: keys only and taps only, both houses, all pictures', () => {
  for (const level of ALL5) for (const touch of [false, true]) for (const theme of THEMES) { const r = visit('reader', prng(level * 5 + touch), { level, touch, theme, first: true, frames: true, grade: touch ? 8 : 6 }); assert.equal(r.score, 120); assert.ok(r.clean && r.skill && r.goal); assert.equal(r.id, 'lantern_case'); assert.equal(r.asked, 6); assert.equal(r.right, 6); assert.ok(r.seen.filter((x) => /^w_/.test(x)).length === 3 && !r.miss.length); const v = visit('blind', prng(level + 40), { level, touch, theme, frames: true }); assert.ok(v.score <= 80 && v.miss.length > 0 && v.miss.every((x) => /^[kq]_/.test(x))); }
});
test('the workshop: placing, changing places, the hours, slips, dragging', () => {
  const g = deepGame(prng(3), lvl(1)); run(g, 1); g.key('Enter'); run(g, 0.5); const h = g.h, K = (k) => { g.key(k); run(g, 0.05); }; assert.equal(g.phase, 'build'); assert.equal(g.locked.length, 1);
  K('Digit1'); K('KeyA'); assert.equal(g.b[h * 3], 0); assert.equal(g.sel, 1); K('ArrowDown'); K('Enter'); assert.equal(g.b[h * 3 + 1], 1); K('KeyA'); assert.equal(g.b[h * 3 + 2], 0); assert.equal(g.b[h * 3], -1, 'the room was full: the other doll goes out'); assert.equal(g.sel, 0); K('KeyL'); assert.equal(g.changes, 2 - 1, 'moving somebody away is one change, her next place is free or one');
  run(g, 2); const n = g.changes; K('Digit1'); K('KeyK'); assert.deepEqual([g.b[h * 3], g.b[h * 3 + 1]], [1, 2], 'they change places'); assert.equal(g.changes, n + 1); K('Digit1'); K('KeyL'); assert.equal(g.changes, n + 1, 'a slip of the finger is put right for nothing'); K('Backspace'); assert.equal(g.b[h * 3], -1);
  K('Space'); assert.equal(g.phase, 'build', 'no film with empty places'); assert.ok(g.tip); K(`Digit${7 + g.locked[0]}`); const was = [...g.b]; K('Digit1'); K('KeyG'); K('KeyA'); assert.deepEqual(g.b, was, 'a given hour stays'); const f = [0, 1, 2].filter((x) => !g.locked.includes(x)); g.key(`Digit${7 + h}`); g.key('Digit1'); g.key('KeyG');
  const row = (x) => g.b.slice(x * 3, x * 3 + 3), a = row(f[0]), b = row(f[1]); g.down(...mid(AT.tabs[f[0]])); g.drag(...mid(AT.tabs[f[1]])); g.up(...mid(AT.tabs[f[1]])); g.click(...mid(AT.tabs[f[1]])); assert.deepEqual([row(f[0]), row(f[1])], [b, a], 'two hours change places'); const o = f[0]; g.click(...mid(AT.tabs[o])); g.down(...mid(AT.faces[2])); g.drag(300, 300); frame(g); g.drag(...mid(AT.rooms[2])); g.up(...mid(AT.rooms[2])); g.click(...mid(AT.rooms[2])); assert.equal(g.b[o * 3 + 2], 2, 'dragged into the room'); g.click(...mid(g.lines[1])); assert.ok(g.ticks[1]); frame(g);
});
test('the workshop: three wrong films show the evening, the helper, leaving, old records', () => {
  const g = deepGame(prng(9), lvl(2)); run(g, 1); g.key('Enter'); run(g, 0.5); for (let k = 0; k < 3; k++) { const e = g.c.e; for (let h = 0; h < 3; h++) for (let p = 0; p < 3; p++) if (!g.locked.includes(h)) g.b[h * 3 + p] = e[h * 3 + (p + 1) % 3]; g.key('Space'); run(g, 9); assert.equal(g.phase, 'why'); assert.ok(g.brk.h !== g.locked[0]); frame(g); g.key('Enter'); run(g, 0.5); } assert.deepEqual(g.b, g.c.e); g.key('Space'); run(g, 11); assert.equal(g.phase, 'ask'); assert.equal(g.right, 0); g.key(`Digit${g.c.ask.answer + 1}`); assert.equal(g.right, 1); assert.equal(g.done(), null, 'leaving in the middle pays nothing');
  for (const level of LV) { const r = visit('reader', prng(level), { level, helper: true }); assert.ok(r.goal && !r.skill && r.helper); assert.ok(r.g.c.fixed.length === 1); }
  const p = { mini: { best: { lantern_case: 60 }, play: { lantern_case: 3 } } }, st = lvOf(p, 'workshop', 5); assert.equal(st.top, 1); const w = withLevel(deepGame(prng(4), lvl(1, { first: true })), 'workshop', lvl(1, { first: true })); frame(w); run(w, 1); frame(w); w.key('Enter'); run(w, 1); assert.equal(w.phase, 'intro'); assert.match(w.title, /Màn 1/); const r = { ...visit('reader', prng(2)), level: 1, helper: false }; delete r.g; const f = finish(p, 'workshop', 5, 1, r); assert.equal(f.opened, 2); assert.equal(p.mini.best.lantern_case, 60); assert.equal(lvOf(p, 'workshop', 5).top, 2);
  for (const theme of THEMES) for (const top of [1, 3]) { const s = lvOf({ mini: { lv: { workshop: { top, stars: [3, 2, 0], got: [7, 3, 0], pts: [150, 120, 0] } } } }, 'workshop', 5), m = levelMap(W.LEVELS, s, { ...MAP, scene: (c, t) => MAP.scene(c, t, theme), name: 'Leo' }); const said = frame(m).join(' '); for (const row of W.LEVELS) assert.ok(said.includes(row.en), row.en); }
  // the stories of the next visit are others
  const ids = (x) => x.filter((k) => /^w_/.test(k)), a = visit('reader', prng(1)), next = W.storiesFor(1, '', { ...lvOf({}, 'workshop', 5), seen: a.seen }, prng(5)).map((x) => `w_${x.id}`); assert.equal(next.filter((x) => ids(a.seen).includes(x)).length, 0);
});
test('the workshop: level 4 and 5 on the board: the teller, the second page, the fourth friend, the little word, three wrong films, helper', () => {
  const go = (g, k, s = 0.1) => { g.key(k); run(g, s); }, begin = (level, o = {}) => { const g = deepGame(prng(o.seed || 21), lvl(level, o)); run(g, 1); go(g, 'Enter', 0.5); assert.equal(g.phase, 'build'); return g; }, fill = (g, e) => { for (let h = 0; h < g.hours; h++) if (!g.locked.includes(h)) { go(g, `Digit${7 + h}`); for (let p = 0; p < g.n; p++) if (g.b[h * g.n + p] !== e[h * g.n + p]) { go(g, `Digit${p + 1}`); go(g, `Key${g.rooms[e[h * g.n + p]].key}`); } } }, pass = (g) => { let k = 0; while (g.phase !== 'build' && k++ < 60) { if (g.phase === 'ask') go(g, `Digit${g.c.ask.answer + 1}`, 0.6); else if (g.phase === 'film') run(g, 1); else go(g, 'Enter', 0.5); run(g, 0.3); } };
  // level 4: nobody chosen: no film; the face can be dragged into the slot; the second page is not from the first teller
  const g = begin(4); fill(g, g.c.e); go(g, 'Space'); assert.equal(g.phase, 'build'); assert.match(g.tip.vi, /Ai là/); frame(g); const p = g.c.m.me[0]; g.down(...mid(g.low.faces[p])); g.drag(300, 400); g.drag(...mid(g.spot)); g.up(...mid(g.spot)); g.click(...mid(g.spot)); run(g, 0.1); assert.equal(g.m.me[0], p); go(g, 'Space', 12); assert.equal(g.phase, 'ask'); pass(g); assert.equal(g.at, 1); assert.equal(g.hours, 2);
  g.click(...mid(AT.tabs[2])); run(g, 0.1); go(g, 'Digit1'); go(g, 'KeyG'); assert.ok(g.b.slice(6).every((r) => r < 0), 'the last hour is closed'); while (g.m.me[0] !== g.c.m.me[0]) go(g, 'KeyH'); fill(g, g.c.e); go(g, 'Space', 9); assert.equal(g.phase, 'note'); frame(g); go(g, 'Enter', 0.5); assert.equal(g.page, 1); assert.deepEqual(g.locked, [0, 1]); assert.deepEqual(g.b.slice(0, 6), g.c.e.slice(0, 6)); const seenBy = new Set(); for (let k = 0; k < 4; k++) { go(g, 'KeyH'); seenBy.add(g.m.me[1]); } assert.ok(!seenBy.has(g.m.me[0]) && seenBy.size === 2);
  // a wrong teller is told by the sentence, three wrong films show everything
  for (let k = 0; k < 3; k++) { while (g.m.me[1] === g.c.m2.me[1]) go(g, 'KeyH'); if (g.b[6] < 0) fill(g, g.c.e); go(g, 'Space', 12); assert.equal(g.phase, 'why'); frame(g); go(g, 'Enter', 0.5); } assert.deepEqual(g.m.me, g.c.m2.me); assert.deepEqual(g.b, g.c.e); go(g, 'Space', 12); assert.equal(g.phase, 'ask');
  // level 5: the last friend goes into the last room by herself, which is no change; the word is needed; the free word gives a free board
  const q = begin(5, { seed: 5 }), h = q.h, e = q.c.e; for (let k = 0; k < 3; k++) { go(q, `Digit${k + 1}`); go(q, `Key${q.rooms[e[h * 4 + k]].key}`); } assert.deepEqual(q.b.slice(h * 4, h * 4 + 4), e.slice(h * 4, h * 4 + 4)); assert.equal(q.changes, 0); fill(q, e); go(q, 'Space'); assert.equal(q.phase, 'build'); assert.match(q.tip.vi, /chữ/); frame(q); q.click(...mid(q.spot)); run(q, 0.1); assert.equal(q.m.word, 0); go(q, 'KeyH'); assert.equal(q.m.word, 1); if (q.m.word === q.c.m.word) go(q, 'KeyH'); go(q, 'Space', 12); assert.equal(q.phase, 'why', 'the wrong word'); go(q, 'Enter', 0.5); go(q, 'KeyH'); go(q, 'Space', 12); assert.equal(q.phase, 'ask'); pass(q); assert.equal(q.at, 1);
  go(q, 'KeyH'); assert.equal(q.m.word, q.c.m.word, 'no other word here'); fill(q, q.c.e); go(q, 'Space', 12); assert.equal(q.phase, 'note'); frame(q); go(q, 'Enter', 0.5); assert.equal(q.m.word, 1 - q.c.m.word); fill(q, q.c.e2); go(q, 'Space', 12); assert.equal(q.phase, 'ask'); const n = q.changes; pass(q); assert.equal(q.at, 2);
  go(q, 'KeyH'); fill(q, q.c.ends[0].e); go(q, 'KeyH'); fill(q, q.c.ends[1].e); assert.equal(q.changes, n, 'after another word every change is free'); go(q, 'Space', 12); assert.equal(q.phase, 'ask'); frame(q); go(q, `Digit${q.c.ends[1].ask.answer + 1}`, 0.6); assert.ok(q.good); const s = frame(q); assert.ok(q.c.twin.twin.words.every((w) => s.includes(w.toLowerCase())), 'both endings are shown'); run(q, 12); assert.equal(q.phase, 'after', 'the two pictures stay until she goes on'); assert.equal(q.done(), null);
  for (const level of NEW) for (const theme of THEMES) { const r = visit('reader', prng(level), { level, theme, helper: true }); assert.ok(r.goal && !r.skill && r.helper); assert.equal(r.g.c.fixed.length, 1); }
  const old = lvOf({ mini: { best: { lantern_case: 90 }, lv: { workshop: { top: 3, stars: [7, 7, 1], got: [7, 7, 1], pts: [150, 120, 90] } } } }, 'workshop', 5); assert.ok(old.top >= 3 && old.stars.length === 5, 'a save of the time with three levels');
});
const go2 = (g, code, s = 0.6) => { g.key(code); run(g, s, 0.1); };
test('the workshop, second reader: an hour before the next room, and no case of over 8 minutes', () => {
  // 'had been in the lab for an hour before he went into the workshop': the two rooms follow each other; both endings of a letter have to be true in this way
  const P = W.folkOf('', 5), R = W.HOUSES.village.rooms, rnd = prng(5); let seen = 0; for (let i = 0; i < 400; i++) { const e = [0, 1, 2].flatMap(() => [0, 1, 2, 3].map((r) => [rnd(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1])), c = W.TOLD.hadbeen(e, { P, R, n: 4, me: -1, how: 'I', rnd }); if (!c) continue; seen++; assert.ok(c.s(e, 0)); const p = c.who, [f, r] = R.map((q, k) => [c.text.indexOf(q.en), k]).filter(([k]) => k >= 0).sort((a, b) => a[0] - b[0]).map((x) => x[1]), away = [0, 1, 2, 3].find((k) => k !== f && k !== r), b = [f, away, r].flatMap((room) => { const rest = [0, 1, 2, 3].filter((k) => k !== room); return [0, 1, 2, 3].map((q) => (q === p ? room : rest.pop())); }); assert.ok(c.t(b, 0) && !c.s(b, 0), c.text); }
  assert.ok(seen > 100); assert.ok(!W.STORIES.some((s) => /Nobody wrote/.test(s.q)), 'one person writes the letter');
  // a slow child: after four and a half minutes the evening is shown after the second wrong film (before that: after the third)
  for (const [t, given] of [[0, false], [300, true]]) { const q = deepGame(prng(4), lvl(4)); run(q, 2, 0.1); go2(q, 'Enter'); q.t = t; for (let k = 0; k < 2; k++) { const w = (q.c.writer + 1) % 3; q.b = [...q.c.e]; q.m = { ...q.m, me: [w] }; go2(q, 'Space', 14); assert.equal(q.phase, 'why'); go2(q, 'Enter'); } assert.equal(q.given, given); }
});
