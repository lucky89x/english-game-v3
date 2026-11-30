// Grid A* over the walkable map (1 m cells, 8 directions). Used by minimap click-to-travel.
import { walkable, canStep, onRegionChange } from './layout.js';

const N = 240, OFF = N / 2;          // covers the largest region (24/11: the village now has a play radius of 96 m)
let grid = null, comp = null;
// (30/11, review bug 11) the search's work arrays are kept and only the cells one search touched are wiped: no three large arrays per search
let VER = 0, PATHS = 0, G = null, CAME = null, CLOSED = null; const TOUCHED = [];
onRegionChange(() => { grid = null; comp = null; VER++; });
/** How many searches findPath has run (tests count them: a hero standing still asks for none). */
export const pathCalls = () => PATHS;
function build() {
  grid = new Uint8Array(N * N);
  for (let gz = 0; gz < N; gz++) for (let gx = 0; gx < N; gx++) grid[gz * N + gx] = walkable(gx - OFF + 0.5, gz - OFF + 0.5, 0.55) ? 1 : 0;
  // (29/11) islands of walkable cells (8 directions, no corner cutting): a goal on another island is answered at once. Before, a goal
  // fenced in behind Ben's stall made the quest trail search the whole map twice a second (about a second each): the game stuttered.
  comp = new Int32Array(N * N).fill(-1); let id = 0; const st = [];
  for (let i = 0; i < N * N; i++) {
    if (!grid[i] || comp[i] >= 0) continue;
    comp[i] = id; st.push(i);
    while (st.length) {
      const c = st.pop(), x = c % N, z = (c / N) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
        const ni = nz * N + nx; if (!grid[ni] || comp[ni] >= 0) continue;
        if (dx && dz && (!grid[z * N + nx] || !grid[nz * N + x])) continue;
        comp[ni] = id; st.push(ni);
      }
    }
    id++;
  }
}
const compAt = (x, z) => { const [gx, gz] = cellOf(x, z); return gx >= 0 && gz >= 0 && gx < N && gz < N ? comp[gz * N + gx] : -1; };
const cx = (g) => g - OFF + 0.5;
export function cellOf(x, z) { return [Math.floor(x + OFF), Math.floor(z + OFF)]; }
export function isReachableCell(x, z) { if (!grid) build(); const [gx, gz] = cellOf(x, z); return gx >= 0 && gz >= 0 && gx < N && gz < N && grid[gz * N + gx] === 1; }

/** Nearest walkable cell centre within `radius` metres, or null. */
export function snap(x, z, radius = 3) {
  if (!grid) build();
  let best = null, bd = 1e9;
  for (let dz = -radius; dz <= radius; dz++) for (let dx = -radius; dx <= radius; dx++) {
    const px = Math.floor(x) + dx + 0.5, pz = Math.floor(z) + dz + 0.5;
    if (isReachableCell(px, pz)) { const d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz }; } }
  }
  return best;
}

/** (29/11) Nearest walkable cell within `radius` m of (x, z) that is on the same island as (fx, fz): for goals that stand inside
 *  or behind something (a merchant behind the stall), so the trail leads to the side one can reach. Null when none is near. */
export function snapNear(x, z, radius, fx, fz) {
  if (!grid) build();
  const s = snap(fx, fz, 2); if (!s) return snap(x, z, radius);
  const want = compAt(s.x, s.z); let best = null, bd = 1e9;
  for (let dz = -radius; dz <= radius; dz++) for (let dx = -radius; dx <= radius; dx++) {
    const px = Math.floor(x) + dx + 0.5, pz = Math.floor(z) + dz + 0.5;
    if (isReachableCell(px, pz) && compAt(px, pz) === want) { const d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz }; } }
  }
  return best;
}

/** A* path [{x, z}, ...] from a to b, or null when b is in water, in a solid or cut off. */
export function findPath(ax, az, bx, bz) {
  if (!grid) build();
  const s = snap(ax, az, 2), t = snap(bx, bz, 0);
  if (!s || !t) return null;
  if (compAt(s.x, s.z) !== compAt(t.x, t.z)) return null;      // another island: no search needed
  const [sx, sz] = cellOf(s.x, s.z), [tx, tz] = cellOf(t.x, t.z);
  const start = sz * N + sx, goal = tz * N + tx; PATHS++;
  if (!G) { G = new Float32Array(N * N).fill(Infinity); CAME = new Int32Array(N * N).fill(-1); CLOSED = new Uint8Array(N * N); }
  const g = G, came = CAME, closed = CLOSED, touched = TOUCHED; touched.length = 0;
  const heap = [];
  const push = (i, f) => { heap.push([f, i]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let p = 0; for (;;) { let m = p; const l = 2 * p + 1, r = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === p) break; [heap[p], heap[m]] = [heap[m], heap[p]]; p = m; } } return top; };
  g[start] = 0; touched.push(start); push(start, 0);
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (heap.length) {
    const [, cur] = pop();
    if (cur === goal) break;
    if (closed[cur]) continue;
    closed[cur] = 1;
    const x = cur % N, z = (cur / N) | 0;
    for (const [dx, dz] of DIRS) {
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const ni = nz * N + nx;
      if (!grid[ni] || closed[ni]) continue;
      if (dx && dz && (!grid[z * N + nx] || !grid[nz * N + x])) continue;          // no corner cutting
      if (!canStep(cx(x), cx(z), cx(nx), cx(nz), 0.3)) continue;      // (26/11) the way the hero walks, like the hero's own step: a cliff no longer counts as a road because one can jump DOWN it
      const ng = g[cur] + (dx && dz ? 1.414 : 1);
      if (ng < g[ni]) { if (g[ni] === Infinity) touched.push(ni); g[ni] = ng; came[ni] = cur; push(ni, ng + Math.hypot(nx - tx, nz - tz)); }
    }
  }
  let out = null;
  if (came[goal] !== -1 || goal === start) { out = []; for (let c = goal; c !== -1; c = came[c]) out.push({ x: cx(c % N), z: cx((c / N) | 0) }); out.reverse(); }
  for (const i of touched) { g[i] = Infinity; came[i] = -1; closed[i] = 0; }
  return out;
}

/** (30/11, review bug 11) The quest trail's way to its goal, kept between frames. Before, the trail searched again every 0.6 s even
 *  while the hero stood still (7-110 ms each time: a steady stutter). Now a search runs only when the goal changes, when the map is
 *  built again, or when the hero has left the way found before by more than OFF metres (and then at most every 0.6 s); as the hero
 *  walks along the way, the part behind is simply cut off. No way there (water between): the straight line stays, and the search is
 *  tried again only after the hero has moved. Pure, so node tests can count the searches. */
export class TrailPlan {
  constructor() { this.key = ''; this.ver = -1; this.path = null; this.found = false; this.wait = 0; this.at = null; this.line = null; this.lineAt = null; this.cut = 0; }
  /** from, goal: {x, z}; key names the goal. Returns { line, changed }: the way from the hero to the goal, and whether it differs from the last call. */
  update(dt, from, goal, key) {
    this.wait -= dt;
    let fresh = key !== this.key || this.ver !== VER, cut = this.cut;
    if (!fresh && this.found) {
      let bd = 1e9; cut = 0;
      for (let i = 0; i < this.path.length; i++) { const d = Math.hypot(this.path[i].x - from.x, this.path[i].z - from.z); if (d <= bd) { bd = d; cut = i; } }
      if (bd > TrailPlan.OFF && this.wait <= 0) fresh = true;
    } else if (!fresh) fresh = this.wait <= 0 && Math.hypot(from.x - this.at.x, from.z - this.at.z) > TrailPlan.OFF;
    if (fresh) {
      if (!grid) build();
      this.key = key; this.ver = VER; this.at = { x: from.x, z: from.z }; this.wait = 0.6; cut = 0; this.line = null;
      const t = snapNear(goal.x, goal.z, 6, from.x, from.z) || snap(goal.x, goal.z, 4), p = t ? findPath(from.x, from.z, t.x, t.z) : null;      // the reachable side of the goal
      this.found = !!p; this.path = p || [{ x: from.x, z: from.z }, { x: goal.x, z: goal.z }];
      if (!p) this.wait = 4;
    }
    const moved = !this.lineAt || Math.hypot(from.x - this.lineAt.x, from.z - this.lineAt.z) > 0.3;
    if (this.line && !moved && cut === this.cut) return { line: this.line, changed: false };
    this.cut = cut; this.lineAt = { x: from.x, z: from.z };
    this.line = this.found ? [{ x: from.x, z: from.z }, ...this.path.slice(cut + 1)] : [{ x: from.x, z: from.z }, { x: goal.x, z: goal.z }];
    return { line: this.line, changed: true };
  }
}
TrailPlan.OFF = 2.5;

// (21/11) the quest trail's dots (game/trail.js), pure so node tests can check them
const MAX = 70, GAP = 1.15;

/** Points every `gap` metres along a polyline [{x,z}], starting `skip` metres from its start. Pure, so tests can check it. */
export function dotsAlong(path, gap = GAP, skip = 1.2, max = MAX) {
  const out = []; if (!path || path.length < 2) return out;
  let need = skip;
  for (let i = 1; i < path.length && out.length < max; i++) {
    const a = path[i - 1], b = path[i], len = Math.hypot(b.x - a.x, b.z - a.z); let at = 0;
    while (need <= len - at && out.length < max) { at += need; const k = at / len; out.push({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }); need = gap; }
    need -= len - at;
  }
  return out;
}
/** Drops the zigzag of the grid path: keeps only the points where the way turns (or every 6th, to follow hills). */
export function simplify(path) {
  if (!path || path.length < 3) return path;
  const out = [path[0]];
  for (let i = 1; i < path.length - 1; i++) {
    const a = out[out.length - 1], b = path[i], c = path[i + 1], d1x = b.x - a.x, d1z = b.z - a.z, d2x = c.x - b.x, d2z = c.z - b.z;
    if (Math.abs(d1x * d2z - d1z * d2x) > 1e-6 || i % 6 === 0) out.push(b);
  }
  out.push(path[path.length - 1]); return out;
}

