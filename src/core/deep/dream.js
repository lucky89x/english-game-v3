// (22/12, turn 141; levels 4 and 5: 23/12, turn 148) Dream Weaver, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.7): the stories, the stitches and the judge.
// Pure rules; the board is ui/deep/dream.js, the pictures are in ui/deep/dream_art.js.
//
// A visit weaves two stories of six lines. In the middle of every story the CHILD chooses the way (the fork: two lines, both right, no points),
// and the second half is another one behind each door. The book turns its page at the fork, so what comes after it is proved by the new page.
//   level 1  NEXT    pick the line that goes on: one strip is true to the page, one says the opposite of something on it, one talks about a
//                    thing nobody has told yet, and after the fork one belongs to the OTHER door
//   level 2  ORDER   a torn page: put three scraps in order (in the second story a fourth one lies), or find the two scraps of her own door
//                    among four. Two points when it is right the first time, one when it is mended.
//   level 3  LINK    because, so, but, although, until: join the threads; some lines have two gaps. The fork is a joining word here ("so" or
//                    "but"), and the end of the sentence has to go with the word she took.
//   level 4  WHO     the kitten mixed up the speech bubbles: give each one back to the person who said it (two points, one when it is mended). The
//                    fork is what the hero SAYS, and somebody cannot hear it: TELL, build the message ("He says that …") for him, and his answer back
//   level 5  one dream of nine lines, made of her own choices (who, where, with whom, what to do): every stitch once, then the LOOSE thread, the one
//                    line that cannot be true in her dream, and the dream is shown as a moving picture (see OWN DREAMS below)
// Eight points in a visit. Every plot is written twice: band A for grades 6-7, band B for 8-9 (reported speech, relative clauses, although).
// HOW A WRONG LINE IS WRITTEN: [text, mark]. mark = the words on the open page that make it impossible; '?Which key?' = it talks about something
// nobody has told yet. A line of the other door needs no mark: the fork line itself is the proof.
export const TITLE = 'Dream Weaver', POINTS = 8, NEED = 6, STORIES = 2, BOOK_MAX = 60;
export const LEVELS = [
  { en: 'Two doors', vi: 'Hai cánh cửa', goal: 'Được 6 trên 8 điểm', clean: 'Đúng cả 8 câu', skill: 'Nhớ đúng cánh cửa đã chọn, cả 2 truyện',
    idea: { en: 'You choose the door. Then the story must stay behind that door!', vi: 'Con chọn cửa nào thì đoạn sau phải đúng với cửa đó. Đọc kỹ trang sách nhé!' } },
  { en: 'Torn pages', vi: 'Trang sách bị rách', goal: 'Được 6 trên 8 điểm', clean: 'Cả 4 trang đúng ngay lần đầu', skill: 'Gỡ đúng 2 trang bị lẫn ngay lần đầu',
    idea: { en: 'The page is in pieces. Which key? Look for the line that tells you first!', vi: 'Trang bị rách. Thấy "the key" thì phải tìm câu nói về chìa khoá đó TRƯỚC đã.' } },
  { en: 'Joining threads', vi: 'Nối những sợi chỉ', goal: 'Được 6 trên 8 điểm', clean: 'Đúng cả 8 mối nối', skill: 'Đúng cả 2 câu có hai chỗ trống',
    idea: { en: '"So" brings a result, but "but" brings a surprise. Choose your word!', vi: '"So" dẫn tới kết quả, "but" dẫn tới điều bất ngờ. Con chọn từ nào thì truyện đi theo từ đó.' } },
  { en: 'Who said that?', vi: 'Ai nói câu nào?', goal: 'Được 6 trên 8 điểm', clean: 'Đủ 8 điểm, không sai lần nào', skill: 'Chuyển lời đúng cả 4 lần',
    idea: { en: 'The words are all mixed up! Who said what? Then carry a message.', vi: 'Ai nói câu nào? Rồi con chuyển lời giúp người ở xa nhé!' } },
  { en: 'The Dream Knot', vi: 'Giấc mơ của riêng con', goal: 'Được 6 trên 8 điểm', clean: 'Đủ 8 điểm, không sai lần nào', skill: 'Rút đúng sợi chỉ lạc ngay lần đầu',
    idea: { en: "Weave your own dream! Pull out the line that can't be true, and watch your film.", vi: 'Tự dệt giấc mơ, rút bỏ câu KHÔNG THỂ đúng rồi xem phim!' } },
];
export const HELPER = { en: 'I will underline the important words on the page.', vi: 'Bà Nell gạch chân những chữ quan trọng trên trang sách. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'ticket:vé|biscuit:bánh quy|dived:lặn xuống, lao xuống|knocked:gõ (cửa)|explained:giải thích|disappointed:thất vọng|apologised:xin lỗi|bored:buồn chán|replied:trả lời|handsome:đẹp trai|strawberries:những quả dâu tây|tongues:những cái lưỡi|museum:viện bảo tàng|mummies:những xác ướp|mummy:xác ướp|stood:đứng|fog:sương mù|ran:chạy|concert:buổi hoà nhạc|jungle:rừng rậm|thirteen:mười ba|paintings:những bức tranh|bicycle:xe đạp|seemed:có vẻ|belonged:thuộc về|glove:găng tay|sale:sự bán hàng (for sale: để bán)|frightened:sợ hãi|knees:đầu gối|weighed:cân nặng|extremely:vô cùng|clever:thông minh|invented:phát minh ra|anybody\'s:của bất cứ ai|anybody:bất cứ ai|classmates:các bạn cùng lớp|brilliant:rất giỏi|ashamed:xấu hổ|pushed:đẩy|mud:bùn|lunchtime:giờ ăn trưa|serious:nghiêm túc|seriously:một cách nghiêm túc|licked:liếm|thread:sợi chỉ|screamed:hét lên|melting:đang tan chảy|butterfly:con bướm|penguin:chim cánh cụt|parrot:con vẹt|turtles:những con rùa|turtle:con rùa|grew:lớn lên, mọc lên|threads:những sợi chỉ|torn:bị rách|stitch:mũi khâu|knot:nút thắt';
export const NAMES = [];

// ---------------------------------------------------------------- the stories
// l: lines 0-2. f: the two fork lines. e, z: lines 4 and 5 behind door 0 and door 1. w: the wrong lines of level 1 (n1, n2, e, z).
// need: what is missing when a scrap of level 2 comes too early (lines 1, 2 and 5). odd: the scrap that lies.
// level 3: k1, k2 = lines with gaps, f = [start, word, word], e = the two ends, x = more wrong ends for each word, z = lines with a gap.
// A gap: { s: 'text ___ text', o: the words to choose from, a: the right ones, m: the words that decide }.
const WAVED = "The {x} was asleep, so it didn't see Ella.", NOWINDOW = 'There was no window, so Ella saw only the wall.';
export const PLOTS = [
  { id: 'train', level: 1,
    A: { title: 'The Midnight Train',
      l: ["At midnight, a silver train stopped in front of Ella's house.", 'An owl in a blue cap opened the door and asked for her ticket.', 'Ella had no ticket, so she gave the owl a chocolate biscuit.'],
      f: ['"To the sea, please!" said Ella, and the train dived under the waves.', '"To the stars, please!" said Ella, and the train flew up above the clouds.'],
      e: ['A fish swam past her window and waved at her.', 'A star flew past her window and waved at her.'],
      z: ['Ella waved back, and the fish followed her all the way home.', 'Ella waved back, and the star followed her all the way home.'],
      w: { n1: [['The train never stopped, so Ella only saw its red lights.', 'stopped'], ['It was a lovely afternoon, and the sun was shining on the train.', 'At midnight'], ['The owl ate the biscuit and gave Ella the best seat.', '?Which biscuit?']],
        n2: [['The door was still closed, so Ella knocked again and again.', 'opened the door'], ["The owl's head was cold because he wasn't wearing a cap.", 'in a blue cap'], ['The biscuit was so good that the owl closed his eyes and danced.', '?Which biscuit?']],
        e: [[['Ella looked down and saw the waves far below the train.', 'under the waves'], ["The train couldn't swim, so it stayed in the street.", 'dived under the waves']], [['Ella looked up and saw the clouds high above the train.', 'above the clouds'], ["The train couldn't fly, so it stayed in the street.", 'flew up']]],
        z: [[[WAVED.replace('{x}', 'fish'), 'waved at her'], [NOWINDOW, 'past her window']], [[WAVED.replace('{x}', 'star'), 'waved at her'], [NOWINDOW, 'past her window']]] } },
    B: { title: 'The Midnight Train',
      l: ["At midnight, a silver train without a driver stopped outside Ella's house.", 'An owl in a blue cap opened the door and asked if she had a ticket.', "Ella explained that she didn't have one, but she offered him a biscuit."],
      f: ['She told the owl that she loved the sea, and the train dived under the waves.', 'She told the owl that she loved the stars, and the train rose above the clouds.'],
      e: ['While she was drinking her tea, a fish knocked on the window and asked the time.', 'While she was drinking her tea, a star knocked on the window and asked the time.'],
      z: ['Ella answered that it was half past twelve, and the fish hurried home to bed.', 'Ella answered that it was half past twelve, and the star hurried off to work.'],
      w: { n1: [['The driver got out and explained that the train was old and broken.', 'without a driver'], ['Ella was disappointed because the train had not stopped.', 'stopped outside'], ['The owl said that he had never eaten a better biscuit.', '?Which biscuit?']],
        n2: [['Ella wondered why nobody was opening the door.', 'opened the door'], ['The owl complained that his head was cold because somebody had stolen his cap.', 'in a blue cap'], ['The biscuit was so good that the owl let her travel for free.', '?Which biscuit?']],
        e: [[['Ella was surprised that the waves looked so small from up there.', 'under the waves'], ['The owl apologised because the train could not leave the street.', 'dived under']], [['Ella wondered why the clouds were still so high above them.', 'above the clouds'], ['The owl apologised because the train could not leave the street.', 'rose above']]],
        z: [[['Nobody had asked Ella anything, so she did not say a word.', 'asked the time'], ['It was completely silent, and nothing touched the window.', 'knocked on the window']], [['Nobody had asked Ella anything, so she did not say a word.', 'asked the time'], ['It was completely silent, and nothing touched the window.', 'knocked on the window']]] } } },
  { id: 'mars', level: 1,
    A: { title: 'A Message from Mars',
      l: ['Nico was doing his homework when he got a message from Mars.', 'The message said: "We are hungry, and our fridge is empty."', 'Nico wanted to help them, so he built a small rocket.'],
      f: ['He filled the rocket with hot pizzas and sent it to Mars.', 'He filled the rocket with ice cream and sent it to Mars.'],
      e: ['Nobody on Mars knew what a pizza was, so they wore them as hats.', 'The people on Mars thought it was snow, so they made a snowman.'],
      z: ['They sent Nico a photo of their funny new hats.', 'They sent Nico a photo of their funny snowman.'],
      w: { n1: [["Nico wasn't at home. He was swimming in the lake.", 'doing his homework'], ['Nobody wrote to Nico that day, so his phone was quiet all evening.', 'got a message'], ['The rocket went up into the sky with a loud noise.', '?Which rocket?']],
        n2: [['Nico was happy because the people on Mars had lots of food.', 'We are hungry'], ['There was a big cake in the fridge on Mars.', 'our fridge is empty'], ['The rocket came back the next day with a letter.', '?Which rocket?']],
        e: [[['The rocket was empty, so the people on Mars stayed hungry.', 'filled the rocket'], ['Nico ate all the pizzas and sent nothing to Mars.', 'sent it to Mars']], [['The rocket was empty, so the people on Mars stayed hungry.', 'filled the rocket'], ['Nico ate all the ice cream and sent nothing to Mars.', 'sent it to Mars']]],
        z: [[['They eat pizza every Friday, so they were a bit bored.', 'Nobody on Mars knew what a pizza was'], ['They ate every piece, so there was nothing on their heads.', 'wore them as hats']], [['They knew at once that it was ice cream and got their spoons.', 'thought it was snow'], ['They put it all in the fridge and never played with it.', 'made a snowman']]] } },
    B: { title: 'A Message from Mars',
      l: ['Nico was doing his homework when a message from Mars appeared on his phone.', 'The people there wrote that they had been hungry for three days.', 'Nico replied that help was coming, and he began to build a rocket.'],
      f: ['The rocket that he sent to Mars was full of hot pizza.', 'The rocket that he sent to Mars was full of ice cream.'],
      e: ['Since nobody there had ever seen pizza, they wore it as hats.', 'Since nobody there had ever seen ice cream, they made a snowman out of it.'],
      z: ['They told Nico that the hats were warm but smelled of cheese.', 'They told Nico that the snowman was handsome but tasted of strawberries.'],
      w: { n1: [['Nico said that he had finished his homework the day before.', 'was doing his homework'], ['Nico wondered why nobody had written to him that evening.', 'a message from Mars appeared'], ['Nico told his mother that the rocket was ready to fly.', '?Which rocket?']],
        n2: [['Nico asked them why they had already eaten so much.', 'had been hungry'], ['They added that they had just enjoyed a huge dinner with all their friends.', 'hungry for three days'], ['The rocket, which was painted red, was ready to fly.', '?Which rocket?']],
        e: [[['They complained that there was nothing inside the rocket.', 'full of hot pizza'], ['They were surprised that everything in the rocket was frozen.', 'hot pizza']], [['They complained that there was nothing inside the rocket.', 'full of ice cream'], ['They burned their tongues because everything inside the rocket was still very hot.', 'ice cream']]],
        z: [[['They said that pizza had been their favourite food for years.', 'nobody there had ever seen pizza'], ['They explained that they had eaten every piece at once.', 'wore it as hats']], [['They said that they had eaten ice cream every summer since they were small.', 'nobody there had ever seen ice cream'], ['They were sorry that they had not made anything out of it.', 'made a snowman']]] } } },
  { id: 'museum', level: 1,
    A: { title: "The Dinosaur's Tooth",
      l: ['Ella fell asleep in the museum, and when she woke up, it was dark.', 'Behind her, the big dinosaur was crying.', 'He told Ella that he had lost one of his teeth.'],
      f: ['Ella looked for the tooth in the room of the mummies.', 'Ella looked for the tooth in the room of the old ships.'],
      e: ['A mummy was sitting there and cleaning the tooth with a brush.', 'A captain was sitting on the tooth because he thought it was a chair.'],
      z: ["The mummy gave it back, and now he cleans the dinosaur's teeth every night.", "The captain gave it back, and now he sits on the dinosaur's tail."],
      w: { n1: [['The sun was shining, and the museum was full of children.', 'it was dark'], ["Ella wasn't tired, so she stayed awake all evening.", 'fell asleep'], ["The tooth was as long as Ella's arm.", '?Which tooth?']],
        n2: [['The dinosaur was so small that Ella put him in her pocket.', 'the big dinosaur'], ['He was happy, and he laughed all night long.', 'was crying'], ['Ella put the tooth back in his mouth.', '?Which tooth?']],
        e: [[['Ella stayed next to the dinosaur and never left him.', 'in the room of the mummies'], ["Ella didn't want to look for anything, so she went home and watched TV.", 'looked for the tooth']], [['Ella stayed next to the dinosaur and never left him.', 'in the room of the old ships'], ["Ella didn't want to look for anything, so she went home and watched TV.", 'looked for the tooth']]],
        z: [[["Ella never found the tooth because the room was empty.", 'cleaning the tooth'], ['The mummy asked Ella for her brush because he had never had one in his life.', 'with a brush']], [['Ella never found the tooth because the room was empty.', 'sitting on the tooth'], ['The captain had to stand because he had nothing to sit on.', 'was sitting on the tooth']]] } },
    B: { title: "The Dinosaur's Tooth",
      l: ['Ella had fallen asleep in the museum, and when she woke up, the doors were locked.', 'In the dark hall behind her, a huge dinosaur was crying.', 'He explained that somebody had taken one of his teeth.'],
      f: ['Ella promised to find it, and she started in the room where the mummies slept.', 'Ella promised to find it, and she started in the room where the old ships stood.'],
      e: ['There, a mummy was cleaning the tooth because he had nothing else to do.', 'There, a captain was sitting on the tooth, which looked like a chair to him.'],
      z: ["The mummy said sorry, and since then he has cleaned the dinosaur's teeth every night.", "The captain said sorry, and since then he has sat on the dinosaur's tail."],
      w: { n1: [['She walked out through the open doors and took the bus home.', 'the doors were locked'], ['Ella said that she had not closed her eyes for a minute.', 'had fallen asleep'], ['The tooth, which was as long as her arm, was very clean.', '?Which tooth?']],
        n2: [['The hall was so bright that Ella had to close her eyes.', 'dark hall'], ['Ella asked him what was so funny.', 'was crying'], ['The tooth fitted perfectly, and he thanked her.', '?Which tooth?']],
        e: [[['Ella told the dinosaur that she was not going to help him.', 'promised to find it'], ['She was sorry that the mummies had moved to another museum.', 'where the mummies slept']], [['Ella told the dinosaur that she was not going to help him.', 'promised to find it'], ['She was sorry that the ships had been sold to another museum.', 'where the old ships stood']]],
        z: [[['The mummy said that he had never touched a tooth in his life.', 'cleaning the tooth'], ['The mummy was far too busy with all his other work.', 'nothing else to do']], [['The captain said that it did not look like a chair at all.', 'looked like a chair to him'], ["The captain's legs hurt because he had been standing all night.", 'was sitting on the tooth']]] } } },

  { id: 'radio', level: 2,
    A: { title: 'The Voice in the Fog',
      l: ["One night, Nico's old radio switched itself on.", 'A voice came out of the radio and asked for help.', 'The voice said: "I am lost in the fog near the red bridge."'], need: ['Which radio?', 'Which voice?', 'Which dragon?', 'Which dragon?'],
      odd: ['The radio was broken, so it was quiet all night.', 'switched itself on'],
      f: ['Nico ran to the bridge with a big torch.', 'Nico ran to the bridge with his drum.'],
      e: ['In the light of the torch, he saw a small dragon with a phone.', 'He played the drum until a small dragon came out of the fog.'],
      z: ['The dragon followed the light of the torch all the way home.', 'The dragon danced to the drum all the way home.'] },
    B: { title: 'The Voice in the Fog',
      l: ['At three in the morning, an old radio in Nico\'s room switched itself on.', 'Through the noise of the radio, he heard a voice that was asking for help.', 'The voice explained that it was lost in the fog near the red bridge.'], need: ['Which radio?', 'Which voice?', 'Which dragon?', 'Which dragon?'],
      odd: ['The radio had no batteries, so nobody heard a sound from it that night.', 'switched itself on'],
      f: ['Nico took a big torch and hurried to the bridge.', 'Nico took his drum and hurried to the bridge.'],
      e: ['When he turned on the torch, he saw a small dragon who was holding a phone.', 'He kept playing his drum until a small dragon came out of the fog.'],
      z: ['The dragon thanked him and followed the light of the torch home.', 'The dragon said that it was the best concert he had ever heard.'] } },
  { id: 'lift', level: 2,
    A: { title: 'The Thirteenth Button',
      l: ['One morning, Mia saw a strange new button in the lift.', 'She pressed the new button, and the lift flew out through the roof.', 'High above the roof, the lift stopped in front of two doors.'], need: ['Which new button?', 'Above the roof? The lift is still inside!', 'Still sand? She has not walked on it yet!', 'Which monkey?'],
      odd: ['Mia walked up the stairs because there was no lift in her house.', 'in the lift'],
      f: ['Mia opened the yellow door and found a warm beach.', 'Mia opened the green door and found a dark jungle.'],
      e: ['She took off her shoes and walked across the hot sand.', 'In the middle of the jungle, a monkey took her hat.'],
      z: ['When she came home, there was still sand between her toes.', 'When she came home, the monkey was in the lift with her hat.'] },
    B: { title: 'The Thirteenth Button',
      l: ["There were twelve floors in Mia's building, but one morning the lift had thirteen buttons.", 'Mia pressed the last button, and the lift flew out through the roof.', 'High above the roof, it finally stopped in front of two doors.'], need: ['The last button of what?', 'Above the roof? The lift is still inside!', 'Still sand? She has not walked on it yet!', 'Which monkey?'],
      odd: ['Mia had to use the stairs because the building had never had a lift.', 'the lift had thirteen buttons'],
      f: ['Behind the yellow door, which was warm, there was a beach.', 'Behind the green door, which was wet, there was a jungle.'],
      e: ['Mia took off her shoes and walked across the sand until she was tired.', 'While she was exploring the jungle, a monkey stole her hat.'],
      z: ['Back at home, she noticed that there was still sand between her toes.', 'Back at home, she found the monkey in the lift, and he was wearing her hat.'] } },
  { id: 'painting', level: 2,
    A: { title: 'The Girl in the Painting',
      l: ["There was a painting of a sad girl on the wall of Nico's school.", 'One day, Nico drew an apple in her hand.', 'The next morning, the apple was gone, and she was smiling.'], need: ['In whose hand?', 'Which apple?', 'Empty? The girl is still in it!', 'Empty? The girl is still in it!'],
      odd: ['The wall was white and empty because the school had no paintings.', 'There was a painting'],
      f: ['Nico was happy, so he drew a bicycle for her too.', 'Nico was happy, so he drew a boat for her too.'],
      e: ['A day later, the girl and the bicycle were gone.', 'A day later, the girl and the boat were gone.'],
      z: ['The painting stayed empty, but he got a photo of her bicycle in the mountains.', 'The painting stayed empty, but he got a photo of her boat on the sea.'] },
    B: { title: 'The Girl in the Painting',
      l: ["In Nico's school, there was a painting of a girl who looked very bored.", 'One afternoon, Nico took a pencil and drew an apple in her hand.', 'By the next morning, somebody had eaten the apple, and she was smiling.'], need: ['In whose hand?', 'Which apple?', 'Empty? The girl is still in it!', 'Empty? The girl is still in it!'],
      odd: ['The walls were completely empty because the school had never had a painting.', 'there was a painting'],
      f: ['Since she seemed to like presents, he drew her a bicycle.', 'Since she seemed to like presents, he drew her a boat.'],
      e: ['The following day, both the girl and her bicycle had disappeared.', 'The following day, both the girl and her boat had disappeared.'],
      z: ['The painting stayed empty, but he received a photo of her bicycle on a mountain road.', 'The painting stayed empty, but he received a photo of her boat in a quiet harbour.'] } },

  { id: 'shop', level: 3,
    A: { title: 'The Shop of Lost Things',
      l: ['Behind the library, Ella found a shop full of lost things.'],
      k1: { s: "She couldn't buy anything there ___ it all belonged to other people.", o: ['because', 'but', 'or', 'until'], a: ['because'], m: 'belonged to other people' },
      k2: { s: 'It was dark in the shop, ___ she saw her old red glove at once, ___ it was waving at her.', o: ['but', 'because', 'so', 'or'], a: ['but', 'because'], m: ['dark', 'waving at her'] },
      f: ['Ella was a little afraid,', 'so', 'but'], e: ['she hid behind some lost umbrellas.', 'she held out her hand to the glove.'],
      x: [["she wasn't worried at all.", 'she felt very brave.'], ['she wanted to run away.', 'her legs were shaking.']], m: 'afraid',
      z: [{ s: 'The glove waited ___ she came out, and then it took her hand.', o: ['until', 'because', 'or', 'if'], a: ['until'], m: 'and then' }, { s: 'The glove jumped into her hand ___ it was tired of being alone.', o: ['because', 'so', 'but', 'or'], a: ['because'], m: 'tired of being alone' }] },
    B: { title: 'The Shop of Lost Things',
      l: ['Behind the library, Ella discovered a shop that was full of lost things.'],
      k1: { s: 'Nothing was for sale there ___ everything still belonged to somebody.', o: ['because', 'although', 'unless', 'until'], a: ['because'], m: 'still belonged to somebody' },
      k2: { s: '___ the shop was dark, she noticed her old red glove at once ___ it was waving at her.', o: ['although', 'because', 'so', 'unless'], a: ['although', 'because'], m: ['dark', 'waving at her'] },
      f: ['Ella was quite frightened;', 'therefore,', 'however,'], e: ['she hid behind some lost umbrellas.', 'she held out her hand to the glove.'],
      x: [['she had never felt so brave.', 'she was not worried at all.'], ['she wanted to run away.', 'her knees were shaking.']], m: 'frightened',
      z: [{ s: 'The glove waited quietly ___ she came out, and then it took her by the hand.', o: ['until', 'unless', 'or', 'because'], a: ['until'], m: 'and then' }, { s: 'The glove jumped into her hand ___ it was tired of being alone.', o: ['since', 'although', 'unless', 'so'], a: ['since'], m: 'tired of being alone' }] } },
  { id: 'moon', level: 3,
    A: { title: 'Football on the Moon',
      l: ['Nico won a holiday on the Moon.'],
      k1: { s: 'He could jump over a house there ___ everything is very light on the Moon.', o: ['because', 'but', 'so', 'or'], a: ['because'], m: 'very light' },
      k2: { s: 'He wanted to play football, ___ the ball flew away, ___ the game was over in ten seconds.', o: ['but', 'so', 'because', 'or'], a: ['but', 'so'], m: ['wanted to play', 'over in ten seconds'] },
      f: ['The ball fell into a deep, dark hole,', 'so', 'but'], e: ['Nico needed a torch to find it.', 'it was shining like a lamp.'],
      x: [['everybody could see it well.', 'it was very easy to find.'], ['nobody could see it.', 'it was hard to find.']], m: 'dark hole',
      z: [{ s: 'He was very quiet ___ a little moon mouse was sleeping on the ball.', o: ['because', 'or', 'although', 'until'], a: ['because'], m: 'was sleeping' }, { s: 'It was shining ___ a little moon mouse had put a lamp in it.', o: ['because', 'so', 'but', 'or'], a: ['because'], m: 'had put a lamp in it' }] },
    B: { title: 'Football on the Moon',
      l: ['Nico won a competition, and the first prize was a weekend on the Moon.'],
      k1: { s: 'He was able to jump over houses there ___ he weighed so little.', o: ['because', 'although', 'unless', 'until'], a: ['because'], m: 'weighed so little' },
      k2: { s: '___ he had brought a football, he invited everybody to play, ___ the ball flew away at once.', o: ['since', 'but', 'so', 'unless'], a: ['since', 'but'], m: ['had brought a football', 'flew away at once'] },
      f: ['The ball fell into a deep, dark hole;', 'therefore,', 'however,'], e: ['Nico needed a torch to find it.', 'it was shining like a lamp.'],
      x: [['everybody was able to see it clearly.', 'it was extremely easy to find.'], ['nobody was able to see it.', 'it was very hard to find.']], m: 'dark hole',
      z: [{ s: 'He spoke very quietly ___ a little moon mouse was sleeping on the ball.', o: ['since', 'although', 'unless', 'until'], a: ['since'], m: 'was sleeping' }, { s: 'It was shining ___ a little moon mouse had put a lamp inside it.', o: ['because', 'although', 'unless', 'so'], a: ['because'], m: 'had put a lamp inside it' }] } },
  { id: 'machine', level: 3,
    A: { title: 'The Homework Machine',
      l: ['Mia built a machine that did homework.'],
      k1: { s: 'All her friends wanted the machine ___ they hated homework.', o: ['because', 'but', 'or', 'so'], a: ['because'], m: 'hated homework' },
      k2: { s: 'The machine was clever, ___ its writing was terrible, ___ the teacher gave it bad marks.', o: ['but', 'so', 'because', 'or'], a: ['but', 'so'], m: ['clever', 'bad marks'] },
      f: ['The machine was sad about its marks,', 'so', 'but'], e: ['it cried little drops of oil.', 'it smiled and tried again.'],
      x: [['it laughed all day long.', 'it was very happy with them.'], ['it felt terrible.', 'it wanted to stay in bed.']], m: 'sad about its marks',
      z: [{ s: 'Mia held its hand ___ it stopped crying, and then she gave it a better pen.', o: ['until', 'because', 'or', 'if'], a: ['until'], m: 'and then' }, { s: 'It practised every evening, ___ now it writes better than the teacher.', o: ['so', 'because', 'or', 'if'], a: ['so'], m: 'writes better' }] },
    B: { title: 'The Homework Machine',
      l: ["Mia invented a machine that could do anybody's homework."],
      k1: { s: "Her classmates were delighted ___ they didn't have to work any more.", o: ['because', 'although', 'unless', 'until'], a: ['because'], m: "didn't have to work" },
      k2: { s: '___ the machine was brilliant at maths, its writing was terrible, ___ the teacher gave it bad marks.', o: ['although', 'so', 'because', 'unless'], a: ['although', 'so'], m: ['brilliant at maths', 'bad marks'] },
      f: ['The machine was ashamed of its marks;', 'therefore,', 'however,'], e: ['it cried little drops of oil.', 'it smiled and tried again.'],
      x: [['it showed them to everybody with a smile.', 'it had never felt so proud.'], ['it felt terrible.', 'it wanted to hide them from everybody.']], m: 'ashamed of its marks',
      z: [{ s: 'Mia stayed beside it ___ it stopped crying, and then she gave it her favourite pen.', o: ['until', 'unless', 'or', 'because'], a: ['until'], m: 'and then' }, { s: 'It practised every evening, ___ by summer it was writing better than the teacher.', o: ['so', 'because', 'or', 'unless'], a: ['so'], m: 'writing better' }] } },
];
/** Single stitches: the one try before the first visit, and what comes back after a mistake ("Once more!"). */
const MINIS = {
  next: [
    { id: 'm.wool', s: 'A kitten found a ball of red wool.', r: 'She pushed it, and the red wool rolled under the bed.', w: [['She was sad because there was nothing to play with.', 'found a ball'], ['The wool was as blue as the sky.', 'red wool']] },
    { id: 'm.rain', s: "Nico's umbrella could talk, but only in the rain.", r: 'On a wet Monday, it said good morning to him.', w: [['One sunny day, it told him a long story.', 'only in the rain'], ['It never said a word to anybody.', 'could talk']] },
    { id: 'm.shoes', s: "One night, Mia's shoes ran away.", r: 'She followed them down the street in her socks.', w: [['She put on her shoes and went to look for them.', 'shoes ran away'], ['Her shoes were still under the bed in the morning.', 'ran away']] },
    { id: 'm.stone', s: 'Every night, the stone lion in the park goes for a walk.', r: 'In the morning, there is mud on his feet.', w: [['He has never moved in his life.', 'goes for a walk'], ['People often see him walking at lunchtime.', 'Every night']] },
  ],
  order: [
    { id: 'm.cafe', l: ['A grey cat walked into a café.', 'A waiter asked the cat what she wanted.', '"Fish, please," she answered.'], need: ['Which cat?', 'Nobody has asked her anything yet!'] },
    { id: 'm.seed', l: ['Ella planted a strange black seed.', 'In one night, the seed grew into a tall tree.', 'In the morning, clocks were hanging from the tree.'], need: ['Which seed?', 'Which tree?'] },
    { id: 'm.snow', l: ['Nico made a snowman and went to bed.', 'In the night, somebody knocked on his door.', 'It was the snowman, and he wanted a scarf.'], need: ['On whose door?', 'Nobody has knocked yet!'] },
  ],
  link: [
    { id: 'm.ghost', s: 'The ghost wore a warm coat ___ he was cold.', o: ['because', 'so', 'but'], a: ['because'], m: 'was cold' },
    { id: 'm.clock', s: 'The clock was wrong, ___ everybody came an hour late.', o: ['so', 'because', 'or'], a: ['so'], m: 'an hour late' },
    { id: 'm.mice', s: 'The dragon was very big, ___ he was afraid of mice.', o: ['but', 'because', 'so'], a: ['but'], m: ['very big', 'afraid of mice'] },
  ],
  who: [
    { id: 'm.pets', s: 'The dog is hungry, and the cat is tired.', w: [{ n: 'the dog', t: 'Is there any meat for me?', m: 'hungry' }, { n: 'the cat', t: 'Turn off the light, please. Good night!', m: 'tired' }] },
    { id: 'm.late', s: 'The rabbit is late, but the snail has a lot of time.', w: [{ n: 'the rabbit', t: 'Quick! My bus is leaving!', m: 'late' }, { n: 'the snail', t: "Let's stop and look at the flowers.", m: 'a lot of time' }] },
    { id: 'm.cold', s: 'The sheep is cold, and the dragon is hot.', w: [{ n: 'the sheep', t: 'Can I have my wool back, please?', m: 'cold' }, { n: 'the dragon', t: 'Can somebody open the window, please?', m: 'hot' }] },
  ],
  tell: [
    { id: 'm.dog', s: '"I want a bone," says the dog.', by: 'the dog', A: ['it / wants / a bone', 'I / want'], B: ['it / wanted / a bone', 'I / want'] },
    { id: 'm.home', s: '"I love my little house," says the snail.', by: 'the snail', A: ['it / loves / its little house', 'I / love / my little house'], B: ['it / loved / its little house', 'I / love / my little house'] },
    { id: 'm.gold', s: '"I need a new crown," says the owl.', by: 'the owl', A: ['it / needs / a new crown', 'I / need'], B: ['it / needed / a new crown', 'I / need'] },
  ],
  loose: [
    { id: 'm.car', l: ['A snail bought a fast red car.', 'It drove to the sea in ten minutes.', 'It had no car, so it had to walk.', 'At night, it slept on the beach.'], a: 2, m: 'bought a fast red car', at: 0 },
    { id: 'm.choc', l: ['One day, it rained hot chocolate.', 'Everybody ran out with a cup.', "It didn't rain that day.", 'All the umbrellas were brown and sweet.'], a: 2, m: 'it rained hot chocolate', at: 0 },
    { id: 'm.crown', l: ['A frog found a gold crown.', 'It put the crown on and sang.', 'All its friends laughed.', 'Nobody ever found the crown.'], a: 3, m: 'found a gold crown', at: 0 },
  ],
};

// ---------------------------------------------------------------- helpers
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const up = (s) => s[0].toUpperCase() + s.slice(1);
export const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');
/** A story for a grade: { id: 'train.A', plot, level, title, … }. */
export const storyOf = (plot, band) => ({ id: `${plot.id}.${band}`, plot: plot.id, level: plot.level, band, ...plot[band] });
export const storiesOf = (level, grade) => PLOTS.filter((p) => p.level === level).map((p) => storyOf(p, bandOf(grade)));
/** The gaps of a line filled with words (a missing word stays '___'); the first letter becomes a capital. */
export const filled = (k, words) => { let i = 0; return up(k.s.replace(/___/g, () => words[i++] || '___')); };
/** The line of the fork: level 1 and 2 the whole line, level 3 'Ella was afraid, so' (and its end when it is told). */
export const forkLine = (s, br, end = true) => (s.level !== 3 ? s.f[br] : `${s.f[0]} ${s.f[1 + br]}${end ? ' ' + s.e[br] : ''}`);
/** All lines of a finished story behind door br: 6 lines (level 3: 5, the fork and its end are one). */
export const whole = (s, br) => (s.level === 5 ? dreamLines(s) : s.level === 4 ? [...s.l, s.f[br], s.r[br], s.z[br]] : s.level < 3 ? [...s.l, s.f[br], s.e[br], s.z[br]] : [s.l[0], filled(s.k1, s.k1.a), filled(s.k2, s.k2.a), forkLine(s, br), filled(s.z[br], s.z[br].a)]);
/** The stitches of a story, in the order of the visit. pts: how many of the 8 points; none for the fork. nth: 0 or 1, the second story is a
 *  little harder (level 2: a fourth scrap that lies). */
export const stepsOf = (level, nth = 0) => (level === 1 ? [{ kind: 'next', k: 1, pts: 1 }, { kind: 'next', k: 2, pts: 1 }, { kind: 'fork' }, { kind: 'next', k: 4, pts: 1, skill: true }, { kind: 'next', k: 5, pts: 1 }]
  : level === 2 ? [{ kind: 'order', page: 1, odd: nth > 0, pts: 2 }, { kind: 'fork' }, { kind: 'order', page: 2, pts: 2, skill: true }]
    : level === 4 ? [{ kind: 'who', odd: nth > 0, pts: 2 }, { kind: 'fork' }, { kind: 'tell', way: 'up', pts: 1, skill: true }, { kind: 'tell', way: 'down', pts: 1, skill: true }]
    : level === 5 ? DREAM_STEPS
    : [{ kind: 'link', k: 1, pts: 1 }, { kind: 'link', k: 2, pts: 1, skill: true }, { kind: 'fork' }, { kind: 'end', k: 3, pts: 1 }, { kind: 'link', k: 4, pts: 1 }]);
/** How many skill steps a visit has: all of them right = the third star. */
export const skillsOf = (level) => (level === 4 ? 4 : level === 5 ? 1 : STORIES);
/** A line that is given for nothing at the beginning: the first one, except on a page that is torn from the top. */
export const given = (level) => (level === 2 ? 0 : level === 4 ? 3 : 1);

// ---------------------------------------------------------------- the stitches as tasks
const wrong = ([t, m]) => (m[0] === '?' ? { t, need: m.slice(1) } : { t, mark: m });
/** NEXT: four strips, one goes on. { kind, options: [{ t, ok, mark, need, other }], a }. br: the door she took (for k 4 and 5). */
export function makeNext(s, k, br, rnd) {
  const list = k < 3 ? s.w['n' + k].map(wrong) : [{ t: (k === 4 ? s.e : s.z)[1 - br], other: true, mark: s.f[br] }, ...(k === 4 ? s.w.e : s.w.z)[br].map(wrong)], right = k < 3 ? s.l[k] : (k === 4 ? s.e : s.z)[br];
  const options = mixed([{ t: right, ok: true }, ...list], rnd); return { kind: 'next', idea: 'next', options, a: options.findIndex((o) => o.ok), right };
}
/** ORDER: a torn page. page 1: lines 0-2 (odd: and one that lies); page 2: two scraps of her door among four. scraps: [{ t, i: its place or -1,
 *  need, mark, other }], n: how many places. A scrap that comes too early asks for what is missing. */
export function makeOrder(s, page, br, odd, rnd) {
  const list = page === 1 ? s.l.map((t, i) => ({ t, i, need: i ? s.need[i - 1] : '' })) : [{ t: s.e[br], i: 0, need: '' }, { t: s.z[br], i: 1, need: s.need[2 + br] }, { t: s.e[1 - br], i: -1, other: true, mark: s.f[br] }, { t: s.z[1 - br], i: -1, other: true, mark: s.f[br] }];
  if (page === 1 && odd) list.push({ i: -1, ...wrong(s.odd) }); let scraps; do scraps = mixed(list, rnd); while (scraps.filter((x) => x.i >= 0).every((x, k) => x.i === k));      // never lying there in the right order
  return { kind: 'order', idea: 'order', scraps, n: page === 1 ? 3 : 2, right: list.filter((x) => x.i >= 0).map((x) => x.t) };
}
/** LINK: a line with one gap or two. */
export const makeLink = (k, rnd) => ({ kind: 'link', idea: 'link', s: k.s, a: k.a, m: [k.m].flat(), words: mixed(k.o, rnd), n: k.a.length, right: filled(k, k.a) });
/** END: the end of the sentence that goes with her joining word (level 3). */
export function makeEnd(s, br, rnd) {
  const options = mixed([{ t: s.e[br], ok: true }, { t: s.e[1 - br], other: true, mark: s.m }, ...s.x[br].map((t) => ({ t, mark: s.m }))], rnd);
  return { kind: 'end', idea: 'link', options, a: options.findIndex((o) => o.ok), word: s.f[1 + br].replace(',', ''), start: `${s.f[0]} ${s.f[1 + br]}`, right: forkLine(s, br) };
}
/** One single stitch of a kind; `not`: the ids that were already used in this visit. */
export function makeMini(kind, rnd, not = [], band = 'A') {
  const all = MINIS[kind], free = all.filter((m) => !not.includes(m.id)), m = mixed(free.length ? free : all, rnd)[0];
  if (kind === 'next') { const options = mixed([{ t: m.r, ok: true }, ...m.w.map(wrong)], rnd); return { kind, idea: kind, id: m.id, page: [m.s], options, a: options.findIndex((o) => o.ok), right: m.r }; }
  if (kind === 'order') { let scraps; do scraps = mixed(m.l.map((t, i) => ({ t, i, need: i ? m.need[i - 1] : '' })), rnd); while (scraps.every((x, k) => x.i === k)); return { kind, idea: kind, id: m.id, page: [], scraps, n: 3, right: m.l }; }
  if (kind === 'who') return { ...makeWho({ who: m.w, odd: '' }, false, rnd), id: m.id, page: [m.s] };
  if (kind === 'tell') return { ...makeTell({ ...T('', band === 'B' ? 'It said that' : 'It says that', ...m[band]), quote: between(m.s), by: m.by, via: '', to: 'Nell' }, rnd), id: m.id, page: [band === 'B' ? m.s.replace('" says ', '" said ') : m.s] };
  if (kind === 'loose') return { kind, idea: kind, id: m.id, page: [], lines: [...m.l], a: m.a, mark: m.m, at: m.at, right: m.l[m.a] };
  return { ...makeLink(m, rnd), id: m.id, page: [] };
}

// ---------------------------------------------------------------- level 4: who said that?
// l: the page. who: three people of the page, what each one says (t) and the words on the page that show it (m). odd: the fourth line of the second
// story; nobody on the page can say it, it was Nell's kitten. via: who carries the messages. f: the fork, what the hero says; h: why nobody hears it.
// up, down: the message to the other one and his answer (r) back to the hero: { to, s: how it begins, w: the tiles in order, x: tiles that are too
// many }. A tile that is too many is always a word of the speaker himself ("I", "my …", "want"): in a message it has to change.
const T = (to, s, w, x) => ({ to, s, w: w.split(' / '), x: x.split(' / ') });
PLOTS.push(
  { id: 'dino', level: 4,
    A: { title: 'The Tall Dinosaur', via: 'The mouse',
      l: ['Nico wanted to cross a river, but there was no bridge.', 'A tall dinosaur stood in the water. He was afraid of everything.', 'A tiny mouse lived on his head, and she was afraid of nothing.'],
      who: [{ n: 'Nico', t: 'Excuse me! How can I get to the other side?', m: 'wanted to cross a river' }, { n: 'the dinosaur', t: 'Help! Is that a butterfly? Take it away!', m: 'afraid of everything' }, { n: 'the mouse', t: "A big storm is coming. Great, let's go and watch it!", m: 'afraid of nothing' }],
      odd: 'Sorry! The wool was so soft, and I love wool.', h: "The dinosaur's ears were high up in the clouds, so he didn't hear.",
      f: ['"I want to see the old castle!" shouted Nico.', '"I want to find my little dog!" shouted Nico.'],
      up: [T('the dinosaur', 'He says that', 'he / wants / to see / the old castle', 'I / want'), T('the dinosaur', 'He says that', 'he / wants / to find / his little dog', 'I / want / my little dog')],
      r: ['"You can walk on my back," said the dinosaur.', '"I can carry you on my head," said the dinosaur.'],
      down: [T('Nico', 'He says that', 'you / can walk / on his back', 'I / on my back'), T('Nico', 'He says that', 'he / can carry / you / on his head', 'I / on my head')],
      z: ['Nico walked to the castle, and the dinosaur closed his eyes.', "The dog licked the dinosaur's nose, and now they are best friends."] },
    B: { title: 'The Tall Dinosaur', via: 'The mouse',
      l: ['Nico had to cross a wide river, but the bridge had disappeared.', 'A huge dinosaur was standing in the water, although he was afraid of almost everything.', 'On his head lived a tiny mouse who had never been afraid of anything.'],
      who: [{ n: 'Nico', t: 'I wonder how I can get to the other side.', m: 'had to cross a wide river' }, { n: 'the dinosaur', t: 'Could somebody please take this butterfly away?', m: 'afraid of almost everything' }, { n: 'the mouse', t: 'What a wonderful storm! Shall we go a bit closer?', m: 'never been afraid of anything' }],
      odd: "I'm really sorry, but the wool was far too soft.", h: "The dinosaur's ears were high above the clouds, so he didn't hear a word.",
      f: ['"I want to visit the old castle," shouted Nico.', '"I have lost my little dog," shouted Nico.'],
      up: [T('the dinosaur', 'He said that', 'he / wanted / to visit / the old castle', 'I / want'), T('the dinosaur', 'He said that', 'he / had lost / his / little dog', 'I / have lost / my')],
      r: ['"You can use my back as a bridge," said the dinosaur.', '"I will carry you on my head," said the dinosaur.'],
      down: [T('Nico', 'He said that', 'you / could use / his back / as a bridge', 'I / my back'), T('Nico', 'He said that', 'he / would carry / you / on his head', 'I / on my head')],
      z: ['Nico walked across, and the dinosaur screamed only once, when he saw a butterfly.', "The little dog licked the dinosaur's nose, and they have been friends ever since."] } },
  { id: 'ship', level: 4,
    A: { title: 'The Flying Ship', via: 'The parrot',
      l: ['Mia was on a flying ship above the clouds, and she was very cold.', 'The captain was ninety years old, but he only wanted to play.', 'His parrot was two years old, but she was always serious.'],
      who: [{ n: 'Mia', t: 'Has anybody got a warm coat for me?', m: 'very cold' }, { n: 'the captain', t: "Let's play a game! Who wants to hide?", m: 'only wanted to play' }, { n: 'the parrot', t: 'Stop laughing, please. We have a lot of work!', m: 'always serious' }],
      odd: 'I pulled all the threads. Sorry, I love wool!', h: "The wind was so loud that the captain didn't hear her.",
      f: ['"I miss my warm house under that cloud!" shouted Mia.', '"I know the whale behind our ship!" shouted Mia.'],
      up: [T('the captain', 'She says that', 'she / misses / her warm house / under that cloud', 'I / miss / my warm house'), T('the captain', 'She says that', 'she / knows / the whale / behind our ship', 'I / know')],
      r: ['"I want some tea in your kitchen," said the captain.', '"I have some biscuits for the whale," said the captain.'],
      down: [T('Mia', 'He says that', 'he / wants / some tea / in your kitchen', 'I / want / in my kitchen'), T('Mia', 'He says that', 'he / has / some biscuits / for the whale', 'I / have')],
      z: ['They landed on the roof, and the captain drank six cups of tea.', 'The whale ate the biscuits and pushed the ship all the way home.'] },
    B: { title: 'The Flying Ship', via: 'The parrot',
      l: ['Mia was crossing the sky on an old ship, and nobody had told her to bring a coat.', 'The captain was almost ninety, but he wanted to play all day long.', 'His parrot, who was only two, took everything very seriously.'],
      who: [{ n: 'Mia', t: 'Is there a warm blanket anywhere on this ship?', m: 'nobody had told her to bring a coat' }, { n: 'the captain', t: "Close your eyes! I'll count to ten, and you can hide.", m: 'wanted to play all day long' }, { n: 'the parrot', t: 'This is a ship, not a playground. Back to work, please!', m: 'took everything very seriously' }],
      odd: "I pulled the threads. I just can't live without wool!", h: "The wind was so loud that the captain couldn't hear a single word.",
      f: ['"I can see my house under that cloud," shouted Mia.', '"I have heard a whale behind our ship," shouted Mia.'],
      up: [T('the captain', 'She said that', 'she / could see / her house / under that cloud', 'I / can see / my house'), T('the captain', 'She said that', 'she / had heard / a whale / behind our ship', 'I / have heard')],
      r: ['"I can smell the tea in your kitchen," said the captain.', '"I am saving my biscuits for the whale," said the captain.'],
      down: [T('Mia', 'He said that', 'he / could smell / the tea / in your kitchen', 'I / can smell / in my kitchen'), T('Mia', 'He said that', 'he / was saving / his biscuits / for the whale', 'I / am saving / my biscuits')],
      z: ["They landed on the roof, and the captain didn't leave until he had drunk six cups of tea.", 'The whale enjoyed the biscuits so much that it pushed the ship all the way home.'] } },
  { id: 'snow', level: 4,
    A: { title: "The Snowman's Holiday", via: 'The penguin',
      l: ['It was a hot day, and Ella was working in a café by the sea.', 'A snowman was on holiday there. He was sitting in the big fridge.', 'A penguin was standing outside the fridge, and he was too hot.'],
      who: [{ n: 'Ella', t: 'Good morning! What would you like to drink?', m: 'working in a café' }, { n: 'the snowman', t: "It's lovely and cold in here. Please close the door!", m: 'sitting in the big fridge' }, { n: 'the penguin', t: "Help! I'm melting! Is there any ice for me?", m: 'too hot' }],
      odd: "I'm so sorry. The wool rolled away, and I ran after it.", h: "The fridge door was closed, so the snowman didn't hear her.",
      f: ['"I have some cold soup for you!" said Ella.', '"I have a letter from your mother!" said Ella.'],
      up: [T('the snowman', 'She says that', 'she / has / some cold soup / for you', 'I / have / for me'), T('the snowman', 'She says that', 'she / has / a letter / from your mother', 'I / have / from my mother')],
      r: ['"I want two carrots in my soup," said the snowman.', '"I miss my mother and my cold home," said the snowman.'],
      down: [T('Ella', 'He says that', 'he / wants / two carrots / in his soup', 'I / want / in my soup'), T('Ella', 'He says that', 'he / misses / his mother / and his cold home', 'I / miss / my mother')],
      z: ['The penguin jumped in, and they ate the soup together.', 'They took a photo by the sea and sent it to his mother.'] },
    B: { title: "The Snowman's Holiday", via: 'The penguin',
      l: ['It was the hottest day of the year, and Ella was working in a café by the sea.', 'A snowman, who was there on holiday, had moved into the big fridge.', 'Outside the fridge stood a penguin who was much too hot.'],
      who: [{ n: 'Ella', t: 'Are you ready to order, or do you need a minute?', m: 'working in a café' }, { n: 'the snowman', t: "It's perfect in here, but could you shut the door, please?", m: 'had moved into the big fridge' }, { n: 'the penguin', t: "I'm melting! Is there any room for me in there?", m: 'much too hot' }],
      odd: 'The wool rolled away, so I had to run after it. Sorry!', h: "The door was so thick that the snowman couldn't hear her.",
      f: ['"I have made some cold soup for you," said Ella.', '"I have found a letter from your mother," said Ella.'],
      up: [T('the snowman', 'She said that', 'she / had made / some cold soup / for you', 'I / have made / for me'), T('the snowman', 'She said that', 'she / had found / a letter / from your mother', 'I / have found / from my mother')],
      r: ['"I need two carrots for my soup," said the snowman.', '"I have not seen my mother for months," said the snowman.'],
      down: [T('Ella', 'He said that', 'he / needed / two carrots / for his soup', 'I / need / for my soup'), T('Ella', 'He said that', 'he / had not seen / his mother / for months', 'I / have not seen / my mother')],
      z: ['The penguin was invited in, and they shared the soup and both carrots.', 'They took a photo on the beach and sent it to her, with love from the fridge.'] } },
);

// ---------------------------------------------------------------- level 5: OWN DREAMS
// A dream is { band, hero, place, friend, gift }: four choices, so 81 different dreams in each band. Nine lines:
//   1 where (chosen)   2 NEXT   3 whom she meets (chosen)   4 LINK   5-7 ORDER: the knot comes   (TELL: what the knot says)   8 what to do (chosen)   9 NEXT
// and a tenth one that cannot be true, spun in between by the knot: the LOOSE thread. {N} {he} {He} {him} {his}: the dreamer.
// go: the words on the door. w: wrong lines as in level 1. lo: two lines that cannot be true, with the words of the chosen line that forbid them.
export const HEROES = [{ n: 'Ella', w: 'she her her' }, { n: 'Nico', w: 'he him his' }, { n: 'Mia', w: 'she her her' }];
export const DREAM = {
  A: {
    place: [
      { go: 'a town under the sea', l: 'That night, {N} dreamed of a town under the sea.', next: 'The buses were big green turtles, and they sang all day.', w: [['There was no water in the town, only sand.', 'under the sea'], ["{N} couldn't sleep, so {he} read a book.", 'dreamed'], ['The turtle was tired, so it stopped singing.', '?Which turtle?']],
        lo: [['The town stood high up in the mountains.', 'under the sea'], ['The town was in the middle of a dry desert.', 'under the sea']], end: 'In the morning, {N} found a wet shell in {his} bed.' },
      { go: 'a village on a cloud', l: 'That night, {N} dreamed of a village on a cloud.', next: 'The ground was very soft, so everybody jumped to work.', w: [['The village was deep under the ground.', 'on a cloud'], ['{N} was awake all night and had no dreams.', 'dreamed'], ['The driver gave the ticket back to {him}.', '?Which ticket?']],
        lo: [['The village was at the bottom of the sea.', 'on a cloud'], ['The village was in a deep, dark cave.', 'on a cloud']], end: 'In the morning, {N} found a little cloud in {his} bed.' },
      { go: 'a town made of cake', l: 'That night, {N} dreamed of a town made of cake.', next: 'The doors were biscuits, so {N} ate one.', w: [['All the houses there were made of stone.', 'made of cake'], ["{N} didn't sleep at all that night.", 'dreamed'], ['{N} gave the spoon back to the baker.', '?Which spoon?']],
        lo: [['Every house in the town was made of glass.', 'made of cake'], ['There was nothing to eat in the whole town.', 'made of cake']], end: 'In the morning, {N} found half a biscuit in {his} bed.' }],
    friend: [
      { go: 'a small dragon', n: 'the dragon', l: 'There {he} met a small dragon. It was afraid of the dark.', link: { s: "It was very dark there, ___ {N} wasn't afraid ___ {he} had a lamp.", o: ['but', 'because', 'so', 'or'], a: ['but', 'because'], m: ['very dark', 'had a lamp'] }, lo: [['The dragon loved the dark.', 'afraid of the dark'], ['The dragon was as big as a castle.', 'small dragon']] },
      { go: 'a tiny whale', n: 'the whale', l: "There {he} met a tiny whale. It couldn't swim.", link: { s: "It sat in {his} hat ___ it couldn't swim, ___ it wanted to see everything.", o: ['because', 'but', 'until', 'or'], a: ['because', 'but'], m: ["couldn't swim", 'wanted to see everything'] }, lo: [['The whale was the best swimmer in the world.', "couldn't swim"], ['The whale was as long as ten buses.', 'tiny whale']] },
      { go: 'an old robot', n: 'the robot', l: 'There {he} met an old robot. It knew only one song.', link: { s: 'The song was terrible, ___ {N} clapped ___ {he} liked the old robot.', o: ['but', 'because', 'so', 'or'], a: ['but', 'because'], m: ['terrible', 'liked the old robot'] }, lo: [['The robot knew a hundred songs.', 'only one song'], ['The robot was only one day old.', 'an old robot']] }],
    knot: [
      { l: ['Suddenly, a big grey knot rolled out of the night.', 'The knot ate all the colours, one after another.', '"Sorry about the colours!" said the knot. "I have no friends, and I am sad."'], need: ['Which knot?', 'Sorry? The colours are still there!'], q: 'I have no friends, and I am sad.', tell: ['It says that', 'it / has / no friends / and it is sad', 'I / have / and I am sad'] },
      { l: ['Then a big grey knot rolled in very quietly.', 'The knot ate all the colours for dinner.', '"Sorry, the colours tasted so good!" said the knot. "I want to play, but nobody likes me."'], need: ['Which knot?', 'Tasted good? The colours are still there!'], q: 'I want to play, but nobody likes me.', tell: ['It says that', 'it / wants / to play / but nobody likes it', 'I / want / but nobody likes me'] },
      { l: ['A strange sound came closer, and a big grey knot rolled in.', 'The knot opened its mouth, and all the colours flew in.', '"Sorry, the colours are in my stomach!" said the knot. "I feel cold, and I need a friend."'], need: ['Which knot?', 'In its stomach? The colours are still there!'], q: 'I feel cold, and I need a friend.', tell: ['It says that', 'it / feels / cold / and it needs a friend', 'I / feel / and I need a friend'] }],
    gift: [
      { go: 'give it a big hug', l: 'So {N} gave the knot a big, warm hug.', end: 'The hug was so warm that the knot opened like a flower.', w: [['{N} never touched the knot.', 'a big, warm hug'], ['The king said thank you and gave {him} a horse.', '?Which king?']], lo: [['Nobody ever touched the knot.', 'a big, warm hug'], ['{N} was afraid and never went near the knot.', 'a big, warm hug']] },
      { go: 'teach it to dance', l: 'So {N} taught the knot to dance.', end: 'The dance was so fast that the knot became a rainbow.', w: [['The knot learned nothing from {N}.', 'taught the knot to dance'], ['The doctor said that it was only a cold.', '?Which doctor?']], lo: [['The knot never learned to dance.', 'taught the knot to dance'], ['Nobody ever taught the knot to dance.', 'taught the knot to dance']] },
      { go: 'play football with it', l: 'So {N} played football with the knot.', end: 'The game was so funny that the knot laughed out all the colours.', w: [['The knot sat alone because nobody played with it.', 'played football with the knot'], ['The train was late, so they had to wait.', '?Which train?']], lo: [['Nobody ever played with the knot.', 'played football with the knot'], ["{N} didn't want to play with the knot.", 'played football with the knot']] }],
  },
  B: {
    place: [
      { go: 'a town under the sea', l: 'That night, {N} dreamed of a town which lay deep under the sea.', next: 'Its buses were giant turtles that sang while they were swimming.', w: [['{N} noticed that there was no water anywhere.', 'deep under the sea'], ["{N} complained that {he} had not slept at all.", 'dreamed'], ['The turtle explained why it had stopped singing.', '?Which turtle?']],
        lo: [['The town had been built high up in the mountains.', 'deep under the sea'], ['The town was hidden in the middle of a dry desert.', 'deep under the sea']], end: 'The next morning, {N} found a shell in {his} bed, and it was still wet.' },
      { go: 'a village on a cloud', l: 'That night, {N} dreamed of a village which had been built on a cloud.', next: 'The ground was so soft that people jumped to work instead of walking.', w: [['The village lay deep under the ground.', 'built on a cloud'], ['{N} was still awake when the sun came up.', 'dreamed'], ['The driver asked {him} where {he} had bought the ticket.', '?Which ticket?']],
        lo: [['The village lay at the bottom of the sea.', 'built on a cloud'], ['The village was hidden in a deep, dark cave.', 'built on a cloud']], end: 'The next morning, {N} found a little cloud in {his} bed, and it was snoring.' },
      { go: 'a town made of cake', l: 'That night, {N} dreamed of a town where every house was made of cake.', next: 'The doors were biscuits, and {he} had eaten three before anybody noticed.', w: [['The walls were built of stone, so they were very strong.', 'every house was made of cake'], ["{N} said that {he} had not closed {his} eyes all night.", 'dreamed'], ['The baker asked {him} to give the spoon back.', '?Which spoon?']],
        lo: [['Every house there had been built of glass.', 'every house was made of cake'], ['There was nothing to eat in the whole town.', 'every house was made of cake']], end: 'The next morning, {N} found half a biscuit in {his} bed.' }],
    friend: [
      { go: 'a small dragon', n: 'the dragon', l: 'There {he} met a small dragon that was afraid of the dark.', link: { s: "___ it was very dark there, {N} wasn't afraid ___ {he} had brought a lamp.", o: ['although', 'because', 'so', 'unless'], a: ['although', 'because'], m: ["wasn't afraid", 'had brought a lamp'] }, lo: [['The dragon loved nothing more than a dark night.', 'afraid of the dark'], ['The dragon was as big as a castle.', 'small dragon']] },
      { go: 'a tiny whale', n: 'the whale', l: 'There {he} met a tiny whale that had never learned to swim.', link: { s: "It had to stay in {his} hat ___ it couldn't swim, ___ it wanted to see everything.", o: ['because', 'but', 'unless', 'until'], a: ['because', 'but'], m: ["couldn't swim", 'wanted to see everything'] }, lo: [['The whale had won a lot of swimming races.', 'never learned to swim'], ['The whale was longer than ten buses.', 'tiny whale']] },
      { go: 'an old robot', n: 'the robot', l: 'There {he} met an old robot that knew only one song.', link: { s: '___ the song was terrible, {N} clapped ___ {he} liked the old robot.', o: ['although', 'because', 'so', 'unless'], a: ['although', 'because'], m: ['terrible', 'liked the old robot'] }, lo: [['The robot sang a different song every day.', 'only one song'], ['The robot had been built the day before.', 'an old robot']] }],
    knot: [
      { l: ['All of a sudden, a huge grey knot rolled out of the night.', 'The knot ate every colour until there was nothing left.', `"I'm sorry about the colours," said the knot. "I have never had a friend."`], need: ['Which knot?', 'Sorry? The colours are still there!'], q: 'I have never had a friend.', tell: ['It said that', 'it / had never had / a friend', 'I / have never had'] },
      { l: ['Just then, a huge grey knot rolled in without making a sound.', 'The knot had all the colours for dinner, even the gold of the stars.', '"Sorry, the colours tasted wonderful," said the knot. "I am tired of playing alone."'], need: ['Which knot?', 'Tasted wonderful? The colours are still there!'], q: 'I am tired of playing alone.', tell: ['It said that', 'it / was tired / of playing alone', 'I / am tired'] },
      { l: ['A strange sound came closer, and a huge grey knot rolled in.', 'The knot opened its mouth, and every colour disappeared inside.', '"Sorry, the colours are in my stomach," said the knot. "I am looking for a friend."'], need: ['Which knot?', 'In its stomach? The colours are still there!'], q: 'I am looking for a friend.', tell: ['It said that', 'it / was looking / for a friend', 'I / am looking'] }],
    gift: [
      { go: 'give it a big hug', l: 'Instead of running away, {N} gave the knot a warm hug.', end: 'The hug was so warm that the knot opened like an enormous flower.', w: [['{N} had never touched the knot.', 'a warm hug'], ['The king thanked {him} and offered {him} a horse.', '?Which king?']], lo: [['Nobody ever touched the knot.', 'a warm hug'], ['{N} was so afraid that {he} never went near the knot.', 'a warm hug']] },
      { go: 'teach it to dance', l: 'Instead of running away, {N} taught the knot to dance.', end: 'The dance was so wild that the knot turned into a rainbow.', w: [['The knot was sorry that {N} had taught it nothing.', 'taught the knot to dance'], ['The doctor explained that it was only a cold.', '?Which doctor?']], lo: [['The knot never learned to dance.', 'taught the knot to dance'], ['Nobody ever taught the knot to dance.', 'taught the knot to dance']] },
      { go: 'play football with it', l: 'Instead of running away, {N} played football with the knot.', end: 'The game was so funny that the knot laughed out every colour it had eaten.', w: [['The knot sat alone because nobody had played with it.', 'played football with the knot'], ['The train was late, so they had to wait.', '?Which train?']], lo: [['Nobody ever played with the knot.', 'played football with the knot'], ['{N} refused to play with the knot.', 'played football with the knot']] }],
  },
};
export const CHOICES = [{ key: 'hero', ask: 'Who is dreaming tonight?' }, { key: 'place', ask: 'Where does the dream begin?' }, { key: 'friend', ask: 'Who is waiting there?' }, { key: 'gift', ask: 'What can we do for the knot?' }];
/** The words of a line for the dreamer. */
export const told = (d, s) => { const h = HEROES[d.hero], [he, him, his] = h.w.split(' '); return s.replace(/\{(\w+)\}/g, (_, k) => ({ N: h.n, he, him, his, He: up(he) })[k]); };
const part = (d, key) => DREAM[d.band][key][d[key]];
/** The knot comes in three ways, another one in every visit, so the torn page and the message are not the same twice. */
export const KNOTS = 3, knotOf = (d) => DREAM[d.band].knot[d.knot || 0], nextKnot = (own) => (own.length ? ((openDream(own[own.length - 1]).knot || 0) + 1) % KNOTS : 0);
export const newDream = (grade, knot = 0) => ({ band: bandOf(grade), hero: -1, place: -1, friend: -1, gift: -1, knot, level: 5, plot: 'own' });
/** The line k (1-9) of a dream; line 10 is what happens in the morning (only in the film). */
export function dreamLine(d, k) { const D0 = DREAM[d.band]; return told(d, k === 1 ? part(d, 'place').l : k === 2 ? part(d, 'place').next : k === 3 ? part(d, 'friend').l : k === 4 ? filled(part(d, 'friend').link, part(d, 'friend').link.a) : k < 8 ? knotOf(d).l[k - 5] : k === 8 ? part(d, 'gift').l : k === 9 ? part(d, 'gift').end : part(d, 'place').end); }
export const dreamLines = (d) => Array.from({ length: 9 }, (_, i) => dreamLine(d, i + 1));
/** The stitches of level 5: eight points. */
const DREAM_STEPS = [{ kind: 'choose', what: 0 }, { kind: 'choose', what: 1 }, { kind: 'next', k: 2, pts: 1 }, { kind: 'choose', what: 2 }, { kind: 'link', k: 4, pts: 1 }, { kind: 'order', page: 5, pts: 2 }, { kind: 'tell', k: 7, pts: 1 }, { kind: 'choose', what: 3 }, { kind: 'next', k: 9, pts: 1 }, { kind: 'loose', pts: 2, skill: true }, { kind: 'film' }];
/** NEXT in a dream: after line 1 or line 8. The end of another choice talks about a hug (a dance, a game) nobody has told yet. */
export function makeDreamNext(d, k, rnd) {
  const p = part(d, k === 2 ? 'place' : 'gift'), w = p.w.map(([t, m]) => wrong([told(d, t), m])); if (k === 9) { const j = (d.gift + 1 + Math.floor(rnd() * 2) % 2) % 3; w.push(wrong([told(d, DREAM[d.band].gift[j].end), ['?Which hug?', '?Which dance?', '?Which game?'][j]])); }
  const right = dreamLine(d, k), options = mixed([{ t: right, ok: true }, ...w], rnd); return { kind: 'next', idea: 'next', options, a: options.findIndex((o) => o.ok), right };
}
export const makeDreamLink = (d, rnd) => { const k = part(d, 'friend').link; return makeLink({ ...k, s: told(d, k.s), m: k.m }, rnd); };
/** ORDER: the knot comes. The fourth scrap lies about her friend. d.lie: which of the two lies it was (the loose thread takes the other one). */
export function makeKnot(d, rnd) { const k = knotOf(d); d.lie = Math.floor(rnd() * 2) % 2; const [t, m] = part(d, 'friend').lo[d.lie]; return makeOrder({ l: k.l, need: k.need, odd: [told(d, t), m] }, 1, 0, true, rnd); }
export function makeDreamTell(d, rnd) { const k = knotOf(d), [s, w, x] = k.tell; return makeTell({ ...T(part(d, 'friend').n, s, w, x), quote: k.q, by: 'the knot', via: '' }, rnd); }
/** LOOSE: her nine lines and one that cannot be true. { lines, a: its place, mark: the words that forbid it, at: the line where they stand }. */
export function makeLoose(d, rnd) {
  const all = [...part(d, 'place').lo.map((x) => [x, 1, [2, 4, 5, 6, 7]]), [part(d, 'friend').lo[1 - (d.lie || 0)], 3, [4, 5, 6, 7]], [part(d, 'gift').lo[Math.floor(rnd() * 2) % 2], 8, [8, 9]]], [[t, mark], from, spots] = all[Math.floor(rnd() * all.length) % all.length], a = spots[Math.floor(rnd() * spots.length) % spots.length];
  const lines = dreamLines(d); lines.splice(a, 0, told(d, t)); return { kind: 'loose', idea: 'loose', lines, a, mark, at: from - 1, right: told(d, t) };
}
export const reasonLoose = (q, ok = false) => ({ line: `${ok ? 'Yes! It' : 'This line'} can't be true: ${q.id ? 'the story' : 'your dream'} says ${quote(q.mark)}.`, mark: q.mark });
/** The id of a dream ('A.0120': band, dreamer, place, friend, gift, and the way the knot came when it is not the first one), kept in the save under `own`. */
export const OWN_MAX = 12, dreamId = (d) => `${d.band}.${d.hero}${d.place}${d.friend}${d.gift}${d.knot || ''}`;
export const openDream = (id) => { const m = /^([AB])\.([012])([012])([012])([012])([12]?)$/.exec(id); return m ? { ...newDream(6, +m[6] || 0), band: m[1], hero: +m[2], place: +m[3], friend: +m[4], gift: +m[5] } : null; };
export const ownOf = (st) => [...new Set((st && Array.isArray(st.own) ? st.own : []).filter((x) => typeof x === 'string' && openDream(x)))].slice(-OWN_MAX);
export const addDream = (own, id) => [...own.filter((x) => x !== id), id].slice(-OWN_MAX);

// ---------------------------------------------------------------- WHO and TELL
/** WHO: three people and three bubbles (odd: a fourth one that nobody on the page can say). bubbles: [{ t, i: whose, or -1 }]. */
export function makeWho(s, odd, rnd) {
  const list = s.who.map((w, i) => ({ t: w.t, i })); if (odd) list.push({ t: s.odd, i: -1 }); let bubbles; do bubbles = mixed(list, rnd); while (bubbles.filter((x) => x.i >= 0).every((x, k) => x.i === k));
  return { kind: 'who', idea: 'who', bubbles, who: s.who, n: s.who.length, odd: odd ? s.odd : '', right: s.who.map((w) => w.t) };
}
/** picks[k]: the bubble of person k. */
export function judgeWho(q, picks) { const at = picks.findIndex((p, k) => q.bubbles[p].i !== k); return at < 0 ? { ok: true, at: -1, line: '', mark: '' } : { ok: false, at, line: `Look at ${q.who[at].n} again: ${quote(q.who[at].m)}.`, mark: q.who[at].m }; }
/** TELL: build the message out of tiles. m: { quote: what was said, by, via, to, s, w, x }. */
export function makeTell(m, rnd) {
  let words; do words = mixed([...m.w.map((t) => ({ t })), ...m.x.map((t) => ({ t, me: true }))], rnd); while (m.w.every((t, i) => words[i].t === t));
  return { kind: 'tell', idea: 'tell', s: m.s, words: words.map((x) => x.t), own: words.filter((x) => x.me).map((x) => x.t), a: m.w, n: m.w.length, quote: m.quote, by: m.by, via: m.via, to: m.to, right: `${m.s} ${m.w.join(' ')}.` };
}
/** The message the child has built: right in the usual order, or with the last part ("under that cloud") in front, which is good English, too. */
export const rightTell = (q, words) => { const s = words.join('|'), last = q.a[q.n - 1]; return s === q.a.join('|') || (/^(on|in|under|behind|for|as|from) /.test(last) && s === [last, ...q.a.slice(0, -1)].join('|')); };
const between = (s) => { const i = s.indexOf('"'); return s.slice(i + 1, s.indexOf('"', i + 1)).replace(/,$/, '.'); };
/** The two messages of a story: 'up' (what the hero said, for the one who cannot hear) and 'down' (the answer). */
export const makeMessage = (s, way, br, rnd) => makeTell({ ...s[way][br], quote: between(way === 'up' ? s.f[br] : s.r[br]), by: way === 'up' ? s.who[0].n : s.who.find((w) => w.n === s.up[br].to).n, via: s.via }, rnd);
/** Why a message is wrong: a word that belongs to the speaker, or the order. */
export function reasonTell(q, words) {      // words: a wrong message
  const i = words.findIndex((w, k) => w !== q.a[k]), own = words.slice(Math.max(0, i)).find((w) => q.own.includes(w));
  if (!own) return { line: `Not in this order. Read it again: ${quote(q.quote)}`, mark: q.quote.replace(/[.!?]$/, '') };
  const me = /\b(I|my|me)\b/.exec(own), who = q.via ? q.via[0].toLowerCase() + q.via.slice(1) : 'you';
  if (me && !` ${q.quote} `.toLowerCase().includes(` ${own.toLowerCase()}`)) return { line: `${up(who)} ${q.via ? 'is' : 'are'} talking now, so ${quote(me[1])} is about ${who}!`, mark: own };      // a word the speaker did not even say
  if (me) return { line: `${quote(up(own))} is what ${q.by} says, but ${q.via ? q.via[0].toLowerCase() + q.via.slice(1) + ' is' : 'you are'} talking now!`, mark: own };
  return { line: / said /.test(` ${q.s} `) ? `After "said", ${quote(own)} has to change, too!` : `${quote(up(own))} goes with "I". After ${quote(q.a[0])}, it has to change!`, mark: own };
}

// ---------------------------------------------------------------- the judge
const NOT_YET = " It isn't in the story yet.";
const ask = (q) => (/\?$/.test(q) ? q + NOT_YET : q);
const quote = (s) => `"${s}"`;
/** Why a line does not fit: { line: one sentence, mark: the words on the page that decide it ('' when something is missing) }. */
export const reasonLine = (o) => (o.need ? { line: ask(o.need), mark: '' } : o.other ? { line: 'That is the story behind the other door!', mark: o.mark } : { line: `But the page says: ${quote(o.mark)}.`, mark: o.mark });
/** What a joining word does, for the line after a mistake. */
export const LINKS = { because: 'gives the reason', since: 'gives the reason here', so: 'brings the result', therefore: 'brings the result', but: 'brings a surprise', however: 'brings a surprise', although: 'comes before a surprise', until: 'tells us when it stopped' };
export const reasonLink = (q, words) => { const i = words.findIndex((w, k) => w !== q.a[k]), k = i < 0 ? 0 : i, w = q.a[k]; return { line: `${quote(up(w))} ${LINKS[w]}.`, mark: q.m[Math.min(k, q.m.length - 1)] }; };
export const reasonEnd = (q) => ({ line: `${quote(up(q.word))} ${LINKS[q.word]}.`, mark: q.options.find((o) => o.mark).mark });
/** The scraps in the order the child put them (indices into q.scraps): { ok, at: the first one that is wrong, line, mark }. */
export function judgeOrder(q, picks) {
  const at = picks.findIndex((p, k) => q.scraps[p].i !== k); if (at < 0 && picks.length === q.n) return { ok: true, at: -1, line: '', mark: '' };
  const x = q.scraps[picks[at < 0 ? 0 : at]]; if (x.i >= 0 && !x.need) return { ok: false, at, line: 'This line begins the page!', mark: '' };
  return { ok: false, at, ...reasonLine(x) };
}
/** The words the helper underlines: on the page, and in the scraps. Never the answer itself. */
export function helpMarks(q) {
  if (q.kind === 'who') return q.who.map((w) => w.m); if (q.kind === 'tell') return q.own.filter((w) => !q.own.some((v) => v !== w && ` ${v} `.includes(` ${w} `))); if (q.kind === 'loose') return [q.mark];
  if (q.kind === 'next') return q.options.filter((o) => o.mark && !o.other).map((o) => o.mark); if (q.kind === 'link' || q.kind === 'end') return q.m || [q.options.find((o) => o.mark).mark];
  return q.scraps.flatMap((x) => { const m = /^Which ((?:new )?\w+)\?$/.exec(x.need || ''); return m ? [`the ${m[1]}`] : /^Empty/.test(x.need || '') ? ['stayed empty'] : /^Still/.test(x.need || '') ? ['still sand'] : /roof/.test(x.need || '') ? ['above the roof'] : /whose hand/.test(x.need || '') ? ['her hand'] : /last button/.test(x.need || '') ? ['the last button'] : []; });
}
// ---------------------------------------------------------------- the Dream Book
/** An ending: 'train.A.0'. The book keeps the last 30 different ones, the oldest first. */
export const endingId = (s, br) => `${s.id}.${br}`;
export const bookOf = (st) => [...new Set((st && Array.isArray(st.book) ? st.book : []).filter((x) => typeof x === 'string' && openEnding(x)))].slice(-BOOK_MAX);
export const addEnding = (book, id) => [...book.filter((x) => x !== id), id].slice(-BOOK_MAX);
/** { s, br } of an id of the book, or null. */
export function openEnding(id) { const m = /^(\w+)\.([AB])\.([01])$/.exec(id), p = m && PLOTS.find((x) => x.id === m[1]); return p ? { s: storyOf(p, m[2]), br: +m[3] } : null; }
/** How many endings a child of this grade can find. */
export const ENDINGS = PLOTS.length * 2;

const listed = (a) => a.map((x, i) => `     ${i + 1}) ${x}`).join('\n');
const askWho = (id, head, q) => ({ id, ask: `${head}\n   Who says what? (${q.who.map((w) => w.n).join(' / ')})${q.odd ? ' One line is left over.' : ''}\n${listed(q.bubbles.map((b) => b.t))}`, answer: q.who.map((w, k) => `${w.n} ${q.bubbles.findIndex((b) => b.i === k) + 1}`).join(', ') });
const askTell = (id, head, q) => ({ id, ask: `${head}\n   ${q.via || 'You'} tell(s) ${q.to}: "${q.s} …"   use ${q.n} of these:\n     ${q.words.join(' | ')}`, answer: q.right });
/** Ten whole dreams for a second reader: the lines the dreamer chose are marked with a star. */
function sampleDreams(grade, rnd) {
  const out = [], one = (a) => Math.floor(rnd() * a) % a;
  for (let i = 0; i < 9; i++) {
    const d = { ...newDream(grade, (i + 1) % KNOTS), hero: i % 3, place: one(3), friend: (i + Math.floor(i / 3)) % 3, gift: one(3) }, id = dreamId(d), L = dreamLines(d), pick = (q, k, page) => out.push({ id: `${id}.next${k}`, ask: `Page: ${page}\n   Which one goes on?\n${listed(q.options.map((o) => o.t))}`, answer: String(q.a + 1) });
    pick(makeDreamNext(d, 2, rnd), 2, L[0]); const k = makeDreamLink(d, rnd); out.push({ id: `${id}.link`, ask: `Page: ${L[2]}\n   ${k.s}\n     ${k.words.join(' / ')}`, answer: k.a.join(' … ') });
    const o = makeKnot(d, rnd); out.push({ id: `${id}.order`, ask: `Page: ${L[2]}\n   Choose 3 and put them in order:\n${listed(o.scraps.map((x) => x.t))}`, answer: [0, 1, 2].map((v) => o.scraps.findIndex((x) => x.i === v) + 1).join(' ') });
    out.push(askTell(`${id}.tell`, `Page: ${L[6]}`, makeDreamTell(d, rnd))); pick(makeDreamNext(d, 9, rnd), 9, L[7]);
    const z = makeLoose(d, rnd); out.push({ id: `${id}.loose`, ask: `Her dream, and one line that cannot be true in it. (She chose: ${part(d, 'place').go}, ${part(d, 'friend').go}, ${part(d, 'gift').go}.)\n${listed(z.lines)}`, answer: String(z.a + 1) });
  }
  return out;
}

/** For tests/deep_print.mjs: every stitch of the level as somebody else would solve it. */
export function sample(level, grade, rnd) {
  const out = []; if (level === 5) return sampleDreams(grade, rnd);
  for (const s of storiesOf(level, grade)) for (const br of [0, 1]) {
    let page = s.l.slice(0, given(level));
    for (const st of stepsOf(level, br)) {
      const id = `${s.id}.${br}.${st.kind}${st.k || st.page || ''}`, head = `"${s.title}"\n   Page: ${page.join(' ') || '(torn)'}`;
      if (st.kind === 'who') { const q = makeWho(s, st.odd, rnd); out.push(askWho(id, head, q)); continue; } if (st.kind === 'tell') { const q = makeMessage(s, st.way, br, rnd); out.push(askTell(id, st.way === 'up' ? `${head} ${s.h}` : `${head} ${s.r[br]}`, q)); continue; }
      if (st.kind === 'fork') { page = level !== 3 ? [s.f[br]] : [forkLine(s, br, false) + ' …']; continue; }
      if (br && (st.k < 3 || (st.page === 1 && level !== 2))) { page.push(level === 3 ? filled(s['k' + st.k], s['k' + st.k].a) : s.l[st.k]); continue; }      // the same as behind the first door
      if (st.kind === 'next' || st.kind === 'end') { const q = st.kind === 'next' ? makeNext(s, st.k, br, rnd) : makeEnd(s, br, rnd); out.push({ id, ask: `${head}\n   Which one goes on?\n${q.options.map((o, i) => `     ${i + 1}) ${o.t}`).join('\n')}`, answer: String(q.a + 1) }); if (st.kind === 'end') page = [q.right]; else page.push(q.right); }
      else if (st.kind === 'order') { const q = makeOrder(s, st.page, br, st.odd, rnd); out.push({ id, ask: `${head}\n   Choose ${q.n} and put them in order:\n${q.scraps.map((x, i) => `     ${i + 1}) ${x.t}`).join('\n')}`, answer: Array.from({ length: q.n }, (_, k) => q.scraps.findIndex((x) => x.i === k) + 1).join(' ') }); page.push(...q.right); }
      else { const q = makeLink(st.k < 3 ? s['k' + st.k] : s.z[br], rnd); out.push({ id, ask: `${head}\n   ${q.s}\n     ${q.words.join(' / ')}`, answer: q.a.join(' … ') }); page.push(q.right); }
    }
  }
  return out;
}
/** The single stitches, for the same second reader. */
export const sampleMinis = (rnd) => Object.keys(MINIS).flatMap((kind) => MINIS[kind].map((m) => { const q = makeMini(kind, rnd, MINIS[kind].filter((x) => x !== m).map((x) => x.id)); return { id: m.id, ask: kind === 'next' ? `Page: ${q.page[0]}\n   Which one goes on?\n${q.options.map((o, i) => `     ${i + 1}) ${o.t}`).join('\n')}` : kind === 'order' ? `Put them in order:\n${q.scraps.map((x, i) => `     ${i + 1}) ${x.t}`).join('\n')}` : kind === 'who' ? askWho('', q.page[0], q).ask : kind === 'tell' ? askTell('', q.page[0], q).ask : kind === 'loose' ? `Which line cannot be true?\n${listed(q.lines)}` : `${q.s}\n     ${q.words.join(' / ')}`, answer: kind === 'next' ? String(q.a + 1) : kind === 'order' ? [0, 1, 2].map((k) => q.scraps.findIndex((x) => x.i === k) + 1).join(' ') : kind === 'who' ? askWho('', '', q).answer : kind === 'tell' ? q.right : kind === 'loose' ? String(q.a + 1) : q.a.join(' ') }; }));
