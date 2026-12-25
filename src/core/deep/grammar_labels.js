// (25/12, turn 156) A short label on the map of the levels ("Ngữ pháp: …"): only for the levels where a grammar point that comes AFTER grade 6 decides the
// answer. It tells, it locks nothing. Read from the sentences of every level in core/deep/*.js; A: what grades 6 and 7 read there, B: grades 8 and 9 (the
// two bands of the sentences). No entry: the point is older, or nothing but a part of the sentences needs it.
// [text, unit]: the unit of the game's own grammar data (core/grammar.js noteFor) in which the point is taught; the number in the text is its grade.
const time = (a, b) => [`${a}, ${b} + câu (lớp 8)`, 'g8_u07'], AS = ['as … as, so sánh bằng (lớp 7)', 'g7_u04'], UNLESS = ['unless = if … not (lớp 8)', 'g8_u06'], both = (x) => ({ A: x, B: x });
export const LABELS = {
  shroom: { 4: both(time('before', 'after')) },
  blocks: { 2: { B: time('before', 'until') } },
  sling: { 5: { B: ['have/has + V3 (lớp 9)', 'g9_u05'] } },
  rescue: { 5: { B: time('before', 'as soon as') } },
  dream: { 3: { B: ['although (lớp 7), unless (lớp 8)', 'g7_u08', 'g8_u06'] }, 4: both(['câu tường thuật (lớp 8)', 'g8_u11']) },
  fairygames: { 4: { B: ['until, unless + câu (lớp 8)', 'g8_u07', 'g8_u06'] } },
  salon: { 1: { A: time('before', 'after'), B: time('before', 'until') }, 2: both(time('before', 'while')), 3: both(AS) },
  slide: { 3: both(AS) },
  fishing: { 3: { B: UNLESS } },
  crane: { 2: { B: ['before, unless + câu (lớp 8)', 'g8_u07', 'g8_u06'] } },
  torch: { 4: { A: time('before', 'after'), B: time('until', 'as soon as') } },
  camels: { 3: { B: UNLESS } },
  vault: { 2: { B: UNLESS }, 3: both(time('before', 'after')) },
  workshop: { 2: both(['was/were + V-ing (lớp 8)', 'g8_u09']) },
};
/** The label of a level for a child of this grade, or ''. */
export function grammarLabel(id, level, grade) { const r = LABELS[id] && LABELS[id][level], x = r && r[grade >= 8 ? 'B' : 'A']; return x ? `Ngữ pháp: ${x[0]}` : ''; }
