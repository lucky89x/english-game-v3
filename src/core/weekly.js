// (13/12, turn 115, "Đợt 1": the page "Tuần này của con" of the Admin panel) What a parent wants to know about one child's week:
// how many minutes a day, how many questions and how many right, the words met and the words that stay, the ten words missed most,
// and one to three things to do about it. Pure rules, no DOM. The counts of a day are kept in the profile:
//   profile.week.d['YYYY-MM-DD'] = [asked, right, typed, typedRight, built, builtRight, lessons,
//     visits, stars, gAsked, gRight]      (35 days, like profile.time)
// (25/12, turn 155) The last four belong to the mini games: visits to games with English questions, new stars, and how many of `asked` and `right`
// came from them (a game asks 8 to 14 questions a visit and guessing there is part of the play, so its answers must not look like the lessons).
// Rows of older saves are shorter: the split of such a day is not known (`mixed`).
// The minutes come from core/playtime.js (profile.time), the words from the review rows (profile.words; `first` = the day a word was met,
// written from this update on: older rows have none and are not counted as "new this week").
import { KEEP_DAYS, lastDays, sum } from './playtime.js';
import { DEEP, DEEP_IDS } from './deep/index.js';
import { lvOf, helperDue } from './levels.js';
import { dueNow } from './review.js';

export const FIELDS = ['asked', 'right', 'typed', 'typedRight', 'built', 'builtRight', 'lessons', 'visits', 'stars', 'gAsked', 'gRight'];
/** The names of the games with levels, as they stand on their signs (chest: the word chests, not a game of a host). */
export const GAME_NAMES = { shroom: 'Mushroom Says', apple: "Hana's Harvest", candy: 'Candy Match', blocks: 'Max the Builder', sling: 'Archery Range', rescue: 'Rescue Run', dream: 'Dream Weaver', fairygames: 'Fairy Games', style: 'Style Studio', cafe: 'Seaside Café', salon: 'Beauty Salon', slide: 'Snow Slide', rune: 'Rune Decoder', bazaar: 'Bazaar Bargain', balloon: 'Balloon Ride', mine: 'Gem Mine', robot: 'Robot Builder', race: 'Kart Race', fishing: 'Catch of the Day', workshop: 'Clock Workshop', courier: 'Night Mail', vault: 'The Card Vault', fireflies: 'Firefly Path', crane: 'Quayside Crane', torch: 'Torchlight Tag', camels: 'Camels Can Read' };
const store = (p) => { if (!p.week || typeof p.week !== 'object') p.week = { d: {} }; if (!p.week.d || typeof p.week.d !== 'object') p.week.d = {}; return p.week.d; };
/** Adds to the counts of a day. what: { asked: 1, right: 1 } … (only the names in FIELDS count). */
export function note(p, what, day) {
  if (!p || !day || !what) return;
  const d = store(p); let row = d[day];
  if (!Array.isArray(row)) { row = d[day] = FIELDS.map(() => 0); const days = Object.keys(d).sort(); while (days.length > KEEP_DAYS) delete d[days.shift()]; }
  FIELDS.forEach((k, i) => { if (!(what[k] > 0)) return; while (row.length < i) row.push(0); row[i] = (Number(row[i]) || 0) + what[k]; });
}
const DAY_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const label = (key) => { const [y, m, d] = key.split('-').map(Number); return `${DAY_VI[new Date(y, m - 1, d).getDay()]} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`; };
/** What the levels of the mini games say today: all stars, and the games in which the child is stuck (two or more visits in a row without the goal,
 *  or the newest level played without a star), the hardest first. The save has no dates here: it is how things stand now, not only this week. */
export function gamesNow(p) {
  let stars = 0; const stuck = [];
  for (const id of DEEP_IDS) {
    const n = DEEP[id].LEVELS.length; if (!GAME_NAMES[id] || !n || !(p && p.mini && p.mini.lv && p.mini.lv[id])) continue;
    const st = lvOf(p, id, n), at = st.top - 1; for (const s of st.stars) stars += s;
    if (st.tries >= 2 || (st.tries > 0 && st.pts[at] > 0 && !st.stars[at])) stuck.push({ id, name: GAME_NAMES[id], level: st.top, tries: st.tries, help: helperDue(st) && !!DEEP[id].HELPER });
  }
  stuck.sort((a, b) => b.tries - a.tries); return { stars, stuck };
}
/** The last lines under which the child pressed "Chưa hiểu" in these seven days, newest first. */
const hardLines = (p, dayNumber) => (Array.isArray(p && p.hardLines) ? p.hardLines : []).filter((l) => l && typeof l.en === 'string' && l.en && l.at > dayNumber - 7 && l.at <= dayNumber).slice(-8).reverse().map((l) => l.en);
/** The week ending with `today` (YYYY-MM-DD). dayNumber: today as the review rows count days (core/review.js today()). */
export function weekReport(p, today, dayNumber) {
  const keys = lastDays(today, 7), wd = (p && p.week && p.week.d) || {}, words = (p && p.words) || {};
  const days = keys.map((day) => {
    const t = sum(p, [day]), row = Array.isArray(wd[day]) ? wd[day] : [], c = Object.fromEntries(FIELDS.map((k, i) => [k, Number(row[i]) || 0]));
    return { day, label: label(day), mixed: row.length > 0 && row.length < FIELDS.length && !row[9] && Number(row[0]) > 0, minutes: Math.round(t.total / 60), english: Math.round((t.learn + t.read) / 60), ...c };
  });
  const total = { minutes: 0, english: 0 }; for (const k of FIELDS) total[k] = 0;
  for (const d of days) for (const k of Object.keys(total)) total[k] += d[k];
  total.played = days.filter((d) => d.minutes >= 1 || d.asked > 0).length;
  total.pct = total.asked ? Math.round(total.right / total.asked * 100) : 0;
  total.lAsked = Math.max(0, total.asked - total.gAsked); total.lRight = Math.max(0, Math.min(total.lAsked, total.right - total.gRight));
  total.lPct = total.lAsked ? Math.round(total.lRight / total.lAsked * 100) : 0; total.gPct = total.gAsked ? Math.round(total.gRight / total.gAsked * 100) : 0;
  total.mixed = days.some((d) => d.mixed);
  total.share = total.minutes ? Math.round(total.english / total.minutes * 100) : 0;
  const rows = Object.entries(words).filter(([, r]) => r && typeof r === 'object'), from = dayNumber - 6;
  const asks = (id) => !p.grade || id.startsWith(`g${p.grade}_`);      // (25/12, turn 162) words of a grade the child has left, and the forest's own, are never asked again
  const count = { met: rows.length, firm: rows.filter(([, r]) => r.box >= 3).length, fresh: rows.filter(([, r]) => r.first >= from && r.first <= dayNumber).length, due: rows.filter(([id, r]) => asks(id) && dueNow(r, dayNumber)).length };
  // the words missed most: those still low in the boxes first (a word missed five times and known now is no longer the trouble)
  const hard = rows.filter(([, r]) => r.wrong > 0 && r.box < 4).sort((a, b) => b[1].wrong - a[1].wrong || a[1].box - b[1].box || (b[1].last || 0) - (a[1].last || 0)).slice(0, 10)
    .map(([id, r]) => ({ id, word: id.slice(id.indexOf(':') + 1), wrong: r.wrong, right: r.right, box: r.box }));
  const games = gamesNow(p), lines = hardLines(p, dayNumber);
  return { days, total, count, hard, games, lines, advice: advice(total, count, hard, games, lines) };
}
/** One to three lines for the parent, in Vietnamese: what the numbers say and what to do. Whether the child is guessing is judged by the lessons, the
 *  chests and the gates only (the three questions before a mini game are a gate too), never by the answers inside the mini games. games, lines: from weekReport. */
export function advice(total, count, hard, games = { stuck: [] }, lines = []) {
  const out = [], asked = total.lAsked ?? total.asked, pct = total.lPct ?? total.pct, where = total.mixed ? ' (gồm cả câu trong mini game của những ngày trước bản cập nhật 25/12)' : ' ở bài học, rương và các câu hỏi trước khi vào trò';
  if (!total.played) return ['Tuần này bé chưa chơi ngày nào. Hẹn bé 4–5 buổi ngắn mỗi tuần, buổi nào cũng bắt đầu bằng bài học hằng ngày.'];
  const who = 'nhắc bé gặp người giữ vùng (ở ba vùng đầu là chú Sam; ở Làng thì sau khi sửa xong cầu) trước khi đi săn hay chơi trò. Mỗi bài khoảng 9 câu.';
  if (!total.lessons) out.push(`Bé chơi ${total.played} ngày nhưng chưa học bài học hằng ngày nào: ${who}`);
  else if (total.lessons < total.played) out.push(`Bé chơi ${total.played} ngày, mới học ${total.lessons} bài học hằng ngày: ${who}`);
  if (asked >= 20 && pct < 60) out.push(`Tỉ lệ đúng${where} là ${pct} %, thấp: có thể bé đang đoán. Nhắc bé bấm 🔊 nghe lại và đọc kỹ thẻ từ mới trước khi trả lời.`);
  const s = (games.stuck || []).find((x) => x.help);
  if (s) out.push(`Trò ${s.name} đang khó với bé: lần tới chủ trò sẽ hỏi có cần giúp không, bảo bé chọn "Yes, please!".`);
  if (total.typed >= 3 && total.typedRight / total.typed < 0.5) out.push('Bé gõ lại từ còn sai nhiều: cho bé chép tay các từ sai nhiều nhất ở trên, mỗi từ ba lần, rồi che đi viết lại.');
  if (lines.length >= 3) out.push('Cho bé đọc to các câu đã bấm "Chưa hiểu" ở trên và nói lại bằng tiếng Việt. Câu nào bé chưa nói được thì ghi lại để hỏi cô giáo.');
  if (hard.length >= 5) out.push('Cho bé đọc to các từ sai nhiều nhất ở trên và đặt với mỗi từ một câu ngắn.');
  if (count.due > 15) out.push(`Còn ${count.due} từ tới hạn ôn, cả từ của các Unit trước: bé học bài hằng ngày và mở rương khoá chữ thì mỗi ngày game hỏi lại vài từ.`);
  if (total.minutes >= 60 && total.share < 20) out.push(`Thời gian với tiếng Anh mới ${total.share} % (mục tiêu khoảng 30 %): nhắc bé học bài và đọc bài của vùng trước, rồi hãy đi săn.`);
  if (!out.length && total.played < 3) out.push(`Tuần này bé mới chơi ${total.played} ngày, ngày nào cũng có học bài. Mỗi tuần 4–5 buổi ngắn thì nhớ từ lâu hơn một buổi dài.`);
  if (!out.length) out.push(asked && pct >= 80 ? 'Tuần này bé học đều và làm đúng nhiều. Giữ nhịp này.' : 'Tuần này bé học đều. Giữ nhịp này.');
  return out.slice(0, 3);
}
