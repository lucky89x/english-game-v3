// (24/12, turn 151) Firefly Path: the rules of play (docs/KE_HOACH_TRO_DEN_LONG.md, section 7). Words, sentences and pictures are in core/deep/fireflies.js, the drawing
// in ui/deep/fireflies_art.js. While the levels are not there the old game of ui/lantern/fireflies.js runs.
// Levels 4 (six lanterns with numbers) and 5 (the Queen: each thing is named once) are the same board; what is new for them is marked with `five`: g.st = { left, used } is what
// the child has done so far, and the board of a round is made only when that is known. A sentence of a wrong length or with a name that was used costs nothing.
// A visit: six wishes. stage 'play': the child draws a path through the words and sends it (Enter). Nothing is lost by a sentence that is not finished, that the game does not
// know, that was said before, or that is true but does not answer the wish (g.tip). 'read': the light has run along the path: right, false (the picture does what the
// sentence says, then the reason) or broken (the light goes out at the first word that cannot follow). The first wrong sentence costs the wish; the second try is for the
// record; after two wrong ones Twinkle lights a right one. The first broken sentence of a visit costs nothing (g.mercy). 'event': the surprise (moth, dream, somebody moves). 'wait': the next board is not ready yet (it is made in small bites).
import * as S from '../../core/deep/fireflies.js';
import { HOST_FACES } from '../art/hosts.js';
import { say, again, inBox, rest } from '../landgames.js';
import { HEAR_HIT } from '../levels.js';
import { readTime } from '../speech.js';
import { sfx } from '../../audio.js';
import { painter, AT, IDEAS, scene, tileAt, hearBox } from './fireflies_art.js';

const HELP = 'Kéo ngón tay hoặc chuột qua các từ cạnh nhau (cả ô chéo) để nối thành câu; bấm từng từ cũng được. Enter: gửi câu. Phím: mũi tên chọn ô, Space nối, Backspace bỏ từ cuối, H: Twinkle giúp, R: nghe đọc.';
const TRY = [['Follow the hand. Then send your sentence!', 'Nối theo bàn tay chỉ, rồi bấm Send. Lần này là thử, chưa tính điểm.'], ['The star word joins two sentences. Try it!', 'Từ có ngôi sao nối thêm một vế nữa. Lần này là thử, chưa tính điểm.'], ['Last night it was. Tonight it is!', 'Tranh trái là đêm qua (was), tranh phải là đêm nay (is). Thử trước nhé.'], ['Seven words for lantern 7. Follow the hand!', 'Đèn này cần đúng 7 từ. Nối theo bàn tay, đếm thử, rồi bấm Send. Lần này chưa tính điểm.'], ['An owl and a tree: two jewels!', 'Con ếch và khúc gỗ đã có ngọc nên mờ đi. Nối theo bàn tay để lấy hai viên ngọc mới. Lần này là thử.']];
const GLAD = ['Yes! That is true!', 'Lovely! I can see it!', 'Right! Your words are glowing!', 'Yes! Well said!', 'True! What a good sentence!', 'Beautiful! Thank you!'], DONE = ['Look how bright our lantern is!', 'Your long sentences light up the pond!', 'You told me the story of two nights!', 'All six lanterns are shining!', 'What a beautiful crown! Thank you!'];
const EVENT = {
  moth: ['Oh no! A moth is eating every "is"!', 'Bướm đêm ăn hết từ “is” rồi! Không có is, con nói cách nào? Thử has, looks, there are… nhé.'],
  dream: ['Dream time! Say something that is NOT true!', 'Giờ mơ mộng! Lần này phải nói điều KHÔNG đúng, và bức tranh sẽ làm theo câu của con.'],
  live: ['Look! Somebody is moving!', 'Có một con vừa đổi chỗ! Tranh trái là lúc nãy, tranh phải là bây giờ.'],
  wind: ['Whoosh! The wind is taking this lantern!', 'Gió sắp thổi bay chiếc đèn to nhất! Thắp nó ngay: câu phải có đúng số từ ghi trên đèn.'],
  queen: ['I am the Firefly Queen! Tell me about my forest!', 'Mỗi thứ con gọi tên là một viên ngọc trên vương miện. Mỗi câu gọi tên hai thứ trở lên, và không thứ nào được gọi hai lần.'],
  dark: ['Look carefully! A cloud is coming over the moon.', 'Mây sắp che trăng, tranh sẽ tối! Nhìn kỹ tranh, nhớ một hai con vật, xong thì bấm OK.'],
  guest: ['Look! A guest is coming to my forest!', 'Có khách mới tới! Khách chưa có ngọc nên con kể về khách được.'],
};
const NOT_SURE = {
  size: ['They are almost the same size!', 'Hai con này to gần bằng nhau, khó nói lắm. Không mất gì, kể điều khác nhé!'],
  gap: ['Hmm! Are they really next to each other?', 'Hai con này gần nhau thôi, chưa hẳn là sát cạnh. Không mất gì, kể điều khác nhé!'],
};
const LAST = { wind: 1.6, queen: 2.8, dark: 0.6, guest: 1.8 };
export const HINTS = 4;
/** made: { rounds, boards } of another visit (g.made), so that the tests can play the same boards again. */
export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, made = null } = {}) {
  const row = S.ROWS[level - 1], five = level > 3, rounds = made ? (five ? structuredClone(made.rounds) : made.rounds) : [...(first ? [S.trialRound(level)] : []), ...(five ? S.makeVisit5 : S.makeVisit)(level, grade, st, rnd)], seen = [], miss = new Set(), said = new Set(), seeds = rounds.map(() => Math.floor(rnd() * 2 ** 31)), jobs = [], boards = made && !five ? made.boards : [], kept = made && made.kept || new Map();
  const g = { title: 'Firefly Path', help: HELP, music: 'lofi', tap: true, look: HOST_FACES.Twinkle, hostName: 'Twinkle', levelRow: row, level, grade, helper, rounds, stage: 'wait', t: 0, clock: 0, at: 0, q: null, board: null, grid: [], path: [], cur: 12, hold: false, tries: 0, hints: HINTS, lit: 0,
    n: 0, right: 0, pts: 0, words: 0, long: 0, spans: 0, marks: [], tip: null, line: '', shown: null, last: null, ev: null, press: '', pressT: 0, calm: 0, trial: false, over: false, endT: 0, shake: 0, idle: 0, told: [], five, dark: 0, order: [], shownFor: () => 0, jewels: [], mine: {}, st: { left: S.lampsOf(grade), used: [], guests: 0 } };
  // ---- the boards are made while the child plays
  const chance = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // levels 4 and 5: round i can be made when everything before it has been said. The same story gives the same board (kept: for the tests).
  const settled = (i) => i === g.at || (i === g.at + 1 && (g.trial || g.stage === 'read' && !!g.last && (g.last.ok || !!g.last.fix))), ready = new Set();
  const opening = function* (i) { const q = rounds[i], id = `${i}|${g.st.left}|${g.st.used}`; if (kept.has(id)) { const k = kept.get(id); Object.assign(q, k.q); g.st.guests = k.guests; for (const z of rounds.slice(i + 1)) z.world = { ...z.world, now: q.world.now }; if (k.clear) g.st.used.length = 0; return k.board; } if (!ready.has(i)) { ready.add(i); S.prepare(rounds, i, level, chance(seeds[i] ^ 5), g.st); } const board = yield* S.openRound(q, level, grade, chance(seeds[i]), g.st); kept.set(id, { q: { ...q }, board, guests: g.st.guests, clear: !!q.again }); return board; };
  const bite = (i, ms) => { if (boards[i] || boards[i] === null || !rounds[i]) return true; const job = jobs[i] = jobs[i] || { it: five ? opening(i) : S.roundMaker(rounds[i], level, grade, chance(seeds[i])), best: null }, end = Date.now() + ms; do { const r = job.it.next(); if (r.done) { boards[i] = r.value || null; return true; } job.best = r.value || job.best; } while (Date.now() < end); return false; };
  const go = (stage) => { g.stage = stage; g.t = 0; }, press = (s) => { g.press = s; g.pressT = 0.16; }, tell = (en, vi = '', t = 7) => { g.tip = { en, vi, t, at: 0 }; };
  const tiles = () => g.path.map((i) => g.grid[i]);
  g.tiles = tiles; g.made = { rounds: five ? structuredClone(rounds) : rounds, boards, kept };
  // ---- a wish
  const arrive = () => {
    const q = g.q = rounds[g.at], b = g.board = boards[g.at]; g.grid = b.grid; g.gold = b.gold; g.world = q.world; g.trial = !!q.trial; g.dark = 0; g.path = []; g.tries = 0; g.tip = null; g.last = null; g.shown = null; g.lit = 0; g.idle = 0; said.clear(); if (q.wish.id && !g.trial) seen.push(q.wish.id);
    if (q.event) { g.ev = { kind: q.event, en: EVENT[q.event][0], vi: (q.event === 'guest' && q.gone ? `${q.gone[0].toUpperCase()}${q.gone.slice(1)} về nhà rồi. ` : '') + EVENT[q.event][1], show: q.event === 'dream' ? 0.5 : LAST[q.event] || 2.2 }; go('event'); sfx(q.event === 'moth' ? 'swish' : q.event === 'queen' ? 'fanfare' : 'spell_wind'); say(g, g.ev.en); return; } play();
  };
  const play = () => { go('play'); g.calm = 0.3; g.hold = false; g.idle = 0; g.hinted = 0; g.dark = g.world.dark && g.tries === 0 ? 0.001 : 0; if (g.trial) tell(...TRY[level - 1], 1e9); if (g.tries === 0) say(g, g.q.wish.en); if (helper && !g.trial && g.tries === 0 && !g.path.length) { for (let k = 0; k < 2; k++) lead(); g.lit = g.path.length; } };
  const next = () => { g.at += 1; if (g.at >= rounds.length) { finish(); return; } go('wait'); };
  const finish = () => {
    const goal = g.right >= S.NEED, skill = level === 5 ? g.jewels.length >= S.CROWN : level === 4 ? g.order.every((n, i) => !i || n < g.order[i - 1]) : level === 3 ? g.spans >= 3 : g.long >= 2; g.result = { goal, clean: g.right === S.WISHES, skill: skill && goal && !helper, helper }; g.over = true; g.endT = 0; go('over'); say(g, goal ? DONE[level - 1] : 'The lantern still needs some light!'); sfx(goal ? 'fanfare' : 'tick');
  };
  // ---- the path
  const add = (i) => { g.path.push(i); g.cur = i; g.idle = 0; if (g.tip && g.tip.t < 1e8) g.tip = null; sfx('tick'); }, cut = (n) => { g.path.length = Math.max(0, n); g.idle = 0; if (g.path.length) g.cur = g.path[g.path.length - 1]; sfx('swish'); };
  /** A noun that was named before (level 5): it cannot be used any more. */
  g.named = (i) => level === 5 && S.nouns([g.grid[i] || '']).some((n) => usedNow().includes(n)); const usedNow = () => (g.trial ? g.q.used : g.st.used), leftNow = () => (g.trial ? g.q.left : g.q.wish.exact ? [g.q.wish.exact] : g.st.left);
  g.shownCard = () => (g.shown ? g.shown.card : 1e9); g.leftNow = leftNow; g.usedNow = usedNow;
  /** What is wished for; when the moon has come back after a wrong sentence, it is not dark any more. */
  g.wishEn = () => (g.world && g.world.dark && !g.over && g.last && (g.tries > 0 && g.stage === 'play' || g.stage === 'read' && !g.last.ok && g.last.kind === 'false' && g.t > g.shownCard()) ? 'The moon is back! Look again!' : g.q.wish.en);
  const touch = (i) => {
    if (g.stage !== 'play' || !g.grid[i]) return; const p = g.path, k = p.indexOf(i); if (g.named(i)) { g.shake = 0.4; g.cur = i; const w = g.grid[i]; tell('It has its jewel already!', `“${w}” đã có ngọc rồi. Gọi tên thứ khác nhé!`, 4); return; } if (g.trial && i === g.q.way[0] && p.length && p[0] !== i) p.length = 0; if (k >= 0 && p.length) { if (k < p.length - 1) cut(k + 1); else return 'last'; return; } if (!p.length || S.neighbours(p[p.length - 1], i)) { if (p.length >= S.MAXLEN) { tell('That is long enough. Send it!', 'Câu đủ dài rồi, gửi đi nhé!', 4); return; } add(i); return; }
    if (p.length === 1) { p.length = 0; add(i); return; } g.shake = 0.4; g.cur = i; tell('Only words that touch!', 'Chỉ nối được sang ô ngay bên cạnh (cả ô chéo). Muốn làm lại thì bấm Xoá.', 4);
  };
  const lead = () => { const all = g.board.good, most = Math.max(...all.map((z) => S.wordsIn(z.tiles))), h = S.nextWord(level === 4 && !g.path.length ? all.filter((z) => S.wordsIn(z.tiles) === most) : all, g.path, g.grid, five); if (!h || h.whole) return h; if (h.back) g.path.length -= h.back; add(h.i); g.glow = { i: h.i, t: 0 }; return h; };
  const help = () => {
    if (g.stage !== 'play') return; press('hint'); if (g.trial) { lead(); return; } if (g.hints <= 0) { tell('My light is empty now. You can do it!', 'Twinkle hết lượt giúp rồi. Con tự làm được mà!', 4); return; } if (g.hinted >= 2) { tell('Now you! What comes next?', 'Mỗi câu Twinkle chỉ giúp hai từ thôi. Giờ tới con!', 4); return; }
    const was = g.path.length, h = lead(); if (!h) return; if (h.whole) { tell('It is ready! Send it!', 'Câu này xong rồi, gửi đi nhé!', 4); return; } g.hints -= 1; g.hinted += 1; tell(h.back ? 'I took some words back. Go on from here!' : was ? 'This word can come next!' : 'You can start here!', h.back ? 'Twinkle lùi lại mấy từ rồi đi tiếp từ đây.' : was ? 'Từ này đi tiếp được. Con nối nốt nhé!' : 'Con bắt đầu từ ô này được đấy. Nối tiếp nhé!', 5);
  };
  // ---- send it
  const free = (en, vi) => { tell(en, vi, 9); say(g, en); sfx('pickup'); };
  const send = () => {
    if (g.stage !== 'play' || g.calm > 0) return; press('send'); const t = tiles(), q = g.q, text = t.join(' '); if (!t.length) { tell('Draw a path first!', 'Nối các từ thành câu trước đã nhé.', 4); return; } if (t.length === 1) { tell('One word is not a sentence yet.', 'Một từ thì chưa thành câu. Nối tiếp nhé!', 4); return; }
    if (said.has(text)) { free('You said that before. Say it in another way!', 'Câu này con nói rồi. Thử câu khác nhé!'); return; } const r0 = (five ? S.judge5 : S.judge)(t, g.world), r = !five && r0.broken !== undefined && S.knows(t) ? { v: S.U } : r0, dream = !!q.wish.dream;
    if (r.unfinished) { free('Go on! What comes next?', t.some((x) => S.VERBS.test(x)) ? 'Câu này chưa hết, còn thiếu phần sau. Không mất gì cả, nối tiếp nhé.' : 'Câu này chưa có is, are, has… nên chưa thành câu. Không mất gì cả, nối tiếp nhé.'); return; } if (r.question) { free('That is a question. Please tell me something!', 'Đó là câu hỏi. Twinkle muốn con kể cơ! Không mất gì cả.'); return; }
    if (r.odd) { free("I don't know that one yet. Try another!", 'Câu này hơi lạ hoặc lặp từ. Nói gọn lại nhé, không mất gì cả.'); return; } if (r.close) { free(...NOT_SURE[r.close]); return; } if (r.v === S.U) { free("I don't know that one yet. Try another!", 'Twinkle chưa hiểu câu này. Không mất gì cả, thử câu khác nhé!'); return; }
    // levels 4 and 5: the number of words and the names come before the question whether it is true, so nothing is given away
    if (five && r.v >= 0) { const n = S.wordsIn(t), back = S.holdsBack(level, q.wish, t, { left: leftNow(), used: usedNow(), one: q.wish.one }); if (back === 'lamp') { const only = leftNow().length === 1 ? leftNow()[0] : 0; free(only ? `That is ${n} words. I need ${only}!` : `That is ${n} words. No dark lantern has that number!`, only ? `Đèn cần đúng ${only} từ. Con ${n > only ? 'bớt' : 'thêm'} ${Math.abs(n - only)} từ nhé, không mất gì.` : `Đèn chưa sáng: ${leftNow().join(', ')}. Thêm hoặc bớt từ nhé, không mất gì.`); return; } if (back) { free(...S.BACK[back]); return; } }
    if (r.v >= 0) { const need = five ? S.misses5(level, q.wish, t, r.tree, g.world) : S.misses(q.wish, t, r.tree, g.world, g.gold === undefined ? null : g.path), odd = dream && r.v === S.F; if (need && (r.v >= S.M || odd)) { const [en, vi] = S.MISSING[need]; free((odd ? 'Funny! ' : 'True! ') + en, odd ? vi.replace('Đúng rồi!', 'Buồn cười đấy!') : vi); return; } }
    said.add(text); const ok = r.v >= 0 && (dream ? r.v === S.F : r.v >= S.M); arrived(r, t, ok);
  };
  const arrived = (r, t, ok) => {
    const n = S.wordsIn(t), q = g.q, w = g.world, L = g.last = { ok, r, tiles: t, path: [...g.path], text: S.written(t), first: g.tries === 0, points: 0, words: n, kind: ok ? 'right' : r.v === -1 ? 'broken' : 'false', show: null, from: 0, to: 0, en: '', vi: '', fix: null }; g.tip = null; L.free = r.v === -1 && L.first && !g.trial && !g.mercy; if (L.free) g.mercy = true; else g.tries += 1;
    if (ok) {
      const stars = t.filter((x) => S.STARS.includes(x)).length; L.points = g.trial ? 0 : n * S.PAY.word + (L.first ? S.PAY.first : S.PAY.second) + stars * S.PAY.star; if (!g.trial) { g.words += n; g.told.push(L.text); if (L.first) { g.right += 1; if (n >= (level === 1 ? 8 : 10)) g.long += 1; if (S.spans(r.tree)) g.spans += 1; } if (level === 5) L.points += S.nouns(t).length * S.PAY.star; g.pts += L.points; }
      if (q.wish.dream) { L.show = S.imagine(r, w); L.en = 'Ha ha! Look at my dream!'; } else L.en = r.funny ? 'Because? Ha ha! What a funny reason!' : GLAD[(g.at * 5 + g.tries + level) % GLAD.length]; if (g.trial) L.vi = level === 4 ? 'Đúng 7 từ! Giờ có sáu đèn, mỗi đèn chỉ thắp một lần. Mẹo: thắp đèn to trước, đèn nhỏ để sau.' : level === 5 ? 'Đúng rồi, thêm hai viên ngọc: con cú và cái cây! Giờ Nữ hoàng tới thật đây.' : 'Đúng rồi! Giờ bắt đầu thật nhé: câu nào của con đúng với tranh cũng được.';
    } else {
      if (r.v === -1) { L.from = r.broken; L.to = r.broken + 1; L.en = r.broken ? `Oh! The light went out at "${t[r.broken]}".` : `A sentence can't start with "${t[0]}".`; L.vi = S.brokenWhy(t, r.broken); } else if (r.v >= S.M) { [L.en, L.vi] = S.MISSING.true; } else { const y = (five ? S.falseWhy5 : S.falseWhy)(r, t, w); Object.assign(L, y); L.show = S.imagine(r, w); }
      if (!g.trial && !L.first) { const all = g.board.good, most = Math.max(...all.map((x) => S.wordsIn(x.tiles))), z = (five ? S.example5 : S.example)(level === 4 ? all.filter((x) => S.wordsIn(x.tiles) === most) : all); L.fix = z; L.fixText = S.written(z.tiles); } if (!g.trial && !L.free && q.wish.id) miss.add(q.wish.id);
    }
    if (five && (ok || L.fix)) { const say_ = ok ? t : L.fix.tiles, m = S.wordsIn(say_); if (level === 4) { L.lamp = m; g.shownFor = () => L.run + 0.7; if (!g.trial) { g.st.left = g.st.left.filter((x) => x !== m); g.order.push(m); g.mine[m] = ok; } } else { L.known = Object.keys(g.mine); L.gems = S.nouns(say_); if (!g.trial) { g.st.used.push(...L.gems); for (const x of L.gems) if (!(x in g.mine)) g.mine[x] = ok; if (ok) for (const x of L.gems) if (!g.jewels.includes(x)) g.jewels.push(x); } } }
    if (!g.trial && L.first && !L.free) { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); } L.run = Math.min(1.1, 0.09 * (r.v === -1 ? r.broken + 1 : t.length)); go('read'); L.told = false; const stay = !ok || g.trial, wait = L.run + (ok ? 0.5 : L.show ? 2.4 : 0.6); g.shown = { ok, stay, min: wait + 0.5, t: stay ? 1e9 : wait + Math.max(2.6, readTime(L.text) + 1), card: wait }; say(g, L.text, 0.9);
  };
  const close = () => {
    if (g.stage !== 'read' || !g.shown || g.t < g.shown.min) return false; const L = g.last; g.shown = null; if (L.ok || L.fix) { next(); if (g.stage === 'wait') g.calm = 0.35; return true; } const keep = L.kind === 'broken' ? L.from : 0; g.path = L.path.slice(0, keep); play(); return true;
  };
  const endEvent = () => { g.ev = null; play(); };
  /** Where the hand of the first try points. */
  g.guide = () => { if (!g.trial || g.stage !== 'play') return null; const way = g.q.way, k = g.path.findIndex((i, n) => way[n] !== i), n = k < 0 ? g.path.length : Math.max(0, k - 1); return n >= way.length ? AT.send : tileAt(way[n]); };
  g.hear = () => { if (g.stage === 'play') { if (g.path.length > 1) say(g, tiles().join(' ')); else say(g, g.wishEn()); return; } if (g.stage === 'read') { g.shown.t = 1e9; const L = g.last; if (L.fixText) g.line = L.fixText; } if (g.stage === 'event') g.ev.held = true; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the wish; after an answer the two sentences on the card
  g.whyLine = () => {
    const L = g.last; if (g.stage === 'event') return g.t > g.ev.show ? g.ev.en : ''; if (g.stage === 'play') return g.wishEn(); if (g.stage !== 'read' || !L || g.t <= g.shownCard()) return '';
    return L.ok ? L.en : [L.text, L.fixText];
  };
  g.info = () => (g.trial || g.stage === 'wait' && !g.n) && !g.over ? 'thử trước'.slice(0, g.trial ? 9 : 0) || '...' : `${Math.min(S.WISHES, g.n + (g.over || g.stage === 'read' && g.last.first && !g.last.free ? 0 : g.tries ? 0 : 1)) || 1}/${S.WISHES} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    const enter = code === 'Enter' || code === 'NumpadEnter'; if (g.over) return; if (g.stage === 'event') { if ((enter || code === 'Space') && g.t > g.ev.show + 1) endEvent(); return; } if (g.stage === 'read') { if (enter || code === 'Space') close(); return; } if (g.stage !== 'play') return;
    if (enter) { send(); return; } if (code === 'Backspace' || code === 'Delete') { if (g.path.length) cut(g.path.length - 1); return; } if (code === 'KeyH') { help(); return; } if (code === 'KeyX') { cut(0); return; } if (code === 'Space') { if (g.calm > 0) return; if (touch(g.cur) === 'last') cut(g.path.length - 1); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[code]; if (d) { const x = Math.max(0, Math.min(S.SIDE - 1, g.cur % S.SIDE + d[0])), y = Math.max(0, Math.min(S.SIDE - 1, Math.floor(g.cur / S.SIDE) + d[1])); g.cur = y * S.SIDE + x; g.keys = true; }
  };
  const hit = (x, y, small = false) => { for (let i = 0; i < S.SIDE * S.SIDE; i++) { const b = tileAt(i), m = small ? 9 : -1; if (x >= b.x + m * 1.6 && x <= b.x + b.w - m * 1.6 && y >= b.y + m && y <= b.y + b.h - m) return i; } return -1; };
  g.down = (x, y) => { g.touched = true; if (g.stage !== 'play') return; const i = hit(x, y); if (i < 0) return; g.keys = false; g.hold = true; g.lastTap = touch(i) === 'last' ? i : -1; };
  g.drag = (x, y) => { if (!g.hold || g.stage !== 'play') return; const i = hit(x, y, true), p = g.path; if (i < 0 || !g.grid[i] || i === p[p.length - 1]) return; g.lastTap = -1; if (i === p[p.length - 2]) { cut(p.length - 1); return; } if (!p.includes(i) && !g.named(i) && p.length < S.MAXLEN && (!p.length || S.neighbours(p[p.length - 1], i))) add(i); };
  g.up = () => { if (g.hold && g.lastTap >= 0 && g.stage === 'play') cut(g.path.length - 1); g.hold = false; g.lastTap = -1; };
  g.click = (x, y) => {
    const was = g.touched; g.touched = false; if (g.over || g.stage === 'wait') return; if (g.stage === 'event') { if (g.t > g.ev.show + 1) endEvent(); return; } if (g.stage === 'read') { if (inBox(x, y, AT.hearRead)) g.hear(); else close(); return; }
    if (inBox(x, y, hearBox(g))) { g.hear(); return; } if (inBox(x, y, AT.send)) { send(); return; } if (inBox(x, y, AT.clear)) { if (g.path.length) cut(0); return; } if (inBox(x, y, AT.hint)) { help(); return; } if (!was) { const i = hit(x, y); if (i >= 0) { if (touch(i) === 'last') cut(g.path.length - 1); } }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.dark) g.dark = Math.min(1, g.dark + dt / 0.9); g.t += dt; g.clock += dt; g.idle += dt; if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.shake > 0) g.shake -= dt; if (g.glow) { g.glow.t += dt; if (g.glow.t > 1.5) g.glow = null; } if (g.tip) { g.tip.at += dt; g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.over) { g.endT += dt; return; }
    // no board could be made (it should not happen: tests count g.gift): the wish is a present, the visit goes on
    if (g.stage === 'wait') { const ready = bite(g.at, 14); if (!five && !ready && g.t > 0.8) { const b = jobs[g.at].best; if (b && b.good.length >= 3 && b.share <= 0.34 || (b && b.good.length && g.t > 2.5)) boards[g.at] = b; } if (boards[g.at] && g.t > (g.at ? 0.05 : 0.5)) arrive(); else if (ready && !boards[g.at]) { g.gift = (g.gift || 0) + 1; if (!g.trial) { g.n += 1; g.right += 1; g.marks.push('right'); } next(); } }
    else { for (let i = g.at + 1; i < rounds.length; i++) if (!boards[i] && boards[i] !== null) { if (!five || settled(i)) bite(i, five ? 7 : 4); break; } if (g.stage === 'event') { if (!g.ev.held && g.ev.kind !== 'dark' && g.t > g.ev.show + Math.max(5, readTime(g.ev.vi) + 1)) endEvent(); } else if (g.stage === 'read' && g.shown) { const L = g.last; if (!L.told && g.t > g.shown.card) { L.told = true; sfx(L.ok ? 'correct' : 'wrong'); if (!L.fixText) say(g, L.en); else say(g, L.fixText); } if (g.t > g.shown.t) close(); } }
  };
  g.done = () => (g.result && g.endT > 4 ? { id: 'lantern_chain', score: S.SCORE * g.right, right: g.right, asked: S.WISHES, study: 'grammar', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...miss], text: `Firefly Path: ${g.right} of ${S.WISHES} sentences were right the first time!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS[level - 1](c, t); return g;
}
/** The level map: the pond glade at night. */
export const MAP = { title: 'Firefly Path', look: HOST_FACES.Twinkle, music: 'lofi', scene };
