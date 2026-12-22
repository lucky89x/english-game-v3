// Beauty Salon with levels (core/deep/salon.js, ui/deep/salon.js): node --test tests/game_salon.test.mjs
// 1 the wishes, read by a second reader who knows only English; 2 the hair; 3 players made of rules; 4 the board with keys and with a finger;
// 5 leaving, helper, the older game. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/salon.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { prng, goodLine, goodLevels, frame, run, fakeCanvas } from './deep_help.mjs';
import { deepGame, MAP } from '../src/ui/deep/salon.js';
import { AT } from '../src/ui/deep/salon_art.js';
import { salonGame } from '../src/ui/salon.js';

const BAND = [6, 8], CW = 'dark blue|light blue|orange|purple|pink|green|grey|red|yellow', kind = (s) => s.split(':')[0], CURL = { plain: 0, wavy: 1, curly: 2 };
const last = (log, k) => log.map(kind).lastIndexOf(k);
/** A second reader, written from the English alone. wall: the photos. Gives the state of the hair she wants and what comes before what. */
function reads(text, wall) {
  let t = text.toLowerCase(), q; const o = { len: [3], style: ['plain'], col: null, lips: null, nails: null, wet: false, wash: false, before: [], first: '', during: false, again: false, whilewet: false };
  const cut = (re) => { const m = re.exec(t); if (m) t = t.slice(0, m.index) + ' ~ ' + t.slice(m.index + m[0].length); return m; }, who = (n) => wall.all.find((p) => p.name.toLowerCase() === n), rel = wall ? [...wall.all].sort((a, b) => a.len - b.len) : [];
  // other people, other times, things she does not want
  for (const re of [/i had [a-z ]+ yesterday\./, /i usually have [a-z ]+, but/, /my sister loves \w+ lipstick, but i don't\./, /my friend has \w+ nails, but/, /i love my \w+ bag, but/, /not \w+, please!/, /i was going to ask for \w+ hair, but/, /i used to like my \w+ hair, but/, /i'd rather not have \w+ nails today/, /no (?:\w+ )?lipstick/, /everybody has \w+ hair now/, /don't colour it \w+!/, /keep my own colour/, /don't change the colour/]) cut(re);
  if ((q = cut(new RegExp(`my favourite colours are (${CW}) and (${CW})\\. my sister has (${CW}) hair, so give me the other one`)))) o.col = q[1] === q[3] ? q[2] : q[1];
  // order
  if (cut(/before you (?:wash my hair|wash it), cut it/)) { o.before.push(['cut', 'wash']); o.wash = true; t += ' cut it '; }
  if (cut(/do them before you wash my hair/)) { o.before.push(['nails', 'wash']); o.wash = true; }
  if (cut(/lipstick before you wash my hair/)) { o.before.push(['lips', 'wash']); t += ' lipstick '; if (/do the (red|pink) /.test(t)) o.lips = /do the (red|pink) /.exec(t)[1]; }
  if (cut(/before you (?:touch|do) my hair|before you start/)) o.first = 'nails';
  if (cut(/before you wash it/)) { o.before.push(['cut', 'wash']); o.wash = true; } if (cut(/before you (?:colour it|do that)/)) { o.before.push(['cut', 'col']); }
  if (cut(/wash my hair after you (?=cut)/)) { o.before.push(['cut', 'wash']); o.wash = true; } if (/after you wash it/.test(t)) o.wash = true;
  if (cut(/don't wash (?:my hair|it) until you have/)) { o.before.push(['cut', 'wash']); o.wash = true; } if (cut(/don't colour my hair until you have/)) o.before.push(['cut', 'col']); if (cut(/don't cut my hair until you have done my/)) o.before.push(['lips', 'cut']);
  if ((q = cut(/as soon as you have (cut my hair short), please wash it/))) { o.before.push(['cut', 'wash']); o.wash = true; t += ' cut it short '; } if ((q = cut(/once you have (painted my nails \w+), you can wash and dry my hair/))) { o.before.push(['nails', 'wash']); o.wash = true; t += ' ' + q[1]; }
  if (/lipstick last|finish with \w+ lipstick|when my hair is ready, i'd like some/.test(t)) o.before.push(['style', 'lips']); if (/then paint my nails/.test(t) && /cut/.test(t)) o.before.push(['style', 'nails']);
  if (/paint my nails \w+ first|first my nails|do my nails first|first paint my nails/.test(t)) o.first = 'nails'; if (/lipstick first/.test(t)) o.first = 'lips'; if (cut(/while it's still wet/)) o.whilewet = true; if (cut(/while (?:you wait|you're waiting|the (?=\w+ colour is working))/)) o.during = true;
  if (cut(/as soon as the colour is ready, wash my hair again|when the \w+ colour is ready, wash my hair again/)) { o.again = true; q = /the (\w+) colour/.exec(text); if (q) o.col = q[1]; }
  // wet or dry
  if (cut(/don't dry it until/)) ; else if (cut(/don't dry it|leave my hair wet/)) o.wet = true; if (/\bwash/.test(t)) o.wash = true;
  // make-up
  if ((q = cut(/(red|pink) lipstick/))) o.lips = q[1]; if ((q = cut(/nails (?:first: )?(red|blue)|nails: (red|blue)|(red|blue) ones/))) o.nails = q[1] || q[2] || q[3];
  // the photos
  if (wall) {
    const N = `(${wall.all.map((p) => p.name.toLowerCase()).join('|')})`, X = (s) => new RegExp(s.replace(/#/g, N)), curls = (f) => { o.style = Object.keys(CURL).filter((s) => f(CURL[s])); }, lens = (f) => { o.len = [1, 2, 3].filter(f); };
    if ((q = cut(X("(?:longer than #'s, but shorter than #'s|as long as #'s or as short as #'s)")))) { const [a, b] = q.slice(1).filter(Boolean).map((n) => who(n).len); lens((n) => n > Math.min(a, b) && n < Math.max(a, b)); }
    else if ((q = cut(X("as short as #'s")))) { const p = who(q[1]); lens((n) => n === p.len); }
    if ((q = cut(X("(?:my hair|hair) like #'s, (?:but|only) shorter")))) { const p = who(q[1]); lens((n) => n < p.len); o.col = p.col; o.style = [p.style]; } if ((q = cut(X('the same style as #')))) o.style = [who(q[1]).style];
    if ((q = cut(X("(?:the same (?:hair )?colour as #|colour my hair like #|i love #'s colour)")))) o.col = who(q.slice(1).find(Boolean)).col; if ((q = cut(/person (?:with|whose hair is) the (longest|shortest)/))) o.col = (q[1] === 'longest' ? rel[3] : rel[0]).col;
    if ((q = cut(X("less curly than #'s, but not as straight as #'s")))) { const [a, b] = [who(q[1]), who(q[2])].map((p) => CURL[p.style]); curls((n) => n < a && n > b); } else if ((q = cut(X("curlier than #'s")))) { const p = who(q[1]); curls((n) => n > CURL[p.style]); } else if ((q = cut(X("as curly as #'s")))) { const p = who(q[1]); curls((n) => n === CURL[p.style]); } else if (cut(/not as curly\. just wavy/)) o.style = ['wavy'];
  }
  if (!o.col && (q = new RegExp(`\\b(${CW})\\b`).exec(t))) o.col = q[1]; for (const [c, w] of [['green', 'grass'], ['orange', 'carrot'], ['grey', 'elephant'], ['red', 'tomato']]) if (t.includes(w)) o.col = c;
  if ((q = /curly|wavy|ponytail|braids/.exec(t))) o.style = [q[0]]; if (cut(/don't cut (?:my hair|mine|it, please)|but don't cut it!/)) o.len = [3]; else if (cut(/cut it, but don't cut it short/)) o.len = [2]; else if (/cut (?:my hair |it )?a little/.test(t)) o.len = [2]; else if (/cut (?:my hair |it )?short/.test(t)) o.len = [1]; else if (/cut it a little/.test(text.toLowerCase())) o.len = [2]; return o;
}
/** Is this customer happy? judged from what the second reader understood. */
function happy(o, h, own) {
  if (h.working || h.patch || h.mess || !o.len.includes(h.len) || !o.style.includes(h.style) || h.col !== (o.col || own) || h.lips !== o.lips || h.nails !== o.nails || h.wet !== o.wet || (o.wash && !h.log.includes('wash'))) return false;
  const at = (k) => last(h.log, k); for (const [a, b] of o.before) if (at(a) >= 0 && at(b) >= 0 && at(a) > at(b)) return false; if (o.first) for (const k of ['wash', 'cut', 'col', 'dry', 'style']) if (at(k) >= 0 && at(k) < at(o.first)) return false;
  if (o.during && !(at('nails') > at('col') && at('nails') < at('wait'))) return false; if (o.again && at('wash') < at('wait')) return false; if (o.whilewet && !(at('nails') > at('wash') && (at('dry') < 0 || at('nails') < at('dry')))) return false; return true;
}
const jobsOf = (o) => ['wash', 'dry', 'cut:1', 'cut:2', ...['curly', 'wavy', 'ponytail', 'braids'].map((s) => 'style:' + s), ...(o.lips ? ['lips:' + o.lips] : []), ...(o.nails ? ['nails:' + o.nails] : []), ...(o.col ? ['col:' + o.col, 'wait'] : [])];
/** The shortest way that makes this customer happy, found by trying everything (breadth first). */
function shortest(o, start, own) {
  const key = (h) => [h.len, h.wet, h.col, h.working, h.patch, h.style, h.lips, h.nails, h.mess, ...['wash', 'cut', 'col', 'wait', 'dry', 'style', 'lips', 'nails'].map((k) => [last(h.log, k), k]).sort((a, b) => a[0] - b[0]).map(([i, k]) => (i < 0 ? '' : k))].join(); let edge = [start]; const been = new Set([key(start)]), jobs = jobsOf(o);
  for (let d = 0; d < 9; d++) { const next = []; for (const h of edge) { if (d && happy(o, h, own)) return h.log; for (const s of jobs) { const r = S.apply(h, s); if (r.no) continue; const k = key(r.h); if (!been.has(k)) { been.add(k); next.push(r.h); } } } edge = next; } return null;
}
const task = (id, rnd) => { for (;;) { const wall = S.frame(id).level === 3 ? S.makeWall(rnd) : null, t = S.makeTask(id, wall, rnd); if (t) return { t, wall }; } };
const play = (t, steps) => steps.reduce((h, s) => S.apply(h, s).h || h, S.hairOf(t));

test('salon: the rows of the levels, the helper, everything a customer can say', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 130); for (const l of [...Object.values(S.REACT).flat(), ...Object.values(S.NOPE), ...S.HAPPY, ...S.MENDED]) goodLine(l, 60);
  const said = [...Object.values(S.REACT).flat(), ...S.FRAMES.map((f) => task(f.id, prng(1)).t.text)].join(' '); assert.ok(!/\b(fat|thin|ugly|big nose|skinny|face)\b/i.test(said), 'never a word about a body');
});
for (const level of [1, 2, 3]) test(`salon level ${level}: a second reader wants the same; the plan is the shortest way; every mistake has its words`, () => {
  const rnd = prng(level * 77), texts = new Set(); let longest = '';
  for (const f of S.FRAMES.filter((x) => x.level === level)) for (let i = 0; i < 40; i++) {
    const { t, wall } = task(f.id, rnd), o = reads(t.text, wall), own = t.start.col; texts.add(t.text); if (t.text.length > longest.length) longest = t.text; goodLine(t.text, 115);
    const done = play(t, t.plan); assert.equal(done.log.length, t.plan.length, `${t.id} a step that does nothing`); assert.equal(S.check(t, done), null, `${t.id} ${t.text}`); assert.ok(happy(o, done, own), `${t.id}: ${t.text} ${JSON.stringify(o)} ${t.plan}`);
    if (i < 4) { const best = shortest(o, S.hairOf(t), own); assert.ok(best && best.length === t.plan.length, `${t.id}: ${t.text} ${t.plan} | ${best}`); }
    for (const p of t.parts) assert.ok(t.text.toLowerCase().includes(p.mark.toLowerCase()), `"${p.mark}" is not in: ${t.text}`);
    // the game and the second reader agree about anything a child may do
    for (let k = 0; k < 60; k++) {
      const jobs = [...t.plan], extra = [...jobsOf(o), 'lips:red', 'nails:blue', 'col:grey', 'wait']; for (let e = Math.floor(rnd() * 3); e > 0; e--) { const a = Math.floor(rnd() * jobs.length), b = Math.floor(rnd() * jobs.length); if (rnd() < 0.5) [jobs[a], jobs[b]] = [jobs[b], jobs[a]]; else if (rnd() < 0.5) jobs.splice(a, 1); else jobs.splice(a, 0, extra[Math.floor(rnd() * extra.length)]); }
      const h = play(t, jobs.filter(Boolean)), bad = S.check(t, h); assert.equal(!bad, happy(o, h, own), `${t.id}: ${t.text}\n${jobs}\n${JSON.stringify(bad)} ${JSON.stringify(o)}`); if (bad) { goodLine(bad.line, 90); if (bad.mark && !/colour is ready|gum in/.test(bad.mark)) assert.ok(t.text.toLowerCase().includes(bad.mark.toLowerCase()), bad.mark); }
    }
  }
  assert.ok(texts.size > 100, String(texts.size)); if (process.env.VISITS) console.log(texts.size, longest.length, longest);
  for (const grade of BAND) { const p = S.plan(level, grade); assert.equal(p.length, S.CUSTOMERS); assert.ok(p[0].length >= 3 && p[1].length >= 5 && p[4].length >= 3, JSON.stringify(p.map((x) => x.length))); }
  const w = level === 3 ? S.makeWall(rnd) : null, t = S.trialTask(level, w); goodLine(t.text); assert.equal(S.check(t, play(t, t.plan)), null); assert.ok(happy(reads(t.text, w), play(t, t.plan), 'brown'));
});

// ---- players: 'keys' presses the keys, 'finger' only touches the picture
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
function hands(g, how) {
  const finger = how === 'finger', n = g.tools.length, tool = (i) => (finger ? g.click(...mid(AT.tool(i, n))) : g.key('Digit' + (i + 1)));
  const settle = () => { let q = 0; while ((g.anim || g.calm > 0 || g.phase === 'start') && q++ < 200) g.update(0.05, new Set()); };
  return { settle, mirror: () => { settle(); if (finger) g.click(...mid(AT.mirror)); else { if (g.open) g.key('Backspace'); g.key('Space'); } },
    step(s) {
      settle(); const k = kind(s), id = { lips: 'face', nails: 'face', wait: 'col' }[k] || k, i = g.tools.findIndex((t) => t.id === id); if (i < 0) return; if (g.open) { if (finger) g.click(...mid(AT.close)); else g.key('Backspace'); } tool(i); if (!g.open || k === 'wait') return;
      if (k === 'col') { for (const p of S.potsFor(s.slice(4))) { const j = S.POTS.indexOf(p); if (finger) g.click(...mid(AT.pot(j))); else g.key('Digit' + (j + 1)); } if (finger) g.click(...mid(AT.paint)); else g.key('Space'); return; }
      const m = g.tools[i].items, j = m.findIndex((x) => x[0] === s); if (finger) g.click(...mid(AT.item(j, m.length))); else g.key('Digit' + (j + 1));
    } };
}
const pickOf = (a, r) => a[Math.floor(r() * a.length)];
/** Half the English: every job that is named, also the ones she does not want, in the usual order of a salon (or in the order of the words); the first photo that is named. */
function halfSteps(text, wall, rnd, words) {
  const t = text.toLowerCase(), out = []; let len = /cut|short/.test(t) ? (/little/.test(t) ? 'cut:1' : 'cut:2') : '', style = (/curly|wavy|ponytail|braids/.exec(t) || [''])[0], col = (new RegExp(`\\b(${CW})(?! (?:lipstick|nails|bag|ones))\\b`).exec(t) || [])[1] || '';
  for (const [c, w] of [['green', 'grass'], ['orange', 'carrot'], ['grey', 'elephant'], ['red', 'tomato']]) if (t.includes(w)) col = c;
  if (wall) { const p = wall.all.find((q) => t.includes(q.name.toLowerCase())); if (p) { if (/long|short/.test(t)) len = p.len === 3 ? '' : p.len === 2 ? 'cut:1' : 'cut:2'; if (/curl|style|straight/.test(t)) style = p.style === 'plain' ? '' : p.style; if (/colour/.test(t)) col = p.col; if (/like/.test(t)) [style, col] = [p.style === 'plain' ? '' : p.style, p.col]; } else if (/person/.test(t)) col = pickOf(wall.all, rnd).col; }
  const lips = (/(red|pink) lipstick/.exec(t) || [])[1], nails = (/nails.*?(red|blue)|(red|blue) (?:nails|ones)/.exec(t) || []).slice(1).find(Boolean); if (/wash/.test(t) || col) out.push('wash'); if (len) out.push(len); if (col && S.potsFor(col)) out.push('col:' + col, 'wait'); if (/wash/.test(t) || col) out.push('dry'); if (style) out.push('style:' + style); if (lips) out.push('lips:' + lips); if (nails) out.push('nails:' + nails); if (!words) return out;
  const at = (s) => { const k = kind(s), v = s.split(':')[1], i = t.search({ wash: /wash/, cut: /cut|short|long/, col: new RegExp(`colour|\\b${v}\\b`), wait: /colour/, dry: /\bdry/, style: /curl|wavy|ponytail|braids|style/, lips: /lipstick/, nails: /nails/ }[k]); return i < 0 ? (k === 'dry' ? t.search(/wash|colour/) + 0.5 : 999) : k === 'wait' ? i + 0.4 : i; }; return out.sort((a, b) => at(a) - at(b));
}
/** Puts right what is wrong: the plan once more, without cutting twice and without taking make-up off. */
function mend(g, H) { for (const s of g.task.plan) { const k = kind(s); if (k === 'cut' && g.h.len <= S.apply({ ...S.hairOf(g.task), style: 'plain' }, s).h.len) continue; H.step(s); } for (const k of ['lips', 'nails']) if (g.h[k] && !g.task.plan.some((s) => s === `${k}:${g.h[k]}`)) for (let i = 0; i < 2 && g.h[k]; i++) H.step(`${k}:${g.h[k]}`); }
function visit(name, rnd, o, how = 'keys', each = null) {
  const g = deepGame(rnd, o), H = hands(g, how), words = rnd() < 0.5; let time = 0, guard = 0;
  while (!g.over && guard++ < 400) {
    if (name === 'still') { run(g, 5); if (guard > 60) break; continue; }
    H.settle(); if (g.over) break; if (each) each(g);
    if (g.shown) { time += g.shown.ok ? 2.5 : 7; run(g, g.shown.min + 0.1); if (how === 'finger') g.click(300, 200); else g.key('Enter'); run(g, 0.7); continue; }
    if (name === 'random') { for (let i = 0; i < 6; i++) { g.key(pickOf(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Space', 'Enter', 'ArrowRight', 'Backspace'], rnd)); run(g, 0.4); } continue; }
    if (name === 'reader') time += 3 + g.task.text.split(' ').length * 0.75 + g.task.plan.length * 3.2 + (g.tries ? 4 : 0); if (g.tries) { if (name === 'blind') { H.step(pickOf(['dry', 'wash', 'cut:1', 'style:curly'], rnd)); H.mirror(); continue; } mend(g, H); H.mirror(); continue; }
    const list = name === 'reader' ? g.task.plan : name === 'half' ? halfSteps(g.task.text, g.wall, rnd, words) : [...(rnd() < 0.7 ? ['wash'] : []), ...(rnd() < 0.5 ? [pickOf(['cut:1', 'cut:2'], rnd)] : []), ...(o.level > 1 && rnd() < 0.5 ? ['col:' + pickOf(S.ASKED, rnd), 'wait'] : []), ...(rnd() < 0.8 ? ['dry'] : []), pickOf(['style:curly', 'style:wavy', 'style:ponytail', 'style:braids', 'lips:red', 'lips:pink', 'nails:red', 'nails:blue'], rnd)];
    for (const s of list) H.step(s); if (!g.steps) H.step('wash'); H.mirror();
  }
  run(g, 0.2); return { g, time, ...(g.result || { goal: false, clean: false, skill: false }), score: g.score };
}
const VISITS = +process.env.VISITS || 160;
for (const level of [1, 2, 3]) for (const grade of BAND) test(`salon level ${level}, grade ${grade}: only a reader gets the stars`, () => {
  let time = 0, runs = 0; const per = {}, rates = bots((name, rnd) => { const r = visit(name, rnd, { level, grade }); if (name === 'reader') { time += r.time; runs += 1; } if (name === 'half' && process.env.SHOW) r.g.photos.forEach((p, i) => { const id = r.g.ids[i], v = per[id] || (per[id] = [0, 0]); v[0] += p.first ? 1 : 0; v[1] += 1; }); return r; }, VISITS);
  if (process.env.SHOW) { console.log(level, grade, Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(0)}/${(v.skill * 100).toFixed(1)}`).join('  '), (time / runs).toFixed(0) + ' s'); console.log(Object.entries(per).map(([k, v]) => `${k} ${(100 * v[0] / v[1]).toFixed(0)}`).join(' ')); }
  assert.deepEqual(botFaults(rates, VISITS < 500 ? { random: [0, 0.04], blind: [0, 0.07], half: [0, 0.32], reader: [0.93, 1] } : {}), []); assert.ok(rates.half.skill < 0.12, 'the third star needs the reading'); assert.ok(time / runs > 90 && time / runs < 480, `a visit of ${time / runs} s`);
});
for (const level of [1, 2, 3]) test(`salon level ${level}: a whole visit with keys, and with a finger only; every picture can be drawn`, () => {
  for (const how of ['keys', 'finger']) for (const grade of BAND) {
    let t = 1, heads = new Set(); const r = visit('reader', prng(level * 9 + grade), { level, grade, first: true }, how, (g) => { t += 0.3; for (const s of frame(g, t)) heads.add(s); const i = g.tools.length - 2; if (!g.shown) { hands(g, how).settle(); g.key('Digit' + (i + 1)); frame(g, t + 0.1); g.key('Backspace'); assert.equal(g.open, ''); } assert.ok(g.info().length < 20, g.info()); });
    assert.ok(r.goal && r.clean && r.skill, `${how} ${JSON.stringify(r.g.result)}`); assert.equal(r.g.score, 300); assert.equal(r.g.pts, 400); assert.ok(heads.has('Just a try, no points') && heads.has('Customer 5'), [...heads].join('|')); frame(r.g, 90); assert.equal(r.g.done(), null); run(r.g, 1.9); if (how === 'keys') r.g.key('Enter'); else r.g.click(280, 280); const d = r.g.done();
    assert.equal(d.id, 'salon'); assert.equal(d.right, 5); assert.equal(d.asked, 5); assert.equal(d.study, 'reading'); assert.equal(d.seen.length, 5); assert.deepEqual(d.miss, []); goodLine(d.text); const p = {}; assert.equal(finish(p, 'salon', 3, level, d).stars, 3);
  }
});
test('salon: a wrong customer: her words, one repair, half the points; the second mistake shows the way and she comes back once', () => {
  for (const level of [1, 2, 3]) for (let seed = 1; seed < 9; seed++) {
    const g = deepGame(prng(seed), { level, grade: seed % 2 ? 6 : 8 }), H = hands(g, 'keys'), own = []; H.settle(); assert.equal(g.key('Space'), undefined); assert.equal(g.shown, null, 'no mirror before the first step'); own.push(g.task.id);
    H.step('nails:' + (g.task.plan.includes('nails:red') ? 'blue' : 'red')); H.mirror(); assert.equal(g.shown.ok, false); assert.equal(g.shown.last, false); goodLine(g.shown.line, 90); frame(g, 5); const log = g.steps; g.key('Space'); g.key('Enter'); assert.equal(g.steps, log); run(g, g.shown.min + 0.1); g.key('Enter'); run(g, 0.5); assert.equal(g.shown, null); assert.equal(g.open, '', 'Enter only closed the message'); assert.equal(g.steps, log); frame(g, 7);
    mend(g, H); H.mirror(); assert.ok(g.shown.ok, `${g.task.text} ${g.h.log} | ${g.shown.line}`); assert.equal(g.score, S.PAY.mended); assert.equal(g.neat, 0); assert.equal(g.firsts, 0); run(g, 12);
    H.settle(); const id = g.task.id; for (let k = 0; k < 2; k++) { H.step('nails:red'); if (g.task.plan.includes('nails:red') || k) H.step('lips:pink'); H.mirror(); if (g.shown.last) break; run(g, 12); } assert.ok(g.shown.last && !g.shown.ok, g.task.text); const said = frame(g, 9); assert.ok(said.includes("Ruby's way:")); goodLine(`${g.task.plan.length} steps.`.replace(/^\d /, 'Five ')); run(g, 14);
    let back = false; while (!g.over) { H.settle(); if (g.over) break; if (g.step.kind === 'extra') { back = true; assert.equal(g.task.id, id); } for (const s of g.task.plan) H.step(s); const pts = g.pts; H.mirror(); assert.ok(g.shown.ok); if (g.step.kind === 'extra') assert.equal(g.pts - pts, S.PAY.extra); run(g, 12); }
    assert.ok(back); assert.equal(g.photos.length, 5); assert.equal(g.result.goal, true); assert.equal(g.result.clean, false); g.endT = 99; const d = g.done(); assert.equal(d.right, 4); assert.deepEqual(d.miss, []); assert.ok(d.pts > d.score && Number.isInteger(d.score));
  }
});
test('salon: going away early, the helper, the visit to the village, places to press, the older game', () => {
  const g = deepGame(prng(3), {}); frame(g, 0); assert.equal(g.done(), null); assert.ok(g.tap && g.hear && g.look === 'hairdresser' && !/Màn/.test(g.title)); run(g, 2); assert.equal(g.done(), null); g.hear();
  const h = visit('reader', prng(4), { level: 2, helper: true }); assert.ok(h.goal && h.clean && !h.skill && h.g.result.helper, 'no third star with the helper'); assert.ok(visit('reader', prng(5), { level: 1, guest: 'harbor' }).goal);
  for (const n of [5, 6]) for (let i = 0; i < n; i++) assert.ok(AT.tool(i, n).w >= 44 && AT.tool(i, n).x + AT.tool(i, n).w <= 560); for (const b of [AT.mirror, AT.close, AT.paint, ...[0, 1, 2, 3].map((i) => AT.item(i, 4)), ...[0, 1, 2, 3, 4].map((i) => AT.pot(i))]) assert.ok(b.w >= 44 && b.h >= 44, JSON.stringify(b));
  for (let level = 1; level < 4; level++) { const x = deepGame(prng(1), { level }); assert.doesNotThrow(() => x.ideaPic(fakeCanvas().ctx, 1)); } assert.equal(MAP.title, 'Beauty Salon'); MAP.scene(fakeCanvas().ctx, 1); assert.equal(typeof salonGame, 'function');
  // a second visit brings other wishes first
  const first = deepGame(prng(8), { level: 1 }); let t = visit('reader', prng(8), { level: 1 }).g; t.endT = 99; const p = {}; finish(p, 'salon', 3, 1, t.done()); const again = visit('reader', prng(8), { level: 1, st: lvOf(p, 'salon', 3) }).g.ids; assert.ok(again.filter((id) => t.ids.includes(id)).length <= 2, `${t.ids} ${again}`); assert.ok(first);
});
test('salon: every mistake is mended in a fair way, or the customer says so at once', () => {
  const at = (id, steps) => { const t = S.makeTask(id, null, prng(4)); let h = S.hairOf(t); for (const s of steps(t)) { const r = S.apply(h, s); assert.ok(!r.no, id + ' ' + s); h = r.h; } return { t, h, bad: S.check(t, h) }; };
  // nails before the hair: the same style can simply be made again
  const a = at('c3', (t) => [...t.plan].reverse()); assert.ok(a.bad.fix); const again = S.apply(a.h, a.t.plan[1]); assert.equal(S.check(a.t, again.h), null); assert.equal(S.apply(again.h, a.t.plan[1]).no, 'same');
  // the nails after the hair: painted afresh, not wiped off; pressed twice they are clean
  const n = at('a4', (t) => [t.plan[0], t.plan[2], t.plan[1]]), nail = n.t.plan[2]; assert.ok(n.bad.fix); const fresh = S.apply(n.h, nail); assert.equal(fresh.say, 'redo'); assert.equal(S.check(n.t, fresh.h), null); assert.equal(S.apply(fresh.h, nail).say, 'off');
  // before the cut: nobody can cut short hair once more, so there is no second try
  for (const id of ['d3', 'd6']) { const b = at(id, (t) => [t.plan[1], t.plan[2], t.plan[0]]); assert.equal(b.bad.fix, false, id); }
  // the style that was washed out: she says why
  assert.match(at('a1', (t) => [t.plan[2], 'wash', 'dry']).bad.line, /came out when you washed my hair/);
  // wet hair that nobody asked for: the first time in a visit she only says so
  const g = deepGame(prng(3), { level: 1, grade: 6 }); run(g, 0.7); g.task = S.makeTask('b1', null, prng(1)); g.h = S.hairOf(g.task); const look = () => { g.key('Space'); run(g, 0.5); };
  for (const s of ['cut:1', 'wash']) { g.h = S.apply(g.h, s).h; g.steps += 1; } look(); assert.ok(!g.shown && g.tries === 0 && /still wet/.test(g.talk)); look(); assert.ok(g.shown && !g.shown.ok && g.tries === 1);
});
