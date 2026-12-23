// (23/12, points 37 and 40 of docs/RA_SOAT_MAT_TRE_EM.md) ONE main quest of its own for each land of maps 4-12 (before this the nine lands had the
// same list with other names), and the closing talk of the whole game. Pure data and rules, no DOM: main.js draws the props (world/ownprops.js),
// shows the talks and calls `play`; tests/game_landquests.test.mjs plays all nine stories with a pretend child.
// A story is a list of steps. What a step can be:
//   talk : go to a person (or a thing) and listen; it may ask questions (`ask`) and let the child choose something (`pick`)
//   find : the right one of several things or people, by READING the clue (`to` = its id); looking at a wrong one gives a new hint
//   each : see all of them, in any order (three witnesses, three boards to mend), each with its own question if it has one
//   seq  : touch the things in the order the clue says
// Lines are [easy (grades 6-7), hard (grades 8-9, null = the same), Vietnamese]. The `clue` of a step is said at the end of the step before it, with
// no Vietnamese (it is the reading), stays on the goal card (a step without one has `go`), and is told again WITH its meaning by the person in `from`, or after two wrong tries.
// Nothing punishes: a wrong answer costs a new hint, the pay is the same. In `ask`, the FIRST option is the right one (the game shuffles) and `key`
// is the line the child has read that holds the answer. No arrow and no "!" at an answer (law (ad)): only the giver of a quest has them.
import { RESIDENTS } from './residents.js';
import { LAND } from './regions/lands.js';

const T = (id, x, z, prop, vi, more = {}) => ({ id, at: [x, z], prop, vi, ...more });      // a thing one can walk up to; vi: what the E line calls it
const A = (q, vi, o, no, key) => ({ q, vi, o, no, key });
const ORDER = (q, vi, order, no, key) => ({ q, vi, order, no, key });
const TAKE = ['This is the one · Đúng cái này', 'Keep looking · Tìm tiếp'], GIVE = ['This is yours · Đưa cho người này', 'Not yet · Để hỏi thêm đã'], INTO = ['Look inside · Nhìn vào trong', 'Keep away · Tránh xa'];
const ME = 'Ngọc';      // the hero's own thought (ui.js puts the child's name there)

export const OWN = {
  // ------------------------------------------------------------ 4. directions: a road sign without words, and a caravan that is not what it seems
  desert: { en: 'Signs in the sand', vi: 'Gặp Amir ở Cột đá phía đông: hôm nay có đoàn lữ hành lạ tới mà gió đã cuốn mất tấm biển chỉ đường. Đọc lời tả, tìm biển, rồi chỉ đường cho họ.', giver: 'amir', steps: [
    { k: 'talk', who: 'amir', say: [
      ['A new caravan is coming today. Its people do not know this desert.', 'A caravan that has never crossed this desert is coming today.', 'Hôm nay có một đoàn lữ hành mới tới. Họ chưa biết đường trong sa mạc này.'],
      ['But the wind took my road sign. Can you find it for me?', "But last night's wind carried off my road sign. Could you find it for me?", 'Nhưng gió đã cuốn mất tấm biển chỉ đường của chú. Con tìm giúp chú nhé?']] },
    { k: 'find', to: 'camp', from: 'amir', take: TAKE, todo: 'Đọc xem tấm biển rơi ở chỗ nào, tới đó và xem các tấm ván nằm trong cát', clue: [
      ['The wind blew to the south.', 'The wind was blowing from here to the south.', 'Gió thổi từ đây về phía nam.'],
      ['I think the sign is near the place where the camels sleep.', 'If I am right, it is lying near the place where the camels spend the night.', 'Chú nghĩ tấm biển ở gần chỗ lạc đà ngủ.'],
      ['Then take it to Nadia in the Sand Ruins. She knows the old road.', 'When you have it, take it to Nadia in the Sand Ruins, because she knows the old road.', 'Tìm được thì mang tới cho Nadia ở Tàn tích Cát: cô ấy biết con đường cũ.']],
      things: [
        T('camp', 31, 26, 'plank', 'tấm ván ở trại lạc đà', { see: [['There is an arrow on this board, but no words.', 'There is an arrow on this board, but all its words are gone.', 'Tấm ván có hình mũi tên, nhưng chữ đã mất hết.']] }),
        T('inn', -8.5, 20.5, 'plank', 'tấm ván ở quán trọ', { see: [['The board says: ROOMS. TWO GOLD COINS A NIGHT.', null, 'Tấm ván ghi: PHÒNG TRỌ. HAI ĐỒNG VÀNG MỘT ĐÊM.']], no: ['People sleep here, not camels.', 'This is where people spend the night, not camels.', 'Chỗ này để người ngủ, không phải lạc đà.'] }),
        T('bazaar', 0.5, 31, 'plank', 'tấm ván ở chợ', { see: [['The board says: FRESH FRUIT. VERY CHEAP TODAY.', null, 'Tấm ván ghi: HOA QUẢ TƯƠI. HÔM NAY RẤT RẺ.']], no: ['This board is from a shop. Where do the camels sleep?', 'This board belongs to a shop. Where do the camels spend the night?', 'Tấm này là của một cửa hàng. Lạc đà ngủ ở đâu nhỉ?'] }),
        T('oasis', 12, 13, 'plank', 'tấm ván ở ốc đảo', { see: [['The board says: CLEAN WATER. DRINK SLOWLY.', null, 'Tấm ván ghi: NƯỚC SẠCH. UỐNG TỪ TỪ.']], no: ['The camels drink here, but they sleep in another place.', 'The camels come here to drink, but they spend the night somewhere else.', 'Lạc đà uống nước ở đây, nhưng ngủ ở chỗ khác.'] })],
      got: [['You found the road sign! The sand took its words away.', 'You found the road sign! The sand has rubbed out all its words.', 'Con tìm thấy tấm biển chỉ đường rồi! Cát đã mài mất chữ.']] },
    { k: 'talk', who: 'nadia', open: true, go: 'Take the sign to Nadia in the Sand Ruins.', todo: 'Mang tấm biển tới cho Nadia ở Tàn tích Cát, phía tây', say: [
      ["This is Amir's sign! I know its words. I drew it last year.", "This is Amir's sign! I remember its words, because I drew it last year.", 'Biển của Amir đây mà! Cô nhớ chữ trên biển: năm ngoái cô đã vẽ lại nó.'],
      ['Put it at the crossroads, in the middle of the desert, and write the words again.', 'Please put it up at the crossroads in the middle of the desert, and write the words again.', 'Con dựng nó ở ngã tư giữa sa mạc rồi viết lại chữ nhé.']] },
    { k: 'talk', who: 'cross', from: 'nadia', todo: 'Tới ngã tư giữa sa mạc (phía bắc thị trấn), dựng biển và viết đúng hướng đi', clue: [
      ['The caravan will come from the west, from my ruins.', 'The caravan will come from the west, along the road from my ruins.', 'Đoàn lữ hành sẽ đi từ phía tây tới, từ khu tàn tích của cô.'],
      ['At the crossroads, turn right for the oasis and turn left for the Sun Temple.', 'At the crossroads, they should turn right for the oasis, but left for the Sun Temple.', 'Tới ngã tư: rẽ phải là ốc đảo, rẽ trái là Đền Mặt Trời.'],
      ['Go straight on for the obelisk.', 'If they go straight on, they will reach the obelisk.', 'Đi thẳng là tới Cột đá.']],
      things: [T('cross', -3.4, 4.6, 'post', 'tấm biển ở ngã tư', { text: '?   ?   ?' })], who2: '🪧 The road sign',
      say: [['You put the sign up. It needs three words.', 'You put the sign up. Now it needs its words again.', 'Con dựng tấm biển lên. Giờ phải viết lại chữ.']],
      ask: [
        A(['OASIS: which way?', null], 'Đoàn đi từ phía tây tới. Tới ỐC ĐẢO thì đi hướng nào?', ['Turn right', 'Turn left', 'Go straight on'], ['The oasis has water. What did Nadia say about it?', null, 'Ốc đảo là chỗ có nước. Nadia đã nói gì về nó?'], 'turn right for the oasis|right for the oasis'),
        A(['SUN TEMPLE: which way?', null], 'Tới ĐỀN MẶT TRỜI thì đi hướng nào?', ['Turn left', 'Turn right', 'Go straight on'], ['The temple and the oasis are not on the same side.', null, 'Ngôi đền và ốc đảo không ở cùng một bên.'], 'turn left for the Sun Temple|left for the Sun Temple'),
        A(['OBELISK: which way?', null], 'Tới CỘT ĐÁ thì đi hướng nào?', ['Go straight on', 'Turn right', 'Turn left'], ['The obelisk is far in the east. Do they need to turn?', null, 'Cột đá ở tít phía đông. Có phải rẽ không nhỉ?'], 'straight on for the obelisk|go straight on')],
      got: [['The sign is ready. Listen! There are small bells on the road.', 'The sign is ready. Listen! You can hear small bells on the road.', 'Biển xong rồi. Nghe kìa! Có tiếng chuông nhỏ trên đường.']] },
    { k: 'talk', who: 'cart', go: 'The caravan is here! Say hello.', todo: 'Đoàn lữ hành tới rồi: lại chiếc xe ở ngã tư chào họ', things: [T('cart', -9, 3.8, 'cart', 'chiếc xe của đoàn lữ hành')], who2: 'Sahar', say: [
      ['Hello! I am Sahar. We read your sign, and we did not get lost.', 'Hello! I am Sahar. Thanks to your sign, nobody got lost.', 'Chào con! Cô là Sahar. Nhờ tấm biển của con mà đoàn không bị lạc.'],
      ['We do not sell rugs or gold. Look in our bags: books! We are a school on the road.', 'Did you think that we sold rugs? Look in our bags. They are full of books: we are a school that travels!', 'Đoàn không bán thảm hay vàng. Nhìn trong túi này: toàn sách! Đây là một trường học đi khắp nơi.']],
      pick: { q: ['Where shall we open our reading tent?', 'Where should we put up our reading tent?', 'Dựng lều đọc sách ở đâu nhỉ? Con chọn chỗ nào cũng được, rồi tới xem.'], o: [
        { id: 'oasis', t: 'By the oasis: it is cool and quiet' }, { id: 'bazaar', t: 'In the bazaar: it is busy and lively' }, { id: 'obelisk', t: 'By the obelisk: the stars are bright' }], then: [['Good idea! We are going there now. Come and see us!', 'What a good idea! We are going there right now. Come and see us!', 'Ý hay đấy! Đoàn tới đó ngay. Con tới xem nhé!']] } },
    { k: 'talk', who: 'tent', go: 'Visit the reading tent.', todo: 'Tới xem lều đọc sách ở chỗ con đã chọn (ốc đảo, chợ hoặc Cột đá)', who2: '⛺ The reading tent', things: [
      T('tent', 20, 28, 'tent', 'lều đọc sách', { pick: 'oasis' }), T('tent', -3.5, 27.5, 'tent', 'lều đọc sách', { pick: 'bazaar' }), T('tent', 37.5, -8.5, 'tent', 'lều đọc sách', { pick: 'obelisk' })],
      say: [{ by: {
        oasis: ['Three children are reading with their feet in the water. It is so quiet that you can hear the pages.', null, 'Ba bạn nhỏ vừa đọc vừa ngâm chân trong nước. Yên tới mức nghe được tiếng lật trang.'],
        bazaar: ['The tent is full! A baker, two traders and a camel are listening to a story.', null, 'Lều chật kín! Bác làm bánh, hai người buôn và một con lạc đà đang nghe kể chuyện.'],
        obelisk: ['The children are lying on the sand with a book about the stars. They will stay here until it is dark!', null, 'Các bạn nhỏ nằm trên cát đọc một cuốn sách về các vì sao. Các bạn sẽ ở lại tới khi trời tối!'] } }] },
    { k: 'talk', who: 'amir', back: true, go: 'Go back to Amir.', todo: 'Về kể cho Amir ở Cột đá', say: [
      ['A school? I thought they sold rugs!', 'A school that travels? I was sure that they sold rugs!', 'Trường học ư? Chú cứ tưởng họ bán thảm!'],
      ['I can read a map, but I left school very young. Do you think they will teach an old guide?', 'I can read a map, but I had to leave school very young. Do you think they will teach an old guide like me?', 'Chú đọc được bản đồ, nhưng hồi nhỏ chú phải nghỉ học sớm. Con nghĩ họ có dạy một người dẫn đường già như chú không?'],
      ['I will go there and ask them tonight. Thank you, Word Keeper!', null, 'Tối nay chú sẽ tới đó hỏi thử. Cảm ơn con, Người Giữ Chữ!']] }],
  after: { amir: ['I go to the reading tent every night now! Sahar says that I ask good questions.', 'I go to the reading tent every night now, and Sahar says that my questions are the best of all.', 'Giờ tối nào chú cũng tới lều đọc sách! Cô Sahar khen chú hỏi hay.'], nadia: ['Every evening I walk to the reading tent. The road is easy with your sign!', 'Every evening I walk to the reading tent, and nobody gets lost any more, thanks to your sign.', 'Tối nào cô cũng đi bộ tới lều đọc sách. Có biển của con nên đường dễ đi lắm!'] },
  set: [T('cross', -3.4, 4.6, 'post', 'tấm biển ở ngã tư', { from: 4, text: '← SUN TEMPLE\n↑ OBELISK\n→ OASIS', read: [['The sign says: right for the oasis, left for the Sun Temple, straight on for the obelisk.', null, 'Biển của con: rẽ phải là ốc đảo, rẽ trái là Đền Mặt Trời, đi thẳng là Cột đá.']] }),
    ...[['oasis', 20, 28], ['bazaar', -3.5, 27.5], ['obelisk', 37.5, -8.5]].map(([pick, x, z]) => T('tent', x, z, 'tent', 'lều đọc sách', { from: 6, pick, read: [['Welcome back to the reading tent! Shh… somebody is reading aloud.', null, 'Chào con trở lại lều đọc sách! Suỵt… có người đang đọc to.']] }))] },

  // ------------------------------------------------------------ 5. comparing: one sheep too few, then one too many
  mountain: { en: 'The sheep that stayed out', vi: 'Gặp Henrik ở Hang Băng phía tây: đàn cừu thiếu mất một con. Đọc dấu chân, hỏi đúng người, tìm cừu về cho bác.', giver: 'henrik', steps: [
    { k: 'talk', who: 'henrik', say: [
      ['I have a problem. I have ten sheep, but I can only count nine!', 'I have a problem. I own ten sheep, but I have counted them three times and there are only nine!', 'Bác gặp chuyện rồi. Bác có mười con cừu mà đếm mãi chỉ được chín!'],
      ['Dot is not here. She is the smallest of them all.', 'Dot is missing. She is smaller and quicker than all the others.', 'Thiếu mất Dot, con nhỏ nhất đàn.']] },
    { k: 'find', to: 'two', from: 'henrik', take: ['Follow these · Đi theo dấu này', 'Keep looking · Tìm tiếp'], todo: 'Xem các dấu chân trên con đường từ Hang Băng đi về phía đông, tìm đúng dấu chân của Dot', clue: [
      ['Look for her footprints on the road. They are smaller than your hand.', 'Look for her footprints along the road. They are even smaller than your hand.', 'Tìm dấu chân của nó trên đường. Dấu chân nhỏ hơn bàn tay con.'],
      ['A sheep has two toes on each foot, not three.', 'Remember: a sheep has only two toes on each foot, but a bird has three.', 'Mỗi chân cừu có hai ngón, không phải ba.']],
      things: [
        T('claws', -38, -18, 'prints', 'dấu chân trên tuyết', { size: 1.6, toes: 4, see: [['These footprints are bigger than your hand. Each foot has four toes.', null, 'Dấu chân này to hơn bàn tay con. Mỗi bàn chân có bốn ngón.']], no: ['Too big! Dot has the smallest feet of all my sheep.', 'These are much too big! Dot has the smallest feet of all my sheep.', 'To quá! Chân Dot nhỏ nhất đàn.'] }),
        T('three', -32, -19, 'prints', 'dấu chân trên tuyết', { size: 0.7, toes: 3, see: [['These footprints are smaller than your hand. Each foot has three toes.', null, 'Dấu chân này nhỏ hơn bàn tay con. Mỗi bàn chân có ba ngón.']], no: ['The size is right. But count the toes again!', 'The size is right, but count the toes again. Is it a sheep or a bird?', 'Cỡ thì đúng. Nhưng đếm lại số ngón xem!'] }),
        T('two', -25, -15, 'prints', 'dấu chân trên tuyết', { size: 0.7, toes: 2, see: [['These footprints are smaller than your hand. Each foot has two toes.', null, 'Dấu chân này nhỏ hơn bàn tay con. Mỗi bàn chân có hai ngón.']] }),
        T('long', -31, -11, 'prints', 'dấu chân trên tuyết', { size: 1.8, toes: 2, see: [['These footprints are longer than your arm. Each foot has two toes.', null, 'Dấu chân này dài hơn cánh tay con. Mỗi bàn chân có hai ngón.']], no: ['The toes are right, but the feet are too long.', 'The number of toes is right, but these feet are much too long.', 'Số ngón thì đúng, nhưng bàn chân dài quá.'] })],
      got: [['They go east. And look: Dot stopped again and again. Is she tired?', 'They are going east. And look: Dot stopped again and again on her way. Could she be tired?', 'Dấu chân đi về phía đông. Mà kìa: cứ đi một đoạn Dot lại dừng. Nó mệt chăng?']] },
    { k: 'find', to: 'freya', give: ['Ask this person · Hỏi người này', 'Not yet · Để sau'], by: ME, todo: 'Tìm người nhìn được xa nhất trên núi mà hỏi (ở đây có Bjorn ở nhà nghỉ, Greta ở cửa hàng, Freya ở tháp canh, Henrik ở hang)', clue: [
      ['The road is long. Who can see farther than everybody else?', 'The mountain is big. Who can see farther than everybody else?', 'Đường thì dài. Ai nhìn được xa hơn tất cả mọi người?'],
      ['I must ask the person in the highest place.', 'I should ask the person who works in the highest place.', 'Mình phải hỏi người ở chỗ cao nhất.']],
      people: { freya: { see: [['A white sheep? Yes! I saw it this morning. It was slower than a snail.', 'A white sheep? Yes! I saw it this morning, and it was walking more slowly than a snail.', 'Cừu trắng hả? Có! Sáng nay chị thấy nó, nó đi chậm hơn cả ốc sên.']] },
        keeper: { no: ['From my lodge I can only see trees. Somebody works in a higher place.', 'From my lodge I can only see the trees. Somebody works in a higher place than this.', 'Từ nhà nghỉ bác chỉ thấy cây thôi. Có người làm việc ở chỗ cao hơn.'] },
        merchant: { no: ['My shop is down in the valley, between the trees. I cannot see far.', null, 'Cửa hàng của tôi ở dưới thung lũng, giữa đám cây, không nhìn xa được.'] },
        henrik: { no: ['I can only see my cave from here. Try somebody higher!', null, 'Ở đây bác chỉ thấy cái hang thôi. Thử hỏi người ở chỗ cao hơn xem!'] } } },
    { k: 'find', to: 'rocks', from: 'freya', todo: 'Chị Freya thấy cái gì trắng trắng: đọc xem ở chỗ nào rồi tới đó', clue: [
      ['It stopped between my tower and the winter tree.', 'It stopped halfway between my tower and the winter tree.', 'Nó dừng ở giữa tháp canh của chị và cây mùa đông.'],
      ['It is not next to the snowman. It is behind the big grey rocks.', 'It is not the snowman, which is taller. Look behind the big grey rocks.', 'Không phải chỗ người tuyết. Nó ở sau tảng đá xám to.']],
      things: [
        T('rocks', 19, 17, 'sheep', 'cái gì trắng trắng sau tảng đá', { rock: true, see: [['It is Dot! And something very small is under her.', 'It is Dot! And she is standing over something very small.', 'Dot đây rồi! Có cái gì bé xíu nằm dưới bụng nó.']] }),
        T('snowman', 25.5, 3.5, 'heap', 'cái gì trắng trắng gần người tuyết', { see: [['It is white and round, but it is only snow.', null, 'Nó trắng và tròn, nhưng chỉ là tuyết.']], no: ['Freya said: not next to the snowman.', null, 'Freya nói: không phải cạnh người tuyết.'] }),
        T('tree', 2, 19.5, 'heap', 'cái gì trắng trắng gần cây mùa đông', { see: [['It is white and long. It is an old scarf under the snow.', null, 'Nó trắng và dài: một cái khăn cũ dưới tuyết.']], no: ['This is too near the tree. Look for the big grey rocks.', null, 'Chỗ này gần cây quá. Tìm tảng đá xám to nhé.'] }),
        T('log', 14.5, 32.5, 'heap', 'cái gì trắng trắng cạnh khúc gỗ', { see: [['It is white and soft: snow on an old log.', null, 'Nó trắng và mềm: tuyết phủ trên khúc gỗ cũ.']], no: ['This is wood, not rock. Go nearer to the tower.', null, 'Đây là gỗ, không phải đá. Đi về phía tháp canh thêm nữa.'] })],
      got: [['It is a lamb! Dot was slow because she was going to have a baby. But the lamb is too cold to walk.', 'It is a lamb! Dot was slower than the others because she was going to have a baby. But the lamb is too cold to walk.', 'Một chú cừu con! Dot đi chậm vì sắp sinh con. Nhưng cừu con lạnh quá, chưa đi được.']] },
    { k: 'talk', who: 'merchant', open: true, by: ME, todo: 'Tới quầy của Greta cạnh lửa trại tìm thứ giữ ấm cho cừu con', clue: [
      ['Greta sells warm things. The lamb needs something warm.', 'Greta sells warm things, and the lamb needs one.', 'Greta bán đồ ấm. Cừu con cần thứ gì đó ấm.'],
      ['But it must be light, because the lamb is weaker than a kitten.', 'It must also be light, because the lamb is weaker than a kitten.', 'Nhưng phải nhẹ, vì cừu con yếu hơn cả mèo con.']],
      say: [['A lamb? I have three things for you. The blanket is the warmest, but it is heavier than the lamb!', 'A new lamb? I have three things for you. The blanket is the warmest, but it is much heavier than the lamb!', 'Cừu con hả? Tôi có ba món. Cái chăn ấm nhất, nhưng nặng hơn cả cừu con!'],
        ['The scarf is lighter than the blanket, and it is warm too.', 'The scarf is nearly as warm as the blanket, and it is much lighter.', 'Khăn quàng nhẹ hơn chăn mà cũng ấm.'],
        ['The bag is the lightest, but it is as cold as the snow.', 'The bag is the lightest of the three, but it is as cold as the snow.', 'Cái túi nhẹ nhất, nhưng lạnh như tuyết.']],
      ask: [A(['Which one is the best for the lamb?', 'Which of the three is the best for the lamb?'], 'Món nào vừa ấm vừa nhẹ, hợp với cừu con?', ['The scarf', 'The blanket', 'The bag'], ['It must be warm AND light. One of them is only warm, and one is only light.', null, 'Phải vừa ấm VỪA nhẹ. Có món chỉ ấm, có món chỉ nhẹ.'], 'scarf is lighter than the blanket|it is much lighter')],
      got: [['Take it. A lamb does not pay!', 'Take it, please. Lambs never pay in my shop!', 'Cầm lấy đi. Cừu con thì không phải trả tiền!']] },
    { k: 'talk', who: 'lamb', go: 'Take the scarf to the lamb.', todo: 'Mang khăn về cho cừu con sau tảng đá xám', who2: '🐑 The lamb', things: [T('lamb', 19, 17, 'sheep', 'cừu con', { lamb: true, rock: true })], say: [
      ['You put the scarf round the lamb. It is warmer now. It stands up!', 'You put the scarf round the lamb. Slowly it gets warmer, and then it stands up!', 'Con quàng khăn cho cừu con. Nó ấm dần lên. Nó đứng dậy rồi!']],
      pick: { q: ['What is its name?', 'What will you call it?', 'Con đặt tên cho cừu con nhé.'], o: [{ id: 'Snowball', t: 'Snowball: it is whiter than snow' }, { id: 'Button', t: 'Button: its nose is small and round' }, { id: 'Star', t: 'Star: its eyes are bright' }], then: [['{pick} walks behind Dot. They go home to the Ice Cave, faster than you!', '{pick} walks behind Dot, and then it runs. They are going home to the Ice Cave, faster than you!', '{pick} đi theo Dot. Hai mẹ con về Hang Băng, nhanh hơn cả con!']] } },
    { k: 'talk', who: 'henrik', back: true, go: 'Go back to Henrik.', todo: 'Về Hang Băng gặp Henrik', say: [
      ['Dot is back, so I have ten sheep again. And there is one new lamb!', 'Dot is back, so I have my ten sheep again. And there is one new lamb!', 'Dot về rồi, vậy bác lại có đủ mười con cừu. Mà còn thêm một con cừu mới sinh!'],
      ['Wait. I must count them all again. Help me!', 'Wait a moment, I must count them all again. Will you help me?', 'Khoan, bác phải đếm lại cả đàn. Con giúp bác với!']],
      ask: [A(['How many sheep and lambs are there now?', 'How many animals does Henrik have now?'], 'Bây giờ có tất cả mấy con?', ['Eleven', 'Ten', 'Nine'], ['Ten sheep, and one new lamb. Count again!', null, 'Mười con cừu và một con mới sinh. Đếm lại nào!'], 'I have ten sheep again|my ten sheep again')],
      got: [['Eleven! Yesterday I was the saddest man on this mountain. Today I am the happiest!', null, 'Mười một! Hôm qua bác là người buồn nhất núi. Hôm nay bác là người vui nhất!']] }],
  after: { henrik: ['{pick} is bigger now, and louder than all the others!', '{pick} is already bigger than it was last week, and louder than all the others together!', '{pick} đã lớn hơn tuần trước, và kêu to hơn cả đàn!'], freya: ['I can see eleven white spots from my tower now. The smallest one is the fastest!', null, 'Từ tháp canh giờ chị thấy mười một chấm trắng. Chấm nhỏ nhất chạy nhanh nhất!'] },
  set: [T('home', -40.5, -20.5, 'sheep', 'Dot và cừu con', { from: 7, lamb: true, tag: true, read: [['{pick} looks at you and says: Baa! Its scarf is a little too small now.', null, '{pick} nhìn con và kêu: Be be! Cái khăn giờ hơi chật rồi.']] })] },

  // ------------------------------------------------------------ 6. the past: two people whose stories differ, and both hold half of the truth
  ruins: { en: 'Two stories, one statue', vi: 'Gặp Theo ở Thư viện bị lãng quên phía tây: thầy và cô Clio kể hai câu chuyện khác nhau về một bức tượng. Nghe cả hai, tìm chứng cứ, rồi quyết định ai đúng.', giver: 'theo', steps: [
    { k: 'talk', who: 'theo', say: [
      ['Clio and I are not friends today! It is about the statue in the Pillar Court.', 'Clio and I have not spoken for a week! It is about the statue in the Pillar Court.', 'Hôm nay thầy và cô Clio giận nhau! Chỉ vì bức tượng ở Sân cột đá.'],
      ['One night, a storm broke the library roof. King Aldo opened his tower for the books.', 'One night, a storm broke the library roof, and King Aldo opened his own tower for the books.', 'Một đêm nọ, bão làm vỡ mái thư viện. Vua Aldo mở cửa toà tháp của mình cho sách vào.'],
      ['So the statue is the king. But Clio tells another story!', 'So the statue must be the king. But Clio tells a different story!', 'Vậy tượng là nhà vua. Nhưng Clio lại kể chuyện khác!']] },
    { k: 'talk', who: 'clio', open: true, from: 'theo', todo: 'Tới Tháp đổ ở phía đông nghe câu chuyện của Clio', clue: [['Go to the Fallen Tower and listen to her. Then look for the truth.', 'Please go to the Fallen Tower and listen to her. Then try to find the truth.', 'Con tới Tháp đổ nghe cô ấy kể. Rồi đi tìm sự thật nhé.']], say: [
      ['No, no! That night, everybody was asleep. The tower door was shut, so a girl called Selma climbed the wall and rang the bell.', 'No, no! Everybody was asleep, and the tower door was shut. So a girl called Selma climbed up the wall and rang the bell.', 'Không phải! Đêm đó ai cũng ngủ, cửa tháp thì đóng. Một cô bé tên Selma trèo tường lên và rung chuông.'],
      ['The people woke up and saved the books. So the statue is Selma!', 'The people woke up and saved the books, so the statue must be Selma!', 'Mọi người thức dậy và cứu được sách. Vậy tượng là Selma!']] },
    { k: 'each', from: 'clio', todo: 'Tìm ba chứng cứ: đọc xem chúng ở đâu, tới xem từng thứ', clue: [
      ['Look for three old things. One is next to the sundial.', 'There are three old things that can help you. One is next to the sundial.', 'Có ba thứ cũ giúp được con. Một thứ ở cạnh đồng hồ mặt trời.'],
      ['One is in the Broken Hall, and one is at the foot of the statue.', 'Another is in the Broken Hall, and the last one is at the foot of the statue.', 'Một thứ ở Sảnh đổ nát, một thứ dưới chân bức tượng.']],
      things: [
        T('stone', 26, 30, 'stone', 'phiến đá có chữ', { by: '🪨 Words in the stone', see: [['WHEN THE BELL RANG, THE KING OPENED HIS DOOR. THEN THE BOOKS CAME IN.', 'AS SOON AS THE BELL RANG, THE KING OPENED HIS DOOR. THEN THE BOOKS CAME IN.', 'KHI CHUÔNG VANG LÊN, NHÀ VUA MỞ CỬA. RỒI SÁCH ĐƯỢC MANG VÀO.']] }),
        T('diary', -8, 27.5, 'paper', 'trang nhật ký cũ', { by: '📓 An old diary', see: [['I was asleep. Then I heard a bell. Selma was at the top of the tower!', 'I was fast asleep when I heard a bell. Selma was standing at the top of the tower!', 'Mình đang ngủ thì nghe tiếng chuông. Selma ở trên đỉnh tháp!']] }),
        T('foot', 2.2, 9.6, 'stone', 'chân bức tượng', { by: '🗿 The foot of the statue', see: [['There is a small picture in the stone: a bell AND a key.', 'Under the leaves there is a small picture in the stone: a bell AND a key.', 'Dưới lớp lá có một hình nhỏ khắc trong đá: một cái chuông VÀ một chiếc chìa khoá.']] })],
      got: [['A bell and a key… I must tell Professor Ada.', 'A bell for one story, and a key for the other… I must tell Professor Ada.', 'Chuông và chìa khoá… Mình phải kể cho giáo sư Ada.']], gotBy: ME },
    { k: 'talk', who: 'keeper', open: true, go: 'Tell Professor Ada what you found.', todo: 'Kể cho giáo sư Ada ở thị trấn phía nam: ai đúng, và chuyện xảy ra thế nào', say: [
      ['You found three things? Good work! Now tell me the true story.', 'So you have found three things? Good work! Now tell me the true story.', 'Con tìm được ba chứng cứ à? Giỏi lắm! Giờ kể cô nghe chuyện thật nào.']],
      ask: [
        A(['Who woke the people up?', null], 'Ai đánh thức mọi người?', ['Selma, with the bell', 'The king, with his key', 'The storm, with its rain'], ['The diary knows. What did the writer hear?', null, 'Trang nhật ký biết đấy. Người viết đã nghe thấy gì?'], 'Then I heard a bell|when I heard a bell'),
        A(['What did King Aldo do?', null], 'Vua Aldo đã làm gì?', ['He opened his door', 'He climbed the wall', 'He broke the roof'], ['Think about the words in the stone.', null, 'Nhớ lại chữ khắc trên phiến đá.'], 'THE KING OPENED HIS DOOR|THE KING OPENED HIS DOOR'),
        A(['So, whose story is true?', null], 'Vậy chuyện của ai đúng?', ['Both: each has one half', "Only Theo's: it was a king", "Only Clio's: it was a girl"], ['There are two things in the picture at the foot of the statue.', null, 'Hình dưới chân tượng có tới hai thứ cơ mà.'], 'a bell AND a key|a bell AND a key'),
        ORDER(['Put the story in order.', null], 'Xếp lại câu chuyện: việc nào xảy ra trước thì bấm trước.', ['A storm broke the roof', 'Selma rang the bell', 'The king opened his door', 'The books came in'], ['First the storm. The king opened his door WHEN he heard the bell.', null, 'Đầu tiên là cơn bão. Nhà vua mở cửa KHI nghe tiếng chuông.'], 'THE KING OPENED HIS DOOR|THE KING OPENED HIS DOOR')],
      got: [['So they were both right! The statue has two heroes, not one.', 'So both of them were right! The statue was made for two heroes, not for one.', 'Vậy là cả hai đều đúng! Bức tượng dành cho hai người hùng, không phải một.']] },
    { k: 'talk', who: 'plate', from: 'keeper', todo: 'Tới bức tượng ở Sân cột đá, viết tấm biển mới (chuyện đã qua: dùng thì quá khứ)', clue: [
      ['Please write a new sign for the statue: Selma rang the bell, and the king opened his door.', 'Would you write a new sign for the statue? Selma rang the bell, and the king opened his door.', 'Con viết biển mới cho bức tượng nhé: Selma rung chuông, và nhà vua mở cửa.'],
      ['It happened long ago, so be careful with the verbs.', 'It all happened long ago, so choose the verbs carefully.', 'Chuyện xảy ra lâu rồi, nên con chú ý động từ nhé.']],
      things: [T('plate', 3.4, 10.4, 'post', 'tấm biển của bức tượng', { text: '…' })], who2: '🪧 The new sign', say: [],
      ask: [A(['FOR SELMA, WHO ___ THE BELL', null], 'Chọn từ điền vào chỗ trống.', ['RANG', 'RINGS', 'RING'], ['Yesterday, long ago… The verb needs its past form.', null, 'Chuyện ngày xưa: động từ phải ở quá khứ.'], 'Selma rang the bell|Selma rang the bell'),
        A(['AND FOR KING ALDO, WHO ___ HIS DOOR', null], 'Chọn từ điền vào chỗ trống.', ['OPENED', 'OPENS', 'OPEN'], ['It was long ago, so the verb is in the past.', null, 'Chuyện đã qua: phần lớn động từ thêm -ed.'], 'the king opened his door|the king opened his door')],
      got: [['The sign is ready. But look! There are more words here, very small and very old.', 'The sign is ready. But look! Somebody else wrote here, in very small letters, many years ago.', 'Biển xong rồi. Mà kìa! Ở đây còn có mấy chữ nữa, rất nhỏ và rất cũ.'],
        ['"Selma was small, and she was brave. I want to be brave too. Hugh"', null, '"Selma nhỏ bé mà dũng cảm. Mình cũng muốn dũng cảm. Hugh"']] },
    { k: 'talk', who: 'theo', back: true, go: 'Go back to Theo.', todo: 'Về Thư viện kể cho Theo', say: [
      ['We were both right? Then we were both wrong, too! Ha ha!', 'Both of us were right? Then both of us were wrong, too! Ha ha!', 'Cả hai đều đúng ư? Thế thì cả hai cũng đều sai! Ha ha!'],
      ['I listened to my own story, but I did not listen to hers. I am going to say sorry to Clio.', 'I was so busy with my own story that I never listened to hers. I am going to say sorry to Clio.', 'Thầy chỉ nghe chuyện của mình mà không nghe chuyện của cô ấy. Thầy đi xin lỗi Clio đây.']] }],
  after: { theo: ['Clio came to tea yesterday. She told me a story, and I listened to all of it!', 'Clio came to tea yesterday. She told me a long story, and I listened to every word of it!', 'Hôm qua Clio tới uống trà. Cô ấy kể chuyện, và thầy đã nghe từ đầu tới cuối!'], clio: ['I drew a new picture yesterday: Selma and the king, side by side.', 'I finished a new picture yesterday: Selma and the king, standing side by side.', 'Hôm qua cô vẽ một bức mới: Selma và nhà vua đứng cạnh nhau.'] },
  set: [T('plate', 3.4, 10.4, 'post', 'tấm biển của bức tượng', { from: 5, text: 'FOR SELMA, WHO RANG THE BELL,\nAND FOR KING ALDO, WHO OPENED HIS DOOR', read: [['Under your sign, the small old words are still there: "I want to be brave too. Hugh"', null, 'Dưới tấm biển của con vẫn còn dòng chữ nhỏ cũ kỹ: "Mình cũng muốn dũng cảm. Hugh"']] }), T('bell', -2.6, 10.4, 'bell', 'chiếc chuông nhỏ', { from: 6, read: [['Theo and Clio put a small bell here. It rings when the wind blows.', null, 'Theo và Clio đặt một chiếc chuông nhỏ ở đây. Gió thổi là chuông kêu.']] })] },

  // ------------------------------------------------------------ 7. the future and television: three wishes without a name, one of them very near
  sky: { en: 'The wishes that fell', vi: 'Gặp Pell ở Đài quan sát phía tây: gió thổi rơi ba chiếc đèn ước không ghi tên. Tìm đèn, đọc điều ước và trả đúng người.', giver: 'pell', steps: [
    { k: 'talk', who: 'pell', say: [
      ['Last night, the wind blew out three wish lanterns. They fell down on our island.', 'Last night I saw the wind blow out three wish lanterns, and they fell down on our island.', 'Đêm qua gió thổi tắt ba chiếc đèn ước. Chúng rơi xuống đảo mình.'],
      ['A wish cannot come true on the cold ground. Will you help me?', 'A wish will never come true if it lies on the cold ground. Will you help me?', 'Điều ước nằm dưới đất lạnh thì không thành sự thật được. Con giúp mình nhé?']] },
    { k: 'each', from: 'pell', todo: 'Tìm ba chiếc đèn ước: đọc xem mỗi chiếc rơi ở đâu', clue: [
      ['One is in the Star Garden, and one is next to the Sun Stone.', 'One came down in the Star Garden, and another landed next to the Sun Stone.', 'Một chiếc ở Vườn Sao, một chiếc cạnh Đá Mặt Trời.'],
      ['One is under a pink tree, south of the Cloud Palace.', 'The last one is under a pink tree, a little to the south of the Cloud Palace.', 'Một chiếc dưới gốc cây hoa hồng, phía nam Cung điện Mây.']],
      things: [
        T('garden', -26, -30, 'lantern', 'chiếc đèn ước', { gone: true, by: '🏮 A wish lantern', see: [['The lantern is cold. There is a paper in it, but there is no name.', null, 'Đèn đã nguội. Trong đèn có mảnh giấy, nhưng không ghi tên.']] }),
        T('stone', 26.5, -31, 'lantern', 'chiếc đèn ước', { gone: true, by: '🏮 A wish lantern', see: [['This lantern smells of paint. Its paper has no name.', null, 'Chiếc đèn này có mùi màu vẽ. Mảnh giấy không ghi tên.']] }),
        T('tree', 12, 18.5, 'lantern', 'chiếc đèn ước', { gone: true, by: '🏮 A wish lantern', see: [['This lantern shakes a little, like a shy child. It has no name.', null, 'Chiếc đèn này hơi run, như một bạn nhỏ nhút nhát. Cũng không có tên.']] })],
      got: [['Three wishes and no names. I will read them, and find the right people.', null, 'Ba điều ước, không có tên. Mình sẽ đọc rồi tìm đúng người.']], gotBy: ME },
    { k: 'find', to: 'merchant', give: GIVE, by: '🏮 Wish 1', todo: 'Đọc điều ước thứ nhất rồi mang đèn tới đúng người: Aria (cổng trời), Nimbus (cửa hàng), Orla (tháp chuông) hay Pell (đài quan sát)?', clue: [
      ['"Next week I will sell a blue cloud. Nobody has a blue cloud in their shop!"', '"Next week I am going to sell a blue cloud. No other shop will have one!"', '"Tuần sau mình sẽ bán một đám mây màu xanh. Chẳng cửa hàng nào có!"']],
      people: { merchant: { see: [['My wish! Yes, I am going to paint a cloud tonight. Thank you!', 'My wish! Yes, I am going to paint a cloud blue tonight. Thank you!', 'Điều ước của tôi! Đúng rồi, tối nay tôi sẽ sơn một đám mây. Cảm ơn con!']] },
        keeper: { no: ['It is not mine. I do not sell anything.', null, 'Không phải của chị. Chị có bán gì đâu.'] }, orla: { no: ['Not mine! I do not have a shop.', null, 'Không phải của cô! Cô làm gì có cửa hàng.'] }, pell: { no: ['I watch the clouds, but I never sell them.', null, 'Mình ngắm mây thôi, chứ không bán.'] } } },
    { k: 'find', to: 'orla', give: GIVE, by: '🏮 Wish 2', todo: 'Đọc điều ước thứ hai rồi mang đèn tới đúng người (Aria, Nimbus, Orla hay Pell)', clue: [
      ['"One day I will hear my bells from far away. In my tower they are too loud!"', '"One day I am going to listen to my bells from far away. Up in my tower they are much too loud!"', '"Một ngày nào đó mình sẽ nghe tiếng chuông của mình từ xa. Ở trong tháp thì to quá!"']],
      people: { orla: { see: [['Oh, it is mine! Aria can ring them for me one day, and I will stand by the palace.', 'Oh, it is mine! I am going to ask Aria to ring them for me, while I stand by the palace.', 'Ôi, của cô đấy! Cô sẽ nhờ Aria rung chuông giúp, còn cô ra cung điện đứng nghe.']] },
        keeper: { no: ['I ring the small bells here by the gate. They are not in a tower, and they are never too loud.', null, 'Chị rung mấy chiếc chuông nhỏ ở cổng này. Chúng không ở trong tháp, và chẳng bao giờ to quá.'] }, merchant: { no: ['My shop is very quiet. It is not my wish.', null, 'Cửa hàng của tôi yên tĩnh lắm. Không phải điều ước của tôi.'] }, pell: { no: ['I am in a high place too, but I have no bells.', null, 'Mình cũng ở chỗ cao, nhưng không có chuông.'] } } },
    { k: 'find', to: 'pell', give: GIVE, by: '🏮 Wish 3', todo: 'Đọc điều ước thứ ba rồi mang đèn tới đúng người (Aria, Nimbus, Orla hay Pell)', clue: [
      ['"I watch the clouds every night. Tomorrow I will tell everybody about the weather. I hope I will not be shy!"', '"I watch the clouds all night long. Tomorrow I am going to tell the whole kingdom about the weather. I hope I will not be too shy!"', '"Đêm nào mình cũng ngắm mây. Ngày mai mình sẽ nói cho mọi người biết thời tiết. Mong là mình không ngại!"']],
      people: { pell: { see: [['Oh… you read it. Yes, it is my wish. I want to make a weather programme.', 'Oh… you have read it. Yes, it is mine. I want to make a weather programme.', 'Ôi… con đọc rồi à. Ừ, là của mình đấy. Mình muốn làm chương trình thời tiết.'],
          ['I did not tell you, because I was afraid that you would laugh.', null, 'Mình không nói vì sợ con cười.'], ['You are not laughing! Then I will try. Can you write my words on the big board?', 'You are not laughing! Then I will try. Could you write my words on the big board for me?', 'Con không cười! Vậy mình sẽ thử. Con viết giúp mình lên tấm bảng to nhé?']] },
        keeper: { no: ['I am never shy! Who watches the clouds at night?', null, 'Chị có bao giờ ngại đâu! Ai ngắm mây ban đêm nhỉ?'] }, merchant: { no: ['I sleep at night. Somebody else watches the clouds.', null, 'Đêm tôi ngủ. Người khác ngắm mây cơ.'] }, orla: { no: ['I look at my bells, not at the clouds.', null, 'Cô nhìn chuông, chứ không nhìn mây.'] } } },
    { k: 'talk', who: 'board', from: 'pell', todo: 'Tới tấm bảng trước Cung điện Mây (giữa đảo), viết thời tiết ngày mai cho Pell', clue: [
      ['In the morning it will be sunny. In the afternoon there will be a strong wind.', 'In the morning it will be sunny, but in the afternoon there will be a strong wind.', 'Buổi sáng trời nắng. Buổi chiều có gió mạnh.'],
      ['In the evening it will rain. The board is in front of the Cloud Palace.', 'It is going to rain in the evening. The board stands in front of the Cloud Palace.', 'Buổi tối trời mưa. Tấm bảng ở trước Cung điện Mây.']],
      things: [T('board', 3.6, 15, 'board', 'tấm bảng thời tiết', { text: "PELL'S WEATHER\n?  ?  ?" })], who2: "📺 Pell's weather", say: [],
      ask: [
        A(['TOMORROW MORNING: it will be…', null], 'Buổi sáng mai trời thế nào?', ['sunny', 'windy', 'rainy'], ['The morning is the best time to go out tomorrow.', null, 'Sáng mai là lúc đẹp nhất để ra ngoài.'], 'In the morning it will be sunny|In the morning it will be sunny'),
        A(['TOMORROW AFTERNOON: it will be…', null], 'Buổi chiều mai trời thế nào?', ['windy', 'sunny', 'rainy'], ['Hold your hat in the afternoon!', null, 'Buổi chiều nhớ giữ chặt mũ nhé!'], 'there will be a strong wind|there will be a strong wind'),
        A(['TOMORROW EVENING: it will be…', null], 'Buổi tối mai trời thế nào?', ['rainy', 'sunny', 'windy'], ['Take your umbrella in the evening!', null, 'Buổi tối nhớ mang ô!'], 'In the evening it will rain|going to rain in the evening')],
      pick: { q: ['What will the viewers watch after the weather?', 'What will the viewers watch after the weather programme?', 'Sau phần thời tiết thì chiếu gì? Con chọn đi.'], o: [{ id: 'cartoon', t: 'A cartoon about a small cloud' }, { id: 'animals', t: 'A programme about sky birds' }, { id: 'talent', t: 'A talent show for shy people' }], then: [['People are coming to the palace. They are waiting for Pell!', 'People are already coming to the palace. They are waiting for Pell!', 'Mọi người đang kéo tới cung điện. Họ đợi Pell!']] } },
    { k: 'talk', who: 'pell', back: true, go: 'Go back to Pell.', todo: 'Về Đài quan sát xem Pell thế nào', say: [
      ['I did it! My voice was small at first, but everybody listened.', 'I did it! My voice was shaking at first, but everybody listened to me.', 'Mình làm được rồi! Lúc đầu giọng mình bé xíu, nhưng ai cũng lắng nghe.'],
      { by: { cartoon: ['Then they watched your cartoon. Even the king laughed!', null, 'Rồi mọi người xem phim hoạt hình con chọn. Đến nhà vua cũng cười!'], animals: ['Then they watched your programme. Three sky birds came to watch it too!', null, 'Rồi mọi người xem chương trình con chọn. Có ba chú chim trời cũng tới xem!'], talent: ['Then ten shy people sang on your show. I was not the only one!', null, 'Rồi mười người nhút nhát lên hát trong chương trình con chọn. Hoá ra không chỉ mình mình ngại!'] } },
      ['Tomorrow I will do it again. My wish came true, thanks to you!', 'Tomorrow I am going to do it again. My wish has come true, thanks to you!', 'Ngày mai mình lại làm tiếp. Điều ước của mình thành sự thật rồi, nhờ con đấy!']] }],
  after: { pell: ['Good evening, viewers! Oh, it is you. I say that to everybody now!', null, 'Xin chào quý vị khán giả! À, là con. Giờ gặp ai mình cũng nói thế!'], orla: ['Aria rang my bells yesterday, and I listened from the palace. They will always be my favourite sound.', null, 'Hôm qua Aria rung chuông giúp, cô đứng ở cung điện nghe. Đó mãi là âm thanh cô thích nhất.'] },
  set: [T('board', 3.6, 15, 'board', 'tấm bảng thời tiết', { from: 6, text: "PELL'S WEATHER\nmorning: sunny\nafternoon: windy\nevening: rainy", read: [{ by: { cartoon: ["After Pell's weather tonight: a cartoon about a small cloud!", null, 'Tối nay sau phần thời tiết của Pell: phim hoạt hình về một đám mây nhỏ!'], animals: ["After Pell's weather tonight: a programme about sky birds!", null, 'Tối nay sau phần thời tiết của Pell: chương trình về các loài chim trời!'], talent: ["After Pell's weather tonight: a talent show for shy people!", null, 'Tối nay sau phần thời tiết của Pell: cuộc thi tài năng cho người nhút nhát!'] } }] }), T('w1', 6, 16, 'lantern', '', { from: 7, lit: true, up: 3.2 }), T('w2', 1.2, 16.4, 'lantern', '', { from: 7, lit: true, up: 3.8 }), T('w3', 8, 13.6, 'lantern', '', { from: 7, lit: true, up: 4.3 })] },

  // ------------------------------------------------------------ 8. orders and sport: do exactly what the card says, then judge a race by its rules
  fairy: { en: 'The Leaf Race', vi: 'Gặp Fern ở Thác nước phía tây: lũ ếch muốn thi chạy mà quên mất đường và luật. Làm đúng theo lời hướng dẫn, viết lại luật, rồi làm trọng tài.', giver: 'fern', steps: [
    { k: 'talk', who: 'fern', say: [
      ['My frogs want to play the Leaf Race today. But they forgot the way!', 'My frogs want to play the Leaf Race today, but they have forgotten the way!', 'Lũ ếch của chị muốn thi Cuộc đua Chiếc lá. Nhưng chúng quên mất đường chạy!'],
      ['There are four posts round the Moon Pond. Run first, please, and they will watch you.', 'There are four posts round the Moon Pond. Please run first, and they will watch you.', 'Có bốn cây cột quanh Hồ Trăng. Con chạy trước nhé, chúng sẽ nhìn theo.']] },
    { k: 'seq', order: ['yellow', 'blue', 'red', 'green'], from: 'fern', by: 'Fern', todo: 'Chạm bốn cây cột quanh Hồ Trăng theo đúng thứ tự trong lời hướng dẫn', clue: [
      ['Start at the yellow post. Then run to the blue post.', 'Start at the yellow post, but do not go to the red one next.', 'Bắt đầu ở cột vàng. Rồi chạy tới cột xanh dương.'],
      ['Do not touch the red post before the blue one! Finish at the green post.', 'Touch the blue post before the red one, and finish at the green post.', 'Đừng chạm cột đỏ trước cột xanh dương! Kết thúc ở cột xanh lá.']],
      things: [T('yellow', -3, 17.5, 'pole', 'cây cột vàng', { tone: '#f2c62e' }), T('blue', 12.5, 2, 'pole', 'cây cột xanh dương', { tone: '#3f7fe0' }), T('red', -12.5, 4, 'pole', 'cây cột đỏ', { tone: '#e0483a' }), T('green', 4.5, -8.5, 'pole', 'cây cột xanh lá', { tone: '#48a848' })],
      no: ['Stop! Not that post. Read the next step again.', 'Stop! That is not the next post. Read the instructions again.', 'Dừng lại! Chưa phải cột đó. Đọc lại bước tiếp theo nhé.'],
      got: [['Ribbit! Now we know the way. But what are the rules?', 'Ribbit! Now we know the way. But what are the rules of the race?', 'Ộp! Giờ chúng tớ biết đường rồi. Nhưng luật chơi thế nào?']], gotBy: '🐸 The frogs' },
    { k: 'find', to: 'bramble', give: ['Ask about the rules · Hỏi về luật chơi', 'Not yet · Để sau'], by: '🐸 The frogs', todo: 'Tìm đúng người từng làm trọng tài năm ngoái (Flora ở nhà nấm, Thistle ở cửa hàng, Fern ở thác nước hay Bramble ở cối xay?)', clue: [
      ["Ask last year's judge! We do not remember the name.", "Ask last year's judge! We are frogs, so we have forgotten the name.", 'Hỏi trọng tài năm ngoái ấy! Chúng tớ quên tên rồi.'],
      ['But we remember this: the judge had white flour on both hands.', 'But we do remember this: there was white flour on both of the judge\'s hands.', 'Nhưng chúng tớ nhớ: hai tay trọng tài dính bột mì trắng.']],
      people: { bramble: { see: [['Flour on my hands? Ha ha! Of course, I bake bread. Yes, I was the judge!', 'Flour on my hands? Ha ha! Of course, I bake bread all day. Yes, I was the judge!', 'Tay dính bột mì à? Ha ha! Tất nhiên, bác nướng bánh mà. Đúng, bác là trọng tài đấy!']] },
        keeper: { no: ['I shout "Go!" at the games, but look: my hands are clean. Who bakes bread here?', null, 'Cô hô "Bắt đầu!" thôi, tay cô sạch mà. Ở đây ai nướng bánh nhỉ?'] }, merchant: { no: ['There is only flower dust on my hands, and it is yellow!', null, 'Tay tôi chỉ dính phấn hoa thôi, mà phấn hoa thì màu vàng!'] }, fern: { no: ['My hands are wet, not white! Go to the mill side of the island.', null, 'Tay chị ướt chứ có trắng đâu! Con sang phía cối xay xem.'] } } },
    { k: 'talk', who: 'rules', from: 'bramble', todo: 'Về Hồ Trăng, viết ba điều luật lên tấm bảng', clue: [
      ['Rule one: run when you hear the bell. Rule two: do not push.', 'Rule one: run as soon as you hear the bell. Rule two: do not push your friends.', 'Luật một: nghe chuông thì chạy. Luật hai: không xô đẩy.'],
      ['Rule three is the most important: if somebody falls, stop and help.', 'Rule three is the most important of all: if somebody falls, stop and help.', 'Luật ba quan trọng nhất: có ai ngã thì dừng lại giúp.']],
      things: [T('rules', 5.5, 17.5, 'board', 'tấm bảng luật chơi', { text: 'THE LEAF RACE\n1 ?  2 ?  3 ?' })], who2: '🍃 The Leaf Race', say: [],
      ask: [
        A(['RULE 1: Run when you ___.', null], 'Chọn lời đúng cho luật 1.', ['hear the bell', 'see the flag', 'hear the frogs'], ['It goes "Ding!", and everybody can hear it.', null, 'Nó kêu "keng!", và ai cũng nghe thấy.'], 'run when you hear the bell|run as soon as you hear the bell'),
        A(['RULE 2: Do not ___.', null], 'Chọn lời đúng cho luật 2.', ['push', 'stop', 'jump'], ['Bramble talked about your hands, not about your feet.', null, 'Bác Bramble nói chuyện đôi tay, không phải đôi chân.'], 'do not push|do not push'),
        A(['RULE 3: If somebody falls, ___.', null], 'Chọn lời đúng cho luật 3.', ['stop and help', 'jump over them', 'call the judge'], ['Bramble said that this rule is the most important. What does a good friend do?', null, 'Bác Bramble bảo luật này quan trọng nhất. Một người bạn tốt sẽ làm gì?'], 'if somebody falls, stop and help|if somebody falls, stop and help')],
      got: [['The rules are ready, and the frogs are ready. Ring the bell!', null, 'Luật xong rồi, ếch cũng sẵn sàng. Rung chuông đi!']] },
    { k: 'talk', who: 'bell', go: 'Ring the bell, and watch the race!', todo: 'Rung chiếc chuông bên Hồ Trăng, xem cuộc đua và làm trọng tài', things: [T('bell', -7, 16.5, 'bell', 'chiếc chuông', { ring: true })], who2: '🐸 The race', say: [
      ['Ding! Three frogs jump: Flash, Pudding and little Bean. Bean is in front!', 'Ding! Three frogs jump off: Flash, Pudding and little Bean. And Bean is in front!', 'Keng! Ba chú ếch nhảy đi: Flash, Pudding và Bean bé xíu. Bean dẫn đầu!'],
      ['Oh no, Pudding falls! Bean stops and helps him.', 'Oh no, Pudding falls over! Bean stops at once and helps him.', 'Ôi, Pudding ngã! Bean dừng lại giúp bạn.'],
      ['Flash jumps over them and finishes first. Bean and Pudding come last, hand in hand.', 'Flash jumps over them and finishes first. Bean and Pudding come in last, hand in hand.', 'Flash nhảy qua đầu hai bạn và về nhất. Bean và Pudding về cuối, tay nắm tay.']],
      ask: [A(['Which frog remembered rule three?', null], 'Chú ếch nào nhớ luật số ba?', ['Bean', 'Flash', 'Pudding'], ['Rule three: if somebody falls, stop and help. Who stopped?', null, 'Luật ba: có ai ngã thì dừng lại giúp. Ai đã dừng?'], 'Bean stops and helps him|Bean stops at once and helps him')],
      pick: { q: ['You are the judge. Who gets the cup?', 'You are the judge now. Who will get the cup?', 'Con là trọng tài. Cúp trao cho ai? Con quyết định.'], o: [{ id: 'bean', t: 'Bean, because she helped' }, { id: 'flash', t: 'Flash, because he was fast' }, { id: 'all', t: 'All three, because they tried' }], then: [{ by: {
        bean: ['Bean holds the cup. It is bigger than her! Flash looks at the rules and says: "Next time, I will stop too."', null, 'Bean ôm chiếc cúp to hơn cả mình! Flash nhìn bảng luật rồi nói: "Lần sau tớ cũng sẽ dừng lại."'],
        flash: ['Flash takes the cup. Then he looks at rule three. "No," he says. "This is for Bean," and he gives it to her.', null, 'Flash nhận cúp. Rồi cậu nhìn luật số ba. "Không," cậu nói, "cái này của Bean," và đưa cúp cho bạn.'],
        all: ['Three frogs drink flower tea from one cup. Flash says to Bean: "You ran the best race."', null, 'Ba chú ếch uống trà hoa chung một chiếc cúp. Flash bảo Bean: "Cậu mới là người chạy hay nhất."'] } }] } },
    { k: 'talk', who: 'fern', back: true, go: 'Go back to Fern.', todo: 'Về Thác nước kể cho Fern', say: [
      ['I heard the frogs from here! They are so happy.', 'I could hear the frogs from here! They have never been so happy.', 'Đứng đây chị cũng nghe thấy lũ ếch! Chúng vui lắm.'],
      ['Do you know something? Bean always came last before. Today everybody shouted her name.', 'Did you know that Bean always came last before? Today everybody was shouting her name.', 'Con biết không? Trước giờ Bean toàn về cuối. Hôm nay ai cũng gọi tên bạn ấy.'],
      ['Some children always come last, and nobody says "Well done". Remember that, Word Keeper.', null, 'Có những bạn nhỏ lúc nào cũng về cuối mà chẳng ai nói "Giỏi lắm". Con nhớ điều đó nhé, Người Giữ Chữ.']] }],
  after: { fern: ['The frogs race every morning now. When one falls, they all stop. It takes hours!', null, 'Giờ sáng nào lũ ếch cũng chạy đua. Một chú ngã là cả bọn dừng lại. Đua mất mấy tiếng liền!'], bramble: ['I baked a cake for the frogs. Do not eat it! There are flies in it.', null, 'Bác nướng một cái bánh cho lũ ếch. Đừng ăn nhé! Trong đó có ruồi đấy.'] },
  set: [T('yellow', -3, 17.5, 'pole', '', { from: 2, tone: '#f2c62e' }), T('blue', 12.5, 2, 'pole', '', { from: 2, tone: '#3f7fe0' }), T('red', -12.5, 4, 'pole', '', { from: 2, tone: '#e0483a' }), T('green', 4.5, -8.5, 'pole', '', { from: 2, tone: '#48a848' }),
    T('rules', 5.5, 17.5, 'board', 'tấm bảng luật chơi', { from: 4, text: 'THE LEAF RACE\n1 Run when you hear the bell.\n2 Do not push.\n3 If somebody falls, stop and help.', read: [['Rule three is the most important: if somebody falls, stop and help.', null, 'Luật ba quan trọng nhất: có ai ngã thì dừng lại giúp.']] }),
    T('cup', -7, 16.5, 'frogs', 'ba chú ếch', { from: 5, read: [['Ribbit! Ready, steady, go! Bean waves her small green hand at you.', null, 'Ộp! Sẵn sàng, chạy! Bean vẫy bàn tay xanh bé xíu chào con.']] })] },

  // ------------------------------------------------------------ 9. warnings: the right board at the right place, and a noise that is not the volcano
  volcano: { en: 'The strange noise', vi: 'Gặp Magnus ở Chòi canh lửa phía tây: đêm qua núi kêu rất lạ, ba chỗ bốc khói. Đặt đúng biển cảnh báo, rồi tìm xem cái gì gây ra tiếng động.', giver: 'magnus', steps: [
    { k: 'talk', who: 'magnus', say: [
      ['Last night the mountain made a strange noise. This morning, three places look dangerous!', 'The mountain was making a strange noise all night, and this morning three places look dangerous!', 'Đêm qua núi phát ra tiếng động lạ. Sáng nay có ba chỗ trông nguy hiểm!'],
      ['I must stay in my tower. Will you put up my warning boards?', 'I cannot leave my tower, so will you put up my warning boards for me?', 'Chú phải ở lại chòi canh. Con đặt giúp chú mấy tấm biển cảnh báo nhé?']] },
    { k: 'each', from: 'magnus', todo: 'Tới ba chỗ có cọc biển trống, xem ở đó nguy hiểm gì rồi chọn đúng lời cảnh báo', clue: [
      ['Go to the lava pool, and to two big rocks: one is west of the zigzag road, and one is east of it.', 'Go to the lava pool first, and then to two big rocks: one stands to the west of the zigzag road, and the other to the east.', 'Con tới hồ dung nham, rồi tới hai tảng đá to: một ở phía tây, một ở phía đông đường zíc zắc.'],
      ['Look carefully before you choose. A wrong warning helps nobody!', 'Look carefully at each place before you choose, because a wrong warning helps nobody!', 'Nhìn kỹ rồi hãy chọn. Cảnh báo sai thì chẳng giúp được ai!']],
      things: [
        T('pool', 16, 24, 'post', 'chỗ gần hồ dung nham', { text: '?', after: 'DO NOT TOUCH\nTHE STONES', by: '⚠ The lava pool', see: [['The stones here are black. A leaf falls on one, and it starts to burn!', 'The stones here are black. When a leaf falls on one of them, it starts to burn!', 'Đá ở đây màu đen. Một chiếc lá rơi lên và bốc cháy!']],
          ask: [A(['Which warning is right for this place?', null], 'Lời cảnh báo nào đúng cho chỗ này?', ['Do not touch the stones', 'Do not talk near the rock', 'Do not walk on the ground'], ['What burnt the leaf?', 'What was it that burnt the leaf?', 'Cái gì làm chiếc lá cháy?'], 'falls on one, and it starts to burn|falls on one of them, it starts to burn')] }),
        T('fall', -14.5, 12, 'post', 'chỗ gần tảng đá phía tây', { rock: true, text: '?', after: 'DO NOT TALK\nNEAR THE ROCK', by: '⚠ The west rock', see: [['Small stones are falling from the rock. When you say "Oh!", more stones fall.', 'Small stones keep falling from the rock. As soon as you say "Oh!", more of them come down.', 'Đá nhỏ đang rơi từ tảng đá xuống. Con vừa kêu "Ôi!" thì đá rơi nhiều hơn.']],
          ask: [A(['Which warning is right for this place?', null], 'Lời cảnh báo nào đúng cho chỗ này?', ['Do not talk near the rock', 'Do not touch the stones', 'Do not walk on the ground'], ['What made more stones fall?', null, 'Điều gì làm đá rơi nhiều hơn?'], 'When you say "Oh!", more stones fall|As soon as you say "Oh!"')] }),
        T('thin', 14.5, -7.5, 'post', 'chỗ gần tảng đá phía đông', { rock: true, text: '?', after: 'DO NOT WALK\nON THE GROUND', by: '⚠ The east rock', see: [['The ground is as thin as paper here. It breaks under your foot!', 'The ground here is as thin as an eggshell. It breaks when you put one foot on it!', 'Mặt đất ở đây mỏng dính. Con vừa đặt chân là nó nứt!']],
          ask: [A(['Which warning is right for this place?', null], 'Lời cảnh báo nào đúng cho chỗ này?', ['Do not walk on the ground', 'Do not touch the stones', 'Do not talk near the rock'], ['What broke, and why?', null, 'Cái gì vỡ, và vì sao?'], 'It breaks under your foot|It breaks when you put one foot on it')] })],
      got: [['Rrrr… There is the noise again! It comes from the Ash Cave, in the east.', 'Rrrr… There is that noise again! It is coming from the Ash Cave, in the east.', 'Khò… Lại tiếng động ấy! Nó phát ra từ Hang tro ở phía đông.']], gotBy: '🌋 The mountain' },
    { k: 'talk', who: 'rhea', open: true, go: 'Go to the Ash Cave and talk to Rhea.', todo: 'Tới Hang tro phía đông hỏi Rhea về tiếng động', say: [
      ['Shh! Do you hear it? Rrrr… then nothing… then rrrr again.', 'Shh! Can you hear it? Rrrr… then nothing… then rrrr again.', 'Suỵt! Con nghe không? Khò… rồi im… rồi lại khò…'],
      ['Magnus says: "Everybody must leave the valley!" But a mountain does not stop to breathe.', 'Magnus says that everybody must leave the valley. But a mountain does not stop to breathe, does it?', 'Chú Magnus bảo: "Mọi người phải rời thung lũng!" Nhưng núi đâu có dừng lại để thở.']] },
    { k: 'find', to: 'spring', from: 'rhea', take: INTO, todo: 'Xem ba cái hố quanh Hang tro, chỉ nhìn vào cái hố an toàn', clue: [
      ['The noise comes from one of the holes near my cave. But you must be careful!', 'The noise is coming from one of the holes near my cave, but you must be careful!', 'Tiếng động từ một cái hố gần hang của cô. Nhưng con phải cẩn thận!'],
      ['A safe hole is warm, not hot. Its water is clean, and green plants grow there.', 'A safe hole is warm, but never hot. Its water is clean, and green plants grow round it.', 'Hố an toàn thì ấm, không nóng. Nước trong, và có cây xanh mọc.']],
      things: [
        T('hot', 39.5, -10.5, 'hole', 'cái hố', { tone: '#ff6a2a', see: [['This hole is very hot. The ground is grey, and nothing grows here.', null, 'Hố này rất nóng. Đất xám xịt, không có gì mọc.']], no: ['Stop! It is hot, and there are no plants. You must not look in.', null, 'Dừng lại! Nóng mà lại không có cây. Con không được nhìn vào.'] }),
        T('bad', 38, 1.5, 'hole', 'cái hố', { tone: '#c8b838', see: [['This hole is warm, but its water is yellow and it smells bad.', null, 'Hố này ấm, nhưng nước vàng và có mùi khó chịu.']], no: ['Stop! The water must be clean. Do not go near yellow water!', null, 'Dừng lại! Nước phải trong cơ. Đừng lại gần nước vàng!'] }),
        T('spring', 47.5, 3.5, 'spring', 'cái hố', { see: [['This hole is warm. You can see the bottom of the water, and there are small green plants.', null, 'Hố này ấm. Nhìn thấy tận đáy nước, và có mấy cây xanh nhỏ.']] })],
      got: [['You look inside… It is a tortoise, as big as a cart! It is asleep in the warm water.', 'You look inside… It is a tortoise as big as a cart, and it is fast asleep in the warm water!', 'Con nhìn vào trong… Một con rùa to bằng cái xe! Nó đang ngủ trong nước ấm.'],
        ['Rrrr… The mountain is not angry. The tortoise is snoring!', 'Rrrr… So the mountain is not angry at all. It is only a tortoise, and it is snoring!', 'Khò… Núi đâu có giận. Là con rùa đang ngáy!']], gotBy: ME,
      pick: { q: ['What shall we write on the board here?', 'What should we write on the board here?', 'Viết gì lên tấm biển ở đây? Con chọn đi.'], o: [{ id: 'SHH! DO NOT WAKE\nTHE TORTOISE', t: 'Shh! Do not wake the tortoise' }, { id: 'WARM WATER:\nSWIM SLOWLY', t: 'Warm water: swim slowly' }, { id: 'PLEASE BRING\nIT A FLOWER', t: 'Please bring it a flower' }], then: [['Rrrr… The tortoise opens one eye, reads your board, and goes back to sleep.', null, 'Khò… Con rùa mở một mắt, đọc tấm biển của con, rồi ngủ tiếp.']] } },
    { k: 'talk', who: 'magnus', back: true, go: 'Go back to Magnus. Is the valley in danger?', todo: 'Về Chòi canh lửa báo cho Magnus: có phải rời thung lũng không', say: [
      ['You are back! Tell me quickly. Must everybody leave the valley?', 'You are back! Tell me quickly: must everybody leave the valley?', 'Con về rồi! Nói mau, mọi người có phải rời thung lũng không?']],
      ask: [A(['What do you tell Magnus?', 'What will you tell Magnus?'], 'Con báo cho Magnus thế nào?', ['No! It is only a tortoise', 'Yes! The lava is coming', 'Yes! The cave is burning'], ['Think. Who made the noise?', null, 'Nghĩ xem, ai gây ra tiếng động?'], 'The tortoise is snoring|only a tortoise, and it is snoring')],
      got: [['A tortoise? Ha ha! This morning I wrote in my book: STRANGE NOISE, DANGER!', 'A tortoise? Ha ha! And this morning I wrote in my book: STRANGE NOISE, GREAT DANGER!', 'Con rùa á? Ha ha! Sáng nay chú còn ghi vào sổ: TIẾNG ĐỘNG LẠ, NGUY HIỂM!'],
        ['Tonight I will write: GOOD NIGHT, TORTOISE.', null, 'Tối nay chú sẽ ghi: CHÚC RÙA NGỦ NGON.']] }],
  after: { magnus: ['The mountain is quiet today. The tortoise is not! You must still carry water with you.', 'The mountain is quiet today, but the tortoise is not! You must still carry water with you.', 'Hôm nay núi yên tĩnh. Con rùa thì không! Vẫn phải nhớ mang nước theo nhé.'], rhea: ['Shh! We must speak quietly here now. Yesterday the tortoise smiled at me!', null, 'Suỵt! Giờ ở đây phải nói khẽ. Hôm qua con rùa cười với cô đấy!'] },
  set: [T('pool', 16, 24, 'post', '', { from: 2, text: 'DO NOT TOUCH\nTHE STONES' }), T('fall', -14.5, 12, 'post', '', { rock: true, from: 2, text: 'DO NOT TALK\nNEAR THE ROCK' }), T('thin', 14.5, -7.5, 'post', '', { rock: true, from: 2, text: 'DO NOT WALK\nON THE GROUND' }),
    T('spring', 47.5, 3.5, 'spring', 'con rùa đang ngủ', { from: 4, tortoise: true, text: '{pick}', read: [['Rrrr… rrrr… It is dreaming. One of its feet is running!', null, 'Khò… khò… Nó đang mơ. Một chân còn đang chạy kìa!']] })] },

  // ------------------------------------------------------------ 10. messages to the future: four pieces of a voice that needed forty years
  crystal: { en: 'A voice from far away', vi: 'Gặp Juno ở Tinh thể Vọng phía đông: có một lời nhắn vỡ thành bốn mảnh, bay vào bốn viên pha lê nhỏ. Tìm đủ, ghép lại và tìm xem ai đã gửi.', giver: 'juno', steps: [
    { k: 'talk', who: 'juno', say: [
      ['Last night the Echo Crystal spoke! It was the voice of a child.', 'Last night the Echo Crystal spoke, and it was the voice of a child!', 'Đêm qua Tinh thể Vọng cất tiếng! Đó là giọng một đứa trẻ.'],
      ['But the message broke into four pieces, and they flew into four small crystals.', null, 'Nhưng lời nhắn vỡ thành bốn mảnh, bay vào bốn viên pha lê nhỏ.']] },
    { k: 'each', from: 'juno', todo: 'Tìm bốn viên pha lê nhỏ đang giữ giọng nói: đọc xem chúng ở gần những đâu', clue: [
      ["One is near the East Mine, and one is near the miners' camp.", "You will find one near the East Mine, and another near the miners' camp.", 'Một viên gần Hầm mỏ phía đông, một viên gần trại thợ mỏ.'],
      ['One is on the south side of the Glow Lake, and one is near the West Tunnel.', 'The third is on the south side of the Glow Lake, and the last one is near the West Tunnel.', 'Một viên ở bờ nam Hồ Phát Sáng, một viên gần Đường hầm phía tây.']],
      things: [
        T('mine', 49.5, 7, 'shard', 'viên pha lê biết nói', { by: '💎 A small voice', see: [['"Next, my plan: when I grow up, I will look after the purple crystal."', '"Next, here is my plan: when I grow up, I will look after the purple crystal."', '"Tiếp theo là dự định của mình: lớn lên mình sẽ chăm sóc viên tinh thể tím."']] }),
        T('camp', -11, 47.5, 'shard', 'viên pha lê biết nói', { by: '💎 A small voice', see: [['"First, about me: I am nine years old, and I live in this cave."', '"First, let me tell you about myself: I am nine years old, and I live in this cave."', '"Đầu tiên là về mình: mình chín tuổi, sống trong hang này."']] }),
        T('lake', 3.5, 23, 'shard', 'viên pha lê biết nói', { by: '💎 A small voice', see: [['"Hello, future! Can anybody hear me?"', '"Hello, people of the future! Can anybody hear me?"', '"Chào tương lai! Có ai nghe thấy mình không?"']] }),
        T('tunnel', -48.5, 9, 'shard', 'viên pha lê biết nói', { by: '💎 A small voice', see: [['"I might forget this one day, so please tell me about it. Goodbye!"', '"I might forget this message one day, so please tell me about it. Goodbye!"', '"Có thể một ngày nào đó mình sẽ quên, nên hãy nhắc mình nhé. Tạm biệt!"']] })],
      got: [['I have four pieces. The stone table by the lake can play them together.', 'I have all four pieces. The stone table by the lake can play them together.', 'Mình có đủ bốn mảnh rồi. Bàn đá cạnh hồ sẽ ghép chúng lại được.']], gotBy: ME },
    { k: 'talk', who: 'table', go: 'Go to the stone table south of the Glow Lake.', todo: 'Tới bàn đá ở bờ nam Hồ Phát Sáng, ghép bốn mảnh theo đúng thứ tự', things: [T('table', -4, 24, 'table', 'bàn đá')], who2: '🎵 The stone table', say: [],
      ask: [ORDER(['Put the message in order.', null], 'Bấm bốn mảnh theo thứ tự của lời nhắn: chào trước, chào tạm biệt sau cùng.', ['Hello, future!', 'First, about me', 'Next, my plan', 'Goodbye!'], ['Listen to the small words: first… next…', null, 'Để ý mấy từ nhỏ: first (đầu tiên)… next (tiếp theo)…'], 'Next, my plan|Next, here is my plan')],
      got: [['The table sings, and the voice is clear now. But who is it?', 'The table starts to sing, and now the voice is clear. But whose voice is it?', 'Bàn đá ngân lên, giọng nói nghe rõ rồi. Nhưng là ai nhỉ?']] },
    { k: 'find', to: 'otto', give: GIVE, by: '💎 The voice', todo: 'Tìm xem đứa trẻ trong lời nhắn bây giờ là ai (Opal, Flint, Juno hay Otto?)', clue: [
      ['"I am nine years old… When I grow up, I will look after the purple crystal."', null, '"Mình chín tuổi… Lớn lên mình sẽ chăm sóc viên tinh thể tím."']],
      people: { otto: { see: [['That voice… It is me! I sent that message when I was nine.', 'That voice… It is me! I sent that message when I was nine years old.', 'Giọng nói đó… Là chú! Chú gửi lời nhắn ấy hồi chín tuổi.'], ['That was forty years ago. I forgot it. But look: I kept my promise!', 'That was forty years ago, and I forgot all about it. But look: I kept my promise!', 'Bốn mươi năm rồi. Chú quên mất. Nhưng nhìn này: chú đã giữ lời!']],
          pick: { q: ['Now it is your turn. What will you say to the future?', 'Now it is your turn. What will you say to the people of the future?', 'Giờ tới lượt con. Con muốn nói gì với tương lai?'], o: [{ id: 'I will still love new words!', t: 'I will still love new words!' }, { id: 'I might live on the moon!', t: 'I might live on the moon!' }, { id: 'We will be good friends!', t: 'We will be good friends!' }], then: [['Lovely! Say it to the clear crystal on the road. It is still empty.', 'Lovely! Say it to the clear crystal by the road. It has been empty for years.', 'Hay lắm! Con nói với viên pha lê trong suốt bên đường nhé. Nó còn trống.']] } },
        keeper: { no: ['It is not me. I am still young, and I look after the mine.', null, 'Không phải mình. Mình còn nhỏ, và mình trông hầm mỏ cơ.'] }, merchant: { no: ['I look after my shop, not a crystal. What colour did the voice say?', null, 'Tôi trông cửa hàng, không trông tinh thể. Giọng đó nói màu gì nhỉ?'] }, juno: { no: ['My crystal is blue, not purple. Try the other side of the cave!', null, 'Tinh thể của cô màu xanh, không phải tím. Thử sang bên kia hang xem!'] } } },
    { k: 'talk', who: 'clear', go: 'Speak to the clear crystal, east of Otto.', todo: 'Tới viên pha lê trong suốt trên đường, phía đông chỗ Otto, gửi lời nhắn của con', things: [T('clear', -34, -14, 'shard', 'viên pha lê trong suốt', { tone: '#e8f6ff', big: true })], who2: '💎 The clear crystal', say: [
      ['You say: "{pick}" The crystal shines. Your voice is inside it now.', 'You say: "{pick}" The crystal starts to shine, and your voice is inside it now.', 'Con nói: "{pick}" Viên pha lê sáng lên. Giọng của con ở trong đó rồi.']] },
    { k: 'talk', who: 'juno', back: true, go: 'Go back to Juno.', todo: 'Về Tinh thể Vọng kể cho Juno', say: [
      ['So it was Otto! He was a boy, and he spoke to us.', 'So it was Otto! He was only a boy, and he was speaking to us.', 'Hoá ra là Otto! Hồi đó chú ấy là một cậu bé, và nói chuyện với chúng ta.']],
      ask: [A(['How long did his message travel?', null], 'Lời nhắn của chú ấy đi mất bao lâu?', ['Forty years', 'Nine years', 'One night'], ['He was nine THEN. How many years ago was that?', null, 'LÚC ĐÓ chú ấy chín tuổi. Chuyện đó cách đây bao nhiêu năm?'], 'forty years ago|forty years ago')],
      got: [['Then your message will arrive in forty years. I hope a kind child will find it!', null, 'Vậy bốn mươi năm nữa lời nhắn của con sẽ tới nơi. Mong là một bạn nhỏ tốt bụng tìm thấy nó!']] }],
  after: { juno: ['The Echo Crystal says your message in its sleep. "{pick}" It is my favourite!', null, 'Tinh thể Vọng nói mơ lời nhắn của con đấy. "{pick}" Cô thích nhất câu đó!'], otto: ['I listen to that boy every evening. He was right: I am happy here.', 'I listen to that boy every evening. He was right about his future: I am happy here.', 'Tối nào chú cũng nghe lại cậu bé ấy. Cậu ấy nói đúng: chú thấy vui ở đây.'] },
  set: [T('table', -4, 24, 'table', 'bàn đá', { from: 3, read: [['The table sings: "Hello, future! Can anybody hear me?"', null, 'Bàn đá ngân lên: "Chào tương lai! Có ai nghe thấy mình không?"']] }), T('clear', -34, -14, 'shard', 'viên pha lê của con', { from: 5, tone: '#fff2a8', big: true, read: [['You hear your own voice: "{pick}"', null, 'Con nghe thấy giọng của chính mình: "{pick}"']] })] },

  // ------------------------------------------------------------ 11. "if": a robot that is not broken
  city: { en: 'The robot that stopped', vi: 'Gặp Ivy ở Nhà máy rô-bốt phía tây: rô-bốt dọn dẹp Tik đứng im trong công viên. Đọc hướng dẫn "nếu… thì…" để biết vì sao, rồi giúp nó.', giver: 'ivy', steps: [
    { k: 'talk', who: 'ivy', say: [
      ['Tik is our cleaning robot. This morning it stopped in the Green Park, and now it does not move.', 'Tik is our cleaning robot. It stopped in the Green Park this morning, and it has not moved since then.', 'Tik là rô-bốt dọn dẹp. Sáng nay nó dừng lại ở Công viên Xanh và không nhúc nhích.'],
      ['Here is the repair page. Look at the light on its head!', 'Here is the repair page. You should look at the light on its head first!', 'Đây là trang hướng dẫn sửa. Con nhìn cái đèn trên đầu nó nhé!']] },
    { k: 'talk', who: 'tik', from: 'ivy', todo: 'Tới Công viên Xanh (phía bắc nhà ga), xem đèn trên đầu Tik rồi tra hướng dẫn', clue: [
      ['If the light is red, the battery is empty. If it is yellow, a wheel is broken.', null, 'Nếu đèn đỏ thì hết pin. Nếu đèn vàng thì hỏng bánh xe.'],
      ['If the light is blue, nothing is broken. The robot is waiting.', 'If the light is blue, nothing is broken: the robot has decided to wait.', 'Nếu đèn xanh dương thì không hỏng gì. Rô-bốt đang chờ.']],
      things: [T('tik', -3.5, 27, 'robot', 'rô-bốt Tik')], who2: '🤖 Tik', say: [['Tik stands very still, with one arm up. The light on its head is blue.', 'Tik is standing very still, with one arm in the air. The light on its head is blue.', 'Tik đứng im phăng phắc, một tay giơ lên. Đèn trên đầu màu xanh dương.']],
      ask: [A(['So, what is wrong with Tik?', null], 'Vậy Tik bị làm sao?', ['Nothing: it is waiting', 'Its battery is empty', 'Its wheel is broken'], ['Look at the colour of the light again. Then read the repair page.', null, 'Nhìn lại màu đèn. Rồi đọc trang hướng dẫn.'], 'If the light is blue, nothing is broken|If the light is blue, nothing is broken')],
      got: [["There are words on Tik's screen: IF I MOVE, THEY WILL FALL.", null, 'Trên màn hình của Tik có chữ: NẾU MÌNH NHÚC NHÍCH, CHÚNG SẼ RƠI.']] },
    { k: 'find', to: 'hugo', give: ['Ask this person · Hỏi người này', 'Not yet · Để sau'], by: ME, todo: '"Chúng" là ai? Tìm đúng người có thể đã nhìn thấy (Nova ở nhà ga, Bolt ở cửa hàng, Ivy hay Hugo?)', clue: [
      ['Who are "they"? Somebody saw the park from the sky this morning.', 'Who are "they"? Somebody was looking at the park from the sky this morning.', '"Chúng" là ai? Sáng nay có người nhìn thấy công viên từ trên trời.'],
      ['If I ask a pilot, I will know!', 'If I can find a pilot, I will know!', 'Nếu mình hỏi một phi công thì sẽ biết!']],
      people: { hugo: { see: [['The park? Yes, I flew over it at six. A small bird was carrying old paper to the robot.', 'The park? Yes, I flew over it at six o\'clock. A small bird was carrying old paper to the robot.', 'Công viên à? Có, sáu giờ anh bay qua. Một con chim nhỏ đang tha giấy cũ tới chỗ rô-bốt.'], ['It came again and again. If you look behind its arm, you will find something!', null, 'Nó bay đi bay lại mãi. Nếu con nhìn sau cánh tay rô-bốt, con sẽ thấy đấy!']] },
        keeper: { no: ['I was in my lab all morning, and I never fly. Sorry!', null, 'Cả sáng chị ở trong phòng thí nghiệm, mà chị có bay bao giờ đâu. Xin lỗi nhé!'] }, merchant: { no: ['Beep! If I could fly, I would not sell shoes.', 'Beep! If I could fly, I would not be a shopkeeper.', 'Bíp! Nếu tôi biết bay thì tôi đã chẳng đi bán hàng.'] }, ivy: { no: ['I was here in the factory. You need somebody with a rocket.', null, 'Cô ở trong nhà máy suốt. Con cần tìm người có tên lửa cơ.'] } } },
    { k: 'talk', who: 'tik', go: 'Go back to Tik. Look behind its arm.', todo: 'Quay lại công viên, nhìn sau cánh tay Tik', things: [T('tik', -3.5, 27, 'robot', 'rô-bốt Tik', { nest: true })], who2: '🤖 Tik', say: [
      ['There is a nest of old paper behind its arm, with three small eggs in it!', 'Behind its arm there is a nest of recycled paper, and there are three small eggs in it!', 'Sau cánh tay Tik có một cái tổ bằng giấy cũ, trong tổ có ba quả trứng nhỏ!']],
      ask: [A(['What will happen if Tik moves?', null], 'Nếu Tik nhúc nhích thì chuyện gì xảy ra?', ['The eggs will fall', 'The bird will sing', 'The light will go red'], ['Read the words on its screen: IF I MOVE, THEY WILL FALL. Who are "they"?', null, 'Đọc màn hình: NẾU MÌNH NHÚC NHÍCH, CHÚNG SẼ RƠI. "Chúng" là gì?'], 'IF I MOVE, THEY WILL FALL|IF I MOVE, THEY WILL FALL')],
      got: [['New words on the screen: RAIN AT THREE. PLEASE HELP!', null, 'Màn hình hiện chữ mới: BA GIỜ CÓ MƯA. GIÚP VỚI!']] },
    { k: 'find', to: 'umbrella', by: '🤖 Tik', take: TAKE, todo: 'Tìm đồ cũ che mưa cho cái tổ: xem ba món đồ cũ quanh công viên và phòng thí nghiệm', clue: [
      ['THE EGGS MUST STAY DRY. I CAN HOLD SOMETHING LIGHT.', 'THE EGGS MUST STAY DRY, BUT I CAN ONLY HOLD SOMETHING LIGHT.', 'TRỨNG PHẢI KHÔ. MÌNH CẦM ĐƯỢC MÓN NHẸ.'],
      ['IF WATER COMES THROUGH IT, THE EGGS WILL GET COLD.', null, 'NẾU NƯỚC NGẤM QUA, TRỨNG SẼ LẠNH.']],
      things: [
        T('glass', -11, 11.5, 'crate', 'món đồ cũ gần phòng thí nghiệm', { tone: '#8ad8e8', see: [['A big window. Water cannot come through it, but it is heavier than you!', null, 'Một ô cửa kính to. Nước không ngấm qua, nhưng nó nặng hơn cả con!']], no: ['Tik can only hold something light.', null, 'Tik chỉ cầm được món nhẹ thôi.'] }),
        T('box', 12, 23.5, 'crate', 'món đồ cũ gần sân chơi', { tone: '#c89a5a', see: [['A paper box. It is light, but it gets soft and wet in the rain.', null, 'Một cái hộp giấy. Nhẹ, nhưng gặp mưa là mềm và ướt.']], no: ['It is light, but the water will come through.', null, 'Nó nhẹ, nhưng nước sẽ ngấm qua.'] }),
        T('umbrella', 12, 11.5, 'umbrella', 'món đồ cũ gần quán ăn', { see: [['An old umbrella. It is light, and the water runs off it.', null, 'Một chiếc ô cũ. Nó nhẹ, và nước trôi tuột đi.']] })],
      got: [['Somebody threw it away, but we can use it again!', 'Somebody has thrown it away, but we can reuse it!', 'Có người vứt nó đi, nhưng mình dùng lại được!']], gotBy: ME },
    { k: 'talk', who: 'tik', go: 'Give the umbrella to Tik.', todo: 'Mang chiếc ô về cho Tik ở công viên', things: [T('tik', -3.5, 27, 'robot', 'rô-bốt Tik', { nest: true })], who2: '🤖 Tik', say: [
      ['Tik opens the umbrella over the nest. The light on its head turns green.', 'Tik opens the umbrella over the nest, and the light on its head turns green.', 'Tik mở ô che cái tổ. Đèn trên đầu nó chuyển sang xanh lá.'], ['The screen says: THANK YOU. BUT WHO WILL CLEAN MY PARK?', null, 'Màn hình ghi: CẢM ƠN. NHƯNG AI SẼ DỌN CÔNG VIÊN CỦA MÌNH?']],
      pick: { q: ['Who will clean the park while Tik waits?', null, 'Ai dọn công viên trong lúc Tik chờ? Con chọn đi.'], o: [{ id: 'children', t: 'The children, after school' }, { id: 'bolt', t: 'Bolt, when his shop is closed' }, { id: 'all', t: 'Everybody: one thing each day' }], then: [['Tik writes it on its screen. The first helper will come today!', null, 'Tik viết lên màn hình của nó. Người giúp đầu tiên sẽ tới ngay hôm nay!']] } },
    { k: 'talk', who: 'ivy', back: true, go: 'Go back to Ivy.', todo: 'Về Nhà máy rô-bốt kể cho Ivy', say: [
      ['So Tik is not broken. It is the kindest robot in my factory!', 'So Tik was never broken. It is the kindest robot that I have ever made!', 'Vậy là Tik không hỏng. Nó là rô-bốt tốt bụng nhất nhà máy!'],
      { by: { children: ['The children are cleaning the park now. They sing, and the bird sings with them!', null, 'Bọn trẻ đang dọn công viên. Chúng hát, và con chim hát theo!'], bolt: ['Bolt is cleaning the park now. He says beep to every leaf!', null, 'Bolt đang dọn công viên. Gặp chiếc lá nào nó cũng kêu bíp!'], all: ['Everybody picks up one thing a day. The park is cleaner than before!', null, 'Mỗi người nhặt một thứ mỗi ngày. Công viên sạch hơn cả trước!'] } },
      ['Wait! Look at my screen. The eggs are opening!', 'Wait a second! Look at my screen: the eggs are opening!', 'Khoan! Nhìn màn hình này: trứng đang nở!']] }],
  after: { ivy: ['If you go to the park, you will hear three hungry birds. They all say beep!', 'If you go to the park, you will hear three hungry birds. They have already learnt to say beep!', 'Nếu con ra công viên, con sẽ nghe ba chú chim đói bụng. Cả ba đều kêu bíp!'], hugo: ['If I fly fast, the little birds hide. So now I fly slowly over the park.', null, 'Nếu anh bay nhanh thì mấy chú chim con trốn mất. Nên giờ anh bay chậm qua công viên.'] },
  set: [T('tik', -3.5, 27, 'robot', '', { from: 2, to: 3 }), T('tik', -3.5, 27, 'robot', '', { from: 4, to: 5, nest: true }), T('tik', -3.5, 27, 'robot', 'rô-bốt Tik', { from: 6, nest: true, umbrella: true, birds: 7, read: [['Beep! Beep! Beep! Three little birds look at you from under the umbrella.', null, 'Bíp! Bíp! Bíp! Ba chú chim con nhìn con từ dưới chiếc ô.']] })] },

  // ------------------------------------------------------------ 12. a dream without a name: whose is it? (it belongs to the boy behind Lord Hush)
  dream: { en: 'The dream with no name', vi: 'Gặp ông Basil ở Cầu Trăng phía tây: ông nhặt được một giấc mơ bị lạc. Đọc giấc mơ, hỏi mọi người, tìm ra chủ của nó.', giver: 'basil', steps: [
    { k: 'talk', who: 'basil', say: [
      ['Last night a dream fell on my bridge. It is the quietest dream in the world.', 'Last night a dream fell on my bridge, and it is the quietest dream that I have ever heard.', 'Đêm qua một giấc mơ rơi xuống cầu của ông. Đó là giấc mơ khẽ nhất trên đời.'],
      ['Somebody lost it, and cannot sleep well now. Look: I put it in this jar.', 'Somebody has lost it, and cannot sleep well without it. Look, I put it in this jar.', 'Có người đánh rơi nó, nên giờ ngủ không ngon. Nhìn này, ông cất nó trong hũ.'],
      ['In the dream, a small boy reads aloud. He is the slowest reader in the class, but nobody laughs at him.', 'In the dream, a small boy is reading aloud. He is the slowest reader in the class, but nobody laughs at him.', 'Trong mơ, một cậu bé đang đọc to. Cậu đọc chậm nhất lớp, nhưng không ai cười cậu.']] },
    { k: 'each', from: 'basil', todo: 'Đi hỏi Wren (Vườn gối bông, phía đông) và Dozy (cửa hàng gần cổng): có phải giấc mơ của họ không', clue: [['Whose dream is it? Ask Wren in the Pillow Garden, and Dozy in the shop near the gate.', 'Whose dream could it be? Ask Wren in the Pillow Garden, and Dozy in the shop near the gate.', 'Giấc mơ của ai nhỉ? Con hỏi Wren ở Vườn gối bông, và Dozy ở cửa hàng gần cổng.']],
      people: { wren: { see: [['It is not mine. I only dream about the softest pillows!', null, 'Không phải của cô. Cô chỉ mơ thấy những chiếc gối mềm nhất!'], ['But long ago, a boy came here at night. He never spoke. He wrote on small pieces of paper.', 'But long ago, a boy used to come here at night. He never spoke, so he wrote everything on small pieces of paper.', 'Nhưng ngày xưa, có một cậu bé hay tới đây ban đêm. Cậu chẳng bao giờ nói, chỉ viết ra những mảnh giấy nhỏ.'], ['He hid them under the biggest toy in the kingdom.', null, 'Cậu giấu chúng dưới món đồ chơi to nhất vương quốc.']] },
        merchant: { see: [['Not mine! My dreams are the loudest. They are full of sheep.', null, 'Không phải của tôi! Giấc mơ của tôi ồn nhất, toàn cừu là cừu.'], ['But I know the quietest person here. He walks near the Star Castle at night, all alone.', 'But I know who the quietest person here is. He walks near the Star Castle at night, all alone.', 'Nhưng tôi biết người lặng lẽ nhất ở đây. Đêm đêm người ấy đi một mình gần Lâu đài Ngôi Sao.']] } },
      got: [['A boy who wrote on small pieces of paper… I want to find them.', 'A boy who wrote on small pieces of paper… I must find them.', 'Một cậu bé viết ra giấy… Mình phải tìm mấy mảnh giấy ấy.']], gotBy: ME },
    { k: 'find', to: 'toy', from: 'wren', todo: 'Đọc xem cậu bé giấu giấy ở đâu, tới đó tìm', clue: [['He hid them under the biggest toy in the kingdom.', 'He used to hide them under the biggest toy in the kingdom.', 'Cậu giấu chúng dưới món đồ chơi to nhất vương quốc.']],
      things: [
        T('toy', 17.5, 18.5, 'box', 'cái hộp dưới chân con rồng đồ chơi', { see: [['Under the toy dragon there is a small box. There are papers in it!', null, 'Dưới con rồng đồ chơi có một cái hộp nhỏ. Bên trong có giấy!']] }),
        T('teapot', -30, 5.5, 'box', 'cái hộp cạnh ngôi nhà ấm trà', { see: [['There are only cups in this box.', null, 'Trong hộp này chỉ có tách trà.']], no: ['A teapot house is big, but nobody plays with it.', null, 'Ngôi nhà ấm trà thì to, nhưng có ai chơi với nó đâu.'] }),
        T('fountain', 3.5, 10, 'box', 'cái hộp cạnh đài phun nước', { see: [['There are wet coins in this box.', null, 'Trong hộp này có mấy đồng xu ướt.']], no: ['Paper does not like water! Think of a toy.', null, 'Giấy sợ nước lắm! Nghĩ tới đồ chơi xem.'] }),
        T('sweets', 17, -22, 'box', 'cái hộp cạnh quầy kẹo', { see: [['There are old sweets in this box. They are as hard as stones.', null, 'Trong hộp này có mấy viên kẹo cũ, cứng như đá.']], no: ['Children love sweets, but sweets are not toys.', null, 'Trẻ con thích kẹo, nhưng kẹo không phải đồ chơi.'] })],
      got: [['"I can read now. I read every night, but nobody can hear me. H."', '"I can read well now. I read aloud every night, but nobody can hear me. H."', '"Giờ mình đọc được rồi. Đêm nào mình cũng đọc, nhưng không ai nghe thấy. H."']], gotBy: '📄 A small paper' },
    { k: 'talk', who: 'keeper', open: true, go: 'Show the paper to Luma.', todo: 'Mang mảnh giấy tới cho Luma ở gần cổng', say: [
      ['The letter H… and a quiet person near the Star Castle.', 'The letter H… and the quietest person, near the Star Castle.', 'Chữ H… và một người lặng lẽ gần Lâu đài Ngôi Sao.'], ['Lord Hush was a small boy once. He was afraid to read aloud. His name was Hugh.', 'Lord Hush was a small boy once, and he was afraid to read aloud. His name was Hugh.', 'Chúa tể Im Lặng từng là một cậu bé. Cậu sợ đọc to. Tên cậu là Hugh.']],
      ask: [A(['So, whose dream is in the jar?', null], 'Vậy giấc mơ trong hũ là của ai?', ["It is Hugh's dream", "It is Dozy's dream", "It is Wren's dream"], ['The boy signed his paper with one letter: H.', null, 'Cậu bé ký tên trên giấy bằng một chữ: H.'], 'His name was Hugh|His name was Hugh'),
        ORDER(['We must send it home, with a note. Write: You can read to me, and I will listen.', 'We must send it home, with a note. Write: You can always read to me, and I will listen.'], 'Xếp các mảnh thành lời nhắn gửi Hugh, đúng như Luma vừa đọc.', ['You can', ['read', 'always read'], 'to me,', 'and I', 'will listen'], ['Read my words again: You can read to me, and I will listen.', 'Read my words again: You can always read to me, and I will listen.', 'Đọc lại câu của mình nhé.'], '')],
      pick: { q: ['And one small gift. What can we give him?', 'And one small gift. What could we give him?', 'Thêm một món quà nhỏ. Con tặng Hugh cái gì?'], o: [{ id: 'lamp', t: 'A lamp, so he can read at night' }, { id: 'pillow', t: 'A pillow, so he can sleep well' }, { id: 'book', t: 'A funny book, so he can laugh' }], then: [['Good. Nobody has given him anything for a long, long time.', null, 'Tốt lắm. Lâu lắm rồi chẳng ai tặng cậu ấy thứ gì.']] } },
    { k: 'talk', who: 'step', from: 'keeper', todo: 'Đặt hũ, lời nhắn và món quà lên bậc đá trên đường tới lâu đài, phía bắc con đường ngang', clue: [
      ['Put everything on the white stone, on the road to the Star Castle.', 'Leave everything on the white stone, beside the road to the Star Castle.', 'Con đặt mọi thứ lên phiến đá trắng, trên đường tới Lâu đài Ngôi Sao.'], ['Do not knock at the door. A small surprise is the best present!', 'Do not knock at the door. A small surprise might be the best present of all!', 'Đừng gõ cửa. Một bất ngờ nho nhỏ là món quà hay nhất!']],
      things: [T('step', -4, -25, 'slab', 'phiến đá trắng')], who2: '🌙 The white stone', say: [
        ['You put down the jar, the note and the gift.', 'You put down the jar, the note and the little gift.', 'Con đặt hũ, lời nhắn và món quà xuống.'], ['The wind stops. Near the castle, somebody turns a page…', 'Suddenly the wind stops. Somewhere near the castle, somebody turns a page…', 'Gió bỗng lặng. Gần lâu đài, có ai đó lật một trang sách…']] },
    { k: 'talk', who: 'basil', back: true, go: 'Go back to Basil.', todo: 'Về Cầu Trăng gặp ông Basil', say: [
      ['The dream went home! It flew over my bridge, and it was the brightest thing in the sky.', 'The dream has gone home! It flew over my bridge, and it was the brightest thing in the sky.', 'Giấc mơ về nhà rồi! Nó bay qua cầu của ông, sáng nhất trời.'],
      ['Listen. Somebody is reading aloud, very slowly. And I think it is the best sound of the night.', 'Listen. Somebody is reading aloud, very slowly. I think that it is the best sound of the whole night.', 'Nghe này. Có ai đang đọc to, rất chậm. Ông thấy đó là âm thanh hay nhất đêm nay.']] }],
  after: { basil: { won: ['Hugh comes to my bridge on Fridays. He reads, and I listen. He can read anything now!', 'Hugh comes to my bridge every Friday. He reads and I listen, and he can read anything now!', 'Thứ Sáu nào Hugh cũng tới cầu của ông. Cậu đọc, ông nghe. Giờ sách nào cậu cũng đọc được!'], line: ['I can hear a voice from the castle every night now. It is slow, and it is beautiful.', null, 'Giờ đêm nào ông cũng nghe tiếng ai đọc từ phía lâu đài. Chậm rãi, mà hay lắm.'] },
    wren: ['Somebody left a note here last night. It said: "Your pillows are the softest." There was an H on it!', null, 'Đêm qua có ai để lại một mảnh giấy ở đây: "Gối của cô mềm nhất." Có chữ H ở cuối!'] },
  set: [T('step', -4, -25, 'slab', 'phiến đá trắng', { from: 5, gift: true, read: [{ won: ['A new paper: "I read it aloud today. All my friends were there. Hugh"', null, 'Một mảnh giấy mới: "Hôm nay mình đã đọc to. Các bạn đều ở đó. Hugh"'], line: ['The jar is empty. There is a new paper, with only one letter on it, very small: H.', null, 'Chiếc hũ trống không. Có một mảnh giấy mới, chỉ viết một chữ rất nhỏ: H.'] }] })] },
};

// ---------------------------------------------------------------- the closing talk (point 40): level 70 and every main quest done
/** The keepers of the twelve lands say what the child gave back; Hugh speaks last. */
export const CLOSING = [
  { who: 'Tom', en: 'Everybody is here tonight, from all twelve lands. We have something to tell you.', vi: 'Tối nay mọi người ở cả mười hai vùng đất đều có mặt. Ai cũng có điều muốn nói với con.' },
  { who: 'Tom', en: 'When you came, my village was silent. You gave us our first words back.', vi: 'Hôm con tới, làng bác im lặng. Con đã trả lại cho làng những từ đầu tiên.' },
  { who: 'Sam', en: 'You gave the sea its voice. The sailors sing in the harbour again.', vi: 'Con trả lại tiếng nói cho biển. Thuỷ thủ ở cảng lại hát rồi.' },
  { who: 'Ancient Tree', en: 'You gave me my memories. I remember your small footsteps, too.', vi: 'Con trả lại ký ức cho ta. Ta nhớ cả những bước chân nhỏ của con.' },
  { who: 'Zara', en: 'You gave us questions. Now every child in the desert asks "Why?"', vi: 'Con trả lại những câu hỏi. Giờ đứa trẻ nào ở sa mạc cũng hỏi "Vì sao?"' },
  { who: 'Bjorn', en: 'You gave us "higher" and "stronger". But you are the bravest of all.', vi: 'Con trả lại "cao hơn", "khoẻ hơn". Còn con là người dũng cảm nhất.' },
  { who: 'Professor Ada', en: 'You gave us our stories. Yours is my favourite one.', vi: 'Con trả lại những câu chuyện. Chuyện của con là chuyện cô thích nhất.' },
  { who: 'Aria', en: 'You gave us tomorrow. I will ring every bell for you!', vi: 'Con trả lại ngày mai cho bọn chị. Chị sẽ rung mọi quả chuông vì con!' },
  { who: 'Flora', en: 'You gave us "Ready, steady, go!" Come and play with us soon.', vi: 'Con trả lại câu "Sẵn sàng, chạy!" Sớm tới chơi với cô nhé.' },
  { who: 'Brann', en: 'You gave us our warnings. Everybody in the valley sleeps well now.', vi: 'Con trả lại những lời cảnh báo. Giờ cả thung lũng đều ngủ ngon.' },
  { who: 'Opal', en: 'You gave us our messages. My mum says hello to you!', vi: 'Con trả lại những lời nhắn. Mẹ mình gửi lời chào con!' },
  { who: 'Nova', en: 'You gave us "if". If we have a new idea, we will tell you first.', vi: 'Con trả lại chữ "nếu". Nếu có ý tưởng mới, chị sẽ kể con nghe đầu tiên.' },
  { who: 'Luma', en: 'You gave us our dreams. Tonight, they are all about you.', vi: 'Con trả lại những giấc mơ. Đêm nay, giấc mơ nào cũng có con.' },
  { who: 'Hugh', en: 'I took all these things, and you were not angry with me. You called me by my real name.', vi: 'Mình đã lấy đi tất cả những thứ đó, mà bạn không giận. Bạn đã gọi đúng tên thật của mình.' },
  { who: 'Hugh', en: 'I am still slow. But now I know that a friend can wait.', vi: 'Mình vẫn chậm. Nhưng giờ mình biết: bạn bè thì biết chờ nhau.' },
  { who: 'Hugh', en: 'If a child is afraid to speak, I will sit down next to them and listen. You taught me that. Thank you, my friend.', vi: 'Nếu có bạn nhỏ nào sợ nói, mình sẽ ngồi xuống cạnh bạn ấy và lắng nghe. Bạn đã dạy mình điều đó. Cảm ơn bạn của mình.' },
];

// ---------------------------------------------------------------- the rules
const PEOPLE_OF = { desert: ['Zara', 'Omar'], mountain: ['Bjorn', 'Greta'], ruins: ['Professor Ada', 'Milo'], sky: ['Aria', 'Nimbus'], fairy: ['Flora', 'Thistle'], volcano: ['Brann', 'Cinder'], crystal: ['Opal', 'Flint'], city: ['Nova', 'Bolt'], dream: ['Luma', 'Dozy'] };
/** The name of a person of a land: 'keeper', 'merchant' or the id of a resident. */
export const nameOf = (land, id) => (id === 'keeper' ? PEOPLE_OF[land][0] : id === 'merchant' ? PEOPLE_OF[land][1] : ((RESIDENTS[land] || []).find((r) => r.id === id) || {}).who || '');
/** Where that person stands (one stands in front of the merchant's stall, not behind it), or null when `id` is a thing. */
export function personAt(land, id) { const d = LAND[land]; return id === 'keeper' ? d.keeper : id === 'merchant' ? d.shopAt : ((RESIDENTS[land] || []).find((r) => r.id === id) || {}).at || null; }
export const LANDS_OWN = Object.keys(OWN);

const NEW = Object.freeze({ s: 0 });
/** profile.own = { [land]: { s: step, got, no, n, k, pick, done } }: new on 23/12; an older save has none. */
const look = (p, land) => { const r = p.own && p.own[land]; return r && typeof r.s === 'number' ? r : NEW; };
export const stepNo = (p, land) => Math.min(look(p, land).s, OWN[land].steps.length);
export const finished = (p, land) => !!OWN[land] && (!!look(p, land).done || look(p, land).s >= OWN[land].steps.length);
export const running = (p, land) => !!OWN[land] && look(p, land).s > 0 && !finished(p, land);
/** Can the story be begun or gone on with? As soon as the child has met the keeper of the land; also in a land she has already saved. */
export const open = (p, land) => !!OWN[land] && !!(p.flags && p.flags['met_' + land]) && !finished(p, land);
const stepOf = (p, land) => OWN[land].steps[stepNo(p, land)] || null;
const mine = (st, t) => !t.pick || t.pick === st.pick;      // a thing that stands only where the child chose
const thingsOf = (st, step) => (step.things || []).filter((t) => mine(st, t));
const setOf = (p, land) => { const st = look(p, land), s = stepNo(p, land); return OWN[land].set.filter((t) => s >= t.from && (t.to === undefined || s <= t.to) && mine(st, t)); };
const fill = (text, st) => String(text).replace(/\{pick\}/g, st.pick || '');
/** One line for this child: { en, vi }. */
function lineOf(p, land, l, grade) {
  const st = look(p, land); let x = l; if (!x) return null;
  if (x.by) x = x.by[st.pick] || Object.values(x.by)[0];
  if (!Array.isArray(x) && x.line) x = p.flags && p.flags[LANDS_WON[land]] ? x.won : x.line;
  return { en: fill((grade >= 8 && x[1]) || x[0], st), vi: fill(x[2] || '', st) };
}
const LANDS_WON = { desert: 'boss5', mountain: 'boss6', ruins: 'boss7', sky: 'boss8', fairy: 'boss9', volcano: 'boss10', crystal: 'boss11', city: 'boss12', dream: 'boss13' };

/** Everything E can do for the story here: [{ id, at, r, kind: 'do' | 'help' | 'keep', text }]. `first`: the story may be begun now (main.js: the
 *  giver has nothing else for the child, or this is the quest of the goal card). */
export function targets(p, land, first = true) {
  const q = OWN[land]; if (!q) return []; const st = look(p, land), out = [], who = (id, kind, text) => { const at = personAt(land, id); out.push({ id, at, r: 2.8, kind, who: nameOf(land, id), text: `E · ${text}` }); };
  const live = open(p, land), step = live ? stepOf(p, land) : null;
  if (live && !running(p, land)) { if (first) who(q.giver, 'do', `Nói chuyện với ${nameOf(land, q.giver)} (chuyện riêng của vùng này)`); }
  else if (step) {
    const seen = new Set([...(st.got || []), ...(st.no || [])]);
    if (step.k === 'talk' && personAt(land, step.who)) who(step.who, 'do', `Nói chuyện với ${nameOf(land, step.who)}`);
    for (const id of Object.keys(step.people || {})) if (!seen.has(id)) who(id, 'do', `Hỏi ${nameOf(land, id)}`);      // asked already: E is their usual talk again
    for (const t of thingsOf(st, step)) if (!(t.gone && seen.has(t.id))) out.push({ id: t.id, at: t.at, r: 2.3, kind: 'do', text: `E · ${step.k === 'seq' ? 'Chạm vào' : t.ring ? 'Rung' : 'Xem'} ${t.vi}${seen.has(t.id) && step.k !== 'seq' ? ' (đã xem)' : ''}` });
    if (step.from && !out.some((o) => o.id === step.from)) who(step.from, 'help', `Hỏi lại ${nameOf(land, step.from)}: nghe lại lời dặn`);
  }
  for (const t of setOf(p, land)) if (t.read && !out.some((o) => o.id === t.id)) out.push({ id: t.id, at: t.at, r: 2.2, kind: 'keep', text: `E · Xem ${t.vi}` });
  return out;
}
/** The goal card while the story runs: the clue in English, and in Vietnamese what KIND of thing to do (never which one is right). Null: not running. */
export function card(p, land, grade) {
  if (!running(p, land)) return null; const st = look(p, land), step = stepOf(p, land), all = step.k === 'each' ? thingsOf(st, step).length + Object.keys(step.people || {}).length : step.k === 'seq' ? step.order.length : 0;
  const en = step.clue ? step.clue.map((l) => lineOf(p, land, l, grade).en).join(' ') : step.go || OWN[land].en;
  const n = step.k === 'seq' ? st.k || 0 : (st.got || []).length;
  return { en, vi: `${step.todo}${all ? ` (${n}/${all})` : ''}.${step.from && nameOf(land, step.from) ? ` Chưa hiểu thì hỏi lại ${nameOf(land, step.from)}.` : ''}` };
}
/** The line of the quest book: what to do now once the story runs, else how it begins. */
export const nowVi = (p, land) => (running(p, land) ? `Đang làm (${stepNo(p, land)}/${OWN[land].steps.length}): ${stepOf(p, land).todo}.` : OWN[land].vi);
/** Marks for the minimap and the arrow. `goal`: this is the quest of the goal card. Only the giver is marked "!" (a new story) or "?" (come back):
 *  white, so the arrow follows; a person the card names openly gets a gold "?" (seen, not followed); things are small dots, only when near (px, pz). */
export function marks(p, land, goal, px, pz, first = true) {
  if (!open(p, land)) return []; const q = OWN[land], gold = { color: '#ffd23c' }, at = (id, text, more) => { const a = personAt(land, id); return { x: a[0], z: a[1], text, ...more }; };
  if (!running(p, land)) return first ? [at(q.giver, '!', goal ? {} : gold)] : [];
  const st = look(p, land), step = stepOf(p, land), out = [];
  if (step.back) out.push(at(step.who, '?', {})); else if (step.open) out.push(at(step.who, '?', gold));
  const got = new Set(st.got || []); for (const t of thingsOf(st, step)) if (!got.has(t.id) && Math.hypot(t.at[0] - px, t.at[1] - pz) < 20) out.push({ x: t.at[0], z: t.at[1], text: '•', color: '#ffd23c' });
  return out;
}
/** Is the child in the middle of reading or searching (no arrow may lead away, law (ad))? */
export const searching = (p, land) => running(p, land) && !stepOf(p, land).back;
/** What stands in the world now: the things of the step and what earlier steps left. [{ id, at, prop, text?, … }] */
export function props(p, land) {
  if (!OWN[land] || !(p.flags && p.flags['met_' + land])) return []; const st = look(p, land), s = stepNo(p, land), out = [];
  if (s > 0 && s < OWN[land].steps.length) for (const t of thingsOf(st, OWN[land].steps[s])) { const got = (st.got || []).includes(t.id); if (t.gone && got) continue; out.push({ ...t, text: got && t.after ? t.after : t.text }); }
  for (const t of setOf(p, land)) if (!out.some((o) => o.id === t.id)) out.push({ ...t, birds: t.birds ? s >= t.birds : false, ...(t.text ? { text: fill(t.text, st) } : {}), ...(t.gift || t.tag ? { gift: st.pick } : {}) });
  return out;
}
/** What a resident says once the story is over (null: nothing new). */
export const greeting = (p, land, id, grade) => (finished(p, land) && OWN[land].after[id] ? lineOf(p, land, OWN[land].after[id], grade) : null);

const TIP = 'Đọc kỹ nhé: đây là lời dặn để làm bước tiếp theo (có trên thẻ nhiệm vụ). Chưa hiểu từ nào thì bấm H.';
const mix = (n, rnd) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** The child pressed E at a target. c: { grade, ui: { dialogue, choose, build }, rnd, answer(ok) (a question was answered), sound(name), changed() (save and
 *  redraw), end() (the story is over) }. Progress is written only when a part is finished, so leaving in the middle loses nothing. */
export function play(p, land, id, c) {
  const q = OWN[land], g = c.grade, rnd = c.rnd || Math.random, hit = targets(p, land, true).find((t) => t.id === id); if (!hit) return;
  const say = (who, l, tip) => { const x = lineOf(p, land, l, g); return { who, en: x.en, vi: tip ? TIP : x.vi, ...(tip ? { tip: true } : {}) }; };
  const show = (pages, then) => (pages.length ? c.ui.dialogue(pages, then) : then());
  if (hit.kind === 'keep') { const t = setOf(p, land).find((x) => x.id === id && x.read); show(t.read.map((l) => say(t.vi ? '✨' : '', l)), () => {}); return; }
  const step = stepOf(p, land), st = look(p, land), other = () => { if (c.other) c.other(id); };
  if (hit.kind === 'help') { show(step.clue.map((l) => say(nameOf(land, id), l)), other); return; }      // told again, this time with its meaning
  const write = (o) => { const all = p.own || (p.own = {}); all[land] = { ...look(p, land), ...o }; };
  const person = personAt(land, id), t = person ? (step.people || {})[id] || {} : thingsOf(st, step).find((x) => x.id === id), name = person ? nameOf(land, id) : t.by || step.who2 || `🔎 ${q.en}`;
  const clue = (s2, meaning) => ((s2 && s2.clue) || []).map((l) => say(s2.by || name, l, !meaning));
  const next = (pages) => {      // the step is over: what was found, then the clue of the next one
    const s = stepNo(p, land) + 1, last = s >= q.steps.length; write({ s, got: [], no: [], n: 0, k: 0, ...(last ? { done: 1 } : {}) }); c.changed();
    show([...pages, ...clue(q.steps[s])], () => { if (last) c.end(); });
  };
  const opt = (o) => (Array.isArray(o) ? (g >= 8 && o[1]) || o[0] : o);
  const ask = (list, k, then, tries = 0) => {
    const a = (list || [])[k]; if (!a) { then(); return; }
    const page = { who: name, en: opt(a.q), vi: a.vi }, judge = (ok) => {
      c.answer(ok); c.sound(ok ? 'correct' : 'wrong'); if (ok) { ask(list, k + 1, then); return; }
      const key = a.key && tries > 0 ? keyLine(land, a.key, g) : null;      // the second time the line that holds the answer is shown again, with its meaning
      show([say(name, a.no), ...(key ? [{ who: '🔎 Read again', en: key.en, vi: key.vi }] : [])], () => ask(list, k, then, tries + 1));
    };
    if (a.order) { const right = a.order.map(opt); let m = mix(right.length, rnd); if (m.every((x, i) => x === i)) m = m.reverse(); c.ui.build(page, m.map((i) => right[i]), (picked) => judge(picked.length === right.length && picked.every((x, i) => x === right[i])), right); return; }
    const m = mix(a.o.length, rnd); c.ui.choose(page, m.map((i) => opt(a.o[i])), (n) => judge(m[n] === 0));
  };
  const pick = (pk, then) => {
    if (!pk) { then([]); return; } const l = lineOf(p, land, pk.q, g);
    c.ui.choose({ who: name, en: l.en, vi: l.vi }, pk.o.map((o) => o.t), (n) => { write({ pick: pk.o[n].id }); then(pk.then.map((x) => say(name, x))); });
  };
  const got = () => (step.got || []).map((l) => say(step.gotBy || (step.k === 'talk' || step.k === 'find' ? name : ME), l));
  if (step.k === 'talk') {
    show((step.say || []).map((l) => say(name, l)), () => ask(step.ask, 0, () => pick(step.pick, (more) => next([...got(), ...more])))); return;
  }
  if (step.k === 'each') {
    const had = (st.got || []).includes(id), all = thingsOf(st, step).length + Object.keys(step.people || {}).length;
    show(t.see.map((l) => say(name, l)), () => { if (had) return; ask(t.ask, 0, () => { const list = [...(look(p, land).got || []), id]; c.sound('pickup'); if (list.length >= all) next(got()); else { write({ got: list }); c.changed(); } }); }); return;
  }
  if (step.k === 'seq') {
    const k = st.k || 0; if (step.order[k] === id) { c.sound('correct'); if (k + 1 >= step.order.length) { c.answer(true); next(got()); return; } write({ k: k + 1 }); c.changed(); c.toast(`✔ ${k + 1}/${step.order.length}`); return; }
    if (step.order.slice(0, k).includes(id)) { c.toast('Con chạm cột này rồi. Đọc bước tiếp theo nhé.'); return; }
    const n = (st.n || 0) + 1; write({ n }); c.answer(false); c.sound('wrong'); c.changed(); show([say(step.by || name, step.no), ...(n > 1 ? clue(step, true) : [])], () => {}); return;
  }
  // find: a wrong one gives its own hint; after two of them the clue comes again with its meaning
  const wrong = () => { const s0 = look(p, land), n = (s0.n || 0) + 1; write({ n, no: [...new Set([...(s0.no || []), id])] }); c.answer(false); c.sound('wrong'); c.changed(); show([say(name, t.no), ...(n > 1 ? clue(step, true) : [])], () => {}); };
  const right = () => { c.answer(true); c.sound('correct'); const pages = person ? t.see.map((l) => say(name, l)) : []; show([...pages, ...got()], () => pick(t.pick || step.pick, (more) => next(more))); };
  const judge = () => (id === step.to ? right() : wrong()), door = person ? step.give : step.take;
  const see = person ? [] : t.see.map((l) => say(name, l));
  if (!door) { show(see, judge); return; }
  show(see, () => c.ui.choose(person ? { who: name, en: 'Hello! Can I help you?', vi: 'Đọc lại lời tả ở thẻ nhiệm vụ: có đúng là người này không?' } : { who: name, en: 'Is this the right one?', vi: 'Đọc lại lời tả ở thẻ nhiệm vụ rồi quyết định.' }, door, (n) => { if (n === 0) judge(); else if (person) other(); }));
}
/** The line of the story that holds an answer. key: 'part of the easy line|part of the hard line'. */
export function keyLine(land, key, grade) {
  const part = key.split('|')[grade >= 8 ? 1 : 0] || key.split('|')[0], hard = grade >= 8;
  for (const l of linesOf(land)) { const en = (hard && l[1]) || l[0]; if (en.includes(part)) return { en, vi: l[2] }; } return null;
}
/** Every line a child reads in a story, in the order of the steps (questions and hints left out). */
export function linesOf(land, upTo = 99) {
  const out = [], push = (l) => { if (!l) return; if (Array.isArray(l)) out.push(l); else for (const x of Object.values(l.by || l)) push(x); };
  OWN[land].steps.forEach((s, i) => { if (i > upTo) return; for (const l of [...(s.clue || []), ...(s.say || [])]) push(l); for (const t of [...(s.things || []), ...Object.values(s.people || {})]) for (const l of t.see || []) push(l); if (i < upTo || upTo === 99) for (const l of s.got || []) push(l); });
  return out;
}
/** The closing talk waits: level 70, every main quest done (`all`, or a function that says so: asked last, it is the slow part), never heard to the end yet. */
export const closingWaits = (p, all) => !!p.stats && p.stats.level >= 70 && !(p.flags && p.flags.closing) && !!(typeof all === 'function' ? all() : all);
