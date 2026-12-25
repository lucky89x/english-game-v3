// The wardrobe (key U, 19/11): the pieces the child won or bought; click one to put it on or take it off.
// (25/12, turn 158) Three parts of the body as tabs and the colours as a filter (a child with forty pieces scrolled a long list of twins); every card is tinted with its own colour; on a
// wide screen the hero stands beside the window and changes at once. For Luna, Mika and Leo, whose outfits are painted on, the window says that the pieces wait for later.
import { Panel } from './panel.js';
import { KINDS, SLOTS, PARTS, wardrobe, parse, itemName, wear, showsOn, JEWEL_HEX } from '../core/wardrobe.js';
import { heroOf } from '../core/icons.js';
import { COLORS } from './style.js';
import { speak } from './speech.js';

const CSS = `
#wardwin.side { justify-content:flex-start; align-items:flex-start; padding:12px 0 0 12px; background:linear-gradient(90deg, rgba(20,30,50,.5), rgba(20,30,50,0) 62%); pointer-events:none; } #wardwin.side .book { pointer-events:auto; width:min(600px, 52vw); max-height:calc(100vh - 24px); box-sizing:border-box; }
#wardwin .tabs { display:flex; gap:6px; margin:8px 0 6px; } #wardwin .tabs button { flex:1; font-size:15px; min-height:40px; } #wardwin .cols { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin:4px 0; font-size:13px; } #wardwin .cols button { min-height:36px; } #wardwin .dot { width:36px; height:36px; border-radius:50%; padding:0; border:2px solid #7d95a3; background:var(--c); } #wardwin .dot.on { box-shadow:0 0 0 3px #fff, 0 0 0 6px #c8782a; margin:0 4px; }
body.fingers #wardwin .dot { min-width:44px; min-height:44px; } #wardwin .grid { grid-template-columns:repeat(auto-fill, minmax(128px, 1fr)); gap:8px; } #wardwin .it { padding:6px 6px 7px; border:2px solid #7fa8bd; background:linear-gradient(#ffffff 0 30%, color-mix(in srgb, var(--c) 45%, #ffffff)); line-height:1.25; min-height:104px; } #wardwin .it .ic { display:inline-flex; width:46px; height:46px; align-items:center; justify-content:center; font-size:27px; line-height:1; border-radius:50%; background:#fff; border:5px solid var(--c); box-shadow:0 0 0 1px rgba(20,40,60,.45); }
#wardwin .it b { font-size:15px; margin-top:3px; } #wardwin .it small { font-size:12.5px; font-weight:600; } #wardwin .it.on { border:4px solid #c8782a; padding:4px 4px 5px; } #wardwin .it.on em { font-style:normal; display:inline-block; background:#c8782a; color:#fff; border-radius:8px; padding:0 8px; font-size:12.5px; } #wardwin .it.later { filter:grayscale(.65); opacity:.85; }
#wardwin .acts { float:right; display:flex; gap:6px; font-size:14px; } @media (max-height:480px) { #wardwin h2 { line-height:44px; } #wardwin .acts button { line-height:1.2; } #wardwin .tabs { margin:4px 0 3px; } #wardwin h3 { margin:3px 0 1px; } #wardwin .grid { margin:3px 0; } }
#wardwin .warn { background:#fffbe2; border:2px solid #e2b04a; border-radius:10px; padding:7px 10px; font-size:14.5px; font-weight:700; margin:6px 0; color:#4a3410; } #wardwin .empty { font-size:15px; line-height:1.45; padding:8px 2px; }`;
const COL_VI = { red: 'đỏ', blue: 'xanh dương', yellow: 'vàng', green: 'xanh lá', pink: 'hồng', purple: 'tím', black: 'đen', white: 'trắng', orange: 'cam', brown: 'nâu', gold: 'vàng kim', silver: 'bạc' };
const hex = (c) => COLORS[c] || JEWEL_HEX[c] || '#cfd8de';

export class WardrobePanel {
  /** api: { profile(), changed(), mirror(), body() (the body the hero has: core/wardrobe.js showsOn), focus(on) (the camera on the hero), room() (inside a house: no camera) } */
  constructor(api) {
    this.api = api; this.tab = 'head'; this.col = '';
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.panel = new Panel({ id: 'wardwin', onAction: (a, v) => this.act(a, v), onClose: () => { if (this.side) { this.side = false; this.api.focus(false); } } });
  }
  get open() { return this.panel.open; }
  key(code) { if (this.open && code === 'KeyU') { this.panel.close(); return true; } return this.panel.key(code); }
  act(a, v) {
    const p = this.api.profile();
    if (a === 'mirror') { this.panel.close(); this.api.mirror(); return; }
    if (a === 'tab') { this.tab = v; this.col = ''; this.draw(true); return; }
    if (a === 'col') { this.col = this.col === v ? '' : v; this.draw(true); return; }
    if (a === 'wear') { wear(p, v); speak(itemName(v), true, 0.85); }
    if (a === 'off') wardrobe(p).worn = {};
    this.api.changed(); this.draw();
  }
  show() {
    const w = wardrobe(this.api.profile()), first = PARTS.find((t) => w.owned.some((id) => { const it = parse(id); return it && t.slots.includes(it.slot); })); this.tab = first ? first.id : 'head'; this.col = '';
    this.side = innerWidth > 1000 && !!this.api.focus && !(this.api.room && this.api.room()); this.panel.el.classList.toggle('side', !!this.side); if (this.side) this.api.focus(true);
    this.panel.el.classList.remove('hidden'); this.draw(true);
  }
  draw(top) {
    const p = this.api.profile(), w = wardrobe(p), body = this.api.body ? this.api.body() : 'hero', own = w.owned.map((id) => ({ id, ...parse(id) })).filter((x) => x.kind), hero = heroOf(p), painted = !showsOn(body, 'hat');
    const part = PARTS.find((t) => t.id === this.tab), here = own.filter((x) => part.slots.includes(x.slot)), cols = [...new Set(here.filter((x) => hex(x.color) !== '#cfd8de').map((x) => x.color))], list = here.filter((x) => !this.col || x.color === this.col), wornN = Object.values(w.worn).filter(Boolean).length;
    const card = (x) => { const on = w.worn[x.slot] === x.id, shows = showsOn(body, x.kind);
      return `<button class="it ${on && shows ? 'on' : ''} ${shows ? '' : 'later'}" data-a="wear" data-v="${x.id}" style="--c:${hex(x.color)}" ${shows ? '' : 'disabled'}><span class="ic">${KINDS[x.kind].icon}</span><b>${itemName(x.id)}</b><small>${KINDS[x.kind].vi}</small><br>${on && shows ? '<em>✔ đang mặc</em>' : `<small>${shows ? 'bấm để mặc' : 'để dành'}</small>`}</button>`; };
    const old = this.panel.el.firstChild, at = top || !old ? 0 : old.scrollTop, n = (t) => own.filter((x) => t.slots.includes(x.slot)).length;
    const low = innerHeight <= 480, acts = `<button data-a="mirror">🪞 Đổi nhân vật</button>${wornN && !painted ? '<button data-a="off">Cởi hết</button>' : ''}`;      // a phone held sideways: the buttons stand in the head of the window, the clothes begin one row higher
    let html = low ? '' : `<div class="row"><span class="note" style="flex:1">${own.length ? `Con có <b>${own.length}</b> món. Bấm một món để mặc, bấm lần nữa để cởi.` : ''}</span>${acts}</div>`;
    if (painted && own.length) html += `<div class="warn">${hero.name} mặc sẵn bộ đồ riêng nên chưa mặc được đồ này. Con để dành nhé, hoặc bấm “Đổi nhân vật” chọn Ruby để mặc.</div>`;
    if (!own.length) html += '<div class="empty">Tủ còn trống. Có ba nơi để có quần áo:<br>• <b>Tiệm may của cô Mia</b> trong làng: mua bằng vàng.<br>• <b>Style Boutique</b> và <b>Beauty Salon</b> ở Biển cả: phục vụ khách đúng hết thì được tặng món khách gọi.</div>';
    else html += `<div class="tabs">${PARTS.map((t) => `<button class="${t.id === this.tab ? 'on' : ''}" data-a="tab" data-v="${t.id}">${t.icon} ${t.vi} <small>(${n(t)})</small></button>`).join('')}</div>
      ${cols.length > 1 ? `<div class="cols">Màu: <button data-a="col" data-v="" class="${this.col ? '' : 'on'}">Tất cả</button>${cols.map((c) => `<button class="dot ${this.col === c ? 'on' : ''}" data-a="col" data-v="${c}" style="--c:${hex(c)}" title="${c} · ${COL_VI[c] || ''}" aria-label="${c}"></button>`).join('')}</div>` : ''}
      ${list.length ? SLOTS.filter((s) => part.slots.includes(s.id)).map((s) => { const l = list.filter((x) => x.slot === s.id); return l.length ? `<h3>${s.en} <small>· ${s.vi}</small></h3><div class="grid">${l.map(card).join('')}</div>` : ''; }).join('') : `<div class="empty">Chưa có món nào cho ${part.vi.toLowerCase()}. Tiệm may của cô Mia trong làng có bán đấy.</div>`}`;
    this.panel.draw('👗', `Tủ quần áo ${low ? `<span class="acts">${acts}</span>` : '<small style="font-size:14px">· Wardrobe</small>'}`, html); this.panel.el.firstChild.scrollTop = at;
  }
}
