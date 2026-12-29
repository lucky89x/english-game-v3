// Quest journal window (N key or the 📜 button): five tabs; the main story quests in order (done / current / locked)
// and today's three daily quests with progress bars. Rewards are claimed here. (25/12, turn 155) The tab 'Trò chơi' is the games book (ui/gamebook.js).
import { MAPS } from '../core/world.js';
import { pageDue, finished as storiesOver } from '../core/serial.js';
import { todayGuest } from '../core/guests.js';
import { teacherOf as teacherName, mainCurrent, anyTime, mainToClaim, questBook, DAILY, dailyOf, dailyNote } from '../core/quests.js';
import * as FAM from '../core/family.js';
import * as SAGA from '../core/saga.js';
import { questExp } from '../core/progress.js';
import { gameBook } from '../core/gamebook.js';
import * as GB from './gamebook.js';
import { LAND } from '../core/regions/lands.js';
import { pageKey } from './pagekeys.js';

/** Who gives the daily lesson of a map: the keeper of a land (as in its "…'s lessons" quest), Sam on maps 1-3. */
const teacherOf = (land) => { const who = teacherName(land); return who === 'Sam' ? 'chú Sam' : who; };
// (25/12, turn 155) the header of a narrow book: a phone, and the book docked on the right inside a house (index.html, body.inroom); the icon stands above the name
const SLIM = '#journal header { gap:3px; } #journal header .mark { display:none; } #journal header .tab { flex:1 1 0; min-width:0; padding:3px 0; font-size:10.5px; letter-spacing:-.2px; } #journal header button:last-child { padding:3px 8px; } #journal header .tab i { display:block; margin:0; font-size:17px; line-height:20px; }';
const CSS = `
#jbtn { position:fixed; left:14px; top:calc(var(--hud, 140px) + 24px); z-index:25; font:800 14px system-ui, sans-serif; border:3px solid #b07a3c; border-radius:12px; background:#fff3d6; color:#4a2a10; padding:5px 10px; cursor:pointer; box-shadow:0 3px 0 rgba(74,42,16,.25); }
#jbtn.hidden, #journal.hidden, body.creating #jbtn { display:none; } #jbtn .dot { display:inline-block; min-width:18px; border-radius:9px; background:#e8443a; color:#fff; font-size:12px; margin-left:4px; text-align:center; }
#journal { position:fixed; inset:0; z-index:41; display:flex; align-items:center; justify-content:center; background:rgba(30,16,6,.5); }
#journal .book { container-type:inline-size; width:min(760px, calc(100vw - 24px)); max-height:calc(100vh - 30px); overflow:auto; background:linear-gradient(#fffaf0, #f6e6c4); border:6px solid #7a4a1a; border-radius:18px; padding:12px 16px; color:#3a2008; box-shadow:0 12px 36px rgba(0,0,0,.45); }
#journal header { position:sticky; top:-12px; z-index:2; display:flex; gap:6px; align-items:center; margin:-12px -16px 8px; padding:12px 16px 8px; background:#fffaf0; box-shadow:0 2px 0 rgba(122,74,26,.18); }
#journal header h2 { position:absolute; width:1px; height:1px; margin:0; overflow:hidden; clip-path:inset(50%); }
#journal header .tab { flex:1 1 auto; padding:5px 8px; white-space:nowrap; font-size:15px; } #journal header .tab i { font-style:normal; margin-right:4px; }
#journal button { font:inherit; font-weight:800; border:2px solid #7a4a1a; border-radius:9px; background:#ffd98a; padding:3px 10px; cursor:pointer; }
#journal button.tab.on { background:#7a4a1a; color:#fff; } #journal button:disabled { opacity:.45; cursor:default; }
#journal .q { display:grid; grid-template-columns:34px 1fr auto; gap:8px; align-items:center; background:#fff; border:2px solid #d9b98a; border-radius:12px; padding:8px 10px; margin:8px 0; }
#journal .q.cur { border-color:#e2a52f; background:#fff6d8; box-shadow:0 0 0 3px rgba(226,165,47,.25); } #journal .q.lock { opacity:.5; }
#journal .q .ic { font-size:24px; text-align:center; } #journal .q b { font-size:16px; } #journal .q .vi { font-size:13px; color:#6a4a20; }
#journal .q .rw { font-size:12px; font-weight:800; color:#9a6a00; } #journal .bar { height:8px; background:#eadcbc; border-radius:5px; margin-top:4px; overflow:hidden; } #journal .bar u { display:block; height:100%; background:#5fb84a; }
#journal h3 { margin:12px 0 0; font-size:16px; } #journal h3:first-of-type { margin-top:4px; } #journal .q.soon { opacity:.78; } #journal .q.gift { border-color:#5fb84a; background:#f2fbe9; } #journal button.take { background:#8fdc8a; border-color:#2a7a3a; color:#12361a; }
#journal button.fold { display:flex; gap:8px; align-items:center; width:100%; min-height:44px; margin:8px 0; padding:6px 12px; text-align:left; background:#f3e4c2; border:2px dashed #c9a76a; } #journal button.fold i { font-style:normal; } #journal button.fold:hover { background:#ffe9b0; }
#journal .note { font-size:13px; color:#6a4a20; margin:6px 0; }
@media (max-width:640px) { #journal .book, body.inroom #journal .book { width:calc(100vw - 24px); margin-right:0; padding:12px 10px; border-width:4px; } body.inroom #journal { justify-content:center; } #journal header { margin:-12px -10px 8px; padding:10px 6px 6px; } }
@media (max-width:640px) { ${SLIM} } @container (max-width:640px) { ${SLIM} } @container (min-width:440px) and (max-width:640px) { #journal header .tab { font-size:13px; letter-spacing:0; } }
@media (pointer:coarse) { #journal button { min-height:44px; } #journal header button:last-child { min-width:44px; } }
${GB.CSS}`;
/** The tabs: short names, so that all five stand in one line. */
const TABS = [['journey', '🧭', 'Hành trình'], ['main', '⭐', 'Nhiệm vụ'], ['daily', '📅', 'Hằng ngày'], ['games', '🎮', 'Trò chơi'], ['family', '⚓', 'Tàu']];

/** (26/12, turn 163) 'Ở Sa mạc cát vàng: ' for a quest left behind whose own line does not say where its giver is. */
const whereOf = (q) => { const m = /^(.+)_(?:own|read|lesson)$/.exec(q.id), l = m && LAND[m[1]]; return l ? `Ở ${l.vi}: ` : ''; };

export class Journal {
  /** api: { profile(), today(), claimMain(id), claimDaily(id), capped(): is she at the top level of the best land she has opened (then no EXP is paid) } */
  constructor(api) {
    this.api = api; this.tab = 'main'; this.fold = {};
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.btn = document.createElement('button'); this.btn.id = 'jbtn'; this.btn.className = 'hidden'; document.body.appendChild(this.btn);
    this.el = document.createElement('div'); this.el.id = 'journal'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.btn.onclick = () => this.show();
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) { if (e.target === this.el) this.close(); return; }
      if (b.dataset.a === 'close') return this.close();
      if (b.dataset.a === 'tab') this.tab = b.dataset.v;
      if (b.dataset.a === 'fold') this.fold[b.dataset.v] = !this.fold[b.dataset.v];
      if (b.dataset.a === 'main') this.api.claimMain(b.dataset.v);
      if (b.dataset.a === 'daily') this.api.claimDaily(b.dataset.v);
      if (b.dataset.a === 'ship') this.api.claimShip();
      if (b.dataset.a === 'closing') { this.close(); this.api.closing(); return; }      // (23/12, point 40) the closing talk once more
      if (b.dataset.a === 'wish') { const q = this.gamesShown().find((x) => x.id === b.dataset.v); if (q) this.close(); this.api.wish(q ? q.host : null, q ? q.en : ''); if (q) return; }      // (25/12, turn 155) the arrow to a host, or no arrow any more
      this.render();
    });
  }
  gamesShown() { const b = this.games; return b ? [...b.next, ...b.lands.flatMap((l) => l.rows)] : []; }
  get open() { return !this.el.classList.contains('hidden'); }
  show(tab) { if (tab) this.tab = tab; this.fold = {}; this.shown = null; this.el.classList.remove('hidden'); this.render(); }
  close() { this.el.classList.add('hidden'); if (this.api.onClose) this.api.onClose(); }
  key(code) { if (code === 'KeyN' && !this.open) { this.show(); return true; } if (this.open && (code === 'Escape' || code === 'KeyN' || code === 'KeyE')) { this.close(); return true; } if (this.open) pageKey(this.el.firstChild, code); return this.open; }
  /** The button under the HUD: how many rewards wait to be claimed. */
  sync() {
    const p = this.api.profile(); if (!p) { this.btn.classList.add('hidden'); return; }
    const day = this.api.today(), d = dailyOf(p, day), ready = mainToClaim(p).length + d.ids.filter((id) => !d.claimed[id] && (d.prog[id] || 0) >= DAILY.find((q) => q.id === id).need).length;
    const html = `📜<span class="t"> Nhiệm vụ (N)</span>${ready ? `<span class="dot">${ready}</span>` : ''}`; if (this.btn.innerHTML !== html) this.btn.innerHTML = html;
    this.btn.classList.remove('hidden'); if (this.open) this.render();
  }
  render() {
    const p = this.api.profile(), day = this.api.today(), first = mainCurrent(p), viOf = (q) => (q.now && !q.done(p) ? q.now(p) : q.vi);      // (23/12) a land's own story says the step she is at
    let body = '';
    if (this.tab === 'main') {
      const B = questBook(p, day), free = (q) => q === first || anyTime(p, q) || B.left.includes(q), reward = (q) => 'Thưởng: ' + [q.gold && `${q.gold} vàng`, q.exp && `${questExp(p.stats.level, q)} EXP`, q.unlock && `mở ${q.unlock}`].filter(Boolean).join(' · ');
      const row = (q, cls, ic, vi, right = '') => `<div class="q ${cls}"><span class="ic">${ic}</span><div><b>${q.en}</b>${vi ? `<div class="vi">${vi}</div>` : ''}<div class="rw">${reward(q)}</div></div><div>${right}</div></div>`;
      const fold = (id, n, text) => (n ? `<button class="fold" data-a="fold" data-v="${id}" aria-expanded="${!!this.fold[id]}"><i>${this.fold[id] ? '▾' : '▸'}</i>${text}</button>` : '');
      const show = this.fold.claim ? B.claim : B.claim.slice(0, 3), m = B.wait ? B.land : '';
      body = `<h3>⭐ Việc bây giờ</h3>${B.now ? row(B.now, 'cur', '⭐', viOf(B.now)) : '<div class="note">Con đã làm xong mọi nhiệm vụ chính. Giỏi quá!</div>'}`
        + (m ? `<div class="note">Hôm nay con học xong với ${teacherOf(m)} rồi (${B.wait}/3 buổi). Mai học tiếp nhé.</div>` : '')
        + (B.claim.length ? `<h3>🎁 Phần thưởng chờ con: ${B.claim.length}</h3>${show.map((q) => row(q, 'gift', '🎁', '', `<button class="take" data-a="main" data-v="${q.id}">Nhận thưởng</button>`)).join('')}${fold('claim', B.claim.length > 3, this.fold.claim ? 'Thu gọn' : `Còn ${B.claim.length - 3} phần thưởng nữa`)}` : '')
        + (B.next.length ? `<h3>Tiếp theo</h3>${B.next.map((q) => row(q, free(q) ? '' : 'soon', free(q) ? '⬜' : '🔒', (free(q) ? 'Con có thể làm việc này bất cứ lúc nào: ' : '') + viOf(q))).join('')}` : '')
        + fold('left', B.left.length, `🧭 Còn ${B.left.length} việc ở vùng đã qua, làm lúc nào cũng được`) + (this.fold.left ? B.left.map((q) => row(q, '', '⬜', whereOf(q) + viOf(q))).join('') : '')      // (26/12, turn 163)
        + fold('later', B.later.length, `🔒 Còn ${B.later.length} nhiệm vụ phía sau`) + (this.fold.later ? B.later.map((q) => row(q, free(q) ? '' : 'lock', free(q) ? '⬜' : '🔒', free(q) ? viOf(q) : '')).join('') : '')
        + fold('done', B.done.length, `✅ Đã xong ${B.done.length} nhiệm vụ`) + (this.fold.done ? B.done.map((q) => row(q, 'ok', '✅', q.vi, '<span class="rw">Đã nhận</span>')).join('') : '');
    } else if (this.tab === 'journey') {
      body = this.journeyHtml(p);
    } else if (this.tab === 'games') {
      this.games = gameBook(p, this.api.here ? this.api.here() : { region: p.region || 'village' }); body = GB.html(this.games, this.api.wished ? this.api.wished() : null);
    } else if (this.tab === 'family') {
      body = this.familyHtml(p, day);
    } else {
      const d = dailyOf(p, day);
      // (23/12, turn 149) everything there is today in one place (it was in four): the lesson, Mai's page and the guest pay as before, nothing is claimed here
      const land = MAPS.some((m) => m.id === p.region) ? p.region : 'village', who = teacherOf(land), today = [[(p.lessonDay || {})[land] === day, "Today's lesson", `Bài học hôm nay với ${who}: 5 từ và 1 trang ngữ pháp.`]];
      if (p.buddy && p.buddy.met && p.buddy.met.mai) today.push(storiesOver(p) ? [false, "Mai's stories", 'Con đã nghe hết các truyện của Mai.', '📖'] : [pageDue(p, day) < 0, "Mai's story page", 'Trang truyện hôm nay của Mai: gặp Mai (gần cổng vùng con đang ở) để nghe.']);
      if (todayGuest(p, day) || p.guestDay === day) today.push([p.guestDay === day, 'A guest at home', 'Hôm nay có khách tới nhà con: về nhà tiếp khách nhé.']);
      body = `<div class="note">${dailyNote(p, !!(this.api.capped && this.api.capped()))}</div>` + today.map(([ok, en, vi, ic]) => `<div class="q"><span class="ic">${ic || (ok ? '✅' : '⬜')}</span><div><b>${en}</b><div class="vi">${vi}</div></div><div class="rw">${ok ? 'Hôm nay xong rồi' : ''}</div></div>`).join('') + d.ids.map((id) => {
        const q = DAILY.find((x) => x.id === id), n = d.prog[id] || 0, ok = n >= q.need;
        return `<div class="q ${ok && !d.claimed[id] ? 'cur' : ''}"><span class="ic">${d.claimed[id] ? '✅' : ok ? '🎁' : '📅'}</span><div><b>${q.en}</b><div class="vi">${q.vi}</div><div class="bar"><u style="width:${Math.round(n / q.need * 100)}%"></u></div><div class="rw">${n}/${q.need}</div></div>
          <div>${d.claimed[id] ? '<span class="rw">Đã nhận</span>' : `<button data-a="daily" data-v="${id}" ${ok ? '' : 'disabled'}>Nhận thưởng</button>`}</div></div>`;
      }).join('');
    }
    const old = this.el.querySelector('.book'), top = old && this.shown === this.tab ? old.scrollTop : 0; this.shown = this.tab;      // drawn again while it is open: the page stays where she was reading
    this.el.innerHTML = `<div class="book"><header><span class="mark" style="font-size:26px">📜</span><h2>Sổ nhiệm vụ</h2>${TABS.map(([id, ic, vi]) => `<button class="tab ${this.tab === id ? 'on' : ''}" data-a="tab" data-v="${id}"><i>${ic}</i>${vi}</button>`).join('')}<button data-a="close" title="Đóng (Esc)">✕</button></header>${body}</div>`;
    this.el.firstChild.scrollTop = top; if (this.tab === 'games') { const page = this.el.firstChild; GB.paint(page, this.games, () => page.isConnected && this.open); }
  }
  /** (19/11, the backbone story) the Journey card: the goal, the rank, the ten lands and the compass pieces found. */
  journeyHtml(p) {
    const rank = SAGA.rankOf(p), r = SAGA.RANKS[rank], got = SAGA.pieces(p), atLand = (() => { const g = p.gates || {}, f = p.flags; return f.boss12 && g[65] ? 12 : f.boss11 && g[60] ? 11 : f.boss10 && g[55] ? 10 : f.boss9 && g[50] ? 9 : f.boss8 && g[45] ? 8 : f.boss7 && g[35] ? 7 : f.boss6 && g[30] ? 6 : f.boss5 && g[25] ? 5 : f.boss2 && g[20] ? 4 : g[10] && f.forest_open ? 3 : f.map2 ? 2 : 1; })();      // (26/11) the forest is land 3
    const ring = Array.from({ length: SAGA.LANDS.length }, (_, i) => `<span title="Mảnh ${i + 1}" style="display:inline-block;width:30px;height:30px;line-height:30px;margin:2px;border-radius:50%;text-align:center;font-weight:800;${got.includes(i + 1) ? 'background:#ffcf3a;box-shadow:0 0 8px #ffa800;color:#5a3a00' : 'background:#d9cbb0;color:#8a7a60'}">${i + 1}</span>`).join('');
    return `<div class="note"><b>Mục tiêu:</b> Chúa tể Im Lặng (Lord Hush) đã đập vỡ La Bàn Ngôn Từ thành 12 mảnh, giấu ở 12 vùng đất. Tìm đủ 12 mảnh, tới Lâu đài Ngôi Sao ở Vương quốc mộng mơ và trả lại tiếng nói cho cả vương quốc!</div>
      <div class="q cur"><span class="ic">${r.icon}</span><div><b>${p.name} · ${r.en} Word Keeper</b><div class="vi">Hạng: ${r.vi}${rank > 1 ? ` (+${SAGA.rankAtk(p)} công, +${SAGA.rankHp(p)} máu)` : ''}${rank < SAGA.RANKS.length - 1 ? ` · hạng sau: ${SAGA.RANKS[rank + 1].en} (${SAGA.RANKS[rank + 1].vi})` : ''}</div></div><div></div></div>
      <div class="q"><span class="ic">🧭</span><div><b>Language Compass: ${got.length}/${SAGA.LANDS.length}</b><div>${ring}</div><div class="vi">Mảnh đã tìm được đặt trên bệ La Bàn trong nhà của con.</div></div><div></div></div>
      <div class="q cur"><span class="ic">➡️</span><div><b>Next step · Việc tiếp theo</b><div class="vi">${SAGA.nextGoal(p)}</div></div><div></div></div>
      ${p.flags.closing ? '<div class="q cur"><span class="ic">💛</span><div><b>What everybody said to you</b><div class="vi">Nghe lại lời cảm ơn của mười hai vùng đất và của Hugh.</div></div><div><button data-a="closing">Nghe lại</button></div></div>' : ''}
      <h3 style="margin:10px 0 2px">Twelve lands · 12 vùng đất</h3>
      ${SAGA.LANDS.map((l) => { const done = l.piece && p.flags[l.piece], here = l.map === atLand, open = l.map <= atLand;
        return `<div class="q ${here ? 'cur' : ''} ${open ? '' : 'lock'}"><span class="ic">${done ? '🧭' : here ? '📍' : open ? '🗺' : '🔒'}</span><div><b>Map ${l.map}: ${l.en}</b><div class="vi">${l.vi}${l.guard ? ` · giữ mảnh: ${l.guard}` : ''}${!l.piece ? ' · đang xây' : ''}</div></div><div class="rw">${done ? 'Đã có mảnh' : ''}</div></div>`; }).join('')}`;
  }
  /** The family ship, this week's board and the parents' weekly report (19/11). */
  familyHtml(p, day) {
    const store = this.api.store(), profiles = store.profiles || [], f = FAM.fam(store); FAM.roll(store, day, profiles);
    const lvl = FAM.shipLevel(f.pts), nm = FAM.SHIP_NAMES[lvl], next = FAM.nextNeed(f.pts), from = FAM.SHIP[lvl], pc = next ? Math.round((f.pts - from) / (next - from) * 100) : 100, pend = FAM.pending(store, p);
    const rep = FAM.weekReport(store, profiles), champ = FAM.champion(f.scores, profiles), top = Math.max(1, ...rep.map((r) => r.pts));
    const last = f.last ? `Tuần trước: ${f.last.champ ? '👑 ' + ((profiles.find((x) => x.id === f.last.champ) || {}).name || '?') : 'hòa'}.` : '';
    return `<div class="note"><b>⚓ Tàu gia đình.</b> Cả hai bé chơi chung một con tàu: mỗi việc làm (trả lời đúng, đánh quái, mở rương, chơi trò, câu cá…) đều góp điểm. Tàu lên cấp thì <b>mỗi bé</b> được thưởng vàng.</div>
      <div class="q cur"><span class="ic">🚢</span><div><b>Cấp ${lvl + 1}: ${nm.en} · ${nm.vi}</b><div class="bar"><u style="width:${pc}%"></u></div><div class="rw">${f.pts} điểm${next ? ` · còn ${next - f.pts} điểm để lên ${FAM.SHIP_NAMES[lvl + 1].en}` : ' · tàu lớn nhất!'}</div></div>
        <div>${pend.levels.length ? `<button data-a="ship">Nhận ${pend.gold} vàng</button>` : '<span class="rw">Đã nhận hết</span>'}</div></div>
      <h3 style="margin:10px 0 2px">Bảng xếp hạng tuần này ${last ? '· ' + last : ''}</h3>
      ${rep.map((r) => `<div class="q ${r.id === p.id ? 'cur' : ''}"><span class="ic">${r.id === champ ? '👑' : '🏅'}</span><div><b>${r.name}</b> (lớp ${r.grade})<div class="bar"><u style="width:${Math.round(r.pts / top * 100)}%"></u></div></div><div class="rw">${r.pts} điểm</div></div>`).join('') || '<div class="note">Chưa có người chơi.</div>'}
      <h3 style="margin:10px 0 2px">Báo cáo tuần cho phụ huynh</h3>
      <div class="note">${rep.map((r) => `<b>${r.name}</b>: ${r.tries} câu hỏi, đúng ${r.right} (${r.pct}%), gặp ${r.words} từ mới, ${r.pts} điểm.`).join('<br>')}</div>`;
  }
}
