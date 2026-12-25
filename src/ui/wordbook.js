// (25/12, turn 158) The word book (key B, the 📖 button, Professor Finn). It was a row of 26 cards behind one another: no Unit could be picked, no word looked up, no way back.
// Now a real book: a tab for each of the twelve Units, the list of its words with a mark (known, learning, new, to look at again), a search in English and Vietnamese, and for
// every word a card with its sound, its meaning and a sentence. Wide screens show list and card side by side; a phone shows the list, then the card.
// 'Che nghĩa' covers the Vietnamese, so that a child can ask herself before a test: say the meaning, then look (nothing is counted).
// It only shows: the review rows of the child are read, never written (core/wordbook.js).
import { wordsOf, countOf, filtered, FILTERS, search, extras, sentenceOf } from '../core/wordbook.js';
import { speak, noEnglishVoice } from './speech.js';
import { pageKey } from './pagekeys.js';

const CSS = `
#wordwin { position:fixed; inset:0; z-index:42; display:flex; align-items:center; justify-content:center; background:rgba(16,30,48,.55); color:#1c3146; }
#wordwin.hidden, #wordwin .hidden { display:none; }
#wordwin .bk { display:flex; flex-direction:column; box-sizing:border-box; width:min(980px, calc(100vw - 24px)); height:min(660px, calc(100vh - 24px)); background:linear-gradient(#fbfdff,#e6f0fb); border:6px solid #2f63a0; border-radius:18px; padding:10px 14px 12px; box-shadow:0 12px 36px rgba(0,0,0,.45); }
#wordwin header { display:flex; align-items:center; gap:10px; } #wordwin h2 { margin:0; font-size:21px; white-space:nowrap; }
#wordwin .find { flex:1; min-width:0; display:flex; justify-content:flex-end; position:relative; } #wordwin .find input { font:600 16px system-ui, sans-serif; box-sizing:border-box; width:min(330px, 100%); min-height:40px; padding:5px 12px; border:2px solid #7aa6d8; border-radius:20px; background:#fff; color:#1c3146; }
#wordwin button { font:inherit; font-weight:800; border:2px solid #2f63a0; border-radius:10px; background:#dcebff; padding:4px 11px; cursor:pointer; color:#1c3146; } #wordwin button:disabled { opacity:.45; cursor:default; }
#wordwin button.on { background:#2f63a0; color:#fff; } #wordwin .x { min-width:44px; min-height:40px; }
#wordwin .units { display:flex; gap:5px; margin:8px 0 4px; overflow-x:auto; scrollbar-width:thin; flex:none; padding-bottom:3px; } #wordwin .units button { flex:1 0 58px; position:relative; padding:3px 4px 9px; font-size:14px; line-height:1.2; white-space:nowrap; }
#wordwin .units button small { display:block; font-size:11px; font-weight:700; opacity:.8; } #wordwin .units u { position:absolute; left:6px; right:6px; bottom:4px; height:4px; border-radius:2px; background:rgba(47,99,160,.22); overflow:hidden; } #wordwin .units u i { display:block; height:100%; background:#45a84f; } #wordwin .units .on u { background:rgba(255,255,255,.4); } #wordwin .units .on u i { background:#a6f0a0; }
#wordwin .units .here { border:3px solid #f0a020; padding:2px 3px 8px; }      /* the Unit of this land */
#wordwin .cols { flex:1; min-height:0; display:grid; grid-template-columns:minmax(0, 1.2fr) minmax(0, 1fr); gap:12px; }
#wordwin .left { display:flex; flex-direction:column; min-height:0; } #wordwin .tit { font-size:15px; font-weight:800; margin:2px 0 4px; } #wordwin .tit small { font-weight:600; color:#4a6480; }
#wordwin .flt { display:flex; flex-wrap:wrap; gap:5px; margin-bottom:6px; } #wordwin .flt button { font-size:13px; padding:3px 9px; border-radius:16px; min-height:32px; background:#fff; } #wordwin .flt button.on { background:#2f63a0; } #wordwin .flt button.hot:not(.on) { background:#fff0c4; border-color:#e0982a; }
#wordwin .list { flex:1; min-height:0; overflow:auto; background:#fff; border:2px solid #b4cdea; border-radius:12px; }
#wordwin .w { display:flex; align-items:stretch; border-bottom:1px solid #dbe7f4; } #wordwin .w > button { border:none; background:none; border-radius:0; text-align:left; } #wordwin .w .go { flex:1; min-width:0; min-height:44px; display:flex; align-items:center; gap:9px; padding:4px 8px 4px 10px; } #wordwin .w .go span { min-width:0; } #wordwin .w .go b { font-size:16px; overflow-wrap:anywhere; } #wordwin .w .go small { font-size:14px; font-weight:600; color:#4a6480; }
#wordwin .w .sp { width:46px; text-align:center; padding:0; font-size:17px; } #wordwin .w:hover { background:#eef6ff; } #wordwin .w.on { background:#d5e7ff; box-shadow:inset 5px 0 0 #2f63a0; }
#wordwin .flt .mk { display:inline-block; width:16px; height:16px; font-size:10px; line-height:16px; margin-right:4px; vertical-align:1px; }
#wordwin .cov { flex:none; min-height:40px; font-size:14px; white-space:nowrap; } #wordwin .dots { letter-spacing:3px; color:#9db2c8 !important; } #wordwin .card .see { min-height:44px; font-size:16px; background:#ffe9b0; border-color:#c98a2a; align-self:flex-start; margin-top:3px; }
#wordwin .mk { flex:none; width:22px; height:22px; border-radius:50%; font:900 13px/22px system-ui, sans-serif; text-align:center; font-style:normal; color:#fff; } #wordwin .mk.known { background:#3f9a48; } #wordwin .mk.learning { background:#2f86d8; } #wordwin .mk.new { background:#e2e9f1; color:#7d90a5; } #wordwin .mk.again { background:#e8871e; } #wordwin .mk.extra { background:#8a78b8; }
#wordwin .empty { padding:18px 14px; font-size:15px; text-align:center; color:#4a6480; }
#wordwin .card { display:flex; flex-direction:column; min-height:0; overflow:auto; background:#fff; border:2px solid #b4cdea; border-radius:14px; padding:10px 14px; }
#wordwin .card .pos { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:700; color:#4a6480; } #wordwin .card .pos span { flex:1; } #wordwin .card .back { display:none; }
#wordwin .card .big { font-size:36px; line-height:1.12; font-weight:900; color:#1f5aa0; margin:8px 0 2px; overflow-wrap:anywhere; } #wordwin .card .big.long { font-size:27px; } #wordwin .card .mean { font-size:21px; font-weight:800; color:#7a3e00; }
#wordwin .card .snd { display:flex; gap:8px; margin:9px 0; } #wordwin .card .snd button { min-height:44px; font-size:15px; }
#wordwin .card .ex { background:#f3f8ff; border-left:5px solid #7ab0ec; border-radius:8px; padding:7px 10px; font-size:17px; line-height:1.38; } #wordwin .card .ex b { color:#1f5aa0; border-bottom:3px solid #9cc4ff; } #wordwin .card .ex button { font-size:14px; padding:1px 9px; margin-left:6px; min-height:34px; }
#wordwin .card .st { display:flex; align-items:center; gap:7px; font-size:14px; margin-top:9px; } #wordwin .card .nav { display:flex; gap:8px; margin-top:auto; padding-top:10px; } #wordwin .card .nav button { flex:1; min-height:44px; font-size:16px; background:#ffe9b0; border-color:#c98a2a; }
#wordwin .mute { font-size:13px; color:#a03a1a; margin-top:6px; }
@media (min-width:761px) { #wordwin .flt { gap:4px; } #wordwin .flt button { padding:3px 6px; font-size:12.5px; } #wordwin .flt .mk { margin-right:2px; } }
@media (max-width:760px) {
  #wordwin .cov { min-width:44px; } #wordwin .cov span { display:none; } #wordwin .bk { width:calc(100vw - 10px); height:calc(100vh - 10px); height:calc(100dvh - 10px); padding:7px 8px; border-width:4px; } #wordwin h2 span { display:none; } #wordwin .units button { flex:0 0 54px; min-height:44px; }
  #wordwin .cols { display:block; position:relative; } #wordwin .left, #wordwin .card { position:absolute; inset:0; } #wordwin .bk:not(.one) .card, #wordwin .bk.one .left, #wordwin .bk.one .units { display:none; } #wordwin .card .back { display:block; }
}
@media (max-height:480px) { #wordwin .bk { height:calc(100vh - 8px); height:calc(100dvh - 8px); padding:4px 8px 6px; border-width:3px; } #wordwin h2 { font-size:17px; } #wordwin .units { margin:4px 0 2px; } #wordwin .tit { display:none; } #wordwin .flt { margin-bottom:4px; flex-wrap:nowrap; overflow-x:auto; } #wordwin .flt button { white-space:nowrap; }
  #wordwin .card { padding:5px 12px 6px; display:grid; grid-template-columns:1fr auto auto 1fr; grid-template-rows:repeat(6, auto) 1fr auto; column-gap:7px; } #wordwin .card > * { grid-column:1 / -1; } #wordwin .card .big { font-size:28px; margin:2px 0 0; } #wordwin .card .st { margin-top:5px; } #wordwin .card .ex { margin-top:5px; padding:4px 9px; }      /* a low screen: the two sounds and Trước / Sau share one row at the foot, so nothing lies behind it */
  #wordwin .card .snd, #wordwin .card .nav { display:contents; } #wordwin .card :is(.snd, .nav) button { grid-row:8; position:sticky; bottom:0; margin-top:5px; padding:4px 9px; font-size:15px; } #wordwin .card .nav button:first-child { grid-column:1; } #wordwin .card .snd button:first-child { grid-column:2; } #wordwin .card .snd button:last-child { grid-column:3; } #wordwin .card .nav button:last-child { grid-column:4; } }
body.fingers #wordwin :is(.flt button, .cov, .find input, .x, .card .ex button, .card .back) { min-height:44px; }`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MARK = { known: ['✔', 'Con đã thuộc từ này.'], learning: ['●', 'Con đang học từ này.'], new: ['–', 'Từ mới: con chưa được hỏi từ này.'], again: ['↻', 'Cần ôn lại.'], extra: ['+', 'Từ khác trong game, không nằm trong 12 Unit của lớp con.'] };
const mark = (w) => { const k = w.again ? 'again' : w.state; return `<i class="mk ${k}" title="${MARK[k][1]}">${MARK[k][0]}</i>`; };

export class WordBook {
  /** api: { profile(), units() (the 12 Unit files of the grade), unit() (the Unit of this land), today(), sfx(name) } */
  constructor(api) {
    this.api = api; this.unit = 0; this.filter = 'all'; this.q = ''; this.at = null; this.one = false; this.cover = false; this.seen = '';
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'wordwin'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.el.innerHTML = `<div class="bk"><header><h2>📖 Sổ từ <span>· Word book</span></h2><div class="find"><input type="search" id="wfind" placeholder="🔍 Tìm: school, trường…" aria-label="Tìm từ tiếng Anh hoặc tiếng Việt" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"></div><button class="cov" data-a="cover" title="Che nghĩa tiếng Việt để tự kiểm tra">🙈 <span>Che nghĩa</span></button><button class="x" data-a="close" title="Đóng (Esc)" aria-label="Đóng">✕</button></header><div class="units"></div><div class="cols"><div class="left"><div class="tit"></div><div class="flt"></div><div class="list"></div></div><div class="card"></div></div></div>`;
    this.$ = (q) => this.el.querySelector(q); this.input = this.$('#wfind');
    this.input.addEventListener('input', () => { this.q = this.input.value; this.one = false; this.at = null; this.draw(); this.$('.list').scrollTop = 0; });
    this.input.addEventListener('keydown', (e) => {      // the game does not get the keys of a field: Esc empties it and then lets go of it, Enter opens the first word found
      if (e.isComposing) return;
      if (e.key === 'Escape') { e.preventDefault(); if (this.q) this.clearFind(); else { this.input.blur(); this.key('Escape'); } }
      else if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); this.input.blur(); const l = this.list(); if (l.length && this.q) this.open1(l[0].id, true); }
    });
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) return this.close(); const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
      if (a === 'close') this.close();
      else if (a === 'unit') { this.unit = Number(v); this.filter = 'all'; this.at = null; this.one = false; this.q = this.input.value = ''; this.api.sfx('tick'); this.draw(); this.$('.list').scrollTop = 0; }
      else if (a === 'flt') { this.filter = v; this.at = null; this.api.sfx('tick'); this.draw(); this.$('.list').scrollTop = 0; }
      else if (a === 'word') this.open1(v, true);
      else if (a === 'say') speak(b.dataset.t, true, b.dataset.slow ? 0.55 : 0.8);
      else if (a === 'back') this.back();
      else if (a === 'step') this.step(Number(v));
      else if (a === 'clear') this.clearFind();
      else if (a === 'cover') { this.cover = !this.cover; this.seen = ''; this.api.sfx('tick'); this.draw(); b.blur(); }
      else if (a === 'see') { this.seen = this.at; this.api.sfx('tick'); this.draw(); }
    });
  }
  get open() { return !this.el.classList.contains('hidden'); }
  clearFind() { this.q = this.input.value = ''; this.at = null; this.one = false; this.draw(); }
  words(n) { const p = this.api.profile(); return wordsOf(this.api.units(), p.grade, n, p.words, this.api.today()); }
  /** The words of the list as it stands: the search over all Units, or this Unit through the filter. */
  list() { const p = this.api.profile(); if (this.q.trim()) { const found = search(this.api.units(), p.grade, this.q, p.words, this.api.today()); return [...found, ...extras(this.q, found)]; } return filtered(this.words(this.unit), this.filter); }
  show() { this.unit = this.api.unit(); this.filter = 'all'; this.q = this.input.value = ''; this.at = null; this.one = false; this.cover = false; this.seen = ''; this.el.classList.remove('hidden'); this.api.sfx('tick'); this.draw(); this.$('.list').scrollTop = 0; const b = this.$('.units .on'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  close() { if (!this.open) return; this.input.blur(); this.el.classList.add('hidden'); this.api.sfx('tick'); }
  open1(id, read) { if (id !== this.at) this.seen = ''; this.at = id; this.one = true; this.draw(); this.see(); if (read) { const w = this.word(); if (w) speak(w.word, true, 0.8); } }
  back() { this.one = false; this.draw(); this.see(); }
  see() { const r = this.$('.w.on'); if (r) r.scrollIntoView({ block: 'nearest' }); }
  word() { const l = this.list(); return l.find((w) => w.id === this.at) || l[0] || null; }
  step(d) { const l = this.list(); if (!l.length) return; const i = Math.max(0, l.findIndex((w) => w.id === (this.word() || {}).id)), n = Math.min(l.length - 1, Math.max(0, i + d)); if (n !== i) this.open1(l[n].id, true); }
  /** true: the key is used up. Enter and Space on a button that has the focus press that button, as everywhere. */
  key(code) {
    if (!this.open) return false; const narrow = this.$('.left').offsetParent === null;      // only the card is on the screen
    if (code === 'Escape') { if (narrow) this.back(); else if (this.q) this.clearFind(); else this.close(); return true; }
    if (code === 'KeyB') { this.close(); return true; }
    if (code === 'ArrowLeft' || code === 'ArrowRight') { this.step(code === 'ArrowLeft' ? -1 : 1); return true; }
    if ((code === 'ArrowDown' || code === 'ArrowUp') && !narrow) { this.step(code === 'ArrowDown' ? 1 : -1); return true; }
    if (code === 'Enter' || code === 'Space' || code === 'Tab') { const on = document.activeElement; if (code === 'Tab' || (on && on.tagName === 'BUTTON' && this.el.contains(on))) return false; const w = this.word(); if (w) speak(w.word, true, 0.8); return true; }
    pageKey(narrow ? this.$('.card') : this.$('.list'), code); return true;
  }
  draw() {
    const p = this.api.profile(), units = this.api.units(), here = this.api.unit(), finding = !!this.q.trim(), own = this.words(this.unit), c = countOf(own), l = this.list(), w = this.word(), i = w ? l.findIndex((x) => x.id === w.id) : -1;
    if (w) this.at = w.id; const cov = this.$('.cov'); cov.classList.toggle('on', this.cover); cov.setAttribute('aria-pressed', this.cover); cov.innerHTML = this.cover ? '👁 <span>Hiện nghĩa</span>' : '🙈 <span>Che nghĩa</span>';
    this.$('.bk').classList.toggle('one', this.one && !!w);
    this.$('.units').innerHTML = Array.from({ length: 12 }, (_, k) => k + 1).map((n) => { const u = countOf(this.words(n)); return `<button class="${n === this.unit && !finding ? 'on' : ''} ${n === here ? 'here' : ''}" data-a="unit" data-v="${n}" title="Unit ${n}${units[n - 1] ? ' · ' + esc(units[n - 1].title) : ''}${n === here ? ' (con đang học)' : ''}">Unit ${n}<small>${u.known}/${u.all}</small><u><i style="width:${u.all ? Math.round(u.known / u.all * 100) : 0}%"></i></u></button>`; }).join('');
    const un = units[this.unit - 1];
    this.$('.tit').innerHTML = finding ? `Tìm “${esc(this.q.trim())}” <small>· ${l.filter((x) => x.unit).length} từ trong 12 Unit${l.some((x) => !x.unit) ? `, ${l.filter((x) => !x.unit).length} từ thêm` : ''}</small>` : `${this.unit === here ? '📍 ' : ''}Unit ${this.unit}: ${esc(un ? un.title : '')} <small>· thuộc ${c.known}/${c.all} từ</small>`;
    const n = { all: c.all, again: c.again, learning: c.learning, known: c.known, new: c.new };
    this.$('.flt').innerHTML = finding ? '<button data-a="clear">✕ Bỏ tìm, về lại Unit</button>' : FILTERS.map(([id, vi]) => `<button class="${this.filter === id ? 'on' : ''} ${id === 'again' && n.again ? 'hot' : ''}" data-a="flt" data-v="${id}" ${n[id] || id === 'all' ? '' : 'disabled'}>${id === 'all' ? '' : `<i class="mk ${id}">${MARK[id][0]}</i>`}${vi} ${n[id]}</button>`).join('');
    const box = this.$('.list'), top = box.scrollTop;
    box.innerHTML = l.length ? l.map((x) => `<div class="w ${w && x.id === w.id ? 'on' : ''}"><button class="go" data-a="word" data-v="${esc(x.id)}">${mark(x)}<span><b>${esc(x.word)}</b> <small ${this.hid(x) ? 'class="dots"' : ''}>${this.hid(x) ? '•••••' : esc(x.vi)}${finding ? ` · ${x.unit ? 'Unit ' + x.unit : 'từ thêm'}` : ''}</small></span></button><button class="sp" data-a="say" data-t="${esc(x.word)}" title="Nghe" aria-label="Nghe ${esc(x.word)}">🔊</button></div>`).join('')
      : `<div class="empty">${finding ? 'Không tìm thấy từ này. Kiểm lại cách viết, hoặc thử gõ ít chữ hơn nhé.' : un ? 'Chưa có từ nào ở mục này.' : 'Unit này chưa được soạn.'}</div>`;
    box.scrollTop = top; this.$('.card').innerHTML = w ? this.card(w, i, l.length, p) : '';
  }
  /** Is the meaning of this word covered now? */
  hid(w) { return this.cover && this.seen !== w.id; }
  card(w, i, n) {
    const s = sentenceOf(w.id, w.word), k = w.again ? 'again' : w.state;
    const told = w.state === 'extra' ? MARK.extra[1] : w.state === 'new' ? 'Từ mới: con chưa được hỏi từ này.' : `${w.state === 'known' ? 'Con đã thuộc từ này' : w.again ? 'Từ này cần ôn lại' : 'Con đang học từ này'} · đúng ${w.right} lần${w.wrong ? `, nhầm ${w.wrong} lần` : ''}.`;
    return `<div class="pos"><button class="back" data-a="back">☰ Danh sách</button><span>${w.unit ? `Unit ${w.unit}` : 'Từ thêm'} · từ ${i + 1}/${n}</span></div>
      <div class="big ${w.word.length > 16 ? 'long' : ''}">${esc(w.word)}</div>${this.hid(w) ? '<button class="see" data-a="see">👁 Nghĩa là gì? Nói rồi bấm xem</button>' : `<div class="mean">${esc(w.vi)}</div>`}
      <div class="snd"><button data-a="say" data-t="${esc(w.word)}">🔊 Nghe</button><button data-a="say" data-slow="1" data-t="${esc(w.word)}">🐢 Nghe chậm</button></div>
      ${s ? `<div class="ex">${esc(s[0])}<b>${esc(s[1])}</b>${esc(s[2])} <button data-a="say" data-t="${esc(s.join(''))}" title="Nghe cả câu">🔊 Cả câu</button></div>` : ''}
      <div class="st"><i class="mk ${k}">${MARK[k][0]}</i><span>${told}</span></div>${noEnglishVoice() ? '<div class="mute">🔇 Máy chưa có giọng đọc tiếng Anh (cách thêm: mở ⚙).</div>' : ''}
      <div class="nav"><button data-a="step" data-v="-1" ${i <= 0 ? 'disabled' : ''}>◀ Trước</button><button data-a="step" data-v="1" ${i >= n - 1 ? 'disabled' : ''}>Sau ▶</button></div>`;
  }
}
