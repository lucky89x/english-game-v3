// (22/12, turn 141) Mimi's Sweet Shop, the deeper Candy Match: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.3). The sentences and the tray are
// in core/deep/candy.js, the pictures in ui/deep/candy_art.js. Without LEVELS the old game of ui/arcade.js runs.
// A visit: 4 jars. phase 'set': the label of the jar is set from the words of the customer (no clock). 'fill': the tray, moves are counted.
// 'serve': the jar goes over the counter. 'over': the card with the stars. A recipe that went wrong comes back once as a phone order: only the label.
// What scripts of the older game use is still here: g.board (49 colours), g.moves (writing 0 ends the visit), g.score, the tray is 7 × 7 in the top square.
import * as S from '../../core/deep/candy.js';
import { shapeBonus } from '../../core/match3.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, idea, scene, W, H, CELL, AT } from './candy_art.js';

const N = 7, SWAP = 0.16, BURST = 0.3, FALL = 0.32, SHAPE_WORD = { 4: 'Sweet!', 5: 'Tasty!', 6: 'Divine!', L: 'Delicious!' };
/** The shop in each land: its owner, the face, the name of the game. */
const SHOPS = { '': { name: 'Mimi', look: 'waiter', title: 'Candy Match' }, sky: { name: 'Skye', look: 'woman', title: 'Cloud Candy' }, dream: { name: 'Sandy', look: 'vy', title: 'Dream Candy' } };
const KIDS = ['nam', 'ben', 'lily', 'tom', 'zoe', 'mia'], GROWN = ['mum', 'dad', 'man', 'farmer', 'painter', 'amina', 'chef'], STARS = ['captain', 'racer', 'explorer', 'queen', 'hassan'];

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, theme = '' } = {}) {
  const row = S.LEVELS[level - 1], shop = SHOPS[theme] || SHOPS[''], per = S.MOVES[level - 1] + (helper ? 3 : 0), used = [];
  const jars = S.plan(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id)), 1, st || {}, rnd); used.push(f.id); return f.id; });
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...jars.map((id) => ({ kind: 'jar', id }))];
  const g = { title: `🍬 ${shop.title}`, aspect: W / H, big: true, tap: true, directTouch: true, music: 'candy', look: shop.look, hostName: shop.name, theme, levelRow: row, level, helper,
    help: `Đọc câu của khách (R: nghe). Mỗi màu mấy viên: bấm + và −; màu khách KHÔNG muốn: bấm NO (phím N); rồi Lid on! (Enter). Sau đó đổi chỗ 2 viên cạnh nhau để nổ 3 viên cùng màu cho đầy hũ. X: lắc khay (mất 1 lượt).`,
    phase: 'set', step: null, at: 0, n: 0, right: 0, full: 0, pts: 0, score: 0, marks: [], q: null, set: [], never: [], sel: 0, tries: 0, wrong: null, model: false, got: [], who: 'nam',
    tray: S.newTray(rnd), pick: -1, cur: 24, keys: false, anim: 'idle', pt: 0, swap: null, burst: null, fall: new Array(N * N).fill(0), combo: 0, pop: [], words: [], boom: null, hint: null, idle: 0, tip: null, peek: 0, shakeT: 0,
    cracks: 0, jarCracks: 0, spare: 0, asked: S.JARS, shown: null, calm: 0, endT: 0, over: false, short: false, toSay: '', cheer: 0, done4: [], keysHint: typeof matchMedia === 'undefined' || !matchMedia('(pointer: coarse)').matches };
  g.board = g.tray.b; let left = per; Object.defineProperty(g, 'moves', { get: () => left, set: (v) => { left = v; if (v <= 0) g.short = true; } });
  const back = new Again(2), seen = [], met = [], each = (f) => S.COLOURS.map((_, k) => f(k));
  // ---- the steps of a visit
  const next = () => {
    Object.assign(g, { shown: null, wrong: null, model: false, calm: 0.5, peek: 0, tip: null, hint: null, pick: -1, tries: 0, sel: 0, jarCracks: 0, idle: 0 });
    const once = g.at > 0 && !(g.step && g.step.kind === 'phone') ? back.due(g.n) : null; g.step = once ? { kind: 'phone', id: once.id } : steps[g.at];
    if (!g.step) { finish(); return; } if (!once) g.at += 1;
    const trial = g.step.kind === 'trial'; g.q = trial ? S.TRIALS[level - 1]() : S.makeOrder(g.step.id, rnd); if (g.step.kind === 'jar') seen.push(g.q.id);
    const pool = g.q.who === 'kid' ? KIDS : g.q.who === 'grown' ? GROWN : g.n === S.JARS - 1 ? STARS : [...KIDS, ...GROWN], free = pool.filter((l) => !met.includes(l) && l !== shop.look), look = (free.length ? free : pool)[Math.floor(rnd() * (free.length || pool.length))]; g.who = look; met.push(look);
    g.set = each(() => 0); g.never = each(() => false); g.got = each(() => 0); g.phase = 'set'; g.toSay = g.q.text;
    if (g.step.kind === 'jar') left += g.n ? per : per - left; if (!trial) return;
    left = per; if (level === 1) { g.set = [...g.q.want]; startFill(); }
    else { const ready = S.readyTray(level, rnd); ready.t.b.forEach((v, i) => { g.tray.b[i] = v; g.tray.s[i] = ''; }); g.ready = { a: ready.a, b: ready.b }; }
  };
  const startFill = () => { if (!S.canMove(g.tray, g.q.never)) S.shake(g.tray, rnd, g.q.never); g.phase = 'fill'; g.shown = null; g.calm = 0; g.anim = 'idle'; g.pick = -1; g.idle = 0; g.combo = 0; g.hint = g.step.kind === 'trial' ? g.ready || adviseNow() : null; if (g.step.kind === 'trial') { g.tip = { t: 60, line: level === 1 ? 'This jar is ready. Swap two sweets: match three!' : level === 2 ? 'Swap these two and make a line of four!' : 'Swap these two: five in a corner!' }; } };
  const adviseNow = () => S.advise(g.tray, level, each((k) => g.q.want[k] - g.got[k]), g.q.never);
  const lid = () => {
    if (g.phase !== 'set' || g.shown) return; const phone = g.step.kind === 'phone', jar = g.step.kind === 'jar', bad = S.check(g.q, g.set, g.never); g.tries += 1; g.wrong = bad; g.lidAt = g.tries;
    if (!bad) {
      if (g.tries === 1) { if (jar) { g.n += 1; g.right += 1; g.marks.push('right'); g.pts += S.PAY.right; } else if (phone) { back.mended(g.step.id); g.pts += S.PAY.mended; } } else if (jar && !g.model) g.pts += S.PAY.mended;
      const line = g.tries === 1 ? 'That is right! Now fill it!' : 'Now it is right!'; g.shown = { ok: true, last: true, line: phone ? 'Right! I will pack it for you.' : line, ...hold(1.3, line) }; say(g, g.shown.line, 0.85); return;
    }
    if (g.tries === 1 && jar) { g.n += 1; g.marks.push('wrong'); back.missed(g.n, g.q.id, g.q.id); }
    g.model = g.tries > 1; if (g.model) { g.set = [...g.q.want]; g.never = [...g.q.never]; } g.shown = { ok: false, last: g.model, line: bad.line, ...hold(g.model ? 3.4 : 2.6, bad.line) }; say(g, bad.line, 0.85);
  };
  const serve = (full) => {
    const jar = g.step.kind === 'jar', nope = g.q.never.some(Boolean), pick = (a) => a[Math.floor(rnd() * a.length) % a.length], line = pick(S.THANKS[!full ? 'part' : g.jarCracks ? 'cracked' : 'full']);
    if (jar && full) { g.full += 1; g.pts += S.PAY.full; if (nope && !g.jarCracks) g.pts += S.PAY.whole; } if (jar) g.spare = left; if (jar || g.step.kind === 'trial') { if (g.done4.length && g.done4[0].trial) g.done4 = []; g.done4.push({ got: [...g.got], cracks: g.jarCracks, full, first: g.tries === 1, model: g.model, trial: !jar, goal: S.total(g.q) }); } g.phase = 'serve'; g.pick = -1; g.hint = null; g.tip = null; g.peek = 0; g.shown = { ok: full, last: true, line, ...hold(1.9, line) }; say(g, line, 0.9);
  };
  const finish = () => {
    g.phase = 'over'; g.over = true; const all = g.full === S.JARS; g.pts += g.spare * S.PAY.spare;
    g.result = { goal: g.right >= S.NEED_RIGHT && g.full >= S.NEED_FULL, clean: g.right === S.JARS, skill: (level > 1 || all) && !g.cracks && g.spare >= S.SPARE[level - 1] && !helper, helper };
  };
  // ---- setting the jar
  const more = (k, d) => { if (g.shown) return; g.sel = k; if (d > 0) g.never[k] = false; g.set[k] = Math.max(0, Math.min(S.MOST, g.set[k] + d)); }, nope = (k) => { if (g.shown) return; g.sel = k; g.never[k] = !g.never[k]; if (g.never[k]) g.set[k] = 0; };
  // ---- the tray
  const ready = () => g.phase === 'fill' && g.anim === 'idle' && left > 0 && !g.short;
  const trySwap = (a, b) => {
    if (!ready()) return; g.pick = -1; g.idle = 0; const ok = S.trySwap(g.tray, a, b); g.swap = { a, b, back: !ok }; g.anim = 'swap'; g.pt = 0; if (!ok) return; left -= 1; g.combo = 0; g.own = [b, a]; g.hint = null; g.ready = null; if (g.tip && g.step.kind === 'trial') g.tip = null;
  };
  const shake = () => { if (!ready() || left < 2) return; left -= 1; S.shake(g.tray, rnd, g.q.never); g.pick = -1; g.hint = null; g.ready = null; g.idle = 0; g.shakeT = 0.5; };
  const press = (i) => { if (!ready()) return; g.idle = 0; const near = g.pick >= 0 && Math.abs(Math.floor(g.pick / N) - Math.floor(i / N)) + Math.abs(g.pick % N - i % N) === 1; if (g.pick === i) g.pick = -1; else if (near) trySwap(g.pick, i); else g.pick = i; };
  const startBurst = () => {
    const x = S.burstOf(g.tray, level, g.own); if (!x) { settled(); return; } const own = !!g.own, trial = g.step.kind === 'trial'; g.own = null; g.combo += 1; let pts = x.blasts.length * 20;
    for (const q of x.groups) { pts += shapeBonus(q.shape); if (SHAPE_WORD[q.shape]) g.words.push({ t: 1.2, text: SHAPE_WORD[q.shape], big: q.shape === 6 || q.shape === 'L' }); } pts += x.hit.size * 10 * g.combo;
    g.score += pts; if (!trial) g.pts += pts; const at = [...x.hit][0]; g.pop.push({ x: (at % N + 0.5) * CELL, y: (Math.floor(at / N) + 0.5) * CELL, t: 0.9, text: `+${pts}${g.combo > 1 ? `  x${g.combo}` : ''}` });
    const cracked = own ? each((k) => g.q.never[k] && x.count[k] > 0) : []; if (cracked.some(Boolean)) { g.jarCracks += 1; if (!trial) g.cracks += 1; g.tip = { t: 2.6, bad: true, line: `Crack! That was ${S.COLOURS[cracked.indexOf(true)]}.` }; }
    if (first && x.made.length && !g.told) { g.told = true; g.tip = { t: 6.5, line: x.made[0].spec === 'wrap' ? 'A wrapped sweet! Match it and nine sweets burst.' : 'A striped sweet! Match it and it clears a whole line.' }; }
    g.burst = x; g.anim = 'burst'; g.pt = 0; g.cheer = 0.9;
  };
  const explode = () => {
    const x = g.burst, fly = []; for (const i of x.hit) { const k = g.tray.b[i]; if (g.got[k] < g.q.want[k]) { g.got[k] += 1; fly.push({ i, k }); } }
    g.boom = { id: (g.boom ? g.boom.id : 0) + 1, cells: [...x.hit].map((i) => ({ i, k: g.tray.b[i] })), fly, made: x.made }; g.fall = S.settle(g.tray, x, rnd, g.q.never); g.burst = null; g.anim = 'fall'; g.pt = 0;
  };
  const settled = () => {
    g.anim = 'idle'; g.combo = 0; g.own = null; if (g.short) return; if (each((k) => g.got[k] >= g.q.want[k]).every(Boolean)) { serve(true); return; } if (left <= 0) { serve(false); return; }
    if (!S.canMove(g.tray, g.q.never)) { S.shake(g.tray, rnd, g.q.never); g.shakeT = 0.6; g.tip = { t: 2.4, line: 'No good moves left. A free shake for you!' }; } if (g.step.kind === 'trial' && !g.told) g.hint = adviseNow();
  };
  // ---- hands
  g.hear = () => { again(g); if (g.phase === 'fill') g.peek = 6; };
  g.info = () => (g.step && g.step.kind === 'trial' ? 'Làm thử' : `Hũ ${Math.min(g.n + (g.phase === 'set' && !g.tries && g.step && g.step.kind === 'jar' ? 1 : 0), S.JARS) || 1}/${S.JARS} · ✔ ${g.right}`) + (g.pts ? ` · ${g.pts}đ` : '');
  const lay = (code) => { const k = pickIndex(code, 6); if (k >= 0) g.sel = k; else if (code === 'ArrowLeft' || code === 'KeyA') g.sel = (g.sel + 5) % 6; else if (code === 'ArrowRight' || code === 'KeyD') g.sel = (g.sel + 1) % 6; else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Equal' || code === 'NumpadAdd') more(g.sel, 1); else if (code === 'ArrowDown' || code === 'KeyS' || code === 'Minus' || code === 'NumpadSubtract') more(g.sel, -1); else if (code === 'KeyN' || code === 'Digit0' || code === 'Numpad0') nope(g.sel); else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') lid(); };
  g.key = (code) => {
    if (g.over || skip(g)) return; if (g.phase === 'set') { lay(code); return; } if (g.phase !== 'fill') return;
    if (code === 'KeyX') { shake(); return; } const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -N, KeyW: -N, ArrowDown: N, KeyS: N }[code]; g.keys = true; g.peek = 0;
    if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { if (ready()) { g.idle = 0; g.pick = g.pick === g.cur ? -1 : g.cur; } return; } if (!d) return;
    const to = g.cur + d; if (to < 0 || to >= N * N || (Math.abs(d) === 1 && Math.floor(to / N) !== Math.floor(g.cur / N))) return; if (g.pick >= 0) { g.cur = g.pick; const b = g.pick + d; if (b >= 0 && b < N * N && (Math.abs(d) > 1 || Math.floor(b / N) === Math.floor(g.pick / N))) { trySwap(g.pick, b); g.cur = b; } } else g.cur = to;
  };
  const cellAt = (x, y) => (x >= 0 && y >= 0 && x < N * CELL && y < N * CELL ? Math.floor(y / CELL) * N + Math.floor(x / CELL) : -1); let grip = null, slid = false;
  g.down = (x, y) => { slid = false; const i = cellAt(x, y); grip = g.phase === 'fill' && i >= 0 ? { x, y, i } : null; };
  g.drag = (x, y) => { if (!grip) return; const dx = x - grip.x, dy = y - grip.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < CELL * 0.4) return; const flat = Math.abs(dx) > Math.abs(dy), i = grip.i, b = flat ? i + Math.sign(dx) : i + Math.sign(dy) * N; grip = null; slid = true; if (b >= 0 && b < N * N && (!flat || Math.floor(b / N) === Math.floor(i / N))) trySwap(i, b); };
  g.up = () => { grip = null; };
  g.click = (x, y) => {
    if (slid) { slid = false; return; } if (g.over || skip(g)) return;
    if (g.phase === 'set') { if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (inBox(x, y, AT.lid)) { lid(); return; } for (let k = 0; k < 6; k++) { if (inBox(x, y, AT.less(k))) { more(k, -1); return; } if (inBox(x, y, AT.more(k))) { more(k, 1); return; } if (inBox(x, y, AT.no(k))) { nope(k); return; } if (inBox(x, y, AT.head(k))) { g.sel = k; return; } } return; }
    if (g.phase !== 'fill') return; g.keys = false; if (y >= N * CELL) { if (g.peek > 0) g.peek = 0; else if (inBox(x, y, AT.shake)) shake(); else if (inBox(x, y, AT.ask)) g.hear(); return; } const i = cellAt(x, y); if (i >= 0) { g.cur = i; g.peek = 0; press(i); }
  };
  // ---- time
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } rest(g, dt); for (const k of ['peek', 'shakeT', 'cheer']) g[k] = Math.max(0, g[k] - dt); if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; for (const k of ['pop', 'words']) g[k] = g[k].filter((p) => (p.t -= dt) > 0);
    if (g.over) { g.endT += dt; return; }
    if (g.phase === 'fill') {
      g.pt += dt; if (g.anim === 'idle') { if (g.short) return; g.idle += dt; if (g.idle > (helper ? 6 : 11) && !g.hint) g.hint = adviseNow(); return; }
      if (g.anim === 'swap' && g.pt >= SWAP) { const no = g.swap.back; g.swap = null; if (no) g.anim = 'idle'; else startBurst(); } else if (g.anim === 'burst' && g.pt >= BURST) explode(); else if (g.anim === 'fall' && g.pt >= FALL) { g.fall.fill(0); startBurst(); } return;
    }
    if (!g.shown || !wane(g, dt)) return; if (g.phase === 'serve') { next(); return; }
    if (!g.shown.last) { g.shown = null; g.line = g.q.text; return; } if (g.step.kind === 'phone') next(); else { startFill(); g.line = g.q.text; }
  };
  g.done = () => {
    const text = `${shop.title}: ${g.score} points, ${g.full} full jars!`; if (g.short && !g.over && (g.phase !== 'fill' || g.anim === 'idle')) return { id: 'candy', score: g.score, pts: g.pts, goal: false, clean: false, skill: false, helper, seen, miss: back.miss, text };
    return g.over && g.endT > 3.4 ? { id: 'candy', score: g.score, ...g.result, pts: g.pts, seen, miss: back.miss, study: 'reading', right: g.right, asked: S.JARS, text } : null;
  };
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => idea(level, c, t); g.jars = jars; g.swapTo = trySwap; next(); return g;
}
export const MAP = { title: 'Candy Match', look: 'waiter', music: 'candy', scene };
