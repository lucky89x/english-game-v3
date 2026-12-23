// (23/12, points 37 and 40 of docs/RA_SOAT_MAT_TRE_EM.md) The nine lands' own stories (core/landquests.js) and the closing talk: every answer is in the
// lines, every place can be reached, nothing is lost when the child leaves in the middle, old saves load; a pretend child plays all nine, both levels.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as Own from '../src/core/landquests.js';
import * as Q from '../src/core/quests.js';
import * as S from '../src/core/save.js';
import * as L from '../src/core/layout.js';
import { findPath } from '../src/core/nav.js';
import { ZONES } from '../src/core/grounds.js';
import { LAND, LAND_IDS, LAND_GAMES } from '../src/core/regions/lands.js';
import { RESIDENTS } from '../src/core/residents.js';
import { explain } from '../src/core/explain.js';
const REGION0 = L.NAME;
const srcOf = (f) => readFileSync(fileURLToPath(new URL('../src/' + f, import.meta.url)), 'utf8').replace(/\r/g, '');
const rng = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const FLAG = { desert: 'boss5', mountain: 'boss6', ruins: 'boss7', sky: 'boss8', fairy: 'boss9', volcano: 'boss10', crystal: 'boss11', city: 'boss12', dream: 'boss13' };
const fresh = (land, grade = 6) => { const p = S.newProfile('An', grade); p.flags['met_' + land] = true; return p; };
const placed = (land) => [...Own.OWN[land].steps.flatMap((s) => s.things || []), ...Own.OWN[land].set];
const talks = (land) => { const q = Own.OWN[land], out = []; const add = (l) => { if (!l) return; if (Array.isArray(l)) out.push(l); else for (const x of Object.values(l.by || l)) add(x); };
  for (const l of Own.linesOf(land)) out.push(l);
  for (const s of q.steps) { for (const l of [s.no, ...(s.say || [])]) add(l); for (const t of [...(s.things || []), ...Object.values(s.people || {}), s]) { add(t.no); for (const a of t.ask || []) add(a.no); if (t.pick && t.pick.q) { add(t.pick.q); t.pick.then.forEach(add); } } if (s.go) out.push([s.go, null, s.todo]); }
  Object.values(q.after).forEach(add); for (const t of q.set) (t.read || []).forEach(add); return out; };
/** A child at the keyboard: how = 'right' (reads well) or 'wrong' (tries every wrong answer first). Returns what happened. */
function child(p, land, grade, how, seed = 3) {
  const rnd = rng(seed), log = { pages: [], wrong: 0, right: 0, ended: 0, presses: 0, other: 0, saves: 0 }, q = Own.OWN[land]; let queue = [];
  let asks = []; const pick1 = (a) => (Array.isArray(a) ? (grade >= 8 && a[1]) || a[0] : a), failed = new Set();
  const ui = {
    dialogue(pages, done) { assert.ok(pages.length, 'never an empty talk'); for (const g of pages) { assert.ok(g.en && !/undefined|\{|null/.test(g.en), `${land}: ${g.en}`); assert.equal(typeof g.who, 'string'); log.pages.push(g); } if (done) queue.push(done); },
    choose(page, options, pick) {
      assert.ok(options.length >= 2 && new Set(options).size === options.length); assert.ok(page.en); const a = asks.find((x) => x.o && pick1(x.q) === page.en && options.includes(pick1(x.o[0]))); let i = 0;
      if (a) { i = options.indexOf(pick1(a.o[0])); if (how === 'wrong' && ([...failed].filter((k) => k.startsWith(page.en)).length) < 2) { failed.add(page.en + failed.size); i = (i + 1) % options.length; } }
      else if (options.length === 3) i = Math.floor(rnd() * 3); queue.push(() => pick(i));
    },
    build(page, tiles, done, answer) { const right = [...answer]; assert.deepEqual([...tiles].sort(), [...right].sort()); assert.notDeepEqual(tiles, right, 'never shown already in order'); const bad = how === 'wrong' && !failed.has(page.en); failed.add(page.en); queue.push(() => done(bad ? [...right].reverse() : right)); },
  };
  const c = { grade, ui, rnd, answer: (ok) => { if (ok) log.right++; else log.wrong++; }, sound() {}, toast() {}, changed() { log.saves++; }, end() { log.ended++; }, other() { log.other++; } };
  const press = (id) => { log.presses++; const s0 = q.steps[Own.stepNo(p, land)] || {}; asks = [...(s0.ask || []), ...(((s0.things || []).find((t) => t.id === id) || {}).ask || [])]; Own.play(p, land, id, c); let n = 0; while (queue.length) { queue.shift()(); assert.ok(++n < 200, 'a talk that never ends'); } };
  const one = () => {      // one thing the child does: the right one, or first every wrong one
    const t = Own.targets(p, land).filter((o) => o.kind === 'do'), s = q.steps[Own.stepNo(p, land)], st = (p.own || {})[land] || {}; assert.ok(t.length, `${land}: something to do at step ${Own.stepNo(p, land)}`);
    if (!Own.running(p, land)) { assert.equal(t.length, 1); assert.equal(t[0].id, q.giver); press(q.giver); return; }
    if (s.k === 'find') { const wrong = t.filter((o) => o.id !== s.to && !(st.no || []).includes(o.id)); if (how === 'wrong' && wrong.length) { const at = Own.stepNo(p, land); press(wrong[0].id); assert.equal(Own.stepNo(p, land), at); return; } press(s.to); return; }
    if (s.k === 'seq') { const k = st.k || 0; if (how === 'wrong' && (st.n || 0) <= k) { press(s.order[k + 1] || s.order[0]); if (s.order[k + 1]) return; } press(s.order[k]); return; }
    if (s.k === 'each') { press(t.find((o) => !(st.got || []).includes(o.id)).id); return; }
    press(s.who);
  };
  return { log, one, press, c };
}

test('own stories: every land of maps 4-12 has one, nine different ones, between the letter and the lessons', () => {
  assert.deepEqual([...Own.LANDS_OWN].sort(), [...LAND_IDS].sort()); const ids = Q.MAIN.map((q) => q.id);
  for (const land of LAND_IDS) {
    const at = ids.indexOf(land + '_own'), q = Q.MAIN[at], o = Own.OWN[land]; assert.equal(ids[at - 1], land + '_read'); assert.equal(ids[at + 1], land + '_lesson');
    const mine = Q.MAIN.filter((x) => x.id.startsWith(land + '_')), sum = mine.reduce((n, x) => n + (x.share || 0), 0); assert.ok(Math.abs(sum - 1.35) < 1e-9, `${land}: ${sum} bars as before`); assert.equal(mine.slice(0, 5).reduce((n, x) => n + x.gold, 0), 750);
    assert.ok(o.steps.length >= 5 && o.steps.length <= 8); assert.ok((RESIDENTS[land] || []).some((r) => r.id === o.giver)); assert.ok(o.steps[o.steps.length - 1].back && o.steps[o.steps.length - 1].who === o.giver, 'ends where it began');
    assert.ok(o.set.length && RESIDENTS[land].every((r) => o.after[r.id]), 'something stays and both residents speak of it'); assert.equal(q.now(fresh(land)), o.vi);
    assert.ok(o.steps.some((s) => s.pick || Object.values(s.people || {}).some((t) => t.pick)) || land === 'ruins', land + ': a choice of her own');
  }
  assert.equal(new Set(LAND_IDS.map((l) => Own.OWN[l].steps.map((s) => s.k + (s.ask ? '?' : '')).join())).size, 9, 'no two stories have the same steps');
  assert.ok(Q.anyTime(fresh('sky'), Q.MAIN.find((q) => q.id === 'sky_own')));
});

test('own stories: done = finished, or the guard of the land is beaten; old saves have no field and load', () => {
  for (const land of LAND_IDS) {
    const q = Q.MAIN.find((x) => x.id === land + '_own'), p = fresh(land); assert.equal(p.own, undefined); assert.equal(q.done(p), false); assert.equal(Own.props(p, land).length, 0); assert.equal(Own.card(p, land, 6), null);
    p.flags[FLAG[land]] = true; assert.equal(q.done(p), true, 'not sent back'); assert.equal(Own.targets(p, land)[0].kind, 'do', 'but the story may still be played'); assert.equal(Own.finished(p, land), false);
    for (const own of [{}, { [land]: null }, { [land]: {} }, { [land]: { s: 99 } }]) { const o = { ...fresh(land), own }; q.done(o); Own.targets(o, land); Own.props(o, land); Own.card(o, land, 8); Own.marks(o, land, true, 0, 0); }
    const never = S.newProfile('Bi', 8); assert.deepEqual(Own.targets(never, land), []); assert.deepEqual(Own.marks(never, land, true, 0, 0), []); assert.deepEqual(Own.props(never, land), []);
  }
});

test('own stories: a child plays all nine, easy and hard, reading well or trying every wrong answer; she can leave after any step', () => {
  for (const land of LAND_IDS) for (const grade of [6, 8]) for (const how of ['right', 'wrong']) for (const seed of [3, 11]) {
    let p = fresh(land, grade); const who = child(p, land, grade, how, seed); let n = 0, kinds = new Set();
    while (!Own.finished(p, land)) {
      const before = Own.stepNo(p, land); who.one(); assert.ok(++n < 80, `${land} never ends`); assert.ok(Own.stepNo(p, land) - before <= 1);
      const back = JSON.parse(JSON.stringify(p)); assert.deepEqual(Own.targets(back, land), Own.targets(p, land), 'the save holds everything'); assert.deepEqual(Own.props(back, land), Own.props(p, land));
      if (Own.running(p, land)) {
        const c = Own.card(p, land, grade), s = Own.OWN[land].steps[Own.stepNo(p, land)], m = Own.marks(p, land, true, 0, 0).filter((x) => !x.color); kinds.add(s.k);
        assert.ok(c.en.length > 10 && c.vi.length > 20 && !/undefined|\{/.test(c.en + c.vi)); assert.equal(Q.MAIN.find((q) => q.id === land + '_own').now(p).startsWith('Đang làm'), true);
        assert.deepEqual(m.length, s.back ? 1 : 0, 'the arrow leads to the giver only'); assert.equal(Own.searching(p, land), !s.back);
        if (s.k === 'find' || s.k === 'seq' || s.k === 'each') { const d = Own.marks(p, land, true, 0, 0); assert.ok(d.every((x) => x.text === '•'), 'no "!" at an answer'); if (s.people) assert.equal(d.length, 0); }
        for (const t of s.things || []) if ((!t.pick || t.pick === p.own[land].pick) && !(t.gone && (p.own[land].got || []).includes(t.id))) assert.ok(Own.props(p, land).some((x) => x.id === t.id), `${land}: ${t.id} is there to see`);
      }
    }
    assert.equal(who.log.ended, 1); assert.ok(who.log.right >= 3, land); if (how === 'wrong') assert.ok(who.log.wrong >= 5, land + ' ' + who.log.wrong); else assert.equal(who.log.wrong, 0, land);
    assert.ok(Own.props(p, land).length >= 1, 'something stays in the world'); assert.deepEqual(Own.marks(p, land, true, 0, 0), []); assert.equal(Own.card(p, land, grade), null);
    for (const t of Own.targets(p, land)) { assert.equal(t.kind, 'keep'); who.press(t.id); assert.ok(!/undefined|\{/.test(who.log.pages.at(-1).en)); } assert.equal(who.log.ended, 1);
    for (const r of RESIDENTS[land]) { const g = Own.greeting(p, land, r.id, grade); assert.ok(g && g.en && g.vi && !/[{}]|undefined/.test(g.en + g.vi)); }
    assert.equal(Q.claimMain(p, land + '_own').gold, 200); assert.equal(Q.claimMain(p, land + '_own'), null);
  }
});

test('own stories: a clue is read without its meaning first; asked again (or after two wrong tries) it comes with the meaning', () => {
  for (const land of LAND_IDS) for (const [i, s] of Own.OWN[land].steps.entries()) {
    if (!s.clue) continue; const p = fresh(land); p.own = { [land]: { s: i } };
    if (s.from) { const w = child(p, land, 6, 'right'), t = Own.targets(p, land).find((x) => x.id === s.from); assert.ok(t, `${land} ${i}: ${s.from} can be asked again`); if (t.kind === 'help') { w.press(s.from); assert.deepEqual(w.log.pages.map((g) => g.vi), s.clue.map((l) => l[2])); assert.equal(w.log.other, 1, 'then the usual talk'); assert.equal(Own.stepNo(p, land), i); } }
    if (s.k === 'find') { const w = child(p, land, 6, 'wrong'); w.one(); assert.ok(!w.log.pages.some((g) => g.vi === s.clue[0][2])); w.one(); assert.ok(w.log.pages.some((g) => g.vi === s.clue[0][2]), `${land} ${i}`); }
  }
});

test('own stories: the answer of every question stands in a line she has read by then; one right option, options alike in length', () => {
  let n = 0;
  for (const land of LAND_IDS) for (const [i, s] of Own.OWN[land].steps.entries()) for (const a of [...(s.ask || []), ...(s.things || []).flatMap((t) => t.ask || [])]) {
    n++; assert.ok(a.vi && a.no[0] && a.no[2]); if (a.o) { assert.equal(new Set(a.o).size, 3); const len = a.o.map((x) => x.length); assert.ok(len[0] <= Math.max(...len.slice(1)) + 8 && len[0] >= Math.min(...len.slice(1)) - 8, `${land}: ${a.o}`); }
    if (!a.key) { assert.ok(a.order); for (const g of [0, 1]) { const said = (g && a.q[1]) || a.q[0]; assert.ok(said.includes(a.order.map((x) => (Array.isArray(x) ? x[g] : x)).join(' ')), said); } continue; }
    for (const g of [6, 8]) { const part = a.key.split('|')[g >= 8 ? 1 : 0]; assert.ok(part, `${land}: a key for grade ${g}: ${a.q[0]}`); const read = Own.linesOf(land, i).map((l) => (g >= 8 && l[1]) || l[0]); assert.ok(read.some((t) => t.includes(part)), `${land} step ${i}, grade ${g}: "${part}" was read before the question`); const k = Own.keyLine(land, a.key, g); assert.ok(k && k.vi); }
  }
  assert.ok(n >= 25, n + ' questions');
});

/** What decides each search: words of the clue, and what is said at (or known of) the right one and not at the others. */
const WHY = {
  'desert.camp': [/camels (sleep|spend the night)/, /arrow/], 'mountain.two': [/smaller than your hand.*two/s, /smaller than your hand\. Each foot has two/], 'mountain.rocks': [/behind the big grey rocks/, /It is Dot/], 'volcano.spring': [/warm.*clean.*green plants/s, /warm.*(bottom of the water).*green plants/],
  'city.umbrella': [/LIGHT.*WATER COMES THROUGH/s, /light, and the water runs off/], 'dream.toy': [/biggest toy/, /toy dragon/],
};
const PERSON = { 'mountain.freya': [/highest place/, 'tower'], 'sky.merchant': [/sell a blue cloud.*shop/, 'shop'], 'sky.orla': [/my bells.*tower/, 'belltower'], 'sky.pell': [/watch the clouds/, 'lookout'], 'fairy.bramble': [/white flour/, 'mill'], 'crystal.otto': [/purple crystal/, 'purple'], 'city.hugo': [/from the sky.*pilot/s, 'port'] };
test('own stories: every search has one right end, and the words that decide it are in the clue', () => {
  for (const land of LAND_IDS) for (const s of Own.OWN[land].steps) {
    if (s.k === 'seq') { const said = (g) => s.clue.map((l) => l[g] || l[0]).join(' '); assert.deepEqual(s.order, ['yellow', 'blue', 'red', 'green']); assert.match(said(0), /Start at the yellow.*to the blue.*red post before the blue.*Finish at the green/); assert.match(said(1), /Start at the yellow.*blue post before the red.*finish at the green/); continue; }
    if (s.k !== 'find') continue; const key = `${land}.${s.to}`, clue = (g) => s.clue.map((l) => l[g] || l[0]).join(' ');
    if (s.things) { const [a, b] = WHY[key]; for (const g of [0, 1]) { assert.match(clue(g), a, key); for (const t of s.things) { const see = t.see.map((l) => l[g] || l[0]).join(' '); assert.equal(b.test(see), t.id === s.to, `${key}: ${t.id}: ${see}`); } } }
    else { const [a, mark] = PERSON[key]; for (const g of [0, 1]) assert.match(clue(g), a, key); const r = RESIDENTS[land].find((x) => x.id === s.to); if (r) assert.equal(r.landmark, mark, key); else assert.equal(s.to, 'merchant'); assert.equal(Object.keys(s.people).length, 4, 'all four people of the land can be asked'); }
    for (const [id, t] of [...(s.things || []).map((t) => [t.id, t]), ...Object.entries(s.people || {})]) if (id !== s.to) assert.ok(t.no && t.no[0] && t.no[2], `${key}: a hint at ${id}`);
  }
});

test('own stories: every place can be walked to from the gate, off the hunting grounds, chests, word bubbles, game hosts and people', () => {
  for (const land of LAND_IDS) {
    L.setRegion(land); const R0 = L.REGIONS[land], d = LAND[land], from = [R0.SPAWN.x, R0.SPAWN.z]; assert.ok(R0.LANDMARKS.length);
    const people = [['keeper', d.keeper], ['merchant', d.shopAt], ...RESIDENTS[land].map((r) => [r.id, r.at])]; for (const s of Own.OWN[land].steps) for (const id of [s.who, ...Object.keys(s.people || {})]) if (id && Own.personAt(land, id)) assert.ok(people.some((x) => x[0] === id) && Own.nameOf(land, id), id);
    for (const t of placed(land)) {
      const [x, z] = t.at, at = `${land}.${t.id} ${x},${z}`; if (t.up) continue; assert.ok(L.walkable(x, z), at); const way = findPath(from[0], from[1], x, z); assert.ok(way && way.length, at + ' reachable');
      for (const q of ZONES[land]) assert.ok(Math.hypot(q.x - x, q.z - z) >= (q.r || 9) + 3, at + ' in a hunting ground'); for (const c of d.chests || []) assert.ok(Math.hypot((c.x ?? c[0]) - x, (c.z ?? c[1]) - z) >= 3, at + ' at a chest');
      for (const c of d.spots || []) assert.ok(Math.hypot((c.x ?? c[0]) - x, (c.z ?? c[1]) - z) >= 2.6, at + ' at a word bubble'); for (const g of LAND_GAMES) if (g.region === land) assert.ok(Math.hypot(g.x - x, g.z - z) >= 5, at + ' at a game');
      for (const [id, a] of people) assert.ok(Math.hypot(a[0] - x, a[1] - z) >= 4.5, `${at} beside ${id}`); assert.ok(Math.hypot(x, z + 58) > 16, at + ' in the arena');
    }
    for (const s of Own.OWN[land].steps) for (const a of s.things || []) for (const b of s.things) if (a !== b) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 4.7, `${land}: ${a.id} and ${b.id} apart`);
  }
});

test('own stories: every English line is explained word by word, short, British and with its Vietnamese', () => {
  for (const land of LAND_IDS) {
    const q = Own.OWN[land], all = talks(land); assert.ok(all.length > 30); assert.ok(!/[àáảãạăâđêôơư]/i.test(q.en));
    for (const l of all) { assert.ok(l[2] && l[2].length > 1, `${land}: Vietnamese under "${l[0]}"`); for (const [g, t] of [[0, l[0]], [1, l[1]]]) if (t) { assert.deepEqual(explain(t.replace(/\{pick\}/g, 'It'), new Map(), []).unknown, [], t); assert.ok(!/color|favorite|neighbor|gray|center|program\b/i.test(t), t); assert.ok(t.length <= (g ? 150 : 135), `${t.length}: ${t}`); assert.ok(!/—/.test(t)); } }
    for (const s of q.steps) for (const t of [s, ...(s.things || []), ...Object.values(s.people || {})]) { for (const a of t.ask || []) for (const x of [...a.q, ...(a.o || []), ...(a.order || []).flat()]) if (x) assert.deepEqual(explain(x, new Map(), []).unknown, [], x); for (const o of (t.pick && t.pick.o) || []) assert.deepEqual(explain(o.t, new Map(), []).unknown, [], o.t); }
  }
});

test('point 40: the closing talk waits for level 70 and every main quest; twelve keepers, Hugh last; it can be heard again', () => {
  const p = S.newProfile('An', 6); p.stats.level = 70; assert.equal(Own.closingWaits(p, false), false); assert.equal(Own.closingWaits(p, true), true); p.stats.level = 69; assert.equal(Own.closingWaits(p, true), false); p.stats.level = 70; p.flags.closing = true; assert.equal(Own.closingWaits(p, true), false);
  const who = [...new Set(Own.CLOSING.map((l) => l.who))]; assert.deepEqual(who, ['Tom', 'Sam', 'Ancient Tree', ...LAND_IDS.map((l) => Own.nameOf(l, 'keeper')), 'Hugh']); assert.equal(Own.CLOSING.at(-1).who, 'Hugh');
  for (const l of Own.CLOSING) { assert.deepEqual(explain(l.en, new Map(), []).unknown, [], l.en); assert.ok(l.vi && l.en.length < 135); }
  const j = srcOf('ui/journal.js'), m = srcOf('main.js'); assert.ok(j.includes('p.flags.closing ?') && j.includes('this.api.closing()') && m.includes('closing: () => closingTalk()') && m.includes('Own.closingWaits(profile, () => !Q.mainCurrent(profile))'));
  // (the checker) it waits for three quiet seconds (quietNews), never inside refresh(): the last exam's talk replaced it and the thanks were lost; the flag is set only when it was heard to the end
  const fn = (name) => { const i = m.indexOf(`function ${name}(`); return m.slice(i, m.indexOf('\n}', i)); }; assert.ok(!fn('refresh').includes('closing')); assert.ok(fn('quietNews').includes('closingTalk()')); assert.equal(m.split('flags.closing = true').length, 2); assert.match(m, /function closingTalk\(\) \{ ui\.dialogue\([^;]+\(\) => \{ profile\.flags\.closing = true; save\(\);/);
  let asked = 0; const young = S.newProfile('Bi', 6); assert.equal(Own.closingWaits(young, () => { asked++; return true; }), false); assert.equal(asked, 0, 'the quest list is not walked through for a child below level 70');
});

test('own stories: main.js asks for them (E, marks, arrow, card, things in the world) and every thing can be drawn', () => {
  const m = srcOf('main.js'), d = srcOf('world/ownprops.js'); for (const s of ["own.kind !== 'keep') return own", 'markers.push(...Own.marks(', 'const reading = isLand(L.NAME) && Own.searching(profile, L.NAME);', 'wild && !reading ? wild.guide', 'Own.card(profile, L.NAME, profile.grade)', 'ownProps.sync(L.NAME', 'Own.greeting(profile, r.land, id', 'if (ownProps) ownProps.clear()']) assert.ok(m.includes(s), s);
  for (const land of LAND_IDS) for (const t of placed(land)) assert.ok(new RegExp(`^  ${t.prop}\\(g`, 'm').test(d), t.prop);
  assert.ok(srcOf('ui/journal.js').includes('q.now(p)'));
});

// ---------------------------------------------------------------- (23/12, the second reader) what is said of the world must be true in the world
test('own stories: compass, places and heights in the lines are those of the map', () => {
  const mark = (land, id) => { const l = L.REGIONS[land].LANDMARKS.find((x) => x.id === id); return [l.x, l.z]; }, who = (land, id) => Own.personAt(land, id), thing = (land, id) => placed(land).find((t) => t.id === id).at, gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // desert: the caravan comes from Nadia's ruins in the west and walks east: right is south, left is north
  const cross = thing('desert', 'cross'), nadia = who('desert', 'nadia'); assert.ok(nadia[0] < cross[0] - 30); const right = mark('desert', 'oasis'), left = mark('desert', 'temple'), on = mark('desert', 'obelisk');
  assert.ok(right[1] - cross[1] > 10, 'oasis to the right'); assert.ok(cross[1] - left[1] > 30, 'temple to the left'); assert.ok(on[0] - cross[0] > 30 && Math.abs(on[1] - cross[1]) < 15, 'obelisk straight on'); assert.ok(cross[1] < LAND.desert.keeper[1], 'north of the town');
  assert.ok(thing('desert', 'camp')[1] - who('desert', 'amir')[1] > 20, 'south of Amir'); assert.ok(gap(thing('desert', 'camp'), mark('desert', 'camp')) < 9);
  // mountain: Freya stands highest of the four, Greta's stall is down in the valley; the rocks are halfway between the tower and the winter tree; the tracks lead east from the cave
  const M = L.REGIONS.mountain, h = (id) => M.groundHeight(...who('mountain', id)); for (const id of ['keeper', 'merchant', 'henrik']) assert.ok(h('freya') > h(id) + 0.5, id); assert.ok(h('merchant') < 1, 'Greta: down in the valley');
  const a = mark('mountain', 'tower'), b = mark('mountain', 'tree'); assert.ok(gap(thing('mountain', 'rocks'), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) < 4); assert.ok(thing('mountain', 'two')[0] > who('mountain', 'henrik')[0]);
  // the others
  assert.ok(who('ruins', 'theo')[0] < -20 && who('ruins', 'clio')[0] > 20 && who('ruins', 'keeper')[1] > 20); for (const [t, l] of [['stone', 'sundial'], ['diary', 'hall'], ['foot', 'court']]) assert.ok(gap(thing('ruins', t), mark('ruins', l)) < 8, t);
  assert.ok(L.REGIONS.ruins.decor.some((d) => /statue/.test(d.f) && gap([d.x, d.z], thing('ruins', 'foot')) < 5), 'a statue stands there'); for (const [t, l] of [['garden', 'garden'], ['stone', 'sundial']]) assert.ok(gap(thing('sky', t), mark('sky', l)) < 9, t);
  assert.ok(thing('sky', 'tree')[1] > mark('sky', 'palace')[1] + 8 && L.REGIONS.sky.decor.some((d) => /blossom/.test(d.f) && gap([d.x, d.z], thing('sky', 'tree')) < 4), 'a pink tree'); for (const id of ['yellow', 'blue', 'red', 'green']) assert.ok(gap(thing('fairy', id), mark('fairy', 'pond')) < 15, id);
  assert.ok(thing('volcano', 'fall')[0] < -8 && thing('volcano', 'thin')[0] > 8, 'one rock west, one east of the zigzag road'); for (const id of ['fall', 'thin']) assert.ok(L.REGIONS.volcano.decor.some((d) => /rock/.test(d.f) && gap([d.x, d.z], thing('volcano', id)) < 6), id + ': a big rock'); assert.ok(gap(thing('volcano', 'pool'), mark('volcano', 'pool')) < 11); for (const id of ['hot', 'bad', 'spring']) assert.ok(gap(thing('volcano', id), mark('volcano', 'cave')) < 15, id);
  for (const [t, l] of [['mine', 'mine'], ['camp', 'camp'], ['tunnel', 'tunnel']]) assert.ok(gap(thing('crystal', t), mark('crystal', l)) < 11, t); for (const t of ['lake', 'table']) assert.ok(thing('crystal', t)[1] > mark('crystal', 'lake')[1] + 10, t); assert.ok(thing('crystal', 'clear')[0] > who('crystal', 'otto')[0] + 5); assert.ok(who('crystal', 'juno')[0] > 20);
  assert.ok(gap(thing('city', 'tik'), mark('city', 'park')) < 10 && thing('city', 'tik')[1] < mark('city', 'station')[1]); assert.ok(L.REGIONS.dream.decor.some((d) => /toy_dragon/.test(d.f) && gap([d.x, d.z], thing('dream', 'toy')) < 6)); assert.ok(who('dream', 'wren')[0] > 20 && who('dream', 'basil')[0] < -20 && who('dream', 'merchant')[1] > 40);
});

test('own stories: nothing said against what the same people say elsewhere, nothing promised that does not come', () => {
  const said = (land) => talks(land).flatMap((l) => [l[0], l[1]].filter(Boolean)).join(' '), d = said('desert'), m = said('mountain'), r = said('ruins'), s = said('sky'), v = said('volcano'), c = said('city');
  assert.ok(!/never (went|been) to school|can read my own map/i.test(d), 'Amir keeps a notebook and writes messages: he can read'); assert.ok(!/tonight, nobody|Good evening/.test(d), 'the caravan comes at any hour');
  assert.ok(!/more footprints|footprints that are even smaller/.test(m), "no lamb's footprints before the lamb was born"); assert.ok(RESIDENTS.ruins[0].note.easy[3].includes('tower') && /Aldo opened his (own )?tower/.test(r) && !/his (own )?house/.test(r), "Theo's own page says the books went to the tower");
  assert.ok(/Aria rang my bells/.test(s) && !/Will you ring them/.test(s), 'the child is not asked for something she can never do'); assert.ok(!/ten years/.test(v), 'the noise began last night'); assert.ok(!/park board|already here/.test(c));
  assert.ok(/called me by my real name/.test(Own.CLOSING.map((l) => l.en).join(' ')) && srcOf('game/saga.js').includes('Say his real name'));
});

test('own stories: the rules of the race cannot be guessed without reading them', () => {
  const s = Own.OWN.fairy.steps.find((x) => x.who === 'rules'); assert.deepEqual(s.ask.map((a) => a.o[0]), ['hear the bell', 'push', 'stop and help']); for (const a of s.ask) assert.ok(!/sleep|sit down|always|please|laugh/i.test(a.o.join(' ')), 'no option that is only silly');
});

test('own stories: the things stand clear of trees, houses and rocks, and what lies flat follows the slope', () => {
  const WIDE = { tent: 1.8, cart: 1.2, sheep: 1, robot: 0.8, spring: 1.2, hole: 0.9, table: 0.9, slab: 0.8, board: 1, post: 0.6 };
  for (const land of LAND_IDS) for (const t of placed(land)) if (!t.up) for (const o of L.REGIONS[land].SOLIDS) assert.ok(Math.hypot(o.x - t.at[0], o.z - t.at[1]) >= (o.r || 0) + (WIDE[t.prop] || 0.5), `${land}.${t.id} stands in something at ${o.x},${o.z}`);
  const flat = /const FLAT = new Set\(\[([^\]]+)\]/.exec(srcOf('world/ownprops.js'))[1]; for (const p of ['prints', 'plank', 'paper', 'hole', 'spring', 'heap']) assert.ok(flat.includes(`'${p}'`), p);
});

test('own stories: the end says one thing, and promises a reward only when one waits', () => {
  const m = srcOf('main.js'), i = m.indexOf('function playOwn('), f = m.slice(i, m.indexOf('\n}', i)); assert.ok(f.includes('Q.mainToClaim(profile).some(') && f.includes('profile.toldMain[id] = 1') && f.includes("(pay ? ' Mở sổ nhiệm vụ"));
  const p = fresh('sky'); p.flags.boss8 = true; assert.ok(Q.mainToClaim(p).some((q) => q.id === 'sky_own')); Q.claimMain(p, 'sky_own'); p.own = { sky: { s: 99, done: 1 } }; assert.ok(!Q.mainToClaim(p).some((q) => q.id === 'sky_own'), 'paid once');
});

test('landquests: the map is put back for the tests that follow in one process', () => { L.setRegion(REGION0); assert.equal(L.NAME, REGION0); });
