// (24/12, turn 154) Camels Can Read with levels (docs/KE_HOACH_BA_TRO_234.md, section 3). Level 1 is the board of ui/camels.js in the frame of the levels.
// Levels 2 and 3: read what the riders say (or how the camels are), put signs on the crossings, open the gate, watch them obey. Rules and English: core/deep/camels.js,
// pictures: camels_art.js, camels_art2.js. A visit: an easy try, then six towns with nine camels. Nothing runs on a clock.
// Level 4 (T.swap): the signs stand, the child changes one or two words of them; Watch shows the monkey's signs once. Level 5: letterGame, one letter for all the camels.
// ph: 'make' (the town is not ready yet), 'plan', 'event' (the storm / the news at the gate), 'walk', 'result', 'show' (one good way), 'over'.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { inBox, prizeNote, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { sfx } from '../../audio.js';
import { camelsGame } from '../camels.js';
import * as S from '../../core/deep/camels.js';
import * as A from './camels_art.js';
import * as B from './camels_art2.js';
import { IDEAS, finish, mapGround } from './camels_art2.js';

const { clamp } = K, SPEED = 92, ENTER = ['Enter', 'NumpadEnter'], TITLE = '🐪 Camels Can Read';
const MOVES = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const HELPS = ['', '', 'Đọc hết câu của khách: ghé đâu TRƯỚC, tránh cái gì, cuối cùng tới đâu. ', 'Xem lạc đà: ly nước là khát, cỏ là đói; có tấm chăn đỏ, có bình nước không? Biển chỉ dành cho con nào ĐÚNG như câu trên biển. ', 'Khỉ đã đổi một hoặc hai chữ trên biển. Lần theo đường của lạc đà, tìm chữ sai rồi đổi lại. ', 'Một lá thư cho mọi con: mỗi con đứng một chỗ, đọc từng dòng và làm theo. Con nào cũng phải tới nhà có bóng bay. '];
const KEYS4 = 'Phím 1–4 chọn biển (bấm nữa: chữ kế), ← → chọn chữ, ↑ ↓ đổi chữ, W xem thử một lần, Enter mở cổng, R nghe lại. Chuột: bấm chữ rồi bấm chữ mới. ', KEYS5 = 'Phím 1–6 thêm hoặc bỏ một dòng, Backspace bỏ dòng cuối, Enter gửi thư, R nghe lại. Chuột: bấm một dòng, hoặc kéo để đổi chỗ. ';
const KEYS = 'Phím 1–4 chọn biển, ← ↑ ↓ → chọn ngã tư, Space cắm/lấy lại, Enter mở cổng, R nghe lại. Chuột: bấm biển rồi bấm ngã tư. ';

/** Level 1: today's board. The card of the idea is drawn for a square board, so it is made a little smaller here. */
function first(rnd, grade, { helper, guest, row, level }) {
  const g = camelsGame(rnd, grade, guest, { end: (c) => { c.fillStyle = '#efca8e'; c.fillRect(0, 0, 560, 448); K.sky(c, 560, 448, '#7ac8ea', '#d4ecea', '#f6dca4'); finish(c, g, g.endT, 448); } }), { update, done, info } = g; let card = null, given = null;
  Object.assign(g, { look: A.HOST, hostName: A.HOST_NAME, levelRow: row, level, helper, ideaPic: IDEAS[0] }); const score = () => g.best.reduce((a, b) => a + b, 0);
  Object.defineProperty(g, 'card', { configurable: true, enumerable: true, get: () => card, set: (v) => { if (v) { const { draw, click } = v; v.draw = (c, t) => { c.fillStyle = `rgba(46,24,10,${0.42 * clamp((v.t ?? 1) / 0.2)})`; c.fillRect(0, 0, 56, 448); c.fillRect(504, 0, 56, 448); K.at(c, 56, 0, { s: 0.8 }, () => draw(c, t)); }; v.click = (x, y) => click((x - 56) / 0.8, y / 0.8); } card = v; } });
  g.update = (dt, held) => { update(dt, held); if (helper && g.town && g.town !== given && g.state === 'plan') { given = g.town; const [k, i] = Object.entries(g.town.answer)[0]; if (!Object.keys(g.at).length) { g.at[k] = i; g.sel = g.town.signs.findIndex((_, j) => j !== i); } } if (g.over && !g.result) { const goal = score() >= S.NEED; g.result = { goal, clean: score() === S.TOTAL && !g.missed.length, skill: goal && g.best[2] === 4 && !helper, helper }; g.pts = score() * 10; } };
  g.whyLine = () => { const T = g.town; if (!T || g.state === 'intro') return ''; if (g.state === 'result') return g.line; const all = [...T.camels.map((k) => k.q.text), ...T.signs.map((x) => x.text)]; return [all.find((x) => x === g.line), ...all]; };
  g.info = info; g.done = () => { if (!g.over) return null; const e = g.endT; if (e < 5) return null; const r = done(); return r ? { ...r, asked: S.TOTAL, ...g.result, pts: g.pts, study: 'reading', seen: [...new Set(g.past.types)].map((x) => 'o_' + x), miss: g.missed.map((x) => 'o_' + x) } : null; };
  return g;
}

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first: trial = false, guest = false } = {}) {
  P.want('b_camels'); P.want('b_camels2'); const row = S.ROWS[level - 1]; if (level === 1) return first(rnd, grade, { helper, guest, row, level }); if (level === 5) return letterGame(rnd, { grade, level, st, helper, trial, guest, row });
  const plan = S.townsOf(level), last = plan.length, past = new Set(), old = ((st && st.miss) || []).filter((x) => /^[wc]_/.test(x)), seen = new Set(), missed = new Set(); let maker = null, coming = null, still = null;
  const g = {
    title: TITLE, help: HELPS[level] + (level === 4 ? KEYS4 : KEYS) + prizeNote('camels', guest), music: 'desert', learn: 'reading', aspect: 1, big: true, tap: true, directTouch: true, look: A.HOST, hostName: A.HOST_NAME, ideaPic: IDEAS[level - 1], levelRow: row, level, helper,
    no: trial ? -1 : 0, ph: 'make', T: null, at: new Int8Array(9).fill(-1), sel: -1, cur: 7, own: null, who: 0, go: 1, best: plan.map(() => 0), first: 0, few: 0, fewest: false, runs: null, walkers: [], flags: [], note: null, news: null, asked: false, storm: 0, fresh: null, found: false, fast: false, t: 0, age: 0, pt: 0, calm: 0, tip: null, keys: false, press: null, eat: 0, mouse: null, line: '', fx: new K.Fx(), over: false, endT: 0, pts: 0, result: null, missed,
    word: null, open: false, watched: false, watching: null, order: [], trail: [], safe: -1, laugh: 0, bub: 0, byKey: false,
  };
  const score = () => g.best.reduce((a, b) => a + b, 0), used = (i) => g.at.includes(i), go = (ph) => { g.ph = ph; g.pt = 0; }, tell = (s) => { g.tip = { s, t: 2.6 }; };
  // ---- towns: the next one is made while this one is played
  const order = (no) => { if (no >= last) { maker = null; return; } maker = S.townMaker(level, no, grade, rnd, [...missed, ...old], past); }, work = (ms) => { if (!maker || coming) return; const t0 = performance.now(); do { if (maker.tick(1)) { coming = maker.now(); maker = null; } } while (maker && performance.now() - t0 < ms); };
  const start = (T) => {
    g.T = T; g.at = new Int8Array(9).fill(-1); g.own = null; g.go = 1; g.first = 0; g.runs = null; g.walkers = []; g.flags = T.camels.map(() => null); g.note = null; g.news = null; g.asked = false; g.fewest = false; g.found = false; g.who = 0; g.fresh = null; g.cur = 6 + T.camels[0].gate; still = K.layer(A.W, A.H, (c) => A.still(c, T));
    if (T.swap) { g.at = Int8Array.from(T.at); g.word = null; g.open = false; g.watched = false; g.watching = null; g.order = []; g.trail = []; g.laugh = 3.4; g.safe = helper && !T.trial ? T.signs.findIndex((_, i) => !T.took.some(([a]) => a === i)) : -1; if (!T.trial) seen.add('m_' + T.kind); }
    else if (helper && !T.trial) { const b = T.best[0], free = [...b.keys()].filter((x) => b[x] >= 0), x = free[free.length - 1]; g.at[x] = b[x]; g.own = [x, b[x]]; } g.sel = T.swap ? -1 : T.signs.findIndex((_, i) => !used(i)); if (!T.trial) for (const k of T.camels) if (k.q) seen.add(k.q.id); if (T.main) seen.add('c_' + T.main);
    go('plan'); g.calm = 0.3; if (T.swap && T.trial) say(g, 'A monkey has changed one word on this sign. Find it and put it right!'); else if (T.kind === 'way') hearCamel(0); else say(g, T.trial ? 'Look at the camels. Who is thirsty?' : `Camel 1 goes to the ${T.camels[0].house}.`);
  };
  const next = () => { g.no += 1; g.T = null; if (g.no >= last) { close(); return; } go('make'); };
  const close = () => { const s = score(), goal = s >= S.NEED; g.over = true; g.endT = 0; g.result = { goal, clean: s === S.TOTAL && !missed.size, skill: goal && g.few >= row.few && !helper, helper }; g.pts = s * 10 + g.few * 5; go('over'); sfx(goal ? 'fanfare' : 'pickup'); if (goal) { g.fx.confetti(90, 420, 14); g.fx.confetti(470, 420, 14); } say(g, goal ? 'Well done!' : 'Good try! Come back soon.'); };
  const hearCamel = (i) => { g.who = i; const k = g.T.camels[i]; say(g, g.T.kind === 'way' ? k.q.text : `Camel ${i + 1} goes to the ${k.house}.`); };
  // ---- the hands of the child
  const fixed = (x) => g.own && g.own[0] === x;
  const put = (i, x) => {
    if (i < 0) { tell('Choose a sign first!'); return; } if (g.T.kind === 'if' && g.T.marks[x]) { tell('No signs here, please!'); sfx('wrong'); return; } if (fixed(x) || (g.own && g.own[1] === i)) { tell('That sign is from me. It is right!'); return; }
    for (let y = 0; y < 9; y++) if (g.at[y] === i) g.at[y] = -1; const was = g.at[x]; g.at[x] = i; g.cur = x; sfx('pickup'); const [px, py] = A.spot(x); g.fx.puff(px, py + 8, 5, '#f0d8a4', 20); g.sel = was >= 0 ? was : g.T.signs.findIndex((_, j) => !used(j)); g.drop = { x, t: 0 };
  };
  const take = (x) => { if (fixed(x)) { tell('That sign is from me. It is right!'); return; } g.sel = g.at[x]; g.at[x] = -1; g.cur = x; sfx('tick'); };
  const touch = (x) => { if (g.at[x] >= 0 && (g.sel < 0 || used(g.sel))) take(x); else if (g.at[x] >= 0) take(x); else put(g.sel, x); };
  const choose = (i) => { if (g.own && g.own[1] === i) { tell('That sign is from me. It is right!'); return; } g.sel = i; say(g, g.T.signs[i].text); sfx('tick'); };
  // level 4: a word is chosen, then another word is put there. More words than the monkey has changed: the word changed first goes back
  const mine = () => S.changedFrom(g.T), state = () => (g.T.swap ? g.T.signs.map((s) => s.text).join() : g.at.join()), pickWord = (i, k) => { const s = g.T.signs[i]; g.word = [i, clamp(k, 0, s.v.length - 1)]; g.open = true; g.cur = g.at.indexOf(i); g.bub = g.byKey ? 2.4 : 0; g.byKey = false; say(g, s.text); sfx('tick'); };
  const setTo = (v) => {
    const [i, k] = g.word; if (g.T.signs[i].v[k] === v) return; if (g.safe === i) { tell(`Sign ${i + 1} is all right. The monkey did not touch it.`); sfx('wrong'); return; } let T = S.setWord(g.T, i, k, v); const id = i + '|' + k; g.order = g.order.filter((x) => x !== id); if (T.base[i][k] !== v) g.order.push(id); let back = null;
    while (S.changedFrom(T).length > T.words) { const [a, b] = g.order.shift().split('|').map(Number); T = S.setWord(T, a, b, T.base[a][b]); back = [a + 1, T.base[a][b]]; } g.T = T; say(g, T.signs[i].text); sfx('pickup'); const [px, py] = A.spot(g.at.indexOf(i)); g.fx.puff(px, py - 6, 6, '#c9ecb4', 22); if (back) tell(`Only ${T.words === 1 ? 'one word' : 'two words'}! Sign ${back[0]} says "${back[1]}" again.`);
  };
  const watch = () => { if (g.watched || g.pt < 1) return; g.watched = true; g.open = false; g.word = null; g.watching = g.T; g.T = { ...g.T, signs: g.T.signs.map((s, i) => S.wordSign(s.form, g.T.base[i], s.opts, s.fix)) }; say(g, "Watch! These are the monkey's signs."); march(g.at); };
  const watched = () => { g.trail = g.walkers.map(B.wayOf); g.flags = g.runs.map((r) => r.ok); g.T = g.watching; g.watching = null; g.walkers = []; g.runs = null; go('plan'); g.calm = 0.3; tell('Now change the wrong word!'); };
  const open = () => {
    if (g.pt < 1.2 && (g.go > 1 || g.asked)) return; if (g.go > 1 && state() === g.tried) { tell(g.T.swap ? 'Change another word first!' : 'Change your signs first!'); sfx('wrong'); return; } if (g.T.swap && !mine().length) { tell('Which word is wrong? Change it first!'); sfx('wrong'); return; } if (g.T.swap && mine().length < g.T.min) { tell('The monkey changed two words. Find the other one, too!'); sfx('wrong'); return; } g.open = false; g.word = null;
    if (!S.countOf(g.at)) { tell('Put a sign on a crossing first!'); sfx('wrong'); return; }
    if (g.own && S.countOf(g.at) === 1 && g.T.min > 1) { tell('That is only my sign. Put some more signs up!'); sfx('wrong'); return; }
    if (!g.asked && !g.T.trial && (g.T.closing || g.T.changes || g.T.tricks)) { g.asked = true; const ev = g.T.tricks ? S.trickFor(g.T, rnd) : g.T.closing ? S.stormFor(g.T, g.at, rnd, g.own) : S.newsFor(g.T, g.at, rnd, g.own); g.news = ev; go('event'); g.calm = 0.5; sfx('cutin'); say(g, ev.text); return; }
    march(g.at);
  };
  const heard = () => { const ev = g.news; if (ev.U) { g.T = ev.U; g.watched = false; g.laugh = 3; if (g.safe === ev.i) g.safe = g.T.signs.findIndex((_, i) => i !== ev.i && !g.T.took.some(([a]) => a === i)); g.order = mine().filter(([a, b]) => a !== ev.i || b !== ev.k).map((x) => x.join('|')); go('plan'); g.calm = 0.4; tell('Read the other signs again!'); return; } if (ev.e === undefined) g.fresh = { i: ev.i, t: 3 }; g.T = S.after(g.T, ev); go('plan'); g.calm = 0.4; tell('Change your signs, or open the gate.'); };
  // ---- the walk
  const march = (at) => {
    g.runs = S.runTown(g.T, at); g.tried = state(); g.note = null; g.fast = false; go(g.ph === 'result' && g.showing ? 'show' : 'walk'); sfx('swish'); const same = {}; g.walkers = g.runs.map((run, i) => {
      const k = g.T.camels[i], n = same[k.gate] = (same[k.gate] || 0) + 1, pts = [[...home(i), 0, null]]; for (const s of run.steps) pts.push([A.spot(s.x)[0], A.spot(s.x)[1] + 9, s.h, s]); const e = run.steps[run.steps.length - 1];
      if (run.end < 12) { if (run.end < 3) pts.push([A.TOWN.xs[run.end], A.TOWN.top + 13, e.out, 0]); pts.push([...A.doorSpot(run.end), run.end < 3 ? 1 : e.out, null]); } else if (run.end === S.SAND) { const [a, b, c, d] = A.street(g.T.sand), [px, py] = pts[pts.length - 1]; pts.push([px + ((a + c) / 2 - px) * 0.5, py + ((b + d) / 2 + 9 - py) * 0.5, e.out, null]); }
      return { i, run, pts, seg: 0, k: 0, x: pts[0][0], y: pts[0][1], dir: 0, step: 0, wait: (i ? 0.5 : 0.2) + (n - 1) * 1.1 + i * 0.35, say: null, st: k.st ? { ...k.st } : null, done: false, t: 0 };
    });
  };
  const home = (i) => { if (g.T.swap) return [B.waiting(g.T)[i], A.TOWN.foot + 50]; const k = g.T.camels[i], same = g.T.camels.map((o, j) => j).filter((j) => g.T.camels[j].gate === k.gate), n = same.indexOf(i) - (same.length - 1) / 2; return [A.TOWN.xs[k.gate] + n * 60, A.TOWN.foot + 50]; };
  const speech = (w, s, tone = 'paper') => { w.say = { s, t: 0, tone }; };
  const reach = (w, p) => {
    const s = p[3], T = g.T; if (s === 0) return; if (!s) { w.done = true; w.t = 0; if (w.run.ok) { sfx('correct'); g.fx.sparkle(w.x, w.y - 24, 9); } else sfx('wrong'); if (w.run.end === S.SAND) g.found = true; speech(w, w.run.ok ? 'Yes!' : w.run.end === S.SAND ? 'Sand!' : 'Oh no!', w.run.ok ? 'good' : 'bad'); return; }
    if (s.st) w.st = { ...s.st }; if (s.change) { speech(w, s.change === 'dry' ? 'Slurp! Not thirsty now!' : 'Yum! Not hungry now!', 'sky'); w.wait = 1.5; w.then = s; sfx('pickup'); g.fx.splash(w.x, w.y - 20, 6, s.change === 'dry' ? '#8fd2f2' : '#ecc552', 0.6); return; } sign(w, s);
  };
  const sign = (w, s) => {
    const T = g.T, q = T.camels[w.i].q; if (T.kind === 'way') { if (s.mark && (s.mark === q.z || s.mark === q.w)) { speech(w, s.mark === 'lion' ? 'Help! A lion!' : 'Help! A snake!', 'bad'); w.wait = 0.9; sfx('wrong'); } else if (s.mark && q.order && s.mark === q.y && !(w.got || []).includes(q.x)) { speech(w, 'Not yet!'); w.wait = 0.8; if (s.act || s.read >= 0) w.lit = s.from; return; } else if (s.mark && (s.mark === q.x || s.mark === q.y) && !(w.got || []).includes(s.mark)) { w.got = [...(w.got || []), s.mark]; speech(w, S.THINGS[s.mark].got, 'good'); w.wait = 0.8; sfx('coin'); if (s.act || s.read >= 0) w.lit = s.from; return; } }
    if (s.from >= 0 && (s.read >= 0 || s.act || s.count)) { w.lit = s.from; const turnTo = s.act && cap(s.act) + '!'; if (!w.say || w.say.tone !== 'bad' || w.say.t > 0.6) speech(w, T.kind === 'if' ? (s.fit ? turnTo : T.signs[s.read].cond ? (s.act ? `Not me. ${turnTo}` : 'Not me!') : turnTo) : turnTo || (s.count ? ['', 'One…', 'Two…'][s.count] : 'OK!')); w.wait = Math.max(w.wait, 0.75); sfx('tick'); }
  };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const walkOne = (w, dt) => {
    if (w.say) { w.say.t += dt; if (w.say.t > 1.5 && !w.done) w.say = null; } w.t += dt; if (w.done) return; if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) { w.lit = -1; if (w.then) { const s = w.then; w.then = null; sign(w, s); } } return; }
    const a = w.pts[w.seg], b = w.pts[w.seg + 1]; if (!b) { w.done = true; w.t = 0; speech(w, 'I feel dizzy!', 'bad'); sfx('wrong'); return; } w.dir = b[2]; const len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); w.k += dt * SPEED / len; w.step += dt * 11; const k = Math.min(1, w.k); w.x = a[0] + (b[0] - a[0]) * k; w.y = a[1] + (b[1] - a[1]) * k; if (w.k >= 1) { w.seg += 1; w.k = 0; reach(w, b); }
  };
  const judge = () => {
    if (g.watching) { watched(); return; } const T = g.T, n = T.camels.length, ok = g.runs.filter((r) => r.ok).length, all = ok === n; if (T.swap) g.trail = g.walkers.map(B.wayOf); g.flags = g.runs.map((r) => r.ok); if (g.showing) { go('result'); g.note = { text: T.swap ? S.cured(T) : `One good way: ${T.min} ${T.min === 1 ? 'sign' : 'signs'}.`, marks: [], ok: true, end: true }; say(g, g.note.text); return; }
    if (g.go === 1) g.first = ok; if (!T.trial) { const p = S.points(g.no, g.go, ok, n, g.first); if (p > g.best[g.no]) { g.fx.word(`+${p - g.best[g.no]}`, 484, 420, K.C.good, 26); g.best[g.no] = p; } if (!all) { g.runs.forEach((r, i) => { if (!r.ok) missed.add(T.swap ? 'm_' + T.kind : T.kind === 'way' ? T.camels[i].q.id : 'c_' + T.main); }); } }
    go('result'); if (!all) g.laugh = 3; const few = all && (T.swap ? !g.watched && g.go === 1 : S.countOf(g.at) <= T.min); if (all) { if (few && !T.trial) { g.few += 1; g.fewest = true; } g.note = { text: T.swap ? (T.trial ? 'Yes! You put the right word back. Now the real towns!' : S.cured(T)) : few && !T.trial ? 'All right, and with the fewest signs. Brilliant!' : g.go > 1 ? 'You put it right! All the camels are there.' : T.trial ? 'Yes! That is how the signs work. Now the real towns!' : 'All right! Every camel is at the right place.', marks: [], ok: true, end: true }; sfx('fanfare'); g.fx.confetti(280, 380, 12, 0.7); }
    else { const i = g.runs.findIndex((r) => !r.ok), w = S.why(T, i, g.runs[i]); g.who = i; g.note = { text: w.text, marks: w.marks, i, sign: w.sign, ok: false, end: !T.trial && g.go >= 2 }; } say(g, g.note.text);
  };
  const retry = () => { g.go += 1; g.word = null; g.walkers = []; g.runs = null; g.note = null; g.showing = false; go('plan'); g.calm = 0.4; g.sel = g.T.signs.findIndex((_, i) => !used(i)); };
  const show = () => { if (g.T.swap) { g.T = { ...g.T, signs: g.T.signs.map((x, i) => S.wordSign(x.form, g.T.plan[i], x.opts, x.fix)) }; g.trail = []; g.word = null; g.showing = true; g.flags = g.T.camels.map(() => null); march(g.at); go('show'); say(g, 'Watch! These are the right words.'); return; } const l = g.own ? g.T.best.filter((w) => w[g.own[0]] === g.own[1]) : g.T.best; g.at = Int8Array.from((l.length ? l : g.T.best)[0]); g.sel = -1; g.showing = true; g.flags = g.T.camels.map(() => null); march(g.at); go('show'); say(g, 'Watch! This is one good way.'); };
  const leave = () => { g.showing = false; next(); };
  const buttons = () => { if (g.ph !== 'result') return []; const n = g.note, end = g.no + 1 >= last ? 'Finish' : 'Next town'; if (n.ok) return [['next', A.ONE, end, 'Enter', 'green']]; if (n.end) return [['show', A.TWO[0], 'Show me', 'N', 'cream'], ['next', A.TWO[1], end, 'Enter', 'green']]; return g.T.trial ? [['retry', A.ONE, 'Try again', 'Enter', 'green']] : [['show', A.TWO[0], 'Show me', 'N', 'cream'], ['retry', A.TWO[1], 'Try again', 'Enter', 'green']]; };
  const act = (what) => { if (g.pt < (g.note.ok ? 0.7 : 1.2)) return; g.calm = 0.4; ({ next: leave, retry, show })[what](); };

  // ---- what the board asks for
  g.hear = () => again(g); g.score = score; g.buttons = buttons;
  // "Chưa hiểu" (ui/arcade.js): the sign she touched last, then the news and the other signs
  g.whyLine = () => { const T = g.T; if (g.ph === 'event') return g.news.text; if (g.ph === 'result') return g.note.text; const all = T ? [...(T.kind === 'way' ? T.camels.map((k) => k.q.text) : []), ...T.signs.map((s) => s.text)] : []; return [all.find((x) => x === g.line), ...all]; };
  g.info = () => `${g.no < 0 ? 'Chơi thử' : `${Math.min(g.no + 1, last)}/${last}`} · 🐪 ${score()}/9`;
  g.key = (code) => {
    const enter = ENTER.includes(code); if (g.over || g.calm > 0) return; if (code === 'KeyR') { again(g); return; }
    if (g.ph === 'event') { if (enter && g.pt > 1.2) heard(); return; } if (g.ph === 'walk' || g.ph === 'show') { if ((enter || code === 'Space') && g.pt > 0.5) g.fast = !g.fast; return; }
    if (g.ph === 'result') { const b = buttons().find((q) => (enter ? q[3] === 'Enter' : code === 'KeyN' && q[3] === 'N')); if (b) act(b[0]); return; } if (g.ph !== 'plan') return;
    if (code === 'KeyQ' || code === 'Tab') { hearCamel((g.who + 1) % g.T.camels.length); return; } const i = pickIndex(code, g.T.signs.length); if (g.T.swap) { wordKey(code, i, enter); return; } if (i >= 0) { g.keys = true; choose(i); return; }
    const d = MOVES[code]; if (d) { g.keys = true; const c = g.cur % 3, r = Math.floor(g.cur / 3); g.cur = clamp(c + d[0], 0, 2) + 3 * clamp(r + d[1], 0, 2); return; } if (code === 'Space') { g.keys = true; touch(g.cur); return; } if (enter) open();
  };
  const wordKey = (code, i, enter) => {
    g.byKey = true; g.bub = 2.4;
    if (enter) { open(); return; } if (i >= 0) { g.keys = true; pickWord(i, g.word && g.word[0] === i ? (g.word[1] + 1) % g.T.signs[i].v.length : 0); return; } if (code === 'KeyW') { watch(); return; } const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code]; if (!MOVES[code] && code !== 'Space') return;
    g.keys = true; if (!g.word) { pickWord(0, 0); return; } const [a, b] = g.word, s = g.T.signs[a]; if (d) { const n = b + d; if (n < 0) pickWord((a + g.T.signs.length - 1) % g.T.signs.length, 9); else if (n >= s.v.length) pickWord((a + 1) % g.T.signs.length, 0); else pickWord(a, n); return; } g.open = true; const o = s.opts[b], j = o.indexOf(s.v[b]); setTo(o[(j + (code === 'ArrowUp' ? o.length - 1 : 1)) % o.length]);
  };
  const wordTap = (x, y) => {
    g.byKey = false;
    if (g.word && g.open) { const { box, items } = B.choices(g.T, ...g.word); if (inBox(x, y, box)) { const o = items.find((q) => inBox(x, y, { x: q.x - 2, y: q.y - 3, w: q.w + 4, h: q.h + 6 })); if (o) { setTo(o.v); g.open = false; } return; } } if (inBox(x, y, A.GATE)) { open(); return; } if (inBox(x, y, B.WATCH)) { watch(); return; }
    let i = A.slots(g.T).findIndex((b) => inBox(x, y, b)); if (i >= 0) { pickWord(i, B.wordAt(g.T.signs[i], A.slots(g.T)[i], x, y)); return; } const k = crossing(x, y); i = k >= 0 ? g.at[k] : -1; if (i >= 0) pickWord(i, 0); else { g.open = false; g.word = null; }
  };
  const crossing = (x, y) => { let best = -1, far = 36; for (let k = 0; k < 9; k++) { const [a, b] = A.spot(k), d = Math.hypot((x - a) * 0.72, y - b + 6); if (d < far) { far = d; best = k; } } return best; };
  g.down = (x, y) => { g.keys = false; g.press = { x, y, drag: false, sign: -1, from: -1 }; g.mouse = [x, y]; if (g.ph !== 'plan' || g.calm > 0 || (g.T && g.T.swap)) return; const i = A.slots(g.T).findIndex((b) => inBox(x, y, b)); if (i >= 0) { g.press.sign = i; return; } const k = crossing(x, y); if (k >= 0 && g.at[k] >= 0) { g.press.sign = g.at[k]; g.press.from = k; } };
  g.drag = (x, y) => { g.mouse = [x, y]; const p = g.press; if (p && !p.drag && Math.hypot(x - p.x, y - p.y) > 9) p.drag = true; };
  g.up = (x, y) => { const p = g.press; g.press = null; if (!p) return; g.eat = 0.5; if (p.drag && p.sign >= 0 && g.ph === 'plan') { const k = crossing(x, y); if (k >= 0) put(p.sign, k); else if (p.from >= 0) take(p.from); return; } tap(p.x, p.y); };
  g.click = (x, y) => { if (g.eat > 0) { g.eat = 0; return; } tap(x, y); };
  const tap = (x, y) => {
    if (g.over || g.calm > 0) return; if (g.ph === 'event') { if (g.pt > 1.2 && inBox(x, y, A.ONE)) heard(); else again(g); return; } if (g.ph === 'walk' || g.ph === 'show') { if (g.pt > 0.5) g.fast = !g.fast; return; } if (!g.T) return;
    const c = A.cards(g.T).findIndex((b) => inBox(x, y, b)); if (c >= 0) { hearCamel(c); return; } if (y < 98 && g.news) { say(g, g.news.text); return; } if (g.ph === 'result') { const b = buttons().find((q) => inBox(x, y, q[1])); if (b) act(b[0]); return; } if (g.ph !== 'plan') return; if (g.T.swap) { wordTap(x, y); return; }
    const i = A.slots(g.T).findIndex((b) => inBox(x, y, b)); if (i >= 0) { choose(i); return; } if (inBox(x, y, A.GATE)) { open(); return; } const k = crossing(x, y); if (k >= 0) touch(k);
  };
  g.update = (dt) => {
    g.t += dt; g.age += dt; rest(g, dt); g.fx.update(dt); if (g.laugh > 0) g.laugh -= dt; if (g.bub > 0) { g.bub -= dt; if (g.bub <= 0) g.open = false; } if (g.eat > 0) g.eat -= dt; if (g.over) { g.endT += dt; return; } g.pt += dt; if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.fresh) { g.fresh.t -= dt; if (g.fresh.t <= 0) g.fresh = null; } if (g.drop) { g.drop.t += dt; if (g.drop.t > 0.4) g.drop = null; }
    const want = g.ph === 'event' && g.news.e !== undefined ? 1 : 0; g.storm += clamp(want - g.storm, -dt * 1.6, dt * 1.6);
    if (g.ph === 'make') { if (g.no < 0) { start(S.trial(level, grade)); order(0); return; } if (!coming && !maker) order(g.no); work(12); if (coming) { const T = coming; coming = null; start(T); order(g.no + 1); } return; } work(3);
    if (g.ph === 'walk' || g.ph === 'show') { for (let left = Math.min(dt, 0.5) * (g.fast ? 2.6 : 1); left > 1e-6; left -= 1 / 60) for (const w of g.walkers) walkOne(w, Math.min(1 / 60, left)); if (g.walkers.every((w) => w.done && w.t > 0.9)) judge(); }
  };
  g.done = () => (g.over && g.endT > 5 ? { id: 'camels', score: score(), right: score(), asked: S.TOTAL, study: 'reading', ...g.result, pts: g.pts, seen: [...seen], miss: [...missed], text: `Camels Can Read: ${score()} of ${S.TOTAL} camels!` } : null);

  // ---------------------------------------------------------------- drawing
  const flagOf = (i) => (g.ph === 'result' || (g.ph === 'plan' && (g.go > 1 || (g.T.swap && g.watched))) ? g.flags[i] : null);
  g.draw = (c, w, h, t) => {
    const T = g.T; if (!T) { A.ground(c); K.card(c, 120, 236, 320, 76, {}); K.stampPortrait(c, A.HOST, 162, 274, 25, { t }); K.label(c, 'The next town…', 292, 275, 22); return; } if (g.over) return; if (!still) still = K.layer(A.W, A.H, (d) => A.still(d, T)); still.draw(c);
    if (g.ph === 'plan') for (let x = 0; x < 9; x++) if (g.at[x] < 0 && g.sel >= 0 && !(T.kind === 'if' && T.marks[x])) { const [a, b] = A.spot(x); K.oval(c, a, b, 21, 14.5, 'rgba(255,214,90,.34)', 'rgba(200,120,30,.75)', 1.8); }
    A.things(c, T, g.age); A.names(c, T); if (T.swap && g.ph === 'plan') g.trail.forEach((p, i) => B.trail(c, i, p)); const lit = new Set(g.walkers.map((o) => (o.lit === undefined ? -1 : o.lit)).filter((x) => x >= 0)); if (g.note && g.note.sign >= 0) lit.add(g.note.sign);
    if (T.sand >= 0 && (g.found || g.ph === 'show')) A.closed(c, T.sand);
    for (let x = 0; x < 9; x++) if (g.at[x] >= 0) { const [a, b] = A.postSpot(x, T); A.post(c, g.at[x] + 1, a, b - (g.drop && g.drop.x === x ? Math.max(0, 0.25 - g.drop.t) * 60 : 0), { lit: lit.has(g.at[x]) || (!!g.word && g.word[0] === g.at[x]), own: !!fixed(x) || (T.swap && g.safe === g.at[x]), t: g.age }); }
    if (T.swap) B.monkey(c, 27, 427, 0.95, g.age, { laugh: g.laugh > 0 || g.ph === 'event' }); if (g.ph === 'plan' && g.keys && !T.swap) { const [a, b] = A.spot(g.cur); K.oval(c, a, b, 29, 21, null, '#d8402e', 3.4); if (g.sel >= 0 && g.at[g.cur] < 0) { const [p, q] = A.postSpot(g.cur, T); A.post(c, g.sel + 1, p, q - 3 + Math.sin(g.age * 5) * 2, { a: 0.62 }); } }
    drawCamels(c, g.age); if (g.storm > 0) A.storm(c, g.storm, g.age); g.fx.draw(c);
    A.cards(T).forEach((b, i) => { const on = g.ph === 'plan' && g.who === i, k = T.camels[i], live = g.walkers[i] && g.ph !== 'plan' ? g.walkers[i].st : k.st; if (T.kind === 'way') A.riderCard(c, b, i, k.q, { on, t: g.age, flag: flagOf(i), marks: g.note && g.note.i === i ? g.note.marks : [] }); else A.camelCard(c, b, i, k, live, { on, t: g.age, flag: flagOf(i), fresh: g.fresh && g.fresh.i === i ? g.fresh.t : 0 }); });
    if (T.camels.length === 1 && g.ph !== 'event') { if (g.news && T.swap) B.monkeyCard(c, g.news.text, g.age); else if (g.news) A.sideCard(c, g.news.text, g.age); else if (A.half(T)) A.sideCard(c, T.trial && T.swap ? 'A monkey has changed one word on this sign. Find it and put it right!' : T.trial ? 'Your first town! Choose the sign and put it on a crossing.' : T.kind === 'if' ? (T.marks.some(Boolean) ? `Only one camel, but look at the ${T.marks.find(Boolean)}!` : 'Only one camel. Which signs must it obey?') : 'Only one camel. Is it as easy as it looks?', g.age); }
    bottom(c, g.age);
  };
  const drawCamels = (c, t) => {
    const T = g.T, list = g.walkers.length ? [...g.walkers].sort((a, b) => a.y - b.y) : T.camels.map((k, i) => { const [x, y] = home(i); return { i, x, y, dir: 0, step: null, st: k.st, idle: true }; });
    for (const w of list) { const s = 0.86, o = { dir: w.dir, step: w.done || w.wait > 0 || w.idle ? null : w.step, glasses: w.lit >= 0 ? 1 : 0.25, nod: w.lit >= 0 ? Math.max(0, Math.sin(w.wait * 9)) : 0, tags: w.idle && g.no <= 0 && w.i === g.who, blink: (t + w.i) % 3.1 < 0.12 }, x = w.done && !w.run.ok ? w.x + K.shake(w.t / 0.6, 4) : w.x; if (T.kind === 'way') A.riderCamel(c, w.i, x, w.y, s, t, o); else A.plainCamel(c, w.i, x, w.y, s, t, w.st, o); if (!(w.idle && g.no <= 0 && w.i === g.who)) A.tag(c, w.i, x + (w.dir === 3 ? 15 : -15), w.y - 6, 8.5); else A.tag(c, w.i, x - 17, w.y - 34, 8.5); if (w.done && !w.idle && g.ph === 'result') (w.run.ok ? K.tick : K.cross)(c, x, w.y - 58, 9); }
    for (const w of g.walkers) if (w.say && g.ph !== 'result') A.bubble(c, w.say.s, w.x, w.y - 50, w.say.tone); if (T.swap && g.laugh > 0 && g.ph === 'plan' && !g.open && !T.camels.some((k) => k.gate === 0)) B.chatter(c, g.news ? 'One more!' : T.words === 1 ? 'One word!' : 'Two words!');
  };
  const bottom = (c, t) => {
    const T = g.T; if (g.ph === 'event') { panel(c, g.news.text, t, 'talk', []); K.button(c, A.ONE, 'I see!', { key: 'Enter', tone: 'green', px: 20, state: g.pt > 1.2 ? 'normal' : 'off' }); return; }
    if (g.ph === 'result') { panel(c, g.note.text, t, g.note.ok ? 'happy' : 'think', []); for (const [, b, s, key, tone] of buttons()) K.button(c, b, s, { key, tone, px: 18 }); if (g.fewest) { for (let i = 0; i < 1; i++) K.star(c, 36, 432, 15 * K.pop(clamp(g.pt / 0.4)), K.C.yellow); } return; }
    c.fillStyle = 'rgba(122,74,32,.92)'; c.fillRect(0, 431, 560, 129); c.fillStyle = '#a8743c'; c.fillRect(0, 431, 560, 3); const lit = new Set(g.walkers.map((o) => o.lit)); if (T.swap) { swapTray(c, t, lit); return; } A.slots(T).forEach((b, i) => A.sign(c, b, i + 1, T.signs[i].text, { sel: g.ph === 'plan' && g.sel === i, used: used(i), own: !!g.own && g.own[1] === i, lit: lit.has(i), t }));
    if (g.ph === 'plan') K.button(c, A.GATE, 'Open the gate', { key: 'Enter', tone: 'green', px: 18 }); else K.button(c, A.GATE, g.fast ? 'Slower' : 'Faster', { key: 'Space', tone: 'sun', px: 18 }); if (!T.trial) A.starHint(c, T.min, S.countOf(g.at), t); else if (g.ph === 'plan') K.label(c, S.countOf(g.at) ? 'Now open the gate!' : 'Press a crossing, or use ← ↑ ↓ → and Space.', 206, 527, 17, '#ffeccb', { max: 392 }); if (g.tip) { K.card(c, 110, 99, 340, 32, { tone: 'sun', r: 10 }); K.label(c, g.tip.s, 280, 115, 17, K.TEXT, { max: 326 }); }
  };
  const swapTray = (c, t, lit) => {
    const T = g.T, plan = g.ph === 'plan', ch = mine(); A.slots(T).forEach((b, i) => B.wordBoard(c, b, i + 1, T.signs[i], { word: plan && g.word && g.word[0] === i ? g.word[1] : -1, sel: plan && !!g.word && g.word[0] === i, changed: g.watching ? [] : ch.filter(([a]) => a === i).map((x) => x[1]), lit: lit.has(i), safe: g.safe === i, t }));
    if (plan) { K.button(c, A.GATE, 'Open the gate', { key: 'Enter', tone: 'green', px: 18 }); K.button(c, B.WATCH, g.watched ? 'Watched' : 'Watch first', { key: g.watched ? '' : 'W', tone: 'cream', px: 16, state: g.watched ? 'off' : 'normal' }); } else K.button(c, A.GATE, g.fast ? 'Slower' : 'Faster', { key: 'Space', tone: 'sun', px: 18 });
    if (T.trial && plan) K.label(c, ch.length ? 'Now open the gate!' : g.word ? 'Now press the right word.' : 'Press the wrong word (or use ← → ↑ ↓).', 206, 527, 17, '#ffeccb', { max: 392 }); B.finder(c, T, g.watching ? 0 : ch.length, t); if (plan && g.word && g.open) B.choiceBubble(c, T, g.word[0], g.word[1]);
    if (g.tip) { const w = Math.min(500, B.wide(g.tip.s, 17) + 30); K.card(c, 280 - w / 2, 99, w, 32, { tone: 'sun', r: 10 }); K.label(c, g.tip.s, 280, 115, 17, K.TEXT, { max: w - 14 }); }
  };
  const panel = (c, s, t, mood) => { K.card(c, A.NOTE.x, A.NOTE.y, A.NOTE.w, A.NOTE.h, { tone: g.note && !g.note.ok ? 'bad' : 'paper', r: 16 }); if (g.ph === 'event' && g.T.swap) B.monkey(c, 46, 530, 1.35, t, { laugh: true }); else K.stampPortrait(c, A.HOST, 46, 495, 29, { mood, t }); K.para(c, s, 86, 440, 456, 56, { max: 20, min: 16, align: 'left' }); };
  const draw = g.draw; g.draw = (c, w, h, t) => { if (g.over) { A.ground(c); finish(c, g, g.endT); g.fx.draw(c); return; } draw(c, w, h, t); };
  return g;
}

// ---------------------------------------------------------------- level 5
/** One letter for all: choose lines, send the letter, and all the camels obey it line after line. ph as above; 'walk': line g.at is being read. */
function letterGame(rnd, { grade, level, st, helper, trial, guest, row: goals }) {
  const plan = S.townsOf(level), last = plan.length, past = new Set(), old = ((st && st.miss) || []).filter((x) => /^l_/.test(x)).map((x) => x.slice(2)), seen = new Set(), missed = new Set(); let maker = null, coming = null, still = null;
  const g = {
    title: TITLE, help: HELPS[level] + KEYS5 + prizeNote('camels', guest), music: 'desert', learn: 'reading', aspect: 1, big: true, tap: true, directTouch: true, look: A.HOST, hostName: A.HOST_NAME, ideaPic: IDEAS[level - 1], levelRow: goals, level, helper,
    no: trial ? -1 : 0, ph: 'make', T: null, letter: [], own: -1, go: 1, best: plan.map(() => 0), few: 0, fewest: false, runs: null, walkers: [], at: -1, lt: 0, flags: [], trail: [], note: null, news: null, asked: false, fast: false, t: 0, age: 0, pt: 0, calm: 0, tip: null, press: null, eat: 0, mouse: null, line: '', fx: new K.Fx(), over: false, endT: 0, pts: 0, result: null, missed, stamp: 0,
  };
  const score = () => g.best.reduce((a, b) => a + b, 0), go = (ph) => { g.ph = ph; g.pt = 0; }, tell = (s) => { g.tip = { s, t: 2.6 }; };
  const order = (no) => { maker = no >= last ? null : S.townMaker(level, no, grade, rnd, [...missed, ...old].map((x) => x.replace(/^l_/, '')), past); }, work = (ms) => { if (!maker || coming) return; const t0 = performance.now(); do { if (maker.tick(1)) { coming = maker.now(); maker = null; } } while (maker && performance.now() - t0 < ms); };
  const start = (T) => {
    Object.assign(g, { T, letter: [], own: -1, go: 1, runs: null, walkers: [], at: -1, flags: T.camels.map(() => null), trail: [], note: null, news: null, asked: false, fewest: false, stamp: 0, before: null }); still = K.layer(A.W, A.H, (c) => A.still(c, T)); if (helper && !T.trial) { g.own = T.best[0][0]; g.letter = [g.own]; } if (!T.trial) seen.add('l_' + T.main);
    go('plan'); g.calm = 0.3; say(g, T.trial ? `Write a letter! Both camels must come to the ${T.house}.` : `The party is at the ${T.house}. Write one letter for all the camels!`);
  };
  const next = () => { g.no += 1; g.T = null; if (g.no >= last) close(); else go('make'); };
  const close = () => { const s = score(), goal = s >= S.NEED; g.over = true; g.endT = 0; g.result = { goal, clean: s === S.TOTAL && !missed.size, skill: goal && g.few >= goals.few && !helper, helper }; g.pts = s * 10 + g.few * 5; go('over'); sfx(goal ? 'fanfare' : 'pickup'); if (goal) { g.fx.confetti(90, 420, 14); g.fx.confetti(470, 420, 14); } say(g, goal ? 'Well done!' : 'Good try! Come back soon.'); };
  // ---- the hands of the child
  const out = (n) => { if (n === g.own) { tell('That line is from me. It is right!'); return; } g.letter = g.letter.filter((x) => x !== n); sfx('tick'); }, into = (n, place = 9) => {
    if (n === g.own) { tell('That line is from me. It is right!'); return; } const l = g.letter.filter((x) => x !== n); if (l.length >= S.MAXLINES) { tell('The paper is full. Take a line out first!'); sfx('wrong'); return; } const low = g.own >= 0 ? 1 : 0; l.splice(clamp(place, low, l.length), 0, n); g.letter = l; say(g, g.T.lines[n].text); sfx('pickup');
  }, toggle = (n) => { if (g.letter.includes(n)) out(n); else into(n); };
  const send = () => { const same = g.before === g.letter.join();
    if (g.pt < 1.2 && (g.go > 1 || g.asked)) return; if (!g.letter.length) { tell('Put some lines in the letter first!'); sfx('wrong'); return; } if (g.own >= 0 && g.letter.length === 1) { tell('That is only my line. Add some more lines!'); sfx('wrong'); return; } if (g.go > 1 && g.letter.join() === g.tried) { tell('Change your letter first!'); sfx('wrong'); return; } if (same) { g.before = null; g.pt = 0; tell('The same letter for all three? Then send it again.'); return; }
    if (g.T.guests && !g.asked) { g.asked = true; g.news = S.guestFor(g.T, rnd); go('event'); g.calm = 0.5; sfx('cutin'); say(g, g.news.text); return; } march();
  };
  const heard = () => { g.T = g.news.U; g.flags = g.T.camels.map(() => null); if (g.own >= 0 && !g.T.best.some((l) => l[0] === g.own)) { g.own = g.T.best[0][0]; g.letter = [g.own, ...g.letter.filter((x) => x !== g.own)].slice(0, S.MAXLINES); } g.before = g.letter.join(); go('plan'); g.calm = 0.4; tell('Read your letter again, now for all three!'); };
  // ---- the letter is read: every camel obeys line 1, then every camel obeys line 2 …
  const march = () => { g.runs = g.T.camels.map((_, i) => S.readLetter(g.T, i, g.letter)); g.tried = g.letter.join(); g.note = null; g.fast = false; g.stamp = 0.01; g.trail = []; go(g.showing ? 'show' : 'walk'); sfx('swish'); g.walkers = g.runs.map((run, i) => { const p = B.standing(g.T.camels[i].from); return { i, run, x: p.x, y: p.y, dir: p.dir, pts: [[p.x, p.y]], leg: null, k: 0, step: 0, say: null, done: false, read: false, off: 0, up: 0 }; }); g.at = 0; g.lt = -0.7; g.told = false; };
  const speech = (w, s, tone = 'paper') => { w.say = { s, t: 0, tone }; }, doing = (w) => w.run.steps.find((s) => s.line === g.at) || null;
  const beginLine = () => { say(g, g.T.lines[g.letter[g.at]].text); sfx('tick'); for (const w of g.walkers) { const s = doing(w); w.read = !!s && !w.done; w.leg = null; if (!w.read) continue; w.say = null; const path = s.path.map((x) => { const [a, b] = A.spot(x); return [a, b + 9]; }); if (s.in >= 0) { if (s.in < 3) path.push([A.TOWN.xs[s.in], A.TOWN.top + 13]); if (s.in < 12) { const [a, b] = A.doorSpot(s.in), k = g.walkers.filter((q) => q !== w && q.home === s.in).length; w.home = s.in; path.push([a + (s.in < 3 ? 3 - k * 3 : s.in < 6 ? -k * 22 : k * 22), b + k * (s.in < 3 ? 17 : 5)]); } } w.leg = path; w.k = 0; w.wait = 0.7; } };
  const endLeg = (w, s) => {
    w.leg = null; if (s.lost) { speech(w, g.T.lines[s.card].kind === 'step' ? 'No crossing here!' : `Where is the ${g.T.lines[s.card].mark}?`.replace('is the flowers', 'are the flowers'), 'bad'); w.done = true; sfx('wrong'); return; } if (s.in >= 0) { w.done = true; if (s.in < 3) w.dir = 1; const ok = w.run.ok; if (!ok || !g.walkers.some((q) => q !== w && q.done && q.run.ok && q.say)) speech(w, ok ? 'Party!' : 'No party here!', ok ? 'good' : 'bad'); sfx(ok ? 'correct' : 'wrong'); if (ok) g.fx.sparkle(w.x, w.y - 24, 9); return; }
    if (s.skip) speech(w, 'Not me!', 'sky'); else if (s.h !== s.h0) { w.dir = s.h; speech(w, ['', 'Right!', 'Back!', 'Left!'][(s.h - s.h0 + 4) % 4]); } else speech(w, 'OK!'); w.wait = 0.7;
  };
  const inside = (q) => q.done && q.run.end >= 0, beside = (dt) => { for (const w of g.walkers) { const same = g.walkers.filter((q) => !inside(q) && !inside(w) && Math.hypot(q.x - w.x, q.y - w.y) < 12), k = same.indexOf(w); w.off += ((k < 0 ? 0 : (k - (same.length - 1) / 2) * 24) - w.off) * Math.min(1, dt * 9); w.up = Math.max(0, same.filter((q) => q.say).indexOf(w)) * 27; } };
  const walkAll = (dt) => {
    beside(dt); g.lt += dt; if (g.lt < 0) return; if (!g.told) { g.told = true; beginLine(); } let busy = false;
    for (const w of g.walkers) { if (w.say) { w.say.t += dt; if (w.say.t > 1.3 && !w.done) w.say = null; } if (!w.read) continue; if (w.wait > 0) { w.wait -= dt; if (w.wait > 0 || !w.leg) { busy ||= w.wait > 0; continue; } } if (!w.leg) continue; busy = true; const s = doing(w), to = w.leg[0]; if (!to) { endLeg(w, s); continue; } const dx = to[0] - w.x, dy = to[1] - w.y, d = Math.hypot(dx, dy), n = SPEED * 1.15 * dt; w.step += dt * 11; if (d > 2) w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; if (d <= n) { w.x = to[0]; w.y = to[1]; w.pts.push(to); w.leg.shift(); } else { w.x += dx / d * n; w.y += dy / d * n; } }
    if (busy) return; if (g.at + 1 < g.letter.length && g.walkers.some((w) => !w.done)) { g.at += 1; g.lt = -0.25; g.told = false; return; } if (!g.ended) { g.ended = 1.1; for (const w of g.walkers) if (!w.done) { speech(w, 'And now?', 'bad'); w.done = true; sfx('wrong'); } } g.ended -= dt; if (g.ended <= 0) { g.ended = 0; judge(); }
  };
  const judge = () => {
    const T = g.T, n = T.camels.length, ok = g.runs.filter((r) => r.ok).length, all = ok === n; g.at = -1; g.flags = g.runs.map((r) => r.ok); g.trail = g.walkers.map(B.wayOf); go('result'); if (g.showing) { g.note = { text: `One good letter: ${T.min} lines.`, ok: true }; say(g, g.note.text); return; }
    if (!T.trial) { const p = S.letterPoints(T, g.go, ok); if (p > g.best[g.no]) { g.fx.word(`+${p - g.best[g.no]}`, 484, 380, K.C.good, 26); g.best[g.no] = p; } if (!all) missed.add('l_' + T.main); }
    if (all) { const few = g.letter.length <= T.min && !T.trial; if (few) { g.few += 1; g.fewest = true; } g.note = { text: T.trial ? 'Yes! One letter, and both camels are at the party. Now the real letters!' : few ? 'Everybody is here, and no letter could be shorter. Brilliant!' : g.go > 1 ? 'Now it works for everybody. Welcome to the party!' : 'Everybody is here. Welcome to the party!', ok: true }; sfx('fanfare'); g.fx.confetti(280, 380, 12, 0.7); }
    else { const i = g.runs.findIndex((r) => !r.ok), w = S.whyLetter(T, i, g.runs[i], g.letter.length); g.note = { text: w.text, i, line: w.line, ok: false, end: !T.trial && g.go >= 2 }; } say(g, g.note.text);
  };
  const retry = () => { g.go += 1; g.walkers = []; g.runs = null; g.note = null; g.stamp = 0; go('plan'); g.calm = 0.4; }, show = () => { const l = g.own >= 0 ? g.T.best.filter((x) => x[0] === g.own) : g.T.best; g.letter = [...(l.length ? l : g.T.best)[0]]; g.showing = true; g.flags = g.T.camels.map(() => null); march(); }, leave = () => { g.showing = false; next(); };
  const buttons = () => { if (g.ph !== 'result') return []; const n = g.note, end = g.no + 1 >= last ? 'Finish' : 'Next letter'; if (n.ok) return [['next', A.ONE, end, 'Enter', 'green']]; if (n.end) return [['show', A.TWO[0], 'Show me', 'N', 'cream'], ['next', A.TWO[1], end, 'Enter', 'green']]; return g.T.trial ? [['retry', A.ONE, 'Try again', 'Enter', 'green']] : [['show', A.TWO[0], 'Show me', 'N', 'cream'], ['retry', A.TWO[1], 'Try again', 'Enter', 'green']]; };
  const act = (what) => { if (g.pt < (g.note.ok ? 0.7 : 1.2)) return; g.calm = 0.4; ({ next: leave, retry, show })[what](); };

  g.hear = () => again(g); g.score = score; g.buttons = buttons; g.info = () => `${g.no < 0 ? 'Chơi thử' : `${Math.min(g.no + 1, last)}/${last}`} · 🐪 ${score()}/9`;
  // "Chưa hiểu" (ui/arcade.js): the line she touched last, then the letter, then the other cards
  g.whyLine = () => { const T = g.T; if (g.ph === 'event') return g.news.text; if (g.ph === 'result') return g.note.text; const all = T ? [...g.letter.map((i) => T.lines[i].text), ...T.lines.map((l) => l.text)] : []; return [all.find((x) => x === g.line), ...all]; };
  g.key = (code) => {
    const enter = ENTER.includes(code); if (g.over || g.calm > 0) return; if (code === 'KeyR') { again(g); return; } if (g.ph === 'event') { if (enter && g.pt > 1.2) heard(); return; } if (g.ph === 'walk' || g.ph === 'show') { if ((enter || code === 'Space') && g.pt > 0.5) g.fast = !g.fast; return; }
    if (g.ph === 'result') { const b = buttons().find((q) => (enter ? q[3] === 'Enter' : code === 'KeyN' && q[3] === 'N')); if (b) act(b[0]); return; } if (g.ph !== 'plan') return;
    const i = pickIndex(code, g.T.lines.length); if (i >= 0) toggle(i); else if (code === 'Backspace') { if (g.letter.length) out(g.letter[g.letter.length - 1]); } else if (enter) send();
  };
  const cardAt = (x, y) => B.cards5(g.T).findIndex((b) => inBox(x, y, b)), rowAt = (x, y) => (inBox(x, y, B.PAPER) ? clamp(Math.floor((y - B.PAPER.y - 2) / B.ROW), 0, 3) : -1);
  g.down = (x, y) => { g.press = { x, y, drag: false, card: -1 }; g.mouse = [x, y]; if (g.ph !== 'plan' || g.calm > 0 || !g.T) return; const i = cardAt(x, y), r = rowAt(x, y); g.press.card = i >= 0 ? i : r >= 0 && g.letter[r] !== undefined ? g.letter[r] : -1; };
  g.drag = (x, y) => { g.mouse = [x, y]; const p = g.press; if (p && !p.drag && Math.hypot(x - p.x, y - p.y) > 9) p.drag = true; };
  g.up = (x, y) => { const p = g.press; g.press = null; if (!p) return; g.eat = 0.5; if (p.drag && p.card >= 0 && g.ph === 'plan') { const r = rowAt(x, y); if (r >= 0) into(p.card, r); else if (g.letter.includes(p.card) && cardAt(p.x, p.y) < 0) out(p.card); return; } tap(p.x, p.y); };
  g.click = (x, y) => { if (g.eat > 0) { g.eat = 0; return; } tap(x, y); };
  const tap = (x, y) => {
    if (g.over || g.calm > 0) return; if (g.ph === 'event') { if (g.pt > 1.2 && inBox(x, y, A.ONE)) heard(); else again(g); return; } if (g.ph === 'walk' || g.ph === 'show') { if (g.pt > 0.5) g.fast = !g.fast; return; } if (!g.T) return; if (g.ph === 'result') { const b = buttons().find((q) => inBox(x, y, q[1])); if (b) act(b[0]); return; } if (g.ph !== 'plan') return;
    const i = cardAt(x, y); if (i >= 0) { toggle(i); return; } const r = rowAt(x, y); if (r >= 0) { if (g.letter[r] !== undefined) out(g.letter[r]); return; } if (inBox(x, y, B.SEND)) { send(); return; } if (inBox(x, y, B.WHERE)) say(g, g.news ? g.news.text : `The party is at the ${g.T.house}.`);
  };
  g.update = (dt) => {
    g.t += dt; g.age += dt; rest(g, dt); g.fx.update(dt); if (g.eat > 0) g.eat -= dt; if (g.over) { g.endT += dt; return; } g.pt += dt; if (g.stamp > 0) g.stamp += dt; if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; }
    if (g.ph === 'make') { if (g.no < 0) { start(S.trial(level, grade)); order(0); return; } if (!coming && !maker) order(g.no); work(12); if (coming) { const T = coming; coming = null; start(T); order(g.no + 1); } return; } work(3);
    if (g.ph === 'walk' || g.ph === 'show') for (let left = Math.min(dt, 0.5) * (g.fast ? 2.4 : 1); left > 1e-6 && (g.ph === 'walk' || g.ph === 'show'); left -= 1 / 60) walkAll(Math.min(1 / 60, left));
  };
  g.done = () => (g.over && g.endT > 5 ? { id: 'camels', score: score(), right: score(), asked: S.TOTAL, study: 'reading', ...g.result, pts: g.pts, seen: [...seen], miss: [...missed], text: `Camels Can Read: ${score()} of ${S.TOTAL} camels!` } : null);

  // ---------------------------------------------------------------- drawing
  const camels = (c, t) => {
    const T = g.T, list = g.walkers.length ? [...g.walkers].sort((a, b) => a.y - b.y) : [...T.camels, ...(g.ph === 'event' ? [{ from: g.news.from, late: true }] : [])].map((k, i) => ({ i, ...B.standing(k.from), idle: true, late: k.late })); if (!g.walkers.length) for (const w of list) B.trail(c, w.i, [w.was, [w.x, w.y]], 0.55);
    for (const w of list) { const moving = !!w.leg && w.leg.length && !(w.wait > 0), hop = w.done && w.run && w.run.ok ? Math.abs(Math.sin(t * 6 + w.i)) * 6 : 0, pop = w.idle && w.late && g.ph === 'event' ? Math.max(0.01, K.pop(clamp(g.pt / 0.5))) : 1, x = w.x + (w.off || 0); A.riderCamel(c, w.i, x, w.y - hop, 0.86 * pop, t, { dir: w.dir, step: moving ? w.step : null, glasses: w.read && w.wait > 0 && !w.done ? 1 : 0.25, tags: w.idle && g.no < 0, blink: (t + w.i) % 3.1 < 0.12 }); if (w.idle && g.ph === 'plan') B.arrowOf(c, w.x, w.y, w.dir, t); }
    for (const w of list) { const x = w.x + (w.off || 0); if (w.idle && g.no < 0) A.tag(c, w.i, x - 17, w.y - 34, 8.5); else A.tag(c, w.i, x + (w.done && w.run.end < 12 && w.run.end > 2 ? 0 : w.dir === 3 ? 16 : -16), w.y - (w.done && w.run.end < 12 && w.run.end > 2 ? -1 : 6), 8.5); if (w.done && g.ph === 'result') (w.run.ok ? K.tick : K.cross)(c, x, w.y - 58, 9); }
    if (g.ph !== 'result') for (const w of g.walkers) if (w.say) A.bubble(c, w.say.s, w.x + (w.off || 0), w.y - 50 - w.up, w.say.tone);
  };
  const bottom = (c, t) => {
    const T = g.T; if (g.ph === 'event' || g.ph === 'result') { const n = g.note; K.card(c, A.NOTE.x, A.NOTE.y, A.NOTE.w, A.NOTE.h, { tone: n && !n.ok ? 'bad' : 'paper', r: 16 }); K.stampPortrait(c, A.HOST, 46, 495, 29, { mood: n ? (n.ok ? 'happy' : 'think') : 'talk', t }); K.para(c, n ? n.text : g.news.text, 86, 440, 456, 56, { max: 20, min: 16, align: 'left' }); if (n) for (const [, b, s, key, tone] of buttons()) K.button(c, b, s, { key, tone, px: 18 }); else K.button(c, A.ONE, 'I see!', { key: 'Enter', tone: 'green', px: 20, state: g.pt > 1.2 ? 'normal' : 'off' }); if (g.fewest) K.star(c, 36, 432, 15 * K.pop(clamp(g.pt / 0.4)), K.C.yellow); return; }
    c.fillStyle = 'rgba(122,74,32,.95)'; c.fillRect(0, B.TRAY5, 560, 164); c.fillStyle = '#a8743c'; c.fillRect(0, B.TRAY5, 560, 3); B.cards5(T).forEach((b, i) => B.lineCard(c, b, i + 1, T.lines[i].text, { place: g.letter.indexOf(i) + 1, own: i === g.own, t }));
    if (g.ph === 'plan') B.lowButton(c, B.SEND, 'Send it!', 'Enter', 'green'); else B.lowButton(c, B.SEND, g.fast ? 'Slower' : 'Faster', 'Space', 'sun'); K.card(c, B.WHERE.x, B.WHERE.y, B.WHERE.w, B.WHERE.h, { tone: 'sky', r: 10, lw: 2.2, lift: 2 }); K.stampPortrait(c, A.HOST, 22, 538, 13, { t }); K.label(c, `The party is at the ${T.house}!`, 37, 538.5, 17, K.TEXT, { align: 'left', max: 231 }); if (!T.trial) B.least(c, T.min, g.letter.length); else if (g.ph === 'plan') K.label(c, g.letter.length > 1 ? 'Both camels will read this. Send it!' : g.letter.length ? 'And what must they do next?' : 'What must the camels do first? Press a line!', 280, 499, 17, '#ffeccb', { max: 540 });
    const p = g.press; if (p && p.drag && p.card >= 0 && g.mouse && g.ph === 'plan') { const [x, y] = g.mouse; K.card(c, x - 130, y - 17, 260, 34, { tone: 'sun', r: 9 }); K.label(c, T.lines[p.card].text, x, y, 16, K.TEXT, { max: 246 }); }
    if (g.tip) { const w = Math.min(500, B.wide(g.tip.s, 17) + 30); K.card(c, 280 - w / 2, 364, w, 29, { tone: 'sun', r: 10 }); K.label(c, g.tip.s, 280, 378.5, 17, K.TEXT, { max: w - 14 }); }
  };
  g.draw = (c, w, h, t) => {
    if (g.over) { A.ground(c); finish(c, g, g.endT); g.fx.draw(c); return; } const T = g.T; if (!T) { A.ground(c); K.card(c, 120, 236, 320, 76, {}); K.stampPortrait(c, A.HOST, 162, 274, 25, { t }); K.label(c, 'The next letter…', 292, 275, 22); return; } if (!still) still = K.layer(A.W, A.H, (d) => A.still(d, T)); still.draw(c); const [hx, hy] = A.houseSpot(T.goal); B.party(c, hx, hy, g.age); A.things(c, T, g.age); A.names(c, T); B.nameAbove(c, T);
    if (g.ph === 'plan' && g.trail.length) g.trail.forEach((q, i) => { if (!g.flags[i]) B.trail(c, i, q, 0.85); }); camels(c, g.age); g.fx.draw(c); const p = g.press; B.paper(c, T, g.letter, { at: g.ph === 'walk' || g.ph === 'show' ? (g.told ? g.at : -1) : -1, bad: g.note && !g.note.ok ? g.note.line : -1, own: g.own, stamp: g.stamp, t: g.age, drop: p && p.drag && p.card >= 0 && g.mouse && rowAt(...g.mouse) >= 0 ? rowAt(...g.mouse) : -1 }); bottom(c, g.age);
  };
  return g;
}

export const MAP = { title: TITLE, look: A.HOST, music: 'desert', scene(c, t) { if (!MAP.ground) Object.defineProperty(MAP, 'ground', { value: K.layer(560, 560, mapGround), enumerable: false }); MAP.ground.draw(c); } };
