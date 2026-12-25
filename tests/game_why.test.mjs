// (25/12, turn 156) "Chưa hiểu" on the boards of the games with levels (ui/arcade.js why, ui/levels.js withLevel) and the grammar label on the map of
// the levels (core/deep/grammar_labels.js). That the help shows only what stands in the picture is checked in every game: tests/deep_help.mjs whyTrue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Arcade, seenLines, wordSheet } from '../src/ui/arcade.js';
import * as UI from '../src/ui/levels.js';
import * as LV from '../src/core/levels.js';
import { DEEP, DEEP_IDS } from '../src/core/deep/index.js';
import { BOARDS } from '../src/ui/deep/index.js';
import { LABELS, grammarLabel } from '../src/core/deep/grammar_labels.js';
import { GRAMMAR, noteFor } from '../src/core/grammar.js';
import { explain, DICT } from '../src/core/explain.js';
import { fakeCanvas, prng, frame } from './deep_help.mjs';
import { sampled, played, unknownIn } from './board_lines.mjs';

const file = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r/g, ''), ROWS = DEEP.shroom.LEVELS.slice(0, 3);
/** The real frame on a page that has only what it touches. at: the clock; asked: what the notebook of the child was told. */
function board() {
  const made = new Map(), el = () => { const has = new Set(), ears = {}, kids = new Map(); return { has, ears, style: { setProperty() {} }, textContent: '', innerHTML: '', offsetHeight: 40, classList: { add: (c) => has.add(c), remove: (c) => has.delete(c), toggle: (c, on = !has.has(c)) => (on ? has.add(c) : has.delete(c)), contains: (c) => has.has(c) },
    addEventListener: (k, f) => { ears[k] = f; }, appendChild(x) { this.text = x.textContent; }, blur() { this.blurred = true; }, getContext: () => fakeCanvas().ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 560, height: 560 }), querySelector: (s) => { if (!kids.has(s)) kids.set(s, el()); made.set(s, kids.get(s)); return kids.get(s); } }; };
  const doc = { head: el(), body: el(), createElement: el, createTextNode: (t) => ({ textContent: t }) }, was = globalThis.document, log = [], asked = []; globalThis.document = doc; let a; try { a = new Arcade((g, r, e) => log.push([r, e])); } finally { globalThis.document = was; }
  for (const f of ['start', 'cover', 'words']) { const old = a[f].bind(a); a[f] = (x) => { const w = globalThis.document; globalThis.document = doc; try { return old(x); } finally { globalThis.document = w; } }; }
  const o = { a, log, asked, at: 100, q: (s) => made.get(s), press: (s) => made.get(s).ears.click({}), step: (sec, dt = 0.1) => { for (let t = 0; t < sec - 1e-9 && a.open; t += dt) { o.at += dt; a.update(dt); } } }; a.now = () => o.at; a.onWhy = (en, x) => asked.push([en, x]); return o;
}
const LINE = 'The frog is under the bridge.';
const game = (o = {}) => { const g = { title: 'Test', music: '', help: 'How to play.', line: LINE, n: 0, keys: [], over: false, endT: 0, result: null, info: () => '1/8', update(dt) { g.n += 1; if (g.over) g.endT += dt; }, draw() {}, key(c) { g.keys.push(c); }, click() { g.keys.push('tap'); }, done: () => (g.over && g.endT > 3 ? { id: 'x', score: 8, goal: true, clean: true, skill: true, pts: 90 } : null), ...o }; return g; };
/** A visit of level 2, as main.js makes it. got: bits of the stars she has already. */
const visit = (o = {}, { helper = false, got = 0 } = {}) => UI.withLevel(game(o), 'shroom', { level: 2, rows: ROWS, st: { got: [7, got, 0], pts: [], stars: [] }, helper });
const veil = (b) => b.a.veil, hidden = (b, s) => b.q(s).has.has('hidden'), sheet = (b) => b.q('#arcwords').querySelector('.list').innerHTML;

test('why: the first use of a visit asks before it takes the third star; Escape keeps the star, Enter opens the words', () => {
  const b = board(), g = visit(); b.a.start(g); b.step(1); assert.ok(!b.q('#arcwhy').has.has('off'), 'the button is there'); b.press('#arcwhy'); assert.equal(veil(b), 'star'); assert.ok(b.q('#arcwhy').blurred, 'the button gives the keys back');
  const p = b.q('#arcveil').querySelector('p').innerHTML; assert.ok(p.includes('lượt này không có sao thứ ba')); assert.equal(b.asked.length, 0); assert.equal(g.askedWhy, false);
  const n = g.n; b.step(2); assert.equal(g.n, n, 'the board stands still'); b.a.key('Digit1'); b.a.click(5, 5); assert.deepEqual(g.keys, []); b.at += 1; b.a.key('Escape'); assert.ok(!veil(b) && b.a.open, 'only the question closes'); assert.equal(g.askedWhy, false);
  b.press('#arcwhy'); b.at += 1; b.a.key('Enter'); assert.equal(veil(b), 'words'); assert.ok(!hidden(b, '#arcwords')); assert.equal(g.askedWhy, true); assert.deepEqual(g.keys, [], 'the Enter is not for the game');
  assert.ok(sheet(b).includes(LINE) && sheet(b).includes('con ếch') && /bridge<\/b> = /.test(sheet(b)), sheet(b)); assert.deepEqual(b.asked.map((x) => x[0]), [LINE]); assert.ok(b.asked[0][1].words.length > 3, 'the notebook gets the explained sentence, as from a talk');
});
test('why: the board stands still behind the words; Enter, Space, Escape, OK and a tap beside the sheet close them; later uses open at once', () => {
  const b = board(), g = visit(); b.a.start(g); b.step(1); b.press('#arcwhy'); b.at += 1; b.press('#arcveil .go'); assert.equal(veil(b), 'words'); const n = g.n; b.step(3); assert.equal(g.n, n); b.a.key('KeyH'); b.a.key('ArrowLeft'); assert.equal(veil(b), 'words'); assert.deepEqual(g.keys, []);
  const shut = [() => b.a.key('Enter'), () => b.a.key('Space'), () => b.a.key('NumpadEnter'), () => b.a.key('Escape'), () => b.press('#arcwords .ok'), () => b.q('#arcwords').ears.click({ target: b.q('#arcwords') })];
  for (const f of shut) { if (!veil(b)) b.press('#arcwhy'); assert.equal(veil(b), 'words', 'no second question in one visit'); b.at += 1; f(); assert.ok(!veil(b) && hidden(b, '#arcwords') && b.a.open, String(f)); }
  b.step(1); assert.ok(g.n > n, 'and the board goes on'); assert.deepEqual(g.keys, []); assert.equal(b.asked.length, 1, 'one sentence is told once a visit');
  g.line = 'The owl sleeps.'; b.press('#arcwhy'); assert.equal(b.asked.length, 2); b.at += 0.1; b.a.key('Enter'); assert.equal(veil(b), 'words', 'a double press does not close it'); b.at += 1; b.a.key('Enter');
  const c = board(), h = visit(); c.a.start(h); c.step(1); c.press('#arcwhy'); c.at += 1; c.press('#arcveil .off'); assert.ok(!veil(c) && c.a.open, '"Thôi" does not leave the level'); assert.equal(h.askedWhy, false);
});
test('why: with the helper on, or a third star she owns, nothing is asked and nothing is taken', () => {
  for (const o of [{ helper: true }, { got: 7 }, { got: 4 }]) { const b = board(), g = visit({}, o); assert.equal(g.whyCosts, false); b.a.start(g); b.step(1); b.press('#arcwhy'); assert.equal(veil(b), 'words', JSON.stringify(o)); }
  for (const got of [0, 1, 3]) assert.equal(visit({}, { got }).whyCosts, true, `stars ${got}`);
  const p = { mini: {} }; LV.finish(p, 'shroom', 3, 1, { score: 8, goal: true, pts: 1 }); LV.finish(p, 'shroom', 3, 2, { score: 8, goal: true, clean: true, skill: true, pts: 80 }); const own = UI.withLevel(game(), 'shroom', { level: 2, rows: ROWS, st: LV.lvOf(p, 'shroom', 3) }); assert.equal(own.whyCosts, false);
  own.askedWhy = true; own.over = true; own.endT = 9; LV.finish(p, 'shroom', 3, 2, own.done()); assert.equal(LV.lvOf(p, 'shroom', 3).stars[1], 3, 'a star once won stays');
});
test('why: the third star of the visit goes in the same way as with the helper, on the end card and in the save; the other two stay', () => {
  const end = (why, helper = false) => { const p = { mini: {} }; LV.finish(p, 'shroom', 3, 1, { score: 8, goal: true, pts: 1 }); const g = UI.withLevel(game(), 'shroom', { level: 2, rows: ROWS, st: LV.lvOf(p, 'shroom', 3), helper }); if (why) g.askedWhy = true; g.result = { score: 8, goal: true, clean: true, skill: true, pts: 90 }; g.over = true; g.endT = 9; const r = g.done(); return { r, card: g.result, up: LV.finish(p, 'shroom', 3, 2, r), st: LV.lvOf(p, 'shroom', 3) }; };
  const a = end(false), b = end(true), c = end(false, true); assert.equal(a.st.stars[1], 3); assert.equal(b.st.stars[1], 2); assert.equal(c.st.stars[1], 2); assert.ok(!a.r.helper && b.r.helper && c.r.helper); assert.equal(b.card.skill, false); assert.equal(b.card.helper, true); assert.equal(b.st.top, 3, 'the next level opens all the same');
  assert.deepEqual(Object.keys(a.st).sort(), Object.keys(b.st).sort(), 'no new field in the save');
});
test('why: no button on a map, in a game without levels, under a card, for a hidden sentence, or when the game is over', () => {
  const off = (g) => { const b = board(); b.a.start(g); b.step(1); assert.ok(b.q('#arcwhy').has.has('off')); b.press('#arcwhy'); assert.equal(veil(b), ''); assert.equal(b.asked.length, 0); };
  off(game()); off(UI.levelMap(ROWS, { got: [], pts: [], stars: [], top: 1 })); off(visit({ whyLine: () => '' })); off(visit({ whyLine: () => [] })); off(visit({ line: '' })); off(visit({ line: '_____ 12 + 5' })); off(visit({ over: true, endT: -99 }));
  const b = board(), g = visit({ line: '' }); b.a.start(g); b.step(1); assert.ok(b.q('#arcwhy').has.has('off')); g.line = LINE; b.step(0.3); assert.ok(!b.q('#arcwhy').has.has('off'), 'it comes with the sentence'); g.line = ''; b.step(0.3); assert.ok(b.q('#arcwhy').has.has('off'), 'and goes with it');
  const was = console.error; console.error = () => {}; try { const c = board(); c.a.start(visit({ whyLine: () => { throw new Error('w'); } })); c.step(1); assert.ok(c.a.open, 'a broken whyLine never closes the game'); } finally { console.error = was; }
  const css = file('src/ui/arcade.js'); assert.ok(/#arcwhy\.off[^}]*visibility:hidden/.test(css), 'its place stays free: nothing moves'); assert.ok(/pointer: coarse\) \{[^\n]*#arcwhy[^}]*min-height:44px; min-width:44px/.test(css));
});
test('why: several sentences: the first one first, no repeats, not more than fit; a word is explained once, meanings only', () => {
  const long = 'x y '.repeat(50) + 'end'; assert.deepEqual(seenLines({ level: 1, whyLine: () => ['One two.', '', null, 'One  two.', 'Three four.'] }), ['One two.', 'Three four.']); assert.equal(seenLines({ level: 1, whyLine: () => [long, long + 'a', 'Short one.'] }).length, 1, 'the second does not fit, so nothing after it'); assert.equal(seenLines({ level: 1, whyLine: () => 'abcdefg'.split('').map((x) => x + 'aa bb') }).length, 4);
  { const b = board(), g = visit({ line: 'I sleep in July.' }, { helper: true }); b.a.start(g); b.step(1); b.press('#arcwhy'); assert.ok(sheet(b).includes('<b>I</b> = ') && sheet(b).includes('<b>July</b> = tháng Bảy'), sheet(b)); }
  const s = wordSheet(['The red fox runs.', 'The red owl sleeps.']); assert.deepEqual(s[1].words.map((w) => w.w.toLowerCase()), ['owl', 'sleeps']); assert.ok(s.every((o) => o.words.every((w) => w.vi || w.src === 'none')));
  assert.equal(explain('Come as soon as you can.').words.find((w) => w.w === 'as soon as').vi, 'ngay khi'); assert.ok(explain('The clown used to be sad.').words.some((w) => w.w.toLowerCase() === 'used to'));
});
test('why: a double tap neither closes the words nor says yes; only the first two sentences go into the notebook by themselves', () => {
  const b = board(), g = visit({ whyLine: () => ['One frog sings.', 'Two owls sleep.', 'Three cats run.', 'red · the · hat'] }); b.a.start(g); b.step(1); b.press('#arcwhy'); b.press('#arcwhy'); assert.equal(veil(b), 'star'); b.a.key('Enter'); assert.equal(veil(b), 'star', 'a key pressed for the game is no answer'); assert.equal(g.askedWhy, false);
  b.at += 1; b.press('#arcveil .go'); const s = b.q('#arcwords'); s.ears.click({ target: s }); b.press('#arcwords .ok'); assert.equal(veil(b), 'words', 'the second tap lands on the sheet'); assert.deepEqual(b.asked.map((x) => x[0]), ['One frog sings.', 'Two owls sleep.']);
  const tap = (n) => s.ears.click({ target: { closest: () => ({ blur() {}, dataset: { say: 'cats', n: String(n) } }) } }); tap(2); tap(2); tap(3); assert.deepEqual(b.asked.map((x) => x[0]).slice(2), ['Three cats run.'], 'a word she taps sends its sentence once; loose words are no sentence'); b.at += 1; s.ears.click({ target: s }); assert.equal(veil(b), '');
});
test('why: words of the boards with the sense they have there', () => {
  const vi = (en, w) => explain(en).words.find((x) => x.w.toLowerCase() === w).vi, has = (en, w, x) => assert.ok(vi(en, w).includes(x), `${w}: ${vi(en, w)}`);
  has('I was riding my bike.', 'riding', 'cưỡi'); has('Here is the news.', 'news', 'tin tức'); has('Which two goods are missing?', 'goods', 'hàng'); has("Here's the photo.", "here's", 'đây là'); has('Bring me the rest.', 'rest', 'phần còn lại'); has('Read the signs.', 'signs', 'biển báo'); has('The sign says no.', 'sign', 'biển báo'); has('It rains on the last lap.', 'lap', 'vòng đua');
  has('Keep it or set it free?', 'set it free', 'thả'); has("You don't have to jump.", "don't have to", 'không cần'); has('The lamp went out when I came.', 'went out', 'tắt'); has('The lamp went out when I came.', 'when', 'khi'); has('Turn left at the shop.', 'turn left', 'rẽ trái'); has('On second thoughts, no egg.', 'on second thoughts', 'nghĩ lại'); has('Pick up the old nails!', 'nails', 'đinh'); has('Put the dark blue one down.', 'dark blue', 'xanh đậm');
});
test('why: every game with levels offers a sentence somewhere, except the two that say why not', () => {
  const never = new Set(['chest', 'apple']); for (const id of DEEP_IDS) { if (never.has(id)) continue; const make = BOARDS[id] && BOARDS[id].deepGame; if (!make) { assert.equal(id, 'race'); assert.ok(file('src/ui/race3d.js').includes('whyLine')); continue; } const g = make(prng(3), { level: 1, grade: 6 }); assert.equal(typeof g.whyLine, 'function', id); assert.doesNotThrow(() => g.whyLine(), id); }
});
test('why: the words of the sentences on the boards all have a meaning (node tests/board_lines.mjs: with many seeds)', () => {
  const slow = new Set(['workshop', 'vault', 'fireflies', 'camels']), skip = new Set(['chest', 'balloon', 'rune', 'blocks']);       // skip: letters, codes and grids in sample(); their sentences are read from the board below
  const lines = []; for (const id of DEEP_IDS) { const n = DEEP[id].LEVELS.length; for (let l = 1; l <= n; l++) for (const grade of [6, 8]) { if (!skip.has(id) && !(slow.has(id) && (grade === 6 ? l !== 1 : l !== 2))) lines.push(...sampled(id, l, grade, 40 + l)); if (!slow.has(id)) lines.push(...played(id, l, grade, 50 + l, { seconds: 40 })); } }
  const FORMS = new Set('smallier tallier goed doed dided speaken breaken stealen flewn'.split(' ')), TAGS = new Set('gus polly pip eata opal flint toyballoon'.split(' '));      // FORMS: wrong forms among the answers, on purpose; TAGS: who speaks, in sample()
  const bad = [...unknownIn(lines)].filter(([w]) => !FORMS.has(w) && !TAGS.has(w)); assert.ok(lines.length > 1500, String(lines.length)); assert.deepEqual(bad, []);
});

test('label: short, true to the grammar data, and only after grade 6', () => {
  for (const [id, rows] of Object.entries(LABELS)) for (const [lv, r] of Object.entries(rows)) { assert.ok(DEEP[id] && DEEP[id].LEVELS[lv - 1], `${id} ${lv}`);
    for (const [band, x] of Object.entries(r)) { const [text, ...units] = x, where = `${id} ${lv} ${band}`; assert.ok(`Ngữ pháp: ${text}`.length <= 44, `${where}: ${text}`); const said = [...text.matchAll(/lớp (\d)/g)].map((m) => +m[1]), own = units.map((u) => +u[1]); assert.deepEqual([...new Set(said)], [...new Set(own)], where); assert.ok(said.length && said.every((g) => g >= 7), where); for (const u of units) { assert.ok(GRAMMAR[u], u); assert.ok(noteFor(+u[1], +u.slice(4)), u); } } }
});
test('label: the grade decides which one; no level is locked by it, most have none', () => {
  assert.equal(grammarLabel('workshop', 2, 6), 'Ngữ pháp: was/were + V-ing (lớp 8)'); assert.equal(grammarLabel('blocks', 2, 7), ''); assert.ok(grammarLabel('blocks', 2, 9).includes('before, until')); assert.equal(grammarLabel('shroom', 1, 6), ''); assert.equal(grammarLabel('nothing', 1, 8), '');
  let n = 0, all = 0; for (const id of DEEP_IDS) for (let l = 1; l <= DEEP[id].LEVELS.length; l++) { all += 1; if (grammarLabel(id, l, 6) || grammarLabel(id, l, 8)) n += 1; } assert.ok(n >= 12 && n < all / 4, `${n} of ${all}`);
  for (const f of ['src/core/levels.js', 'src/core/deep/index.js']) assert.ok(!file(f).includes('grammar_labels'), f + ': it only tells');
});
test('label: the named words stand in the sentences of that level and grade', () => {
  const WORDS = { 'was/were + V-ing': /\b(was|were)\b[^.?!]*\b\w+ing\b/i, 'as … as': /\bas \w+( \w+)? as\b/i, 'have/has + V3': /\b(have|has|haven't|hasn't|'ve)\b/i, 'câu tường thuật': /\b(said|told|asked|says)\b/i, 'unless = if': /\bunless\b/i };
  for (const [id, rows] of Object.entries(LABELS)) for (const [lv, r] of Object.entries(rows)) for (const [band, [text]] of Object.entries(r)) for (const grade of band === 'A' ? [6, 7] : [8, 9]) {
    const key = Object.keys(WORDS).find((k) => text.startsWith(k)), need = key ? [WORDS[key]] : text.replace(/\(.*?\)|\+ câu/g, ',').split(',').map((x) => x.trim()).filter(Boolean).map((w) => new RegExp(`\\b${w}\\b`, 'i')); assert.ok(need.length, text);
    let t = '', miss = need; for (let s = 1; miss.length && s <= 14; s++) { t += sampled(id, +lv, grade, s * 7).join('\n') + '\n' + (s % 3 ? '' : played(id, +lv, grade, s, { seconds: 60 }).join('\n')); miss = need.filter((r) => !r.test(t)); }      // a few seeds are enough; the slow games stop at the first
    assert.deepEqual(miss.map(String), [], `${id} ${lv} ${grade}: ${text}`);
  }
});
test('label: the map draws it for the chosen stone and asks for nothing more', () => {
  const map = UI.levelMap(ROWS, { got: [7, 7, 0], pts: [], stars: [3, 3, 0], top: 3 }, { label: (l) => (l === 2 ? grammarLabel('workshop', 2, 6) : '') }), has = () => frame(map).some((x) => x.startsWith('Ngữ pháp')); map.sel = 0; assert.ok(!has()); map.sel = 1; assert.ok(has()); map.sel = 2; assert.ok(!has());
  const m = file('src/main.js'); assert.ok(m.includes('label: (lv) => grammarLabel(id, lv, profile.grade)')); assert.ok(m.includes('arcade.onWhy = (en, x) => { if (ui.onWhy) ui.onWhy(en, x); };'));
});
