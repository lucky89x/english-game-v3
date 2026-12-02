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
    P(['The shopkeeper gives Nori some hot tea. "There is a lighthouse at the end of the river," she says. "A boy lives near it."'],
      ['The shopkeeper gives Nori a cup of hot tea. "If you follow the river to the sea, you will see a lighthouse," she says.', '"A boy lives near it with his grandfather."'],
      'What is at the end of the river?', 'A lighthouse', 'A school', 'A market'),
    P(['The rain stops. Nori walks faster than before. In the evening she can smell the sea.'],
      ['As soon as the rain stops, Nori sets off again, walking faster than before.', 'By the evening the air smells of salt, and she knows that the sea is near.'],
      'What is near in the evening?', 'The sea', 'The shop', 'The bridge'),
    P(['Nori sleeps in a boat house. In the morning she sees the lighthouse. It is taller than every tree.'],
      ['That night Nori sleeps in an empty boat house.', 'When she wakes up, she can see the lighthouse far away: it is taller than any tree she has ever seen.'],
      'Where does Nori sleep?', 'In a boat house', 'In the lighthouse', 'Under a tree'),
    P(['The lighthouse is on a little island. Nori cannot swim there. She must find a boat.'],
      ['The lighthouse stands on a little island, and the water around it is too deep and too cold for swimming.', 'Nori will have to find a boat.'],
      'What must Nori find?', 'A boat', 'A bridge', 'A map'),
    P(['The old fisherman is at the beach! "I will take you," he says. They row to the island together.'],
      ['To her surprise, the old fisherman from the river is at the beach.', '"I thought you might need some help," he says, and they row across to the island together.'],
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
/** What the save keeps: how many pages the child has heard and the day of the last one (profile.serial; absent in old saves). */
export const serial = (p) => (p.serial && typeof p.serial === 'object' ? p.serial : (p.serial = { n: 0, day: 0 }));
/** The page Mai can read today (0-based), or -1: one page a day, none after the last. `today` is the day number of core/review.js. */
export function pageDue(p, today) { const s = p.serial || { n: 0, day: 0 }; return (s.n || 0) < STORY.pages.length && s.day !== today ? (s.n || 0) : -1; }
/** The lines and the question of a page for a grade. */
export function pageOf(n, grade) { const g = STORY.pages[n]; return g ? { no: n + 1, of: STORY.pages.length, lines: grade >= 8 ? g.hard : g.easy, ask: g.ask } : null; }
/** The page has been read today (whatever the answer was). */
export function turnPage(p, today) { if (pageDue(p, today) < 0) return false; const s = serial(p); s.n = (s.n || 0) + 1; s.day = today; return true; }
/** The question of a page with its options shuffled: { q, options, a }. */
export function storyQuestion(n, rnd = Math.random) { const q = STORY.pages[n].ask, order = [0, 1, 2].sort(() => rnd() - 0.5); return { q: q.q, options: order.map((i) => q.options[i]), a: order.indexOf(0) }; }
/** The Weekend Word Fair: on Saturday and Sunday every act of learning pays FAIR times its EXP. */
export const FAIR = 1.5;
export const isWeekend = (date = new Date()) => date.getDay() === 0 || date.getDay() === 6;
export const fairBoost = (date = new Date()) => (isWeekend(date) ? FAIR : 1);
