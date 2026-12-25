// (22/12, turn 141) Archery, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.5). The rules and the sentences are in core/deep/sling.js, the
// pictures in ui/deep/sling_art.js. Here: what the hands do, how arrows and boards move, what counts. Everything is in units of the board, 560 x 560.
import * as S from '../../core/deep/sling.js';
import { DICT } from '../../core/explain.js';
import { Again, pickFresh } from '../../core/levels.js';
import { inBox, hold, skip, wane, rest, say, again } from '../landgames.js';
import { HEAR_HIT } from '../levels.js';
import { readTime } from '../speech.js';
import { HOST_FACES } from '../art/hosts.js';
import { painter, ideaPics, mapScene } from './sling_art.js';

/** Who runs the range in this land ('' is the village). */
export const hostOf = (theme) => { const name = { mountain: 'Ingrid', volcano: 'Ash' }[theme] || 'Rex'; return { name, look: HOST_FACES[name] }; };
export const BOW = { x: 280, y: 486 }, FAST = 1150, DISC = 22, PLATE = 17, BULL = 0.4, LANES = [154, 228, 302], WHEEL = { x: 280, y: 226, rx: 164, ry: 70 }, GOLD = { x: 312, y: 508, w: 88, h: 48 };
/** Level 5: the part of the sky in which the golden shields of the dragon fly, and the room between two of them in one lane. */
export const SKY = { x: 10, w: 540, gap: 40 };
const FALL = 900, LIMIT = 24, VSPEED = 58, MEANING = (w) => S.MEAN[w] || (DICT.get(w.toLowerCase()) || '').split(/[;(]/)[0].trim();
/** The seconds a sentence needs, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);
/** How wide a board is that carries the longest of these words: all boards of one task are the same. */
export const widthOf = (words) => Math.max(118, Math.round(Math.max(...words.map((w) => w.length)) * 10.6 + 24) + DISC * 2);

/** Where the way from p to q (a step of the arrow, or the whole aim line) meets a board: null, or { k: 0-1 along the way, off: 0 the middle of the rings
 *  - 1 their edge (1 on the word), x, y: where the arrow sticks }. The disc is a circle, the word beside it a plate. */
export function meets(px, py, qx, qy, b) {
  const vx = qx - px, vy = qy - py, L2 = vx * vx + vy * vy || 1, L = Math.sqrt(L2), cx = b.ball ? b.x : b.x - b.w / 2 + DISC, r = b.ball ? b.r : DISC; let hit = null;
  const m = ((cx - px) * vx + (b.y - py) * vy) / L2, d = Math.abs((cx - px) * vy - (b.y - py) * vx) / L;
  if (d < r) { const k = m - Math.sqrt(r * r - d * d) / L; if (k <= 1 && m >= 0) hit = { k: Math.max(0, k), off: d / r, x: px + vx * m, y: py + vy * m }; }
  if (b.ball) return hit;
  let a = 0, z = 1; for (const [p, v, lo, hi] of [[px, vx, cx, b.x + b.w / 2], [py, vy, b.y - PLATE, b.y + PLATE]]) { if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return hit; } else { const s = (lo - p) / v, e = (hi - p) / v; a = Math.max(a, Math.min(s, e)); z = Math.min(z, Math.max(s, e)); } }
  if (a <= z && (!hit || a < hit.k)) hit = { k: a, off: 1, x: px + vx * a + vx / L * 10, y: py + vy * a + vy / L * 10 };
  return hit;
}

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, cards = [], theme = '' } = {}) {
  const P = S.PLANS[level - 1], unit = S.unitOf(cards, grade), pool = S.gapPool(grade, unit), all = [...pool.now, ...pool.before], mem = st || {}, slow = helper ? 0.62 : 1, SHOTS = S.ARROWS + (helper ? 1 : 0);
  // six sentences of the unit, three of the one before; the order is mixed, a sentence that went wrong last time comes among the first
  const some = pool.before.length >= 3 ? [...pickFresh(pool.now, 6, mem, rnd), ...pickFresh(pool.before, 3, mem, rnd)] : pickFresh(all, S.GAPS, mem, rnd), gaps = some.map((x) => [x, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  const used = [], ruleOf = (kind) => { const list = S.rulesFor(grade, unit, kind).filter((r) => !used.some((x) => x.id === r.id)).map((r) => ({ ...r, id: 'r.' + r.id })), r = pickFresh(list, 1, mem, rnd)[0]; const own = S.rulesFor(grade, unit, kind).find((x) => 'r.' + x.id === r.id); used.push(own); return own; };
  const spare = all.filter((x) => !gaps.includes(x)), steps = []; let nv = 0, ng = 0, nd = 0;
  // level 5: five verbs; before the past forms are taught the last one is a verb she has heard in this visit
  const FORMS = S.formsOf(grade), knows = S.taught(grade, unit), verbs = P.modes ? pickFresh(S.verbsFor(grade, unit).filter((x) => !first || x.v !== 'go').map((x) => ({ ...x, id: 'v.' + x.v })), P.modes.length, mem, rnd).map((x) => [x, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]) : []; if (P.modes && !knows) verbs[P.modes.length - 1] = verbs[Math.floor(rnd() * 3)];
  if (P.free) steps.push({ kind: 'free' }); if (first && P.waves) { const own = S.rulesFor(grade, unit, 'turn').find((r) => ['t.hot', 't.alive'].includes(r.id)); used.push(own); steps.push({ kind: 'volley', rule: own, waves: [[1, 1], [1, 1]], n: 2, trial: true }); } else if (first && P.modes) steps.push({ kind: 'verb', verb: S.VERBS[0], mode: 'say', trial: true }); else if (first) steps.push({ kind: 'gap', item: spare[Math.floor(rnd() * spare.length)] || gaps[0], wheel: P.steps.includes('w'), trial: true });
  for (const q of P.steps) if (q === 'v') { steps.push({ kind: 'volley', rule: ruleOf(P.kinds[nv % P.kinds.length]), n: P.waves ? P.waves[nv].reduce((a, w) => a + w[0], 0) : S.RIGHT_IN[nv % 2], waves: P.waves && P.waves[nv] }); nv += 1; } else if (q === 'f') steps.push({ kind: 'volley', rule: ruleOf('turn'), n: P.last.n, flip: P.last.pairs }); else if (q === 'd') { steps.push({ kind: 'verb', verb: verbs[nd], mode: P.modes[nd], at: nd }); nd += 1; } else { steps.push({ kind: 'gap', item: gaps[ng], wheel: q === 'w', at: ng }); ng += 1; }
  steps.push({ kind: P.modes ? 'fire' : 'grand' });
  const NV = steps.filter((x) => x.kind === 'volley' && !x.trial).length;
  const g = { title: '🎯 Archery Range', music: 'sling', directTouch: true, look: hostOf(theme).look, hostName: hostOf(theme).name, theme, levelRow: S.LEVELS[level - 1], level, P, helper,
    help: 'Đọc câu trên bảng rồi bắn tấm bia mang từ đúng; trong đợt bia, bắn nhầm thì mất một bia. Chuột hoặc ngón tay: giữ cây cung, kéo ngược về sau, thả ra để bắn. Bàn phím: ← → ngắm, ↑ ↓ chỉnh nhẹ, Space bắn. R: nghe lại. Trúng vòng giữa được gấp ba điểm.' + (level === 4 ? ' Đợt cuối: cứ trúng một bia là luật lại đổi ngược. Lúc bánh xe dừng, dễ trúng tâm nhất.' : level === 5 ? ' Khiên của rồng: bắn lần lượt từng dạng động từ theo câu rồng nói; mỗi động từ được sai một lần.' : ''),
    phase: 'start', step: null, at: 0, t: 0, n: 0, right: 0, pts: 0, gain: 0, marks: [], boards: [], targets: [], falling: [], pop: [], hits: 0, shots: P.free || SHOTS, arrow: null, aim: null, keys: false, angle: 0, awake: false, quiet: 0, left: 0, limit: 1, turn: 0,
    q: null, rule: null, tally: 0, stones: 0, volleys: [], note: null, sq: null, saved: 0, bulls: 0, gold: P.gold, golden: false, goldBulls: 0, shown: null, calm: 0, endT: 0, over: false, big: null,
    turns: 0, side: 0, after: 0, afterBad: 0, call: null, spin: 0, wt: 0, verb: null, mode: '', slot: 0, order: [], got: [], slips: 0, allSlips: 0, flames: 0, verbN: 0, heart: false, mark: '', met: false, fireT: 0, FORMS, knows, remind: false };
  const back = new Again(2), seen = [], ask = []; let extra = false;
  const speedNow = () => P.speed * slow, add = (p) => { g.pts += p; };
  // ---------------------------------------------------------------- the steps of a visit
  const next = () => {
    const nextUp = steps[g.at], due = !extra && nextUp && nextUp.kind !== 'free' && g.step && g.step.kind === 'gap' && !g.step.trial ? back.due(g.n) : null; g.shown = null; g.calm = 0.5; g.boards = []; g.arrow = null; g.aim = null; g.awake = false; g.note = null; g.golden = false; g.hot = null; g.call = null; g.lost = 0;
    if (due) { extra = true; const item = S.kin(due.idea, all, [...ask, ...gaps.map((x) => x.id)], rnd) || due.idea; g.step = { kind: 'gap', item, wheel: P.steps[P.steps.length - 1] === 'w' && g.n > 3, extra: true, id: due.id }; } else { extra = false; g.step = nextUp; g.at += 1; }
    if (!g.step) { finish(); return; } ({ free: startFree, volley: startVolley, gap: startGap, grand: startGrand, verb: startVerb, fire: startFire })[g.step.kind]();
  };
  const read = (line, limit) => { g.quiet = readIn(line) + 2; g.limit = g.left = limit; say(g, line); }, wake = () => { if (g.awake) return; g.awake = true; g.left = g.limit + Math.max(0, g.quiet); g.limit = g.left; g.quiet = 0; };
  const startFree = () => { g.phase = 'free'; g.shots = P.free; g.targets = []; for (let i = 0; i < 5; i++) { target(); g.targets[i].x = 60 + i * 100; } g.idle = 0; read(`Try your bow! You have ${['no', 'one', 'two', 'three'][P.free]} free arrows.`, 26); };
  const target = () => { const row = Math.floor(rnd() * 3), drone = rnd() < 0.6, dir = rnd() < 0.5 ? 1 : -1, y = 136 + row * 68 + rnd() * 16; g.targets.push({ x: dir > 0 ? -30 : 590, y, yy: y, vx: dir * (24 + rnd() * 26), r: drone ? 23 : 19, drone, col: drone ? ['#e8443a', '#2f6fd0', '#2e9a5a'][Math.floor(rnd() * 3)] : '#f08a2c', ph: rnd() * 6 }); };
  /** Somebody calls out a new rule: everything stands still until the line is read or she presses a key; no arrow flies meanwhile. */
  const call = (line, then = null) => { g.call = { line, then, t: 0, len: readIn(line) + 1.2 }; g.aim = null; g.note = null; say(g, line); }, hush = () => { const { then } = g.call; g.call = null; g.calm = 0.25; if (then) then(); };
  /** The rule turns round: what was right is wrong now, also on the boards that are already in the air. */
  const turnRound = () => { for (const b of g.boards) if (b.state === 'fly' && b.ok && b.wave <= g.turns) b.lost = true; g.turns += 1; g.side = g.turns % 2; for (const b of g.boards) b.ok = b.side === g.side; call(g.turns === 1 ? 'Now shoot the opposite!' : 'And now the opposite again!'); };
  const turnDue = () => { const w = g.step.waves; if (!w || g.turns >= w.length - 1) return false; const own = g.boards.filter((b) => b.wave === g.turns), b = own[own.length - 1]; b.view = b.view || (b.state !== 'fly' || Math.abs(b.x - 280) < 240 - b.w / 2 ? g.t : 0); return !!b.view && (g.t - b.view > 1.6 || !own.some((q) => q.ok && q.state === 'fly')); };
  /** The last volley: every hit turns the rule round. The boards fly on; the banner turns over and says what is wanted now. */
  const flipRule = () => { g.turns += 1; g.side = g.turns % 2; for (const b of g.boards) b.ok = b.side === g.side; g.calm = 0.35; if (g.tally < g.step.n) say(g, g.side ? 'Now the opposite!' : g.rule.ask); };
  const startVolley = () => {
    const { rule, n, waves, flip } = g.step, list = flip ? S.makeFlip(rule, flip, rnd) : waves ? S.makeTurn(rule, waves, rnd) : S.makeVolley(rule, n, rnd), w = widthOf(list.map((b) => b.word)), v = VSPEED * slow; g.phase = 'volley'; g.rule = rule; g.targets = []; g.falling = []; g.shots = 9; g.tally = 0; g.stones = 0; g.found = []; g.turns = 0; g.side = 0; if (!g.step.trial) seen.push('r.' + rule.id);
    const lanes = [0, 1, 2].sort(() => rnd() - 0.5), side = rnd() < 0.5 ? 1 : -1; g.boards = list.map((b, i) => { const lane = lanes[i % 3], dir = P.both && lane === 1 ? -side : side, far = 14 + w / 2 + i * (P.both ? 1.75 : 2.5) * VSPEED + (b.wave || 0) * 40; return { ...b, i, lane, w, x: dir > 0 ? -far : 560 + far, y: LANES[lane], vx: dir * v, state: 'fly', k: 0, hue: i % 3 }; });
    if (flip) { call('Last round! Every hit turns the rule round!', () => read(rule.ask, 34 / slow)); return; }
    read(rule.ask, waves ? 12 / slow + list.length * 2.6 / slow : S.VOLLEY_TIME / slow);
  };
  const startGap = () => {
    const { item, wheel, trial } = g.step; ask.push(item.id); if (!trial) seen.push(item.id); g.phase = 'gap'; g.q = item; g.targets = []; g.falling = []; g.shots = SHOTS; g.lost = 0; const w = widthOf(item.options), lanes = [0, 1, 2].map((x) => [x, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]), side = rnd() < 0.5 ? 1 : -1, a0 = rnd() * 2.09, lo = w / 2 + 10, hi = 550 - w / 2, spots = [0, 1, 2].map((x) => [x, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    g.turn = 0; g.way = side; g.wt = 0; g.spin = side * 0.36 * slow; g.boards = item.options.map((word, i) => { const lane = lanes[i], x = lo + (hi - lo) * (spots[i] * 0.42 + rnd() * 0.16), dir = P.both && lane === 1 ? -side : side; return { word, ok: i === item.a, i, lane, w, x, y: LANES[lane], vx: dir * speedNow(), wheel, a: a0 + lane * Math.PI * 2 / 3, state: 'fly', k: 0, hue: lane }; }); if (wheel) seat();
    const nth = P.squirrels.indexOf(g.step.at); if (nth >= 0) { const s = nth % 2 ? 1 : -1; g.sq = { x: 280 + s * 330, home: 280 + s * 190, y: 352, r: 20, ball: true, until: g.step.at + 2, t: 0, state: 'fly', col: nth % 2 ? '#7a5cc8' : '#e8506a' }; } else if (g.sq && g.sq.state === 'fly' && g.step.at >= g.sq.until) g.sq.state = 'gone';
    g.slows = false; if (trial && P.gold) g.tryGold = g.gold; read(item.q, LIMIT / slow);
  };
  const seat = () => { for (const b of g.boards) if (b.wheel && b.state === 'fly') { const a = b.a + g.turn; b.x = WHEEL.x + Math.cos(a) * WHEEL.rx; b.y = WHEEL.y + Math.sin(a) * WHEEL.ry; } };
  // ---- level 5: Smoky and his verbs. One verb is one step; each of its forms is asked for by a sentence (or, by heart, only by its place in the row).
  const startVerb = () => {
    const { verb, mode, trial } = g.step, list = S.verbBoards(verb, FORMS, trial), w = widthOf(list.map((b) => b.word)), rows = { 3: [1, 1, 1], 4: [2, 1, 1], 5: [2, 1, 2] }[list.length], lanes = [0, 1, 2].map((x) => [x, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]), spots = lanes.flatMap((lane, i) => Array.from({ length: rows[i] }, (_, j) => ({ lane, j, k: rows[i] }))).map((x) => [x, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]), ph = [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3];
    g.phase = 'verb'; g.verb = verb; g.mode = mode; g.slips = 0; g.slot = 0; g.got = []; g.order = Array.from({ length: FORMS }, (_, i) => (mode === 'back' ? FORMS - 1 - i : i)); g.targets = []; g.falling = []; g.shots = 9; g.vt = 0; if (!trial) { g.verbN += 1; seen.push('v.' + verb.v); }
    g.boards = list.map((b, i) => { const { lane, j, k } = spots[i], amp = (SKY.w - k * w - (k - 1) * SKY.gap) / 2; return { ...b, i, lane, w, amp, off: (j - (k - 1) / 2) * (w + SKY.gap), om: Math.min(0.9, P.speed / Math.max(1, amp)) * slow, ph: ph[lane], x: 0, y: LANES[lane], vx: 0, state: 'fly', k: 0, hue: lane, gold: true }; }); sway(0);
    g.remind = !!trial || !knows && mode !== 'heart'; const hello = !g.met; g.met = true; g.q = null;
    if (mode === 'back') call(FORMS > 2 ? 'Now backwards! The third form comes first.' : 'Now backwards! The past form comes first.', ask1); else if (mode === 'heart') call('No sentence this time! Do you know my verb by heart?', ask1); else if (hello) call('I am Smoky, and I have lost my fire. Help me with my verbs!', ask1); else ask1();
  };
  const sway = (dt) => { g.vt += dt; for (const b of g.boards) if (b.gold && b.state === 'fly') { const a = b.ph + b.om * g.vt; b.x = SKY.x + SKY.w / 2 + b.off + Math.sin(a) * b.amp; b.vx = Math.cos(a) * b.amp * b.om; } };
  const ask1 = () => {
    const i = g.order[g.slot], f = g.verb.f[i], line = g.mode === 'heart' ? (FORMS > 2 ? 'First form, past form, third form!' : 'First form, then past form!') : g.verb.say[i]; g.mark = g.mode === 'heart' ? '' : S.markOf(line, i); g.need = i;
    g.q = { q: line.replace('___', '_____'), full: g.mode === 'heart' ? '' : line.replace('___', f), word: f, marks: g.mark ? [g.mark] : [] }; g.awake = false; read(g.q.q, LIMIT / slow);
  };
  const row = () => { const f = g.verb.f.slice(0, FORMS).join(', '); return f[0].toUpperCase() + f.slice(1); };
  const hitShield = (b, mul, h, a) => {
    g.hot = b; if (b.form === g.need) {
      const trial = g.step.trial, last = g.slot === FORMS - 1; b.state = 'hit'; g.hits += 1; g.got.push(b.form); g.slot += 1; let gain = trial ? 0 : 10 * mul; if (last && !trial) { g.flames += 1; back.mended('v.' + g.verb.v); gain += (g.slips ? 0 : 10) + (g.mode === 'heart' ? 15 : 0); if (g.mode === 'heart') g.heart = !g.slips && !g.lost; } add(gain); pop(b.x, b.y - 8, gain ? `${mul === 3 ? 'BULLSEYE! ' : mul === 2 ? 'Great! ' : ''}+${gain}` : mul === 3 ? 'BULLSEYE!' : 'Yes!');
      if (last) { for (const x of g.boards) if (x.state === 'fly') { x.state = 'leave'; x.k = 0; } const line = g.mode === 'heart' ? `${row()}! You know it by heart!` : g.q.full; show(true, 1.6, line, { verb: true }); say(g, g.mode === 'heart' ? line : `${line} ${row()}!`, 0.85); if (g.shown) g.shown.t = Math.max(g.shown.t, hold(1.6, g.line).t); }
      else if (g.mode === 'heart') ask1b(); else { show(true, 0.9, g.q.full, { part: 'next' }); say(g, g.q.full, 0.85); } return;
    }
    g.slips += 1; if (!g.step.trial) g.allSlips += 1; b.arrow = null; g.bounce = { x: h.x, y: h.y, t: 0, vx: a.vx > 0 ? 90 : -90 }; if (b.form < 0) b.state = 'stone'; else b.clang = 0.7;
    if (g.slips >= 2 && !g.step.trial) { loseVerb(); return; } const why = S.verbWhy(b, g.need, g.mark); show(false, 2.2, why, { part: 'again', word: b.word }); say(g, why, 0.85);
  };
  /** By heart: the next form of the row, nothing is said, the shields go on flying. */
  const ask1b = () => { g.need = g.order[g.slot]; g.q = { ...g.q, word: g.verb.f[g.need] }; g.left = g.limit; g.calm = 0.25; };
  /** Two mistakes, or no time left: the dragon says the verb himself; it comes back in another visit. */
  const loseVerb = () => { const t = g.step.trial; if (!t) back.lost.add('v.' + g.verb.v); for (const x of g.boards) if (x.state === 'fly') { x.state = 'leave'; x.k = 0; } g.got = g.order.slice(); const line = `Listen: ${row().toLowerCase()}. ${g.mode === 'heart' ? 'You will know it next time!' : 'Let us try another verb!'}`; show(false, 3, line, { verb: true }); say(g, line, 0.85); };
  const verbOn = (part) => { if (part === 'next') ask1(); else { g.left = Math.max(g.left, 10); say(g, g.q.q); } };
  const startFire = () => { g.phase = 'fire'; g.shots = 0; g.fireT = 0; g.targets = []; g.falling = []; g.lit = g.flames >= P.flames; say(g, g.lit ? 'Stand back, everybody! My fire is back!' : 'Only smoke! Please come and help me again.'); };
  const startGrand = () => { g.phase = 'grand'; g.shots = 1; g.targets = []; g.falling = []; g.sq = g.sq && g.sq.state === 'saved' ? g.sq : null; g.big = { x: 280, y: 200, r: 38, ball: true, t: 0, state: 'fly' }; read(g.right ? 'Your last arrow! Hit the big target and light your rockets!' : 'Your last arrow! Hit the big target!', 16); };
  const finish = () => { g.phase = 'over'; g.over = true; const v = g.volleys.reduce((a, x) => a + x, 0), stones = g.allStones || 0; g.result = { goal: g.right >= S.NEED && v >= P.need && g.flames >= (P.flames || 0), clean: g.right === S.GAPS && !stones && !g.allSlips, skill: !helper && (level === 1 ? g.bulls >= 3 : level === 2 ? g.saved >= 2 : level === 3 ? g.goldBulls >= 2 : level === 4 ? g.after >= P.after && !g.afterBad : g.heart), helper }; g.volley = v; if (P.modes) { say(g, g.result.goal ? 'Thank you! You know my verbs, and I have my fire back!' : g.right >= S.NEED ? 'You read well! Now learn a few more of my verbs.' : 'Good try! Read every sentence to the end before you shoot.'); return; } say(g, g.result.goal ? 'What a day! You read well and you shoot well!' : g.right >= S.NEED ? 'You read well! Now try to hit more boards in the first round.' : 'Good try! Read every sentence to the end before you shoot.'); };
  // ---------------------------------------------------------------- the arrow
  const dir = () => { if (g.aim) { const dx = BOW.x - g.aim.x, dy = BOW.y - g.aim.y, d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d, pull: Math.min(d, 110) }; } return { x: Math.sin(g.angle), y: -Math.cos(g.angle), pull: 70 }; };
  const canShoot = () => !g.over && !g.shown && !g.call && !g.arrow && g.shots > 0 && !(g.calm > 0) && g.phase !== 'start';
  const loose = () => { const d = dir(); if (!canShoot() || d.y > -0.05) return false; wake(); g.arrow = { x: BOW.x, y: BOW.y, vx: d.x * FAST, vy: d.y * FAST, gold: g.golden }; if (g.phase !== 'volley' && g.phase !== 'verb') g.shots -= 1; if (g.golden) { g.gold -= 1; g.golden = false; } g.idle = 0; return true; };
  const things = () => { const out = g.phase === 'free' ? g.targets.map((tg) => ({ tg, ball: true, x: tg.x, y: tg.yy, r: tg.r })) : g.boards.filter((b) => b.state === 'fly'); if (g.phase === 'gap' && g.sq && g.sq.state === 'fly') out.push(g.sq); if (g.phase === 'grand' && g.big.state === 'fly') out.push(g.big); return out; };
  /** The first thing on a way: { b, k, off, x, y } or null. */
  const firstOn = (px, py, qx, qy) => { let best = null; for (const b of things()) { const h = meets(px, py, qx, qy, b); if (h && (!best || h.k < best.k)) best = { b, ...h }; } return best; };
  g.aimed = () => { const d = dir(); return firstOn(BOW.x, BOW.y, BOW.x + d.x * 900, BOW.y + d.y * 900); }; g.dir = dir;
  const pop = (x, y, text) => g.pop.push({ x, y, t: 0.9, text }), ring = (off) => (off < BULL ? 3 : off < 0.72 ? 2 : 1), stick = (b, h, a) => { b.arrow = { dx: h.x - b.x, dy: h.y - b.y, ang: Math.atan2(a.vy, a.vx), gold: a.gold }; b.k = 0; };
  const strike = (h, a) => {
    const b = h.b, mul = ring(h.off), cheer = mul === 3 ? 'BULLSEYE! ' : mul === 2 ? 'Great! ' : '';
    if (b === g.sq) { b.state = 'saved'; b.k = 0; b.from = { x: b.x, y: b.y }; g.saved += 1; g.shots += 1; add(15); pop(b.x, b.y - 10, 'Thank you! +15'); g.hits += 1; return; }
    if (g.phase === 'free') { const tg = b.tg; tg.dead = true; g.hits += 1; g.falling.push({ ...tg, y: tg.yy, vx: tg.vx * 0.6 + a.vx * 0.06, vy: -120 + a.vy * 0.05, rot: 0, spin: tg.vx > 0 ? 3 : -3, arrow: { dx: h.x - tg.x, dy: h.y - tg.yy, ang: Math.atan2(a.vy, a.vx) } }); g.targets = g.targets.filter((x) => !x.dead); pop(tg.x, tg.yy, mul === 3 ? 'BULLSEYE!' : cheer || 'Good shot!'); return; }
    if (g.phase === 'grand') { stick(b, h, a); b.state = 'hit'; g.hits += 1; add(10 * mul + g.right * 5); pop(b.x, b.y - 20, `${cheer}+${10 * mul + g.right * 5}`); show(true, 1.5, mul === 3 ? 'Right in the middle!' : 'Good shot!'); return; }
    stick(b, h, a); if (g.phase === 'verb') { hitShield(b, mul, h, a); return; }
    if (g.phase === 'volley') {
      if (b.ok) { b.state = 'hit'; g.tally += 1; g.found.push(b.word); g.hits += 1; if (g.turns && !g.step.trial) g.after += 1; if (!g.step.trial) add(5 * mul); pop(b.x, b.y, g.step.trial ? cheer || 'Yes!' : `${cheer}+${5 * mul}`); g.note = { t: 2.2, good: true, word: b.word, text: MEANING(b.word) }; if (g.step.flip) flipRule(); } else { b.state = 'stone'; g.stones += 1; if (!g.step.trial) { g.allStones = (g.allStones || 0) + 1; if (g.turns) g.afterBad += 1; } g.note = { t: b.why ? 4.2 : 3.4, good: false, word: b.word, text: !b.why ? S.turnWhy(g.rule, b.side) : b.why }; } return;
    }
    if (a.gold && mul < 3) { b.arrow = null; g.bounce = { x: h.x, y: h.y, t: 0, vx: a.vx > 0 ? 90 : -90 }; g.note = { t: 2.6, good: false, word: '', text: 'The golden arrow must hit the very middle!' }; g.lost += 1; return; }
    answer(b, mul, a.gold);
  };
  // ---------------------------------------------------------------- the answers
  const show = (ok, min, line, o = {}) => { g.shown = { ok, line, ...o, ...hold(min, line) }; g.aim = null; };
  const gram = new Set();      // the sentences missed, for the child's own book of grammar (core/grambook.js)
  const answer = (b, mul = 1, gold = false) => {
    const s = g.step, q = g.q, ok = !!b && b.ok; let gain = 0; g.hot = b;
    if (b) b.state = ok ? 'hit' : 'stone'; for (const x of g.boards) if (x !== b) { x.state = x.ok ? 'here' : 'leave'; x.k = 0; }
    if (ok) { g.hits += 1; gain = s.trial ? 0 : s.extra ? 5 : 10 * mul * (gold ? 3 : 1) + (g.lost ? 0 : 5); pop(b.x, b.y - 8, `${mul === 3 ? 'BULLSEYE! ' : mul === 2 ? 'Great! ' : ''}${gain ? '+' + gain : 'Yes!'}`); }
    if (s.extra) { if (ok) back.mended(s.id); } else if (!s.trial) { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (mul === 3) g.bulls += 1; if (mul === 3 && gold) g.goldBulls += 1; } else { back.missed(g.n, q, q.id); if (q.bank) gram.add(q.bank); } }
    if (s.trial && P.gold) g.gold = g.tryGold; add(gain); g.gain = gain; show(ok, ok ? 1.3 : 3.2, q.full, { why: ok ? '' : q.why, out: !b }); say(g, q.full, 0.85);
  };
  /** What got away: with a rule that turns only the boards of their own half are named (six at most). Only as many are explained as fit in one line that can be read. */
  const endVolley = () => {
    const list = g.boards.filter((b) => (g.step.waves ? b.lost && b.side === b.wave % 2 : b.ok) && b.state !== 'hit').map((b) => b.word), v = Math.max(0, Math.min(g.step.n, g.tally) - g.stones); if (!g.step.done) { g.step.done = true; if (!g.step.trial) g.volleys.push(v); } g.note = null;
    if (g.step.flip) { const all = g.tally >= g.step.n, line = all && !g.stones ? 'Perfect! The rule turned round and round, and you were never wrong!' : all ? 'You found six boards! But read the sign again after every hit.' : g.tally ? 'Not bad! Read the sign again after every hit.' : 'No boards this time. Read the rule, then wait for your board!'; show(all && !g.stones, 1.8, line, { volley: v }); say(g, line, 0.85); return; }
    const line = !list.length ? (g.stones ? 'You found them all, but watch out for the wrong ones!' : 'Perfect! You found them all!') : `These boards got away: ${list.join(', ')}.`; show(!list.length && !g.stones, list.length ? 3 : 1.8, line, { volley: v, vi: list.map((w) => `${w}: ${MEANING(w)}`).reduce((a, x) => (!a ? x : a.length + x.length > 57 ? a : `${a} · ${x}`), '') }); say(g, line, 0.85);
  };
  // ---------------------------------------------------------------- hands
  g.hear = () => again(g);
  g.info = () => (g.phase === 'start' && first && (P.waves || P.modes) ? (P.waves ? 'Đợt thử' : 'Động từ thử') : g.phase === 'free' || g.phase === 'start' ? 'Bắn thử' : g.phase === 'verb' || g.phase === 'fire' ? (g.step && g.step.trial ? 'Động từ thử' : `Rồng ${g.verbN}/5 · ${g.pts}đ`) : g.phase === 'volley' ? g.step.trial ? 'Đợt thử' : `Đợt ${Math.min(g.volleys.length + (g.step.done ? 0 : 1), NV)} · ${g.pts}đ` : g.step && g.step.trial ? 'Câu thử' : `${Math.min(g.n + (g.over || g.phase === 'grand' || (g.shown && !g.step.extra) ? 0 : 1), S.GAPS)}/${S.GAPS} · ✔ ${g.right} · ${g.pts}đ`);
  const swap = () => { if (g.phase === 'gap' && g.step.wheel && g.gold > 0 && !g.shown && !g.arrow) g.golden = !g.golden; };
  const turn = (d) => { g.keys = true; g.aim = null; g.angle = Math.max(-1.45, Math.min(1.45, g.angle + d)); }, fine = (up) => (Math.abs(g.angle) < 0.002 ? (up ? 0 : 1) : up ? -Math.sign(g.angle) : Math.sign(g.angle));
  g.key = (code) => {
    if (g.over || !g.step) return; if (g.call) { if (g.call.t > 0.6 && ['Space', 'Enter', 'NumpadEnter'].includes(code)) hush(); return; } if (g.phase === 'fire') { if (g.fireT > 1.2 && ['Space', 'Enter', 'NumpadEnter'].includes(code)) g.fireT = 99; return; } if (skip(g)) return;
    if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') { g.keys = true; g.aim = null; loose(); } else if (code === 'ArrowLeft' || code === 'KeyA') { turn(-0.02); wake(); } else if (code === 'ArrowRight' || code === 'KeyD') { turn(0.02); wake(); } else if (code === 'ArrowUp' || code === 'KeyW') { turn(fine(true) * 0.004); wake(); } else if (code === 'ArrowDown' || code === 'KeyS') { turn(fine(false) * 0.004); wake(); } else if (code === 'KeyG') swap();
  };
  g.down = (x, y) => { if (g.over || !g.step) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.phase === 'fire') { if (g.fireT > 1.2) g.fireT = 99; return; } if (g.call) { if (g.call.t <= 0.6) return; hush(); g.calm = 0; } if (skip(g)) return; if (g.P.gold && inBox(x, y, GOLD) && g.phase === 'gap' && g.step.wheel) { swap(); return; } if (canShoot() && Math.hypot(x - BOW.x, y - BOW.y) < 110) { g.keys = false; g.aim = { x, y }; wake(); } };
  g.drag = (x, y) => { if (!g.aim) return; const dx = x - BOW.x, dy = Math.max(-20, y - BOW.y), d = Math.hypot(dx, dy), m = Math.min(d, 110) / (d || 1); g.aim = { x: BOW.x + dx * m, y: BOW.y + dy * m }; };
  g.up = () => { if (!g.aim) return; const d = dir(); if (d.pull >= 14) loose(); g.aim = null; };
  // ---------------------------------------------------------------- the clock
  g.update = (dt, held = null) => {
    g.t += dt; rest(g, dt); g.pop = g.pop.filter((p) => (p.t -= dt) > 0); if (g.note && (g.note.t -= dt) <= 0) g.note = null; if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    if (held && held.size && !g.shown) { const L = held.has('ArrowLeft') || held.has('KeyA'), R = held.has('ArrowRight') || held.has('KeyD'), U = held.has('ArrowUp') || held.has('KeyW'), D = held.has('ArrowDown') || held.has('KeyS'); if (L !== R) turn((L ? -0.75 : 0.75) * dt); else if (U !== D) { const s = fine(U) * 0.13 * dt; turn(U && Math.abs(s) > Math.abs(g.angle) ? -g.angle : s); } }
    fly(dt); flight(dt); if (g.shown) { const { part } = g.shown; if (wane(g, dt)) { if (part) { g.shown = null; verbOn(part); } else next(); } return; }
    if (g.call) { g.call.t += dt; if (g.call && g.call.t > g.call.len) hush(); return; } if (g.phase === 'fire') { g.fireT += dt; if (g.fireT > 4.6) finish(); return; }
    if (!g.awake) { g.quiet -= dt; if (g.quiet <= 0) wake(); return; } g.left -= dt; if (g.arrow) return;
    if (g.phase === 'free') { if (g.shots <= 0) g.idle += dt; if (g.idle > 1.3 || g.left <= 0) next(); }
    else if (g.phase === 'verb') { if (g.left <= 0) { if (g.step.trial) next(); else loseVerb(); } }
    else if (g.phase === 'volley') { if (turnDue()) turnRound(); else if (g.step.waves && g.turns < g.step.waves.length - 1 && g.left > 0) return; else if (g.left <= 0 || g.step.flip && g.tally >= g.step.n || !g.boards.some((b) => b.state === 'fly') || !g.boards.some((b) => b.ok && b.state === 'fly')) endVolley(); }
    else if (g.phase === 'gap') { if (g.shots <= 0 || g.left <= 0) answer(null); }
    else if (g.phase === 'grand' && (g.shots <= 0 || g.left <= 0)) show(false, 1.2, g.right ? 'So close! Your friends light the rockets for you.' : 'So close! Come and try again.');
  };
  /** Level 4: the wheel runs, slows down, stands still for a moment and turns the other way. */
  const wheelTurns = (dt) => { g.wt += dt; const c = g.wt % 6.2, k = c < 4.2 ? 1 : c < 4.7 ? (4.7 - c) * 2 : c < 5.8 ? 0 : (c - 5.8) * 2.5; if (c < dt && g.wt > 1) g.way = -g.way; const w = c >= 5.8 ? -g.way : g.way; g.spin = w * 0.36 * slow * k; g.slows = c > 3.4 && c < 5.8; };
  /** Boards, targets and the squirrel. */
  const fly = (dt) => {
    for (const tg of g.targets) { tg.x += tg.vx * dt; tg.yy = tg.y + Math.sin(g.t * 3 + tg.ph) * 6; } if (g.phase === 'free') { g.targets = g.targets.filter((tg) => tg.x > -60 && tg.x < 620); while (g.targets.length < 5) target(); }
    for (const f of g.falling) { f.vy += FALL * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.spin * dt; } g.falling = g.falling.filter((f) => f.y < 640);
    const go = g.awake && !g.shown && !g.call; if (go && g.phase === 'gap' && g.step.wheel) { if (P.stops) wheelTurns(dt); g.turn += g.spin * dt; } if (go && g.phase === 'verb') sway(dt);
    for (const b of g.boards) { b.k += dt; if (b.clang) b.clang = Math.max(0, b.clang - dt); if (b.state !== 'fly' || !go || b.wheel || b.gold) continue; b.x += b.vx * dt; if (g.phase === 'volley') { if (b.vx > 0 ? b.x > 575 + b.w / 2 : b.x < -15 - b.w / 2) { b.state = 'away'; if (b.ok && b.wave <= g.turns) b.lost = true; } } else { const lo = b.w / 2 + 10, hi = 550 - b.w / 2; if (b.x < lo) { b.x = 2 * lo - b.x; b.vx = Math.abs(b.vx); } else if (b.x > hi) { b.x = 2 * hi - b.x; b.vx = -Math.abs(b.vx); } } } seat();
    if (g.sq) { const s = g.sq; s.t += dt; s.k = (s.k || 0) + dt; if (s.state === 'fly') { const to = s.home + Math.sin(s.t * 0.7) * 34; s.x += (to - s.x) * Math.min(1, dt * 0.9); s.y = 352 + Math.sin(s.t * 1.7) * 6; } else if (s.state === 'gone') { s.y -= 90 * dt; if (s.y < -80) g.sq = null; } }
    if (g.phase === 'grand') { g.big.k = (g.big.k || 0) + dt; if (g.big.state === 'fly') { if (go) g.big.t += dt; g.big.x = 280 + Math.sin(g.big.t * 0.8) * 160; g.big.y = 214 - Math.cos(g.big.t * 1.6) * 14; } }
    if (g.bounce && (g.bounce.t += dt) > 1.2) g.bounce = null;
  };
  const flight = (dt) => {
    const a = g.arrow; if (!a) return; const nx = a.x + a.vx * dt, ny = a.y + a.vy * dt, h = firstOn(a.x, a.y, nx, ny);
    if (h) { g.arrow = null; strike(h, a); } else { a.x = nx; a.y = ny; if (a.y < -40 || a.x < -40 || a.x > 600) { g.arrow = null; g.lost = (g.lost || 0) + 1; } }
  };
  g.done = () => (g.over && g.endT > 3.4 ? { id: 'sling', score: g.pts, right: g.right, asked: S.GAPS, study: 'grammar', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, gram: [...gram], text: `Archery: ${g.right} of ${S.GAPS} sentences right!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaPics[level - 1](c, t);
  return g;
}
/** The ground of the level map: the range without anybody shooting. */
export const MAP = { title: '🎯 Archery Range', look: hostOf('').look, faceOf: hostOf, music: 'sling', scene: mapScene };
