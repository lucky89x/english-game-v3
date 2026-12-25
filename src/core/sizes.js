// (30/11) "the characters are not the same size": the files came from different tools (Blender chibi, Tripo, ChatGPT) and stand
// 1.22-1.71 m tall. Children (the hero's looks, Kit, Mai, the explorers) should stand about 1.6 m, grown-ups (keepers, merchants,
// Tom) about 1.75 m. Measured heights of the files (scratch heights.mjs, unit test 'character sizes'); the factor is set on the
// model's root when it is loaded (main.js gltf), so every copy (NPC, guest, friend online, the hero) gets it. Pure data: node tests read it.
/** file -> [height of the file in metres, height it should stand] */
export const FIT = {
  chr_hero_v01: [1.71, 1.62],      // Ruby, the hero's default look: was the tallest child
  chr_girl1_v01: [1.36, 1.58],     // Luna
  chr_girl2_v01: [1.49, 1.6],      // Mika
  npc_desert_elder_v01: [1.30, 1.74],      // the first Zara (now npc_desert_merchant_v02)
  npc_desert_guide_v01: [1.22, 1.68],      // Aria, Nadia, Freya
  npc_desert_merchant_v01: [1.35, 1.76],   // Nimbus, Flint, Salim
  npc_desert_smith_v01: [1.40, 1.78],      // Milo, Magnus, Kamal, Rex
  // (22/12) grown-ups who were no taller than the 1.62 m hero (keepers, hosts of the mini games, visitors); the fairies stay small
  npc_opal_miner_v01: [1.55, 1.7], npc_luma_dreamweaver_v01: [1.55, 1.7], npc_anna_bard_v03: [1.60, 1.7], npc_lily_druid_v03: [1.56, 1.7], npc_brann_firewatcher_v01: [1.60, 1.72],
  npc_forge_blacksmith_v01: [1.62, 1.72], npc_nova_inventor_v01: [1.62, 1.7],
  npc_mia_tailor_v01: [1.57, 1.68],      // (25/12) Iris, Pixel, Thistle, Cinder
};
/** Scale for a model file (1 when it is already the right size). */
export const sizeOf = (file) => { const f = FIT[file]; return f ? +(f[1] / f[0]).toFixed(3) : 1; };
