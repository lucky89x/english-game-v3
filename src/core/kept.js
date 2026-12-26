// (26/12, turn 163) The profiles put aside: the copy that lost its place to a file (imports.js), to another window or to another computer (merge.js).
// The first screen lists them ("Lấy lại hồ sơ đã thay"), so nothing a child has played is ever gone without a way back. Knows nothing of save.js (save.js uses it).
import { learned } from './review.js';

export const KEPT = 'english-quest-web.kept', KEEP = 5;
export function readKept(storage) { try { const l = JSON.parse(storage.getItem(KEPT) || '[]'); return Array.isArray(l) ? l.filter((x) => x && x.profile && x.profile.id && x.profile.stats) : []; } catch { return []; } }
const far = ({ profile: p }) => p.stats.level * 1e6 + learned(p.words || {});
/** The ones that stay when there are more than KEEP: always the newest, then the farthest copy of each child (the small sister's one copy is not pushed out by five of her
 *  brother's), then the farthest of the others (many small files must not push out weeks of play). */
function best(list) {
  const rest = list.slice(1).sort((a, b) => far(b) - far(a)), ids = new Set(list.slice(0, 1).map((x) => x.profile.id)), first = rest.filter((x) => !ids.has(x.profile.id) && ids.add(x.profile.id));
  const stay = [...new Set([list[0], ...first, ...rest])].slice(0, KEEP); return list.filter((x) => stay.includes(x));
}
/** Puts a profile aside; false when the machine cannot store it (then nothing may be replaced). */
export function keep(storage, profile, at) {
  let list = best([{ at, profile }, ...readKept(storage).filter((x) => JSON.stringify(x.profile) !== JSON.stringify(profile))]);
  while (list.length) { try { storage.setItem(KEPT, JSON.stringify(list)); return true; } catch { list = list.slice(0, -1); } }
  return false;
}
/** Takes the copies whose profile is exactly this text off the list. */
export function unkeep(storage, text) { try { storage.setItem(KEPT, JSON.stringify(readKept(storage).filter((y) => JSON.stringify(y.profile) !== text))); } catch { /* one copy too many does no harm */ } }
