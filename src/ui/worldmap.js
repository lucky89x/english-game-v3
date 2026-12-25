// The world card and the world map (24/11; the map drawn again 25/12, turn 158).
//  - chooser: a card with the lands a road leads to, each open or locked with what is still missing.
//  - map: the picture of the twelve lands (assets/ui/world_map.webp, made by tools/worldmap from the game's own models: it has NO writing) and over it, as text of the page, the plate of
//    every land: number, name, levels and state. All of it comes from core/world.js (landStates, roadCurve), so the map can never say anything else than the game does.
//    A small screen (a phone) shows the picture with the numbers only and a list of the twelve lands beside or under it.
import { ROADS, canGo, mapById, portalAt, levelsOf, gateTo, landStates, roadCurve, besideLand } from '../core/world.js';

const SMALL = '(max-width:860px), (max-height:480px)';
const CSS = `#worldwin { position:fixed; inset:0; z-index:58; display:flex; align-items:center; justify-content:center; background:rgba(30,16,6,.55); font-family:"Nunito",system-ui,sans-serif; }
#worldwin.hidden { display:none; }
#worldwin .box { width:min(560px, calc(100vw - 24px)); max-height:calc(100vh - 24px); overflow:auto; position:relative; background:linear-gradient(#fffaf0,#f6e6c4); border:6px solid #7a4a1a; border-radius:18px; padding:14px 16px; color:#3a2008; box-shadow:0 12px 36px rgba(0,0,0,.45); }
#worldwin h2 { margin:0 0 4px; font-size:21px; } #worldwin .sub { font-size:13px; color:#6a4a20; margin-bottom:8px; }
#worldwin .x { position:absolute; top:8px; right:10px; width:34px; height:34px; border-radius:50%; font:900 17px system-ui; padding:0; background:#e8443a; color:#fff; border:2px solid #8a2a22; cursor:pointer; z-index:5; }
#worldwin .route { display:flex; gap:10px; align-items:center; background:#fff; border:2px solid #d9b98a; border-radius:12px; padding:8px 10px; margin:7px 0; }
#worldwin .route.lock { opacity:.82; background:#f4eee2; } #worldwin .route .t { flex:1; } #worldwin .route b { font-size:17px; } #worldwin .route small { display:block; color:#6a4a20; }
#worldwin .route .need { color:#b0452a; font-size:13px; } #worldwin .routeimg { width:92px; border-radius:8px; border:2px solid #d9b98a; flex:none; }
#worldwin button.go { font:800 15px "Nunito",system-ui; border:3px solid #2a7a3a; border-radius:11px; background:#8fdc8a; padding:6px 14px; cursor:pointer; color:#12361a; } #worldwin button.go:disabled { border-color:#999; background:#ddd; color:#777; cursor:default; }
/* the map */
#worldwin { --rest:200px; } #worldwin.map .box { width:min(1240px, calc(100vw - 24px), max(760px, calc((100vh - var(--rest)) * 1.7778 + 44px))); padding:10px 16px 12px; overflow:hidden auto; }
#worldwin.map h2 { display:flex; align-items:baseline; gap:12px; margin:0 44px 8px 0; } #worldwin.map h2 small { font-size:13.5px; font-weight:600; color:#6a4a20; }
#worldwin .world { position:relative; container-type:inline-size; width:min(100%, calc((100vh - var(--rest)) * 1.7778)); margin:0 auto; aspect-ratio:16/9; border:4px solid #7a4a1a; border-radius:14px; overflow:hidden; background:#3a9ad6; box-shadow:0 3px 0 rgba(74,42,16,.35); }
#worldwin .world img.bg, #worldwin .world svg { position:absolute; inset:0; width:100%; height:100%; display:block; }
#worldwin .world svg { pointer-events:none; } #worldwin .world svg path { fill:none; stroke-linecap:round; }
#worldwin .rd0 { stroke:rgba(74,42,16,.55); stroke-width:9; stroke-dasharray:.1 20; } #worldwin .rd { stroke:#fff6d8; stroke-width:5.5; stroke-dasharray:.1 20; } #worldwin .rd.shut { opacity:.8; }
#worldwin .way0 { stroke:#7a2410; stroke-width:13; } #worldwin .way { stroke:#ffd23c; stroke-width:7; stroke-dasharray:14 15; animation:wway 1.1s linear infinite; } #worldwin .way.shut { stroke:#fff; } @keyframes wway { to { stroke-dashoffset:-29; } }
#worldwin .veil { position:absolute; width:23%; height:32%; transform:translate(-50%,-76%); pointer-events:none; -webkit-backdrop-filter:grayscale(.7) brightness(.9); backdrop-filter:grayscale(.7) brightness(.9); -webkit-mask-image:radial-gradient(closest-side,#000 50%,transparent); mask-image:radial-gradient(closest-side,#000 50%,transparent); }
#worldwin .spot { position:absolute; width:25%; height:36%; transform:translate(-50%,-72%); pointer-events:none; border-radius:50%; background:radial-gradient(closest-side,rgba(255,244,170,.5),rgba(255,232,120,.28) 55%,transparent); animation:wspot 1.8s ease-in-out infinite; } @keyframes wspot { 50% { opacity:.45; } }
#worldwin .node { position:absolute; transform:translate(-50%,-50%); display:flex; align-items:center; gap:.45em; max-width:25%; padding:.2em .7em .22em .25em; border:2px solid #7a4a1a; border-radius:1.4em; background:linear-gradient(#fffaf0,#f8e6bd); color:#3a2008; box-shadow:0 2px 0 rgba(74,42,16,.55), 0 4px 10px rgba(20,20,40,.35); font:800 clamp(12.5px,1.5cqw,18px)/1.12 "Nunito",system-ui,sans-serif; text-align:left; cursor:pointer; }
#worldwin .node:hover { background:#fff; } #worldwin .node:focus-visible, #worldwin .lrow:focus-visible { outline:3px solid #2f6fd0; outline-offset:2px; }
#worldwin .node i { flex:none; width:1.85em; height:1.85em; border-radius:50%; display:grid; place-items:center; background:#3fae52; color:#fff; font-style:normal; font-weight:900; box-shadow:inset 0 -2px 0 rgba(0,0,0,.18); }
#worldwin .node span { white-space:nowrap; } #worldwin .node small { display:block; font-size:.88em; font-weight:700; color:#6a4a20; }
#worldwin .node.lock, #worldwin .node.soon { background:rgba(236,232,224,.93); border-color:#7d7568; color:#57503f; } #worldwin .node.lock i, #worldwin .node.soon i { background:#8d8779; } #worldwin .node.lock small { color:#6d6656; }
#worldwin .node.goal { background:linear-gradient(#fff3b8,#ffd353); border-color:#a8641a; color:#3a2008; z-index:2; box-shadow:0 0 0 3px #fff8d8, 0 0 16px 4px #ffc62e; animation:wgoal 1.5s ease-in-out infinite; } #worldwin .node.goal i { background:#e08a14; } #worldwin .node.goal small { color:#6a3f08; } @keyframes wgoal { 50% { box-shadow:0 0 0 3px #fff8d8, 0 0 26px 10px #ffc62e; } }
#worldwin .node.here { background:linear-gradient(#f2604c,#d23a2a); border-color:#fff; color:#fff; z-index:3; box-shadow:0 0 0 3px #a3271a, 0 4px 14px rgba(0,0,0,.45); } #worldwin .node.here i { background:#fff; color:#c8321f; } #worldwin .node.here small { color:#ffe9dc; }
#worldwin .node.sel { outline:3px dashed #7a2410; outline-offset:3px; }
#worldwin .pin { position:absolute; z-index:4; width:3.4%; aspect-ratio:1; transform:translate(-50%,-235%); pointer-events:none; animation:wpin 1s ease-in-out infinite alternate; } #worldwin .pin::before { content:''; position:absolute; inset:0; border-radius:50% 50% 50% 0; transform:rotate(-45deg); background:#e8372a; border:3px solid #fff; box-shadow:-3px 4px 6px rgba(0,0,0,.4); } #worldwin .pin::after { content:''; position:absolute; inset:33%; border-radius:50%; background:#fff; } @keyframes wpin { to { transform:translate(-50%,-275%); } }
#worldwin .info { margin-top:9px; min-height:84px; font-size:15px; line-height:1.4; display:flex; gap:14px; align-items:center; } #worldwin .info img { width:126px; border-radius:10px; border:3px solid #7a4a1a; flex:none; display:block; } #worldwin .info img.soon { filter:grayscale(1) brightness(.8); } #worldwin .info .t { flex:1; min-width:0; } #worldwin .info .t > b { font-size:18px; } #worldwin .info .t > small { font-size:13.5px; color:#6a4a20; margin-left:4px; }
#worldwin .info .need { color:#a03a20; } #worldwin .info .path { color:#6a4a20; } #worldwin .info .next { display:inline-block; margin-left:8px; padding:0 9px; border-radius:9px; background:#ffd353; border:1.5px solid #a8641a; font-size:13px; font-weight:800; }
#worldwin .list { display:none; }
@media (max-height:680px) { #worldwin { --rest:176px; } #worldwin.map .x { top:4px; } #worldwin.map .box { padding:6px 14px 6px; } #worldwin.map h2 { margin-bottom:5px; } #worldwin .info { margin-top:6px; min-height:78px; font-size:14px; line-height:1.32; } #worldwin .info img { width:108px; } }          /* a low window: the picture keeps the room, so that the plates can be read */
@media ${SMALL} {
  #worldwin.map .box { display:grid; grid-template-columns:minmax(0,1fr); grid-template-rows:auto auto auto minmax(0,1fr); width:calc(100vw - 16px); height:calc(100dvh - 16px); max-height:none; padding:8px 10px; border-width:4px; overflow:hidden; }
  #worldwin.map h2 { font-size:18px; margin:7px 48px 12px 2px; } #worldwin.map h2 small { display:none; } #worldwin .x { width:44px; height:44px; top:2px; right:2px; }
  #worldwin .world { width:100%; border-width:3px; } #worldwin .node { padding:0; border:2px solid #fff; border-radius:50%; max-width:none; font-size:13px; } #worldwin .node span { display:none; } #worldwin .node.sel { outline-offset:1px; } #worldwin .pin { width:18px; transform:translate(-50%,-190%); animation:none; }
  #worldwin .info { margin-top:6px; min-height:0; font-size:13.5px; line-height:1.3; } #worldwin .info img, #worldwin .info .next { display:none; } #worldwin .info .t > b { font-size:16px; } #worldwin .info .t > small { font-size:12.5px; }
  #worldwin .list { display:block; overflow:auto; margin-top:6px; border-top:2px solid #d9b98a; padding-top:6px; overscroll-behavior:contain; }
  #worldwin .lrow { display:flex; align-items:center; gap:9px; width:100%; min-height:52px; margin:0 0 5px; padding:3px 8px 3px 4px; text-align:left; font:800 14.5px/1.2 "Nunito",system-ui,sans-serif; color:#3a2008; background:#fff; border:2px solid #d9b98a; border-radius:11px; cursor:pointer; }
  #worldwin .lrow img { width:63px; height:42px; object-fit:cover; border-radius:7px; flex:none; } #worldwin .lrow .n { flex:1; min-width:0; } #worldwin .lrow small { display:block; font-weight:700; font-size:12.5px; color:#6a4a20; } #worldwin .lrow em { flex:none; font-style:normal; font-size:12.5px; text-align:right; }
  #worldwin .lrow.lock { background:#efeadf; color:#57503f; } #worldwin .lrow.lock img { filter:grayscale(.85); } #worldwin .lrow.here { background:#e4503e; border-color:#a3271a; color:#fff; } #worldwin .lrow.here small { color:#ffe9dc; } #worldwin .lrow.goal { background:#ffe28a; border-color:#a8641a; color:#3a2008; } #worldwin .lrow.goal img { filter:none; } #worldwin .lrow.sel { outline:3px dashed #7a2410; outline-offset:-1px; }
}
@media (max-height:480px) and (min-width:561px) {          /* a phone on its side: the picture on the left, the list on the right */
  #worldwin.map .box { grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); grid-template-rows:auto auto minmax(0,1fr); column-gap:10px; } #worldwin.map h2 { grid-column:1 / 3; } #worldwin .world { grid-area:2 / 1; } #worldwin .info { grid-area:3 / 1; overflow:auto; align-items:flex-start; } #worldwin .info .path { display:none; } #worldwin .list { grid-area:2 / 2 / 4 / 2; border:0; margin:0; padding:0; }
}
#warp { position:fixed; inset:0; z-index:70; background:#fff; opacity:0; pointer-events:none; transition:opacity .35s; } #warp.on { opacity:1; pointer-events:auto; }`;
const pic = (id, cls = '') => `<img class="${cls}" loading="lazy" src="./assets/ui/world_${id}.webp" alt="" onerror="this.remove()">`;
const levels = (r) => `Cấp ${r.levels[0]}–${r.levels[1]}`;
const line = (pts) => 'M' + pts.map(([x, y]) => `${(x * 1600).toFixed(1)} ${(y * 900).toFixed(1)}`).join('L');

export class WorldUI {
  /** api: { profile(), here() -> region id, go(to) -> Promise, sfx(name) } */
  constructor(api) {
    this.api = api; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'worldwin'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.warp = document.createElement('div'); this.warp.id = 'warp'; document.body.appendChild(this.warp);
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'), n = e.target.closest('[data-id]');
      if (e.target === this.el || (b && b.dataset.a === 'close')) { this.hide(); return; }
      if (b && b.dataset.a === 'go') { this.travel(b.dataset.v); return; }
      if (n) this.pick(n.dataset.id);
    });
  }
  get open() { return !this.el.classList.contains('hidden'); }
  hide() { this.el.classList.add('hidden'); }
  /** The road card: routes = [{ to, map, ok, missing[] }]. */
  chooser(routes, title = 'Cổng dịch chuyển') {
    this.mode = 'portal'; this.el.className = '';
    const rows = routes.map((r) => `<div class="route ${r.ok ? '' : 'lock'}">${pic(r.map.id, 'routeimg')}<div class="t"><b>${r.ok ? '✨' : '🔒'} ${r.map.vi}</b><small>${r.map.en} · cấp ${levelsOf(r.map)[0]}–${levelsOf(r.map)[1]}</small>${r.ok ? '' : `<div class="need">${r.missing.join(' ')}</div>`}</div><button class="go" data-a="go" data-v="${r.to}" ${r.ok ? '' : 'disabled'}>${r.ok ? 'Đi' : 'Khóa'}</button></div>`).join('');
    this.el.innerHTML = `<div class="box"><button class="x" data-a="close" title="Đóng">✕</button><h2>🌀 ${title}</h2><div class="sub">${routes.length > 1 ? 'Hai đường đi: chọn nơi con muốn tới.' : 'Con muốn đi tới nơi này?'}</div>${rows}</div>`;
  }
  /** The world map. It opens on the next stage of the journey, with the way to it drawn. Travelling from it needs a gate: the button shows only next to the right one. */
  map(near = null) {
    this.mode = 'map'; this.el.className = 'map'; this.near = near; const p = this.api.profile(), here = this.api.here();
    this.rows = landStates(p, here); const goal = this.rows.find((r) => r.goal); this.sel = goal ? goal.id : here;
    const at = (r) => `left:${r.at[0] * 100}%;top:${r.at[1] * 100}%`, cls = (r) => `${r.state === 'here' ? 'open here' : r.state} ${r.goal ? 'goal' : ''}`;
    const roads = ROADS.filter((r) => gateTo(r.a, r.b)).map((r) => { const d = line(roadCurve(r)), live = canGo(p, r.a, r.b).ok && canGo(p, r.b, r.a).ok; return `<path class="rd0" d="${d}" ${live ? '' : 'opacity=".75"'}/><path class="rd ${live ? '' : 'shut'}" d="${d}"/>`; }).join('');
    const word = (r) => (r.state === 'here' ? 'Con ở đây' : r.goal ? (r.state === 'lock' ? '🔒 Chặng tới' : 'Đi tiếp') : r.state === 'open' ? '✓' : r.state === 'soon' ? '🚧' : '🔒');
    const now = this.rows.find((r) => r.state === 'here');
    this.el.innerHTML = `<div class="box"><button class="x" data-a="close" title="Đóng (Esc)" aria-label="Đóng">✕</button><h2>🌍 Bản đồ thế giới <small>Mười hai vùng đất. Bấm vào một vùng để xem đường đi.</small></h2>
      <div class="world"><img class="bg" src="./assets/ui/world_map.webp" alt="" onerror="this.remove()">${this.rows.filter((r) => r.state === 'lock' && !r.goal).map((r) => `<div class="veil" style="${at(r)}"></div>`).join('')}${now ? `<div class="spot" style="${at(now)}"></div>` : ''}<svg viewBox="0 0 1600 900" preserveAspectRatio="none">${roads}<g class="ways"></g></svg>
        ${this.rows.map((r) => `<button class="node ${cls(r)}" data-id="${r.id}" style="${at(r)}" title="${r.no}. ${r.vi}"><i>${r.no}</i><span>${r.vi}<small>${levels(r)} · ${word(r)}</small></span></button>`).join('')}${now ? `<div class="pin" style="${at(now)}"></div>` : ''}</div>
      <div class="info"></div><div class="list">${this.rows.map((r) => `<button class="lrow ${cls(r)}" data-id="${r.id}">${pic(r.id)}<span class="n">${r.no}. ${r.vi}<small>${levels(r)}</small></span><em>${word(r)}</em></button>`).join('')}</div></div>`;
    this.pick(this.sel); const small = matchMedia(SMALL).matches, b = this.el.querySelector(`${small ? '.lrow' : '.node'}[data-id="${this.sel}"]`); if (b) b.focus({ preventScroll: true });
  }
  /** A land is chosen: its plate is marked, the way to it is drawn, the text below says how to get there. */
  pick(id) {
    this.sel = id; const small = matchMedia(SMALL).matches;
    this.el.querySelectorAll('[data-id]').forEach((n) => { const on = n.dataset.id === id; n.classList.toggle('sel', on); n.setAttribute('aria-pressed', on); if (on && small && n.classList.contains('lrow')) { const l = n.parentNode; if (n.offsetTop < l.scrollTop || n.offsetTop + n.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = n.offsetTop - l.offsetTop - 60; } });
    const r = this.rows.find((x) => x.id === id), g = this.el.querySelector('.ways'); let d = '';
    if (g) { for (let i = 1; r && r.way && i < r.way.length; i++) { const [a, b] = [r.way[i - 1], r.way[i]], road = ROADS.find((q) => (q.a === a && q.b === b) || (q.a === b && q.b === a)); let pts = roadCurve(road); if (road.a !== a) pts = pts.reverse(); d += `<path class="way0" d="${line(pts)}"/><path class="way ${r.state === 'lock' && i === r.way.length - 1 ? 'shut' : ''}" d="${line(pts)}"/>`; } g.innerHTML = d; }
    this.drawInfo();
  }
  drawInfo() {
    const box = this.el.querySelector('.info'); if (!box) return; const r = this.rows.find((x) => x.id === this.sel), here = this.api.here(), near = this.near; if (!r) { box.textContent = ''; return; }
    const name = (id) => mapById(id).vi.split(' · ').pop(), way = r.way && r.way.length > 2 ? `<div class="path">Đường đi: ${r.way.map(name).join(' → ')}</div>` : '';
    let body = '';
    if (r.state === 'soon') body = '<div class="need">Vùng này sắp mở, đang được xây.</div>';
    else if (r.state === 'here') body = '<div>📍 Con đang ở đây.</div>';
    else if (r.state === 'open') { const boat = r.way && r.way.length === 2 && (gateTo(here, r.id) || {}).kind === 'boat';
      body = near && near.routes.includes(r.id) ? `<button class="go" data-a="go" data-v="${r.id}">Đi tới ${r.vi}</button>` : (boat ? '<div>✓ Đường đã mở: ra bến thuyền rồi bấm E để đi.</div>' : `<div>✓ Đường đã mở: đi theo đường tới cổng có biển <b>${r.way ? name(r.way[1]) : r.vi}</b> ở rìa bản đồ.</div>`) + way; }
    else body = r.before ? `<div class="need">🔒 Con mở <b>${name(r.before)}</b> trước đã. Sau đó: ${r.missing.join(' ')}</div>` : `<div class="need">🔒 Còn thiếu: ${r.missing.join(' ')}</div>`;
    box.innerHTML = `${pic(r.id, r.state === 'soon' ? 'soon' : '')}<div class="t"><b>${r.no}. ${r.vi}</b><small>${r.en} · cấp ${r.levels[0]}–${r.levels[1]}</small>${r.goal ? '<span class="next">Chặng tiếp theo</span>' : ''}${body}</div>`;
  }
  /** The arrow keys walk through the lands, on the picture to the land that lies that way, in the list to the next row; Tab, Enter and Space are left to the browser (true = "not mine"). */
  key(code) {
    if (this.mode !== 'map') return ['Tab', 'Enter', 'Space'].includes(code);
    const step = { ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowUp: [0, -1] }[code];
    if (step) { const small = matchMedia(SMALL).matches, n = small ? this.rows[(this.rows.findIndex((r) => r.id === this.sel) + step[0] + step[1] + this.rows.length) % this.rows.length].id : besideLand(this.sel, step); this.pick(n); const b = this.el.querySelector(`${small ? '.lrow' : '.node'}[data-id="${n}"]`); if (b) b.focus({ preventScroll: true }); return false; }
    return ['Tab', 'Enter', 'Space'].includes(code) && this.el.contains(document.activeElement);
  }
  /** Fades to white, runs the move, fades back. */
  async travel(to) {
    this.hide(); this.api.sfx('fanfare'); this.warp.classList.add('on'); await new Promise((r) => setTimeout(r, 380));
    try { await this.api.go(to); } finally { this.warp.classList.remove('on'); }
  }
  /** Called with the hero's place: the gate they stand at (or null). */
  nearPortal(region, x, z) { return portalAt(region, x, z); }
}
