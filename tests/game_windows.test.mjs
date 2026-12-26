// (25/12, turn 158) The windows of the game that can be tested without a browser: the world map, the quest book, the names of children who gave none.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import * as W from '../src/core/world.js'; import * as Q from '../src/core/quests.js'; import * as S from '../src/core/save.js';
import { pageKey } from '../src/ui/pagekeys.js';
const root = fileURLToPath(new URL('..', import.meta.url)), srcOf = (f) => fs.readFileSync(root + f, 'utf8').replace(/\r/g, '');
const far = (level, bosses, gates, flags = {}) => { const p = S.newProfile('An', 6); p.stats.level = level; for (const b of bosses) p.flags['boss' + b] = true; Object.assign(p.flags, flags); p.gates = {}; for (const g of gates) p.gates[g] = true; return p; };
const by = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));

test('world map: every land the child has opened is open, wherever they stand', () => {
  const p = far(46, [1, 2, 5, 6], [5, 10, 20, 25, 30], { forest_open: true, map2: true });
  for (const here of ['village', 'forest', 'desert', 'ruins']) {
    const r = by(W.landStates(p, here)); assert.equal(r[here].state, 'here');
    for (const id of ['village', 'harbor', 'forest', 'desert', 'mountain', 'ruins']) assert.ok(['open', 'here'].includes(r[id].state), `${id} seen from ${here}`);
    for (const id of ['sky', 'fairy', 'volcano', 'crystal', 'city', 'dream']) assert.equal(r[id].state, 'lock', `${id} seen from ${here}`);
  }
  assert.deepEqual(by(W.landStates(p, 'village')).ruins.way, ['village', 'forest', 'desert', 'mountain', 'ruins']);
});
test('world map: a new child stands in the village, the harbour is the next stage, everything else is locked and says why', () => {
  const rows = W.landStates(S.newProfile('An', 6), 'village'), r = by(rows); assert.deepEqual(rows.map((x) => x.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(rows.filter((x) => x.state === 'lock').length, 11); assert.equal(rows.filter((x) => x.state === 'soon').length, 0);
  assert.deepEqual(rows.filter((x) => x.goal).map((x) => x.id), ['harbor']); assert.equal(r.harbor.before, null); assert.deepEqual(r.harbor.way, ['village', 'harbor']);
  for (const x of rows.slice(1)) assert.ok(x.missing.length, x.id + ' says what is missing'); assert.equal(r.dream.before, 'city'); assert.equal(r.desert.before, 'forest');
});
test('world map: exactly one next stage at every point of the journey, and none at the very end', () => {
  const lands = [...W.MAPS].sort((a, b) => a.no - b.no); let p = far(70, ['', ...Array.from({ length: 20 }, (_, i) => i + 1)], Array.from({ length: 14 }, (_, i) => (i + 1) * 5), { forest_open: true, badge1: true });
  for (const m of W.MAPS) p.flags['open_' + m.id] = true;
  const end = W.landStates(p, 'dream'); assert.ok(end.every((r) => r.state !== 'lock'), 'all open'); assert.equal(end.filter((r) => r.goal).length, 0);
  assert.deepEqual(W.landStates(p, 'village').filter((r) => r.goal).map((r) => r.id), [lands[11].id]);
});
test('world map: a save whose conditions do not follow each other still ends (the old search went round for ever)', () => {
  const p = far(50, [6], [30]); for (const m of W.MAPS) { const rows = W.landStates(p, m.id); assert.equal(rows.length, 12); assert.equal(rows.find((r) => r.id === m.id).state, 'here'); W.opened(p, m.id); }
});
test('world map: plates stand apart and inside the picture; every road with a gate is drawn from land to land; the picture has no old names', () => {
  for (const a of W.MAPS) { assert.ok(a.at[0] > 0.1 && a.at[0] < 0.92 && a.at[1] > 0.06 && a.at[1] < 0.95, a.id); for (const b of W.MAPS) if (a !== b) assert.ok(Math.abs(a.at[0] - b.at[0]) > 0.17 || Math.abs(a.at[1] - b.at[1]) > 0.1, `${a.id} and ${b.id}`); }
  for (const r of W.ROADS) { const c = W.roadCurve(r); assert.deepEqual(c[0].map((v) => +v.toFixed(3)), W.mapById(r.a).at); assert.deepEqual(c[c.length - 1].map((v) => +v.toFixed(3)), W.mapById(r.b).at); }
  for (const f of ['world_map', ...W.MAPS.map((m) => 'world_' + m.id)]) { const n = fs.statSync(`${root}assets/ui/${f}.webp`).size; assert.ok(n > 4000 && n < 420000, `${f}: ${n}`); }
});
test('quest book: the quest of today first, then the rewards, the next three; every main quest stands in exactly one place', () => {
  const p0 = S.newProfile('An', 6), a = Q.questBook(p0, '2026-12-25'); assert.equal(a.now, Q.MAIN[0]); assert.equal(a.claim.length, 0); assert.equal(a.done.length, 0); assert.equal(a.next.length, 3); assert.equal(a.next[0], Q.MAIN[1]);
  const p1 = far(53, [1, 2, 3, 4, 5, 6, 7, 8, 9], [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], { arrived: true, forest_open: true, map2: true, badge1: true }); const first = Q.mainToClaim(p1); assert.ok(first.length > 3); Q.claimMain(p1, first[0].id);
  for (const p of [p0, p1]) { const b = Q.questBook(p, '2026-12-25'), all = [b.now, ...b.claim, ...b.next, ...b.left, ...b.later, ...b.done].filter(Boolean); assert.equal(all.length, Q.MAIN.length); assert.equal(new Set(all).size, Q.MAIN.length); assert.ok(b.next.length <= 3); }
  const b = Q.questBook(p1, '2026-12-25'); assert.ok(b.done.includes(first[0]) && !b.claim.includes(first[0]));
});
test('windows: the arrows, Page and Home/End keys move a long page', () => {
  const b = { scrollTop: 0, clientHeight: 400, scrollHeight: 3000 }; assert.ok(pageKey(b, 'ArrowDown')); assert.equal(b.scrollTop, 70); pageKey(b, 'PageDown'); assert.equal(b.scrollTop, 410); pageKey(b, 'Home'); assert.equal(b.scrollTop, 0); pageKey(b, 'End'); assert.equal(b.scrollTop, 3000);
  assert.equal(pageKey(b, 'KeyE'), false); assert.equal(pageKey(null, 'End'), false);
  for (const f of ['journal', 'panel']) assert.ok(srcOf(`src/ui/${f}.js`).includes('pageKey(this.el.firstChild, code)'), f);
});
test('a child without a name is "friend" in an English sentence, never "Người chơi"', () => {
  assert.equal(S.enName('Người chơi'), 'friend'); assert.equal(S.enName('Người chơi 2'), 'friend'); assert.equal(S.enName('Minh'), 'Minh'); assert.equal(S.enName(S.newProfile('', 6).name), 'friend');
  for (const f of ['content', 'saga', 'village']) assert.ok(!/en: `[^`]*\$\{(profile\.)?name\}/.test(srcOf(`src/game/${f}.js`)), f);
});
test('news is written over every window, and the page asks for the class and the name', () => {
  const h = srcOf('index.html'), z = Number(/#toast \{[^}]*z-index:(\d+)/.exec(h)[1]); for (const f of fs.readdirSync(root + 'src/ui').filter((x) => x.endsWith('.js'))) for (const m of srcOf('src/ui/' + f).matchAll(/#(journal|worldwin|shopwin|packwin|skillbook|homewin|tailor|online|saybar) \{ position:fixed[^}]*z-index:(\d+)/g)) assert.ok(z > Number(m[2]), `${m[1]} ${m[2]}`);
  const u = srcOf('src/ui/ui.js'); assert.ok(u.includes('Con chọn lớp trước nhé') && u.includes('Con tên là gì?'));
});
test('world map: an arrow key goes to the land that lies that way on the picture', () => {
  assert.equal(W.besideLand('village', [-1, 0]), 'harbor'); assert.equal(W.besideLand('village', [1, 0]), 'forest'); assert.equal(W.besideLand('village', [0, -1]), 'ruins'); assert.equal(W.besideLand('village', [0, 1]), 'village');
  const seen = new Set(['village']); for (const id of seen) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) seen.add(W.besideLand(id, d)); assert.equal(seen.size, W.MAPS.length, 'every land can be reached with the arrows');
});
test('the small map has its size from the page, not from its own canvas (a window made small once kept a small map for ever)', () => {
  assert.match(srcOf('index.html'), /#mapbox canvas \{ display:block; width:220px; height:220px;/); assert.ok(srcOf('src/ui/minimap.js').includes('ResizeObserver(() => this.fit())'));
});
