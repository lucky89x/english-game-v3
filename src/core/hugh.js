// (26/12, turn 164) Hugh after he has been won over. In his last talk (game/saga.js, boss13) he says "Come and see me at the Star Castle", and until
// now nobody stood there. From that moment he waits beside the Silent Door; on Fridays he is at the Moon Bridge, because he reads to Basil
// (core/landquests.js, what Basil says when the dream is home). Where he stands and what he says are pure data and rules here; game/content.js
// draws him like the other friends, main.js hughTalk shows the talk. Tests: tests/game_hugh.test.mjs.
// New save field: profile.hugh = { since, met, day, gift }: the day he became a friend, 1 after the first talk, the day of the last talk, the day he
// asked about her present. An older save has none.

/** Where he stands: [x, z, yaw]. At least 4 m from everybody else, so nobody loses the E key to him. */
export const HUGH_PLACES = { castle: [3.6, -43.4, -0.15], bridge: [-38.2, -8.6, -2.1] };
/** Sunday = 0 … Friday = 5. day: the whole days since 1970 of core/review.js today() (1 January 1970 was a Thursday). */
export const weekday = (day) => (((Math.floor(day) + 4) % 7) + 7) % 7;
export const FRIDAY = 5;
/** Where he is on this day: { place, at, day }, or null while he is still Lord Hush. On the day of the fight itself always the castle: that is
 *  where he has just asked her to come, also on a Friday. */
export function hughAt(p, day) {
  if (!(p && p.flags && p.flags.boss13)) return null;
  const place = weekday(day) === FRIDAY && !newFriend(p, day) ? 'bridge' : 'castle'; return { place, at: HUGH_PLACES[place], day };
}
/** He became a friend today: written once, at the fight. */
export const befriend = (p, day) => { p.hugh = { ...(p.hugh || {}), since: day }; };
/** Did it happen this very day? (He comes to her house from the next day on: core/guests.js.) */
export const newFriend = (p, day) => !!(p && p.hugh) && p.hugh.since === day;
export const met = (p) => !!(p && p.hugh && p.hugh.met);

// A line: [easy, harder or null, Vietnamese]. Every talk: two or three lines, then ONE thing asked back. Each answer she can pick is a good one
// and gets its own reply; nothing is marked, nothing is paid. `again`: when she talks to him once more on the same day.
const T = (say, q, o, again, end) => ({ say, q, o, again, end });
const O = (t, en, vi) => ({ t, then: [en, null, vi] });
export const HELLO = ['You came! I was not sure that you would.', 'You came! I hoped that you would, but I was not sure.', 'Bạn tới thật rồi! Mình cứ không chắc là bạn sẽ tới.'];
export const TALKS = [
  // Sunday
  T([['On Sundays I sit here and listen. It is very quiet.', null, 'Chủ nhật mình ngồi đây lắng nghe. Yên tĩnh lắm.'],
    ['I liked quiet days because I was alone. Now I like them because a friend can come.', 'I used to like quiet days because I was alone. Now I like them because a friend might come.', 'Trước đây mình thích ngày yên tĩnh vì được ở một mình. Giờ mình thích vì biết đâu có bạn tới.']],
  ['Can you stay here with me for a minute?', 'Would you like to stay here with me for a minute?', 'Bạn ở lại đây với mình một phút được không?'],
  [O('Yes. Let us listen together.', 'Shh… Somebody is singing, far away. We can hear her because we are quiet.', 'Suỵt… Xa xa có ai đang hát. Mình im lặng nên mới nghe thấy đấy.'),
    O('Not today, but I will come back.', 'That is fine. I know that you will come back. I can wait.', 'Không sao đâu. Mình biết bạn sẽ quay lại mà. Mình đợi được.')],
  ['You are here again! This is my favourite Sunday.', null, 'Bạn lại tới à! Đây là Chủ nhật mình thích nhất.']),
  // Monday
  T([['I read one page every morning. Today I read two pages!', null, 'Sáng nào mình cũng đọc một trang. Hôm nay mình đọc được hai trang!'],
    ['There was a very long word on page two: neighbourhood. I looked at it, and it looked at me.', null, 'Trang hai có một từ dài ơi là dài: neighbourhood (khu xóm). Mình nhìn nó, nó nhìn mình.']],
  ['Can you read it too?', 'Do you think you can read it too?', 'Bạn có đọc được từ đó không?'],
  [O('Yes! Neighbourhood!', 'You did it! You are faster than me, and I am happy for you.', 'Bạn đọc được rồi! Bạn nhanh hơn mình, và mình thấy vui cho bạn.'),
    O('Can you say it slowly, please?', 'Of course. Neighbourhood… neighbourhood. I am very good at slow words!', 'Được chứ. Neighbourhood… neighbourhood. Đọc chậm thì mình giỏi lắm!')],
  ['I am on page three now. Do not tell me the end of the story!', null, 'Mình đọc tới trang ba rồi. Bạn đừng kể trước đoạn cuối nhé!']),
  // Tuesday (another talk when she left him a present in "The dream with no name": GIFTS below)
  T([['Luma asked me about my best dream. I did not know what to say.', null, 'Luma hỏi giấc mơ đẹp nhất của mình là gì. Mình chẳng biết trả lời sao.'],
    ['Then I remembered it! In my dream, I read a story to the class, and everybody asked for one more.', null, 'Rồi mình nhớ ra! Trong mơ, mình đọc truyện cho cả lớp, và ai cũng xin nghe thêm một truyện nữa.']],
  ['What do you do in your best dreams?', null, 'Trong giấc mơ đẹp nhất, bạn làm gì?'],
  [O('I can fly.', 'Wow! If you see my castle from the sky, please wave to me.', 'Ôi! Nếu từ trên trời bạn thấy lâu đài của mình thì vẫy tay chào mình nhé.'),
    O('I play with my friends.', 'That is a good one. Tomorrow you can do it with your eyes open!', 'Giấc mơ ấy hay đấy. Ngày mai mở mắt ra là bạn chơi được luôn!'),
    O('I forget them all.', 'Me too, sometimes. Luma says that she keeps them for us.', 'Mình cũng có lúc quên. Luma bảo cô ấy giữ hộ chúng mình.')],
  ['I am telling Luma about your dream. She is smiling!', 'I told Luma about your dream, and she smiled!', 'Mình kể cho Luma nghe giấc mơ của bạn. Cô ấy cười đấy!']),
  // Wednesday
  T([['I said "Good night" to Luma yesterday. It was nine in the morning!', null, 'Hôm qua mình chào Luma "Good night" (chúc ngủ ngon). Lúc đó mới chín giờ sáng!'],
    ['She laughed. Then I laughed too. It did not hurt at all.', 'She laughed, and then I laughed too. This time it did not hurt at all.', 'Cô ấy cười. Rồi mình cũng cười. Chẳng đau chút nào.']],
  ['Do you make mistakes too?', 'Do you ever make funny mistakes too?', 'Bạn có hay nói nhầm không?'],
  [O('Yes, every day!', 'Every day? Then you are learning every day. That is great!', 'Ngày nào cũng nhầm à? Vậy là ngày nào bạn cũng học thêm được. Tuyệt quá!'),
    O('Yes, sometimes.', 'Me too. We can keep our mistakes in one box, yours and mine.', 'Mình cũng thế. Chúng mình cất lỗi sai của hai đứa chung một hộp nhé.')],
  ['Good night! No, wait… Hello! You see? It is not easy.', null, 'Good night! À không… Hello! Bạn thấy chưa? Khó lắm đấy.']),
  // Thursday: he tells her where he will be tomorrow
  T([['Ginger wants to run with me. He is the fastest, and I am the slowest.', null, 'Ginger rủ mình chạy. Cậu ấy nhanh nhất, còn mình chậm nhất.'],
    ['So he runs round the castle, and I count for him. We are a good team!', null, 'Thế là cậu ấy chạy vòng quanh lâu đài, còn mình đếm. Hai đứa hợp nhau lắm!']],
  ['And you? Do you like running or reading?', 'And what about you? Do you prefer running or reading?', 'Còn bạn thì sao? Bạn thích chạy hay thích đọc?'],
  [O('I like running.', 'Then say hello to Ginger. He never stops, so you must say it fast!', 'Vậy bạn chào Ginger nhé. Cậu ấy chẳng bao giờ dừng, nên phải chào thật nhanh!'),
    O('I like reading.', 'Me too! My favourite book is old, and it smells like rain.', 'Mình cũng thế! Quyển mình thích nhất cũ lắm rồi, có mùi như mùi mưa.'),
    O('I like both.', 'Both? Then you can run to my castle and read here with me.', 'Cả hai à? Vậy bạn chạy tới lâu đài rồi ngồi đọc với mình nhé.')],
  ['Ginger ran round the castle twenty times. I counted, and I am tired!', null, 'Ginger chạy hai mươi vòng quanh lâu đài. Mình chỉ đếm thôi mà cũng mệt!'],
  ['Tomorrow is Friday. I will be at the Moon Bridge with Basil. Come and see us!', null, 'Mai là thứ Sáu. Mình sẽ ở Cầu Trăng với ông Basil. Bạn tới chơi nhé!']),
  // Friday, at the Moon Bridge
  T([['Hello! It is Friday, so I am reading to Basil.', null, 'Chào bạn! Hôm nay thứ Sáu nên mình đọc truyện cho ông Basil nghe.'],
    ['He closes his eyes when I read. He says that he can see the story better.', null, 'Mình đọc thì ông nhắm mắt lại. Ông bảo làm thế nhìn thấy câu chuyện rõ hơn.']],
  ['What can I read next? You choose!', 'What should I read next? You can choose!', 'Mình đọc tiếp truyện gì nhỉ? Bạn chọn đi!'],
  [O('A story about the moon', 'Good idea! The moon is up there, so it can listen too.', 'Hay đấy! Mặt trăng ở ngay trên kia, nên cũng nghe được luôn.'),
    O('A story about a brave boy', 'Oh… I think I know that boy. He was afraid on every page, but he did not stop.', 'Ồ… Hình như mình biết cậu bé đó. Trang nào cậu ấy cũng sợ, nhưng cậu ấy không dừng lại.'),
    O('A funny story about a duck', 'Yes! Basil laughs like a duck. Please do not tell him!', 'Được! Ông Basil cười nghe như vịt kêu ấy. Bạn đừng mách ông nhé!')],
  ['Shh… Basil is thinking about the story. Or is he asleep?', null, 'Suỵt… Ông Basil đang nghĩ về câu chuyện. Hay là ông ngủ mất rồi?']),
  // Saturday
  T([['I have a letter from Mai. It is the first letter of my life!', null, 'Mai viết thư cho mình. Lá thư đầu tiên trong đời mình đấy!'],
    ['I read it five times. Now I want to write to her.', 'I have read it five times. Now I want to write back to her.', 'Mình đọc đi đọc lại năm lần rồi. Giờ mình muốn viết thư trả lời.']],
  ['How can I begin my letter?', 'How should I begin my letter?', 'Mình nên mở đầu lá thư thế nào nhỉ?'],
  [O('Dear Mai,', 'Dear Mai… Two small words, and it is a real letter now!', 'Dear Mai… Mới hai từ nhỏ mà đã ra một lá thư thật rồi!'),
    O('Hello, my friend!', 'My friend… I like to write those words. I will write them twice.', 'Bạn của mình… Mình thích viết mấy chữ này. Mình sẽ viết hẳn hai lần.')],
  ['My letter has three lines now. The last one is about you!', null, 'Thư của mình được ba dòng rồi. Dòng cuối kể về bạn đấy!']),
];
/** The day he became a friend: a minute ago he was Lord Hush, so there is no letter yet, no book on Fridays and no "You came!". */
export const FIRST_DAY = T([['I said "Thank you" today. It was my first kind word in a very long time!', null, 'Hôm nay mình nói được "Thank you" (cảm ơn). Lâu lắm rồi mình mới nói một lời tử tế!'],
  ['The wind is quiet now. I can hear the birds again.', 'The wind is quiet now, and I can hear the birds again.', 'Gió lặng rồi. Mình lại nghe được tiếng chim.']],
['Will you come and see me again?', null, 'Bạn lại tới chơi với mình nhé?'],
[O('Yes, I will come tomorrow!', 'Tomorrow! Then I will think of something good to tell you.', 'Mai à! Vậy mình sẽ nghĩ sẵn một chuyện hay để kể cho bạn.'),
  O('Yes, but I may be slow.', 'I am slow too. A friend can wait!', 'Mình cũng chậm mà. Bạn bè thì chờ nhau được!')],
['Thank you, thank you, thank you! I want to say it all day.', null, 'Thank you, thank you, thank you! Mình muốn nói câu này cả ngày.'],
['I will be here, near the castle. On Fridays I will be at the Moon Bridge, and I will read to Basil.', null, 'Mình sẽ ở đây, cạnh lâu đài. Còn thứ Sáu mình ở Cầu Trăng, đọc truyện cho ông Basil nghe.']);
/** Tuesday, when she has finished "The dream with no name" and left him a present on the white stone (what she picked is in profile.own.dream). */
const WAS_IT_YOU = [['Was it you?', 'Was it you who put it there?', 'Có phải bạn để ở đó không?'],
  [O('Yes, it was me.', 'I knew it! Thank you. I will never forget it.', 'Mình biết ngay mà! Cảm ơn bạn. Mình sẽ không bao giờ quên.'),
    O('It is a secret!', 'Then I will say thank you to everybody. One of them must be right!', 'Vậy mình sẽ cảm ơn tất cả mọi người. Thế nào cũng trúng một người!')]];
const FOUND = (thing, vi) => [`I found ${thing} on the white stone. It was for me!`, null, `Mình thấy ${vi} trên phiến đá trắng. Quà cho mình đấy!`];
export const GIFTS = {
  lamp: T([FOUND('a lamp', 'một chiếc đèn'), ['Now I can read at night. The night is not so dark.', null, 'Giờ ban đêm mình cũng đọc được. Đêm không còn tối lắm nữa.']], ...WAS_IT_YOU,
    ['The lamp is next to my bed. I say good night to it, too.', null, 'Chiếc đèn ở cạnh giường mình. Mình chúc nó ngủ ngon nữa.']),
  pillow: T([FOUND('a pillow', 'một chiếc gối'), ['I slept for ten hours! Luma came to look for me.', null, 'Mình ngủ liền mười tiếng! Luma phải đi tìm mình đấy.']], ...WAS_IT_YOU,
    ['I am going to bed early tonight. My pillow is waiting!', null, 'Tối nay mình đi ngủ sớm. Chiếc gối đang đợi mình!']),
  book: T([FOUND('a funny book', 'một quyển truyện cười'), ['I laughed, and the door of the castle opened. It wanted to listen!', null, 'Mình cười, thế là cánh cửa lâu đài mở ra. Nó muốn nghe!']], ...WAS_IT_YOU,
    ['I am reading the funny book again. I know the end, and I still laugh.', null, 'Mình đang đọc lại quyển truyện cười. Biết đoạn cuối rồi mà vẫn cười.']),
};
/** The talk about her present, on ONE Tuesday: she has told him then, and he said that he would never forget it. */
function giftOf(p, day) {
  const own = p.own && p.own.dream, asked = p.hugh && p.hugh.gift;
  return weekday(day) === 2 && !newFriend(p, day) && own && own.done && (!asked || asked === day) && Object.hasOwn(GIFTS, own.pick) ? GIFTS[own.pick] : null;
}
/** What he says on this day: { talk, first, again }. day: the day he was put in his place (the talk must fit where he stands). first: he greets her with HELLO. */
export function hughTalk(p, day) {
  const h = p.hugh || {}, fresh = newFriend(p, day);
  return { talk: fresh ? FIRST_DAY : giftOf(p, day) || TALKS[weekday(day)], first: !h.met && !fresh, again: !!h.met && h.day === day };
}
export const talked = (p, day) => { const gift = giftOf(p, day) ? { gift: day } : {}; p.hugh = { ...(p.hugh || {}), met: 1, day, ...gift }; };
/** One line for this child. */
export const lineFor = (l, grade) => ({ who: 'Hugh', en: (grade >= 8 && l[1]) || l[0], vi: l[2] });
/** Every line, for the tests: { l } a line, { t } an answer of the child. */
export function everyLine() {
  const out = [{ l: HELLO }]; for (const k of [...TALKS, FIRST_DAY, ...Object.values(GIFTS)]) { for (const l of [...k.say, k.q, k.again, ...(k.end ? [k.end] : [])]) out.push({ l }); for (const o of k.o) out.push({ t: o.t }, { l: o.then }); } return out;
}
