// How the hero grows, in one place (24/11, the child's rules): pure numbers, no three.js, tested in node.
//   1. The top level comes from the skills: a hero learns ONE element, seven lines (3 passives, 3 spells, 1 ultimate) of ten ranks
//      each, one skill point per level, so FULL_POINTS = 70 points = level 70. (All four elements together would be 280 points; the
//      child picks one and changing it gives the points back, so 70 is the number to reach.)
//   2. Every map has a hard level cap (the top of its range on the world map picture). Above it, nothing in that map pays any EXP:
//      grinding is pointless, the hero has to move on. EXP comes only from quests and from monsters.
//   3. A monster's strength, EXP and gold follow its level; so do the weapon and armour made for that level. The hero with the gear
//      of the level beats a monster of the level in a handful of hits; a hero in gear two tiers old needs about twice as many.
import { TREE, MAX_RANK } from './skills.js';
import { mapById } from './world.js';

// ---------------------------------------------------------------- the top level, from the skills
export const LINES_PER_ELEMENT = TREE.fire.length;                     // 7: three passives, the melee, single and area spells, the ultimate
export const POINTS_PER_ELEMENT = TREE.fire.length * MAX_RANK;         // every rank of one element
export const POINTS_ALL_ELEMENTS = Object.values(TREE).reduce((a, list) => a + list.length * MAX_RANK, 0);
/** One skill point per level (skills.js `earned`), so the full tree of one element is reached at this level. */
export const FULL_POINTS = POINTS_PER_ELEMENT;
export const MAX_LEVEL = FULL_POINTS;
/** The highest level any skill asks for (a spell with `needLevel`); the cap must be above it. */
export const HIGHEST_SKILL_LEVEL = Math.max(...Object.values(TREE).flat().map((n) => n.needLevel || 1));

// ---------------------------------------------------------------- EXP curve (it moved here from save.js, which re-exports it)
// (25/11, "mỗi cấp cần số quái khác nhau; map 1 chơi khám phá cả tuần, 2-3 giờ mỗi ngày") The bar of a level is built from HOW MANY monsters
// of that level fill it, so the numbers can be read and tuned: bar(L) = EXP of one monster of level L × kills needed at level L.
// Kills needed to go from level L to L+1 by hunting monsters of level L: a table for the first map, a gentle climb after it.
// (26/11, after the full review) [60, 180, 380, 640] made the first map 1.260 monsters with half of them on one ground of four, and the
// later maps 650-880 a level (10 h and 27 h of nothing but hitting). Now the count is lower and LEARNING fills the bar as well (LEARN below):
// about 580 monsters for map 1, ~1.500 for map 2, ~3.900 for map 3 if the child learned nothing; a child who reads needs clearly fewer.
// (12/12, the parent after playing: "lên cấp bằng săn quái phải đánh lượng quái nhiều quá, không khuyến khích trẻ; quái chết nhanh quá; bỏ chữ rơi")
// Every monster is now a longer fight (hitsToKill below) and a level asks about 40 % of the monsters it asked: 25-115 on the first map,
// up to KILLS_CAP in the forest, LAND_KILLS a level in the nine lands (it was 40-260 / 360 / 260). The word a monster used to leave is gone.
// (12/12, later the same day: the parent read the first change the wrong way round) "Muốn các cháu học tập qua làm nhiệm vụ để kiếm EXP lên
// cấp chứ không phải đánh quái lên cấp là chính: tăng lượng quái phải giết, giảm EXP của quái hơn nữa." So a monster fills a much
// smaller part of the bar (60-320 kills a level on the first map, up to KILLS_CAP in the forest, LAND_KILLS in the lands: about 3.6
// times the morning's numbers and 1.5 times those before 12/12), while quests and learning fill most of it (QUEST_SHARE, `share` of a
// quest, LEARN and the daily jobs below). An hour of hunting is about a fifth of a level in the lands; a day's learning about four fifths.
export const KILLS_TABLE = [60, 130, 220, 320];      // levels 1-4: kills needed if the hero took nothing from quests or learning
// (02/12, the parent's decision after the review of 30/11: "giảm số quái mỗi vùng 4-12, bù bằng EXP từ việc học") From level LAND_FROM on
// (the nine lands of maps 4-12) a level asks LAND_KILLS monsters instead of 360 if the child learned nothing; with the word a monster
// leaves every 4-5 (WORD_GAPS) paying two monsters (WORD_PAY), a child who answers needs about 180 a level: some 900 a land of five levels
// (it was 1.800), and clearly fewer with the daily lesson, the letter and the reading jobs of the board.
export const LAND_FROM = 20, LAND_KILLS = 400;      // (12/12) was 260, 110 for a few hours
export const killsPerLevel = (level) => (level >= LAND_FROM ? LAND_KILLS : level <= KILLS_TABLE.length ? KILLS_TABLE[level - 1] : Math.min(KILLS_CAP, KILLS_TABLE[KILLS_TABLE.length - 1] + 14 * (level - KILLS_TABLE.length)));
/** The count stops growing here (levels 13-19, the forest); the lands after it ask LAND_KILLS. */
export const KILLS_CAP = 460;      // (12/12) was 360, 150 for a few hours
/** EXP of one normal monster of a level: a stronger monster pays clearly more, so fighting a level above you is worth the risk. */
export const mobExp = (level) => 6 + 4 * level;
export const expNeed = (level) => mobExp(level) * killsPerLevel(level);
export const expTo = (level) => { let t = 0; for (let l = 1; l < level; l++) t += expNeed(l); return t; };
/** The bar before 25/11 (180 + 90 per level): quest rewards in the code were written against it, so they are scaled by `scaleExp`. */
const oldNeed = (level) => 180 + (level - 1) * 90;
/** (25/11 "giảm thưởng EXP của nhiệm vụ": 0.25) (12/12 "học tập qua làm nhiệm vụ để kiếm EXP lên cấp": 1) Quests pay the whole share of
 *  the bar they were written for: on the first maps a main quest is a fifth to a half of a level. */
export const QUEST_SHARE = 1;
/** A reward written in the old units (quests, story, daily jobs) as a share of the bar of the hero's level now (QUEST_SHARE of the old share). */
export const scaleExp = (level, base) => Math.max(1, Math.round(base * expNeed(level) / oldNeed(level) * QUEST_SHARE));
/** EXP of a main quest for a hero of a level: `share` of the bar when the quest names one (the lands: the old numbers shrank to a fiftieth
 *  of a level up there), else its old-unit `exp` scaled. */
export const questExp = (level, q) => (q.share ? Math.max(1, Math.round(expNeed(level) * q.share)) : q.exp ? scaleExp(level, q.exp) : 0);
/** Each of the three daily jobs: this share of the bar (26/11: 3 %; 12/12: 5 %). */
export const DAILY_SHARE = 0.05;
/** A job of a hunting board pays its monsters' EXP times this (12/12: was 1.3, when a level was a third of the monsters). */
export const HUNT_PAY = 4;

// ---------------------------------------------------------------- learning pays too (26/11, "tỉ lệ học phải đạt 30%")
// Until now only monsters and quests filled the bar, so the fastest way to grow was to stop reading. Now every act of LEARNING pays a
// share of the bar of the hero's level; each has its own natural limit a day (ten bubbles and five chests a map, one bonus a game),
// so a week of play still takes a week, but the child who reads grows faster than the child who only hits.
export const LEARN = { bubbleNew: 0.018, bubbleOld: 0.009, chest: 0.03, gate: 0.03, lesson: 0.024 };      // (12/12) half as much again; lesson: each right answer of the daily lesson. (13/12, turn 115) the lesson has NINE answers now (five words, one word typed, two grammar sentences, one sentence put in order): 0.024 each keeps a whole lesson at about 21 % of a level
export const LESSON_ANSWERS = 9;
export const learnExp = (level, share) => Math.max(1, Math.round(expNeed(level) * share));
/** (12/12, the parent's decision: "bỏ chức năng đánh quái thì học từ hay kiểm tra từ, rất mất tập trung chơi") Monsters leave NO word
 *  behind any more: the hunting grounds are for hunting (gold, EXP, gear). The numbers stay for core/drops.js, which nothing calls now. */
export const WORD_DROPS = false, WORD_GAPS = [4, 5], WORD_PAY = 2, WORD_EVERY = 4.5;
/** Ben's word jars (26/11, the parent's rule: "cho EXP vừa, càng lên cấp càng giảm"): a share of the bar that shrinks with the level,
 *  0.6% at level 1, 0.3% at 2, 0.15% at 4 … so the jars help a beginner and never replace the road ahead. */
export const jarExp = (level) => Math.max(1, Math.round(expNeed(level) * 0.006 / Math.max(1, level)));

// ---------------------------------------------------------------- the level cap of every map
/** The map a region belongs to (the treasure isle is part of Map 2). */
export const MAP_OF_REGION = { village: 'village', harbor: 'harbor', isle: 'harbor', forest: 'forest' };
/** The hard cap of a map: the top of its level range. */
export const capOfMap = (id) => { const m = mapById(id); return m ? m.lv[1] : MAX_LEVEL; };
export const capOfRegion = (region) => capOfMap(MAP_OF_REGION[region] || region || 'village');
/** The cap that applies to this hero now: the map they are in (the admin has none). */
export const levelCap = (profile) => (profile && profile.admin ? MAX_LEVEL : Math.min(MAX_LEVEL, capOfRegion(profile && profile.region)));
/** The lowest level a map is meant for (the bottom of its range). */
export const floorOfMap = (id) => { const m = mapById(id); return m ? m.lv[0] : 1; };

// ---------------------------------------------------------------- what the gear of a level gives
/** The hero's plain attack at a level before gear and skills (rules.playerAtk). */
export const baseAtk = (level) => 10 + (level - 1) * 2;
/** The weapon made for a level adds 80% of the base attack. */
export const weaponAtk = (level) => Math.round(baseAtk(level) * 0.8);
/** Armour made for a level: defence and extra health. */
export const armorDef = (level) => Math.round(level * 0.45);
export const armorHp = (level) => Math.round(level * 6);
/** The hero's attack and health in the gear of the level. */
export const heroAtkAt = (level) => baseAtk(level) + weaponAtk(level);
export const heroHpAt = (level) => 100 + (level - 1) * 12 + armorHp(level);

// ---------------------------------------------------------------- monsters of a level
/** role: normal | ranged (spits magic, a bit weaker) | elite (a hard fight, pays well). */
export const ROLES = {
  normal: { hp: 1, atk: 1, exp: 1, gold: 1 },
  ranged: { hp: 0.85, atk: 0.9, exp: 1.05, gold: 1.1 },
  elite: { hp: 2.2, atk: 1.3, exp: 2.5, gold: 2.2 },
};
/** Hits of a hero in the gear of the level needed to kill a normal monster of that level (3.25 at level 1, 10 at the top). */
/** Bites of a normal monster of a level that take a hero in the gear of that level from full to nothing (25/11: was 14). */
export const MOB_BITES = 13;      // (12/12) was 10: a fight lasts longer now, each bite takes a little less
/** Share of the hero's base attack without a weapon (25/11 "đánh tay không cũng giết quái dễ"). */
export const UNARMED = 0.6;
export const hitsToKill = (level) => Math.min(16, 5 + level * 0.4);      // (12/12 "dame hơi mạnh so với máu quái nên quái chết nhanh") was 3 + 0.25·level, max 10
export const mobGold = (level) => Math.round(3.4 + level * 1.5);      // (12/12) was 2 + 0.9·level: fewer monsters an hour, each pays more, so an hour of hunting buys what it bought
export function mobStats(level, role = 'normal') {
  const r = ROLES[role] || ROLES.normal;
  return {
    hp: Math.round(heroAtkAt(level) * hitsToKill(level) * r.hp),
    atk: Math.max(4, Math.round(heroHpAt(level) / MOB_BITES * r.atk)),
    exp: Math.max(1, Math.round(mobExp(level) * r.exp)),
    gold: Math.max(1, Math.round(mobGold(level) * r.gold)),
  };
}
/** A boss of a level: a long fight, a big first reward. */
export function bossStats(level) {
  return { hp: Math.round(heroAtkAt(level) * (hitsToKill(level) + 4) * 3.2), atk: Math.round(heroHpAt(level) / 8),      // (25/11) was / 11
           exp: Math.round(expNeed(level) * 0.15), gold: Math.round(mobGold(level) * 14) };
}
/** Share of a monster's EXP the hero gets: full when the monster is at or above the hero's level, 20% less for every level the hero
 *  is above it (never below 15%), and none at all when the map's cap is reached (grinding the same ground pays nothing). */
export function expFactor(heroLevel, monsterLevel) {
  const d = heroLevel - monsterLevel;
  if (d < -OVER) return mobExp(heroLevel + OVER) / mobExp(monsterLevel);      // (26/11) a monster far above the hero pays like one OVER levels above: no jumping to the last ground at level 1
  return d <= 0 ? 1 : Math.max(0.15, 1 - 0.2 * d);
}
export const OVER = 2;

// ---------------------------------------------------------------- weapons and armour by level
/** The tiers of gear, one set per map step: the weapon of a tier needs this level and adds `weaponAtk(level)`; the price is 9 kills' gold. */
export const GEAR_LEVELS = [1, 3, 5, 7, 10, 13, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60];
export const tierGearLevel = (level) => GEAR_LEVELS.filter((l) => l <= level).pop() || 1;
export const weaponCost = (level) => Math.max(40, Math.round(mobGold(level) * 9 / 5) * 5);      // (12/12) 9 and 11 kills' gold (15 and 19 before the monsters paid more): the same price in gold
export const armorCost = (level) => Math.max(45, Math.round(mobGold(level) * 11 / 5) * 5);

// ---------------------------------------------------------------- mini games: a fee to play, no pay afterwards
/** Gold to enter a mini game (the child answers questions too). It grows with the level like the gold of the monsters. */
export const GAME_FEE_K = { candy: 1, blocks: 1, sling: 1, race: 1.5, style: 1.5, cafe: 1.5, salon: 1.5, fishing: 0.8, apples: 0.8, lantern_fair: 1.5 };
export const gameFee = (game, level) => Math.max(5, Math.round((8 + 2 * level) * (GAME_FEE_K[game] || 1) / 5) * 5);

// ---------------------------------------------------------------- at the top level of a map: gold fades away too (24/11)
/** At the cap a monster or a quest gives no EXP and only half its gold, and the gold fades by a little with every reward until it is none
 *  at all, so the child goes on to the next map. `n` = how many rewards were already taken at this cap. */
export const CAP_GOLD = { start: 0.5, steps: 30 };
export const capGoldFactor = (n) => CAP_GOLD.start * Math.max(0, 1 - n / CAP_GOLD.steps);
