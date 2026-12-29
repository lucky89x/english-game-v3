// The world of twelve maps (ten until 26/11) joined by portals (24/11, docs/THE_GIOI_10_MAP.md). Pure rules, tested in node:
// which maps exist, which roads join them, what the child still needs for a road, and where each portal stands.
// Three maps are built (village, harbor, forest); the other seven are listed so the world map and the portals can show them as
// "coming soon" and the roads are in place when the maps arrive.

/** no: the map number (Unit no. of the grade book); region: the layout key; lv: the level range of the owner's plan
 *  (24/11: the last two maps were stretched so the top is level 70 = every rank of one skill element, see core/progress.js; what a child reads is levelsOf()); at: the foot of the land in the
 *  picture assets/ui/world_map.webp (fractions of its width and height): its plate stands there. The picture is made FROM these numbers (tools/worldmap): change one, make it again.
 *  The monsters of the built maps still use the old levels until they are re-balanced to these numbers. */
export const MAPS = [
  { no: 1, id: 'village', region: 'village', vi: 'Làng Khởi Đầu', en: 'Starter Village', lv: [1, 5], built: true, at: [0.385, 0.885] },
  { no: 2, id: 'harbor', region: 'harbor', vi: 'Biển cả · Cảng Mặt Trời', en: 'Sunny Harbour', lv: [5, 10], built: true, at: [0.13, 0.89] },
  { no: 3, id: 'forest', region: 'forest', vi: 'Rừng xanh · Rừng Ký Ức', en: 'Forest of Memories', lv: [10, 20], built: true, at: [0.63, 0.89] },
  { no: 4, id: 'desert', region: 'desert', vi: 'Sa mạc cát vàng', en: 'Golden Desert', lv: [15, 25], built: true, at: [0.87, 0.885] },
  { no: 5, id: 'mountain', region: 'mountain', vi: 'Núi tuyết', en: 'Snowy Peaks', lv: [20, 30], built: true, at: [0.65, 0.605] },
  { no: 7, id: 'sky', region: 'sky', vi: 'Vương quốc trên trời', en: 'Sky Kingdom', lv: [35, 45], built: true, at: [0.145, 0.6] },
  { no: 6, id: 'ruins', region: 'ruins', vi: 'Khu di tích cổ', en: 'Ancient Ruins', lv: [25, 35], built: true,      // (26/11) the ruins are land 6 and the sky land 7: the order of the levels (and of the units)
    at: [0.4, 0.6] },
  // (26/11, turn 63) maps 8-12 are built on the frame of maps 4-7; five levels each up to the top level, 70. The Future City and the
  // Dream Kingdom are the user's two new lands (12 lands = the 12 units of a school year).
  { no: 8, id: 'fairy', region: 'fairy', vi: 'Đảo thần tiên', en: 'Fairy Isle', lv: [45, 50], built: true, at: [0.115, 0.315] },
  { no: 9, id: 'volcano', region: 'volcano', vi: 'Thung lũng núi lửa', en: 'Volcano Valley', lv: [50, 55], built: true, at: [0.335, 0.32] },
  { no: 10, id: 'crystal', region: 'crystal', vi: 'Hang tinh thể', en: 'Crystal Cave', lv: [55, 60], built: true, at: [0.55, 0.315] },
  { no: 11, id: 'city', region: 'city', vi: 'Thành phố tương lai', en: 'Future City', lv: [60, 65], built: true, at: [0.77, 0.315] },
  { no: 12, id: 'dream', region: 'dream', vi: 'Vương quốc mộng mơ', en: 'Dream Kingdom', lv: [65, 70], built: true, at: [0.885, 0.58] },
];
export const mapById = (id) => MAPS.find((m) => m.id === id) || null;
export const mapNo = (id) => (mapById(id) || {}).no || 0;

/** Roads between maps (they work both ways once open). `need` names a condition below; `built: false` when a map at an end does not exist yet. */
export const ROADS = [
  { a: 'village', b: 'forest', need: 'forest' },
  { a: 'village', b: 'harbor', need: 'sea' },
  { a: 'harbor', b: 'forest', need: 'coast' },      // the coast road of the plan (2-3): not walkable yet, both maps are reached from the village
  { a: 'forest', b: 'desert', need: 'desert' },
  { a: 'desert', b: 'mountain', need: 'mountain' },
  { a: 'mountain', b: 'ruins', need: 'ruins' },
  { a: 'ruins', b: 'sky', need: 'sky' },
  { a: 'mountain', b: 'sky', need: 'sky' },
  { a: 'sky', b: 'fairy', need: 'fairy' },
  { a: 'fairy', b: 'volcano', need: 'volcano' },
  { a: 'mountain', b: 'volcano', need: 'volcano' },
  { a: 'volcano', b: 'crystal', need: 'crystal' },
  { a: 'crystal', b: 'city', need: 'city' },
  { a: 'city', b: 'dream', need: 'dream' },
];

/** (25/12) The line of a road on the picture of the world map: n + 1 points (fractions of the picture), from the foot of one land to the foot of the other.
 *  BENDS: how far its middle is pulled aside ([right, down]). The picture paints the land roads along these same lines (tools/worldmap). */
const BENDS = { 'village-forest': [0, 0.06], 'village-harbor': [0, 0.07], 'forest-desert': [0, 0.07], 'desert-mountain': [-0.06, 0.04], 'mountain-ruins': [0, 0.07], 'ruins-sky': [0, 0.05], 'mountain-sky': [0, 0.12], 'sky-fairy': [-0.09, 0], 'fairy-volcano': [0, 0.07], 'mountain-volcano': [0, -0.06], 'volcano-crystal': [0, 0.07], 'crystal-city': [0, 0.07], 'city-dream': [0.03, -0.07] };
export function roadCurve(r, n = 24) {
  const a = mapById(r.a).at, b = mapById(r.b).at, d = BENDS[r.a + '-' + r.b] || [0, 0], c = [(a[0] + b[0]) / 2 + d[0], (a[1] + b[1]) / 2 + d[1]];
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = 1 - t; return [0, 1].map((k) => q * q * a[k] + 2 * q * t * c[k] + t * t * b[k]); });
}

/** (25/12) The land that lies beside `id` on the picture in the direction [dx, dy] (the arrow keys of the world map); `id` itself when there is none. */
export function besideLand(id, [dx, dy]) {
  const o = mapById(id).at; let best = id, far = Infinity;
  for (const m of MAPS) { const x = m.at[0] - o[0], y = m.at[1] - o[1], on = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (m.id === id || on < 0.1 || off > on * 1.2) continue; const d = on + off * 2; if (d < far) { far = d; best = m.id; } }
  return best;
}

/** The conditions: what is missing (an array of Vietnamese lines; empty = open). */
const f = (p) => (p && p.flags) || {};
const need = (p, flag, bossVi, level, landVi) => { const m = []; if (!f(p)[flag]) m.push(`Đánh bại ${bossVi}.`); if (!(p && p.stats && p.stats.level >= level && p.gates && p.gates[level])) m.push(`Lên cấp ${level} (cấp cao nhất của ${landVi}) và qua bài thi của Cú Mèo.`); return m; };
export const CONDITIONS = {
  forest: (p) => { const m = []; if (!f(p).forest_open) m.push('Giúp Tom và Ben ở quảng trường để nhận huy hiệu Người Giữ Chữ.'); if (!(p && p.stats && p.stats.level >= 10 && p.gates && p.gates[10])) m.push('Lên cấp 10 ở Biển cả (cấp 5–10) và qua bài thi của Cú Mèo để vào Rừng Ký Ức (cấp 10–20).'); return m; },
  sea: (p) => { const m = []; if (!f(p).boss1) m.push('Đánh bại Vua Slime ở Đồng Hoang.'); if (!(p && p.stats && p.stats.level >= 5 && p.gates && p.gates[5])) m.push('Lên cấp 5 (cấp cao nhất của làng) và qua cổng ôn tập của Cú Mèo để mở Biển cả (cấp 5–10).'); return m; },
  coast: () => ['Con đường ven biển chưa làm xong: đi qua Làng.'],
  // (26/11) maps 4-7: the boss of the land before, its top level and the owl's exam at that level
  desert: (p) => need(p, 'boss2', 'Golem Cổ ở Rừng Ký Ức', 20, 'Rừng Ký Ức'),
  mountain: (p) => need(p, 'boss5', 'Rồng Cát ở Sa mạc', 25, 'Sa mạc'),
  ruins: (p) => need(p, 'boss6', 'Rồng Băng ở Núi tuyết', 30, 'Núi tuyết'),
  sky: (p) => need(p, 'boss7', 'Người Khổng Lồ Đá ở Di tích', 35, 'Di tích cổ'),
  fairy: (p) => need(p, 'boss8', 'Rồng Mặt Trời ở Vương quốc trên trời', 45, 'Vương quốc trên trời'),      // (26/11, turn 63) maps 8-12
  volcano: (p) => need(p, 'boss9', 'Nữ hoàng Gai ở Đảo thần tiên', 50, 'Đảo thần tiên'),
  crystal: (p) => need(p, 'boss10', 'Người Khổng Lồ Dung Nham ở Núi lửa', 55, 'Thung lũng núi lửa'),
  city: (p) => need(p, 'boss11', 'Rồng Pha Lê ở Hang tinh thể', 60, 'Hang tinh thể'),
  dream: (p) => need(p, 'boss12', 'Người Máy Canh Gác ở Thành phố tương lai', 65, 'Thành phố tương lai'),
  later: () => ['Vùng đất này còn chìm trong Gió Đen. Sắp mở!'],
};
export const roadBetween = (a, b) => ROADS.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a)) || null;
/** The maps joined to this one by a road (any state). */
export const neighbours = (id) => ROADS.filter((r) => r.a === id || r.b === id).map((r) => (r.a === id ? r.b : r.a));
/** Can the child go from this map to that one? { ok, missing[], built } — the admin goes anywhere that is built. */
/** The levels a land is really played at: it starts where the land before it ends (the desert's list says 15, but the forest goes up to 20). */
export const levelsOf = (m) => { const prev = MAPS.find((x) => x.no === m.no - 1); return [Math.max(m.lv[0], prev ? prev.lv[1] : 1), m.lv[1]]; };
export function canGo(profile, from, to) {
  const m = mapById(to), r = roadBetween(from, to);
  if (!m || !r) return { ok: false, missing: ['Không có đường nối.'], built: !!(m && m.built) };
  if (!m.built || !(mapById(from) || {}).built) return { ok: false, missing: ['Vùng đất này còn chìm trong Gió Đen. Sắp mở!'], built: false };
  if (profile && profile.admin) return { ok: true, missing: [], built: true };
  if (m.no < mapById(from).no) return { ok: true, missing: [], built: true };      // (02/12, review bug 27) the way BACK to an earlier map is always open: a very old save could stand in the forest below the level its gate asked
  const missing = (CONDITIONS[r.need] || CONDITIONS.later)(profile);
  return { ok: !missing.length, missing, built: true };
}
/** (25/12) The lands the child can walk to: a search over the roads that are open, from the village and from the land they stand in. Returns Map(land -> the land before it on the way
 *  from `from`, null for the starts). It ends for every save, also for one whose conditions do not follow each other. (29/12) Only roads that have a GATE count: the coast road
 *  from the forest to the harbour has none, and the map must not send the child to a way she cannot walk. */
function reach(profile, starts) {
  const seen = new Map(starts.filter((id) => mapById(id)).map((id) => [id, null])), queue = [...seen.keys()];
  for (const at of queue) for (const n of neighbours(at)) if (!seen.has(n) && gateTo(at, n) && canGo(profile, at, n).ok) { seen.set(n, at); queue.push(n); }
  return seen;
}
export const openLands = (profile, here = 'village') => new Set(reach(profile, ['village', here]).keys());
/** Has the child opened this map? Used to light it on the world map. */
export const opened = (profile, id) => openLands(profile).has(id);
/** The lands on the way from `here` to `id` over open roads, both ends included; null when there is no open way. */
export function wayTo(profile, here, id) {
  const from = reach(profile, [here]); if (!from.has(id)) return null;
  const out = []; for (let at = id; at; at = from.get(at)) out.unshift(at); return out;
}
/** The next stage of the journey: the furthest land that is open; for a child who already stands there, the first land still shut (null at the end of the world). */
export function goalLand(profile, here) {
  const open = openLands(profile, here), list = MAPS.filter((m) => m.built).sort((a, b) => a.no - b.no), top = list.filter((m) => open.has(m.id)).pop(), shut = list.find((m) => !open.has(m.id) && m.no > (top ? top.no : 0));
  if (top && top.id !== here && top.no > mapNo(here)) return top.id;
  return shut ? shut.id : null;
}
/** Everything the world map says about the lands, in the order of their numbers: { id, no, vi, en, at, levels, state: 'here' | 'open' | 'lock' | 'soon', goal, way: the lands to walk through, both ends included (null: no way yet),
 *  before: the land that must be opened first (null: this one is next), missing: what the road asks }. */
export function landStates(profile, here) {
  const open = openLands(profile, here), goal = goalLand(profile, here);
  return [...MAPS].sort((a, b) => a.no - b.no).map((m) => {
    const state = !m.built ? 'soon' : m.id === here ? 'here' : open.has(m.id) ? 'open' : 'lock', row = { id: m.id, no: m.no, vi: m.vi.split(' · ').pop(), en: m.en, at: m.at, levels: levelsOf(m), state, goal: m.id === goal, way: null, before: null, missing: [] };
    if (state === 'open') row.way = wayTo(profile, here, m.id);
    if (state === 'lock') {          // what its road asks belongs to the land before it (its guard, its top level): while that land is shut too, it has to be opened first
      const prev = MAPS.find((x) => x.no === m.no - 1), from = neighbours(m.id).map(mapById).filter((x) => x && x.built && x.no < m.no).map((x) => canGo(profile, x.id, m.id)).find((c) => c.missing.length);
      row.missing = from ? from.missing : []; if (prev && !open.has(prev.id)) row.before = prev.id;
      if (!row.before) { const ways = neighbours(m.id).filter((n) => gateTo(n, m.id)).map((n) => wayTo(profile, here, n)).filter(Boolean).sort((a, b) => a.length - b.length); if (ways[0]) row.way = [...ways[0], m.id]; }
    }
    return row;
  });
}

/**
 * (18/12, turn 131, "hướng 2" chosen by the owner: no more portals in the middle of a map) GATES at the edge of every map, one for
 * each road: the road of the map runs out to an arch at the rim, the board names the land beyond, and the child simply WALKS through
 * (a short fade, then they stand just inside the gate of the other map that leads back). A locked road says what is still missing.
 * Maps 4-12: the gate to the land the child comes from is in the south, at the end of the old entrance road (the old portal stood
 * at 0, 64); the gate to the next land in the north; side roads east or west (spots measured on the rim: walkable, flat once the
 * gate is kept flat by core/regions/lands.js, far from hunting grounds and landmarks). The first maps keep their places: the forest
 * gate of the village, the river bank south of the village dock (the dock itself is a fishing spot) and the harbour pier (a boat: E to sail), the forest's gate home and a new trail west to
 * the desert. Every gate: { to, x, z, r, a: the outward direction (the arch faces it), kind: 'walk' | 'boat', arrive: [x, z] }; own: the map has its own
 * gate there already (the wooden Forest Gate of the village and of the forest), so no stone arch is drawn.
 */
export const RIM = { lands: 76, forest: 86 };
export const GATE_DEG = {
  desert: { forest: 0, mountain: -170 }, mountain: { desert: 0, ruins: 180, sky: -100, volcano: 140 }, ruins: { mountain: -10, sky: -160 },
  sky: { ruins: 0, mountain: 80, fairy: 180 }, fairy: { sky: 0, volcano: 180 }, volcano: { fairy: 0, mountain: -80, crystal: 180 },
  crystal: { volcano: 0, city: 180 }, city: { crystal: 0, dream: 180 }, dream: { city: 0 }, forest: { desert: -60 },
};
const rimGate = (to, deg, rim) => { const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), r6 = (v) => Math.round(v * 100) / 100; return { to, x: r6(s * rim), z: r6(c * rim), r: 2.6, a, kind: 'walk', rim: true, arrive: [r6(s * (rim - 8)), r6(c * (rim - 8))] }; };
export const GATES = {
  village: [{ to: 'forest', x: -30, z: -41.4, r: 2.6, a: Math.PI, kind: 'walk', own: true, arrive: [-29.5, -36.4] }, { to: 'harbor', x: 17.79, z: 13, r: 2.4, a: Math.PI / 2, kind: 'boat', arrive: [17.79, 13] }],
  harbor: [{ to: 'village', x: 46, z: 2, r: 2.4, a: Math.PI / 2, kind: 'boat', arrive: [40, 2] }],
  forest: [{ to: 'village', x: -30, z: 57.5, r: 2.6, a: 0, kind: 'walk', own: true, arrive: [-30, 49] }, rimGate('desert', GATE_DEG.forest.desert, RIM.forest)],
};
for (const [id, list] of Object.entries(GATE_DEG)) if (id !== 'forest') GATES[id] = Object.entries(list).map(([to, deg]) => rimGate(to, deg, RIM.lands));
export const gatesOf = (region) => GATES[region] || [];
/** The gate of `region` whose road leads to `to`. */
export const gateTo = (region, to) => gatesOf(region).find((g) => g.to === to) || null;
/** The gate the hero stands in (within its radius, or past a rim gate on its way out), or null. */
export function gateAt(region, x, z) {
  return gatesOf(region).find((g) => {
    if (Math.hypot(x - g.x, z - g.z) < g.r) return true;
    if (!g.rim) return false;
    const out = x * Math.sin(g.a) + z * Math.cos(g.a), side = Math.abs(x * Math.cos(g.a) - z * Math.sin(g.a)), rim = Math.hypot(g.x, g.z);
    return out > rim && side < g.r;      // walked out through the arch
  }) || null;
}
/** Where the hero stands after coming from `from` into `region`: inside the gate that leads back, facing into the map.
 *  { x, z, face: the hero's yaw, cam: the camera's yaw (behind the hero, on the gate's side) } or null (no road: the spawn). */
export function arrivalFrom(region, from) {
  const g = gateTo(region, from); if (!g) return null;
  return { x: g.arrive[0], z: g.arrive[1], face: g.a + Math.PI, cam: g.a };
}
/** Compatibility (24/11 to 17/12 every map had one portal with a list of routes): a gate as a portal with one route. */
export const portalsOf = (region) => gatesOf(region).map((g) => ({ ...g, routes: [g.to] }));
/**
 * (01/12, review bug 25) The camera yaw when the hero arrives at (x, z) without a gate (a save, the spawn): the first of a few views
 * whose line from the hero to the camera keeps clear of every gate. The camera stands at hero + reach * (sin yaw, cos yaw).
 */
export function arrivalYaw(region, x, z, reach = 8.3, yaw0 = 0.25) {
  const clear = (yaw) => gatesOf(region).every((p) => [0.55, 0.8, 1].every((t) => Math.hypot(x + Math.sin(yaw) * reach * t - p.x, z + Math.cos(yaw) * reach * t - p.z) > p.r + 1.5));
  return [yaw0, 1.1, -0.6, 1.7, -1.3, 2.4, -2.0].find(clear) ?? yaw0;
}
export const portalAt = (region, x, z) => { const g = gateAt(region, x, z); return g ? { ...g, routes: [g.to] } : null; };
/** The road of a gate: { to, map, ok, missing }. */
export const routesOf = (profile, region, portal) => portal.routes.map((to) => { const c = canGo(profile, region, to); return { to, map: mapById(to), ...c }; });
