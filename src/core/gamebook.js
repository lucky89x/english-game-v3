// (25/12, turn 155) The games book: what the quest book's tab '🎮 Trò chơi', the E line of a host, the gold ♪ on the small map and the news
// about the guest of the week say about the mini games. Pure rules, no DOM and no three.js; the drawing is in ui/journal.js.
// It only READS the save (profile.mini.lv through lvOf of core/levels.js, profile.mini.pyramid through tidyProgress of core/pyramid.js), so
// a save of any age, or a broken one, gives a full book. No gold and no EXP come from here. The one thing it writes: starGifts puts the things
// for the total of stars into the house.
import { DEEP, DEEP_IDS } from './deep/index.js';
import { lvOf } from './levels.js';
import { PRIZES } from './landgames.js';
import { ITEMS, home } from './rules.js';
import { STAR_THINGS } from './house.js';
import { mapById, gatesOf, canGo } from './world.js';
import { tidyProgress, LASTROOM } from './pyramid.js';
import { hosts, gamesOf } from './hosts.js';

/** Things for the house by the TOTAL of stars, rising: [{ stars: 5, item: 'an id of rules.js ITEMS' }, …]. The marks are in rules.js (`stars`), the models
 *  in house.js STAR_THINGS. */
export const STAR_GIFTS = STAR_THINGS.map((item) => ({ stars: ITEMS[item].stars, item }));
/** The star jar fills up: at each of these totals one more handful of stars is seen in it (the nodes stars_1, stars_2, … of its model). */
export const JAR_STEPS = [5, 15, 30, 60, 100, 150, 220, 300];
export const jarStep = (total) => JAR_STEPS.filter((n) => total >= n).length;

// The picture and the name of a game, as on its host's sign. The race has a sign of its own in every land, the fair one for four games.
const NAMES = {
  apple: ['🍎', "Hana's Harvest"], candy: ['🍬', 'Candy Match'], sling: ['🎯', 'Archery Range'], race: ['🏎', 'Kart Race'], blocks: ['🧱', 'Max the Builder'],
  fireflies: ['✨', 'Firefly Path'], vault: ['🔐', 'Card Vault'], courier: ['✉️', 'Night Mail'], workshop: ['🕰️', 'Clock Workshop'],
};
/** Every game of the book, without the locks of the chests (they have no stars) and with Pyramid Doors, which keeps its own save. */
export const GAME_IDS = [...DEEP_IDS.filter((id) => id !== 'chest'), 'pyramid'];
const titleOf = (id) => { if (NAMES[id]) return NAMES[id]; const h = hosts().find((x) => x.game === id && !x.guest), m = h && /^(\S+)\s+(.+)$/.exec(h.sign); return m ? [m[1], m[2]] : ['🎮', id]; };
const sum = (a) => a.reduce((x, y) => x + y, 0);

/** Where a child stands in one game: { id, icon, en, word ('màn' or 'phòng'), n, top, stars: one number for each level, sum, max, played, done,
 *  open: the open level (from 1) that has no star yet, the newest first (0: none), fresh: the same, but only when an earlier level opened it,
 *  level: { en, vi } of the open one (null for the pyramid), gift: { item, en, vi, have } the thing for the house, or null }. */
export function gameRow(profile, id) {
  const [icon, en] = titleOf(id), prize = PRIZES[id] && ITEMS[PRIZES[id].item], have = !!prize && ((((profile || {}).home || {}).items) || []).includes(PRIZES[id].item);
  const gift = prize ? { item: PRIZES[id].item, en: prize.en, vi: prize.vi, have } : null, base = { id, icon, en, gift };
  if (id === 'pyramid') {
    const p = tidyProgress(((profile || {}).mini || {}).pyramid), n = LASTROOM, stars = Array.from({ length: n }, (_, i) => p.stars['p' + String(i + 1).padStart(2, '0')] || 0), top = Math.min(n, p.room), open = p.room <= n && !stars[p.room - 1] ? p.room : 0, got = sum(stars);
    return { ...base, word: 'phòng', n, top, stars, sum: got, max: n * 3, played: p.room > 1 || got > 0, done: got >= n * 3, open, fresh: 0, level: null };
  }
  const L = DEEP[id].LEVELS, n = L.length, st = lvOf(profile, id, n), got = sum(st.stars); let open = st.stars[st.top - 1] ? 0 : st.top;
  if (!open) open = st.stars.findIndex((s, i) => !s && i < st.top) + 1;
  return { ...base, word: 'màn', n, top: st.top, stars: st.stars, sum: got, max: n * 3, played: got > 0 || st.top > 1 || st.pts.some((x) => x > 0), done: got >= n * 3, open, fresh: open > 1 ? open : 0, level: open ? { en: L[open - 1].en, vi: L[open - 1].vi } : null };
}
export const allRows = (profile) => GAME_IDS.map((id) => gameRow(profile, id));
/** All the stars of a child: every level of every game and the rooms of the pyramid; the locks of the chests have none. */
export const starTotal = (profile) => sum(allRows(profile).map((r) => r.sum));
/** The next thing for the house: { stars, from (the mark before), left, item, en, vi } or null (none left, or the list is still empty). */
export function nextGift(total, list = STAR_GIFTS) {
  const i = list.findIndex((g) => g.stars > total); if (i < 0) return null; const g = list[i], it = ITEMS[g.item] || { en: g.en || g.item, vi: g.vi || '' };
  return { stars: g.stars, from: i ? list[i - 1].stars : 0, left: g.stars - total, item: g.item, en: it.en, vi: it.vi };
}

/** When every thing has come: the next mark of the star jar, { jar: true, stars, from, left }, or null when it is full. */
export function nextJar(total) { const i = jarStep(total); return i < JAR_STEPS.length ? { jar: true, stars: JAR_STEPS[i], from: i ? JAR_STEPS[i - 1] : 0, left: JAR_STEPS[i] - total } : null; }
/** The things she has the stars for that are not in her house yet: ids of ITEMS. */
export function giftsDue(profile, total = starTotal(profile)) { const have = ((profile || {}).home || {}).items; return STAR_GIFTS.filter((g) => total >= g.stars && !(Array.isArray(have) && have.includes(g.item))).map((g) => g.item); }
/** After a finished visit: puts the things that are due into the house, each of them once, and gives back their ids. An old save gets all of its own at once. */
export function starGifts(profile) { const due = giftsDue(profile); if (due.length) { const h = home(profile); h.items = [...(Array.isArray(h.items) ? h.items : []), ...due]; } return due; }
/** starGifts and the one line about it under the result, '' when nothing new came. lev: what levels.js finish() gave back (or null): new stars may fill the jar. */
export function starNews(profile, lev = null) {
  const got = starGifts(profile), total = starTotal(profile); if (got.length) return `🎁 Con đã có ${total} ngôi sao! Quà mới trong nhà con: ${got.map((id) => `${ITEMS[id].en} (${ITEMS[id].vi})`).join(', ')}.`;
  const step = jarStep(total); if (!lev || !(lev.newStar > 0) || step <= jarStep(total - lev.newStar)) return '';
  return step === JAR_STEPS.length ? '⭐ Lọ sao ở nhà con đã đầy tới nắp rồi!' : '⭐ Lọ sao ở nhà con vừa đầy thêm, về xem nhé!';
}

// ---------------------------------------------------------------- how far away a host is
/** Every land the child can WALK to from here through open gates: { land: { d: how many gates, via: the first land on the way, boat: is the first
 *  gate a boat } }. The isle of treasures has no gate of its own: its boat comes from the harbour. */
export function reach(profile, from) {
  const start = mapById(from) ? from : 'harbor', out = { [start]: { d: start === from ? 0 : 1, via: start === from ? '' : start, boat: start !== from } }, line = [start];
  while (line.length) { const a = line.shift(), A = out[a]; for (const g of gatesOf(a)) if (!out[g.to] && canGo(profile, a, g.to).ok) { out[g.to] = { d: A.d + 1, via: A.via || g.to, boat: A.via ? A.boat : g.kind === 'boat' }; line.push(g.to); } }
  return out;
}
export const landName = (id) => ((mapById(id) || {}).vi || id).split(' · ').pop();
/** Where a host of another land is, in a few words. */
export const wayTo = (host, r) => `Ở ${landName(host.region)}, ${r.d === 1 && r.boat ? 'đi thuyền một chuyến là tới' : `cách ${r.d} cổng${r.d > 1 ? `, qua ${landName(r.via)}` : ''}`}`;

/** The first games of a new child, the easiest one first. */
const GENTLE = ['apple', 'candy', 'sling'];
/** The whole tab. here: { region, x, z } of the child. Returns { total, max, gift (nextGift, then nextJar, null when all is done), due (giftsDue), played: games she has a result in,
 *  next: at most three games to play first (a level is open and has no star; never two at the same host),
 *  lands: [{ region, vi, r (see reach), rows }] the other games, this land first, then by the number of gates,
 *  met: games played only with a guest of the week, whose own land is still closed (host: who runs them),
 *  later: how many games wait in lands she has not reached (no names) }. A row is gameRow + { host, r, also: other lands with this game }. */
export function gameBook(profile, here) {
  const R = reach(profile, here.region), H = hosts(), all = allRows(profile), near = (h) => Math.hypot(h.x - (here.x || 0), h.z - (here.z || 0));
  const rows = all.map((row) => {
    const list = H.filter((h) => h.game === row.id && R[h.region]).sort((a, b) => R[a.region].d - R[b.region].d || (R[a.region].d ? 0 : near(a) - near(b)) || a.guest - b.guest);
    return list.length ? { ...row, host: list[0], r: R[list[0].region], also: [...new Set(list.slice(1).map((h) => h.region))].filter((x) => x !== list[0].region) } : null;
  }).filter(Boolean);
  // a game she met with the guest of a week, whose own land she has not reached: her stars stay in the book
  const met = all.filter((q) => q.played && !rows.some((x) => x.id === q.id)).map((q) => ({ ...q, host: H.find((h) => h.game === q.id && !h.guest) || null }));
  // a child without any result starts with the easiest games of the village, not with the guest of the week from the volcano
  const first = !all.some((q) => q.played), gentle = (q) => { const i = first && !q.r.d ? GENTLE.indexOf(q.id) : -1; return i < 0 ? GENTLE.length : i; };
  const cost = (q) => (q.r.d ? q.r.d + 0.5 : 0) + (q.played ? 0 : q.r.d ? 1.5 : 1), at = (q) => (q.r.d ? 999 : near(q.host)), turn = (q) => H.findIndex((h) => h.game === q.id), next = [];
  for (const q of rows.filter((x) => x.open).sort((a, b) => gentle(a) - gentle(b) || cost(a) - cost(b) || b.sum - a.sum || at(a) - at(b) || turn(a) - turn(b))) if (next.length < 3 && !next.some((x) => x.host.id === q.host.id && x.host.region === q.host.region)) next.push(q);
  const lands = []; for (const q of rows) if (!next.includes(q)) { let l = lands.find((x) => x.region === q.host.region); if (!l) lands.push(l = { region: q.host.region, vi: landName(q.host.region), r: q.r, rows: [] }); l.rows.push(q); }
  lands.sort((a, b) => a.r.d - b.r.d || mapById(a.region).no - mapById(b.region).no); for (const l of lands) l.rows.sort((a, b) => b.played - a.played || a.done - b.done || b.sum - a.sum || turn(a) - turn(b));
  const total = sum(all.map((r) => r.sum));
  return { total, max: sum(all.map((r) => r.max)), gift: nextGift(total) || nextJar(total), due: giftsDue(profile, total), played: all.filter((r) => r.played).length, next, lands, met, later: all.length - rows.length - met.length };
}

// ---------------------------------------------------------------- the arrow to a host
/** What is said when the child asks for the arrow. now: { owl: the owl waits first, reading: she looks for something by reading, inside: in a house, close }. */
export function wishText(host, now = {}) {
  if (now.close) return `${host.name} đứng ngay cạnh con: bấm E nhé!`;
  if (now.owl) return `🦉 Cú Mèo đang đợi con. Ôn bài xong, mũi tên sẽ dẫn con tới ${host.name}.`;
  if (now.reading) return `🔎 Con đang tìm theo lời kể ở đây. Tìm xong, mũi tên sẽ dẫn con tới ${host.name}.`;
  return now.inside ? `Ra khỏi nhà rồi đi theo mũi tên tới ${host.name} nhé!` : `Đi theo mũi tên tới ${host.name} nhé!`;
}
export const WISH_NEAR = 3;
/** The goal of the guide arrow for a wish, or null when it is over: she is beside the host, in another land, or somebody else plays. */
export const wishGoal = (wish, region, pos, who) => (wish && wish.region === region && wish.who === who && Math.hypot(wish.x - pos.x, wish.z - pos.z) >= WISH_NEAR ? { x: wish.x, z: wish.z, text: `${wish.name} · ${wish.en}` } : null);

// ---------------------------------------------------------------- the E line, the ♪ and the notes
export const GOLD_NOTE = '#ffce2e', GREEN_NOTE = '#b8f0a0';
/** Does a level wait at this place (a row of hosts.js STARTS or SHOPS), in a game she has played before? A game she has never played does not count:
 *  for a new child every ♪ of the small map would be gold, like the "!" of her quest and the chests. */
export const hasNew = (profile, s) => gamesOf(s).some((id) => { const r = gameRow(profile, id); return r.played && r.open > 0; });
/** The end of the E line of a host: ' · ★ 6/18 · Màn 4 mới mở'. '' for a game not played yet: the line stays as it was. */
export function starLine(profile, s, text = s.text || '') {
  const rows = gamesOf(s).map((id) => gameRow(profile, id)); if (!rows.some((r) => r.played)) return '';
  const line = ` · ★ ${sum(rows.map((r) => r.sum))}/${sum(rows.map((r) => r.max))}`, fresh = rows.filter((r) => r.fresh); if (!fresh.length) return line;
  const more = rows.length > 1 ? ' · có màn mới' : ` · Màn ${fresh[0].fresh} mới mở`; return line + (text.length + line.length + more.length > 66 ? more.replace(' mở', '') : more);
}
/** The line under a result with the NAME of the level that opened: 'Mở màn 4: Twice as many!'. lev: what levels.js finish() gave back. */
export function openedNote(id, lev) {
  const row = lev && lev.opened && DEEP[id] && DEEP[id].LEVELS[lev.opened - 1]; if (!row) return lev ? lev.note : '';
  return lev.note.replace(`Mở màn ${lev.opened}!`, `Mở màn ${lev.opened}: ${row.en}${/[!?]$/.test(row.en) ? '' : '!'}`);
}
/** The weekly news about the guest in the village: a child who has played this game hears where she stands. guest: hosts.js GUEST. */
export function guestNews(profile, guest) {
  const r = gameRow(profile, guest.game), who = guest.host.name; if (!r.played) return `🎪 Trò khách tuần này ở quảng trường Làng: ${guest.sign} của ${who}. Cấp nào cũng chơi được!`;
  return r.done ? `🎪 ${who} lại tới Làng với ${r.en}: con đã có đủ ★ ${r.sum}/${r.max}!` : `🎪 ${who} lại tới Làng: con đang ở màn ${r.open || r.top} của ${r.en} (★ ${r.sum}/${r.max})`;
}
