// Quest journal (18/11: "daily quests, and main story quests to level up and unlock new maps"). Pure rules, no DOM.
// Main quests follow the story in order; each one is checked against the save, so quests already done in older saves
// count at once, and the reward is claimed in the journal. Daily quests: three picked for each day from a pool, with
// counters fed by game events (track); each pays when claimed, all three pay a bonus.
// (26/12, turn 163) goalNow: the quests of the land she stands in lead the goal card, then the way ahead, a quest left behind comes last. Maps 4-12 have
// daily jobs of their own (map: 4), each given only while it can be done that day; no job comes two days running, in any land.
import { dexCount } from './sea.js';
import { expNeed, questExp, DAILY_SHARE, capOfMap, MAX_LEVEL } from './progress.js';
import { gateWaiting } from './save.js';
import { OWN, finished as ownFinished, nowVi as ownNow } from './landquests.js';
import { LAND } from './regions/lands.js';
import { mapNo, openLands } from './world.js';
import { jobNow, hunt } from './rules.js';
import { hosts, gamesOf } from './hosts.js';
import { gameRow, starTotal, nextGift, nextJar } from './gamebook.js';
import { pageDue } from './serial.js';

const VILLAGE_ORDER = ['arrive', 'letter_find', 'letter_return', 'jars', 'jars_play', 'tom_bridge', 'bridge', 'gather', 'plan', 'open', 'done'];
const past = (p, step) => VILLAGE_ORDER.indexOf((p.quests && p.quests.village && p.quests.village.step) || 'arrive') > VILLAGE_ORDER.indexOf(step);
const gate = (p, n) => !!(p.gates && p.gates[n]);

/** id, English title, Vietnamese "what to do / where", check, reward, what it unlocks. */
export const MAIN = [
  { id: 'letter', en: "Tom's lost letter", vi: 'Tìm bức thư của Tom gần nhà trưởng làng, đọc rồi mang về cho Tom.', done: (p) => past(p, 'letter_return'), gold: 20, exp: 40 },
  { id: 'jars', en: "Ben's word jars", vi: 'Giúp Ben ở chợ đưa đúng hũ chữ cho khách.', done: (p) => past(p, 'jars_play'), gold: 25, exp: 60 },
  { id: 'bridge', en: 'Fix the South Bridge', vi: 'Gặp Sam ở cầu phía Nam, tìm dây thừng, khúc gỗ, rìu rồi sửa cầu.', done: (p) => !!p.flags.bridge_fixed, gold: 40, exp: 90 },
  { id: 'gate', en: 'The Word Keeper badge', vi: 'Báo tin cho Tom ở quảng trường: làng có màu trở lại, con nhận huy hiệu Người Giữ Chữ (hạng Tập sự). Cổng Rừng Ký Ức sẽ mở khi con lên cấp 10.', done: (p) => !!p.flags.forest_open, gold: 20, exp: 50 },
  // (24/11) the order of the world map: Starter Village (levels 1-5) -> Sunny Harbour (5-10) -> Memory Forest (10-20); every map has a hard level cap (core/progress.js)
  // (04/12) the reading job of maps 1-3 (core/letters.js): Sam has the letter; a child already past the map is not sent back for it
  { id: 'village_read', en: "A letter for Sam", vi: 'Nói chuyện với chú Sam (ở gần bến thuyền bên sông), chọn "Read the letter": con đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi (chưa hiểu từ nào thì bấm H).', done: (p) => !!((p.letters && p.letters.village) || p.flags.map2), gold: 30, exp: 80 },
  { id: 'boss1', en: 'The Slime King', vi: 'Lên cấp 4: làm nhiệm vụ, học bài hằng ngày với chú Sam, bắt bong bóng chữ, mở rương chữ (nhiều EXP nhất); thêm vào đó săn quái ở Đồng Hoang bên kia sông. Rồi tìm Vua Slime ở phía Bắc đồng và đánh bại nó.', done: (p) => !!p.flags.boss1, gold: 80, exp: 0 },
  { id: 'owl5', en: "The Owl's first review", vi: 'Lên cấp 5, cấp cao nhất của làng (nhiệm vụ hằng ngày, bài học, rương chữ, bong bóng chữ trả nhiều EXP hơn săn quái), rồi gặp Cú Mèo ở quảng trường, gần bác Tom, để ôn tập.', done: (p) => gate(p, 5), gold: 30, exp: 0 },
  { id: 'map2', en: 'Explorer rank', vi: 'Lên cấp 5, thắng Vua Slime và qua cổng ôn tập của Cú Mèo: lên hạng Thám hiểm, Biển cả (cấp 5–10) mở ra.', done: (p) => !!p.flags.map2, gold: 150, exp: 0, unlock: 'Map 2' },
  { id: 'harbor', en: 'Sail to Sunny Harbour', vi: 'Ra bến thuyền bên sông (gần chú Sam) rồi đi thuyền tới Cảng Mặt Trời.', done: (p) => !!p.flags.harbor_seen, gold: 100, exp: 200 },
  { id: 'shops', en: 'The three harbour shops', vi: 'Chơi đủ 3 trò ở cảng: Style Boutique (thời trang), Seaside Café (nấu ăn), Beauty Salon (làm đẹp).', done: (p) => ['style', 'cafe', 'salon'].every((k) => p.mini && p.mini.best && p.mini.best[k] !== undefined), gold: 120, exp: 300 },
  { id: 'dex', en: 'The Sea Dex', vi: 'Ở Cảng Mặt Trời: câu cá ở cầu tàu nhỏ (E ở cuối cầu) và đánh quái biển để ghi 8 sinh vật vào Album biển (phím G).', done: (p) => dexCount(p) >= 8, gold: 150, exp: 300 },
  { id: 'treasure', en: 'Treasure hunter', vi: 'Ở Cảng Mặt Trời: đi thuyền từ cầu tàu nhỏ tới Đảo Kho Báu, đọc bản đồ tiếng Anh (phím M) và đào được 1 kho báu.', done: (p) => !!(p.treasure && p.treasure.total >= 1), gold: 150, exp: 350 },
  { id: 'hunt3', en: 'Harbour hunter', vi: 'Hoàn thành 2 việc ở bảng săn quái cạnh quảng trường cảng (cua, sứa, cướp biển).', done: (p) => !!(p.hunt3 && p.hunt3.done >= 2), gold: 150, exp: 400 },
  { id: 'harbor_read', en: "Captain Mira's note", vi: 'Ở Cảng Mặt Trời, nói chuyện với chú Sam (cuối cầu tàu nhỏ, phía Nam cảng), chọn "Read the letter": con đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi.', done: (p) => !!((p.letters && p.letters.harbor) || p.flags.boss4), gold: 120, exp: 300 },
  { id: 'boss4', en: 'Compass piece 2: Captain Octopus', vi: 'Đạt cấp 9, ra mũi hải đăng phía Bắc cảng, đánh bại Thuyền trưởng Bạch Tuộc để lấy mảnh La Bàn của Biển cả.', done: (p) => !!p.flags.boss4, gold: 300, exp: 0 },
  { id: 'owl10', en: 'Ranger rank exam', vi: 'Lên cấp 10, về làng làm bài thi 10 câu của Cú Mèo (từ của Biển cả, đúng 8/10, đề mỗi lần khác): lên hạng Kiểm lâm, Rừng Ký Ức (cấp 10–20) mở ra.', done: (p) => gate(p, 10), gold: 200, exp: 0, unlock: 'Map 3' },
  { id: 'crystals', en: 'Echoes of the Forest', vi: 'Vào Rừng Ký Ức, theo lời Pip tìm 5 viên pha lê, trả lại ký ức cho cây cổ thụ: biết ai đang giữ mảnh La Bàn.', done: (p) => !!(p.quests && p.quests.forest && p.quests.forest.step === 'done'), gold: 60, exp: 150, share: 0.5 },
  { id: 'hunt2', en: 'Forest hunter', vi: 'Vào Rừng Ký Ức, hoàn thành 2 việc ở bảng săn quái cạnh đường vào rừng (đuổi dơi). Chưa đủ sức thì học bài với chú Sam trước nhé.', done: (p) => !!(p.hunt2 && p.hunt2.done >= 2), gold: 60, exp: 150, share: 0.4 },
  { id: 'forest_read', en: "Hazel's note", vi: 'Trong Rừng Ký Ức, nói chuyện với chú Sam (ở khu cắm trại, phía Đông Nam), chọn "Read the letter": con đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi.', done: (p) => !!((p.letters && p.letters.forest) || p.flags.boss2), gold: 60, exp: 150, share: 0.4 },
  { id: 'owl15', en: 'Halfway hero', vi: 'Lên cấp 15 và qua cổng ôn tập của Cú Mèo.', done: (p) => gate(p, 15), gold: 50, exp: 0 },
  { id: 'boss3', en: 'The Mushroom Queen', vi: 'Rừng Ký Ức: đạt cấp 17, tìm bãi trống phía Nam tàn tích trong Rừng Ký Ức và đánh bại Nữ hoàng Nấm.', done: (p) => !!p.flags.boss3, gold: 150, exp: 0 },
  { id: 'boss2', en: 'Compass piece: the Ancient Golem', vi: 'Đạt cấp 19, tới khoảng trống phía Đông Bắc Rừng Ký Ức và đánh bại Golem Cổ để lấy mảnh La Bàn của rừng.', done: (p) => !!p.flags.boss2, gold: 120, exp: 0 },
  { id: 'owl20', en: 'Pathfinder rank exam', vi: 'Lên cấp 20 (cấp cao nhất của Rừng), làm bài thi 10 câu của Cú Mèo ở làng (từ của Rừng, đúng 8/10, đề mỗi lần khác): lên hạng Dẫn đường, Sa mạc cát vàng (cấp 20–25) mở ra.', done: (p) => gate(p, 20), gold: 300, exp: 0, unlock: 'Map 4' },
  // (26/11) maps 4-7: for each land the keeper, two jobs from its board, its guard and the owl's exam at its top level
  ...[['desert', 'Golden Desert', 'Sa mạc cát vàng', 'Zara', 'hunt4', 'boss5', 'Sand Dragon', 'Rồng Cát ở Đền Mặt Trời', 25, 'Map 5'], ['mountain', 'Snowy Peaks', 'Núi tuyết', 'Bjorn', 'hunt5', 'boss6', 'Ice Dragon', 'Rồng Băng trên đỉnh núi', 30, 'Map 6'],
    ['ruins', 'Ancient Ruins', 'Di tích cổ', 'Professor Ada', 'hunt6', 'boss7', 'Stone Giant', 'Người Khổng Lồ Đá ở cửa hầm', 35, 'Map 7'], ['sky', 'Sky Kingdom', 'Vương quốc trên trời', 'Aria', 'hunt7', 'boss8', 'Sun Dragon', 'Rồng Mặt Trời ở đấu trường', 45, 'Map 8'],
    // (26/11, turn 63) maps 8-12
    ['fairy', 'Fairy Isle', 'Đảo thần tiên', 'Flora', 'hunt8', 'boss9', 'Thorn Queen', 'Nữ hoàng Gai ở Vườn Gai', 50, 'Map 9'], ['volcano', 'Volcano Valley', 'Thung lũng núi lửa', 'Brann', 'hunt9', 'boss10', 'Magma Titan', 'Người Khổng Lồ Dung Nham ở Cổng Lửa', 55, 'Map 10'],
    ['crystal', 'Crystal Cave', 'Hang tinh thể', 'Opal', 'hunt10', 'boss11', 'Crystal Dragon', 'Rồng Pha Lê ở Hốc Rồng', 60, 'Map 11'], ['city', 'Future City', 'Thành phố tương lai', 'Nova', 'hunt11', 'boss12', 'Iron Warden', 'Người Máy Canh Gác ở Trung tâm điều khiển', 65, 'Map 12'],
    ['dream', 'Dream Kingdom', 'Vương quốc mộng mơ', 'Luma', 'hunt12', 'boss13', 'Lord Hush', 'Chúa tể Im Lặng trước Lâu đài Ngôi Sao', 70, '']]
    .flatMap(([land, en, vi, keeper, hk, flag, boss, bossVi, top, unlock]) => [
      { id: `${land}_meet`, en: `Travel to the ${en}`, vi: `Đi theo đường qua cổng ở rìa bản đồ tới ${vi} và nói chuyện với ${keeper} ở thị trấn.`, done: (p) => !!(p.flags && p.flags['met_' + land]), gold: 100, exp: 300, share: 0.15 },
      { id: `${land}_hunt`, en: `${en} hunter`, vi: `Hoàn thành 2 việc ở bảng săn quái của ${vi}.`, done: (p) => !!(p[hk] && p[hk].done >= 2), gold: 150, exp: 300, share: 0.25 },
      // (01/12, review step 4.3) the land's reading job (core/letters.js); a child who already beat the land's guard is not sent back for it
      { id: `${land}_read`, en: `A letter for ${keeper}`, vi: `Nói chuyện với ${keeper}, chọn "Read the letter": đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi về nó (chưa hiểu từ nào thì bấm H).`, done: (p) => !!((p.letters && p.letters[land]) || p.flags[flag]), gold: 150, exp: 300, share: 0.25 },
      // (23/12, point 37 of docs/RA_SOAT_MAT_TRE_EM.md) the land's own story (core/landquests.js); its share comes out of the other four, so a land still pays 1.35 bars. `now`: the step she is at
      { id: `${land}_own`, en: OWN[land].en, vi: OWN[land].vi, now: (p) => ownNow(p, land), done: (p) => ownFinished(p, land) || !!(p.flags && p.flags[flag]), gold: 200, exp: 300, share: 0.35 },
      { id: `${land}_lesson`, en: `${keeper}'s lessons`, vi: `Học 3 buổi với ${keeper} (mỗi ngày một buổi: 5 từ và 1 trang ngữ pháp của Unit).`, done: (p) => !!(p.lessons && p.lessons[land] >= 3), gold: 150, exp: 300, share: 0.35 },
      { id: `${land}_boss`, en: `Compass piece: ${boss === 'Lord Hush' ? '' : 'the '}${boss}`, vi: `Đạt cấp ${top - 1} và đánh bại ${bossVi} để lấy mảnh La Bàn của ${vi}.`, done: (p) => !!p.flags[flag], gold: 400, exp: 0 },
      { id: `${land}_exam`, en: `The ${en} exam`, vi: `Lên cấp ${top} (cấp cao nhất của ${vi}) rồi làm bài thi 10 câu của Cú Mèo ở cạnh cổng.`, done: (p) => gate(p, top), gold: 400, exp: 0, unlock },
    ]),
];
export const mainState = (p) => p.mainClaimed || (p.mainClaimed = {});
/** The first main quest not yet finished (null when all are done). */
export const mainCurrent = (p) => MAIN.find((q) => !q.done(p)) || null;
const HARBOR_QUESTS = ['harbor', 'shops', 'dex', 'treasure', 'hunt3', 'harbor_read', 'boss4', 'owl10'], FOREST_QUESTS = ['crystals', 'hunt2', 'forest_read', 'owl15', 'boss3', 'boss2', 'owl20'];
/** The land a main quest is done in. */
export const landOf = (q) => lands.get(q.id) || findLand(q);
const lands = new Map(), findLand = (q) => { const m = /^(.+)_[a-z]+$/.exec(q.id); const land = m && LAND[m[1]] ? m[1] : HARBOR_QUESTS.includes(q.id) ? 'harbor' : FOREST_QUESTS.includes(q.id) ? 'forest' : 'village'; lands.set(q.id, land); return land; };
/** The level whose gate of the owl a quest passes; 0: no exam. */
export const examLevel = (q) => { const m = /^owl(\d+)$/.exec(q.id); return m ? Number(m[1]) : /_exam$/.test(q.id) && LAND[q.id.slice(0, -5)] ? capOfMap(q.id.slice(0, -5)) : 0; };
/** (23/12, turn 149) What the goal card, the arrow and the quest book show. The three lessons of a land come one a day: once today's is done the card
 *  must not say "learn" (there is nothing to learn until tomorrow), so it shows the next open quest.
 *  (26/12, turn 163) The first quest not done could be one left behind in the harbour (the Sea Dex): it stood on the card for ever and no quest of the land she plays in
 *  came. So: 0. an exam while the owl waits for her (the arrow leads to the owl before anything else, and no EXP counts until then), 1. the next open quest of the land she stands in, 2. of the furthest land that is open (the way ahead: "Travel to…"), 3. what is left behind.
 *  { q, wait: lessons done when today's lesson stood first and is over | 0, land: whose lesson that is | '' } */
export function goalNow(p, today) {
  const first = mainCurrent(p); if (!first) return { q: null, wait: 0, land: '' };
  const lv = !p.admin && gateWaiting(p), exam = lv && MAIN.find((x) => examLevel(x) === lv && !x.done(p)); if (exam) return { q: exam, wait: 0, land: '' };
  const lessonOf = (q) => (/^(.+)_lesson$/.exec(q.id) || [])[1], over = (q) => { const l = lessonOf(q); return !!l && (p.lessonDay || {})[l] === today; };
  const here = p.region === 'isle' ? 'harbor' : p.region || landOf(first), of = (land) => MAIN.filter((x) => landOf(x) === land && !x.done(p)), mine = of(here);
  const far = () => (p.admin ? here : [...openLands(p, here)].reduce((a, b) => (mapNo(b) > mapNo(a) ? b : a), here)), can = (list) => list.find((x) => !over(x));
  const q = can(mine) || can(of(far())) || can(MAIN.filter((x) => !x.done(p))); if (!q) return { q: first, wait: 0, land: '' };
  const l0 = mine[0], land = l0 && over(l0) ? lessonOf(l0) : ''; return { q, wait: land ? (p.lessons || {})[land] || 1 : 0, land };
}
/** (26/12, turn 164) Who gives the daily lesson of a land: its keeper, Sam on maps 1-3. */
export const teacherOf = (land) => { const q = MAIN.find((x) => x.id === land + '_lesson'); return q ? q.en.replace("'s lessons", '') : 'Sam'; };
/** (turn 164) Is a lesson of today still open for a child who has finished every quest? One a day, in whatever land she takes it (law (bd)). */
export const lessonLeft = (p, today) => !Object.values(p.lessonDay || {}).includes(today);
/** (turn 164) What the goal card says when every main quest is done; before that evening the card used to fall back to "Welcome to the Dream Kingdom!" and the arrow stopped.
 *  ctx: { lesson: the teacher of this land has today's lesson, left: words she has never answered, places: { name: () => [{ id, x, z, text }] } (goalplace.js afterPlaces) }.
 *  In this order: the lesson, a job of the board in her hands, a daily job (one that can be done in this land first), Mai's page, somebody who waits for her here, the next star
 *  gift, a quiet line. { kind, en, vi, place: a name of ctx.places | '' }. null while a quest is left, and for the admin: then goalNow leads. */
export function afterGoal(p, today, ctx) {
  if (!p || p.admin || mainCurrent(p)) return null; const at = (name) => !!name && !!ctx.places[name] && ctx.places[name]().length > 0, go = (kind, en, vi, place = '') => ({ kind, en, vi, place: at(place) ? place : '' });
  if (ctx.lesson && lessonLeft(p, today)) { const who = teacherOf(p.region); return go('lesson', `Today's lesson with ${who}`, `Con đã xong mọi nhiệm vụ chính! Hôm nay còn một bài học với ${who === 'Sam' ? 'chú Sam' : who}.${ctx.left ? ` Con còn ${ctx.left} từ chưa trả lời lần nào.` : ''}`, 'teacher'); }
  if (hunt(p, p.region).active) return go('hunt', 'Finish your job from the board.', 'Con đang nhận một việc ở bảng săn quái: làm cho xong nhé.', 'hunt');
  const d = dailyOf(p, today), jobs = d.ids.map((id) => DAILY.find((q) => q.id === id)).filter((q) => (d.prog[q.id] || 0) < q.need), job = jobs.find((q) => at(PLACE_OF[q.id])) || jobs[0];
  if (job) return go('daily', `Today: ${job.en}`, `Việc hôm nay (${d.prog[job.id] || 0}/${job.need}): ${job.vi}`, PLACE_OF[job.id]);
  if (p.buddy && p.buddy.met && p.buddy.met.mai && pageDue(p, today) >= 0) return go('mai', "Mai's new story page", 'Hôm nay Mai có một trang truyện mới: tìm Mai ở gần cổng vùng này để nghe nhé.', 'mai');
  if (at('mark')) return go('mark', 'Somebody here is waiting for you.', 'Có người ở đây đang đợi con: đi theo mũi tên nhé.', 'mark');
  const total = starTotal(p), g = nextGift(total) || nextJar(total);
  if (g) return go('star', g.left === 1 ? 'One more star!' : `${g.left} more stars!`, `Con còn thiếu ${g.left} ngôi sao để ${g.jar ? 'lọ sao ở nhà đầy thêm' : `có quà cho nhà mình: ${g.vi}`}. ${at('gift') ? 'Chơi với chủ trò ở đây (dấu ♪) để thêm sao nhé.' : 'Trò ở vùng này đủ sao rồi: xem trò khác ở sổ nhiệm vụ, trang Trò chơi.'}`, 'gift');
  return go('rest', 'You finished everything today!', 'Hôm nay con xong hết việc rồi. Mai lại có việc mới nhé!');
}
/** Where a daily job is done: a name of goalplace.js afterPlaces. The jobs of the harbour (sea_…) are never drawn once every quest is done; a hidden star has no arrow, finding it is the game. */
const PLACE_OF = { kill: 'ground', bubble: 'bubble', chest: 'chest', mini: 'host', right: 'answer', right12: 'answer', song: 'song', shop: 'shop', land_read: 'reading', land_clean: 'chest', land_gram: 'host', land_shop: 'merchant', land_star: 'star' };
/** Quests of a land the child has reached that need no other quest first (only a level or a day): the book must not call them locked. */
export const anyTime = (p, q) => {
  const f = p.flags || {}, m = /^(.+)_(hunt|read|own|lesson|boss|exam)$/.exec(q.id); if (m && f['met_' + m[1]]) return true;
  return (HARBOR_QUESTS.includes(q.id) && !!f.harbor_seen) || (q.id === 'crystals' ? !!f.forest_open && gate(p, 10) : FOREST_QUESTS.includes(q.id) && !!(p.quests && p.quests.forest && p.quests.forest.step === 'done'));
};
/** (25/12, turn 158) The quest book in the order a child needs it: { now: the quest of today (as the goal card says) | null, wait: lessons done when today's lesson is over, claim: finished, the
 *  reward still waits, next: the three quests after it, later: all the others that are not done, done: finished and paid }. Every main quest is in exactly one of them.
 *  (26/12, turn 163) left: not done in the lands before the one of `now`; she can go back for them any day. land: whose lesson `wait` speaks of. */
export function questBook(p, today) {
  const { q: now, wait, land } = goalNow(p, today), paid = mainState(p), claim = mainToClaim(p), done = MAIN.filter((q) => q.done(p) && paid[q.id]), rest = MAIN.filter((q) => !q.done(p) && q !== now);
  const behind = (q) => !!now && mapNo(landOf(q)) < mapNo(landOf(now)), left = rest.filter(behind), on = rest.filter((q) => !behind(q)); return { now, wait, land, claim, next: on.slice(0, 3), left, later: on.slice(3), done };
}
/** Main quests that are finished but not claimed yet. */
export const mainToClaim = (p) => MAIN.filter((q) => q.done(p) && !mainState(p)[q.id]);
export function claimMain(p, id) { const q = MAIN.find((x) => x.id === id); if (!q || !q.done(p) || mainState(p)[id]) return null; mainState(p)[id] = true; return { gold: q.gold, exp: questExp(p.stats.level, q) }; }      // (25/11) reward written in old units, scaled to the bar of the hero's level; (12/12) or a `share` of the bar (the forest and the lands)

/** Daily pool: event name, how many, text. (25/12, turn 155) One mini game is enough for a day: a visit now lasts 5 to 9 minutes (it was two when a
 *  game lasted a minute or two). An old save with 1 of 2 done can simply claim the job. */
export const DAILY = [
  { id: 'kill', ev: 'kill', need: 5, en: 'Defeat 5 monsters', vi: 'Hạ 5 con quái (ở vùng nào cũng được).' },
  { id: 'bubble', ev: 'bubble', need: 3, en: 'Learn 3 words from word bubbles', vi: 'Chạm 3 bong bóng chữ "Abc" dọc đường.' },
  { id: 'chest', ev: 'chest', need: 2, en: 'Open 2 word chests', vi: 'Mở 2 rương khóa chữ.' },
  { id: 'mini', ev: 'mini', need: 1, en: 'Play a mini game', vi: 'Chơi xong 1 trò chơi với một chủ trò (dấu ♪ trên bản đồ nhỏ, vùng nào cũng có).' },
  { id: 'right', ev: 'right', need: 5, en: 'Answer 5 English questions right', vi: 'Trả lời đúng 5 câu tiếng Anh (Cú Mèo, khiên boss, hũ chữ, rương…).' },
  // (26/12, turn 163) the nine answers of the daily lesson alone finished 'right': wherever the lesson is given the job asks for more than the lesson has. 'right' stays for the days before the first lesson and for a day already drawn
  { id: 'right12', ev: 'right', need: 12, en: 'Answer 12 English questions right', vi: 'Trả lời đúng 12 câu tiếng Anh (bài học, câu hỏi trước trò chơi, rương, Cú Mèo, khiên trùm…).' },
  { id: 'star', ev: 'star', need: 1, en: 'Find a hidden star', vi: 'Ở Làng Khởi Đầu: tìm một ngôi sao vàng còn giấu.' },
  { id: 'song', ev: 'song', need: 1, en: 'Sing a song with Anna', vi: 'Ở Làng Khởi Đầu: vào nhà Anna, nghe trọn một bài hát.' },
  { id: 'shop', ev: 'shopquest', need: 1, en: "Do a shopkeeper's word quest", vi: 'Ở Làng Khởi Đầu: vào Village Shop, bấm 📜 Word quest của Bram hoặc Rose.' },
  // Sunny Harbour (Map 2): once Map 2 is open each day has one of these (map: 2) and two of the others (19/11)
  { id: 'sea_kill', map: 2, ev: 'sea_kill', need: 5, en: 'Defeat 5 sea monsters', vi: 'Hạ 5 con quái biển (cua, sứa, cướp biển) ở Cảng Mặt Trời.' },
  { id: 'sea_chest', map: 2, ev: 'sea_chest', need: 2, en: 'Open 2 harbour chests', vi: 'Mở 2 rương khóa chữ ở Cảng Mặt Trời.' },
  { id: 'sea_bubble', map: 2, ev: 'sea_bubble', need: 3, en: 'Learn 3 words from harbour bubbles', vi: 'Chạm 3 bong bóng chữ "Abc" ở cảng (bãi biển, cầu tàu, đường ra hải đăng).' },
  { id: 'sea_fish', map: 2, ev: 'sea_fish', need: 3, en: 'Catch 3 sea creatures', vi: 'Câu được 3 con (cá, tôm, mực…) ở cuối cầu tàu nhỏ.' },
  { id: 'sea_treasure', map: 2, ev: 'treasure', need: 1, en: 'Find a treasure on Treasure Isle', vi: 'Ra Đảo Kho Báu, đọc bản đồ tiếng Anh và đào một kho báu.' },
  { id: 'sea_job', map: 2, ev: 'sea_job', need: 1, en: 'Finish a job on the harbour board', vi: 'Nhận và hoàn thành một việc ở bảng săn quái cạnh quảng trường cảng.' },
  { id: 'sea_games', map: 2, ev: 'sea_game', need: 1, en: 'Play a harbour shop game', vi: 'Chơi xong 1 trò ở Style Boutique, Seaside Café hoặc Beauty Salon.' },
  // (26/12, turn 163) Maps 4-12: each day has one of these (map: 4) and two of the others. Only jobs she can try again the same day; can(p, land, day): can it be done today at all? wide: also for the forest, and the harbour after its exam, which had five jobs for three places
  { id: 'land_read', map: 4, ev: 'read_job', need: 1, en: 'Finish a reading job on the board', vi: 'Làm xong việc ở bảng săn quái của vùng này: bảng không ghi tên con quái, con đọc lời tả tiếng Anh rồi đi tìm.', can: (p, land) => !!(jobNow(p, land) || {}).type },
  { id: 'land_clean', map: 4, wide: true, ev: 'chest_clean', need: 1, en: 'Open a word chest with no mistakes', vi: 'Mở 1 rương khóa chữ mà không sai lần nào. Rương này sai thì con thử rương khác.' },
  { id: 'land_gram', map: 4, wide: true, ev: 'gram', need: 4, en: 'Get 4 grammar sentences right', vi: 'Làm đúng 4 câu ngữ pháp (bài học hôm nay có 3 câu, câu hỏi trước mỗi trò chơi có 1 câu).' },
  { id: 'land_shop', map: 4, ev: 'shop_words', need: 1, en: "Do the merchant's word quest", vi: 'Vào cửa hàng ở thị trấn của vùng này, bấm 📜 Word quest và trả lời 3 câu.', can: (p, land, day) => (p.shopQuest || {})[land] !== day },
  { id: 'land_star', map: 4, wide: true, ev: 'star_new', need: 1, en: 'Win a new star in a game', vi: 'Chơi một trò có màn và được thêm 1 ngôi sao mới (chưa được thì con chơi lại màn đó).', can: (p, land) => hosts().some((h) => h.region === land && !h.guest && gamesOf(h).some((id) => id !== 'pyramid' && gameRow(p, id).open > 0)) },
];
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const VILLAGE_ONLY = ['star', 'song', 'shop'];
/** Today's three quests for this profile (same three all day); stars drop out once all twelve are found. (26/12, turn 163) What she had yesterday goes to the end of the list: with these pools no job comes two days running. */
export function dailyOf(p, day) {
  if (p.daily && p.daily.day === day && Array.isArray(p.daily.ids) && p.daily.ids.every((id) => DAILY.some((q) => q.id === id))) return p.daily;
  const away = !!p.region && p.region !== 'village';      // no job that can only be done in the village (the stars, Anna's songs, the shops of Bram and Rose) for a child who is anywhere else; (26/12) the harbour, its isle and the forest too: Anna and Bram are not there
  const f = p.flags || {}, lesson = away || !!f.bridge_fixed || !!f.map2, land = LAND[p.region] ? p.region : '', last = (p.daily && Array.isArray(p.daily.ids) && p.daily.ids) || [];      // lesson: Sam teaches in the village once the bridge is mended
  const sea = !land && !!f.map2 && !(p.gates && p.gates[10]), can = (q) => !q.can || q.can(p, land || p.region, day), more = away && !land && !sea;
  const pool = DAILY.filter((q) => (!q.map || (more && q.wide && can(q))) && q.id !== (lesson ? 'right' : 'right12') && !(away && VILLAGE_ONLY.includes(q.id)) && (q.id !== 'star' || !(p.mini && p.mini.stars && p.mini.stars.length >= 12)));
  const pick = (list, n, salt) => [...list].sort((a, b) => last.includes(a.id) - last.includes(b.id) || hash(a.id + day + p.id + salt) - hash(b.id + day + p.id + salt)).slice(0, n).map((q) => q.id);
  // Map 2 open: one harbour quest a day, (23/12, turn 149) but only while the harbour is her land: after the level-10 exam she lives further on, and there is no fast travel
  const ids = land ? [...pick(DAILY.filter((q) => q.map === 4 && can(q)), 1, 'land'), ...pick(pool, 2, '')] : sea ? [...pick(DAILY.filter((q) => q.map === 2), 1, 'sea'), ...pick(pool, 2, '')] : pick(pool, 3, '');
  return (p.daily = { day, ids, prog: {}, claimed: {}, bonus: false });
}
/** Counts an event for today's quests; returns the quests it just finished. */
export function track(p, day, ev, n = 1) {
  const d = dailyOf(p, day), out = [];
  for (const id of d.ids) { const q = DAILY.find((x) => x.id === id); if (q.ev !== ev) continue; const was = d.prog[id] || 0; if (was >= q.need) continue; d.prog[id] = Math.min(q.need, was + n); if (d.prog[id] >= q.need) out.push(q); }
  return out;
}
export const dailyReward = (p) => ({ gold: 20 + p.stats.level * 2, exp: Math.round(expNeed(p.stats.level) * DAILY_SHARE) });      // (26/11) 3% of the bar for each of the three daily jobs (they are learning jobs; 1% was nothing)
/** (26/12, turn 164) The first line of the daily page. At the top level of her best land no EXP is paid, so none is promised; below level 70 the gold of a reward shrinks there too
 *  (save.js capGold), so no number stands there. */
export function dailyNote(p, capped) {
  const r = dailyReward(p); if (capped && p.stats.level < MAX_LEVEL) return 'Mỗi ngày 3 việc mới. Việc nào cũng có thưởng vàng, xong cả 3 được thưởng thêm. Sang vùng mới thì thưởng nhiều hơn.';
  return `Mỗi ngày 3 việc mới. Mỗi việc thưởng ${r.gold} vàng${capped ? '' : `, ${r.exp} EXP`}; xong cả 3 được thêm 30 vàng.`;
}
export function claimDaily(p, day, id) {
  const d = dailyOf(p, day), q = DAILY.find((x) => x.id === id);
  if (!q || !d.ids.includes(id) || d.claimed[id] || (d.prog[id] || 0) < q.need) return null;
  d.claimed[id] = true; const r = dailyReward(p);
  if (!d.bonus && d.ids.every((x) => d.claimed[x])) { d.bonus = true; r.gold += 30; r.bonusAll = true; }
  return r;
}
export const dailyDone = (p, day) => { const d = dailyOf(p, day); return d.ids.filter((id) => (d.prog[id] || 0) >= DAILY.find((q) => q.id === id).need).length; };
