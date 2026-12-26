// (23/12, turn 149) What the review "with the eyes of the two children" repaired (docs/RA_SOAT_MAT_TRE_EM.md): the rules that can be checked without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as W from '../src/core/world.js';
import * as Q from '../src/core/quests.js';
import * as R from '../src/core/rules.js';
import * as L from '../src/core/layout.js';
import { SAM_HOME } from '../src/core/regions/village.js';
import { expNeed } from '../src/core/progress.js';
const REGION0 = L.NAME;
const main = readFileSync(fileURLToPath(new URL('../src/main.js', import.meta.url)), 'utf8').replace(/\r/g, '');
const hero = (level = 1, extra = {}) => ({ id: 'e', grade: 6, region: 'village', stats: { level, exp: 0, gold: 0 }, flags: {}, gates: {}, quests: {}, mini: { stars: [] }, ...extra });

test('eyes: beside Sam in the village E is Sam, never the boat', () => {
  L.setRegion('village');
  for (const g of W.gatesOf('village')) assert.ok(Math.hypot(g.x - SAM_HOME[0], g.z - SAM_HOME[1]) >= g.r + 3, `${g.to} ${g.r}`);
  assert.ok(L.walkable(SAM_HOME[0], SAM_HOME[1], 0.7)); for (let a = 0; a < 6.28; a += 0.4) assert.ok(L.walkable(SAM_HOME[0] + Math.sin(a) * 1.8, SAM_HOME[1] + Math.cos(a) * 1.8, 0.4), 'round Sam ' + a.toFixed(1));
});
test('eyes: after today\'s lesson the card shows another job of the land, tomorrow the lesson again', () => {
  const p = hero(22, { region: 'desert', flags: { met_desert: true }, lessons: { desert: 1 }, lessonDay: { desert: 100 }, hunt4: { done: 2 }, letters: { desert: 1 } });
  const before = Q.MAIN.slice(0, Q.MAIN.findIndex((m) => m.id === 'desert_lesson')), keep = before.map((m) => m.done);
  before.forEach((m) => { m.done = () => true; });
  try {
    assert.equal(Q.mainCurrent(p).id, 'desert_lesson'); assert.deepEqual([Q.goalNow(p, 100).q.id, Q.goalNow(p, 100).wait], ['desert_boss', 1]); assert.deepEqual([Q.goalNow(p, 101).q.id, Q.goalNow(p, 101).wait], ['desert_lesson', 0]);
    assert.equal(Q.goalNow({ ...p, flags: { ...p.flags, boss5: true }, gates: { 25: true } }, 100).q.id, 'mountain_meet', 'nothing else left in this land today: the way ahead (turn 163)');
  } finally { before.forEach((m, i) => { m.done = keep[i]; }); }
  const at = (id) => Q.MAIN.find((m) => m.id === id); assert.ok(Q.anyTime(p, at('desert_exam'))); assert.ok(!Q.anyTime(p, at('mountain_hunt'))); assert.ok(!Q.anyTime(p, at('jars')));
});
test('eyes: no daily job in a land the child has left behind', () => {
  for (let day = 0; day < 60; day++) {
    const h = Q.dailyOf(hero(7, { flags: { map2: true } }), day), far = Q.dailyOf(hero(33, { region: 'ruins', flags: { map2: true }, gates: { 5: true, 10: true, 20: true } }), day);
    assert.equal(h.ids.filter((id) => id.startsWith('sea_')).length, 1); assert.equal(new Set(far.ids).size, 3); assert.ok(far.ids.some((id) => id.startsWith('land_')) && !far.ids.some((id) => id.startsWith('sea_') || ['star', 'song', 'shop'].includes(id)), far.ids.join());
  }
});
test('eyes: the forest board starts with bats, and a reading job pays more than the plain ones beside it', () => {
  const f = R.huntsOf('forest'); assert.deepEqual(f.slice(0, 4).map((h) => h.kind + h.need), ['bat3', 'bat5', 'shroom2', 'shroom4']);
  const part = (h, lv) => h.exp / expNeed(lv);
  for (const [land, i, lv] of [['village', 4, 4], ['forest', 4, 13], ['forest', 5, 14], ['harbor', 3, 7], ['harbor', 4, 8]]) { const h = R.huntsOf(land)[i]; assert.ok(h.type, land + i); assert.ok(part(h, lv) > 0.05 && part(h, lv) < 0.2, `${land} ${i}: ${part(h, lv).toFixed(3)}`); }
});
test('eyes: Hugh is not beaten again, the shield tells the truth, the word book teaches nothing away', () => {
  assert.ok(!/profile\.plays/.test(main), 'the "!" of the game hosts is gone'); assert.ok(!/Đánh tiếp rồi thử lại/.test(main));
  const book = main.slice(main.indexOf('function wordBook()'), main.indexOf('async function reloadUnit')) + readFileSync(new URL('../src/ui/wordbook.js', import.meta.url), 'utf8'); assert.ok(book.length > 2000 && !/seen\[/.test(book));
  const vi = main.slice(main.indexOf('const NOTES_VI'), main.indexOf('};', main.indexOf('const NOTES_VI'))); for (const k of ['arrive', 'letter_find', 'letter_return', 'jars', 'jars_play', 'tom_bridge', 'bridge', 'plan', 'open']) assert.ok(new RegExp(`\\b${k}: '`).test(vi), k + ' has its Vietnamese line');
});

test('eyes: the map is put back for the tests that follow in one process', () => { L.setRegion(REGION0); assert.equal(L.NAME, REGION0); });
