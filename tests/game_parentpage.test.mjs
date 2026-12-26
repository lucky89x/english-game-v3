// (26/12, turn 162) The parents' page: a child put in another grade, the meanings of the missed words, which build is installed, and the daily copies when the clock was wrong.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import * as S from '../src/core/save.js'; import * as R from '../src/core/review.js'; import * as W from '../src/core/wordbook.js'; import { weekReport } from '../src/core/weekly.js'; import { dayKey } from '../src/core/playtime.js'; import { lessonCards } from '../src/core/tasks.js';
import { buildLine, buildTag } from '../src/core/build.js'; import { AdminPanel, AGAIN, READ } from '../src/ui/admin.js';
const root = fileURLToPath(new URL('..', import.meta.url)), srcOf = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r/g, ''), copy = (o) => JSON.parse(JSON.stringify(o));
const unitsOf = (g) => Array.from({ length: 12 }, (_, i) => JSON.parse(srcOf(`data/learning/g${g}_u${String(i + 1).padStart(2, '0')}.json`))), cards = (g, n) => W.wordsOf(unitsOf(g), g, n).map(({ id, word, vi }) => ({ id, word, vi }));
const need = createRequire(import.meta.url);

function family() {
  const st = S.emptyStore(), an = S.newProfile('An', 6, 'an'), bi = S.newProfile('Bi', 8, 'bi'), dad = S.newProfile('Bố', 6, 'dad'); dad.admin = true;
  Object.assign(an, { region: 'mountain', home: { level: 2, items: ['bed'] }, bag: { owned: ['sword'] } }); an.stats = { gold: 340, exp: 12, level: 27 }; for (const c of cards(6, 5).slice(0, 8)) R.record(an.words, c.id, { correct: false, hints: 0, ms: 0 }, 100);
  R.record(bi.words, 'g8_u03:x', { correct: true, hints: 0, ms: 0 }, 100); st.profiles.push(dad, an, bi); st.last = 'dad'; return { st, an, bi, dad };
}
test('grade: only the grade of that child changes, and the change can be taken back', () => {
  const { st, an } = family(), copy = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === 'marks' || k === 'sum' ? undefined : v))), was = copy(st); assert.equal(S.setGrade(st, 'an', 7), true);      // marks, sum (turn 163): who saved the child last
  const want = copy(was); want.profiles[1].grade = 7; assert.deepEqual(copy(st), want); assert.equal(S.migrate(copy(st)).profiles[1].grade, 7, 'the new grade is read back');
  assert.equal(S.setGrade(st, 'an', 6), true); assert.deepEqual(copy(st), was); assert.equal(an.grade, 6);
  for (const [id, g] of [['dad', 7], ['an', 5], ['an', 10], ['an', '7'], ['an', NaN], ['an', undefined], ['an', 6], ['nobody', 7]]) { assert.equal(S.setGrade(st, id, g), false, `${id} ${g}`); assert.deepEqual(copy(st), was); }
});
test('grade: after 6 to 7 the lesson has words of grade 7, back in grade 6 the old words are due again', () => {
  const { st, an } = family(), of = (g) => cards(g, S.unitOf(an)), due = (g) => R.dueIds(an.words, 101).filter((id) => id.startsWith(`g${g}_`)).length;
  const lesson = (g) => lessonCards(of(g), an.words, R.dueIds(an.words, 101)); assert.ok(lesson(6).length && lesson(6).every((c) => c.id.startsWith('g6_u05:'))); const n = due(6), rep = weekReport(an, dayKey(), 101).count.met; assert.equal(n, 8);
  S.setGrade(st, 'an', 7); const l = lesson(an.grade); assert.ok(l.length >= 3 && l.every((c) => c.id.startsWith('g7_u05:'))); assert.equal(due(7), 0); assert.equal(weekReport(an, dayKey(), 101).count.met, rep);
  S.setGrade(st, 'an', 6); assert.equal(due(an.grade), n);
});
test('meanings: every word of every grade has one, and the page knows which grades to fetch', () => {
  for (const g of S.GRADES) { const U = unitsOf(g), m = W.meanings(U, g); let n = 0; U.forEach((u, i) => { for (const v of u.vocabulary) { n += 1; const vi = m.get(`g${g}_u${String(i + 1).padStart(2, '0')}:${v.word.toLowerCase()}`); assert.ok(vi && vi.trim(), `${u.id} ${v.word}`); } }); assert.ok(n > 200, `grade ${g}: ${n}`); }
  assert.deepEqual(W.gradesOf(['g8_u01:a', 'g6_u12:b', 'forest:cave', 'g8_u02:c', 'g5_u01:d', 'x']), [6, 8]); assert.deepEqual(W.gradesOf([]), []); assert.equal(W.meanings([], 6).size, 0);
  const by = { 8: W.meanings(unitsOf(8), 8) }, c = cards(8, 3)[0]; assert.equal(W.meaningOf(by, c.id), c.vi); assert.equal(W.meaningOf(by, cards(6, 3)[0].id), '', 'grade 6 is not loaded yet'); assert.equal(W.meaningOf({}, 'forest:cave', [{ en: 'cave', vi: 'hang' }]), 'hang'); for (const odd of ['', 'forest:x', 'g8_u99:x', 'g8_u03:nothing']) assert.equal(W.meaningOf(by, odd), '');
});

/** The page without a browser: its HTML is a text. */
function page(api) {
  const cls = new Set(), box = { scrollTop: 0, scrollHeight: 9, clientHeight: 5, dataset: { tab: 'learn' } }, a = Object.create(AdminPanel.prototype);
  return Object.assign(a, { tab: 'learn', pos: {}, api, el: { innerHTML: '', classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c), remove: (c) => cls.delete(c) }, querySelector: (q) => (q === '.page' ? box : null) } });
}
test("grade: the parents' page asks with the child's name, a double click changes nothing, another child or tab forgets the question", async () => {
  const { st, an, dad } = family(), asked = [], a = page({ profile: () => dad, profiles: () => st.profiles, places: () => [], toast() {}, changed() { assert.fail('the tools of the test account'); }, setChildGrade: (id, g) => { asked.push([id, g]); return S.setGrade(st, id, g); }, wordVi: (id) => (vis.get(id) || ''), loadVi: async (g) => { got.push(g); const more = !vis.size; for (const x of g) for (const [k, v] of W.meanings(unitsOf(x), x)) vis.set(k, v); return more; } }), vis = new Map(), got = [], html = () => a.el.innerHTML;
  a.act('week', 'an'); assert.ok(html().includes('data-a="grade-open"') && !html().includes('grade-ask')); const w = Object.keys(an.words)[0]; assert.ok(!html().includes(`(${W.meanings(unitsOf(6), 6).get(w)})`)); await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(got, [[6]]); assert.ok(html().includes(`(${vis.get(w)})`), 'the meanings came in and the card was drawn again');
  a.act('grade-open'); for (const g of [7, 8, 9]) assert.ok(html().includes(`data-a="grade-ask" data-v="${g}"`)); assert.ok(!html().includes('data-a="grade-ask" data-v="6"')); a.act('grade-yes'); assert.equal(asked.length, 0, 'no question, no change');
  a.act('grade-open'); a.act('grade-ask', '7'); assert.match(html(), /Đổi <b>An<\/b> từ lớp 6 sang lớp 7\?[^<]*Unit 5[^<]*Cấp, nhà, đồ, vàng giữ nguyên\. Đổi lại lúc nào cũng được\. Lớp 7 trong game có ít từ hơn/); assert.ok(READ >= 15000);
  a.act('grade-yes'); assert.equal(asked.length, 0, 'a double click'); assert.ok(html().includes('grade-yes'), 'the question still stands'); a.armedAt -= AGAIN + 1; a.act('grade-yes'); assert.deepEqual(asked, [['an', 7]]); assert.equal(an.grade, 7); assert.ok(html().includes('Đã đổi An sang lớp 7.')); a.act('grade-yes'); assert.equal(asked.length, 1);
  a.act('grade-ask', '8'); assert.ok(!html().includes('ít từ hơn')); a.act('grade-no'); assert.ok(!html().includes('grade-yes'));
  for (const away of [() => a.act('week', 'bi'), () => a.act('tab', 'save'), () => a.close()]) { a.weekOpen = 'an'; a.act('grade-ask', '9'); assert.equal(a.askGrade, 9); away(); a.weekOpen = 'an'; a.armedAt = 0; a.act('grade-yes'); assert.equal(asked.length, 1, String(away)); }
  a.disarm(); assert.ok(html().includes('Lớp của tài khoản Quản trị (để thử)'));
});
test("the parents' page: opened again it fetches the meanings, and the list of copies hides none and names a wrong clock", () => {
  const { st, dad } = family(), got = [], DAY = 864e5, day = (n) => `store-${new Date(Date.now() + n * DAY).toISOString().slice(0, 10)}.json`, days = (from, n) => Array.from({ length: n }, (_, i) => day(from + i));
  const kind = (k, off) => Array.from({ length: 10 }, (_, i) => `store-${k}-${Date.now() + off * DAY + i}.json`), names = [...days(-13, 14), ...days(400, 14), ...kind('before', -9), ...kind('before', 400), ...kind('rescue', -9), ...kind('rescue', 400)].sort().reverse();
  const { toDrop } = need('../desktop/trim.js'); assert.deepEqual(toDrop(names, Date.now(), day(0)), [], 'all of these are kept'); const a = page({ profile: () => dad, profiles: () => st.profiles, places: () => [], backups: () => names, backupRead: () => '', loadVi: async (g) => { got.push(g); return false; } });
  a.el.classList.add('hidden'); a.weekOpen = 'an'; a.toggle(); assert.deepEqual(got, [[6]], 'the page was closed with the child open'); a.act('tab', 'save'); const html = a.el.innerHTML; for (const n of names) assert.ok(html.includes(`data-v="${n}"`), n);
  assert.equal(html.split('sau hôm nay').length - 1, 14); assert.equal(S.backupLabel(day(1), Date.now()), S.backupLabel(day(1))); assert.match(S.backupLabel(day(2), Date.now()), /sau hôm nay/);
});
test('grade and meanings are wired in the game (source)', () => {
  const m = srcOf('src/main.js'); assert.ok(m.includes('new AdminPanel({ wordVi, loadVi, setChildGrade: (id, g) => { const ok = Save.setGrade(store, id, g); if (ok) save(); return ok; }')); assert.ok(m.includes('viBy[g] = meanings(await loadGrade(g), g)')); assert.ok(m.includes('const wordVi = (id) => meaningOf(viBy, id, L.REGIONS.forest.LANDMARKS);'));
});

test('build: one line for the parents, whatever stands in the tag', () => {
  assert.equal(buildLine('2026-12-25 7d9e747 0.9.142'), 'Bản game: 0.9.142, ngày 25/12/2026 (7d9e747)'); assert.equal(buildLine(' 2026-12-25 7D9E747abc0 '), 'Bản game: ngày 25/12/2026 (7D9E747)');
  for (const odd of ['', null, undefined, 'x', '2026-12-25', '2026-12-25 <b>', {}]) { assert.equal(buildLine(odd), 'Bản chạy trong trình duyệt'); assert.match(buildLine(odd, true), /chưa ghi số/); }
  assert.equal(buildTag(undefined), ''); assert.equal(buildTag({ querySelector: () => ({ content: 'a' }) }), 'a'); assert.equal(buildTag({ querySelector: () => null }), '');
  assert.equal(srcOf('index.html').split('name="eq-build"').length, 2, 'one tag'); for (const f of ['src/ui/settings.js', 'src/ui/admin.js']) assert.ok(srcOf(f).includes('${esc(buildNow())}'), f); assert.ok(srcOf('src/main.js').includes('meta[name="eq-build"]'), 'the F1 file');
});
test('build: the stamp runs before the installer is made, writes both files on GitHub, and nothing anywhere else', () => {
  const { stamp } = need('../desktop/stamp.js'), pkg = JSON.parse(srcOf('desktop/package.json')), flow = srcOf('.github/workflows/desktop-windows.yml');
  assert.match(pkg.scripts['dist:win'], /^node stamp\.js && electron-builder /); assert.ok(flow.includes('npm run dist:win') && flow.includes('dist/*.exe')); assert.ok(flow.indexOf('unit_all') < flow.indexOf('dist:win')); assert.equal(pkg.build.win.artifactName, 'EnglishQuest-Setup-${version}.exe');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eqstamp')), html = path.join(dir, 'index.html'), file = path.join(dir, 'package.json'), page = srcOf('index.html').replace(/content="[^"]*">(\n<title)/, 'content="">$1').replace(/\n/g, '\r\n'), text = srcOf('desktop/package.json').replace(/("version": )"[^"]*"/, '$1"0.9.0"').replace(/\n/g, '\r\n');
  const set = () => { fs.writeFileSync(html, page); fs.writeFileSync(file, text); }, now = new Date('2026-12-25T18:30:00Z');
  try {
    set(); for (const env of [{}, { GITHUB_RUN_NUMBER: '7' }, { GITHUB_SHA: '$& nonsense' }]) { assert.equal(stamp({ env, now, html, pkg: file }), null); assert.equal(fs.readFileSync(html, 'utf8'), page); assert.equal(fs.readFileSync(file, 'utf8'), text); }
    const env = { GITHUB_SHA: '7d9e747aa00000000000000000000000000000ff', GITHUB_RUN_NUMBER: '142' }; for (let i = 0; i < 2; i++) assert.deepEqual(stamp({ env, now, html, pkg: file }), { version: '0.9.142', content: '2026-12-26 7d9e747 0.9.142' });      // the day in Vietnam
    const got = fs.readFileSync(html, 'utf8'); assert.equal(got, page.replace('name="eq-build" content=""', 'name="eq-build" content="2026-12-26 7d9e747 0.9.142"')); assert.equal(buildLine(/eq-build" content="([^"]*)"/.exec(got)[1]), 'Bản game: 0.9.142, ngày 26/12/2026 (7d9e747)');
    assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { ...JSON.parse(text), version: '0.9.142' }); assert.equal(fs.readFileSync(file, 'utf8'), text.replace('"0.9.0"', '"0.9.142"'));
    set(); assert.equal(stamp({ env: { GITHUB_SHA: env.GITHUB_SHA }, now, html, pkg: file }).version, '0.9.0'); fs.writeFileSync(html, '<html>'); assert.throws(() => stamp({ env, now, html, pkg: file })); assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).version, '0.9.0');
  } finally { fs.rmSync(dir, { recursive: true }); }
});

test('copies of the save: a wrong clock never costs the copy of today or the real ones', () => {
  const { toDrop } = need('../desktop/trim.js'), DAY = 864e5, now = Date.parse('2026-12-25T13:00:00Z'), day = (n) => `store-${new Date(now + n * DAY).toISOString().slice(0, 10)}.json`, days = (from, n) => Array.from({ length: n }, (_, i) => day(from + i));
  const mixed = (l) => [...l].sort((a, b) => (a.slice(-7) < b.slice(-7) ? -1 : 1));
  assert.deepEqual(toDrop(mixed(days(-19, 20)), now, day(0)).sort(), days(-19, 6), 'twenty days: the newest fourteen stay'); assert.deepEqual(toDrop(days(-13, 14), now, day(0)), []);
  assert.deepEqual(toDrop([...days(365, 14), day(0)], now, day(0)), [], 'fourteen copies of a wrong clock do not push out today'); const all = [...days(365, 14), ...days(-19, 20)]; assert.deepEqual(toDrop(all, now, day(0)).sort(), days(-19, 6)); assert.deepEqual(toDrop(days(300, 16), now, ''), days(300, 2), 'they are bounded too');
  const back = Date.parse('2015-01-01T00:05:00Z'); assert.deepEqual(toDrop(['store-2015-01-01.json', ...days(-13, 14)], back, 'store-2015-01-01.json'), [], 'a clock that fell back throws no real copy away');
  assert.ok(!toDrop(days(-13, 15), now, day(1)).includes(day(1)), 'tomorrow by universal time is no wrong clock');
  let had = new Map(); const evening = (n, off) => { const at = now + (n + off) * DAY, f = `store-${new Date(at).toISOString().slice(0, 10)}.json`; had.set(f, n); for (const x of toDrop([...had.keys()], at, f)) had.delete(x); assert.ok(had.has(f)); };
  for (let n = 0; n < 200; n++) { evening(n, n % 5 === 4 ? 365 : 0); if (n > 30) { const left = [...had.values()].filter((d) => n - d < 14).length; assert.ok(left >= 12, `evening ${n}: ${left} of the last fourteen evenings`); } assert.ok(had.size <= 42); }      // the date moved on every fifth evening
  had = new Map(); for (let n = 0; n < 100; n++) evening(n, 0); assert.deepEqual([...had.values()], Array.from({ length: 14 }, (_, i) => 86 + i), 'a right clock: fourteen days, no more');
  const kind = (k, from, n) => Array.from({ length: n }, (_, i) => `store-${k}-${now + (from + i) * DAY}.json`), names = [...kind('before', -11, 12), ...kind('rescue', -2, 3), ...kind('before', 400, 10), 'store.json', 'notes.txt', 'store-2026-1-1.json']; assert.deepEqual(toDrop(names, now, ''), kind('before', -11, 2), 'other kinds are counted apart, other files are left alone');
  const fresh = `store-before-${now}.json`, hour = Array.from({ length: 10 }, (_, i) => `store-before-${now + (i + 1) * 36e5}.json`); assert.ok(toDrop([fresh, ...hour], now, '').includes(fresh)); assert.deepEqual(toDrop([fresh, ...hour], now, fresh), [], 'a clock put back twelve hours: the copy just written stays');
  const pkg = JSON.parse(srcOf('desktop/package.json')), main = srcOf('desktop/main.js'); for (const m of main.matchAll(/require\('\.\/([\w.]+)'\)/g)) assert.ok(pkg.build.files.includes(m[1]), m[1] + ' is packed'); assert.ok(pkg.build.files.includes('trim.js') && main.includes('trimBackups(bk, name)') && main.includes('trimBackups(bk, `store-${day}.json`)'));
});
test('copies of the save: the desktop app itself (its main.js, with a stand-in for Electron) writes, keeps and trims', () => {
  const Module = need('node:module'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eqdesk')), heard = {}, real = Module._load, file = need.resolve('../desktop/main.js');
  const electron = { app: { commandLine: { appendSwitch() {} }, getPath: () => dir, isPackaged: false, requestSingleInstanceLock: () => true, on() {}, quit() {}, whenReady: () => ({ then() {} }) }, protocol: { registerSchemesAsPrivileged() {} }, ipcMain: { on: (k, f) => { heard[k] = f; } } };
  Module._load = function (id, ...rest) { return id === 'electron' ? electron : real.call(this, id, ...rest); };
  try {
    need('../desktop/main.js'); const bk = path.join(dir, 'EnglishQuest', 'backups'), today = `store-${new Date().toISOString().slice(0, 10)}.json`, save = (n) => JSON.stringify({ version: 2, profiles: Array(n).fill({}) }); fs.mkdirSync(bk, { recursive: true });
    for (let i = 10; i < 26; i++) fs.writeFileSync(path.join(bk, `store-2099-01-${i}.json`), 'x'); for (let i = 10; i < 26; i++) fs.writeFileSync(path.join(bk, `store-2020-01-${i}.json`), 'x');
    heard['eq-write-save']({}, save(2)); const left = fs.readdirSync(bk).sort(); assert.equal(fs.readFileSync(path.join(bk, today), 'utf8'), save(2)); assert.equal(left.filter((f) => f.includes('2099')).length, 14); assert.deepEqual(left.filter((f) => !f.includes('2099')), [...Array.from({ length: 14 }, (_, i) => `store-2020-01-${i + 12}.json`), today]);
    const e = {}; heard['eq-keep-copy'](e); assert.match(e.returnValue, /^store-before-\d+\.json$/); assert.equal(fs.readFileSync(path.join(bk, e.returnValue), 'utf8'), save(2)); heard['eq-write-save']({}, save(0)); assert.equal(fs.readdirSync(bk).filter((f) => f.includes('rescue')).length, 1);
    heard['eq-backups'](e); assert.equal(e.returnValue.length, 31);
    fs.mkdirSync(path.join(bk, 'store-2099-01-01.json')); fs.writeFileSync(path.join(bk, 'store-2099-01-02.json'), 'x'); heard['eq-keep-copy'](e); assert.match(e.returnValue, /^store-before-/, 'an old copy that cannot be deleted does not make the new one look failed'); assert.ok(!fs.existsSync(path.join(bk, 'store-2099-01-02.json')), 'the others are still thrown away');
  } finally { Module._load = real; delete need.cache[file]; fs.rmSync(dir, { recursive: true }); }
});
