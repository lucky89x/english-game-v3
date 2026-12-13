// Regenerates the map, monster and boss tables of docs/CAP_DO_QUAI_TRANG_BI.md from the code (25/11).
//   node tools/balance_doc.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { MONSTERS, BOSSES, LAND_BOSSES } from '../src/core/rules.js';
import { ZONES } from '../src/core/zones.js';
import * as P from '../src/core/progress.js';
import { MAPS } from '../src/core/world.js';
const file = new URL('../docs/CAP_DO_QUAI_TRANG_BI.md', import.meta.url);
let doc = readFileSync(file, 'utf8');
const rows = [];
for (const [region, list] of Object.entries(ZONES)) for (const z of list) { const m = MONSTERS[z.kind]; rows.push(`| ${region} | ${z.vi} | ${m.name} | ${m.level} | ${m.role} | ${m.hp} | ${m.atk} | ${m.exp} | ${m.gold} | ${z.n} |`); }
const mobs = `## Bãi quái (mỗi loại một bãi)
Công thức (\`progress.js\`): máu = công của bé trong đồ cùng cấp × \`hitsToKill\` (cấp 1: ${P.hitsToKill(1)} đòn, cấp 20: ${P.hitsToKill(20)}, cấp 40 trở lên: ${P.hitsToKill(40)}); công = máu bé / \`MOB_BITES\` (${P.MOB_BITES}); EXP một con = EXP của cấp / \`killsPerLevel\` (cấp 1–4: ${[1, 2, 3, 4].map((l) => P.killsPerLevel(l)).join(', ')} con; cấp 10: ${P.killsPerLevel(10)}; vùng 4–12: ${P.LAND_KILLS} con một cấp; phần lớn thanh EXP đến từ nhiệm vụ và việc học, luật (ax)); đánh tay không = ${P.UNARMED * 100}% công cơ bản (\`UNARMED\`).
| Map | Bãi | Quái | Cấp | Loại | Máu | Công | EXP | Vàng | Số con |
|---|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}

`;
const bosses = `## Trùm
| Trùm | Map | Thức dậy ở cấp | Máu | Công | EXP lần đầu |
|---|---|---|---|---|---|
${[...BOSSES, ...Object.values(LAND_BOSSES)].sort((a, b) => a.level - b.level).map((b) => `| ${b.name} | ${b.region || 'village'} | ${b.level} | ${b.hp} | ${b.atk} | ${b.exp} |`).join('\n')}

`;
const cut = (head, body) => { const a = doc.indexOf(head), b = doc.indexOf('\n## ', a + 3); if (a < 0) throw new Error('missing ' + head); doc = doc.slice(0, a) + body + (b < 0 ? '' : doc.slice(b + 1)); };
const caps = `## Cấp tối đa
- Một hệ kỹ năng đầy = 7 dòng × 10 bậc = **70 điểm**, mỗi cấp 1 điểm → **cấp 70** (cả 4 hệ = 280 điểm, nhưng bé chỉ học một hệ).
- Mỗi map có cấp tối đa cứng; vượt cấp đó thì map đó không cho EXP.

| Map | Vùng | Cấp |
|---|---|---|
${[...MAPS].sort((x, y) => x.no - y.no).map((m) => `| ${m.no} | ${m.vi}${m.built ? '' : ' (chưa xây)'} | ${m.lv[0]}–${m.lv[1]} |`).join('\n')}

`;
cut('## Cấp tối đa', caps); cut('## Bãi quái', mobs); cut('## Trùm', bosses);
doc = doc.replace(/^# Cấp độ, bãi quái, trang bị \([^)]*\)/m, `# Cấp độ, bãi quái, trang bị (${new Date().toISOString().slice(8, 10)}/${new Date().toISOString().slice(5, 7)})`);
writeFileSync(file, doc); console.log('written', rows.length, 'monsters,', BOSSES.length + Object.keys(LAND_BOSSES).length, 'bosses');
