// (27/11, turn 66) Two friends of the hero's own age, in every land: "one or two friends (NPCs) who walk along now and then, chat,
// ask how the hero is, and ask for help; their quests run through all twelve maps and tie in with the main story".
//  - KIT, a boy who builds things: he starts as a rival ("I will find the pieces first!") and becomes a friend. His jobs are
//    about fighting (defeat monsters, finish a job from the hunt board); each one done, he tunes the hero's weapon (+1 attack).
//  - MAI, a girl who keeps a word diary: her jobs are about learning (new words, a lesson with the land's keeper, labels at
//    home, a guest at home); each one done, she gives a lucky charm (+6 health) and a page of her diary, and the twelve pages
//    tell who Lord Hush was as a boy, in step with what he says after each compass piece (game/saga.js HUSH).
// One job per friend per map, in order: map N's job opens when the hero has reached map N and done the friend's job of map N-1.
// Pure rules, tested in node. The people themselves (models, walking along, talk) are in main.js.
import { learned } from './review.js';
import { opened } from './world.js';
import { mobGold } from './progress.js';

export const BUDDIES = {
  kit: { id: 'kit', who: 'Kit', hello: ["Hey! I'm Kit. I build things, and I am going to find the compass pieces before you do!", "Don't look so worried. If you help me now and then, I might help you too."], vi: 'Kit, cậu bạn thích chế tạo. Lúc đầu thích ganh đua, sau thành bạn thân. Giúp Kit xong mỗi việc, cậu ấy mài lại vũ khí cho con (+1 công).' },
  mai: { id: 'mai', who: 'Mai', hello: ["Hello! I'm Mai. I write every new word in my diary.", 'Lord Hush took so many words. Will you help me find them again?'], vi: 'Mai, cô bạn giữ cuốn nhật ký từ. Giúp Mai xong mỗi việc, bạn ấy tặng một bùa may (+6 máu) và một trang nhật ký kể về Hugh.' },
};
export const MAP_IDS = ['village', 'harbor', 'forest', 'desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream'];
export const KIT_ATK = 1, MAI_HP = 6;

/** What a job counts. Each reads the profile and returns a number that only grows. */
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (Number(b) || 0), 0);
export const COUNTERS = {
  kills: (p) => p.kills || 0,
  hunts: (p) => ['hunt', 'hunt2', 'hunt3', 'hunt4', 'hunt5', 'hunt6', 'hunt7', 'hunt8', 'hunt9', 'hunt10', 'hunt11', 'hunt12'].reduce((n, k) => n + ((p[k] && p[k].done) || 0), 0),
  // (30/11, review bug 10) every RIGHT answer about a word and every word bubble read aloud counts, not only words never answered before:
  // the new words of a Unit run out after a few hundred monsters, and the job (and the diary page it earns) could never be finished
  words: (p) => Object.values(p.words || {}).reduce((n, r) => n + (Number(r && r.right) || 0), 0) + ((p.tally && p.tally.bubble) || 0),
  lessons: (p) => sum(p.lessons),
  labels: (p) => Object.keys((p.home && p.home.labels) || {}).length,
  guests: (p) => sum(p.guests),
};
const TASK_VI = { kills: (n) => `Hạ ${n} con quái (ở vùng nào cũng được).`, hunts: (n) => `Làm xong ${n} việc ở bảng săn quái.`, words: (n) => `Học ${n} từ: trả lời đúng một từ (mới hoặc cũ) hay đọc to một bong bóng chữ đều được tính (rương, hũ chữ, bài học của người giữ vùng…).`, lessons: (n) => `Học ${n} buổi với người giữ vùng (5 từ + trang ngữ pháp).`, labels: (n) => `Về nhà dán nhãn tiếng Anh cho ${n} món đồ (đứng cạnh món đồ bấm F).`, guests: (n) => `Tiếp ${n} vị khách tới thăm nhà (bấm F cạnh khách).` };

/** Kit's twelve jobs: [kind, how many, what he says]. */
const KIT = [
  ['kills', 5, "I can beat five monsters before lunch. Can you? Show me!"],
  ['kills', 8, "Captain Octopus has eight arms. Beat eight monsters and I will believe you can face him."],
  ['kills', 12, "The forest is full of old, angry things. Beat twelve of them, and I will tell you what I saw near the Ancient Golem."],
  ['hunts', 1, "OK, you are faster than me. Let's work together! Finish a job from the hunt board, and I will check the road to the Sun Temple."],
  ['kills', 15, "It is so cold that my tools are frozen! Beat fifteen monsters to keep warm, and I will fix your blade for the Ice Dragon."],
  ['hunts', 1, "These ruins were a school once. Finish a job from the board, and I will look for the door the Stone Giant is guarding."],
  ['kills', 20, "I built wings, but they do not work yet. Beat twenty monsters up here while I repair them!"],
  ['hunts', 1, "The fairies cannot start their games. Finish a job from the board, and I will build them a starting bell."],
  ['kills', 20, "The ground was shaking when I woke up! Beat twenty monsters, and I will make you a shield against the heat."],
  ['hunts', 1, "My lamp went out in the dark. Finish a job from the board, and I will make a crystal lamp for both of us."],
  ['kills', 25, "Robots! I love robots. But these ones are angry. Beat twenty-five of them, and I will find out who is giving the orders."],
  ['kills', 25, "This is the last land. Beat twenty-five nightmares with me beside you. Then we will go to Hugh together."],
];
/** (23/12, point 39 of docs/RA_SOAT_MAT_TRE_EM.md) What Kit says when a job is handed in: he keeps what he promised in it. Only things that
 *  stand in the game: where the guard is, which magic hurts it (tests/unit.test.mjs checks both). `down`: said when that guard is already beaten. */
export const KIT_THANKS = [
  { en: ['Five monsters before lunch! OK, you really can do it.', 'The Slime King is in the north of the meadow. I am still going to be faster than you!'], vi: 'Năm con trước bữa trưa: Kit chịu rồi. Vua Slime ở phía bắc đồng cỏ.', down: ['Five monsters before lunch! OK, you really can do it.', 'And you beat the Slime King too? Next time I will be faster!'], downVi: 'Kit phục con rồi: con còn thắng cả Vua Slime nữa.' },
  { en: ['Eight monsters, one for every arm! Now I believe you.', 'Captain Octopus is in the north of the harbour, west of the lighthouse. Wind magic hurts him most.'], vi: 'Kit tin con rồi. Thuyền trưởng Bạch Tuộc ở phía bắc cảng, phía tây ngọn hải đăng, sợ nhất phép Gió.', down: ['Eight monsters, one for every arm! Now I believe you.', 'You can face Captain Octopus. Oh… you did it already? Wow!'], downVi: 'Kit tin con đủ sức gặp Bạch Tuộc, mà con đã thắng mất rồi.' },
  { en: ['I promised to tell you what I saw. I climbed the old tower in the forest.', 'The Ancient Golem stands east of it, on the open ground. It is full of thunder, so ice hurts it most.'], vi: 'Kit giữ lời: Golem Cổ đứng ở khoảng đất trống phía đông tháp canh, hệ Sét, sợ nhất phép Băng.', down: ['I promised to tell you what I saw near the Ancient Golem.', 'It was sleeping, and it was crying in its sleep. I am glad that you woke it up.'], downVi: 'Kit kể: lúc ngủ Golem Cổ đã khóc. May mà con đánh thức nó.' },
  { en: ['I checked the road, my friend. Go past the oasis and keep walking north.', 'The Sand Dragon is behind the Sun Temple. Watch the ground under your feet!'], vi: 'Kit đã xem đường: qua ốc đảo rồi đi mãi về phía bắc. Rồng Cát ở sau Đền Mặt Trời. Nhớ nhìn mặt đất dưới chân!', down: ['I checked the road to the Sun Temple, my friend. It is safe now.', 'That is because of you. The Sand Dragon even said hello to me!'], downVi: 'Đường tới Đền Mặt Trời giờ đã an toàn, nhờ có con.' },
  { en: ['My tools are warm again, so I fixed your blade. The cold cannot break it now.', 'The Ice Dragon waits behind the summit gate. When its cold wave comes, jump!'], vi: 'Kit đã sửa vũ khí cho con. Rồng Băng ở sau cổng đỉnh núi. Khi sóng lạnh tràn tới thì nhảy lên nhé!', down: ['My tools are warm again, so I fixed your blade. The cold cannot break it now.', 'I know, the Ice Dragon is your friend already. But winter is long!'], downVi: 'Kit đã sửa vũ khí cho con như đã hứa, dù Rồng Băng giờ là bạn rồi.' },
  { en: ['I found the door! It is the Vault Door, in the north of the ruins.', 'The Stone Giant is right behind it. When it hides, look for the light on the ground.'], vi: 'Kit tìm ra rồi: Cửa Hầm ở phía bắc khu di tích, Người Khổng Lồ Đá ở ngay sau cửa. Khi nó nấp thì tìm chỗ có ánh sáng trên mặt đất.', down: ['I found the door! It is the Vault Door, in the north of the ruins.', 'But the Stone Giant opened it for me. He says hello to you!'], downVi: 'Kit tìm ra Cửa Hầm, và Người Khổng Lồ Đá đã mở cửa cho cậu ấy.' },
  { en: ['My wings are ready! Look! I can fly… for about three seconds.', 'The Sun Dragon flies much better. When it calls the sun, run into the shade.'], vi: 'Đôi cánh của Kit xong rồi, bay được… ba giây. Khi Rồng Mặt Trời gọi mặt trời xuống, con chạy vào bóng mát nhé.', down: ['My wings are ready! Look! I can fly… for about three seconds.', 'The Sun Dragon laughed, but it was a kind laugh. It will teach me.'], downVi: 'Đôi cánh của Kit xong rồi, bay được… ba giây. Rồng Mặt Trời sẽ dạy cậu ấy.' },
  { en: ['The starting bell is ready. Listen! Is it loud enough?', 'I gave it to Bluebell for the Fairy Games. Now every race can start on time.'], vi: 'Cái chuông Kit hứa đã xong, cậu ấy tặng tiên Bluebell ở Hội thao tiên.' },
  { en: ['Here is your shield against the heat. It is small, so I put it on your weapon.', 'Now your hands will stay cool, even next to the Magma Titan.'], vi: 'Tấm chắn nóng Kit hứa: gắn ngay trên vũ khí để tay con luôn mát.', down: ['Here is your shield against the heat. It is small, so I put it on your weapon.', 'You beat the Magma Titan without it? Your hands must be made of stone!'], downVi: 'Tấm chắn nóng Kit hứa đã gắn trên vũ khí, dù con đã thắng Người Khổng Lồ Dung Nham rồi.' },
  { en: ['I made two crystal lamps, one for you and one for me.', 'Yours is on your weapon. Now you will never be alone in the dark.'], vi: 'Hai chiếc đèn pha lê, mỗi bạn một chiếc. Đèn của con gắn trên vũ khí.' },
  { en: ['I followed the robots, and now I know who gives the orders.', 'It is the Iron Warden, behind the control centre in the north. Its shield has a switch, so look for the word OFF.'], vi: 'Kit đã tìm ra ai ra lệnh: Người Máy Canh Gác, ở sau trung tâm điều khiển phía bắc. Khiên của nó có công tắc: tìm chữ OFF (tắt).', down: ['I followed the robots, and now I know who gave the orders.', 'It was the Iron Warden. But now it only says "please" and "thank you"!'], downVi: 'Người ra lệnh là Người Máy Canh Gác, giờ nó chỉ còn nói "làm ơn" và "cảm ơn".' },
  { en: ['That was the last one. I wanted to be first, but walking together is better.', 'Hugh is behind the Silent Door, in the north. Let us go together, and let us be kind.'], vi: 'Kit từng muốn về nhất, giờ thấy đi cùng nhau vẫn hơn. Hugh ở sau Cánh Cửa Im Lặng, phía bắc: cùng đi và hãy tử tế nhé.', down: ['That was the last one. I wanted to be first, but walking together is better.', 'And now we are three! Hugh asked me to build a boat with him.'], downVi: 'Kit từng muốn về nhất, giờ thấy đi cùng nhau vẫn hơn, mà nay có tới ba bạn. Hugh rủ cậu ấy cùng đóng một chiếc thuyền.' },
];
/** Kit's closing pages for the job of map n (1-12): { en: [two lines], vi }. down: is that map's guard beaten already? */
export function kitThanks(n, down = false) { const t = KIT_THANKS[n - 1]; return down && t.down ? { en: t.down, vi: t.downVi } : { en: t.en, vi: t.vi }; }
/** Mai's twelve jobs and the page of her diary each one earns. */
const MAI = [
  ['words', 5, 'My diary is nearly empty. Learn five new words, and I will write them down.', 'Page 1. Long ago, a small boy called Hugh came to the Word Keepers. He was the youngest of them all.'],
  ['words', 6, 'The sea has so many words! Learn six new ones for my diary, please.', 'Page 2. Hugh spoke slowly. When he read aloud, the other children finished before him.'],
  ['words', 8, 'The old trees remember things. Learn eight new words, and maybe they will tell us more.', 'Page 3. Hugh liked the forest because the trees never hurried him.'],
  ['lessons', 1, 'Zara knows the words of the desert. Have a lesson with her, and tell me what you learned.', 'Page 4. One day Hugh asked a question in class. Everybody laughed. He did not ask again.'],
  ['labels', 3, 'I want to see your home! Put English labels on three things there, and I will come and read them.', 'Page 5. The others said Hugh was slower than them. Nobody said that he was more careful.'],
  ['words', 8, 'These walls were a school. Learn eight new words here, where children learned them long ago.', 'Page 6. This was his school. On the last wall I found his name, written very small: Hugh.'],
  ['lessons', 1, 'Aria rings the wind bells. Have a lesson with her. I will listen from here.', 'Page 7. Hugh wished for a quiet world, where nobody could laugh at him.'],
  ['guests', 1, 'Friends should visit each other. Welcome a guest at your home, and tell me about it!', 'Page 8. He never won a game. Nobody ever said "Well done" to him.'],
  ['words', 8, 'I am a little afraid of the volcano. Learn eight new words with me, so I think of something else.', 'Page 9. While the others were playing, Hugh was reading alone. Silence was his only friend.'],
  ['lessons', 1, 'Opal can send messages with crystals. Have a lesson with her, and we will send one too.', 'Page 10. Hugh never had anyone to write to. So I am writing to him now.'],
  ['labels', 3, 'Your home must be full of things by now! Label three more of them in English.', 'Page 11. If somebody had been kind to him, he would not have taken the words.'],
  ['words', 10, 'This is the last page of my diary. Learn ten new words, and I will write the ending.', 'Page 12. Hugh is not a monster. He is a boy who needs a friend. Let us tell him: "Well done for trying."'],
];
/** All the jobs: { id, who, map, kind, need, en, vi, page? }. */
export const QUESTS = [...KIT.map(([kind, need, en], i) => ({ id: 'kit' + (i + 1), who: 'kit', map: i + 1, kind, need, en, vi: TASK_VI[kind](need) })),
  ...MAI.map(([kind, need, en, page], i) => ({ id: 'mai' + (i + 1), who: 'mai', map: i + 1, kind, need, en, vi: TASK_VI[kind](need), page }))];

/** The hero's record with the friends: how many jobs each has had done, the job in hand, the diary pages. */
export const record = (p) => p.buddy || (p.buddy = { kit: 0, mai: 0, active: {}, met: {} });
/** Has the hero reached this map (1-12)? */
export const reached = (p, map) => (p && p.admin ? true : opened(p, MAP_IDS[map - 1]));
/** The friend's next job, or null when all twelve are done. */
export const nextQuest = (p, who) => QUESTS.find((q) => q.who === who && q.map === record(p)[who] + 1) || null;
/**
 * Where the hero stands with this friend: { status, quest, got, need }.
 * status: 'done' (all twelve) | 'later' (the next job is in a land not reached yet) | 'offer' | 'active' | 'ready'.
 */
export function state(p, who) {
  const r = record(p), q = nextQuest(p, who); if (!q) return { status: 'done', quest: null, got: 0, need: 0 };
  const a = r.active[who];
  // a words job taken before 30/11 kept the count of NEW words as its start: its progress is carried over to the new count once
  if (a && a.id === q.id && q.kind === 'words' && a.v !== 2) { const had = Math.max(0, Math.min(q.need, learned(p.words || {}) - a.base)); a.base = COUNTERS.words(p) - had; a.v = 2; }
  if (a && a.id === q.id) { const got = Math.max(0, Math.min(q.need, COUNTERS[q.kind](p) - a.base)); return { status: got >= q.need ? 'ready' : 'active', quest: q, got, need: q.need }; }
  return { status: reached(p, q.map) ? 'offer' : 'later', quest: q, got: 0, need: q.need };
}
/** Takes the job the friend offers. Returns the quest or null. */
export function accept(p, who) { const s = state(p, who); if (s.status !== 'offer') return null; record(p).active[who] = { id: s.quest.id, base: COUNTERS[s.quest.kind](p), v: 2 }; return s.quest; }
/** Hands the job in. Returns { quest, gold, page } or null when it is not done. The caller adds the gold and the EXP. */
export function turnIn(p, who) {
  const s = state(p, who); if (s.status !== 'ready') return null; const r = record(p); delete r.active[who]; r[who] += 1;
  return { quest: s.quest, gold: Math.max(20, Math.round(mobGold(p.stats.level) * 12 / 5) * 5), page: s.quest.page || null };
}
/** The diary pages the hero has (Mai's jobs done), in order. */
export const pages = (p) => QUESTS.filter((q) => q.who === 'mai' && q.map <= record(p).mai).map((q) => q.page);

// ---------------------------------------------------------------- talk
/** Small talk: the friend asks, the child picks an answer (all are fine English), the friend replies. */
/** (01/12, review bug 17) The Vietnamese of Mai's twelve diary pages. One line for all of them used to say who Hugh becomes, from page 1,
 *  while the story keeps that for the sixth land. */
export const MAI_PAGES_VI = [
  'Trang 1. Ngày xưa, có một cậu bé tên Hugh tìm đến những Người Giữ Chữ. Cậu là người nhỏ tuổi nhất.',
  'Trang 2. Hugh nói chậm. Khi cậu đọc to, các bạn khác đọc xong trước cậu.',
  'Trang 3. Hugh thích khu rừng vì cây cối không bao giờ giục cậu.',
  'Trang 4. Một hôm Hugh hỏi một câu trong lớp. Ai cũng cười. Từ đó cậu không hỏi nữa.',
  'Trang 5. Các bạn bảo Hugh chậm hơn họ. Không ai nói rằng cậu cẩn thận hơn.',
  'Trang 6. Đây là trường của cậu ấy. Trên bức tường cuối cùng mình thấy tên cậu, viết rất nhỏ: Hugh.',
  'Trang 7. Hugh ước có một thế giới yên lặng, nơi không ai cười nhạo cậu được.',
  'Trang 8. Cậu chưa từng thắng trò chơi nào. Chưa ai nói với cậu "Giỏi lắm".',
  'Trang 9. Khi các bạn chơi đùa, Hugh ngồi đọc sách một mình. Sự im lặng là người bạn duy nhất của cậu.',
  'Trang 10. Hugh chưa từng có ai để viết thư cho. Vì vậy bây giờ mình viết cho cậu ấy.',
  'Trang 11. Nếu ngày ấy có ai tử tế với cậu, cậu đã không lấy đi những con chữ.',
  'Trang 12. Hugh không phải quái vật. Cậu ấy là một cậu bé cần một người bạn. Chúng mình hãy nói với cậu: "Bạn đã cố gắng rất giỏi."',
];
export const CHATS = [
  { ask: 'How are you today?', vi: 'Hôm nay bạn thế nào?', answers: [["I'm great, thanks!", 'Good! Then let us go and find some words.'], ["I'm a bit tired.", 'Sit down for a minute. Have some bread!'], ["I'm hungry!", 'Me too! Rose bakes the best bread in the village.']] },
  { ask: 'What do you like doing in your free time?', vi: 'Lúc rảnh bạn thích làm gì?', answers: [['I like reading.', 'So do I! Books are full of new words.'], ['I like playing games.', 'Ha! I like games too, when I win.'], ['I like drawing.', 'Really? Will you draw me one day?']] },
  { ask: 'Which land do you like best?', vi: 'Bạn thích vùng đất nào nhất?', answers: [['I like the village best.', 'It feels like home, doesn\'t it?'], ['I like the sea.', 'I love the sound of the waves.'], ['I do not know yet.', 'Then we must see them all!']] },
  { ask: 'Are you afraid of Lord Hush?', vi: 'Bạn có sợ Chúa tể Im Lặng không?', answers: [['A little.', 'Me too. But we are braver together.'], ['No, I am not!', 'Wow. You are braver than I am.'], ['I feel sorry for him.', 'So do I. Maybe he is only lonely.']] },
  { ask: 'What is your favourite food?', vi: 'Bạn thích ăn món gì nhất?', answers: [['I love fruit.', 'Sweet oranges are the best!'], ['I love bread.', 'Warm bread with butter. Yum!'], ['I love noodles.', 'Oh! Now I am hungry.']] },
  { ask: 'What time do you usually go to bed?', vi: 'Bạn thường đi ngủ lúc mấy giờ?', answers: [['At nine o\'clock.', 'That is early! Good for you.'], ['At ten o\'clock.', 'Me too. Then I dream about adventures.'], ['Very late!', 'Oh no. A hero needs sleep!']] },
  { ask: 'Do you have any brothers or sisters?', vi: 'Bạn có anh chị em không?', answers: [['Yes, I do.', 'Lucky you! I would like to meet them.'], ['No, I do not.', 'Then I will be like one for you.'], ['I have a pet!', 'A pet is family too.']] },
  { ask: 'What will you do after the adventure?', vi: 'Sau chuyến phiêu lưu bạn sẽ làm gì?', answers: [['I will go home.', 'And I will visit you there!'], ['I will travel more.', 'Take me with you!'], ['I will help other people.', 'That is a hero\'s answer.']] },
];
/** Things a friend says while walking along. */
export const REMARKS = ['This way! Or… that way?', 'Wait for me!', 'Look at that! Isn\'t it pretty?', 'I think I heard something.', 'Are you tired? I am not!', 'What is that word over there?', 'Stay close to me.', 'I am glad we are friends.', 'Do not forget to eat something.', 'One more word for the diary!'];
/** What the friend says first, by how the story stands: before the land's guard is beaten, or after. */
export function greeting(who, { bossDown = false, level = 1, cap = 5 } = {}) {
  if (who === 'kit') return bossDown ? 'You beat the guard of this land! OK, I am a little jealous.' : level >= cap - 1 ? 'You look strong enough for the guard of this land. Shall we go and see?' : 'Hey! Keep training. The guard of this land is not easy.';
  return bossDown ? 'The words of this land are back. Thank you! I wrote them all down.' : level >= cap - 1 ? 'You are nearly ready for the guard of this land. Be careful, please!' : 'Hello again! Have you found any new words today?';
}
