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

/** (25/12, turn 158) The children's own heroes: the body in assets/models and its head picture (tools/icons/heroes.js). 'ngoc' is the body of the oldest saves; whoever has it plays Ruby
 *  now (main.js bodyKind), her picture is only for a computer on which no hero can be loaded. */
export const HERO_FILES = { hero: 'chr_hero_v01', girl1: 'chr_girl1_v01', girl2: 'chr_girl2_v01', boy1: 'chr_boy1_v01', ngoc: 'chr_ngoc_adventurer_v05' };
export const HEROES = [
  { id: 'hero', name: 'Ruby', en: 'the adventurer', vi: 'nhà thám hiểm' }, { id: 'girl1', name: 'Luna', en: 'the silver knight', vi: 'hiệp sĩ bạc' },
  { id: 'girl2', name: 'Mika', en: 'the sky dancer', vi: 'vũ công bầu trời' }, { id: 'boy1', name: 'Leo', en: 'the young hero', vi: 'cậu bé dũng cảm' }];
/** The hero a profile plays: saves from before the heroes (no `avatar`, or 'ngoc') play Ruby. */
export const heroOf = (profile) => { const a = profile && profile.avatar; return HEROES.find((h) => h.id === a) || HEROES[0]; };
export const heroPath = (id) => `assets/ui/hero_${HERO_FILES[id] ? id : 'hero'}.webp`;
export const heroPic = (profile) => './' + heroPath(heroOf(profile).id);
