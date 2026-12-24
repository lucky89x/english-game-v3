// Torchlight Tag with levels (core/deep/torch.js, ui/deep/torch.js): node --test tests/game_torch_levels.test.mjs
// 1 the rows and the texts; 2 level 2: a second reader who knows only the sentence and the map; 3 level 3: a second reader who knows only the words and the picture;
// levels 4 and 5 the same way (the plan, the finished clue); then players made of rules on the real board; whole visits with keys and with a finger, with mistakes; the minutes. VISITS=2000 plays the full number of visits; SHOW=1 prints; ONLY=2 one level.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/torch.js';
import { deepGame, MAP } from '../src/ui/deep/torch.js';
import { AT } from '../src/ui/deep/torch_art.js';
import { TILES, spotAt } from '../src/ui/deep/torch_art2.js';
import { holds } from '../src/core/torch.js';
import { torchGame } from '../src/ui/torch.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { withLevel, HEAR_HIT, levelMap } from '../src/ui/levels.js';
import { explain } from '../src/core/explain.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const N = +process.env.VISITS || 200, GRADES = [6, 8], SHOW = !!process.env.SHOW, on = (l) => !process.env.ONLY || +process.env.ONLY === l, pick = (l, r) => l[Math.floor(r() * l.length) % l.length];
const lvl = (level, grade = 6, o = {}) => ({ id: 'torch', level, grade, rows: S.ROWS, st: lvOf({}, 'torch', 5), helper: false, first: false, ...o });

test('torch levels: the rows, the helper, the map, the names', () => {
  goodLevels(S.ROWS); assert.equal(S.ROWS.length, 5); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length <= 130); assert.equal(MAP.title, '🔦 Torchlight Tag');
  for (const open of [0, 5]) { const st = lvOf(open ? { mini: { lv: { torch: { top: 5, stars: [3, 2, 1, 1, 0], got: [7, 3, 1, 1, 0], pts: [90, 80, 70, 88, 0] } } } } : {}, 'torch', 5), m = levelMap(S.ROWS, st, { ...MAP, name: 'Robin' }); frame(m, 1); assert.ok(m.info()); }
});

// ---------------------------------------------------------------- level 2. The second reader: the sentence as plain text, the map as a child sees it: [kind, x] in three parts, two ways over the stream, two through the hedge.
const NP = { 'the bridge': 'bridge', 'the stepping stones': 'stones', 'the fallen log': 'log', 'the gate': 'gate', 'the big branch': 'branch', 'the two lamps': 'lamps' }, GO = /(?:over|across|along|through|under|between) (the bridge|the stepping stones|the fallen log|the gate|the big branch|the two lamps)/g;
function readWay(text, map) {
  const see = [0, 1, 2].map((z) => map.things.filter((t) => t.z === z).map((t) => ({ kind: t.kind, x: t.x, i: t.i })).sort((a, b) => a.x - b.x)), xOf = (np) => { const id = NP[np]; for (const p of [0, 1]) { const i = map.open[p].indexOf(id); if (i >= 0) return { part: p, x: S.OPEN[i] }; } assert.fail(`${np} is not on the map: ${text}`); };
  let part = 0, x = 280, done = []; const no = [];      // which ways he took, which he did not
  for (const m of text.matchAll(GO)) { const before = text.slice(0, m.index), clause = before.slice(Math.max(before.lastIndexOf('.'), before.lastIndexOf(', but'), 0)), not = /(didn't go|wanted to go|Instead of going|would have gone|neither|nor|was going to run) *$/.test(before.trimEnd() + ' ') || /(didn't go|wanted to go|Instead of going|would have gone|went neither .* nor|was going to run)\s*$/.test(before); (not ? no : done).push({ ...xOf(m[1]), clause }); }
  const far = /went as far as (the [a-z ]+?),/.exec(text); if (far) { const w = xOf(far[1]); part = 1; x = w.x; }
  else { for (const w of done) { assert.ok(w.part + 1 > part, 'the ways come in the right order: ' + text); part = w.part + 1; x = w.x; } if (/crossed the stream, but|had crossed the stream, /.test(text)) part = Math.max(part, 1); }
  if (/our side/.test(text)) { part = 0; assert.equal(done.length, 0, text); } const row = see[part]; let list = row, m; const turn = /turned to (?:her|his) (left|right)|turn to my (left|right)/.exec(text); if (turn) { const L = (turn[1] || turn[2]) === 'left'; list = row.filter((o) => (L ? o.x < x : o.x > x)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)); }
  if ((m = /between the (\w+) and the (\w+)\.$/.exec(text))) { const hit = []; for (let i = 0; i + 1 < row.length; i++) if ([row[i].kind, row[i + 1].kind].sort().join() === [m[1], m[2]].sort().join()) hit.push([part, i + 0.5, 'between']); return hit; }
  if ((m = /(behind|in front of) the (\w+) next to it/.exec(text))) { const no2 = /would be (?:behind|in front of) the (\w+) if/.exec(text)[1], a = list.filter((o) => o.kind === no2); assert.equal(a.length, 1, text); const at = row.filter((o) => o.kind === m[2] && Math.abs(o.i - a[0].i) === 1); assert.ok(at.every((o) => list.includes(o)), 'on the side to which he turned: ' + text); return at.map((o) => [part, o.i, m[1]]); }
  if ((m = /(behind|in front of) the (\w+) that is (farther from|nearer to) (the [a-z ]+)\./.exec(text))) { const q = xOf(m[4]).x, two = row.filter((o) => o.kind === m[2]).sort((a, b) => Math.abs(a.x - q) - Math.abs(b.x - q)); assert.equal(two.length, 2, text); const o = m[3] === 'nearer to' ? two[0] : two[1]; assert.ok(Math.abs(Math.abs(two[0].x - q) - Math.abs(two[1].x - q)) > 60); return [[part, o.i, m[1]]]; }
  if ((m = /(?:ran past|passed) the (\w+).*(behind|in front of) the next (\w+)\.$/.exec(text))) { const i = list.findIndex((o) => o.kind === m[1]); assert.ok(i >= 0 && list.filter((o) => o.kind === m[1]).length === 1, text); const o = list.slice(i + 1).find((q) => q.kind === m[3]); return o ? [[part, o.i, m[2]]] : []; }
  m = /(behind|in front of) the (first |second )?(\w+)\.$/.exec(text); assert.ok(m, text); const same = list.filter((o) => o.kind === m[3]), hit = m[2] ? [same[m[2] === 'first ' ? 0 : 1]].filter(Boolean) : same; if (m[2]) assert.ok(same.length > 1); return hit.map((o) => [part, o.i, m[1]]);
}
const place = (map, n) => { const s = map.spots[n]; return [s.z, s.i, { front: 'in front of' }[s.rel] || s.rel]; };
/** The new sentence after "Wait!": from the place where the hat lies. */
function readMove(text, map, from, was) {
  const [z, i, rel] = from, at = (p, k) => map.things.filter((t) => t.z === p && t.kind === k), here = map.things.find((t) => t.z === z && t.i === i); let m; if (/the other side of the (\w+)/.test(text)) { assert.equal(/other side of the (\w+)/.exec(text)[1], here.kind); return [[z, i, rel === 'behind' ? 'in front of' : 'behind']]; }
  if ((m = /(behind|in front of) the (\w+) next to this (\w+)\.$/.exec(text))) { assert.equal(m[3] === 'one' ? m[2] : m[3], here.kind); return at(z, m[2]).filter((t) => Math.abs(t.i - i) === 1).map((t) => [z, t.i, m[1]]); }
  const go = [...text.matchAll(GO)]; assert.equal(go.length, 1, text); const part = [0, 1].find((p) => map.open[p].includes(NP[go[0][1]])), back = /come back|gone back/.test(text), to = back ? part : part + 1; assert.equal(back ? z - 1 : z + 1, to, text); assert.ok(was.includes(NP[go[0][1]]) || !back, text); m = /(behind|in front of) the (\w+)\.$/.exec(text); return at(to, m[2]).map((t) => [to, t.i, m[1]]);
}
test('torch level 2: a second reader walks every sentence to exactly one place, the same one as the game; good English, his or her side always said', () => {
  const kinds = {}; let long = '';
  for (const grade of GRADES) for (let i = 0; i < 400; i++) {
    const nt = S.makeNight(grade, null, prng(i * 11 + grade)); assert.equal(nt.tasks.length, 8); assert.equal(new Set(nt.tasks.map((w) => w.who.name)).size, 8); assert.equal(nt.tasks.filter((w) => w.move).length, 4); assert.ok(nt.tasks.slice(0, 3).every((w) => !w.move));
    for (const m of nt.maps) { for (const a of m.spots) for (const b of m.spots) if (a.n < b.n) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 44, 'room for a finger'); }
    for (const w of nt.tasks) if (w.move) assert.equal(w.who.head, 'hat', 'the hat that he leaves behind');
    const robin = S.robinWay(grade, nt.maps[1], prng(i)); for (const w of [...nt.tasks, { ...robin, map: 1 }]) {
      const map = nt.maps[w.map], hit = readWay(w.text, map); assert.equal(hit.length, 1, `${hit.length} places: ${w.text}`); assert.deepEqual(hit[0], place(map, w.end), w.text); goodLine(w.text, 172); if (w.text.length > long.length) long = w.text; for (const s of w.text.match(/\b(left|right)\b/g) || []) assert.match(w.text, new RegExp(`(his|her|my) ${s}`)); kinds[grade + w.frame] = (kinds[grade + w.frame] || 0) + 1;
      assert.ok(w.marks.length >= 1); for (const q of w.marks) assert.ok(w.text.toLowerCase().includes(q.toLowerCase()), `${q} | ${w.text}`); assert.equal(w.path.at(-1)[2], 'end');
      if (w.move) { const h = readMove(w.move.text, map, place(map, w.end), [...map.open[0], ...map.open[1]]); assert.equal(h.length, 1, w.move.text); assert.deepEqual(h[0], place(map, w.move.end), w.move.text); assert.notEqual(w.move.end, w.end); goodLine(w.move.text, 140); for (const q of w.move.marks) assert.ok(w.move.text.includes(q), q); }
      // a wrong place: one line, true, without the place itself
      for (const moved of w.move ? [false, true] : [false]) { const e = moved ? w.move.end : w.end; for (const s of map.spots) if (s.n !== e) { const r = S.whyNot(map, { ...w, moved }, s); goodLine(r.line, 100); if (!w.robin) assert.ok(r.marks.length, `${w.frame} ${w.text} | ${r.line}`); assert.ok(!r.line.toLowerCase().includes(S.tag(map.spots[e])) || s.kind !== map.spots[e].kind || s.i !== map.spots[e].i || s.z === map.spots[e].z, r.line); } }
    }
  }
  assert.ok(Object.values(kinds).every((n) => n > 60), JSON.stringify(kinds)); if (SHOW) console.log(long.length, long);
});
test('torch level 2: half a sentence is not enough: other places fit the last words, or the other hand', () => {
  for (const grade of GRADES) { let n = 0, like = 0; for (let i = 0; i < 200; i++) { const nt = S.makeNight(grade, null, prng(i * 5 + grade)); for (const w of nt.tasks) { n++; const e = nt.maps[w.map].spots[w.end]; like += nt.maps[w.map].spots.filter((s) => s.n !== w.end && s.rel === e.rel && (s.kind === e.kind || e.rel === 'between')).length; assert.ok(w.lures.length > 0); } } assert.ok(like / n > 1.3, `${like / n}`); }
  const st = { seen: ['a1', 'a2', 'a3', 'a5'], miss: ['a7'] }; let first = 0; for (let i = 0; i < 60; i++) first += S.makeNight(6, st, prng(i)).tasks.some((w) => w.frame === 'a7'); assert.equal(first, 60, 'what was missed comes back');
});

// ---------------------------------------------------------------- level 3. The second reader: what somebody says as plain text, the camp as a list of what can be seen.
const SEEN = { 'glasses': (f) => f.glasses, 'a cap': (f) => f.head === 'cap', 'caps': (f) => f.head === 'cap', 'a woolly hat': (f) => f.head === 'hat', 'woolly hats': (f) => f.head === 'hat', 'a striped scarf': (f) => f.scarf === 'stripes', 'striped scarves': (f) => f.scarf === 'stripes', 'a spotted scarf': (f) => f.scarf === 'spots', 'spotted scarves': (f) => f.scarf === 'spots' };
const DO = { 'reading a book': ['read'], 'eating a sandwich': ['eatS'], 'eating an apple': ['eatA'], 'playing the violin': ['violin'], 'playing the guitar': ['guitar', 'guitar_a'], 'painting a picture': ['paint', 'paint_a'], 'drinking juice': ['drink', 'drink_a'], 'talking on the phone': ['phone', 'phone_a'], 'holding a lantern': ['lantern', 'lantern_a', 'lantern_b'], 'blowing bubbles': ['bubbles'], 'making a cake': ['cake'], juggling: ['juggle'] };
const STATE = [[/already put on (?:my|his|her) woolly hat/, 'hat_a'], [/just taken off (?:my|his|her) woolly hat/, 'hat_b'], [/already opened (?:my|his|her) umbrella/, 'umbrella_a'], [/n't opened (?:my|his|her) umbrella yet/, 'umbrella_b'], [/already turned on (?:my|his|her) lantern/, 'lantern_a'], [/n't turned on (?:my|his|her) lantern yet/, 'lantern_b'], [/almost finished (?:my|his|her) picture/, 'paint_a'], [/n't started (?:my|his|her) picture yet/, 'paint_b'], [/just put on (?:my|his|her) glasses/, 'glasses_a'], [/just taken off (?:my|his|her) glasses/, 'glasses_b'], [/still holding (?:my|his|her) balloon/, 'balloon_a'], [/just lost (?:my|his|her) balloon/, 'balloon_b'], [/n't drunk (?:my|his|her) juice yet/, 'drink_a'], [/already drunk all (?:my|his|her) juice/, 'drink_b'], [/still playing (?:my|his|her) guitar/, 'guitar_a'], [/stopped playing (?:my|his|her) guitar/, 'guitar_b'], [/still talking on the phone/, 'phone_a'], [/run out of battery|can't use (?:his|her) phone/, 'phone_b'], [/still wearing (?:my|his|her) scarf/, 'scarf_a'], [/lent (?:my|his|her) scarf to a rabbit/, 'scarf_b']];
/** true or false of one part of a sentence; fox: whom we take for the fox (a name, or null). */
function check(part, f, cast, fox) {
  const p = part.replace(/^Although /, '').replace(/\.$/, ''), by = (n) => { const x = cast.find((g) => g.name === n); assert.ok(x, `${n} is not in the camp`); return x; }; let m; const who = cast.find((g) => p.startsWith(g.name + ' ')) || f, beside = (a, b) => a.seat.row === b.seat.row && Math.abs(a.seat.i - b.seat.i) === 1;
  if ((m = /^(\w+) isn't telling the truth$/.exec(p))) return by(m[1]).name === fox; if ((m = /^(\w+) is telling the truth$/.exec(p))) return by(m[1]).name !== fox; if ((m = /^[Ee]ither (\w+) or (\w+) is the fox$/.exec(p))) return [by(m[1]).name, by(m[2]).name].includes(fox);
  if ((m = /^(\w+) and I are both wearing (.+)$/.exec(p))) return SEEN[m[2]](by(m[1])) && SEEN[m[2]](f); if ((m = /^[Nn]either (\w+) nor I am wearing (.+)$/.exec(p))) return !SEEN[m[2]](by(m[1])) && !SEEN[m[2]](f); if ((m = /^[Nn]obody here is wearing (.+)$/.exec(p))) return cast.every((g) => !SEEN[m[1]](g));
  if ((m = /^I'm the only one here with (.+)$/.exec(p))) return SEEN[m[1]](f) && cast.filter((g) => SEEN[m[1]](g)).length === 1; if ((m = /^If I took off my (glasses|cap|woolly hat), nobody here would be wearing (?:one|any)$/.exec(p))) { const k = { glasses: 'glasses', cap: 'a cap', 'woolly hat': 'a woolly hat' }[m[1]]; return SEEN[k](f) && cast.filter((g) => SEEN[k](g)).length === 1; }
  if ((m = /^I'm (not )?sitting next to (\w+)$/.exec(p))) return beside(f, by(m[2])) !== !!m[1]; if ((m = /^I'm sitting in the (front|back) row$/.exec(p))) return (m[1] === 'back') === (f.seat.row === 1);
  for (const [re, act] of STATE) if (re.test(p)) return who.act === act; if ((m = /(?:'m| is)( not|n't)? wearing (.+)$/.exec(p))) { assert.ok(SEEN[m[2]], p); return SEEN[m[2]](who) !== !!m[1]; } m = /(?:'m| is) (.+)$/.exec(p); assert.ok(m && DO[m[1]], p); return DO[m[1]].includes(who.act);
}
const halves = (f) => f.says.parts;
test('torch level 3: a second reader finds exactly one fox (or none), and exactly one wrong part; good English, everything can be seen', () => {
  const kinds = {}; let long = '';
  for (const grade of GRADES) for (let i = 0; i < 350; i++) {
    const camps = S.makeCamps(grade, prng(i * 17 + grade)); assert.deepEqual(camps.map((r) => r.cast.length), S.FRIENDS); const none = camps.filter((r) => r.fox === null).length; assert.ok(none === 1 || none === 2); assert.ok(camps.slice(0, 3).every((r) => r.fox !== null)); assert.ok(camps.slice(3, 5).some((r) => r.fox === null));
    for (const r of camps) {
      const { cast } = r, fits = [null, ...cast.map((f) => f.name)].filter((h) => cast.every((f) => halves(f).every((p) => check(p, f, cast, h)) === (f.name !== h))), fox = cast.find((f) => f.id === r.fox); assert.deepEqual(fits, [fox ? fox.name : null], cast.map((f) => `${f.name}: ${f.says.text}`).join(' | '));
      if (fox) { const bad = halves(fox).map((p, k) => [check(p, fox, cast, fox.name), k]).filter(([v]) => !v); assert.deepEqual(bad.map(([, k]) => k), [r.lie]); goodLine(S.whyFalse(fox.says.facts[r.lie], cast), 100); kinds[grade + fox.says.facts[r.lie].k] = (kinds[grade + fox.says.facts[r.lie].k] || 0) + 1; if (r.kind === 'fox') assert.equal(halves(fox).length, r.n >= 3 ? 2 : 1); }
      for (const f of cast) { goodLine(f.says.text, 114); if (f.says.text.length > long.length) long = f.says.text; assert.ok(!/^Although/.test(f.says.text) || /wearing.*, I'm not wearing/.test(f.says.text), f.says.text); if (f.act === 'glasses_b') assert.ok(!f.glasses); for (const q of f.says.facts) if (q.v && q.k !== 'act' && q.k !== 'state' && q.k !== 'row') assert.notEqual(holds(cast.find((g) => g.id === q.of), { k: 'look', v: q.v }), null); }
      assert.equal(new Set(cast.map((f) => f.name)).size, cast.length); assert.equal(new Set(cast.map((f) => f.hair + f.hairCol + f.shirt)).size, cast.length, 'no twins'); assert.ok(cast.filter((f) => f !== fox && /not wearing|only|both|neither|Nobody|nobody|next to|truth|fox/i.test(f.says.text)).length >= 1, 'somebody whose true words have to be looked at');
    }
  }
  for (const [g, need] of [[6, ['look', 'act', 'next', 'both', 'only']], [8, ['look', 'state', 'next', 'both', 'neither', 'only', 'nobody', 'lies']]]) for (const k of need) assert.ok(kinds[g + k] > 60, `${g} ${k} ${kinds[g + k]}`); if (SHOW) console.log(kinds, long.length, long);
  for (const b of ['A', 'B']) for (const l of [...S.FOXY[b], ...S.PEEP[b]]) goodLine(l, 80); for (let i = 0; i < 60; i++) { const r = S.trialCamp(i % 2 ? 6 : 8, prng(i)); assert.deepEqual(S.suspects(r.cast), [r.fox]); assert.equal(r.cast.length, 3); }
});

// ---------------------------------------------------------------- level 4. The second reader: the plan as plain text, the wood as a list of [kind, part].
const AREA = (h) => (h.r === 0 ? 'hill' : h.i < 2 ? 'beach' : 'farm');
/** The places that a piece of the plan names. */
function placesOf(np, kinds) {
  const s = np.toLowerCase(), all = S.HOLES.filter((h) => h.n < 13), get = (f) => all.filter(f).map((h) => h.n); let m;
  if (/(sit|sat|sitting) by the fire/.test(s)) return [13]; if ((m = /(?:noise on|moved on) the (hill|beach|farm)/.exec(s)) || (m = /the whole (hill|beach|farm)/.exec(s))) return get((h) => AREA(h) === m[1]);
  if ((m = /behind every (\w+) except the ones? on the (\w+)/.exec(s))) return get((h) => kinds[h.n] === m[1] && AREA(h) !== m[2]); if ((m = /everywhere on the (\w+) except behind the (tree|rock|bush|tent)(e?s)?/.exec(s))) return get((h) => AREA(h) === m[1] && kinds[h.n] !== m[2]); m = /behind every (\w+)/.exec(s); assert.ok(m, np); return get((h) => kinds[h.n] === m[1]);
}
/** The turns of a plan in their right order, from the text alone. */
function readPlan(text, kinds) {
  const p = (s) => placesOf(s, kinds), V = "(?:look|search|sit|looked|searched|sat|looking|searching|sitting)[^.,!]*?"; let m, t = text.replace(/^Wait! /, '').replace(/^(I have a new plan|I've just changed my mind)\. /, '').replace(/I won't [^.]*?, because[^.]*\. /, '').replace(/I was going to [^.]*\. /, '').replace(/^I'd [^.]*\. /, '').replace(/^Instead of [^,]*, /, '').replace(/^Instead, /, '');
  const T = (...l) => l.map(p), R = (s) => (m = new RegExp('^' + s.replaceAll('#', `(${V})`) + '$').exec(t));
  if (R("First, I'll #\\. Then I'll #\\.") || R("First, I'll #\\. Then I'll #\\. After that, I'll #\\.")) return T(...m.slice(1)); if (R("First, I'll #\\. Then I'll #, and at the end I'll #\\.")) return T(...m.slice(1)); if (R("Before I #, I'll #\\. Last of all, I'll #\\.")) return T(m[2], m[1], m[3]); if (R("I'll # after I #\\. Last of all, I'll #\\.")) return T(m[2], m[1], m[3]);
  if (R("At the end, I'll #\\. First, I'll #, and then I'll #\\.")) return T(m[2], m[3], m[1]); if (R("I'm going to #, but first I'm going to #\\. Last of all, I'll #\\.")) return T(m[2], m[1], m[3]); if (R("First, I'll #\\. Before I #, I'll #\\. Last of all, I'll #\\.")) return T(m[1], m[3], m[2], m[4]);
  if (R("First, I'll sit by the fire for two turns\\. After that, I'll #\\. At the end, I'll #\\.")) return [[13], [13], ...T(m[1], m[2])]; if (R("First, I'll #\\. While I'm #, Owl will #\\. At the end, we'll both #\\.") || R("I'll # first\\. While I'm #, Owl will #\\. As soon as we've finished, we'll both #\\.")) return [p(m[1]), [...new Set([...p(m[2]), ...p(m[3])])], p(m[4])];
  if (R("I won't # until I've #\\. I'll # last of all\\.")) return T(m[2], m[1], m[3]); if (R("I'll # as soon as I've #\\. Finally, I'll #\\.") || R("I'll # after I've #\\. Finally, I'll #\\.")) return T(m[2], m[1], m[3]); if (R("I'll # before I #\\. Finally, I'll #\\.")) return T(m[1], m[2], m[3]);
  if (R("By the time I #, I'll have # and then #\\.")) return T(m[2], m[3], m[1]); if (R("I'll # first\\. I'll # only after I've #\\.")) return T(m[1], m[3], m[2]); if (R("I'll # first\\. I won't # until I've #\\. Finally, I'll #\\.")) return T(m[1], m[3], m[2], m[4]); if (R("First of all, I'll sit by the fire for two turns\\. Then I'll #, but only after I've #\\.")) return [[13], [13], ...T(m[2], m[1])];
  if ((m = /^I heard a noise on the (\w+), so I'll look everywhere there now\. Then I'll (.*)\.$/.exec(t)) || (m = /^Something has just moved on the (\w+), so I'll look everywhere there before I (.*)\.$/.exec(t))) return T(`the whole ${m[1]}`, m[2]); if ((m = /^My feet are cold, so I'll sit by the fire now\. After that, I'll (.*)\.$/.exec(t)) || (m = /^If I don't sit by the fire now, my feet will freeze! I'll (.*) afterwards\.$/.exec(t))) return [[13], p(m[1])];
  if (R("Before I #, I'll #\\.")) return T(m[2], m[1]); if (R("I'll # as soon as I've #\\.")) return T(m[2], m[1]); if (R("First, I'll #\\. Then I'll #, but before that I'll #\\.")) return T(m[1], m[3], m[2]); if (R("I'll # first, and I won't # until I've #\\.")) return T(m[1], m[3], m[2]); assert.fail('not a plan: ' + text);
}
/** From everywhere: is there a safe way? Written again, without the function of the game. */
function reach(from, lits) { let now = new Set([from]), n = 0; for (const l of lits) { n++; const next = new Set(); for (const a of now) for (const b of S.HOLES) if ((b.n === a || S.HOLES[a].next.includes(b.n)) && !l.includes(b.n)) next.add(b.n); if (next.has(13)) return n; now = next; } return 0; }
test('torch level 4: a second reader finds the same light in every plan; there is always a safe way, and careless reading is caught; good English', () => {
  const sort = (l) => [...l].sort((a, b) => a - b), kinds = {}; let long = '', most = 0;
  for (const grade of GRADES) for (let i = 0; i < 90; i++) {
    const nt = S.makeSneak(grade, null, prng(i * 13 + grade)); assert.equal(nt.rounds.length, 8); assert.equal(nt.rounds.filter((r) => r.change).length, 3); for (const w of nt.woods) { assert.equal(w.length, 13); for (const k of S.KINDS) assert.ok(w.filter((q) => q === k).length >= 3); }
    for (const r of nt.rounds) {
      goodLine(r.text, 172); if (r.text.length > long.length) long = r.text; kinds[grade + r.frame] = (kinds[grade + r.frame] || 0) + 1; assert.deepEqual(readPlan(r.text, r.kinds).map(sort), r.lits.map(sort), r.text); assert.ok(reach(r.from, r.lits), r.text); for (const w of S.safeWays(r.from, r.lits)) { assert.equal(w.at(-1), 13); most = Math.max(most, w.length); }
      if (r.fly >= 0) assert.ok(S.safeWays(r.from, r.lits).some((w) => w.includes(r.fly))); assert.ok(r === nt.rounds[0] || S.byChance(r.from, r.lits) <= 0.16); for (const [k, t] of r.turns.entries()) { assert.ok(r.marks[k].every((q) => r.text.includes(q)), `${r.marks[k]} | ${r.text}`); for (const n of r.lits[k]) goodLine(S.whyLit(r, k, n, 'Emma'), 100); } for (const q of r.time) assert.ok(r.text.includes(q), `${q} | ${r.text}`);
      if (r.change) { const m = r.change; goodLine(m.text, 172); kinds[grade + m.frame] = (kinds[grade + m.frame] || 0) + 1; assert.deepEqual(readPlan(m.text, r.kinds).map(sort), m.lits.map(sort), m.text); assert.equal(m.at + m.lits.length, r.n); for (const w of S.safeWays(r.from, r.lits)) assert.ok(reach(w[m.at - 1], m.lits), 'the new plan leaves a way'); for (const [k] of m.turns.entries()) assert.ok(m.marks[k].every((q) => m.text.includes(q)), `${m.marks[k]} | ${m.text}`); for (const h of S.HOLES.filter((q) => q.n < 13 && S.STEPS[q.n] <= r.n - m.at && !r.lits[0].includes(q.n))) { const c = S.changeAt(r, h.n, grade, prng(i)); if (reach(h.n, c.lits)) assert.deepEqual(readPlan(c.text, r.kinds).map(sort), c.lits.map(sort)); else kinds.none = (kinds.none || 0) + 1; } }
    }
  }
  if (SHOW) console.log(kinds, long.length, long); for (const f of [...S.PLANS4.A.map((p) => '6' + p.id), ...S.PLANS4.B.filter((p) => p.id !== 'q7').map((p) => '8' + p.id), ...S.TURNS4.A.map((p) => '6' + p.id), ...S.TURNS4.B.map((p) => '8' + p.id)]) assert.ok(kinds[f] > 12, `${f} ${kinds[f]}`); assert.ok(!kinds.none, `${kinds.none} places without a way after a change`);
  for (const a of S.HOLES) { assert.ok(a.next.length >= 2 && a.next.every((n) => S.HOLES[n].next.includes(a.n))); for (const b of S.HOLES) if (a.n < b.n) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 60, 'room for a finger'); }
  const st = { seen: ['p2', 'p3'], miss: ['p7'] }; for (let i = 0; i < 30; i++) assert.ok(S.makeSneak(6, st, prng(i)).rounds.some((r) => r.frame === 'p7'), 'what was missed comes back'); for (let i = 0; i < 40; i++) { const r = S.trialSneak(i % 2 ? 6 : 8, prng(i)); assert.deepEqual(readPlan(r.text, r.kinds).map(sort), r.lits.map(sort)); assert.ok(reach(r.from, r.lits)); }
});

// ---------------------------------------------------------------- level 5. The second reader: the finished sentence as plain text, the friends as the picture shows them.
const HAIR = { 'curly hair': 'curly', 'long straight hair': 'straight', 'two plaits': 'plaits', 'short hair': 'short' }, HAS = [[/opened (?:her|his|their) umbrella/, 'umbrella', 'a'], [/turned on (?:her|his|their) lantern/, 'lantern', 'a'], [/lost (?:her|his|their) balloon/, 'balloon', 'b'], [/finished (?:her|his|their) juice/, 'drink', 'b'], [/started (?:her|his|their) picture/, 'paint', 'a'], [/taken off (?:her|his|their) glasses/, 'glasses', 'b'], [/taken off (?:her|his|their) woolly hat/, 'hat', 'b']];
function fitsText(text, f) {
  const m = /^Find (the girl|the boy|everybody|every girl|every boy) (.+)\.$/.exec(text); assert.ok(m, text); if (/girl/.test(m[1]) && f.sex !== 'girl') return false; if (/boy/.test(m[1]) && f.sex !== 'boy') return false; const one = (s) => { if (HAIR[s]) return f.hair === HAIR[s]; assert.ok(SEEN[s], `${s} | ${text}`); return !!SEEN[s](f); };
  const parts = m[2].split(/ (?:and |but )?(?=(?:with|without|in|next to|who|whose|wearing) )| (?:and )?(?=(?:reading|eating|playing|painting|drinking|talking|blowing|making) )| (?:and )?(?=juggling)/); const joined = []; for (const p of parts) { if (joined.length && /^who (is|isn't)$/.test(joined.at(-1))) joined[joined.length - 1] += ' ' + p; else joined.push(p); }
  return joined.every((p) => {
    let q; if ((q = /^(with|in|wearing|who is wearing) (.+)$/.exec(p))) return q[2].split(/ and /).every(one); if ((q = /^(without|who isn't wearing) (.+)$/.exec(p))) return q[2].split(/ or /).every((s) => !one(s)); if ((q = /^next to the (\w+)$/.exec(p))) return f.by === q[1]; if (/^whose hair is curly$/.test(p)) return f.hair === 'curly'; if (/^whose hair is long and straight$/.test(p)) return f.hair === 'straight'; if ((q = /^whose scarf is (striped|spotted)$/.exec(p))) return f.scarf === (q[1] === 'striped' ? 'stripes' : 'spots');
    if ((q = /^who (has|hasn't) (.+)$/.exec(p))) { const [, k, yes] = HAS.find(([re]) => re.test(q[2])), mine = f.scene === k ? f.state : k === 'glasses' && f.glasses ? 'a' : k === 'hat' && f.head === 'hat' ? 'a' : null; return mine !== null && (mine === yes) === (q[1] === 'has'); } const no = /^who isn't /.test(p), s = p.replace(/^who (is|isn't) /, ''); assert.ok(DO[s], `${s} | ${text}`); return DO[s].includes(f.act) !== no;
  });
}
test('torch level 5: a second reader finds with every answer exactly the friends with a star; one clue is never enough by chance; good English', () => {
  let long = '', wide = 0; const small = {};
  for (const grade of GRADES) for (let i = 0; i < 60; i++) for (const r of S.makeClues(grade, prng(i * 7 + grade))) {
    const after = r.swap ? S.swapped(r.cast, ...r.swap) : r.cast; assert.equal(r.cast.length, S.CLUES5[r.n].n); assert.equal(new Set(r.cast.map((f) => f.name)).size, r.cast.length); assert.ok(r.good.length >= 1); assert.ok(r.good.every((q) => q.facts >= r.best)); assert.ok(S.tileRows(r.pile) <= 3); assert.equal(new Set(r.pile.map((t) => t.s)).size, r.pile.length, 'no tile twice');
    for (const f of r.cast) assert.equal(f.by, r.things[f.stand.by]); for (const t of r.pile) small[t.s] = 1;
    for (const q of r.good) { const s = S.sayClue(q.tiles); goodLine(s, 100); if (s.length > long.length) long = s; assert.deepEqual(after.filter((f) => fitsText(s, f)).map((f) => f.id).sort(), [...r.ids].sort(), s); }
    if (r.swap) { const l = r.before.filter((q) => S.hits(q.tiles, after).length === r.ids.length && S.hits(q.tiles, after).every((f) => r.ids.includes(f.id))); assert.ok(l.length <= r.before.length * 0.34, 'most clues are wrong after the swap'); }
    // any clue at all: the game and the second reader agree, and the reason is a good line
    const rnd = prng(i * 3 + r.n); for (let k = 0; k < 6; k++) { let l = [pick(r.pile.filter((t) => t.t === 'head'), rnd)]; for (let z = 0; z < 20 && (S.parse(l).open || !S.parse(l).facts || (S.parse(l).facts < 2 && k % 2)); z++) { const c = r.pile.filter((t) => !l.includes(t) && S.parse([...l, t]).bad < 0); if (!c.length) break; l.push(pick(c, rnd)); } const p = S.parse(l); if (p.open || !p.facts || p.facts > 2) continue; const s = S.sayClue(l); goodLine(s, 110); const h = S.hits(l, after); assert.deepEqual(after.filter((f) => fitsText(s, f)).map((f) => f.id), h.map((f) => f.id), s); if (h.length !== r.ids.length || h.some((f) => !r.ids.includes(f.id))) { const w = S.whyClue(l, after, r.ids); goodLine(w.line, 100); wide = Math.max(wide, w.line.length); if (w.mark) assert.ok(s.includes(w.mark), `${w.mark} | ${s}`); } }
    for (let k = 0; k < 12; k++) { const l = [], n = Math.floor(rnd() * 4); for (let z = 0; z < n; z++) { const t = pick(r.pile, rnd); if (!l.includes(t) && S.parse([...l, t]).bad < 0) l.push(t); } const t = pick(r.pile, rnd); if (!l.includes(t) && S.parse([...l, t]).bad >= 0) { const s = S.notEnglish(l, t); assert.ok(s.length <= 62, s); assert.deepEqual(explain(s, new Map()).unknown, [], s); } }
  } if (SHOW) console.log(long.length, long, wide, Object.keys(small).length);
});
test('torch level 5: the small grammar takes good English and refuses the rest', () => {
  const t = { girl: S.headOf('girl'), cap: S.factTile({ k: 'look', v: 'cap' }), hair: S.factTile({ k: 'look', v: 'curly' }), read: S.factTile({ k: 'act', v: 'read' }), tent: S.factTile({ k: 'by', v: 'tent' }), open: S.factTile({ k: 'done', v: 'umbrella' }), striped: S.factTile({ k: 'whose', v: 'stripes' }) }, L = (s) => s.split('|').map((x) => t[x] || S.smallOf(x)), ok = (s) => S.parse(L(s)).bad < 0 && !S.parse(L(s)).open;
  for (const s of ['girl|with|cap', 'girl|in|cap', 'girl|with|hair|cap', 'girl|read', 'girl|who is|read', "girl|who isn't|wearing|cap", 'girl|wearing|cap', 'girl|next to|tent', 'girl|who has|open', "girl|who hasn't|open", 'girl|whose|striped', 'girl|without|cap', 'girl|with|cap|read']) assert.ok(ok(s), s); for (const s of ['cap', 'girl|cap', 'girl|girl', 'girl|in|hair', 'girl|with|read', 'girl|next to|cap', 'girl|who is|cap', "girl|who isn't|hair", 'girl|who has|cap', 'girl|with|in', 'girl|wearing|hair', 'girl|tent', 'girl|whose|cap', 'girl|with']) assert.ok(!ok(s), s);
  assert.equal(S.sayClue(L("girl|who isn't|wearing|cap|with|hair")), "Find the girl with curly hair who isn't wearing a cap."); assert.equal(S.sayClue(L("girl|with|hair|without|cap")), 'Find the girl with curly hair but without a cap.'); assert.equal(S.sayClue(L('girl|with')), 'Find the girl with ___');
});

// ---------------------------------------------------------------- players made of rules, on the real boards
const tick = (g, dt = 0.1) => g.update(dt, new Set());
const TWO = {
  right: (g) => (g.task.moved ? g.task.move.end : g.task.end), any: (g, r) => Math.floor(r() * g.map.spots.length),
  tail: (g, r) => { const e = g.map.spots[TWO.right(g)]; return pick(g.map.spots.filter((s) => s.rel === e.rel && (s.kind === e.kind || e.rel === 'between') && !g.bad.includes(s.n)), r).n; },      // she reads only the last words
  hands: (g, r, learns = false) => { const w = g.task; if (w.moved || !w.turn || r() < 0.5 || (learns && g.bad.length)) return TWO.right(g); const m = S.ends(g.map, { ...w, turn: w.turn === 'left' ? 'right' : 'left' }); return m.length ? m[0].n : TWO.right(g); },      // she does not know left from right
};
function visit2(name, r, grade) {
  const g = deepGame(r, lvl(2, grade)); if (name === 'still') { run(g, 200, 0.25); return { goal: !!g.result && g.result.goal }; } let guard = 0;
  while (!g.over && guard++ < 6000) { tick(g); if (g.wait) { g.key('Enter'); continue; } if (g.stage !== 'look' || g.calm > 0 || g.st < 0.2) continue; const good = { reader: 1, half: 0.5, child: 0.93, slow: 0.85, blind: 0, random: 0 }[name]; let n = name === 'tail' ? TWO.tail(g, r) : name === 'hands' || name === 'sides' ? TWO.hands(g, r, name === 'sides') : r() < good ? TWO.right(g) : name === 'blind' ? (g.bad.length ? 4 : 9) % g.map.spots.length : TWO.any(g, r); if (g.bad.includes(n)) n = TWO.any(g, r); g.sel = n; g.key('Enter'); }
  run(g, 4.3, 0.2); const q = g.done(); assert.ok(q); assert.equal(q.id, 'torch'); assert.ok(q.score <= 8); return q;
}
function visit3(name, r, grade) {
  const g = deepGame(r, lvl(3, grade)); if (name === 'still') { run(g, 200, 0.25); return { goal: !!g.result && g.result.goal }; } let guard = 0;
  while (!g.over && guard++ < 9000) {
    tick(g); if (g.wait) { g.key('Enter'); continue; } if (g.calm > 0 || g.stage === 'start') continue; const good = { reader: 1, half: 0.5, child: 0.94, blind: 0, random: 0, long: 0 }[name], ok = r() < good;
    if (g.stage === 'part') { g.key(ok ? `Digit${g.round.lie + 1}` : name === 'blind' ? 'Digit1' : pick(['Digit1', 'Digit2'], r)); continue; } if (g.stage !== 'camp') continue;
    if (g.heard.size < g.cast.length) { g.key(g.sel < 0 ? 'ArrowRight' : 'ArrowRight'); continue; } const free = g.cast.map((f, i) => i).filter((i) => !g.honest.has(g.cast[i].id)), opts = [...free, ...(g.canNo && !g.noNo ? [-1] : [])], right = g.round.fox === null ? -1 : g.cast.findIndex((f) => f.id === g.round.fox);
    const a = ok ? right : name === 'blind' ? free[0] : name === 'long' ? free.sort((x, y) => g.cast[y].says.text.length - g.cast[x].says.text.length)[0] : pick(opts, r); if (a < 0) g.key('KeyN'); else { for (let k = 0; g.sel !== a && k < 9; k++) g.key('ArrowRight'); run(g, 0.6, 0.1); g.key('Enter'); }
  } run(g, 4.3, 0.2); const q = g.done(); assert.ok(q); return q;
}
/** Level 4: she believes something about the light and walks a way that is safe if it is true. order: turns as they are named; old: does not see the new plan. */
function visit4(name, r, grade) {
  const g = deepGame(r, lvl(4, grade)); if (name === 'still') { run(g, 200, 0.25); return { goal: !!g.result && g.result.goal }; } let guard = 0, plan = null, key = '';
  while (!g.over && guard++ < 40000) {
    tick(g); if (g.wait) { g.key('Enter'); continue; } if (g.stage !== 'move' || g.calm > 0 || g.st < 0.35) continue; const good = { reader: 1, half: 0.5, child: 0.93, slow: g.tries ? 0.93 : 0.85, old: 1 }[name] || 0;      // the reason in the message names the turn and the words: that helps a slow child, too
    const id = [g.n, g.tries, g.isNew && name !== 'old'].join(); if (id !== key) { key = id; plan = null; const w0 = (g.isNew ? g.change : g.round).wrong, left = g.lits.slice(g.turn); let lits = left; if (name === 'random') plan = []; else if (name === 'blind') lits = left.map(() => []); else if (r() >= good) lits = w0.length ? pick(w0, r).slice(-left.length) : left.map(() => []);
      if (!plan) { let w = S.safeWays(g.at, lits); if (name === 'blind') { const m = Math.min(...w.map((q) => q.length)); w = w.filter((q) => q.length === m); } const f = w.filter((q) => q.includes(g.fly)); plan = [...((f.length && name !== 'blind' ? pick(f, r) : w.length ? pick(w, r) : []))]; } }
    const n = name === 'random' ? pick([g.at, ...S.HOLES[g.at].next], r) : plan.length ? plan.shift() : g.at; if (n === g.at) g.key('Space'); else { g.sel = n; g.key('Enter'); }
  } run(g, 4.3, 0.2); const q = g.done(); assert.ok(q); assert.equal(q.id, 'torch'); assert.ok(q.score <= 8); return q;
}
const lay5 = (g, l) => { while (g.tiles.length) g.key('Backspace'); for (const t of l) { g.pick = g.pile.indexOf(t); g.key('Space'); } };
/** True words about the friends with a star, as many as Robin takes, without a look at the others. */
function truths(g, r) { const T = g.cast.filter((f) => g.round.ids.includes(f.id)), all = (p) => T.every((f) => S.fitsClue(p, f)), l = [pick(g.pile.filter((t) => t.t === 'head' && all({ head: t.k, parts: [] })), r)]; for (let z = 0; z < 60; z++) { const p = S.parse(l); if (p.facts >= S.FACTS && !p.open) break; const c = g.pile.filter((t) => !l.includes(t) && t.t !== 'head').filter((t) => { const q = S.parse([...l, t]); return q.bad < 0 && q.facts <= S.FACTS && (q.open || all(q)); }); if (!c.length) { if (p.open) { l.pop(); continue; } break; } l.push(pick(c, r)); } if (S.parse(l).open) l.pop(); return l; }
function visit5(name, r, grade) {
  const g = deepGame(r, lvl(5, grade)); if (name === 'still') { run(g, 200, 0.25); return { goal: !!g.result && g.result.goal }; } let guard = 0; const good = { reader: 1, child: 0.93, slow: 0.85 }[name] || 0;
  while (!g.over && guard++ < 30000) {
    tick(g); if (g.wait) { g.key('Enter'); continue; } if (g.stage !== 'build' || g.calm > 0 || g.st < 0.35) continue; if (name === 'random') { g.pick = Math.floor(r() * g.pile.length); g.key('Space'); if (r() < 0.12) g.key('Enter'); if (r() < 0.05) g.key('Backspace'); continue; }
    if (name === 'blind') { const l = [pick(g.pile.filter((q) => q.t === 'head'), r)]; for (let z = 0; z < 30 && (!S.parse(l).facts || S.parse(l).open); z++) { const c = g.pile.filter((q) => !l.includes(q) && S.parse([...l, q]).bad < 0); if (!c.length) { l.pop(); continue; } l.push(pick(c, r)); } lay5(g, l); g.key('Enter'); continue; }
    const best = S.answers(g.pile, g.cast, g.round.ids, S.FACTS); lay5(g, r() < good ? best[0].tiles : truths(g, r)); if (!S.parse(g.tiles).facts) lay5(g, truths(g, r)); g.key('Enter');
  } run(g, 4.3, 0.2); const q = g.done(); assert.ok(q); assert.equal(q.id, 'torch'); assert.ok(q.score <= 8); return q;
}
/* Level 5, half: about 15 of 100 reach the goal (1200 visits), but 40 visits swing from 5 to 30; so this bot plays as many visits as in levels 2 and 3. */
/** Level 1: goes to one friend after the other; think: seconds before she knows whether it is the right one; slip: how often she is mistaken; then she follows with a lag. */
function visit1(name, r, grade) {
  const g = deepGame(r, lvl(1, grade)); let t = 0, at = null, since = 0, wrong = false, tried = new Set(), n = -1, q = null; if (name === 'still') { run(g, 600, 0.25); return { goal: !!g.result && g.result.goal }; }
  while (!(q = g.done()) && t < 900) {
    if (g.phase === 'seek' && g.pt > 1.5) {
      if (g.n !== n) { n = g.n; at = null; tried = new Set(); } const slip = { reader: 0, child: 0.05, half: 0.5, random: 1, blind: 1 }[name], out = g.friends.filter((f) => f.out > 0.6 && f.mode !== 'back'); if (!at || !g.friends.includes(at) || (at.mode === 'back')) { const l = out.filter((f) => !tried.has(f)); at = l.length ? pick(l, r) : null; if (!l.length && out.length) tried = new Set(); since = 0; if (at) wrong = r() < slip * (name === 'child' || name === 'half' ? 0.4 : 1); }
      if (at) { since += 0.05; const right = at.f.id === g.q.target; g.drag(at.x + (Math.sin(t * 9) * 8), at.y - 42 + Math.cos(t * 7) * 6); if (!right && !wrong && since > (name === 'reader' ? 0.7 : 1.1)) { tried.add(at); at = null; } }
    } g.update(0.05, new Set()); t += 0.05;
  } assert.ok(q, `${name} never came to the end`); return { ...q, t };
}
for (const level of [1, 2, 3, 4, 5]) if (on(level)) test(`torch level ${level}: only a reader reaches the goal`, () => {
  const make = { 1: visit1, 2: visit2, 3: visit3, 4: visit4, 5: visit5 }[level], n = level === 1 ? Math.max(12, Math.round(N / 8)) : level > 3 ? Math.round(N / 5) : N; for (const grade of GRADES) {
    const names = ['random', 'still', 'blind', 'half', 'reader', 'child', ...(level === 2 ? ['tail', 'hands', 'sides', 'slow'] : level === 3 ? ['long'] : level === 4 ? ['order', 'old', 'slow'] : level === 5 ? ['slow'] : [])], out = bots((k, r) => make(k, r, grade), n, names, level * 10 + grade), sure = level === 5 ? Object.assign(out, bots((k, r) => make(k, r, grade), N, ['half'], level * 10 + grade)) : out, all = Object.entries(sure).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(1)}/${(v.skill * 100).toFixed(1)}`).join(' · '); if (SHOW) console.log(level, grade, all);
    assert.deepEqual(botFaults(out, { child: [0.85, 1], slow: [0.85, 1], tail: [0, 0.25], hands: [0, 0.55], sides: [0, 0.55], long: [0, 0.05], order: [0, 0.03], old: [0, 0.25] }), [], all); assert.ok(out.reader.skill > 0.9, all); assert.ok(out.half.skill < 0.25, all); if (level === 2) assert.ok(out.hands.skill < 0.65, all);      // two looks teach her left and right; the third star needs them
  }
});

// ---------------------------------------------------------------- whole visits, with keys and with a finger
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], poke = (g, x, y) => { g.down(x, y); g.up && g.up(x, y); g.click(x, y); };
const start = (level, grade, seed, how, first) => { const lv = lvl(level, grade, { first }), g = withLevel(deepGame(prng(seed), lv), 'torch', lv); frame(g, 0); if (first) { assert.ok(g.card.open); run(g, 0.6); frame(g, 0.5); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); } return g; };
/** The arrow keys that lead to a place, found by trying them all. */
function path(g, aim) { const from = g.sel, was = new Map([[from, []]]), line = [from]; while (line.length) { const a = line.shift(); if (a === aim) return was.get(a); for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown']) { g.sel = a; g.key(k); if (!was.has(g.sel)) { was.set(g.sel, [...was.get(a), k]); line.push(g.sel); } } } assert.fail('the arrows do not reach every place'); }
function play2(grade, seed, how, { wrong = [], fail = [], first = true } = {}) {
  const g = start(2, grade, seed, how, first), seen = new Set(), keys = how === 'keys'; let t = 0, guard = 0, k = 0, last = -1; const go = (s) => { run(g, s); t += s; if (guard % 2) frame(g, t); };
  while (!g.over && guard++ < 900) {
    seen.add(g.stage + (g.trial ? '0' : '') + (g.task && g.task.moved ? '+' : '') + (g.task && g.task.robin ? 'R' : '')); go(0.3); if (g.over) break; seen.add(g.stage + (g.trial ? '0' : '') + (g.task && g.task.robin ? 'R' : ''));
    if (g.wait) { const s = g.stage; if (g.wait.min > 0) { if (keys) g.key('Enter'); else poke(g, 280, 300); assert.equal(g.stage, s, 'too early'); go(g.wait.min + 0.05); } if (g.wait) { if (keys) g.key('Enter'); else poke(g, 280, 300); go(0.05); assert.ok(g.over || g.stage !== s, s); } continue; }
    if (g.stage === 'run') { if (keys) g.key('ArrowDown'); else { g.drag(280, 440); } go(0.4); continue; } if (g.stage !== 'look') continue; go(0.6); if (last !== g.n) { last = g.n; k = 0; }
    const lose = !g.trial && !g.task.robin && (fail.includes(g.n) || (wrong.includes(g.n) && k === 0)), aim = lose ? g.map.spots.find((s) => s.n !== TWO.right(g) && !g.bad.includes(s.n) && s.n !== g.sel).n : TWO.right(g), s = g.map.spots[aim]; k++; const looks = g.looks, was = g.stage;
    if (keys) { const at = g.sel, way = path(g, aim); g.sel = at; for (const a of way) g.key(a); assert.equal(g.sel, aim, 'the arrows reach every place'); g.key('Enter'); }
    else { if (g.sel !== aim) { poke(g, s.x, s.y); assert.equal(g.sel, aim); assert.ok(g.stage === was && g.looks === looks, 'the first press of a finger only moves the light'); } if (guard % 2) poke(g, s.x, s.y); else g.click(...mid(AT.big)); } assert.ok(g.stage !== was || g.looks !== looks || g.task.moved, 'it looks');
  } assert.ok(g.over); go(0.5); frame(g, t); go(4); const r = g.done(); assert.ok(r); return { g, r, t, seen };
}
function play3(grade, seed, how, { wrong = [], fail = [], part = false, first = true } = {}) {
  const g = start(3, grade, seed, how, first), seen = new Set(), keys = how === 'keys'; let t = 0, guard = 0, asked = -1; const go = (s) => { run(g, s); t += s; if (guard % 2) frame(g, t); }, hear = (i) => { if (keys) { for (let k = 0; g.sel !== i && k < 9; k++) g.key(k % 2 ? 'ArrowRight' : 'ArrowLeft'); for (let k = 0; g.sel !== i && k < 9; k++) g.key('ArrowRight'); } else { const p = spotAt(g.cast[i]); poke(g, p.x, p.y - 40); } assert.equal(g.sel, i); };
  while (!g.over && guard++ < 900) {
    seen.add(g.stage + (g.trial ? '0' : '') + (g.round && g.round.fox === null ? '-' : '')); go(0.3); if (g.over) break; seen.add(g.stage + (g.trial ? '0' : '') + (g.task && g.task.robin ? 'R' : ''));
    if (g.wait) { const s = g.stage; if (g.wait.min > 0) { if (keys) g.key('Enter'); else poke(g, 280, 530); assert.equal(g.stage, s, 'too early'); go(g.wait.min + 0.05); } if (g.wait) { if (keys) g.key('Enter'); else poke(g, 280, 530); assert.ok(g.stage === s); go(0.05); assert.ok(g.over || g.stage !== s, s); if (g.stage === 'camp') { const w = g.tries; g.key('Enter'); assert.equal(g.tries, w, 'the press that closes a message starts nothing'); } } continue; }
    if (g.stage === 'part') { go(0.6); const i = part ? 1 - g.round.lie : g.round.lie; if (keys) g.key(`Digit${i + 1}`); else poke(g, ...mid(TILES[i])); assert.equal(g.stage, 'show'); continue; } if (g.stage !== 'camp') continue; go(0.6);
    if (g.canNo && !g.heard.size && asked !== g.n) { asked = g.n; const w = g.tries; if (keys) g.key('KeyN'); else poke(g, ...mid(AT.left)); assert.equal(g.tries, w, 'nobody loses by asking too early'); assert.equal(g.stage, 'no'); continue; }
    const need = g.cast.findIndex((f) => !g.heard.has(f.id)); if (need >= 0) { hear(need); go(0.1); continue; } const lose = !g.trial && (fail.includes(g.n) || (wrong.includes(g.n) && !g.tries)), fox = g.cast.findIndex((f) => f.id === g.round.fox), i = lose ? g.cast.findIndex((f, k) => k !== fox && !g.honest.has(f.id)) : fox, was = g.tries;
    if (i < 0) { if (keys) g.key('KeyN'); else poke(g, ...mid(AT.left)); } else { hear(i); go(0.6); if (keys) g.key('Enter'); else poke(g, 330, 528); } assert.ok(g.stage !== 'camp' || g.tries !== was, 'the choice counts');
  } assert.ok(g.over, `${g.stage} ${g.n} ${g.sel} ${[...g.heard]} ${g.cast.map((f) => f.id)}`); go(0.5); frame(g, t); go(4); const r = g.done(); assert.ok(r); return { g, r, t, seen };
}
for (const [level, play] of [[2, play2], [3, play3]]) if (on(level)) test(`torch level ${level}: a whole visit with keys and with a finger, all right, with mistakes, and lost`, () => {
  for (const grade of GRADES) for (const how of ['keys', 'finger']) for (const seed of [1, 2, 3]) {
    const a = play(grade, seed * 9 + grade, how); assert.equal(a.r.right, 8); assert.ok(a.r.goal && a.r.clean && a.r.skill, JSON.stringify(a.r)); assert.deepEqual(a.r.miss, []); assert.equal(a.r.level, level); for (const s of level === 2 ? ['look0', 'look+', 'turn', 'lookR', 'run'] : ['camp0', 'part', 'joke', 'joke-', 'camp-', 'no']) assert.ok(a.seen.has(s), `${s}: ${[...a.seen]}`);
    const b = play(grade, seed * 7 + grade, how, { wrong: [1, 4], part: true }); if (level === 2) { assert.equal(b.r.right, 8); assert.ok(!b.r.skill && b.r.clean); } else { assert.equal(b.r.right, 6); assert.ok(!b.r.goal && !b.r.skill); }
    const c = play(grade, seed * 5 + grade, how, { fail: [0, 3, 6], first: false }); assert.equal(c.r.right, 5); assert.ok(!c.r.goal && !c.r.clean && !c.r.skill); assert.ok(c.r.miss.length >= 1 && c.r.miss.every((x) => c.r.seen.includes(x)));
  }
});
function play4(grade, seed, how, { wrong = [], fail = [], first = true } = {}) {
  const g = start(4, grade, seed, how, first), seen = new Set(), keys = how === 'keys'; let t = 0, guard = 0; const go = (s) => { run(g, s); t += s; if (guard % 2) frame(g, t); }, W = { x: 280, y: 530 };
  while (!g.over && guard++ < 2500) {
    seen.add(g.stage + (g.trial ? '0' : '') + (g.isNew ? '+' : '')); go(0.3); if (g.over) break; seen.add(g.stage + (g.trial ? '0' : '') + (true ? (g.isNew ? '+' : '') : g.round.two ? '2' : ''));
    if (g.wait) { const s = g.stage, n = g.n; if (g.wait.min > 0) { if (keys) g.key('Enter'); else poke4(g, W.x, W.y); assert.equal(g.stage, s, 'too early'); go(g.wait.min + 0.05); } if (g.wait) { if (keys) g.key('Enter'); else poke4(g, W.x, W.y); assert.equal(g.stage, s); go(0.05); assert.ok(g.over || g.stage !== s || g.n !== n, s); if (g.stage === 'move') { const at = g.at; g.key('Enter'); g.key('Space'); assert.ok(g.stage === 'move' && g.at === at, 'the press that closes a message starts nothing'); } } continue; }
    if (g.stage !== 'move') continue; go(0.6); const lose = !g.trial && (fail.includes(g.n) || (wrong.includes(g.n) && !g.tries)), ways = S.safeWays(g.at, g.lits.slice(g.turn)), w = ways.find((q) => q.includes(g.fly)) || ways[0], to = lose ? ([g.at, ...S.HOLES[g.at].next].find((n) => g.lits[g.turn].includes(n)) ?? S.HOLES[g.at].next.find((n) => n !== 13)) : w[0], h = S.HOLES[to];
    if (to === g.at) { if (keys) g.key('Space'); else poke4(g, 100, 528); } else if (keys) { const k = ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].find((q) => { g.sel = -1; g.key(q); return g.sel === to; }); assert.ok(k, `the arrows reach every neighbour: ${g.at} ${to}`); assert.equal(g.stage, 'move'); g.key('Enter'); } else { poke4(g, h.x, h.y); assert.equal(g.sel, to); assert.equal(g.stage, 'move', 'the first press only chooses'); if (guard % 2) poke4(g, h.x, h.y); else poke4(g, 380, 528); } assert.equal(g.stage, 'hop', `${g.n} ${g.turn} at ${g.at} to ${to} sel ${g.sel} calm ${g.calm} st ${g.st} ${how}`);
  } assert.ok(g.over); go(0.5); frame(g, t); go(4); const r = g.done(); assert.ok(r); return { g, r, t, seen };
}
const poke4 = (g, x, y) => { if (g.down) g.down(x, y); if (g.up) g.up(x, y); g.click(x, y); };
function play5(grade, seed, how, { wrong = [], fail = [], first = true } = {}) {
  const g = start(5, grade, seed, how, first), seen = new Set(), keys = how === 'keys'; let t = 0, guard = 0; const go = (s) => { run(g, s); t += s; if (guard % 2) frame(g, t); };
  const use = (i) => { if (keys) { const at = g.pick, was = new Map([[at, []]]), line = [at]; while (line.length && !was.has(i)) { const a = line.shift(); for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown']) { g.pick = a; g.key(k); if (!was.has(g.pick)) { was.set(g.pick, [...was.get(a), k]); line.push(g.pick); } } } g.pick = at; for (const k of was.get(i)) g.key(k); assert.equal(g.pick, i); g.key('Space'); } else poke4(g, ...mid(g.boxes[i])); };
  while (!g.over && guard++ < 2500) {
    seen.add(g.stage + (g.trial ? '0' : '') + (g.round && g.round.two ? '2' : '')); go(0.3); if (g.over) break; seen.add(g.stage + (g.trial ? '0' : '') + (false ? (g.isNew ? '+' : '') : g.round.two ? '2' : ''));
    if (g.wait) { const s = g.stage, n = g.n; if (g.wait.min > 0) { if (keys) g.key('Enter'); else poke4(g, 480, 528); assert.equal(g.stage, s, 'too early'); go(g.wait.min + 0.05); } if (g.wait) { if (keys) g.key('Enter'); else poke4(g, 480, 528); assert.equal(g.stage, s); go(0.05); assert.ok(g.over || g.stage !== s || g.n !== n, s); if (g.stage === 'build') { const l = g.tiles.length; g.key('Enter'); g.key('Space'); assert.ok(g.stage === 'build' && g.tiles.length === l, 'the press that closes a message starts nothing'); } } continue; }
    if (g.stage !== 'build') continue; go(0.6); while (g.tiles.length) { if (keys) g.key('Backspace'); else poke4(g, 354, 528); } const lose = !g.trial && (fail.includes(g.n) || (wrong.includes(g.n) && !g.tries)); let l = S.answers(g.pile, g.cast, g.round.ids, S.FACTS)[0].tiles; if (lose) { const all = g.pile.filter((q) => q.t === 'head').flatMap((a) => g.pile.filter((q) => q.t === 'small').flatMap((q) => g.pile.filter((f) => f.q).map((f) => [a, q, f]))).filter((q) => S.parse(q).bad < 0 && !S.parse(q).open).filter((q) => { const h = S.hits(q, g.cast); return q.map((x) => x.id).join('|') !== g.last && (h.length !== g.round.ids.length || h.some((f) => !g.round.ids.includes(f.id))); }); assert.ok(all.length); l = all[guard % all.length]; }
    if (!g.tries && !g.trial && g.n === 1) { const bad = g.pile.findIndex((q) => q.q); use(bad); assert.equal(g.tiles.length, 0, 'a word that does not fit stays on the table'); assert.equal(g.wrong, wrong.includes(0) || fail.includes(0) ? g.wrong : 0); } for (const q of l) use(g.pile.indexOf(q)); assert.deepEqual(g.tiles, l); const was = g.stage; if (keys) g.key('Enter'); else poke4(g, 480, 528); assert.notEqual(g.stage, was);
  } assert.ok(g.over); go(0.5); frame(g, t); go(4); const r = g.done(); assert.ok(r); return { g, r, t, seen };
}
for (const [level, play, need] of [[4, play4, ['talk0', 'move0', 'light', 'move+', 'ring', 'ring+']], [5, play5, ['build0', 'run', 'swap', 'found', 'found2']]]) if (on(level)) test(`torch level ${level}: a whole visit with keys and with a finger, all right, with mistakes, and lost`, () => {
  for (const grade of GRADES) for (const how of ['keys', 'finger']) for (const seed of [1, 2]) {
    const a = play(grade, seed * 9 + grade, how); assert.equal(a.r.right, 8); assert.ok(a.r.goal && a.r.clean, JSON.stringify(a.r)); if (level === 5) assert.ok(a.r.skill); else assert.ok(a.g.flies >= 5); assert.deepEqual(a.r.miss, []); assert.equal(a.r.level, level); for (const s of need) assert.ok(a.seen.has(s), `${s}: ${[...a.seen]}`);
    const b = play(grade, seed * 7 + grade, how, { wrong: [1, 4] }); assert.equal(b.r.right, 7); assert.ok(b.r.goal && !b.r.clean); if (level === 5) assert.ok(!b.r.skill); assert.ok(b.seen.has(level === 4 ? 'caught' : 'no')); const c = play(grade, seed * 5 + grade, how, { fail: [0, 3, 6], first: false }); assert.equal(c.r.right, 5); assert.ok(!c.r.goal && !c.r.clean && !c.r.skill); assert.ok(c.seen.has('show')); assert.ok(c.r.miss.length >= 1 && c.r.miss.every((x) => c.r.seen.includes(x)));
  }
});
if (on(1)) test('torch level 1: the easy first try counts nothing, then the night of always; the old game is as it was', () => {
  for (const grade of GRADES) for (let seed = 1; seed < 9; seed++) {
    const g = start(1, grade, seed, 'keys', true); assert.ok(g.trial); let t = 0; for (; g.trial && t < 200; t += 0.05) { if (g.phase === 'seek' && g.pt > 1) { assert.ok(g.friends.length <= 4 && !g.q.head); assert.equal(g.battery, 1); const f = g.friends.find((x) => x.f.id === g.q.target); if (f) g.drag(f.x + Math.sin(t * 9) * 8, f.y - 42); } g.update(0.05, new Set()); if (Math.round(t * 20) % 40 === 0) frame(g, t); }
    assert.ok(!g.trial, 'the first try ends'); assert.deepEqual([g.right, g.n, g.chased, g.missed.length, g.fire.length], [0, 0, 0, 0, 0]); assert.equal(g.friends.length, 8); frame(g, t);
  } const old = torchGame(prng(4), 6); assert.ok(!old.trial && old.aspect > 1.05); const r = visit1('reader', prng(5), 6); assert.ok(r.t > 80 && r.t < 420, `${r.t}`); assert.ok(r.goal && r.skill && r.pts >= 70); assert.deepEqual(Object.keys(r).filter((k) => r[k] === undefined), []);
});
test('torch levels: the minutes of a visit: a child who reads 2 words a second and thinks', () => {
  for (const level of [2, 3, 4, 5]) if (on(level)) for (const grade of GRADES) { const list = []; for (let s = 0; s < 8; s++) {
    const g = deepGame(prng(s * 5 + level), lvl(level, grade, { first: true })), pace = grade === 6 ? 2 : 2.5; let t = 6, heard = new Set(), read = ''; const go = (x) => { run(g, x, 0.1); t += x; }, words = (q) => q.split(' ').length / pace; let guard = 0;
    while (!g.over && guard++ < 3000) { if (g.wait) { go(Math.max(g.wait.min, words(g.tip) * 0.8)); g.key('Enter'); go(0.1); continue; } if (level === 2 && g.stage === 'look') { const q = g.task.moved ? g.task.move.text : g.task.text; if (q !== read) { read = q; go(words(q) + 5); } g.sel = TWO.right(g); g.key('Enter'); go(0.2); continue; }
      if (level === 3 && g.stage === 'camp') { const i = g.cast.findIndex((f) => !g.heard.has(f.id)); if (i >= 0) { g.key('ArrowRight'); if (!heard.has(g.cast[g.sel].id)) { heard.add(g.cast[g.sel].id); go(words(g.cast[g.sel].says.text) + 2.2); } continue; } const f = g.cast.findIndex((x) => x.id === g.round.fox); if (f < 0) g.key('KeyN'); else { while (g.sel !== f) g.key('ArrowRight'); go(1); g.key('Enter'); } go(0.2); continue; } if (g.stage === 'part') { go(4); g.key(`Digit${g.round.lie + 1}`); go(0.1); continue; }
      if (level === 4 && g.stage === 'move') { if (g.text !== read) { read = g.text; go(words(g.text) + 7); } go(2); const w = S.safeWays(g.at, g.lits.slice(g.turn)); if (w[0][0] === g.at) g.key('Space'); else { g.sel = w[0][0]; g.key('Enter'); } continue; }      // seven seconds to find the places on the map and the way
      if (level === 5 && g.stage === 'build') { const id = `${g.n}${g.trial}${g.done5}`; if (id !== read) { read = id; go(words(g.tip) + 4 + g.cast.length * 1.6 + g.pile.length * 0.4); while (g.tiles.length) g.key('Backspace'); for (const t of S.answers(g.pile, g.cast, g.round.ids, 2)[0].tiles) { g.pick = g.pile.indexOf(t); g.key('Space'); go(1.5); } } go(1); g.key('Enter'); go(0.2); continue; }
      go(0.2); } list.push(t / 60); }
    const mean = list.reduce((a, b) => a + b) / list.length; if (SHOW) console.log(level, grade, mean.toFixed(1), Math.max(...list).toFixed(1)); assert.ok(mean > 3.6 && Math.max(...list) < 8, `${level} ${grade} ${list.map((x) => x.toFixed(1))}`); }
});
test('torch level 2: the light that passes over other places on its way to the button does not change the choice; the place with the hat costs no look', () => {
  for (let seed = 1; seed < 9; seed++) { const g = deepGame(prng(seed), lvl(2)); run(g, 1); const s = g.map.spots[g.task.end]; g.drag(s.x, s.y); run(g, 0.6); assert.equal(g.sel, s.n); for (let k = 1; k <= 12; k++) { g.drag(s.x + (470 - s.x) * k / 12, s.y + (526 - s.y) * k / 12); g.update(0.016, new Set()); } assert.equal(g.sel, s.n); g.down(470, 526); g.click(470, 526); assert.equal(g.stage, 'show'); }
  const g = deepGame(prng(3), lvl(2)); run(g, 0.5); for (let n = 0; n < 200 && !(g.task && g.task.moved); n++) { run(g, 0.7); if (g.wait) g.key('Enter'); else if (g.stage === 'look') { g.sel = g.task.end; g.key('Enter'); } } assert.ok(g.task.moved); run(g, 0.6); g.sel = g.task.end; g.key('Enter'); assert.deepEqual([g.looks, g.wrong, g.stage], [0, 0, 'look']); run(g, 0.6); g.sel = g.task.move.end; g.key('Enter'); assert.equal(g.stage, 'show'); assert.ok(g.found.ok);
});
if (on(4)) test('torch level 4: a hammered Space never means "stay"; Space takes the place that is chosen; what is pressed while the light runs is kept', () => {
  const g = deepGame(prng(5), lvl(4)); run(g, 0.4); assert.equal(g.stage, 'talk'); for (let k = 0; k < 40; k++) { g.key('Space'); run(g, 0.2); } assert.deepEqual([g.stage, g.turn, g.at, g.wrong], ['move', 0, g.round.from, 0]); run(g, 0.8); assert.equal(g.stage, 'move');
  let w = S.safeWays(g.at, g.lits)[0]; for (let k = 0; k < 6 && w[k] === g.at; k++) { g.key('Space'); assert.equal(g.stage, 'hop'); run(g, 4); } const to = S.safeWays(g.at, g.lits.slice(g.turn))[0][0]; g.sel = to; g.key('Space'); assert.equal(g.stage, 'hop'); assert.equal(g.at, to, 'Space takes the chosen place');
  const h = deepGame(prng(8), lvl(4)); run(h, 0.4); run(h, 1); h.key('Enter'); run(h, 1); const far = S.safeWays(h.at, h.lits).find((q) => q.length > 1 && q[1] !== q[0]); if (far[0] === h.at) h.key('Space'); else { h.sel = far[0]; h.key('Enter'); } run(h, 0.8); assert.equal(h.stage, 'light'); const a = S.HOLES[far[0]], b = S.HOLES[far[1]], key = Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? (b.x > a.x ? 'ArrowRight' : 'ArrowLeft') : b.y > a.y ? 'ArrowDown' : 'ArrowUp'; h.key(key); h.key('Enter'); h.key('Space'); for (let k = 0; k < 40 && h.stage === 'light'; k++) run(h, 0.1); run(h, 0.5); assert.equal(h.at, far[1]); assert.notEqual(h.stage, 'move');
  for (let s = 0; s < 40; s++) for (const t of Object.values(S.turnsOf(S.makeWood(prng(s)))).flat()) assert.ok(!/bushs|the \w+s on the \w+ except/.test(t.do + t.done + t.ing), t.do);
});
if (on(5)) test('torch level 5: the same wrong clue is not judged twice; another green word takes the place of the first one; who juggles is clear', () => {
  const g = deepGame(prng(5), lvl(5)); run(g, 0.6); const head = g.pile.filter((t) => t.t === 'head'), put = (t) => { g.pick = g.pile.indexOf(t); g.key('Space'); }; put(head[0]); put(head[1]); assert.deepEqual(g.tiles, [head[1]]); g.key('Backspace');
  let bad = null; const go = (l) => { if (bad) return; const p = S.parse(l); if (p.facts && !p.open) { const h = S.hits(l, g.cast); if (h.length !== 1 || h[0].id !== g.round.ids[0]) bad = l; return; } for (const t of g.pile) if (!l.includes(t) && S.parse([...l, t]).bad < 0) go([...l, t]); }; for (const h of head) go([h]); for (const t of bad) put(t); g.key('Enter'); run(g, 1.8); assert.equal(g.stage, 'no'); for (let k = 0; k < 60; k++) { g.key('Enter'); run(g, 0.2); } assert.deepEqual([g.stage, g.tries, g.wrong], ['build', 1, 1]); assert.match(g.tip, /just tried/);
  const T = (s) => s.split('|').map((x) => ({ girl: S.headOf('girl'), tree: S.factTile({ k: 'by', v: 'tree' }), juggle: S.factTile({ k: 'act', v: 'juggle' }), cap: S.factTile({ k: 'look', v: 'cap' }) })[x] || S.smallOf(x)); assert.equal(S.sayClue(T('girl|next to|tree|juggle')), 'Find the girl next to the tree who is juggling.'); assert.equal(S.sayClue(T('girl|juggle|with|cap')), 'Find the girl with a cap who is juggling.'); assert.equal(S.sayClue(T('girl|wearing|cap|juggle')), 'Find the girl wearing a cap and juggling.');
  for (let s = 0; s < 60; s++) assert.ok(S.trialClue(prng(s)).cast.every((f) => f.hair !== 'short'), 'a girl who looks like a boy is no easy first try'); for (let s = 0; s < 12; s++) for (const r of S.makeClues(8, prng(s))) for (const f of r.cast) assert.ok(!f.stand.row || !['umbrella_a', 'balloon_a', 'balloon_b'].includes(f.act), 'the card would cover it');
});
test('torch levels: helper, leaving, the loudspeaker, an old save', () => {
  for (const level of [1, 2, 3, 4, 5]) for (const grade of GRADES) { const lv = lvl(level, grade, { helper: true }), g = withLevel(deepGame(prng(level), lv), 'torch', lv); run(g, 8); if (level > 1) { g.key('ArrowRight'); run(g, 0.2); } frame(g, 2); g.hear(); g.click(HEAR_HIT.x + 9, HEAR_HIT.y + 9); assert.equal(g.done(), null, 'leaving in the middle gives nothing'); assert.ok(g.info().length < 40, g.info()); assert.ok(!/—/.test(g.help)); if (level > 1) assert.ok(g.help.length <= 260, `${g.help.length}`); }
  const old = { mini: { best: { torch: 8 }, plays: { torch: 5 } } }, st = lvOf(old, 'torch', 5); assert.equal(st.top >= 1, true); const res = finish(old, 'torch', 5, 1, { id: 'torch', score: 8, right: 8, goal: true, clean: true, skill: true, pts: 96, seen: [], miss: [] }); assert.equal(res.stars, 3);
  // the light may rest anywhere and the child may wait as long as she likes: nothing is lost
  for (const level of [2, 3, 4, 5]) { const g = deepGame(prng(level), lvl(level)); run(g, 300, 0.25); assert.deepEqual([g.n, g.right, g.over], [0, 0, false]); }
});

test('torch levels 2 to 5: hammered keys and clicks, a broken save and one frame a second never break a visit and never win it', () => {
  const KEYS = ['Enter', 'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyR', 'KeyN', 'Digit1', 'Digit2', 'Backspace'], BAD = [undefined, null, {}, { top: 'x', stars: 'a', seen: null, miss: 7, pts: [NaN] }, { seen: [1, {}, null], miss: ['zz', 'fox_none'] }];
  let wins = 0;
  for (const level of [2, 3, 4, 5]) for (const grade of [6, 8]) for (let s = 0; s < 10; s++) {
    const r = prng(s * 97 + level * 7 + grade), st = lvOf({ mini: { lv: { torch: BAD[s % 5] } } }, 'torch', 5), lv = { id: 'torch', level, grade, rows: S.ROWS, st, first: s % 2 === 0 };
    const g = withLevel(deepGame(r, lv), 'torch', lv), dt = [0.1, 0.25, 1][s % 3]; let t = 0;
    while (!g.done() && t < 9000) {
      for (let k = 0; k < 3; k++) { if (r() < 0.6) g.key(KEYS[Math.floor(r() * KEYS.length)]); else { const x = r() * 600 - 20, y = r() * 600 - 20; if (g.down) g.down(x, y); if (g.up) g.up(x, y); g.click(x, y); } }
      g.update(dt, new Set()); t += dt; if (r() < 0.02) frame(g, t);
    }
    const q = g.done(); if (level === 5 && !q) continue; assert.ok(q, `level ${level}, grade ${grade}, seed ${s}: the visit ends`); assert.equal(q.id, 'torch'); assert.ok(q.score >= 0 && q.score <= 8 && Number.isFinite(q.pts)); wins += q.goal ? 1 : 0;
  }
  assert.equal(wins, 0, 'nobody wins by hammering');
});
