// (23/12, point 38 of docs/RA_SOAT_MAT_TRE_EM.md) Lord Hush is Hugh, a boy who was laughed at. His three shields are not broken by a "magic word":
// he says something sad, and the child gives him a KIND sentence. Three correct English sentences, exactly one of them kind; the other two are
// what the children of his old school would have said. Eight for grades 6-7 (`easy`), eight for grades 8-9 (`hard`). Pure data and rules, original
// texts, tested in tests/game_bossmoves.test.mjs. In `say` the FIRST sentence is the kind one (the game shuffles them).
const K = (sad, sadVi, say, vi) => ({ sad, sadVi, say, vi });
export const KIND = {
  easy: [
    K('I always come last.', 'Ta lúc nào cũng về cuối.', ['That is fine. I will wait for you.', 'You are too slow. I am going now.', 'I am faster than you. Look at me!'], 'Không sao đâu. Mình sẽ đợi bạn.'),
    K('Nobody wants to sit next to me.', 'Không ai muốn ngồi cạnh ta.', ['You can sit here, next to me.', 'Please go and sit over there.', 'This chair is not for you.'], 'Bạn ngồi đây cạnh mình nhé.'),
    K('I read slowly. Everybody laughs.', 'Ta đọc chậm. Ai cũng cười.', ['Take your time. I am listening to you.', 'Stop reading. This is so boring.', 'Give me the book. I read better.'], 'Cứ từ từ. Mình đang nghe đây.'),
    K('Oh no. I made a mistake.', 'Ôi không. Ta làm sai rồi.', ['Do not worry. We all make mistakes.', 'You always make silly mistakes, Hugh.', 'I never make a mistake like that.'], 'Đừng lo. Ai cũng có lúc sai mà.'),
    K('I have no friends.', 'Ta không có bạn.', ['I would like to be your friend.', 'I have a lot of friends at school.', 'I know. Nobody plays with you.'], 'Mình muốn làm bạn của bạn.'),
    K('My voice is too quiet.', 'Giọng ta nhỏ quá.', ['I like your voice. Say it again.', 'I cannot hear you. Go away, please.', 'Then be quiet. We do not need it.'], 'Mình thích giọng của bạn. Bạn nói lại đi.'),
    K('I am afraid to speak.', 'Ta sợ phải nói.', ['I was afraid too. Let us try together.', 'Only small children are afraid to speak.', 'Then do not speak. I can do it better.'], 'Ngày trước mình cũng sợ. Chúng mình cùng thử nhé.'),
    K('I tried my best. Was it good?', 'Ta đã cố hết sức. Có được không?', ['Yes! You worked hard. Well done!', 'No. My work is better than yours.', 'I do not know. I did not look.'], 'Được chứ! Bạn đã rất cố gắng. Giỏi lắm!'),
  ],
  hard: [
    K('I asked a question once, and the whole class laughed.', 'Ngày xưa ta hỏi một câu, và cả lớp cười.', ['It was a good question. Please ask me again.', 'They laughed because your question was silly.', 'You should stop asking so many questions.'], 'Đó là một câu hỏi hay. Bạn hỏi lại mình đi.'),
    K('If I speak, I will only make a mistake.', 'Nếu nói ra, ta sẽ chỉ nói sai thôi.', ['If you make a mistake, I will help you with it.', 'If you make a mistake, I will tell everyone.', 'If you are not sure, you should be silent.'], 'Nếu bạn nói sai, mình sẽ giúp bạn.'),
    K('I have been alone for such a long time.', 'Ta đã ở một mình lâu lắm rồi.', ['You do not have to be alone any more.', 'You are alone because you are strange.', 'Some people are better when they are alone.'], 'Bạn không phải ở một mình nữa đâu.'),
    K('Why would anybody want to play with me?', 'Tại sao lại có ai muốn chơi với ta chứ?', ['Because it is more fun when you are with us.', 'Nobody would, so you should go and play alone.', 'You can only play with us if you let us win.'], 'Vì có bạn thì vui hơn.'),
    K('The others always finished their work before me.', 'Những đứa khác lúc nào cũng làm xong trước ta.', ['You were not slow. You were more careful.', 'You should work much faster than that.', 'They were just much cleverer than you.'], 'Bạn không chậm. Bạn cẩn thận hơn thôi.'),
    K('I took the words because they hurt me.', 'Ta lấy hết các từ vì chúng làm ta đau.', ['I am sorry that they hurt you. I am here now.', 'You took our words, so nobody will ever like you.', 'Words cannot hurt anybody. You are just weak.'], 'Mình rất tiếc vì chúng làm bạn đau. Giờ đã có mình ở đây.'),
    K('It is too late for me to change.', 'Ta thay đổi thì đã muộn rồi.', ['It is never too late. I will walk with you.', 'You are right. You are never going to change.', 'It is too late, so I am not going to help you.'], 'Không bao giờ là muộn. Mình sẽ đi cùng bạn.'),
    K('Do you really think that I can be Hugh again?', 'Ngươi thật sự nghĩ ta có thể lại là Hugh sao?', ['Yes, I do. I can hear him in your voice.', 'No, I do not. I can only see a monster.', 'Maybe, but nobody remembers that boy.'], 'Có chứ. Mình nghe thấy cậu ấy trong giọng của bạn.'),
  ],
};
/** What he answers: to a kind sentence (one for each of his three shields), and to one that hurts. */
export const MOVED = [
  { en: 'You… you are not laughing at me?', vi: 'Ngươi… ngươi không cười ta sao?' },
  { en: 'Why are you so kind to me? I do not understand.', vi: 'Sao ngươi lại tốt với ta thế? Ta không hiểu.' },
  { en: 'Stop it… I think I am going to cry.', vi: 'Thôi đi… chắc ta khóc mất.' },
];
export const HURT = [
  { en: 'I knew it. You are just like the others.', vi: 'Ta biết mà. Ngươi cũng giống những đứa khác thôi.' },
  { en: 'Those words hurt. They always hurt.', vi: 'Những lời đó làm ta đau. Lúc nào cũng đau.' },
  { en: 'Please go away. It is quiet when I am alone.', vi: 'Làm ơn đi đi. Ở một mình thì yên lặng.' },
];
/** One question for a shield, one not asked yet in this fight while there is any. used: a Set of indexes the caller keeps.
 *  Returns { sad, sadVi, options, a, right, vi }. */
export function kindQuestion(grade, used = new Set(), rnd = Math.random) {
  const list = KIND[grade >= 8 ? 'hard' : 'easy']; if (used.size >= list.length) used.clear();
  const free = list.map((_, i) => i).filter((i) => !used.has(i)), k = free[Math.floor(rnd() * free.length) % free.length], q = list[k]; used.add(k);
  const order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  return { sad: q.sad, sadVi: q.sadVi, options: order.map((i) => q.say[i]), a: order.indexOf(0), right: q.say[0], vi: q.vi };
}
/** Three words that lie on the ground round him when he hides in his own silence (core/bossmoves.js, 'sign'): in the right order they are
 *  one kind sentence. Each can be put in one order only, and the first word has the capital letter. */
export const LIGHTS = [['We', 'like', 'you'], ['You', 'did', 'well'], ['Come', 'with', 'us'], ['Take', 'your', 'time'], ['I', 'hear', 'you'], ['You', 'can', 'try']];
