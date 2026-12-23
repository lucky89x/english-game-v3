// (22/12, turn 143) Catch of the Day, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.20). The rules and the sentences are in
// core/deep/fishing.js, the pictures in ui/deep/fishing_art.js. Here: what the hands do, who comes to the hook, the line, what counts.
//
// One order: read it, (level 2: choose the food), lower the hook to a depth, let the wrong animals swim on, pull when the right one is there, wind it in
// by holding and letting go, then keep it or set it free. The hands never lose an order: an animal that gets away comes back, and the green part of
// the bar grows. What loses an order is the wrong animal, the wrong food twice, or the wrong end.
import * as F from '../../core/deep/fishing.js';
import { Again, pickFresh } from '../../core/levels.js';
import { inBox, skip, wane, rest, say, again } from '../landgames.js';
import { HEAR_HIT } from '../levels.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';
import { painter, mapScene, ideaPic, X0, DEPTH, UP_Y, BOX, pullBox } from './fishing_art.js';

/** Seconds: an order (it waits until the text can have been read), a visit to the hook, a shake of the head, landing a catch. */
export const TIME = 110, STAY = 2.7, NO = 1.3, LAND = 0.95;
const STEP = 0.1, readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.42), AT = 44;
/** How hard an animal pulls (0-1). */
const FORCE = { tuna: 1, swordfish: 1, salmon: 0.8, turtle: 0.7, sea_bass: 0.7, octopus: 0.7, lobster: 0.6, mackerel: 0.6, squid: 0.5, crab: 0.5, pufferfish: 0.4 };

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  const row = F.LEVELS[level - 1], fresh = (ids, k) => pickFresh(ids.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id), own = (list) => list.filter((x) => x.g === F.bandOf(grade)).map((x) => x.id);
  const pairs = F.poolOf('pair', grade), ids = level === 1 ? [...fresh(F.poolOf('name', grade), 1), ...fresh(F.poolOf('single', grade), 1), ...fresh(pairs, 5)] : level === 2 ? fresh(pairs, 7) : F.rulesFor(grade, fresh, rnd);
  const seconds = fresh(own([null, F.PLACES, F.FOODS, F.SIZES][level]), 12), spread = level === 1 ? evenly(seconds.map(F.lineOf), (x) => x.z) : level === 2 ? evenly(seconds.map(F.lineOf), (x) => x.bait) : seconds, acts = level < 3 ? [true, false].map((k) => fresh(own(F.ACTS.filter((a) => a.keep === k)), 4)) : [[], []], plan = F.keepPlan(ids, rnd);
  const steps = [...(first ? [{ trial: true }] : []), ...ids.map((id, k) => ({ id, keep: plan[k], second: spread[k % spread.length], act: acts[plan[k] ? 0 : 1][k % 4] || '' }))];
  const g = { title: '🎣 Catch of the Day', help: `${level === 2 ? 'Phím 1–4 chọn mồi, B đổi mồi. ' : ''}↑ ↓ hoặc chạm vào nước: thả câu tới tầng đó. Đúng con vật tới bên lưỡi câu thì bấm Space rồi GIỮ để kéo; căng quá thì thả tay. Sau đó 1 giữ lại, 2 thả về biển. R nghe lại${level === 3 ? ' (hoặc mở lại đơn)' : ''}. Lưỡi câu tròn, không làm đau con vật. Đúng ${F.NEED}/${F.ROUNDS} đơn là được sao.`,
    music: 'fish', learn: 'reading', tap: true, directTouch: true, look: 'fisher', hostName: 'Barney', level, levelRow: row, helper, first, phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, skillN: 0, marks: [], q: null, fish: [], zone: -1, hy: UP_Y, guest: null, queue: [], nextIn: 0, bait: '', tried: [], baitSel: 0, w: null, press: false, downAct: false, free: true, note: null, shown: null, calm: 0, quiet: 0, left: 0, folded: false, peeked: false, late: '', losses: 0, litter: null, cleaned: 0, tank: [], streak: 0, jump: 0, over: false, endT: 0, t: 0, phaseT: 0 };
  const back = new Again(2), seen = [], found = new Set(), book = [...new Set((st && Array.isArray(st.book) && st.book) || [])].filter((x) => F.FACTS.some((f) => f.id === x)), got = []; g.bookN = book.length; g.bookAll = F.FACTS.length;
  const dirty = new Set([1 + Math.floor(rnd() * 3), 4 + Math.floor(rnd() * 3)]); /* two of the seven orders have some rubbish in the water */
  const turn = (p) => { g.phase = p; g.phaseT = 0; };

  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.note = null; g.gain = 0; g.calm = Math.max(g.calm, 0.4); const once = g.at < steps.length && !(g.step && g.step.extra) ? back.due(g.n) : null; g.step = once ? { id: once.idea, extra: true, keep: F.canKeep(once.idea) && rnd() < 0.5, key: once.id } : steps[g.at];
    if (!g.step) { turn('over'); g.over = true; g.result = outcome(); return; } if (!once) g.at += 1;
    const s = g.step; g.q = s.trial ? F.makeTrial(level) : F.makeOrder({ level, grade, id: s.id, keep: s.keep, second: s.second, act: s.act, rnd }); if (!s.trial) for (const id of [s.id, ...g.q.parts.map((p) => p.id)]) if (id && !seen.includes(id)) seen.push(id);
    g.fish = place(g.q.animals); g.zone = -1; g.hy = UP_Y; g.guest = null; g.queue = []; g.nextIn = 0; g.bait = ''; g.tried = []; g.baitSel = 0; g.w = null; g.losses = 0; g.firstZone = -1; g.folded = g.peeked = false; g.late = ''; g.litter = !s.trial && !s.extra && dirty.has(g.n) ? { z: g.q.z, name: F.LITTER[Math.floor(rnd() * 3) % 3] } : null;
    g.left = TIME + (helper ? 30 : 0); g.quiet = readIn(g.q.text) + 3; turn(level === 2 ? 'bait' : 'sea'); say(g, g.q.text);
  };
  /** Two or three animals at each depth, on both sides of the line. */
  const place = (list) => { const k = [0, 0, 0]; return list.map((a, i) => { const n = k[a.z]++, hx = [92, 470, 204][n] + (a.z === 1 ? [14, -14, 0][n] : 0), low = a.z === 2; return { ...a, i, hx, home: DEPTH[a.z] + (low ? [10, 14, -2][n] : a.z ? [-24, 10, 26][n] : [-10, 10, 30][n]), x: hx, y: DEPTH[a.z], dir: n === 1 ? -1 : 1, st: 'home', s: rnd() * 6 }; }); };

  // ---- who comes to the hook
  const call = () => {
    if (g.firstZone < 0) g.firstZone = g.zone; if (!g.queue.length) { const here = g.fish.filter((f) => f.z === g.zone && f.st !== 'gone').map((f) => f.i); for (let i = here.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [here[i], here[j]] = [here[j], here[i]]; } if (here.length > 1 && here[0] === g.last) here.push(here.shift()); if (g.litter && g.litter.z === g.zone) here.splice(Math.floor(rnd() * 2), 0, -1); g.queue = here; }
    const i = g.queue.shift(); if (i === undefined) return; g.last = i; const f = i < 0 ? null : g.fish[i]; g.guest = { i, t: 0, here: false, takes: i < 0 || F.takes(g.q, i, g.bait), side: f ? (f.x < X0 ? -1 : 1) : 1, x: f ? f.x : 590 }; if (f) f.st = 'come';
  };
  const leave = (wait = 0.55) => { const v = g.guest; if (!v) return; if (v.i >= 0) g.fish[v.i].st = 'home'; g.guest = null; g.nextIn = wait; };
  const dive = (z) => { if (z < -1 || z > 2 || z === g.zone) return; if (z < 0) z = 0; if (z === g.zone) return; g.zone = z; g.queue = []; leave(0.5); g.nextIn = 0.5; g.quiet = Math.min(g.quiet, 1); };
  const ready = () => g.phase === 'sea' && g.guest && g.guest.here && g.guest.takes;
  const strike = () => {
    if (g.phase !== 'sea' || g.zone < 0) return; if (!g.free) return; if (!ready()) { g.jerk = 0.3; if (g.guest && g.guest.here && !g.guest.takes) return; if (!g.guest) g.nextIn = Math.max(g.nextIn, 0.7); return; }
    const i = g.guest.i; g.free = false; if (i < 0) { g.guest = null; turn('land'); g.catch = -1; return; } const f = g.fish[i], wide = Math.min(0.16, g.losses * 0.05) + (helper ? 0.04 : 0) + (g.step.trial ? 0.08 : 0);
    f.st = 'hook'; g.w = { i, T: 0.42, k: 0, slack: 0, tight: 0, t: 0, lo: Math.max(0.12, 0.36 - wide), hi: Math.min(0.86, 0.74 + wide), force: FORCE[f.sp] || 0.3, from: DEPTH[g.zone], hold: true }; g.guest = null; turn('wind');
  };
  const winding = (dt, on) => {
    const w = g.w, f = g.fish[w.i]; w.t += dt; w.hold = on; const fight = Math.sin(w.t * 2.3 + w.i) * 0.5 + Math.sin(w.t * 5.1) * 0.3; w.T = Math.max(0, Math.min(1, w.T + dt * ((on ? 0.52 : -0.46) + fight * 0.3 * w.force)));
    if (w.T >= w.lo && w.T <= w.hi) w.k += dt / (3 + w.force * 1.2); else w.k = Math.max(0, w.k - dt * 0.05); w.tight = w.T > 0.93 && w.t > 1 ? w.tight + dt : 0; w.slack = w.T < 0.06 && w.t > 1 ? w.slack + dt : 0;
    g.hy = w.from + (UP_Y + 34 - w.from) * Math.min(1, w.k); if (w.k >= 1) { turn('land'); g.catch = w.i; f.st = 'air'; g.w = null; return; }
    if (w.tight > 0.7 || w.slack > 1) { f.st = 'home'; g.note = { en: w.tight > 0.7 ? 'Too tight! It got away.' : 'Too loose! It got away.', vi: w.tight > 0.7 ? 'Dây căng quá: lần sau thả tay sớm hơn. Nó sẽ quay lại.' : 'Dây chùng quá: giữ phím lâu hơn. Nó sẽ quay lại.', t: 3.2 }; g.losses += 1; g.w = null; g.press = false; turn('sea'); g.nextIn = 1.3; g.queue = []; g.left = Math.max(g.left, 45); }
  };
  /** The catch is on the pier. */
  const landed = () => {
    if (g.catch < 0) { g.cleaned += 1; g.pts += 5; g.litter = null; g.note = { en: 'Rubbish out! The sea says thank you.', vi: `${{ 'plastic bottle': 'Chai nhựa', 'old can': 'Lon cũ', 'plastic bag': 'Túi nhựa' }[g.catchName] || 'Rác'} đã được vớt: thêm 5 điểm.`, t: 2.6 }; g.hy = UP_Y; turn('sea'); g.nextIn = 0.9; g.queue = g.queue.filter((x) => x >= 0); return; }
    const f = g.fish[g.catch], q = g.q; f.st = 'gone'; const album = { crab: 'crab', jelly: 'jelly', octopus: 'octopus' }[f.sp] || f.sp; found.add(album);
    if (g.catch !== q.a) { fail(F.reason(q, g.catch), 'animal'); return; } g.folded = level === 3 && !g.step.trial; g.left = Math.max(g.left, 40); turn('deck'); say(g, `It is ${F.SEA[f.sp].a}.${level === 3 ? ` It is ${q.len} centimetres long.` : ''}`, 0.85); if (g.queued) { const c = g.queued; g.queued = null; g.later = c; }
  };
  // ---- the end of an order
  const count = (ok) => { if (g.step.trial) return; if (g.step.extra) { if (ok) { back.mended(g.step.key); earn(5); } return; } g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; g.streak += 1; if (g.streak % 3 === 0) g.jump = 1.8; } else { g.streak = 0; back.missed(g.n, g.q.id, g.q.id); } }, earn = (p) => { g.pts += p; g.gain = p; };
  const fail = (why, kind) => { const line = why.line; count(false); g.guest = null; g.folded = false; const need = readIn(line) + 1.6; g.shown = { ok: false, kind, line, mark: why.mark, i: g.catch, counts: !g.step.trial && !g.step.extra, min: 1.6, t: Math.max(3.4, need) }; say(g, line, 0.85); };
  const star = () => (level === 1 ? g.firstZone === g.q.z : level === 2 ? g.tried[0] === g.q.bait : !g.peeked);
  const decide = (keep) => {
    if (g.phase !== 'deck' || g.shown || g.phaseT < 0.35) return; const q = g.q, sp = q.animals[q.a].sp; g.choice = keep; if (keep !== q.keep) { fail(F.whyAct(q), 'act'); return; }
    const s = star(), fact = F.factFor(sp, [...book, ...got], rnd), isNew = !book.includes(fact.id) && !got.includes(fact.id); if (isNew) got.push(fact.id); if (keep && !g.step.trial) g.tank.push(sp); count(true); if (!g.step.trial && !g.step.extra) { earn(10 + (s ? 5 : 0) + (g.losses ? 0 : 5)); if (s) g.skillN += 1; }
    const line = g.step.trial ? (level === 3 ? 'Well done! Next time, remember the order.' : 'Well done! Now it counts.') : keep ? 'Well done! It is in my tank now.' : 'Well done! It is going home.'; g.folded = false; g.shown = { ok: true, keep, line, fact: fact.en, isNew, star: s && !g.step.trial && !g.step.extra, sp, counts: !g.step.trial && !g.step.extra, min: 1.3, t: Math.max(3.6, readIn(line + ' ' + fact.en) + 2) }; say(g, `${line} ${fact.en}`, 0.9);
  };
  const outcome = () => { const goal = g.right >= F.NEED; return { goal, clean: g.right === F.ROUNDS, skill: g.skillN >= F.SKILL_NEED && !helper, helper }; };
  const setBait = (i) => { if (g.phase !== 'bait' || i < 0 || i > 3 || g.tried.includes(F.BAITS[i])) return; g.bait = F.BAITS[i]; g.baitSel = i; g.tried.push(g.bait); g.queue = []; g.zone = -1; g.hy = UP_Y; g.quiet = Math.min(g.quiet, 1); turn('sea'); };
  const otherBait = () => { if (g.phase !== 'sea' || level !== 2 || g.tried.length > 1) return; leave(); g.baitSel = F.BAITS.findIndex((b) => !g.tried.includes(b)); turn('bait'); };
  const unfold = () => { if (!g.folded) return false; g.folded = false; g.peeked = true; g.line = g.q.text; say(g, g.q.text); return true; };

  // ---- hands
  g.hear = () => { if (unfold()) return; if (!g.shown && g.q) g.line = g.q.text; else if (g.shown) { again(g); g.shown.t = Math.max(g.shown.t, readIn(g.line)); return; } again(g); };
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), F.ROUNDS)}/${F.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  const pullKey = (code) => ['Space', 'Enter', 'NumpadEnter'].includes(code);
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && pullKey(code)) g.endT = 99; return; } if (!g.step) return; if (g.shown && pullKey(code) && !g.free) return; if (skip(g)) return;
    if (g.phase === 'bait') { const i = pickIndex(code, 4); if (i >= 0) setBait(i); else if (code === 'ArrowLeft' || code === 'ArrowRight') { const d = code === 'ArrowLeft' ? 3 : 1; let k = g.baitSel; do k = (k + d) % 4; while (g.tried.includes(F.BAITS[k])); g.baitSel = k; } else if (pullKey(code) && g.free) { g.free = false; setBait(g.baitSel); } return; }
    if (g.phase === 'sea') { const i = pickIndex(code, 3); if (i >= 0) dive(i); else if (code === 'ArrowDown' || code === 'KeyS') dive(g.zone + 1); else if (code === 'ArrowUp' || code === 'KeyW') dive(g.zone - 1); else if (code === 'KeyB') otherBait(); else if (pullKey(code)) strike(); return; }
    const c = code === 'Digit1' || code === 'Numpad1' || code === 'KeyK' ? 1 : code === 'Digit2' || code === 'Numpad2' || code === 'KeyF' ? 2 : 0; if (!c) return; if (g.phase === 'deck' && g.phaseT >= 0.35) decide(c === 1); else if (g.phase === 'deck') g.later = c; else if (g.phase === 'land' && level < 3 && g.catch === g.q.a) g.queued = c;
  };
  const onPull = (x, y) => inBox(x, y, pullBox(level)) || (Math.abs(x - X0) < 88 && Math.abs(y - g.hy) < 46);
  g.down = (x, y) => { g.downAct = false; if (g.over || g.shown || !g.step) return; if (g.phase === 'wind') { g.press = true; g.downAct = true; } else if (ready() && onPull(x, y)) { g.free = true; g.press = true; g.downAct = true; strike(); } };
  g.up = () => { g.press = false; };
  g.click = (x, y) => {
    if (g.downAct) { g.downAct = false; g.press = false; return; } if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (!g.step) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.folded && y < 104) { unfold(); return; } if (skip(g)) return;
    if (g.phase === 'bait') { setBait(BOX.baits.findIndex((b) => inBox(x, y, b))); return; }
    if (g.phase === 'sea') { if (inBox(x, y, BOX.up)) dive(g.zone - 1); else if (inBox(x, y, BOX.down)) dive(g.zone + 1); else if (level === 2 && inBox(x, y, BOX.bait)) otherBait(); else if (onPull(x, y) && (ready() || inBox(x, y, pullBox(level)))) { g.free = true; strike(); } else if (y > 196 && y < 478) dive(y < 290 ? 0 : y < 384 ? 1 : 2); return; }
    if (g.phase === 'deck') { if (inBox(x, y, BOX.keep)) decide(true); else if (inBox(x, y, BOX.free)) decide(false); }
  };
  // ---- the clock
  const tick = (dt, on) => {
    g.t += dt; g.phaseT += dt; rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } g.jump = Math.max(0, g.jump - dt); g.jerk = Math.max(0, (g.jerk || 0) - dt); if (g.note) { g.note.t -= dt; if (g.note.t <= 0) g.note = null; }
    swim(dt); if (g.shown) { if (wane(g, dt)) next(); return; }
    if (g.phase === 'land') { if (g.phaseT >= LAND) landed(); return; } if (g.phase === 'wind') { winding(dt, on); return; }
    if (g.phase === 'deck' && g.later && g.phaseT >= 0.35) { const c = g.later; g.later = 0; decide(c === 1); return; }
    if (g.phase === 'sea') hook(dt); if (g.shown) return; if (g.quiet > 0) g.quiet -= dt; else { g.left -= dt; if (g.left <= 0) { g.catch = -2; fail({ line: 'It is getting late. The next order is waiting!', mark: '' }, 'late'); } }
  };
  const hook = (dt) => {
    const to = g.zone < 0 ? UP_Y : DEPTH[g.zone], d = to - g.hy; g.hy += Math.sign(d) * Math.min(Math.abs(d), dt * 260); if (g.zone < 0 || Math.abs(to - g.hy) > 2) return;
    const v = g.guest; if (!v) { g.nextIn -= dt; if (g.nextIn <= 0) { if (g.litter && g.litter.z === g.zone) g.catchName = g.litter.name; call(); } return; }
    if (!v.here) { const x = X0 + v.side * AT, dx = x - v.x, sp = Math.max(150, Math.abs(dx) * 2.4); v.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); if (Math.abs(x - v.x) < 1.5) { v.here = true; v.t = 0; } return; }
    v.t += dt; if (v.takes) { if (v.t > STAY + (helper ? 1.6 : 0) + (g.step.trial ? 2.5 : 0)) leave(); return; }
    if (level === 2 && !g.toldB && g.tried.length < 2 && !g.step.trial) { g.toldB = true; g.note = { en: "It doesn't want this food.", vi: 'Nó không ăn mồi này. Muốn đổi mồi thì bấm B.', t: 3.6 }; }
    if (v.t > NO) { if (v.i === g.q.a && g.tried.length > 1) { const m = g.q.parts.find((p) => p.kind === 'food').marks[0]; g.catch = -2; fail({ line: `It doesn't want that. Look again: "${m}".`, mark: m }, 'food'); return; } leave(0.4); }
  };
  /** Everybody swims: around the own place, or to the hook and back. */
  const swim = (dt) => { for (const f of g.fish) { if (f.st === 'gone') continue; f.s += dt; if (f.st === 'hook') { f.x = X0; f.y = g.hy; continue; } if (f.st === 'air') continue; const come = f.st === 'come' && g.guest && g.guest.i === f.i, x = come ? g.guest.x : f.hx + Math.sin(f.s * 0.55) * 22, y = come ? DEPTH[f.z] + (f.z === 2 ? 14 : 4) : f.home - (f.z === 2 && g.phase === 'bait' ? 12 : 0) + Math.sin(f.s * 0.9 + f.i) * (f.z === 2 ? 1 : 7); if (come) { if (Math.abs(x - f.x) > 0.5) f.dir = x > f.x ? 1 : -1; else f.dir = -g.guest.side; f.x = x; } else { const d = x - f.x, v = Math.min(Math.abs(d), dt * (Math.abs(d) > 40 ? 170 : 40)); if (v > dt * 2) f.dir = d > 0 ? 1 : -1; f.x += Math.sign(d) * v; } f.y += (y - f.y) * Math.min(1, dt * 4); } };
  g.update = (dt, held = new Set()) => { const key = held.has('Space') || held.has('Enter') || held.has('NumpadEnter'); if (!key && !g.press) g.free = true; let left = dt; do { const d = Math.min(STEP, left); tick(d, key || g.press); left -= d; } while (left > 1e-6); };
  g.done = () => (g.over && g.endT > 7 ? { id: 'fishing', score: g.right, right: g.right, asked: F.ROUNDS, ...g.result, pts: g.pts, seen: [...seen], miss: back.miss, found: [...found], keep: { book: [...book, ...got] }, text: `Catch of the Day: ${g.right} of ${F.ROUNDS} orders done right!${got.length ? ` You learned ${got.length} new ${got.length > 1 ? 'things' : 'thing'} about sea animals.` : ''}` } : null);
  g.newFacts = () => got.length; g.takesOf = (i, b) => F.takes(g.q, i, b);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaPic(c, level, t);
  return g;
}
/** The same things far apart: a a a b b c → a b c a b a. */
function evenly(list, key) { const out = [], rest = [...list]; while (rest.length) { const last = out.slice(-2).map(key), i = Math.max(0, rest.findIndex((x) => !last.includes(key(x)))); out.push(rest.splice(i, 1)[0]); } return out.map((x) => x.id); }
export const MAP = { title: '🎣 Catch of the Day', look: 'fisher', music: 'fish', scene: mapScene };
