// Mushroom Says, levels 4-6: the painter (the rules of play: bigGame in shroom.js; shared pictures: shroom_art.js). It keeps only the motion: g.clock,
// g.hops, g.turn and g.shown.at say when something began, so a slow picture never falls behind the rules.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { topOf, spring, goOn, glow, stepOf, BIG, SMALL } from '../art/shroom.js';
import { N, HOME, HOST, ROW, LOW, STAY, STRIP2 as STRIP, BACK2 as BACK, SAY2 as SAY, sizeOf, spot, draw1, pip, ground, choosing, halo, lights, bigCrown, slotAt, king } from './shroom_art.js';
import * as S from '../../core/deep/shroom.js';
import { sayCard, hearAt, levelEnd, levelMask, drawTiles } from '../levels.js';
import { readTime } from '../speech.js';

/** A speech bubble; when its speaker stands beside it, the tail leaves from that side (the bubble of the kit only knows up and down). */
export function cloudOf(c, x, y, w, h, tip, good) {
  if (tip[0] < x + w || tip[1] < y || tip[1] > y + h) { K.bubble(c, x, y, w, h, tip[0], tip[1], { tone: good ? 'good' : 'paper' }); return; }
  const [fill, edge] = good ? ['#e6f8de', '#2a8a3e'] : [K.PAPER || '#fffbea', '#6a4420'], m = Math.max(y + 22, Math.min(y + h - 22, tip[1] + 6)), e = x + w; K.box(c, x, y, w, h, 12, fill, edge, 2.6); K.poly(c, [[e - 2.4, m - 9], [tip[0], tip[1]], [e - 2.4, m + 9]], fill, null); K.line(c, [[e, m - 9], [tip[0], tip[1]], [e, m + 9]], edge, 2.6);
}
const FLY = 0.42, LOOKS = { Ben: 'ben', Lily: 'lily', Tom: 'tom', Zoe: 'zoe', Mia: 'mia', Clover: 'elf' }, CROWN = { x: 474, y: 501, s: 0.66 }, HERO = { ...K.LOOKS.nam, hat: 'crown', cut: 'short' };
const later = (t, from, len) => K.clamp((t - from) / len), arc = (a, b, k, high) => { const e = K.ease(k); return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - (Math.hypot(b.x - a.x, b.y - a.y) > 4 || high > 40 ? Math.sin(Math.PI * k) * high : 0) }; };

/** The king's party in the clearing: late afternoon, flags and lamps, a carpet. Stands still. */
function party(c) {
  if (P.scene(c, 'wood_eve', 0, 0, 560, 560)) return;
  const s = c.createLinearGradient(0, 0, 0, 560); s.addColorStop(0, 'rgba(86,44,132,.42)'); s.addColorStop(0.5, 'rgba(226,120,70,.16)'); s.addColorStop(1, 'rgba(70,30,90,.2)'); c.fillStyle = s; c.fillRect(0, 0, 560, 560);
  for (const [x, y] of [[8, 188], [552, 188]]) { K.line(c, [[x, y - 46], [x, 300]], K.INK, 9); K.line(c, [[x, y - 46], [x, 300]], '#a8703e', 5); K.oval(c, x, y - 48, 7, 7, '#f8c63a'); }
  K.oval(c, 474, 452, 82, 17, '#8a2038'); K.oval(c, 474, 450, 80, 15, '#c8384a', '#f8c63a', 3); K.oval(c, 474, 450, 66, 10, null, '#f2a03a', 2);
  for (const [x, y, q] of [[166, 402, 0.9], [404, 398, 0.8], [150, 446, 1], [20, 398, 0.9]]) K.flower(c, x, y, q, '#f8d060');
}
/** The king's chair, 110 x 100; its foot is at (55, 94). */
function chair(c) {
  if (P.pic(c, 'sh_chair', 55, 94)) return;
  K.shape(c, () => { c.moveTo(13, 92); c.lineTo(9, 32); c.quadraticCurveTo(55, -6, 101, 32); c.lineTo(97, 92); }, '#7a4a9a'); K.shape(c, () => { c.moveTo(20, 90); c.lineTo(17, 36); c.quadraticCurveTo(55, 6, 93, 36); c.lineTo(90, 90); }, '#a874c8', null); for (const x of [9, 101]) { K.box(c, x - 6, 30, 12, 64, 4, '#f0b83a'); K.oval(c, x, 26, 7.4, 7.4, '#ffdf72'); }
}
/** The night of the crowning. */
function night(c) {
  if (P.scene(c, 'wood_night', 0, 0, 560, 560)) return;
  const s = c.createLinearGradient(0, 0, 0, 560); s.addColorStop(0, '#1d1f56'); s.addColorStop(0.45, '#4a3a86'); s.addColorStop(0.62, 'rgba(120,70,120,.6)'); s.addColorStop(1, 'rgba(40,24,80,.42)'); c.fillStyle = s; c.fillRect(0, 0, 560, 560); K.stars(c, 560, 260, 46, 1.3); K.moon(c, 494, 62, 24);
  K.puffs(c, Array.from({ length: 13 }, (_, i) => [i * 48 - 6, 292 + K.chance(i + 7) * 14, 30 + K.chance(i) * 16]), '#2c4a5e', null); K.oval(c, 280, 462, 236, 92, 'rgba(130,200,110,.42)', null); K.poly(c, [[250, 330], [310, 330], [400, 560], [160, 560]], 'rgba(255,240,170,.2)', null);
  K.oval(c, 280, 494, 150, 26, '#8a2038'); K.oval(c, 280, 488, 148, 24, '#c8384a', '#f8c63a', 3.4); K.oval(c, 280, 488, 126, 17, null, '#f2a03a', 2);
}

/** What was wrong with her last order, for the one small line above the task: all of it, its last sentence, or a kind word. */
const hint = (line) => { if (/^What must I do with/.test(line)) return 'A job is missing: "touch" or "jump on"?'; const fits = (x) => x && x.length <= 46, last = (/[^.!?:]+[.!?]$/.exec(line) || [''])[0].trim(); return fits(line) ? line : fits(last) && /^[A-Z]/.test(last) ? last : 'Not clear yet. Try to say it another way!'; };

export function bigPainter(g) {
  const base = ground(), feast = K.layer(560, 560, party), seat = K.layer(110, 100, chair), throne = (c) => seat.draw(c, HOST.x - 55, HOST.y - 90), dark = K.layer(560, 560, night), fx = new K.Fx(), six = g.level === 6;
  const digits = K.layer(560, 28, (c) => { for (let i = 0; i < N; i++) K.keycap(c, String(i + 1), spot(i, 0).x, 13, 11.5); });
  const score = K.layer(170, 34, (c) => { K.card(c, 3, 3, 164, 26, { r: 13, lw: 2.2, lift: 2 }); K.steps(c, 17, 16, Array.from({ length: S.ROUNDS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 19, 6); });
  const state = (i) => (g.marks[i] === 'right' ? 1 : g.marks[i] ? -1 : 0), tiles = K.layer(560, 214, (c) => K.at(c, 0, -345, {}, () => drawTiles(c, g.call.tiles, g.boxes, { used: g.built, sel: g.sel, tones: (s) => (s === 'Mushroom says:' ? 'pink' : S.VERBS.includes(s) || S.ACTS.includes(s) ? 'sun' : /^(before|after|then|but|except|with|every|both|everyone|on a)/.test(s) ? 'blue' : 'cream') })));
  const A = { last: 0, tiles: '', key: null, qT: 0, from: { ...HOME }, hero: { ...HOME }, seen: 0, done: null, party: false, marks: -1, boom: 0, jewel: -1 };
  const cheer = (x, y) => { fx.sparkle(x, y, 12, 52); fx.confetti(x, y, 13, 0.8); };
  /** Where he stands after the j-th hop: on top, or beside the foot when the job is "touch". */
  const verbOf = (j) => { const q = g.q; return q.kind === 'steps' && q.parts[j] ? q.parts[j].verb : q.verb; }, stand = (j) => { const i = g.hops[j].i, m = g.q.row[i], p = spot(i, ROW); return verbOf(j) === 'jump on' ? { x: p.x - (animalAt(i) ? 13 : 0), y: p.y - topOf(sizeOf(m)) + 5 } : { x: p.x - 29, y: p.y + 24 }; };
  /** Which animal sits on mushroom i now ('' while it is in the air). */
  const animalAt = (i) => { const u = g.turn, m = g.q.row[i]; if (!u || u.type === 'sneeze') return m.animal; const t = g.clock - u.t; if (u.type === 'hop') return i === u.from ? (t < 0.1 ? m.animal : '') : i === u.to ? (t > 0.95 ? u.animal : '') : m.animal; if (u.type === 'come') return i === u.at && t < 1 ? '' : m.animal; return m.animal; };
  const topAt = (i) => { const p = spot(i, ROW); return { x: p.x, y: p.y - topOf(sizeOf(g.q.row[i])) + 4 }; };
  /** The animal that is on its way. */
  function traveller(c, t) {
    const u = g.turn; if (!u || u.type === 'sneeze') return; const s = g.clock - u.t, k = later(s, 0.1, 0.85); if (s < 0.1 && u.type === 'hop' || s > 0.95 && u.type !== 'go' || k >= 1) return; const out = { x: 604, y: 214 }, a = u.type === 'hop' ? topAt(u.from) : u.type === 'come' ? out : topAt(u.at), b = u.type === 'hop' ? topAt(u.to) : u.type === 'come' ? topAt(u.at) : { x: -50, y: 210 }, top = Math.max(10, Math.min(a.y, b.y) - 180), p = arc(a, b, k, Math.min(62, top));
    K.animal(c, u.animal, p.x, p.y, 42, { t: t * 2, shade: false, mood: 'happy', flip: b.x < a.x }); if (u.type !== 'go') for (let i = 1; i < 4; i++) { const q = arc(a, b, Math.max(0, k - i * 0.07), Math.min(62, top)); K.oval(c, q.x, q.y - 14, 4 - i, 4 - i, 'rgba(255,255,255,.8)', null); }
  }
  function follow(dt) {
    A.qT += dt; fx.update(dt); const key = g.phase === 'call' ? g.call : g.step; if (key !== A.key) { A.key = key; A.qT = 0; A.from = { ...A.hero, r: 0 }; A.seen = 0; A.party = false; fx.list.length = 0; }
    if (g.turn && g.turn !== A.turned) { A.turned = g.turn; A.qT = 0; if (g.turn.type === 'sneeze') { fx.puff(HOST.x - 40, HOST.y - 46, 16, '#ffffff', 90); for (let i = 0; i < N; i++) fx.puff(spot(i, 0).x, ROW - 30, 5, '#fff6d8', 40); } if (!g.hops.length) A.from = { ...HOME }; }
    if (g.phase !== 'hear' || !g.q) return; const h = A.hero, sh = g.shown; h.r = 0; h.air = false; h.on = false; let j = g.hops.length - 1; while (j >= 0 && g.hops[j].t > g.clock) j -= 1;
    if (j < 0) { const k = later(A.qT, 0, FLY), p = arc(A.from, HOME, k, 60); h.x = p.x; h.y = p.y; h.air = k < 1 && Math.abs(A.from.x - HOME.x) > 6; if (sh && sh.ok && !A.party) { A.party = true; cheer(HOME.x, HOME.y - 92); } return; }
    const k = later(g.clock, g.hops[j].t, FLY), p = arc(j ? stand(j - 1) : HOME, stand(j), k, verbOf(j) === 'jump on' ? 74 : 34); h.x = p.x; h.y = p.y; h.air = k < 1; h.on = k >= 1; h.at = g.hops[j].i; h.j = j;
    if (k >= 1 && A.seen <= j) { A.seen = j + 1; const q = topAt(h.at); fx.puff(q.x, q.y, 6, '#ffffff', 24); } if (h.on && verbOf(j) === 'jump on') h.y += topOf(sizeOf(g.q.row[h.at])) * spring(g.clock - g.hops[j].t - FLY);
    if (sh && sh.ok && !A.party) { A.party = true; cheer(topAt(h.at).x, topAt(h.at).y - 28); }
    if (sh && sh.bad >= 0) {      // the wrong mushroom sneezes: up he goes, round and round, and home
      const u = later(g.clock, sh.at + 0.3, 0.95); if (u > 0) { if (!A.party) { A.party = true; fx.puff(topAt(h.at).x, topAt(h.at).y, 14, '#fff2b0', 46); } const b = stand(j); h.x = b.x + (HOME.x - b.x) * u; h.y = b.y + (HOME.y - b.y) * u - Math.sin(Math.PI * u) * 150; h.r = u < 1 ? u * Math.PI * 4 : 0; h.air = u < 1; h.on = false; h.home = u >= 1; } }
  }
  /** The right answer beside her own: of several right sets the one that is nearest to it. */
  const rightOne = () => { const q = g.q, l = g.shown.list; if (!q.says) return []; if (q.kind === 'steps') return q.path; return [...q.good].sort((a, b) => b.filter((x) => l.includes(x)).length - a.filter((x) => l.includes(x)).length)[0]; };
  function drawRow(c, t) {
    const sh = g.shown, q = g.q, u = g.turn, right = sh ? rightOne() : [], since = sh ? g.clock - sh.at : 0, morph = u && u.type === 'sneeze' ? g.clock - u.t : 9;
    q.row.forEach((m, i) => {
      const p = spot(i, ROW), z = sizeOf(m), mine = g.list.includes(i), lost = sh && sh.bad >= 0 && sh.list[sh.bad] === i, hop = g.hops.reduce((a, h) => (h.i === i && h.t + FLY <= g.clock ? h.t + FLY : a), -9), show = sh && !sh.ok && right.includes(i) && since > 0.5, giggle = sh && !sh.ok && !q.says;
      if (show) glow(c, p.x - 44, p.y - topOf(z) - 8, 88, topOf(z) + 20, t); else if (mine && !sh && g.many) halo(c, p.x, p.y + 1, m.size === 'big' ? 1 : 0.74, t); const old = morph < 0.55, who = { ...(old ? u.was[i] : m), animal: animalAt(i) }, s = old ? 1 - later(morph, 0.35, 0.2) * 0.4 : morph < 0.95 ? 0.6 + 0.4 * K.pop(later(morph, 0.55, 0.4)) : 1;
      K.at(c, p.x, p.y, { s, sx: old && morph > 0 ? 1 + Math.sin(morph * 40) * 0.05 : 1 }, () => draw1(c, who, 0, 0, { t, i, mood: old ? 'oh' : giggle || sh && sh.ok && right.includes(i) ? 'glad' : lost ? 'oh' : mine ? 'glad' : '', sq: spring(g.clock - hop) || (giggle ? Math.abs(Math.sin(since * 11 + i)) * 0.05 : 0), dx: lost && since < 0.6 ? K.shake(since / 0.6, 5) : 0, side: mine && A.hero.at === i && A.hero.on && verbOf(A.hero.j) === 'jump on' && who.animal ? 1 : 0, sad: lost }));
    });
    traveller(c, t);
  }
  /** The numbers of the chosen mushrooms; afterwards ticks and crosses, and the right way in green. */
  function badges(c, t) {
    const sh = g.shown, q = g.q, list = sh ? sh.list : g.list, since = sh ? g.clock - sh.at : 0; if (!sh) { list.forEach((i, k) => { K.badge(c, k + 1, spot(i, 0).x + (list.lastIndexOf(i) !== k ? 6 : 33), ROW - 16, 14, K.C.orange); }); return; }
    const k = later(since, 0.1, 0.3); if (k <= 0) return; const good = rightOne(), order = q.kind === 'steps' && good.length > 1; if (sh.ok) { list.forEach((i, n) => { const x = spot(i, 0).x + (list.lastIndexOf(i) !== n ? 6 : 33); if (order) K.badge(c, n + 1, x, ROW - 16, 14, K.C.good); else K.tick(c, x, ROW - 17, 14, true, k); }); return; }
    if (sh.bad >= 0) K.cross(c, spot(sh.list[sh.bad], 0).x + 33, ROW - 46, 14, true, k); if (since > 0.5) good.forEach((i, n) => { const x = spot(i, 0).x + (good.lastIndexOf(i) !== n ? 6 : 33); if (order) K.badge(c, n + 1, x, ROW - 16, 14, K.C.good); else K.tick(c, x, ROW - 17, 14, true, later(since, 0.5, 0.3)); });
  }
  const says = (c, x, y, w, h, tip, line, good, k, o = {}) => K.at(c, tip[0], tip[1], { s: Math.max(0.05, K.pop(k)) }, () => K.at(c, -tip[0], -tip[1], {}, () => { cloudOf(c, x, y, w, h, tip, good); K.para(c, line, x + 10, y + 3, w - 20, (o.vi ? h - 24 : h) - 6, { max: 20, min: 15, col: good ? '#145a28' : K.TEXT, ...o }); if (o.vi) K.label(c, o.vi, x + w / 2, y + h - 15, 14.5, K.SOFT, { weight: 700, max: w - 16 }); }));
  /** The crown of level 6 with the jewels she has won back; a new one flies in. */
  function crownBox(c, t) {
    const n = g.marks.length, sh = g.shown, fresh = sh && sh.counts && sh.ok ? n - 1 : -1, u = fresh >= 0 ? later(g.clock, sh.at + (sh.walk || 0) + 0.35, 0.7) : 1; if (P.has('sh_cushion')) { K.shadow(c, 474, 550, 60, 6, 0.3); P.pic(c, 'sh_cushion', 474, 536, 0.96); K.oval(c, 474, 526, 30, 4, 'rgba(50,20,80,.4)', null); } else K.shape(c, () => { c.moveTo(418, 540); c.quadraticCurveTo(410, 516, 432, 518); c.quadraticCurveTo(474, 528, 516, 518); c.quadraticCurveTo(538, 516, 530, 540); c.quadraticCurveTo(474, 552, 418, 540); }, '#7a4a9a'); bigCrown(c, CROWN.x, CROWN.y, CROWN.s, (i) => (i === fresh && u < 1 ? 0 : state(i)), t);
    if (fresh >= 0 && u < 1 && u > 0) { const [a, b] = slotAt(fresh, CROWN.x, CROWN.y, CROWN.s), p = arc({ x: 300, y: 330 }, { x: a, y: b }, u, 70); K.star(c, p.x, p.y, 22, 'rgba(255,250,190,.8)', null, 1, 8, 0.4, t * 3); K.item(c, 'gem', p.x, p.y, 26); } if (fresh >= 0 && u >= 1 && A.jewel !== n) { A.jewel = n; const [a, b] = slotAt(fresh, CROWN.x, CROWN.y, CROWN.s); fx.sparkle(a, b, 8, 30); }
  }
  /** Two friends in the front who clap or sigh. */
  function fans(c, t) { const sh = g.shown, mood = sh ? (sh.ok ? 'glad' : 'sorry') : 'happy', arm = sh && sh.ok ? 'up' : 'down'; [['ben', 26, 66], ['mia', 132, 64]].forEach(([n, x, h], i) => !sh ? K.at(c, x, 552, { sy: 1 + Math.sin(t * 2.2 + i * 2) * 0.012 }, () => K.stampPerson(c, n, 0, 0, h, { mood, arm })) : K.person(c, n, x, 552, h, { t: t + i * 0.7, mood, arm, hop: sh && sh.ok ? Math.abs(Math.sin(t * 7 + i)) * 0.24 : 0 })); }
  function hearing(c, t) {
    const q = g.q, sh = g.shown, h = A.hero, talk = !sh && !g.notice && A.qT < Math.max(1.6, readTime(q.text)), note = g.step.trial ? 'Just a try, no points. Listen…' : g.step.echo ? 'Now it is a real order!' : g.step.bonus ? 'A bonus order: extra points!' : g.step.extra ? 'Once more! Listen…' : g.step.king ? "The king's great order: three jobs!" : six ? 'Clover reads the order…' : 'Listen…', since = sh ? g.clock - sh.at : 0, sneeze = g.turn && g.turn.type === 'sneeze' ? g.clock - g.turn.t : 9;
    if (six) { throne(c); king(c, HOST.x, HOST.y + 5, 86, { t, mood: sh ? (sh.ok ? 'glad' : 'sad') : g.notice ? 'talk' : 'happy', arm: sh && sh.ok ? 'up' : 'down', sneeze: later(sneeze, 0, 0.7) }); fans(c, t); } else K.person(c, 'elf', HOST.x, HOST.y, 84, { t, flip: true, mood: sh ? (sh.ok ? 'glad' : 'calm') : talk || g.notice ? 'talk' : 'happy', arm: g.notice && !sh ? 'point' : !sh ? 'hold' : sh.ok ? 'up' : 'hips' });
    if (!h.air && !h.on) K.shadow(c, h.x, h.y, 18, 4, 0.2); const home = Math.abs(h.x - HOME.x) < 4, on = h.on || h.air, touch = h.on && verbOf(h.j) === 'touch';
    K.at(c, h.x, h.y - 38, { r: h.r || 0 }, () => K.person(c, 'nam', 0, 38, on ? (h.on && !touch ? 62 : 70) : 78, { t, shade: false, mood: !sh ? (on ? 'glad' : 'happy') : sh.ok ? 'glad' : since > 0.2 ? 'sorry' : 'happy', arm: h.air ? 'up' : touch ? 'point' : on ? 'up' : !sh ? 'down' : sh.ok ? 'stop' : home ? 'cover' : 'down', hop: sh && sh.ok && h.on && !touch ? Math.abs(Math.sin(since * 8)) * 0.2 : 0 }));
    badges(c, t); fx.draw(c); if (sh) says(c, 148, 372, 262, 74, [six ? 434 : 442, 410], sh.line, sh.ok, since / 0.25); else if (g.notice) says(c, 148, 366, 262, 82, [six ? 434 : 442, 410], g.notice, false, later(g.clock - g.turn.t, 0.15, 0.25), { max: 18, vi: 'Lệnh vẫn thế, con chọn lại nhé!' });
    digits.draw(c, 0, ROW + 10); sayCard(c, 14, 8, 532, 126, q.text, { look: 'elf', name: note, t, talk, mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', right: 58, max: 23, min: 16, marks: sh && !sh.ok ? [sh.why.mark] : g.helper && !sh ? S.bigMarks(q) : [], style: sh ? 'glow' : 'line' });
    const n = g.list.length, stay = !g.many || !(sh ? sh.list.length : n), good = sh && sh.ok && stay, bad = sh && !sh.ok && stay && !g.list.length; if (stay) K.button(c, STAY, 'Stay still', { key: '0', px: 21, state: good && !g.list.length ? 'right' : bad ? 'wrong' : g.lock > 0 ? 'off' : 'normal', k: sh ? later(since, 0, 0.5) : 1, iconW: 34, icon: (d, x, y) => K.stampPerson(d, 'nam', x + 2, y + 19, 38, { arm: 'stop', mood: 'calm' }) });
    else K.button(c, STAY, 'Go!', { key: 'Space', tone: 'green', px: 25, state: sh ? (sh.ok ? 'right' : 'wrong') : g.going ? 'pressed' : 'normal', k: sh ? later(since, 0, 0.5) : 1 }), K.badge(c, n, STAY.x + 34, STAY.y + 25, 16, K.C.orange);
    if (!sh && !g.going && g.quiet <= 0 && g.lock <= 0) K.timeBar(c, six ? 168 : 24, 540, six ? 232 : 512, g.left / g.limit, { t, h: 12 });
  }
  // ---- her own orders: LOW is the row, the tiles are below
  function calling(c, t) {
    const q = g.call, sh = g.shown, res = g.res, ring = q.kind === 'ring', since = sh ? g.clock - sh.at : 0, arrived = sh ? since >= sh.walk : false, name = !sh && g.tries ? hint(res.line) : ring ? 'King Mushroom: your turn!' : 'Your turn!', marked = q.kind === 'two' ? q.path : q.stars, acts = sh && res.acts && since > 0.25 ? res.hits : [];
    q.row.forEach((m, i) => {
      const x = spot(i, 0).x, z = sizeOf(m), k = marked.indexOf(i), s = 1 + Math.sin(t * 4) * 0.03, act = acts.includes(i), hot = !ring && act && since > acts.indexOf(i) * 0.52 + 0.42; if (k >= 0) { const top = ring ? 176 : 132; K.box(c, x - 44 * s, LOW - top, 88 * s, top + 10, 16, 'rgba(255,240,150,.5)', '#ffffff', 4); K.box(c, x - 44 * s, LOW - top, 88 * s, top + 10, 16, null, '#e08a1c', 2.4); }
      draw1(c, m, x, LOW, { t, i, mood: hot || act && ring ? 'glad' : '', sq: hot ? spring(since - acts.indexOf(i) * 0.52 - 0.42) : 0 });
      if (ring) { const f = q.friends[i], v = act ? res.acts : '', stop = sh && !acts.length; K.person(c, LOOKS[f], x + (v === 'dance' ? Math.sin(t * 8 + i) * 4 : 0), LOW - topOf(z) + (v === 'sit down' ? 13 : 7), 46, { t: t + i * 0.6, shade: false, mood: v ? 'glad' : stop ? 'calm' : 'happy', arm: v === 'sit down' ? 'hold' : v ? 'up' : stop ? 'hips' : 'down', sit: v === 'sit down', lean: v === 'dance' ? Math.sin(t * 8 + i) * 0.2 : 0, hop: v === 'jump' ? Math.abs(Math.sin(since * 7)) * 0.62 : v === 'dance' ? Math.abs(Math.sin(t * 8 + i)) * 0.12 : 0 }); K.box(c, x - 31, LOW - 3, 62, 21, 7, '#fffbea', '#6a4420', 2); K.label(c, f, x, LOW + 8, 15, K.TEXT); if (k >= 0) K.star(c, x + 34, LOW - 20, 13 + Math.sin(t * 4), K.C.yellow, K.INK, 2.6); }
      else if (k >= 0) { K.star(c, x, LOW + 13, 17 + Math.sin(t * 4), K.C.yellow, K.INK, 2.6); if (q.kind === 'two') K.label(c, String(k + 1), x, LOW + 15, 16, K.TEXT); }
    });
    let spoken = null; if (sh) {
      const hits = res.hits || [], home = { x: 60, y: 476 }, crowded = res.err === 'many' || res.err === 'both'; if (ring) { const l = acts.length ? acts : [0, 1, 2, 3, 4, 5], i = l[Math.floor(l.length / 2)]; spoken = [K.clamp(spot(i, 0).x, 46, 366), 352, 'ring']; if (arrived && res.ok && !A.party) { A.party = true; for (const j of acts) fx.sparkle(spot(j, 0).x, 128, 7, 40); fx.confetti(280, 150, 24, 0.9); } }
      else {
        let p = home, high = false; const place = (i, j) => { const m = q.row[i], v = Array.isArray(res.acts) ? res.acts[j] : res.acts; return v === 'touch' ? { x: spot(i, 0).x - 30, y: LOW + 24 } : { x: spot(i, 0).x - (m.animal ? 12 : 0), y: LOW - topOf(sizeOf(m)) + 6, top: true }; };
        if (crowded) { p = arc(home, { x: hits.reduce((a, i) => a + spot(i, 0).x, 0) / (hits.length || 1), y: LOW + 26 }, later(since, 0.1, 0.5), 60); for (const i of hits) K.at(c, spot(i, 0).x, LOW - topOf(sizeOf(q.row[i])) - (q.row[i].animal ? 40 : 14), { s: K.pop(later(since, 0.4, 0.3)) + 0.01 }, () => K.badge(c, '?', 0, 0, 14, K.C.orange)); }
        else if (acts.length) { const j = Math.min(acts.length - 1, Math.floor(Math.max(0, since) / 0.52)), b = place(acts[j], j); p = arc(j ? place(acts[j - 1], j - 1) : home, b, later(since, j * 0.52, FLY), 56); high = b.top; for (let k = 0; k <= j; k++) if (since > k * 0.52 + 0.4) K.badge(c, k + 1, spot(acts[k], 0).x + 33, LOW - 22, 13, sh.ok ? K.C.good : K.C.orange); if (arrived && !A.party) { A.party = true; if (res.ok) cheer(p.x, p.y - 26); else fx.puff(p.x, p.y, 7, '#ffffff', 26); } }
        const away = p !== home, mood = arrived ? (res.ok ? (q.trick ? 'oh' : 'glad') : 'talk') : 'happy', tall = away ? (high ? 56 : 66) : 82; if (q.trick) pip(c, p.x, p.y, tall * 0.9, { t, mood: mood === 'talk' ? 'happy' : mood, up: away }); else K.person(c, 'elf', p.x, p.y, tall, { t, mood, shade: !away, arm: !arrived ? 'up' : res.ok ? 'up' : crowded ? 'think' : away ? 'cover' : 'hips', hop: res.ok && arrived ? Math.abs(Math.sin(since * 8)) * 0.18 : 0 }); spoken = away ? [K.clamp(p.x, 186, 526), 352] : [98, 430, true];
      } fx.draw(c);
    }
    sayCard(c, 14, 6, 532, 80, q.ask, { look: ring ? '' : 'elf', name, t, talk: !sh && A.qT < 2.4, right: 58, max: 19, min: 15, marks: [q.use ? `"${q.use}"` : q.verb, ...(q.trick ? ['must not'] : [])], style: 'line' }); const low = !sh && g.boxes[g.boxes.length - 1].row > 2, lead = !ring ? '' : sh ? 'throne' : low ? '' : 'corner';
    if (lead === 'throne') { throne(c); K.person(c, HERO, HOST.x, HOST.y + 3, 84, { t, mood: arrived && res.ok ? 'glad' : 'happy', arm: arrived && res.ok ? 'up' : 'point', flip: true }); king(c, 74, 546, 88, { t, bare: true, mood: arrived ? (res.ok ? 'glad' : 'sad') : 'happy', arm: arrived && res.ok ? 'up' : 'down' }); } if (lead === 'corner') { K.person(c, HERO, 506, 553, 56, { t, flip: true, mood: 'happy', arm: 'think' }); king(c, 54, 554, 60, { t, bare: true, arm: 'give', mood: A.qT < 2.4 ? 'talk' : 'happy' }); }
    const words = S.write(q, g.built.map((i) => q.tiles[i])); K.box(c, STRIP.x, STRIP.y, sh ? 532 : STRIP.w, STRIP.h, 10, '#fffdf2', sh && arrived ? (sh.ok ? K.C.good : K.C.bad) : '#6a4420', 2.8); if (words) K.para(c, words, STRIP.x + 10, STRIP.y + 1, sh ? 512 : STRIP.w - 18, STRIP.h - 2, { max: 21, min: 15, align: 'left' }); else K.label(c, 'Chạm vào chữ bên dưới để ghép lệnh', STRIP.x + 14, STRIP.y + STRIP.h / 2, 16, K.SOFT, { align: 'left', weight: 700, max: STRIP.w - 26 });
    if (!sh) { K.button(c, BACK, '', { tone: 'cream', state: g.built.length ? 'normal' : 'off', icon: (d) => K.arrow(d, 0, -2, 14, 'left', g.built.length ? K.C.orange : '#cfc4a4', g.built.length ? K.INK : '#a89c80') }); K.button(c, SAY, 'Say it!', { key: 'Space', tone: 'green', px: 21, state: g.built.length > 2 ? 'normal' : 'off' }); const is = `${g.at}|${g.sel}|${g.built}`; if (is !== A.tiles) { A.tiles = is; tiles.redraw(); } tiles.draw(c, 0, 345); if (g.left < 25) K.timeBar(c, ring ? 110 : 24, 552, ring ? 340 : 512, g.left / 25, { t, h: 9 }); return; }
    if (!arrived) return; says(c, ring ? 20 : spoken[2] ? 106 : 176, 356, ring ? 372 : spoken[2] ? 438 : 368, 62, spoken, res.line, res.ok, (since - sh.walk) / 0.25);
    if (g.model) { const x = ring ? 126 : 130, w = ring ? 280 : 414; K.card(c, x, 436, w, ring ? 100 : 82, { tone: 'good' }); K.label(c, 'You can say:', x + 16, 452, 15, '#2a6a34', { align: 'left' }); K.para(c, q.model, x + 16, 460, w - 30, ring ? 72 : 54, { max: 20, min: 15, align: 'left' }); } else if (!res.ok) K.label(c, 'Con sửa lại lệnh nhé: các chữ vẫn còn đó.', ring ? 208 : 346, 444, 16, '#24401a', { halo: '#eaffd8', max: 380 });
  }
  // ---- the end
  /** Level 6: night, everybody is there; the jewels light up in the big crown, and when there are enough of them it comes down on her head. */
  function crowning(c, t, dt) {
    const u = g.endT, win = g.result.goal, won = g.marks.filter((m) => m === 'right').length, down = win ? later(u, 2.3, 0.7) : 0, on = win && down >= 1, step = Math.floor(u / 0.26); dark.draw(c); lights(c, 560, 150, 26, t);
    if (on) { A.boom -= dt; if (A.boom <= 0) { A.boom = 0.5; const x = 60 + fx.rnd() * 440, y = 60 + fx.rnd() * 130; fx.sparkle(x, y, 12, 74, ['#ffd84a', '#ff8ab0', '#8adcff', '#b8f08a'][Math.floor(fx.rnd() * 4)]); } if (!A.party) { A.party = true; fx.confetti(280, 300, 40, 1.3); } } fx.draw(c);
    const list = [['red', 'big', 'Lily'], ['yellow', 'small', 'Ben'], ['blue', 'small', 'Zoe'], ['purple', 'big', 'Tom']]; list.forEach(([colour, size, f], i) => { const x = [50, 132, 428, 510][i], y = 462, z = size === 'big' ? BIG : SMALL, w = t * 6 + i * 1.3; draw1(c, { colour, size, animal: '' }, x, y, { t, i, mood: 'glad' }); K.person(c, LOOKS[f], x + (on ? Math.sin(w) * 4 : 0), y - topOf(z) + 7, 54, { t: t + i, shade: false, mood: 'glad', arm: on ? 'up' : 'hold', lean: on ? Math.sin(w) * 0.16 : 0, hop: on ? Math.abs(Math.sin(w)) * 0.3 : 0 }); });
    K.person(c, 'elf', 192, 512, 92, { t, mood: 'glad', arm: on ? 'up' : 'hold' }); king(c, 376, 512, 104, { t, mood: win ? 'glad' : 'happy', arm: on ? 'up' : 'give', bare: true }); K.animal(c, 'frog', 100, 536, 40, { t, hop: on ? Math.abs(Math.sin(t * 6)) * 0.5 : 0 }); K.animal(c, 'snail', 462, 540, 40, { t }); K.animal(c, 'butterfly', 90 + Math.sin(t) * 26, 300 + Math.cos(t * 1.7) * 10, 34, { t });
    K.person(c, on ? HERO : 'nam', 280, 512, 108, { t, mood: 'glad', arm: on ? 'up' : win ? 'hold' : 'wave', hop: on ? Math.abs(Math.sin(t * 5)) * 0.14 : 0 });
    if (!on) { const k = K.ease(down), y = 236 + (392 - 236) * k, s = 1.5 - k * 1.05; if (!g.card2) { for (const r of [1, 0.84, 0.68]) K.oval(c, 280, y, 104 * s * r, 82 * s * r, 'rgba(255,244,190,.12)', null); bigCrown(c, 280, y, s, (i) => (i >= step ? 0 : state(i)), t); } }
    if (!g.card2) { K.ribbon(c, on ? 'The crown is yours!' : `${Math.min(won, g.marks.slice(0, step).filter((m) => m === 'right').length)} / ${S.ROUNDS} jewels`, 280, 62, { px: 30, col: on ? K.C.good : K.C.orange }); if (u > 2.3 && !win) says(c, 156, 304, 248, 78, [372, 412], g.endLine(), false, (u - 2.3) / 0.3); }
  }
  function ending(c, t, dt) {
    const win = g.result.goal; if (six) crowning(c, t, dt); if (six && !g.card2) return; levelEnd(c, g.levelRow, { title: `${g.right} / ${S.ROUNDS}`, line: g.endLine(), mask: levelMask(g.result), pts: g.pts, k: (g.cardT || 0) / 0.35, t }); if (six) return;
    const mood = win ? 'glad' : 'happy', arm = win ? 'up' : 'wave'; [['red', 'big', 'frog'], ['yellow', 'small', ''], ['blue', 'small', ''], ['purple', 'big', 'ladybird']].forEach(([colour, size, animal], i) => draw1(c, { colour, size, animal }, [50, 122, 438, 510][i], 474, { t, i, mood: win ? 'glad' : 'happy' })); K.person(c, 'nam', 212, 480, 94, { t, mood, arm }); K.person(c, 'elf', 348, 480, 100, { t, flip: true, mood, arm });
  }
  return (c, t) => {
    const dt = stepOf(A, t); if (g.over && six) { follow(dt); base(c, t); ending(c, t, dt); return; } base(c, t); if (six) { feast.draw(c); if (g.phase !== 'call') lights(c, 560, 142, 26, t); } if (g.phase === 'start') return; follow(dt); if (g.over) { ending(c, t, dt); fx.draw(c); return; }
    if (g.phase === 'hear') { drawRow(c, t); hearing(c, t); } else if (g.phase === 'pick') { if (six) king(c, 410, 382, 92, { t }); choosing(c, t, g, A.qT < 2.2); fx.draw(c); } else calling(c, t);
    if (g.shown && g.gain && (g.phase === 'hear' || g.clock - g.shown.at > g.shown.walk)) { const b = g.phase === 'hear' ? [148, 438] : g.call.kind === 'ring' ? [536, 372] : [180, 360]; K.at(c, b[0], b[1], { s: Math.max(0.05, K.pop(later(g.clock - g.shown.at - (g.shown.walk || 0), 0.3, 0.3))) }, () => K.badge(c, `+${g.gain}`, 0, 0, 19, K.C.good)); }
    if (g.phase !== 'call') { if (six) { if (g.phase === 'pick') K.at(c, 480, 556, { s: 0.8 }, () => K.at(c, -480, -552, {}, () => crownBox(c, t))); else crownBox(c, t); fx.draw(c); } else { if (A.marks !== g.marks.length) { A.marks = g.marks.length; score.redraw(); } score.draw(c, 392, 470); } } hearAt(c); goOn(c, g);
  };
}
