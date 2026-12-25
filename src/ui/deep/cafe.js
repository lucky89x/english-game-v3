// (22/12, turn 142) Seaside Café, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.10). The orders are in core/deep/cafe.js, the
// pictures in ui/deep/cafe_art.js. Without LEVELS the old game of ui/cafe.js runs.
// A visit: 6 plates. g.seats: the guests at the counter (one in level 1, two from level 2), each with a plate of her own; g.cur: the one the child
// works for. The grill (level 2) has two places and runs while the child does something else; it stands still while a guest speaks about a plate.
// In level 3 the order of a guest closes as soon as the child starts on it; asking again is free, but the second time the guest yawns.
// (23/12, turn 144) Level 5 is the same counter: the guest changes her mind while the child cooks (s.changed; s.page: 0 the first order, 1 the change), and
// after three plates a seagull takes a food away (g.gull, g.news). Level 4 (familyGame) has one plate in the kitchen and a table to carry it to; level 6
// (partyGame) has six plates at once, a page to read (g.page) and a cake. Both use the hands of cookHands().
import * as S from '../../core/deep/cafe.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, idea, scene, atOf } from './cafe_art.js';
import { familyPainter, partyPainter, ideaLate, AT4, AT6, TABLE_AT, CAKE_AT, HIDE_AT, PAGE_AT, BLOW_AT, seatAt } from './cafe_art2.js';

const KIDS = ['nam', 'lily', 'zoe', 'ben', 'vy', 'tom', 'mia'], GROWN = ['mum', 'dad', 'grandpa', 'grandma', 'amina', 'farmer', 'woman', 'man', 'fisher'], STARS = ['captain', 'explorer', 'painter', 'queen', 'racer', 'hassan'];

export function deepGame(rnd = Math.random, o = {}) { return (o.level === 4 ? familyGame : o.level === 6 ? partyGame : counterGame)(rnd, o); }
function counterGame(rnd, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[level - 1], SEATS = level > 1 ? 2 : 1, AT = atOf(level), menu = S.makeMenu(rnd), used = [], trialFace = level === 2 ? 'farmer' : 'lily', met = first ? [trialFace] : [];
  const faceFor = (who, last = false) => { const pool = Array.isArray(who) ? who : who === 'kid' ? KIDS : who === 'grown' ? GROWN : last ? STARS : [...KIDS, ...GROWN], free = pool.filter((l) => !met.includes(l)), look = (free.length ? free : pool)[Math.floor(rnd() * (free.length || pool.length))]; met.push(look); return look; };
  const five = level === 5, gull = five ? S.gullOf(rnd) : null, talkOrder = (t) => ({ ...t.first, id: t.id, who: '', text: t.text, talk: t }), make = (id, after = '') => (five ? talkOrder(S.makeTalk(id, gull, rnd, after)) : S.makeOrder(id, menu, rnd, level));
  const orders = (five ? S.talkPlan(grade) : S.plan(level, grade)).map((pool, i) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id)), 1, st || {}, rnd); used.push(f.id); return make(f.id, i === 4 ? 'keep' : i === 5 ? 'new' : ''); }), faces = new Array(S.PLATES).fill('');
  for (const i of [5, 0, 1, 2, 3, 4]) faces[i] = faceFor(orders[i].who, i === 5);
  const g = { title: '🍳 Seaside Café', tap: true, music: 'jazz', look: 'chef', hostName: 'Leo', levelRow: row, level, helper, menu, orders, faces, AT,
    help: five ? 'Con làm theo lời khách; khách đổi ý thì CHỈ sửa phần khách nói. R (hoặc bấm khách): xem lại lời đầu, bấm lần nữa: lời đổi ý. Món: ← →, nguyên liệu: 1–6, nướng: 7 8 9, lấy ra: Z X, đổi khách: ↑ ↓, Backspace: làm lại, Enter: dọn món. Không tính giờ!' : `Đọc hết (R: nghe${level > 2 ? ' hoặc hỏi lại' : ''}). Chọn món (← →), bấm nguyên liệu (1–6): CHỈ lấy thứ khách gọi.${level === 1 ? ' Bánh burger có sẵn thịt bò.' : ' Nướng thịt, cá: 7 8 9; lấy ra: Z, X. Đổi khách: ↑ ↓.'} Backspace: làm lại. Enter: dọn món. Không tính giờ!`,
    seats: new Array(SEATS).fill(null), cur: 0, at: 0, n: 0, right: 0, pts: 0, marks: [], grill: [null, null], shown: null, calm: 0, tip: null, plans: 0, yawns: 0, slips: 0, over: false, endT: 0, toSay: '', drop: null, served: 0, burnt: 0, kept: 0, gull, news: null, gone: '', turns: 0, hush: 0 };
  const back = new Again(2), seen = [], blank = () => ({ dish: null, fill: [], hot: null });
  const seat = (kind, q, who, no = 0) => ({ kind, q, who, no, plate: blank(), tries: 0, open: true, started: false, heard: false, looks: 0, yawn: 0, slip: false, fault: null, age: 0, changed: false, page: 0, due: 0, touches: 0, turnT: 9, last: false });
  const me = () => g.seats[g.cur], tip = (line, t = 2.4, good = false) => { g.tip = { line, t, good }; };
  /** What stands on the card of a guest: the first order, or (level 5) the change. */
  const wordsNow = (s) => (s.changed && s.page ? (s.page > 1 ? s.q.more : s.q.change) : s.q.text); g.wordsNow = wordsNow;
  /** Level 5: the guest changes her mind. From now on her order is the new one; the card shows only what is different. */
  const turnMind = (s) => { const t = s.q.talk, m = t.first.hot && t.first.hot.what, on = m && (g.grill.some((x) => x && x.what === m) || (s.plate.hot && s.plate.hot.what === m)); s.changed = true; s.due = 0; s.page = 1; s.open = true; s.turnT = 0; g.hush = 1.2; g.turns += 1; g.tip = null; s.q = { ...(t.alt && on ? t.alt : t.then), id: s.q.id, who: '', text: t.text, change: t.change, talk: t }; g.line = s.q.change; g.toSay = s.q.change; };
  /** The last guest: "one more thing", said when the plate is ready. */
  const turnAgain = (s) => { const m = s.q.talk.more; s.last = true; s.page = 2; s.turnT = 0; g.hush = 1.2; g.turns += 1; g.tip = null; s.q = { ...s.q, dish: m.dish, fill: m.fill, hot: m.hot, parts: m.parts, more: m.text }; g.line = m.text; g.toSay = m.text; };
  /** Is it time for that? When the food in question is on the plate, the meat on the grill, or at the latest after four things. */
  const mayTurn = () => { const s = me(), t = s.q.talk; if (!t || s.changed || s.due > 0) return; const p = s.plate, m = t.first.hot && t.first.hot.what, on = m && (g.grill.some((x) => x && x.what === m) || p.hot); s.touches += 1; if (t.when === 'food' ? p.fill.includes(t.x) : t.when === 'grill' ? on : p.dish && s.touches > 1) s.due = 0.55; else if (s.touches > 4 && (p.fill.length || p.hot)) s.due = 0.55; };
  // ---- who stands at the counter
  const fill = () => {
    if (g.seats.some((s) => s && s.kind === 'trial')) return;
    for (let i = 0; i < SEATS; i++) if (!g.seats[i]) {
      const once = g.seats.some((s) => s && s.kind === 'once') ? null : g.at < S.PLATES ? back.due(g.n) : null;
      if (once) g.seats[i] = seat('once', make(once.id), faceFor(five ? '' : S.frame(once.id).who));
      else if (g.at < S.PLATES) { const k = g.at++; g.seats[i] = seat('plate', orders[k], faces[k], k + 1); seen.push(orders[k].id); }
    }
  };
  const turnTo = (i) => { if (!g.seats[i]) return; g.cur = i; const s = me(); g.line = wordsNow(s); if (!s.heard) { s.heard = true; g.toSay = s.q.text; } };
  const next = (left) => {      // the guest of this seat has gone
    const other = (left + 1) % SEATS, waits = left >= 0 && other !== left && !!g.seats[other]; if (left >= 0) { if (g.seats[left].kind === 'trial') g.grill = [null, null]; g.seats[left] = null; } g.shown = null; g.calm = 0.5; g.tip = null; if (five && !g.gone && g.n >= 3) flyAway(); fill(); if (!g.seats.some(Boolean)) { finish(); return; }
    turnTo(waits ? other : g.seats.findIndex(Boolean));
  };
  /** Level 5, after three plates: a seagull takes all the tomatoes (or eggs); Leo says what to use instead. The guests who come now ask for them. */
  const flyAway = () => { g.gone = gull.lost; g.news = { line: S.gullSays(gull, grade), age: 0 }; for (const s of g.seats) if (s) s.plate.fill = s.plate.fill.filter((f) => f !== gull.lost); };
  const closeNews = () => { if (g.news.age < 0.8) return; g.news = null; g.calm = 0.5; const s = me(); if (s) { g.line = wordsNow(s); g.toSay = s.open ? g.line : ''; } };
  const finish = () => { g.over = true; const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.PLATES, skill: goal && !helper && (level === 1 ? !g.slips : level === 2 ? g.plans >= S.PLANS : five ? !g.slips : !g.yawns), helper }; };
  // ---- cooking
  /** The child has begun: in level 3 the order closes (it stays open while a plate that came back is mended). */
  const touch = () => { const s = me(); s.started = true; if (level >= 3 && s.open && !s.tries && !s.changed) s.open = false; if (five) { s.page = s.changed && !s.tries ? (s.last ? 2 : 1) : s.page; mayTurn(); } };
  const dish = (d) => { const p = me().plate; if (p.dish === d) return; p.dish = d; p.fill = []; touch(); };
  const put = (i) => { const s = me(), p = s.plate, f = p.dish && S.SHELF[p.dish][i]; if (!f) return; if (f === g.gone) { g.news = { line: S.gullSays(gull, grade), age: 0, again: true }; g.line = g.news.line; again(g); return; } const k = p.fill.indexOf(f); if (k >= 0) p.fill.splice(k, 1); else { p.fill.push(f); g.drop = { seat: g.cur, id: f, t: 0.26 }; if (!s.q.fill.includes(f) && (!five || s.changed)) s.slip = true; } touch(); };
  const toGrill = (i) => { if (level < 2 || !S.HOT[i]) return; const h = me().plate.hot, back = five && h && h.what === S.HOT[i] && h.done === 'right'; const k = g.grill.findIndex((x) => !x); if (k < 0) { tip('The grill is full.'); return; } g.grill[k] = { what: S.HOT[i], s: back ? S.GRILL.right + 4 : 0, age: 0 }; if (back) me().plate.hot = null; touch(); };
  const take = (k) => {
    const x = g.grill[k]; if (!x) return; const how = S.cookedAt(x.s); if (how === 'raw') { tip(`The ${x.what} is still raw. Wait a little!`); return; } g.grill[k] = null; if (how === 'burnt') { tip('It is burnt! Into the bin…'); g.binned = (g.binned || 0) + 1; return; }
    me().plate.hot = { what: x.what, done: how }; g.drop = { seat: g.cur, id: x.what, t: 0.26 }; touch();
  };
  const empty = () => { me().plate = blank(); };
  const ask = () => { const s = me(); if (five) { if (s.changed) s.page = (s.page + 1) % (s.last ? 3 : 2); if (!s.open) s.looks += 1; s.open = true; g.tip = null; g.line = wordsNow(s); again(g); return; } if (s.open) { again(g); return; } s.open = true; s.looks += 1; if (s.kind === 'plate' && s.looks > S.LOOKS) { if (s.looks === S.LOOKS + 1) g.yawns += 1; s.yawn = 2.6; } g.tip = null; g.line = s.q.text; again(g); };
  const visit = (i) => { if (i < 0 || !g.seats[i]) return; if (i === g.cur) { if (!me().open || (five && me().changed)) ask(); return; } turnTo(i); };
  // ---- plate check
  const serve = () => {
    const s = me(), p = s.plate, real = s.kind === 'plate'; if (g.hush > 0) { tip('Read what your guest says first!'); return; } if (!p.dish) { tip('Choose a dish first!'); return; } if (!p.fill.length && !p.hot) { tip('There is no food on this plate yet.'); return; } if (five && !s.changed) { turnMind(s); return; } if (five && s.q.talk.more && !s.last && !s.tries) { turnAgain(s); return; }
    const bad = S.check(s.q, p), ok = !bad.length, forgot = five && bad.length > 1 && bad.every((b) => b.mark && b.mark === bad[0].mark), busy = g.grill.some((x) => x && S.cookedAt(x.s) !== 'burnt' && g.seats.some((o) => o && o !== s && o.q.hot && o.q.hot.what === x.what)), pick = (a) => a[Math.floor(rnd() * a.length) % a.length]; s.tries += 1; let gain = 0;
    if (s.tries === 1 && real) { g.n += 1; g.marks[s.no - 1] = ok ? 'right' : 'wrong'; if (ok) g.right += 1; else back.missed(g.n, s.q.id, s.q.id); if (s.slip) g.slips += 1; }
    const mind = ok && level === 3 && real && s.tries === 1 && !s.looks, plan = ok && level >= 2 && real && busy;
    if (ok && s.kind !== 'trial') { gain = s.kind === 'once' ? S.PAY.once : s.tries > 1 ? S.PAY.mended : S.PAY.right; if (s.kind === 'once') back.mended(s.q.id); if ((level === 1 || five) && real && s.tries === 1 && !s.slip) gain += S.PAY.careful; if (mind) { gain += S.PAY.mind; g.kept += 1; } if (plan) { gain += S.PAY.plan; g.plans += 1; } g.pts += gain; }
    const T = S.THANKS, m = s.q.hot, line = ok ? (s.tries > 1 ? pick(T.mended) : pick([...T.any.slice(0, 3), ...(mind ? T.mind : five && rnd() < 0.5 && S.check(s.q, s.q.talk.first).length ? T.turned : m && rnd() < 0.6 ? T[m.done] : T.any)])).replace('{m}', m ? m.what : '') : bad[0].line, last = ok || s.tries > 1 || (bad.length > 1 && !forgot); if (ok) g.served += 1;
    g.shown = { seat: g.cur, ok, last, bad, line, gain, mind, plan, forgot, made: { ...p, fill: [...p.fill] }, ...hold(ok ? 1.4 : last ? 3.6 : 2.8, line) }; g.tip = null; say(g, line, 0.9); s.fault = bad[0] || null; if (five) { const m = s.fault && s.fault.mark.toLowerCase(), has = (l) => l && l.toLowerCase().includes(m); s.page = !m ? (s.last ? 2 : 1) : has(s.q.more) ? 2 : has(s.q.change) ? 1 : 0; }
  };
  // ---- hands
  const busy = () => g.over || !me() || !!g.news || skip(g);
  g.hear = () => { if (g.over || !me()) return; if (g.shown || g.news) again(g); else ask(); };
  // "Chưa hiểu" (ui/arcade.js): a closed order stays closed
  g.whyLine = () => { if (g.news) return g.news.line; const s = me(); return [g.shown ? g.shown.line : '', s && (s.open || g.shown) ? wordsNow(s) : '']; };
  g.info = () => { const s = me(); return (s && s.kind === 'trial' ? 'Làm thử' : `${g.over ? S.PLATES : (s && s.no) || g.n}/${S.PLATES} · ✔ ${g.right}`) + (g.pts ? ` · ${g.pts}đ` : ''); };
  g.key = (code) => {
    if (g.news && !g.over) { if (['Enter', 'NumpadEnter', 'Space'].includes(code)) closeNews(); return; }
    if (busy()) return; const p = me().plate, i = pickIndex(code, 9), turn = (d) => dish(S.DISHES[p.dish ? (S.DISHES.indexOf(p.dish) + d + 4) % 4 : d > 0 ? 0 : 3]);
    if (i >= 0) { if (i > 5) toGrill(i - 6); else if (p.dish) put(i); else if (i < 4) dish(S.DISHES[i]); }
    else if (code === 'ArrowLeft' || code === 'KeyA') turn(-1); else if (code === 'ArrowRight' || code === 'KeyD') turn(1); else if (/^Arrow(Up|Down)$|^Key[WS]$/.test(code)) visit(g.cur ? 0 : SEATS - 1 || -1);
    else if (code === 'KeyZ') take(0); else if (code === 'KeyX') take(1); else if (code === 'Backspace' || code === 'Delete') empty(); else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') serve();
  };
  g.click = (x, y) => {
    if (g.over || !me()) return; if (g.news) { if (inBox(x, y, HEAR_HIT)) again(g); else closeNews(); return; } if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; const hit = (f, n) => Array.from({ length: n }, (_, i) => i).find((i) => inBox(x, y, f(i))); let i;
    if (inBox(x, y, AT.serve)) serve(); else if (inBox(x, y, AT.bin)) empty(); else if ((i = hit(AT.guest, SEATS)) !== undefined) visit(i); else if ((i = hit(AT.tab, 4)) !== undefined) dish(S.DISHES[i]);
    else if (!me().plate.dish) { if ((i = hit(AT.dish, 4)) !== undefined) dish(S.DISHES[i]); else if (level > 1 && (i = hit(AT.raw, 3)) !== undefined) toGrill(i); else if (level > 1 && (i = hit(AT.fire, 2)) !== undefined) take(i); }
    else if ((i = hit(AT.food, 6)) !== undefined) put(i); else if (level > 1 && (i = hit(AT.raw, 3)) !== undefined) toGrill(i); else if (level > 1 && (i = hit(AT.fire, 2)) !== undefined) take(i);
  };
  // ---- time
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.drop && (g.drop.t -= dt) <= 0) g.drop = null; for (const s of g.seats) if (s) { s.age += dt; s.yawn = Math.max(0, s.yawn - dt); s.turnT += dt; }
    if (g.over) { g.endT += dt; return; }
    if (g.news) { g.news.age += dt; return; } g.hush = Math.max(0, g.hush - dt); { const s = me(); if (s && s.due > 0 && !g.shown && (s.due -= dt) <= 0) turnMind(s); }
    if (g.shown) { if (!wane(g, dt)) return; const { seat: i, last } = g.shown; if (last) next(i); else { g.shown = null; g.calm = 0.5; g.seats[i].open = true; g.line = wordsNow(g.seats[i]); } return; }
    const trial = me() && me().kind === 'trial'; for (const x of g.grill) if (x) { const was = S.cookedAt(x.s); x.age += dt; x.s += dt; if (helper) x.s = Math.min(x.s, S.GRILL.smoke - 1); if (trial) x.s = Math.min(x.s, S.GRILL.well - 2); if (S.cookedAt(x.s) === 'burnt' && was !== 'burnt') { g.burnt += 1; tip(`Oh no, the ${x.what} is burnt!`); } }
  };
  g.done = () => (g.over && g.endT > 3.4 ? { id: 'cafe', score: g.pts, right: g.right, asked: S.PLATES, study: 'reading', ...g.result, pts: g.pts, seen, miss: back.miss, text: `Seaside Café: ${g.right} of ${S.PLATES} plates right!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => (five ? ideaLate(5, c, t) : idea(level, c, t)); g.serve = serve;
  if (first) { g.seats[0] = seat('trial', five ? talkOrder(S.trialTalk()) : S.TRIALS[level - 1](), trialFace); turnTo(0); } else next(-1);
  g.calm = 0; return g;
}

// ================================================================ levels 4 and 6 (23/12, turn 144)
const blankPlate = () => ({ dish: null, fill: [], hot: null }), pickOne = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const placeOf = (x, y, f, n) => Array.from({ length: n }, (_, i) => i).find((i) => inBox(x, y, f(i)));
/** The hands at the stove, the same for both games: the plate the child works at is o.plate(). g.grill has one place for each pan. */
function cookHands(g, o) {
  const h = {
    dish(d) { const p = o.plate(); if (p.dish === d) return; p.dish = d; p.fill = []; },
    turn(d) { const p = o.plate(); h.dish(S.DISHES[p.dish ? (S.DISHES.indexOf(p.dish) + d + 4) % 4 : d > 0 ? 0 : 3]); },
    put(i) { const p = o.plate(), f = p.dish && S.SHELF[p.dish][i]; if (!f) return; const k = p.fill.indexOf(f); if (k >= 0) p.fill.splice(k, 1); else { p.fill.push(f); g.drop = { id: f, t: 0.26 }; } },
    toGrill(i) { if (!S.HOT[i]) return; const k = g.grill.findIndex((x) => !x); if (k < 0) { o.tip(g.grill.length > 2 ? 'All three pans are full.' : 'The grill is full.'); return; } g.grill[k] = { what: S.HOT[i], s: 0, age: 0 }; if (o.filled) o.filled(); },
    take(k) {
      const x = g.grill[k]; if (!x) return; const how = S.cookedAt(x.s); if (how === 'raw') { o.tip(`The ${x.what} is still raw. Wait a little!`); return; } g.grill[k] = null;
      if (how === 'burnt') { o.tip('It is burnt! Into the bin…'); g.binned = (g.binned || 0) + 1; return; } o.plate().hot = { what: x.what, done: how }; g.drop = { id: x.what, t: 0.26 };
    },
    empty() { const p = o.plate(); p.dish = null; p.fill = []; p.hot = null; },
    ready() { const p = o.plate(); if (!p.dish) { o.tip('Choose a dish first!'); return false; } if (!p.fill.length && !p.hot) { o.tip('There is no food on this plate yet.'); return false; } return true; },
    heat(dt, trial) { for (const x of g.grill) if (x) { const was = S.cookedAt(x.s); x.age += dt; x.s += dt; if (o.helper) x.s = Math.min(x.s, S.GRILL.smoke - 1); if (trial) x.s = Math.min(x.s, S.GRILL.well - 2); if (S.cookedAt(x.s) === 'burnt' && was !== 'burnt') { g.burnt += 1; o.tip(`Oh no, the ${x.what} is burnt!`); } } },
    /** The keys that cook. True: the key was one of them. */
    key(code) { const i = pickIndex(code, 9), p = o.plate(); if (i > 5) h.toGrill(i - 6); else if (i >= 0) { if (p.dish) h.put(i); else if (i < 4) h.dish(S.DISHES[i]); } else if (code === 'ArrowLeft' || code === 'KeyA') h.turn(-1); else if (code === 'ArrowRight' || code === 'KeyD') h.turn(1); else if (/^Key[ZXC]$/.test(code) && 'ZXC'.indexOf(code[3]) < g.grill.length) h.take('ZXC'.indexOf(code[3])); else if (code === 'Backspace' || code === 'Delete') h.empty(); else return false; return true; },
    /** The places that cook. */
    click(x, y, AT) { let i; if (inBox(x, y, AT.bin)) h.empty(); else if ((i = placeOf(x, y, AT.tab, 4)) !== undefined) h.dish(S.DISHES[i]); else if ((i = placeOf(x, y, AT.raw, 3)) !== undefined) h.toGrill(i); else if ((i = placeOf(x, y, AT.fire, g.grill.length)) !== undefined) h.take(i); else if (!o.plate().dish) { if ((i = placeOf(x, y, AT.dish, 4)) !== undefined) h.dish(S.DISHES[i]); } else if ((i = placeOf(x, y, AT.food, 6)) !== undefined) h.put(i); },
  };
  return h;
}
const isEnter = (code) => code === 'Enter' || code === 'NumpadEnter' || code === 'Space';

// ---------------------------------------------------------------- level 4: the family table
// g.view: 'kitchen' (the order can be read, one plate is made) or 'table' (the people; g.carry: the plate is in Leo's hands). g.table: the table of now:
// { kind: 'trial' | 'table' | 'once', people, text, orders: [{ q, at, who, no, tries, served }], none, late, came }. The order stays in the kitchen: who
// goes back to read it with a plate in her hands loses nothing but the third star.
function familyGame(rnd, { grade = 6, level = 4, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[3], menu = S.makeMenu(rnd), seen = [], back = new Again(1), freshOne = (pool) => pickFresh(pool.filter((f) => !seen.includes(f.id)).length ? pool.filter((f) => !seen.includes(f.id)) : pool, 1, st || {}, rnd)[0];
  const tables = S.makeTables(grade, menu, rnd, freshOne).map((t) => ({ ...t, kind: 'table' })); let no = 0; for (const t of tables) { for (const o of [...t.orders].sort((a, b) => t.text.indexOf(a.q.sentence) - t.text.indexOf(b.q.sentence))) o.no = ++no; if (t.late) t.late.no = ++no; }
  for (const t of tables) for (const o of [...t.orders, ...(t.late ? [t.late] : [])]) if (!seen.includes(o.q.id)) seen.push(o.q.id);
  const g = { title: '🍳 Seaside Café', tap: true, music: 'jazz', look: 'chef', hostName: 'Leo', levelRow: row, level, helper, menu, tables, AT: AT4, TABLE: TABLE_AT, seatAt,
    help: 'Đọc hết lời gọi món (R: nghe). Nấu MỘT đĩa: món ← →, nguyên liệu 1–6, nướng 7 8 9, lấy ra Z X. Enter: bưng ra bàn, rồi bấm 1–4 (hoặc bấm vào người) để trao. ↑: ra bàn xem ai ngồi đâu. Backspace: làm lại, hoặc quay về bếp. Không tính giờ!',
    view: 'kitchen', viewT: 9, table: null, carry: false, choice: -1, plate: blankPlate(), grill: [null, null], n: 0, right: 0, pts: 0, marks: [], shown: null, tip: null, backs: 0, peeked: false, note: null, drop: null, over: false, endT: 0, toSay: '', burnt: 0, step: 0, lateT: 0, lookT: 0, plans: 0 };
  const tip = (line, t = 3) => { g.tip = { line, t }; }, cook = cookHands(g, { plate: () => g.plate, tip, helper }), waiting = () => g.table.orders.filter((o) => !o.served), people = () => g.table.people.filter((_, i) => !(g.table.late && !g.table.came && i === g.table.late.at));
  g.waiting = waiting; g.people = people; g.orderText = () => (g.table.came ? g.table.late.q.text : g.table.text); g.speaker = () => g.table.people[g.table.came ? g.table.late.at : 0];
  /** The people as they sit: seat number → index in table.people (-1: an empty chair). */
  const seated = () => { const t = g.table, n = t.people.length; return Array.from({ length: n }, (_, k) => t.people.findIndex((p, i) => p.seat === k && !(t.late && !t.came && i === t.late.at))); }; g.seated = seated;
  const go = (view) => { if (g.view === view) return; g.view = view; g.viewT = 0; g.tip = null; g.choice = -1; g.line = view === 'kitchen' ? g.orderText() : g.carry ? S.TABLE_SAYS.ask : S.TABLE_SAYS.look; };
  const comeLate = () => { const t = g.table; t.came = true; t.orders.push({ ...t.late, at: t.late.at, tries: 0, served: false }); g.lateT = 0; g.view = 'table'; g.viewT = 9; g.carry = false; g.note = null; g.line = t.late.q.text; g.toSay = g.line; g.arrive = true; };
  const lay = (t) => { g.table = t; for (const o of t.orders) { o.tries = 0; o.served = false; } for (const o of t.given || []) { o.served = true; o.given = true; } t.orders = [...t.orders, ...(t.given || [])]; t.came = false; g.plate = blankPlate(); g.grill = [null, null]; g.note = null; g.view = 'kitchen'; g.viewT = 9; g.carry = false; g.arrive = false; g.newT = 0; if (t.late && !waiting().length) { comeLate(); return; } g.line = t.text; g.toSay = t.text; };
  const next = () => {
    if (g.table && waiting().length) { g.view = 'kitchen'; g.viewT = 0; g.line = g.orderText(); return; }
    if (g.table && g.table.late && !g.table.came) { comeLate(); return; } if (g.table && g.table.kind !== 'once' && g.table.kind !== 'trial') { const o = back.due(g.n); if (o) { lay({ ...S.onceTable(o.id, grade, menu, rnd), kind: 'once', of: o.id }); return; } }
    if (g.step < tables.length) { lay(tables[g.step++]); return; } g.over = true; const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.PLATES, skill: goal && !helper && !g.backs, helper }; g.line = goal ? 'What a day!' : 'See you again!';
  };
  /** To the table with the plate. */
  const carry = () => { if (!cook.ready()) return; g.carry = true; g.note = null; go('table'); g.line = S.TABLE_SAYS.ask; say(g, g.line); };
  const toKitchen = () => { if (g.carry) { g.carry = false; g.peeked = true; if (g.table.kind === 'table') g.backs += 1; } g.arrive = false; go('kitchen'); };
  /** What somebody has on her plate, for the child who only looks. */
  const look = (i) => { const p = g.table.people[i], o = g.table.orders.find((x) => x.at === i && x.served), q = o && o.q; if (!p) return; g.lookT = 0; tip(q ? `${q.hot ? `${q.hot.what} ` : ''}${q.dish}: ${q.fill.join(', ')}${q.hot ? `, ${S.COOKED[q.hot.done]}` : ''}` : 'No plate here yet.', 4); g.tip.seat = p.seat; };
  const giveTo = (seat) => {
    const i = seated()[seat]; if (i === undefined || i < 0) return; g.choice = seat; if (!g.carry) { look(i); return; } const t = g.table, mine = t.orders.find((o) => o.at === i); if (mine && mine.served) { tip('I have got my plate already, thank you!'); g.tip.seat = seat; return; }
    const wait = waiting(), r = S.give(wait, g.plate, mine), own = r.order || [...wait].sort((a, b) => S.check(a.q, g.plate).length - S.check(b.q, g.plate).length)[0], real = t.kind === 'table', T = S.TABLE_SAYS, meal = { ...g.plate, fill: [...g.plate.fill] }; own.tries += 1; let gain = 0;
    if (own.tries === 1 && real) { g.n += 1; g.marks[own.no - 1] = r.ok ? 'right' : 'wrong'; if (r.ok) g.right += 1; else back.missed(g.n, own.q.id, own.q.id); }
    const mind = r.ok && real && own.tries === 1 && !g.peeked; if (r.ok && t.kind !== 'trial') { gain = t.kind === 'once' ? S.PAY.once : own.tries > 1 ? S.PAY.mended : S.PAY.right; if (t.kind === 'once') back.mended(t.of); if (mind) gain += S.PAY.mind; g.pts += gain; }
    const last = r.ok || own.tries > 1 || (!r.other && r.bad.length > 1), line = r.ok ? pickOne(T.thanks, rnd) : i === t.none ? pickOne(T.none, rnd) : r.other ? pickOne(T.other, rnd) : r.bad[0].line;
    g.shown = { seat, at: i, ok: r.ok, other: r.other, last, bad: r.bad, line, own, gain, made: meal, ...hold(r.ok ? 1.5 : last ? 3.8 : 2.8, line) }; g.tip = null; say(g, line, 0.9);
  };
  const after = () => {
    const s = g.shown, o = s.own; g.shown = null; g.choice = -1; if (s.last) { g.peeked = false; o.served = true; g.carry = false; g.plate = blankPlate(); next(); return; } if (s.other) { g.line = S.TABLE_SAYS.ask; return; }
    g.carry = false; g.note = { look: g.table.people[s.at].look, line: s.line, mark: s.bad[0].mark }; g.view = 'kitchen'; g.viewT = 0; g.line = g.orderText();
  };
  g.hear = () => { if (g.over || !g.table) return; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the order hangs in the kitchen, not at the table
  g.whyLine = () => (g.view === 'kitchen' && !g.shown ? [g.note ? g.note.line : '', g.orderText()] : g.line);
  g.info = () => (g.table && g.table.kind === 'trial' ? 'Làm thử' : `${Math.min(S.PLATES, g.n + (g.over || g.shown || (g.table && (g.table.kind === 'once' || waiting().some((o) => o.tries))) ? 0 : 1))}/${S.PLATES} · ✔ ${g.right}`) + (g.pts ? ` · ${g.pts}đ` : '');
  g.key = (code) => {
    if (g.over || !g.table || skip(g)) return;
    if (g.view === 'table') {
      const n = g.table.people.length, i = pickIndex(code, n); if (i >= 0) { giveTo(i); return; } const step = (d) => { const s = seated(); let k = g.choice < 0 ? (d > 0 ? -1 : n) : g.choice; do k = (k + d + n) % n; while (s[k] < 0); g.choice = k; };
      if (code === 'ArrowLeft' || code === 'KeyA') step(-1); else if (code === 'ArrowRight' || code === 'KeyD') step(1); else if (code === 'Backspace' || code === 'Delete' || code === 'ArrowDown' || code === 'KeyS') toKitchen(); else if (isEnter(code)) { if (g.carry) { if (g.choice >= 0) giveTo(g.choice); else tip('Press 1, 2, 3… or tap a person.'); } else if (g.viewT > 0.5 && (!g.arrive || g.lateT > 0.8)) toKitchen(); } return;
    }
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'KeyT') { go('table'); return; } if (isEnter(code)) carry(); else cook.key(code);
  };
  g.click = (x, y) => {
    if (g.over || !g.table) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return;
    if (g.view === 'table') { if (inBox(x, y, TABLE_AT.back)) { if (g.viewT > 0.3 && (!g.arrive || g.lateT > 0.8)) toKitchen(); return; } const i = placeOf(x, y, (k) => seatAt(k, g.table.people.length), g.table.people.length); if (i !== undefined) giveTo(i); return; }
    if (inBox(x, y, AT4.serve)) carry(); else if (inBox(x, y, AT4.window)) go('table'); else cook.click(x, y, AT4);
  };
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.drop && (g.drop.t -= dt) <= 0) g.drop = null; g.viewT += dt; g.newT += dt; g.lateT += dt; g.lookT += dt; if (g.over) { g.endT += dt; return; } if (g.shown) { if (wane(g, dt)) after(); return; } if (g.view === 'kitchen') cook.heat(dt, g.table.kind === 'trial');
  };
  g.done = () => (g.over && g.endT > 3.4 ? { id: 'cafe', score: g.pts, right: g.right, asked: S.PLATES, study: 'reading', ...g.result, pts: g.pts, seen, miss: back.miss, text: `Family table: ${g.right} of ${S.PLATES} plates right!` } : null);
  const art = familyPainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaLate(4, c, t); g.serve = carry; g.giveTo = giveTo; if (first) lay({ ...S.trialTable(), kind: 'trial' }); else next(); return g;
}

// ---------------------------------------------------------------- level 6: the birthday party
// g.stage: 'cook' (six plates, three pans), 'hide' (after three plates the birthday child comes too early), 'cake' (icing and candles), 'dark' (light off, the
// door opens, the candles are blown out), then g.over. g.page: the page lies open over everything; the pans stand still while it is read.
function partyGame(rnd, { grade = 6, level = 6, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[5], one = (pool) => pickFresh(pool, 1, st || {}, rnd)[0], real = S.makeParty(one(S.pagesFor(grade)).id, rnd), hide = one(S.hidesFor(grade)), seen = [real.id, hide.id], miss = new Set(), fine = (s) => s.replace('{B}', S.NAME[real.b]);
  const g = { title: '🍳 Seaside Café', tap: true, music: 'jazz', look: 'chef', hostName: 'Leo', levelRow: row, level, helper, party: real, hide, AT: AT6, HIDE: HIDE_AT, CAKE: CAKE_AT, PAGE: PAGE_AT, BLOW: BLOW_AT, name: S.NAME[real.b],
    help: 'Đọc trang giấy (mở lại bằng R bao nhiêu lần cũng được, chảo đứng yên lúc con đọc). ↑ ↓ hoặc bấm vào tên: chọn nấu cho ai. Món ← →, nguyên liệu 1–6, nướng 7 8 9, lấy ra Z X C. Enter: dọn món. Cuối cùng là bánh và nến. Không tính giờ!',
    stage: 'cook', stageT: 0, page: true, pageT: 0, pages: 0, cur: 0, plates: [], state: [], tries: [], grill: [null, null, null], n: 0, right: 0, pts: 0, shown: null, tip: null, fault: null, drop: null, over: false, endT: 0, toSay: '', burnt: 0, full: 0, hid: '', cake: { ice: '', candles: 7 }, cakeTry: 0, cakeOk: false, blown: false, trial: false };
  const tip = (line, t = 3) => { g.tip = { line, t }; };
  /** Three pans at once, all of them for plates that still wait: that is a plan. The same food does not count twice. */
  const filled = () => { if (g.trial || !g.grill.every(Boolean) || g.grill.filter((x) => !x.told).length < 2) return; const need = g.party.orders.filter((_, i) => !g.state[i] && !g.plates[i].hot).map((q) => q.hot.what); for (const x of g.grill) { const k = need.indexOf(x.what); if (k < 0) return; need.splice(k, 1); } for (const x of g.grill) x.told = true; g.full += 1; g.pts += S.PAY.plan; tip('Three pans at once: what a chef!'); };
  const cook = cookHands(g, { plate: () => g.plates[g.cur], tip, helper, filled });
  const setUp = (party, trial) => { g.party = party; g.trial = trial; g.plates = party.guests.map(blankPlate); g.state = party.guests.map(() => ''); g.tries = party.guests.map(() => 0); g.cur = 0; g.grill = [null, null, null]; g.fault = null; open(); }, open = () => { g.page = true; g.pageT = 0; g.pages += 1; g.tip = null; g.line = g.party.text; if (g.pages === 1 || (g.pages === 2 && !g.trial && first)) g.toSay = g.party.text; };
  const shut = () => { if (g.pageT < 0.6) return; g.page = false; g.line = g.stage === 'cake' ? S.PARTY_SAYS.cake : g.party.text; }, stage = (s, line) => { g.stage = s; g.stageT = 0; g.tip = null; g.line = line; g.toSay = line; };
  const chooseGuest = (i) => { if (i < 0 || i >= g.party.guests.length) return; if (g.state[i]) { tip(`${S.NAME[g.party.guests[i]]} has got a plate already.`); return; } if (i !== g.cur) { g.cur = i; if (g.fault && g.fault.i !== i) g.fault = null; } }, stepGuest = (d) => { const n = g.party.guests.length; let k = g.cur; for (let j = 0; j < n; j++) { k = (k + d + n) % n; if (!g.state[k]) break; } chooseGuest(k); };
  const serve = () => {
    if (!cook.ready()) return; const i = g.cur, q = g.party.orders[i], p = g.plates[i], bad = S.check(q, p), ok = !bad.length; g.tries[i] += 1; const t1 = g.tries[i] === 1; let gain = 0; if (t1 && !g.trial) { g.n += 1; if (ok) g.right += 1; else miss.add(q.id); g['m' + i] = ok; }
    if (ok && !g.trial) { gain = t1 ? S.PAY.right : S.PAY.mended; g.pts += gain; } const last = ok || !t1 || bad.length > 1, line = ok ? pickOne(t1 ? ['Yes, just as the page says!', 'A perfect party plate!', 'That is right. Yummy!'] : S.THANKS.mended, rnd) : S.partyLine(bad[0].line, S.NAME[g.party.guests[i]]);
    g.shown = { i, seat: 0, ok, last, bad, line, gain, made: { ...p, fill: [...p.fill] }, ...hold(ok ? 1.3 : last ? 3.8 : 3, line) }; g.tip = null; say(g, line, 0.9);
  };
  const after = () => {
    const s = g.shown; g.shown = null; if (!s.last) { g.fault = { i: s.i, mark: s.bad[0].mark, line: s.line }; return; } g.fault = null; g.state[s.i] = g.trial ? 'ok' : g['m' + s.i] ? 'ok' : 'no'; if (!s.ok) { const q = g.party.orders[s.i]; g.plates[s.i] = { dish: q.dish, fill: [...q.fill], hot: { ...q.hot } }; }
    if (g.trial) { setUp(real, false); return; } const left = g.state.findIndex((x) => !x); if (left < 0) { g.grill = [null, null, null]; stage('cake', S.PARTY_SAYS.cake); return; } g.cur = g.state.findIndex((x, i) => !x && i > s.i); if (g.cur < 0) g.cur = left; if (g.n === 3 && !g.hid) stage('hide', `${fine(S.PARTY_SAYS.early)}`);
  };
  /** Where does the cake go? */
  const hideIn = (k) => { const place = S.PLACES[k]; if (!place || g.hid || g.stageT < 0.6) return; g.hid = place; g.hidOk = place === hide.place; g.stageT = 0; if (g.hidOk) g.pts += 30; else miss.add(hide.id); g.line = g.hidOk ? S.PARTY_SAYS.smell : S.PARTY_SAYS.nearly; say(g, g.line, 0.9); };
  const lookAgain = (what) => { tip(S.PARTY_SAYS.again.replace('{what}', what === 'ice' ? 'what colour' : real.cake.ask), 5); say(g, g.tip.line, 0.9); };
  const serveCake = () => {
    if (g.cakeDone) return; if (!g.cake.ice) { tip('Choose the colour of the cake first!'); return; } const bad = S.checkCake(real.cake, g.cake); g.cakeTry += 1; if (!bad) { g.cakeOk = g.cakeTry === 1; g.pts += g.cakeOk ? 60 : 20; } else if (g.cakeTry === 1) { lookAgain(bad); return; }
    g.cakeDone = bad ? 'shown' : 'right'; g.stageT = 0; g.cake = { ice: real.cake.ice, candles: real.cake.candles }; g.tip = null; g.line = bad ? S.PARTY_SAYS.shown : S.PARTY_SAYS.right; say(g, g.line, 0.9);
  };
  const blow = () => { if (g.blown || g.stageT < 1.6) return; g.blown = true; g.stageT = 0; g.line = S.PARTY_SAYS.done; say(g, g.line); };
  const dark = () => { stage('dark', fine(S.PARTY_SAYS.surprise)); }, end = () => { g.over = true; const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.PLATES && g.cakeOk, skill: goal && !helper && g.full >= 2, helper }; };
  g.hear = () => { if (g.over) return; if (g.stage === 'cook' || g.stage === 'cake') { if (g.shown || (g.stage === 'cake' && g.cakeDone)) again(g); else if (g.page) again(g); else open(); } else again(g); };
  // "Chưa hiểu" (ui/arcade.js): only while the page of the party lies open
  g.whyLine = () => { if (g.page || g.shown || g.stage === 'hide') return g.stage === 'hide' && !g.shown ? (g.hid ? [g.line, g.hidOk ? '' : g.hideText] : g.stageT > 1.7 ? g.hideText : g.line) : g.page ? g.party.text : g.line; if (g.stage === 'cake') return !g.cakeDone && g.tip ? g.tip.line : g.line; return g.stage === 'dark' && (g.blown || g.stageT >= 0.9) ? g.line : ''; };
  g.info = () => (g.trial ? 'Làm thử' : `${Math.min(S.PLATES, g.state.filter(Boolean).length + 1)}/${S.PLATES} · ✔ ${g.right}`) + (g.pts ? ` · ${g.pts}đ` : '');
  const cakeKey = (code) => { const i = pickIndex(code, 4); if (g.cakeDone) return; if (i >= 0) g.cake.ice = S.ICING[i]; else if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowDown') g.cake.candles = Math.max(6, g.cake.candles - 1); else if (code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowUp') g.cake.candles = Math.min(15, g.cake.candles + 1); else if (isEnter(code)) serveCake(); };
  g.key = (code) => {
    if (g.over || skip(g)) return; if (g.page) { if (isEnter(code) || code === 'Backspace') shut(); return; }
    if (g.stage === 'hide') { if (g.hid) { if (isEnter(code) && g.stageT > 0.8) g.stageT = 99; } else hideIn(pickIndex(code, 3)); return; } if (g.stage === 'cake') { if (g.cakeDone && isEnter(code) && g.stageT > 0.8) g.stageT = 99; else cakeKey(code); return; } if (g.stage === 'dark') { if (isEnter(code)) blow(); return; }
    if (code === 'ArrowUp' || code === 'KeyW') stepGuest(-1); else if (code === 'ArrowDown' || code === 'KeyS') stepGuest(1); else if (isEnter(code)) serve(); else cook.key(code);
  };
  g.click = (x, y) => {
    if (g.over) return; if (g.page) { if (inBox(x, y, HEAR_HIT)) again(g); else shut(); return; } if (g.stage !== 'cook' && inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return; let i;
    if (g.stage === 'hide') { if (g.hid) { if (g.stageT > 0.8) g.stageT = 99; } else if ((i = placeOf(x, y, HIDE_AT, 3)) !== undefined) hideIn(i); return; } if (g.stage === 'dark') { if (inBox(x, y, BLOW_AT)) blow(); return; }
    if (g.stage === 'cake') { if (g.cakeDone) { if (g.stageT > 0.8) g.stageT = 99; } else if (inBox(x, y, CAKE_AT.page)) open(); else if (inBox(x, y, CAKE_AT.ok)) serveCake(); else if (inBox(x, y, CAKE_AT.less)) cakeKey('ArrowLeft'); else if (inBox(x, y, CAKE_AT.more)) cakeKey('ArrowRight'); else if ((i = placeOf(x, y, CAKE_AT.ice, 4)) !== undefined) g.cake.ice = S.ICING[i]; return; }
    if ((i = placeOf(x, y, AT6.guest, g.party.guests.length)) !== undefined) chooseGuest(i); else if (inBox(x, y, AT6.page)) open(); else if (inBox(x, y, AT6.serve)) serve(); else cook.click(x, y, AT6);
  };
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); if (g.tip && !g.page && (g.tip.t -= dt) <= 0) g.tip = null; if (g.drop && (g.drop.t -= dt) <= 0) g.drop = null; if (g.over) { g.endT += dt; return; } if (g.page) { g.pageT += dt; return; } g.stageT += dt;
    if (g.stage === 'cook') { if (g.shown) { if (wane(g, dt)) after(); } else cook.heat(dt, g.trial); return; }
    if (g.stage === 'hide') { if (!g.hid && !g.hinted && g.stageT > 1.7) { g.hinted = true; g.line = fine(hide.text); g.toSay = g.line; } if (g.hid && g.stageT > (g.hidOk ? 3.4 : 4.6)) { g.stage = 'cook'; g.stageT = 0; g.line = real.text; } return; }
    if (g.stage === 'cake') { if (g.cakeDone && g.stageT > (g.cakeDone === 'right' ? 2.2 : 3.4)) dark(); return; } if (g.stage === 'dark') { if (!g.blown && !g.wish && g.stageT > 2.4) { g.wish = true; g.line = fine(S.PARTY_SAYS.blow); g.toSay = g.line; } if (g.blown && g.stageT > 2.6) end(); }
  };
  g.done = () => (g.over && g.endT > 3.8 ? { id: 'cafe', score: g.pts, right: g.right, asked: S.PLATES, study: 'reading', ...g.result, pts: g.pts, seen, miss: [...miss], text: `Birthday party: ${g.right} of ${S.PLATES} plates right!` } : null);
  const art = partyPainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaLate(6, c, t); g.serve = serve; g.hideText = fine(hide.text); setUp(first ? S.trialParty() : real, first); return g;
}

export const MAP = { title: 'Seaside Café', look: 'chef', music: 'jazz', scene };
