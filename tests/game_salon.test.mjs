// Beauty Salon with levels (core/deep/salon.js, ui/deep/salon.js): node --test tests/game_salon.test.mjs
// 1 the wishes, read by a second reader who knows only English; 2 the hair; 3 players made of rules; 4 the board with keys and with a finger;
// 5 leaving, helper, the older game; 6 levels 4 and 5 (23/12): the problem, the page, the play. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/salon.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { prng, goodLine, goodLevels, frame, run, fakeCanvas } from './deep_help.mjs';
import { deepGame, MAP } from '../src/ui/deep/salon.js';
import { AT } from '../src/ui/deep/salon_art.js';
import { NIGHT_AT } from '../src/ui/deep/salon_art2.js';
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
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 5); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 130); for (const l of [...Object.values(S.REACT).flat(), ...Object.values(S.NOPE), ...S.HAPPY, ...S.MENDED, ...Object.values(S.SOLVED), ...S.READY]) goodLine(l, 60);
  const said = [...Object.values(S.REACT).flat(), ...S.FRAMES.map((f) => task(f.id, prng(1)).t.text)].join(' '); assert.ok(!/\b(fat|thin|ugly|big nose|skinny)\b/i.test(said), 'never a word about a body');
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
  const finger = how === 'finger', tool = (i) => (finger ? g.click(...mid(AT.tool(i, g.tools.length))) : g.key('Digit' + (i + 1)));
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
  for (let level = 1; level < 6; level++) { const x = deepGame(prng(1), { level }); assert.doesNotThrow(() => x.ideaPic(fakeCanvas().ctx, 1)); } assert.equal(MAP.title, 'Beauty Salon'); MAP.scene(fakeCanvas().ctx, 1); assert.equal(typeof salonGame, 'function');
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

// ================================================================ levels 4 and 5 (23/12, turn 145)
const NIGHT = ['black', 'dark blue', 'dark red', 'dark yellow', 'purple', 'blue', 'green', 'grey'], SUN = ['yellow', 'light yellow', 'dark yellow', 'orange', 'red'], SEA = ['blue', 'light blue', 'dark blue', 'green'], tied = (h) => ['ponytail', 'braids'].includes(h.style);
/** A second reader of the problems, written from the English alone: is this customer happy with h? start: how she came in. */
function glad(text, h, start) {
  const t = text.toLowerCase(), has = (re) => re.test(t), at = (k) => last(h.log, k), was = start.col; if (h.working || h.patch || h.mess) return false; let len = null, style = null, col = null, wet = false, nails = null, lips = null, paint = null, prop = null, more = true, m;
  if (has(/gets into my eyes|all over my face|long hair in his soup/)) { len = () => true; style = () => tied(h) || h.len === 1; } if (has(/helmet/)) style = () => h.style === 'braids'; if (has(/hair in my eyes/)) style = () => tied(h);
  if (has(/everything that hangs down/)) len = () => h.len === 1; if (has(/too long/)) { len = () => h.len < 3; more = more && ['wash', 'dry', 'style', 'col'].every((k) => at(k) < 0 || at(k) > at('cut')); } if (has(/gum/)) len = () => true;
  if (has(/leaves in (my|it)|tree is in my hair|full of leaves|without leaves/)) more = more && at('wash') >= 0; if (has(/straight hair/)) style = () => h.style === 'plain';
  if (has(/team is wearing red/)) more = more && (h.lips === 'red' || h.nails === 'red'), nails = () => true, lips = () => [null, 'red'].includes(h.lips) || h.nails === 'red'; if (has(/team is wearing blue/)) nails = () => h.nails === 'blue';
  if (has(/twin/)) { len = () => h.len === 1; m = new RegExp(`(${CW})`).exec(t)[1]; col = [m]; } if (has(/leaves.*summer|summer.*leaves/)) col = ['green']; if ((m = new RegExp(`(?:must be|love) (${CW})\\b(?! nails)`).exec(t))) col = [m[1]]; if (has(/hide-and-seek/)) col = NIGHT; if (has(/the sun\b/)) col = SUN; if (has(/the sea in/)) col = SEA;
  if (has(/grey/)) col = ['grey']; if (has(/red as my nose/)) col = ['red']; if ((m = /(red|blue) nails|nails (?:painted )?(red|blue)/.exec(t))) { const n = m[1] || m[2]; nails = () => h.nails === n; } if (has(/polish/)) more = more && at('nails') > at('wash'); if (has(/boring/)) more = more && at('nails') > at('col') && at('nails') < at('wait');
  if (has(/hot today|hot dryer/)) { wet = h.wet; len = () => h.wet || h.len === 1; more = more && (at('dry') < 0 || at('wash') > at('dry')); } if (has(/waves/)) style = () => h.style === 'wavy'; if (has(/my curly hair|full of curls/)) style = () => h.style === 'curly'; if (has(/two braids/)) style = () => h.style === 'braids'; if (has(/snowing/)) style = () => true;
  for (const [r, re] of [['pirate', /seas and look|my ship/], ['cat', /mice/], ['ghost', /through me/], ['clown', /laugh/], ['robot', /metal|neither eat/], ['queen', /what i say|hundred cooks/]]) if (has(re)) paint = r; if (paint === 'robot') len = () => h.len < 3; if (has(/don't wash me|water is bad|never go near water|if i got wet/)) more = more && at('wash') < 0; if (has(/climbed out of the sea/)) wet = true;
  if (has(/cover the other|lost an eye/)) prop = 'patch'; if (has(/my ears/)) prop = 'ears'; if (has(/nothing on my head|without my crown/)) prop = 'crown'; if (has(/long hair|stay long|don't make it shorter|cut my hair/) && !len) len = () => h.len === 3;
  return more && (len ? len() : h.len === 3) && (style ? style() : h.style === 'plain') && (col ? col.includes(h.col) : h.col === was) && h.wet === wet && (nails ? nails() : !h.nails) && (lips ? lips() : !h.lips) && h.paint === paint && h.prop === prop;
}
/** The same for the page of level 5: what does it say about this actor? */
function ready(page, role, h, start) {
  const cut = page.split(/(?<=[.!?]) /).filter((x) => !/^In the end/.test(x)), mine = []; let who = ''; for (const x of cut) { const m = /^The (\w+)/.exec(x); if (m) who = ROLE_OF(m[1]); if (who === role) mine.push(x); } let t = mine.join(' ').toLowerCase(), m; if (role === 'queen') t = t.replace(/, because the .*/, '.'); if (role === 'cat' && (m = /because (the .*? head)/.exec(page))) t += m[1] + ' crown on'; if (role === 'clown' || role === 'cat') t = t.replace(/used to have red hair, but/, '');
  if (h.working || h.patch || h.mess) return false; const has = (re) => re.test(t), len = has(/short/) ? 1 : 3, style = has(/braids/) ? 'braids' : has(/ponytail/) ? 'ponytail' : has(/curls/) ? 'curly' : 'plain', col = (m = new RegExp(`\\b(${CW})\\b`).exec(t)) ? m[1] : start.col, wet = has(/don't dry|still wet|hasn't dried/), paint = has(/to be a cat/) ? 'cat' : role;
  const prop = has(/\bears\b/) ? 'ears' : has(/only one good eye|must be covered/) ? 'patch' : has(/no crown|lost her crown/) ? null : has(/crown/) ? 'crown' : null; if (has(/never wash|never go near water/) && h.log.includes('wash')) return false; return h.len === len && h.style === style && h.col === col && h.wet === wet && h.paint === paint && h.prop === prop && !h.nails && !h.lips;
}
const ROLE_OF = (w) => (w.startsWith('ghost') ? 'ghost' : w), ODD = ['wash', 'dry', 'wait', 'cut:1', 'cut:2', 'style:curly', 'style:wavy', 'style:ponytail', 'style:braids', 'col:grey', 'col:green', 'col:blue', 'col:orange'], SALON = ['lips:red', 'lips:pink', 'nails:red', 'nails:blue'], STAGE = ['paint:cat', 'paint:pirate', 'paint:queen', 'paint:robot', 'prop:crown', 'prop:patch', 'prop:ears', 'prop:hat', 'prop:flower'];
/** The rules of the game and the second reader agree about anything a child may do. */
function agree(t, says, rnd, times = 60) {
  const done = play(t, t.plan); assert.equal(done.log.length, t.plan.length, `${t.id} a step that does nothing`); assert.equal(S.check(t, done), null, `${t.id} ${t.role}`); assert.ok(says(done), `${t.id} ${t.role}: ${t.text}`); for (const p of t.parts) assert.ok(t.text.toLowerCase().includes(p.mark.toLowerCase()), `"${p.mark}" is not in: ${t.text}`);
  for (let k = 0; k < t.plan.length; k++) { const h = play(t, t.plan.filter((_, i) => i !== k)); assert.equal(!S.check(t, h), says(h), `${t.id} without ${t.plan[k]}`); assert.ok(S.check(t, h), `${t.id}: ${t.plan[k]} is not needed`); }
  for (let k = 0; k < times; k++) { const jobs = [...t.plan], more = [...ODD, ...(t.stage ? STAGE : SALON)]; for (let e = 1 + Math.floor(rnd() * 3); e > 0; e--) { const a = Math.floor(rnd() * jobs.length), b = Math.floor(rnd() * jobs.length); if (rnd() < 0.4) [jobs[a], jobs[b]] = [jobs[b], jobs[a]]; else if (rnd() < 0.4) jobs.splice(a, 1); else jobs.splice(a, 0, pickOf(more, rnd)); }
    const h = play(t, jobs.filter(Boolean)), bad = S.check(t, h); assert.equal(!bad, says(h), `${t.id} ${t.role}: ${t.text}\n${jobs}\n${JSON.stringify(bad)}\n${JSON.stringify(h)}`); if (bad) goodLine(bad.line, 95); }
}
/** No way is shorter than the plan (everything is tried). */
function noShorter(t) { const K = ['wash', 'cut', 'col', 'wait', 'dry', 'style', 'lips', 'nails'], cols = [...new Set([...t.plan.filter((x) => x.startsWith('col:')), 'col:black', 'col:grey', 'col:green'])], jobs = [...ODD.slice(0, 9), ...cols, ...(t.stage ? t.plan.filter((x) => /paint|prop/.test(x)) : SALON)], key = (h) => JSON.stringify({ ...h, log: 0 }) + K.map((k) => [last(h.log, k), k]).sort((a, b) => a[0] - b[0]).map(([i, k]) => (i < 0 ? '' : k)).join(); let edge = [S.hairOf(t)]; const been = new Set(edge.map(key));
  for (let d = 1; d < t.plan.length; d++) { const next = []; for (const h of edge) for (const s of jobs) { const r = S.apply(h, s); if (r.no) continue; assert.ok(S.check(t, r.h), `${t.id} ${t.role} shorter: ${r.h.log}`); const k = key(r.h); if (!been.has(k)) { been.add(k); next.push(r.h); } } edge = next; } }
test('salon level 4: a second reader wants the same as the rules; no way is shorter; every mistake has its words', () => {
  const rnd = prng(44), list = S.FRAMES.filter((x) => x.level === 4); assert.ok(list.length >= 40);
  for (const f of list) for (let i = 0; i < 6; i++) { const t = S.makeTask(f.id, null, rnd); goodLine(t.text, 120); assert.ok(f.role || (S.SOLVED[t.scene] && t.scene), f.id); agree(t, (h) => glad(t.text, h, t.start), rnd); if (!i) noShorter(t); if (!f.role) assert.ok(!/\b(wash|cut|dry|braid my|tie)\b (?:my hair|it)\b/i.test(t.text.replace(/just washed my hair|may cut my hair/, '')), `${f.id} names the treatment: ${t.text}`); }
  const t = S.trialTask(4, null, rnd); goodLine(t.text); assert.deepEqual(t.plan, ['dry']); assert.ok(glad(t.text, play(t, t.plan), t.start)); for (const more of [['style:curly'], ['style:braids']]) assert.equal(S.check(t, play(t, [...t.plan, ...more])), null);
  for (const grade of BAND) { const p = S.plan(4, grade); assert.equal(p.length, 8); assert.ok(p[0].length >= 5 && p[1].length >= 4 && p[3].length >= 4 && p[4].length >= 3 && p[5].length === 6, JSON.stringify(p.map((x) => x.length))); assert.ok(p.flat().every((id) => { const b = S.frame(id).bands; return !b || b.includes(grade === 6 ? 'A' : 'B'); })); }
});
test('salon level 5: one page, four actors: a second reader agrees; the accident can always be put right; one last line is right', () => {
  const rnd = prng(55); for (const n of S.NIGHTS) for (let i = 0; i < 8; i++) {
    const q = S.makeNight(n.id, rnd), words = q.text.split(' ').length; assert.ok(words >= 45 && words <= 60, `${n.id} ${words} words`); for (const x of q.text.split(/(?<=[.!?]) /)) goodLine(x, 130); assert.equal(q.cast.length, 4); assert.equal(new Set(q.cast.map((a) => a.role)).size, 4);
    for (const a of q.cast) { agree(a.task, (h) => ready(q.text, a.role, h, a.task.start), rnd, 40); if (!i) noShorter(a.task); for (const p of a.task.parts) assert.ok(S.sentenceOf(q.text, p.mark), p.mark); }
    let can = 0; for (const a of q.cast) for (const k of S.ACCIDENTS) if (S.canHappen(k.id, a.task)) { can += 1; const done = play(a.task, a.task.plan), r = S.accident(k.id, a.task, done); assert.ok(S.check(a.task, r.h), 'something is wrong now'); goodLine(k.text(a.role)); const back = r.plan.reduce((h, s) => S.apply(h, s).h, r.h); assert.equal(S.check(a.task, back), null, `${n.id} ${a.role} ${k.id}`); }
    assert.ok(can >= 4, `${n.id}: trouble for ${can}`); assert.equal(q.says.length, 3); assert.equal(q.says.filter((x) => x === q.end).length, 1); for (const l of [...q.says, q.after[1], ...q.play.map((x) => x[1].replace(/…$/, '.').replace('…', ',')), S.forgotLine(q.cast[0].role)]) goodLine(l, 90); assert.equal(q.play.length, 4);
    assert.notEqual(q.add[0], q.more[0]); for (const add of [q.add, q.more]) { q.add = add; const [role, prop, line] = add, a = q.cast.find((x) => x.role === role), was = play(a.task, a.task.plan), put = S.apply(was, 'prop:' + prop).h; goodLine(line, 90); assert.ok(!was.prop, `${n.id} the ${role} has a prop already`); assert.equal(S.addedFault(q, role, put, was), ''); for (const x of S.TOOLS.find((y) => y.id === 'prop').items) if (x[0] !== 'prop:' + prop) goodLine(S.addedFault(q, role, S.apply(was, x[0]).h, was)); goodLine(S.addedFault(q, role, S.apply(put, 'wash').h, was)); for (const o of q.cast) if (o !== a) goodLine(S.addedFault(q, o.role, play(o.task, o.task.plan), was)); }
  }
  for (const grade of BAND) assert.equal(S.nightsFor(grade).length, 3); for (const x of ['door', 'wear', 'open', 'wrong', 'bravo']) goodLine(S.STAGE_SAYS[x].replace('…', '')); const t = S.trialNight(); assert.equal(t.cast.length, 1); agree(t.cast[0].task, (h) => ready(t.text, 'cat', h, t.cast[0].task.start), rnd, 30);
});

// ---- players of levels 4 and 5. child: reads well, but one time in seven she forgets a step or takes a wrong one
function slip(plan, rnd) { const l = [...plan]; if (rnd() < 0.5 && l.length > 1) l.splice(Math.floor(rnd() * l.length), 1); else l.splice(Math.floor(rnd() * (l.length + 1)), 0, pickOf(['style:curly', 'cut:1', 'wash'], rnd)); return l; }
function halfLate(t, rnd, words) {
  const text = t.level === 5 ? (t.text.match(new RegExp(`[^.!?]*\\b${t.role}\\b[^.!?]*[.!?]`, 'i')) || [''])[0] : t.text, out = halfSteps(text, null, rnd, words).filter((s) => !t.stage || !/^(lips|nails)/.test(s)); const low = text.toLowerCase(); if (/leaves|gum/.test(low) && !out.includes('wash')) out.push('wash', 'dry'); if (!t.stage) return out.length ? out : [pickOf(['wash', 'cut:1', 'style:ponytail', 'nails:red'], rnd)];
  out.push('paint:' + (t.level === 5 || low.includes(t.role) ? t.role : pickOf(S.ROLES, rnd))); if (/crown/.test(low)) out.push('prop:crown'); else if (/ears/.test(low)) out.push('prop:ears'); else if (/\beye/.test(low)) out.push('prop:' + pickOf(['patch', 'glasses'], rnd)); return out;
}
function late(name, rnd, o, how = 'keys', each = null) {
  const g = deepGame(rnd, o), H = hands(g, how), words = rnd() < 0.5, enter = () => (how === 'finger' ? g.click(280, 470) : g.key('Enter')); let time = 0, guard = 0, met = 0, read = 0; const wait = (s) => { time += s; run(g, s, 0.1); };
  while (!g.over && guard++ < 500) {
    if (name === 'still') { run(g, 5); if (guard > 60) break; continue; } run(g, 0.1); if (g.over) break; if (each) each(g); const think = name === 'child' || name === 'reader';
    if (g.door || g.page || g.news) { if (g.news && !met) met = 1; wait(g.page && think ? (read++ ? 9 : g.night.text.split(' ').length * 0.55) : 4); enter(); run(g, 0.3); continue; }
    if (g.play) { const p = g.play; if (p.beats[p.k].kind !== 'ask') { wait(1 + p.line.split(' ').length * 0.45); if (g.play && g.play.beats[g.play.k] && g.play.beats[g.play.k].kind !== 'ask') enter(); continue; } wait(7); const says = g.script.says, i = think && rnd() < 0.93 ? says.indexOf(g.script.end) : Math.floor(rnd() * 3); if (how === 'finger') g.click(...mid(NIGHT_AT.say(i))); else g.key('Digit' + (i + 1)); continue; }
    if (g.added && !g.shown && g.phase === 'work') { H.settle(); const [role, prop] = g.script.add; if (think) wait(10); const i = think ? g.cast.findIndex((a) => a.role === role) : Math.floor(rnd() * 4), it = think ? prop : pickOf(['crown', 'patch', 'ears', 'glasses', 'flower', 'hat'], rnd); if (i !== g.cur) { if (how === 'finger') g.click(...mid(NIGHT_AT.actor(i))); else { let q = 0; while (g.cur !== i && q++ < 4) g.key('ArrowDown'); } } H.step('prop:' + it); H.mirror(); run(g, 0.1); continue; }
    H.settle(); if (g.over) break; if (g.shown) { wait(g.shown.ok ? 2.6 : 6); if (g.shown) enter(); run(g, 0.7); continue; } if (g.phase !== 'work' || !g.task) continue;
    if (name === 'random') { for (let i = 0; i < 6; i++) { g.key(pickOf(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Space', 'Enter', 'ArrowRight', 'ArrowDown', 'Backspace'], rnd)); run(g, 0.4); } continue; }
    if (g.tries) { if (name === 'blind') { H.step(pickOf(['dry', 'wash', 'cut:1', 'style:curly'], rnd)); H.mirror(); run(g, 0.1); continue; } if (think) wait(8); for (const s of g.task.plan) { const k = kind(s); if ((k === 'cut' && g.h.len <= (s === 'cut:2' ? 1 : 2)) || ((k === 'paint' || k === 'prop') && g.h[k] === s.split(':')[1])) continue; H.step(s); if (think) wait(1.5); } for (const k of ['prop', 'paint']) if (g.h[k] && !g.task.plan.includes(`${k}:${g.h[k]}`)) H.step(`${k}:${g.h[k]}`); H.mirror(); run(g, 0.1); continue; }
    if (think) wait(g.level === 5 ? 13 : 3 + g.task.text.split(' ').length * 0.7 + 3); const plan = g.task.plan, list = name === 'reader' ? plan : name === 'child' ? (rnd() < 1 / 7 ? slip(plan, rnd) : plan) : name === 'half' ? halfLate(g.task, rnd, words) : [...(rnd() < 0.6 ? ['wash', 'dry'] : []), ...(rnd() < 0.4 ? [pickOf(['cut:1', 'cut:2'], rnd)] : []), ...(rnd() < 0.4 ? ['col:' + pickOf(S.ASKED, rnd), 'wait', 'dry'] : []), ...(rnd() < 0.6 ? [pickOf(['style:curly', 'style:wavy', 'style:ponytail', 'style:braids'], rnd)] : []), ...(g.theatre ? ['paint:' + (g.level === 5 ? g.task.role : pickOf(S.ROLES, rnd)), ...(rnd() < 0.6 ? ['prop:' + pickOf(['crown', 'patch', 'ears', 'hat'], rnd)] : [])] : rnd() < 0.3 ? [pickOf(SALON, rnd)] : [])];
    for (const s of list) { H.step(s); if (think) wait(kind(s) === 'wait' ? 1.7 : 2.6); } H.settle(); if (!g.steps) H.step('wash'); H.mirror(); run(g, 0.1);
  }
  run(g, 0.2); assert.ok(g.right <= g.total && g.firsts <= g.total && g.n <= g.total, `${g.right} of ${g.total}`); return { g, time, met, ...(g.result || { goal: false, clean: false, skill: false }), score: g.score };
}
const LATE = +process.env.VISITS || 120;
for (const level of [4, 5]) for (const grade of BAND) test(`salon level ${level}, grade ${grade}: only a reader gets the stars, a careful child reaches the goal`, () => {
  let time = 0, runs = 0, met = 0; const rates = bots((name, rnd) => { const r = late(name, rnd, { level, grade }); if (name === 'reader') { time += r.time; runs += 1; met += r.met; } return r; }, LATE), rnd = prng(level * grade); let good = 0, slow = 0; for (let i = 0; i < LATE; i++) { const r = late('child', rnd, { level, grade }); good += r.goal ? 1 : 0; slow += r.time; }
  if (process.env.SHOW && level === 5) { const per = {}, r2 = prng(5); for (let i = 0; i < 200; i++) { const { g } = late('half', r2, { level, grade }); for (const a of g.cast) { const v = per[g.script.id + a.role] || (per[g.script.id + a.role] = [0, 0]); v[0] += a.ok && a.task && g.firsts ? 1 : 0; v[1] += 1; } } console.log(JSON.stringify(per)); }
  if (process.env.SHOW) console.log(level, grade, Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(0)}/${(v.skill * 100).toFixed(1)}`).join('  '), `reader ${(time / runs).toFixed(0)} s, child ${(100 * good / LATE).toFixed(0)}% ${(slow / LATE).toFixed(0)} s, accident ${(100 * met / runs).toFixed(0)}%`);
  assert.deepEqual(botFaults(rates, LATE < 500 ? { random: [0, 0.04], blind: [0, 0.07], half: [0, 0.32], reader: [0.93, 1] } : {}), []); assert.ok(rates.half.skill < 0.12); assert.ok(good / LATE >= (LATE < 500 ? 0.8 : 0.85), `a careful child ${good / LATE}`); assert.ok(time / runs > 180 && slow / LATE < 480, `${time / runs} s`); if (level === 5) assert.equal(met, runs, 'every reader meets the accident');
});
for (const level of [4, 5]) test(`salon level ${level}: a whole visit with keys, and with a finger only; every picture can be drawn`, () => {
  for (const how of ['keys', 'finger']) for (const grade of BAND) for (const seed of [1, 2, 3]) {
    let t = 1; const said = new Set(), r = late('reader', prng(level * 90 + grade + seed * 7), { level, grade, first: seed === 1 }, how, (g) => { t += 0.3; for (const s of frame(g, t)) said.add(s); assert.ok(g.info().length < 24, g.info()); }), g = r.g;
    assert.ok(r.goal && r.skill, `${how} ${JSON.stringify(g.result)} ${g.firsts}`); if (r.clean) assert.equal(g.score, level === 4 ? 480 : 240); assert.equal(g.firsts, S.customersOf(level)); for (const s of frame(g, 90)) said.add(s); assert.equal(g.done(), null); run(g, 1.9); if (how === 'keys') g.key('Enter'); else g.click(280, 280); const d = g.done();
    assert.equal(d.id, 'salon'); assert.equal(d.asked, S.customersOf(level)); assert.equal(d.right, d.asked); assert.equal(d.study, 'reading'); assert.equal(d.seen.length, level === 4 ? 8 : 1); goodLine(d.text); for (const w of level === 4 ? ['Somebody is at the door!', 'The make-up room', 'Actor 8'] : ['Trouble at the stage door!', 'One more line!', 'The new line:', 'The page', 'Bravo! Bravo!']) assert.ok(said.has(w), `${w} | ${[...said].join('|')}`);
  }
});
/** Closes whatever card is open. */
const shutAll = (g) => { for (let i = 0; i < 9 && (g.page || g.news || g.door || g.shown); i++) { run(g, 3); g.key('Enter'); run(g, 0.4); } };
test('salon level 4: a wrong idea shows a wrong day, one repair; the theatre, water and the painted face; nobody comes back once the theatre is open', () => {
  const g = deepGame(prng(7), { level: 4, grade: 6 }), H = hands(g, 'keys'); H.settle(); const own = g.task; H.step('lips:pink'); H.mirror(); assert.ok(g.shown && !g.shown.ok && !g.shown.last); frame(g, 3); g.key('Enter'); assert.ok(g.shown, 'too early'); run(g, 3); g.key('Enter'); run(g, 0.6); assert.equal(g.task, own); assert.equal(g.open, '');
  H.step('lips:pink'); for (const s of own.plan) H.step(s); H.mirror(); assert.ok(g.shown.ok && g.firsts === 0 && g.score === S.PAY.mended && g.neat === 0, g.shown.line); assert.equal(g.shown.line, S.SOLVED[own.scene]); frame(g, 5); shutAll(g);
  while (!g.door) { H.settle(); if (g.door) break; for (const s of g.task.plan) H.step(s); H.mirror(); run(g, 3); g.key('Enter'); run(g, 0.7); } assert.equal(g.n, 5); assert.equal(g.tools.length, 6); frame(g, 7); const said = g.line; g.hear(); assert.equal(g.line, said); run(g, 1); g.key('Enter'); assert.equal(g.tools.length, 7); assert.ok(g.theatre && g.door); frame(g, 8); g.key('Enter'); assert.ok(g.door, 'a double press does not jump over the new tools'); run(g, 1); g.key('Space'); H.settle(); assert.equal(g.door, null); assert.ok(g.task.stage);
  g.task = S.makeTask('r3', null, prng(1)); g.h = S.hairOf(g.task); H.step('wash'); H.step('dry'); H.mirror(); assert.ok(!g.shown && /colour|grey|Paint my face/.test(g.talk) || g.shown, g.talk); shutAll(g);
  // an actor without a painted face: the first time in a visit she only says so; a face that the water took off is a mistake
  const a = deepGame(prng(9), { level: 4, grade: 6 }), A = hands(a, 'keys'); A.settle(); a.theatre = true; a.tools = S.toolsOf(4, true); a.task = S.makeTask('r6', null, prng(1)); a.h = S.hairOf(a.task); A.step('prop:crown'); A.mirror(); assert.ok(!a.shown && /Paint my face/.test(a.talk) && a.tries === 0); A.mirror(); assert.ok(a.shown && !a.shown.ok);
  const t = S.makeTask('r3', null, prng(2)); assert.match(S.check(t, play(t, ['paint:ghost', ...t.plan.slice(0, -1)])).line, /washed my face off/);
  // two mistakes in the salon: that customer comes back before the theatre opens
  const c = deepGame(prng(5), { level: 4, grade: 8 }), C = hands(c, 'keys'); C.settle(); const id = c.task.id; for (let k = 0; k < 2 && !(c.shown && c.shown.last); k++) { run(c, 9); C.step(k ? 'lips:pink' : 'nails:' + (id === 'o4' ? 'red' : 'blue')); C.mirror(); } assert.ok(c.shown.last && !c.shown.ok); assert.ok(frame(c, 4).includes("Ruby's way:")); shutAll(c); let back = false; while (!c.door) { C.settle(); if (c.door) break; if (c.step.kind === 'extra') { back = c.task.id === id; } for (const s of c.task.plan) C.step(s); C.mirror(); run(c, 3); c.key('Enter'); run(c, 0.7); } assert.ok(back, 'she comes back');
});
test('salon level 5: the page as often as wanted, actors in any order, a mistake, the accident, a failed actor, the last line twice', () => {
  const g = deepGame(prng(12), { level: 5, grade: 6 }), H = hands(g, 'keys'), look = () => { H.settle(); H.mirror(); }; assert.ok(g.page); frame(g, 0); run(g, 0.3); g.key('Enter'); assert.ok(g.page, 'too early'); run(g, 0.6); frame(g, 1); g.key('Digit1'); assert.equal(g.steps, 0); g.key('Enter'); assert.equal(g.page, false); assert.equal(g.steps, 0, 'Enter only closed the page');
  for (let i = 0; i < 5; i++) { run(g, 0.3); g.hear(); assert.ok(g.page); run(g, 0.7); g.click(280, 300); assert.equal(g.page, false); }
  run(g, 0.3); const first = g.cur; g.key('ArrowDown'); assert.equal(g.cur, first + 1); H.step('style:wavy'); H.settle(); g.key('ArrowUp'); assert.equal(g.cur, first); assert.equal(g.steps, 0); assert.equal(g.h.style, 'plain'); g.click(...mid(NIGHT_AT.actor(first + 1))); assert.equal(g.h.style, 'wavy', 'she keeps what was done'); assert.equal(g.steps, 1); frame(g, 2);
  H.step('prop:flower'); look(); if (!g.shown) { H.step(g.task.plan.find((s) => s.startsWith('paint'))); look(); } assert.ok(g.shown && !g.shown.ok); goodLine(g.shown.line, 95); frame(g, 3); run(g, 3); g.key('Enter'); run(g, 0.5); assert.ok(!g.shown && g.bad); frame(g, 4); g.hear(); run(g, 0.7); frame(g, 5); g.key('Space'); run(g, 0.3); H.step('cut:2'); H.step('wash'); look(); if (!g.shown) look(); assert.ok(g.shown.last && !g.shown.ok); const gone = g.cur; shutAll(g); assert.equal(g.cast[gone].state, 'no'); assert.notEqual(g.cur, gone); g.click(...mid(NIGHT_AT.actor(gone))); assert.notEqual(g.cur, gone, 'finished');
  const past = () => { run(g, 3); if (g.shown) g.key('Enter'); run(g, 0.6); }; let news = 0, guard = 0; while (!g.added && guard++ < 60) { if (g.news) { if (g.news.kind === 'line') break; news += 1; const { i } = g.news; frame(g, 6); assert.equal(g.cast[i].state, ''); shutAll(g); assert.equal(g.cur, i); const n = g.n, p = g.pts; for (const s of g.task.plan) H.step(s); look(); assert.ok(g.shown.ok, g.shown.line); assert.equal(g.n, n, 'not counted twice'); assert.equal(g.pts, p + S.PAY.rescue); past(); continue; } for (const s of g.task.plan) H.step(s); look(); assert.ok(g.shown.ok, `${g.shown.line} ${g.cast[g.cur].role} ${g.h.log} ${g.task.plan}`); past(); }
  assert.equal(news, 1, `${guard} ${g.script.id}`); assert.ok(g.news && g.added); frame(g, 8); const [role, prop, line1] = g.script.add, other = g.cast.findIndex((a) => a.role !== role); shutAll(g); assert.equal(g.line, g.script.add[2]); g.hear(); run(g, 1); frame(g, 9); g.key('Enter'); run(g, 0.4); assert.ok(g.night.text.includes(g.script.add[2] + ' In the end,')); g.click(...mid(NIGHT_AT.actor(other))); if (g.cur !== other) g.key('ArrowDown'); const before = g.h, pts = g.pts; H.step('prop:' + prop); look(); if (g.shown.ok) assert.fail('not her'); assert.match(g.shown.line, /isn't about me/); assert.equal(g.h.prop, before.prop); shutAll(g); run(g, 0.5); const who = g.cast.findIndex((a) => a.role === role); if (g.cur !== who) g.click(...mid(NIGHT_AT.actor(who))); H.step('prop:' + prop); look(); assert.ok(g.shown.ok, `${g.shown.line} ${g.script.add} ${g.cast[g.cur].role} ${g.h.prop} ${g.h.log} ${g.added.tries}`); assert.equal(g.pts, pts + S.PAY.rescue); frame(g, 9); shutAll(g); run(g, 0.2);
  assert.equal(g.added.round, 2); assert.notEqual(g.script.add[0], role); assert.ok(!g.play); run(g, 0.5); assert.ok(g.night.text.includes(line1) && g.night.text.includes(g.script.add[2])); const two = g.cast.findIndex((a) => a.role === g.script.add[0]), keep = g.cast[who].h.prop; for (let k = 0; k < 2; k++) { if (g.cur !== two) g.click(...mid(NIGHT_AT.actor(two))); run(g, 0.3); H.step('col:grey'); look(); assert.ok(!g.shown.ok); shutAll(g); run(g, 0.4); } assert.ok(g.play, 'two mistakes: Ruby does it, and the curtain opens'); assert.equal(g.cast[two].h.prop, g.script.add[1]); assert.equal(g.cast[who].h.prop, keep);
  guard = 0; const seen = new Set(); while (g.play.beats[g.play.k].kind !== 'ask' && guard++ < 99) { for (const s of frame(g, 10 + guard)) seen.add(s); run(g, 1); if (g.play.beats[g.play.k].kind !== 'ask') g.key('Enter'); } assert.ok([...seen].some((s) => /I really am|Don't laugh/.test(s)), 'the failed actor makes a joke'); run(g, 60); assert.equal(g.play.beats[g.play.k].kind, 'ask', 'the last line waits for the child');
  g.hear(); assert.ok(g.page); run(g, 1); assert.ok(frame(g, 40).includes('Back to the stage')); g.key('Enter'); run(g, 0.7); const says = g.script.says, bad = says.findIndex((x) => x !== g.script.end); g.key('Digit' + (bad + 1)); run(g, 0.7); assert.ok(frame(g, 41).some((s) => /That's not how/.test(s))); g.key('Digit' + (bad + 1)); assert.equal(g.play.beats[g.play.k].kind, 'ask'); g.key('Digit' + (says.indexOf(g.script.end) + 1)); assert.equal(g.lineOk, false); run(g, 80); assert.ok(g.over); assert.equal(g.result.goal, true); assert.equal(g.result.clean, false); frame(g, 60); run(g, 9); const d = g.done(); assert.equal(d.right, 3); assert.deepEqual(d.miss, d.seen);
});
test('salon: a save with three levels opens the fourth and then the fifth; the helper takes the third star; places to press', () => {
  const p = { mini: { best: { salon: 300 }, lv: { salon: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [400, 330, 250], seen: ['a1'], miss: [], tries: 5 } } } }, st = lvOf(p, 'salon', 5); assert.equal(st.top, 4, 'one star in level 3 opens level 4'); assert.deepEqual(st.stars, [3, 2, 1, 0, 0]); assert.deepEqual(st.got.slice(0, 3), [7, 3, 1]);
  for (const level of [4, 5]) { const { g } = late('reader', prng(level), { level, st: lvOf(p, 'salon', 5) }); run(g, 9); finish(p, 'salon', 5, level, g.done()); assert.equal(lvOf(p, 'salon', 5).top, 5); } assert.deepEqual(lvOf(p, 'salon', 5).stars.slice(0, 3), [3, 2, 1]); assert.ok(lvOf(p, 'salon', 5).stars[4] >= 2);
  const again = deepGame(prng(1), { level: 5, st: lvOf(p, 'salon', 5) }); assert.ok(!lvOf(p, 'salon', 5).seen.includes(again.script.id), 'another play the second time');
  for (const level of [4, 5]) { const { g, goal, skill } = late('reader', prng(3), { level, helper: true }); assert.ok(goal && !skill && g.result.helper); }
  for (let i = 0; i < 7; i++) assert.ok(AT.tool(i, 7).w >= 44); for (const b of [NIGHT_AT.page, NIGHT_AT.page2, ...[0, 1, 2, 3].map(NIGHT_AT.actor), ...[0, 1, 2].map(NIGHT_AT.say), ...[0, 1, 2, 3, 4, 5].map((i) => AT.item(i, 6))]) assert.ok(b.w >= 44 && b.h >= 44, JSON.stringify(b));
});

test('salon: a cool head can be wet or short, the night hides every dark colour, a closed message opens no tool, a shaky finger is one step', () => {
  const after = (id, steps) => { const t = S.makeTask(id, null, prng(4)); let h = S.hairOf(t); for (const s of steps) h = S.apply(h, s).h || h; return !S.check(t, h); };
  for (const id of ['n10', 'o10']) {
    assert.ok(after(id, ['wash']), id); assert.ok(after(id, ['cut:2']), id + ' short'); assert.ok(after(id, ['wash', 'dry', 'wash']), id);
    assert.ok(!after(id, []), id); assert.ok(!after(id, ['wash', 'dry']), id); assert.ok(!after(id, ['cut:2', 'wash', 'dry']), id);
  }
  for (const id of ['n11', 'o9']) for (const [col, ok] of [['black', 1], ['blue', 1], ['green', 1], ['orange', 0], ['pink', 0], ['red', 0]]) assert.equal(!!after(id, ['wash', 'col:' + col, 'wait', 'dry']), !!ok, id + col);
  const ready = (level) => { const g = deepGame(prng(3), { level, grade: 6 }); for (let i = 0; i < 200 && !(g.phase === 'work' && !g.shown && g.calm <= 0 && g.task); i++) run(g, 0.1); return g; };
  // the message closes by itself, and a late Enter comes right after it
  const g = ready(4); g.key('Digit1'); run(g, 2); g.key('Space'); run(g, 3); assert.ok(!g.shown, 'wet hair: a word first'); g.key('Space'); assert.ok(g.shown); for (let i = 0; i < 400 && g.shown; i++) run(g, 0.05); assert.ok(!g.shown);
  g.key('Enter'); run(g, 0.7); g.key('Enter'); run(g, 0.3); assert.equal(g.open, '');
  for (const [keys, log] of [[['Digit1', 'Digit1'], 'wash'], [['Digit1', 'Digit3'], 'wash,dry']]) { const k = ready(4); for (const c of keys) { k.key(c); run(k, 0.1); } run(k, 3); assert.equal(k.h.log.join(), log); }
  const f = ready(4), tap = AT.tool(0, f.tools.length); f.click(tap.x + 30, tap.y + 30); run(f, 0.1); f.click(tap.x + 31, tap.y + 30); run(f, 3); assert.equal(f.h.log.join(), 'wash');
  const old = ready(1); old.key('Digit1'); run(old, 0.1); old.key('Digit3'); run(old, 3); assert.equal(old.h.log.join(), 'wash', 'level 1 as it was');
});
