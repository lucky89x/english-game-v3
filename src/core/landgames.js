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

/** The prize of each game: a thing for the home, given the first time the score reaches `score`. */
export const PRIZES = {
  bazaar: { item: 'gm_carpet', score: 6, of: 8 },
  slide: { item: 'gm_snowman', score: 9, of: 12 },
  mine: { item: 'gm_gemchest', score: 10, of: 0 },
  rune: { item: 'gm_runestone', score: 5, of: 6 },
  balloon: { item: 'gm_starlamp', score: 4, of: 5 },
  robot: { item: 'gm_robot', score: 5, of: 6 },
  rescue: { item: 'gm_rescuebell', score: 5, of: 6 },      // (20/12, turn 133) Rescue Run, the Volcano Valley
  dream: { item: 'gm_dreampainting', score: 6, of: 8 },      // (20/12, turn 134) Dream Weaver, the Dream Kingdom
  shroom: { item: 'gm_mushroomlamp', score: 6, of: 8 },      // (21/12, turn 135) Mushroom Says, the Forest of Memories
  fairygames: { item: 'gm_fairymedal', score: 10, of: 14 },      // (21/12, turn 136) Fairy Games, the Fairy Isle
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
  const card = pool[Math.floor(rnd() * pool.length) % pool.length], others = pool.filter((c) => c.id !== card.id && c.vi !== card.vi).sort(() => rnd() - 0.5).slice(0, 2), opts = [card, ...others].sort(() => rnd() - 0.5);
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
/** The places: id, picture, English word, Vietnamese. */
export const PLACES = {
  hill: ['⛰️', 'the high hill', 'đồi cao'], river: ['🏞️', 'the river', 'con sông'], cave: ['🕳️', 'the cave', 'hang động'], shelter: ['🛖', 'the stone shelter', 'hầm trú bằng đá'],
  field: ['🌾', 'the open field', 'cánh đồng trống'], tower: ['🗼', 'the tall tower', 'tháp cao'], lake: ['💧', 'the lake', 'cái hồ'], forest: ['🌲', 'the forest', 'khu rừng'],
  roof: ['🏫', 'the school roof', 'mái trường'], table: ['🪑', 'under a strong table', 'dưới gầm bàn chắc'], beach: ['🏖️', 'the beach', 'bãi biển'], hut: ['🏠', 'the warm hut', 'túp lều ấm'],
  bridge: ['🌉', 'the bridge', 'cây cầu'], road: ['🛣️', 'the wide road', 'con đường rộng'],
};
/** [the order for grade 6-7, the order for grade 8-9, the safe place, two wrong places]. */
export const RESCUE = [
  ['The volcano is erupting! Go to the high hill. Stay away from the river of lava.', 'The volcano has started to erupt. Everyone must climb to the high hill and keep away from the river, because the lava is flowing into it.', 'hill', 'river', 'cave'],
  ['A big storm is coming. Go into the stone shelter.', 'A violent storm is coming tonight. The wind could break the windows, so everyone should wait inside the stone shelter.', 'shelter', 'field', 'tower'],
  ['The river is flooding! Go up to the school roof.', 'Heavy rain has made the river flood the village. Do not cross the bridge: wait on the school roof until the boats arrive.', 'roof', 'bridge', 'field'],
  ['The ground is shaking! Get under a strong table.', 'An earthquake is shaking the houses. Stay inside and get under a strong table. Do not run to the tower.', 'table', 'tower', 'bridge'],
  ['There is a fire in the forest! Run to the lake.', 'A forest fire is spreading quickly towards the village. Leave the forest and wait by the lake, where the fire cannot reach you.', 'lake', 'forest', 'cave'],
  ['Rocks are falling from the mountain! Go to the wide road.', 'A landslide is coming down the mountain. Move away from the cave and the cliffs, and evacuate along the wide road.', 'road', 'cave', 'hill'],
  ['A giant wave is coming! Go up the tall tower.', 'A tsunami is moving towards the coast. Leave the beach at once and climb the tall tower in the middle of the town.', 'tower', 'beach', 'river'],
  ['There is a snowstorm! Stay in the warm hut.', 'A snowstorm has started and it is getting dark. Do not walk across the open field: stay in the warm hut until morning.', 'hut', 'field', 'lake'],
];
export const RESCUE_ROUNDS = 6;
/** Round k: { text, places (three place ids, mixed), a (index of the safe one), id (the place) }. */
export function rescueRound(k, order, grade = 6, rnd = Math.random) {
  const [easy, hard, right, w1, w2] = RESCUE[order[k % order.length]], places = shuffle([right, w1, w2], rnd);
  return { text: grade >= 8 ? hard : easy, places, a: places.indexOf(right), id: right };
}
export const rescueOrder = (rnd = Math.random) => shuffle(RESCUE.map((_, i) => i), rnd);

// ---------------------------------------------------------------- (20/12, turn 134) Dream Weaver (the Dream Kingdom)
// A short story is woven line by line: the first line is given, then for each next line the child picks the one of three that carries
// the story on. The wrong ones are a line that comes too early (a later line of the same story) and a line of another story. Stories
// written for the game; grade 8-9 stories tell what people said (reported speech, the grammar of the last units of grade 8).
export const DREAMS6 = [
  ['The Lost Star', 'A little star fell from the sky into the Dream Kingdom.', 'It landed softly in a field of candy flowers.', 'A kind rabbit found the star and gave it a warm blanket.', 'Together they climbed the tallest pillow hill.', 'From the top, the star jumped back into the sky and smiled.'],
  ['The Sleepy Dragon', 'Every night, a small dragon could not fall asleep.', 'He counted sheep, but the sheep were too noisy.', 'So his grandmother sang him a quiet song about the sea.', 'Slowly his eyes closed and he began to dream.', 'In the morning, the dragon felt happy and full of energy.'],
  ['The Moon Boat', 'Ella found an old boat shaped like a moon.', 'She painted it silver and filled it with lanterns.', 'When night came, the boat lifted up into the air.', 'It carried her over the sleeping towns and quiet lakes.', 'At sunrise, it landed gently back in her garden.'],
  ['The Cloud Bakery', 'Mr Puff has a bakery on a white cloud.', 'Every morning he bakes bread that is as soft as snow.', 'Birds fly up to buy his warm rolls.', 'One day the wind blew his cloud far away.', 'The birds pulled the cloud home with long ribbons.'],
];
export const DREAMS8 = [
  ['The Clock That Stopped', 'One evening, all the clocks in the Dream Kingdom stopped at seven.', 'The queen asked the owl why time had stopped.', 'The owl said that the Time Keeper had lost his golden key.', 'Ella offered to search the castle, and she found the key under a carpet.', 'The Time Keeper thanked her and said that the night could finally begin.'],
  ['The Painter of Dreams', 'Nico painted dreams for children who could not sleep.', 'One night a boy told him that he had never seen the sea.', 'Nico promised that he would paint a dream full of waves and shells.', 'The boy slept deeply and dreamed of swimming with dolphins.', 'The next morning, he told his mother that he had visited the ocean.'],
  ['The Lantern Festival', 'The Dream Kingdom was getting ready for its lantern festival.', 'The mayor announced that every family should make one lantern.', 'Mia made a small lantern, and her brother said that it would never fly.', 'That night, her little lantern rose higher than all the others.', 'Her brother admitted that he had been wrong and gave her a hug.'],
  ['The Shy Moon', 'The moon was too shy to come out on the night of the party.', 'The stars told her that everyone was waiting for her light.', 'She said that she was afraid people would laugh at her.', 'A small cloud stayed beside her and helped her feel brave.', 'At last the moon appeared, and the whole kingdom cheered.'],
];
export const DREAM_STORIES = 2;
export const dreamSet = (grade = 6) => (grade >= 8 ? DREAMS8 : DREAMS6);
/** The stories of one play: two different ones (indices into dreamSet(grade)). */
export const dreamStories = (grade = 6, rnd = Math.random) => shuffle(dreamSet(grade).map((_, i) => i), rnd).slice(0, DREAM_STORIES);
/** Step k (1-4) of story s: { title, so: the lines already woven, options: three lines (mixed), a: index of the right one }. */
export function dreamRound(s, k, grade = 6, rnd = Math.random) {
  const set = dreamSet(grade), st = set[s], lines = st.slice(1), others = set.filter((_, i) => i !== s);
  const early = k + 1 < lines.length ? lines[k + 1] : others[Math.floor(rnd() * others.length) % others.length].slice(1)[Math.max(0, k - 1)];
  const away = others.find((o) => o.slice(1)[k] !== early) || others[0], wrong = away.slice(1)[k];
  const options = shuffle([lines[k], early, wrong], rnd);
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
/** The ways of naming one mushroom: each (row, rnd) -> { np: the noun phrase, test(i) } or null. */
const EASY = [
  (row, rnd) => { const c = row[Math.floor(rnd() * SHROOM_N)].colour; return { np: `the ${c} mushroom`, test: (i) => row[i].colour === c }; },
  (row, rnd) => { const m = row[Math.floor(rnd() * SHROOM_N)]; return { np: `the ${m.size} ${m.colour} mushroom`, test: (i) => row[i].size === m.size && row[i].colour === m.colour }; },
  (row, rnd) => { const a = row.filter((m) => m.animal)[Math.floor(rnd() * 2)].animal; return { np: `the mushroom with a ${a} on it`, test: (i) => row[i].animal === a }; },
  (row, rnd) => { const k = Math.floor(rnd() * 3), right = rnd() < 0.5, at = right ? SHROOM_N - 1 - k : k; return { np: `the ${ORD[k]} mushroom from the ${right ? 'right' : 'left'}`, test: (i) => i === at }; },
  (row, rnd) => { const a = row.map((m, i) => (m.animal ? i : -1)).filter((i) => i >= 0)[Math.floor(rnd() * 2)], c = row[Math.floor(rnd() * SHROOM_N)].colour; return { np: `the ${c} mushroom next to the ${row[a].animal}`, test: (i) => row[i].colour === c && Math.abs(i - a) === 1 }; },
];
const HARD = [
  (row, rnd) => { const c = row[Math.floor(rnd() * SHROOM_N)].colour, k = Math.floor(rnd() * 2) + 1, right = rnd() < 0.5, at = nth(row, (m) => m.colour === c, k, right); return at < 0 ? null : { np: `the ${ORD[k]} ${c} mushroom from the ${right ? 'right' : 'left'}`, test: (i) => i === at }; },
  (row, rnd) => { const at = 1 + Math.floor(rnd() * (SHROOM_N - 2)), a = row[at - 1].colour, b = row[at + 1].colour; return { np: `the mushroom between the ${a} one and the ${b} one`, test: (i) => i > 0 && i < SHROOM_N - 1 && ((row[i - 1].colour === a && row[i + 1].colour === b) || (row[i - 1].colour === b && row[i + 1].colour === a)) }; },
  (row, rnd) => { const s = rnd() < 0.5 ? 'big' : 'small', c = SHROOM_COLOURS[Math.floor(rnd() * SHROOM_COLOURS.length)]; return { np: `the ${s} mushroom that is not ${c}`, test: (i) => row[i].size === s && row[i].colour !== c }; },
  (row, rnd) => { const a = row.filter((m) => m.animal)[Math.floor(rnd() * 2)].animal, at = row.findIndex((m) => m.animal === a), left = rnd() < 0.5; return { np: `the mushroom just to the ${left ? 'left' : 'right'} of the ${a}`, test: (i) => i === at + (left ? -1 : 1) }; },
];
/** The orders of one play: true = it starts with "Mushroom says". Two of eight are traps, never the first. */
export function shroomPlan(rnd = Math.random) {
  const traps = shuffle([1, 2, 3, 4, 5, 6, 7], rnd).slice(0, 2);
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
//    (arrows or WASD). The same rope can be jumped over or crawled under, the fountain stands in the middle: only the words tell.
//    Grade 8-9 also hear two moves in one order ("Turn left at the fountain, then jump over the log!") and "Don't …: …".
//  - RING TOSS: "Throw the ring onto the blue peg!" (grade 8-9: "the tallest peg", "the peg between the red one and the green one");
//    a marker swings over four pegs and the child throws at the right moment (Space or a click).
//  - MUSHROOM HOP: "Hop on the red mushroom, then the blue one, then the yellow one!": the child hops in that order (keys 1-4).
//  - RETELL: three questions about what happened, answered in the past simple ("I jumped over the log.", "I threw two rings…").
export const FAIRY_MOVES = { jump: ['⬆', 'jump'], crawl: ['⬇', 'crawl'], left: ['⬅', 'turn left'], right: ['➡', 'turn right'] };
/** [move, the order's words, the thing on the track (picture, word)]. */
export const FAIRY_ORDERS = [
  ['jump', 'Jump over the rope!', '🪢', 'rope'], ['jump', 'Jump over the log!', '🪵', 'log'], ['jump', 'Jump over the puddle!', '💧', 'puddle'],
  ['crawl', 'Crawl under the rope!', '🪢', 'rope'], ['crawl', 'Crawl under the branch!', '🌿', 'branch'], ['crawl', 'Crawl under the table!', '🪑', 'table'],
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
  const text = n === 3 ? `Hop on the ${c[0]} mushroom, then the ${c[1]} one, then the ${c[2]} one!` : `First hop on the ${c[0]} mushroom. Then hop on the ${c[1]} one. After that, hop on the ${c[2]} one. Finally, hop on the ${c[3]} one!`;
  return { text, seq };
}
const PAST = { jump: ['jumped', 'over'], crawl: ['crawled', 'under'] }, NOPAST = { jump: 'jump', crawl: 'crawl' };
const WORDS = ['zero', 'one', 'two', 'three', 'four'];
/** The retelling: three questions { ask, options, a } from what happened. race: the steps, rings: how many landed right, hop: the last hop. */
export function fairyRetell(race, rings, hop, rnd = Math.random) {
  const out = [], done = race.flatMap((s) => s.said), act = done.filter(([k]) => k === 'jump' || k === 'crawl'), [k, word] = act[Math.floor(rnd() * act.length)];
  const otherThing = ['rope', 'log', 'puddle', 'branch', 'table'].filter((w) => !done.some(([, x]) => x === w))[0] || 'bench';
  const q = (ask, right, w1, w2) => { const options = shuffle([right, w1, w2], rnd); out.push({ ask, options, a: options.indexOf(right) }); };
  q(`What did you ${k} ${PAST[k][1]}?`, `I ${PAST[k][0]} ${PAST[k][1]} the ${word}.`, `I ${NOPAST[k]} ${PAST[k][1]} the ${word}.`, `I ${PAST[k][0]} ${PAST[k][1]} the ${otherThing}.`);
  const n = Math.max(0, Math.min(4, rings)), ring = (m) => `${WORDS[m][0].toUpperCase()}${WORDS[m].slice(1)} ${m === 1 ? 'ring' : 'rings'}`;
  q('How many rings landed on the right peg?', `${ring(n)} landed on the right peg.`, `${ring(n === 4 ? 3 : n + 1)} landed on the right peg.`, `${ring(n)} land on the right peg.`);
  const first = HOP_COLOURS[hop.seq[0]], other = HOP_COLOURS.find((c) => c !== first && c !== HOP_COLOURS[hop.seq[1]]);
  q('In the last hop, which mushroom did you hop on first?', `I hopped on the ${first} one first.`, `I hoped on the ${first} one first.`, `I hopped on the ${other} one first.`);
  return out;
}
