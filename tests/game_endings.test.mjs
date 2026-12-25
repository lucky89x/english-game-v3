// (25/12, turn 157) What "Chưa hiểu" says about a word with an ending (core/endings.js): gems, runs, painted, singing, taller, mum's. Every sentence below
// stands in the game; "?" means: the line does not tell whether it is a thing or something one does, so the open form "(dance + s)" is the right one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explain, DICT } from '../src/core/explain.js';
import { spelled, kindOf, NOUNS, VERBS, SENSES, BY_LINE } from '../src/core/endings.js';
import { DEEP, DEEP_IDS } from '../src/core/deep/index.js';
import { sampled } from './board_lines.mjs';

const units = (...grades) => { const m = new Map(); for (const g of grades) for (let u = 1; u <= 12; u++) for (const v of JSON.parse(readFileSync(new URL(`../data/learning/g${g}_u${String(u).padStart(2, '0')}.json`, import.meta.url), 'utf8')).vocabulary || []) if (v.word.split(/\s+/).length <= 3 && v.word.length > 2) m.set(v.word.toLowerCase(), v.vi); return m; };
const vi = (line, w, gloss) => { const x = explain(line, gloss).words.find((q) => q.w.toLowerCase() === w); assert.ok(x, `${w} in: ${line}`); return x.vi; };

test('endings: the wording a child reads', () => {
  const same = (line, w, want) => assert.equal(vi(line, w), want, line);
  same('Collect three gems.', 'gems', 'đá quý (số nhiều của gem)'); same('You have three gifts and two bags.', 'bags', 'những cái túi (số nhiều của bag)'); same('Two crates are on the quay.', 'crates', 'thùng gỗ (số nhiều của crate)'); same('Pepper runs to the door.', 'runs', 'chạy (run, đi với he/she/it)');
  same('I jumped over the log.', 'jumped', 'đã nhảy (quá khứ của jump)'); same('Who has opened the cave?', 'opened', 'đã mở (dạng 3 của open)'); same('The signs were painted by Uncle Sam.', 'painted', 'được / bị vẽ, sơn, tô màu (dạng 3 của paint)');
  same('The Yeti is sitting in your way.', 'sitting', 'đang ngồi (từ sit)'); same('I like reading.', 'reading', 'đọc (read + ing)'); same('Ice is colder than water.', 'colder', 'lạnh hơn (từ cold)'); same('Take the oldest gate.', 'oldest', 'cũ nhất, già nhất (từ old)');
  same("My mother's sister is my aunt.", "mother's", 'của mẹ'); same("My bike's got a flat tyre.", "bike's", 'xe đạp (= bike has)'); same("Dad's cooking the soup.", "dad's", 'bố (= dad is)'); same('He speaks politely.', 'politely', 'một cách lịch sự (từ polite)');
  same('The bridge is closed on Sundays.', 'sundays', 'Chủ nhật hằng tuần (Sunday + s)'); same('Luma is a dream weaver.', 'weaver', 'người dệt');
});
test('endings: a thing or something one does? read from the words around it', () => {
  const N = [['I wear two brown hats, and a hundred cooks get up!', 'cooks'], ['Luma asked us what was in our dreams.', 'dreams'], ['She has ten plants already!', 'plants'], ['I sell cold drinks.', 'drinks'], ['There are more shops at the harbour.', 'shops'], ['The queen threw two rings…', 'rings'], ['We went home with our heads full of stars.', 'heads'],
    ['It waters my plants, and it cleans my floor.', 'plants'], ['I like walks and long rides.', 'walks'], ['He never eats plants.', 'plants'], ['The cooks say: We are in the forest.', 'cooks'], ['Answers: One / Two', 'answers'], ['I hate dresses.', 'dresses'], ['There are three lifts.', 'lifts'], ['3 stamps', 'stamps'], ['Whisper shades take the good dreams.', 'dreams'], ['Nico painted dreams for children.', 'dreams'], ["Don't offer it plants.", 'plants'], ['Petal snappers ate the festival flags.', 'snappers'], ['He is coughing, but he has the matches.', 'matches'], ['I watch films until midnight.', 'films'], ['The lands fell silent.', 'lands'], ['Turn off the lights before you leave.', 'lights'], ['He tells good jokes and makes us laugh.', 'jokes']];
  const V = [['When it calls the sun, run into the shade.', 'calls'], ['Tom copies you.', 'copies'], ['She smiles and says hello.', 'smiles'], ['Momo walks to the old mill.', 'walks'], ['Who helps Pepper open the door?', 'helps'], ['It never rains here.', 'rains'], ['The film starts at eight.', 'starts'], ['My brother plays chess every Sunday.', 'plays'], ['The school stands on a small hill.', 'stands'], ['What covers the moon?', 'covers'],
    ['Something calls our names all night!', 'calls'], ['The Fairy Dance starts half an hour late.', 'starts'], ['The big lamp turns and helps the ships.', 'turns'], ['The ___ helps us find books.', 'helps'], ['She always dreams of the sea.', 'dreams'], ['Ice cools them down!', 'cools'], ['My robot waters the flowers.', 'waters'], ['Camel 1 stands on the bottom.', 'stands'], ['dives, rests, jumps', 'rests'], ['My father cooks dinner.', 'cooks'], ['Dad heats some bread.', 'heats'], ['Then everyone lights their lantern.', 'lights'], ['The door needs ten lamps.', 'needs'], ['Which letter answers which window?', 'answers'], ['The next card you take costs no hearts.', 'costs'], ['My bag matches my shoes.', 'matches'], ['The bird has two big wings and flies high.', 'flies'], ['The arrow points left.', 'points']];
  const O = [['Stones: [a] [dances] [the farmer] [with]', 'dances'], ['Every shield you have breaks.', 'breaks'], ['Rainbow Falls', 'falls'], ['It is one of the natural wonders of our land.', 'wonders'], ['The next card you take breaks.', 'breaks'], ['It smells good, and we love good smells.', 'smells']];
  for (const [l, w] of N) assert.match(vi(l, w), /\(số nhiều của /, l); for (const [l, w] of V) assert.match(vi(l, w), /, đi với he\/she\/it\)$/, l); for (const [l, w] of O) assert.match(vi(l, w), /\+ s\)$/, l);
  assert.equal(vi('My robot waters the flowers.', 'waters'), 'tưới (water, đi với he/she/it)'); assert.equal(vi('She rings the bell.', 'rings'), 'reo, rung chuông (ring, đi với he/she/it)'); assert.equal(vi('Two rings are missing.', 'rings'), 'những chiếc nhẫn; cái vòng (số nhiều của ring)');
});
test('endings: -ed and -ing say no more than the line does', () => {
  for (const [l, w] of [['The king painted arrows.', 'painted'], ['He needed a torch.', 'needed'], ['"I want to visit the old castle," shouted Nico.', 'shouted'], ['The knot opened its mouth.', 'opened']]) assert.match(vi(l, w), /^đã .*\(quá khứ của /, l);
  for (const [l, w] of [['The door is locked and the box was opened by Tom.', 'opened'], ['The stone must be pressed.', 'pressed'], ['Was the stone moved?', 'moved']]) assert.match(vi(l, w), /^được \/ bị /, l);
  for (const [l, w] of [['She has never learned to swim.', 'learned'], ["They've moved the concert.", 'moved'], ['Have you crossed the bridge?', 'crossed']]) assert.match(vi(l, w), /^đã .*\(dạng 3 của /, l);
  for (const [l, w] of [['The owls are not sleeping.', 'sleeping'], ['Is the dragon flying?', 'flying'], ["I'm selling my sweets.", 'selling'], ['What are you eating?', 'eating']]) assert.match(vi(l, w), /^đang /, l);
  for (const [l, w] of [['Her hobby is painting and climbing.', 'climbing'], ['Thank you for finding my cat!', 'finding'], ['Swimming is fun.', 'swimming'], ['There is a dog under the tree, sleeping.', 'sleeping'], ['Keep pulling!', 'pulling']]) assert.doesNotMatch(vi(l, w), /^đang/, l);
});
test('endings: a form that stands whole in the dictionary follows the line as well ("I like playing" is not "đang chơi")', () => {
  const same = (line, w, want) => assert.equal(vi(line, w), want, line); for (const w of BY_LINE) { assert.ok(DICT.has(w), w); assert.match(vi(`Here is the word: ${w}`, w), /\([a-z]+( \+ (s|ed|ing)|, đi với he\/she\/it)\)$|\(số nhiều của [a-z]+\)$/, w); }
  same('I like playing football.', 'playing', 'chơi (play + ing)'); same("I'm playing my guitar.", 'playing', 'đang chơi (từ play)'); same('Hobbies like collecting stamps are fun.', 'collecting', 'sưu tầm (collect + ing)'); same('Shh! The baby is crying.', 'crying', 'đang khóc; kêu lên (từ cry)');
  same('She pulled the boy out.', 'pulled', 'đã kéo (quá khứ của pull)'); same('The bridge is covered with ice.', 'covered', 'được / bị che, phủ (dạng 3 của cover)'); same('The road is blocked.', 'blocked', 'được / bị chặn, chắn (dạng 3 của block)'); same('We cooked dinner.', 'cooked', 'đã nấu (quá khứ của cook)'); same('He knows the way.', 'knows', 'biết (know, đi với he/she/it)');
  same('There was a painting of a girl.', 'painting', 'bức tranh'); same('She is painting a picture.', 'painting', 'đang vẽ, sơn, tô màu (từ paint)'); same('My room is in a tall building.', 'building', 'toà nhà'); same('Workers are building a school.', 'building', 'đang xây (từ build)'); same('A fairy saved her forest.', 'saved', 'đã cứu; để dành, tiết kiệm (quá khứ của save)');
  for (const [l, w] of [["What's happened?", 'happened'], ['An old turtle has lived by the sea.', 'lived'], ["It's stopped raining.", 'stopped']]) assert.doesNotMatch(vi(l, w), /được|bị/, l); assert.equal(vi("What's happened?", 'happened'), 'đã xảy ra (dạng 3 của happen)'); assert.match(vi('What happened here?', 'happened'), /quá khứ của/); assert.match(vi('Nobody noticed the boat.', 'noticed'), /quá khứ của/); assert.match(vi('A giant that guarded the city.', 'guarded'), /quá khứ của/);
  for (const v of DICT.values()) assert.ok(!/he-she-it/.test(v), v); assert.equal(vi('Take me to the baker, please: he missed me.', 'missed'), 'đã nhớ; lỡ (quá khứ của miss)'); for (const w of ['missing', 'worried', 'glasses', 'fishing', 'used']) assert.equal(vi(`Here: ${w}.`, w), DICT.get(w), w);
});
test('endings: a wrong form among the answers is never called a past or a comparative', () => {
  for (const w of 'beginned breaked buyed catched choosed comed drawed drinked drived eated falled flyed forgetted getted gived growed haved heared losed maked meeted runned shaked sitted sleeped speaked stealed swimmed taked teached telled throwed weared winned writed rided boughted camed wented dranked swammed taughted'.split(' ')) assert.match(vi(`Yesterday I ${w} it.`, w), /^[^()]*(\([^()]*\)[^()]*)?\([a-z]+ \+ ed\)$/, w);
  for (const w of 'biger thiner hoter niceer easyer happyer coldder fastter farer gooder badder beautifuler expensiver'.split(' ')) assert.match(vi(`It is ${w} than that.`, w), /\([a-z]+ \+ er\)$/, w);
  assert.ok(vi('I rided a camel.', 'rided').includes('(ride + ed)'), 'not from rid'); assert.equal(vi('It is in the old shed.', 'shed'), 'nhà kho nhỏ', 'not she + ed');
});
test('endings: the right spelling', () => {
  for (const [b, e, w] of [['big', 'er', 'bigger'], ['thin', 'est', 'thinnest'], ['nice', 'er', 'nicer'], ['easy', 'est', 'easiest'], ['dry', 'er', 'drier'], ['quiet', 'er', 'quieter'], ['stop', 'ed', 'stopped'], ['open', 'ed', 'opened'], ['study', 's', 'studies'], ['play', 's', 'plays'], ['watch', 's', 'watches'], ['potato', 's', 'potatoes'], ['photo', 's', 'photos'], ['dance', 'ing', 'dancing'], ['tie', 'ing', 'tying'], ['see', 'ing', 'seeing'],
    ['ski', 'ing', 'skiing'], ['swim', 'ing', 'swimming'], ['snow', 'ed', 'snowed'], ['fix', 'ed', 'fixed'], ['happy', 'ly', 'happily'], ['gentle', 'ly', 'gently'], ['travel', 'ed', 'travelled'], ['visit', 'ed', 'visited'], ['rain', 'ing', 'raining']]) assert.ok(spelled(b, e).includes(w), `${b} + ${e}: ${spelled(b, e)}`);
  for (const [b, e, w] of [['big', 'er', 'biger'], ['stop', 'ed', 'stoped'], ['fly', 's', 'flys'], ['hope', 'ing', 'hopping'], ['cold', 'er', 'coldder']]) assert.ok(!spelled(b, e).includes(w), w);
});
test('endings: the lists do not contradict each other', () => {
  for (const w of NOUNS) assert.ok(!VERBS.has(w) || SENSES.has(w), w);
  for (const [w, s] of SENSES) assert.ok((!NOUNS.has(w) || s.n) && (!VERBS.has(w) || s.v) && /^[a-z]+$/.test(w) && (s.n || s.v || s.a) && !/[/|:]/.test(s.n + s.v + s.a), w); assert.equal(kindOf('gem'), 'n'); assert.equal(kindOf('sing'), 'v'); assert.equal(kindOf('dance'), 'nv'); assert.equal(kindOf('zorb'), '');
});
test('endings: in all the games the lines are short, never the old note, and nearly every base is in the lists', () => {
  const gloss = units(6), lines = new Set(), odd = new Set(); for (const id of DEEP_IDS) for (let l = 1; l <= DEEP[id].LEVELS.length; l++) if (!/vault|workshop|fireflies|camels/.test(id) || l === 1) for (const x of sampled(id, l, 6, 11 * l)) lines.add(x); assert.ok(lines.size > 500, String(lines.size)); let n = 0;
  for (const t of lines) for (const w of explain(t, gloss).words) { const m = /\((?:số nhiều của |quá khứ của |dạng 3 của |từ )?([a-z]+)(?:, đi với he\/she\/it| \+ (?:s|ed|ing))?\)$/i.exec(w.vi); if (!m || w.src === 'name') continue; n += 1;
    assert.ok(!/từ gốc|he-she-it|undefined|\((quá khứ|dạng)[^)]*\) \(/.test(w.vi), `${w.w}: ${w.vi}`); assert.ok(w.vi.length <= 84, `${w.w}: ${w.vi}`); if (/ \+ (s|ing)\)|số nhiều|đi với/.test(w.vi) && !kindOf(m[1].toLowerCase()) && !/day$/.test(m[1])) odd.add(m[1]); }
  assert.ok(n > 800, String(n)); assert.ok(odd.size <= 6, 'say in core/endings.js whether these are things or something one does: ' + [...odd].join(' '));
});
