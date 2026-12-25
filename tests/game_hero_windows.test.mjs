// (25/12, turn 158) The windows of the hero, the parts that need no browser: news that waits its turn, what a level gives, the word book, files of the parents, pictures.
import { exampleOf } from '../src/core/examples.js'; import { BOOK_SENTENCES } from '../src/core/booksentences.js';
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import * as N from '../src/core/news.js'; import * as W from '../src/core/wordbook.js'; import * as I from '../src/core/imports.js'; import * as S from '../src/core/save.js';
import * as IC from '../src/core/icons.js'; import { showsOn, PARTS } from '../src/core/wardrobe.js'; import { ITEMS, playerAtk } from '../src/core/rules.js'; import { pageKey } from '../src/ui/pagekeys.js'; import { LevelCard } from '../src/ui/levelcard.js';
const root = fileURLToPath(new URL('..', import.meta.url)), srcOf = (f) => fs.readFileSync(root + f, 'utf8').replace(/\r/g, '');
const unitsOf = (g) => Array.from({ length: 12 }, (_, i) => JSON.parse(srcOf(`data/learning/g${g}_u${String(i + 1).padStart(2, '0')}.json`)));
const disk = (o = {}) => ({ o, getItem: (k) => (k in o ? o[k] : null), setItem(k, v) { o[k] = String(v); }, removeItem(k) { delete o[k]; } });

test('news: no message hides the news before it', () => {
  const q = new N.NewsLine(); assert.ok(N.isNews('🎁 Quà hằng ngày') && N.isNews('⚠ Máy hết chỗ') && !N.isNews('+40 máu'));
  assert.equal(q.push('🎁 Quà hằng ngày: 20 vàng', false, 0).text, '🎁 Quà hằng ngày: 20 vàng');
  assert.equal(q.push('📜 Nhiệm vụ mới', false, 10), null, 'the second news waits'); assert.equal(q.push('📜 Nhiệm vụ mới', false, 20), null); assert.equal(q.wait.length, 1, 'the same line is not kept twice');
  assert.equal(q.push('+40 máu', false, 500).text, '+40 máu', 'what the child has just done is answered at once');
  const seen = []; for (let t = 600; t < 30000; t += 200) { const x = q.tick(t); if (x) seen.push([x.text, t]); }
  assert.deepEqual(seen.map((x) => x[0]), ['🎁 Quà hằng ngày: 20 vàng', '📜 Nhiệm vụ mới'], 'both are read in the end'); assert.ok(seen[1][1] - seen[0][1] >= 2200, 'each stands long enough');
  q.clear(); assert.equal(q.tick(99999), null); assert.ok(N.readTime('x'.repeat(200)) === 7000 && N.readTime('a') === 2200);
});
test('a level gained: the card says the health, the attack, the point and the goods that are new', () => {
  const p = S.newProfile('An', 6); p.stats.level = 5; const g = N.levelGains(p, 4, 5, ['village', 'harbor']);
  assert.equal(p.stats.level, 5); assert.ok(g.hp[1] > g.hp[0] && g.atk[1] >= g.atk[0]); assert.equal(g.points, 1); assert.equal(g.hp[1], S.maxHp(p)); assert.equal(g.atk[1], playerAtk(p));
  const sellers = [...new Set(Object.values(ITEMS).map((x) => x.seller).filter(Boolean))]; let some = 0;
  for (let l = 2; l <= 70; l++) { const x = N.levelGains(p, l - 1, l, sellers); some += x.goods.length; for (const id of x.goods) assert.equal(ITEMS[id].level, l); assert.deepEqual(N.levelGains(p, l - 1, l, []).goods, []); }
  assert.ok(some > 10, 'goods come with the levels');
});
test('word book: every word of the 48 Units is in it, with its mark, found with and without accents', () => {
  for (const g of [6, 7, 8, 9]) { const units = unitsOf(g); let sentences = 0, all = 0;
    for (let n = 1; n <= 12; n++) { const l = W.wordsOf(units, g, n, {}, 0), want = new Set(units[n - 1].vocabulary.map((v) => v.word.toLowerCase())); assert.equal(l.length, want.size, `g${g} u${n}`); assert.equal(W.countOf(l).new, l.length);
      for (const w of l) { all++; const s = W.sentenceOf(w.id, w.word); assert.ok(s && s.length === 3 && s[1].trim(), `${w.id} has a sentence`); sentences++; assert.ok(!/___|\[\[|\]\]/.test(s.join('')), w.id); if (exampleOf(w.id)) assert.ok(s.join('').toLowerCase().includes(w.word.toLowerCase()), w.id); } }
    assert.equal(sentences, all, `grade ${g}`); }
  // (turn 159) the sentences written for the book alone: never for a word that has a gap sentence, one [[word]] in the form the sentence needs, no Vietnamese, short
  let own = 0; for (const [u, list] of Object.entries(BOOK_SENTENCES)) { const vocab = new Set(unitsOf(+u[1])[+u.slice(4) - 1].vocabulary.map((v) => v.word.toLowerCase())); for (const [w, s] of Object.entries(list)) { own++; const id = `${u}:${w}`; assert.ok(vocab.has(w), id); assert.ok(!exampleOf(id), `${id} is in examples.js too`); assert.equal((s.match(/\[\[[^\[\]]+\]\]/g) || []).length, 1, id); const t = s.replace(/\[\[|\]\]/g, ''); assert.ok(t.length <= 100 && /^[A-Z"]/.test(t) && /[.!?]$/.test(t), id); } }
  assert.ok(own > 370, `${own}`);
  const units = unitsOf(6), id = 'g6_u01:' + units[0].vocabulary[0].word.toLowerCase(), l = W.wordsOf(units, 6, 1, { [id]: { box: 3, due: 9, seen: 3, right: 3, wrong: 0 } }, 1);
  assert.equal(l[0].state, 'known'); assert.equal(l[0].again, false); assert.equal(W.filtered(l, 'known').length, 1); assert.equal(W.filtered(l, 'all').length, l.length);
  assert.equal(W.stateOf({ box: 1 }), 'learning'); assert.ok(W.again({ box: 1, wrong: 2, due: 50 }, 1)); assert.ok(W.again({ box: 3, wrong: 0, due: 1 }, 1));
  assert.ok(W.search(units, 6, 'truong').some((w) => /trường/.test(w.vi))); assert.ok(W.search(units, 6, 'TRƯỜNG').length); assert.ok(W.search(units, 6, 'school').length); assert.deepEqual(W.search(units, 6, '  '), []); assert.deepEqual(W.search(units, 6, 'zzzz'), []);
  const u8 = unitsOf(8); assert.match(W.search(u8, 8, 'trường')[0].vi, /trường/, 'typed with accents: trường before trưởng'); assert.ok(W.extras('school', W.search(u8, 8, 'school')).some((w) => w.word === 'school' && w.unit === 0), 'a word of no Unit is found too'); assert.deepEqual(W.extras('zzzz'), []); assert.deepEqual(W.extras(''), []);
});
test('a file never takes the place of a child without a copy put aside, and the copy can be taken back', () => {
  const st = S.emptyStore(), p = S.newProfile('An', 6); p.stats.level = 20; st.profiles.push(p); const older = JSON.parse(JSON.stringify(p)); older.stats.level = 3; const file = S.exportProfile(older), d = disk();
  assert.equal(I.importCheck(st, 'not a file').ok, false); const c = I.importCheck(st, file); assert.ok(c.ok && !c.same); assert.equal(c.here.level, 20); assert.equal(c.mine.level, 3); assert.equal(st.profiles[0].stats.level, 20, 'looking changes nothing');
  I.applyImport(st, file, d, 1); assert.equal(st.profiles.length, 1); assert.equal(st.profiles[0].stats.level, 3); assert.equal(I.keptProfiles(d)[0].level, 20);
  I.takeBack(st, 0, d, 2); assert.equal(st.profiles[0].stats.level, 20); assert.equal(I.keptProfiles(d)[0].level, 3, 'the other one is kept now');
  const full = { getItem: () => null, setItem() { throw new Error('full'); }, removeItem() {} }; assert.throws(() => I.applyImport(st, file, full, 3), /vẫn giữ nguyên/); assert.equal(st.profiles[0].stats.level, 20, 'no room for the copy: nothing is replaced');
});
test('an import that cannot be saved changes nothing, neither on the disk nor in the game; much progress is not pushed out by many small files', () => {
  const st = S.emptyStore(), p = S.newProfile('An', 6); p.stats.level = 50; st.profiles.push(p); const d = disk(); S.persist(st, d); const file = (l) => { const o = JSON.parse(JSON.stringify(p)); o.stats.level = l; return S.exportProfile(o); };
  const real = d.setItem; d.setItem = function (k, v) { if (k === S.KEY) throw new Error('quota'); real.call(this, k, v); };
  assert.throws(() => I.applyImport(st, file(3), d, 1), /vẫn giữ nguyên/); assert.equal(st.profiles.length, 1); assert.equal(st.profiles[0].stats.level, 50, 'the game goes on with the real child'); assert.equal(JSON.parse(d.o[S.KEY]).profiles[0].stats.level, 50);
  d.setItem = real; for (let l = 1; l <= 9; l++) I.applyImport(st, file(l), d, 10 + l); assert.equal(I.keptProfiles(d).length, 5); assert.ok(I.keptProfiles(d).some((x) => x.level === 50), 'nine files later the real child is still there');
  const i = I.keptProfiles(d).findIndex((x) => x.level === 50); d.setItem = function (k, v) { if (k === S.KEY) throw new Error('quota'); real.call(this, k, v); }; assert.equal(I.takeBack(st, i, d, 30), null); assert.ok(I.keptProfiles(d).some((x) => x.level === 50), 'not saved, so the copy stays');
  d.setItem = real; I.takeBack(st, I.keptProfiles(d).findIndex((x) => x.level === 50), d, 31); assert.equal(JSON.parse(d.o[S.KEY]).profiles[0].stats.level, 50, 'taken back and written');
  for (const bad of ['null', '5', '"x"', '[]', '{}', '']) { const c = I.importCheck(st, bad); assert.equal(c.ok, false); assert.ok(!/Cannot|undefined|Unexpected/.test(c.why), c.why); }
});
test('the level-up card: a strip in a fight, the whole card when the fight is over', () => {
  const c = Object.create(LevelCard.prototype), cls = new Set(['hidden']); Object.assign(c, { wait: null, left: 0, strip: false, told: false, calm: 9, api: {}, draw() { cls.delete('hidden'); }, el: { classList: { add: (x) => cls.add(x), remove: (x) => cls.delete(x), contains: (x) => cls.has(x), toggle: (x, on) => (on ? cls.add(x) : cls.delete(x)) } } });
  const g = { from: 1, to: 2, points: 1, free: 1, hp: [100, 112], atk: [6, 7], goods: [] }, run = (s, busy, fight) => { for (let t = 0; t < s; t += 0.1) c.update(0.1, busy, fight); };
  c.push(g); run(3, true, false); assert.ok(!c.open, 'not over a talk'); run(0.2, false, true); assert.ok(c.open && cls.has('fight')); run(5, false, true); assert.ok(!c.open, 'the strip goes'); run(20, false, true); assert.ok(!c.open);
  run(1, false, false); assert.ok(!c.open, 'a short breath is not the end of the fight'); run(1, false, false); assert.ok(c.open && !cls.has('fight'), 'now she can read it'); run(7, false, false); assert.ok(c.open); run(3, false, false); assert.ok(!c.open); run(20, false, false); assert.ok(!c.open, 'once only');
  c.push(g); run(1, false, true); c.push({ ...g, from: 2, to: 3, hp: [112, 124] }); run(6, false, true); run(2, false, false); assert.deepEqual([c.gains.from, c.gains.to, c.gains.points, c.gains.hp[1]], [1, 3, 2, 124], 'two levels in one fight are one card');
});
test('head pictures: one for each hero, small; an old save without a hero has one too', () => {
  for (const h of [...IC.HEROES.map((x) => x.id), 'ngoc']) { const f = root + IC.heroPath(h); assert.ok(fs.existsSync(f), f); assert.ok(fs.statSync(f).size < 16000, f); }
  assert.ok(fs.existsSync(root + IC.heroPic({}).slice(2))); assert.ok(fs.existsSync(root + IC.heroPic(null).slice(2)));
});
test('wardrobe: each piece has one tab; a hero with fixed clothes wears none', () => {
  assert.equal(new Set(PARTS.flatMap((x) => x.slots)).size, PARTS.flatMap((x) => x.slots).length); for (const b of ['boy1', 'girl1', 'girl2']) assert.equal(showsOn(b, 'hat'), false); assert.equal(showsOn('hero', 'hat'), true);
});
test('the windows of the hero ask in their own window and scroll with the keys', () => {
  for (const f of ['pack', 'skills', 'creator', 'wardrobe', 'tailor', 'petpanel', 'settings', 'wordbook', 'levelcard', 'ui']) assert.ok(!/(^|[^.\w])(confirm|alert)\(/m.test(srcOf(`src/ui/${f}.js`).replace(/\/\/.*$/gm, '')), f);
  for (const f of ['pack', 'skills', 'tailor', 'wordbook', 'panel']) assert.ok(srcOf(`src/ui/${f}.js`).includes('pageKey('), f);
  const m = srcOf('src/main.js'); assert.ok(!m.includes('openBag'), 'one bag only'); assert.ok(m.includes("(e.code === 'KeyV' || e.code === 'KeyI')")); assert.ok(m.includes('if (room && heroWin())'), 'at home the open window gets the key, not the house'); assert.equal(typeof pageKey, 'function');
});
