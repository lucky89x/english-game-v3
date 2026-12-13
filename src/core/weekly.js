// (13/12, turn 115, "Đợt 1": the page "Tuần này của con" of the Admin panel) What a parent wants to know about one child's week:
// how many minutes a day, how many questions and how many right, the words met and the words that stay, the ten words missed most,
// and one or two things to do about it. Pure rules, no DOM. The counts of a day are kept in the profile:
//   profile.week.d['YYYY-MM-DD'] = [asked, right, typed, typedRight, built, builtRight, lessons]      (35 days, like profile.time)
// The minutes come from core/playtime.js (profile.time), the words from the review rows (profile.words; `first` = the day a word was met,
// written from this update on: older rows have none and are not counted as "new this week").
import { KEEP_DAYS, lastDays, sum } from './playtime.js';

export const FIELDS = ['asked', 'right', 'typed', 'typedRight', 'built', 'builtRight', 'lessons'];
const store = (p) => { if (!p.week || typeof p.week !== 'object') p.week = { d: {} }; if (!p.week.d || typeof p.week.d !== 'object') p.week.d = {}; return p.week.d; };
/** Adds to the counts of a day. what: { asked: 1, right: 1 } … (only the names in FIELDS count). */
export function note(p, what, day) {
  if (!p || !day || !what) return;
  const d = store(p); let row = d[day];
  if (!Array.isArray(row)) { row = d[day] = FIELDS.map(() => 0); const days = Object.keys(d).sort(); while (days.length > KEEP_DAYS) delete d[days.shift()]; }
  FIELDS.forEach((k, i) => { if (what[k] > 0) row[i] = (Number(row[i]) || 0) + what[k]; });
}
const DAY_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const label = (key) => { const [y, m, d] = key.split('-').map(Number); return `${DAY_VI[new Date(y, m - 1, d).getDay()]} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`; };
/** The week ending with `today` (YYYY-MM-DD). dayNumber: today as the review rows count days (core/review.js today()). */
export function weekReport(p, today, dayNumber) {
  const keys = lastDays(today, 7), wd = (p && p.week && p.week.d) || {}, words = (p && p.words) || {};
  const days = keys.map((day) => {
    const t = sum(p, [day]), row = Array.isArray(wd[day]) ? wd[day] : [], c = Object.fromEntries(FIELDS.map((k, i) => [k, Number(row[i]) || 0]));
    return { day, label: label(day), minutes: Math.round(t.total / 60), english: Math.round((t.learn + t.read) / 60), ...c };
  });
  const total = { minutes: 0, english: 0 }; for (const k of FIELDS) total[k] = 0;
  for (const d of days) for (const k of Object.keys(total)) total[k] += d[k];
  total.played = days.filter((d) => d.minutes >= 1 || d.asked > 0).length;
  total.pct = total.asked ? Math.round(total.right / total.asked * 100) : 0;
  total.share = total.minutes ? Math.round(total.english / total.minutes * 100) : 0;
  const rows = Object.entries(words), from = dayNumber - 6;
  const count = { met: rows.length, firm: rows.filter(([, r]) => r.box >= 3).length, fresh: rows.filter(([, r]) => r.first >= from).length, due: rows.filter(([, r]) => r.due <= dayNumber).length };
  // the words missed most: those still low in the boxes first (a word missed five times and known now is no longer the trouble)
  const hard = rows.filter(([, r]) => r.wrong > 0 && r.box < 4).sort((a, b) => b[1].wrong - a[1].wrong || a[1].box - b[1].box || (b[1].last || 0) - (a[1].last || 0)).slice(0, 10)
    .map(([id, r]) => ({ id, word: id.slice(id.indexOf(':') + 1), wrong: r.wrong, right: r.right, box: r.box }));
  return { days, total, count, hard, advice: advice(total, count, hard) };
}
/** One to three lines for the parent, in Vietnamese: what the numbers say and what to do. */
export function advice(total, count, hard) {
  const out = [];
  if (!total.played) return ['Tuần này bé chưa chơi ngày nào.'];
  if (total.lessons < total.played) out.push(`Bé chơi ${total.played} ngày nhưng chỉ học ${total.lessons} bài học hằng ngày: nhắc bé gặp người giữ vùng (hoặc chú Sam ở ba vùng đầu) trước khi đi săn.`);
  if (total.asked >= 20 && total.pct < 60) out.push(`Tỉ lệ đúng ${total.pct} % là thấp: bé đang đoán. Nhắc bé bấm 🔊 nghe lại và đọc kỹ thẻ từ mới trước khi trả lời.`);
  if (total.typed >= 3 && total.typedRight / total.typed < 0.5) out.push('Bé gõ lại từ còn sai nhiều: cho bé chép tay 10 từ sai nhiều nhất ở trên, mỗi từ ba lần, rồi che đi viết lại.');
  if (hard.length >= 5) out.push('Cho bé đọc to các từ sai nhiều nhất ở trên và đặt với mỗi từ một câu ngắn.');
  if (count.due > 15) out.push(`Còn ${count.due} từ tới hạn ôn: bài học hằng ngày và rương khoá chữ sẽ hỏi lại các từ này trước.`);
  if (total.minutes >= 60 && total.share < 20) out.push(`Thời gian với tiếng Anh mới ${total.share} % (mục tiêu khoảng 30 %): bé đang chơi nhiều hơn học.`);
  if (!out.length) out.push(total.pct >= 80 ? 'Tuần này bé học đều và làm đúng nhiều. Giữ nhịp này.' : 'Tuần này bé học đều.');
  return out.slice(0, 3);
}
