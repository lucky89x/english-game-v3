// (24/12, turn 154) Quayside Crane with levels: level 1 is today's board (ui/crane.js) with a panel below it, levels 2 and 3 are played here. Rules, sentences and
// reasons: core/deep/crane.js. Pictures: crane_art.js (the site, the crane) and crane_art2.js (cards, idea pictures, the level map).
// Levels 4 (the tower) and 5 (the ship) share build(): the whole plan stands on the card, the child builds in her own order and says when it is ready. Pictures: crane_art3.js.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import { inBox, prizeNote, hold, skip, wane, rest, room, say, again, HEAR_HIT } from '../landgames.js';
import { levelMask } from '../levels.js';
import { readTime } from '../speech.js';
import { sfx } from '../../audio.js';
import { CRANE_STEP, ROPE, craneStep, swingOf, reaction } from '../../core/crane.js';
import { Again } from '../../core/levels.js';
import { craneGame } from '../crane.js';
import * as R from '../../core/deep/crane.js';
import * as A from './crane_art.js';
import * as B from './crane_art2.js';
import * as C from './crane_art3.js';

const { clamp, ease } = K, HOME = 60, NEAR = 30, NEED = 6, SPEED = { top: 390, acc: 520, brake: 640 };
const DROP_KEYS = new Set(['Space', 'ArrowDown', 'KeyS']), GO_KEYS = new Set(['Enter', 'NumpadEnter']);
const soundOf = { place: 'wrong', load: 'wrong', order: 'wrong' };

/** Level 1: the board of today, 560 x 420 or 452, in the upper part of a square board; below it the lamps of the eight orders and the landings. */
function first(rnd, grade, { helper, guest, row, level }) {
  const g0 = craneGame(rnd, grade, guest, { hear: B.hear, plain: true, calm: helper }), h = 560 / g0.aspect, g = { title: g0.title, help: g0.help, music: 'harbor', learn: 'reading', directTouch: true, look: HOST_FACES.Gus, hostName: 'Gus', levelRow: row, level, helper, inner: g0, t: 0 };
  for (const k of ['over', 'endT', 'right', 'ph', 'k']) Object.defineProperty(g, k, { get: () => g0[k], set: (v) => { g0[k] = v; } });
  g.pts = () => g0.right * 10 + g0.stars * 5; g.result = () => { const goal = g0.right >= NEED; return { goal, clean: g0.right === R.TASKS, skill: goal && g0.rough <= R.HARD_MOST && !helper, helper }; };
  g.info = () => `${g0.k < 0 ? 'Chơi thử' : `${Math.min(g0.k + 1, R.TASKS)}/${R.TASKS}`} · ✔ ${g0.right} · ${g.pts()}đ`;
  g.hear = () => g0.hear(); g.key = (code) => g0.key(code); g.down = (x, y) => { if (y <= h || g0.ph === 'end') g0.down(x, Math.min(y, h)); }; g.drag = (x, y) => g0.drag(x, y); g.up = (x, y) => g0.up(x, y);
  // "Chưa hiểu" (ui/arcade.js): the card of the board of today
  g.whyLine = () => [g0.ph === 'shown' ? g0.line : '', g0.q ? g0.q.text : g0.line];
  g.update = (dt, held) => { g.t += dt; g0.update(dt, held); }; g.ideaPic = (c, t) => B.IDEAS[0](c, t, grade >= 8);
  g.draw = (c, w, hh, t) => { c.save(); c.beginPath(); c.rect(0, 0, 560, h); c.clip(); g0.draw(c, 560, h, t); c.restore(); B.panel(c, g0, h, g.t); if (g0.ph === 'end') B.finish(c, g, g0.endT); };
  g.done = () => { const r = g0.done(); return r ? { ...r, ...g.result(), pts: g.pts(), seen: [...new Set(g0.results.filter((q) => q.ok).map((q) => `k_${q.kind}`))], miss: [...new Set(g0.results.filter((q) => !q.ok).map((q) => `k_${q.kind}`))].slice(0, 6), undone: g0.results.filter((q) => !q.ok).length } : null; };
  return g;
}

export function deepGame(rnd = Math.random, { grade = 6, level = 1, helper = false, first: trial = false, guest = false } = {}) {
  P.want('b_crane'); P.want('b_crane2'); const row = R.ALL[level - 1]; if (level === 1) return first(rnd, grade, { helper, guest, row, level }); if (level > 3) return build(rnd, { grade, level, helper, trial, guest, row });
  const hard = grade >= 8, plan = R.MAKERS[level].plan(hard, rnd), talkative = level === 3, back = new Again(2), said = new Set(), seenIds = new Set(), rope = () => ROPE[g.k < 3 ? 0 : 1].rope;
  const g = {
    title: '🏗️ Quayside Crane', help: `Phím ⬅ ➡ (A, D) lái cần cẩu. Space: móc món hàng ở dưới, rồi Space nữa để thả. Chuột hoặc ngón tay: bấm chỗ muốn tới, rồi bấm nút.${talkative ? ' WAIT: chờ bộ đàm nói xong. R: nghe lại, bấm R nữa để xem lời trước.' : ' R: đọc lại.'} ${prizeNote('crane', guest)}`,
    music: 'harbor', learn: 'reading', directTouch: true, look: HOST_FACES.Gus, hostName: 'Gus', levelRow: row, level, helper, hard, plan, k: trial ? -1 : 0, n: 0, ph: 'start', site: null, q: null, got: [], right: 0, pts: 0, rough: 0, stars: 0, shown: null, news: null, calm: 0, line: '', t: 0, age: 0, cam: 0,
    s: { x: HOME, v: 0, a: 0, w: 0 }, heard: [], look0: 0, carry: null, lift: null, fall: null, goal: null, hold: null, under: null, squash: null, cat: null, gull: null, moves: [], msgs: [], msg: null, gus: null, wait: 0, left: 1, limit: 1, tip: null, tries: 0, over: false, endT: 0, clear: true, fx: new K.Fx(), marks: [], extra: null, polly: false, wipe: 1, hits: [],
  };
  g.ropeNow = () => { const L = rope(), l = g.lift; if (!l) return L; const top = A.FLOOR - R.infoOf(l.q0.load || l.load).h - A.PIVOT - A.SLING, k = l.t < 0.4 ? ease(l.t / 0.4) : 1 - ease(clamp((l.t - 0.4) / 0.4)); return L + (Math.max(L, top) - L) * k; };
  const width = () => g.site.width, tell = (s, t = 2.6) => { g.tip = { s, t, t0: g.t }; }, at = (h = 0) => ({ x: g.s.x + Math.sin(g.s.a) * (rope() + A.SLING + h / 2), y: A.PIVOT + Math.cos(g.s.a) * (rope() + A.SLING + h) }), soft = (d) => d.swing < R.SOFT.swing && Math.abs(d.v) < R.SOFT.v;
  g.at = at; const trialNow = () => g.k < 0;

  // ---- the orders
  const speakMsg = (m) => { g.msg = m; g.msgT = g.t; if (m.by !== 'polly') { g.gus = m; g.heard.push(m); g.look0 = 0; } say(g, m.text, m.by === 'polly' ? 1.05 : 0.9); };
  const begin = () => {
    Object.assign(g, { got: [], carry: null, lift: null, fall: null, goal: null, hold: null, cat: null, gull: null, moves: [], shown: null, hits: [], ph: 'drive', bad: null, left: 1, wait: 0, talk: null }); g.site.cat = null; g.heard = []; const o = g.q, text = o.text; g.msgs = o.msgs ? o.msgs.slice(1) : []; speakMsg(o.msgs ? o.msgs[0] : { by: 'gus', text, marks: o.marks });
    g.left = g.limit = room((o.steps.length > 2 ? 105 : o.steps.length > 1 ? 80 : 68) * (helper ? 1.5 : 1), text); g.s.v = 0; g.calm = Math.max(g.calm, 0.3);
  };
  const make = (kind) => {
    const k = Math.max(0, g.k), P2 = kind ? plan.map((q, i) => (i === k ? kind : q)) : plan; P2.cat1 = plan.cat1; P2.mid = plan.mid; let o = null;
    if (!g.site || (!kind && R.newAt(g.k))) { g.site = R.siteFor(level, hard, plan, g.k, rnd); g.wipe = 0; g.s.x = HOME; g.cam = 0; for (const q of g.site.quay) q.t0 = g.age; }
    for (let i = 0; i < 12 && !o; i++) { if (i) { g.site = R.siteFor(level, hard, P2, g.k, rnd); g.wipe = 0; } const had = g.site.quay.map((q) => q.load); R.refill(g.site, rnd); g.site.quay.forEach((q, j) => { if (q.load !== had[j]) q.t0 = g.age + 0.12 * j; }); o = R.makeOrder(level, g.site, P2, k, rnd); }
    if (plan.cat1 === undefined) plan.cat1 = P2.cat1; g.q = o;
  };
  const next = () => {
    if (g.k < 0) { if (g.tries === 0) { g.site = R.siteFor(level, hard, plan, 0, rnd); g.keep = R.tryOrder(g.site, level, rnd); g.start = JSON.stringify(g.site); } else g.site = JSON.parse(g.start); g.q = g.keep; begin(); return; }
    g.extra = null; const due = g.k < R.TASKS ? back.due(g.n) : null; if (due) { g.extra = due; make(due.idea); begin(); return; }
    if (g.k >= R.TASKS) { finish(); return; }
    if (talkative && g.k === 4 && !g.polly) { g.polly = true; g.ph = 'news'; g.news = { t: 0, text: 'Oh no! Polly the parrot has found a radio, and she repeats old orders. Listen to me, not to Polly!', vi: 'Vẹt Polly nhặt được một cái bộ đàm và cứ nhại lại lệnh cũ. Chỉ nghe bác Gus thôi con nhé!' }; g.calm = 0.5; say(g, g.news.text); sfx('cutin'); return; }
    make(null); begin();
  };
  const finish = () => { g.ph = 'end'; g.over = true; const goal = g.right >= NEED; g.result = { goal, clean: g.right === R.TASKS, skill: goal && g.rough <= R.HARD_MOST && !helper, helper }; sfx(goal ? 'fanfare' : 'pickup'); if (goal) g.fx.confetti(280, 60, 30); say(g, goal ? 'Great work! You are a real crane driver.' : 'Good try! Read slowly, and come back soon.'); };

  // ---- picking up and letting go
  const loadUnder = () => { let b = null; for (const q of g.site.quay) if (q.load && Math.abs(q.x - g.s.x) < NEAR && (!b || Math.abs(q.x - g.s.x) < Math.abs(b.q.x - g.s.x))) b = { q }; return b; };
  const pick = () => {
    const u = loadUnder(); if (!u) { tell('Drive over a load first.'); sfx('tick'); return; } g.lift = { t: 0, load: u.q.load, q: u.q, q0: { load: u.q.load }, x0: g.s.x }; g.goal = null; g.hold = null; g.s.v = 0; sfx('swish');
  };
  /** The load hangs: now the radio goes on, the cat comes, the gull lands. */
  const hung = () => {
    const l = g.lift; g.lift = null; g.s = { x: l.q.x, v: 0, a: 0.02, w: 0 }; g.hung = g.t; const o = g.q; if (g.k === 1 && !g.extra && !g.hinted) { g.hinted = true; tell('Wrong load? You can put it back on the quay.', 5); }
    if (g.msgs.length && !g.talk) { g.talk = { t: 0, next: 0.9 }; } if (o.cat !== undefined && !g.cat) { g.site.cat = o.cat; g.cat = { i: o.cat, t: 0 }; tell('Miaow!', 1.6); sfx('step'); }
    if (level === 2 && g.k === 3 && !g.extra && !g.gulled) { g.gulled = true; g.gull = { st: 'come', t: 0 }; tell('Look, a seagull! Put it down gently.', 5); sfx('cutin'); }
  };
  const busy = () => !!g.talk; g.busy = busy;
  const drop = () => {
    if (busy()) { tell('Wait! The radio is still talking.'); sfx('tick'); return; } const L = g.carry.load, z = R.infoOf(L), p = at(z.h); if (p.x >= R.EDGE && !R.placesOf(g.site, L).length) { tell('No room for it here. Take it back.'); sfx('tick'); return; } g.goal = null; g.hold = null;
    g.fall = { load: L, kg: g.carry.kg, x: p.x, y: p.y, vx: (g.s.v + g.s.w * rope() * Math.cos(g.s.a)) * 0.42, vy: 0, land: null, t: 0, d: { swing: swingOf(g.s, rope()), v: g.s.v } }; sfx('swish');
  };
  const target = (x, L) => {
    if (x < R.EDGE) { const free = g.site.quay.filter((q) => !q.load), q = free.reduce((a, b) => (a && Math.abs(a.x - x) <= Math.abs(b.x - x) ? a : b), null); return { x: q.x, y: A.FLOOR, quay: q }; } const p = R.nearest(g.site, L, x); if (!p) return target(R.EDGE - 1, L); const s = A.spotAt(g.site, p, g.t); return { x: s.x, y: s.y, place: p };
  };
  g.target = target;
  const act = () => { if (skip(g)) return; if (g.ph !== 'drive' || g.lift || g.fall || g.calm > 0) return; if (g.carry) drop(); else pick(); }; g.act = act;
  const landed = () => {
    const f = g.fall, to = f.land; g.fall = null; g.carry = null; g.fx.puff(to.x, to.y, 7, hard && !to.quay ? '#fff3d0' : '#e8d8b8');
    if (to.quay) { to.quay.load = f.load; to.quay.kg = f.kg; to.quay.t0 = g.age - 9; sfx('hit'); return; }
    const calm = soft(f.d), i = to.place.i; if (!trialNow()) { if (calm) { g.stars += 1; } else g.rough += 1; } sfx(calm ? 'hit' : 'hit_heavy'); if (calm) g.fx.sparkle(to.x, to.y - 24, 9, 40); else { g.bump = 0.4; g.fx.word('Bump!', to.x, to.y - 58, '#c0501e', 20); }
    if (g.gull) { const u = g.gull; if (calm) { g.gull = { st: 'thanks', t: 0, x: to.x, y: to.y - R.infoOf(f.load).h, good: true }; if (u.st === 'sit' || u.st === 'come') { g.pts += 10; g.fx.word('+10', to.x + 26, to.y - 76, '#b8780e', 22); sfx('coin'); } } else g.gull = { st: 'off', t: 0, x: to.x, y: to.y - R.infoOf(f.load).h }; }
    const r = R.judge(g.site, g.q, f.load, i, g.got); if (g.cat && !g.cat.gone && (i === g.cat.i || !calm)) { g.cat.gone = 0.001; tell('Miaow! I was asleep!', 2); }
    if (r.ok) {
      R.lay(g.site, f.load, i); g.got.push(f.load); g.squash = { i, t: 0, k: 1 }; const s = A.placeAt(g.site, i, g.t); g.hits.push({ x: s.x, y: s.y, n: g.got.length, t: 0 });
      if (g.got.length < g.q.steps.length) { sfx('pickup'); g.left = Math.min(g.limit, Math.max(g.left, 30)); return; } verdict(true, praise(f.load, i, to)); return;
    }
    g.bad = { load: f.load, kg: f.kg, i, x: to.x, y: to.y }; verdict(false, r.text, r.what);
  };
  const praise = (L, i) => (trialNow() ? 'Well done! Now the real work starts.' : hard ? B.PRAISE[g.right % B.PRAISE.length] : reaction(g.site.house, L, i, rnd, said));
  const verdict = (ok, text, what = '') => {
    g.ph = 'shown'; g.shown = { ok, what, text, ...hold(ok ? 1.3 : 2.2, text, 8) }; g.shown.t = Math.max(g.shown.t, ok ? 1.4 + text.length * 0.035 : 4.4 + g.q.steps.length * 0.9 + text.length * 0.03); g.t2 = 0; g.talk = null; sfx(ok ? 'correct' : soundOf[what] || 'wrong'); say(g, text); if (!ok) { g.msg = (what === 'load' && g.q.swap && g.heard.find((m) => /I need/.test(m.text))) || g.gus; if (level === 2 && what !== 'time') g.msg = { ...g.gus, marks: R.marksFor(g.site, g.q, what, g.bad && g.bad.load, g.got) }; }
    if (trialNow()) { if (!ok) g.moves = []; return; } const o = g.q;
    if (g.extra) { if (ok) { back.mended(g.extra.id); g.pts += 5; } } else { g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; g.pts += 10 + (g.rough === (g.r0 || 0) ? 5 : 0); seenIds.add(o.id); } else back.missed(g.n, g.plan[g.k], o.id); }
    g.r0 = g.rough; g.n += 1; if (!ok) plan2();
  };
  // ---- after a mistake the crane shows how it goes: one load after the other flies to its place
  const plan2 = () => { const bad = g.bad, rest2 = g.q.steps.filter((s) => !g.got.includes(s.load)); g.moves = []; if (bad && !rest2.some((s) => s.load === bad.load)) g.moves.push({ load: bad.load, from: bad, quay: true, t: 0 }); let n = g.got.length; for (const s of rest2) g.moves.push({ load: s.load, step: s, n: ++n, t: 0 }); g.shift = 0; };
  const startMove = (m) => {
    m.on = true; const q = g.site.quay.find((z) => z.load === m.load), hangs = g.carry && g.carry.load === m.load; if (!m.from) m.from = g.bad && g.bad.load === m.load ? g.bad : hangs ? { x: g.s.x, y: 250 } : q ? { x: q.x, y: A.FLOOR } : { x: 40, y: A.FLOOR }; if (hangs) g.carry = null; if (g.bad && g.bad.load === m.load) g.bad = { ...g.bad, away: true };
    if (m.quay) { m.spot = g.site.quay.find((z) => !z.load); m.to = { x: m.spot.x, y: A.FLOOR }; return; } if (q) q.load = null; const can = R.accepts(g.site, m.step.goal, m.load); m.i = can[0]; if (m.i === undefined) { m.dead = true; m.to = m.from; return; } m.to = A.placeAt(g.site, m.i, g.t);
  };
  const endMove = (m) => { if (m.done) return; if (!m.on) startMove(m); m.done = true; if (m.quay) { m.spot.load = m.load; m.spot.kg = m.from.kg || 5; m.spot.t0 = g.age - 9; } else if (!m.dead) { R.lay(g.site, m.load, m.i); g.squash = { i: m.i, t: 0, k: 1 }; g.hits.push({ x: m.to.x, y: m.to.y, n: g.q.steps.length > 1 ? m.n : 0, t: 0 }); g.fx.puff(m.to.x, m.to.y, 6); } };
  const settle = () => { if (trialNow()) return; for (const m of g.moves) endMove(m); if (g.carry) { const q = g.site.quay.find((z) => !z.load); if (q) { q.load = g.carry.load; q.kg = g.carry.kg; } g.carry = null; } };
  const timeUp = () => { if (trialNow()) { g.left = g.limit; return; } g.bad = null; g.talk = null; if (g.lift) { g.carry = { load: g.lift.load, kg: g.lift.q.kg }; g.lift.q.load = null; g.lift = null; } verdict(false, talkative ? `Time is up! ${g.q.why}` : 'Time is up! Look: this is how it goes.', 'time'); };

  // ---- hands
  /** R on the radio: Gus's last message again; pressed again it goes back to the one before, and round. Nothing that Gus said can be lost. */
  const back1 = () => { const n = g.heard.length, k = g.busy() || !g.look0 || g.msg.by === 'polly' ? n - 1 : (g.heard.indexOf(g.msg) - 1 + n) % n; g.look0 = 1; g.msg = g.heard[k]; say(g, g.msg.text); };
  g.hear = () => { if (g.ph === 'drive' && talkative && g.gus) back1(); else if (g.ph === 'shown') again(g); else if (g.gus && g.ph === 'drive') say(g, g.gus.text); else again(g); };
  // "Chưa hiểu" (ui/arcade.js): the message on the card of Gus
  g.whyLine = () => (g.ph === 'news' ? g.news.text : [g.shown ? g.shown.text : '', g.msg ? g.msg.text : '']);
  g.info = () => `${g.k < 0 ? 'Chơi thử' : g.extra ? 'Làm lại' : `${Math.min(g.k + 1, R.TASKS)}/${R.TASKS}`} · ✔ ${g.right} · ${g.pts}đ`;
  const closing = () => { if (g.ph === 'end') { if (g.endT > 1.6) g.endT = 99; return true; } if (g.ph === 'news') { if (g.news.t > 1) { g.news = null; g.ph = 'start'; g.calm = 0.4; } return true; } if (g.shown || g.calm > 0) { skip(g); return true; } return false; };
  g.key = (code) => { const a = DROP_KEYS.has(code), b = GO_KEYS.has(code); if (!a && !b) return; if (!g.clear) return; g.clear = false; if (closing()) return; act(); };
  g.down = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.ph === 'drive' && !g.shown && g.calm > 0 && y < A.STRIP.y) { g.hold = { x, t: 0, early: true }; g.goal = null; return; }
    if (closing()) return; if (g.ph !== 'drive') return; if (inBox(x, y, A.BTN)) { act(); return; } if (y < A.CARD.y + A.CARD.h) { if (g.msg && g.msg.by === 'polly') g.hear(); return; }
    if (inBox(x, y, A.STRIP)) { g.goal = aim((x - A.STRIP.x) * width() / A.STRIP.w); return; } if (y < A.STRIP.y) { g.hold = { x, t: 0 }; g.goal = null; }
  };
  /** Where a tap sends the trolley: over a load when the hook is empty, over the place itself otherwise. */
  const aim = (x) => { x = clamp(x, 34, width() - 30); if (!g.carry) { const q = g.site.quay.filter((z) => z.load).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; return q && Math.abs(q.x - x) < NEAR ? q.x : x; } if (x < R.EDGE) return x; const p = R.nearest(g.site, g.carry.load, x); return p && Math.abs(p.x - x) < 27 ? p.x : x; };
  const world = (x) => g.cam + x / A.Z;
  g.drag = (x) => { if (g.hold) g.hold.x = x; };
  g.up = () => { const h = g.hold; g.hold = null; if (!h || h.t >= 0.24 || h.early || g.ph !== 'drive') return; const x = world(h.x), u = loadUnder(); if (!g.carry && !g.lift && u && Math.abs(u.q.x - x) < NEAR && Math.abs(g.s.v) < 60) { act(); return; } g.goal = aim(x); };

  // ---- time
  const follow = (x, dt, k) => { const to = clamp(x - 280 / A.Z, 0, Math.max(0, width() - 560 / A.Z)); g.cam += (to - g.cam) * Math.min(1, dt * k); };
  const physics = (dt, dir) => {
    const o = { ...ROPE[g.k < 3 ? 0 : 1], ...SPEED, min: 34, max: width() - 30 }; g.acc = (g.acc || 0) + dt; let n = 0;
    while (g.acc >= CRANE_STEP && n++ < 60) {
      g.acc -= CRANE_STEP; let want = dir; const to = dir ? null : g.hold ? world(g.hold.x) : g.goal;
      if (to !== null) { const dx = to - g.s.x; want = clamp(dx * 3.1 / o.top, -1, 1); if (g.goal !== null && !g.hold && Math.abs(dx) < 2 && Math.abs(g.s.v) < 8) g.goal = null; }
      else if (!dir && !g.carry && Math.abs(g.s.v) < 130) { const u = loadUnder(); if (u) want = clamp((u.q.x - g.s.x) * 5 / o.top, -0.25, 0.25); }      // the empty hook finds the middle of a load by itself
      craneStep(g.s, want, o, 0);
    }
  };
  g.update = (dt, held = new Set()) => {
    g.t += dt; g.age += dt; rest(g, dt); g.fx.update(dt); if (![...DROP_KEYS, ...GO_KEYS].some((k) => held.has(k))) g.clear = true;
    if (g.wipe < 1) g.wipe = Math.min(1, g.wipe + dt / 0.7); if (g.squash) { g.squash.t += dt; g.squash.k = Math.exp(-g.squash.t * 7) * Math.cos(g.squash.t * 22); } if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.bump > 0) g.bump -= dt; if (g.cat) { g.cat.t += dt; if (g.cat.gone) g.cat.gone += dt * 1.3; } for (const h of g.hits) h.t += dt; g.hits = g.hits.filter((h) => h.t < 2.4);
    if (g.gull) { const u = g.gull; u.t += dt; if (u.st === 'come' && u.t > 1.3) { g.gull = { st: 'sit', t: 0 }; g.s.w += 0.45; sfx('tick'); } if ((u.st === 'thanks' || u.st === 'off') && u.t > 3) g.gull = null; }
    if (g.ph === 'start') { next(); return; } if (g.ph === 'news') { g.news.t += dt; return; } if (g.ph === 'end') { g.endT += dt; return; }
    if (g.ph === 'shown') {
      g.t2 += dt; g.s.v = 0; g.s.a *= Math.exp(-3 * dt); g.s.w = 0; const m = g.moves.find((q) => !q.done);
      if (m && g.t2 > (g.shown.min > 0 && !g.moves.some((q) => q.on) ? 1.1 : 0)) { if (!m.on) { startMove(m); m.t = -0.6; } m.t += dt / 0.85; const x = m.from.x + (m.to.x - m.from.x) * ease(clamp(m.t)); if (!m.dead) g.s.x = m.t < 0 ? g.s.x + (x - g.s.x) * Math.min(1, dt * 11) : x; follow(x, dt, 6); if (m.t >= 1.12) endMove(m); } else if (g.moves.length) follow(g.moves[g.moves.length - 1].to ? g.moves[g.moves.length - 1].to.x : g.s.x, dt, 4);
      if (wane(g, dt)) { const ok = g.shown.ok; settle(); g.shown = null; g.moves = []; g.bad = null; if (trialNow()) { g.tries += 1; if (ok || g.tries > 2) { g.k = 0; g.site = null; } } else if (!g.extra) g.k += 1; g.ph = 'start'; next(); }
      return;
    }
    const dir = (held.has('ArrowRight') || held.has('KeyD') ? 1 : 0) - (held.has('ArrowLeft') || held.has('KeyA') ? 1 : 0); if (dir) { g.goal = null; g.hold = null; } if (g.hold) g.hold.t += dt;
    if (g.lift) { const l = g.lift, was = l.t; l.t += dt; g.s.a *= Math.exp(-9 * dt); g.s.w *= Math.exp(-9 * dt); g.s.x = l.x0 + (l.q.x - l.x0) * ease(clamp(l.t / 0.35)); if (was < 0.4 && l.t >= 0.4) { g.carry = { load: l.load, kg: l.q.kg }; l.q.load = null; sfx('pickup'); } if (l.t >= 0.8) hung(); }
    else if (!g.fall) physics(dt, dir); else { g.s.w += -(720 / rope() * Math.sin(g.s.a) + 2 * g.s.w) * dt; g.s.a += g.s.w * dt; g.s.v *= Math.exp(-4 * dt); g.s.x = clamp(g.s.x + g.s.v * dt, 34, width() - 30); }
    if (g.talk) { const k = g.talk; k.t += dt; if (k.t >= k.next) { if (g.msgs.length) { const m = g.msgs.shift(); speakMsg(m); sfx(m.by === 'polly' ? 'zap' : 'tick'); g.left = Math.min(g.limit, Math.max(g.left, room(45, m.text))); k.next = k.t + (g.msgs.length ? Math.max(3.4, 1.4 + m.text.length * 0.05, Math.min(7, readTime(m.text) + 0.3)) : 0.7); } else g.talk = null; } }
    if (g.fall) {
      const f = g.fall; let left = dt;
      while (left > 1e-6 && g.fall) { const d = Math.min(CRANE_STEP, left); left -= d; f.t += d; if (!f.land) { f.vy += 1500 * d; f.y += f.vy * d; f.x += f.vx * d; const to = target(f.x, f.load); if (f.y >= to.y) { f.land = to; f.y = to.y; f.t = 0; } } else { f.x += (f.land.x - f.x) * Math.min(1, d * 16); f.y = f.land.y; if (f.t > 0.22) landed(); } }
      if (g.ph !== 'drive') return;
    }
    g.under = !g.carry && !g.lift ? loadUnder() : null; if (g.hold && !dir) { const x = (g.s.x - g.cam) * A.Z; if (x < 190) follow(g.s.x - (190 - 280) / A.Z, dt, 12); if (x > 370) follow(g.s.x - (370 - 280) / A.Z, dt, 12); } else follow(g.s.x + clamp(g.s.v * 0.3, -90, 90), dt, 5);
    if (!g.fall && !g.talk) { g.left -= dt; if (g.left <= 0) timeUp(); }
  };
  /** The first try: where the hand points. */
  g.guide = () => { if (!trialNow() || g.ph !== 'drive' || g.lift || g.fall) return null; const o = g.q, s = o.steps[g.got.length]; if (!s) return null; if (!g.carry) { const q = g.site.quay.find((z) => z.load === s.load); return q ? { x: q.x, y: A.FLOOR - 62, pick: true, there: Math.abs(q.x - g.s.x) < 14 } : null; } if (busy()) return null; const goal = g.carry.load === s.load ? s.goal : null; if (!goal) return { x: R.QUAY_X[0], y: A.FLOOR - 50 }; const i = R.accepts(g.site, goal, s.load)[0], p = A.placeAt(g.site, i, g.t); return { x: p.x, y: p.y - 56, there: Math.abs(p.x - g.s.x) < 16 && swingOf(g.s, rope()) < 7 && Math.abs(g.s.v) < 40, i }; };
  g.done = () => (g.over && g.endT > 4 ? { id: 'crane', score: g.right, right: g.right, asked: R.TASKS, ...g.result, pts: g.pts, seen: [...seenIds], miss: [...back.miss].slice(0, 6), text: `Quayside Crane: ${g.right} of ${R.TASKS} orders done right!` } : null);
  g.mask = () => levelMask(g.result); g.draw = (c, w, h, t) => B.board(c, g, g.t || t); g.ideaPic = (c, t) => B.IDEAS[level - 1](c, t, hard); return g;
}
// ================================================================ levels 4 and 5: build first, then let Gus look
const TOLD = {
  4: { title: 'Oh no!', text: 'Somebody built this tower in the dark and did not read the plan. Take the wrong blocks off and build it again!', vi: 'Tháp này đêm qua xây sai. Con đọc bản vẽ, gỡ những viên sai xuống rồi xếp lại nhé!' },
  5: { title: 'Ellie wants to come!', text: 'Ellie the baby elephant is walking onto the ship, and she will not move! Can you still make the ship level?', vi: 'Voi con Ellie lên tàu rồi đứng yên một chỗ. Con xếp hàng thế nào để tàu vẫn cân?' },
};
const GOOD = { 4: ['Great! The light shines over the sea.', 'Well done! Every block is in the right place.', 'Lovely! You read the whole plan first.', 'Perfect! Now the ships can find the harbour.'], 5: ['She is level! Off she goes!', 'Well done! Everybody is happy, and the ship is level.', 'Great! Even Ellie likes this ship.', 'Perfect! You are a real captain now.'] };
export const LINES = { TOLD, GOOD, WATCH: 'Now watch the crane!', SHOWN: 'Now every sentence is true. Read them again!' };
/** What happens: 'work' (drive, pick up, let go, in any order), READY or SAIL: 'check' (Gus goes through the lines and stops at the first one that is not true),
 *  'shown' (his answer), then back to work once; after a second mistake the crane shows the right work itself. No clock runs: this is a place to think. */
function build(rnd, { grade, level, helper, trial, guest, row }) {
  const hard = grade >= 8, tower = level === 4, S = C.SITE[level], unit = tower ? 'Tháp' : 'Chuyến', seenIds = new Set(), missIds = new Set(), used = [];
  const g = {
    title: '🏗️ Quayside Crane', help: `Phím ⬅ ➡ (A, D) lái cần cẩu, Space: móc lên, thả xuống. ${tower ? 'Đọc hết bản vẽ rồi mới xếp; muốn gỡ viên trên cùng thì móc nó lên, X: gỡ hết.' : 'Đọc hết rồi hãy xếp; muốn dỡ món nào khỏi tàu thì móc nó lên lại.'} Xong thì bấm Enter. Chuột, ngón tay: bấm món đồ, bấm chỗ thả, bấm nút. R: nghe đọc. ${prizeNote('crane', guest)}`,
    music: 'harbor', learn: 'reading', directTouch: true, look: HOST_FACES.Gus, hostName: 'Gus', levelRow: row, word: tower ? 'lights are on' : 'flags are up', level, helper, hard, k: trial ? -1 : 0, ph: 'start', job: null, stand: [], quay: [], offs: {}, born: 0, marks: [], right: 0, pts: 0, slips: 0, tries: 0, badLine: null, ticks: 0, ck: null, shown: null, news: null, told: false, leave: null, pushed: false, win: null, calm: 0, line: '', t: 0, age: 0, t2: 0,
    s: { x: 60, v: 0, a: 0, w: 0 }, carry: null, lift: null, fall: null, goal: null, hold: null, under: null, squash: null, tilt: { a: 0, v: 0 }, w: { x: 0, v: 0 }, moves: [], moving: null, aimAt: -1, tip: null, bump: 0, over: false, endT: 0, clear: true, fx: new K.Fx(), fit: null, wantCheck: false, sure: false, acc: 0,
  };
  const ROPE4 = tower ? 46 : 38, HANG = { rope: ROPE4, damp: 3 }, tell = (s, t = 2.8) => { g.tip = { s, t, t0: g.t }; }, size = (l) => C.sizeOf(level, l), trialNow = () => g.k < 0;
  const at = (h = 0) => ({ x: g.s.x + Math.sin(g.s.a) * (ROPE4 + C.SLING + h / 2), y: S.pivot + Math.cos(g.s.a) * (ROPE4 + C.SLING + h) }); g.at = at;
  g.ropeNow = () => { const l = g.lift; if (!l) return ROPE4; const low = l.y - size(l.load).h - S.pivot - C.SLING, k = l.t < 0.35 ? ease(l.t / 0.35) : 1 - ease(clamp((l.t - 0.35) / 0.35)); return ROPE4 + (Math.max(ROPE4 * 0.6, low) - ROPE4) * k; };
  const count = () => (tower ? g.stand.length : g.stand.filter((l) => l && l !== R.ELLIE).length), need = () => (tower ? g.job.n : g.job.loads.length); g.ready = () => !!g.job && g.ph === 'work' && g.touched && !g.carry && count() === need();
  /** Where a thing that stands has its foot. */
  const footOf = (load) => { const q = g.quay.indexOf(load); if (q >= 0) return { x: C.spotX(S, q), y: S.floor }; const i = g.stand.indexOf(load); return tower ? C.towerAt(S, i, g.offs[load] || 0, g.w.x) : C.deckAt(S, i, g.tilt.a); };
  g.footOf = footOf;

  // ---- the jobs
  const setOut = (job) => {
    const fill = (a) => { const q = Array(S.spots).fill(null); a.forEach((l, i) => { q[i] = l; }); return q; }; if (tower) { g.stand = [...job.start]; g.offs = Object.fromEntries(job.start.map((l, i) => [l, [0, 2, -3, 6, -5][i] || 0])); g.quay = fill(job.lot.filter((l) => !job.start.includes(l))); } else { g.stand = Array(R.PLACES).fill(null); if (job.ellie) g.stand[job.ellie.at] = R.ELLIE; g.quay = fill(job.lot); }
  };
  const begin = (job) => {
    job.lot = tower ? job.blocks.map((b) => b.id) : [...job.loads]; for (let i = job.lot.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [job.lot[i], job.lot[j]] = [job.lot[j], job.lot[i]]; } g.job = job; g.fit = null; setOut(job); if (job.ellie) job.ellie.walk = 0;
    Object.assign(g, { ph: 'work', born: g.age, tries: 0, badLine: null, ticks: 0, ck: null, shown: null, win: null, under: null, touched: !job.old, carry: null, lift: null, fall: null, goal: null, hold: null, auto: null, moves: [], moving: null, wantCheck: false, sure: false, tilt: { a: 0, v: 0 }, w: { x: 0, v: 0 } }); g.s.v = 0; g.calm = Math.max(g.calm, 0.3); say(g, job.lines[0].text); g.line = job.lines.map((l) => l.text).join(' ');
  };
  const next = () => {
    if (trialNow()) { begin(R.newJob(level, hard, -1, rnd)); return; } if (g.k >= R.JOBS) { finish(); return; }
    if (g.k === 2 && !g.told) { g.told = true; const n = TOLD[level]; g.ph = 'news'; g.news = { t: 0, ...n }; g.calm = 0.5; say(g, n.text); sfx('cutin'); return; }
    const job = R.newJob(level, hard, g.k, rnd, used); if (!tower) used.push(...job.loads); begin(job);
  };
  const finish = () => { g.ph = 'end'; g.over = true; const goal = g.right >= R.GOAL; g.result = { goal, clean: g.right === R.LIGHTS, skill: goal && g.slips <= (tower ? R.ASKEW_MOST : R.OFF_MOST) && !helper, helper }; sfx(goal ? 'fanfare' : 'pickup'); if (goal) g.fx.confetti(280, 60, 30); say(g, goal ? 'Great work! You are a real crane driver.' : 'Good try! Read slowly, and come back soon.'); };

  // ---- picking up and letting go
  const NEAR2 = tower ? 25 : 22, OVER = tower ? 30 : 22;
  /** The thing under the empty hook: on the quay, the top block of the tower, or a load on the ship. */
  const under = () => {
    const x = g.s.x; let b = null; g.quay.forEach((l, i) => { const d = Math.abs(C.spotX(S, i) - x); if (l !== null && d < NEAR2 && (!b || d < b.d)) b = { load: l, d, x: C.spotX(S, i), y: S.floor, quay: true }; }); if (b) return b;
    if (tower) { const n = g.stand.length; if (!n) return null; const l = g.stand[n - 1], p = footOf(l); return Math.abs(p.x - x) < OVER ? { load: l, x: p.x, y: p.y } : null; }
    g.stand.forEach((l, i) => { if (!l) return; const p = C.deckAt(S, i, g.tilt.a), d = Math.abs(p.x - x); if (d < OVER && (!b || d < b.d)) b = { load: l, d, x: p.x, y: p.y }; }); return b;
  };
  const changed = () => { g.touched = true; g.badLine = null; g.ticks = 0; g.sure = false; };
  const pick = () => {
    const u = under(); g.auto = null; if (!u) { tell('Drive over a load first.'); sfx('tick'); return; } if (u.load === R.ELLIE) { tell("Ellie won't move!"); sfx('step'); return; } if (!u.quay && !tower && !trialNow()) g.slips += 1; if (!u.quay) changed();
    g.lift = { t: 0, load: u.load, x0: g.s.x, x: u.x, y: u.y }; g.goal = null; g.hold = null; g.s.v = 0; sfx('swish');
  };
  const target = (x) => {
    if (x < S.edge) { let b = -1; g.quay.forEach((l, i) => { if (l === null && (b < 0 || Math.abs(C.spotX(S, i) - x) < Math.abs(C.spotX(S, b) - x))) b = i; }); return { x: C.spotX(S, b), y: S.floor, quay: b }; }
    if (tower) { if (g.stand.length >= g.job.n) return null; const off = clamp(x - S.cx, -17, 17), p = C.towerAt(S, g.stand.length, off, g.w.x); return { x: p.x, y: p.y, top: true, off }; }
    let b = -1; for (let i = 0; i < R.PLACES; i++) if (!g.stand[i] && (b < 0 || Math.abs(C.deckAt(S, i, g.tilt.a).x - x) < Math.abs(C.deckAt(S, b, g.tilt.a).x - x))) b = i; const p = C.deckAt(S, b, g.tilt.a); return { x: p.x, y: p.y, place: b };
  }; g.target = target;
  const drop = () => { const l = g.carry.load, p = at(size(l).h); if (!target(p.x)) { tell('The tower is high enough! Take a block off first.', 3.4); sfx('tick'); return; } g.goal = null; g.hold = null; g.fall = { load: l, x: p.x, y: p.y, vx: (g.s.v + g.s.w * ROPE4 * Math.cos(g.s.a)) * 0.34, vy: 0, land: null, t: 0, swing: swingOf(g.s, ROPE4), v: Math.abs(g.s.v) }; g.carry = null; sfx('swish'); };
  const act = () => { if (g.ph !== 'work' || g.lift || g.fall || g.calm > 0) return; if (g.carry) drop(); else pick(); }; g.act = act;
  /** One thing takes its new place; it is the same for the child's hand and for the crane that shows the work. */
  const put = (load, to) => { if (to.quay !== undefined) g.quay[to.quay] = load; else if (tower) { g.stand.push(load); g.offs[load] = to.off || 0; } else g.stand[to.place] = load; g.squash = { load, t: 0, k: 1 }; };
  const take = (load) => { const q = g.quay.indexOf(load); if (q >= 0) { g.quay[q] = null; return; } const i = g.stand.indexOf(load); if (i < 0) return; if (tower) g.stand.splice(i, 1); else g.stand[i] = null; };
  const landed = () => {
    const f = g.fall, to = f.land; g.fall = null; put(f.load, to); if (to.quay !== undefined) { g.fx.puff(to.x, to.y, 5, '#e8d8b8'); sfx('hit'); return; } changed();
    if (tower) { const off = to.off, far = Math.abs(off); g.w.v += off * (0.5 + g.stand.length * 0.32); g.fx.puff(to.x, to.y, 6); if (far > R.ASKEW) { if (!trialNow()) g.slips += 1; g.fx.word('Whoa!', to.x, to.y - 40, '#c0501e', 20); sfx('hit_heavy'); } else { sfx('hit'); g.fx.sparkle(to.x, to.y - 14, 8, 34); } }
    else { const rough = f.swing > R.SOFT.swing || f.v > R.SOFT.v; g.tilt.v += (to.place > 2 ? 1 : -1) * (rough ? 0.34 : 0.1); g.fx.splash(S.cx + (to.place > 2 ? 150 : -150), S.water, rough ? 14 : 6); sfx(rough ? 'splash' : 'hit'); if (rough) g.fx.word('Splash!', to.x, to.y - 60, '#1f6fae', 20); }
  };

  /** Level 4: all blocks back to the quay at once, for a child who wants to start again. */
  g.canClear = () => tower && g.ph === 'work' && !g.carry && !g.lift && !g.fall && g.stand.length > 1;
  const clearAll = () => { if (!g.canClear() || g.calm > 0) return; for (const l of [...g.stand]) { const p = footOf(l); g.fx.puff(p.x, p.y - 10, 4, '#f4e6cc'); } for (const l of g.stand.splice(0)) g.quay[g.quay.indexOf(null)] = l; changed(); g.born = g.age; g.goal = null; g.auto = null; sfx('swish'); };

  // ---- READY and SAIL
  const check = () => {
    if (g.ph !== 'work' || g.calm > 0) return; if (g.lift || g.fall) { g.wantCheck = true; return; } if (g.carry) { tell('Put this down first.'); sfx('tick'); return; }
    if (!g.touched) { tell('This tower is wrong. Read the plan first!', 3.4); sfx('tick'); return; } if (count() < need()) { tell(tower ? `The tower needs ${need()} blocks.` : 'Some loads are still on the quay.'); sfx('tick'); return; } if (!tower && !g.sure) { const [b, f] = R.sums(g.job, g.stand); if (b !== f) { g.sure = true; tell(`The ${b > f ? 'back' : 'front'} is heavier. Sail anyway? Press again.`, 5); sfx('wrong'); g.calm = 0.35; return; } }
    const res = R.check(g.job, g.stand), n = g.job.lines.length; g.ph = 'check'; g.tip = null; g.goal = g.hold = null; g.ticks = 0; g.badLine = null; g.ck = { t: 0, i: 0, res, stop: res.ok || res.line < 0 ? n : res.line }; sfx('tick');
  }; g.check = check;
  const verdict = () => {
    const { res } = g.ck, J = g.job, ok = res.ok; g.ck = null; g.ph = 'shown'; g.t2 = 0; g.badLine = ok ? null : res.line; const again2 = !ok && (g.tries === 0 || (trialNow() && g.tries < 2)), text = ok ? (trialNow() ? 'Well done! Now the real work starts.' : GOOD[level][g.k]) : res.text;
    g.shown = { ok, back: again2, text, vi: ok ? '' : again2 ? 'Con sửa lại cho đúng rồi bấm Enter lần nữa nhé.' : 'Con xem cần cẩu xếp cho đúng nhé.', read: 1.4 + text.length * 0.05, ...hold(ok ? 1.4 : 1.6, text, 8) }; if (ok) g.shown.t = Math.max(g.shown.t, 4.2); else g.shown.t = 1e9; sfx(ok ? 'correct' : 'wrong'); say(g, text); if (ok) { g.win = { t: 0 }; sfx(tower ? 'pickup' : 'cutin'); }
    if (trialNow()) { if (!ok) g.tries += 1; if (!ok && !again2) g.moves = R.mend(J, g.stand).map((m) => ({ ...m, t: 0 })); return; } const id = (q) => `${tower ? 't' : 's'}_${q}`;
    if (ok) { const n = g.tries ? 1 : 2; g.right += n; g.pts += n * 10 + (g.slips === (g.was || 0) ? 5 : 0); g.marks.push('right', n > 1 ? 'right' : 'wrong'); for (const l of J.lines) seenIds.add(id(l.kind)); }
    else { missIds.add(id(res.kind)); g.tries += 1; if (!again2) { g.marks.push('wrong', 'wrong'); g.moves = R.mend(J, g.stand).map((m) => ({ ...m, t: 0 })); } }
    if (ok || !again2) g.was = g.slips;
  };
  // ---- the crane shows the right work: one load after the other
  const startMove = (m) => { m.on = true; m.from = footOf(m.load); m.h = size(m.load).h; take(m.load); const free = g.quay.indexOf(null); m.dest = m.to === 'quay' ? { quay: free, x: C.spotX(S, free), y: S.floor } : tower ? { ...C.towerAt(S, g.stand.length), off: 0 } : { place: m.to, ...C.deckAt(S, m.to, g.tilt.a) }; };
  const endMove = (m) => { if (m.done) return; if (!m.on) startMove(m); m.done = true; put(m.load, m.dest); g.moving = null; g.fx.puff(m.dest.x, m.dest.y, 5); sfx('hit'); };
  const showMoves = (dt) => {
    const m = g.moves.find((q) => !q.done); g.moving = null; if (!m || g.t2 < g.shown.read) return; if (!g.shown.watch) { g.shown.watch = true; g.shown.text = LINES.WATCH; g.badLine = null; } if (!m.on) startMove(m); m.t += dt / 0.6; const k = ease(clamp(m.t)), high = S.pivot + C.SLING + 20 + m.h, up = Math.sin(k * Math.PI) ** 0.7; g.moving = { up: true, load: m.load, h: m.h, x: m.from.x + (m.dest.x - m.from.x) * ease(clamp(k * 1.5 - 0.25)), y: (m.from.y + (m.dest.y - m.from.y) * k) * (1 - up) + high * up }; g.s.x = g.moving.x; g.s.a = g.s.w = g.s.v = 0; if (m.t >= 1) { g.badLine = null; endMove(m); }
  };
  const leave = () => { const s = g.shown; g.shown = null; for (const m of g.moves) endMove(m); g.moves = []; g.moving = null; if (s.back) { g.ph = 'work'; return; } g.k = trialNow() ? 0 : g.k + 1; g.ph = 'start'; next(); };

  // ---- hands
  g.hear = () => { if (g.ph === 'work' && g.job) { g.line = g.job.lines.map((l) => l.text).join(' '); again(g); } else again(g); };
  // "Chưa hiểu" (ui/arcade.js): the lines of the plan
  g.whyLine = () => (g.ph === 'news' ? g.news.text : [g.shown ? g.shown.text : '', ...(g.job ? g.job.lines.map((l) => l.text) : [])]);
  g.info = () => `${trialNow() ? 'Chơi thử' : `${unit} ${Math.min(g.k + 1, R.JOBS)}/${R.JOBS}`} · ${tower ? '💡' : '🚩'} ${g.right}/${R.LIGHTS} · ${g.pts}đ`;
  const closing = () => { if (g.ph === 'end') { if (g.endT > 1.6) g.endT = 99; return true; } if (g.ph === 'news') { if (g.news.t > 1) { g.news = null; g.ph = 'start'; g.calm = 0.4; } return true; } if (g.ph === 'check') return true; if (g.shown || g.calm > 0) { skip(g); return true; } return false; };
  g.key = (code) => { if (code === 'KeyX') { clearAll(); return; } const a = DROP_KEYS.has(code), b = GO_KEYS.has(code); if ((!a && !b) || !g.clear) return; g.clear = false; if (closing()) return; if (b) check(); else act(); };
  const world = (x) => x / S.Z;
  /** A tap: the hook goes over the thing itself; a load on the quay is picked up at once when the hook is there, a load that stands already needs the button. */
  const aim = (x) => {
    x = clamp(x, 26, S.width - 26); g.auto = null; const full = g.carry || g.lift, near = (a, d) => a.filter((q) => Math.abs(q.x - x) < d).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0];
    if (!full) { const q = near(g.quay.map((l, i) => ({ l, x: C.spotX(S, i) })).filter((z) => z.l !== null), 27); if (q) { g.auto = q.l; return q.x; } if (tower) return g.stand.length && Math.abs(x - S.cx) < 50 ? footOf(g.stand[g.stand.length - 1]).x : x; const p = near(g.stand.map((l, i) => ({ l, x: C.deckAt(S, i, g.tilt.a).x })).filter((z) => z.l), 26); return p ? p.x : x; }
    if (tower) return Math.abs(x - S.cx) < 60 ? S.cx : x; const p = near(g.stand.map((l, i) => ({ l, x: C.deckAt(S, i, g.tilt.a).x })).filter((z) => !z.l), 27); return p ? p.x : x;
  };
  g.down = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.ph === 'work' && g.calm > 0 && y > C.CARD.y + C.CARD.h && y < C.PANEL) { g.hold = { x, t: 0 }; g.goal = null; return; } if (closing()) return; if (g.ph !== 'work') return;
    if (inBox(x, y, C.ACT)) { act(); return; } if (inBox(x, y, C.GO)) { check(); return; } if (tower && inBox(x, y, C.CLEAR)) { clearAll(); return; } if (y <= C.CARD.y + C.CARD.h) { const i = C.lineAt(g, x, y); if (i >= 0) { g.line = g.job.lines[i].text; again(g); } return; } if (y < C.PANEL) { g.hold = { x, t: 0 }; g.goal = null; }
  };
  g.drag = (x) => { if (g.hold) g.hold.x = x; };
  g.up = () => { const h = g.hold; g.hold = null; if (!h || h.t >= 0.24 || g.ph !== 'work') return; const x = world(h.x), u = !g.carry && !g.lift && !g.fall ? under() : null; if (u && Math.abs(u.x - x) < 27 && Math.abs(g.s.v) < 60) { act(); return; } g.goal = aim(x); };

  // ---- time (the hook goes to the middle of the load below it; not to the one that a short press has just left)
  const physics = (dt, dir) => {
    const o = { ...HANG, ...SPEED, top: 500, acc: 720, brake: 860, min: 24, max: S.width - 24 }; g.acc = Math.min(0.5, g.acc + dt); let n = 0;
    while (g.acc >= CRANE_STEP && n++ < 60) {
      g.acc -= CRANE_STEP; let want = dir; const to = dir ? null : g.hold ? world(g.hold.x) : g.goal;
      if (to !== null) { const dx = to - g.s.x; want = clamp(dx * 3.1 / o.top, -1, 1); if (g.goal !== null && !g.hold && Math.abs(dx) < 2 && Math.abs(g.s.v) < 8) g.goal = null; }
      else if (!dir && Math.abs(g.s.v) < 130) { const u = g.carry ? null : under(); if (u && !(g.leave !== null && Math.abs(u.x - g.leave) < 4)) want = clamp((u.x - g.s.x) * 5 / o.top, -0.25, 0.25); }
      craneStep(g.s, want, o, 0);
    }
  };
  const settle = (dt) => {
    // the tower swings like a stiff tree, the ship leans to its heavier end; both only show, neither can fall
    const n = Math.max(1, Math.round(dt / 0.02)), d = dt / n, [b, f] = tower || !g.job ? [0, 0] : R.sums(g.job, g.job.ellie && g.job.ellie.walk < 1 ? g.stand.map((l) => (l === R.ELLIE ? null : l)) : g.stand), q = f - b, to = q ? Math.sign(q) * Math.min(0.13, 0.022 + Math.abs(q) * 0.0013) : 0;
    for (let i = 0; i < n; i++) { g.w.v += (-90 * g.w.x - 2.6 * g.w.v) * d; g.w.x += g.w.v * d; g.tilt.v += ((to - g.tilt.a) * 16 - 2.4 * g.tilt.v) * d; g.tilt.a += g.tilt.v * d; } g.w.x = clamp(g.w.x, -2.4, 2.4);
  };
  g.update = (dt, held = new Set()) => {
    g.t += dt; g.age += dt; rest(g, dt); g.fx.update(dt); if (![...DROP_KEYS, ...GO_KEYS].some((k) => held.has(k))) g.clear = true; settle(dt); if (g.squash) { g.squash.t += dt; g.squash.k = Math.exp(-g.squash.t * 7) * Math.cos(g.squash.t * 22); } if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.bump > 0) g.bump -= dt; if (g.win) { const was = g.win.t; g.win.t += dt; if (was < 1.05 && g.win.t >= 1.05) { sfx(tower ? 'coin' : 'cutin'); if (tower) { const p = C.towerAt(S, g.stand.length); g.fx.sparkle(p.x, p.y - 20, 14, 70); } } }
    if (g.job && g.job.ellie && g.job.ellie.walk < 1 && g.ph === 'work') { const e = g.job.ellie; e.walk = Math.min(1, e.walk + dt / 1.8); if (e.walk >= 1) { g.tilt.v += e.at > 2 ? 0.5 : -0.5; g.fx.splash(S.cx + (e.at > 2 ? 150 : -150), S.water, 14); sfx('hit_heavy'); tell("Ellie won't move!", 3); } }
    if (g.ph === 'start') { next(); return; } if (g.ph === 'news') { g.news.t += dt; return; } if (g.ph === 'end') { g.endT += dt; return; }
    if (g.ph === 'check') { const c = g.ck; c.t += dt; const each = 0.42; c.i = Math.min(g.job.lines.length - 1, Math.floor(c.t / each)); const n = Math.min(c.stop, Math.floor(c.t / each)); if (n > g.ticks) { g.ticks = n; sfx('tick'); } if (c.t >= (c.stop + (c.res.ok ? 0.2 : 1)) * each) { if (c.res.ok) g.ticks = c.stop; verdict(); } return; }
    if (g.ph === 'shown') { g.t2 += dt; if (g.moves.length) { showMoves(dt); if (g.moves.every((m) => m.done) && !g.shown.show) { g.shown.show = true; g.badLine = null; g.ticks = g.job.lines.length; g.shown.text = LINES.SHOWN; g.shown.vi = 'Đây là cách xếp đúng. Con đọc lại từng câu nhé.'; say(g, LINES.SHOWN); } } if (wane(g, dt)) leave(); return; }
    const dir = (held.has('ArrowRight') || held.has('KeyD') ? 1 : 0) - (held.has('ArrowLeft') || held.has('KeyA') ? 1 : 0); if (dir) { if (!g.pushed) { const u = g.carry ? null : under(); g.leave = u && dir * (g.s.x - u.x) > -3 ? u.x : null; } g.goal = null; g.hold = null; g.auto = null; } g.pushed = !!dir; if (g.leave !== null && Math.abs(g.s.x - g.leave) > 40) g.leave = null; if (g.hold) g.hold.t += dt;
    if (g.lift) { const l = g.lift, was = l.t; l.t += dt; g.s.a *= Math.exp(-9 * dt); g.s.w *= Math.exp(-9 * dt); g.s.x = l.x0 + (l.x - l.x0) * ease(clamp(l.t / 0.3)); if (was < 0.35 && l.t >= 0.35) { g.carry = { load: l.load }; take(l.load); sfx('pickup'); } if (l.t >= 0.7) { g.lift = null; g.s = { x: l.x, v: 0, a: 0.02, w: 0 }; if (tower && l.y < S.floor - 5) g.w.v += (rnd() - 0.5) * 3; } }
    else if (!g.fall) physics(dt, dir); else { g.s.w += -(720 / ROPE4 * Math.sin(g.s.a) + 2 * g.s.w) * dt; g.s.a += g.s.w * dt; g.s.v *= Math.exp(-4 * dt); g.s.x = clamp(g.s.x + g.s.v * dt, 24, S.width - 24); }
    if (g.fall) { const f = g.fall; let left = dt; while (left > 1e-6 && g.fall) { const d = Math.min(CRANE_STEP, left); left -= d; f.t += d; if (!f.land) { f.vy += 1500 * d; f.y += f.vy * d; f.x += f.vx * d; const to = target(f.x); if (f.y >= to.y) { f.land = to; f.y = to.y; f.t = 0; } } else { const p = f.land.quay === undefined && !tower ? C.deckAt(S, f.land.place, g.tilt.a) : f.land; f.x += (p.x - f.x) * Math.min(1, d * 18); f.y = p.y; if (f.t > 0.16) landed(); } } }
    g.under = !g.carry && !g.lift && !g.fall ? under() : null; g.aimAt = -1; if (g.carry && !g.fall && !g.lift) { const to = target(at(size(g.carry.load).h).x); if (to && to.place !== undefined) g.aimAt = to.place; }
    if (g.auto !== null && g.auto !== undefined && g.under && g.under.load === g.auto && g.goal !== null && Math.abs(g.goal - g.s.x) < 9) act(); if (g.wantCheck && !g.lift && !g.fall) { g.wantCheck = false; check(); }
  };
  /** The first try only: where the hand points. */
  g.guide = () => {
    if (!trialNow() || g.ph !== 'work' || g.lift || g.fall) return null; if (g.ready() && R.check(g.job, g.stand).ok) return { go: true }; const l = g.carry ? g.carry.load : null, list = R.mend(g.job, g.stand), m = l === null ? list[0] : list.find((q) => q.load === l && q.to !== 'quay'); if (!m) return null;
    if (l === null) { const p = footOf(m.load); return { x: p.x, y: p.y - size(m.load).h - 8, there: Math.abs(p.x - g.s.x) < 16 }; } if (tower && m.to !== g.stand.length) { const p = target(20); return { x: p.x, y: p.y - 40 }; } const p = tower ? C.towerAt(S, m.to) : C.deckAt(S, m.to, g.tilt.a); return { x: p.x, y: p.y - (tower ? 30 : 8), there: Math.abs(p.x - g.s.x) < 12 && swingOf(g.s, ROPE4) < 7 };
  };
  g.done = () => (g.over && g.endT > 4 ? { id: 'crane', score: g.right, right: g.right, asked: R.TASKS, ...g.result, pts: g.pts, seen: [...seenIds], miss: [...missIds].slice(0, 6), text: tower ? `Quayside Crane: ${g.right} of ${R.LIGHTS} lights are on!` : `Quayside Crane: ${g.right} of ${R.LIGHTS} flags are up!` } : null);
  g.mask = () => levelMask(g.result); g.draw = (c, w, h, t) => { if (!g.job && g.ph !== 'end') { B.mapScene(c, t); return; } if (g.ph === 'end') { B.finish(c, g, g.endT); g.fx.draw(c); return; } C.board(c, g, g.t || t); }; g.ideaPic = (c, t) => B.IDEAS[level - 1](c, t, hard); return g;
}
export const MAP = { title: '🏗️ Quayside Crane', look: HOST_FACES.Gus, music: 'harbor', scene: (c, t) => B.mapScene(c, t) };
