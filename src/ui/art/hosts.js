// (25/12, turn 155) The drawn faces of the hosts who run the same game in different lands, or whose person in the land is somebody special
// (core/hostlooks.js): a man is drawn as a man there, too. One entry for each name; ui/deep/<game>.js uses it for its board and its level map.
import * as K from './kit.js';
const L = K.LOOKS;
const SMITH = { ...L.grandpa, glasses: false, beard: 'full', cut: 'short', kind: 'apron', apron: '#8a4f2a', top: '#f1e6d2', legs: '#6a5a3a' };      // npc_forge_blacksmith_v01: white hair and beard, leather apron
export const HOST_FACES = {
  // ---- the village and the harbour
  Mimi: { ...L.waiter, skin: K.SKIN[1], cut: 'long', glasses: true, tie: undefined }, Max: { ...SMITH, hat: 'hard', kind: 'overall', legs: '#3f74b0' },
  Rex: { ...L.archer, cut: 'long', beard: 'full', hat: undefined, hair: K.HAIR.brown },
  Marina: { ...L.woman, skin: K.SKIN[1], cut: 'long', gold: false, legs: '#f7f0e4' }, Gus: { ...SMITH, kind: 'coat', top: '#8a4f2a', legs: '#4a3226' }, Barney: { ...L.fisher, hat: 'straw', kind: 'vest', top: '#6f8238', legs: '#66752f' },
  // ---- the forest, the mountain, the ruins, the sky, the fairy isle
  Rowan: { ...L.explorer, hair: K.HAIR.white, beard: 'full', old: true, top: '#6a9a3f', hatCol: '#6f9a3a' },
  Ingrid: { ...L.archer, cut: 'long', glasses: true, hat: undefined }, Olaf: L.fisher,
  Tobias: SMITH, Felix: { ...L.captain, tash: false }, Skye: { ...L.woman, skin: K.SKIN[1], cut: 'long', gold: false, hat: 'chef' }, Twinkle: { ...L.fairy, cut: 'long', hat: undefined },
  // ---- the volcano, the city, the dream kingdom
  Ash: { ...L.dad, tash: false, cut: 'none', hair: '#6a3320', beard: 'full', kind: 'apron', apron: '#8a4a2c', top: '#4a3a34', legs: '#3c302c' },
  Turbo: { ...L.racer, top: '#1f9fc0', legs: '#2c3a68' }, Comet: { ...L.racer, top: '#6a4ab8', legs: '#3a3478', hatCol: '#a884e8' },
  Tess: { ...L.woman, skin: K.SKIN[0], hair: '#2c2220', cut: 'long', glasses: true, gold: false, kind: 'coat', top: '#f0b030', legs: '#5a4636' },
};
