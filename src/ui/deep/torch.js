// (24/12, turn 154) Torchlight Tag with levels. Level 1 is the game of ui/torch.js with an easy first try and a row at the bottom; level 2 is a map in the dark (follow
// the way in the sentence); level 3 is a camp with a fox among the friends; level 4 a walk in the dark by Robin's plan; level 5 the child's own clue. The rules and the English are in core/deep/torch.js, the drawing in
// torch_art.js and torch_art2.js. A new level is one more row in LEVELS, one picture in IDEAS and one entry in BOARDS.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { sfx } from '../../audio.js';
import { readTime } from '../speech.js';
import { torchGame, drawFriend } from '../torch.js';
import { say, again, inBox, HEAR_HIT, prizeNote } from '../landgames.js';
import { levelEnd, levelMask, hearAt, flowTiles, drawTiles, stepTile } from '../levels.js';
import { ROWS, TASKS, NEED, FIRE, LINE, OPEN, makeNight, trialWay, robinWay, whyNot, tag, SECOND, wrongSide, FOXY, PEEP, makeCamps, trialCamp, whyFalse, HOLES, BELL, BELL_AT, makeSneak, trialSneak, safeWays, flyFor, changeAt, whyLit, holeName, SECOND4, FACTS, makeClues, trialClue, parse, sayClue, tileText, hits, swapped, notEnglish, whyClue, STAND, TILE5, is } from '../../core/deep/torch.js';
import * as A from './torch_art.js';
import * as B from './torch_art2.js';

const { AT } = A, TITLE = '🔦 Torchlight Tag', GO = ['Space', 'Enter', 'NumpadEnter'], ARROW = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const IDEAS = [A.idea1, A.idea2, B.idea3, B.idea4, B.idea5], CALM = 0.5;

// ================================================================ what all boards have: the stars, the end, the message that waits for a press
function frame(g, lv) {
  Object.assign(g, { title: TITLE, music: 'forest', learn: 'reading', tap: true, big: true, aspect: 1, look: A.HOST, hostName: 'Robin', ideaPic: IDEAS[lv.level - 1], fx: new K.Fx() }); const row = lv.rows[lv.level - 1];
  /** The end: stars at once, so that the card can show them. */
  g.finish = (line) => { g.over = true; g.endT = 0; g.result = { id: 'torch', score: g.right, right: g.right, asked: TASKS, goal: g.right >= NEED, clean: g.right >= TASKS, skill: g.right >= NEED && g.skill(), pts: g.pts, seen: [...new Set(g.seenIds || [])], miss: [...new Set(g.missIds || [])], undone: (g.missIds || []).length, text: `Torchlight Tag: ${g.right} / ${TASKS}!` }; g.endLine = line; say(g, line); sfx(g.result.goal ? 'fanfare' : 'correct'); };
  g.done = () => (g.over && g.endT > 4 ? g.result : null);
  g.endCard = (c, t) => { const r = g.result; if (r.goal && g.endT < 1.4 && !g.paper) { g.paper = true; g.fx.confetti(60, 380, 22); g.fx.confetti(500, 380, 22); } levelEnd(c, row, { title: r.goal ? 'Well done!' : 'Good try!', line: g.endLine, mask: levelMask({ ...r, helper: lv.helper || g.askedWhy }), pts: r.pts, k: g.endT / 0.35, t }); };
  g.hear = () => again(g); return g;
}
/** A message that waits: nothing happens for min seconds, then a press closes it; it also closes by itself after a slow reading. */
const wait = (g, line, min = 1.1, max = 0) => { g.wait = { min, left: max || Math.max(5, readTime(line) + 3, 3 + line.split(' ').length * 0.6) }; };
const waited = (g, dt) => { if (!g.wait) return true; g.wait.min -= dt; g.wait.left -= dt; if (g.wait.left > 0) return false; g.wait = null; g.calm = CALM; return true; };
const press = (g) => { if (g.wait && g.wait.min <= 0) { g.wait.left = 0; return true; } return false; };

// ================================================================ level 1: who is it?
function who(rnd, lv) {
  const g = torchGame(rnd, lv.grade, lv.guest, { first: lv.first, slow: lv.helper ? 1.4 : 1, end: () => {}, ear: hearAt }), own = { ...g }, row = lv.rows[0]; const old = { info: g.info, update: g.update, draw: g.draw, hear: g.hear };
  frame(g, lv); g.hear = old.hear; g.help = own.help; g.directTouch = true; g.skill = () => g.chased <= 3; g.pts = 0;
  g.update = (dt, held) => { old.update(dt, held); g.fx.update(dt); if (g.over && !g.result) { const at = g.endT, stay = g.endStay; g.pts = g.right * 10 + Math.round(g.left / 5); g.seenIds = g.used.slice(0, 8); const line = g.line; g.finish(g.right >= NEED ? 'You can see in the dark!' : `Find ${NEED} friends. You can do it!`); g.endT = at; g.endStay = Math.max(4, stay); if (g.again) say(g, line); } };
  g.done = () => (g.over && g.result && g.endT > g.endStay ? g.result : null);
  // "Chưa hiểu" (ui/arcade.js): the clue; the end that the leaves hide only after the answer
  g.whyLine = () => (g.q && g.phase === 'seek' ? g.q.head || g.q.text : g.q && g.phase === 'shown' ? [g.line, g.q.text] : '');
  g.info = () => (g.trial ? 'Thử nào!' : `${Math.min(g.n + 1, TASKS)}/${TASKS} · ✔ ${g.right}${g.q ? ` · 🔋 ${Math.round(g.battery * 100)}%` : ''}`);
  g.draw = (c, w, h, t) => {
    old.draw(c, 560, 500, t); if (g.trial && g.phase === 'seek' && g.pt > 30) { const f = g.friends.find((q) => q.f.id === g.q.target); if (f && f.mode === 'home') K.arrow(c, f.x, Math.max(150, f.y - 118) + Math.sin(t * 5) * 4, 15, 'down', '#ffd23a'); }      // nobody gets stuck in the first try
    c.fillStyle = '#1b2348'; c.fillRect(0, 500, 560, 60); const b = AT.strip; K.card(c, b.x, b.y, b.w, b.h, { r: 12, lift: 2 }); K.stampPortrait(c, A.HOST, b.x + 28, b.y + 26, 21, { mood: g.shown && !g.shown.ok ? 'sorry' : 'happy', t });
    if (g.trial) K.para(c, 'Try it once: find one friend. This one is only for fun!', b.x + 58, b.y + 2, 470, 48, { max: 18, align: 'left' });
    else { K.label(c, `Tìm được ${g.right}/8`, b.x + 58, b.y + 17, 15, K.TEXT, { align: 'left' }); K.label(c, 'Đuổi nhầm', b.x + 58, b.y + 37, 15, K.SOFT, { align: 'left' }); for (let i = 0; i < 3; i++) { const on = i < g.chased; K.oval(c, b.x + 148 + i * 22, b.y + 37, 8, 8, on ? '#f2a08a' : '#fff', '#8a5a24', 2); if (on) K.cross(c, b.x + 148 + i * 22, b.y + 37, 7, false); } if (g.chased > 3) K.label(c, `${g.chased} lần`, b.x + 222, b.y + 37, 15, '#b0401e', { align: 'left' });
      for (let i = 0; i < TASKS; i++) { const x = b.x + 290 + i * 31, got = i < g.right; if (got) A.glow(c, x, b.y + 26, 18, 0.7); K.star(c, x, b.y + 26, 12, got ? K.C.yellow : '#efe6cf', got ? K.INK : '#c4b490', 2); } }
    g.fx.draw(c); if (g.over && g.result) g.endCard(c, t);
  }; return g;
}

// ================================================================ level 2: where did they go?
const PACE = 210;
function way(rnd, lv) {
  const g = frame({ help: 'Rê chuột (hoặc phím mũi tên) đưa đèn tới một chỗ, bấm (Enter) để nhìn. Nhìn lại mới đúng chỉ tính 2 bạn, nhầm trái phải thì không tính. Trái, phải của bạn giống của con. Phím R: nghe lại. ' + prizeNote('torch', lv.guest) }, lv);
  const nt = makeNight(lv.grade, lv.st, rnd), easy = lv.first ? trialWay(lv.grade, rnd, nt.tasks.map((w) => w.who.name)) : null, boards = nt.maps.map((m) => A.forest(m)), trialBoard = easy && A.forest(easy.map);
  Object.assign(g, { n: 0, right: 0, wrong: 0, pts: 0, trial: !!easy, over: false, endT: 0, calm: 0, stage: 'start', st: 0, lamp: [...FIRE], sel: -1, aimed: false, seenIds: nt.tasks.map((w) => w.frame), missIds: [], tasks: nt.tasks, maps: nt.maps, home: [], flies: 0, light: 0, second: 0, tip: 'Read the way. Then look for your friend!', t: 0 });
  g.skill = () => g.wrong <= 1; let ptr = null, board = null;
  const enter = (stage) => { g.stage = stage; g.st = 0; }, spots = () => g.map.spots, goal = () => (g.task.moved ? g.task.move.end : g.task.end), text = () => (g.task.moved ? g.task.move.text : g.task.text);
  const begin = () => {
    if (g.trial) { g.task = easy.task; g.map = easy.map; board = trialBoard; } else if (g.n < TASKS) { g.task = g.tasks[g.n]; g.map = g.maps[g.task.map]; board = boards[g.task.map]; } else { g.task = robinWay(lv.grade, g.maps[1], rnd); }
    Object.assign(g, { sel: -1, pin: -1, rest: 0, aimed: false, looks: 0, side: false, marks: [], bad: [], guest: null, found: null, hat: null }); g.task.moved = false; ptr = null; g.lamp = [...FIRE]; g.tip = g.trial ? 'Try it once! Follow the steps with your light.' : g.task.robin ? 'This one is only for points. Can you find me?' : g.n === 0 ? 'Now you do it. You can look two times.' : 'Read, then move your light.'; enter('look'); say(g, g.task.text);
  };
  const next = () => { if (g.trial) { g.trial = false; } else if (g.task.robin) { g.finish(ending()); return; } else g.n += 1; if (g.n === 4 && g.map !== g.maps[1]) { g.map = g.maps[1]; board = boards[1]; g.task = null; g.home = []; g.tip = 'Now we go deeper into the forest. New ways, new places!'; say(g, g.tip); wait(g, g.tip, 1); enter('turn'); return; } begin(); };
  const ending = () => (g.right >= TASKS ? 'You found everybody in the dark!' : g.right >= NEED ? 'You can follow any way at night!' : `Find ${NEED} friends. You can do it!`);
  const look = () => {
    if (g.stage !== 'look' || g.sel < 0 || g.calm > 0 || g.bad.includes(g.sel)) return; const s = spots()[g.sel];
    if (s.n === goal()) {
      if (g.task.move && !g.task.moved) { g.hat = s; g.task.moved = true; g.task.who = { ...g.task.who, head: null }; g.marks = []; g.bad = []; g.tip = `${g.task.who.sex === 'girl' ? 'Her' : 'His'} hat! But where is ${g.task.who.name} now?`; say(g, g.task.move.text); sfx('swish'); g.fx.puff(s.x, s.y, 8, '#e8dcc0'); g.calm = CALM; g.st = 0; g.sel = g.pin = -1; ptr = null; g.fresh = 0; return; }
      found(s, true); return;
    }
    if (g.task.moved && s.n === g.task.end) { g.bad.push(s.n); g.marks = g.task.move.marks.slice(0, 1); g.tip = 'Only the hat is here. Read the new words!'; g.calm = CALM; sfx('tick'); return; }      // the place where he was: no look is lost
    g.looks += 1; g.side = g.side || wrongSide(g.map, g.task, s); g.bad.push(s.n); const why = whyNot(g.map, g.task, s); g.marks = why.marks; if (!g.trial && !g.task.robin) g.wrong += 1; g.guest = { x: s.x, y: s.y, name: A.GUESTS[(s.n + g.n) % A.GUESTS.length], t: 0 }; g.tip = why.line; sfx('wrong'); g.calm = CALM; if (g.looks >= 2 && !g.trial) { found(spots()[goal()], false, why.line); return; } say(g, why.line.replace('Nobody is here. ', ''));
  };
  const found = (s, ok, why = '') => {
    g.found = { s, ok, k: 0 }; g.sel = s.n; g.path = g.task.moved ? g.task.move.path : g.task.path; g.marks = g.task.moved ? g.task.move.marks : g.task.marks; g.runT = 0; g.caught = 0; const task = g.task, id = task.frame; ptr = null;
    if (ok) { const only = g.looks && !g.trial && !task.robin ? (g.side ? 'Be careful with left and right! This one is only for points.' : g.second >= SECOND ? 'No second looks left. This one is only for points.' : '') : ''; if (!g.trial && !task.robin) { if (!only) g.right += 1; g.pts += g.looks ? 6 : 10; if (g.looks && !only) { g.second += 1; } } if (task.robin) g.pts += 10; const l = task.robin ? 'You found me! You read very well.' : `You found me! I'm ${task.who.name}.`; g.tip = task.robin ? l : only || 'Yes! Keep your light on your friend.'; say(g, l); g.cry = 'You found me!'; sfx('correct'); g.fx.sparkle(s.x, s.y - 10, 12, 44); }
    else { if (!task.robin) g.missIds.push(id); g.tip = why; g.cry = 'I was here!'; say(g, text()); } enter('show'); wait(g, text(), ok ? 1.2 : 2.4, ok ? 3.4 : 0);
  };
  g.update = (dt) => {
    g.t += dt; g.fx.update(dt); if (g.calm > 0) g.calm -= dt; g.st += dt; g.fresh = (g.fresh ?? 9) + dt; if (g.guest) { g.guest.t += dt; if (g.guest.t > 1.8) g.guest = null; } if (g.over) { g.endT += dt; return; }
    if (g.stage === 'start') { begin(); return; } if (g.stage === 'turn') { if (waited(g, dt)) begin(); return; }
    const to = ptr || (g.sel >= 0 ? [spots()[g.sel].x, spots()[g.sel].y] : g.lamp), k = 1 - Math.exp(-16 * dt); g.lamp[0] += (to[0] - g.lamp[0]) * k; g.lamp[1] += (to[1] - g.lamp[1]) * k;
    if (g.sel === g.held) g.rest += dt; else { g.held = g.sel; g.rest = 0; } if (g.stage === 'look' && g.sel >= 0 && g.rest > 0.25) g.pin = g.sel;
    if (g.stage === 'show') { if (waited(g, dt)) { g.back = [...pathHome()].reverse(); enter('run'); sfx('swish'); } return; }
    if (g.stage === 'run') { const len = A.along(g.back, 0)[3], time = Math.max(1.6, Math.min(3.6, len / PACE)); g.runT += dt / time; const [x, y] = A.along(g.back, g.runT); if (ptr || g.follow) { if (Math.hypot(g.lamp[0] - x, g.lamp[1] - y + 22) < 60 || g.follow) { g.caught += dt / time; } } if (g.follow) { g.lamp[0] = x; g.lamp[1] = y - 20; } if (g.runT >= 1) { if (g.found.ok && !g.trial && g.caught > 0.55) { g.pts += 2; g.flies += 1; g.fx.word('+2', FIRE[0], FIRE[1] - 60, '#ffe27a', 20); } if (!g.task.robin) g.home.push({ ...g.task.who, act: 'idle' }); sfx('tick'); g.calm = CALM; g.follow = false; next(); } }
  };
  /** The way back to the fire goes the same way as the sentence. */
  const pathHome = () => { const w = g.task; if (!w.moved) return w.path; const e = spots()[w.move.end]; if (e.z === 0) return [[...FIRE], [e.x, LINE[0] + 14], [e.x, e.y]]; const x = OPEN[w.s], p = [[...FIRE], [x, 418], [x, 362]]; if (e.z === 2) p.push([OPEN[w.h], 362], [OPEN[w.h], LINE[2] + 20]); p.push([e.x, e.z === 1 ? 362 : LINE[2] + 20], [e.x, e.y]); return p; };
  const nearest = (x, y, max = 46) => { let b = -1, d = max; for (const s of spots()) { const q = Math.hypot(s.x - x, s.y - y); if (q < d) { d = q; b = s.n; } } return b; };
  const point = (x, y) => { if (g.stage === 'look' && y >= 500) { if (g.pin >= 0) g.sel = g.pin; ptr = null; return; } if (g.stage === 'look' && y > 126 && y < 500) { ptr = [x, y]; const s = nearest(x, y); if (s !== g.sel) { g.sel = s; if (s >= 0) g.aimed = false; } } else if (g.stage === 'run') { ptr = [x, y + 0]; } };
  let finger = false, fresh = -1; g.drag = (x, y) => { point(x, y); }; g.down = (x, y) => { const was = g.sel; fresh = -1; if (g.stage === 'look' && y > 126 && y < 500) { finger = !ptr || Math.hypot(ptr[0] - x, ptr[1] - y) > 10; point(x, y); if (finger && g.sel !== was) fresh = g.sel; } else point(x, y); };
  g.click = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.over) { if (g.endT > 1.2) g.endT = 99; return; } if (press(g)) return; if (g.stage === 'run') return; if (g.stage !== 'look') return;
    if (g.sel >= 0 && inBox(x, y, AT.big)) { look(); return; } if (y < 126 || y > 500) return; const s = nearest(x, y); if (s < 0) { g.sel = -1; return; } if (s !== g.sel) { g.sel = s; ptr = [x, y]; fresh = -1; return; } if (fresh === s) { fresh = -1; g.tip = g.n < 2 ? 'Press again to look there.' : g.tip; return; } look();      // the first press of a finger moves the light, the second one looks
  };
  g.key = (code) => {
    if (code === 'KeyR') { again(g); return; } if (g.over) { if (GO.includes(code) && g.endT > 1.2) g.endT = 99; return; } if (g.wait) { if (GO.includes(code)) press(g); return; } const d = ARROW[code]; if (g.stage === 'run') { if (d) g.follow = true; return; } if (g.stage !== 'look') return; if (GO.includes(code)) { look(); return; } if (!d) return; ptr = null;
    const o = g.sel >= 0 ? spots()[g.sel] : { x: g.lamp[0], y: g.lamp[1], n: -1 }; let best = -1, low = 1e9; for (const s of spots()) { if (s.n === o.n) continue; const x = s.x - o.x, y = s.y - o.y, along = d[0] ? x * d[0] : y * d[1], off = Math.abs(d[0] ? y : x); if (along < 12 || (d[0] && off > 40)) continue; const cost = along + off * 1.6; if (cost < low) { low = cost; best = s.n; } } if (best >= 0) { g.sel = best; sfx('tick'); }
  };
  g.info = () => (g.trial ? 'Thử nào!' : `${Math.min(g.n + 1, TASKS)}/${TASKS} · ✔ ${g.right} · ${g.pts}đ`);
  // "Chưa hiểu" (ui/arcade.js): the way, then what Robin says
  g.whyLine = () => (!g.task || g.stage === 'start' ? '' : g.stage === 'turn' ? g.tip : [text(), g.tip]);
  const topRow = (s) => s.z === 2 && s.rel !== 'front';      // under the card at the top is no room for a head above the thing: he steps out
  const friend = (c, x, y, s, t, o = {}) => (g.task.robin ? A.robin(c, x, y, s, t, o) : K.at(c, x, y, { s }, () => drawFriend(c, g.task.who, t, o)));
  g.draw = (c, w, h, t) => {
    P.want('b_torch'); P.want('b_torch2'); if (!g.map) { g.map = easy ? easy.map : g.maps[0]; board = easy ? trialBoard : boards[0]; } const m = g.map, run = g.stage === 'run', f = g.found, lamps = [], list = []; board.draw(c); if (!g.task) lamps.push([280, 300, 420, 0.6]);
    m.things.forEach((q, i) => list.push([q.y, () => A.thing(c, q.kind, q.x, q.y, t, i, g.guest && Math.hypot(g.guest.x - q.x, g.guest.y - q.y) < 60 ? Math.max(0, 1 - g.guest.t * 2) : 0)]));
    g.home.slice(-6).forEach((p, i) => { const x = 280 + (i % 2 ? 1 : -1) * (44 + (i >> 1) * 34); list.push([484, () => K.at(c, x, 492, { s: 0.52 }, () => drawFriend(c, p, t + i, { face: i % 2 ? -1 : 1, sit: true, happy: true }))]); }); list.push([FIRE[1], () => A.fire(c, FIRE[0], FIRE[1] + 10, t, 0.95)]);
    if (g.task && g.stage === 'show' && f) { const s = f.s, up = Math.min(1, g.st / 0.3), y = s.rel === 'front' ? s.y + 26 : topRow(s) ? s.y + 42 : s.y + 26 - up * 30; list.push([s.rel === 'front' ? s.y + 40 : topRow(s) ? s.y + 60 : s.y + 20, () => friend(c, s.x, y, topRow(s) ? 0.66 : 0.72, t, { wave: true, happy: true })]); lamps.push([s.x, s.y - 8, 84, 1]); }
    if (g.task && run && !g.over) { const [x, y, face] = A.along(g.back, g.runT); list.push([y + 6, () => friend(c, x, y, 0.62, t, { run: 1, happy: true, face })]); lamps.push([x, y - 20, 34, 0.7]); } if (g.hat && g.task && g.stage === 'look') list.push([999, () => B.hat(c, g.hat.x, g.hat.y + 8 + Math.sin(t * 3) * 1.5)]);
    list.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); lamps.push([FIRE[0], FIRE[1] - 10, 104 + Math.sin(t * 7) * 3, 0.9]); if (g.hat && g.stage === 'look') lamps.push([g.hat.x, g.hat.y, 46, 0.75]); if (!g.over && g.task) lamps.push([g.lamp[0], g.lamp[1], 62, 1]); m.open[1].forEach((id, i) => lamps.push([OPEN[i], 226, 44, id === 'lamps' ? 0.75 : 0.5])); m.open[0].forEach((id, i) => lamps.push([OPEN[i], 384, 42, 0.45])); A.night(c, lamps, g.over ? 0.45 : 0.62);
    if (g.stage === 'look') { const slot = Math.floor(t / 2.6); m.spots.forEach((s, i) => { if (s.n !== g.sel && (i * 7 + slot * 5) % 11 < 3 && s.rel !== 'between') A.eyes(c, s.x, s.y, t, i, i % 2 ? '#ffe88a' : '#b8f08a'); }); }
    if (g.task && g.trial && g.stage === 'look') A.steps(c, g.task.path, Math.min(1, g.st / 3), t); if (g.stage === 'show' && f) A.steps(c, g.path, Math.min(1, g.st / (f.ok ? 1 : 1.8)), t, f.ok ? '#ffe27a' : '#ffc4a0'); if (g.task && !g.task.robin && !g.trial && g.n < 1 && g.stage === 'look' && g.st > 14 && g.sel < 0) K.arrow(c, 280, 420, 14 + Math.sin(t * 5) * 2, 'up', '#ffd23a');
    if (g.guest) A.guest(c, g.guest.name, g.guest.x, g.guest.y, g.guest.t / 1.8, t); if (g.stage === 'look') for (const b of g.bad) if (!(g.hat && g.hat.n === b)) if (!g.guest || g.guest.t > 1) K.cross(c, spots()[b].x, spots()[b].y, 9); if (g.stage === 'look' && g.sel >= 0) A.aim(c, spots()[g.sel], tag(spots()[g.sel]), t, !g.bad.includes(g.sel));
    if (g.stage === 'show' && f) { const far = topRow(f.s) ? (f.s.x < 280 ? 104 : -104) : 0, x = K.clamp(f.s.x + far, 74, 486), y = far ? 150 : Math.max(140, f.s.y - 78); K.bubble(c, x - 66, y - 16, 132, 30, far ? f.s.x + far * 0.45 : f.s.x, far ? 176 : f.s.y - 46, { tone: f.ok ? 'good' : 'sun' }); K.label(c, g.cry, x, y - 0.5, 16); } g.fx.draw(c);
    if (g.stage === 'turn') { K.speech(c, 40, 210, 480, 96, g.tip, { look: A.HOST, name: 'Robin', t, talk: g.st < 2, max: 22 }); K.arrow(c, 494, 284, 9 + Math.sin(t * 5)); }
    if (g.task && !g.over) {
      const he = g.task.who, moved = g.task.moved, head = g.task.robin ? 'Robin says:' : `Where is ${he.name}?`; A.panel(c, head, text(), { marks: g.marks.length ? g.marks : lv.helper ? (moved ? g.task.move.marks : g.task.marks) : [], style: g.marks.length ? 'glow' : 'line', t, tag: moved ? 'NEW' : '', tone: moved && g.fresh < 0.4 ? 'sun' : 'paper', face: (x, y) => (g.task.robin ? A.robin(c, x, y + 50, 0.8, t, {}) : K.at(c, x, y + 50, { s: 0.8 }, () => drawFriend(c, he, t, {}))) });
      if (!g.trial && !g.task.robin) A.seconds(c, 'Second looks', SECOND - g.second);
      const can = g.stage === 'look' && g.sel >= 0 && !g.bad.includes(g.sel); A.robinSays(c, g.tip, t, { w: g.stage === 'look' ? 380 : 544, tone: g.looks && g.stage === 'look' ? 'sun' : 'paper', next: !!(g.wait && g.wait.min <= 0) }); if (g.stage === 'look') K.button(c, AT.big, 'Look here!', { key: g.looks ? 'Enter · last look' : 'Enter', tone: can ? 'orange' : 'stone', state: can ? 'normal' : 'off', px: 19 });
    }
    if (g.over) { A.robin(c, 92, 548, 1.1, t, { wave: true, happy: true }); g.endCard(c, t); }
  }; return g;
}

// ================================================================ level 3: the fox in the camp
function camp(rnd, lv) {
  const g = frame({ help: 'Bấm từng bạn (hoặc phím mũi tên) để nghe, rồi nhìn kỹ: lời cáo có một chỗ sai. Nút dưới (Enter): chỉ ra cáo. Từ lần 4 có thể không có cáo (phím N). Phím R: nghe lại. ' + prizeNote('torch', lv.guest) }, lv);
  const camps = makeCamps(lv.grade, rnd), easy = lv.first ? trialCamp(lv.grade, rnd, camps[0].cast.map((f) => f.name)) : null, b = lv.grade >= 8 ? 'B' : 'A', jokes = [...FOXY[b]].sort(() => rnd() - 0.5), peeps = [...PEEP[b]].sort(() => rnd() - 0.5), floor = B.ground();
  Object.assign(g, { n: 0, right: 0, pts: 0, trial: !!easy, over: false, endT: 0, calm: 0, stage: 'start', st: 0, sel: -1, heard: new Set(), honest: new Set(), parts: 0, slips: 0, camps, hover: null, lamp: [280, 480], seenIds: camps.map((r) => 'fox_' + r.kind), missIds: [], t: 0, tip: '' });
  g.skill = () => g.parts > 0 && g.slips <= 1; const enter = (stage) => { g.stage = stage; g.st = 0; }, me = () => g.cast[g.sel], foxy = () => g.cast.find((f) => f.id === g.round.fox), many = ['', 'One friend has', 'Two friends have', 'Three friends have', 'Four friends have', 'Five friends have', 'Six friends have'];
  const begin = () => { g.round = g.trial ? easy : camps[g.n]; g.cast = g.round.cast; Object.assign(g, { sel: -1, heard: new Set(), honest: new Set(), tries: 0, part: -1, shown: null, joke: '', noNo: false, at: 0 }); g.canNo = !g.trial && g.n >= 3; g.tip = g.trial ? 'Try it once! Who is the fox? Listen to all three.' : g.n === 0 ? 'Now four friends. Only the fox says something wrong.' : g.n === 3 ? 'Be careful! Maybe there is no fox now. Some friends say more, too.' : 'Who is the fox this time? Listen and look!'; enter('camp'); say(g, g.tip); };
  const next = () => { if (g.trial) g.trial = false; else g.n += 1; if (g.n >= TASKS) { g.finish(g.right >= TASKS ? 'No fox can trick you!' : g.right >= NEED ? 'You have very good eyes and ears!' : `Be right ${NEED} times. You can do it!`); return; } begin(); };
  const listen = (i) => { if (g.stage !== 'camp' || i < 0) return; const same = i === g.sel; g.sel = i; g.heard.add(me().id); g.at = g.t; if (same) again(g); else { say(g, me().says.text); sfx('tick'); } };
  const wrong = (line) => { g.tries += 1; g.tip = line; say(g, line); sfx('wrong'); if (g.tries >= 2 && !g.trial) { reveal(false); return; } enter('no'); wait(g, line, 1); };
  const accuse = () => {
    if (g.stage !== 'camp' || g.sel < 0 || g.calm > 0 || g.t - g.at < CALM || g.honest.has(me().id)) return; const f = me();
    if (f.id !== g.round.fox) { g.honest.add(f.id); wrong(`No, ${f.name} is telling the truth. ${g.canNo ? 'Look again!' : 'Somebody else is the fox!'}`); return; }
    if (!g.trial && !g.tries) g.right += 1; if (!g.trial) g.pts += g.tries ? 4 : 10; sfx('correct'); const p = B.spotAt(f); g.fx.puff(p.x, p.y - 40, 12, '#fff2d8', 46); if (f.says.parts.length > 1) { enter('part'); g.part = -1; g.pick = 0; g.tip = `Yes! ${f.name} is the fox. Which words are wrong?`; say(g, 'Yes! Which words are wrong?'); g.calm = CALM; } else reveal(true);
  };
  const nobody = () => {
    if (g.stage !== 'camp' || !g.canNo || g.noNo || g.calm > 0) return; const left = g.cast.length - g.heard.size; if (left) { g.tip = `Wait! ${many[left]} not spoken yet.`.replace('has not', "hasn't").replace('have not', "haven't"); say(g, g.tip); enter('no'); wait(g, g.tip, 0.8); return; }
    if (g.round.fox === null) { if (!g.tries) g.right += 1; g.pts += g.tries ? 4 : 10; sfx('correct'); reveal(true); } else { g.noNo = true; wrong('Look again! One of them is the fox.'); }
  };
  const choose = (i) => { if (g.stage !== 'part' || g.calm > 0) return; g.part = i; g.parts += 1; const ok = i === g.round.lie; if (ok) { g.pts += 5; sfx('correct'); } else { g.slips += 1; sfx('wrong'); } reveal(true, ok ? 'Yes! ' : 'No, that part is true. '); };
  const reveal = (ok, head = '') => { const f = foxy(); g.shown = { ok }; if (!ok) { g.missIds.push('fox_' + g.round.kind); } if (f) { g.sel = g.cast.indexOf(f); g.tip = head + whyFalse(f.says.facts[g.round.lie], g.cast); if (!ok) g.tip = `${f.name} is the fox! ${g.tip}`; } else { g.tip = ok ? 'Right! Everybody is telling the truth. No fox here!' : 'There is no fox here. Everybody is telling the truth!'; g.sel = -1; } enter('show'); say(g, g.tip); wait(g, g.tip, 1.4); };
  const laugh = () => { g.joke = g.trial ? 'You are good! Now I will try harder!' : foxy() ? jokes.pop() || FOXY[b][0] : peeps.pop() || PEEP[b][0]; enter('joke'); if (foxy()) { const p = B.spotAt(foxy()); g.fx.puff(p.x, p.y - 40, 14, '#fff2d8', 50); } say(g, g.joke); wait(g, g.joke, 0.9, Math.max(3.2, readTime(g.joke) + 0.6)); };
  g.update = (dt) => {
    g.t += dt; g.st += dt; g.fx.update(dt); if (g.calm > 0) g.calm -= dt; if (g.over) { g.endT += dt; return; } if (g.stage === 'start') { begin(); return; } const to = g.hover || (g.sel >= 0 ? [B.spotAt(me()).x, B.spotAt(me()).y - 46] : [280, 470]), k = 1 - Math.exp(-16 * dt); g.lamp[0] += (to[0] - g.lamp[0]) * k; g.lamp[1] += (to[1] - g.lamp[1]) * k;
    if (g.stage === 'no') { if (waited(g, dt)) enter('camp'); } else if (g.stage === 'show') { if (waited(g, dt)) laugh(); } else if (g.stage === 'joke') { if (waited(g, dt)) next(); }
  };
  const who = (x, y) => g.cast.findIndex((f) => { const p = B.spotAt(f); return Math.abs(x - p.x) < 62 && y > p.y - 108 * p.s && y < p.y + 38; });
  g.drag = (x, y) => { g.hover = y > 126 && y < 498 ? [x, y] : null; }; g.down = g.drag;
  g.click = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.over) { if (g.endT > 1.2) g.endT = 99; return; } if (g.stage === 'start' || press(g) || g.wait) return; if (g.stage === 'part') { choose2(B.TILES.findIndex((q) => inBox(x, y, q))); return; } if (g.stage !== 'camp') return;
    if (g.canNo && inBox(x, y, AT.left)) { nobody(); return; } if (inBox(x, y, g.canNo ? AT.right : FULL)) { accuse(); return; } const i = who(x, y); if (i >= 0) listen(i);
  };
  const choose2 = (i) => { if (i >= 0) choose(i); }, FULL = { x: 90, y: 504, w: 380, h: 50 };
  g.key = (code) => {
    if (code === 'KeyR') { again(g); return; } if (g.over) { if (GO.includes(code) && g.endT > 1.2) g.endT = 99; return; } if (g.wait) { if (GO.includes(code)) press(g); return; } const d = ARROW[code];
    if (g.stage === 'part') { if (code === 'Digit1' || code === 'Numpad1') choose(0); else if (code === 'Digit2' || code === 'Numpad2') choose(1); else if (d && d[0]) g.pick = d[0] > 0 ? 1 : 0; else if (GO.includes(code)) choose(g.pick); return; }
    if (g.stage !== 'camp') return; if (GO.includes(code)) { accuse(); return; } if (code === 'KeyN') { nobody(); return; } if (!d) return; g.hover = null; if (g.sel < 0) { listen(0); return; }
    if (d[0]) listen((g.sel + d[0] + g.cast.length) % g.cast.length); else { const m = me(), l = g.cast.map((f, i) => [f, i]).filter(([f]) => f.seat.row !== m.seat.row && (d[1] < 0 ? f.seat.row === 1 : f.seat.row === 0)).sort((a, z) => Math.abs(a[0].seat.x - m.seat.x) - Math.abs(z[0].seat.x - m.seat.x)); if (l.length) listen(l[0][1]); }
  };
  g.info = () => (g.trial ? 'Thử nào!' : `${Math.min(g.n + 1, TASKS)}/${TASKS} · ✔ ${g.right} · ${g.pts}đ`);
  // "Chưa hiểu" (ui/arcade.js): what the child by the fire says (only after she has listened), then what Robin or the fox says
  g.whyLine = () => { const f = g.round && me(); return g.stage === 'start' ? '' : g.stage === 'joke' ? g.joke : g.stage === 'part' ? [...f.says.parts.map((p) => p[0][0].toUpperCase() + p[0].slice(1)), g.tip] : [f ? f.says.text : '', f && g.stage === 'camp' ? '' : g.tip]; };
  const marks = () => { const f = me(); if (!f) return []; if (g.stage === 'show' && g.round.lie >= 0) return [low(f.says, g.round.lie)]; return []; }, low = (s, i) => { const p = s.parts[i], q = s.text.toLowerCase().indexOf(p.toLowerCase()); return q >= 0 ? p : s.text; };
  g.draw = (c, w, h, t) => {
    P.want('b_torch'); P.want('b_torch2'); floor.draw(c); const cast = g.cast || [], out = g.stage === 'part' || ((g.stage === 'show' || g.stage === 'joke') && g.round && g.round.fox !== null), gone = g.stage === 'joke' ? g.st : 0, lamps = [];
    B.peep(c, t, !g.over && g.stage === 'joke' && g.round.fox === null ? g.st : 0);
    for (const row of [1, 0]) {
      const l = cast.filter((f) => f.seat.row === row); if (l.length) B.bench(c, l.map((f) => f.seat.x), B.SEAT[row].y + 4, B.SEAT[row].s);
      for (const f of l) { const p = B.spotAt(f); if (out && f.id === g.round.fox) { if (!g.over) K.at(c, p.x + (gone > 1.8 ? (gone - 1.8) * 260 : 0), p.y + 4, { s: p.s * 1.05 }, () => (g.stage === 'joke' ? B.fox(c, t, { wave: gone <= 1.8, run: gone > 1.8, cap: f.head, scarf: f.scarf }) : B.slip(c, f, t))); } else B.camper(c, f, t, { picked: me() === f, wave: g.stage === 'joke' || (g.stage === 'show' && g.round.fox === null) }); }
    }
    A.fire(c, 280, 494, t, 0.9); const lit = g.stage === 'camp' || g.stage === 'no'; for (const f of cast) { const p = B.spotAt(f), on = me() === f; lamps.push([p.x, p.y - 44 * p.s, on ? 84 : 78, on ? 1 : lit ? (g.heard.has(f.id) ? 0.62 : 0) : 0.8]); } if (g.stage !== 'start' && !g.over && lit && g.hover) lamps.push([g.lamp[0], g.lamp[1], 74, 0.95]); lamps.push([280, 480, 120 + Math.sin(t * 7) * 3, 0.8]); if (g.stage === 'joke' && g.round.fox === null) lamps.push([B.BUSH.x, B.BUSH.y - 20, 70, 1]); A.night(c, lamps, g.over ? 0.4 : 0.7);
    if (!g.over) for (const f of cast) if (!(out && f.id === g.round.fox && gone > 1.8)) B.nameTag(c, f, { spoke: g.heard.has(f.id), honest: g.honest.has(f.id) || ((g.stage === 'show' || g.stage === 'joke') && g.round.fox === null), picked: me() === f }); g.fx.draw(c);
    if (g.over) { A.robin(c, 92, 548, 1.1, t, { wave: true, happy: true }); K.at(c, 470, 546, { s: 1.1 }, () => B.fox(c, t, { wave: true, face: -1 })); g.endCard(c, t); return; } if (!g.round) return; const f = me();
    const head = (x, y) => K.at(c, x, y + 50, { s: 0.8 }, () => drawFriend(c, { ...f, act: 'idle' }, t, {}));
    if (g.stage === 'joke') { K.card(c, 8, 6, 544, 118, {}); hearAt(c, 12); K.inside(c, () => c.arc(46, 62, 27, 0, 7), () => { c.fillStyle = '#ffe2b0'; c.fillRect(16, 30, 60, 64); K.at(c, 46, 118, { s: 0.8 }, () => B.fox(c, t, {})); }); K.oval(c, 46, 62, 27, 27, null, '#6a4420', 2.6); K.label(c, 'The fox says:', 84, 24, 15, '#8a4a14', { align: 'left' }); K.para(c, g.joke, 84, 40, 440, 78, { max: 21, min: 16, align: 'left' }); }
    else if (g.stage === 'part') { K.card(c, 8, 6, 544, 118, { tone: 'sun' }); hearAt(c, 12); K.label(c, 'Which words are wrong?', 24, 27, 20, K.TEXT, { align: 'left' }); f.says.parts.forEach((p, i) => K.button(c, B.TILES[i], p[0].toUpperCase() + p.slice(1), { key: String(i + 1), tone: 'cream', px: 17, state: g.pick === i ? 'hover' : 'normal' })); }
    else if (f) A.panel(c, `${f.name} says:`, f.says.text, { t, marks: g.stage === 'show' ? marks() : lv.helper ? keys(f) : [], style: g.stage === 'show' ? 'glow' : 'line', tone: g.stage === 'show' && g.round.fox ? 'bad' : 'paper', face: head }); else A.panel(c, 'Robin says:', g.stage === 'camp' ? g.tip : g.stage === 'show' ? 'No fox tonight. The camp is safe!' : 'Listen and look!', { t, face: (x, y) => A.robin(c, x, y + 50, 0.8, t, {}) });
    if (g.stage === 'camp') { const can = f && !g.honest.has(f.id); if (g.canNo) K.button(c, AT.left, 'No fox here!', { key: 'N', tone: g.noNo ? 'stone' : 'blue', state: g.noNo ? 'off' : 'normal', px: 18 }); K.button(c, g.canNo ? AT.right : FULL, f ? (can ? `${f.name} is the fox!` : `${f.name} is telling the truth`) : 'Choose a friend to listen to', { key: can ? 'Enter' : '', tone: can ? 'orange' : 'stone', state: can ? 'normal' : 'off', px: 20 }); }
    else A.robinSays(c, g.stage === 'joke' ? 'See you soon, Fox!' : g.tip, t, { w: 544, tone: g.stage === 'no' ? 'sun' : 'paper', next: !!(g.wait && g.wait.min <= 0) });
  };
  const keys = (f) => f.says.facts.flatMap((q) => [q.neg ? 'not' : '', { next: 'next to', only: 'only', both: 'both', neither: 'Neither', nobody: 'Nobody', lies: "isn't telling the truth", either: 'Either', row: q.v ? 'back' : 'front' }[q.k] || '', q.v && { glasses: 'glasses', cap: 'cap', hat: 'hat', stripes: 'striped', spots: 'spotted' }[q.v]]).filter((s) => s && f.says.text.includes(s));
  return g;
}

// ================================================================ level 4: ring the bell. She moves one place, then Robin's light comes; the plan says where.
const NOWHERE = -1, L4 = { stay: { x: 12, y: 504, w: 178, h: 50 }, go: { x: 196, y: 504, w: 352, h: 50 } };
function sneak(rnd, lv) {
  const g = frame({ help: 'Mỗi lượt con đi một chặng (bấm chỗ bên cạnh hoặc phím mũi tên, rồi Enter) hay đứng yên (phím cách), sau đó đèn mới soi. Đọc kỹ Robin sẽ soi đâu. Làm lại mới được thì chỉ tính 1 lần. Phím R: nghe lại. ' + prizeNote('torch', lv.guest) }, lv);
  const nt = makeSneak(lv.grade, lv.st, rnd), easy = lv.first ? trialSneak(lv.grade, rnd) : null, floors = nt.woods.map((k) => B.wood(k)), HOP = 0.55;
  Object.assign(g, { n: 0, right: 0, pts: 0, wrong: 0, second: 0, flies: 0, trial: !!easy, over: false, endT: 0, calm: 0, stage: 'start', st: 0, t: 0, sel: NOWHERE, at: 0, from: 0, home: [], rounds: nt.rounds, seenIds: nt.rounds.map((r) => r.frame), missIds: [], tip: '', turn: 0, marks: [], kept: [] });
  g.skill = () => g.flies >= 6; const enter = (stage) => { g.stage = stage; g.st = 0; }, name = () => g.round.who.name;
  g.near = () => [g.at, ...HOLES[g.at].next];
  const start = () => { const r = g.round; Object.assign(g, { at: r.from, was: r.from, turn: 0, sel: NOWHERE, turns: r.turns, lits: r.lits, text: r.text, fly: g.flyDone ? -1 : r.fly, isNew: false, marks: [], show: [], hurt: false }); };
  const begin = () => { g.round = g.trial ? easy : g.rounds[g.n]; Object.assign(g, { tries: 0, flyDone: false, change: null }); start(); g.tip = g.trial ? `Help ${name()} to ring the bell! She moves first. Then my light comes.` : g.n === 0 ? `Now help ${name()}! Is there a firefly on a safe way? Take it, too!` : g.n === 4 ? 'Now we play in another part of the forest. Owl helps me, too!' : ''; g.tip = g.round.who.sex === 'boy' ? g.tip.replace('She moves', 'He moves') : g.tip; if (g.tip) { say(g, g.tip); enter('talk'); wait(g, g.tip, 0.9); } else { enter('move'); say(g, g.text); } };
  const ending = () => (g.right >= TASKS ? 'Nobody can catch you in the dark!' : g.right >= NEED ? 'You read my plans really well!' : `Ring the bell ${NEED} times. You can do it!`);
  const next = () => { if (g.trial) g.trial = false; else g.n += 1; if (g.n >= TASKS) { g.finish(ending()); return; } if (g.n === 4) g.home = []; begin(); };
  const choose = (n) => { if (g.stage !== 'move' || !g.near().includes(n)) return false; if (g.sel !== n) { g.sel = n; sfx('tick'); } return true; };
  const go = (n = g.sel) => { if (g.stage !== 'move' || g.calm > 0 || g.st < 0.3 || n === NOWHERE) return; g.was = g.at; g.at = n; g.sel = NOWHERE; if (n !== g.was) sfx('swish'); enter('hop'); };
  /** Nobody stays by accident: a press that comes less than 0.7 s after the one before is only a hammering finger. */
  const stay = () => { const quick = g.t - (g.spaceAt ?? -9) < 0.7; g.spaceAt = g.t; if (!quick) go(g.at); };
  /** She has arrived: the light comes to all places of this turn. */
  const shine = () => { const T = g.turns[g.turn]; g.lit = g.lits[g.turn]; g.marks = [T.np, ...(T.owl ? [T.owl.np] : [])].map(short); g.hurt = g.lit.includes(g.at); g.pathR = tour(T.lit); g.pathO = T.owl ? tour(T.owl.lit) : null; if (T.owl && T.owl.np === T.np) g.marks = [short(T.np)]; enter('light'); sfx('swish'); };
  /** The words as they stand in the sentence: "I heard a noise on the beach, so I'll look everywhere there". */
  const short = (np) => (g.text.includes(np) ? np : /the whole (\w+)/.test(np) ? `on the ${/the whole (\w+)/.exec(np)[1]}` : np);
  const tour = (l) => { const left = [...l], out = []; let p = [280, 300]; while (left.length) { left.sort((a, b) => Math.hypot(HOLES[a].x - p[0], HOLES[a].y - p[1]) - Math.hypot(HOLES[b].x - p[0], HOLES[b].y - p[1])); const n = left.shift(); out.push(n); p = [HOLES[n].x, HOLES[n].y]; } return out; };
  const lightTime = () => 0.5 + 0.17 * Math.max(g.pathR.length, g.pathO ? g.pathO.length : 0) + 0.75;
  const lost = (why) => { g.kept = []; if (!g.trial) { g.wrong += 1; } g.tries += 1; g.tip = why; sfx('wrong'); say(g, why); enter('caught'); wait(g, why, 1.3); };
  const again4 = () => { if (g.tries >= (g.trial ? 3 : 2)) { if (!g.trial) g.missIds.push(g.round.frame); start(); if (g.round.change) { const c = g.change || g.round.change; g.lits = [...g.lits.slice(0, c.at), ...c.lits]; } const w = safeWays(g.round.from, g.lits); g.path = [g.round.from, ...(w.find((q) => !g.change || q[0] === g.changeFrom) || w[0] || [])]; start(); if (g.change) { g.text = g.change.text; g.isNew = true; } g.tip = 'This way was safe. The numbers are the turns.'; g.show = g.path; enter('show'); wait(g, g.tip + ' ' + g.text, 2.2); return; } start(); g.tip = 'The same plan again. Read it once more!'; enter('move'); say(g, g.text); };
  const ring = () => { g.kept = []; const only = g.tries && !g.trial && g.second >= SECOND4; if (!g.trial) { if (!only) g.right += 1; if (g.tries && !only) g.second += 1; g.pts += g.tries ? 6 : 10; } g.tip = only ? 'No second tries left. This one is only for points.' : g.trial ? 'You rang the bell! That is how it works.' : pickOf(['Ring, ring! You are home!', 'Ring, ring! My light was too slow!', 'Ring, ring! You read my plan very well!']); g.home.push({ ...g.round.who, act: 'idle' }); sfx('correct'); g.fx.sparkle(BELL_AT[0], BELL_AT[1] - 40, 16, 60); say(g, only ? g.tip : 'Ring, ring!'); enter('ring'); wait(g, g.tip, 1, 3); };
  const pickOf = (l) => l[(g.n * 2 + g.right) % l.length];
  const arrive = () => { if (g.fly === g.at) { g.gotFly = true; } if (g.at === BELL && !g.lits[g.turn].includes(BELL)) { ring(); return; } shine(); };
  const after = () => {
    if (g.hurt) { lost(whyLit({ turns: g.turns }, g.turn, g.at, name())); return; } if (g.fly === g.at) { g.flyDone = true; g.fly = -1; if (!g.trial) { g.flies += 1; g.pts += 3; } g.fx.word('+3', HOLES[g.at].x, HOLES[g.at].y - 50, '#ffe27a', 20); sfx('correct'); }
    g.turn += 1; g.marks = []; if (g.turn >= g.turns.length) { lost(`My plan is over, and ${name()} is not home. Too late!`); return; }
    const r = g.round; if (r.change && g.turn === r.change.at) { const m = g.change && g.changeFrom === g.at ? g.change : changeAt(r, g.at, lv.grade, rnd); g.change = m; g.changeFrom = g.at; g.turns = [...g.turns.slice(0, m.at), ...m.turns]; g.lits = [...g.lits.slice(0, m.at), ...m.lits]; g.text = m.text; g.isNew = true; g.fresh = 0; g.kept = []; if (!g.flyDone) g.fly = flyFor(g.at, m.lits, rnd); sfx('wrong'); say(g, g.text); g.calm = CALM; }
    enter('move');
  };
  g.update = (dt) => {
    g.t += dt; g.st += dt; g.fresh = (g.fresh ?? 9) + dt; g.fx.update(dt); if (g.calm > 0) g.calm -= dt; if (g.over) { g.endT += dt; return; } if (g.stage === 'start') { begin(); return; }
    if (g.stage === 'talk') { if (waited(g, dt)) { g.tip = ''; enter('move'); say(g, g.text); } } else if (g.stage === 'hop') { if (g.st >= (g.at === g.was ? 0.2 : HOP)) arrive(); } else if (g.stage === 'light') { if (g.st >= lightTime()) after(); } else if (g.stage === 'move' && g.kept.length && g.calm <= 0 && g.st >= 0.3) { const l = g.kept; g.kept = []; for (const code of l) g.key(code); } else if (g.stage === 'caught') { if (waited(g, dt)) again4(); } else if (g.stage === 'show' || g.stage === 'ring') { if (waited(g, dt)) next(); }
  };
  const holeAt = (x, y) => { let b = NOWHERE, d = 48; for (const h of HOLES) { const q = Math.hypot(h.x - x, h.y - 8 - y); if (q < d) { d = q; b = h.n; } } return b; };
  g.click = (x, y) => {
    if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.over) { if (g.endT > 1.2) g.endT = 99; return; } if (g.wait || g.stage !== 'move') { press(g); g.spaceAt = g.t; return; } if (inBox(x, y, L4.stay)) { stay(); return; } if (inBox(x, y, L4.go)) { go(); return; }
    const n = holeAt(x, y); if (n === NOWHERE) return; if (n === g.sel) go(); else if (!choose(n)) { g.tip = 'That is too far. Move only one place in a turn.'; g.far = g.t; }
  };
  g.key = (code) => {
    if (code === 'KeyR') { again(g); return; } if (g.over) { if (GO.includes(code) && g.endT > 1.2) g.endT = 99; return; } if (g.wait) { if (GO.includes(code)) press(g); if (code === 'Space') g.spaceAt = g.t; return; } if (['hop', 'light'].includes(g.stage)) { if (ARROW[code]) g.kept = [code]; else if (code !== 'Space' && GO.includes(code) && g.kept.length === 1) g.kept.push(code); if (code === 'Space') g.spaceAt = g.t; return; }
    if (g.stage !== 'move') return; if (code === 'Space') { if (g.sel === NOWHERE) stay(); else go(); return; } if (GO.includes(code)) { go(); return; } const d = ARROW[code]; if (!d) return;
    const o = HOLES[g.at]; let best = NOWHERE, low = 0.45; for (const n of o.next) { const h = HOLES[n], x = h.x - o.x, y = h.y - o.y, l = Math.hypot(x, y), k = (x * d[0] + y * d[1]) / l; if (k > low) { low = k; best = n; } } if (best === NOWHERE) return; if (best === g.sel) { g.sel = NOWHERE; sfx('tick'); } else choose(best);      // the same arrow once more: nothing is chosen
  };
  g.info = () => (g.trial ? 'Thử nào!' : `${Math.min(g.n + 1, TASKS)}/${TASKS} · ✔ ${g.right} · ${g.pts}đ`);
  // "Chưa hiểu" (ui/arcade.js): the plan, then what Robin says
  g.whyLine = () => (g.stage === 'start' || !g.round ? '' : [g.text || g.round.text, ['move', 'hop', 'light'].includes(g.stage) ? '' : g.tip]);
  g.draw = (c, w, h, t) => {
    P.want('b_torch'); P.want('b_torch2'); const r = g.round || easy || g.rounds[0], kinds = r.kinds, list = [], lamps = [], light = g.stage === 'light' || (g.stage === 'caught' && g.hurt), lit = light && g.lit ? g.lit : []; (g.trial && easy ? (g.easyFloor ||= B.wood(easy.kinds)) : floors[r.wood]).draw(c);
    const k = g.stage === 'light' ? Math.max(0, g.st - 0.15) / 0.17 : g.stage === 'caught' ? 99 : 0, on = (p, n) => { const i = p ? p.indexOf(n) : -1; return i < 0 ? 0 : K.clamp(k - i); }, hot = (n) => Math.max(on(g.pathR, n), on(g.pathO, n));
    for (const q of HOLES) if (q.n < BELL) list.push([q.y + 14, () => B.post(c, q, kinds[q.n], t, g.at === q.n && g.stage === 'hop' ? 1 : 0)]); list.push([BELL_AT[1] + 26, () => { A.fire(c, 256, BELL_AT[1] + 30, t, 0.62); B.bell(c, 306, BELL_AT[1] + 26, t, g.stage === 'ring' ? 1 : 0.08); }]);
    g.home.slice(-6).forEach((p, i) => { const x = 280 + (i % 2 ? 1 : -1) * (20 + (i >> 1) * 22), y = 470; list.push([y, () => K.at(c, x, y, { s: 0.46 }, () => drawFriend(c, p, t + i, { sit: true, happy: g.stage === 'ring', face: i % 2 ? -1 : 1 }))]); });
    if (g.round && !g.over && g.at !== undefined) {
      const a = HOLES[g.was], b = HOLES[g.at], hop = g.stage === 'hop' && g.was !== g.at ? K.clamp(g.st / HOP) : 1, up = g.stage === 'caught' ? 16 : g.stage === 'ring' ? 0 : 0, X = (n) => (n === BELL ? 280 : HOLES[n].x + (['tree', 'tent'].includes(kinds[n]) ? 17 : 0)), Y = (n) => (n === BELL ? BELL_AT[1] + 34 : HOLES[n].y + 2), x = X(g.was) + (X(g.at) - X(g.was)) * hop, y = Y(g.was) + (Y(g.at) - Y(g.was)) * hop; if (!(g.stage === 'ring') || g.st < 9) list.push([hop < 1 ? y + 30 : y + (g.stage === 'caught' ? 40 : 0), () => K.at(c, x, y + up * 0.9, { s: 0.66 }, () => drawFriend(c, r.who, t, { run: hop < 1 ? 1 : 0, face: b.x >= a.x ? 1 : -1, happy: g.stage === 'ring', wave: g.stage === 'ring' }))]); lamps.push([x, y - 26, 48, 0.62]); g.pos = [x, y];
      if (light) { const p = g.pathR, i = Math.min(p.length - 1, Math.floor(k)), q = HOLES[p[Math.max(0, i)]]; if (g.turns[g.turn].fire) list.push([BELL_AT[1] + 40, () => A.robin(c, 232, BELL_AT[1] + 38, 0.62, t, { sit: true })]); else { const s = q.x > 470 ? -1 : 1; list.push([q.y + 30, () => A.robin(c, q.x + s * 34, q.y + 24, 0.58, t, { run: g.stage === 'light' && k < p.length ? 1 : 0, face: -s })]); } if (g.pathO) { const o = HOLES[g.pathO[Math.max(0, Math.min(g.pathO.length - 1, Math.floor(k)))]]; list.push([900, () => K.animal(c, 'owl', o.x - 26, o.y - 26 + Math.sin(t * 9) * 4, 40, { t, shade: false })]); } }
    }
    list.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); for (const n of lit) { const q = HOLES[n]; lamps.push([q.x, q.y - 8, n === BELL ? 74 : 56, hot(n)]); } lamps.push([280, BELL_AT[1] + 4, 88 + Math.sin(t * 7) * 3, 0.85]); A.night(c, lamps, g.over ? 0.42 : 0.42); if (g.over) { A.robin(c, 92, 548, 1.1, t, { wave: true, happy: true }); g.fx.draw(c); g.endCard(c, t); return; }
    B.signs(c); if (g.fly >= 0 && !light) { const q = HOLES[g.fly]; B.firefly(c, q.x + 20 + Math.sin(t * 2) * 5, q.y - 44 + Math.cos(t * 1.6) * 4, t); } if (!g.trial) { B.firefly(c, 506, 143, t, 0.9); K.box(c, 518, 131, 34, 25, 8, '#fff8e2', K.INK, 2); K.label(c, String(g.flies), 535, 144, 17); }
    if (g.stage !== 'show' && g.stage !== 'ring') B.turnSign(c, Math.min(g.turn + 1, g.turns ? g.turns.length : 1), g.turns ? g.turns.length : 3, t);
    if (g.stage === 'move') { for (const n of HOLES[g.at].next) { const q = HOLES[n], y = q.y - (n === BELL ? 0 : 6); if (n === g.sel) { A.steps(c, [[HOLES[g.at].x, HOLES[g.at].y + 6], [q.x, q.y + 6]], 1, t); K.arc(c, q.x, y, 36 + Math.sin(t * 5) * 1.5, 0, 7, 'rgba(30,20,50,.7)', 6); K.arc(c, q.x, y, 36 + Math.sin(t * 5) * 1.5, 0, 7, '#ffd23a', 3.4); } else K.arc(c, q.x, y, 34, 0, 7, 'rgba(255,248,214,.55)', 2); } if (g.trial && g.st > 8 && g.sel === NOWHERE) { const w = safeWays(g.at, g.lits.slice(g.turn))[0]; if (w) { const q = HOLES[w[0]]; K.arrow(c, q.x, q.y - 66 + Math.sin(t * 5) * 4, 14, 'down', '#ffd23a'); } } }
    if (g.stage === 'show') A.steps(c, g.show.map((n) => [HOLES[n].x, HOLES[n].y + 6]).filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]), Math.min(1, g.st / 1.8), t, '#ffc4a0'); if (g.stage === 'show') B.turnMarks(c, g.show, Math.min(1, g.st / 1.8));
    if (g.stage !== 'start') { const p = g.pos || [0, 0]; if (g.stage !== 'ring') { c.font = '800 15px sans-serif'; const n = name(), wn = c.measureText(n).width + 14, x = K.clamp(p[0], wn / 2 + 4, 556 - wn / 2), y = p[1] + (g.at === BELL ? 18 : 24); K.box(c, x - wn / 2, y - 11, wn, 22, 8, '#ffe08a', K.INK, 2); K.label(c, n, x, y + 0.5, 15); } if (g.stage === 'caught') { const x = K.clamp(p[0], 60, 500), low = HOLES[g.at].r === 1, y = low ? p[1] + 59 : Math.max(152, p[1] - 76); K.bubble(c, x - 48, y - 15, 96, 29, p[0], low ? p[1] + 37 : p[1] - 50, { tone: 'sun' }); K.label(c, g.hurt ? 'I see you!' : 'Too late!', x, y, 16); } }
    g.fx.draw(c); const line = g.text || r.text; A.panel(c, "Robin's plan:", line, { t, marks: g.marks.length ? g.marks : lv.helper ? (g.isNew ? g.change : r).time : [], style: g.marks.length ? 'glow' : 'line', tag: g.isNew ? 'NEW' : '', tone: g.isNew && g.fresh < 0.5 ? 'sun' : 'paper', face: (x, y) => A.robin(c, x, y + 50, 0.8, t, {}) }); if (!g.trial) A.seconds(c, 'Second tries', SECOND4 - g.second, SECOND4);
    if (g.stage === 'move' || g.stage === 'hop' || g.stage === 'light') { const can = g.stage === 'move', far = can && g.far && g.t - g.far < 3 && g.sel === NOWHERE; K.button(c, L4.stay, 'Stay here', { key: g.sel === NOWHERE ? 'Space' : '', tone: can ? 'blue' : 'stone', state: can ? 'normal' : 'off', px: 19 }); K.button(c, L4.go, far ? 'Only one place in a turn!' : g.sel === NOWHERE ? (g.tries && g.turn === 0 && can ? 'The same plan again. Where to?' : 'Choose the next place') : g.sel === BELL ? 'Ring the bell!' : `Go ${holeName(kinds, g.sel)}`, { key: g.sel === NOWHERE ? '' : 'Enter', tone: g.sel === NOWHERE || !can ? 'stone' : 'orange', state: g.sel === NOWHERE || !can ? 'off' : 'normal', px: 19 }); } else A.robinSays(c, g.tip, t, { w: 544, tone: g.stage === 'caught' ? 'sun' : 'paper', next: !!(g.wait && g.wait.min <= 0) });
  }; return g;
}

// ================================================================ level 5: your clue. The child lays the words, Robin takes them word by word.
const L5 = { tip: { x: 8, y: 502, w: 292, h: 52 }, undo: { x: 306, y: 504, w: 96, h: 50 }, go: { x: 408, y: 504, w: 144, h: 50 } };
function clue(rnd, lv) {
  const g = frame({ help: 'Bấm các mảnh chữ (hoặc phím mũi tên rồi phím cách) để ghép gợi ý cho bạn có ngôi sao, xong bấm Go (Enter). Robin chỉ nhớ được 2 điều. Sửa mới đúng thì chỉ tính 1 lần. Phím R: nghe lại. ' + prizeNote('torch', lv.guest) }, lv);
  const rounds = makeClues(lv.grade, rnd), easy = lv.first ? trialClue(rnd, rounds[0].cast.map((f) => f.name)) : null, floor = B.table();
  Object.assign(g, { n: 0, right: 0, pts: 0, wrong: 0, second: 0, trial: !!easy, over: false, endT: 0, calm: 0, stage: 'start', st: 0, t: 0, rounds, tiles: [], pick: 0, seenIds: rounds.map((r, i) => `clue_${i}`), missIds: [], tip: '', mark: [], cast: [] });
  g.skill = () => g.wrong <= 1; const enter = (stage) => { g.stage = stage; g.st = 0; }, by = (id) => g.cast.find((f) => f.id === id), aim = () => g.round.ids.map(by), names = () => aim().map((f) => f.name).join(' and '), used = () => g.tiles.map((t) => g.pile.indexOf(t));
  const words = () => g.pile.map((t) => tileText(t, g.tiles.length ? g.tiles[0].k : 'all')), boxes = () => (g.boxes = flowTiles(g.pile.map((t) => tileText(t, 'all')), TILE5));
  const begin = () => {
    const r = (g.round = g.trial ? easy : rounds[g.n]); Object.assign(g, { cast: r.cast, pile: r.pile, tiles: [], pick: 0, tries: 0, last: '', done5: false, swapT: 9, mark: [], hit: null, robin: null, model: false }); boxes(); enter('build');
    g.tip = g.trial ? `Try it once! What is different about ${names()}?` : r.two ? (g.n === 4 ? 'Two stars! One clue for both of them, please.' : 'Two stars again! What is the same about them?') : r.best < 2 ? 'Can you do it with only ONE yellow tile?' : g.n === 1 ? 'Now you need two yellow tiles.' : `Tell me how to find ${names()}!`; say(g, g.tip);
  };
  const ending = () => (g.right >= TASKS ? 'Your clues are perfect!' : g.right >= NEED ? 'Your clues are easy to follow!' : `Give ${NEED} good clues. You can do it!`);
  const next = () => { if (g.trial) g.trial = false; else g.n += 1; if (g.n >= TASKS) { g.finish(ending()); return; } begin(); };
  const lay = (i) => {
    if (g.stage !== 'build' || i < 0) return; const t = g.pile[i]; g.pick = i; if (g.tiles.includes(t)) { if (g.tiles[g.tiles.length - 1] === t) undo(); else { g.tip = 'Take back the last word first!'; g.nudge = g.t; sfx('tick'); } return; } const was = parse(g.tiles); if (t.t === 'head' && g.tiles.length) { g.tiles[0] = t; g.mark = []; sfx('pickup'); g.tip = 'All right, I have changed it!'; return; }
    if (was.facts >= FACTS && t.t !== 'head') { g.tip = 'Stop! I can only remember two things.'; sfx('tick'); g.nudge = g.t; return; } if (parse([...g.tiles, t]).bad >= 0) { g.tip = notEnglish(g.tiles, t); sfx('tick'); g.nudge = g.t; g.nudged = i; return; }
    g.tiles.push(t); g.mark = []; sfx('pickup'); const p = parse(g.tiles); g.tip = p.open ? 'And now?' : !p.facts ? 'Yes, and what is special?' : p.facts < FACTS ? 'Is that enough? Look at the others, too.' : 'Shall I go? Look at everybody again.';
  };
  const undo = () => { if (g.stage !== 'build' || !g.tiles.length) return; g.tiles.pop(); g.mark = []; sfx('tick'); };
  const laid = () => g.tiles.map((t) => t.id).join('|');
  const go = () => {
    if (g.stage !== 'build' || g.calm > 0 || g.st < 0.3) return; const p = parse(g.tiles); if (!p.facts || p.open) { g.tip = g.tiles.length ? 'Your clue has no end yet. Lay one more tile!' : 'Lay the words of your clue first!'; g.nudge = g.t; sfx('tick'); return; } if (laid() === g.last) { g.tip = 'I have just tried that. Change your clue!'; g.nudge = g.t; sfx('tick'); return; }
    const r = g.round; if (r.swap && !g.done5) { g.done5 = true; g.swapT = 0; g.old = g.cast; g.cast = swapped(g.cast, ...r.swap); g.tip = `Wait! ${by(r.swap[0]).name} and ${by(r.swap[1]).name} have just swapped hats! Is your clue still right?`; sfx('swish'); say(g, g.tip); enter('swap'); wait(g, g.tip, 1.6); return; }
    say(g, sayClue(g.tiles)); g.hit = hits(g.tiles, g.cast).map((f) => f.id); g.good = g.hit.length === r.ids.length && r.ids.every((id) => g.hit.includes(id)); g.whyNow = g.good ? null : whyClue(g.tiles, g.cast, r.ids); const to = g.good ? aim()[0] : g.whyNow.who; g.robin = { x: 280, y: 336, to: to ? B.feetOf(to) : [280, 262], k: 0 }; g.tip = 'Let me look …'.replace(' …', '!'); enter('run'); sfx('swish');
  };
  const judge = () => {
    const r = g.round; if (g.good) {
      const p = parse(g.tiles), only = g.tries && !g.trial && g.second >= SECOND4; if (!g.trial) { if (!only) g.right += 1; if (g.tries && !only) g.second += 1; g.pts += (g.tries ? 6 : 10) + (p.facts < FACTS ? 4 : 0); }
      g.tip = only ? 'Right! But no second tries are left. This one is only for points.' : g.trial ? 'You found the right words! That is how it works.' : p.facts < FACTS ? `Only one fact! What a clever clue! Here ${r.two ? 'they are' : 'you are'}, ${names()}.` : `Yes! Your clue fits only ${names()}.`; sfx('correct'); for (const f of aim()) { const [x, y] = B.feetOf(f); g.fx.sparkle(x, y - 40, 12, 44); } say(g, g.tip); enter('found'); wait(g, g.tip, 1, 4.2); return;
    }
    if (!g.trial) g.wrong += 1; g.tries += 1; g.last = laid(); g.tip = g.whyNow.line; g.mark = g.whyNow.mark ? [g.whyNow.mark] : []; sfx('wrong'); say(g, g.tip); enter('no'); wait(g, g.tip, 1.4);
  };
  const back5 = () => { g.robin = null; g.hit = null; if (g.tries >= (g.trial ? 3 : 2)) { if (!g.trial) g.missIds.push(`clue_${g.n}`); const a = g.round.good[0]; g.tiles = [...a.tiles]; g.mark = []; g.model = true; g.hit = g.round.ids; g.tip = `This clue works. It fits only ${names()}.`; say(g, sayClue(g.tiles)); enter('show'); wait(g, g.tip + ' ' + sayClue(g.tiles), 2); return; } g.tip = 'Change your clue and try again!'; enter('build'); };
  g.update = (dt) => {
    g.t += dt; g.st += dt; g.swapT += dt; g.fx.update(dt); if (g.calm > 0) g.calm -= dt; if (g.over) { g.endT += dt; return; } if (g.stage === 'start') { begin(); return; } if (g.robin && g.robin.k < 1) g.robin.k = Math.min(1, g.robin.k + dt / 1.1);
    if (g.stage === 'swap') { if (waited(g, dt)) { g.tip = 'Change your clue, or press Go again.'; enter('build'); } } else if (g.stage === 'run') { if (g.st > 1.5) judge(); } else if (g.stage === 'no') { if (waited(g, dt)) back5(); } else if (g.stage === 'found' || g.stage === 'show') { if (waited(g, dt)) next(); }
  };
  g.click = (x, y) => { if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.over) { if (g.endT > 1.2) g.endT = 99; return; } if (press(g) || g.wait || g.stage !== 'build') return; if (inBox(x, y, L5.undo)) { undo(); return; } if (inBox(x, y, L5.go)) { go(); return; } lay(g.boxes.findIndex((b) => inBox(x, y, b))); };
  g.key = (code) => {
    if (code === 'KeyR') { again(g); return; } if (g.over) { if (GO.includes(code) && g.endT > 1.2) g.endT = 99; return; } if (g.wait) { if (GO.includes(code)) press(g); return; } if (g.stage !== 'build') return;
    if (code === 'Backspace' || code === 'Delete') undo(); else if (code === 'Space') { if (!(g.calm > 0)) lay(g.pick); } else if (GO.includes(code)) go(); else if (ARROW[code]) { const d = ARROW[code]; g.pick = stepTile(g.boxes, g.pick, d[0] < 0 ? 'ArrowLeft' : d[0] > 0 ? 'ArrowRight' : d[1] < 0 ? 'ArrowUp' : 'ArrowDown'); g.arrows = true; }
  };
  g.info = () => (g.trial ? 'Thử nào!' : `${Math.min(g.n + 1, TASKS)}/${TASKS} · ✔ ${g.right} · ${g.pts}đ`);
  // "Chưa hiểu" (ui/arcade.js): her own clue, then what Robin says
  g.whyLine = () => (g.stage === 'start' ? '' : [g.tiles && g.tiles.length ? sayClue(g.tiles) : '', g.tip]);
  const tone = (t) => (t.t === 'head' ? 'green' : t.t === 'small' ? 'blue' : 'sun'), truth = (t) => aim().every((f) => (t.q ? is(f, t.q) : t.t === 'head' && !(/girl/.test(t.k) && f.sex === 'boy') && !(/boy/.test(t.k) && f.sex === 'girl')));
  g.draw = (c, w, h, t) => {
    P.want('b_torch'); P.want('b_torch2'); floor.draw(c); const cast = g.cast, lamps = [], ids = g.round ? g.round.ids : [], list = g.round ? B.between(c, g.round.things, t) : [], fits = (g.stage === 'run' && g.robin.k >= 1) || g.stage === 'no' || g.stage === 'found' || g.stage === 'show' ? g.hit || [] : [], sw = g.round && g.round.swap && g.swapT < 1.1 ? K.clamp(g.swapT / 1.1) : 1;
    for (const f of cast) { const [x, y] = B.feetOf(f), good = g.stage === 'found' && ids.includes(f.id), flying = sw < 1 && g.round.swap.includes(f.id); list.push([y, () => K.at(c, x, y, { s: B.CLUE_S }, () => drawFriend(c, flying ? { ...f, head: null } : f, t, { happy: good, wave: good }))]); lamps.push([x, y - 38, 64, fits.length || g.stage === 'run' ? (fits.includes(f.id) ? 1 : 0.5) : 0.86]); }
    if (g.robin) { const q = g.robin, k = K.ease ? q.k : q.k, x = q.x + (q.to[0] - 36 - q.x) * k, y = q.y + (q.to[1] + 6 - q.y) * k; list.push([y + 3, () => A.robin(c, x, y, 0.8, t, { run: k < 1 ? 1 : 0, happy: g.good && k >= 1, face: k >= 1 || q.to[0] > q.x ? 1 : -1 })]); lamps.push([x, y - 34, 52, 0.8]); }
    list.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); if (!g.over) { c.save(); c.beginPath(); c.rect(0, 0, 560, 338); c.clip(); A.night(c, lamps, 0.5); c.restore(); } else { A.night(c, [[280, 260, 420, 0.7]], 0.45); A.robin(c, 92, 548, 1.1, t, { wave: true, happy: true }); g.fx.draw(c); g.endCard(c, t); return; }
    for (const f of cast) { const [x, y] = B.feetOf(f); B.plate(c, x, y + 11, f.name, ids.includes(f.id)); if (ids.includes(f.id)) B.wanted(c, x + 38, y - 66, t); if (fits.includes(f.id) && !ids.includes(f.id)) K.cross(c, x + 36, y - 62, 11); else if (fits.includes(f.id)) K.tick(c, x + 38, y - 40, 11); }
    if (sw < 1) { const [a, b] = g.round.swap.map(by), [ax, ay] = B.feetOf(a), [bx, by2] = B.feetOf(b); for (const [p, q, f] of [[[ax, ay], [bx, by2], b], [[bx, by2], [ax, ay], a]]) { const x = p[0] + (q[0] - p[0]) * sw, y = p[1] + (q[1] - p[1]) * sw, high = Math.max(134, y - 80 * B.CLUE_S - Math.sin(sw * Math.PI) * 20); if (f.head === 'hat') K.at(c, x, high, { s: B.CLUE_S }, () => B.hat(c, 0, 0)); else { K.at(c, x, high, { s: B.CLUE_S }, () => { K.shape(c, () => c.arc(0, 2, 16, Math.PI, 0), '#e0402e'); K.box(c, 6, -1, 24, 6, 3, '#a82a1c'); }); } } }
    g.fx.draw(c); if (!g.round) return; const p = parse(g.tiles), W = words(), B5 = g.boxes, off = used(), face = (x, y) => A.robin(c, x, y + 50, 0.8, t, {});
    A.panel(c, g.model ? 'A good clue:' : 'Your clue:', sayClue(g.tiles), { t, h: 98, marks: g.mark, style: 'glow', tone: g.stage === 'no' ? 'bad' : g.stage === 'found' ? 'good' : 'paper', face }); B.facts(c, p.facts, FACTS, t); if (!g.trial) A.seconds(c, 'Second tries', SECOND4 - g.second, SECOND4);
    g.pile.forEach((s, i) => { const on = off.includes(i), b = B5[i], shake = g.nudged === i && g.t - g.nudge < 0.35 ? Math.sin(g.t * 60) * 3 : 0; K.button(c, { ...b, x: b.x + shake }, W[i], { px: TILE5.px, tone: tone(s), state: on ? 'off' : 'normal', r: 10 }); if (lv.helper && !on && truth(s)) K.line(c, [[b.x + 12, b.y + b.h - 9], [b.x + b.w - 12, b.y + b.h - 9]], K.C.good, 3); if (g.arrows && i === g.pick && g.stage === 'build') K.box(c, b.x - 2, b.y - 2, b.w + 4, b.h + 3, 11, null, '#fff', 3.6); });
    if (g.trial && g.stage === 'build' && g.st > 6) { const w = g.round.good.find((q) => g.tiles.every((s, i) => q.tiles[i] === s)), s = w && w.tiles[g.tiles.length]; if (s) { const b = B5[g.pile.indexOf(s)]; K.arrow(c, b.x + b.w / 2, b.y - 12 + Math.sin(t * 5) * 4, 13, 'down', '#ffd23a'); } else if (w) K.arrow(c, L5.go.x + 72, L5.go.y - 14 + Math.sin(t * 5) * 4, 13, 'down', '#ffd23a'); }
    if (g.stage === 'build') { const can = p.facts > 0 && !p.open; A.robinSays(c, g.tip, t, { w: L5.tip.w, tone: g.nudge && g.t - g.nudge < 3 ? 'sun' : 'paper' }); K.button(c, L5.undo, 'Undo', { key: 'Backspace', tone: g.tiles.length ? 'blue' : 'stone', state: g.tiles.length ? 'normal' : 'off', px: 18 }); K.button(c, L5.go, 'Go, Robin!', { key: 'Enter', tone: can ? 'orange' : 'stone', state: can ? 'normal' : 'off', px: 19 }); } else A.robinSays(c, g.tip, t, { w: 544, tone: g.stage === 'no' || g.stage === 'swap' ? 'sun' : 'paper', next: !!(g.wait && g.wait.min <= 0) });
  }; return g;
}

// ================================================================ the way in
const BOARDS = { 1: who, 2: way, 3: camp, 4: sneak, 5: clue };
export const deepGame = (rnd, lv) => (BOARDS[lv.level] || way)(rnd, { rows: ROWS, st: null, helper: false, first: false, guest: false, ...lv });
export const MAP = { title: TITLE, look: A.HOST, music: 'forest', scene: B.mapScene };
