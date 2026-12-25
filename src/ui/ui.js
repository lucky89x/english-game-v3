// DOM interface: profile menu, HUD, clue card with progressive hints, dialogue with choices, prompt.
import { explain } from '../core/explain.js';
import { pickIndex } from '../core/keys.js';
import { typeShown, typeLength } from '../core/tasks.js';
import * as Save from '../core/save.js';
import { speak, stop } from './speech.js';
import { ADMIN_PASS } from './admin.js';
import { rankName, rankOf } from '../core/saga.js';
import { levelCap } from '../core/progress.js';
// The heroes on the profile screen (rendered from the game models by tools/chibi05/menu_heroes.py)
const HEROES = '<div class="heroes"><img src="./assets/ui/menu_heroes.webp" alt="Ruby, Luna, Mika và Leo" onerror="this.parentNode.remove()"></div>';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class UI {
  constructor() { this.busy = false; this.input = null; this.pages = null; this.onPick = null; this.onDone = null;
    this.gloss = new Map();      // lower-case word or phrase -> Vietnamese (the grade's vocabulary), set by main
    $('dialog').addEventListener('click', (e) => {
      const w = e.target.closest('.w'); if (w) { this.showGloss(w.dataset.w); return; }
      if (e.target.closest('[data-act="say"]')) { const p = this.pages && this.pages[0]; if (this.input && this.input.say) speak(this.input.say, true, 0.75); else if (p) speak(p.say || (p.card ? p.card.word : p.en), true, p.say ? 0.8 : 0.85); return; }
      if (this.input) { this.inputClick(e); return; }
      if (e.target.closest('[data-act="skip"]')) { this.skip(); return; }
      if (e.target.closest('[data-act="why"]')) { this.why(); return; }
      if (e.target.closest('[data-act="got"]')) { this.advance(); return; }
      const sw = e.target.closest('[data-say]'); if (sw) { speak(sw.dataset.say, true, 0.75); return; }
      if (!e.target.closest('button') && !e.target.closest('.why')) this.advance(); });
    this.onHint = null;          // set by main: the same thing as the key H
    // (25/12) the hint of a clue is a button: a finger has no key H. The button lets go of the focus, so that the next Space jumps and does not ask again
    // Like the key H it does nothing while a talk or a menu is open; the second half of a double click does not cost a second hint
    $('clue').addEventListener('click', (e) => { const b = e.target.closest('[data-act="hint"]'); if (!b) return; b.blur(); if (this.modal || e.detail > 1) return; this.onHint && this.onHint(); }); }
  get modal() { return this.busy || !$('menu').classList.contains('hidden'); }

  // ---------------------------------------------------------------- profiles
  showMenu(store, onChoose) {
    const card = $('menucard'); $('menu').classList.remove('hidden');
    const list = () => {
      card.innerHTML = `<h1>English Quest</h1>${HEROES}<h2>${store.profiles.length ? 'Ai đang chơi?' : 'Chào mừng! Tạo hồ sơ cho con nhé.'}</h2><div class="list"></div>
        <button id="mnew">+ Thêm người chơi mới</button>
        <div class="small"><button id="mimport">Nhập hồ sơ (JSON)</button> <input id="mfile" type="file" accept="application/json" class="hidden"> <button id="madmin">🔑 Quản trị</button></div>`;
      const box = card.querySelector('.list');
      for (const p of store.profiles) { const b = document.createElement('button'); b.textContent = `${p.name} · Lớp ${p.grade}`; b.dataset.profile = p.id; b.onclick = () => { $('menu').classList.add('hidden'); onChoose(p); }; box.appendChild(b); }
      $('mnew').onclick = create;
      $('madmin').onclick = adminLogin;
      $('mimport').onclick = () => $('mfile').click();
      $('mfile').onchange = async (e) => { try { Save.importProfile(store, await e.target.files[0].text()); Save.persist(store); list(); } catch (err) { alert(err.message); } };
      (box.querySelector('button') || $('mnew')).focus();
    };
    // admin: a password box; the admin profile is created once and kept with the others (ui/admin.js)
    const adminLogin = () => {
      card.innerHTML = `<h1>English Quest</h1><h2>🔑 Quản trị</h2><input id="mpass" type="password" maxlength="20" placeholder="Mật khẩu">
        <div class="small" id="mpmsg"></div><button id="mpok">Vào</button> <button id="mback">Quay lại</button>`;
      const go = () => {
        if ($('mpass').value !== ADMIN_PASS) { $('mpmsg').textContent = 'Sai mật khẩu.'; return; }
        let p = store.profiles.find((x) => x.admin);
        if (!p) { p = Save.newProfile('Admin', 6); p.admin = true; p.flags.arrived = true; store.profiles.push(p); Save.persist(store); }
        $('menu').classList.add('hidden'); onChoose(p);
      };
      $('mpok').onclick = go; $('mpass').onkeydown = (e) => { if (e.key === 'Enter') go(); }; $('mback').onclick = list; $('mpass').focus();
    };
    const create = () => {
      let grade = 0;
      card.innerHTML = `<h1>English Quest</h1>${HEROES}<h2>Tên của con</h2><input id="mname" type="text" maxlength="20" placeholder="Ví dụ: Minh">
        <h2>Con đang học lớp mấy?</h2><div class="grades">${Save.GRADES.map((g) => `<button data-g="${g}">Lớp ${g}</button>`).join('')}</div>
        <div class="say" id="msay" aria-live="polite">Con chọn lớp trước nhé.</div><button id="mgo" disabled>Bắt đầu phiêu lưu!</button> <button id="mback">Quay lại</button>`;
      card.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { grade = Number(b.dataset.g); card.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('on', x === b)); $('mgo').disabled = false; $('msay').textContent = ''; }));
      $('mback').onclick = list;
      $('mname').onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!$('mgo').disabled) $('mgo').click(); else { const s = $('msay'); s.classList.remove('hey'); void s.offsetWidth; s.classList.add('hey'); } } };      // Enter after the name starts the game, or points at what is still missing
      let asked = false;          // without a name the child would be 'Người chơi' for the whole game: ask once, then let them go on
      $('mgo').onclick = () => { if (!$('mname').value.trim() && !asked) { asked = true; $('msay').textContent = 'Con tên là gì? Gõ tên vào ô ở trên nhé.'; $('mname').focus(); return; } const p = Save.newProfile($('mname').value, grade); store.profiles.push(p); Save.persist(store); $('menu').classList.add('hidden'); onChoose(p); };
      $('mname').focus();
    };
    list();
  }

  // ---------------------------------------------------------------- HUD + clue
  hud(profile, place, extra, learned, food = 0) {
    const st = profile.stats, need = Save.expNeed(st.level), hpMax = Save.maxHp(profile), hp = Math.min(hpMax, st.hp ?? hpMax);
    $('hud').classList.remove('hidden');
    $('hud').innerHTML = `<div class="top"><div class="portrait"><i></i><span class="lv">${st.level}</span></div>
      <div class="who"><b>${esc(profile.name)}</b><small>${(() => { const r = rankName(profile); return rankOf(profile) ? `${r.icon} ${r.en} · ` : ''; })()}Lớp ${profile.grade}</small><small class="pl" title="${esc(place)}">📍 ${esc(place)}</small>
        <div class="bar hp" title="Máu"><u style="width:${Math.round(hp / hpMax * 100)}%"></u><em>${Math.round(hp)}/${hpMax}</em></div>
        <div class="bar xp" title="${Save.atCap(profile) ? (st.level >= 70 ? 'Con đã đạt cấp cao nhất của game!' : 'Đã tối đa cấp ' + levelCap(profile) + ' ở vùng này: không còn EXP, vàng giảm dần về 0. Sang vùng mới để chơi tiếp') : 'Kinh nghiệm'}"><u style="width:${Math.min(100, Math.round(st.exp / need * 100))}%"></u><em>${Save.atCap(profile) ? (st.level >= 70 ? 'CẤP CAO NHẤT' : 'TỐI ĐA cấp ' + levelCap(profile) + ' ở vùng này') : `EXP ${st.exp}/${need}`}</em></div></div></div>
      <div class="chips"><span class="chip gold" title="Vàng"><i>●</i>${st.gold}</span><span class="chip word" title="Từ đã học"><i>✎</i>${learned}</span>${String(extra || '').split(/ {2,}/).filter(Boolean).map((x) => { const m = /^(Sao giấu|Pha lê) (.+)$/.exec(x); return `<span class="chip star"${m ? ` title="${m[1]}"` : ''}>${m ? `<i>${m[1] === 'Pha lê' ? '🔮' : '⭐'}</i><span class="sr">${m[1]} </span>${esc(m[2])}` : esc(x)}</span>`; }).join('')}${food ? `<span class="chip food" title="Bánh (phím Q)"><i>🍞</i>${food}</span>` : ''}</div>`;
    // (25/12) the quest button and the round buttons stand under the card, however many rows it has
    if (!this.hudSize && window.ResizeObserver) { this.hudSize = new ResizeObserver(() => { const h = $('hud').offsetHeight; if (h) document.documentElement.style.setProperty('--hud', h + 'px'); }); this.hudSize.observe($('hud')); }
  }
  /** Big centre banner for a level up or a reward. */
  toast(text, low = false) { const el = $('toast'); if (!el) return; el.textContent = text; el.classList.toggle('low', low); el.style.animationDuration = Math.min(7, Math.max(2.2, 1 + String(text).length * 0.06)).toFixed(1) + 's'; el.style.fontSize = String(text).length > 60 ? '21px' : ''; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }      // (26/11) a long line stays long enough to be read
  /** clue: {text, key} | null; level 0..3; meaning: Vietnamese of the keyword */
  clue(clue, level, meaning, note) {
    const el = $('clue');
    if (!clue && !note) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    if (!clue) { el.innerHTML = typeof note === 'object' ? `<div class="en" style="font-size:17px">${esc(note.en)}</div><div class="vi" style="font-size:14px;opacity:.85;margin-top:3px">${esc(note.vi)}</div>` : `<div class="en" style="font-size:17px">${esc(note)}</div>`; return; }      // (26/11) a note may carry its Vietnamese line
    let text = esc(clue.text);
    if (level >= 1) text = text.replace(esc(clue.key), `<mark>${esc(clue.key)}</mark>`);
    const canHint = clue.hints !== false;
    el.innerHTML = `<div class="who">${esc(clue.who || 'Pip')} says:</div><div class="en">${text}</div>` +
      (level >= 2 ? `<div class="vi">${esc(meaning)}</div>` : '') + (level >= 3 ? '<div class="vi">Chỗ cần tới đã hiện dấu ★ trên bản đồ nhỏ.</div>' : '') +
      (canHint ? (level < 3 ? `<button class="tip" data-act="hint">💡 Gợi ý${level ? ' thêm' : ''} (H)</button>` : '<div class="tip">Đã dùng hết gợi ý</div>') : (clue.tip ? `<div class="tip">${esc(clue.tip)}</div>` : ''));
  }
  prompt(text) { const want = !text || this.busy ? '' : text; if (want === this.lastPrompt) return; this.lastPrompt = want; const el = $('prompt'); if (!want) el.classList.add('hidden'); else { el.textContent = want; el.classList.remove('hidden'); } }   // only touch the page when the text changes

  // ---------------------------------------------------------------- dialogue
  dialogue(pages, done) { this.input = null; this.pages = pages.slice(); this.onDone = done || null; this.onPick = null; this.busy = true; this.render(); }
  choose(page, options, pick) { this.input = null; this.pages = [page]; this.options = options; this.onPick = pick; this.onDone = null; this.busy = true; this.render(); }
  /** (13/12, turn 115) The child TYPES a word on the letter keys (or the letters on screen). page: {who, en, vi}; opts: { word, open: letters
   *  of every word given as a hint, say: what the loudspeaker button reads }. done(typed) gets the letters typed. Nothing skips it. */
  type(page, opts, done) { this.pages = [page]; this.onPick = null; this.onDone = null; this.busy = true; this.input = { kind: 'type', word: opts.word, open: opts.open || 0, say: opts.say || '', typed: '', done, back: 0 }; this.render(); }
  /** (13/12, turn 115) The child puts the pieces of a sentence in order. tiles: the pieces, mixed. done(picked) gets them in her order. */
  build(page, tiles, done, answer, end = '') { this.pages = [page]; this.onPick = null; this.onDone = null; this.busy = true; this.input = { kind: 'build', tiles: tiles.map((t) => ({ t, used: false })), picked: [], say: '', done, answer, end }; this.render(); }      // answer: kept for the automatic tests only (never drawn)
  /** Wraps the words of a line that are in the grade's word list: tapping one shows its meaning and reads it. */
  marked(text) {
    const parts = String(text).split(/(\s+)/), out = [];
    for (let i = 0; i < parts.length; i++) {
      let hit = 0;
      for (let n = 3; n >= 1 && !hit; n--) {          // longest phrase first ("pencil case" before "case")
        const span = parts.slice(i, i + n * 2 - 1); if (span.length < n * 2 - 1) continue;
        const key = span.join('').toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
        if (key && this.gloss.has(key)) hit = n * 2 - 1;
      }
      if (!hit) { out.push(esc(parts[i])); continue; }
      const raw = parts.slice(i, i + hit).join(''), m = /^([^A-Za-z]*)(.*?)([^A-Za-z]*)$/.exec(raw);
      out.push(`${esc(m[1])}<span class="w" data-w="${esc(m[2].toLowerCase())}">${esc(m[2])}</span>${esc(m[3])}`); i += hit - 1;
    }
    return out.join('');
  }
  showGloss(w) { const vi = this.gloss.get(w), el = $('dialog').querySelector('.gl'); speak(w, true, 0.75); if (el) { el.innerHTML = `<b>${esc(w)}</b> = ${esc(vi || '')}`; el.classList.remove('hidden'); } }
  render() {
    // no skip button in talks (18/11): children read and listen to every line; only the word book has a close button
    const p = this.pages[0], el = $('dialog'), more = !this.onPick && !!p.book; el.classList.remove('hidden'); $('prompt').classList.add('hidden');
    if (this.input) { this.renderInput(p, el); return; }
    const tools = `<span class="tools"><button data-act="say" title="Nghe lại">🔊</button>${more ? (p.book ? '<button data-act="skip" title="Đóng sổ (Esc)">Đóng ✕</button>' : '') : ''}</span>`;
    if (p.card) {          // "new word" card: taught before the child is asked about it
      el.innerHTML = `<div class="who">${esc(p.who || 'Từ mới')}</div>${tools}<div class="card-w"><span class="big">${esc(p.card.word)}</span><span class="mean">= ${esc(p.card.vi)}</span></div>` +
        (p.card.example ? `<div class="ex">${esc(p.card.example).replace('___', `<b>${esc(p.card.word)}</b>`)}</div>` : '') + `<div class="vi">${esc(p.vi || 'Nghe, đọc theo rồi nhớ nghĩa nhé.')}</div><div class="next">Đã nhớ · E / Space ▸</div>`;
      speak(p.card.word, true, 0.75);
    } else {
      el.innerHTML = `<div class="who">${esc(p.who === 'Ngọc' && this.hero ? this.hero : p.who)}</div>${tools}<div class="en">${this.onPick ? esc(p.en) : this.marked(p.en)}</div>${p.vi ? `<div class="vi">${esc(p.vi)}</div>` : ''}<div class="gl hidden"></div>` +
        (this.onPick ? `<div class="opts">${this.options.map((o, i) => `<button data-i="${i}">${i + 1}. ${esc(o)}</button>`).join('')}</div>` : this.askBar(p));
      if (p.say) speak(p.say, true, 0.8); else speak(p.en);      // (13/12, turn 116) a listening question reads its word or sentence, not the question (which used to cut the word off)
    }
    el.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => this.pick(Number(b.dataset.i))));
  }
  /** (13/12, turn 115) The typing and the sentence-building forms. The frame is written once; `drawInput` fills what changes with every key. */
  renderInput(p, el) {
    const inp = this.input, head = `<div class="who">${esc(p.who)}</div><span class="tools"><button data-act="say" title="Nghe lại">🔊</button></span><div class="en">${esc(p.en)}</div>${p.vi ? `<div class="vi">${esc(p.vi)}</div>` : ''}`;
    if (inp.kind === 'type') {
      const row = (keys, more = '') => `<div class="kr">${[...keys].map((k) => `<button data-k="${k}">${k}</button>`).join('')}${more}</div>`;
      el.innerHTML = head + '<div class="slots"></div><div class="ime hidden">Bộ gõ tiếng Việt đang bật nên chữ có thể sai: tắt bộ gõ (Ctrl+Shift hoặc Alt+Z), hoặc bấm các chữ dưới đây.</div>' +
        `<div class="kb">${row('qwertyuiop')}${row('asdfghjkl')}${row('zxcvbnm', '<button data-k="back" class="wide" title="Xoá một chữ (Backspace)">⌫</button><button data-k="enter" class="wide go" title="Xong (Enter)">Xong ✔</button>')}</div>`;
      if (inp.say) speak(inp.say, true, 0.8); else speak(p.en);
    } else {
      el.innerHTML = head + '<div class="line"></div><div class="pile"></div><div class="kr end"><button data-k="back" class="wide" title="Bỏ mảnh cuối (Backspace)">⌫</button><button data-k="enter" class="wide go" title="Xong (Enter)">Xong ✔</button></div>';
      speak(p.en);
    }
    this.drawInput();
  }
  drawInput() {
    const inp = this.input, el = $('dialog'); if (!inp) return;
    if (inp.kind === 'type') {
      const word = [...inp.word], shown = [...typeShown(inp.word, inp.typed)]; let at = 0;      // at: place inside the current word (the first `open` letters of every word are given, in grey)
      el.querySelector('.slots').innerHTML = shown.map((ch, k) => {
        if (k < word.length && /[ '-]/.test(word[k])) { at = 0; return `<i class="gap">${word[k] === ' ' ? '&nbsp;' : esc(word[k])}</i>`; }
        const hint = ch === '_' && k < word.length && at < inp.open ? word[k].toLowerCase() : ''; at += 1;
        return `<i class="${ch === '_' ? (hint ? 'hint' : '') : 'on'}">${ch === '_' ? (hint || '&nbsp;') : esc(ch)}</i>`;
      }).join('');
      el.querySelector('[data-k="enter"]').disabled = !inp.typed;
    } else {
      el.querySelector('.line').innerHTML = inp.picked.length ? inp.picked.map((i, n) => `<button data-p="${n}" title="Bấm để bỏ ra">${esc(inp.tiles[i].t)}</button>`).join('') : '<span class="ph">Bấm các mảnh bên dưới theo đúng thứ tự của câu…</span>';
      if (inp.end && inp.picked.length) el.querySelector('.line').insertAdjacentHTML('beforeend', `<span class="end">${esc(inp.end)}</span>`);      // (16/12) the end mark is not a piece: it is shown after the line
      let n = 0; el.querySelector('.pile').innerHTML = inp.tiles.map((t, i) => (t.used ? `<button disabled class="used">${esc(t.t)}</button>` : `<button data-t="${i}"><small>${++n}</small> ${esc(t.t)}</button>`)).join('');
      el.querySelector('[data-k="enter"]').disabled = inp.picked.length < inp.tiles.length;
    }
  }
  inputClick(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.k) this.inputKey(b.dataset.k === 'back' ? 'Backspace' : b.dataset.k === 'enter' ? 'Enter' : 'Key' + b.dataset.k.toUpperCase(), false, true);
    else if (b.dataset.t) this.inputTile(Number(b.dataset.t));
    else if (b.dataset.p) { const inp = this.input, i = inp.picked.splice(Number(b.dataset.p), 1)[0]; inp.tiles[i].used = false; this.drawInput(); }
  }
  inputTile(i) { const inp = this.input, t = inp.tiles[i]; if (!t || t.used) return; t.used = true; inp.picked.push(i); this.drawInput(); }
  /** One key of the typing or building form. soft: the key was worked out from a letter a Vietnamese input method sent (core/keys.js);
   *  now: a button on screen (its Backspace is the child's for certain, so it is not held back). */
  inputKey(code, soft, now) {
    const inp = this.input; if (!inp) return;
    // A Backspace of the typing form waits 70 ms: an input method rewrites what it sent (Backspace, then the finished letter), and that Backspace is not the child's.
    // A worked-out letter drops the waiting one; any other key (a second Backspace, Enter, a plain letter) shows it was the child's, so it is done first, in order
    if (inp.back) { clearTimeout(inp.back); inp.back = 0; if (!soft) { inp.typed = inp.typed.slice(0, -1); this.drawInput(); } }
    if (code === 'Enter' || code === 'NumpadEnter') {
      if (inp.kind === 'type' ? !inp.typed : inp.picked.length < inp.tiles.length) return;
      const f = inp.done, out = inp.kind === 'type' ? inp.typed : inp.picked.map((i) => inp.tiles[i].t); this.close(); f(out); return;
    }
    if (inp.kind === 'build') {
      if (code === 'Backspace') { const i = inp.picked.pop(); if (i !== undefined) inp.tiles[i].used = false; this.drawInput(); return; }
      const n = pickIndex(code), left = inp.tiles.map((t, i) => (t.used ? -1 : i)).filter((i) => i >= 0); if (n >= 0 && n < left.length) this.inputTile(left[n]);
      return;
    }
    if (soft) { const w = $('dialog').querySelector('.ime'); if (w) w.classList.remove('hidden'); }
    if (code === 'Backspace') { const cut = () => { if (this.input === inp) { inp.typed = inp.typed.slice(0, -1); inp.back = 0; this.drawInput(); } }; if (now) cut(); else inp.back = setTimeout(cut, 70); return; }
    const m = /^Key([A-Z])$/.exec(code); if (!m || inp.typed.length >= typeLength(inp.word) + 2) return;
    inp.typed += m[1].toLowerCase(); this.drawInput();
  }
  /** (29/11) Under every line someone says: "do you understand?" E (or ✔) goes on as before; ❓ (or H) opens the explanation. */
  askBar(p) {
    if (!p.en || p.book || !/[A-Za-z]{2}/.test(p.en)) return '<div class="next">E / Space / bấm chuột ▸</div>';
    return `<div class="ask"><span>Con hiểu câu này chưa?</span><button data-act="got">✔ Hiểu rồi · E</button><button data-act="why">❓ Chưa hiểu · H</button></div><div class="why hidden"></div>`;
  }
  /** The explanation of the line on screen: the main idea (the Vietnamese line when there is one), each word, then the sentence pattern. */
  why() {
    const p = this.pages && this.pages[0], el = $('dialog').querySelector('.why'); if (!p || !p.en || !el || this.onPick) return;
    if (!el.classList.contains('hidden')) { el.classList.add('hidden'); return; }
    const x = explain(p.en, this.gloss, this.names || []), chip = (w) => `<button class="wd ${w.src}" data-say="${esc(w.w)}" title="Bấm để nghe"><b>${esc(w.w)}</b>${w.vi ? ` = ${esc(w.vi)}` : ' <i>(chưa có trong sổ: bấm nghe, hỏi bố mẹ nhé)</i>'}</button>`;
    el.innerHTML = (p.vi && !p.tip ? `<div class="mean"><b>Ý chính:</b> ${esc(p.vi)}</div>` : '') +
      `<div class="sub">Từng từ <small>(bấm một từ để nghe)</small></div><div class="wds">${x.words.map(chip).join('')}</div>` +
      (x.notes.length ? `<div class="sub">Cấu trúc câu</div>${x.notes.map((n) => `<div class="pat"><b>${esc(n.name)}:</b> ${esc(n.vi)}</div>`).join('')}` : '') +
      `<div class="sub">Đọc lại cả câu: <button data-say="${esc(p.en)}">🔊 Nghe chậm</button></div>`;
    el.classList.remove('hidden'); speak(p.en, true, 0.7);
    if (this.onWhy) try { this.onWhy(p.en, x); } catch (e) { console.warn('why hook', e); }
  }
  /** Jumps to the last page of a long talk (it carries the Vietnamese "what to do now" line). */
  skip() { if (this.busy && this.pages && this.pages[0].book) this.close(); }      // Esc closes only the word book; talks have no skip
  pick(i) { if (!this.onPick || i < 0 || i >= this.options.length) return; const f = this.onPick; this.close(); f(i); }
  advance() {
    if (!this.busy || this.onPick || this.input) return;
    this.pages.shift();
    if (this.pages.length) return this.render();
    const done = this.onDone; this.close(); if (done) done();
  }
  close() { stop(); if (this.input) clearTimeout(this.input.back); this.input = null; this.busy = false; this.pages = null; this.onPick = null; this.onDone = null; $('dialog').classList.add('hidden'); }
  key(e) {
    if (!this.busy) return false;
    if (this.input) { this.inputKey(e.code, !!e.soft); return true; }
    if (this.onPick && e.code === 'Escape' && this.pages[0] && this.pages[0].leave) { this.pick(this.options.length - 1); return true; }      // (24/12) Esc shuts the bag, a shop, an offer: the last choice of a page with `leave` is the way out; a question of the lesson has none
    if (this.onPick) { const i = pickIndex(e.code); if (i >= 0) this.pick(i); return true; }
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { this.advance(); return true; }
    if (e.code === 'KeyH') { this.why(); return true; }
    if (e.code === 'Escape' || e.code === 'Tab') { this.skip(); return true; }
    return true;
  }
}
