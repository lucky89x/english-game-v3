// Combat and reward numbers in one place (no three.js, tested in node).
import { rankAtk, buddyAtk } from './saga.js';
import { UNARMED, HUNT_PAY } from './progress.js';
import { powers, resisted, mpOf, restoreMp, FEEDS } from './skills.js';
import { mobStats, bossStats, weaponAtk, weaponCost, armorDef, armorHp, armorCost, mobGold } from './progress.js';
import { spawnsOf } from './zones.js';
// (20/11) el: the monster's element (core/skills.js): it decides which spells hurt it most and which resistance its hits meet
// (24/11) Every monster has ONE level and lives in ONE hunting ground (core/zones.js); hp, atk, exp and gold follow the level by the
// formulas of core/progress.js (`mobStats`), so a monster of level N is a fair fight for a hero of level N in the gear made for N.
// role: normal | ranged (spits magic) | elite (a hard fight that pays well). Village 1-5, Sunny Harbour 5-10, Memory Forest 10-20.
const mob = (level, role, o) => ({ level, role, ...mobStats(level, role), ...(role === 'ranged' ? { ranged: true } : role === 'elite' ? { elite: true } : {}), ...o });
export const MONSTERS = {
  // Starter Village (levels 1-5): one ground for each kind, from the gate of the meadow out to the golem fields
  bunny: mob(1, 'normal', { el: 'ice', name: 'Snap Flower', speed: 2.6, color: 0xbfe8ff, size: 1.0, model: 'bunny', fit: 0.7 }),
  slime: mob(2, 'normal', { el: 'wind', name: 'Water Slime', speed: 2.0, color: 0x7fd86a, size: 1.0 }),
  goblin: mob(3, 'ranged', { el: 'ice', name: 'Shadow Wolf', speed: 2.4, color: 0x4f9ad0, size: 1.0, model: 'goblin', fit: 0.8 }),
  red: mob(4, 'normal', { el: 'fire', name: 'Red Slime', speed: 2.5, color: 0xff7a6a, size: 1.25 }),
  imp: mob(5, 'ranged', { el: 'fire', name: 'Magma Crystal', speed: 2.7, color: 0xd8402e, size: 1.0, model: 'imp', fit: 0.7 }),
  golem: mob(5, 'elite', { el: 'thunder', name: 'Lava Golem', speed: 1.6, color: 0xa49aa6, size: 1.7 }),
  // Sunny Harbour (levels 5-10): the Blender models in assets/models/harbor_mob_*; `fit` scales the model, `model` names it
  crab: mob(5, 'normal', { el: 'ice', name: 'Beach Crab', speed: 2.3, color: 0xe2483e, size: 1.0, model: 'crab', fit: 1.0 }),
  jelly: mob(6, 'ranged', { el: 'thunder', name: 'Glow Jellyfish', speed: 1.9, color: 0xb48ae8, size: 1.0, fly: true, model: 'jelly', fit: 1.2 }),
  gull: mob(8, 'ranged', { el: 'wind', name: 'Storm Gull', speed: 3.0, color: 0xc8d4e0, size: 1.0, fly: true, hover: 0.05, model: 'gull', fit: 1.2 }),
  pirate: mob(9, 'elite', { el: 'fire', name: 'Little Pirate', ranged: true, speed: 2.4, color: 0x2f4f8a, size: 1.2, model: 'pirate', fit: 1.15 }),
  // Memory Forest (levels 10-20); hover: the dark bat stands on the ground in its file, the wisp and the gull float on their own
  bat: mob(10, 'ranged', { el: 'wind', name: 'Shadow Bat', speed: 3.2, color: 0x6a4a9a, size: 1.0, fly: true, hover: 1.1 }),
  wisp: mob(12, 'ranged', { el: 'thunder', name: 'Storm Wisp', speed: 2.8, color: 0xffe14a, size: 1.0, fly: true, hover: 0.05, model: 'wisp', fit: 1.3 }),
  fox: mob(14, 'normal', { el: 'fire', name: 'Ember Fox', speed: 3.0, color: 0xff8a3a, size: 1.0, model: 'fox', fit: 1.0 }),
  shroom: mob(16, 'elite', { el: 'ice', name: 'Giant Mushroom', ranged: true, speed: 1.8, color: 0xe2483e, size: 1.3 }),
  orc: mob(18, 'elite', { el: 'wind', name: 'Elder Treant', speed: 2.1, color: 0x6fae3a, size: 1.15, model: 'orc', fit: 1.0 }),
  // (26/11) maps 4-7 (core/regions/lands.js): Blender monsters with their own clips; `model` is the key of LAND_FILES in main.js
  // Golden Desert, levels 20-24
  spark: mob(20, 'normal', { el: 'fire', name: 'Spark Cactus', speed: 2.4, color: 0x8fc24a, size: 1.0, model: 'spark', fit: 1.0 }),
  scorpion: mob(21, 'normal', { el: 'fire', name: 'Sand Scorpion', speed: 2.8, color: 0xd9a04a, size: 1.0, model: 'scorpion', fit: 0.9 }),
  tcactus: mob(22, 'ranged', { el: 'thunder', name: 'Thunder Cactus', speed: 2.2, color: 0x9ad04a, size: 1.0, model: 'tcactus', fit: 1.2 }),
  djinn: mob(23, 'ranged', { el: 'wind', name: 'Dust Djinn', speed: 2.8, color: 0xd8b070, size: 1.0, fly: true, hover: 0.05, model: 'djinn', fit: 1.0 }),
  dino: mob(24, 'elite', { el: 'fire', name: 'Fire Dino', speed: 3.0, color: 0xe2603a, size: 1.2, model: 'dino', fit: 1.1 }),
  // Snowy Peaks, levels 25-29
  icebunny: mob(25, 'normal', { el: 'ice', name: 'Snow Bunny', speed: 3.0, color: 0xdff2ff, size: 1.0, model: 'icebunny', fit: 1.1 }),
  seal: mob(26, 'normal', { el: 'ice', name: 'Frost Seal', speed: 2.4, color: 0x9fc8e8, size: 1.0, model: 'seal', fit: 1.0 }),
  frog: mob(27, 'ranged', { el: 'wind', name: 'Wind Frog', speed: 2.6, color: 0x7fd8a0, size: 1.0, model: 'windfrog', fit: 1.0 }),
  yeti: mob(28, 'normal', { el: 'ice', name: 'Yeti', speed: 2.6, color: 0xf0f6ff, size: 1.25, model: 'yeti', fit: 1.4 }),
  icegolem: mob(29, 'elite', { el: 'ice', name: 'Ice Golem', speed: 1.7, color: 0x8fd0ff, size: 1.2, model: 'icegolem', fit: 1.0 }),
  // Ancient Ruins, levels 30-34
  ghost: mob(30, 'ranged', { el: 'thunder', name: 'Thunder Ghost', speed: 2.8, color: 0xd0c8ff, size: 1.0, fly: true, hover: 0.05, model: 'ghost', fit: 1.4, glow: 0x3a2a80 }),      // (30/12) glow: its black model was lost on the dark ground in the evening
  moonfox: mob(31, 'normal', { el: 'ice', name: 'Moon Fox', speed: 3.2, color: 0xbfd0ff, size: 1.0, model: 'moonfox', fit: 1.0 }),
  wraith: mob(32, 'ranged', { el: 'wind', name: 'Hush Wraith', speed: 2.6, color: 0x5a4a7a, size: 1.0, fly: true, hover: 0.05, model: 'wraith', fit: 1.1 }),
  whirl: mob(33, 'normal', { el: 'wind', name: 'Little Whirlwind', speed: 3.2, color: 0xbfe8d8, size: 1.0, fly: true, hover: 0.05, model: 'whirl', fit: 1.4 }),
  turtle: mob(34, 'elite', { el: 'thunder', name: 'Stone Turtle', speed: 1.6, color: 0x8a9a7a, size: 1.4, model: 'turtle', fit: 1.5 }),
  // Sky Kingdom, levels 35-43
  skybird: mob(35, 'normal', { el: 'wind', name: 'Wind Bird', speed: 3.2, color: 0x9fe0ff, size: 1.0, model: 'skybird', fit: 1.5 }),
  squid: mob(37, 'ranged', { el: 'ice', name: 'Cloud Squid', speed: 2.6, color: 0xdfeaff, size: 1.0, fly: true, hover: 0.05, model: 'squid', fit: 1.5 }),
  sunfox: mob(39, 'normal', { el: 'fire', name: 'Sun Fox', speed: 3.4, color: 0xffc84a, size: 1.1, model: 'sunfox', fit: 1.1 }),
  stormbird: mob(41, 'ranged', { el: 'thunder', name: 'Storm Bird', speed: 3.2, color: 0xb090ff, size: 1.2, model: 'stormbird', fit: 1.2 }),
  stormgolem: mob(43, 'elite', { el: 'thunder', name: 'Storm Golem', speed: 1.8, color: 0xa080ff, size: 1.3, model: 'stormgolem', fit: 1.7 }),
  // (26/11, turn 63) maps 8-12. Until each land has monsters of its own, most of these are models the game already has, in another colour (`tint`).
  // Fairy Isle, levels 45-49
  pixie: mob(45, 'ranged', { el: 'thunder', name: 'Firefly Pixie', speed: 3.0, color: 0xffa0e0, size: 0.9, fly: true, hover: 0.6, model: 'fairywisp', fit: 1.0 }),      // (29/11) Tripo C1-C8: the four lands have monsters of their own
  snapper: mob(46, 'normal', { el: 'wind', name: 'Petal Snapper', speed: 2.6, color: 0xff9ad0, size: 1.1, model: 'thornsprout', fit: 1.0 }),
  dewfrog: mob(47, 'ranged', { el: 'ice', name: 'Dew Frog', speed: 2.8, color: 0x90c8ff, size: 1.1, model: 'windfrog', fit: 1.0, tint: 0x9ad0ff }),
  sporeling: mob(48, 'normal', { el: 'wind', name: 'Hopping Mushroom', speed: 2.6, color: 0xd0a0ff, size: 0.9, model: 'hopshroom', fit: 0.9 }),
  thorn: mob(49, 'elite', { el: 'wind', name: 'Thorn Treant', speed: 2.0, color: 0x80b050, size: 1.25, model: 'thorntreant', fit: 1.8 }),
  // Volcano Valley, levels 50-54
  shard: mob(50, 'normal', { el: 'fire', name: 'Ash Beetle', speed: 2.6, color: 0xff7a3a, size: 1.1, model: 'ashbeetle', fit: 1.3 }),
  lavafox: mob(51, 'normal', { el: 'fire', name: 'Lava Fox', speed: 3.4, color: 0xff6a2a, size: 1.15, model: 'lavafox', fit: 1.0 }),
  ashbat: mob(52, 'normal', { el: 'wind', name: 'Ash Bat', speed: 3.2, color: 0x8a7a70, size: 1.1, fly: true, hover: 1.1, model: 'ashbat', fit: 1.1 }),
  ashwisp: mob(53, 'ranged', { el: 'thunder', name: 'Ash Wisp', speed: 2.8, color: 0xffc060, size: 1.1, fly: true, hover: 0.05, model: 'ashwisp', fit: 1.0 }),
  titanling: mob(54, 'elite', { el: 'fire', name: 'Lava Golem', speed: 1.8, color: 0xe2603a, size: 1.3, model: 'lavagolem', fit: 1.0 }),
  // Crystal Cave, levels 55-59
  cavebat: mob(55, 'normal', { el: 'wind', name: 'Cave Bat', speed: 3.3, color: 0x8080ff, size: 1.1, fly: true, hover: 1.1, model: 'cavebat', fit: 1.1 }),
  gemslime: mob(56, 'normal', { el: 'ice', name: 'Gem Crab', speed: 2.6, color: 0xd090ff, size: 1.1, model: 'gemcrab', fit: 1.2 }),
  glowwisp: mob(57, 'ranged', { el: 'thunder', name: 'Glow Wisp', speed: 3.0, color: 0x80ffe0, size: 1.1, fly: true, hover: 0.05, model: 'glowwisp', fit: 1.0 }),
  echo: mob(58, 'ranged', { el: 'ice', name: 'Echo Crystal', speed: 2.2, color: 0x60d0ff, size: 1.2, model: 'magma', fit: 0.8, tint: 0x70d8ff }),
  gemgolem: mob(59, 'elite', { el: 'ice', name: 'Crystal Golem', speed: 1.8, color: 0xe0a0ff, size: 1.35, model: 'crystalgolem', fit: 1.0 }),      // (06/12, turn 112) Tripo crystal golem (was the ice golem in purple)
  // Future City, levels 60-64 (robots drawn with Blender: tools/lands/build_robots.py)
  drone: mob(60, 'ranged', { el: 'thunder', name: 'Spark Drone', speed: 3.2, color: 0xffe060, size: 1.0, fly: true, hover: 1.2, model: 'drone', fit: 1.0 }),
  wheelbot: mob(61, 'normal', { el: 'wind', name: 'Wheel Bot', speed: 3.6, color: 0x60d0ff, size: 1.0, model: 'wheelbot', fit: 1.0 }),
  boxbot: mob(62, 'normal', { el: 'fire', name: 'Box Bot', speed: 2.6, color: 0xffa040, size: 1.1, model: 'boxbot', fit: 1.0 }),
  laser: mob(63, 'ranged', { el: 'fire', name: 'Laser Drone', speed: 3.2, color: 0xff5050, size: 1.1, fly: true, hover: 1.2, model: 'laserdrone', fit: 1.0 }),
  guardbot: mob(64, 'elite', { el: 'thunder', name: 'Guard Bot', speed: 2.0, color: 0xa0b0c0, size: 1.4, model: 'guardbot', fit: 1.0 }),
  // Dream Kingdom, levels 65-69
  nightbat: mob(65, 'normal', { el: 'wind', name: 'Grumpy Cloud', speed: 3.4, color: 0xc080ff, size: 1.2, fly: true, hover: 1.1, model: 'grumpycloud', fit: 1.2 }),
  dreamfox: mob(66, 'normal', { el: 'ice', name: 'Dream Fox', speed: 3.4, color: 0xffb0e0, size: 1.1, model: 'dreamfox', fit: 1.0 }),
  shade: mob(67, 'ranged', { el: 'wind', name: 'Whisper Shade', speed: 2.8, color: 0x6a5a9a, size: 1.1, fly: true, hover: 0.05, model: 'shade', fit: 1.3 }),
  sleepghost: mob(68, 'ranged', { el: 'thunder', name: 'Sleepy Sheep', speed: 2.8, color: 0xa0c0ff, size: 1.1, model: 'dreamsheep', fit: 1.1 }),
  nightgolem: mob(69, 'elite', { el: 'thunder', name: 'Nightmare Golem', speed: 1.9, color: 0x8060c0, size: 1.4, model: 'cloudogre', fit: 1.0 }),      // (06/12) Tripo J6, the giant cloud ogre (was the ice golem in purple)
};
// (24/11) Where monsters live: one hunting ground per kind, see core/zones.js (ZONES, spawnsOf). [kind, x, z] lists for the three maps.
export const SPAWNS = spawnsOf('village'), FOREST_SPAWNS = spawnsOf('forest'), HARBOR_SPAWNS = spawnsOf('harbor');
export { SAFE, inSafe } from './safe.js';
/** (21/11) Monsters walk towards the hero at this share of their speed ("they rush in too fast"); they come back to life after RESPAWN seconds. */
export const CHASE = 0.62, RESPAWN = { normal: 32, elite: 60, boss: 300 };      // (12/12 "tốc độ ra quái vẫn hơi nhanh") was 20 / 45 since 26/11, 35 / 70 before that
/** The hero's attack: grows with the level, weapon adds on top. */
export const playerAtk = (profile) => Math.round((10 + (profile.stats.level - 1) * 2) * (bag(profile).weapon ? 1 : UNARMED)) + ((profile.gear && profile.gear.atk) || 0) + rankAtk(profile) + buddyAtk(profile) + powers(profile).atk;      // + skill points (Fire Heart)      // + the Word Keeper rank (saga.js)
/** Damage a monster deals after armour (never below 1). */
export const hurt = (atk, profile, el = '') => resisted(profile, Math.max(1, atk - ((profile.gear && profile.gear.def) || 0) - powers(profile).def), el);      // + Ice Skin and the element resistance (20/11)
/** A target is hit when it is close and roughly in front of the attacker. */
export function inArc(px, pz, yaw, tx, tz, reach = 2.4, minDot = 0.25) {
  const dx = tx - px, dz = tz - pz, d = Math.hypot(dx, dz); if (d > reach) return false; if (d < 0.6) return true;
  return (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d >= minDot;
}

// ---------------------------------------------------------------- shop and equipment
/** slot: weapon | armor | charm | food. Names are plain English words the child meets while shopping (no quiz). */
export const ITEMS = {
  wood_sword: { en: 'Wooden Sword', vi: 'kiếm gỗ', slot: 'weapon', cost: 40, level: 1, atk: 5, color: 0xb98a4a, seller: 'forge' },
  iron_sword: { en: 'Iron Sword', vi: 'kiếm sắt', slot: 'weapon', cost: 110, level: 5, atk: 12, color: 0xc8ced6, seller: 'forge' },
  crystal_blade: { en: 'Crystal Blade', vi: 'kiếm pha lê', slot: 'weapon', cost: 300, level: 10, atk: 22, color: 0x7fd6ff, seller: 'forge' },
  leather_vest: { en: 'Leather Vest', vi: 'áo da', slot: 'armor', cost: 45, level: 2, def: 2, hp: 20, seller: 'forge' },
  iron_armor: { en: 'Iron Armour', vi: 'giáp sắt', slot: 'armor', cost: 160, level: 7, def: 5, hp: 50, seller: 'forge' },
  clover: { en: 'Lucky Clover', vi: 'cỏ bốn lá may mắn', slot: 'charm', cost: 90, level: 4, hp: 30, seller: 'rose' },
  bread: { en: 'Honey Bread', vi: 'bánh mì mật ong (hồi 50 máu, phím Q hoặc túi đồ V)', slot: 'food', cost: 6, level: 1, heal: 50, seller: 'rose' },
  // (20/11) potions: stack in the pantry like food, but Q never drinks them (they are for the quick slots 5-8 and the bag, key V).
  // Prices are about one fight's gold per small potion; the hero's health is 100 at level 1 and about 450 at level 30.
  hp_s: { en: 'Small Health Potion', vi: 'bình máu nhỏ (+40 máu)', slot: 'food', potion: true, heal: 40, cost: 6, level: 1, seller: 'healer' },
  hp_m: { en: 'Health Potion', vi: 'bình máu vừa (+120 máu)', slot: 'food', potion: true, heal: 120, cost: 18, level: 8, seller: 'healer' },
  hp_l: { en: 'Big Health Potion', vi: 'bình máu lớn (+300 máu)', slot: 'food', potion: true, heal: 300, cost: 45, level: 20, seller: 'healer' },
  mp_s: { en: 'Small Mana Potion', vi: 'bình mana nhỏ (+60 mana)', slot: 'food', potion: true, mana: 60, cost: 6, level: 1, seller: 'healer' },
  mp_m: { en: 'Mana Potion', vi: 'bình mana vừa (+150 mana)', slot: 'food', potion: true, mana: 150, cost: 14, level: 8, seller: 'healer' },
  mp_l: { en: 'Big Mana Potion', vi: 'bình mana lớn (+400 mana)', slot: 'food', potion: true, mana: 400, cost: 35, level: 20, seller: 'healer' },
  // rare drops of the elite monsters and the bosses (never sold in a shop; selling one back pays half of `cost`)
  dawn_blade: { en: 'Dawnbreaker Blade', vi: 'kiếm Rạng Đông (hiếm)', slot: 'weapon', rare: true, cost: 360, level: 9, atk: 26, color: 0xffe08a },
  silver_mail: { en: 'Silverleaf Mail', vi: 'giáp lá bạc (hiếm)', slot: 'armor', rare: true, cost: 340, level: 10, def: 8, hp: 80, color: 0xcfd8e8 },
  lucky_star: { en: 'Lucky Star Charm', vi: 'bùa Sao May Mắn (hiếm)', slot: 'charm', rare: true, cost: 300, level: 8, hp: 70, color: 0xffd23c },
  tide_blade: { en: 'Tidecaller Blade', vi: 'kiếm Gọi Thủy Triều (hiếm)', slot: 'weapon', rare: true, cost: 1300, level: 25, atk: 46, color: 0x6fd0ff },
  coral_mail: { en: 'Coralheart Mail', vi: 'giáp Tim San Hô (hiếm)', slot: 'armor', rare: true, cost: 1250, level: 26, def: 13, hp: 130, color: 0xff8a7a },
  sun_charm: { en: 'Sunstone Charm', vi: 'bùa Đá Mặt Trời (hiếm)', slot: 'charm', rare: true, cost: 1100, level: 24, hp: 110, color: 0xffb03c },
  // (20/11) element gear, Map 1. Swords (kind: 'sword') make the close spells of their element stronger (near), staffs
  // (kind: 'staff') the far spells and ultimates (far); a weapon also gives its element to the plain J attack.
  ember_sword: { en: 'Ember Sword', vi: 'kiếm than hồng (hệ Lửa)', slot: 'weapon', kind: 'sword', el: 'fire', near: 0.2, cost: 220, level: 6, atk: 14, color: 0xff6a2a, seller: 'forge' },
  frost_sword: { en: 'Frost Sword', vi: 'kiếm sương giá (hệ Băng)', slot: 'weapon', kind: 'sword', el: 'ice', near: 0.2, cost: 220, level: 6, atk: 14, color: 0x6fd0ff, seller: 'forge' },
  gale_sword: { en: 'Gale Sword', vi: 'kiếm gió lốc (hệ Gió)', slot: 'weapon', kind: 'sword', el: 'wind', near: 0.2, cost: 220, level: 6, atk: 14, color: 0x6fe08a, seller: 'forge' },
  spark_sword: { en: 'Spark Sword', vi: 'kiếm tia lửa điện (hệ Sét)', slot: 'weapon', kind: 'sword', el: 'thunder', near: 0.2, cost: 220, level: 6, atk: 14, color: 0xffd23c, seller: 'forge' },
  ember_staff: { en: 'Ember Staff', vi: 'gậy phép than hồng (hệ Lửa)', slot: 'weapon', kind: 'staff', el: 'fire', far: 0.25, cost: 250, level: 8, atk: 10, color: 0xff6a2a, seller: 'forge' },
  frost_staff: { en: 'Frost Staff', vi: 'gậy phép sương giá (hệ Băng)', slot: 'weapon', kind: 'staff', el: 'ice', far: 0.25, cost: 250, level: 8, atk: 10, color: 0x6fd0ff, seller: 'forge' },
  gale_staff: { en: 'Gale Staff', vi: 'gậy phép gió lốc (hệ Gió)', slot: 'weapon', kind: 'staff', el: 'wind', far: 0.25, cost: 250, level: 8, atk: 10, color: 0x6fe08a, seller: 'forge' },
  spark_staff: { en: 'Spark Staff', vi: 'gậy phép tia sét (hệ Sét)', slot: 'weapon', kind: 'staff', el: 'thunder', far: 0.25, cost: 250, level: 8, atk: 10, color: 0xffd23c, seller: 'forge' },
  fire_amulet: { en: 'Fire Amulet', vi: 'bùa Lửa (+15% phép Lửa, kháng Gió)', slot: 'charm', el: 'fire', eldmg: 0.15, resist: 0.15, cost: 150, level: 5, hp: 20, seller: 'rose' },
  ice_amulet: { en: 'Ice Amulet', vi: 'bùa Băng (+15% phép Băng, kháng Lửa)', slot: 'charm', el: 'ice', eldmg: 0.15, resist: 0.15, cost: 150, level: 5, hp: 20, seller: 'rose' },
  wind_amulet: { en: 'Wind Amulet', vi: 'bùa Gió (+15% phép Gió, kháng Sét)', slot: 'charm', el: 'wind', eldmg: 0.15, resist: 0.15, cost: 150, level: 5, hp: 20, seller: 'rose' },
  thunder_amulet: { en: 'Thunder Amulet', vi: 'bùa Sét (+15% phép Sét, kháng Băng)', slot: 'charm', el: 'thunder', eldmg: 0.15, resist: 0.15, cost: 150, level: 5, hp: 20, seller: 'rose' },
  // Map 2 gear (18/11), sold by Willow at the forest camp once Map 2 is open
  oak_blade: { en: 'Oakheart Blade', vi: 'kiếm lõi sồi', slot: 'weapon', cost: 550, level: 21, atk: 32, color: 0x9a6a3a, seller: 'forest' },
  moon_sword: { en: 'Moonlight Sword', vi: 'kiếm ánh trăng', slot: 'weapon', cost: 1100, level: 27, atk: 44, color: 0xbfd8ff, seller: 'forest' },
  ranger_cloak: { en: 'Ranger Cloak', vi: 'áo choàng kiểm lâm', slot: 'armor', cost: 700, level: 22, def: 9, hp: 90, seller: 'forest' },
  bark_armor: { en: 'Barkskin Armour', vi: 'giáp vỏ cây', slot: 'armor', cost: 1300, level: 28, def: 14, hp: 140, seller: 'forest' },
  owl_feather: { en: 'Owl Feather', vi: 'lông cú (bùa)', slot: 'charm', cost: 600, level: 24, hp: 70, seller: 'forest' },
  // (20/11) element gear, Map 2 (Willow's stall at the harbor)
  blaze_blade: { en: 'Blaze Blade', vi: 'kiếm hỏa diệm (hệ Lửa)', slot: 'weapon', kind: 'sword', el: 'fire', near: 0.35, eldmg: 0.1, cost: 1200, level: 23, atk: 38, color: 0xff6a2a, seller: 'forest' },
  glacier_blade: { en: 'Glacier Blade', vi: 'kiếm băng hà (hệ Băng)', slot: 'weapon', kind: 'sword', el: 'ice', near: 0.35, eldmg: 0.1, cost: 1200, level: 23, atk: 38, color: 0x6fd0ff, seller: 'forest' },
  tempest_blade: { en: 'Tempest Blade', vi: 'kiếm cuồng phong (hệ Gió)', slot: 'weapon', kind: 'sword', el: 'wind', near: 0.35, eldmg: 0.1, cost: 1200, level: 23, atk: 38, color: 0x6fe08a, seller: 'forest' },
  storm_blade: { en: 'Storm Blade', vi: 'kiếm lôi đình (hệ Sét)', slot: 'weapon', kind: 'sword', el: 'thunder', near: 0.35, eldmg: 0.1, cost: 1200, level: 23, atk: 38, color: 0xffd23c, seller: 'forest' },
  inferno_staff: { en: 'Inferno Staff', vi: 'trượng hỏa ngục (hệ Lửa)', slot: 'weapon', kind: 'staff', el: 'fire', far: 0.4, eldmg: 0.1, cost: 1250, level: 24, atk: 28, color: 0xff6a2a, seller: 'forest' },
  glacier_staff: { en: 'Glacier Staff', vi: 'trượng băng hà (hệ Băng)', slot: 'weapon', kind: 'staff', el: 'ice', far: 0.4, eldmg: 0.1, cost: 1250, level: 24, atk: 28, color: 0x6fd0ff, seller: 'forest' },
  tempest_staff: { en: 'Tempest Staff', vi: 'trượng cuồng phong (hệ Gió)', slot: 'weapon', kind: 'staff', el: 'wind', far: 0.4, eldmg: 0.1, cost: 1250, level: 24, atk: 28, color: 0x6fe08a, seller: 'forest' },
  storm_staff: { en: 'Storm Staff', vi: 'trượng lôi đình (hệ Sét)', slot: 'weapon', kind: 'staff', el: 'thunder', far: 0.4, eldmg: 0.1, cost: 1250, level: 24, atk: 28, color: 0xffd23c, seller: 'forest' },
  flame_mail: { en: 'Flame Mail', vi: 'giáp lửa (kháng Gió 30%)', slot: 'armor', el: 'fire', resist: 0.3, eldmg: 0.05, cost: 1100, level: 25, def: 11, hp: 110, seller: 'forest' },
  frost_mail: { en: 'Frost Mail', vi: 'giáp băng (kháng Lửa 30%)', slot: 'armor', el: 'ice', resist: 0.3, eldmg: 0.05, cost: 1100, level: 25, def: 11, hp: 110, seller: 'forest' },
  wind_cloak: { en: 'Wind Cloak', vi: 'áo choàng gió (kháng Sét 30%)', slot: 'armor', el: 'wind', resist: 0.3, eldmg: 0.05, cost: 1100, level: 25, def: 11, hp: 110, seller: 'forest' },
  storm_plate: { en: 'Storm Plate', vi: 'giáp sấm (kháng Băng 30%)', slot: 'armor', el: 'thunder', resist: 0.3, eldmg: 0.05, cost: 1100, level: 25, def: 11, hp: 110, seller: 'forest' },
  forest_stew: { en: 'Forest Stew', vi: 'súp rừng (hồi 120 máu, phím Q)', slot: 'food', cost: 15, level: 21, heal: 120, seller: 'forest' },
  // 18/11: Ben's fruit and vegetables (eaten with Q after the bread runs out)
  apple: { en: 'Apple', vi: 'quả táo (hồi 20 máu)', slot: 'food', cost: 4, level: 1, heal: 20, seller: 'produce' },
  carrot: { en: 'Carrot', vi: 'củ cà rốt (hồi 15 máu)', slot: 'food', cost: 3, level: 1, heal: 15, seller: 'produce' },
  banana: { en: 'Banana', vi: 'quả chuối (hồi 25 máu)', slot: 'food', cost: 5, level: 1, heal: 25, seller: 'produce' },
  corn: { en: 'Corn', vi: 'bắp ngô (hồi 30 máu)', slot: 'food', cost: 6, level: 1, heal: 30, seller: 'produce' },
  watermelon: { en: 'Watermelon', vi: 'quả dưa hấu (hồi 60 máu)', slot: 'food', cost: 12, level: 3, heal: 60, seller: 'produce' },
  // 18/11: things for the children's homes. Bram makes furniture, Lily sells garden things, Anna sells instruments.
  bed: { en: 'Bed', vi: 'cái giường', slot: 'home', cost: 120, level: 1, seller: 'home' },
  wardrobe: { en: 'Wardrobe', vi: 'tủ quần áo', slot: 'home', cost: 150, level: 1, seller: 'home' },
  mirror: { en: 'Mirror', vi: 'cái gương', slot: 'home', cost: 80, level: 1, seller: 'home' },
  table: { en: 'Table and Chairs', vi: 'bàn và ghế', slot: 'home', cost: 100, level: 1, seller: 'home' },
  sofa: { en: 'Sofa', vi: 'ghế sô-pha', slot: 'home', cost: 180, level: 3, seller: 'home' },
  lamp: { en: 'Lamp', vi: 'đèn cây', slot: 'home', cost: 60, level: 1, seller: 'home' },
  bookcase: { en: 'Bookcase', vi: 'giá sách', slot: 'home', cost: 140, level: 2, seller: 'home' },
  desk: { en: 'Desk', vi: 'bàn học', slot: 'home', cost: 110, level: 1, seller: 'home' },
  clock: { en: 'Clock', vi: 'đồng hồ treo tường', slot: 'home', cost: 70, level: 1, seller: 'home' },
  picture: { en: 'Picture', vi: 'bức tranh', slot: 'home', cost: 50, level: 1, seller: 'home' },
  rug: { en: 'Rug', vi: 'tấm thảm', slot: 'home', cost: 60, level: 1, seller: 'home' },
  plant: { en: 'Pot Plant', vi: 'chậu cây', slot: 'home', cost: 30, level: 1, seller: 'home' },
  // (27/11, turn 64) souvenirs: one for each land of maps 4-12, sold only by that land's merchant, so the home shows where the child has been
  sv_cactus: { en: 'Cactus Pot', vi: 'chậu xương rồng', slot: 'home', cost: 400, level: 20, seller: 'desert', land: 'desert' },
  sv_snowglobe: { en: 'Snow Globe', vi: 'quả cầu tuyết', slot: 'home', cost: 500, level: 25, seller: 'mountain', land: 'mountain' },
  sv_vase: { en: 'Ancient Vase', vi: 'chiếc bình cổ', slot: 'home', cost: 600, level: 30, seller: 'ruins', land: 'ruins' },
  sv_cloudlamp: { en: 'Cloud Lamp', vi: 'đèn đám mây', slot: 'home', cost: 800, level: 35, seller: 'sky', land: 'sky' },
  sv_mushroom: { en: 'Mushroom Lamp', vi: 'đèn cây nấm', slot: 'home', cost: 1000, level: 45, seller: 'fairy', land: 'fairy' },
  sv_lavalamp: { en: 'Lava Lamp', vi: 'đèn dung nham', slot: 'home', cost: 1200, level: 50, seller: 'volcano', land: 'volcano' },
  sv_crystal: { en: 'Crystal wand', vi: 'gậy pha lê', slot: 'home', cost: 1400, level: 55, seller: 'crystal', land: 'crystal' },
  sv_toyrobot: { en: 'Toy Robot', vi: 'robot đồ chơi', slot: 'home', cost: 1700, level: 60, seller: 'city', land: 'city' },
  sv_nightlight: { en: 'Night Light', vi: 'đèn ngủ ngôi sao', slot: 'home', cost: 2000, level: 65, seller: 'dream', land: 'dream' },
  // (27/11, turn 68) prizes of the lands' own mini games (core/landgames.js): not for sale, won once with a good score
  gm_carpet: { en: 'Bazaar Carpet', vi: 'tấm thảm chợ phiên', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'bazaar' },
  gm_snowman: { en: 'Snowman', vi: 'người tuyết', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'slide' },
  gm_gemchest: { en: 'Gem Chest', vi: 'rương đá quý', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'mine' },
  gm_runestone: { en: 'Rune Pillar', vi: 'cột đá cổ', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'rune' },
  gm_starlamp: { en: 'Star Lantern', vi: 'đèn ngôi sao', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'balloon' },
  gm_robot: { en: 'Helper Robot', vi: 'robot giúp việc', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'robot' },
  gm_dreampainting: { en: 'Dream Painting', vi: 'bức tranh giấc mơ', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'dream' },      // (20/12, turn 134) Dream Weaver, the Dream Kingdom
  gm_fairymedal: { en: 'Fairy Medal', vi: 'huy chương hội thao tiên', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'fairygames' },      // (21/12, turn 136) Fairy Games, the Fairy Isle
  gm_mushroomlamp: { en: 'Forest Lamp', vi: 'đèn nấm rừng', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'shroom' },      // (21/12, turn 135) Mushroom Says, the Forest of Memories
  // (22/12, turn 139) Quayside Crane (the Sunny Harbour), Torchlight Tag (the Forest of Memories), Camels Can Read (the Golden Desert)
  gm_toycrane: { en: 'Toy Crane', vi: 'cần cẩu đồ chơi', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'crane' },
  gm_fireflyjar: { en: 'Firefly Lantern', vi: 'đèn lồng đom đóm', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'torch' },
  gm_camelsign: { en: 'Camel Signpost', vi: 'biển chỉ đường lạc đà', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'camels' },
  gm_pyramidlamp: { en: 'Pyramid Lamp', vi: 'đèn ngủ kim tự tháp', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'pyramid' },      // (22/12, turn 141) Pyramid Doors, the Golden Desert
  gm_rescuebell: { en: 'Rescue Bell', vi: 'chuông cứu hộ', slot: 'home', cost: 0, level: 1, seller: 'prize', prize: 'rescue' },      // (20/12, turn 133) Rescue Run, the Volcano Valley
  // (25/12, turn 155) things that come with the TOTAL of stars of all the games (core/gamebook.js STAR_GIFTS): never for sale, given once; `stars` is the mark
  gm_starjar: { en: 'Star Jar', vi: 'lọ sao', slot: 'home', cost: 0, level: 1, seller: 'stars', stars: 5 },
  gm_toykart: { en: 'Toy Kart', vi: 'xe đua đồ chơi', slot: 'home', cost: 0, level: 1, seller: 'stars', stars: 40 },
  gm_musicbox: { en: 'Music Box Carousel', vi: 'hộp nhạc đu quay', slot: 'home', cost: 0, level: 1, seller: 'stars', stars: 120 },
  // (25/11) "more kinds of furniture, so every child's home is different": 22 more pieces, from cheap toys to a statue
  armchair: { en: 'Armchair', vi: 'ghế bành', slot: 'home', cost: 140, level: 2, seller: 'home' },
  coffee_table: { en: 'Coffee Table', vi: 'bàn trà', slot: 'home', cost: 90, level: 1, seller: 'home' },
  tv: { en: 'Television', vi: 'ti vi', slot: 'home', cost: 300, level: 4, seller: 'home' },
  fireplace: { en: 'Fireplace', vi: 'lò sưởi', slot: 'home', cost: 380, level: 6, seller: 'home' },
  aquarium: { en: 'Fish Tank', vi: 'bể cá cảnh', slot: 'home', cost: 260, level: 5, seller: 'home' },
  beanbag: { en: 'Beanbag', vi: 'ghế lười', slot: 'home', cost: 70, level: 1, seller: 'home' },
  statue: { en: 'Statue', vi: 'bức tượng', slot: 'home', cost: 450, level: 10, seller: 'home' },
  vase: { en: 'Flower Vase', vi: 'bình hoa', slot: 'home', cost: 45, level: 1, seller: 'home' },
  palm: { en: 'Palm Plant', vi: 'cây cọ cảnh', slot: 'home', cost: 90, level: 2, seller: 'home' },
  fridge: { en: 'Fridge', vi: 'tủ lạnh', slot: 'home', cost: 260, level: 3, seller: 'home' },
  stove: { en: 'Stove', vi: 'bếp nấu', slot: 'home', cost: 220, level: 3, seller: 'home' },
  counter: { en: 'Kitchen Counter', vi: 'kệ bếp', slot: 'home', cost: 180, level: 2, seller: 'home' },
  dining: { en: 'Dining Table', vi: 'bàn ăn lớn', slot: 'home', cost: 240, level: 4, seller: 'home' },
  nightstand: { en: 'Nightstand', vi: 'tủ đầu giường', slot: 'home', cost: 60, level: 1, seller: 'home' },
  teddy: { en: 'Teddy Bear', vi: 'gấu bông', slot: 'home', cost: 40, level: 1, seller: 'home' },
  toybox: { en: 'Toy Box', vi: 'hộp đồ chơi', slot: 'home', cost: 55, level: 1, seller: 'home' },
  dresser: { en: 'Dressing Table', vi: 'bàn trang điểm', slot: 'home', cost: 200, level: 4, seller: 'home' },
  globe: { en: 'Globe', vi: 'quả địa cầu', slot: 'home', cost: 90, level: 2, seller: 'home' },
  telescope: { en: 'Telescope', vi: 'kính thiên văn', slot: 'home', cost: 320, level: 7, seller: 'home' },
  trophy: { en: 'Trophy Case', vi: 'tủ cúp', slot: 'home', cost: 350, level: 8, seller: 'home' },
  computer: { en: 'Computer', vi: 'máy vi tính', slot: 'home', cost: 420, level: 6, seller: 'home' },
  chalkboard: { en: 'Chalkboard', vi: 'bảng đen', slot: 'home', cost: 120, level: 3, seller: 'home' },
  flowers: { en: 'Flower Bed', vi: 'luống hoa', slot: 'yard', cost: 40, level: 1, seller: 'garden' },
  veg_patch: { en: 'Vegetable Patch', vi: 'luống rau', slot: 'yard', cost: 90, level: 1, seller: 'garden' },
  fruit_tree: { en: 'Fruit Tree', vi: 'cây ăn quả', slot: 'yard', cost: 120, level: 2, seller: 'garden' },
  bench: { en: 'Garden Bench', vi: 'ghế đá trong vườn', slot: 'yard', cost: 70, level: 1, seller: 'garden' },
  mailbox: { en: 'Mailbox', vi: 'hòm thư', slot: 'yard', cost: 30, level: 1, seller: 'garden' },
  garden_lamp: { en: 'Garden Lamp', vi: 'đèn vườn', slot: 'yard', cost: 50, level: 1, seller: 'garden' },
  guitar: { en: 'Guitar', vi: 'đàn ghi-ta', slot: 'home', cost: 150, level: 1, seller: 'music' },
  piano: { en: 'Piano', vi: 'đàn piano', slot: 'home', cost: 400, level: 8, seller: 'music' },
  drum: { en: 'Drum', vi: 'cái trống', slot: 'home', cost: 200, level: 3, seller: 'music' },
  violin: { en: 'Violin', vi: 'đàn vi-ô-lông', slot: 'home', cost: 250, level: 5, seller: 'music' },
};
// (24/11) Weapons, armour and charms follow the level ("buy higher gear to fight higher monsters"): every piece is made for a LEVEL and its
// attack / defence / health / price come from the formulas of core/progress.js, so the gear of the hero's level beats the monsters of that level
// in a handful of hits and gear two tiers old needs about twice as many. Village forge: levels 1-5; Willow's harbour stall ('harbor'): 6-10;
// Willow's camp shop in the forest ('forest'): 11-20. The numbers below are only the level (and where it is sold); the rest is computed.
const LADDER = {
  wood_sword: 1, iron_sword: 3, crystal_blade: 5, leather_vest: 2, iron_armor: 4, clover: 3,
  ember_sword: 4, frost_sword: 4, gale_sword: 4, spark_sword: 4, ember_staff: 5, frost_staff: 5, gale_staff: 5, spark_staff: 5,
  fire_amulet: 4, ice_amulet: 4, wind_amulet: 4, thunder_amulet: 4,
  dawn_blade: 5, silver_mail: 5, lucky_star: 4,
  oak_blade: 6, ranger_cloak: 7, forest_stew: 7, owl_feather: 8, blaze_blade: 8, glacier_blade: 8, tempest_blade: 8, storm_blade: 8,
  inferno_staff: 9, glacier_staff: 9, tempest_staff: 9, storm_staff: 9, flame_mail: 9, frost_mail: 9, wind_cloak: 9, storm_plate: 9, moon_sword: 10, bark_armor: 10,
  tide_blade: 10, coral_mail: 10, sun_charm: 9,
};
const SELLER_OF = { oak_blade: 'harbor', ranger_cloak: 'harbor', forest_stew: 'harbor', owl_feather: 'harbor', blaze_blade: 'harbor', glacier_blade: 'harbor', tempest_blade: 'harbor', storm_blade: 'harbor',
  inferno_staff: 'harbor', glacier_staff: 'harbor', tempest_staff: 'harbor', storm_staff: 'harbor', flame_mail: 'harbor', frost_mail: 'harbor', wind_cloak: 'harbor', storm_plate: 'harbor', moon_sword: 'harbor', bark_armor: 'harbor' };
// the forest's own gear (levels 11-20): the pieces reuse the Blender models of the older ones (gear.js GEAR_FILE `like`)
const EL_NAMES = { fire: ['Phoenix', 'phượng hoàng', 'Lửa', 0xff6a2a], ice: ['Aurora', 'cực quang', 'Băng', 0x6fd0ff], wind: ['Cyclone', 'xoáy lốc', 'Gió', 0x6fe08a], thunder: ['Thunderclap', 'sấm rền', 'Sét', 0xffd23c] };
const NEW_GEAR = {
  thorn_blade: { en: 'Thornwood Blade', vi: 'kiếm gai rừng', slot: 'weapon', level: 12, color: 0x7a9a3a, like: 'oak_blade' },
  ironwood_blade: { en: 'Ironwood Blade', vi: 'kiếm gỗ sắt', slot: 'weapon', level: 15, color: 0x8a6a3a, like: 'oak_blade' },
  starfall_blade: { en: 'Starfall Blade', vi: 'kiếm sao rơi', slot: 'weapon', level: 18, color: 0xbfd8ff, like: 'moon_sword' },
  ancient_blade: { en: 'Ancient Blade', vi: 'kiếm cổ', slot: 'weapon', level: 20, color: 0xffe08a, like: 'moon_sword' },
  moss_plate: { en: 'Moss Plate', vi: 'giáp rêu', slot: 'armor', level: 13, like: 'bark_armor' },
  elder_mail: { en: 'Elderbark Mail', vi: 'giáp vỏ cổ thụ', slot: 'armor', level: 17, like: 'bark_armor' },
  heartwood_armor: { en: 'Heartwood Armour', vi: 'giáp lõi cổ thụ', slot: 'armor', level: 20, like: 'bark_armor' },
  wisp_charm: { en: 'Wisp Charm', vi: 'bùa ma trơi', slot: 'charm', level: 12, like: 'owl_feather' },
  fox_charm: { en: 'Fox Tail Charm', vi: 'bùa đuôi cáo', slot: 'charm', level: 16, like: 'owl_feather' },
  golem_charm: { en: 'Golem Heart Charm', vi: 'bùa tim golem', slot: 'charm', level: 20, like: 'owl_feather' },
};
for (const [el, [en, vi, hệ, color]] of Object.entries(EL_NAMES)) {
  NEW_GEAR[`${en.toLowerCase()}_blade`] = { en: `${en} Blade`, vi: `kiếm ${vi} (hệ ${hệ})`, slot: 'weapon', kind: 'sword', el, near: 0.45, eldmg: 0.15, level: 15, color, like: ({ fire: 'blaze_blade', ice: 'glacier_blade', wind: 'tempest_blade', thunder: 'storm_blade' })[el] };
  NEW_GEAR[`${en.toLowerCase()}_staff`] = { en: `${en} Staff`, vi: `trượng ${vi} (hệ ${hệ})`, slot: 'weapon', kind: 'staff', el, far: 0.5, eldmg: 0.15, level: 16, color, like: ({ fire: 'inferno_staff', ice: 'glacier_staff', wind: 'tempest_staff', thunder: 'storm_staff' })[el] };
}
// (26/11) maps 4-7: each land's merchant sells the gear of its levels (a plain blade, a staff, armour, a charm, and a blade and a staff of every element)
const LAND_GEAR = [['desert', 22, 25, 'Dune', 'cồn cát'], ['mountain', 27, 30, 'Frostpeak', 'đỉnh băng'], ['ruins', 32, 35, 'Runic', 'cổ ngữ'], ['sky', 38, 44, 'Skyforged', 'thiên không'],
  ['fairy', 47, 50, 'Petal', 'cánh hoa'], ['volcano', 52, 55, 'Ember', 'than hồng'], ['crystal', 57, 60, 'Prism', 'lăng kính'], ['city', 62, 65, 'Neon', 'neon'], ['dream', 67, 70, 'Starlight', 'ánh sao']];      // (26/11, turn 63) maps 8-12
for (const [land, lo, hi, en, vi] of LAND_GEAR) {
  const k = en.toLowerCase();
  NEW_GEAR[`${k}_blade`] = { en: `${en} Blade`, vi: `kiếm ${vi}`, slot: 'weapon', level: lo, color: 0xe8d8a0, like: 'moon_sword', seller: land };
  NEW_GEAR[`${k}_greatblade`] = { en: `${en} Greatblade`, vi: `đại kiếm ${vi}`, slot: 'weapon', level: hi, color: 0xfff0c0, like: 'moon_sword', seller: land };
  NEW_GEAR[`${k}_mail`] = { en: `${en} Mail`, vi: `giáp ${vi}`, slot: 'armor', level: lo + 1, like: 'bark_armor', seller: land };
  NEW_GEAR[`${k}_plate`] = { en: `${en} Plate`, vi: `giáp nặng ${vi}`, slot: 'armor', level: hi, like: 'bark_armor', seller: land };
  NEW_GEAR[`${k}_charm`] = { en: `${en} Charm`, vi: `bùa ${vi}`, slot: 'charm', level: lo + 2, like: 'owl_feather', seller: land };
  for (const [el, [, , hệ, color]] of Object.entries(EL_NAMES)) {
    const E = el.charAt(0).toUpperCase() + el.slice(1);
    NEW_GEAR[`${k}_${el}_blade`] = { en: `${en} ${E} Blade`, vi: `kiếm ${vi} (hệ ${hệ})`, slot: 'weapon', kind: 'sword', el, near: 0.5, eldmg: 0.18, level: lo + 1, color, like: ({ fire: 'blaze_blade', ice: 'glacier_blade', wind: 'tempest_blade', thunder: 'storm_blade' })[el], seller: land };
    NEW_GEAR[`${k}_${el}_staff`] = { en: `${en} ${E} Staff`, vi: `trượng ${vi} (hệ ${hệ})`, slot: 'weapon', kind: 'staff', el, far: 0.55, eldmg: 0.18, level: lo + 2, color, like: ({ fire: 'inferno_staff', ice: 'glacier_staff', wind: 'tempest_staff', thunder: 'storm_staff' })[el], seller: land };
  }
}
for (const [id, it] of Object.entries(NEW_GEAR)) { ITEMS[id] = { ...it, seller: it.seller || 'forest' }; LADDER[id] = it.level; }
export const GEAR_LIKE = Object.fromEntries(Object.entries(NEW_GEAR).map(([id, it]) => [id, it.like]));      // gear.js shows these with the model of the older piece
for (const [id, level] of Object.entries(LADDER)) {
  const it = ITEMS[id]; if (!it) continue; it.level = level; if (SELLER_OF[id]) it.seller = SELLER_OF[id];
  const rare = it.rare ? 1.25 : 1;
  if (it.slot === 'weapon') { const k = it.kind === 'staff' ? 0.75 : 1; it.atk = Math.round(weaponAtk(level) * k * rare); it.cost = Math.round(weaponCost(level) * (it.el ? 1.3 : 1) * (it.rare ? 1.5 : 1) / 5) * 5; }
  else if (it.slot === 'armor') { it.def = Math.round(armorDef(level) * rare); it.hp = Math.round(armorHp(level) * rare); it.cost = Math.round(armorCost(level) * (it.el ? 1.2 : 1) * (it.rare ? 1.5 : 1) / 5) * 5; }
  else if (it.slot === 'charm') { it.hp = Math.round(armorHp(level) * 0.6 * rare); it.cost = Math.round(armorCost(level) * 0.7 * (it.rare ? 1.5 : 1) / 5) * 5; }
  else if (it.slot === 'food' && it.heal) it.cost = Math.max(it.cost, Math.round(mobGold(level) * 2));      // the stew
}
/** (24/11) "furniture and decorations cost too little: dearer, so the children must plan": everything for the house and yard is 2.5 times the old price. */
export const HOME_PRICE_K = 2.5;
for (const it of Object.values(ITEMS)) if (it.slot === 'home' || it.slot === 'yard') it.cost = Math.round(it.cost * HOME_PRICE_K / 5) * 5;
export const bag = (profile) => profile.inv || (profile.inv = { owned: [], weapon: '', armor: '', charm: '', food: 0 });
/** What a child has put in their home (18/11): furniture and instruments inside, garden things in the yard. */
export const home = (profile) => profile.home || (profile.home = { items: [] });
const pantry = (b) => b.pantry || (b.pantry = {});
/** The children who own the home lots (four since 24/11): the first four players made on this computer (the admin does not get one). */
export const owners = (profiles, lots = 4) => profiles.filter((p) => p && !p.admin).slice(0, lots);
/** How many of a food the bag holds (bread, stew, or fruit and vegetables from Ben). */
export const foodCount = (profile, id) => { const b = bag(profile); return id === 'bread' ? b.food : id === 'forest_stew' ? (b.stew || 0) : (pantry(b)[id] || 0); };
/** Recomputes profile.gear from what is worn. */
export function wear(profile) {
  const b = bag(profile), g = { atk: 0, def: 0, hp: 0, el: '', near: 0, far: 0, resist: {}, eldmg: {} };
  for (const slot of ['weapon', 'armor', 'charm']) {
    const it = ITEMS[b[slot]]; if (!it) continue; g.atk += it.atk || 0; g.def += it.def || 0; g.hp += it.hp || 0;
    if (it.el) {      // (20/11) element gear: the weapon gives its element to the plain J attack; every piece adds its bonuses
      if (slot === 'weapon') { g.el = it.el; g.near += it.near || 0; g.far += it.far || 0; }
      if (it.resist) g.resist[FEEDS[it.el]] = (g.resist[FEEDS[it.el]] || 0) + it.resist;      // (24/11) it resists the element that beats its own
      if (it.eldmg) g.eldmg[it.el] = (g.eldmg[it.el] || 0) + it.eldmg;
    }
  }
  profile.gear = g; return g;
}
/** Buys (and puts on) an item. Returns { ok, why } — why: 'gold' | 'level' | 'owned'. */
export function buy(profile, id) {
  const it = ITEMS[id], b = bag(profile); if (!it) return { ok: false, why: 'none' };
  const placed = it.slot === 'home' || it.slot === 'yard';
  if (placed && home(profile).items.includes(id)) return { ok: false, why: 'have' };
  if (!placed && it.slot !== 'food' && b.owned.includes(id)) { b[it.slot] = id; wear(profile); return { ok: true, why: 'owned' }; }
  if (profile.stats.level < it.level) return { ok: false, why: 'level' };
  if (profile.stats.gold < it.cost) return { ok: false, why: 'gold' };
  profile.stats.gold -= it.cost;
  if (placed) home(profile).items.push(id);
  else if (it.slot === 'food') { if (id === 'forest_stew') b.stew = (b.stew || 0) + 1; else if (id === 'bread') b.food += 1; else pantry(b)[id] = (pantry(b)[id] || 0) + 1; } else { b.owned.push(id); b[it.slot] = id; wear(profile); }
  return { ok: true, why: '' };
}
/** Eats one bread. Returns the health restored (0 when there is none or health is full). */
export function eat(profile, hpMax) {
  const b = bag(profile), hp = profile.stats.hp ?? hpMax, P = pantry(b), fruit = Object.keys(P).filter((k) => P[k] > 0 && ITEMS[k] && !ITEMS[k].potion);
  if ((b.food <= 0 && !(b.stew > 0) && !fruit.length) || hp >= hpMax) return 0;
  let heal;
  if (b.stew > 0 && hpMax - hp > ITEMS.bread.heal) { b.stew -= 1; heal = ITEMS.forest_stew.heal; }      // stew for big wounds
  else if (b.food > 0) { b.food -= 1; heal = ITEMS.bread.heal; }
  else if (b.stew > 0) { b.stew -= 1; heal = ITEMS.forest_stew.heal; }
  else { const k = fruit.sort((x, y) => ITEMS[y].heal - ITEMS[x].heal)[0]; P[k] -= 1; heal = ITEMS[k].heal; }      // then the biggest fruit or vegetable
  const after = Math.min(hpMax, hp + heal); profile.stats.hp = after; return after - hp;
}
/** Selling back pays half the price (bread: half too, rounded down). Worn items are taken off first. */
export const SELL_RATE = 0.5;
export const sellPrice = (id) => Math.floor(ITEMS[id].cost * SELL_RATE);
export function sell(profile, id) {
  const it = ITEMS[id], b = bag(profile); if (!it) return 0;
  if (it.slot === 'food') { if (id === 'bread' || id === 'forest_stew') { const k = id === 'forest_stew' ? 'stew' : 'food'; if (!(b[k] > 0)) return 0; b[k] -= 1; } else { const P = pantry(b); if (!(P[id] > 0)) return 0; P[id] -= 1; } }
  else if (it.slot === 'home' || it.slot === 'yard') { const h = home(profile), i = h.items.indexOf(id); if (i < 0) return 0; h.items.splice(i, 1); }
  else { const i = b.owned.indexOf(id); if (i < 0) return 0; b.owned.splice(i, 1); if (b[it.slot] === id) b[it.slot] = ''; wear(profile); }
  const g = sellPrice(id); profile.stats.gold += g; return g;
}

// ---------------------------------------------------------------- the bag (key V), potions and quick slots 5-8, rare drops (20/11)
/** Everything that can be used from the bag, stacked: [{ id, n }] (bread and stew first, then fruit, then potions). */
export function consumables(profile) {
  const b = bag(profile), P = pantry(b), out = [];
  if (b.food > 0) out.push({ id: 'bread', n: b.food }); if (b.stew > 0) out.push({ id: 'forest_stew', n: b.stew });
  for (const k of Object.keys(P)) if (P[k] > 0 && ITEMS[k] && !ITEMS[k].potion) out.push({ id: k, n: P[k] });
  for (const k of Object.keys(P)) if (P[k] > 0 && ITEMS[k] && ITEMS[k].potion) out.push({ id: k, n: P[k] });
  return out;
}
/** Gear in the bag that is not worn: [{ id }] (what the child owns minus the three worn pieces). */
export const spareGear = (profile) => { const b = bag(profile); return b.owned.filter((id) => ITEMS[id] && b[ITEMS[id].slot] !== id); };
/** Quick slots 5-8: item ids (or ''). */
export const quick = (profile) => { const b = bag(profile); if (!Array.isArray(b.quick)) b.quick = ['', '', '', '']; return b.quick; };
export function setQuick(profile, i, id) {
  const q = quick(profile); if (i < 0 || i > 3) return false;
  if (id && !(ITEMS[id] && ITEMS[id].slot === 'food')) return false;
  if (id) for (let k = 0; k < 4; k++) if (q[k] === id) q[k] = '';      // one slot per item
  q[i] = id || ''; return true;
}
/** Uses one of an item from the bag. hpMax: the health cap. Mana comes from core/skills.js. Returns { ok, heal, mana, why }. */
export function useItem(profile, id, hpMax) {
  const it = ITEMS[id]; if (!it || it.slot !== 'food') return { ok: false, why: 'none' };
  if (foodCount(profile, id) <= 0) return { ok: false, why: 'empty' };
  const hp = profile.stats.hp ?? hpMax;
  if (it.mana) { const max = powers(profile).mpMax, now = mpOf(profile); if (now >= max) return { ok: false, why: 'full' }; const got = Math.min(max - now, it.mana); take(profile, id); restoreMp(profile, got); return { ok: true, heal: 0, mana: got }; }
  if (hp >= hpMax) return { ok: false, why: 'full' };
  take(profile, id); const after = Math.min(hpMax, hp + it.heal); profile.stats.hp = after; return { ok: true, heal: after - hp, mana: 0 };
}
function take(profile, id) { const b = bag(profile); if (id === 'bread') b.food -= 1; else if (id === 'forest_stew') b.stew -= 1; else pantry(b)[id] -= 1; }
export const useQuick = (profile, i, hpMax) => { const id = quick(profile)[i]; return id ? { ...useItem(profile, id, hpMax), id } : { ok: false, why: 'none' }; };
/** Elite monsters (tougher kinds) and bosses drop rare gear, rarely: 5% an elite kill, 25% a boss's first defeat, 12% after that. */
export const LOOT = { elite: 0.05, boss: 0.25, bossAgain: 0.12 };
export const isElite = (kind) => !!(MONSTERS[kind] && MONSTERS[kind].elite);
/** Rolls a rare drop for a defeated monster. def: the monster or boss definition; first: the boss's first defeat. Returns an item id or null. */
export function lootRoll(profile, def, first = false, rnd = Math.random) {
  const boss = !!def.hp && !!def.flag, chance = boss ? (first ? LOOT.boss : LOOT.bossAgain) : isElite(def.id || def.kind) ? LOOT.elite : 0;
  if (!chance || rnd() >= chance) return null;
  const b = bag(profile), lv = profile.stats.level, pool = Object.keys(ITEMS).filter((id) => ITEMS[id].rare && ITEMS[id].level <= lv + 3 && !b.owned.includes(id));
  return pool.length ? pool[Math.floor(rnd() * pool.length) % pool.length] : null;
}
/** Rare clothes and jewellery that elites and bosses may drop besides gear (20/11): 3% an elite kill, 35% a boss's first defeat, 15% after that. */
export const CLOTH_LOOT = [{ kind: 'tiara', color: 'gold' }, { kind: 'necklace', color: 'purple' }, { kind: 'earrings', color: 'blue' }, { kind: 'gown', color: 'purple' }, { kind: 'aodai', color: 'red' }, { kind: 'jacket', color: 'black' }, { kind: 'hoodie', color: 'pink' }, { kind: 'hairclip', color: 'pink' }];
export function lootCloth(profile, def, first = false, rnd = Math.random, owned = () => false) {
  const boss = !!def.hp && !!def.flag, chance = boss ? (first ? 0.35 : 0.15) : isElite(def.id || def.kind) ? 0.03 : 0;
  if (!chance || rnd() >= chance) return null;
  const pool = CLOTH_LOOT.filter((c) => !owned(c)); return pool.length ? pool[Math.floor(rnd() * pool.length) % pool.length] : null;
}
/** Adds a dropped piece to the bag (not worn: the child decides). */
export function giveLoot(profile, id) { const b = bag(profile); if (!ITEMS[id] || b.owned.includes(id)) return false; b.owned.push(id); return true; }
export const shopList = (seller) => Object.entries(ITEMS).filter(([, it]) => it.seller === seller).map(([id]) => id);

// ---------------------------------------------------------------- hunting quests and the boss
/** English lines are original and short; grades 8-9 get longer sentences with the same job. */
export const HUNTS = [      // (26/11) the names follow the models the child really sees; one job for every ground, easy to hard
  { kind: 'slime', need: 3, gold: 20, exp: 40, en: { easy: 'Please defeat three water slimes. They are eating my carrots!', hard: "Could you get rid of three water slimes? They've been eating my carrots all week." } },
  { kind: 'bunny', need: 4, gold: 20, exp: 40, en: { easy: 'Snap flowers are biting our shoes! Please stop four of them.', hard: "Four snap flowers keep biting travellers' shoes by the meadow path. Could you stop them?" } },
  { kind: 'goblin', need: 4, gold: 40, exp: 90, en: { easy: 'Shadow wolves are scaring the sheep. Please chase away four!', hard: "Four shadow wolves have been scaring the sheep at night. Could you chase them away? Fire works well on ice!" } },
  { kind: 'red', need: 5, gold: 35, exp: 70, en: { easy: 'Five red slimes are near the river. Please stop them!', hard: "Five red slimes have been seen near the river. Would you mind stopping them?" } },
  { kind: 'imp', need: 4, gold: 60, exp: 150, en: { easy: 'Magma crystals are burning the grass. Please break four!', hard: "Some magma crystals keep setting the grass on fire in the east field. Would you break four of them? Wind blows fire out!" } },
  { kind: 'golem', need: 1, gold: 60, exp: 120, en: { easy: 'A big lava golem is east of the orchard. Be careful!', hard: "A lava golem is standing east of the orchard. It's dangerous, so please be careful!" } },
];
/** The Forest of Memories (last chapter of Map 1) has its own board by the forest entrance, with its own jobs (17/11, retuned 19/11). */
export const FOREST_HUNTS = [
  { kind: 'bat', need: 3, gold: 40, exp: 150, en: { easy: 'Shadow bats are flying over the path. Please chase away three of them!', hard: "Three shadow bats keep scaring travellers on the path. Could you chase them away?" } },
  { kind: 'bat', need: 5, gold: 65, exp: 260, en: { easy: 'Oh no, more bats are coming! Can you chase away five?', hard: "The bats have come back with their friends. Could you chase away five of them?" } },      // (23/12, turn 149) before the mushrooms: they are level-16 elites, she is level 10
  { kind: 'shroom', need: 2, gold: 55, exp: 200, en: { easy: 'Two giant mushrooms are east of the old tree. Please stop them!', hard: "Two giant mushrooms have been stamping around east of the old tree. Would you mind stopping them?" } },
  { kind: 'shroom', need: 4, gold: 90, exp: 360, en: { easy: 'Four giant mushrooms are in the forest. Be brave!', hard: "Four giant mushrooms are hiding among the trees. You'll need to be brave!" } },
  { kind: 'wisp', need: 3, gold: 80, exp: 300, en: { easy: 'Storm wisps are flickering over the trees. Please chase away three!', hard: "Three storm wisps keep flickering over the trees and frightening the deer. Could you chase them away? Wind slows them down!" } },
  { kind: 'fox', need: 3, gold: 90, exp: 340, en: { easy: 'Ember foxes are running through the camp. Please stop three!', hard: "Some ember foxes keep running through the camp and singeing our blankets. Would you stop three of them? Ice cools them down!" } },
  { kind: 'orc', need: 3, gold: 100, exp: 420, en: { easy: 'Elder treants are crushing our tents. Please stop three!', hard: "Three elder treants keep stomping on our tents at night. Could you stop them? Thunder beats wind!" } },
];
/** Map 2 (Sunny Harbour) board: crabs, jellyfish and pirates (18/11). */
export const HARBOR_HUNTS = [
  { kind: 'crab', need: 3, gold: 70, exp: 320, en: { easy: 'Beach crabs are pinching the fishermen. Please chase away three of them!', hard: "The beach crabs keep pinching the fishermen's toes. Could you chase three of them away?" } },
  { kind: 'jelly', need: 3, gold: 90, exp: 420, en: { easy: 'Purple jellyfish are floating near the rocks. Please stop three!', hard: "Glowing jellyfish are drifting near the rocks and scaring the swimmers. Would you mind stopping three of them?" } },
  { kind: 'pirate', need: 2, gold: 120, exp: 560, en: { easy: 'Two little pirates are stealing fish by the lighthouse!', hard: "Two little pirates have been stealing fish near the lighthouse. Please put a stop to it!" } },
  { kind: 'crab', need: 5, gold: 130, exp: 650, en: { easy: 'More crabs came with the tide. Can you defeat five?', hard: "The tide has brought a big group of crabs onto the beach. Could you defeat five of them?" } },
  { kind: 'gull', need: 3, gold: 140, exp: 700, en: { easy: 'Storm gulls are stealing our fish! Please chase away three.', hard: "Three storm gulls keep diving down and stealing the fishermen's lunch. Could you chase them away? Thunder works well on them!" } },
  { kind: 'pirate', need: 4, gold: 190, exp: 900, en: { easy: 'Four pirates are hiding near the rocks. Be brave!', hard: "Four pirates are hiding among the rocks. You'll need to be brave!" } },
];
// (24/11) the pay of a job follows the monsters it asks for: the EXP and the gold they would give, a little more for the trouble
for (const list of [HUNTS, FOREST_HUNTS, HARBOR_HUNTS]) for (const h of list) { const m = MONSTERS[h.kind]; h.exp = Math.round(m.exp * h.need * HUNT_PAY); h.gold = Math.round(m.gold * h.need * 1.6 / 5) * 5 || 5; }
/** (26/11) Maps 4-7: three jobs on each land's board; the hard line (grades 8-9) is a longer sentence with the same job. */
const J = (kind, need, easy, hard) => ({ kind, need, gold: 0, exp: 0, en: { easy, hard } });
export const LAND_HUNTS = {
  desert: [
    J('spark', 5, 'Spark cacti are burning the camel food. Please stop five!', "Five spark cacti keep setting the camels' hay on fire. Could you stop them before the caravan leaves?"),
    J('scorpion', 5, 'Sand scorpions hide near the well. Please chase away five!', "Sand scorpions have been hiding near the well, so nobody dares to fetch water. Would you chase five of them away?"),
    J('djinn', 4, 'Dust djinns blow sand over the road. Please stop four!', "Four dust djinns keep covering the temple road with sand. Could you stop them? Thunder beats wind!"),
    J('dino', 2, 'Two fire dinos guard the old road. Be careful!', "Two fire dinos are guarding the old road to the temple. They are strong, so be careful!"),
  ],
  mountain: [
    J('icebunny', 5, 'Snow bunnies are eating our winter carrots. Please stop five!', "The snow bunnies have eaten nearly all our winter carrots. Could you chase five of them away?"),
    J('seal', 5, 'Frost seals froze the fishing hole. Please chase away five!', "Five frost seals have frozen the fishing hole again. Would you mind chasing them away? Fire melts ice!"),
    J('yeti', 4, 'Yetis throw snowballs at the lodge! Please stop four.', "Some yetis keep throwing huge snowballs at the lodge windows. Could you stop four of them?"),
    J('icegolem', 2, 'Two ice golems block the summit path. Be brave!', "Two ice golems are blocking the path to the summit gate. You will need to be brave!"),
  ],
  ruins: [
    J('ghost', 5, 'Thunder ghosts scare the diggers. Please chase away five!', "Thunder ghosts keep frightening the diggers at night. Could you chase five of them away?"),
    J('moonfox', 5, 'Moon foxes took our maps. Please catch five!', "The moon foxes have run off with our old maps. Would you catch five of them?"),
    J('wraith', 4, 'Hush wraiths whisper near the broken tower. Please stop four!', "Four hush wraiths are whispering near the broken tower, and the books are losing their words. Please stop them!"),
    J('turtle', 2, 'Two stone turtles sleep on the road. Wake them gently… with your sword!', "Two stone turtles have fallen asleep in the middle of the west road. Could you move them on? Ice works well on thunder!"),
  ],
  sky: [
    J('skybird', 5, 'Wind birds stole the bell ropes. Please catch five!', "The wind birds have stolen the ropes of the wind bells. Could you catch five of them?"),
    J('squid', 5, 'Cloud squids spray ink on the clouds. Please stop five!', "Five cloud squids keep spraying ink all over the white clouds. Would you mind stopping them? Fire works well on ice!"),
    J('sunfox', 4, 'Sun foxes are too hot for the garden. Please chase away four!', "Some sun foxes are drying out the star garden. Could you chase four of them away? Ice cools them down!"),
    J('stormgolem', 2, 'Two storm golems guard the arena road. Be brave!', "Two storm golems are guarding the road to the Sun Arena. You'll need all your courage!"),
  ],
  // (26/11, turn 63) maps 8-12
  fairy: [
    J('pixie', 5, 'Firefly pixies pinch the dancers. Please chase away five!', "The firefly pixies kept pinching the dancers at last night's festival. Could you chase five of them away?"),
    J('snapper', 5, 'Petal snappers ate the festival flags. Please stop five!', "Five petal snappers have eaten the flags for the fairy games. Would you mind stopping them? Thunder beats wind!"),
    J('sporeling', 4, 'Hopping mushrooms jump on the game field. Please stop four!', "Some hopping mushrooms keep jumping all over the game field, so nobody can play. Could you stop four of them?"),
    J('thorn', 2, 'Two thorn treants block the garden road. Be brave!', "Two thorn treants are blocking the road to the Thorn Garden. You will need to be brave!"),
  ],
  volcano: [
    J('shard', 5, 'Ash beetles are crawling into the camp. Please stop five!', "Ash beetles were crawling into the camp while we were sleeping. Could you stop five of them?"),
    J('lavafox', 5, 'Lava foxes burn our ropes. Please chase away five!', "The lava foxes have burnt nearly all our climbing ropes. Would you chase five of them away? Ice cools them down!"),
    J('ashbat', 4, 'Ash bats fly over the road. Please stop four!', "Four ash bats were circling over the road when the last traveller came. Could you stop them?"),
    J('titanling', 2, 'Two lava golems stand by the Fire Gate. Be careful!', "Two lava golems are standing by the Fire Gate. They are very strong, so be careful!"),
  ],
  crystal: [
    J('cavebat', 5, 'Cave bats put out our lamps. Please chase away five!', "The cave bats keep putting out the miners' lamps. Could you chase five of them away?"),
    J('gemslime', 5, 'Gem crabs are eating the crystals. Please stop five!', "Five gem crabs are eating the small crystals before we can dig them out. Would you mind stopping them?"),
    J('echo', 4, 'Echo crystals repeat every word, too loudly! Please break four.', "Some echo crystals repeat everything we say so loudly that the tunnels shake. Could you break four of them?"),
    J('gemgolem', 2, 'Two crystal golems guard the hollow. Be brave!', "Two crystal golems are guarding the way to the Dragon's Hollow. You'll need all your courage!"),
  ],
  city: [
    J('drone', 5, 'Spark drones are buzzing round the station. Please stop five!', "Five spark drones are buzzing round the Sky Station and scaring the passengers. Could you stop them?"),
    J('wheelbot', 5, 'Wheel bots race on the pavement. Please catch five!', "The wheel bots have been racing along the pavements all day. Would you catch five of them? Thunder beats wind!"),
    J('boxbot', 4, 'Box bots are stacking boxes on the avenue. Please stop four!', "Four box bots keep piling boxes in the middle of the avenue. Could you stop them before the sky train arrives?"),
    J('guardbot', 2, 'Two guard bots block the control centre. Be careful!', "Two guard bots are blocking the door of the control centre. They are the strongest robots in the city, so be careful!"),
  ],
  dream: [
    J('nightbat', 5, 'Grumpy clouds are waking the sleepers. Please chase away five!', "The grumpy clouds keep thundering at everybody who is trying to sleep. Could you chase five of them away?"),
    J('dreamfox', 5, 'Dream foxes steal the pillows. Please catch five!', "The dream foxes have stolen most of the pillows from the Pillow Garden. Would you catch five of them?"),
    J('shade', 4, 'Whisper shades take the good dreams. Please stop four!', "Four whisper shades are taking the good dreams and leaving bad ones. Please stop them!"),
    J('nightgolem', 2, 'Two nightmare golems guard the Silent Door. Be brave!', "Two nightmare golems are guarding the Silent Door of the Star Castle. This is the last road, so be brave!"),
  ],
};
/**
 * (01/12, review step 4.4) Two of the four jobs on every land's board are not "beat N of <name>". The board DESCRIBES the monster in
 * English (its element, its level, where it lives) and never names it, in English or in Vietnamese: the child has to read.
 *   fetch: the described monsters carry something of the town's; each one beaten gives one back with chance `drop` (and surely
 *          after two that had nothing); the job wants `need` of them.
 *   spot : find the described monster, beat `need` of them, then tell the board which monster it was (three names to choose from).
 * They take the places of the second and third job and keep those jobs' monsters, so a save in the middle of a job goes on.
 */
const F = (kind, item, vi, easy, hard) => ({ kind, type: 'fetch', need: 3, drop: 0.6, item: { en: item, vi }, gold: 0, exp: 0, en: { easy, hard } });
const S = (kind, easy, hard) => ({ kind, type: 'spot', need: 3, gold: 0, exp: 0, en: { easy, hard } });
export const LAND_READ = {
  desert: [
    F('scorpion', 'spice bag', 'túi gia vị', 'Someone took three spice bags from the bazaar! The thief is a fire monster. It is level 21 and it lives in the south-west. Please bring the bags back.', 'Three spice bags have disappeared from the bazaar. The thieves are fire monsters of level 21 that live in the south-west of the desert. Could you bring the bags back?'),
    S('djinn', 'Something blows sand over the road! It is a wind monster. It is level 23 and it lives in the north-west. Find it and stop three.', 'Something keeps covering the temple road with sand. It is a wind monster of level 23 that lives in the north-west of the desert. Could you find it and stop three of them?'),
  ],
  mountain: [
    F('seal', 'fishing net', 'lưới đánh cá', 'Our fishing nets are gone! An ice monster took them. It is level 26 and it lives in the south-east. Please bring back three nets.', 'Somebody has taken our fishing nets. We think it was the level 26 ice monsters that live in the south-east of the peaks. Would you bring three nets back?'),
    S('yeti', 'Something throws snowballs at the lodge! It is an ice monster. It is level 28 and it lives in the east. Find it and stop three.', 'Something has been throwing huge snowballs at our windows. It is a level 28 ice monster that lives in the east of the peaks. Could you find it and stop three of them?'),
  ],
  ruins: [
    F('moonfox', 'old map', 'tấm bản đồ cũ', 'Three old maps are missing! The thief is an ice monster. It is level 31 and it lives in the south-west. Please find the maps.', "Three of Professor Ada's old maps are missing. The thieves are ice monsters of level 31 that hide in the south-west of the ruins. Could you find the maps?"),
    S('wraith', 'Who whispers in the old streets at night? It is a wind monster. It is level 32 and it lives in the east. Find it and stop three.', 'Somebody whispers in the old streets at night. It is a wind monster of level 32 that lives in the east of the ruins. Could you find it and stop three of them?'),
  ],
  sky: [
    F('squid', 'ink bottle', 'lọ mực', 'Who took the ink bottles? It is an ice monster. It is level 37 and it lives in the south-east. Please bring back three bottles.', 'Three ink bottles have been stolen from the sky school. The thieves are level 37 ice monsters that float in the south-east of the island. Could you get them back?'),
    S('sunfox', 'Something is too hot for our garden! It is a fire monster. It is level 39 and it lives in the west. Find it and chase away three.', 'The flowers in the sky garden are drying up because of a fire monster. It is level 39 and it lives in the west of the island. Could you find it and chase three away?'),
  ],
  fairy: [
    F('snapper', 'festival flag', 'lá cờ lễ hội', 'The festival flags are gone! A wind monster took them. It is level 46 and it lives in the south-east. Please bring back three flags.', 'Three festival flags were taken last night. We believe the level 46 wind monsters in the south-east of the isle have them. Would you bring them back before the games begin?'),
    S('sporeling', 'Something jumps on the game field! It is a wind monster. It is level 48 and it lives in the north-west. Find it and stop three.', 'Something keeps jumping on the game field and spoiling the races. It is a level 48 wind monster that lives in the north-west of the isle. Could you find it and stop three of them?'),
  ],
  volcano: [
    F('lavafox', 'rope', 'cuộn dây thừng', 'We lost three ropes! The thief is a fire monster. It is level 51 and it lives in the south-west. Please bring the ropes back.', 'Three of our ropes were taken while we were sleeping. The thieves are fire monsters of level 51 that live in the south-west of the valley. Could you bring them back?'),
    S('ashbat', 'Something flies over the road at night! It is a wind monster. It is level 52 and it lives in the west. Find it and stop three.', 'Travellers say that something flies low over the road at night. It is a wind monster of level 52 that lives in the west of the valley. Could you find it and stop three of them?'),
  ],
  crystal: [
    F('gemslime', 'blue crystal', 'viên pha lê xanh', 'Three blue crystals are missing! An ice monster has them. It is level 56 and it lives in the south-east. Please bring them back.', "Three blue crystals have gone from Flint's shop. The level 56 ice monsters that live in the south-east of the cave are carrying them. Would you bring them back?"),
    S('echo', 'Something repeats every word, too loudly! It is an ice monster. It is level 58 and it lives in the west. Find it and break three.', 'Something in the cave repeats every word we say, far too loudly. It is a level 58 ice monster that lives in the west of the cave. Could you find it and break three of them?'),
  ],
  city: [
    F('wheelbot', 'battery', 'cục pin', 'Three batteries are missing! The thief is a wind machine. It is level 61 and it lives in the south-west. Please bring the batteries back.', 'Three batteries have been taken from the station. The thieves are wind machines of level 61 that race in the south-west of the city. Could you bring the batteries back?'),
    S('boxbot', 'Something is piling up crates on the avenue! It is a fire machine. It is level 62 and it lives in the east. Find it and stop three.', 'The avenue is blocked because something keeps piling up crates there. It is a fire machine of level 62 that works in the east of the city. Could you find it and stop three of them?'),
  ],
  dream: [
    F('dreamfox', 'pillow', 'chiếc gối', 'Three pillows are missing! The thief is an ice monster. It is level 66 and it lives in the south-west. Please bring the pillows back.', 'Three pillows have disappeared, so the sleepers cannot rest. The thieves are level 66 ice monsters that live in the south-west of the kingdom. Could you bring the pillows back?'),
    S('shade', 'Something takes the good dreams! It is a wind monster. It is level 67 and it lives in the east. Find it and stop three.', 'Somebody has been taking the good dreams from the sleepers. It is a wind monster of level 67 that lives in the east of the kingdom. Could you find it and stop three of them?'),
  ],
};
for (const [land, [f, s]] of Object.entries(LAND_READ)) { LAND_HUNTS[land][1] = f; LAND_HUNTS[land][2] = s; }
/** (02/12, turn 93) The first three maps get reading jobs too, late in their lists (the first jobs stay "beat N of <name>": a beginner
 *  learns the board with them): one in the village, two in the forest, two in the harbour. Same two kinds, same rules. */
export const EARLY_READ = {
  village: { 4: S('imp', 'Something is burning the grass! It is a fire monster. It is level 5 and it lives in the east. Find it and break three.', 'Something keeps burning the grass beyond the orchard. It is a fire monster of level 5 that lives in the east of the valley. Could you find it and break three of them?') },
  forest: {
    4: F('wisp', 'lantern', 'chiếc đèn lồng', 'Three lanterns are missing from the camp! The thief is a thunder monster. It is level 12 and it lives in the south. Please bring the lanterns back.', 'Three lanterns have gone from the camp. The thieves are thunder monsters of level 12 that live in the south of the forest. Could you bring the lanterns back?'),
    5: S('fox', 'Something runs through the camp at night! It is a fire monster. It is level 14 and it lives in the north-west. Find it and stop three.', 'Something has been running through the camp at night and burning the ropes. It is a level 14 fire monster that lives in the north-west of the forest. Could you find it and stop three of them?'),
  },
  harbor: {
    3: F('crab', 'fishing hook', 'lưỡi câu', 'Three fishing hooks are missing! The thief is an ice monster. It is level 5 and it lives in the south. Please bring the hooks back.', 'Three fishing hooks have disappeared from the pier. The thieves are ice monsters of level 5 that live in the south of the harbour. Could you bring them back?'),
    4: S('gull', 'Something is stealing our fish! It is a wind monster. It is level 8 and it lives in the north. Find it and chase away three.', 'Something keeps stealing fish from our baskets. It is a wind monster of level 8 that lives in the north of the harbour. Could you find it and chase three away?'),
  },
};
for (const [list, jobs] of [[HUNTS, EARLY_READ.village], [FOREST_HUNTS, EARLY_READ.forest], [HARBOR_HUNTS, EARLY_READ.harbor]]) for (const [k, q] of Object.entries(jobs)) {
  const m = MONSTERS[q.kind], n0 = q.type === 'fetch' ? q.need / q.drop : q.need, n = n0 * 1.25; q.exp = Math.round(m.exp * n0 * 2.5 * HUNT_PAY);      // (23/12, turn 149) the pay of a reading job as on maps 4-12 (law (ax)); an old formula gave a tenth of it
  q.gold = Math.round(m.gold * n * 1.6 / 5) * 5 || 5; list[Number(k)] = q;
}
// a job that makes the child read pays a quarter more; a fetch job is paid for the monsters it takes on average (need / drop)
for (const list of Object.values(LAND_HUNTS)) for (const h of list) { const m = MONSTERS[h.kind], n = (h.type === 'fetch' ? h.need / h.drop : h.need) * (h.type ? 2.5 : 1); h.exp = Math.round(m.exp * n * HUNT_PAY); h.gold = Math.round(m.gold * n * 1.6 / 5) * 5 || 5; }
/** (23/12, point 36 of docs/RA_SOAT_MAT_TRE_EM.md) A board that had been worked through began again with the same texts and the same answers.
 *  Every job has a SECOND text, shown every other time the board goes round: the same monster and the same number (so a job in hand goes on),
 *  another story, for a fetch job another thing to bring back, and for a reading job other words for the place. `at` says what those words
 *  claim, [how, landmark id]: 'near' it, 'past' it (seen from the board) or a wind, 'west' of it; tests/unit.test.mjs measures it on the map. */
const T = (easy, hard) => ({ en: { easy, hard } });
const TF = (item, vi, at, easy, hard) => ({ item: { en: item, vi }, at, en: { easy, hard } });
const TS = (at, easy, hard) => ({ at, en: { easy, hard } });
export const SECOND = {
  village: [
    T('The water slimes are back in my garden. Please defeat three!', 'The water slimes are back, and now they are sitting on my cabbages. Could you get rid of three of them?'),
    T('Watch your feet! Four snap flowers are hungry again. Please stop them.', 'The snap flowers are hungry again, and they have eaten my new shoes. Could you stop four of them before they eat my hat?'),
    T('The shadow wolves sang all night. Please chase away four!', 'The shadow wolves sang to the moon all night, so nobody could sleep. Could you chase four of them away? Fire works well on ice!'),
    T('Red slimes are jumping on our picnic. Please stop five!', 'We wanted to have a picnic, but red slimes keep jumping on the blanket. Would you mind stopping five of them?'),
    TS(['past', 'orchard'], "The farmer's hay is burning! It was a fire monster. It is level 5 and it lives in the east, past the orchard. Find it and break three.", "Somebody set the farmer's hay on fire last night. It was a fire monster of level 5 that lives in the east of the valley, past the orchard. Could you find it and break three of them?"),
    T('The lava golem is back, east of the orchard. Please be careful!', 'The lava golem has come back to its old place, east of the orchard. Could you stop it again? Please be careful!'),
  ],
  forest: [
    T('Shadow bats are sleeping in our tents. Please chase away three!', 'We opened our tents this morning and found shadow bats asleep inside. Could you chase three of them away?'),
    T('The bats are having a party over the path. Can you chase away five?', 'The bats were so noisy last night that nobody in the camp could sleep. Could you chase away five of them?'),
    T('Two giant mushrooms are dancing in the east. The ground is shaking! Please stop them.', 'Two giant mushrooms are dancing in the east of the forest, and the ground shakes at every step. Would you mind stopping them?'),
    T('The giant mushrooms are growing again. Can you stop four?', 'It rained last night, so the giant mushrooms have grown again. Do you think you can stop four of them?'),
    TF('blanket', 'tấm chăn', ['near', 'camp'], 'Our campers are cold! Someone took three blankets. The thief is a thunder monster. It is level 12 and it lives in the south, near the camp. Please bring the blankets back.', 'Our campers could not sleep because three blankets had gone. The thieves are thunder monsters of level 12 that live in the south of the forest, not far from the camp. Could you bring the blankets back?'),
    TS(['near', 'ruins'], 'Who burnt the signs on the path? It was a fire monster. It is level 14 and it lives in the north-west, near the ruins. Find it and stop three.', 'Somebody has burnt the wooden signs on the path, so travellers are getting lost. It is a level 14 fire monster that lives in the north-west of the forest, close to the ruins. Could you find it and stop three of them?'),
    T('Elder treants are walking on our flowers. Please stop three!', 'The elder treants never look down, and they have walked on all our flowers. Could you stop three of them? Thunder beats wind!'),
  ],
  harbor: [
    T('Beach crabs are hiding in our shoes! Please chase away three.', 'Never leave your shoes on the sand: the beach crabs are hiding in them again. Could you chase three of them away?'),
    T('Glowing jellyfish are in the west of the harbour. We cannot swim there! Please stop three.', 'Nobody can swim in the west of the harbour, because glowing jellyfish are floating there. Would you mind stopping three of them?'),
    T('Two little pirates took the flag of our ship! Please stop them.', 'Two little pirates have taken the flag of our ship, and now they are playing with it. Please put a stop to it!'),
    TF('lunch box', 'hộp cơm trưa', ['past', 'market'], 'Someone took three lunch boxes from our boats! The thief is an ice monster. It is level 5 and it lives in the south, past the fish market. Please bring the boxes back.', 'The sailors are hungry because three lunch boxes have gone from their boats. The thieves are ice monsters of level 5 that live in the south of the harbour, beyond the fish market. Could you bring the boxes back?'),
    TS(['past', 'lighthouse'], "Something took Captain Mira's hat! It is a wind monster. It is level 8 and it lives in the north, past the lighthouse. Find it and chase away three.", "Something flew down and took Captain Mira's hat right off her head. It is a wind monster of level 8 that lives in the north of the harbour, beyond the lighthouse. Could you find it and chase three away?"),
    T('Four little pirates want to take our ship. Be brave!', "Four little pirates are planning to take our ship tonight. You'll need to be brave to stop them!"),
  ],
  desert: [
    T('Spark cacti are burning the road signs. Please stop five!', 'The spark cacti have burnt the road signs, so the traders keep getting lost. Could you stop five of them?'),
    TF('water bottle', 'bình nước', ['west', 'inn'], 'The travellers are thirsty! Someone took three water bottles. The thief is a fire monster. It is level 21 and it lives in the south-west, west of the inn. Please bring the bottles back.', 'The travellers are very thirsty because three water bottles have gone. The thieves are fire monsters of level 21 that live in the south-west of the desert, to the west of the inn. Could you bring the bottles back?'),
    TS(['near', 'ruins'], 'Something blew our tents away! It is a wind monster. It is level 23 and it lives in the north-west, near the ruins. Find it and stop three.', 'Something blew our tents away while we were having lunch. It is a wind monster of level 23 that lives in the north-west of the desert, close to the ruins. Could you find it and stop three of them?'),
    T('Two fire dinos are running after our camels. Be careful!', 'Two fire dinos keep running after our camels, and the poor animals are tired. They are strong, so be careful!'),
  ],
  mountain: [
    T('Snow bunnies are digging holes in the path. Please stop five!', 'The snow bunnies have dug so many holes that people keep falling over on the path. Could you chase five of them away?'),
    TF('warm scarf', 'chiếc khăn ấm', ['near', 'tower'], 'Someone took three warm scarves from the lodge! The thief is an ice monster. It is level 26 and it lives in the south-east, near the watchtower. Please bring the scarves back.', 'Three warm scarves have disappeared from the lodge, and our guests are cold. The thieves are ice monsters of level 26 that live in the south-east of the peaks, not far from the watchtower. Would you bring the scarves back?'),
    TS(['past', 'tower'], 'Who broke our sledge? It was an ice monster. It is level 28 and it lives in the east, past the watchtower. Find it and stop three.', 'Somebody big and heavy sat on our best sledge and broke it. It was a level 28 ice monster that lives in the east of the peaks, beyond the watchtower. Could you find it and stop three of them?'),
    T('Two ice golems are throwing ice at the travellers. Be brave!', 'Two ice golems are throwing big blocks of ice at the travellers. You will need to be brave to stop them!'),
  ],
  ruins: [
    T('Thunder ghosts hide our tools every night. Please chase away five!', 'Every morning our tools are in a different place, because the thunder ghosts play with them at night. Could you chase five of them away?'),
    TF('old key', 'chiếc chìa khoá cũ', ['west', 'gate'], 'Three old keys are missing, so we cannot open the doors! The thief is an ice monster. It is level 31 and it lives in the south-west, west of the old gate. Please find the keys.', 'We cannot open the doors of the library because three old keys are missing. The thieves are ice monsters of level 31 that hide in the south-west of the ruins, to the west of the old gate. Could you find the keys?'),
    TS(['near', 'tower'], 'Who puts out our lamps at night? It is a wind monster. It is level 32 and it lives in the east, near the fallen tower. Find it and stop three.', 'Somebody puts out our lamps every night, just when we start reading. It is a wind monster of level 32 that lives in the east of the ruins, close to the fallen tower. Could you find it and stop three of them?'),
    T('Two stone turtles are sitting on our maps. Please move them!', 'Two stone turtles sat down on our maps an hour ago, and they are too heavy to lift. Could you move them? Ice works well on thunder!'),
  ],
  sky: [
    T('Wind birds are singing at midnight. Please catch five!', 'The wind birds have started singing at midnight, so the whole palace is awake. Could you catch five of them?'),
    TF('kite', 'con diều', ['near', 'belltower'], 'Someone took three kites from the children! The thief is an ice monster. It is level 37 and it lives in the south-east, near the bell tower. Please bring the kites back.', 'The children cannot play because three of their kites have been stolen. The thieves are level 37 ice monsters that float in the south-east of the island, not far from the bell tower. Could you get them back?'),
    TS(['past', 'lookout'], 'Something burnt our bread at the picnic! It is a fire monster. It is level 39 and it lives in the west, past the lookout. Find it and chase away three.', 'Something ran through our picnic and burnt all the bread. It is a fire monster of level 39 that lives in the west of the island, beyond the lookout. Could you find it and chase three away?'),
    T('Two storm golems are too loud. The babies cannot sleep! Be brave.', "Two storm golems are making so much noise that the babies cannot sleep. You'll need all your courage to stop them!"),
  ],
  fairy: [
    T('Firefly pixies are hiding the dancing shoes. Please chase away five!', 'The firefly pixies think it is funny to hide our dancing shoes before every show. Could you chase five of them away?'),
    TF('silver bell', 'chiếc chuông bạc', ['near', 'mill'], 'Three silver bells are gone! A wind monster took them. It is level 46 and it lives in the south-east, near the windmill. Please bring back three bells.', 'We cannot start the music because three silver bells are missing. We believe the level 46 wind monsters in the south-east of the isle, close to the windmill, have them. Would you bring them back?'),
    TS(['past', 'flower'], 'Something is eating our cakes! It is a wind monster. It is level 48 and it lives in the north-west, past the giant flower. Find it and stop three.', 'Something jumps onto the tables at night and eats all our cakes. It is a level 48 wind monster that lives in the north-west of the isle, beyond the giant flower. Could you find it and stop three of them?'),
    T('Two thorn treants are standing on the running track. Be brave!', 'Two thorn treants are standing in the middle of the running track, and they do not want to move. You will need to be brave!'),
  ],
  volcano: [
    T('Ash beetles are eating our boots. Please stop five!', 'We left our boots outside, and the ash beetles were eating them all night. Could you stop five of them?'),
    TF('helmet', 'mũ bảo hộ', ['west', 'forge'], 'We cannot climb! Someone took three helmets. The thief is a fire monster. It is level 51 and it lives in the south-west, west of the forge. Please bring the helmets back.', 'We cannot climb safely because three of our helmets were taken last night. The thieves are fire monsters of level 51 that live in the south-west of the valley, to the west of the forge. Could you bring them back?'),
    TS(['past', 'forge'], 'Something wakes us every night with its noisy wings! It is a wind monster. It is level 52 and it lives in the west, past the forge. Find it and stop three.', 'While we were sleeping, something with noisy wings was flying round our tents. It is a wind monster of level 52 that lives in the west of the valley, beyond the forge. Could you find it and stop three of them?'),
    T('Two lava golems are playing football with big rocks. Be careful!', 'Two lava golems were playing football with rocks as big as houses this morning. They are very strong, so be careful!'),
  ],
  crystal: [
    T('Cave bats are sleeping on our washing. Please chase away five!', 'The cave bats like to sleep on our clean washing, so we have to wash it again. Could you chase five of them away?'),
    TF('silver spoon', 'chiếc thìa bạc', ['east', 'camp'], "Someone took three silver spoons from the kitchen! The thief is an ice monster. It is level 56 and it lives in the south-east, east of the miners' camp. Please bring them back.", "The miners are eating soup with their hands because three silver spoons are missing. The level 56 ice monsters that live in the south-east of the cave, to the east of the miners' camp, have them. Would you bring them back?"),
    TS(['past', 'tunnel'], 'Something calls our names all night! It is an ice monster. It is level 58 and it lives in the west, past the tunnel. Find it and break three.', 'We say one name, and something calls it back ten times. It is a level 58 ice monster that lives in the west of the cave, beyond the tunnel. Could you find it and break three of them?'),
    T('Two crystal golems are standing on our railway. Be brave!', "Two crystal golems are standing on the railway, so the miners cannot move their stones. You'll need all your courage!"),
  ],
  city: [
    T('Spark drones are turning the street lights off. Please stop five!', 'The spark drones keep turning the street lights on and off, and nobody can sleep. Could you stop five of them?'),
    TF('train ticket', 'vé tàu', ['west', 'station'], 'Three train tickets are missing! The thief is a wind machine. It is level 61 and it lives in the south-west, west of the station. Please bring the tickets back.', 'Three passengers cannot travel because somebody has taken their train tickets. The thieves are wind machines of level 61 that race in the south-west of the city, to the west of the station. Could you bring the tickets back?'),
    TS(['past', 'port'], "Something put everybody's bags in one big pile! It is a fire machine. It is level 62 and it lives in the east, past the spaceport. Find it and stop three.", "The passengers cannot find their bags, because something has put them all in one huge pile. It is a fire machine of level 62 that works in the east of the city, beyond the spaceport. Could you find it and stop three of them?"),
    T('Two guard bots say no to everybody. Be careful!', 'Two guard bots will not let anybody pass, not even the mayor. They are the strongest robots in the city, so be careful!'),
  ],
  dream: [
    T('Grumpy clouds are raining on the beds. Please chase away five!', 'The grumpy clouds are raining on the beds, so the sleepers are getting wet. Could you chase five of them away?'),
    TF('story book', 'cuốn truyện', ['south', 'bridge'], 'Someone took three story books from our beds! The thief is an ice monster. It is level 66 and it lives in the south-west, south of the moon bridge. Please bring the books back.', 'The children cannot fall asleep because three story books have disappeared. The thieves are level 66 ice monsters that live in the south-west of the kingdom, to the south of the moon bridge. Could you bring the books back?'),
    TS(['past', 'garden'], 'Something puts out the night lamps! It is a wind monster. It is level 67 and it lives in the east, past the pillow garden. Find it and stop three.', 'Somebody has been putting out the night lamps, and the children are afraid of the dark. It is a wind monster of level 67 that lives in the east of the kingdom, beyond the pillow garden. Could you find it and stop three of them?'),
    T('Two nightmare golems are too noisy. Nobody can sleep! Be brave.', 'Two nightmare golems are walking up and down outside the castle, and nobody can sleep. You need to be brave to stop them!'),
  ],
};
const firstHunts = (region) => (LAND_HUNTS[region] || (region === 'forest' ? FOREST_HUNTS : region === 'harbor' ? HARBOR_HUNTS : HUNTS));
const SECOND_HUNTS = Object.fromEntries(Object.entries(SECOND).map(([region, list]) => [region, firstHunts(region).map((q, k) => ({ ...q, ...list[k] }))]));
/** The jobs of a board, in order. `round`: how many times the board has been worked through already (0, 1, 2…); every odd one shows the second texts. */
export const huntsOf = (region, round = 0) => (round % 2 === 1 && SECOND_HUNTS[region]) || firstHunts(region);
/** The job a board offers (or that is in hand) now: the place in the list and the round both follow from how many jobs were done there. */
export function jobNow(profile, region = 'village') { const h = hunt(profile, region), n = firstHunts(region).length; return huntsOf(region, Math.floor(h.i / n))[h.i % n]; }
export const huntLine = (h, grade) => h.en[grade >= 8 ? 'hard' : 'easy'];
/** The hunt in progress for a board: profile.hunt (village), profile.hunt2 (forest) or profile.hunt3 (harbor). */
export const HUNT_KEY = { village: 'hunt', forest: 'hunt2', harbor: 'hunt3', desert: 'hunt4', mountain: 'hunt5', ruins: 'hunt6', sky: 'hunt7', fairy: 'hunt8', volcano: 'hunt9', crystal: 'hunt10', city: 'hunt11', dream: 'hunt12' };
export const hunt = (profile, region = 'village') => { const k = HUNT_KEY[region] || 'hunt'; return profile[k] || (profile[k] = { i: 0, got: 0, active: false, done: 0 }); };
/** The eight winds, the way the minimap shows them: +x is east, +z is south. */
export function compassOf(x, z) { const names = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']; return names[((Math.round(Math.atan2(z, x) / (Math.PI / 4)) % 8) + 8) % 8]; }
/** The Vietnamese line under a job on the board. A reading job never says which monster: the English above does. */
export function huntVi(q, name) {
  const pay = `Thưởng ${q.gold} vàng, ${q.exp} EXP.`;
  if (q.type === 'fetch') return `Nhiệm vụ: mang về ${q.need} ${q.item.vi}. Bảng không ghi tên con quái đang giữ: con đọc lời tả tiếng Anh (hệ gì, cấp mấy, sống ở hướng nào) rồi đi tìm nhé. ${pay}`;
  if (q.type === 'spot') return `Nhiệm vụ: tìm con quái được tả ở trên và hạ ${q.need} con. Bảng không ghi tên: con đọc lời tả (hệ gì, cấp mấy, sống ở hướng nào), mỗi lần hạ đúng con, game báo tên tiếng Anh của nó: con nhớ tên để về trả lời bảng. ${pay}`;
  return `Nhiệm vụ: hạ ${q.need} ${name}. Thưởng ${q.gold} vàng, ${q.exp} EXP.`;
}
/** The short note of a running job for the HUD. */
export const huntMark = (q, h) => `${q.type === 'fetch' ? '🎒' : q.type === 'spot' ? '🔎' : '⚔'} ${Math.min(h.got, q.need)}/${q.need}`;
/** The question a spot job asks when the hero comes back: the names of three monsters of that board, the right one among them. */
export function spotQuestion(region, q, rnd = Math.random) {
  const names = [...new Set(huntsOf(region).map((h) => MONSTERS[h.kind].name))], right = MONSTERS[q.kind].name;
  const others = names.filter((n) => n !== right).sort(() => rnd() - 0.5).slice(0, 2), options = [right, ...others].sort(() => rnd() - 0.5);
  return { options, a: options.indexOf(right) };
}
/**
 * A defeated monster and the running jobs of every board. `region` is where the hero stands (for the hint of a reading job).
 * Returns { done: a job is complete, found: { en, vi, got, need } when a fetch job got one of its things, seen: { name, got, need }
 * when a spot job met its monster (the game then SAYS the monster's English name: nothing else shows it), wrong: every fourth
 * monster of ANOTHER kind beaten while a reading job of this region runs (the game then says: read the board again) }.
 */
export function killNews(profile, kind, region = null, rnd = Math.random) {
  const out = { done: false, found: null, seen: null, wrong: false };
  for (const r of Object.keys(HUNT_KEY)) {
    const h = hunt(profile, r), q = jobNow(profile, r);
    if (!h.active || h.got >= q.need) continue;
    if (q.kind !== kind) { if (q.type && r === region) { h.miss = (h.miss || 0) + 1; if (h.miss % 4 === 0) out.wrong = true; } continue; }
    if (q.type === 'fetch') {
      if ((h.dry || 0) < 2 && rnd() >= q.drop) { h.dry = (h.dry || 0) + 1; continue; }
      h.dry = 0; out.found = { en: q.item.en, vi: q.item.vi, got: h.got + 1, need: q.need };
    }
    if (q.type === 'spot') out.seen = { name: MONSTERS[kind].name, got: h.got + 1, need: q.need };
    h.got += 1; if (h.got >= q.need) out.done = true;
  }
  return out;
}
/** Counts a defeated monster for the active hunt on either board. Returns true when this kill finished one. */
export const countKill = (profile, kind, rnd = Math.random) => killNews(profile, kind, null, rnd).done;
// (24/11) Bosses wake one level BELOW the level they fight at, so their big first reward still counts towards the map's cap
// (a boss that woke at the cap would pay nothing). hp, atk, exp and gold come from `bossStats` (core/progress.js).
const boss = (wake, o) => ({ level: wake, ...bossStats(wake + 1), ...o });
export const BOSS = boss(4, { id: 'king', el: 'ice', flag: 'boss1', name: 'Slime King', speed: 1.4, color: 0x5fd0ff, size: 2.6 });      // Starter Village, in the meadow: beating it (and the owl's review at 5) opens the sea
/** The last boss of the Memory Forest (Map 3, levels 10-20): the Ancient Golem on the clearing in the north-east of the forest. */
export const BOSS2 = boss(19, { id: 'ancient', el: 'thunder', flag: 'boss2', name: 'Ancient Golem', speed: 1.2, color: 0x9a8f7a, size: 3.0, region: 'forest' });
/** The boss of the Forest chapter: the Mushroom Queen, deep in the west of the forest near the old ruins. */
export const BOSS3 = boss(17, { id: 'queen', el: 'wind', flag: 'boss3', name: 'Mushroom Queen', speed: 1.3, color: 0xc0397a, size: 3.0, region: 'forest' });
/** Map 2's main boss: Captain Octopus on the north point beside the lighthouse (the Blender octopus, 3 word shields). */
export const BOSS4 = boss(9, { id: 'octopus', el: 'fire', flag: 'boss4', name: 'Captain Octopus', speed: 1.4, color: 0xc0397a, size: 2.4, region: 'harbor', model: 'octopus', fit: 1.0 });
export const BOSSES = [BOSS, BOSS2, BOSS3, BOSS4];
/** (26/11) Maps 4-7: the boss of each land guards its piece of the Compass. Built with the land (combat.addLand), not with the old three. */
export const LAND_BOSSES = {
  desert: boss(24, { id: 'sanddragon', el: 'fire', flag: 'boss5', name: 'Sand Dragon', speed: 1.5, color: 0xd9a04a, size: 1.0, region: 'desert', model: 'sanddragon', fit: 0.8 }),
  mountain: boss(29, { id: 'icedragon', el: 'ice', flag: 'boss6', name: 'Ice Dragon', speed: 1.5, color: 0x8fd0ff, size: 1.0, region: 'mountain', model: 'icedragon', fit: 2.2 }),
  ruins: boss(34, { id: 'giant', el: 'thunder', flag: 'boss7', name: 'Stone Giant', speed: 1.3, color: 0x9a968a, size: 1.0, region: 'ruins', model: 'giant', fit: 0.75 }),
  sky: boss(44, { id: 'sundragon', el: 'fire', flag: 'boss8', name: 'Sun Dragon', speed: 1.6, color: 0xffb04a, size: 1.0, region: 'sky', model: 'sundragon', fit: 4.5 }),
  // (26/11, turn 63) maps 8-12; the last one is Lord Hush himself
  fairy: boss(49, { id: 'thornqueen', el: 'wind', flag: 'boss9', name: 'Thorn Queen', speed: 1.4, color: 0xc060c0, size: 1.0, region: 'fairy', model: 'thornqueen', fit: 1.2 }),      // (29/11) Tripo B1-B5: each boss has its own model
  volcano: boss(54, { id: 'magmatitan', el: 'fire', flag: 'boss10', name: 'Magma Titan', speed: 1.3, color: 0xff6030, size: 1.0, region: 'volcano', model: 'magmatitan', fit: 1.3 }),
  crystal: boss(59, { id: 'crystaldragon', el: 'ice', flag: 'boss11', name: 'Crystal Dragon', speed: 1.5, color: 0xd8a0ff, size: 1.0, region: 'crystal', model: 'crystaldragon', fit: 2.6 }),
  city: boss(64, { id: 'warden', el: 'thunder', flag: 'boss12', name: 'Iron Warden', speed: 1.4, color: 0x90a0b0, size: 1.0, region: 'city', model: 'warden', fit: 1.0 }),
  dream: boss(69, { id: 'hush', el: 'wind', flag: 'boss13', name: 'Lord Hush', speed: 1.6, color: 0x4a3a6a, size: 1.0, region: 'dream', model: 'hush', fit: 1.5 }),
};
/** (27/11, turn 64) A trophy for the home from every guard: not for sale, it arrives when the guard is beaten (core/homeplay.js `syncTrophies`). */
export const trophyOf = (flag) => 'trophy_' + flag;
export const BOSS_VI = { boss1: 'Vua Slime', boss2: 'Golem Cổ', boss3: 'Nữ hoàng Nấm', boss4: 'Thuyền trưởng Bạch Tuộc', boss5: 'Rồng Cát', boss6: 'Rồng Băng', boss7: 'Người Khổng Lồ Đá', boss8: 'Rồng Mặt Trời', boss9: 'Nữ hoàng Gai', boss10: 'Người Khổng Lồ Dung Nham', boss11: 'Rồng Pha Lê', boss12: 'Người Máy Canh Gác', boss13: 'Chúa tể Im Lặng' };
for (const b of [...BOSSES, ...Object.values(LAND_BOSSES)]) ITEMS[trophyOf(b.flag)] = { en: `${b.name} Trophy`, vi: `cúp ${BOSS_VI[b.flag]}`, slot: 'home', cost: 0, level: 1, seller: 'boss', trophy: b.flag };
/** (24/11) Map 2 (the sea, levels 5-10) opens once the Slime King is beaten and the hero has reached the village's top level (5) and passed the owl's review. */
export const map2Ready = (profile) => !!(profile.flags.boss1 && profile.stats.level >= 5 && profile.gates && profile.gates[5]);
/** Map 3 (the forest, levels 10-20) opens at level 10 with the owl's exam passed (and Tom's badge, `forest_open`). */
export const forestReady = (profile) => !!(profile.flags.forest_open && profile.stats.level >= 10 && profile.gates && profile.gates[10]);
/** The forest chapter of Map 1 (monsters, hunt board, the Mushroom Queen) wakes once the crystal quest is done, so a young hero finds the forest quiet at first. */
export const forestChapter = (profile) => !!(profile.quests && profile.quests.forest && profile.quests.forest.step === 'done');
export const map3Ready = (profile) => !!(profile.flags.boss2 && profile.gates && profile.gates[20]);
/** (26/11) The hero has opened the land that comes after `flag`'s boss: used for the announcements of maps 5-7. */
export const landDone = (profile, flag, level) => !!(profile.flags[flag] && profile.gates && profile.gates[level]);      // (24/11) the forest is finished: the Ancient Golem is beaten and the level-20 exam passed (the desert, Map 4, is still to be built)

// ---------------------------------------------------------------- mini games
// (24/11) A mini game costs gold to enter (progress.js `gameFee`) and pays nothing afterwards: no gold, no EXP (the old daily pay limits are gone).
/** The boss raises a word shield each time its health drops past one of these fractions. */
export const SHIELDS = [0.75, 0.5, 0.25];
export const shieldDue = (hp, max, broken) => broken < SHIELDS.length && hp / max <= SHIELDS[broken];
