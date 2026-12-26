// "Inside the shop" (17/11, redone 18/11: "a framed room with item icons, prices and the level needed, shelves, a
// shopkeeper to talk to and a word quest"). A wooden room with two counters. Each counter has its keeper (portrait
// from the character sheets), a speech bubble, a Talk button and a daily word quest: the keeper asks the English
// names of three things on the shelves. Goods stand on wooden shelves in framed cards: big icon, English name,
// Vietnamese meaning, what it does, a price tag and a lock when the level is too low. Buy / Wear / Sell buttons.
import { ITEMS, bag, buy, sellPrice, shopList, wear, home, foodCount } from '../core/rules.js';
import { shopQuest, shown, sellOne, sellMany, buyBack } from '../core/shopwords.js';
import { speak, speakThen, voiceOn } from './speech.js';
import { pageKey } from './pagekeys.js';
import { ELEMENTS } from '../core/skills.js';
import { itemIcon } from './icon.js';
import { sellable } from '../core/goods.js';

const KEEPERS = {
  forge: { name: 'Bram', img: 'assets/ui/keeper_bram.jpg', title: "⚒️ Bram's counter", sub: 'Weapons & Armour · vũ khí và giáp',
    talk: ['A good sword is a hero\'s best friend.', 'Iron is strong, but crystal is stronger!', 'Wear armour before you visit the Wild Meadow.', 'I make every blade by hand. Clang, clang!'] },
  rose: { name: 'Rose', img: 'assets/ui/keeper_rose.jpg', title: "🥖 Rose's counter", sub: 'Bread & Charms · bánh và bùa',
    talk: ['My honey bread makes you feel strong again.', 'A lucky clover keeps you safe on long trips.', 'I bake fresh bread every morning at six.', 'Press Q to eat bread when you are hurt!'] },
  home: { name: 'Bram', img: 'assets/ui/keeper_bram.jpg', title: "🪑 Bram's furniture", sub: 'Furniture · đồ đạc cho nhà con',
    talk: ['I make tables and beds as well as swords!', 'A bed and a lamp make any house feel like home.', 'Every chair is made of strong oak.', 'Your new home is waiting for you in the west fields.'] },
  garden: { name: 'Lily', img: 'assets/ui/keeper_lily.jpg', title: "🌷 Lily's garden corner", sub: 'Garden · vườn tược',
    talk: ['Flowers make a yard smile.', 'Water your vegetables every day.', 'A fruit tree grows slowly, but it gives you apples for years.', 'Sit on a bench and listen to the birds.'] },
  produce: { name: 'Poppy', img: 'assets/ui/keeper_poppy.webp', title: "🍎 Poppy's fruit and vegetables", sub: 'Fruit & veg · rau, hoa quả (phím Q để ăn)',
    talk: ['Fresh apples, fresh carrots! Come and buy!', 'A watermelon is big, sweet and full of water.', 'Eat your vegetables and you will be strong.', 'Bananas are yellow, carrots are orange, apples are red!'] },
  healer: { name: 'Lily', img: 'assets/ui/keeper_lily.jpg', title: "🧪 Lily's potions and gear", sub: 'Health & mana potions, first weapons · bình máu, bình mana, đồ đầu game',
    talk: ['Red potions heal you, blue potions give you mana.', 'Keys 5, 6, 7 and 8 drink the potions in your quick slots.', 'Open your bag with V to put potions in the slots.', 'Rest here after a fight. I will take care of you!'] },
  music: { name: 'Anna', img: 'assets/ui/keeper_anna.jpg', title: "🎵 Anna's instruments", sub: 'Instruments · nhạc cụ cho nhà con',
    talk: ['Music makes every room happy.', 'A guitar has six strings.', 'The piano has black keys and white keys.', 'Bang the drum slowly, then quickly!'] },
  market: { name: 'Ben', img: 'assets/ui/keeper_ben.jpg', title: '🧺 Market counter', sub: 'Sell your fish, apples, vegetables, eggs and pigs · bán hàng của con',
    talk: ['I buy fresh fish every day!', 'Golden apples are worth more than red ones.', 'Bring me vegetables from your garden.', 'A big pig sells for a lot of gold.'] },
  forest: { name: 'Willow', img: 'assets/ui/keeper_willow.jpg', title: "🌿 Willow's camp shop", sub: 'Forest gear · đồ cho Rừng Ký Ức (cấp 11–20)',
    talk: ['The forest is dark. Strong armour keeps you safe.', 'Moonlight makes my swords shine.', 'Owls are wise. Their feathers bring good health.', 'My stew is hot and full of mushrooms. Not angry ones!'] },
  harbor: { name: 'Willow', img: 'assets/ui/keeper_willow.jpg', title: "🌿 Willow's harbour stall", sub: 'Harbour gear · đồ cho Biển cả (cấp 6–10)',
    talk: ['The forest is dark. Strong armour keeps you safe.', 'Moonlight makes my swords shine.', 'Owls are wise. Their feathers bring good health.', 'My stew is hot and full of mushrooms. Not angry ones!'] },
};
/** The buttons under the title: where each counter is on the long page. */
const SIGNS = { forge: '⚒️ Vũ khí', healer: '🧪 Hiệu thuốc', rose: '🥖 Rose', market: '🧺 Bán đồ', home: '🪑 Đồ đạc', garden: '🌷 Vườn' };
const HINT = 'Buy = mua · Wear = mặc · Sell = bán lại nửa giá (bán nhầm thì mua lại được, trước khi rời cửa hàng). Bấm 📜 để nhận nhiệm vụ từ vựng của chủ quầy.';
const CSS = `
#shopwin { position:fixed; inset:0; z-index:40; display:flex; align-items:center; justify-content:center; background:rgba(30,16,6,.6); }
#shopwin.hidden { display:none; }
#shopwin .room { width:min(980px, calc(100vw - 24px)); max-height:calc(100vh - 24px); overflow:auto; border-radius:18px; border:6px solid #5a3410; padding:12px 14px 14px; color:#3a2008; font-family:inherit;
  background: radial-gradient(circle at 15% 0%, rgba(255,214,140,.35), transparent 40%), radial-gradient(circle at 85% 0%, rgba(255,214,140,.35), transparent 40%),
    repeating-linear-gradient(90deg, #b9824c 0 54px, #ad7643 54px 57px), #b9824c; box-shadow:0 12px 36px rgba(0,0,0,.5), inset 0 0 0 3px #d9a86a; }
#shopwin header { display:flex; align-items:center; gap:12px; background:linear-gradient(#fff3d6, #f4dfb0); border:3px solid #7a4a1a; border-radius:12px; padding:8px 12px; }
#shopwin header h2 { margin:0; font-size:22px; flex:1; } #shopwin header .gold { font-weight:800; font-size:18px; color:#9a6a00; } #shopwin header .lv { font-weight:800; color:#2f6f2f; }
#shopwin button { font:inherit; font-weight:800; border:2px solid #7a4a1a; border-radius:9px; background:#ffd98a; padding:3px 10px; cursor:pointer; }
#shopwin button:disabled { opacity:.45; cursor:default; } #shopwin button.sell { background:#e8f4ff; } #shopwin button.quest { background:#c8f0b0; }
#shopwin nav { position:sticky; top:-12px; z-index:3; display:flex; flex-wrap:wrap; gap:6px; margin:8px -4px 0; padding:5px 4px; background:#a56f3c; border-radius:10px; } #shopwin nav button { flex:1 1 auto; min-height:34px; background:#fff3d6; } #shopwin nav i { font-style:normal; } #shopwin nav .out { flex:0 0 auto; min-width:40px; background:#f6b0a0; } body:has(#touch) #shopwin nav .out { min-width:44px; }      /* the title with its Leave button scrolls away; this one stays; a shop with one counter has no row, its title stays */ #shopwin header.one { position:sticky; top:-10px; z-index:3; }
#shopwin nav .gold { align-self:center; padding:3px 8px; border-radius:9px; background:#fff3d6; color:#8a5a00; font-weight:800; white-space:nowrap; }
#shopwin .counter { margin-top:12px; display:grid; grid-template-columns:190px 1fr; gap:12px; }
#shopwin .keeper { background:rgba(255,243,214,.95); border:3px solid #7a4a1a; border-radius:14px; padding:8px; text-align:center; }
#shopwin .keeper .face { width:150px; height:150px; margin:0 auto; display:flex; align-items:center; justify-content:center; font-size:84px; border-radius:50% 50% 12px 12px; border:4px solid #e2b04a; background:#fff8e6; }
#shopwin .keeper img { width:150px; height:150px; object-fit:cover; object-position:top; border-radius:50% 50% 12px 12px; border:4px solid #e2b04a; background:#fff; }
#shopwin .keeper b { display:block; font-size:16px; margin:2px 0; }
#shopwin .bubble { position:relative; background:#fff; border:2px solid #b07a3c; border-radius:12px; padding:6px 8px; font-size:13px; font-weight:700; min-height:40px; text-align:left; margin:6px 0; }
#shopwin .bubble .opts { display:flex; flex-direction:column; gap:4px; margin-top:6px; } #shopwin .bubble .opts button { font-size:14px; text-align:left; background:#fff3d6; }
#shopwin .bubble .opts.pics { flex-direction:row; flex-wrap:wrap; } #shopwin .bubble .opts.pics button { flex:1 1 46px; min-width:46px; max-width:92px; padding:3px; text-align:center; font-size:12px; } #shopwin .bubble .opts.pics img { display:block; width:100%; max-width:64px; height:auto; aspect-ratio:1; object-fit:contain; border:0; border-radius:0; background:none; float:none; margin:0 auto; } #shopwin .bubble .again { margin-top:4px; }
#shopwin nav button.on { background:#7a4a1a; color:#fff6df; } #shopwin .bubble .yes { display:inline; color:#1d7a3a; font-size:inherit; } #shopwin .bubble .no { display:inline; color:#a02820; font-size:inherit; }
/* the word quest is the lesson of the shop: while it runs the keeper takes the whole width, the pictures are big, and the shelf stands under it to look the words up */
@media (min-width:761px) and (min-height:481px) { #shopwin .counter:has([data-act=ans]) { grid-template-columns:1fr; } #shopwin .counter:has([data-act=ans]) .keeper { text-align:left; display:grid; grid-template-columns:150px 1fr; column-gap:14px; align-items:start; } #shopwin .counter:has([data-act=ans]) .keeper > b { grid-column:1; text-align:center; } #shopwin .counter:has([data-act=ans]) .bubble { grid-column:2; grid-row:1 / 3; margin:0; font-size:18px; padding:10px 14px; }
  #shopwin .counter:has([data-act=ans]) .bubble .opts { flex-direction:row; gap:10px; } #shopwin .counter:has([data-act=ans]) .bubble .opts button { font-size:17px; padding:9px 16px; } #shopwin .counter:has([data-act=ans]) .bubble .opts.pics button { flex:0 0 118px; max-width:none; padding:6px; } #shopwin .bubble .opts.pics img { max-width:96px; } }
/* news of the game stands low, over the shelves: not on the row of counters and the way out */
body:has(#shopwin:not(.hidden)) #toast { top:calc(100% - 84px) !important; }
#shopwin .card .less { font-size:12.5px; font-weight:800; color:#a04a10; text-align:center; } #shopwin button.back { background:#c8f0b0; } #shopwin .none { grid-column:1 / -1; padding:10px 8px; margin:0; font-size:15px; }
#shopwin .shelfbox { background:rgba(255,243,214,.9); border:3px solid #7a4a1a; border-radius:14px; padding:8px 10px 0; }
#shopwin .shelfbox h3 { margin:0 0 6px; font-size:16px; } #shopwin .shelfbox h3 small { font-weight:600; color:#7a5a30; }
#shopwin .shelf { display:grid; grid-template-columns:repeat(auto-fill, minmax(168px, 1fr)); gap:10px; padding:0 4px 10px;
  border-bottom:14px solid #7a4a1a; box-shadow:0 6px 0 #5a3410; margin-bottom:10px; background:linear-gradient(transparent 85%, rgba(90,52,16,.18)); }
#shopwin .card { position:relative; background:linear-gradient(#fffaf0, #f6e6c4); border:3px solid #b07a3c; border-radius:12px; padding:8px; display:flex; flex-direction:column; gap:3px; box-shadow:0 3px 0 rgba(90,52,16,.35); }
#shopwin .card .ic img { width:72px; height:72px; object-fit:contain; }
#shopwin .card .ic { width:80px; height:80px; margin:0 auto 2px; display:flex; align-items:center; justify-content:center; font-size:40px; border-radius:12px; border:3px solid #e2b04a; background:radial-gradient(#fff, #f6e2b0); }
#shopwin .card b { font-size:15px; text-align:center; } #shopwin .card .vi { font-size:12.5px; color:#7a5a30; text-align:center; }
#shopwin .card .st { font-size:12px; font-weight:800; color:#2f6f2f; text-align:center; } #shopwin .card .st span { white-space:nowrap; }
#shopwin .card .tag { position:absolute; top:-8px; right:-8px; background:#ffd23c; border:2px solid #9a6a00; border-radius:20px; padding:1px 8px; font-weight:900; font-size:13px; transform:rotate(8deg); }
#shopwin .card .lock { font-size:12px; font-weight:800; color:#b03020; text-align:center; } #shopwin .card.locked .ic { filter:saturate(.8); opacity:.9; }
#shopwin .card .row { display:flex; gap:5px; flex-wrap:wrap; justify-content:center; margin-top:auto; } #shopwin .card .on { color:#2f6f2f; font-weight:800; font-size:13px; }
#shopwin .msg.say { position:sticky; bottom:-14px; z-index:2; border:2px solid #b07a3c; } #shopwin .msg button { margin-left:8px; } #shopwin .msg { margin-top:4px; min-height:22px; font-weight:700; text-align:center; background:#fff3d6; border-radius:10px; padding:4px; }
@media (max-width:760px) { body.inroom #shopwin { justify-content:center; } #shopwin .room, body.inroom #shopwin .room { width:calc(100vw - 12px); max-height:calc(100vh - 12px); margin:0; padding:8px; }
  #shopwin header { gap:8px; padding:6px 8px; } #shopwin header h2 { font-size:17px; } #shopwin header .gold, #shopwin header .lv { font-size:15px; white-space:nowrap; }
  #shopwin .counter { grid-template-columns:1fr; gap:8px; } #shopwin .keeper { text-align:left; overflow:hidden; } #shopwin .keeper img, #shopwin .keeper .face { float:left; width:96px; height:96px; font-size:56px; margin:0 10px 0 0; } #shopwin .bubble { overflow:hidden; min-height:0; }
  #shopwin .counter:has([data-act=ans]) .keeper :is(img, .face) { width:52px; height:52px; font-size:30px; border-width:2px; } #shopwin .bubble { font-size:14px; } #shopwin .bubble .opts.pics button { max-width:none; }
  #shopwin .shelfbox { padding:8px 4px 0; } #shopwin .shelf { grid-template-columns:repeat(2, 1fr); padding:0 6px 10px; } #shopwin .msg.say { bottom:-8px; } }
@media (max-height:480px) and (min-width:561px) { body.inroom #shopwin { justify-content:center; } #shopwin .room, body.inroom #shopwin .room { width:calc(100vw - 12px); max-height:calc(100vh - 12px); margin:0; padding:8px; } #shopwin .msg.say { bottom:-8px; }
  #shopwin header { padding:3px 10px; } #shopwin header h2 { font-size:17px; } #shopwin .counter { grid-template-columns:130px 1fr; gap:8px; margin-top:8px; } #shopwin .keeper { padding:6px; } #shopwin .keeper img, #shopwin .keeper .face { float:none; width:96px; height:96px; margin:0 auto; font-size:56px; } #shopwin .bubble { font-size:12px; } #shopwin .shelf { grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); } }
@media (max-height:480px) and (min-width:561px) { #shopwin .counter:has([data-act=ans]) { grid-template-columns:1fr; } #shopwin .counter:has([data-act=ans]) .keeper { text-align:left; overflow:hidden; } #shopwin .counter:has([data-act=ans]) .keeper :is(img, .face) { float:left; margin:0 10px 0 0; } #shopwin .bubble .opts { flex-direction:row; flex-wrap:wrap; } #shopwin .bubble .opts.pics img { float:none; margin:0 auto; } }      /* the three answers side by side on a phone that lies: all in sight */
@media (max-width:760px), (max-height:480px) { #shopwin .counter:has([data-act=ans]) .keeper .opts.pics img { float:none; width:76px; height:76px; max-width:100%; margin:0 auto; border-width:0; } }      /* the pictures of the answers are not the keeper's small face */
@media (max-width:760px), (max-height:480px) { #shopwin nav { top:-8px; margin-top:4px; padding:3px 4px; } #shopwin nav button { padding:3px 5px; font-size:13.5px; } }
@media (max-width:560px) { #shopwin nav { gap:3px; } #shopwin nav button { padding:4px 3px; font-size:13px; } #shopwin nav i { display:none; } #shopwin nav .gold { padding:3px 4px; font-size:12.5px; } }
body:has(#touch) #shopwin button { min-height:44px; }
`;

export class ShopWindow {
  /** api: { profile(), changed(), sfx(name), today() } */
  constructor(api) {
    this.api = api; this.open = false; this.say = {}; this.quiz = null; this.back = []; this.owed = 0;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'shopwin'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) { if (e.target === this.el) this.close(); return; }
      const id = b.dataset.id, act = b.dataset.act; if (act === 'close') return this.close();
      this.act(act, id, b.dataset.k);
    });
    this.el.addEventListener('scroll', () => this.mark(), true);
  }
  /** extra: keepers for counters this file does not know, { counterId: { name, img, icon, title, sub, talk: [lines] } } (the merchants of maps 4-12). */
  show(title = 'Village Shop', counters = ['forge', 'rose'], extra = {}) {
    this.title = title; this.counters = counters; this.extra = extra || {}; this.open = true; this.quiz = null; this.back = []; this.owed = 0;
    this.say = { forge: 'Welcome! Look at my blades.', rose: 'Hello! Fresh bread today!', forest: 'Welcome to my camp, brave explorer!', harbor: 'Welcome to my stall by the sea!', healer: 'Hello! Potions for health and mana.', market: 'I buy what you catch, pick and grow!' };
    for (const k of counters) if (!this.say[k]) this.say[k] = this.keeper(k).talk[0] || 'Welcome!';
    this.msg = HINT; this.el.innerHTML = '';
    this.render(); this.el.classList.remove('hidden');
    if (counters.length > 1 && counters[0] === 'forge' && counters.includes('market') && sellable(this.api.profile()).length) this.goTo('market');      // (25/12, turn 158) not when she came to one keeper (Lily's potions). A bag full of fish: the counter that buys it is the last of a long page
    this.mark();
  }
  /** Scrolls to a counter; the row of buttons stays above it. */
  goTo(k) { const room = this.el.querySelector('.room'), c = this.el.querySelector(`.counter[data-c="${k}"]`), nav = this.el.querySelector('nav'); if (room && c) room.scrollTop += c.getBoundingClientRect().top - room.getBoundingClientRect().top - (nav ? nav.offsetHeight : 0) - 6; }
  /** The button of the counter that is in sight is dark. */
  mark() {
    const room = this.el.querySelector('.room'), nav = this.el.querySelector('nav'); if (!room || !nav) return; const line = nav.getBoundingClientRect().bottom + 60, all = [...this.el.querySelectorAll('.counter')];
    const end = room.scrollTop > 0 && room.scrollTop + room.clientHeight >= room.scrollHeight - 2, at = (end ? null : all.filter((c) => c.getBoundingClientRect().top <= line).pop()) || (end ? all[all.length - 1] : all[0]);
    for (const b of nav.querySelectorAll('[data-act=to]')) b.classList.toggle('on', !!at && b.dataset.id === at.dataset.c);
  }
  close() { this.open = false; this.el.classList.add('hidden'); if (this.api.onClose) this.api.onClose(); }
  key(code) { if (!this.open) return false; if (code === 'Escape' || code === 'KeyE') { this.close(); return true; }
    if (/^Digit[1-3]$/.test(code) && this.quiz) this.act('ans', code.slice(5) - 1); else pageKey(this.el.querySelector('.room'), code);
    return true;
  }
  /** The keeper's word quest: three questions about the goods on this keeper's own shelf (core/shopwords.js), once a day per keeper. */
  startQuest(k) {
    const p = this.api.profile(), day = this.api.today(), done = (p.shopQuest || (p.shopQuest = {})); if (this.quiz) return;
    if (done[k] === day) { this.say[k] = 'You did my word quest today. Come back tomorrow!'; return; }
    const list = shopQuest(p, k); if (!list) { this.say[k] = 'My shelf is too small for a word quest. Sorry!'; return; }
    this.quiz = { k, list, n: 0, right: 0 }; this.ask();
  }
  ask(first = '') {
    const q = this.quiz, t = q.list[q.n], hear = t.kind === 'hear', quiet = hear && !voiceOn();      // no English voice on this machine: the word is written
    this.say[q.k] = `${first ? first + '<br>' : ''}(${q.n + 1}/3) ${!hear ? `What is "${shown(t.word)}" in English?` : quiet ? `Which picture is the ${t.word.en}?` : '🔊 Listen! Touch the right picture.'}`;
    if (hear && !first) speak(t.word.en, true, 0.85);
  }
  answer(i) {
    const q = this.quiz, t = q.list[q.n]; if (!t.opts[i]) return; const ok = i === t.a, en = t.word.en;
    if (ok) q.right += 1; this.api.sfx(ok ? 'correct' : 'wrong'); q.n += 1; const n = q.n, next = q.list[n];
    speakThen(en, () => { if (next && next.kind === 'hear' && this.open && this.quiz === q && q.n === n) speak(next.word.en, true, 0.85); });      // the answer is heard to its end before the next word
    const word = `<b class="${ok ? 'yes' : 'no'}">${en}</b> = ${shown(t.word)}`;      // the word is written with its meaning, also after a word that was only heard
    if (next) { this.ask(`${ok ? '✔ Right!' : '✘ Not quite.'} ${word}`); return; }
    const p = this.api.profile(), gold = q.right * 6; p.stats.gold += gold; (p.shopQuest || (p.shopQuest = {}))[q.k] = this.api.today();
    this.say[q.k] = `${ok ? '✔ Right!' : '✘ Not quite.'} ${word}<br>` + (q.right === 3 ? `Perfect! You know all my shop words! (+${gold} gold)` : `${q.right} of 3 right. (+${gold} gold) Try again tomorrow!`);
    this.quiz = null; if (this.api.track) { this.api.track('shopquest'); this.api.track('shop_words'); } this.api.changed();
  }
  /** Until she leaves, what was sold can be had back for the same gold: the last sale from the line at the foot, any thing from its card. */
  undo(rec) {
    const p = this.api.profile(), r = buyBack(p, rec); if (!r.ok) { this.msg = r.less > 0 ? `Còn thiếu ${r.less} vàng để mua lại.` : ''; this.api.sfx('wrong'); return; }
    this.back = this.back.filter((x) => x !== rec); if (rec.goods) this.owed += 1; this.msg = rec.goods ? 'You have your things back.' : `You have your ${ITEMS[rec.id].en} back.`; this.api.sfx('correct');
  }
  act(what, id, k) {
    const p = this.api.profile(), it = ITEMS[id], b = bag(p), busy = this.quiz && this.quiz.k === k;
    if (what === 'to') { this.goTo(id); return; }
    if (what === 'again') { const t = this.quiz && this.quiz.list[this.quiz.n]; if (t) speak(t.word.en, true, 0.85); return; }
    if (what === 'talk' && !busy) { const lines = this.keeper(k).talk; this.say[k] = lines[Math.floor(Math.random() * lines.length)]; speak(this.say[k]); }      // (25/12, turn 158) a running word quest is not wiped by a talk
    if (what === 'quest') this.startQuest(k);
    if (what === 'ans') { if (this.quiz) this.answer(Number(id)); this.render(); return; }
    if (what === 'undo') { const rec = id ? this.back.filter((x) => x.id === id).pop() : this.back[this.back.length - 1]; if (rec) this.undo(rec); }
    if (what === 'buy') { const r = buy(p, id); if (r.ok && it.slot !== 'food') this.back = this.back.filter((x) => x.id !== id); this.msg = r.ok ? (it.slot === 'home' || it.slot === 'yard' ? `You bought the ${it.en}! It is in your home now.` : `You bought the ${it.en}!`) : r.why === 'have' ? `You already have a ${it.en} at home.` : r.why === 'gold' ? `Not enough gold: the ${it.en} costs ${it.cost} ●.` : `The ${it.en} is for level ${it.level} heroes.`; this.api.sfx(r.ok ? 'correct' : 'wrong'); }
    if (what === 'wear') { b[it.slot] = b[it.slot] === id ? '' : id; wear(p); this.msg = b[it.slot] === id ? `You are wearing the ${it.en}.` : `You took off the ${it.en}.`; this.api.sfx('tick'); }
    if (what === 'sellgood') { const r = sellMany(p, id || null) || { n: 0 }; if (r.n) this.back.push(r); this.msg = r.n ? `You sold ${r.n} thing${r.n > 1 ? 's' : ''} for ${r.gold} gold. Thank you!` : ''; this.say.market = r.n ? 'Thank you! Come back with more.' : 'Nothing to sell yet.'; this.api.sfx(r.n ? 'coin' : 'wrong'); if (r.n && this.owed) this.owed -= 1; else if (r.n && this.api.track) this.api.track('sell'); }      // sold, taken back and sold again counts once for the job of the day
    if (what === 'sell') { const g = sellOne(p, id); if (g) this.back.push(g); this.msg = g ? `You sold the ${it.en} for ${g.gold} gold.` : ''; this.api.sfx(g ? 'correct' : 'wrong'); }
    if (what === 'quest' || what === 'talk') this.msg = this.back.length ? '' : HINT;      // the last word of another counter is old by now; what was sold can still be bought back
    this.api.changed(); this.render();
  }
  card(id) {
    const p = this.api.profile(), it = ITEMS[id], b = bag(p), food = it.slot === 'food', placed = it.slot === 'home' || it.slot === 'yard';
    const own = !food && (placed ? home(p).items.includes(id) : b.owned.includes(id)), on = !food && !placed && b[it.slot] === id, n = food ? foodCount(p, id) : 0;
    const stat = [it.el && `${ELEMENTS[it.el].icon} ${ELEMENTS[it.el].en}`, it.near && `phép gần +${Math.round(it.near * 100)}%`, it.far && `phép xa +${Math.round(it.far * 100)}%`, it.eldmg && `phép ${ELEMENTS[it.el].vi} +${Math.round(it.eldmg * 100)}%`, it.resist && `kháng ${ELEMENTS[it.el].vi} ${Math.round(it.resist * 100)}%`, it.atk && `ATK +${it.atk}`, it.def && `DEF +${it.def}`, it.hp && `HP +${it.hp}`, it.heal && `+${it.heal} HP (${it.potion ? 'phím 5–8' : 'Q'})`, it.mana && `+${it.mana} mana (phím 5–8)`, placed && (it.slot === 'yard' ? 'Đặt ở sân nhà con' : 'Đặt trong nhà con')].filter(Boolean).map((x, i, all) => `<span>${x}${i + 1 < all.length ? ' ·' : ''}</span>`).join(' ');
    const canBuy = food || !own, lock = p.stats.level < it.level, less = it.cost - p.stats.gold, rec = !food && !own ? this.back.find((x) => x.id === id) : null;
    return `<div class="card ${lock ? 'locked' : ''}"><span class="tag">${it.cost} ●</span><span class="ic">${itemIcon(id)}</span><b>${it.en}</b><span class="vi">${it.vi}</span><span class="st">${stat}</span>
      ${lock ? `<span class="lock">🔒 Cần cấp ${it.level}</span>` : ''}${!lock && canBuy && !rec && less > 0 ? `<span class="less">Còn thiếu ${less} vàng</span>` : ''}${food ? `<span class="vi">Trong túi: ${n}</span>` : ''}${placed && own ? '<span class="on">✔ Đã có ở nhà</span>' : ''}
      <div class="row">${rec ? `<button class="back" data-act="undo" data-id="${id}">↩ Mua lại ${rec.gold} ●</button>` : canBuy ? `<button data-act="buy" data-id="${id}" ${lock || p.stats.gold < it.cost ? 'disabled' : ''}>Buy</button>` : ''}
        ${own && !placed ? `<button data-act="wear" data-id="${id}">${on ? 'Take off' : 'Wear'}</button>` : ''}${on ? '<span class="on">✔ wearing</span>' : ''}
        ${own || n > 0 ? `<button class="sell" data-act="sell" data-id="${id}">Sell ${sellPrice(id)} ●</button>` : ''}</div></div>`;
  }
  /** (21/11) The market counter: everything the child caught, picked, grew or raised, with its price; sell one kind or all. */
  marketShelf() {
    const list = sellable(this.api.profile());
    if (!list.length) return '<p class="none">Túi chưa có gì để bán. Câu cá (E ở bến sông, cầu tàu), hứng táo với cô Hana, trồng rau và nuôi gà, lợn ở nhà rồi mang ra đây nhé.</p>';
    const total = list.reduce((a, it) => a + it.price * it.n, 0);
    return list.map((it) => `<div class="card"><span class="tag">${it.price} ●</span><span class="ic">${itemIcon(it.id, it.icon)}</span><b>${it.en}</b><span class="vi">${it.vi}</span><span class="st">có ${it.n} · được ${it.price * it.n} ●</span><div class="row"><button class="sell" data-act="sellgood" data-id="${it.id}">Sell all ${it.n}</button></div></div>`).join('')
      + `<div class="card" style="justify-content:center"><b>Total · tổng</b><span class="st" style="font-size:18px">${total} ●</span><div class="row"><button data-act="sellgood" data-id="">💰 Sell everything</button></div></div>`;
  }
  /** (27/11) The keeper of a counter. A counter without one of its own (the shops of maps 4-12 opened with the land's name and crashed here, so those shops never opened) gets the keeper the game passed in, or a plain merchant. */
  keeper(k) {
    const kp = KEEPERS[k] || (this.extra && this.extra[k]) || {};
    return { name: kp.name || 'Merchant', img: kp.img || '', icon: kp.icon || '🛍️', title: kp.title || '🛍️ Goods of this land', sub: kp.sub || 'Gear · đồ của vùng này', talk: kp.talk && kp.talk.length ? kp.talk : ['Welcome, traveller! Take a look.'] };
  }
  counter(k) {
    const kp = this.keeper(k), q = this.quiz && this.quiz.k === k ? this.quiz : null;
    const t = q && q.list[q.n], opts = !q ? '' : t.kind === 'hear' ? `<button class="again" data-act="again">🔊 Nghe lại</button><div class="opts pics">${t.opts.map((w, i) => `<button data-act="ans" data-id="${i}">${itemIcon(w.id, w.icon)}${i + 1}</button>`).join('')}</div>` : `<div class="opts">${t.opts.map((w, i) => `<button data-act="ans" data-id="${i}">${i + 1}. ${w.en}</button>`).join('')}</div>`;
    return `<div class="counter" data-c="${k}"><div class="keeper">${kp.img ? `<img src="${kp.img}" alt="${kp.name}" data-fb="${kp.icon}" onerror="const d = document.createElement('div'); d.className = 'face'; d.textContent = this.dataset.fb; this.replaceWith(d)">` : `<div class="face">${kp.icon}</div>`}<b>${kp.name}</b><div class="bubble">${this.say[k] || ''}${opts}</div>
        ${q ? '' : `<button data-act="talk" data-k="${k}">💬 Talk</button> `}${this.quiz ? '' : (this.api.profile().shopQuest || {})[k] === this.api.today() ? '<button class="quest" disabled>✔ Word quest: mai nhé</button>' : `<button class="quest" data-act="quest" data-k="${k}">📜 Word quest</button>`}</div>
      <div class="shelfbox"><h3>${kp.title} <small>· ${kp.sub}</small></h3><div class="shelf">${k === 'market' ? this.marketShelf() : shopList(k).map((id) => this.card(id)).join('')}</div></div></div>`;
  }
  render() {
    const p = this.api.profile(), old = this.el.querySelector('.room'), at = old && !this.el.classList.contains('hidden') ? old.scrollTop : 0;      // buying the last thing on the shelf must not throw the child back to the top
    const one = (this.counters || ['forge', 'rose']).length < 2, last = this.back[this.back.length - 1];      // the button stays until the shop is left
    this.el.innerHTML = `<div class="room"><header class="${one ? 'one' : ''}"><span style="font-size:28px">🏪</span><h2>${this.title}</h2><span class="lv">Lv ${p.stats.level}</span><span class="gold">● ${p.stats.gold}</span><button data-act="close">${document.getElementById('touch') ? 'Leave' : 'Leave (Esc)'}</button></header>
      ${one ? '' : `<nav>${this.counters.map((k) => `<button data-act="to" data-id="${k}">${(SIGNS[k] || `${this.keeper(k).icon} ${this.keeper(k).name}`).replace(/^(\S+) /, '<i>$1 </i>')}</button>`).join('')}<span class="gold">● ${p.stats.gold}</span><button class="out" data-act="close" title="Leave (Esc)">✕</button></nav>`}
      ${(this.counters || ['forge', 'rose']).map((k) => this.counter(k)).join('')}<div class="msg ${last || (this.msg && this.msg !== HINT) ? 'say' : ''}">${this.msg || ''}${last ? `<button class="back" data-act="undo">↩ Mua lại ${last.goods ? 'đồ vừa bán' : ITEMS[last.id].en} (${last.gold} ●)</button>` : ''}</div></div>`;      // what happened stays in sight; the hint waits at the end
    if (at) this.el.firstElementChild.scrollTop = at; this.mark();
  }
}
