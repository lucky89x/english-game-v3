// (02/12, review step 4.1; the parent asked for it) How the child's time in the game is REALLY spent: seconds a day for each kind of
// activity, kept in the profile (profile.time) and shown to the parent in the admin panel. Pure rules, no DOM.
//   learn: a question or a choice is on screen (word drops, lessons, exams, chests, letters, the owl), or a mini game made of English
//          (22/12, turn 137: Rescue Run, Dream Weaver, Mushroom Says, Fairy Games, Rune Decoder, Robot Builder, Bazaar Bargain, Snow Slide)
//   read : a talk in English is on screen (story pages, a board, a letter being read)
//   fight: a monster is after the hero
//   game : any other mini game board is open
//   home : inside the hero's house (nothing of the above)
//   walk : everything else (walking, exploring, shops and bags)
// Time without any key, click or mouse move for IDLE_AFTER seconds is not counted at all: the child has left the keyboard.
export const KINDS = ['learn', 'read', 'fight', 'game', 'home', 'walk'];
export const KIND_VI = { learn: 'Trả lời câu hỏi', read: 'Đọc lời thoại tiếng Anh', fight: 'Đánh quái', game: 'Mini game', home: 'Trong nhà', walk: 'Đi lại, khám phá, mua sắm' };
export const IDLE_AFTER = 75, KEEP_DAYS = 35;
/** What the child is doing right now, or null when nobody is at the keyboard. study: the open board is a language game (its `learn`). */
export function activity({ asking = false, talking = false, board = false, study = false, fighting = false, room = false, idle = 0 } = {}) {
  if (idle >= IDLE_AFTER) return null;
  if (asking) return 'learn';
  if (talking) return 'read';
  if (board) return study ? 'learn' : 'game';
  if (fighting) return 'fight';
  if (room) return 'home';
  return 'walk';
}
/** Today as YYYY-MM-DD in the local time of the machine. */
export const dayKey = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const store = (p) => { if (!p.time || typeof p.time !== 'object') p.time = { d: {} }; if (!p.time.d || typeof p.time.d !== 'object') p.time.d = {}; return p.time.d; };
/** Adds `dt` seconds of `kind` to the day (YYYY-MM-DD). Old days beyond KEEP_DAYS are dropped. */
export function tick(p, kind, dt, day) {
  const k = KINDS.indexOf(kind); if (k < 0 || !(dt > 0) || !day) return;
  const d = store(p); let row = d[day];
  if (!Array.isArray(row)) { row = d[day] = KINDS.map(() => 0); const days = Object.keys(d).sort(); while (days.length > KEEP_DAYS) delete d[days.shift()]; }
  row[k] = Math.round(((Number(row[k]) || 0) + Math.min(dt, 1)) * 100) / 100;      // one frame is never more than a second of play
}
/** Seconds of each kind over the given days: { learn, read, fight, game, home, walk, total }. */
export function sum(p, days) {
  const out = Object.fromEntries(KINDS.map((k) => [k, 0])), d = (p && p.time && p.time.d) || {};
  for (const day of days) { const row = d[day]; if (Array.isArray(row)) KINDS.forEach((k, i) => { out[k] += Number(row[i]) || 0; }); }
  out.total = KINDS.reduce((a, k) => a + out[k], 0); return out;
}
/** The last `n` days ending with `today`, oldest first (dates as YYYY-MM-DD, local time of the Date given). */
export function lastDays(today, n) {
  const [y, m, d] = String(today).split('-').map(Number), out = [];
  for (let i = n - 1; i >= 0; i--) { const t = new Date(y, m - 1, d - i); out.push(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`); }
  return out;
}
/** The share of the time spent with English (answering + reading), 0..1; 0 when nothing was played. */
export const learnShare = (s) => (s && s.total > 0 ? (s.learn + s.read) / s.total : 0);
/** What the admin panel shows for a child: today and the last seven days, in minutes, with the share of learning in per cent. */
export function report(p, today) {
  const line = (s) => ({ minutes: Object.fromEntries(KINDS.map((k) => [k, Math.round(s[k] / 60)])), total: Math.round(s.total / 60), learn: Math.round(learnShare(s) * 100) });
  const week = lastDays(today, 7), played = week.filter((d) => sum(p, [d]).total >= 60).length;
  return { today: line(sum(p, [today])), week: line(sum(p, week)), days: played };
}
