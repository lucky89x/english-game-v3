// (22/12, turn 142) Snow Slide, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.12), levels 1-6. Pure rules and sentences; the board is
// ui/deep/slide.js, its pictures ui/deep/slide_art.js.
//
// A visit has 3 runs of 4 gates. Between two gates the child skis freely (crystals, rocks, penguins, ramps, ice), at a gate only the sentence
// counts. A gate is one of three kinds:
//   form    the old one: only one of three words is spelled correctly. At most two in a visit, and only in level 1.
//   sense   all three words are real words; the sentence decides. One lure has the wrong meaning (-), one the wrong form for this place (^).
//   picture no words at all: three gates that differ in height, width, age, flags and colour. A sentence is a list of CLAUSES, every clause a
//           rule that can be checked, so a wrong gate can always be told which words it breaks. A set of gates is used only when exactly one
//           gate fits and no clause can be left out.
// The answers lie in every lane equally often (laneBag), so somebody who stays in one lane passes exactly four gates.
import { COMPARE } from '../landgames.js';

export const TITLE = 'Snow Slide', GATES = 12, RUN = 4, NEED = 9, HEARTS = 3, FAST_NEED = 5;
export const LEVELS = [
  { en: 'Which one makes sense?', vi: 'Từ nào hợp với câu?', goal: 'Đúng 9 trên 12 cổng, chưa hết tim', clean: 'Đúng cả 12 cổng', skill: 'Đúng 5 cổng khi đang lướt nhanh',
    idea: { en: 'All three words are good English. Only the sentence shows you the way!', vi: 'Cả ba từ đều có thật trong tiếng Anh: phải đọc hết câu mới biết vào cổng nào.' } },
  { en: 'Picture gates', vi: 'Cổng không có chữ', goal: 'Đúng 9 trên 12 cổng, chưa hết tim', clean: 'Đúng cả 12 cổng', skill: 'Đúng 5 cổng khi đang lướt nhanh',
    idea: { en: 'No words on these gates! Compare them and read the sentence to its end.', vi: 'Con so các cổng: cao, rộng, cũ, số cờ. Cổng đúng phải hợp với CẢ câu.' } },
  { en: 'Ice, ramps, as tall as', vi: 'Băng, dốc nhảy, "as … as"', goal: 'Đúng 9 trên 12 cổng, chưa hết tim', clean: 'Đúng cả 12 cổng', skill: 'Đúng 5 cổng khi đang lướt nhanh',
    idea: { en: 'You slide far on ice, and you can jump from a ramp. "As tall as" means the same height!', vi: 'Trên băng: trượt thẳng sang mép. Tới dốc: bấm Space để bay. "As tall as" là cao bằng nhau.' } },
  { en: 'Sledge taxi', vi: 'Chở khách, tự tìm đường', goal: 'Đúng 9 trên 12 cổng, chưa hết tim', clean: 'Đúng cả 12 cổng', skill: 'Đi đúng tốc độ khách muốn 5 lần',
    idea: { en: 'Every passenger has a problem. Listen to all of it, then find the best path!', vi: 'Khách kể chuyện của mình, con tìm đường hợp với CẢ câu.' } },
  { en: 'Big enough?', vi: 'Hàng có lọt qua cổng không?', goal: 'Đúng 9 trên 12 cổng, chưa hết tim', clean: 'Đúng cả 12 cổng', skill: 'Xếp hàng đúng cả 3 chuyến',
    idea: { en: 'Your load changes behind your back! Is the gate high, wide and strong enough?', vi: 'Hàng cứ thay đổi: tính lại rồi chọn cổng cho vừa.' } },
  { en: "The Yeti's race", vi: 'Đêm đèn lồng: Yeti nói ngược', goal: 'Đúng 9 trên 12 cổng, chưa hết tim', clean: 'Đúng cả 12 cổng', skill: 'Nói khéo với Yeti cả 3 lần',
    idea: { en: 'Olaf tells the truth. The Yeti says the opposite: his tallest is the shortest!', vi: 'Olaf nói thật, Yeti nói NGƯỢC. Nhìn xem ai nói!' } },
];
export const HELPER = { en: 'I will underline the important words and hold the gates for you.', vi: 'Anh Olaf gạch chân những chữ quan trọng và cho thêm thời gian ở mỗi cổng. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'slide:trượt|sense:nghĩa (make sense: hợp lý)|penguin:chim cánh cụt|penguins:chim cánh cụt|crystal:pha lê|crystals:các viên pha lê|ramp:dốc nhảy|slope:sườn dốc|slopes:các sườn dốc|beginners:người mới tập|feather:lông chim|rocket:tên lửa|snail:con ốc sên|dollars:đô la|fewer:ít hơn (đếm được)|fewest:ít nhất (đếm được)|noisy:ồn ào|route:tuyến đường|narrow:hẹp|wide:rộng|steep:dốc|yeti:người tuyết khổng lồ|metres:mét|neither:không cái nào (neither … nor …: không … cũng không …)|nor:cũng không|height:chiều cao|midnight:nửa đêm|gloves:găng tay|plain:đơn giản, không thêm đuôi|accidents:các vụ tai nạn|twice:gấp đôi, hai lần|farther:xa hơn|boring:chán|friendliest:thân thiện nhất|view:quang cảnh|distance:khoảng cách|skiers:những người trượt tuyết|narrowest:hẹp nhất|scary:đáng sợ|pizzas:các bánh pizza|hearts:những trái tim|sick:ốm, buồn nôn|daytime:ban ngày|steepest:dốc nhất|fur:bộ lông|weighs:nặng (bao nhiêu)|meant:có ý nói (quá khứ của mean)|peace:sự yên tĩnh|truth:sự thật';
export const NAMES = ['Olaf', 'Nam', 'Mai', 'Tom', 'Ben', 'Anna', 'Lily', 'Rose', 'Snow Peak'];

const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
export const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// ---------------------------------------------------------------- gates with words
// [id, band, sentence, the right word, two lures, see, rule]. A lure with - has the wrong meaning, with ^ the wrong form for this place. see: the words
// that decide the meaning. rule: 'kind words': the words that decide the form; kinds: cmp (two things are compared), sup (one out of many),
// the (the faster …, the …), as (as … as takes the plain word), very (the plain word).
const L1 = [
  ['s0', '', 'I am very cold! Please give me a ___ coat.', 'warmer', '-colder', '^warmest', 'I am very cold', 'cmp give me a'],
  ['s1', 'AB', 'The lake is cold, but the river is even ___.', 'colder', '-warmer', '^coldest', 'cold, but', 'cmp even'],
  ['s2', 'AB', "This hill isn't high enough for us. Let's find a ___ one.", 'higher', '-lower', '^lowest', "isn't high enough", 'cmp find a'],
  ['s3', 'AB', 'My old boots were too small, so I bought ___ boots.', 'bigger', '-smaller', '^biggest', 'too small', 'cmp My old boots'],
  ['s4', 'AB', 'The bus was full, so the train was a ___ idea.', 'better', '-worse', '^best', 'full, so', 'cmp was a'],
  ['s5', 'AB', 'Everybody in my class is ___ than me, so I am the shortest.', 'taller', '-shorter', '^tallest', 'I am the shortest', 'cmp than'],
  ['s6', 'AB', 'Of all the paths, this one is the ___. Even my little brother can walk it.', 'easiest', '-hardest', '^easier', 'my little brother can walk it', 'sup Of all'],
  ['s7', 'AB', 'It was warm this morning, but now it is much ___. Put your coat on!', 'colder', '-warmer', '^warmest', 'Put your coat on', 'cmp much'],
  ['s8', 'AB', 'The red sledge is fast, but the blue one always wins. It is even ___.', 'faster', '-slower', '^fastest', 'always wins', 'cmp even'],
  ['s9', 'AB', "I can't carry this bag. Please give me a ___ one.", 'lighter', '-heavier', '^heaviest', "can't carry", 'cmp give me a'],
  ['s10', 'AB', 'This is the ___ winter I can remember. We wore two coats every day!', 'coldest', '-warmest', '^warmer', 'two coats', 'sup I can remember'],
  ['s11', 'AB', 'Soup is always good, but after a day in the snow it is even ___.', 'better', '-worse', '^best', 'good, but', 'cmp even'],
  ['s12', 'AB', "My sister's snowman is small. Mine is much ___. I need a ladder to put its hat on!", 'bigger', '-smaller', '^biggest', 'I need a ladder', 'cmp much'],
  ['s13', 'AB', 'The days are getting longer and ___. Spring is near!', 'longer', '-shorter', '^longest', 'longer and', 'cmp getting longer'],
  ['s14', 'AB', 'There is ___ snow than last year. We can still see the grass!', 'less', '-more', '^most', 'We can still see the grass', 'cmp than'],
  ['a1', 'A', 'The shop is far, but the school is even ___. We take the bus.', 'farther', '-nearer', '^nearest', 'far, but', 'cmp even'],
  ['a2', 'A', 'Tom is ten and Ben is twelve. Ben is two years ___.', 'older', '-younger', '^oldest', 'Ben is twelve', 'cmp two years'],
  ['a3', 'A', 'Anna is thirteen and Lily is nine. Lily is four years ___.', 'younger', '-older', '^oldest', 'Lily is nine', 'cmp four years'],
  ['a4', 'A', 'Yesterday was bad, but today is ___ than yesterday. I am smiling again!', 'better', '-worse', '^best', 'I am smiling again', 'cmp than'],
  ['a5', 'A', "This street is too noisy. I'd like to live in a ___ one.", 'quieter', '-noisier', '^noisiest', 'too noisy', 'cmp live in a'],
  ['a6', 'A', 'The test was easy, but the game was even ___. We all finished it.', 'easier', '-harder', '^hardest', 'We all finished it', 'cmp even'],
  ['a7', 'A', "My room is small, but my brother's room is even ___. Only a bed fits in it.", 'smaller', '-bigger', '^smallest', 'Only a bed fits in it', 'cmp even'],
  ['a8', 'A', 'In the mountains, January is the ___ month of all. It snows every day.', 'coldest', '-hottest', '^colder', 'It snows every day', 'sup of all'],
  ['a9', 'A', 'The blue hat costs five dollars. The red one costs nine, so it is ___ than the blue one.', 'more expensive', '-cheaper', '^cheapest', 'costs nine', 'cmp than'],
  ['a10', 'A', 'There are three lifts. This one is the ___. The other two are much slower.', 'fastest', '-slowest', '^slower', 'much slower', 'sup three lifts'],
  ['a11', 'A', 'I was very hungry, so I took the ___ of the three pizzas.', 'biggest', '-smallest', '^smaller', 'very hungry', 'sup of the three'],
  ['a12', 'A', 'This story is boring. Do you have a ___ interesting one?', 'more', '-less', '^least', 'boring', 'cmp have a'],
  ['a13', 'A', 'I got up late, and my sister got up even ___. We missed the bus.', 'later', '-earlier', '^latest', 'We missed the bus', 'cmp even'],
  ['a14', 'A', 'The yeti looks dangerous, but he is the ___ of all the animals. He gives everybody tea!', 'friendliest', '-most dangerous', '^more dangerous', 'He gives everybody tea', 'sup of all'],
  ['a15', 'A', "Please speak a little ___. I can't hear you at the back.", 'louder', '-quieter', '^quietest', "can't hear you", 'cmp a little'],
  ['a16', 'A', 'My grandpa is old, but this tree is even ___. He climbed it when he was a boy.', 'older', '-younger', '^oldest', 'He climbed it', 'cmp even'],
  ['a17', 'A', 'The big sledge was slow, so we took a ___ one and won the race.', 'faster', '-slower', '^slowest', 'won the race', 'cmp took a'],
  ['b1', 'B', 'The faster you go, the ___ it is to stop.', 'harder', '-easier', '^hardest', 'it is to stop', 'the The faster'],
  ['b2', 'B', 'The more you practise, the ___ mistakes you make.', 'fewer', '-more', '^most', 'practise', 'the The more'],
  ['b3', 'B', 'The higher we climb, the ___ it gets. Put your gloves on!', 'colder', '-warmer', '^warmest', 'Put your gloves on', 'the The higher'],
  ['b4', 'B', 'This path is the ___ dangerous of all, so take it with the children.', 'least', '-most', '^more', 'with the children', 'sup of all'],
  ['b5', 'B', 'The film was ___ interesting than the book, so I fell asleep.', 'less', '-more', '^least', 'I fell asleep', 'cmp than'],
  ['b6', 'B', 'The old map is ___ useful than the new one. Half of its paths are gone!', 'less', '-more', '^most', 'Half of its paths are gone', 'cmp than'],
  ['b7', 'B', 'I have never seen a ___ view. I took fifty photos!', 'more beautiful', '-less beautiful', '^least beautiful', 'I took fifty photos', 'cmp never seen a'],
  ['b8', 'B', 'The second run was far ___ than the first. I fell five times!', 'harder', '-easier', '^hardest', 'I fell five times', 'cmp than'],
  ['b9', 'B', 'He spoke so quietly that we asked him to speak ___.', 'more loudly', '-more quietly', '^most quietly', 'so quietly', 'cmp asked him'],
  ['b10', 'B', "It wasn't the best hotel, but it was ___ than sleeping in the snow!", 'better', '-worse', '^worst', 'the best hotel, but', 'cmp than'],
  ['b11', 'B', 'The ___ you go to bed, the better you will feel in the morning.', 'earlier', '-later', '^latest', 'the better you will feel', 'the the better'],
  ['b12', 'B', 'The ___ you carry, the faster you can walk.', 'less', '-more', '^most', 'the faster you can walk', 'the the faster'],
  ['b13', 'B', 'Could you drive a bit ___? The road is covered with ice.', 'more slowly', '-faster', '^fastest', 'covered with ice', 'cmp a bit'],
  ['b14', 'B', "There are ___ people on the lift than usual, so we won't have to wait.", 'fewer', '-more', '^most', "won't have to wait", 'cmp than'],
  ['b15', 'B', "Nothing is ___ than hot chocolate after a cold day. I'd drink it every evening!", 'better', '-worse', '^best', "Nothing", 'cmp than'],
  ['b16', 'B', 'Nobody skis ___ than Mai. She has won every race.', 'better', '-worse', '^worst', 'She has won every race', 'cmp than'],
  ['b17', 'B', "We finished the exam in ten minutes. It was the ___ one I've ever taken!", 'easiest', '-hardest', '^harder', 'in ten minutes', "sup I've ever taken"],
  ['b18', 'B', 'The blue route is longer than the red one, but it is ___ steep, so beginners prefer it.', 'less', '-more', '^most', 'beginners prefer it', 'cmp than the red one'],
  ['b19', 'B', "Don't worry. The climb is far ___ than it looks.", 'easier', '-harder', '^easiest', "Don't worry", 'cmp than'],
  ['b20', 'B', 'The guide was angry because we took the ___ path of all and got home at midnight.', 'longest', '-shortest', '^shorter', 'got home at midnight', 'sup of all'],
  ['b21', 'B', 'It is the ___ expensive ticket of all, so even students can buy it.', 'least', '-most', '^less', 'even students can buy it', 'sup of all'],
];
// as … as. The last column says what the words mean: the line after a lure with the wrong meaning.
const L3 = [
  ['k1', 'AB', "Nam's sledge isn't as fast as Mai's, so ___ wins the race.", 'Mai', '-Nam', '-nobody', "isn't as fast as", '', "Nam's sledge is slower."],
  ['k2', 'AB', "The river isn't as cold as the lake. Of the two, the ___ is colder.", 'lake', '-river', '-snow', "isn't as cold as", '', 'the river is warmer.'],
  ['k3', 'AB', 'The red path is as long as the blue one. They are the ___ length.', 'same', '-other', '-longest', 'as long as', '', 'there is no difference.'],
  ['k4', 'AB', "My bag isn't as heavy as yours, so I can walk ___ than you.", 'faster', '-slower', '^slowest', "isn't as heavy as", 'cmp than', 'my bag is lighter.'],
  ['k5', 'AB', 'This old tree is as ___ as a house. We need a long ladder!', 'tall', '-short', '^taller', 'a long ladder', 'as as a house'],
  ['k6', 'AB', "Today isn't as cold as yesterday, so I'm wearing a ___ coat.", 'lighter', '-warmer', '^warmest', "isn't as cold as", 'cmp wearing a', 'today is warmer.'],
  ['k7', 'AB', "The second hill isn't as steep as the first, so it is much ___ to climb.", 'easier', '-harder', '^hardest', "isn't as steep as", 'cmp much', 'you do not go up so fast.'],
  ['k8', 'AB', "The yeti isn't as scary as he looks. He is really very ___.", 'friendly', '-dangerous', '^friendlier', "isn't as scary as he looks", 'very very', 'he only looks scary.'],
  ['k9', 'AB', "Winter here isn't as long as winter in the north. Our spring comes ___.", 'earlier', '-later', '^latest', "isn't as long as", 'cmp winter in the north', 'our winter is shorter.'],
  ['ka1', 'A', 'Lily is twelve. Rose is as old as Lily, so Rose is ___.', 'twelve', '-eleven', '-thirteen', 'as old as', '', 'the same age.'],
  ['ka2', 'A', "The blue hat isn't as cheap as the red one, so it costs ___.", 'more', '-less', '-the same', "isn't as cheap as", '', 'it is more expensive.'],
  ['ka3', 'A', "Ben can't run as fast as Tom. ___ always waits for him at the finish.", 'Tom', '-Ben', '-Nobody', "can't run as fast as", '', 'Ben is slower.'],
  ['ka4', 'A', "I can't lift it! This box is as heavy as a ___.", 'car', '-feather', '-leaf', "can't lift it", ''],
  ['ka5', 'A', "The lift is as slow as a ___. Let's walk!", 'snail', '-rocket', '-horse', 'as slow as', '', 'it is not fast.'],
  ['ka6', 'A', "The shop isn't as far as the school. Let's meet at the ___. It is nearer.", 'shop', '-school', '-river', "isn't as far as", '', 'the shop is nearer.'],
  ['ka7', 'A', 'The new boots are as ___ as the old ones, so my feet are still dry and warm.', 'good', '-bad', '^better', 'dry and warm', 'as as the old ones'],
  ['ka8', 'A', "My soup isn't as hot as yours, so I can eat it ___ than you.", 'sooner', '-later', '^latest', "isn't as hot as", 'cmp than', 'my soup is colder.'],
  ['ka9', 'A', "Our dog is as big as a small horse! It can't sleep in a ___ bed.", 'tiny', '-big', '-huge', 'as big as a small horse', '', 'it is a very big dog.'],
  ['kb1', 'B', 'The new lift is twice as fast as the old one, so the ride takes half the ___.', 'time', '-speed', '-distance', 'twice as fast', '', 'we get there sooner.'],
  ['kb2', 'B', 'This route is twice as long as that one, so it takes ___ time.', 'more', '-less', '^least', 'twice as long', 'cmp that one', 'it is much longer.'],
  ['kb3', 'B', "The second film wasn't quite as good as the first. I liked the first one a little ___.", 'more', '-less', '^most', "wasn't quite as good as", 'cmp a little', 'the first film was better.'],
  ['kb4', 'B', "I don't ski as often as I used to. I skied ___ last year.", 'more', '-less', '^least', "don't ski as often as I used to", 'cmp last year', 'I ski less now.'],
  ['kb5', 'B', "She isn't as careful as her brother, so ___ has more accidents.", 'she', '-he', '-nobody', "isn't as careful as", '', 'her brother is more careful.'],
  ['kb6', 'B', "He doesn't speak English as well as his sister, so ___ should call the hotel.", 'she', '-he', '-nobody', "doesn't speak English as well as", '', 'her English is better.'],
  ['kb7', 'B', 'Nothing is as ___ as a warm bed after a day in the snow.', 'nice', '-terrible', '^nicer', 'a warm bed', 'as as a warm bed'],
  ['kb8', 'B', 'No other peak here is as high as Snow Peak. It is the ___ of them all.', 'highest', '-lowest', '^lower', 'No other peak', 'sup of them all', 'all the others are lower.'],
  ['kb9', 'B', 'Few people ski as well as Mai. She is one of the ___ skiers in town.', 'best', '-worst', '-slowest', 'Few people ski as well as', '', 'most people are not so good.'],
  ['kb10', 'B', "The tickets aren't as expensive as they were last year. We paid ___ this time.", 'less', '-more', '^most', "aren't as expensive as", 'cmp last year', 'they are cheaper now.'],
  ['kb11', 'B', "Be careful! The ice isn't as thick as it looks. It can't ___ you.", 'hold', '-hurt', '-reach', "isn't as thick as it looks", '', 'the ice is thin.'],
  ['kb12', 'B', "The longer path isn't as busy as the short one, so we will meet ___ people there.", 'fewer', '-more', '^most', "isn't as busy as", 'cmp the short one', 'the longer path is quiet.'],
];
const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');
const rowOf = new Map([...L1.map((r) => [r[0], [...r, 1]]), ...L3.map((r) => [r[0], [...r.slice(0, 8), r[8] || '', 3]])]);
/** The ids of the word gates of a level that this child reads: level 1 and 2 use the first list, level 3 the one with as … as. */
export const senseIds = (level, grade) => (level >= 3 ? L3 : L1).filter((r) => r[1].includes(bandOf(grade))).map((r) => r[0]);
export const formIds = () => COMPARE.map((r) => 'f' + r[0]);

const quote = (s) => `"${s}"`;
/** The line after a wrong word: it names the words of the sentence that decide. Returns { line, mark }. */
function whyWord(q, word) {
  if (q.kind === 'form') {
    const more = word.startsWith('more '), long = q.right.startsWith('more ');
    return { mark: 'than', line: word.startsWith('most ') ? `${quote('Than')} compares two things, so not ${quote(word)}.` : /^(good|bad|far)$/.test(q.adj) ? `${quote(q.adj)} is special. It does not follow the rule.` : long ? 'This is a long word. It takes "more", and the word does not change.' : more ? 'This is a short word. It takes -er, not "more".' : `Look at the letters: ${quote(q.right)} is the right way to write it.` };
  }
  if (!q.lure.get(word)) { const line = q.means ? `${quote(q.see)}: ${q.means}` : `Look at ${quote(q.see)}.`; return { mark: q.see, line }; }
  const [kind, p] = q.rule, w = quote(word);
  return { mark: p, line: kind === 'sup' ? `${quote(p)}: one out of many, so not ${w}.` : kind === 'the' ? `${quote(p)} goes with another word that compares, not with ${w}.` : kind === 'as' ? `Between "as" and "as" we use the plain word, not ${w}.` : kind === 'very' ? `After "very" we use the plain word, not ${w}.` : `${quote(p)}: we compare two things, so not ${w}.` };
}
/** A gate with words. a: the lane of the answer (or by chance). Returns { id, kind, text (with ___), said, right, signs, a, half, why(i), marks, full }. half: the
 *  lanes that fit when only half of the sentence is understood. */
export function wordGate(id, { a = -1, rnd = Math.random } = {}) {
  const form = id[0] === 'f', r = form ? COMPARE.find((x) => 'f' + x[0] === id) : rowOf.get(id); if (!r) return null; const at = a < 0 ? Math.floor(rnd() * 3) % 3 : a, right = form ? r[1] : r[3], lures = form ? [r[2], r[3]] : [r[4].slice(1), r[5].slice(1)], signs = mixed(lures, rnd); signs.splice(at, 0, right);
  const text = form ? r[4] : r[2], q = { id, kind: form ? 'form' : 'sense', idea: form ? 'form' : r[7].split(' ')[0] || 'as', adj: form ? r[0] : '', text, right, signs, a: at, full: text.replace('___', right) };
  if (!form) { q.lure = new Map([[r[4].slice(1), r[4][0] === '^'], [r[5].slice(1), r[5][0] === '^']]); q.see = r[6]; q.rule = [r[7].split(' ')[0], r[7].split(' ').slice(1).join(' ')]; q.means = r[8] && r[9] ? r[8] : ''; }
  q.half = form ? [at] : [at, signs.indexOf(lures[0])]; q.marks = form ? ['than'] : [q.see]; q.why = (i) => whyWord(q, signs[i]); return q;
}

// ---------------------------------------------------------------- gates without words
export const COLOURS = ['red', 'blue', 'yellow'];
/** The words of every quality: [plain, more of it, most of it, plain (small), less of it, least of it]. */
const SAY = { h: ['tall', 'taller', 'tallest', 'short', 'shorter', 'shortest'], w: ['wide', 'wider', 'widest', 'narrow', 'narrower', 'narrowest'], age: ['old', 'older', 'oldest', 'new', 'newer', 'newest'] };
const ATTRS = ['h', 'w', 'age'], most = (gs, k) => Math.max(...gs.map((g) => g[k])), least = (gs, k) => Math.min(...gs.map((g) => g[k]));
const one = (gs, r) => `the ${gs[r].colour} one`, just = 'is only there to compare.';
// A clause: { s: its words, ok(i): is it true of gate i, bad(i): what to say when it is not }.
const cmp = (gs, k, up, r) => { const w = k === 'flags' ? (up ? 'more flags' : 'fewer flags') : SAY[k][up ? 1 : 4]; return { s: `${w} than ${one(gs, r)}`, w, ok: (i) => i !== r && (up ? gs[i][k] > gs[r][k] : gs[i][k] < gs[r][k]), bad: (i) => (i === r ? just : k === 'flags' ? `doesn't have ${w} than ${one(gs, r)}.` : `isn't ${w} than ${one(gs, r)}.`) }; };
const notTop = (gs, k, up) => { const w = SAY[k][up ? 2 : 5], v = up ? most(gs, k) : least(gs, k); return { s: `not the ${w}`, w, ok: (i) => gs[i][k] !== v, bad: () => `is the ${w} one.` }; };
const same = (gs, k, r) => ({ s: k === 'flags' ? `as many flags as ${one(gs, r)}` : `as ${SAY[k][0]} as ${one(gs, r)}`, ok: (i) => i !== r && gs[i][k] === gs[r][k], bad: (i) => (i === r ? just : k === 'flags' ? "doesn't have the same number of flags." : gs[i][k] > gs[r][k] ? `is ${SAY[k][1]} than ${one(gs, r)}.` : `isn't as ${SAY[k][0]} as ${one(gs, r)}.`) });
const lessThan = (gs, k, r, short = false) => ({ s: short ? `not as ${SAY[k][0]}` : `isn't as ${SAY[k][0]} as ${one(gs, r)}`, ok: (i) => i !== r && gs[i][k] < gs[r][k], bad: (i) => (i === r ? just : gs[i][k] > gs[r][k] ? `is ${SAY[k][1]} than ${one(gs, r)}.` : `is as ${SAY[k][0]} as ${one(gs, r)}.`) });
/** The frames: all(gs) lists every sentence of this kind about these three gates, each { text, parts: [clauses] }. need: ranks that may be equal ('=') or not. */
export const FRAMES = [
  { id: 'p0', level: 2, band: '', all: (gs) => ATTRS.flatMap((k) => [2, 5].map((n) => ({ text: `Take the ${SAY[k][n]} gate.`, parts: [{ s: SAY[k][n], ok: (i) => gs[i][k] === (n === 2 ? most(gs, k) : least(gs, k)), bad: () => `isn't the ${SAY[k][n]} one.` }], easy: true }))) },
  { id: 'p1', level: 2, band: 'AB', all: (gs) => ATTRS.flatMap((k) => [true, false].flatMap((up) => [0, 1, 2].map((r) => { const a = cmp(gs, k, up, r), b = notTop(gs, k, up); return { text: `Take the gate that is ${a.s}, but ${b.s}.`, parts: [a, b] }; }))) },
  { id: 'p2', level: 2, band: 'AB', all: (gs) => ATTRS.flatMap((k) => ATTRS.filter((m) => m !== k).flatMap((m) => [true, false].flatMap((up) => [true, false].flatMap((un) => [0, 1, 2].map((r) => { const a = cmp(gs, k, up, r), b = cmp(gs, m, un, r); return { text: `Take the gate that is ${a.w} and ${b.w} than ${one(gs, r)}.`, parts: [{ ...a, s: a.w }, { ...b, s: b.w }], pair: true }; }))))) },
  { id: 'p3', level: 2, band: 'AB', all: (gs) => ATTRS.flatMap((k) => ATTRS.filter((m) => m !== k).flatMap((m) => [2, 5].flatMap((n) => [1, 4].map((q) => { const v = n === 2 ? most(gs, k) : least(gs, k), out = gs.findIndex((x) => x[k] === v), rest = [0, 1, 2].filter((i) => i !== out), up = q === 1, best = (up ? Math.max : Math.min)(...rest.map((x) => gs[x][m])); return { text: `Don't take the ${SAY[k][n]} gate. Take the ${SAY[m][q]} of the other two.`, parts: [{ s: `Don't take the ${SAY[k][n]}`, ok: (i) => i !== out, bad: () => `is the ${SAY[k][n]} one.` }, { s: `the ${SAY[m][q]} of the other two`, ok: (i) => (up ? gs[i][m] >= best : gs[i][m] <= best), bad: () => `isn't the ${SAY[m][q]} of the two.` }] }; })))) },
  { id: 'p4', level: 2, band: 'AB', all: (gs) => ATTRS.flatMap((m) => [1, 4].flatMap((q) => [0, 1, 2].map((r) => { const rest = [0, 1, 2].filter((i) => i !== r), best = (q === 1 ? Math.max : Math.min)(...rest.map((x) => gs[x][m])); return { text: `The ${gs[r].colour} gate is closed. Take the ${SAY[m][q]} of the other two.`, parts: [{ s: `The ${gs[r].colour} gate is closed`, ok: (i) => i !== r, bad: () => 'is closed.' }, { s: `the ${SAY[m][q]} of the other two`, ok: (i) => (q === 1 ? gs[i][m] >= best : gs[i][m] <= best), bad: () => `isn't the ${SAY[m][q]} of the two.` }] }; }))) },
  { id: 'p5', level: 2, band: 'AB', all: (gs) => ATTRS.flatMap((k) => [2, 5].map((n) => { const s = [...gs.keys()].sort((a, b) => (gs[b][k] - gs[a][k]) * (n === 2 ? 1 : -1)); return { text: `Take the second ${SAY[k][n]} gate.`, parts: [{ s: `second ${SAY[k][n]}`, ok: (i) => i === s[1], bad: (i) => (i === s[0] ? `is the ${SAY[k][n]} one, not the second.` : `is the third one, not the second.`) }], half: [s[0], s[1]] }; })) },
  { id: 'p6', level: 2, band: 'B', all: (gs) => ATTRS.map((k) => ({ text: `Take the gate that is neither the ${SAY[k][2]} nor the ${SAY[k][5]}.`, parts: [{ s: `neither the ${SAY[k][2]}`, ok: (i) => gs[i][k] !== most(gs, k), bad: () => `is the ${SAY[k][2]} one.` }, { s: `nor the ${SAY[k][5]}`, ok: (i) => gs[i][k] !== least(gs, k), bad: () => `is the ${SAY[k][5]} one.` }] })) },
  { id: 'p7', level: 2, band: 'AB', all: (gs) => ATTRS.flatMap((k) => [2, 5].flatMap((n) => [true, false].flatMap((up) => [0, 1, 2].map((r) => { const a = cmp(gs, 'flags', up, r), b = notTop(gs, k, n === 2); return { text: `Take the gate that has ${a.s}, but is ${b.s}.`, parts: [a, b] }; })))) },
  { id: 'p8', level: 2, band: 'B', all: (gs) => ATTRS.flatMap((k) => [1, 4].flatMap((n) => [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]].map(([x, y, z]) => { const yes = n === 1 ? gs[x][k] > gs[y][k] : gs[x][k] < gs[y][k], s = `If the ${gs[x].colour} gate is ${SAY[k][n]} than ${one(gs, y)}`; return { text: `${s}, take the ${gs[z].colour} gate. If not, take ${one(gs, y)}.`, parts: [{ s, ok: (i) => i === (yes ? z : y), bad: (i) => (i === x ? 'is only in the question.' : `is wrong. Look at the ${gs[x].colour} gate and ${one(gs, y)} again.`) }], half: [z, y] }; }))) },
  { id: 'q1', level: 3, band: 'AB', eq: true, all: (gs) => [...ATTRS, 'flags'].flatMap((k) => [0, 1, 2].map((r) => { const a = same(gs, k, r); return { text: `Take the gate that ${k === 'flags' ? 'has' : 'is'} ${a.s}.`, parts: [a], easy: true }; })) },
  { id: 'q2', level: 3, band: 'AB', eq: true, all: (gs) => ATTRS.flatMap((k) => ATTRS.filter((m) => m !== k).flatMap((m) => [0, 1, 2].map((r) => { const a = same(gs, k, r), b = lessThan(gs, m, r, true); return { text: `Take the gate that is ${a.s}, but ${b.s}.`, parts: [a, b], pair: true }; }))) },
  { id: 'q3', level: 3, band: 'AB', eq: true, all: (gs) => ATTRS.flatMap((k) => [0, 1, 2].map((r) => { const a = lessThan(gs, k, r), b = same(gs, 'flags', r); return { text: `Take the gate that ${a.s}, but has just as many flags.`, parts: [a, { ...b, s: 'just as many flags' }], pair: true }; })) },
  { id: 'q4', level: 3, band: 'AB', eq: true, all: (gs) => ATTRS.flatMap((k) => ATTRS.filter((m) => m !== k).flatMap((m) => [1, 4].flatMap((n) => [0, 1, 2].map((r) => { const a = same(gs, k, r), b = cmp(gs, m, n === 1, r); return { text: `Take the gate that is ${a.s}, but ${b.w}.`, parts: [a, { ...b, s: b.w }], pair: true }; })))) },
  { id: 'q5', level: 3, band: 'AB', eq: true, all: (gs) => [['h', 'height'], ['age', 'age']].map(([k, n]) => { const lone = [0, 1, 2].filter((i) => gs.filter((x) => x[k] === gs[i][k]).length === 1); return { text: `Two gates are the same ${n}. Take the other one.`, parts: [{ s: `the same ${n}`, ok: (i) => lone.length === 1 && i === lone[0], bad: () => `is one of the two that are the same ${n}.` }] }; }) },
  { id: 'q6', level: 3, band: 'B', eq: true, twice: true, all: (gs) => [0, 1, 2].map((r) => ({ text: `Take the gate that is twice as old as ${one(gs, r)}.`, parts: [{ s: 'twice as old', ok: (i) => gs[i].age === gs[r].age * 2, bad: (i) => (i === r ? just : `is ${gs[i].age} years old, and ${one(gs, r)} is ${gs[r].age}.`) }] })) },
  { id: 'q7', level: 3, band: 'B', eq: true, all: (gs) => ATTRS.map((k) => ({ text: `No other gate is as ${SAY[k][0]} as the right one.`, parts: [{ s: 'No other gate', ok: (i) => gs.every((x, j) => j === i || x[k] < gs[i][k]), bad: () => `isn't the ${SAY[k][2]} one.` }] })) },
  { id: 'q8', level: 3, band: 'A', eq: true, all: (gs) => ATTRS.map((k) => ({ text: `Take the gate that isn't as ${SAY[k][0]} as the other two.`, parts: [{ s: `isn't as ${SAY[k][0]}`, ok: (i) => gs.every((x, j) => j === i || x[k] > gs[i][k]), bad: () => `isn't the ${SAY[k][5]} one.` }] })) },
];
export const pictureIds = (level, grade) => FRAMES.filter((f) => f.level === level && f.band.includes(bandOf(grade))).map((f) => f.id);
const AGES = [[1, 12, 80], [2, 15, 90], [3, 20, 70], [4, 18, 100], [5, 25, 60]];
/** Three gates. eq: some of them are the same in one thing or another. h and w are 0-2, age in years, flags 1-4. */
export function threeGates(rnd = Math.random, { eq = false, twice = false } = {}) {
  const ranks = (max) => { const o = mixed([0, 1, 2], rnd); if (eq && rnd() < 0.7) { const i = Math.floor(rnd() * 3) % 3; o[i] = o[(i + 1) % 3]; } return o.map((v) => Math.min(v, max)); };
  const colours = mixed(COLOURS, rnd), h = ranks(2), w = ranks(2), a = ranks(2), f = ranks(2), ages = pick(AGES, rnd), low = 1 + Math.floor(rnd() * 2) % 2; let age = a.map((v) => ages[v]);
  if (twice) { const b = pick([10, 20, 30, 40], rnd); age = mixed([b, b * 2, b + 2], rnd); } return colours.map((colour, i) => ({ colour, h: h[i], w: w[i], age: age[i], flags: low + f[i] }));
}
const fits = (s) => [0, 1, 2].filter((i) => s.parts.every((p) => p.ok(i)));
/** Is this sentence worth asking about these gates? Exactly one gate fits, and every clause is needed. (Two clauses about the SAME other gate can never both be
 *  needed among three gates: there one of the two must leave two gates open. s.pair marks those sentences.) */
export const fairGate = (s) => { if (fits(s).length !== 1) return false; if (s.parts.length < 2) return true; const open = s.parts.map((p) => fits({ parts: [p] }).length > 1); return s.pair ? open.some(Boolean) : open.every(Boolean); };
/** A gate without words, of one of these frames (ids in the order of wish). a: the lane of the answer. */
export function pictureGate(ids, { a = -1, rnd = Math.random } = {}) {
  for (let n = 0; n < 400; n++) {
    const f = FRAMES.find((x) => x.id === ids[Math.floor(n / 60) % ids.length]), gs = threeGates(rnd, f), at = a < 0 ? Math.floor(rnd() * 3) % 3 : a, s = mixed(f.all(gs), rnd).find(fairGate); if (!s) continue;
    // the same three gates in another order: the sentence is found again by its text
    const was = fits(s)[0], order = [0, 1, 2].filter((i) => i !== was); order.splice(at, 0, was); const gates = order.map((i) => gs[i]), t = f.all(gates).find((x) => x.text === s.text && fairGate(x)); if (!t || fits(t)[0] !== at) continue;
    const half = t.half || t.parts.map((p) => fits({ parts: [p] })).find((l) => l.length > 1) || [];
    return { id: f.id, kind: 'picture', idea: f.id, text: t.text, full: t.text, gates, a: at, easy: !!t.easy, half: half.length > 1 ? half : [at, (at + 1) % 3], marks: t.parts.map((p) => p.s), ...(t.lit ? { lit: t.lit, olaf: t.olaf || '', yeti: t.yeti || '', first: t.first || '' } : {}),
      why: (i) => { const p = t.parts.find((x) => !x.ok(i)) || t.parts[0], b = p.bad(i); return { mark: p.s, line: /^[A-Z]/.test(b) ? b : `The ${gates[i].colour} gate ${b}` }; } };
  }
  return null;
}
/** Any gate by its id. */
export const makeGate = (id, o) => (/^[pq]\d/.test(id) ? pictureGate([id, id[0] + '1'], o) : wordGate(id, o));

// ---------------------------------------------------------------- the plan of a visit
/** The lanes of the twelve answers: every lane four times. */
export const laneBag = (rnd = Math.random, n = GATES) => mixed(Array.from({ length: n }, (_, i) => i % 3), rnd);
/** What stands at each of the twelve gates: 'form', 'sense' or 'picture', run by run: warm-up, the idea of the level twice as much, a finale. */
export function gatePlan(level, rnd = Math.random) {
  if (level === 1) return ['form', 'sense', 'sense', 'sense', ...mixed(['form', 'sense', 'sense', 'sense'], rnd), 'sense', 'sense', 'sense', 'sense'];
  if (level === 2) return ['sense', 'picture', 'sense', 'picture', 'picture', 'picture', 'picture', 'sense', 'picture', 'picture', 'picture', 'picture'];
  return ['sense', 'picture', 'sense', 'sense', ...mixed(['picture', 'picture', 'sense', 'sense'], rnd), ...mixed(['picture', 'picture', 'sense', 'sense'], rnd)];
}
/** Another gate with the same idea as one that went wrong (never the same sentence). */
export function sameIdea(id, level, grade, used, rnd = Math.random) {
  if (/^[pq]\d/.test(id)) return id; const idea = wordGate(id, { a: 0 }).idea, list = id[0] === 'f' ? formIds() : [...senseIds(1, grade), ...senseIds(3, grade)], near = list.filter((x) => x !== id && !used.includes(x) && wordGate(x, { a: 0 }).idea === idea);
  const own = near.filter((x) => (x[0] === 'k') === (id[0] === 'k')); return pick(own.length ? own : near.length ? near : list.filter((x) => x !== id), rnd);
}

// ---------------------------------------------------------------- the free slope between two gates
export const BLOCKS = ['rock', 'pine', 'snowman', 'log'];
/** Rows of things on the slope, one behind the other. Each row: { items: [{ lane, kind }], ice, safe } where safe is a lane without danger, at most one lane from
 *  the safe lane of the row before. Kinds: the BLOCKS, crystal, air (a big crystal high up: only in a jump), ramp, penguin (walks between lane and to). */
export function slopeRows(rnd = Math.random, { level = 1, n = 4, lane = 1, rich = false } = {}) {
  const rows = []; let p = lane, trick = level === 3 && n >= 4 ? (rnd() < 0.5 ? 'ramp' : 'ice') : level === 2 && rnd() < 0.6 ? 'penguin' : ''; const at = trick ? (trick === 'penguin' ? 1 + Math.floor(rnd() * (n - 1)) : Math.floor(rnd() * (n - 3 + 1)) % (n - 2)) : -1;
  while (rows.length < n) {
    const k = rows.length, items = [];
    if (k === at && trick === 'ramp') {
      const side = p === 1 ? (rnd() < 0.5 ? 0 : 2) : 1; rows.push({ items: [{ lane: p, kind: 'ramp' }], ice: false, safe: p });
      rows.push({ items: [{ lane: p, kind: pick(['rock', 'log'], rnd) }, { lane: p, kind: 'air' }, { lane: side, kind: 'crystal' }], ice: false, safe: side }); rows.push({ items: [{ lane: p, kind: 'crystal' }], ice: false, safe: p === 1 ? 1 : side }); p = rows[rows.length - 1].safe; continue;
    }
    if (k === at && trick === 'ice') {
      const e = p === 1 ? (rnd() < 0.5 ? 0 : 2) : p; rows.push({ items: [{ lane: e, kind: 'crystal' }, { lane: 1, kind: pick(['rock', 'snowman'], rnd) }], ice: true, safe: e }); rows.push({ items: [{ lane: 2 - e, kind: 'crystal' }, { lane: 2 - e, kind: 'crystal', plus: true }], ice: true, safe: e }); p = e; continue;
    }
    const turn = rnd() < 0.55 ? pick([-1, 1], rnd) : 0; p = Math.max(0, Math.min(2, p + turn));
    if (k === at && trick === 'penguin' && p !== 1) { items.push({ lane: p === 0 ? 1 : 0, to: p === 0 ? 2 : 1, kind: 'penguin' }, { lane: p, kind: 'crystal' }); rows.push({ items, ice: false, safe: p }); continue; }
    if (rnd() < (rich ? 1 : 0.85)) items.push({ lane: p, kind: 'crystal' }); let free = 0;
    for (const l of [0, 1, 2]) if (l !== p) { const q = rnd(); if (q < (rich ? 0.22 : 0.42)) items.push({ lane: l, kind: pick(BLOCKS, rnd) }); else if (q < (rich ? 0.8 : 0.55)) items.push({ lane: l, kind: 'crystal' }); else free += 1; }
    rows.push({ items, ice: false, safe: p, free });
  }
  return rows.slice(0, Math.max(n, at + 3));
}
/** On ice one push takes the sledge to the edge of the run. */
export const steer = (lane, dir, ice) => (ice ? (dir < 0 ? 0 : 2) : Math.max(0, Math.min(2, lane + dir)));

/** Tasks for a second reader: node tests/deep_print.mjs slide <level> <grade> <seed>. */
export function sample(level, grade, rnd = Math.random) {
  if (level > 3) return lateSample(level, grade, rnd); const out = [], word = (id) => { const q = wordGate(id, { rnd }); out.push({ id, ask: `${q.text}   [ ${q.signs.join(' | ')} ]`, answer: q.right }); };
  if (level !== 2) for (const id of senseIds(level, grade)) word(id); if (level === 1) for (const id of formIds()) word(id);
  if (level > 1) for (const id of pictureIds(level, grade)) for (let k = 0; k < 3; k++) { const q = pictureGate([id], { rnd }); out.push({ id, ask: `${q.text}\n     ${q.gates.map((g) => `${g.colour}: ${['low', 'middle', 'high'][g.h]}, ${['narrow', 'middle', 'wide'][g.w]}, ${g.age} years, ${g.flags} flags`).join('\n     ')}`, answer: q.gates[q.a].colour }); }
  return out;
}

// ================================================================ level 4: the sledge taxi
// A passenger tells her PROBLEM, never the path; the child works out what kind of path she needs. A fork shows three trail signs with three facts each
// (never a word). Every wish is an attribute with a direction: '-' little of it, '+' much of it, '=' the middle one. With two wishes one sign fits both,
// one only the first and one only the second, so half of the text always leaves two paths.
/** The facts on a trail sign. show: what stands for the ranks 0, 1, 2; no / yes: why a path is wrong for somebody who wants little / much of it;
 *  less / more: the path she wants is the … one; vi: the line under the first signs. */
export const FACTS = {
  bump: { vi: 'độ xóc', no: 'this path is full of bumps.', yes: 'this path has no bumps at all.', less: 'smoother', more: 'bumpier' },
  km: { vi: 'số km', no: 'this path is much too long.', yes: 'this path is much too short.', less: 'shorter', more: 'longer' },
  slope: { vi: 'độ dốc', no: 'this path is very steep.', yes: "this path isn't steep at all.", less: 'flatter', more: 'steeper' },
  crowd: { vi: 'số người', no: 'there is a crowd on this path.', yes: 'there is nobody on this path.', less: 'quieter', more: 'busier' },
  temp: { vi: 'nhiệt độ', no: 'it is too warm on this path.', yes: 'it is freezing on this path.', less: 'colder', more: 'warmer' },
  bend: { vi: 'khúc cua', no: 'this path has a lot of bends.', yes: 'this path has no bends.', less: 'straighter', more: 'more exciting' },
};
const KM = [[2, 5, 9], [1, 4, 8], [3, 6, 12]], TEMPS = [[-19, -9, 4], [-22, -8, 6], [-17, -7, 3]], CROWDS = [[0, 5, 30], [0, 4, 25], [0, 6, 40]];
// [id, band, who, pace, [text, wish: words, …], [text, wish: words, …], what she says about the speed, goodbye]. pace: + wants to go faster, - slower.
const RIDES = [
  ['v1', 'AB', 'bird', '-', ["I'm carrying my three eggs, and I must be home in five minutes!", 'bump-:three eggs', 'km-:in five minutes'], ['Look, my first baby is out! He has no feathers yet, and loud people scare him.', 'temp+:no feathers yet', 'crowd-:loud people scare him'], 'Slower, please! My eggs are jumping up and down.', 'What a quiet, warm ride. Thank you!'],
  ['v2', 'AB', 'frog', '+', ['Flat paths make me sleepy. And I love jumping over bumps!', 'slope+:Flat paths make me sleepy', 'bump+:love jumping over bumps'], ['Now I want to turn left and right all the time. And I want everybody to see me!', 'bend+:turn left and right', 'crowd+:everybody to see me'], 'Is that all? Faster, faster!', 'Everybody saw me! Did you see that?'],
  ['v3', 'AB', 'snail', '-', ["I'm so small that people often step on me. And I always feel sick on bends.", 'crowd-:people often step on me', 'bend-:feel sick on bends'], ["This is my holiday, so I'm not in a hurry. But I'll fall off if the path is too steep!", "km+:not in a hurry", 'slope-:too steep'], 'Slow down, please. Snails are never this fast!', 'That was the best day of my holiday.'],
  ['v4', 'AB', 'rabbit', '+', ["I'm late! School starts in five minutes, and I've forgotten my coat.", 'km-:in five minutes', "temp+:forgotten my coat"], ["There is no school today! So let's take a long way home. And I love steep hills!", 'km+:a long way home', 'slope+:love steep hills'], "Can't you go any faster? I'm late!", 'No school and a long ride. What a day!'],
  ['v5', 'AB', 'cat', '-', ["I'd like to sleep for an hour. Please don't shake me.", 'km+:sleep for an hour', "bump-:don't shake me"], ["I want to lie in the sun now. And I don't like it when people take photos of me.", 'temp+:lie in the sun', "crowd-:don't like it when people"], "Drive more slowly, please. I'm trying to sleep.", 'I had a lovely dream. Goodbye!'],
  ['v6', 'AB', 'dog', '+', ["I want to meet lots of people! But I've eaten too much, so please don't shake me.", 'crowd+:meet lots of people', "bump-:don't shake me"], ["I'm too hot in my thick coat. And flat paths are boring!", 'temp-:too hot', 'slope+:flat paths are boring'], "Let's go faster than the wind!", 'I have twenty new friends now!'],
  ['v7', 'AB', 'owl', '-', ["I sleep in the daytime, so I can't stand noise. And my glasses fall off on every bump.", "crowd-:can't stand noise", 'bump-:on every bump'], ["I'm telling you a long story, so there is no hurry. But I forget it when we turn!", 'km+:there is no hurry', 'bend-:forget it when we turn'], 'Not so fast, my friend. We have a lot of time.', 'And that was the end of my story.'],
  ['v8', 'AB', 'sheep', '+', ["I'm selling ice cream. It mustn't melt, and I need lots of customers.", "temp-:mustn't melt", 'crowd+:lots of customers'], ["I've sold everything! Take me home quickly, please. And I hate turning!", 'km-:home quickly', 'bend-:hate turning'], 'Hurry up, please! My ice cream is melting.', 'You are the best driver in the mountains!'],
  ['w1', 'A', 'penguin', '+', ["It's too warm for me here! And I don't want to meet anybody.", 'temp-:too warm for me', "crowd-:don't want to meet anybody"], ["My mum can't wait long with the fish! But straight paths are boring.", "km-:can't wait long", 'bend+:straight paths are boring'], 'Please go faster! I can smell the fish.', 'Mum, look! I came by taxi!'],
  ['w2', 'A', 'sheep', '-', ['This is my first time on a sledge. Nothing steep and no bends, please!', 'slope-:Nothing steep', 'bend-:no bends'], ['That was easy! Now I want a path that is steeper, but not the steepest one.', 'slope=:steeper, but not the steepest'], "Not so fast! It's my first time.", 'I want to do that again tomorrow!'],
  ['w3', 'A', 'rabbit', '+', ["This is an ice cream cake. Keep it cold, and don't shake it!", 'temp-:Keep it cold', "bump-:don't shake it"], ["The party starts in three minutes! And don't go through a crowd. Everybody wants my cake!", 'km-:in three minutes', "crowd-:don't go through a crowd"], 'Can you go faster? I can hear the music!', 'The cake is still beautiful. Come in!'],
  ['w4', 'A', 'cat', '-', ['I take photos of faces, so I need a lot of people. But steep hills scare me.', 'crowd+:a lot of people', 'slope-:steep hills scare me'], ["Now I want a photo of a road that looks like a snake. And I've got all day.", 'bend+:looks like a snake', "km+:got all day"], "Slow down! I can't take photos at this speed.", 'You are in my best photo!'],
  ['w5', 'A', 'frog', '+', ["I'm a summer animal, so I need some sun. And I want to fly over bumps!", 'temp+:need some sun', 'bump+:fly over bumps'], ["The café closes in five minutes! And I've got soup in my bag, so don't turn too much.", 'km-:in five minutes', "bend-:don't turn too much"], "Faster, please! I'm getting cold.", 'Would you like some soup?'],
  ['w6', 'A', 'bird', '-', ["I can't fly today. My wing hurts on every bump, and I'm afraid of steep hills.", 'bump-:hurts on every bump', 'slope-:afraid of steep hills'], ["I'm much better now! I want lots of bends, and I'm not in a hurry.", 'bend+:lots of bends', 'km+:not in a hurry'], 'Ouch! Can you go more slowly, please?', 'Look, I can fly again!'],
  ['x1', 'B', 'owl', '-', ["I haven't slept all night, so I need peace and quiet. The longer the ride, the better!", 'crowd-:peace and quiet', 'km+:The longer the ride'], ["I feel ten years younger! Give me a steep path, as long as we don't have to turn.", 'slope+:a steep path', "bend-:as long as we don't have to turn"], 'Nobody can sleep at this speed. Slow down!', "I haven't had so much fun for years."],
  ['x2', 'B', 'dog', '+', ["I can't stand hot weather. And the more often we turn, the happier I am!", "temp-:can't stand hot weather", 'bend+:the more often we turn'], ["I've lost my family. The more people we meet, the sooner we'll find them. But no more bumps, I feel sick!", 'crowd+:The more people we meet', 'bump-:no more bumps'], "I'd be even happier if you went faster.", "There they are! I'll never forget you."],
  ['x3', 'B', 'rabbit', '-', ['This vase is two hundred years old, and one bump can break it. The museum closes in six minutes!', 'bump-:one bump can break it', 'km-:in six minutes'], ["It was already closed. Now we've got plenty of time, but steep hills are too dangerous for the vase.", 'km+:plenty of time', 'slope-:too dangerous'], "If you don't slow down, the vase will break!", 'Two hundred years old, and not one crack!'],
  ['x4', 'B', 'sheep', '-', ["Somebody has just cut my wool, so I'm freezing! And I don't want anybody to see me like this.", "temp+:I'm freezing", "crowd-:don't want anybody to see me"], ["Actually, I look great! Everybody should see me. But I'd fall off on a steep path.", 'crowd+:Everybody should see me', "slope-:I'd fall off"], 'Slow down, or the wind will take my hat!', 'They liked my new look!'],
  ['x5', 'B', 'frog', '+', ["They say that frogs can't ski. The steeper and the bumpier, the better!", 'slope+:The steeper', 'bump+:the bumpier'], ['My legs are so tired that I need a rest. Nothing steep, and no turning, please.', 'slope-:Nothing steep', 'bend-:no turning'], 'A snail would be faster than you!', 'Frogs CAN ski. Tell everybody!'],
  ['x6', 'B', 'penguin', '+', ["I'm shy, so I'd rather not meet anybody. And this sun is making me ill.", "crowd-:rather not meet anybody", 'temp-:this sun is making me ill'], ['My boat leaves in four minutes! But I feel sick if we keep turning.', 'km-:in four minutes', 'bend-:sick if we keep turning'], "If we don't go faster, I'll miss my boat.", 'I can see the boat. Thank you so much!'],
  ['z1', 'A', 'yeti', '-', ["I'm the Yeti! It's too warm for me here. And nobody visits me, so I want to meet people.", 'temp-:too warm for me', 'crowd+:want to meet people'], ['They all waved at me! Now I want to jump over bumps. But steep hills scare me.', 'bump+:jump over bumps', 'slope-:steep hills scare me'], "Slow down, please! I'm a little scared.", 'Nobody ran away from me today!'],
  ['z2', 'A', 'yeti', '+', ["I'm the Yeti, and this is my first ride. I've got all day, but steep hills scare me.", "km+:got all day", 'slope-:steep hills scare me'], ["I'm hungry! My soup is ready in two minutes. And my fur is too warm for the sun.", 'km-:in two minutes', 'temp-:too warm for the sun'], 'I like this! Can you go faster?', 'Come and see me at night!'],
  ['z3', 'B', 'yeti', '-', ["I'm the Yeti. I'd love to make some friends, but I can't stand warm weather.", 'crowd+:make some friends', "temp-:can't stand warm weather"], ["They weren't afraid of me at all! Give me some bumps, as long as it isn't steep.", 'bump+:Give me some bumps', "slope-:as long as it isn't steep"], "Slow down, please! I'm braver than I look, but not much.", 'It was the first time that nobody ran away!'],
  ['z4', 'B', 'yeti', '+', ["I'm the Yeti. I've waited a hundred years for this, so don't hurry. But I'm afraid of steep hills.", "km+:don't hurry", 'slope-:afraid of steep hills'], ["My soup will be cold if we aren't there in two minutes. And find a path as cold as my home!", 'km-:in two minutes', 'temp-:as cold as my home'], 'I love this! Could you go a bit faster?', 'Come and see me one night!'],
];
const KEEP_LINES = ["This speed is just right. Please don't change it!", 'Not too fast and not too slow. Perfect!'];
/** Facts that would make somebody think twice (soup in a bag and a bumpy path) never stand on the signs of that fork. */
const NOT = { v0: 'slope bend', v1: 'slope bend|bump', v3: 'bump|', v5: 'crowd|', v6: 'bend|', w3: 'slope bend|bump', w5: '|bump', w6: '|bump', x1: 'bump|', x2: '|bend', x3: 'slope bend|bump', x5: '|bump', x6: '|bump', z4: 'bump|' };
const TRIAL_RIDE = ['v0', '', 'bird', '-', ["I'm carrying my eggs. I need the smoothest path!", 'bump-:the smoothest path'], null, '', ''];
export const PLEASED = 5;
export const WHO = { bird: 'The bird', frog: 'The frog', snail: 'The snail', rabbit: 'The rabbit', cat: 'The cat', dog: 'The dog', owl: 'The owl', sheep: 'The sheep', penguin: 'The penguin', yeti: 'The Yeti', olaf: 'Olaf' };
const rideOf = (id) => (id === 'v0' ? TRIAL_RIDE : RIDES.find((r) => r[0] === id)), wishOf = (s) => { const i = s.indexOf(':'), key = s.slice(0, i); return { k: key.slice(0, -1), dir: key.slice(-1), s: s.slice(i + 1) }; };
export const rideIds = (grade, { yeti = false, pace = '' } = {}) => RIDES.filter((r) => r[1].includes(bandOf(grade)) && (r[2] === 'yeti') === yeti && (!pace || r[3] === pace)).map((r) => r[0]);
export const paceOf = (id) => rideOf(id)[3];
/** Does a path with rank v please this wish? alone: it is the only wish, then it must be the best of the three. */
const pleases = (w, v, alone, all) => (w.dir === '=' ? v === 1 : alone ? v === (w.dir === '-' ? Math.min(...all) : Math.max(...all)) : w.dir === '-' ? v === 0 : v === 2);
/** One fork: the text of a passenger and three trail signs. part 0 or 1. Returns the same fields as the other gates, and paths: [{ k: rank }], facts: the three
 *  rows of the signs, nums: the numbers behind the ranks of km, crowd and temp. */
export function rideGate(id, part = 0, { a = -1, rnd = Math.random } = {}) {
  const r = rideOf(id), [text, ...list] = r[4 + part], wishes = list.map(wishOf), at = a < 0 ? Math.floor(rnd() * 3) % 3 : a, order = mixed([0, 1, 2].filter((i) => i !== at), rnd), paths = [{}, {}, {}], good = (w) => (w.dir === '-' ? 0 : 2);
  if (wishes.length === 2) { paths[at] = { [wishes[0].k]: good(wishes[0]), [wishes[1].k]: good(wishes[1]) }; paths[order[0]] = { [wishes[0].k]: good(wishes[0]), [wishes[1].k]: 2 - good(wishes[1]) }; paths[order[1]] = { [wishes[0].k]: 2 - good(wishes[0]), [wishes[1].k]: good(wishes[1]) }; }
  else { const w = wishes[0], v = w.dir === '=' ? 1 : good(w), rest = mixed([0, 1, 2].filter((x) => x !== v), rnd); paths[at][w.k] = v; paths[order[0]][w.k] = rest[0]; paths[order[1]][w.k] = rest[1]; }
  const facts = wishes.map((w) => w.k), more = mixed(Object.keys(FACTS).filter((k) => !facts.includes(k) && !((NOT[id] || '|').split('|')[part] || '').includes(k)), rnd).slice(0, 3 - facts.length); for (const k of more) { const v = mixed([0, 1, 2], rnd); paths.forEach((p, i) => { p[k] = v[i]; }); }
  const row = Object.keys(FACTS).filter((k) => facts.includes(k) || more.includes(k)), ok = (i) => wishes.every((w) => pleases(w, paths[i][w.k], wishes.length < 2, paths.map((p) => p[w.k])));
  return { id, part, base: id, who: r[2], kind: 'fork', idea: `${id}:${part}`, text, full: text, paths, facts: row, nums: { km: pick(KM, rnd), temp: pick(TEMPS, rnd), crowd: pick(CROWDS, rnd) }, wishes, a: at, ok, half: [at, order[0]], marks: wishes.map((w) => w.s), speed: r[6], bye: r[7],
    why: (i) => { const w = wishes.find((x) => !pleases(x, paths[i][x.k], wishes.length < 2, paths.map((p) => p[x.k]))) || wishes[0], v = paths[i][w.k], f = FACTS[w.k]; return { mark: w.s, fact: w.k, line: `"${w.s}": ${w.dir === '=' ? (v === 2 ? 'this is the steepest path of all.' : f.yes) : v === 1 ? `there is a ${w.dir === '-' ? f.less : f.more} path.` : w.dir === '-' ? f.no : f.yes}` }; } };
}
/** Six passengers for a visit: the Yeti is always the fourth. want: '+' faster, '-' slower, '0' this speed is right, what each of them says on the way.
 *  choose(ids, k): the choice of new ones (pickFresh). */
export function passengers(grade, choose, rnd = Math.random) {
  const yeti = choose(rideIds(grade, { yeti: true }), 1)[0], p = paceOf(yeti), met = new Set(), six = (pace, n) => { const ids = rideIds(grade, { pace }), out = []; for (const id of choose(ids, ids.length)) if (out.length < n && !met.has(rideOf(id)[2])) { met.add(rideOf(id)[2]); out.push(id); } return out; };
  const up = six('+', p === '+' ? 2 : 3), down = six('-', p === '-' ? 2 : 3);
  const calm = [pick(up, rnd), pick(down, rnd)], list = mixed([...up, ...down], rnd), lines = mixed(KEEP_LINES, rnd); list.splice(3, 0, yeti);
  return list.map((id) => (calm.includes(id) ? { id, want: '0', line: lines.pop() } : { id, want: paceOf(id), line: rideOf(id)[6] }));
}
/** Another passenger with one of the same wishes, after a mistake. */
export function samePassenger(idea, grade, used, rnd = Math.random) {
  const [id, part] = idea.split(':'), keys = rideOf(id)[4 + +part].slice(1).map((s) => wishOf(s).k), all = rideIds(grade).filter((x) => x !== id), near = all.filter((x) => !used.includes(x) && rideOf(x)[4].slice(1).some((s) => keys.includes(wishOf(s).k)));
  return pick(near.length ? near : all.filter((x) => !used.includes(x)).length ? all.filter((x) => !used.includes(x)) : all, rnd);
}

// ================================================================ level 5: the load behind the child changes
// The load has a height and a width in metres and a weight in kilos. Before every gate something happens to it; the sentence says what. The three gates are
// made so that the numbers of BEFORE never tell the answer: after a change upwards all three would have been big enough before, after a change downwards none.
// [id, band, sentence, change, the deciding words]. change: 'h+1', 'kg*2', … ('' = nothing has changed: the trap).
const LOADS = [
  ['c1', 'AB', 'There is enough room on top, so here is one more empty box!', 'h+1', 'one more empty box'],
  ['c2', 'AB', "The empty box on top wasn't heavy enough. The wind has taken it!", 'h-1', 'The wind has taken it'],
  ['c3', 'AB', "It's snowing hard! The snow on our boxes weighs twenty kilos.", 'kg+20', 'weighs twenty kilos'],
  ['c4', 'AB', 'A paper snowman is standing on top of the boxes. He is two metres tall!', 'h+2', 'two metres tall'],
  ['c5', 'AB', "I've put flags on both sides, so now we are a metre wider.", 'w+1', 'a metre wider'],
  ['c6', 'AB', "The stones were too heavy, so I've taken out forty kilos.", 'kg-40', 'taken out forty kilos'],
  ['c8', 'AB', "The load was too wide for the trees, so I've made it a metre narrower.", 'w-1', 'a metre narrower'],
  ['c11', 'AB', "The load isn't as high as before. Two empty boxes have fallen off!", 'h-2', 'Two empty boxes have fallen off'],
  ['c12', 'AB', "I've found two more empty boxes. They are on top of the others now.", 'h+2', 'two more empty boxes'],
  ['c14', 'AB', 'My brother is strong! He has put a statue of fifty kilos in the middle box.', 'kg+50', 'a statue of fifty kilos'],
  ['d1', 'A', 'There is a big balloon on the top box now. It is one metre high.', 'h+1', 'one metre high'],
  ['d2', 'A', "The sledge was too slow, so I've thrown out thirty kilos of potatoes.", 'kg-30', 'thrown out thirty kilos'],
  ['d3', 'A', 'The boxes were too close together. Now the load is two metres wider.', 'w+2', 'two metres wider'],
  ['d5', 'A', "The load was too high for me, so I've taken one empty box off the top.", 'h-1', 'taken one empty box off'],
  ['d6', 'A', 'The ice in the boxes is melting. We are twenty kilos lighter than before.', 'kg-20', 'twenty kilos lighter'],
  ['e1', 'B', 'The load is twice as heavy as it was. Who has put an iron door in it?', 'kg*2', 'twice as heavy'],
  ['e3', 'B', 'The empty box on top was so light that the wind has carried it away.', 'h-1', 'the wind has carried it away'],
  ['e4', 'B', "I've pushed the boxes so close together that we are a metre narrower.", 'w-1', 'a metre narrower'],
  ['e5', 'B', "The ropes weren't strong enough. The boxes have moved, and we are two metres wider!", 'w+2', 'two metres wider'],
  ['e7', 'B', 'Somebody has eaten half of the apples! The load is only half as heavy as before.', 'kg/2', 'half as heavy'],
  // nothing has changed
  ['t1', 'AB', 'I wanted to put a piano on top, but it was too heavy to lift.', '', 'too heavy to lift'],
  ['t2', 'AB', "A bear wanted to jump on the sledge, but he wasn't fast enough.", '', "wasn't fast enough"],
  ['t3', 'A', 'Ben wanted to sit on top of the boxes, but he was too scared.', '', 'too scared'],
  ['t4', 'A', "I tried to push one more box between the others. There wasn't enough room.", '', "wasn't enough room"],
  ['t5', 'B', "The wind tried to carry the top box away, but it wasn't strong enough.", '', "wasn't strong enough"],
  ['t6', 'B', "There wasn't enough snow to build a snowman on top of the boxes.", '', "wasn't enough snow"],
];
const DOUBLES = [
  ['f1', 'AB', 'I took an empty box from the side and put it on top.', 'w-1 h+1', 'from the side|on top'],
  ['f2', 'AB', "The load was too high, so I've moved the empty top box to the left side.", 'h-1 w+1', 'empty top box|to the left side'],
  ['f3', 'AB', "It's snowing, so we are twenty kilos heavier. And the wind has taken the empty box from the top!", 'kg+20 h-1', 'twenty kilos heavier|taken the empty box from the top'],
  ['f4', 'AB', "I've taken out forty kilos of stones. But a paper snowman is standing on top. He is one metre tall.", 'kg-40 h+1', 'taken out forty kilos|one metre tall'],
  ['f5', 'AB', 'There are flags on both sides now: one metre wider! And I put one empty box on top.', 'w+1 h+1', 'one metre wider|one empty box on top'],
  ['g1', 'A', 'We are a metre wider than before, and thirty kilos heavier too.', 'w+1 kg+30', 'a metre wider|thirty kilos heavier'],
  ['g2', 'A', "There is one more box on top now. I've put twenty kilos of apples in it.", 'h+1 kg+20', 'one more box on top|twenty kilos of apples'],
  ['g3', 'A', "The load isn't as wide as before: one metre less. But it's thirty kilos heavier.", 'w-1 kg+30', 'one metre less|thirty kilos heavier'],
  ['h1', 'B', "Although I've made the load a metre narrower, it is twice as heavy as before.", 'w-1 kg*2', 'a metre narrower|twice as heavy'],
  ['h2', 'B', "I've not only put an empty box on top, but also put thirty kilos of books in the others.", 'h+1 kg+30', 'an empty box on top|thirty kilos of books'],
  ['h3', 'B', 'The load is only half as heavy now, but the wind has pushed it a metre wider.', 'kg/2 w+1', 'half as heavy|a metre wider'],
];
// The story in the middle of a visit: somebody is in the box. Three sentences, one after the other.
const STOWAWAYS = [
  ['penguin', ['A penguin is hiding in the middle box! He weighs thirty kilos.', 'kg+30', 'thirty kilos'], ['The penguin wants to see more! He has put two empty boxes on top.', 'h+2', 'two empty boxes on top'], ['The penguin was too hungry to stay. We are thirty kilos lighter again.', 'kg-30', 'thirty kilos lighter']],
  ['dog', ['There is a big dog in one of the boxes! It weighs forty kilos.', 'kg+40', 'forty kilos'], ['The dog needs more room, so it has pushed the boxes. We are a metre wider.', 'w+1', 'a metre wider'], ['The dog has seen a cat and jumped off! We are forty kilos lighter.', 'kg-40', 'forty kilos lighter']],
];
const loadRow = (id) => { if (id[0] === 'u') { const r = STOWAWAYS[+id[1]], x = r[1 + +id[2]]; return [id, 'AB', x[0], x[1], x[2]]; } return LOADS.find((r) => r[0] === id) || DOUBLES.find((r) => r[0] === id); };
export const loadIds = (grade, kind = 'one') => (kind === 'two' ? DOUBLES : LOADS.filter((r) => !r[3] === (kind === 'none'))).filter((r) => r[1].includes(bandOf(grade))).map((r) => r[0]);
export const stowaway = (n) => STOWAWAYS[n][0], STOWS = STOWAWAYS.length, LOAD0 = { h: 2, w: 2, kg: 60 };
/** No gate is higher than this: its numbers must stay under the sentence. */
const TOP = 6;
const LIMIT = { h: [1, TOP], w: [1, 5], kg: [30, 320] }, DIM = { h: 'high', w: 'wide', kg: 'heavy' }, changes = (s) => s.split(' ').filter(Boolean).map((x) => { const m = /^(h|w|kg)([-+*/])(\d+)$/.exec(x); return { k: m[1], op: m[2], n: +m[3], up: m[2] === '+' || m[2] === '*' }; });
const change = (load, list) => { const o = { ...load }; for (const c of list) o[c.k] = c.op === '+' ? o[c.k] + c.n : c.op === '-' ? o[c.k] - c.n : c.op === '*' ? o[c.k] * c.n : o[c.k] / c.n; return o; };
export const passes = (g, load) => g.h >= load.h && g.w >= load.w && g.kg >= load.kg;
/** Can this happen to this load? */
export const canChange = (id, load) => { const o = change(load, changes(loadRow(id)[3])); return Object.keys(LIMIT).every((k) => o[k] >= LIMIT[k][0] && o[k] <= LIMIT[k][1] && o[k] % (k === 'kg' ? 10 : 1) === 0); };
/** Why a gate is too small for this load, with the words of the sentence that decided it. */
function reasonOf(gates, load, list, marks, i) {
  const f = ['h', 'w', 'kg'].filter((k) => gates[i][k] < load[k]), c = list.findIndex((x) => x.up && f.includes(x.k)), k = c >= 0 ? list[c].k : f[0] || 'h'; if (c >= 0) return { mark: marks[c], line: `"${marks[c]}": the load is too ${DIM[k]} for this gate.` };
  return !list.length ? { mark: marks[0], line: `"${marks[0]}": nothing has changed. The load is still too ${DIM[k]}.` } : { mark: '', line: `This gate isn't ${k === 'kg' ? 'strong' : DIM[k]} enough. The load is too ${DIM[k]}.` };
}
/** A gate for a load that has just changed. gates: [{ h, w, kg }] the biggest load that fits; was, load: the load before and now. */
export function loadGate(id, was, { a = -1, rnd = Math.random } = {}) {
  const r = loadRow(id), list = changes(r[3]), load = change(was, list), marks = r[4].split('|'), at = a < 0 ? Math.floor(rnd() * 3) % 3 : a, up = list.length > 0 && list.every((c) => c.up), down = list.length > 0 && list.every((c) => !c.up), touched = list.map((c) => c.k), step = (k) => (k === 'kg' ? 10 : 1), rand = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)) % (hi - lo + 1);
  const halves = list.length > 1 ? list.map((c) => change(was, [c])) : [];
  for (let n = 0; n < 6000; n++) {
    const right = { h: Math.min(TOP, load.h + (touched.includes('h') ? 0 : rand(0, 1))), w: load.w + (touched.includes('w') ? 0 : rand(0, 1)), kg: load.kg + (touched.includes('kg') ? 0 : rand(0, 2) * 10) }, near = () => ({ h: rand(Math.max(1, Math.min(was.h, load.h) - 1), Math.min(TOP, Math.max(was.h, load.h) + 1)), w: rand(Math.max(1, Math.min(was.w, load.w) - 1), Math.max(was.w, load.w) + 1), kg: Math.max(10, rand(Math.min(was.kg, load.kg) / 10 - 3, Math.max(was.kg, load.kg) / 10 + 4) * 10) }), lures = [near(), near()];
    if (lures.some((g) => passes(g, load) || (n < 4000 && !['h', 'w', 'kg'].some((k) => g[k] > right[k])))) continue;
    if (lures.some((g) => ['h', 'w', 'kg'].filter((k) => g[k] < load[k]).length > 1)) continue; if (['h', 'w', 'kg'].every((k) => lures[0][k] === lures[1][k])) continue; if (lures.some((g) => g.h > TOP || g.w > 6)) continue;
    if (up && !lures.every((g) => passes(g, was))) continue; if (down && (passes(right, was) || lures.some((g) => passes(g, was)))) continue; if (list.length > 1 && !up && n < 3000 && !lures.some((g) => halves.some((h) => passes(g, h)) || passes(g, was))) continue;
    if (n < 2000 && lures.filter((g) => ['h', 'w', 'kg'].some((k) => touched.includes(k) && g[k] !== right[k])).length < 1) continue;
    const gates = [...lures]; gates.splice(at, 0, right); const other = [0, 1, 2].filter((i) => i !== at);
    return { id, base: id, kind: 'load', who: 'olaf', idea: list.length > 1 ? 'two' : list.length ? 'one' : 'none', text: r[2], full: r[2], gates, was: { ...was }, load, touched, a: at, half: [at, other[0]], marks,
      why: (i) => reasonOf(gates, load, list, marks, i) };
  }
  // nothing found (never seen in 90,000 loads, but a gate that does not come would stop the game): the plain gates, each lure a little too small in one thing
  const low = load.h > 1 ? 'h' : load.w > 1 ? 'w' : 'kg', big = { ...load }, gates = [{ ...big, kg: load.kg - 10 }, { ...big, [low]: load[low] - (low === 'kg' ? 20 : 1) }]; gates.splice(at, 0, big); const other = [0, 1, 2].filter((i) => i !== at);
  return { id, base: id, kind: 'load', who: 'olaf', idea: list.length > 1 ? 'two' : list.length ? 'one' : 'none', text: r[2], full: r[2], gates, was: { ...was }, load, touched, a: at, half: [at, other[0]], marks, why: (i) => reasonOf(gates, load, list, marks, i) };
}
/** The sentences of a visit, four for each run: one change, somebody in the box, two changes at once. choose as in passengers(). */
export function loadPlan(grade, choose, rnd = Math.random) {
  const one = choose(loadIds(grade), 14), none = choose(loadIds(grade, 'none'), 2), two = choose(loadIds(grade, 'two'), loadIds(grade, 'two').length), stow = choose(Array.from({ length: STOWS }, (_, i) => `u${i}0`), 1)[0][1];
  return { one, two, stow: +stow, plan: ['one', 'one', none[0], 'one', 'one', `u${stow}0`, `u${stow}1`, `u${stow}2`, 'two', ...mixed(['two', none[1]], rnd), 'two'] };
}
/** The next sentence of a kind that can happen to this load; it is taken out of the list. */
export function nextLoad(what, box, load, grade, rnd = Math.random) {
  if (what !== 'one' && what !== 'two') return canChange(what, load) ? what : nextLoad('one', box, load, grade, rnd);
  const list = box[what], i = list.findIndex((id) => canChange(id, load)); if (i >= 0) return list.splice(i, 1)[0]; const all = loadIds(grade, what).filter((id) => canChange(id, load)); return all.length ? pick(all, rnd) : 'c3';
}
/** Four boxes can be packed in three ways. At the start of a run Olaf says what the gates are like. */
export const PACKS = [{ h: 4, w: 1 }, { h: 2, w: 2 }, { h: 1, w: 4 }];
// [id, band, what Olaf says, the right way, the deciding words, why]
const PACKING = [
  ['k01', 'AB', 'The first gate is high enough for a giant, but it is too narrow for two boxes side by side.', 0, 'too narrow for two boxes', 'This load is too wide for the narrow gate.'],
  ['k02', 'AB', "There is a low bridge at the start. It isn't high enough for two boxes, one on top of the other.", 2, "isn't high enough for two boxes", 'This load is too high for the low bridge.'],
  ['k03', 'AB', 'Three boxes on top of each other are too high here. Three side by side are too wide.', 1, 'too high|too wide', 'Three or more boxes in one row are too many here.'],
  ['k04', 'A', 'The trees are very close together here, so the load must be narrow. High is fine!', 0, 'must be narrow', 'This load is too wide for the trees.'],
  ['k05', 'A', 'The branches are very low here, so the load must be low too. Wide is fine!', 2, 'must be low', 'This load is too high for the branches.'],
  ['k06', 'A', "The first gate is high enough for two boxes, and wide enough for two boxes. That's all!", 1, 'for two boxes', 'The load must be two boxes high and two boxes wide.'],
  ['k07', 'B', 'The path is so narrow here that two boxes side by side would get stuck. There is nothing above us but the sky.', 0, 'so narrow', 'This load is too wide for the narrow path.'],
  ['k08', 'B', 'The first tunnel is as wide as a road, but it is only as high as one box.', 2, 'only as high as one box', 'This load is too high for the tunnel.'],
  ['k09', 'B', 'The first gate is neither high enough for three boxes nor wide enough for three.', 1, 'neither high enough|nor wide enough', 'Three or more boxes in one row are too many here.'],
];
export const packIds = (grade) => PACKING.filter((r) => r[1].includes(bandOf(grade))).map((r) => r[0]);
/** Three pack questions for a visit, one for each way, in any order. */
export function packPlan(grade, choose, rnd = Math.random) { const ids = packIds(grade); return mixed([0, 1, 2].map((n) => choose(ids.filter((id) => PACKING.find((r) => r[0] === id)[3] === n), 1)[0]), rnd); }
export function packTask(id) { const r = PACKING.find((x) => x[0] === id); return { id, kind: 'pack', who: 'olaf', text: r[2], a: r[3], marks: r[4].split('|'), said: 'Good packing! That fits perfectly.', why: () => ({ mark: r[4].split('|')[0], line: r[5] + ' I will pack it again.' }) }; }

// ================================================================ level 6: the Yeti says the opposite
// Olaf tells the truth. The Yeti swaps one word: the tallest means the shortest, older means newer, don't means do. A frame is a frame of level 2 with who
// ('olaf', 'yeti', 'both') and lit(gs): the gates of somebody who believes the Yeti; the answer is never one of them.
const swapSup = (n) => (n === 2 ? 5 : 2), swapCmp = (n) => (n === 1 ? 4 : 1), meant = (a, b) => `He said "${a}", so he meant "${b}".`;
const best = (gs, k, n) => { const v = n === 2 || n === 1 ? most(gs, k) : least(gs, k); return [0, 1, 2].filter((i) => gs[i][k] === v); };
const YETI = [
  { id: 'y1', who: 'yeti', band: 'AB', all: (gs) => ATTRS.flatMap((k) => [2, 5].map((n) => ({ text: `Take the ${SAY[k][n]} gate!`, lit: best(gs, k, n), parts: [{ s: SAY[k][n], ok: (i) => best(gs, k, swapSup(n)).includes(i), bad: () => meant(SAY[k][n], SAY[k][swapSup(n)]) }] }))) },
  { id: 'y2', who: 'yeti', band: 'AB', all: (gs) => [0, 1, 2].flatMap((r) => [["Don't take the # gate!", "Don't take", 'take'], ['Stay away from the # gate!', 'Stay away', 'come here']].map(([s, w, o]) => ({ text: s.replace('#', gs[r].colour), lit: [0, 1, 2].filter((i) => i !== r), parts: [{ s: w, ok: (i) => i === r, bad: () => meant(w.toLowerCase(), o) }] }))) },
  { id: 'y3', who: 'yeti', band: 'AB', all: (gs) => ATTRS.flatMap((k) => [2, 5].map((n) => ({ text: `Don't take the ${SAY[k][n]} gate!`, lit: [0, 1, 2].filter((i) => !best(gs, k, n).includes(i)), parts: [{ s: "Don't take", ok: (i) => best(gs, k, n).includes(i), bad: () => meant("don't take", 'take') }] }))) },
  { id: 'y4', who: 'yeti', band: 'AB', all: (gs) => ATTRS.flatMap((k) => [1, 4].flatMap((n) => [0, 1, 2].map((r) => { const a = cmp(gs, k, n === 1, r), b = cmp(gs, k, n !== 1, r); return { text: `Take a gate that is ${a.s}!`, lit: [0, 1, 2].filter((i) => a.ok(i)), parts: [{ s: a.w, ok: b.ok, bad: (i) => (i === r ? `The ${gs[r].colour} one ${just}` : meant(a.w, b.w)) }] }; }))) },
  { id: 'y5', who: 'yeti', band: 'A', all: (gs) => ATTRS.flatMap((k) => [2, 5].map((n) => ({ text: `The ${SAY[k][n]} gate is the worst gate for you!`, lit: [0, 1, 2].filter((i) => !best(gs, k, n).includes(i)), parts: [{ s: 'the worst', ok: (i) => best(gs, k, n).includes(i), bad: () => meant('the worst', 'the best') }] }))) },
  { id: 'y6', who: 'yeti', band: 'B', all: (gs) => ATTRS.flatMap((k) => [2, 5].flatMap((n) => [['Whatever you do, never take the # gate!', 'never take', 'always take'], ["I wouldn't take the # gate if I were you.", "wouldn't", 'would']].map(([s, w, o]) => ({ text: s.replace('#', SAY[k][n]), lit: [0, 1, 2].filter((i) => !best(gs, k, n).includes(i)), parts: [{ s: w, ok: (i) => best(gs, k, n).includes(i), bad: () => meant(w, o) }] })))) },
  { id: 'y7', who: 'yeti', band: 'AB', all: (gs) => [['most', 'fewest', 1], ['fewest', 'most', -1]].map(([w, o, d]) => { const top = (q) => { const v = q > 0 ? most(gs, 'flags') : least(gs, 'flags'); return [0, 1, 2].filter((i) => gs[i].flags === v); }; return { text: `Take the gate with the ${w} flags!`, lit: top(d), parts: [{ s: `the ${w} flags`, ok: (i) => top(-d).includes(i), bad: () => meant(w, o) }] }; }) },
  { id: 'y8', who: 'both', band: 'AB', all: (gs) => ATTRS.flatMap((m) => [1, 4].flatMap((n) => [0, 1, 2].map((r) => { const rest = [0, 1, 2].filter((i) => i !== r), v = (q) => (q === 1 ? Math.max : Math.min)(...rest.map((x) => gs[x][m])), olaf = `The ${gs[r].colour} gate is closed tonight.`, yeti = `Take the ${SAY[m][n]} of the other two!`; return { text: `${olaf} ${yeti}`, olaf, yeti, lit: rest.filter((i) => gs[i][m] === v(n)), parts: [{ s: `The ${gs[r].colour} gate is closed`, ok: (i) => i !== r, bad: () => `I told you: the ${gs[r].colour} gate is closed.` }, { s: SAY[m][n], ok: (i) => gs[i][m] === v(swapCmp(n)) || i === r, bad: () => meant(SAY[m][n], SAY[m][swapCmp(n)]) }] }; }))) },
  { id: 'y9', who: 'both', band: 'AB', all: (gs) => ATTRS.flatMap((k) => ATTRS.filter((m) => m !== k).flatMap((m) => [1, 4].flatMap((q) => [1, 4].flatMap((n) => [0, 1, 2].map((r) => { const a = cmp(gs, k, q === 1, r), two = [0, 1, 2].filter((i) => a.ok(i)), v = (z) => (z === 1 ? Math.max : Math.min)(...two.map((x) => gs[x][m])), olaf = `Take a gate that is ${a.s}.`, yeti = `Take the ${SAY[m][n]} of those two!`; return { text: `${olaf} ${yeti}`, olaf, yeti, pair: two.length === 2, no: two.length !== 2, lit: two.filter((i) => gs[i][m] === v(n)), parts: [{ s: a.w, ok: a.ok, bad: (i) => `I told you: ${a.s}.` }, { s: SAY[m][n], ok: (i) => gs[i][m] === v(swapCmp(n)), bad: () => meant(SAY[m][n], SAY[m][swapCmp(n)]) }] }; }))))) },
  { id: 'y10', who: 'both', band: 'AB', all: (gs) => [0, 1, 2].map((r) => { const olaf = 'Only one gate is open tonight.', yeti = `The ${gs[r].colour} gate is closed!`; return { text: `${olaf} ${yeti}`, olaf, yeti, pair: true, lit: [0, 1, 2].filter((i) => i !== r), parts: [{ s: 'is closed', ok: (i) => i === r, bad: () => meant('closed', 'open') }] }; }) },
  { id: 'y11', who: 'both', band: 'B', all: (gs) => ATTRS.flatMap((m) => [1, 4].flatMap((n) => [0, 1, 2].map((r) => { const rest = [0, 1, 2].filter((i) => i !== r), v = (n === 1 ? Math.max : Math.min)(...rest.map((x) => gs[x][m])), yeti = `The ${gs[r].colour} gate is open!`, olaf = `So take the ${SAY[m][n]} of the other two.`; return { text: `${yeti} ${olaf}`, olaf, yeti, first: 'yeti', lit: [r], parts: [{ s: 'is open', ok: (i) => i !== r, bad: () => meant('open', 'closed') }, { s: SAY[m][n], ok: (i) => gs[i][m] === v || i === r, bad: () => `isn't the ${SAY[m][n]} of the two.` }] }; }))) },
].map((f) => ({ ...f, level: 6, all: (gs) => f.all(gs).filter((s) => !s.no) }));
FRAMES.push(...YETI);
export const yetiIds = (grade, who) => YETI.filter((f) => f.band.includes(bandOf(grade)) && f.who === who).map((f) => f.id);
/** What the Yeti says first, now and then: also the opposite of what everybody can see. */
const OPENERS = ['What a warm night!', 'I hate visitors!', "I'm not hungry at all.", 'What a boring race!', "I don't like you!"];
/** What he says after a gate: he is glad when the child is right, so he says that he is not. */
export const GRUMBLES = ["Oh no, that's wrong! I'm so sad.", 'Terrible! You never listen to me.', "That was the wrong gate. I'm so angry!", 'Bad, very bad! Please go home.', "How boring! I don't like this race."];
/** A gate at night. */
export function yetiGate(id, { a = -1, rnd = Math.random, plain = false } = {}) {
  const f = FRAMES.find((x) => x.id === id); let q = null; for (let n = 0; n < 60; n++) { q = pictureGate([id], { a, rnd }); if (q && (!q.lit || !q.lit.includes(q.a))) break; } if (!q) return null; q.who = f.who || 'olaf'; q.base = id;
  if (q.lit && q.lit.length) q.half = [q.a, pick(q.lit, rnd)];
  if (q.who === 'yeti' && !plain && rnd() < 0.35) { q.text = `${pick(OPENERS, rnd)} ${q.text}`; q.full = q.text; } return q;
}
/** Twelve gates: six by the Yeti alone, three by Olaf alone, three by both. */
export function yetiPlan(grade, choose, rnd = Math.random) {
  const y = choose(yetiIds(grade, 'yeti'), 6), o = choose(['p1', 'p3', 'p5', 'p7'], 3), b = choose(yetiIds(grade, 'both'), 3), first = y.findIndex((x) => ['y1', 'y3', 'y2'].includes(x)); if (first > 0) y.unshift(...y.splice(first, 1));
  while (y.length < 6) y.push(pick(['y1', 'y3', 'y4'], rnd)); return [y[0], ...mixed([o[0], y[1]], rnd), y[2], ...mixed([o[1], y[3], y[4]], rnd), y[5], b[0], ...mixed([o[2], b[1]], rnd), b[2]];
}
// Three times in a visit the Yeti stands in the way and the child speaks to HIM: he does the opposite of what she says.
// [id, band, what he is doing, what she wants, three lines: the right one first, then [line, what he did]].
const TALKS = [
  ['n1', 'AB', 'sit', 'The Yeti is sitting in your way. You want him to go away.', 'Please stay here!', ['Please go away!', 'You said "go away", so he stayed.'], ["Please don't stay here!", 'You said "don\'t stay", so he stayed.']],
  ['n2', 'AB', 'sing', 'The Yeti is singing very loudly. You want him to be quiet.', 'Please sing louder!', ['Please be quiet!', 'You said "be quiet", so he got louder.'], ["Please don't sing!", 'You said "don\'t sing", so he went on.']],
  ['n3', 'AB', 'hat', 'The Yeti has got your hat. You want it back.', 'Please keep my hat!', ['Please give me my hat!', 'You said "give me", so he kept it.'], ["Please don't keep my hat!", 'You said "don\'t keep", so he kept it.']],
  ['n4', 'AB', 'dark', "The Yeti is holding a lantern, but it's off. You want light.", 'Please leave it off!', ['Please turn it on!', 'You said "turn it on", so he left it off.'], ["Please don't leave it off!", 'You said "don\'t", so he left it off.']],
  ['n5', 'AB', 'throw', 'The Yeti is throwing snowballs at you. You want him to stop.', 'More snowballs, please!', ['Please stop!', 'You said "stop", so he threw more.'], ["Please don't throw any more!", 'You said "don\'t throw", so he threw more.']],
  ['n6', 'AB', 'gate', 'The Yeti is standing at a closed gate. You want him to open it.', "Please don't open it!", ['Please open it!', 'You said "open it", so he kept it closed.'], ["Please don't keep it closed!", 'You said "don\'t keep it closed", so he kept it closed.']],
  ['n8', 'AB', 'cup', 'The Yeti has made hot chocolate. You would like some.', "I'm not thirsty at all!", ["I'd love some, please!", 'You said "I\'d love some", so he drank it.'], ["Please don't drink it all!", 'You said "don\'t drink it all", so he drank it all.']],
  ['n9', 'AB', 'fast', 'You have to follow the Yeti in the dark. You want him to go slowly.', 'Go as fast as you can!', ['Please go slowly!', 'You said "slowly", so he ran away from you.'], ["Please don't run!", 'You said "don\'t run", so he ran away from you.']],
  ['n7', 'AB', 'far', "You can't push your sledge alone. You want the Yeti to help you.", "Please don't help me!", ['Please help me!', 'You said "help me", so he just watched.'], ["Please don't just stand there!", 'You said "don\'t stand there", so he stood there.']],
];
const DONE = { n1: 'He got up and ran away!', n2: 'He is as quiet as a mouse now.', n3: 'He gave you your hat back!', n4: 'He turned the lantern on. How nice!', n5: 'He stopped, and he hid his snowballs.', n6: 'He opened the gate for you!', n7: 'He pushed you like a rocket!', n8: 'He gave you the biggest cup!', n9: 'He is walking as slowly as a snail.' };
export const talkIds = (grade) => TALKS.filter((r) => r[1].includes(bandOf(grade))).map((r) => r[0]);
export function talkTask(id, rnd = Math.random) { const r = TALKS.find((x) => x[0] === id), list = mixed([[r[4], ''], r[5], r[6]], rnd), a = list.findIndex((x) => !x[1]); return { id, kind: 'talk', who: 'yeti', scene: r[2], text: r[3], options: list.map((x) => x[0]), a, marks: [], said: DONE[id], why: (i) => ({ mark: '', line: list[i][1] }) }; }

/** Tasks of the levels 4-6 for a second reader. */
function lateSample(level, grade, rnd) {
  const out = [], km = (q, i, k) => (k === 'km' ? `${q.nums.km[q.paths[i].km]} km` : k === 'temp' ? `${q.nums.temp[q.paths[i].temp]} degrees` : k === 'crowd' ? `${q.nums.crowd[q.paths[i].crowd]} people` : k === 'bump' ? ['no bumps', 'a few bumps', 'many bumps'][q.paths[i].bump] : k === 'slope' ? ['flat', 'a little steep', 'very steep'][q.paths[i].slope] : ['straight', 'one bend', 'many bends'][q.paths[i].bend]);
  if (level === 4) for (const id of ['v0', ...rideIds(grade), ...rideIds(grade, { yeti: true })]) for (const part of id === 'v0' ? [0] : [0, 1]) { const q = rideGate(id, part, { rnd }); out.push({ id: `${id}.${part + 1}`, ask: `${WHO[q.who]}: ${q.text}\n     ${[0, 1, 2].map((i) => `${i + 1}: ${q.facts.map((k) => km(q, i, k)).join(', ')}`).join('\n     ')}`, answer: String(q.a + 1) }); }
  if (level === 5) { for (const id of packIds(grade)) { const q = packTask(id); out.push({ id, ask: `Olaf: ${q.text}\n     Four boxes. 1: four on top of each other   2: two high and two wide   3: four side by side`, answer: String(q.a + 1) }); }
    for (const id of [...loadIds(grade), ...loadIds(grade, 'none'), ...loadIds(grade, 'two'), ...Array.from({ length: STOWS }, (_, i) => [`u${i}0`, `u${i}1`, `u${i}2`]).flat()]) { let was = null; for (let n = 0; n < 200 && !was; n++) { const l = { h: 1 + Math.floor(rnd() * 4), w: 1 + Math.floor(rnd() * 4), kg: 40 + 10 * Math.floor(rnd() * 12) }; if (canChange(id, l)) was = l; } const q = loadGate(id, was, { rnd }), say = (g) => `${g.h} m high, ${g.w} m wide, ${g.kg} kg`; out.push({ id, ask: `Before: ${say(was)}. ${q.text}\n     ${q.gates.map((g, i) => `gate ${i + 1}: up to ${say(g)}`).join('\n     ')}`, answer: String(q.a + 1) }); } }
  if (level === 6) { for (const id of [...yetiIds(grade, 'yeti'), ...yetiIds(grade, 'both'), 'p1', 'p3', 'p5', 'p7']) for (let k = 0; k < 3; k++) { const q = yetiGate(id, { rnd }), who = q.who === 'both' ? (q.first === 'yeti' ? `Yeti: ${q.yeti} Olaf: ${q.olaf}` : `Olaf: ${q.olaf} Yeti: ${q.yeti}`) : `${q.who === 'yeti' ? 'Yeti' : 'Olaf'}: ${q.text}`; out.push({ id, ask: `${who}\n     ${lookOf(q)}`, answer: q.gates[q.a].colour }); }
    for (const id of talkIds(grade)) { const q = talkTask(id, rnd); out.push({ id, ask: `${q.text} What do you say to him?\n     ${q.options.map((s, i) => `${i + 1}: ${s}`).join('   ')}`, answer: String(q.a + 1) }); } }
  return out;
}
const lookOf = (q) => q.gates.map((g) => `${g.colour}: ${['low', 'middle', 'high'][g.h]}, ${['narrow', 'middle', 'wide'][g.w]}, ${g.age} years, ${g.flags} flags`).join('\n     ');
