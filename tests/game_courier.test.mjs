// Night Mail with levels (core/deep/courier.js, ui/deep/courier.js): node --test tests/game_courier.test.mjs
// 1 the texts and the table letter x window, checked by a second reader; 2 the streets; 3 players made of rules on the real board; 4 the drive; 5 the board with
// keys and with a finger, with mistakes; 6 leaving, helper, old saves. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/courier.js';
import { deepGame, MAP } from '../src/ui/deep/courier.js';
import { AT, IDEAS } from '../src/ui/deep/courier_art.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { withLevel, HEAR_HIT, levelMap } from '../src/ui/levels.js';
import { Arcade } from '../src/ui/arcade.js';
import * as K from '../src/ui/art/kit.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const N = +process.env.VISITS || 260, BANDS = ['A', 'B'], GRADES = [6, 8], LV = [1, 2, 3];
const lvl = (level, grade = 6, o = {}) => ({ id: 'lantern_courier', level, grade, rows: S.LEVELS, st: lvOf({}, 'lantern_courier', 3), helper: false, first: false, ...o });
const sets = (level, band) => (level === 1 ? S.ONE[band] : level === 3 ? S.TONE[band] : [...S.DUO[band], ...S.SOLO[band]]).map((x) => S.unfold(level, band, x));

test('courier: the rows, the helper, the map, the names', () => {
  goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length <= 130); assert.equal(IDEAS.length, 3); assert.equal(MAP.title, '✉ Night Mail');
  for (const open of [0, 3]) { const st = lvOf(open ? { mini: { lv: { lantern_courier: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [170, 150, 140] } } } } : {}, 'lantern_courier', 3), m = levelMap(S.LEVELS, st, { ...MAP, name: 'Postie' }); frame(m, 1); assert.ok(m.info()); }
});
for (const level of LV) test(`courier level ${level}: every sentence is good English of known words and stands in its card`, () => {
  const { ctx } = fakeCanvas(), stands = (s, w, h, max) => { const f = K.fit(ctx, s, w, h, max, 15); assert.ok(f.lines.length * 15 * 1.24 <= h + 1 || f.px > 15, `too long for its card: ${s}`); };
  for (const band of BANDS) for (const u of sets(level, band)) {
    for (const w of u.wins) { goodLine(w.text, 66); goodLine(w.glad, 60); if (w.joy) goodLine(w.joy, 60); assert.ok(w.text.includes(w.mark), w.mark); if (w.gist) goodLine(w.gist + '.', 50); stands(w.text, 154, w.role ? 77 : 90, 17); assert.ok(w.vi.length <= 175, w.vi); }
    for (const n of [...u.notes, ...(u.lure ? [u.lure] : [])]) { goodLine(n.text, 58); stands(n.text, 208, 56, 17); if (n.mark) assert.ok(n.text.includes(n.mark), n.mark); assert.ok(n.text.toLowerCase().includes(n.say.split(' … ')[0].toLowerCase()), `${n.say} | ${n.text}`); }
    if (level !== 3 && u.lure) assert.ok(u.lure.text.toLowerCase().includes(u.wins[0].echo.toLowerCase()), u.lure.text);
    for (const p of u.x.write || []) { assert.equal(p.length, 2); assert.notEqual(p[0], p[1]); for (const q of p) assert.ok(K.fit(ctx, q, 230, 33, 18, 15).lines.length === 1, q); } if (u.x.write) assert.equal(u.x.write.map((p) => p[0]).join(' '), u.x.note);
  }
  const s = S.trialStreet(level, prng(3)); for (const w of s.wins) { goodLine(w.text, 60); goodLine(w.glad, 50); } for (const n of s.bag) goodLine(n.text, 50);
});
// ---------------------------------------------------------------- the table letter x window. The second reader knows only the text: what KIND of thing is said at the window, and what
// the letter does with it. Two windows of one street are never both open to one letter unless the letter is the one for two homes.
const KIND = [['sorry', /sorry|I'm afraid I've lost|shouldn't have shouted|was supposed to|I feel terrible/], ['thanks', /^Thank|^Thanks|can't thank you|advice was great|best chocolate cake/], ['news', /I won|I didn't pass|bad cold|ninety years old|passed my piano|is moving to|toothache|chosen me/], ['ask', /\?/], ['offer', /If you like|Let me show/], ['plan', /Let's|having a barbecue|How about/], ['help', /stopped working|can't decide/]];
const DOES = { sorry: /Never mind|all right|That's OK|Don't worry about|forget it|small mark/, thanks: /welcome|No problem! I like|glad|pleasure|Don't mention/, news: /Congratulations|Don't worry\. You can|Oh dear|happy birthday|Well done|must be sad|dentist|How exciting/, need: /./ };
test('courier level 1: the kind of the letter agrees with the kind of the window, for its own window and never for another one of the street', () => {
  for (const band of BANDS) for (const x of S.ONE[band]) { const kind = KIND.find(([, re]) => re.test(x.text))[0], own = ['sorry', 'thanks', 'news'].includes(x.grp); if (own) { assert.equal(kind, x.grp, x.text); assert.match(x.note, DOES[x.grp], x.note); } else assert.ok(!DOES.thanks.test(x.note) || /welcome/.test(x.note) === false, x.note); }
});
// read by hand a second time (23/12): the pairs at which the second reader stopped; each of them is kept apart or was judged a clear no
const DOUBT = { A1: ['s1 t3', 's2 n2', 's3 n2', 's1 o2', 's4 n3', 'h1 t4', 'p1 n4', 'o3 p2'], B1: ['p1 t4', 'p4 o4', 'o1 t1', 's1 h2', 'n1 t3', 'h1 o4', 'p3 h1'], A2: ['c1 c11', 'd5 c6', 'd6 c1', 'd5 c5', 'd6 c10', 'd7 c7', 'c2 c11', 'c6 c10', 'd3 c2', 'c1 c7'], B2: ['c2 c3', 'c8 c10', 'd1 c7', 'c2 c10', 'c1 c10', 'd7 c3', 'c6 c7', 'd4 c12'], A3: ['m10 m2', 'm10 m3', 'm12 m8', 'm9 m7', 'm11 m3', 'm1 m2', 'm4 m5', 'm3 m6'], B3: ['m9 m4', 'm9 m5', 'm11 m4', 'm11 m2', 'm12 m1', 'm1 m2', 'm4 m3', 'm5 m7'] };
test('courier: the doubtful pairs of the second reading never meet; the word a letter shares with a wrong window is only in the stray letters', () => {
  for (const [k, l] of Object.entries(DOUBT)) for (const p of l) assert.ok(S.APARTS[k](...p.split(' ')), `${k} ${p}`);
  // yes/no: a question that wants a choice, a place or a person is not answered by a letter that begins with yes or no in the same street, except its own
  for (const level of LV) for (const band of BANDS) { let n = 0; for (let s = 0; s < 300; s++) for (const q of S.makeStreets(level, band === 'A' ? 6 : 8, null, prng(s * 7 + level))) { const all = q.turn ? [...q.wins, q.turn.win] : q.wins, far = S.APARTS[band + level]; for (const a of all) for (const b of all) if (a !== b && (a.duo || a.key) && level !== 3) { const A = a.duo || a.key, C = b.duo || b.key; if (A !== C) { assert.ok(!far(A, C), `${A} ${C}`); n++; } } } assert.ok(level === 3 || n > 1000); }
});
for (const level of LV) test(`courier level ${level}: the streets: four windows, five letters, exactly the letters that are planned`, () => {
  for (const grade of GRADES) for (const helper of [false, true]) { const st = lvOf({}, 'lantern_courier', 3); for (let i = 0; i < 250; i++) {
    const two = S.makeStreets(level, grade, st, prng(i * 13 + level * 7 + grade), { helper }), lines = []; assert.equal(two.length, 2); assert.equal(new Set(two.flatMap((s) => s.wins.map((w) => w.road))).size, 8);
    for (const s of two) {
      assert.equal(s.wins.length, 4); assert.equal(new Set(s.wins.map((w) => w.who[0])).size, 4); assert.equal(new Set(s.bag.map((n) => n.key)).size, s.bag.length); assert.equal(s.bag.length, s.turn || !helper ? 5 : 4); lines.push(...s.wins.map((w) => w.text), ...(s.turn ? [s.turn.win.text] : []));
      const hits = s.wins.map((w) => s.bag.filter((n) => w.fits.includes(n.key)).length), spare = s.bag.filter((n) => !s.wins.some((w) => w.fits.includes(n.key)));
      if (level === 2) { assert.deepEqual([...hits].sort(), [1, 1, 1, 2]); assert.equal(s.bag.filter((n) => n.two).length, 1); assert.equal(s.wins.filter((w) => w.duo).length, 2); } else assert.deepEqual(hits, [1, 1, 1, 1]);
      assert.equal(spare.length, s.turn || !helper ? 1 : 0); if (s.turn) assert.deepEqual(s.turn.win.fits, [spare[0].key]); if (level === 3) { assert.equal(s.wins.filter((w) => w.tone === 'f').length, 2); assert.equal(s.dark, s.n === 1); if (spare[0]) assert.ok(spare[0].rude); }
      if (level === 1) { assert.equal(!!s.lost, s.n === 1); if (s.lost) { assert.equal(s.lost.pieces.length, 3); assert.equal(S.textOf(s.lost), null); s.lost.chosen = [...s.lost.right]; assert.equal(S.textOf(s.lost), s.lost.text); } }
    }
    assert.equal(new Set(lines).size, lines.length, 'the same line twice in a visit');
  } }
});
test('courier: every wrong letter gets a line of the person and one reason', () => {
  let long = ''; for (const level of LV) for (const grade of GRADES) for (let i = 0; i < 200; i++) for (const s of S.makeStreets(level, grade, null, prng(i * 31 + level))) for (const w of s.wins) for (const n of s.bag) {
    if (n.lost) n.chosen = n.right.map((p, k) => (k === i % 3 ? n.pieces[k].find((q) => q !== p) : p)); if (S.fits(w, n)) continue; const r = S.puzzled(w, n, grade); if (!n.lost) goodLine(r.en.replace(/^.*?, and you say "(.*)"\?$/, 'And you say "$1"?'), 120); assert.ok(r.vi.length > 12 && r.vi.length <= 190, `${r.vi.length} ${r.vi}`); assert.ok(!/undefined|null/.test(r.en + r.vi)); if (r.mark) assert.ok(w.text.includes(r.mark), r.mark); if (r.en.length > long.length) long = r.en;
    const right = s.bag.find((x) => w.fits.includes(x.key)); if (right && !n.lost) assert.ok(!r.vi.includes(right.text) && !r.en.includes(right.text), 'the answer for free: ' + r.vi);
  } assert.ok(long.length <= 135, `${long.length} ${long}`);
});

// ---------------------------------------------------------------- players made of rules, on the real board. The drive is cut short here; it has its own test.
const words = (s) => new Set(s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(' ').filter((w) => w.length > 3 || ['cat', 'dog', 'cup', 'bag', 'tea'].includes(w))), same = (a, b) => { const A = words(a), B = words(b); let n = 0; for (const x of A) if ([...B].some((y) => x === y || (x.length > 4 && y.length > 4 && x.slice(0, 5) === y.slice(0, 5)))) n++; return n; };
const waits = (g) => g.wins.map((w, i) => i).filter((i) => (g.second ? g.wins[i].state === 'again' : !g.wins[i].state)), pick = (l, r) => l[Math.floor(r() * l.length) % l.length];
/** Which window and which letter? plan: keeps the letter for two homes. */
function wise(g, plan = true, order = waits(g)) { let best = null; for (const i of order) { const w = g.wins[i], l = g.bag.map((n, k) => k).filter((k) => w.fits.includes(g.bag[k].key)); if (!l.length) continue; const k = l.find((q) => !g.bag[q].two) ?? l[0]; if (!plan) return [i, l[0]]; if (!g.bag[k].two || l.length === 1) { const risky = g.bag[k].two && w.fits.length > 1; if (!risky) return [i, k]; best = best || [i, k]; } } return best; }
const PLAYER = {
  random: (g, r) => [pick(waits(g), r), Math.floor(r() * g.bag.length)], blind: (g) => [waits(g)[0], g.bag.map((n, i) => [String(S.textOf(n) || n.text).length, i]).sort((a, b) => b[0] - a[0])[0][1]],
  half: (g, r) => (r() < 0.5 ? wise(g) : PLAYER.random(g, r)), reader: (g) => wise(g), greedy: (g) => wise(g, false), child: (g, r) => (r() < 0.93 ? wise(g) : PLAYER.random(g, r)),
  words: (g, r) => { let top = [-1]; for (const i of waits(g)) g.bag.forEach((n, k) => { const q = same(g.wins[i].text, n.text) + r() * 0.5; if (q > top[0]) top = [q, i, k]; }); return top.slice(1); },
  // she understands the message but not the tone: the right message, one of its two letters
  tonedeaf: (g, r) => { const i = pick(waits(g), r), l = g.bag.map((n, k) => k).filter((k) => g.bag[k].msg === g.wins[i].msg); return [i, l.length ? pick(l, r) : Math.floor(r() * g.bag.length)]; },
};
function visit(name, rnd, level, grade, o = {}) {
  const g = deepGame(rnd, lvl(level, grade, o)); let guard = 0; run(g, 0.2, 0.1); if (name === 'still') { run(g, 400, 0.25); return { goal: !!g.result && g.result.goal }; }
  while (!g.over && guard++ < 3000) {
    if (g.stage === 'choose' && g.calm <= 0) { const [i, k] = PLAYER[name](g, rnd); g.sel = i; g.note = k; const n = g.bag[k]; if (n.lost && !n.mended && n.chosen.length < 3) { g.key('Enter'); run(g, 0.4, 0.1); for (let r = 0; r < 3; r++) { const want = name === 'random' || name === 'blind' || (name === 'half' && rnd() < 0.5) ? n.pieces[r][Math.floor(rnd() * 2)] : n.right[r]; g.key('Digit' + (n.pieces[r].indexOf(want) + 1)); } g.key('Enter'); run(g, 0.4, 0.1); g.sel = i; g.note = k; } g.key('Enter'); if (g.drive) g.drive.dist = g.drive.road.len - 1; }
    else if ((g.stage === 'read' && g.shown.min <= 0) || (g.stage === 'event' && g.t > g.ev.show + 1.3)) g.key('Enter'); g.update(0.1, new Set());
  } assert.ok(g.over, `${name} never came to the end`); run(g, 4.2, 0.2); const r = g.done(); assert.ok(r); assert.equal(r.id, 'lantern_courier'); assert.equal(r.score, r.right * 20); assert.ok(r.score <= 160); return { ...r, skill: level === 2 ? g.kept === 2 : r.skill };
}
for (const level of LV) test(`courier level ${level}: only a reader reaches the goal (random, still, blind, half, key words)`, () => {
  for (const grade of GRADES) {
    const names = ['random', 'still', 'blind', 'half', 'reader', 'words', 'child', 'greedy', ...(level === 3 ? ['tonedeaf'] : [])], out = bots((n, r) => visit(n, r, level, grade), N, names, level * 10 + grade), all = Object.entries(out).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.clean * 100).toFixed(1)}/${(v.skill * 100).toFixed(1)}`).join(' · ');
    if (process.env.VISITS) console.log(level, grade, all); assert.deepEqual(botFaults(out, { words: [0, 0.25], child: [0.85, 1], tonedeaf: [0, 0.3] }), [], all); if (level === 2) assert.ok(out.greedy.clean < 0.75 && out.reader.clean > 0.95, all);
  }
});

// ---------------------------------------------------------------- the drive
/** see: how far ahead she looks, slip: how often she does nothing for a moment, late: seconds between two looks. */
function ride(kind, r, { see = 1.7, late = 0.25, slip = 0, still = false } = {}) { const d = new S.Drive(S.makeRoad(kind, r)); let t = 0, look = 0; while (!d.over && t < 60) { if (!still && t >= look) { look = t + late; if (r() >= slip) { const p = d.plan(see); d.to(p.lane); if (p.brake) d.stop(); } } d.step(1 / 40); t += 1 / 40; } assert.ok(d.over); return { bumps: d.bumps, t: d.t, stamps: d.stamps }; }
test('courier: the drive: 6-9 seconds, different every time, a child who looks stays dry, one who does nothing seldom', () => {
  const out = {}; for (const kind of S.ROADS) { let good = 0, slow = 0, none = 0, time = 0, n = 150; for (let i = 0; i < n; i++) { const a = ride(kind, prng(i * 3 + 1)), b = ride(kind, prng(i * 3 + 1), { see: 1.4, late: 0.4, slip: 0.12 }), c = ride(kind, prng(i * 3 + 1), { still: true }); good += !a.bumps; slow += !b.bumps; none += !c.bumps; time += a.t; assert.ok(a.t > 5.5 && a.t < 15, `${kind} ${a.t}`); } out[kind] = [good / n, slow / n, none / n, time / n].map((x) => +x.toFixed(2)); }
  if (process.env.VISITS) console.log(out); for (const [k, [good, slow, none]] of Object.entries(out)) { assert.ok(good > 0.85, `${k} ${good}`); assert.ok(slow > 0.7, `${k} ${slow}`); assert.ok(none < 0.3, `${k} ${none}`); } const m = (i) => Object.values(out).reduce((a, b) => a + b[i], 0) / 8; assert.ok(m(1) > 0.9 && m(2) < 0.1, JSON.stringify(out));
  const easy = [...Array(60)].map((_, i) => ride('easy', prng(i), { see: 1.4, late: 0.4 })); assert.ok(easy.filter((q) => !q.bumps).length > 55);
});

// ---------------------------------------------------------------- the board, with keys and with a finger
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], tap = (g, b) => g.click(...mid(b)), ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
/** Plays a visit as a child does: how 'keys' | 'finger'; wrong: at these deliveries she takes a letter that does not fit. Returns { g, t, seen: the stages }. */
function play(level, grade, seed, how, { wrong = [], spoil = false, first = true, think = 0.6, dry = true } = {}) {
  const lv = lvl(level, grade, { first }), g = withLevel(deepGame(prng(seed), lv), 'lantern_courier', lv), seen = new Set(), keys = how === 'keys'; let t = 0, n = 0, guard = 0; const go = (s) => { for (let k = 0; k < s; k += 0.05) { g.update(0.05, new Set()); t += 0.05; } if (guard % 3 === 0) frame(g, t); };
  frame(g, 0); if (first) { assert.ok(g.card.open); frame(g, 0.5); go(0.6); if (keys) g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); }
  while (!g.over && guard++ < 6000) {
    seen.add(g.stage + (g.second ? '2' : '') + (g.trial ? '0' : ''));
    if (g.stage === 'choose') {
      go(think); if (g.stage !== 'choose') continue; const bad = !g.trial && !g.second && wrong.includes(n); let [i, k] = wise(g); if (bad) { const q = waits(g).map((a) => [a, g.bag.findIndex((x) => !g.wins[a].fits.includes(x.key) && !x.lost)]).find((q) => q[1] >= 0); if (q) [i, k] = q; }
      if (keys) { for (let s = 0; g.sel !== i && s < 9; s++) { const [a, b, c, d] = [g.sel % 2, g.sel >> 1, i % 2, i >> 1], was = g.sel; g.key(a !== c && s < 6 ? (c > a ? 'ArrowRight' : 'ArrowLeft') : d > b ? 'ArrowDown' : d < b ? 'ArrowUp' : 'ArrowRight'); if (g.sel === was) g.key(ARROWS[s % 4]); } assert.equal(g.sel, i, 'the arrows reach every window'); g.key('Digit' + (k + 1)); } else { tap(g, AT.window(i)); assert.equal(g.sel, i); tap(g, AT.letter(k)); }
      go(0.4); if (g.stage === 'write') continue; assert.equal(g.note, k); if (!g.trial && !g.second) n++; if (keys) g.key('Enter'); else tap(g, AT.go); assert.notEqual(g.stage, 'choose', 'Go starts');
    } else if (g.stage === 'write') {
      const q = g.bag[g.note]; go(0.4); for (let r = 0; r < 3; r++) { const s = spoil && r === 1 && !q.tried ? q.pieces[r].find((x) => x !== q.right[r]) : q.right[r], k = q.pieces[r].indexOf(s); if (keys) { g.writeRow = r; g.key('Digit' + (k + 1)); } else tap(g, AT.piece(r, k)); assert.equal(q.chosen[r], s); go(0.1); } q.tried = true; const send = () => { if (keys) g.key('Enter'); else tap(g, AT.done); }; if (!S.written(q)) { send(); assert.equal(g.stage, 'write', 'Postie asks her once to read it again'); assert.ok(!q.right.some((p) => g.tip.vi.includes(p))); frame(g, t); } send(); assert.equal(g.stage, 'choose'); go(0.5);
      const i = g.wins.findIndex((w, a) => waits(g).includes(a) && w.fits.includes(q.key)); g.sel = i; assert.equal(g.bag[g.note], q); if (!g.second) n++; if (keys) g.key('Enter'); else tap(g, AT.go); if (g.stage === 'write') assert.fail('it is written already');
    } else if (g.stage === 'drive') { if (dry) { const p = g.drive.plan(); if (keys) { if (p.lane !== g.drive.lane) g.key(p.lane > g.drive.lane ? 'ArrowRight' : 'ArrowLeft'); if (p.brake) g.key('Space'); } else { g.click(S.LANES[p.lane], 300); if (p.brake) tap(g, AT.brake); } } go(0.2); }
    else if (g.stage === 'read') { const s = g.shown; if (keys) g.key('Enter'); else tap(g, AT.next); assert.equal(g.shown, s, 'too early: the message stays'); go(1.6); if (g.stage === 'read') { if (keys) g.key('Enter'); else tap(g, AT.next); assert.notEqual(g.stage, 'read'); assert.ok(g.stage !== 'drive', 'the press that closes a message starts nothing'); if (g.stage === 'choose') { g.key('Enter'); assert.equal(g.stage, 'choose'); } } }
    else if (g.stage === 'event') { go(g.ev.show + 1.4); if (g.stage === 'event') { if (keys) g.key('Enter'); else g.click(420, 440); } go(0.1); } else go(0.1);
  } assert.ok(g.over, `never at the end: ${g.stage}`); go(4.4); frame(g, 3); const r = g.done(); assert.ok(r); return { g, r, t, seen };
}
for (const level of LV) test(`courier level ${level}: a whole visit with keys and with a finger, all right; the same with mistakes and the second post`, () => {
  for (const grade of GRADES) for (const how of ['keys', 'finger']) {
    const a = play(level, grade, level * 9 + grade, how); assert.equal(a.r.right, 8); assert.ok(a.r.goal && a.r.clean); assert.deepEqual(a.r.miss, []); assert.ok(a.seen.has('choose0') && a.seen.has('event') && a.seen.has('drive')); if (level === 1) assert.ok(a.seen.has('write')); assert.equal(a.r.level, level); assert.ok(a.r.seen.length >= 4);
    const b = play(level, grade, level * 9 + grade + 100, how, { wrong: [1, 6], spoil: true }); assert.ok(b.seen.has('choose2'), [...b.seen].join()); assert.ok(b.r.right <= 6 && b.r.right >= 4 && !b.r.goal && !b.r.clean && !b.r.skill, JSON.stringify(b.r)); assert.ok(b.r.miss.length === 0 || b.r.miss.every((x) => b.r.seen.includes(x)));
  }
});
test('courier level 2: the letter for two homes given to the wrong one: the other home is told at once and gets a copy later; the new line comes once', () => {
  for (let s = 0; s < 60; s++) { const g = deepGame(prng(s), lvl(2, s % 2 ? 6 : 8)); run(g, 0.6); const i = g.wins.findIndex((w) => w.duo && w.fits.length === 2), j = g.wins.findIndex((w) => w.duo && w.fits.length === 1), k = g.bag.findIndex((n) => n.two); g.sel = i; g.note = k; g.key('Enter'); g.drive.dist = 1e5; run(g, 1); assert.equal(g.stage, 'read'); assert.ok(g.last.ok && g.last.stuck === g.wins[j] && g.shown.stay); assert.equal(g.wins[j].state, 'miss'); assert.equal(g.right, 1); assert.equal(g.n, 2); assert.match(g.last.vi, /hợp cả hai nhà/); assert.ok(g.last.vi.length < 260); frame(g, 2); }
  let turns = 0; for (let s = 0; s < 30; s++) { const { seen, g } = play(2, 6, s + 40, 'keys', { first: false, think: 0.1, dry: false }); turns += seen.has('event'); assert.ok(g.streets[1].turn.done); assert.equal(g.streets[1].wins.filter((w) => w.fresh).length, 1); } assert.equal(turns, 30);
});
test('courier level 1: a letter written with a mistake comes back; it can be written again before it goes', () => {
  for (let s = 0; s < 40; s++) { const g = deepGame(prng(s), lvl(1)); g.streets[0].wins.forEach((w) => { w.state = 'right'; }); run(g, 0.2); g.at = 1; g.stage = 'start'; g.trial = false; run(g, 0.2); assert.equal(g.stage, 'event'); g.key('Enter'); assert.equal(g.stage, 'event', 'too early'); run(g, 3.4); g.key('Enter'); run(g, 0.5); const k = g.bag.findIndex((n) => n.lost), n = g.bag[k]; g.key('Digit' + (k + 1)); assert.equal(g.stage, 'write'); frame(g, 1); g.key('Enter'); assert.equal(g.stage, 'write', 'an empty letter does not go'); run(g, 0.4); n.right.forEach((p, r) => g.key('Digit' + (n.pieces[r].findIndex((q) => (r === 2 ? q !== p : q === p)) + 1)));
    assert.equal(n.chosen.length, 3); g.key('Backspace'); assert.equal(n.chosen.length, 2); g.key('Digit' + (n.pieces[2].findIndex((q) => q !== n.right[2]) + 1)); g.key('Enter'); assert.equal(g.stage, 'write'); g.key('Enter'); assert.equal(g.stage, 'choose'); run(g, 0.4); g.sel = g.wins.findIndex((w) => w.fits.includes(n.key)); g.key('Enter'); g.drive.dist = 1e5; run(g, 1); assert.ok(!g.last.ok); assert.ok(g.last.vi.includes(n.right[2])); assert.equal(S.textOf(n), n.text); assert.ok(frame(g, 1).length > 5); }
});
test('courier: the minutes of a visit: a child who reads 2 words a second and thinks', () => {
  for (const level of LV) for (const grade of GRADES) { let sum = 0; const list = []; for (let s = 0; s < 6; s++) { const g = deepGame(prng(s * 5 + level), lvl(level, grade, { first: true })); let t = 0, street = null; const go = (x) => { run(g, x, 0.1); t += x; }; let guard = 0; go(6); while (!g.over && guard++ < 4000) { if (g.stage === 'choose') { const n = [...g.wins.map((w) => w.text), ...g.bag.map((q) => q.text)].join(' ').split(' ').length; if (street !== g.street) { street = g.street; go(n / (grade === 6 ? 2 : 2.6)); } go(4.5); if (g.stage !== 'choose') continue; const [i, k] = wise(g); g.sel = i; g.note = k; g.key('Enter'); if (g.stage === 'write') { go(6); g.bag[k].right.forEach((p, r) => g.key('Digit' + (g.bag[k].pieces[r].indexOf(p) + 1))); g.key('Enter'); go(0.5); } } else if (g.stage === 'drive') { const p = g.drive.plan(); g.drive.to(p.lane); if (p.brake) g.drive.stop(); go(0.3); } else if (g.stage === 'read') { go(4); if (g.stage === 'read') g.key('Enter'); } else if (g.stage === 'event') { go(4); if (g.stage === 'event') g.key('Enter'); go(0.1); } else go(0.2); } sum += t; list.push(t / 60); } if (process.env.VISITS) console.log('minutes', level, grade, list.map((x) => x.toFixed(1)).join(' ')); assert.ok(sum / 6 > 180 && sum / 6 < 400, `${level} ${grade} ${sum / 6}`); assert.ok(Math.max(...list) < 8); }
});
test('courier: helper, leaving, places for a finger, an old save, a new visit brings new windows', () => {
  for (const level of LV) { const g = deepGame(prng(4), lvl(level, 6, { helper: true })); run(g, 0.4); assert.equal(g.bag.length, 4); frame(g, 1); if (level === 2) assert.ok(g.bag.some((n) => n.two)); const r = visit('reader', prng(8), level, 6, { helper: true }); assert.ok(r.goal && r.helper); }
  const boxes = [...Array(4)].map((_, i) => AT.window(i)).concat([...Array(5)].map((_, i) => AT.letter(i)), AT.go, AT.hear), over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; boxes.forEach((a, i) => { assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= 560 && a.y + a.h <= 560); assert.ok(a.h >= 32); for (const b of boxes.slice(i + 1)) assert.ok(!over(a, b)); }); assert.ok(HEAR_HIT.w > 40);
  let was = globalThis.document, end = 'none'; const stub = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: {}, addEventListener() {}, getContext: () => fakeCanvas().ctx, append() {}, appendChild() {}, querySelector: () => stub(), textContent: '', getBoundingClientRect: () => ({ left: 0, top: 0, width: 560, height: 560 }) });
  try { globalThis.document = { getElementById: stub, createElement: stub, querySelector: stub, body: stub() }; const a = new Arcade((g, r) => { end = r; }), g = deepGame(prng(3), lvl(1)); a.start(g); for (let k = 0; k < 20; k++) a.update(0.05, new Set()); a.quit(); } catch (e) { if (!/not a function|undefined/.test(e.message)) throw e; end = null; } finally { if (was === undefined) delete globalThis.document; else globalThis.document = was; } assert.ok(end === null || end === undefined || end === 'none', 'leaving in the middle gives no result');
  const g = deepGame(prng(5), lvl(1)); assert.equal(g.done(), null); run(g, 1); assert.equal(g.done(), null); g.dispose();
  // a save from before the levels: a record under the old id, no levels
  const profile = { mini: { best: { lantern_courier: 90 }, play: { lantern_courier: 4 } } }, st = lvOf(profile, 'lantern_courier', 3); assert.equal(st.top, 1); assert.deepEqual(st.stars, [0, 0, 0]); const r = { ...visit('reader', prng(8), 1, 6), level: 1, helper: false }; finish(profile, 'lantern_courier', 3, 1, r); assert.equal(profile.mini.best.lantern_courier, 90); const now = lvOf(profile, 'lantern_courier', 3); assert.equal(now.top, 2); assert.ok(now.stars[0] >= 2 && now.seen.length >= 8);
  let old = 0; for (let k = 0; k < 40; k++) for (const level of [1, 2]) { const ids = (g) => g.streets.flatMap((s) => s.wins.map((w) => w.id)), a = deepGame(prng(k), lvl(level)), st2 = { ...lvOf({}, 'lantern_courier', 3), seen: ids(a) }, b = deepGame(prng(k + 900), lvl(level, 6, { st: st2 })); old += ids(b).filter((x) => ids(a).includes(x)).length; } assert.ok(old / 80 < 2.6, `${old / 80} old windows in a new visit`);
});
test('courier: who says it fits what is said; a line that is heard again stays; the new line is said by its own window', () => {
  const girls = ['Lily', 'Zoe', 'Mia', 'Mrs Hill', 'Mrs Bell', 'Miss Reed'], kids = S.KIDS.map((k) => k[1]);
  for (const level of [1, 2]) for (const grade of GRADES) for (let i = 0; i < 300; i++) for (const s of S.makeStreets(level, grade, null, prng(i * 17 + level + grade))) for (const w of s.wins) { if (/dresses|play the queen/.test(w.text)) assert.ok(girls.includes(w.who[1]), `${w.who[1]}: ${w.text}`); if (/after school|school play|new game|to school/.test(w.text)) assert.ok(kids.includes(w.who[1]), `${w.who[1]}: ${w.text}`); }
  for (const b of BANDS) assert.ok(S.TONE[b].length >= 12); for (const grade of GRADES) for (let i = 0; i < 400; i++) for (const s of S.makeStreets(3, grade, null, prng(i))) assert.equal(new Set(s.wins.map((w) => w.who[1])).size, 4);
  const g = deepGame(prng(2), lvl(1)); run(g, 0.6); const [i, k] = wise(g); g.sel = i; g.note = k; g.key('Enter'); g.drive.dist = 1e5; run(g, 1.6); assert.ok(g.last.ok); g.hear(); run(g, 20); assert.equal(g.stage, 'read', 'heard again: it stays'); g.key('Enter'); assert.equal(g.stage, 'choose');
  const e = deepGame(prng(4), lvl(3)); run(e, 0.3); e.wins.forEach((w) => { w.state = 'right'; }); e.wins[0].state = ''; e.sel = 0; e.note = e.bag.findIndex((n) => e.wins[0].fits.includes(n.key)); run(e, 0.4); e.key('Enter'); e.drive.dist = 1e5; run(e, 1.8); e.key('Enter'); assert.equal(e.stage, 'event'); e.hear(); run(e, 30); assert.equal(e.stage, 'event'); e.key('Enter'); assert.equal(e.stage, 'choose');
});
test('courier: the express post: two new windows after street 2, one letter each, a stray one; the stars are settled, leaving keeps the result', () => {
  for (const level of LV) for (const grade of GRADES) for (let i = 0; i < 200; i++) { const rnd = prng(i * 23 + level + grade), two = S.makeStreets(level, grade, null, rnd), e = S.expressStreet(level, grade, two, null, rnd), had = new Set(two.flatMap((s) => s.wins.map((w) => w.text)));
    assert.equal(e.wins.length, 2); assert.equal(e.bag.length, 3); assert.notEqual(e.wins[0].who[0], e.wins[1].who[0]); assert.ok(!e.wins.some((w) => had.has(w.text)), e.wins.map((w) => w.text).join()); for (const w of e.wins) assert.ok(e.bag.some((n) => w.fits.includes(n.key))); assert.equal(e.bag.filter((n) => !e.wins.some((w) => w.fits.includes(n.key))).length, 1); assert.equal(S.expressStreet(level, grade, two, null, rnd, { helper: true }).bag.length, 2); }
  for (const level of LV) { const g = deepGame(prng(level), lvl(level)); let guard = 0; run(g, 0.2); while (!g.bonus && guard++ < 3000) { if (g.stage === 'choose' && g.calm <= 0) { const [i, k] = wise(g), n = g.bag[k]; if (n.lost && !n.mended) n.chosen = [...n.right]; g.sel = i; g.note = k; g.key('Enter'); g.drive.dist = 1e5; } else if (g.stage === 'read' && g.shown.min <= 0) g.key('Enter'); else if (g.stage === 'event' && g.t > g.ev.show + 1.3) g.key('Enter'); g.update(0.1, new Set()); }
    assert.ok(g.bonus && !g.over); assert.equal(g.done(), null, 'the game goes on'); assert.ok(g.endT > 0); run(g, 2); frame(g, 1); g.key('Enter'); assert.equal(g.stage, 'choose'); const was = { ...g.result }, pts = g.pts; run(g, 0.5); const bad = g.bag.findIndex((n) => !g.wins.some((w) => w.fits.includes(n.key))); g.note = bad; g.key('Enter'); assert.equal(g.stage, 'drive'); g.drive.bumps = 9; g.drive.dist = 1e5; run(g, 1.8); assert.ok(!g.last.ok && g.last.fix); frame(g, 1); g.key('Enter'); assert.equal(g.n, 8); assert.equal(g.marks.length, 8); assert.deepEqual(g.result, was); assert.ok(g.pts >= pts); const end = g.endT; g.endT = 99; const r = g.done(); assert.ok(r && r.goal && r.clean && r.right === 8 && r.miss.length === 1); g.endT = end; }
});
