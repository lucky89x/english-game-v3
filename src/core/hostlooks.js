// (25/12, turn 155) The clothes and the hair of the people who run the mini games, so that the person in the land is the person drawn on the board
// (ui/art/kit.js LOOKS, MAP.faceOf in ui/deep/). Pure data; game/hostlook.js paints it.
//  - parts: { hair, top, bottom } for the painted models with *_tint materials (npc_mia_tailor_v01, npc_desert_…_v01), as tintBody does for residents;
//  - dye: rules for the models with ONE picture for everything (skin too, so a plain tint makes blue faces). A rule finds a colour in that picture and
//    paints it anew, light and shade stay: h [from, to] the hue in degrees (from > to goes over 360), s and v [least, most] saturation and brightness
//    0-1, x, y and z [from, to] where on the body in metres, in the pose
//    of the file with its arms out (y 0: the ground, x > 0: the left hand, z > 0: the front), to: the new colour, mid: the brightness in the picture
//    that becomes exactly `to`. cut: true takes the place away, keep: true leaves it as it is. The first rule that fits wins; where
//    its edge is soft the next one fills the rest, so a wide rule may follow a narrow one.
/** The young man under the yellow rain hat (npc_sam_fisherman_v03) without his fishing net: hat, a stripe over it, shirt, trousers. */
export const helmet = (hat, stripe, shirt, legs = shirt) => ({ dye: [{ keep: true, y: [1, 1.33], x: [-0.44, 0.44], z: [-0.14, 0.46], h: [0, 36], s: [0, 0.75] }, { cut: true, y: [0.3, 0.52], x: [-0.38, -0.09], z: [0, 1], h: [12, 68], s: [0, 0.85] }, { y: [0.51, 0.555], x: [-0.37, -0.05], z: [0, 1], h: [12, 68], to: legs, mid: 0.9 },
  { y: [1.2, 2], x: [-0.07, 0.07], h: [34, 65], s: [0.1, 1], to: stripe, mid: 0.95 }, { y: [0.98, 2], x: [-0.6, 0.6], h: [33, 65], s: [0.1, 1], to: hat, mid: 0.95 }, { y: [0.55, 2], h: [195, 235], s: [0.12, 1], to: shirt, mid: 0.75 }, { y: [0.3, 2], h: [195, 235], s: [0.12, 1], to: legs, mid: 0.55 }] });
/** The singer's body (npc_anna_bard_v03): her red hair in another colour, and her green waistcoat when `vest` is given. The first two rules keep the cheeks and the ears. */
export const singer = (hair, vest) => ({ dye: [{ keep: true, y: [0.86, 1.2], x: [-0.345, 0.32], z: [0.06, 1], h: [5, 45], s: [0, 0.62] }, { keep: true, y: [0.88, 1.06], z: [-0.17, -0.06], s: [0, 0.6] }, { h: [335, 14], s: [0.12, 1], y: [0.6, 2], z: [-2, 0.02], x: [-0.5, 0.5], to: hair, mid: 0.85 }, { h: [335, 22], s: [0.12, 1], y: [0.8, 2], x: [0.33, 1], to: hair, mid: 0.85 }, { h: [335, 14], s: [0.12, 1], y: [0.8, 2], x: [-1, -0.33], to: hair, mid: 0.85 }, { h: [335, 14], s: [0.2, 1], y: [1.2, 2], to: hair, mid: 0.85 }, { h: [335, 12], s: [0.55, 1], y: [0.75, 2], to: hair, mid: 0.85 }, ...(vest ? [{ h: [140, 185], s: [0.3, 1], y: [0.3, 0.95], to: vest, mid: 0.6 }] : [])] });
export const HOST_LOOKS = {
  // ---- the village
  Mimi: { dye: [{ h: [150, 205], s: [0.25, 1], y: [0.78, 2], to: '#2f2320', mid: 0.7 }, { h: [150, 205], s: [0.25, 1], y: [0, 0.78], to: '#ffffff', mid: 0.7 }, { s: [0, 0.2], v: [0.45, 1], y: [0.2, 0.8], to: '#e8584a', mid: 0.92 }, { h: [205, 250], s: [0.3, 1], y: [0.1, 0.4], to: '#f4efe6', mid: 0.45 }] },
  Rex: { parts: { hair: '#8a5a34', top: '#62b85a', bottom: '#94704c' } },
  Max: { dye: [{ h: [12, 42], s: [0.42, 1], y: [0.42, 1.06], x: [-0.25, 0.25], to: '#3f74b0', mid: 0.52 }] },      // blue dungarees: the smith who walks through the village (game/walkers.js) has the brown apron
  Leo: helmet('#f4f1ea', '#e5482f', '#e5482f'),
  // ---- the harbour and the forest
  Marina: singer('#6a3f22'),
  Clover: { dye: [{ keep: true, y: [0.66, 0.84], x: [-0.12, 0.12], z: [0.12, 1] }, { h: [310, 358], s: [0.25, 1], y: [0.55, 2], to: '#d3702c', mid: 0.9 }, { h: [255, 310], s: [0.2, 1], to: '#8fc06a', mid: 0.75 }] },
  // ---- the desert
  Kamal: { parts: { hair: '#2c2220', top: '#d8a040', bottom: '#8a5a2c' } },
  Layla: { dye: [{ h: [48, 170], s: [0.12, 1], y: [0.62, 2], to: '#8a62c4', mid: 0.55 }, { h: [55, 170], s: [0.25, 1], to: '#8a62c4', mid: 0.55 }] },
  Salim: { parts: { hair: '#2c2220', top: '#2f8a90', bottom: '#1f5a62' } },
  // ---- the mountain, the ruins, the sky
  Ingrid: { dye: [{ h: [150, 205], s: [0.25, 1], y: [0.78, 2], to: '#74401f', mid: 0.7 }, { h: [150, 205], s: [0.25, 1], y: [0, 0.78], to: '#fff4dc', mid: 0.7 }, { s: [0, 0.2], v: [0.45, 1], y: [0.2, 0.8], to: '#4f9a4a', mid: 0.92 }, { h: [205, 250], s: [0.3, 1], y: [0.1, 0.4], to: '#7a5a3a', mid: 0.45 }] },
  Olaf: { dye: [{ keep: true, y: [0.9, 1.36], x: [-0.2, 0.2], z: [0.06, 1], h: [0, 34] }, { h: [22, 56], s: [0.2, 1], y: [1.24, 2], to: '#e87a30', mid: 0.8 }, { h: [46, 100], s: [0.25, 1], y: [0.51, 1.2], to: '#f0c23a', mid: 0.5 }, { h: [46, 100], s: [0.25, 1], y: [0.12, 0.51], to: '#3f5a78', mid: 0.4 }] },
  Iris: { parts: { hair: '#2c2220', top: '#b85a8c', bottom: '#f4e2ea' } },
  Felix: helmet('#f4f1ea', '#2c4f86', '#2c5a8a', '#2a3550'),
  Skye: { dye: [{ h: [300, 360], s: [0.02, 0.3], y: [0.3, 0.75], x: [-0.2, 0.2], z: [0.1, 1], to: '#fff6e8', mid: 0.97 }, { h: [300, 345], s: [0.2, 1], y: [0, 1.0], to: '#3aa09a', mid: 0.95 }] },
  // ---- the fairy isle, the volcano, the crystal cave
  Twinkle: { dye: [{ keep: true, y: [0.93, 1.1], x: [-0.23, 0.23], z: [0.1, 1], h: [225, 300] }, { h: [235, 285], s: [0.12, 1], y: [0.68, 2], to: '#f0c050', mid: 0.85 }, { h: [235, 285], s: [0.12, 1], z: [-2, -0.02], to: '#f0c050', mid: 0.85 }, { h: [235, 285], s: [0.12, 1], to: '#e8f6ff', mid: 0.75 }, { h: [38, 65], s: [0.2, 1], y: [0, 0.75], to: '#6aa8ec', mid: 0.95 }] },
  Bluebell: { dye: [{ keep: true, y: [0.66, 0.84], x: [-0.12, 0.12], z: [0.12, 1] }, { h: [310, 358], s: [0.25, 1], y: [0.55, 2], to: '#eebc50', mid: 0.9 }, { h: [55, 150], s: [0.25, 1], y: [0, 0.75], to: '#5a98e8', mid: 0.6 }, { h: [255, 310], s: [0.2, 1], to: '#a8cdf6', mid: 0.75 }] },
  Mira: { dye: [{ h: [195, 235], s: [0.3, 1], to: '#ee7a2c', mid: 0.8 }] },
  Jade: { dye: [{ h: [235, 285], s: [0.12, 1], y: [0.68, 2], to: '#2c2220', mid: 0.85 }, { h: [235, 285], s: [0.12, 1], z: [-2, -0.02], to: '#2c2220', mid: 0.85 }, { h: [235, 285], s: [0.12, 1], to: '#f0c050', mid: 0.75 }, { h: [38, 65], s: [0.2, 1], y: [0, 0.75], to: '#2fa08c', mid: 0.95 }] },
  // ---- the city, the dream kingdom
  Tess: { dye: [{ h: [150, 205], s: [0.25, 1], y: [0.78, 2], to: '#2c2220', mid: 0.7 }, { h: [150, 205], s: [0.25, 1], y: [0, 0.78], to: '#fff4dc', mid: 0.7 }, { s: [0, 0.2], v: [0.45, 1], y: [0.2, 0.8], x: [-0.3, 0.3], to: '#f0b030', mid: 0.92 }, { h: [190, 300], s: [0, 0.3], v: [0.45, 1], y: [0.6, 0.9], to: '#f0b030', mid: 0.92 }, { h: [205, 250], s: [0.3, 1], y: [0.1, 0.4], to: '#5a4636', mid: 0.45 }] },      // Nova's body, but another person: Nova stands by the station and Juno (auburn, pale blue coat) by the tower
  Turbo: helmet('#f4f8fc', '#e5482f', '#1f9fc0', '#2c3a68'),
  Pixel: { parts: { hair: '#8f4f26', top: '#3a86c8', bottom: '#f4e2ea' } },
  Nell: { dye: [{ h: [50, 170], s: [0.15, 1], to: '#b9626e', mid: 0.52 }, { h: [5, 48], s: [0.25, 1], y: [0.12, 0.85], x: [-0.4, 0.4], to: '#7f4354', mid: 0.36 }] },      // rose, not purple: Stella, who stands 9 m away, is a grey-haired woman in purple
  Sandy: { dye: [{ keep: true, y: [0.75, 1.1], x: [-0.27, 0.27], z: [0.12, 1], h: [0, 50], s: [0, 0.55] }, { h: [22, 62], s: [0.06, 1], y: [1.2, 2], to: '#2c2220', mid: 0.9 }, { h: [31, 62], s: [0.2, 1], y: [0.75, 2], to: '#2c2220', mid: 0.9 }, { h: [27, 62], s: [0.4, 1], y: [0.75, 2], to: '#2c2220', mid: 0.9 }, { h: [295, 350], s: [0.3, 1], y: [0.8, 2], to: '#e8485a', mid: 0.9 }, { h: [295, 345], s: [0.2, 1], y: [0, 0.8], to: '#f0a03a', mid: 0.9 }, { h: [235, 290], s: [0.2, 1], to: '#fff2e2', mid: 0.85 }] },
  Comet: helmet('#8a62d0', '#e5482f', '#6a4ab8', '#3a3478'),
};
/** Two hosts with the same key are the same person to a child: file and colours. */
export const lookKey = (host) => `${host.file} ${JSON.stringify(host.look || host.tint || '')}`;
