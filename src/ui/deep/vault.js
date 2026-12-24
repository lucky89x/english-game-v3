// (24/12, turn 151) The Card Vault, the deeper game: the rules of play (docs/KE_HOACH_TRO_DEN_LONG.md, section 6). Cards, deals and what a card does are in
// core/deep/vault.js, the pictures in ui/deep/vault_art.js. Without LEVELS the old game of ui/lantern/vault.js runs.
// A visit: 6 rooms. phase 'event': something new in this room (a golden card, a rule on the wall, the last door). 'play': choose a card (1-3, 4-5 for the hand, arrows for
// the lower ones), read it, take it with Enter or a second press; reading costs nothing. 'fly': the card does what it says. 'open': the door opens. 'lost': the host comes
// with a lamp and says which card it was; the same room once more for the record. 'way': after the second time she shows the shortest way.
import * as S from '../../core/deep/vault.js';
import { say, again, inBox, rest } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';
import { sfx } from '../../audio.js';
import { painter, AT, IDEAS, scene, hostOf, KEEPER } from './vault_art.js';

const HELP = 'Mỗi lá làm đúng như câu trên lá. Bấm 1–3 (hoặc chạm) để chọn và đọc, Enter để lấy; mũi tên để đọc các lá nằm dưới. R: nghe đọc. Lấy một lá thì nến cháy một mẩu, đọc thì không mất gì. Đủ chìa khoá là cửa mở.';
const TRY = ['Which card first? Read the two top cards!', 'Can you take this key now? Read it first!', 'Keep the cloak. When is the best time to play it?'];
const TRY_VI = ['Cần đủ hai chìa khoá. Đọc hai lá trên cùng rồi hãy chọn nhé!', 'Chìa khoá này đòi con phải có gì trước?', 'Lấy áo choàng để dành, dùng trước lá nào thì có lợi?'];
const LOOKS = { gold: 'spell_wind', sign: 'swish', last: 'swish' };
export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, theme = '', make = null } = {}) {
  const row = S.ROWS[level - 1], band = S.bandOf(grade), host = hostOf(theme), ids = (l) => (Array.isArray(l) ? l.filter((x) => S.RULE[x]) : []), save = { seen: ids(st && st.seen), miss: ids(st && st.miss) }, seen = new Set(), miss = new Set(), again_ = [], finds = pick(S.FINDS, S.LETTERS, rnd);
  const g = { title: theme === 'crystal' ? '🔐 The Crystal Vault' : '🔐 The Card Vault', help: HELP, music: 'dream', tap: true, look: host.look, hostName: host.name, host, theme, levelRow: row, level, band, helper, phase: 'start', t: 0,
    room: 0, deal: null, st: null, history: [], sel: null, read: new Set(), second: false, trial: false, marks: [], finds, found: [], pts: 0, first: 0, left: 0, refused: 0, last: null, tip: null, ev: null, lost: null, way: null, floats: [], queue: [], line: '', over: false, endT: 0, calm: 0, press: '', pressT: 0, result: null };
  let maker = null; const go = (phase) => { g.phase = phase; g.t = 0; }, tell = (en, vi, t = 5) => { g.tip = { en, vi, t }; }, press = (s) => { g.press = s; g.pressT = 0.16; }, one = (l) => l[Math.floor(rnd() * l.length) % l.length];
  // ---- the rooms (make: ready rooms, for the tests)
  const order = (no) => { if (make) { const d = make(no); return { tick: () => d, now: () => d }; } const want = [...(no === 2 || no === 3 ? save.miss.slice(0, 1 + (no === 3)) : []), ...again_.filter((q) => no - q.n >= 2).map((q) => q.id)]; return S.roomMaker(level, no, { seen: [...save.seen, ...seen], miss: [] }, rnd, { helper, want }); };
  const enter = (d) => { g.deal = d; g.tall = d.piles.every((p) => p.length < 3); g.st = S.begin(d); g.history = []; g.sel = null; g.read = new Set(); g.last = null; g.lost = null; g.floats = []; g.queue = []; g.tip = null; g.speech = d.trial ? 'Two keys open the door. This is just a try!' : one(S.LINES.start); };
  const next = () => {
    if (first && !g.room && !g.tried) { g.tried = true; g.trial = true; enter(S.trial(level)); play(); tell(TRY[level - 1], TRY_VI[level - 1], 1e9); return; }
    g.trial = false; g.second = false; if (g.room >= S.LETTERS) { finish(); return; }
    if (maker && !maker.tick(1)) { g.deal = null; go('start'); return; } g.room += 1; const d = maker && maker.no === g.room ? maker.now() : order(g.room).now(); maker = null; enter(d); d.piles.flat().forEach((c) => seen.add(c.r)); if (g.room < S.LETTERS) { maker = order(g.room + 1); maker.no = g.room + 1; }
    const gold = d.piles.flat().find((c) => S.RULE[c.r].gold), kind = d.sign ? 'sign' : gold && g.room < S.LETTERS ? 'gold' : d.need > 2 ? 'last' : ''; if (kind) event(kind, d, gold); else play();
  };
  const event = (kind, d, gold) => {
    const en = d.need > 2 && kind !== 'last' ? S.LINES.last[0] : S.LINES[kind][0]; g.ev = { kind, en, last: d.need > 2, vi: { gold: 'Một lá bài vàng! Lấy nó thì luật của một loại bài trong phòng này sẽ đổi.', sign: d.need > 2 ? 'Cửa cuối có ba ổ khoá, và trên tường có một luật cho cả phòng này. Đọc kỹ nhé!' : 'Trên tường có một luật cho cả phòng này. Đọc kỹ rồi hãy lấy bài!', last: 'Cửa cuối cùng có ba ổ khoá: con cần ba chìa!' }[kind], sign: d.sign ? S.SIGN[d.sign][band] : '', card: gold || null }; go('event'); say(g, kind === 'sign' ? g.ev.sign : en, 0.88); sfx(LOOKS[kind]);
  };
  const play = () => { go('play'); g.calm = 0.35; g.ev = null; };
  g.cardAt = (sel = g.sel) => { if (!sel || !g.deal) return null; if (sel.hand !== undefined) return g.st.hand[sel.hand] || null; return g.deal.piles[sel.i][g.st.p[sel.i] + sel.j] || null; };
  const idx = (sel) => (sel.hand !== undefined ? `h${g.st.hand[sel.hand].r}` : `${sel.i}${g.st.p[sel.i] + sel.j}`);
  g.isRead = (i, j) => g.read.has(`${i}${g.st.p[i] + j}`);
  const same = (a, b) => !!a && !!b && a.i === b.i && a.j === b.j && a.hand === b.hand;
  const choose = (sel) => { const card = g.cardAt(sel); if (!card) return; g.sel = sel; g.selT = 0; g.tip = null; g.read.add(idx(sel)); say(g, S.textOf(card, band), 0.88); sfx('tick'); };
  /** A second press on the same card takes it, but not the second half of a double click. */
  const touch = (sel) => { if (same(sel, g.sel) && (sel.j === 0 || sel.hand !== undefined)) { if (g.selT > 0.4) take(); } else choose(sel); };
  const take = () => {
    if (g.phase !== 'play' || g.calm > 0) return; press('take'); const sel = g.sel, card = g.cardAt(); if (!card) { tell('Choose a card first!', 'Chọn một lá (1, 2, 3) đã nhé.'); return; }
    if (sel.j > 0) { tell('This card is under another one. Take the top card first!', 'Lá này nằm dưới. Đọc thì được, nhưng phải lấy lá trên cùng trước.'); return; }
    const m = sel.hand !== undefined ? 3 + sel.hand : sel.i, before = g.st, after = S.step(g.deal, before, m); if (!after) { tell('You can keep only two cards. Play one first!', 'Tay con chỉ giữ được hai lá. Dùng bớt một lá đã nhé.'); return; }
    const ev = after.ev; g.history.push({ before, m, after }); g.st = after; g.last = { card, ev, m, before, mark: ev.br === 'g' ? [] : S.marksOf(card, band, ev.br), sign: ev.no === 'sign' }; g.sel = null; g.tip = null; if (ev.no && !g.trial) g.refused += 1; floats(before, after, ev); g.last.bad = bad(before, after, ev); g.last.mixed = g.last.bad && after.k > before.k; g.last.vi = g.last.bad ? (ev.br === 'g' ? `Lá vàng đã đổi luật: “${S.RULE[before.gold].short}”` : why(ev)) : ''; go('fly'); sfx(ev.no ? 'wrong' : g.last.bad ? 'hit' : S.RULE[card.r].kind === 'key' && after.k > before.k ? 'coin' : 'pickup');
  };
  const why = (ev) => (ev.no === 'sign' ? S.SIGN[g.deal.sign].why : S.whyOf(ev.card, ev.br)) + (ev.sign === -1 ? ' Rồng thức rồi: thêm 1 tim nữa.' : '');
  const bad = (a, b, ev) => !!ev.no || b.h < a.h || b.s < a.s || b.l < a.l || b.cost - a.cost > 1 || (S.RULE[ev.card.r].kind === 'key' && b.k === a.k && !b.later.some((q) => q.k));
  const floats = (a, b, ev) => { g.floats = []; for (const [k, d] of [['h', b.h - a.h], ['s', b.s - a.s], ['l', b.l - a.l], ['k', b.k - a.k], ['w', a.cost - b.cost]]) if (d) g.floats.push({ k, d, t: 0 }); if (ev.later.length) g.floats.push({ k: 'later', d: 0, t: 0 }); };
  const after = () => {
    const d = g.deal, s = g.st; if (S.won(d, s)) { opened(); return; }
    const l = S.moves(d, s), end = s.h <= 0 ? 'lost' : S.keysLeft(d, s) < d.need || !l.length ? 'key' : s.cost >= d.wax ? 'wax' : l.every((m) => S.step(d, s, m).ev.no) ? 'stuck' : ''; if (end) lose(end); else { const was = g.last.before; if (s.k > was.k) g.speech = s.k > 1 ? S.LINES.two : S.LINES.one; else if (s.h === 1 && was.h > 1) g.speech = S.LINES.low; go('play'); const q = g.queue.splice(0); for (const code of q) if (g.phase === 'play') { g.calm = 0; key(code, true); } else g.queue.push(code); }
  };
  const opened = () => {
    const left = Math.max(0, g.deal.wax - g.st.cost), find = g.finds[Math.max(0, g.room - 1)]; go('open'); g.find = g.trial ? null : find; g.speech = one(S.LINES.won); let points = 0;
    if (!g.trial) { points = g.second ? S.PAY.late : S.PAY.room + left * S.PAY.candle + g.st.h * S.PAY.heart; g.pts += points; if (g.second) { for (const id of g.lostIds || []) miss.delete(id); } else { g.first += 1; g.marks.push('right'); if (left > 0) g.left += 1; } g.found.push(find); if (g.room === S.LETTERS && !g.second) settle(); }
    g.points = points; g.leftNow = left; sfx('correct'); say(g, g.trial ? 'Good! Now the real rooms.' : `Behind the door: ${find[1]}!`);
  };
  const lose = (end) => {
    const w = S.lostAt(g.deal, g.history), card = w ? w.ev.card : null; g.lost = { end, gold: g.st.gold, en: S.LINES[end === 'lost' ? 'lost' : end][0], card, ev: w && w.ev, i: w ? w.i : -1, mark: card && w.ev.br !== 'g' ? S.marksOf(card, band, w.ev.br) : [], vi: w ? (w.waste ? S.WASTE : w.vi) : '' };
    if (!g.trial) { if (!g.second) { g.marks.push('wrong'); g.lostIds = card ? [card.r] : []; for (const id of g.lostIds) { miss.add(id); again_.push({ n: g.room, id }); } if (g.room === S.LETTERS) settle(); } } go('lost'); sfx('wrong'); say(g, g.lost.en);
  };
  const retry = () => { const d = g.deal; if (g.second && !g.trial) { go('way'); g.way = walkWay(d); say(g, 'This is the shortest way.'); return; } if (!g.trial) g.second = true; enter(d); g.speech = 'Once more! Read carefully.'; play(); if (g.trial) { g.hint = true; tell(TRY[level - 1], TRY_VI[level - 1], 1e9); } };
  const walkWay = (d) => { let s = S.begin(d); return d.way.path.map((m) => { const card = m > 2 ? s.hand[m - 3] : S.topOf(d, s, m); s = S.step(d, s, m); return { card, play: m > 2, pile: m }; }); };
  const settle = () => { const goal = g.first >= S.NEED, skill = level === 2 ? g.refused === 0 : g.left >= 3; g.result = { goal, clean: g.first === S.LETTERS, skill: skill && goal && !helper, helper }; g.endT = 0.001; };
  const finish = () => { g.over = true; g.endT = 0; go('over'); say(g, g.result.goal ? S.LINES.end[level - 1] : S.LINES.bad); sfx(g.result.goal ? 'fanfare' : 'tick'); };
  // ---- hands
  const move = (code) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[code]; if (!d) return false; const left = (i) => (g.deal.piles[i] ? g.deal.piles[i].length - g.st.p[i] : 0), hand = g.st.hand.length, s = g.sel; const ok = [0, 1, 2].filter((i) => left(i) > 0);
    if (!s) { if (ok.length) choose({ i: ok[0], j: 0 }); return true; }
    if (s.hand !== undefined) { if (d[0] && g.st.hand[s.hand + d[0]]) choose({ hand: s.hand + d[0] }); else if (d[1] < 0 && ok.length) choose({ i: ok[0], j: left(ok[0]) - 1 }); return true; }
    if (d[0]) { const q = ok.filter((i) => (i - s.i) * d[0] > 0).sort((a, b) => Math.abs(a - s.i) - Math.abs(b - s.i))[0]; if (q !== undefined) choose({ i: q, j: Math.min(s.j, left(q) - 1) }); } else if (d[1] > 0 && s.j + 1 >= left(s.i)) { if (hand) choose({ hand: 0 }); } else if (s.j + d[1] >= 0) choose({ i: s.i, j: s.j + d[1] }); return true;
  };
  const enter_ = (code) => code === 'Enter' || code === 'NumpadEnter' || code === 'Space';
  const forward = () => { if (g.phase === 'event' && g.t > 1.2) { play(); return true; } if (g.phase === 'open' && g.t > 1.5) { next(); g.calm = Math.max(g.calm, 0.35); return true; } if (g.phase === 'lost' && g.t > 1.1) { retry(); return true; } if (g.phase === 'way' && g.t > 1.1) { next(); return true; } return false; };
  const skipRoom = () => { if (g.phase === 'lost' && g.t > 1.1 && !g.trial) { next(); return true; } return false; };
  const key = (code, late = false) => {
    if (g.over || g.phase === 'start') return; if (g.phase === 'fly') { if (!late && g.queue.length < 4) g.queue.push(code); return; } if (g.phase !== 'play') { if (enter_(code)) forward(); else if (code === 'KeyN') skipRoom(); return; }
    const k = pickIndex(code, 5); if (enter_(code)) { if (late) g.calm = 0; take(); } else if (k >= 3) { if (g.st.hand[k - 3]) late ? twice({ hand: k - 3 }) : touch({ hand: k - 3 }); } else if (k >= 0) { if (g.deal.piles[k] && g.deal.piles[k][g.st.p[k]]) late ? twice({ i: k, j: 0 }) : touch({ i: k, j: 0 }); } else move(code);
  };
  /** Keys that came while a card was flying: 2, 2 means choose and take. */
  const twice = (sel) => { if (same(sel, g.sel)) { g.calm = 0; take(); } else choose(sel); };
  g.key = (code) => key(code);
  g.click = (x, y) => {
    if (g.over || g.phase === 'start') return; if (g.phase === 'fly') return; if (g.phase === 'event' ? inBox(x, y, AT.hear2) : g.phase === 'play' && inBox(x, y, AT.hear)) { g.hear(); return; }
    if (g.phase !== 'play') { if (g.phase === 'lost' && !g.trial && !g.second && inBox(x, y, AT.skip)) skipRoom(); else forward(); return; } if (g.calm > 0) return;
    for (let i = 0; i < g.deal.piles.length; i++) for (let j = 0; j < g.deal.piles[i].length - g.st.p[i]; j++) if (inBox(x, y, j ? AT.low(i, j, g.tall) : AT.top(i, g.tall))) { touch({ i, j }); return; }
    for (let j = 0; j < g.st.hand.length; j++) if (inBox(x, y, AT.hand(j))) { touch({ hand: j }); return; } if (inBox(x, y, AT.take)) take(); else if (g.deal.sign && inBox(x, y, AT.panel)) { g.sel = null; g.tip = null; g.signT = 3; say(g, S.SIGN[g.deal.sign][band], 0.88); }
  };
  g.hear = () => { if (g.phase === 'event') g.held = true; again(g); };
  /** Where the hand of the first try points. */
  g.guide = () => { if (!g.trial || g.phase !== 'play' || (g.t < 6 && !g.hint)) return null; const w = S.wayOut(g.deal, g.st, 9); if (!w) return null; const m = w.path[0], b = m > 2 ? AT.hand(m - 3) : AT.top(m, g.tall), on = m > 2 ? { hand: m - 3 } : { i: m, j: 0 }; return same(on, g.sel) ? AT.take : b; };
  g.info = () => (g.trial || (first && !g.tried) ? 'thử trước' : `${Math.max(1, Math.min(g.room, S.LETTERS))}/${S.LETTERS} · ✔ ${g.first} · ${g.pts}đ`);
  g.update = (dt) => {
    rest(g, dt); g.t += dt; g.selT = (g.selT || 0) + dt; if (g.signT > 0) g.signT -= dt; if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } for (const f of g.floats) f.t += dt; if (g.over) { g.endT += dt; return; }
    if (maker && g.phase !== 'fly' && g.phase !== 'start') maker.tick(3); if (g.phase === 'start') { if ((first && !g.tried) || !maker || maker.tick(14)) next(); } else if (g.phase === 'fly' && g.t > (g.last.ev.no ? 0.7 : 0.6)) after(); else if (g.phase === 'open' && g.t > Math.max(3.4, readTime(g.line) + 1.6)) next();
  };
  g.done = () => (g.result && g.endT > 4 ? { id: 'lantern_vault', score: 20 * g.first, right: g.first, asked: S.LETTERS, study: 'reading', ...g.result, pts: g.pts, seen: [...seen], miss: [...miss], text: `The Card Vault: ${g.first} of ${S.LETTERS} doors opened at the first try!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); maker = order(1); maker.no = 1; g.ideaPic = (c, t) => { if (!g.room) maker.tick(3); IDEAS[level - 1](c, t, theme); }; return g;
}
function pick(l, n, rnd) { const a = [...l], out = []; while (out.length < n) out.push(a.splice(Math.floor(rnd() * a.length) % a.length, 1)[0]); return out; }
/** The level map: the stairs down to the vault. */
export const MAP = { title: '🔐 The Card Vault', look: KEEPER, music: 'dream', scene };
