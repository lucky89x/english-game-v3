// (26/12, turn 164) A finger in the 3D world: core/fingers.js, and that main.js and ui/touch.js use it: node --test tests/game_finger3d.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fingerText, forHand, promptOf, mobInReach, strokeStep, smallBoard, STROKE_EVERY, TAP_MS } from '../src/core/fingers.js';
import { MOVES } from '../src/core/bossmoves.js';

const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r/g, '');

test('finger: the line over the spells is a button without its "E · "; with a mouse it stays as it was', () => {
  assert.deepEqual(promptOf('E · Nói chuyện với Tom', true), { text: 'Nói chuyện với Tom', go: true });
  assert.deepEqual(promptOf('E · Đào ở đây (bản đồ kho báu: phím M)', true), { text: 'Đào ở đây', go: true });
  assert.deepEqual(promptOf('Rương đã mở hôm nay. Mai quay lại nhé!', true), { text: 'Rương đã mở hôm nay. Mai quay lại nhé!', go: false });
  assert.deepEqual(promptOf('E · Nói chuyện với Tom', false), { text: 'E · Nói chuyện với Tom', go: false }); assert.equal(promptOf('E · Tom').text, 'E · Tom', 'node has no page');
});
test('finger: a line that names a key loses it; other lines, and any line with a mouse, stay as they are', () => {
  for (const [a, b] of [['Táo nằm trong túi đồ (phím V)', 'Táo nằm trong túi đồ'], ['(túi đồ, phím V)', '(túi đồ)'], ['làm nhiệm vụ trong sổ (phím N), học bài', 'làm nhiệm vụ trong sổ, học bài'], ['Mở túi (V) để mặc.', 'Mở túi để mặc.'], ['Uống bình mana (phím 5–8) hoặc chờ', 'Uống bình mana (ô ở dưới màn hình) hoặc chờ'], ['Đi Map 2 (cấp 5) nhé (A đúng)', 'Đi Map 2 (cấp 5) nhé (A đúng)']]) { assert.equal(fingerText(a), b); assert.equal(forHand(a), a); }
  for (const [id, m] of Object.entries(MOVES)) if (m.vi) assert.ok(!/phím|\bK\b/.test(fingerText(m.vi)), id + ': ' + fingerText(m.vi));
});
test('finger: the sword button takes the locked monster while it is in reach, or else the nearest, also behind her', () => {
  const near = { x: 0, z: -1.5 }, far = { x: 0, z: 2.2 }, out = { x: 9, z: 0 }, reach = () => 2.6;
  assert.equal(mobInReach([far, near, out], 0, 0, reach), near); assert.equal(mobInReach([far, near, out], 0, 0, reach, far), far); assert.equal(mobInReach([far, near, out], 0, 0, reach, out), near); assert.equal(mobInReach([out], 0, 0, reach, out), null); assert.equal(mobInReach([], 0, 0, reach), null);
});
test('finger: a pushed stick swims: a stroke at once, then one every 0.3 s, none when it is let go', () => {
  let s = 0, n = 0; for (let t = 0; t < 120; t++) { const r = strokeStep(s, 1 / 60, { x: 1, z: 0 }); s = r.s; if (r.stroke) { n += 1; if (n === 1) assert.equal(t, 0); } } assert.ok(n >= 6 && n <= 8, String(n)); assert.deepEqual(strokeStep(0.2, 1 / 60, null), { s: 0, stroke: false });
  assert.ok(STROKE_EVERY > 0.2, 'longer than the rest between two strokes'); assert.ok(0.09 / STROKE_EVERY > 0.12, 'swimming on gives back more breath than it takes');
});
test('finger: a board is small only on a phone: under 0.75 pixels a unit and played with a finger', () => {
  assert.equal(smallBoard(0.53), false); globalThis.document = { body: { classList: { contains: (c) => c === 'fingers' } } };
  try { assert.equal(smallBoard(0.53), true); assert.equal(smallBoard(0.66), true); assert.equal(smallBoard(0.9), false); assert.equal(smallBoard(NaN), false); assert.equal(forHand('Mở túi (V) để mặc.'), 'Mở túi để mặc.'); } finally { delete globalThis.document; }
});
test('finger: the world answers a tap, the stick, the sword button and the line; the mouse keeps its own way', () => {
  const m = src('src/main.js'), t = src('src/ui/touch.js'); assert.ok(TAP_MS >= 300);
  assert.match(m, /tapWorld\(e\.clientX, e\.clientY, e\.button\);/); assert.match(m, /tapWorld\(x, y, 0, true\)/); assert.match(m, /if \(bag\(profile\)\.weapon && !finger\)/, 'a finger on the ground walks'); assert.match(m, /if \(e\.finger\) wild\.fingerHit\(\); else wild\.attack\(\);/); assert.match(m, /\$\('prompt'\)\.addEventListener\('click'/); assert.match(m, /player\.keyStroke\(push\.x, push\.z, cam\.yaw\)/); assert.match(t, /push: \(\) => push/);
});
