// Dream Weaver with levels (core/deep/dream.js, ui/deep/dream.js): node --test tests/game_dream.test.mjs
// 1 the stories and every task made of them, 2 players made of rules, 3 the board played with keys and with a finger, 4 leaving, guests, helper and
// the Dream Book. VISITS=2000 plays the full number of visits of the plan. The tasks without answers for a second reader: tests/deep_print.mjs dream.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/core/deep/dream.js';
import { deepGame, strip, bead } from '../src/ui/deep/dream.js';
import { SCENES, SIGNS } from '../src/ui/deep/dream_art.js';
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
  goodLevels(D.LEVELS); assert.equal(D.LEVELS.length, 3); assert.equal(PRIZES.dream.score, D.NEED); assert.equal(PRIZES.dream.of, D.POINTS); assert.ok(D.HELPER.en && D.HELPER.vi);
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
    assert.equal(w.score, level === 2 ? 6 : 7); assert.equal(extra, 1, 'the kind comes back once'); assert.ok(w.goal && !w.clean); assert.deepEqual(w.miss, [], 'and is mended');
    const none = visit({ choose: (g) => (g.q.a + 1) % g.q.options.length, sew: (g) => HANDS.reader.sew(g).reverse(), tie: (g) => g.q.a.map((x) => (g.q.words.indexOf(x) + 1) % g.q.words.length) }, prng(5), { level }); assert.equal(none.score, 0); assert.deepEqual(none.miss, [kind]); let again = 0; visit(HANDS.reader, prng(6), { level, st: { seen: none.seen, miss: none.miss, pts: [], stars: [] } }, (g) => { if (g.step.extra) again += 1; }); assert.equal(again, 1, 'and it opens the extra of the next visit');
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
  const mini = {}, r = visit(HANDS.reader, prng(9), { level: 1, grade: 6 }); finish(mini, 'dream', 3, 1, r); const st = lvOf(mini, 'dream', 3); assert.deepEqual(st.book, r.keep.book); const g = deepGame(prng(10), { level: 1, grade: 6, st }); assert.match(g.info(), /Sách Mơ 2\/18/); let k = 0; while (!g.over && k++ < 200) { if (g.phase === 'start' || g.shown || g.calm > 0) g.update(9); else if (g.phase === 'tale') { frame(g, k); g.update(1); g.key('Space'); } else if (g.phase === 'fork') { frame(g, k); g.key('Digit1'); } else give(g, g.q.a); } assert.ok(g.book.length >= 3); assert.equal(new Set(g.book).size, g.book.length);
  for (const id of D.PLOTS.flatMap((p) => ['A', 'B'].flatMap((b) => BR.map((x) => `${p.id}.${b}.${x}`)))) { const e = D.openEnding(id); assert.equal(D.endingId(e.s, e.br), id); g.book = [id]; g.reading = -1; g.key('KeyB'); assert.equal(g.reading, 0); assert.ok(frame(g, 5).join(' ').includes(e.s.title), 'every ending can be read'); g.key('Escape'); g.key('KeyB'); }
});
