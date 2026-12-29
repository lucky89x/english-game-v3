// (16/12, Gói 4 A1 of docs/PHE_BINH_TOAN_DIEN_2026-12-13.md) A READING PASSAGE for every land: six to eight sentences on the topic and the
// grammar of the land's unit (Map N = Unit N), then three questions like the reading part of a school test (choose the answer, or
// True / False). Every grade has its own passage (grades 6 and 8 on 16/12, grades 7 and 9 on 17/12); a grade never borrows another one's.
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
      'We made noodles for our grandparents, and they said the noodles were delicious.',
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
      'Maya is fourteen, and she lives with her family in the forest town.',
      'Like many teenagers, she feels a lot of pressure from her exams.',
      'She studies hard every evening, but she sometimes feels tired and stressed.',
      'Her parents want her to be a doctor, so she spends a lot of time on Science.',
      'However, Maya dreams of becoming a forest guide, for she loves nature.',
      'Last month she talked to her parents about her dream, and they listened carefully.',
      'Now she studies Science and also helps the rangers at weekends.',
      'She feels much happier and more confident.'],
      ask: [A('Why does Maya sometimes feel stressed?', 'Because of her exams', 'Because she has no friends', 'Because the forest is dark', 1), A('What does Maya dream of becoming?', 'A forest guide', 'A doctor', 'A teacher', 4), T('Maya\'s parents did not listen to her.', false, 5)] },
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
      'In the Sky Kingdom, every house has a small television.',
      'The most popular channel is the Sky Channel.',
      'What is on it? Cartoons, the weather news and a quiz show.',
      'When does the quiz show start? It starts at seven o\'clock every evening.',
      'Who is the host? A funny bird with a red hat.',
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

const R79 = {      // (17/12, turn 127) grades 7 and 9: the topic and grammar of the grade 7 and 9 units (vocabulary of those grades not yet checked against the books, see A5)
  village: {
    7: { title: 'Our hobbies', lines: [
      'Kit and Mai live in the same village, but they have different hobbies.',
      'Kit collects stones from the river.',
      'He usually goes to the river after school and looks for shiny stones.',
      'Mai loves painting, and she paints the hills every Saturday.',
      'She doesn\'t like painting people, because they move too much.',
      'Every month, they show their stones and pictures at the village hall.'],
      ask: [A('What does Kit collect?', 'Stones', 'Shells', 'Stamps', 1), T('Mai likes painting people.', false, 4), A('Where do they show their hobbies?', 'At the village hall', 'At school', 'At the market', 5)] },
    9: { title: 'A new library for the village', lines: [
      'Last month, our village opened a small library in the old post office.',
      'At first, many people did not know where to find it.',
      'So Uncle Sam painted signs that show visitors which way to go.',
      'Inside, a helper teaches children how to look for books on the shelves.',
      'Older people often ask her what to read next, and she always has a good idea.',
      'On Sundays, the library also shows teenagers how to make short videos about the village.',
      'Thanks to the library, the community has a new place to meet and learn.'],
      ask: [A('Where is the new library?', 'In the old post office', 'In the school', 'Next to the river', 0), A('Who painted the signs?', 'Uncle Sam', 'The helper', 'The teenagers', 2), T('The library is closed on Sundays.', false, 5)] },
  },
  harbor: {
    7: { title: 'The harbour doctor\'s advice', lines: [
      'Doctor Lan works in a small clinic near the harbour.',
      'Every week, she gives a talk to the children about healthy living.',
      'She says we should eat more fruit and vegetables.',
      'We should drink a lot of water, especially on hot days.',
      'We shouldn\'t eat too many sweets, and we shouldn\'t stay up late.',
      'She also says that swimming in the sea is a great way to keep fit.'],
      ask: [A('Where does Doctor Lan work?', 'Near the harbour', 'In the forest', 'At the market', 0), T('Doctor Lan says we should stay up late.', false, 4), A('What is a great way to keep fit?', 'Swimming in the sea', 'Playing computer games', 'Eating sweets', 5)] },
    9: { title: 'Life in a busy harbour town', lines: [
      'My family moved to the harbour town two years ago.',
      'Although the town is small, it is very busy because big ships arrive every day.',
      'Despite the noise of the cranes, I love living here.',
      'The streets are crowded in the morning, even though most shops open quite late.',
      'In spite of the crowds, people are friendly and always say hello.',
      'However, the rent is high, so many young workers live outside the town.',
      'I think the harbour town is a good place to grow up.'],
      ask: [A('Why is the town busy?', 'Big ships arrive every day', 'It has many schools', 'There is a festival', 1), T('The writer does not like living in the town.', false, 2), A('Why do many young workers live outside the town?', 'The rent is high', 'The town is quiet', 'The shops close early', 5)] },
  },
  forest: {
    7: { title: 'Cleaning the forest path', lines: [
      'Last Sunday, our class did some community service in the forest.',
      'We met at the old oak tree at eight o\'clock.',
      'First, we picked up rubbish along the path.',
      'Then we planted twenty young trees near the waterfall.',
      'Hazel showed us how to water them, and Rowan made signs for the path.',
      'We were tired, but we were very proud of our work.'],
      ask: [A('Where did the class meet?', 'At the old oak tree', 'At the school', 'At the waterfall', 1), A('How many trees did they plant?', 'Twenty', 'Ten', 'Thirty', 3), T('Rowan made signs for the path.', true, 4)] },
    9: { title: 'Healthy habits for teens', lines: [
      'The forest ranger gave our class a talk about health.',
      'She said that if you sleep less than eight hours, you may feel tired in class.',
      'If you walk in the forest every day, you can feel calmer and happier.',
      'If you skip breakfast, you might not have enough energy for the morning.',
      'She also said that if you feel stressed, you should talk to someone you trust.',
      'At the end, she invited us to join a walking club in the forest.',
      'Ten of us joined it the next day.'],
      ask: [A('What may happen if you sleep less than eight hours?', 'You may feel tired in class', 'You may get taller', 'You may be late', 1), A('What should you do if you feel stressed?', 'Talk to someone you trust', 'Skip breakfast', 'Stay at home', 4), T('Twenty students joined the walking club.', false, 6)] },
  },
  desert: {
    7: { title: 'Music of the sand', lines: [
      'In the oasis town, music is part of every celebration.',
      'The desert drum is like a big bowl made of wood.',
      'Its sound is different from the sound of a school drum.',
      'It is deeper, and you can hear it far away.',
      'The sand flute is not as loud as the drum, but it is very beautiful.',
      'Many children learn to play both instruments at the inn on Fridays.'],
      ask: [A('What is the desert drum like?', 'A big bowl made of wood', 'A small box', 'A long tube', 1), T('The sand flute is as loud as the drum.', false, 4), A('When do children learn to play?', 'On Fridays', 'On Sundays', 'Every morning', 5)] },
    9: { title: 'Grandfather\'s caravan', lines: [
      'My grandfather often tells me about his life as a young man.',
      'He was leading a caravan across the desert when a sandstorm started.',
      'While the wind was blowing, the camels were lying close together.',
      'He and his friends were sitting behind the camels, waiting for the storm to end.',
      'When the sky was clear again, they saw an oasis that was not on their map.',
      'Grandfather says, "I didn\'t have a camera then. What a pity!"',
      'I wish I could travel with a caravan too.'],
      ask: [A('What happened when he was leading a caravan?', 'A sandstorm started', 'A camel got lost', 'It started to rain', 1), A('What did they see when the sky was clear?', 'An oasis', 'A city', 'A river', 4), T('Grandfather had a camera at that time.', false, 5)] },
  },
  mountain: {
    7: { title: 'Mountain soup', lines: [
      'On cold days, the people of the mountain lodge make a hot soup.',
      'You need some potatoes, two onions and a lot of carrots.',
      'You also need some meat, but you don\'t need any rice.',
      'How much water do you need? About two litres.',
      'How many potatoes? Four big ones.',
      'Cook everything for an hour, and the whole lodge will smell delicious.'],
      ask: [A('How much water do you need?', 'About two litres', 'About one litre', 'About five litres', 3), A('How many potatoes do you need?', 'Four', 'Two', 'Six', 4), T('You need some rice for the soup.', false, 2)] },
    9: { title: 'My best adventure', lines: [
      'I have visited the snowy mountain three times.',
      'I have climbed to the watchtower, and I have seen the frozen lake from above.',
      'I have never been inside the ice cave, because it was closed every time.',
      'This year, Freya has opened the cave for small groups.',
      'My parents have already booked a visit for next month.',
      'Have you ever seen an ice cave?',
      'If not, you should go there one day.'],
      ask: [A('How many times has the writer visited the mountain?', 'Three times', 'Twice', 'Once', 0), T('The writer has been inside the ice cave.', false, 2), A('Who has opened the cave?', 'Freya', 'Henrik', 'The writer\'s parents', 3)] },
  },
  ruins: {
    7: { title: 'A visit to the old school', lines: [
      'On Monday, our class visited an old school in the ruins.',
      'We arrived at nine o\'clock in the morning.',
      'The school stands on a small hill, next to the library.',
      'In the main room, there are old desks and a big map on the wall.',
      'Professor Finn told us that children studied there in the past.',
      'We had lunch in the garden at noon and went home at three.'],
      ask: [A('When did the class arrive?', "At nine o'clock", "At noon", "At three o'clock", 1), A('What is on the wall?', 'A big map', 'A clock', 'A picture', 3), T('They had lunch in the main room.', false, 5)] },
    9: { title: 'Then and now', lines: [
      'Fifty years ago, people in the old city used to work in the fields all day.',
      'Most families preferred living together in one big house.',
      'Children enjoyed playing outside, and they learned to make toys from wood.',
      'Today, many young people choose to work in offices or online.',
      'They often decide to live in small flats in the new town.',
      'However, they still love visiting their grandparents at weekends.',
      'Some of them even want to learn the old crafts again.'],
      ask: [A('Where did people use to work?', 'In the fields', 'In offices', 'Online', 0), A('What did children learn to make?', 'Toys from wood', 'Clothes', 'Bread', 2), T('Young people never visit their grandparents.', false, 5)] },
  },
  sky: {
    7: { title: 'Getting around the sky', lines: [
      'In the Sky Kingdom, there are no cars and no buses.',
      'People travel by cloud boat or walk across the bridges.',
      'It is about two kilometres from the gate to the palace.',
      'You should always hold the rail when you cross a bridge.',
      'You shouldn\'t run, and you shouldn\'t lean over the edge.',
      'The cloud boats are slow, but they are safe and fun.'],
      ask: [A('How far is it from the gate to the palace?', 'About two kilometres', 'About ten kilometres', 'About two hundred metres', 2), T('There are buses in the Sky Kingdom.', false, 0), A('What should you do when you cross a bridge?', 'Hold the rail', 'Run fast', 'Lean over the edge', 3)] },
    9: { title: 'Questions at the Sun Stone', lines: [
      'Last week, our class went to see the Sun Stone, a natural wonder of the sky.',
      'A guide showed us how the stone shines when the sun rises.',
      'Mai asked the guide if the stone was hot.',
      'The guide said that it was cool, even at noon.',
      'Kit asked whether people could touch it.',
      'The guide answered that visitors could touch it, but only with dry hands.',
      'I asked if we could come back at sunrise, and she said yes.'],
      ask: [A('What did Mai ask?', 'If the stone was hot', 'If people could touch it', 'If they could come back', 2), T('Visitors can touch the stone with wet hands.', false, 5), A('When does the stone shine?', 'When the sun rises', 'At midnight', 'When it rains', 1)] },
  },
  fairy: {
    7: { title: 'Film night on the isle', lines: [
      'Last Friday, there was a film night near the old mill.',
      'The film was about a small fairy who saved her forest.',
      'Although it was a cartoon, adults enjoyed it too.',
      'The music was beautiful; however, the ending was a little sad.',
      'Though it was cold outside, nobody went home early.',
      'Next month, they will show a funny film about a dragon.'],
      ask: [A('Where was the film night?', 'Near the old mill', 'At the school', 'In the forest', 0), T('The ending of the film was very happy.', false, 3), A('What will the next film be about?', 'A dragon', 'A fairy', 'A robot', 5)] },
    9: { title: 'A trip to the fairy isle', lines: [
      'The fairy isle is a place which attracts many tourists every year.',
      'Fern, who works at the waterfall, guides visitors along the path.',
      'The mill that stands on the hill is more than a hundred years old.',
      'Bramble, whose family owns the mill, sells honey to visitors.',
      'The flowers which grow by the Moon Pond open only at night.',
      'Tourists who stay until dark can see them glow.',
      'It is a trip that you will never forget.'],
      ask: [A('Who guides visitors along the path?', 'Fern', 'Bramble', 'A tourist', 1), A('How old is the mill?', 'More than a hundred years old', 'Ten years old', 'Fifty years old', 2), T('The flowers by the Moon Pond open in the morning.', false, 4)] },
  },
  volcano: {
    7: { title: 'The fire festival', lines: [
      'Every summer, the valley has a fire festival.',
      'Do people dance? Yes, they do. They dance around a big fire.',
      'Is the festival dangerous? No, it isn\'t. The rangers keep everyone safe.',
      'Can children join? Yes, they can, but they must stay with an adult.',
      'Does it end late? Yes, it does. It ends at midnight with lanterns.',
      'Visitors from many lands come to see it.'],
      ask: [A('When is the fire festival?', 'Every summer', 'Every winter', 'Every month', 0), T('The festival is dangerous.', false, 2), A('How does the festival end?', 'With lanterns', 'With a race', 'With a song', 4)] },
    9: { title: 'Many kinds of English', lines: [
      'Visitors who come to the fire festival speak English in many different ways.',
      'A man who came from Australia called everyone "mate".',
      'A girl that came from India used some words that I did not know.',
      'The guide whom we met at the gate spoke slowly and clearly.',
      'I learned that the English which people use around the world is not always the same.',
      'It is the language that helps us all to understand each other.',
      'Now I want to learn more about World Englishes.'],
      ask: [A('Who called everyone "mate"?', 'A man from Australia', 'A girl from India', 'The guide', 1), A('How did the guide speak?', 'Slowly and clearly', 'Very fast', 'Very quietly', 3), T('English is always the same around the world.', false, 4)] },
  },
  crystal: {
    7: { title: 'Energy in the cave', lines: [
      'The miners in the Crystal Cave are using a new kind of energy.',
      'Right now, they are testing lamps that get power from crystals.',
      'The crystals are glowing, so the miners don\'t need oil lamps.',
      'Next week, they are building a small water wheel in the tunnel.',
      'It will make electricity from the underground river.',
      'Juno says that clean energy is the future of the cave.'],
      ask: [A('What are the miners testing now?', 'Lamps that get power from crystals', 'New carts', 'A new tunnel', 1), A('What are they building next week?', 'A water wheel', 'A bridge', 'A house', 3), T('The miners still need oil lamps.', false, 2)] },
    9: { title: 'The Glow Lake', lines: [
      'The Glow Lake, which lies in the middle of the cave, shines blue at night.',
      'Its water, which comes from deep underground, is very cold.',
      'Opal, who has lived near the lake for ten years, studies the tiny creatures in it.',
      'These creatures, which are smaller than a grain of rice, make the light.',
      'The cave, whose walls are full of crystals, protects them from the sun.',
      'Scientists, who visit every spring, say that the lake is a treasure of our planet.',
      'We must keep it clean for the future.'],
      ask: [A('What makes the light of the lake?', 'Tiny creatures', 'The crystals', 'Lamps under the water', 3), A('How long has Opal lived near the lake?', 'For ten years', 'For two years', 'For twenty years', 2), T('The water of the lake is warm.', false, 1)] },
  },
  city: {
    7: { title: 'A trip in the future', lines: [
      'In the future, people in our city will travel by flying bus.',
      'The buses will be quiet, and they won\'t use petrol.',
      'My brother says, "The window seat is mine!"',
      'I tell him, "No, it is yours today, but tomorrow it is mine."',
      'Our grandparents think that the trip will be too fast for them.',
      'I think that flying buses will be the best way to travel.'],
      ask: [A('How will people travel in the future?', 'By flying bus', 'By train', 'By boat', 0), T('The flying buses will use petrol.', false, 1), A('What do the grandparents think?', 'The trip will be too fast', 'The bus will be too slow', 'The seats will be too small', 4)] },
    9: { title: 'Nova\'s advice on devices', lines: [
      'Many students in the Future City spend hours on their devices.',
      'Nova suggested switching off all screens one hour before bed.',
      'She also advised us to keep our phones out of the bedroom.',
      'The school nurse recommended that students should take a break every forty minutes.',
      'Bolt suggested that we should use a timer to remember the breaks.',
      'Since then, I have slept better and my eyes feel less tired.',
      'I would recommend trying it for a week.'],
      ask: [A('What did Nova suggest?', 'Switching off screens before bed', 'Buying a new phone', 'Studying all night', 1), A('How often should students take a break?', 'Every forty minutes', 'Every two hours', 'Every ten minutes', 3), T('The writer sleeps worse now.', false, 5)] },
  },
  dream: {
    7: { title: 'Visitors from English-speaking countries', lines: [
      'Last month, the Dream Kingdom had visitors from three English-speaking countries.',
      'A family came from the UK, a teacher came from Canada, and two students came from Australia.',
      'The family from the UK brought a book about the history of London.',
      'The teacher from Canada showed us photos of a lake with an island in the middle.',
      'The students from Australia talked about the animals there, like the kangaroo.',
      'We learned a lot about the world in one week.'],
      ask: [A('Where did the teacher come from?', 'Canada', 'The UK', 'Australia', 1), A('What did the family bring?', 'A book about London', 'Photos of a lake', 'A toy kangaroo', 2), T('The visitors stayed for a month.', false, 5)] },
    9: { title: 'Choosing a career', lines: [
      'Luma, who is sixteen, is thinking about her future career.',
      'She wants to become a doctor because she likes helping people.',
      'However, she is not good at Science, so she studies it every evening.',
      'Although it is hard, she never gives up.',
      'Her cousin works as a pilot, so Luma also thinks about flying planes.',
      'Since she loves both jobs, she has decided to try a summer course in each one.',
      'She believes that hard work will help her make the right choice.'],
      ask: [A('Why does Luma want to become a doctor?', 'She likes helping people', 'She is good at Science', 'Her cousin is a doctor', 1), A('What does her cousin do?', 'He is a pilot', 'He is a doctor', 'He is a teacher', 4), T('Luma gives up when Science is hard.', false, 3)] },
  },
};
for (const [land, g] of Object.entries(R79)) Object.assign(READINGS[land], g);

/** The passage of a land for a child's grade (6, 7, 8 or 9), or null. */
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
