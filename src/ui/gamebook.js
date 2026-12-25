// (25/12, turn 155) The drawing of the tab '🎮 Trò chơi' in the quest book (ui/journal.js); what it says comes from core/gamebook.js.
// Its own look: an album. On top the stars, then up to three PICTURE TICKETS (the scene of the game's own level map with its host) for what
// to play next, then the other games of this land on cards with an arrow, then the other lands as plain lines. A level is a stepping stone in
// the colours of the level maps (ui/levels.js): green with its stars = won, yellow = open and waiting, grey = closed.
import * as K from './art/kit.js';
import * as P from './art/pics.js';
import { mummy } from './pyramid_art.js';
import { BOARDS } from './deep/index.js';
import { wayTo } from '../core/gamebook.js';

// one column: a phone, or the book docked in a house on a small screen (its own width counts, not that of the window)
const SLIM = '#journal .gb .next, #journal .gb .grid { grid-template-columns:1fr; } #journal .gb .far { columns:1; } #journal .gb .tk .st { gap:3px; } #journal .gb .tk .st i { width:23px; } #journal .gb .sky { flex-wrap:wrap; } #journal .gb .sky .gift { flex-basis:100%; }';
export const CSS = `
#journal .gb { font-size:14px; line-height:1.3; }
#journal .gb .sky { display:flex; align-items:center; gap:10px; padding:6px 14px 6px 8px; border-radius:14px; background:linear-gradient(95deg,#2f4a86,#5a4c9c 70%,#7a5aa8); color:#fff; }
#journal .gb .sky .big { position:relative; flex:none; width:58px; height:44px; font-size:17px; font-weight:900; color:#5a3200; }
#journal .gb .sky .big::before { content:'★'; position:absolute; inset:0; text-align:center; font-size:56px; line-height:42px; color:#ffd23c; text-shadow:0 2px 0 #b06a00; } #journal .gb .sky .big span { position:absolute; inset:7px 0 0; text-align:center; line-height:36px; } #journal .gb .sky .big.wide { font-size:14px; }
#journal .gb .sky .tx { flex:1; min-width:0; font-weight:700; } #journal .gb .sky b { font-size:16px; } #journal .gb .sky small { display:block; font-size:12.5px; font-weight:600; color:#dfe4ff; }
#journal .gb .sky .gift { flex:1; min-width:0; font-size:12.5px; font-weight:700; } #journal .gb .sky .gift i { display:block; height:9px; margin-top:4px; border-radius:6px; background:rgba(255,255,255,.25); overflow:hidden; } #journal .gb .sky .gift u { display:block; height:100%; border-radius:6px; background:#ffd23c; }
#journal .gb h4 { margin:12px 2px 6px; font-size:15px; display:flex; gap:8px; align-items:baseline; } #journal .gb h4 { white-space:nowrap; } #journal .gb h4 span { white-space:normal; font-size:12.5px; font-weight:600; color:#7a5626; }
#journal .gb .next { display:grid; grid-template-columns:1.62fr 1fr; grid-auto-rows:1fr; gap:8px; } #journal .gb .next.one { grid-template-columns:1fr; }
#journal .gb .tk { position:relative; display:flex; min-width:0; background:#fff; border:2px solid #c99a55; border-radius:14px; overflow:hidden; box-shadow:0 3px 0 rgba(122,74,26,.22); }
#journal .gb .tk canvas { flex:none; align-self:stretch; object-fit:cover; border-right:2px dashed #d9b98a; background:#cfe6ee; } #journal .gb .tk .in { flex:1; min-width:0; padding:8px 10px; display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:2px; }
#journal .gb .tk.main { grid-row:span 2; border:3px solid #e2952a; } #journal .gb .tk.main canvas { width:42%; min-height:184px; } #journal .gb .tk.side canvas { width:78px; min-height:88px; }
#journal .gb .tk .up { font-size:12px; font-weight:800; color:#b04a12; } #journal .gb .tk .nm { font-size:15.5px; font-weight:900; } #journal .gb .tk.main .nm { font-size:20px; }
#journal .gb .tk .lv { font-size:13px; } #journal .gb .tk.main .lv { font-size:15px; font-weight:700; } #journal .gb .tk .vi, #journal .gb .way { font-size:12.5px; color:#6a4a20; }
#journal .gb button.go { padding:4px 12px; background:#ffb93c; white-space:nowrap; } #journal .gb .tk.main button.go { margin-top:5px; padding:6px 18px; font-size:15px; background:#5fae46; border-color:#2f6a22; color:#fff; } #journal .gb .tk.side button.go { margin-top:3px; padding:2px 12px; } #journal .gb button.go.on, #journal .gb .tk.main button.go.on { background:#fff; border-color:#b0422a; color:#b0422a; }
#journal .gb .st { display:flex; gap:4px; } #journal .gb .st i { font-style:normal; width:27px; text-align:center; } #journal .gb .st i b { display:block; height:16px; line-height:15px; border-radius:50%/58%; font-size:11px; font-weight:800; background:#dcd8cb; color:#8d8878; border-bottom:3px solid #b9b4a5; box-sizing:content-box; }
#journal .gb .st i.won b { background:#bfe59a; color:#24401a; border-color:#6fae4c; } #journal .gb .st i.open b { background:#ffe08a; color:#6a3c00; border-color:#e0a13c; box-shadow:0 0 0 2px #e2801a; } #journal .gb .st i em { display:block; height:9px; font-style:normal; font-size:8.5px; line-height:10px; letter-spacing:-.4px; color:#e09a00; } #journal .gb .st i em s { text-decoration:none; color:#d3c7a8; }
#journal .gb .grid { display:grid; grid-template-columns:1fr 1fr; gap:6px 8px; } #journal .gb .g { display:grid; grid-template-columns:30px 1fr auto; gap:2px 7px; align-items:center; min-width:0; } #journal .gb .g .ic { font-size:21px; text-align:center; } #journal .gb .g .nm { font-weight:800; } #journal .gb .g .nm small { font-size:12.5px; font-weight:600; color:#7a5626; }
#journal .gb .grid .g { background:#fff; border:2px solid #dcc094; border-radius:12px; padding:5px 8px 4px; }
#journal .gb .far { columns:2; column-gap:18px; margin-top:10px; } #journal .gb .land { break-inside:avoid; padding-bottom:6px; } #journal .gb .land .g { padding:4px 0 3px 4px; border-top:1px dashed #cfae78; } #journal .gb .land h4 { margin-top:0; padding-top:4px; } #journal .gb .land .new { padding:5px 4px 4px; border-top:1px dashed #cfae78; font-size:13px; color:#6a4a20; } #journal .gb .land .new span { white-space:nowrap; margin-right:9px; } #journal .gb .st.full { display:inline-block; margin:2px 0; font-weight:800; font-size:12.5px; color:#9a6a00; background:#ffe9a0; border-radius:8px; padding:1px 8px; }
#journal .gb .later { margin:10px 2px 2px; font-size:13px; color:#7a6a50; }
@media (max-width:500px) { ${SLIM} } @container (max-width:480px) { ${SLIM} }
@container (max-width:640px) { #journal .gb .grid { grid-template-columns:1fr; } #journal .gb .sky { gap:6px; padding-right:10px; } }`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** The levels as stepping stones; the thirty rooms of the pyramid as a number. */
function stones(q) {
  const tip = `★ ${q.sum}/${q.max}`; if (q.done) return `<div class="st full">${tip} · đủ hết sao!</div>`;
  if (q.n > 8) return `<div class="st full">${tip} · ${cap(q.word)} ${q.top}/${q.n}</div>`;
  return `<div class="st" title="${tip}">${q.stars.map((s, i) => `<i class="${s ? 'won' : i + 1 === q.open ? 'open' : ''}"><b>${i + 1}</b><em>${s ? '★'.repeat(s) + `<s>${'★'.repeat(3 - s)}</s>` : ''}</em></i>`).join('')}</div>`;
}
const isWish = (q, wish) => !!wish && wish.id === q.host.id && wish.en === q.en && wish.region === q.host.region;
const button = (q, wish, long) => (isWish(q, wish) ? `<button class="go on" data-a="wish" data-v="" title="Thôi, không đi nữa">${long ? 'Thôi, không đi' : 'Thôi'}</button>` : `<button class="go" data-a="wish" data-v="${q.id}">${long ? `Đi tới ${esc(q.host.name)}` : 'Đi'}</button>`);
const where = (q) => (q.id && ['fireflies', 'vault', 'courier', 'workshop'].includes(q.id) && q.host.id === 'lantern_fair' ? `${q.host.name}, Hội Đèn` : q.host.name) + (q.host.guest ? ' 🎪' : '');

function ticket(q, i, wish) {
  const main = !i, up = q.fresh ? `${cap(q.word)} mới mở` : q.played ? 'Đang chơi dở' : 'Trò con chưa chơi', lv = q.level ? `Màn ${q.open}: ${esc(q.level.en)}` : `Phòng ${q.open}`;
  const gift = main && q.gift && !q.gift.have && !q.host.guest ? `<div class="vi">🎁 Quà cho nhà: ${esc(q.gift.vi)}</div>` : '';
  return `<div class="tk ${main ? 'main' : 'side'}"><canvas data-pic="${i}" width="${main ? 400 : 200}" height="${main ? 400 : 230}"></canvas><div class="in">
    <div class="up">${up}</div><div class="nm">${esc(q.en)}</div><div class="lv">${lv}</div>${main && q.level ? `<div class="vi">${esc(q.level.vi)}</div>` : ''}${main ? stones(q) : ''}${gift}
    ${q.r.d ? `<div class="way">📍 ${esc(q.host.name)} · ${wayTo(q.host, q.r)}</div>` : `${main && q.host.guest ? '<div class="way">🎪 Trò khách tuần này</div>' : ''}${main && where(q) !== q.host.name && !q.host.guest ? `<div class="way">📍 ${esc(where(q))}</div>` : ''}${button(q, wish, true)}`}</div></div>`;
}
const line = (q, wish, go) => `<div class="g"><span class="ic">${q.icon}</span><div><div class="nm">${esc(q.en)} <small>${esc(where(q))}</small></div>${stones(q)}</div><div>${go ? button(q, wish, false) : ''}</div></div>`;

/** The tab as HTML. b: gameBook(…) of core/gamebook.js, wish: the host the arrow leads to now (or null). */
export function html(b, wish = null) {
  const none = !b.total, g = b.gift, here = b.lands.filter((l) => !l.r.d), far = b.lands.filter((l) => l.r.d);
  // things she has the stars for already (an old save) come first; then the next thing; then the star jar, which goes on filling up
  const say = b.due.length ? `🎁 ${b.due.length > 1 ? `${b.due.length} món quà` : 'Một món quà'} đang chờ con: chơi xong một trò là quà về nhà.` : g ? (g.jar ? `⭐ Thêm ${g.left} sao nữa, lọ sao ở nhà sẽ đầy thêm` : `🎁 Thêm ${g.left} sao nữa là nhà con có ${esc(g.vi)}`) : '⭐ Lọ sao ở nhà con đã đầy tới nắp!';
  const gift = g && !b.due.length ? `<div class="gift">${say}<i><u style="width:${Math.round((b.total - g.from) / (g.stars - g.from) * 100)}%"></u></i></div>` : `<div class="gift">${say}</div>`;
  const sky = `<div class="sky"><div class="big${b.total > 99 ? ' wide' : ''}"><span>${b.total}</span></div><div class="tx"><b>${none ? 'Chưa có ngôi sao nào' : `Con có ${b.total} ngôi sao`}</b><small>${none ? 'Mỗi màn có 3 ngôi sao chờ con.' : `Từ ${b.played} trò con đã chơi. Mỗi màn có 3 sao.`}</small></div>${gift}</div>`;
  const next = b.next.length ? `<h4>${none ? 'Chơi thử trò nào trước?' : 'Chơi tiếp trò nào?'}</h4><div class="next${b.next.length < 2 ? ' one' : ''}">${b.next.map((q, i) => ticket(q, i, wish)).join('')}</div>` : '<h4>🏆 Con đã có sao ở mọi màn đang mở!</h4>';
  const rest = here.map((l) => `<h4>${b.next.length ? 'Trò khác ở' : 'Các trò ở'} ${esc(l.vi)} <span>con đang ở đây</span></h4><div class="grid">${l.rows.map((q) => line(q, wish, true)).join('')}</div>`).join('');
  // another land: the games she knows with their stones, the others in one line, so that twenty strange games do not make a wall
  const known = (rows) => { const old = rows.filter((q) => q.played), fresh = rows.filter((q) => !q.played); return old.map((q) => line(q, wish, false)).join('') + (fresh.length ? `<div class="new">Chưa chơi: ${fresh.map((q) => `<span>${q.icon} ${esc(q.en)}${q.host.guest ? ' 🎪' : ''}</span>`).join(' ')}</div>` : ''); };
  const lands = far.map((l) => `<div class="land"><h4>${esc(l.vi)} <span>${wayTo({ region: l.region }, l.r).replace(/^Ở [^,]+, /, '')}</span></h4>${known(l.rows)}</div>`).join('');
  const met = b.met.length ? `<div class="land"><h4>Khách đã ghé Làng <span>chờ khách ghé lại nhé</span></h4>${b.met.map((q) => line({ ...q, host: q.host || { name: '' } }, wish, false)).join('')}</div>` : '';
  return `<div class="gb">${sky}${next}${rest}${lands || met ? `<div class="far">${lands}${met}</div>` : ''}${b.later ? `<div class="later">🔒 Còn ${b.later} trò nữa ở các vùng con chưa tới.</div>` : ''}</div>`;
}

/** The picture of a ticket: the scene of the game's level map and its host. */
function paintOne(cv, q, w, h) {
  const c = cv.getContext('2d'), M = (BOARDS[q.id] && BOARDS[q.id].MAP) || {}, theme = q.host.region === 'village' ? '' : q.host.region, wide = 560, tall = 560 * h / w, top = Math.min(0, (tall - 560) * 0.35) || 0;
  const k = w / 560; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, wide, tall); c.save(); if (tall > 560) { const s = tall / 560; c.translate(280 - 280 * s, 0); c.scale(s, s); } else c.translate(0, top);
  try { if (M.scene) M.scene(c, 1, theme); else if (!P.scene(c, 'pyramid_map')) { K.sky(c); K.sun(c, 440, 110, 34); K.poly(c, [[60, 430], [290, 130], [520, 430]], '#e8bf72'); K.meadow(c, 560, 425, 140, '#eccb8c', 0); } } catch (e) { console.warn('games book:', e.message); }
  c.restore(); if (q.id === 'pyramid') { mummy(c, 160, tall - 40, Math.min(tall, 560) * 0.46); return; }
  const face = M.faceOf ? M.faceOf(theme) : { name: q.host.name, look: M.look || 'nam' };
  if (q.host.id === 'lantern_fair') Object.assign(face, BOARDS.vault.MAP.faceOf('')); if (face.name === q.host.name || !q.host.name) K.stampPerson(c, face.look, 150, tall - 26, Math.min(tall, 560) * 0.5, { mood: 'glad', arm: 'wave' });
}
/** Draws the pictures of the tickets; again when the pictures of the boards have arrived. alive(): is this page still shown? */
export function paint(root, b, alive = () => true) {
  const all = () => { for (const cv of root.querySelectorAll('canvas[data-pic]')) { const q = b.next[+cv.dataset.pic]; if (!q) continue; const r = cv.getBoundingClientRect(), d = Math.min(2, globalThis.devicePixelRatio || 1), w = Math.max(60, Math.round(r.width * d)), h = Math.max(60, Math.round(r.height * d)); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; paintOne(cv, q, w, h); } };
  all(); const at = P.version(); P.quiet().then(() => { if (alive() && P.version() !== at) { all(); return P.quiet().then(() => { if (alive()) all(); }); } return null; }).catch(() => {});
}
