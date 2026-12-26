// (25/12, turn 158) The settings window (⚙). It was a small card in the corner of the running game: monsters bit while the child read it, the finger buttons lay over it, no key closed
// it. Now a window like the others: dark back, Esc, the world stands still. What a parent needs (a copy of the child's progress as a file, how fast the machine draws) has its own part.
import { Panel } from './panel.js';
import { buildNow } from '../core/build.js';

const CSS = `
#gearwin .set { display:grid; grid-template-columns:repeat(auto-fit, minmax(270px, 1fr)); gap:7px 12px; margin:4px 0 6px; } #gearwin h3 { margin:12px 0 4px; font-size:16px; border-bottom:2px solid rgba(47,127,168,.3); padding-bottom:2px; } #gearwin h3:first-of-type { margin-top:6px; }
#gearwin .set button { min-height:44px; text-align:left; font-size:15px; background:#fff; } #gearwin .set button.yes { background:#d6f3cf; border-color:#4c9a4a; } #gearwin .set button small { display:block; font-size:12.5px; font-weight:600; color:#3a6a82; }
#gearwin .seg { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-weight:800; } #gearwin .seg button { min-height:44px; min-width:64px; } #gearwin .unit { font-size:14px; margin:4px 0; }
#gearwin .told { background:#fffbe2; border:2px solid #e2b04a; border-radius:10px; padding:7px 10px; font-size:14.5px; font-weight:700; margin:6px 0; } #gearwin .dad { background:rgba(255,255,255,.55); border-radius:12px; padding:2px 10px 8px; margin-top:12px; } #gearwin .dad h3 { margin-top:6px; }
#gearwin .mute { font-size:13px; color:#a03a1a; margin:4px 0; }`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Settings {
  /** api: { state() -> what the switches stand at (see draw), act(id, value), sfx(name) } */
  constructor(api) {
    this.api = api; this.told = '';
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.panel = new Panel({ id: 'gearwin', onAction: (a, v) => this.act(a, v) });
  }
  get open() { return this.panel.open; }
  key(code) { return this.panel.key(code); }
  show() { this.told = ''; this.panel.el.classList.remove('hidden'); this.draw(); }
  close() { this.panel.close(); }
  /** The parent's or the child's click: main.js does the thing; a text it gives back is said in the window itself. */
  act(a, v) { if (!this.open) return; const said = this.api.act(a, v); this.told = typeof said === 'string' ? said : ''; if (this.open) this.draw(); if (this.told) { const t = this.panel.el.querySelector('.told'); if (t) t.scrollIntoView({ block: 'nearest' }); } }
  draw() {
    const s = this.api.state(), book = this.panel.el.firstChild, top = book ? book.scrollTop : 0;
    const sw = (id, name, on, why, word) => `<button id="${id}" data-a="${id}" class="${on ? 'yes' : ''}">${name}: ${word || (on ? 'bật' : 'tắt')}${why ? `<small>${why}</small>` : ''}</button>`;
    this.panel.draw('⚙', 'Cài đặt', `${s.unit ? `<div class="unit">📘 Đang học: <b>${esc(s.unit)}</b></div>` : ''}
      <h3>🔊 Âm thanh</h3><div class="set">${sw('gs', 'Âm thanh', s.sound, 'Tiếng đánh, tiếng nhặt đồ')}${sw('gm', 'Nhạc nền', s.music, 'Nhạc nhẹ của từng vùng')}${sw('gv', 'Đọc to', s.voice, 'Đọc to lời thoại tiếng Anh', s.noVoice && s.voice ? 'thiếu giọng' : '')}${sw('gp', 'Giọng đọc', false, 'Tốc độ đọc tiếng Anh, bấm để đổi', s.pace)}</div>
      ${s.noVoice ? `<div class="mute">🔇 Máy này chưa có giọng đọc tiếng Anh nên game không đọc to được. Cách thêm: ${s.voiceSteps}</div>` : ''}
      <h3>🎨 Hình ảnh</h3><div class="seg" id="gq">Đồ họa: ${s.qualities.map(([k, t]) => `<button data-a="gq" data-v="${k}" class="${k === s.quality ? 'on' : ''}">${t}</button>`).join('')}</div><div class="note">Máy chạy giật thì chọn Thấp.</div>
      <div class="set">${sw('gc', 'Giảm chớp và rung', s.calm, 'Phép loé nhẹ hơn, đỡ mỏi mắt')}</div>
      <h3>🎮 Trò chơi</h3><div class="set"><button id="gk" data-a="gk">${s.touch ? '👆 Cách chơi' : '⌨ Phím'}<small>${s.touch ? 'Xem lại các nút trên màn hình' : 'Xem lại các phím điều khiển'}</small></button><button id="gsw" data-a="gsw">👥 Đổi người chơi<small>Tiến độ của ${esc(s.name)} được lưu lại</small></button></div>
      <div class="dad"><h3>👨‍👩‍👧 Dành cho bố mẹ</h3>${this.told ? `<div class="told">${esc(this.told)}</div>` : ''}<div class="set"><button id="ge" data-a="ge">💾 Lưu bản sao ra tệp<small>Giữ tiến độ của ${esc(s.name)}, hoặc mang sang máy khác</small></button>${sw('gf', 'Số đo máy chạy', s.perf, 'Mượt hay giật (phím F3)')}${s.fx === null ? '' : sw('gx', 'Hiệu ứng chiêu mới', s.fx, 'Tắt nếu máy yếu')}</div><div class="note build">${esc(buildNow())}</div></div>`);
    const c = this.panel.el.querySelector('header [data-a="close"]'); if (c) c.id = 'gclose'; this.panel.el.firstChild.scrollTop = top;
  }
}
