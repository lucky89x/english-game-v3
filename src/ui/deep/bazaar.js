// (22/12, turn 142) Bazaar Bargain, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.14). The orders, the news and the change are in
// core/deep/bazaar.js, the pictures in ui/deep/bazaar_art.js. Without LEVELS the old game of ui/landgames.js runs.
// A visit: 8 tasks. A sale has two halves: 'sale' (fill g.tray from the six goods) and 'pay' (count g.coins into the hand); a point only when both are
// right at the first hand-over. A first mistake: the customer says which words decided and the child mends it (record points, and no change to count);
// a second one: Layla shows how. 'news' and 'star' (level 2) and 'noon' (level 3) are played with the same six goods. Nothing runs against the clock.
// (23/12, turn 144) Levels 4 to 6 are lateGame: a price to set ('price'), the auction ('auction'), a thing without a name ('riddle'), telling Layla's brother
// what to fetch ('tell'), and the Sultan's feast, which uses the tray and the coins of levels 1-3 ('sale', 'pay') and has a 'secret', a 'gift' and a 'palace'.
import * as S from '../../core/deep/bazaar.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, idea, scene, AT } from './bazaar_art.js';
import { latePainter, ideaLate, AT4, AT5, PAGE_GO, PAGE_WAIT } from './bazaar_art2.js';

const KIDS = ['nam', 'lily', 'zoe', 'ben', 'vy', 'tom', 'mia'], GROWN = ['amina', 'omar', 'woman', 'hassan', 'man', 'grandma', 'mum', 'dad', 'grandpa'], LAST = ['queen', 'explorer', 'racer'];

export function deepGame(rnd = Math.random, o = {}) { return (o.level > 3 ? lateGame : dayGame)(rnd, o); }
function dayGame(rnd, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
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
  // "Chưa hiểu" (ui/arcade.js): the notes one by one
  g.whyLine = () => (g.shown ? [g.line, g.phase === 'sale' && g.q ? g.q.text : ''] : g.phase === 'noon' ? g.noon.notes.map((x) => x.text) : g.line);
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

// ================================================================ levels 4 to 6
const HELP = {
  4: 'Đọc xem khách trả được NHIỀU NHẤT bao nhiêu (R: nghe lại), rồi chọn đúng giá đó: gõ số hoặc ← → ↑ ↓, Enter: ra giá. Ô đỏ là lỗ vốn: chỉ trả được chừng ấy thì nói "Sorry!" (S). Bút chì (P) đếm giúp. Không tính giờ!',
  5: 'Tìm món khách tả (R: nghe lại). Phím 1–8 hoặc mũi tên: chọn món; Space: che món đã loại; Enter: đưa cho khách. Còn 2 món giống lời tả thì hỏi thêm: Z, X, C. Không tính giờ!',
  6: 'Bữa tiệc: phím 1–6 lấy hàng, Backspace bỏ ra, Enter đưa. Mặc cả: gõ giá, Enter; S: Sorry! Trả tiền: phím 1–5. Bút chì (P) tính giúp. R: nghe lại. Hãy nhớ lời ông cụ! Không tính giờ!',
};
function lateGame(rnd, { grade = 6, level = 4, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], pick = (a) => a[Math.floor(rnd() * a.length) % a.length], used = [], met = [], asked = [], fresh = (ids) => { const free = ids.filter((id) => !used.includes(id)); return pickFresh((free.length ? free : ids).map((id) => ({ id })), 99, st || {}, rnd).map((x) => x.id); };
  const faceFor = (who, last = false) => { const pool = Array.isArray(who) ? who : last ? LAST : level === 5 ? [...KIDS, ...GROWN, 'explorer', 'captain'] : [...GROWN, 'farmer', 'captain', 'painter'], others = pool.filter((l) => l !== 'amina' && l !== 'ben'), free = others.filter((l) => !met.includes(l)), look = pick(free.length ? free : others); met.push(look); return look; };
  const steps = [...(first && S.LATE_TRIALS[level] ? [{ kind: level === 4 ? 'hag' : level === 5 ? 'riddle' : 'order', trial: true, left: 1, at: 'try' }] : []), ...S.planLate(level, rnd)], feast = level === 6 ? S.makeFeast({ grade, rnd, pick: (l) => { const [x] = pickFresh(l, 1, st || {}, rnd); return x; } }) : null;
  const g = { title: '🧺 Bazaar Bargain', music: 'jazz', learn: 'reading', tap: true, look: 'amina', hostName: 'Layla', levelRow: row, level, helper, grade, help: `${HELP[level]} ${prizeNote('bazaar', guest)}`, feast,
    phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, marks: [], tips: 2, shelf: feast ? feast.shelves[0] : S.newStall(rnd), left: feast ? { ...feast.left } : null, tray: [], coins: [], sel: 0, q: null, pay: null, face: '', tries: 0, spoiled: false, pencil: false, fault: null, picks: [], star: '', best: '', sold: [], empty: false,
    talk: [], turn: 0, price: 0, typed: '', from: 0, ware: null, jar: 0, who: -1, covers: [], asked: [], choice: -1, told: [], cart: [], gift: '', skill: false, page: 0, pageT: 0, cardName: '', shown: null, tip: null, calm: 0, over: false, endT: 0, toSay: '' };
  const back = new Again(2), seen = [], tip = (line, t = 2.8) => { g.tip = { line, t }; }, say1 = (line) => { g.line = line; g.toSay = line; };
  const real = () => !g.step.trial && !g.step.extra, POINT = ['hag', 'riddle', 'order', 'feastlow', 'feastsell', 'pay'], counts = () => real() && POINT.includes(g.step.kind);
  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.tip = null; g.calm = 0.5; g.tries = 0; g.spoiled = false; g.pencil = false; g.fault = null; g.pay = null; g.sel = 0; g.price = 0; g.typed = ''; g.from = 0; g.covers = []; g.asked = []; g.choice = -1; g.picks = []; g.who = -1; g.talk = []; g.turn = 0; g.tray = []; g.coins = [];
    if (g.step && g.step.trial && level === 5) g.shelf = S.newStall(rnd);
    const to = steps[g.at], once = to && POINT.includes(to.kind) && level < 6 && !to.trial && !(g.step && (g.step.extra || g.step.trial)) ? back.due(g.n) : null; g.step = once ? { kind: level === 4 ? 'hag' : 'riddle', extra: true, id: once.id, left: 1 } : to; if (!once) g.at += 1; if (!g.step) { finish(); return; }
    ({ hag: startHag, auction: startAuction, riddle: startRiddle, tell: startTell, order: startOrder, secret: startSecret, feastlow: startFeast, feastsell: startFeast, pay: startPay, gift: startGift })[g.step.kind]();
  };
  const finish = () => { g.phase = 'over'; g.over = true; g.pts += g.tips * (level === 6 ? S.PAY.tip : 0); const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.TASKS, skill: goal && !helper && g.skill, helper }; };
  // ---- haggling: g.talk are the offers of one customer, g.turn the one that is on the card
  const startHag = () => {
    const s = g.step; g.phase = 'price'; if (s.trial) { g.ware = S.WARES[1]; g.talk = [S.LATE_TRIALS[4]()]; g.q = g.talk[0]; g.face = 'farmer'; met.push('farmer'); say1(g.q.text); return; }
    const f = s.extra ? S.HAG.find((x) => x.id === s.id) : null, part = f ? f.part : s.part, wares = S.WARES.filter((w) => !used.includes(w.en)); let talk = null;
    for (let k = 0; k < 60 && !talk; k++) {
      g.ware = pick(wares.length ? wares : S.WARES); const low = !!s.low || part === 'back', a = S.makeOffer({ ids: f && part !== 'back' ? [f.id] : fresh(S.hagIds(part === 'back' ? 'twist' : part, grade, low)), low, tags: g.ware.t, rnd }); if (!a) continue;
      if (!s.back && part !== 'back') { talk = [a]; continue; } const b = S.makeOffer({ ids: part === 'back' ? [f.id] : fresh(S.hagIds('back', grade)), tags: [a.tag, a.tag], paid: a.paid, m: a.max, rnd }); if (b && !(Array.isArray(a.who) && Array.isArray(b.who) && a.who !== b.who)) talk = [a, b];
    }
    if (!talk) talk = [S.makeOffer({ ids: S.hagIds('warm', grade), tags: g.ware.t, rnd })];
    g.talk = talk; g.q = talk[0]; used.push(g.ware.en, ...talk.map((x) => x.id)); if (!s.extra) seen.push(...talk.map((x) => x.id)); g.face = faceFor(talk.map((x) => x.who).find(Array.isArray) || '', s.part === 'final'); say1(g.q.text);
  };
  const startFeast = () => { g.phase = 'price'; g.ware = { en: 'the whole feast', pic: '*cart' }; g.face = 'chef'; g.q = feast.offers[g.step.kind === 'feastlow' ? 0 : 1]; g.talk = [g.q]; seen.push(g.q.id); say1(g.q.text); };
  const low = () => (g.phase === 'auction' ? 1 : S.lowest(g.q.tag)), high = () => (g.phase === 'auction' ? S.CELLS : g.q.tag), setPrice = (v) => { g.price = Math.max(low(), Math.min(high(), v)); g.typed = String(g.price); };
  /** A typed number. Two figures count even when the board of a big price does not go down so far: then the card says what Layla would lose. */
  const asPrice = (t) => { const v = Number(t); return v <= high() && v > 0 && (v >= low() || t.length > 1) ? v : 0; };
  const typeOn = (d) => { let t = (g.fresh ? '' : g.typed) + d; g.fresh = false; if (t.length > 2 || Number(t) > high()) t = String(d); t = t.replace(/^0+/, ''); g.typed = t; g.price = asPrice(t); };
  const scratch = () => { g.from = g.price || (g.phase === 'auction' ? 0 : g.q.tag); if (!g.from) tip('Choose a number first. Then the pencil counts from there.'); };
  const offer = (sorry = false) => {
    if (!sorry && !g.price) { tip('What is your price? Choose a number.'); return; } const r = S.checkPrice(g.q, sorry ? 0 : g.price); if (!r.ok) { if (SHES.includes(g.face)) r.line = r.line.replace('He can', 'She can').replace('his money', 'her money'); if (g.tries && r.by === 'him') r.line = 'Layla, can you help us, please?'; wrong(r, g.q.id, { said: sorry ? 0 : g.price }); return; }
    const more = g.turn + 1 < g.talk.length; if (more || g.step.kind === 'feastlow') { if (!more) score(); praise(pick(S.AWAY), { away: true, gain: more ? 0 : g.gain }); return; } if (!sorry && !g.step.trial) g.jar += g.q.max - g.q.paid; served(sorry ? pick(S.LEAVE) : pick(S.DEALS), sorry ? { away: true } : { deal: true });
  };
  // ---- the auction
  const startAuction = () => { g.phase = 'auction'; g.q = S.makeAuction(grade, rnd); say1(g.q.bids.map((b) => b.text).join(' ')); };
  const hammer = () => { if (g.who < 0) { tip('Who can pay the most? Choose a person.'); return; } if (!g.price) { tip('And for how much? Choose a number.'); return; } const r = S.checkAuction(g.q, g.who, g.price); g.skill = r.ok; if (r.ok) g.pts += S.PAY.auction; card(r, r.ok ? S.PAY.auction : 0); };
  /** What is said after the things that give no point: the auction, the brother, the present. */
  const card = (r, gain) => { g.shown = { ok: r.ok, last: true, line: r.line, phase: g.phase, gain, mark: '', res: r, ...hold(r.ok ? 2 : 5, r.line) }; g.tip = null; say(g, r.line, 0.9); };
  // ---- a thing without a name
  const startRiddle = () => {
    const s = g.step; g.phase = 'riddle'; if (s.trial) { g.shelf = S.TRIAL_STALL; g.q = S.LATE_TRIALS[5](); g.face = 'farmer'; met.push('farmer'); say1(g.q.text); return; } if (s.fresh) g.shelf = S.newStall(rnd, g.shelf.map((x) => x.en));
    let q = null; const wide = (id) => (['u2', 'u4', 'u6'].includes(id) && s.left < 3 && !s.three ? 1 : 0); for (const use of [...(s.extra ? [s.id] : []), ...fresh(S.TRUTHS.map((u) => u.id)).sort((x, y) => wide(x) - wide(y)), '']) { q = S.makeRiddle({ goods: g.shelf, left: s.left, use, three: !!s.three, not: asked.slice(-3), rnd, grade }); if (q && (!use || q.id === use)) break; }
    g.q = q || S.makeRiddle({ goods: g.shelf, left: 1, rnd, grade }); asked.push(g.q.want); used.push(g.q.id); if (!s.extra) seen.push(g.q.id); g.face = faceFor('', !!s.three); if (s.fresh) tip('Look! Layla has brought new goods.', 3.4); say1(g.q.text);
  };
  const choose = (i) => { if (g.shelf[i]) { g.sel = i; g.choice = i; } }, cover = () => { const x = g.shelf[g.choice]; if (!x) { tip('Choose a thing first.'); return; } const k = g.covers.indexOf(x.en); if (k >= 0) g.covers.splice(k, 1); else g.covers.push(x.en); };
  const ask = (i) => { const e = g.q.asks[i]; if (!e || g.asked.includes(i)) return; g.asked.push(i); g.line = e.a; say(g, e.a, 0.9); tip(e.a, 4); };
  const give = () => {
    const x = g.shelf[g.choice]; if (!x) { tip('Which thing is it? Choose it first.'); return; } const r = S.checkRiddle(g.q, x.en, g.asked); if (r.more) { tip(g.asked.length ? 'Something else fits all that, too. Ask me one more thing!' : r.line, 4.2); return; } if (!r.ok) { wrong(r, g.q.id, { bad: x.en }); return; }
    served(pick(S.FOUND), { found: x.en, smart: g.q.asks.length > 0 && g.asked.every((k) => g.q.asks[k].good) && !g.spoiled && real() });
  };
  const startTell = () => { g.phase = 'tell'; g.face = 'ben'; g.q = S.makeTell({ goods: g.shelf, rnd, grade, not: g.told[0] || '' }); g.told.push(g.q.want); g.q.text = g.step.again ? 'Now I need this one, too, and my brother is waiting. Which two cards will tell him?' : 'I need this from the storeroom, but my brother never knows the names! Tell him with two cards.'; say1(g.q.text); };
  const toggle = (i) => { const k = g.picks.indexOf(i); g.sel = i; if (k >= 0) g.picks.splice(k, 1); else if (g.picks.length < 2) g.picks.push(i); else tip('Two cards are enough. Take one away first.'); };
  const tell = () => { if (g.picks.length < 2) { tip('Choose two cards.'); return; } const r = S.checkTell(g.q, g.picks); g.skill = r.ok && (g.skill || !g.step.again); if (r.ok) g.pts += S.PAY.tell; card(r, r.ok ? S.PAY.tell : 0); };
  // ---- the feast: orders as in levels 1-3
  const startOrder = () => { const s = g.step, q = s.trial ? S.LATE_TRIALS[6](g.shelf) : s.at === 'old' ? feast.old : feast.courses[s.at]; g.phase = 'sale'; if (s.at === 2) { g.shelf = feast.shelves[1]; g.left = null; tip('Look! Layla has brought new goods.', 3.4); } g.q = q; g.face = s.at === 'old' ? 'grandpa' : 'chef'; g.cardName = s.trial ? 'Just a try, no points' : s.at === 'old' ? 'An old man in an old coat' : `The feast, ${s.at + 1} of 4`; if (!s.trial) seen.push(q.id); say1(q.text); };
  const take = (i) => { const x = g.shelf[i]; if (!x) return; g.sel = i; const have = g.tray.filter((y) => y === x.en).length; if (g.left && have >= g.left[x.en]) { tip(g.left[x.en] ? `There ${g.left[x.en] === 1 ? 'is' : 'are'} no more ${S.kind(x)} in this basket.` : `Sold out! There ${x.en === 'loaf of bread' || x.en === 'fish' ? 'is' : 'are'} no ${S.kind(x)} left.`); return; } if (have >= S.MOST) { tip('That is a lot! The tray is full.'); return; } g.tray.push(x.en); g.drop = { id: x.en, i, t: 0.24 }; };
  const drop = (id) => { const k = g.tray.lastIndexOf(id); if (k >= 0) g.tray.splice(k, 1); };
  const hand = () => { if (!g.tray.length) { tip('The tray is still empty.'); return; } const bad = S.check(g.q, g.tray)[0]; if (bad) { wrong(bad, g.q.id, { made: [...g.tray] }); return; } if (g.step.trial) { g.sold = []; served('Good! That is how it works.'); return; } sell(); served(g.step.at === 'old' ? 'Thank you, my child. You are very kind.' : S.CART_FULL[g.step.at]); };
  const sell = () => { g.sold = Object.entries(g.q.want).flatMap(([k, n]) => new Array(n).fill(k)); if (g.left) for (const id of g.sold) g.left[id] = Math.max(0, g.left[id] - 1); if (g.step.at !== 'old') g.cart.push(g.q); };
  const startSecret = () => { g.phase = 'secret'; g.pageT = 0; g.q = feast.secret; g.face = 'grandpa'; seen.push(g.q.id); say1(g.q.text); };
  const startPay = () => { const total = feast.offers[1].max; g.phase = 'pay'; g.face = 'chef'; g.cardName = 'And here is the money'; g.sold = []; g.q = { id: '', want: {}, parts: [], total }; g.pay = S.makePay({ total, wish: true, grade, rnd }) || S.makePay({ total, grade, rnd }); g.empty = false; if (g.pay.mark) seen.push(g.pay.id); say1(g.pay.text); };
  const count = (i) => { const v = S.COINS[i]; if (!v) return; g.sel = i; if (g.coins.length >= 12) { tip('That is a lot of coins! Take some away.'); return; } g.coins.push(v); g.empty = true; };
  const change = () => { if (!g.coins.length && !g.empty) { g.empty = true; tip('Give nothing back? Press again if you are sure.', 4); return; } const res = S.checkCoins(g.pay, g.coins); if (!res.ok) { wrong(res, '', { made: [...g.coins] }); return; } served(pick(S.THANKS)); };
  const pencil = () => { if (g.pencil) return; g.pencil = true; if (!helper && g.tips > 0) g.tips -= 1; };
  const startGift = () => { g.phase = 'gift'; g.face = 'chef'; g.covers = []; say1('The Sultan wants to thank you. Come to the palace tonight, and choose one present for him!'); };
  const wrap = () => { const x = g.shelf[g.choice]; if (!x) { tip('Choose one present. What did the old man say?'); return; } g.gift = x.en; g.skill = x.en === feast.secret.want; if (g.skill) g.pts += S.PAY.gift; g.phase = 'palace'; g.page = 0; g.pageT = 0; g.calm = 0.5; say1('Good evening, my friend! Do you remember me? I was the old man!'); };
  const turnPage = () => {
    if (g.pageT < (g.phase === 'secret' ? PAGE_WAIT : 1.2)) return; if (g.phase === 'secret') { next(); return; }
    if (g.page === 0) { g.page = 1; g.pageT = 0; g.calm = 0.3; say1(g.skill ? 'You listened to me! This is just what I wanted. Thank you!' : 'How kind of you! But you forgot my secret. I only wanted this:'); return; } finish();
  };
  // ---- points
  const mark = (ok) => { if (!counts() || g.marks[g.n]) return; g.marks[g.n] = ok ? 'right' : 'wrong'; if (ok) g.right += 1; };
  const wrong = (res, id, more = {}) => {
    g.tries += 1; g.spoiled = true; mark(false); if (real() && id && level < 6 && g.tries === 1) back.missed(g.n + 1, id, id); const last = g.tries >= (g.step.trial ? 3 : 2); if (last && g.phase === 'sale' && !res.mark) { const p = g.q.parts.find((x) => x.n); res = { ...res, mark: p ? p.mark : '' }; } g.fault = res; if (last && g.phase === 'riddle') res.line = 'Hmm, no. Layla, can you help us, please?';
    g.shown = { ok: false, last, line: res.line, mark: res.mark, by: res.by || 'him', kind: res.kind || '', bad: res.id || '', phase: g.phase, ...more, ...hold(last ? 5 : 2.8, res.line) }; g.tip = null; say(g, res.line, 0.9);
  };
  const praise = (line, more = {}) => { g.shown = { ok: true, last: true, line, phase: g.phase, ...more, ...hold(1.6, line) }; g.tip = null; g.fault = null; say(g, line, 0.95); };
  const score = () => { const clean = !g.spoiled; mark(clean); g.gain = 0; if (g.step.extra) { if (clean) { g.gain = S.PAY.once; back.mended(g.step.id); } } else if (counts()) { g.gain = clean ? S.PAY.right : S.PAY.mended; if (clean && level === 6) g.tips += 1; } g.pts += g.gain; };
  const served = (line, more = {}) => { score(); if (more.smart) { g.gain += S.PAY.ask; g.pts += S.PAY.ask; } praise(g.spoiled && g.phase !== 'price' && level < 6 ? pick(S.MENDED) : line, { gain: g.gain, ...more }); };
  const close = () => { if (counts()) g.n += 1; next(); };
  /** The card is closed: what comes next. */
  const after = () => {
    const s = g.shown; g.shown = null; g.calm = 0.5; if (!s.last) { g.line = s.phase === 'pay' ? g.pay.text : g.q.text; return; }
    if (s.phase === 'price' && g.turn + 1 < g.talk.length) { g.turn += 1; g.q = g.talk[g.turn]; g.tries = 0; g.fault = null; g.price = 0; g.typed = ''; g.from = 0; tip('Look! He is coming back!'.replace('He', SHES.includes(g.face) ? 'She' : 'He'), 2.4); say1(g.q.text); return; }
    if (!s.ok && s.phase === 'sale' && !g.step.trial) sell(); close();
  };
  // ---- hands
  g.hear = () => { if (g.over || !g.q) return; if (!g.shown && g.phase === 'tell') g.line = g.q.text; else if (!g.shown && g.phase === 'auction') g.line = g.q.bids.map((b) => b.text).join(' '); else if (!g.shown && ['price', 'riddle', 'sale'].includes(g.phase)) g.line = g.phase === 'riddle' && g.asked.length ? `${g.q.text} ${g.asked.map((i) => g.q.asks[i].a).join(' ')}` : g.q.text; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the bids and the notes one by one
  g.whyLine = () => { const q = g.q, two = q && ['price', 'riddle', 'sale'].includes(g.phase) ? [q.text] : [], asked = q && g.phase === 'riddle' ? g.asked.map((i) => q.asks[i].a) : []; if (q && g.phase === 'tell') return q.text; if (q && g.phase === 'auction') return [...q.bids.map((b) => b.text), g.shown ? g.line : '']; return g.shown ? [g.line, ...two] : [...(two.length ? two : [g.line]), ...asked]; };
  g.info = () => `${g.step && g.step.trial ? 'Làm thử' : `${Math.min(g.n + (g.over ? 0 : 1), S.TASKS)}/${S.TASKS}`} · ✔ ${g.right} · ${g.pts}đ`;
  const go = () => ({ price: () => offer(), auction: hammer, riddle: give, tell, sale: hand, pay: change, gift: wrap, secret: turnPage, palace: turnPage })[g.phase](), undo = () => { if (g.phase === 'pay') g.coins.pop(); else if (g.phase === 'sale') g.tray.pop(); else if (g.phase === 'tell') g.picks.pop(); else if (g.phase === 'price' || g.phase === 'auction') { g.typed = (g.fresh ? '' : g.typed).slice(0, -1); g.fresh = false; g.price = asPrice(g.typed); } };
  const arrows = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: 'up', ArrowDown: 'down' }, ENTER = ['Enter', 'NumpadEnter'];
  g.key = (code) => {
    if (g.over || !g.step || skip(g)) return; const a = arrows[code], p = g.phase; if (p === 'secret' || p === 'palace') { if (ENTER.includes(code) || code === 'Space') turnPage(); return; } if (ENTER.includes(code)) { go(); return; } if (code === 'Backspace' || code === 'Delete') { undo(); return; }
    if (p === 'price' || p === 'auction') {
      const d = /^(?:Digit|Numpad)(\d)$/.exec(code); if (d) typeOn(d[1]); else if (a && code.startsWith('Arrow')) { g.fresh = true; setPrice(!g.price ? high() : g.price + (a === 'up' ? -10 : a === 'down' ? 10 : a)); } else if (code === 'KeyP') scratch(); else if (code === 'KeyS' && p === 'price') offer(true); else if (p === 'auction' && ['KeyZ', 'KeyX', 'KeyC'].includes(code)) g.who = ['KeyZ', 'KeyX', 'KeyC'].indexOf(code); return;
    }
    const n = p === 'riddle' ? 8 : p === 'tell' ? 4 : p === 'pay' ? S.COINS.length : 6, i = pickIndex(code, n), W = p === 'riddle' ? 4 : p === 'tell' ? 2 : 0, act = { riddle: choose, tell: toggle, sale: take, pay: count, gift: choose }[p]; if (i >= 0) { act(i); return; }
    if (p === 'riddle' && ['KeyZ', 'KeyX', 'KeyC'].includes(code)) { ask(['KeyZ', 'KeyX', 'KeyC'].indexOf(code)); return; }
    if (a) { const d = a === 'up' ? -W : a === 'down' ? W : a, start = (p === 'riddle' || p === 'gift') && g.choice < 0; if (!W && a === 'down' && p === 'sale') { drop(g.shelf[g.sel].en); return; } if (!W && a === 'down') { if (p === 'pay') undo(); return; } if (!W && a === 'up') { if (p === 'sale' || p === 'pay') act(g.sel); return; } g.sel = start ? 0 : (g.sel + d + n) % n; if (p === 'riddle' || p === 'gift') choose(g.sel); return; }
    if (code === 'Space') { if (p === 'riddle') cover(); else if (p !== 'gift') act(g.sel); } else if (code === 'KeyP' && p === 'pay') pencil();
  };
  g.click = (x, y) => {
    if (g.over || !g.step) return; const p = g.phase; if (p !== 'palace' && inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; const hit = (f, n) => { for (let i = 0; i < n; i++) if (inBox(x, y, f(i))) return i; return -1; }; let i;
    if (p === 'secret' || p === 'palace') { if (p === 'palace' || inBox(x, y, PAGE_GO)) turnPage(); return; }
    if (inBox(x, y, p === 'riddle' ? AT5.go : p === 'price' || p === 'auction' ? AT4.go : AT.go)) { go(); return; }
    if (p === 'price' || p === 'auction') { if (inBox(x, y, AT4.pencil)) scratch(); else if (p === 'price' && inBox(x, y, AT4.sorry)) offer(true); else if ((i = hit(AT4.cell, S.CELLS)) >= 0) { const v = Math.max(1, high() - S.CELLS + 1) + i; if (v <= high()) { setPrice(v); g.fresh = true; } } else if (p === 'auction' && (i = hit(AT4.bid, 3)) >= 0) g.who = i; return; }
    if (p === 'riddle') { if (inBox(x, y, AT5.cover)) cover(); else if ((i = hit(AT5.ask, g.q.asks.length)) >= 0) ask(i); else if ((i = hit(AT5.good, 8)) >= 0) choose(i); return; } if (p === 'tell') { if ((i = hit(AT5.card, 4)) >= 0) toggle(i); return; } if (p === 'gift') { if ((i = hit(AT.good, 6)) >= 0) choose(i); return; }
    if (inBox(x, y, AT.undo)) undo(); else if (p === 'pay') { if (inBox(x, y, AT.pencil)) pencil(); else if ((i = hit(AT.coin, S.COINS.length)) >= 0) count(i); else if ((i = hit(AT.hand, g.coins.length)) >= 0) g.coins.splice(i, 1); }
    else if ((i = hit(AT.good, 6)) >= 0) take(i); else { const l = [...new Set(g.tray)]; if ((i = hit(AT.tray, l.length)) >= 0) drop(l[i]); }
  };
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); g.pageT += dt; if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.drop && (g.drop.t -= dt) <= 0) g.drop = null;
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.shown && wane(g, dt)) after();
  };
  g.done = () => (g.over && g.endT > (level === 6 ? 4.5 : 3.2) ? { id: 'bazaar', score: g.right, right: g.right, asked: S.TASKS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Bazaar Bargain: ${g.right} of ${S.TASKS} done right the first time!` } : null);
  const art = latePainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaLate(level, c, t);
  return g;
}
const SHES = ['woman', 'mum', 'grandma', 'queen', 'lily', 'zoe', 'vy', 'mia'];
export const MAP = { title: 'Bazaar Bargain', look: 'amina', music: 'jazz', scene };
