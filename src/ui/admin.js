// Admin panel (18/11: "an admin account, password 321, to go everywhere and check every quest").
// Only a profile marked admin sees the 🛠 button (and F2). From here a grown-up can jump to any place of any map,
// set the level, add gold, unlock everything, move the village story to any step, reset the forest quest, hunts and
// daily game limits, change the grade, and turn on "no damage". The password only keeps children from opening it
// by accident: it is not real security (anyone can read the game's files).
import * as SK from '../core/skills.js';
import * as Save from '../core/save.js';
import * as Playtime from '../core/playtime.js';
import * as Weekly from '../core/weekly.js';
import { today as dayNumber } from '../core/review.js';
import { ITEMS, bag, giveLoot } from '../core/rules.js';
export const ADMIN_PASS = '321';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STEPS = [['arrive', 'Gặp Tom lần đầu'], ['letter_find', 'Tìm bức thư'], ['letter_return', 'Mang thư về'], ['jars', 'Hũ chữ của Ben'], ['tom_bridge', 'Tom báo cầu gãy'],
  ['bridge', 'Gặp Sam ở cầu'], ['gather', 'Tìm dây, gỗ, rìu'], ['plan', 'Pip đọc kế hoạch'], ['open', 'Báo Tom (mở rừng)'], ['done', 'Xong Chương I']];
const CSS = `
#admin { position:fixed; right:14px; top:300px; z-index:45; width:min(420px, calc(100vw - 28px)); max-height:calc(100vh - 320px); overflow:auto; background:#1f2a36; color:#eaf2ff;
  border:3px solid #6a8ab0; border-radius:14px; padding:10px 12px; font:13px/1.35 system-ui, sans-serif; box-shadow:0 8px 24px rgba(0,0,0,.4); }
#admin.hidden, #adminbtn.hidden { display:none; }
#admin h3 { margin:2px 0 6px; font-size:15px; } #admin h4 { margin:10px 0 4px; font-size:13px; color:#9cc4ff; }
#admin button, #admin select, #admin input { font:inherit; border:1px solid #6a8ab0; border-radius:7px; background:#2c3d52; color:#fff; padding:3px 7px; margin:2px 2px 2px 0; cursor:pointer; }
#admin button:hover { background:#3d5674; } #admin .row { display:flex; flex-wrap:wrap; align-items:center; gap:2px; }
#adminbtn { position:fixed; right:14px; top:260px; z-index:44; font:700 14px system-ui; border:2px solid #6a8ab0; border-radius:10px; background:#1f2a36; color:#fff; padding:5px 10px; cursor:pointer; }
`;

export class AdminPanel {
  /** api: { profile(), places() -> [{region, name, x, z}], go(region, x, z), unlockAll(), setStep(step), resetForest(), setGrade(g),
   *         setLevel(n), addGold(n), changed(), toast(t) } */
  constructor(api) {
    this.api = api;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.btn = document.createElement('button'); this.btn.id = 'adminbtn'; this.btn.className = 'hidden'; this.btn.textContent = '🛠 Admin (F2)'; document.body.appendChild(this.btn);
    this.el = document.createElement('div'); this.el.id = 'admin'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.btn.onclick = () => this.toggle();
    this.el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) this.act(b.dataset.a, b.dataset.v); });
  }
  /** Shows the button only for the admin profile. */
  sync() { const p = this.api.profile(); const on = !!(p && p.admin); this.btn.classList.toggle('hidden', !on); if (!on) this.el.classList.add('hidden'); }
  toggle() { const p = this.api.profile(); if (!p || !p.admin) return; this.el.classList.toggle('hidden'); if (!this.el.classList.contains('hidden')) this.render(); }
  key(code) { if (code === 'F2') { this.toggle(); return true; } return false; }
  render() {
    const p = this.api.profile(), places = this.api.places(), by = {};
    for (const pl of places) (by[pl.region] = by[pl.region] || []).push(pl);
    const step = (p.quests.village && p.quests.village.step) || 'arrive';
    this.el.innerHTML = `<h3>🛠 Quản trị · ${p.name} · lớp ${p.grade} · cấp ${p.stats.level} · ${p.stats.gold} vàng <button data-a="close" style="float:right">✕</button></h3>
      <h4>Nhân vật</h4><div class="row">Cấp: <input id="adlv" type="number" min="1" max="70" value="${p.stats.level}" style="width:60px"><button data-a="level">Đặt cấp</button>
        <button data-a="gold" data-v="1000">+1000 vàng</button><button data-a="heal">Hồi đầy máu</button>
        <button data-a="god">${p.god ? '✔ ' : ''}Không mất máu</button></div>
      <div class="row"><button data-a="magic">Học đủ phép (hệ đang chọn) + gán ô 1–3</button><button data-a="mp">Đầy mana</button><button data-a="potions">+10 bình máu/mana (túi V)</button><button data-a="loot">Nhận hết đồ hiếm</button></div>
      <div class="row">Lớp: ${[6, 7, 8, 9].map((g) => `<button data-a="grade" data-v="${g}">${g === p.grade ? '✔ ' : ''}Lớp ${g}</button>`).join('')}</div>
      <h4>🏠 Vào nhà từng người chơi (toàn quyền: sơn, mua, nâng cấp, gỡ đồ, bày trí, không tốn vàng của bé)</h4><div class="row">${(this.api.profiles ? this.api.profiles() : []).filter((o) => !o.admin).map((o) => `<button data-a="visit" data-v="${o.id}">🏠 ${o.name} (lớp ${o.grade}, ${o.stats.gold} vàng)</button>`).join('') || 'Chưa có người chơi nào.'}</div>
      <h4>🗑 Xoá người chơi (xoá luôn nhà, đồ và tiến độ của bé đó)</h4><div class="row">${(this.api.profiles ? this.api.profiles() : []).filter((o) => !o.admin).map((o) => `<button data-a="del" data-v="${o.id}" style="${this.armedDel === o.id ? 'background:#8a2a22' : ''}">${this.armedDel === o.id ? 'Chắc chắn xoá ' : 'Xoá '}${o.name}</button>`).join('') || '<small>Chưa có bé nào.</small>'}</div>
      ${this.errorRow()}
      ${this.weekRows()}
      ${this.timeRows()}
      ${this.backupRows()}
      ${this.onlineRows()}
      <h4>Mở khóa</h4><div class="row"><button data-a="unlock">Mở hết (rừng, cầu, Map 2, boss, cổng Cú Mèo)</button><button data-a="limits">Xóa giới hạn mini game hôm nay</button>
        <button data-a="daily">Mở lại rương + bong bóng hôm nay</button></div>
      <h4>Nhiệm vụ làng (Chương I)</h4><div class="row">${STEPS.map(([k, t]) => `<button data-a="step" data-v="${k}">${k === step ? '✔ ' : ''}${t}</button>`).join('')}</div>
      <div class="row"><button data-a="forest">Làm lại nhiệm vụ pha lê Rừng Ký Ức</button><button data-a="hunts">Làm lại 3 bảng săn quái</button></div>
      ${Object.entries(by).map(([r, list]) => `<h4>Đi tới · ${r === 'village' ? 'Làng Khởi Đầu (Map 1)' : r === 'forest' ? 'Rừng Ký Ức' : r === 'harbor' ? 'Cảng Mặt Trời (Map 2)' : r}</h4><div class="row">${list.map((pl, i) => `<button data-a="go" data-v="${r}|${i}">${pl.name}</button>`).join('')}</div>`).join('')}`;
    this.list = by;
  }
  /** (25/12, turn 155) One line when the game itself went wrong in the last two weeks: main.js keeps the last twenty different errors in this browser
   *  for good, so older ones (mended long ago) are left out here. */
  errorRow() {
    try {
      const list = JSON.parse(localStorage.getItem('eq_errors_v1') || '[]'), times = (Array.isArray(list) ? list : []).map((x) => Number(x && x.at) || 0).filter((x) => x > Date.now() - 14 * 864e5); if (!times.length) return '';
      const d = new Date(Math.max(...times)), two = (x) => String(x).padStart(2, '0');
      return `<div class="row" style="color:#ffd28a">⚠ Lỗi gần đây của game: ${times.length} (mới nhất ${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}). Bấm F1 rồi "💾 Xuất file" và gửi cho Claude.</div>`;
    } catch { return ''; }
  }
  /** (13/12, turn 115) "Tuần này của con": one child's last seven days for the parent (core/weekly.js): minutes, answers, words, the ten
   *  words missed most, and what to do. One button a child; the panel is narrow, so everything is short lines. */
  weekRows() {
    const kids = (this.api.profiles ? this.api.profiles() : []).filter((o) => !o.admin), head = '<h4>📅 Tuần này của con (7 ngày gần nhất)</h4>';
    if (!kids.length) return head + '<div class="row"><small>Chưa có bé nào.</small></div>';
    let out = head + `<div class="row">${kids.map((o) => `<button data-a="week" data-v="${esc(o.id)}" style="${this.weekOpen === o.id ? 'background:#2a5a8a' : ''}">📅 ${esc(o.name)}</button>`).join('')}</div>`;
    const o = kids.find((k) => k.id === this.weekOpen); if (!o) return out + '<div class="row" style="color:#9cc4ff">Bấm tên một bé để xem tuần của bé đó.</div>';
    const r = Weekly.weekReport(o, Playtime.dayKey(), dayNumber()), t = r.total, vi = (id) => (this.api.wordVi ? this.api.wordVi(id, o) : '');
    const day = (d) => `<div>${d.label}: ${d.minutes || d.asked ? `<b>${d.minutes} phút</b>${d.asked ? ` · ${d.asked} câu${d.gAsked ? ` (mini game ${d.gAsked})` : ''}, đúng ${d.right}` : ''}${d.lessons ? ' · 📘 bài' : ''}` : '<span style="opacity:.55">không chơi</span>'}</div>`;
    out += `<div class="adweek" style="margin:4px 0 8px;padding:6px 8px;border:1px solid #6a8ab0;border-radius:8px;background:#253445">
      <div><b>${esc(o.name)}</b> <small>(lớp ${o.grade} · cấp ${o.stats.level} · đang học Unit ${Save.unitOf(o)})</small></div>
      <div>Chơi <b>${t.played}/7 ngày</b>, ${t.minutes} phút; với tiếng Anh ${t.english} phút${t.minutes ? ` (${t.share} %)` : ''} · bài học hằng ngày: <b>${t.lessons}</b></div>
      <div>📘 ${t.mixed ? 'Bài học, rương, câu hỏi trước khi vào trò… (những ngày trước bản cập nhật 25/12 gồm cả mini game)' : 'Bài học, rương, Cú Mèo, câu hỏi trước khi vào trò'}: <b>${t.lAsked}</b> câu${t.lAsked ? `, đúng ${t.lRight} (<b>${t.lPct} %</b>)` : ''}${t.typed ? ` · gõ từ đúng ngay ${t.typedRight}/${t.typed}` : ''}${t.built ? ` · xếp câu đúng ${t.builtRight}/${t.built}` : ''}</div>
      <div>🎮 Mini game có câu tiếng Anh${t.mixed ? ' (đếm từ bản cập nhật 25/12)' : ''}: <b>${t.visits}</b> lượt${t.gAsked ? `, ${t.gAsked} câu, đúng ${t.gRight} (<b>${t.gPct} %</b>)` : ''}${t.stars || r.games.stars ? ` · sao: ${t.stars ? `thêm <b>${t.stars}</b>, ` : ''}có tất cả ${r.games.stars}` : ''}</div>
      ${r.games.stuck.length ? `<div>Đang vướng: ${r.games.stuck.slice(0, 3).map((s) => `<b>${esc(s.name)}</b> ${s.tries > 1 ? `${s.tries} lượt liền chưa đạt đích (đang mở tới màn ${s.level})` : `đã chơi màn ${s.level}, chưa có sao`}`).join(' · ')}</div>` : ''}
      <div>Từ vựng: đã gặp ${r.count.met} · mới trong tuần ${r.count.fresh} · đã vững <b>${r.count.firm}</b> · tới hạn ôn ${r.count.due}</div>
      <div style="margin-top:4px;color:#9cc4ff">Từng ngày (📘 bài: có học bài hằng ngày)</div>${r.days.map(day).join('')}
      <div style="margin-top:4px;color:#9cc4ff">Từ sai nhiều nhất (còn chưa vững)</div><div>${r.hard.length ? r.hard.map((h) => `<b>${esc(h.word)}</b>${vi(h.id) ? ` (${esc(vi(h.id))})` : ''} sai ${h.wrong}`).join(' · ') : 'Chưa có từ nào sai.'}</div>
      ${r.lines.length ? `<div style="margin-top:4px;color:#9cc4ff">Câu con bấm "Chưa hiểu" (mới nhất ở trên)</div>${r.lines.map((x) => `<div>• ${esc(x.length > 140 ? x.slice(0, 137).replace(/\s+\S*$/, '') + ' …' : x)}</div>`).join('')}` : ''}
      <div style="margin-top:4px;color:#9cc4ff">Nên làm</div>${r.advice.map((a) => `<div>• ${esc(a)}</div>`).join('')}
      <small>Số câu, gõ từ, xếp câu và "mới trong tuần" đếm từ bản cập nhật ngày 13/12; phút chơi đếm từ 02/12; lượt và câu trong mini game tách riêng từ bản cập nhật 25/12. Trong mini game bé được thử và sai, nên tỉ lệ đúng thấp hơn bài học là bình thường.</small></div>`;
    return out;
  }
  /** (02/12, review step 4.1) How each child's time was really spent, today and over the last seven days (core/playtime.js). */
  timeRows() {
    const kids = (this.api.profiles ? this.api.profiles() : []).filter((o) => !o.admin), today = Playtime.dayKey(), ICON = { learn: '❓ trả lời', read: '📖 đọc', fight: '⚔ đánh quái', game: '🎮 mini game', home: '🏠 trong nhà', walk: '🚶 đi lại' };
    // the panel is narrow: two lines of words for a child, not a wide table
    const line = (name, r) => `<div><b>${name}:</b> ${r.total} phút${r.total ? ` · <b>tiếng Anh ${r.learn} %</b><br><small>${Playtime.KINDS.map((k) => `${ICON[k]} ${r.minutes[k]}`).join(' · ')}</small>` : ''}</div>`;
    const rows = kids.map((o) => { const r = Playtime.report(o, today); return `<div class="kid" style="margin:6px 0"><b>${o.name}</b> <small>(lớp ${o.grade} · cấp ${o.stats.level})</small>${line('Hôm nay', r.today)}${line(`7 ngày, ${r.days} ngày có chơi`, r.week)}</div>`; }).join('');
    return `<h4>⏱ Thời gian chơi thật của từng bé (phút; không tính lúc bé rời máy quá ${Playtime.IDLE_AFTER} giây)</h4><div class="adtime">${rows || '<small>Chưa có bé nào.</small>'}</div><small>"Tiếng Anh" = (trả lời câu hỏi + đọc lời thoại) / tổng; mục tiêu của game là khoảng 30 %. Bảng đếm từ bản cập nhật ngày 02/12.</small>`;
  }
  /** (27/11, turn 73) The daily copies of the save (desktop app): pick a day, see the children in it, take one child back. */
  backupRows() {
    const head = '<h4>💾 Khôi phục bản sao lưu (lấy lại tiến độ của MỘT bé từ một ngày trước; các bé khác giữ nguyên)</h4>';
    const names = this.api.backups ? this.api.backups() : null;
    if (!names) return head + '<div class="row" style="color:#9cc4ff">Chỉ có ở bản cài trên Windows (.exe): game tự giữ bản sao mỗi ngày trong Documents\\EnglishQuest\\backups.</div>';
    if (!names.length) return head + '<div class="row" style="color:#9cc4ff">Chưa có bản sao lưu nào (bản sao đầu tiên được ghi sau lần lưu đầu tiên).</div>';
    let out = head + `<div class="row">${names.slice(0, 34).map((n) => `<button data-a="bk-open" data-v="${esc(n)}" style="${this.bkOpen === n ? 'background:#2a5a8a' : ''}">${esc(Save.backupLabel(n))}</button>`).join('')}</div>`;
    if (!this.bkOpen || !names.includes(this.bkOpen)) return out + '<div class="row" style="color:#9cc4ff">Bấm một ngày để xem trong bản sao đó có những bé nào.</div>';
    const kids = Save.backupInfo(this.api.backupRead(this.bkOpen)), now = this.api.profiles ? this.api.profiles() : [];
    if (!kids) return out + '<div class="row" style="color:#ffb0a0">Không đọc được bản sao này (file hỏng hoặc do bản game mới hơn ghi).</div>';
    if (!kids.length) return out + '<div class="row" style="color:#9cc4ff">Bản sao này chưa có bé nào.</div>';
    for (const k of kids) { const cur = now.find((o) => o.id === k.id), armed = this.armedBk === k.id;
      out += `<div class="row"><b>${esc(k.name)}</b> · lớp ${k.grade} · cấp ${k.level} · ${k.gold} vàng · ${k.words} từ đã học
        <small style="color:#9cc4ff">(${cur ? `trong game hiện nay: cấp ${cur.stats.level} · ${cur.stats.gold} vàng · ${Object.keys(cur.words || {}).length} từ` : 'hiện không có trong game: khôi phục sẽ thêm bé lại'})</small>
        <button data-a="bk-restore" data-v="${esc(k.id)}" style="${armed ? 'background:#8a2a22' : ''}">${armed ? `Chắc chắn: đưa ${esc(k.name)} về bản này` : `Khôi phục ${esc(k.name)}`}</button></div>`; }
    return out;
  }
  /** (27/11, turn 69) Playing together through the room server: on or off on this machine, and the server's address. */
  onlineRows() {
    const o = this.api.online ? this.api.online.get() : null; if (!o) return '';
    return `<h4>👫 Chơi chung qua mạng (máy chủ phòng)</h4><div class="row"><button data-a="net-off">${o.off ? 'Đang TẮT trên máy này · bấm để bật' : '✔ Đang bật · bấm để tắt trên máy này'}</button></div>
      <div class="row">Địa chỉ máy chủ: <input id="adsrv" type="text" value="${esc(o.own)}" placeholder="${esc(o.file || 'https://english-quest-room.….workers.dev')}" style="width:250px;cursor:text"><button data-a="net-save">Lưu</button></div>
      <div class="row" style="color:#9cc4ff">${o.file ? 'Để trống = dùng địa chỉ có sẵn trong game: ' + esc(o.file) : 'Game chưa có địa chỉ sẵn: dán địa chỉ máy chủ phòng vào ô trên.'}</div>`;
  }
  act(a, v) {
    if (a === 'net-off' && this.api.online) { const o = this.api.online.get(); this.api.online.set({ off: !o.off }); this.api.toast(o.off ? 'Chơi chung: bật' : 'Chơi chung: tắt trên máy này'); this.render(); return; }
    if (a === 'net-save' && this.api.online) { const t = String(this.el.querySelector('#adsrv').value || '').trim(); if (t && !/^(https?|wss?):\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(t)) { this.api.toast('Địa chỉ phải có dạng https://tên.workers.dev'); return; } this.api.online.set({ own: t }); this.api.toast(t ? 'Đã lưu địa chỉ máy chủ phòng' : 'Dùng địa chỉ có sẵn trong game'); this.render(); return; }
    if (a === 'week') { this.weekOpen = this.weekOpen === v ? null : v; this.render(); return; }
    if (a === 'bk-open') { this.bkOpen = this.bkOpen === v ? null : v; this.armedBk = null; this.render(); return; }
    if (a === 'bk-restore' && this.api.restore) {
      const k = (Save.backupInfo(this.api.backupRead(this.bkOpen)) || []).find((x) => x.id === v); if (!k) return;
      if (this.armedBk !== v) { this.armedBk = v; this.api.toast(`Bấm lần nữa để thay tiến độ hiện nay của ${k.name} bằng bản "${Save.backupLabel(this.bkOpen)}"`); this.render(); return; }
      this.armedBk = null;
      try { this.api.restore(this.bkOpen, v); this.api.toast(`Đã khôi phục ${k.name} (cấp ${k.level}). Bản lưu ngay trước đó được giữ lại trong danh sách.`); } catch (e) { this.api.toast('Không khôi phục được: ' + e.message); }
      this.render(); return; }
    const p = this.api.profile(), api = this.api;
    if (a === 'close') { this.el.classList.add('hidden'); return; }
    if (a === 'visit') { const o = (api.profiles ? api.profiles() : []).find((x) => x.id === v); if (o && api.visitHome) { this.el.classList.add('hidden'); api.visitHome(o); } return; }
    if (a === 'del') { const o = (api.profiles ? api.profiles() : []).find((x) => x.id === v); if (!o || o.admin) return; if (this.armedDel !== v) { this.armedDel = v; api.toast(`Bấm "Xoá" thêm lần nữa để xoá ${o.name} và cả nhà của bé`); this.render(); return; } this.armedDel = null; if (api.deleteProfile) api.deleteProfile(v); api.toast(`Đã xoá ${o.name} cùng nhà của bé`); this.render(); return; }
    if (a === 'level') { const n = Math.max(1, Math.min(70, Number(this.el.querySelector('#adlv').value) || 1)); api.setLevel(n); api.toast(`Cấp ${n}`); }
    if (a === 'gold') { api.addGold(Number(v)); }
    if (a === 'heal') { p.stats.hp = undefined; api.toast('Đầy máu'); }
    if (a === 'magic') { const m = SK.magic(p); if (!m.el) SK.chooseEl(p, 'fire'); for (const n of SK.TREE[m.el]) m.ranks[n.id] = SK.MAX_RANK; SK.spellsOf(m.el).forEach((n, i) => SK.assign(p, i, n.id)); m.mp = null; api.toast(`Đã học đủ phép hệ ${SK.ELEMENTS[m.el].vi}: phím 1–3; T mở bảng để đổi hệ`); }      // (21/11) one element
    if (a === 'mp') { SK.magic(p).mp = null; api.toast('Đầy mana'); }
    if (a === 'potions') { const P = bag(p).pantry || (bag(p).pantry = {}); for (const id of ['hp_s', 'hp_m', 'hp_l', 'mp_s', 'mp_m', 'mp_l']) P[id] = (P[id] || 0) + 10; api.toast('+10 mỗi loại bình (mở túi V)'); }
    if (a === 'loot') { for (const [id, it] of Object.entries(ITEMS)) if (it.rare) giveLoot(p, id); api.toast('Đã nhận đồ hiếm (mở túi V)'); }
    if (a === 'god') { p.god = !p.god; api.toast(p.god ? 'Không mất máu: bật' : 'Không mất máu: tắt'); }
    if (a === 'grade') { api.setGrade(Number(v)); return; }
    if (a === 'unlock') { api.unlockAll(); api.toast('Đã mở hết'); }
    if (a === 'limits') { delete p.plays; api.toast('Mini game được thưởng đầy đủ lại'); }
    if (a === 'daily') { p.chests = {}; p.spots = {}; api.toast('Rương và bong bóng chữ mở lại'); }
    if (a === 'step') { api.setStep(v); api.toast('Nhiệm vụ làng: ' + (STEPS.find((s) => s[0] === v) || [, v])[1]); }
    if (a === 'forest') { api.resetForest(); api.toast('Nhiệm vụ pha lê làm lại từ đầu'); }
    if (a === 'hunts') { delete p.hunt; delete p.hunt2; delete p.hunt3; api.toast('Bảng săn quái làm lại'); }
    if (a === 'go') { const [r, i] = v.split('|'), pl = this.list[r][Number(i)]; api.go(pl.region, pl.x, pl.z); }
    api.changed(); this.render();
  }
}
