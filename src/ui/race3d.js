// (23/12, turn 143) The race itself (the kart, the rivals, what lies on the road) is core/deep/race.js raceSim: the same rules for today's race and for the
// levels (opts.lv), also played by the bots of tests/game_race.test.mjs. This file builds the world, draws it and keeps the order of a visit: garage, a try
// without points (first visit of levels 2 and 3), countdown, race, the pit after lap 2 (ui/deep/race_pit.js), last lap, look back, stars.
// Level 4, the Grand Prix, is two races of two laps in one visit: rivals, briefing, race one, look back, table, briefing, race two (the other way round), look back,
// table, podium, stars. Its boards are in ui/deep/race_cup.js; `gp` below keeps what belongs to the whole visit.
// Pictures without the whole game: node tests/race_look.mjs <folder>.
// Kart Race 3D (23/11): the user's own race prototype (Village_Arcade/Race/Play.html, models in assets/models/race) made into the
// game's race. A closed track of three laps, six karts to choose from, three rivals, letters of the unit's words to collect and
// spell, coins, cones, and (new) item boxes: a boost, or a shot that spins the kart ahead. A speed pad now and then, a mini map,
// a countdown and a garage. It is drawn with its own WebGL renderer onto the arcade's 2D canvas (so the arcade's window, input,
// results and word rewards work as for every other board game).
import * as THREE from 'three';
import { startEngine, engineSpeed, stopEngine, raceSfx } from '../audio.js';
import { rule } from '../core/tiers.js';
import * as K from './art/kit.js';
import * as G from '../core/deep/race.js';
import * as U from './deep/race.js';
import * as C from './deep/race_cup.js';
import { withLevel } from './levels.js';
import { inBox } from './landgames.js';

export const KART_NAMES = ['scarlet', 'azure', 'dune', 'violet', 'ranger', 'blossom'];
export const KART_LABEL = ['Đỏ san hô', 'Xanh biển', 'Buggy vàng', 'Tím', 'Buggy xanh lá', 'Hồng'];
export const RACE_FILES = [...KART_NAMES.map((n) => `race/kart_${n}`), ...['race_start_gate', 'race_grandstand', 'race_pit_tent', 'race_scoreboard', 'race_podium', 'race_chevron', 'race_flag', 'race_tire_stack', 'race_cone', 'race_hay_bales', 'race_lamp', 'race_banner', 'race_safety_barrier'].map((n) => `race/${n}`), 'bld_farm_barn', 'bld_anna_house', 'stall_fruit', 'tree_pine_v02', 'tree_birch_v02'];      // (26/11) the barn, house and fruit stall are the village's own files (the copies in race/ were byte-identical)
/** Loads every file with the game's cached loader (gltf(name) → { scene }); resolves to { shortName: scene }. */
export async function loadRaceAssets(gltf) {
  const out = {};
  await Promise.all(RACE_FILES.map(async (f) => { const g = await gltf(f); g.scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.side = THREE.DoubleSide; }); out[f.replace(/^race\//, '')] = g.scene; }));
  return out;
}

// (24/11) "the lane is too narrow, the speed too fast for the lap, and the circuit always a circle": a road half as wide again, a circuit of about 610 m
// with a long straight, a hairpin, an S-bend and a back straight (it was a 270 m oval), and a slower kart.
const HALF = G.HALF, SC = HALF / 4.15, LAPS = G.LAPS, TAU = Math.PI * 2;
const CURVE_PTS = [[-90, -70], [-30, -74], [40, -74], [92, -66], [116, -36], [108, 0], [84, 22], [56, 16], [34, 34], [8, 58], [-30, 60], [-70, 46], [-104, 20], [-116, -18], [-110, -52]];
/** (24/11) The race on each map: the village oval-with-bends, a long coastal loop in the harbour, a twisting rally through the forest. Higher maps are faster and the rivals keener. */
export const VARIANTS = {
  village: { title: 'Kart Race', pts: CURVE_PTS, ground: 0x91ba68, sky: 0x9fd9ee, fogc: 0xb9e0e7, fogd: 0.0042, cruise: 16, rival: 0, trees: 110, houses: true, id: 'race2' },
  harbor: { title: 'Coast Race', pts: [[-120, -60], [-50, -66], [30, -66], [100, -58], [132, -20], [118, 24], [70, 40], [40, 22], [10, 40], [-20, 70], [-70, 66], [-110, 40], [-128, -10]], ground: 0xe4d29a, sky: 0x8fd0f0, fogc: 0xcde9f2, fogd: 0.0034, cruise: 18, rival: 0.04, trees: 34, houses: false, id: 'race2h' },
  forest: { title: 'Forest Rally', pts: [[-96, -44], [-48, -66], [4, -52], [48, -72], [98, -54], [122, -12], [102, 30], [64, 46], [36, 76], [-12, 68], [-44, 86], [-88, 68], [-104, 26], [-108, -12]], ground: 0x5d8c4c, sky: 0xa7cdb8, fogc: 0xbcd8c4, fogd: 0.0072, cruise: 17, rival: 0.07, trees: 230, houses: false, id: 'race2f' },
  // (26/11, turn 63) the circuits of the later lands: the same roads in other colours, faster karts and a stronger rival
  desert: { title: 'Dune Rally', pts: [[-120, -60], [-50, -66], [30, -66], [100, -58], [132, -20], [118, 24], [70, 40], [40, 22], [10, 40], [-20, 70], [-70, 66], [-110, 40], [-128, -10]], ground: 0xe8d08c, sky: 0xf4dca6, fogc: 0xf2e2b8, fogd: 0.0036, cruise: 19, rival: 0.1, trees: 14, houses: false, id: 'race2d' },
  city: { title: 'Neon Grand Prix', pts: [[-96, -44], [-48, -66], [4, -52], [48, -72], [98, -54], [122, -12], [102, 30], [64, 46], [36, 76], [-12, 68], [-44, 86], [-88, 68], [-104, 26], [-108, -12]], ground: 0x59636f, sky: 0x39457a, fogc: 0x56649a, fogd: 0.0038, cruise: 21, rival: 0.14, trees: 20, houses: true, id: 'race2c' },
  dream: { title: 'Star Race', pts: CURVE_PTS, ground: 0xc6b6f0, sky: 0x6a5ab0, fogc: 0xa898de, fogd: 0.004, cruise: 22, rival: 0.18, trees: 40, houses: false, id: 'race2s' },
};
/** (22/12, turn 142) The land's and the tier's bonus of the rivals together: with more, the city and the dream could not be won by the best driving. */
const RIVAL_MAX = 0.1;
/** (22/12, turn 142) Four cones more in the middle lane of the first tracks at tier 1 (parts of a lap): without steering a race is not won any more. */
const MID_CONES = { village: [0.12, 0.33, 0.55, 0.78], forest: [0.12, 0.33, 0.55, 0.78] };
const damp = (a, b, lambda, dt) => THREE.MathUtils.damp(a, b, lambda, dt);

let shared = null;      // one WebGL renderer for every race (a second context per race would leak)
function renderer() {
  if (!shared) { const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.outputColorSpace = THREE.SRGBColorSpace; shared = r; }
  return shared;
}
function token(text, fill = '#ffcf57', ink = '#533a22', rim = '#8e5425') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = fill; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.strokeStyle = rim; g.lineWidth = 6; g.stroke();
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 69px Segoe UI, sans-serif'; g.fillText(text, 64, 67);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** opts: { assets (from loadRaceAssets), tier, rnd, variant (the track), lv: null (today's race) or { level, rows, st, helper, first, grade } of main.js } */
export function raceGame3d({ assets, tier = 1, rnd = Math.random, variant = 'village', lv = null }) {
  const VR = VARIANTS[variant] || VARIANTS.village, track = VARIANTS[variant] ? variant : 'village', R = { ...rule('race', tier) }, own = []; R.rival = Math.min(RIVAL_MAX, (R.rival || 0) + VR.rival);      // own: geometries and materials made here, disposed at the end
  const level = lv ? lv.level : 0, PACE = level ? G.PACE[level] : { cruise: VR.cruise, rival: R.rival };      // in a level the level sets the numbers, on every track; the land keeps its circuit and its colours
  const mk = (x) => { own.push(x); return x; };
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1.5, 0.12, 700);
  const curve = new THREE.CatmullRomCurve3(VR.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'); curve.arcLengthDivisions = 4000;
  const length = curve.getLength(), shape = G.trackOf(VR.pts), bend = (d) => shape.bend(d / length * shape.length);
  const at = (d, x = 0) => { const t = (((d % length) + length) % length) / length, p = curve.getPointAt(t), f = curve.getTangentAt(t); p.x -= f.z * x; p.z += f.x * x; return [p, Math.atan2(f.x, f.z)]; };
  let back = 1;      // -1: race two of the Grand Prix, the same circuit the other way round
  const on = (d, x = 0) => { if (back > 0) return at(d, x); const [p, yaw] = at(-d, -x); return [p, yaw + Math.PI]; };      // on: where something of the race is; at: the circuit itself
  const model = (n) => { const m = assets[n].clone(true); return m; };
  const put = (n, d, x, scale = 1, turn = 0) => { const o = model(n), [p, yaw] = at(d, x); o.position.copy(p); o.rotation.y = yaw + turn; o.scale.setScalar(scale); scene.add(o); return o; };

  // ---- the world (as in the prototype)
  scene.background = new THREE.Color(VR.sky); scene.fog = new THREE.FogExp2(VR.fogc, VR.fogd);
  const day = new THREE.HemisphereLight(0xfff2d7, 0xabbf9d, 2.0); scene.add(day); const sun = new THREE.DirectionalLight(0xfff1d7, 2.05); sun.position.set(-35, 55, -25); scene.add(sun);
  const ground = new THREE.Mesh(mk(new THREE.BoxGeometry(900, 0.3, 900)), mk(new THREE.MeshStandardMaterial({ color: VR.ground, roughness: 1 }))); ground.position.y = -0.22; scene.add(ground);
  const roadP = [], roadC = [];
  const quad = (p, c) => { const col = new THREE.Color(c); for (const i of [0, 1, 2, 0, 2, 3]) { roadP.push(...p[i].toArray()); roadC.push(col.r, col.g, col.b); } };
  const strip = (d0, d1, x0, x1, y, c) => quad([at(d0, x0)[0], at(d0, x1)[0], at(d1, x1)[0], at(d1, x0)[0]].map((p) => (p.y = y, p)), c);
  const SEGS = Math.round(length / 0.95);
  for (let j = 0; j < SEGS; j++) {
    const a = length * j / SEGS, b = length * (j + 1) / SEGS; strip(a, b, -HALF, HALF, 0, j % 28 < 14 ? 0x625f6c : 0x656270);
    for (const sg of [-1, 1]) strip(a, b, HALF * sg, (HALF + 0.5) * sg, 0.024, (j >> 1) % 2 ? 0xffeddd : 0xcb5147);
    if (j % 9 < 4) strip(a, b, -0.042, 0.042, 0.018, 0xffeac1);
  }
  for (let j = 0; j < Math.round(HALF * 4); j++) for (let k = 0; k < 2; k++) strip(k * 0.43, k * 0.43 + 0.43, -HALF + j * 0.5, -HALF + 0.5 + j * 0.5, 0.04, (j + k) % 2 ? 0xfff3e1 : 0x36353b);      // the start line
  const padSpots = G.padsOf(length);
  if (level < 4) for (const [d, l] of padSpots) { strip(d, d + 4.2, l - 1.5, l + 1.5, 0.05, 0x2fd2ff); for (const k of [0.25, 2.05]) for (const q of [-1, 1]) quad([[k, q * 1.1], [k + 1.2, 0], [k + 2, 0], [k + 0.8, q * 1.1]].map(([a, x]) => { const p = at(d + a, l + x)[0]; p.y = 0.06; return p; }), 0xdffbff); }      // speed pads with two arrows on each (they were two bars, but the card speaks of arrows)
  const roadGeo = mk(new THREE.BufferGeometry()); roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadP, 3)); roadGeo.setAttribute('color', new THREE.Float32BufferAttribute(roadC, 3)); roadGeo.computeVertexNormals();
  const tar = mk(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: true })); scene.add(new THREE.Mesh(roadGeo, tar));
  const padSets = level < 4 ? null : [1, -1].map((way) => {      // two sets of blue strips: their arrows point the way of the race (in race two everything lies in the other lane)
    const pos = [], col = [], was = back; back = way; const piece = (p, y, c) => { const q = new THREE.Color(c); for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(p[i].x, y, p[i].z); col.push(q.r, q.g, q.b); } }, spot = (d, x) => on(d, x * way)[0];
    for (const [d, l] of padSpots) { for (let k = 0; k < 4; k++) piece([[k, -1.5], [k, 1.5], [k + 1, 1.5], [k + 1, -1.5]].map(([a, x]) => spot(d + a * 1.05, l + x)), 0.05, 0x2fd2ff); for (const k of [0.25, 2.05]) for (const q of [-1, 1]) piece([[k, q * 1.1], [k + 1.2, 0], [k + 2, 0], [k + 0.8, q * 1.1]].map(([a, x]) => spot(d + a, l + x)), 0.06, 0xdffbff); }
    back = was; const geo = mk(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(geo, tar); m.visible = way > 0; scene.add(m); return m;
  }), signs = [];
  put('race_start_gate', 1, 0, 1.57 * SC, Math.PI); put('race_grandstand', 10, -8 * SC, 2.2, -Math.PI / 2); put('race_pit_tent', -9, 8 * SC, 1.9, Math.PI / 2); put('race_scoreboard', 13, 7 * SC, 1.65, Math.PI * 0.71); put('race_podium', 20, -7 * SC, 1.3, -Math.PI * 0.71);
  for (let j = 0; j < VR.trees; j++) { const o = put(j % 4 ? 'tree_pine_v02' : 'tree_birch_v02', j * length / VR.trees, (j % 2 ? 1 : -1) * (9 + (j * 7) % 11) * SC, 1.0 + (j % 3) * 0.22, j); o.scale.multiplyScalar(0.48); }      // (06/12) Tripo L3, L4 (6-6.5 m in the file)
  for (let j = 0; j < 46; j++) { const d = length * j / 46; if (j % 3 === 1) signs.push(put('race_chevron', d, (HALF + 1.15), 1.25, Math.PI)); if (j % 3 === 0) signs.push(put('race_flag', d, -(HALF + 0.95), 1.4, Math.PI)); if (j % 4 === 2) put('race_tire_stack', d, (HALF + 1.25), 1.3); if (j % 6 === 5) put('race_hay_bales', d, -(HALF + 1.45), 1.3); if (j % 6 === 0) put('race_lamp', d, (HALF + 1.45), 1.5); }
  if (VR.houses) for (const [b, d, x, sc] of [['bld_farm_barn', 34, 17, 1.65], ['bld_anna_house', 58, -16, 1.25], ['stall_fruit', -20, -10, 1.24], ['bld_farm_barn', length * 0.61, 20, 1.35], ['bld_anna_house', length * 0.44, -19, 1.55], ['bld_farm_barn', length * 0.12, 21, 1.5], ['bld_anna_house', length * 0.27, 19, 1.4], ['stall_fruit', length * 0.35, -13, 1.3], ['bld_farm_barn', length * 0.82, -21, 1.5], ['bld_anna_house', length * 0.93, 18, 1.35], ['stall_fruit', length * 0.7, 14, 1.3]]) put(b, d, x * SC * 0.8 + (x > 0 ? 3 : -3), sc, x > 0 ? 1.45 : -1.45);
  { const src = assets.race_safety_barrier; let bm = null; if (src) { src.updateMatrixWorld(true); src.traverse((o) => { if (o.isMesh && !bm) bm = o; }); }
    if (bm) {      // the user's safety barriers (24/11) on the outside of every corner, as instanced meshes
      const list = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1.5, 1.5, 1.5);
      for (let d = 0; d < length; d += 2.6) { const y0 = at(d - 7)[1], y1 = at(d + 7)[1], dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)); if (Math.abs(dy) < 0.2) continue; const [p, yaw] = at(d, Math.sign(dy) * (HALF + 1.15)); m4.compose(p, q.setFromEuler(e.set(0, yaw - Math.PI / 2, 0)), sc); list.push(m4.clone().multiply(bm.matrixWorld)); }
      if (list.length) { const im = new THREE.InstancedMesh(bm.geometry, bm.material, list.length); list.forEach((m, k) => im.setMatrixAt(k, m)); im.frustumCulled = false; scene.add(im); }
    } }
  const inst = (shape, list, lit = true) => {
    const mat = mk(lit ? new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }) : new THREE.MeshBasicMaterial()), batch = new THREE.InstancedMesh(mk(shape), mat, list.length), dummy = new THREE.Object3D();
    list.forEach(([pt, sc, color, rot], i) => { dummy.position.copy(pt); dummy.scale.fromArray(sc); dummy.quaternion.copy(rot || new THREE.Quaternion()); dummy.updateMatrix(); batch.setMatrixAt(i, dummy.matrix); batch.setColorAt(i, new THREE.Color(color)); });
    scene.add(batch);
  };
  const beams = [], blossoms = [], foliage = [], gravel = [], clouds = [], hills = [], snow = [], wild = [0xffc952, 0xff89a9, 0xb99af2, 0xffead2];
  const seg = (a, b, side, height, color) => { const delta = b.clone().sub(a), pos = a.clone().lerp(b, 0.5); beams.push([pos, [side, delta.length(), height], color, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize())]); };
  for (let i = 0; i < 230; i++) {      // a wooden fence both sides, flower pots and stones
    const d = length * i / 230;
    for (const s of [-1, 1]) {
      if (i % 46 < 3) continue;
      const [a] = at(d, (HALF + 1.45) * s), [b] = at(d + length / 230, (HALF + 1.45) * s); const post = a.clone(); post.y = 0.47; beams.push([post, [0.135, 0.94, 0.135], i % 3 ? 0x92552f : 0xa96636]);
      for (const h of [0.35, 0.69]) { const p = a.clone(), q = b.clone(); p.y = q.y = h; seg(p, q, 0.07, 0.097, 0xbf864d); }
      if (i % 3 === 0) { const [center] = at(d + 1.3, s * (HALF + 2.25 + (i % 5) * 0.35)); for (let j = 0; j < 6; j++) { const pot = center.clone().add(new THREE.Vector3(0.34 * Math.cos(j * 2.4), 0.12 + 0.06 * Math.sin(j), 0.32 * Math.sin(j * 2.4))); foliage.push([pot, [0.32, 0.22, 0.25], j % 2 ? 0x729b3c : 0x91b148]); for (let k = 0; k < 3; k++) blossoms.push([pot.clone().add(new THREE.Vector3(0.12 * Math.cos(k * 2.2), 0.18, 0.12 * Math.sin(k * 2.2))), [0.073, 0.052, 0.07], wild[(i + j) % 4]]); } }
      if (i % 4 === 0) { const [rock] = at(d + 1.8, s * (HALF + 2.45 + i % 5)); rock.y = 0.11; gravel.push([rock, [0.45, 0.22, 0.31], i % 2 ? 0xafada3 : 0xb7ab91]); }
    }
  }
  for (let j = 0; j < 30; j++) {      // far hills with snow caps and clouds
    const a = j * 2.399, rad = (170 + 50 * Math.sin(j) ** 2), h = 14 + 26 * (0.5 + 0.5 * Math.sin(j * 3.37)), p = new THREE.Vector3(Math.cos(a) * rad, -1, Math.sin(a) * rad);
    hills.push([p, [26 + j % 6 * 1.6, h, 28 + j % 9 * 1.6], j % 2 ? 0x6ca693 : 0x7fa6bc]); if (j % 3 === 0) snow.push([p.clone().add(new THREE.Vector3(0, h * 0.67, 0)), [6, h * 0.23, 6.5], 0xe4f5ef]);
    if (j % 3) continue; const sky = new THREE.Vector3(Math.cos(a) * 280, 39 + j % 12, Math.sin(a) * 280);
    for (let k = 0; k < 5; k++) clouds.push([sky.clone().add(new THREE.Vector3((k - 2) * 2.6, 2 * Math.sin(k * 0.8), 1.6 * Math.cos(k))), [9, 3.2 + 1.2 * Math.sin(k * 0.8), 5.5], 0xf8f7eb]);
  }
  inst(new THREE.BoxGeometry(1, 1, 1), beams); inst(new THREE.IcosahedronGeometry(1, 0), foliage); inst(new THREE.IcosahedronGeometry(1, 0), blossoms); inst(new THREE.DodecahedronGeometry(1, 0), gravel);
  inst(new THREE.IcosahedronGeometry(1, 1), hills); inst(new THREE.IcosahedronGeometry(1, 1), snow); inst(new THREE.SphereGeometry(1, 10, 6), clouds, false);

  // ---- karts
  let pick = 0, player = null; const rivals = [];
  const makeKart = (i) => {
    const o = model(`kart_${KART_NAMES[i]}`), shadow = new THREE.Mesh(mk(new THREE.CircleGeometry(1, 24)), mk(new THREE.MeshBasicMaterial({ color: 0x2d3037, transparent: true, opacity: 0.25, depthWrite: false })));
    shadow.rotation.x = -Math.PI / 2; shadow.scale.set(0.87, 1.22, 1); shadow.position.y = 0.035; o.add(shadow); scene.add(o); return o;
  };
  const choose = (i) => { pick = (i + 6) % 6; if (player) scene.remove(player); player = makeKart(pick); };
  choose(0);
  const others = () => [0, 1, 2, 3, 4, 5].filter((k) => k !== pick);
  const buildRivals = () => { for (const r of rivals) scene.remove(r.car); rivals.length = 0; (level === 4 ? C.kartsOf(pick) : others().slice(0, 3)).forEach((k) => rivals.push({ car: makeKart(k), col: U.COLS[k] })); };
  buildRivals();

  // ---- things on the track: cones, stars, item boxes (the blue strips are painted on the road)
  const tokens = new Map(), tok = (text, fill, ink, rim) => { const k = [text, fill, ink, rim].join('|'); if (!tokens.has(k)) tokens.set(k, token(text, fill, ink, rim)); return tokens.get(k); };
  const sprite = (map, size = 1.12) => { const s = new THREE.Sprite(mk(new THREE.SpriteMaterial({ map, depthWrite: false }))); s.scale.set(size, size, 1); s.renderOrder = 5; scene.add(s); return s; };
  const MID = Object.values(MID_CONES)[0], things = G.thingsOf(length, level ? MID : tier === 1 ? MID_CONES[variant] || [] : []);
  const shown = new Map(); for (const it of things) { let o = null; if (it.kind === 'cone') o = put('race_cone', it.d, it.l, 1.65); else if (it.kind !== 'pad') { o = sprite(it.kind === 'coin' ? tok('★') : tok('?', '#c78bff', '#ffffff', '#6a2ea8'), it.kind === 'coin' ? 1.12 : 1.25); o.position.copy(at(it.d, it.l)[0]); } if (o) shown.set(it, o); }
  const place3d = () => { for (const [it, o] of shown) { const [p, yaw] = on(it.d, it.l); o.position.x = p.x; o.position.z = p.z; if (it.kind === 'cone') o.rotation.y = yaw; } };

  // ---- state
  const slow = lv && lv.helper ? 0.04 : 0, gp = level === 4 ? { ...G.cupPlan(lv.grade || 6, lv.st, rnd, track), n: 0, picks: [], orders: [], sums: [], cones: 0, coins: 0, score: 0, blocked: 0, drifts: 0, was: null } : null;
  let race = G.raceSim({ length, bend, things, rnd, level, ...PACE, slow, laps: gp ? G.CUP.laps : LAPS });
  const name = G.HOST[track], look = U.FACE[track], fx = new K.Fx(), stop = level === 2 || level === 3 ? G.pitStop(lv.grade || 6, lv.st, rnd) : null, picks = {}, right = {};
  let S = race;      // the race that is drawn: the real one, or the try before it
  const TOUCH = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;      // touched: she plays with a finger or the mouse now, so the signs name the things to press
  const g = { big: true, aspect: 1.5, directTouch: true, touched: TOUCH, title: '🏎 ' + VR.title, get sim() { return race; }, get bend() { return race.bend || bend; }, things, length, track, look, hostName: name, endT: 0, over: false, fov: 55 };
  g.help = gp ? 'Hai cuộc đua, mỗi cuộc 2 vòng, cộng điểm lấy cúp. ← → (A D) lái; trong khúc cua giữ thêm ↓ (S) để trượt. Space dùng món trong ô. Trước mỗi cuộc đua: đọc rồi chọn lốp, đồ, kế hoạch (R nghe lại, ↑ quay lại).' : level >= 3 ? 'Đua 3 vòng. ← → (A D) lái; trong khúc cua giữ thêm ↓ (S) để trượt, thả ra là tăng tốc. Space dùng món trong ô. Hết vòng 2 vào trạm: đọc rồi chọn đồ (R nghe lại).' : level === 2 ? 'Đua 3 vòng. ← → (A D) lái, ↓ (S) phanh, Space dùng món trong ô. Hết vòng 2 vào trạm: đọc rồi chọn đồ (R nghe lại).' : 'Đua 3 vòng với 3 đối thủ. ← → (A D) lái, ↓ (S) phanh. Chỉ cần lái thật tốt: nhặt xu ★, né cọc. Ô ? cho tăng tốc hoặc đạn: bấm Space để dùng. Vạch xanh = tăng tốc, tránh cọc.';
  g.help += ' Màn hình chạm: giữ nửa trái hoặc nửa phải để lái, chạm ô món đồ để dùng.';
  // the race under its old names, read by tests/game_fixes142.test.mjs; read() keeps them up to date
  const items = things; let distance = 0, lane = 0, item = null; const read = () => { ({ distance, lane, item } = race); };
  let state = 'garage', countdown = 3, flashText = '', pop = 0, popFor = 1, paused = false, pit = null, part = 0, finger = '', skip = false, clock = 0, tries = 0, tryLeft = 0, verdict = null, hop = 0;
  const flash = (text, s = 0.7) => { flashText = text; pop = popFor = s; };
  Object.defineProperty(g, 'coins', { get: () => race.coins, set: (v) => { race.coins = v; } });
  Object.defineProperty(g, 'state', { get: () => state }); Object.defineProperty(g, 'pit', { get: () => pit }); Object.defineProperty(g, 'now', { get: () => S });      // now: the race that is driven, the real one or the try
  const place = () => race.place(), score = () => G.scoreOf(race), card = lv && lv.first ? U.wideCard(lv.rows[level - 1], level, { look, name, ...(gp ? { pic: C.cupIdea } : {}) }) : null; g.card = card;
  const count = (n) => { state = 'count'; countdown = n; flash(String(Math.ceil(n)), 1); };
  const grid = () => { S = race; buildRivals(); race.reset(); weather(stop ? stop.tyre.now : 'sun', true); count(3); };
  // ---- the Grand Prix: one board after the other, with a race between them
  const show = (board, then) => { stopEngine(); g.engineOn = false; pit = board; pit.then = then; state = 'pit'; };
  const fits = (got) => { const q = gp.races[gp.n], quiet = !got, a = got || { tyre: q.tyre.a, part: q.part.a, plan: q.plan.a }; if (!quiet) gp.picks[gp.n] = a; return { cond: q.tyre.cond, tyre: a.tyre, trouble: q.part.cond, part: a.part, plan: a.plan, trick: q.plan.cond, star: gp.star, patches: G.patchesOf(length, things, rnd, q.tyre.cond === 'mud' ? 10 : 8) }; };
  const cupRace = (got) => {      // race one or two begins: the way round, the sky, what lies on the road
    pit = null; const q = gp.races[gp.n], turn = gp.n && back > 0; back = gp.n ? -1 : 1; if (turn) things.forEach((t) => { t.l = -t.l; }); things.forEach((t) => { t.round = -1; }); place3d(); padSets.forEach((m, i) => { m.visible = (i === 0) === (back > 0); }); if (turn) { signs.forEach((o) => { o.rotation.y += Math.PI; }); evening(); }
    const turned = (d) => (back > 0 ? bend(d) : -bend(-d)); race = G.raceSim({ length, bend: turned, things, rnd, level, ...PACE, slow, laps: G.CUP.laps }); race.bend = turned; S = race; buildRivals(); const fit = fits(got); race.enter(fit); gp.on = gp.n; spill(q.tyre.cond, fit.patches); weather(q.then, true); told = false; count(3);
  };
  const brief = () => { const n = gp.n; show(C.briefBoard({ q: gp.races[n], star: gp.star, look, name, helper: !!lv.helper, col: U.COLS[pick] }), (got) => cupRace(got)); };
  const meet = () => show(C.meetBoard({ track, name, look, cols: C.kartsOf(pick), pick }), brief);
  const cupDone = () => {      // over the line: the places are settled here, once, and never again
    race.end(); stopEngine(); g.engineOn = false; gp.orders[gp.n] = race.order; gp.cones += race.cones; gp.coins += race.coins; gp.blocked += race.blocked; gp.drifts += race.drifts; gp.score += G.scoreOf(race); state = 'coast'; countdown = 2; const p = race.place(); flash(p === 1 ? 'Về nhất!' : `Về đích · hạng ${p}`, 1.8); if (p <= 2) raceSfx('boost'); if (gp.orders.length === 2) { settle(true); g.over = true; }      // both races are over: who leaves during the table or the podium keeps the cup
  };
  const after = () => {
    const n = gp.n, rows = G.table(gp.orders), cols = C.kartsOf(pick), stand = () => show(C.tableBoard({ rows, was: gp.was, star: gp.star, cols, mine: pick, track, look, name }), () => { gp.was = rows; if (n) show(C.podiumBoard({ rows, star: gp.star, cols, mine: pick, track }), () => finishRace()); else { gp.n = 1; brief(); } });
    if (gp.picks[n]) show(C.lookBack({ q: gp.races[n], star: gp.star, picks: gp.picks[n], track, place: gp.orders[n].indexOf('me') + 1 }), stand); else stand();
  };
  const begin = () => { if (state !== 'garage') return; if (gp) { if (lv.first) show(C.briefBoard({ q: { plan: G.tryPlan(rnd) }, trial: true, look, name, col: U.COLS[pick] }), meet); else meet(); return; } if (lv && lv.first && level === 2) { state = 'pit'; pit = U.pitBoard({ stop: { tyre: G.tryStop(rnd) }, trial: true, look, name, col: U.COLS[pick] }); } else if (lv && lv.first && level === 3) { S = tryRace(); state = 'try'; tries = 2; } else grid(); };
  g.start = () => { if (card) card.open = false; pit = null; if (gp) { if (state === 'finished' || gp.orders.length === 2) return; if (gp.orders[gp.n] && gp.n < 1) gp.n = 1; if (!gp.orders[gp.n]) cupRace(gp.picks[gp.n]); } else grid(); state = 'running'; pop = 0; };      // test hook: skip the card, the garage, the try and the countdown
  g.laneNow = () => S.lane;      // test hook: where the cart is across the road
  const finishRace = () => {
    if (state === 'finished') return; if (gp) { cupEnd(); return; } if (card) card.open = false; S = race; pit = null; state = 'finished'; race.end(); g.over = true; g.endT = 0; stopEngine(); const p = place(); flash(p === 1 ? 'Hạng nhất!' : `Về đích · hạng ${p}`, 1.6); if (p <= 2) raceSfx('boost');
    const v = G.verdict(level || 1, race, right), both = right.tyre && right.part; verdict = { ...v, pts: score() + (stop ? (right.tyre ? 40 : 0) + (right.part ? 40 : 0) : 0) + race.drifts * 5 + race.blocked * 15, line: !stop || !picks.part ? ['You came first!', 'You came second!', 'You came third.', 'You came fourth.'][p - 1] : both ? 'You read both messages very well!' : right.tyre || right.part ? 'You read one message well.' : 'Read the messages again next time!' };
  };
  /** The end of the whole Grand Prix (also when `time` is set to 0 in the middle: then the race that was not finished counts as it stands, and a race that was not driven at all as the last place). */
  const cupEnd = () => {
    if (card) card.open = false; pit = null; stopEngine(); g.engineOn = false; const full = gp.orders.length === 2; if (!gp.orders[gp.n] && gp.on === gp.n) { race.end(); gp.orders[gp.n] = race.order; gp.score += G.scoreOf(race); gp.coins += race.coins; } while (gp.orders.length < 2) gp.orders.push([0, 1, 2, 'me']);
    state = 'finished'; g.over = true; g.endT = 0; part = full ? 2 : 0; clock = 0; if (!verdict) settle(full); if (verdict.place === 1 && full) raceSfx('boost');
  };
  function settle(full) {
    gp.rows = G.table(gp.orders); gp.right = gp.picks.flatMap((a, n) => (a ? ['tyre', 'part', 'plan'].map((k) => a[k] === gp.races[n][k].a) : []));
    const v = G.cupVerdict(gp.rows, gp.right, gp.cones), total = gp.rows.find((r) => r.who === 'me').total; v.full = full; if (!full) v.goal = v.clean = v.skill = false;
    verdict = { ...v, pts: gp.score + total * 10 + v.right * 20 + gp.drifts * 5 + gp.blocked * 15, title: !full ? 'Chưa đua xong' : ['Cúp vàng!', 'Cúp bạc, đạt rồi!', 'Cúp đồng!', 'Hạng tư'][v.place - 1], line: v.right === 6 ? 'You read both messages perfectly!' : v.right >= 4 ? 'Good reading! You found most of the facts.' : 'Read about your rival again next time!' };
  };
  Object.defineProperty(g, 'time', { get: () => Math.max(0, 300 - (gp ? 0 : race.elapsed)), set: (v) => { if (v <= 0 && state !== 'finished') finishRace(); } });
  Object.defineProperty(g, 'x', { get: () => 280 + S.lane * 60 });
  g.info = () => (state === 'pit' && pit ? pit.info() : state === 'garage' ? 'Chọn xe' : gp && state === 'finished' ? 'Kết quả giải đua' : state === 'try' ? 'Tập trượt · không tính điểm' : gp ? `🏁 Đua ${gp.n + 1}/2 · hạng ${place()}/4 · ★ ${race.coins}` : `🏁 Vòng ${race.lap()}/${LAPS} · hạng ${place()}/4 · ★ ${race.coins}`);
  const records = () => { const o = lv && lv.st && lv.st.tracks; return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };      // the best points on each track
  const cups = () => { const o = lv && lv.st && lv.st.cups; return Object.fromEntries(Object.keys(G.CUPS).map((k) => [k, o && typeof o === 'object' && [1, 2, 3].includes(o[k]) ? o[k] : 0])); };      // the best cup of each track, for the shelf in the garage
  const cupResult = () => {
    const old = records(), mine = Array.from({ length: 4 }, (_, i) => Math.max(+(Array.isArray(old[track]) ? old[track][i] : 0) || 0, i === 3 && verdict.full ? verdict.pts : 0)), had = cups(), p = verdict.place, played = gp.picks.map((a, n) => (a ? ['tyre', 'part', 'plan'].map((k) => [gp.races[n][k], a[k]]) : [])).flat(), right = gp.right.filter(Boolean).length;
    if (p <= 3 && verdict.full) had[track] = had[track] ? Math.min(had[track], p) : p;
    return { id: VR.id, score: gp.score, gold: Math.min(44, gp.coins * 2 + (4 - p) * 5 + 4), exp: Math.min(60, 10 + Math.floor(gp.score / 8)), words: [], text: `Grand Prix over: place ${p} of 4, ${gp.coins} stars!`, goal: verdict.goal, clean: verdict.clean, skill: verdict.skill, pts: verdict.pts, seen: played.map(([q]) => q.id), miss: played.filter(([q, a]) => q.a !== a).map(([q]) => q.id), keep: { tracks: { ...old, [track]: mine }, cups: had }, ...(played.length ? { study: 'reading', right, asked: played.length } : {}) };
  };
  g.done = () => {
    if (gp && verdict && g.endT >= 99) return cupResult(); if (state !== 'finished' || !(g.endT >= 99 || (lv ? part === 3 : g.endT > 1.4))) return null; if (gp) return cupResult(); const p = place(), base = { id: VR.id, score: score(), gold: Math.min(44, race.coins * 2 + (4 - p) * 5 + 4), exp: Math.min(60, 10 + Math.floor(score() / 8)), words: [], text: `Race over: place ${p} of 4, ${race.coins} stars!` };
    if (!lv) return base; const old = records(), mine = [...(Array.isArray(old[track]) ? old[track] : [])]; for (let i = 0; i < level; i++) mine[i] = Math.max(+mine[i] || 0, i === level - 1 ? verdict.pts : 0);
    const read = stop && picks.part ? [stop.tyre, stop.part] : []; return { ...base, goal: verdict.goal, clean: verdict.clean, skill: verdict.skill, pts: verdict.pts, seen: read.map((q) => q.id), miss: read.filter((q, i) => !right[i ? 'part' : 'tyre']).map((q) => q.id), keep: { tracks: { ...old, [track]: mine } }, ...(read.length ? { study: 'reading', right: (right.tyre ? 1 : 0) + (right.part ? 1 : 0), asked: 2 } : {}) };
  };

  // ---- the weather: the sky, the light and the road change slowly; puddles, mud or dust lie on the last lap
  const MOOD = { sun: [0, 1, 0xffffff, 1], cloud: [0.45, 0.8, 0xe4e6ee, 1.15], rain: [0.72, 0.62, 0xb2bdd2, 1.8], damp: [0.5, 0.78, 0xb8c0d0, 1.3], washed: [0, 1, 0x9fb2d0, 1] }, base = { sky: new THREE.Color(VR.sky), fog: new THREE.Color(VR.fogc), day: day.intensity, sun: sun.intensity }, grey = new THREE.Color(0x76879a), lay = { grey: 0, light: 1, road: new THREE.Color(0xffffff), fog: 1 }; let want = MOOD.sun, sky = 'sun', soaked = 0;
  function weather(k, now = false) { sky = k; want = MOOD[k] || MOOD.sun; if (now) change(99); }
  function change(dt) { const f = 1 - Math.exp(-1.1 * dt), [a, b, c, d] = want; lay.grey += (a - lay.grey) * f; lay.light += (b - lay.light) * f; lay.fog += (d - lay.fog) * f; lay.road.lerp(new THREE.Color(c), f); soaked += ((sky === 'rain' ? 1 : 0) - soaked) * f; tar.color.copy(lay.road); scene.background.copy(base.sky).lerp(grey, lay.grey); scene.fog.color.copy(base.fog).lerp(grey, lay.grey * 0.8); scene.fog.density = VR.fogd * lay.fog; day.intensity = base.day * lay.light; sun.intensity = base.sun * (1 - lay.grey) * lay.light; }
  /** Race two of the Grand Prix is driven in the evening. */
  function evening() { const k = track === 'city' || track === 'dream' ? 0.3 : 0.55; base.sky.lerp(new THREE.Color(0xf7a468), k); base.fog.lerp(new THREE.Color(0xf6c08c), k); sun.color.set(0xffb878); sun.position.set(45, 28, 30); day.color.set(0xffe2c4); grey.set(0xa88a96); }
  const blob = (() => { const sh = new THREE.Shape(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, q = 0.84 + 0.12 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5); if (i) sh.lineTo(Math.cos(a) * q, Math.sin(a) * q); else sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const geo = mk(new THREE.ShapeGeometry(sh)); geo.rotateX(-Math.PI / 2); return geo; })(), spots = new THREE.Group(); scene.add(spots);
  const TINT = { wet: [[0x55749c, 0.85], [0xbfe0f4, 0.8]], mud: [[0x65401f, 0.97], [0x8d5f34, 0.95]], dry: [[0xcdb684, 0.5], [0xe2d2a6, 0.45]] };
  const spill = (cond, list) => { spots.clear(); const mats = TINT[cond].map(([color, opacity]) => mk(new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }))); list.forEach((p, i) => { const [q, yaw] = on(p.d, p.l); [[1, 0, 0.062], [0.55, -0.25, 0.07]].forEach(([k, dx, y], j) => { const m = new THREE.Mesh(blob, mats[j]); m.position.copy(q); m.position.y = y; m.rotation.y = yaw + (i % 2) * Math.PI; m.scale.set(p.w * k, 1, p.h * k); m.translateX(dx * p.w); m.renderOrder = j + 1; spots.add(m); }); }); };
  const leavePit = (got) => {
    pit = null; Object.assign(picks, got); right.tyre = got.tyre === stop.tyre.a; right.part = got.part === stop.part.a; const list = G.patchesOf(length, things, rnd, stop.tyre.cond === 'mud' ? 14 : 11); spill(stop.tyre.cond, list);
    race.leave({ cond: stop.tyre.cond, tyre: got.tyre, trouble: stop.part.cond, part: got.part, patches: list }); weather(G.thenOf(stop.tyre)); count(2);
  };

  // ---- the try of level 3: one bend, no rivals, nothing on the road, until a slide has worked (or two bends are over)
  const bendStart = (() => { let best = 0, most = 0; for (let d = 0; d < length; d += 4) { let sum = 0; const side = Math.sign(bend(d)); for (let q = 0; q < 60; q += 4) sum += side * bend(d + q) > 0.3 ? 1 : 0; if (sum > most) { most = sum; best = d; } } return best; })();
  const tryRace = () => { const q = G.raceSim({ length, bend, things: [], rnd, level: 3, ...PACE }); q.next = 1e9; q.distance = (bendStart - 34 + length) % length; q.rivals.forEach((r) => { r.d = -1e5; }); q.trial = true; tryLeft = 1; return q; };
  const side = () => (bend(bendStart + 16) > 0 ? '→' : '←');

  // ---- shield, shots, warning ring
  const dome = new THREE.Mesh(mk(new THREE.SphereGeometry(1.75, 22, 14)), mk(new THREE.MeshBasicMaterial({ color: 0x74dcff, transparent: true, opacity: 0.17, depthWrite: false }))), hoop = new THREE.Mesh(mk(new THREE.TorusGeometry(1.75, 0.06, 6, 36)), mk(new THREE.MeshBasicMaterial({ color: 0xeafcff }))), aim = new THREE.Mesh(mk(new THREE.RingGeometry(1.05, 1.45, 28)), mk(new THREE.MeshBasicMaterial({ color: 0xff3a28, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })));
  aim.geometry.rotateX(-Math.PI / 2); aim.renderOrder = 4; for (const o of [dome, hoop, aim]) { o.visible = false; scene.add(o); }
  const ballGeo = mk(new THREE.SphereGeometry(0.42, 14, 10)), balls = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(ballGeo, mk(new THREE.MeshBasicMaterial({ color: level === 4 ? 0xd3f03a : i ? 0xff8a2a : 0xff4a30 }))); m.visible = false; scene.add(m); return m; });

  const HEARD = { cone: ['Chạm cọc', 0.55, 'bump'], coin: ['+1 ★', 0.42, 'coin'], pad: ['Tăng tốc!', 0.45, 'boost'], full: ['Đã có đồ', 0.4, 'coin'], bump: ['', 0, 'bump'], hit: ['Trúng!', 0.5, 'bump'], 'use-boost': ['Tăng tốc!', 0.6, 'boost'], 'use-shot': ['', 0, 'boost'], 'use-shield': ['Khiên!', 0.6, 'coin'], spark: ['', 0, 'coin'], drift1: ['Vọt!', 0.5, 'boost'], drift2: ['Siêu vọt!', 0.7, 'boost'], block: ['Khiên đỡ rồi!', 0.7, 'bump'], 'block-shot': ['Bật ngược lại!', 0.9, 'boost'], 'shot-me': [level === 4 ? 'Trúng bóng!' : 'Trúng đạn!', 0.7, 'skid'], dodge: ['Né rồi!', 0.6, 'coin'], warn: ['', 0, 'skid'], splash: ['', 0, 'coin'], slide: ['Trượt bánh!', 0.6, 'skid'], 'use-rocket': ['Siêu tăng tốc!', 1, 'boost'], spare: ['', 0, 'coin'] };
  const ITEM = { rocket: 'Bình tăng tốc!', boost: 'Tia chớp!', shot: gp ? 'Bóng!' : 'Đạn!', shield: 'Khiên! Giữ nhé' }; let told = false;
  const hear = () => { for (const k of S.ev) { if (k === 'item') { flash(S.item === 'shield' ? ITEM.shield : `${ITEM[S.item]} (${g.touched ? 'chạm ô' : 'Space'})`, 0.8); raceSfx('coin'); continue; } if (k === 'surge') { if (!told) flash('Có xe vượt!', 0.8); told = true; continue; } if (k === 'pit') { state = 'pitin'; countdown = 1.1; flash('Vào trạm!', 1.1); raceSfx('skid'); continue; } if (k === 'finish') { if (gp) cupDone(); else finishRace(); continue; } if (gp) { const who = G.RIVALS[gp.star].name, say = { 'star-early': `${who} lao lên trước!`, blocked: `Chặn được ${who}!`, 'star-late': `${who} đang tăng tốc!`, 'star-empty': `${who} hết bóng rồi!`, rocket: `Bình tăng tốc! (${g.touched ? 'chạm ô' : 'Space'})` }[k]; if (say) { flash(say, 1.3); raceSfx(k === 'rocket' ? 'coin' : k === 'blocked' || k === 'star-empty' ? 'boost' : 'skid'); continue; } } const q = HEARD[k]; if (!q) continue; if (q[0]) flash(q[0], q[1]); raceSfx(q[2]); if (k === 'cone' || k === 'shot-me' || k === 'slide') hop = 0.4; } S.ev.length = 0; };
  const useItem = () => { if (state === 'running') { S.use(); hear(); read(); } };
  const yes = (code) => ['Space', 'Enter', 'NumpadEnter', 'KeyE'].includes(code);
  g.key = (code) => {
    g.touched = TOUCH;
    if (card && card.open) { card.key(code); return; } if (state === 'pit' && pit) { pit.key(code); return; }
    if (state === 'garage') { if (code === 'ArrowLeft' || code === 'KeyA') choose(pick - 1); else if (code === 'ArrowRight' || code === 'KeyD') choose(pick + 1); else if (yes(code)) begin(); }
    else if (state === 'finished') { if (yes(code)) turn(); } else if (state === 'try') { if (yes(code) && clock > 1) grid(); }
    else if (code === 'KeyP') { paused = !paused; if (paused && g.engineOn) engineSpeed(0.05); } else if (code === 'Space' || code === 'KeyE' || code === 'ArrowUp' || code === 'KeyW') useItem();
  };
  g.click = (x, y) => {
    g.touched = true;
    if (card && card.open) { card.click(x, y); return; } if (state === 'pit' && pit) { pit.click(x, y); return; }
    if (state === 'garage') { if (inBox(x, y, U.SIDE.left)) choose(pick - 1); else if (inBox(x, y, U.SIDE.right)) choose(pick + 1); else if (inBox(x, y, U.GO)) begin(); } else if (state === 'finished') turn(); else if (paused) paused = false; else if (state === 'try' && skip && clock > 1 && inBox(x, y, U.GO)) grid();
  };
  g.hear = () => { if (card && card.open) card.hear(); else if (pit) pit.hear(); };
  // "Chưa hiểu" (ui/arcade.js): only at the boards before a race; nothing is read while she drives
  g.whyLine = () => (state === 'pit' && pit && pit.whyLine ? pit.whyLine() : '');
  // a finger (or the mouse) on the picture: the left and the right half steer, the lower corners slide, the box uses the thing
  const zone = (x, y) => { if (level >= 3) for (const [k, q] of Object.entries(U.CORNER)) if (Math.hypot(x - q.x, y - q.y) < q.r + 8) return 'drift-' + k; return x < 250 ? 'left' : x > 310 ? 'right' : 'none'; };
  g.down = (x, y) => { g.touched = true; if (!['running', 'try', 'count'].includes(state) || (card && card.open)) return; skip = state === 'try' && inBox(x, y, U.GO); if (skip) return; if (inBox(x, y, U.BAG)) { useItem(); return; } finger = zone(x, y); }; g.drag = (x, y) => { if (finger) finger = zone(x, y); }; g.up = () => { finger = ''; };
  // the end: 1 what the message said (levels 2 and 3), 2 the stars, 3 over
  const turn = () => { if (!lv || g.endT < 1.2 || (part && clock < 0.5)) return; part = part === 0 ? (stop && picks.part ? 1 : 2) : part + 1; clock = 0; };
  const steps = (dt) => {
    if (state === 'garage') { player.rotation.y += dt * 0.9; return; }
    if (state === 'count') { countdown -= dt; flash(String(Math.max(1, Math.ceil(countdown))), 0.4); if (countdown <= 0) { state = 'running'; if (race.fit) flash((gp ? race.fit.hold === 1 : right.tyre) ? 'Lốp bám tốt!' : 'Trơn quá!', 1.2); else flash('Xuất phát!', 0.8); } return; }
    if (state === 'pitin') { countdown -= dt; S.speed *= Math.exp(-3 * dt); S.distance += dt * S.speed; if (countdown <= 0) { state = 'pit'; pit = U.pitBoard({ stop, look, name, helper: !!lv.helper, col: U.COLS[pick] }); } return; }
    if (state === 'coast') { countdown -= dt; S.speed *= Math.exp(-0.9 * dt); S.distance += dt * S.speed; for (const r of race.rivals) r.d += dt * (r.d > S.distance + 60 ? 4 : 14); if (countdown <= 0) after(); return; }
    if (state === 'finished') { S.speed *= Math.exp(-1.2 * dt); S.distance += dt * S.speed * 0.3; for (const r of race.rivals) r.d += dt * 15 * Math.exp(-0.9 * g.endT); return; }
    if (state !== 'running' && state !== 'try') return; const held = g.held || NONE, key = (a, b) => held.has(a) || held.has(b), down = key('ArrowDown', 'KeyS') || finger.startsWith('drift');
    const steer = Number(key('ArrowRight', 'KeyD') || finger.endsWith('right')) - Number(key('ArrowLeft', 'KeyA') || finger.endsWith('left')); S.step(dt, { steer, brake: down && !(level >= 3 && steer), drift: down && level >= 3 }); hear();
    if (state === 'try') { const far = S.distance - (bendStart - 34 + length) % length; if (S.drifts && !S.drift && tryLeft > 0) { tryLeft -= dt; if (tryLeft <= 0) grid(); } else if (!S.drifts && far > 125) { tries -= 1; if (tries > 0) { S = tryRace(); flash('Thử lại nhé!', 1); } else grid(); } }
  };
  g.update = (dt, held) => {
    g.held = held; if (card && card.open) { card.update(dt); return; } if (paused) return; clock += dt; fx.update(dt);
    if (state === 'pit' && pit) { pit.update(dt); if (pit.result) { if (pit.then) { const { then, result } = pit; pit = null; then(result); } else if (pit.trial) { pit = null; grid(); } else leavePit(pit.result); } return; }
    if (state === 'finished') { g.endT += dt; if (lv && ((part === 0 && g.endT > 1.7) || (part === 1 && clock > 30) || (part === 2 && clock > 7))) { turn(); } }
    for (let left = Math.min(0.12, Math.max(0, dt)); left > 1e-6; left -= 0.04) steps(Math.min(0.04, left)); change(Math.min(0.12, dt)); if (pop > 0) pop = Math.max(0, pop - dt); hop = Math.max(0, hop - dt);
    if (state === 'running' && !g.engineOn) { g.engineOn = true; startEngine(); } if (g.engineOn) engineSpeed(state === 'pit' ? 0.05 : Math.min(1.2, S.speed / 28)); read();
    g.fov += ((S.boostT > 0 ? 60 : 55) - g.fov) * Math.min(1, dt * 4);      // (29/11) the boost no longer jumps the view (it felt like a stutter)
    trail(dt);
  };

  // ---- drawing
  const NONE = new Set(), poseOf = (o, d, l, turn_ = 0) => { const [p, r] = on(d, l); o.position.copy(p); o.position.y = 0.04; o.rotation.y = r + turn_; }, v3 = new THREE.Vector3();
  const spot = (d, l, y) => { v3.copy(on(d, l)[0]); v3.y = y; v3.project(cam); return [(v3.x + 1) * U.W / 2, (1 - v3.y) * U.H / 2]; };
  let puffT = 0;
  const trail = (dt) => {      // small things behind the kart: water, mud, dust, smoke, the sparks of a slide
    if (state !== 'running' && state !== 'try') return; puffT -= dt; if (puffT > 0) return; puffT = 0.07; const f = S.fit, x = 280 + (S.drift ? S.drift * 10 : 0), y = 292;
    if (S.surge && S.surge.r.d - S.distance > 1) { const q = S.surge.r, [a, b] = spot(q.d - 1.4, q.lane, 0.4); fx.sparkle(a, b, 2, 24, '#8ae4ff'); }
    if (S.drift) { const k = G.sparks(S.charge); fx.puff(x - S.drift * 26, y, 1, '#e8e2ee', 16); if (k) for (const q of [-24, 24]) fx.sparkle(x + q, y, 2, 40, k > 1 ? '#ffa030' : '#5ad0ff'); }
    if (S.burn && S.boostT > 0) for (const q of [-16, 16]) fx.sparkle(280 + q, y - 6, 2, 26, S.burn > 1 ? '#ffb040' : '#8ae4ff'); if (['rain', 'damp', 'washed'].includes(sky) && S.speed > 6) for (const q of [-24, 24]) fx.splash(280 + q, y, 1, '#cfe8f8', 0.45); if (f && f.cond === 'mud' && S.speed > 6) fx.splash(280 + (puffT * 1e5 % 2 > 1 ? 24 : -24), y, 1, '#7a4f2a', 0.55);
    if (f && !f.well && f.trouble === 'hot' && S.last > 2) fx.puff(284, 236, 2, '#8b8894', 22); if (Math.abs(S.lane) > HALF - 0.15) fx.puff(280, y, 1, '#cdb68a', 24); if (S.slip > 0) fx.puff(280, y, 2, f && f.cond === 'mud' ? '#8a5c34' : '#dff0fb', 30);
  };
  const track2d = (() => { const pts = Array.from({ length: 96 }, (_, i) => curve.getPointAt(i / 96)); const xs = pts.map((p) => p.x), zs = pts.map((p) => p.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), sc = Math.min(1 / (x1 - x0), 1 / (z1 - z0)); return { pts, sc, dx: (1 - (x1 - x0) * sc) / 2 - x0 * sc, dz: (1 - (z1 - z0) * sc) / 2 - z0 * sc }; })();
  const onMap = (p, x, y, n) => [x + 6 + (p.x * track2d.sc + track2d.dx) * (n - 12), y + 6 + (p.z * track2d.sc + track2d.dz) * (n - 12)], maps = K.layer(92, 78, (c) => { K.box(c, 1, 1, 90, 76, 12, 'rgba(46,34,58,.72)', '#ffffff', 1.6); c.lineJoin = 'round'; for (const [q, w] of [['#3a2c48', 7], ['#e6dfd2', 4.6]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); track2d.pts.forEach((p, i) => { const [a, b] = onMap(p, 0, -7, 92); if (i) c.lineTo(a, b); else c.moveTo(a, b); }); c.closePath(); c.stroke(); } });
  const drawMap = (c, x, y, n) => { maps.draw(c, x, y); const dot = (d, col, r) => { const [a, b] = onMap(on(d)[0], x, y - 7, n); K.oval(c, a, b, r, r, col, '#ffffff', 1.6); }; if (S.trial) { dot(S.distance, '#ff4a3a', 4.8); return; } race.rivals.forEach((r, i) => dot(r.d, rivals[i].col, 3.6)); dot(race.distance, U.COLS[pick], 5.2); };
  const pose = (t) => {
    const gar = state === 'garage', lap = Math.floor(S.distance / length), s = S, limp = s.fit && !s.fit.well && state === 'running' && s.last > 1.4 ? s.fit.trouble : ''; if (!gar) poseOf(player, s.distance, s.lane, state === 'running' || state === 'try' ? (s.drift ? -s.drift * 0.42 : -s.steer * 0.075) + (s.spinT > 0 ? s.spinT * 14 : 0) + (s.slip > 0 ? Math.sin(s.elapsed * 13) * 0.3 : 0) : 0);
    player.position.y = 0.04 + (limp === 'bumpy' ? Math.abs(Math.sin(s.last * 6.4)) * 0.3 : 0) + Math.sin(hop / 0.4 * Math.PI) * 0.28; if (gar) player.position.copy(at(0, 0)[0]);
    race.rivals.forEach((r, i) => { const car = rivals[i] && rivals[i].car; if (!car) return; car.visible = !gar && !s.trial; if (car.visible) poseOf(car, r.d, r.lane, r.spin ? race.elapsed * 12 : r.slips && race.fit ? Math.sin(race.elapsed * 5) * 0.28 : 0); });
    for (const [it, o] of shown) { o.visible = !s.trial && (it.round !== lap || it.d - s.distance % length < -length * 0.55); if (it.kind !== 'cone') o.position.y = (it.kind === 'box' ? 1.05 : 0.94) + 0.12 * Math.sin(s.elapsed * 3 + it.d); } spots.visible = !!race.fit && !s.trial;
    balls.forEach((m, i) => { const sh = s.shots[i - 1]; m.visible = i ? !!sh : !!s.danger; if (i && sh) { m.position.copy(on(sh.d, sh.lane)[0]); m.position.y = 0.6; } }); aim.visible = !!s.danger; if (s.danger) { const q = s.danger, k = 1 - q.t / G.WARN; aim.position.copy(on(s.distance, q.lane)[0]); aim.position.y = 0.09; aim.scale.setScalar(1.35 - 0.35 * k + 0.06 * Math.sin(t * 20)); const [p] = on(s.distance + q.gap * (1 - k), q.lane); balls[0].position.copy(p); balls[0].position.y = 0.6 + Math.sin(k * Math.PI) * (q.gap > 0 ? 2.6 : 0.4); }
    dome.visible = hoop.visible = s.shieldT > 0 && (s.shieldT > 1.2 || Math.sin(t * 22) > -0.2); if (dome.visible) { dome.position.copy(player.position); dome.position.y = 0.75; hoop.position.copy(dome.position); hoop.rotation.set(1.2, t * 2.4, 0); dome.scale.setScalar(1 + 0.03 * Math.sin(t * 7)); }
    const eye = on(s.distance * +!gar + (gar ? 4.8 : -6.8), s.lane * +!gar + (gar ? -3 : 0))[0]; eye.y = gar ? 2.45 : 3.0; cam.position.copy(eye); const to = on(s.distance * +!gar + (gar ? -0.45 : 6.4), s.lane * +!gar)[0]; to.y = gar ? 0.43 : 0.75; cam.lookAt(to);
  };
  g.draw = (c, w, h, t) => {
    if (state === 'pit' && pit) { pit.draw(c, t); return; }
    pose(t); cam.fov = g.fov; cam.aspect = w / h; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const r3 = renderer(), pw = Math.min(1100, c.canvas.width), ph = Math.round(pw * h / w); if (r3.domElement.width !== pw || r3.domElement.height !== ph) r3.setSize(pw, ph, false);
    r3.render(scene, cam); c.drawImage(r3.domElement, 0, 0, w, h);
    // ---- on the picture
    const gar = state === 'garage'; if (soaked > 0.05 && !gar) { c.globalAlpha = soaked; K.rain(c, w, h, t, 34); c.globalAlpha = 1; } if (!gar) fx.draw(c);
    if (gp && ['running', 'count', 'coast'].includes(state)) { C.tags(c, S, spot, C.kartsOf(pick)); if (state !== 'coast') C.cupHud(c, S, { cols: C.kartsOf(pick), mine: pick, t }); }
    if (!gar && part === 0) { const f = race.fit, limp = f && !f.well && state === 'running' && race.last > 2; U.hud(c, S, { t, level, trial: !!S.trial, clock: fmtT(race.elapsed), finger: finger || (g.touched ? 'none' : ''), map: drawMap, flash: flashText, pop: state === 'try' && !S.drifts ? 0 : pop, popFor, trouble: limp ? { hot: ['Máy quá nóng', 'fan'], low: ['Sắp hết xăng', 'can'], bumpy: ['Xe xóc quá', 'springs'] }[f.trouble] : null }); }
    if (state === 'try' && !S.drifts) { const k = S.drift && G.sparks(S.charge); K.box(c, 90, 116, 380, 44, 14, 'rgba(255,251,234,.94)', '#6a4420', 2.6); K.label(c, S.drift ? (k ? 'Thả ra nào!' : 'Giữ nguyên, chờ tia lửa…') : g.touched ? `Vào cua: giữ nút Trượt ${side()}` : `Vào cua: giữ ↓ và ${side()} cùng lúc`, 280, 138.5, 20, k ? '#c2501a' : K.TEXT, { max: 360 }); K.button(c, U.GO, 'Bỏ qua, vào đua', { key: 'Enter', tone: 'cream', px: 17 }); }
    if (state === 'count' && level && (!race.fit || (gp && lv.first && !gp.n))) U.steerHint(c, g.touched, t);
    if (gar) U.garage(c, { name: KART_LABEL[pick], t, best: lv && Array.isArray(records()[track]) ? Math.round(+records()[track][level - 1]) || 0 : 0, note: level >= 2 && lv.first ? 'Tập thử' : '' }); if (gar && gp) C.shelf(c, cups(), track, t);
    if (part === 1) U.pitReview(c, { stop, picks, k: clock / 0.3, t }); if (part >= 2 && lv) U.finale(c, lv.rows[level - 1], { ...verdict, helper: lv.helper || g.askedWhy }, clock / 0.35, t);
    if (paused) { K.veil(c, w, h, 0.4); K.label(c, 'Tạm dừng (P)', w / 2, h / 2, 38, '#ffffff', { halo: '#353238' }); }
    if (card && card.open) card.draw(c, t); c.textBaseline = 'alphabetic';
  };
  g.dispose = () => { stopEngine(); g.engineOn = false; for (const o of own) { try { o.dispose(); } catch { /* shared */ } } for (const t of tokens.values()) t.dispose(); scene.clear(); };
  weather('sun', true); return lv ? withLevel(g, 'race', { ...lv, first: false }) : g;      // the card of the idea is this game's own: the board is wide
}
const fmtT = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
