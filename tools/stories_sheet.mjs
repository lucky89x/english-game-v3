// (23/12) The new English of the second half of the game on one printable page for the parent and a teacher: the nine lands' own stories
// (core/landquests.js), the kind sentences for Hugh (core/kindwords.js), Kit's thanks (core/buddies.js) and the closing talk.
//   node tools/stories_sheet.mjs            -> docs/CHUYEN_VUNG_4_12.html
import fs from 'node:fs';
import { OWN, CLOSING, nameOf } from '../src/core/landquests.js';
import { KIND } from '../src/core/kindwords.js';
import { KIT_THANKS } from '../src/core/buddies.js';
import { MAPS } from '../src/core/world.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const both = (l) => (Array.isArray(l) ? l : [l, null]);
/** A line [easy, hard, Vietnamese], or one that depends on a choice ({ by }) or on the guard being beaten ({ line, won }). */
const line = (l, tag = '') => {
  if (!l) return ''; if (l.by) return Object.entries(l.by).map(([k, x]) => line(x, `nếu chọn “${k}”`)).join(''); if (l.line || l.won) return line(l.line, tag) + line(l.won, 'sau khi hạ trùm');
  const [a, b, vi] = l; return `<li>${tag ? `<i>(${esc(tag)})</i> ` : ''}${esc(a)}${b ? `<div class="h">Lớp 8–9: ${esc(b)}</div>` : ''}${vi ? `<div class="v">${esc(vi)}</div>` : ''}</li>`; };
const list = (a) => (a && a.length ? `<ul>${a.map((l) => line(l)).join('')}</ul>` : '');
const opt = (o) => { const [a, b] = both(o); return esc(a) + (b ? ` <span class="h">/ ${esc(b)}</span>` : ''); };
const asks = (a) => (a || []).map((q) => { const [x, y] = both(q.q); return `<div class="q"><b>${esc(x)}</b>${y ? ` <span class="h">/ ${esc(y)}</span>` : ''}<div class="v">${esc(q.vi)}</div>` + (q.order ? `<b class="ok">✔ ${q.order.map(opt).join(' → ')}</b>` : q.o.map((o, i) => (i ? opt(o) : `<b class="ok">✔ ${opt(o)}</b>`)).join(' · ')) + '</div>'; }).join('');
const thing = (t, name, right) => `<div class="t${right ? ' on' : ''}"><b>${esc(name)}</b>${right ? ' <b class="ok">✔ đúng chỗ</b>' : ''}${list(t.see)}${asks(t.ask)}${t.no ? `<div class="v">Nếu chọn nhầm:</div>${list([t.no])}` : ''}${t.pick ? pick(t.pick) : ''}</div>`;
const pick = (p) => (p ? `<div class="q"><i>Bé tự chọn, không có đáp án sai</i>${list([p.q])}${p.o.map((o) => esc(o.t)).join(' · ')}${list(p.then)}</div>` : '');
const lands = Object.entries(OWN).map(([land, q]) => {
  const m = MAPS.find((x) => x.id === land), steps = q.steps.map((s) => `<div class="card"><div class="g">${esc(s.todo || s.go || 'Bắt đầu: nói chuyện với ' + nameOf(land, s.who))}</div>${list(s.clue)}${list(s.say)}${(s.things || []).map((t) => (t.see || t.no || t.ask ? thing(t, t.vi, s.to === t.id) : '')).join('')}${Object.entries(s.people || {}).map(([id, t]) => thing(t, nameOf(land, id), s.to === id)).join('')}${asks(s.ask)}${s.k === 'seq' ? `<div class="q"><b class="ok">✔ Thứ tự: ${s.order.map((id) => esc((s.things.find((t) => t.id === id) || {}).vi || id)).join(' → ')}</b></div>` : ''}${list(s.got)}${pick(s.pick)}</div>`).join('');
  const after = `<div class="card"><div class="g">Sau khi xong: cư dân chào con</div>${Object.entries(q.after).map(([id, l]) => `<b>${esc(nameOf(land, id))}</b>${list([l])}`).join('')}</div>`;
  return `<h2>Map ${m.no} · ${esc(m.vi)} · ${esc(q.en)}</h2><p>${esc(q.vi)}</p><div class="grid">${steps}${after}</div>`;
}).join('');
const kind = ['easy', 'hard'].map((k) => `<div class="card"><div class="g">${k === 'easy' ? 'Lớp 6–7' : 'Lớp 8–9'}</div>${KIND[k].map((q) => `<div class="q"><b>${esc(q.sad)}</b> <span class="v">${esc(q.sadVi)}</span><br>${q.say.map((o, i) => (i ? esc(o) : `<b class="ok">✔ ${esc(o)}</b>`)).join('<br>')}<div class="v">${esc(q.vi)}</div></div>`).join('')}</div>`).join('');
const kit = KIT_THANKS.map((t, i) => `<li>Map ${i + 1}: ${esc(t.en.join(' '))}<div class="v">${esc(t.vi)}</div>${t.down ? `<div class="h">Khi trùm đã hạ: ${esc(t.down.join(' '))}</div>` : ''}</li>`).join('');
fs.writeFileSync(new URL('../docs/CHUYEN_VUNG_4_12.html', import.meta.url), `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chuyện riêng của vùng 4–12</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#222;background:#fafaf7}h1{font-size:22px}h2{margin-top:28px;border-bottom:2px solid #c9a76a;padding-bottom:4px;font-size:18px}.grid{columns:340px;column-gap:12px}
.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:10px 14px;margin-bottom:12px}.g{background:#2a5a8a;color:#fff;border-radius:6px;padding:3px 8px;font-size:13px}ul{padding-left:18px;margin:6px 0}li{margin:5px 0}.v{color:#777;font-size:13px}.h{color:#7a4a12;font-size:14px}
.ok{color:#1d7a35}.q{margin:8px 0;padding:6px 8px;background:#f6f3ea;border-radius:8px}.t{margin:8px 0;padding-left:8px;border-left:3px solid #ddd}.t.on{border-color:#1d7a35}@media print{body{background:#fff}}</style></head><body>
<h1>Lời tiếng Anh mới của nửa sau game</h1><p>Chín câu chuyện riêng của vùng 4–12, câu tử tế nói với Hugh, lời cảm ơn của Kit và lời kết ở cấp 70. Dòng đen: lớp 6–7; dòng nâu: lớp 8–9 (không có dòng nâu thì hai cấp dùng chung). Đáp án đúng tô xanh; trong game các lựa chọn được xáo. Thấy câu nào chưa ổn thì ghi lại tên vùng và câu đó.</p>
${lands}<h2>Câu tử tế nói với Hugh (Chúa tể Im Lặng)</h2><div class="grid">${kind}</div><h2>Lời cảm ơn của Kit</h2><ul>${kit}</ul><h2>Lời kết ở cấp 70</h2><ul>${CLOSING.map((l) => `<li><b>${esc(l.who)}</b>: ${esc(l.en)}<div class="v">${esc(l.vi)}</div></li>`).join('')}</ul></body></html>`);
console.log('docs/CHUYEN_VUNG_4_12.html');
