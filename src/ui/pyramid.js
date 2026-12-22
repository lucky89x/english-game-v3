// (22/12, turn 140) Pyramid Doors, the stone puzzle of the Golden Desert, played on the arcade board (ui/arcade.js). The laws, the rooms and all
// the sentences on the walls are in core/pyramid.js; the pictures in ui/pyramid_art.js; this file is the board: map, room, scenes, keys and taps.
// Nothing moves until the child moves; the words on the wall stay in sight all the time; a failure shows what happened and lights the line.
// What the main program needs: g.progress is always up to date ({ room, stars, more? }); g.onProgress(progress, { room, stars, steps, fresh }) is called
// as soon as a door is passed, so nothing is lost when the child leaves in the middle of a visit.
import * as K from './art/kit.js';
import * as A from './pyramid_art.js';
import * as P from '../core/pyramid.js';
import { sfx } from '../audio.js';
import { speak, readTime, noEnglishVoice } from './speech.js';
import { inBox, prizeNote } from './landgames.js';
import { PRIZES } from '../core/landgames.js';
const { INK, TAU, at, box, oval, label, star, clamp, ease } = K;

const DIR = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }, DX = [0, 1, 0, -1, 0], DY = [-1, 0, 1, 0, 0];
const STEP = 0.19, PAPER = { x: 362, y: 6, w: 192, h: 548 }, NOTE = { x: 6, y: 415, w: 348, h: 92 }, HEAR = { x: 506, y: 13, w: 42, h: 32 };
const BTN = Object.fromEntries([['undo', 82], ['wait', 82], ['again', 58], ['hint', 58], ['map', 56]].reduce(([list, x], [k, w]) => [[...list, [k, { x, y: 507, w, h: 48 }]], x + w + 3], [[], 6])[0]);
const GO = { x: 402, y: 86, w: 148, h: 46 }, CARD = { x: 56, y: 150, w: 448, h: 236 }, NEXT = { x: 82, y: 322, w: 166, h: 50 }, MORE = { x: 256, y: 322, w: 106, h: 50 }, MAP2 = { x: 370, y: 322, w: 108, h: 50 }, ON = { x: 330, y: 496, w: 204, h: 50 };
const NAMES = { lamp: 'cái đèn', statue: 'bức tượng', jar: 'cái bình', chair: 'cái ghế', drum: 'cái trống' }, LETTER = { L: 'lamp', S: 'statue', J: 'jar', C: 'chair', D: 'drum' };
const GAGS = ['Mmmf!', 'So soft!', 'Big hug!', 'Hello, you!', 'Mmm, warm!'];
const TALES = [null,
  { en: 'One floor is behind you! The old mummy waves goodbye. It still wants a hug.', vi: 'Xong tầng một! Xác ướp già vẫy tay chào, nó vẫn thèm được ôm.' },
  { en: 'The mummy with the blue scarf is having lunch in its hole. "Come back soon!" it says.', vi: 'Xong tầng hai! Xác ướp khăn xanh ngồi ăn trưa luôn dưới hố.' },
  { en: 'The cat, the bird and the snake are in one picture at last. The green mummy loves it.', vi: 'Xong tầng ba! Mèo, chim và rắn cuối cùng cũng chung một bức hình.' },
  { en: 'The two old friends are still tied together. They are telling each other very old jokes.', vi: 'Xong tầng bốn! Hai người bạn già vẫn dính nhau, thi nhau kể chuyện cười cũ rích.' },
  { en: '"You are the first visitor for three thousand years," says the king. "Would you like some tea?"', vi: 'Con đã mở hết ba mươi cánh cửa! Nhà vua mời con uống trà.' }];
const HELP = 'Đọc chữ trên tường, đẩy đá đúng chỗ thì cửa mở. Đi: phím mũi tên, WASD hoặc bấm vào ô; con chưa đi thì không ai đi. Space: chờ một lượt. Z: lùi lại. X: làm lại phòng. H: gợi ý. M: bản đồ. Bấm vào một câu (hoặc phím 1-4): nghe câu đó và xem từ khó. R: nghe cả bài. ';

export function pyramidGame(rnd = Math.random, grade = 6, progress = null, guest = false) {
  const hard = grade >= 8 ? 8 : 6, own = PRIZES.pyramid;
  const g = { title: '🔺 Pyramid Doors', help: HELP + (own ? prizeNote('pyramid', guest) : ''), music: 'desert', learn: 'reading', aspect: 1, big: true, directTouch: true,
    ph: 'map', t: 0, progress: P.tidyProgress(progress), onProgress: null, sel: 1, room: null, st: null, hist: [], anim: null, queue: [], path: [], face: 2, note: null, hints: 0, effort: 0, played: 0, idle: 0,
    fresh: [], finished: [], results: [], over: false, endT: 0, line: '', hintAt: null, broken: null, blamed: new Set(), sceneF: 0, sceneT: 0, gag: 0 };
  g.sel = Math.min(g.progress.room, P.LASTROOM + 1); g.kept = false; g.passed = false; g.tally = {}; g.nudged = '';
  const fx = new K.Fx(), map = A.mapArt(), arts = {}, made = new Map(), motes = Array.from({ length: 14 }, (_, i) => [K.chance(i + 2) * 330, K.chance(i + 31) * 420, 0.5 + K.chance(i + 77)]);
  let L = null, art = null, vis = null, legs = 0, words = null, reading = null, hover = null, downAt = null, swiped = false, hold = { d: -1, t: 0 }, check = { key: '', dead: false, len: 0 }, danger = { hot: [], soft: [] }, askHint = 0, offered = false;
  const roomOf = (n) => { if (!made.has(n)) { if (made.size > 6) made.clear(); made.set(n, P.roomFor(n, hard)); } return made.get(n); };
  const got = (n) => g.progress.stars['p' + String(n).padStart(2, '0')] || 0, starSum = () => Object.values(g.progress.stars).reduce((a, b) => a + b, 0) + (g.progress.more || 0), opened = () => Object.keys(g.progress.stars).length;
  const stateOf = (n) => (n > P.LASTROOM ? (g.progress.room > P.LASTROOM ? 'next' : 'shut') : n === g.progress.room ? 'next' : n < g.progress.room || got(n) ? 'done' : 'shut');
  const view = () => P.view(g.st);

  // ---- the words on the wall: spoken together (key R), or one line at a time
  const readLine = (i, force = true) => { const l = g.room.lines, say = i < 0 ? l.join(' ') : l[i]; g.line = say; speak(say, force, 0.88); const each = (s) => Math.max(1.4, readTime(s, force) || s.length * 0.07); reading = { i, t: 0, ends: [] }; let sum = 0; for (const s of i < 0 ? l : [l[i]]) reading.ends.push(sum += each(s)); };
  const litLine = () => { if (g.note && (g.note.rule >= 0 || g.note.kind === 'shut')) return g.note.rule; if (!reading) return -1; if (reading.i >= 0) return reading.i; return reading.ends.findIndex((e) => reading.t < e); };
  const tellLine = (i) => { readLine(i); const low = ` ${g.room.lines[i].toLowerCase().replace(/[^a-z' ]/g, ' ')} `, w = P.hardWords(g.room.lines[i], 4).filter(([en]) => low.includes(en.split(' ')[0])); g.note = { kind: 'line', rule: i, en: '', vi: w.length ? w.map(([en, vi]) => `${en}: ${vi}`).join(' · ') : 'Câu này không có từ khó. Con đọc lại thật chậm nhé.', left: 99 }; const q = g.room.rules[i]; if (q.k === 'walk' && q.turn !== 'back') g.note.vi += ' · ' + P.OWN; };

  // ---- a room
  const settle = () => {
    danger = { hot: [], soft: [] }; g.idle = 0; if (g.room.floor > 2 || !g.room.mummies.length) return; const v = view(), key = (p) => p.join(), hot = new Set(), soft = new Set();
    for (let d = 0; d < 5; d++) { const r = P.step(g.st, d); if (r.kind === 'hug') hot.add(key([v.me[0] + DX[d], v.me[1] + DY[d]])); if (d === P.WAIT) for (const e of r.events) if (e.k === 'mummy' && g.room.mummies[e.mummy].k === 'walk') soft.add(key(e.to)); }
    const shut = (x, y) => { const ch = (g.room.map[y] || '')[x]; return ch === undefined || ch === '#' || !!P.LAND[ch] || v.stones.some((s) => s.at && s.at[0] === x && s.at[1] === y) || v.mummies.some((m) => m.at && m.at[0] === x && m.at[1] === y) || v.gates.some((q) => !q.open && q.at[0] === x && q.at[1] === y); };
    for (const m of v.mummies) if (m.at && m.k === 'look' && !m.asleep && !m.knot) for (let d = 0; d < 4; d++) for (let x = m.at[0] + DX[d], y = m.at[1] + DY[d]; !shut(x, y); x += DX[d], y += DY[d]) soft.add(key([x, y]));
    for (const k of hot) soft.delete(k); danger = { hot: [...hot].map((k) => k.split(',').map(Number)), soft: [...soft].map((k) => k.split(',').map(Number)) };
  };
  const target = (v) => ({ tiles: v.tiles.map((q) => +!!q.on), buttons: v.buttons.map((q) => +!!q.on), gates: v.gates.map((q) => +q.open), door: +v.door.open });
  // hints and wrong tries belong to the room until its door is passed: neither the map nor "Again" washes them away; after the door the room may be played afresh
  const enter = (n) => {
    if (g.room && !g.passed) g.tally[g.room.number] = { hints: g.hints, slips: g.st.slips, hugs: g.st.hugs }; const kept = g.tally[n] || { hints: 0, slips: 0, hugs: 0 }; g.passed = false; g.kept = false;
    g.room = roomOf(n); g.st = { ...P.newState(g.room), slips: kept.slips, hugs: kept.hugs }; g.hist = []; g.ph = 'play'; g.anim = { kind: 'in', t: 0, dur: 0.5 }; g.queue = []; g.path = []; g.face = 2; g.hints = kept.hints; g.effort = 0; g.played = 0; g.hintAt = null; g.broken = null; g.blamed = new Set(); reading = null; hover = null; offered = false; askHint = 0; check = { key: '', dead: false, len: 0 };
    L = A.layout(g.room); if (!arts[g.room.id + hard]) { for (const k of Object.keys(arts)) if (/^[pe]\d/.test(k)) delete arts[k]; arts[g.room.id + hard] = A.roomArt(g.room, L); } art = arts[g.room.id + hard]; vis = target(view()); words = null; fx.list = [];
    const known = !!got(n); g.tips = known ? [] : g.room.tips.map((q) => ({ ...q })); g.tipN = g.tips.length; g.note = g.tips.length ? { kind: 'tip', ...g.tips[0], n: 1, left: 999 } : { kind: 'story', en: g.room.story, vi: '', left: 999 }; settle(); readLine(-1, false); sfx('swish');
  };
  const nextTip = () => { const n = g.note.n; g.note = n < g.tipN ? { kind: 'tip', ...g.tips[n], n: n + 1, left: 999 } : null; };
  const quiet = () => { if (g.note && !['tip', 'story'].includes(g.note.kind)) { g.note.left -= 1; if (g.note.left <= 0) g.note = null; } else if (g.note && g.note.kind === 'story' && g.hist.length > 2) g.note = null; else if (g.note && (g.note.left -= 1) < 990) nextTip(); };
  const start = (d) => {
    const from = view(), r = P.step(g.st, d); if (d < 4) g.face = d; askHint = 0; g.idle = 0;
    if (r.kind === 'cannot') { g.path = []; g.anim = { kind: 'bump', t: 0, dur: 0.16, d }; if (hold.t < 0.2) sfx('tick'); return; }
    if (r.kind === 'step') {
      g.hist.push(g.st); g.st = r.state; g.effort += 1; const deep = r.events.some((e) => e.k === 'fill' || e.k === 'fall'); g.anim = { kind: 'step', t: 0, dur: deep ? 0.44 : STEP, ev: r.events, from, to: view(), d }; quiet(); g.broken = null; reading = reading && reading.i < 0 ? reading : null;
      const push = r.events.find((e) => e.k === 'push'); if (push) g.hintAt = null; else followHint(d); if (push) { g.path = []; sfx('step'); fx.puff(L.X(push.from[0]) + L.cw / 2, L.Y(push.from[1]) + L.ch * 0.9, 3, '#f0d6a4', 16); }
      if (r.events.some((e) => e.k === 'gate')) sfx('hit'); if (r.events.some((e) => e.k === 'knot')) sfx('pickup'); const door = r.events.find((e) => e.k === 'door'); if (door) sfx(door.open ? 'correct' : 'hit'); return;
    }
    g.path = []; g.queue = [];
    if (r.kind === 'out') { g.st = r.state; g.note = null; g.anim = { kind: 'out', t: 0, dur: 0.9, d, from }; passed(); sfx('fanfare'); return; }
    // a failure: the state before the step comes back with one hug or slip more
    g.st = r.state; g.effort += 3; if (r.say.rule >= 0) g.blamed.add(r.say.rule); g.note = { kind: r.kind, ...r.say, left: 4 }; const m = r.kind === 'hug' ? from.mummies[r.mummy] : null;
    if (r.kind === 'hug') { sfx('swish'); g.gag += 1; const same = d === P.WAIT; g.anim = { kind: 'hug', t: 0, dur: g.st.hugs > 2 ? 1.05 : 1.5, d, from, m: r.mummy, at: same ? from.me : [from.me[0] + DX[d], from.me[1] + DY[d]], src: m.at, free: P.step({ ...g.st }, d).kind }; }
    else { sfx('wrong'); g.anim = { kind: r.kind, t: 0, dur: r.kind === 'shut' ? 0.55 : 0.75, d, from, at: r.say.at }; g.broken = r.say.at && { at: r.say.at, crack: ['weak', 'keepoff'].includes((g.room.rules[r.say.rule] || {}).k) }; }
  };
  const ready = () => g.ph === 'play' && !g.anim;
  /** A press while something still moves: up to four are kept in their order and what moves hurries up, so quick fingers lose nothing. Undo takes back the last press
   *  that has not been played yet. While a mummy hugs or a push is refused, a press only makes the scene shorter (from its second half on it is also played). */
  const later = (q) => {
    const a = g.anim; if (a.kind === 'out') return; if (['hug', 'forbidden', 'shut'].includes(a.kind)) { if (a.t < 0.4) return; a.t = Math.max(a.t, a.dur - 0.16); if (typeof q === 'number') g.queue = [q]; return; }
    if (q === 'z' && typeof g.queue[g.queue.length - 1] === 'number') g.queue.pop(); else if (q === 'x') g.queue = ['x']; else if (g.queue.length < 4) g.queue.push(q);
  };
  const move = (d) => { if (g.ph !== 'play') return; g.path = []; if (g.anim) later(d); else start(d); };
  const back = (n = 1) => { if (g.ph !== 'play') return; g.path = []; if (g.anim) { later('z'); return; } if (!g.hist.length) { sfx('tick'); return; } const from = view(); let k = 0; for (; k < n && g.hist.length; k++) g.st = P.undo(g.st, g.hist.pop()); g.anim = { kind: 'tween', t: 0, dur: n > 1 ? 0.35 : 0.11, from, to: view() }; g.broken = null; g.path = []; followHint(-1); if (g.note && g.note.kind !== 'tip') g.note = null; reading = null; sfx('tick'); settle(); if (g.hist.length < check.len) { check = { key: '', dead: false, len: 0 }; offered = false; } };
  const again = () => { if (g.ph !== 'play') return; if (g.anim) { later('x'); return; } if (!g.hist.length) return; const from = view(), old = g.st; g.hist.push(old); g.st = P.restart(old); g.anim = { kind: 'tween', t: 0, dur: 0.35, from, to: view() }; g.face = 2; g.path = []; g.broken = null; g.hintAt = null; g.note = { kind: 'info', en: '', vi: 'Làm lại từ đầu phòng. Bấm Z nếu con muốn quay lại chỗ cũ.', left: 4 }; check = { key: '', dead: false, len: 0 }; offered = false; sfx('swish'); settle(); };
  const offer = (n, quietly) => { g.note = { kind: 'offer', en: "The door can't be opened from here any more.", vi: `Từ thế này không mở được cửa nữa. Bấm Enter để lùi ${n} bước.`, left: quietly ? 12 : 99, act: () => { g.note = null; back(n); offered = false; }, btn: `Go back ${n}` }; offered = true; };
  const struggling = () => g.effort >= Math.max(40, g.room.best * 2.4) || g.st.hugs + g.st.slips >= 5 || g.played > 200;
  // a hint is paid once and then stays true: it is worked out again whenever the child leaves its way, for nothing, until the next push
  const stonesNow = () => view().stones.map((q) => q.at).join('|');
  const setHint = (h) => { g.hintAt = { h, stone: h.stone, from: h.from, dir: h.dir, moves: h.moves, i: 0, key: stonesNow(), lost: !!(h.dead || h.full) }; };
  const followHint = (d) => { const q = g.hintAt; if (!q) return; if (q.key !== stonesNow()) { g.hintAt = null; return; } if (!q.lost && d >= 0 && q.moves[q.i] === d && q.i + 1 < q.moves.length) q.i += 1; else setHint(P.hint(g.st, 120000)); };
  const hint = () => {
    if (g.ph !== 'play') return; if (g.anim) { later('h'); return; } const h = P.hint(g.st), paid = !!g.hintAt;
    if (h.dead) { offer(Math.max(1, P.rescue([...g.hist, g.st])), false); sfx('tick'); return; }
    if (!paid && !askHint) { askHint = 1; g.note = { kind: 'ask', en: 'Do you want a small hint? It costs one star.', vi: 'Gợi ý mất một sao. Bấm H lần nữa nếu con muốn.', left: 3, act: hint, btn: 'Yes, please (H)' }; return; }
    askHint = 0; if (!paid) { g.hints += 1; sfx('pickup'); speak(h.en); } setHint(h); g.note = { kind: 'hint', en: h.en, vi: h.vi, left: 9 };
  };
  // ---- a door is passed: written down at the step itself, so that a child who leaves while the hero walks out keeps the room
  const passed = () => {
    const n = g.room.number, steps = g.st.steps, s = P.stars(g.room, steps, g.hints, g.st.slips), was = got(n), fresh = n >= g.progress.room; g.passed = true; delete g.tally[n]; g.queue = [];
    g.progress = P.record(g.progress, g.room, s); if (fresh) g.fresh.push(n); g.finished.push(n); g.results.push({ number: n, name: g.room.name, stars: s, steps, best: g.room.best, lines: g.room.lines.length, wrong: [...g.blamed].filter((i) => i >= 0).length });
    g.card = { s, was, fresh, steps, best: g.room.best, t: 0 }; g.endT = g.endT || 0.001; g.sel = Math.min(g.progress.room, P.LASTROOM + 1); if (g.onProgress) g.onProgress(g.progress, { room: n, stars: s, steps, fresh });
  };
  const won = () => { g.ph = 'win'; fx.confetti(280, 180, 26); for (let i = 0; i < g.card.s; i++) fx.sparkle(212 + i * 68, 226, 8, 40); };
  const last = () => g.fresh.length >= P.VISIT || g.fresh.includes(P.LASTROOM);
  const finish = () => { g.ph = 'end'; g.over = true; g.endT = 0.001; g.sceneT = 0; };
  const onward = () => { if (g.ph === 'win') { if (g.card.t < 0.6) return; const n = g.room.number; if (g.card.fresh && n <= P.LASTROOM && n % 6 === 0) { g.ph = 'tale'; g.sceneF = n / 6; g.sceneT = 0; speak(TALES[g.sceneF].en); return; } if (last()) { finish(); return; } enter(g.card.fresh || n + 1 > g.progress.room ? g.progress.room : n + 1 > P.LASTROOM && g.progress.room <= n ? n : n + 1); } else if (g.ph === 'tale') { if (g.sceneT < 0.8) return; if (last()) finish(); else enter(g.progress.room); } else if (g.ph === 'end' && g.endT > 1) g.endT = 100; };
  /** The map opened from a room keeps the room as it stands: Enter on it, or M again, goes straight back in. */
  const openMap = () => { if (g.ph === 'play') { if (g.anim && g.anim.kind === 'out') return; g.anim = null; g.queue = []; g.path = []; g.kept = true; } else g.kept = false; const n = g.kept ? g.room.number : g.progress.room; g.ph = 'map'; g.sel = Math.min(n, P.LASTROOM + 1); speak(''); };
  const resume = () => { g.ph = 'play'; g.kept = false; g.idle = 0; hover = null; sfx('swish'); };
  const here = (n) => g.kept && n === Math.min(g.room.number, P.LASTROOM + 1);
  const openRoom = (n) => { if (here(n)) { resume(); return; } if (stateOf(n) === 'shut') { sfx('tick'); g.shutN = { n, t: 2.4 }; return; } enter(n > P.LASTROOM ? g.progress.room : n); };

  // ---- the board contract
  g.hear = () => { if (g.ph === 'play') readLine(-1); else if (g.ph === 'tale') speak(TALES[g.sceneF].en, true); else if (g.ph === 'map') speak(`${nameOf(g.sel)}. ${storyOf(g.sel)}`, true); };
  const nameOf = (n) => (n > P.LASTROOM ? 'Rooms without end' : P.ROOMS[n - 1].name), storyOf = (n) => (n > P.LASTROOM ? 'The pyramid builds new rooms here, for ever.' : P.ROOMS[n - 1].story);
  g.info = () => (g.ph === 'play' || g.ph === 'win' ? `${g.room.number <= P.LASTROOM ? `${g.room.number}/${P.LASTROOM}` : `Room ${g.room.number}`} · ${g.st.steps} ${g.st.steps === 1 ? 'step' : 'steps'} · ` : '') + `⭐ ${starSum()}`;
  g.done = () => { if (!((g.over && g.endT > 16) || g.endT >= 99)) return null; const asked = g.results.reduce((a, r) => a + r.lines, 0), right = g.results.reduce((a, r) => a + r.lines - r.wrong, 0); return { id: 'pyramid', score: opened(), right, asked, rooms: [...g.finished], fresh: [...g.fresh], stars: starSum(), progress: g.progress, text: `Pyramid Doors: ${g.finished.length} ${g.finished.length === 1 ? 'door' : 'doors'} opened today, ${starSum()} stars in all!` }; };
  g.key = (code) => {
    const go = code === 'Enter' || code === 'NumpadEnter', d = DIR[code];
    if (g.ph === 'map') { const top = P.LASTROOM + 1; if (d !== undefined) { const n = g.sel, k = (n - 1) % 6; g.sel = d === 1 ? Math.min(top, n + 1) : d === 3 ? Math.max(1, n - 1) : d === 0 ? Math.min(top, n > 24 ? top : n + 6) : n > P.LASTROOM ? 27 : n > 6 ? n - 6 : k + 1; sfx('tick'); } else if (go || code === 'Space') openRoom(g.sel); else if (code === 'KeyM' && g.kept) resume(); return; }
    if (g.ph !== 'play') { if (go || code === 'Space') onward(); else if (g.ph === 'win' && code === 'KeyX' && g.card.t > 0.6) enter(g.room.number); else if (g.ph === 'win' && code === 'KeyM' && g.card.t > 0.6) { if (last()) onward(); else openMap(); } return; }
    if (d !== undefined) { hold = { d, t: 0 }; move(d); } else if (code === 'Space') move(P.WAIT); else if (code === 'KeyZ' || code === 'Backspace') back(); else if (code === 'KeyX') again(); else if (code === 'KeyH') hint(); else if (code === 'KeyM') openMap();
    else if (go) { if (g.note && g.note.act) g.note.act(); else if (g.note && g.note.kind === 'tip') nextTip(); } else if (/^(Digit|Numpad)[1-4]$/.test(code)) { const i = +code.slice(-1) - 1; if (i < g.room.lines.length) tellLine(i); }
  };
  const cellAt = (x, y) => [Math.floor((x - L.x) / L.cw), Math.floor((y - L.y) / L.ch)];
  /** The moves for a press at (x, y): near the child the direction counts (a generous target), further away a straight walk, never a push from afar. */
  const movesTo = (x, y) => {
    const me = view().me, u = (x - L.X(me[0])) / L.cw - 0.5, v = (y - L.Y(me[1])) / L.ch - 0.5, a = Math.abs(u), b = Math.abs(v); if (a < 0.5 && b < 0.62) return [P.WAIT];
    if (Math.max(a, b) < 1.5) { if (Math.min(a, b) > 0.5 && Math.abs(a - b) < 0.35) return []; return [a > b ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0]; }
    const p = cellAt(x, y), q = [clamp(p[0], 0, L.w - 1), clamp(p[1], 0, L.h - 1)]; let list = P.tap(g.st, q); if (list.length || (q[0] !== me[0] && q[1] !== me[1])) return list; const dx = Math.sign(q[0] - me[0]), dy = Math.sign(q[1] - me[1]);
    for (let c = q; ;) { c = [c[0] - dx, c[1] - dy]; if (c[0] === me[0] && c[1] === me[1]) return []; list = P.tap(g.st, c); if (list.length > 1 || (list.length === 1 && !view().stones.some((s) => s.at && String(s.at) === String(c)))) return list; }
  };
  const markAt = (x, y) => { for (const [k, name] of Object.entries(g.room.wall || {})) { const n = +k.slice(1), s = k[0], X = s === 'T' || s === 'B' ? L.X(n) : s === 'L' ? L.left : L.right - 38, Y = s === 'T' ? L.y - 66 : s === 'B' ? L.Y(L.h) : L.Y(n), w = s === 'T' || s === 'B' ? L.cw : 38, h = s === 'T' ? 66 : s === 'B' ? L.wb : L.ch; if (inBox(x, y, { x: X, y: Y, w, h })) return name; } const [a, b] = cellAt(x, y); return LETTER[(g.room.map[b] || '')[a]] || null; };
  g.down = (x, y) => { downAt = [x, y, g.t]; swiped = false; };
  g.drag = (x, y) => { hover = [x, y]; if (g.ph === 'map' && !downAt) { const n = roomAt(x, y); if (n) g.sel = n; } };
  g.up = (x, y) => { if (downAt && g.ph === 'play' && downAt[0] < 356 && downAt[1] < NOTE.y) { const u = x - downAt[0], v = y - downAt[1], a = Math.abs(u), b = Math.abs(v); if (Math.max(a, b) > 34 && Math.max(a, b) > 2 * Math.min(a, b)) { swiped = true; move(a > b ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0); } } downAt = null; };
  const roomAt = (x, y) => { for (let n = P.LASTROOM + 1; n > 0; n--) { const b = A.chamber(n); if (inBox(x, y, { x: b.x - 2, y: b.y - 6, w: b.w + 4, h: b.h + 12 })) return n; } return 0; };
  const mummyAt = (x, y) => { const [a, b] = cellAt(x, y), v = view(); return v.mummies.find((m) => m.at && m.at[0] === a && m.at[1] === b && String(m.at) !== String(v.me)); };
  const tellMummy = (x, y) => { const m = mummyAt(x, y); if (!m) return false; g.path = []; g.note = { kind: 'who', scarf: m.scarf, k: m.k, en: `This is the mummy with the ${m.scarf} scarf.`, vi: `Xác ướp quàng khăn ${P.picVi(m.scarf)}${m.slow ? ', chống gậy, đi chậm' : ''}.`, left: 3 }; speak(`the mummy with the ${m.scarf} scarf`, true); return true; };
  g.click = (x, y) => {
    if (swiped) { swiped = false; return; } hover = null;
    if (g.ph === 'map') { if (inBox(x, y, GO)) { openRoom(g.sel); return; } const n = roomAt(x, y); if (n) { g.sel = n; openRoom(n); } return; }
    if (g.ph === 'win') { if (inBox(x, y, MORE)) g.key('KeyX'); else if (inBox(x, y, MAP2)) g.key('KeyM'); else if (inBox(x, y, NEXT)) onward(); return; }
    if (g.ph !== 'play') { onward(); return; }
    if (inBox(x, y, { x: 500, y: 6, w: 54, h: 44 })) { g.hear(); return; }
    for (const [k, b] of Object.entries(BTN)) if (inBox(x, y, b)) { ({ undo: back, wait: () => move(P.WAIT), again, hint, map: openMap })[k](); return; }
    if (words && x > PAPER.x) { const i = words.rows.findIndex((r) => y >= r.y - 5 && y < r.y + r.h + 5); if (i >= 0) tellLine(i); return; }
    if (g.note && y > NOTE.y - 2) { if (g.note && g.note.act) g.note.act(); else if (g.note && g.note.kind === 'tip') nextTip(); else g.note = null; return; }
    if (g.anim) { if (g.anim.kind === 'hug') g.anim.t = Math.max(g.anim.t, g.anim.dur - 0.2); else if (g.anim.kind !== 'out') { const m = movesTo(x, y); if (m.length === 1) later(m[0]); } return; }
    const m = movesTo(x, y), name = markAt(x, y); if (tellMummy(x, y)) return; if (name && (m.length === 0 || P.step(g.st, m[0]).kind === 'cannot')) { g.note = { kind: 'thing', thing: name, en: `This is a ${name}.`, vi: NAMES[name], left: 3 }; speak(`a ${name}`, true); return; }
    if (m.length) { g.path = m.slice(1); start(m[0]); }
  };
  /** A walk that began with one tap goes on only while every step is a plain step and no wide-awake mummy is within two squares. */
  const walkOn = (v, d) => P.step(g.st, d).kind === 'step' && !v.mummies.some((m) => m.at && !m.asleep && !m.knot && Math.abs(m.at[0] - v.me[0]) + Math.abs(m.at[1] - v.me[1]) <= 2);
  g.update = (dt, held = new Set()) => {
    g.t += dt; fx.update(dt); if (g.shutN && (g.shutN.t -= dt) < 0) g.shutN = null; if (g.ph === 'map') { if (g.progress.room > P.LASTROOM && g.t > 0.3) roomOf(g.progress.room); return; } if (g.ph === 'win') { g.card.t += dt; return; } if (g.ph === 'tale') { g.sceneT += dt; return; } if (g.ph === 'end') { g.sceneT += dt; g.endT += dt; return; }
    g.played += dt; if (reading) { reading.t += dt; if (reading.t > reading.ends[reading.ends.length - 1]) reading = null; }
    const v = view(), want = target(v), near = (a, b, s) => a + clamp(b - a, -dt * s, dt * s); for (const k of ['tiles', 'buttons', 'gates']) vis[k] = vis[k].map((a, i) => near(a, want[k][i], k === 'gates' ? 3.4 : 8)); if (!g.anim || g.anim.kind !== 'step' || g.anim.t > STEP * 0.8) vis.door = near(vis.door, want.door, 1.7);
    let left = dt; if (g.anim) { const a = g.anim, was = a.t; if (g.queue.length && ['step', 'tween', 'bump', 'in'].includes(a.kind)) dt *= 1.4 + g.queue.length; a.t += dt; if (['step', 'in'].includes(a.kind)) legs += dt * 19; if (a.kind === 'step') { const hit = a.ev.find((e) => e.k === 'fill' || e.k === 'fall'); if (hit && was < STEP && a.t >= STEP) { const p = hit.at || hit.to; sfx('hit_heavy'); fx.puff(L.X(p[0]) + L.cw / 2, L.Y(p[1]) + L.ch * 0.6, 9, '#e8c990', 34); } }
      if (a.t >= a.dur) { left = a.t - a.dur; g.anim = null; if (a.kind === 'out') { won(); return; } settle(); } else return; }
    // the next step: a press that came during the last one, the rest of a walk, or a key that is held down on open floor
    if (g.queue.length) { const q = g.queue.shift(); if (q === 'z') back(); else if (q === 'x') again(); else if (q === 'h') hint(); else start(q); } else if (g.path.length && walkOn(v, g.path[0])) start(g.path.shift()); else {
      g.path = [];
      const d = Object.keys(DIR).filter((k) => held.has(k)).map((k) => DIR[k])[0]; if (d === undefined || d !== hold.d) hold = { d: d === undefined ? -1 : d, t: 0 }; else { hold.t += dt; if (hold.t > 0.24 && !v.mummies.some((m) => m.at && !m.asleep && !m.knot)) { const r = P.step(g.st, d); if (r.kind === 'step' && !r.events.some((e) => e.k === 'push')) start(d); } }
      g.idle += dt;
    }
    if (g.anim) { g.anim.t += Math.min(left, 0.05); return; }
    if (g.idle > 1.1 && g.hist.length && !offered) { const key = g.st.a.join(); if (check.key !== key) { const ok = P.alive(g.st, 60000); check = { key, dead: !ok, len: ok ? 0 : check.dead ? check.len : g.hist.length + 1 - P.rescue([...g.hist, g.st]) }; } if (check.dead && (g.hist.length - check.len >= 20 || g.idle > 25) && !(g.note && g.note.act)) offer(Math.max(1, g.hist.length + 1 - check.len), true); }
    if (g.nudged !== g.room.id && struggling() && !g.note && !g.hints) { g.nudged = g.room.id; g.note = { kind: 'ask', en: 'This is a hard room. Press H for a small hint.', vi: 'Phòng này khó thật. Con bấm H để xin một gợi ý nhỏ (mất một sao).', left: 5, act: hint, btn: 'Hint (H)' }; }
  };

  // ================================================================ drawing
  /** A part of the board that seldom changes: painted again only when its key is another one. */
  const kept = (w, h, fn) => { const l = K.layer(w, h, fn); let was = ''; return (c, key, x = 0, y = 0) => { if (key !== was) { was = key; l.redraw(); } l.draw(c, x, y); }; };
  const text700 = (c, s, x, y, px, col, o = {}) => label(c, s, x, y, px, col, { align: 'left', weight: 700, ...o });
  /** The inscription laid out once for a room: the biggest letters (19 to 15) that fit between the title and the foot. */
  const layWords = (c) => {
    const top = 66, end = PAPER.y + PAPER.h - 40, room = end - top, w = PAPER.w - 42; let px = 19.5, rows; do { px -= 0.5; rows = g.room.lines.map((s) => K.wrapText(c, s, px, w, 700)); } while (px > 15 && rows.reduce((a, r) => a + r.length, 0) * px * 1.22 + (rows.length - 1) * 12 > room);
    const n = rows.reduce((a, r) => a + r.length, 0), lh = Math.min(px * 1.22, (room - (rows.length - 1) * 8) / n), sum = n * lh, gap = Math.min(20, (room - sum) / Math.max(1, rows.length - 1)), spare = room - sum - gap * (rows.length - 1); let y = top + Math.max(0, Math.min(12, spare / 2));
    words = { px, lh, rows: rows.map((r) => { const o = { y, h: r.length * lh, lines: r }; y += r.length * lh + gap; return o; }), over: lh < px * 1.12, foot: y - gap }; g.words = words;
  };
  const drawPaper = (c) => {
    if (!words) layWords(c); const p = PAPER, lit = litLine(); box(c, p.x, p.y + 4, p.w, p.h, 13, '#2a160b', null); box(c, p.x, p.y, p.w, p.h, 13, '#c99456', INK, 3); box(c, p.x + 6, p.y + 6, p.w - 12, p.h - 12, 8, '#fbeecb', '#94622e', 2.2); box(c, p.x + 6, p.y + 6, p.w - 12, 48, 8, '#2f7f94', INK, 2.2); c.fillStyle = '#f2b92e'; c.fillRect(p.x + 8, p.y + 50, p.w - 16, 3.4);
    const nm = K.fit(c, g.room.name, 120, 20, 16.5, 13.5), tall = nm.lines.length > 1; nm.lines.forEach((s, i) => label(c, s, p.x + 15, tall ? 22 + i * 13.5 : 24, nm.px, '#fff8df', { align: 'left', max: 120 })); label(c, g.room.number > P.LASTROOM ? `Room ${g.room.number} · no end` : `Floor ${g.room.floor} · Room ${g.room.number}`, p.x + 15, tall ? 49.5 : 43, tall ? 12 : 13, '#c9eef2', { align: 'left', weight: 700 }); K.hearButton(c, HEAR, noEnglishVoice()); const tapY = p.y + p.h - 48, free = tapY - 14 - words.foot, say = free > -8;
    if (free > 118) A.carving(c, p.x + p.w / 2, tapY - 22, Math.min(1.5, (free - 30) / 90));
    if (say) label(c, 'Bấm vào câu: nghe, xem từ khó', p.x + p.w / 2, tapY + 8, 13, '#8a5a2c', { weight: 700, max: p.w - 26 });
    words.rows.forEach((r, i) => { const on = i === lit, bad = on && g.note && ['hug', 'forbidden', 'shut'].includes(g.note.kind); if (on) box(c, p.x + 9, r.y - 5, p.w - 18, r.h + 9, 7, bad ? '#ffd9bd' : '#ffe58c', bad ? '#d0492c' : '#dba020', 2); oval(c, p.x + 20, r.y + words.lh * 0.5, 7.4, 7.4, on ? '#e2542c' : '#b98346', null); label(c, String(i + 1), p.x + 20, r.y + words.lh * 0.5 + 0.5, 11.5, '#fff8e4'); const who = g.room.rules[i].m; if (who !== undefined && r.lines.length > 1) A.scarfMark(c, g.room.mummies[who].scarf, p.x + 18.5, r.y + words.lh * 1.55); r.lines.forEach((s, k) => text700(c, s, p.x + 30, r.y + (k + 0.5) * words.lh, words.px, '#34190a')); });
    const y = p.y + p.h - 19, { three, two } = P.limits(g.room), s = P.stars(g.room, Math.max(1, g.st.steps), g.hints, g.st.slips); c.fillStyle = '#d9b77e'; c.fillRect(p.x + 14, y - 13, p.w - 28, 1.6);
    text700(c, `Steps ${g.st.steps}`, p.x + 15, y, 14, '#6a3f1c'); for (let i = 0; i < 3; i++) star(c, p.x + 87 + i * 15, y - 0.5, 7.4, i < s ? '#ffb81e' : '#ead6ac', i < s ? INK : '#b08a58', 1.7); if (s > 1) label(c, `up to ${s === 3 ? three : two}`, p.x + p.w - 12, y, 13, '#8a5a2c', { align: 'right', weight: 700 });
  };
  const drawButtons = (c) => { const off = !g.hist.length, glow = struggling() && !g.hints; K.button(c, BTN.undo, 'Undo', { key: ' Z ', tone: 'sun', px: 16, state: off ? 'off' : 'normal' }); K.button(c, BTN.wait, 'Wait', { key: 'Space', tone: 'cream', px: 16 }); K.button(c, BTN.again, 'Again', { key: ' X ', tone: 'cream', px: 15, r: 11, state: off ? 'off' : 'normal' }); K.button(c, BTN.hint, 'Hint', { key: ' H ', tone: glow ? 'orange' : 'cream', px: 15, r: 11 }); K.button(c, BTN.map, 'Map', { key: ' M ', tone: 'cream', px: 15, r: 11 }); };
  const drawNote = (c) => {
    const n = g.note; if (!n) { K.para(c, g.room.story, 34, 444, 292, 38, { max: 15.5, min: 13, col: '#d9ab74' }); return; } const b = NOTE, tone = { hug: 'pink', forbidden: 'bad', shut: 'bad', hint: 'sun', ask: 'sun', offer: 'sky', tip: 'paper', who: 'paper', thing: 'paper', line: 'paper', info: 'paper' }[n.kind] || 'paper'; K.card(c, b.x, b.y, b.w, b.h - 5, { tone, r: 12 }); let x = b.x + 13, w = b.w - 26, top = b.y + 7, h = b.h - 19;
    if (n.kind === 'tip') { w -= 40; K.button(c, { x: b.x + b.w - 48, y: b.y + 25, w: 40, h: 40 }, n.n < g.tipN ? '▶' : 'OK', { tone: 'sun', px: 15, r: 10 }); if (g.tipN > 1) label(c, `${n.n}/${g.tipN}`, b.x + b.w - 28, b.y + 15, 12, '#8a5a24'); }
    if (n.btn) { w -= 92; K.button(c, { x: b.x + b.w - 100, y: b.y + 21, w: 92, h: 46 }, n.btn, { tone: n.kind === 'offer' ? 'blue' : 'orange', px: 15, r: 11 }); }
    if (n.scarf) { A.mummyNow(c, b.x + 38, b.y + 80, 62, { k: n.k, scarf: n.scarf, dir: 2, t: 1 }); x += 56; w -= 56; }
    if (n.thing) { A.thing(c, n.thing, b.x + 34, b.y + 70, 54); x += 48; w -= 48; }
    const e = n.en ? K.fit(c, n.en, w, n.vi ? 40 : h, n.kind === 'story' ? 18 : 16.5, 14.5) : { px: 0, lines: [] }, v = n.vi ? K.fit(c, n.vi, w, h - e.lines.length * e.px * 1.2 - 2, n.en ? 14.5 : 16, 13.5) : { px: 0, lines: [] }, H = e.lines.length * e.px * 1.2 + v.lines.length * v.px * 1.22 + (n.en && n.vi ? 3 : 0); g.noteOver = H - h; let y = top + Math.max(0, (h - H) / 2);
    for (const s of e.lines) { text700(c, s, x, y + e.px * 0.6, e.px, n.kind === 'story' ? '#6a3f1c' : '#34190a', { weight: 800 }); y += e.px * 1.2; } if (n.en && n.vi) y += 3; for (const s of v.lines) { text700(c, s, x, y + v.px * 0.6, v.px, '#7a4e22', { weight: 600 }); y += v.px * 1.22; }
  };
  const paperKept = kept(204, 560, (c) => at(c, -356, 0, {}, () => drawPaper(c))), buttonsKept = kept(360, 60, (c) => at(c, 0, -500, {}, () => drawButtons(c))), noteKept = kept(360, 104, (c) => at(c, 0, -408, {}, () => drawNote(c)));
  /** Where the child, the stones and the mummies are right now (between two states while something moves). */
  const pose = () => {
    const a = g.anim, v = a && a.to ? a.to : view(), me = { x: v.me[0], y: v.me[1], dir: g.face, go: 0, push: 0, mood: 'happy' }, S = v.stones.map((s) => ({ ...s, x: s.at && s.at[0], y: s.at && s.at[1] })), M = v.mummies.map((m) => ({ ...m, x: m.at && m.at[0], y: m.at && m.at[1], go: 0 })), lerp = (p, q, k) => p + (q - p) * k, drop = [];
    if (!a) return { v, me, S, M, drop };
    if (a.kind === 'step') { const k = ease(clamp(a.t / (STEP * 0.84))), k2 = ease(clamp((a.t - STEP * 0.2) / (STEP * 0.8)));
      for (const e of a.ev) { if (e.k === 'walk') { me.x = lerp(e.from[0], e.to[0], k); me.y = lerp(e.from[1], e.to[1], k); me.go = k < 1 ? 1 : 0; } else if (e.k === 'push') { const s = S[e.stone]; if (a.t < STEP || s.at) { s.x = lerp(e.from[0], e.to[0], k); s.y = lerp(e.from[1], e.to[1], k); s.at = e.to; } me.push = 1; } else if (e.k === 'mummy' || e.k === 'fall') { const m = M[e.mummy]; if (a.t < STEP || m.at) { m.x = lerp(e.from[0], e.to[0], k2); m.y = lerp(e.from[1], e.to[1], k2); m.at = e.to; m.go = k2 < 1 && k2 > 0 ? 1 : 0; if (e.k === 'mummy') m.dir = e.dir; else m.dir = a.from.mummies[e.mummy].dir; } if (e.k === 'fall' && a.t >= STEP) drop.push([e.hole, clamp((a.t - STEP) / 0.25)]); } else if (e.k === 'fill' && a.t >= STEP) drop.push([e.hole, clamp((a.t - STEP) / 0.25)]); } for (const m of M) if (k2 < 1 && m.knot && !a.from.mummies[m.i].knot) m.knot = false; }
    else if (a.kind === 'tween') { const k = ease(clamp(a.t / a.dur)); me.x = lerp(a.from.me[0], v.me[0], k); me.y = lerp(a.from.me[1], v.me[1], k); S.forEach((s, i) => { const f = a.from.stones[i]; if (f.at && s.at) { s.x = lerp(f.at[0], s.x, k); s.y = lerp(f.at[1], s.y, k); } }); M.forEach((m, i) => { const f = a.from.mummies[i]; if (f.at && m.at) { m.x = lerp(f.at[0], m.x, k); m.y = lerp(f.at[1], m.y, k); } }); }
    else if (a.kind === 'bump') { const k = Math.sin(clamp(a.t / a.dur) * Math.PI) * 0.1; me.x += DX[a.d] * k; me.y += DY[a.d] * k; me.push = 1; }
    else if (a.kind === 'in') { me.go = 0; }
    else if (a.kind === 'out') { const k = clamp(a.t / 0.62); me.x += DX[a.d] * k; me.y += DY[a.d] * k; me.go = 1; me.a = 1 - ease(clamp((a.t - 0.3) / 0.34)); me.mood = 'glad'; }
    else if (a.kind === 'shut') { const k = Math.sin(clamp(a.t / 0.2) * Math.PI) * 0.16; me.x += DX[a.d] * k; me.y += DY[a.d] * k; me.push = a.t < 0.22 ? 1 : 0; me.mood = 'oops'; }
    else if (a.kind === 'forbidden') { const k = a.t < 0.22 ? ease(a.t / 0.22) : 1 - ease(clamp((a.t - 0.45) / 0.3)), s = S.find((q) => q.at && q.at[0] === v.me[0] + DX[a.d] && q.at[1] === v.me[1] + DY[a.d]); me.x += DX[a.d] * k * (s ? 0.7 : 0.85); me.y += DY[a.d] * k * (s ? 0.7 : 0.85); if (s) { s.x += DX[a.d] * k * 0.7; s.y += DY[a.d] * k * 0.7; } me.push = s ? 1 : 0; me.mood = 'oops'; }
    else if (a.kind === 'hug') { const inn = ease(clamp(a.t / 0.22)), out = ease(clamp((a.t - a.dur + 0.26) / 0.26)), k = inn * (1 - out), m = M[a.m], s = S.find((q) => q.at && a.d < 4 && q.at[0] === a.at[0] && q.at[1] === a.at[1]); me.x = lerp(v.me[0], a.at[0], k); me.y = lerp(v.me[1], a.at[1], k); if (s) { s.x += DX[a.d] * k; s.y += DY[a.d] * k; } const sd = (a.src[0] - a.at[0] || (a.at[0] < 1 ? 1 : -1)) < 0 ? -1 : 1; me.x -= sd * 0.17 * k; m.x = lerp(m.x, a.at[0] + sd * 0.33, k); m.y = lerp(m.y, a.at[1] + 0.04, k); m.go = inn < 1 || (out > 0 && out < 1) ? 1 : 0; m.hug = k > 0.6; if (m.hug) m.dir = 2; me.wrap = k > 0.75 ? 1 : 0; me.dir = me.wrap ? 2 : g.face; me.mood = 'oops'; me.gag = me.wrap ? clamp((a.t - 0.25) * 5) : 0; }
    return { v, me, S, M, drop };
  };
  const drawRoom = (c, t) => {
    const { v, me, S, M, drop } = pose(), gone = g.ph === 'win', { cw, ch } = L, cx = (x) => L.X(x) + cw / 2, foot = (y) => L.Y(y) + ch * 0.84, d = g.room.door, db = A.doorBox(L, d[0], +d.slice(1)), shaken = g.anim && g.anim.kind === 'shut' ? Math.sin(g.anim.t * 40) * 2 * (1 - g.anim.t / g.anim.dur) : 0, peek = g.anim && g.anim.kind === 'shut' ? 0.5 : 0, drops = Object.fromEntries(drop);
    art.base.draw(c); for (const x of art.torches) A.torch(c, x, L.y - 26, t); const doorNow = () => A.door(c, db.x + shaken, db.y, db.w, db.h, vis.door, t, peek);
    if (d[0] !== 'B') doorNow(); if (vis.door > 0.4) at(c, 0, 0, { a: (vis.door - 0.4) * 1.5 }, () => { const X = db.x + db.w / 2, Y = db.y + db.h * (d[0] === 'T' ? 1 : 0.55); A.GLOW.draw(c, X - 90, Y - 90, 0.9); });
    v.tiles.forEach((q, i) => A.tile(c, L.X(q.at[0]), L.Y(q.at[1]), cw, ch, vis.tiles[i])); v.buttons.forEach((q, i) => A.button(c, L.X(q.at[0]), L.Y(q.at[1]), cw, ch, vis.buttons[i]));
    v.holes.forEach((q, i) => { const f = q.filled, early = g.anim && g.anim.kind === 'step' && g.anim.t < STEP && f && !(g.anim.from.holes[i].filled), who = f && f.mummy !== undefined ? g.room.mummies[f.mummy] : null; A.hole(c, L.X(q.at[0]), L.Y(q.at[1]), cw, ch, early ? null : f, { drop: drops[i] < 1 ? drops[i] : 0, pic: f && f.stone !== undefined && f.stone !== null ? g.room.stones[f.stone].pic : null, who, t }); });
    if (!g.anim || g.anim.kind === 'step') { const q = 0.6 + 0.4 * Math.sin(t * 2.2); for (const [list, col, a] of [[danger.soft, '#e0452e', 0.13], [danger.hot, '#e0452e', 0.26]]) for (const [x, y] of list) at(c, 0, 0, { a: a * (list === danger.hot ? 0.8 + q * 0.4 : 1) }, () => box(c, L.X(x) + 4, L.Y(y) + 4, cw - 8, ch - 8, 8, col, null)); for (const [x, y] of danger.hot) at(c, 0, 0, { a: 0.55 }, () => { c.setLineDash([5, 5]); box(c, L.X(x) + 5, L.Y(y) + 5, cw - 10, ch - 10, 8, null, '#b8301c', 2.4); c.setLineDash([]); }); }
    if (g.broken) { const [x, y] = g.broken.at, q = 0.5 + 0.5 * Math.sin(t * 5); if (g.broken.crack) A.crack(c, L.X(x), L.Y(y), cw, ch, 1); at(c, 0, 0, { a: 0.5 + q * 0.4 }, () => box(c, L.X(x) + 3, L.Y(y) + 3, cw - 6, ch - 6, 8, null, '#d8371f', 3.4)); }
    for (const m of v.mummies) if (m.at && m.k === 'walk' && !m.knot && !g.anim) at(c, cx(m.at[0]) + (m.dir ? DX[m.dir] * 0.47 : 0.42) * cw, L.Y(m.at[1]) + ch / 2 + DY[m.dir] * ch * (m.dir ? 0.47 : 0.1), { r: [-Math.PI / 2, 0, Math.PI / 2, Math.PI][m.dir], s: cw / 56, a: m.asleep ? 0.6 : 1 }, () => K.poly(c, [[-5, -9], [7, 0], [-5, 9], [-1, 0]], A.SCARF[m.scarf], '#ffffff', 2));
    // where a press would lead (mouse)
    if (hover && !downAt && !g.anim && hover[0] < 356 && hover[1] < NOTE.y) { const ms = movesTo(...hover); let [x, y] = v.me; if (ms.length && ms[0] < 4) for (const q of ms) { x += DX[q]; y += DY[q]; if (x < 0 || y < 0 || x >= L.w || y >= L.h) break; oval(c, cx(x), L.Y(y) + ch / 2, 5, 4.4, 'rgba(34,151,140,.75)', '#ffffff', 1.6); } }
    if (!gone) A.GLOW.draw(c, cx(me.x) - 74, foot(me.y) - 92, 0.74);
    // from the back row to the front row: what stands there, then who is there
    const list = []; S.forEach((s) => { if (s.at) list.push([s.y, 0, () => { A.stone(c, s.pic, L.X(s.x), L.Y(s.y), cw, ch); if (s.x === s.at[0] && s.y === s.at[1]) A.under(c, L.X(s.x), L.Y(s.y), cw, ch, g.room.map[s.at[1]][s.at[0]]); }]); }); v.gates.forEach((q, i) => list.push([q.at[1] - 0.01, 0, () => A.gate(c, L.X(q.at[0]), L.Y(q.at[1]), cw, ch, vis.gates[i])])); const H = cw * (cw < 48 ? 1.3 : 1.2);
    M.forEach((m) => { if (!m.at) return; const pair = m.knot ? M.filter((q) => q.at && q.knot && q.at[0] === m.at[0] && q.at[1] === m.at[1]) : [], k = pair.indexOf(m), off = pair.length > 1 ? (k ? 1 : -1) * cw * 0.19 : 0; list.push([m.y, 1, () => { A.mummyNow(c, cx(m.x) + off, foot(m.y), H * (off ? 0.92 : 1), { ...m, p: legs, t, id: m.i, mood: m.hug ? 'hug' : '' }); if (pair.length > 1 && k) A.knotBands(c, cx(m.x), foot(m.y), H * 0.95); if (m.slow && m.foot && !g.anim) { const x = cx(m.x) + cw * 0.36, y = foot(m.y) - H * 1.02 + Math.sin(t * 4) * 1.5; oval(c, x, y, 11, 10, '#fffbea', INK, 2); at(c, x, y, { s: 0.8 }, () => { oval(c, 0, 2, 4, 5.4, INK, null); for (let i = 0; i < 3; i++) oval(c, -4 + i * 4, -6 + (i === 1 ? -1 : 0), 1.7, 1.9, INK, null); }); } }]); });
    if (!gone) list.push([me.y, 0.8, () => { A.explorerNow(c, cx(me.x), foot(me.y), H * 0.98, { ...me, p: legs, t }); if (me.gag) { const s = GAGS[g.gag % GAGS.length], X = clamp(cx(me.x) + cw * 0.9, 60, 296), Y = foot(me.y) - H * 1.22; at(c, X, Y, { s: K.pop(me.gag) }, () => { box(c, -50, -16, 100, 31, 14, '#fffbea', INK, 2.4); label(c, s, 0, 0, 17, '#c2385a', { max: 90 }); }); for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; at(c, 0, 0, { a: 1 - q }, () => K.heart(c, cx(me.x) - 30 - (i % 2) * 14, foot(me.y) - H * 0.8 - q * 36, 7)); } } }]);
    list.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0; for (let b = 0; b < L.h; b++) { art.rows[b].l.draw(c, 0, art.rows[b].y); while (n < list.length && list[n][0] <= b + 0.02) list[n++][2](); } if (d[0] === 'B') doorNow(); while (n < list.length) list[n++][2]();
    for (const [x, y] of art.lamps) A.GLOW.draw(c, x - 52, y - 58 + Math.sin(t * 3 + x) * 1, 0.52);
    if (g.hintAt && !g.hintAt.lost && !g.anim) {
      const { from, dir, stone, moves, i } = g.hintAt, ROT = [-Math.PI / 2, 0, Math.PI / 2, Math.PI], way = moves.slice(i, stone >= 0 ? -1 : undefined), walk = way.filter((q) => q !== P.WAIT), far = Math.abs(walk.reduce((n, q) => n + DX[q], 0)) + Math.abs(walk.reduce((n, q) => n + DY[q], 0));
      // the way to the stone, when waiting or a way round is a part of it (or when only the way to the door is left): an arrow for each step, a bubble with the number of waits
      if (stone < 0 || way.length > far) { let [x, y] = v.me, n = 0; const waits = []; for (const q of way) { if (q === P.WAIT) { n += 1; continue; } if (n) waits.push([x, y, n]); n = 0; at(c, cx(x) + DX[q] * cw * 0.5, L.Y(y) + ch * 0.5 + DY[q] * ch * 0.5, { a: 0.9 }, () => K.arrow(c, 0, 0, 9, ROT[q], '#ff7a2a')); x += DX[q]; y += DY[q]; } if (n) waits.push([x, y, n]); for (const [a, b, k] of waits) { const X = clamp(cx(a), 40, 316), Y = Math.max(16, foot(b) - H * 1.24); box(c, X - 30, Y - 11, 60, 22, 11, '#fffbea', INK, 2.2); label(c, `wait ${k}`, X, Y + 0.5, 14, '#c4511a'); } }
      if (stone >= 0) { const k = (t * 1.1) % 1, s = v.stones[stone]; if (s.at) at(c, cx(from[0]) + DX[dir] * (cw * 0.3 + k * 16), L.Y(from[1]) + ch * 0.32 + DY[dir] * (ch * 0.3 + k * 16), { a: Math.min(1, 2.4 - k * 2) }, () => K.arrow(c, 0, 0, 16, ROT[dir], '#ff7a2a')); }
    }
    if (hover && !g.anim && hover[0] < 356 && hover[1] < NOTE.y) { const m = mummyAt(...hover); if (m) { const X = clamp(cx(m.at[0]), 56, 300), Y = Math.max(16, foot(m.at[1]) - H * 1.3); box(c, X - 48, Y - 12, 96, 24, 12, A.SCARF[m.scarf], INK, 2.2); label(c, `${m.scarf} scarf`, X, Y + 0.5, 14, '#ffffff'); } }
    art.shade.draw(c); c.fillStyle = 'rgba(255,232,180,.5)'; for (const [x, y, s] of motes) { const X = L.left + (x + t * 5 * s) % (L.right - L.left), Y = L.y - 40 + ((y - t * 4 * s) % 400 + 400) % 400 * (L.foot - L.y) / 400; c.beginPath(); c.arc(X, Y, 0.8 + s * 0.6, 0, TAU); c.fill(); }
    if (g.anim && g.anim.kind === 'out') { const k = ease(clamp((g.anim.t - 0.35) / 0.55)); at(c, 0, 0, { a: k * 0.7 }, () => { c.fillStyle = '#fff0c0'; c.fillRect(0, 0, 360, 560); }); } if (g.anim && g.anim.kind === 'in') { at(c, 0, 0, { a: 1 - ease(clamp(g.anim.t / g.anim.dur)) }, () => { c.fillStyle = '#1c0e06'; c.fillRect(0, 0, 560, 560); }); }
  };
  const drawMap = (c, t) => {
    map.draw(c); const id = 'map' + JSON.stringify(g.progress); if (!arts[id]) { for (const k of Object.keys(arts)) if (k.startsWith('map')) delete arts[k]; arts[id] = K.layer(560, 560, (d) => { for (let n = 1; n <= P.LASTROOM; n++) A.cell(d, n, stateOf(n), got(n), P.ROOMS[n - 1].mummies); }); } arts[id].draw(c); for (const n of new Set([Math.min(g.progress.room, P.LASTROOM + 1), P.LASTROOM + 1, g.sel])) A.cellGlow(c, n, stateOf(n), n === g.sel, t); const n = Math.min(g.kept ? g.room.number : g.progress.room, P.LASTROOM + 1), b = A.chamber(n), s = g.sel, st = stateOf(s), m = g.shutN, inside = here(s);
    A.explorer(c, n > P.LASTROOM ? 364 : b.x + b.w / 2, n > P.LASTROOM ? 150 : b.y + b.h - 3, n > P.LASTROOM ? 52 : 45, { t, mood: 'glad', up: 0.5 + 0.5 * Math.sin(t * 2.4) });
    K.card(c, 10, 8, 206, 130, { tone: 'sun' }); label(c, s > P.LASTROOM ? 'The golden top' : `Floor ${Math.ceil(s / 6)} · Room ${s}`, 24, 27, 14, '#8a5a24', { align: 'left', weight: 700 }); label(c, m ? 'This door is asleep.' : nameOf(s), 24, 49, 18, '#5a2c10', { align: 'left', max: 180 }); K.para(c, m ? `Open room ${Math.min(g.progress.room, P.LASTROOM)} first.` : storyOf(s), 24, 62, 180, 44, { align: 'left', max: 15, min: 13, col: '#6a3f1c' }); if (inside) label(c, 'You are in this room.', 24, 122, 13.5, '#2f7f94', { align: 'left' }); else if (st === 'done') { for (let i = 0; i < 3; i++) star(c, 34 + i * 20, 122, 8.4, i < got(s) ? '#ffb81e' : '#ead6ac', INK, 1.8); label(c, 'Get more stars!', 200, 122, 12.5, '#8a5a24', { align: 'right', weight: 700, max: 100 }); } else label(c, st === 'next' ? 'The next door' : 'Not yet', 24, 122, 13.5, st === 'next' ? '#2f7f3a' : '#a07848', { align: 'left' });
    K.card(c, 402, 8, 148, 70, { tone: 'sun' }); star(c, 430, 32, 13, '#ffb81e'); const more = g.progress.more || 0; label(c, `${starSum() - more} / ${P.LASTROOM * 3}${more ? ` + ${more}` : ''}`, 449, 33, 19, '#5a2c10', { align: 'left', max: 94 }); label(c, `Doors open: ${opened()} / ${P.LASTROOM}`, 476, 60, 13, '#8a5a24', { weight: 700, max: 132 }); K.button(c, GO, inside ? 'Go back in' : st === 'done' ? 'Play again' : st === 'next' ? 'Open the door' : 'Not yet', { key: 'Enter', tone: 'orange', px: 17, state: st === 'shut' && !inside ? 'off' : 'normal' });
  };
  const drawWin = (c, t) => {
    const k = clamp(g.card.t / 0.3), w = g.card; K.veil(c, 560, 560, 0.42 * k); at(c, 280, 268, { s: 0.7 + 0.3 * K.pop(k), a: k }, () => at(c, -280, -268, {}, () => {
      K.card(c, CARD.x, CARD.y, CARD.w, CARD.h, { tone: 'sun' }); K.ribbon(c, g.room.number === P.LASTROOM ? 'The last door is open!' : 'The door is open!', 280, CARD.y + 4, { px: 23, col: '#2f7f94' }); for (let i = 0; i < 3; i++) { const q = clamp((w.t - 0.3 - i * 0.22) / 0.3); star(c, 212 + i * 68, 222 - (i === 1 ? 7 : 0), 25, '#ecd9ae', '#b08a58', 2.4); if (i < w.s && q > 0) star(c, 212 + i * 68, 222 - (i === 1 ? 7 : 0), 25 * K.pop(q), '#ffb81e', INK, 2.8); }
      label(c, `${w.steps} steps`, 280, 266, 20, '#5a2c10'); label(c, w.s === 3 ? (w.steps <= w.best ? 'Nobody can do it in fewer steps!' : `Great! The shortest way takes ${w.best} steps.`) : g.hints ? 'Try it again without a hint for more stars.' : g.st.slips >= 3 ? 'Read slowly: three wrong tries cost a star.' : `The shortest way takes ${w.best} steps. Can you find it?`, 280, 293, 15.5, '#7a4e22', { max: 410, weight: 700 });
      const n = g.room.number, stop = last(); K.button(c, NEXT, stop || (w.fresh && n % 6 === 0 && n <= P.LASTROOM) ? 'Go on' : 'Next door', { key: 'Enter', tone: 'orange', px: 19 }); K.button(c, MORE, 'Again', { key: 'X', tone: 'cream', px: 17 }); K.button(c, MAP2, 'Map', { key: 'M', tone: 'cream', px: 17, state: stop ? 'off' : 'normal' });
    }));
  };
  const drawTale = (c, f, tale, t, btn) => { const id = 'f' + f; if (!arts[id]) arts[id] = A.sceneArt(f); c.fillStyle = '#3b2215'; c.fillRect(0, 0, 560, 560); A.scene(c, arts[id], f, g.sceneT); K.line(c, [[0, 400], [560, 400]], INK, 3); if (f < 6) K.ribbon(c, f === 5 ? 'The top of the pyramid!' : `Floor ${f} is open!`, 280, 36, { px: 22, col: '#2f7f94' }); K.card(c, 14, 408, 532, 84, { tone: 'paper' }); K.para(c, tale.en, 30, 412, 500, 46, { max: 18, min: 15 }); K.para(c, tale.vi, 30, 458, 500, 26, { max: 14, min: 12, col: '#7a4e22' }); K.button(c, ON, btn, { key: 'Enter', tone: 'orange', px: 18 }); };
  const drawEnd = (c, t) => { const all = g.fresh.includes(P.LASTROOM); drawTale(c, 6, { en: all ? 'Thirty doors! Next time, look for the golden top: the rooms there never end.' : `Three doors are enough for one visit. Room ${g.progress.room} is waiting for you!`, vi: all ? 'Ba mươi cánh cửa đã mở! Lần sau con lên đỉnh vàng, ở đó phòng mới nhiều vô tận.' : 'Hôm nay ba cánh cửa là đủ. Lần sau con chơi tiếp từ phòng này nhé.' }, t, 'Goodbye!'); g.results.slice(-4).forEach((r, i, a) => { const x = 280 + (i - (a.length - 1) / 2) * 132, y = 58; K.card(c, x - 62, y - 32, 124, 66, { tone: 'sun', r: 11 }); label(c, r.name, x, y - 13, 14, '#5a2c10', { max: 110 }); for (let k = 0; k < 3; k++) star(c, x + (k - 1) * 23, y + 13, 10, k < r.stars ? '#ffb81e' : '#ead6ac', INK, 1.8); }); label(c, `⭐ ${starSum()}${g.progress.more ? '' : ` / ${P.LASTROOM * 3}`}`, 24, 521, 19, '#fff3d0', { align: 'left' }); };
  g.draw = (c, w, h, t) => {
    if (g.ph === 'map') drawMap(c, t); else if (g.ph === 'tale') drawTale(c, g.sceneF, TALES[g.sceneF], t, g.sceneF === 5 ? 'Yes, please!' : 'Go on'); else if (g.ph === 'end') drawEnd(c, t);
    else { drawRoom(c, t); c.fillStyle = '#2c180e'; c.fillRect(356, 0, 204, 560); const n = g.note, base = `${g.room.id}|${noEnglishVoice()}|`; if (!words) layWords(c); paperKept(c, `${base}${litLine()}|${n && n.kind}|${g.st.steps}|${g.hints}|${g.st.slips}`, 356, 0); buttonsKept(c, `${!g.hist.length}|${struggling() && !g.hints}`, 0, 500); noteKept(c, base + (n ? [n.kind, n.en, n.vi, n.btn, n.n].join('|') : ''), 0, 408); if (g.ph === 'win') drawWin(c, t); } fx.draw(c);
  };
  g.peek = () => ({ L, words, danger, vis, movesTo, enter, BTN, NOTE, TALES }); return g;
}
/** Every English line that only the board says (for the word check of the tests). */
export const BOARD_LINES = [...TALES.filter(Boolean).map((q) => q.en), ...GAGS, "The door can't be opened from here any more.", 'Do you want a small hint? It costs one star.', 'This is a hard room. Press H for a small hint.', 'This door is asleep.', 'Open room 2 first.', 'Not yet', 'The next door', 'Get more stars!', 'Open the door', 'Play again', 'The door is open!', 'The last door is open!', 'Nobody can do it in fewer steps!', 'Great! The shortest way takes 20 steps.', 'Try it again without a hint for more stars.', 'Read slowly: three wrong tries cost a star.', 'The shortest way takes 20 steps. Can you find it?', 'Thirty doors! Next time, look for the golden top: the rooms there never end.', 'Three doors are enough for one visit. Room 4 is waiting for you!', 'Rooms without end', 'The pyramid builds new rooms here, for ever.', 'Yes, please!', 'Go on', 'Goodbye!', 'Undo', 'Wait', 'Again', 'Hint', 'Map', 'This is a lamp.', 'This is a statue.', 'This is a jar.', 'This is a chair.', 'This is a drum.', 'Doors open', 'You are in this room.', 'Go back in', 'This is the mummy with the blue scarf.', 'red scarf', 'green scarf', 'yellow scarf', 'wait 2', 'up to 38'];
