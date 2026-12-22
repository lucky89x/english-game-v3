// (22/12, turn 142) Snow Slide, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.12), levels 1-3. Pure rules and sentences; the board is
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
];
export const HELPER = { en: 'I will underline the important words and hold the gates for you.', vi: 'Anh Olaf gạch chân những chữ quan trọng và cho thêm thời gian ở mỗi cổng. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'slide:trượt|penguin:chim cánh cụt|penguins:chim cánh cụt|crystal:pha lê|crystals:các viên pha lê|ramp:dốc nhảy|slope:sườn dốc|slopes:các sườn dốc|beginners:người mới tập|feather:lông chim|rocket:tên lửa|snail:con ốc sên|dollars:đô la|fewer:ít hơn (đếm được)|fewest:ít nhất (đếm được)|noisy:ồn ào|route:tuyến đường|narrow:hẹp|wide:rộng|steep:dốc|yeti:người tuyết khổng lồ|metres:mét|neither:không cái nào (neither … nor …: không … cũng không …)|nor:cũng không|height:chiều cao|midnight:nửa đêm|gloves:găng tay|plain:đơn giản, không thêm đuôi|accidents:các vụ tai nạn|twice:gấp đôi, hai lần|farther:xa hơn|boring:chán|friendliest:thân thiện nhất|view:quang cảnh|distance:khoảng cách|skiers:những người trượt tuyết|narrowest:hẹp nhất|scary:đáng sợ|pizzas:các bánh pizza|hearts:những trái tim';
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
    return { id: f.id, kind: 'picture', idea: f.id, text: t.text, full: t.text, gates, a: at, easy: !!t.easy, half: half.length > 1 ? half : [at, (at + 1) % 3], marks: t.parts.map((p) => p.s), why: (i) => { const p = t.parts.find((x) => !x.ok(i)) || t.parts[0]; return { mark: p.s, line: `The ${gates[i].colour} gate ${p.bad(i)}` }; } };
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
  const out = [], word = (id) => { const q = wordGate(id, { rnd }); out.push({ id, ask: `${q.text}   [ ${q.signs.join(' | ')} ]`, answer: q.right }); };
  if (level !== 2) for (const id of senseIds(level, grade)) word(id); if (level === 1) for (const id of formIds()) word(id);
  if (level > 1) for (const id of pictureIds(level, grade)) for (let k = 0; k < 3; k++) { const q = pictureGate([id], { rnd }); out.push({ id, ask: `${q.text}\n     ${q.gates.map((g) => `${g.colour}: ${['low', 'middle', 'high'][g.h]}, ${['narrow', 'middle', 'wide'][g.w]}, ${g.age} years, ${g.flags} flags`).join('\n     ')}`, answer: q.gates[q.a].colour }); }
  return out;
}
