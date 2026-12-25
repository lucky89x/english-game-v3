// (25/12) The picture of a thing, one helper for the shop, the bag, the quick slots and the house: assets/ui/icons (core/icons.js, tools/icons). A picture that
// does not load turns into the emoji of old, never into a broken image.
import { ITEMS } from '../core/rules.js';
import { iconOf } from '../core/icons.js';

const EMOJI = { wood_sword: '🗡️', iron_sword: '⚔️', crystal_blade: '🔷', leather_vest: '🦺', iron_armor: '🛡️', clover: '🍀', bread: '🍞',
  oak_blade: '🪵', moon_sword: '🌙', ranger_cloak: '🧥', bark_armor: '🌳', owl_feather: '🪶', forest_stew: '🍲',
  apple: '🍎', carrot: '🥕', banana: '🍌', corn: '🌽', watermelon: '🍉', bed: '🛏️', wardrobe: '🚪', mirror: '🪞', table: '🍽️', sofa: '🛋️', lamp: '💡', bookcase: '📚',
  desk: '✏️', clock: '🕰️', picture: '🖼️', rug: '🟥', plant: '🪴', flowers: '🌷', veg_patch: '🥬', fruit_tree: '🌳', bench: '🪑', mailbox: '📮', garden_lamp: '🏮',
  guitar: '🎸', piano: '🎹', drum: '🥁', violin: '🎻', hp_s: '🧪', hp_m: '❤️', hp_l: '💖', mp_s: '💧', mp_m: '🔷', mp_l: '🌀', dawn_blade: '🌅', silver_mail: '🥈', lucky_star: '⭐', tide_blade: '🌊', coral_mail: '🪸', sun_charm: '☀️' };
/** The sign in letters: for a line of text, and when a picture is missing. */
export function emojiOf(id) {
  const it = ITEMS[id];
  return EMOJI[id] || (!it ? '❔' : it.kind === 'staff' ? '🪄' : it.kind === 'sword' ? '⚔️' : it.slot === 'weapon' ? '🗡️' : it.slot === 'armor' ? '🛡️' : it.slot === 'charm' ? '🧿' : it.slot === 'food' ? '🍽️' : it.trophy ? '🏆' : '📦');
}
/** HTML of the picture of an item (core/rules.js), of a good or of a fish; the box around it gives the size. */
export function itemIcon(id, emoji = '') {
  const src = iconOf(id), fb = emoji || emojiOf(id);
  return src ? `<img src="${src}" alt="" draggable="false" data-fb="${fb}" onerror="this.replaceWith(this.dataset.fb)">` : fb;
}
