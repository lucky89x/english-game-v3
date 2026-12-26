// (26/12, turn 163) The same child is being played in another window (a second browser tab, or a second computer that shares the save), or was deleted there: this window stops.
// Two windows that go on with one child would each save their own evening over the other's. One button loads the game again, with the newest copy of every child.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** why: 'other' | 'gone'; name: the child; reload(): called once by the button. */
export function showOther(why, name, reload) {
  const el = document.createElement('div'); el.id = 'otherwin'; el.style.cssText = 'position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:rgba(20,50,40,.72)';
  const gone = why === 'gone', n = esc(name);
  el.innerHTML = `<div class="card" role="alertdialog" aria-modal="true" aria-labelledby="owt" style="width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 20px);overflow:auto;padding:20px 24px;text-align:center;box-sizing:border-box">
    <div id="owt" style="font-size:22px;font-weight:800;color:#a0541a;margin-bottom:8px;text-wrap:balance">${gone ? `Hồ sơ ${n} đã bị xoá` : `${n} đang chơi ở chỗ khác`}</div>
    <div style="font-size:16px;font-weight:600;line-height:1.45;margin-bottom:14px">${gone ? 'Bố mẹ đã xoá hồ sơ này ở một cửa sổ hoặc máy khác, nên cửa sổ này dừng lại.' : `Hồ sơ ${n} vừa được chơi ở một cửa sổ hoặc máy khác. Cửa sổ này dừng lại để không làm mất phần chơi ở đó.`}</div>
    <button style="font-size:18px;min-height:44px">${gone ? 'Về màn hình chọn người chơi' : 'Chơi tiếp ở đây'}</button>${gone ? '' : '<div style="font-size:14px;margin-top:10px">Trước khi bấm, con hãy đóng cửa sổ kia. Game mở lại từ bản mới nhất.</div>'}</div>`;
  const b = el.querySelector('button'); let done = false; b.onclick = () => { if (done) return; done = true; b.disabled = true; reload(); };
  // the stopped game hears nothing any more; the button and its Enter still work
  for (const ev of ['keydown', 'keyup']) addEventListener(ev, (e) => { if (/^F\d+$/.test(e.key)) return; e.stopImmediatePropagation(); if (e.target !== b) { e.preventDefault(); b.focus(); } }, true);
  document.body.appendChild(el); b.focus(); return el;
}
