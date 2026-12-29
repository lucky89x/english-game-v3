// Skill UI (20/11, one element since 21/11): the hotbar (spell slots, keys 1-4, mana bar) and the skill book (key T): the
// element choice, the chosen element's passives and skills, a page to change element, the element ring (who beats whom).
import { spellIcon } from './spellicons.js';
import * as SK from '../core/skills.js';
import { quick, consumables, ITEMS, MONSTERS } from '../core/rules.js';
import { itemIcon } from './icon.js';
import { pageKey } from './pagekeys.js';

const CSS = `
#hotbar { position:fixed; left:50%; bottom:10px; transform:translateX(-50%); z-index:24; display:flex; flex-direction:column; align-items:center; gap:4px; pointer-events:none; }
#hotbar.hidden { display:none; } #hotbar .mp { position:relative; width:330px; max-width:calc(100vw - 20px); height:18px; border-radius:9px; background:rgba(20,30,60,.7); overflow:hidden; border:2px solid rgba(255,255,255,.85); }
#hotbar .mp u { display:block; height:100%; background:linear-gradient(90deg,#2f6fe8,#7fd0ff); } #hotbar .mp b { position:absolute; inset:0; text-align:center; font:800 12px/16px system-ui,sans-serif; color:#fff; text-shadow:0 1px 2px #000; }
#hotbar .sep { width:2px; background:rgba(255,255,255,.4); margin:4px 2px; } #hotbar .sl.pt .n { position:absolute; right:3px; bottom:2px; font:900 12px system-ui; background:#5a3410; border-radius:8px; padding:0 5px; } #hotbar .sl.pt .ic { font-size:24px; } #hotbar .sl.pt .ic img { width:38px; height:38px; object-fit:contain; display:block; margin:5px auto 0; }
#hotbar .slots { display:flex; gap:6px; align-items:flex-end; pointer-events:auto; }
#slotpick { position:fixed; z-index:31; background:#fff7e6; border:3px solid #7a4ac8; border-radius:12px; padding:6px; display:flex; flex-direction:column; gap:4px; box-shadow:0 6px 18px rgba(0,0,0,.35); max-width:calc(100vw - 16px); } #slotpick.hidden { display:none; }
#slotpick b { font:800 12px system-ui; color:#5a3a8a; padding:0 4px; } #slotpick button { text-align:left; font:700 13px system-ui, sans-serif; border:2px solid #cbbcef; border-radius:8px; background:#fff; padding:5px 8px; cursor:pointer; color:#3a2410; } #slotpick button:hover { background:#efe6ff; }
#hotbar .sl { position:relative; box-sizing:border-box; min-width:58px; height:62px; border-radius:12px; border:3px solid #fff3d6; background:rgba(40,30,20,.72); color:#fff; font:800 11px system-ui, sans-serif; cursor:pointer; padding:0; overflow:hidden; }
#hotbar .sl .ic { display:block; font-size:22px; line-height:26px; } #hotbar .sl .ic .spi { display:block; margin:-2px auto 0; } .spi { vertical-align:middle; flex:none; } #hotbar .sl .k { position:absolute; left:3px; top:1px; font-size:11px; opacity:.85; }
#hotbar .sl .nm { display:flex; flex-direction:column; justify-content:center; height:24px; margin-top:1px; padding:0 4px; font-size:11px; line-height:11.5px; font-weight:700; white-space:nowrap; } #hotbar .sl.pt { min-width:54px; } #hotbar .sl.empty .nm { height:14px; } #hotbar .sl .cd { position:absolute; left:0; right:0; bottom:0; background:rgba(0,0,0,.6); }
#hotbar .sl.empty { opacity:.55; border-style:dashed; } #hotbar .sl.low { filter:grayscale(.8); }
#hotbar .book { width:56px; height:62px; box-sizing:border-box; border-radius:12px; border:3px solid #ffd23c; background:#5a3a8a; color:#fff; font:800 11px system-ui; cursor:pointer; position:relative; }
#hotbar .book .dot { position:absolute; right:-4px; top:-6px; min-width:18px; border-radius:9px; background:#e8443a; font-size:12px; }
#skillbook { position:fixed; inset:0; z-index:42; display:flex; align-items:center; justify-content:center; background:rgba(20,16,40,.55); }
#skillbook.hidden { display:none; }
#skillbook .bk { position:relative; box-sizing:border-box; display:flex; flex-direction:column; width:min(900px, calc(100vw - 20px)); max-height:calc(100vh - 24px); background:linear-gradient(#fbf7ff,#e8e0fa); border:6px solid #5a3a8a; border-radius:18px; padding:10px 14px 12px; color:#24183a; box-shadow:0 12px 36px rgba(0,0,0,.45); } #skillbook .pg { overflow:auto; min-height:0; padding:0 2px; }
#skillbook header { display:flex; gap:8px; align-items:center; flex:none; } #skillbook h2 { margin:0; flex:1; min-width:0; font-size:21px; } #skillbook .pts { background:#fff; border:2px solid #cbbcef; border-radius:12px; padding:3px 10px; font-weight:800; font-size:15px; white-space:nowrap; } #skillbook .pts.some { background:#ffe98a; border-color:#d99a2a; }
#skillbook button { font:inherit; font-weight:800; border:2px solid #5a3a8a; border-radius:9px; background:#e2d6ff; padding:3px 11px; min-height:36px; cursor:pointer; color:#24183a; } #skillbook header button { min-width:44px; }
#skillbook button:disabled { background:#ebe8f1; border-color:#b9b2c6; color:#7d768c; cursor:default; } #skillbook button.on { background:#5a3a8a; color:#fff; } #skillbook button.go { background:#7cc46a; border-color:#3f8a33; color:#10360f; }
#skillbook .tabs { display:flex; gap:6px; flex-wrap:wrap; margin:7px 0 4px; flex:none; } #skillbook .cols { display:grid; grid-template-columns:1fr 1fr; gap:8px 12px; align-items:start; } @media (max-width:700px) { #skillbook .cols { grid-template-columns:1fr; } #skillbook h2 small { display:none; } #skillbook .bk { width:calc(100vw - 10px); max-height:calc(100vh - 10px); padding:7px 9px; border-width:4px; } }
#skillbook .node { display:grid; grid-template-columns:46px 1fr; gap:2px 10px; background:#fff; border:2px solid #cbbcef; border-radius:12px; padding:7px 9px; margin:6px 0; } #skillbook .node > .ic { width:46px; font-size:32px; line-height:44px; text-align:center; } #skillbook .node b { font-size:16px; } #skillbook .node .ty { font-size:12.5px; font-weight:700; color:#5a4a7a; white-space:nowrap; } #skillbook .node .vi { font-size:13.5px; color:#4a3c68; line-height:1.3; } #skillbook .node .row { grid-column:1 / -1; display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-top:4px; }
#skillbook .put { display:flex; gap:6px; align-items:center; } #skillbook .pips { display:inline-flex; gap:2px; } #skillbook .pips i { width:9px; height:12px; border-radius:2px; background:#ddd2f2; display:inline-block; } #skillbook .pips i.on { background:var(--c); }
#skillbook .elc { background:#fff; border:3px solid var(--c); border-radius:14px; padding:9px 12px; display:flex; flex-direction:column; gap:5px; } #skillbook .elc .nm { display:flex; align-items:center; gap:9px; font-size:20px; font-weight:900; } #skillbook .elc .nm i { font-style:normal; font-size:34px; line-height:1; } #skillbook .elc .is { font-size:15px; font-weight:700; } #skillbook .elc .sp { display:grid; grid-template-columns:1fr 1fr; gap:3px 8px; font-size:13px; line-height:1.2; } #skillbook .elc .sp span { display:flex; gap:6px; align-items:center; } #skillbook .elc button { margin-top:3px; min-height:42px; font-size:16px; }
#skillbook .note { font-size:14px; color:#4a3c68; margin:4px 0; line-height:1.35; } #skillbook .lack { font-size:13.5px; font-weight:700; color:#a8361e; } #skillbook h3 { margin:8px 0 2px; font-size:16px; } #skillbook .help { background:#fffbe6; border:2px solid #e2b04a; border-radius:12px; padding:7px 11px; font-size:14px; line-height:1.45; margin:4px 0; } #skillbook .foot { display:flex; align-items:center; gap:8px; flex-wrap:wrap; border-top:2px dashed #cbbcef; margin-top:8px; padding-top:8px; font-size:14px; }
#skillbook .ring { display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; } #skillbook .ring div { background:#fff; border-radius:12px; padding:7px 9px; border:2px solid #cbbcef; font-size:14px; } #skillbook .ring small { font-size:13px; } #skillbook .mon { display:grid; grid-template-columns:auto 1fr; gap:6px 10px; align-items:start; font-size:14px; } #skillbook .mon p { margin:0; display:flex; flex-wrap:wrap; gap:4px; } #skillbook .mon p span { background:#fff; border:1px solid #cbbcef; border-radius:12px; padding:1px 8px; font-size:13px; }
#skillbook .sure { position:absolute; inset:0; z-index:3; display:flex; align-items:center; justify-content:center; background:rgba(36,24,58,.55); border-radius:12px; } #skillbook .sure > div { width:min(420px, calc(100% - 30px)); background:#fffdf5; border:4px solid #d99a2a; border-radius:16px; padding:14px 16px; text-align:center; font-size:16px; line-height:1.4; } #skillbook .sure .row { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:12px; } #skillbook .sure button { min-height:44px; font-size:16px; }
@media (max-height:480px) { #skillbook .bk { max-height:calc(100vh - 8px); max-height:calc(100dvh - 8px); padding:4px 10px 6px; border-width:3px; } #skillbook h2 { font-size:17px; } #skillbook .tabs { margin:3px 0; } }`;

/** "Eye of the Storm" -> two lines of about the same length, so that no name on the bar is cut. */
export function twoLines(name) { const w = name.split(' '); if (w.length < 2) return `<span>${name}</span>`; let best = 1; const far = (k) => Math.abs(w.slice(0, k).join(' ').length - w.slice(k).join(' ').length); for (let k = 2; k < w.length; k++) if (far(k) < far(best)) best = k; return `<span>${w.slice(0, best).join(' ')}</span><span>${w.slice(best).join(' ')}</span>`; }
/** What each element is like, in one line for a child who chooses for the first time. */
const IS = { fire: 'Đánh đau nhất, đốt cháy quái.', ice: 'Làm quái chậm lại, máu con nhiều hơn.', wind: 'Chạy nhanh, hay né được đòn, thổi quái văng ra.', thunder: 'Làm quái choáng, đánh phép liên tục.' };

export class SkillUI {
  /** api: { profile(), spells, sfx(name), changed(), toast(text), atk(), usePotion(i) } */
  constructor(api) {
    this.api = api; this.tab = 'mine';
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.bar = document.createElement('div'); this.bar.id = 'hotbar'; this.bar.className = 'hidden'; document.body.appendChild(this.bar);
    this.el = document.createElement('div'); this.el.id = 'skillbook'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    // (24/11) "after learning a skill there was no way to put it in an empty slot": clicking an empty slot (or right-clicking any slot) opens a list of the learnt spells
    this.pick = document.createElement('div'); this.pick.id = 'slotpick'; this.pick.className = 'hidden'; document.body.appendChild(this.pick);
    this.pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const p = this.api.profile(); SK.assign(p, Number(this.pick.dataset.slot), b.dataset.id || null); this.api.sfx('tick'); this.api.changed(); this.pick.classList.add('hidden'); this.sig = ''; });
    document.addEventListener('pointerdown', (e) => { if (!this.pick.classList.contains('hidden') && !this.pick.contains(e.target) && !(e.target.closest && e.target.closest('#hotbar .sl'))) this.pick.classList.add('hidden'); });
    this.bar.addEventListener('contextmenu', (e) => { const b = e.target.closest('button[data-slot]'); if (b) { e.preventDefault(); this.openPick(Number(b.dataset.slot), b); } });
    this.bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q !== undefined) this.api.usePotion(Number(b.dataset.q)); else if (b.dataset.slot) { const i = Number(b.dataset.slot); if (b.classList.contains('empty')) this.openPick(i, b); else this.api.spells.castSlot(i); } else if (b.dataset.a === 'book') this.show(); });
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if ((!b && e.target === this.el) || (b && b.dataset.a === 'close')) return this.close(); if (!b || b.disabled) return;
      const p = this.api.profile(), a = b.dataset.a, v = b.dataset.v;
      if (a === 'tab') this.tab = v;
      if (a === 'help') this.help = !this.help;
      if (a === 'no') this.sure = null;
      if (a === 'el' && SK.elOf(p) && SK.elOf(p) !== v) this.sure = { a: 'el!', v, text: `Đổi sang hệ <b>${SK.ELEMENTS[v].icon} ${SK.ELEMENTS[v].vi}</b>? Tốn <b>${SK.changeCost(p)} vàng</b>. Con học lại từ đầu, mọi điểm kỹ năng được trả lại.`, yes: 'Đổi hệ' };
      else if (a === 'el' || a === 'el!') { this.sure = null; const r = SK.chooseEl(p, v); if (!r.ok) this.api.toast(`Cần ${r.cost} vàng để đổi hệ.`); else { const melee = SK.spellsOf(v)[0]; if (melee && SK.learn(p, melee.id)) SK.assign(p, 0, melee.id); this.tab = 'mine'; this.api.sfx('fanfare'); this.api.toast(`${SK.ELEMENTS[v].icon} Con đã chọn hệ ${SK.ELEMENTS[v].vi}! Chiêu đầu tiên: ${melee.en}`); this.api.changed(); } }
      if (a === 'learn' && SK.learn(p, v)) { this.api.sfx('correct'); const news = SK.lookNews(v, SK.rank(p, v)); if (news) this.api.toast(news); this.api.changed(); }
      if (a === 'slot') { SK.assign(p, Number(b.dataset.i), v); this.api.sfx('tick'); this.api.changed(); }
      if (a === 'reset') this.sure = { a: 'reset!', v: '', text: `Lấy lại toàn bộ điểm kỹ năng để học lại? ${SK.resetCost(p) ? `Tốn <b>${SK.resetCost(p)} vàng</b>.` : 'Miễn phí vì con còn cấp 3 trở xuống.'}`, yes: 'Lấy lại điểm' };
      if (a === 'reset!') { this.sure = null; const r = SK.reset(p); if (!r.ok) this.api.toast(`Cần ${r.cost} vàng để lấy lại điểm.`); else { this.api.sfx('fanfare'); this.api.changed(); } }
      if (a === 'tab') this.page = 0;
      this.draw();
    });
  }
  /** The list of learnt spells above slot i: pick one to put there (it moves from another slot), or empty the slot. */
  openPick(i, btn) {
    const p = this.api.profile(), m = SK.magic(p), learnt = Object.keys(m.ranks).filter((id) => SK.NODES[id] && SK.NODES[id].kind === 'outer' && SK.rank(p, id) > 0);
    if (!learnt.length) { this.api.toast(SK.elOf(p) ? 'Con chưa học chiêu nào: mở ✨ Kỹ năng, bấm ＋ Học.' : 'Con chưa chọn hệ phép: mở ✨ Kỹ năng để chọn Lửa, Băng, Gió hoặc Sét.'); return; }
    const r = btn.getBoundingClientRect(); this.pick.dataset.slot = String(i);
    this.pick.innerHTML = `<b>Ô ${i + 1}: chọn chiêu</b>${learnt.map((id) => { const n = SK.NODES[id]; return `<button data-id="${id}">${spellIcon(id, n.el, 22)} ${n.vi} <small>(${SK.spellCost(id)} mana${m.bar.includes(id) ? ' · đang ở ô ' + (m.bar.indexOf(id) + 1) : ''})</small></button>`; }).join('')}<button data-id="">✖ Bỏ trống ô này</button>`;
    this.pick.classList.remove('hidden'); this.pick.style.left = `${Math.max(8, Math.min(innerWidth - 250, r.left))}px`; this.pick.style.bottom = `${innerHeight - r.top + 6}px`;
  }
  get open() { return !this.el.classList.contains('hidden'); }
  key(code) {
    if (code === 'KeyT' && !this.open) { this.show(); return true; } if (!this.open) return false;
    if (this.sure && ['Escape', 'KeyT', 'KeyE'].includes(code)) { this.sure = null; this.draw(); return true; }      // the question first, then the book
    if (['Escape', 'KeyT', 'KeyE'].includes(code)) this.close(); else pageKey(this.el.querySelector('.pg'), code);
    return true;
  }
  show() { this.sure = null; this.help = false; this.page = 0; this.el.classList.remove('hidden'); this.draw(); this.api.sfx('tick'); }
  close() { this.sure = null; this.el.classList.add('hidden'); }
  /** The hotbar under the screen (called every frame; redraws only when something changed). */
  sync(show) {
    const p = this.api.profile(); if (!p || !show) { this.bar.classList.add('hidden'); return; }
    this.bar.classList.remove('hidden');
    // (30/11, review step 2.1) looked at ten times a second: every frame it read the bag, the powers and built a JSON key
    const now = performance.now(); if (this.sig && this.sigP === p && now - (this.sigAt || 0) < 100) return; this.sigAt = now; this.sigP = p;
    const m = SK.magic(p), mp = SK.mpOf(p), max = SK.powers(p).mpMax, free = SK.free(p), sp = this.api.spells;
    const q = quick(p), cons = consumables(p), qn = q.map((id) => (id ? (cons.find((c) => c.id === id) || { n: 0 }).n : -1));
    const key = JSON.stringify([m.bar, m.el, Object.keys(m.ranks).length, cons.length, Math.floor(mp), max, free, m.bar.map((id) => (id ? Math.ceil(sp.wait(id) * 4) : 0)), q, qn]); if (key === this.sig) return; this.sig = key;
    // (13/12, turn 115, "8 ô trống ngay từ đầu") a slot is shown when something stands in it or when there is something to put in it: a spell
    // learnt and not on the bar, a potion in the bag and not on a quick slot. A new child sees only the skill book button, not eight empty boxes.
    const learnt = m.el ? SK.spellsOf(m.el).filter((n) => (m.ranks[n.id] || 0) > 0).length : 0, placed = m.bar.filter(Boolean).length, spare = learnt > placed, firstEmpty = m.bar.findIndex((id) => !id);
    const lastUsed = m.bar.reduce((k, id, i) => (id ? i : k), -1), showSlot = (id, i) => !!id || i < lastUsed || (spare && i === firstEmpty);
    const spareP = cons.some((c) => !q.includes(c.id)), firstEmptyP = q.findIndex((id) => !id), lastP = q.reduce((k, id, i) => (id ? i : k), -1), showPot = (id, i) => !!id || i < lastP || (spareP && i === firstEmptyP);
    const slot = (id, i) => { if (!showSlot(id, i)) return ''; if (!id) return `<button class="sl empty" data-slot="${i}" title="Ô trống: bấm để đặt một chiêu"><span class="k">${i + 1}</span><span class="ic">＋</span><span class="nm">trống</span></button>`;
      const n = SK.NODES[id], w = sp.wait(id), cd = w > 0 ? Math.min(100, w / SK.spellCool(p, id) * 100) : 0;
      return `<button class="sl ${mp < SK.spellCost(id) ? 'low' : ''}" data-slot="${i}" title="${n.en} · ${n.vi} (${SK.spellCost(id)} mana)" style="border-color:${SK.ELEMENTS[n.el].color}"><span class="k">${i + 1}</span><span class="ic">${spellIcon(id, n.el, 30)}</span><span class="nm">${twoLines(n.en)}</span>${cd ? `<span class="cd" style="height:${cd}%"></span>` : ''}</button>`; };
    const pot = (id, i) => !showPot(id, i) ? '' : `<button class="sl pt ${id && qn[i] <= 0 ? 'low' : ''} ${id ? '' : 'empty'}" data-q="${i}" title="${id ? ITEMS[id].en + ' (phím ' + (i + 5) + ')' : 'Ô nhanh ' + (i + 5) + ': mở túi (V) để đặt bình máu/mana'}"><span class="k">${i + 5}</span><span class="ic">${id ? itemIcon(id) : '＋'}</span>${id ? `<span class="n">${Math.max(0, qn[i])}</span>` : '<span class="nm">trống</span>'}</button>`;
    const slots = m.bar.map(slot).join(''), pots = q.map(pot).join('');
    this.bar.innerHTML = `${learnt ? `<div class="mp" title="Mana ${Math.floor(mp)}/${max}"><u style="width:${Math.round(mp / max * 100)}%"></u><b>MANA ${Math.floor(mp)}/${max}</b></div>` : ''}<div class="slots">${slots}${slots && pots ? '<span class="sep"></span>' : ''}${pots}<button class="book" data-a="book" title="Kỹ năng (phím T)">✨<br>T${free > 0 ? `<span class="dot">${free}</span>` : ''}</button></div>`;
  }
  draw() {
    const p = this.api.profile(); if (!p) return;
    const free = SK.free(p), mine = SK.elOf(p), E = SK.ELEMENTS, gold = p.stats.gold || 0, touch = document.body.classList.contains('fingers'), old = this.el.querySelector('.pg'), top = old && this.page !== 0 ? old.scrollTop : 0; this.page = 1;
    const TYPE = { melee: '⚔️ đánh gần', single: '🎯 đánh một con', aoe: '💥 đánh cả đám', ultimate: '🌟 tuyệt kỹ' }, lack = (cost) => (cost > gold ? `<span class="lack">Còn thiếu ${cost - gold} vàng (con có ${gold}).</span>` : '');
    const pick = (el) => { const c = SK.changeCost(p), cur = el === mine; return `<div class="elc" style="--c:${E[el].color}"><div class="nm"><i>${E[el].icon}</i>${E[el].en} · hệ ${E[el].vi}</div><div class="is">${IS[el]}</div>
      <div class="sp">${SK.spellsOf(el).map((n) => `<span>${spellIcon(n.id, el, 30)}<span>${n.en}<br>${n.vi}</span></span>`).join('')}</div><div class="note">Mạnh khi gặp quái hệ ${E[SK.BEATS[el]].icon} ${E[SK.BEATS[el]].vi} (${SK.BEAT_WHY[el]})</div>
      ${cur ? '<b>✔ Hệ của con</b>' : `<button class="${mine ? '' : 'go'}" data-a="el" data-v="${el}" ${mine && c > gold ? 'disabled' : ''}>${mine ? `Đổi sang hệ ${E[el].vi} (${c ? c + ' vàng' : 'miễn phí'})` : `Chọn hệ ${E[el].vi}`}</button>${mine ? lack(c) : ''}`}</div>`; };
    const help = `<div class="help"><b>Đánh bằng phép thế nào?</b><br>• Mỗi lần lên cấp con được <b>1 điểm</b>. Bấm <b>＋ Học</b> để học chiêu mới hoặc làm chiêu mạnh hơn.<br>${touch ? '• Chạm vào ô phép ở dưới màn hình để dùng phép, chạm nút ⚔ để đánh thường.<br>• Ô có dấu ＋ là ô trống: chạm vào để đặt một chiêu đã học.' : '• Bấm phím <b>1, 2, 3, 4</b> để dùng phép. Rê chuột vào một con quái rồi bấm phím thì phép bay vào đúng con đó.<br>• <b>Chuột trái</b> hoặc phím <b>J</b>: đánh thường. <b>Tab</b>: đổi sang con quái khác ở gần.'}<br>• Phép tốn <b>mana</b> (thanh xanh dưới màn hình). Mana tự đầy lại, nhanh hơn khi không đánh.</div>`;
    let body = '', tabs = '';
    if (!mine) body = `<div class="note">Con chọn <b>một</b> hệ phép cho nhân vật nhé. Lần đầu miễn phí. Sau này muốn đổi thì tốn vàng.</div><div class="cols">${SK.EL_IDS.map(pick).join('')}</div>`;
    else {
      if (!['mine', 'change', 'ring'].includes(this.tab)) this.tab = 'mine';
      tabs = [{ id: 'mine', t: `${E[mine].icon} Hệ ${E[mine].vi} của con` }, { id: 'change', t: '🔄 Đổi hệ' }, { id: 'ring', t: '☯ Hệ nào thắng hệ nào' }].map((t) => `<button class="${t.id === this.tab ? 'on' : ''}" data-a="tab" data-v="${t.id}">${t.t}</button>`).join('');
      if (this.tab === 'ring') body = this.ringHtml();
      else if (this.tab === 'change') body = `<div class="note">Đổi hệ tốn vàng và càng lên cấp càng đắt. Mọi điểm kỹ năng được trả lại để con học hệ mới.</div><div class="cols">${SK.EL_IDS.map(pick).join('')}</div>`;
      else {
        const el = mine, bar = SK.magic(p).bar, cost = SK.resetCost(p);
        const node = (n) => { const r = SK.rank(p, n.id), why = SK.blocked(p, n.id), spell = n.kind === 'outer';
          const slots = spell && r ? `<span class="put"><span class="ty">${touch ? 'Đặt vào ô:' : 'Phím:'}</span>${[0, 1, 2, 3].map((i) => `<button class="${bar[i] === n.id ? 'on' : ''}" data-a="slot" data-i="${i}" data-v="${n.id}" title="Đặt vào ô ${i + 1}">${i + 1}</button>`).join('')}</span>` : '';
          return `<div class="node" style="--c:${E[el].color}"><span class="ic">${spell ? spellIcon(n.id, el, 44) : '🛡'}</span><div><b>${n.en}</b> · ${n.vi}${spell ? ` <span class="ty">${TYPE[n.type]}</span>` : ''}<div class="vi">${n.what.replace(/^[^:,]{4,12}: /, '')}</div>${SK.LOOKS[n.id] ? `<div class="vi look">${SK.lookLine(n.id, r)}</div>` : ''}${spell ? `<div class="vi">Tốn ${n.cost} mana · chờ ${String(SK.spellCool(p, n.id)).replace('.', ',')} giây${r ? ` · đánh ${SK.spellDamage(p, n.id, this.api.atk())} máu` : ''}</div>` : ''}</div>
            <div class="row"><button class="${why ? '' : 'go'}" data-a="learn" data-v="${n.id}" ${why ? 'disabled' : ''}>${r ? '＋ Nâng bậc' : '＋ Học'}</button><span class="pips">${Array.from({ length: SK.MAX_RANK }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span> <span class="ty">bậc ${r}/${SK.MAX_RANK}</span>${why && why !== 'đã tối đa' && why !== 'hết điểm' ? `<span class="lack">🔒 ${why.replace(/^cần (\d+) điểm hệ (.+)$/, 'dùng đủ $1 điểm ở hệ $2 trước đã')}</span>` : ''} ${slots}</div></div>`; };
        body = `<div class="cols"><div><h3>✨ Chiêu thức · Skills <small>(${touch ? 'chạm ô ở dưới màn hình' : 'phím 1 2 3 4'})</small></h3>${SK.TREE[el].filter((n) => n.kind === 'outer').map(node).join('')}</div>
          <div><h3>🛡 Sức mạnh thêm · Passives <small>(luôn có tác dụng)</small></h3>${SK.TREE[el].filter((n) => n.kind === 'inner').map(node).join('')}</div></div>
          <div class="foot"><span>Muốn học lại từ đầu?</span><button data-a="reset" ${SK.spent(p) && cost <= gold ? '' : 'disabled'}>↺ Lấy lại điểm (${cost ? cost + ' vàng' : 'miễn phí'})</button>${SK.spent(p) ? lack(cost) : ''}</div>`;
      }
    }
    const sure = this.sure ? `<div class="sure"><div>${this.sure.text}<div class="row"><button data-a="no">Thôi, giữ nguyên</button><button class="go" data-a="${this.sure.a}" data-v="${this.sure.v}">${this.sure.yes}</button></div></div></div>` : '';
    this.el.innerHTML = `<div class="bk"><header><span style="font-size:26px">✨</span><h2>Kỹ năng <small>· Skills</small></h2><span class="pts ${free ? 'some' : ''}">Điểm còn: ${free}</span><button data-a="help" class="${this.help ? 'on' : ''}" title="Cách dùng phép">?</button><button data-a="close" title="Đóng (Esc)">✕</button></header>
      ${tabs ? `<div class="tabs">${tabs}</div>` : ''}<div class="pg">${this.help ? help : ''}${body}</div>${sure}</div>`;
    this.el.querySelector('.pg').scrollTop = this.help && !this.helpWas ? 0 : top; this.helpWas = this.help;
  }
  ringHtml() {
    const E = SK.ELEMENTS, ids = SK.EL_IDS;
    return `<h3>Hệ nào thắng hệ nào</h3><div class="note">Đánh hệ mình thắng: <b>đau gấp rưỡi</b> (số vàng có ▲). Đánh hệ thắng mình: yếu đi (số xám có ▼). Chấm màu cạnh thanh máu của quái là hệ của nó.</div>
      <div class="ring">${ids.map((el) => `<div>${E[el].icon} <b>${E[el].vi}</b> thắng ${E[SK.BEATS[el]].icon} <b>${E[SK.BEATS[el]].vi}</b><br><small>${SK.BEAT_WHY[el]}</small></div>`).join('')}</div>
      <h3>Hai phép liền nhau · Combos</h3><div class="note">Phép (hoặc đòn đánh bằng vũ khí có hệ) trúng quái thì để lại dấu 4 giây. Đòn của hệ khác trúng tiếp, đúng cặp dưới đây, thì nổ thêm.</div>
      <div class="ring">${Object.entries(SK.COMBOS).map(([k, c]) => { const [a, b] = k.split('>'); return `<div>${E[a].icon} rồi ${E[b].icon} → <b>${c.en}</b> · ${c.vi}<br><small>+${Math.round(c.bonus * 100)}% sát thương${c.stun ? `, choáng ${String(c.stun).replace(".", ",")} giây` : ''}${c.chain ? `, lan sang ${c.chain} quái` : ''}${c.spread ? `, lửa lan sang ${c.spread} quái` : ''}</small></div>`; }).join('')}</div>
      <h3>Quái thuộc hệ nào</h3><div class="mon">${ids.map((el) => `<b>${E[el].icon} ${E[el].vi}</b><p>${[...new Set(Object.values(MONSTERS).filter((m) => m.el === el).map((m) => m.name))].map((n) => `<span>${n}</span>`).join('')}</p>`).join('')}</div>`;
  }
}
