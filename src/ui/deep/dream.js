// (22/12, turn 141) Dream Weaver, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.7). Rules and stories: core/deep/dream.js, pictures:
// ui/deep/dream_art.js, the night sky and the open book: ui/art/story.js. deepGame keeps the rules of play, painter(g) draws them.
// Nothing here has a clock: a story is read at the child's own speed. A wrong thread becomes a ball of wool for Nell's kitten.
import * as K from '../art/kit.js';
import { dreamArt } from '../art/story.js';
import { skipNote } from '../art/rescue.js';
import { SCENES, SIGNS, PICTURE, plain, wool, doorway, ELLA } from './dream_art.js';
import * as D from '../../core/deep/dream.js';
import { Again, pickFresh } from '../../core/levels.js';
import { richText, hearAt, levelEnd, levelMask, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const KIND = ['next', 'order', 'link'], LEFT = { x: 34, w: 248, top: 60 }, PIC = { x: 311, y: 60, ...PICTURE };
const SEW = { x: 52, y: 284, w: 212, h: 46 }, DOORS = [{ x: 14, y: 348, w: 216, h: 204 }, { x: 238, y: 348, w: 216, h: 204 }], NEXT = { x: 352, y: 488, w: 180, h: 56 };
const BOOK = { x: 66, y: 494, w: 208, h: 54 }, DONE = { x: 288, y: 494, w: 208, h: 54 }, PREV = { x: 352, y: 420, w: 84, h: 52 }, FWD = { x: 448, y: 420, w: 84, h: 52 }, WAIT = 25;
/** The strips and scraps: three or four, one under the other. */
export const strip = (i, n) => (n > 3 ? { x: 14, y: 346 + i * 52, w: 440, h: 48 } : { x: 14, y: 348 + i * 68, w: 440, h: 60 });
/** The joining words. */
export const bead = (i, n) => { const w = (532 - (n - 1) * 6) / n; return { x: 14 + i * (w + 6), y: 476, w, h: 62 }; };

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = D.LEVELS[level - 1], own = KIND[level - 1], tales = pickFresh(D.storiesOf(level, grade), D.STORIES, { seen: (st && st.seen) || [], miss: [] }, rnd);
  const steps = [...(first ? [{ kind: 'mini', trial: true }] : []), ...tales.flatMap((s, nth) => [{ kind: 'story', s }, ...D.stepsOf(level, nth), { kind: 'tale' }])];
  const g = { title: '🌙 Dream Weaver', help: ['Chọn dải chữ viết tiếp câu chuyện (bấm vào dải, hoặc phím 1–4). Giữa truyện con tự chọn cửa. Bấm R: nghe lại. ', 'Bấm các mảnh giấy (phím 1–4) theo đúng thứ tự, rồi bấm Sew it! (Space). Bấm lại mảnh đã chọn để gỡ ra. Có mảnh không thuộc trang này! ', 'Chọn từ nối cho hai nửa câu (phím 1–4, Backspace: gỡ ra). Giữa truyện con tự chọn từ nối, đoạn sau phải hợp với từ đó. '][level - 1] + prizeNote('dream', guest), music: 'lofi', learn: 'reading', tap: true, look: 'weaver', hostName: 'Nell',
    levelRow: row, phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, streak: 0, marks: [], s: null, br: -1, page: [], stage: 0, q: null, picks: [], tries: 0, shown: null, balls: 0, skills: 0, endT: 0, over: false, helper, calm: 0, held: 0, book: D.bookOf(st), fresh: false, reading: -1, turned: 0 };
  const back = new Again(2), seen = [], used = []; if (st && Array.isArray(st.miss) && st.miss.includes(own)) back.missed(-2, own, own);      // what went wrong last time comes back once
  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.calm = 0.5; g.gain = 0; g.picks = []; g.tries = 0;
    if ((g.at >= steps.length || steps[g.at].kind === 'story') && !(g.step && g.step.extra)) { const once = back.due(g.n); if (once) { g.step = { kind: 'mini', extra: true, id: once.id }; mini(); return; } }
    g.step = steps[g.at]; if (!g.step) { g.phase = 'over'; g.over = true; g.q = null; g.result = outcome(); return; } g.at += 1; const { kind } = g.step;
    if (kind === 'mini') { mini(); return; } if (kind === 'story') { const s = g.step.s; g.s = s; g.br = -1; g.mini = ''; g.turned += 1; seen.push(s.id); g.page = D.given(level) ? [s.l[0]] : []; g.stage = g.page.length; if (g.page.length) say(g, s.l[0]); next(); return; }
    if (kind === 'tale') { const id = D.endingId(g.s, g.br); g.fresh = !g.book.includes(id); g.book = D.addEnding(g.book, id); g.phase = 'tale'; g.q = null; g.held = 0; g.line = D.whole(g.s, g.br).join(' '); return; }
    if (kind === 'fork') { g.phase = 'fork'; g.q = null; say(g, level < 3 ? 'You choose! Where does the story go now?' : 'You choose the word! Where does the story go now?'); return; }
    g.phase = kind; g.q = kind === 'next' ? D.makeNext(g.s, g.step.k, g.br, rnd) : kind === 'order' ? D.makeOrder(g.s, g.step.page, g.br, g.step.odd, rnd) : kind === 'end' ? D.makeEnd(g.s, g.br, rnd) : D.makeLink(g.step.k < 3 ? g.s['k' + g.step.k] : g.s.z[g.br], rnd);
    if (kind === 'order') say(g, g.step.page === 1 ? (g.step.odd ? 'This page is torn. Be careful: one piece lies!' : 'This page is torn. Put the pieces in order!') : 'Two stories are mixed up. Find the two pieces of your story!'); else if (kind === 'link') g.line = [...g.page, g.q.s.replace(/___/g, '…')].join(' ');
  };
  const mini = () => { const q = D.makeMini(own, rnd, used); used.push(q.id); g.s = null; g.mini = q.id; g.q = q; g.phase = q.kind; g.page = [...q.page]; g.stage = 0; g.turned += 1; if (g.step.extra) seen.push(own); say(g, q.kind === 'next' ? q.page[0] : q.kind === 'order' ? 'Put the pieces in order!' : 'Which word joins the two threads?'); };
  const turn = (br) => { if (g.phase !== 'fork' || g.shown) return; g.br = br; g.page = [level < 3 ? D.forkLine(g.s, br) : `${D.forkLine(g.s, br, false)} …`]; g.stage = 4; g.turned += 1; const line = level < 3 ? g.page[0] : D.forkLine(g.s, br, false); next(); say(g, line); };
  /** Books a stitch. pts: the points it brings, of: how many it could bring. */
  const mark = (pts, of) => { if (g.step.trial) return; if (g.step.extra) { if (pts) { back.mended(g.step.id); g.pts += 5; g.gain = 5; } return; } g.n += 1; for (let i = 0; i < of; i++) g.marks.push(i < pts ? 'right' : 'wrong'); g.right += pts; if (pts < of) { g.streak = 0; back.missed(g.n, own, own); } else { g.streak += 1; if (g.step.skill) g.skills += 1; } g.gain = pts * 10 + (g.streak > 2 ? 5 : 0); g.pts += g.gain; };
  const show = (ok, more, min, line) => { g.shown = { ok, last: true, ...more, ...hold(min, line) }; if (!ok) g.balls = Math.min(6, g.balls + 1); say(g, line, ok ? 0.95 : 0.85); };
  /** The right line is on the page now, whatever she answered. */
  const weave = (...lines) => { if (g.phase === 'end') g.page = [...lines]; else g.page.push(...lines); g.stage = !g.s ? 0 : g.step.kind === 'order' ? (g.step.page === 1 ? 3 : 6) : g.step.kind === 'end' ? 5 : g.step.kind === 'link' && g.step.k === 4 ? 6 : g.stage + 1; };
  // ---- the answers
  const answer = (i) => {
    if (g.shown || i < 0 || i >= g.q.options.length) return; const o = g.q.options[i], ok = !!o.ok, last = g.step.k === 5; mark(ok ? 1 : 0, 1); const why = ok ? null : g.phase === 'end' ? D.reasonEnd(g.q) : D.reasonLine(o); weave(g.q.right);
    show(ok, { i, why }, ok ? (last ? 2.2 : 1.2) : 3, ok ? g.q.right : why.line);
  };
  const put = (i) => { if (g.shown || i < 0) return; const q = g.q, at = g.picks.indexOf(i); if (g.phase === 'order') { if (i >= q.scraps.length) return; if (at >= 0) g.picks.splice(at, 1); else if (g.picks.length < q.n) g.picks.push(i); } else { if (i >= q.words.length) return; g.picks.push(i); if (g.picks.length === q.n) tie(); } };
  const sew = () => {
    if (g.phase !== 'order' || g.shown || g.picks.length < g.q.n) return; const res = D.judgeOrder(g.q, g.picks), last = res.ok || g.tries > 0; g.tries += 1; const built = g.picks.map((p) => g.q.scraps[p].t);
    if (last) { mark(res.ok ? (g.tries === 1 ? 2 : 1) : 0, 2); weave(...g.q.right); } show(res.ok, { last, why: res.ok ? null : res, built, at: res.at }, res.ok ? 2 : last ? 4 : 3, res.ok ? g.q.right.join(' ') : res.line);
  };
  const tie = () => { const w = g.picks.map((p) => g.q.words[p]), ok = w.every((x, k) => x === g.q.a[k]), why = ok ? null : D.reasonLink(g.q, w); mark(ok ? 1 : 0, 1); weave(g.q.right); show(ok, { why, words: w }, ok ? 1.8 : 3.4, ok ? g.q.right : why.line); };
  const outcome = () => ({ goal: g.right >= D.NEED, clean: g.right === D.POINTS, skill: g.skills >= D.STORIES && !helper, helper });
  const flip = (d) => { if (g.reading >= 0) { g.reading = (g.reading + d + g.book.length) % g.book.length; tell(); } }, tell = () => { const e = D.openEnding(g.book[g.reading]); g.line = D.whole(e.s, e.br).join(' '); };
  const openBook = () => { if (g.book.length) { g.reading = g.book.length - 1; tell(); } }, shut = () => { g.reading = -1; g.endT = Math.min(g.endT, 3); }, leave = () => { if (g.endT > 0.8) g.endT = 99; };
  // ---- hands
  g.hear = () => again(g);
  g.info = () => `${g.right}/${D.POINTS} ✔ · ${g.pts} điểm · Sách Mơ ${g.book.filter((x) => D.openEnding(x).s.band === D.bandOf(grade)).length}/${D.ENDINGS}`;
  g.key = (code) => {
    const enter = code === 'Enter' || code === 'NumpadEnter' || code === 'Space'; if (g.over) { if (g.reading >= 0) { if (code === 'ArrowLeft') flip(-1); else if (code === 'ArrowRight') flip(1); else if (enter || code === 'KeyB') shut(); } else if (code === 'KeyB') openBook(); else if (enter) leave(); return; }
    if (!g.step) return; if (g.phase === 'tale') { if (enter && g.held > 0.6) next(); return; } if (skip(g)) return; const i = pickIndex(code, 4);
    if (g.phase === 'fork') turnKey(i); else if (g.phase === 'next' || g.phase === 'end') answer(i); else if (code === 'Backspace' || code === 'Delete') g.picks.pop(); else if (enter) sew(); else put(i);
  };
  const turnKey = (i) => { if (i === 0 || i === 1) turn(i); };
  g.click = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { if (!g.over || g.reading >= 0) again(g); return; } if (g.over) { if (g.reading >= 0) { if (inBox(x, y, PREV)) flip(-1); else if (inBox(x, y, FWD)) flip(1); else if (inBox(x, y, NEXT)) shut(); } else if (inBox(x, y, BOOK)) openBook(); else if (inBox(x, y, DONE)) leave(); return; }
    if (!g.step) return; if (g.phase === 'tale') { if (g.held > 0.6 && inBox(x, y, NEXT)) next(); return; } if (skip(g)) return;
    if (g.phase === 'fork') turnKey(DOORS.findIndex((b) => inBox(x, y, b))); else if (g.phase === 'next' || g.phase === 'end') answer(g.q.options.findIndex((_, i) => inBox(x, y, strip(i, g.q.options.length))));
    else if (g.phase === 'order') { if (inBox(x, y, SEW)) sew(); else put(g.q.scraps.findIndex((_, i) => inBox(x, y, strip(i, g.q.scraps.length)))); } else if (inBox(x, y, LINKCARD)) g.picks.pop(); else put(g.q.words.findIndex((_, i) => inBox(x, y, bead(i, g.q.words.length))));
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { if (g.reading < 0) g.endT += dt; return; } if (g.phase === 'tale') { g.held += dt; return; }
    if (!g.shown || !wane(g, dt)) return; if (g.shown.last) { next(); return; } g.shown = null; g.picks = []; g.calm = 0.5;      // a torn page may be mended once
  };
  g.done = () => (g.over && g.endT > WAIT ? { id: 'dream', score: g.right, right: g.right, asked: D.POINTS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, keep: { book: g.book }, text: `Dream Weaver: ${g.right} of ${D.POINTS} points, ${D.STORIES} stories in your Dream Book!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t);
  return g;
}

// ---------------------------------------------------------------- the pictures
const LINKCARD = { x: 14, y: 346, w: 440, h: 118 }, PLUM = '#4a2a78', TORN = '#fff8e4', EDGE = '#a8865a';
/** A sentence on a strip: one line when it fits, or else two of about the same length (15 units or more). */
const FITS = new Map();
function lay(c, s, w, h) { const id = `${s}|${w}|${h}`; let f = FITS.get(id); if (f) return f; for (let px = 17; ; px -= 0.5) { const lines = K.wrapText(c, s, px, w); if (px <= 15 || lines.length * px * 1.2 <= h) { f = { px, lines }; break; } } if (f.lines.length === 2) { let at = w; while (at > w * 0.5 && K.wrapText(c, s, f.px, at - 10).length === 2) at -= 10; f.lines = K.wrapText(c, s, f.px, at); } if (FITS.size > 240) FITS.clear(); FITS.set(id, f); return f; }
const written = (c, s, x, y, w, h, col = K.TEXT) => { const f = lay(c, s, w, h); f.lines.forEach((l, i) => K.label(c, l, x, y + h / 2 + (i - (f.lines.length - 1) / 2) * f.px * 1.2, f.px, col, { align: 'left', weight: 700 })); };
/** A piece of paper with torn ends. */
const scrap = (c, b, fill = TORN, edge = EDGE, lw = 2.4) => K.shape(c, () => { c.moveTo(b.x + 6, b.y); c.lineTo(b.x + b.w - 6, b.y); for (let i = 1; i <= 6; i++) c.lineTo(b.x + b.w - (i % 2 ? 0 : 7), b.y + b.h * i / 6); c.lineTo(b.x + 6, b.y + b.h); for (let i = 5; i >= 0; i--) c.lineTo(b.x + (i % 2 ? 0 : 7), b.y + b.h * i / 6); }, fill, edge, lw);
const needle = (c, x, y, r, s = 1) => K.at(c, x, y, { r, s }, () => { K.poly(c, [[-3, -16], [3, -16], [0, 18]], '#eef2fa', K.INK, 1.8); K.oval(c, 0, -13, 1.2, 2.6, K.INK, null); });
const thread = (c, x0, y0, x1, y1, col, t, w = 4) => { const m = (x0 + x1) / 2, d = Math.sin(t * 2.4) * 5; K.bend(c, [x0, y0], [m, (y0 + y1) / 2 + 14 + d], [x1, y1], K.darker(col, 0.35), w + 2.6); K.bend(c, [x0, y0], [m, (y0 + y1) / 2 + 14 + d], [x1, y1], col, w); };

const paper = (c) => { c.fillStyle = '#4a4392'; c.fillRect(0, 0, 420, 168); for (let i = 0; i < 30; i++) K.oval(c, K.chance(i) * 420, K.chance(i + 50) * 120, 1.2, 1.2, 'rgba(255,250,220,.7)', null); K.inside(c, () => c.rect(0, 0, 420, 168), () => K.oval(c, 210, 176, 260, 40, '#8a6ac0', null)); };
const IDEA = [
  (c, t) => { paper(c); const u = t % 5, br = u < 2.6 ? 0 : 1; for (const i of [0, 1]) { const x = 82 + i * 186, on = i === br; if (on) K.oval(c, x + 35, 84, 62, 72, 'rgba(255,240,170,.35)', null); doorway(c, x, 26, 70, 122, i ? '#ffcf4a' : '#5aa8e0'); K.at(c, x + 35, 78, { s: on ? 1.05 : 0.9 }, () => SIGNS.train[i](c, 0, 0, t)); } K.person(c, ELLA, 210, 160, 84, { t, mood: 'happy', arm: 'point', flip: br === 0 }); },
  (c, t) => { paper(c); const k = K.ease(K.clamp((t % 5 - 1.2) / 0.8)), a = { x: 40, y: 24 + k * 56, w: 340, h: 46 }, b = { x: 40, y: 88 - k * 56, w: 340, h: 46 }; scrap(c, a); scrap(c, b); richText(c, 'The key opened a tiny door.', a.x + 22, a.y + 2, 300, 42, { max: 19, marks: ['The key'] }); richText(c, 'Ella found a key in her soup.', b.x + 22, b.y + 2, 300, 42, { max: 19, marks: ['a key'] }); if (k > 0.98) { for (let i = 0; i < 5; i++) K.line(c, [[60 + i * 70, 74], [72 + i * 70, 84]], '#f0c04a', 3.4); needle(c, 396, 78, 1.2); } K.item(c, 'key', 210, 148, 34, { t }); },
  (c, t) => { paper(c); const br = t % 5 < 2.6 ? 0 : 1; scrap(c, { x: 22, y: 58, w: 142, h: 50 }); K.label(c, 'Ella was afraid,', 93, 83, 17, K.TEXT); [['so', 'she ran away.', '#ff9a7a'], ['but', 'she went in.', '#7ac8a0']].forEach(([w, e, col], i) => { const y = 42 + i * 78, on = i === br; c.globalAlpha = on ? 1 : 0.5; thread(c, 164, 83, 206, y, col, t); K.box(c, 200, y - 17, 54, 34, 17, col, K.INK, 2.4); K.label(c, w, 227, y, 19, K.TEXT); thread(c, 254, y, 284, y, col, t); scrap(c, { x: 280, y: y - 22, w: 126, h: 44 }); K.label(c, e, 343, y, 16.5, K.TEXT); c.globalAlpha = 1; }); },
];

function painter(g) {
  const base = dreamArt(), fx = new K.Fx(), still = K.layer(560, 560, (c) => panels(c, g));
  // two pictures: the one that is there and the one that is being woven over it
  const nameOf = () => (g.s ? `${g.s.plot}|${g.stage}|${Math.max(0, g.br)}` : `mini|${g.mini}`);
  const pics = [0, 1].map(() => { const p = { id: '' }; p.layer = K.layer(PIC.w, PIC.h, (c) => { const [a, n, b] = p.id.split('|'); if (SCENES[a] && +n) SCENES[a].back(c, +n, +b); }); return p; });
  const A = { last: 0, sh: null, age: 0, q: null, sheet: 0, wove: 9, turned: 0, leaf: 9, was: '', phase: '', since: 0, held: 0, cat: 0 };
  function step(t) {
    const dt = K.clamp(t - A.last, 0, 0.1); A.last = t; A.age += dt; A.sheet += dt; A.wove += dt; A.leaf += dt; A.since += dt; A.cat = Math.max(0, A.cat - dt); fx.update(dt);
    if (g.q !== A.q) { A.q = g.q; A.sheet = 0; } if (g.phase !== A.phase) { A.phase = g.phase; A.since = 0; if (g.phase === 'over' && g.result.goal) fx.confetti(280, 200, 34); if (g.phase === 'tale') fx.confetti(420, 420, 18); }
    if (g.shown !== A.sh) { A.sh = g.shown; A.age = 0; if (A.sh) { if (A.sh.ok) fx.sparkle(PIC.x + PIC.w / 2, PIC.y + 120, 16, 110); else A.cat = 2.2; } }
    if (g.turned !== A.turned) { A.turned = g.turned; A.leaf = 0; } const id = nameOf(); if (pics[0].id !== id && g.phase !== 'start') { const clean = A.leaf < 0.05 || !pics[0].id; pics.reverse(); pics[0].id = id; pics[0].layer.redraw(); A.wove = clean ? 9 : 0; }
  }
  const scene = (c, id, layer, t) => { const [a, n, b] = id.split('|'); if (!SCENES[a]) { plain(c, n, t); return; } if (!+n) { plain(c, '', t); return; } if (layer) layer.draw(c); else SCENES[a].back(c, +n, +b); SCENES[a].live(c, +n, +b, t); };
  const frameAt = (c, x, y, w, h, fn) => { K.box(c, x - 6, y - 5, w + 12, h + 12, 9, 'rgba(90,60,40,.2)', null); K.box(c, x - 6, y - 7, w + 12, h + 13, 9, '#f2d9a4', K.INK, 2.4); c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); fn(); c.restore(); c.setLineDash?.([7, 5]); K.box(c, x - 2, y - 3, w + 4, h + 5, 6, null, '#b9782e', 2); c.setLineDash?.([]); };
  function picture(c, t) {
    const { x, y, w, h } = PIC, k = K.ease(K.clamp(A.wove / 0.9)); frameAt(c, x, y, w, h, () => { if (k < 1) { scene(c, pics[1].id, pics[1].layer, t); c.beginPath(); c.rect(0, 0, w * k, h); c.clip(); } scene(c, pics[0].id, pics[0].layer, t); });
    if (k < 1) { const nx = x + w * k, ny = y + h * (0.5 + 0.42 * Math.sin(k * 24)); K.line(c, [[nx, y], [nx, y + h]], 'rgba(255,214,90,.9)', 3); needle(c, nx, ny, Math.cos(k * 24) > 0 ? 0.5 : -0.5 + Math.PI); }
  }
  /** Lines under each other in a box: the biggest letters that fit. Gives back where they end. o: marks, style, hot (the index of the new line), bad (of the wrong one), max. */
  function column(c, lines, x, y, w, h, { marks = [], style = 'glow', hot = -1, bad = -1, max = 18, gap = 9 } = {}) {
    let px = max, rows; for (; ; px--) { rows = lines.map((s) => K.wrapText(c, s, px, w).length); if (px <= 15 || rows.reduce((a, n) => a + n * px * 1.24 + gap, -gap) <= h) break; }
    let v = y; lines.forEach((s, i) => { const tall = rows[i] * px * 1.24; if (i >= hot && hot >= 0) K.box(c, x - 7, v - 3, w + 12, tall + 6, 6, '#d6f3cd', null); if (i === bad) K.box(c, x - 7, v - 3, w + 12, tall + 6, 6, '#ffdccf', '#d8603a', 1.8); richText(c, s, x, v, w, tall, { max: px, min: px, col: i >= hot && hot >= 0 ? '#125a26' : i === bad ? '#7a2410' : '#2a1a40', marks, style }); v += tall + gap; }); return v;
  }
  const NUM = ['1', '2', '3', '4'];
  /** Everything that stands still: the words of the page and the strips. */
  function panels(c) {
    const { q, shown: sh, phase } = g, told = sh && sh.last, extra = g.step && (g.step.trial || g.step.extra); K.label(c, g.s ? g.s.title : g.step && g.step.trial ? 'A small try, no points' : 'Once more!', 158, 35, 19, PLUM, { max: 246 }); if (!extra) K.steps(c, 330, 36, Array.from({ length: D.POINTS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 18, 6);
    const help = g.helper && !sh && q ? D.helpMarks(q) : [], marks = sh && sh.why && sh.why.mark ? [sh.why.mark] : help, style = sh ? 'glow' : 'line', built = phase === 'order' && !told ? (sh ? sh.built : g.picks.map((p) => q.scraps[p].t)) : [], lines = [...g.page, ...built], fresh = told && sh.ok ? (phase === 'end' ? 0 : g.page.length - (phase === 'order' ? q.n : 1)) : -1;
    const end = lines.length ? column(c, lines, LEFT.x, LEFT.top + 4, LEFT.w, (phase === 'order' && !sh ? 280 : phase === 'fork' ? 292 : 322) - LEFT.top, { marks, style, hot: fresh, bad: sh && !told && phase === 'order' ? g.page.length + sh.at : -1 }) : LEFT.top + 6; A.foot = end;
    if (phase === 'order' && !sh) { const full = g.picks.length === q.n; if (full) K.button(c, SEW, 'Sew it!', { key: 'Space', tone: 'green', px: 21 }); else for (let i = g.picks.length; i < q.n; i++) { const y = end + (i - g.picks.length) * 36; if (y > 306) break; K.oval(c, LEFT.x + 10, y + 13, 11, 11, '#f3e4fa', '#9a72bc', 2); K.label(c, String(i + 1), LEFT.x + 10, y + 13, 15, PLUM); c.setLineDash?.([6, 6]); K.line(c, [[LEFT.x + 30, y + 22], [LEFT.x + LEFT.w, y + 22]], '#b99ad4', 2.2); c.setLineDash?.([]); } }
    if (phase === 'fork') { fork(c); return; } if (phase === 'link') { linkCard(c, q, sh); return; } const list = phase === 'order' ? q.scraps : q.options;
    if (sh && !sh.ok && phase !== 'order') { [q.options[sh.i], q.options[q.a]].forEach((o, i) => { const b = strip(i, 4); K.button(c, b, '', { state: i ? 'right' : 'wrong', tone: 'cream' }); written(c, lead(q) + o.t, b.x + 24, b.y + 1, b.w - 60, b.h - 6, i ? '#144a22' : '#6e2210'); }); return; }
    if (sh && !sh.ok) return;
    list.forEach((o, i) => { const b = strip(i, list.length), at = g.picks.indexOf(i), born = K.clamp((A.sheet - i * 0.05) / 0.25); if (born < 1) c.globalAlpha = 0.35 + 0.65 * born;
      if (phase === 'order') { const used = at >= 0; scrap(c, { ...b, y: b.y + 4 }, 'rgba(30,16,60,.3)', null); scrap(c, b, used ? '#efe2f8' : TORN, used ? '#8a55b8' : EDGE, used ? 3 : 2.4); K.keycap(c, NUM[i], b.x + 24, b.y + b.h / 2, 11); written(c, o.t, b.x + 44, b.y, b.w - 88, b.h, used ? '#7a68a0' : K.TEXT); if (used) K.badge(c, at + 1, b.x + b.w - 25, b.y + b.h / 2, 14, '#8a55b8'); }
      else { const right = sh && i === q.a; K.button(c, b, '', { key: NUM[i], tone: 'cream', state: right ? 'right' : sh ? 'off' : 'normal' }); written(c, lead(q) + o.t, b.x + 40, b.y + 1, b.w - (right ? 76 : 54), b.h - 6, right ? '#144a22' : sh ? '#a89c80' : K.TEXT); } c.globalAlpha = 1; });
  }
  const lead = (q) => (q.kind === 'end' ? '… ' : '');
  function fork(c) {
    const three = g.levelRow === D.LEVELS[2]; DOORS.forEach((b, i) => { const id = D.endingId(g.s, i), isNew = !g.book.includes(id); K.button(c, b, '', { tone: i ? 'sun' : 'blue' }); K.box(c, b.x + 8, b.y + 8, b.w - 16, b.h - 20, 9, '#fffaec', K.INK, 2);
      if (three) { richText(c, `${g.s.f[0]}`, b.x + 18, b.y + 44, b.w - 36, 48, { max: 18, min: 15, align: 'center' }); K.box(c, b.x + 28, b.y + 98, b.w - 56, 52, 26, i ? '#7ac8a0' : '#ff9a7a', K.INK, 3); K.label(c, g.s.f[1 + i].replace(',', ''), b.x + b.w / 2, b.y + 124, 27, K.TEXT); K.label(c, '… ?', b.x + b.w / 2, b.y + 169, 22, PLUM); }
      else { K.box(c, b.x + 11, b.y + 11, b.w - 22, 76, 7, '#5a52a4', null); doorway(c, b.x + b.w / 2 - 34, b.y + 15, 68, 72, i ? '#ffe08a' : '#9ad0f4'); richText(c, g.s.f[i], b.x + 18, b.y + 92, b.w - 36, 92, { max: 17, min: 15, align: 'center' }); }
      K.keycap(c, NUM[i], b.x + 24, b.y + 26, 12); if (isNew) { K.box(c, b.x + b.w - 58, b.y + 13, 48, 25, 12, K.C.orange, '#ffffff', 2.4); K.label(c, 'new!', b.x + b.w - 34, b.y + 25.5, 16, '#ffffff'); } });
  }
  /** The line with its gaps: a dashed bead for each one, or the word she has chosen. */
  function linkCard(c, q, sh) {
    const b = LINKCARD, w = b.w - 32, got = sh ? (sh.ok ? q.a : sh.words) : g.picks.map((p) => q.words[p]); let k = 0; const items = q.s.split(' ').map((s, id) => (s === '___' ? { gap: k++, id } : { s, id })); scrap(c, { ...b, y: b.y + 4 }, 'rgba(30,16,60,.3)', null); scrap(c, b);
    let px = 20, rows; for (; ; px--) { rows = [[]]; let at = 0; c.font = `800 ${px}px sans-serif`; const sp = c.measureText(' ').width, wide = Math.max(px * 4.6, ...q.words.map((s) => c.measureText(s).width + 16)); for (const it of items) { const n = it.s ? c.measureText(it.s).width : wide; if (at && at + n > w) { rows.push([]); at = 0; } rows[rows.length - 1].push({ ...it, x: at, w: n }); at += n + sp; } if (px <= 15 || rows.length * px * 1.5 <= b.h - 12) break; }
    const high = px * 1.5, y0 = b.y + b.h / 2 - (rows.length - 1) * high / 2, hot = !sh && g.helper ? D.helpMarks(q).join(' ').split(' ') : sh && !sh.ok ? sh.why.mark.split(' ') : [];
    rows.forEach((r, i) => r.forEach((it) => { const x = b.x + 18 + it.x, y = y0 + i * high; if (it.s) { const m = hot.includes(it.s.replace(/[.,;!?]/g, '')) && hot.join(' ').includes(it.s.replace(/[.,;!?]/g, '')) && near(items, it, hot); if (m && sh) K.box(c, x - 3, y - px * 0.62, it.w + 6, px * 1.24, 5, '#ffe36e', null); if (m && !sh) K.line(c, [[x, y + px * 0.62], [x + it.w, y + px * 0.62]], K.C.orange, 3.2); K.label(c, it.s, x, y, px, K.TEXT, { align: 'left' }); return; }
      const word = got[it.gap], ok = sh && word === q.a[it.gap], now = !sh && it.gap === got.length; if (!word) c.setLineDash?.([5, 4]); K.box(c, x, y - px * 0.72, it.w, px * 1.42, px * 0.7, word ? (sh ? (ok ? '#bff0b0' : '#ffc8b4') : '#ffe9a8') : now ? '#fff3c4' : '#f3e4fa', word ? K.INK : now ? K.C.orange : '#9a72bc', 2.4); c.setLineDash?.([]); K.label(c, word ? (it.id ? word : word[0].toUpperCase() + word.slice(1)) : now ? '?' : '', x + it.w / 2, y, px, sh && !ok ? '#8a2a10' : K.TEXT); }));
    if (sh && !sh.ok) return; q.words.forEach((s, i) => { const at = g.picks.indexOf(i), z = bead(i, q.words.length), right = sh && q.a.includes(s); K.button(c, z, s, { key: NUM[i], tone: 'cream', px: 21, r: 24, state: right ? 'right' : sh ? 'off' : at >= 0 ? 'pressed' : 'normal' }); });
  }
  /** Is this word inside the phrase that decides (and not the same word somewhere else)? */
  const near = (items, it, hot) => { const all = items.map((x) => (x.s || '').replace(/[.,;!?]/g, '')), i = it.id, w = all[i]; return hot.some((h, k) => h === w && ((k > 0 && all[i - 1] === hot[k - 1]) || (k + 1 < hot.length && all[i + 1] === hot[k + 1]) || hot.length === 1)); };
  function friends(c, t, sh) {
    const link = g.phase === 'link', y = link ? 470 : 550, x = link ? 512 : 514, bad = sh && !sh.ok; if (link) K.oval(c, 508, 468, 46, 8, 'rgba(255,240,220,.35)', null);
    if (!link) for (let i = 0; i < Math.min(g.balls, 6); i++) wool(c, 474 + (i % 3) * 34, 440 - Math.floor(i / 3) * 24 - (i % 3 === 1 ? 5 : 0), 11.5, ['#e0463c', '#4a90d0', '#f0b030', '#5ab07a', '#c86ac0', '#f08a4a'][i], 0);
    K.person(c, 'weaver', x, y, link ? 104 : 96, { t, mood: !sh ? 'happy' : bad ? 'talk' : 'glad', arm: !sh ? 'hold' : bad ? 'point' : 'up', flip: true }); const j = A.cat > 0 ? Math.abs(Math.sin(t * 8)) * 0.35 : 0, cx = link ? 474 : 474 + (A.cat > 0 ? Math.sin(t * 5) * 6 : 0);
    K.animal(c, 'cat', cx, link ? 474 : 553, 42, { t, hop: j, mood: bad ? 'glad' : 'happy' }); if (bad && A.age < 1.4) { const k = K.clamp(A.age / 0.9), u = K.ease(k); wool(c, 60 + (cx - 34 - 60) * u, 372 + (link ? 86 : 160) * u - Math.sin(k * Math.PI) * 50, 13, '#e0463c', t * 5); }
  }
  function why(c, sh) {
    if (!sh || sh.ok || A.age < 0.25) return; const s = K.pop(K.clamp((A.age - 0.25) / 0.25)), link = g.phase === 'link', torn = g.phase === 'order', b = link ? { x: 14, y: 474, w: 440, h: 74 } : torn ? { x: 14, y: 372, w: 436, h: 100 } : { x: 14, y: 456, w: 436, h: 88 };
    const to = link ? [488, 440] : [482, 502]; K.at(c, to[0], to[1], { s: Math.max(0.05, s) }, () => K.at(c, -to[0], -to[1], {}, () => { K.bubble(c, b.x, b.y, b.w, b.h, to[0], to[1]); richText(c, sh.why.line, b.x + 16, b.y + 4, b.w - 32, b.h - (torn ? 34 : 8), { max: 21, min: 16, align: 'center', marks: sh.why.mark ? [sh.why.mark] : [] }); if (torn) K.label(c, sh.last ? 'Trang sách đúng là như ở trên con nhé.' : 'Con xếp lại lần nữa nhé!', b.x + b.w / 2, b.y + b.h - 17, 15.5, K.SOFT, { weight: 700, max: b.w - 24 }); }));
  }
  /** A whole story: page one, page two, two small pictures. */
  function story(c, s, br, t, buttons) {
    const lines = D.whole(s, br), cut = s.level < 3 ? 3 : 3; K.label(c, s.title, 158, 35, 19, PLUM, { max: 246 }); column(c, lines.slice(0, cut), LEFT.x, LEFT.top + 4, LEFT.w, 306, { max: 18, gap: 14 }); K.line(c, [[320, 51], [470, 51]], '#d8b8ea', 2); K.star(c, 395, 51, 6, '#f0c04a', '#8a6a44', 1.4, 4, 0.4); column(c, lines.slice(cut), 320, LEFT.top + 4, 218, 306, { max: 18, gap: 14 });
    const z = 0.52; [3, 6].forEach((n, i) => K.at(c, 28 + i * 146, 404, { r: i ? 0.02 : -0.02 }, () => frameAt(c, 0, 0, PIC.w * z, PIC.h * z, () => K.at(c, 0, 0, { s: z }, () => { const p = small[i], id = `${s.plot}|${n}|${br}`; if (p.id !== id) { p.id = id; p.layer.redraw(); } p.layer.draw(c); SCENES[s.plot].live(c, n, br, t); })))); buttons();
  }
  const small = [0, 1].map(() => { const p = { id: '' }; p.layer = K.layer(PIC.w, PIC.h, (c) => { const [a, n, b] = p.id.split('|'); if (SCENES[a]) SCENES[a].back(c, +n, +b); }); return p; });
  /** A leaf turns when a story begins and at the fork. */
  function leaf(c) { const k = K.ease(K.clamp(A.leaf / 0.7)); if (k >= 1) return; const s = Math.cos(k * Math.PI), M = 300, x = M + s * 244, up = Math.sin(k * Math.PI) * 14; K.shape(c, () => { c.moveTo(M, 25); c.quadraticCurveTo(M + s * 120, 14 - up, x, 18 - up); c.lineTo(x, 326 - up); c.quadraticCurveTo(M + s * 120, 320 - up, M, 333); }, s > 0 ? '#fff6df' : '#f3e4c6', '#8a6a44', 2); if (s > 0.1) for (let i = 0; i < 5; i++) K.star(c, M + s * (50 + i * 40), 90 + (i % 2) * 120, 8 * s, '#f0d8a0', null, 0, 4, 0.35); }
  const ground = { q: null, shown: null, pause: 0, over: false, hold: 0 };
  return (c, t) => {
    step(t); const tall = g.phase === 'tale' || g.reading >= 0; ground.hold = tall ? 1 : 0; base.draw(c, ground, t, {}); if (g.phase === 'start') return;
    if (g.reading >= 0) { const e = D.openEnding(g.book[g.reading]); story(c, e.s, e.br, t, () => { K.label(c, `Sách Mơ: truyện ${g.reading + 1}/${g.book.length}`, 442, 406, 15.5, '#ffffff', { halo: '#3a2470', max: 200 }); K.button(c, PREV, '', { tone: 'cream', icon: (d) => K.arrow(d, 0, -2, 15, 'left', K.C.orange, K.INK) }); K.button(c, FWD, '', { tone: 'cream', icon: (d) => K.arrow(d, 0, -2, 15, 'right', K.C.orange, K.INK) }); K.button(c, NEXT, 'Close', { key: 'Enter', tone: 'sun', px: 20 }); }); hearAt(c); return; }
    if (g.phase === 'tale') { story(c, g.s, g.br, t, () => { K.card(c, 336, 406, 210, 72, { tone: 'lilac' }); K.item(c, 'book', 366, 442, 40, { col: '#8a55b8' }); K.para(c, g.fresh ? 'A new ending for your Dream Book!' : 'You know this ending. Try the other door!', 388, 410, 152, 62, { max: 16, min: 15 }); K.button(c, NEXT, 'Next', { key: 'Space', tone: 'sun', px: 22, state: g.held > 0.6 ? 'normal' : 'off' }); }); hearAt(c); fx.draw(c); return; }
    if (g.over) {
      const win = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / ${D.POINTS}`, line: win ? 'Two beautiful dreams! The kitten likes them too.' : 'Good try! Look at the page before you choose.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 70 }); K.person(c, 'weaver', 150, 484, 118, { t, mood: 'glad', arm: win ? 'up' : 'wave' }); K.animal(c, 'cat', 236, 484, 64, { t, hop: win ? Math.abs(Math.sin(t * 4)) * 0.2 : 0 }); for (let i = 0; i < g.balls; i++) wool(c, 286 + i * 27, 468 - (i % 2) * 5, 13, ['#e0463c', '#4a90d0', '#f0b030', '#5ab07a', '#c86ac0', '#f08a4a'][i], 0);
      K.item(c, 'book', 468, 440, 60, { col: '#8a55b8' }); K.badge(c, g.book.length, 494, 414, 15, K.C.orange); K.button(c, BOOK, 'Dream Book', { key: 'B', tone: 'sun', px: 20 }); K.button(c, DONE, 'Finish', { key: 'Enter', tone: 'green', px: 21, state: g.endT > 0.8 ? 'normal' : 'off' }); fx.draw(c); return;
    }
    const moving = A.sheet < 0.6 || (g.shown && A.age < 0.1); if (moving) { panels(c); A.was = ''; } else { const key = [g.at, g.phase, g.picks.join(), g.tries, g.shown ? 'x' + g.shown.last + g.shown.ok : '', g.step && g.step.extra].join('|'); if (key !== A.was) { A.was = key; still.redraw(); } still.draw(c); }
    if (g.phase === 'fork') { DOORS.forEach((b, i) => { if (SIGNS[g.s.plot]) K.inside(c, () => c.rect(b.x + 11, b.y + 11, b.w - 22, 76), () => SIGNS[g.s.plot][i](c, b.x + b.w / 2, b.y + 54, t)); }); K.at(c, LEFT.x + 44 + Math.sin(t * 1.6) * 5, (A.foot || 200) + 10, {}, () => K.label(c, 'You choose!', 60, 0, 20, '#8a55b8')); }
    picture(c, t); if (g.phase !== 'order' && g.phase !== 'fork' && !g.shown && (A.foot || 0) < 300 && g.phase !== 'link') { const y = (A.foot || 200) + 12; const end = g.phase === 'end'; if (!end) K.label(c, '…?', LEFT.x, y, 19, '#7a4aa6', { align: 'left' }); needle(c, LEFT.x + (end ? 16 : 62) + Math.sin(t * 1.6) * 6, y - 2, 1.3, 0.9); }
    leaf(c); friends(c, t, g.shown); why(c, g.shown); fx.draw(c); if (g.shown && g.gain) K.at(c, g.phase === 'link' ? 436 : 508, g.phase === 'link' ? 350 : 372, { s: Math.max(0.05, K.pop(K.clamp((A.age - 0.2) / 0.3))) }, () => K.badge(c, `+${g.gain}`, 0, 0, 20, K.C.good)); hearAt(c); if (g.shown) skipNote(c, g, 557);
  };
}

/** The level map: the night sky over the clouds. */
const MAPGROUND = { sky: null };
export const MAP = { title: '🌙 Dream Weaver', look: 'weaver', music: 'lofi', scene(c) { if (!MAPGROUND.sky) MAPGROUND.sky = K.layer(560, 560, (d) => { K.sky(d, 560, 560, '#2a3270', '#5a4ca4', '#b88ac8'); K.stars(d, 560, 320, 60); K.moon(d, 494, 124, 24); K.hills(d, 560, 236, 22, '#7a62b4', { seed: 4, deep: 120 }); K.hills(d, 560, 276, 14, '#947ac8', { seed: 7, deep: 320 }); for (let i = 0; i < 8; i++) K.cloud(d, i * 80 + 4, 352 + (i % 2) * 8, 1.5, '#cdb4ec', '#a78ad6', 1); K.stamp(d, 'castle', 64, 214, 78); K.item(d, 'moonboat', 158, 128, 50); }); MAPGROUND.sky.draw(c); } };
