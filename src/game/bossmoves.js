// (23/12) The own move of each guard of maps 4-12, on the screen: what core/bossmoves.js decides is drawn here with the pieces of game/spells.js
// (magic circle, wall, blast, ground mark) and takes health through Wild.strike, like a ball that hits. No rules in this file.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { MOVES, fresh, step, helperStep, helperHp } from '../core/bossmoves.js';
import { LIGHTS } from '../core/kindwords.js';
import { MONSTERS } from '../core/rules.js';
import { forHand } from '../core/fingers.js';
import { label } from '../world/common.js';

const CALM = { hold: false, pace: 1, guard: 1 };      // what a guard without a move of its own (maps 1-3) is told every frame
/** How far the hero may walk from a guard in the middle of its move (metres). */
const KEEP = 18;
const at3 = (x, z) => new THREE.Vector3(x, 0, z);
/** The land monster a guard's helpers look like, half as big. */
const HELPER = { boss9: 'snapper' }, SMALL = 0.55;

export class BossMoves {
  /** w: the Wild (game/combat.js). */
  constructor(w) { this.w = w; this.helpers = []; this.shown = []; this.told = {}; }
  fx() { const f = this.w.api.fx; return f ? f() : null; }
  /** One frame of a guard. c: { p (profile), fight, frozen }. Returns { hold, pace, guard, faint } (faint: the hero fell, the caller stops). */
  update(m, dt, c) {
    const d = MOVES[m.def.flag]; if (!d) return CALM;
    const s = m.mv || (m.mv = fresh()), { player } = this.w.api, P = player.pos; m.mvDef = d;
    // (23/12) a guard in the middle of a move does not forget the hero who walks off to the shade or to a word (its anger lasts 6 s after a hit and it
    // sees 8 m): the move would be broken off just when the child does the right thing
    if (s.phase !== 'rest' && s.phase !== 'daze' && !c.frozen && Math.hypot(P.x - m.x, P.z - m.z) < KEEP) m.aggro = Math.max(m.aggro || 0, 1);
    const out = step(d, s, { dt, fight: c.fight && !c.frozen, hx: P.x, hz: P.z, bx: m.x, bz: m.z, high: P.y - L.walkHeight(P.x, P.z), roll: this.w.iframes > 0, ok: (x, z) => L.walkable(x, z, 0.5), rnd: Math.random, kind: LIGHTS });
    let faint = false;
    for (const e of out) if (this.show(m, d, s, e, c.p)) { faint = true; break; }      // the hero fell: what would follow (the next circle) is not drawn any more
    if (s.hold && s.phase !== 'daze') m.g.rotation.y = Math.atan2(P.x - m.x, P.z - m.z);      // it looks at the hero while it gathers its strength
    this.follow(m);
    return faint ? { ...CALM, faint } : s;
  }
  /** Draws one event of the rules. Returns true when the hero fell. */
  show(m, d, s, e, p) {
    const w = this.w, { sfx, ui } = w.api, fx = this.fx(), el = m.def.el, P = w.api.player.pos;
    switch (e.ev) {
      case 'start': {
        m.shotCool = Math.max(m.shotCool || 0, 0) + s.skip;      // the move takes the place of balls
        w.cue(m, m.acts && m.acts.Cast ? 'Cast' : 'Attack'); sfx('swish'); this.banner(m, d.say, Math.max(2.6, d.sign[0] + 1));
        // the first two times the child is also told in Vietnamese what to do, and the English line is read aloud
        const n = this.told[m.def.flag] = (this.told[m.def.flag] || 0) + 1; if (n <= 2) { ui.toast(`${m.def.name}: ${d.say} · ${forHand(d.vi)}`, true); if (w.api.say) w.api.say(d.say); }
        break; }
      case 'ring': if (fx) { this.warn(m, fx, at3(e.x, e.z), el, e.r, e.t); this.keep(m, fx.mark(at3(e.x, e.z), 'target', el, e.r, e.t + 0.1, { spin: 0.5, hold: 0.95 })); } break;
      case 'strike': if (fx) fx.explode(at3(e.x, e.z), el, e.r * 0.9); sfx('boom'); break;
      case 'charge': if (fx) this.warn(m, fx, at3(e.x, e.z), el, 2.8, e.t); break;
      case 'wave': {
        sfx('pop_' + el); if (!fx) break; fx.shock(at3(e.x, e.z), el, 3.4, 0.5); w.cue(m, 'Attack');
        const o = fx.wall(at3(e.x, e.z), el, 1, 0.85, d.reach / d.speed + 0.1, { tile: [12, 1], scroll: [0.2, -1.2], turn: 0.15, rise: 9, hold: 0.8, turns: 9 }); if (o) { o.userData.w = e.w; o.scale.x = o.scale.z = 0.1; this.keep(m, o); } break; }
      case 'shade': {
        if (fx) { this.warn(m, fx, at3(m.x, m.z), el, 9, e.t); this.keep(m, fx.mark(at3(e.x, e.z), 'frost', 'ice', e.r + 0.3, e.t + 0.6, { spin: 0.2, hold: 0.9 })); }
        this.keep(m, this.beam(e.x, e.z, e.r, 0x2f7fe0, 0.34)); this.keep(m, this.dark(e.x, e.z, e.r + 0.2)); this.keep(m, this.word('SHADE', e.x, e.z)); break; }
      case 'burn': {
        if (fx) for (let k = 0; k < 5; k++) { const a = k * 1.257 + 0.5, x = P.x + Math.sin(a) * 5.2, z = P.z + Math.cos(a) * 5.2; if (Math.hypot(x - e.x, z - e.z) > e.r + 2) fx.later(k * 0.09, () => fx.explode(at3(x, z), el, 2.6)); }
        sfx('boom'); break; }
      case 'call': if (fx) for (const q of e.at) this.keep(m, fx.mark(at3(q.x, q.z), 'target', el, 1.1, e.t + 0.2, { spin: 0.8, hold: 0.9 })); break;
      case 'helpers': e.at.forEach((q, i) => this.call(m, d, q, i)); sfx('pop_' + el); break;
      case 'hide': {
        const b = fx && fx.bulk ? fx.bulk(m) : { h: 2.4, r: 1.2 }; if (fx) this.keep(m, fx.wall(at3(m.x, m.z), el, b.r + 0.25, b.h * 0.55, e.t, { follow: m, turn: 1.1, hold: 0.95, base: 0.45, alpha: 0.6 }));
        s.signs = e.spots.map((q) => { const o = { word: this.word(q.word, q.x, q.z), beam: this.beam(q.x, q.z, 1.1, 0xffe27a), mark: fx ? fx.mark(at3(q.x, q.z), 'target', 'thunder', 1.35, e.t, { spin: 0.3, hold: 0.97 }) : null }; this.keep(m, this.dark(q.x, q.z, 1.35)); this.keep(m, o.word); this.keep(m, o.beam); this.keep(m, o.mark); return o; });
        s.words = e.spots.filter((q) => q.order >= 0).sort((a, b2) => a.order - b2.order).map((q) => q.word).join(' '); m.words = s.words; m.signs = s.signs; break; }
      case 'lit': { const o = m.signs && m.signs[e.i]; if (o) { o.word.material.color.set(0x8dff9a); o.beam.material.color.set(0x7dff8a); } sfx('correct'); break; }
      case 'wrong': { const o = m.signs && m.signs[e.i]; if (o) w.api.floater(o.word.position.x, o.word.position.z, e.i >= 0 && s.spots[e.i] && s.spots[e.i].order < 0 ? 'Not this one!' : 'Not yet!', '#ffd0a0', 0.9); sfx('tick'); break; }
      case 'open': sfx('fanfare'); if (m.def.flag === 'boss13') { if (w.api.say) w.api.say(m.words + '.'); this.after = { m, text: `“${m.words}.” … Me?`, t: 3 }; } if (fx) fx.shock(at3(m.x, m.z), el, 5, 0.6); w.api.floater(m.x, m.z, 'Now!', '#fff2a0', 1.2); break;
      case 'safe': w.api.floater(P.x, P.z, 'Safe!', '#9fffb0', 1); break;
      case 'hit': return w.strike(p, e.share, m);
      case 'end': if (s.phase === 'daze') { m.stun = Math.max(m.stun || 0, s.t); m.stunEl = 'thunder'; } this.wipe(m); if (this.after && this.after.m === m) { this.banner(m, this.after.text, this.after.t); this.after = null; } break;
      case 'off': this.wipe(m); break;
      default:
    }
    return false;
  }
  // ---------------------------------------------------------------- pictures that live as long as the move
  keep(m, o) { if (o) this.shown.push({ m, o }); }
  /** A warning circle that goes away with the move: one that stays after the move was broken off would threaten with nothing. */
  warn(m, fx, at, el, r, t) { for (const o of fx.warn(at, el, r, t) || []) this.keep(m, o); }
  word(text, x, z) { const sp = label(text, { size: 44, scale: 0.95 }); sp.material.depthTest = false; sp.renderOrder = 13; sp.position.set(x, L.walkHeight(x, z) + 2.0, z); sp.userData.own = true; this.w.root.add(sp); return sp; }
  /** A shadow on the ground: on snow and on clouds a light one would not be seen. */
  dark(x, z, r) { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x173a78, transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false })); o.position.set(x, L.walkHeight(x, z) + 0.07, z); o.renderOrder = 7; o.userData.own = true; this.w.root.add(o); return o; }
  beam(x, z, r, hex, alpha = 0.2) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3.2, 28, 1, true), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: alpha, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    o.position.set(x, L.walkHeight(x, z) + 1.6, z); o.renderOrder = 8; o.userData.own = true; this.w.root.add(o); return o;
  }
  /** A line over the guard's head for t seconds. */
  banner(m, text, t) {
    if (m.said) this.free(m.said.o); const o = label(text, { size: 36, scale: 0.9, bg: 'rgba(58,28,16,0.9)', color: '#ffe9b8' }); o.material.depthTest = false; o.renderOrder = 13; o.userData.own = true; this.w.root.add(o); m.said = { o, t };
  }
  /** Every frame: the line stays over the guard, a wave's wall is as wide as the wave and stands on the ground on the hero's side. */
  follow(m) {
    if (m.said) { const top = (m.lvTag ? m.lvTag.position.y : m.bar.position.y) * m.def.size + 0.75; m.said.o.position.set(m.x, m.g.position.y + top, m.z); }
    for (const k of this.shown) if (k.m === m && k.o.userData.w) { const w = k.o.userData.w; const a = Math.atan2(this.w.api.player.pos.x - w.x, this.w.api.player.pos.z - w.z); k.o.scale.x = k.o.scale.z = Math.max(0.1, w.r); k.o.position.y = L.walkHeight(w.x + Math.sin(a) * w.r, w.z + Math.cos(a) * w.r) + 0.05; if (w.end) k.o.visible = false; }
  }
  /** Seconds of the lines over the guards run on their own (a question may be open). */
  tick(dt) {
    for (const m of this.w.bosses || []) if (m.mv && m.mv.phase !== 'rest' && (m.away || !m.g.visible)) this.clear(m);      // the hero was carried far away in the middle of a move
    for (const m of this.w.bosses || []) if (m.said && ((m.said.t -= dt) <= 0 || m.dead || !m.g.visible)) { this.free(m.said.o); m.said = null; }
  }
  free(o) { o.visible = false; if (!o.userData.own) return; o.removeFromParent(); if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); }      // the pictures of game/spells.js end by themselves: here they are only hidden
  wipe(m) { for (const k of this.shown) if (!m || k.m === m) this.free(k.o); this.shown = m ? this.shown.filter((k) => k.m !== m) : []; if (m) m.signs = null; }
  /** Is anything of a move on the screen or running? */
  get busy() { return this.shown.length > 0 || this.helpers.some((h) => !h.dead) || (this.w.bosses || []).some((b) => b.said || (b.mv && b.mv.phase !== 'rest')); }
  /** Everything away at once (another region, the hero fell, the guard fell). m: only this guard's. */
  clear(m = null) {
    this.wipe(m); for (const b of m ? [m] : this.w.bosses || []) { b.mv = null; if (b.said) { this.free(b.said.o); b.said = null; } }
    for (const h of this.helpers) if (!m || h.owner === m) this.drop(h, true);
  }
  // ---------------------------------------------------------------- the two small helpers
  /** A helper stands up at q: a small copy of one of the land's monsters. It is kept for the next call. */
  call(m, d, q, i) {
    const w = this.w; let h = this.helpers.find((x) => x.owner === m && x.slot === i);
    if (!h) {
      const kind = MONSTERS[HELPER[m.def.flag]], src = ((w.landSrc || {})[m.region] || {})[kind.model], def = { ...kind, name: 'Little Plant', fit: (kind.fit || 1) * SMALL, size: 0.8, elite: false, ranged: false, flag: undefined, hp: helperHp() };
      let g, parts = {}, body = null, top = 0.9; if (src) { parts = w.glbBody(def, src); g = parts.g; top = parts.top + 0.2; }
      else { g = new THREE.Group(); body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.4, emissive: def.color, emissiveIntensity: 0.12 })); body.position.y = 0.34; body.castShadow = true; g.add(body); }
      const { bar, back } = w.mobBars(g, top, false); bar.visible = back.visible = false; g.scale.setScalar(def.size); w.root.add(g);
      h = { i: -1 - this.helpers.length, helper: true, kind: 'helper', boss: false, owner: m, slot: i, region: m.region, def, g, body, bar, back, hitCool: 0, flash: 0, ph: i * 1.7, mats: parts.mats, mixer: parts.mixer, idle: parts.idle, walk: parts.walk, acts: parts.acts, cur: parts.idle }; this.helpers.push(h);
    }
    Object.assign(h, { x: q.x, z: q.z, t: 0, hp: h.def.hp, dead: 0, stun: 0, slow: 0, burn: null, mark: null, aggro: 0, move: d }); h.g.visible = true; h.g.position.set(h.x, L.walkHeight(h.x, h.z), h.z); const fx = this.fx(); if (fx) fx.shock(at3(h.x, h.z), h.def.el, 1.6, 0.4);
  }
  /** Those that can be hit now. */
  live() { return this.helpers.filter((h) => !h.dead && h.g.visible && h.region === this.w.region); }
  /** A helper is gone: hit, tired or done. It pays nothing: no EXP, no gold, no kill for a job. */
  drop(h, quiet = false) { if (h.dead) return; h.dead = 1e9; h.g.visible = false; const fx = this.fx(); if (!quiet && fx) fx.pop(new THREE.Vector3(h.x, h.g.position.y + 0.5, h.z), h.def.el, 0.5); }
  /** The helpers' frame. Returns true when the hero fell. */
  updateHelpers(dt, p, frozen, safe) {
    if (frozen) return false; const w = this.w, P = w.api.player.pos;
    for (const h of this.live()) {
      if (h.owner.dead || h.owner.shieldOn || safe) { this.drop(h); continue; }
      h.flash = Math.max(0, h.flash - dt); w.lit(h); if (h.stun > 0) { h.stun = Math.max(0, h.stun - dt); if (h.mixer) h.mixer.update(dt * 0.2); continue; } if (h.slow > 0) h.slow -= dt;
      const r = helperStep(h, h.move, { dt, hx: P.x, hz: P.z, slow: h.slow > 0, ok: (x, z) => L.walkable(x, z, 0.4) });
      if (r === 'gone') { this.drop(h); continue; }
      if (r === 'touch') { this.drop(h); if (!w.iframes && w.strike(p, h.move.share, h.owner)) return true; continue; }
      h.g.position.set(h.x, L.walkHeight(h.x, h.z) + Math.abs(Math.sin(w.t * 7 + h.ph)) * 0.12, h.z); h.g.rotation.y = Math.atan2(P.x - h.x, P.z - h.z);
      if (h.mixer) { if (h.walk && h.cur !== h.walk) { const prev = h.cur; h.cur = h.walk; h.walk.reset().play(); if (prev) prev.crossFadeTo(h.walk, 0.15, false); } h.mixer.update(dt); }
    }
    return false;
  }
}
