// Dream Weaver with levels (core/deep/dream.js, ui/deep/dream.js): node --test tests/game_dream.test.mjs
// 1 the stories and every task made of them, 2 players made of rules, 3 the board played with keys and with a finger, 4 leaving, guests, helper and
// the Dream Book. VISITS=2000 plays the full number of visits of the plan. The tasks without answers for a second reader: tests/deep_print.mjs dream.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/core/deep/dream.js';
import { deepGame, strip, bead, door, tiles, row, caption } from '../src/ui/deep/dream.js';
import { SCENES, SIGNS } from '../src/ui/deep/dream_art.js';
import { SCENES2, SIGNS2, SPOTS } from '../src/ui/deep/dream_art2.js';
import { withLevel } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { PRIZES } from '../src/core/landgames.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], LV = [1, 2, 3], BR = [0, 1];
const words = (s) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter((w) => w.length > 3);
/** Every task of a level: f(q, page, s, br, step). page: the lines that are open when the question comes. */
function tasks(level, rnd, f) {
  for (const grade of BAND) for (const s of D.storiesOf(level, grade)) for (const br of BR) for (const nth of [0, 1]) { let page = D.given(level) ? [s.l[0]] : [];
    for (const st of D.stepsOf(level, nth)) { if (st.kind === 'fork') { page = level < 3 ? [s.f[br]] : [D.forkLine(s, br, false)]; continue; } const q = st.kind === 'next' ? D.makeNext(s, st.k, br, rnd) : st.kind === 'order' ? D.makeOrder(s, st.page, br, st.odd, rnd) : st.kind === 'end' ? D.makeEnd(s, br, rnd) : D.makeLink(st.k < 3 ? s['k' + st.k] : s.z[br], rnd); f(q, page, s, br, st); if (st.kind === 'end') page = [q.right]; else page = [...page, ...[q.right].flat()]; } }
}

test('dream: the rows of the levels, the size of the visit, the words', () => {
  goodLevels(D.LEVELS); assert.equal(D.LEVELS.length, 5); assert.equal(PRIZES.dream.score, D.NEED); assert.equal(PRIZES.dream.of, D.POINTS); assert.ok(D.HELPER.en && D.HELPER.vi);
  for (const level of LV) { for (const nth of [0, 1]) { const st = D.stepsOf(level, nth); assert.equal(st.reduce((a, x) => a + (x.pts || 0), 0) * D.STORIES, D.POINTS); assert.equal(st.filter((x) => x.kind === 'fork').length, 1); assert.equal(st.filter((x) => x.skill).length, 1); } for (const g of BAND) assert.equal(D.storiesOf(level, g).length, 3); }
  for (const x of D.WORDS.split('|')) assert.match(x, /^[a-z' ]+:\S.+$/);
});
for (const level of LV) test(`dream level ${level}: every line is good English, every mistake has words that prove it, one answer is right`, () => {
  const rnd = prng(level), lines = new Set();
  for (const g of BAND) for (const s of D.storiesOf(level, g)) for (const br of BR) { const all = D.whole(s, br); assert.equal(all.length, level < 3 ? 6 : 5); for (const l of all) goodLine(l, g >= 8 ? 105 : 95); assert.ok(s.title.length <= 26); if (level < 3) goodLine(s.f[br], 100); assert.ok(SCENES[s.plot], 'a picture for ' + s.plot); if (level < 3) assert.equal(SIGNS[s.plot].length, 2); }
  for (let k = 0; k < 20; k++) tasks(level, rnd, (q, page, s, br) => {
    const text = page.join(' '), here = (m) => assert.ok(text.includes(m), `"${m}" is not on the page: ${text}`);
    if (q.options) { assert.equal(q.options.length, 4); assert.equal(q.options.filter((o) => o.ok).length, 1); assert.equal(q.options.findIndex((o) => o.ok), q.a); assert.equal(new Set(q.options.map((o) => o.t)).size, 4);
      for (const o of q.options) { if (q.kind === 'next') { goodLine(o.t, 100); lines.add(o.t); } if (o.ok) continue; assert.ok(o.need || o.mark, o.t); if (o.mark) here(o.mark); goodLine((q.kind === 'end' ? D.reasonEnd(q) : D.reasonLine(o)).line, 90); } if (q.kind === 'end') { goodLine(q.right); for (const o of q.options) goodLine(`${q.start} ${o.t}`); } }
    else if (q.scraps) { assert.deepEqual([...q.scraps].filter((x) => x.i >= 0).sort((a, b) => a.i - b.i).map((x) => x.t), q.right); assert.ok(!q.scraps.filter((x) => x.i >= 0).every((x, i) => x.i === i), 'not in order from the start'); for (const x of q.scraps) { goodLine(x.t, 100); if (x.mark && x.other) here(x.mark); } }
    else { assert.equal(q.s.split('___').length - 1, q.n); goodLine(q.right, 112); assert.equal(new Set(q.words).size, q.words.length); for (const w of q.a) assert.ok(q.words.includes(w)); assert.equal(q.m.length >= 1, true); for (const m of q.m) assert.ok(q.s.includes(m), `${m}: ${q.s}`); for (const w of q.words) if (w !== q.a[0]) goodLine(D.reasonLink(q, [w, q.a[1]]).line, 90); }
    for (const m of D.helpMarks(q)) assert.ok([text, q.s || '', ...(q.scraps || []).map((x) => x.t)].join(' ').toLowerCase().includes(m.toLowerCase()), 'the helper underlines ' + m);
  });
  if (level === 1) assert.ok(lines.size >= 90, String(lines.size));
});
test('dream: a torn page is judged for the right reason', () => {
  const rnd = prng(5); tasks(2, rnd, (q, page, s, br, st) => { const at = (i) => q.scraps.findIndex((x) => x.i === i), good = Array.from({ length: q.n }, (_, i) => at(i)); assert.ok(D.judgeOrder(q, good).ok);
    const swap = [...good]; [swap[0], swap[1]] = [swap[1], swap[0]]; const a = D.judgeOrder(q, swap); assert.ok(!a.ok); assert.equal(a.at, 0); goodLine(a.line, 90); assert.ok(q.scraps[swap[0]].need, 'a line that comes too early asks for what is missing');
    q.scraps.forEach((x, i) => { if (x.i >= 0) return; const b = D.judgeOrder(q, [good[0], i, good[2]].slice(0, q.n)); assert.ok(!b.ok && b.at === 1); goodLine(b.line, 100); if (st.page === 2) assert.match(b.line, /other door/); }); });
});
test('dream: the single stitches are complete and never the same twice in a row', () => {
  const rnd = prng(6); for (const kind of ['next', 'order', 'link']) { const used = []; for (let i = 0; i < 3; i++) { const q = D.makeMini(kind, rnd, used); assert.ok(!used.includes(q.id)); used.push(q.id); assert.equal(q.kind, kind); if (q.options) { goodLine(q.page[0]); for (const o of q.options) { goodLine(o.t); if (o.mark) assert.ok(q.page[0].includes(o.mark)); if (!o.ok) goodLine(D.reasonLine(o).line, 90); } } else if (q.scraps) { for (const x of q.scraps) goodLine(x.t); } else goodLine(q.right); } assert.ok(D.makeMini(kind, rnd, used).id); }
});

// ---------------------------------------------------------------- players
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length], shuffled = (a, r) => a.map((x) => [r(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), by = (n, f, r) => { const v = Array.from({ length: n }, (_, i) => f(i)), m = Math.max(...v); return pick(v.flatMap((x, i) => (x === m ? [i] : [])), r); };
/** What each player does: an option, a list of scraps, a list of words. */
const HANDS = {
  random: { choose: (g, r) => Math.floor(r() * g.q.options.length), sew: (g, r) => shuffled(g.q.scraps.map((_, i) => i), r).slice(0, g.q.n), tie: (g, r) => g.q.a.map(() => Math.floor(r() * g.q.words.length)) },
  still: {},
  // looks at the shapes only: the longest strip, the scraps from top to bottom, the first word
  blind: { choose: (g, r) => by(g.q.options.length, (i) => g.q.options[i].t.length, r), sew: (g) => g.q.scraps.map((_, i) => i).slice(0, g.q.n), tie: (g) => g.q.a.map(() => 0) },
  // looks for words of the last line; knows which scraps belong to the story but not why one comes first; hesitates between two joining words
  half: { choose: (g, r) => (g.phase === 'end' ? pick(g.q.options.flatMap((o, i) => (o.ok || o.other ? [i] : [])), r) : by(g.q.options.length, (i) => { const w = words(g.page[g.page.length - 1]); return words(g.q.options[i].t).filter((x) => w.includes(x)).length; }, r)), sew: (g, r) => shuffled(g.q.scraps.flatMap((x, i) => (x.i >= 0 || !x.other ? [i] : [])), r).slice(0, g.q.n), tie: (g, r) => g.q.a.map((w) => (r() < 0.5 ? g.q.words.indexOf(w) : Math.floor(r() * g.q.words.length))) },
  reader: { choose: (g) => g.q.a, sew: (g) => Array.from({ length: g.q.n }, (_, k) => g.q.scraps.findIndex((x) => x.i === k)), tie: (g) => g.q.a.map((w) => g.q.words.indexOf(w)) },
};
HANDS.short = { ...HANDS.random, choose: (g, r) => by(g.q.options.length, (i) => -g.q.options[i].t.length, r) };
const kindOf = (g) => (g.phase === 'next' || g.phase === 'end' ? 'choose' : g.phase === 'order' ? 'sew' : 'tie');
/** One answer with keys. */
const give = (g, a) => { if (kindOf(g) === 'choose') g.key('Digit' + (a + 1)); else { for (const i of a) g.key('Digit' + (i + 1)); if (g.phase === 'order') g.key('Space'); } };
function visit(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0;
  while (!g.over && guard++ < 300) { if (g.phase === 'start' || g.shown || g.calm > 0) { g.update(g.shown ? 9 : 0.6); continue; } if (g.phase === 'tale') { g.update(1); g.key('Space'); continue; } if (g.phase === 'fork') { g.key(rnd() < 0.5 ? 'Digit1' : 'Digit2'); continue; } if (each) each(g); if (!hand.choose) { g.update(60); if (guard > 60) return { goal: false, g }; continue; } give(g, (hand[kindOf(g)])(g, rnd)); }
  assert.ok(g.over, 'the visit ends'); g.update(1); g.key('Enter'); return g.done();
}
const VISITS = +process.env.VISITS || 400;
for (const level of LV) test(`dream level ${level}: guessing, shapes, half reading and standing still do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS, ['random', 'still', 'blind', 'half', 'reader', 'short']); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, { short: [0, 0.05], ...(VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05] } : {}) }), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 1); assert.ok(rates.half.clean < 0.03);
});
test('dream: the points, the ids, the kind of stitch that comes back, other stories next time', () => {
  for (const level of LV) { const r = visit(HANDS.reader, prng(3), { level, grade: 6 }); assert.deepEqual([r.id, r.score, r.asked, r.goal, r.clean, r.skill, r.pts], ['dream', 8, 8, true, true, true, 80 + (level === 2 ? 2 : 6) * 5]); assert.equal(r.seen.length, 2); assert.deepEqual(r.miss, []); assert.equal(r.keep.book.length, 2); goodLine(r.text.replace(/^Dream Weaver: \d of \d/, 'We have'));
    const helped = visit(HANDS.reader, prng(3), { level, grade: 6, helper: true }); assert.ok(helped.goal && helped.clean && !helped.skill, 'the helper keeps the skill star for another day');
    let extra = 0; const kind = ['next', 'order', 'link'][level - 1], once = { ...HANDS.reader }; for (const k of ['choose', 'sew', 'tie']) once[k] = (g, r2) => (g.n === 0 && !g.step.extra ? (k === 'choose' ? (g.q.a + 1) % 4 : k === 'sew' ? HANDS.reader.sew(g).reverse() : [g.q.words.findIndex((w) => w !== g.q.a[0])]) : HANDS.reader[k](g, r2)); const w = visit(once, prng(4), { level, grade: 8 }, (g) => { if (g.step.extra) { extra += 1; assert.equal(g.q.kind, kind); assert.ok(g.n >= 2); } });
    assert.equal(w.score, level === 2 ? 6 : 7); assert.equal(extra, 1, 'the kind comes back once'); assert.ok(w.goal && !w.clean); assert.deepEqual(w.miss, [], 'and is mended'); assert.equal(w.undone, 0);
    const none = visit({ choose: (g) => (g.q.a + 1) % g.q.options.length, sew: (g) => HANDS.reader.sew(g).reverse(), tie: (g) => g.q.a.map((x) => (g.q.words.indexOf(x) + 1) % g.q.words.length) }, prng(5), { level }); assert.equal(none.score, 0); assert.deepEqual(none.miss, [kind]); assert.ok(none.undone >= 2 && none.undone <= 8, `the level card tells how many went wrong, not one kind (${none.undone})`); let again = 0; visit(HANDS.reader, prng(6), { level, st: { seen: none.seen, miss: none.miss, pts: [], stars: [] } }, (g) => { if (g.step.extra) again += 1; }); assert.equal(again, 1, 'and it opens the extra of the next visit');
    const mine = {}; finish(mine, 'dream', 3, level, r); const st = lvOf(mine, 'dream', 3), second = visit(HANDS.reader, prng(3), { level, grade: 6, st }); assert.ok(second.seen.some((x) => !r.seen.includes(x)), 'a new story');
  }
});
test('dream: one mistake on a torn page can be mended for one point, a second one shows the page', () => {
  for (const mend of [true, false]) { let k = 0; const r = visit({ ...HANDS.reader, sew: (g) => { const good = HANDS.reader.sew(g); if (g.n) return good; k += 1; return k === 1 || !mend ? [...good].reverse() : good; } }, prng(7), { level: 2 }); assert.equal(r.score, mend ? 7 : 6); assert.equal(k, 2); assert.ok(r.goal && !r.clean && r.skill, 'the skill star looks at the second pages only'); }
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: D.LEVELS, st: lvOf({}, 'dream', 3), ...o }), SAID = (s) => clean(s);
for (const how of ['keys', 'finger']) test(`dream: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of LV) for (const grade of BAND) for (const door of BR) {
    const lv = lvl(level, { first: true }), g = withLevel(deepGame(prng(level * 10 + grade), { ...lv, grade }), 'dream', lv), mid = (b) => { assert.ok(b.w >= 44 && b.h >= 44 && b.x >= 8 && b.x + b.w <= 552 && b.y + b.h <= 556, JSON.stringify(b)); g.click(b.x + b.w / 2, b.y + b.h / 2); }, keys = how === 'keys'; let tries = 0, guard = 0, tales = 0;
    run(g, 0.2); g.key('Digit1'); assert.ok(g.card.open && g.phase === 'start', 'nothing moves under the card'); run(g, 0.4); assert.ok(frame(g).join(' ').includes(D.LEVELS[level - 1].en)); if (keys) g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); run(g, 0.8); assert.ok(g.step.trial, 'one try without points');
    while (!g.over && guard++ < 60) {
      const text = () => frame(g, guard + 0.9).join(' '); frame(g, guard); frame(g, guard + 0.3); const now = text(); assert.ok(g.info().includes('/8')); for (const l of g.page) for (const w of l.split(' ')) assert.ok(now.includes(w), `"${w}" of the page is not in the picture`);
      if (g.phase === 'tale') { tales += 1; const at = g.at; g.key('Space'); assert.equal(g.at, at, 'the end of a story stays for a moment'); run(g, 0.8); const said = g.line; for (const l of D.whole(g.s, g.br)) assert.ok(said.includes(l)); if (keys) g.key('Space'); else g.click(440, 512); run(g, 0.7); continue; }
      if (g.phase === 'fork') { if (keys) g.key('Digit' + (door + 1)); else g.click(door ? 346 : 122, 450); assert.equal(g.br, door); if (level < 3) assert.equal(lastSaid(), SAID(g.page[0])); run(g, 0.7); continue; }
      if (g.step.trial) tries += 1; const bad = guard === 3, q = g.q, kind = kindOf(g);
      if (kind === 'choose') { for (const o of q.options) for (const w of o.t.split(' ')) assert.ok(now.includes(w), w); const i = bad ? (q.a + 1) % q.options.length : q.a; if (keys) g.key('Digit' + (i + 1)); else mid(strip(i, q.options.length)); }
      else if (kind === 'sew') { const want = HANDS.reader.sew(g); if (bad) want.reverse(); if (keys) { g.key('Digit' + (want[1] + 1)); g.key('Backspace'); } else { mid(strip(want[1], q.scraps.length)); mid(strip(want[1], q.scraps.length)); } assert.equal(g.picks.length, 0, 'a scrap can be taken back'); for (const i of want) { if (keys) g.key('Digit' + (i + 1)); else mid(strip(i, q.scraps.length)); assert.ok(!g.shown); } assert.ok(text().includes('Sew it!')); if (keys) g.key('Space'); else g.click(158, 306); }
      else { const want = HANDS.reader.tie(g); if (bad) want[0] = (want[0] + 1) % q.words.length; if (q.n > 1) { if (keys) { g.key('Digit' + (want[0] + 1)); g.key('Backspace'); } else { mid(bead(want[0], q.words.length)); g.click(200, 400); } assert.equal(g.picks.length, 0); } for (const i of want) if (keys) g.key('Digit' + (i + 1)); else mid(bead(i, q.words.length)); }
      assert.ok(g.shown, 'answered'); assert.equal(g.shown.ok, !bad); for (let i = 0; i < 4; i++) { run(g, 0.3); frame(g, guard + i * 0.24); } if (bad) assert.ok(text().includes(g.shown.why.line.split(' ')[0])); while (g.shown) run(g, 0.2); run(g, 0.6);
    }
    assert.equal(tries, 1); assert.equal(tales, 2); run(g, 1.2); assert.ok(frame(g).some((s) => s === '8 / 8' || s === '7 / 8' || s === '6 / 8'));
    if (keys) g.key('KeyB'); else g.click(170, 520); assert.ok(g.reading >= 0); const was = g.reading; assert.ok(frame(g).join(' ').includes('2/2')); if (keys) g.key('ArrowLeft'); else g.click(394, 446); assert.notEqual(g.reading, was); frame(g, 70); run(g, 40); assert.equal(g.done(), null, 'the open book waits'); if (keys) g.key('Enter'); else g.click(442, 516); assert.equal(g.reading, -1); run(g, 1); if (keys) g.key('Enter'); else g.click(392, 520); const r = g.done(); assert.equal(r.level, level); assert.ok(r.goal && !r.helper);
  }
});
test('dream: a double press answers once; nothing is ever lost by thinking; a visit lasts two to eight minutes', () => {
  const g = deepGame(prng(8), { level: 1 }); run(g, 0.7); g.key('Digit' + (g.q.a + 1)); g.key('Digit' + (g.q.a + 1)); run(g, 0.2); assert.equal(g.n, 1); while (g.shown) run(g, 0.1); g.key('Digit1'); assert.equal(g.n, 1, 'half a second of peace'); run(g, 0.7); run(g, 600, 0.5); assert.equal(g.n, 1, 'no clock'); assert.equal(g.done(), null);
  for (const level of LV) { let sum = 0; for (let i = 0; i < 12; i++) { const h = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8, first: i < 4 }); let sec = 0; const pass = (t) => { sec += t; run(h, t, 0.1); }, read = (s) => pass(s.split(' ').length * 0.55 + 1); while (!h.over) { if (h.phase === 'start' || h.shown || h.calm > 0) { pass(0.2); continue; } if (h.phase === 'tale') { read(D.whole(h.s, h.br).slice(3).join(' ')); pass(2); h.key('Space'); continue; } if (h.phase === 'fork') { read(D.forkLine(h.s, 0) + ' ' + D.forkLine(h.s, 1)); pass(2); h.key('Digit1'); continue; } read(h.page.slice(-1).join(' ') + ' ' + (h.q.options || h.q.scraps || [{ t: h.q.s + ' ' + h.q.words.join(' ') }]).map((o) => o.t).join(' ')); pass(h.phase === 'order' ? 10 : 4); give(h, HANDS.reader[kindOf(h)](h)); } sum += sec; } const min = sum / 12 / 60; if (process.env.VISITS) console.log('minutes', level, min.toFixed(1)); assert.ok(min > 2 && min < 8, `level ${level}: ${min.toFixed(1)} minutes`); }
});
test('dream: leaving, a guest, the helper, reading aloud', () => {
  const lv = lvl(1), g = withLevel(deepGame(prng(1), lv), 'dream', lv); run(g, 1); assert.equal(g.done(), null);
  const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); ar.game = g; ar.quit(); assert.ok(!out[0], 'leaving in the middle gives nothing');
  const w = deepGame(prng(2), { level: 1 }); let k = 0; while (!w.over && k++ < 200) { if (w.phase === 'start' || w.shown || w.calm > 0) w.update(9); else if (w.phase === 'tale') { w.update(1); w.key('Space'); } else if (w.phase === 'fork') w.key('Digit2'); else give(w, w.q.a); } w.key('KeyB'); assert.equal(w.done(), null); ar.game = w; ar.quit(); assert.ok(out[1] && out[1].goal, 'closing the window on the last card or in the book keeps the result');
  const guest = deepGame(prng(1), { level: 1, guest: true }), home = deepGame(prng(1), { level: 1 }); assert.notEqual(guest.help, home.help); for (const x of [guest, home]) assert.ok(x.help.length > 60 && !/—/.test(x.help));
  for (const level of LV) { const h = deepGame(prng(3), { level, helper: true }); run(h, 0.7); frame(h, 1); if (level < 3) { const page = h.page.join(' '); h.hear(); if (page) assert.ok(lastSaid().length > 5); } else { h.hear(); assert.ok(!lastSaid().includes('_')); } }
});
test('dream: the Dream Book keeps the endings, and lives with a broken one', () => {
  assert.deepEqual(D.bookOf(null), []); assert.deepEqual(D.bookOf({ book: 'x' }), []); assert.deepEqual(D.bookOf({ book: ['train.A.0', 'nothing.A.0', 5, 'train.A.0', 'mars.B.1', 'train.C.0'] }), ['train.A.0', 'mars.B.1']); assert.deepEqual(D.addEnding(['train.A.0', 'mars.B.1'], 'train.A.0'), ['mars.B.1', 'train.A.0']); assert.ok(D.BOOK_MAX >= D.ENDINGS);
  const mini = {}, r = visit(HANDS.reader, prng(9), { level: 1, grade: 6 }); finish(mini, 'dream', 3, 1, r); const st = lvOf(mini, 'dream', 3); assert.deepEqual(st.book, r.keep.book); const g = deepGame(prng(10), { level: 1, grade: 6, st }); assert.match(g.info(), /Sách Mơ 2\/24/); let k = 0; while (!g.over && k++ < 200) { if (g.phase === 'start' || g.shown || g.calm > 0) g.update(9); else if (g.phase === 'tale') { frame(g, k); g.update(1); g.key('Space'); } else if (g.phase === 'fork') { frame(g, k); g.key('Digit1'); } else give(g, g.q.a); } assert.ok(g.book.length >= 3); assert.equal(new Set(g.book).size, g.book.length);
  for (const id of D.PLOTS.flatMap((p) => ['A', 'B'].flatMap((b) => BR.map((x) => `${p.id}.${b}.${x}`)))) { const e = D.openEnding(id); assert.equal(D.endingId(e.s, e.br), id); g.book = [id]; g.reading = -1; g.key('KeyB'); assert.equal(g.reading, 0); assert.ok(frame(g, 5).join(' ').includes(e.s.title), 'every ending can be read'); g.key('Escape'); g.key('KeyB'); }
});

// ---------------------------------------------------------------- levels 4 and 5: who said that?, the dream knot
const HEROES3 = [0, 1, 2], everyDream = (f) => { for (const grade of BAND) for (const hero of HEROES3) for (const place of HEROES3) for (const friend of HEROES3) for (const gift of HEROES3) f({ ...D.newDream(grade), hero, place, friend, gift }, grade); };
test('dream levels 4 and 5: the points, the skill steps, the pictures, five stones', () => {
  for (const nth of [0, 1]) { const st = D.stepsOf(4, nth); assert.equal(st.reduce((a, x) => a + (x.pts || 0), 0) * D.STORIES, D.POINTS); assert.equal(st.filter((x) => x.skill).length * D.STORIES, D.skillsOf(4)); assert.equal(!!st[0].odd, nth === 1, 'the line of the kitten waits for the second story'); }
  const st = D.stepsOf(5); assert.equal(st.reduce((a, x) => a + (x.pts || 0), 0), D.POINTS); assert.equal(st.filter((x) => x.skill).length, D.skillsOf(5)); assert.equal(st.filter((x) => x.kind === 'choose').length, D.CHOICES.length); assert.equal(st.at(-1).kind, 'film'); for (const l of [1, 2, 3]) assert.equal(D.skillsOf(l), D.STORIES);
  for (const g of BAND) { const s = D.storiesOf(4, g); assert.equal(s.length, 3); for (const x of s) assert.ok(SCENES2[x.plot] && SIGNS2[x.plot].length === 2 && SPOTS[x.plot].length === 3); } assert.ok(SCENES2.own); for (const r of D.LEVELS.slice(3)) assert.ok(r.idea.vi.length <= 66, 'one line on the map');
});
test('dream level 4: every line is good English, every bubble has its proof on the page, every message changes the words of the speaker', () => {
  const rnd = prng(44); for (const g of BAND) for (const s of D.storiesOf(4, g)) {
    for (const l of [...s.l, s.h, s.odd, ...s.f, ...s.r, ...s.z, ...s.who.map((w) => w.t)]) goodLine(l, 95); assert.ok(s.title.length <= 26); assert.ok(s.via.startsWith('The '));
    s.who.forEach((w, k) => { assert.ok(s.l[k].includes(w.m), `${w.m}: line ${k + 1} is about ${w.n}`); assert.ok(w.t.length <= 58); });
    for (const br of BR) { assert.equal(D.whole(s, br).length, 6); assert.equal(D.openEnding(D.endingId(s, br)).s.title, s.title);
      for (const way of ['up', 'down']) for (let i = 0; i < 12; i++) { const q = D.makeMessage(s, way, br, rnd); goodLine(q.right, 80); assert.equal(q.words.length, q.n + q.own.length); assert.equal(new Set(q.words).size, q.words.length, 'no tile twice'); assert.ok(D.rightTell(q, q.a)); assert.ok(q.words.slice(0, q.n).join() !== q.a.join());
        for (const o of q.own) { assert.ok(` ${q.quote} `.toLowerCase().includes(o.toLowerCase()) || /\b(I|my|me)\b/.test(o), `${o} is a word of the speaker`); assert.ok(!q.a.includes(o)); for (let k = 0; k < q.n; k++) { const w = [...q.a]; w[k] = o; assert.ok(!D.rightTell(q, w)); const r = D.reasonTell(q, w); goodLine(r.line, 100); assert.equal(r.mark, o); } } const back = D.reasonTell(q, [...q.a].reverse()); goodLine(back.line, 95); assert.ok(q.quote.includes(back.mark));
        const boxes = tiles(q); for (const b of boxes) assert.ok(b.h >= 44 && b.x >= 8 && b.x + b.w <= 470 && b.y + b.h <= 556, JSON.stringify(b)); }
      if (g < 8) assert.match(s.up[br].s, /^(He|She) says that$/); else assert.match(s.up[br].s, /^(He|She) said that$/); }
    for (const odd of [false, true]) for (let i = 0; i < 12; i++) { const q = D.makeWho(s, odd, rnd), at = (k) => q.bubbles.findIndex((b) => b.i === k), good = [0, 1, 2].map(at); assert.equal(q.bubbles.length, odd ? 4 : 3); assert.ok(D.judgeWho(q, good).ok); assert.ok(good.join() !== '0,1,2', 'never in order from the start'); for (const w of [[good[1], good[0], good[2]], [good[0], good[2], good[1]], ...(odd ? [[good[0], good[1], at(-1)]] : [])]) { const r = D.judgeWho(q, w); assert.ok(!r.ok); assert.ok(s.l.join(' ').includes(r.mark)); goodLine(r.line, 90); } }
  }
});
test('dream level 5: all 162 dreams, with each of the three ways the knot comes, are good English; every wrong line and every loose thread is refused by words of the dream', () => {
  const rnd = prng(55), where = new Map(); let n = 0; everyDream((d0) => { for (let knot = 0; knot < D.KNOTS; knot++) { const d = { ...d0, knot };
    n += 1; const L = D.dreamLines(d); assert.equal(L.length, 9); for (let k = 1; k <= 10; k++) goodLine(D.dreamLine(d, k), 92); goodLine(caption(d, 0)); assert.equal(D.dreamId(D.openDream(D.dreamId(d))), D.dreamId(d)); assert.deepEqual(D.whole(d, -1), L);
    for (const k of [2, 9]) { const q = D.makeDreamNext(d, k, rnd); assert.equal(q.options.length, 4); assert.equal(q.options.filter((o) => o.ok).length, 1); assert.equal(q.options[q.a].t, L[k - 1]); assert.equal(new Set(q.options.map((o) => o.t)).size, 4); for (const o of q.options) { goodLine(o.t, 92); if (o.ok) continue; assert.ok(o.mark || o.need); if (o.mark) assert.ok(L[k - 2].includes(o.mark), o.mark); goodLine(D.reasonLine(o).line, 95); } }
    const k = D.makeDreamLink(d, rnd); assert.equal(k.right, L[3]); for (const w of k.words) if (w !== k.a[0]) goodLine(D.reasonLink(k, [w, k.a[1]]).line, 95);
    const o = D.makeKnot(d, rnd); assert.equal(o.scraps.length, 4); assert.deepEqual(o.right, L.slice(4, 7)); const lie = o.scraps.find((x) => x.i < 0); assert.ok(L[2].includes(lie.mark), lie.mark); goodLine(lie.t);
    const t = D.makeDreamTell(d, rnd); goodLine(t.right); assert.ok(L[6].includes(t.quote)); for (const w of t.own) assert.ok(L[6].includes(w));
    for (let i = 0; i < 4; i++) { const z = D.makeLoose(d, rnd); assert.equal(z.lines.length, 10); assert.ok(!L.includes(z.right)); assert.notEqual(z.right, lie.t, 'the lie of the torn page does not come twice'); assert.deepEqual(z.lines.filter((_, j) => j !== z.a), L); assert.ok(z.at < z.a, 'the truth stands above the lie'); assert.ok(z.lines[z.at].includes(z.mark)); goodLine(z.right); goodLine(D.reasonLoose(z).line, 100); goodLine(D.reasonLoose(z, true).line, 100); where.set(z.a, (where.get(z.a) || 0) + 1); }
  } }); assert.equal(n, 162 * D.KNOTS); const all = [...where.values()].reduce((a, b) => a + b); for (const [k, v] of where) assert.ok(v / all < 0.2, `the thread hangs at line ${k + 1} too often: ${v / all}`);
});
test('dream level 5: the knot comes in another way every time, old ids and broken ones are read', () => {
  assert.equal(D.nextKnot([]), 0); let own = []; const said = new Set(); for (let i = 0; i < 6; i++) { const r = late(NEW.reader, prng(20 + i), { level: 5, grade: 6, st: { seen: [], miss: [], own } }); own = r.keep.own; const d = D.openDream(own[own.length - 1]); assert.equal(d.knot, i % 3); said.add(D.dreamLine(d, 7)); } assert.equal(said.size, 3);
  assert.equal(D.openDream('A.0120').knot, 0); assert.equal(D.openDream('B.01202').knot, 2); assert.equal(D.openDream('A.01200'), null); assert.equal(D.openDream('A.01203'), null); assert.deepEqual(D.ownOf({ own: ['A.0120', 'A.01201', 'A.01209'] }), ['A.0120', 'A.01201']);
});
test('dream levels 4 and 5: the single stitches', () => { const rnd = prng(6); for (const kind of ['who', 'tell', 'loose']) for (const band of ['A', 'B']) { const used = []; for (let i = 0; i < 3; i++) { const q = D.makeMini(kind, rnd, used, band); used.push(q.id); assert.equal(q.kind, kind); for (const l of [...q.page, ...(q.lines || []), ...(q.bubbles || []).map((b) => b.t)]) goodLine(l); if (kind === 'tell') { goodLine(q.right); assert.match(q.s, band === 'A' ? /says/ : /said/); } if (kind === 'loose') { assert.ok(q.lines[q.at].includes(q.mark) && q.at < q.a); goodLine(D.reasonLoose(q).line, 100); } if (kind === 'who') for (const w of q.who) assert.ok(q.page[0].includes(w.m)); } assert.equal(new Set(used).size, 3); } });

/** What the players do with the new stitches: people -> bubbles, the tiles of the message, the line to pull. p(kind): how often a stitch is right. */
const kindNew = (g) => ({ who: 'match', tell: 'tell', loose: 'pull' }[g.phase] || kindOf(g)), goodWho = (g) => g.q.who.map((_, k) => g.q.bubbles.findIndex((b) => b.i === k)), goodTell = (g) => g.q.a.map((w) => g.q.words.indexOf(w)), rotate = (a) => [...a.slice(1), a[0]];
const lureTell = (g) => { const a = goodTell(g), o = g.q.words.indexOf(g.q.own[0]); a[0] = o; return a; };
const chance = (p) => { const first = (g) => (g.tries ? p.again || p.first : p.first); return {
  choose: (g, r) => (r() < p.line ? g.q.a : Math.floor(r() * g.q.options.length)), sew: (g, r) => (r() < first(g) ? HANDS.reader.sew(g) : HANDS.half.sew(g, r)), tie: (g, r) => (r() < p.line ? HANDS.reader.tie(g) : HANDS.half.tie(g, r)),
  match: (g, r) => (r() < first(g) ? goodWho(g) : rotate(goodWho(g))), tell: (g, r) => (r() < p.tell ? goodTell(g) : lureTell(g)), pull: (g, r) => (r() < (g.tries ? p.again : p.pull) ? g.q.a : Math.floor(r() * g.q.lines.length)) }; };
const NEW = {
  random: { ...HANDS.random, match: (g, r) => shuffled(g.q.bubbles.map((_, i) => i), r).slice(0, g.q.n), tell: (g, r) => shuffled(g.q.words.map((_, i) => i), r).slice(0, g.q.n), pull: (g, r) => Math.floor(r() * g.q.lines.length) }, still: {},
  blind: { ...HANDS.blind, match: (g) => g.q.who.map((_, i) => i), tell: (g) => g.q.a.map((_, i) => i), pull: (g) => (g.tries ? 7 : g.q.lines.length - 1) },
  // the half reader of levels 1-3 for the next line and the joining words; knows about half of the people; keeps the words of the speaker in most messages; sees a line that cannot be true in one dream out of three
  half: { ...chance({ first: 0.4, again: 0.5, tell: 0.35, line: 0.5, pull: 0.3 }), choose: HANDS.half.choose, tie: HANDS.half.tie },
  // a stronger half reader: also knows every second next line and joining word for sure (guesses the others); it wins level 5 about once in four visits (24.9% to 26.5% in runs of 2000), so its limit is its own
  keen: chance({ first: 0.4, again: 0.5, tell: 0.35, line: 0.5, pull: 0.3 }), child: chance({ first: 0.82, again: 0.88, tell: 0.86, line: 0.9, pull: 0.75 }), reader: chance({ first: 1, again: 1, tell: 1, line: 1, pull: 1 }),
};
/** One answer with keys. */
const press = (g, a) => { const kind = kindNew(g); if (kind === 'match') { g.q.who.forEach((_, k) => { while (g.cur !== k) g.key('ArrowRight'); g.key('Digit' + (a[k] + 1)); }); g.key('Space'); } else if (kind === 'tell') { for (const i of a) g.key('Digit' + (i + 1)); g.key('Space'); } else if (kind === 'pull') g.key('Digit' + (a + 1) % 10); else give(g, a); };
function late(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0;
  while (!g.over && guard++ < 400) { if (g.phase === 'start' || g.shown || g.calm > 0) { g.update(g.shown ? 9 : 0.6); continue; } if (g.phase === 'tale' || g.phase === 'film') { g.update(1); g.key('Space'); continue; } if (g.phase === 'fork' || g.phase === 'choose') { g.key('Digit' + (1 + Math.floor(rnd() * (g.phase === 'fork' ? 2 : 3)))); continue; } if (each) each(g); if (!hand.choose) { g.update(60); if (guard > 60) return { goal: false, g }; continue; } press(g, hand[kindNew(g)](g, rnd)); assert.ok(g.shown, g.phase); }
  assert.ok(g.over, 'the visit ends'); g.update(1); g.key('Enter'); return { ...g.done(), g };
}
for (const level of [4, 5]) for (const grade of BAND) test(`dream level ${level}, grade ${grade}: guessing and half reading do not win, a careful child does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => late(NEW[name], rnd, { grade, level }), VISITS, Object.keys(NEW)); if (process.env.VISITS) console.log(level, grade, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05], child: [0.82, 1], keen: [0, 0.36] } : { child: [0.85, 1], keen: [0, 0.3] }), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 1); assert.ok(rates.half.clean < 0.03);
});
test('dream levels 4 and 5: one mistake can be mended, the kinds come back, the star for the skill', () => {
  for (const [level, kind, loss] of [[4, 'who', 1], [4, 'tell', 1], [5, 'loose', 1], [5, 'order', 1], [5, 'tell', 1], [5, 'next', 1]]) {
    let k = 0, extra = 0; const r = late(new Proxy(NEW.reader, { get: (_, name) => (g, rnd) => { const ok = NEW.reader[name](g, rnd); if (g.phase !== kind || g.step.extra || k++) return ok; return name === 'match' ? rotate(ok) : name === 'tell' ? lureTell(g) : name === 'pull' ? (ok + 1) % 10 : name === 'sew' ? [...ok].reverse() : (ok + 1) % 4; } }), prng(5), { level, grade: 6 }, (g) => { if (g.step.extra) { extra += 1; assert.equal(g.q.kind, kind); } });
    assert.equal(r.score, 8 - loss, `${level} ${kind}`); assert.ok(r.goal && !r.clean); assert.equal(r.skill, !(kind === (level === 4 ? 'tell' : 'loose'))); assert.equal(extra, level === 4 ? 1 : 0, 'nothing comes after the film'); assert.deepEqual(r.miss, level === 4 ? [] : [kind]);
    if (level === 5) { let again = 0; const w = late(NEW.reader, prng(6), { level, grade: 8, st: { seen: r.seen, miss: r.miss, own: r.keep.own } }, (g) => { if (g.step.extra) { again += 1; assert.equal(g.q.kind, kind); assert.equal(g.n, 0, 'before the dream begins'); } }); assert.equal(again, 1); assert.deepEqual(w.miss, []); assert.ok(w.clean); }
  }
  for (const level of [4, 5]) { const h = late(NEW.reader, prng(3), { level, helper: true }); assert.ok(h.clean && !h.skill); const r = late(NEW.reader, prng(3), { level }); goodLine(r.text.replace(/^Dream Weaver: \d of \d/, 'We have')); assert.deepEqual(Object.keys(r.keep), [level === 5 ? 'own' : 'book']); assert.equal(r.score, 8); }
});
test('dream: a save with three levels opens the new ones, nothing old is lost', () => {
  const mini = {}, n = D.LEVELS.length; for (const level of [1, 2, 3]) finish(mini, 'dream', 3, level, visit(HANDS.reader, prng(level), { level, grade: 6, st: lvOf(mini, 'dream', 3) })); const old = JSON.parse(JSON.stringify(mini)), st = lvOf(old, 'dream', n); assert.equal(st.top, 4); assert.deepEqual(st.stars, [3, 3, 3, 0, 0]); assert.ok(st.book.length >= 4);
  const book = [...st.book], four = late(NEW.reader, prng(1), { level: 4, grade: 6, st }); finish(old, 'dream', n, 4, four); let now = lvOf(old, 'dream', n); assert.equal(now.top, 5); assert.equal(now.stars[3], 3); for (const id of book) assert.ok(now.book.includes(id)); assert.equal(now.book.length, book.length + 2);
  const five = late(NEW.reader, prng(2), { level: 5, grade: 6, st: now }); finish(old, 'dream', n, 5, five); now = lvOf(old, 'dream', n); assert.deepEqual(now.stars, [3, 3, 3, 3, 3]); assert.equal(now.own.length, 1); assert.equal(now.book.length, book.length + 2, 'the Dream Book of the stories stays'); assert.deepEqual(D.bookOf(now), now.book);
  assert.deepEqual(D.ownOf(null), []); assert.deepEqual(D.ownOf({ own: 'x' }), []); assert.deepEqual(D.ownOf({ own: ['A.0120', 'C.0000', 'A.0124', 7, 'A.0120', 'B.2222'] }), ['A.0120', 'B.2222']); let own = []; for (let i = 0; i < 40; i++) own = D.addDream(own, `A.${i % 3}${Math.floor(i / 3) % 3}${Math.floor(i / 9) % 3}0`); assert.equal(own.length, D.OWN_MAX);
});
test('dream: the pictures of the idea cards have no emoji, whatever the moment', () => { for (const level of [1, 2, 3, 4, 5]) { const lv = { level, rows: D.LEVELS, st: lvOf({}, 'dream', 5), first: true }, g = withLevel(deepGame(prng(1), lv), 'dream', lv); for (let t = 0; t < 10; t += 0.35) frame(g, t); } });
const lvl5 = (level, o = {}) => ({ level, rows: D.LEVELS, st: lvOf({}, 'dream', 5), ...o });
for (const how of ['keys', 'finger']) test(`dream levels 4 and 5: a whole first visit with ${how} only, every picture drawn`, () => {
  const keys = how === 'keys'; for (const level of [4, 5]) for (const grade of BAND) for (const way of HEROES3) {
    const lv = lvl5(level, { first: true }), g = withLevel(deepGame(prng(level * 10 + grade + way), { ...lv, grade }), 'dream', lv), mid = (b) => { assert.ok(b.w >= 44 && b.h >= 44 && b.x >= 8 && b.x + b.w <= 552 && b.y + b.h <= 556, JSON.stringify(b)); g.click(b.x + b.w / 2, b.y + b.h / 2); }, dig = (i) => g.key('Digit' + (i + 1) % 10); let guard = 0, films = 0, tales = 0, kitten = 0;
    run(g, 0.6); assert.ok(frame(g).join(' ').includes(D.LEVELS[level - 1].en)); if (keys) g.key('Enter'); else g.click(280, 470); run(g, 0.8); assert.ok(g.step.trial, 'one try without points'); assert.equal(g.n, 0);
    while (!g.over && guard++ < 70) {
      const text = () => frame(g, guard + 0.9).join(' '); frame(g, guard); frame(g, guard + 0.4); const now = text(); assert.ok(g.info().includes('/8')); if (!['film', 'loose', 'tale'].includes(g.phase)) for (const l of g.page) for (const w of l.split(' ')) assert.ok(now.includes(w), `${level} ${g.phase}: "${w}" of the page is not in the picture: ${now}`);
      if (g.phase === 'tale') { tales += 1; run(g, 0.8); for (const l of D.whole(g.s, g.br)) assert.ok(g.line.includes(l)); if (keys) g.key('Space'); else g.click(440, 512); run(g, 0.7); continue; }
      if (g.phase === 'film') { const k = g.film.k; if (k) { if (keys) g.key('Enter'); else g.click(440, 512); assert.ok(g.film && g.film.k === k, 'a picture stays for a moment'); } run(g, 0.8); assert.equal(g.film.k, k); for (const w of caption(g.film.d, k).split(' ')) assert.ok(now.includes(w)); films += 1; if (keys) g.key('Enter'); else g.click(440, 512); continue; }
      if (g.phase === 'fork') { if (keys) dig(way % 2); else g.click(way % 2 ? 346 : 122, 450); assert.equal(g.br, way % 2); assert.equal(lastSaid(), SAID(g.page.join(' '))); run(g, 0.7); continue; }
      if (g.phase === 'choose') { const { what } = g.step; if (keys) { dig(5); assert.equal(g.step.what, what); dig(way); } else mid(door(way)); assert.equal(g.s[D.CHOICES[what].key], way); if (what) assert.equal(lastSaid(), SAID(g.page.at(-1))); run(g, 0.7); continue; }
      const bad = guard === 3 || guard === 8, q = g.q, kind = kindNew(g), tries = g.tries; if (kind === 'match' && q.odd) kitten += 1;
      if (kind === 'match') { const want = bad ? rotate(goodWho(g)) : goodWho(g), box = (i) => strip(i, q.bubbles.length); for (const b of q.bubbles) for (const w of b.t.split(' ')) assert.ok(now.includes(w), w); if (keys) { dig(want[1]); assert.equal(g.picks[0], want[1]); g.key('Backspace'); } else { mid(box(want[1])); mid(box(want[1])); } assert.ok(g.picks.every((x) => x < 0), 'a bubble can be taken back'); g.key('Space'); assert.ok(!g.shown, 'not before everybody has one');
        if (keys) want.forEach((i) => dig(i)); else if (g.s) { const p = SPOTS[g.s.plot]; for (const k of [2, 0, 1]) { g.click(311 + p[k].tx, 60 + p[k].ty); assert.equal(g.cur, k, 'a tap on the name'); g.click(311 + p[k].x, 60 + p[k].y); assert.equal(g.cur, k, 'a tap on the face'); mid(box(want[k])); } } else want.forEach((i) => mid(box(i))); assert.deepEqual(g.picks, want); assert.ok(text().includes('Sew it!')); if (keys) g.key('Space'); else g.click(158, 306); }
      else if (kind === 'tell') { const want = bad ? lureTell(g) : goodTell(g), b = tiles(q); if (keys) { dig(want[1]); g.key('Backspace'); } else { mid(b[want[1]]); g.click(200, 400); } assert.equal(g.picks.length, 0); for (const i of want) if (keys) dig(i); else mid(b[i]); assert.ok(!g.shown && text().includes('Say it!')); if (keys) g.key('Space'); else g.click(158, 306); }
      else if (kind === 'pull') { const i = bad ? (q.a + 1) % q.lines.length : q.a; for (const l of q.lines) for (const w of l.split(' ')) assert.ok(now.includes(w), w); if (!keys) mid(row(i, q.lines.length)); else { g.key('Enter'); assert.ok(!g.shown, 'a late Enter pulls nothing'); while (g.cur !== i) g.key('ArrowDown'); g.key('ArrowUp'); g.key('ArrowDown'); assert.equal(g.cur, i); g.key('Enter'); } }
      else if (kind === 'choose') { const i = bad ? (q.a + 1) % 4 : q.a; if (keys) dig(i); else mid(strip(i, 4)); } else if (kind === 'sew') { for (const i of HANDS.reader.sew(g)) if (keys) dig(i); else mid(strip(i, 4)); if (keys) g.key('Space'); else g.click(158, 306); } else for (const i of HANDS.reader.tie(g)) if (keys) dig(i); else mid(bead(i, 4));
      assert.ok(g.shown, 'answered ' + kind); assert.equal(g.shown.ok, !bad); assert.equal(g.tries, ['match', 'pull', 'sew'].includes(kind) ? tries + 1 : tries); for (let i = 0; i < 4; i++) { run(g, 0.3); frame(g, guard + i * 0.24); } while (g.shown) run(g, 0.2); run(g, 0.6); if (g.phase === 'loose' && g.s && g.calm > 0) { g.click(200, 200); assert.ok(!g.shown, 'a late tap pulls nothing'); run(g, 1); }
    }
    assert.ok(g.over); assert.equal(tales, level === 4 ? 2 : 0); assert.equal(kitten, level === 4 ? 1 : 0); assert.equal(films, level === 5 ? 11 : 0); run(g, 1.2); assert.ok(frame(g).some((s) => /^[678] \/ 8$/.test(s)));
    if (keys) g.key('KeyB'); else g.click(170, 520); assert.ok(g.reading >= 0); frame(g, 3); if (level === 5) { assert.equal(g.film.k, 0); run(g, 100, 0.2); assert.equal(g.film.k, 10, 'the film runs by itself and stops at its last picture'); frame(g, 5); assert.equal(g.done(), null); if (keys) g.key('Enter'); else g.click(442, 516); assert.equal(g.film, null); } else if (keys) g.key('Enter'); else g.click(442, 516); assert.equal(g.reading, -1); run(g, 1); if (keys) g.key('Enter'); else g.click(392, 520); const r = g.done(); assert.equal(r.level, level); assert.ok(r.goal);
  }
});
test('dream levels 4 and 5: every dream and every story can be drawn, at every place of the visit; the browser of the own dreams', () => {
  let i = 0; everyDream((d, grade) => { if (i++ % 4) return; const g = deepGame(prng(1), { level: 5, grade, st: { own: ['A.0000', D.dreamId(d)] } }); g.over = true; g.result = { goal: true }; g.phase = 'over'; g.step = {}; g.s = d; g.endT = 1; g.key('KeyB'); if (D.dreamId(d) === 'A.0000') return; assert.equal(g.reading, 1); for (let k = 0; k < 11; k++) { assert.equal(g.film.k, k); frame(g, k); frame(g, k + 0.09); g.update(1); if (k < 10) g.key('Enter'); } g.key('ArrowRight'); assert.equal(D.dreamId(g.film.d), 'A.0000'); assert.equal(g.film.k, 0); frame(g, 30); g.click(118, 520); assert.equal(D.dreamId(g.film.d), D.dreamId(d)); g.click(270, 520); assert.equal(g.reading, -1); });
  for (const level of [4, 5]) for (const helper of [true, false]) late(NEW.reader, prng(9), { level, grade: 8, helper }, (g) => { frame(g, 1); g.hear(); assert.ok(lastSaid().length > 5 && !lastSaid().includes('_')); });
});
test('dream levels 4 and 5: nothing is lost by thinking; a double press; leaving; four to seven minutes', () => {
  for (const level of [4, 5]) { const g = deepGame(prng(8), { level }); run(g, 0.7); if (level === 5) for (const k of [1, 1]) { g.key('Digit' + k); run(g, 0.7); } run(g, 900, 1); assert.equal(g.n, 0); assert.ok(!g.shown && !g.over); assert.equal(g.done(), null); const out = [], ar = Object.create(Arcade.prototype); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); ar.game = g; ar.quit(); assert.ok(!out[0], 'leaving in the middle gives nothing');
    if (level === 5) { g.key('Digit' + (g.q.a + 1)); g.key('Digit' + (g.q.a + 1)); run(g, 0.2); assert.equal(g.n, 1); } const w = late(NEW.reader, prng(2), { level }).g; w.endT = 1; w.key('KeyB'); assert.equal(w.done(), null); ar.game = w; ar.quit(); assert.ok(out[1] && out[1].goal, 'closing the window in the book keeps the result'); }
  for (const level of [4, 5]) { let sum = 0; const N = 12; for (let i = 0; i < N; i++) { const h = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8, first: i < 4 }), hand = NEW.child, r = prng(i); let sec = 0; const pass = (t) => { sec += t; run(h, t, 0.1); }, read = (s) => pass(s.split(' ').length * 0.5 + 1); while (!h.over) { if (h.phase === 'start' || h.shown || h.calm > 0) { pass(0.2); continue; } if (h.phase === 'tale') { read(D.whole(h.s, h.br).slice(3).join(' ')); h.key('Space'); continue; } if (h.phase === 'film') { pass(5); h.key('Space'); continue; } if (h.phase === 'fork') { read(h.s.f.join(' ')); pass(2); h.key('Digit1'); continue; } if (h.phase === 'choose') { pass(6); h.key('Digit' + (1 + i % 3)); continue; }
    const q = h.q; read([h.phase === 'who' && !h.tries ? h.page.join(' ') : h.page.at(-1) || '', ...(q.options || q.scraps || q.bubbles || (q.lines || [q.s, ...(q.words || [])]).map((t) => ({ t }))).map((o) => o.t)].join(' ')); pass({ order: 9, who: 9, tell: 9, loose: 6 }[h.phase] || 4); press(h, hand[kindNew(h)](h, r)); } sum += sec; } const min = sum / N / 60; if (process.env.VISITS) console.log('minutes', level, min.toFixed(1)); assert.ok(min > 3.4 && min < 7.5, `level ${level}: ${min.toFixed(1)} minutes`); }
});

test('dream level 3: hearing again reads the page and the line with its gaps, not only the first line', () => {
  for (const grade of [6, 8]) for (let s = 0; s < 6; s++) { const g = deepGame(prng(s), { level: 3, grade }); while (g.phase === 'start') g.update(0.5); assert.equal(g.phase, 'link'); assert.equal(g.line, [...g.page, g.q.s.replace(/___/g, '…')].join(' ')); }
});
test('dream levels 4 and 5: small things a second tester found', () => {
  for (const band of ['A', 'B']) { const used = []; for (let i = 0; i < 3; i++) { const q = D.makeMini('tell', prng(i), used, band); used.push(q.id); assert.ok(q.page[0].includes(band === 'B' ? '" said the ' : '" says the '), 'the page and the message are in the same time: ' + q.page[0]); assert.ok(q.s.includes(band === 'B' ? ' said ' : ' says ')); } }
  for (const level of [4, 5]) { const g = deepGame(prng(1), { level, grade: 6 }); g.right = 8; g.pts = 115; assert.ok(g.info().length <= 28, 'the header has room for the record on a small screen: ' + g.info()); }
  const g = deepGame(prng(5), { level: 4, grade: 8, st: { seen: ['ship.B', 'snow.B'], miss: [] } }); run(g, 1); assert.equal(g.s.plot, 'dino'); g.key('ArrowLeft'); assert.equal(g.cur, 2); assert.ok(SPOTS.dino[2].to, 'the mouse sits at the upper edge: a thread and an arrow from the side show her'); assert.ok(frame(g, 1).includes('the mouse'));
});
test('dream level 4: the first visit has a small try for each of the two new things, both without points', () => {
  const kinds = []; const r = late({ ...NEW.reader, match: (g) => (g.step.trial ? rotate(goodWho(g)) : goodWho(g)), tell: (g) => (g.step.trial ? lureTell(g) : goodTell(g)) }, prng(4), { level: 4, grade: 6, first: true }, (g) => { if (g.step.trial && !g.tries) kinds.push(g.phase); }); assert.deepEqual(kinds, ['who', 'tell']); assert.equal(r.score, 8); assert.ok(r.clean && r.skill); assert.deepEqual(r.miss, []);
  assert.ok(!late(NEW.reader, prng(4), { level: 4, grade: 6 }, (g) => assert.ok(!g.step.trial)).g.step?.trial);
});

test('dream: grades 6 and 7 read their stories without "had" plus a third form', () => {
  const lines = []; const walk = (x) => { if (typeof x === 'string') lines.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); }; for (const p of D.PLOTS) walk(p.A); assert.ok(lines.length > 60);
  for (const s of lines) assert.ok(!/\bhad (not |never |already |just )?(\w+ed|been|lost|had|taken|seen|gone|made|given|found|put|eaten|told|come|left|forgotten)\b/.test(s), s);
});
