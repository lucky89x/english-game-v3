// Inside a child's home (18/11): the room is drawn behind (world/interior.js 'home'); this card lists what stands in
// the house and the yard, and what can still be bought, with the English name and the shop that sells it.
import { ITEMS, home, buy, BOSS_VI } from '../core/rules.js';
import { mapById } from '../core/world.js';
import { PRIZES } from '../core/landgames.js';
import { comfort, isLabelled, canRest, restLeft, COMFORT_LEVELS, LABEL_POINTS, REST_MINUTES, FIND_ROUNDS } from '../core/homeplay.js';
import { starTotal } from '../core/gamebook.js';
import { todayGuest, friendsMade, roster, GUESTS } from '../core/guests.js';
import { house, UPGRADES, upgradeState, buyUpgrade, WALL_COLORS, FLOOR_COLORS, paintOf, paintCost, ownsPaint, buyPaint } from '../core/house.js';
import { itemIcon } from './icon.js';
import { pageKey } from './pagekeys.js';

const CSS = `
#homewin { position:fixed; inset:0; z-index:41; display:flex; align-items:center; justify-content:center; background:rgba(30,16,6,.5); }
#homewin.hidden { display:none; }
/* (25/12, turn 158) the title, the tabs and the answer to the last click stand still, only the page under them moves */
#homewin .book { position:relative; display:flex; flex-direction:column; box-sizing:border-box; width:min(640px, calc(100vw - 24px)); max-height:calc(100vh - 30px); background:linear-gradient(#fffaf0, #f6e6c4); border:6px solid #7a4a1a; border-radius:18px; padding:10px 14px 0; color:#3a2008; box-shadow:0 12px 36px rgba(0,0,0,.45); }
#homewin .page { flex:1 1 auto; min-height:0; overflow:auto; padding:2px 2px 14px; }
#homewin header { display:flex; gap:8px; align-items:center; padding-right:42px; } #homewin h2 { margin:0; flex:1; min-width:0; font-size:21px; line-height:1.15; } #homewin header .gold { font-weight:800; white-space:nowrap; } #homewin h3 { margin:12px 0 4px; font-size:17px; }
#homewin button { font:inherit; font-size:14px; font-weight:800; border:2px solid #7a4a1a; border-radius:9px; background:#ffd98a; color:#3a2008; padding:4px 11px; cursor:pointer; } #homewin button:disabled { background:#e6ddcc; border-color:#a89a84; color:#6a5c48; cursor:default; }
#homewin .x { position:absolute; top:8px; right:8px; width:34px; height:34px; border-radius:50%; font-size:18px; line-height:1; padding:0; background:#e8443a; color:#fff; border-color:#8a2a22; }
#homewin nav { display:flex; gap:6px; margin:8px 0 2px; } #homewin nav button { flex:1 1 auto; min-height:36px; padding:3px 6px; background:#f3e2bd; line-height:1.15; } #homewin nav button.on { background:#7a4a1a; color:#fff6df; }
#homewin .sws { display:flex; flex-wrap:wrap; gap:8px 6px; margin:5px 0; } #homewin .sw { display:flex; flex-direction:column; align-items:center; width:74px; font-size:12.5px; line-height:1.2; text-align:center; } #homewin .sw button { width:38px; height:38px; padding:0; border-radius:50%; margin-bottom:3px; } #homewin .sw .on { box-shadow:0 0 0 3px #fff inset, 0 0 0 2px #7a4a1a; } #homewin .sw b { font-size:13px; } #homewin .sw .ask { box-shadow:0 0 0 3px #fff inset, 0 0 0 3px #3f8a33; }
#homewin .wantpaint { display:flex; flex-wrap:wrap; align-items:center; gap:4px 7px; background:#fff; border:2px solid #3f8a33; border-radius:10px; padding:5px 8px; margin:4px 0 8px; font-size:15px; } #homewin .wantpaint button { min-height:38px; } #homewin .wantpaint .go { background:#8fe0a0; border-color:#3f8a33; }
#homewin .flash { background:#fff3c8; border:2px solid #c8782a; border-radius:10px; padding:5px 9px; margin:5px 0; font-size:14px; }
#homewin .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(146px, 1fr)); gap:8px; margin:8px 0; }
#homewin .it { display:flex; flex-direction:column; background:#fff; border:2px solid #d9b98a; border-radius:10px; padding:6px 8px; font-size:13.5px; line-height:1.3; } #homewin .it b { font-size:14.5px; } #homewin .it img { display:block; width:88px; height:88px; margin:0 auto 3px; object-fit:contain; }
#homewin .it .pr { margin-top:auto; padding-top:3px; font-size:13.5px; font-weight:800; } #homewin .it .pr i { font-style:normal; font-weight:600; font-size:13px; color:#6a4a20; } #homewin .it button { margin-top:4px; } #homewin .it button:disabled { font-size:13px; padding:4px 2px; }
#homewin .it.no { border-style:dashed; background:#fffaf0; } #homewin .it.no:not(:has(button)) { opacity:.75; } #homewin .note { font-size:13.5px; line-height:1.4; color:#6a4a20; margin:4px 0; }
#homewin .up { display:flex; gap:8px; align-items:center; background:#fff; border:2px solid #d9b98a; border-radius:10px; padding:6px 9px; margin:5px 0; font-size:13.5px; } #homewin .up b { font-size:14.5px; } #homewin .up .t { flex:1; } #homewin .up small { font-size:13px; }
#homehint { position:fixed; left:50%; bottom:14px; transform:translateX(-50%); z-index:30; padding:7px 16px; border-radius:20px; background:rgba(40,24,8,.82); color:#fff; font:800 14px system-ui,sans-serif; display:none; pointer-events:none; box-sizing:border-box; width:max-content; max-width:calc(100vw - 460px); } #homehint.on { display:block; }
/* the home page: one line for each thing to do: a big picture, what it is, the button at the right */
#homewin .pills { display:flex; flex-wrap:wrap; gap:5px; margin:6px 0 10px; } #homewin .pills span { background:#fff; border:1.5px solid #d9b98a; border-radius:12px; padding:2px 9px; font-size:13px; } #homewin .job { display:flex; gap:10px; align-items:center; background:#fff; border:2px solid #d9b98a; border-radius:12px; padding:7px 10px; margin:7px 0; font-size:13.5px; line-height:1.35; color:#5a3c18; }
#homewin .job > i { flex:none; width:34px; font-style:normal; font-size:28px; text-align:center; } #homewin .job .t { flex:1; min-width:0; } #homewin .job .t > b:first-child { display:block; font-size:15px; color:#3a2008; } #homewin .job > button { flex:none; min-width:104px; } #homewin .job.off { background:#fbf3e2; border-style:dashed; } #homewin .job .opts { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; } #homewin .job .opts button { font-size:15px; } #homewin .job .q { font-size:16px; font-weight:800; color:#3a2008; }
/* news never lies on the title, the tabs and the way out of the list: it stands on the free floor beside it, on a phone at the foot */
body.inroom:has(#homewin:not(.hidden)) #toast { left:calc((100vw - 594px) / 2) !important; top:calc(100% - 72px) !important; max-width:calc(100vw - 630px) !important; } @media (max-width:860px) { body.inroom:has(#homewin:not(.hidden)) #toast { left:50% !important; top:calc(100% - 34px) !important; max-width:calc(100vw - 40px) !important; } }
body.inroom #homewin { background:transparent; justify-content:flex-end; align-items:flex-start; } body.inroom #homewin .book { width:min(580px, 58vw); margin:14px 12px 0 0; }      /* hung from the top: the tabs stay under the mouse whatever page is open */
#hometools { position:fixed; right:14px; bottom:60px; z-index:30; display:none; flex-direction:column; gap:6px; } #hometools.on { display:flex; }
body:has(#dialog:not(.hidden)) :is(#hometools, #homehint) { display:none; }      /* Pip speaks: nothing lies on the words or on their buttons */
#hometools button { font:800 15px system-ui,sans-serif; min-width:130px; padding:9px 12px; border-radius:12px; border:2px solid #7a4a1a; background:#ffd98a; color:#3a2008; cursor:pointer; box-shadow:0 3px 0 rgba(0,0,0,.25); } #hometools button.hide { display:none; } #hometools button.go { background:#8fe0a0; } #hometools button.no { background:#f6b0a0; }
/* (25/12, turn 158) inside a room the small map and the quest of the land outside are put away: a click on that map sent the hidden hero for a walk. What the child is asked in the house stands in their place */
body.inroom #mapbox, body.inroom #clue { display:none !important; }
#homeask { position:fixed; z-index:30; left:50%; top:14px; transform:translateX(-50%); box-sizing:border-box; width:max-content; max-width:calc(100vw - 600px); min-width:340px; display:none; align-items:center; gap:12px; padding:8px 10px 8px 16px; border-radius:16px; border:3px solid #7a4a1a; background:#fff8e6; color:#3a2008; font-family:system-ui,sans-serif; box-shadow:0 5px 0 rgba(0,0,0,.2); } #homeask.on { display:flex; }
#homeask .q { flex:1; font-size:22px; font-weight:800; line-height:1.2; } #homeask .q small { white-space:nowrap; font-size:16px; color:#8a5a20; } #homeask button { flex:none; width:52px; height:46px; font-size:21px; border:2px solid #7a4a1a; border-radius:12px; background:#ffd98a; cursor:pointer; }
body:has(#dialog:not(.hidden)) #homeask, body:has(#homewin:not(.hidden)) #homeask { visibility:hidden; }
body:has(#homeask.on):not(:has(#dialog:not(.hidden))) #toast { top:44%; font-size:19px !important; padding:9px 18px; }
@media (max-width:1000px) { #homeask { left:286px; right:14px; transform:none; width:auto; min-width:0; max-width:none; } }
@media (max-width:760px) { body.inroom #homewin { justify-content:center; } #homewin .book, body.inroom #homewin .book { width:calc(100vw - 12px); max-height:calc(100vh - 12px); margin:6px 0 0; padding:8px 8px 0; border-width:4px; } #homewin header > span:first-child { display:none; } #homewin h2 { font-size:17px; } #homeask { left:254px; } #homeask .q { font-size:20px; } }
@media (max-width:560px) { #homeask { left:14px; top:calc(var(--hud, 140px) + 172px); } #homewin nav { flex-wrap:wrap; } #homewin nav button { flex-basis:45%; } #homewin .grid { grid-template-columns:1fr 1fr; } }
@media (max-height:480px) { #homeask { left:246px; right:6px; top:58px; padding:4px 6px 4px 12px; } #homeask .q { font-size:19px; } #homewin nav { margin:4px 0 0; } body:has(#homeask.on):not(:has(#dialog:not(.hidden))) #toast { top:46%; } }
/* a finger needs 44 px */
body:has(#touch) #homewin button { min-height:44px; } body:has(#touch) #homewin .sw button { width:46px; height:46px; } body:has(#touch) #homewin .x { width:44px; height:44px; min-height:44px; top:3px; right:3px; } body:has(#touch) #homewin header { padding-right:46px; } body:has(#touch) #hometools button { min-height:44px; } body:has(#touch) #hometools { gap:5px; }
@media (max-height:480px) { body:has(#touch) #hometools { right:8px; bottom:4px; width:168px; gap:2px; } body:has(#touch) #hometools button { min-width:0; padding:4px 3px; font-size:13.5px; white-space:nowrap; } }
@media (max-width:560px) { body:has(#touch) #hometools { right:8px; width:158px; } body:has(#touch) #hometools button { min-width:0; padding:4px 3px; font-size:13px; white-space:nowrap; } body:has(#touch) #homehint { bottom:262px; max-width:calc(100vw - 24px); } }
`;

export class HomePanel {
  /** api: { onClose(), profile(), today(), changed(), sfx(name), track(ev) } */
  constructor(api) {
    this.api = api; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'homewin'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.hint = document.createElement('div'); this.hint.id = 'homehint'; this.tab = 'home'; this.pos = {}; this.hint.textContent = this.base; document.body.appendChild(this.hint); this.inside = false;
    this.card = document.createElement('div'); this.card.id = 'homeask'; this.card.innerHTML = '<div class="q"></div><button title="Nghe lại">🔊</button>'; document.body.appendChild(this.card);      // (25/12, turn 158) what the child has to find, or what the guest asks
    this.card.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('button') && this.task && this.api.speak) this.api.speak(this.task.en); });
    // (25/11) buttons on screen for arranging (mouse and touch): arrange on/off, turn, put down, cancel
    this.tools = document.createElement('div'); this.tools.id = 'hometools';
    this.tools.innerHTML = '<button data-t="list">📋 Danh sách, mua đồ (L)</button><button data-t="arrange">🛠 Sắp xếp đồ</button><button data-t="turn">⟲ Xoay 45°</button><button class="go" data-t="drop">✔ Đặt ở đây</button><button class="no" data-t="cancel">✖ Thôi</button><button data-t="touch">🏷 Tên món đồ (F)</button><button data-t="find">🔎 Find it! (G)</button>';
    document.body.appendChild(this.tools);
    this.tools.addEventListener('pointerdown', (e) => e.stopPropagation()); this.tools.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'list') { this.reopen(); return; } if (!this.api.tool) return; this.api.tool(b.dataset.t); this.syncTools(); });
    setInterval(() => this.syncTools(), 400);
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if ((b && b.dataset.a === 'close') || e.target === this.el) { this.hide(); return; }
      if (b && b.dataset.a === 'tab') { this.go(b.dataset.v); return; }
      if (b && b.dataset.a === 'exit') { this.close(); return; }
      if (b && b.dataset.a === 'up') { this.upgrade(b.dataset.v); return; }
      if (b && (b.dataset.a === 'wall' || b.dataset.a === 'floor')) { this.paintPick(b.dataset.a, b.dataset.v); return; }
      if (b && b.dataset.a === 'paintyes') { const w = this.want; if (w) this.paintBuy(w.kind, w.key); return; }
      if (b && b.dataset.a === 'paintno') { this.want = null; this.api.sfx('tick'); this.paint(); return; }
      if (b && b.dataset.a === 'buy') { this.buyItem(b.dataset.v); return; }
      if (b && b.dataset.a === 'take') { this.takeItem(b.dataset.v); return; }
      if (b && b.dataset.a === 'reset') { this.resetHouse(); return; }
      if (b && b.dataset.a === 'arrange') { this.hide(); if (this.api.setEditing) this.api.setEditing(true); return; }
      if (b && b.dataset.a === 'find') { this.hide(); if (this.api.find) this.api.find(); return; }
      if (b && b.dataset.a === 'rest') { if (this.api.rest) this.api.rest(); return; }
      if (b && b.dataset.a === 'quiz') this.startQuiz();
      if (b && b.dataset.a === 'ans') this.answer(Number(b.dataset.v));
    });
  }
  get open() { return !this.el.classList.contains('hidden'); }
  /** Is this a screen for fingers? (ui/touch.js puts its buttons there) */
  get finger() { return !!document.getElementById('touch'); }
  /** A sentence that names a key loses the key on a screen for fingers. */
  k(text, key) { return this.finger ? text : `${text} (${key})`; }
  get base() { return this.finger ? 'Chạm sàn để đi, chạm đồ để nghe tên' : 'WASD / bấm chuột: đi lại · F: tên món đồ, dán nhãn, ngủ · G: Find it! · L: danh sách · B: sắp xếp · E: ra ngoài'; }
  /** The buttons at the side while the child is inside with the list closed; the turn / put-down buttons only with a piece in hand. A visitor has the list, the names and Find it!. */
  syncTools() {
    this.syncAsk(); const on = this.inside && !this.open, ed = !!(this.api.editing && this.api.editing()), hold = !!(this.api.holding && this.api.holding());
    this.tools.classList.toggle('on', on); if (!on) return;
    const [l, a, t, d, c, w, f] = this.tools.children, fg = !!(this.api.finding && this.api.finding()); a.textContent = ed ? `✔ ${this.k('Xong sắp xếp', 'B')}` : `🛠 ${this.k('Sắp xếp đồ', 'B')}`; t.classList.toggle('hide', !hold); d.classList.toggle('hide', !hold); c.classList.toggle('hide', !ed);
    l.classList.toggle('hide', ed || fg); l.textContent = this.mine ? '📋 Danh sách, mua đồ (L)' : '📋 Danh sách (L)'; a.classList.toggle('hide', fg || !this.mine); w.classList.toggle('hide', ed); f.classList.toggle('hide', ed); w.textContent = fg || (this.api.picking && this.api.picking()) ? '✔ Chọn món này (F)' : '🏷 Tên món đồ (F)'; f.textContent = fg ? '✖ Thôi Find it! (G)' : '🔎 Find it! (G)';      // (27/11) the names of things and Find it!
    if (this.finger) for (const b of [l, w, f]) b.textContent = b.textContent.replace(/ \([A-Z]\)$/, '');      // a finger has no keys, and the buttons must stay beside the pad
  }
  /** The line at the bottom while inside: the arrange-mode help, or the keys. */
  setHint(t) {
    if (t && this.finger) t = t.replace(/ ?· (?:R|B|G|F|L|Esc)(?: |:)[^·]*/g, '').replace(/, lên xuống cầu thang được/, ' được').replace(/bấm/g, 'chạm');      // the buttons at the side say what the keys do
    this.hint.textContent = t || this.base; this.syncAsk(); }
  /** (25/12, turn 158) The card at the top: api.ask() gives { en, n, of } or null. */
  syncAsk() {
    const q = this.inside && this.api.ask ? this.api.ask() : null, key = q ? `${q.en}|${q.n}` : ''; this.task = q; this.card.classList.toggle('on', !!q); if (key === this.asked) return; this.asked = key;
    if (q) { const el = this.card.firstElementChild; el.textContent = q.en + ' '; const s = document.createElement('small'); s.textContent = `· ${q.n}/${q.of}`; el.appendChild(s); }
  }
  /** owner: the profile whose home it is; mine: the child playing now owns it (a visitor only looks). */
  show(owner, mine, keepMsg = false, admin = this.admin) { this.owner = owner; this.mine = mine; this.admin = !!admin; if (!keepMsg) { this.msg = ''; this.quiz = null; this.want = null; this.tab = 'home'; this.pos = {}; this.el.innerHTML = ''; } this.inside = true; this.el.classList.remove('hidden'); this.paint(); this.hint.classList.remove('on'); if (!keepMsg) this.setHint(''); }      // (22/12) a new visit starts with the keys, not with the last word of the visit before
  /** The list can be shut while the hero stays inside the house (E leaves). */
  hide() { this.keepPlace(); this.el.classList.add('hidden'); if (this.inside) this.hint.classList.add('on'); this.syncTools(); }
  /** The list again, at the place where the child left it; the word of the last click is old by now. */
  reopen() { if (!this.inside) return; this.msg = ''; this.want = null; this.el.classList.remove('hidden'); this.paint(); this.hint.classList.remove('on'); this.syncTools(); }
  /** Another tab. */
  go(tab) { this.keepPlace(); this.tab = tab; this.msg = ''; this.want = null; this.paint(); }
  keepPlace() { const p = this.el.querySelector('.page'); if (p && p.clientHeight) this.pos[p.dataset.tab] = p.scrollTop; }      // a hidden page always says 0
  /** (24/11) The admin has full control of any child's home: purchases cost the child nothing and ignore the level. */
  free(fn) { if (!this.admin) return fn(); const st = this.owner.stats, g = st.gold, l = st.level; st.gold = 1e9; st.level = 99; try { return fn(); } finally { st.gold = g; st.level = l; } }
  /** (24/11) A wall or floor colour costs gold (once). */
  /** (25/12, turn 159) The first press only chooses: a colour that costs gold is asked for under its row. A colour the child has is put on at once, and one that is too dear says what is missing. */
  paintPick(kind, key) {
    if (!this.mine) return; const h = house(this.owner), cost = ownsPaint(h, kind, key) ? 0 : paintCost(kind, key);
    if (!cost || (!this.admin && this.owner.stats.gold < cost)) { this.want = null; if (paintOf(h)[kind] !== key) this.paintBuy(kind, key); else this.paint(); return; }
    this.want = { kind, key }; this.msg = ''; this.api.sfx('tick'); this.paint(); const b = this.el.querySelector('.wantpaint'); if (b) b.scrollIntoView({ block: 'nearest' });
  }
  paintBuy(kind, key) {
    this.want = null; if (!this.mine) return; const r = this.free(() => buyPaint(this.owner, kind, key));
    if (!r.ok) { this.api.sfx('wrong'); this.msg = r.why === 'gold' ? `Còn thiếu ${r.cost - this.owner.stats.gold} vàng: màu này giá ${r.cost} ●.` : 'Màu này chưa có.'; this.paint(); return; }
    this.api.sfx(r.cost ? 'correct' : 'tick'); this.msg = r.cost ? `Đã sơn màu mới (−${r.cost} ●)!` : 'Đã đổi màu (màu con đã mua rồi).'; this.api.changed(); if (this.api.rebuild) this.api.rebuild(this.owner); this.paint();
  }
  /** (24/11) Furniture and garden things are bought here, inside the house. */
  buyItem(id) {
    if (!this.mine) return; const it = ITEMS[id], r = this.free(() => buy(this.owner, id));
    if (!r.ok) { this.api.sfx('wrong'); this.msg = r.why === 'gold' ? `Chưa đủ vàng: ${it.en} giá ${it.cost} ●.` : r.why === 'level' ? `Cần cấp ${it.level} mới mua ${it.en}.` : 'Con đã có đồ này rồi.'; this.paint(); return; }
    this.api.sfx('correct'); this.msg = `Đã mua ${it.en} (−${it.cost} ●). Đồ đang trên tay: kéo tới chỗ con thích rồi thả (hoặc bấm để đặt).`; this.api.changed(); this.paint();
    const done = this.api.rebuild ? this.api.rebuild(this.owner) : null; if (it.slot === 'home') Promise.resolve(done).then(() => { this.hide(); if (this.api.pickUp) this.api.pickUp(id); this.syncTools(); });      // (25/11) the new piece is in the hero's hands, ready to be put where the child wants
  }
  /** Admin only: takes a piece of furniture out of the house (no refund), or puts the whole house back to one floor and no garden. */
  takeItem(id) { if (!this.admin) return; const h = home(this.owner); h.items = h.items.filter((x) => x !== id); if (this.owner.house && this.owner.house.place) delete this.owner.house.place[id]; this.msg = `Đã gỡ ${ITEMS[id].en} khỏi nhà.`; this.api.changed(); if (this.api.rebuild) this.api.rebuild(this.owner); this.paint(); }
  resetHouse() { if (!this.admin) return; if (!this.armed) { this.armed = Date.now(); this.msg = 'Bấm "Đặt lại nhà" thêm lần nữa để xác nhận (về 1 tầng, vườn 0, giữ đồ).'; this.paint(); return; } if (Date.now() - this.armed < 900) return; this.armed = false; this.owner.house = { floors: 1, villa: false, garden: 0 }; this.msg = 'Đã đặt lại nhà về 1 tầng.'; this.api.changed(); if (this.api.rebuild) this.api.rebuild(this.owner); this.paint(); }
  upgrade(id) {
    const r = this.free(() => buyUpgrade(this.owner, id)), u = UPGRADES.find((x) => x.id === id);
    if (!r.ok) { this.api.sfx('wrong'); this.msg = r.why === 'gold' ? 'Chưa đủ vàng.' : r.why === 'level' ? `Cần cấp ${u.level}.` : r.why === 'need' ? 'Cần nâng cấp trước đó.' : 'Con đã có rồi.'; this.paint(); return; }
    this.api.sfx('fanfare'); this.msg = `Đã nâng cấp: ${u.en}! Nhà đang được xây lại…`; this.api.changed(); if (this.api.rebuild) this.api.rebuild(this.owner); this.paint();
  }
  /** What stands under a thing that is still in the shop: the price, the level when it is not reached yet, and the button (grey when the gold is short: how much is missing). */
  buyBox(it, a, id, lvl, gold) {
    const low = lvl < it.level, less = it.cost - gold;
    return `<span class="pr">${it.cost} ●${low && !this.mine ? ` <i>· cần cấp ${it.level}</i>` : ''}</span>${this.mine ? `<button data-a="${a}" data-v="${id}" ${low || less > 0 ? 'disabled' : ''}>${low ? `Cấp ${it.level} mới mua được` : less > 0 ? `Còn thiếu ${less} vàng` : 'Mua'}</button>` : ''}`;
  }
  /** Every page is written into the same window: the child's place on it is kept, whatever was clicked. */
  paint() {
    this.keepPlace();
    const owner = this.owner, mine = this.mine, adm = this.admin, have = home(owner).items, lvl = adm ? 99 : owner.stats.level, gold = adm ? 1e9 : owner.stats.gold;
    const row = (slot) => Object.entries(ITEMS).filter(([, it]) => it.slot === slot && !it.land && !it.trophy && !it.prize && !it.stars)
      .map(([id, it]) => `<div class="it ${have.includes(id) ? '' : 'no'}">${itemIcon(id)}<b>${it.en}</b>${it.vi}${have.includes(id) ? (adm ? ` ✔<button data-a="take" data-v="${id}">Gỡ</button>` : slot === 'home' ? this.owned(id) : ' ✔') : this.buyBox(it, 'buy', id, lvl, gold)}</div>`).join('');
    const n = have.length, total = Object.values(ITEMS).filter((it) => it.slot === 'home' || it.slot === 'yard').length;
    const tabs = [['home', mine ? '🏡 Nhà của con' : `🏡 Nhà của ${owner.name}`], ['buy', mine ? '🛒 Mua đồ' : '🛋 Đồ đạc'], ...(mine ? [['paint', '🎨 Màu và nâng cấp']] : []), ['box', '🏆 Sưu tầm']]; if (!tabs.some(([k]) => k === this.tab)) this.tab = 'home';
    const page = {
      home: () => `${mine ? '' : `<div class="note">Con đang thăm nhà của ${owner.name}. Chỉ ${owner.name} mới mua được đồ cho nhà này. Trong nhà có ${n}/${total} món.</div>`}${this.quiz ? this.quizBox(mine && !adm) : ''}${this.comfortBox(mine && !adm, n, total)}${this.quiz ? '' : this.quizBox(mine && !adm)}${mine ? '' : this.upgradesBox(false)}`,
      buy: () => `<h3>🛒 In the house · Đồ trong nhà</h3><div class="grid">${row('home')}</div><h3>🌳 In the yard · Đồ ngoài sân</h3><div class="grid">${row('yard')}</div>`,
      paint: () => `${this.paintBox()}${this.upgradesBox(mine)}`,
      box: () => this.showBox(),
    }[this.tab]();
    this.el.innerHTML = `<div class="book"><header><span style="font-size:28px">🏠</span><h2>${mine ? 'My home' : `${owner.name}'s home`} · Nhà của ${owner.name}</h2>${mine ? `<span class="gold">${owner.stats.gold} ●</span>` : ''}<button data-a="exit">${this.k('Ra ngoài', 'E')}</button></header><button class="x" data-a="close" title="Đóng danh sách, vẫn ở trong nhà (L)">✕</button>
      <nav>${tabs.map(([k, vi]) => `<button data-a="tab" data-v="${k}" class="${k === this.tab ? 'on' : ''}">${vi}</button>`).join('')}</nav>
      ${adm ? `<div class="flash">🛠 <b>Quyền admin</b>: làm gì với nhà này cũng không tốn vàng của ${owner.name}. <button data-a="reset">Đặt lại nhà</button></div>` : ''}${this.msg ? `<div class="flash"><b>${this.msg}</b></div>` : ''}
      <div class="page" data-tab="${this.tab}">${page}</div></div>`;
    this.el.querySelector('.page').scrollTop = this.pos[this.tab] || 0;
  }
  owned(id) { return isLabelled(this.owner, id) ? ' 🏷' : ` ✔<span class="pr"><i>${this.k('chưa dán nhãn', 'F')}</i></span>`; }
  /** One line of the home page: picture, name, what it is, button. */
  job(icon, title, text, button = '', off = false) { return `<div class="job ${off ? 'off' : ''}"><i>${icon}</i><div class="t"><b>${title}</b>${text}</div>${button}</div>`; }
  /** (27/11, turn 65) Today's guest, and how many friends have visited. */
  guestLine() {
    const o = this.owner, g = todayGuest(o, this.api.today()), n = friendsMade(o), all = roster(o).length;
    if (!all) return this.job('👋', 'Khách tới thăm', 'Giúp dân làng xong (nhận huy hiệu của Tom) là mỗi ngày có một người bạn ghé nhà.', '', true);
    return this.job('👋', g ? `${g.who} đang chờ con` : 'Hôm nay con đã tiếp khách', `${g ? `Khách đứng trong nhà, cạnh cửa: ${this.finger ? 'đi tới rồi chạm vào khách' : 'đi tới rồi bấm F'}. Ba việc nhỏ bằng tiếng Anh, xong có vàng và EXP.` : 'Mai có khách khác.'} Đã có ${n}/${GUESTS.length} bạn tới thăm (+3 Ấm cúng mỗi bạn).`, '', !g);
  }
  /** (27/11) Souvenirs (one from each land of maps 4-12, bought from that land's merchant) and the trophies of the guards. */
  showBox() {
    const o = this.owner, have = home(o).items, cell = (id, it, how) => `<div class="it ${have.includes(id) ? '' : 'no'}">${itemIcon(id)}<b>${it.en}</b>${it.vi}${have.includes(id) ? this.owned(id) : `<span class="pr"><i>${how}</i></span>`}</div>`;
    const sv = Object.entries(ITEMS).filter(([, it]) => it.land), tr = Object.entries(ITEMS).filter(([, it]) => it.trophy), pz = Object.entries(ITEMS).filter(([, it]) => it.prize), st = Object.entries(ITEMS).filter(([, it]) => it.stars);
    return `<h3>🧳 Souvenirs · Đồ lưu niệm các vùng (${sv.filter(([id]) => have.includes(id)).length}/${sv.length})</h3><div class="note">Mỗi vùng từ Map 4 có một món, chỉ thương nhân của vùng đó bán. Mỗi món +8 Ấm cúng.</div><div class="grid">${sv.map(([id, it]) => cell(id, it, `${(mapById(it.land) || {}).vi || it.land} · ${it.cost} ● · cấp ${it.level}`)).join('')}</div>
      <h3>🎁 Game prizes · Giải thưởng mini game (${pz.filter(([id]) => have.includes(id)).length}/${pz.length})</h3><div class="note">Chơi mini game riêng của vùng đạt điểm cao lần đầu là được. Mỗi món +6 Ấm cúng.</div><div class="grid">${pz.map(([id, it]) => cell(id, it, `thắng ${(PRIZES[it.prize] || {}).where || it.en}`)).join('')}</div>
      <h3>⭐ Star gifts · Quà của những ngôi sao (${st.filter(([id]) => have.includes(id)).length}/${st.length})</h3><div class="note">Con đang có ${starTotal(o)} sao từ mọi mini game (sổ nhiệm vụ, phím N, trang Trò chơi). Đủ sao là món quà tự về nhà sau lần chơi kế tiếp. Lọ sao đầy dần theo số sao của con. Mỗi món +1 Ấm cúng.</div><div class="grid">${st.map(([id, it]) => cell(id, it, `đủ ${it.stars} ngôi sao`)).join('')}</div>
      <h3>🏆 Trophies · Cúp trùm (${tr.filter(([id]) => have.includes(id)).length}/${tr.length})</h3><div class="note">Hạ trùm nào, cúp của trùm đó tự về phòng học. Mỗi cúp +5 Ấm cúng.</div><div class="grid">${tr.map(([id, it]) => cell(id, it, `hạ ${BOSS_VI[it.trophy]}`)).join('')}</div>`;
  }
  /** (27/11) Comfort: what the home is worth (furniture, word labels, upgrades, colours, compass pieces), its level, and what it gives. */
  comfortBox(mine, n, total) {
    const o = this.owner, c = comfort(o), lv = COMFORT_LEVELS, have = home(o).items.filter((id) => ITEMS[id] && ITEMS[id].slot === 'home'), lab = have.filter((id) => isLabelled(o, id)).length;
    const from = lv[c.level].at, pct = c.next ? Math.round((c.score - from) / (c.next - from) * 100) : 100, today = this.api.today(), cr = canRest(o, today), left = restLeft(o, Date.now());
    const bar = `<div style="height:10px;border-radius:6px;background:#e6d2a8;overflow:hidden;margin:3px 0"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#ffb84a,#ff8a5a)"></div></div>`;
    const few = have.length < 3, pill = (t, x) => `<span>${t} <b>${x}</b></span>`;
    const rest = left ? this.job('😴', 'Đang khoẻ', `+${o.rest.pct}% EXP từ quái, còn ${left} phút.`, '', true) : cr.ok ? this.job('🛏', 'Ngủ một giấc', `Hồi đầy máu, +${c.rest}% EXP từ quái trong ${REST_MINUTES} phút. Mỗi ngày một lần.`, '<button data-a="rest">Đi ngủ</button>') : cr.why === 'bed' ? this.job('🛏', 'Ngủ một giấc', 'Mua giường (Bed) để ngủ: hồi đầy máu và thêm EXP.', '<button data-a="tab" data-v="buy">Xem giường</button>', true) : this.job('🛏', 'Hôm nay con ngủ rồi', 'Mai lại ngủ được một giấc.', '', true);
    return `<h3>🏡 Comfort · Ấm cúng: ${c.score} điểm · hạng ${c.level} ${c.en} (${c.vi})</h3>${bar}
      <div class="note">${c.next ? `Còn ${c.next - c.score} điểm nữa lên hạng ${c.level + 1} ${lv[c.level + 1].en} (${lv[c.level + 1].vi}). Mua đồ, dán nhãn, sơn nhà để có điểm.` : 'Hạng cao nhất!'}</div>
      <div class="pills">${pill(`🛋 Đồ đạc (${n}/${total} món)`, c.parts.furniture)}${pill(`🏷 Nhãn từ (${lab}/${have.length}, mỗi nhãn +${LABEL_POINTS})`, c.parts.labels)}${pill('🏗 Nâng cấp', c.parts.house)}${pill('🎨 Màu sơn', c.parts.paint)}${pill('🧭 Mảnh La Bàn', c.parts.compass)}${pill('👋 Bạn tới thăm', c.parts.friends)}</div>
      ${mine ? `${this.guestLine()}${rest}${this.job('🔎', 'Find it!', few ? 'Pip gọi tên đồ trong nhà bằng tiếng Anh, con chạy tới đúng món. Nhà cần ít nhất 3 món đồ.' : `Pip gọi tên ${FIND_ROUNDS} món đồ bằng tiếng Anh, con chạy tới đúng món.`, few ? '<button data-a="tab" data-v="buy">Mua đồ</button>' : `<button data-a="find">${this.k('Chơi', 'G')}</button>`, few)}${few ? '' : `<div class="note">🏷 Đứng cạnh một món đồ rồi ${this.finger ? 'chạm nút "Tên món đồ"' : 'bấm <b>F</b>'}: nghe tên tiếng Anh và dán nhãn cho món đó.</div>`}` : ''}`;
  }
  /** (21/11) "change the colours as the owner likes; arrange the furniture" */
  paintBox() {
    const w = this.want, h = house(this.owner), pt = paintOf(h), ask = (kind, list) => (w && w.kind === kind ? `<div class="wantpaint"><span>Sơn ${kind === 'wall' ? 'tường' : 'sàn'} màu <b>${list[w.key].vi}</b>?</span> <button class="go" data-a="paintyes">Sơn · ${paintCost(kind, w.key)} ●</button> <button data-a="paintno">Thôi</button></div>` : ''), sw = (kind, list, on) => `<div class="sws">${Object.entries(list).map(([k, v]) => { const c = paintCost(kind, k), own = ownsPaint(h, kind, k); return `<span class="sw"><button data-a="${kind}" data-v="${k}" class="${k === on ? 'on' : ''}${w && w.kind === kind && w.key === k ? ' ask' : ''}" title="${v.vi}" style="background:#${v.hex.toString(16).padStart(6, '0')}"></button>${v.vi}<b>${k === on ? '✔ đang dùng' : own ? '✔' : c + ' ●'}</b></span>`; }).join('')}</div>`;
    return `<h3>🎨 Colours · Màu nhà (mua một lần, đổi lại miễn phí)</h3><div class="note">Tường: ${sw('wall', WALL_COLORS, pt.wall)}${ask('wall', WALL_COLORS)}</div><div class="note">Sàn: ${sw('floor', FLOOR_COLORS, pt.floor)}${ask('floor', FLOOR_COLORS)}</div>
      <div class="note"><button data-a="arrange">🛠 ${this.k('Sắp xếp đồ', 'phím B')}</button> giữ một món đồ, kéo tới chỗ mới rồi thả (hoặc ${this.finger ? 'chạm để nhấc, chạm để đặt), nút ⟲ để xoay' : 'bấm để nhấc, bấm để đặt), R để xoay'}. Đang cầm đồ vẫn đi lại và lên xuống cầu thang được.</div>`;
  }
  upgradesBox(mine) {
    const o = this.owner, h = house(o), lvl = this.admin ? 99 : o.stats.level, gold = this.admin ? 1e9 : o.stats.gold; if (!mine) return `<div class="note">🏗 Nhà ${h.floors} tầng${h.villa ? ' (biệt thự)' : ''}, vườn cấp ${h.garden}.</div>`;
    const rows = UPGRADES.map((u) => { const st = upgradeState(o, u.id), have = st.why === 'have'; return `<div class="up"><div class="t"><b>${u.en}</b> · ${u.vi}<br><small>${have ? '✔ Đã có' : `<b>${u.cost} ●</b>${lvl < u.level ? ` · cần cấp ${u.level}` : ''}${st.why === 'need' ? ' · cần nâng cấp trước' : ''}`}</small></div>${have ? '' : `<button data-a="up" data-v="${u.id}" ${st.why === 'need' || lvl < u.level || gold < u.cost ? 'disabled' : ''}>${st.why === 'need' || lvl < u.level || gold >= u.cost ? 'Mua' : `Còn thiếu ${u.cost - gold} vàng`}</button>`}</div>`; }).join('');
    return `<h3>🏗 Upgrade your home · Nâng cấp nhà <small>(nhà ${h.floors} tầng${h.villa ? ', biệt thự' : ''}, vườn cấp ${h.garden})</small></h3>${rows}`;
  }
  quizBox(mine) {
    if (!mine) return '';
    const q = this.quiz, p = this.api.profile(), doneToday = p.homeQuiz === this.api.today();
    if (!q) return this.job('📜', 'Home words · Từ trong nhà', doneToday ? 'Hôm nay con làm rồi, mai có câu mới.' : 'Gọi tên 3 món đồ bằng tiếng Anh, mỗi câu đúng +5 vàng. Mỗi ngày một lần.', doneToday ? '' : '<button data-a="quiz">Bắt đầu</button>', doneToday);
    if (q.done) return this.job('📜', 'Home words · Từ trong nhà', `<div>${q.last || ''}</div><b>${q.done}</b>`);
    const it = ITEMS[q.list[q.n]];
    return this.job('📜', `Home words · ${q.n + 1}/3`, `${q.last ? `<div>${q.last}</div>` : ''}<div class="q">What is "${it.vi}" in English?</div><div class="opts">${q.opts.map((id, i) => `<button data-a="ans" data-v="${i}">${i + 1}. ${ITEMS[id].en}</button>`).join('')}</div>`).replace('class="job ', 'class="job quiz ');
  }
  /** Home word quiz (18/11: "the houses have no quests inside"): once a day, name three things for a home in English. */
  startQuiz() {
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].slot === 'home' || ITEMS[id].slot === 'yard').sort(() => Math.random() - 0.5);
    this.quiz = { list: ids.slice(0, 3), n: 0, right: 0, pool: ids }; this.ask();
  }
  ask() {
    const q = this.quiz, id = q.list[q.n], opts = [id, ...q.pool.filter((x) => x !== id).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);
    q.opts = opts; this.paint(); this.toQuiz();
  }
  /** A quiz that runs stands first on the page: the question and its answers are in sight on every screen. */
  toQuiz() { const p = this.el.querySelector('.page'); if (p) p.scrollTop = 0; }
  answer(i) {
    const q = this.quiz, ok = q.opts[i] === q.list[q.n]; if (ok) q.right += 1; this.api.sfx(ok ? 'correct' : 'wrong');
    const w = ITEMS[q.list[q.n]]; q.last = `${ok ? '✔ Right!' : '✘ Not quite.'} <b>${w.en}</b> = ${w.vi}`; if (this.api.speak) this.api.speak(w.en); q.n += 1;
    if (q.n < q.list.length) { this.ask(); return; }
    const p = this.api.profile(), gold = q.right * 5; p.stats.gold += gold; p.homeQuiz = this.api.today(); this.api.track('shopquest'); this.api.changed();
    q.done = `${q.right}/3 đúng · +${gold} vàng. Mai làm tiếp nhé!`; this.paint(); this.toQuiz();
  }
  /** Leaves the house. */
  close() { if (!this.inside) return; this.inside = false; this.admin = false; this.armed = false; this.msg = ''; this.el.classList.add('hidden'); this.hint.classList.remove('on'); this.tools.classList.remove('on'); this.card.classList.remove('on'); if (this.api.onClose) this.api.onClose(); }      // (02/12) the tool bar goes at once, not at the next frame (a slow machine showed it for a second after leaving)
  key(code) {
    if (!this.inside) return false;
    if (code === 'KeyE') { this.close(); return true; }
    if (code === 'Escape') { if (this.open) this.hide(); else this.close(); return true; }
    if (code === 'KeyL') { if (this.open) this.hide(); else this.reopen(); return true; }
    if (!this.open) return false;
    if (/^Digit[1-3]$/.test(code) && this.tab === 'home' && this.quiz && !this.quiz.done) this.answer(Number(code.slice(5)) - 1); else pageKey(this.el.querySelector('.page'), code);
    return true;
  }
}
