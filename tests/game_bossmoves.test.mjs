// (23/12) Points 36, 38 and 39 of docs/RA_SOAT_MAT_TRE_EM.md: the own move of each guard of maps 4-12 (core/bossmoves.js), Lord Hush's kind
// sentences (core/kindwords.js) and Kit's closing words (core/buddies.js). Run alone: node tests/unit_all.mjs bossmoves
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as BM from '../src/core/bossmoves.js';
import * as KW from '../src/core/kindwords.js';
import * as BU from '../src/core/buddies.js';
import * as R from '../src/core/rules.js';
import * as L from '../src/core/layout.js';
import { LAND } from '../src/core/regions/lands.js';
import { PLAY } from '../src/core/regions/harbor.js';
import { explain } from '../src/core/explain.js';

const REGION0 = L.NAME;
const src = (f) => readFileSync(fileURLToPath(new URL('../src/' + f, import.meta.url)), 'utf8').replace(/\r/g, '');
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const FLAGS = Object.keys(BM.MOVES), land = Object.fromEntries(Object.entries(R.LAND_BOSSES).map(([region, b]) => [b.flag, { ...b, region }]));
const known = (t) => assert.deepEqual(explain(t).unknown, [], t);
const vn = /[àáảãạăâđêôơưìíòóùúỳýẹẻẽềếểễệộồốổỗớờởỡợụủũứừửữựịỉĩ]/i;

/** One guard and one child, frame by frame, the way game/combat.js plays it. o: { flag (null: the old fight), d (metres between them),
 *  child(s, c, out) moves the hero (c.hx, c.hz, c.high, c.roll), secs }. Returns what the child lost, in balls, and the events. */
function fight(o) {
  const d = o.flag && BM.MOVES[o.flag], s = BM.fresh(), dt = 0.05, rnd = seeded(o.seed || 7), c = { dt, fight: true, hx: 0, hz: 0, bx: 0, bz: -o.d, high: 0, roll: false, ok: () => true, rnd, kind: KW.LIGHTS };
  const helpers = [], ev = []; let lost = 0, bite = 0, shot = 1, busy = 0, out = [], moves = 0, dazed = 0, half = 0;
  for (let t = 0; t < o.secs; t += dt) {
    if (o.child) o.child(s, c, out, t);
    out = d ? BM.step(d, s, c) : [];
    for (const e of out) { ev.push({ t, ...e }); if (e.ev === 'start') { moves += 1; shot = Math.max(shot, 0) + s.skip; } if (e.ev === 'hit') lost += e.share; if (e.ev === 'helpers') for (const q of e.at) helpers.push({ ...q, share: e.share }); }
    for (const h of [...helpers]) { const r = BM.helperStep(h, d, { dt, hx: c.hx, hz: c.hz, ok: c.ok }); if (r === 'walk') continue; helpers.splice(helpers.indexOf(h), 1); if (r === 'touch' && !o.fights) lost += h.share; }
    if (s.phase === 'daze') dazed += dt; if (s.guard < 1) half += dt; if (s.hold) { busy += dt; } const pace = s.pace, dist = Math.hypot(c.hx - c.bx, c.hz - c.bz);
    if (!s.hold) bite -= dt * pace; shot -= dt * pace;
    if (!s.hold && shot <= 0 && dist > 2.6) { shot = BM.VOLLEY; lost += o.dodgesBalls ? 0 : 1; }
    if (!s.hold && bite <= 0 && dist < 1.3) { bite = BM.BITE; lost += 1 / BM.BALL; }
  }
  return { lost, ev, moves, busy, dazed, half };
}

test('bossmoves: every guard of maps 4-12 has one move of its own, out of five kinds, told in short known English and in Vietnamese', () => {
  assert.deepEqual(FLAGS, ['boss5', 'boss6', 'boss7', 'boss8', 'boss9', 'boss10', 'boss11', 'boss12', 'boss13']); for (const f of FLAGS) assert.ok(land[f], f + ' stands in a land');
  const kinds = new Set(FLAGS.map((f) => BM.MOVES[f].kind)); assert.ok(kinds.size >= 4 && kinds.size <= 5, [...kinds].join()); assert.equal(FLAGS.filter((f) => BM.MOVES[f].kind === 'shade').length, 1, 'the Sun Dragon has the big one alone');
  for (const f of FLAGS) { const d = BM.MOVES[f]; known(d.say); assert.ok(d.say.length <= 34, d.say); assert.ok(vn.test(d.vi)); for (const t of d.sign) assert.ok(t >= 1.2, f + ': a sign of at least 1.2 s'); if (Array.isArray(d.words)) for (const w of d.words.flat()) known(w.replace('!', '').toLowerCase()); }
  for (let i = 1; i < FLAGS.length - 1; i++) assert.notEqual(BM.MOVES[FLAGS[i]].kind, BM.MOVES[FLAGS[i - 1]].kind, 'two lands in a row never share a kind: ' + FLAGS[i]);      // but the last: the Iron Warden has one switch to find, Lord Hush three words to put in order
  for (const w of KW.LIGHTS) { assert.equal(w.length, 3); assert.equal(new Set(w).size, 3); known(w.join(' ')); assert.ok(/^[A-Z]/.test(w[0]) && w.slice(1).every((x) => /^[a-z]/.test(x)), 'the capital letter shows the first word'); }
});
test('bossmoves: nothing hurts before its sign has been seen for 1.2 s, and the sign is where the hurt will be', () => {
  for (const f of FLAGS) { const d = BM.MOVES[f], r = fight({ flag: f, d: 6, secs: 120 }); assert.ok(r.moves >= 4, f + ' moves again and again'); let sign = null;
    for (const e of r.ev) { if (['ring', 'charge', 'shade', 'call', 'hide'].includes(e.ev)) sign = e; if (['strike', 'wave', 'burn', 'helpers'].includes(e.ev) || (e.ev === 'hit' && d.kind !== 'wave')) assert.ok(e.t - sign.t >= 1.2 || e.ev === 'hit', f + ' ' + e.ev); if (e.ev === 'strike') { assert.equal(e.x, sign.x); assert.equal(e.z, sign.z); assert.equal(e.r, sign.r); } if (e.ev === 'burn') { assert.equal(e.x, sign.x); assert.equal(e.r, sign.r); } }
    const first = r.ev[0]; assert.equal(first.ev, 'start'); assert.ok(first.t >= BM.FIRST - 0.1); }
});
test('bossmoves: a child who heeds the sign is not hurt; one who stands still is', () => {
  const WALK = 6.4, go = (c, x, z) => { const dx = x - c.hx, dz = z - c.hz, dd = Math.hypot(dx, dz) || 1, k = Math.min(dd, WALK * c.dt); c.hx += dx / dd * k; c.hz += dz / dd * k; };
  // out of a circle, starting only 0.6 s after it appeared (a child has to read first)
  for (const f of ['boss5', 'boss10']) { let since = 0; const r = fight({ flag: f, d: 6, secs: 60, child: (s, c) => { if (s.phase !== 'ring') { since = 0; return; } if (s.x !== c.sx || s.z !== c.sz) { c.sx = s.x; c.sz = s.z; since = 0; } since += c.dt; if (since > 0.6) go(c, s.x + 9, s.z); } });
    assert.ok(r.ev.some((e) => e.ev === 'safe') && !r.ev.some((e) => e.ev === 'hit'), f); }
  // a jump when the wave is a step away: 6.6 m/s up, 19 m/s2 down (game/actors.js)
  for (const f of ['boss6', 'boss11']) { let air = -1; const r = fight({ flag: f, d: 6, secs: 60, child: (s, c) => { for (const w of s.waves) { const gap = Math.hypot(c.hx - w.x, c.hz - w.z) - w.r; if (!w.end && !w.met && gap < 1.4 && gap > 0 && air < 0) air = 0; } if (air >= 0) { air += c.dt; c.high = Math.max(0, 6.6 * air - 9.5 * air * air); if (air > 0.7) { air = -1; c.high = 0; } } } });
    assert.ok(r.ev.filter((e) => e.ev === 'safe').length >= BM.MOVES[f].sign.length * 2 && !r.ev.some((e) => e.ev === 'hit'), f); }
  // the roll (K) goes through too
  { const r = fight({ flag: 'boss6', d: 6, secs: 60, child: (s, c) => { c.roll = s.waves.some((w) => !w.met && Math.abs(Math.hypot(c.hx - w.x, c.hz - w.z) - w.r) < 1.2); } }); assert.ok(!r.ev.some((e) => e.ev === 'hit')); }
  // into the shade, after a whole second of thinking; the dragon is dazed then
  { let since = 0; const r = fight({ flag: 'boss8', d: 6, secs: 60, child: (s, c) => { since = s.phase === 'shade' ? since + c.dt : 0; if (since > 1) go(c, s.x, s.z); } }); assert.ok(!r.ev.some((e) => e.ev === 'hit')); assert.ok(r.dazed > 4); }
  // walking away from the helpers, or one blow each
  { const r = fight({ flag: 'boss9', d: 6, secs: 60, fights: true, dodgesBalls: true }); assert.equal(r.lost, 0); assert.ok(BM.HELPER_SPEED < WALK / 2); assert.equal(BM.helperHp(), 1); }
  // the words: in order they open the wall, the wrong one only says so
  for (const f of ['boss7', 'boss12', 'boss13']) { const r = fight({ flag: f, d: 6, secs: 60, child: (s, c) => { const p = s.phase === 'sign' && s.spots.find((x) => x.order === s.next); if (p) go(c, p.x, p.z); } }); assert.ok(r.ev.some((e) => e.ev === 'open') && !r.ev.some((e) => e.ev === 'shut'), f); assert.ok(r.dazed > 4, f); }
  { const r = fight({ flag: 'boss12', d: 6, secs: 14, child: (s, c) => { const p = s.phase === 'sign' && s.spots.find((x) => x.order < 0); if (p) go(c, p.x, p.z); } }); assert.ok(r.ev.some((e) => e.ev === 'wrong') && !r.ev.some((e) => e.ev === 'open'), 'ON does not switch it off'); assert.ok(!r.ev.some((e) => e.ev === 'hit')); }
  for (const f of FLAGS.filter((x) => !['sign', 'helpers'].includes(BM.MOVES[x].kind))) assert.ok(fight({ flag: f, d: 6, secs: 60 }).ev.some((e) => e.ev === 'hit'), f + ' hurts who stands still');
});
test('bossmoves: never harder than before: damage a minute of a child who does not dodge stays within a tenth, near and far', () => {
  for (const d of [1, 3, 7]) { const old = fight({ d, secs: 1200 }).lost;
    for (const f of FLAGS) { const now = fight({ flag: f, d, secs: 1200 }).lost, k = now / old; assert.ok(k > 0.9, `${f} at ${d} m: ${k.toFixed(3)} of before`); assert.ok(k < 1.1, `${f} at ${d} m: ${k.toFixed(3)} of before`); } }
});
test('bossmoves: a wall that is never opened makes the whole fight at most a tenth harder', () => {
  // the hero's blows count half behind the wall, so the fight lasts longer; the guard is slower there
  for (const f of FLAGS.filter((x) => BM.MOVES[x].kind === 'sign')) for (const d of [1, 7]) { const old = fight({ d, secs: 1200 }).lost, r = fight({ flag: f, d, secs: 1200 }), longer = 1200 / (1200 - r.half * (1 - BM.HIDE.guard)); assert.ok(r.lost * longer / old < 1.1, `${f} at ${d} m: ${(r.lost * longer / old).toFixed(3)}`); }
});
test('bossmoves: a question, a stun or a word shield breaks a move off, and nothing of it hurts afterwards', () => {
  for (const f of FLAGS) { const d = BM.MOVES[f], s = BM.fresh(), c = { dt: 0.05, fight: true, hx: 0, hz: 0, bx: 0, bz: -5, high: 0, roll: false, ok: () => true, rnd: seeded(3), kind: KW.LIGHTS }; let out = [], n = 0; while (!out.some((e) => e.ev === 'start') && n++ < 400) out = BM.step(d, s, c); assert.notEqual(s.phase, 'rest', f);
    c.fight = false; assert.deepEqual(BM.step(d, s, c).map((e) => e.ev), ['off'], f); assert.equal(s.hold, false); assert.equal(s.guard, 1); assert.equal(s.pace, 1); assert.ok(s.wait >= BM.AGAIN);
    for (let k = 0; k < 200; k++) assert.deepEqual(BM.step(d, s, c), [], 'it waits while the question is open'); }
});
test('bossmoves: shade and words stand on ground the child can walk to in every arena; without room the guard waits', () => {
  for (const f of FLAGS.filter((x) => ['sign', 'shade'].includes(BM.MOVES[x].kind))) { const b = land[f], d = BM.MOVES[f]; L.setRegion(b.region); const at = LAND[b.region].boss, rnd = seeded(11), n = d.kind === 'shade' ? 1 : d.words === 'kind' ? 3 : d.words[0].length; let good = 0, tried = 0;
    for (let k = 0; k < 40; k++) { const a = k * 0.7, hx = at.x + Math.sin(a) * 3, hz = at.z + Math.cos(a) * 3; if (!L.walkable(hx, hz, 0.5)) continue; tried += 1; const p = BM.placesFor(n, d.dist, { hx, hz, bx: at.x, bz: at.z, rnd, ok: (x, z) => L.walkable(x, z, 0.5) }); if (!p) continue; good += 1; for (const q of p) { assert.ok(L.walkable(q.x, q.z, 0.5)); assert.ok(Math.hypot(q.x - at.x, q.z - at.z) > 2.2); assert.ok(Math.hypot(q.x - hx, q.z - hz) > BM.STEP_ON, 'never under the child already'); } for (let i = 1; i < p.length; i++) assert.ok(Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z) > BM.STEP_ON * 2); }
    assert.ok(tried > 20 && good / tried > 0.9, `${f}: ${good} of ${tried}`); }
  L.setRegion('village');
  assert.equal(BM.placesFor(3, 4, { hx: 0, hz: 0, bx: 0, bz: -5, rnd: seeded(1), ok: () => false }), null);
  const s = BM.fresh(), c = { dt: 0.05, fight: true, hx: 0, hz: 0, bx: 0, bz: -5, high: 0, roll: false, ok: () => false, rnd: seeded(3), kind: KW.LIGHTS }; for (let k = 0; k < 400; k++) assert.deepEqual(BM.step(BM.MOVES.boss8, s, c), []); assert.equal(s.hold, false);
});
test('bossmoves: the game plays them: one frame in combat.js, helpers pay nothing and are not counted as monsters, word shields stay at 75, 50 and 25 %', () => {
  const c = src('game/combat.js'), g = src('game/bossmoves.js'), sp = src('game/spells.js');
  assert.ok(c.includes('this.moves.update(m, dt, { p, frozen, fight: intent === \'chase\' && !m.shieldOn && !(m.stun > 0) })')); assert.ok(c.includes('if (m.helper) this.moves.drop(m); else this.kill(m, p);')); assert.ok(c.includes('if (m.boss) this.moves.clear(m);')); assert.ok(!/mobs\.push/.test(g), 'helpers live in a list of their own'); assert.ok(c.includes('...this.moves.live()]'), 'but they can be hit');
  assert.ok(/m\.shotCool = m\.boss \? VOLLEY/.test(c) && /m\.hitCool = BITE;/.test(c) && !/m\.boss \? 0\.7/.test(c), 'the numbers of the test are the numbers of the game');
  assert.ok(/this\.clearShots\(\); this\.moves\.clear\(\); this\.target/.test(c), 'another region: everything away'); assert.ok(/  wall\([\s\S]*?return m;\n  \}/.test(sp)); assert.ok(!/addExp|gold|countKill/.test(g.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')));
  assert.deepEqual([...R.SHIELDS], [0.75, 0.5, 0.25]);
});

test('kindwords: eight sad lines for grades 6-7 and eight for 8-9, one kind sentence each, options of like length, no hard word', () => {
  assert.equal(KW.KIND.easy.length, 8); assert.equal(KW.KIND.hard.length, 8); const all = [...KW.KIND.easy, ...KW.KIND.hard], lines = all.flatMap((k) => [k.sad, ...k.say]); assert.equal(new Set(lines).size, lines.length, 'no line twice');
  for (const k of all) { assert.equal(k.say.length, 3); for (const t of [k.sad, ...k.say]) { known(t); assert.ok(/^[A-Z]/.test(t) && /[.!?]$/.test(t) && !vn.test(t), t); } const n = k.say.map((t) => t.length); assert.ok(Math.max(...n) / Math.min(...n) < 1.2, k.say[0]); assert.ok(vn.test(k.vi) && vn.test(k.sadVi)); }
  const longest = all.filter((k) => k.say[0].length === Math.max(...k.say.map((t) => t.length))).length, shortest = all.filter((k) => k.say[0].length === Math.min(...k.say.map((t) => t.length))).length; assert.ok(longest <= 7 && shortest <= 7, `the kind one is not told by its length: longest ${longest}, shortest ${shortest} of 16`);
  const avg = (g) => KW.KIND[g].flatMap((k) => k.say).join(' ').length; assert.ok(avg('hard') > avg('easy') * 1.2); for (const m of [...KW.MOVED, ...KW.HURT]) { known(m.en); assert.ok(vn.test(m.vi)); assert.ok(!/ha ha/i.test(m.en)); }
  const used = new Set(), seen = new Set(), rnd = seeded(5), at = [0, 0, 0]; for (let i = 0; i < 8; i++) { const q = KW.kindQuestion(6, used, rnd); assert.equal(q.options[q.a], q.right); assert.equal(new Set(q.options).size, 3); assert.ok(!seen.has(q.sad), 'none twice before all have come'); seen.add(q.sad); }
  for (let i = 0; i < 300; i++) at[KW.kindQuestion(8, used, rnd).a] += 1; assert.ok(at.every((n) => n > 60), at.join());
});
test('kindwords: Lord Hush never laughs: his shield asks for the kind sentence and a wrong one only makes him sad', () => {
  const m = src('main.js'), a = m.indexOf('function kindShield('), f = m.slice(a, m.indexOf('\n}\n', a)); assert.ok(a > 0); assert.ok(!/ha ha/i.test(f)); assert.ok(f.includes('done(ok)') && f.includes("Save.recordSkill(profile, 'reading', ok, 0)") && f.includes('Kind.HURT')); assert.ok(m.includes('if (bossName === LAND_BOSSES.dream.name) { kindShield(bossName, done); return; }')); assert.equal(R.LAND_BOSSES.dream.name, 'Lord Hush');
});

test('kit: twelve closing words, one for each job, that keep the promise and are true on the map', () => {
  assert.equal(BU.KIT_THANKS.length, 12); const seen = new Set();
  for (let n = 1; n <= 12; n++) for (const down of [false, true]) { const t = BU.kitThanks(n, down); assert.equal(t.en.length, 2); assert.ok(vn.test(t.vi) || n === 2, t.vi); for (const l of t.en) { known(l); assert.ok(l.length < 125 && /[.!?]$/.test(l), l); } if (!down || BU.KIT_THANKS[n - 1].down) { assert.ok(!seen.has(t.en[1]), t.en[1]); seen.add(t.en[1]); } }
  const say = (n) => BU.kitThanks(n).en.join(' '), word = { 3: 'Ancient Golem', 4: 'Sun Temple', 5: 'blade', 6: 'door', 7: 'wings', 8: 'bell', 9: 'shield against the heat', 10: 'lamps', 11: 'gives the orders', 12: 'Hugh' }; for (const [n, w] of Object.entries(word)) assert.ok(say(+n).includes(w), n + ': ' + w);
  // where the guards are: north is -z
  for (const [n, region, mark, boss] of [[4, 'desert', /temple/i, 'desert'], [6, 'ruins', /vault door/i, 'ruins'], [5, 'mountain', /summit gate/i, 'mountain'], [12, 'dream', /silent door/i, 'dream']]) { assert.ok(mark.test(say(n)), region); const at = LAND[boss].boss, l = L.REGIONS[region].LANDMARKS.find((x) => mark.test(x.en)); assert.ok(l && at.z < -40, region); assert.ok(at.z < l.z, region + ': the guard is behind it'); }
  assert.equal(R.MONSTERS.ancient ? R.MONSTERS.ancient.el : 'thunder', 'thunder'); assert.ok(/ice hurts it most/.test(say(3))); assert.ok(/Wind magic hurts him most/.test(say(2)));
  const m = src('main.js'); assert.ok(m.includes('Buddies.kitThanks(out.quest.map') && !m.includes('Not bad at all'));
});

// (23/12, the second look) played with the real Wild, Spells and BossMoves in a process of its own (tests/boss_play.mjs)
test('bossmoves: in the real fight a child who only does what the move asks is never let down, and nothing of a move stays behind', () => {
  const kinds = ['fairy', 'volcano', 'mountain', 'sky', 'dream'], run = spawnSync(process.execPath, [fileURLToPath(new URL('./boss_play.mjs', import.meta.url)), ...kinds], { encoding: 'utf8', timeout: 240000 });
  assert.equal(run.status, 0, run.stderr); const out = JSON.parse(run.stdout.trim().split('\n').pop());
  for (const k of kinds) { const { heeded, left, before, hurtInTalk } = out[k];
    assert.equal(heeded.start, 4, k); assert.equal(heeded.off, undefined, k + ': the guard does not forget the child who stopped hitting to go to the word or the shade'); assert.equal(heeded.end, 4, k);
    assert.ok(before > 0, k + ': the move can be seen'); assert.equal(hurtInTalk, 0, k);
    for (const [how, n] of Object.entries(left)) assert.equal(n, 0, `${k}, ${how}: ${n} left`); }
  assert.equal(out.dream.heeded.open, 4); assert.equal(out.sky.heeded.safe, 4); assert.equal(out.sky.heeded.hit, undefined);
});
test('bossmoves: a word that belongs to no order says so (ON is not "not yet"), and Lord Hush is "ông ấy" as in the rest of the story', () => {
  assert.ok(src('game/bossmoves.js').includes("order < 0 ? 'Not this one!' : 'Not yet!'")); known('Not this one!');
  const m = src('main.js'), a = m.indexOf('function kindShield('), f = m.slice(a, m.indexOf('\n}\n', a)); assert.ok(f.includes('ông ấy') && !f.includes('cậu ấy')); assert.ok(BM.MOVES.boss13.vi.includes('Ông ấy'));
});
test('kit: the Iron Warden stands behind the control centre, Captain Octopus west of the lighthouse, the Golem east of the tower', () => {
  const at = LAND.city.boss, l = L.REGIONS.city.LANDMARKS.find((x) => x.en === 'control centre'), say = (n) => BU.kitThanks(n).en.join(' '); assert.ok(/behind the control centre/.test(say(11)) && at.z < l.z - 5);
  assert.ok(/west of the lighthouse/.test(say(2)) && PLAY.boss.x < L.REGIONS.harbor.LANDMARKS.find((x) => x.id === 'lighthouse').x); assert.ok(/better together|together is better/.test(say(12)));
});

test('guards: a big body stops its own front away from the hero and still can be hit and bite', async () => {
  const { standOff } = await import('../src/core/mobstep.js'), src = readFileSync(fileURLToPath(new URL('../src/game/combat.js', import.meta.url)), 'utf8');
  assert.equal(standOff(0.4), 0.9); assert.ok(Math.abs(standOff(1.6) - 1.95) < 1e-9); assert.equal(standOff(9), 2.05); assert.ok(standOff(9) + 0.25 < 2.6);
  assert.ok(src.includes('m.stand = standOff(front)') && src.includes(': m.stand || 0.9') && src.includes('(m.stand || 0) + 0.25'));
});

test('bossmoves: the map is put back for the tests that follow in one process', () => { L.setRegion(REGION0); assert.equal(L.NAME, REGION0); });
