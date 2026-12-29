// Arcade overlay: a canvas board over the 3D world for the skill games that are not played with Ngọc's body.
import { gameMusic, endMusic, stopEngine, startEngine, engineSpeed, raceSfx } from '../audio.js';
// Each game is { title, help, start(api), draw(ctx, w, h, t), click(x, y), key(code), done() -> result | null }.
import { rule, TIER_NAME } from '../core/tiers.js';
import { N, KINDS, idx, newBoard, move, hasMove, candyReward, matches, groups, shapeBonus, collapseWithFall, adjacent } from '../core/match3.js';
import * as BL from '../core/blocks.js';
import * as SP from '../core/spell.js';
import { speak, stop } from './speech.js';
import { explain } from '../core/explain.js';
import { drawBlocks, drawTray, candyPic, drawCandyWords } from './art/classic.js';
import { drawRange } from './art/range.js';
import { drawCave } from './art/cave.js';
import { load as loadPics } from './art/pics.js';

// (25/12, turn 155) the frame round every board: the question before a level is thrown away, the '?' with the help, the OK under the end card.
// Its style stands here, beside the code that uses it.
const FRAME_CSS = `
#arcstage { position:relative; }
#arcveil { position:absolute; inset:0; z-index:2; display:flex; align-items:center; justify-content:center; border-radius:12px; background:rgba(46,24,10,.55); }
#arcveil .ask { box-sizing:border-box; width:min(400px, calc(100% - 20px)); max-height:calc(100% - 12px); overflow:auto; padding:18px 18px 16px; text-align:center; border:4px solid #7a5530; border-radius:18px; background:#fff8e6; box-shadow:0 6px 20px rgba(40,20,0,.35); }
#arcveil p { margin:0 0 14px; font-size:19px; line-height:1.4; font-weight:700; color:#4a2e14; } #arcveil b { display:block; font-size:24px; margin-bottom:4px; color:#a0541a; }
#arcveil.how p { font-size:17px; font-weight:600; text-align:left; } #arcveil.how b { text-align:center; } #arcveil.how .ask { width:min(500px, calc(100% - 20px)); }
#arcveil .row { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; } #arcveil button { min-height:46px; padding:8px 18px; font-size:18px; }
#arcveil .go, #arcok { background:#7cc45a; border-color:#3f7a2a; color:#143a08; } #arcveil .go:hover, #arcok:hover, #arcveil .go:focus-visible, #arcok:focus-visible { background:#93d86f; }
#arcveil.how .off { display:none; }
#arcfoot { position:relative; display:flex; align-items:center; gap:10px; margin-top:8px; } #arcfoot .help { margin-top:0; flex:1; min-width:0; }
#arcfoot.fold { min-height:38px; } #arcfoot.fold .help { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#arcmore { display:none; flex:none; padding:3px 12px; font-size:14px; border-width:2px; border-radius:10px; white-space:nowrap; } #arcfoot.fold #arcmore { display:block; }
#arcok { display:none; position:absolute; left:50%; top:50%; transform:translate(-50%, -50%); padding:5px 26px; font-size:18px; white-space:nowrap; } #arcfoot.end { min-height:38px; } #arcfoot.end #arcok { display:block; animation:arcok 1.6s ease-in-out infinite; } #arcfoot.end .help, #arcfoot.end #arcmore { visibility:hidden; }
@keyframes arcok { 50% { box-shadow:0 0 0 6px rgba(124,196,90,.35); } }
#arcade.slim:not(.big) { --cv:min(640px, calc(100vw - 48px), calc((100vh - 126px) * min(1, var(--ar)))); }
#arcade.low { --most:640px; --cv:min(var(--most), calc(100vw - 48px), calc((100vh - var(--frame)) * var(--ar))); } #arcade.low.big { --most:1180px; }
#arcwhy { display:none; flex:none; padding:3px 12px; font-size:14px; border-width:2px; border-radius:10px; white-space:nowrap; background:#eaf4ff; border-color:#7aa6d8; color:#1d4a7a; } #arcwhy:hover, #arcwhy:focus-visible { background:#d6e9ff; } #arcfoot.lev #arcwhy { display:block; } #arcfoot.lev #arcwhy.off, #arcfoot.end #arcwhy { visibility:hidden; }
#arcwords { position:absolute; inset:0; z-index:3; display:flex; align-items:center; justify-content:center; padding:8px; box-sizing:border-box; background:rgba(46,24,10,.6); }
#arcwords .sheet { box-sizing:border-box; display:flex; flex-direction:column; width:min(720px, 100%); max-height:100%; padding:12px 14px; border:4px solid #7aa6d8; border-radius:18px; background:#f4fbff; box-shadow:0 6px 20px rgba(40,20,0,.35); color:#23415e; }
#arcwords .list { overflow:auto; min-height:0; } #arcwords .one + .one { margin-top:10px; padding-top:10px; border-top:2px dashed #b9d6f2; }
#arcwords .line { display:flex; align-items:center; gap:10px; margin-bottom:7px; } #arcwords .line b { flex:1; font-size:19px; line-height:1.35; color:#1d3a5a; } #arcwords .long .line b { font-size:16.5px; }
#arcwords .line button { flex:none; padding:4px 11px; font-size:15px; border:2px solid #7aa6d8; border-radius:10px; background:#fff; color:#1d4a7a; white-space:nowrap; }
#arcwords .wds { display:flex; flex-wrap:wrap; gap:5px; } #arcwords .wd { font:15px system-ui, sans-serif; border:1px solid #b9d6f2; border-radius:9px; background:#fff; padding:3px 8px; cursor:pointer; color:#23415e; text-align:left; box-shadow:none; }
#arcwords .wd.unit { background:#fff4cc; border-color:#e0b84a; } #arcwords .wd.name { opacity:.75; } #arcwords .foot { display:flex; align-items:center; justify-content:center; gap:14px; margin-top:10px; flex:none; } #arcwords .foot small { font-size:13px; }
#arcwords .ok { background:#7cc45a; border-color:#3f7a2a; color:#143a08; padding:6px 28px; font-size:18px; } #arcwords .ok:hover, #arcwords .ok:focus-visible { background:#93d86f; }
@media (max-height: 640px) { #arcade .head { gap:8px; } #arcade .head button { padding:4px 8px; font-size:15px; } }
@media (max-width: 560px) { #arcade .head { flex-wrap:wrap; gap:0 8px; } #arcade .head b { flex:1; } #arcade .head span { order:3; flex:0 0 100%; } #arcveil .ask { padding:10px 12px; } #arcveil.how p { margin-bottom:8px; font-size:15px; line-height:1.35; } #arcveil b { font-size:21px; } }
@media (max-width: 560px) { #arcfoot.lev { flex-wrap:wrap; gap:6px 8px; } #arcfoot.lev .help { flex:0 0 100%; } #arcfoot.lev #arcwhy { margin-left:auto; } #arcwords .line { flex-wrap:wrap; gap:6px; } #arcwords .line b, #arcwords .long .line b { flex:0 0 100%; font-size:16.5px; } #arcwords .line button { margin-left:auto; } #arcwords .wd.name { display:none; } #arcwords .foot small { display:none; } }
/* (25/12, turn 157) a phone on its side: the board takes the whole height and the words stand beside it (it was 116 pixels wide under them) */
@media (max-height: 520px) and (min-aspect-ratio: 5/4) {
  #arcade, #arcade.big, #arcade.slim:not(.big), #arcade.low, #arcade.low.big { --side:clamp(150px, 27vw, 230px); --cv:min(calc((100vh - 24px) * var(--ar)), calc(100vw - var(--side) - 46px)); }
  #arcade .box { display:grid; grid-template-columns:var(--cv) var(--side); grid-template-rows:auto minmax(0, 1fr); column-gap:10px; width:auto; padding:5px 8px; max-height:calc(100vh - 6px); }
  #arcade #arcstage { grid-column:1; grid-row:1 / 3; align-self:center; }
  #arcade .head { grid-column:2; grid-row:1; flex-wrap:wrap; gap:4px 8px; margin:2px 0 6px; } #arcade .head b { flex:1 1 60px; min-width:0; font-size:14px; line-height:1.2; } #arcade .head span { order:3; flex:0 0 100%; font-size:13px; white-space:normal; }
  #arcade #arcfoot, #arcade #arcfoot.lev { grid-column:2; grid-row:2; flex-wrap:wrap; align-content:flex-start; margin:0; min-height:0; overflow-y:auto; gap:6px; } #arcade #arcfoot .help { flex:0 0 100%; min-height:0 !important; font-size:12.5px; line-height:1.35; }
  #arcade #arcfoot.fold .help { white-space:normal; } #arcade #arcfoot #arcwhy, #arcade #arcfoot #arcmore { order:-1; margin-left:0; }
}
@media (pointer: coarse) { #arcmore, #arcwhy, #arcwords button { min-height:44px; min-width:44px; } #arcok { min-height:44px; } #arcwords .wd { min-height:38px; padding:4px 10px; } #arcwords .wds { gap:6px; } }
`;
const ENTER = ['Enter', 'NumpadEnter', 'Space'], SOUND = { x: 474, y: 12, w: 72, h: 48 };      // SOUND: the loudspeaker of a board (HEAR_HIT of landgames.js)
const LEAVE = '<b>Con muốn nghỉ à?</b>Màn này sẽ phải chơi lại từ đầu.', PRIZE = / ?(Đúng|Được) \d+[^.]*lần đầu: nhận một món đồ trang trí cho nhà\.?/;
const NO_STAR = '<b>Con chưa hiểu câu này à?</b>Xem nghĩa từ thì lượt này không có sao thứ ba, con vẫn xem nhé?', esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
/** Words everybody knows after a week of English: left out when a letter is so long that its words would not fit on the sheet. */
const SMALL = new Set("a an the i you he she it we they me my your is am are to and of in on at for yes no".split(' ')), MANY = 26;
/** (25/12, turn 156) The English sentences that stand on the board now, the one she is asked about first. A game says so with whyLine() where g.line,
 *  the last thing read aloud, is not what she sees; '' or nothing: the sentence is hidden on purpose, or there is none. Only as many as fit on the sheet. */
export function seenLines(g) {
  if (!g || !g.level || g.isMap || g.over || (g.card && g.card.open)) return []; const v = g.whyLine ? g.whyLine() : g.line; let room = 300;
  const list = [...new Set([v].flat().filter((x) => typeof x === 'string' && /[a-z]{2}/i.test(x)).map((x) => x.replace(/\s+/g, ' ').trim()))];
  return list.slice(0, 4).filter((x, i) => { if (i && x.length > room) { room = 0; return false; } room -= x.length; return true; });
}
/** The sheet with the meanings: [{ en, x, words }]. A word is explained once, under the first sentence that has it. Meanings only: no sentence
 *  patterns and no Vietnamese sentence, they would give the answer away. */
export function wordSheet(lines, gloss = new Map(), names = []) {
  const all = lines.map((en) => ({ en, x: explain(en, gloss, names) })), many = new Set(all.flatMap((o) => o.x.words.map((w) => w.w))).size > MANY, had = new Set();
  return all.map((o) => ({ ...o, words: o.x.words.filter((w) => { const k = w.w.toLowerCase(); if (had.has(k) || (many && w.src !== 'name' && SMALL.has(k))) return false; had.add(k); return true; }) }));
}
/** Slowly, and also with the game voice off: she asked for it. */
const again = (s) => speak(s, true, 0.7);
/** I, days and months with their capital letter, as in the book. */
const written = (w) => (w.w === 'i' || /^(tháng \p{Lu}|thứ \p{Lu}|Chủ nhật)/u.test(w.vi) ? w.w[0].toUpperCase() + w.w.slice(1) : w.w);
const show = (e, on) => { if (e) e.classList.toggle('hidden', !on); };

/** What a game may say to the frame, besides its own functions: level (a level around it: Escape asks first, the end card waits for OK),
 *  foldHelp (the child has played this level before: one line of help and a '?'), noPrize (she owns the prize: the help is silent about it),
 *  whyLine() (the sentences she sees now, for "Chưa hiểu": see seenLines), whyCosts and askedWhy (ui/levels.js withLevel: the third star of a visit),
 *  endT = 99 (she closed the end card herself), reading >= 0 (a book lies open on the end card: the frame leaves the keys to it). */
export class Arcade {
  /** onFinish(game, result or null, error): error only when the board broke. */
  constructor(onFinish) {
    this.onFinish = onFinish; this.game = null;
    const css = document.createElement('style'); css.textContent = FRAME_CSS; if (document.head) document.head.appendChild(css);
    const el = document.createElement('div'); el.id = 'arcade'; el.className = 'hidden';
    el.innerHTML = '<div class="card box"><div class="head"><b id="arctitle"></b><span id="arcinfo"></span><button id="arcquit">Thoát ✕</button></div><div id="arcstage"><canvas id="arccv" width="560" height="560"></canvas><div id="arcveil" class="hidden"><div class="ask"><p></p><div class="row"><button class="go">Chơi tiếp (Enter)</button><button class="off">Thoát (Esc)</button></div></div></div></div><div id="arcfoot"><div class="help" id="archelp"></div><button id="arcwhy" class="off">❓ Chưa hiểu</button><button id="arcmore">? Cách chơi</button><button id="arcok">OK · Enter</button></div></div><div id="arcwords" class="hidden"><div class="sheet"><div class="list"></div><div class="foot"><small>Bấm một từ để nghe.</small><button class="ok">OK · Enter</button></div></div></div>';
    document.body.appendChild(el); this.el = el; this.cv = el.querySelector('#arccv'); this.ctx = this.cv.getContext('2d');
    // (21/11) "Candy Match looks blurry": the board is drawn at the screen's pixel density (560 logical units, up to 3× pixels)
    this.W = 560; this.H = 560; const sharp = () => { const k = Math.min(3, Math.max(1, (globalThis.devicePixelRatio || 1) * 1.15)), n = Math.round(this.W * k), m = Math.round(this.H * k); if (this.cv.width !== n || this.cv.height !== m) { this.cv.width = n; this.cv.height = m; } this.k = n / this.W; }; sharp(); this.sharp = sharp;
    const at = (e) => { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height]; };
    this.cv.addEventListener('click', (e) => this.click(...at(e)));
    this.cv.addEventListener('pointerdown', (e) => { if (this.game && this.game.down) { this.cv.setPointerCapture(e.pointerId); this.game.down(...at(e)); } });
    this.cv.addEventListener('pointermove', (e) => { if (this.game && this.game.drag) this.game.drag(...at(e)); });
    this.cv.addEventListener('pointerup', (e) => { if (this.game && this.game.up) this.game.up(...at(e)); });
    this.cv.addEventListener('pointercancel', (e) => { this.game?.up?.(...at(e)); });
    if (globalThis.addEventListener) addEventListener('resize', () => this.measure());
    // a button that was pressed gives the keys back to the board: the next Space must not press it again
    const press = (sel, run) => { const b = el.querySelector(sel); if (b) b.addEventListener('click', () => { if (b.blur) b.blur(); run(); }); };
    press('#arcquit', () => { if (this.veil === 'ask') this.sure(); else { this.uncover(); this.quit(); } });
    press('#arcveil .go', () => { if (this.veil === 'star') this.words(true); else this.uncover(); }); press('#arcveil .off', () => { if (this.veil === 'star') this.uncover(); else this.leave(); });
    press('#arcwhy', () => this.why()); press('#arcwords .ok', () => this.shut());
    const sheet = el.querySelector('#arcwords'); if (sheet) sheet.addEventListener('click', (e) => { if (e.target === sheet) { this.shut(); return; } const b = e.target && e.target.closest ? e.target.closest('[data-say]') : null; if (b) { b.blur(); again(b.dataset.say); this.tell(+b.dataset.n); } });
    press('#arcmore', () => { if (this.game && !this.veil && !this.held) this.cover('help'); }); press('#arcok', () => { if (this.held) this.wantEnd = true; });
    // the end card waits so long (seconds) before a key closes it, and closes by itself after so long; a test does not wait
    this.holdMin = 1; this.holdMax = globalThis.navigator && navigator.webdriver ? 0.5 : 25;
  }
  get open() { return !!this.game; }
  /** Real seconds (the tests put their own clock here). */
  now() { return (globalThis.performance ? performance.now() : Date.now()) / 1000; }
  start(game) { loadPics(); const tune = game.music || [['🍬', 'candy'], ['🧱', 'blocks'], ['🎯', 'sling'], ['🏎', 'race'], ['🍳', 'jazz'], ['💇', 'lofi'], ['👗', 'synthwave'], ['🎣', 'fish'], ['🔒', 'chiptune']].find(([k]) => game.title.startsWith(k))?.[1]; if (tune) gameMusic(tune);      // (21/11) each mini game has its own tune
    this.uncover(); this.held = null; this.heldT = 0; this.acted = this.wantEnd = false; const foot = this.el.querySelector('#arcfoot'), fold = !!(game.level && game.foldHelp); if (foot) { foot.classList.remove('end'); foot.classList.toggle('fold', fold); foot.classList.toggle('lev', !!game.level && !game.isMap); } this.told = new Set(); this.ready('off'); this.el.classList.toggle('slim', fold);
    this.H = this.W / (game.aspect || 1); this.el.style.setProperty('--ar', String(game.aspect || 1)); this.game = game; this.t = 0; this.cv.style.touchAction = game.directTouch ? 'none' : ''; this.el.classList.toggle('big', !!game.big); this.el.classList.remove('hidden'); this.el.querySelector('#arctitle').textContent = game.title; const help = this.el.querySelector('#archelp'); help.style.minHeight = ''; help.textContent = this.helpOf(this.helpText = game.help); this.fit(); if (game.directTouch) this.update(0); }
  /** On a low window with three lines of help the card stood a few pixels over the edge: the board gives way (--frame: everything but the board). */
  fit() {
    this.el.classList.remove('low'); const box = this.el.querySelector('.box'); if (!box || !box.offsetHeight) return;
    for (let i = 0; i < 4 && box.offsetHeight > globalThis.innerHeight - 6; i++) { this.el.style.setProperty('--frame', `${box.offsetHeight - this.cv.offsetHeight + 10 + i * 4}px`); this.el.classList.add('low'); }      // again: on a narrower card the help may need one more line
    this.measure();
  }
  /** (26/12, turn 164) Tells a board how big it is drawn (screen pixels for one of its 560 units); Candy Match and Style Studio have bigger buttons on a phone. */
  measure() { if (this.game && this.game.sized) this.game.sized(this.cv.clientWidth / this.W); }
  helpOf(text) { return this.game && this.game.noPrize ? String(text).replace(PRIZE, '').trim() : text; }
  /** (22/12, turn 137) Esc or the button. A game that is over keeps its result even when the child leaves while the score is still showing
   *  (the prize and the record used to be lost). (25/12, turn 155) In the middle of a level it asks first: one Escape threw away the fee and
   *  up to nine minutes. A map, a game without levels and the first five seconds end with nothing, as before. */
  quit() {
    const g = this.game; if (this.held) { this.close(this.held); return; }
    if (g && (g.over || g.endT > 0)) { const was = [g.endT, g.hold]; g.endT = 99; g.hold = 0; let r = null; try { r = g.done(); } catch (e) { this.fail(e); return; } if (r) { this.close(r); return; } [g.endT, g.hold] = was; }
    if (g && g.level && (this.t > 5 || (g.card && 'open' in g.card))) { this.cover('ask'); return; }
    this.close(null);
  }
  /** The veil over the board: 'ask' (leave this level?) or 'help' (how to play). Nothing moves behind it, so nobody loses a second by reading. */
  cover(kind) {
    this.veil = kind; this.veilAt = this.now(); engineSpeed(0.05); const v = this.el.querySelector && this.el.querySelector('#arcveil'); if (!v) return;
    const star = kind === 'star', p = v.querySelector('p'), go = v.querySelector('.go'), off = v.querySelector('.off'); v.classList.toggle('how', kind === 'help'); if (go) go.textContent = star ? 'Xem nghĩa (Enter)' : 'Chơi tiếp (Enter)'; if (off) off.textContent = star ? 'Thôi (Esc)' : 'Thoát (Esc)';
    if (kind === 'help') { p.innerHTML = '<b>Cách chơi</b>'; p.appendChild(document.createTextNode(this.helpOf(this.game.help))); } else p.innerHTML = star ? NO_STAR : LEAVE; show(v, true);
  }
  uncover() { if (this.veil === 'words') stop(); this.veil = ''; if (this.el && this.el.querySelector) { show(this.el.querySelector('#arcveil'), false); show(this.el.querySelector('#arcwords'), false); } }
  // ---- (25/12, turn 156) "Chưa hiểu": the words of the sentence on the board. No key: the locks of the word chests take every letter.
  lines() { if (this.held) return []; try { return seenLines(this.game); } catch (e) { this.report(e); return []; } }
  /** The button is there only while a sentence is; its place stays free, so nothing on the board moves. */
  ready(force) { const on = force !== 'off' && this.lines().length > 0; if (on === this.canAsk && force !== 'off') return; this.canAsk = on; const b = this.el.querySelector && this.el.querySelector('#arcwhy'); if (b) b.classList.toggle('off', !on); }
  /** The first use of a visit that costs the third star asks before; after that the sheet opens at once. */
  why() { const g = this.game; if (!g || this.veil || !this.lines().length) return; if (g.whyCosts && !g.askedWhy) this.cover('star'); else this.words(false); }
  /** The sheet over the whole window. took: she has just agreed to play this visit without the third star. */
  words(took) {
    const g = this.game, lines = this.lines(); this.uncover(); if (!g || !lines.length) return; if (took) g.askedWhy = true; const [gloss, names] = this.known ? this.known() : [], list = wordSheet(lines, gloss, names);
    const chip = (n) => (w) => `<button class="wd ${w.src}" data-n="${n}" data-say="${esc(w.w)}" title="Bấm để nghe"><b>${esc(written(w))}</b>${w.vi ? ` = ${esc(w.vi)}` : ' <i>(chưa có trong sổ: con hỏi bố mẹ nhé)</i>'}</button>`;
    const box = this.el.querySelector('#arcwords'), at = box && box.querySelector('.list'); if (!at) return; box.classList.toggle('long', lines.join(' ').length > 150);
    at.innerHTML = list.map((o, n) => `<div class="one"><div class="line"><b>${esc(o.en.replace(/_+/g, '_____'))}</b><button data-n="${n}" data-say="${esc(o.en)}">🔊 Nghe chậm</button></div>${o.words.length ? `<div class="wds">${o.words.map(chip(n)).join('')}</div>` : ''}</div>`).join(''); at.scrollTop = 0;
    this.veil = 'words'; this.veilAt = this.now(); engineSpeed(0.05); show(box, true); again(lines[0]);
    this.sheet = list; this.tell(0); this.tell(1);      // the others when she taps one of their words: the father's page has room for eight sentences
  }
  /** OK, a tap beside the sheet or a key. The second tap of a double tap on "Chưa hiểu" lands on the sheet: it does not close it. */
  shut() { if (this.veil === 'words' && this.now() - this.veilAt >= 0.4) this.uncover(); }
  /** The notebook of the child gets sentence n of the sheet, once a visit. The words of Rune Tablets lie there in no order: they are no sentence. */
  tell(n) { const o = this.sheet && this.sheet[n]; if (!o || this.told.has(o.en) || / · /.test(o.en)) return; this.told.add(o.en); if (this.onWhy) try { this.onWhy(o.en, o.x); } catch (e) { console.warn('why hook', e); } }
  leave() { this.uncover(); this.close(null); }
  /** Escape or the button at the top once more: a double press or a double click is not an answer. */
  sure() { if (this.now() - this.veilAt >= 0.6) this.leave(); }
  /** error: the board broke; the game hands the fee back (main.js). */
  close(result, error = null) {
    const g = this.game; this.game = null; this.held = null; this.uncover(); endMusic(); stopEngine(); stop();
    if (g && g.dispose) try { g.dispose(); } catch (e) { this.report(e, g); }
    this.el.classList.add('hidden'); if (g) try { this.onFinish(g, result, error); } catch (e) { this.report(e, g); }
  }
  /** Tells the console and the list of errors (onError of main.js). */
  report(e, g = this.game) { console.error('arcade game failed', e); if (this.onError) try { this.onError(e, g); } catch { /* the list is only a help */ } }
  /** A broken game closes instead of freezing the screen (18/11). When it breaks behind its own end card the result is there already and is kept. */
  fail(e) { this.report(e); if (this.held) this.close(this.held); else this.close(null, e || new Error('?')); }
  key(code) {
    const g = this.game; if (!g) return false;
    if (this.veil === 'words') { if (ENTER.includes(code) || code === 'Escape') this.shut(); return true; }
    if (this.veil === 'star') { if (ENTER.includes(code)) { if (this.now() - this.veilAt >= 0.4) this.words(true); } else if (code === 'Escape') this.uncover(); return true; }
    if (this.veil) { if (ENTER.includes(code) || (code === 'Escape' && this.veil === 'help')) this.uncover(); else if (code === 'Escape') this.sure(); return true; }
    if (code === 'Escape') { if (g.card && g.card.open === true) g.card.open = false; else this.quit(); return true; }
    if (code === 'KeyR' && g.hear) { g.hear(); return true; }
    this.act(() => { if (g.key) g.key(code); }, ENTER.includes(code)); return true;
  }
  click(x, y) { const g = this.game; if (!g || this.veil) return; const b = SOUND, sound = !!g.hear && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; this.act(() => { if (g.click) g.click(x, y); }, !sound); }
  /** Something the child does goes to the game; while the end card waits, Enter, Space or a tap also closes it (unless a book is open on it).
   *  acted: this very press ended the game (the OK of the Kart Race). A child who only presses Enter again and again must still see her stars. */
  act(run, ends) { const g = this.game, book = g.reading >= 0; run(); if (this.game !== g) return; if (ends && g.level && !this.acted) this.acted = !!this.held || !!g.done(); if (this.held && ends && !book && !(g.reading >= 0) && this.heldT >= this.holdMin) this.wantEnd = true; }
  update(dt, held = new Set()) {
    const g = this.game; if (!g || this.veil) return;
    this.t += dt; let res = null;
    try {
      g.update(dt, held); this.sharp(); this.ctx.setTransform(this.k, 0, 0, this.k, 0, 0); this.ctx.imageSmoothingQuality = 'high'; g.draw(this.ctx, this.W, this.H, this.t);
      this.el.querySelector('#arcinfo').textContent = g.info(); this.ready();
      if (g.help !== this.helpText) { const help = this.el.querySelector('#archelp'); if (!g.foldHelp) help.style.minHeight = help.offsetHeight + 'px'; help.textContent = this.helpOf(this.helpText = g.help); const box = this.el.querySelector('.box'); if (box && box.offsetHeight > globalThis.innerHeight) this.fit(); }      // (22/12, turn 137) a game of several stages shows the help of the stage it is in; the card never gets shorter, so the board stays where it is
      res = this.ending(g, dt);
    } catch (e) { this.fail(e); return; }
    this.acted = false; if (res) this.close(res);
  }
  /** The result when the board should close now. (25/12, turn 155) The end card of a level used to vanish after two or three seconds, before the
   *  three star goals were read: it waits for OK, Enter, Space or a tap. A child who has just ended the game herself is not asked again. */
  ending(g, dt) {
    const now = this.now(), step = Math.max(dt, Math.min(3, now - (this.heldAt || now))); this.heldAt = now;
    if (!this.held) { const r = g.done(); if (!r || !g.level || this.acted || g.endT >= 99) return r; this.held = r; this.heldT = 0; this.wantEnd = false; return null; }
    const foot = this.el.querySelector('#arcfoot');
    if (this.acted || g.endT >= 99) { const r = g.done(); if (!r) { this.held = null; if (foot) foot.classList.remove('end'); return null; } if (g.endT >= 99) return r; }      // she opened the Dream Book again, or pressed the game's own button
    const book = g.reading >= 0; if (!book) this.heldT += step; if (foot) foot.classList.toggle('end', !book && this.heldT >= this.holdMin);
    return this.wantEnd || this.heldT >= this.holdMax ? this.held : null;
  }
}

const GEMS = [['#e8443a', '●'], ['#f6c62e', '◆'], ['#4fb85a', '▲'], ['#3d8fd6', '■'], ['#b684e8', '★'], ['#ff8fc0', '♥']];
/** Candy Match: swap two neighbouring sweets to line up three. 25 moves. */
/** Kart Race sprites rendered in Blender (tools/sprites/kart.py). */
const RACE_IMG = typeof Image === 'undefined' ? {} : Object.fromEntries(['kart_red', 'kart_blue', 'kart_green', 'kart_purple', 'rock', 'cone', 'coin', 'mud', 'tree'].map((n) => [n.replace('kart_', 'k_'), Object.assign(new Image(), { src: `./assets/ui/race_${n}.png` })]));
const KART_OF = { '#e8443a': 'k_red', '#2f6fd0': 'k_blue', '#2e9a5a': 'k_green', '#8a4ad0': 'k_purple' };
/** Candy pieces rendered in Blender (tools/sprites/candy.py); the round gems stay as a fallback until they load. */
const CANDY_IMG = typeof Image === 'undefined' ? [] : Array.from({ length: 6 }, (_, k) => Object.assign(new Image(), { src: `./assets/ui/candy_${k}.png` }));
const CANDY_COL = ['#f0283a', '#ff8c14', '#ffd21a', '#3fcf4a', '#2f7dff', '#b048f0'];
const SHAPE_WORD = { 4: 'Sweet!', 5: 'Tasty!', 6: 'Divine!', L: 'Delicious!' };
/** Candy Match (18/11: "the balls look ugly, add effects like Candy Crush"): a swap slides, matched candies swell and
 *  burst into sparks, the ones above fall into place, new ones drop in, and chains repeat with a growing combo. Four,
 *  five, six in a line and L / T shapes pay a bonus with a big word. */
export function candyGame(rnd = Math.random, tier = 1) {
  const R = rule('candy', tier);
  const g = { title: '🍬 Candy Match', help: 'Bấm 2 viên kẹo cạnh nhau để đổi chỗ. Xếp 3 viên giống nhau thành hàng dọc hoặc ngang; 4, 5, 6 viên hay hình chữ L được thưởng thêm. ' + R.moves + ' lượt.',
    board: newBoard(rnd), sel: -1, moves: R.moves, score: 0, flash: 0, combo: 0, pop: [], parts: [], words: [], fall: new Array(N * N).fill(0), burst: null, swap: null, phase: 'idle', pt: 0 };
  const cell = 560 / N, centre = (i) => [(i % N + 0.5) * cell, (Math.floor(i / N) + 0.5) * cell];
  g.info = () => `Điểm ${g.score} · Còn ${g.moves} lượt${g.combo > 1 ? ` · Combo x${g.combo}` : ''}`;
  const startBurst = () => {          // the matched groups light up; points and the shape word come now
    const gs = groups(g.board); if (!gs.length) { g.phase = 'idle'; g.combo = 0; if (!hasMove(g.board)) g.board = newBoard(rnd); return; }
    g.combo += 1; const cells = new Set(); let pts = 0;
    for (const gr of gs) { for (const i of gr.cells) cells.add(i); pts += gr.cells.length * 10 * g.combo + shapeBonus(gr.shape); if (SHAPE_WORD[gr.shape]) { const [x, y] = centre(gr.cells[Math.floor(gr.cells.length / 2)]); g.words.push({ x, y, t: 1.2, text: SHAPE_WORD[gr.shape], big: gr.shape === 6 || gr.shape === 'L' }); } }
    g.score += pts; g.flash = 0.6; const [px, py] = centre([...cells][0]); g.pop.push({ x: px, y: py, t: 0.9, text: '+' + pts + (g.combo > 1 ? '  x' + g.combo : '') });
    g.burst = { cells, t: 0 }; g.phase = 'burst'; g.pt = 0;
  };
  const explode = () => {             // sparks and stars fly out of each burst candy, then everything above falls
    for (const i of g.burst.cells) { const [x, y] = centre(i), col = CANDY_COL[g.board[i] % 6];
      for (let n = 0; n < 5; n++) { const a = n / 5 * Math.PI * 2 + rnd() * 0.5, sp = 90 + rnd() * 140; g.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, t: 0.55 + rnd() * 0.35, col, star: n % 3 === 0, r: 4 + rnd() * 5 }); } }
    g.fall = collapseWithFall(g.board, g.burst.cells, rnd); g.burst = null; g.phase = 'fall'; g.pt = 0;
  };
  g.update = (dt) => {
    g.flash = Math.max(0, g.flash - dt); g.pop = g.pop.filter((p) => (p.t -= dt) > 0); g.words = g.words.filter((p) => (p.t -= dt) > 0);
    g.parts = g.parts.filter((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; return p.t > 0; });
    g.pt += dt;
    if (g.phase === 'swap' && g.pt >= 0.16) { if (g.swap.back) { g.swap = null; g.phase = 'idle'; } else { g.swap = null; startBurst(); } }
    else if (g.phase === 'burst') { g.burst.t = g.pt; if (g.pt >= 0.3) explode(); }
    else if (g.phase === 'fall' && g.pt >= 0.32) { g.fall.fill(0); startBurst(); }
  };
  g.click = (x, y) => {
    const i = idx(Math.floor(y / cell), Math.floor(x / cell)); if (g.moves <= 0 || g.phase !== 'idle' || i < 0 || i >= N * N) return;
    if (g.sel < 0 || g.sel === i || !adjacent(g.sel, i)) { g.sel = g.sel === i ? -1 : i; return; }
    const a = g.sel, b = i; g.sel = -1;
    [g.board[a], g.board[b]] = [g.board[b], g.board[a]];
    const ok = matches(g.board).size > 0;
    if (!ok) [g.board[a], g.board[b]] = [g.board[b], g.board[a]];
    else { g.moves -= 1; g.combo = 0; }
    g.swap = { a, b, back: !ok }; g.phase = 'swap'; g.pt = 0;
  };
  g.done = () => (g.moves <= 0 && g.phase === 'idle' && g.flash <= 0 ? { id: 'candy', score: g.score, ...candyReward(g.score), text: `Candy Match: ${g.score} points!` } : null);
  g.draw = (c, w, h, t) => {
    drawTray(c, g, t);      // (23/11, 22/12) a warm tray in the colours of the game's paper and wood (or of the land it is played in), so the sweets stand out
    const ease = (x) => 1 - (1 - Math.min(1, x)) ** 3;
    for (let i = 0; i < N * N; i++) {
      const v = g.board[i]; if (v < 0) continue;
      let [x, y] = centre(i), s = 1;
      if (g.phase === 'fall' && g.fall[i]) y -= g.fall[i] * cell * (1 - ease(g.pt / 0.32));
      if (g.swap) { const o = i === g.swap.a ? g.swap.b : i === g.swap.b ? g.swap.a : -1; if (o >= 0) { const [ox, oy] = centre(o), k = g.swap.back ? Math.sin(Math.min(1, g.pt / 0.16) * Math.PI) * 0.5 : 1 - Math.min(1, g.pt / 0.16); x += (ox - x) * k; y += (oy - y) * k; } }
      if (g.burst && g.burst.cells.has(i)) s = 1 + g.burst.t * 0.45;      // (21/11) "the match effect flashes too much": a gentler swell
      if (i === g.sel) { s *= 1.08 + Math.sin(t * 9) * 0.05; c.fillStyle = 'rgba(255,236,170,.55)'; c.beginPath(); c.arc(x, y, cell * 0.47, 0, 7); c.fill(); c.strokeStyle = '#ffe28a'; c.lineWidth = 3; c.stroke(); }
      const img = CANDY_IMG[v % 6]; let sz = cell * 0.98 * s;
      if (g.burst && g.burst.cells.has(i)) { c.globalAlpha = Math.max(0, 1 - g.burst.t / 0.3); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x, y, cell * 0.5 * s, 0, 7); c.fill(); }
      const idle = !(g.burst && g.burst.cells.has(i)) && g.phase !== 'fall';
      if (idle) {      // (20/11) shadow, a soft coloured glow and a breathing size so the board feels alive
        const br = 1 + 0.015 * Math.sin(t * 2.4 + i * 0.77);
        s *= br; sz = cell * 0.98 * s; y -= Math.sin(t * 2.4 + i * 0.77) * cell * 0.012;
      }
      if (img && img.complete && img.naturalWidth) candyPic(c, v % 6, img, x, y, sz, g.burst && g.burst.cells.has(i) ? '' : CANDY_COL[v % 6]);
      else { const [col, sym] = GEMS[v % KINDS]; c.beginPath(); c.arc(x, y, cell * 0.38 * s, 0, 7); c.fillStyle = col; c.fill(); c.fillStyle = '#fff'; c.font = `800 ${Math.round(cell * 0.34)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sym, x, y + 2); }
      if (idle) {      // twinkle: a four-point star flashes on a few candies in turn
        const ph = (t * 0.9 + i * 0.41) % 11;
        if (ph < 0.6) { const k = Math.sin(ph / 0.6 * Math.PI) * 0.8, r = cell * 0.15 * k, sx = x - cell * 0.17, sy = y - cell * 0.2; c.save(); c.globalAlpha = k; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(sx, sy - r); c.quadraticCurveTo(sx, sy, sx + r, sy); c.quadraticCurveTo(sx, sy, sx, sy + r); c.quadraticCurveTo(sx, sy, sx - r, sy); c.quadraticCurveTo(sx, sy, sx, sy - r); c.fill(); c.restore(); }
      }
      c.globalAlpha = 1;
    }
    for (const p of g.parts) { c.globalAlpha = Math.min(1, p.t * 2.5); c.fillStyle = p.star ? '#fffbe0' : p.col;
      if (p.star) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 8); c.beginPath(); for (let n = 0; n < 10; n++) { const rr = n % 2 ? p.r * 0.45 : p.r * 1.2, a = n * Math.PI / 5; c[n ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.restore(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } }
    c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    drawCandyWords(c, g);
    c.globalAlpha = 1;
  };
  return g;
}

/** Falling Blocks: arrows or WASD move, up/W turns, down/S drops faster, Space drops at once. Ends when the stack reaches the top. */
/** cards: the unit's words; each cleared line shows and reads one of them (18/11: English inside the game). */
export function blocksGame(rnd = Math.random, cards = [], tier = 1) {
  const R = rule('blocks', tier);
  const bag = []; const next = () => { if (!bag.length) { const ks = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; } bag.push(...ks); } return bag.shift(); };
  const g = { title: '🧱 Falling Blocks', help: 'Bấm chuột để xoay · ← → (A D) di chuyển · giữ ↓ (S) để rơi nhanh · Space thả ngay. Mỗi hàng xóa được tặng một từ tiếng Anh, nhớ nó: cuối trò bác Max sẽ hỏi!',
    board: BL.empty(), piece: BL.spawn(next()), nextK: next(), score: 0, lines: 0, timer: 0, over: false, endT: 0, flash: 0, words: [], word: null };
  const pool = [...cards].sort(() => rnd() - 0.5);
  const speed = () => Math.max(0.07, R.fall - Math.floor(g.lines / 3) * 0.04);      // faster again (18/11: "still a bit slow")
  const land = () => {
    const was = [...g.board], p = g.piece, n = BL.lock(g.board, p); g.landed = { was, p, n, id: (g.landed ? g.landed.id : 0) + 1 }; g.lines += n;      // landed: only for the drawing (dust, rows that burst)
    g.score += BL.LINE_SCORE[n] + 5; if (n) g.flash = 0.25;
    if (n && pool.length) { const c = pool[g.words.length % pool.length]; if (!g.words.includes(c)) g.words.push(c); g.word = c; g.wordT = 3.5; speak(c.word, false, 0.8); }      // a word for every clear
    g.piece = BL.spawn(g.nextK); g.nextK = next(); if (!BL.fits(g.board, g.piece)) g.over = true;
  };
  g.info = () => `Điểm ${g.score} · Hàng ${g.lines}`;
  g.key = (code) => {
    if (g.over) return; const p = g.piece;
    if (code === 'ArrowLeft' || code === 'KeyA') g.piece = BL.shift(g.board, p, -1, 0);
    else if (code === 'ArrowRight' || code === 'KeyD') g.piece = BL.shift(g.board, p, 1, 0);
    else if (code === 'ArrowUp' || code === 'KeyW') g.piece = BL.shift(g.board, p, 0, 0, 1);
    else if (code === 'ArrowDown' || code === 'KeyS') { const q = BL.shift(g.board, p, 0, 1); if (q === p) land(); else { g.piece = q; g.score += 1; } g.timer = 0; }
    else if (code === 'Space') { g.piece = BL.drop(g.board, p); g.score += 2; land(); g.timer = 0; }
  };
  g.click = () => { if (!g.over) g.piece = BL.shift(g.board, g.piece, 0, 0, 1); };      // a click turns the piece (17/11)
  g.update = (dt, held) => {
    g.flash = Math.max(0, g.flash - dt); g.wordT = Math.max(0, (g.wordT || 0) - dt); if (g.over) { g.endT += dt; return; }
    const soft = !!held && (held.has('ArrowDown') || held.has('KeyS'));      // (24/11) hold S or ↓ and the piece keeps falling fast
    g.timer += dt; if (g.timer >= (soft ? Math.min(speed(), 0.045) : speed())) { g.timer = 0; const q = BL.shift(g.board, g.piece, 0, 1); if (q === g.piece) land(); else { g.piece = q; if (soft) g.score += 1; } }
  };
  g.done = () => (g.over && g.endT > 0.7 ? { id: 'blocks', score: g.score, ...BL.blocksReward(g.score), words: g.words, text: `Falling Blocks: ${g.score} points, ${g.lines} lines!` } : null);
  g.draw = (c, w, h, t) => drawBlocks(c, g, t);
  return g;
}

/** Archery (21/11: "the top targets are hard to hit with the slingshot: shoot arrows in a straight line instead; a hit target
 *  should fall on a true path"): drag back from the bow and let go, the arrow flies straight along the aim line (shown
 *  in full while aiming). The hit test sweeps the arrow's whole step, so a fast arrow never passes through a target.
 *  The middle of a board scores more (bullseye ×3). A hit target keeps its speed, tips over and falls under gravity with
 *  the arrow stuck in it; drones lose their rotors. Same id 'sling', same rewards. */
export function slingGame(rnd = Math.random, tier = 1) {
  const R = rule('sling', tier);
  const SX = 280, SY = 486, G = 900, SPEED = 1150;
  const g = { title: '🎯 Archery Range', help: 'Nhấn giữ chuột ở cây cung, kéo ngược về sau để ngắm (vạch thẳng chỉ đường bay), thả tay để bắn. Mũi tên bay thẳng. Trúng tâm bia được ×3 điểm. ' + R.shots + ' mũi tên.',
    shots: R.shots, score: 0, hits: 0, aim: null, arrow: null, pop: [], t: 0, endT: 0, targets: [], falling: [], stuck: [] };
  const add = () => { const row = Math.floor(rnd() * 3), drone = rnd() < 0.6, dir = rnd() < 0.5 ? 1 : -1, y = 90 + row * 85 + rnd() * 20;
    g.targets.push({ x: dir > 0 ? -30 : 590, y, yy: y, vx: dir * (26 + rnd() * 34 + row * 8) * R.speed, r: (drone ? 22 : 17) * R.size, drone, col: drone ? ['#e8443a', '#2f6fd0', '#2e9a5a'][Math.floor(rnd() * 3)] : '#f08a2c', ph: rnd() * 6 }); };
  for (let i = 0; i < 5; i++) { add(); g.targets[i].x = 60 + i * 100; }
  g.info = () => `Điểm ${g.score} · Còn ${g.shots + (g.arrow ? 1 : 0)} mũi tên`;
  const dirOf = (a) => { const dx = SX - a.x, dy = SY - a.y, d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d, pull: Math.min(d, 110) }; };
  g.down = (x, y) => { if (!g.arrow && g.shots > 0 && Math.hypot(x - SX, y - SY) < 110) g.aim = { x, y }; };
  g.drag = (x, y) => { if (g.aim) { const dx = x - SX, dy = Math.max(-20, y - SY), d = Math.hypot(dx, dy), m = Math.min(d, 110) / (d || 1); g.aim = { x: SX + dx * m, y: SY + dy * m }; } };
  g.up = () => { if (!g.aim) return; const a = g.aim, d = dirOf(a); g.aim = null; if (d.pull < 14 || d.y > -0.05) return; g.arrow = { x: SX, y: SY, vx: d.x * SPEED, vy: d.y * SPEED }; g.shots -= 1; };
  /** Closest approach of the segment p→q to the circle centre c: the fraction along the step and the distance. */
  const sweep = (px, py, qx, qy, cx, cy) => { const vx = qx - px, vy = qy - py, L2 = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((cx - px) * vx + (cy - py) * vy) / L2)); return { k, d: Math.hypot(px + vx * k - cx, py + vy * k - cy) }; };
  g.update = (dt) => {
    g.t += dt; g.pop = g.pop.filter((p) => (p.t -= dt) > 0);
    for (const tg of g.targets) { tg.x += tg.vx * dt; tg.yy = tg.y + Math.sin(g.t * 3 + tg.ph) * 8; }
    g.targets = g.targets.filter((tg) => tg.x > -60 && tg.x < 620 && !tg.dead); while (g.targets.length < 5) add();
    for (const f of g.falling) { f.vy += G * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.spin * dt; for (const pc of f.bits || []) { pc.vy += G * dt; pc.x += pc.vx * dt; pc.y += pc.vy * dt; pc.r += pc.s * dt; } }
    g.falling = g.falling.filter((f) => f.y < 640);
    const a = g.arrow; if (a) {
      const nx = a.x + a.vx * dt, ny = a.y + a.vy * dt; let best = null;
      for (const tg of g.targets) if (!tg.dead) { const h = sweep(a.x, a.y, nx, ny, tg.x, tg.yy); if (h.d < tg.r + 3 && (!best || h.k < best.h.k)) best = { tg, h }; }
      if (best) {
        const { tg, h } = best, ix = a.x + (nx - a.x) * h.k, iy = a.y + (ny - a.y) * h.k, off = Math.hypot(ix - tg.x, iy - tg.yy) / tg.r, mul = off < 0.25 ? 3 : off < 0.6 ? 2 : 1;
        tg.dead = true; const pts = Math.round((10 + Math.abs(tg.vx) / 3) * mul); g.score += pts; g.hits += 1;
        g.pop.push({ x: tg.x, y: tg.yy, t: 0.9, text: (mul === 3 ? 'BULLSEYE! ' : mul === 2 ? 'Great! ' : '') + '+' + pts });
        const ang = Math.atan2(a.vy, a.vx);
        g.falling.push({ ...tg, y: tg.yy, vx: tg.vx * 0.6 + a.vx * 0.06, vy: -120 + a.vy * 0.05, rot: 0, spin: (tg.vx > 0 ? 1 : -1) * (2 + Math.random() * 3), arrow: { dx: ix - tg.x, dy: iy - tg.yy, ang },
          bits: tg.drone ? [-1, 1].map((sx) => ({ x: tg.x + sx * tg.r * 1.3, y: tg.yy - tg.r * 1.3, vx: sx * (80 + Math.random() * 60), vy: -200 - Math.random() * 80, r: 0, s: sx * 9 })) : null });
        g.arrow = null;
      } else { a.x = nx; a.y = ny; if (a.y < -40 || a.x < -40 || a.x > 600) g.arrow = null; }
    }
    if (g.shots <= 0 && !g.arrow) g.endT += dt;
  };
  g.done = () => (g.endT > 0.8 && !g.falling.length ? { id: 'sling', score: g.score, gold: Math.min(30, Math.floor(g.score / 12)), exp: Math.min(40, Math.floor(g.score / 8)), text: `Archery: ${g.hits} hits, ${g.score} points!` } : null);
  g.draw = (c, w, h, t) => {      // what the picture needs to know of the shot: the way of the arrow and the first target on it
    const a = g.aim || { x: SX, y: SY + 0.01 }, d = dirOf(a); let hit = null;
    if (g.aim) for (const tg of g.targets) { const s = sweep(SX, SY, SX + d.x * 900, SY + d.y * 900, tg.x, tg.yy); if (s.d < tg.r && (!hit || s.k < hit.k)) hit = { k: s.k, tg }; }
    drawRange(c, g, t, { x: a.x, y: a.y, d, pull: d.pull, hit });
  };
  return g;
}

/** Letter lock: the Vietnamese meaning is shown; click the letter tiles in order to spell the English word. */
export function spellGame(card, rnd = Math.random) {
  const tl = SP.tiles(card.word, rnd), st = { word: card.word, typed: '', wrong: 0 };
  const cols = Math.min(7, tl.length), rows = Math.ceil(tl.length / cols), size = Math.min(70, Math.floor(500 / cols) - 8);
  const tileAt = (i) => { const r = Math.floor(i / cols), k = i % cols, n = Math.min(cols, tl.length - r * cols); return [280 - (n * (size + 8)) / 2 + k * (size + 8) + 4, 392 + r * (size + 8)]; };      // (22/12) lower than before (330): the chest got the room above; the clicks ask the same function
  const g = { title: '🔒 Word Chest', help: card.example ? 'Đọc câu tiếng Anh, tìm từ còn thiếu (nghĩa ở dưới câu) rồi bấm các chữ cái theo đúng thứ tự. Bấm sai không sao, chỉ ít vàng hơn.' : 'Ghép chữ tiếng Anh theo nghĩa tiếng Việt: bấm các chữ cái theo đúng thứ tự. Bấm sai không sao, chỉ ít vàng hơn.', shake: 0, endT: 0, hint: false, card };
  g.info = () => `Sai ${st.wrong} lần`;
  g.click = (x, y) => {
    if (st.typed.length === SP.letters(card.word).length) return;
    for (let i = 0; i < tl.length; i++) { const [tx, ty] = tileAt(i); if (x >= tx && x <= tx + size && y >= ty && y <= ty + size) { const r = SP.press(st, tl, i); if (r === 'wrong') { g.shake = 0.35; if (st.wrong >= 3) g.hint = true; } return; } }
  };
  g.key = (code) => { if (st.typed.length === SP.letters(card.word).length) return; const m = /^Key([A-Z])$/.exec(code); if (!m) return; const ch = m[1].toLowerCase(), i = tl.findIndex((t) => !t.used && t.ch === ch); const r = i >= 0 ? SP.press(st, tl, i) : (st.wrong += 1, 'wrong'); if (r === 'wrong') { g.shake = 0.35; if (st.wrong >= 3) g.hint = true; } };
  g.update = (dt) => { g.shake = Math.max(0, g.shake - dt); if (st.typed.length === SP.letters(card.word).length) g.endT += dt; };
  g.done = () => (g.endT > 0.9 ? { id: 'chest', card, wrong: st.wrong, ...SP.chestReward(st.wrong), text: `The chest is open: "${card.word}"!` } : null);
  g.state = st; g.tiles = tl; g.tileAt = tileAt; g.size = size;
  g.draw = (c, w, h, t) => drawCave(c, g, t);
  return g;
}

/** Kart Race (18/11: "no mission, no rivals, ugly carts"): hold ← → (A D) to steer on a winding road, race three rival
 *  karts and spell English words: the Vietnamese meaning is shown at the top, letter coins lie on the road, drive
 *  through the next letter of the word. A finished word is read aloud and scores a bonus; a wrong letter slows you.
 *  Rocks cost a heart, mud slows you down. 60 seconds, 3 hearts; the final place pays extra. */
export function raceGame(rnd = Math.random, cards = [], tier = 1) {
  const R = rule('race', tier);
  const words = cards.filter((c) => SP.spellable(c.word) && SP.letters(c.word).length >= 3 && SP.letters(c.word).length <= 9).sort(() => rnd() - 0.5);
  const g = { big: true, title: '🏎 Kart Race', help: 'Giữ ← → (A D) để lái. Ăn đồng xu vàng, né đá, tránh bùn, vượt 3 xe đối thủ trong 60 giây.', help: 'Giữ ← → (A D) để lái. Đi qua đồng xu có CHỮ CÁI TIẾP THEO của từ tiếng Anh (nghĩa ở trên cùng) để ghép từ. Né đá, tránh bùn, vượt 3 xe đối thủ. 60 giây, 3 tim.',
    x: 280, coins: 0, time: 60, hearts: 3, dist: 0, speed: 250, things: [], next: 0.5, hurt: 0, endT: 0, steer: 0, done_: [], wi: 0, got: 0, bad: 0, flash: 0, bonus: 0,
    rivals: [['#2f6fd0', 160, 0.98], ['#2e9a5a', 300, 1.0], ['#8a4ad0', 440, 1.02]].map(([col, ahead, k], i) => ({ col, d: ahead, k: k + R.rival, off: (i - 1) * 60, ph: i * 2, num: i + 2 })) };
  const roadAt = (y) => 280 + Math.sin((g.dist - y) / 260) * 90;          // centre of the road at screen height y
  const word = () => words[g.wi % Math.max(1, words.length)], need = () => (word() ? SP.letters(word().word)[g.got] : '');
  const place = () => 1 + g.rivals.filter((r) => r.d > g.dist).length;
  g.info = () => `❤ ${g.hearts} · 🏁 hạng ${place()}/4 · 🔤 ${g.done_.length} từ · ⏱ ${Math.max(0, Math.ceil(g.time))} s`;
  g.update = (dt, held) => {
    g.flash = Math.max(0, g.flash - dt);
    if (g.time <= 0 || g.hearts <= 0) { g.endT += dt; return; }
    g.time -= dt; g.speed = Math.min(g.speed + dt * 40, 250 + (60 - g.time) * 6); g.dist += g.speed * dt; g.hurt = Math.max(0, g.hurt - dt);
    const steer = ((held.has('ArrowRight') || held.has('KeyD')) ? 1 : 0) - ((held.has('ArrowLeft') || held.has('KeyA')) ? 1 : 0);
    g.x = Math.max(40, Math.min(520, g.x + steer * 330 * dt)); g.steer = steer;
    for (const r of g.rivals) {               // rivals keep a steady pace near the player's best, weaving a little
      r.d += (235 + (60 - g.time) * 5.2) * r.k * dt; r.off = Math.sin((r.d + r.ph * 100) / 180) * 70;
      const ry = 470 - (r.d - g.dist), rx = roadAt(ry) + r.off;
      if (Math.abs(ry - 470) < 44 && Math.abs(rx - g.x) < 40) { g.speed *= 0.86; g.x += Math.sign(g.x - rx || 1) * 18; r.d += 6; raceSfx('bump'); }   // bump
    }
    g.next -= dt;
    if (g.next <= 0) {
      g.next = Math.max(0.3, 0.7 - (60 - g.time) * 0.005) * (0.75 + rnd() * 0.5) * R.gap;
      const roll = rnd(), off = (rnd() - 0.5) * 160;
      if (roll < 0.5 && word()) { const right = rnd() < 0.55, abc = 'abcdefghijklmnopqrstuvwxyz'; let ch = need(); if (!right) { do ch = abc[Math.floor(rnd() * 26)]; while (ch === need()); } g.things.push({ kind: 'letter', ch, off, y: -30 }); }
      else if (roll < 0.45) g.things.push({ kind: 'coin', off, y: -30 });      // 18/11: no spelling while racing, just coins
      else g.things.push({ kind: roll < 0.8 ? 'rock' : 'mud', off, y: -30 });
    }
    for (const t of g.things) {
      t.y += g.speed * dt; const tx = roadAt(t.y) + t.off;
      if (!t.hit && Math.abs(t.y - 470) < 24 && Math.abs(tx - g.x) < (t.kind === 'mud' ? 30 : 24)) {
        t.hit = true;
        if (t.kind === 'coin') { g.coins += 1; g.bonus += 6; raceSfx('coin'); }
        else if (t.kind === 'letter') {
          if (t.ch === need()) { g.got += 1; g.bonus += 5; if (g.got >= SP.letters(word().word).length) { g.done_.push(word()); g.bonus += 40; speak(word().word, false, 0.85); g.wi += 1; g.got = 0; g.flash = 0.8; raceSfx('boost'); g.speed += 80; } }
          else { g.bad += 1; g.speed *= 0.8; g.hurt = 0.3; raceSfx('skid'); }
        } else if (g.hurt <= 0) { raceSfx(t.kind === 'rock' ? 'bump' : 'skid'); if (t.kind === 'rock') { g.hearts -= 1; g.shake = 1; } g.hurt = t.kind === 'rock' ? 1.0 : 0.6; g.speed *= t.kind === 'rock' ? 0.5 : 0.65; }
      }
    }
    if (Math.abs(g.x - roadAt(470)) > 162) { g.dist -= g.speed * dt * 0.5; g.speed *= 0.99; }      // off the road: slow
    g.things = g.things.filter((t) => t.y < 600 && !(t.hit && (t.kind === 'letter' || t.kind === 'coin')));
  };
  const score = () => Math.floor(g.dist / 100) + g.hearts * 20 + g.bonus + (4 - place()) * 30;
  g.done = () => (g.endT > 0.8 ? { id: 'race2', score: score(), gold: Math.min(40, g.done_.length * 6 + g.coins * 2 + (4 - place()) * 4 + g.hearts * 2), exp: Math.min(50, Math.floor(score() / 6)), words: g.done_,
    text: g.hearts > 0 ? `Race over: place ${place()} of 4, ${g.coins} coins!` : `Crash! Place ${place()}, ${g.coins} coins.` } : null);
  // drawing: grass with flowers, a curbed road with lane marks, shaded rocks, mud with ripples, letter coins, top-down karts
  const kart = (c, x, y, col, num, tilt, ghost) => {
    const img = RACE_IMG[KART_OF[col]];
    if (img && img.complete && img.naturalWidth) {      // Blender sprite (18/11: "the kart is too big for the road")
      c.save(); c.translate(x, y); c.rotate(tilt); if (ghost) c.globalAlpha = 0.5;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(3, 5, 17, 25, 0, 0, 7); c.fill();
      c.drawImage(img, -19, -29, 38, 57); c.restore(); return;
    }
    c.save(); c.translate(x, y); c.rotate(tilt); if (ghost) c.globalAlpha = 0.5;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(4, 6, 26, 34, 0, 0, 7); c.fill();
    c.fillStyle = '#1c1c22'; for (const [wx, wy] of [[-24, -18], [24, -18], [-25, 18], [25, 18]]) { c.beginPath(); c.roundRect(wx - 7, wy - 10, 14, 20, 4); c.fill(); c.fillStyle = '#6a6a74'; c.fillRect(wx - 2, wy - 6, 4, 12); c.fillStyle = '#1c1c22'; }
    const body = c.createLinearGradient(-20, 0, 20, 0); body.addColorStop(0, col); body.addColorStop(0.5, '#ffffff'); body.addColorStop(0.55, col); body.addColorStop(1, col);
    c.fillStyle = body; c.beginPath(); c.moveTo(-16, -34); c.quadraticCurveTo(0, -42, 16, -34); c.lineTo(19, 26); c.quadraticCurveTo(0, 32, -19, 26); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#222'; c.fillRect(-22, 24, 44, 7);                   // rear wing
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(0, -16, 7, 0, 7); c.fill(); c.fillStyle = '#222'; c.font = '800 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 0, -15.5);
    const helm = c.createRadialGradient(-3, 2, 1, 0, 4, 10); helm.addColorStop(0, '#ffffff'); helm.addColorStop(1, col === '#e8443a' ? '#ffd23c' : '#d8d8e0'); c.fillStyle = helm; c.beginPath(); c.arc(0, 5, 9, 0, 7); c.fill();
    c.fillStyle = '#2a3440'; c.fillRect(-6, -1, 12, 4);                 // visor
    c.restore(); c.textBaseline = 'alphabetic';
  };
  // (21/11) "the race graphics look dull": a chase view behind the kart. The game still runs in the flat top-down space
  // above (y down the screen, the kart at y 470); only the drawing projects it: depth d = 500 - y, scale s = K / (d + Z0).
  const HOR = 196, CAMH = 286, Z0 = 92, K = 122, view = { x: 280, shake: 0 }, dust = [];
  const proj = (x, y) => { const d = 500 - y, z = d + Z0; if (z < 24) return null; const s = K / z; return { x: 280 + (x - view.x) * s, y: HOR + CAMH * s, s }; };
  const rearKart = (c, p, col, num, tilt, me) => {
    const s = p.s * (me ? 1.15 : 1); c.save(); c.translate(p.x, p.y); c.scale(s, s); c.rotate(tilt * 0.6);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 4, 40, 9, 0, 0, 7); c.fill();
    c.fillStyle = '#18181e'; for (const sx of [-1, 1]) { c.beginPath(); c.roundRect(sx * 30 - 9, -22, 18, 26, 5); c.fill(); }
    c.fillStyle = '#3a3a44'; for (const sx of [-1, 1]) c.fillRect(sx * 30 - 6, -16, 12, 3);
    const b = c.createLinearGradient(0, -38, 0, 0); b.addColorStop(0, '#ffffff'); b.addColorStop(0.25, col); b.addColorStop(1, col); c.fillStyle = b;
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(-20, -26); c.quadraticCurveTo(0, -34, 20, -26); c.lineTo(24, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#22222a'; c.fillRect(-26, -40, 52, 7); c.fillRect(-3, -34, 6, 8);      // rear wing on its post
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-9, -15, 18, 11, 3); c.fill(); c.fillStyle = '#222'; c.font = '800 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 0, -9.5);
    const hm = c.createRadialGradient(-4, -50, 2, 0, -46, 13); hm.addColorStop(0, '#ffffff'); hm.addColorStop(1, me ? '#ffd23c' : '#d0d4dc'); c.fillStyle = hm; c.beginPath(); c.arc(0, -46, 11, 0, 7); c.fill();
    c.fillStyle = me ? '#e8443a' : col; c.fillRect(-11, -47, 22, 3);
    c.fillStyle = '#ff5a3a'; for (const sx of [-1, 1]) c.fillRect(sx * 17 - 3, -6, 6, 3);      // tail lights
    c.restore(); c.textBaseline = 'alphabetic';
  };
  g.draw = (c, w, h, t) => {
    if (!g.engineOn && g.time > 0 && g.hearts > 0) { g.engineOn = true; startEngine(); }
    if (g.engineOn) { engineSpeed(Math.min(1.2, g.speed / 560) * (g.time > 0 && g.hearts > 0 ? 1 : 0.2)); if (g.time <= 0 || g.hearts <= 0) { g.engineOn = false; stopEngine(); } }
    if (g.shake) { view.shake = g.shake; g.shake = 0; } view.x += (g.x - view.x) * 0.12; view.shake = Math.max(0, view.shake - 0.05);
    const sk = view.shake ? (Math.random() - 0.5) * 8 * view.shake : 0; c.save(); c.translate(sk, sk * 0.5);
    // sky, sun, clouds and hills that drift on the curves
    const sky = c.createLinearGradient(0, 0, 0, HOR + 20); sky.addColorStop(0, '#5fb2f0'); sky.addColorStop(1, '#cfeeff'); c.fillStyle = sky; c.fillRect(-10, -10, w + 20, HOR + 30);
    const bend = Math.sin(g.dist / 260) * 60; c.fillStyle = 'rgba(255,246,200,.9)'; c.beginPath(); c.arc(430 - bend * 0.3, 60, 26, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const cx = ((i * 170 - bend * 0.5 + t * 6) % 760) - 100, cy = 40 + (i % 2) * 34; c.beginPath(); c.ellipse(cx, cy, 44, 13, 0, 0, 7); c.ellipse(cx + 24, cy - 8, 26, 12, 0, 0, 7); c.fill(); }
    for (const [col, amp, off, base] of [['#8fc8a0', 26, 0.7, HOR - 6], ['#5fa860', 18, 1.6, HOR + 2]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-10, HOR + 30); for (let x = -10; x <= w + 10; x += 20) c.lineTo(x, base - amp * (0.6 + 0.4 * Math.sin((x - bend * off) / 70)) - 10 * Math.sin((x - bend) / 23)); c.lineTo(w + 10, HOR + 30); c.closePath(); c.fill(); }
    // ground and road, far to near, as trapezoids between projected rows
    let prev = null;
    for (let y = -40; y <= 600; y += 8) {
      const cx = roadAt(y), a = proj(cx, y); if (!a) continue;
      if (prev) {
        const band = Math.floor((g.dist - y) / 48) % 2 === 0, s0 = prev.s, s1 = a.s, edge = (p, s, k) => p.x + k * s;
        c.fillStyle = band ? '#5fb03c' : '#6cbc46'; c.fillRect(-10, prev.y, w + 20, a.y - prev.y + 1);
        const quad = (k0, k1, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(edge(prev, s0, k0), prev.y); c.lineTo(edge(prev, s0, k1), prev.y); c.lineTo(edge(a, s1, k1), a.y + 1); c.lineTo(edge(a, s1, k0), a.y + 1); c.closePath(); c.fill(); };
        quad(-212, 212, band ? '#c8b07a' : '#bfa56e');      // dirt shoulder   (23/11: the road is wider, 340 instead of 240)
        quad(-186, 186, band ? '#ffffff' : '#e2483e');      // curbs
        quad(-170, 170, band ? '#62666e' : '#5a5e66');      // asphalt
        if (Math.floor((g.dist - y) / 70) % 2) { quad(-62, -54, 'rgba(255,255,255,.8)'); quad(54, 62, 'rgba(255,255,255,.8)'); }
      }
      prev = a;
    }
    // everything standing on the track, far first: trees and flowers beside it, the things, the rivals, the player
    const items = [];
    for (let i = 0; i < 14; i++) { const y = ((i * 71 + g.dist) % 660) - 40, side = i % 2 ? 1 : -1; items.push({ y, draw: (p) => { const ti = RACE_IMG.tree, sz = 96 * p.s; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(p.x, p.y, sz * 0.4, sz * 0.1, 0, 0, 7); c.fill(); if (ti && ti.complete && ti.naturalWidth) c.drawImage(ti, p.x - sz / 2, p.y - sz * 0.9, sz, sz); else { c.fillStyle = '#7a4a24'; c.fillRect(p.x - 4 * p.s, p.y - 30 * p.s, 8 * p.s, 30 * p.s); c.fillStyle = '#3f9a3a'; c.beginPath(); c.arc(p.x, p.y - 44 * p.s, 26 * p.s, 0, 7); c.fill(); } }, x: roadAt(y) + side * (200 + (i % 3) * 40) }); }
    for (const tg of g.things) items.push({ y: tg.y, x: roadAt(tg.y) + tg.off, draw: (p) => {
      const spr = RACE_IMG[tg.kind];
      if (tg.kind === 'coin' || tg.kind === 'letter') { const r = 20 * p.s, wob = 0.75 + 0.25 * Math.abs(Math.cos(t * 4 + tg.off)), cy = p.y - r * 1.3;
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(p.x, p.y, r, r * 0.25, 0, 0, 7); c.fill();
        const co = c.createRadialGradient(p.x - r * 0.3, cy - r * 0.35, 1, p.x, cy, r); co.addColorStop(0, '#fff6c0'); co.addColorStop(1, '#e0a020'); c.fillStyle = co; c.beginPath(); c.ellipse(p.x, cy, r * wob, r, 0, 0, 7); c.fill(); c.strokeStyle = '#9a6a10'; c.lineWidth = Math.max(1, 2.5 * p.s); c.stroke();
        c.fillStyle = '#4a2a10'; c.font = `900 ${Math.max(8, Math.round(24 * p.s))}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tg.kind === 'coin' ? '$' : tg.ch.toUpperCase(), p.x, cy + 1); c.textBaseline = 'alphabetic'; return; }
      if (spr && spr.complete && spr.naturalWidth) { const sz = (tg.kind === 'mud' ? 80 : 54) * p.s; c.drawImage(spr, p.x - sz / 2, p.y - sz * (tg.kind === 'mud' ? 0.35 : 0.8), sz, sz * (tg.kind === 'mud' ? 0.5 : 1)); return; }
      if (tg.kind === 'rock') { const r = 24 * p.s; c.fillStyle = '#7a7670'; c.beginPath(); c.ellipse(p.x, p.y - r * 0.5, r, r * 0.7, 0, 0, 7); c.fill(); }
      else { c.fillStyle = 'rgba(96,62,28,.85)'; c.beginPath(); c.ellipse(p.x, p.y, 38 * p.s, 10 * p.s, 0, 0, 7); c.fill(); } } });
    for (const r of g.rivals) { const ry = 470 - (r.d - g.dist); if (ry > -60 && ry < 620) items.push({ y: ry, x: roadAt(ry) + r.off, draw: (p) => rearKart(c, p, r.col, r.num, Math.cos((r.d + r.ph * 100) / 180) * 0.25, false) }); }
    items.push({ y: 470, x: g.x, draw: (p) => { if (!(g.hurt > 0 && Math.floor(t * 12) % 2)) rearKart(c, p, '#e8443a', 1, g.steer * 0.18, true); } });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) { const p = proj(it.x, it.y); if (p && p.y < h + 80) it.draw(p); }
    // dust behind the wheels, speed lines on a fast stretch
    const me = proj(g.x, 470); if (me && g.time > 0) { const off = Math.abs(g.x - roadAt(470)) > 162; if (Math.random() < (off ? 0.9 : 0.35)) for (const sx of [-1, 1]) dust.push({ x: me.x + sx * 34 * me.s, y: me.y, vx: sx * 20 + (Math.random() - 0.5) * 30, vy: 30 + Math.random() * 40, t: 0, col: off ? '#b89a60' : '#d8d8d8' }); }
    for (const d of dust) { d.t += 1 / 60; d.x += d.vx / 60; d.y += d.vy / 60; c.globalAlpha = Math.max(0, 0.5 - d.t); c.fillStyle = d.col; c.beginPath(); c.arc(d.x, d.y, 4 + d.t * 30, 0, 7); c.fill(); } c.globalAlpha = 1;
    for (let i = dust.length - 1; i >= 0; i--) if (dust[i].t > 0.5) dust.splice(i, 1);
    if (g.speed > 420) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28 + t, r0 = 200 + ((t * 600 + i * 70) % 160); c.beginPath(); c.moveTo(280 + Math.cos(a) * r0, 330 + Math.sin(a) * r0 * 0.6); c.lineTo(280 + Math.cos(a) * (r0 + 40), 330 + Math.sin(a) * (r0 + 40) * 0.6); c.stroke(); } }
    c.restore();
    // the word to spell: Vietnamese meaning, then the letters found so far; the place and speed
    const wd = word();
    c.fillStyle = g.flash > 0 ? 'rgba(255,241,184,.95)' : 'rgba(255,248,230,.92)'; c.beginPath(); c.roundRect(110, 8, 340, 64, 14); c.fill(); c.strokeStyle = '#b98a52'; c.lineWidth = 3; c.stroke();
    c.textAlign = 'center'; c.fillStyle = '#7a3e00'; c.font = '700 16px sans-serif';
    if (wd) { c.fillText(`Spell: "${wd.vi}"`, 280, 32, 320); const L2 = SP.letters(wd.word); c.font = '900 22px monospace'; c.fillStyle = '#2a5a9a'; c.fillText(L2.map((ch, i) => (i < g.got ? ch.toUpperCase() : '_')).join(' '), 280, 60, 320); }
    else { c.fillText(`🪙 ${g.coins} xu · Né đá, vượt đối thủ!`, 280, 46); }
    c.fillStyle = 'rgba(20,20,30,.6)'; c.beginPath(); c.roundRect(12, 500, 120, 48, 10); c.fill(); c.fillStyle = '#fff'; c.font = '900 22px system-ui'; c.textAlign = 'left'; c.fillText(`${Math.round(g.speed / 4)} km/h`, 22, 532); c.font = '800 20px system-ui'; c.textAlign = 'right'; c.fillStyle = 'rgba(20,20,30,.6)'; c.beginPath(); c.roundRect(w - 112, 500, 100, 48, 10); c.fill(); c.fillStyle = '#ffd23c'; c.fillText(`${place()}/4`, w - 24, 532); c.textAlign = 'center';
    if (g.time <= 0 || g.hearts <= 0) { c.fillStyle = 'rgba(255,244,220,.94)'; c.fillRect(110, 220, 340, 100); c.fillStyle = '#4a2a10'; c.font = '800 30px sans-serif'; c.fillText(g.hearts > 0 ? `Finish! Place ${place()}` : 'Crash!', 280, 262); c.font = '700 18px sans-serif'; c.fillText(`${g.done_.length} words spelled`, 280, 296); }
  };
  return g;
}

/** Marks a game with its tier: the name shows the version and the result carries the tier so the pay can grow with it. */
export function withTier(g, tier) {
  g.title += ` · ${TIER_NAME[tier]}`; g.tier = tier;
  const done = g.done; g.done = () => { const r = done(); if (r) r.tier = tier; return r; };
  return g;
}
