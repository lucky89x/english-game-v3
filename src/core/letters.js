// (01/12, review step 4.3) One READING job for each land of maps 4-12 (04/12: and of maps 1-3, see below): the keeper has a letter (a note, a notice, a notebook page)
// that somebody of the land wrote, about the very thing the Dark Wind took there (questions, comparing, the past, wishes, orders,
// warnings, messages, "if", the best and "can"). The child reads it, then answers three questions about it. Pure data and rules.
// Original texts. `easy` is for grades 6-7, `hard` for grades 8-9: the same letter, line for line, so a question points at one
// line of both. In `ask`, the FIRST option is the right one (the game shuffles them) and `line` is the line that holds the answer.
const A = (q, right, wrong1, wrong2, line) => ({ q, options: [right, wrong1, wrong2], line });
export const LETTERS = {
  // (04/12) the first three maps too: Sam (who walks from the village to the harbour and the forest) gets these letters and asks the child to read them
  village: { title: "Lily's letter", intro: 'My cousin Lily sent me a letter from the city. Will you read it with me?',
    easy: ['Dear Sam, I live in a flat near a big park.', 'Every morning, I walk to school with my friend Anna.', 'On Sundays, we play badminton in the park.', 'I am coming to the village in the summer. Lily'],
    hard: ['Dear Sam, my family now lives in a small flat on the tenth floor, near a big park.', 'Every morning, I walk to school with my best friend Anna, because it is only ten minutes away.', 'On Sundays, we usually play badminton in the park, and sometimes we fly kites there.', 'I am coming to visit the village in the summer holiday. Love, Lily'],
    ask: [A('Where does Lily live?', 'In a flat near a big park', 'In a house by the river', 'In a cottage in the village', 0), A('Who does Lily walk to school with?', 'Her friend Anna', 'Her little brother', 'Her teacher', 1), A('What do they play on Sundays?', 'Badminton', 'Football', 'Chess', 2)] },
  harbor: { title: "Captain Mira's note", intro: 'Captain Mira left me a note about her ship. Can you read it for me?',
    easy: ['Dear Sam, my ship is next to the lighthouse.', 'The fish boxes are under the blue sail.', 'There are twelve crabs in the big box.', 'Please sell them at the fish market on Saturday. Mira'],
    hard: ['Dear Sam, I have tied my ship next to the lighthouse, at the north end of the harbour.', 'You will find the fish boxes under the blue sail, between the ropes and the water barrels.', 'There are twelve crabs in the big box, and they are still alive, so be careful!', 'Could you sell them at the fish market on Saturday morning? Thank you, Mira'],
    ask: [A('Where is the ship?', 'Next to the lighthouse', 'Behind the café', 'On Treasure Isle', 0), A('Where are the fish boxes?', 'Under the blue sail', 'In the boutique', 'On the beach', 1), A('How many crabs are in the big box?', 'Twelve', 'Two', 'Twenty', 2)] },
  forest: { title: "Hazel's note", intro: 'Hazel the herbalist wrote me a note about her herbs. Shall we read it?',
    easy: ['Dear Sam, I am picking herbs near the old ruins today.', 'The red flowers help you when you are tired.', 'The blue mushrooms are bad. Do not eat them!', 'Please come to my camp before dark. Hazel'],
    hard: ['Dear Sam, I am spending the whole day picking herbs near the old ruins in the west.', 'The red flowers are useful: a cup of their tea helps you when you are tired.', 'The blue mushrooms look pretty, but they are poisonous, so never eat them!', 'Please come to my camp before it gets dark. Hazel'],
    ask: [A('Where is Hazel picking herbs?', 'Near the old ruins', 'By the big lake', 'In the village market', 0), A('When do the red flowers help you?', 'When you are tired', 'When you have a cough', 'When you cut your finger', 1), A('What must you not eat?', 'The blue mushrooms', 'The red flowers', 'The green leaves', 2)] },
  desert: { title: "Omar's letter", intro: 'Omar sent me a letter from the oasis. Will you read it with me?',
    easy: ['Dear Zara, I am at the oasis with three camels.', 'The water jars are behind the big tent.', 'A jar costs two gold coins.', 'I will come back to the bazaar on Friday. Omar'],
    hard: ['Dear Zara, I have reached the oasis with three of our camels, but the journey took longer than I expected.', 'You will find the water jars behind the big tent, where the traders rest.', 'Each jar costs two gold coins, which is cheaper than last year.', 'I am going to return to the bazaar on Friday. Yours, Omar'],
    ask: [A('Where are the water jars?', 'Behind the big tent', 'In the Sun Temple', 'Next to the well', 1), A('How much does a jar cost?', 'Two gold coins', 'Three gold coins', 'Five gold coins', 2), A('When will Omar come back?', 'On Friday', 'On Monday', 'Tomorrow', 3)] },
  mountain: { title: "Greta's letter", intro: 'Greta left a letter at the lodge. Can you read it for me?',
    easy: ['Dear Bjorn, I walked to the frozen lake this morning.', 'The valley road is longer than the forest path, but it is safer.', 'The ice on the lake is thinner than last week.', 'Please bring the biggest sledge. Greta'],
    hard: ['Dear Bjorn, I walked as far as the frozen lake this morning to check the paths.', 'Although the valley road is longer than the forest path, it is much safer in this weather.', 'The ice on the lake is thinner than it was last week, so nobody should cross it.', 'Could you bring the biggest sledge that we have? Greta'],
    ask: [A('Which way is safer?', 'The valley road', 'The forest path', 'The summit path', 1), A('What is thinner than last week?', 'The ice on the lake', 'The snow on the roof', 'The rope of the sledge', 2), A('What should Bjorn bring?', 'The biggest sledge', 'The warmest coat', 'A fishing net', 3)] },
  ruins: { title: "A pupil's letter", intro: 'Milo found an old letter under a stone. A pupil wrote it long ago. Shall we read it?',
    easy: ['Dear Mum, today we studied in the old library.', 'In the morning, our teacher told us a story about a stone giant.', 'After lunch, we drew maps of the city.', 'I lost my blue pen near the well. Mina'],
    hard: ['Dear Mum, we spent the whole day studying in the old library.', 'In the morning, our teacher told us a story about a stone giant that guarded the city long ago.', 'After we had eaten lunch, we drew maps of every street.', 'I am sorry to say that I lost my blue pen near the well. Mina'],
    ask: [A('Where did the children study?', 'In the old library', 'Near the well', 'In the market', 0), A('What was the story about?', 'A stone giant', 'A sand dragon', 'A lost map', 1), A('What did Mina lose?', 'Her blue pen', 'Her map', 'Her lunch', 3)] },
  sky: { title: "Nimbus's letter", intro: 'Nimbus wrote me a letter about tomorrow. Please read it with me!',
    easy: ['Dear Aria, tomorrow I will open my shop at sunrise.', 'I will sell ten white clouds and one pink cloud.', 'In the afternoon, I will fly to the Cloud Palace.', 'I hope you will ring the bells for me. Nimbus'],
    hard: ['Dear Aria, I am going to open my shop at sunrise tomorrow, earlier than usual.', 'I will be selling ten white clouds and only one pink cloud, because pink ones are hard to find.', 'When the shop closes in the afternoon, I will fly to the Cloud Palace.', 'I hope that you will ring the bells for me as I arrive. Nimbus'],
    ask: [A('When will Nimbus open his shop?', 'At sunrise', 'At noon', 'At midnight', 0), A('How many pink clouds will he sell?', 'One', 'Ten', 'Eleven', 1), A('Where will he fly in the afternoon?', 'To the Cloud Palace', 'To the Sun Arena', 'To the sky market', 2)] },
  fairy: { title: 'The rules of the race', intro: 'Thistle wrote the rules of the fairy race. I cannot say them aloud. Will you read them?',
    easy: ['The rules of the fairy race.', 'Start at the Moon Pond when the bell rings.', 'Run round the Giant Flower two times.', 'Do not fly! The first runner at the mushroom village wins.'],
    hard: ['The rules of the fairy race, written by Thistle.', 'Start at the Moon Pond as soon as you hear the bell.', 'Run round the Giant Flower twice, and do not touch its petals.', 'Flying is not allowed! Whoever reaches the mushroom village first wins the race.'],
    ask: [A('Where does the race start?', 'At the Moon Pond', 'At the Giant Flower', 'At the Thorn Garden', 1), A('How many times do the runners go round the Giant Flower?', 'Two times', 'Three times', 'One time', 2), A('What must the runners not do?', 'Fly', 'Run', 'Start', 3)] },
  volcano: { title: "Cinder's warning", intro: 'Cinder put up a warning by the road. I cannot shout it. Read it, please!',
    easy: ['A warning from Cinder!', 'Do not walk near the lava river at night.', 'Wear your helmet on the zigzag road.', 'If the ground shakes, run to the camp. Do not wait!'],
    hard: ['A warning from Cinder to every traveller.', 'Nobody should walk near the lava river at night, because the path is hard to see.', 'You must wear your helmet on the zigzag road, where rocks often fall.', 'If the ground starts shaking, run to the camp at once instead of waiting.'],
    ask: [A('When must you not walk near the lava river?', 'At night', 'In the morning', 'At noon', 1), A('What must you wear on the zigzag road?', 'A helmet', 'A warm coat', 'Strong boots', 2), A('Where must you run if the ground shakes?', 'To the camp', 'To the Fire Gate', 'To the lava river', 3)] },
  crystal: { title: 'A message for Opal', intro: 'My mum sent me a message before the crystals went silent. Will you read it with me?',
    easy: ['A message for Opal.', 'I am working at the Glow Lake today.', "I will be home at six o'clock.", 'Please buy a lamp from Flint and wait for me at the camp. Mum'],
    hard: ['A message for Opal, sent through the echo crystal.', 'I have been working at the Glow Lake since early this morning.', "I will not be home until six o'clock, so do not worry.", 'Could you buy a lamp from Flint and wait for me at the camp? Mum'],
    ask: [A("Where is Opal's mum working today?", 'At the Glow Lake', 'At the camp', "In the Dragon's Hollow", 1), A('What time will she be home?', "At six o'clock", "At five o'clock", "At seven o'clock", 2), A('What should Opal buy?', 'A lamp', 'A map', 'A helmet', 3)] },
  city: { title: "Nova's notebook", intro: 'This is a page of my notebook. I cannot read my own ideas any more! Can you?',
    easy: ["A page of Nova's notebook.", 'If the sun shines, the Solar Tower will make power.', 'If it rains, the robots will stay in the station.', 'If Bolt has a new battery, it will open the shop at eight.'],
    hard: ["A page from Nova's notebook.", 'If the sun shines all day, the Solar Tower will make enough power for the whole city.', 'The robots will stay in the station if it starts to rain.', 'Unless Bolt gets a new battery, it will not be able to open the shop at eight.'],
    ask: [A('What will the Solar Tower do if the sun shines?', 'Make power', 'Close its doors', 'Call the robots', 1), A('Where will the robots stay if it rains?', 'In the station', 'In the control centre', 'On the avenue', 2), A('What does Bolt need?', 'A new battery', 'A new lamp', 'A new shield', 3)] },
  dream: { title: "Dozy's letter", intro: 'Dozy sent me a letter in the middle of the night. Shall we read it?',
    easy: ['Dear Luma, I cannot sleep tonight.', 'The Moon Bridge is the brightest thing in the sky.', 'Can you bring me the softest pillow and a quiet story?', 'I will wait for you near the Star Castle. Dozy'],
    hard: ['Dear Luma, I have been trying to fall asleep for hours, but I cannot.', 'The Moon Bridge is the brightest thing in the whole sky tonight.', 'I asked the sheep if they could be quieter, but they said that they were only counting. Could you bring me the softest pillow and a quiet story?', 'I will be waiting for you near the Star Castle. Dozy'],
    ask: [A('What is the brightest thing in the sky?', 'The Moon Bridge', 'The Star Castle', 'The Silent Door', 1), A('What does Dozy want?', 'The softest pillow and a quiet story', 'A warm blanket and a lamp', 'A cup of milk and a song', 2), A('Where will Dozy wait?', 'Near the Star Castle', 'On the Moon Bridge', 'At the Silent Door', 3)] },
};
/** The lines of a land's letter for a grade. */
export const letterLines = (land, grade) => { const L = LETTERS[land]; return L ? (grade >= 8 ? L.hard : L.easy) : []; };
/** Has this child read the land's letter and answered its three questions? (profile.letters: { desert: true, … }) */
export const letterRead = (p, land) => !!(p.letters && p.letters[land]);
export function markLetter(p, land) { if (!LETTERS[land]) return false; (p.letters || (p.letters = {}))[land] = true; return true; }
/** One question with its options in a shuffled order: { q, options, a, line }. */
export function letterQuestion(land, k, rnd = Math.random) {
  const q = LETTERS[land].ask[k], order = [0, 1, 2].sort(() => rnd() - 0.5);
  return { q: q.q, options: order.map((i) => q.options[i]), a: order.indexOf(0), line: q.line };
}
