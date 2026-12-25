// (25/12) Buttons and fingers: every deeper board can be played without the arrow pad, the hint of a clue is a button, the round buttons, the sizes for fingers,
// and what the first page says when the game cannot start: node --test tests/game_fingers.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { BOARDS } from '../src/ui/deep/index.js';
import { withLevel } from '../src/ui/levels.js';
import { lvOf } from '../src/core/levels.js';
import { prng } from './deep_help.mjs';

const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r/g, ''), PAGE = src('index.html');
const CARDS = JSON.parse(src('data/learning/g6_u04.json')).vocabulary;

test('fingers: every deeper board says that it is played by touch, so the four arrow buttons of the old games stay away', async () => {
  const bad = []; let n = 0;
  for (const [id, board] of Object.entries(BOARDS)) {
    if (id === 'chest') { const card = CARDS.find((c) => /^[a-z]{5,8}$/.test(c.word)); for (const kind of ['tiles', 'twins', 'sound', 'rust', 'family', 'riddle', '']) { const g = board.chestGame(prng(3), { card, kind, voice: true }); n += 1; if (!g.tap && !g.directTouch) bad.push('chest ' + kind); } continue; }
    if (!board.deepGame) continue; const rows = (await import(`../src/core/deep/${id}.js`)).LEVELS;
    for (let level = 1; level <= rows.length; level++) for (const grade of [6, 8]) {
      const lv = { id, level, rows, st: lvOf({ mini: {} }, id, rows.length), helper: false, first: false, grade, cards: CARDS, theme: '', guest: false }; let g = board.deepGame(prng(level), lv); if (!g.gameId) g = withLevel(g, id, lv);
      n += 1; if (!g.tap && !g.directTouch) bad.push(`${id} ${level}`);
    }
  }
  assert.deepEqual(bad, []); assert.ok(n > 200, String(n));
});

/** The page as ui.js needs it: elements by id that remember their text, their classes and their listeners. */
function fakePage() {
  const all = {}, make = () => { const set = new Set(['hidden']), on = {}; return { innerHTML: '', textContent: '', on, classList: { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) }, addEventListener: (k, f) => { on[k] = f; }, querySelectorAll: () => [], querySelector: () => null }; };
  return { all, getElementById: (id) => all[id] || (all[id] = make()) };
}
test('fingers: the hint of a clue is a button that does the same as the key H', async () => {
  const page = fakePage(); globalThis.document = page;
  try {
    const { UI } = await import('../src/ui/ui.js'), ui = new UI(), el = page.getElementById('clue'), clue = { text: 'Find the old tree.', key: 'old tree' }; let asked = 0, blurred = 0;
    const press = (act, detail = 1) => el.on.click({ detail, target: { closest: (s) => (act && s === `[data-act="${act}"]` ? { blur: () => { blurred += 1; } } : null) } });
    ui.clue(clue, 0, 'cây cổ thụ'); assert.match(el.innerHTML, /<button class="tip" data-act="hint">💡 Gợi ý \(H\)<\/button>/);
    press('hint'); assert.equal(blurred, 1, 'harmless while main has not set onHint');
    ui.onHint = () => { asked += 1; }; press('hint'); assert.equal(asked, 1); assert.equal(blurred, 2, 'the next Space must jump, not press the button again'); press(''); assert.equal(asked, 1, 'the card itself is no button');
    press('hint', 2); assert.equal(asked, 1, 'a double click is one hint'); ui.busy = true; press('hint'); ui.busy = false; assert.equal(asked, 1, 'nothing while a talk is open, as with H');
    ui.clue(clue, 1, 'cây cổ thụ'); assert.match(el.innerHTML, /data-act="hint">💡 Gợi ý thêm \(H\)</);
    ui.clue(clue, 3, 'cây cổ thụ'); assert.ok(!/<button/.test(el.innerHTML)); assert.match(el.innerHTML, /Đã dùng hết gợi ý/);
    ui.clue({ ...clue, hints: false, tip: 'Đi tới hũ' }, 0, ''); assert.ok(!/<button/.test(el.innerHTML)); assert.match(el.innerHTML, /Đi tới hũ/);
    ui.clue(null, 0, '', 'Talk to Tom.'); assert.ok(!/<button/.test(el.innerHTML));
  } finally { delete globalThis.document; }
});

test('fingers: round buttons with the picture in the middle; big dialogue buttons only for fingers; the spell bar beside the pad', () => {
  assert.match(src('src/ui/toolbar.js'), /#xbar button \{[^}]*line-height:1; padding:0;/);
  const at = PAGE.indexOf('@media (pointer: coarse)'), end = PAGE.indexOf('\n  }\n', at), block = PAGE.slice(at, end); assert.ok(at > 0 && end > at);
  for (const s of ['#dialog button', '#dialog .ask button', '#dialog .kr button', '#dialog .line button', '#dialog .pile button']) assert.ok(block.split('min-width:44px; min-height:44px')[0].includes(s), s);
  assert.match(block, /#mapbox \.cap button \{ width:38px; height:38px/); assert.ok(!/min-height:44px/.test(PAGE.slice(0, at)), 'a mouse keeps the small buttons');
  assert.match(src('src/ui/touch.js'), /@media \(max-width: 839px\) \{ body #hotbar \{[^}]*bottom:240px/);
});

/** Runs the small script of the page with a made-up page and clock. */
function firstPage(protocol) {
  const code = /<script>\s*([\s\S]*?)<\/script>/.exec(PAGE)[1], text = { textContent: 'Đang tải…', style: {} }, bar = { style: {} }, on = {}, timers = [];
  const window = { addEventListener: (k, f) => { on[k] = f; } }; vm.runInNewContext(code, { window, location: { protocol }, document: { getElementById: () => text, querySelector: () => bar }, setTimeout: (f, ms) => timers.push([f, ms]), SyntaxError });
  return { text, bar, window, error: on.error, timers };
}
test('fingers: the first page tells what to do when a file of the game is missing, and is quiet when main.js runs', () => {
  assert.match(PAGE, /<script type="module" src="\.\/src\/main\.js" onerror="eqMissing\(\)"><\/script>/); assert.ok(PAGE.indexOf('window.eqMissing') < PAGE.indexOf('src/main.js" onerror'), 'the small script comes first');
  const exe = firstPage('app:'); exe.window.eqMissing(); assert.equal(exe.text.textContent, 'Thiếu tệp của game. Hãy đóng game và chạy lại bộ cài; tiến độ không mất.'); assert.equal(exe.bar.style.display, 'none');
  exe.timers[0][0](); exe.error({ message: 'x', error: new Error('x') }); assert.match(exe.text.textContent, /Thiếu tệp/, 'the slow sentence after 90 s does not take the place of the right one');
  const web = firstPage('https:'); web.error({ message: 'x', error: new SyntaxError('x') }); assert.match(web.text.textContent, /Thiếu tệp.*F5/);
  const no3d = firstPage('app:'); no3d.error({ message: '' }); assert.equal(no3d.text.textContent, 'Đang tải…'); no3d.error({ message: 'Uncaught Error: Error creating WebGL context.', error: new Error('x') }); assert.match(no3d.text.textContent, /chưa mở được.*bố mẹ xem dòng này: Error creating WebGL context\.$/);
  const slow = firstPage('app:'); assert.equal(slow.timers.length, 1); assert.equal(slow.timers[0][1], 90000); slow.timers[0][0](); assert.match(slow.text.textContent, /chờ thêm/); assert.ok(!slow.bar.style.display, 'still loading'); slow.window.eqMissing(); assert.match(slow.text.textContent, /Thiếu tệp/);
  const fine = firstPage('app:'); fine.text.textContent = 'Đang dựng ngôi làng…'; fine.timers[0][0](); fine.error({ message: 'later', error: new Error('later') }); fine.window.eqMissing(); assert.equal(fine.text.textContent, 'Đang dựng ngôi làng…');
  assert.match(src('src/main.js'), /\$\('loadtext'\)\.textContent = '(?!Đang tải…)/, 'main.js changes the text as its first sign of life');
});
