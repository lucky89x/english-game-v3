// (22/12, turn 141) Dream Weaver, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.7), levels 1-3: the stories, the stitches and the judge.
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
// Eight points in a visit. Every plot is written twice: band A for grades 6-7, band B for 8-9 (reported speech, relative clauses, although).
// HOW A WRONG LINE IS WRITTEN: [text, mark]. mark = the words on the open page that make it impossible; '?Which key?' = it talks about something
// nobody has told yet. A line of the other door needs no mark: the fork line itself is the proof.
export const TITLE = 'Dream Weaver', POINTS = 8, NEED = 6, STORIES = 2, BOOK_MAX = 30;
export const LEVELS = [
  { en: 'Two doors', vi: 'Hai cánh cửa', goal: 'Được 6 trên 8 điểm', clean: 'Đúng cả 8 câu', skill: 'Nhớ đúng cánh cửa đã chọn, cả 2 truyện',
    idea: { en: 'You choose the door. Then the story must stay behind that door!', vi: 'Con chọn cửa nào thì đoạn sau phải đúng với cửa đó. Đọc kỹ trang sách nhé!' } },
  { en: 'Torn pages', vi: 'Trang sách bị rách', goal: 'Được 6 trên 8 điểm', clean: 'Cả 4 trang đúng ngay lần đầu', skill: 'Gỡ đúng 2 trang bị lẫn ngay lần đầu',
    idea: { en: 'The page is in pieces. Which key? Look for the line that tells you first!', vi: 'Trang bị rách. Thấy "the key" thì phải tìm câu nói về chìa khoá đó TRƯỚC đã.' } },
  { en: 'Joining threads', vi: 'Nối những sợi chỉ', goal: 'Được 6 trên 8 điểm', clean: 'Đúng cả 8 mối nối', skill: 'Đúng cả 2 câu có hai chỗ trống',
    idea: { en: '"So" brings a result, but "but" brings a surprise. Choose your word!', vi: '"So" dẫn tới kết quả, "but" dẫn tới điều bất ngờ. Con chọn từ nào thì truyện đi theo từ đó.' } },
];
export const HELPER = { en: 'I will underline the important words on the page.', vi: 'Bà Nell gạch chân những chữ quan trọng trên trang sách. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'ticket:vé|biscuit:bánh quy|dived:lặn xuống, lao xuống|knocked:gõ (cửa)|explained:giải thích|disappointed:thất vọng|apologised:xin lỗi|bored:buồn chán|replied:trả lời|handsome:đẹp trai|strawberries:những quả dâu tây|tongues:những cái lưỡi|museum:viện bảo tàng|mummies:những xác ướp|mummy:xác ướp|stood:đứng|fog:sương mù|ran:chạy|concert:buổi hoà nhạc|jungle:rừng rậm|thirteen:mười ba|paintings:những bức tranh|bicycle:xe đạp|seemed:có vẻ|belonged:thuộc về|glove:găng tay|sale:sự bán hàng (for sale: để bán)|frightened:sợ hãi|knees:đầu gối|weighed:cân nặng|extremely:vô cùng|clever:thông minh|invented:phát minh ra|anybody\'s:của bất cứ ai|anybody:bất cứ ai|classmates:các bạn cùng lớp|brilliant:rất giỏi|ashamed:xấu hổ|pushed:đẩy|mud:bùn|lunchtime:giờ ăn trưa|grew:lớn lên, mọc lên|threads:những sợi chỉ|torn:bị rách|stitch:mũi khâu|knot:nút thắt';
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
export const forkLine = (s, br, end = true) => (s.level < 3 ? s.f[br] : `${s.f[0]} ${s.f[1 + br]}${end ? ' ' + s.e[br] : ''}`);
/** All lines of a finished story behind door br: 6 lines (level 3: 5, the fork and its end are one). */
export const whole = (s, br) => (s.level < 3 ? [...s.l, s.f[br], s.e[br], s.z[br]] : [s.l[0], filled(s.k1, s.k1.a), filled(s.k2, s.k2.a), forkLine(s, br), filled(s.z[br], s.z[br].a)]);
/** The stitches of a story, in the order of the visit. pts: how many of the 8 points; none for the fork. nth: 0 or 1, the second story is a
 *  little harder (level 2: a fourth scrap that lies). */
export const stepsOf = (level, nth = 0) => (level === 1 ? [{ kind: 'next', k: 1, pts: 1 }, { kind: 'next', k: 2, pts: 1 }, { kind: 'fork' }, { kind: 'next', k: 4, pts: 1, skill: true }, { kind: 'next', k: 5, pts: 1 }]
  : level === 2 ? [{ kind: 'order', page: 1, odd: nth > 0, pts: 2 }, { kind: 'fork' }, { kind: 'order', page: 2, pts: 2, skill: true }]
    : [{ kind: 'link', k: 1, pts: 1 }, { kind: 'link', k: 2, pts: 1, skill: true }, { kind: 'fork' }, { kind: 'end', k: 3, pts: 1 }, { kind: 'link', k: 4, pts: 1 }]);
/** A line that is given for nothing at the beginning: the first one, except on a page that is torn from the top. */
export const given = (level) => (level === 2 ? 0 : 1);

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
export function makeMini(kind, rnd, not = []) {
  const all = MINIS[kind], free = all.filter((m) => !not.includes(m.id)), m = mixed(free.length ? free : all, rnd)[0];
  if (kind === 'next') { const options = mixed([{ t: m.r, ok: true }, ...m.w.map(wrong)], rnd); return { kind, idea: kind, id: m.id, page: [m.s], options, a: options.findIndex((o) => o.ok), right: m.r }; }
  if (kind === 'order') { let scraps; do scraps = mixed(m.l.map((t, i) => ({ t, i, need: i ? m.need[i - 1] : '' })), rnd); while (scraps.every((x, k) => x.i === k)); return { kind, idea: kind, id: m.id, page: [], scraps, n: 3, right: m.l }; }
  return { ...makeLink(m, rnd), id: m.id, page: [] };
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

/** For tests/deep_print.mjs: every stitch of the level as somebody else would solve it. */
export function sample(level, grade, rnd) {
  const out = [];
  for (const s of storiesOf(level, grade)) for (const br of [0, 1]) {
    let page = given(level) ? [s.l[0]] : [];
    for (const st of stepsOf(level, br)) {
      const id = `${s.id}.${br}.${st.kind}${st.k || st.page || ''}`, head = `"${s.title}"\n   Page: ${page.join(' ') || '(torn)'}`;
      if (st.kind === 'fork') { page = level < 3 ? [s.f[br]] : [forkLine(s, br, false) + ' …']; continue; }
      if (br && (st.k < 3 || (st.page === 1 && level !== 2))) { page.push(level === 3 ? filled(s['k' + st.k], s['k' + st.k].a) : s.l[st.k]); continue; }      // the same as behind the first door
      if (st.kind === 'next' || st.kind === 'end') { const q = st.kind === 'next' ? makeNext(s, st.k, br, rnd) : makeEnd(s, br, rnd); out.push({ id, ask: `${head}\n   Which one goes on?\n${q.options.map((o, i) => `     ${i + 1}) ${o.t}`).join('\n')}`, answer: String(q.a + 1) }); if (st.kind === 'end') page = [q.right]; else page.push(q.right); }
      else if (st.kind === 'order') { const q = makeOrder(s, st.page, br, st.odd, rnd); out.push({ id, ask: `${head}\n   Choose ${q.n} and put them in order:\n${q.scraps.map((x, i) => `     ${i + 1}) ${x.t}`).join('\n')}`, answer: Array.from({ length: q.n }, (_, k) => q.scraps.findIndex((x) => x.i === k) + 1).join(' ') }); page.push(...q.right); }
      else { const q = makeLink(st.k < 3 ? s['k' + st.k] : s.z[br], rnd); out.push({ id, ask: `${head}\n   ${q.s}\n     ${q.words.join(' / ')}`, answer: q.a.join(' … ') }); page.push(q.right); }
    }
  }
  return out;
}
/** The single stitches, for the same second reader. */
export const sampleMinis = (rnd) => Object.keys(MINIS).flatMap((kind) => MINIS[kind].map((m) => { const q = makeMini(kind, rnd, MINIS[kind].filter((x) => x !== m).map((x) => x.id)); return { id: m.id, ask: kind === 'next' ? `Page: ${q.page[0]}\n   Which one goes on?\n${q.options.map((o, i) => `     ${i + 1}) ${o.t}`).join('\n')}` : kind === 'order' ? `Put them in order:\n${q.scraps.map((x, i) => `     ${i + 1}) ${x.t}`).join('\n')}` : `${q.s}\n     ${q.words.join(' / ')}`, answer: kind === 'next' ? String(q.a + 1) : kind === 'order' ? [0, 1, 2].map((k) => q.scraps.findIndex((x) => x.i === k) + 1).join(' ') : q.a.join(' ') }; }));
