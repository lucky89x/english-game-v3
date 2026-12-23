// (27/11, turn 68) Mini games made for a land (the lands of maps 4-12 only had the village's games under another name).
// Three to start with, each with English inside the play and a prize for the HOME instead of gold:
//  - BAZAAR BARGAIN (Golden Desert): a customer asks "How much are two apples and a melon?"; the prices hang on the stall
//    in figures, the three answers are number WORDS. Questions, plurals, numbers (the desert lost its questions).
//  - SNOW SLIDE (Snowy Peaks): a sledge on three lanes; every gate has three forms of an adjective and the sentence above
//    needs the comparative ("An elephant is ___ than a mouse."). The peaks lost their comparing words.
//  - GEM MINE (Crystal Cave): ten strokes of the pick on a wall of 25 rocks; some gems are locked behind a word of the unit.
// Then three more (same turn): RUNE DECODER (Ancient Ruins, word order), BALLOON RIDE (Sky Kingdom, spelling from memory),
// ROBOT BUILDER (Future City, reading an order: colours, "the same as", "not", an if-sentence).
// Pure rules and data here (tested in node); the drawing is in ui/landgames.js.

import { sharesMeaning } from './meaning.js';
/** The prize of each game: a thing for the home, given the first time the score reaches `score`. where: the game and its land, for the
 *  list of prizes in the home (22/12, turn 137: the four newest games stood there under their inner names). */
export const PRIZES = {
  bazaar: { item: 'gm_carpet', score: 6, of: 8, where: 'Bazaar Bargain ở Sa mạc cát vàng' },
  slide: { item: 'gm_snowman', score: 9, of: 12, where: 'Snow Slide ở Núi tuyết' },
  mine: { item: 'gm_gemchest', score: 10, of: 0, where: 'Gem Mine ở Hang tinh thể' },
  rune: { item: 'gm_runestone', score: 5, of: 6, where: 'Rune Decoder ở Khu di tích cổ' },
  balloon: { item: 'gm_starlamp', score: 4, of: 5, where: 'Balloon Ride ở Vương quốc trên trời' },
  robot: { item: 'gm_robot', score: 5, of: 6, where: 'Robot Builder ở Thành phố tương lai' },
  rescue: { item: 'gm_rescuebell', score: 5, of: 6, where: 'Rescue Run ở Thung lũng núi lửa' },      // (20/12, turn 133) Rescue Run, the Volcano Valley
  dream: { item: 'gm_dreampainting', score: 6, of: 8, where: 'Dream Weaver ở Vương quốc mộng mơ' },      // (20/12, turn 134) Dream Weaver, the Dream Kingdom
  shroom: { item: 'gm_mushroomlamp', score: 6, of: 8, where: 'Mushroom Says ở Rừng Ký Ức' },      // (21/12, turn 135) Mushroom Says, the Forest of Memories
  fairygames: { item: 'gm_fairymedal', score: 10, of: 14, where: 'Fairy Games ở Đảo thần tiên' },      // (21/12, turn 136) Fairy Games, the Fairy Isle
  crane: { item: 'gm_toycrane', score: 6, of: 8, where: 'Quayside Crane ở Cảng Mặt Trời' },      // (22/12, turn 139) core/crane.js, the Sunny Harbour
  torch: { item: 'gm_fireflyjar', score: 7, of: 8, where: 'Torchlight Tag ở Rừng Ký Ức' },      // (22/12, turn 139) core/torch.js, the Forest of Memories
  camels: { item: 'gm_camelsign', score: 7, of: 9, where: 'Camels Can Read ở Sa mạc cát vàng' },      // (22/12, turn 139) core/camels.js, the Golden Desert
  pyramid: { item: 'gm_pyramidlamp', score: 12, of: 30, unit: 'phòng', where: 'Pyramid Doors ở Sa mạc cát vàng' },      // (22/12, turn 141) core/pyramid.js: the points are ROOMS finished since the first visit; two floors win the lamp
};

// ---------------------------------------------------------------- Bazaar Bargain
export const GOODS = [
  { en: 'apple', pl: 'apples', icon: '🍎', price: 2 }, { en: 'egg', pl: 'eggs', icon: '🥚', price: 1 }, { en: 'carrot', pl: 'carrots', icon: '🥕', price: 1 }, { en: 'loaf of bread', pl: 'loaves of bread', icon: '🍞', price: 3 },
  { en: 'fish', pl: 'fish', icon: '🐟', price: 6 }, { en: 'melon', pl: 'melons', icon: '🍉', price: 5 }, { en: 'cake', pl: 'cakes', icon: '🍰', price: 7 }, { en: 'orange', pl: 'oranges', icon: '🍊', price: 4 },
  { en: 'lemon', pl: 'lemons', icon: '🍋', price: 2 }, { en: 'basket', pl: 'baskets', icon: '🧺', price: 8 }, { en: 'candle', pl: 'candles', icon: '🕯️', price: 3 }, { en: 'teapot', pl: 'teapots', icon: '🫖', price: 9 },
];
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** A number in words, 0 to 99. */
export const numberWord = (n) => (n < 20 ? NUM[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM[n % 10] : ''));
const an = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
const some = (n, g) => (n === 1 ? an(g.en) : `${numberWord(n)} ${g.pl}`);
/**
 * One customer. round: 0-7 (later rounds ask for two kinds and bigger numbers).
 * (18/12, turn 130) Later customers pay with a note and ask for their CHANGE ("Here is twenty gold. What is my change?"): from round 5
 * in grade 6-7 (notes of ten and twenty), from round 3 in grade 8-9 (more of each thing, notes up to fifty). The total itself is one of
 * the wrong answers of a change question (the usual slip: saying the price, not the change).
 * Returns { shelf: six goods on the stall, ask: the question in English, total, pay (0 when no note), change, options: three number
 * words, a: index of the right one, buy }.
 */
export const NOTES = [10, 20, 50];
export const changeFrom = (grade = 6) => (grade >= 8 ? 3 : 5);
export function bazaarRound(round, rnd = Math.random, grade = 6) {
  const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length], shelf = [...GOODS].sort(() => rnd() - 0.5).slice(0, 6), big = grade >= 8;
  const change = round >= changeFrom(grade), two = round >= 2;
  let g1, n1, g2, n2, total;
  for (let k = 0; k < 40; k++) {
    g1 = shelf[0]; n1 = 1 + Math.floor(rnd() * (round < 2 ? 2 : big ? 4 : 3)); g2 = two ? shelf[1] : null; n2 = two ? 1 + Math.floor(rnd() * (round < 5 ? 2 : big ? 4 : 3)) : 0;
    total = g1.price * n1 + (g2 ? g2.price * n2 : 0);
    if (!change || total < (big ? NOTES[2] : NOTES[1])) break;
    shelf.push(shelf.shift());
  }
  if (change && total >= (big ? NOTES[2] : NOTES[1])) { g2 = null; n2 = 0; n1 = 1; total = g1.price; }      // never happens in practice; a sale a note can always pay
  const pay = change ? (big && total >= 10 && rnd() < 0.5 ? NOTES.find((v) => v > total && v >= 20) : NOTES.find((v) => v > total)) : 0, answer = change ? pay - total : total, plural = n1 > 1 || !!g2;
  const items = `${some(n1, g1)}${g2 ? ` and ${some(n2, g2)}` : ''}`;
  const ask = change ? `I want ${items}. Here is ${numberWord(pay)} gold. What is my change?` : `How much ${plural ? 'are' : 'is'} ${items}?`;
  const wrong = new Set(); if (change && total !== answer) wrong.add(total);
  for (let k = 0; k < 40 && wrong.size < 2; k++) { const w = answer + pick([-3, -2, -1, 1, 2, 3, g1.price, -g1.price]); if (w > 0 && w !== answer && w < 100) wrong.add(w); }
  for (let w = answer + 4; wrong.size < 2; w++) if (w !== answer) wrong.add(w);
  const nums = [answer, ...wrong].sort(() => rnd() - 0.5);
  return { shelf: shelf.slice(0, 6).sort((a, b) => a.en.localeCompare(b.en)), ask, total, pay, change: change ? answer : 0, options: nums.map(numberWord), a: nums.indexOf(answer), buy: [[g1, n1], ...(g2 ? [[g2, n2]] : [])] };
}

// ---------------------------------------------------------------- Snow Slide
/** [adjective, the right comparative, two wrong forms, a sentence with ___ ]. */
export const COMPARE = [
  ['big', 'bigger', 'biger', 'more big', 'An elephant is ___ than a mouse.'], ['small', 'smaller', 'smallier', 'more small', 'A cat is ___ than a horse.'],
  ['hot', 'hotter', 'hoter', 'more hot', 'The desert is ___ than the mountain.'], ['cold', 'colder', 'coldder', 'more cold', 'Ice is ___ than water.'],
  ['happy', 'happier', 'happyer', 'more happy', 'Today I am ___ than yesterday.'], ['easy', 'easier', 'easyer', 'more easy', 'Walking is ___ than climbing.'],
  ['beautiful', 'more beautiful', 'beautifuler', 'most beautiful', 'This flower is ___ than that one.'], ['dangerous', 'more dangerous', 'dangerouser', 'most dangerous', 'A yeti is ___ than a bunny.'],
  ['good', 'better', 'gooder', 'more good', 'My new sword is ___ than my old one.'], ['bad', 'worse', 'badder', 'more bad', 'A storm is ___ than a little rain.'],
  ['tall', 'taller', 'tallier', 'more tall', 'The tower is ___ than the lodge.'], ['fast', 'faster', 'fastter', 'more fast', 'A sledge is ___ than a snowman.'],
  ['heavy', 'heavier', 'heavyer', 'more heavy', 'A rock is ___ than a snowball.'], ['expensive', 'more expensive', 'expensiver', 'most expensive', 'A helmet is ___ than a hat.'],
  ['far', 'farther', 'farer', 'more far', 'The summit is ___ than the lake.'], ['nice', 'nicer', 'niceer', 'more nice', 'Hot soup is ___ than cold soup.'],
  ['thin', 'thinner', 'thiner', 'more thin', 'Ice on the lake is ___ than ice on the peak.'], ['interesting', 'more interesting', 'interestinger', 'most interesting', 'This story is ___ than that one.'],
];
/** One gate: { adj, sentence, signs: the three forms in lane order, a: the lane of the right one }. */
export function slideGate(k, order, rnd = Math.random) {
  const [adj, right, w1, w2, sentence] = COMPARE[order[k % order.length]], signs = [right, w1, w2].sort(() => rnd() - 0.5);
  return { adj, sentence, right, signs, a: signs.indexOf(right) };
}
/** The order the adjectives come in this run. */
export const slideOrder = (rnd = Math.random) => COMPARE.map((_, i) => i).sort(() => rnd() - 0.5);

// ---------------------------------------------------------------- Gem Mine
export const MINE_SIDE = 5, MINE_PICKS = 10, MINE_GEMS = 7, MINE_LOCKS = 4;
/** The wall: 25 rocks, each 'gem', 'lock' (a gem behind a word) or 'none'.
 *  (18/12, turn 130) the mine was all luck (backlog 1c): fewer gems (7 and 4 locked, 16 before) and every opened rock shows how many gems
 *  sit around it (`mineHint`, as the sparkles a miner reads on the wall), so the child reasons where to dig; one empty rock opens
 *  by itself at the start (`mineStart`). Random digging now gives about 6 gems, reading the sparkles 10 or more. */
export function mineWall(rnd = Math.random) {
  const cells = Array.from({ length: MINE_SIDE * MINE_SIDE }, (_, i) => (i < MINE_GEMS ? 'gem' : i < MINE_GEMS + MINE_LOCKS ? 'lock' : 'none'));
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  return cells;
}
/** How many gems (plain or locked) lie in the eight rocks around rock i. */
export function mineHint(wall, i) {
  const N = MINE_SIDE, x = i % N, y = Math.floor(i / N); let n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if ((dx || dy) && xx >= 0 && yy >= 0 && xx < N && yy < N && wall[yy * N + xx] !== 'none') n += 1; }
  return n;
}
/** The rock that opens by itself at the start: an empty one with the most gems around it (a good place to begin reading). */
export function mineStart(wall) {
  let best = -1, bn = -1; wall.forEach((k, i) => { if (k === 'none') { const n = mineHint(wall, i); if (n > bn) { bn = n; best = i; } } });
  return best;
}
/** What a stroke on a rock gives: 1 gem, 0, or a question (a locked gem is worth 2 when the word is right). */
export const mineGems = (kind, right) => (kind === 'gem' ? 1 : kind === 'lock' ? (right ? 2 : 0) : 0);
/** A question for a locked gem: { card, options: three meanings, a } or null when the unit has too few words. */
export function mineQuestion(cards, rnd = Math.random) {
  const pool = cards.filter((c) => c && c.word && c.vi && c.word.length <= 18); if (pool.length < 4) return null;
  const card = pool[Math.floor(rnd() * pool.length) % pool.length], others = pool.filter((c) => c.id !== card.id && !sharesMeaning(c.vi, card.vi)).sort(() => rnd() - 0.5).slice(0, 2), opts = [card, ...others].sort(() => rnd() - 0.5);
  return { card, options: opts.map((c) => c.vi), a: opts.indexOf(card) };
}
/** Has this result earned the game's prize? */
export const wonPrize = (id, score) => !!(PRIZES[id] && score >= PRIZES[id].score);
const shuffle = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------------------------------------------------------------- (27/11, turn 68) three more: Rune Decoder, Balloon Ride, Robot Builder
/** Rune Decoder (the Ancient Ruins): put the stone tiles in order to make the sentence. Sentences written for the game. */
export const RUNES = [
  'The stone door opened very slowly.', 'We found a map under the bridge.', 'My friend can read these old words.', 'The giant slept for a hundred years.',
  'There are three keys in the box.', 'She is drawing a picture of the tower.', 'Do you know the way to the gate?', 'The keeper told us a long story.',
  'I have never seen a golden statue.', 'They were walking when the rain started.', 'Please do not touch the glowing stone.', 'What did you find in the cave?',
  'The ruins are older than the village.', 'He will come back before dark.',
];
export const RUNE_ROUNDS = 6;
/** Round k: { text, words (in order, the last one carries the full stop or question mark), tiles (the same words, mixed) }. */
export function runeRound(k, order, rnd = Math.random) {
  const text = RUNES[order[k % order.length]], words = text.split(' '); let tiles = shuffle(words, rnd);
  for (let i = 0; i < 6 && tiles.join(' ') === text; i++) tiles = shuffle(words, rnd);      // never handed over already in order
  if (tiles.join(' ') === text) tiles = [...words.slice(1), words[0]];
  return { text, words, tiles };
}
export const runeOrder = (rnd = Math.random) => shuffle(RUNES.map((_, i) => i), rnd);

/** Balloon Ride (the Sky Kingdom): catch the letters of a word in order. */
export const BALLOON_WORDS = [['cloud', 'đám mây'], ['kite', 'cái diều'], ['wind', 'gió'], ['rainbow', 'cầu vồng'], ['eagle', 'đại bàng'], ['storm', 'cơn bão'], ['castle', 'lâu đài'], ['feather', 'lông vũ']];
export const BALLOON_COLS = 5, BALLOON_N = 5;
/** Five words for a ride: the unit's own words when they are plain (3 to 8 letters), the sky words otherwise. */
export function balloonWords(cards = [], rnd = Math.random) {
  const plain = cards.filter((c) => /^[a-z]{3,8}$/i.test(c.word || '')).map((c) => ({ id: c.id, word: c.word.toLowerCase(), vi: c.vi })), own = BALLOON_WORDS.map(([word, vi]) => ({ word, vi }));
  return shuffle(plain.length >= BALLOON_N ? plain : [...plain, ...shuffle(own, rnd)].slice(0, Math.max(BALLOON_N, plain.length)), rnd).slice(0, BALLOON_N);
}
/** The row of clouds for letter i of the word: three letters in three different columns, one of them the right one. */
export function balloonRow(word, i, rnd = Math.random) {
  const right = word[i], abc = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((ch) => ch !== right), near = shuffle(word.split('').filter((ch) => ch !== right), rnd);
  const wrong = []; for (const ch of [...near.slice(0, 1), ...shuffle(abc, rnd)]) { if (!wrong.includes(ch)) wrong.push(ch); if (wrong.length === 2) break; }      // one decoy from the word itself when there is one
  const cols = shuffle([0, 1, 2, 3, 4], rnd).slice(0, 3), letters = shuffle([right, ...wrong], rnd);
  return { letters, cols, a: letters.indexOf(right) };
}

/** Robot Builder (the Future City): read the order, paint the three parts. */
export const ROBOT_COLOURS = ['red', 'blue', 'green', 'yellow', 'pink'], ROBOT_PARTS = ['head', 'body', 'legs'], ROBOT_ROUNDS = 6;
/** Round k: { text, want: { head, body, legs } }. Rounds 0-1 say it straight, 2-3 use "the same colour as" and "not", 4-5 an if-sentence. */
export function robotOrder(k, rnd = Math.random) {
  const C = ROBOT_COLOURS, pick = (not = []) => { const l = C.filter((c) => !not.includes(c)); return l[Math.floor(rnd() * l.length)]; };
  const head = pick(), legs = pick([head]);
  if (k < 2) { const body = pick([head, legs]); return { text: `Build a robot with a ${head} head, a ${body} body and ${legs} legs.`, want: { head, body, legs } }; }
  if (k < 4) { const same = rnd() < 0.5 ? 'head' : 'legs', body = same === 'head' ? head : legs; return { text: `The head is ${head}. The legs are ${legs}. The body is the same colour as the ${same}.`, want: { head, body, legs } }; }
  const body = pick([head, legs]), other = pick([head]), wrong = pick([body]);
  return { text: `The head is ${head}. If the head is ${head}, the body is ${body}. If the head is ${other}, the body is ${wrong}. The legs are not ${head}: they are ${legs}.`, want: { head, body, legs } };
}
export const robotRight = (want, got) => ROBOT_PARTS.every((p) => want[p] === got[p]);

// ---------------------------------------------------------------- (20/12, turn 133) Rescue Run (the Volcano Valley)
// A warning is read out and written on the board; the child sends the villagers to the one safe place of three. The warnings are
// written for the game (natural disasters, the theme of the Volcano Valley); grade 6-7 hear short orders, grade 8-9 longer sentences
// with the harder words (erupt, landslide, evacuate). The wrong places are the ones a child might pick without reading to the end.
/** The places: id, picture ('table' and 'lake' are drawn by ui/landgames.js: there are no such picture signs), English word, Vietnamese and, for
 *  the safe ones, the words that follow "safe" (each place has its own preposition). */
export const PLACES = {
  hill: ['⛰️', 'the high hill', 'đồi cao', 'on the high hill'], river: ['🏞️', 'the river', 'con sông'], cave: ['🕳️', 'the cave', 'hang động'], shelter: ['🛖', 'the stone shelter', 'nhà trú ẩn bằng đá', 'in the stone shelter'],
  field: ['🌾', 'the open field', 'cánh đồng trống'], tower: ['🗼', 'the tall tower', 'tháp cao', 'in the tall tower'], lake: ['lake', 'the lake', 'cái hồ', 'by the lake'], forest: ['🌲', 'the forest', 'khu rừng'],
  roof: ['🏫', 'the school roof', 'mái nhà của trường học', 'on the school roof'], table: ['table', 'under a strong table', 'dưới gầm một cái bàn chắc chắn', 'under a strong table'], beach: ['🏖️', 'the beach', 'bãi biển'], hut: ['🏠', 'the warm hut', 'túp lều ấm', 'in the warm hut'],
  bridge: ['🌉', 'the bridge', 'cây cầu'], road: ['🛣️', 'the wide road', 'con đường rộng', 'on the wide road'],
};
/** [the order for grade 6-7, the order for grade 8-9, the safe place, two wrong places]. (22/12, turn 137) Every warning also names a wrong
 *  place and says to keep away from it, sometimes before and sometimes after the safe one, so finding one place name is not enough. What
 *  the warnings advise is the usual safety advice (out of the path of a landslide, off the beach, under a table). */
export const RESCUE = [
  ['The volcano is erupting! Go to the high hill. Stay away from the river of lava.', 'The volcano has started to erupt. Everyone must go up the high hill and keep away from the river, because the lava is flowing into it.', 'hill', 'river', 'cave'],
  ['A big storm is coming. Go into the stone shelter. Do not stay in the open field.', 'A violent storm is coming tonight. Everyone should wait inside the stone shelter, because the open field and the tall tower are dangerous in a strong wind.', 'shelter', 'field', 'tower'],
  ['The river is flooding! Do not cross the bridge. Go up to the school roof.', 'Heavy rain has made the river flood the village. Wait on the school roof until the boats arrive, and do not cross the bridge.', 'roof', 'bridge', 'field'],
  ['The ground is shaking! Get under a strong table. Do not run to the bridge.', 'An earthquake is shaking the houses. Stay inside and get under a strong table. Do not run to the tower.', 'table', 'tower', 'bridge'],
  ['There is a fire! Run to the lake. Do not go into the forest.', 'A forest fire is spreading quickly towards the village. Leave the forest and wait by the lake, where the fire cannot reach you.', 'lake', 'forest', 'cave'],
  ['Rocks are falling from the mountain! Do not hide in the cave. Take the wide road away from the mountain.', 'A landslide is coming down the mountain. Keep away from the cave, the cliffs and the river, and evacuate along the wide road that leads away from the mountain.', 'road', 'cave', 'river'],
  ['A giant wave is coming! Leave the beach and go up the tall tower.', 'A tsunami is moving towards the coast. Leave the beach at once and go up the stairs of the tall tower in the middle of the town.', 'tower', 'beach', 'river'],
  ['There is a snowstorm! Stay in the warm hut. Do not walk to the lake.', 'A snowstorm has started and it is getting dark. Stay in the warm hut until morning, and do not walk across the open field.', 'hut', 'field', 'lake'],
];
/** What the game says after an answer. how: 'right', 'wrong' or 'slow' (the time ran out). */
export const rescueSay = (id, how) => (how === 'right' ? `Everyone is safe ${PLACES[id][3]}!` : how === 'slow' ? `Too late! The safe place was ${PLACES[id][1]}.` : `No! The safe place is ${PLACES[id][1]}.`);
export const RESCUE_ROUNDS = 6;
/** Round k: { text, places (three place ids, mixed), a (index of the safe one), id (the place) }. */
export function rescueRound(k, order, grade = 6, rnd = Math.random) {
  const [easy, hard, right, w1, w2] = RESCUE[order[k % order.length]], places = shuffle([right, w1, w2], rnd);
  return { text: grade >= 8 ? hard : easy, places, a: places.indexOf(right), id: right };
}
export const rescueOrder = (rnd = Math.random) => shuffle(RESCUE.map((_, i) => i), rnd);

// ---------------------------------------------------------------- (20/12, turn 134) Dream Weaver (the Dream Kingdom)
// A short story is woven line by line: the first line is given, then for each next line the child picks the one of three that carries
// the story on. Stories written for the game; grade 8-9 stories tell what people said (reported speech, the grammar of the last units of
// grade 8). (22/12, turn 137) The wrong ones used to be the line after the next one, which often followed just as well; now every line is
// tied to the one before it, and the first wrong line is written by hand for each step (DREAM_WRONG): the same people and things, good
// English, but it cannot be true after what was just told; most of them say it without not, never or nobody, so those words tell nothing. The second is a line of another story; every line names its own story's people
// or things, so a line of another story never fits by its pronoun alone.
export const DREAMS6 = [
  ['The Lost Star', 'A little star fell from the sky into the Dream Kingdom.', 'The star landed softly in a field of sugar flowers.', 'A kind rabbit saw it among the flowers and gave it a warm blanket.', 'When the star felt warm again, they climbed the tallest pillow hill together.', 'From the top, the star jumped back into the sky and smiled.'],
  ['The Sleepy Dragon', 'One night, a small dragon could not fall asleep.', 'The dragon counted sheep, but the sheep were too noisy.', 'His grandmother sent the noisy sheep away and sang him a quiet song about the sea.', 'With her song in his ears, the dragon closed his eyes and began to dream.', 'In the morning, the dragon told her about his dream and felt full of energy.'],
  ['The Moon Boat', 'Ella found an old boat shaped like a moon.', 'She painted the boat silver and filled it with lanterns.', 'When she lit them that night, the boat lifted up into the air.', 'From the boat, Ella saw the sleeping towns and quiet lakes far below.', 'At sunrise, the boat left the lakes behind and landed gently in her garden.'],
  ['The Cloud Bakery', 'Mr Puff has a bakery on a white cloud.', 'Every morning Mr Puff bakes bread that is as soft as snow.', 'Birds fly up to buy this bread while it is still warm.', 'One day, while the birds were eating, the wind blew the cloud far away.', 'So the birds tied long ribbons to the cloud and pulled it home.'],
];
export const DREAMS8 = [
  ['The Clock That Stopped', 'One evening, the queen saw that all the clocks in the Dream Kingdom had stopped at seven.', 'The queen asked the owl why time had stopped.', 'The owl answered that the Time Keeper had lost his golden key.', 'Ella offered to look for the key, and she found it under a carpet in the castle.', 'The Time Keeper thanked her and said that the night could finally begin.'],
  ['The Painter of Dreams', 'Nico painted dreams for children who could not sleep.', 'One night a boy told Nico that he had never seen the sea.', 'Nico promised the boy that he would paint a dream full of waves and shells.', "That night the boy slept under Nico's new picture and dreamed of swimming with dolphins.", 'The next morning, the boy told his mother that he had visited the ocean.'],
  ['The Lantern Festival', 'The Dream Kingdom was getting ready for its lantern festival.', 'The mayor announced that every family should make one lantern.', 'For her family, Mia made a very small one, and her brother said that it would never fly.', "That night, Mia's little lantern rose higher than all the others.", "Mia's brother admitted that he had been wrong and gave her a hug."],
  ['The Shy Moon', 'The moon was too shy to come out on the night of the party.', 'The stars told the moon that everyone was waiting for her light.', 'The moon answered that she was afraid they would laugh at her.', 'A small cloud promised the moon that nobody would laugh and stayed beside her.', 'With the cloud by her side, the moon appeared at last, and the whole kingdom cheered.'],
];
/** Two stories about a night in the sky of the same kingdom: a line of one could follow a line of the other, so they never borrow from each other. */
const NEAR = ['The Lantern Festival', 'The Shy Moon'];
/** The hand-written wrong line of each step (1-4) of each story, in the order of DREAMS6 and DREAMS8. */
export const DREAM_WRONG6 = [
  ['The star stayed high up in the sky all night long.', 'A kind rabbit pulled the star out of the deep sea and dried it.', 'The star was cold all night because the rabbit kept the only blanket.', 'The star was too tired to climb, so they stayed in the field.'],
  ['The dragon went to bed and fell asleep in one minute.', 'The sheep were so quiet that the dragon fell asleep at once.', "His grandmother's song was so loud that it woke the whole village.", 'All night long, the dragon sat awake and looked at the clock.'],
  ['The boat was new, and it looked just like a big fish.', 'The boat was dark because all the lanterns were still in her house.', 'The boat stayed on the ground all night, so Ella walked home.', 'Ella could not see anything because the boat was under the water.'],
  ['His bakery is in a small village at the bottom of a hill.', 'The bread is as hard as a stone, so the birds leave it on the plate.', 'The birds always come in the evening, when the bread is old and cold.', 'The cloud stayed in the same place, so the birds went on eating.'],
];
export const DREAM_WRONG8 = [
  ['An hour later, the queen said that all the clocks were showing eight.', 'The owl answered that all the clocks were working perfectly.', "The queen was happy because the golden key was safe in the Time Keeper's pocket.", 'The Time Keeper was sad because his golden key was still missing.'],
  ['Nico said that he had never painted anything in his life.', 'The boy said that he swam in the sea every day.', 'The boy was surprised that Nico had promised him a dream about snow and mountains.', 'The next morning, the boy said that he had been awake all night.'],
  ['The mayor announced that the lantern festival had ended the week before.', 'Mia asked why the mayor had told every family to buy two lanterns.', 'Everyone was surprised because Mia had made the biggest lantern of all.', 'Mia cried because her little lantern had stayed on the ground.'],
  ['The moon was already dancing with the stars in the middle of the sky.', 'The moon was sad because nobody had noticed that she was missing.', 'The stars were surprised because the moon had said that she felt brave.', 'The moon was alone because the cloud had refused to help her.'],
];
export const DREAM_STORIES = 2;
export const dreamSet = (grade = 6) => (grade >= 8 ? DREAMS8 : DREAMS6), dreamWrong = (grade = 6) => (grade >= 8 ? DREAM_WRONG8 : DREAM_WRONG6);
/** The stories of one play: two different ones (indices into dreamSet(grade)). */
export const dreamStories = (grade = 6, rnd = Math.random) => shuffle(dreamSet(grade).map((_, i) => i), rnd).slice(0, DREAM_STORIES);
/** Step k (1-4) of story s: { title, so: the lines already woven, options: three lines (mixed), a: index of the right one }. */
export function dreamRound(s, k, grade = 6, rnd = Math.random) {
  const set = dreamSet(grade), st = set[s], lines = st.slice(1), others = set.filter((o, i) => i !== s && !(NEAR.includes(o[0]) && NEAR.includes(st[0])));
  const wrong = dreamWrong(grade)[s][k - 1], away = others[Math.floor(rnd() * others.length) % others.length].slice(1)[k];      // any of the other stories, so the odd line out is not the same one every time
  const options = shuffle([lines[k], wrong, away], rnd);
  return { title: st[0], so: lines.slice(0, k), options, a: options.indexOf(lines[k]), right: lines[k] };
}

// ---------------------------------------------------------------- (21/12, turn 135) Mushroom Says (the Forest of Memories)
// A game of "Simon says" in a row of six mushrooms: Clover calls an order ("Mushroom says: jump on the second red mushroom from the
// left!") and the child taps that mushroom. Some orders do NOT start with "Mushroom says": then the child must stay still (the button,
// key 0 or Space, or simply wait). Colours, sizes, the animals sitting on the caps, first/second/third, left/right, next to; grade 8-9
// also hear "between", "that is not" and "just to the left of". Every order is checked to point at exactly one mushroom.
export const SHROOM_COLOURS = ['red', 'blue', 'yellow', 'purple'], SHROOM_ANIMALS = ['frog', 'snail', 'butterfly', 'ladybird'];
export const SHROOM_N = 6, SHROOM_ROUNDS = 8, SHROOM_VERBS = ['Jump on', 'Touch', 'Run to', 'Point to'];
const ORD = ['first', 'second', 'third'];
/** A row of six mushrooms: [{ colour, size: 'big'|'small', animal: '' | one of SHROOM_ANIMALS }]; two of them carry an animal. */
export function shroomRow(rnd = Math.random) {
  const row = Array.from({ length: SHROOM_N }, () => ({ colour: SHROOM_COLOURS[Math.floor(rnd() * SHROOM_COLOURS.length)], size: rnd() < 0.5 ? 'big' : 'small', animal: '' }));
  const animals = shuffle(SHROOM_ANIMALS, rnd).slice(0, 2), spots = shuffle(row.map((_, i) => i), rnd).slice(0, 2);
  spots.forEach((s, k) => { row[s].animal = animals[k]; });
  return row;
}
const nth = (row, test, k, fromRight) => { const idx = row.map((m, i) => (test(m) ? i : -1)).filter((i) => i >= 0); if (fromRight) idx.reverse(); return idx[k] ?? -1; };
const many = (row, test) => row.filter(test).length;
/** The ways of naming one mushroom: each (row, rnd) -> { np: the noun phrase, test(i) } or null. (22/12, turn 137) null also when a word of
 *  the phrase would not be needed (the only red mushroom called small and red), and between two colours only when each stands once in the
 *  row, or is the same colour twice. */
const EASY = [
  (row, rnd) => { const c = row[Math.floor(rnd() * SHROOM_N)].colour; return { np: `the ${c} mushroom`, test: (i) => row[i].colour === c }; },
  (row, rnd) => { const m = row[Math.floor(rnd() * SHROOM_N)]; return many(row, (x) => x.colour === m.colour) < 2 || many(row, (x) => x.size === m.size) < 2 ? null : { np: `the ${m.size} ${m.colour} mushroom`, test: (i) => row[i].size === m.size && row[i].colour === m.colour }; },
  (row, rnd) => { const a = row.filter((m) => m.animal)[Math.floor(rnd() * 2)].animal; return { np: `the mushroom with a ${a} on it`, test: (i) => row[i].animal === a }; },
  (row, rnd) => { const k = Math.floor(rnd() * 3), right = rnd() < 0.5, at = right ? SHROOM_N - 1 - k : k; return { np: `the ${ORD[k]} mushroom from the ${right ? 'right' : 'left'}`, test: (i) => i === at }; },
  (row, rnd) => { const a = row.map((m, i) => (m.animal ? i : -1)).filter((i) => i >= 0)[Math.floor(rnd() * 2)], c = row[Math.floor(rnd() * SHROOM_N)].colour; return many(row, (x) => x.colour === c) < 2 ? null : { np: `the ${c} mushroom next to the ${row[a].animal}`, test: (i) => row[i].colour === c && Math.abs(i - a) === 1 }; },
];
const HARD = [
  (row, rnd) => { const c = row[Math.floor(rnd() * SHROOM_N)].colour, k = Math.floor(rnd() * 2) + 1, right = rnd() < 0.5, at = nth(row, (m) => m.colour === c, k, right); return at < 0 ? null : { np: `the ${ORD[k]} ${c} mushroom from the ${right ? 'right' : 'left'}`, test: (i) => i === at }; },
  (row, rnd) => { const at = 1 + Math.floor(rnd() * (SHROOM_N - 2)), a = row[at - 1].colour, b = row[at + 1].colour, na = many(row, (x) => x.colour === a), nb = many(row, (x) => x.colour === b); if (a === b ? na !== 2 : na !== 1 || nb !== 1) return null; return { np: a === b ? `the mushroom between the two ${a} ones` : `the mushroom between the ${a} one and the ${b} one`, test: (i) => i > 0 && i < SHROOM_N - 1 && ((row[i - 1].colour === a && row[i + 1].colour === b) || (row[i - 1].colour === b && row[i + 1].colour === a)) }; },
  (row, rnd) => { const s = rnd() < 0.5 ? 'big' : 'small', c = SHROOM_COLOURS[Math.floor(rnd() * SHROOM_COLOURS.length)]; return many(row, (x) => x.size === s) < 2 || !row.some((x) => x.size === s && x.colour === c) ? null : { np: `the ${s} mushroom that is not ${c}`, test: (i) => row[i].size === s && row[i].colour !== c }; },
  (row, rnd) => { const a = row.filter((m) => m.animal)[Math.floor(rnd() * 2)].animal, at = row.findIndex((m) => m.animal === a), left = rnd() < 0.5; return { np: `the mushroom just to the ${left ? 'left' : 'right'} of the ${a}`, test: (i) => i === at + (left ? -1 : 1) }; },
];
/** The orders of one play: true = it starts with "Mushroom says". Three of eight are traps, never the first (22/12, turn 137: with two, a child who
 *  never noticed them still reached the prize). */
export function shroomPlan(rnd = Math.random) {
  const traps = shuffle([1, 2, 3, 4, 5, 6, 7], rnd).slice(0, 3);
  return Array.from({ length: SHROOM_ROUNDS }, (_, k) => !traps.includes(k));
}
/** One round: { row, text (the whole order), says, a: index of the mushroom (also on a trap round, for the drawing), np }. */
export function shroomRound(says, grade = 6, rnd = Math.random) {
  const ways = grade >= 8 ? [...HARD, ...HARD, ...EASY] : EASY;
  const first = Math.floor(rnd() * ways.length);
  for (let tries = 0; tries < 400; tries++) {
    const way = ways[(first + Math.floor(tries / 40)) % ways.length];      // one way of naming is tried on forty rows before the next: the easy "third from the left" must not win every time
    const row = shroomRow(rnd), w = way(row, rnd); if (!w) continue;
    const hits = row.map((_, i) => i).filter((i) => w.test(i)); if (hits.length !== 1) continue;
    const verb = SHROOM_VERBS[Math.floor(rnd() * SHROOM_VERBS.length)], order = `${verb} ${w.np}!`;
    return { row, text: says ? `Mushroom says: ${order[0].toLowerCase()}${order.slice(1)}` : order, says, a: hits[0], np: w.np };
  }
  throw new Error('no mushroom order');
}
/** Was the child right? pick: a mushroom index, or -1 for "stay still" (the button, or the time ran out). */
export const shroomRight = (q, pick) => (q.says ? pick === q.a : pick === -1);

// ---------------------------------------------------------------- (21/12, turn 136) Fairy Games (the Fairy Isle)
// Three events and a short retelling, run by the fairy Bluebell:
//  - FAIRY RACE: an order is read out ("Crawl under the rope!", "Turn left at the fountain!") and the child presses the move
//    (arrows or WASD). The same rope (log, branch) can be jumped over or crawled under, the fountain stands in the middle: only the words tell.
//    Grade 8-9 also hear two moves in one order ("Turn left at the fountain, then jump over the log!") and "Don't …: …".
//  - RING TOSS: "Throw the ring onto the blue peg!" (grade 8-9: "the tallest peg", "the peg between the red one and the green one");
//    a marker swings over four pegs and the child throws at the right moment (Space or a click).
//  - MUSHROOM HOP: "Hop on the red mushroom, then the blue one, then the yellow one!": the child hops in that order (keys 1-4).
//  - RETELL: three questions about what the child really did, answered in the past simple ("I jumped over the log.", "I threw two rings…").
export const FAIRY_MOVES = { jump: ['⬆', 'jump'], crawl: ['⬇', 'crawl'], left: ['⬅', 'turn left'], right: ['➡', 'turn right'] };
/** [move, the order's words, the thing on the track (picture, word)]. The rope, the log and the branch can be jumped over or crawled under. */
export const FAIRY_ORDERS = [
  ['jump', 'Jump over the rope!', '🪢', 'rope'], ['jump', 'Jump over the log!', '🪵', 'log'], ['jump', 'Jump over the puddle!', 'puddle', 'puddle'], ['jump', 'Jump over the branch!', '🌿', 'branch'],
  ['crawl', 'Crawl under the rope!', '🪢', 'rope'], ['crawl', 'Crawl under the branch!', '🌿', 'branch'], ['crawl', 'Crawl under the log!', '🪵', 'log'], ['crawl', 'Crawl under the table!', 'table', 'table'],
  ['left', 'Turn left at the fountain!', '⛲', 'fountain'], ['left', 'Turn left at the big tree!', '🌳', 'big tree'], ['left', 'Turn left at the bridge!', '🌉', 'bridge'],
  ['right', 'Turn right at the fountain!', '⛲', 'fountain'], ['right', 'Turn right at the big tree!', '🌳', 'big tree'], ['right', 'Turn right at the bridge!', '🌉', 'bridge'],
];
export const FAIRY_RACE = 4, FAIRY_TOSS = 4, FAIRY_HOP = 3, FAIRY_RETELL = 3, FAIRY_TOTAL = FAIRY_RACE + FAIRY_TOSS + FAIRY_HOP + FAIRY_RETELL;
const lower = (s) => s[0].toLowerCase() + s.slice(1);
/** The race: four steps { text, moves: [move, …], things: [[icon, word], …], said: [[move, word], …] }. One jump and one crawl always,
 *  so the retelling can ask about them. Grade 8-9: one step with two moves and one "Don't …" step. */
export function fairyRace(grade = 6, rnd = Math.random) {
  const used = new Set(), key = (o) => (o[0] === 'left' || o[0] === 'right' ? o[3] : o[1]);      // every order of one race is different, and a turn is never twice at the same place
  const pick = (move, not) => { const all = FAIRY_ORDERS.filter((o) => o[0] === move && o[3] !== not), fresh = all.filter((o) => !used.has(key(o))), a = fresh.length ? fresh : all; const o = a[Math.floor(rnd() * a.length)]; used.add(key(o)); return o; };
  const turn = () => (rnd() < 0.5 ? 'left' : 'right'), hard = grade >= 8, kinds = shuffle(['jump', 'crawl', turn(), hard || rnd() < 0.5 ? turn() : rnd() < 0.5 ? 'jump' : 'crawl'], rnd);      // grade 8-9: one jump, one crawl and two turns (one turn gets a second move)
  const dont = hard ? kinds.findIndex((k) => k === 'jump' || k === 'crawl') : -1, two = hard ? kinds.findIndex((k) => k === 'left' || k === 'right') : -1;
  return kinds.map((k, i) => {
    if (i === dont) { used.add('Jump over the rope!'); used.add('Crawl under the rope!'); return { text: k === 'crawl' ? 'Don\'t jump over the rope: crawl under it!' : 'Don\'t crawl under the rope: jump over it!', moves: [k], things: [['🪢', 'rope']], said: [[k, 'rope']] }; }      // grade 8-9: the rope can be jumped over or crawled under, only the second half of the order tells
    const o = pick(k, hard ? 'rope' : '');
    if (i !== two) return { text: o[1], moves: [k], things: [[o[2], o[3]]], said: [[k, o[3]]] };
    const free = (m) => FAIRY_ORDERS.some((x) => x[0] === m && x[3] !== 'rope' && !used.has(key(x))), k2 = shuffle(['jump', 'crawl'], rnd).find(free) || 'jump', o2 = pick(k2, 'rope');      // grade 8-9: two moves in one order
    return { text: `${o[1].slice(0, -1)}, then ${lower(o2[1])}`, moves: [k, k2], things: [[o[2], o[3]], [o2[2], o2[3]]], said: [[k, o[3]], [k2, o2[3]]] };
  });
}
export const PEG_COLOURS = ['red', 'blue', 'yellow', 'green'];
/** One throw: { pegs: [{ colour, h }], text, a: the index of the right peg }. h: 1-4, all different. */
export function fairyToss(grade = 6, rnd = Math.random) {
  const cols = shuffle(PEG_COLOURS, rnd), hs = shuffle([1, 2, 3, 4], rnd), pegs = cols.map((colour, i) => ({ colour, h: hs[i] }));
  const ways = grade >= 8 ? ['colour', 'tallest', 'shortest', 'between', 'between'] : ['colour', 'colour', 'tallest', 'shortest'], way = ways[Math.floor(rnd() * ways.length)];
  let a = Math.floor(rnd() * 4), np = `the ${pegs[a].colour} peg`;
  if (way === 'tallest') { a = pegs.findIndex((p) => p.h === 4); np = 'the tallest peg'; }
  else if (way === 'shortest') { a = pegs.findIndex((p) => p.h === 1); np = 'the shortest peg'; }
  else if (way === 'between') { a = 1 + Math.floor(rnd() * 2); const [l, r] = rnd() < 0.5 ? [a - 1, a + 1] : [a + 1, a - 1]; np = `the peg between the ${pegs[l].colour} one and the ${pegs[r].colour} one`; }
  return { pegs, text: `Throw the ring onto ${np}!`, a, np };
}
export const HOP_COLOURS = ['red', 'blue', 'yellow', 'purple'];
/** One hop: { text, seq: [mushroom index, …] } (3 hops; grade 8-9: 4, said with "first", "after that" and "finally"). Never the same mushroom twice in a row. */
export function fairyHop(grade = 6, rnd = Math.random) {
  const n = grade >= 8 ? 4 : 3, seq = [];
  while (seq.length < n) { const i = Math.floor(rnd() * 4); if (i !== seq[seq.length - 1]) seq.push(i); }
  const c = seq.map((i) => HOP_COLOURS[i]);
  const text = n === 3 ? `Hop on the ${c[0]} mushroom, then the ${c[1]} one, then the ${c[2]} one!` : `First, hop on the ${c[0]} mushroom. Then hop on the ${c[1]} one. After that, hop on the ${c[2]} one. Finally, hop on the ${c[3]} one!`;
  return { text, seq };
}
const PAST = { jump: ['jumped', 'over'], crawl: ['crawled', 'under'] }, NOPAST = { jump: 'jump', crawl: 'crawl' };
/** The other things a wrong answer may name: only what one could really jump over or crawl under; the last two are never on the track. */
const OTHER = { jump: ['rope', 'log', 'puddle', 'branch', 'bench', 'fence'], crawl: ['rope', 'branch', 'log', 'table', 'bench', 'fence'], see: ['rope', 'log', 'puddle', 'branch', 'table', 'bench', 'fence'] };
const WORDS = ['no', 'one', 'two', 'three', 'four'];
/** The retelling: three questions { ask, options, a, notes } from what happened. race: the steps, rings: how many landed right, hop: the last
 *  hop. (22/12, turn 137) did: what the child really did, { moves: the [move, word] pairs done right, first: the mushroom hopped on first in
 *  the last round (-1: none) }; without it the orders are taken as done. A child who did none of it is asked about what was on the track and
 *  what the fairy called. The wrong options come in three patterns, one for each question in mixed order: a wrong form and a wrong fact, two
 *  wrong forms, two wrong facts (the odd one out used to be always the same). notes[i]: why option i is wrong ('' for the right one). */
export function fairyRetell(race, rings, hop, rnd = Math.random, did = null) {
  const out = [], said = race.flatMap((s) => s.said), done = did ? did.moves : said, first = did ? did.first : hop.seq[0], kinds = shuffle(['both', 'form', 'fact'], rnd);
  // say(tense, fact): the sentence; right: the true fact; wrong: other facts (two at least); form: the note about the tense; fact(f): the note about a wrong fact
  const q = (ask, say, right, wrong, form, fact) => {
    const kind = kinds[out.length], [f1, f2] = shuffle(wrong, rnd), R = [say(true, right), ''], bad = [say(false, right), form];
    const all = shuffle(kind === 'both' ? [R, bad, [say(true, f1), fact(f1)]] : kind === 'form' ? [R, bad, [say(false, f1), form]] : [R, [say(true, f1), fact(f1)], [say(true, f2), fact(f2)]], rnd);
    out.push({ ask, options: all.map((o) => o[0]), a: all.indexOf(R), notes: all.map((o) => o[1]) });
  };
  const PASTNOTE = 'Chuyện đã xảy ra rồi: dùng quá khứ đơn, ', other = (list) => list.filter((w) => !said.some(([, x]) => x === w)), notThe = (r) => (f) => `Đúng ngữ pháp, nhưng nhớ lại nhé: là the ${r}, không phải the ${f}.`;
  const act = done.filter(([k]) => k === 'jump' || k === 'crawl');
  if (act.length) { const [k, word] = act[Math.floor(rnd() * act.length)]; q(`What did you ${k} ${PAST[k][1]}?`, (past, w) => `I ${past ? PAST[k][0] : NOPAST[k]} ${PAST[k][1]} the ${w}.`, word, other(OTHER[k]), `${PASTNOTE}${k} → ${PAST[k][0]}.`, notThe(word)); }
  else { const word = said[Math.floor(rnd() * said.length)][1]; q('What did you see on the track?', (past, w) => `I ${past ? 'saw' : 'see'} a ${w}.`, word, other(OTHER.see), `${PASTNOTE}see → saw.`, (f) => `Đúng ngữ pháp, nhưng nhớ lại nhé: trên đường chạy không có a ${f}.`); }
  const n = Math.max(0, Math.min(4, rings)), ring = (m) => `${WORDS[m][0].toUpperCase()}${WORDS[m].slice(1)} ${m === 1 ? 'ring' : 'rings'}`;
  q('How many rings landed on the correct peg?', (past, m) => `${ring(m)} ${past ? 'landed' : m === 1 ? 'lands' : 'land'} on the correct peg.`, n, [0, 1, 2, 3, 4].filter((m) => m !== n), `${PASTNOTE}land → landed.`, (m) => `Đúng ngữ pháp, nhưng đếm lại nhé: ${n} vòng vào đúng cọc, không phải ${m}.`);
  const colour = HOP_COLOURS[first >= 0 ? first : hop.seq[0]], rest = HOP_COLOURS.filter((c) => c !== colour), notOne = (f) => `Đúng ngữ pháp, nhưng nhớ lại nhé: là the ${colour} one, không phải the ${f} one.`;
  if (first >= 0) q('In the last round, which mushroom did you hop on first?', (past, c) => `I ${past ? 'hopped' : 'hoped'} on the ${c} one first.`, colour, rest, 'hop → hopped (gấp đôi chữ p). Còn "hoped" là đã hy vọng (từ hope).', notOne);
  else q('In the last round, which mushroom did Bluebell call first?', (past, c) => `She ${past ? 'called' : 'calls'} the ${c} one first.`, colour, rest, `${PASTNOTE}call → called.`, notOne);
  return out;
}

/** How far the child was from a prize not won yet, in Vietnamese ('' when the game has no prize, it is won, or it is already in the home). */
export function prizeGap(id, score, owned, vi) {
  const p = PRIZES[id]; if (!p || owned || !vi || score >= p.score) return '';
  return `Đạt ${p.score}${p.of ? '/' + p.of : ''} để nhận ${vi} cho nhà: con còn thiếu ${p.score - score} ${p.unit || 'điểm'}.`;
}

// ---------------------------------------------------------------- (22/12, turn 138) the guest game of the week
// Three of the four newest games stand in lands of level 45 and more, so the children would wait weeks to meet them. Every week one of the
// four visits the village square with its own host: same game, same fee and questions; the prize for the home is still won only in its land.
export const GUESTS = ['shroom', 'rescue', 'fairygames', 'dream'], GUEST_AT = [-4, 19];
export const GUEST_LAND = { shroom: 'forest', rescue: 'volcano', fairygames: 'fairy', dream: 'dream' };
/** The number of a week on the computer's own calendar; a new one starts on Monday (day 0 of the count was a Thursday). */
export const weekNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7);
export const guestOf = (week = weekNo()) => GUESTS[((week % GUESTS.length) + GUESTS.length) % GUESTS.length];
export const guestHello = (land) => 'Hello from ' + (/Kingdom|Forest/.test(land.en) ? 'the ' : '') + land.en + '! I am here all week.';
/** What the result of a guest game says about the prize ('' when it is already in the home). vi: the prize, land: a row of world.js MAPS. */
export function guestNote(id, score, owned, vi, land) {
  if (owned || !vi || !land) return '';
  const at = `${land.vi.split(' · ').pop()} (từ cấp ${land.lv[0]})`;
  return wonPrize(id, score) ? `Giỏi quá, con đã đủ điểm! Tới ${at} chơi lại như thế là nhận được ${vi} cho nhà.` : `Đây là trò khách. Quà ${vi} nhận ở ${at}: cần ${PRIZES[id].score}/${PRIZES[id].of} điểm, con được ${score}.`;
}
