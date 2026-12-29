// (26/12, turn 162) Where the gold arrow leads when no "!" waits. The goal card asks for a shop, a fish, a treasure or a job of the board: the arrow
// goes to that place. The card asks for a level she has not reached: the arrow goes to the word chests and the word bubbles of today first, and to the
// monsters only when they are used up (law (ax): learning is the way to the next level). Pure rules, no three.js: main.js pickGoal and questNote use them.
//  - questPlaces(profile, region, q): the places of a main quest in this land ([]: it has none here, or a job of the board is in hand),
//  - climbing(profile, q), learnFirst(profile, region, q): is there a level to climb, does learning come before the monsters,
//  - afterPlaces(profile, region, live) (turn 164): where the card of a child who has done every quest leads (quests.js afterGoal),
//  - keepTarget, learnTarget: ONE of several places, kept until it is done or another one is clearly nearer: the arrow must not jump to and fro.
import { BOSSES, LAND_BOSSES, MONSTERS, hunt, jobNow } from './rules.js';
import { ZONES } from './grounds.js';
import { atCap } from './save.js';
import { goalNow, landOf, examLevel } from './quests.js';
import { HARBOR, PLAY } from './regions/harbor.js';
import { LAND } from './regions/lands.js';
import { SHOPS, hosts, gamesOf } from './hosts.js';
import { mapNo, gatesOf, landStates } from './world.js';
import { reach, gameRow } from './gamebook.js';
export { landOf };

/** The hunting board of every land (game/combat.js builds them here). Village: on the Quest Square, facing the fountain; forest: by the entrance path; harbour: beside the square. */
export const BOARDS = { village: { x: -6.2, z: 0.6 }, forest: { x: -33.5, z: 46 }, harbor: PLAY.board, ...Object.fromEntries(Object.entries(LAND).map(([k, d]) => [k, d.board])) };

const isHunt = (q) => /^hunt[23]$|_hunt$/.test(q.id);

/** [{ id, x, z, text }] */
export function questPlaces(profile, region, q) {
  if (!q || !profile || profile.admin || landOf(q) !== region) return [];
  if (q.id === 'shops') { const best = (profile.mini && profile.mini.best) || {}; return SHOPS.filter((s) => best[s.id] === undefined).map((s) => ({ id: s.id, x: s.x, z: s.z, text: s.sign.replace(/^\S+\s/, '') })); }
  if (q.id === 'dex') return [{ id: 'dex', x: HARBOR.fishing.x, z: HARBOR.fishing.z, text: 'Chỗ câu cá' }];
  if (q.id === 'treasure') return [{ id: 'treasure', x: HARBOR.isle.x, z: HARBOR.isle.z, text: 'Thuyền ra Đảo Kho Báu' }];
  if (isHunt(q) && !hunt(profile, region).active) return [{ id: 'board', x: BOARDS[region].x, z: BOARDS[region].z, text: 'Bảng săn quái' }];
  return [];
}

/** The level a quest waits for: a guard wakes at its level, an exam of the owl is at the level of its gate (0: the quest asks no level). */
export function levelOf(q) {
  const b = BOSSES.find((x) => x.flag === q.id); if (b) return b.level;
  const m = /^(.+)_boss$/.exec(q.id); return m && LAND[m[1]] ? LAND_BOSSES[m[1]].level : examLevel(q);
}
/** Is the quest of the card waiting for a level she can still reach in this land? */
export const climbing = (profile, q) => !!q && !profile.admin && profile.stats.level < levelOf(q) && !atCap(profile);
/** (26/12, turn 163) The card asks for a quest of another land (the way ahead, or one left behind): the gate of this land that leads there; null when the quest is here or no way is open. */
export function gateTowards(profile, region, q) { const to = q && landOf(q), way = to && to !== region ? reach(profile, region)[to] : null; return (way && gatesOf(region).find((g) => g.to === way.via)) || null; }
/** What the road to `land` still asks, one Vietnamese line ('' when it is open): the owl says it after an exam that did not open the road. */
export const roadAsks = (profile, region, land) => ((landStates(profile, region).find((r) => r.id === land) || {}).missing || [])[0] || '';
/** Learning comes before the monsters: while she climbs, and while the card shows a quest left over from a land behind her. */
export const learnFirst = (profile, region, q) => !!q && !profile.admin && !atCap(profile) && (climbing(profile, q) || mapNo(landOf(q)) < mapNo(region));

/** The monster ground of this land for a hero of this level: the strongest one not above it (the weakest when all are). null: no ground here. */
export function groundFor(region, level) {
  const zs = (ZONES[region] || []).map((z) => ({ z, lv: (MONSTERS[z.kind] || {}).level || 1 })).sort((a, b) => a.lv - b.lv); if (!zs.length) return null;
  let best = zs[0]; for (const e of zs) if (e.lv <= level) best = e; return { id: 'ground', x: best.z.x, z: best.z.z, text: `${best.z.vi} · Lv ${best.lv}` };
}
/** (26/12, turn 164) The places of this land by the names quests.js afterGoal uses, each a function that gives a list (empty: none here now). live: what only the running game knows,
 *  functions too: { teacher, hunt, mai, mark, chest, bubble } and, in the village, { song, shop } (two doors). */
export function afterPlaces(profile, region, live) {
  const list = (f) => () => (f ? f() : []), here = () => [...new Map(hosts().filter((h) => h.region === region).map((h) => [h.id, { id: 'host_' + h.id, x: h.x, z: h.z, text: h.name, h }])).values()], mid = LAND[region];
  const shine = (all) => { const rows = here().map((o) => ({ o, r: gamesOf(o.h).filter((id) => all || id !== 'pyramid').map((id) => gameRow(profile, id)) })), open = rows.filter((x) => x.r.some((q) => q.open > 0)); return (open.length ? open : rows.filter((x) => x.r.some((q) => q.sum < q.max))).map((x) => plain(x.o)); }, plain = ({ id, x, z, text }) => ({ id, x, z, text });
  const P = { ground: () => { const g = groundFor(region, profile.stats.level); return g ? [g] : []; }, host: () => here().map(plain), star: () => shine(false), gift: () => shine(true), merchant: () => (mid && mid.shopAt ? [{ id: 'merchant', x: mid.shopAt[0], z: mid.shopAt[1], text: 'Cửa hàng ở thị trấn' }] : []),
    reading: () => (BOARDS[region] && (jobNow(profile, region) || {}).type ? [{ id: 'board', ...BOARDS[region], text: 'Bảng săn quái' }] : []) };
  for (const k of ['teacher', 'hunt', 'mai', 'mark', 'chest', 'bubble', 'song', 'shop']) P[k] = list(live[k]);
  P.answer = () => { const c = P.chest(); return c.length ? c : P.host(); }; return P;
}

/** '3 rương chữ, 6 bong bóng chữ'; '' when both are used up. */
export const leftText = (chests, spots) => [chests ? `${chests} rương chữ` : '', spots ? `${spots} bong bóng chữ` : ''].filter(Boolean).join(', ');

const far = (o, pos) => Math.hypot(o.x - pos.x, o.z - pos.z);
const nearest = (list, pos) => list.reduce((a, b) => (a && far(a, pos) <= far(b, pos) ? a : b), null);
/** One place of the list. The one she is going to stays, unless another is less than half as far and at least SWITCH metres nearer. state: { id } */
export const SWITCH = 8;
export function keepTarget(state, list, pos) {
  const cur = list.find((o) => o.id === state.id), best = nearest(list, pos);
  const pick = cur && !(far(best, pos) < far(cur, pos) / 2 && far(cur, pos) - far(best, pos) > SWITCH) ? cur : best;
  if (!pick || pick.id !== state.id) { state.id = pick ? pick.id : null; state.near = false; }
  return pick;
}
/** The next chest, then the next bubble: { x, z, text } or null. who: the child, the day and the land (a new one starts afresh). A place she stood beside and left as it was
 *  (BESIDE, AWAY metres) goes to the end of the queue, so the arrow does not pull her back to a word she did not want; when every one has been left once, they come again in
 *  that order. A bubble with `off` ("Để sau") is counted but never pointed at. state: { id, near, who, passed } */
export const BESIDE = 2.5, AWAY = 7;
export function learnTarget(state, who, { chests, spots }, pos) {
  if (state.who !== who) Object.assign(state, { who, id: null, near: false, passed: new Set() });
  const all = [...chests, ...spots].filter((o) => !o.off), cur = all.find((o) => o.id === state.id), d = cur ? far(cur, pos) : 0;
  if (cur && d < BESIDE) state.near = true; else if (cur && state.near && d > AWAY) { state.passed.delete(cur.id); state.passed.add(cur.id); state.near = false; state.id = null; }
  const fresh = (o) => !state.passed.has(o.id) && !o.off, again = [...state.passed].map((id) => all.find((o) => o.id === id)).find(Boolean), list = [chests.filter(fresh), spots.filter(fresh), again ? [again] : []].find((l) => l.length); if (!list) return null;
  const at = keepTarget(state, list, pos); return { x: at.x, z: at.z, text: chests.includes(at) ? `Rương chữ, còn ${chests.length}` : `Bong bóng chữ, còn ${spots.length}` };
}

/** Once a day, when a monster falls while the quest asks for jobs of the board and none is in hand: nothing counts yet. '' otherwise. (profile.toldHunt: the day) */
export function huntTip(profile, region, day) {
  const q = goalNow(profile, day).q; if (!q || profile.admin || !isHunt(q) || landOf(q) !== region || hunt(profile, region).active || profile.toldHunt === day) return '';
  profile.toldHunt = day; return 'Hạ quái lúc này chưa tính vào nhiệm vụ. Con nhận việc ở Bảng săn quái trước nhé!';
}
