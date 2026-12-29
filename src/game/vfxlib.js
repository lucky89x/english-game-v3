// (06/12, lượt 109) The 00GameDevs effects (vendor/vfx00, MIT) drawn for the 16 spells and a few other moments.
// The anh said "lắp hết vào": every spell gets the library's picture; the old pictures of game/spells.js stay as the fallback
// (the ⚙ switch "Hiệu ứng chiêu mới", or when the engine fails to load). Only PICTURES come from here: game/spells.js keeps every
// rule (damage, timing, who is hit) and, while a spell of the library is being drawn, its own building blocks report what they
// would have drawn (spells.js `hidden()` / `emit()`); RECIPES below turn those reports into library effects.
import * as THREE from 'three';
import * as GROUND from '../core/layout.js';

const ENGINE = '../../vendor/vfx00/engine.js', PRESETS = '../../vendor/vfx00/presets.js';
const KEY = 'eq-fxlib';
/** The switch: on unless the anh turned it off ('0'). */
export function readLib(store) { try { return store.getItem(KEY) !== '0'; } catch (e) { return true; } }
export function writeLib(store, on) { try { store.setItem(KEY, on ? '1' : '0'); } catch (e) { /* private window */ } }

/** The game's colours for each element (the library's own are blue for thunder, cyan for wind). */
export const TINT = { fire: '#ff7a2e', ice: '#9fdcff', wind: '#5fe08c', thunder: '#ffd84a' };
/** Which effects each element's spells use (for warming their shaders when a region is entered). */
export const USES = {
  fire: ['flame-surge', 'fireball', 'fire-explosion', 'magma-fissure', 'fire-vortex', 'burning-ground'],
  ice: ['ice-shatter', 'ice-shard', 'frost-field', 'frost-lance-rain'],
  wind: ['azure-sweep', 'wind-vortex', 'spiral-gale', 'dust-devil', 'energy-vortex'],
  thunder: ['shockwave', 'arc-ray', 'thunder-strike', 'energy-burst'],
  any: ['revival-bloom', 'smoke-puff', 'healing-field'],
};
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = new THREE.Vector3(0, 1, 0), TMP = new THREE.Vector3(), QY = new THREE.Quaternion();

/** (29/12) The point `far` metres from the hero, `turn` radians off the way they face: where the extra pieces of rank 5 stand (vfxlib `twin`). */
const ahead = (c, turn, far) => V3(c.here.x + Math.sin(c.yaw + turn) * far, 0, c.here.z + Math.cos(c.yaw + turn) * far);
/** One recipe per spell: event name -> (lib, ctx, ...args) => what to draw. `ctx` = { here, yaw, fwd, tgt, el, y(x, z), player }.
 *  Events: cast (once, when the spell is cast), and the names of spells.js building blocks that were hidden (explode, missile,
 *  meteor, strike, twister, spike, bolt, pillar, blizzard, cyclone). A missile recipe returns { end(at) } (called when it lands). */
/** (12/12, the parent: "chiêu đánh xuống … bị nền che mất nên không nhìn hết toàn bộ skill") The library draws these effects round a
 *  point 1.36 m ABOVE its own floor (measured: tests of 12/12 put each effect 1.36 m over the grass and looked from the side; the nine
 *  first ones then stood exactly on it, at every size). The game gave them the ground's own height, so the lightning hit 1.36 m under
 *  the grass, the explosion and the tornado lost their lower third and the rings on the floor were never seen. FLOOR = how far the
 *  effect's origin goes up from the ground (along the slope's normal). The two sweeps and the puff are drawn round their middle. */
export const FLOOR = { 'fire-explosion': 1.36, 'fire-vortex': 1.38, 'wind-vortex': 1.38, 'dust-devil': 1.38, 'energy-vortex': 1.38, 'ice-shatter': 1.36, shockwave: 1.36, 'energy-burst': 1.36, 'thunder-strike': 1.36,
  'flame-surge': 0.85, 'azure-sweep': 0.85, 'smoke-puff': 0.9 };
export const RECIPES = {
  // ---------------------------------------------------------------- fire
  flame_slash: { cast: (L, c) => { const at = c.here.clone().addScaledVector(c.fwd, 1.4); L.spawn('flame-surge', { at: L.ground(at, c), yaw: c.yaw, size: 1.05, color: TINT.fire, lead: 0.25 }); },
    twin: (L, c) => L.after(0.14, () => L.spawn('flame-surge', { at: L.ground(ahead(c, -0.7, 1.7), c), yaw: c.yaw - 0.7, size: 0.65, color: '#ffc23a', lead: 0.25 })) },
  fireball: {
    missile: (L, c, g, o) => { const k = o && o.twin ? 0.68 : 1, h = L.spawn('fireball', { follow: g, dir: c.fwd, size: 0.9 * k, color: TINT.fire, max: 6 }); return { end: (at) => { L.end(h); if (k < 1) return; L.spawn('fire-explosion', { at: L.ground(at, c), size: 0.7, color: TINT.fire, max: 1.6 }); } }; },
  },
  meteor: {
    meteor: (L, c, g, s, e) => { const h = L.spawn('fireball', { follow: g, dir: e.clone().sub(s), size: 1.8, color: TINT.fire, max: 3 }); return { end: () => L.end(h) }; },
    explode: (L, c, at, r) => { L.spawn('fire-explosion', { at: L.ground(at, c), size: 0.55, color: TINT.fire, max: 1.5, speed: 1.4 }); L.spawn('magma-fissure', { at: L.ground(at, c), size: 0.8, color: TINT.fire, speed: 1.3 }); },
  },
  inferno: {
    cast: (L, c) => { L.spawn('fire-vortex', { at: L.ground(c.here, c), size: 0.8, color: TINT.fire, stopAt: 1.6 }); L.spawn('burning-ground', { at: L.ground(c.here, c), size: 1.6, color: TINT.fire, stopAt: 3.2 }); },
    explode: (L, c, at, r) => { const big = r >= 5; if (!big && L.calm() && L.skip()) return; L.spawn('fire-explosion', { at: L.ground(at, c), size: big ? 0.7 : 0.5, color: TINT.fire, max: 1.8 }); if (big) L.spawn('magma-fissure', { at: L.ground(at, c), size: 0.95, color: TINT.fire }); },
  },
  // ---------------------------------------------------------------- ice
  frost_strike: { cast: (L, c) => { const at = c.here.clone().addScaledVector(c.fwd, 1.8); L.spawn('ice-shatter', { at: L.ground(at, c), yaw: c.yaw, size: 1.0, color: TINT.ice }); },
    twin: (L, c) => { for (const k of [-1.1, 1.1]) L.spawn('ice-shatter', { at: L.ground(ahead(c, k, 2.2), c), yaw: c.yaw + k, size: 0.55, color: TINT.ice }); } },
  ice_spear: {
    missile: (L, c, g, o) => { const k = o && o.twin ? 0.68 : 1, h = L.spawn('ice-shard', { follow: g, dir: c.fwd, size: 1.4 * k, color: TINT.ice, max: 6 }); return { end: (at) => { L.end(h); if (k < 1) return; L.spawn('ice-shatter', { at: L.ground(at, c), size: 0.7, color: TINT.ice }); } }; },
  },
  blizzard: {
    blizzard: (L, c, r, life) => { const p = c.player; L.spawn('frost-field', { follow: { position: p.pos }, size: 1.8, color: TINT.ice, stopAt: life - 0.6, ground: true }); for (let k = 0; k < 3; k++) L.after(k * 1.3, () => { for (let j = 0; j < 3; j++) { const a = k * 0.9 + j * 2.094, d = r * 0.58; L.spawn('frost-lance-rain', { at: L.ground(V3(p.pos.x + Math.sin(a) * d, p.pos.y, p.pos.z + Math.cos(a) * d), c), size: 1.0, color: TINT.ice, speed: 1.7 }); } }); },      // three showers round the hero, turning with each wave (one shower in the middle fell on the hero's own head and left the rest of the circle empty)
  },
  absolute_zero: {
    cast: (L, c) => { L.spawn('frost-field', { at: L.ground(c.here, c), size: 2.8, color: TINT.ice, stopAt: 2.4 }); L.spawn('frost-lance-rain', { at: L.ground(c.here, c), size: 2.2, color: TINT.ice, speed: 1.7 }); },
    spike: (L, c, x, z) => { if (!L.apart(x, z, 1.6)) return; L.spawn('ice-shatter', { at: V3(x, c.y(x, z), z), size: 0.75, color: TINT.ice }); },
  },
  // ---------------------------------------------------------------- wind
  whirlwind: { cyclone: (L, c, at, r) => { L.spawn('azure-sweep', { at: L.ground(at, c), size: 1.7, color: TINT.wind }); L.spawn('wind-vortex', { at: L.ground(at, c), size: 1.1, color: TINT.wind, stopAt: 0.5 }); },
    twin: (L, c) => L.after(0.2, () => L.spawn('azure-sweep', { at: L.ground(c.here, c), yaw: c.yaw + Math.PI, size: 1.15, color: '#c8ffd8' })) },
  wind_blade: {
    missile: (L, c, g, o) => { const k = o && o.twin ? 0.68 : 1, h = L.spawn('spiral-gale', { follow: g, dir: c.fwd, size: 1.1 * k, color: TINT.wind, max: 6 }); return { end: (at) => { L.end(h); if (k < 1) return; L.spawn('azure-sweep', { at: L.ground(at, c), size: 0.7, color: TINT.wind }); } }; },
  },
  tornado: { twister: (L, c, g, size) => { L.spawn('wind-vortex', { follow: g, size: 1.1 * size, color: TINT.wind, stopAt: 3.5, ground: true }); } },
  storm_eye: {
    cast: (L, c) => { L.spawn('energy-vortex', { at: L.ground(c.here, c), size: 0.6, color: TINT.wind, stopAt: 3.2 }); },
    twister: (L, c, g, size) => { L.spawn('dust-devil', { follow: g, size: 0.8 * size, color: '#8fe8a8', stopAt: 3.5, ground: true }); },
  },
  // ---------------------------------------------------------------- thunder
  thunder_fist: {
    cast: (L, c) => { const at = c.here.clone().addScaledVector(c.fwd, 1.6); L.spawn('shockwave', { at: L.ground(at, c), size: 1.0 }); const a = V3(c.here.x, c.y(c.here.x, c.here.z) + 1.0, c.here.z), b = L.ground(at, c); b.y += 0.6; L.spawn('arc-ray', { from: a, to: b, size: 0.8, color: TINT.thunder, stopAt: 0.35 }); },
  },
  lightning: {
    cast: (L, c) => { const t = c.tgt; if (!t) return; L.spawn('thunder-strike', { at: V3(t.x, c.y(t.x, t.z), t.z), size: 1.15, color: TINT.thunder, speed: 1.3 }); },
    bolt: (L, c, a, b, o) => { if (!o || !o.chain) return; const A = V3(a.x, c.y(a.x, a.z) + 1.0, a.z), B = V3(b.x, c.y(b.x, b.z) + 0.8, b.z); L.spawn('arc-ray', { from: A, to: B, size: 0.9, color: TINT.thunder, stopAt: 0.4 }); },
  },
  thunderstorm: { strike: (L, c, at) => { if (L.calm() && L.skip()) return; L.spawn('thunder-strike', { at: L.ground(at, c), size: 0.95, color: TINT.thunder, speed: 1.3 }); } },
  judgement: {
    strike: (L, c, at) => { if (L.calm() && L.skip()) return; L.spawn('thunder-strike', { at: L.ground(at, c), size: 1.05, color: TINT.thunder, speed: 1.3 }); },
    pillar: (L, c, at) => { L.spawn('energy-burst', { at: L.ground(at, c), size: 1.8, color: TINT.thunder }); },      // no 'shockwave' here: its dust ring is drawn opaque, and in the thunder's yellow it lies on the grass as a patch of mud
  },
};

export class FxLib {
  /** root: the group the effects live in; guard: a hidden group whose kept effects make the region's warm-up compile their shaders. */
  constructor(root, guard, gate) {
    this.root = root; this.guard = guard; this.gate = gate; this.list = []; this.timers = []; this.keep = new Map(); this.on = readLib(globalThis.localStorage); this.ready = false; this.n = 0; this.spots = [];
    this.loading = Promise.all([import(ENGINE), import(PRESETS)]).then(([e, p]) => { this.make = e.createEffect; this.P = p.PRESETS; this.ready = true; }).catch((err) => { console.warn('vfx00: the new effects did not load, the old ones are used', err); this.failed = true; });
  }
  /** True when the library draws `spell` now. */
  has(spell) { return this.on && this.ready && !!RECIPES[spell]; }
  usable() { return this.on && this.ready; }
  set(on) { this.on = !!on; writeLib(globalThis.localStorage, this.on); if (!on) this.clear(); }
  calm() { return !!(this.gate && this.gate.calm); }
  /** Every other call true (with "Giảm chớp và rung" on, every other bolt or small blast of a storm is drawn: they all still hit). */
  skip() { this.n++; return this.n % 2 === 0; }
  /** True if (x, z) is at least d metres from the spots asked about in the last second (one shatter per monster, not three). */
  apart(x, z, d) { const now = performance.now(); this.spots = this.spots.filter((s) => now - s.t < 1000); if (this.spots.some((s) => Math.hypot(s.x - x, s.z - z) < d)) return false; this.spots.push({ x, z, t: now }); return true; }
  ground(at, c) { return V3(at.x, c.y(at.x, at.z) + 0.02, at.z); }
  after(sec, fn) { this.timers.push({ t: sec, fn }); }
  /** Runs a spell's recipe for an event; returns what the recipe returns (a missile's { end }). */
  event(spell, name, ctx, args) { const r = RECIPES[spell]; const fn = r && r[name]; if (!fn) return null; try { return fn(this, ctx, ...args); } catch (e) { console.warn('vfx00', spell, name, e); return null; } }
  /** Starts one library effect. o: at | follow (an Object3D or { position }) | from+to (a beam), yaw, dir (a projectile's heading),
   *  size, color, stopAt (seconds: a lasting effect is told to end), max (seconds: removed at the latest), ground (follow on the ground),
 *  lead (seconds of the effect skipped at once), speed (the effect's own clock runs this much faster), r (metres: the ground it is laid
   *  on is measured this far out; default 2.2 x size), seat: false (keep it level). */
  spawn(id, o = {}) {
    if (!this.ready || !this.P[id]) return null;
    const P = this.P[id], opt = { ...P.defaults }; if (o.size != null) opt.size = o.size; if (o.color) opt.color = o.color; if (o.detail != null) opt.detail = o.detail; if (o.density != null) opt.density = o.density;
    let fx; try { fx = this.make(P.preset, opt); } catch (e) { console.warn('vfx00', id, e); return null; }
    const g = fx.group; g.traverse((c) => { c.frustumCulled = false; });
    if (o.from && o.to) { try { fx.setEndpoints(o.from, o.to); } catch (e) { /* not a beam */ } }
    else if (o.follow) g.position.copy(o.follow.position); else if (o.at) g.position.copy(o.at);
    if (o.yaw != null) g.rotation.y = o.yaw;
    if ((o.at || (o.follow && o.ground)) && o.seat !== false) this.seat(g, o.r || 2.2 * (o.size || 1), o.yaw);
    if (FLOOR[id] && !o.from && (o.at || o.ground)) g.translateY(FLOOR[id]);
    if (o.dir && fx.setDirection) { const d = o.dir.clone(); d.y *= 1; if (d.lengthSq() > 1e-6) fx.setDirection(d.normalize(), 0); }
    if (o.lead) { try { fx.update(o.lead); } catch (e) { /* starts from the beginning */ } }      // skip a slow build-up (a melee swing is over in 0.2 s)
    this.root.add(g); const h = { id, fx, t: 0, o, stopped: false, last: g.position.clone() }; this.list.push(h); return h;
  }
  /** (12/12, the parent: "chiêu đánh xuống … bị nền che mất nên không nhìn hết") The library draws every effect on a flat floor at the
   *  height of its middle, and the game's ground is never flat: on a slope the uphill half of a burst (the ice lances, the cracks, the
   *  rings) was under the grass. `seat` lays the effect on the slope: tilted to the ground under it (the slope is measured r metres
   *  each way, at most 19 degrees) and lifted until no point of the ground within r pokes through its floor. Over water the surface
   *  counts as the ground, on a bridge the deck. */
  seat(g, r, yaw) {
    const top = (x, z) => Math.max(GROUND.walkHeight(x, z), GROUND.inWater(x, z) ? GROUND.waterSurface(x, z) : -1e9), x = g.position.x, z = g.position.z, h0 = top(x, z), lim = (v) => Math.max(-0.35, Math.min(0.35, v));
    const sx = lim((top(x + r, z) - top(x - r, z)) / (2 * r)), sz = lim((top(x, z + r) - top(x, z - r)) / (2 * r));
    let lift = 0; for (let i = 0; i < 16; i++) { const a = i * 0.7854, d = i < 8 ? r : r * 0.5, dx = Math.cos(a) * d, dz = Math.sin(a) * d; lift = Math.max(lift, top(x + dx, z + dz) - (h0 + sx * dx + sz * dz)); }
    g.position.y = h0 + Math.min(1.2, lift) + 0.04;
    g.quaternion.setFromUnitVectors(UP, TMP.set(-sx, 1, -sz).normalize()); if (yaw) g.quaternion.multiply(QY.setFromAxisAngle(UP, yaw));
  }
  /** Tells a lasting effect to finish (a projectile that hit, a vortex that is over). */
  end(h) { if (!h || h.stopped) return; h.stopped = true; try { h.fx.stop(); } catch (e) { /* already over */ } }
  update(dt) {
    for (let i = this.timers.length - 1; i >= 0; i--) { const t = this.timers[i]; t.t -= dt; if (t.t <= 0) { this.timers.splice(i, 1); try { t.fn(); } catch (e) { console.warn('vfx00', e); } } }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const h = this.list[i], fx = h.fx, g = fx.group, o = h.o; h.t += dt;
      if (o.follow && !h.stopped) {
        const p = o.follow.position; g.position.set(p.x, p.y, p.z);
        if (o.dir && fx.setDirection) { const d = p.clone().sub(h.last); if (d.lengthSq() > 1e-6) fx.setDirection(d.normalize(), 0); }
        h.last.copy(p);
      }
      if (o.stopAt != null && h.t >= o.stopAt) this.end(h);
      if (o.ground && o.follow && !h.stopped) { this.seat(g, o.r || 2.2 * (o.size || 1), o.yaw); if (FLOOR[h.id]) g.translateY(FLOOR[h.id]); }
      try { fx.update(dt * (o.speed || 1)); } catch (e) { console.warn('vfx00', h.id, e); h.t = 1e9; }
      if (fx.finished || h.t > (o.max || 10)) { try { fx.dispose(); } catch (e) { /* gone */ } this.list.splice(i, 1); }
    }
  }
  clear() { for (const h of this.list.splice(0)) { try { h.fx.dispose(); } catch (e) { /* gone */ } } this.timers.length = 0; }
  /** Keeps one sleeping copy of each effect the hero's element (and the shared moments) uses inside the hidden guard group: the region's
   *  warm-up (main.js warmScene) compiles their shaders, and while they live three.js keeps those programs (no hitch at the first cast). */
  warm(el) {
    if (!this.usable()) return;
    const ids = new Set([...(USES[el] || []), ...USES.any]);
    for (const [id, fx] of this.keep) if (!ids.has(id)) { try { fx.dispose(); } catch (e) { /* gone */ } this.keep.delete(id); }
    for (const fx of this.keep.values()) if (fx.group.parent !== this.guard) this.guard.add(fx.group);      // spells.warm() empties the guard first
    for (const id of ids) if (!this.keep.has(id)) { const P = this.P[id]; if (!P) continue; try { const fx = this.make(P.preset, { ...P.defaults, color: TINT[el] || P.defaults.color }); fx.update(0.1); fx.group.traverse((c) => { c.frustumCulled = false; }); this.guard.add(fx.group); this.keep.set(id, fx); } catch (e) { console.warn('vfx00 warm', id, e); } }
  }
}
