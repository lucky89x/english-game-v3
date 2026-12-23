// The Clock Workshop, levels 1-3 (src/core/deep/workshop.js, src/ui/deep/workshop.js). VISITS=2000 for the long run of the bots.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/core/deep/workshop.js';
import { explain } from '../src/core/explain.js';
import { finish, lvOf, bots, botFaults } from '../src/core/levels.js';
import { levelMap, withLevel } from '../src/ui/levels.js';
import { deepGame, MAP } from '../src/ui/deep/workshop.js';
import { AT } from '../src/ui/deep/workshop_art.js';
import { prng, goodLevels, goodLine, frame, run } from './deep_help.mjs';

const LV = [1, 2, 3], THEMES = ['', 'city'], dice = (n) => prng(n);
const three = (level, grade, theme, rnd) => W.storiesFor(level, theme, null, rnd).map((story, i) => W.makeCase({ level, grade, theme, no: i + 1, story, rnd }));
let pool = null; const SEEDS = +(process.env.SEEDS || 1), FROM = +(process.env.FROM || 0);
/** The same pile of cases for all tests: 3 levels, 4 grades, both houses, 3 cases each (72; more with SEEDS). */
const cases = (_, f) => { if (!pool) { pool = []; for (const level of LV) for (const grade of [6, 7, 8, 9]) for (const theme of THEMES) for (let s = FROM; s < FROM + SEEDS; s++) three(level, grade, theme, dice(level * 1000 + grade * 100 + s * 7919 + (theme ? 50 : 0))).forEach((c) => pool.push([c, level, grade, theme])); } for (const x of pool) f(...x); };

test('the workshop: rows, idea texts and stories', () => {
  assert.equal(W.LEVELS.length, 3); goodLevels(W.LEVELS); assert.ok(W.LEVELS.every((r) => r.en.length <= 16));
  for (const lv of LV) for (const city of [false, true]) assert.ok(W.STORIES.filter((s) => s.lv === lv && !!s.city === city).length >= 3, `three stories for level ${lv}`);
  for (const s of W.STORIES) { goodLine(s.intro.replace('{P}', 'Anna'), 80); goodLine(s.say, 70); assert.ok(W.FORMS[s.form]); assert.ok(!/—/.test(s.q + s.intro + s.say)); }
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

// ---------------------------------------------------------------- players on the real board
const VISITS = +(process.env.VISITS || 8), lvl = (level, o = {}) => ({ id: 'workshop', level, grade: 6, rows: W.LEVELS, st: lvOf({}, 'workshop', 3), helper: false, first: false, ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], one = (l, rnd) => l[Math.floor(rnd() * l.length)];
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
const answers = { reader: (a) => a.answer, child: (a, c, rnd) => (rnd() < 0.92 ? a.answer : 0), random: (a, c, rnd) => Math.floor(rnd() * a.options.length), blind: (a, c, rnd) => { if (a.type !== 'who') return Math.floor(rnd() * a.options.length); const r = c.rooms.findIndex((x) => a.text.includes(`the ${x.en}`)), l = r < 0 ? [0, 1, 2] : [0, 1, 2].filter((p) => seenIn(c.e2, p, r)); return a.options.indexOf(one(l.length ? l : [0, 1, 2], rnd)); }, half: (a, c, rnd) => (rnd() < 0.5 ? a.answer : Math.floor(rnd() * a.options.length)) };
/** One visit. touch: only taps. The seconds of a child: she reads (about 11 letters a second), thinks 2.4 s for each sentence, needs 1.3 s for each doll; after a broken film she goes over the notebook again, faster. */
function visit(name, rnd, o = {}) {
  const g = deepGame(rnd, lvl(o.level || 1, o)), touch = !!o.touch, tap = (b) => { g.down(...mid(b)); g.up(...mid(b)); g.click(...mid(b)); }, wait = (s) => run(g, s, 0.1), go = () => { if (touch) g.click(280, 530); else g.key('Enter'); }, slow = name === 'child', read = (s) => { if (slow) wait(s.length / 11); }; let t = 0, guard = 0, plans = 0, cases = 0;
  const upd = g.update; g.update = (dt, h) => { t += dt; upd(dt, h); }; if (name === 'still') { wait(600); return { goal: false, clean: false, skill: false, t: 600, g }; }
  while (!g.done() && guard++ < 400) {
    if (o.frames) frame(g, t); wait(0.5); if (g.over) continue; if (g.phase === 'intro' || g.phase === 'note' || g.phase === 'after') { if (g.phase === 'intro') { read(g.c.intro); cases += 1; } if (g.phase === 'note') read(g.c.note.say); if (g.phase === 'after') wait(slow ? 2 : 0); if (g.phase !== 'film') go(); continue; }
    if (g.phase === 'why') { read(g.clues[g.brk.i].text + g.clues[g.brk.i].vi); if (slow) wait(2); go(); continue; } if (g.phase === 'film') { wait(0.5); continue; }
    if (g.phase === 'ask') { read(g.c.ask.text); if (slow) wait(3.5); const a = answers[name](g.c.ask, g.c, rnd); if (touch) g.click(...mid(AT.options(g.c.ask.options.length)[a])); else g.key('Digit' + (a + 1)); continue; }
    if (g.given && W.complete(g.b)) { wait(0.4); if (touch) tap(AT.play); else g.key('Space'); continue; }
    if (slow && !g.noted) for (const q of g.clues) wait(g.wrongs ? q.text.length / 20 : q.text.length / 11 + 3); else if (slow) for (const q of g.clues) wait(1.6); plans += 1; if (o.first && g.trial && g.level === 3 && !touch) g.key('KeyH');
    const e = g.noted ? g.c.e2 : g.c.e, want = PLAYERS[name](g.c, g.clues, g.m, e, rnd);
    for (let h = 0; h < 3; h++) { if (g.locked.includes(h)) continue; if (touch) tap(AT.tabs[h]); else g.key('Digit' + (7 + h)); wait(0.1); for (let p = 0; p < 3; p++) if (g.b[h * 3 + p] !== want[h * 3 + p]) { if (touch) { if (g.sel !== p) tap(AT.faces[p]); tap(AT.rooms[want[h * 3 + p]]); } else { g.key('Digit' + (p + 1)); g.key('Key' + g.rooms[want[h * 3 + p]].key); } wait(slow ? 1.3 : 0.05); } }
    assert.ok(W.complete(g.b), 'nine places'); wait(0.2); if (touch) tap(AT.play); else g.key('Space'); assert.equal(g.phase, 'film');
  }
  const r = g.done(); assert.ok(r, 'the visit ends'); return { ...r, t, g, plans, cases };
}
const SETS = new Map(), setOf = (level, grade, rnd) => { const k = `${level}|${grade}`, n = Math.min(60, Math.max(4, VISITS >> 1)); if (!SETS.has(k)) SETS.set(k, []); const l = SETS.get(k); if (l.length < n) l.push(visit('reader', prng(l.length * 91 + level * 7 + grade), { level, grade }).g.made); return one(l, rnd); };
test('the workshop: the players of the plan on the real board, visits of 4 to 8 minutes', () => {
  const only = process.env.ONLY ? [+process.env.ONLY] : LV; for (const level of only) for (const grade of [6, 8]) {
    const rates = bots((name, rnd) => visit(name, rnd, { level, grade, cases: setOf(level, grade, rnd) }), VISITS >> 1, ['random', 'blind', 'half', 'reader', 'child'], level * 10 + grade); if (process.env.SHOW) console.log(level, grade, JSON.stringify(rates));
    assert.deepEqual(botFaults(rates, { child: [VISITS < 200 ? 0.7 : 0.85, 1], ...(VISITS < 400 ? { random: [0, 0.05], blind: [0, 0.1], half: [0, 0.35] } : {}) }), []); assert.deepEqual([rates.reader.clean, rates.reader.skill], [1, 1]); assert.ok(rates.half.clean < 0.1);
    let sum = 0, max = 0; const n = Math.max(4, VISITS >> 2); for (let i = 0; i < n; i++) { const v = visit('child', prng(i * 31 + level), { level, grade, cases: setOf(level, grade, prng(i)) }); sum += v.t; max = Math.max(max, v.t); } if (process.env.SHOW) console.log('   minutes', (sum / n / 60).toFixed(1), 'longest', (max / 60).toFixed(1)); assert.ok(sum / n > 200 && sum / n < 440, `${(sum / n / 60).toFixed(1)} minutes`); assert.ok(max < 510, `${(max / 60).toFixed(1)} minutes`);
  }
  assert.equal(visit('still', prng(1)).goal, false);
});
test('the workshop: keys only and taps only, both houses, all pictures', () => {
  for (const level of LV) for (const touch of [false, true]) for (const theme of THEMES) { const r = visit('reader', prng(level * 5 + touch), { level, touch, theme, first: true, frames: true, grade: touch ? 8 : 6 }); assert.equal(r.score, 120); assert.ok(r.clean && r.skill && r.goal); assert.equal(r.id, 'lantern_case'); assert.equal(r.asked, 6); assert.equal(r.right, 6); assert.ok(r.seen.filter((x) => /^w_/.test(x)).length === 3 && !r.miss.length); const v = visit('blind', prng(level + 40), { level, touch, theme, frames: true }); assert.ok(v.score <= 80 && v.miss.length > 0 && v.miss.every((x) => /^[kq]_/.test(x))); }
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
  const p = { mini: { best: { lantern_case: 60 }, play: { lantern_case: 3 } } }, st = lvOf(p, 'workshop', 3); assert.equal(st.top, 1); const w = withLevel(deepGame(prng(4), lvl(1, { first: true })), 'workshop', lvl(1, { first: true })); frame(w); run(w, 1); frame(w); w.key('Enter'); run(w, 1); assert.equal(w.phase, 'intro'); assert.match(w.title, /Màn 1/); const r = { ...visit('reader', prng(2)), level: 1, helper: false }; delete r.g; const f = finish(p, 'workshop', 3, 1, r); assert.equal(f.opened, 2); assert.equal(p.mini.best.lantern_case, 60); assert.equal(lvOf(p, 'workshop', 3).top, 2);
  for (const theme of THEMES) for (const top of [1, 3]) { const s = lvOf({ mini: { lv: { workshop: { top, stars: [3, 2, 0], got: [7, 3, 0], pts: [150, 120, 0] } } } }, 'workshop', 3), m = levelMap(W.LEVELS, s, { ...MAP, scene: (c, t) => MAP.scene(c, t, theme), name: 'Leo' }); assert.ok(frame(m).includes('Who was where?')); }
  // the stories of the next visit are others
  const ids = (x) => x.filter((k) => /^w_/.test(k)), a = visit('reader', prng(1)), next = W.storiesFor(1, '', { ...lvOf({}, 'workshop', 3), seen: a.seen }, prng(5)).map((x) => `w_${x.id}`); assert.equal(next.filter((x) => ids(a.seen).includes(x)).length, 0);
});
