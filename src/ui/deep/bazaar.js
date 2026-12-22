// (22/12, turn 142) Bazaar Bargain, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.14). The orders, the news and the change are in
// core/deep/bazaar.js, the pictures in ui/deep/bazaar_art.js. Without LEVELS the old game of ui/landgames.js runs.
// A visit: 8 tasks. A sale has two halves: 'sale' (fill g.tray from the six goods) and 'pay' (count g.coins into the hand); a point only when both are
// right at the first hand-over. A first mistake: the customer says which words decided and the child mends it (record points, and no change to count);
// a second one: Layla shows how. 'news' and 'star' (level 2) and 'noon' (level 3) are played with the same six goods. Nothing runs against the clock.
import * as S from '../../core/deep/bazaar.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, idea, scene, AT } from './bazaar_art.js';

const KIDS = ['nam', 'lily', 'zoe', 'ben', 'vy', 'tom', 'mia'], GROWN = ['amina', 'omar', 'woman', 'hassan', 'man', 'grandma', 'mum', 'dad', 'grandpa'], LAST = ['queen', 'explorer', 'racer'];

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], used = [], met = [], pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
  const faceFor = (who, last = false) => { const pool = Array.isArray(who) ? who : who === 'kid' ? KIDS : who === 'grown' ? GROWN : last ? LAST : [...KIDS, ...GROWN], free = pool.filter((l) => !met.includes(l)), look = pick(free.length ? free : pool); met.push(look); return look; };
  const steps = [...(first ? [{ kind: level === 2 ? 'news' : 'sale', trial: true }] : []), ...S.plan(level, rnd)], news = pickFresh(S.newsOf(grade), 2, st || {}, rnd);
  const g = { title: '🧺 Bazaar Bargain', music: 'jazz', learn: 'reading', tap: true, look: 'amina', hostName: 'Layla', levelRow: row, level, helper, grade,
    help: `Đọc hết lời khách (R: nghe lại). Phím 1–6: lấy hàng; Backspace: bỏ ra; Enter: đưa cho khách.${level === 3 ? ' Không có món khách cần thì nói "Sorry!" (phím 0).' : level === 2 ? ' Buổi sáng: đọc báo rồi chọn 3 món.' : ''} Thối tiền: phím 1–5; bút chì (P) tính giúp tổng tiền. Không tính giờ! ${prizeNote('bazaar', guest)}`,
    phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, marks: [], tips: 2, thrift: 0, stars: 0, noonOk: false, shelf: S.newShelf(rnd), left: null, tray: [], coins: [], sel: 0, q: null, pay: null, face: '', tries: 0, spoiled: false, pencil: false, fault: null,
    picks: [], star: '', best: '', noon: null, sold: [], empty: false, shown: null, tip: null, calm: 0, over: false, endT: 0, toSay: '' };
  if (level === 3) g.left = S.openStock(g.shelf, rnd);
  const back = new Again(2), seen = [], tip = (line, t = 2.6) => { g.tip = { line, t }; };
  const say1 = (line) => { g.line = line; g.toSay = line; };
  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.tip = null; g.calm = 0.5; g.tray = []; g.coins = []; g.tries = 0; g.spoiled = false; g.pencil = false; g.fault = null; g.pay = null; g.sel = 0; g.sold = [];
    if (g.step && g.step.trial && level === 3) { g.shelf = g.home; g.left = S.openStock(g.shelf, rnd); }
    const to = steps[g.at], calmer = to && to.kind === 'sale' && to.part !== 'note' && !to.trial && !(g.step && g.step.extra), once = calmer ? back.due(g.n) : null;
    g.step = once ? { kind: 'sale', extra: true, id: once.id, part: 'twist', wish: null } : to; if (!g.step) { finish(); return; } if (!once) g.at += 1;
    if (g.step.kind === 'news') startNews(); else if (g.step.kind === 'noon') startNoon(); else startSale();
  };
  const finish = () => { g.phase = 'over'; g.over = true; g.pts += g.tips * S.PAY.tip; const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.TASKS, skill: goal && !helper && (level === 1 ? g.thrift >= S.THRIFT : level === 2 ? g.stars === 2 : g.noonOk), helper }; };
  const startSale = () => {
    const s = g.step, isPay = S.PAYS.some((p) => p.id === s.id); g.phase = 'sale'; if (s.fresh) g.shelf = S.newShelf(rnd, g.shelf.map((x) => x.en));
    if (s.trial) { g.q = S.TRIALS[level - 1](); if (level === 3) { g.home = g.shelf; g.left = { ...S.TRIAL_LEFT }; g.shelf = Object.keys(g.left).map(S.good); } else if (!g.shelf.some((x) => x.en === 'apple')) g.shelf = [S.good('apple'), ...g.shelf.slice(1)]; g.pay = level === 1 ? S.TRIAL_PAY : null; g.face = 'lily'; met.push('lily'); say1(g.q.text); return; }
    const part = isPay ? 'warm' : s.part, all = S.idsFor(level, part, grade), free = all.filter((id) => !used.includes(id)), ids = pickFresh((free.length ? free : all).map((id) => ({ id })), 99, st || {}, rnd).map((x) => x.id), tryIds = [...(s.extra && !isPay ? [s.id] : []), ...ids, ...all];
    const nt = part === 'note' ? g.notes[s.note] : null, other = part === 'note' ? [g.notes[1 - s.note].id] : [];
    const make = () => { let q = null;
      if (level === 3) q = nt ? S.makeStockOrder({ ids: tryIds, left: g.left, x: nt.id, n: nt.n, not: other, rnd, grade }) : S.makeStockOrder({ ids: tryIds, left: g.left, hit: s.extra ? null : s.hit, not: other, rnd, grade }) || refill(() => S.makeStockOrder({ ids: tryIds, left: g.left, rnd, grade }));
      else for (const id of tryIds) { q = S.makeOrder({ id, shelf: g.shelf, first: level === 2 ? g.today : [], rnd, grade }); if (q) break; }
      if (nt && !q) q = refill(() => S.makeStockOrder({ ids: tryIds, left: g.left, rnd, grade }));
      return q; };
    // a customer with a wish about the change buys for a price that leaves enough change
    let q = make(), wish = null; if (s.wish) for (let k = 0; k < 40 && !wish; k++) { if (k) q = make(); wish = q.total ? S.makePay({ total: q.total, wish: true, grade, not: k < 25 ? used : [], rnd }) : null; }
    g.q = q; used.push(q.id); g.face = nt ? nt.who : faceFor(q.who, g.n === S.TASKS - 1); if (!s.extra) seen.push(q.id);
    if (isPay) g.pay = S.makePay({ total: q.total, id: s.id, grade, rnd }); else if (s.wish !== null && q.total) g.pay = wish || S.makePay({ total: q.total, grade, rnd });
    if (g.pay) { used.push(g.pay.id); if (g.pay.mark && !s.extra) seen.push(g.pay.id); } if (s.fresh) tip('Look! Layla has brought new goods.', 3.4); else if (g.filled) { g.filled = false; tip('Layla has filled the baskets again.', 3.4); } say1(q.text);
  };
  /** Nearly everything is sold: Layla fills the baskets again. */
  const refill = (make) => { g.left = S.openStock(g.shelf, rnd); g.filled = true; return make() || S.makeStockOrder({ ids: ['s1'], left: g.left, rnd, grade }); };
  const startNews = () => { g.phase = 'news'; const q = g.step.trial ? S.TRIALS[1]() : news[g.n < 4 ? 0 : 1]; g.q = q; g.shelf = q.goods.map(S.good).sort((a, b) => a.en.localeCompare(b.en)); g.picks = []; g.star = ''; g.best = ''; if (!g.step.trial) seen.push(q.id); say1(q.text); };
  const startNoon = () => { g.phase = 'noon'; g.noon = S.makeNoon(g.shelf, grade, rnd); g.left = { ...g.noon.left }; g.picks = []; g.notes = S.mixed(g.noon.notes.filter((x) => x.need), rnd); say1(g.noon.notes.map((x) => x.text).join(' ')); };
  // ---- points
  const real = () => !g.step.trial && !g.step.extra, mark = (ok) => { if (!real() || g.marks[g.n]) return; g.marks[g.n] = ok ? 'right' : 'wrong'; if (ok) g.right += 1; };
  const close = () => { if (real() && g.step.kind !== 'noon') g.n += 1; next(); };
  const wrong = (res, id, more = {}) => { g.tries += 1; g.spoiled = true; mark(false); if (real() && id && g.tries === 1) back.missed(g.n + 1, id, id); const last = g.tries >= (g.step.trial ? 3 : 2); if (last && g.phase === 'sale' && !res.mark) { const p = g.q.parts.find((x) => x.n) || g.q.parts.find((x) => x.mark); res = { ...res, mark: p ? p.mark : '' }; } g.fault = res; g.shown = { ok: false, last, line: res.line, mark: res.mark, kind: res.kind || '', bad: res.id || '', phase: g.phase, ...more, ...hold(last ? 4.2 : 2.8, res.line) }; g.tip = null; say(g, res.line, 0.9); };
  const praise = (line, more = {}) => { g.shown = { ok: true, last: true, line, phase: g.phase, ...more, ...hold(1.5, line) }; g.tip = null; g.fault = null; say(g, line, 0.95); };
  // ---- a sale
  const take = (i) => { const x = g.shelf[i]; if (!x) return; g.sel = i; const have = g.tray.filter((y) => y === x.en).length; if (g.left && have >= g.left[x.en]) { tip(g.left[x.en] ? `There ${g.left[x.en] === 1 ? 'is' : 'are'} no more ${S.kind(x)} in this basket.` : `Sold out! There ${x.en === 'loaf of bread' || x.en === 'fish' ? 'is' : 'are'} no ${S.kind(x)} left.`); return; } if (have >= S.MOST) { tip('That is a lot! The tray is full.'); return; } g.tray.push(x.en); g.drop = { id: x.en, i, t: 0.24 }; };
  const drop = (id) => { const k = g.tray.lastIndexOf(id); if (k >= 0) g.tray.splice(k, 1); };
  const pays = () => g.pay && !g.spoiled;
  const hand = (sorry = false) => {
    if (!sorry && !g.tray.length) { tip(level === 3 ? 'The tray is empty. Is there nothing to sell? Then say "Sorry!"' : 'The tray is still empty.'); return; } if (sorry) g.tray = [];
    const bad = S.check(g.q, g.tray)[0]; if (bad) { wrong(bad, g.q.id, { made: [...g.tray] }); return; } sell(); if (pays()) { g.phase = 'pay'; g.calm = 0.5; g.empty = false; g.sel = 0; g.fault = null; g.tries = 0; say1(g.pay.text); } else served();
  };
  const sell = () => { g.sold = Object.entries(g.q.want).flatMap(([k, n]) => new Array(n).fill(k)); g.soldAt = 0; if (g.left) for (const id of g.sold) g.left[id] = Math.max(0, g.left[id] - 1); };
  const count = (i) => { const v = S.COINS[i]; if (!v) return; g.sel = i; if (g.coins.length >= 12) { tip('That is a lot of coins! Take some away.'); return; } g.coins.push(v); g.empty = true; };
  const change = () => { if (!g.coins.length && !g.empty) { g.empty = true; tip('Give nothing back? Press again if you are sure.', 4); return; } const res = S.checkCoins(g.pay, g.coins); if (!res.ok) { wrong(res, g.pay.mark ? g.pay.id : '', { made: [...g.coins] }); return; } served(); };
  const pencil = () => { if (g.pencil) return; g.pencil = true; if (!helper && g.tips > 0) g.tips -= 1; };
  const served = () => {
    const clean = !g.spoiled, thrift = clean && real() && g.phase === 'pay' && S.thrifty(g.pay, g.coins); let gain = 0; mark(clean);
    if (g.step.extra) { if (clean) { gain = S.PAY.once; back.mended(g.step.id); } } else if (real()) { gain = clean ? S.PAY.right : S.PAY.mended; if (clean) g.tips += 1; if (thrift) { g.thrift += 1; gain += S.PAY.thrift; } } g.pts += gain;
    praise(g.spoiled ? pick(S.MENDED) : !g.q.total ? pick(S.SORRY) : g.phase === 'pay' && !g.pay.due ? pick(S.TIP) : pick(S.THANKS), { gain, thrift });
  };
  // ---- the news and the notes
  const NEEDS = () => (g.phase === 'noon' ? S.KINDS : 3), choose = (i) => { const x = g.shelf[i]; if (!x) return; g.sel = i; if (g.phase === 'star') { if (g.picks.includes(x.en)) g.star = x.en; else tip('Choose one of your three goods.'); return; } const k = g.picks.indexOf(x.en); if (k >= 0) g.picks.splice(k, 1); else if (g.picks.length < NEEDS()) g.picks.push(x.en); else tip(`${NEEDS() === 3 ? 'Three' : 'Two'} are enough. Take one away first.`); };
  const decide = () => {
    if (g.phase === 'star') { if (!g.star) { tip('Which one will sell best? Put the star on it.'); return; } const ok = g.star === g.q.star, r = !g.step.trial; if (ok && r) { g.stars += 1; g.pts += S.PAY.star; } if (ok) praise('Yes, everybody will ask for that!', { gain: r ? S.PAY.star : 0 }); else { g.shown = { ok: false, last: true, line: 'Not bad, but something else will sell better!', mark: g.q.why[g.q.star], phase: 'star', ...hold(3.4, 'Not bad, but something else will sell better!') }; say(g, g.shown.line, 0.9); } g.best = g.q.star; return; }
    if (g.picks.length < NEEDS()) { tip(g.phase === 'noon' ? 'Choose two goods for the cart.' : 'Choose three goods.'); return; }
    if (g.phase === 'noon') { const r = S.checkNoon(g.noon, g.picks); g.noonOk = r.ok; if (r.ok) g.pts += S.PAY.noon; g.shown = { ok: r.ok, last: true, line: r.line, mark: r.mark, note: r.note, phase: 'noon', gain: r.ok ? S.PAY.noon : 0, ...hold(r.ok ? 1.8 : 4.4, r.line) }; say(g, r.line, 0.9); return; }
    const r = S.checkNews(g.q, g.picks); if (!r.ok) { wrong(r, ''); if (g.shown.last) g.reveal = true; return; } if (real()) { const gain = g.spoiled ? S.PAY.mended : S.PAY.right; mark(!g.spoiled); g.pts += gain; } praise(r.line, { gain: g.step.trial ? 0 : g.spoiled ? S.PAY.mended : S.PAY.right });
  };
  /** The cart comes back with what the child ordered; what is missing was sold to the lunch crowd. */
  const cart = () => { for (const x of g.noon.notes) if (x.need) g.left[x.id] = 0; for (const id of g.picks) g.left[id] = S.CART; };
  const open = () => { g.today = [...g.q.want]; g.shelf = S.shelfOf(g.q, rnd); };
  /** The card is closed: what comes next. */
  const after = () => {
    const s = g.shown; g.shown = null; g.calm = 0.5;
    if (s.phase === 'news') { if (!s.last) { g.line = g.q.text; return; } g.picks = [...g.q.want]; g.phase = 'star'; g.star = ''; g.fault = null; g.sel = g.shelf.findIndex((x) => x.en === g.picks[0]); g.line = g.q.text; return; }
    if (s.phase === 'star') { open(); close(); return; } if (s.phase === 'noon') { cart(); close(); return; }
    if (s.last) { if (!s.ok && s.phase === 'sale') sell(); close(); return; } g.line = s.phase === 'pay' ? g.pay.text : g.q.text;
  };
  // ---- hands
  g.hear = () => { if (!g.over) { if (g.phase === 'noon' && !g.shown) g.line = g.noon.notes.map((x) => x.text).join(' '); again(g); } };
  g.info = () => `${g.step && g.step.trial ? 'Làm thử' : `${Math.min(g.n + (g.over ? 0 : 1), S.TASKS)}/${S.TASKS}`} · ✔ ${g.right} · ${g.pts}đ`;
  const goodsPhase = () => g.phase !== 'pay', act = (i) => (g.phase === 'pay' ? count(i) : g.phase === 'sale' ? take(i) : choose(i)), go = () => (g.phase === 'sale' ? hand() : g.phase === 'pay' ? change() : decide());
  const undo = () => { if (g.phase === 'pay') g.coins.pop(); else if (g.phase === 'sale') g.tray.pop(); else if (g.phase === 'star') g.star = ''; else g.picks.pop(); };
  g.key = (code) => {
    if (g.over || !g.step || skip(g)) return; const n = goodsPhase() ? 6 : S.COINS.length, i = pickIndex(code, n);
    if (i >= 0) act(i); else if (code === 'Enter' || code === 'NumpadEnter') go(); else if (code === 'Backspace' || code === 'Delete') undo();
    else if (code === 'ArrowLeft' || code === 'KeyA') g.sel = (g.sel + n - 1) % n; else if (code === 'ArrowRight' || code === 'KeyD') g.sel = (g.sel + 1) % n; else if (code === 'Space' || code === 'ArrowUp') act(g.sel);
    else if (code === 'ArrowDown') { if (g.phase === 'sale') drop(g.shelf[g.sel].en); else undo(); } else if (code === 'KeyP' && g.phase === 'pay') pencil(); else if ((code === 'Digit0' || code === 'Numpad0') && g.phase === 'sale' && level === 3) hand(true);
  };
  g.click = (x, y) => {
    if (g.over || !g.step) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; const hit = (f, n) => { for (let i = 0; i < n; i++) if (inBox(x, y, f(i))) return i; return -1; }; let i;
    if (inBox(x, y, AT.go)) go(); else if (inBox(x, y, AT.undo)) undo();
    else if (g.phase === 'pay') { if (inBox(x, y, AT.pencil)) pencil(); else if ((i = hit(AT.coin, S.COINS.length)) >= 0) count(i); else if ((i = hit(AT.hand, g.coins.length)) >= 0) g.coins.splice(i, 1); }
    else if (g.phase === 'sale' && level === 3 && inBox(x, y, AT.sorry)) hand(true); else if ((i = hit(AT.good, 6)) >= 0) act(i);
    else if (g.phase === 'sale') { const list = [...new Set(g.tray)]; if ((i = hit(AT.tray, list.length)) >= 0) drop(list[i]); } else if ((i = hit(AT.slot, g.picks.length)) >= 0) { if (g.phase === 'star') g.star = g.picks[i]; else g.picks.splice(i, 1); }
  };
  // ---- time: only what is said and shown runs
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.drop && (g.drop.t -= dt) <= 0) g.drop = null;
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.shown && wane(g, dt)) after();
  };
  g.done = () => (g.over && g.endT > 3.2 ? { id: 'bazaar', score: g.right, right: g.right, asked: S.TASKS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Bazaar Bargain: ${g.right} of ${S.TASKS} done right the first time!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => idea(level, c, t);
  return g;
}
export const MAP = { title: 'Bazaar Bargain', look: 'amina', music: 'jazz', scene };
