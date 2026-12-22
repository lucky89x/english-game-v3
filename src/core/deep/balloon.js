// (22/12, turn 142) Balloon Ride (2.15) in docs/KE_HOACH_MINI_GAME_SAU.md: the rules, the sentences and the levels of the deeper game. The board is in
// ui/deep/balloon.js. A flight has five words; the letters of a word come down in rows of three, and only one of them is next. Every row burns fuel.
// Level 1: golden letters make a secret word. Level 2: five words are learned first and then spelled from memory; cans of fuel with a word on them.
// Level 3: a weather report says when the wind comes, from where, and how strong it is; the pilot has to stand on the right side BEFORE it blows.
// Do not import explain.js or tasks.js here (they read this file).
import { exampleOf, EXAMPLES } from '../examples.js';

export const LEVELS = [
  { en: 'Up, up and away!', vi: 'Bay lên nào', idea: { en: 'Catch the letters in the right order. Every row of letters burns some fuel!', vi: 'Hứng đúng chữ kế tiếp. Mỗi hàng chữ tốn nhiên liệu. Năm chữ vàng ghép thành một từ bí mật.' }, goal: 'Đánh vần xong 4 trên 5 từ', clean: 'Đủ 5 từ, hứng nhầm nhiều nhất 1 chữ', skill: 'Tìm ra từ bí mật' },
  { en: 'From memory', vi: 'Nhớ rồi mới bay', idea: { en: 'Learn five words first. Then spell them from memory!', vi: 'Học thuộc năm từ trước khi bay. Bình khí ghi từ viết ĐÚNG mới có khí, viết sai là bình nước!' }, goal: 'Đánh vần xong 4 trên 5 từ', clean: 'Đủ 5 từ, hứng nhầm nhiều nhất 1 chữ', skill: 'Lấy đúng 3 bình khí, không xem lại từ' },
  { en: 'The weather report', vi: 'Bản tin thời tiết', idea: { en: 'A wind from the west pushes you to the east. Stand in the right place before it blows!', vi: 'Gió tây (trái) đẩy con sang đông (phải): light 1 cột, strong 2 cột. Đọc bản tin rồi đứng chờ trước!' }, goal: 'Đánh vần xong 4 trên 5 từ', clean: 'Đủ 5 từ, hứng nhầm nhiều nhất 1 chữ', skill: 'Bị gió thổi lệch nhiều nhất 1 lần' },
];
/** 'tunnel:đường hầm|…': words the dictionary of the game (core/explain.js) does not know yet. */
export const WORDS = 'fuel:nhiên liệu|burner:bếp lửa của khinh khí cầu|burns:đốt|spelling:cách viết chính tả|pilot:phi công|passenger:hành khách|sour:chua|oven:lò nướng|crown:vương miện|machine:cỗ máy|stations:các nhà ga|whales:những con cá voi|sandwich:bánh mì kẹp|calm:yên lặng, êm ả|stronger:mạnh hơn|twice:hai lần|vowel:nguyên âm|riddle:câu đố|report:bản tin|silent:câm, không đọc thành tiếng|secret:bí mật|although:mặc dù|spells:đánh vần|cloudy:nhiều mây|fourth:thứ tư|fifth:thứ năm|sixth:thứ sáu|seventh:thứ bảy|eighth:thứ tám|flight:chuyến bay';
export const NAMES = ['Felix'];
export const HELPER = { en: 'I can give you more fuel for every word.', vi: 'Thêm 3 nhiên liệu cho mỗi từ; bản tin thời tiết có gạch chân chữ quan trọng.' };

export const COLS = 5, FLIGHT = 5, NEED = 4, SPARE = [7, 7, 7], HELP_FUEL = 3, PEEK = 2, CAN = 3, WATER = 2, CANS_NEED = 3, SLIPS = 1, BLOWN = 1;
/** What a mistake burns besides the row itself: a wrong letter, and a wind nobody was ready for. */
export const WRONG = [3, 3, 1], BLOW = 3;
const any = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
export const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export const band = (grade) => (grade >= 8 ? 'B' : 'A');

// ---------------------------------------------------------------- the words of a flight
/** Secret words (five letters each) with their riddles: the golden letters of a flight make one of them. The riddle tells apart words with the same
 *  letters (lemon, melon). They also stand in when a unit has too few plain words. */
export const SECRETS = [
  { w: 'storm', vi: 'cơn bão', say: 'I am dark and loud. I bring wind and rain.' }, { w: 'cloud', vi: 'đám mây', say: 'I am white or grey, and I live in the sky. Rain falls from me.' },
  { w: 'pilot', vi: 'phi công', say: 'I sit at the front of a plane, but I am not a passenger.' }, { w: 'plane', vi: 'máy bay', say: 'I have two wings, but I am not a bird. I carry people over the sea.' },
  { w: 'eagle', vi: 'đại bàng', say: 'I am a big bird. I can see a small mouse from high up in the sky.' }, { w: 'river', vi: 'con sông', say: 'I run all day, but I have no legs. I end in the sea.' },
  { w: 'ocean', vi: 'đại dương', say: 'I am very wide and full of salt water. Whales live in me.' }, { w: 'beach', vi: 'bãi biển', say: 'I am between the sea and the land. Children play in my sand.' },
  { w: 'night', vi: 'ban đêm', say: 'I come after the sun goes down. I leave in the morning.' }, { w: 'whale', vi: 'cá voi', say: 'I live in the sea and I am very big, but I am not a fish.' },
  { w: 'horse', vi: 'con ngựa', say: 'I have four legs and I eat grass. People can ride me.' }, { w: 'sheep', vi: 'con cừu', say: 'I live on a farm. People make warm clothes from my white coat.' },
  { w: 'snake', vi: 'con rắn', say: 'I am a long animal. I have no legs, but I can move very fast.' }, { w: 'queen', vi: 'nữ hoàng', say: 'I am a woman and I wear a crown. My home is a palace.' },
  { w: 'bread', vi: 'bánh mì', say: 'I come out of a hot oven. You need me for a sandwich.' }, { w: 'lemon', vi: 'quả chanh vàng', say: 'I am a yellow fruit. I am very sour, so you need some sugar.' },
  { w: 'piano', vi: 'đàn dương cầm', say: "I have black and white keys, but I can't open a door." }, { w: 'radio', vi: 'đài phát thanh', say: 'You can hear music and news from me, but you see no pictures.' },
  { w: 'clock', vi: 'đồng hồ treo tường', say: 'I have a face and two hands, but I have no arms.' }, { w: 'train', vi: 'tàu hoả', say: 'I am very long, and I stop at stations. I do not travel by road.' },
  { w: 'dream', vi: 'giấc mơ', say: 'You see me when your eyes are closed. In the morning I am gone.' }, { w: 'robot', vi: 'người máy', say: 'I can walk, talk and work, but I am a machine.' },
  { w: 'chair', vi: 'cái ghế', say: "I have four legs and a back, but I can't walk." }, { w: 'smile', vi: 'nụ cười', say: 'You can see me on your face when you are happy.' },
  { w: 'spoon', vi: 'cái thìa', say: 'I am not a knife or a fork. You eat soup with me.' }, { w: 'light', vi: 'ánh sáng, đèn', say: 'Turn me on when the room is dark.' },
];
/** The very first, unscored word of a level. */
export const TRIALS = [{ word: 'sky', vi: 'bầu trời', gap: 'Look up! The ___ is blue today.' }, { word: 'balloon', vi: 'khinh khí cầu', gap: 'We fly over the hills in a ___.' }, { word: 'sun', vi: 'mặt trời', gap: 'It is a hot day. The ___ is very bright.' }];
const PLAIN = /^[a-z]{4,9}$/;
/** Words of earlier units whose meaning in the game's dictionary is another one than in the book (live = sống / trực tiếp): never asked as "earlier". */
export const OTHER_SENSE = 'notebook compass funny traffic explore clip live train last sunrise water waste health soup fine review star violent float sunset gather order huge brilliant complain found fixed pole plastic rubber iron'.split(' ');
const whole = (gap, word) => { const s = gap.replace('___', word); return s.slice(0, 1).toUpperCase() + s.slice(1); };
const task = (id, word, vi, gap) => ({ id, word, vi, gap, full: whole(gap, word) });
const good = (word, gap) => PLAIN.test(word) && !!gap && gap.split('___').length === 2 && gap.length <= 98 && word !== 'suck';
/** The words of the unit that can be flown: one plain word with a sentence for the gap that fits on two lines of the card. */
export const unitPool = (cards = []) => (Array.isArray(cards) ? cards : []).filter((k) => k && k.id && k.vi && good(k.word, exampleOf(k.id))).map((k) => task(k.id, k.word, k.vi, exampleOf(k.id)));
/** Which unit is this? { grade, unit } from the ids of the cards. */
const unitOf = (cards) => { for (const k of cards || []) { const m = /^g(\d)_u(\d\d):/.exec((k && k.id) || ''); if (m) return { grade: +m[1], unit: +m[2] }; } return null; };
/** Words of the units before this one, as far as the dictionary knows their meaning. meaning(word) => Vietnamese or ''. */
export function earlierPool(cards, meaning) {
  const at = unitOf(cards), out = []; if (!at || !meaning) return out;
  for (let u = 1; u < at.unit; u++) { const id = `g${at.grade}_u${String(u).padStart(2, '0')}`, list = EXAMPLES[id] || {}; for (const w of Object.keys(list)) { const vi = OTHER_SENSE.includes(w) ? '' : meaning(w); if (vi && vi.length <= 34 && good(w, list[w])) out.push(task(`${id}:${w}`, w, vi, list[w])); } }
  return out;
}
/** Which word of the flight gives which letter of the secret word: gold[k] = { at (the place in word k), n (the place in the secret) }, or null. The
 *  golden letters never come in the right order. */
export function goldFor(words, secret, rnd) {
  for (let tries = 0; tries < 12; tries++) {
    const order = mixed([0, 1, 2, 3, 4], rnd), gold = Array(words.length).fill(null);
    const put = (j) => { if (j === order.length) return true; const n = order[j]; for (const k of mixed(words.map((_, i) => i), rnd)) { if (gold[k]) continue; const at = [...words[k].word].map((ch, i) => (ch === secret[n] ? i : -1)).filter((i) => i >= 0); if (!at.length) continue; gold[k] = { at: any(at, rnd), n }; if (put(j + 1)) return true; gold[k] = null; } return false; };
    if (!put(0)) return null; if (gold.map((x) => secret[x.n]).join('') !== secret) return gold;
  }
  return null;
}
/** Five words for a flight and its secret word: three of the unit, one that went wrong last time, one of an earlier unit; the short ones first.
 *  fresh(pool, k): the choice, pickFresh of core/levels.js. */
export function makeFlight({ cards = [], st = null, level = 1, meaning = null, fresh, rnd = Math.random }) {
  const from = level === 3 ? 5 : 4, fits = (list) => list.filter((x) => x.word.length >= from), unit = fits(unitPool(cards)), before = fits(earlierPool(cards, meaning)), miss = (st && st.miss) || [], spare = SECRETS.map((s) => task('s:' + s.w, s.w, s.vi, ''));
  for (let tries = 0; tries < 30; tries++) {
    const words = [], add = (list, k) => { for (const x of fresh(list.filter((q) => !words.some((w) => w.word === q.word)), k)) if (x && words.length < FLIGHT) words.push(x); };
    add([...unit, ...before].filter((x) => miss.includes(x.id)), 1); add(unit.filter((x) => !miss.includes(x.id)), 4 - words.length); add(before.filter((x) => !miss.includes(x.id)), 1); add(unit, FLIGHT - words.length);
    if (words.length < FLIGHT) add(spare, FLIGHT - words.length);
    const found = SECRETS.filter((s) => !words.some((x) => x.word === s.w)).map((s) => ({ id: 's:' + s.w, s, gold: goldFor(words.slice().sort((a, b) => a.word.length - b.word.length), s.w, rnd) })).filter((x) => x.gold);
    if (!found.length) continue; const hit = fresh(found, 1)[0]; return { words: words.sort((a, b) => a.word.length - b.word.length), secret: hit.s, gold: hit.gold };
  }
  const words = spare.slice(0, FLIGHT); return { words, secret: null, gold: words.map(() => null) };
}
/** The clue of a stand-in word is its riddle, not a sentence with a gap. */
export const riddleOf = (id) => { const s = SECRETS.find((x) => 's:' + x.w === id); return s ? s.say : ''; };

// ---------------------------------------------------------------- a row of three letters
/** Letters that are easy to mix up, by sound (for Vietnamese children too: c/k, s/x, l/n) or by shape. */
export const CONFUSE = { a: 'eou', b: 'pdv', c: 'ks', d: 'tb', e: 'aiy', f: 'vp', g: 'jq', h: 'wn', i: 'eya', j: 'gz', k: 'cq', l: 'nr', m: 'nw', n: 'ml', o: 'aue', p: 'bf', q: 'kg', r: 'lw', s: 'cxz', t: 'dc', u: 'oaw', v: 'wf', w: 'vu', x: 'sz', y: 'ie', z: 'sx' };
/** The other right spellings of a word (American English): their letters are never offered as wrong ones. */
export function alsoRight(w) {
  const o = new Set(), put = (re, to) => { if (re.test(w)) o.add(w.replace(re, to)); }; put(/our/, 'or'); put(/([^aeiou])re$/, '$1er'); put(/mme$/, 'm'); put(/is(e|es|ed|ing|er)$/, 'iz$1'); put(/yse/, 'yze'); put(/ogue$/, 'og'); put(/ll(ed|ing|er|ery)$/, 'l$1'); put(/ence$/, 'ense'); put(/^grey/, 'gray'); put(/^tyre/, 'tire'); put(/^aluminium$/, 'aluminum'); put(/^jewellery$/, 'jewelry'); put(/^practise/, 'practice'); put(/^moustache$/, 'mustache');
  return [...o];
}
const dual = (word, i, ch) => alsoRight(word).some((a) => a.startsWith(word.slice(0, i) + ch));
/** Two wrong letters for place i: one from the word itself (a letter jumped over, or the last one again), one that sounds or looks alike. */
export function lures(word, i, rnd = Math.random) {
  const right = word[i], ok = (ch) => ch && ch !== right && !dual(word, i, ch), out = [], put = (list) => { const x = any(list.filter((ch) => ok(ch) && !out.includes(ch)), rnd); if (x) out.push(x); };
  put([word[i + 1], word[i + 2], word[i - 1]].filter(Boolean)); put([...(CONFUSE[right] || 'e')]); while (out.length < 2) put([...'aeinrstlo']); return out;
}
/** Where a wind of `push` places (1 = to the east) leaves a balloon that stands at col. */
export const blow = (col, push) => Math.max(0, Math.min(COLS - 1, col + push));
/** Puts the letters in five columns. letters: [{ ch, ok }], grey: letters known to be wrong. With a wind the right letter stands where a pilot who is
 *  ready CAN be blown to, and a wrong letter where the wind takes somebody who forgot it. */
export function place(letters, grey, push, rnd = Math.random) {
  const free = [0, 1, 2, 3, 4], take = (list) => { const k = any(list.filter((x) => free.includes(x)), rnd); if (k === undefined) return any(free, rnd); free.splice(free.indexOf(k), 1); return k; }, out = letters.map((x) => ({ ...x })), a = out.find((x) => x.ok), bad = mixed(out.filter((x) => !x.ok), rnd);
  a.col = take(push ? free.filter((k) => k - push >= 0 && k - push < COLS && k + Math.sign(push) >= 0 && k + Math.sign(push) < COLS) : [...free]);
  bad.forEach((x, k) => { x.col = push && !k ? take([blow(a.col, push)]) : take([...free]); });
  return { items: out, grey: grey.map((ch) => ({ ch, col: take([...free]) })), push, a: a.col };
}
export const letterRow = (word, i, push, rnd) => place(mixed([{ ch: word[i], ok: true }, ...lures(word, i, rnd).map((ch) => ({ ch, ok: false }))], rnd), [], push, rnd);
/** The row comes back with the SAME letters in new places; a letter that was caught by mistake is grey and only air now. */
export const sameRow = (row, bad, rnd) => place(row.items.filter((x) => x !== bad).map(({ ch, ok, n }) => ({ ch, ok, n })), [...row.grey.map((x) => x.ch), ...(bad ? [bad.ch] : [])], row.push, rnd);
/** One line about a wrong letter. It says what kind of mistake it was, never the letter. */
export function whyWrong(word, i, ch) {
  if (ch === word[i + 1] || ch === word[i + 2]) return 'Slow down! Another letter comes before that one.'; if (i && ch === word[i - 1]) return 'You already have that letter. Now find the next one!';
  if ('aeiou'.includes(ch) && i === word.length - 1 && i > 2 && /[^aeiou]e$/.test(word) && !/(cipe|rate|phe)$/.test(word)) return 'Not every letter makes a sound! How does the word look?';
  if ('aeiou'.includes(ch) && 'aeiouy'.includes(word[i])) return 'That is not the right vowel. Say the word slowly!'; return `Not "${ch}"! Listen to the word again.`;
}

// ---------------------------------------------------------------- cans with a word on them (level 2)
/** Changed words that are words themselves (bread, breed): a can with one of them is not a wrong spelling, so it never comes. */
const REAL = new Set(('wash bill carly tell bonk torning boot beat farest liter letter litter pack threw wish clip carer lost racket rocket scare bell ball coats ' +
  'shall sand batter butter botter fired freed park doll paster poster vest pear per pier carry wonder wander carter flew solider metre ' +
  'meter lock luck memories left modal cupper capper steal whole knack lynch moths meths shore shire shere ant desk disc flat flout ' +
  'limp lump fanny toll till bunk cheep crass cress fest fist lift loft sonny bout comp cove cava rover rack ruck reck ' +
  'peck clop clap cite love lave gaol gulf lest list lust bork bull rant runt shill still moan mono mon piss poss ' +
  'puss pend couch gloss pome short tony warp gourd mod mode sped ovoid prod dash floor friend perk roost slat silt soap ' +
  'lone line dell twin curve crave feats hydra penal worm soil locale hubby brawn bruin knot belly bally gang prey dump gods ' +
  'warn flaw soled truce trim fond fund lick peek faxed hint pale pile cooper stele strom strum clod beech quean breed braid ' +
  'cluck click dram choir latter lessen canter corral compliant complain complex campus premise preform perform permit perverse pester plaster barrow borrow burrow ' +
  'buttery battery carrier carious cattle castle cuttle contact dependant dependent desert dessert glosses matter mature mutter poppet puppet precess prepose posses posture ' +
  'resent recent reset resort spacious wender warship worship western cartoon curtain weakened costume custom customer personal person mush planner planet angle angel ' +
  'quite quiet dairy diary lose loose forth fourth sweat sweet stationery stationary principle principal affect effect accept except addition edition moral morale ' +
  'lair liar trial trail scared scarred hoping hopping staring starring dinner diner super supper slam plum bonny penny pony tin ten tan ' +
  'ton men man pin pan pen pun hat hot hut hit bad bed bid bud bag beg big bog bug cat cot ' +
  'cut ship shop chip chop belle ' +
  'ballon bawl behove bel berk biach boet bota brak brond buat burk campos capitol carton cate changa chopped chunnel cieling clack ' +
  'cleck commender compas coosin coost coper corious cote crame creme cundy cushier cuttage damp delphin directer diseuse disk ' +
  'draught expansive fane fats ferest fini firry flota fluor fust gaggles geal goads goel gool griping guggles gule gullery gung hant ' +
  'herm herse inquering jagging jugging kandy lana lanch lats leman leugh leve locution lough lune mascle masher meving mosher muon ' +
  'outdoer outdoers pand papular pas pele pere pinguin porty praty protean pule purty raver reast rewording robber rok roust scenary ' +
  'scray scunner seil shacking shart shinning shucking sial sind skell sloid sned snoke soddenly solation soldi soler sollar soop ' +
  'souce spacy spaed spied steil stell strass streight stull tawer tedy thema thralling thraw tornade twoer umbrello uplead varus ' +
  'vats wareless watter worn yuga ').split(' '));
const RUDE = /cunt|shit|shart|fuck|dick|cock|tit|arse|sex|cum|nig|fag|piss|wank|prick|bitch|fanny|whore|gook|slut|whor|hell$|damn|crap|poo$|bum$|^ass|^lon$|^dit$|^cac$|^buoi$/;
/** Three ways to write a word: { text, ok }, one is right. The others change one thing that children change, too. */
export function makeCans(word, rnd = Math.random) {
  const out = new Set(), v = 'aeiou', swap = [], sound = [], dbl = [], also = alsoRight(word);
  for (let i = 1; i < word.length; i++) { const a = word[i - 1], b = word[i]; if (i > 1 && a !== b) swap.push(word.slice(0, i - 1) + b + a + word.slice(i + 1)); if (a === b) dbl.push(word.slice(0, i) + word.slice(i + 1)); else if (i > 1 && i < word.length - 1 && 'lmnprst'.includes(b) && v.includes(a) && v.includes(word[i + 1])) dbl.push(word.slice(0, i) + b + word.slice(i)); }
  for (let i = 1; i < word.length; i++) if (v.includes(word[i])) for (const ch of CONFUSE[word[i]]) if (v.includes(ch)) sound.push(word.slice(0, i) + ch + word.slice(i + 1)); if (/c[aou]/.test(word)) sound.push(word.replace(/c([aou])/, 'k$1')); if (/ck/.test(word)) dbl.push(word.replace('ck', 'k'));
  for (const list of mixed([swap, sound, dbl], rnd)) { const x = any(list.filter((s) => s !== word && !also.includes(s) && !out.has(s) && !REAL.has(s) && !RUDE.test(s)), rnd); if (x && out.size < 2) out.add(x); } const fill = (rest) => { while (out.size < 2 && rest.length) { const s = rest.splice(Math.floor(rnd() * rest.length), 1)[0]; if (s !== word && !also.includes(s) && !REAL.has(s) && !RUDE.test(s)) out.add(s); } };
  fill([...swap, ...sound]); fill([word.replace(/([aeiou])(?![aeiou])/, '$1$1'), word + 'e']);      // short words such as bell and send leave few mistakes that are not words
  const cols = mixed(word.length > 6 ? [0, 2, 4] : [0, 1, 2, 3, 4], rnd);      // two long words side by side would cover each other
  return mixed([{ text: word, ok: true }, ...[...out].map((text) => ({ text, ok: false }))], rnd).map((x, k) => ({ ...x, col: cols[k] }));
}

// ---------------------------------------------------------------- weather reports (level 3)
export const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'], NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], FORCE = { light: 1, strong: 2 };
const OPP = { west: 'east', east: 'west' }, SIDE = ['west', 'east'], HOW = ['light', 'strong'];
/** from the west = pushed to the right (+). */
const from = (at, dir, how, m) => ({ at, push: (dir === 'west' ? 1 : -1) * FORCE[how], when: m[0], where: m[1], how: m[2] || how }), towards = (at, side, how, m) => from(at, OPP[side], how, m);
/** One report: { id, band ('' = both), n (how many winds), text, gusts }. A wind { at, push } blows when `at` letters are caught, just before the next one.
 *  when, where, how: the words that say so (they stand in the text). p: { L (letters of the word), at (one place), a, b (two places), dir, dir2, how, k }. */
export const REPORTS = [
  { id: 'after', n: 1, make: (p) => [`A ${p.how} wind will blow from the ${p.dir} after the ${ORD[p.at]} letter.`, [from(p.at, p.dir, p.how, [`after the ${ORD[p.at]} letter`, `from the ${p.dir}`])]] },
  { id: 'afterb', n: 1, make: (p) => [`After the ${ORD[p.at]} letter, a ${p.how} wind will come from the ${p.dir}.`, [from(p.at, p.dir, p.how, [`After the ${ORD[p.at]} letter`, `from the ${p.dir}`])]] },
  { id: 'last', n: 1, make: (p) => [`A ${p.how} wind will blow from the ${p.dir} just before the last letter.`, [from(p.L - 1, p.dir, p.how, ['before the last letter', `from the ${p.dir}`])]] },
  { id: 'first', n: 1, make: (p) => { const k = Math.max(2, p.at); return [`Catch ${NUM[k]} letters first. Then a ${p.how} wind will blow from the ${p.dir}.`, [from(k, p.dir, p.how, [`${NUM[k]} letters first`, `from the ${p.dir}`])]]; } },
  { id: 'have', n: 1, make: (p) => { const k = Math.max(2, p.at); return [`When you have ${NUM[k]} letters, a ${p.how} wind will come from the ${p.dir}.`, [from(k, p.dir, p.how, [`When you have ${NUM[k]} letters`, `from the ${p.dir}`])]]; } },
  { id: 'notfrom', n: 1, make: (p) => [`No wind will come from the ${OPP[p.dir]} today. A ${p.how} wind will come from the ${p.dir} after the ${ORD[p.at]} letter.`, [from(p.at, p.dir, p.how, [`after the ${ORD[p.at]} letter`, `A ${p.how} wind will come from the ${p.dir}`, p.how])]] },
  { id: 'calm', n: 0, make: () => ['It will be a calm day. There will be no wind at all.', []] },
  { id: 'cloudy', n: 0, make: () => ["It will be cloudy, but there won't be any wind.", []] },
  { id: 'two', n: 2, make: (p) => [`After the ${ORD[p.a]} letter, a light wind will blow from the ${p.dir}. After the ${ORD[p.b]} letter, a strong wind will blow from the ${p.dir2}.`, [from(p.a, p.dir, 'light', [`After the ${ORD[p.a]} letter`, `from the ${p.dir}`]), from(p.b, p.dir2, 'strong', [`After the ${ORD[p.b]} letter`, `a strong wind will blow from the ${p.dir2}`])]] },
  { id: 'again', n: 2, make: (p) => [`A ${p.how} wind will blow from the ${p.dir} after the ${ORD[p.a]} letter, and again before the last letter.`, [from(p.a, p.dir, p.how, [`after the ${ORD[p.a]} letter`, `from the ${p.dir}`]), from(p.L - 1, p.dir, p.how, ['again before the last letter', `from the ${p.dir}`])]] },
  { id: 'turn', n: 2, make: (p) => [`A ${p.how} wind will come from the ${p.dir} after the ${ORD[p.a]} letter. Before the last letter, it will come from the ${OPP[p.dir]}.`, [from(p.a, p.dir, p.how, [`after the ${ORD[p.a]} letter`, `from the ${p.dir}`]), from(p.L - 1, OPP[p.dir], p.how, ['Before the last letter', `from the ${OPP[p.dir]}`])]] },
  { id: 'pair', n: 2, make: (p) => [`Two ${p.how} winds are coming: one from the ${p.dir} after the ${ORD[p.a]} letter, and one from the ${OPP[p.dir]} after the ${ORD[p.b]} letter.`, [from(p.a, p.dir, p.how, [`after the ${ORD[p.a]} letter`, `from the ${p.dir}`]), from(p.b, OPP[p.dir], p.how, [`after the ${ORD[p.b]} letter`, `from the ${OPP[p.dir]}`])]] },
  { id: 'soon', band: 'B', n: 1, make: (p) => [`As soon as you catch the ${ORD[p.at]} letter, a ${p.how} wind will push you to the ${p.dir}.`, [towards(p.at, p.dir, p.how, [`As soon as you catch the ${ORD[p.at]} letter`, `push you to the ${p.dir}`])]] },
  { id: 'usual', band: 'B', n: 1, make: (p) => [`The wind usually comes from the ${OPP[p.dir]}, but today a ${p.how} one will come from the ${p.dir} after the ${ORD[p.at]} letter.`, [from(p.at, p.dir, p.how, [`after the ${ORD[p.at]} letter`, `from the ${p.dir}`])]] },
  { id: 'until', band: 'B', n: 1, make: (p) => { const k = Math.max(2, p.at); return [`There will be no wind until you have ${NUM[k]} letters. Then a ${p.how} one will push you to the ${p.dir}.`, [towards(k, p.dir, p.how, [`until you have ${NUM[k]} letters`, `push you to the ${p.dir}`])]]; } },
  { id: 'although', band: 'B', n: 1, make: (p) => [`Although the sky is calm now, a ${p.how} wind will blow from the ${p.dir} after the ${ORD[p.at]} letter.`, [from(p.at, p.dir, p.how, [`after the ${ORD[p.at]} letter`, `from the ${p.dir}`])]] },
  { id: 'onlyif', band: 'B', n: 1, make: (p) => [`A ${p.how} wind will blow from the ${p.dir} after the ${ORD[p.at]} letter, but only if the word has more than ${NUM[p.k]} letters.`, p.L > p.k ? [from(p.at, p.dir, p.how, [`after the ${ORD[p.at]} letter`, `from the ${p.dir}`])] : []] },
  { id: 'stopped', band: 'B', n: 0, make: () => ['A strong wind was blowing this morning, but it has stopped now.', []] },
  { id: 'other', band: 'B', n: 2, make: (p) => [`As soon as you catch the ${ORD[p.a]} letter, a ${p.how} wind will push you to the ${p.dir}. Before the last letter, it will push you the other way.`, [towards(p.a, p.dir, p.how, [`As soon as you catch the ${ORD[p.a]} letter`, `to the ${p.dir}`]), towards(p.L - 1, OPP[p.dir], p.how, ['Before the last letter', 'the other way'])]] },
  { id: 'mixed', band: 'B', n: 2, make: (p) => [`A light wind will blow from the ${p.dir} after the ${ORD[p.a]} letter, and a strong one will push you to the ${p.dir2} before the last letter.`, [from(p.a, p.dir, 'light', [`after the ${ORD[p.a]} letter`, `from the ${p.dir}`]), towards(p.L - 1, p.dir2, 'strong', ['before the last letter', `push you to the ${p.dir2}`])]] },
  { id: 'grow', band: 'B', n: 2, make: (p) => [`A light wind will blow from the ${p.dir} after the ${ORD[p.a]} letter, and a strong one from the same side after the ${ORD[p.b]} letter.`, [from(p.a, p.dir, 'light', [`after the ${ORD[p.a]} letter`, `from the ${p.dir}`]), from(p.b, p.dir, 'strong', [`after the ${ORD[p.b]} letter`, 'from the same side'])]] },
  { id: 'twice', band: 'B', n: 2, make: (p) => [`A ${p.how} wind will blow from the ${p.dir} twice: after the ${ORD[p.a]} letter and just before the last one.`, [from(p.a, p.dir, p.how, [`after the ${ORD[p.a]} letter`, `from the ${p.dir}`]), from(p.L - 1, p.dir, p.how, ['before the last one', `from the ${p.dir}`])]] },
];
export const reportsFor = (grade, n) => REPORTS.filter((r) => r.n === n && (!r.band || r.band === band(grade)));
/** A report for a word of L letters. gentle: only a light wind. */
export function makeReport(id, L, rnd = Math.random, gentle = false) {
  const r = REPORTS.find((x) => x.id === id), a = 1 + Math.floor(rnd() * Math.max(1, L - 3)), p = { L, at: 1 + Math.floor(rnd() * (L - 1)), a, b: a + 1 + Math.floor(rnd() * (L - 1 - a)), dir: any(SIDE, rnd), dir2: any(SIDE, rnd), how: gentle ? 'light' : any(HOW, rnd), k: L - (rnd() < 0.6 ? 1 : 0) };
  const [text, gusts] = r.make(p); return { id, text, gusts };
}
/** How many winds each word of the flight gets: one gentle one, a day that may be calm, then two each. */
export const windPlan = (rnd = Math.random) => [1, ...mixed([rnd() < 0.5 ? 0 : 1, 2], rnd), 2, 2];
/** Was it the wind, or the spelling? Somebody who was ready for the wind (when, side, strength) and still sits on a wrong letter chose that letter. */
export const windFault = (gust, stood, a) => { const off = a - stood, p = gust.push; return [0, -p, Math.sign(p) * (3 - Math.abs(p))].includes(off); };
/** Why the wind took her: { line, mark }. stood: her column, a: the column of the right letter. */
export function whyBlown(gust, stood, a) {
  const off = a - stood; if (!off) return { line: 'The wind blew you away! The report said when it comes.', mark: gust.when }; if (Math.sign(off) !== Math.sign(gust.push)) return { line: 'You were on the wrong side. Look: where does it push you?', mark: gust.where };
  return { line: Math.abs(gust.push) === 2 ? 'A strong wind pushes you two places, not one!' : 'A light wind pushes you only one place!', mark: gust.how };
}

/** Tasks for a second reader (tests/deep_print.mjs): what a child of this level reads, and the answers. */
export function sample(level, grade, rnd = Math.random) {
  if (level === 1) return SECRETS.map((s) => ({ id: s.w, ask: `Letters: ${mixed([...s.w], rnd).join(' ')}. ${s.say}`, answer: s.w }));
  if (level === 2) return SECRETS.map((s) => ({ id: s.w, ask: `Which one is spelled right (${s.vi})? ${makeCans(s.w, rnd).map((x) => x.text).join(' / ')}`, answer: s.w }));
  return REPORTS.filter((r) => !r.band || r.band === band(grade)).map((r) => { const L = 5 + Math.floor(rnd() * 4), q = makeReport(r.id, L, rnd); return { id: r.id, ask: `The word has ${L} letters. West is left, east is right; a light wind is 1 place, a strong wind 2 places.\n   "${q.text}"\n   When does the wind blow (after how many letters), and how many places to which side?`, answer: q.gusts.map((x) => `after ${x.at}: ${Math.abs(x.push)} to the ${x.push > 0 ? 'right' : 'left'}`).join('; ') || 'no wind' }; });
}
