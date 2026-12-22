// (22/12, turn 143) Beauty Salon, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.11). The rules and the sentences are in
// core/deep/salon.js, the pictures in ui/deep/salon_art.js. Here: what the keys do, the steps of a visit, the points. Nothing runs against a clock.
import * as S from '../../core/deep/salon.js';
import { Again, pickFresh } from '../../core/levels.js';
import { fromSalonOrder } from '../../core/wardrobe.js';
import { inBox, skip, wane, rest, say, again, HEAR_HIT } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { readTime } from '../speech.js';
import { COLORS } from '../style.js';
import { painter, idea, scene, AT, LADIES } from './salon_art.js';

/** How long the picture of a step lasts; a press after 0.35 s goes on at once. */
const LAST = { wash: 1.7, cut: 1.1, dry: 1.3, style: 1.2, col: 1.6, wait: 1.5, lips: 0.9, nails: 0.9 }, ALOUD = ['flop', 'fell', 'spots', 'early', 'gone', 'mush', 'ready'];

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  const tools = S.toolsOf(level), wall = level === 3 ? S.makeWall(rnd) : null, used = [];
  const folk = LADIES.map((_, i) => i); for (let i = folk.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [folk[i], folk[j]] = [folk[j], folk[i]]; }
  // one frame for each of the five customers: never the same twice, those the child has not seen first
  const pools = S.plan(level, grade), steps = [...(first ? [{ kind: 'trial' }] : []), ...pools.map((ids) => { const [p] = pickFresh(ids.filter((id) => !used.includes(id)).map((id) => ({ id })), 1, st || {}, rnd); used.push(p.id); return { kind: 'customer', ids: [p.id, ...ids] }; })];
  const g = { title: '💇 Beauty Salon', help: `Đọc lời khách (R: nghe lại), dùng ${tools.length} dụng cụ (phím 1–${tools.length}) theo ĐÚNG THỨ TỰ khách muốn, rồi giơ gương (Space). Khách không dặn gì thì tóc phải khô. Sai thì con được sửa một lần, nhưng tóc đã cắt không nối lại được! Backspace: đóng bảng chọn.`, tap: true, look: 'hairdresser', hostName: 'Ruby',
    levelRow: S.LEVELS[level - 1], level, tools, wall, helper, phase: 'start', step: null, at: 0, n: 0, right: 0, firsts: 0, neat: 0, score: 0, pts: 0, gain: 0, task: null, h: null, who: 0, steps: 0, open: '', pots: [], sel: -1, tries: 0, bad: null, talk: '', talkT: 0, damp: false, anim: null, shown: null, calm: 0, photos: [], ids: [], won: [], over: false, endT: 0, seq: 0 };
  const back = new Again(2, 1), seen = [];
  // ---- the customers
  const next = () => {
    g.shown = null; g.bad = null; g.calm = 0.5; g.gain = 0; g.steps = 0; g.tries = 0; g.open = ''; g.sel = -1; g.talk = ''; g.talkT = 0; g.anim = null;
    const once = g.at < steps.length ? back.due(g.n) : null; g.step = once ? { kind: 'extra', ids: [once.idea], id: once.id } : steps[g.at]; if (!g.step) { g.phase = 'over'; g.over = true; g.result = outcome(); return; } if (!once) g.at += 1;
    g.task = null; if (g.step.kind === 'trial') g.task = S.trialTask(level, wall, rnd); for (const id of g.step.ids || []) if (!g.task) g.task = S.makeTask(id, wall, rnd);
    if (g.step.kind === 'customer') seen.push(g.task.id); g.h = S.hairOf(g.task); g.who = folk[g.seq++ % folk.length]; g.phase = 'work'; say(g, g.task.text);
  };
  const outcome = () => ({ goal: g.right >= S.NEED && g.firsts >= S.NEED_FIRST, clean: g.firsts === S.CUSTOMERS, skill: g.neat >= S.NEED_NEAT && !helper, helper });
  // ---- the work
  const speakUp = (line, aloud) => { g.talk = line; g.talkT = 2.6; if (aloud) { say(g, line, 0.95); g.line = g.task.text; } };
  const doStep = (s) => {
    g.open = ''; g.pots = []; const r = S.apply(g.h, s); if (r.no) { speakUp(S.NOPE[r.no], true); g.nope = r.no; return; }
    g.anim = { step: s, kind: s.split(':')[0], t: 0, dur: LAST[s.split(':')[0]], from: g.h, to: r.h, say: r.say }; g.h = r.h; g.steps += 1; const lines = S.REACT[r.say]; speakUp(lines[g.steps % lines.length], ALOUD.includes(r.say));
  };
  /** An animation that runs: false when it is too young to be cut short. */
  const free = () => { if (!g.anim) return true; if (g.anim.t < 0.35) return false; g.anim = null; return true; };
  const useTool = (i) => {
    const t = tools[i]; if (!t || !free()) return; g.sel = i; if (t.id === 'col' && g.h.working) { doStep('wait'); return; }
    if (t.items || t.id === 'col') { g.open = g.open === t.id ? '' : t.id; g.pots = []; g.item = 0; g.moved = false; } else doStep(t.id);
  };
  const menu = () => { const t = tools.find((x) => x.id === g.open); return t ? t.items || S.POTS.map((p) => ['pot', p]) : []; };
  const choose = (i) => {
    const m = menu(); if (i < 0 || i >= m.length || !free()) return; g.item = i; if (g.open !== 'col') { doStep(m[i][0]); return; }
    const p = S.POTS[i], k = g.pots.indexOf(p); if (k >= 0) g.pots.splice(k, 1); else { if (g.pots.length > 1) g.pots.shift(); g.pots.push(p); }
  };
  const paint = () => { if (g.open === 'col' && g.pots.length) doStep('col:' + S.mixOf(g.pots)); };
  // wet hair that nobody wanted wet is a rule of the salon, not English: the first time in a visit the customer only says so, it is no try
  const mirror = () => {
    if (!free()) return; g.open = ''; if (!g.steps) { speakUp('Please do something first!', true); return; }
    const bad = S.check(g.task, g.h); if (bad && bad.id === 'damp' && !g.damp) { g.damp = true; speakUp('My hair is still wet. Dry it, please!', true); return; }
    const scored = g.step.kind === 'customer', firstLook = !g.tries, end = !bad || !firstLook || !bad.fix, neat = !bad && g.steps <= g.task.plan.length; g.tries += 1; g.talk = '';
    const list = !bad ? (firstLook ? S.HAPPY : S.MENDED) : null, line = list ? list[(g.n * 2 + g.seq) % list.length] : bad.line; g.bad = bad || (end ? null : g.bad); let gain = 0;
    if (end && scored) {
      g.n += 1; g.ids.push(g.task.id); g.photos.push({ who: g.who, h: g.h, ok: !bad, first: !bad && firstLook }); if (!bad) { g.right += 1; if (firstLook) g.firsts += 1; if (neat) g.neat += 1; const p = firstLook ? S.PAY.first : S.PAY.mended; g.score += p; gain = p + (neat ? S.PAY.neat : 0); if (firstLook) g.won.push(...fromSalonOrder({ style: g.h.style === 'plain' ? (g.h.len === 1 ? 'short' : 'long') : g.h.style, hair: COLORS[g.h.col] ? g.h.col : '', nails: g.h.nails || '' })); } else back.missed(g.n, g.task.id, g.task.id);
    } else if (end && g.step.kind === 'extra' && !bad) { back.mended(g.step.id); gain = S.PAY.extra; }
    g.pts += gain; g.gain = gain; g.shown = { ok: !bad, last: end, line, neat, way: !!bad && end, counts: end && scored, min: !bad ? 1.4 : end ? 2.6 : 1.6, t: Math.min(9, Math.max(!bad ? 2.4 : end ? 6 : 3.2, readTime(line) + (bad && end ? 3 : 0))) }; say(g, line, 0.9);
  };
  // ---- hands
  g.hear = () => again(g);
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), S.CUSTOMERS)}/${S.CUSTOMERS} · ✔ ${g.firsts} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(code)) g.endT = 99; return; } if (g.phase !== 'work' || skip(g)) return; const enter = code === 'Enter' || code === 'NumpadEnter', dir = { ArrowRight: 1, ArrowLeft: -1 }[code] || 0;
    if (g.open) {
      const n = menu().length, wide = g.open === 'col' ? 0 : 2; if (code === 'Backspace' || code === 'Delete') { g.open = ''; return; } if (code === 'Space') { paint(); return; } if (enter) { if (g.open === 'col' && !g.moved) paint(); else choose(g.item); return; }
      if (dir) { if (!g.moved) g.moved = true; else g.item = (g.item + dir + n) % n; return; } if (wide && (code === 'ArrowUp' || code === 'ArrowDown')) { if (g.moved && n > 2) g.item = (g.item + 2) % n; g.moved = true; return; } choose(pickIndex(code, n)); return;
    }
    if (code === 'Space') mirror(); else if (enter) { if (g.sel >= 0) useTool(g.sel); } else if (dir) g.sel = g.sel < 0 ? 0 : (g.sel + dir + tools.length) % tools.length; else { const i = pickIndex(code, tools.length); if (i >= 0) useTool(i); }
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (g.phase !== 'work') return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return;
    if (inBox(x, y, AT.mirror)) { mirror(); return; } const t = tools.findIndex((_, i) => inBox(x, y, AT.tool(i, tools.length))); if (t >= 0) { useTool(t); return; } if (!g.open) return;
    if (g.open === 'col' && inBox(x, y, AT.paint)) { paint(); return; } if (inBox(x, y, AT.close)) { g.open = ''; return; } choose(menu().findIndex((_, i) => inBox(x, y, g.open === 'col' ? AT.pot(i) : AT.item(i, menu().length))));
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.anim) { g.anim.t += dt; if (g.anim.t >= g.anim.dur) g.anim = null; } g.talkT = Math.max(0, g.talkT - dt);
    if (!g.shown || !wane(g, dt)) return; if (g.shown.last) next(); else { g.shown = null; g.calm = Math.max(g.calm, 0.4); g.line = g.task.text; }
  };
  g.done = () => (g.over && g.endT > 5 ? { id: 'salon', score: g.score, right: g.right, asked: S.CUSTOMERS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, study: 'reading', unlock: g.won, text: `Beauty Salon: ${g.right} of ${S.CUSTOMERS} customers went home happy!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => idea(level, c, t); return g;
}
export const MAP = { title: 'Beauty Salon', look: 'hairdresser', music: 'lofi', scene };
