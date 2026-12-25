// Mia's tailor shop in the village (19/11: "kiếm vàng để mua quần áo trang sức thay thế và khi thay thế cũng hiển thị luôn
// trên nhân vật"). The card sits on the left, the hero stands on the right seen from the front (the creator's camera):
// pick a kind and a colour to try it on, buy it with gold to keep it. Names are English ("a pink scarf"), read aloud.
import { KINDS, COLOR_NAMES, JEWEL_HEX, wardrobe, parse, itemId, itemName, priceOf, buyPiece, typeOf, stylesOf } from '../core/wardrobe.js';
import { COLORS } from './style.js';
import { speak } from './speech.js';
import { heroOf } from '../core/icons.js';
import { pageKey } from './pagekeys.js';

const CSS = `
#tailor { position:fixed; left:12px; top:12px; bottom:12px; width:min(410px, max(330px, 46vw)); box-sizing:border-box; z-index:44; display:flex; flex-direction:column; background:linear-gradient(#fff6fb,#ffe0ef); border:6px solid #c0508a; border-radius:18px; padding:12px 14px; color:#3a1028; box-shadow:0 12px 36px rgba(0,0,0,.4); }
#tailor.hidden { display:none; } #tailor h2 { margin:0; font-size:22px; color:#a03070; flex:1; } #tailor header { display:flex; align-items:center; gap:8px; }
#tailor .say { font-size:14px; margin:4px 0 6px; } #tailor .say small { color:#8a5070; } #tailor h3 { margin:10px 0 4px; font-size:15px; } #tailor h3 small { font-weight:400; color:#8a5070; }
#tailor .row { display:flex; flex-wrap:wrap; gap:6px; }
#tailor button { font:inherit; font-weight:800; border:2px solid #c0508a; border-radius:9px; background:#ffeef6; padding:4px 9px; cursor:pointer; color:#3a1028; }
#tailor button.on { background:#ffd0e6; box-shadow:0 0 0 2px #a03070 inset; } #tailor button:disabled { opacity:.5; cursor:default; }
#tailor .tabs button { font-size:14px; } #tailor .k { min-width:84px; font-size:13px; } #tailor .k i { font-style:normal; font-size:22px; display:block; }
#tailor .sw { width:36px; height:36px; padding:0; border-radius:50%; position:relative; } #tailor .sw.on { box-shadow:0 0 0 3px #fff inset, 0 0 0 2px #a03070; }
#tailor .sw.own::after { content:'✔'; position:absolute; right:-4px; bottom:-4px; font-size:12px; background:#fff; border-radius:50%; padding:0 2px; color:#2a8a3a; }
#tailor .txt { min-width:70px; }
#tailor .cols { flex:none; border-top:2px solid #e39ac0; padding-bottom:7px; } #tailor .cols h3 { margin-top:6px; } #tailor .short { display:none; }      /* (25/12, turn 159) the colours stand still under the page: they were below the edge for everything that has styles */
#tailor .pg { flex:1; min-height:0; overflow:auto; padding:0 3px 8px; margin:0 -3px; } #tailor header, #tailor .buy { flex:none; } #tailor .x { min-width:44px; min-height:38px; } #tailor .gold { font-weight:800; font-size:16px; color:#8a5a10; white-space:nowrap; }
#tailor .buy { border-top:2px solid #e39ac0; padding:8px 0 0; min-height:42px; display:flex; gap:8px; align-items:center; }
#tailor .buy b { flex:1; font-size:15px; } #tailor .buy .main { background:#7cc46a; border-color:#3f8a33; color:#fff; font-size:16px; padding:7px 12px; }
#tailor small { font-size:12px; } #tailor .note { font-size:13px; color:#8a5070; } #tailor .have { font-weight:800; color:#2c7a34; white-space:nowrap; }
@media (max-width:700px), (max-height:480px) { #tailor .kinds { flex-wrap:nowrap; overflow-x:auto; margin-top:5px; } #tailor .kinds .k { flex:none; min-width:0; min-height:40px; white-space:nowrap; } #tailor .kinds .k i { display:inline; font-size:17px; margin-right:3px; } #tailor .kinds .k small, #tailor .kinds .k br { display:none; } #tailor :is(.style, .part, .kinds.one, .say.hello) { display:none; } }
@media (max-width:700px) { #tailor { left:6px; width:calc(100vw - 12px); top:auto; bottom:6px; height:55vh; height:55dvh; padding:6px 10px 8px; border-width:4px; } #tailor .say { margin:2px 0; font-size:13px; } #tailor .tabs { flex-wrap:nowrap; overflow-x:auto; } #tailor .tabs button { white-space:nowrap; } }
@media (max-height:480px) and (min-width:701px) { #tailor { top:6px; bottom:6px; left:6px; padding:4px 9px 6px; border-width:4px; } #tailor h2 { font-size:17px; } #tailor .say { margin:2px 0; font-size:13px; } #tailor .say small { display:none; } #tailor .tabs { flex-wrap:nowrap; overflow-x:auto; } #tailor .tabs button { white-space:nowrap; } #tailor h3 { margin:6px 0 3px; }
  #tailor { width:min(390px, 60vw); } #tailor .buy { padding-top:4px; } #tailor .cols { padding:5px 0; } #tailor .cols h3 { display:none; } #tailor .short { display:inline; } #tailor .row { gap:5px; } }`;

const TABS = [
  { id: 'tops', en: 'Tops', vi: 'áo', kinds: ['top', 'tee_stripe', 'tee_dots', 'tee_raglan', 'tee_block', 'tee_dye', 'shirt_check', 'hoodie', 'hoodie_block', 'jacket', 'aodai'] },
  { id: 'bottoms', en: 'Bottoms', vi: 'quần, váy', kinds: ['shorts', 'trousers', 'trackpants', 'skirt', 'skirt_check', 'skirt_dots'] },
  { id: 'dresses', en: 'Dresses', vi: 'đầm', kinds: ['dress', 'dress_dots', 'dress_stripe', 'dress_dye', 'gown'] },
  { id: 'shoes', en: 'Shoes', vi: 'giày dép', kinds: ['shoes', 'hightops', 'boots', 'flats', 'sandals'] },
  { id: 'acc', en: 'Accessories', vi: 'phụ kiện', kinds: ['hat', 'bow', 'headband', 'glasses', 'scarf', 'bag', 'bracelet'] },
  { id: 'jewel', en: 'Jewellery', vi: 'trang sức', kinds: ['necklace', 'earrings', 'tiara', 'hairclip'] },
  { id: 'hair', en: 'Hair', vi: 'tóc', kinds: ['hairstyle', 'haircolor'] },
];
/** (25/11) The hero's clothes are one painted outfit that takes colours (game/herotint.js), not different shapes: her tabs offer the colour kinds. */
const HERO_ONLY_KINDS = { tops: ['top'], bottoms: ['skirt'], dresses: ['dress'], shoes: ['boots'], hair: ['haircolor'] };
const VAL_VI = { red: 'đỏ', blue: 'xanh dương', yellow: 'vàng', green: 'xanh lá', pink: 'hồng', purple: 'tím', black: 'đen', white: 'trắng', orange: 'cam', brown: 'nâu', gold: 'vàng kim', silver: 'bạc', short: 'ngắn', long: 'dài', curly: 'xoăn', wavy: 'gợn sóng', ponytail: 'đuôi ngựa', braids: 'tết' };
const hex = (c) => COLORS[c] || JEWEL_HEX[c];
/** "a pink scarf", "pink trousers", "earrings", "a ponytail" for reading aloud. */
export function phrase(id) {
  const it = parse(id); if (!it) return id;
  if (it.kind === 'hairstyle') return it.color === 'ponytail' ? 'a ponytail' : it.color === 'braids' ? 'braids' : `${it.color} hair`;
  if (it.kind === 'haircolor') return `${it.color} hair`;
  const n = itemName(id); return /trousers|pants|earrings|glasses|shoes|sneakers|boots|sandals|flats/.test(n) ? n : `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`;
}

export class Tailor {
  /** api: { profile(), apply(), focus(on), sfx(name), changed(), body() (the body the hero has, main.js bodyKind: a save without a hero plays Ruby) } */
  constructor(api) {
    this.api = api; this.tab = 'tops'; this.kind = 'top'; this.sel = null;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'tailor'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.a && !b.disabled) this.act(b.dataset.a, b.dataset.v); });
  }
  get open() { return !this.el.classList.contains('hidden'); }
  key(code) { if (!this.open) return false; if (code === 'Escape' || code === 'KeyE') this.close(); else pageKey(this.el.querySelector('.pg'), code); return true; }
  show() {
    this.tab = 'tops'; this.kind = this.kindsOf('tops')[0] || 'top';      // (26/11) the shelf of the child before stayed open: a piece the other hero cannot wear was sold
    const w = wardrobe(this.api.profile()); this.orig = { ...w.worn }; this.sel = null; this.say = { en: "Hello! I'm Mia. I make clothes and jewellery. What would you like?", vi: 'Chọn món, chọn màu để thử. Thích thì mua bằng vàng.' }; this.hello = this.say;
    this.el.classList.remove('hidden'); this.api.focus(true); this.draw(); speak(this.say.en);
  }
  close() { if (!this.open) return; const w = wardrobe(this.api.profile()); w.worn = { ...this.orig }; this.api.apply(); this.el.classList.add('hidden'); this.api.focus(false); this.api.sfx('tick'); }
  /** Try a piece on: what was worn when the shop opened, plus this one piece. */
  tryOn(id) {
    const w = wardrobe(this.api.profile()), it = parse(id); w.worn = { ...this.orig }; this.sel = id;
    w.worn[it.slot] = id; if (it.slot === 'body') w.worn.top = w.worn.bottom = null; else if (it.slot === 'top' || it.slot === 'bottom') w.worn.body = null;
    this.api.apply();
  }
  /** (25/12) Another shelf or another kind: the piece tried on goes back, and the bar at the foot no longer sells it. */
  drop() { if (!this.sel) return; this.sel = null; wardrobe(this.api.profile()).worn = { ...this.orig }; this.api.apply(); }
  act(a, v) {
    const p = this.api.profile(), w = wardrobe(p);
    if (a === 'close') return this.close();
    if (a === 'tab') { this.drop(); this.tab = v; this.fresh = true; this.kind = this.kindsOf(v)[0]; this.api.sfx('tick'); }
    else if (a === 'kind') { this.drop(); this.kind = v; this.api.sfx('tick'); speak(KINDS[v].en === 'hair' ? (v === 'hairstyle' ? 'hair style' : 'hair colour') : KINDS[v].en); }
    else if (a === 'pick') { this.tryOn(v); this.api.sfx('tick'); speak(phrase(v)); }
    else if (a === 'off') { const it = parse(v); this.orig[it.slot] = null; w.worn = { ...this.orig }; this.sel = null; this.api.apply(); this.api.changed(); }
    else if (a === 'buy' && this.sel) {
      const id = this.sel, r = buyPiece(p, id);
      if (!r.ok) { this.api.sfx('wrong'); this.say = { en: `Sorry, ${phrase(id)} costs ${r.cost} gold.`, vi: `Chưa đủ vàng (cần ${r.cost} ●). Đánh quái, chơi mini game, làm nhiệm vụ để kiếm thêm.` }; speak(this.say.en); }
      else { this.orig = { ...w.worn }; this.api.sfx(r.why === 'new' ? 'correct' : 'tick'); this.say = { en: r.why === 'new' ? `Here you are: ${phrase(id)}. You look great!` : `You are wearing ${phrase(id)} now.`, vi: r.why === 'new' ? `Đã mua (−${r.cost} ●) và mặc ngay. Món này nằm trong Tủ quần áo ${document.body.classList.contains('fingers') ? '(nút 👗)' : '(phím U)'}.` : 'Món này con đã có, mặc lại miễn phí.' }; speak(this.say.en); this.api.changed(); }
    }
    this.draw();
  }
  body() { return this.api.body ? this.api.body() : heroOf(this.api.profile()).id; }
  /** the kinds a tab offers for this player (the hero: colours only for clothes, hair colour, all the accessory styles) */
  kindsOf(tabId) { const t = TABS.find((x) => x.id === tabId); return this.body() === 'hero' && HERO_ONLY_KINDS[tabId] ? HERO_ONLY_KINDS[tabId] : t.kinds; }
  draw() {
    const body = this.body(), head = (gold) => `<header><span style="font-size:26px">🧵</span><h2>Mia's Tailor Shop</h2>${gold}<button class="x" data-a="close" title="Đóng (Esc)">✕</button></header>`;
    if (body !== 'hero' && body !== 'ngoc') { this.el.innerHTML = `${head('')}<div class="pg"><div class="say">💬 <b>Mia:</b> What a lovely outfit! I do not have clothes for it yet.<br><small>${heroOf(this.api.profile()).name} mặc sẵn bộ đồ riêng rồi. Quần áo ở đây hiện mới có cho Ruby (đổi nhân vật ở Tủ quần áo 👗).</small></div></div>`; return; }
    const p = this.api.profile(), w = wardrobe(p), tab = TABS.find((t) => t.id === this.tab), K = KINDS[this.kind], vals = K.vals || COLOR_NAMES, owned = new Set(w.owned);
    const kindBtn = (k) => `<button class="k${k === typeOf(this.kind) ? ' on' : ''}" data-a="kind" data-v="${k}"><i>${KINDS[k].icon}</i>${k === 'hairstyle' ? 'hair style' : k === 'haircolor' ? 'hair colour' : KINDS[k].en}<br><small>${KINDS[k].vi}</small></button>`;
    const valBtn = (c) => { const id = itemId(this.kind, c), cls = `${id === this.sel ? ' on' : ''}${owned.has(id) ? ' own' : ''}`;
      return this.kind === 'hairstyle' ? `<button class="txt${cls}" data-a="pick" data-v="${id}">${c}${owned.has(id) ? ' ✔' : ''}</button>` : `<button class="sw${cls}" data-a="pick" data-v="${id}" title="${c} · ${VAL_VI[c] || ''}" style="background:${hex(c)}"></button>`; };
    const worn = this.orig[K.slot], sel = this.sel && parse(this.sel);
    // (25/11) the hero has five looks of each accessory (the first one is the older kind): a "style" row under the kinds
    const styles = body === 'hero' ? stylesOf(typeOf(this.kind)) : [];
    const styleRow = styles.length > 1 ? `<h3 class="style">Style <small>· kiểu (${styles.length})</small></h3><div class="row kinds">${styles.map((k) => `<button class="k${k === this.kind ? ' on' : ''}" data-a="kind" data-v="${k}"><i>${KINDS[k].icon}</i>${KINDS[k].en}<br><small>${KINDS[k].vi}</small></button>`).join('')}</div>` : '';
    let buy = `<b class="note"><span class="short">${KINDS[this.kind].en} · ${KINDS[this.kind].vi} · ${priceOf(itemId(this.kind, vals[0]))} ●: </span>Bấm một màu để thử lên người.</b>`;
    if (sel) { const own = owned.has(this.sel), cost = priceOf(this.sel);
      buy = `<b>${phrase(this.sel)} <small>(${VAL_VI[sel.color] || ''} · ${KINDS[sel.kind].vi})</small></b>${worn === this.sel ? '<span class="have">✔ Đang mặc</span>' : `<button class="main" data-a="buy">${own ? 'Mặc' : `Mua · ${cost} ●`}</button>`}`; }
    const old = this.el.querySelector('.pg'), top = old && !this.fresh ? old.scrollTop : 0; this.fresh = false;
    this.el.innerHTML = `${head(`<span class="gold">${p.stats.gold} ●</span>`)}<div class="pg">
      <div class="say${styleRow && this.say === this.hello ? ' hello' : ''}">💬 <b>Mia:</b> ${this.say.en}<br><small>${this.say.vi}</small></div>
      <div class="row tabs" style="margin-top:6px">${TABS.map((t) => `<button class="${t.id === this.tab ? 'on' : ''}" data-a="tab" data-v="${t.id}">${t.en} <small>· ${t.vi}</small></button>`).join('')}</div>
      <h3 class="part">${tab.en} <small>· ${tab.vi}</small></h3><div class="row kinds${this.kindsOf(tab.id).length < 2 ? ' one' : ''}">${this.kindsOf(tab.id).map(kindBtn).join('')}</div>
      ${styleRow}
      ${worn ? `<div class="note" style="margin-top:6px">Đang mặc: ${phrase(worn)} <button data-a="off" data-v="${worn}">Cởi</button></div>` : ''}</div>
      <div class="cols"><h3>${K.icon} ${this.kind === 'hairstyle' ? 'Hair style' : this.kind === 'haircolor' ? 'Hair colour' : K.en} <small>· ${K.vi} · ${priceOf(itemId(this.kind, vals[0]))} ●${K.vals && K.vals.includes('gold') ? ' (gold ×2, silver ×1,5)' : ''}</small></h3><div class="row">${vals.map(valBtn).join('')}</div></div>
      <div class="buy">${buy}</div>`; this.el.querySelector('.pg').scrollTop = top;
    for (const r of this.el.querySelectorAll('.kinds, .tabs')) { const on = r.querySelector('.on'); if (on && r.scrollWidth > r.clientWidth) r.scrollLeft = on.offsetLeft - r.offsetLeft - 30; }      // the chosen one stays in sight in a row that scrolls
    const tabs = this.el.querySelector('.tabs'), on = tabs.querySelector('.on'); if (on) tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - 40;      // on a phone the shelves are one row: the chosen one stays in sight
  }
}
