// (02/12, review step 4.5: "something new to wait for") Mai reads ONE page of a story every day, and asks one question about it;
// and at the weekend the Word Fair pays every act of learning one and a half times. Pure data and rules. The story is original.
// A page: easy lines (grades 6-7) and hard lines (grades 8-9) telling the same thing, one or two talk pages each, and one question whose
// FIRST option is the right one (the game shuffles them) and holds for both levels.
const P = (easy, hard, q, right, wrong1, wrong2) => ({ easy, hard, ask: { q, options: [right, wrong1, wrong2] } });
export const STORY = {
  title: 'Nori and the Paper Boat', vi: 'Nori và chiếc thuyền giấy',
  pages: [
    P(['Nori lives in a small house by the river. One morning she finds a paper boat in the water. There is a letter inside it.'],
      ['Nori lives in a small house beside a wide river. One morning, while she is washing her face, she notices a paper boat floating past.', 'When she picks it up, she finds a letter folded inside.'],
      'What does Nori find in the water?', 'A paper boat', 'A fish', 'A hat'),
    P(['The letter says: "Hello! I am lonely. Please write to me." There is no name on it. Nori wants to find the writer.'],
      ['The letter says, "Hello! I am lonely here. If you find this boat, please write to me."', 'Nobody has signed it, so Nori decides to find out who wrote it.'],
      'What is missing from the letter?', 'A name', 'A stamp', 'A picture'),
    P(['Nori walks along the river. She meets an old fisherman. "The boats come from the east," he says.'],
      ['Nori follows the river and meets an old fisherman who is mending his net.', '"I see paper boats every week," he tells her. "They always come from the east."'],
      'Where do the boats come from?', 'From the east', 'From the west', 'From the village'),
    P(['Nori comes to a bridge. A goat is standing on it. It will not move! Nori gives it an apple, and the goat walks away.'],
      ['Soon Nori reaches a narrow bridge, but a goat is standing in the middle and will not move.', 'She offers it the apple from her bag, and the goat happily follows the apple off the bridge.'],
      'What does Nori give the goat?', 'An apple', 'A carrot', 'Her letter'),
    P(['In the afternoon the sky is dark. It rains hard. Nori runs to a small shop and waits there.'],
      ['By the afternoon the sky has turned dark, and it begins to rain heavily.', 'Nori runs to a small shop, where the shopkeeper lets her wait until the storm is over.'],
      'Why does Nori run to the shop?', 'Because it rains hard', 'Because she is hungry', 'Because the goat follows her'),
    P(['The shopkeeper gives Nori some hot tea. "There is a lighthouse on the lake where the river begins," she says. "A boy lives near it."'],
      ['The shopkeeper gives Nori a cup of hot tea. "If you follow the river up to the lake, you will see a lighthouse," she says.', '"A boy lives near it with his grandfather."'],
      'What is on the lake?', 'A lighthouse', 'A school', 'A market'),
    P(['The rain stops. Nori walks faster than before. In the evening she can see a wide blue lake.'],
      ['As soon as the rain stops, Nori sets off again, walking faster than before.', 'By the evening she can see something wide and blue between the trees, and she knows that the lake is near.'],
      'What is near in the evening?', 'The lake', 'The shop', 'The bridge'),
    P(['Nori sleeps in a boat house. In the morning she sees the lighthouse. It is taller than every tree.'],
      ['That night Nori sleeps in an empty boat house.', 'When she wakes up, she can see the lighthouse far away: it is taller than any tree she has ever seen.'],
      'Where does Nori sleep?', 'In a boat house', 'In the lighthouse', 'Under a tree'),
    P(['The lighthouse is on a little island. Nori cannot swim there. She must find a boat.'],
      ['The lighthouse stands on a little island, and the water around it is too deep and too cold for swimming.', 'Nori will have to find a boat.'],
      'What must Nori find?', 'A boat', 'A bridge', 'A map'),
    P(['The old fisherman is by the water! "I will take you," he says. They row to the island together.'],
      ['To her surprise, the old fisherman from the river is waiting by the water.', '"I thought you might need some help," he says, and they row across to the island together.'],
      'Who takes Nori to the island?', 'The old fisherman', 'The shopkeeper', 'The goat'),
    P(['A boy is sitting by the lighthouse. He is folding a paper boat. "Are you the writer?" Nori asks.'],
      ['Beside the lighthouse, a boy is sitting on a rock, folding a sheet of paper into a boat.', '"Excuse me," says Nori, holding up the letter. "Did you write this?"'],
      'What is the boy doing?', 'Folding a paper boat', 'Reading a book', 'Catching fish'),
    P(['"Yes!" says the boy. "My name is Tam. I live here with my grandfather. There are no children on this island."'],
      ['"Yes, I did!" says the boy. "My name is Tam. I live here with my grandfather, who looks after the lighthouse."', '"There are no other children on the island."'],
      'Who does Tam live with?', 'His grandfather', 'His sister', 'The fisherman'),
    P(['Nori and Tam play all day. They make ten paper boats. "Now you have a friend," says Nori.'],
      ['Nori and Tam spend the whole day playing on the rocks and making paper boats, ten of them altogether.', '"You do not need to feel lonely any more," says Nori. "Now you have a friend."'],
      'How many paper boats do they make?', 'Ten', 'Two', 'Twelve'),
    P(['Nori goes home the next day. Every week a paper boat comes down the river. And every week Nori writes back.'],
      ['The next day Nori goes home with the fisherman.', 'Since then, a paper boat has come down the river every week, and every week Nori has written back to her friend.'],
      'What does Nori do every week?', 'She writes back', 'She goes to the island', 'She makes tea'),
  ],
};
/** (04/12) The second story, read when the first one is over. Original. */
export const STORY2 = {
  title: 'Pepper and the Lighthouse', vi: 'Mèo Pepper và ngọn hải đăng',
  pages: [
    P(['Pepper is a grey cat. She lives in a lighthouse by the sea with an old man called Grandpa Lo. Every night, he turns on the big lamp for the ships.'],
      ['Pepper is a small grey cat who lives in a tall lighthouse by the sea with an old keeper called Grandpa Lo.', 'Every night, when the sun goes down, Grandpa Lo climbs to the top and turns on the big lamp, so the ships can see the rocks.'],
      'Where does Pepper live?', 'In a lighthouse', 'In a bakery', 'On a farm'),
    P(['One evening, Grandpa Lo has a bad cold. He cannot climb the stairs. "Pepper," he says, "the ships need the light tonight."'],
      ['One windy evening, Grandpa Lo has such a bad cold that he cannot get out of bed, let alone climb the stairs.', '"Pepper," he whispers, "a ship is coming tonight, and it will need our light."'],
      'Why can Grandpa Lo not climb the stairs?', 'He has a bad cold', 'He has lost his key', 'He is too busy'),
    P(['Pepper runs up the stairs. There are one hundred steps! At the top, she sees the lamp. It needs oil, but the oil is in the shed by the beach.'],
      ['Pepper runs up all one hundred steps to the top of the lighthouse.', 'The lamp is there, but it is empty: it needs oil, and the oil is kept in the old shed down by the beach.'],
      'Where is the oil?', 'In the shed by the beach', 'At the top of the lighthouse', 'In the kitchen'),
    P(['Pepper runs down to the shed, but the door is closed. A seagull called Flap is sitting on the roof. "I can open it with my beak," he says.'],
      ['Pepper hurries down to the shed, but the door is shut and she cannot reach the handle.', 'A seagull called Flap is sitting on the roof. "Leave it to me," he says. "I can open it with my beak."'],
      'Who helps Pepper open the door?', 'A seagull', 'A crab', 'A dog'),
    P(['Inside the shed, there is a big can of oil. But it is too heavy for a small cat, and Flap is too small too. "We need someone strong," says Pepper.'],
      ['Inside the shed, they find a big can of oil, but it is far too heavy for a small cat to move.', 'Flap tries to lift it too, but he cannot. "We need someone much stronger than us," says Pepper.'],
      'What is the problem?', 'The oil can is too heavy', 'The shed is too dark', 'The oil can is empty'),
    P(['On the beach, they meet Shell, an old turtle. She is slow, but she is very strong. She carries the can on her back.'],
      ['On the beach, they meet Shell, an old turtle who has lived by the sea for a hundred years.', 'She is very slow, but she is also very strong, and she agrees to carry the can on her back.'],
      'Who carries the oil can?', 'An old turtle', 'The seagull', 'Grandpa Lo'),
    P(['The turtle walks very slowly, and the sun is going down. Far away, Pepper can see a ship. It is coming towards the rocks!'],
      ['The turtle walks very slowly, and the sun is already going down behind the hills.', 'Far away on the dark water, Pepper can see the lights of a ship coming towards the rocks.'],
      'What can Pepper see far away?', 'A ship', 'A storm', 'A whale'),
    P(['The wind gets stronger, and it starts to rain. The path is wet and slippery. Pepper walks in front and shows the way.'],
      ['The wind gets stronger, and soon it is raining hard. The path up the hill becomes wet and slippery.', 'Pepper walks in front with her bright eyes and shows the others the safest way.'],
      'What is the weather like now?', 'Windy and rainy', 'Hot and sunny', 'Cold and snowy'),
    P(['At last, they reach the lighthouse. But now the can must go up one hundred steps! Flap has an idea: "Let us use the rope and the basket."'],
      ['At last, they reach the lighthouse, but now the heavy can must go up one hundred steps.', 'Flap has an idea. "Look, there is an old rope and a basket by the door. Let us use them!"'],
      'What does Flap want to use?', 'The rope and the basket', 'A ladder', 'A boat'),
    P(['Shell puts the can in the basket. Flap flies to the top with the end of the rope. Pepper and Shell pull together, and the basket goes up and up.'],
      ['Shell puts the can in the basket, and Flap flies up to the top window with the end of the rope.', 'Then Pepper and Shell pull as hard as they can, and slowly the basket goes up and up.'],
      'Who flies to the top with the rope?', 'Flap', 'Pepper', 'Shell'),
    P(['Pepper climbs the steps and pours the oil into the lamp. But how can she light it? Grandpa Lo always uses matches, and cats cannot use matches.'],
      ['Pepper climbs the steps again and carefully pours the oil into the lamp.', 'But how can she light it? Grandpa Lo always uses matches, and a cat cannot strike a match.'],
      'What does Grandpa Lo always use to light the lamp?', 'Matches', 'A torch', 'A candle'),
    P(['Then they hear slow steps. It is Grandpa Lo! He is coughing, but he has the matches. He lights the lamp, and the light shines over the sea.'],
      ['Just then, they hear slow steps on the stairs. It is Grandpa Lo, coughing, with the matches in his hand.', 'He lights the lamp, and a bright light shines far out over the stormy sea.'],
      'Who lights the lamp?', 'Grandpa Lo', 'Pepper', 'Flap'),
    P(['The ship sees the light and turns away from the rocks. The sailors wave and blow the horn three times. It means "Thank you!"'],
      ['The ship sees the light just in time and turns away from the rocks.', 'The sailors wave from the deck and blow the horn three times, which means "Thank you!"'],
      'How many times do the sailors blow the horn?', 'Three times', 'Once', 'Ten times'),
    P(['The next morning, Grandpa Lo makes breakfast for everyone: fish for Pepper and Flap, and lettuce for Shell. "You are the best keepers," he says.'],
      ['The next morning, Grandpa Lo feels better and makes a big breakfast: fish for Pepper and Flap, and fresh lettuce for Shell.', '"You three are the best lighthouse keepers I have ever known," he says with a smile.'],
      'What does Shell eat for breakfast?', 'Lettuce', 'Fish', 'Bread'),
  ],
};
/** (04/12, turn 95) The third story: the Mid-Autumn Festival, written for this game. */
export const STORY3 = {
  title: 'Momo and the Moon Cakes', vi: 'Thỏ Momo và những chiếc bánh trung thu',
  pages: [
    P(['Momo is a little white rabbit. She lives in a village in the forest. Tomorrow is the Mid-Autumn Festival, and everyone is getting ready.'],
      ['Momo is a little white rabbit who lives in a quiet village in the middle of the forest.', 'Tomorrow is the Mid-Autumn Festival, and all the animals are busy getting ready for the big night.'],
      'What festival is tomorrow?', 'The Mid-Autumn Festival', 'A birthday party', 'A football match'),
    P(['Grandma Bunny makes moon cakes every year. But this year her arm hurts. "Momo, can you make the cakes for the party?" she asks.'],
      ['Every year, Grandma Bunny makes the moon cakes for the festival party.', 'But this year her arm hurts. "Momo, dear," she says, "can you make the cakes for everyone?"'],
      'Why can Grandma not make the cakes?', 'Her arm hurts', 'She is on holiday', 'She has no oven'),
    P(['Momo opens the cupboard. There is sugar, there are eggs, and there are sweet beans. But there is no flour!'],
      ['Momo opens the kitchen cupboard and looks inside carefully.', 'There is sugar, there are eggs, and there is a bag of sweet beans, but there is no flour at all.'],
      'What does Momo not have?', 'Flour', 'Sugar', 'Eggs'),
    P(['Momo goes to the mill. The miller is a big brown bear called Tobi. "I have flour," he says, "but my lantern is broken. Can you help me?"'],
      ['Momo walks to the old mill by the river, where a big brown bear called Tobi makes flour.', '"You can have some flour," says Tobi, "but first, can you help me? My lantern for tonight is broken."'],
      'Who makes the flour?', 'A bear', 'A rabbit', 'A fox'),
    P(['Momo looks at the lantern. It is a paper star, but it has a big hole. "I can fix it with paper and glue," she says.'],
      ['Tobi\'s lantern is a paper star, but the wind has torn a big hole in one side.', '"Don\'t worry," says Momo. "I can fix it with some coloured paper and a little glue."'],
      'What is wrong with the lantern?', 'It has a big hole', 'It is too small', 'It is wet'),
    P(['Momo fixes the star. Now it is red and yellow and very bright. Tobi is happy. He gives her a big bag of flour.'],
      ['Momo works for an hour, and soon the star is as good as new: red and yellow and very bright.', 'Tobi is so happy that he gives her a big bag of flour and a jar of honey too.'],
      'What does Tobi give Momo?', 'A bag of flour', 'A new lantern', 'A red hat'),
    P(['The bag is heavy, and the way home goes up a hill. On the way, Momo meets Pip, a squirrel. Pip helps her carry it.'],
      ['The bag is heavy, and the way home goes up a steep hill.', 'Halfway up, Momo meets her friend Pip, a quick little squirrel, who helps her carry it.'],
      'Who helps Momo carry the bag?', 'Pip the squirrel', 'Tobi the bear', 'Grandma Bunny'),
    P(['At home, Momo and Pip mix the flour, the eggs and the sugar. They put sweet beans in the middle of each cake.'],
      ['At home, Momo and Pip mix the flour, the eggs and the sugar in a big bowl.', 'Then they make round cakes and put sweet beans in the middle of each one.'],
      'What do they put in the middle of each cake?', 'Sweet beans', 'Cheese', 'Ice cream'),
    P(['They put the cakes in the oven and make paper lanterns. Then Pip shouts, "Oh no! We forgot the time!" There is smoke in the kitchen.'],
      ['They put the cakes in the oven and start to make paper lanterns while they wait.', 'Suddenly Pip shouts, "Oh no! We forgot the time!" Grey smoke is coming out of the oven.'],
      'What comes out of the oven?', 'Smoke', 'Water', 'A bird'),
    P(['Some cakes are black, but six cakes are still good. "Six cakes are not enough for the whole village," says Momo sadly.'],
      ['Some of the cakes are burnt and black, but six of them are still golden and good.', '"Six cakes are not enough for the whole village," says Momo sadly. "What can we do now?"'],
      'How many good cakes are there?', 'Six', 'Two', 'Twenty'),
    P(['Grandma Bunny has an idea. "Cut each cake into small pieces. Then everyone can have a taste."'],
      ['Grandma Bunny comes into the kitchen and smiles. "Don\'t be sad," she says.', '"Cut each cake into small pieces, and everyone can have a taste. Sharing is the best part of the festival."'],
      'What is Grandma\'s idea?', 'Cut the cakes into small pieces', 'Buy new cakes', 'Stay at home'),
    P(['In the evening, the animals walk through the forest with their lanterns. Tobi\'s red and yellow star is the brightest of all.'],
      ['When the evening comes, all the animals walk through the forest with their lanterns.', 'There are fish, stars and flowers of every colour, and Tobi\'s red and yellow star is the brightest of all.'],
      'Whose lantern is the brightest?', 'Tobi\'s', 'Pip\'s', 'Momo\'s'),
    P(['But big clouds cover the moon. "We can\'t see the moon!" cries a little mouse. So everyone waits and sings a song.'],
      ['But when they reach the top of the hill, big dark clouds are covering the moon.', '"We can\'t see the moon!" cries a little mouse. So everyone sits down, waits and sings a song together.'],
      'What covers the moon?', 'Clouds', 'Trees', 'Smoke'),
    P(['Slowly, the clouds move away, and the moon is round and bright. Everyone eats a piece of moon cake. "This is the best festival ever," says Momo.'],
      ['Slowly the wind blows the clouds away, and the moon comes out, round and bright like a golden plate.', 'Everyone eats a small piece of moon cake, and Momo smiles. "This is the best festival ever," she says.'],
      'What is the moon like at the end?', 'Round and bright', 'Small and red', 'Square and green'),
  ],
};
/** The stories in the order Mai reads them; the save counts pages across all of them (profile.serial.n), so a child who heard the
 *  whole first story goes on with the second one without any change to the save. */
export const STORIES = [STORY, STORY2, STORY3];
const ALL = STORIES.flatMap((st, b) => st.pages.map((pg, k) => ({ st, b, k, pg })));
export const PAGES = ALL.length;
/** What the save keeps: how many pages the child has heard and the day of the last one (profile.serial; absent in old saves). */
export const serial = (p) => (p.serial && typeof p.serial === 'object' ? p.serial : (p.serial = { n: 0, day: 0 }));
/** The page Mai can read today (0-based), or -1: one page a day, none after the last. `today` is the day number of core/review.js. */
export function pageDue(p, today) { const s = p.serial || { n: 0, day: 0 }; return (s.n || 0) < ALL.length && s.day !== today ? (s.n || 0) : -1; }
/** (26/12) Has she heard every page of every story? Then nothing of Mai's is due, today or later (until a new story is written). */
export const finished = (p) => ((p.serial && p.serial.n) || 0) >= PAGES;
/** The lines and the question of a page for a grade; `n` counts across the stories, `no`/`of` are inside the page's own story (`book` 0, 1 …). */
export function pageOf(n, grade) { const a = ALL[n]; return a ? { no: a.k + 1, of: a.st.pages.length, lines: grade >= 8 ? a.pg.hard : a.pg.easy, ask: a.pg.ask, title: a.st.title, vi: a.st.vi, book: a.b } : null; }
/** The page has been read today (whatever the answer was). */
export function turnPage(p, today) { if (pageDue(p, today) < 0) return false; const s = serial(p); s.n = (s.n || 0) + 1; s.day = today; return true; }
/** The question of a page with its options shuffled: { q, options, a }. */
export function storyQuestion(n, rnd = Math.random) { const q = ALL[n].pg.ask, order = [0, 1, 2].sort(() => rnd() - 0.5); return { q: q.q, options: order.map((i) => q.options[i]), a: order.indexOf(0) }; }
/** The Weekend Word Fair: on Saturday and Sunday every act of learning pays FAIR times its EXP. */
export const FAIR = 1.5;
export const isWeekend = (date = new Date()) => date.getDay() === 0 || date.getDay() === 6;
export const fairBoost = (date = new Date()) => (isWeekend(date) ? FAIR : 1);
