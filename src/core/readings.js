// (16/12, Gói 4 A1 of docs/PHE_BINH_TOAN_DIEN_2026-12-13.md) A READING PASSAGE for every land: six to eight sentences on the topic and the
// grammar of the land's unit (Map N = Unit N), then three questions like the reading part of a school test (choose the answer, or
// True / False). Grade 6 and grade 8 have their own passage; grades 7 and 9 are not written yet (the game says so, it does not borrow).
// Original texts: only the unit's topic, words and grammar come from the course books. The keeper of the land (Sam on maps 1-3) offers it
// beside the daily lesson; read once with three right answers, it pays like learning and stays readable for fun.
// Pure data and rules, tested in node (tests/unit.test.mjs "Gói 4 A1").
const A = (q, right, wrong1, wrong2, line) => ({ q, options: [right, wrong1, wrong2], line });      // choose the answer: the FIRST option is right
const T = (q, yes, line) => ({ q, options: yes ? ['True', 'False'] : ['False', 'True'], line, tf: true });      // True / False: the first option is right

export const READINGS = {
  village: {
    6: { title: 'My first week', lines: [
      'My name is An, and I am in grade 6 at Green Hill School.',
      'Our school is near the river, so I walk there every morning.',
      'I have Maths, English and Science on Mondays.',
      'My favourite subject is English because our teacher tells funny stories.',
      'At break time, my friends and I play football in the school yard.',
      'Today I am writing in my new notebook, and Mai is helping me with my homework.',
      'I love my new school!'],
      ask: [A('How does An go to school?', 'On foot', 'By bus', 'By bike', 1), T('An has English on Mondays.', true, 2), A('What does An do at break time?', 'Plays football', 'Reads books', 'Has lunch', 4)] },
    8: { title: 'How we spend our free time', lines: [
      'In our village, teenagers have many ways to enjoy their free time.',
      'My cousin Kit loves fishing with Uncle Sam by the river.',
      'He says that he prefers being outdoors to staying at home.',
      'My best friend Mai enjoys making paper flowers, and she sells them at the market on Sundays.',
      'I am keen on reading, but I hate sitting in front of a screen for hours.',
      'Last week, we all decided to try something new together: cooking.',
      'We made noodles for our grandparents, and they said it was delicious.',
      'Doing things together is the best way to relax.'],
      ask: [A('What does Kit love doing?', 'Fishing with Uncle Sam', 'Making paper flowers', 'Cooking noodles', 1), T('Mai sells paper flowers on Sundays.', true, 3), T('The writer likes sitting in front of a screen for hours.', false, 4)] },
  },
  harbor: {
    6: { title: "Lina's house by the sea", lines: [
      'Lina lives in a small blue house near the harbour.',
      'There are two bedrooms, a kitchen and a living room in her house.',
      'Her bedroom is upstairs, and it has a big window.',
      'From the window, she can see the boats and the lighthouse.',
      'There is a bed next to the window and a desk under the shelf.',
      "Her cat usually sleeps on the sofa in the living room.",
      'Lina thinks her house is small but very comfortable.'],
      ask: [A('What colour is Lina\'s house?', 'Blue', 'Yellow', 'Red', 0), A('What can Lina see from her window?', 'The boats and the lighthouse', 'The market and the school', 'The forest and the river', 3), T('There are three bedrooms in Lina\'s house.', false, 1)] },
    8: { title: 'Town or harbour?', lines: [
      'Last summer, my friend Duc came from the city to stay with us at the harbour.',
      'At first, he thought life here was much slower than in the city.',
      'There are fewer shops and cafés, and the buses come less often.',
      'However, the air is fresher, and people are friendlier than in his street at home.',
      'Every morning, he went out with the fishermen and helped them pull in their nets.',
      'In the afternoon, we swam in the sea and collected shells on the beach.',
      'Before he left, Duc told me that he had never felt more relaxed.',
      'He wants to come back next year and stay longer.'],
      ask: [A('Where does Duc usually live?', 'In the city', 'In a village', 'At the harbour', 0), T('There are more shops at the harbour than in the city.', false, 2), A('What did Duc do every morning?', 'He helped the fishermen', 'He swam in the sea', 'He went to the café', 4)] },
  },
  forest: {
    6: { title: 'A friend in the forest', lines: [
      'Rowan is my new friend, and he lives at the edge of the forest.',
      'He is tall and thin, and he has short brown hair.',
      'Rowan is very kind and curious.',
      'He knows the names of many birds and flowers.',
      'Look! Right now he is climbing an old tree to look at a nest.',
      'This Saturday we are going to the waterfall together.',
      'I am happy to have a friend like Rowan.'],
      ask: [A('Where does Rowan live?', 'At the edge of the forest', 'Near the harbour', 'In the city', 0), A('What is Rowan doing now?', 'Climbing a tree', 'Picking flowers', 'Swimming', 4), T('They are going to the waterfall on Sunday.', false, 5)] },
    8: { title: 'Growing up', lines: [
      'Hazel is fourteen, and she lives with her family in the forest town.',
      'Like many teenagers, she feels a lot of pressure from her exams.',
      'She studies hard every evening, but she sometimes feels tired and stressed.',
      'Her parents want her to be a doctor, so she spends a lot of time on Science.',
      'However, Hazel dreams of becoming a forest guide, for she loves nature.',
      'Last month she talked to her parents about her dream, and they listened carefully.',
      'Now she studies Science and also helps the rangers at weekends.',
      'She feels much happier and more confident.'],
      ask: [A('Why does Hazel sometimes feel stressed?', 'Because of her exams', 'Because she has no friends', 'Because the forest is dark', 1), A('What does Hazel dream of becoming?', 'A forest guide', 'A doctor', 'A teacher', 4), T('Hazel\'s parents did not listen to her.', false, 5)] },
  },
  desert: {
    6: { title: 'My new neighbourhood', lines: [
      'My family moved to the oasis town last month.',
      'It is hotter and drier than our old village, but I like it.',
      'The streets here are narrower, and the houses are made of sand-coloured stone.',
      'There is a busy market near our house, and it is noisier than the one in our old village.',
      'The well in the middle of the town is older than all the houses.',
      'My favourite place is the inn, because the owner tells exciting stories about the desert.',
      'Our new neighbourhood is more interesting than I expected.'],
      ask: [A('When did the family move?', 'Last month', 'Last year', 'Last week', 0), T('The market is quieter than the one in the old village.', false, 3), A('What is the writer\'s favourite place?', 'The inn', 'The well', 'The market', 5)] },
    8: { title: 'The people of the sand', lines: [
      'Do you know that some families in the desert still travel with their camels?',
      'They move from one oasis to another when the water becomes low.',
      'Their tents are made of goat hair, so they stay cool in the day and warm at night.',
      'What do they eat? Mostly bread, dates, cheese and camel milk.',
      'The women weave colourful rugs, and the men look after the animals.',
      'Where do the children study? They learn at home and in small schools at the big oases.',
      'Every spring, the families meet at a festival with music, races and stories.',
      'Their way of life is hard, but they are proud of it.'],
      ask: [A('Why do the families move?', 'When the water becomes low', 'When they want a new tent', 'When the festival starts', 1), A('What are the tents made of?', 'Goat hair', 'Cotton', 'Stone', 2), T('The families meet at a festival every autumn.', false, 6)] },
  },
  mountain: {
    6: { title: 'Snow Peak', lines: [
      'Snow Peak is one of the natural wonders of our land.',
      'There are many tall pine trees, and there is a lot of snow in winter.',
      'How many lakes are there? There are three small lakes and one frozen lake.',
      'Visitors come to see the waterfalls and the ice caves.',
      'You must wear warm clothes, and you must take some water with you.',
      'You mustn\'t climb the ice cave alone, because it is dangerous.',
      'If you go there, you will see the most beautiful sunrise of your life.'],
      ask: [A('How many small lakes are there?', 'Three', 'Two', 'Four', 2), A('What must visitors take with them?', 'Some water', 'A camera', 'A map', 4), T('You can climb the ice cave alone.', false, 5)] },
    8: { title: 'The lantern night', lines: [
      'In the mountain villages, the lantern night is the most important tradition of the year.',
      'It happens on the first full moon of winter.',
      'Each family makes a lantern from paper and bamboo.',
      'In the evening, people carry the lanterns to the top of the hill.',
      'The oldest man in the village tells a story about the first people of the mountain.',
      'Then everyone lights their lantern and makes a wish for the new year.',
      'It is a custom that children should help their parents make the lanterns.',
      'For the villagers, the tradition is a way to remember the past and to stay together.'],
      ask: [A('When is the lantern night?', 'On the first full moon of winter', 'On the last day of summer', 'At the end of spring', 1), A('Who tells the story?', 'The oldest man in the village', 'The children', 'A teacher', 4), T('The lanterns are made of paper and bamboo.', true, 2)] },
  },
  ruins: {
    6: { title: 'Getting ready for Tet', lines: [
      'Tet is coming, and the people of the old city are very busy.',
      'Professor Finn says we should clean the old library before the holiday.',
      'Children should help their parents decorate their houses with flowers.',
      'We should not break anything or say bad words at Tet.',
      'On the first day, children wear new clothes and visit their grandparents.',
      'The adults give them lucky money in red envelopes.',
      'I think Tet is the best time of the year.'],
      ask: [A('What should people clean before the holiday?', 'The old library', 'The school', 'The market', 1), T('Children visit their grandparents on the first day.', true, 4), A('What do adults give children?', 'Lucky money', 'New clothes', 'Flowers', 5)] },
    8: { title: 'A new way of life', lines: [
      'Life in the old city is changing fast.',
      'In the past, most people worked in the fields near their homes.',
      'Now many young people work online, so they can live here and work for companies far away.',
      'Professor Ada thinks that more people will move back to the old city in the future.',
      'If the city builds a new school, families with children will come too.',
      'However, some elderly people worry that the old customs will disappear.',
      'If young people learn the old songs and crafts, the traditions will survive.',
      'The future of the city depends on both the young and the old.'],
      ask: [A('Where did most people work in the past?', 'In the fields', 'Online', 'In big companies', 1), A('What will happen if the city builds a new school?', 'Families with children will come', 'The customs will disappear', 'People will work in the fields', 4), T('Some elderly people worry about the old customs.', true, 5)] },
  },
  sky: {
    6: { title: 'The Sky Channel', lines: [
      'On the Sky Kingdom, every house has a small television.',
      'The most popular channel is the Sky Channel.',
      'What is on it? Cartoons, the weather news and a quiz show.',
      'When does the quiz show start? It starts at seven o\'clock every evening.',
      'Who is the host? A funny bird called Nimbus.',
      'Children love the show because they can learn and laugh at the same time.',
      'How often do I watch it? Twice a week, after I finish my homework.'],
      ask: [A('What time does the quiz show start?', "At seven o'clock", "At six o'clock", "At eight o'clock", 3), A('Who is the host of the show?', 'A funny bird', 'A teacher', 'A robot', 4), T('The writer watches the show every day.', false, 6)] },
    8: { title: 'Keeping the sky clean', lines: [
      'The clouds around the Sky Kingdom used to be white and clean.',
      'When the factories in the lands below began to burn more coal, grey smoke rose into the sky.',
      'While the smoke was getting thicker, the birds started to leave.',
      'As soon as the people noticed the problem, they held a big meeting.',
      'They decided to plant trees on every island and to use wind power instead of coal.',
      'After they had done this for two years, the clouds became white again.',
      'Before you throw anything away, think about the sky above you.',
      'We can all help to protect the environment.'],
      ask: [A('Why did the sky become grey?', 'Factories burnt more coal', 'There was a storm', 'The birds left', 1), A('What did the people decide to use instead of coal?', 'Wind power', 'Gas', 'Wood', 4), T('The clouds became white again after two years.', true, 5)] },
  },
  fairy: {
    6: { title: 'The fairy games', lines: [
      'Last Saturday, the fairy isle had its sports day.',
      'There were races, a ball game and a swimming contest in the Moon Pond.',
      'Fern was the fastest runner, and she won the race.',
      'Bramble played in the ball game, but his team lost.',
      'I did not take part in the races, because I hurt my leg the week before.',
      'Instead, I helped the teachers and gave water to the players.',
      'Everybody had a great time, and we all ate cake together at the end.'],
      ask: [A('Who won the race?', 'Fern', 'Bramble', 'The writer', 2), A('Why didn\'t the writer take part?', 'Because of a hurt leg', 'Because of the rain', 'Because the writer was late', 4), T('Bramble\'s team won the ball game.', false, 3)] },
    8: { title: 'The fairy market', lines: [
      'Every Sunday there is a market near the old mill on the fairy isle.',
      'I usually go there with my mother in the morning.',
      'The fruit at the market is always fresh, and it is often cheaper than in the shops.',
      'My mother sometimes buys honey from Bramble, and she never forgets to bargain.',
      'I rarely buy anything for myself, but last week I bought a small wooden flute.',
      'The market is always crowded at ten o\'clock, so it is better to arrive early.',
      'I think shopping at a market is more fun than shopping online.',
      'You can talk to the sellers and try things before you buy them.'],
      ask: [A('When is the market?', 'Every Sunday', 'Every Saturday', 'Every day', 0), A('What did the writer buy last week?', 'A wooden flute', 'Some honey', 'Some fruit', 4), T('The market is always quiet at ten o\'clock.', false, 5)] },
  },
  volcano: {
    6: { title: 'A city near a volcano', lines: [
      'My friend Rhea lives in a small city at the foot of the volcano.',
      'Her house is next to the old watchtower.',
      'Her father is a guide, and his job is to take visitors to the hot springs.',
      'Rhea and her brother love their city, and their favourite food is bread baked on hot stones.',
      'The city is famous for its black sand and its warm water.',
      'Every year, many tourists visit it and buy its colourful stones.',
      'I hope I can visit Rhea\'s city one day.'],
      ask: [A('What is Rhea\'s father\'s job?', 'A guide', 'A farmer', 'A teacher', 2), A('What is the city famous for?', 'Black sand and warm water', 'Big shops', 'Tall buildings', 4), T('Rhea\'s house is next to the old watchtower.', true, 1)] },
    8: { title: 'The night the mountain woke up', lines: [
      'It was ten o\'clock at night, and the people of the valley were sleeping.',
      'Suddenly, the ground started to shake.',
      'Magnus was watching the mountain from his tower, and he saw a red light at the top.',
      'While he was ringing the bell, ash was falling on the roofs like grey snow.',
      'Families were leaving their houses, and the rangers were helping old people into the trucks.',
      'By midnight, everyone was safe in the town on the other side of the river.',
      'Nobody was hurt, because the warning came early.',
      'Now the valley practises what to do once every month.'],
      ask: [A('What time did the ground start to shake?', 'At about ten o\'clock at night', 'At midnight', 'In the morning', 0), A('What was Magnus doing when ash was falling?', 'Ringing the bell', 'Sleeping', 'Driving a truck', 3), T('Some people were hurt that night.', false, 6)] },
  },
  crystal: {
    6: { title: 'A house in the crystal cave', lines: [
      'In the future, my family will live in a house inside the crystal cave.',
      'It will be warm in winter and cool in summer.',
      'The crystals will give us light, so we won\'t need lamps.',
      'A robot will clean the floor and cook our dinner.',
      'We will have a smart clock that wakes us up with music.',
      'I might have a small garden with glowing mushrooms.',
      'I think living in the cave will be exciting!'],
      ask: [A('Where will the writer\'s family live?', 'Inside the crystal cave', 'On the moon', 'Near the sea', 0), A('What will give light to the house?', 'The crystals', 'Lamps', 'The sun', 2), T('A robot will clean the floor.', true, 3)] },
    8: { title: 'Talking through the crystals', lines: [
      'In the crystal cave, people do not use phones.',
      'Instead, they talk through the echo crystals that grow on the walls.',
      'You stand in front of a crystal, say a name, and your voice travels across the cave in seconds.',
      'Juno is working on a new crystal that can send pictures too.',
      'She says that by next year, people will be able to make video calls through it.',
      'The first test is at six o\'clock on Friday, in the hall by the Glow Lake.',
      'If it works, miners will talk to their families while they are working deep underground.',
      'Communication in the cave is changing, just like in the world above.'],
      ask: [A('How do people talk in the cave?', 'Through the echo crystals', 'With phones', 'By letters', 1), A('Where is the first test?', 'In the hall by the Glow Lake', 'At the East Mine', 'In the West Tunnel', 5), T('The first test is on Monday.', false, 5)] },
  },
  city: {
    6: { title: 'A greener city', lines: [
      'Our city is trying to go green.',
      'There is a recycling bin on every street.',
      'My mum takes a reusable bag to the market, so she doesn\'t need plastic bags.',
      'At school, we put paper in the blue bin and bottles in the green bin.',
      'If we walk or ride a bike, the air will be cleaner.',
      'Last month, our class planted ten trees in the park.',
      'Small actions can make a big difference.'],
      ask: [A('What does the writer\'s mum take to the market?', 'A reusable bag', 'Plastic bags', 'A basket', 2), A('Where do the students put paper?', 'In the blue bin', 'In the green bin', 'In the classroom', 3), T('The class planted twenty trees.', false, 5)] },
    8: { title: 'A visit to Nova\'s lab', lines: [
      'Last week, our class visited Nova\'s laboratory in the Future City.',
      'Nova showed us a robot that could recognise people\'s faces.',
      'She told us that the robot was helping old people in the hospital.',
      'Then she said that her team was developing a new app for online classes.',
      'One student asked her what the hardest part of her job was.',
      'Nova said that it was finding solutions that were cheap enough for everyone.',
      'She also told us that science would solve many problems if we used it wisely.',
      'We left the lab full of ideas.'],
      ask: [A('What could the robot do?', 'Recognise people\'s faces', 'Cook meals', 'Drive cars', 1), A('Where was the robot helping?', 'In the hospital', 'At school', 'In a factory', 2), T('Nova said the hardest part was finding cheap solutions.', true, 5)] },
  },
  dream: {
    6: { title: 'The robot fair', lines: [
      'Yesterday there was a robot fair in the Dream Kingdom.',
      'The biggest robot was as tall as a house, and it could carry a car.',
      'The smallest robot was a tiny bee that could fly from flower to flower.',
      'The most useful robot was a home robot that could do the dishes and tidy the room.',
      'My favourite was the funniest one: a robot that could tell jokes.',
      'It couldn\'t understand my jokes, but it laughed anyway!',
      'I want to build my own robot one day.'],
      ask: [A('What could the biggest robot do?', 'Carry a car', 'Fly', 'Tell jokes', 1), A('Which robot was the writer\'s favourite?', 'The funniest one', 'The biggest one', 'The smallest one', 4), T('The robot could understand the writer\'s jokes.', false, 5)] },
    8: { title: 'Questions about the stars', lines: [
      'Last night, Basil took our class to the Moon Bridge to look at the planets.',
      'Mai asked him if there was water on Mars.',
      'Basil said that scientists had found ice under the ground there.',
      'Then Kit asked whether people could live on Venus.',
      'Basil answered that Venus was far too hot for any living thing.',
      'I asked him which planet was the most promising for life.',
      'He said that nobody knew yet, but that young scientists like us might find out.',
      'We went home with our heads full of stars.'],
      ask: [A('What did Mai ask?', 'If there was water on Mars', 'If people could live on Venus', 'Which planet was the biggest', 1), A('Why can\'t anything live on Venus?', 'It is far too hot', 'It is far too cold', 'It has no light', 4), T('Basil said that scientists had found ice on Mars.', true, 2)] },
  },
};

/** The passage of a land for a child's grade, or null (grades 7 and 9: not written yet). */
export const readingFor = (land, grade) => (READINGS[land] && READINGS[land][grade]) || null;
/** profile.readings = { [land]: 1 } once the three questions were answered right (new in Dec 2026: an older save has none). */
export const readDone = (p, land) => !!(p.readings && p.readings[land]);
export function markRead(p, land) { (p.readings || (p.readings = {}))[land] = 1; }
/** A question with its options shuffled (True / False keeps its order): { q, options, a, line }. */
export function question(item, rnd = Math.random) {
  if (item.tf) return { q: item.q, options: ['True', 'False'], a: item.options[0] === 'True' ? 0 : 1, line: item.line, tf: true };
  const order = [0, 1, 2].sort(() => rnd() - 0.5);
  return { q: item.q, options: order.map((i) => item.options[i]), a: order.indexOf(0), line: item.line };
}
/** EXP share of the land's level bar for a first full read (core/progress.js learnExp), and gold. */
export const PAY = { share: 0.15, gold: 25 };
