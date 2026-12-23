// (14/12, Gói 3 of docs/PHE_BINH_TOAN_DIEN_2026-12-13.md, B1) People who live at the FAR landmarks of maps 4-12, so the child has a
// reason to cross the land (before this every person of a land stood within ~30 m of its portal). Two of them a land:
//   1. the first one asks the child to read a page of their notebook about their landmark (four lines, two questions), then gives a
//      short message for the second one, who lives at a landmark on the other side of the land;
//   2. the second one asks one question about the message: the child must have read it.
// Original texts. `easy` for grades 6-7, `hard` for grades 8-9, line for line (a question points at one line of both); in `ask`, the
// FIRST option is the right one (the game shuffles) and `line` is the line that holds the answer. The grammar of each land follows its
// letter (core/letters.js): directions and comparing in the desert, comparing and "must" on the mountain, the past in the ruins.
// Pure data and rules (node tests read them); the people are drawn by main.js like the other friends (game/content.js FRIENDS).
const A = (q, right, wrong1, wrong2, line) => ({ q, options: [right, wrong1, wrong2], line });

export const RESIDENTS = {
  desert: [
    { id: 'amir', who: 'Amir', file: 'npc_desert_guide_v01', at: [41.2, -1.6, 2.4], landmark: 'obelisk', to: 'nadia',
      hello: { en: 'Hello! I am Amir. I guide the caravans across the desert.', vi: 'Amir dẫn đường cho các đoàn lạc đà qua sa mạc.' },
      note: { title: "Amir's map notes", intro: 'I write everything about the obelisk in my notebook. Will you read this page?',
        easy: ['The obelisk is east of the town.', 'It is taller than the palm trees.', 'From here, the Sun Temple is north-west and the Sand Ruins are west.', 'Water is cheap at the oasis, but it is expensive out here.'],
        hard: ['The obelisk stands far to the east of the town, on the old caravan road.', 'It is much taller than the palm trees, so travellers can see it from far away.', 'From here, the Sun Temple lies to the north-west and the Sand Ruins lie to the west.', 'Water is cheap at the oasis, but out here it is more expensive than gold.'],
        ask: [A('What is the obelisk taller than?', 'The palm trees', 'The Sun Temple', 'The camels', 1), A('Where is water cheap?', 'At the oasis', 'At the obelisk', 'At the Sand Ruins', 3)] },
      message: { intro: 'Could you take a message to Nadia? She works in the Sand Ruins, far to the west.',
        easy: ['Nadia, the wind is strong today.', 'Please come back to the town before sunset. Amir'],
        hard: ['Nadia, the wind is getting stronger, and a sandstorm may come tonight.', 'Please come back to the town before sunset. Amir'],
        ask: A('When must Nadia come back to the town?', 'Before sunset', 'At midnight', 'Tomorrow morning', 1) } },
    { id: 'nadia', who: 'Nadia', file: 'npc_sora_girl_v01', tint: { hair: '#3a2416', top: '#e8b860', bottom: '#8a5a3a' }, at: [-42.6, -15.6, -1.2], landmark: 'ruins', from: 'amir',
      hello: { en: 'Hi! I am Nadia. I dig for old pots in the Sand Ruins.', vi: 'Nadia đào tìm bình gốm cổ ở Tàn tích Cát.' },
      wait: { en: 'Have you met Amir at the obelisk? He always has news.', vi: 'Con đã gặp Amir ở Cột đá phía đông chưa? Chú ấy luôn có tin.' },
      thanks: { en: 'Before sunset? Then I must hurry. Thank you! This old arch is older than the town, you know.', vi: 'Nadia cảm ơn con đã mang lời nhắn tới. Cổng đá cổ này còn có trước cả thị trấn.' } },
  ],
  mountain: [
    { id: 'freya', who: 'Freya', file: 'npc_bella_girl_v01', tint: { hair: '#d8b070', top: '#c0392b', bottom: '#2c3e70' }, at: [36.4, 12.6, 2.8], landmark: 'tower', to: 'henrik',
      hello: { en: 'Hello up there! I am Freya. I keep watch from this tower.', vi: 'Freya canh núi từ tháp canh này.' },
      note: { title: "Freya's watch book", intro: 'Every day I write what I see from the tower. Will you read today\'s page?',
        easy: ['I watch the mountain from this tower every day.', 'Today, the summit is higher than the clouds.', 'The north road is colder than the valley road.', 'You must not climb when the wind is strong.'],
        hard: ['I keep watch over the mountain from this tower every single day.', 'This morning the summit is even higher than the clouds, so it looks like an island.', 'The north road is much colder than the valley road, because the sun never reaches it.', 'Nobody must climb when the wind is strong: it can blow you off the path.'],
        ask: [A('What is higher than the clouds today?', 'The summit', 'The tower', 'The lodge', 1), A('When must you not climb?', 'When the wind is strong', 'When the sun is out', 'In the morning', 3)] },
      message: { intro: 'Could you take a message to Henrik? He keeps his sheep near the Ice Cave, far to the west.',
        easy: ['Henrik, I can see snow clouds in the north.', 'Please bring the sheep into the cave tonight. Freya'],
        hard: ['Henrik, I can see heavy snow clouds coming from the north.', 'Please bring the sheep into the cave before it gets dark. Freya'],
        ask: A('Where must Henrik bring the sheep?', 'Into the cave', 'To the lodge', 'Up the tower', 1) } },
    { id: 'henrik', who: 'Henrik', file: 'npc_ben_merchant_v03', tint: { hair: '#8a5a2a', top: '#3a6a4a', bottom: '#5a4030' }, at: [-44.2, -23.8, 0.4], landmark: 'cave', from: 'freya',
      hello: { en: 'Hello! I am Henrik. My sheep like the grass near the Ice Cave.', vi: 'Henrik chăn cừu gần Hang Băng.' },
      wait: { en: 'Freya watches the weather from the tower in the east. Have you seen her?', vi: 'Cô Freya ở tháp canh phía đông theo dõi thời tiết. Con gặp cô ấy chưa?' },
      thanks: { en: 'Into the cave? Good idea: it is warmer than the hillside. Thank you, little hero!', vi: 'Henrik cảm ơn con: trong hang ấm hơn ngoài sườn núi.' } },
  ],
  ruins: [
    { id: 'theo', who: 'Theo', file: 'npc_professor_v02', tint: { hair: '#5a5a5a', top: '#5a3a7a', bottom: '#3a3040' }, at: [-34.6, 5.6, 2.6], landmark: 'library', to: 'clio',
      hello: { en: 'Good day! I am Theo. I study the old books of the Lost Library.', vi: 'Theo nghiên cứu sách cổ của Thư viện bị lãng quên.' },
      note: { title: 'A page from the library', intro: 'I found this page in the library. It tells the story of the books. Will you read it?',
        easy: ['Long ago, this library had a thousand books.', 'Children came here every morning to read.', 'One night, a big storm broke the roof.', 'The people carried the books to the tower in the east.'],
        hard: ['Long ago, this library held more than a thousand books.', 'Every morning, the children of the city came here to read and to copy maps.', 'One winter night, a terrible storm broke the roof and let the rain in.', 'So the people carried every dry book to the tower in the east.'],
        ask: [A('How many books did the library have?', 'A thousand', 'A hundred', 'Ten thousand', 0), A('What broke the roof?', 'A storm', 'A stone giant', 'A fire', 2)] },
      message: { intro: 'Could you take a message to Clio? She is at the Fallen Tower, far to the east.',
        easy: ['Clio, I found an old map in the library.', 'It shows a door under the tower. Theo'],
        hard: ['Clio, yesterday I found an old map between two books in the library.', 'It shows a secret door under the tower, so please look for it. Theo'],
        ask: A('What did Theo find in the library?', 'An old map', 'A blue pen', 'A gold coin', 0) } },
    { id: 'clio', who: 'Clio', file: 'npc_herbalist_v02', tint: { hair: '#c86a3a', top: '#4a8a8a', bottom: '#6a5a40' }, at: [37.2, -19.4, -2.2], landmark: 'tower', from: 'theo',
      hello: { en: 'Hello! I am Clio. I draw pictures of the Fallen Tower.', vi: 'Clio vẽ tranh Tháp đổ.' },
      wait: { en: 'Theo works in the Lost Library, on the other side of the ruins. He finds old things there.', vi: 'Thầy Theo làm việc ở Thư viện phía tây, bên kia khu di tích.' },
      thanks: { en: 'A door under the tower? I looked yesterday and I saw nothing. I will look again! Thank you.', vi: 'Clio cảm ơn con. Cô sẽ tìm lại cánh cửa dưới chân tháp.' } },
  ],
  // (14/12, turn 121, Gói 3 cluster 7-9) the future in the sky, orders in the fairy isle, warnings in the volcano valley (as their letters)
  sky: [
    { id: 'orla', who: 'Orla', file: 'npc_mia_tailor_v02', at: [39.8, 6.4, 0.86], landmark: 'belltower', to: 'pell',
      hello: { en: 'Hello! I am Orla. I ring the bells of the Sky Kingdom.', vi: 'Orla là người kéo chuông của Vương quốc trên Trời.' },
      note: { title: "Orla's bell book", intro: 'I write my plans for the bells in this book. Will you read tomorrow\'s page?',
        easy: ['Tomorrow I will ring the big bell at sunrise.', 'At noon, the children will come to the tower.', 'They are going to ring the small bells with me.', 'In the evening, I will clean the bells.'],
        hard: ['Tomorrow I will ring the big bell as soon as the sun rises.', 'At noon, the children of the palace will come up to the tower.', 'They are going to ring the small bells with me, one after another.', 'In the evening, when everyone has gone, I will clean every bell.'],
        ask: [A('When will Orla ring the big bell?', 'At sunrise', 'At noon', 'In the evening', 0), A('Who is going to ring the small bells with her?', 'The children', 'The king', 'The birds', 2)] },
      message: { intro: 'Could you take a message to Pell? He watches the sky from the lookout, far to the west.',
        easy: ['Pell, a big storm cloud will come from the south tonight.', 'Please light the lamp on the lookout. Orla'],
        hard: ['Pell, I think a big storm cloud will come from the south tonight.', 'Please light the lamp on the lookout before it gets dark. Orla'],
        ask: A('What will come from the south tonight?', 'A big storm cloud', 'A flock of birds', 'The king\'s ship', 0) } },
    { id: 'pell', who: 'Pell', file: 'npc_minh_boy_v01', at: [-39.6, 2.8, -0.94], landmark: 'lookout', from: 'orla',
      hello: { en: 'Hi! I am Pell. I watch the clouds and the stars from the lookout.', vi: 'Pell canh mây và sao trên Đài quan sát.' },
      wait: { en: 'Orla rings the bells in the tower in the east. She always knows the weather.', vi: 'Cô Orla kéo chuông ở tháp phía đông, cô ấy luôn biết thời tiết.' },
      thanks: { en: 'A storm cloud? Then I will light the lamp right now. Thank you!', vi: 'Pell cảm ơn con: cậu sẽ thắp đèn trên đài ngay.' } },
  ],
  fairy: [
    { id: 'bramble', who: 'Bramble', file: 'npc_forest_herbalist', at: [43.4, 10.9, 2.65], landmark: 'mill', to: 'fern',
      hello: { en: 'Hello, hello! I am Bramble. I bake flower bread at the old mill.', vi: 'Bramble nướng bánh mì hoa ở cối xay.' },
      note: { title: "Bramble's recipe", intro: 'This is my recipe for flower bread. Will you read it with me?',
        easy: ['Take two cups of flour from the mill.', 'Add a spoon of honey and a cup of water.', 'Mix it slowly with a wooden spoon.', 'Do not open the oven before the bread is ready!'],
        hard: ['First, take two cups of fresh flour from the mill.', 'Then add one spoon of honey and a cup of cool water.', 'Mix everything slowly with a wooden spoon until it is soft.', 'Never open the oven before the bread is ready, or it will fall!'],
        ask: [A('How many cups of flour do you need?', 'Two', 'One', 'Five', 0), A('What must you not do?', 'Open the oven too early', 'Use a wooden spoon', 'Add honey', 3)] },
      message: { intro: 'Could you take a message to Fern? She lives by the waterfall, far to the west.',
        easy: ['Fern, please bring me a bucket of water from the waterfall.', 'Do not fill it to the top! Bramble'],
        hard: ['Fern, could you please bring me a bucket of water from the waterfall?', 'Do not fill it to the top, or it will be too heavy. Bramble'],
        ask: A('What does Bramble want?', 'A bucket of water', 'Two cups of flour', 'A wooden spoon', 0) } },
    { id: 'fern', who: 'Fern', file: 'npc_lily_druid_v02', at: [-45.7, -5.5, -1.34], landmark: 'waterfall', from: 'bramble',
      hello: { en: 'Hi! I am Fern. I look after the waterfall and the frogs.', vi: 'Fern trông thác nước và lũ ếch.' },
      wait: { en: 'Bramble bakes bread at the old mill in the east. It smells so good!', vi: 'Bác Bramble nướng bánh ở cối xay phía đông, thơm lắm!' },
      thanks: { en: 'A bucket of water, not too full. I can do that! Thank you.', vi: 'Fern cảm ơn con: cô sẽ mang nước tới cối xay.' } },
  ],
  volcano: [
    { id: 'magnus', who: 'Magnus', file: 'npc_forge_blacksmith_v01', at: [-41.9, -12.9, -2.75], landmark: 'tower', to: 'rhea',
      hello: { en: 'Stop there, young hero! I am Magnus. I watch the fire mountain from this tower.', vi: 'Magnus canh núi lửa từ chòi canh này.' },
      note: { title: "Magnus's warnings", intro: 'I write every warning in this book. Read today\'s page, please. It is important!',
        easy: ['Lava comes down the mountain every evening.', 'You must not walk near the red rocks.', 'You must carry water with you.', 'Do not touch the black stones: they are very hot.'],
        hard: ['Every evening, lava comes slowly down the side of the mountain.', 'You must not walk near the red rocks, because the ground there can break.', 'You must always carry water with you in this valley.', 'Never touch the black stones: they stay hot for many hours.'],
        ask: [A('When does the lava come down?', 'Every evening', 'Every morning', 'Once a year', 0), A('What must you carry?', 'Water', 'A torch', 'A map', 2)] },
      message: { intro: 'Could you take a message to Rhea? She explores the Ash Cave, far to the east.',
        easy: ['Rhea, the mountain is smoking more today.', 'You must leave the cave before noon. Magnus'],
        hard: ['Rhea, the mountain is smoking much more than usual today.', 'You must leave the cave before noon, and do not go back tonight. Magnus'],
        ask: A('When must Rhea leave the cave?', 'Before noon', 'After dark', 'Tomorrow', 1) } },
    { id: 'rhea', who: 'Rhea', file: 'npc_hana_orchard_v01', at: [44.8, -7.7, 1.25], landmark: 'cave', from: 'magnus',
      hello: { en: 'Hello! I am Rhea. I look for shining stones in the Ash Cave.', vi: 'Rhea tìm đá phát sáng trong Hang tro.' },
      wait: { en: 'Magnus keeps watch from the tower in the west. He knows when the mountain is angry.', vi: 'Chú Magnus canh ở chòi phía tây, chú biết khi nào núi lửa nổi giận.' },
      thanks: { en: 'Before noon? Then I must go now. Thank you for coming all this way!', vi: 'Rhea cảm ơn con: cô sẽ ra khỏi hang ngay.' } },
  ],
  // (16/12, Gói 3 cụm 10-12) the cave: "will" and "might" (Unit 10, houses and talking in the future)
  crystal: [
    { id: 'juno', who: 'Juno', file: 'npc_sora_girl_v01', tint: { hair: '#2a2440', top: '#4ab8d8', bottom: '#3a3a6a' }, at: [40.5, -21.5, 1.66], landmark: 'blue', to: 'otto',
      hello: { en: 'Hi! I am Juno. I listen to the Echo Crystal: it can carry voices across the whole cave.', vi: 'Juno nghe Tinh thể Vọng: nó truyền được giọng nói khắp hang.' },
      note: { title: "Juno's plans", intro: 'I am writing my plans for a house of the future. Will you read them with me?',
        easy: ['In the future, I will live in a house inside a crystal.', 'My house will have solar energy and a smart clock.', 'A robot will do the housework for me.', 'I will send voice messages through the Echo Crystal.'],
        hard: ['In twenty years, I think I will live in a hi-tech house inside a great crystal.', 'It will get all its power from solar energy, and a smart clock will wake me up.', 'A home robot will do the housework, so I will have more time to explore.', 'Instead of phones, people will send voice messages through the Echo Crystal.'],
        ask: [A('Where will Juno live in the future?', 'Inside a crystal', 'Under the lake', 'On the moon', 0), A('Who will do the housework?', 'A robot', "Juno's mum", 'Otto', 2)] },
      message: { intro: 'Could you take a message to Otto? He looks after the Whisper Crystal, far to the west.',
        easy: ['Otto, the Echo Crystal is very quiet today.', 'I might call you at seven tonight. Juno'],
        hard: ['Otto, the Echo Crystal has been very quiet since this morning.', 'If it works again, I might call you at seven tonight. Juno'],
        ask: A('When might Juno call Otto?', 'At seven tonight', 'At noon', 'Tomorrow morning', 1) } },
    { id: 'otto', who: 'Otto', file: 'npc_bram_blacksmith_v01', tint: { hair: '#5a4a3a', top: '#7a5ab0', bottom: '#3a3050' }, at: [-45.5, -16.3, -2.55], landmark: 'purple', from: 'juno',
      hello: { en: 'Hello there! I am Otto. I keep the Whisper Crystal clean and shiny.', vi: 'Otto giữ cho Tinh thể Thì thầm sạch và sáng.' },
      wait: { en: 'Juno studies the Echo Crystal in the east. The two crystals can talk to each other!', vi: 'Cô Juno nghiên cứu Tinh thể Vọng ở phía đông; hai tinh thể nói chuyện được với nhau.' },
      thanks: { en: 'At seven? Then I will stay by the crystal tonight. Thank you, little messenger!', vi: 'Otto cảm ơn con: tối nay chú sẽ ngồi chờ bên tinh thể.' } },
  ],
  // the city: "if" (Unit 11, a greener world, science and technology)
  city: [
    { id: 'ivy', who: 'Ivy', file: 'npc_herbalist_v02', tint: { hair: '#6a3a1a', top: '#4aa860', bottom: '#2c5a40' }, at: [-39.9, 0.4, -1.95], landmark: 'factory', to: 'hugo',
      hello: { en: 'Hi! I am Ivy. I teach the factory robots to go green.', vi: 'Ivy dạy các rô-bốt trong nhà máy sống xanh.' },
      note: { title: "Ivy's green rules", intro: 'These are the green rules for every robot in the factory. Can you read them with me?',
        easy: ['If we recycle old robots, we will save a lot of metal.', 'If you use a reusable bag, there will be less plastic.', 'Please turn off the lights when you leave a room.', 'Put glass and paper in the recycling bin.'],
        hard: ['If we recycle the old robots, we will save a lot of metal and energy.', 'If everybody uses reusable bags, there will be much less plastic in the city.', 'Robots must turn off the lights when they leave a room, or we will waste power.', 'Glass, paper and plastic go in the recycling bin, not in the rubbish.'],
        ask: [A('What will we save if we recycle old robots?', 'Metal', 'Water', 'Time', 0), A('Where do glass and paper go?', 'In the recycling bin', 'In the river', 'Under the bed', 3)] },
      message: { intro: 'Could you take a message to Hugo? He flies rockets at the Spaceport, far to the east.',
        easy: ['Hugo, the factory has new solar batteries.', 'If you come before five, you can have two. Ivy'],
        hard: ['Hugo, the factory has just made ten new solar batteries.', 'If you come before five, you can take two for your rocket. Ivy'],
        ask: A('When must Hugo come for the batteries?', 'Before five', 'After dark', 'At noon', 1) } },
    { id: 'hugo', who: 'Hugo', file: 'npc_minh_boy_v01', tint: { hair: '#2a2a2a', top: '#e8eef8', bottom: '#3a5a9a' }, at: [46.2, 6.8, 2.26], landmark: 'port', from: 'ivy',
      hello: { en: 'Hello! I am Hugo, a rocket pilot. Welcome to the Spaceport!', vi: 'Hugo là phi công lái tên lửa ở Sân bay vũ trụ.' },
      wait: { en: 'Ivy works at the Robot Factory in the west. She makes everything greener!', vi: 'Cô Ivy làm ở Nhà máy rô-bốt phía tây; cô làm cho mọi thứ xanh hơn.' },
      thanks: { en: 'New solar batteries? If I hurry, I will be there before five. Thank you!', vi: 'Hugo cảm ơn con: anh sẽ tới lấy pin trước năm giờ.' } },
  ],
  // the dream kingdom: "can", "could", "might" and the biggest, the reddest (Unit 12, robots and other planets)
  dream: [
    { id: 'basil', who: 'Basil', file: 'npc_tom_elder_v04', tint: { hair: '#d8d8e8', top: '#5a4ab0', bottom: '#2c2850' }, at: [-42.6, -8.8, -2.94], landmark: 'bridge', to: 'wren',
      hello: { en: 'Good evening! I am Basil. From the Moon Bridge I can see every planet.', vi: 'Ông Basil ngắm các hành tinh từ Cầu Trăng.' },
      note: { title: "Basil's star book", intro: "I write about the planets in my star book. Will you read tonight's page?",
        easy: ['Mars is the reddest planet in the sky.', 'Jupiter is the biggest planet of all.', 'There might be water on other planets.', 'One day, people could live on Mars.'],
        hard: ['Mars is the reddest planet, and you can see it clearly on a dark night.', 'Jupiter is the biggest planet in our solar system: more than a thousand Earths could fit inside it.', 'Scientists think there might be water under the ground on Mars.', 'One day, people may be able to live there in special houses.'],
        ask: [A('Which is the biggest planet?', 'Jupiter', 'Mars', 'Venus', 1), A('What colour is Mars?', 'Red', 'Blue', 'Green', 0)] },
      message: { intro: 'Could you take a message to Wren? She makes pillows and blankets in the Pillow Garden, far to the east.',
        easy: ['Wren, tonight is the coldest night of the year.', 'Can you bring me your warmest blanket? Basil'],
        hard: ['Wren, tonight is the coldest night that I can remember.', 'Could you bring your warmest blanket to the bridge, so I can watch the stars all night? Basil'],
        ask: A('What does Basil want from Wren?', 'Her warmest blanket', 'Her softest pillow', 'A cup of tea', 1) } },
    { id: 'wren', who: 'Wren', file: 'npc_rose_baker_v03', tint: { hair: '#c86a8a', top: '#f4c8e0', bottom: '#9a8ad8' }, at: [43.2, -8.7, 3.05], landmark: 'garden', from: 'basil',
      hello: { en: 'Hello, sleepy traveller! I am Wren. I make the softest pillows in the kingdom.', vi: 'Wren làm những chiếc gối mềm nhất vương quốc.' },
      wait: { en: 'Basil watches the planets from the Moon Bridge in the west. He never sleeps!', vi: 'Ông Basil ngắm các hành tinh ở Cầu Trăng phía tây; ông chẳng bao giờ ngủ.' },
      thanks: { en: 'My warmest blanket? I will take it to him right now. Thank you, dear!', vi: 'Wren cảm ơn con: cô mang chăn ấm nhất tới cho ông ngay.' } },
  ],
};

/** EXP of each job as a share of the level bar (paid through learnExp, like the other learning), and gold. */
export const PAY = { note: 0.12, message: 0.1, gold: 20 };

const rec = (p) => (p.residents || (p.residents = {}));      // profile.residents = { [id]: { note: 1, msg: 1 } }: new in Dec 2026; an older save has none
export const all = () => Object.entries(RESIDENTS).flatMap(([land, list]) => list.map((r) => ({ ...r, land })));
export const byId = (id) => all().find((r) => r.id === id) || null;
export const linesOf = (part, grade) => (grade >= 8 ? part.hard : part.easy);
/** What a resident does when the child talks to them:
 *  'note'    the first one: the notebook page is still to be read
 *  'carry'   the first one: the page is read, the message waits to be taken (the child carries it)
 *  'deliver' the second one: the child carries the message for them
 *  'wait'    the second one: nothing for them yet
 *  'done'    nothing more (they chat) */
export function stateOf(p, id) {
  const r = byId(id); if (!r) return 'done'; const s = rec(p);
  if (r.to) return !(s[r.id] && s[r.id].note) ? 'note' : !(s[r.to] && s[r.to].msg) ? 'carry' : 'done';
  const giver = byId(r.from); if (s[r.id] && s[r.id].msg) return 'done';
  return giver && s[giver.id] && s[giver.id].note ? 'deliver' : 'wait';
}
export function markNote(p, id) { const s = rec(p); s[id] = { ...(s[id] || {}), note: 1 }; }
export function markMessage(p, id) { const s = rec(p); s[id] = { ...(s[id] || {}), msg: 1 }; }
/** The question of a part with its options shuffled: { q, options, a }. */
export function question(item, rnd = Math.random) {
  const order = [0, 1, 2].sort(() => rnd() - 0.5);
  return { q: item.q, options: order.map((i) => item.options[i]), a: order.indexOf(0), line: item.line };
}
/** Who has something for the child in this land (for the "!" marks of the minimap): ids whose state is 'note' or 'deliver'. */
export const waiting = (p, land) => (RESIDENTS[land] || []).filter((r) => ['note', 'deliver'].includes(stateOf(p, r.id))).map((r) => r.id);
