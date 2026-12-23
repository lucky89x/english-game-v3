// (23/12, turn 147) "Sing the missing word" in Anna's music room (ui/music.js): three words of a song are gone, five notes hang above it, and
// the child touches the right one while its line plays. Nothing is lost. Pure rules and data, tested in node (tests/lantern.test.mjs).
// Each set: three gaps [line, word] and two words that fit nowhere. No word of a set fits the gap of another one.
export const SING = {
  row: [{ gaps: [[0, 'boat'], [1, 'stream'], [3, 'dream']], lures: ['train', 'window'] }],
  room: [{ gaps: [[0, 'desk'], [1, 'them'], [3, 'small']], lures: ['sing', 'quickly'] }, { gaps: [[0, 'bed'], [1, 'all'], [2, 'blue']], lures: ['run', 'sang'] }],
  friend: [{ gaps: [[0, 'name'], [1, 'want'], [3, 'from']], lures: ['blue', 'made'] }, { gaps: [[1, 'play'], [2, 'music'], [3, 'right']], lures: ['sleepy', 'were'] }],
  step: [{ gaps: [[1, 'heard'], [2, 'try'], [3, 'friend']], lures: ['slowly', 'green'] }, { gaps: [[1, 'Every'], [2, 'fall'], [3, 'more']], lures: ['sadly', 'were'] }],
  newday: [{ gaps: [[0, 'blue'], [1, 'feeling'], [3, 'stop']], lures: ['slept', 'under'] }, { gaps: [[0, 'sky'], [2, 'way'], [3, 'today']], lures: ['ate', 'quickly'] }],
  weekend: [{ gaps: [[0, 'until'], [1, 'friends'], [2, 'watch']], lures: ['beautiful', 'went'] }, { gaps: [[0, 'sleep'], [2, 'snacks'], [3, 'night']], lures: ['is', 'bigger'] }],
  rise: [{ gaps: [[0, 'hard'], [1, 'song'], [2, 'again']], lures: ['were', 'taller'] }, { gaps: [[0, 'night'], [2, 'learn'], [3, 'together']], lures: ['has', 'oldest'] }],
};
/** One go at a song. line(i): line i begins; the gap of an earlier line that is still empty is then sung by Anna once the next gap is reached.
 *  touch(i): 'yes', 'no' or '' (nothing to fill now). */
export function singRound(id, rnd = Math.random) {
  const sets = SING[id], set = sets[Math.floor(rnd() * sets.length) % sets.length], notes = [...set.gaps.map((g) => g[1].toLowerCase()), ...set.lures];
  for (let i = notes.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [notes[i], notes[j]] = [notes[j], notes[i]]; }
  const g = {
    gaps: set.gaps.map(([line, word]) => ({ line, word, by: '' })), notes, used: notes.map(() => false), right: 0, wrong: 0, at: -1,
    get due() { return g.gaps.filter((q) => q.line <= g.at && !q.by).pop() || null; },
    get clean() { return g.right === 3 && g.wrong <= 1; },
    line(i) {
      g.at = i; const now = g.gaps.find((q) => q.line === i);
      for (const q of g.gaps) if (!q.by && q.line < i && (now || i > 90)) { q.by = 'anna'; g.used[notes.indexOf(q.word.toLowerCase())] = true; }
    },
    touch(i) {
      const q = g.due; if (!q || !notes[i] || g.used[i]) return '';
      if (notes[i] !== q.word.toLowerCase()) { g.wrong += 1; return 'no'; }
      q.by = 'child'; g.used[i] = true; g.right += 1; return 'yes';
    },
  };
  return g;
}
/** The line with its gap as HTML (our own texts only). */
export function singText(en, g, i) {
  const q = g.gaps.find((x) => x.line === i); if (!q) return en;
  const cls = q.by === 'child' ? 'gap yes' : q.by === 'anna' ? 'gap mine' : g.due === q ? 'gap due' : 'gap';
  return en.replace(new RegExp(`\\b${q.word}\\b`), `<span class="${cls}">${q.by ? q.word : '&nbsp;'}</span>`);
}
