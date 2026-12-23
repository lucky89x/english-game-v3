// (23/12) Plays the guards' own moves with the REAL classes of the game (Wild, Spells, BossMoves) in node: no browser, no picture, stub models.
// tests/game_bossmoves.test.mjs starts it in a process of its own (it puts a make-believe `document` in place) and reads the JSON it prints.
//   node tests/boss_play.mjs fairy volcano dream
import { register } from 'node:module';
const root = new URL('../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) {
  if (s === 'three') return { url: '${root}vendor/three.module.min.js', shortCircuit: true };
  if (s.startsWith('three/addons/')) return { url: '${root}vendor/addons/' + s.slice(13), shortCircuit: true };
  return n(s, c); }
export async function load(u, c, n) { return /^file:.*\\.js$/.test(u) ? n(u, { ...c, format: 'module' }) : n(u, c); }`));
const pen = () => new Proxy({}, { set: (t, k, v) => { t[k] = v; return true; }, get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 80 }) : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : /ImageData$/.test(String(k)) ? (...a) => { const [w, h] = a.slice(-2); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; } : () => {}) });
const node = () => ({ getContext: pen, width: 1, height: 1, style: {}, classList: { add() {}, remove() {} }, addEventListener() {} });
globalThis.document = { createElement: node, createElementNS: node, getElementById: node, addEventListener() {} };
globalThis.window = globalThis; globalThis.innerWidth = 1200; globalThis.innerHeight = 800; globalThis.addEventListener = () => {};

const THREE = await import('three'), get = (f) => import(root + 'src/' + f);
const L = await get('core/layout.js'), S = await get('core/save.js'), { LAND } = await get('core/regions/lands.js'), { Wild } = await get('game/combat.js'), { Spells } = await get('game/spells.js');
const DT = 1 / 30, out = {};
for (const region of process.argv.slice(2)) {
  L.setRegion(region); const p = S.newProfile('An', 8); p.stats.level = 70; p.stats.hp = 9999; let spells = null, fell = 0;
  const player = { pos: new THREE.Vector3(), yaw: 0, emote() {}, place(x, z) { this.pos.set(x, L.walkHeight(x, z), z); } }, scene = new THREE.Scene(), ui = { toast() {}, dialogue() {}, choose() {} }, nothing = () => {};
  const w = new Wild({ scene, player, ui, sfx: nothing, save: nothing, onChange: nothing, floater: nothing, say: nothing, quiz: nothing, profile: () => p, fx: () => spells, respawn: () => { fell += 1; player.place(L.SPAWN.x, L.SPAWN.z); p.stats.hp = 9999; } });
  await w.addLand(region, async () => null); w.setRegion(region);
  spells = new Spells({ scene, wild: w, player, camera: new THREE.PerspectiveCamera(), canvas: { height: 800 }, profile: () => p, ui, sfx: nothing, onChange: nothing, shake: nothing, flash: nothing, wave: nothing, gate: { take: (a, b) => b, shake: (a) => a, flick: () => 1 } });
  const b = w.bosses.at(-1), at = LAND[region].boss, count = {}, show = w.moves.show.bind(w.moves), r = out[region] = { count, left: {} }; b.def = { ...b.def, hp: 1e9 }; b.hp = 1e9;
  w.moves.show = (m, d, s, e, q) => { count[e.ev] = (count[e.ev] || 0) + 1; return show(m, d, s, e, q); };
  const frame = (indoors = false) => { w.update(DT, false, indoors); spells.update(DT); }, seen = () => w.moves.shown.filter((k) => k.o.visible).length + w.moves.live().length + (b.said ? 1 : 0);
  /** Fights at the guard's own place until a move is being shown. */
  const move = (far = 5) => { for (let k = 0; k < 4000 && !(b.mv && b.mv.phase !== 'rest' && b.mv.phase !== 'daze'); k++) { b.aggro = 6; b.hp = 1e9; b.stun = 0; b.x = at.x; b.z = at.z; player.place(at.x, at.z + far); frame(); } return seen(); };
  // 1. the child has stopped hitting (the guard's anger is over) and only does what the move asks, 7 m away
  for (let n = 0; n < 4; n++) {
    move(7); b.aggro = 0;
    for (let k = 0; k < 600 && b.mv && b.mv.phase !== 'rest' && b.mv.phase !== 'daze'; k++) {
      const s = b.mv, q = s.phase === 'sign' ? s.spots.find((x) => x.order === s.next) : s.phase === 'shade' ? s : null;
      if (q) { const dx = q.x - player.pos.x, dz = q.z - player.pos.z, d = Math.hypot(dx, dz) || 1, g = Math.min(d, 6 * DT); player.place(player.pos.x + dx / d * g, player.pos.z + dz / d * g); } frame();
    }
  }
  r.heeded = { ...count };
  // 2. what stays on the screen when the child leaves in the middle of a move, or it ends in another way
  r.before = move(); frame(true); r.left.indoors = seen();
  { move(); const hp = p.stats.hp; for (let k = 0; k < 300; k++) { w.update(DT, true); spells.update(DT); } r.left.talk = w.moves.shown.length; r.hurtInTalk = Math.max(0, hp - p.stats.hp); }      // a question, a talk or a panel is open
  move(); w.setRegion('village'); r.left.region = seen(); w.setRegion(region);
  move(); b.aggro = 0; player.place(at.x, at.z + 60); frame(); frame(); r.left.far = w.moves.shown.length;
  for (const how of ['move', 'bite', 'ball']) {      // the hero falls: under the move itself, by a bite, by a ball
    move(); const f0 = fell; if (how !== 'move') for (const h of w.moves.helpers) h.g.visible = true;
    for (let k = 0; k < 6000 && fell === f0; k++) { p.stats.hp = 0.1; b.stun = 0; b.aggro = 6; player.place(b.x, b.z + (how === 'bite' ? 0.8 : 3)); if (how === 'bite') b.shotCool = 9; frame(); }
    r.left[how] = fell > f0 ? seen() : 'nobody fell';
  }
  move(); b.broken = 3; b.shieldOn = false; b.hp = 1; w.damage(b, 1e9, ''); r.left.beaten = b.dead ? seen() : 'not beaten';
}
console.log(JSON.stringify(out)); process.exit(0);
