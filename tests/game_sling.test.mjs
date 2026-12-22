// Archery with levels (core/deep/sling.js, ui/deep/sling.js): node --test tests/game_sling.test.mjs   VISITS=2000 plays the full number of visits of the plan.
// 1 the words and sentences (a second reader who knows only English checks the rules about the FORM of a word), 2 arrows and boards, 3 players made of
// rules, 4 whole visits with keys only and with a finger only, 5 leaving, helper, one frame in a second.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../src/core/deep/sling.js';
import { deepGame, meets, widthOf, BOW, LANES, GOLD, BULL, MAP } from '../src/ui/deep/sling.js';
import { withLevel, levelMap } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { GRAMMAR } from '../src/core/grammar.js';
import { explain, DICT } from '../src/core/explain.js';
import { Arcade, slingGame } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels, fakeCanvas } from './deep_help.mjs';

const cardsOf = (grade, unit) => [{ id: `g${grade}_u${String(unit).padStart(2, '0')}:word` }], pick = (a, r) => a[Math.floor(r() * a.length) % a.length];

// ---------------------------------------------------------------- words and sentences
test('sling: the rows of the levels, the plans, the helper; today\'s game is untouched', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); assert.equal(S.PLANS.length, S.LEVELS.length); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi);
  for (const [i, p] of S.PLANS.entries()) { assert.equal([...p.steps].filter((x) => x !== 'v').length, S.GAPS); const v = [...p.steps].filter((x) => x === 'v').length, fit = S.RIGHT_IN.slice(0, v).reduce((a, b) => a + b, 0); assert.equal(v, i ? 2 : 1); assert.ok(p.need <= fit && p.need > fit - v * S.VOLLEY_N + fit, 'shooting at everything is not enough'); assert.ok(S.LEVELS[i].goal.includes(`${S.NEED} trên ${S.GAPS}`) && S.LEVELS[i].goal.includes(`${p.need} bia`)); }
  const old = slingGame(prng(1), 2); assert.equal(old.shots, 11); assert.ok(old.done() === null);
});
test('sling: the rules of the volleys: known words, one clear answer for every board, a reason for every wrong one', () => {
  assert.ok(S.RULES.length >= 24); assert.equal(new Set(S.RULES.map((r) => r.id)).size, S.RULES.length); const some = (s) => assert.deepEqual(explain(s).unknown, [], s);
  for (const r of S.RULES) {
    const bad = r.no.flatMap((q) => q.w); assert.ok(r.ok.length >= 6 && bad.length >= 5 && r.ok.length + bad.length >= 12, r.id); assert.equal(new Set([...r.ok, ...bad]).size, r.ok.length + bad.length, r.id + ': a word stands twice'); assert.ok(r.no.some((q) => q.near), r.id + ': no word that fits half');
    goodLine(r.ask.replace(/___/, 'best'), 80); for (const k of r.key) assert.ok(r.ask.includes(k), r.id + ' ' + k); for (const q of r.no) goodLine(q.why, 95);
    for (const w of [...r.ok, ...bad]) { assert.ok(w.length <= S.LONGEST, w); some(`I said ${w}.`); assert.ok(S.MEAN[w] || DICT.get(w.toLowerCase()), 'no meaning: ' + w); }
  }
  for (const grade of [6, 7, 8, 9]) for (const unit of [1, 3, 5, 8, 12]) for (const kind of ['mean', 'form']) assert.ok(S.rulesFor(grade, unit, kind).length >= 2, `${grade} ${unit} ${kind}`);
  assert.ok(!S.rulesFor(6, 3, 'form').some((r) => r.id === 'past'), 'no past forms before they are taught'); for (const x of S.WORDS.split('|')) assert.match(x, /^[a-z ]+:.+$/);
});
/** Written from the English alone. */
const FORMS = {
  than: (w) => /^(better|worse)$/.test(w) || /(ger|ter|ier|per|ller)$/.test(w) && !/^(winter|sister|dinner|butter)$/.test(w), past: (w) => ['went', 'saw', 'bought', 'ate', 'took', 'made', 'came'].includes(w), an: (w) => w === 'hour' || /^[aeio]|^u(?!ni)/.test(w), est: (w) => /^(worst)$/.test(w) || /est$/.test(w) && !/^(honest|interest|harvest)$/.test(w),
  many: (w) => /(ren|ice|eet|eeth|men|ves)$/.test(w), count: (w) => !/s$/.test(w), third: (w) => /(en|one)$/.test(w), how: (w) => w === 'well' || /ly$/.test(w) && !/^(friendly|lovely|lonely|silly)$/.test(w), ing: (w) => !/^(want|hope|decide|plan|agree)$/.test(w), manyb: (w) => !/s$/.test(w), not: (w) => /^(unhappy|unfair|impossible|impolite|incorrect|illegal|dishonest)$/.test(w),
  when: (w) => /^(to(morrow|night)|yesterday|soon|later|on Monday|at noon)$/.test(w), join: (w) => /^(because|although|unless|while|but|so)$/.test(w),
};
test('sling: a second reader finds the same boards for every rule about the form of a word', () => { for (const r of S.RULES.filter((x) => x.kind === 'form')) { assert.ok(FORMS[r.id], r.id); for (const w of [...r.ok, ...r.no.flatMap((q) => q.w)]) assert.equal(FORMS[r.id](w), r.ok.includes(w), `${r.id}: ${w}`); } });
test('sling: a volley has eight boards, the right number fit, most of the others fit half', () => {
  const rnd = prng(4), place = Array(S.VOLLEY_N).fill(0); let all = 0; for (const r of S.RULES) for (const n of S.RIGHT_IN) for (let i = 0; i < 20; i++) { const v = S.makeVolley(r, n, rnd); assert.equal(v.length, S.VOLLEY_N); assert.equal(new Set(v.map((b) => b.word)).size, S.VOLLEY_N); assert.equal(v.filter((b) => b.ok).length, n); assert.ok(v.filter((b) => !b.ok && r.no.find((q) => q.w.includes(b.word)).near).length >= 1); for (const b of v) assert.equal(!b.why, b.ok); v.forEach((b, k) => { if (b.ok) place[k] += 1; }); all += 1; }
  for (const k of place) assert.ok(Math.abs(k / all - 4.5 / 8) < 0.06, 'the place in the row says nothing: ' + place);
});
test('sling: the gap shots come from the unit and the one before; ids never change and are unique; the note names words of the sentence', () => {
  const ids = new Set(); let marked = 0, all = 0; assert.equal(S.idOf('g6_u05', 'You ___ swim here.'), S.idOf('g6_u05', 'You ___ swim here.')); assert.equal(S.gapPool(6, 5).now.find((x) => x.full.startsWith('You mustn\'t swim here.')).id, '6.05-1ynhdt8', 'an id in a save means this sentence for ever');
  for (const grade of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) { const p = S.gapPool(grade, u); assert.ok(p.now.length >= S.GAPS, `${grade} ${u}`); assert.equal(p.before.length > 0, u > 1); for (const x of p.now) { ids.add(x.id); all += 1; if (x.marks.length) marked += 1; assert.ok(!/_/.test(x.full) && x.full.toLowerCase().includes(x.word.toLowerCase())); assert.match(x.full, /^[A-Z]/); assert.equal((x.q.match(/_____/g) || []).length, 1); for (const o of x.options) assert.ok(o.length <= S.LONGEST); for (const m of x.marks) assert.ok(x.q.toLowerCase().includes(m.toLowerCase()), m); } }
  assert.equal(ids.size, all); assert.ok(marked > 250, String(marked)); assert.ok(Object.keys(GRAMMAR).length >= 48);
  assert.equal(S.unitOf([{ id: 'g6_u07:x' }], 6), 7); assert.equal(S.unitOf([], 6), 1); assert.equal(S.unitOf([null, { id: 'x' }], 8), 1);
  const p = S.gapPool(6, 5), many = p.now.find((x) => x.word === 'many'), k = S.kin(many, p.now, [many.id], prng(1)); assert.equal(k.word, 'many'); assert.notEqual(k.id, many.id);
});
test('sling: every line the board can say is made of known words', () => {
  const src = readFileSync(new URL('../src/ui/deep/sling.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/ui/deep/sling_art.js', import.meta.url), 'utf8'), lines = new Set([...src.matchAll(/'([A-Z][A-Za-z' ,!.?]{9,}[!.?])'/g)].map((m) => m[1])); assert.ok(lines.size >= 12, String(lines.size)); for (const s of lines) goodLine(s, 90); goodLine('Try your bow! You have three free arrows.'); goodLine('These boards got away: owl, bee.');
});

// ---------------------------------------------------------------- arrows and boards
test('sling: an arrow meets the rings or the word, whatever the length of a step', () => {
  const b = { x: 200, y: 160, w: 130 }, cx = 200 - 65 + 22; for (const n of [1, 3, 40]) { let hit = null; for (let i = 0; i < n && !hit; i++) { const a = (k) => [cx + 3, 486 - 400 * k]; hit = meets(...a(i / n), ...a((i + 1) / n), b); } assert.ok(hit && Math.abs(hit.off - 3 / 22) < 1e-9 && hit.off < BULL, 'the same ring with ' + n + ' steps'); }
  assert.equal(meets(240, 486, 240, 86, b).off, 1, 'the word'); assert.equal(meets(100, 486, 100, 86, b), null); assert.equal(meets(cx, 486, cx, 300, b), null, 'too short'); assert.equal(widthOf(['is', 'are']), 118); assert.ok(widthOf(['a kumquat tree']) <= 232);
});
test('sling: lane, speed, size and place say nothing about the right board', () => {
  for (const level of [1, 2, 3]) { const rnd = prng(level), sum = { lane: [0, 0, 0], left: 0, x: 0, n: 0 }; for (let i = 0; i < 260; i++) { const g = deepGame(rnd, { level, grade: 6, cards: cardsOf(6, 5) }); g.step = null; const seen = new Set(); let guard = 0; while (g.phase !== 'gap' && guard++ < 900) { if (g.shown) g.shown.t = g.shown.min = 0; g.awake = true; g.left = 0; g.idle = 9; g.shots = 0; g.update(0.1); } assert.equal(g.phase, 'gap'); const b = g.boards.find((q) => q.ok); assert.equal(new Set(g.boards.map((q) => q.w)).size, 1); assert.equal(new Set(g.boards.map((q) => Math.abs(q.vx).toFixed(6))).size, 1); for (const q of g.boards) seen.add(q.lane); assert.equal(seen.size, 3); sum.lane[b.lane] += 1; if (b.vx < 0) sum.left += 1; sum.x += b.x; sum.n += 1; }
    for (const k of sum.lane) assert.ok(k > 55 && k < 120, String(sum.lane)); assert.ok(sum.left > 90 && sum.left < 170, String(sum.left)); assert.ok(Math.abs(sum.x / sum.n - 280) < 25, String(sum.x / sum.n)); }
});

// ---------------------------------------------------------------- players
/** Will another board come into the way while the arrow flies? A child sees that too: two boards that close in on each other. */
const crossed = (g, b, [x, y]) => g.boards.some((q) => { if (q === b || q.state !== 'fly' || q.y < y + 5) return false; for (const px of [-8, 0, 8]) { const s = Math.hypot(x - BOW.x, q.y - BOW.y) / 1150, u = q.wheel ? { ...q, x: 280 + Math.cos(q.a + g.turn + 0.36 * g.way * s) * 164, y: 226 + Math.sin(q.a + g.turn + 0.36 * g.way * s) * 70 } : { ...q, x: q.x + (q.vx || 0) * s }; if (meets(BOW.x, BOW.y, x + px, y, u)) return true; } return false; });
/** Aims at a board as somebody who can shoot: a little ahead of it. False when another board is in the way. dx: beside the middle of the rings. */
function shoot(g, b, { dx = 0, blind = false } = {}) {
  const at = (s) => { const w = b.wheel ? 0.36 * g.way * s : 0; return b.wheel ? [280 + Math.cos(b.a + g.turn + w) * 164 - b.w / 2 + 22, 226 + Math.sin(b.a + g.turn + w) * 70] : [(b.ball ? b.x : b.x - b.w / 2 + 22) + (b.vx || 0) * s, b.y]; };
  let [x, y] = at(0); for (let i = 0; i < 3; i++) [x, y] = at((Math.hypot(x - BOW.x, y - BOW.y) - 20) / 1150); x += dx; const L = Math.hypot(x - BOW.x, y - BOW.y);
  g.down(BOW.x, BOW.y + 4); if (!g.aim) return false; g.drag(BOW.x - (x - BOW.x) / L * 80, BOW.y - (y - BOW.y) / L * 80); const h = g.aimed(); if (!blind && (h && h.b !== b && h.b.tg !== b || crossed(g, b, [x, y]))) { g.drag(BOW.x, BOW.y + 3); g.up(); assert.ok(!g.arrow, 'a short pull shoots nothing'); return false; } g.up(); return !!g.arrow;
}
/** The rings, and when something is in the way, the word itself. */
const aim3 = (g, b, only = false) => shoot(g, b) || !only && (shoot(g, b, { dx: b.w - 60 }) || shoot(g, b, { dx: b.w / 2 }) || shoot(g, b, { dx: -13 }));
const live = (g) => g.boards.filter((b) => b.state === 'fly' && b.x > 40 && b.x < 520);
const HANDS = {
  random: { volley: (g, r) => { g.keys = true; g.angle = (r() - 0.5) * 2.4; g.key('Space'); }, gap: (g, r) => { g.angle = (r() - 0.5) * 2.4; g.key('Space'); } },
  still: { volley() {}, gap() {} },
  blind: { volley: (g, r) => { const l = live(g); if (l.length) shoot(g, pick(l, r)); }, gap: (g, r) => shoot(g, pick(g.boards, r)) },
  half: { volley: (g, r) => { g.know = g.know || new Map(); const l = live(g).filter((b) => { if (!g.know.has(b.word)) g.know.set(b.word, r() < 0.5 ? b.ok : r() < 0.5); return g.know.get(b.word); }); if (l.length) shoot(g, pick(l, r)); }, gap: (g, r) => { if (g.guess !== g.step) { g.guess = g.step; const no = pick(g.boards.filter((b) => !b.ok), r); g.my = pick(g.boards.filter((b) => b !== no), r); } shoot(g, g.my); } },
  reader: { volley: (g) => { for (const b of live(g).filter((x) => x.ok)) if (aim3(g, b)) return; }, gap: (g) => { const b = g.boards.find((x) => x.ok); if (g.gold > 0 && g.step.wheel && !g.golden && !g.step.trial) g.key('KeyG'); if (g.sq && g.sq.state === 'fly' && g.sq.t > 2.5 && shoot(g, g.sq)) return; aim3(g, b, g.golden); } },
};
/** One whole visit on the real board. wait: seconds between two shots. */
function visit(hand, rnd, o, { wait = 1.1, dt = 0.05, each = null } = {}) {
  const g = deepGame(rnd, o); let pause = 0, n = 0;
  while (!g.over && n++ < 40000) {
    g.update(dt); pause -= dt; if (each) each(g); if (g.shown) { if (g.shown.min <= 0) g.key('Space'); continue; } if (g.calm > 0 || g.arrow || pause > 0 || g.over) continue; pause = wait;
    if (g.phase === 'volley') hand.volley(g, rnd); else if (g.phase === 'gap') hand.gap(g, rnd); else if (hand !== HANDS.still && g.phase === 'grand') shoot(g, g.big, { blind: true }); else if (hand !== HANDS.still && g.phase === 'free' && g.targets.length) shoot(g, { ...g.targets[0], y: g.targets[0].yy, ball: true }, { blind: true });
  }
  assert.ok(g.over, 'the visit ends'); for (let i = 0; i < 80 && !g.done(); i++) g.update(0.05); return g.done();
}
const VISITS = +process.env.VISITS || 120, ONLY = +process.env.LEVEL || 0;
for (const level of [1, 2, 3]) if (!ONLY || ONLY === level) test(`sling level ${level}: guessing, standing still and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => { const grade = pick([6, 7, 8, 9], rnd); return visit(HANDS[name], rnd, { grade, level, cards: cardsOf(grade, 1 + Math.floor(rnd() * 12)) }, { dt: 0.1 }); }, VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05], half: [0, 0.3] } : {}), []); assert.ok(rates.reader.clean > 0.95 && rates.half.clean < 0.02 && rates.reader.skill > 0.6, JSON.stringify(rates.reader));
});
test('sling: points, ids, the idea that comes back, the helper, the other sentences of the next visit', () => {
  const o = { level: 1, grade: 6, cards: cardsOf(6, 5) }, r = visit(HANDS.reader, prng(3), o); assert.deepEqual([r.id, r.right, r.asked, r.study, r.goal, r.clean, r.score === r.pts], ['sling', 9, 9, 'grammar', true, true, true]); assert.equal(r.seen.length, 10); assert.ok(r.pts > 9 * 15); assert.deepEqual(r.miss, []); assert.ok(r.seen.every((x) => x.length <= 40));
  const helped = visit(HANDS.reader, prng(3), { ...o, helper: true }); assert.ok(helped.goal && !helped.skill && helped.helper); let extra = 0, at = 0; const bad = { volley: HANDS.reader.volley, gap: (g) => { if (g.n === 1 && !g.step.extra) shoot(g, g.boards.find((b) => !b.ok)); else HANDS.reader.gap(g); } };
  const w = visit(bad, prng(4), o, { each: (g) => { if (g.step && g.step.extra && !g.step.seen) { g.step.seen = true; extra += 1; at = g.n; assert.equal(g.q.unit.slice(0, 2), 'g6'); } } }); assert.equal(w.right, 8); assert.equal(extra, 1, 'the idea comes back once'); assert.ok(at >= 4); assert.deepEqual(w.miss, [], 'and is mended'); assert.ok(w.goal && !w.clean);
  const st = lvOf({}, 'sling', 3); st.seen = r.seen; const two = visit(HANDS.reader, prng(3), { ...o, st }); assert.equal(two.seen.filter((x) => r.seen.includes(x)).length, 0, 'the next visit has other sentences and another rule'); const none = visit(HANDS.still, prng(6), o); assert.ok(!none.goal && none.score === 0 && none.right === 0); assert.ok(none.miss.length >= 7);
});
test('sling: a wrong board turns to stone and takes one away; all other arrows of a volley are free', () => {
  const g = deepGame(prng(2), { level: 2, grade: 6, cards: cardsOf(6, 3) }); for (let i = 0; i < 900 && !g.volleys.length; i++) { g.update(0.05); if (g.phase !== 'volley' || g.arrow || g.shown || g.calm > 0) continue; const want = live(g).find((b) => b.ok === (g.stones > 0)); if (want) aim3(g, want); if (g.note && !g.note.good) { assert.ok(frame(g).join(' ').includes(g.note.word)); assert.ok(g.rule.no.some((q) => q.why === g.note.text)); } }
  assert.equal(g.stones, 1); assert.ok(g.tally >= 2); assert.equal(g.volleys[0], g.tally - 1); assert.equal(g.shots, 9);
});
test('sling: three arrows for a sentence, none for a miss; the squirrel gives its arrow back; the golden arrow counts only in the middle', () => {
  const to = (level, f, seed = 5) => { const g = deepGame(prng(seed), { level, grade: 6, cards: cardsOf(6, 5) }); let k = 0; while (!f(g) && k++ < 6000) { g.update(0.05); if (g.shown) g.shown.t = g.shown.min = 0; else if (g.phase === 'gap' && !g.arrow && !(g.calm > 0) && !(g.sq && g.sq.state === 'fly' && f(g) === false && g.sq.t < 3.2)) shoot(g, g.boards.find((b) => b.ok)); else if (g.phase !== 'gap') { g.awake = true; g.left = Math.min(g.left, 0); g.idle = 9; if (g.phase === 'free') g.shots = 0; } } assert.ok(f(g)); while (g.calm > 0) g.update(0.05); return g; }, off = (g) => { g.keys = true; g.angle = 1.4; g.key('Space'); for (let i = 0; i < 20 && g.arrow; i++) g.update(0.05); };
  { const g = to(1, (q) => q.phase === 'gap'); assert.equal(g.shots, 3); off(g); assert.equal(g.shots, 2); assert.ok(!g.shown && g.n === 0, 'a miss is no answer'); off(g); off(g); g.update(0.05); assert.ok(g.shown && !g.shown.ok && g.shown.out); assert.equal(g.n, 1); assert.ok(frame(g).join(' ').includes(g.q.full.split(' ')[0])); }
  { const g = to(2, (q) => q.sq && q.sq.state === 'fly' && q.sq.t > 3 && q.phase === 'gap' && !q.shown && !q.arrow); const was = g.shots; let k = 0; while (g.sq.state === 'fly' && k++ < 60) { if (!g.arrow) shoot(g, g.sq); g.update(0.05); } assert.equal(g.sq.state, 'saved'); assert.equal(g.shots, was); assert.equal(g.saved, 1); assert.ok(!g.shown); for (let i = 0; i < 5; i++) { g.update(0.4); frame(g, i); } }
  { const g = to(3, (q) => q.phase === 'gap' && q.step.wheel); const right = g.boards.find((b) => b.ok); g.key('KeyG'); assert.ok(g.golden); g.key('KeyG'); assert.ok(!g.golden); g.down(GOLD.x + 20, GOLD.y + 20); assert.ok(g.golden && !g.aim); let k = 0; while (!g.arrow && k++ < 200) { shoot(g, right, { dx: 14 }); g.update(0.02); } while (g.arrow) g.update(0.02); assert.ok(!g.shown && g.n === 3, 'beside the middle: no answer'); assert.equal(g.gold, 2); assert.ok(frame(g).join(' ').includes('golden')); const pts = g.pts; g.key('KeyG'); k = 0; while (!g.shown && k++ < 400) { if (!g.arrow) shoot(g, right); g.update(0.02); } assert.ok(g.shown.ok); assert.equal(g.pts - pts, 90); assert.equal(g.goldBulls, 1); }
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: S.LEVELS, st: lvOf({}, 'sling', 3), ...o });
/** Shoots with the arrow keys as a child does: hold left or right, then the fine keys, then Space. */
function byKeys(g, b, dt = 1 / 60) {
  for (let i = 0; i < 130 && !g.arrow && !g.shown && !g.over; i++) { const x = (b.tg ? b.tg.x : b.ball ? b.x : b.x - b.w / 2 + (i > 60 ? b.w - 38 : 22)), y = b.tg ? b.tg.yy : b.y, fly = Math.hypot(x - BOW.x, y - BOW.y) / 1150, v = b.wheel ? -Math.sin(b.a + g.turn) * 164 * 0.36 * g.way : b.vx || 0, want = Math.atan2(x + v * fly - BOW.x, BOW.y - y), d = want - g.angle, held = new Set(); if (b.state && b.state !== 'fly') return false; if (Math.abs(d) > 0.03) held.add(d < 0 ? 'ArrowLeft' : 'ArrowRight'); else if (Math.abs(d) > 0.004) held.add(Math.sign(d) === Math.sign(g.angle) ? 'ArrowDown' : 'ArrowUp'); if (Math.abs(d) < 0.02) { const h = g.aimed(); if (h && (h.b === b || h.b.tg === b.tg && b.tg) && !crossed(g, b, [x + v * fly, y])) g.key('Space'); } g.update(dt, held); }
  return !!g.arrow;
}
for (const how of ['keys', 'finger']) test(`sling: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of [1, 2, 3]) for (const grade of [6, 8]) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade, cards: cardsOf(grade, 5), theme: ['', 'mountain', 'volcano'][level - 1] }), 'sling', lv); let k = 0, trial = 0, wrong = false, shows = 0, words = '', last = null;
    frame(g, 0); run(g, 0.2); g.key('Space'); assert.ok(g.card.open && g.phase === 'start', 'nothing moves under the card'); run(g, 0.5); assert.ok(frame(g).join(' ').includes(S.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else { g.down(280, 470); g.up(); assert.ok(g.card.open); g.click(280, 470); } assert.ok(!g.card.open); assert.equal(g.shots, 3); run(g, 0.7);
    while (!g.over && k++ < 3000) {
      if (g.shown) { if (g.shown !== last) { last = g.shown; shows += 1; words = frame(g, k).join(' '); for (const w of g.shown.line.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); } run(g, 0.3); frame(g, k + 0.5); continue; } if (g.calm > 0 || g.arrow) { run(g, 0.05); continue; }
      if (g.phase === 'gap' && g.step !== g.looked) { g.looked = g.step; words = frame(g, k).join(' '); for (const w of g.q.q.split(' ')) assert.ok(words.includes(w), w); for (const o of g.q.options) assert.ok(words.includes(o)); assert.equal(lastSaid(), clean(g.q.q)); if (g.step.trial) { trial += 1; assert.equal(g.n, 0); } for (const b of g.boards) assert.ok(b.x - b.w / 2 >= 4 && b.x + b.w / 2 <= 556 && b.y > 110 && b.y < 330, `${b.x} ${b.w}`); }
      if (g.phase === 'volley' && g.step !== g.looked) { g.looked = g.step; words = frame(g, k).join(' '); for (const w of g.rule.ask.split(' ')) assert.ok(words.includes(w), w); assert.equal(lastSaid(), clean(g.rule.ask)); }
      const bad = g.phase === 'gap' && g.n === 2 && !wrong, list = g.phase === 'free' ? g.targets.filter((q) => q.x > 60 && q.x < 500).map((tg) => ({ tg, ball: true, x: tg.x, y: tg.yy, r: tg.r, vx: tg.vx })) : g.phase === 'grand' ? [g.big] : g.phase === 'gap' ? g.boards.filter((b) => b.ok !== bad) : live(g).filter((b) => b.ok); let shot = false;
      for (const b of list) if ((shot = how === 'keys' ? byKeys(g, b) : shoot(g, b))) break; if (!shot) run(g, 0.2); else { while (g.arrow) run(g, 0.02, 0.02); frame(g, k + 0.2); if (g.shown && bad) { wrong = true; assert.ok(!g.shown.ok); assert.ok(g.shown.why.length > 5 && g.shown.why.length < 120); } }
    }
    assert.ok(g.over && wrong && trial === 1, `${how} ${level} ${grade}`); assert.equal(g.n, 9); assert.equal(g.right, 8); assert.ok(shows >= 11); for (let i = 0; i < 12; i++) { run(g, 0.3); frame(g, 100 + i * 0.3); } assert.ok(frame(g, 200).includes('8 / 9')); const r = g.done(); assert.equal(r.level, level); assert.ok(r.goal && !r.clean, `${how} ${level} ${grade} ${g.volleys} ${JSON.stringify(r)}`); const p = {}; assert.equal(finish(p, 'sling', 3, level, r).opened, Math.min(3, level + 1));
  }
});
test('sling: the longest sentences and boards fit in the picture', () => {
  for (const grade of [6, 7, 8, 9]) for (let u = 1; u <= 12; u += 1) { const long = [...S.gapPool(grade, u).now].sort((a, b) => b.full.length + b.why.length - a.full.length - a.why.length).slice(0, 2), wide = [...S.gapPool(grade, u).now].sort((a, b) => Math.max(...b.options.map((o) => o.length)) - Math.max(...a.options.map((o) => o.length)))[0];
    for (const item of [...long, wide]) { const g = deepGame(prng(1), { level: 3, grade, cards: cardsOf(grade, u) }); let k = 0; while (!(g.phase === 'gap') && k++ < 3000) { g.awake = true; g.left = 0; if (g.shown) g.shown.t = g.shown.min = 0; g.update(0.05); } Object.assign(g.step, { item }); g.q = item; frame(g); for (const o of item.options) assert.ok(widthOf(item.options) - 52 >= o.length * 18.5 * 0.54, o); g.boards.find((b) => !b.ok).state = 'fly'; g.shown = { ok: false, line: item.full, why: item.why, t: 3, min: 3 }; frame(g, 2); } }
});
test('sling: nothing moves before the sentence can be read; the first touch starts the boards; a visit lasts two to eight minutes', () => {
  const g = deepGame(prng(8), { level: 2, grade: 6, cards: cardsOf(6, 5) }); while (g.phase !== 'gap') { g.awake = true; g.left = 0; if (g.shown) g.shown.t = g.shown.min = 0; g.update(0.05); } const x = g.boards.map((b) => b.x); assert.ok(g.quiet >= g.q.q.split(' ').length * 0.45 + 1.9); run(g, g.quiet - 0.2); assert.deepEqual(g.boards.map((b) => b.x), x); run(g, 0.5); assert.notDeepEqual(g.boards.map((b) => b.x), x);
  const h = deepGame(prng(9), { level: 2, grade: 6, cards: cardsOf(6, 5) }); run(h, 0.7); assert.ok(!h.awake); h.down(280, 480); assert.ok(h.awake && h.aim); assert.ok(h.left > S.VOLLEY_TIME + 3, 'the time to read is not lost');
  for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 8; i++) { let sec = 0, next = 0, step = null; const slow = { volley: HANDS.reader.volley, gap: (q) => { if (q.step !== step) { step = q.step; next = sec + q.q.q.split(' ').length * 0.55 + 3.5; } if (sec >= next) HANDS.reader.gap(q); } }; visit(slow, prng(50 + i), { level, grade: i % 2 ? 6 : 8, cards: cardsOf(i % 2 ? 6 : 8, 4) }, { wait: 1.8, each: () => { sec += 0.05; } }); sum += sec; } const min = sum / 8 / 60; if (process.env.VISITS) console.log('minutes', level, min.toFixed(1)); assert.ok(min > 1.8 && min < 8, `level ${level}: ${min.toFixed(1)} minutes`); }
});
test('sling: leaving, R, one frame a second, the map, an unknown grade', () => {
  const out = [], ar = Object.create(Arcade.prototype), lv = lvl(1); ar.el = { classList: { add() {} } }; ar.onFinish = (g, r) => out.push(r); { const g = withLevel(deepGame(prng(2), lv), 'sling', lv); run(g, 0.2); assert.equal(g.shots, 3); ar.game = g; ar.key('KeyR'); assert.ok(lastSaid().includes('free arrows')); g.down(280, 470); g.drag(300, 560); g.up(); assert.equal(g.shots, 3, 'dead for half a second'); run(g, 0.5); g.down(280, 470); g.drag(300, 560); g.up(); assert.equal(g.shots, 2, 'a drag takes one arrow at once'); assert.ok(g.title.includes('Archery') && g.title.includes('Màn 1')); ar.key('Escape'); assert.equal(out[0], null); }
  { const g = withLevel(deepGame(prng(2), lv), 'sling', lv); let k = 0; while (!g.over && k++ < 900) { g.update(1, new Set(k % 3 ? ['ArrowLeft'] : [])); frame(g, k); } assert.ok(g.over, 'one frame a second'); ar.game = g; ar.key('Escape'); assert.equal(out[1].id, 'sling'); assert.equal(out[1].level, 1); assert.ok(!out[1].goal); }
  const map = levelMap(S.LEVELS, lvOf({}, 'sling', 3), { title: MAP.title, look: MAP.look, scene: (c, t) => MAP.scene(c, t, 'mountain') }); frame(map); const odd = deepGame(prng(1), { grade: 5, level: 1, cards: [] }); run(odd, 2); frame(odd); assert.ok(LANES.length === 3 && fakeCanvas().ctx);
});
