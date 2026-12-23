// Play areas with no English in them: fishing at the dock, apple catching in the orchard, a ring race round
// the west meadow and twelve hidden stars. They exist so the village is fun between lessons; rewards are small.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { cullable } from '../render/cull.js';
import { today } from '../core/review.js';
import { gameMusic, endMusic } from '../audio.js';
import { addGood } from '../core/goods.js';
import { LAND_GAMES } from '../core/regions/lands.js';
import { GUEST_AT, GUEST_LAND, guestHello, guestOf, weekNo } from '../core/landgames.js';
import { mapById } from '../core/world.js';
import { ORCHARD_TREES, ORCHARD_CROWN, ORCHARD_R, MINI_BUILDINGS } from '../core/regions/village.js';
import { siteBuilding } from '../world/arcade_sites.js';
import { Harvest } from '../core/deep/apple.js';
import { HarvestView, talk as hanaTalk } from '../ui/deep/apple.js';
import { HarvestArt } from '../ui/deep/apple_art.js';
import { recordGame } from '../core/save.js';
/** (24/11) A mini game pays no gold and no EXP any more: the child pays to enter, EXP comes only from quests and monsters. */
export const payNote = () => 'Trò chơi chỉ để luyện tập và giải trí. Muốn lên cấp thì học bài mỗi ngày và làm nhiệm vụ nhé!';

export const STARS = [[-36, 20], [-38, -34], [-12, -38], [39.2, -30], [57.2, -12], [61.2, 20], [53.2, 38], [10, 50], [-22, 50], [-35, 38], [-30, 14], [8, -36]];
export const RACE = [[-20, 2], [-32, 4], [-42, 14], [-40, 28], [-34, 42], [-22, 47], [-6, 44], [-8, 30], [-20, 2]];
// Each skill game has its own spot, well apart from the others, and a host who runs it (18/11: "one NPC for each mini
// game"). host: villager model, tint, name, a short greeting shown when the game starts. The fishing spot is Sam's dock.
// The ring race was dropped (17/11): the cart race board is the racing game.
export const STARTS = [
  { id: 'lantern_fair', x: 4, z: 27, text: 'E · Hội Đèn Làng — bốn thử thách', sign: '✦ Hội Đèn Làng', board: true },
  { id: 'fish', x: 18.4, z: 19.2, text: 'E · Câu cá (trò chơi)', sign: '🎣 Fishing' },
  { id: 'apple', x: 42.7, z: 6, text: 'E · Hứng táo với cô Hana', sign: '🍎 Hana\'s Harvest', host: { name: 'Hana', file: 'npc_hana_orchard_v01', tint: [1.15, 1.15, 1.15], hello: 'The apples are falling! Catch them!' } },
  { id: 'candy', x: -25, z: -76, text: 'E · Xếp kẹo với cô Mimi', sign: '🍬 Candy Match', board: true, host: { name: 'Mimi', file: 'npc_ben_merchant_v02', tint: [1.15, 0.88, 1.0], hello: 'Sweet! Let\'s match the candies!' } },
  { id: 'sling', x: -62, z: -60, text: 'E · Bắn cung với chú Rex', sign: '🎯 Archery Range', board: true, host: { name: 'Rex', file: 'npc_forge_blacksmith_v01', tint: [1.05, 0.95, 0.82], hello: 'Aim high and let go!' } },
  { id: 'race2', x: -61, z: 68, text: 'E · Đua xe bí ngô với anh Leo', sign: '🏎 Kart Race', board: true, host: { name: 'Leo', file: 'npc_sam_fisherman_v02', tint: [1.12, 0.95, 0.8], hello: 'Ready, steady, go!' } },
  { id: 'blocks', x: -82, z: 32, text: 'E · Xếp hình với bác Max', sign: '🧱 Max the Builder', board: true, host: { name: 'Max', file: 'npc_forge_blacksmith_v01', tint: [0.88, 0.92, 1.08], hello: 'Fill a whole line!' } },
  // (24/11) the race on the other maps: a different circuit, a higher tier, another host
  { id: 'race2h', region: 'harbor', x: -65, z: 40, text: 'E · Đua xe ven biển với cô Marina', sign: '🏎 Coast Race', board: true, host: { name: 'Marina', file: 'npc_ben_merchant_v02', tint: [0.8, 1.0, 1.2], hello: 'The coast road is waiting!' } },
  { id: 'race2f', region: 'forest', x: -81, z: 20, text: 'E · Đua xe trong rừng với bác Rowan', sign: '🏎 Forest Rally', board: true, host: { name: 'Rowan', file: 'npc_forest_herbalist', tint: [1.05, 0.95, 0.85], hello: 'Mind the bends in the trees!' } },
  // (21/12, turn 135) the Forest of Memories' own game, by the Giant Mushrooms (core/landgames.js shroomRound, ui/landgames.js shroomGame)
  { id: 'g_shroom', game: 'shroom', region: 'forest', x: 31, z: 20, text: 'E · Nghe lệnh nấm với cô Clover', sign: '🍄 Mushroom Says', board: true, host: { name: 'Clover', file: 'npc_hana_orchard_v01', tint: [0.92, 1.15, 0.9], hello: 'Listen carefully! Only move when Mushroom says!' } },
  // (22/12, turn 139) the harbour's own game beside the real quay crane, and hide-and-seek by torchlight at the forest camp
  { id: 'g_crane', game: 'crane', region: 'harbor', x: 10, z: -2, text: 'E · Lái cần cẩu với chú Gus', sign: '🏗 Quayside Crane', board: true, host: { name: 'Gus', file: 'npc_sam_fisherman_v03', tint: [1.15, 0.95, 0.75], hello: 'Easy now! Stop the swing, then let it go!' } },
  // (22/12, turn 143) orders for one sea animal at the beach end of the small pier (core/deep/fishing.js); quiet fishing stays at its far end
  { id: 'g_fishing', game: 'fishing', region: 'harbor', x: 12, z: 24.2, text: 'E · Câu theo đơn với bác Barney', sign: '🎣 Catch of the Day', board: true, host: { name: 'Barney', file: 'npc_sam_fisherman_v03', tint: [0.85, 1.0, 1.15], hello: 'Listen to the order first, then drop your hook!' } },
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
/** The landmark of the race places on the other maps (the solids are in each region's file). */
export const OTHER_BUILDINGS = [{ region: 'harbor', kind: 'arch', x: -61, z: 40, yaw: -Math.PI / 2 }, { region: 'forest', kind: 'arch', x: -77, z: 20, yaw: -Math.PI / 2 }];
export const ORCHARD = { x: 40, z: 11, r: 8 };

/** Pure rules, tested without a browser. */
export const fishHit = (pos, centre, width) => Math.abs(pos - centre) <= width / 2;
export const fishGold = (caught) => caught * 2;
export const appleGold = (score) => Math.min(15, Math.floor(score / 2));
export const raceGold = (seconds) => (seconds < 30 ? 12 : seconds < 40 ? 8 : 5);
export const fishBar = (pos, centre, width, n = 23) => { let s = ''; const m = Math.round(pos * (n - 1)); for (let i = 0; i < n; i++) { const x = i / (n - 1); s += i === m ? '◆' : Math.abs(x - centre) <= width / 2 ? '█' : '─'; } return s; };

/** The board of a mini game; the guest of the week has a second line. A long name gets smaller letters (they ran over the edge). */
function signCanvas(s) {
  const cv = document.createElement('canvas'), h = s.guest ? 108 : 72; cv.width = 256; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = s.guest ? '#ffe9f4' : '#fff4dc'; c.strokeStyle = s.guest ? '#c0568a' : '#b98a52'; c.lineWidth = 6; c.beginPath(); c.roundRect(4, 4, 248, h - 8, 14); c.fill(); c.stroke();
  let px = 30; do c.font = `700 ${px}px sans-serif`; while (c.measureText(s.sign).width > 226 && (px -= 1) > 18);
  c.fillStyle = '#4a2a10'; c.textAlign = 'center'; c.fillText(s.sign, 128, 47); if (s.guest) { c.font = '700 21px sans-serif'; c.fillStyle = '#a03a70'; c.fillText('🎪 Trò khách tuần này', 128, 84); }
  return cv;
}

export class MiniGames {
  /** api: { scene, player, ui, sfx(name), profile() -> profile, save(), onNote(), board(id) -> opens an arcade board game,
   *  levels: { choose(id, who, feeKey, go(lv)), finish(id, level, res) } (main.js chooseLevel, core/levels.js finish; lv is null while a game has no levels) } */
  constructor(api) {
    this.api = api; this.active = null; this.note = ''; this.t = 0; this.root = new THREE.Group(); api.scene.add(this.root); this.roots = { village: new THREE.Group(), harbor: new THREE.Group(), forest: new THREE.Group() }; for (const s of STARTS) if (s.region && !this.roots[s.region]) this.roots[s.region] = new THREE.Group(); for (const g of Object.values(this.roots)) this.root.add(g); this.region = L.NAME;      // (24/11) one group of things for each map; (26/11, turn 63) also the lands of maps 4-12
    const V = L.REGIONS.village, glow = (hex, k = 1.6) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: k, roughness: 0.4 });
    // hidden stars
    // hidden stars (17/11: sharper): a bevelled gold star with a dark rim, a soft halo and a ring on the ground
    const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 0.27 : 0.6; shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); }
    const sg = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 3 }); sg.translate(0, 0, -0.06); sg.computeVertexNormals();
    const starGold = new THREE.MeshStandardMaterial({ color: 0xffc928, emissive: 0xff9a00, emissiveIntensity: 0.35, metalness: 0.55, roughness: 0.28 });
    const rim = new THREE.MeshBasicMaterial({ color: 0x7a4300, side: THREE.BackSide });
    const ringG = new THREE.RingGeometry(0.5, 0.62, 28), ringM = new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
    this.stars = STARS.map(([x, z], i) => {
      const mat = starGold.clone(), m = new THREE.Group(), star = new THREE.Mesh(sg, mat), edge = new THREE.Mesh(sg, rim); edge.scale.setScalar(1.08); star.castShadow = true; m.add(star, edge);
      const ring = new THREE.Mesh(ringG, ringM); ring.rotation.x = -Math.PI / 2; ring.scale.setScalar(0.45); ring.position.set(x, V.groundHeight(x, z) + 0.05, z); this.roots.village.add(ring);
      m.scale.setScalar(0.42);      // (21/11) "the stars are too big: small and sparkling"
      m.position.set(x, V.groundHeight(x, z) + 0.9, z); this.roots.village.add(m); return { m, x, z, i, ring, spin: star, edge, mat, y0: m.position.y };
    });
    // race rings
    const rg = new THREE.TorusGeometry(1.25, 0.11, 8, 28);
    this.rings = RACE.slice(1).map(([x, z], i) => { const m = new THREE.Mesh(rg, glow(0x58c8ff, 1.2)); const [px, pz] = RACE[i]; m.position.set(x, V.groundHeight(x, z) + 1.45, z); m.rotation.y = Math.atan2(x - px, z - pz); m.visible = false; this.roots.village.add(m); return { m, x, z }; });
    // falling apples (pool)
    const ag = new THREE.SphereGeometry(0.26, 12, 9), red = new THREE.MeshStandardMaterial({ color: 0xe23a2a, roughness: 0.45 }), gold = glow(0xffc83c, 1.2);
    this.apples = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(ag, red); m.visible = false; m.castShadow = true; this.roots.village.add(m); return { m, live: false, redMat: red, goldMat: gold }; });      // (21/11) not 'gold': that name is the golden-apple flag below
    // start signs
    for (const s of STARTS) {
      const RG = L.REGIONS[s.region || 'village'], RT = this.roots[s.region || 'village'], y = RG.groundHeight(s.x, s.z), post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.9, 6), new THREE.MeshStandardMaterial({ color: 0x8a5a30 })); post.position.set(s.x + 0.9, y + 0.95, s.z - 0.9); post.castShadow = true; RT.add(post);
      const tex = new THREE.CanvasTexture(signCanvas(s)); tex.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex })), tall = tex.image.height / 72; sp.scale.set(2.3, 0.65 * tall, 1); sp.position.set(s.x + 0.9, y + 1.925 + 0.325 * tall, s.z - 0.9); RT.add(sp); if (s.guest) this.guestSign = sp;
    }
    for (const b of [...MINI_BUILDINGS.map((x) => ({ ...x, region: 'village' })), ...OTHER_BUILDINGS]) { const m = siteBuilding(b.kind); m.position.set(b.x, L.REGIONS[b.region].groundHeight(b.x, b.z), b.z); m.rotation.y = b.yaw; this.roots[b.region].add(m); }      // (24/11) the landmark of each game
    this.setRegion(L.NAME);
  }
  /** Puts each game's host by its sign. load(name) -> Promise<gltf>, a fresh copy each call. */
  async addHosts(load) {
    this.hosts = []; this.load = load;
    for (const s of STARTS) if (s.host) await this.addHost(s);
  }
  async addHost(s) {
    const gltf = await this.load(s.host.file), root = gltf.scene, mixer = new THREE.AnimationMixer(root), act = {};
    for (const c of gltf.animations) act[c.name] = mixer.clipAction(c);
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); o.material.color.multiply(new THREE.Color(...s.host.tint)); } });
    const y = L.REGIONS[s.region || 'village'].walkHeight(s.x, s.z); root.position.set(s.x - 0.6, y, s.z + 0.4); root.rotation.y = 0.6; this.roots[s.region || 'village'].add(root);
    if (act.Idle) act.Idle.play();
    cullable(root, gltf.animations);
    this.hosts.push({ s, root, mixer, act, cur: 'Idle' });
  }
  /** (22/12, turn 138) Monday has come while the game was open (or a test asks for another week): the next guest takes the place. */
  async newGuest(week = weekNo()) {
    if (GUEST.week === week || !this.load) return false; setGuest(week);
    const i = this.hosts.findIndex((h) => h.s === GUEST); if (i >= 0) { this.hosts[i].mixer.stopAllAction(); this.hosts[i].root.removeFromParent(); this.hosts.splice(i, 1); }
    this.guestSign.material.map.image = signCanvas(GUEST); this.guestSign.material.map.needsUpdate = true; await this.addHost(GUEST); return true;
  }
  get data() { const p = this.api.profile(); if (!p) return { stars: [], best: {} }; const m = p.mini && typeof p.mini === 'object' && !Array.isArray(p.mini) ? p.mini : (p.mini = {}); if (!Array.isArray(m.stars)) m.stars = []; if (!m.best || typeof m.best !== 'object') m.best = {}; return m; }
  setRegion(name) { this.region = name; for (const [k, g] of Object.entries(this.roots)) g.visible = k === name; if (name !== 'village') this.stop(); this.syncStars(); }
  syncStars() { const got = this.data.stars; for (const s of this.stars) s.m.visible = s.ring.visible = !got.includes(s.i); }
  say(text) { if (text !== this.note) { this.note = text; this.api.onNote(); } }
  stop() { if (!this.active) return; if (this.active.id === 'apple') endMusic(); this.active = null; for (const r of this.rings) r.m.visible = false; for (const a of this.apples) { a.live = false; a.m.visible = false; } this.say(''); }

  /** Interaction offered at the player's position, or null. */
  interact(pos) {
    if (!this.root.visible) return null;
    if (this.active && this.active.id === 'fish') return { text: 'E · Giật cần!', run: () => this.pull() };
    if (this.active && this.active.deep) {
      // (22/12, turn 142) the round E button of a touch screen comes here: hand over the basket, throw a fruit out, close a card
      const { deep: h, view } = this.active, go = () => view.key('KeyE'); if (view.card) return h.phase === 'over' ? null : { text: 'E · Xem tiếp', run: go };
      // (23/12, turn 145) level 4: E under a tree chooses it
      if (h.level === 4 && h.phase === 'play' && h.under >= 0 && !h.open.includes(h.under) && !(h.zone && h.ready(h.zone))) return { text: 'E · Chọn cây này', run: go };
      return h.zone && h.ready(h.zone) ? { text: h.zone === 'compost' ? 'E · Bỏ quả trên cùng' : 'E · Đưa giỏ', run: go } : null;
    }
    if (this.active) return null;
    for (const s of STARTS) if ((s.region || 'village') === this.region && Math.hypot(pos.x - s.x, pos.z - s.z) < 2.4) return { text: s.text, run: () => this.start(s.id) };
    return null;
  }
  start(id) {
    const s = STARTS.find((x) => x.id === id); this.api.sfx('tick');
    if (id === 'apple') {      // (20/11) Hana talks first; the apples only fall after her talk, from the crowns of the tall trees, slowly
      const talk = (lv = null) => this.api.ui.dialogue(lv ? hanaTalk(lv) : [{ who: 'Hana', en: 'Welcome to my orchard! The apples are ripe.', vi: 'Chào mừng tới vườn táo của cô Hana! Táo chín rồi.' }, { who: 'Hana', en: 'Run under the trees and catch the apples. Gold apples are worth three!', vi: 'Chạy dưới các cây để hứng táo trong 30 giây. Táo vàng được 3 điểm.' }], () => { this.active = { id, s, lv, time: 30, score: 0, next: 1.2 }; if (lv) this.harvest(this.active); gameMusic('apple'); });      // (22/12, turn 142) lv: a level of the deeper game (core/deep/apple.js), without it the old 30 seconds
      if (this.api.levels) this.api.levels.choose('apple', 'Hana', 'apples', talk, { title: s.sign }); else if (this.api.gate) this.api.gate('Hana', 'apples', () => talk()); else talk();      // (24/11) the toll: gold and questions
      return;
    }
    if (s.board) return this.api.board(id, s);      // (23/12) no greeting on top of a board: it hid the level map, and the board has its own talking host
    if (s.host && this.api.ui.toast) this.api.ui.toast(`${s.host.name}: ${s.host.hello}`);
    if (id === 'fish') { this.active = { id, s, cast: 0, caught: 0, pos: 0, centre: 0.5, width: 0.3, speed: 0.6, wait: 0, msg: '' }; this.newCast(); }
    if (id === 'race') { this.active = { id, s, i: 0, time: 0 }; this.rings.forEach((r, k) => { r.m.visible = k === 0; }); }
  }
  newCast() { const a = this.active; a.cast += 1; a.centre = 0.2 + Math.random() * 0.6; a.width = Math.max(0.16, 0.32 - a.cast * 0.03); a.speed = 0.55 + a.cast * 0.12; a.wait = 0; a.hold = false; }     // slower marker (feedback 17/11: too fast)
  pull() {
    const a = this.active; if (!a || a.id !== 'fish' || a.wait > 0) return;
    const ok = fishHit(a.pos, a.centre, a.width); if (ok) a.caught += 1;
    this.api.sfx(ok ? 'correct' : 'wrong'); a.msg = ok ? 'Got one!' : 'It got away…'; a.wait = 0.9;
  }
  finish(gold, text, key, score, lowerIsBetter) {
    if (this.api.track) this.api.track('mini');
    const p = this.api.profile(), best = this.data.best, old = best[key];
    const record = old === undefined || (lowerIsBetter ? score < old : score > old); if (record) best[key] = score;
    this.stop(); this.api.sfx('fanfare'); this.api.save();
    this.api.ui.dialogue([{ who: 'Ngọc', en: text, vi: [record && score > 0 ? 'Kỷ lục mới của con!' : '', payNote()].filter(Boolean).join(' ') }]);
  }

  /** (22/12, turn 142) Hana's Harvest: the rules (core/deep/apple.js), what the child reads (ui/deep/apple.js) and the things in the orchard (ui/deep/apple_art.js).
   *  The falling apples of the old game are the falling fruit; walking away or stop() takes everything down again. */
  harvest(a) {
    const { lv } = a, V = L.REGIONS.village, hero = this.api.player && this.api.player.root, st = lv.st || {}; let view = null, art = null;
    const h = a.deep = new Harvest({ level: lv.level, grade: lv.grade, st, helper: lv.helper, first: lv.first, pool: this.apples, free: (x, z) => V.walkable(x, z, 0.5), on: (name, d) => { if (view) view.event(name, d); if (art) art.event(name, d); } });
    view = a.view = new HarvestView(h, { sfx: this.api.sfx, leave: () => { if (this.active === a) this.stop(); } }); art = a.art = new HarvestArt({ root: this.roots.village, pool: this.apples, level: lv.level, ground: (x, z) => V.groundHeight(x, z), hero }); view.event('order', h.o); a.time = a.shown = h.left; this.say(' ');
    const gone = () => { if (this.active === a) { setTimeout(gone, 120); return; } if (art) { art.dispose(); art = null; } if (a.kept && this.api.ui.busy) setTimeout(gone, 120); else view.dispose(); }; gone();
  }
  /** (21/11) "picked apples go into the bag, sold at the shop": the apples themselves are the reward (a fifth of them after
   *  today's three full plays), plus a little EXP. */
  finishApples(a) {
    if (this.api.track) this.api.track('mini');
    if (a.deep) {      // (22/12, turn 142) the stars of the level stand over the orchard until the last words are read; first the level, then the best score, which opens level 2 for the winners of the old game
      const p = this.api.profile(), best = this.data.best, res = a.deep.result(), lev = this.api.levels.finish('apple', a.lv.level, res); best.apple = Math.max(best.apple || 0, a.score); addGood(p, 'apple', res.reds); addGood(p, 'gold_apple', res.golds); recordGame(p, res.study, res.right, res.asked); a.kept = true; a.view.end(res); this.stop(); this.api.sfx('fanfare'); this.api.save();
      this.api.ui.dialogue([{ who: 'Ngọc', en: res.text, vi: [lev.note, res.reds || res.golds ? `Cô Hana cho con ${res.reds} quả táo${res.golds ? ` và ${res.golds} táo vàng` : ''} (túi đồ, phím V).` : '', res.goal ? '' : 'Cần đúng 4 đơn để có sao.'].filter(Boolean).join(' ') }], () => a.view.dispose()); return;
    }
    const p = this.api.profile(), best = this.data.best, record = best.apple === undefined || a.score > best.apple; if (record) best.apple = a.score;
    const reds = a.reds || 0, golds = a.golds || 0;
    addGood(p, 'apple', reds); addGood(p, 'gold_apple', golds); this.stop(); this.api.sfx('fanfare'); this.api.save();
    this.api.ui.dialogue([{ who: 'Ngọc', en: `I picked ${reds} apples${golds ? ` and ${golds} golden apples` : ''}! They are in my bag.`, vi: [`Táo nằm trong túi đồ (phím V). Mang ra Village Shop bán lấy vàng nhé.`, record && a.score > 0 ? 'Kỷ lục mới của con!' : '', payNote()].filter(Boolean).join(' ') }]);
  }
  update(dt, pos) {
    if (!this.root.visible) return;
    this.t += dt;
    for (const h of this.hosts || []) {          // hosts turn to Ngọc and wave when she comes close
      if ((h.s.region || 'village') !== this.region) continue;
      const d = Math.hypot(pos.x - h.root.position.x, pos.z - h.root.position.z); if (d > 40) continue;
      if (d < 7) { let k = Math.atan2(pos.x - h.root.position.x, pos.z - h.root.position.z) - h.root.rotation.y; k = Math.atan2(Math.sin(k), Math.cos(k)); h.root.rotation.y += k * Math.min(1, dt * 4); }
      const want = d < 4 && h.act.Talk ? 'Talk' : 'Idle'; if (want !== h.cur && h.act[want]) { h.act[want].reset().play(); if (h.act[h.cur]) h.act[h.cur].crossFadeTo(h.act[want], 0.3, false); h.cur = want; }
      if (d < 30) h.mixer.update(dt);
    }
    if (this.region === 'village') for (const s of this.stars) if (s.m.visible) {
      s.spin.rotation.y = s.edge.rotation.y = this.t * 1.8 + s.i; s.m.position.y = s.y0 + Math.sin(this.t * 2.4 + s.i) * 0.08;
      // (23/11) "the star itself should glow and blink, not another thing scaled in and out over it": the gold shines on its own,
      // a slow breath of light and now and then a quick glint, all in the star's own material (the bloom does the rest)
      const breath = 0.5 + 0.5 * Math.sin(this.t * 2.2 + s.i * 1.7), glint = Math.pow(0.5 + 0.5 * Math.sin(this.t * 5.3 + s.i * 2.1), 10);
      s.mat.emissiveIntensity = 0.25 + 0.4 * breath + 1.1 * glint; s.mat.emissive.setHex(glint > 0.35 ? 0xffd860 : 0xff9a00);
      if (Math.hypot(pos.x - s.x, pos.z - s.z) < 1.3) this.takeStar(s);
    }
    const a = this.active; if (!a) return;
    if (Math.hypot(pos.x - a.s.x, pos.z - a.s.z) > (a.id === 'race' ? 90 : a.id === 'apple' ? 22 : 5)) { this.stop(); return; }
    if (a.id === 'fish') {
      if (a.wait > 0) { a.wait -= dt; if (a.wait <= 0) { if (a.cast >= 5) return this.finish(fishGold(a.caught), `I caught ${a.caught} fish!`, 'fish', a.caught); this.newCast(); } }
      else if (!a.hold) a.pos = 0.5 + 0.5 * Math.sin(this.t * a.speed * 2);      // hold: test hook, freezes the marker
      this.say(`🎣 ${a.cast}/5 · 🐟 ${a.caught}   ${a.wait > 0 ? a.msg : fishBar(a.pos, a.centre, a.width)}   (E)`);
    } else if (a.id === 'apple' && a.deep) {      // (22/12, turn 142) the rules have the clock; a clock turned down from outside (the tests) ends the visit
      const cut = a.time < a.shown - 0.5; a.deep.update(dt, pos); a.art.update(dt, a.deep, pos); a.score = a.deep.score; if (cut) a.deep.finish(); if (a.deep.phase === 'over') return this.finishApples(a); a.time = a.shown = a.deep.left;
    } else if (a.id === 'apple') {
      a.time -= dt; a.next -= dt;
      if (a.next <= 0) { a.next = 0.8 + Math.random() * 0.6; const f = this.apples.find((x) => !x.live); if (f) { const PLAY = ORCHARD_TREES.slice(0, 3), cxs = PLAY.reduce((s, q) => s + q[0], 0) / 3, czs = PLAY.reduce((s, q) => s + q[1], 0) / 3, tr = PLAY[Math.floor(Math.random() * 3)], k = 0.3 + Math.random() * 0.45; f.x = tr[0] + (cxs - tr[0]) * k + (Math.random() - 0.5) * 2.4; f.z = tr[1] + (czs - tr[1]) * k + (Math.random() - 0.5) * 2.4; if (L.walkable(f.x, f.z, 0.5)) { f.live = true; f.y = ORCHARD_CROWN - 0.6; f.gold = Math.random() < 0.12; f.m.material = f.gold ? f.goldMat : f.redMat; f.m.visible = true; } } }      // (29/11) "apples on both sides of the road are hard to catch": only the three trees by Hana, between them
      for (const f of this.apples) if (f.live) {
        f.y -= dt * 1.7; const g = L.groundHeight(f.x, f.z); f.m.position.set(f.x, g + f.y, f.z);      // slow: about 3 s from the crown
        if (f.y < 2.0 && Math.hypot(pos.x - f.x, pos.z - f.z) < 1.5) { a.score += f.gold ? 3 : 1; if (f.gold) a.golds = (a.golds || 0) + 1; else a.reds = (a.reds || 0) + 1; this.api.sfx('correct'); f.live = false; f.m.visible = false; }
        else if (f.y <= 0.2) { f.live = false; f.m.visible = false; }
      }
      if (a.time <= 0) return this.finishApples(a);
      this.say(`🍎 ${a.score}   ⏱ ${Math.ceil(a.time)} s`);
    } else if (a.id === 'race') {
      a.time += dt; const r = this.rings[a.i];
      r.m.scale.setScalar(1 + Math.sin(this.t * 5) * 0.06);
      if (Math.hypot(pos.x - r.x, pos.z - r.z) < 1.9) { r.m.visible = false; a.i += 1; this.api.sfx('tick'); if (a.i >= this.rings.length) return this.finish(raceGold(a.time), `I finished the ring race in ${a.time.toFixed(1)} seconds!`, 'race', +a.time.toFixed(1), true); this.rings[a.i].m.visible = true; }
      this.say(`🏁 ${a.i}/${this.rings.length}   ⏱ ${a.time.toFixed(1)} s`);
    }
  }
  takeStar(s) {
    if (this.api.track) this.api.track('star');
    const d = this.data; if (d.stars.includes(s.i)) return;
    d.stars.push(s.i); s.m.visible = s.ring.visible = false; const p = this.api.profile(); p.stats.gold += 3; this.api.sfx('correct');
    if (d.stars.length < STARS.length && this.api.ui.toast) this.api.ui.toast(`★ ${d.stars.length}/${STARS.length} · +3 vàng · đủ ${STARS.length} sao thưởng thêm 20 vàng`);
    if (d.stars.length === STARS.length) { p.stats.gold += 20; this.api.sfx('fanfare'); this.api.ui.dialogue([{ who: 'Ngọc', en: 'I found all twelve stars! (+20 gold)', vi: 'Mình tìm đủ mười hai ngôi sao rồi! (+20 vàng)' }]); }
    this.api.save(); this.api.onNote();
  }
  markers() { const a = this.active; if (a && a.id === 'race') { const r = this.rings[a.i]; return [{ x: r.x, z: r.z, text: '🏁', color: '#8fd8ff' }]; } return a ? [] : STARTS.filter((s) => (s.region || 'village') === this.region).map((s) => ({ x: s.x, z: s.z, text: '♪', color: '#b8f0a0' })); }
}
