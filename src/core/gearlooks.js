// (25/12) How every piece of gear of maps 3-12 looks: in the hero's hand, on her body and in the picture in the shop and in the bag. Before this the
// nine lands shared one sword, four element blades, four staffs, one bark armour and one feather, all with one and the same emoji.
// The LAND gives the shape of the plain blades, the hilt, the emblem (`mark`) and the colours; the ELEMENT gives the shape and the colour of an element blade
// and of the head of a staff. Pure data: game/gearlook.js builds it, tools/icons/make_icons.mjs takes the pictures with the same builder.
import { ITEMS, GEAR_LIKE } from './rules.js';

/** blade: [edge, body, core line]; rim: the edge of the four element blades of the land; metal, trim, gem, grip: the hilt, the staff and the emblem. */
export const LAND_STYLE = {
  forest: { shape: 'thorn', mark: 'leaf', blade: ['#d9efad', '#7fa53c', '#f6ffc8'], metal: '#8a6230', trim: '#7cc53e', gem: '#ffd04a', grip: '#4f3118', rim: '#6fae34' },
  desert: { shape: 'scimitar', mark: 'sun', blade: ['#fff6d6', '#f0b640', '#12b5a4'], metal: '#d98f22', trim: '#ffd968', gem: '#19cdb8', grip: '#8a3f1c', rim: '#ffb52a' },
  mountain: { shape: 'peak', mark: 'peaks', blade: ['#ffffff', '#8db6ea', '#2f6fd0'], metal: '#5577ad', trim: '#f6fbff', gem: '#3f9df5', grip: '#2b3d68', rim: '#2f62c4' },
  ruins: { shape: 'slab', mark: 'rune', blade: ['#e4dec8', '#9c9a84', '#2fe0a6'], metal: '#77755f', trim: '#c3bea4', gem: '#35eab0', grip: '#4c5f38', rim: '#77755f' },
  sky: { shape: 'feather', mark: 'wings', blade: ['#ffffff', '#cfe2ff', '#ffbe28'], metal: '#f0b02c', trim: '#ffffff', gem: '#3fa8ff', grip: '#3a74d0', rim: '#fff2c0' },
  fairy: { shape: 'petal', mark: 'flower', blade: ['#fff0f8', '#ff8cc4', '#fff27a'], metal: '#4dae50', trim: '#ff9ed2', gem: '#ffdf3c', grip: '#2f8244', rim: '#ff6fb8' },
  volcano: { shape: 'jag', mark: 'horns', blade: ['#8a6a6a', '#3a2c34', '#ff6a14'], metal: '#54404a', trim: '#d8401c', gem: '#ffa51e', grip: '#2a2026', rim: '#3a2830' },
  crystal: { shape: 'prism', mark: 'cluster', blade: ['#f8e6ff', '#b36cf2', '#ffffff'], metal: '#6c3cbc', trim: '#e9a8ff', gem: '#ff62dc', grip: '#3a2468', rim: '#8f3fe6' },
  city: { shape: 'cutter', mark: 'ring', blade: ['#35f2ff', '#33406a', '#ff48ac'], metal: '#44507a', trim: '#ff48ac', gem: '#35f2ff', grip: '#1d2440', rim: '#24e6f6' },
  dream: { shape: 'moon', mark: 'moon', blade: ['#fff4c4', '#7f74e6', '#ffe487'], metal: '#ffcf5a', trim: '#d4c8ff', gem: '#fff3ae', grip: '#4a3d9c', rim: '#6f5fe0' },
};
/** shape of the blade and of the staff's head, and [body, core line, dark]. The edge of an element blade is the land's. */
export const EL_STYLE = {
  fire: { shape: 'flame', head: 'flame', blade: ['#ff5a1c', '#ffe066'], dark: '#c42812' },
  ice: { shape: 'icicle', head: 'ice', blade: ['#4fbdf6', '#ffffff'], dark: '#2b7fd0' },
  wind: { shape: 'gust', head: 'swirl', blade: ['#37bf6c', '#e2ffcf'], dark: '#1f8a56' },
  thunder: { shape: 'bolt', head: 'bolt', blade: ['#ffcb1a', '#ffffff'], dark: '#d89200' },
};
const LAND_OF = { dune: 'desert', frostpeak: 'mountain', runic: 'ruins', skyforged: 'sky', petal: 'fairy', ember: 'volcano', prism: 'crystal', neon: 'city', starlight: 'dream' };

/** The armours: the Blender piece each one is made of (materials painted by name) and the emblem on the chest. */
const A = (like, paint, mark, r = 0.05, extra = {}) => ({ kind: 'armor', like, paint, mark, r, ...extra });
const IRON = (iron, bronze_trim) => ({ iron, bronze_trim }), EL = (armor_main, armor_trim, glow) => ({ armor_main, armor_trim, glow }), BARK = (bark_brown, bark_dark, moss, leaf_green) => ({ bark_brown, bark_dark, moss, leaf_green });
const ARMORS = {
  moss_plate: A('bark_armor', BARK('#6f8a3a', '#4c5f28', '#a5d04e', '#c8e86a'), 'leaf'),
  elder_mail: A('bark_armor', BARK('#8a6a4a', '#4a3020', '#d8c39a', '#c9762c'), 'leaf', 0.045, { style: { trim: '#e08a2c', gem: '#ffe08a' } }),
  heartwood_armor: A('bark_armor', BARK('#a8442c', '#5a1f18', '#e0a040', '#f2c860'), 'heart', 0.05, { style: { gem: '#ff7a4a', metal: '#ffd060' } }),
  silver_mail: A('iron_armor', IRON('#dfe8f4', '#8fb8a0'), 'leaf', 0.05, { style: { trim: '#a8e0b8', gem: '#ffffff', metal: '#8fb8a0' } }),
  coral_mail: A('iron_armor', IRON('#ff8a78', '#fff0dc'), 'shell', 0.05, { style: { trim: '#fff0dc', gem: '#5fd8e0', metal: '#e0584c' } }),
  dune_mail: A('leather_vest', { leather_brown: '#e0a94c', leather_dark: '#a2602a', metal: '#1fb8a6' }, 'sun', 0.042),
  dune_plate: A('iron_armor', IRON('#f0b83e', '#17a493'), 'sun'),
  frostpeak_mail: A('frost_mail', EL('#b9d2f2', '#3a5690', '#ffffff'), 'peaks'),
  frostpeak_plate: A('iron_armor', IRON('#6d92cc', '#ffffff'), 'peaks', 0.055),
  runic_mail: A('bark_armor', BARK('#a6a48e', '#6c6a58', '#7f9a4c', '#35eab0'), 'rune', 0.045),
  runic_plate: A('iron_armor', IRON('#8f8d78', '#2fd6a0'), 'rune'),
  skyforged_mail: A('wind_cloak', EL('#ffffff', '#5b9cec', '#ffc93c'), 'wings', 0.045, { style: { trim: '#ffc93c' } }),
  skyforged_plate: A('iron_armor', IRON('#f4f8ff', '#ffbe28'), 'wings', 0.055, { style: { trim: '#ffc93c', metal: '#5b9cec' } }),
  petal_mail: A('wind_cloak', EL('#ff9ccd', '#4dae50', '#ffe14a'), 'flower', 0.045),
  petal_plate: A('iron_armor', IRON('#ff7ab8', '#6cc85a'), 'flower', 0.055),
  ember_mail: A('flame_mail', EL('#4a363e', '#a02c18', '#ff8a1e'), 'horns', 0.045),
  ember_plate: A('iron_armor', IRON('#3c2e36', '#ff6a14'), 'horns', 0.055),
  prism_mail: A('frost_mail', EL('#c48cf6', '#5a30a4', '#ff9cee'), 'cluster', 0.045),
  prism_plate: A('iron_armor', IRON('#8a4fe0', '#f7c4ff'), 'cluster', 0.055),
  neon_mail: A('storm_plate', EL('#3a4772', '#ff48ac', '#35f2ff'), 'ring', 0.045),
  neon_plate: A('iron_armor', IRON('#2c365c', '#35f2ff'), 'ring', 0.055),
  starlight_mail: A('wind_cloak', EL('#7f74e6', '#4a3d9c', '#ffe487'), 'moon', 0.045),
  starlight_plate: A('iron_armor', IRON('#b7a8ff', '#ffcf5a'), 'moon', 0.055),
};
/** Charms: a pendant. The lands' charms are their emblem; these are the others. */
const CHARMS = { clover: 'clover', owl_feather: 'feather', wisp_charm: 'wisp', fox_charm: 'foxtail', golem_charm: 'golem', lucky_star: 'star', sun_charm: 'sunstone' };
/** Plain blades outside the lands. */
const W = (style) => ({ kind: 'blade', ...style });
const BLADES = {
  thorn_blade: W({ ...LAND_STYLE.forest }),
  ironwood_blade: W({ shape: 'slab', mark: 'leaf', blade: ['#e2b87c', '#8a5a34', '#4a2a18'], metal: '#5a6470', trim: '#9aa6b2', gem: '#ffb14a', grip: '#3a2416' }),
  starfall_blade: W({ shape: 'royal', mark: 'star', blade: ['#f2f8ff', '#8fb4ee', '#fff6b0'], metal: '#5a76b8', trim: '#ffd84a', gem: '#fff2a0', grip: '#2c3c70' }),
  ancient_blade: W({ shape: 'royal', mark: 'rune', blade: ['#fff2c0', '#d9a637', '#7a3fd0'], metal: '#b07a20', trim: '#ffe08a', gem: '#b06cff', grip: '#4a2060' }),
  dawn_blade: W({ shape: 'royal', mark: 'sun', blade: ['#fff6d0', '#ffb84a', '#ff6a4a'], metal: '#f08a2c', trim: '#ffe27a', gem: '#ff6a4a', grip: '#9a3a2a' }),
  tide_blade: W({ shape: 'gust', mark: 'shell', blade: ['#eaffff', '#3cb6d8', '#ffffff'], metal: '#2a7fb0', trim: '#ffe9c8', gem: '#ff9a88', grip: '#1f4f7a' }),
};
/** Blender pieces of maps 1-2 with some colours of their own: the four harbour swords looked like the four of the village, the orbs of the first staffs burnt out to white, bare iron was nearly black, and the signs on two amulets did not show. */
const P = (paint, more = {}) => ({ kind: 'paint', paint, ...more });
const PAINTED = {
  blaze_blade: P({ metal: '#ff8a1e', glow: '#fff08a', gem: '#ffe04a', grip: '#8a1c1c' }), glacier_blade: P({ gem: '#3a86ee', glow: '#e2f6ff', metal: '#dfeaf8', grip: '#2a3f8a' }),
  tempest_blade: P({ metal: '#1fd0bc', glow: '#ffffff', gem: '#ffe27a', grip: '#125a66' }), storm_blade: P({ glow: '#ffa61e', gem: '#ffffff', metal: '#ffe27a', grip: '#6a3ad0' }),
  iron_sword: P({ blade: '#d3dce8', blade_fuller: '#94a2b4', guard: '#d8963a', pommel: '#d8963a' }), iron_armor: P({ iron: '#c6d0dd', bronze_trim: '#e0a03c' }), moon_sword: P({ blade: '#e4ecff', guard: '#c6d0ea', pommel: '#c6d0ea' }),
  ember_staff: P({ gem: '#d8300c', glow: '#ff8a2a' }), frost_staff: P({ gem: '#1c62d8', glow: '#8fd8ff' }), gale_staff: P({ gem: '#0f8a3a', glow: '#8ff0a0' }), spark_staff: P({ gem: '#d88a00', glow: '#ffe060' }),
  inferno_staff: P({}, { drop: ['gem', 'glow'], head: 'flame', ring: '#ffb52a', el: EL_STYLE.fire }), glacier_staff: P({ glow: '#2b7fd0', gem: '#eaf8ff' }), tempest_staff: P({}, { drop: ['gem', 'glow'], head: 'swirl', ring: '#e2ffcf', el: EL_STYLE.wind }), storm_staff: P({}, { drop: ['gem', 'glow'], head: 'bolt', ring: '#8a5ae0', el: EL_STYLE.thunder }),
  wind_cloak: P({ armor_trim: '#2a9a56' }), ranger_cloak: P({ cloak_green: '#6a9c3e', cloak_green_dark: '#4c7f30', leaf_pin: '#d8e86a' }),
  ice_amulet: P({ gem: '#1f74d4', glow: '#e6faff' }, { mark: 'snow', r: 0.021 }), thunder_amulet: P({ gem: '#b85c06' }, { drop: ['glow'], mark: 'zap', r: 0.023 }), fire_amulet: P({ gem: '#c01c10' }, { drop: ['glow'], mark: 'fire', r: 0.025 }), wind_amulet: P({ gem: '#148a44' }),
};
/** The look of a piece, or null for the pieces of maps 1-2 that are Blender models as they stand (gear.js GEAR_FILE).
 *  { kind: 'blade' | 'greatblade' | 'staff' | 'armor' | 'charm' | 'paint' (a Blender piece in other colours), … } */
export function lookOf(id) {
  const it = ITEMS[id]; if (!it) return null;
  const land = LAND_OF[id.split('_')[0]] || 'forest', st = LAND_STYLE[land], ours = !!GEAR_LIKE[id];
  if (ARMORS[id]) { const a = ARMORS[id]; return { ...a, style: { ...st, ...(a.style || {}) } }; }
  if (CHARMS[id]) return { kind: 'charm', mark: CHARMS[id], style: LAND_STYLE.forest };
  if (BLADES[id]) return BLADES[id];
  if (PAINTED[id]) return PAINTED[id];
  if (!ours) return null;
  if (it.slot === 'charm') return { kind: 'charm', mark: st.mark, style: st };
  if (it.slot !== 'weapon') return null;
  if (it.kind === 'staff') return { kind: 'staff', ...st, head: EL_STYLE[it.el].head, el: EL_STYLE[it.el] };
  if (it.el) return { kind: 'blade', ...st, shape: EL_STYLE[it.el].shape, blade: [st.rim, ...EL_STYLE[it.el].blade], el: EL_STYLE[it.el] };
  return { kind: id.endsWith('_greatblade') ? 'greatblade' : 'blade', ...st };
}
