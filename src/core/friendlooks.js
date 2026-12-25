// (25/12, turn 156) The clothes and the hair of the friends and residents of the lands (game/content.js FRIENDS, core/residents.js) and of the
// villagers on the roads (game/walkers.js), written as for the hosts of the games (core/hostlooks.js: parts, dye). Before this a resident who
// borrowed the body of an explorer or of a village friend looked exactly like her: tintBody does nothing on a model with one picture.
// The friends of the first three lands and most keepers with a model of their own are not here: they are as they were drawn.
// The dress goes with the NAME, so a guest at home (core/guests.js, main.js goHome) wears what she wears in her land. Pure data; game/hostlook.js paints it.
import { helmet, singer } from './hostlooks.js';

// The wizard's body (npc_forest_herbalist), the grandmother in a cloak (npc_star_godmother_v01), the herb woman (npc_herbalist_v02), the inventor (npc_nova_inventor_v01).
const wizard = (cloth, mid = 0.55) => ({ dye: [{ h: [47, 120], s: [0.25, 1], to: cloth, mid }] });
const granny = (cloak, hair) => ({ dye: [{ h: [225, 335], s: [0.22, 1], y: [0, 0.98], to: cloak, mid: 0.8 }, ...(hair ? [{ s: [0, 0.22], v: [0.48, 1], y: [0.84, 2], to: hair, mid: 0.88 }] : [])] });
const herbs = (hair, shawl, dress) => ({ dye: [{ s: [0, 0.2], v: [0.4, 1], y: [1.12, 2], to: hair, mid: 0.85 }, { h: [50, 170], s: [0.15, 1], y: [0.75, 1.3], to: shawl, mid: 0.45 }, { h: [345, 48], s: [0.25, 1], y: [0.12, 0.85], x: [-0.4, 0.4], to: dress, mid: 0.33 }] });
/** The turban of the merchant (npc_desert_merchant_v01), red in the file, and its ends on the back (not the red mouth in front). */
const turban = (to) => [{ h: [350, 12], s: [0.55, 1], v: [0.35, 1], y: [0.93, 2], to, mid: 0.79 }, { h: [350, 12], s: [0.55, 1], v: [0.3, 1], y: [0.7, 0.94], z: [-1, 0], to, mid: 0.79 }];
/** The brim hat of the guide (npc_desert_guide_v01), leather brown in the file. */
const brim = (to) => [{ h: [15, 45], s: [0.5, 1], y: [0.99, 2], to, mid: 0.72 }];
const lab = (hair, coat, sign, legs) => ({ dye: [{ h: [150, 205], s: [0.25, 1], y: [0.78, 2], to: hair, mid: 0.7 }, { h: [150, 205], s: [0.25, 1], y: [0, 0.78], to: sign, mid: 0.7 }, { s: [0, 0.2], v: [0.45, 1], y: [0.2, 0.8], to: coat, mid: 0.92 }, { h: [205, 250], s: [0.3, 1], y: [0.1, 0.4], to: legs, mid: 0.45 }] });

export const FRIEND_LOOKS = {
  // ---- the village
  Poppy: { parts: { hair: '#f0b030', top: '#e8603a', bottom: '#fff0d0' } },
  // ---- the desert
  // a turquoise scarf: Layla of the bazaar, ten steps away, has the purple one (and wears it on her boards)
  Zara: { dye: [{ keep: true, v: [0, 0.42], y: [0.9, 1.25], x: [-0.36, 0.36], z: [0.2, 1] }, { h: [235, 325], s: [0.2, 1], v: [0.22, 1], y: [0.6, 2], to: '#1a7f88', mid: 0.62 }] },
  Amir: helmet('#efe0bc', '#b5502a', '#f3ede0', '#8a6a44'),
  Nadia: { parts: { hair: '#3a2416', top: '#cf5f48', bottom: '#e6d6b4' } },      // not Kamal's yellow and brown: they have one face
  // ---- the mountain
  Greta: granny('#a03430', '#caa06a'),
  Freya: { parts: { hair: '#a85a2c', top: '#b8322c', bottom: '#2c3e70' }, dye: brim('#3a4f78') },      // Nadia, Freya and Aria have one body: three hats, three heads of hair
  Henrik: { dye: [{ h: [52, 115], s: [0.3, 1], to: '#7c8696', mid: 0.52 }, { h: [345, 28], s: [0.6, 1], y: [0.12, 0.62], v: [0, 0.6], to: '#4a5a74', mid: 0.42 }, { s: [0, 0.24], v: [0.4, 1], y: [0.85, 1.7], to: '#94704e', mid: 0.92 }] },
  // ---- the ruins
  'Professor Ada': lab('#989394', '#d0ac74', '#2f6f78', '#6a4a34'),
  Milo: { parts: { hair: '#8a3c18', top: '#8f9c58', bottom: '#5e4a38' } },
  Clio: { dye: [{ keep: true, y: [0.84, 1.16], x: [-0.36, 0.36], z: [0.2, 1] }, { h: [235, 335], s: [0.35, 1], to: '#2f8f8a', mid: 0.85 }, { s: [0, 0.35], v: [0, 0.5], y: [0.72, 2], to: '#b4552c', mid: 0.2 }] },
  // ---- the sky
  Aria: { parts: { hair: '#f0cf70', top: '#6ab0e8', bottom: '#f4f0e6' }, dye: brim('#eef3fa') },
  Nimbus: { parts: { hair: '#f4f6fa', top: '#a4d2f0', bottom: '#dfe8f4' }, dye: turban('#4f8fe0') },
  Orla: singer('#33241c', '#e8a83a'),
  Pell: { dye: [{ h: [190, 225], s: [0.5, 1], y: [1.18, 2], v: [0.5, 1], to: '#f2c53c', mid: 0.97 }, { h: [200, 262], s: [0.3, 1], y: [0.95, 1.35], v: [0, 0.45], to: '#6a3e22', mid: 0.3 }, { h: [68, 125], s: [0.3, 1], to: '#d8583a', mid: 0.62 }, { h: [172, 232], s: [0.55, 1], y: [0.38, 1.2], to: '#f2ece0', mid: 0.8 }, { h: [190, 245], s: [0.2, 1], y: [0.08, 0.4], to: '#4f5f92', mid: 0.5 }] },
  // ---- the fairy isle
  Thistle: { parts: { hair: '#6cbf5a', top: '#f6e0f0', bottom: '#8a5ab0' } },
  Bramble: wizard('#c8742c'),
  Fern: { parts: { hair: '#bfe6ee', top: '#e8f2cc', bottom: '#4a8a9a' } },
  // ---- the volcano
  Cinder: { parts: { hair: '#c8391c', top: '#46403e', bottom: '#e08a2c' }, dye: [{ h: [250, 280], s: [0.35, 1], to: '#6a4634', mid: 0.7 }] },
  Magnus: { parts: { hair: '#4a3830', top: '#8a3026', bottom: '#3c3e4a' } },      // "chú Magnus" in the stories: not a white beard
  Rhea: { dye: [{ keep: true, y: [1.04, 1.235], x: [-0.37, 0.37], z: [0.05, 0.33] }, { keep: true, y: [1.0, 1.19], z: [-0.11, 0.05] }, { h: [50, 125], s: [0.3, 1], y: [0.1, 1.1], to: '#2f7f86', mid: 0.62 }, { h: [340, 13], s: [0.45, 1], v: [0.4, 1], y: [0.7, 1.0], to: '#f0b244', mid: 0.8 }, { h: [18, 62], s: [0.15, 1], y: [1.1, 2], to: '#a8553a', mid: 0.97 }] },
  // ---- the crystal cave
  Flint: { parts: { hair: '#6a6f7c', top: '#5a6fa0', bottom: '#3a4468' }, dye: turban('#2fa39a') },
  Juno: lab('#7a3a22', '#bfe0ee', '#2fa8c8', '#3a3a6a'),
  // "chú Otto": a dark beard, and Bram and Ash have the brown one
  Otto: { dye: [{ h: [335, 32], s: [0.36, 1], v: [0, 0.62], y: [1.17, 1.46], z: [-0.27, 0.06], to: '#3a3442', mid: 0.42 }, { h: [335, 32], s: [0.36, 1], v: [0, 0.7], y: [1.48, 1.62], z: [0.15, 1], to: '#3a3442', mid: 0.42 }, { h: [335, 32], s: [0.36, 1], v: [0, 0.68], y: [0.92, 1.36], z: [0.05, 1], to: '#3a3442', mid: 0.42 }, { h: [335, 24], s: [0.4, 1], v: [0, 0.75], y: [0.3, 0.95], x: [-0.36, 0.36], to: '#5f4aa6', mid: 0.42 }] },
  // ---- the city
  Bolt: { dye: [{ h: [335, 40], s: [0.22, 1], v: [0.35, 1], y: [0.72, 1.2], x: [-0.32, 0.32], z: [0.08, 1], to: '#9fe0f0', mid: 0.95 }, { h: [335, 12], s: [0.4, 1], y: [1.2, 2], to: '#28d8b8', mid: 0.85 }, { h: [190, 238], s: [0.35, 1], y: [0.1, 1.0], to: '#1fb4d0', mid: 0.66 }, { s: [0, 0.2], v: [0.2, 1], to: '#eef6fb', mid: 0.75 }] },
  Ivy: herbs('#6a3a1a', '#3f9a58', '#d8e6e2'),
  // Kit walks beside the child here and has the same body: fair hair, a pilot's orange suit and amber goggles
  Hugo: { dye: [{ keep: true, v: [0, 0.42], y: [0.9, 1.13], x: [-0.26, 0.26], z: [0.14, 1] }, { h: [185, 240], s: [0.18, 1], y: [1.02, 1.5], to: '#e0a030', mid: 0.5 }, { h: [55, 125], s: [0.3, 1], to: '#e8743a', mid: 0.5 }, { h: [345, 40], s: [0.2, 1], y: [1.07, 2], z: [-1, 0.06], to: '#f2c27a', mid: 0.5 }, { h: [345, 40], s: [0.2, 1], y: [1.33, 2], z: [0.05, 1], to: '#f2c27a', mid: 0.5 }, { h: [345, 40], s: [0.2, 1], y: [0.8, 1.08], z: [-1, -0.24], to: '#f2c27a', mid: 0.5 }, { h: [345, 24], s: [0.45, 1], v: [0, 0.62], y: [0.82, 1.0], z: [-0.25, -0.05], to: '#f2c27a', mid: 0.5 }, { h: [345, 36], s: [0.35, 1], v: [0, 0.72], y: [0.98, 2], to: '#f2c27a', mid: 0.36 }] },
  // ---- the dream kingdom
  Basil: wizard('#5a4ab0'),
  Wren: { dye: [{ h: [275, 356], s: [0.05, 1], y: [0.15, 0.85], to: '#8f86dc', mid: 0.92 }, { s: [0, 0.14], v: [0.4, 1], y: [0.95, 2], to: '#d6ccf4', mid: 0.98 }] },
};
/** The five villagers on the roads: [model, clothes]. Five bodies, so that no two of them, and no host, are one person. */
export const WALKER_LOOKS = [
  ['npc_sam_fisherman_v02', { dye: [{ h: [46, 100], s: [0.25, 1], y: [0.12, 1.2], to: '#5a86b0', mid: 0.45 }] }],
  ['npc_herbalist_v02', herbs('#7a4a2a', '#d98a3a', '#4a5f9a')],
  ['npc_forge_blacksmith_v01', null],
  ['npc_star_godmother_v01', granny('#4c7f5c', null)],
  ['npc_ben_merchant_v02', { dye: [{ h: [47, 100], s: [0.3, 1], to: '#b5523a', mid: 0.52 }] }],
];
