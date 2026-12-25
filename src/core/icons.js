// (25/12) Which things have a picture of their own (assets/ui/icons, made by tools/icons/make_icons.mjs from the game's models) and where it is.
// Pure data: the unit test tests/game_icons.test.mjs reads it. The HTML helper, with the emoji for a picture that does not load, is ui/icon.js.
import { ITEMS } from './rules.js';
import { GOODS } from './goods.js';
import { RIVER, JUNK, FISH, dexImage } from './sea.js';

/** All thirteen boss trophies are one cup in the child's study, so they are one picture. */
export const fileOf = (id) => (ITEMS[id] && ITEMS[id].trophy ? 'trophy_boss' : id);
export const iconPath = (file) => `assets/ui/icons/${file}.webp`;
/** Every picture file by name: the items of the shops and of the house, the crops and animals, the river fish and the things from the river. */
export const iconIds = () => [...new Set([...Object.keys(ITEMS).map(fileOf), ...Object.keys(GOODS), ...RIVER.map((f) => f.id), ...JUNK.map((f) => f.id)])];
const known = new Set(iconIds()), sea = new Set(FISH.map((f) => f.id));
/** The picture of an item or of a good in the bag; the fish of the sea have the picture of the Sea Dex. null: none. */
export const iconOf = (id) => (known.has(fileOf(id)) ? './' + iconPath(fileOf(id)) : sea.has(id) ? dexImage({ id }) : null);

/** The merchants of maps 4-12 (game/content.js), photographed in their own clothes. */
// poppy is the greengrocer of the village, the others the merchants of maps 4-12
export const FACES = ['poppy', 'omar', 'greta', 'milo', 'nimbus', 'thistle', 'cinder', 'flint', 'bolt', 'dozy'];
export const facePath = (id) => `assets/ui/keeper_${id}.webp`;
