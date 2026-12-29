// (25/12, turn 158) The windows of daily life (home, shop, fishing, reading aloud, music, the parents' page): what can be told without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FISH, RIVER, JUNK, withArticle, catchLine } from '../src/core/sea.js';
import { ITEMS, bag, home, buy, shopList, wear } from '../src/core/rules.js';
import { GOODS, goods, sellable } from '../src/core/goods.js';
import { shopQuest, shelfWords, shown, meaning, sellOne, sellMany, buyBack } from '../src/core/shopwords.js';
import { iconOf } from '../src/core/icons.js';
import { MAPS } from '../src/core/world.js';
import { newProfile } from '../src/core/save.js';

const root = fileURLToPath(new URL('../', import.meta.url)), srcOf = (f) => readFileSync(root + f, 'utf8').replace(/\r/g, '');
const prng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const COUNTERS = ['forge', 'rose', 'home', 'garden', 'produce', 'healer', 'music', 'forest', 'harbor', ...MAPS.filter((m) => m.no >= 4).map((m) => m.id)];      // the counters of ui/shop.js and the merchants of maps 4-12

test('daily windows: every catch has its right little word', () => {
  const said = Object.fromEntries([...FISH, ...RIVER, ...JUNK].map((x) => [x.id, catchLine(x)]));
  assert.equal(said.anchovy, 'I caught an anchovy!'); assert.equal(said.eel, 'Wow! I caught an eel!'); assert.equal(said.sardine, 'I caught a sardine!'); assert.equal(said.dolphin, 'Wow! I caught a dolphin!');
  assert.equal(said.can, 'Oh! Just a tin can!'); assert.equal(said.boot, 'Oh! Just an old boot!'); assert.equal(said.seaweed, 'Oh! Just some seaweed!');
  for (const x of [...FISH, ...RIVER, ...JUNK]) { const w = withArticle(x.en), first = x.en[0]; if (x.id === 'seaweed') continue; assert.equal(w, `${'aeiou'.includes(first) ? 'an' : 'a'} ${x.en}`); assert.ok(said[x.id].includes(w)); }
});

test('daily windows: a keeper asks about the own shelf, and no question has two right answers', () => {
  assert.equal(COUNTERS.length, 18); const p = newProfile('F', 6);
  for (const k of [...COUNTERS, 'market']) {
    const shelf = new Map(shelfWords(p, k).map((w) => [w.id, w])); if (k !== 'market') assert.deepEqual([...shelf.keys()], shopList(k));
    for (let s = 1; s <= 120; s++) {
      const q = shopQuest(p, k, prng(s * 31 + k.length)); assert.ok(q && q.length === 3, `${k}: no quest`); assert.equal(new Set(q.map((t) => t.word.id)).size, 3, 'three different words'); assert.ok(q.some((t) => t.kind === 'hear') && q.some((t) => t.kind === 'name'));
      for (const t of q) {
        assert.equal(t.opts.length, 3); assert.equal(t.opts[t.a].id, t.word.id); for (const w of t.opts) assert.ok(shelf.has(w.id), `${k} does not sell ${w.id}`);
        for (const f of [(w) => w.en.toLowerCase(), meaning, (w) => iconOf(w.id) || w.icon]) assert.equal(new Set(t.opts.map(f)).size, 3, `${k}: ${t.opts.map((w) => w.en + '=' + w.vi).join(' | ')}`);
        for (const x of t.opts) for (const y of t.opts) assert.ok(x === y || !` ${y.en.toLowerCase()} `.includes(` ${x.en.toLowerCase()} `), `${k}: ${y.en} is ${x.en} too`);
      }
    }
  }
  assert.equal(shown(ITEMS.bread), 'bánh mì mật ong'); assert.match(shown(ITEMS.ember_sword || Object.values(ITEMS).find((i) => i.en === 'Ember Sword')), /\(hệ Lửa\)$/);
  // the right answer is not always in the same place
  const at = [0, 0, 0]; for (let s = 0; s < 600; s++) for (const t of shopQuest(p, 'forge', prng(s))) at[t.a] += 1; assert.ok(Math.min(...at) > 450, at.join());
});

test('daily windows: what was sold can be bought back for the same gold, and nothing is won by it', () => {
  const p = newProfile('F', 6); p.stats.level = 60; p.stats.gold = 5000;
  assert.ok(buy(p, 'iron_sword').ok); assert.ok(buy(p, 'bed').ok); assert.ok(buy(p, 'bread').ok); assert.ok(buy(p, 'hp_s').ok); assert.ok(buy(p, 'forest_stew').ok); const atk = p.gear.atk, before = JSON.stringify(p);
  for (const id of ['iron_sword', 'bed', 'bread', 'hp_s', 'forest_stew']) {
    const gold = p.stats.gold, r = sellOne(p, id); assert.ok(r && r.gold === Math.floor(ITEMS[id].cost / 2) && p.stats.gold === gold + r.gold, id); assert.deepEqual(buyBack(p, r), { ok: true, less: 0 }); assert.equal(p.stats.gold, gold);
  }
  const now = JSON.parse(before); assert.equal(p.gear.atk, atk, 'the worn sword is worn again'); assert.deepEqual(p.inv, now.inv); assert.deepEqual(home(p).items, now.home.items);
  // the gold is spent meanwhile: how much is missing; and the same record cannot give two swords
  const r = sellOne(p, 'iron_sword'); p.stats.gold = 1; assert.deepEqual(buyBack(p, r), { ok: false, less: r.gold - 1 }); assert.ok(!bag(p).owned.includes('iron_sword'));
  p.stats.gold = 900; assert.ok(buy(p, 'iron_sword').ok); const g = p.stats.gold; assert.equal(buyBack(p, r).ok, false); assert.equal(p.stats.gold, g); assert.equal(bag(p).owned.filter((x) => x === 'iron_sword').length, 1);
  // another sword is worn by now: it stays in the hand
  const r2 = sellOne(p, 'iron_sword'); assert.ok(buy(p, 'crystal_blade').ok); assert.ok(buyBack(p, r2).ok); assert.equal(bag(p).weapon, 'crystal_blade'); assert.ok(bag(p).owned.includes('iron_sword')); assert.equal(sellOne(p, 'moon_sword'), null);
  // goods and fish, all at once or one kind
  goods(p).apple = 4; goods(p).egg = 2; p.fish = { sardine: 3, boot: 1 }; const all = JSON.stringify(sellable(p)), gold = p.stats.gold, m = sellMany(p); assert.equal(m.n, 10); assert.equal(sellable(p).length, 0); assert.equal(p.stats.gold, gold + m.gold);
  assert.ok(buyBack(p, m).ok); assert.equal(JSON.stringify(sellable(p)), all); assert.equal(p.stats.gold, gold); const one = sellMany(p, 'apple'); assert.deepEqual([one.n, one.gold], [4, 4 * GOODS.apple.price]); goods(p).apple = 2; assert.ok(buyBack(p, one).ok); assert.equal(goods(p).apple, 6, 'apples picked meanwhile stay'); assert.equal(sellMany(p, 'pig'), null);
});

/** A page of paper: just enough of an element for the fishing words and the reading card. */
function paper() {
  const made = [], el = () => { const e = { style: {}, dataset: {}, className: '', textContent: '', innerHTML: '', kids: [], appendChild(k) { e.kids.push(k); }, blur() {}, getContext: () => new Proxy({}, { get: () => () => ({}) , set: () => true }) }; made.push(e); return e; };
  const was = globalThis.document; globalThis.document = { createElement: el, head: el(), body: el(), getElementById: () => null }; return { made, back: () => { if (was === undefined) delete globalThis.document; else globalThis.document = was; } };
}
const load3d = async (f, change = (s) => s) => {
  const base = new URL('../src/' + f, import.meta.url), t = change(srcOf('src/' + f)).replace(/from 'three'/g, `from '${new URL('../vendor/three.module.min.js', import.meta.url).href}'`).replace(/from '(\.[^']+)'/g, (m, q) => `from '${new URL(q, base).href}'`);
  return import('data:text/javascript;base64,' + Buffer.from(t).toString('base64'));
};

test('daily windows: too early a press does not end the fishing; leaving asks first; the casts are counted', async () => {
  const { Fishing, CASTS } = await load3d('game/fishing.js', (s) => s.replace(/^import \{ makeRowboat \}.*$/m, 'const makeRowboat = () => new THREE.Group();').replace(/^import \{ gameMusic.*$/m, 'const gameMusic = () => {}, endMusic = () => {};')), page = paper();
  try {
    const toasts = [], api = { scene: { add() {} }, player: { pos: { x: 0, y: 0, z: 0 }, yaw: 0 }, ui: { toast: (t) => toasts.push(t) }, sfx() {}, tier: () => 1, profile: () => ({}), speak() {}, onCatch: () => 'vào túi' }, f = new Fishing(api); f.loadCatch = () => {}; f.updateSwimmers = () => {};
    const tick = (n = 1, dt = 0.05) => { for (let i = 0; i < n; i++) f.update(dt, 1); }, words = () => f.words.innerHTML.replace(/<[^>]*>/g, ' ');
    Object.assign(f, { state: 'wait', t: 0, biteAt: 5, spot: { x: 0, z: 0 }, w: { x: 0, z: 4 }, fpos: null, back: null, casts: CASTS }); tick();
    assert.ok(words().includes(`Còn ${CASTS} lần thả`)); assert.equal(f.quitB.textContent, 'Thôi câu'); assert.equal(f.keepB.style.display, 'none');
    for (const press of [() => f.key('KeyE'), () => f.key('Space'), () => f.act()]) { press(); tick(); assert.equal(f.state, 'wait'); assert.ok(words().includes('Chưa có cá, chờ thêm chút nhé!')); } tick(60); assert.ok(!words().includes('Chưa có cá'));
    f.key('Escape'); const t = f.t; tick(200); assert.equal(f.state, 'wait', 'nothing bites while she thinks'); assert.equal(f.t, t); assert.ok(/Thôi câu cá à\?/.test(words())); assert.equal(f.keepB.style.display, ''); f.key('KeyE'); tick(); assert.ok(f.active && !f.asking, 'E goes on');
    f.quitB.onclick(); assert.ok(f.asking); f.keepB.onclick(); assert.ok(!f.asking); assert.equal(toasts.length, 0); assert.equal(f.interact({ x: 0, z: 0 }).text, '');
    f.biteAt = 0; tick(); assert.equal(f.state, 'bite'); assert.match(f.interact({ x: 0, z: 0 }).text, /Kéo cần/); f.key('Escape'); f.key('Escape'); assert.ok(!f.active); assert.deepEqual(toasts, ['Con thu cần câu về.']);
  } finally { page.back(); }
});

test('daily windows: the windows keep their promises (source)', () => {
  const homeS = srcOf('src/ui/home.js'), shop = srcOf('src/ui/shop.js'), music = srcOf('src/ui/music.js'), admin = srcOf('src/ui/admin.js'), voice = srcOf('src/ui/voice.js'), main = srcOf('src/main.js'), fish = srcOf('src/game/fishing.js');
  // the list of the house can be opened again by finger, and its place is kept on every page
  assert.ok(homeS.includes('📋 Danh sách, mua đồ (L)')); assert.match(homeS, /paint\(\) \{\s+this\.keepPlace\(\);/); assert.match(homeS, /scrollTop = this\.pos\[this\.tab\] \|\| 0/); for (const t of ['Nhà của con', 'Mua đồ', 'Màu và nâng cấp', 'Sưu tầm']) assert.ok(homeS.includes(t), t);
  // no walk outside from inside a house; the room panel, the reading card and the parents' page hold the hero
  assert.ok(main.includes('if (!room) player.route = path.slice(1);')); const fz = /const frozen = [^\n]*/.exec(main)[0]; for (const w of ['onlineUI && onlineUI.open', 'reader && reader.open', 'admin && admin.open']) assert.ok(fz.includes(w), w); assert.ok(main.indexOf('if (reader && reader.open) { reader.key(e.code)') < main.indexOf('if (arcade && arcade.key(e.code))'));
  // a running quest is not wiped, the quest has no word from other shelves
  assert.ok(!/this\.quiz = null/.test(/if \(what === 'talk'[^\n]*/.exec(shop)[0])); assert.ok(!shop.includes('Object.keys(ITEMS)')); assert.ok(shop.includes('Còn thiếu ${less} vàng') && homeS.includes('Còn thiếu ${less} vàng'));
  // long pages scroll with the keys
  for (const [n, s] of Object.entries({ home: homeS, shop, admin })) assert.match(s, /pageKey\(this\.el\.querySelector\(/, n); assert.match(music, /pageKey\(s\.scrollHeight > s\.clientHeight/);      // the music room: the song's own column scrolls
  // what a hint tells a finger to do is done by a finger: a touch pulls the rod, a touch on a thing walks up to it
  assert.ok(/  tap\(x, y, ms = 0\) \{\s+if \(fishing && fishing\.active && !ui\.modal && !room\) \{ fishing\.act\(\); return; \}/.test(main)); assert.ok(main.includes('if (!id || !room.walkTo(id)) room.click(at);')); assert.ok(fish.includes('Chạm vào màn hình'));
  // a child reads no computer language in the music room; the parents find it on their page
  assert.ok(!/mp3|list\.json|thư mục/.test(music.slice(music.indexOf('  render() {')))); assert.ok(admin.includes('.mp3') && music.includes('Chưa có bài riêng của nhà mình. Nhờ bố mẹ thêm nhé!') && music.includes('🎤 Hát cùng Anna: nghe hết bài một lần để mở'));
  assert.ok(voice.includes('data-a="later">Để sau<') && voice.includes('Còn ${left} lần thử')); assert.ok(!fish.includes("'I caught a '"));
});

test("daily windows: the parents' page: what a parent needs first, the lands by their names, deleting last with a question that goes away", async () => {
  const { AdminPanel, TABS, DISARM, AGAIN } = await import('../src/ui/admin.js'); assert.deepEqual(TABS.map(([, vi]) => vi), ['Con học thế nào', 'Bản lưu và mạng', 'Công cụ thử']);
  const kid = newProfile('Bé Na', 6); kid.id = 'na'; kid.stats.level = 12; const adult = newProfile('Bố', 6); adult.admin = true; const profiles = [adult, kid], gone = [], toasts = [];
  const page = { scrollTop: 0, scrollHeight: 9, clientHeight: 5, dataset: { tab: 'learn' } }, cls = new Set(), a = Object.create(AdminPanel.prototype);
  Object.assign(a, { tab: 'learn', pos: {}, el: { innerHTML: '', classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c), remove: (c) => cls.delete(c) }, querySelector: (q) => (q === '.page' ? page : null) },
    api: { profile: () => adult, profiles: () => profiles, places: () => [...MAPS, { region: 'isle' }].reverse().map((m) => ({ region: m.region, name: 'x', x: 0, z: 0 })), toast: (t) => toasts.push(t), changed() {}, deleteProfile: (id) => { gone.push(id); profiles.splice(profiles.findIndex((o) => o.id === id), 1); return 'copy'; } } });
  a.render(); const h = a.el.innerHTML, at = (s) => { const i = h.indexOf(s); assert.ok(i > 0, s); return i; };
  assert.ok(at('Tuần này của con') < at('Thời gian chơi thật') && at('Thời gian chơi thật') < at('Khôi phục bản sao lưu') && at('Khôi phục bản sao lưu') < at('Nhạc của nhà mình') && at('Nhạc của nhà mình') < at('Đặt cấp') && at('Vào nhà từng người chơi') < at('Đi tới · Map 12') && at('Đi tới · Đảo Kho Báu') < at('Xoá hẳn một người chơi'));
  assert.equal(h.indexOf('data-a="del"') > h.lastIndexOf('data-a="go"'), true); for (const m of MAPS) at(`Đi tới · Map ${m.no} · ${m.vi}`); assert.ok(!/Đi tới · [a-z]+</.test(h)); assert.equal((h.match(/class="tab off"/g) || []).length, 2);
  a.act('del', 'na'); assert.ok(a.el.innerHTML.includes('Xoá hẳn <b>Bé Na</b>, lớp 6, cấp 12') && !gone.length); a.act('del', 'na'); assert.equal(gone.length, 0, 'the first button never deletes'); a.act('undel'); a.act('del2', 'na'); assert.equal(gone.length, 0, 'no question, no deleting');
  a.act('del', 'na'); a.act('close'); assert.ok(cls.has('hidden')); cls.delete('hidden'); a.act('del2', 'na'); assert.equal(gone.length, 0, 'shutting the page forgets the question'); assert.equal(DISARM, 5000);
  a.act('del', 'na'); assert.ok(a.armT); a.act('del2', 'na'); assert.equal(gone.length, 0, 'the second click of a double click does not delete'); assert.ok(a.el.innerHTML.includes('data-a="del2"'), 'the question still stands'); a.armedAt -= AGAIN + 1; a.act('del2', 'na'); assert.deepEqual(gone, ['na']); assert.match(a.el.innerHTML, /Đã xoá Bé Na\. Muốn lấy lại: mở "Bản lưu và mạng"/); assert.ok(a.key('Escape') && cls.has('hidden')); a.disarm();
});

test('daily windows: the reading card can be put off, tells the tries left and keeps the keys', async () => {
  const wrote = []; let shown = []; class Btn { constructor(a, off) { this.dataset = { a }; this.disabled = off; } closest() { return this; } click() { el.onclick({ target: this }); } }
  const cls = new Set(), el = { classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) }, set className(c) { cls.add(c); }, set innerHTML(h) { wrote.push(h); shown = [...h.matchAll(/<button[^>]*?data-a="(\w+)"([^>]*)>/g)].map((m) => new Btn(m[1], /disabled/.test(m[2]))); }, querySelector: (q) => { const m = /data-a="(\w+)"/.exec(q); return m ? shown.find((b) => b.dataset.a === m[1]) || null : null; } };
  const was = { d: globalThis.document, w: globalThis.window }; let n = 0; globalThis.document = { createElement: () => (n++ ? el : {}), head: { appendChild() {} }, body: { appendChild() {} } };
  let stops = 0; globalThis.window = { SpeechRecognition: class { start() { setTimeout(() => this.onresult && globalThis.heard && this.onresult({ results: [[{ transcript: globalThis.heard }]] }), 5); } stop() { stops += 1; } } };
  try {
    const V = await import('../src/ui/voice.js'); V.disable(false); const card = new V.ReadAloud({ speak() {} }), W = { word: 'garden', vi: 'khu vườn' }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let r = card.read(W); assert.ok(wrote.at(-1).includes('Còn 3 lần thử') && wrote.at(-1).includes('Để sau')); assert.ok(card.key('KeyV') && card.open, 'V stays with the card'); assert.ok(card.key('Escape')); assert.deepEqual(await r, { ok: false, later: true }); assert.ok(!card.open && !card.key('KeyV'));
    globalThis.heard = 'monkey'; r = card.read(W); card.key('Space'); await wait(30); assert.ok(wrote.at(-1).includes('Còn 2 lần thử')); card.key('Space'); await wait(30); card.key('Space'); await wait(30); assert.ok(/Hết lượt thử/.test(wrote.at(-1)) && wrote.at(-1).includes('Đi tiếp')); card.key('Space'); assert.deepEqual(await r, { ok: false });
    globalThis.heard = 'garden'; for (const code of ['Escape', 'Space']) { r = card.read(W); card.key('Space'); await wait(30); assert.ok(/Chuẩn rồi/.test(wrote.at(-1)) && !/Để sau|lần thử/.test(wrote.at(-1))); card.key(code); assert.deepEqual(await r, { ok: true }, 'a word read well stays read: ' + code); }
    globalThis.heard = ''; r = card.read(W); card.key('Space'); await wait(5); const s = stops; shown.find((b) => b.dataset.a === 'later').click(); assert.deepEqual(await r, { ok: false, later: true }); assert.ok(stops > s, 'the microphone is let go');
  } finally { delete globalThis.heard; if (was.d === undefined) delete globalThis.document; else globalThis.document = was.d; if (was.w === undefined) delete globalThis.window; else globalThis.window = was.w; }
});
