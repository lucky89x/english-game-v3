// Word sparkles (feedback 17/11: "teach while playing, don't assume the child already knows"). Glowing letter
// bubbles float along the village roads. Walking up and pressing E teaches one word of the unit: a big card with
// the word read aloud and its meaning, and a small reward. New words come first; when every word has been met, a
// sparkle replays one already met so it is heard again. Each sparkle can be used once a day. Words met here are
// the ones Ben's travellers, the chests and the owl ask about first.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { today } from '../core/review.js';
import { PLAY } from '../core/regions/harbor.js';
import { LAND, isLand } from '../core/regions/lands.js';

export const SPOTS = [[-2.2, -6], [6.5, 0.5], [-6.5, 12], [9, 7.2], [1.5, 22], [-6, 30.5], [41.5, 4.2], [-12, -2.5], [12.5, -2.5], [-2, 41]];
/** Bubbles along the forest paths (the last chapter of Map 1): they teach the unit being studied. */
export const FOREST_SPOTS = [[-30, 44], [-36, 18], [-34, 2], [-22, -11], [-8, -13], [16, -23], [30, -15], [38, 12], [20, 44], [12, 6]];
/** Map 2 (Sunny Harbour): bubbles by the square, the shops, the pier, the beach and the rock-pool path. */
export const HARBOR_SPOTS = PLAY.spots;

function bubbleTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(140,220,255,0.75)'); g.addColorStop(1, 'rgba(80,170,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  c.font = '900 44px "Nunito", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#1f5a9a'; c.strokeText('Abc', 64, 66); c.fillStyle = '#ffffff'; c.fillText('Abc', 64, 66);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class WordSpots {
  /** api: { scene, profile(), cards() -> [{id, word, vi}], learn(card, isNew, use, putOff) } */
  constructor(api) {
    this.api = api; this.t = 0; this.off = new Set(); this.root = new THREE.Group(); api.scene.add(this.root);
    const tex = bubbleTexture();
    this.list = [...SPOTS.map((p) => [...p, 'village']), ...FOREST_SPOTS.map((p) => [...p, 'forest']), ...HARBOR_SPOTS.map((p) => [...p, 'harbor']), ...Object.entries(LAND).flatMap(([k, d]) => d.spots.map((p) => [...p, k]))].map(([x, z, region], i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.setScalar(1.0); sp.renderOrder = 4;
      const y = L.REGIONS[region].walkHeight(x, z) + 1.25; sp.position.set(x, y, z); this.root.add(sp);
      return { i, x, z, y, sp, region };
    });
    this.setRegion(L.NAME);
  }
  get data() { const p = this.api.profile(); return p ? (p.spots || (p.spots = {})) : {}; }
  used(s) { return this.data[s.i] === today(); }
  /** (26/12) The bubbles still to be used today, for the guide arrow and the goal card (core/goalplace.js). One she has put off ("Để sau") stays in the land and in the count (`off`), but the arrow leaves it alone for the rest of this session. */
  left() { return this.root.visible ? this.list.filter((s) => s.region === this.region && !this.used(s)).map((s) => ({ id: 'b' + s.i, x: s.x, z: s.z, off: this.off.has(this.offKey(s)) })) : []; }
  offKey(s) { return `${(this.api.profile() || {}).id} ${today()} ${s.i}`; }
  setRegion(name) { this.region = name; this.root.visible = name === 'village' || name === 'forest' || name === 'harbor' || isLand(name); this.sync(); }
  sync() { for (const s of this.list) s.sp.visible = s.region === this.region && !this.used(s); }
  /** The word a sparkle teaches: the first unit word never met, else the one met longest ago. */
  pick() {
    const p = this.api.profile(), seen = p.seen || {}, cards = this.api.cards(); if (!cards.length) return null;
    const fresh = cards.find((c) => !seen[c.id] && !p.words[c.id]); if (fresh) return { card: fresh, isNew: true };
    const old = [...cards].sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0))[0]; return { card: old, isNew: false };
  }
  interact(pos) {
    if (!this.root.visible) return null;
    for (const s of this.list) if (s.region === this.region && !this.used(s) && Math.hypot(pos.x - s.x, pos.z - s.z) < 1.8) {
      return { text: 'E · Học từ mới (bong bóng chữ)', run: () => { const w = this.pick(), use = () => { this.data[s.i] = today(); this.sync(); }; const r = this.api.learn(w && w.card, w ? w.isNew : false, use, () => this.off.add(this.offKey(s))); if (r !== 'wait') use(); } };      // (24/11) learn() may answer 'wait': the bubble is used up only once the child read the word aloud well
    }
    return null;
  }
  update(dt) {
    if (!this.root.visible) return; this.t += dt;
    for (const s of this.list) if (s.sp.visible) { const k = Math.sin(this.t * 2.2 + s.i); s.sp.position.y = s.y + k * 0.18; s.sp.scale.setScalar(0.95 + 0.1 * Math.sin(this.t * 3.1 + s.i)); }
  }
  markers() { return this.root.visible ? this.list.filter((s) => s.region === this.region && !this.used(s)).map((s) => ({ x: s.x, z: s.z, text: '•', color: '#7fd0ff' })) : []; }
}
