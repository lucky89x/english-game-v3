// (25/12, turn 155) The games book: core/hosts.js, core/gamebook.js and the places that use them. node --test tests/game_book.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as B from '../src/core/gamebook.js';
import { STARTS, GUEST, SHOPS, FAIR, gamesOf, hosts, setGuest } from '../src/core/hosts.js';
import { DEEP, DEEP_IDS } from '../src/core/deep/index.js';
import { finish, lvOf } from '../src/core/levels.js';
import { GUESTS, GUEST_LAND } from '../src/core/landgames.js';
import { MAPS } from '../src/core/world.js';
import * as L from '../src/core/layout.js';
import { findPath } from '../src/core/nav.js';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\r/g, ''), sum = (a) => a.reduce((x, y) => x + y, 0);
const saved = (f) => JSON.parse(JSON.parse(readFileSync(new URL(`./fixtures/${f}.json`, import.meta.url), 'utf8')).storage['english-quest-web']).profiles[0];
const GATES = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70], FLAGS = ['boss1', 'map2', 'forest_open', 'boss2', 'boss5', 'boss6', 'boss7', 'boss8', 'boss9', 'boss10', 'boss11', 'boss12'];
const child = (level = 1, flags = 0, lv = {}, more = {}) => ({ id: 'a', stats: { level }, gates: Object.fromEntries(GATES.filter((g) => g <= level).map((g) => [g, true])), flags: Object.fromEntries(FLAGS.slice(0, flags).map((f) => [f, true])), home: { items: [] }, mini: { stars: [], best: {}, lv, ...more } });
const won = (...stars) => ({ top: Math.min(stars.length, stars.findIndex((s) => !s) < 0 ? stars.length : stars.findIndex((s) => !s) + 1), stars, pts: stars.map((s) => s * 30) }), full = (n = 3) => Object.fromEntries(DEEP_IDS.map((id) => [id, won(...DEEP[id].LEVELS.map(() => n))]));
const at = (region, x = 0, z = 0) => ({ region, x, z });
const all = (b) => [...b.next, ...b.lands.flatMap((l) => l.rows), ...b.met];

test('hosts: every game with levels and the pyramid have a host, in a land that exists, on ground she can reach', () => {
  for (const id of B.GAME_IDS) assert.ok(hosts().some((h) => h.game === id && !h.guest), id); assert.ok(!B.GAME_IDS.includes('chest')); assert.equal(B.GAME_IDS.length, DEEP_IDS.length);
  for (const h of hosts()) { assert.ok(B.GAME_IDS.includes(h.game), h.game); assert.ok(MAPS.some((m) => m.id === h.region), h.region); assert.ok(h.name && h.sign, h.id); }
  assert.deepEqual(hosts().filter((h) => h.game === 'sling').map((h) => h.name), ['Rex', 'Ingrid', 'Ash']); assert.equal(hosts().filter((h) => h.game === 'race').length, 6); assert.deepEqual(hosts().filter((h) => h.id === 'lantern_fair').map((h) => h.game), FAIR);
  assert.equal(gamesOf(STARTS.find((s) => s.id === 'fish')).length, 0, 'quiet fishing has no levels'); assert.equal(new Set(STARTS.map((s) => s.id)).size, STARTS.length);
  const was = L.NAME; try { for (const region of new Set(hosts().map((h) => h.region))) { L.setRegion(region); for (const h of hosts().filter((x) => x.region === region)) assert.ok(findPath(L.SPAWN.x, L.SPAWN.z, h.x, h.z), `${region} ${h.id}: the arrow has a way`); } } finally { L.setRegion(was); }
  for (const f of ['core/hosts.js', 'core/gamebook.js']) assert.ok(!/from 'three|document\.|window\./.test(src(f)), f + ' stays pure');
  assert.ok(src('game/minigames.js').includes('export { STARTS, GUEST, setGuest };'), 'the old place still hands them on');
});
test('hosts: the shops stand where main.js answers E', () => { const m = src('main.js'); for (const [id, k] of [['style', 'H.boutique.door[0] + 1, H.boutique.door[1]'], ['cafe', 'H.cafe.door[0] + 1, H.cafe.door[1]'], ['salon', 'H.salon.door[0], H.salon.door[1] + 1']]) { assert.ok(m.includes(k)); assert.ok(m.includes(`Book.starLine(profile, { id: '${id}' })`)); assert.ok(SHOPS.some((s) => s.id === id)); } });

test('a row: stars, the open level with its name, fresh only when an earlier level opened it', () => {
  const p = child(6, 2, { candy: won(3, 2, 1, 0, 0, 0), apple: won(...DEEP.apple.LEVELS.map(() => 3)), chest: won(3, 3) }), c = B.gameRow(p, 'candy'); assert.deepEqual([c.en, c.sum, c.max, c.open, c.fresh, c.top, c.played, c.done], ['Candy Match', 6, DEEP.candy.LEVELS.length * 3, 4, 4, 4, true, false]); assert.equal(c.level.en, DEEP.candy.LEVELS[3].en);
  const a = B.gameRow(p, 'apple'); assert.deepEqual([a.done, a.open, a.fresh, a.level], [true, 0, 0, null]); const n = B.gameRow(p, 'cafe'); assert.deepEqual([n.played, n.sum, n.open, n.fresh], [false, 0, 1, 0]);
  assert.equal(B.starTotal(p), 6 + DEEP.apple.LEVELS.length * 3, 'the locks of the chests are not counted'); assert.deepEqual(Object.keys(p.mini.lv), ['candy', 'apple', 'chest'], 'reading writes nothing');
  assert.equal(B.gameRow(child(20, 4, {}, { best: { shroom: 7 } }), 'shroom').open, 2, 'the winner of the old game has level 2 open');
  p.home.items.push('gm_mushroomlamp'); assert.equal(B.gameRow(p, 'shroom').gift.have, true); assert.equal(B.gameRow(p, 'torch').gift.have, false); assert.equal(B.gameRow(p, 'candy').gift, null);
});
test('Pyramid Doors comes from its own save', () => {
  const p = child(24, 4, {}, { pyramid: { room: 4, stars: { p01: 3, p02: 2, p03: 1 } } }), r = B.gameRow(p, 'pyramid'); assert.deepEqual([r.n, r.top, r.sum, r.max, r.open, r.fresh, r.played, r.word], [30, 4, 6, 90, 4, 0, true, 'phòng']); assert.equal(B.starTotal(p), 6);
  const end = B.gameRow(child(24, 4, {}, { pyramid: { room: 44, stars: { p01: 3 }, more: 30 } }), 'pyramid'); assert.deepEqual([end.top, end.open, end.sum], [30, 0, 3], 'the rooms without end are not in the book'); assert.equal(B.gameRow(child(), 'pyramid').played, false);
});
test('old and broken saves give a full book', () => {
  for (const [f, stars] of [['save_2026-11-25', 0], ['save_levels', 6], ['save_levels_broken', 0]]) { const p = saved(f), was = JSON.stringify(p), b = B.gameBook(p, at('village')); assert.equal(b.total, stars, f); assert.equal(all(b).length + b.later, B.GAME_IDS.length, f); assert.equal(B.starTotal(p), stars); assert.equal(JSON.stringify(p), was, f + ': nothing is written'); for (const s of [...STARTS, ...SHOPS]) assert.equal(typeof B.starLine(p, s), 'string'); }
  for (const p of [{}, { mini: 3 }, { mini: { lv: [], pyramid: 'x' }, stats: null }]) assert.equal(B.gameBook(p, at('village')).total, 0);
});

test('how far: only through open gates that a child can walk through', () => {
  assert.deepEqual(Object.keys(B.reach(child(), 'village')), ['village']); const p = child(14, 3), R = B.reach(p, 'forest'); assert.deepEqual([R.forest.d, R.village.d, R.harbor.d, R.harbor.via], [0, 1, 2, 'village'], 'there is no road along the coast'); assert.ok(!R.desert);
  assert.equal(B.reach(p, 'village').harbor.boat, true); assert.equal(B.reach(p, 'isle').harbor.d, 1, 'from the isle of treasures by boat'); assert.equal(Object.keys(B.reach(child(70, 12), 'dream')).length, 12);
  assert.equal(B.wayTo({ region: 'harbor' }, R.harbor), 'Ở Cảng Mặt Trời, cách 2 cổng, qua Làng Khởi Đầu'); assert.equal(B.wayTo({ region: 'harbor' }, B.reach(p, 'village').harbor), 'Ở Cảng Mặt Trời, đi thuyền một chuyến là tới');
});
test('the book: every game once, what to play next first, closed lands without names', () => {
  setGuest(GUESTS.indexOf('rescue')); const b = B.gameBook(child(), at('village')); assert.equal(b.next.length, 3); assert.equal(new Set(b.next.map((q) => q.host.id)).size, 3, 'three hosts'); assert.ok(b.next.every((q) => q.open && q.r.d === 0)); assert.equal(b.lands.length, 1); assert.equal(b.later, 17); assert.ok(all(b).some((q) => q.id === 'rescue' && q.host.guest), 'the guest is in the village');
  const p = child(14, 3, { candy: won(3, 2, 1, 0, 0, 0), shroom: won(3, 2, 0, 0, 0, 0), dream: won(2, 0, 0, 0, 0) }), f = B.gameBook(p, at('forest', 0, 40)); assert.equal(f.next[0].id, 'shroom', 'a started game of this land first'); assert.equal(new Set(all(f).map((q) => q.id)).size, all(f).length); assert.equal(all(f).length + f.later, 27);
  assert.deepEqual(f.met.map((q) => q.id), ['dream'], 'a game met with the guest keeps its stars'); assert.equal(sum(all(f).map((q) => q.sum)), f.total); assert.equal(all(f).find((q) => q.id === 'race').host.name, 'Rowan', 'the race of this land, not that of the village');
  assert.ok(f.lands.every((l, i) => !i || l.r.d >= f.lands[i - 1].r.d));
  const e = B.gameBook(child(70, 12, full(), { pyramid: { room: 31, stars: Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['p' + String(i + 1).padStart(2, '0'), 3])) } }), at('dream')); assert.deepEqual([e.next.length, e.later, e.total], [0, 0, e.max]); assert.equal(e.max, sum(B.GAME_IDS.map((id) => (id === 'pyramid' ? 90 : DEEP[id].LEVELS.length * 3))));
});
test('the next thing for the house: an empty list is no fault', () => {
  assert.deepEqual([B.nextGift(3).en, B.nextGift(3).left, B.nextGift(5).en, B.nextGift(119).vi, B.nextGift(120)], ['Star Jar', 2, 'Toy Kart', 'hộp nhạc đu quay', null]);
  assert.equal(B.nextGift(0, []), null); const list = [{ stars: 5, item: 'gm_carpet' }, { stars: 40, item: 'gm_toycrane' }]; assert.deepEqual([B.nextGift(3, list).left, B.nextGift(3, list).from], [2, 0]); const g = B.nextGift(5, list); assert.deepEqual([g.from, g.left, g.stars], [5, 35, 40]); assert.ok(g.vi); assert.equal(B.nextGift(40, list), null);
  for (const [i, g] of B.STAR_GIFTS.entries()) assert.ok(!i || g.stars > B.STAR_GIFTS[i - 1].stars, 'rising');
});

test('the E line and the note', () => {
  const s = STARTS.find((x) => x.id === 'candy'), p = child(6, 2, { candy: won(3, 2, 1, 0, 0, 0) }); assert.equal(B.starLine(child(), s), '', 'as before for a game not played yet'); assert.equal(s.text + B.starLine(p, s), 'E · Xếp kẹo với cô Mimi · ★ 6/18 · Màn 4 mới mở');
  assert.equal(B.starLine(child(6, 2, { candy: won(1, 1, 1, 1, 1, 1) }), s), ' · ★ 6/18'); assert.ok(!B.hasNew(child(), s) && B.hasNew(p, s) && B.hasNew(child(6, 2, { candy: { top: 1, stars: [0], pts: [20] } }), s) && !B.hasNew(child(6, 2, full(1)), s)); assert.equal(B.hasNew(child(), STARTS.find((x) => x.id === 'fish')), false);
  const fair = STARTS.find((x) => x.id === 'lantern_fair'); assert.equal(B.starLine(child(6, 2, { vault: won(2, 0, 0, 0, 0) }), fair), ` · ★ 2/${sum(FAIR.map((id) => DEEP[id].LEVELS.length * 3))} · có màn mới`);
  const one = Object.fromEntries(DEEP_IDS.map((id) => [id, won(1, ...DEEP[id].LEVELS.slice(1).map(() => 0))])); for (const x of [...STARTS, ...SHOPS]) { const t = (x.text || '') + B.starLine(child(70, 12, one, { pyramid: { room: 30, stars: { p01: 3 } } }), x); assert.ok(t.length <= 80, `${t.length} ${t}`); }
});
test('a level that opens is told with its name', () => {
  for (const id of B.GAME_IDS) if (id !== 'pyramid') { const p = child(20, 4), r = finish(p, id, DEEP[id].LEVELS.length, 1, { goal: true, clean: true, score: 99, pts: 50 }), t = B.openedNote(id, r); assert.ok(t.includes(`Mở màn 2: ${DEEP[id].LEVELS[1].en}`), t); assert.ok(!/!!|\?!/.test(t), t); assert.equal(lvOf(p, id, 9).top, 2); }
  assert.equal(B.openedNote('candy', { opened: 0, note: 'x' }), 'x'); assert.equal(B.openedNote('candy', null), '');
});
test('the guest of the week remembers her', () => {
  for (const game of GUESTS) { setGuest(GUESTS.indexOf(game)); assert.equal(GUEST.game, game); assert.match(B.guestNews(child(), GUEST), /Trò khách tuần này.*Cấp nào cũng chơi được/); const n = DEEP[game].LEVELS.length; assert.match(B.guestNews(child(6, 2, { [game]: won(3, 2, ...Array(n - 2).fill(0)) }), GUEST), new RegExp(`${GUEST.host.name} lại tới Làng: con đang ở màn 3 của .*★ 5/${n * 3}`)); assert.match(B.guestNews(child(6, 2, full()), GUEST), /đủ/); assert.ok(hosts().some((h) => h.game === game && h.region === GUEST_LAND[game])); }
  setGuest();
});
test('the arrow: only in her land, it ends beside the host, and words for what comes first', () => {
  const h = hosts().find((x) => x.id === 'candy'), w = { ...h, en: 'Candy Match', who: 'a' }; assert.deepEqual(B.wishGoal(w, 'village', { x: 0, z: 0 }, 'a'), { x: h.x, z: h.z, text: 'Mimi · Candy Match' });
  for (const [r, pos, who] of [['harbor', { x: 0, z: 0 }, 'a'], ['village', { x: h.x + 1, z: h.z }, 'a'], ['village', { x: 0, z: 0 }, 'b']]) assert.equal(B.wishGoal(w, r, pos, who), null); assert.equal(B.wishGoal(null, 'village', { x: 0, z: 0 }, 'a'), null);
  assert.match(B.wishText(h, { owl: true }), /Cú Mèo/); assert.match(B.wishText(h, { reading: true }), /lời kể/); assert.match(B.wishText(h, { close: true, owl: true }), /bấm E/); assert.match(B.wishText(h, { inside: true }), /Ra khỏi nhà/);
  const m = src('main.js'), a = m.indexOf('function pickGoal'), body = m.slice(a, m.indexOf('\n}\n', a)); assert.ok(body.lastIndexOf('gateWaiting') < body.indexOf('wishGoal()') && body.indexOf('wishGoal()') < body.indexOf('const story'), 'after the owl, before the story');
});
test('the tab: in the book, five short names, no reward in it', () => {
  const j = src('ui/journal.js'), g = src('ui/gamebook.js'); assert.ok(j.includes("['games', '🎮', 'Trò chơi']") && j.includes('gameBook(p')); assert.ok(!/EXP|vàng/.test(g), 'no gold and no EXP for stars');
  const names = [...j.match(/const TABS = .*;/)[0].matchAll(/'([^']*)'\]/g)].map((x) => x[1]); assert.equal(names.length, 5); assert.ok(names.every((n) => n.length <= 10));
  assert.ok(j.includes('container-type:inline-size') && /@container \(max-width:640px\) \{ \$\{SLIM\}/.test(j), 'inside a house the book is narrow on a wide screen: its own width counts, else the ✕ is cut off'); assert.ok(g.includes('.tk.main button.go.on'), 'the button that ends the arrow is never green');
});

// ---------------------------------------------------------------- the things for the total of stars
test('things for the house by the total of stars: once, no gold, no EXP, an old save gets all of its own at once', async () => {
  const HP = await import('../src/core/homeplay.js'), HS = await import('../src/core/house.js'), R = await import('../src/core/rules.js'), { explain } = await import('../src/core/explain.js');
  assert.deepEqual(B.STAR_GIFTS, [{ stars: 5, item: 'gm_starjar' }, { stars: 40, item: 'gm_toykart' }, { stars: 120, item: 'gm_musicbox' }]); assert.deepEqual(R.shopList('stars'), HS.STAR_THINGS);
  for (const g of B.STAR_GIFTS) { const it = R.ITEMS[g.item]; assert.ok(it.slot === 'home' && it.cost === 0 && it.seller === 'stars' && !it.prize && HP.piecePoints(g.item) === 1 && HS.GROUPS.living.includes(g.item) && !HS.GAME_PRIZES.includes(g.item), g.item); assert.deepEqual(explain(it.en).unknown, [], it.en); assert.equal(R.sellPrice(g.item), 0); }
  const p = child(6, 2, { candy: won(3, 1, 0, 0, 0, 0) }); p.home = { items: ['sofa'] }; assert.deepEqual([B.starGifts(p), B.starNews(p), p.home.items], [[], '', ['sofa']], 'four stars bring nothing');
  const r = finish(p, 'candy', 6, 3, { goal: true, score: 9, pts: 9 }), was = JSON.stringify(p.stats), n = B.starNews(p, r); assert.match(n, /^🎁 Con đã có 5 ngôi sao! .*Star Jar \(lọ sao\)\.$/); assert.deepEqual(p.home.items, ['sofa', 'gm_starjar']); assert.equal(JSON.stringify(p.stats), was, 'no gold and no EXP'); assert.deepEqual([B.starGifts(p), B.starNews(p)], [[], ''], 'given once'); assert.equal(p.home.items.length, 2);
  // old saves: no home at all, a broken list, stars for all three; the book says that they wait, and does not give them itself
  for (const home of [undefined, {}, { items: null }, { items: ['bed'] }]) { const q = child(40, 9, full()); if (home) q.home = home; else delete q.home; const b = B.gameBook(q, at('village')); assert.deepEqual(b.due, HS.STAR_THINGS); assert.ok(b.total > 300 && b.gift === null); assert.deepEqual(B.starGifts(q), HS.STAR_THINGS); assert.equal(q.home.items.filter((x) => x === 'gm_toykart').length, 1); assert.deepEqual(B.gameBook(q, at('village')).due, []); assert.deepEqual(B.starGifts(q), []); }
  { const q = child(40, 9, full()); assert.ok(B.starNews(q).includes('Music Box Carousel (hộp nhạc đu quay)')); assert.deepEqual(B.starGifts(child(40, 9, { chest: won(3, 3, 3, 3) })), [], 'the locks of the chests do not count'); assert.deepEqual(B.giftsDue(null), []); assert.deepEqual(B.giftsDue({}), []); }
});
test('the star jar fills up with the total, and the book leads on to it when every thing has come', () => {
  assert.deepEqual([0, 4, 5, 14, 15, 119, 299, 300, 498].map(B.jarStep), [0, 0, 1, 1, 2, 5, 7, 8, 8]); assert.equal(B.JAR_STEPS[0], B.STAR_GIFTS[0].stars, 'the jar is never empty'); assert.ok(B.JAR_STEPS.at(-1) < sum(B.GAME_IDS.map((id) => B.gameRow(null, id).max)));
  assert.deepEqual(B.nextJar(130), { jar: true, stars: 150, from: 100, left: 20 }); assert.equal(B.nextJar(300), null);
  const p = child(20, 4, { candy: won(3, 3, 3, 3, 1, 0), home: 0 }); p.home = { items: ['gm_starjar'] }; const r = finish(p, 'candy', 6, 5, { goal: true, clean: true, skill: true, score: 99, pts: 99 }); assert.equal(B.starTotal(p), 15); assert.match(B.starNews(p, r), /Lọ sao .* vừa đầy thêm/); assert.equal(B.starNews(p, { newStar: 0 }), ''); assert.equal(B.starNews(p, null), '');
});
test('the files of the three things: eight handfuls of stars, see-through glass, a part that turns, small', async () => {
  const { readFileSync: rd } = await import('node:fs'), file = (id) => { const b = rd(new URL(`../assets/models/home_${id}_v01.glb`, import.meta.url)); assert.ok(b.length < 180000, `${id} ${b.length} bytes`); return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()); };
  const jar = file('gm_starjar'), names = jar.nodes.map((n) => n.name); for (let k = 1; k <= B.JAR_STEPS.length; k++) assert.ok(names.includes('stars_' + k)); assert.ok(!names.includes('stars_' + (B.JAR_STEPS.length + 1))); assert.ok(jar.materials.some((m) => m.name === 'glass' && m.alphaMode === 'BLEND'));
  assert.ok(file('gm_musicbox').nodes.some((n) => n.name === 'spin')); file('gm_toykart');
  const src = (f) => rd(new URL('../src/' + f, import.meta.url), 'utf8'); assert.ok(/getObjectByName\('spin'\)/.test(src('world/homewalk.js')) && /stars_\(\\d\+\)/.test(src('world/interior.js')) && src('main.js').includes('jar: Book.jarStep(Book.starTotal(o)),'), 'the house shows them'); assert.ok(src('main.js').includes('Book.starNews(profile, lev)') && src('game/minigames.js').includes('starNews(p, lev)'), 'after both ends of a game');
});

test('a child without any result starts with the easiest games of the village', () => {
  const b = B.gameBook({ mini: {} }, { region: 'village', x: 0, z: 0 });
  assert.deepEqual(b.next.map((q) => q.id), ['apple', 'candy', 'sling']);
});
