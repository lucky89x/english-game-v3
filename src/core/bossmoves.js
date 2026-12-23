// (23/12, point 38 of docs/RA_SOAT_MAT_TRE_EM.md) Until now every guard fought the same way: it walked up, bit, and threw three balls every 3.6 s.
// The guards of maps 4-12 (boss5 … boss13) have ONE move of their own each, out of five kinds that share this code:
//   ring    a circle on the ground shows where it will strike: walk out of it (Sand Dragon once, Magma Titan three times running)
//   wave    a low wide wave runs out from the guard: jump over it or roll through it (Ice Dragon; the Crystal Dragon's comes twice, like an echo)
//   shade   the whole arena will burn: run into the cool circle (Sun Dragon)
//   helpers two small helpers walk up; one blow stops each (Thorn Queen)
//   sign    it hides behind a wall; standing on the right word on the ground opens it (Stone Giant, Iron Warden, Lord Hush)
// Pure rules, tested in node (tests/game_bossmoves.test.mjs); game/bossmoves.js draws what `step` reports and takes the health away.
//
// The rules of fairness:
//   - a visible sign at least 1.2 s before anything can hurt; a child who heeds it is not hurt at all, and after `shade` and `sign` the guard
//     stands dazed for a moment: a move read well is a gift;
//   - never harder than before: a move takes the PLACE of balls (`skip` seconds without them) and, while it is being shown, of bites. For a child who
//     does not dodge, the damage per minute stays within a tenth of what it was, near the guard and far from it (measured in the test);
//   - nothing starts or goes on while a question or a panel is open, behind a WORD shield, in a safe place or while the guard is stunned.

/** Seconds between two volleys of a guard, and between two bites (game/combat.js); a ball hurts like BALL of the guard's attack. */
export const VOLLEY = 3.6, BITE = 1.1, BALL = 0.7;
/** Seconds of fighting before the first move, and after a move that was broken off. */
export const FIRST = 5, AGAIN = 3;
/** share: the hurt of one strike, counted in balls. every: seconds between the end of a move and the next one. say / vi: what the child is told. */
export const MOVES = {
  boss5: { kind: 'ring', sign: [1.6], r: 2.6, share: 1, every: 13, say: 'Leave the circle!', vi: 'Rồng Cát sắp đánh vào vòng tròn trên mặt đất: chạy ra ngoài vòng!' },
  boss6: { kind: 'wave', sign: [1.5], speed: 6, reach: 14, share: 1, every: 13, say: 'A cold wave! Jump!', vi: 'Sóng lạnh tràn tới: bấm phím cách để nhảy qua, hoặc K để lăn qua!' },
  boss7: { kind: 'sign', sign: [1.4], hide: 6, dist: 4.5, words: [['STAND HERE']], every: 24, daze: 3, say: 'Stand on the light!', vi: 'Nó nấp sau tường đá, đánh vào chỉ đau một nửa: đứng lên chỗ có ánh sáng để tường vỡ!' },
  boss8: { kind: 'shade', sign: [2.8], r: 2.2, dist: 6, reach: 18, share: 1.2, every: 17, daze: 2.5, say: 'Run into the shade!', vi: 'Mặt trời sắp giáng xuống cả đấu trường: chạy vào vòng bóng mát màu xanh!' },
  boss9: { kind: 'helpers', sign: [1.5], n: 2, share: 0.6, life: 12, every: 15, say: 'Two little plants are coming!', vi: 'Nữ hoàng Gai gọi hai mầm gai nhỏ: đánh mỗi mầm một cái là tan!' },
  boss10: { kind: 'ring', sign: [1.6, 1.3, 1.3], r: 2.4, share: 0.45, every: 17, say: 'Three circles! Keep moving!', vi: 'Ba vòng lửa nối nhau, mỗi vòng nhắm vào chỗ con đang đứng: cứ chạy đi, đừng dừng!' },
  boss11: { kind: 'wave', sign: [1.5, 1.4], speed: 6, reach: 14, share: 0.7, every: 18, say: 'A wave and its echo! Jump twice!', vi: 'Sóng pha lê có tiếng vọng: tràn ra HAI lần, nhảy (phím cách) hoặc lăn (K) hai lần!' },
  boss12: { kind: 'sign', sign: [1.4], hide: 7, dist: 4.5, words: [['OFF', '!ON']], every: 26, daze: 3, say: 'Turn its shield off!', vi: 'Nó bật khiên thép, đánh vào chỉ đau một nửa: đứng lên đúng công tắc để TẮT khiên!' },
  boss13: { kind: 'sign', sign: [1.4], hide: 10, dist: 4, words: 'kind', every: 26, daze: 4, say: 'It is too loud… Leave me alone.', vi: 'Ông ấy bịt tai, trốn trong gió. Đứng lần lượt lên các từ cho thành một câu tử tế, gió sẽ tan.' },
};
/** Behind its wall (`sign`) a guard takes half and bites and throws a little more slowly, so a child who never finds the word is not worse off. */
export const HIDE = { guard: 0.5, pace: 0.75 };
/** How near the middle of a word the hero must stand. */
export const STEP_ON = 1.35;
/** How far over the ground the hero has to be to clear a wave. */
export const CLEAR = 0.4;

const rest = (wait) => ({ phase: 'rest', wait, t: 0, k: 0, hold: false, pace: 1, guard: 1, skip: 0, spots: [], waves: [], next: 0, on: -1 });
export const fresh = () => rest(FIRST);
/** Total hurt of a move for a child who stands still, in balls. */
export const weight = (d) => (d.kind === 'sign' ? 0 : d.share * (d.kind === 'helpers' ? d.n : d.sign.length));

/** n places round the hero, dist away, that can be walked to straight, not under the guard and apart from each other. null when there is no room. */
export function placesFor(n, dist, c) {
  const out = [], a0 = c.rnd() * Math.PI * 2;
  for (const dd of [dist, dist * 0.8, dist * 1.2]) for (let i = 0; i < 16 && out.length < n; i++) {
    const a = a0 + i * 2.399963, x = c.hx + Math.sin(a) * dd, z = c.hz + Math.cos(a) * dd; let ok = Math.hypot(x - c.bx, z - c.bz) > 2.2 && out.every((o) => Math.hypot(o.x - x, o.z - z) > STEP_ON * 2 + 0.3);
    for (let s = 1; ok && s <= 6; s++) ok = c.ok(c.hx + (x - c.hx) * s / 6, c.hz + (z - c.hz) * s / 6);
    if (ok) out.push({ x, z });
  }
  return out.length === n ? out : null;
}
/** The words of a `sign` move: [{ word, order }] with order -1 for a word that opens nothing. kind: the list of kind sentences. */
export function wordsFor(d, c) {
  const list = d.words === 'kind' ? c.kind : d.words, w = list[Math.floor(c.rnd() * list.length) % list.length]; let k = 0;
  return w.map((t) => (t[0] === '!' ? { word: t.slice(1), order: -1 } : { word: t, order: k++ }));
}

/**
 * One frame of a guard's move. d: its entry of MOVES; s: its state (`fresh()`), changed in place; c: { dt, fight, hx, hz (hero), bx, bz (guard),
 * high (metres of the hero over the ground), roll (cannot be hurt now), ok(x, z) walkable, rnd(), kind }.
 * Read from s after it: hold (the guard stands still, no bites, no balls), pace (of bites and balls), guard (share of the damage it takes).
 * Returns what happened, in order:
 *   { ev: 'start' }                       the move begins (s.skip: seconds without balls)
 *   { ev: 'ring', x, z, r, t }            a circle to leave within t seconds; { ev: 'strike', x, z, r } it comes down
 *   { ev: 'charge', x, z, t }             a wave is coming in t seconds; { ev: 'wave', x, z, w } it starts (w.r grows, w.end when it is over)
 *   { ev: 'shade', x, z, r, t }           the cool circle; { ev: 'burn', x, z, r } the arena burns, all but the circle
 *   { ev: 'call', at: [{x,z}], t }        where helpers will stand; { ev: 'helpers', at, share }
 *   { ev: 'hide', spots: [{x,z,word,order}], t }, { ev: 'lit', i }, { ev: 'wrong', i }, { ev: 'open' }, { ev: 'shut' } (nobody opened it)
 *   { ev: 'hit', share }                  the hero is hurt by `share` balls; { ev: 'safe' } heeded in time
 *   { ev: 'end' }, { ev: 'off' }          over; broken off (a question, a word shield, a stun, the hero gone)
 */
export function step(d, s, c) {
  const out = [], over = (wait, daze = 0) => { Object.assign(s, rest(wait)); if (daze) { s.phase = 'daze'; s.t = daze; s.hold = true; } };
  if (s.phase === 'daze') { s.t -= c.dt; if (s.t <= 0) over(s.wait); return out; }
  if (s.phase === 'rest') {
    if (!c.fight) return out;
    s.wait -= c.dt; if (s.wait > 0) return out;
    begin(d, s, c, out); return out;
  }
  if (!c.fight) { over(AGAIN); out.push({ ev: 'off' }); return out; }
  const inside = (x, z, r) => Math.hypot(c.hx - x, c.hz - z) < r, hurt = (hit) => out.push(hit && !c.roll ? { ev: 'hit', share: d.share } : { ev: 'safe' });
  s.t -= c.dt;
  if (s.phase === 'ring' && s.t <= 0) {
    out.push({ ev: 'strike', x: s.x, z: s.z, r: d.r }); hurt(inside(s.x, s.z, d.r)); s.k += 1; s.hold = false;      // after the first circle it fights on under the next ones
    if (s.k < d.sign.length) ring(d, s, c, out); else { over(d.every); out.push({ ev: 'end' }); }
  } else if (s.phase === 'wave') {
    if (s.k < d.sign.length && s.t <= 0) {
      const w = { x: c.bx, z: c.bz, r: 0, met: false, end: false }; s.waves.push(w); out.push({ ev: 'wave', x: w.x, z: w.z, w }); s.k += 1;
      if (s.k < d.sign.length) { s.t = d.sign[s.k]; out.push({ ev: 'charge', x: c.bx, z: c.bz, t: s.t }); } else s.hold = false;
    }
    for (const w of s.waves) { if (w.end) continue; w.r += d.speed * c.dt; if (!w.met && Math.hypot(c.hx - w.x, c.hz - w.z) < w.r) { w.met = true; hurt(!(c.high > CLEAR)); } if (w.r >= d.reach) w.end = true; }
    if (s.k >= d.sign.length && s.waves.every((w) => w.end)) { over(d.every); out.push({ ev: 'end' }); }
  } else if (s.phase === 'shade' && s.t <= 0) {
    const cool = inside(s.x, s.z, d.r), near = inside(c.bx, c.bz, d.reach); out.push({ ev: 'burn', x: s.x, z: s.z, r: d.r }); hurt(!cool && near); over(d.every, cool ? d.daze : 0); out.push({ ev: 'end' });
  } else if (s.phase === 'call' && s.t <= 0) { out.push({ ev: 'helpers', at: s.spots, share: d.share }); over(d.every); out.push({ ev: 'end' }); }
  else if (s.phase === 'sign') {
    const at = s.spots.findIndex((p) => inside(p.x, p.z, STEP_ON));
    if (at !== s.on) { s.on = at; const p = s.spots[at]; if (p && !p.lit) { if (p.order === s.next) { p.lit = true; s.next += 1; out.push({ ev: 'lit', i: at }); } else out.push({ ev: 'wrong', i: at }); } }
    if (s.next >= s.spots.filter((p) => p.order >= 0).length) { out.push({ ev: 'open' }); over(d.every, d.daze); out.push({ ev: 'end' }); }
    else if (s.t <= 0) { out.push({ ev: 'shut' }); over(d.every); out.push({ ev: 'end' }); }
  }
  return out;
}
function ring(d, s, c, out) { s.phase = 'ring'; s.x = c.hx; s.z = c.hz; s.t = d.sign[s.k]; out.push({ ev: 'ring', x: s.x, z: s.z, r: d.r, t: s.t }); }
function begin(d, s, c, out) {
  // words and shade need free ground round the hero; without it the guard waits a little and tries again
  const words = d.kind === 'sign' ? wordsFor(d, c) : [], at = d.kind === 'sign' ? placesFor(words.length, d.dist, c) : d.kind === 'shade' ? placesFor(1, d.dist, c) : [];
  if (!at) { s.wait = 1; return; }
  s.k = 0; s.skip = weight(d) * VOLLEY; s.t = d.sign[0]; out.push({ ev: 'start' });
  if (d.kind === 'ring') { s.hold = true; ring(d, s, c, out); }
  else if (d.kind === 'wave') { s.phase = 'wave'; s.hold = true; s.waves = []; out.push({ ev: 'charge', x: c.bx, z: c.bz, t: s.t }); }
  else if (d.kind === 'shade') { s.phase = 'shade'; s.hold = true; s.x = at[0].x; s.z = at[0].z; out.push({ ev: 'shade', x: s.x, z: s.z, r: d.r, t: s.t }); }
  else if (d.kind === 'helpers') {
    s.phase = 'call'; s.hold = true; const a = Math.atan2(c.hx - c.bx, c.hz - c.bz);
    s.spots = Array.from({ length: d.n }, (_, i) => { const b = a + (i % 2 ? -1 : 1) * 1.6; for (const r of [2.4, 1.6, 0.8]) { const x = c.bx + Math.sin(b) * r, z = c.bz + Math.cos(b) * r; if (c.ok(x, z)) return { x, z }; } return { x: c.bx, z: c.bz }; });
    out.push({ ev: 'call', at: s.spots, t: s.t });
  } else { s.phase = 'sign'; s.t = d.sign[0] + d.hide; s.on = -1; s.next = 0; s.pace = HIDE.pace; s.guard = HIDE.guard; s.spots = words.map((w, i) => ({ ...at[i], ...w, lit: false })); out.push({ ev: 'hide', spots: s.spots, t: s.t }); }
}

/** A small helper: it walks to the hero, pinches once and is gone; it leaves by itself after `life` seconds. h: { x, z, t }.
 *  Returns 'walk' | 'touch' | 'gone'. Slower than the hero walks (6.4 m/s): one can always get away. */
export const HELPER_SPEED = 2.6;
export function helperStep(h, d, c) {
  h.t = (h.t || 0) + c.dt; if (h.t > d.life) return 'gone';
  const dx = c.hx - h.x, dz = c.hz - h.z, dd = Math.hypot(dx, dz); if (dd < 0.8) return 'touch';
  const go = Math.min(dd, (c.slow ? 0.5 : 1) * HELPER_SPEED * c.dt), x = h.x + dx / dd * go, z = h.z + dz / dd * go; if (c.ok(x, z)) { h.x = x; h.z = z; } return 'walk';
}
/** How many blows a helper stands: always one of the hero's plain swings. */
export const helperHp = () => 1;
