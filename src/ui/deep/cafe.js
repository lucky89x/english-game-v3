// (22/12, turn 142) Seaside Café, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.10). The orders are in core/deep/cafe.js, the
// pictures in ui/deep/cafe_art.js. Without LEVELS the old game of ui/cafe.js runs.
// A visit: 6 plates. g.seats: the guests at the counter (one in level 1, two from level 2), each with a plate of her own; g.cur: the one the child
// works for. The grill (level 2) has two places and runs while the child does something else; it stands still while a guest speaks about a plate.
// In level 3 the order of a guest closes as soon as the child starts on it; asking again is free, but the second time the guest yawns.
import * as S from '../../core/deep/cafe.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, idea, scene, atOf } from './cafe_art.js';

const KIDS = ['nam', 'lily', 'zoe', 'ben', 'vy', 'tom', 'mia'], GROWN = ['mum', 'dad', 'grandpa', 'grandma', 'amina', 'farmer', 'woman', 'man', 'fisher'], STARS = ['captain', 'explorer', 'painter', 'queen', 'racer', 'hassan'];

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[level - 1], SEATS = level > 1 ? 2 : 1, AT = atOf(level), menu = S.makeMenu(rnd), used = [], trialFace = level === 2 ? 'farmer' : 'lily', met = first ? [trialFace] : [];
  const faceFor = (who, last = false) => { const pool = Array.isArray(who) ? who : who === 'kid' ? KIDS : who === 'grown' ? GROWN : last ? STARS : [...KIDS, ...GROWN], free = pool.filter((l) => !met.includes(l)), look = (free.length ? free : pool)[Math.floor(rnd() * (free.length || pool.length))]; met.push(look); return look; };
  const orders = S.plan(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id)), 1, st || {}, rnd); used.push(f.id); return S.makeOrder(f.id, menu, rnd, level); }), faces = new Array(S.PLATES).fill('');
  for (const i of [5, 0, 1, 2, 3, 4]) faces[i] = faceFor(orders[i].who, i === 5);
  const g = { title: '🍳 Seaside Café', tap: true, music: 'jazz', look: 'chef', hostName: 'Leo', levelRow: row, level, helper, menu, orders, faces, AT,
    help: `Đọc hết (R: nghe${level > 2 ? ' hoặc hỏi lại' : ''}). Chọn món (← →), bấm nguyên liệu (1–6): CHỈ lấy thứ khách gọi.${level === 1 ? ' Bánh burger có sẵn thịt bò.' : ' Nướng thịt, cá: 7 8 9; lấy ra: Z, X. Đổi khách: ↑ ↓.'} Backspace: làm lại. Enter: dọn món. Không tính giờ!`,
    seats: new Array(SEATS).fill(null), cur: 0, at: 0, n: 0, right: 0, pts: 0, marks: [], grill: [null, null], shown: null, calm: 0, tip: null, plans: 0, yawns: 0, slips: 0, over: false, endT: 0, toSay: '', drop: null, served: 0, burnt: 0, kept: 0 };
  const back = new Again(2), seen = [], blank = () => ({ dish: null, fill: [], hot: null });
  const seat = (kind, q, who, no = 0) => ({ kind, q, who, no, plate: blank(), tries: 0, open: true, started: false, heard: false, looks: 0, yawn: 0, slip: false, fault: null, age: 0 });
  const me = () => g.seats[g.cur], tip = (line, t = 2.4, good = false) => { g.tip = { line, t, good }; };
  // ---- who stands at the counter
  const fill = () => {
    if (g.seats.some((s) => s && s.kind === 'trial')) return;
    for (let i = 0; i < SEATS; i++) if (!g.seats[i]) {
      const once = g.seats.some((s) => s && s.kind === 'once') ? null : g.at < S.PLATES ? back.due(g.n) : null;
      if (once) g.seats[i] = seat('once', S.makeOrder(once.id, menu, rnd, level), faceFor(S.frame(once.id).who));
      else if (g.at < S.PLATES) { const k = g.at++; g.seats[i] = seat('plate', orders[k], faces[k], k + 1); seen.push(orders[k].id); }
    }
  };
  const turnTo = (i) => { if (!g.seats[i]) return; g.cur = i; const s = me(); g.line = s.q.text; if (!s.heard) { s.heard = true; g.toSay = s.q.text; } };
  const next = (left) => {      // the guest of this seat has gone
    const other = (left + 1) % SEATS, waits = left >= 0 && other !== left && !!g.seats[other]; if (left >= 0) { if (g.seats[left].kind === 'trial') g.grill = [null, null]; g.seats[left] = null; } g.shown = null; g.calm = 0.5; g.tip = null; fill(); if (!g.seats.some(Boolean)) { finish(); return; }
    turnTo(waits ? other : g.seats.findIndex(Boolean));
  };
  const finish = () => { g.over = true; const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.PLATES, skill: goal && !helper && (level === 1 ? !g.slips : level === 2 ? g.plans >= S.PLANS : !g.yawns), helper }; };
  // ---- cooking
  /** The child has begun: in level 3 the order closes (it stays open while a plate that came back is mended). */
  const touch = () => { const s = me(); s.started = true; if (level >= 3 && s.open && !s.tries) s.open = false; };
  const dish = (d) => { const p = me().plate; if (p.dish === d) return; p.dish = d; p.fill = []; touch(); };
  const put = (i) => { const s = me(), p = s.plate, f = p.dish && S.SHELF[p.dish][i]; if (!f) return; const k = p.fill.indexOf(f); if (k >= 0) p.fill.splice(k, 1); else { p.fill.push(f); g.drop = { seat: g.cur, id: f, t: 0.26 }; if (!s.q.fill.includes(f)) s.slip = true; } touch(); };
  const toGrill = (i) => { if (level < 2 || !S.HOT[i]) return; const k = g.grill.findIndex((x) => !x); if (k < 0) { tip('The grill is full.'); return; } g.grill[k] = { what: S.HOT[i], s: 0, age: 0 }; touch(); };
  const take = (k) => {
    const x = g.grill[k]; if (!x) return; const how = S.cookedAt(x.s); if (how === 'raw') { tip(`The ${x.what} is still raw. Wait a little!`); return; } g.grill[k] = null; if (how === 'burnt') { tip('It is burnt! Into the bin…'); g.binned = (g.binned || 0) + 1; return; }
    me().plate.hot = { what: x.what, done: how }; g.drop = { seat: g.cur, id: x.what, t: 0.26 }; touch();
  };
  const empty = () => { me().plate = blank(); };
  const ask = () => { const s = me(); if (s.open) { again(g); return; } s.open = true; s.looks += 1; if (s.kind === 'plate' && s.looks > S.LOOKS) { if (s.looks === S.LOOKS + 1) g.yawns += 1; s.yawn = 2.6; } g.tip = null; g.line = s.q.text; again(g); };
  const visit = (i) => { if (i < 0 || !g.seats[i]) return; if (i === g.cur) { if (!me().open) ask(); return; } turnTo(i); };
  // ---- plate check
  const serve = () => {
    const s = me(), p = s.plate, real = s.kind === 'plate'; if (!p.dish) { tip('Choose a dish first!'); return; } if (!p.fill.length && !p.hot) { tip('There is no food on this plate yet.'); return; }
    const bad = S.check(s.q, p), ok = !bad.length, busy = g.grill.some((x) => x && S.cookedAt(x.s) !== 'burnt' && g.seats.some((o) => o && o !== s && o.q.hot && o.q.hot.what === x.what)), pick = (a) => a[Math.floor(rnd() * a.length) % a.length]; s.tries += 1; let gain = 0;
    if (s.tries === 1 && real) { g.n += 1; g.marks[s.no - 1] = ok ? 'right' : 'wrong'; if (ok) g.right += 1; else back.missed(g.n, s.q.id, s.q.id); if (s.slip) g.slips += 1; }
    const mind = ok && level >= 3 && real && s.tries === 1 && !s.looks, plan = ok && level >= 2 && real && busy;
    if (ok && s.kind !== 'trial') { gain = s.kind === 'once' ? S.PAY.once : s.tries > 1 ? S.PAY.mended : S.PAY.right; if (s.kind === 'once') back.mended(s.q.id); if (level === 1 && real && s.tries === 1 && !s.slip) gain += S.PAY.careful; if (mind) { gain += S.PAY.mind; g.kept += 1; } if (plan) { gain += S.PAY.plan; g.plans += 1; } g.pts += gain; }
    const T = S.THANKS, m = s.q.hot, line = ok ? (s.tries > 1 ? pick(T.mended) : pick([...T.any.slice(0, 3), ...(mind ? T.mind : m && rnd() < 0.6 ? T[m.done] : T.any)])).replace('{m}', m ? m.what : '') : bad[0].line, last = ok || s.tries > 1 || bad.length > 1; if (ok) g.served += 1;
    g.shown = { seat: g.cur, ok, last, bad, line, gain, mind, plan, made: { ...p, fill: [...p.fill] }, ...hold(ok ? 1.4 : last ? 3.6 : 2.8, line) }; g.tip = null; say(g, line, 0.9); s.fault = bad[0] || null;
  };
  // ---- hands
  const busy = () => g.over || !me() || skip(g);
  g.hear = () => { if (g.over || !me()) return; if (g.shown) again(g); else ask(); };
  g.info = () => { const s = me(); return (s && s.kind === 'trial' ? 'Làm thử' : `${g.over ? S.PLATES : (s && s.no) || g.n}/${S.PLATES} · ✔ ${g.right}`) + (g.pts ? ` · ${g.pts}đ` : ''); };
  g.key = (code) => {
    if (busy()) return; const p = me().plate, i = pickIndex(code, 9), turn = (d) => dish(S.DISHES[p.dish ? (S.DISHES.indexOf(p.dish) + d + 4) % 4 : d > 0 ? 0 : 3]);
    if (i >= 0) { if (i > 5) toGrill(i - 6); else if (p.dish) put(i); else if (i < 4) dish(S.DISHES[i]); }
    else if (code === 'ArrowLeft' || code === 'KeyA') turn(-1); else if (code === 'ArrowRight' || code === 'KeyD') turn(1); else if (/^Arrow(Up|Down)$|^Key[WS]$/.test(code)) visit(g.cur ? 0 : SEATS - 1 || -1);
    else if (code === 'KeyZ') take(0); else if (code === 'KeyX') take(1); else if (code === 'Backspace' || code === 'Delete') empty(); else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') serve();
  };
  g.click = (x, y) => {
    if (g.over || !me()) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; const hit = (f, n) => Array.from({ length: n }, (_, i) => i).find((i) => inBox(x, y, f(i))); let i;
    if (inBox(x, y, AT.serve)) serve(); else if (inBox(x, y, AT.bin)) empty(); else if ((i = hit(AT.guest, SEATS)) !== undefined) visit(i); else if ((i = hit(AT.tab, 4)) !== undefined) dish(S.DISHES[i]);
    else if (!me().plate.dish) { if ((i = hit(AT.dish, 4)) !== undefined) dish(S.DISHES[i]); else if (level > 1 && (i = hit(AT.raw, 3)) !== undefined) toGrill(i); else if (level > 1 && (i = hit(AT.fire, 2)) !== undefined) take(i); }
    else if ((i = hit(AT.food, 6)) !== undefined) put(i); else if (level > 1 && (i = hit(AT.raw, 3)) !== undefined) toGrill(i); else if (level > 1 && (i = hit(AT.fire, 2)) !== undefined) take(i);
  };
  // ---- time
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.drop && (g.drop.t -= dt) <= 0) g.drop = null; for (const s of g.seats) if (s) { s.age += dt; s.yawn = Math.max(0, s.yawn - dt); }
    if (g.over) { g.endT += dt; return; }
    if (g.shown) { if (!wane(g, dt)) return; const { seat: i, last } = g.shown; if (last) next(i); else { g.shown = null; g.calm = 0.5; g.seats[i].open = true; g.line = g.seats[i].q.text; } return; }
    const trial = me() && me().kind === 'trial'; for (const x of g.grill) if (x) { const was = S.cookedAt(x.s); x.age += dt; x.s += dt; if (helper) x.s = Math.min(x.s, S.GRILL.smoke - 1); if (trial) x.s = Math.min(x.s, S.GRILL.well - 2); if (S.cookedAt(x.s) === 'burnt' && was !== 'burnt') { g.burnt += 1; tip(`Oh no, the ${x.what} is burnt!`); } }
  };
  g.done = () => (g.over && g.endT > 3.4 ? { id: 'cafe', score: g.pts, right: g.right, asked: S.PLATES, study: 'reading', ...g.result, pts: g.pts, seen, miss: back.miss, text: `Seaside Café: ${g.right} of ${S.PLATES} plates right!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => idea(level, c, t); g.serve = serve;
  if (first) { g.seats[0] = seat('trial', S.TRIALS[level - 1](), trialFace); turnTo(0); } else next(-1);
  g.calm = 0; return g;
}
export const MAP = { title: 'Seaside Café', look: 'chef', music: 'jazz', scene };
