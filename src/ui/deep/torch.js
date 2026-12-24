// (24/12, turn 154) Torchlight Tag with levels. Level 1 is the game of ui/torch.js with an easy first try and a row at the bottom; level 2 is a map in the dark (follow
// the way in the sentence); level 3 is a camp with a fox among the friends (torch3 below). The rules and the English are in core/deep/torch.js, the drawing in
// torch_art.js and torch_art2.js. A new level is one more row in LEVELS, one picture in IDEAS and one entry in BOARDS.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { sfx } from '../../audio.js';
import { readTime } from '../speech.js';
import { torchGame, drawFriend } from '../torch.js';
import { say, again, inBox, HEAR_HIT, prizeNote } from '../landgames.js';
import { levelEnd, levelMask, hearAt } from '../levels.js';
import { ROWS, TASKS, NEED, FIRE, LINE, OPEN, makeNight, trialWay, robinWay, whyNot, tag, FOXY, PEEP, makeCamps, trialCamp, whyFalse } from '../../core/deep/torch.js';
import * as A from './torch_art.js';
import * as B from './torch_art2.js';

const { AT } = A, TITLE = '🔦 Torchlight Tag', GO = ['Space', 'Enter', 'NumpadEnter'], ARROW = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const IDEAS = [A.idea1, A.idea2, B.idea3], CALM = 0.5;

// ================================================================ what all boards have: the stars, the end, the message that waits for a press
function frame(g, lv) {
  Object.assign(g, { title: TITLE, music: 'forest', learn: 'reading', tap: true, big: true, aspect: 1, look: A.HOST, hostName: 'Robin', ideaPic: IDEAS[lv.level - 1], fx: new K.Fx() }); const row = lv.rows[lv.level - 1];
  /** The end: stars at once, so that the card can show them. */
  g.finish = (line) => { g.over = true; g.endT = 0; g.result = { id: 'torch', score: g.right, right: g.right, asked: TASKS, goal: g.right >= NEED, clean: g.right >= TASKS, skill: g.right >= NEED && g.skill(), pts: g.pts, seen: [...new Set(g.seenIds || [])], miss: [...new Set(g.missIds || [])], text: `Torchlight Tag: ${g.right} / ${TASKS}!` }; g.endLine = line; say(g, line); sfx(g.result.goal ? 'fanfare' : 'correct'); };
  g.done = () => (g.over && g.endT > 4 ? g.result : null);
  g.endCard = (c, t) => { const r = g.result; if (r.goal && g.endT < 1.4 && !g.paper) { g.paper = true; g.fx.confetti(60, 380, 22); g.fx.confetti(500, 380, 22); } levelEnd(c, row, { title: r.goal ? 'Well done!' : 'Good try!', line: g.endLine, mask: levelMask({ ...r, helper: lv.helper }), pts: r.pts, k: g.endT / 0.35, t }); };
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
  const g = frame({ help: 'Rê chuột (hoặc phím mũi tên) đưa đèn tới một chỗ, bấm (hoặc Enter) để nhìn. Mỗi bạn được nhìn hai lần. Bạn chạy lên phía trên nên trái, phải của bạn giống của con. Phím R: nghe lại. ' + prizeNote('torch', lv.guest) }, lv);
  const nt = makeNight(lv.grade, lv.st, rnd), easy = lv.first ? trialWay(lv.grade, rnd, nt.tasks.map((w) => w.who.name)) : null, boards = nt.maps.map((m) => A.forest(m)), trialBoard = easy && A.forest(easy.map);
  Object.assign(g, { n: 0, right: 0, wrong: 0, pts: 0, trial: !!easy, over: false, endT: 0, calm: 0, stage: 'start', st: 0, lamp: [...FIRE], sel: -1, aimed: false, seenIds: nt.tasks.map((w) => w.frame), missIds: [], tasks: nt.tasks, maps: nt.maps, home: [], flies: 0, light: 0, tip: 'Read the way. Then look for your friend!', t: 0 });
  g.skill = () => g.wrong <= 1; let ptr = null, board = null;
  const enter = (stage) => { g.stage = stage; g.st = 0; }, spots = () => g.map.spots, goal = () => (g.task.moved ? g.task.move.end : g.task.end), text = () => (g.task.moved ? g.task.move.text : g.task.text);
  const begin = () => {
    if (g.trial) { g.task = easy.task; g.map = easy.map; board = trialBoard; } else if (g.n < TASKS) { g.task = g.tasks[g.n]; g.map = g.maps[g.task.map]; board = boards[g.task.map]; } else { g.task = robinWay(lv.grade, g.maps[1], rnd); }
    Object.assign(g, { sel: -1, pin: -1, rest: 0, aimed: false, looks: 0, marks: [], bad: [], guest: null, found: null, hat: null }); g.task.moved = false; ptr = null; g.lamp = [...FIRE]; g.tip = g.trial ? 'Try it once! Follow the steps with your light.' : g.task.robin ? 'This one is only for points. Can you find me?' : g.n === 0 ? 'Now you do it. You can look two times.' : 'Read, then move your light.'; enter('look'); say(g, g.task.text);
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
    g.looks += 1; g.bad.push(s.n); const why = whyNot(g.map, g.task, s); g.marks = why.marks; if (!g.trial && !g.task.robin) g.wrong += 1; g.guest = { x: s.x, y: s.y, name: A.GUESTS[(s.n + g.n) % A.GUESTS.length], t: 0 }; g.tip = why.line; sfx('wrong'); g.calm = CALM; if (g.looks >= 2 && !g.trial) { found(spots()[goal()], false, why.line); return; } say(g, why.line.replace('Nobody is here. ', ''));
  };
  const found = (s, ok, why = '') => {
    g.found = { s, ok, k: 0 }; g.sel = s.n; g.path = g.task.moved ? g.task.move.path : g.task.path; g.marks = g.task.moved ? g.task.move.marks : g.task.marks; g.runT = 0; g.caught = 0; const task = g.task, id = task.frame; ptr = null;
    if (ok) { if (!g.trial && !task.robin) { g.right += 1; g.pts += g.looks ? 6 : 10; } if (task.robin) g.pts += 10; const l = task.robin ? 'You found me! You read very well.' : `You found me! I'm ${task.who.name}.`; g.tip = task.robin ? l : 'Yes! Keep your light on your friend.'; say(g, l); g.cry = 'You found me!'; sfx('correct'); g.fx.sparkle(s.x, s.y - 10, 12, 44); }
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

// ================================================================ the way in
const BOARDS = { 1: who, 2: way, 3: camp };
export const deepGame = (rnd, lv) => (BOARDS[lv.level] || way)(rnd, { rows: ROWS, st: null, helper: false, first: false, guest: false, ...lv });
export const MAP = { title: TITLE, look: A.HOST, music: 'forest', scene: B.mapScene };
