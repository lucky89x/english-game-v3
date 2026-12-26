// (26/12) Which copies of the save to throw away. Pure, so node can test it (tests/game_parentpage.test.mjs).
// The 14 newest daily copies are kept, and the 10 newest of each other kind (rescue copies, copies made before a restore).
// (27/11: before, every rescue copy pushed one daily copy out, because all names were trimmed as one list.)
// (26/12) A copy dated later than tomorrow was written while the clock of the computer was wrong. Such copies are counted apart: fourteen of them no longer push out the copy
// of today, and when the clock falls BACK (an empty battery) the real copies, which then seem to come from the future, are not thrown away either.
// The other way round, an evening with the clock a year AHEAD makes the real days look a year old: after some such evenings their copies filled the fourteen places and every
// new one threw all real days away. So daily copies more than sixty days old are counted apart too (a child who comes back after a long pause also keeps the old ones).
const DAY = 864e5, OLD = 60;
const KINDS = [
  { name: /^store-(\d{4}-\d\d-\d\d)\.json$/, keep: 14, old: true, at: (m) => Date.parse(m[1] + 'T00:00:00Z') },
  { name: /^store-rescue-(\d+)\.json$/, keep: 10, at: (m) => Number(m[1]) },
  { name: /^store-before-(\d+)\.json$/, keep: 10, at: (m) => Number(m[1]) },
];
/** names: the files of the folder; now: milliseconds; wrote: the file just written (never in the answer). Returns the names to delete. */
function toDrop(names, now, wrote = '') {
  const out = [], today = Math.floor(now / DAY) * DAY;
  for (const k of KINDS) {
    const rows = names.map((f) => [f, k.name.exec(f)]).filter(([, m]) => m).map(([f, m]) => ({ f, at: k.at(m) })).sort((a, b) => a.at - b.at || (a.f < b.f ? -1 : 1));
    const part = (x) => (x.at >= today + 2 * DAY ? 2 : k.old && x.at < today - OLD * DAY ? 1 : 0);
    for (const list of [0, 1, 2].map((n) => rows.filter((x) => part(x) === n))) out.push(...list.slice(0, -k.keep).map((x) => x.f));
  }
  return out.filter((f) => f !== wrote);
}
module.exports = { toDrop };
