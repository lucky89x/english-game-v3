// Local, versioned saves with several child profiles. Nothing leaves the browser.
// Layout: { version, last, profiles: [{ id, name, grade, unit, created, quests, flags, words, skills, stats }] }
import * as Weekly from './weekly.js';
import { dayKey } from './playtime.js';
import { rankHp, buddyHp } from './saga.js';
import { powers } from './skills.js';
import { mergeStores, stamp, settle, dropChild } from './merge.js';
import { keep } from './kept.js';
import { expNeed, expTo, levelCap, expFactor, capGoldFactor, scaleExp, MAX_LEVEL } from './progress.js';
export { expNeed, expTo, scaleExp };      // (24/11) the curve moved to progress.js, next to the level caps
export const SAVE_VERSION = 2;
export const KEY = 'english-quest-web';
export const GRADES = [6, 7, 8, 9];

export function emptyStore() { return { version: SAVE_VERSION, last: '', profiles: [] }; }
/** (25/12, turn 158) The name inside an ENGLISH sentence: a child who gave none is called 'Người chơi' (a Vietnamese word) in the save. */
export const NO_NAME = 'Người chơi';
export const enName = (name) => (!name || /^Người chơi( \d+)?$/.test(name) ? 'friend' : name);
export function newProfile(name, grade, id) {
  return { id: id || 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
    name: String(name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 20) || 'Người chơi', grade: GRADES.includes(grade) ? grade : 6, unit: 1,
    created: new Date().toISOString(), quests: {}, flags: {}, words: {}, skills: {}, stats: { gold: 0, exp: 0, level: 1 } };
}
/** v1 (single profile, no skills/unit) -> v2. Unknown newer versions are refused, never downgraded.
 *  (26/11) One broken profile no longer loses the others: entries that are not objects are dropped, missing or null fields get their
 *  defaults, and level / exp / gold are forced back to numbers (a NaN there stopped the hero from ever levelling). */
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const num = (x, d) => (Number.isFinite(Number(x)) && x !== null && x !== '' ? Number(x) : d);
export function cleanProfile(p) {
  const q = { ...newProfile(p.name, p.grade, p.id), ...p }, s = obj(p.stats);
  q.name = String(q.name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 20) || 'Người chơi';      // the name goes into the panels' HTML
  q.quests = obj(p.quests); q.flags = obj(p.flags); q.words = obj(p.words); q.skills = obj(p.skills);
  q.stats = { ...s, gold: Math.max(0, num(s.gold, 0)), exp: Math.max(0, num(s.exp, 0)), level: Math.max(1, Math.floor(num(s.level, 1))) };
  return q;
}
export function migrate(data) {
  if (!data || typeof data !== 'object') return emptyStore();
  let v = Number(data.version) || (Array.isArray(data.profiles) ? SAVE_VERSION : 1);      // a v2 store that lost its version field is still a v2 store
  if (v > SAVE_VERSION) throw new Error('Tệp lưu từ phiên bản mới hơn (' + v + ')');
  if (v === 1) {
    const p = newProfile(data.name || 'Người chơi 1', Number(data.grade) || 6, 'legacy');
    Object.assign(p, { quests: data.quests || {}, flags: data.flags || {}, words: data.words || {}, stats: { gold: 0, exp: 0, level: 1, ...(data.stats || {}) } });
    data = { version: 2, last: 'legacy', profiles: [p] };
    v = 2;
  }
  data.version = v;
  data.profiles = (Array.isArray(data.profiles) ? data.profiles : []).filter((p) => p && typeof p === 'object').map(cleanProfile);
  return data;
}
/** The desktop app (desktop/preload.js) also keeps the save in a file; browsers have only the page storage. */
const desk = () => (typeof globalThis.eqDesktop === 'object' && globalThis.eqDesktop) || null;
const get = (storage, key) => { try { return storage.getItem(key); } catch { return null; } };
const put = (storage, key, text) => { try { storage.setItem(key, text); return true; } catch { return false; } };
const parse = (raw) => { if (!raw) return null; try { return migrate(JSON.parse(raw)); } catch { return null; } };
/** What the last load() found: recovered = 'bak' | 'file' when the main save could not be read and a copy was used; lost = true when
 *  nothing could be read at all (the unreadable text is kept under KEY + '.corrupt', never thrown away). The game tells the parent. */
export const loadInfo = { recovered: '', lost: false };
let goodText = null, goodIn = null;      // the text that stands in the page storage as far as this window knows (it read or wrote it), and which storage that is
const known = (storage, text) => { goodText = text; goodIn = storage; };
/** (26/12, turn 163) Two windows, or two computers with the same Documents folder (core/merge.js).
 *  active: the profile object being played in this window (set by main.js); lost: '' | 'other' | 'gone': that child was taken over by another window or deleted there, so this
 *  window must stop; won: the child played here stays, although another window had changed her too: save at once; told: sentences for the parent (the first screen shows them). */
export const link = { active: null, lost: '', won: false, told: [] };
/** What the parent still has to read waits in the page storage: the window that stops loads the game again, and a browser may close at any time. */
const TOLD = KEY + '.told', readTold = (storage) => { try { const l = JSON.parse(storage.getItem(TOLD) || '[]'); return Array.isArray(l) ? l.filter((x) => typeof x === 'string').slice(-4) : []; } catch { return []; } };
/** The first screen shows these sentences now: each is given once. */
export function tell(storage = globalThis.localStorage) { const t = [...new Set([...readTold(storage), ...link.told])]; link.told = []; if (t.length) put(storage, TOLD, '[]'); return t; }
let machine = '';
/** The name of this machine in the marks of a child: made once, never shown, never sent anywhere. */
function machineId() {
  if (!machine) { let st = null; try { st = globalThis.localStorage; } catch { /* no storage */ } const k = KEY + '.machine'; machine = st ? get(st, k) || '' : ''; if (!/^[a-z0-9]{4,12}$/.test(machine)) { machine = Math.floor(Math.random() * 36 ** 7).toString(36).padStart(7, '0'); if (st) put(st, k, machine); } }
  return machine;
}
/** This child is being played here, now: called by the game before each save. */
export const markSaved = (profile, now = Date.now()) => stamp(profile, machineId(), now);
/** Everything of `theirs` (a fresh store) goes into `store`; a copy that lost its place but had something of its own is put aside. base: the text both came from. */
function meet(store, theirs, base, storage, apart = false, now = Date.now()) {
  const r = mergeStores(store, theirs, { base: parse(base), apart, active: link.active, machine: machineId(), now });
  if (r.active) link.lost = r.active; link.won = r.won;
  for (const { p, why, sure } of r.lost) {
    const name = p.name, lv = p.stats.level; let ok = keep(storage, p, now);
    if (!ok && why === 'other' && sure) { p.id += '-' + now.toString(36); p.name = name.slice(0, 16) + ' (2)'; store.profiles.push(p); ok = 'twin'; }      // no room for the copy: she stands in the list as one more child rather than being lost
    const here = store.profiles.find((x) => x.id === p.id), say = ok === true ? `Bản còn lại (cấp ${lv}) đã được cất: bấm “Lấy lại hồ sơ đã thay” nếu cần.` : ok ? `Bản còn lại đứng riêng trong danh sách với tên “${p.name}”.` : '';
    link.told = [...link.told.filter((x) => !x.startsWith(`Hồ sơ ${name} có `) && !x.startsWith(`Hồ sơ ${name} đã `)), why === 'gone' ? `Hồ sơ ${name} đã bị xoá ở máy khác hoặc cửa sổ khác. ${say}` : `Hồ sơ ${name} có hai bản khác nhau, vì được chơi ở hai máy hoặc hai cửa sổ. Game đang dùng bản cấp ${(here && ok === true ? here : store.profiles.find((x) => p.id.startsWith(x.id)) || p).stats.level}. ${say}`].map((x) => x.trim()).slice(-4);
  }
  if (r.lost.length) put(storage, TOLD, JSON.stringify(link.told));
}
/** Never lets a problem in the merge stop a save or the start of the game: the other text is put aside whole. */
function meetText(store, text, base, storage, apart = false) {
  const theirs = parse(text); let ok = !!theirs;
  if (ok) try { meet(store, theirs, base, storage, apart); } catch (e) { console.warn('save: two copies could not be put together', e); ok = false; }
  if (!ok) put(storage, KEY + '.corrupt', text);
  return ok;
}
const fileAside = (d) => { try { if (d && d.keepCopy) d.keepCopy('rescue'); } catch { /* the daily copies are still there */ } };
/** (26/11) A save that cannot be read is no longer treated as "nobody has played": the copy before the last save (.bak) is tried, then
 *  the desktop file; the broken text is put aside. Before, the next save overwrote everything and the .bak was never read. */
export function load(storage = globalThis.localStorage) {
  loadInfo.recovered = ''; loadInfo.lost = false; known(storage, null); link.active = null; link.lost = ''; link.won = false; link.told = readTold(storage);
  const local = storage === globalThis.localStorage, d = local ? desk() : null;
  const fileRaw = () => { try { return d ? d.readSave() : ''; } catch { return ''; } };
  const raw = get(storage, KEY); let mainRaw = raw, main = parse(raw);
  if (raw && !main) {
    put(storage, KEY + '.corrupt', raw);          // unreadable (broken, or written by a newer game): keep it for a rescue
    mainRaw = get(storage, KEY + '.bak'); main = parse(mainRaw); if (main) { loadInfo.recovered = 'bak'; known(storage, put(storage, KEY, mainRaw) ? mainRaw : null); }
  } else if (main) known(storage, raw);
  const fRaw = fileRaw(), file = fRaw && fRaw !== mainRaw ? parse(fRaw) : null; if (fRaw && fRaw !== mainRaw && !file) fileAside(d);      // the next save would write over a file nobody could read
  if (main && file) {
    // (02/12, review bug 13) when the page storage was full, only the desktop FILE got the last saves; (26/12, turn 163) and the file may come from another computer: neither copy
    // simply takes the place of the other any more, all children of both stay (core/merge.js). The newer save (store.seq) leads.
    const newer = (Number(file.seq) || 0) > (Number(main.seq) || 0); if (newer && !loadInfo.recovered) loadInfo.recovered = 'newer-file';
    const [out, rest] = newer ? [file, mainRaw] : [main, fRaw]; if (!meetText(out, rest, null, storage)) fileAside(d);
    const text = JSON.stringify(out); if (text !== goodText && put(storage, KEY, text)) known(storage, text);
    return out;
  }
  if (main) return main;
  if (file) { if (raw) loadInfo.recovered = 'file'; if (put(storage, KEY, fRaw)) known(storage, fRaw); return file; }      // empty page storage: restore from the file (as before)
  if (raw || fRaw) { loadInfo.lost = true; console.warn('save: cannot read the save; it was kept under ' + KEY + '.corrupt, or in the folder of the copies'); }
  return emptyStore();
}
/** Another window has written the page storage (the browser tells main.js): what it wrote comes in here, nothing is written. Then look at `link`. */
export function sync(store, storage = globalThis.localStorage) {
  link.won = false; const text = get(storage, KEY), base = goodIn === storage ? goodText : null; if (!text || text === base || !parse(text)) return;
  if (meetText(store, text, base, storage)) known(storage, text);
}
/** The desktop app found that the save FILE is not the one it wrote last (OneDrive brought the one of another computer) and did not write over it. base: the last text it knew.
 *  That text is no proof of anything about the children (`apart`): what OneDrive brings may be older. Afterwards the game saves again; that save is written. */
export function syncFile(store, text, base, storage = globalThis.localStorage) { link.won = false; if (!meetText(store, text, base, storage, true)) fileAside(desk()); }
export function persist(store, storage = globalThis.localStorage) {
  const old = get(storage, KEY); if (old && !(goodIn === storage && old === goodText)) { if (meetText(store, old, goodIn === storage ? goodText : null, storage)) known(storage, old); }      // another window saved in between: first take in what it wrote
  store.seq = (Number(store.seq) || 0) + 1;      // (02/12, review bug 13) every save has a number: load() can tell which copy is the newer
  const text = JSON.stringify(store);
  if (old && old !== text && goodIn === storage && old === goodText) put(storage, KEY + '.bak', old);          // keep the last GOOD save (never a broken one)
  let err = null; try { storage.setItem(KEY, text); known(storage, text); } catch (e) { err = e; }
  if (storage === globalThis.localStorage && desk()) { try { desk().writeSave(text); } catch (e) { err = err || e; } }      // the file is written even when the page storage is full
  if (err) throw err;
}
export function exportProfile(profile) { return JSON.stringify({ kind: 'english-quest-profile', version: SAVE_VERSION, profile }, null, 2); }
export function importProfile(store, text) {
  const data = JSON.parse(text);
  if (data.kind !== 'english-quest-profile' || !data.profile) throw new Error('Không phải tệp hồ sơ English Quest');
  if (Number(data.version) > SAVE_VERSION) throw new Error('Tệp hồ sơ từ phiên bản mới hơn');
  const p = cleanProfile(data.profile); delete p.admin;      // (26/11) a file cannot make itself the admin; broken fields get their defaults
  const i = store.profiles.findIndex((x) => x.id === p.id); settle(store, p, store.profiles[i], machineId());      // (26/12, turn 163) chosen on purpose: newer than every other copy, also of a child who was deleted
  if (i >= 0) store.profiles[i] = p; else store.profiles.push(p);
  return p;
}
/** (26/12, turn 163) Deletes a child for good on every computer that shares the save: the list store.gone tells the others. Returns the profile, or null. */
export const deleteChild = (store, id, now = Date.now()) => dropChild(store, id, now);
/** (26/12, turn 162) The parent puts a child in another grade (a wrong tap on the first screen, a new school year). Only the grade changes: words carry their grade in their id
 *  (g6_u01:…), so the old ones wait untouched and come back with the old grade. Never the admin, never a grade that does not exist. Returns true when it changed. */
export function setGrade(store, id, grade) {
  const p = store.profiles.find((x) => x.id === id); if (!p || p.admin || !GRADES.includes(grade) || p.grade === grade) return false;
  p.grade = grade; markSaved(p); return true;
}
/** (27/11, turn 73) The desktop app keeps a copy of the save for each day (Documents/EnglishQuest/backups). The admin panel lists them,
 *  shows which children one holds, and takes ONE child back from it: the other children keep today's progress. */
export function backupLabel(name, now = 0) {      // now (26/12, turn 162): a day after tomorrow or later was written while the clock was wrong, and stands first in the list: say so
  const two = (n) => String(n).padStart(2, '0'); let m = /^store-(\d{4})-(\d\d)-(\d\d)\.json$/.exec(String(name));
  if (m) return `Ngày ${m[3]}/${m[2]}/${m[1]}${now && Date.parse(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`) >= (Math.floor(now / 864e5) + 2) * 864e5 ? ' (sau hôm nay: đồng hồ sai)' : ''}`;
  m = /^store-(rescue|before)-(\d+)\.json$/.exec(String(name)); if (!m) return String(name);
  const d = new Date(Number(m[2]));
  return `${m[1] === 'rescue' ? 'Bản cứu hộ' : 'Trước lần khôi phục hoặc xoá'} ${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`;
}
/** The children in a backup text: [{ id, name, grade, level, gold, words }], or null when the text cannot be read. */
export function backupInfo(text) {
  const s = parse(text); if (!s) return null;
  return s.profiles.filter((p) => !p.admin).map((p) => ({ id: p.id, name: p.name, grade: p.grade, level: p.stats.level, gold: p.stats.gold, words: Object.keys(p.words).length }));
}
/** Puts the child `id` of the backup into the store (in the place of the same child, or as one more child). The admin account is never touched. */
export function restoreProfile(store, text, id) {
  const s = parse(text); if (!s) throw new Error('Không đọc được bản sao lưu này');
  const p = s.profiles.find((x) => x.id === id && !x.admin); if (!p) throw new Error('Bản sao lưu này không có người chơi đó');
  const i = store.profiles.findIndex((x) => x.id === id);
  if (i >= 0 && store.profiles[i].admin) throw new Error('Không khôi phục đè lên tài khoản Quản trị');
  settle(store, p, store.profiles[i], machineId());
  if (i >= 0) store.profiles[i] = p; else store.profiles.push(p);
  return p;
}
/** Per skill counters: {attempts, correct, firstTry, hints}. */
/** hooks.skill(profile, correct): set by the game to count right answers for the daily quests. */
export const hooks = { skill: null };
export function recordSkill(profile, skill, correct, hints) {
  if (hooks.skill) hooks.skill(profile, correct);
  Weekly.note(profile, { asked: 1, right: correct ? 1 : 0 }, dayKey());      // (13/12, turn 115) the parent's page "Tuần này của con"
  const row = profile.skills[skill] || (profile.skills[skill] = { attempts: 0, correct: 0, firstTry: 0, hints: 0 });
  row.attempts += 1; row.hints += hints || 0;
  if (correct) { row.correct += 1; if (!hints) row.firstTry += 1; }
}
/** (22/12, turn 137) The answers of one language mini game, for the parent's week and the skill counters only: hooks.skill is not called,
 *  so a mini game still moves no daily quest and pays nothing. right of asked questions were answered right. */
export function recordGame(profile, skill, right, asked) {
  const n = Math.max(0, Math.floor(asked) || 0), ok = Math.max(0, Math.min(n, Math.floor(right) || 0)); if (!n) return;
  Weekly.note(profile, { asked: n, right: ok, visits: 1, gAsked: n, gRight: ok }, dayKey());      // (25/12) counted apart, so the parent sees lessons and games as two lines
  const row = profile.skills[skill] || (profile.skills[skill] = { attempts: 0, correct: 0, firstTry: 0, hints: 0 });
  row.attempts += n; row.correct += ok; row.firstTry += ok;
}
/** Unit being studied: the one a parent picked, otherwise the unit of the map reached (Map 1 = Unit 1, Map 2 = Unit 2). */
/** (24/11) The unit follows the MAP the child is in, and the grade she registered: Map N teaches Global Success Unit N
 *  (docs/LO_TRINH_12_UNIT.md; the world map of docs/THE_GIOI_10_MAP.md: 1 village, 2 sea, 3 forest…). The parent's unit picker is gone;
 *  `unitPick` stays only as an override for the admin and the tests. */
export const MAP_NO = { village: 1, harbor: 2, isle: 2, forest: 3, desert: 4, mountain: 5, ruins: 6, sky: 7, fairy: 8, volcano: 9, crystal: 10, city: 11, dream: 12 };      // (26/11) maps 4-7 teach units 4-7
export const unitOf = (profile) => profile.unitPick || MAP_NO[profile.region] || (profile.flags && profile.flags.map2 ? 2 : 1);
/** Hit points grow with the level; equipment adds on top (profile.gear, later). */
export const maxHp = (profile) => 100 + (profile.stats.level - 1) * 12 + ((profile.gear && profile.gear.hp) || 0) + rankHp(profile) + buddyHp(profile) + powers(profile).hp;      // + the Word Keeper rank (saga.js) and skill points (skills.js)
/** Knowledge gates: at these levels the bar fills but the next level waits for a short word review (the owl). */
export const GATES = Array.from({ length: 14 }, (_, i) => (i + 1) * 5);          // every 5 levels up to 70 (the owl's review)
export const gateWaiting = (profile) => { const L = profile.stats.level; return GATES.includes(L) && !(profile.gates && profile.gates[L]) ? L : 0; };
export function passGate(profile, level) { (profile.gates || (profile.gates = {}))[level] = true; return addExp(profile, 0); }
/** (24/11) The hero stops at the top level of the map they are in (core/progress.js `levelCap`): nothing earns EXP there any more, so
 *  grinding the same ground pays nothing and the child must move on. Returns how many levels were gained. */
export function addExp(profile, amount) {
  const s = profile.stats, cap = levelCap(profile); amount = Number(amount) || 0; if (!Number.isFinite(s.exp)) s.exp = 0;      // never a NaN in the bar
  if (s.level >= cap) { s.exp = Math.min(s.exp, expNeed(s.level)); return 0; }
  s.exp += amount;
  let need = expNeed(s.level), ups = 0;
  while (s.exp >= need && !gateWaiting(profile) && s.level < cap) { s.exp -= need; s.level += 1; ups += 1; need = expNeed(s.level); }
  if (gateWaiting(profile) || s.level >= cap) s.exp = Math.min(s.exp, need);        // full bar, nothing wasted beyond it
  return ups;
}
/** (25/11) EXP of a quest or a story step, written in the old units of the code and scaled to the bar of the hero's level now. */
export const bonusExp = (profile, base) => addExp(profile, scaleExp(profile.stats.level, base));
/** Is the hero at the top level of this map (no more EXP here)? */
export const atCap = (profile) => profile.stats.level >= levelCap(profile);
/** EXP a kill of a monster of level `mLevel` really gives: the base EXP, less for monsters far below the hero, none at the cap. */
/** (27/11) After a sleep at home (core/homeplay.js) monsters give a little more EXP until `rest.until`. */
export const restMul = (profile, now = Date.now()) => (profile && profile.rest && profile.rest.until > now ? 1 + (Number(profile.rest.pct) || 0) / 100 : 1);
export function killExp(profile, base, mLevel) { return atCap(profile) ? 0 : Math.max(1, Math.round(base * expFactor(profile.stats.level, mLevel || 1) * restMul(profile))); }
/** (30/11, review bug 6) Pays `exp` and `gold` as if the hero stood in `region` (the best land opened), then puts the hero's real region back.
 *  For learning done where the hero does not train: at home (the home belongs to the village, cap 5), with a friend met in an old land.
 *  Returns what was really given: { e, gold }. */
export function payIn(profile, region, exp, gold = 0) {
  const here = profile.region; if (region) profile.region = region;
  try { const e = atCap(profile) ? 0 : Math.max(0, Math.round(Number(exp) || 0)), g = gold ? capGold(profile, gold) : 0; addExp(profile, e); profile.stats.gold = (profile.stats.gold || 0) + g; return { e, gold: g }; }
  finally { profile.region = here; }
}
const dayNow = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);      // the local day number, as core/review.js counts it
/** (24/11) Gold of a monster or a quest for this hero: full below the map's top level; at the top level half, fading to none with every reward
 *  taken there (`profile.capN[cap]` counts them; a new map has a new cap, so the gold comes back). */
export function capGold(profile, gold, day = dayNow()) {
  if (!gold || !atCap(profile)) return gold;
  const cap = levelCap(profile); if (cap >= MAX_LEVEL) return gold;      // (02/12, review bug 16) the last level of the game has no next map to send the child to: full gold
  if (profile.capDay !== day) { profile.capDay = day; profile.capN = {}; }      // … and the count starts again every day (it never came back)
  const n = ((profile.capN || (profile.capN = {}))[cap]) || 0; profile.capN[cap] = n + 1;
  return Math.round(gold * capGoldFactor(n));
}
