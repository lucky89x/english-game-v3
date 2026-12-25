// (22/12, turn 141) Dream Weaver, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.7). Rules and stories: core/deep/dream.js, pictures:
// ui/deep/dream_art.js, the night sky and the open book: ui/art/story.js. deepGame keeps the rules of play, painter(g) draws them.
// (23/12, turn 148) Levels 4 and 5: who says what, the message, the child's own dream with its loose thread and its film (pictures: dream_art2.js).
// Nothing here has a clock: a story is read at the child's own speed. A wrong thread becomes a ball of wool for Nell's kitten.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { dreamArt } from '../art/story.js';
import { skipNote } from '../art/rescue.js';
import { SCENES as FIRST, SIGNS as FIRSTSIGNS, PICTURE, plain, wool, doorway, ELLA, NICO, dino, mouse } from './dream_art.js';
import { SCENES2, SIGNS2, SPOTS, PAIR, pair, lone, codeOf, dreamBack, dreamLive, choice, knot } from './dream_art2.js';
import * as D from '../../core/deep/dream.js';
import { Again, pickFresh } from '../../core/levels.js';
import { richText, sayCard, hearAt, levelEnd, levelMask, flowTiles, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const SCENES = { ...FIRST, ...SCENES2 }, SIGNS = { ...FIRSTSIGNS, ...SIGNS2 };
const KIND = ['next', 'order', 'link', 'who', 'loose'], LEFT = { x: 34, w: 248, top: 60 }, PIC = { x: 311, y: 60, ...PICTURE };
const SEW = { x: 52, y: 284, w: 212, h: 46 }, DOORS = [{ x: 14, y: 348, w: 216, h: 204 }, { x: 238, y: 348, w: 216, h: 204 }], NEXT = { x: 352, y: 488, w: 180, h: 56 };
const BOOK = { x: 66, y: 494, w: 208, h: 54 }, DONE = { x: 288, y: 494, w: 208, h: 54 }, PREV = { x: 352, y: 420, w: 84, h: 52 }, FWD = { x: 448, y: 420, w: 84, h: 52 }, WAIT = 25;
/** The strips and scraps: three or four, one under the other. */
export const strip = (i, n) => (n > 3 ? { x: 14, y: 346 + i * 52, w: 440, h: 48 } : { x: 14, y: 348 + i * 68, w: 440, h: 60 });
/** The joining words. */
export const bead = (i, n) => { const w = (532 - (n - 1) * 6) / n; return { x: 14 + i * (w + 6), y: 476, w, h: 62 }; };

/** The three doors of level 5, the message tiles of level 4, the ten threads of the dream. */
export const door = (i) => ({ x: 14 + i * 149, y: 348, w: 142, h: 204 });
/** (each tile has room for its number beside the word) */
export const tiles = (q) => { let b; for (let px = 18; px >= 15; px--) { b = flowTiles(q.words.map((s) => s + '.'), { x: 14, y: 459, w: 446, h: 44, gap: 5, px }); if (b[b.length - 1].row < 2) return Object.assign(b, { px }); } return Object.assign(b, { px: 15 }); };
export const row = (i, n) => (n < 5 ? strip(i, n) : { x: 14, y: 79 + i * 47, w: 464, h: 44 });
const SPEAKER = ['#ff9a7a', '#7ab8f0', '#8ad08a'], SCREEN = { x: 14, y: 14, w: 532, h: 380 }, LEFTB = { x: 14, y: 494, w: 64, h: 54 }, RIGHTB = { x: 86, y: 494, w: 64, h: 54 }, SHUT = { x: 214, y: 494, w: 120, h: 54 }, SHOTS = 11;
/** The words of picture k of the film (0: the title). */
export const caption = (d, k) => (k ? D.dreamLine(d, k) : `Shh! The film begins: ${D.HEROES[d.hero].n}'s dream.`);

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const own = KIND[level - 1], tales = level === 5 ? [] : pickFresh(D.storiesOf(level, grade), D.STORIES, { seen: (st && st.seen) || [], miss: [] }, rnd);
  const steps = [...(first ? [{ kind: 'mini', trial: true }, ...(level === 4 ? [{ kind: 'mini', trial: true, id: 'tell' }] : [])] : []), ...tales.flatMap((s, nth) => [{ kind: 'story', s }, ...D.stepsOf(level, nth), { kind: 'tale' }]), ...(level === 5 ? [{ kind: 'story', s: D.newDream(grade, D.nextKnot(D.ownOf(st))) }, ...D.stepsOf(5)] : [])];
  const g = { title: '🌙 Dream Weaver', help: ['Chọn dải chữ viết tiếp câu chuyện (bấm vào dải, hoặc phím 1–4). Giữa truyện con tự chọn cửa. Bấm R: nghe lại. ', 'Bấm các mảnh giấy (phím 1–4) theo đúng thứ tự, rồi bấm Sew it! (Space). Bấm lại mảnh đã chọn để gỡ ra. Có mảnh không thuộc trang này! ', 'Chọn từ nối cho hai nửa câu (phím 1–4, Backspace: gỡ ra). Giữa truyện con tự chọn từ nối, đoạn sau phải hợp với từ đó. ', 'Chọn câu nói cho người đang được mũi tên chỉ (phím 1–4; phím ← → hoặc bấm vào người để đổi). Rồi ghép các mảnh chữ thành lời nhắn; Backspace: gỡ ra; Space: xong. ', 'Con tự chọn giấc mơ và dệt từng mối. Cuối cùng tìm câu KHÔNG THỂ đúng (bấm vào câu, hoặc phím ↑ ↓ rồi Enter) và xem phim. '][level - 1] + prizeNote('dream', guest), music: 'lofi', learn: 'reading', tap: true, look: 'weaver', hostName: 'Nell',
    levelRow: D.LEVELS[level - 1], phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, streak: 0, marks: [], s: null, br: -1, page: [], stage: 0, q: null, picks: [], tries: 0, shown: null, balls: 0, skills: 0, endT: 0, over: false, helper, calm: 0, held: 0, book: D.bookOf(st), fresh: false, reading: -1, turned: 0, cur: 0, own: D.ownOf(st), film: null };
  const kinds = level === 4 ? ['who', 'tell'] : level === 5 ? ['loose', 'tell', 'order', 'link', 'next'] : [own], last = kinds.find((k) => st && Array.isArray(st.miss) && st.miss.includes(k));
  const back = new Again(2), seen = [], used = []; if (last) back.missed(-2, last, last);      // what went wrong last time comes back once
  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.calm = 0.5; g.gain = 0; g.picks = []; g.tries = 0;
    if (((g.at >= steps.length && level < 5) || (steps[g.at] && steps[g.at].kind === 'story')) && !(g.step && g.step.extra)) { const once = back.due(g.n); if (once) { g.step = { kind: 'mini', extra: true, id: once.id }; mini(); return; } }
    g.step = steps[g.at]; if (!g.step) { g.phase = 'over'; g.over = true; g.q = null; g.result = outcome(); return; } g.at += 1; const { kind } = g.step;
    if (kind === 'mini') { mini(); return; } if (kind === 'story') { const s = g.step.s; g.s = s; g.br = -1; g.mini = ''; g.turned += 1; if (s.id) seen.push(s.id); g.page = level === 5 ? [] : s.l.slice(0, D.given(level)); g.stage = g.page.length; const words = g.page.join(' '); if (words && level < 4) say(g, words); next(); if (words && level > 3) say(g, words); return; }
    if (kind === 'tale') { const id = D.endingId(g.s, g.br); g.fresh = !g.book.includes(id); g.book = D.addEnding(g.book, id); g.phase = 'tale'; g.q = null; g.held = 0; g.line = D.whole(g.s, g.br).join(' '); return; }
    if (kind === 'choose') { g.phase = 'choose'; g.q = null; say(g, [...(g.step.what === 3 ? g.page.slice(-1) : []), D.CHOICES[g.step.what].ask].join(' ')); return; }
    if (kind === 'film') { g.q = null; g.phase = 'film'; const id = D.dreamId(g.s); g.fresh = !g.own.includes(id); g.own = D.addDream(g.own, id); roll(g.s); return; }
    if (kind === 'fork') { g.phase = 'fork'; g.q = null; say(g, level === 4 ? `You choose! What does ${g.s.who[0].n} say?` : level < 3 ? 'You choose! Where does the story go now?' : 'You choose the word! Where does the story go now?'); return; }
    g.phase = kind; if (level > 3) { late(kind); return; } g.q = kind === 'next' ? D.makeNext(g.s, g.step.k, g.br, rnd) : kind === 'order' ? D.makeOrder(g.s, g.step.page, g.br, g.step.odd, rnd) : kind === 'end' ? D.makeEnd(g.s, g.br, rnd) : D.makeLink(g.step.k < 3 ? g.s['k' + g.step.k] : g.s.z[g.br], rnd);
    if (kind === 'order') say(g, g.step.page === 1 ? (g.step.odd ? 'This page is torn. Be careful: one piece lies!' : 'This page is torn. Put the pieces in order!') : 'Two stories are mixed up. Find the two pieces of your story!'); else if (kind === 'link') g.line = [...g.page, g.q.s.replace(/___/g, '…')].join(' ');
  };
  /** The stitches of levels 4 and 5. */
  const late = (kind) => {
    const s = g.s; if (kind === 'who') { g.q = D.makeWho(s, g.step.odd, rnd); open(); return; }
    if (level === 4) { const up = g.step.way === 'up'; if (!up) { g.page = [s.f[g.br], s.r[g.br]]; g.stage = 5; g.turned += 1; } g.q = D.makeMessage(s, g.step.way, g.br, rnd); say(g, up ? g.page.join(' ') : s.r[g.br]); return; }
    if (kind === 'next') g.q = D.makeDreamNext(s, g.step.k, rnd); else if (kind === 'link') { g.q = D.makeDreamLink(s, rnd); g.line = [...g.page, g.q.s.replace(/___/g, '…')].join(' '); }
    else if (kind === 'order') { g.page = g.page.slice(0, 1); g.stage = 5; g.turned += 1; g.q = D.makeKnot(s, rnd); say(g, 'Oh no, a knot! Put the pieces in order. Be careful: one piece lies!'); }
    else if (kind === 'tell') { g.page = [g.page[g.page.length - 1]]; g.stage = 7; g.q = D.makeDreamTell(s, rnd); say(g, g.page[0]); } else { g.q = D.makeLoose(s, rnd); g.cur = -1; g.calm = 1.2; say(g, "One line can't be true in your dream. Pull it out!"); }
  };
  const open = () => { g.picks = Array.from({ length: g.q.n }, () => -1); g.cur = 0; };
  const roll = (d) => { g.film = { d, k: -1 }; turnFilm(); }, turnFilm = () => { g.film.k += 1; g.held = 0; say(g, caption(g.film.d, g.film.k)); };
  /** The next picture of the film; after the last one the visit (or the look into the Dream Book) ends. */
  const roll1 = () => { if (g.film.k < SHOTS - 1) { turnFilm(); return; } if (g.over) shut(); else { g.film = null; next(); } };
  const mini = () => { const kind = g.step.id || own, q = D.makeMini(kind, rnd, used, D.bandOf(grade)); used.push(q.id); g.s = null; g.mini = q.id; g.q = q; g.phase = q.kind; g.page = [...q.page]; g.stage = 0; g.turned += 1; if (g.step.extra) seen.push(kind); g.cur = -1; if (q.kind === 'who') open(); say(g, q.kind === 'who' ? `${q.page[0]} Who says what?` : q.kind === 'tell' ? q.page[0] : q.kind === 'loose' ? "One line can't be true in this story. Pull it out!" : q.kind === 'next' ? q.page[0] : q.kind === 'order' ? 'Put the pieces in order!' : 'Which word joins the two threads?'); };
  const turn = (br) => { if (g.phase !== 'fork' || g.shown) return; g.br = br; g.page = level === 4 ? [D.forkLine(g.s, br), g.s.h] : [level < 3 ? D.forkLine(g.s, br) : `${D.forkLine(g.s, br, false)} …`]; g.stage = 4; g.turned += 1; const line = level === 4 ? g.page.join(' ') : level < 3 ? g.page[0] : D.forkLine(g.s, br, false); next(); say(g, line); };
  /** The child chooses the dreamer, the place, the friend, the gift: there is no wrong one. */
  const choose = (i) => { if (g.phase !== 'choose' || g.shown || i < 0 || i > 2) return; const { what } = g.step; g.s[D.CHOICES[what].key] = i; if (what) { const line = D.dreamLine(g.s, [0, 1, 3, 8][what]); if (what > 1) g.page = []; g.page.push(line); g.stage = [0, 1, 3, 8][what]; g.turned += what > 1 ? 1 : 0; next(); say(g, line); } else next(); };
  /** Books a stitch. pts: the points it brings, of: how many it could bring. */
  const mark = (pts, of) => { if (g.step.trial) return; if (g.step.extra) { if (pts) { back.mended(g.step.id); g.undone = Math.max(0, (g.undone || 0) - 1); g.pts += 5; g.gain = 5; } return; } g.n += 1; for (let i = 0; i < of; i++) g.marks.push(i < pts ? 'right' : 'wrong'); g.right += pts; if (pts < of) { g.streak = 0; const kind = level < 4 ? own : g.step.kind; back.missed(g.n, kind, kind); g.undone = (g.undone || 0) + 1; } else { g.streak += 1; if (g.step.skill) g.skills += 1; } g.gain = pts * 10 + (g.streak > 2 ? 5 : 0); g.pts += g.gain; };
  const show = (ok, more, min, line) => { g.shown = { ok, last: true, ...more, ...hold(min, line) }; if (!ok) g.balls = Math.min(6, g.balls + 1); say(g, line, ok ? 0.95 : 0.85); };
  /** The right line is on the page now, whatever she answered. */
  const weave = (...lines) => { if (g.phase === 'end') g.page = [...lines]; else g.page.push(...lines); g.stage = !g.s ? 0 : level === 4 ? g.stage : level === 5 ? { next: g.step.k, link: 4, order: 6, tell: 7 }[g.step.kind] : g.step.kind === 'order' ? (g.step.page === 1 ? 3 : 6) : g.step.kind === 'end' ? 5 : g.step.kind === 'link' && g.step.k === 4 ? 6 : g.stage + 1; };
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
  /** WHO: bubble i goes to the person under the arrow; a bubble that somebody has is taken back. */
  const lend = (i) => { if (g.shown || i < 0 || i >= g.q.bubbles.length) return; const at = g.picks.indexOf(i); if (at >= 0) { g.picks[at] = -1; g.cur = at; return; } g.picks[g.cur] = i; for (let k = 1; k <= g.q.n; k++) { const j = (g.cur + k) % g.q.n; if (g.picks[j] < 0) { g.cur = j; break; } } };
  const look = (i) => { if (!g.shown && i >= 0 && i < g.q.n) g.cur = i; };
  const match = () => {
    if (g.shown || g.picks.includes(-1)) return; const res = D.judgeWho(g.q, g.picks), last = res.ok || g.tries > 0; g.tries += 1; if (last) { mark(res.ok ? (g.tries === 1 ? 2 : 1) : 0, 2); if (!res.ok) g.picks = g.q.who.map((_, k) => g.q.bubbles.findIndex((b) => b.i === k)); }
    show(res.ok, { last, why: res.ok ? null : res, at: res.at }, res.ok ? 2.4 : last ? 4 : 3, res.ok ? [...g.q.right, ...(g.q.odd ? ['And the kitten says:', g.q.odd] : [])].join(' ') : last ? `Now look! ${g.q.right.join(' ')}` : res.line);
  };
  /** TELL: a tile goes to the end of the message, or back. */
  const lay1 = (i) => { if (g.shown || i < 0 || i >= g.q.words.length) return; const at = g.picks.indexOf(i); if (at >= 0) g.picks.splice(at, 1); else if (g.picks.length < g.q.n) g.picks.push(i); };
  const tell1 = () => { if (g.shown || g.picks.length < g.q.n) return; const w = g.picks.map((p) => g.q.words[p]), ok = D.rightTell(g.q, w), why = ok ? null : D.reasonTell(g.q, w); mark(ok ? 1 : 0, 1); weave(g.q.right); show(ok, { why, words: w }, ok ? 1.8 : 3.4, ok ? g.q.right : why.line); };
  /** LOOSE: pull line i out (nothing is chosen at first, so an Enter that came too late for the last message pulls nothing). The first mistake shows where to look again. */
  const pull = (i) => {
    if (g.shown || i < 0 || i >= g.q.lines.length) return; g.cur = i; const ok = i === g.q.a, last = ok || g.tries > 0; g.tries += 1; if (last) mark(ok ? (g.tries === 1 ? 2 : 1) : 0, 2); const why = last ? D.reasonLoose(g.q, ok) : { line: g.s ? 'No, that one is true. You wove it yourself! Read the dream again.' : 'No, that one can be true. Read the story again.', mark: '' };
    show(ok, { i, last, why }, last ? 3.4 : 2.4, why.line);
  };
  const outcome = () => ({ goal: g.right >= D.NEED, clean: g.right === D.POINTS, skill: g.skills >= D.skillsOf(level) && !helper, helper });
  const flip = (d) => { if (level === 5) { if (g.reading >= 0) { g.reading = (g.reading + d + g.own.length) % g.own.length; roll(D.openDream(g.own[g.reading])); } return; } if (g.reading >= 0) { g.reading = (g.reading + d + g.book.length) % g.book.length; tell(); } }, tell = () => { const e = D.openEnding(g.book[g.reading]); g.line = D.whole(e.s, e.br).join(' '); };
  const openBook = () => { if (level === 5) { g.reading = g.own.length - 1; roll(D.openDream(g.own[g.reading])); } else if (g.book.length) { g.reading = g.book.length - 1; tell(); } }, shut = () => { g.reading = -1; g.film = null; g.endT = Math.min(g.endT, 3); }, leave = () => { if (g.endT > 0.8) g.endT = 99; };
  // ---- hands
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the last line of the page, then the strips she reads now
  g.whyLine = () => {
    const { q, s, page, phase } = g, last = page[page.length - 1]; if (phase === 'tale') return g.line; if (phase === 'film') return g.film && caption(g.film.d, g.film.k); if (g.shown && phase !== 'loose' && (g.shown.last !== false)) return last;
    if (phase === 'fork') return s ? [last, D.forkLine(s, 0, level !== 3), D.forkLine(s, 1, level !== 3)] : ''; if (phase === 'choose') return [last, D.CHOICES[g.step.what].ask]; if (!q) return '';
    if (phase === 'link') return [q.s, last]; if (phase === 'end') return [q.start, ...q.options.map((o) => o.t)]; if (phase === 'tell') return last; if (phase === 'loose') return q.lines.map((o) => o.t || o);
    return phase === 'order' ? q.scraps.map((o) => o.t) : phase === 'who' ? [...(g.shown ? [] : q.bubbles.map((o) => o.t)), ...page] : phase === 'next' ? [last, ...q.options.map((o) => o.t)] : '';
  };
  g.info = () => (level === 5 ? `${g.right}/${D.POINTS} ✔ · ${g.pts}đ · ${g.own.length} giấc mơ` : `${g.right}/${D.POINTS} ✔ · ${g.pts}${level > 3 ? 'đ · Sách' : ' điểm · Sách Mơ'} ${g.book.filter((x) => D.openEnding(x).s.band === D.bandOf(grade)).length}/${D.ENDINGS}`);
  g.key = (code) => {
    const enter = code === 'Enter' || code === 'NumpadEnter' || code === 'Space'; if (g.over) { if (g.reading >= 0) { if (code === 'ArrowLeft') flip(-1); else if (code === 'ArrowRight') flip(1); else if (enter && level === 5) { if (g.held > 0.6) roll1(); } else if (enter || code === 'KeyB') shut(); } else if (code === 'KeyB') openBook(); else if (enter) leave(); return; }
    if (!g.step) return; if (g.phase === 'tale') { if (enter && g.held > 0.6) next(); return; } if (g.phase === 'film') { if (enter && g.held > 0.6) roll1(); return; } if (skip(g)) return; const i = pickIndex(code, 4);
    if (level > 3 && lateKey(code, enter)) return;
    if (g.phase === 'fork') turnKey(i); else if (g.phase === 'next' || g.phase === 'end') answer(i); else if (code === 'Backspace' || code === 'Delete') g.picks.pop(); else if (enter) sew(); else put(i);
  };
  const lateKey = (code, enter) => {
    const i = pickIndex(code, 9), step1 = code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : code === 'ArrowRight' || code === 'ArrowDown' ? 1 : 0, erase = code === 'Backspace' || code === 'Delete'; if (g.phase === 'choose') { choose(i); return true; }
    if (g.phase === 'who') { if (enter) match(); else if (step1) look((g.cur + step1 + g.q.n) % g.q.n); else if (erase) { const at = g.picks[g.cur] >= 0 ? g.cur : (g.cur + g.q.n - 1) % g.q.n; g.picks[at] = -1; g.cur = at; } else lend(i); return true; }
    if (g.phase === 'tell') { if (enter) tell1(); else if (erase) g.picks.pop(); else lay1(i); return true; }
    if (g.phase === 'loose') { const n = g.q.lines.length; if (enter) pull(g.cur); else if (step1) g.cur = g.cur < 0 ? (step1 > 0 ? 0 : n - 1) : (g.cur + step1 + n) % n; else pull(code === 'Digit0' || code === 'Numpad0' ? 9 : i); return true; } return false;
  };
  const lateClick = (x, y) => {
    const hit = (n, f) => Array.from({ length: n }, (_, i) => i).findIndex((i) => inBox(x, y, f(i))); if (g.phase === 'choose') { choose(hit(3, door)); return true; }
    if (g.phase === 'who') { if (inBox(x, y, PIC)) { const p = spotsOf(g); look(p.map((q, k) => [Math.min(Math.hypot(x - PIC.x - q.x, y - PIC.y - q.y), Math.hypot(x - PIC.x - q.tx, y - PIC.y - q.ty)), k]).sort((a, b) => a[0] - b[0])[0][1]); } else if (inBox(x, y, SEW)) match(); else lend(hit(g.q.bubbles.length, (i) => strip(i, g.q.bubbles.length))); return true; }
    if (g.phase === 'tell') { if (inBox(x, y, SEW)) tell1(); else if (inBox(x, y, LINKCARD)) g.picks.pop(); else { const b = tiles(g.q); lay1(hit(b.length, (i) => b[i])); } return true; }
    if (g.phase === 'loose') { pull(hit(g.q.lines.length, (i) => row(i, g.q.lines.length))); return true; } return false;
  };
  const turnKey = (i) => { if (i === 0 || i === 1) turn(i); };
  g.click = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { if (!g.over || g.reading >= 0) again(g); return; } if (g.over) { if (g.film) { if (inBox(x, y, LEFTB)) flip(-1); else if (inBox(x, y, RIGHTB)) flip(1); else if (inBox(x, y, SHUT)) shut(); else if (g.held > 0.6 && inBox(x, y, NEXT)) roll1(); } else if (g.reading >= 0) { if (inBox(x, y, PREV)) flip(-1); else if (inBox(x, y, FWD)) flip(1); else if (inBox(x, y, NEXT)) shut(); } else if (inBox(x, y, BOOK)) openBook(); else if (inBox(x, y, DONE)) leave(); return; }
    if (!g.step) return; if (g.phase === 'tale') { if (g.held > 0.6 && inBox(x, y, NEXT)) next(); return; } if (g.phase === 'film') { if (g.held > 0.6 && inBox(x, y, NEXT)) roll1(); return; } if (skip(g)) return; if (level > 3 && lateClick(x, y)) return;
    if (g.phase === 'fork') turnKey(DOORS.findIndex((b) => inBox(x, y, b))); else if (g.phase === 'next' || g.phase === 'end') answer(g.q.options.findIndex((_, i) => inBox(x, y, strip(i, g.q.options.length))));
    else if (g.phase === 'order') { if (inBox(x, y, SEW)) sew(); else put(g.q.scraps.findIndex((_, i) => inBox(x, y, strip(i, g.q.scraps.length)))); } else if (inBox(x, y, LINKCARD)) g.picks.pop(); else put(g.q.words.findIndex((_, i) => inBox(x, y, bead(i, g.q.words.length))));
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.film) { g.held += dt; if (g.film.k < SHOTS - 1 && g.held > Math.max(4.5, readTime(caption(g.film.d, g.film.k), true) + 1.4)) turnFilm(); return; } if (g.over) { if (g.reading < 0) g.endT += dt; return; } if (g.phase === 'tale') { g.held += dt; return; }
    if (!g.shown || !wane(g, dt)) return; if (g.shown.last) { next(); return; } g.shown = null; if (g.phase === 'who') open(); else g.picks = []; g.cur = g.phase === 'loose' ? -1 : g.cur; g.calm = 0.5;      // a torn page may be mended once
  };
  g.done = () => (g.over && g.endT > WAIT ? { id: 'dream', score: g.right, right: g.right, asked: D.POINTS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, undone: g.undone || 0, keep: level === 5 ? { own: g.own } : { book: g.book }, text: level === 5 ? `Dream Weaver: ${g.right} of ${D.POINTS} points, and a dream of your own!` : `Dream Weaver: ${g.right} of ${D.POINTS} points, ${D.STORIES} stories in your Dream Book!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t);
  return g;
}

/** Where the people of a WHO stand in the picture. */
const spotsOf = (g) => (g.s ? SPOTS[g.s.plot] : PAIR);
/** The pictures of the single stitches of levels 4 and 5. */
const MINI2 = { 'm.pets': (c, t) => pair(c, ['the dog', 'the cat'], t), 'm.late': (c, t) => pair(c, ['the rabbit', 'the snail'], t), 'm.cold': (c, t) => pair(c, ['the sheep', 'the dragon'], t), 'm.dog': (c, t) => lone(c, 'the dog', t), 'm.home': (c, t) => lone(c, 'the snail', t), 'm.gold': (c, t) => lone(c, 'the owl', t),
  'm.car': (c, t) => { const x = 115 + Math.sin(t * 1.2) * 8; for (const k of [-1, 1]) K.oval(c, x + k * 34, 222, 13, 13, '#3a3448', K.INK, 2.4); K.animal(c, 'snail', x + 4, 196, 62, { t, shade: false }); K.shape(c, () => { c.moveTo(x - 66, 218); c.lineTo(x - 62, 190); c.lineTo(x + 58, 186); c.quadraticCurveTo(x + 72, 200, x + 66, 218); }, '#e8443a', K.INK, 2.6); K.oval(c, x + 60, 200, 6, 6, '#ffe88a', K.INK, 2); for (let i = 0; i < 3; i++) K.line(c, [[x - 78 - i * 5, 194 + i * 9], [x - 98 - i * 5, 194 + i * 9]], '#ffffff', 3); },
  'm.choc': (c, t) => { for (const [x, y, s] of [[60, 60, 1], [160, 48, 1.2]]) K.cloud(c, x, y, s, '#c89a78', '#9a6a4a'); for (let i = 0; i < 14; i++) { const u = (t * 0.7 + K.chance(i)) % 1; K.oval(c, 20 + i * 14.4, 74 + u * 142, 3, 5, '#7a4a2a', K.INK, 1); } K.person(c, NICO, 115, 236, 104, { t, mood: 'glad', arm: 'up', item: 'cup', itemSize: 32 }); },
  'm.crown': (c, t) => { const h = Math.abs(Math.sin(t * 3)) * 6; K.animal(c, 'frog', 115, 228 - h, 104, { t }); K.item(c, 'crown', 115, 116 - h, 48, { t }); } };

// ---------------------------------------------------------------- the pictures
const LINKCARD = { x: 14, y: 346, w: 440, h: 118 }, PLUM = '#4a2a78', TORN = '#fff8e4', EDGE = '#a8865a';
/** A sentence on a strip: one line when it fits, or else two of about the same length (15 units or more). */
const FITS = new Map();
function lay(c, s, w, h) { const id = `${s}|${w}|${h}`; let f = FITS.get(id); if (f) return f; for (let px = 17; ; px -= 0.5) { const lines = K.wrapText(c, s, px, w); if (px <= 15 || lines.length * px * 1.2 <= h) { f = { px, lines }; break; } } if (f.lines.length === 2) { let at = w; while (at > w * 0.5 && K.wrapText(c, s, f.px, at - 10).length === 2) at -= 10; f.lines = K.wrapText(c, s, f.px, at); } if (FITS.size > 240) FITS.clear(); FITS.set(id, f); return f; }
const written = (c, s, x, y, w, h, col = K.TEXT) => { const f = lay(c, s, w, h); f.lines.forEach((l, i) => K.label(c, l, x, y + h / 2 + (i - (f.lines.length - 1) / 2) * f.px * 1.2, f.px, col, { align: 'left', weight: 700 })); };
/** A piece of paper with torn ends. */
const scrap = (c, b, fill = TORN, edge = EDGE, lw = 2.4) => K.shape(c, () => { c.moveTo(b.x + 6, b.y); c.lineTo(b.x + b.w - 6, b.y); for (let i = 1; i <= 6; i++) c.lineTo(b.x + b.w - (i % 2 ? 0 : 7), b.y + b.h * i / 6); c.lineTo(b.x + 6, b.y + b.h); for (let i = 5; i >= 0; i--) c.lineTo(b.x + (i % 2 ? 0 : 7), b.y + b.h * i / 6); }, fill, edge, lw);
const needle = (c, x, y, r, s = 1) => K.at(c, x, y, { r, s }, () => {
  // a silver needle with a round eye and a purple thread behind it
  c.lineCap = 'round'; for (const [col, w] of [['#5a2f8a', 4.2], ['#b07ae6', 2.4]]) { c.beginPath(); c.moveTo(0, -17); c.bezierCurveTo(13, -31, -11, -41, 5, -56); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  K.shape(c, () => { c.moveTo(-2.6, -9); c.bezierCurveTo(-6.4, -25, 6.4, -25, 2.6, -9); c.lineTo(0, 23); }, '#dfe7f5', K.INK, 1.6); K.oval(c, 0, -15.5, 1.3, 3.2, '#5a2f8a', null); K.line(c, [[-0.8, -7], [-0.2, 12]], '#ffffff', 1.3);
});
const thread = (c, x0, y0, x1, y1, col, t, w = 4) => { const m = (x0 + x1) / 2, d = Math.sin(t * 2.4) * 5; K.bend(c, [x0, y0], [m, (y0 + y1) / 2 + 14 + d], [x1, y1], K.darker(col, 0.35), w + 2.6); K.bend(c, [x0, y0], [m, (y0 + y1) / 2 + 14 + d], [x1, y1], col, w); };

const paper = (c) => { c.fillStyle = '#4a4392'; c.fillRect(0, 0, 420, 168); for (let i = 0; i < 30; i++) K.oval(c, K.chance(i) * 420, K.chance(i + 50) * 120, 1.2, 1.2, 'rgba(255,250,220,.7)', null); K.inside(c, () => c.rect(0, 0, 420, 168), () => K.oval(c, 210, 176, 260, 40, '#8a6ac0', null)); };
const IDEA = [
  (c, t) => { paper(c); const u = t % 5, br = u < 2.6 ? 0 : 1; for (const i of [0, 1]) { const x = 82 + i * 186, on = i === br; if (on) K.oval(c, x + 35, 84, 62, 72, 'rgba(255,240,170,.35)', null); doorway(c, x, 26, 70, 122, i ? '#ffcf4a' : '#5aa8e0'); K.at(c, x + 35, 78, { s: on ? 1.05 : 0.9 }, () => SIGNS.train[i](c, 0, 0, t)); } K.person(c, ELLA, 210, 160, 84, { t, mood: 'happy', arm: 'point', flip: br === 0 }); },
  (c, t) => { paper(c); const k = K.ease(K.clamp((t % 5 - 1.2) / 0.8)), a = { x: 40, y: 24 + k * 56, w: 340, h: 46 }, b = { x: 40, y: 88 - k * 56, w: 340, h: 46 }; scrap(c, a); scrap(c, b); richText(c, 'The key opened a tiny door.', a.x + 22, a.y + 2, 300, 42, { max: 19, marks: ['The key'] }); richText(c, 'Ella found a key in her soup.', b.x + 22, b.y + 2, 300, 42, { max: 19, marks: ['a key'] }); if (k > 0.98) { for (let i = 0; i < 5; i++) K.line(c, [[60 + i * 70, 74], [72 + i * 70, 84]], '#f0c04a', 3.4); needle(c, 396, 78, 1.2); } K.item(c, 'key', 210, 148, 34, { t }); },
  (c, t) => { paper(c); const br = t % 5 < 2.6 ? 0 : 1; scrap(c, { x: 22, y: 58, w: 142, h: 50 }); K.label(c, 'Ella was afraid,', 93, 83, 17, K.TEXT); [['so', 'she ran away.', '#ff9a7a'], ['but', 'she went in.', '#7ac8a0']].forEach(([w, e, col], i) => { const y = 42 + i * 78, on = i === br; c.globalAlpha = on ? 1 : 0.5; thread(c, 164, 83, 206, y, col, t); K.box(c, 200, y - 17, 54, 34, 17, col, K.INK, 2.4); K.label(c, w, 227, y, 19, K.TEXT); thread(c, 254, y, 284, y, col, t); scrap(c, { x: 280, y: y - 22, w: 126, h: 44 }); K.label(c, e, 343, y, 16.5, K.TEXT); c.globalAlpha = 1; }); },
  (c, t) => { paper(c); const u = t % 5, k = K.ease(K.clamp((u - 1.6) / 0.9)); K.at(c, 96, 160, { sx: 0.5, sy: 0.5 }, () => dino(c, 0, 0, 1, { t, mood: 'sad', gap: false })); mouse(c, 330, 150, 1.5, { t }); const box = (s, x, y, to, col) => { K.bubble(c, x - 92, y - 21, 184, 42, to, y + 38, { tone: 'paper' }); K.box(c, x - 88, y - 17, 176, 34, 9, null, col, 3); K.label(c, s, x, y, 17, K.TEXT, { max: 170 }); }; box('Help! A butterfly!', 306 - k * 204, 30 + Math.sin(k * Math.PI) * 22, 306 - k * 170, '#7ab8f0'); box('Great! A storm!', 108 + k * 206, 30 - Math.sin(k * Math.PI) * 6 + Math.sin(k * Math.PI) * 60, 108 + k * 206, '#8ad08a'); if (k > 0.98) for (const x of [44, 384]) K.tick(c, x, 84, 14); K.animal(c, 'cat', 216, 162, 52, { t }); wool(c, 252, 152, 11, '#e0463c', t * 2); },
  (c, t) => { c.save(); dreamBack(c, 420, 168, 9, FILMED); dreamLive(c, 420, 168, 9, FILMED, t, (t % 5) * 0.9); c.restore(); for (const y of [0, 154]) { K.box(c, -4, y, 428, 14, 0, '#2a2440', null); for (let i = 0; i < 17; i++) K.box(c, 8 + i * 25, y + 4, 12, 6, 2, '#fff6df', null); } },
];
const FILMED = { band: 'A', hero: 0, place: 2, friend: 0, gift: 0 };

function painter(g) {
  const base = dreamArt(), fx = new K.Fx(), still = K.layer(560, 560, (c) => panels(c, g));
  // two pictures: the one that is there and the one that is being woven over it
  const nameOf = () => (g.s ? `${g.s.plot}|${g.stage}|${g.s.level === 5 ? codeOf(g.s) : Math.max(0, g.br)}` : `mini|${g.mini}`);
  const pics = [0, 1].map(() => { const p = { id: '' }; p.layer = K.layer(PIC.w, PIC.h, (c) => { const [a, n, b] = p.id.split('|'); if (SCENES[a] && (+n || a === 'own')) SCENES[a].back(c, +n, +b); }); return p; });
  const A = { last: 0, sh: null, age: 0, q: null, sheet: 0, wove: 9, turned: 0, leaf: 9, was: '', phase: '', since: 0, held: 0, cat: 0, pic: 9, film: '', shot: 0 };
  function step(t) {
    const dt = K.clamp(t - A.last, 0, 0.1); A.last = t; A.age += dt; A.sheet += dt; A.wove += dt; A.leaf += dt; A.since += dt; A.pic += dt; A.shot += dt; A.cat = Math.max(0, A.cat - dt); fx.update(dt);
    if (g.q !== A.q) { A.q = g.q; A.sheet = 0; } if (g.phase !== A.phase) { A.phase = g.phase; A.since = 0; if (g.phase === 'over' && g.result.goal) for (const x of [28, 532]) fx.confetti(x, 440, 16, 0.6); if (g.phase === 'tale') fx.sparkle(172, 440, 16, 110); }
    if (g.shown !== A.sh) { A.sh = g.shown; A.age = 0; if (A.sh) { if (A.sh.ok) fx.sparkle(PIC.x + PIC.w / 2, PIC.y + 120, 16, 110); else A.cat = 2.2; if (g.phase === 'who' && g.q.odd && A.sh.last) A.cat = 6; } }
    if (g.turned !== A.turned) { A.turned = g.turned; A.leaf = 0; } const id = nameOf(); if (pics[0].id !== id && g.phase !== 'start') { const clean = A.leaf < 0.05 || !pics[0].id; pics.reverse(); pics[0].id = id; pics[0].layer.redraw(); A.pic = 0; A.wove = clean ? 9 : 0; }
  }
  const scene = (c, id, layer, t) => { const [a, n, b] = id.split('|'); if (MINI2[n]) { plain(c, 'none', t); MINI2[n](c, t); return; } if (!SCENES[a]) { plain(c, n, t); return; } if (!+n && a !== 'own') { plain(c, '', t); return; } if (layer) layer.draw(c); else SCENES[a].back(c, +n, +b); SCENES[a].live(c, +n, +b, t, A.pic); };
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
    const { q, shown: sh, phase } = g, told = sh && sh.last, extra = g.step && (g.step.trial || g.step.extra); K.label(c, g.s ? (g.s.level === 5 ? (g.s.hero < 0 ? 'Your own dream' : `${D.HEROES[g.s.hero].n}'s Dream`) : g.s.title) : g.step && g.step.trial ? 'A small try, no points' : 'Once more!', 158, 35, 19, PLUM, { max: 246 }); if (!extra) K.steps(c, 330, 36, Array.from({ length: D.POINTS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 18, 6);
    const help = (g.helper && !sh && q ? D.helpMarks(q) : []).map(asQuote), marks = sh && sh.last && phase === 'who' ? q.who.map((w) => w.m) : sh && sh.why && sh.why.mark ? [asQuote(sh.why.mark)] : help, style = sh ? 'glow' : 'line', built = phase === 'order' && !told ? (sh ? sh.built : g.picks.map((p) => q.scraps[p].t)) : [], lines = [...g.page, ...built], fresh = told && sh.ok && phase !== 'who' ? (phase === 'end' ? 0 : g.page.length - (phase === 'order' ? q.n : 1)) : -1;
    const end = lines.length ? column(c, lines, LEFT.x, LEFT.top + 4, LEFT.w, (phase === 'order' && !sh && D.LEVELS.indexOf(g.levelRow) < 3 ? 280 : phase === 'who' || (phase === 'order' && !sh) || ((phase === 'tell' || phase === 'choose') && !sh) ? 278 : phase === 'fork' ? 292 : 322) - LEFT.top, { marks, style, hot: fresh, bad: sh && !told && phase === 'order' ? g.page.length + sh.at : -1 }) : LEFT.top + 6; A.foot = end;
    if (phase === 'order' && !sh) { const full = g.picks.length === q.n; if (full) K.button(c, SEW, 'Sew it!', { key: 'Space', tone: 'green', px: 21 }); else for (let i = g.picks.length; i < q.n; i++) { const y = end + (i - g.picks.length) * 36; if (y > 306) break; K.oval(c, LEFT.x + 10, y + 13, 11, 11, '#f3e4fa', '#9a72bc', 2); K.label(c, String(i + 1), LEFT.x + 10, y + 13, 15, PLUM); c.setLineDash?.([6, 6]); K.line(c, [[LEFT.x + 30, y + 22], [LEFT.x + LEFT.w, y + 22]], '#b99ad4', 2.2); c.setLineDash?.([]); } }
    if (LATE.includes(phase)) { late(c, q, sh, end); return; }
    if (phase === 'fork') { fork(c); return; } if (phase === 'link') { linkCard(c, q, sh); return; } const list = phase === 'order' ? q.scraps : q.options;
    if (sh && !sh.ok && phase !== 'order') { [q.options[sh.i], q.options[q.a]].forEach((o, i) => { const b = strip(i, 4); K.button(c, b, '', { state: i ? 'right' : 'wrong', tone: 'cream' }); written(c, lead(q) + o.t, b.x + 24, b.y + 1, b.w - 60, b.h - 6, i ? '#144a22' : '#6e2210'); }); return; }
    if (sh && !sh.ok) return;
    list.forEach((o, i) => { const b = strip(i, list.length), at = g.picks.indexOf(i), born = K.clamp((A.sheet - i * 0.05) / 0.25); if (born < 1) c.globalAlpha = 0.35 + 0.65 * born;
      if (phase === 'order') { const used = at >= 0; scrap(c, { ...b, y: b.y + 4 }, 'rgba(30,16,60,.3)', null); scrap(c, b, used ? '#efe2f8' : TORN, used ? '#8a55b8' : EDGE, used ? 3 : 2.4); K.keycap(c, NUM[i], b.x + 24, b.y + b.h / 2, 11); written(c, o.t, b.x + 44, b.y, b.w - 88, b.h, used ? '#7a68a0' : K.TEXT); if (used) K.badge(c, at + 1, b.x + b.w - 25, b.y + b.h / 2, 14, '#8a55b8'); }
      else { const right = sh && i === q.a; K.button(c, b, '', { key: NUM[i], tone: 'cream', state: right ? 'right' : sh ? 'off' : 'normal' }); written(c, lead(q) + o.t, b.x + 40, b.y + 1, b.w - (right ? 76 : 54), b.h - 6, right ? '#144a22' : sh ? '#a89c80' : K.TEXT); } c.globalAlpha = 1; });
  }
  const LATE = ['who', 'tell', 'choose', 'loose'], asQuote = (m) => (m === 'I' ? '"I ' : g.phase === 'tell' && /^\w+$/.test(m) ? m + ' ' : m), tag = (c, s, x, y, col, px = 15.5) => { const w = 18 + s.length * px * 0.56; K.box(c, x - w / 2, y - 12, w, 24, 12, col, K.INK, 2.2); K.label(c, s, x, y + 0.5, px, K.TEXT, { max: w - 8 }); };
  /** The strips, tiles, doors and threads of levels 4 and 5. */
  function late(c, q, sh, end) {
    const { phase } = g; if (phase === 'choose') { [0, 1, 2].forEach((i) => { const b = door(i), { what } = g.step; K.button(c, b, '', { tone: ['blue', 'sun', 'lilac'][i] }); K.box(c, b.x + 7, b.y + 7, b.w - 14, b.h - 19, 9, '#fffaec', K.INK, 2); const s = what ? D.DREAM[g.s.band][D.CHOICES[what].key][i].go : D.HEROES[i].n; richText(c, s, b.x + 12, b.y + 128, b.w - 24, 58, { max: what ? 18 : 23, min: 15, align: 'center' }); }); if (end < 250) richText(c, D.CHOICES[g.step.what].ask, LEFT.x, end + 8, LEFT.w, 54, { max: 21, min: 17, col: '#8a55b8' }); return; }
    if (phase === 'who') {
      const n = q.bubbles.length, first = sh && !sh.ok && !sh.last; if (!sh && !g.picks.includes(-1)) K.button(c, SEW, 'Sew it!', { key: 'Space', tone: 'green', px: 21 }); else if (!sh && end < 306) K.label(c, 'Who says what?', LEFT.x, end + 10, 19, '#8a55b8', { align: 'left' }); if (first) return;
      q.bubbles.forEach((o, i) => { const b = strip(i, n), k = g.picks.indexOf(i), cat = sh && o.i < 0; K.button(c, b, '', { key: sh ? undefined : NUM[i], tone: 'cream', state: sh && k >= 0 ? 'right' : 'normal' }); const mark = k >= 0 || cat; written(c, `"${o.t}"`, b.x + (sh ? 16 : 40), b.y + 1, b.w - (sh ? 32 : 56) - (mark ? 116 : 0), b.h - 6, sh && k >= 0 ? '#144a22' : K.TEXT); if (mark) tag(c, cat ? 'the kitten' : q.who[k].n, b.x + b.w - 64, b.y + b.h / 2 - 3, cat ? '#f0c04a' : SPEAKER[k], 15); }); return;
    }
    if (phase === 'tell') { message(c, q, sh); return; }
    // the small try: four strips under the book
    if (q.lines.length < 5) { if (!sh) K.para(c, "Which line can't be true in this story?", LEFT.x, LEFT.top + 40, LEFT.w, 90, { max: 24, min: 18, col: PLUM }); else richText(c, sh.why.line, LEFT.x, LEFT.top + 34, LEFT.w, 130, { max: 22, min: 16, align: 'center', marks: [sh.why.mark] }); threads(c, q, sh); return; }
  }
  function threads(c, q, sh) {
    const n = q.lines.length; q.lines.forEach((s, i) => { const b = row(i, n), out = sh && sh.last && i === q.a, bad = sh && i === sh.i && !sh.ok, at = sh && sh.last && i === q.at; scrap(c, { ...b, y: b.y + 3 }, 'rgba(30,16,60,.3)', null); scrap(c, b, out ? '#ffdccf' : at ? '#fff2ae' : bad ? '#efe2f8' : TORN, out ? '#d8603a' : EDGE, 2.2); K.label(c, String((i + 1) % 10), b.x + 20, b.y + b.h / 2, 15, PLUM);
      const m = (sh && sh.last && at) || (g.helper && !sh && i === q.at) ? [q.mark] : []; if (m.length) richText(c, s, b.x + 38, b.y, b.w - 52, b.h, { max: 17, min: 15, marks: m, style: sh ? 'glow' : 'line' }); else written(c, s, b.x + 38, b.y, b.w - 52, b.h, out ? '#7a2410' : K.TEXT); if (out) K.line(c, [[b.x + 36, b.y + b.h / 2], [b.x + b.w - 14, b.y + b.h / 2]], 'rgba(216,64,40,.5)', 2.4); });
  }
  /** The message: who tells it to whom, how it begins, the tiles that are laid. */
  function message(c, q, sh) {
    const b = { ...LINKCARD, h: 106 }, got = sh ? sh.words : g.picks.map((p) => q.words[p]); scrap(c, { ...b, y: b.y + 4 }, 'rgba(30,16,60,.3)', null); scrap(c, b); K.label(c, `${q.via || 'You'} ${q.via ? 'tells' : 'tell'} ${q.to}:`, b.x + 20, b.y + 18, 16, '#8a55b8', { align: 'left', max: b.w - 40 });
    const parts = [q.s, ...Array.from({ length: q.n }, (_, i) => got[i] || '')]; let px = 20, rows; for (; ; px--) { rows = [[]]; let at = 0; c.font = `800 ${px}px sans-serif`; for (const [k, s] of parts.entries()) { const w = s ? c.measureText(s).width + (k ? 16 : 6) : 62; if (at && at + w > b.w - 34) { rows.push([]); at = 0; } rows[rows.length - 1].push({ s, k, x: at, w }); at += w + 5; } if (px <= 15 || rows.length < 3) break; }
    const high = Math.min(38, px * 1.75), y0 = b.y + 66 - (rows.length - 1) * high / 2; rows.forEach((r, i) => r.forEach(({ s, k, x, w }) => { const X = b.x + 18 + x, y = y0 + i * high; if (!k) { K.label(c, s, X, y, px, K.TEXT, { align: 'left' }); return; } const ok = sh && (sh.ok || s === q.a[k - 1]), now = !sh && k === got.length + 1; if (!s) c.setLineDash?.([5, 4]); K.box(c, X, y - px * 0.78, w, px * 1.52, 9, s ? (sh ? (ok ? '#bff0b0' : '#ffc8b4') : '#ffe9a8') : now ? '#fff3c4' : '#f3e4fa', s ? K.INK : now ? K.C.orange : '#9a72bc', 2.2); c.setLineDash?.([]); K.label(c, s, X + w / 2, y, px, sh && !ok ? '#8a2a10' : K.TEXT); }));
    if (sh && !sh.ok) return; if (!sh && got.length === q.n) K.button(c, SEW, 'Say it!', { key: 'Space', tone: 'green', px: 21 }); const at = tiles(q); at.forEach((z, i) => { const used = sh || g.picks.includes(i); K.button(c, z, '', { state: used ? 'off' : 'normal', tone: 'cream', r: 10 }); K.label(c, String(i + 1), z.x + 10, z.y + 11, 13, '#8a6a40'); K.label(c, q.words[i], z.x + z.w / 2 + 6, z.y + z.h / 2 - 1, at.px, used ? '#a89c80' : K.TEXT, { max: z.w - 22 }); });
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
    const link = g.phase === 'link' || g.phase === 'tell', y = link ? 470 : 550, x = link ? 512 : 514, bad = sh && !sh.ok; if (link) K.oval(c, 508, 468, 46, 8, 'rgba(255,240,220,.35)', null);
    if (!link) for (let i = 0; i < Math.min(g.balls, 6); i++) wool(c, 474 + (i % 3) * 34, 440 - Math.floor(i / 3) * 24 - (i % 3 === 1 ? 5 : 0), 11.5, ['#e0463c', '#4a90d0', '#f0b030', '#5ab07a', '#c86ac0', '#f08a4a'][i], 0);
    K.person(c, 'weaver', x, y, link ? 104 : 96, { t, mood: !sh ? 'happy' : bad ? 'talk' : 'glad', arm: !sh ? 'hold' : bad ? 'point' : 'up', flip: true }); const j = A.cat > 0 ? Math.abs(Math.sin(t * 8)) * 0.35 : 0, cx = link ? 474 : 474 + (A.cat > 0 ? Math.sin(t * 5) * 6 : 0);
    K.animal(c, 'cat', cx, link ? 474 : 553, 42, { t, hop: j, mood: bad ? 'glad' : 'happy' }); if (bad && A.age < 1.4) { const k = K.clamp(A.age / 0.9), u = K.ease(k); wool(c, 60 + (cx - 34 - 60) * u, 372 + (link ? 86 : 160) * u - Math.sin(k * Math.PI) * 50, 13, '#e0463c', t * 5); }
  }
  function why(c, sh) {
    if (!sh || sh.ok || A.age < 0.25 || g.phase === 'loose') return; if (g.phase === 'who' && sh.last) { K.bubble(c, 462, 372, 90, 56, 508, 452); K.para(c, 'Now look!', 466, 374, 82, 52, { max: 18, min: 16 }); return; }
    const s = K.pop(K.clamp((A.age - 0.25) / 0.25)), link = g.phase === 'link' || g.phase === 'tell', torn = g.phase === 'order' || g.phase === 'who', b = link ? { x: 14, y: 474, w: 440, h: 74 } : torn ? { x: 14, y: 372, w: 436, h: 100 } : { x: 14, y: 456, w: 436, h: 88 };
    const to = link ? [488, 440] : [482, 502]; K.at(c, to[0], to[1], { s: Math.max(0.05, s) }, () => K.at(c, -to[0], -to[1], {}, () => { K.bubble(c, b.x, b.y, b.w, b.h, to[0], to[1]); richText(c, sh.why.line, b.x + 16, b.y + 4, b.w - 32, b.h - (torn ? 34 : 8), { max: 21, min: 16, align: 'center', marks: sh.why.mark ? [g.phase === 'tell' ? `"${sh.why.mark}"` : sh.why.mark] : [] }); if (torn) K.label(c, sh.last ? 'Trang sách đúng là như ở trên con nhé.' : g.phase === 'who' ? 'Con ghép lại lần nữa nhé!' : 'Con xếp lại lần nữa nhé!', b.x + b.w / 2, b.y + b.h - 17, 15.5, K.SOFT, { weight: 700, max: b.w - 24 }); }));
  }
  /** A whole story: page one, page two, two small pictures. */
  function story(c, s, br, t, buttons) {
    const lines = D.whole(s, br), cut = s.level < 3 ? 3 : 3; K.label(c, s.title, 158, 35, 19, PLUM, { max: 246 }); column(c, lines.slice(0, cut), LEFT.x, LEFT.top + 4, LEFT.w, 306, { max: 18, gap: 14 }); K.line(c, [[320, 51], [470, 51]], '#d8b8ea', 2); K.star(c, 395, 51, 6, '#f0c04a', '#8a6a44', 1.4, 4, 0.4); column(c, lines.slice(cut), 320, LEFT.top + 4, 218, 306, { max: 18, gap: 14 });
    const z = 0.52; [3, 6].forEach((n, i) => K.at(c, 28 + i * 146, 404, { r: i ? 0.02 : -0.02 }, () => frameAt(c, 0, 0, PIC.w * z, PIC.h * z, () => K.at(c, 0, 0, { s: z }, () => { const p = small[i], id = `${s.plot}|${n}|${br}`; if (p.id !== id) { p.id = id; p.layer.redraw(); } p.layer.draw(c); SCENES[s.plot].live(c, n, br, t); })))); buttons();
  }
  /** WHO: the names in the picture, an arrow over the one who gets the next bubble; afterwards they talk one after the other. */
  function people(c, t) {
    const { q, shown: sh } = g, p = spotsOf(g), talk = sh && sh.last ? Math.floor(Math.max(0, A.age - 0.3) / 1.5) % q.n : -1; K.at(c, PIC.x, PIC.y, {}, () => p.forEach((s, k) => { const now = !sh && k === g.cur; if (s.to) thread(c, s.tx + 40, s.ty - 2, s.to[0], s.to[1], SPEAKER[k], t, 3); if (now) { K.box(c, s.tx - 14 - q.who[k].n.length * 4.6, s.ty - 16, 28 + q.who[k].n.length * 9.2, 32, 16, null, K.C.orange, 4); } tag(c, q.who[k].n, s.tx, s.ty, SPEAKER[k]); if (now && s.to) K.arrow(c, s.to[0] - 24 + Math.sin(t * 6) * 4, s.to[1] + 3, 14, 'right', K.C.orange, K.INK); else if (now) K.arrow(c, s.x, s.y - 44 + Math.sin(t * 6) * 5, 15, 'down', K.C.orange, K.INK); if (k === talk) for (const m of [-1, 0, 1]) K.line(c, [[s.x + m * 15, s.y - 30 - (m ? 0 : 6)], [s.x + m * 21, s.y - 42 - (m ? 0 : 7) - Math.sin(t * 14) * 3]], '#ffe36e', 4); }));
    if (!sh) K.at(c, PIC.x, PIC.y, {}, () => p.forEach((s, k) => { if (k < q.n && g.picks[k] >= 0) K.badge(c, g.picks[k] + 1, Math.min(218, s.tx + 14 + q.who[k].n.length * 4.4), s.ty - 13, 10.5, '#8a55b8'); }));
  }
  /** The ten lines of her dream, each one a strip of paper with a thread; a long thread hangs out of one of them for the kitten. */
  function looseBoard(c, t) {
    const { q, shown: sh } = g, head = { x: 14, y: 8, w: 456, h: 64 }; sayCard(c, head.x, head.y, head.w, head.h, sh ? sh.why.line : "One line can't be true in your dream. Pull it out!", { look: 'weaver', t, mood: sh ? (sh.ok ? 'glad' : 'happy') : 'happy', talk: A.age < 2 && !!sh, max: 21, min: 16, marks: sh && sh.last ? [q.mark] : [] });
    const key = `${g.shown ? 'x' + g.shown.last + g.shown.i : ''}`; if (threadsAt !== key + g.at) { threadsAt = key + g.at; list.redraw(); } list.draw(c); if (!sh && g.cur >= 0) { const b = row(g.cur, q.lines.length); K.box(c, b.x - 2, b.y - 1.5, b.w + 4, b.h + 3, 9, null, K.C.orange, 3.6); }
    q.lines.forEach((_, i) => { const b = row(i, q.lines.length), y = b.y + b.h / 2, col = ['#e0463c', '#4a90d0', '#f0b030', '#5ab07a', '#c86ac0'][i % 5]; if (sh && sh.last && i === q.a) { const k = K.ease(K.clamp((A.age - 0.3) / 1.2)); K.bend(c, [b.x + b.w - 4 - k * 330 * (1 - k), y], [500, y + 40 + Math.sin(t * 5) * 10], [506, 502], col, 4); return; } K.bend(c, [b.x + b.w - 3, y], [b.x + b.w + 12, y + 12 + Math.sin(t * 2 + i) * 3], [b.x + b.w + 20, y + Math.cos(t * 2 + i) * 4], col, 3.6); });
    K.animal(c, 'cat', 520, 548, 62, { t, hop: sh && sh.last ? Math.abs(Math.sin(t * 6)) * 0.35 : 0, mood: 'glad' }); if (sh && sh.last) wool(c, 505, 512, 8 + 9 * K.clamp(A.age / 1.6), '#e0463c', t * 4);
  }
  let threadsAt = ''; const list = K.layer(560, 560, (c) => threads(c, g.q, g.shown));
  /** The film of a dream: picture k of 11 with its line under it, Nell and the kitten in front. */
  const reel = { id: '', layer: null };
  function film(c, t) {
    const { d, k } = g.film, S = SCREEN, id = `${D.dreamId(d)}|${k}`; if (!reel.layer) reel.layer = K.layer(S.w, S.h, (x) => { const [a, n] = reel.id.split('|'); dreamBack(x, S.w, S.h, +n, D.openDream(a)); }); if (reel.id !== id) { reel.id = id; reel.layer.redraw(); A.shot = 0; }
    c.fillStyle = '#1c1838'; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 40; i++) K.oval(c, K.chance(i) * 560, 396 + K.chance(i + 60) * 160, 1.2, 1.2, 'rgba(255,240,200,.5)', null); K.box(c, S.x - 6, S.y - 6, S.w + 12, S.h + 12, 12, '#f0c878', K.INK, 3); K.box(c, S.x - 1, S.y - 1, S.w + 2, S.h + 2, 4, '#2a2440', K.INK, 2);
    c.save(); c.beginPath(); c.rect(S.x, S.y, S.w, S.h); c.clip(); c.translate(S.x, S.y); reel.layer.draw(c); dreamLive(c, S.w, S.h, k, d, t, A.shot); if (!k) { K.ribbon(c, `${D.HEROES[d.hero].n}'s Dream`, S.w / 2, 56, { px: 34, col: '#8a55b8' }); K.box(c, S.w / 2 - 72, 94, 144, 30, 15, '#fff6df', K.INK, 2.4); K.label(c, 'a film by you', S.w / 2, 109.5, 18, '#4a2a78'); } if (A.shot < 0.45) { c.globalAlpha = 1 - A.shot / 0.45; c.fillStyle = '#1c1838'; c.fillRect(0, 0, S.w, S.h); c.globalAlpha = 1; } c.restore();
    K.card(c, 14, 408, 424, 78, { tone: 'paper' }); K.para(c, caption(d, k), 26, 412, 400, 68, { max: 21, min: 16 }); K.person(c, 'weaver', 482, 486, 84, { t, mood: k > 8 ? 'glad' : k > 4 && k < 8 ? 'oh' : 'happy', arm: k > 8 ? 'up' : 'down', shade: false }); K.animal(c, 'cat', 526, 486, 38, { t, shade: false }); const own = g.reading >= 0;
    if (own) { if (g.own.length > 1) { K.button(c, LEFTB, '', { tone: 'cream', icon: (x) => K.arrow(x, 0, -2, 15, 'left', K.C.orange, K.INK) }); K.button(c, RIGHTB, '', { tone: 'cream', icon: (x) => K.arrow(x, 0, -2, 15, 'right', K.C.orange, K.INK) }); K.label(c, `${g.reading + 1}/${g.own.length}`, 182, 521, 17, '#ffffff'); } K.button(c, SHUT, 'Close', { tone: 'cream', px: 19 }); }
    else for (let i = 0; i < SHOTS; i++) K.star(c, 30 + i * 28, 522, i === k ? 11 : 7.5, i <= k ? '#ffcf4a' : '#5a548a', i <= k ? K.INK : null, 1.6);
    K.button(c, NEXT, k < SHOTS - 1 ? 'Next' : own ? 'Close' : 'The end', { key: 'Enter', tone: 'sun', px: 20, state: g.held > 0.6 ? 'normal' : 'off' }); if (k < SHOTS - 1 && g.held > 1) { const w = K.clamp(g.held / Math.max(4.5, readTime(caption(d, k), true) + 1.4)); K.line(c, [[26, 481], [26 + 400 * w, 481]], '#c8a0e4', 3); }
  }
  const small = [0, 1].map(() => { const p = { id: '' }; p.layer = K.layer(PIC.w, PIC.h, (c) => { const [a, n, b] = p.id.split('|'); if (SCENES[a]) SCENES[a].back(c, +n, +b); }); return p; });
  /** A leaf turns when a story begins and at the fork. */
  function leaf(c) { const k = K.ease(K.clamp(A.leaf / 0.7)); if (k >= 1) return; const s = Math.cos(k * Math.PI), M = 300, x = M + s * 244, up = Math.sin(k * Math.PI) * 14; K.shape(c, () => { c.moveTo(M, 25); c.quadraticCurveTo(M + s * 120, 14 - up, x, 18 - up); c.lineTo(x, 326 - up); c.quadraticCurveTo(M + s * 120, 320 - up, M, 333); }, s > 0 ? '#fff6df' : '#f3e4c6', '#8a6a44', 2); if (s > 0.1) for (let i = 0; i < 5; i++) K.star(c, M + s * (50 + i * 40), 90 + (i % 2) * 120, 8 * s, '#f0d8a0', null, 0, 4, 0.35); }
  const ground = { q: null, shown: null, pause: 0, over: false, hold: 0 };
  return (c, t) => {
    step(t); const tall = g.phase === 'tale' || g.reading >= 0; ground.hold = tall ? 1 : 0; base.draw(c, ground, t, {}); if (g.phase === 'start') return;
    if (g.film) { film(c, t); hearAt(c); fx.draw(c); return; }
    if (g.reading >= 0) { const e = D.openEnding(g.book[g.reading]); story(c, e.s, e.br, t, () => { K.label(c, `Sách Mơ: truyện ${g.reading + 1}/${g.book.length}`, 442, 406, 15.5, '#ffffff', { halo: '#3a2470', max: 200 }); K.button(c, PREV, '', { tone: 'cream', icon: (d) => K.arrow(d, 0, -2, 15, 'left', K.C.orange, K.INK) }); K.button(c, FWD, '', { tone: 'cream', icon: (d) => K.arrow(d, 0, -2, 15, 'right', K.C.orange, K.INK) }); K.button(c, NEXT, 'Close', { key: 'Enter', tone: 'sun', px: 20 }); }); hearAt(c); return; }
    if (g.phase === 'tale') { story(c, g.s, g.br, t, () => { K.card(c, 336, 406, 210, 72, { tone: 'lilac' }); K.item(c, 'book', 366, 442, 40, { col: '#8a55b8' }); K.para(c, g.fresh ? 'A new ending for your Dream Book!' : 'You know this ending. Try the other door!', 388, 410, 152, 62, { max: 16, min: 15 }); K.button(c, NEXT, 'Next', { key: 'Space', tone: 'sun', px: 22, state: g.held > 0.6 ? 'normal' : 'off' }); }); hearAt(c); fx.draw(c); return; }
    if (g.over) {
      const win = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / ${D.POINTS}`, line: g.s && g.s.level === 5 ? (win ? 'What a beautiful dream! It is in your Dream Book now.' : 'A lovely dream! Next time, read each line slowly.') : win ? 'Two beautiful dreams! The kitten likes them too.' : 'Good try! Look at the page before you choose.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 70 }); K.person(c, 'weaver', 150, 484, 118, { t, mood: 'glad', arm: win ? 'up' : 'wave' }); K.animal(c, 'cat', 236, 484, 64, { t, hop: win ? Math.abs(Math.sin(t * 4)) * 0.2 : 0 }); for (let i = 0; i < g.balls; i++) wool(c, 286 + i * 27, 468 - (i % 2) * 5, 13, ['#e0463c', '#4a90d0', '#f0b030', '#5ab07a', '#c86ac0', '#f08a4a'][i], 0);
      K.item(c, 'book', 468, 440, 60, { col: '#8a55b8' }); K.badge(c, g.s && g.s.level === 5 ? g.own.length : g.book.length, 494, 414, 15, K.C.orange); K.button(c, BOOK, g.s && g.s.level === 5 ? 'Watch again' : 'Dream Book', { key: 'B', tone: 'sun', px: 20 }); K.button(c, DONE, 'Finish', { key: 'Enter', tone: 'green', px: 21, state: g.endT > 0.8 ? 'normal' : 'off' }); fx.draw(c); return;
    }
    if (g.phase === 'loose' && g.q.lines.length > 4) { c.fillStyle = 'rgba(40,28,84,.82)'; c.fillRect(0, 0, 560, 560); looseBoard(c, t); hearAt(c); fx.draw(c); if (g.shown && g.gain) K.badge(c, `+${g.gain}`, 516, 440, 20, K.C.good); if (g.shown) skipNote(c, g, 554); return; }
    const moving = A.sheet < 0.6 || (g.shown && A.age < 0.1); if (moving) { panels(c); A.was = ''; } else { const key = [g.at, g.phase, g.picks.join(), g.tries, g.phase === 'loose' ? g.cur : '', g.shown ? 'x' + g.shown.last + g.shown.ok : '', g.step && g.step.extra].join('|'); if (key !== A.was) { A.was = key; still.redraw(); } still.draw(c); }
    if (g.phase === 'fork') { DOORS.forEach((b, i) => { if (SIGNS[g.s.plot]) K.inside(c, () => c.rect(b.x + 11, b.y + 11, b.w - 22, 76), () => SIGNS[g.s.plot][i](c, b.x + b.w / 2, b.y + 54, t)); }); K.at(c, LEFT.x + 44 + Math.sin(t * 1.6) * 5, (A.foot || 200) + 10, {}, () => K.label(c, 'You choose!', 60, 0, 20, '#8a55b8')); }
    if (g.phase === 'choose') [0, 1, 2].forEach((i) => { const b = door(i), z = { x: b.x + 11, y: b.y + 11, w: b.w - 22, h: 114 }; K.inside(c, () => c.rect(z.x, z.y, z.w, z.h), () => K.at(c, z.x, z.y, {}, () => choice(c, g.step.what, i, z.w, z.h, t, g.s))); K.box(c, z.x, z.y, z.w, z.h, 6, null, K.INK, 2); K.keycap(c, NUM[i], b.x + 26, b.y + 26, 12); if (g.own.length && !g.own.some((id) => id[2 + g.step.what] === String(i))) { K.box(c, b.x + b.w - 62, b.y + 14, 48, 24, 12, K.C.orange, '#ffffff', 2.4); K.label(c, 'new!', b.x + b.w - 38, b.y + 26, 15.5, '#ffffff'); } });
    picture(c, t); if (g.phase === 'who') people(c, t); if (g.phase === 'loose' && !g.shown && g.cur >= 0) { const b = row(g.cur, 4); K.box(c, b.x - 2, b.y - 1.5, b.w + 4, b.h + 3, 9, null, K.C.orange, 3.6); }
    if (g.phase !== 'order' && g.phase !== 'fork' && !LATE.includes(g.phase) && !g.shown && (A.foot || 0) < 300 && g.phase !== 'link') { const y = (A.foot || 200) + 12; const end = g.phase === 'end'; if (!end) K.label(c, '…?', LEFT.x, y, 19, '#7a4aa6', { align: 'left' }); needle(c, LEFT.x + (end ? 16 : 62) + Math.sin(t * 1.6) * 6, y - 2, 1.3, 0.9); }
    leaf(c); friends(c, t, g.shown); why(c, g.shown); fx.draw(c); if (g.shown && g.gain) K.at(c, g.phase === 'link' || g.phase === 'tell' ? 436 : 508, g.phase === 'link' || g.phase === 'tell' ? 350 : 372, { s: Math.max(0.05, K.pop(K.clamp((A.age - 0.2) / 0.3))) }, () => K.badge(c, `+${g.gain}`, 0, 0, 20, K.C.good)); hearAt(c); if (g.shown) skipNote(c, g, 557);
  };
}

/** The level map: the night sky over the clouds. */
const MAPGROUND = { sky: null };
export const MAP = { title: '🌙 Dream Weaver', look: 'weaver', music: 'lofi', scene(c) { if (!MAPGROUND.sky) MAPGROUND.sky = K.layer(560, 560, (d) => { if (P.scene(d, 'candy_party_dream', -84, 0, 728, 560)) return; K.sky(d, 560, 560, '#2a3270', '#5a4ca4', '#b88ac8'); K.stars(d, 560, 320, 60); K.moon(d, 494, 124, 24); K.hills(d, 560, 236, 22, '#7a62b4', { seed: 4, deep: 120 }); K.hills(d, 560, 276, 14, '#947ac8', { seed: 7, deep: 320 }); for (let i = 0; i < 8; i++) K.cloud(d, i * 80 + 4, 352 + (i % 2) * 8, 1.5, '#cdb4ec', '#a78ad6', 1); K.stamp(d, 'castle', 64, 214, 78); K.item(d, 'moonboat', 158, 128, 50); }); MAPGROUND.sky.draw(c); } };
