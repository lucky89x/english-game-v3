// (26/12, turn 163) Two windows of the game, or two computers that share Documents through OneDrive: no child and no evening is lost without a way back, and a child who was deleted
// on purpose stays deleted. Every "window" and "computer" here is its own copy of save.js, as in real life; the desktop app is its real main.js with a stand-in for Electron.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module';
import * as M from '../src/core/merge.js'; import * as S0 from '../src/core/save.js'; import { KEPT, KEEP, keep, readKept } from '../src/core/kept.js'; import * as I from '../src/core/imports.js';
const copy = (x) => JSON.parse(JSON.stringify(x)), need = createRequire(import.meta.url);
const disk = () => ({ o: {}, full: false, getItem(k) { return k in this.o ? this.o[k] : null; }, setItem(k, v) { if (this.full && !/machine$/.test(k)) throw new Error('quota'); this.o[k] = String(v); }, removeItem(k) { delete this.o[k]; } });
const kid = (id, name, level = 1) => { const p = S0.newProfile(name, 6, id); p.stats.level = level; return p; };
const levels = (s) => Object.fromEntries(s.profiles.map((p) => [p.name, p.stats.level]));
let made = 0;
/** One window: a fresh save.js. st: the page storage; file: { read, write } of the desktop app. Everything runs with its own globals. */
async function win(st, file = null) {
  const S = await import(`../src/core/save.js?w=${++made}`), as = (f) => { const a = globalThis.localStorage, b = globalThis.eqDesktop; globalThis.localStorage = st; globalThis.eqDesktop = file || undefined; try { return f(); } finally { globalThis.localStorage = a; globalThis.eqDesktop = b; } };
  const w = { S, st, link: S.link, store: null, me: null, open() { w.store = as(() => S.load()); return w; }, add(p) { w.store.profiles.push(p); as(() => S.persist(w.store)); return p; },
    play(id) { w.me = w.store.profiles.find((p) => p.id === id); S.link.active = w.me; S.link.lost = ''; return w.me; }, save(now) { return as(() => { if (S.link.lost) return S.link.lost; S.markSaved(w.me, now); w.store.last = w.me.id; S.persist(w.store); return S.link.lost; }); },
    hear() { return as(() => { S.sync(w.store); return S.link.lost || (S.link.won ? 'won' : ''); }); }, drop(id, now) { as(() => { S.deleteChild(w.store, id, now); S.persist(w.store); }); }, other(text, base) { as(() => { S.syncFile(w.store, text, base); S.persist(w.store); }); return S.link.lost; }, as, kept: () => readKept(st).map((x) => `${x.profile.name} ${x.profile.stats.level}`) };
  return w;
}
const cloud = (text = '') => ({ text, asides: 0, readSave() { return this.text; }, writeSave(t) { this.text = t; }, keepCopy() { this.asides += 1; return 'store-rescue-1.json'; } });
const start = async (...kids) => { const st = disk(), a = await win(st); a.open(); for (const k of kids) a.add(k); return { st, a }; };

test('two tabs, two different children: both simply go on, nobody stops, nothing is put aside', async () => {
  const { st, a } = await start(kid('an', 'An', 5), kid('bi', 'Bi', 7)), b = (await win(st)).open(); a.play('an'); b.play('bi'); const an = a.me, bi = b.me;
  for (let i = 0; i < 6; i++) { an.stats.exp += 5; an.stats.level += 1; bi.home = { items: [] }; assert.equal(a.save(1000 + i), ''); assert.equal(b.hear(), ''); bi.stats.level += 1; an.x = i; b.store.profiles[0].home = { items: [] }; assert.equal(b.save(1000 + i), ''); if (i % 2) assert.equal(a.hear(), ''); }
  a.save(2000); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { An: 11, Bi: 13 }); assert.ok(a.me === an && a.store.profiles.includes(an) && b.store.profiles.includes(bi), 'the child being played is still the same object'); assert.deepEqual(a.kept(), []); assert.equal(a.link.told.length + b.link.told.length, 0);
});
test('two tabs, one child: the level 9 stays, the old tab stops and never writes over it', async () => {
  const { st, a } = await start(kid('an', 'An')), b = (await win(st)).open(); a.play('an'); b.play('an'); b.me.stats.level = 9; b.save(100); a.me.stats.gold += 3;
  assert.equal(a.save(9e12), 'other', 'the closing old tab, later by the clock'); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { An: 9 }); assert.deepEqual(a.kept(), ['An 1'], 'its own play is put aside'); a.save(9e12 + 1); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { An: 9 });
  const c = (await win(st)).open(); assert.equal(c.play('an').stats.level, 9);
});
test('two tabs, one child: hearing of the other one an idle tab stops at once; both played: one stays, one stops, and it ends', async () => {
  const { st, a } = await start(kid('an', 'An', 3)), b = (await win(st)).open(); a.play('an'); b.play('an'); a.me.time = { d: { x: [1] } }; a.me.stats.hp = 5; b.me.stats.exp = 20; b.save(10); assert.equal(a.hear(), 'other'); assert.deepEqual(a.kept(), [], 'nothing of its own: no copy');
  for (const [x, y] of [[4, 6], [6, 4], [5, 5]]) { const { st: s, a: p } = await start(kid('an', 'An', 3)), q = (await win(s)).open(), w = [p, q]; p.play('an'); q.play('an'); p.me.stats.level = x; q.me.stats.level = y; p.me.quests.a = 1; q.me.quests.b = 1; p.save(50); let i = 1, n = 0, r = ''; do { r = w[i].hear(); if (r === 'won') w[i].save(60 + n); i = 1 - i; n += 1; } while (r === 'won' && n < 9);
    assert.equal(r, 'other', `${x} ${y}`); assert.ok(n <= 3); assert.equal(levels(JSON.parse(s.o[S0.KEY])).An, Math.max(x, y)); assert.equal([p, q].filter((z) => z.link.lost).length, 1); assert.equal(readKept(s).length, 1); }
});
test('a child deleted in one tab does not come back from the other; what was played there meanwhile is put aside', async () => {
  const { st, a } = await start(kid('an', 'An', 3), kid('bi', 'Bi', 4)), b = (await win(st)).open(), c = (await win(st)).open(); a.play('bi'); b.play('an'); c.play('bi'); c.hear(); b.me.stats.level = 5; a.drop('an', 100);
  assert.equal(b.save(50), 'gone'); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { Bi: 4 }); assert.deepEqual(b.kept(), ['An 5']); assert.equal(c.hear(), ''); c.me.stats.level = 6; c.save(300); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { Bi: 6 });
  // taken back on purpose: she lives in every window again
  a.as(() => { const I2 = readKept(st)[0].profile, s = a.store; a.S.sync(s); a.S.importProfile(s, S0.exportProfile(I2)); a.S.persist(s); }); assert.equal(c.hear(), ''); assert.deepEqual(levels(c.store), { Bi: 6, An: 5 }); c.save(400); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { Bi: 6, An: 5 });
});
test('two computers, one file: An on one and Minh on the other are both there, whichever save has the higher number', async () => {
  for (const [na, nb] of [[1, 9], [9, 1]]) {
    const f = cloud(), pc1 = await win(disk(), f), pc2 = await win(disk(), cloud()); pc1.open(); pc1.add(kid('an', 'An', 4)); for (let i = 0; i < na; i++) { pc1.play('an'); pc1.save(); } pc2.open(); pc2.add(kid('mi', 'Minh', 8)); for (let i = 0; i < nb; i++) { pc2.play('mi'); pc2.save(); }
    const again = await win(pc2.st, f); again.open(); assert.deepEqual(new Set(Object.keys(levels(again.store))), new Set(['An', 'Minh'])); assert.deepEqual(again.kept(), []); assert.deepEqual(again.link.told, []); again.play('mi'); again.save(); assert.deepEqual(new Set(Object.keys(levels(JSON.parse(f.text)))), new Set(['An', 'Minh']));
    const back = await win(pc1.st, f); back.open(); assert.equal(back.store.profiles.length, 2);
  }
});
test('two computers, one child, one after the other: the newer one is taken without a word, also with a wrong clock', async () => {
  const f = cloud(), s1 = disk(), s2 = disk(); let a = await win(s1, f); a.open(); a.add(kid('an', 'An', 4)); a.play('an'); a.save(4e12);      // this computer lives in the year 2096
  for (let i = 0; i < 6; i++) { const w = await win(i % 2 ? s1 : s2, f); w.open(); assert.equal(w.play('an').stats.level, 4 + i, 'round ' + i); w.me.stats.level += 1; w.me.stats.gold = i % 2 ? 0 : 50; w.save(i % 2 ? 4e12 : 1000 + i); assert.deepEqual(w.kept(), []); assert.deepEqual(w.link.told, []); }
  // a grade changed by the parent on one of them (no level, no gold) is kept too
  const p = await win(s1, f); p.open(); p.as(() => { p.S.setGrade(p.store, 'an', 8); p.S.persist(p.store); }); const q = await win(s2, f); q.open(); assert.equal(q.store.profiles[0].grade, 8); assert.deepEqual(q.kept(), []);
});
test('two computers, one child, both without the net: the farther one stays, the other is put aside and the parent reads it', async () => {
  const f = cloud(), s1 = disk(), s2 = disk(), a = await win(s1, f); a.open(); a.add(kid('an', 'An', 4)); a.play('an'); a.save(10); const b = await win(s2, f); b.open(); const alone = cloud(f.text), b2 = await win(s2, alone); b2.open(); b2.play('an'); b2.me.stats.level = 7; b2.save(20); a.me.stats.level = 5; a.save(9e12);
  const c = await win(s2, f); c.open(); assert.deepEqual(levels(c.store), { An: 7 }); assert.deepEqual(c.kept(), ['An 5']); assert.equal(c.link.told.length, 1); assert.match(c.link.told[0], /Hồ sơ An có hai bản khác nhau.*cấp 7.*cấp 5.*đã được cất/); c.play('an'); c.save(30);
  const d = await win(s1, f); d.open(); assert.deepEqual(levels(d.store), { An: 7 }); assert.deepEqual(d.link.told, [], 'the first computer sees one child that has all of it'); const e = await win(s2, f); e.open(); assert.deepEqual(e.link.told, []);
});
test('two computers: a deleted child does not come back from the file or the page storage; one who was played on after that is put aside; taken back is taken back', async () => {
  const f = cloud(), s1 = disk(), s2 = disk(), a = await win(s1, f); a.open(); a.add(kid('an', 'An', 4)); a.add(kid('bi', 'Bi', 2)); a.play('an'); a.save(10); a.play('bi'); a.save(11); const b = await win(s2, f); b.open(); b.play('bi'); b.save(12); a.other(f.text, ''); a.drop('an', 20);
  let c = await win(s2, f); c.open(); assert.deepEqual(levels(c.store), { Bi: 2 }); assert.deepEqual(c.kept(), []); c.play('bi'); c.save(5); assert.deepEqual(levels(JSON.parse(f.text)), { Bi: 2 }); const old = s1.o[S0.KEY]; c = await win(s1, f); c.open(); assert.deepEqual(levels(c.store), { Bi: 2 }); assert.ok(old.includes('"gone"'));
  const s3 = disk(); s3.o[S0.KEY] = JSON.stringify({ version: 2, last: '', seq: 99, profiles: [{ ...kid('an', 'An', 6) }] }); const o = await win(s3, f); o.open(); assert.deepEqual(levels(o.store), { Bi: 2 }, 'a computer that had been away'); assert.deepEqual(o.kept(), ['An 6']); assert.match(o.link.told[0], /An đã bị xoá.*cấp 6.*đã được cất/);
  o.as(() => { o.S.restoreProfile(o.store, JSON.stringify({ version: 2, profiles: [kid('an', 'An', 6)] }), 'an'); o.S.persist(o.store); }); for (const s of [s1, s2, s3, s1]) { const w = await win(s, f); w.open(); assert.deepEqual(levels(w.store), { Bi: 2, An: 6 }); w.play('bi'); w.save(); }
});
test('a file or an old day taken on purpose wins over a window that still plays the other copy; that one is put aside', async () => {
  const { st, a } = await start(kid('an', 'An', 9)), b = (await win(st)).open(); b.play('an'); b.save(5); b.me.stats.level = 10; a.as(() => { a.S.sync(a.store); a.S.importProfile(a.store, S0.exportProfile(kid('an', 'An', 4))); a.S.persist(a.store); });
  assert.equal(b.hear(), 'other'); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { An: 4 }); assert.deepEqual(b.kept(), ['An 10']); const c = (await win(st)).open(); assert.deepEqual(levels(c.store), { An: 4 });
});
test('a game from before this turn: what it played, and a child it does not know of, are not lost', async () => {
  const f = cloud(), s1 = disk(), a = await win(s1, f); a.open(); a.add(kid('an', 'An', 4)); a.add(kid('bi', 'Bi', 2)); a.play('an'); a.save(10);
  const old = JSON.parse(f.text); old.profiles[0].stats.level = 6; old.profiles.splice(1, 1); old.seq += 1; f.text = JSON.stringify(old);      // it knows no marks and simply writes what it holds
  a.me.stats.gold = 1; assert.equal(a.other(f.text, s1.o[S0.KEY]), 'other', 'in the running game the farther one stays'); assert.deepEqual(levels(a.store), { An: 6, Bi: 2 });
  const s2 = disk(); s2.o[S0.KEY] = JSON.stringify({ version: 2, last: 'an', seq: 3, profiles: [kid('an', 'An', 3)] }); const g = cloud(JSON.stringify({ version: 2, last: 'an', seq: 5, profiles: [kid('an', 'An', 5), kid('mi', 'Minh', 2)] })), b = await win(s2, g); b.open(); assert.deepEqual(levels(b.store), { An: 5, Minh: 2 }); assert.deepEqual(b.kept(), ['An 3'], 'without marks nothing is proven: the other one is kept');
  const m = S0.migrate(JSON.parse(JSON.stringify(a.store))); assert.equal(m.profiles.length, 2); assert.equal(m.version, 2, 'the same layout: an older game reads it');
});
test('a broken file, no file, a file of a newer game, a full machine', async () => {
  const s = disk(), f = cloud(), a = await win(s, f); a.open(); assert.equal(a.store.profiles.length, 0); a.add(kid('an', 'An', 4)); f.text = '{"version":2,"profi'; let b = await win(s, f); b.open(); assert.deepEqual(levels(b.store), { An: 4 }); assert.equal(f.asides, 1, 'a copy before it is written over'); assert.equal(b.S.loadInfo.lost, false);
  f.text = JSON.stringify({ version: 99, profiles: [] }); b = await win(s, f); b.open(); assert.equal(f.asides, 2); assert.equal((await win(disk(), f)).open().S.loadInfo.lost, true, 'the parent is told'); f.text = ''; b = await win(s, f); b.open(); assert.deepEqual(levels(b.store), { An: 4 });
  // the page storage is broken: its spare copy and the file are put together
  s.o[S0.KEY] = '{'; s.o[S0.KEY + '.bak'] = JSON.stringify({ version: 2, last: '', profiles: [kid('an', 'An', 3)] }); f.text = JSON.stringify({ version: 2, last: '', seq: 9, profiles: [kid('an', 'An', 4), kid('bi', 'Bi', 1)] }); b = await win(s, f); b.open(); assert.equal(b.S.loadInfo.recovered, 'bak'); assert.deepEqual(levels(b.store), { An: 4, Bi: 1 });
  // the page storage is full: the file has the last evening, and it is known to be the newer one
  const t = disk(), g = cloud(), c = await win(t, g); c.open(); c.add(kid('an', 'An', 3)); c.play('an'); c.save(10); t.full = true; c.me.stats.level = 9; assert.throws(() => c.save(20)); assert.throws(() => c.save(21)); let d = await win(t, g); d.open(); assert.deepEqual(levels(d.store), { An: 9 }); assert.equal(d.S.loadInfo.recovered, 'newer-file'); assert.deepEqual(d.link.told, []); t.full = false; d.play('an'); d.save(30); assert.deepEqual(levels(JSON.parse(t.o[S0.KEY])), { An: 9 });
  // full, and two evenings: with no room for the list the other one stands among the children
  const u = disk(), h = cloud(), e = await win(u, h); e.open(); e.add(kid('an', 'An', 3)); e.play('an'); e.save(10); const far = JSON.parse(h.text); far.profiles[0].stats.level = 8; M.stamp(far.profiles[0], 'pcother', 15); e.me.stats.level = 5; e.save(20); u.full = true; h.text = JSON.stringify(far); const v = await win(u, h); v.open(); assert.deepEqual(levels(v.store), { An: 8, 'An (2)': 5 }); assert.match(v.link.told[0], /tên “An \(2\)”/);
});
test('the parents\' account: one, never put aside; two old saves that both called their child "legacy" are two children', async () => {
  const boss = (id) => Object.assign(kid(id, 'Admin'), { admin: true }), st = (...p) => ({ version: 2, last: '', profiles: p }), a = st(boss('x'), kid('an', 'An')), r = M.mergeStores(a, st(boss('y'), kid('mi', 'Minh'))); assert.deepEqual(a.profiles.map((p) => p.id), ['x', 'an', 'mi']); assert.equal(r.lost.length, 0);
  const b = st(boss('x')), other = boss('x'); other.stats.level = 9; b.profiles[0].stats.gold = 5; assert.equal(M.mergeStores(b, st(other)).lost.length, 0); assert.equal(M.mergeStores(st(kid('an', 'An')), st(boss('y'))).lost.length, 0); assert.equal(M.dropChild(b, 'x'), null);
  const old = (name, day) => Object.assign(kid('legacy', name), { created: `2026-11-${day}T00:00:00.000Z` }), p = st(old('An', 17)), q = st(old('Minh', 18)), p1 = copy(p), q1 = copy(q); M.mergeStores(p, copy(q)); M.mergeStores(q, copy(p1)); const ids = (s) => s.profiles.map((x) => x.id + x.name).sort(); assert.equal(p.profiles.length, 2); assert.deepEqual(ids(p), ids(q)); M.mergeStores(p, q1); M.mergeStores(q, copy(p)); assert.deepEqual(ids(p), ids(q)); assert.equal(q.profiles.length, 2);
});
test('the family ship: what each window added is added up, a reward is not paid twice, both computers agree', () => {
  const f = (pts, scores, claimed, week = 5) => ({ version: 2, last: '', profiles: [], family: { pts, week, scores, claimed, last: null, snap: {} } }), base = f(100, { an: 10 }, { an: 1 }), a = f(130, { an: 40 }, { an: 2 }), b = f(120, { an: 10, bi: 20 }, { an: 1 });
  M.mergeStores(a, copy(b), { base }); assert.deepEqual([a.family.pts, a.family.scores, a.family.claimed], [150, { an: 40, bi: 20 }, { an: 2 }]); const c = f(130, { an: 40 }, {}); M.mergeStores(c, f(120, { bi: 20 }, { bi: 3 })); assert.deepEqual([c.family.pts, c.family.scores, c.family.claimed], [130, { an: 40, bi: 20 }, { bi: 3 }]); const d = f(5, { an: 1 }, {}, 6); M.mergeStores(d, f(9, { an: 9 }, {}, 5)); assert.deepEqual(d.family.scores, { an: 1 });
});
test('the list of copies: the newest, then each child\'s farthest; the marks stay short; a normal save reads nothing', async () => {
  const d = disk(); keep(d, kid('bi', 'Bi', 2), 1); for (let i = 0; i < 12; i++) assert.ok(keep(d, kid('an', 'An', 20 + i), 2 + i)); assert.equal(readKept(d).length, KEEP); assert.ok(readKept(d).some((x) => x.profile.id === 'bi'), 'the small sister is not pushed out'); assert.equal(readKept(d)[0].profile.stats.level, 31); assert.equal(I.KEPT, KEPT); assert.equal(KEPT, S0.KEY + '.kept');
  const p = kid('an', 'An'); for (let i = 0; i < 40; i++) M.stamp(p, 'm' + i, 100 + i); assert.ok(Object.keys(p.marks).length <= M.MARKS_MAX && p.marks.m39); M.stamp(p, 'm39', 5); assert.equal(p.marks.m39, 140, 'a clock put back does not turn the marks back');
  const { a } = await start(kid('an', 'An', 5)); a.play('an'); a.save(); const real = JSON.parse; let reads = 0; JSON.parse = (...x) => { reads += 1; return real(...x); }; try { for (let i = 0; i < 5; i++) { a.me.stats.gold += 1; a.save(); } } finally { JSON.parse = real; } assert.equal(reads, 0, 'no merge, no reading at a normal save');
});
test('the desktop app: a file from another computer is not written over; the game gets it, and its next save is written', async () => {
  const Module = need('node:module'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eqtwo')), heard = {}, real = Module._load, id = need.resolve('../desktop/main.js');
  const electron = { app: { commandLine: { appendSwitch() {} }, getPath: () => dir, isPackaged: false, requestSingleInstanceLock: () => true, on() {}, quit() {}, whenReady: () => ({ then() {} }) }, protocol: { registerSchemesAsPrivileged() {} }, ipcMain: { on: (k, fn) => { heard[k] = fn; } } };
  Module._load = function (n, ...r) { return n === 'electron' ? electron : real.call(this, n, ...r); };
  try {
    need('../desktop/main.js'); const at = path.join(dir, 'EnglishQuest', 'store.json'), bk = path.join(dir, 'EnglishQuest', 'backups'), sent = [], e = { sender: { send: (...x) => sent.push(x) } }, file = { readSave() { const q = {}; heard['eq-read-save'](q); return q.returnValue; }, writeSave: (t) => heard['eq-write-save'](e, t), keepCopy: (k) => { const q = {}; heard['eq-keep-copy'](q, k); return q.returnValue; } };
    const a = await win(disk(), file); a.open(); a.add(kid('an', 'An', 4)); a.play('an'); a.save(); assert.equal(sent.length, 0); const other = JSON.stringify({ version: 2, last: 'mi', seq: 2, profiles: [kid('mi', 'Minh', 8)] }); fs.writeFileSync(at, other);
    a.me.stats.level = 5; a.save(); assert.equal(fs.readFileSync(at, 'utf8'), other, 'not written over'); assert.equal(sent.length, 1); assert.equal(sent[0][0], 'eq-other-save'); assert.equal(sent[0][1], other); assert.equal(a.other(sent[0][1], sent[0][2]), ''); assert.deepEqual(levels(JSON.parse(fs.readFileSync(at, 'utf8'))), { An: 5, Minh: 8 }); assert.equal(a.me, a.store.profiles[0]); a.save(); assert.equal(sent.length, 1, 'no second time'); assert.deepEqual(a.kept(), []);
    fs.writeFileSync(at, '{"vers'); a.save(); assert.deepEqual(levels(JSON.parse(fs.readFileSync(at, 'utf8'))), { An: 5, Minh: 8 }); assert.equal(fs.readdirSync(bk).filter((x) => x.includes('rescue')).length, 1, 'a broken file is put aside, then written'); assert.match(file.keepCopy('rescue'), /^store-rescue-\d+\.json$/); assert.match(file.keepCopy(), /^store-before-\d+\.json$/);
    assert.match(fs.readFileSync(new URL('../desktop/preload.js', import.meta.url), 'utf8'), /onOtherSave: \(fn\) => ipcRenderer\.on\('eq-other-save', \(_e, text, base\) => fn\(/);
  } finally { Module._load = real; delete need.cache[id]; fs.rmSync(dir, { recursive: true }); }
});
test('an import that cannot be written keeps the children another window has just added', async () => {
  const st = disk(); globalThis.localStorage = undefined; const s = S0.load(st); s.profiles.push(kid('an', 'An', 9)); S0.persist(s, st); const b = (await win(st)).open(); b.add(kid('mi', 'Minh', 3)); const set = st.setItem; st.setItem = function (k, v) { if (k === S0.KEY) throw new Error('quota'); set.call(this, k, v); };
  assert.throws(() => I.applyImport(s, S0.exportProfile(kid('an', 'An', 2)), st, 5), /vẫn giữ nguyên/); assert.deepEqual(levels(s), { An: 9, Minh: 3 }); st.setItem = set; S0.persist(s, st); assert.deepEqual(levels(JSON.parse(st.o[S0.KEY])), { An: 9, Minh: 3 }); assert.equal(I.importCheck(s, S0.exportProfile(s.profiles[0])).same, true);
});
