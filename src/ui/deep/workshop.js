// (23/12, turn 150) The Clock Workshop, the deeper game: the rules of play (docs/KE_HOACH_TRO_DEN_LONG.md, section 4). Evenings, sentences and stories are in
// core/deep/workshop.js, the pictures in ui/deep/workshop_art.js (the house, the film) and workshop_art2.js (notebook, cards, map).
// A visit: 3 cases. phase 'intro': what happened. 'build': the child reads the notebook and puts the dolls into the rooms, one hour after the other.
// PLAY (Space) -> 'film': the evening runs as she built it (hours that she has already watched run faster). A sentence that is broken stops it: 'why' (that sentence, its deciding words, one line), back to 'build'.
// Case 2: when the clock strikes nine, a note falls out ('note'): one sentence is corrected, the board has to be changed. A right film ends in 'ask' (one question
// about the evening), then 'after' (the answer and what the doll says). 'over': the stars. A board is worth a point when it is right by the second PLAY.
import * as W from '../../core/deep/workshop.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { readTime } from '../speech.js';
import { painter, AT, FILM } from './workshop_art.js';
import { IDEAS, mapScene } from './workshop_art2.js';

const NONE = -1, ROW = [1, 2, 3], OK = new Set(['Enter', 'NumpadEnter', 'Space']);

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, theme = '', cases = [] } = {}) {      // cases: ready ones, for the tests
  const row = W.LEVELS[level - 1], house = W.houseOf(theme), city = theme === 'city', want = W.wanted(st), stories = W.storiesFor(level, theme, st, rnd), made = [...cases], doll = city ? 'con robot' : 'búp bê';
  const maker = (i) => W.caseMaker({ level, grade, theme, no: i + 1, story: stories[i], want: want.slice(i, i + 2), rnd, given: helper }), makers = stories.map((_, i) => maker(i));
  const g = {
    title: '🕰 Clock Workshop', help: `Đọc sổ tay rồi xếp ${doll} vào phòng cho từng giờ, mỗi phòng một bạn. Chọn bạn (1–3), chọn phòng (${house.rooms.map((r) => r.key).join(', ')} hoặc mũi tên + Enter), đổi giờ (7, 8, 9). Space: xem lại buổi tối. Bấm một câu để đánh dấu và nghe.${level === 3 ? ' H: chỉnh đồng hồ ở sảnh.' : ''}`,
    music: 'lofi', tap: true, directTouch: true, look: city ? 'miner' : 'chef', hostName: house.host, levelRow: row, level, helper, theme, city, house, made, people: house.people, rooms: house.rooms,
    phase: 'start', at: first ? -1 : 0, c: null, clues: [], m: { lamp: -1, shift: 0 }, noted: false, b: Array(9).fill(NONE), was: Array(9).fill(NONE), locked: [], h: 0, sel: 0, room: NONE, ticks: [], clock: 0, right: 0, first: 0, changes: 0, pts: 0, score: 0, marks: [], wrongs: 0, wrongsNow: 0, given: false, slip: 0,
    film: null, brk: null, answer: NONE, good: false, tip: null, hand: null, press: '', pressT: 0, calm: 0, t: 0, open: 0, endT: 0, over: false, trial: false,
  };
  const seen = [], miss = [], tell = (vi, t = 2.6) => { g.tip = { vi, t }; }, press = (s) => { g.press = s; g.pressT = 0.16; }, at = (h, p) => g.b[h * 3 + p], full = (h) => [0, 1, 2].every((p) => at(h, p) >= 0), free = (h) => [0, 1, 2].find((p) => at(h, p) < 0);
  // ---- the cases
  const start = (c) => {
    Object.assign(g, { c, clues: c.clues, m: c.m, noted: false, b: Array(9).fill(NONE), was: Array(9).fill(NONE), locked: [...c.fixed], ticks: [], clock: 0, wrongs: 0, wrongsNow: 0, watched: [], given: false, film: null, brk: null, answer: NONE, good: false, tip: null, hand: null, trial: !c.no, phase: 'intro', open: 0, room: NONE, moved: 0 });
    for (const h of c.fixed) for (let p = 0; p < 3; p++) g.b[h * 3 + p] = c.e[h * 3 + p]; g.h = [0, 1, 2].find((h) => !full(h)); g.sel = free(g.h); g.calm = 0.3; if (c.no) seen.push(`w_${c.id}`); say(g, c.intro);
  };
  const ready = (i) => { while (!made[i]) made[i] = makers[i].turn(); return made[i]; };
  const next = () => { if (g.c && !g.trial) g.marks.push(g.gotBoard && g.good ? 'right' : 'wrong'); if (g.c || g.at < 0) { if (!g.c) { start(W.trialCase({ level, theme, grade })); return; } g.at += 1; } if (g.at >= W.CASES) { finish(); return; } start(ready(g.at)); };
  const finish = () => {
    g.phase = 'over'; g.over = true; g.open = 0; g.score = g.right * W.SCORE; const goal = g.right >= W.NEED;
    g.result = { goal, clean: g.right === W.POINTS && g.first === W.CASES, skill: goal && g.changes <= W.SPARE && !helper, helper }; say(g, goal ? 'Well done, detective! The clock is happy again.' : 'Nearly there! You can do it next time!');
  };
  // ---- placing the dolls
  const canBuild = () => g.phase === 'build' && g.calm <= 0;
  const change = (h, p, r) => { const k = h * 3 + p, old = g.was[k]; g.b[k] = r; if (r < 0) return false; g.was[k] = r; return old >= 0 && old !== r; };
  const put = (p, r) => {
    if (!canBuild() || p < 0 || r < 0) return; if (g.locked.includes(g.h)) { tell('Giờ này đã xếp đúng sẵn, con không cần đổi.'); return; } const h = g.h, mine = at(h, p); if (mine === r) { g.b[h * 3 + p] = NONE; g.sel = p; return; }
    const other = [0, 1, 2].find((q) => q !== p && at(h, q) === r); let n = change(h, p, r); if (other !== undefined) { change(h, other, mine); n = true; g.was[h * 3 + other] = mine; } g.hop = { p, t: 0 };
    if (n && !(g.slip > 0 && g.lastPut === p) && !g.noted && !g.trial) { g.changes += 1; g.moved += 1; } g.slip = 1.6; g.lastPut = p; g.tip = null; const f = free(h); g.sel = f === undefined ? NONE : f; g.room = NONE; if (W.complete(g.b)) g.full = 0; };
  const hour = (h) => { if (!(g.phase === 'build' || g.phase === 'ask') || h < 0 || h > 2) return; g.h = h; g.tip = null; const f = free(h); if (g.phase === 'build') g.sel = g.lastPut >= 0 && at(h, g.lastPut) < 0 ? g.lastPut : f === undefined ? NONE : f; g.room = NONE; };
  const swap = (h, k) => { if (!canBuild() || h === k || h < 0 || k < 0 || h > 2 || k > 2) return; if (g.locked.includes(h) || g.locked.includes(k)) { tell('Giờ đã xếp sẵn thì không đổi chỗ được.'); return; } g.b = W.swapHours(g.b, h, k); g.was = W.swapHours(g.was, h, k); if (!g.noted && !g.trial && [h, k].some((x) => [0, 1, 2].some((p) => at(x, p) >= 0))) { g.changes += 1; g.moved += 1; } g.h = k; const f = free(k); g.sel = f === undefined ? NONE : f; g.swapT = 0.35; };
  const setClock = () => { if (g.phase !== 'build' && g.phase !== 'ask') return; g.clock = g.clock === 0 ? 1 : g.clock === 1 ? -1 : 0; press('clock'); };
  const tick = (i) => { if (!g.clues[i]) return; g.ticks[i] = !g.ticks[i]; say(g, g.clues[i].text); };
  // ---- the film
  const play = () => {
    if (!canBuild()) return; press('play'); if (!W.complete(g.b)) { const n = g.b.filter((r) => r < 0).length, h = [0, 1, 2].find((x) => !full(x)); if (h !== g.h && full(g.h)) hour(h); tell(`Còn ${n} chỗ trống. Con xếp nốt đã nhé!`); return; }
    const falls = !!g.c.note && !g.noted; g.brk = W.firstBreak(g.clues, g.b, g.m, falls ? 2 : 3); g.film = { t: 0, fast: false, note: falls && !g.brk, struck: -1, known: [0, 1, 2].map((h) => g.watched[h] === String(g.b.slice(0, h * 3 + 3))) }; g.phase = 'film'; g.tip = null; g.sel = NONE; g.room = NONE; g.hand = null; g.runs = (g.runs || 0) + 1;
  };
  const stop = () => {
    if (g.brk) {
      const c = g.clues[g.brk.i]; g.phase = 'why'; g.open = 0; g.h = g.brk.h; if (!g.trial) { if (!g.wrongs) miss.push(`k_${c.kind}`); g.wrongs += 1; g.wrongsNow += 1; } say(g, c.text); return;
    }
    if (g.film.note) { g.phase = 'note'; g.open = 0; g.h = 2; say(g, g.c.note.say); return; }
    if (g.trial) { g.phase = 'after'; g.open = 0; g.good = true; say(g, 'Well done! Now we can start.'); return; }
    g.gotBoard = !g.given && g.wrongs < W.CHANCES; if (g.gotBoard) { g.right += 1; g.pts += W.SCORE; } if (!g.wrongs) { g.first += 1; if (g.noted) g.pts += 10; if (!g.moved) g.pts += 5; for (const c of g.clues) if (!c.meta) seen.push(`k_${c.kind}`); } g.phase = 'ask'; g.open = 0; g.h = 0; say(g, g.c.ask.text);
  };
  const close = () => {
    if (g.open < 0.45) return; if (g.phase === 'intro') { g.phase = 'build'; g.calm = 0.3; return; }
    if (g.phase === 'why') {
      g.film = null; g.phase = 'build'; g.calm = 0.3; const h = g.brk.h; g.brk = null; if (g.wrongsNow >= W.WRONG_MAX) { g.given = true; g.b = [...(g.noted || !g.c.note ? g.c.e2 : g.c.e)]; g.was = [...g.b]; g.wrongsNow = 0; tell('Buổi tối đó thật ra là thế này. Bấm PLAY để xem nhé!', 5); g.h = 0; g.sel = NONE; return; } hour(h); g.lit = null; return;
    }
    if (g.phase === 'note') { g.film = null; g.noted = true; g.clues = g.c.clues2; g.m = g.c.m2; g.ticks[g.c.note.old] = false; g.fresh = g.c.note.old; g.wrongsNow = 0; if (level > 1) g.watched = []; for (const h of g.locked) for (let p = 0; p < 3; p++) { g.b[h * 3 + p] = g.c.e2[h * 3 + p]; g.was[h * 3 + p] = g.c.e2[h * 3 + p]; } g.phase = 'build'; g.calm = 0.3; g.h = 2; g.sel = NONE; if (!g.locked.includes(2) && level === 1) g.sel = g.c.note.from; return; }
    if (g.phase === 'after') { g.film = null; if (g.trial) { g.c = null; g.at = 0; start(ready(0)); return; } next(); }
  };
  const choose = (i) => {
    if (g.phase !== 'ask' || g.open < 0.35) return; const a = g.c.ask; if (!(i >= 0 && i < a.options.length)) return; g.answer = i; g.good = i === a.answer; g.h = a.hour; if (g.good) { g.right += 1; g.pts += W.SCORE; seen.push(`q_${g.c.story.form}`); } else miss.push(`q_${g.c.story.form}`);
    g.phase = 'after'; g.open = 0; g.score = g.right * W.SCORE; say(g, g.good ? g.c.story.say : a.text);
  };
  // ---- hands
  g.hear = () => again(g);
  g.info = () => (g.trial || g.at < 0 ? 'Chơi thử' : `Vụ ${Math.min(g.at + 1, W.CASES)}/${W.CASES} · ✔ ${g.right} · ${g.pts}đ`);
  const faster = () => { if (g.film && g.film.t > 0.4) g.film.fast = true; };
  g.key = (code) => {
    if (g.over || g.phase === 'start') return; if (g.phase === 'film') { if (OK.has(code)) faster(); return; } const n = pickIndex(code), letter = g.rooms.findIndex((r) => `Key${r.key}` === code);
    if (g.phase === 'ask') { if (n >= 0 && n < g.c.ask.options.length) choose(n); else if (n >= 6) hour(n - 6); else if (code === 'KeyH' && level === 3) setClock(); return; }
    if (g.phase !== 'build') { if (OK.has(code)) close(); return; } if (g.calm > 0) return;
    if (n >= 0 && n < 3) { g.sel = n; g.tip = null; } else if (n >= 6 && n < 9) hour(n - 6); else if (letter >= 0) { if (g.sel < 0) tell('Chọn một bạn trước đã (1, 2, 3).'); else put(g.sel, letter); }
    else if (code === 'Space') play(); else if (OK.has(code)) { if (g.sel >= 0 && g.room >= 0) put(g.sel, g.room); else if (W.complete(g.b)) play(); else tell('Dùng mũi tên để chọn phòng, rồi bấm Enter.'); }
    else if (code === 'ArrowUp') g.room = 0; else if (code === 'ArrowDown') g.room = g.room < 1 ? 1 : g.room; else if (code === 'ArrowLeft' || code === 'ArrowRight') { const d = code === 'ArrowLeft' ? 2 : 1, i = ROW.indexOf(g.room); g.room = g.room === 0 ? (d === 2 ? 1 : 3) : i < 0 ? (d === 2 ? 3 : 1) : ROW[(i + d) % 3]; if (g.sel < 0) g.sel = g.lastPut >= 0 ? g.lastPut : 0; }
    else if (code === 'Backspace' || code === 'Delete') { const p = g.sel >= 0 && at(g.h, g.sel) >= 0 ? g.sel : g.lastPut; if (p >= 0 && !g.locked.includes(g.h) && at(g.h, p) >= 0) { g.b[g.h * 3 + p] = NONE; g.sel = p; } } else if (code === 'KeyS') swap(g.h, (g.h + 1) % 3); else if (code === 'KeyH' && level === 3) setClock();
  };
  const roomAt = (x, y) => AT.rooms.findIndex((b) => inBox(x, y, b)), tabAt = (x, y) => AT.tabs.findIndex((b) => inBox(x, y, b)), faceAt = (x, y) => AT.faces.findIndex((b) => inBox(x, y, b)), dollAt = (x, y) => { const r = roomAt(x, y); return r < 0 ? NONE : [0, 1, 2].findIndex((p) => at(g.h, p) === r && Math.abs(x - AT.spots[r].x) < 34 && y > AT.spots[r].y - 84); };
  g.click = (x, y) => {
    if (g.dropped) { g.dropped = false; return; } if (g.over || g.phase === 'start') return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.phase === 'film') { faster(); return; }
    const tab = tabAt(x, y); if (g.phase === 'ask') { if (tab >= 0) hour(tab); else if (level === 3 && inBox(x, y, AT.hall)) setClock(); else choose(AT.options(g.c.ask.options.length).findIndex((b) => inBox(x, y, b))); return; }
    if (g.phase !== 'build') { close(); return; } if (g.calm > 0) return; if (tab >= 0) { hour(tab); return; } const f = faceAt(x, y); if (f >= 0) { g.sel = f; g.tip = null; return; } if (inBox(x, y, AT.play)) { play(); return; }
    if (level === 3 && (inBox(x, y, AT.clock) || inBox(x, y, AT.hall))) { setClock(); return; } const line = (g.lines || []).findIndex((b) => inBox(x, y, b)); if (line >= 0) { tick(line); return; }
    const r = roomAt(x, y); if (r < 0) return; const d = dollAt(x, y); if (g.sel >= 0) { if (at(g.h, g.sel) === r) g.sel = NONE; else put(g.sel, r); } else if (d >= 0) g.sel = d; else tell('Chọn một bạn ở dưới trước đã.');
  };
  g.down = (x, y) => { g.dropped = false; if (g.phase !== 'build' || g.calm > 0) return; const f = faceAt(x, y), d = f >= 0 ? f : dollAt(x, y), tab = tabAt(x, y); g.hand = d >= 0 ? { kind: 'doll', p: d, x0: x, y0: y, x, y, on: false } : tab >= 0 ? { kind: 'tab', h: tab, x0: x, y0: y, x, y, on: false } : null; };
  g.drag = (x, y) => { const d = g.hand; if (!d || g.phase !== 'build') return; d.x = x; d.y = y; if (!d.on && Math.hypot(x - d.x0, y - d.y0) > 12) { d.on = true; if (d.kind === 'doll') g.sel = d.p; } };
  g.up = (x, y) => { const d = g.hand; g.hand = null; if (!d || !d.on) return; g.dropped = true; if (g.phase !== 'build') return; if (d.kind === 'tab') { const t = tabAt(x, y); if (t >= 0 && t !== d.h) swap(d.h, t); return; } const r = roomAt(x, y); if (r >= 0) { if (at(g.h, d.p) !== r) put(d.p, r); } else if (at(g.h, d.p) >= 0 && y > AT.tabs[0].y && !g.locked.includes(g.h)) { g.b[g.h * 3 + d.p] = NONE; g.sel = d.p; } };
  /** The first try: where the hand points, the next doll and room in the order of the notebook. */
  g.guide = () => { if (!g.trial || g.phase !== 'build') return null; if (level === 3 && g.clock !== 1) return AT.hall; const e = g.c.e, h = [0, 1, 2].find((x) => !g.c.fixed.includes(x)); if (W.complete(g.b) && [0, 1, 2].every((p) => at(h, p) === e[h * 3 + p])) return AT.play; if (g.h !== h) return AT.tabs[h]; const p = [0, 1, 2].find((q) => at(h, q) !== e[h * 3 + q]); return g.sel !== p ? AT.faces[p] : { ...AT.rooms[e[h * 3 + p]], room: true }; };
  g.update = (dt) => {
    g.t += dt; rest(g, dt); g.open += dt; if (g.pressT > 0 && (g.pressT -= dt) <= 0) g.press = ''; if (g.slip > 0) g.slip -= dt; if (g.swapT > 0) g.swapT -= dt; if (g.hop && (g.hop.t += dt * 3) > 1) g.hop = null; if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.full !== undefined) g.full += dt;
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    // the cases to come are made in small bites while the child reads and plays
    const k = made.findIndex((_, i) => !made[i]), i = k < 0 ? made.length : k; if (i < W.CASES && g.phase !== 'film') { const until = Date.now() + 5; do made[i] = makers[i].turn() || undefined; while (!made[i] && Date.now() < until); }
    if (g.phase === 'film') { const f = g.film, h = Math.min(2, Math.max(0, Math.floor((f.t - FILM.lead) / FILM.hour))); f.t += dt * (f.fast ? 4 : f.known[h] ? 2.2 : 1); const end = g.brk ? FILM.lead + g.brk.h * FILM.hour + FILM.puzzle : f.note ? FILM.lead + 2 * FILM.hour + FILM.fall : FILM.lead + 3 * FILM.hour + FILM.cheer; if (f.t >= end) { f.t = end; f.fast = false; for (let k = 0; k < 3; k++) if (k < (g.brk ? g.brk.h : f.note ? 2 : 3)) g.watched[k] = String(g.b.slice(0, k * 3 + 3)); stop(); } return; }
    if (g.phase === 'after' && g.good && g.open > Math.max(3, readTime(g.trial ? 'Well done! Now we can start.' : g.c.story.say) + 1.6)) close();
  };
  g.done = () => (g.over && g.endT > 3 ? { id: 'lantern_case', score: g.right * W.SCORE, right: g.right, asked: W.POINTS, study: 'reading', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...new Set(miss)].slice(0, 6), text: `Clock Workshop: ${g.right} of ${W.POINTS} points!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS[level - 1](c, t, city); return g;
}
export const MAP = { title: 'Clock Workshop', look: 'chef', music: 'lofi', scene: mapScene };
