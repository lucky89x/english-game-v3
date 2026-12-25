// (22/12, turn 142) Balloon Ride (2.15) in docs/KE_HOACH_MINI_GAME_SAU.md: the rules, the sentences and the levels of the deeper game. The board is in
// ui/deep/balloon.js. A flight has five words; the letters of a word come down in rows of three, and only one of them is next. Every row burns fuel.
// Level 1: golden letters make a secret word. Level 2: five words are learned first and then spelled from memory; cans of fuel with a word on them.
// Level 3: a weather report says when the wind comes, from where, and how strong it is; the pilot has to stand on the right side BEFORE it blows.
// Levels 4 and 5 (23/12) are at the end of this file: 4 the long flight (words in pieces, five stages of a journey), 5 the Storm King (broken words).
// Do not import explain.js or tasks.js here (they read this file).
import { exampleOf, EXAMPLES } from '../examples.js';

export const LEVELS = [
  { en: 'Up, up and away!', vi: 'Bay lên nào', idea: { en: 'Catch the letters in the right order. Every row of letters burns some fuel!', vi: 'Hứng đúng chữ kế tiếp. Mỗi hàng chữ tốn nhiên liệu. Năm chữ vàng ghép thành một từ bí mật.' }, goal: 'Đánh vần xong 4 trên 5 từ', clean: 'Đủ 5 từ, hứng nhầm nhiều nhất 1 chữ', skill: 'Tìm ra từ bí mật' },
  { en: 'From memory', vi: 'Nhớ rồi mới bay', idea: { en: 'Learn five words first. Then spell them from memory!', vi: 'Học thuộc năm từ trước khi bay. Bình khí ghi từ viết ĐÚNG mới có khí, viết sai là bình nước!' }, goal: 'Đánh vần xong 4 trên 5 từ', clean: 'Đủ 5 từ, hứng nhầm nhiều nhất 1 chữ', skill: 'Lấy đúng 3 bình khí, không xem lại từ' },
  { en: 'The weather report', vi: 'Bản tin thời tiết', idea: { en: 'A wind from the west pushes you to the east. Stand in the right place before it blows!', vi: 'Gió tây (trái) đẩy con sang đông (phải): light 1 cột, strong 2 cột. Đọc bản tin rồi đứng chờ trước!' }, goal: 'Đánh vần xong 4 trên 5 từ', clean: 'Đủ 5 từ, hứng nhầm nhiều nhất 1 chữ', skill: 'Bị gió thổi lệch nhiều nhất 1 lần' },
  { en: 'The long flight', vi: 'Chuyến bay dài', idea: { en: 'Long words are easy in pieces. Take the pieces in the right order and fly to the castle!', vi: 'Từ dài chia thành mảnh. Ghép đúng từng mảnh để bay xa!' }, goal: 'Bay qua 4 trên 5 chặng', clean: 'Đủ 5 chặng, lấy nhầm nhiều nhất 3 mảnh', skill: 'Mở 3 khoá cổng: không nhầm, không xem lại' },
  { en: 'The Storm King', vi: 'Vua Bão', idea: { en: 'The Storm King blows letters out of our words. Mend them, and then solve his riddle!', vi: 'Vua Bão thổi bay chữ, tráo chữ. Con vá lại từ nhé!' }, goal: 'Thắng 4 trên 5 cơn bão', clean: 'Thắng cả 5, nhầm nhiều nhất 3 lần', skill: 'Giải được câu đố, không xem lại từ nào' },
];
/** 'tunnel:đường hầm|…': words the dictionary of the game (core/explain.js) does not know yet. */
export const WORDS = 'fuel:nhiên liệu|burner:bếp lửa của khinh khí cầu|burns:đốt|spelling:cách viết chính tả|pilot:phi công|passenger:hành khách|sour:chua|oven:lò nướng|crown:vương miện|machine:cỗ máy|stations:các nhà ga|whales:những con cá voi|sandwich:bánh mì kẹp|calm:yên lặng, êm ả|stronger:mạnh hơn|twice:hai lần|vowel:nguyên âm|riddle:câu đố|report:bản tin|silent:câm, không đọc thành tiếng|secret:bí mật|although:mặc dù|spells:đánh vần|cloudy:nhiều mây|fourth:thứ tư|fifth:thứ năm|sixth:thứ sáu|seventh:thứ bảy|eighth:thứ tám|flight:chuyến bay|parachute:cái dù|thunderstorm:cơn giông|bedtime:giờ đi ngủ';
export const NAMES = ['Felix'];
export const HELPER = { en: 'I can give you more fuel for every word.', vi: 'Thêm 3 nhiên liệu cho mỗi từ, mỗi chặng; bản tin gió có gạch chân chữ quan trọng.' };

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
export function sample(level, grade, rnd = Math.random, cards = []) {
  const o = { cards, meaning: null, fresh: (l, k) => mixed(l, rnd).slice(0, k), rnd }, air = (r) => [...r].sort((a, b) => a.col - b.col).map((x) => x.t).join(' / '), about = (w) => `${riddleOf(w.id) || w.gap} (${w.vi})`;
  if (level === 4) return makeJourney(o).flat().map((w) => { const n = w.parts.length, k = Math.floor(rnd() * n), full = w.parts.map((p) => (p.space ? '_ ' : '') + p.t).join('-').replace(/-_ /g, ' '); return w.mix ? { id: w.word, ask: `${about(w)}\n   Put ${n} of these pieces in order: ${air(mixedRow(w.word, w.parts, rnd))}`, answer: full } : { id: w.word, ask: `${about(w)}\n   ${w.parts.map((p, i) => (p.space ? ' ' : '') + (i < k ? p.t : i === k ? '[?]' : '[ ]')).join('')}   Which piece is next: ${air(pieceRow(w.word, w.parts, k, rnd))}`, answer: `${w.parts[k].t} (${w.word})` }; });
  if (level === 5) { const s = makeStorm(o), jobs = s.rounds.flatMap((r, n) => r.map((w, k) => { const q = STORMS[n][k]; if (q.swap) { const bad = swapsIn(w.word, q.swap, rnd), shown = [...w.word].map((ch, i) => (bad.find((x) => x.i === i) || { ch }).ch).join(''); return { id: w.word, ask: `${about(w)}\n   ${q.swap === 1 ? 'One letter is' : 'Two letters are'} wrong: ${shown}. For the empty place${q.swap > 1 ? 's' : ''}: ${bad.map((x) => air(mendRow(w.word, x.i, x.ch, rnd))).join('  and  ')}`, answer: `${w.word} (wrong: ${bad.map((x) => `letter ${x.i + 1}`).join(', ')})` }; } const h = holesIn(w.word, q.blow, -1, rnd), y = q.gust ? makeShout(grade, h.length, rnd) : null; return { id: w.word, ask: `${about(w)}\n   ${[...w.word].map((ch, i) => (h.includes(i) ? '_' : ch)).join(' ')}   Letters in the air: ${air(blownRow(w.word, h, rnd))}${y ? `\n   The King: "${y.text}" When does he blow, and where does the balloon go?` : ''}`, answer: `${w.word}${y ? `; after ${y.gusts[0].at} letters, ${Math.abs(y.gusts[0].push)} to the ${y.gusts[0].push > 0 ? 'right' : 'left'}` : ''}` }; })); return s.secret ? [...jobs, { id: 'secret', ask: `${s.secret.say}  Golden letters: ${s.gold.map((q) => s.secret.w[q.n]).join(' ')}`, answer: s.secret.w }] : jobs; }
  if (level === 1) return SECRETS.map((s) => ({ id: s.w, ask: `Letters: ${mixed([...s.w], rnd).join(' ')}. ${s.say}`, answer: s.w }));
  if (level === 2) return SECRETS.map((s) => ({ id: s.w, ask: `Which one is spelled right (${s.vi})? ${makeCans(s.w, rnd).map((x) => x.text).join(' / ')}`, answer: s.w }));
  return REPORTS.filter((r) => !r.band || r.band === band(grade)).map((r) => { const L = 5 + Math.floor(rnd() * 4), q = makeReport(r.id, L, rnd); return { id: r.id, ask: `The word has ${L} letters. West is left, east is right; a light wind is 1 place, a strong wind 2 places.\n   "${q.text}"\n   When does the wind blow (after how many letters), and how many places to which side?`, answer: q.gusts.map((x) => `after ${x.at}: ${Math.abs(x.push)} to the ${x.push > 0 ? 'right' : 'left'}`).join('; ') || 'no wind' }; });
}

// ================================================================ levels 4 and 5 (23/12)
/** A journey and a storm have five rounds of two or three words with one tank of fuel. FAR_SPARE: rows to spare in a round, FAR_WRONG: what a mistake burns besides
 *  its row, FAR_SLIPS: mistakes that still count as clean, by level - 4. IDLE: a pilot who only waits burns one unit after so many seconds, then every
 *  IDLE_MORE seconds; nothing is ever caught by itself in these levels. */
export const ROUNDS = 5, IN_ROUND = 3, LOCKS = 3, FAR_SPARE = [7, 9], FAR_WRONG = 2, FAR_SLIPS = 3, IDLE = 30, IDLE_MORE = 10;

// ---------------------------------------------------------------- level 4: words in pieces
/** Long words of the units and phrases of two or three words ('_' between them), cut into pieces of two to six letters that are easy to say. No piece
 *  reads like a rude Vietnamese word without its accents: longe-vity, cred-it, curi-ous. */
const CUT = 'note-book cal-cula-tor com-pass uni-form li-bra-ry li-bra-rian les-son home-work class-mate time-table bio-lo-gy his-to-ry play-ground re-mem-ber in-ter-na-tion-al school_bag pen-cil_case art_club board-ing_school break_time com-pu-ter_room pen-cil_shar-pe-ner swim-ming_pool ' +
  'bath-room bed-room be-hind be-tween chop-sticks cook-er cou-sin dish-wash-er kit-chen pa-rents de-part-ment_store li-ving_room coun-try_house friend-ly glass-es ma-ga-zine sand-wich shoul-der su-per-mar-ket vio-lin crea-tive care-ful ge-ne-rous pa-tient curi-ous spor-ty ' +
  'car-toon chan-nel cha-rac-ter dol-phin edu-ca-tion-al sta-di-um thea-tre view-er wild-life com-pete in-struc-tion game_show ta-lent_show book_ex-hi-bi-tion bad-min-ton vol-ley-ball ka-ra-te aero-bics ar-ti-cle ca-reer cham-pion con-gra-tu-la-tions equip-ment ex-haus-ted gog-gles ma-ra-thon rac-ket school-yard ta-ble_ten-nis gold_me-dal sports_shoes ' +
  'har-bour hel-met land-mark pa-go-da pa-lace post-card pre-sent sun-rise help-ful floa-ting_mar-ket night_mar-ket street_food ri-ver_bank ap-pli-ance con-tact cot-tage he-li-cop-ter house-work lo-ca-tion pla-net re-ceive wire-less elec-tric_cook-er elec-tric_fan so-lar_ener-gy wash-ing_ma-chine smart_clock ' +
  're-cy-cle re-duce re-usa-ble con-tai-ner en-cou-rage ex-change gold-fish heal-thy um-brel-la cha-ri-ty re-cyc-ling_bin shop-ping_bag bro-ken cei-ling fac-to-ry im-prove la-bo-ra-to-ry li-te-ra-ture pro-nun-cia-tion un-der-stand use-ful week-end house-hold_chores space_sta-tion ' +
  'ca-the-dral ci-ne-ma mu-se-um sea-food traf-fic work-shop ex-pen-sive nar-row de-li-cious tur-ning bus_stop post_of-fice rail-way_sta-tion back-pack can-dle can-teen de-sert ex-plore fo-rest geo-gra-phy is-land lit-ter lug-gage plas-ter scis-sors wa-ter-fall wa-ter-proof pic-nic sleep-ing_bag sun_cream ' +
  'bal-loon be-have fire-works de-co-rate ce-le-brate lu-cky_mo-ney peach_blos-som apri-cot_blos-som sti-cky_rice_cake vi-sit_re-la-tives camp-fire camp-site de-vice ex-tinc-tion ha-bi-tat harm-ful he-ri-tage oxy-gen pro-tect re-new-able re-si-dent co-ni-cal_hat fo-rest_fire na-tion-al_park plas-tic_bags cli-mate_change air_pol-lu-tion ' +
  'ad-ver-tise-ment as-sis-tant bar-gain com-plaint dis-count dis-play docu-men-ta-ry in-door sa-vings sche-dule shopa-ho-lic con-ve-nience_store cred-it_card flo-rist_shop on-line_shop price_tag shop-ping_mall earth-quake land-slide light-ning tor-na-do tsu-na-mi vic-tim whis-tle pre-dict des-troy trem-ble li-quid sud-den-ly vol-ca-nic_erup-tion res-cue_wor-ker ' +
  'ab-sen-tee bat-te-ry but-ton com-mu-ni-cate fore-head in-ter-rupt scho-lar-ship smart-watch te-le-phone web-cam in-stant-ly car-rier_pi-geon lan-guage_bar-rier trans-la-tion_ma-chine vi-deo_call voice_mes-sage at-ten-dance bor-row bril-liant com-plain chea-ting di-gi-tal dis-cus-sion epi-de-mic feed-back fin-ger-print head-mas-ter mo-ti-vate pro-mise scan-ner se-mes-ter so-lu-tion tru-an-cy con-tact_lens on-line_class face_re-cog-ni-tion voice_re-cog-ni-tion ' +
  'at-mos-phere com-man-der cra-ter crea-ture ha-bi-ta-ble ima-gi-na-ry ro-cket sol-dier thril-ling pu-nish ou-ter_space so-lar_sys-tem brace-let co-me-dy doll-house in-crease in-gre-di-ent mus-cle ori-ga-mi out-doors re-ci-pe re-sort snow-boar-ding sur-prised vil-la-ger lei-sure_time fish-ing_net ' +
  'cat-tle hos-pi-ta-ble light-house or-chard poul-try sce-ne-ry sur-roun-ded com-bine_har-ves-ter pad-dy_field bam-boo_dan-cing ac-count con-cen-trate no-ti-fi-ca-tion pres-sure stress-ful up-load web-site ma-ture chess_club mid-term_test mu-sic_club so-cial_me-dia sports_club lan-guage_club ' +
  'farm-house cos-tume cul-ture high-land live-stock stair-case tra-di-tion-al wa-ter-wheel over-look stilt_house tree_house com-mu-nal_house bam-boo_flute folk_dance sti-cky_rice ter-raced_fields woo-den_sta-tue ad-mire an-ces-tor ce-re-mo-ny coas-tal con-tes-tant cus-tom ga-ther lan-tern main-tain re-fuse re-lease wor-ship bam-boo_pole boat_race fa-mi-ly_re-union food_of-fe-rings kum-quat_tree longe-vity_par-ty mar-tial_arts ta-ble_man-ners young_rice ' +
  'al-ge-bra cui-sine do-nate in-de-pen-dent life-style re-vive sta-ple tri-bal uni-que balan-ced_diet be-ne-fit card-board gar-de-ning in-sect jog-ging ma-tu-ri-ty po-pu-lar re-spon-si-bili-ty un-usu-al va-lu-able horse_ri-ding ma-king_mo-dels af-fect dis-ease in-doors pim-ple pro-tein soy-bean sun-burn vi-ta-min eye_drops lip_balm skin_con-di-tion ' +
  'col-lect com-mu-ni-ty de-ve-lop el-der-ly floo-ded home-less moun-tain-ous nur-sing or-pha-nage pro-vide teen-ager vo-lun-teer board_game nur-sing_home ru-ral_area an-them com-po-ser com-pose con-cert con-trol ex-hi-bi-tion gal-le-ry ori-gi-nate per-form pho-to-gra-phy por-trait pre-fer pup-pet sculp-ture coun-try_mu-sic folk_mu-sic wa-ter_pup-pet-ry ' +
  'but-ter le-mo-nade noo-dles ome-lette pan-cake pep-per tea-spoon table-spoon green_tea mi-ne-ral_wa-ter spring_roll fa-ci-li-ty gif-ted mid-term out-door pri-vate pro-jec-tor re-source ser-vice en-trance_exam dis-tance han-dle-bars pas-sen-ger pave-ment pe-des-trian safe-ty sig-nal ve-hi-cle seat_belt traf-fic_jam ze-bra_cros-sing ' +
  'ac-ting con-fu-sing di-rec-tor en-joy-able fan-ta-sy grip-ping mo-ving pos-ter re-view sho-cking sur-vey vio-lent wi-zard hor-ror_film sci-ence_fic-tion de-co-ra-tion dis-ap-poin-ting dis-ap-point-ment fea-ture pa-rade pro-spe-ri-ty sym-bol fire-works_dis-play avai-la-ble elec-tri-ci-ty ener-gy nu-clear over-cool over-heat pro-duce re-place syl-la-ble light_bulb ' +
  'ap-pear au-to-pi-lot com-for-ta-ble con-ve-nient dis-ap-pear dri-ver-less eco-no-mi-cal func-tion te-le-por-ter amaze-ment ama-zing an-cient ca-pi-tal cas-tle coast-line his-to-ric land-scape pen-guin shi-ning sun-set tat-too is-land_coun-try ar-ti-san elec-tri-cian fa-ci-li-ties fire-fight-er fra-grance han-di-craft ori-gi-nal pot-te-ry pre-serve spe-cia-li-ty sub-urb craft_vil-lage de-live-ry_per-son gar-bage_col-lec-tor po-lice_of-fi-cer tou-rist_at-trac-tion ' +
  'bus-tling con-ges-ted down-town hy-giene left-over live-able pri-cey pro-cess con-crete_jun-gle con-struc-tion_site rush_hour sky_train ac-com-plish ad-di-tion-al an-xie-ty ap-pro-pri-ate-ly as-sign-ment coun-sel-lor dead-line dis-trac-tion fat-te-ning men-tal mi-ni-mise op-ti-mis-tic phy-si-cal pri-ori-ty stres-sed_out ' +
  'an-ni-ver-sa-ry bare-foot com-plex ge-ne-ra-tion mo-nu-ment ob-serve occu-pied occu-py pro-mote re-cog-nise re-li-gious struc-ture take-away cam-pus con-fi-dence em-bar-ras-sing ex-pe-ri-ence me-mo-ra-ble per-for-mance sea-bed snor-kel-ling tou-ching un-plea-sant co-ral_reef tri-bal_dance de-mo-cra-tic de-pen-dent ex-ten-ded house-hold me-mo-rise op-por-tu-ni-ty po-pu-la-ri-ty pri-va-cy pur-sue wes-tern take_notes ' +
  'ac-cess an-nual bio-di-ver-si-ty des-ti-na-tion eco-sys-tem lo-cate ma-jes-tic pa-ra-dise per-mis-sion per-mit pos-sess sup-port sus-tai-na-ble ur-gent agen-cy bro-chure es-ti-mate grave-yard ho-li-day-ma-ker home-stay iti-ne-ra-ry rui-nous wan-der low_sea-son on-line_app pac-kage_ho-li-day bi-lin-gual con-cen-tric con-sist es-ta-blish flu-ent im-mi-grant pro-pose stan-dard trans-late va-rie-ty vo-ca-bu-la-ry bor-rowed_word ex-change_stu-dent first_lan-guage se-cond_lan-guage of-fi-cial_lan-guage ' +
  'ap-pre-ci-ate drop-pings es-sen-tial fas-ci-na-ting fer-ti-li-zer grass-land land-form pes-ti-cide food_chain na-ture_re-serve alu-mi-ni-um cam-cor-der cop-per leaf-let plas-tic por-ta-ble rub-ber sty-lish touch-screen vir-tual win-dow_shade bar-ten-der cash-ier de-ci-sive de-man-ding fa-bric in-qui-ring me-cha-nic ori-en-ta-tion re-pe-ti-tive re-war-ding sur-geon vo-ca-tion-al as-sem-bly_wor-ker gar-ment_wor-ker soft-ware_en-gi-neer';
const SKY = [
  ['pa-ra-chute', 'cái dù', 'She jumps out of the plane and opens her ___.'], ['thun-der-storm', 'cơn giông', 'There was heavy rain and a lot of noise in the ___ last night.'], ['ad-ven-ture', 'cuộc phiêu lưu', 'Our trip was a real ___: a new surprise every day!'],
  ['won-der-ful', 'tuyệt vời', 'I loved every minute of our trip. It was ___!'], ['air-port', 'sân bay', 'Our plane leaves from the ___ at six.'], ['hot_air_bal-loon', 'khinh khí cầu', 'We flew slowly over the fields in a ___.'], ['ex-ci-ting', 'hào hứng, sôi nổi', 'The game was so ___ that we all stood up and shouted.'], ['pas-sen-ger', 'hành khách', 'The bus is full. There is no seat for one more ___.'], ['sea-gull', 'chim mòng biển', 'A white ___ took my bread on the beach.'], ['rain-bow', 'cầu vồng', 'After the rain, we saw a ___ with seven colours.'],
  ['moun-tain', 'ngọn núi', 'There is snow on the top of the high ___.'], ['but-ter-fly', 'con bướm', 'A ___ with yellow wings is sitting on the flower.'], ['fly-ing_car-pet', 'tấm thảm bay', 'In the old story, a boy travels on a ___.'], ['bed-time_sto-ry', 'truyện kể trước khi ngủ', 'Mum reads me a ___, and then I fall asleep.'], ['birth-day_par-ty', 'tiệc sinh nhật', 'I am twelve today. Come to my ___!'],
];
const cutUp = (s) => s.split('_').flatMap((w, n) => w.split('-').map((t, k) => ({ t, space: n > 0 && !k }))), plain = (s) => s.replace(/-/g, '').replace(/_/g, ' ');
/** 'swimming pool' => [{ t: 'swim' }, { t: 'ming' }, { t: 'pool', space: true }] */
export const PIECES = new Map([...CUT.split(' '), ...SKY.map((x) => x[0])].map((s) => [plain(s), cutUp(s)]));
export const SKY_WORDS = SKY.map(([s, vi, gap]) => ({ ...task('y:' + plain(s), plain(s), vi, gap), parts: cutUp(s) }));
const cutTask = (id, word, vi, gap) => (PIECES.has(word) && vi && gap && gap.split('___').length === 2 && gap.length <= 98 ? { ...task(id, word, vi, gap), parts: PIECES.get(word) } : null);
/** The words of the unit, and those of earlier units, that can be flown in pieces. */
export const piecePool = (cards = []) => (Array.isArray(cards) ? cards : []).filter((k) => k && k.id && k.word && k.vi).map((k) => cutTask(k.id, String(k.word), k.vi, exampleOf(k.id))).filter(Boolean);
export function earlierPieces(cards, meaning) {
  const at = unitOf(cards), out = []; if (!at || !meaning) return out;
  for (let u = 1; u < at.unit; u++) { const id = `g${at.grade}_u${String(u).padStart(2, '0')}`, list = EXAMPLES[id] || {}; for (const w of Object.keys(list)) { const vi = OTHER_SENSE.includes(w) || !PIECES.has(w) ? '' : meaning(w); if (vi && vi.length <= 34) { const x = cutTask(`${id}:${w}`, w, vi, list[w]); if (x) out.push(x); } } }
  return out;
}
/** Fifteen words for five rounds, the short ones first (level 4 leaves the two shortest out): some of the unit, those that went wrong last time, some of earlier units; stand-ins fill the holes. */
function allWords({ unit, before, spare, st, fresh, size, some = [] }) {
  const ALL = ROUNDS * IN_ROUND, miss = (st && st.miss) || [], words = [], add = (list, k) => { for (const x of fresh(list.filter((q) => !words.some((w) => w.word === q.word)), k)) if (x && words.length < ALL) words.push(x); }, notMiss = (l) => l.filter((x) => !miss.includes(x.id));
  add([...unit, ...before].filter((x) => miss.includes(x.id)), 2); add(notMiss(some), 5); add(notMiss(unit), 11 - words.length); add(notMiss(before), 3); add(spare, Math.min(1, ALL - words.length)); add(unit, ALL - words.length); add(before, ALL - words.length); add(spare, ALL - words.length);
  return words.sort((a, b) => size(a) - size(b));
}
/** Level 4: the words of a journey, two in the first two stages and then three. The longest ones are mixed up by the wind: the last word of the stages 3, 4 and 5. */
export function makeJourney({ cards = [], st = null, meaning = null, fresh }) {
  const unit = piecePool(cards), w = allWords({ unit, before: earlierPieces(cards, meaning), spare: SKY_WORDS, st, fresh, size: (x) => x.parts.length * 10 + x.word.length / 10, some: unit.filter((x) => x.word.includes(' ')) });
  const at = (k, mix = false) => ({ ...w[k], mix }); return [[at(2), at(3)], [at(4), at(5)], [at(6), at(7), at(12, true)], [at(8), at(9), at(13, true)], [at(10), at(11), at(14, true)]];
}
/** How a piece goes wrong: [pattern, what children write]. Each one changes one thing. */
const SLIP = [[/^tion/, ['sion', 'shon', 'tian']], [/^sion/, ['tion', 'shon']], [/^ssion/, ['ssian']], [/^cian/, ['tian', 'sian']], [/^tial/, ['cial', 'tiel']], [/^cial/, ['tial', 'ciel']], [/ture$/, ['cher', 'chure', 'tur']], [/sure$/, ['shure', 'ser']], [/ful$/, ['full', 'fel']], [/ment/, ['mant', 'mint']], [/ence/, ['ance']], [/ance/, ['ence']], [/ant/, ['ent']], [/ent/, ['ant']],
  [/ble$/, ['bel', 'bul']], [/tle$/, ['tel', 'tul']], [/ple$/, ['pel', 'pul']], [/cle$/, ['cel', 'kle']], [/dle$/, ['del', 'dul']], [/gles$/, ['gels']], [/dles$/, ['dels']], [/gle$/, ['gel', 'gul']], [/er$/, ['or', 'ar']], [/or$/, ['er', 'ar']], [/ar$/, ['er', 'or']], [/ous$/, ['us', 'ouse', 'os']], [/ly$/, ['li', 'lly']], [/ty$/, ['ti', 'tey']], [/ry$/, ['ri', 'rey']], [/y$/, ['i', 'ie']], [/age$/, ['ige', 'ege']], [/ive$/, ['ife', 'iv']], [/ate$/, ['ait', 'eit']], [/ise$/, ['ice', 'ies']], [/ice$/, ['ise', 'isse']], [/ace$/, ['ase', 'asce']],
  [/eau/, ['eu', 'ue']], [/ea/, ['ee', 'ae']], [/ee/, ['ea', 'ei']], [/ai/, ['ay', 'ia']], [/ay/, ['ai', 'ey']], [/oa/, ['ao', 'ow']], [/ow/, ['ou', 'wo']], [/ou/, ['ow', 'uo']], [/oo/, ['ou', 'uo']], [/au/, ['ao', 'ua']], [/igh/, ['ihg', 'ih']], [/iet$/, ['eit', 'iat']], [/end$/, ['and', 'ind']], [/ian$/, ['ien', 'ean']], [/ual$/, ['aul', 'uel']], [/oin/, ['oyn', 'ion']], [/sty/, ['sti', 'stai']], [/dy$/, ['di', 'dey']], [/ei/, ['ie', 'ee']], [/ie/, ['ei']], [/ui/, ['iu', 'i']], [/ey/, ['ye', 'ay']], [/ew/, ['uw', 'ue']], [/io/, ['oi', 'eo']], [/ia/, ['ai']],
  [/ph/, ['f', 'hp']], [/ck/, ['k', 'kc']], [/ch/, ['sh', 'tr', 'hc']], [/sh/, ['s', 'hs']], [/th/, ['t', 'ht']], [/wh/, ['w', 'hw']], [/c(?=[aourl])/, ['k']], [/k(?=[aou])/, ['c']], [/c(?=[eiy])/, ['s']], [/s(?=[eiy])/, ['c']], [/qu/, ['kw', 'q']], [/ge$/, ['je', 'dge']], [/ff/, ['f']], [/ll/, ['l']], [/ss/, ['s']], [/f(?=[aeiou])/, ['ph']], [/x/, ['ks', 'xs']], [/z/, ['s']], [/j/, ['g']], [/([aeiou][^aeiou])e$/, ['$1']], [/eo/, ['io', 'oe']], [/ue$/, ['u', 'eu']], [/sign$/, ['sing', 'sine']], [/nt$/, ['n']], [/st$/, ['s']], [/rd$/, ['d']], [/ng$/, ['n']], [/^([^aeiou]*[aeiouy])([bdglmnprt])$/, ['$1$2$2']]];
const TURN = { a: 'eou', e: 'iau', i: 'eay', o: 'uae', u: 'oai', y: 'i' };
/** Pieces that would make another real word, or something rude, out of a word of the game (found with word lists; the test looks for the rest). */
const NOT_THESE = new Set((
  'actin analyse anergy appeal argent availably barrow basis batter batterie behove benefic bitter blain bland brail brant breese breezy built burly ' +
  'burrow buttery calve campos cantle canty capitan capitol capper carate cardoon carful carious carvy cerebrate channer chapsticks chunnel cieling clime ' +
  'clout coact commender compas complain compliant compos compute corious cosy couzin cowal cratur craze crine crock crocs cupper curios curli curly ' +
  'curny cushier cuttage cuttle delphin dependant devise directer discission eagre effect egency encrease enjoyably enquiring expansive fantasie ferest ' +
  'ferly fertiliser flagrance flesh flied fores fount fragrancy gaggles gater glosses grass grasses guggles gullery habitably hearth heave helmed holyday horsy ' +
  'improv inmigrant jagging jugging juicy krater landslid latter lessen letter locution macher machs mascle memories meving moder moniment motel mowing ' +
  'muscly muskle noise nucleal older ombrella outdoer overhead overneat papular pardy parti paster pester petal phantasy pimply pinguin pinot planed ' +
  'poppet portably posses precent precess premise prepose presser protest pupped pycnic queyn racked racket rackett ratio renewably rewording ribber ' +
  'rifer rivel robber rocked rocket saucy sawings scall scaly scenary scunner seiling sellable shacking shale shinning shucking sining skirl skreen slake ' +
  'slopy smooch snaky snare snell snirt socking soddenly solation sonar sourse spice spiky spool spoom stable steen steer stricture sunwise sware sweep ' +
  'swell telephony thralling thread thyme tornade towel treating trembly trilling twain umbrello valuably wader wanter wareless warship whare wisard ' +
  'wonder').split(' '));
const RUDE_PIECE = /^(shit|tit|tits|cum|cock|ass|arse|dick|fag|sex|poo|pee|wee|bum|gay|die|dyke|lon|dit|cac|cu|deo|buoi|nig|hoe|ho|slut|puss|porn|kunt|cunt|butt|boob|boobs|bust|bra|turd|lust|slag|crap|damn|hell)$/;
/** Every wrong way to write piece k of a word that may be shown, the most typical ones first. A piece that only cuts the word in another place is not
 *  wrong (om-elette, comm-unicate), so it never comes. */
export function wrongPieces(word, parts, k) {
  const t = parts[k].t, also = [...alsoRight(word), ...(/lette/.test(word) ? [word.replace('lette', 'let')] : []), ...(/eable/.test(word) ? [word.replace('eable', 'able')] : [])], join = (x) => parts.map((p, i) => (p.space ? ' ' : '') + (i === k ? x : p.t)).join(''), rest = join(t).slice(parts.slice(0, k).reduce((a, p) => a + p.t.length + (p.space ? 1 : 0), parts[k].space ? 1 : 0)).split(' ')[0], out = [[], []];
  const put = (n, x) => { const w = join(x); if (x !== t && !(rest !== t && rest.startsWith(x)) && x.length > 1 && x.length <= 7 && !out.flat().includes(x) && !parts.some((p) => p.t === x) && w !== word && !also.includes(w) && !NOT_THESE.has(w) && !RUDE.test(x) && !RUDE_PIECE.test(x) && (!RUDE.test(w) || RUDE.test(word))) out[n].push(x); };
  for (const [re, list] of SLIP) if (re.test(t)) for (const to of list) put(0, t.replace(re, to)); if (k && !parts[k].space && /[aeiou]$/.test(parts[k - 1].t) && /^[bdglmnprt][aeiou]/.test(t)) put(0, t[0] + t); for (let i = 0; i < t.length; i++) if (TURN[t[i]] && !/[aeiou][^aeiou]+e$/.test(t.slice(0, i + 1)) && !(i && 'aeiou'.includes(t[i - 1])) && !'aeiou'.includes(t[i + 1] || 'x')) for (const ch of TURN[t[i]]) put(1, t.slice(0, i) + ch + t.slice(i + 1)); if (out.flat().length < 2) for (const ch of CONFUSE[t[0]] || '') put(1, ch + t.slice(1));
  return out;
}
/** n wrong pieces for place k: a typical slip and a wrong vowel, when there is one of each. */
export function pieceLures(word, parts, k, n = 2, rnd = Math.random) {
  const [slip, vowel] = wrongPieces(word, parts, k), a = mixed(slip.slice(0, 5), rnd), b = mixed(vowel, rnd), out = []; while (out.length < n && (a.length || b.length)) { const from = out.length % 2 ? (b.length ? b : a) : (a.length ? a : b); out.push(from.shift()); } return out;
}
const spread = (list, rnd) => { const cols = mixed([0, 1, 2, 3, 4], rnd); return list.map((x, k) => ({ ...x, col: cols[k] })); };
/** Three pieces in the air: one is next. */
export const pieceRow = (word, parts, k, rnd = Math.random) => spread(mixed([{ t: parts[k].t }, ...pieceLures(word, parts, k, 2, rnd).map((t) => ({ t, fake: true, of: k }))], rnd), rnd);
/** Do the pieces hang side by side in the right order, by chance? Then the word would stand there. */
const written = (items, parts) => [...items].sort((a, b) => a.col - b.col).map((x) => x.t).join(' ').includes(parts.map((p) => p.t).join(' '));
/** The wind mixed all pieces of a word: they are in the air together, with one or two wrong ones. */
export function mixedRow(word, parts, rnd = Math.random) {
  const n = parts.length > 4 ? 0 : parts.length > 2 ? 1 : 2, from = mixed(parts.map((_, i) => i), rnd), bad = []; for (const k of from) if (bad.length < n) { const t = pieceLures(word, parts, k, 1, rnd)[0]; if (t && !bad.some((x) => x.t === t)) bad.push({ t, fake: true, of: k }); }
  let out, k = 0; do out = spread(mixed([...parts.map((p) => ({ t: p.t })), ...bad], rnd), rnd); while (written(out, parts) && k++ < 40); return out;
}
/** Why this piece is wrong, without the right one. right: the piece that was next, bad: the one she took. */
export function whyPiece(right, bad, later) {
  if (later) return 'That piece comes later in the word. Which one is next?'; const v = (s) => s.replace(/[^aeiouy]/g, ''), less = (a, b) => a.length === b.length + 1 && [...a].some((_, i) => a.slice(0, i) + a.slice(i + 1) === b);
  if (less(right, bad) || less(bad, right)) return right.length > bad.length ? `Not "${bad}"! A letter is missing.` : `Not "${bad}"! There is one letter too many.`; if ([...right].sort().join('') === [...bad].sort().join('')) return `Not "${bad}"! Two letters are in the wrong order.`; return v(right) !== v(bad) ? `Not "${bad}"! Look at the vowels.` : `Not "${bad}"! It sounds nearly right, but it looks wrong.`;
}
/** The five stages: what Felix says when the balloon gets there. The pictures are in ui/deep/balloon_art2.js, in the same order. */
export const LANDS = [
  { id: 'fields', vi: 'Đồng ruộng', hello: 'The flight begins! The fields are green, and the houses look like toys.' }, { id: 'coast', vi: 'Bờ biển', hello: 'I can smell salt water. Look, there is a lighthouse on the coast!' },
  { id: 'sea', vi: 'Biển khơi', hello: 'Now there is only water below us. Can you see the whale?' }, { id: 'islands', vi: 'Quần đảo', hello: 'Green islands! There is smoke over the old volcano.' }, { id: 'peaks', vi: 'Núi tuyết', hello: 'It is cold up here. The castle is behind these mountains!' },
];
export const MIX_LINE = ['Hold on, a strong wind! It mixes all the pieces of the next word.', 'The wind is back! Put the pieces in the right order.', 'One last wind! Put the pieces in the right order.'];
/** The gate of the castle: three words of this flight, first those that went wrong, then the long ones. words: [{ …, bad: true? }] */
export function gateWords(words, rnd = Math.random) { const long = (l) => mixed(l, rnd).sort((a, b) => Math.min(3, b.parts.length) - Math.min(3, a.parts.length)); return [...long(words.filter((x) => x.bad)), ...long(words.filter((x) => !x.bad))].slice(0, LOCKS); }
export const GATE = { hello: 'The gate has three locks. Each one opens with a word from this flight!', ask: (k) => `Lock ${NUM[k]}: do you remember this word from our flight?`, open: 'Click! The lock is open.', last: 'The gate is open. Welcome to the castle!', shut: 'Not enough fuel! The gate stays closed today.' };
export const TRIAL4 = { id: '', word: 'beautiful', vi: 'đẹp', gap: 'Look at all the colours in the sky. It is so ___!', parts: cutUp('beau-ti-ful') };

// ---------------------------------------------------------------- level 5: the Storm King
/** What he does to the words of each storm. blow: so many letters fly out, gust: he blows the balloon away, too; swap: so many letters are wrong. */
export const STORMS = [[{ blow: 2 }, { blow: 3 }], [{ blow: 2 }, { swap: 1 }], [{ blow: 3, gust: true }, { swap: 1 }, { blow: 2 }], [{ blow: 3 }, { swap: 1 }, { blow: 3, gust: true }], [{ blow: 4, gust: true }, { swap: 2 }, { blow: 3 }]];
/** Level 5: thirteen words, the golden letters of the first words of the storms and the secret word they make. */
export function makeStorm({ cards = [], st = null, meaning = null, fresh, rnd = Math.random }) {
  const fits = (l) => l.filter((x) => x.word.length >= 5 && x.word.length <= 9), spare = SECRETS.map((s) => task('s:' + s.w, s.w, s.vi, ''));
  for (let tries = 0; tries < 30; tries++) {
    const w = allWords({ unit: fits(unitPool(cards)), before: fits(earlierPool(cards, meaning)), spare, st, fresh, size: (x) => x.word.length }), rounds = [[1, 2], [3, 4], [5, 7, 8], [12, 9, 10], [13, 11, 14]].map((p) => p.map((k) => w[k])), first = rounds.map((r) => r[0]), found = SECRETS.filter((s) => !w.some((x) => x.word === s.w)).map((s) => ({ id: 's:' + s.w, s, gold: goldFor(first, s.w, rnd) })).filter((x) => x.gold);
    if (found.length) { const hit = fresh(found, 1)[0]; return { rounds, secret: hit.s, gold: hit.gold }; } }
  const w = spare.slice(0, 13); return { rounds: [[0, 1], [2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]].map((p) => p.map((k) => w[k])), secret: null, gold: Array(ROUNDS).fill(null) };
}
/** The places of the letters he blows out, from left to right; the golden one is always among them, never two words of the same holes only by chance. */
export function holesIn(word, n, gold = -1, rnd = Math.random) { const all = mixed([...word].map((_, i) => i).filter((i) => i !== gold), rnd), out = gold >= 0 ? [gold] : []; while (out.length < Math.min(n, word.length - 1)) out.push(all.shift()); return out.sort((a, b) => a - b); }
const putIn = (word, i, ch) => word.slice(0, i) + ch + word.slice(i + 1);
/** Wrong letters for place i, the ones that are easy to mix up first. The word they make is no other right spelling (inquiring, enquiring); it may be a
 *  word of its own (lamp, lamb), because the sentence and the meaning on the card decide. */
export const wrongLetters = (word, i) => [...new Set([...(CONFUSE[word[i]] || ''), ...'aeinrstlo'])].filter((ch) => { const w = putIn(word, i, ch); return ch !== word[i] && !dual(word, i, ch) && !alsoRight(word).includes(w) && !NOT_THESE.has(w) && (!RUDE.test(w) || RUDE.test(word)); });
/** The letters for a word the King has changed: here the result is never a word. */
export const swapLetters = (word, i) => wrongLetters(word, i).filter((ch) => (CONFUSE[word[i]] || '').includes(ch) && ch !== word[i - 1] && ch !== word[i + 1] && !REAL.has(putIn(word, i, ch)));
/** The letters in the air: those that are missing, and one or two that belong nowhere. */
export function blownRow(word, holes, rnd = Math.random) {
  const need = holes.map((i) => word[i]), bad = [], from = mixed(holes, rnd); for (let k = 0; bad.length < Math.min(2, 5 - need.length) && k < 9; k++) { const i = from[k % from.length], ch = any(wrongLetters(word, i).filter((x) => !need.includes(x) && !bad.some((b) => b.t === x)).slice(0, 4), rnd); if (ch && holes.every((h) => wrongLetters(word, h).includes(ch))) bad.push({ t: ch, fake: true, of: i }); }
  return spread(mixed([...need.map((t) => ({ t })), ...bad], rnd), rnd);
}
/** Two wrong letters together could make these words. */
const TWO_REAL = new Set((
  'ascaunt batten bleat bottom calibrate caman camples carol causen cendre central chaise comade combles compas conjected costly crowd dementing denote ' +
  'desolate emerge estro facture fauld flare fonly frore hermit hornful hysteric incest infelt leviable limen lissom macule mantel matlo maturate muchel ' +
  'mutule oscar oversoon oversoul palate paler palet parody pelmet penal pirnit plena pouldre practic prana priorate pronota purtraid rabat rebuke rebut ' +
  'record recourse redia religieux retuse rodeo rudie salad salal saltier scorn selva sherd shura sneap sonde soral starn stern stoln subpart surpliced ' +
  'swine swire trample trant').split(' '));
/** A finished word with n wrong letters in it: [{ i, ch }]; never the first letter, never two neighbours. */
export function swapsIn(word, n = 1, rnd = Math.random) {
  const out = []; for (const i of mixed([...word].map((_, k) => k).slice(1), rnd)) { if (out.length === n) break; if (out.some((x) => Math.abs(x.i - i) < 2)) continue; const so = out.reduce((w, x) => putIn(w, x.i, x.ch), word), ch = any(swapLetters(word, i).filter((x) => { const w = putIn(so, i, x); return !TWO_REAL.has(w) && !REAL.has(w) && (!/puss/.test(w) && !RUDE.test(w) || RUDE.test(word)); }), rnd); if (ch) out.push({ i, ch }); } return out.sort((a, b) => a.i - b.i);
}
/** Three letters for the empty place of a wrong one. */
export const mendRow = (word, i, wrong, rnd = Math.random) => spread(mixed([{ t: word[i] }, ...mixed(wrongLetters(word, i).filter((ch) => ch !== wrong).slice(0, 5), rnd).slice(0, 2).map((t) => ({ t, fake: true, of: i }))], rnd), rnd);
/** Turns the columns until a pilot who is ready CAN be blown to the right letter. */
export function forWind(items, right, push, rnd = Math.random) { const ok = (x) => x.col - push >= 0 && x.col - push < COLS; for (let k = 0; k < 60; k++) { const a = items.find((x) => x.t === right && !x.fake); if (ok(a)) return items; items = spread(items, rnd); } return items; }
export const whyLetter = (ch, later) => (later ? 'That letter has a place in the word, but not here. Look at the orange box!' : `There is no "${ch}" in this place. Say the word slowly!`);
export const WHY_RIGHT = 'That letter is right. The wrong one is somewhere else.', WHY_FIRST = 'That letter is right. Fly under the wrong one, then burn it out!';
const P1 = { 1: 'one place', 2: 'two places' };
/** What the King shouts before he blows the balloon away: one wind when `at` letters are caught. p: { h (letters to catch), at, dir, how }. The winds are
 *  the ones of the weather report; the strength is said in places. */
export const SHOUTS = [
  { id: 'after', make: (p) => [`After your ${ORD[p.at]} catch, I will blow you ${P1[p.n]} to the ${p.dir}!`, [towards(p.at, p.dir, p.how, [`After your ${ORD[p.at]} catch`, `to the ${p.dir}`, P1[p.n]])]] },
  { id: 'last', make: (p) => [`Before your last catch, I will push you ${P1[p.n]} to the ${p.dir}!`, [towards(p.h - 1, p.dir, p.how, ['Before your last catch', `to the ${p.dir}`, P1[p.n]])]] },
  { id: 'catch', make: (p) => [`Catch ${NUM[p.at]} ${p.at > 1 ? 'letters' : 'letter'}. Then I will blow you ${P1[p.n]} to the ${p.dir}!`, [towards(p.at, p.dir, p.how, [`Catch ${NUM[p.at]} ${p.at > 1 ? 'letters' : 'letter'}`, `to the ${p.dir}`, P1[p.n]])]] },
  { id: 'soon', band: 'B', make: (p) => [`As soon as you catch ${NUM[p.at]} ${p.at > 1 ? 'letters' : 'letter'}, my wind from the ${p.dir} will push you ${P1[p.n]}!`, [from(p.at, p.dir, p.how, [`you catch ${NUM[p.at]} ${p.at > 1 ? 'letters' : 'letter'}`, `from the ${p.dir}`, P1[p.n]])]] },
  { id: 'until', band: 'B', make: (p) => [`I won't blow until your last catch. Then you will fly ${P1[p.n]} to the ${p.dir}!`, [towards(p.h - 1, p.dir, p.how, ['until your last catch', `to the ${p.dir}`, P1[p.n]])]] },
  { id: 'notwest', band: 'B', make: (p) => [`Do not wait for a wind from the ${OPP[p.dir]}! After your ${ORD[p.at]} catch, a wind from the ${p.dir} will push you ${P1[p.n]}!`, [from(p.at, p.dir, p.how, [`After your ${ORD[p.at]} catch`, `a wind from the ${p.dir} will`, P1[p.n]])]] },
];
export function makeShout(grade, h, rnd = Math.random, id = '') { const q = any(SHOUTS.filter((x) => (id ? x.id === id : !x.band || x.band === band(grade))), rnd), how = any(HOW, rnd), [text, gusts] = q.make({ h, at: 1 + Math.floor(rnd() * (h - 1)), dir: any(SIDE, rnd), how, n: FORCE[how] }); return { id: q.id, text, gusts }; }
/** Why his wind took her. */
export function whyShout(gust, stood, a) { const off = a - stood; if (!off) return { line: 'He blew you away! He told you when he would do it.', mark: gust.when }; if (Math.sign(off) !== Math.sign(gust.push)) return { line: 'You were on the wrong side. Where does he push you?', mark: gust.where }; return { line: Math.abs(gust.push) === 2 ? 'He pushed you two places, not one!' : 'He pushed you only one place!', mark: gust.how }; }
export const KING = {
  hello: ['I am the Storm King! I blow the letters out of all your words!', 'That was only a small wind. Now I will blow harder!', 'Nobody can stop my wind. Listen well, little pilot!', 'I am getting tired, but my cheeks are still full!', 'This is my last storm, and it is the biggest one!'],
  swap: ['Ha ha! Now I put a wrong letter in your word. Can you find it?', 'One letter in this word is wrong. Which one?', 'Look well! One letter is wrong.', 'Two letters are wrong this time. Find them both!'],
  riddle: 'Stop, stop! I have no more wind. Can you solve my riddle?', solved: 'You are right! I was only lonely. May I fly with you?', won: 'You are a good pilot! My riddle is still waiting for you.', lost: 'I am still the king of all storms! Come back and try again.',
};
export const TRIAL5 = { id: '', word: 'rain', vi: 'mưa', gap: 'Take your umbrella. The ___ is very heavy.', holes: [1, 2] };
