// (25/12, turn 158) A profile file on the first screen. It used to replace the child of the same id at once and without a word: a file of two weeks ago wiped out two weeks of play.
// Now: the file is read and CHECKED first; when the same child is already here the window asks, with both levels, and the profile that is replaced is kept aside (the last five), so
// that one press takes it back. Pure but for the storage that is given.
import { importProfile, exportProfile, emptyStore, persist, KEY } from './save.js';
import { learned } from './review.js';

export const KEPT = KEY + '.kept', KEEP = 5;
const row = (p) => ({ id: p.id, name: p.name, grade: p.grade, level: p.stats.level, gold: p.stats.gold, words: learned(p.words || {}) });
/** Reads a file without touching the store: { ok, text, mine: the child in the file, here: the same child on this machine or null, same: nothing differs } or { ok: false, why }. */
export function importCheck(store, text) {
  let p; try { p = importProfile(emptyStore(), text); } catch (e) { return { ok: false, why: e instanceof SyntaxError || e instanceof TypeError ? 'Không đọc được tệp này. Hãy chọn tệp có tên english-quest-….json.' : e.message + '.' }; }
  const old = store.profiles.find((x) => x.id === p.id) || null;
  if (old && old.admin) return { ok: false, why: 'Tệp này trùng với tài khoản Quản trị nên không nhập được.' };
  return { ok: true, text, mine: row(p), here: old ? row(old) : null, same: !!old && exportProfile(old) === exportProfile(p) };
}
const read = (storage) => { try { const l = JSON.parse(storage.getItem(KEPT) || '[]'); return Array.isArray(l) ? l.filter((x) => x && x.profile && x.profile.id && x.profile.stats) : []; } catch { return []; } };
/** The ones that stay when there are more than KEEP: always the newest, and of the others those with the most progress (many small files must not push out weeks of play). */
const best = (list) => { const far = ({ profile: p }) => p.stats.level * 1e6 + learned(p.words || {}), stay = new Set([list[0], ...list.slice(1).sort((a, b) => far(b) - far(a)).slice(0, KEEP - 1)]); return list.filter((x) => stay.has(x)); };
/** Puts a profile aside; false when the machine cannot store it (then nothing may be replaced). */
function keep(storage, profile, at) {
  let list = best([{ at, profile }, ...read(storage).filter((x) => JSON.stringify(x.profile) !== JSON.stringify(profile))]);
  while (list.length) { try { storage.setItem(KEPT, JSON.stringify(list)); return true; } catch { list = list.slice(0, -1); } }
  return false;
}
/** Takes the text into the store and SAVES it; when the machine cannot write, everything stands as it was and a sentence for the parent is thrown. */
function put(store, text, storage) {
  const before = [...store.profiles], p = importProfile(store, text);
  try { persist(store, storage); return p; } catch { store.profiles.splice(0, store.profiles.length, ...before); try { persist(store, storage); } catch { /* the old save is still the one on the disk */ } throw new Error('Máy hết chỗ nên chưa nhập được. Hồ sơ trong máy vẫn giữ nguyên.'); }
}
/** Takes the checked file into the store. A child who is replaced is put aside first. Returns { profile, replaced } or throws a sentence for the parent. */
export function applyImport(store, text, storage = globalThis.localStorage, at = Date.now()) {
  const c = importCheck(store, text); if (!c.ok) throw new Error(c.why);
  const old = store.profiles.find((x) => x.id === c.mine.id);
  if (old && !c.same && !keep(storage, old, at)) throw new Error('Máy hết chỗ nên không cất được hồ sơ cũ. Hồ sơ trong máy vẫn giữ nguyên.');
  return { profile: put(store, text, storage), replaced: !!old && !c.same };
}
/** The profiles put aside by an import, newest first: [{ at, id, name, grade, level, gold, words }]. */
export const keptProfiles = (storage = globalThis.localStorage) => read(storage).map((x) => ({ at: x.at, ...row(x.profile) }));
/** Takes one back (number i of keptProfiles); the one that stands in its place now is put aside instead. */
export function takeBack(store, i, storage = globalThis.localStorage, at = Date.now()) {
  const x = read(storage)[i]; if (!x) return null; const text = exportProfile(x.profile), mine = JSON.stringify(x.profile);
  const old = store.profiles.find((p) => p.id === x.profile.id); if (old && old.admin) return null;
  if (old && !keep(storage, old, at)) return null;
  let p; try { p = put(store, text, storage); } catch { return null; }
  try { storage.setItem(KEPT, JSON.stringify(read(storage).filter((y) => JSON.stringify(y.profile) !== mine))); } catch { /* one copy too many does no harm */ }      // only now, when it is safely in its place
  return p;
}
