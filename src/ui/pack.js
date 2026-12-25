// The bag (key V, 20/11): what is worn, the four quick slots (keys 5-8), a grid with everything else, and always in sight what the chosen thing is and what can be done with it.
// (25/12, turn 158) The only bag of the game: the English list of key I and of the touch button is gone, both open this window. Pure rules live in core/rules.js.
import { ITEMS, bag, wear, consumables, spareGear, quick, setQuick, useItem, playerAtk } from '../core/rules.js';
import { ELEMENTS } from '../core/skills.js';
import { itemIcon } from './icon.js';
import { sellable } from '../core/goods.js';
import { pageKey } from './pagekeys.js';

const CSS = `
#packwin { position:fixed; inset:0; z-index:41; display:flex; align-items:center; justify-content:flex-start; padding-left:12px; background:linear-gradient(90deg, rgba(30,16,6,.5), rgba(30,16,6,0) 60%); pointer-events:none; }
#packwin.hidden { display:none; }
#packwin .bk { pointer-events:auto; box-sizing:border-box; display:flex; flex-direction:column; gap:8px; width:min(580px, calc(100vw - 20px)); height:min(700px, calc(100vh - 24px)); border-radius:18px; border:6px solid #5a3410; padding:10px 14px 12px; color:#3a2008; background:linear-gradient(#fff4dc,#f1d9a8); box-shadow:0 12px 36px rgba(0,0,0,.45); }
#packwin .bk > * { flex:none; } #packwin header { display:flex; align-items:center; gap:10px; } #packwin h2 { margin:0; flex:1; font-size:21px; } #packwin h2 small { font-size:16px; color:#8a5a10; white-space:nowrap; }
#packwin button { font:inherit; font-weight:800; border:2px solid #5a3410; border-radius:9px; background:#ffe2a0; padding:3px 10px; cursor:pointer; color:#3a2008; } #packwin button:disabled { opacity:.45; cursor:default; } #packwin .x { min-width:44px; min-height:38px; }
#packwin .stats { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:6px; } #packwin .stats div { background:#fff; border:2px solid #dcb56c; border-radius:10px; padding:3px 7px; font-size:12.5px; line-height:1.25; color:#6a4a20; } #packwin .stats small { font-size:inherit; } #packwin .stats b { display:block; font-size:15px; color:#3a2008; white-space:nowrap; } #packwin .stats b i { font-style:normal; color:#2c7a34; } #packwin .stats b i.less { color:#c0392b; }
#packwin .main { flex:1; min-height:0; overflow:auto; }
#packwin .worn { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; } #packwin .wslot { display:flex; align-items:center; gap:7px; text-align:left; background:#fff9ea; border:2px solid #c99a50; border-radius:12px; padding:4px 7px; font-size:13px; line-height:1.2; min-height:50px; } #packwin button.wslot { font-weight:600; }
#packwin .wslot .ic { font-size:24px; flex:none; width:40px; height:40px; display:flex; align-items:center; justify-content:center; } #packwin .wslot .ic img { width:40px; height:40px; object-fit:contain; } #packwin .wslot.none .ic { opacity:.35; } #packwin .wslot span:last-child { min-width:0; overflow-wrap:break-word; } #packwin .wslot small { color:#7a5a30; display:block; font-size:12px; }
#packwin .qrow { display:flex; align-items:center; gap:8px; margin:8px 0 2px; font-size:13px; color:#6a4a20; line-height:1.25; } #packwin .qrow .t { flex:1; } #packwin .q { width:48px; height:48px; border-radius:11px; border:3px solid #5a3410; background:#fff9ea; position:relative; font-size:24px; display:flex; align-items:center; justify-content:center; padding:0; } #packwin .q img { width:38px; height:38px; object-fit:contain; } #packwin .q:disabled { opacity:.6; }
#packwin .q .k { position:absolute; left:3px; top:0; font:800 12px system-ui; color:#7a5a30; } #packwin .q .n, #packwin .cell .n { position:absolute; right:2px; bottom:1px; font:900 13px system-ui; color:#fff; background:#5a3410; border-radius:8px; padding:0 5px; }
#packwin h3 { margin:8px 3px 0; font-size:14px; } #packwin h3 + .grid { margin-top:3px; }
#packwin .grid { display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; margin:7px 3px 4px; }
#packwin .cell { position:relative; aspect-ratio:1; border-radius:11px; border:2px solid #b98a4a; background:#fff9ea; font-size:28px; display:flex; align-items:center; justify-content:center; padding:0; } #packwin .cell img { width:88%; height:88%; object-fit:contain; }
#packwin .cell.empty { background:rgba(255,249,234,.45); border-style:dashed; cursor:default; } #packwin :is(.cell, .wslot).sel.sel.sel { border-color:#2c7a34; background:#dff5d4; box-shadow:0 0 0 3px rgba(60,160,70,.55); } #packwin .cell .up { position:absolute; left:3px; top:1px; font:900 14px system-ui; color:#2c8a34; text-shadow:0 0 3px #fff, 0 0 3px #fff; }
#packwin .cell.potion.hp { border-color:#e8443a; } #packwin .cell.potion.mp { border-color:#3f8cff; }
#packwin .info { display:grid; grid-template-columns:104px 1fr; gap:4px 12px; align-items:center; background:#fffdf5; border:3px solid #c98a2a; border-radius:14px; padding:8px 10px; min-height:112px; font-size:14px; line-height:1.3; box-sizing:border-box; } #packwin .info .pic { width:104px; height:104px; border-radius:12px; border:2px solid #e2b04a; background:radial-gradient(#fff, #f6e2b0); display:flex; align-items:center; justify-content:center; font-size:58px; } #packwin .info .pic img { width:96px; height:96px; object-fit:contain; }
#packwin .info .tx b { font-size:18px; } #packwin .info .tx small { font-size:14px; color:#6a4a20; } #packwin .info .ef { font-weight:700; color:#2c6a34; } #packwin .info .row { display:flex; gap:6px; flex-wrap:wrap; margin-top:6px; align-items:center; } #packwin .info .row button { min-height:38px; font-size:15px; } #packwin .info .go { background:#7cc46a; border-color:#3f8a33; color:#10360f; } #packwin .info.idle { display:flex; justify-content:center; text-align:center; min-height:64px; color:#6a4a20; font-size:15px; }
body.fingers #packwin .info .row button { min-width:48px; }
@media (max-width:700px) { #packwin { justify-content:center; padding-left:0; background:rgba(30,16,6,.55); } #packwin .bk { width:calc(100vw - 10px); height:calc(100vh - 10px); height:calc(100dvh - 10px); padding:7px 8px; border-width:4px; gap:6px; } #packwin .grid { grid-template-columns:repeat(5, 1fr); } #packwin .stats div { padding:3px 5px; font-size:12px; } #packwin .stats b { white-space:normal; font-size:14px; } #packwin .wslot { flex-direction:column; gap:1px; text-align:center; font-size:12px; } }
@media (max-height:480px) { #packwin { justify-content:center; padding-left:0; } #packwin .bk { display:grid; grid-template-columns:minmax(0, 1.25fr) minmax(0, 1fr); grid-template-rows:auto auto minmax(0, 1fr); gap:4px 8px; width:min(860px, calc(100vw - 8px)); height:calc(100vh - 8px); height:calc(100dvh - 8px); padding:4px 8px 6px; border-width:3px; } #packwin header { grid-column:1 / -1; } #packwin h2 { font-size:17px; }
  #packwin .stats { grid-column:1 / -1; } #packwin .stats div { padding:1px 5px; font-size:12px; white-space:nowrap; overflow:hidden; } #packwin .stats b { display:inline; font-size:13px; margin-right:4px; } #packwin .stats div:has(i) small { display:none; } #packwin .main { grid-row:3; } #packwin .info, #packwin .info.idle { grid-row:3; display:flex; flex-direction:column; justify-content:flex-start; align-items:center; text-align:center; gap:2px; overflow:auto; padding:5px 8px; } #packwin .info .pic { width:74px; height:74px; flex:none; } #packwin .info .pic img { width:68px; height:68px; } #packwin .info .row { justify-content:center; margin-top:3px; } #packwin .wslot small { display:none; } }`;

const SLOT = { weapon: ['🗡️', 'Vũ khí', 'Weapon'], armor: ['🛡️', 'Giáp', 'Armour'], charm: ['🍀', 'Bùa', 'Charm'] };
const fingers = () => document.body.classList.contains('fingers');
const plainVi = (it) => it.vi.split(' (')[0];

export class PackUI {
  /** api: { profile(), sfx(name), toast(text), changed(), hpMax(), focus(on), look(), swing() } */
  constructor(api) {
    this.api = api; this.sel = null;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'packwin'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) return this.close();
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
      const a = b.dataset.a, id = b.dataset.id, p = this.api.profile(), bg = bag(p);
      if (a === 'close') return this.close();
      if (a === 'sel') {
        this.unpreview(); this.sel = this.sel === id ? null : id; const it = this.sel && !this.sel.startsWith('good:') && ITEMS[this.sel]; this.base = this.totals(); this.api.sfx('tick');
        if (it && it.slot && it.slot !== 'food' && bg[it.slot] !== this.sel) { this.prev = { slot: it.slot, was: bg[it.slot] || '' }; bg[it.slot] = this.sel; wear(p); this.api.look(); }      // (21/11) try the piece on: the hero beside the bag shows it
      }
      if (a === 'use') this.use(id);
      if (a === 'quick') { const i = Number(b.dataset.i); setQuick(p, i, quick(p)[i] === id ? '' : id); this.api.sfx('tick'); this.api.changed(); }
      if (a === 'wear') { const it = ITEMS[id]; this.prev = null; bg[it.slot] = id; wear(p); this.base = null; this.api.sfx('tick'); this.api.look(); this.api.changed(); if (this.api.swing) this.api.swing(); }
      if (a === 'off') { this.unpreview(); bg[b.dataset.slot] = ''; wear(p); this.sel = null; this.api.sfx('tick'); this.api.look(); this.api.changed(); }
      this.draw();
    });
  }
  get open() { return !this.el.classList.contains('hidden'); }
  key(code) {
    if (code === 'KeyV' && !this.open) { this.show(); return true; } if (!this.open) return false;
    if (['Escape', 'KeyV', 'KeyI', 'KeyE'].includes(code)) this.close(); else pageKey(this.el.querySelector('.main'), code);
    return true;
  }
  show() { wear(this.api.profile()); this.el.classList.remove('hidden'); this.sel = null; this.prev = null; this.base = null; if (this.api.focus) this.api.focus(true); this.draw(); this.el.querySelector('.main').scrollTop = 0; this.api.sfx('tick'); }
  close() { if (!this.open) return; this.unpreview(); this.el.classList.add('hidden'); if (this.api.focus) this.api.focus(false); }
  /** Takes off a piece only tried on (not put on for good with Mặc). */
  unpreview() { if (!this.prev) return; const p = this.api.profile(), bg = bag(p); bg[this.prev.slot] = this.prev.was; this.prev = null; wear(p); this.api.look(); }
  /** Drinks or eats one item; returns true when something was used (also used by the keys 5-8). */
  use(id) {
    const p = this.api.profile(), r = useItem(p, id, this.api.hpMax()), it = ITEMS[id];
    if (!r.ok) { this.api.toast(r.why === 'full' ? (it.mana ? 'Mana đã đầy.' : 'Máu đã đầy.') : 'Hết rồi.'); return false; }
    this.api.sfx('correct'); this.api.toast(r.heal ? `+${r.heal} máu` : `+${r.mana} mana`); this.api.changed(); return true;
  }
  totals() { const p = this.api.profile(); return { atk: playerAtk(p), def: (p.gear && p.gear.def) || 0, hp: this.api.hpMax() }; }
  /** Would this piece be stronger than the one worn in its place? (a small green arrow on its square) */
  stronger(id, b) { const w = (x) => (x ? (x.atk || 0) * 3 + (x.def || 0) * 4 + (x.hp || 0) / 4 + ((x.near || 0) + (x.far || 0) + (x.eldmg || 0)) * 10 : 0), it = ITEMS[id]; return w(it) > w(ITEMS[b[it.slot]]); }
  effect(it) {
    const E = it.el && ELEMENTS[it.el], pc = (x) => Math.round(x * 100) + '%';
    return [it.heal && `hồi ${it.heal} máu`, it.mana && `hồi ${it.mana} mana`, it.atk && `tấn công +${it.atk}`, it.def && `phòng thủ +${it.def}`, it.hp && !it.heal && `máu +${it.hp}`, E && `${E.icon} hệ ${E.vi}`, it.near && `phép gần +${pc(it.near)}`, it.far && `phép xa +${pc(it.far)}`, it.eldmg && `phép ${E.vi} +${pc(it.eldmg)}`, it.resist && `chống phép ${pc(it.resist)}`].filter(Boolean).join(' · ');
  }
  draw() {
    const p = this.api.profile(); if (!p) return; const old = this.el.querySelector('.main'), top = old ? old.scrollTop : 0, touch = fingers();
    const real = { ...bag(p) }; if (this.prev) real[this.prev.slot] = this.prev.was;      // what is worn for good, without the piece that is only tried on
    const cons = consumables(p), spare = spareGear({ inv: real }), q = quick(p), goods = sellable(p);
    spare.sort((a, b) => this.stronger(b, real) - this.stronger(a, real));
    const items = [...cons.map((c) => ({ id: c.id, n: c.n })), ...spare.map((id) => ({ id, n: 0 })), ...goods.map((g) => ({ id: 'good:' + g.id, n: g.n, good: g }))];
    if (this.sel && !items.some((x) => x.id === this.sel) && !Object.values(real).includes(this.sel)) this.sel = null;      // the last one is eaten
    const cols = innerWidth <= 700 ? 5 : 6, SLOTS = Math.max(cols * 2, Math.ceil(items.length / cols) * cols), sel = (id) => (this.sel === id ? ' sel' : '');
    const n1 = cons.length, n2 = n1 + spare.length, groups = [['🍞 Ăn uống', items.slice(0, n1)], ['⚔ Đồ mặc', items.slice(n1, n2)], ['💰 Đồ để bán', items.slice(n2)]].filter(([, l]) => l.length);
    const cell = (x) => { if (!x) return '<div class="cell empty"></div>'; if (x.good) return `<button class="cell${sel(x.id)}" data-a="sel" data-id="${x.id}" title="${x.good.en} · ${x.good.vi}">${itemIcon(x.good.id, x.good.icon)}<span class="n">${x.n}</span></button>`; const it = ITEMS[x.id];
      return `<button class="cell ${it.potion ? 'potion ' + (it.mana ? 'mp' : 'hp') : ''}${sel(x.id)}" data-a="sel" data-id="${x.id}" title="${it.en} · ${plainVi(it)}">${itemIcon(x.id)}${x.n ? `<span class="n">${x.n}</span>` : this.stronger(x.id, real) ? '<span class="up" title="Mạnh hơn món đang mặc">▲</span>' : ''}</button>`; };
    const worn = Object.keys(SLOT).map((s) => { const id = real[s], it = ITEMS[id]; return it ? `<button class="wslot${sel(id)}" data-a="sel" data-id="${id}"><span class="ic">${itemIcon(id)}</span><span>${it.en}<small>${SLOT[s][1]} · đang ${s === 'weapon' ? 'cầm' : 'mặc'}</small></span></button>` : `<div class="wslot none"><span class="ic">${SLOT[s][0]}</span><span>Chưa có<small>${SLOT[s][1]}</small></span></div>`; }).join('');
    const now = this.totals(), was = this.prev && this.base, stat = (k, icon, vi, en, what) => { const d = was ? now[k] - was[k] : 0; return `<div title="${vi} (${en}): ${what}"><b>${icon} ${vi} ${now[k]}${d ? ` <i class="${d < 0 ? 'less' : ''}">${d > 0 ? '▲+' : '▼'}${d}</i>` : ''}</b><small>${en}: ${what}</small></div>`; };
    const qs = q.map((id, i) => { const n = id ? (cons.find((c) => c.id === id) || { n: 0 }).n : 0; return `<button class="q" ${id ? `data-a="quick" data-i="${i}" data-id="${id}" title="Bấm để bỏ ${ITEMS[id].en} khỏi ô"` : 'disabled'}><span class="k">${i + 5}</span>${id ? itemIcon(id) + `<span class="n">${n}</span>` : ''}</button>`; }).join('');
    this.el.innerHTML = `<div class="bk"><header><h2>🎒 Túi đồ <small>· ${p.stats.gold} ● vàng</small></h2><button class="x" data-a="close" title="Đóng (Esc)">✕</button></header>
      <div class="stats">${stat('atk', '⚔', 'Tấn công', 'ATK', 'đánh mạnh hơn')}${stat('def', '🛡', 'Phòng thủ', 'DEF', 'đỡ mất máu')}${stat('hp', '❤', 'Máu', 'HP', 'chịu đòn lâu')}</div>
      <div class="main"><div class="worn">${worn}</div><div class="qrow"><span class="t">${touch ? '<b>Ô nhanh</b>: chạm ô ở dưới màn hình khi đang đánh' : '<b>Ô nhanh</b>: phím 5, 6, 7, 8 khi đang đánh'}</span>${qs}</div>
      ${groups.length > 1 ? groups.map(([vi, l]) => `<h3>${vi}</h3><div class="grid">${l.map(cell).join('')}</div>`).join('') : `<div class="grid">${Array.from({ length: SLOTS }, (_, i) => cell(items[i])).join('')}</div>`}</div>${this.info(cons, goods, real, q, items.length)}</div>`;
    this.el.querySelector('.main').scrollTop = top;
  }
  /** The chosen thing: a big picture, what it does, and its buttons. It never scrolls away. */
  info(cons, goods, real, q, n) {
    if (!this.sel) return `<div class="info idle"><span>${n || Object.keys(SLOT).some((s) => real[s]) ? '👆 Bấm một món để xem nó là gì và dùng nó.' : 'Túi còn trống. Mua kiếm, giáp, bánh ở <b>Village Shop</b> trong làng nhé.'}</span></div>`;
    const pic = (html) => `<div class="info"><span class="pic">${html}</span><div class="tx">`, g = this.sel.startsWith('good:') && goods.find((x) => 'good:' + x.id === this.sel);
    if (g) return `${pic(itemIcon(g.id, g.icon))}<b>${g.en}</b> <small>${g.vi}</small><div class="ef">Con có ${g.n} · bán được ${g.price} ● mỗi cái</div><div>Mang ra <b>Village Shop</b> trong làng (hoặc chợ cá ở cảng) để bán: tất cả ${g.price * g.n} ●.</div></div></div>`;
    const id = this.sel, it = ITEMS[id], c = cons.find((x) => x.id === id), on = Object.keys(SLOT).find((s) => real[s] === id), head = `${pic(itemIcon(id))}<b>${it.en}</b> <small>${plainVi(it)}</small><div class="ef">${this.effect(it)}${c ? ` · con có ${c.n}` : ''}</div>${it.heal && c ? `<div>Máu của con: <b style="font-size:14px">${Math.min(this.api.hpMax(), Math.round(this.api.profile().stats.hp ?? this.api.hpMax()))}/${this.api.hpMax()}</b></div>` : ''}`;
    if (c) return `${head}<div class="row"><button class="go" data-a="use" data-id="${id}">${it.potion ? 'Uống' : 'Ăn'} 1</button><span>Đặt vào ô nhanh:</span>${[0, 1, 2, 3].map((i) => `<button data-a="quick" data-i="${i}" data-id="${id}" title="${q[i] === id ? 'Bấm để bỏ ra' : 'Ô nhanh ' + (i + 5)}">${q[i] === id ? '✔ ' : ''}${i + 5}</button>`).join('')}</div></div></div>`;
    if (on) return `${head}<div>Con đang ${on === 'weapon' ? 'cầm' : 'mặc'} món này.</div><div class="row"><button data-a="off" data-slot="${on}">${on === 'weapon' ? 'Cất đi' : 'Cởi ra'}</button></div></div></div>`;
    const inst = real[it.slot] && ITEMS[real[it.slot]], diff = this.base ? this.totals() : null, d = (k) => (diff ? diff[k] - this.base[k] : 0), parts = [['atk', 'tấn công'], ['def', 'phòng thủ'], ['hp', 'máu']].filter(([k]) => d(k)).map(([k, vi]) => `<span style="color:${d(k) > 0 ? '#2c7a34' : '#c0392b'}">${vi} ${d(k) > 0 ? '+' : ''}${d(k)}</span>`);
    return `${head}<div>${inst ? `So với <b style="font-size:14px">${inst.en}</b> đang ${it.slot === 'weapon' ? 'cầm' : 'mặc'}: ` : 'Mặc vào: '}${parts.join(', ') || 'mạnh bằng nhau'}.</div><div class="row"><button class="go" data-a="wear" data-id="${id}">${it.slot === 'weapon' ? 'Cầm món này' : 'Mặc món này'}</button>${innerWidth > 1000 ? '<span>Nhân vật đang mặc thử.</span>' : ''}</div></div></div>`;
  }
}
