// (25/12, turn 155) Who runs which mini game, and where: moved out of game/minigames.js, which needs three.js, so that the games book
// (core/gamebook.js) and the node tests can read it. game/minigames.js hands STARTS, GUEST and setGuest on as before.
//  - STARTS: every place with a sign and an E (the game masters of maps 4-12 are LAND_GAMES in core/regions/lands.js),
//  - SHOPS: the three shops of the Sunny Harbour (their E is in main.js), FAIR: the four games behind Leo's lantern fair,
//  - hosts(): one row for each GAME at each host, { id, game, region, x, z, name, sign, guest }.
import { LAND_GAMES } from './regions/lands.js';
import { HOST_LOOKS } from './hostlooks.js';
import { HARBOR } from './regions/harbor.js';
import { GUEST_AT, GUEST_LAND, guestHello, guestOf, weekNo } from './landgames.js';
import { mapById } from './world.js';

// Each skill game has its own spot, well apart from the others, and a host who runs it (18/11: "one NPC for each mini
// game"). host: villager model, tint, name, a short greeting shown when the game starts. The fishing spot is Sam's dock.
// The ring race was dropped (17/11): the cart race board is the racing game.
export const STARTS = [
  { id: 'lantern_fair', x: 4, z: 27, text: 'E · Hội Đèn Làng — bốn thử thách', sign: '✦ Hội Đèn Làng', board: true },
  { id: 'fish', x: 18.4, z: 19.2, text: 'E · Câu cá (trò chơi)', sign: '🎣 Fishing' },
  { id: 'apple', x: 42.7, z: 6, text: 'E · Hứng táo với cô Hana', sign: '🍎 Hana\'s Harvest', host: { name: 'Hana', file: 'npc_hana_orchard_v01', tint: [1.15, 1.15, 1.15], hello: 'The apples are falling! Catch them!' } },
  { id: 'candy', x: -25, z: -76, text: 'E · Xếp kẹo với cô Mimi', sign: '🍬 Candy Match', board: true, host: { name: 'Mimi', file: 'npc_nova_inventor_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Mimi, hello: 'Sweet! Let\'s match the candies!' } },
  { id: 'sling', x: -62, z: -60, text: 'E · Bắn cung với chú Rex', sign: '🎯 Archery Range', board: true, host: { name: 'Rex', file: 'npc_desert_smith_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Rex, hello: 'Aim high and let go!' } },
  { id: 'race2', x: -61, z: 68, text: 'E · Đua xe bí ngô với anh Leo', sign: '🏎 Kart Race', board: true, host: { name: 'Leo', file: 'npc_sam_fisherman_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Leo, hello: 'Ready, steady, go!' } },
  { id: 'blocks', x: -82, z: 32, text: 'E · Xếp hình với bác Max', sign: '🧱 Max the Builder', board: true, host: { name: 'Max', file: 'npc_forge_blacksmith_v01', tint: [1.0, 1.0, 1.0], look: HOST_LOOKS.Max, hello: 'Fill a whole line!' } },
  // (24/11) the race on the other maps: a different circuit, a higher tier, another host
  { id: 'race2h', region: 'harbor', x: -65, z: 40, text: 'E · Đua xe ven biển với cô Marina', sign: '🏎 Coast Race', board: true, host: { name: 'Marina', file: 'npc_anna_bard_v03', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Marina, hello: 'The coast road is waiting!' } },
  { id: 'race2f', region: 'forest', x: -81, z: 20, text: 'E · Đua xe trong rừng với bác Rowan', sign: '🏎 Forest Rally', board: true, host: { name: 'Rowan', file: 'npc_forest_herbalist', tint: [1.05, 0.95, 0.85], hello: 'Mind the bends in the trees!' } },
  // (21/12, turn 135) the Forest of Memories' own game, by the Giant Mushrooms (core/landgames.js shroomRound, ui/landgames.js shroomGame)
  { id: 'g_shroom', game: 'shroom', region: 'forest', x: 31, z: 20, text: 'E · Nghe lệnh nấm với cô Clover', sign: '🍄 Mushroom Says', board: true, host: { name: 'Clover', file: 'npc_flora_fairy_v01', tint: [1.1, 1.1, 1.1], look: HOST_LOOKS.Clover, hello: 'Listen carefully! Only move when Mushroom says!' } },
  // (22/12, turn 139) the harbour's own game beside the real quay crane, and hide-and-seek by torchlight at the forest camp
  { id: 'g_crane', game: 'crane', region: 'harbor', x: 10, z: -2, text: 'E · Lái cần cẩu với bác Gus', sign: '🏗 Quayside Crane', board: true, host: { name: 'Gus', file: 'npc_brann_firewatcher_v01', tint: [1.1, 1.1, 1.1], hello: 'Easy now! Stop the swing, then let it go!' } },
  // (22/12, turn 143) orders for one sea animal at the beach end of the small pier (core/deep/fishing.js); quiet fishing stays at its far end
  { id: 'g_fishing', game: 'fishing', region: 'harbor', x: 12, z: 24.2, text: 'E · Câu theo đơn với bác Barney', sign: '🎣 Catch of the Day', board: true, host: { name: 'Barney', file: 'npc_sam_fisherman_v02', tint: [1.0, 1.0, 1.0], hello: 'Listen to the order first, then drop your hook!' } },
  { id: 'g_torch', game: 'torch', region: 'forest', x: 27, z: 41, text: 'E · Trốn tìm đèn pin với bạn Robin', sign: '🔦 Torchlight Tag', board: true, host: { name: 'Robin', file: 'npc_little_red_hood_v01', tint: [1, 1, 1], hello: 'My friends are hiding in the dark. Take my torch!' } },
  ...LAND_GAMES,      // (26/11, turn 63) the game masters of maps 4-12: core/regions/lands.js
];
// (22/12, turn 138) the guest of the week in the village square: one of the four newest games with its own host (core/landgames.js GUESTS)
export const GUEST = { id: 'guest', guest: true, board: true, x: GUEST_AT[0], z: GUEST_AT[1] };
export function setGuest(week = weekNo()) {
  const game = guestOf(week), s = STARTS.find((x) => x.game === game && !x.guest), land = mapById(GUEST_LAND[game]), name = s.sign.replace(/^\S+\s/, '');
  return Object.assign(GUEST, { week, game, land, sign: s.sign, text: `E · Trò khách tuần này: ${name} (${s.host.name})`, host: { ...s.host, hello: guestHello(land) } });
}
setGuest(); STARTS.push(GUEST);

/** The three shops of the harbour have no sign of their own here: the child stands at the door. */
export const SHOPS = [
  { id: 'style', game: 'style', region: 'harbor', x: HARBOR.boutique.door[0] + 1, z: HARBOR.boutique.door[1], sign: '👗 Style Boutique', host: { name: 'Mia' } },
  { id: 'cafe', game: 'cafe', region: 'harbor', x: HARBOR.cafe.door[0] + 1, z: HARBOR.cafe.door[1], sign: '🍳 Seaside Café', host: { name: 'Leo' } },
  { id: 'salon', game: 'salon', region: 'harbor', x: HARBOR.salon.door[0], z: HARBOR.salon.door[1] + 1, sign: '💇 Beauty Salon', host: { name: 'Ruby' } },
];
/** The four games of the lantern fair in the village square, in the order of Leo's list. */
export const FAIR = ['fireflies', 'vault', 'courier', 'workshop'];
/** The games of one place under the name their stars are saved by: [] for quiet fishing, four for the fair. */
export const gamesOf = (s) => (s.id === 'fish' ? [] : s.id === 'lantern_fair' ? FAIR : [s.game === 'race2' || s.id.startsWith('race2') ? 'race' : s.game || s.id]);
/** Every host of every game, the guest of this week too (asked anew each time: the guest changes on Monday). */
export const hosts = () => [...STARTS, ...SHOPS].flatMap((s) => gamesOf(s).map((game) => ({ id: s.id, game, region: s.region || 'village', x: s.x, z: s.z, name: s.host ? s.host.name : 'Leo', sign: s.sign, guest: !!s.guest })));
