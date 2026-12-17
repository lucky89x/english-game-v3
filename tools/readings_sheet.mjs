// (17/12) The 48 reading passages of the game (src/core/readings.js) on one printable page for the parent and a teacher to read:
// land by land, grades 6-9, the three questions with the right answer in bold and the line that holds it.
//   node tools/readings_sheet.mjs            -> docs/BAI_DOC.html
import fs from 'node:fs';
import { READINGS } from '../src/core/readings.js';
import { MAPS } from '../src/core/world.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mapOf = (land) => MAPS.find((m) => m.id === land || (m.regions || []).includes(land)) || {};
let n = 0;
const lands = Object.entries(READINGS).map(([land, grades], i) => {
  const m = mapOf(land), head = `<h2>Map ${i + 1} · Unit ${i + 1} · ${esc(m.vi || m.name || land)}</h2>`;
  const cards = [6, 7, 8, 9].filter((g) => grades[g]).map((g) => {
    const r = grades[g]; n += 1;
    const qs = r.ask.map((q, k) => `<li><b>${esc(q.q)}</b>${q.tf ? ' <i>(Đúng / Sai)</i>' : ''}<br>${q.options.map((o, j) => (j === 0 ? `<b class="ok">✔ ${esc(o)}</b>` : esc(o))).join(' · ')}<br><small>Dòng chứa đáp án: ${q.line + 1}</small></li>`).join('');
    return `<div class="card"><div class="g">Lớp ${g}</div><h3>${esc(r.title)}</h3><ol class="lines">${r.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ol><div class="qh">Câu hỏi</div><ol>${qs}</ol></div>`;
  }).join('');
  return head + `<div class="grid">${cards}</div>`;
}).join('');
const page = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bài đọc trong game</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#222;background:#fafaf7}h1{font-size:22px}h2{margin-top:28px;border-bottom:2px solid #c9a76a;padding-bottom:4px;font-size:18px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:10px 14px;break-inside:avoid}
.g{display:inline-block;background:#2a5a8a;color:#fff;border-radius:6px;padding:1px 8px;font-size:13px}h3{margin:6px 0;font-size:16px}.lines li{margin:3px 0}.qh{font-weight:700;margin-top:6px;color:#5a4630}.ok{color:#1d7a35}small{color:#777}
@media print{body{background:#fff}.card{border-color:#999}}</style></head><body>
<h1>Bài đọc trong game English Quest (${n} bài)</h1>
<p>Mỗi vùng một bài cho mỗi lớp, theo chủ đề và ngữ pháp của Unit ứng với vùng đó (Map N = Unit N). Lời bài và câu hỏi do game tự viết, chỉ lấy khung chủ đề, ngữ pháp của sách. Đáp án đúng tô xanh. Lớp 7, 9: từ vựng của game chưa đối chiếu với sách, xin thầy cô đọc lại.
Sinh từ <code>src/core/readings.js</code> bằng <code>node tools/readings_sheet.mjs</code>.</p>
${lands}</body></html>`;
fs.writeFileSync(new URL('../docs/BAI_DOC.html', import.meta.url), page);
console.log(`docs/BAI_DOC.html: ${n} passages`);
