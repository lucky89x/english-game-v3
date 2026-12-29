// (26/12, turn 164) Hugh stands where he said he would (core/hugh.js): who sees him, where, what he says, and the visit to her home (core/guests.js).
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import * as H from '../src/core/hugh.js';
import { KEY } from '../src/core/save.js';
import * as G from '../src/core/guests.js';
import * as S from '../src/core/save.js';
import * as L from '../src/core/layout.js';
import * as Own from '../src/core/landquests.js';
import { findPath } from '../src/core/nav.js';
import { LAND, LAND_GAMES } from '../src/core/regions/lands.js';
import { ZONES } from '../src/core/zones.js';
import { FRIENDS } from '../src/game/content.js';
import { explain, NAMES } from '../src/core/explain.js';
import { gatesOf } from '../src/core/world.js';

const src = (f) => readFileSync(fileURLToPath(new URL('../src/' + f, import.meta.url)), 'utf8').replace(/\r/g, '');
const dayOf = (y, m, d) => Date.UTC(y, m - 1, d) / 86400000, WEEK = Array.from({ length: 7 }, (_, i) => dayOf(2026, 12, 27) + i);      // Sunday 27 December 2026 and the six days after it
const child = (won = true, more = {}) => { const p = S.newProfile('An', 6); if (won) p.flags.boss13 = true; return Object.assign(p, more); };

test('Hugh: nobody there before the last fight; by the castle afterwards, at the Moon Bridge on Fridays', () => {
  for (const day of WEEK) { assert.equal(H.hughAt(child(false), day), null); assert.equal(H.hughAt(null, day), null); assert.equal(H.hughAt({}, day), null); }
  for (let k = 0; k < 800; k++) assert.equal(H.weekday(WEEK[0] - 400 + k), new Date((WEEK[0] - 400 + k) * 86400000).getUTCDay());
  assert.deepEqual(WEEK.map((d) => H.hughAt(child(), d).place), ['castle', 'castle', 'castle', 'castle', 'castle', 'bridge', 'castle']);
});
test('Hugh: she can walk to him on every day of the week, and he takes the E key from nobody', () => {
  const was = L.NAME; L.setRegion('dream'); try {
    const d = LAND.dream, people = Object.entries(FRIENDS).filter(([id, f]) => f.region === 'dream' && id !== 'hugh').map(([id, f]) => [id, ...f.at]);
    assert.ok(people.some(([id]) => id === 'luma') && people.some(([id]) => id === 'basil'));
    const things = [...d.chests.map((c, i) => ['chest ' + i, ...c]), ...d.spots.map((c, i) => ['word ' + i, ...c]), ['board', d.board.x, d.board.z], ['shop', ...d.shopAt], ...LAND_GAMES.filter((g) => g.region === 'dream').map((g) => [g.id, g.x, g.z]),
      ...gatesOf('dream').map((g) => ['gate ' + g.to, g.x, g.z]), ...[...Own.OWN.dream.steps.flatMap((s) => s.things || []), ...Own.OWN.dream.set].map((t) => ['story ' + t.id, ...t.at])];
    for (const day of WEEK) { const { at: [x, z], place } = H.hughAt(child(), day);
      assert.ok(L.walkable(x, z, 0.8), place); const way = findPath(L.SPAWN.x, L.SPAWN.z, x, z); assert.ok(way && way.length, place + ' reachable'); const e = way.at(-1), ex = e.x ?? e[0], ez = e.z ?? e[1]; assert.ok(Math.hypot(ex - x, ez - z) < 1.5, place + ': the way ends beside him');
      for (const [id, a, b] of [...people, ...things]) assert.ok(Math.hypot(a - x, b - z) >= 4, `${place}: ${id} is ${Math.hypot(a - x, b - z).toFixed(1)} m away`);
      for (const g of ZONES.dream) assert.ok(Math.hypot(g.x - x, g.z - z) > g.r + 8, `${place}: no monsters of ${g.id}`); }
    const near = (p, id) => { const m = L.LANDMARKS.find((l) => l.id === id); return Math.hypot(m.spot[0] - p[0], m.spot[1] - p[1]); };
    assert.ok(near(H.HUGH_PLACES.castle, 'door') < 6); assert.ok(near(H.HUGH_PLACES.bridge, 'bridge') < 6); assert.ok(Math.hypot(FRIENDS.basil.at[0] - H.HUGH_PLACES.bridge[0], FRIENDS.basil.at[1] - H.HUGH_PLACES.bridge[1]) < 6, 'with Basil');
  } finally { L.setRegion(was); }
  assert.equal(Object.keys(FRIENDS).at(-1), 'hugh', 'the last of the friends: Basil answers first where both could'); const g = G.guestById('hugh'), f = FRIENDS.hugh; assert.deepEqual([f.file, f.who, f.mul], [g.file, g.who, g.mul]);
});
test('Hugh: seven different talks, one thing asked in each, every answer has its reply; a present is remembered; a second talk is short', () => {
  assert.equal(H.TALKS.length, 7); const all = [...H.TALKS, H.FIRST_DAY, ...Object.values(H.GIFTS)];
  for (const k of all) { assert.ok(k.say.length >= 2 && k.say.length <= 3); assert.match(k.q[0], /[?!]$/); assert.ok(k.o.length >= 2 && k.o.length <= 3); assert.equal(new Set(k.o.map((o) => o.t)).size, k.o.length); assert.equal(new Set(k.o.map((o) => o.then[0])).size, k.o.length); assert.ok(k.again[0]); }
  const said = [...H.TALKS].flatMap((k) => [...k.say, k.q, k.again]).map((l) => l[0]); assert.equal(new Set(said).size, said.length);
  assert.match(H.TALKS[4].end[0], /Friday.*Moon Bridge/, 'on Thursday he says where he will be'); assert.match(H.TALKS[5].say[0][0], /Friday.*Basil/);
  const p = child(), tue = WEEK[2]; assert.equal(H.hughTalk(p, tue).talk, H.TALKS[2]); p.own = { dream: { s: 4, pick: 'lamp' } }; assert.equal(H.hughTalk(p, tue).talk, H.TALKS[2], 'the present is not on the stone yet');
  p.own.dream.done = 1; const gifts = Own.OWN.dream.steps.flatMap((s) => (s.pick ? s.pick.o : [])).map((o) => o.id); assert.deepEqual(Object.keys(H.GIFTS).sort(), gifts.slice().sort());
  for (const id of gifts) { p.own.dream.pick = id; assert.equal(H.hughTalk(p, tue).talk, H.GIFTS[id]); } p.own.dream.pick = 'gone'; assert.equal(H.hughTalk(p, tue).talk, H.TALKS[2]);
  const q = child(); assert.deepEqual([H.hughTalk(q, tue).first, H.hughTalk(q, tue).again, H.met(q)], [true, false, false]); H.talked(q, tue); assert.deepEqual([H.hughTalk(q, tue).first, H.hughTalk(q, tue).again, H.met(q)], [false, true, true]); assert.equal(H.hughTalk(q, tue + 1).again, false);
});
test('Hugh: on the day of the fight he is where he asked her to come, and says nothing of days he has not lived; he asks about the present once', () => {
  for (const day of WEEK) { const p = child(); H.befriend(p, day); assert.equal(H.hughAt(p, day).place, 'castle', 'also on a Friday');
    p.own = { dream: { s: 6, pick: 'book', done: 1 } }; const t = H.hughTalk(p, day); assert.deepEqual([t.talk === H.FIRST_DAY, t.first, t.again], [true, false, false]); assert.match(t.talk.end[0], /near the castle.*Fridays.*Moon Bridge/);
    H.talked(p, day); assert.equal(H.hughTalk(p, day).again, true); assert.equal(H.hughTalk(p, day).talk, H.FIRST_DAY); assert.equal(p.hugh.gift, undefined, 'he has not asked yet'); assert.notEqual(H.hughTalk(p, day + 1).talk, H.FIRST_DAY); assert.equal(H.hughTalk(p, day + 1).again, false);
    const q = child(); H.befriend(q, day); assert.equal(H.hughTalk(q, day + 1).first, true, '"You came!" the next day, when she had not talked to him yet'); assert.equal(H.hughAt(q, WEEK[5] + 7).place, 'bridge'); }
  const p = child(true, { own: { dream: { s: 6, pick: 'lamp', done: 1 } } }), tue = WEEK[2]; H.talked(p, tue - 1); assert.equal(H.hughTalk(p, tue).talk, H.GIFTS.lamp); H.talked(p, tue); assert.deepEqual([H.hughTalk(p, tue).talk, H.hughTalk(p, tue).again], [H.GIFTS.lamp, true]);
  for (const k of [7, 14]) { assert.equal(H.hughTalk(p, tue + k).talk, H.TALKS[2], 'he does not ask "Was it you?" every week'); H.talked(p, tue + k); } assert.equal(p.hugh.gift, tue);
});
test('Hugh: real old saves and broken fields', () => {
  for (const f of ['save_2026-11-25.json', 'save_levels.json', 'save_levels_broken.json']) { const raw = JSON.parse(readFileSync(fileURLToPath(new URL('./fixtures/' + f, import.meta.url)), 'utf8')), s = JSON.parse(raw.storage[KEY]); assert.ok(s && s.profiles.length, f);
    for (const p of s.profiles) for (const day of WEEK) { const won = !!(p.flags && p.flags.boss13); assert.equal(!!H.hughAt(p, day), won); p.flags = { ...(p.flags || {}), boss13: true }; assert.ok(H.hughAt(p, day)); assert.equal(H.hughTalk(p, day).first, true); assert.equal(G.todayGuest(p, day).id, 'hugh'); if (!won) delete p.flags.boss13; } }
  for (const hugh of [null, 0, 'x', [], {}, { since: null, met: null, day: null, gift: null }]) for (const own of [null, 'x', {}, { dream: null }, { dream: { done: 1 } }, { dream: { done: 1, pick: 'constructor' } }]) for (const day of WEEK) { const p = child(true, { hugh, own }); assert.ok(H.hughAt(p, day)); assert.equal(H.hughTalk(p, day).talk, H.TALKS[H.weekday(day)]); H.talked(p, day); assert.equal(H.hughTalk(p, day).again, true); }
});
test('Hugh: short easy lines, every word can be looked up, Vietnamese in "mình" and "bạn"', () => {
  for (const e of H.everyLine()) for (const en of e.t ? [e.t] : e.l.slice(0, 2)) { if (en === null) continue;
    assert.ok(!/[àáảãạăâđêôơư]/i.test(en), en); for (const s of en.split(/(?<=[.!?…])\s+/)) assert.ok(s.split(/\s+/).length <= 16, 'a short sentence: ' + s);
    const x = explain(en); assert.deepEqual(x.unknown, [], en); for (const w of x.words) if (w.src === 'name') assert.ok(NAMES.has(w.w), w.w + ' < ' + en); }
  for (const { l } of H.everyLine()) if (l) { assert.equal(l.length, 3); assert.ok(l[2].length > 5); assert.ok(!/(?<!\p{L})(con|cháu|tớ|cậu)(?!\p{L}| ấy| bé)/iu.test(l[2]), l[2]); }
  assert.equal(H.lineFor(['a', 'b', 'c'], 8).en, 'b'); assert.equal(H.lineFor(['a', null, 'c'], 9).en, 'a'); assert.equal(H.lineFor(['a', 'b', 'c'], 7).en, 'a');
});
test('Hugh: he is the guest from the day after, until he has been there once; an old save and the guest of the day itself are right', () => {
  const flags = Object.fromEntries(G.GUESTS.map((g) => [g.needs, true])), day = WEEK[0];
  for (let i = 0; i < 60; i++) { const p = child(false, { id: 'p' + i }); Object.assign(p.flags, flags, { boss13: false }); const before = G.todayGuest(p, day).id;
    p.flags.boss13 = true; H.befriend(p, day); assert.equal(G.todayGuest(p, day).id, before, 'the guest she was told of this morning stays'); for (const k of [1, 2, 9]) assert.equal(G.todayGuest(p, day + k).id, 'hugh');
    G.finishVisit(p, 'hugh', day + 1); assert.equal(G.todayGuest(p, day + 1), null); }
  const p = child(true, { id: 'q' }); Object.assign(p.flags, flags); assert.equal(p.hugh, undefined); assert.equal(G.todayGuest(p, day).id, 'hugh', 'an older save has no day'); const old = JSON.stringify(p); H.hughTalk(p, day); H.hughAt(p, day); G.todayGuest(p, day); assert.equal(JSON.stringify(p), old, 'asking writes nothing');
  G.finishVisit(p, 'hugh', day); const seen = new Set(); for (let k = 1; k < 200; k++) seen.add(G.todayGuest(p, day + k).id); assert.equal(seen.size, 12, 'then everybody takes turns');
  H.talked(p, day); H.befriend(p, day); assert.equal(p.hugh.met, 1); assert.deepEqual(JSON.parse(JSON.stringify(p.hugh)), { met: 1, day, since: day });
});
test('Hugh: the game draws him, asks when the last talk is over, and writes the day of the fight', () => {
  const main = src('main.js'); assert.ok(main.includes('placeActorsNow(); placeHugh(); placeBuddies();')); assert.ok(main.includes("if (f.role === 'hugh') return { text: 'E · Nói chuyện với Hugh', run: () => hughTalk(f) };"));
  assert.ok(main.split('\n').some((l) => l.includes('!Hugh.met(profile)') && l.includes('markers.push(')), 'his "!" on the small map until the first talk');
  const frame = main.split('\n').find((l) => l.includes('Hugh.hughAt(profile, 0)')); assert.ok(frame && frame.includes('!ui.busy'), 'never while a talk is open');
  assert.ok(src('game/combat.js').includes("if (first && m.def.flag === 'boss13') befriend(p, today());")); assert.ok(src('game/saga.js').includes('Come and see me at the Star Castle.')); assert.match(src('core/saga.js'), /trước Lâu đài Ngôi Sao.*thứ Sáu thì ở Cầu Trăng/);
});
