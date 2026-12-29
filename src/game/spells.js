// Casting the magic skills (20/11; one element and new effects 21/11; every effect redrawn 27/11, turn 72).
// Keys 1-4 (or the hotbar buttons) cast the spell in that slot; each spell costs mana and has its own cooldown. Damage goes
// through Wild.damage (element ring, combos, shields). Aiming: every spell goes for the locked target (the red ring), else the
// nearest monster in front, which then becomes the target. Single-target spells fly after it; melee spells lunge to it; area
// spells land on it.
// The pictures (27/11: "the skill effects are ugly and weak"): every spell is now put together from the pieces of game/vfx.js
// — a magic circle of the element under the caster, crescents and walls of scrolling fire/frost/wind that are eaten away
// instead of fading, orbs with a bright rim, ribbons behind the missiles, crystals that pop out of the ground, bolts that
// re-jag while they last, cracks and scorch marks — plus the small particles of game/fx.js, a flash of light and a shake of
// the camera on the heavy hits. What a spell DOES (who is hit, when, how hard) is unchanged.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import * as SK from '../core/skills.js';
import { playerAtk, inArc } from '../core/rules.js';
import { Particles, PAL } from './fx.js';
import * as V from './vfx.js';
import { FlashGate } from '../core/calm.js';
import { forHand } from '../core/fingers.js';
import { FxLib } from './vfxlib.js';

const rnd = (a, b) => a + Math.random() * (b - a);
/** The colours of the big shapes: like PAL, but wind and ice keep more of their own colour (their palettes for the small particles end in white). */
const SHAPE = { fire: PAL.fire, ice: { core: 0xf4fdff, mid: 0x8fe0ff, deep: 0x2f8fd8 }, wind: { core: 0xd6ffe2, mid: 0x5fe08c, deep: 0x1c9a56 }, thunder: { core: 0xfffbe0, mid: 0xffe84a, deep: 0x8a5cf0 } };
/** (04/12, step 6.2) the plain swing of a weapon with no element: warm steel. */
const STEEL = { core: 0xffffff, mid: 0xfff0b0, deep: 0xd8a640 };
/** (04/12, step 6.1) the greens of the wind spells after the reference sheet (yellow-green and deep green, not mint), and the colours of their leaves. */
const LEAFY = [{ core: 0xf4ffd0, mid: 0xa6ec5a, deep: 0x2e9a48 }, { core: 0xe6fff0, mid: 0x62d88c, deep: 0x1c7a46 }, { core: 0xffffff, mid: 0xc8f59a, deep: 0x4fae5a }];
const LEAF = [0xa8e85a, 0x5fbf3a, 0xd8c050];
const TWIST = [{ core: 0xdcff8a, mid: 0x8ad84a, deep: 0x2a8a3e }, { core: 0xb8f8c8, mid: 0x4cc47a, deep: 0x17683c }, { core: 0xf0ffc0, mid: 0xaeea6a, deep: 0x3f9a4a }];

export class Spells {
  /** api: { scene, wild, player, profile(), sfx(name), ui, onChange(), camera? } */
  constructor(api) { this.api = api; this.gate = api.gate || new FlashGate(true); this.fx = []; this.cool = {}; this.last = null; this.root = new THREE.Group(); api.scene.add(this.root); this.parts = new Particles(api.scene); this.slow = 1; this.kept = new Map(); this.guard = new THREE.Group(); this.guard.name = 'spell-guard'; this.guard.visible = false; this.root.add(this.guard); for (const m of V.guardMats()) this.kept.set(this.shaderKey(m), m); this.scope = null; this.lib = new FxLib(this.root, this.guard, this.gate); this.warm(); }
  /** (01/12, review bug 14) three.js throws a compiled shader away when the LAST material that uses it is disposed, and every effect
   *  disposed its materials when it ended: a cast after a quiet moment compiled its shaders again (a hitch). Now one drawn material of
   *  each shader is kept (`kept`); the newest one replaces it, so it always holds the shader of the current graphics level. `warm()`
   *  puts the kept materials on hidden meshes so that main.js compiles them with the rest of the scene when a region is entered. */
  shaderKey(m) { return m.side + '|' + m.vertexShader.length + '|' + m.fragmentShader; }
  warm() { for (const c of [...this.guard.children]) this.guard.remove(c); const geo = this.guardGeo || (this.guardGeo = new THREE.PlaneGeometry(0.01, 0.01)); for (const m of this.kept.values()) { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; this.guard.add(q); } const p = this.api.profile && this.api.profile(); if (this.lib) this.lib.warm(p ? SK.elOf(p) : null); }
  /** (06/12, lượt 109) True while a spell drawn by the library (game/vfxlib.js) is being drawn: the building blocks below then draw
   *  nothing and report what they would have drawn (emit), and the spell's recipe draws the library's effects instead. */
  hidden() { return !!(this.scope && this.lib && this.lib.has(this.scope.id)); }
  emit(name, ...args) { return this.lib.event(this.scope.id, name, this.scope.ctx, args); }
  retire(m) {
    if (!m.isShaderMaterial) { m.dispose(); return; }
    const key = this.shaderKey(m), old = this.kept.get(key); if (old === m) return;
    const r = this.api.renderer, drawn = !!r && !!r.properties.get(m).currentProgram;
    if (!drawn) { m.dispose(); return; }
    this.kept.set(key, m); if (old) old.dispose();
  }
  free(o) { o.removeFromParent(); o.traverse((c) => { if (c.geometry && c.geometry !== this.guardGeo) c.geometry.dispose(); if (c.material) for (const m of [].concat(c.material)) this.retire(m); }); }
  /** (27/11) A free cast for looking at an effect (the admin's review panel, tests/fx_look.mjs): no mana, no cooldown, any element. */
  demo(id, ranks) { return this.cast(id, true, ranks); }
  /** Seconds left before a spell can be cast again. */
  wait(id) { return Math.max(0, (this.cool[id] || 0)); }
  /** Casts the spell in hotbar slot i. Returns '' or why not (shown to the child). */
  castSlot(i) {
    const p = this.api.profile(); if (!p) return ''; if (this.cutting) return 'cool'; const id = SK.magic(p).bar[i];
    if (!id) { this.api.ui.toast(SK.elOf(p) ? `Ô ${i + 1} trống: bấm vào ô để chọn chiêu đã học (chưa học thì mở ✨ Kỹ năng)` : 'Con chưa chọn hệ phép: mở ✨ Kỹ năng để chọn Lửa, Băng, Gió hoặc Sét'); return 'empty'; }
    return this.cast(id);
  }
  /** The monster to aim at within r metres: the locked target, else the nearest one (in front counts closer). */
  aim(r) {
    const { wild, player } = this.api, p = this.api.profile(), t = wild.target, d = (m) => Math.hypot(m.x - player.pos.x, m.z - player.pos.z);
    if (t && !t.dead && t.g.visible && d(t) <= r) return t;
    const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw); let best = null, bd = r;
    for (const m of wild.targets(p)) { const front = (m.x - player.pos.x) * fx + (m.z - player.pos.z) * fz > 0 ? 0 : 4, s = d(m) + front; if (s < bd) { bd = s; best = m; } }
    if (best) wild.setTarget(best); return best;
  }
  cast(id, free = false, ranks) {
    const { wild, player, sfx, ui } = this.api, p = this.api.profile(), n = SK.NODES[id];
    if (!p || !n || (!free && !SK.rank(p, id))) return 'unknown';
    if (!wild.root.visible) { ui.toast('Ở đây không dùng phép được'); return 'place'; }
    if (!free && this.wait(id) > 0) return 'cool';
    if (!free && !SK.spend(p, SK.spellCost(id))) { ui.toast(forHand('Hết mana (thanh xanh). Uống bình mana (phím 5–8) hoặc chờ một chút!')); sfx('wrong'); return 'mp'; }
    // (14/12, lượt 118, V4) an ultimate first plays its close-up (main.js cutin: the camera on the hero's face, the spell's English
    // name, monsters still), then the spell itself goes off. The mana and the cool-down are already paid; demo() never waits.
    if (!free && n.type === 'ultimate' && this.api.cutin && !this.cutting) { this.cool[id] = SK.spellCool(p, id); this.cutting = true; this.api.cutin(n, () => { this.cutting = false; this.cast(id, true); }); this.api.onChange(); return ''; }
    if (!free) this.cool[id] = SK.spellCool(p, id); sfx('cast_' + id); this.last = { id, at: Date.now() };      // (30/11) each spell has its own sound (audio.js cast_<id>)
    const el = n.el, dmg = SK.spellDamage(p, id, playerAtk(p)), C = PAL[el], targets = () => wild.targets(p);
    const range = n.type === 'melee' ? 7 : n.type === 'single' ? 18 : 16, tgt = this.aim(range);
    if (tgt) player.yaw = Math.atan2(tgt.x - player.pos.x, tgt.z - player.pos.z);
    if (n.type === 'melee' && tgt) this.lunge(tgt, wild.reach(tgt) - 0.6, el);
    player.emote('Interact'); if (player.swing) player.swing();
    const here = player.pos.clone(), yaw = player.yaw, fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const hit = (m, o = {}) => { if (o.burn) this.flameOn(m, o.burn); return wild.damage(m, dmg * (o.k || 1), el, { spell: true, ult: n.type === 'ultimate', ...o }); };
    const near = (at, r) => targets().filter((m) => Math.hypot(m.x - at.x, m.z - at.z) < r + m.def.size * 0.3);
    this.scope = { id, ctx: { here, yaw, fwd, tgt, el, player, y: (x, z) => this.y(x, z) } }; if (this.hidden()) this.emit('cast');      // (06/12, lượt 109) the library's picture of this spell
    const look = SK.LOOKS[id] ? SK.lookOf(ranks ?? SK.rank(p, id)) : 0; this.rich = look === 2;      // (29/12) the picture of rank 5 and rank 10 (dress, below)
    this.runes(here, el, n.type === 'ultimate' ? 2.8 : n.type === 'aoe' ? 1.8 : 1.7);      // (12/12, "độ rộng của skill aoe bé lại đi, to quá") the area spells and the ultimates are about 0.6 of their width: the circle, the reach and the pictures
    // (30/11) bolts of a storm: a ring marks the monster a moment before its bolt lands (the bolt and its damage come when they always did)
    const rain = (count, t0, gap, r, o) => { for (let k = 0; k < count; k++) { let pick = null, spot = null; const live = () => targets().filter((m) => Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < r), any = () => { const list = live(); return list[Math.floor(Math.random() * list.length)] || null; };
      this.later(Math.max(0, t0 + k * gap - 0.32), () => { pick = any(); spot = pick ? null : player.pos.clone().add(new THREE.Vector3(rnd(-r * 0.6, r * 0.6), 0, rnd(-r * 0.6, r * 0.6))); this.mark(pick || spot, 'target', 'thunder', 1.5, 0.55, { spin: 2 }); });
      this.later(t0 + k * gap, () => { if (!pick || pick.dead || !pick.g.visible) pick = any(); const at = pick ? new THREE.Vector3(pick.x, 0, pick.z) : spot || player.pos.clone(); this.strike(at); if (pick) { hit(pick, o); this.impact(pick, el, 1); this.burst(pick, el, 0.9); } sfx('zap'); }); } };
    switch (id) {
      // -------------------------------------------------------------- melee: a crescent slash with the element's particles
      case 'flame_slash': case 'frost_strike': case 'thunder_fist': {
        const reach = id === 'thunder_fist' ? 2.8 : 3.0;
        for (const m of targets()) if (inArc(here.x, here.z, yaw, m.x, m.z, reach + m.def.size * 0.3, 0.15)) { hit(m, { burn: id === 'flame_slash' ? 3 : 0, slow: id === 'frost_strike' ? 3 : 0, stun: id === 'thunder_fist' ? 0.8 : 0, knock: 0.5 }); this.impact(m, el, 0.8); this.burst(m, el); if (id === 'frost_strike') this.mark(m, 'frost', 'ice', 1.3, 3, { spin: 0.4 }); }
        this.slash(here, yaw, el, reach, id === 'thunder_fist' ? { sweep: Math.PI * 0.8, tilt: 0.05, life: 0.3 } : id === 'frost_strike' ? { tilt: 0.22, sweep: Math.PI * 1.35 } : {}); this.shake(0.12);
        if (id === 'flame_slash') this.later(0.07, () => this.slash(here, yaw, el, reach * 0.8, { tilt: -0.25, life: 0.32, h: 0.75 }));
        if (id === 'frost_strike') for (let k = 0; k < 3; k++) { const a = yaw + (k - 1) * 0.5, d = reach * rnd(0.8, 1.05); this.later(0.05 + k * 0.03, () => this.spike(here.x + Math.sin(a) * d, here.z + Math.cos(a) * d, rnd(0.5, 0.8))); }      // (30/11) thin and crisp: three small shards
        if (id === 'thunder_fist') { const at = here.clone().addScaledVector(fwd, 1.6); this.sparks(at, 1.0, 30); this.shock(at, el, 2.8, 0.35); for (let k = 0; k < 4; k++) { const a = yaw + (k - 1.5) * 0.5, gy = this.y(at.x, at.z) + 0.2; this.bolt(new THREE.Vector3(here.x, gy + 0.7, here.z), new THREE.Vector3(here.x + Math.sin(a) * 3.6, gy, here.z + Math.cos(a) * 3.6), { raw: true, w: 0.4, life: 0.26, branches: 1 }); } this.flash(new THREE.Vector3(at.x, at.y + 1, at.z), el, 0.9); }
        break;
      }
      case 'whirlwind': for (const m of near(here, 3.2)) { hit(m, { knock: 2.4 }); this.impact(m, el, 0.7); this.burst(m, el, 0.8); } this.cyclone(here, 3.2, 0.7); this.shock(here, el, 3.6, 0.5); this.shake(0.12); break;
      // -------------------------------------------------------------- single target: flies after the target
      case 'fireball': this.missile(here, fwd, tgt, el, { speed: 15, size: 0.5, onHit: (at, m) => { if (m) hit(m, { burn: 3 }); for (const o of near(at, 1.6)) if (o !== m) hit(o, { k: 0.4, burn: 2 }); this.explode(at, el, 1.6); } }); break;
      case 'ice_spear': this.missile(here, fwd, tgt, el, { speed: 20, size: 0.32, spear: true, onHit: (at, m) => { if (m) { hit(m, { slow: 3 }); this.mark(m, 'frost', 'ice', 1.3, 3, { spin: 0.4 }); } this.explode(at, el, 1.2); } }); break;
      case 'wind_blade': this.missile(here, fwd, tgt, el, { speed: 26, size: 0.38, blade: true, onHit: (at, m) => { if (m) hit(m, { knock: 0.8 }); this.explode(at, el, 1.2); this.sprite('cut', at, 3.4, 0.24, { rot: rnd(-0.5, 0.5), add: true, snap: 20 }); } }); break;
      case 'lightning': {
        const first = tgt; if (!first) { this.bolt(here, here.clone().addScaledVector(fwd, 9)); this.shake(0.1); break; }
        hit(first); const at = new THREE.Vector3(first.x, 0, first.z), gy0 = this.y(first.x, first.z), top = new THREE.Vector3(first.x + 0.4, gy0 + 7.2, first.z); this.sprite('cloud', new THREE.Vector3(top.x, top.y + 0.9, top.z), 5.2, 1.0, { snap: 12, fade: 0.35 }); this.mark(first, 'target', 'thunder', 1.5, 0.7, { spin: 2 }); this.bolt(top, new THREE.Vector3(first.x, gy0 + 0.3, first.z), { raw: true, w: 1.3, life: 0.36, branches: 3 }); this.sparks(new THREE.Vector3(first.x, gy0 + 0.6, first.z), 1.3, 24); this.flash(new THREE.Vector3(first.x, gy0 + 0.8, first.z), el, 0.9); this.burst(first, el); this.impact(first, el, 1.2); this.shock(at, el, 1.8, 0.35); this.scorch(at, 0.8, 2); this.shake(0.16);
        if (SK.rank(p, id) >= 5) { const next = targets().filter((m) => m !== first && Math.hypot(m.x - first.x, m.z - first.z) < 6)[0]; if (next) { hit(next, { k: 0.7 }); this.later(0.08, () => this.bolt(at, new THREE.Vector3(next.x, 0, next.z), { chain: true })); } }
        break;
      }
      // -------------------------------------------------------------- area
      case 'meteor': {
        const c = tgt ? new THREE.Vector3(tgt.x, 0, tgt.z) : here.clone().addScaledVector(fwd, 6); [[0, 0], [1.3, 0.7], [-1.0, 1.2]].forEach(([dx, dz], k) => this.mark(c.clone().add(new THREE.Vector3(dx, 0, dz)), 'target', 'fire', 1.8, 0.62 + k * 0.22, { spin: 0.7, mid: 0xff8a3a, deep: 0xff2a1a, hold: 0.85 }));
        [[0, 0], [1.3, 0.7], [-1.0, 1.2]].forEach(([dx, dz], k) => this.later(0.1 + k * 0.22, () => { const at = c.clone().add(new THREE.Vector3(dx, 0, dz)); this.meteor(at, () => { for (const m of near(at, 2.0)) hit(m, { k: 0.75, burn: 2 }); this.explode(at, el, 2.0); sfx('boom'); }); }));
        break;
      }
      case 'blizzard': this.blizzard(here, 3.6, 4, () => { for (const m of near(player.pos, 3.6)) hit(m, { k: 0.3, slow: 1.5, mark: true }); }); break;
      case 'tornado': { const dir = tgt ? new THREE.Vector3(tgt.x - here.x, 0, tgt.z - here.z).normalize() : fwd; this.twister(here, dir, (at) => { for (const m of targets()) { const d = Math.hypot(m.x - at.x, m.z - at.z); if (d < 2.6 + m.def.size * 0.3) { if (!m.boss && d > 0.6) { const nx = m.x + (at.x - m.x) / d * 0.5, nz = m.z + (at.z - m.z) / d * 0.5; if (L.walkable(nx, nz, 0.45)) { m.x = nx; m.z = nz; } } hit(m, { k: 0.3 }); } } }, 0.8); break; }
      case 'thunderstorm': {
        this.cloud(here, 6, 1.9);
        this.puffs(here, 4.8, 2.1, 'cloud'); rain(6, 0.2, 0.24, 6, { k: 0.6 });      // (12/12, "tốc độ skill hơi chậm") six bolts in 1.4 s (they took 2.1 s)
        break;
      }
      // -------------------------------------------------------------- ultimates (24/11): one per element, big, dear and slow to come back
      case 'inferno': {
        this.warn(here, el, 5.5, 0.9); this.wall(here, el, 5.2, 2.4, 1.5, { turn: 0.5, scroll: [0.4, -2.2], tile: [5, 0.7], edge: 0.18, sharp: 0.8, hold: 0.7, rise: 1.6, turns: 6, base: 0.4 }); this.wall(here, el, 2.6, 1.4, 1.3, { turn: -0.8, scroll: [-0.5, -2.6], tile: [4, 0.7], edge: 0.2, sharp: 0.9, hold: 0.7, rise: 1.4, turns: 4, alpha: 0.8, base: 0.42 });
        for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, fx0 = here.x + Math.cos(a) * 5.1, fz0 = here.z + Math.sin(a) * 5.1; this.later(rnd(0.05, 0.4), () => this.sprite('flame', new THREE.Vector3(fx0, this.y(fx0, fz0), fz0), rnd(1.4, 2.0), 1.4, { base: true, flick: true })); }
        // (04/12, step 6.1) the cracks at the end are lava, painted red-orange over dark ones (added light on grass had turned them lemon, like lightning)
        this.later(0.9, () => { for (const m of near(here, 5.5)) { hit(m, { burn: 5, knock: 2.5 }); this.impact(m, el, 1.3); this.burst(m, el); } this.explode(here, el, 5.5); this.wave(here, 1.8); this.mark(here, 'starcrack', 'fire', 5.8, 3.8, { spin: 0, hold: 0.65, paint: true, core: 0x3a1c10, mid: 0x26120a, deep: 0x140805, boost: 1 }); this.mark(here, 'starcrack', 'fire', 5.5, 3.4, { spin: 0, hold: 0.6, paint: true, core: 0xffc04a, mid: 0xff6a1a, deep: 0xa8220a, boost: 1.12 }); for (let w = 1; w < 3; w++) this.later(w * 0.16, () => this.shock(here, el, 5.5 * (0.5 + w * 0.25), 0.6)); this.pillar(here, el, 2.0, 11, 1.2); this.later(0.1, () => this.pillar(here, el, 1.0, 14, 0.9)); sfx('boom'); });
        // (30/11) with "Giảm chớp và rung" on, only every other one of the six small blasts is DRAWN (three bursts in a second, not six); all six still hit
        for (let k = 0; k < 6; k++) this.later(0.95 + k * 0.18, () => { const at = here.clone().add(new THREE.Vector3(rnd(-3.6, 3.6), 0, rnd(-3.6, 3.6))); for (const m of near(at, 2.1)) hit(m, { k: 0.3, burn: 2 }); if (!this.gate.calm || k % 2 === 0) this.explode(at, el, 2.4); });
        break;
      }
      case 'absolute_zero': {      // (30/11) after the reference sheet: a big snowflake circle, frost racing out, every monster in a clear ice block (the block itself is drawn by status()), no white dome
        this.mark(here, 'frost', 'ice', 5.5, 2.4, { spin: 0.15, hold: 0.7 }); this.shock(here, el, 6.1, 0.7);
        for (let k = 0; k < 40; k++) { const a = rnd(0, 6.28), r0 = rnd(3.6, 6.1); this.parts.one({ x: here.x + Math.cos(a) * r0, y: here.y + rnd(0.3, 2.5), z: here.z + Math.sin(a) * r0, vx: -Math.cos(a) * r0 * 2, vz: -Math.sin(a) * r0 * 2, life: 0.45, size: rnd(0.2, 0.4), size1: 0.05, color: C.core, color1: C.mid, glow: true, cell: k % 2 ? 0 : 3 }); }
        this.later(0.45, () => { for (const m of near(here, 5.5)) { hit(m, { stun: 2.5, slow: 4, mark: true }); this.impact(m, el, 1.2); this.mark(m, 'frost', 'ice', 1.6, 2.6, { spin: 0.3 }); for (let q = 0; q < 3; q++) { const a = rnd(0, 6.28); this.spike(m.x + Math.cos(a) * 1.1, m.z + Math.sin(a) * 1.1, rnd(0.45, 0.75)); } }
          this.shock(here, el, 5.8, 0.9); this.flash(new THREE.Vector3(here.x, here.y + 1.2, here.z), el, 1.2); this.shake(0.4); this.wave(here, 1.5); for (let q = 0; q < 10; q++) { const a = rnd(0, 6.28), d = rnd(1.3, 4.9); this.sprite('snow', new THREE.Vector3(here.x + Math.cos(a) * d, here.y + rnd(0.8, 2.6), here.z + Math.sin(a) * d), rnd(0.5, 0.9), rnd(0.9, 1.5), { rise: -0.4, turn: 2, rot: 0.01 }); } sfx('boom'); });
        break;
      }
      case 'storm_eye': {
        const pull = (at) => { for (const m of near(at, 5)) { const d = Math.hypot(m.x - at.x, m.z - at.z); if (!m.boss && d > 0.8) { const nx = m.x + (at.x - m.x) / d * 0.7, nz = m.z + (at.z - m.z) / d * 0.7; if (L.walkable(nx, nz, 0.45)) { m.x = nx; m.z = nz; } } hit(m, { k: 0.22 }); } };
        const still = new THREE.Vector3(0, 0, 0), a = here.clone().add(new THREE.Vector3(-2.8, 0, -0.8)), b = here.clone().add(new THREE.Vector3(2.8, 0, 0.8));
        this.runes(here, el, 5, 4, true); this.mark(here, 'swirl', 'wind', 5, 4, { spin: -1.7, hold: 0.85 }); this.twister(a, still, () => pull(here), 0.9); this.twister(b, still, () => {}, 0.9); this.puffs(here, 5.7, 4, 'cloud_wind'); this.shock(here, el, 5, 0.6); this.wave(here, 1.3); for (let w = 0; w < 3; w++) this.later(w * 1.25, () => this.cyclone(here, 4.4, 1.35)); this.shake(0.3);
        break;
      }
      case 'judgement': {
        this.cloud(here, 8.5, 3.3); this.runes(here, el, 6, 3.5, true);      // (12/12) the whole judgement in 3.3 s (it took 4.4 s): the same fourteen bolts, closer together
        this.later(3.2, () => { this.pillar(player.pos, el, 2.0, 16, 1.1); this.shock(player.pos, el, 7.3, 0.8); this.flash(new THREE.Vector3(player.pos.x, player.pos.y + 1.5, player.pos.z), el, 2.4); this.shake(0.7); this.wave(player.pos, 2.0); });
        this.sky(here, 5.5, 3.5); this.puffs(here, 8, 3.5, 'cloud'); rain(14, 0.25, 0.21, 8.5, { k: 0.45, stun: 0.5 });
        break;
      }
    }
    if (look) this.dress(id, look, { here, yaw, fwd, tgt, el });
    this.rich = false; this.scope = null; this.api.onChange(); return '';
  }
  /** (29/12) What a key spell adds to its picture from rank 5, and the sparks of rank 10. Nothing here hits anything or reaches further
   *  than the spell itself. On the low graphics level only the sparks are drawn. */
  dress(id, look, c) {
    const { here, yaw, fwd, tgt, el } = c;
    if (look === 2) this.gilt(here, fwd, el, SK.NODES[id].type === 'melee' ? 2.4 : 1.2);
    if (this.api.low && this.api.low()) return;
    const side = new THREE.Vector3(fwd.z, 0, -fwd.x), twin = (k, o) => this.later(0.12, () => this.missile(here.clone().addScaledVector(side, k), side.clone().multiplyScalar(k > 0 ? 0.55 : -0.55).add(fwd), tgt, el, { ...o, twin: true, onHit: (at) => this.glint(at, el, 8) }));      // a moment later and from the side: two things are seen, not one
    if (id === 'fireball') twin(1.5, { speed: 12, size: 0.4 });
    else if (id === 'ice_spear') { twin(1.4, { speed: 16, size: 0.23, spear: true }); twin(-1.4, { speed: 16, size: 0.23, spear: true }); }
    else if (id === 'wind_blade') twin(-1.5, { speed: 19, size: 0.3, blade: true });
    else if (id === 'thunder_fist' || id === 'lightning') this.forks(id, c);      // the game's own lightning lines in both pictures: no flash of light, so "Giảm chớp và rung" keeps them
    else if (this.hidden()) this.emit('twin');      // the library's picture (vfxlib.js RECIPES .twin)
    else if (id === 'flame_slash') this.later(0.14, () => this.slash(here, yaw, el, 2.2, { tilt: 0.55, life: 0.3, h: 1.3 }));
    else if (id === 'frost_strike') for (const k of [-1.1, 1.1]) this.spike(here.x + Math.sin(yaw + k) * 2.2, here.z + Math.cos(yaw + k) * 2.2, 0.5);
    else if (id === 'whirlwind') this.later(0.18, () => this.cyclone(here, 2.1, 0.55));
  }
  /** Rank 5 of the two thunder keys: forks of electricity over the ground (to two points in front, or from the monster to a spot beside it). */
  forks(id, { here, yaw, fwd, tgt }) {
    if (id === 'lightning' && !tgt) return;
    const from = id === 'lightning' ? new THREE.Vector3(tgt.x, 0, tgt.z) : here.clone(), to = id === 'lightning'
      ? [new THREE.Vector3(tgt.x, 0, tgt.z).add(new THREE.Vector3(fwd.z * 2 + fwd.x * 1.4, 0, -fwd.x * 2 + fwd.z * 1.4))]
      : [-0.9, 0.9].map((k) => new THREE.Vector3(here.x + Math.sin(yaw + k) * 2.4, 0, here.z + Math.cos(yaw + k) * 2.4));
    const draw = () => { const own = this.scope; this.scope = null; for (const p of to) { this.bolt(from, p, { chain: true }); this.sparks(new THREE.Vector3(p.x, this.y(p.x, p.z) + 0.4, p.z), 1, 6); } this.scope = own; };
    this.later(0.14, draw);
  }
  /** The bright sparks of a spell at its last rank: gold, violet for thunder (which is already yellow). */
  glint(at, el, n) { const c = el === 'thunder' ? [0xb060ff, 0x5a1ed0] : [0xffc400, 0xff7a00]; this.parts.burst(at.x, at.y, at.z, n, { speed: 3.5, life: 0.6, size: 0.46, size1: 0.08, color: c[0], color1: c[1], glow: false, cell: 1, grav: 4, alpha: 1 }); }      // painted, not added light: added light on grass turns gold into white
  gilt(here, fwd, el, far) { for (let k = 0; k < 3; k++) this.later(k * 0.09, () => this.glint(new THREE.Vector3(here.x + fwd.x * far * (0.4 + k * 0.45), here.y + 1.1, here.z + fwd.z * far * (0.4 + k * 0.45)), el, 12)); }
  // ---------------------------------------------------------------- building blocks (each effect: update(f) -> false when done)
  add(o, update) { if (o) this.root.add(o); this.fx.push({ o, update, t: 0, dt: 0, scope: this.scope }); }
  later(sec, fn) { this.add(null, (f) => (f.t >= sec ? (fn(), false) : true)); }
  y(x, z) { return L.REGIONS[L.NAME].camFloor(x, z); }      // the ground, or the top of the lighthouse rock: a mark drawn at the hill under it could not be seen
  /** Plays an object built from the vfx materials for `life` seconds: their clocks run, step(k, f) shapes it (k = 0..1 of the life). */
  play(o, mats, life, step) {
    o.traverse((c) => { if (c.isMesh) { c.frustumCulled = false; if (!c.renderOrder) c.renderOrder = 9; } });
    this.add(o, (f) => { for (const m of mats) if (m.uniforms && m.uniforms.uTime) m.uniforms.uTime.value = f.t; if (step) step(Math.min(1, f.t / life), f); this.lay(o); return f.t / life < 1; });      // a step may end its effect at once by setting f.t past the life
    this.lay(o);
    return o;
  }
  /** (12/12, the parent: "chiêu bị nền che mất nên không nhìn hết") Every flat mark on the ground (magic circles, shock rings, scorch,
   *  the frost sign: vfx.js groundGeo) was one flat quad, and the ground is never flat: the hill cut half of a big circle off. Now the
   *  quad is a grid and each corner of the grid sits on the ground under it (the water's surface over water, the deck on a bridge), at
   *  the height over the ground the effect asked for. Done again only when the mark has moved or grown. */
  lay(o) {
    o.updateWorldMatrix(true, true);
    o.traverse((c) => {
      const g = c.geometry; if (!c.isMesh || !g || !g.userData.drape) return;
      const e = c.matrixWorld.elements, key = `${e[12].toFixed(1)},${e[14].toFixed(1)},${e[0].toFixed(2)},${e[2].toFixed(2)}`; if (c.userData.laid === key) return; c.userData.laid = key;
      const p = g.attributes.position, flat = g.userData.flat || (g.userData.flat = Float32Array.from(p.array)), sy = Math.hypot(e[4], e[5], e[6]) || 1, top = (x, z) => Math.max(L.walkHeight(x, z), L.inWater(x, z) ? L.waterSurface(x, z) : -1e9), h0 = top(e[12], e[14]);
      for (let i = 0; i < p.count; i++) { const lx = flat[i * 3], lz = flat[i * 3 + 2], wx = e[0] * lx + e[8] * lz + e[12], wz = e[2] * lx + e[10] * lz + e[14]; p.array[i * 3 + 1] = (top(wx, wz) - h0) / sy; }
      p.needsUpdate = true;
    });
  }
  /** A burst of light where something big happens: a white-hot dot, a four-point star, and the scene lit for a moment. */
  flash(at, el, power = 1) {
    // (30/11, review bug 2) every flash goes through the gate (core/calm.js): never more than 3 a second, 2 with "Giảm chớp và rung" on
    const C = PAL[el]; power = this.gate.take(performance.now() / 1000, Math.min(1.5, power)); if (!(power > 0)) return;
    this.parts.one({ x: at.x, y: at.y, z: at.z, life: 0.16, size: 2.6 * power, size1: 4.2 * power, color: C.core, color1: C.mid, glow: true, cell: 0, alpha: 0.9, fadeIn: 0.01 });
    this.parts.one({ x: at.x, y: at.y, z: at.z, life: 0.22, size: 3.4 * power, size1: 5.5 * power, color: 0xffffff, color1: C.core, glow: true, cell: 1, alpha: 0.9, fadeIn: 0.01, rot: rnd(0, 1.5) });
    if (this.api.flash) this.api.flash(at, C.mid, power);
  }
  /** (14/12, lượt 118, V2) a shock wave on the screen (render/post.js wave); half as strong with "Giảm chớp và rung" on. */
  wave(at, power) { if (this.api.wave) this.api.wave(new THREE.Vector3(at.x, this.y(at.x, at.z) + 1, at.z), this.gate.calm ? power * 0.5 : power); }
  shake(a) { if (this.api.shake) this.api.shake(this.gate.shake(a)); }
  /** Melee: the hero dashes up to the target (stops at `stop` metres from it), leaving a streak of the element. */
  lunge(m, stop, el = 'fire') {
    const pl = this.api.player, dx = m.x - pl.pos.x, dz = m.z - pl.pos.z, d = Math.hypot(dx, dz); if (d <= stop + 0.3) return;
    let x = pl.pos.x, z = pl.pos.z; const ux = dx / d, uz = dz / d, x0 = x, z0 = z;
    for (let s = 0; s < d - stop; s += 0.25) { const nx = x + ux * 0.25, nz = z + uz * 0.25; if (!L.canStep(x, z, nx, nz)) break; x = nx; z = nz; }
    const C = PAL[el]; for (let k = 0; k < 8; k++) { const t = k / 8; this.parts.one({ x: x0 + (x - x0) * t, y: pl.pos.y + 0.6, z: z0 + (z - z0) * t, life: 0.3, size: 0.8, size1: 0.15, color: C.mid, color1: C.deep, alpha: 0.45, cell: 2 }); }
    const yaw = pl.yaw; pl.place(x, z); pl.yaw = yaw;
  }
  // ---------------------------------------------------------------- (30/11, turn 84) toon pieces after the owner's reference sheets (docs/ref/chieu_*.webp)
  /** A flat picture that always faces the camera (game/vfx.js toonTex): pops up, may rise, flicker or follow a monster, then fades. */
  sprite(kind, at, size, life, o = {}) {
    if (!o.follow && !kind.startsWith('burst') && this.hidden()) return null;
    const fl = kind === 'flame', pick = fl ? ['flame', 'flame1', 'flame2', 'flame3'][Math.random() * 4 | 0] : kind;      // (04/12, step 6.1) a flame is one of four shapes, half of them mirrored
    const mat = new THREE.MeshBasicMaterial({ map: V.toonTex(pick), transparent: true, depthWrite: false, toneMapped: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending }), geo = new THREE.PlaneGeometry(1, 1); if (o.base) geo.translate(0, 0.5, 0); if (fl && Math.random() < 0.5) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
    const m = new THREE.Mesh(geo, mat), who = o.follow || null, p = at.clone(); m.position.copy(p); m.renderOrder = o.order || 11; m.frustumCulled = false;
    this.add(m, (f) => { const k = f.t / life, cam = this.api.camera; if (k >= 1 || (who && (who.dead || !who.g.visible))) return false;
      if (who) m.position.set(who.x, this.y(who.x, who.z) + (o.dy || 0), who.z); else if (o.rise) m.position.y = p.y + o.rise * f.t;
      if (cam) m.quaternion.copy(cam.quaternion); if (o.rot) m.rotateZ(o.rot + (o.turn || 0) * f.t);
      const pop = V.overshoot(Math.min(1, f.t * (o.snap || 9))), grow = 1 + (o.grow || 0) * k, fl = o.flick ? 1 + 0.13 * Math.sin(f.t * 23 + p.x * 3) : 1, fw = o.flick ? 1 + 0.07 * Math.sin(f.t * 17 + p.z) : 1;
      m.scale.set(size * pop * grow * fw, size * pop * grow * fl, 1); mat.opacity = (o.alpha ?? 1) * Math.min(1, (1 - k) / (o.fade ?? 0.3)); return true; });
    return m;
  }
  /** A drawn mark on the ground (vfx.js markTex): under a point, or under a monster (it follows it and goes when the monster does). */
  mark(at, kind, el, r, life, o = {}) {
    const C = PAL[el], ice = el === 'ice', who = at && at.def ? at : null, hold = o.hold ?? 0.75, mat = V.groundMat({ core: o.core ?? 0xffffff, mid: o.mid ?? (ice ? 0x7fd0ff : C.core), deep: o.deep ?? (ice ? 0x2a7fe0 : C.mid) }, { kind: 'map', map: V.markTex(kind), spin: o.spin ?? 0.5, soft: 0.25, add: !ice && !o.paint, boost: o.boost ?? (ice ? 1.12 : 1.4) });      // ice marks are painted, not added: added light on bright grass turns white and the blue is lost
    const m = new THREE.Mesh(V.groundGeo(r), mat), put = () => { const x = who ? who.x : at.x, z = who ? who.z : at.z; m.position.set(x, this.y(x, z) + 0.09, z); }; put(); m.renderOrder = 8;
    return this.play(m, [mat], life, (k, f) => { if (who) { if (who.dead || !who.g.visible) { f.t = 1e9; return; } put(); } mat.uniforms.uReveal.value = Math.min(1, f.t * 6); mat.uniforms.uErode.value = Math.max(0, (k - hold) / (1 - hold)) * 1.5; m.scale.setScalar(0.7 + 0.3 * V.overshoot(Math.min(1, f.t * 5))); });
  }
  /** The spiky star where a monster is hit. */
  burst(m, el, k = 1) { const b = this.bulk(m); this.sprite('burst_' + el, new THREE.Vector3(m.x, this.y(m.x, m.z) + b.h * 0.55, m.z), (1.6 + b.r * 1.6) * k, 0.28, { grow: 0.35, rot: rnd(0.01, 6), snap: 16, add: el === 'thunder' }); }
  /** A small flame sitting on a burning monster for as long as it burns. */
  flameOn(m, sec) { const now = performance.now(); if ((m.fxFlame || 0) > now) return; m.fxFlame = now + sec * 1000; const b = this.bulk(m); this.sprite('flame', new THREE.Vector3(m.x, 0, m.z), 0.7 + b.r * 0.9, sec, { follow: m, dy: b.h * 0.8, base: true, flick: true, fade: 0.15 }); }
  /** Storm clouds hanging in a ring over a place. */
  puffs(at, r, life, kind) { if (this.hidden()) return; const y = this.y(at.x, at.z) + 9; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.4; this.sprite(kind, new THREE.Vector3(at.x + Math.cos(a) * r * 0.6, y + rnd(-0.6, 0.8), at.z + Math.sin(a) * r * 0.6), rnd(5.5, 7.5), life, { snap: 3, fade: 0.25, alpha: 0.92, order: 10 }); } }
  /** The golden circle that opens in the sky over a judgement. */
  sky(at, r, life) {
    if (this.hidden()) return; 
    const mat = V.groundMat({ core: 0xffffff, mid: 0xfff0b0, deep: 0xffc23a }, { kind: 'map', map: V.circleTex('thunder'), spin: 0.3, soft: 0.25, add: true, boost: 1.6 }), m = new THREE.Mesh(V.groundGeo(r), mat), pl = this.api.player; m.geometry.userData.drape = false;      // in the sky: it stays flat
    this.play(m, [mat], life, (k, f) => { m.position.set(pl.pos.x, pl.pos.y + 8.6, pl.pos.z); mat.uniforms.uReveal.value = Math.min(1, f.t * 1.6); mat.uniforms.uErode.value = Math.max(0, (k - 0.85) / 0.15) * 1.5; });
  }
  /** The magic circle of the element under the caster: drawn round in a blink, turning, then eaten away. */
  runes(at, el, r, life = 0.95, slow = false) {
    const C = PAL[el], y = this.y(at.x, at.z) + 0.07;
    const glow = V.groundMat(C, { kind: 'disc', radius: 0.95, alpha: 0.12, spin: -0.12, tile: [2, 1.5], soft: 0.3, add: true, boost: 1 }), ring = V.groundMat({ core: 0xffffff, mid: C.core, deep: C.mid }, { kind: 'map', map: V.circleTex(el), spin: slow ? 0.35 : 0.9, soft: 0.25, add: true, boost: r > 5 ? 1.15 : 1.5 }), ga = 0.12 * Math.min(1, 2.5 / r);
    const g = new THREE.Group(), a = new THREE.Mesh(V.groundGeo(r * 1.12), glow), b = new THREE.Mesh(V.groundGeo(r), ring); b.position.y = 0.02; g.add(a, b); g.position.set(at.x, y, at.z);
    this.play(g, [glow, ring], life, (k, f) => { const end = Math.max(0, (k - 0.6) / 0.4); ring.uniforms.uReveal.value = Math.min(1, f.t * (slow ? 3.2 : 8)); ring.uniforms.uErode.value = end * 1.5; glow.uniforms.uErode.value = 0.05 + end * 1.3; glow.uniforms.uAlpha.value = ga * Math.min(1, k * 6); g.scale.setScalar(0.6 + 0.4 * V.overshoot(k * 3.2)); });
    for (let i = 0; i < 16; i++) { const an = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * r * 0.9; this.parts.one({ x: at.x + Math.cos(an) * rr, y: y + 0.05, z: at.z + Math.sin(an) * rr, vy: rnd(1.4, 3.2), life: rnd(0.5, 0.9), size: rnd(0.14, 0.3), size1: 0.04, color: C.core, color1: C.mid, glow: true, cell: i % 3 ? 0 : 1, fadeIn: 0.1 }); }
    return g;
  }
  /** A crescent swept in front of the hero: a band of the element with a white-hot leading edge, eaten away from its tail. */
  slash(at, yaw, el, r, o = {}) {
    if (this.hidden()) return; 
    const C = PAL[el], S = SHAPE[el], life = o.life || 0.4, sweep = o.sweep || Math.PI * 1.2, a0 = Math.PI / 2 - sweep / 2;
    const body = V.bandMat(S, { tile: [2.2, 1], scroll: [-2.4, 0.2], edge: 0.74, sharp: 1.25, taper: [0.5, 0.05], soft: el === 'ice' ? 0.1 : 0.2, boost: 1.08 });
    const edge = V.bandMat({ core: 0xffffff, mid: C.core, deep: C.mid }, { tile: [3, 1], scroll: [-3.5, 0], edge: 0.6, sharp: 2.4, taper: [0.35, 0.04], soft: 0.12, add: true, boost: 1.25 });
    const pivot = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group(); pivot.position.set(at.x, at.y + (o.h ?? 0.95), at.z); pivot.rotation.y = yaw; tilt.rotation.z = o.tilt ?? 0.3; pivot.add(tilt); tilt.add(spin);
    spin.add(new THREE.Mesh(V.arcGeo(r * 0.42, r * 1.04, a0, sweep, 56, r * 0.06), body), new THREE.Mesh(V.arcGeo(r * 0.84, r * 1.02, a0, sweep, 56, r * 0.06), edge));
    this.play(pivot, [body, edge], life, (k) => { spin.rotation.y = 1.15 - 1.7 * V.easeOut(k * 2.4); const e = Math.max(0, (k - 0.22) / 0.78); body.uniforms.uErode.value = e * 1.5; edge.uniforms.uErode.value = Math.max(0, (k - 0.12) / 0.5) * 1.6; spin.scale.setScalar(0.82 + 0.3 * V.easeOut(k * 2)); });
    const y0 = at.y + 0.95;
    if (el === 'fire' && o.h === undefined) for (let i = 0; i < 6; i++) { const a = yaw + (i / 5 - 0.5) * sweep * 0.7, fx0 = at.x + Math.sin(a) * r * 0.95, fz0 = at.z + Math.cos(a) * r * 0.95; this.later(i * 0.025, () => this.sprite('flame', new THREE.Vector3(fx0, at.y + 0.3, fz0), rnd(0.9, 1.5), 0.42, { base: true, flick: true, grow: 0.3 })); }      // (30/11) flame tongues along the crescent
    for (let i = 0; i < 26; i++) {
      const a = yaw + (i / 25 - 0.5) * sweep * 0.8, rr = r * rnd(0.6, 1.0), x = at.x + Math.sin(a) * rr, z = at.z + Math.cos(a) * rr, out = rnd(1, 3.5);
      if (el === 'fire') this.parts.one({ x, y: y0, z, vx: Math.sin(a) * out, vy: rnd(1, 3.4), vz: Math.cos(a) * out, life: rnd(0.4, 0.75), size: rnd(0.45, 0.85), size1: 0.12, color: i % 2 ? C.mid : C.core, color1: C.deep, glow: i % 3 === 0, alpha: 0.9, cell: 2, drag: 2 });
      else if (el === 'ice') this.parts.one({ x, y: y0, z, vx: Math.sin(a) * out * 1.6, vy: rnd(0, 2.4), vz: Math.cos(a) * out * 1.6, life: rnd(0.5, 0.85), size: rnd(0.22, 0.42), color: C.core, color1: C.mid, cell: 3, grav: 7, spin: rnd(-9, 9) });
      else if (el === 'wind') this.parts.one({ x, y: y0, z, vx: Math.cos(a) * 4.5, vy: rnd(0, 1.6), vz: -Math.sin(a) * 4.5, life: rnd(0.4, 0.75), size: rnd(0.22, 0.4), color: C.mid, color1: C.deep, cell: 4, spin: rnd(-10, 10), drag: 1 });
      else this.parts.one({ x, y: y0, z, vx: Math.sin(a) * out * 2.2, vy: rnd(-1, 3), vz: Math.cos(a) * out * 2.2, life: rnd(0.15, 0.38), size: rnd(0.22, 0.45), color: C.core, color1: C.mid, glow: true, cell: 1 });
    }
  }
  /** (04/12, step 6.2) The hero's plain swing (J / F): a short crescent of the weapon's element (warm steel with none) and a few
   *  sparks along its edge. The same shape, small and steep (o: r, h, tilt, life, sweep, n), marks a monster's bite on the hero. */
  swipe(at, yaw, el, o = {}) {
    const S = SHAPE[el] || STEEL, life = o.life || 0.26, r = o.r || 2.2, sweep = o.sweep || Math.PI * 0.95, a0 = Math.PI / 2 - sweep / 2;
    const body = V.bandMat(S, { tile: [2, 1], scroll: [-3, 0.2], edge: 0.72, sharp: 1.4, taper: [0.45, 0.06], soft: 0.18, boost: 1.05 });
    const edge = V.bandMat({ core: 0xffffff, mid: S.core, deep: S.mid }, { tile: [3, 1], scroll: [-4, 0], edge: 0.6, sharp: 2.6, taper: [0.3, 0.04], soft: 0.1, add: true, boost: 1.2 });
    const pivot = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group(); pivot.position.set(at.x, at.y + (o.h ?? 0.95), at.z); pivot.rotation.y = yaw; tilt.rotation.z = o.tilt ?? 0.3; pivot.add(tilt); tilt.add(spin);
    spin.add(new THREE.Mesh(V.arcGeo(r * 0.5, r * 1.02, a0, sweep, 40, r * 0.05), body), new THREE.Mesh(V.arcGeo(r * 0.86, r * 1.0, a0, sweep, 40, r * 0.05), edge));
    this.play(pivot, [body, edge], life, (k) => { spin.rotation.y = 0.9 - 1.4 * V.easeOut(k * 2.2); body.uniforms.uErode.value = Math.max(0, (k - 0.3) / 0.7) * 1.5; edge.uniforms.uErode.value = Math.max(0, (k - 0.1) / 0.5) * 1.6; spin.scale.setScalar(0.85 + 0.2 * V.easeOut(k * 2)); });
    const n = o.n ?? 8, y0 = at.y + (o.h ?? 0.95);
    for (let i = 0; i < n; i++) { const a = yaw + (i / Math.max(1, n - 1) - 0.5) * sweep * 0.7, rr = r * rnd(0.8, 1.0); this.parts.one({ x: at.x + Math.sin(a) * rr, y: y0 + rnd(-0.15, 0.2), z: at.z + Math.cos(a) * rr, vx: Math.sin(a) * rnd(1, 2.5), vy: rnd(0.4, 2), vz: Math.cos(a) * rnd(1, 2.5), life: rnd(0.18, 0.34), size: rnd(0.14, 0.26), size1: 0.03, color: S.core, color1: S.mid, glow: true, cell: i % 2, grav: 4 }); }
  }
  /** (04/12, step 6.2) A monster's shot: a small orb of its element (a hot core in a crawling shell) with a ribbon behind it.
   *  Combat moves the returned group and its hits; it calls orbEnd when the shot hits the hero, runs out, or is cleared (quiet). */
  orb(el, at, big = false) {
    el = PAL[el] ? el : 'fire'; const C = PAL[el], S = SHAPE[el], s = big ? 0.3 : 0.22, g = new THREE.Group(); g.position.copy(at);
    const hot = V.orbMat({ core: 0xffffff, mid: C.core, deep: C.mid }, { rim: 0.8, fill: 0.95, tile: [2, 2], scroll: [0, 2.5], add: true, boost: 1.3 });
    const shell = V.orbMat(S, { rim: 1.6, fill: 0.4, bulge: s * 0.5, tile: [2, 2], scroll: [0.4, 2.2], alpha: 0.92 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(s * 1.2, 16, 12), shell); ball.scale.z = 1.3; g.add(new THREE.Mesh(new THREE.SphereGeometry(s * 0.65, 14, 10), hot), ball);
    const tailMat = V.bandMat(S, { tile: [1.6, 1], scroll: [2.8, 0], edge: 0.5, sharp: el === 'ice' ? 1.9 : 1.1, taper: [0.02, 0.8], soft: 0.22, boost: 1.05, heat: 0.85 }), tail = new V.Ribbon(tailMat, s * 2.2, 14);
    const st = { el, done: false, end: 0 }; g.userData.orb = st; let last = at.clone();
    this.play(g, [hot, shell], 99, (k, f) => {
      if (st.done) { f.t = 1e9; return; }
      const P = g.position, vx = (P.x - last.x) / Math.max(f.dt, 1e-3), vz = (P.z - last.z) / Math.max(f.dt, 1e-3); last.copy(P); if (vx || vz) g.rotation.y = Math.atan2(vx, vz);
      if (Math.random() < 0.6) this.parts.one({ x: P.x + rnd(-0.1, 0.1), y: P.y + rnd(-0.1, 0.1), z: P.z + rnd(-0.1, 0.1), vx: -vx * 0.15 + rnd(-0.6, 0.6), vy: rnd(-0.2, el === 'fire' ? 1.4 : 0.6), vz: -vz * 0.15 + rnd(-0.6, 0.6), life: rnd(0.25, 0.45), size: rnd(0.16, 0.3) * (big ? 1.3 : 1), size1: 0.04, color: C.core, color1: C.mid, glow: el !== 'wind', cell: el === 'fire' ? 2 : el === 'ice' ? 3 : el === 'wind' ? 4 : 1, alpha: 0.85 });
    });
    this.play(tail.mesh, [tailMat], 99, (k, f) => { if (!st.done) { tail.push(g.position, this.api.camera); return; } st.end += f.dt; tailMat.uniforms.uErode.value = st.end / 0.25 * 1.5; if (st.end > 0.25) f.t = 1e9; });
    this.parts.one({ x: at.x, y: at.y, z: at.z, life: 0.16, size: 0.6 * (big ? 1.4 : 1), size1: 1.1 * (big ? 1.4 : 1), color: C.core, color1: C.mid, glow: true, cell: 1, alpha: 0.7, fadeIn: 0.01 });      // the cast leaves the monster's hand
    return g;
  }
  orbEnd(g, hit, quiet = false) {
    const st = g.userData.orb; if (!st || st.done) return; st.done = true; if (quiet) return;
    const at = g.position.clone(), C = PAL[st.el];
    if (hit) this.pop(at, st.el, 0.45);
    else this.parts.burst(at.x, at.y, at.z, 6, { speed: 1.5, life: 0.35, size: 0.3, size1: 0.05, color: C.core, color1: C.mid, glow: true, cell: 0, alpha: 0.7 });      // ran out: it fizzles
  }
  /** A wave running out over the ground: a torn ring that grows fast and is eaten away. */
  shock(at, el, r, life = 0.45) {
    if (this.hidden()) return; 
    const C = SHAPE[el], mat = V.groundMat(C, { kind: 'ring', tile: [5, 1], scroll: [0.3, 0.6], soft: 0.22, boost: 1.1, heat: 0.9 }), m = new THREE.Mesh(V.groundGeo(r), mat); m.position.set(at.x, this.y(at.x, at.z) + 0.11, at.z);
    this.play(m, [mat], life, (k) => { const u = mat.uniforms; u.uRadius.value = 0.1 + 0.82 * V.easeOut(k * 1.3); u.uWidth.value = 0.24 - 0.12 * k; u.uErode.value = Math.max(0, (k - 0.3) / 0.7) * 1.5; });
  }
  /** An upright wall of the element round a point (a ring of flames, a spinning wall of wind or snow). */
  wall(at, el, r, h, life, o = {}) {
    if (this.hidden()) return; 
    const C = SHAPE[el], mat = V.bandMat(C, { tile: o.tile || [4, 1], scroll: o.scroll || [0.5, -1.6], edge: o.edge ?? 0.22, sharp: o.sharp ?? 0.9, taper: [0, 0], soft: 0.25, alpha: o.alpha ?? 0.9, boost: 1.05, heat: o.heat ?? 0.72 }), floor = o.base ?? 0.32;
    const m = new THREE.Mesh(V.wallGeo(r, r * (o.flare ?? 1.06), 1, 56, o.turns || 3), mat); m.position.set(at.x, this.y(at.x, at.z) + 0.05, at.z);
    this.play(m, [mat], life, (k, f) => { m.scale.y = h * (0.15 + 0.85 * V.easeOut(k * (o.rise ?? 2.5))); m.rotation.y += f.dt * (o.turn ?? 0.6); mat.uniforms.uErode.value = floor + Math.max(0, (k - (o.hold ?? 0.6)) / (1 - (o.hold ?? 0.6))) * (1.6 - floor); if (o.follow) m.position.set(o.follow.x, this.y(o.follow.x, o.follow.z) + 0.05, o.follow.z); });
    return m;
  }
  /** A pillar shooting up from the ground (the heart of an ultimate, a strike from the sky). */
  pillar(at, el, r, h, life) {
    if (this.hidden()) { this.emit('pillar', at, r, h); return; } 
    const C = SHAPE[el], y = this.y(at.x, at.z);
    const outer = V.bandMat(C, { tile: [6, 1], scroll: [0.25, -3.2], edge: 0.2, sharp: 0.8, taper: [0, 0], soft: 0.28, boost: 1.1, heat: 0.7 }), inner = V.bandMat({ core: el === 'fire' ? 0xffd27a : 0xffffff, mid: C.core, deep: C.mid }, { tile: [4, 1], scroll: [0, -5], edge: 0.15, sharp: 0.7, taper: [0, 0], soft: 0.3, add: true, boost: el === 'fire' ? 0.95 : 1.1, alpha: el === 'fire' ? 0.5 : 0.8 });      // (04/12) the fire core was a white glare a third of the screen wide
    const g = new THREE.Group(); g.add(new THREE.Mesh(V.wallGeo(r, r * 0.75, 1, 40, 2), outer), new THREE.Mesh(V.wallGeo(r * 0.45, r * 0.3, 1, 24, 1), inner)); g.position.set(at.x, y, at.z);
    this.play(g, [outer, inner], life, (k) => { g.scale.set(1 + 0.25 * k, h * V.easeOut(k * 4), 1 + 0.25 * k); const e = Math.max(0, (k - 0.35) / 0.65); outer.uniforms.uErode.value = 0.3 + e * 1.3; inner.uniforms.uErode.value = 0.25 + Math.max(0, (k - 0.2) / 0.6) * 1.4; });
  }
  /** A ball of the element blowing up: it grows fast, bulges with the noise and is eaten away from the inside. */
  dome(at, el, r, life = 0.5, o = {}) {
    const C = SHAPE[el], mat = V.orbMat(C, { heat: 0.9, tile: [3, 2], scroll: [0.2, 1.1], rim: o.rim ?? 1.5, bulge: o.bulge ?? 0.3, fill: o.fill ?? (r > 4 ? 0.28 : 0.6), soft: 0.2, boost: 1.1, side: THREE.DoubleSide }), m = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 18), mat); m.position.copy(at);
    this.play(m, [mat], life, (k) => { m.scale.setScalar(r * (0.25 + 0.75 * V.easeOut(k * 1.8))); mat.uniforms.uErode.value = (r > 4 ? 0.3 : 0.08) + Math.max(0, (k - 0.12) / 0.88) * 1.7; });
  }
  /** Where a monster gets hit: a flash and particles of the element. */
  impact(m, el, k = 1) { const y = this.y(m.x, m.z) + 0.6 * m.def.size * (m.def.fit || 1); this.pop(new THREE.Vector3(m.x, y, m.z), el, k); }
  pop(at, el, k = 1) {
    const C = PAL[el];
    this.parts.one({ x: at.x, y: at.y, z: at.z, life: 0.2, size: 1.5 * k, size1: 2.6 * k, color: C.core, color1: C.mid, glow: true, cell: 0, alpha: 0.9, fadeIn: 0.01 });
    this.parts.one({ x: at.x, y: at.y, z: at.z, life: 0.2, size: 2.2 * k, size1: 3.6 * k, color: 0xffffff, color1: C.core, glow: true, cell: 1, alpha: 0.85, fadeIn: 0.01, rot: rnd(0, 1.5) });
    this.dome(at, el, 0.75 * k, 0.26, { bulge: 0.18, fill: 0.5 });
    if (el === 'fire') { this.parts.burst(at.x, at.y, at.z, 14 * k | 0, { speed: 4, life: 0.5, size: 0.7, size1: 0.12, color: C.mid, color1: C.deep, alpha: 0.95, cell: 2, drag: 3, up: 1 }); this.parts.burst(at.x, at.y, at.z, 10 * k | 0, { speed: 7, life: 0.45, size: 0.2, size1: 0.04, color: C.core, color1: C.mid, glow: true, cell: 0, grav: 7 }); }
    else if (el === 'ice') { this.parts.burst(at.x, at.y, at.z, 14 * k | 0, { speed: 5.5, life: 0.6, size: 0.35, color: C.core, color1: C.mid, cell: 3, grav: 9, spin: 8 }); this.parts.burst(at.x, at.y, at.z, 6, { speed: 1.2, life: 0.8, size: 0.7, size1: 1.4, color: C.smoke, alpha: 0.4, cell: 2, drag: 2 }); }
    else if (el === 'wind') { this.parts.burst(at.x, at.y, at.z, 12 * k | 0, { speed: 5, life: 0.5, size: 0.3, color: C.mid, color1: C.deep, cell: 4, spin: 10, drag: 2, flat: true }); this.parts.burst(at.x, at.y, at.z, 8, { speed: 6, life: 0.3, size: 0.6, color: C.core, alpha: 0.7, cell: 6, drag: 2, flat: true }); }
    else this.sparks(at, k, 20);
  }
  sparks(at, k, n) { const C = PAL.thunder; this.parts.burst(at.x, at.y, at.z, n * k | 0, { speed: 8, life: 0.32, size: 0.3, size1: 0.05, color: C.core, color1: C.mid, glow: true, cell: 1, grav: 6 }); }
  /** A bigger hit: a ball of the element, a wave over the ground, what the element leaves behind, light and a shake. */
  explode(at, el, r) {
    if (this.hidden()) { this.emit('explode', at, r); return; } 
    const gy = this.y(at.x, at.z), p = new THREE.Vector3(at.x, (at.y > 0.01 ? at.y : gy + 0.8), at.z), C = PAL[el], big = r >= 5;
    this.pop(p, el, Math.min(2.2, 1 + r * 0.25)); this.dome(new THREE.Vector3(at.x, gy + (big ? 0.3 : 0.7), at.z), el, r * (big ? 0.95 : 0.85), big ? 0.75 : 0.5, { bulge: 0.2 + r * 0.05 });
    if (r < 2 && this.api.sfx) this.api.sfx('pop_' + el);      // a missile landing; the big blasts have their own boom
    if (!big) { this.sprite(el === 'fire' ? 'boom' : 'burst_' + el, p, Math.min(5.5, r * 1.9), 0.34, { grow: 0.35, rot: el === 'fire' ? 0 : rnd(0, 6), snap: 14 }); if (el === 'fire') { this.mark(at, 'target', 'fire', r * 1.05, 1.1, { spin: 0.4, hold: 0.5, mid: 0xffb03a, deep: 0xff5a1a }); for (let q = 0; q < 2; q++) { const fx0 = at.x + rnd(-r, r) * 0.35, fz0 = at.z + rnd(-r, r) * 0.35; this.sprite('flame', new THREE.Vector3(fx0, this.y(fx0, fz0), fz0), rnd(0.7, 1.1), rnd(1.2, 1.9), { base: true, flick: true }); } } }
    this.shock(at, el, r * 1.35, big ? 0.75 : 0.5); if (big) this.later(0.12, () => this.shock(at, el, r * 1.1, 0.6));
    this.flash(p, el, Math.min(2.4, 0.7 + r * 0.22)); this.shake(Math.min(0.9, 0.08 + r * 0.075));
    if (el === 'fire') { this.scorch(at, Math.min(3.2, r * 0.75)); for (let i = 0; i < 6 + r * 2; i++) this.parts.one({ x: at.x + rnd(-r, r) * 0.5, y: gy + 0.2, z: at.z + rnd(-r, r) * 0.5, vy: rnd(1, 3.2), life: rnd(0.7, 1.3), size: rnd(0.7, 1.2), size1: rnd(1.6, 2.4), color: C.mid, color1: C.smoke, alpha: 0.7, cell: 2, drag: 1, fadeIn: 0.1 }); }
    if (el === 'ice') for (let i = 0; i < Math.min(14, 4 + r * 1.5); i++) this.spike(at.x + rnd(-r, r) * 0.6, at.z + rnd(-r, r) * 0.6, rnd(0.7, 1.3));
    if (el === 'wind') for (let i = 0; i < 3; i++) this.wall(at, el, r * (0.35 + i * 0.2), 1.2 + i * 0.5, 0.5, { turn: 9 - i * 2, scroll: [2.5, -0.6], tile: [2, 1], edge: 0.5, sharp: 0.8, alpha: 0.7, hold: 0.3 });
    if (el === 'thunder') for (let i = 0; i < 4; i++) { const a = rnd(0, 6.28), e = new THREE.Vector3(at.x + Math.cos(a) * r * 1.1, gy + 0.15, at.z + Math.sin(a) * r * 1.1); this.bolt(new THREE.Vector3(at.x, gy + 0.2, at.z), e, { w: 0.45, life: 0.22, branches: 0, raw: true }); }
  }
  /** An ice crystal popping out of the ground (with a small one beside it), standing a moment, then sinking away. */
  spike(x, z, k = 1) {
    if (this.hidden()) { this.emit('spike', x, z, k); return; } 
    const C = PAL.ice, mat = V.crystalMat({ core: C.core, mid: C.mid, deep: C.deep }), g = new THREE.Group(), y = this.y(x, z), h = rnd(0.9, 1.5) * k;
    const a = new THREE.Mesh(V.crystalGeo(0.2 * k, h), mat); a.rotation.set(rnd(-0.3, 0.3), rnd(0, 6), rnd(-0.3, 0.3)); const b = new THREE.Mesh(V.crystalGeo(0.13 * k, h * 0.55), mat); b.position.set(rnd(-0.25, 0.25), 0, rnd(-0.25, 0.25)); b.rotation.set(rnd(-0.6, 0.6), rnd(0, 6), rnd(-0.6, 0.6)); g.add(a, b); g.position.set(x, y, z); a.renderOrder = b.renderOrder = 8;
    this.play(g, [], 1.4, (kk) => { const up = V.overshoot(kk * 7); g.scale.set(1, Math.max(0.01, up), 1); if (kk > 0.72) { const d = (kk - 0.72) / 0.28; g.position.y = y - d * h * 1.1; mat.uniforms.uAlpha.value = 0.95 * (1 - d); } });
    this.parts.burst(x, y + 0.2, z, 5, { speed: 2.5, life: 0.5, size: 0.22, color: C.core, color1: C.mid, cell: 3, grav: 6, spin: 8, up: 1.5 });
  }
  /** A single-target spell: a missile with a tail that steers after the monster `m` (straight on when there is none). */
  missile(from, dir, m, el, o) {
    const C = PAL[el], g = new THREE.Group(), pos = from.clone(); pos.y += 1.0; g.position.copy(pos); const mats = []; let core = null;
    const ghost = this.hidden(), hand = ghost ? this.emit('missile', g, o) : null;      // (06/12, lượt 109) the library draws it: an empty group that still flies and hits
    if (ghost) core = new THREE.Group();
    else if (o.spear) { const cm = V.crystalMat({ core: C.core, mid: C.mid, deep: C.deep }); core = new THREE.Mesh(V.crystalGeo(o.size * 0.5, o.size * 5.2), cm); core.geometry.rotateX(Math.PI / 2); core.geometry.translate(0, 0, -o.size * 2.2); const halo = V.orbMat(C, { rim: 1.2, fill: 0.15, alpha: 0.4, tile: [2, 2], add: true, boost: 1 }); mats.push(halo); const h = new THREE.Mesh(new THREE.SphereGeometry(o.size * 1.5, 16, 10), halo); h.scale.z = 2.4; g.add(h); }
    else if (o.blade) { const bm = V.bandMat(SHAPE[el], { tile: [2, 1], scroll: [-4, 0], edge: 0.7, sharp: 1.1, taper: [0.25, 0.25], soft: 0.15, boost: 1.15, heat: 0.95 }); mats.push(bm); core = new THREE.Group(); const a = new THREE.Mesh(V.arcGeo(o.size * 1.3, o.size * 3.4, 0.15, Math.PI - 0.3, 28), bm), b = a.clone(); b.rotation.z = Math.PI / 2; core.add(a, b); }
    else { const hot = V.orbMat({ core: 0xffffff, mid: C.core, deep: C.mid }, { rim: 0.8, fill: 0.95, tile: [2, 2], scroll: [0, 2.5], add: true, boost: 1.3 }), shell = V.orbMat(C, { rim: 1.6, fill: 0.45, bulge: o.size * 0.5, tile: [2, 2], scroll: [0.4, 2.2], alpha: 0.95 }); mats.push(hot, shell); core = new THREE.Mesh(new THREE.SphereGeometry(o.size * 0.7, 18, 12), hot); const s2 = new THREE.Mesh(new THREE.SphereGeometry(o.size * 1.25, 20, 14), shell); s2.scale.z = 1.35; g.add(s2); }
    g.add(core);
    const tailMat = V.bandMat(SHAPE[el], { tile: [1.6, 1], scroll: [2.8, 0], edge: 0.5, sharp: el === 'ice' ? 1.9 : 1.1, taper: [0.02, 0.8], soft: 0.22, boost: 1.1, heat: 0.9 }), tail = new V.Ribbon(tailMat, o.size * (o.spear ? 1.3 : o.blade ? 2.6 : 2.4), 20), state = { done: false, end: 0 };
    if (!ghost) this.play(tail.mesh, [tailMat], 99, (k, f) => { if (!state.done) { tail.push(g.position, this.api.camera); return; } state.end += f.dt; tailMat.uniforms.uErode.value = state.end / 0.28 * 1.5; if (state.end > 0.28) f.t = 1e9; });
    const v = dir.clone().normalize(), rich = this.rich; let life = 0; const spot = o.twin && m ? new THREE.Vector3(m.x, 0, m.z) : null, way = spot ? Math.hypot(spot.x - pos.x, spot.z - pos.z) : 8;      // a picture-only twin flies to where the monster stood
    const hitTest = (x) => Math.hypot(x.x - g.position.x, x.z - g.position.z) < 0.8 + x.def.size * 0.35, finish = (who) => { state.done = true; if (hand && hand.end) hand.end(g.position.clone()); o.onHit(g.position.clone(), who); return false; };
    this.play(g, mats, 99, (k, f) => {
      if (state.done) return; life += f.dt;
      const seek = spot || (m && !m.dead && m.g.visible ? m : null);
      if (seek) { const want = new THREE.Vector3(seek.x - g.position.x, 0, seek.z - g.position.z).normalize(); v.lerp(want, Math.min(1, f.dt * (o.twin ? 4 : 9))).normalize(); }
      g.position.addScaledVector(v, o.speed * f.dt); const gy = this.y(g.position.x, g.position.z) + 1.0; g.position.y += (gy - g.position.y) * Math.min(1, f.dt * 6);
      g.rotation.y = Math.atan2(v.x, v.z); if (o.blade) core.rotation.z += f.dt * 22; if (o.spear) core.rotation.z += f.dt * 9;
      const P = g.position;
      if (ghost) { /* no particles: the library's missile has its own */ } else if (el === 'fire') { for (let i = 0; i < 3; i++) this.parts.one({ x: P.x + rnd(-0.15, 0.15), y: P.y + rnd(-0.15, 0.15), z: P.z + rnd(-0.15, 0.15), vx: -v.x * 2 + rnd(-1, 1), vy: rnd(0.2, 1.6), vz: -v.z * 2 + rnd(-1, 1), life: rnd(0.3, 0.55), size: rnd(0.35, 0.7), size1: 0.08, color: C.mid, color1: C.deep, alpha: 0.9, cell: 2, drag: 2 }); if (Math.random() < 0.7) this.parts.one({ x: P.x, y: P.y, z: P.z, vx: rnd(-2, 2), vy: rnd(0, 2.5), vz: rnd(-2, 2), life: rnd(0.3, 0.6), size: 0.16, size1: 0.03, color: C.core, color1: C.mid, glow: true, cell: 0, grav: 4 }); }
      else if (el === 'ice') { for (let i = 0; i < 2; i++) this.parts.one({ x: P.x, y: P.y, z: P.z, vx: rnd(-1, 1), vy: rnd(-0.5, 1), vz: rnd(-1, 1), life: rnd(0.35, 0.6), size: rnd(0.14, 0.26), color: C.core, color1: C.mid, cell: 3, spin: rnd(-8, 8), grav: 3 }); if (Math.random() < 0.5) this.parts.one({ x: P.x, y: P.y, z: P.z, life: 0.5, size: 0.5, size1: 1.1, color: C.smoke, alpha: 0.3, cell: 2 }); }
      else if (el === 'wind') { for (let i = 0; i < 2; i++) this.parts.one({ x: P.x, y: P.y + rnd(-0.2, 0.2), z: P.z, vx: -v.x * 2 + rnd(-1, 1), vy: rnd(-0.3, 0.6), vz: -v.z * 2 + rnd(-1, 1), life: rnd(0.3, 0.5), size: rnd(0.2, 0.35), color: C.mid, color1: C.deep, cell: 4, spin: rnd(-10, 10) }); }
      if (rich && Math.random() < 0.7) this.glint(P, el, 1);
      if (o.twin) { if ((spot && Math.hypot(spot.x - P.x, spot.z - P.z) < 1.1) || life * o.speed > way + 0.6) { f.t = 1e9; finish(null); } return; }
      if (m && !m.dead && hitTest(m)) { f.t = 1e9; finish(m); return; }
      if (!m) for (const x of this.api.wild.targets(this.api.profile())) if (hitTest(x)) { f.t = 1e9; finish(x); return; }
      if (life * o.speed > 22 || !L.walkable(P.x, P.z, 0.1) && !L.inWater(P.x, P.z)) { f.t = 1e9; finish(null); }
    });
    if (!ghost) this.parts.one({ x: pos.x, y: pos.y, z: pos.z, life: 0.14, size: 0.7, size1: 1.2, color: C.core, color1: C.mid, glow: true, cell: 1, alpha: 0.6, fadeIn: 0.01 });
  }
  /** Lightning from A to B: a white core in a coloured glow that re-jags a few times while it lasts, with side forks. */
  bolt(a, b, o = {}) {
    if (this.hidden()) { this.emit('bolt', a, b, o); return; } 
    if (o === true) o = { chain: true };
    const C = PAL.thunder, cam = this.api.camera, w = o.w || 1, life = (o.life || 0.34) * 1.45;      // (29/11) "thunder comes and goes too fast": every bolt stays half as long again
    const A = o.raw ? a.clone() : new THREE.Vector3(a.x, o.chain ? this.y(a.x, a.z) + 1.0 : a.y + 1.5, a.z), B = o.raw ? b.clone() : new THREE.Vector3(b.x, this.y(b.x, b.z) + 0.8, b.z);
    const coreMat = V.bandMat({ core: 0xffffff, mid: 0xffffff, deep: C.core }, { tile: [1, 1], scroll: [0, 0], edge: 0.5, sharp: 2.6, taper: [0.02, 0.02], soft: 0.3, add: true, boost: 1.5 }), glowMat = V.bandMat({ core: C.core, mid: C.mid, deep: C.deep }, { tile: [2, 1], scroll: [5, 0], edge: 0.5, sharp: 1.5, taper: [0.03, 0.03], soft: 0.4, alpha: 0.5, add: true, boost: 1.0 });
    // (01/12, review bug 14) two meshes for the whole bolt (glow and core, forks included), refilled in place each time it re-jags
    const g = new THREE.Group(), forks = o.branches ?? 3, glow = new THREE.Mesh(new THREE.BufferGeometry(), glowMat), core = new THREE.Mesh(new THREE.BufferGeometry(), coreMat); let next = 0;
    for (const c of [glow, core]) { c.frustumCulled = false; c.renderOrder = 12; g.add(c); }
    const build = () => {
      const main = V.jagPoints(A, B, 0.55 * w + A.distanceTo(B) * 0.025), wide = [{ pts: main, width: 0.6 * w }], thin = [{ pts: main, width: 0.17 * w }];
      for (let k = 0; k < forks; k++) { const s = main[2 + Math.floor(Math.random() * (main.length - 4))], e = s.clone().add(new THREE.Vector3(rnd(-1.6, 1.6), rnd(-1.2, 0.4), rnd(-1.6, 1.6)).multiplyScalar(w)), pts = V.jagPoints(s, e, 0.3 * w, Math.random, 7); wide.push({ pts, width: 0.28 * w }); thin.push({ pts, width: 0.08 * w }); }
      glow.geometry = V.stripsGeo(wide, cam, glow.geometry); core.geometry = V.stripsGeo(thin, cam, core.geometry);
    };
    this.play(g, [coreMat, glowMat], life, (k, f) => { if (f.t >= next) { next = f.t + 0.055; build(); } const flick = this.gate.flick(Math.random()); coreMat.uniforms.uAlpha.value = (1 - k * k) * flick; glowMat.uniforms.uAlpha.value = 0.5 * (1 - k) * flick; });
    if (!o.raw) { this.sparks(B, 1.2 * w, 24); this.flash(B, 'thunder', 0.9 * w); }
  }
  jag(A, B, w, life) { this.bolt(A, B, { raw: true, w: w * 9, life, branches: 0 }); }
  /** A strike from the sky: a thick bolt, a pillar of light where it lands, a wave and a burn mark. */
  strike(at) {
    if (this.hidden()) { this.emit('strike', at); return; } 
    const gy = this.y(at.x, at.z), top = new THREE.Vector3(at.x + rnd(-1.5, 1.5), gy + 12, at.z + rnd(-1.5, 1.5)), B = new THREE.Vector3(at.x, gy + 0.15, at.z);
    this.bolt(top, B, { raw: true, w: 1.5, life: 0.36, branches: 4 }); this.pillar(at, 'thunder', 0.26, 6, 0.4); this.shock(at, 'thunder', 2.6, 0.4); this.scorch(at, 1.1, 2.4);
    this.sparks(B, 1.6, 26); this.flash(new THREE.Vector3(at.x, gy + 0.8, at.z), 'thunder', 1.3); this.shake(0.22);
  }
  /** A dark storm ceiling turning over the hero. */
  cloud(at, r, life) {
    if (this.hidden()) return; 
    const pl = this.api.player, C = { core: 0x9a8ae0, mid: 0x4a3c86, deep: 0x1a1430 }, mat = V.groundMat(C, { kind: 'disc', radius: 0.98, alpha: 0.9, spin: 0.22, tile: [2, 2], soft: 0.3 }), lit = V.groundMat(PAL.thunder, { kind: 'disc', radius: 0.9, alpha: 0.35, spin: -0.35, tile: [3, 2], soft: 0.2, add: true, boost: 1 });
    const g = new THREE.Group(), a = new THREE.Mesh(V.groundGeo(r * 1.25), mat), b = new THREE.Mesh(V.groundGeo(r * 1.1), lit); b.position.y = -0.2; g.add(a, b); a.geometry.userData.drape = b.geometry.userData.drape = false;      // clouds in the sky stay flat
    this.play(g, [mat, lit], life + 0.6, (k, f) => { const p = pl.pos; g.position.set(p.x, p.y + 10, p.z); const edge = Math.min(1, k * 6, (1 - k) * 5); mat.uniforms.uErode.value = 0.1 + (1 - edge) * 1.3; lit.uniforms.uErode.value = 0.75 + 0.2 * Math.sin(f.t * 23) + (1 - edge);
      for (let i = 0; i < 2; i++) { const an = Math.random() * 6.28, rr = Math.random() * r * 0.9; this.parts.one({ x: p.x + Math.cos(an) * rr, y: p.y + rnd(8.8, 9.8), z: p.z + Math.sin(an) * rr, vx: rnd(-0.3, 0.3), life: rnd(0.8, 1.3), size: rnd(3, 5), color: 0x2a2440, color1: 0x4a4070, alpha: 0.5, cell: 2, fadeIn: 0.3 }); } });
  }
  /** The circle that shows where something heavy will land: the element's magic circle, drawn slowly, with a wave closing in. */
  warn(at, el, r, life) {
    const circle = this.runes(at, el, r, life + 0.35, true);
    const C = PAL[el], mat = V.groundMat({ core: C.core, mid: C.deep, deep: C.deep }, { kind: 'ring', tile: [6, 1], scroll: [0.5, 0], soft: 0.2, width: 0.07, add: true, boost: 1.1 }), m = new THREE.Mesh(V.groundGeo(r), mat); m.position.set(at.x, this.y(at.x, at.z) + 0.1, at.z);
    this.play(m, [mat], life, (k) => { mat.uniforms.uRadius.value = 0.95 - 0.85 * k * k; mat.uniforms.uAlpha.value = Math.min(1, k * 5); });
    return [circle, m];
  }
  /** A burning rock that falls from the sky with a long tail of fire. */
  meteor(at, land) {
    const y = this.y(at.x, at.z), C = PAL.fire, g = new THREE.Group();
    if (this.hidden()) { const s = new THREE.Vector3(at.x - 6, y + 17, at.z - 3.5), e = new THREE.Vector3(at.x, y + 0.4, at.z); g.position.copy(s); const hand = this.emit('meteor', g, s, e);      // (06/12, lượt 109) an empty rock that falls on time; the library draws it
      this.play(g, [], 99, (k, f) => { const kk = Math.min(1, f.t / 0.4); g.position.lerpVectors(s, e, kk * kk); if (kk >= 1) { f.t = 1e9; if (hand && hand.end) hand.end(); land(); } }); return; }
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshStandardMaterial({ color: 0x3a1a0e, emissive: 0xff5a14, emissiveIntensity: 1.6, roughness: 0.85, flatShading: true }));
    const shell = V.orbMat(C, { rim: 1.3, fill: 0.5, bulge: 0.35, tile: [2, 2], scroll: [0.3, 2.6] }), s2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 14), shell); g.add(rock, s2);
    const s = new THREE.Vector3(at.x - 6, y + 17, at.z - 3.5), e = new THREE.Vector3(at.x, y + 0.4, at.z); g.position.copy(s);
    const tailMat = V.bandMat(C, { tile: [1.4, 1], scroll: [2.6, 0], edge: 0.5, sharp: 1.0, taper: [0.02, 0.85], soft: 0.25, boost: 1.12 }), tail = new V.Ribbon(tailMat, 2.3, 22), state = { done: false, end: 0 };
    this.play(tail.mesh, [tailMat], 99, (k, f) => { if (!state.done) { tail.push(g.position, this.api.camera); return; } state.end += f.dt; tailMat.uniforms.uErode.value = state.end / 0.4 * 1.5; if (state.end > 0.4) f.t = 1e9; });
    this.play(g, [shell], 99, (k, f) => { const kk = Math.min(1, f.t / 0.4); g.position.lerpVectors(s, e, kk * kk); rock.rotation.x += f.dt * 12; rock.rotation.z += f.dt * 9;
      const P = g.position; for (let i = 0; i < 3; i++) this.parts.one({ x: P.x + rnd(-0.3, 0.3), y: P.y + rnd(-0.3, 0.3), z: P.z + rnd(-0.3, 0.3), vy: rnd(0, 1), life: rnd(0.5, 0.9), size: rnd(0.8, 1.3), size1: rnd(1.6, 2.2), color: C.mid, color1: C.smoke, alpha: 0.75, cell: 2, drag: 1 });
      if (kk >= 1) { state.done = true; f.t = 1e9; land(); for (let i = 0; i < 7; i++) this.debris(e, 0x3a2418); } });
  }
  /** A stone thrown out of a crater: it flies, falls and is gone. */
  debris(at, hex) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(0.1, 0.24), 0), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.9, flatShading: true })), a = rnd(0, 6.28), sp = rnd(3, 7); let vx = Math.cos(a) * sp, vz = Math.sin(a) * sp, vy = rnd(5, 9); m.position.copy(at);
    this.play(m, [], 0.9, (k, f) => { vy -= 20 * f.dt; m.position.x += vx * f.dt; m.position.y = Math.max(this.y(m.position.x, m.position.z) + 0.05, m.position.y + vy * f.dt); m.position.z += vz * f.dt; m.rotation.x += f.dt * 9; m.rotation.y += f.dt * 7; m.scale.setScalar(1 - Math.max(0, k - 0.7) / 0.3); });
  }
  /** What a blast leaves on the ground: dark cracks that stay a while, glowing at first. */
  scorch(at, r = 1.6, life = 4.5) {
    if (this.hidden()) return; 
    const y = this.y(at.x, at.z) + 0.05, dark = V.groundMat({ core: 0x2a1a12, mid: 0x1a0e08, deep: 0x0c0604 }, { kind: 'map', map: V.crackTex(), soft: 0.25, alpha: 0.85, tile: [1.5, 1.5] }), hot = V.groundMat(PAL.fire, { kind: 'map', map: V.crackTex(), soft: 0.2, add: true, boost: 1.3, tile: [2, 2] });
    const g = new THREE.Group(), a = new THREE.Mesh(V.groundGeo(r * 1.2), dark), b = new THREE.Mesh(V.groundGeo(r), hot); b.position.y = 0.01; a.renderOrder = 7; b.renderOrder = 8; g.add(a, b); g.position.set(at.x, y, at.z); g.rotation.y = rnd(0, 6.28);
    this.play(g, [dark, hot], life, (k) => { dark.uniforms.uErode.value = Math.max(0, (k - 0.6) / 0.4) * 1.5; hot.uniforms.uErode.value = Math.min(1.5, k * 5); });
  }
  /** The blizzard (30/11, after the reference sheet): a snowflake circle on the ground, thin arcs of cold wind circling the hero and big snowflakes drifting round. No wall, no mist, no spikes. */
  blizzard(at, r, life, tick) {
    const pl = this.api.player, C = PAL.ice; let acc = 0, sn = 0;
    if (this.hidden()) { this.emit('blizzard', r, life); this.add(null, (f) => { acc += f.dt; if (acc >= 0.5) { acc = 0; tick(); } return f.t < life; }); return; }      // (06/12, lượt 109) same ticks, the library's picture
    const sign = V.groundMat({ core: 0xffffff, mid: 0x7fd0ff, deep: 0x2a7fe0 }, { kind: 'map', map: V.markTex('frost'), spin: 0.25, soft: 0.25, boost: 1.12 }), g = new THREE.Group(), b = new THREE.Mesh(V.groundGeo(r * 0.92), sign), arcs = []; g.add(b);
    for (let i = 0; i < 9; i++) { const rr = r * (0.3 + 0.62 * ((i * 5) % 9) / 8), wd = 0.1 + rr * 0.022, mat = V.toonMat({ core: 0xffffff, mid: 0x9fe2ff, deep: 0x2f8fe0 }), m = new THREE.Mesh(V.arcGeo(rr - wd, rr + wd, 0, 1.6 + (i % 3) * 0.55, 40), mat); m.position.y = 0.4 + (i % 4) * 0.5; m.rotation.y = i * 2.4; m.renderOrder = 10; g.add(m); arcs.push({ m, mat, w: 2.6 + (i % 3) * 0.8 }); }
    this.play(g, [sign], life, (k, f) => { const p = pl.pos; g.position.set(p.x, this.y(p.x, p.z) + 0.08, p.z); const edge = Math.max(0, Math.min(1, f.t * 3, (life - f.t) * 2)); sign.uniforms.uErode.value = (1 - edge) * 1.5; sign.uniforms.uReveal.value = Math.min(1, f.t * 3);
      for (const s of arcs) { s.m.rotation.y -= f.dt * s.w; s.mat.uniforms.uAlpha.value = edge * 0.92; }
      for (let i = 0; i < 5; i++) { const an = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * r * 0.85; this.parts.one({ x: p.x + Math.cos(an) * rr, y: p.y + rnd(2.4, 4), z: p.z + Math.sin(an) * rr, vx: Math.cos(an + 1.6) * 3, vy: -rnd(2.5, 4), vz: Math.sin(an + 1.6) * 3, life: rnd(0.8, 1.2), size: rnd(0.06, 0.13), color: C.core, color1: C.mid, cell: i % 3 ? 0 : 3, spin: rnd(-6, 6) }); }
      sn += f.dt; if (sn > 0.2 && edge > 0.5) { sn = 0; const an = Math.random() * 6.28, rr = rnd(1.2, r * 0.85); this.sprite('snow', new THREE.Vector3(p.x + Math.cos(an) * rr, p.y + rnd(0.6, 2.4), p.z + Math.sin(an) * rr), rnd(0.6, 1.05), rnd(0.8, 1.2), { rise: -0.5, rot: 0.01, turn: rnd(-2.5, 2.5) }); }
      acc += f.dt; if (acc >= 0.5) { acc = 0; tick(); } });
  }
  /** Whirlwind (30/11, after the reference sheet): clean crescents of wind spinning out round the hero, leaves and dust flung round. */
  cyclone(at, r, life) {
    if (this.hidden()) { this.emit('cyclone', at, r, life); return; } 
    const C = PAL.wind, S = SHAPE.wind, pl = this.api.player, g = new THREE.Group(), arcs = [];
    for (let i = 0; i < 7; i++) { const rr = r * (0.34 + 0.66 * i / 6), wd = 0.14 + rr * 0.075, mat = V.toonMat(LEAFY[i % 2], { add: i % 3 === 0 }), m = new THREE.Mesh(V.arcGeo(rr - wd, rr + wd, 0, 2.2 + (i % 3) * 0.6, 44), mat); m.position.y = 0.3 + (i % 3) * 0.45; m.rotation.y = i * 1.9; m.renderOrder = 10; g.add(m); arcs.push({ m, mat, w: 13 - i * 0.9 }); }
    g.position.set(at.x, this.y(at.x, at.z), at.z);
    this.play(g, [], life, (k, f) => { const grow = 0.45 + 0.6 * V.easeOut(k * 2.2), a = Math.min(1, k * 8) * (1 - Math.max(0, (k - 0.55) / 0.45)); g.scale.set(grow, 1, grow); for (const s of arcs) { s.m.rotation.y -= f.dt * s.w; s.mat.uniforms.uAlpha.value = a; } });
    for (let i = 0; i < 56; i++) { const a = i / 56 * 6.28; this.parts.one({ x: at.x, y: at.y + rnd(0.2, 1.9), z: at.z, life: life * rnd(0.7, 1.1), size: rnd(0.32, 0.55), color: LEAF[i % 3], color1: 0x2a8a3a, cell: 4, spin: 14, orbit: { x: pl.pos.x, z: pl.pos.z, a, w: 9, r: 0.8, grow: r * 1.6 } }); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; this.parts.one({ x: at.x, y: at.y + 0.15, z: at.z, life: life * 0.9, size: 1.0, size1: 2.2, color: 0xcdb48a, color1: 0xa8926a, alpha: 0.55, cell: 2, orbit: { x: pl.pos.x, z: pl.pos.z, a, w: 5, r: 0.6, grow: r * 2.2 } }); }
  }
  /** Tornado (30/11, after the reference sheet): four clean spiral bands winding up a funnel, with gaps between them, over a faint sleeve; it walks forward and pulls monsters in. */
  twister(from, dir, tick, size = 1) {
    const C = PAL.wind, at = from.clone(), life = 4; let acc = 0, rock = 0;
    if (this.hidden()) { const g = new THREE.Group(); g.position.set(at.x, this.y(at.x, at.z), at.z); this.emit('twister', g, size);      // (06/12, lượt 109) it walks and pulls the same; the library draws it
      this.play(g, [], life, (k, f) => { const nx = at.x + dir.x * 4.5 * f.dt, nz = at.z + dir.z * 4.5 * f.dt; if (L.walkable(nx, nz, 0.5)) { at.x = nx; at.z = nz; } g.position.set(at.x, this.y(at.x, at.z), at.z); acc += f.dt; if (acc >= 0.5) { acc = 0; tick(at); } }); return; }
    const g = new THREE.Group(), bands = [];
    // (04/12, step 6.1) nine thin bands of different sizes and greens, each shown as a piece that climbs the funnel (the four even bands looked like a candy spring)
    for (let i = 0; i < 9; i++) { const mat = V.toonMat(TWIST[i % 3]), m = new THREE.Mesh(V.helixGeo((0.3 + (i % 3) * 0.15) * size, (1.5 + ((i * 5) % 4) * 0.35) * size, (4.6 + (i % 4) * 0.5) * size, 1.6 + (i % 3) * 0.5, (0.36 + (i % 3) * 0.16) * size, 72), mat); m.rotation.y = i * 0.7; m.renderOrder = 10; g.add(m); bands.push({ m, mat, w: 6 + (i % 4) * 1.5, ph: i / 9, len: 0.5 + (i % 3) * 0.15 }); }
    const sm = V.bandMat(SHAPE.wind, { heat: 0.62, tile: [0.7, 6], scroll: [1.6, -0.9], edge: 0.5, sharp: 0.6, taper: [0, 0], soft: 0.22, alpha: 0.3, boost: 1.05 }), sleeve = new THREE.Mesh(V.wallGeo(0.3 * size, 1.8 * size, 6 * size, 44, 3), sm); g.add(sleeve);
    const dust = V.groundMat({ core: 0xf0e8c8, mid: 0xc8b890, deep: 0x8a7a58 }, { kind: 'disc', radius: 0.9, alpha: 0.3, spin: 1.4, tile: [3, 1], soft: 0.3 }), base = new THREE.Mesh(V.groundGeo(3.2 * size), dust); base.position.y = 0.08; g.add(base);
    this.play(g, [sm, dust], life, (k, f) => { const nx = at.x + dir.x * 4.5 * f.dt, nz = at.z + dir.z * 4.5 * f.dt; if (L.walkable(nx, nz, 0.5)) { at.x = nx; at.z = nz; } const y = this.y(at.x, at.z);
      g.position.set(at.x, y, at.z); g.rotation.x = Math.sin(f.t * 2.3) * 0.07; g.rotation.z = Math.cos(f.t * 1.7) * 0.07; const grow = Math.max(0.01, V.easeOut(k * 6)), end = Math.max(0, (k - 0.85) / 0.15);
      for (const b of bands) { b.m.rotation.y -= f.dt * b.w; b.m.scale.set(grow, grow, grow); b.mat.uniforms.uAlpha.value = (1 - end) * 0.95; const tl = ((b.ph + f.t * 0.55) % 1) * (1 + b.len) - b.len; b.mat.uniforms.uTail.value = tl; b.mat.uniforms.uHead.value = tl + b.len; } sleeve.rotation.y += f.dt * 9; sleeve.scale.set(grow, grow, grow); sm.uniforms.uErode.value = 0.5 + end * 1.3; dust.uniforms.uErode.value = 0.1 + end * 1.4;
      if (end < 0.5) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, rr = rnd(0.8, 2) * size; this.parts.one({ x: at.x + Math.cos(a) * rr, y: y + 0.2, z: at.z + Math.sin(a) * rr, vx: Math.cos(a + 1.4) * 2.5 + dir.x * 4.5, vy: rnd(0.3, 1), vz: Math.sin(a + 1.4) * 2.5 + dir.z * 4.5, life: rnd(0.35, 0.55), size: rnd(0.7, 1) * size, size1: rnd(1.5, 2.1) * size, color: 0xd6cbb0, color1: 0xb0a48a, alpha: 0.6, cell: 2, drag: 1.5, fadeIn: 0.15 }); }      // dust rolling round the foot
      rock += f.dt; if (rock > 0.35 && end < 0.3) { rock = 0; this.debris(new THREE.Vector3(at.x + rnd(-0.8, 0.8), y + 0.3, at.z + rnd(-0.8, 0.8)), 0x8a7d6a); }      // and a stone flung out now and then
      for (let i = 0; i < 7; i++) { const h = Math.random() * 5 * size, a = Math.random() * 6.28; this.parts.one({ x: at.x, y: y + h, z: at.z, vy: 1.5, life: rnd(0.5, 0.9), size: rnd(0.2, 0.4), color: LEAF[i % 3], color1: 0x2a8a3a, cell: 4, spin: 15, orbit: { x: at.x, z: at.z, a, w: 7, r: (0.5 + h * 0.4) * size, grow: 0.5 } }); }
      acc += f.dt; if (acc >= 0.5) { acc = 0; tick(at); } });
  }
  update(dt) {
    dt *= this.slow || 1;
    for (const k in this.cool) this.cool[k] = Math.max(0, this.cool[k] - dt);
    const cam = this.api.camera; if (cam) this.parts.setCamera(cam, (this.api.canvas && this.api.canvas.height) || innerHeight);
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i]; f.t += dt; f.dt = dt; let keep = false;
      this.scope = f.scope; try { keep = f.update(f); } catch (e) { console.warn('spell effect', e); }
      if (!keep) { if (f.o) this.free(f.o); this.fx.splice(i, 1); }
    }
    this.scope = null; this.lib.update(dt); this.status(dt); this.parts.update(dt);
  }
  // ---------------------------------------------------------------- what a monster suffers after the hit (29/11, turn 78; pictures only)
  /** How big a monster is on screen: its height and a radius round its feet (from its health bar, which sits just over its head). */
  bulk(m) { const h = Math.max(0.7, (m.bar ? m.bar.position.y - 0.25 : 1.2) * m.def.size); return { h, r: Math.max(0.38, Math.min(h * 0.42, 1.6)) }; }
  /** Every frame: ice on the chilled and the frozen, embers and smoke on the burning, sparks on the shocked. */
  status(dt) {
    const wild = this.api.wild; if (!wild) return;
    this.stT = (this.stT || 0) + dt; const tick = this.stT >= 0.09; if (tick) this.stT = 0; this.stN = (this.stN || 0) + (tick ? 1 : 0);
    for (const m of wild.mobs) {
      const live = wild.root.visible && !m.dead && m.g.visible, lvl = !live ? 0 : m.stun > 0 && m.stunEl === 'ice' ? 2 : m.slow > 0 ? 1 : 0;
      if (lvl || m.iceFx) this.ice(m, lvl, dt, live);
      if (!live || !tick || !(m.burn || (m.stun > 0 && m.stunEl === 'thunder'))) continue;
      const { h, r } = this.bulk(m), gy = m.g.position.y, a = Math.random() * 6.28, rr = r * rnd(0.3, 0.9), x = m.g.position.x + Math.cos(a) * rr, z = m.g.position.z + Math.sin(a) * rr;
      if (m.burn) {      // smouldering: small flames licking up the body, embers drifting off, a thread of dark smoke over the head
        const C = PAL.fire;
        for (let i = 0; i < 2; i++) this.parts.one({ x: x + rnd(-0.1, 0.1), y: gy + rnd(0.15, 0.8) * h, z: z + rnd(-0.1, 0.1), vy: rnd(0.9, 1.8), life: rnd(0.35, 0.6), size: rnd(0.4, 0.65) * Math.min(1.6, r * 2), size1: 0.06, color: C.mid, color1: C.deep, alpha: 0.85, cell: 2, drag: 1.5 });
        if (this.stN % 2 === 0) this.parts.one({ x, y: gy + rnd(0.3, 0.9) * h, z, vx: rnd(-0.5, 0.5), vy: rnd(1.2, 2.4), vz: rnd(-0.5, 0.5), life: rnd(0.6, 1), size: 0.13, size1: 0.03, color: C.core, color1: C.mid, glow: true, cell: 0 });
        if (this.stN % 3 === 0) this.parts.one({ x: m.g.position.x + rnd(-0.15, 0.15), y: gy + h * 0.95, z: m.g.position.z + rnd(-0.15, 0.15), vx: rnd(-0.2, 0.2), vy: rnd(0.7, 1.2), life: rnd(0.9, 1.4), size: 0.4, size1: 1.1, color: C.smoke, alpha: 0.38, cell: 2, fadeIn: 0.25 });
      } else {      // shocked: sparks hopping off, a small arc crawling over the body now and then, two stars turning over the head
        const C = PAL.thunder;
        for (let i = 0; i < 2; i++) this.parts.one({ x, y: gy + rnd(0.2, 0.9) * h, z, vx: rnd(-2, 2), vy: rnd(0.5, 2.5), vz: rnd(-2, 2), life: rnd(0.15, 0.3), size: 0.22, size1: 0.04, color: C.core, color1: C.mid, glow: true, cell: 1, grav: 5 });
        if (this.stN % 2 === 0) { const b = a + rnd(1.6, 3.2), A = new THREE.Vector3(m.g.position.x + Math.cos(a) * r, gy + rnd(0.2, 0.9) * h, m.g.position.z + Math.sin(a) * r), B = new THREE.Vector3(m.g.position.x + Math.cos(b) * r, gy + rnd(0.2, 0.9) * h, m.g.position.z + Math.sin(b) * r); this.bolt(A, B, { raw: true, w: 0.42, life: 0.14, branches: 0 }); }
        if (this.stN % 4 === 0) for (const s of [0, Math.PI]) this.parts.one({ x: m.x, y: gy + h + 0.2, z: m.z, life: 0.4, size: 0.42, color: C.mid, color1: C.core, glow: true, cell: 1, spin: 6, orbit: { x: m.g.position.x, z: m.g.position.z, a: this.stN * 0.5 + s, w: 5, r: r * 0.7, grow: 0 } });
      }
    }
  }
  /** Ice on a monster. lvl 1 (slowed): a crust of small crystals round its feet. lvl 2 (frozen stiff): a block of ice all round it,
   *  clear enough to see it inside. The ice pops up in a blink and BREAKS into shards when the effect ends. */
  ice(m, lvl, dt, live) {
    let f = m.iceFx; if (f && f.lvl !== lvl) { this.iceOff(m, live && lvl < f.lvl); f = null; }
    if (!lvl) return;
    if (!f) {
      const C = PAL.ice, { h, r } = this.bulk(m), g = new THREE.Group();
      const mat = this.iceMats || (this.iceMats = [V.crystalMat({ core: C.core, mid: C.mid, deep: C.deep }, { alpha: 0.9 }), V.crystalMat({ core: C.core, mid: C.mid, deep: C.deep }, { alpha: 0.46 })]);
      if (lvl === 2) { const bg = new THREE.CylinderGeometry(r * 1.0, r * 1.3, h * 1.18, 6, 1); bg.translate(0, h * 0.59, 0); const blk = new THREE.Mesh(bg, mat[1]); blk.rotation.y = rnd(0, 1); blk.renderOrder = 9; g.add(blk); }
      const n = lvl === 2 ? 6 : 5;
      for (let k = 0; k < n; k++) { const a = k / n * 6.28 + rnd(-0.3, 0.3), d = r * (lvl === 2 ? 1.05 : 0.8), c = new THREE.Mesh(V.crystalGeo(r * rnd(0.22, 0.34), h * (lvl === 2 ? rnd(0.4, 0.75) : rnd(0.22, 0.4))), mat[0]); c.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); c.rotation.set(Math.sin(a) * 0.35, rnd(0, 6), -Math.cos(a) * 0.35); c.renderOrder = 8; g.add(c); }
      g.traverse((c) => { c.frustumCulled = false; }); this.root.add(g); f = m.iceFx = { g, lvl, t: 0, h, r };
      this.parts.burst(m.x, this.y(m.x, m.z) + h * 0.4, m.z, lvl === 2 ? 10 : 5, { speed: 2.5, life: 0.5, size: 0.22, color: C.core, color1: C.mid, cell: 3, grav: 6, spin: 8, up: 1.5 });
      if (lvl === 2) this.parts.burst(m.x, this.y(m.x, m.z) + h * 0.5, m.z, 5, { speed: 1, life: 0.9, size: 0.8, size1: 1.6, color: C.smoke, alpha: 0.35, cell: 2, drag: 2 });
    }
    f.t += dt; const up = V.overshoot(f.t / 0.22); f.g.scale.set(1, Math.max(0.01, up), 1); f.g.position.set(m.g.position.x, this.y(m.x, m.z), m.g.position.z);
  }
  /** The ice goes: with `shatter` it breaks into flying shards and a puff of cold. */
  iceOff(m, shatter) {
    const f = m.iceFx; if (!f) return; m.iceFx = null; f.g.removeFromParent(); f.g.traverse((c) => { if (c.geometry) c.geometry.dispose(); });
    if (!shatter) return; const C = PAL.ice, y = f.g.position.y + f.h * 0.5, big = f.lvl === 2;
    this.parts.burst(f.g.position.x, y, f.g.position.z, big ? 22 : 8, { speed: big ? 5 : 3, life: 0.6, size: big ? 0.36 : 0.24, color: C.core, color1: C.mid, cell: 3, grav: 10, spin: 9, up: 1.5 });
    if (big) { this.parts.burst(f.g.position.x, y, f.g.position.z, 6, { speed: 1.4, life: 0.8, size: 0.8, size1: 1.7, color: C.smoke, alpha: 0.4, cell: 2, drag: 2 }); this.api.sfx('pop_ice'); }
  }
  /** Ends every effect at once (changing region). */
  clear() { this.lib.clear(); this.fx.splice(0).forEach((f) => { if (f.o) this.free(f.o); }); this.parts.clear(); for (const m of this.api.wild.mobs) if (m.iceFx) this.iceOff(m, false); }
}
