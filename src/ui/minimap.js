// North-up minimap drawn from core/layout.js. Click = travel there by A* (never through water or
// solids); wheel over the map zooms only the map; the planned route and quest markers are shown.
import * as L from '../core/layout.js';
import { findPath, snap } from '../core/nav.js';
import { ZONES } from '../core/zones.js';
import { MONSTERS } from '../core/rules.js';
import { gatesOf, mapById } from '../core/world.js';

const BASE = 2;                     // px per metre in the pre-rendered map image
const GOALS = new Set(['★', '!', '?', '♛', '✉', '🏁', '🦉']);      // (13/12) marks that say "go here": kept at the edge of the map when they are far; every other mark is drawn only when it is on the map
export class Minimap {
  constructor(canvas, onTravel) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.zoom = 1.6; this.route = null; this.onTravel = onTravel; this.markers = [];
    this.bg = this.renderBase(); if (window.ResizeObserver) new ResizeObserver(() => this.fit()).observe(canvas); else addEventListener('resize', () => this.fit());
    const box = canvas.parentElement || canvas;       // wheel anywhere on the map card zooms the map, never the camera
    box.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); this.zoomBy(e.deltaY < 0 ? 1.25 : 1 / 1.25); }, { passive: false });
    for (const [id, k] of [['mapin', 1.4], ['mapout', 1 / 1.4]]) { const b = document.getElementById(id); if (b) { b.addEventListener('click', (e) => { e.stopPropagation(); this.zoomBy(k); }); b.addEventListener('mousedown', (e) => e.stopPropagation()); } }
    canvas.addEventListener('mousedown', (e) => e.stopPropagation());
    canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(); this.travelTo(...this.toWorld((e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height)); });
  }
  zoomBy(k) { this.zoom = Math.min(6, Math.max(0.6, this.zoom * k)); }
  rebuild() { this.bg = this.renderBase(); this.route = null; }
  renderBase() {
    const n = L.SIZE * BASE, cv = document.createElement('canvas'), SEA = L.isSea(), SAND = L.REGIONS[L.NAME].lowSand || (() => false); cv.width = cv.height = n;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(n, n);
    const PL = L.REGIONS[L.NAME].palette, rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255], PA = PL && rgb(PL.a), PB = PL && rgb(PL.b), PF = PL && rgb(PL.far), PP = PL && rgb(PL.path);      // (26/11) maps 4-7: sand, snow, mossy stone, cloud
    for (let pz = 0; pz < n; pz++) for (let px = 0; px < n; px++) {
      const x = px / BASE - L.SIZE / 2, z = pz / BASE - L.SIZE / 2, h = L.groundHeight(x, z);
      let c = PA || [110, 196, 86];
      if (Math.hypot(x, z) > L.PLAY_RADIUS) c = SEA ? [72, 178, 226] : PF || [70, 150, 78];      // the harbour island sits in open sea
      else if (L.pathDistance(x, z) < 0) c = SEA ? [196, 150, 96] : PP || [236, 214, 160];      // boardwalk
      else if (h < L.WATER_LEVEL + 0.12 && (SEA || z > L.RIVER_START - 1)) c = [72, 178, 226];
      else if (SEA && h < 0.62 && SAND(x, z)) c = [240, 226, 174];
      else if (h > 6) c = [168, 164, 180];
      else if (h > 2.2) c = PB || [134, 204, 100];
      img.data.set([...c, 255], (pz * n + px) * 4);
    }
    ctx.putImageData(img, 0, 0);
    ctx.fillStyle = '#2f8a3c'; for (const t of L.TREES) { ctx.beginPath(); ctx.arc((t.x + L.SIZE / 2) * BASE, (t.z + L.SIZE / 2) * BASE, 2.2 * t.s, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8a5a30'; for (const b of L.BRIDGES) ctx.fillRect((b.x - L.BRIDGE_LEN / 2 + L.SIZE / 2) * BASE, (b.z - 1.4 + L.SIZE / 2) * BASE, L.BRIDGE_LEN * BASE, 2.8 * BASE);
    ctx.fillStyle = '#c9c4d2'; for (const s of L.STONES) { ctx.beginPath(); ctx.arc((s.x + L.SIZE / 2) * BASE, (s.z + L.SIZE / 2) * BASE, 1.6, 0, 7); ctx.fill(); }
    return cv;
  }
  /** Canvas pixels per metre. */
  get scale() { return BASE * this.zoom / 2 * (this.cv.width < 160 ? 0.75 : 1); }
  /** (25/12, turn 158) On a small screen the canvas is drawn as large as it is shown: pressed together from 220 px its names were 5 px high. */
  fit() { const n = Math.round(this.cv.clientWidth); if (n > 60 && n !== this.cv.width && n <= 220) this.cv.width = this.cv.height = n; }
  toWorld(px, py) { const s = this.scale; return [this.cx + (px - this.cv.width / 2) / s, this.cz + (py - this.cv.height / 2) / s]; }
  toMap(x, z) { const s = this.scale; return [this.cv.width / 2 + (x - this.cx) * s, this.cv.height / 2 + (z - this.cz) * s]; }
  /** Plans a route; returns false (and keeps the old one) when the spot cannot be reached. */
  travelTo(x, z) {
    const goal = snap(x, z, 1);
    const path = goal ? findPath(this.px, this.pz, goal.x, goal.z) : null;
    if (!path) { this.flash = performance.now(); return false; }
    this.route = path; this.onTravel(path);
    return true;
  }
  clearRoute() { this.route = null; }
  draw(player, yaw, markers) {
    const { ctx, cv } = this; this.px = player.x; this.pz = player.z; this.cx = player.x; this.cz = player.z;
    const s = this.scale, w = cv.width, h = cv.height;
    const far = (L.REGIONS[L.NAME].palette || {}).far;      // (12/12) beyond the edge of the map: the land's own far colour (it was the village's green in the desert, the cave, the sky…)
    ctx.fillStyle = L.isSea() ? '#48b2e2' : far != null ? '#' + far.toString(16).padStart(6, '0') : '#46965a'; ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.bg, w / 2 - (player.x + L.SIZE / 2) * s, h / 2 - (player.z + L.SIZE / 2) * s, L.SIZE * s, L.SIZE * s);
    if (this.route) { ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); this.route.forEach((p, i) => { const [mx, my] = this.toMap(p.x, p.z); if (i) ctx.lineTo(mx, my); else ctx.moveTo(mx, my); }); ctx.stroke(); ctx.setLineDash([]); }
    ctx.font = '700 10px sans-serif'; ctx.textAlign = 'center';
    // (26/11) the hunting grounds: a ring, the icon and the level, the ground of the hero's level in gold ("where do I go to fight?")
    // (13/12, turn 115, "bản đồ nhỏ dày biểu tượng") every name used to be written, one over the other. Now a name is written only where
    // it does not cover a name already written: the ground of the hero's level first, then the grounds near her level, the landmarks from
    // the nearest outwards, then the other grounds (which keep their ring). Far chests and other small marks are no longer pushed to the
    // edge of the map: only the marks that say "go here" (quest, lesson, boss, letter) are.
    const labels = [];
    for (const z of ZONES[L.NAME] || []) { const [mx, my] = this.toMap(z.x, z.z), r = z.r * s, lv = (MONSTERS[z.kind] || {}).level || 1, mine = this.level && lv === this.level; if (mx < -r || my < -r || mx > w + r || my > h + r) continue;
      const near = !this.level || Math.abs(lv - this.level) <= 2;
      ctx.lineWidth = mine ? 2.5 : near ? 1.5 : 1; ctx.strokeStyle = mine ? '#ffc21a' : near ? 'rgba(200,40,40,.75)' : 'rgba(200,40,40,.4)'; ctx.fillStyle = mine ? 'rgba(255,200,40,.18)' : near ? 'rgba(220,60,60,.10)' : 'rgba(220,60,60,.05)'; ctx.beginPath(); ctx.arc(mx, my, Math.max(5, r), 0, 7); ctx.fill(); ctx.stroke();
      labels.push({ x: mx, y: my + 3, text: `${z.icon} Lv ${lv}`, color: '#7a1a1a', rank: mine ? 0 : near ? 1 : 3, d: Math.hypot(z.x - player.x, z.z - player.z) }); }
    // (19/12, turn 132) the gates at the edge of the map (core/world.js GATES): where the road to the next land goes out
    for (const g of gatesOf(L.NAME)) { const [mx, my] = this.toMap(g.x, g.z); if (mx < -30 || my < -10 || mx > w + 30 || my > h + 10) continue; labels.push({ x: mx, y: my + 3, text: `${g.kind === 'boat' ? '⛵' : '🚪'} ${(mapById(g.to) || { vi: g.to }).vi.split(' · ').pop()}`, color: '#1a3a6a', rank: 1.5, d: Math.hypot(g.x - player.x, g.z - player.z) }); }
    for (const l of L.LANDMARKS) { const [mx, my] = this.toMap(l.x, l.z); if (mx < -30 || my < -10 || mx > w + 30 || my > h + 10) continue; labels.push({ x: mx, y: my + 3, text: l.label, color: '#3a2410', rank: 2, d: Math.hypot(l.x - player.x, l.z - player.z) }); }
    ctx.font = '700 10px system-ui, sans-serif'; ctx.textAlign = 'center';
    // (25/12, turn 158) the marks are drawn over the names (a star on 'Square', the arrow of the hero on it): their places are taken before a name is written, and a name that does not fit is tried above and below its spot
    const boxes = [[w / 2 - 9, h / 2 - 9, w / 2 + 9, h / 2 + 9], [w / 2 - 7, 0, w / 2 + 7, 15]];
    for (const m of markers) { let [mx, my] = this.toMap(m.x, m.z); const goal = GOALS.has(m.text) || m.goal, out = mx < 6 || my < 6 || mx > w - 6 || my > h - 6; if (m.small || (out && !goal)) continue; mx = Math.min(w - 9, Math.max(9, mx)); my = Math.min(h - 9, Math.max(9, my)); const r = m.text === '•' ? 3 : 7; boxes.push([mx - r, my - r, mx + r, my + r]); }
    for (const lb of labels.sort((a, c) => a.rank - c.rank || a.d - c.d)) {
      const half = ctx.measureText(lb.text).width / 2 + 2, y0 = lb.y; let box = null; if (lb.x > 0 && lb.x < w) lb.x = Math.min(w - half - 1, Math.max(half + 1, lb.x));
      for (const dy of [0, 15, -13]) { lb.y = y0 + dy; const b = [lb.x - half, lb.y - 10, lb.x + half, lb.y + 3]; if (b[0] < 1 || b[2] > w - 1) break; if (b[1] < 0 || b[3] > h + 1) continue; if (!boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) { box = b; break; } }
      if (!box) continue;
      boxes.push(box); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(lb.text, lb.x, lb.y); ctx.fillStyle = lb.color; ctx.fillText(lb.text, lb.x, lb.y);
    }
    for (const m of markers) {
      if (m.small) { const [sx, sy] = this.toMap(m.x, m.z); if (sx < 0 || sy < 0 || sx > w || sy > h) continue; ctx.fillStyle = m.color; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, 7); ctx.fill(); ctx.stroke(); continue; }
      let [mx, my] = this.toMap(m.x, m.z); const goal = GOALS.has(m.text) || m.goal, out = mx < 6 || my < 6 || mx > w - 6 || my > h - 6;
      if (out && !goal) continue;
      if (m.text === '•') { ctx.fillStyle = m.color || '#7fd0ff'; ctx.strokeStyle = 'rgba(40,60,90,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mx, my, 3, 0, 7); ctx.fill(); ctx.stroke(); continue; }      // a word bubble: a small dot (there are fifteen of them in the village)
      mx = Math.min(w - 9, Math.max(9, mx)); my = Math.min(h - 9, Math.max(9, my)); const rad = goal ? 7.5 : 6;
      ctx.fillStyle = m.color || '#ffd23c'; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx, my, rad, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2a10'; ctx.font = goal ? '800 11px sans-serif' : '800 9px sans-serif'; ctx.fillText(m.text, mx, my + (goal ? 4 : 3));
    }
    const dx = Math.sin(yaw), dz = Math.cos(yaw);         // facing direction on the map (north up)
    ctx.fillStyle = '#e8302a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(w / 2 + dx * 10, h / 2 + dz * 10); ctx.lineTo(w / 2 - dx * 6 - dz * 6, h / 2 - dz * 6 + dx * 6); ctx.lineTo(w / 2 - dx * 2.5, h / 2 - dz * 2.5); ctx.lineTo(w / 2 - dx * 6 + dz * 6, h / 2 - dz * 6 - dx * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2410'; ctx.font = '800 12px sans-serif'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeText('N', w / 2, 13); ctx.fillText('N', w / 2, 13);
    if (this.flash && performance.now() - this.flash < 500) { ctx.strokeStyle = '#e8302a'; ctx.lineWidth = 5; ctx.strokeRect(2, 2, w - 4, h - 4); }
  }
}
