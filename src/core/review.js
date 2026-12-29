// Spaced repetition (Leitner boxes) per word, kept in the student's profile.
// wrong -> box 0 (again today); right with a hint -> stays low (short interval);
// right without a hint -> up one box (longer interval); repeated mastery -> up to 30 days.
export const INTERVAL_DAYS = [0, 1, 2, 4, 7, 15, 30];
export const MAX_BOX = INTERVAL_DAYS.length - 1;
/** Day number in the player's own time zone, so "tomorrow" starts at local midnight (UTC would flip at 07:00 in Vietnam). */
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

/** (25/12, turn 162) Is this word to be asked today? No honest answer sets a date more than 30 days ahead: a later one was written on an evening when the clock of
 *  the computer stood in the future, and would keep the word away for as long as that. Such a word counts as due, and its next answer gives it a sane date. */
export const dueNow = (row, day = today()) => !!row && !(row.due > day && row.due <= day + INTERVAL_DAYS[MAX_BOX]);      // a row that lost its date is due too

/** result: {correct, hints, ms}. Returns the updated row. */
export function record(words, id, result, day = today()) {
  const early = !!words[id] && !dueNow(words[id], day); let keep = false;
  const row = words[id] || { box: 0, due: day, seen: 0, right: 0, wrong: 0, firstTry: 0, hints: 0, ms: 0, last: day, first: day };      // first (13/12): the day the word was met, for the parent's weekly page
  if (row.first > day) row.first = day;
  row.seen += 1; row.last = day; row.hints += result.hints || 0; row.ms = Math.round(result.ms || 0);
  if (!result.correct) { row.wrong += 1; row.box = 0; }
  else {
    row.right += 1;
    // (26/11) a word climbs one box only when it was DUE (or new): six right answers in one afternoon used to push it 30 days away
    if ((result.hints || 0) === 0) { row.firstTry += 1; if (!early) row.box = Math.min((row.box || 0) + 1, MAX_BOX); else keep = true; }
    else row.box = 1;      // needed help: review again tomorrow
  }
  if (!keep) row.due = day + INTERVAL_DAYS[row.box];      // an early right answer leaves the date alone
  words[id] = row;
  return row;
}
export function dueIds(words, day = today()) {
  return Object.keys(words).filter((id) => dueNow(words[id], day)).sort((a, b) => words[a].box - words[b].box);
}
/** (25/12, turn 162) The due words of the OTHER Units of this grade: the lowest box first, then the ones that have waited longest. unitKey: the Unit of the land
 *  ('g8_u05'). Words of another grade and the forest's own ('forest:...') are never among them. last: the furthest Unit the child has reached; the quest of the
 *  forest already teaches a few words of later Units ('cottage' is in Unit 10 of grade 6), which wait until she gets there: their wrong answers would be strangers. */
export function dueOld(words, unitKey, grade, day = today(), last = 12) {
  const mine = new RegExp(`^g${grade}_u(\\d\\d):`), no = (id) => { const m = mine.exec(id); return m ? Number(m[1]) : 99; };
  return Object.keys(words).filter((id) => no(id) <= last && !id.startsWith(unitKey + ':') && dueNow(words[id], day)).sort((a, b) => words[a].box - words[b].box || words[a].due - words[b].due);
}
/** (26/12, turn 164) The words of the other Units (up to `last`) that she has met in a bubble but never answered: { seen } has them, no review row does. The one met longest ago first.
 *  They stand AFTER the due words of dueOld, so a word that waits for its review is never pushed back. */
export function metOld(seen, words, unitKey, grade, last = 12) {
  const mine = new RegExp(`^g${grade}_u(\\d\\d):`), no = (id) => { const m = mine.exec(id); return m ? Number(m[1]) : 99; };
  return Object.keys(seen || {}).filter((id) => seen[id] && !words[id] && no(id) <= last && !id.startsWith(unitKey + ':')).sort((a, b) => (Number(seen[a]) || 0) - (Number(seen[b]) || 0));
}
export function learned(words) { return Object.values(words).filter((r) => r.right > 0).length; }
