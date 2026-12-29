// (25/12, turn 158) What a new level gave: a small card at the side that says it in one look (more health, stronger hits, a skill point, goods that can be bought now), with one useful
// button. It was one line that the next reward covered at once. The card takes no key and stops nothing: it waits while somebody talks or a window is open and goes away by itself.
// In a fight it is only a strip for a few seconds; the whole card comes when the fight is over, or a child who levels up by hunting would never read it. Several levels in a row become one card. The numbers come from core/news.js levelGains.
import { ITEMS } from '../core/rules.js';
import { itemIcon } from './icon.js';

const CSS = `
#lvcard { position:fixed; right:14px; top:318px; z-index:28; box-sizing:border-box; width:270px; padding:9px 12px 10px; background:linear-gradient(#fffbe6,#ffe6a0); border:4px solid #d6952a; border-radius:16px; color:#4a2a10; box-shadow:0 6px 0 rgba(138,90,42,.55), 0 12px 26px rgba(0,0,0,.3); font-size:15px; animation:lvin .45s ease-out; }
#lvcard.hidden { display:none; } @keyframes lvin { 0% { transform:translateX(60px) scale(.8); opacity:0; } 70% { transform:translateX(-6px) scale(1.03); } 100% { transform:none; opacity:1; } }
#lvcard .top { display:flex; align-items:center; gap:8px; } #lvcard .top b { flex:1; font-size:19px; line-height:1.15; color:#8a3d00; } #lvcard .top small { display:block; font-size:14px; color:#5a3a10; } #lvcard .top span { font-size:26px; line-height:1; }
#lvcard .up { display:flex; gap:6px; margin:7px 0 0; } #lvcard .up div { flex:1; background:#fff; border:2px solid #ecc878; border-radius:10px; padding:3px 4px; text-align:center; font-size:12.5px; font-weight:700; line-height:1.25; } #lvcard .up div b { display:block; font-size:16px; color:#2c7a34; white-space:nowrap; }
#lvcard .goods { display:flex; align-items:center; gap:5px; margin-top:7px; font-size:13px; font-weight:700; line-height:1.25; } #lvcard .goods img { width:34px; height:34px; object-fit:contain; background:#fff; border:2px solid #ecc878; border-radius:8px; }
#lvcard button { font:800 15px system-ui, sans-serif; border:2px solid #8a5a2a; border-radius:10px; background:#7cc46a; color:#0f3a10; padding:4px 12px; min-height:36px; cursor:pointer; } #lvcard .go { width:100%; margin-top:8px; } #lvcard .x { background:none; border:none; padding:0; min-width:32px; min-height:32px; font-size:16px; color:#8a5a2a; }
#lvcard.fight .up, #lvcard.fight .goods, #lvcard.fight .go { display:none; } #lvcard.fight { padding:5px 10px; } #lvcard.fight .top b { font-size:15px; } #lvcard.fight .top small {  display:inline; font-size:15px; }
@media (max-width:760px) { #lvcard { right:auto; left:50%; top:max(8px, calc(var(--hud, 140px) + 66px)); margin-left:-157px; width:314px; padding:5px 9px 7px; border-width:3px; } #lvcard .goods { display:none; } #lvcard .up { margin-top:3px; } #lvcard .up { gap:4px; } #lvcard .up div { flex:1 1 auto; padding:2px 1px; white-space:nowrap; font-size:12px; } #lvcard .up div b { display:inline; font-size:14px; margin-right:3px; } #lvcard .go { margin-top:5px; } }
@media (max-height:480px) { #lvcard { right:auto; left:50%; top:6px; margin-left:-125px; width:304px; padding:5px 9px 7px; border-width:3px; font-size:14px; } #lvcard .top b { font-size:16px; } #lvcard .up { margin-top:3px; } #lvcard .goods { display:none; } #lvcard .up div { padding:2px 1px; white-space:nowrap; font-size:12px; } #lvcard .up div b { display:inline; font-size:14px; margin-right:3px; } #lvcard .go { margin-top:5px; } }
@media (min-width:761px) and (min-height:481px) { body:has(#touch) #lvcard { right:238px; top:92px; } }      /* a tablet: the round buttons of the thumb have the right edge */
@media (min-width:761px) and (min-height:481px) { body:has(#hometools.on) #lvcard { top:14px; } }      /* (29/12) at home the buttons of the house lay on the card; no map up there indoors */
body.fingers #lvcard button { min-height:44px; } body.fingers #lvcard .x { min-width:44px; }
body:has(:is(#journal, #worldwin, #skillbook, #packwin, #shopwin, #homewin, #tailor, #wordwin, #creator, #menu, #arcade, #dialog, .xpanel):not(.hidden)) #lvcard { display:none; }`;

const FULL = 9, STRIP = 4, CALM = 1.5;      // seconds: the whole card, the strip in a fight, and how long no monster may be near before the fight counts as over
export class LevelCard {
  /** api: { skills() (opens the skill book), sfx(name) } */
  constructor(api) {
    this.api = api; this.wait = null; this.left = 0; this.strip = false; this.told = false; this.calm = CALM;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'lvcard'; this.el.className = 'hidden'; this.el.setAttribute('role', 'status'); document.body.appendChild(this.el);
    this.el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; b.blur(); this.hide(); if (b.dataset.a === 'skills') this.api.skills(); });
  }
  get open() { return !this.el.classList.contains('hidden'); }
  /** gains: core/news.js levelGains. A card that still waits or stands grows: from the first level to the last one. */
  push(gains) { const old = this.wait || (this.open ? this.gains : null); this.told = false; this.wait = old ? { ...gains, from: old.from, points: old.points + gains.points, hp: [old.hp[0], gains.hp[1]], atk: [old.atk[0], gains.atk[1]], goods: [...new Set([...old.goods, ...gains.goods])] } : gains; }
  hide() { this.el.classList.add('hidden'); this.left = 0; }
  clear() { this.wait = null; this.told = false; this.hide(); }
  /** Every frame: busy = a talk, a window, a board or a moving picture has the screen; fight = monsters near. */
  update(dt, busy, fight) {
    if (busy) return;      // the time stands still under a window: the card is not over before it was seen
    this.calm = fight ? 0 : this.calm + dt; const war = this.calm < CALM;
    if (this.wait && !(war && this.told)) { this.gains = this.wait; this.wait = null; this.draw(); this.set(war); }
    if (!this.open) return;
    if (war !== this.strip) this.set(war);
    this.left -= dt; if (this.left > 0) return;
    this.hide(); if (this.strip) { this.wait = this.gains; this.told = true; }      // only the strip was seen: the card itself comes after the fight
  }
  /** Strip (a fight) or whole card; each has its own time. */
  set(strip) { this.strip = strip; this.left = strip ? STRIP : FULL; this.el.classList.toggle('fight', strip); }
  draw() {
    const g = this.gains, hp = g.hp[1] - g.hp[0], atk = g.atk[1] - g.atk[0], many = g.to - g.from > 1;
    this.el.innerHTML = `<div class="top"><span>⭐</span><b>Level up! <small>${many ? `Con lên ${g.to - g.from} cấp, tới cấp ${g.to}` : `Con lên cấp&nbsp;${g.to}`}</small></b><button class="x" data-a="x" title="Đóng" aria-label="Đóng">✕</button></div>
      <div class="up"><div><b>+${hp}</b>❤ Máu</div><div><b>+${atk}</b>⚔ Tấn công</div><div><b>+${g.points}</b>✨ Điểm phép</div></div>
      ${g.goods.length ? `<div class="goods">${g.goods.slice(0, 3).map((id) => itemIcon(id)).join('')}<span>${g.goods.length === 1 ? `Mua được <i>${ITEMS[g.goods[0]].en}</i> rồi` : `${g.goods.length} món mới mua được ở cửa hàng`}</span></div>` : ''}
      ${g.free > 0 ? `<button class="go" data-a="skills">✨ Dùng ${g.free} điểm phép</button>` : ''}`;
    this.el.classList.remove('hidden'); this.el.style.animation = 'none'; void this.el.offsetWidth; this.el.style.animation = '';
  }
}
