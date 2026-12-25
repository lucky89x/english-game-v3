// (22/12, turn 143) Catch of the Day, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.20), levels 1-3 (level 4, Old Whiskers: at the end of the file). Pure rules and sentences; the board is
// ui/deep/fishing.js. Old Barney looks after a small sea school: his orders describe ONE animal and say what must happen to it.
//
// A visit has 7 orders, 5 are needed. An order is built from whole sentences that were written by hand: WHO it is (level 1 and 2: facts and looks,
// level 3: "the smaller one"), then WHERE it is (level 1) or WHAT IT WANTS to eat (level 2), then what to do with it (level 3: a rule with a number).
// THE LURE RULE: seven animals swim in the sea. Each half of an order fits at least two of them, only the whole order fits one.
// What an animal is like stands in TRAITS: yes, maybe (people could argue: such an animal never decides anything) and, for all the others, no.

export const TITLE = 'Catch of the Day', ROUNDS = 7, NEED = 5, SKILL_NEED = 5, ZONES = 3;
export const LEVELS = [
  { en: 'How deep is it?', vi: 'Con vật nào, ở đâu?', goal: 'Đúng 5 trên 7 đơn', clean: 'Đúng cả 7 đơn', skill: 'Thả đúng độ sâu ngay lần đầu, 5 đơn',
    idea: { en: 'First find out who it is and how deep it is. Then lower your hook!', vi: 'Đọc xem đó là con gì, ở tầng nước nào, rồi mới thả câu.' } },
  { en: 'What does it eat?', vi: 'Nó thích ăn gì?', goal: 'Đúng 5 trên 7 đơn', clean: 'Đúng cả 7 đơn', skill: 'Chọn đúng mồi ngay lần đầu, 5 đơn',
    idea: { en: 'The wrong food brings the wrong animal. Read what it wants today!', vi: 'Mồi sai thì con khác tới ăn. Đọc xem hôm nay nó muốn ăn gì.' } },
  { en: 'Barney measures', vi: 'Đo rồi mới quyết', goal: 'Đúng 5 trên 7 đơn', clean: 'Đúng cả 7 đơn', skill: 'Nhớ đơn khi đo, không mở xem lại, 5 đơn',
    idea: { en: 'Is it long enough? The ruler and the order tell you: keep it or not?', vi: 'Kéo lên thì đo: thước và tờ đơn cho biết giữ lại hay thả về biển.' } },
  { en: 'Old Whiskers', vi: 'Con cá già huyền thoại', goal: 'Old Whiskers tin con: đúng 8 trên 10', clean: 'Đúng cả 10', skill: 'Gạch đúng người nói sai trước, 3 lần',
    idea: { en: 'Everybody tells you something different. One person is wrong. Who?', vi: 'Ba người kể về cá già, một người nói sai. Tìm ra người đó, rồi chọn!' } },
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Bác Barney gạch chân những chữ quan trọng, và con vật đợi bên lưỡi câu lâu hơn. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const NAMES = ['Barney'];
export const WORDS = "mussel:con vẹm (hai mảnh vỏ)|mussels:những con vẹm|claw:cái càng|claws:những cái càng|stripes:các sọc, vằn|striped:có sọc vằn|spikes:các gai nhọn|fins:các vây cá|sideways:đi ngang|flippers:chân chèo (của rùa biển)|surface:mặt nước|sandy:có cát|bait:mồi câu|bite:cắn; cắn câu|rod:cần câu|quarter:một phần tư|measure:đo|measures:đo; dài (bao nhiêu)|tag:thẻ đánh dấu|sting:chích, đốt|stinging:gây rát, chích được|anemone:hải quỳ|anemones:những con hải quỳ|brain:bộ não|stomach:dạ dày|unlike:khác với, không giống|sunlight:ánh nắng|loose:lỏng, chùng|tight:căng, chặt|sauce:nước chấm; nước mắm|male:con đực|female:con cái|born:được sinh ra|jellyfish:con sứa|seahorse:con cá ngựa|starfish:con sao biển|pufferfish:con cá nóc|clownfish:con cá hề|swordfish:con cá kiếm|mackerel:con cá thu|sardine:con cá mòi|sardines:những con cá mòi|anchovy:con cá cơm|anchovies:những con cá cơm|salmon:con cá hồi|tuna:con cá ngừ|bass:cá vược (sea bass)|lobster:con tôm hùm|lobsters:những con tôm hùm|shrimp:con tôm|shrimps:những con tôm|squid:con mực ống|octopus:con bạch tuộc|crab:con cua|crabs:những con cua|turtle:con rùa|turtles:những con rùa|spotted:có đốm|body:thân mình|large:lớn|tentacles:những xúc tu|backwards:giật lùi, về phía sau|ink:mực (chất lỏng đen)|umbrella:cái ô|hook:lưỡi câu|dinosaurs:khủng long|waterfalls:những thác nước|poisonous:có độc|seaweed:rong biển|centimetres:xăng-ti-mét|metre:mét|metres:mét|tank:bể nuôi|rubbish:rác|deeper:sâu hơn|scared:sợ hãi|enormous:khổng lồ|bigger:to hơn|smaller:nhỏ hơn|longer:dài hơn|shorter:ngắn hơn|longest:dài nhất|shortest:ngắn nhất|biggest:to nhất|smallest:nhỏ nhất|lonely:cô đơn|unable:không thể|headache:cơn đau đầu|frightens:làm (ai) sợ|fin:cái vây|dive:lặn xuống|dives:lặn xuống|whenever:bất cứ khi nào|whistle:cái còi|sturgeon:cá tầm|medal:huy chương|snack:món ăn nhẹ|shoe:chiếc giày|trust:tin tưởng|trusts:tin tưởng";

// ---------------------------------------------------------------- small helpers
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');

// ---------------------------------------------------------------- the animals
/** Every animal of the game. album: its id in core/sea.js. a: with its article, pl: two of them. zones: where it really can be (0 near the surface,
 *  1 among the rocks, 2 on the sand). eats: the baits it takes. free: it must always go home (protected, too big or it stings). len: the lengths of
 *  level 3 in centimetres (only animals that are measured from nose to tail). facts: each one checked twice. */
export const SEA = {
  sardine: { a: 'a sardine', pl: 'sardines', vi: 'cá mòi', zones: [0, 1], eats: ['shrimp'], len: [12, 25], facts: ['Sardines swim together in very large groups.', 'Dolphins, birds and people all eat sardines.', 'A big group of sardines can turn like one animal.'] },
  anchovy: { a: 'an anchovy', pl: 'anchovies', vi: 'cá cơm', zones: [0, 1], eats: ['shrimp'], len: [8, 17], facts: ['Fish sauce is made from anchovies and salt.', 'Most anchovies are smaller than your hand.', 'Anchovies swim with open mouths to catch their food.'] },
  mackerel: { a: 'a mackerel', pl: 'mackerel', vi: 'cá thu', zones: [0, 1], eats: ['fish', 'shrimp'], len: [22, 48], facts: ['An Atlantic mackerel sinks if it stops swimming.', 'You can recognise a mackerel by the stripes on its back.', 'Mackerel swim a long way when the water gets cold.'] },
  salmon: { a: 'a salmon', pl: 'salmon', vi: 'cá hồi', zones: [0, 1], eats: ['fish', 'shrimp'], len: [44, 92], facts: ['Salmon are born in rivers, but they grow up in the sea.', 'A salmon finds its old river again by the smell of the water.', 'Salmon can jump up small waterfalls.'] },
  tuna: { a: 'a tuna', pl: 'tuna', vi: 'cá ngừ', zones: [0, 1], eats: ['fish'], free: true, facts: ['A tuna never stops swimming, not even at night.', 'A very big tuna can be heavier than a horse.', 'A tuna can keep its body warmer than the sea around it.'] },
  swordfish: { a: 'a swordfish', pl: 'swordfish', vi: 'cá kiếm', zones: [0, 1], eats: ['fish'], free: true, facts: ['A big swordfish can be four metres long.', 'Adult swordfish have no teeth.', 'A swordfish hits smaller fish with its long nose.'] },
  sea_bass: { name: 'sea bass', a: 'a sea bass', pl: 'sea bass', vi: 'cá vược', zones: [0, 1], eats: ['fish', 'shrimp'], len: [28, 72], facts: ['A sea bass can live for more than twenty years.', 'Young sea bass swim in groups, but old ones often swim alone.', 'Sea bass like to look for food where waves hit the rocks.'] },
  clownfish: { a: 'a clownfish', pl: 'clownfish', vi: 'cá hề', zones: [0, 1], eats: ['seaweed', 'shrimp'], len: [6, 12], facts: ['Clownfish live among the stinging arms of sea anemones.', 'Every clownfish is born male. Some become female later.', 'A clownfish cleans its anemone, and the anemone keeps it safe.'] },
  pufferfish: { a: 'a pufferfish', pl: 'pufferfish', vi: 'cá nóc', zones: [1, 2], eats: ['mussel', 'shrimp'], len: [15, 44], facts: ['A scared pufferfish drinks water until it is as round as a ball.', 'Many pufferfish are very poisonous. Never eat one!', 'A pufferfish has only four teeth, but they can break shells.'] },
  seahorse: { a: 'a seahorse', pl: 'seahorses', vi: 'cá ngựa', zones: [1, 2], eats: ['shrimp'], free: true, facts: ['In seahorse families, the father carries the babies.', 'A seahorse has no stomach, so it must eat all day.', 'A seahorse holds on to sea plants with its tail.'] },
  squid: { a: 'a squid', pl: 'squid', vi: 'mực ống', zones: [0, 1], eats: ['fish', 'shrimp'], len: [16, 48], facts: ['A squid has eight arms and two longer tentacles.', 'A giant squid can be as long as a bus.', 'A squid has three hearts and blue blood.'] },
  octopus: { a: 'an octopus', pl: 'octopuses', vi: 'bạch tuộc', zones: [1, 2], eats: ['mussel', 'shrimp', 'fish'], facts: ['An octopus has three hearts.', 'An octopus can learn to open a jar.', 'The blood of an octopus is blue.'] },
  jelly: { name: 'jellyfish', a: 'a jellyfish', pl: 'jellyfish', vi: 'con sứa', zones: [0, 1], eats: ['shrimp'], free: true, facts: ['A jellyfish has no brain, no heart and no bones.', 'Jellyfish lived in the sea before the dinosaurs.', 'A dead jellyfish on the beach can still sting you.'] },
  crab: { a: 'a crab', pl: 'crabs', vi: 'con cua', zones: [1, 2], eats: ['seaweed', 'shrimp', 'fish', 'mussel'], facts: ['A crab leaves its old shell behind when it grows.', 'A crab that loses a claw can grow a new one.', 'Most crabs walk sideways because of the way their legs bend.'] },
  lobster: { a: 'a lobster', pl: 'lobsters', vi: 'tôm hùm', zones: [1, 2], eats: ['mussel', 'fish'], len: [20, 48], facts: ['A living lobster is often blue. It turns red when it is cooked.', 'Some lobsters live for more than fifty years.', 'A lobster can taste food with its legs.'] },
  shrimp: { a: 'a shrimp', pl: 'shrimps', vi: 'con tôm', zones: [1, 2], eats: ['seaweed'], len: [7, 16], facts: ['A scared shrimp jumps backwards with its strong tail.', 'Some shrimps clean the skin of bigger fish.', 'One kind of shrimp makes a very loud noise with its claw.'] },
  starfish: { a: 'a starfish', pl: 'starfish', vi: 'sao biển', zones: [1, 2], eats: ['mussel'], facts: ['A starfish that loses an arm can grow a new one.', 'A starfish has no brain and no blood.', 'Some starfish have more than twenty arms.'] },
  turtle: { name: 'sea turtle', a: 'a sea turtle', pl: 'sea turtles', vi: 'rùa biển', zones: [0, 1, 2], eats: ['seaweed'], free: true, facts: ['Sea turtles lived at the time of the dinosaurs.', 'A mother turtle often comes back to the beach where she was born.', 'Plastic bags look like jellyfish, so some turtles eat them.'] },
};
export const IDS = Object.keys(SEA), nameOf = (sp) => SEA[sp].name || sp;
export const FACTS = IDS.flatMap((sp) => SEA[sp].facts.map((en, i) => ({ id: sp + i, sp, en })));
/** The four things in the bait box of level 2. */
export const BAITS = ['seaweed', 'shrimp', 'fish', 'mussel'], BAIT_VI = ['rong biển', 'con tôm', 'con cá', 'con vẹm'];
/** Things that do not belong in the sea: they come to the hook too, and pulling them out is never wrong. */
export const LITTER = ['plastic bottle', 'old can', 'plastic bag'];

const T = (yes, maybe = '') => ({ yes: new Set(yes.split(' ')), maybe: new Set(maybe.split(' ').filter(Boolean)) });
const FISH = 'sardine anchovy mackerel salmon tuna swordfish sea_bass clownfish pufferfish seahorse';
/** What is true of which animal: seen in the picture of the game AND true in the sea. */
export const TRAITS = {
  fish: T(FISH), fishname: T('jelly starfish pufferfish clownfish swordfish'),
  shell: T('crab lobster turtle', 'shrimp starfish seahorse'), claws: T('crab lobster'), legs: T('crab lobster shrimp', 'turtle octopus squid starfish'), tenlegs: T('crab lobster shrimp', 'squid'),
  arms: T('octopus squid starfish', 'jelly crab lobster shrimp'), arms5: T('starfish'), arms8: T('octopus', 'squid'), tail: T(FISH + ' lobster shrimp', 'turtle squid'),
  stripes: T('mackerel clownfish', 'shrimp lobster seahorse'), spots: T('salmon pufferfish', 'octopus starfish turtle crab squid'), spikes: T('pufferfish', 'starfish crab lobster sea_bass seahorse shrimp'),
  orange: T('clownfish starfish', 'crab shrimp salmon'), yellow: T('pufferfish seahorse'), blue: T('tuna lobster', 'sardine swordfish jelly anchovy mackerel'),
  nobones: T('octopus squid jelly', 'crab lobster shrimp starfish'), ink: T('octopus squid'), thin: T('squid anchovy swordfish', 'sardine mackerel seahorse shrimp lobster salmon'), huge: T('tuna swordfish', 'turtle squid octopus jelly salmon'),
  sideways: T('crab', 'shrimp lobster'), air: T('turtle'), horse: T('seahorse'), sword: T('swordfish'), umbrella: T('jelly', 'octopus'), ball: T('pufferfish', 'jelly octopus'), star: T('starfish'), orangewhite: T('clownfish'),
};
/** Is it true of this animal? 1 yes, 0.5 people could argue, 0 no. A clue with ! is the opposite. */
export function fits(sp, clue) { const no = clue[0] === '!', t = TRAITS[no ? clue.slice(1) : clue], v = t.yes.has(sp) ? 1 : t.maybe.has(sp) ? 0.5 : 0; return no ? 1 - v : v; }
const all = (sp, p) => Math.min(1, ...p.map(([k]) => fits(sp, k)));

// ---------------------------------------------------------------- WHO: written by hand. p: [the clue, the words of the sentence that say it]
/** Two clues each: neither of them is enough. g: A = grades 6 and 7, B = 8 and 9. */
export const PAIRS = [
  { id: 'a1', g: 'A', en: 'It has a hard shell, but it has no big claws.', p: [['shell', 'a hard shell'], ['!claws', 'no big claws']] },
  { id: 'a2', g: 'A', en: 'It has two big claws and a long tail.', p: [['claws', 'two big claws'], ['tail', 'a long tail']] },
  { id: 'a4', g: 'A', en: "It has stripes, but it isn't orange.", p: [['stripes', 'has stripes'], ['!orange', "isn't orange"]] },
  { id: 'a5', g: 'A', en: 'It is orange, and it has stripes.', p: [['orange', 'is orange'], ['stripes', 'has stripes']] },
  { id: 'a6', g: 'A', en: "It is orange, but it isn't a fish.", p: [['orange', 'is orange'], ['!fish', "isn't a fish"]] },
  { id: 'a7', g: 'A', en: 'It is yellow, but it has no spikes and no spots.', p: [['yellow', 'is yellow'], ['!spots', 'no spots']] },
  { id: 'a8', g: 'A', en: 'It is yellow, and it has dark spots.', p: [['yellow', 'is yellow'], ['spots', 'has dark spots']] },
  { id: 'a9', g: 'A', en: "It has dark spots, but it isn't yellow.", p: [['spots', 'has dark spots'], ['!yellow', "isn't yellow"]] },
  { id: 'a10', g: 'A', en: 'It makes black ink, and its body is long and thin.', p: [['ink', 'makes black ink'], ['thin', 'long and thin']] },
  { id: 'a11', g: 'A', en: "It makes black ink, but it isn't long and thin.", p: [['ink', 'makes black ink'], ['!thin', "isn't long and thin"]] },
  { id: 'a12', g: 'A', en: "It has no bones, and it can't make ink.", p: [['nobones', 'no bones'], ['!ink', "can't make ink"]] },
  { id: 'a13', g: 'A', en: 'It is blue, and it has ten legs.', p: [['blue', 'is blue'], ['tenlegs', 'ten legs']] },
  { id: 'a14', g: 'A', en: 'It is blue, but it has no legs.', p: [['blue', 'is blue'], ['!legs', 'no legs']] },
  { id: 'a15', g: 'A', en: 'It has ten legs, but no big claws.', p: [['tenlegs', 'ten legs'], ['!claws', 'no big claws']] },
  { id: 'a16', g: 'A', en: "It has arms, but it can't make ink.", p: [['arms', 'has arms'], ['!ink', "can't make ink"]] },
  { id: 'a17', g: 'A', en: "The word \"fish\" is in its name, but it isn't a fish.", p: [['fishname', 'is in its name'], ['!fish', "isn't a fish"]] },
  { id: 'b1', g: 'B', en: 'Like a crab, it carries a hard shell, but it has no big claws.', p: [['shell', 'a hard shell'], ['!claws', 'no big claws']] },
  { id: 'b2', g: 'B', en: 'Its claws are strong, and so is its long tail.', p: [['claws', 'claws are strong'], ['tail', 'its long tail']] },
  { id: 'b3', g: 'B', en: "It has stripes like a clownfish, but it isn't orange at all.", p: [['stripes', 'has stripes'], ['!orange', "isn't orange at all"]] },
  { id: 'b4', g: 'B', en: 'It is as orange as a starfish, but it has stripes.', p: [['orange', 'as orange as a starfish'], ['stripes', 'has stripes']] },
  { id: 'b5', g: 'B', en: "It is as orange as a clownfish, although it isn't a fish.", p: [['orange', 'as orange as a clownfish'], ['!fish', "isn't a fish"]] },
  { id: 'b6', g: 'B', en: 'It is as yellow as a pufferfish, but it has no spots.', p: [['yellow', 'as yellow as a pufferfish'], ['!spots', 'no spots']] },
  { id: 'b7', g: 'B', en: "It is spotted like a pufferfish, although it isn't yellow.", p: [['spots', 'is spotted'], ['!yellow', "isn't yellow"]] },
  { id: 'b8', g: 'B', en: 'It is as yellow as a seahorse, but it has dark spots.', p: [['yellow', 'as yellow as a seahorse'], ['spots', 'has dark spots']] },
  { id: 'b9', g: 'B', en: 'It can hide in a cloud of ink, and its body is long and thin.', p: [['ink', 'a cloud of ink'], ['thin', 'long and thin']] },
  { id: 'b10', g: 'B', en: "It can hide in a cloud of ink, but it isn't long and thin.", p: [['ink', 'a cloud of ink'], ['!thin', "isn't long and thin"]] },
  { id: 'b11', g: 'B', en: "There isn't a bone in its body, but it can't make any ink.", p: [['nobones', "isn't a bone in its body"], ['!ink', "can't make any ink"]] },
  { id: 'b12', g: 'B', en: 'It has as many legs as a crab, but it is blue.', p: [['tenlegs', 'as many legs as a crab'], ['blue', 'is blue']] },
  { id: 'b13', g: 'B', en: 'It is as blue as a living lobster, but it has fins, not legs.', p: [['blue', 'as blue as a living lobster'], ['!legs', 'fins, not legs']] },
  { id: 'b14', g: 'B', en: "It has as many legs as a lobster, but you can't see any big claws.", p: [['tenlegs', 'as many legs as a lobster'], ['!claws', "can't see any big claws"]] },
  { id: 'b15', g: 'B', en: "It has arms like an octopus, but it can't make any ink.", p: [['arms', 'has arms'], ['!ink', "can't make any ink"]] },
  { id: 'b16', g: 'B', en: 'It has the word "fish" in its name, although it is no fish at all.', p: [['fishname', 'in its name'], ['!fish', 'no fish at all']] },
  { id: 'b17', g: 'B', en: 'It can grow longer than a tall man, but it carries no sword.', p: [['huge', 'longer than a tall man'], ['!sword', 'no sword']] },
];
/** One clue each: for the first orders of level 1, where another one of the same kind swims at another depth. */
export const SINGLES = [
  { id: 's1', g: 'A', en: 'It has five arms.', p: [['arms5', 'five arms']] }, { id: 's2', g: 'A', en: 'It looks like a very small horse.', p: [['horse', 'a very small horse']] }, { id: 's3', g: 'A', en: 'It walks sideways.', p: [['sideways', 'walks sideways']] },
  { id: 's4', g: 'A', en: 'Its nose looks like a sword.', p: [['sword', 'like a sword']] }, { id: 's5', g: 'A', en: 'It has eight arms.', p: [['arms8', 'eight arms']] }, { id: 's6', g: 'A', en: 'It must come up for air.', p: [['air', 'come up for air']] },
  { id: 's7', g: 'A', en: 'It looks like an umbrella.', p: [['umbrella', 'like an umbrella']] }, { id: 's8', g: 'A', en: 'It can make itself as round as a ball.', p: [['ball', 'as round as a ball']] },
  { id: 't1', g: 'B', en: 'If you count its arms, you will get five.', p: [['arms5', 'you will get five']] }, { id: 't2', g: 'B', en: 'It is a fish, but it looks more like a horse.', p: [['horse', 'more like a horse']] }, { id: 't3', g: 'B', en: 'Other animals walk forwards, but it walks sideways.', p: [['sideways', 'walks sideways']] },
  { id: 't4', g: 'B', en: 'It carries a sword where others have a nose.', p: [['sword', 'carries a sword']] }, { id: 't5', g: 'B', en: 'It has three more arms than a starfish.', p: [['arms8', 'three more arms than a starfish']] }, { id: 't6', g: 'B', en: "It can't breathe under water, so it comes up for air.", p: [['air', 'comes up for air']] },
  { id: 't7', g: 'B', en: 'It looks like an open umbrella with long strings.', p: [['umbrella', 'an open umbrella']] }, { id: 't8', g: 'B', en: 'When it is scared, it turns into a ball.', p: [['ball', 'turns into a ball']] },
];
/** The plain name of an animal as the clue (level 1). */
const NAMED = IDS.filter((sp) => SEA[sp].zones.length > 1).map((sp) => ({ id: 'n:' + sp, g: '', sp, en: { A: `I would like ${SEA[sp].a}.`, B: `I am looking for ${SEA[sp].a}.` }, p: [['=' + sp, SEA[sp].a]] }));
const enOf = (core, g) => (typeof core.en === 'string' ? core.en : core.en[g]), full = (sp, core) => (core.sp ? +(core.sp === sp) : all(sp, core.p));
/** The animals an order of this kind can be about. */
export const answersOf = (core) => IDS.filter((sp) => full(sp, core) === 1);
const CORES = new Map([...PAIRS, ...SINGLES, ...NAMED].map((c) => [c.id, c])); export const coreOf = (id) => CORES.get(id);
export const poolOf = (kind, grade) => ({ pair: PAIRS, single: SINGLES }[kind] || NAMED).filter((c) => !c.g || c.g === bandOf(grade)).map((c) => c.id);

// ---------------------------------------------------------------- WHERE (level 1). z: the depth it means; the marked words decide it; low: only for
// animals that also live on the sand (a tuna does not hide between rocks)
export const PLACES = [
  { id: 'pa1', g: 'A', z: 0, en: 'It is near the surface.', mark: 'near the surface' }, { id: 'pa2', g: 'A', z: 0, en: "Don't go deep: it is just under our feet.", mark: "Don't go deep" }, { id: 'pa3', g: 'A', z: 0, en: "It isn't near the rocks today. It is above them.", mark: 'above them' },
  { id: 'pa4', g: 'A', z: 1, en: 'It is among the rocks.', mark: 'among the rocks' }, { id: 'pa5', g: 'A', z: 1, en: 'Look halfway down, between the rocks.', mark: 'halfway down' }, { id: 'pa6', g: 'A', z: 1, en: "It isn't near the surface, and it isn't on the sand.", mark: "isn't on the sand" },
  { id: 'pa7', g: 'A', z: 2, en: 'It is on the sand at the bottom.', mark: 'on the sand at the bottom' }, { id: 'pa8', g: 'A', z: 2, en: "It isn't among the rocks. Go deeper!", mark: 'Go deeper' }, { id: 'pa9', g: 'A', z: 2, en: 'You need a long line: go down as far as you can.', mark: 'as far as you can' },
  { id: 'pb1', g: 'B', z: 0, en: 'You hardly need any line, because it is just below the surface.', mark: 'just below the surface' }, { id: 'pb2', g: 'B', z: 0, en: 'It has left the rocks and come up into the sunlight.', mark: 'come up into the sunlight' }, { id: 'pb3', g: 'B', z: 0, en: 'If you can see the rocks beside your hook, you are too deep.', mark: 'you are too deep' },
  { id: 'pb4', g: 'B', z: 1, low: true, en: 'It has left the sand and is hiding between the rocks.', mark: 'hiding between the rocks' }, { id: 'pb5', g: 'B', z: 1, en: 'It is too deep for the sunlight, but still above the sand.', mark: 'still above the sand' }, { id: 'pb6', g: 'B', z: 1, en: 'Stop halfway: if your hook touches the sand, you are too deep.', mark: 'Stop halfway' },
  { id: 'pb7', g: 'B', z: 2, en: 'It is no longer among the rocks: it has gone down to the sand.', mark: 'gone down to the sand' }, { id: 'pb8', g: 'B', z: 2, en: 'If your hook is still among the rocks, it is not deep enough.', mark: 'not deep enough' }, { id: 'pb9', g: 'B', z: 2, en: "Don't stop until your hook touches the bottom.", mark: 'touches the bottom' },
];
// ---------------------------------------------------------------- WHAT IT WANTS (level 2). not: animals for which the sentence would sound odd
export const FOODS = [
  { id: 'fa1', g: 'A', bait: 'seaweed', en: 'It wants something green today.', mark: 'something green' }, { id: 'fa2', g: 'A', bait: 'seaweed', en: 'It would like a plant, not an animal.', mark: 'a plant, not an animal' }, { id: 'fa3', g: 'A', bait: 'seaweed', en: 'No shrimp and no fish today: it wants a salad!', mark: 'a salad' },
  { id: 'fa4', g: 'A', bait: 'shrimp', en: 'It wants something with a lot of little legs.', mark: 'a lot of little legs' }, { id: 'fa5', g: 'A', bait: 'shrimp', en: "It doesn't want fish. Give it the food that has legs.", mark: 'has legs' }, { id: 'fa6', g: 'A', bait: 'shrimp', en: "The mussel is too hard for it. It wants legs, not leaves.", mark: 'legs, not leaves' },
  { id: 'fa7', g: 'A', bait: 'fish', en: 'It wants something with fins and a tail.', mark: 'fins and a tail' }, { id: 'fa8', g: 'A', bait: 'fish', en: "It doesn't want shrimps. Give it the food that has fins.", mark: 'has fins' }, { id: 'fa9', g: 'A', bait: 'fish', en: 'It likes food without legs and without a shell. It hates plants.', mark: 'without legs and without a shell' },
  { id: 'fa10', g: 'A', bait: 'mussel', en: 'It wants the food between two shells.', mark: 'between two shells' }, { id: 'fa11', g: 'A', bait: 'mussel', en: "It doesn't want fish. It wants to open something.", mark: 'open something' }, { id: 'fa12', g: 'A', bait: 'mussel', en: "It is looking for food that can't swim or walk. It hates plants.", mark: "can't swim or walk" },
  { id: 'fb1', g: 'B', bait: 'seaweed', en: 'It has had enough meat, so offer it something that grows.', mark: 'something that grows' }, { id: 'fb2', g: 'B', bait: 'seaweed', en: "Today it won't touch anything that had eyes or a shell.", mark: "won't touch anything that had eyes or a shell" }, { id: 'fb3', g: 'B', bait: 'seaweed', en: 'It would rather have a salad than a fish dinner.', mark: 'rather have a salad' },
  { id: 'fb4', g: 'B', bait: 'shrimp', en: 'It would rather have food with legs than food with fins.', mark: 'rather have food with legs' }, { id: 'fb5', g: 'B', bait: 'shrimp', en: "It wants an animal, but it can't open the mussel, and the fish is too big.", mark: "can't open the mussel, and the fish is too big" }, { id: 'fb6', g: 'B', bait: 'shrimp', en: 'It wants neither fins nor leaves, but it would love some little legs.', mark: 'love some little legs' },
  { id: 'fb7', g: 'B', bait: 'fish', en: 'It would rather have food with fins than food with legs.', mark: 'rather have food with fins' }, { id: 'fb8', g: 'B', bait: 'fish', en: "Don't offer it plants, or anything with legs or a shell.", mark: 'plants, or anything with legs or a shell' }, { id: 'fb9', g: 'B', bait: 'fish', en: 'It wants to eat something that looks like a sardine.', mark: 'looks like a sardine' },
  { id: 'fb10', g: 'B', bait: 'mussel', en: 'It is looking for food that must be opened first.', mark: 'must be opened first' }, { id: 'fb11', g: 'B', bait: 'mussel', en: "Fins and legs don't interest it. It wants a dinner in a shell.", mark: 'a dinner in a shell' }, { id: 'fb12', g: 'B', bait: 'mussel', en: 'It wants an animal that has neither fins nor legs.', mark: 'neither fins nor legs' },
];
// ---------------------------------------------------------------- WHAT THEN (level 1 and 2). keep: it goes into Barney's tank; if not, back into the sea
export const ACTS = [
  { id: 'ka1', g: 'A', keep: true, en: 'Keep it, please.', mark: 'Keep it' }, { id: 'ka2', g: 'A', keep: true, en: "Don't let it go!", mark: "Don't let it go" }, { id: 'ka3', g: 'A', keep: true, en: "Don't set it free: I need it.", mark: "Don't set it free" }, { id: 'ka4', g: 'A', keep: true, en: 'It can stay in my tank.', mark: 'can stay' },
  { id: 'ra1', g: 'A', keep: false, en: 'Set it free again.', mark: 'Set it free' }, { id: 'ra2', g: 'A', keep: false, en: "Don't keep it.", mark: "Don't keep it" }, { id: 'ra3', g: 'A', keep: false, en: "It can't stay in my tank.", mark: "can't stay" }, { id: 'ra4', g: 'A', keep: false, en: 'Look at it, then let it go.', mark: 'let it go' },
  { id: 'kb1', g: 'B', keep: true, en: "Whatever you do, don't let it go.", mark: "don't let it go" }, { id: 'kb2', g: 'B', keep: true, en: "It mustn't go back into the sea today.", mark: "mustn't go back" }, { id: 'kb3', g: 'B', keep: true, en: 'There is still room for it in my tank.', mark: 'still room for it' }, { id: 'kb4', g: 'B', keep: true, en: "I still need it, so it can't go home yet.", mark: "can't go home yet" },
  { id: 'rb1', g: 'B', keep: false, en: 'My tank is full, so it has to go home.', mark: 'has to go home' }, { id: 'rb2', g: 'B', keep: false, en: "Have a good look, but don't keep it.", mark: "don't keep it" }, { id: 'rb3', g: 'B', keep: false, en: "It mustn't stay in my tank.", mark: "mustn't stay" }, { id: 'rb4', g: 'B', keep: false, en: 'There is no room for it in my tank.', mark: 'no room for it' },
];
// ---------------------------------------------------------------- level 3: WHICH ONE (by its size) and THE RULE with a number
/** at: which of them, from the longest (0) on; of: how many of this kind are in the sea. */
export const SIZES = [
  { id: 'ca1', g: 'A', of: 2, at: 0, en: (n) => `Catch the bigger ${n}.`, mark: () => 'bigger' }, { id: 'ca2', g: 'A', of: 2, at: 1, en: (n) => `Catch the smaller ${n}.`, mark: () => 'smaller' }, { id: 'ca3', g: 'A', of: 3, at: 0, en: (n) => `Catch the biggest ${n}.`, mark: () => 'biggest' }, { id: 'ca4', g: 'A', of: 3, at: 2, en: (n) => `Catch the smallest ${n}.`, mark: () => 'smallest' },
  { id: 'ca5', g: 'A', of: 2, at: 1, en: (n) => `Don't take the bigger ${n}. Catch the other one.`, mark: () => "Don't take the bigger" }, { id: 'ca6', g: 'A', of: 2, at: 0, en: (n) => `Leave the smaller ${n} there. Catch the other one.`, mark: () => 'Leave the smaller' },
  { id: 'cb1', g: 'B', of: 2, at: 0, en: (n, p) => `Catch the longer of the two ${p}.`, mark: () => 'longer' }, { id: 'cb2', g: 'B', of: 2, at: 1, en: (n, p) => `Of the two ${p}, I would like the shorter one.`, mark: () => 'the shorter one' }, { id: 'cb3', g: 'B', of: 3, at: 1, en: (n) => `Catch the ${n} that is neither the longest nor the shortest.`, mark: () => 'neither the longest nor the shortest' },
  { id: 'cb4', g: 'B', of: 3, at: 1, en: (n, p) => `Catch the second longest of the three ${p}.`, mark: () => 'second longest' }, { id: 'cb5', g: 'B', of: 2, at: 1, en: (n) => `Catch the ${n} that isn't as long as the other one.`, mark: () => "isn't as long as" }, { id: 'cb6', g: 'B', of: 3, at: 2, en: (n, p) => `Two of the three ${p} are too long. Catch the other one.`, mark: () => 'the other one' },
];
/** keep(len, tag, n): the decision. n: the number is fixed. tag: the yellow tag matters. edge: a length that is exactly n is fair. */
export const RULES = [
  { id: 'ra', g: 'A', en: (n) => `Keep it if it is longer than ${n} centimetres. If not, set it free.`, mark: 'if it is longer than', keep: (l, t, n) => l > n },
  { id: 'rb', g: 'A', en: (n) => `Set it free if it is shorter than ${n} centimetres. If not, keep it.`, mark: 'Set it free if it is shorter than', keep: (l, t, n) => l >= n },
  { id: 'rc', g: 'A', en: (n) => `It must be longer than ${n} centimetres, or it goes back into the sea.`, mark: 'must be longer than', keep: (l, t, n) => l > n },
  { id: 'rd', g: 'A', en: (n) => `Don't keep it if it is longer than ${n} centimetres. Shorter ones can stay.`, mark: "Don't keep it if it is longer than", keep: (l, t, n) => l <= n },
  { id: 're', g: 'A', en: (n) => `Set it free if it is longer than ${n} centimetres. If not, keep it.`, mark: 'Set it free if it is longer than', keep: (l, t, n) => l <= n },
  { id: 'rf', g: 'A', tag: true, en: () => 'If you see a yellow tag on it, set it free. If not, keep it.', mark: 'If you see a yellow tag', keep: (l, t) => !t },
  { id: 'qa', g: 'B', en: (n) => `Keep it unless it is shorter than ${n} centimetres.`, mark: 'unless it is shorter than', edge: true, keep: (l, t, n) => l >= n },
  { id: 'qb', g: 'B', en: (n) => `Unless it is longer than ${n} centimetres, it has to go home.`, mark: 'Unless it is longer than', edge: true, keep: (l, t, n) => l > n },
  { id: 'qc', g: 'B', en: (n) => `I don't want it if it is over ${n} centimetres long.`, mark: "don't want it if it is over", edge: true, keep: (l, t, n) => l <= n },
  { id: 'qd', g: 'B', en: (n) => `It must be at least ${n} centimetres long, or it goes home.`, mark: 'at least', edge: true, keep: (l, t, n) => l >= n },
  { id: 'qe', g: 'B', n: 50, en: () => "Don't keep it if it is less than half a metre long.", mark: 'less than half a metre', keep: (l) => l >= 50 },
  { id: 'qf', g: 'B', n: 25, en: () => "It may stay if it isn't more than a quarter of a metre long.", mark: "isn't more than a quarter of a metre", keep: (l) => l <= 25 },
  { id: 'qg', g: 'B', tag: true, en: () => 'However long it is, keep it unless it has a yellow tag.', mark: 'unless it has a yellow tag', keep: (l, t) => !t },
  { id: 'qh', g: 'B', tag: true, both: true, en: (n) => `It may stay only if it is longer than ${n} centimetres and has no yellow tag.`, mark: 'only if it is longer than', keep: (l, t, n) => l > n && !t },
];
const BY = new Map([...PLACES, ...FOODS, ...ACTS, ...SIZES, ...RULES].map((x) => [x.id, x])); export const lineOf = (id) => BY.get(id);
const own = (list, grade) => list.filter((x) => x.g === bandOf(grade));

// ---------------------------------------------------------------- an order and its sea
const MEASURED = IDS.filter((sp) => SEA[sp].len), RATIO = 1.36;
/** Can an order with this first sentence end in the tank? */
export const canKeep = (id) => { const c = coreOf(id); return c ? answersOf(c).some((sp) => !SEA[sp].free) : true; };
/** Seven animals: some that must be there, the rest by chance. ok(sp, z): may this one swim there too? */
function fill(must, ok, rnd, n = 7) {
  const out = [...must], count = (z) => out.filter((a) => a.z === z).length, same = (sp) => out.filter((a) => a.sp === sp).length; if ([0, 1, 2].some((z) => count(z) > 3)) return null;
  for (let k = 0; k < 400 && out.length < n; k++) { const z = [0, 1, 2].reduce((m, x) => (count(x) < count(m) ? x : m), Math.floor(rnd() * 3)), sp = pick(IDS, rnd); if (SEA[sp].zones.includes(z) && !same(sp) && ok(sp, z)) out.push({ sp, z }); }
  return out.length === n && [0, 1, 2].every((z) => count(z) >= 2) ? mixed(out, rnd) : null;
}
const possible = (sp, core) => (core.sp ? core.sp === sp : all(sp, core.p) > 0), sure = (sp, k) => fits(sp, k) === 1;
/** Level 1: who + where + what then. Another animal of which the first sentence is true swims at another depth. */
function order1(core, { keep, place, grade, rnd }) {
  const g = bandOf(grade), can = answersOf(core).filter((sp) => !keep || !SEA[sp].free);
  for (let k = 0; k < 300; k++) {
    const sp = pick(can, rnd), z = place && k < 40 ? place.z : pick(SEA[sp].zones, rnd); if (!SEA[sp].zones.includes(z)) continue; const twins = answersOf(core).flatMap((q) => SEA[q].zones.filter((y) => y !== z).map((y) => ({ sp: q, z: y }))); if (!twins.length) continue;
    const twin = pick(twins, rnd), must = [{ sp, z, me: true }, twin]; if (core.p.length > 1) { const half = (ps) => IDS.filter((q) => q !== sp && q !== twin.sp && SEA[q].zones.includes(z) && !possible(q, core) && ps.some(([p]) => sure(q, p))), first = half(core.p.slice(0, 1)), any = first.length ? first : half(core.p); if (!any.length) continue; must.push({ sp: pick(any, rnd), z }); }
    const list = fill(must, (q, y) => (y === z ? !possible(q, core) : full(q, core) !== 0.5), rnd); if (!list) continue;
    const says = (x) => x.z === z && (!x.low || SEA[sp].zones.includes(2)), pl = place && says(place) ? place : pick(own(PLACES, grade).filter(says), rnd); return finish1({ list, core, g, parts: [{ kind: 'who', en: enOf(core, g), marks: core.p.map(([, m]) => m) }, { kind: 'place', en: pl.en, marks: [pl.mark], id: pl.id }], z });
  }
  return null;
}
/** Level 2: who + what it wants + what then. Only one animal is it, and each half of the first sentence fits another one, too. */
function order2(core, { keep, food, grade, rnd }) {
  const g = bandOf(grade), can = answersOf(core).filter((sp) => !keep || !SEA[sp].free);
  for (let k = 0; k < 400; k++) {
    const sp = pick(can, rnd), foods = own(FOODS, grade).filter((f) => SEA[sp].eats.includes(f.bait)), f = food && k < 60 && foods.includes(food) ? food : pick(foods, rnd), z = pick(SEA[sp].zones, rnd), must = [{ sp, z, me: true }]; let bad = false;
    for (const [p] of core.p) { if (must.some((a) => !a.me && sure(a.sp, p))) continue; const q = pick(IDS.filter((x) => !must.some((a) => a.sp === x) && !possible(x, core) && sure(x, p)), rnd); if (!q) { bad = true; break; } must.push({ sp: q, z: pick(SEA[q].zones, rnd) }); } if (bad) continue;
    if (!must.some((a) => !a.me && a.z === z && SEA[a.sp].eats.includes(f.bait))) { const q = IDS.filter((x) => !must.some((a) => a.sp === x) && !possible(x, core) && SEA[x].eats.includes(f.bait) && SEA[x].zones.includes(z)); if (!q.length) continue; must.push({ sp: pick(q, rnd), z }); }
    const list = fill(must, (q) => !possible(q, core), rnd); if (!list) continue;
    return finish1({ list, core, g, parts: [{ kind: 'who', en: enOf(core, g), marks: core.p.map(([, m]) => m) }, { kind: 'food', en: f.en, marks: [f.mark], id: f.id }], z, bait: f.bait });
  }
  return null;
}
const finish1 = ({ list, ...o }) => ({ ...o, list, a: list.findIndex((x) => x.me) });
/** Level 3: which of the two or three + the rule. The others of its kind are clearly longer or shorter. */
function order3(size, { keep, rule, grade, rnd }) {
  for (let k = 0; k < 500; k++) {
    const sp = pick(MEASURED.filter((q) => !rule.n || (SEA[q].len[0] < rule.n - 1 && SEA[q].len[1] > rule.n + 1)), rnd), [lo, hi] = SEA[sp].len, tag = rule.tag ? (rule.both ? rnd() < 0.4 : !keep) : rnd() < 0.25; let len, n = rule.n || 0;
    if (rule.n) len = rule.n + (rnd() < 0.5 ? -1 : 1) * (1 + Math.floor(rnd() * 8)); else { len = Math.round(lo + rnd() * (hi - lo)); const d = 1 + Math.floor(rnd() * Math.max(2, len * 0.16)); n = rule.edge && rnd() < 0.2 ? len : len + (rnd() < 0.5 ? -d : d); if (n > 26) n = Math.round(n / 5) * 5; if (n === len && !rule.edge) continue; if (n < 5) continue; }
    if (len < lo || len > hi || rule.keep(len, tag, n) !== keep) continue; if (rule.both && !keep && tag && len <= n) continue; if (rule.both && !keep && !tag && k < 20) continue;
    const lens = Array(size.of).fill(0); lens[size.at] = len; for (let i = size.at - 1; i >= 0; i--) lens[i] = Math.ceil(lens[i + 1] * (RATIO + rnd() * 0.12)); for (let i = size.at + 1; i < size.of; i++) lens[i] = Math.floor(lens[i - 1] / (RATIO + rnd() * 0.12)); if (lens[size.of - 1] < lo * 0.7 || lens[0] > hi * 1.3) continue;
    const zs = SEA[sp].zones, first = Math.floor(rnd() * zs.length), must = lens.map((l, i) => ({ sp, z: zs[(first + i) % zs.length], len: l, me: i === size.at, tag: i === size.at ? tag : rnd() < 0.3 })), list = fill(must, () => true, rnd); if (!list) continue; for (const a of list) if (!a.len) { const r = SEA[a.sp].len; a.len = r ? Math.round(r[0] + rnd() * (r[1] - r[0])) : 0; }
    const name = nameOf(sp), pl = SEA[sp].pl; return finish1({ list, core: { id: rule.id }, g: size.g, parts: [{ kind: 'size', en: size.en(name, pl), marks: [size.mark()], id: size.id }, { kind: 'rule', en: rule.en(n), marks: [rule.mark], id: rule.id }], z: must[size.at].z, rule, n, len, tag, keep });
  }
  return null;
}
/** One order. o: { level, grade, id (a core of level 1 and 2, a rule of level 3), keep, second (id of the place, the food or the size), act, rnd }.
 *  Returns { id, level, text, parts: [{ kind, en, marks }], animals: [{ sp, z, len, tag }], a (the right one), z, bait, keep, rule, n, len, tag }. */
export function makeOrder({ level, grade = 6, id, keep = false, second = '', act = '', rnd = Math.random }) {
  let q = null; const two = lineOf(second) || null, longest = (grade >= 8 ? 150 : 125) - (level < 3 ? 30 : 0), size = (o) => o.parts.reduce((n, p) => n + p.en.length + 1, 0);
  for (let tries = 0; tries < 30 && !(q && size(q) <= longest); tries++) q = level === 1 ? order1(coreOf(id), { keep, place: tries < 2 ? two : null, grade, rnd }) || q : level === 2 ? order2(coreOf(id), { keep, food: tries < 2 ? two : null, grade, rnd }) || q : order3(two && tries < 8 ? two : pick(own(SIZES, grade), rnd), { keep, rule: lineOf(id), grade, rnd }) || q;
  if (!q) throw new Error(`no order for ${id} (${level}, ${keep})`);
  if (level < 3) { const a = lineOf(act) && lineOf(act).keep === keep ? lineOf(act) : pick(own(ACTS, grade).filter((x) => x.keep === keep), rnd); q.parts.push({ kind: 'act', en: a.en, marks: [a.mark], id: a.id }); }
  return { id, level, text: q.parts.map((p) => p.en).join(' '), parts: q.parts, animals: q.list.map(({ sp, z, len = 0, tag = false }) => ({ sp, z, len, tag })), a: q.a, z: q.z, bait: q.bait || '', keep, rule: q.rule || null, n: q.n || 0, len: q.len || 0, tag: !!q.tag, core: q.core };
}
/** The very first try of a level: nearly nothing to think about, and no points. */
export const TRIALS = [
  () => ({ text: 'I would like a crab. It is on the sand at the bottom. Keep it, please.', who: 'I would like a crab.', two: { kind: 'place', en: 'It is on the sand at the bottom.', marks: ['on the sand at the bottom'] }, act: { kind: 'act', en: 'Keep it, please.', marks: ['Keep it'] }, sp: 'crab', z: 2, keep: true, others: [['sardine', 0], ['tuna', 0], ['turtle', 0], ['clownfish', 1], ['sea_bass', 1], ['starfish', 2]] }),
  () => ({ text: 'I would like a sea turtle. It wants something green today. Set it free again.', who: 'I would like a sea turtle.', two: { kind: 'food', en: 'It wants something green today.', marks: ['something green'] }, act: { kind: 'act', en: 'Set it free again.', marks: ['Set it free'] }, sp: 'turtle', z: 0, bait: 'seaweed', keep: false, others: [['mackerel', 0], ['salmon', 0], ['clownfish', 1], ['octopus', 1], ['crab', 2], ['starfish', 2]] }),
  () => ({ text: 'Catch the bigger lobster. Keep it if it is longer than 20 centimetres.', who: 'Catch the bigger lobster.', two: null, act: { kind: 'rule', en: 'Keep it if it is longer than 20 centimetres.', marks: ['longer than'] }, sp: 'lobster', z: 2, len: 38, n: 20, keep: true, others: [['anchovy', 0], ['turtle', 0], ['squid', 1], ['clownfish', 1], ['lobster', 1, 24], ['starfish', 2]] }),
];
export function makeTrial(level) {
  const d = TRIALS[level - 1](), me = { sp: d.sp, z: d.z, len: d.len || 0, tag: false }, animals = [...d.others.map(([sp, z, len = 0]) => ({ sp, z, len, tag: false })), me];
  return { id: 'try', level, text: d.text, parts: [{ kind: level === 3 ? 'size' : 'who', en: d.who, marks: [level === 3 ? 'bigger' : SEA[d.sp].a] }, d.two, d.act].filter(Boolean), animals, a: animals.length - 1, z: d.z, bait: d.bait || '', keep: d.keep, rule: level === 3 ? lineOf('ra') : null, n: d.n || 0, len: d.len || 0, tag: false, core: { id: 'try', sp: d.sp, p: [['=' + d.sp, SEA[d.sp].a]] } };
}

// ---------------------------------------------------------------- answers
/** Does this animal of the order take the bait? In level 1 and 3 Barney has put something good on the hook. The right one takes only what the order says. */
export const takes = (q, i, bait) => (q.level !== 2 ? true : i === q.a ? bait === q.bait : SEA[q.animals[i].sp].eats.includes(bait));
/** Why the animal i is not the one: { line, mark: the words of the order that decide it }. */
export function reason(q, i) {
  const x = q.animals[i], part = (k) => q.parts.find((p) => p.kind === k), look = (mark) => ({ line: `Look again: "${mark}".`, mark });
  if (q.level === 3) return x.sp !== q.animals[q.a].sp ? look(q.parts[0].en.includes(SEA[q.animals[q.a].sp].pl) ? SEA[q.animals[q.a].sp].pl : nameOf(q.animals[q.a].sp)) : look(q.parts[0].marks[0]);
  const bad = q.core.sp ? (x.sp === q.core.sp ? null : q.core.p[0]) : q.core.p.find(([k]) => fits(x.sp, k) < 1); return look(bad ? bad[1] : (part('place') || part('who')).marks[0]);
}
/** Why keeping it (or not) was wrong. */
export function whyAct(q) {
  const p = q.parts[q.parts.length - 1]; if (!q.rule) return { line: `Look again: "${p.marks[0]}".`, mark: p.marks[0] }; const r = q.rule, n = q.n;
  if (r.tag && (!r.both || q.tag)) return { line: q.tag ? 'Did you see the yellow tag?' : 'There is no yellow tag on it.', mark: r.both ? 'no yellow tag' : r.mark };
  return { line: q.len === n ? `It is exactly ${n} centimetres long: not longer, not shorter.` : `It is ${q.len} centimetres long. That is ${q.len > n ? 'more' : 'less'} than ${n}.`, mark: r.mark };
}
/** The words the helper underlines. */
export const helpMarks = (q) => q.parts.flatMap((p) => p.marks);
/** Which of the seven orders end in the tank: three or four of them, never against what an animal needs. */
export function keepPlan(ids, rnd = Math.random) { const can = mixed(ids.map((id, i) => i).filter((i) => canKeep(ids[i])), rnd).slice(0, 3 + Math.floor(rnd() * 2)); return ids.map((_, i) => can.includes(i)); }
/** A fact about this animal that the child has not read yet (book: ids of facts), or one of the old ones. */
export function factFor(sp, book = [], rnd = Math.random) { const l = FACTS.filter((f) => f.sp === sp), fresh = l.filter((f) => !book.includes(f.id)); return pick(fresh.length ? fresh : l, rnd); }

const LONG_STAYS = 'ra rb rc qa qb qd qe', SHORT_STAYS = 'rd re qc qf', LOOK_FOR_IT = 'rf qg qh';
/** The seven rules of a visit to level 3: three times the long ones stay, three times the short ones, once a yellow tag decides. "Big ones stay" is
 *  the first thing a child guesses: with this mixture it wins four orders at the most. fresh(ids, k): the newest k of them. */
export function rulesFor(grade, fresh, rnd = Math.random) {
  const of = (s) => s.split(' ').filter((id) => lineOf(id).g === bandOf(grade)), short = fresh(of(SHORT_STAYS), 2), all7 = [...fresh(of(LONG_STAYS), 3), ...short, pick(short, rnd), ...fresh(of(LOOK_FOR_IT), 1)];
  let out = mixed(all7, rnd); for (let k = 0; k < 40 && out.some((id, i) => id === out[i + 1]); k++) out = mixed(all7, rnd); return out;
}

// ================================================================ level 4: Old Whiskers (23/12, turn 146)
// The oldest fish of the harbour. Everybody tells something different about him. THE RULE OF THE WITNESSES: three people answer one question, exactly
// one of them is wrong. One says x, one says y, and what the third one says is true of x and not of y: so only x leaves one person wrong. Every
// statement carries the list of answers for which it is true (is), and solve() tries them all: there is always one right answer, never two.
// A visit: where he sleeps, what he eats, [a letter in a bottle], when he comes, what he is afraid of, [four fish with whiskers: which is he?], four rounds
// of holding and letting go, and what to do with him. Ten decisions; with seven of them right at the first go he trusts the child and gives something back.
export const HUNT = 10, TRUST = 8, SPOTS = 3;
/** what: the answers (a letter each) with the words on the button, the fact for the notebook in both languages. */
export const TOPICS = {
  size: { ask: 'One of the three is wrong. How long is Old Whiskers?', what: { s: ['a shoe', 'He is as small as a shoe.', 'Nó bé như chiếc giày.'], b: ['a boat', 'He is as long as a boat.', 'Nó dài bằng chiếc thuyền.'], u: ['a bus', 'He is as long as a bus.', 'Nó dài bằng xe buýt.'] } },
  place: { ask: 'Old Whiskers is back! One of the three is wrong. Where does he sleep?', what: { u: ['near the surface', 'He sleeps near the surface.', 'Nó ngủ gần mặt nước.'], r: ['among the rocks', 'He sleeps among the rocks.', 'Nó ngủ giữa các tảng đá.'], s: ['on the sand', 'He sleeps on the sand.', 'Nó ngủ trên cát dưới đáy.'] } },
  food: { ask: 'One of the three is wrong. What does he like to eat?', what: { w: ['seaweed', 'He likes seaweed.', 'Nó thích ăn rong biển.'], h: ['shrimp', 'He likes shrimps.', 'Nó thích ăn tôm.'], f: ['fish', 'He likes small fish.', 'Nó thích ăn cá nhỏ.'], m: ['mussel', 'He likes mussels.', 'Nó thích ăn vẹm.'] } },
  time: { ask: 'One of the three is wrong. When does he come to the pier?', what: { m: ['7 a.m.', 'He comes in the morning.', 'Nó tới vào buổi sáng.'], a: ['2 p.m.', 'He comes in the afternoon.', 'Nó tới vào buổi chiều.'], e: ['6 p.m.', 'He comes in the evening.', 'Nó tới lúc mặt trời lặn.'], n: ['11 p.m.', 'He comes at night.', 'Nó tới vào ban đêm.'] } },
  fear: { ask: 'One of the three is wrong. What is he afraid of? We will put it away.', what: { l: ['the lamp', 'He is afraid of the lamp.', 'Nó sợ cái đèn.'], r: ['the radio', 'He is afraid of the radio.', 'Nó sợ tiếng đài.'], c: ['the cat', 'He is afraid of the cat.', 'Nó sợ con mèo.'], u: ['the umbrella', 'He is afraid of the umbrella.', 'Nó sợ cái ô đỏ.'] } },
};
/** What people say about him. is: the answers for which it is true (one letter: it names the answer). mark: the words that decide. */
export const TALES = [
  ['wpa1', 'A', 'place', 'u', 'He sleeps near the surface.', 'near the surface'], ['wpa2', 'A', 'place', 'u', 'He sleeps just under the waves.', 'just under the waves'],
  ['wpa3', 'A', 'place', 'r', 'He sleeps among the rocks.', 'among the rocks'], ['wpa4', 'A', 'place', 'r', 'His bed is a hole in the rocks.', 'in the rocks'],
  ['wpa5', 'A', 'place', 's', 'He sleeps on the sand.', 'on the sand'], ['wpa6', 'A', 'place', 's', 'He sleeps down there on the soft sand.', 'on the soft sand'],
  ['wpa7', 'A', 'place', 'rs', 'He never sleeps near the surface.', 'never sleeps near the surface'], ['wpa8', 'A', 'place', 'rs', 'The waves are too loud for him. He sleeps deeper down.', 'deeper down'],
  ['wpa9', 'A', 'place', 'us', 'He is too big to sleep between the rocks.', 'too big to sleep between the rocks'], ['wpa10', 'A', 'place', 'us', "I looked between all the rocks. He wasn't there.", "wasn't there"],
  ['wpa11', 'A', 'place', 'ur', 'He never lies on the sand.', 'never lies on the sand'], ['wpa12', 'A', 'place', 'ur', "He doesn't go down to the sand. It is too cold there.", "doesn't go down to the sand"],
  ['wpb1', 'B', 'place', 'u', 'He sleeps so near the surface that I can hear him.', 'so near the surface'], ['wpb2', 'B', 'place', 'u', 'He likes to sleep just below the waves.', 'just below the waves'],
  ['wpb3', 'B', 'place', 'r', 'He sleeps in a gap between two big rocks.', 'between two big rocks'], ['wpb4', 'B', 'place', 'r', 'The rocks around him keep him safe while he sleeps.', 'rocks around him'],
  ['wpb5', 'B', 'place', 's', 'He goes all the way down to the sand to sleep.', 'down to the sand to sleep'], ['wpb6', 'B', 'place', 's', 'He lies on the bottom, with some sand on his back.', 'on the bottom'],
  ['wpb7', 'B', 'place', 'rs', "He can't sleep where the waves move him.", "can't sleep where the waves move him"], ['wpb8', 'B', 'place', 'rs', 'If he slept near the surface, we would see him.', 'If he slept near the surface'],
  ['wpb9', 'B', 'place', 'us', 'No gap in the rocks is wide enough for him.', 'No gap in the rocks is wide enough'], ['wpb10', 'B', 'place', 'us', 'He stays away from the rocks, because they hurt him.', 'stays away from the rocks'],
  ['wpb11', 'B', 'place', 'ur', 'He hates sand in his whiskers, so he never lies on it.', 'never lies on it'], ['wpb12', 'B', 'place', 'ur', 'He has never slept as deep as the sand.', 'never slept as deep as the sand'],

  ['wea1', 'A', 'food', 'w', 'He is a salad fish: he eats seaweed.', 'eats seaweed'], ['wea2', 'A', 'food', 'w', 'He loves green food.', 'green food'],
  ['wea3', 'A', 'food', 'h', 'Shrimps are his favourite food.', 'Shrimps are his favourite food'], ['wea4', 'A', 'food', 'h', 'He likes food with a lot of little legs.', 'a lot of little legs'],
  ['wea5', 'A', 'food', 'f', 'He eats small fish.', 'eats small fish'], ['wea6', 'A', 'food', 'f', 'I saw him with a sardine in his mouth.', 'with a sardine in his mouth'],
  ['wea7', 'A', 'food', 'm', 'He loves mussels.', 'loves mussels'], ['wea8', 'A', 'food', 'm', 'His favourite food lives between two shells.', 'between two shells'],
  ['wea9', 'A', 'food', 'hfm', 'He never eats plants.', 'never eats plants'], ['wea10', 'A', 'food', 'wfm', "He doesn't like food with legs.", "doesn't like food with legs"],
  ['wea11', 'A', 'food', 'whm', 'He never eats other fish. They are his friends.', 'never eats other fish'], ['wea12', 'A', 'food', 'whf', "He doesn't eat mussels. Their shells are too hard.", "doesn't eat mussels"],
  ['wea13', 'A', 'food', 'wm', "His favourite food can't swim.", "can't swim"], ['wea14', 'A', 'food', 'hf', 'He only likes food that can swim.', 'can swim'],
  ['web1', 'B', 'food', 'w', 'He would rather eat seaweed than meat.', 'rather eat seaweed than meat'], ['web2', 'B', 'food', 'w', 'He only eats what grows on the sea bed like grass.', 'grows on the sea bed like grass'],
  ['web3', 'B', 'food', 'h', 'I have seen him with a shrimp between his whiskers.', 'with a shrimp between his whiskers'], ['web4', 'B', 'food', 'h', 'Nothing makes him happier than a shrimp.', 'happier than a shrimp'],
  ['web5', 'B', 'food', 'f', 'He follows small fish until he catches one.', 'follows small fish'], ['web6', 'B', 'food', 'f', 'He has eaten every sardine near the pier.', 'eaten every sardine'],
  ['web7', 'B', 'food', 'm', 'He can smell a fresh mussel from far away.', 'smell a fresh mussel'], ['web8', 'B', 'food', 'm', 'He breaks hard shells open to get his dinner.', 'breaks hard shells open'],
  ['web9', 'B', 'food', 'hfm', "He wouldn't eat a plant even if he were very hungry.", "wouldn't eat a plant"], ['web10', 'B', 'food', 'wfm', "He can't stand food that has legs.", "can't stand food that has legs"],
  ['web11', 'B', 'food', 'whm', 'He has never hurt another fish.', 'never hurt another fish'], ['web12', 'B', 'food', 'whf', 'He is unable to open a mussel. The shell is too hard.', 'unable to open a mussel'],
  ['web13', 'B', 'food', 'wm', 'He is too slow to catch food that swims.', 'too slow to catch food that swims'], ['web14', 'B', 'food', 'hf', "He gets bored if his food doesn't swim away.", "bored if his food doesn't swim away"],

  ['wta1', 'A', 'time', 'm', 'He comes when I have my breakfast.', 'when I have my breakfast'], ['wta2', 'A', 'time', 'm', 'He comes early in the morning.', 'early in the morning'],
  ['wta3', 'A', 'time', 'a', 'He comes just after lunch.', 'just after lunch'], ['wta4', 'A', 'time', 'a', 'He comes in the afternoon.', 'in the afternoon'],
  ['wta5', 'A', 'time', 'e', 'He comes when the sun goes down.', 'when the sun goes down'], ['wta6', 'A', 'time', 'e', 'He comes in the evening.', 'in the evening'],
  ['wta7', 'A', 'time', 'n', 'He comes when everybody is asleep.', 'when everybody is asleep'], ['wta8', 'A', 'time', 'n', 'He comes late at night.', 'late at night'],
  ['wta9', 'A', 'time', 'aen', 'He never gets up in the morning.', 'never gets up in the morning'], ['wta10', 'A', 'time', 'men', 'I am here every afternoon, but I never see him.', 'every afternoon, but I never see him'],
  ['wta11', 'A', 'time', 'man', 'I watch the sun go down every day, but he never comes.', 'the sun go down every day, but he never comes'], ['wta12', 'A', 'time', 'mae', 'He never comes in the dark.', 'never comes in the dark'],
  ['wta13', 'A', 'time', 'en', 'He never comes before five in the afternoon.', 'never comes before five'], ['wta14', 'A', 'time', 'ma', 'He never comes after four in the afternoon.', 'never comes after four'],
  ['wtb1', 'B', 'time', 'm', 'He turns up while I am still having breakfast.', 'while I am still having breakfast'], ['wtb2', 'B', 'time', 'm', 'If you want to see him, you have to get up early.', 'have to get up early'],
  ['wtb3', 'B', 'time', 'a', 'He always turns up soon after lunch.', 'soon after lunch'], ['wtb4', 'B', 'time', 'a', 'He enjoys the hottest hours of the afternoon.', 'hottest hours of the afternoon'],
  ['wtb5', 'B', 'time', 'e', 'He comes up to watch the sun go down.', 'watch the sun go down'], ['wtb6', 'B', 'time', 'e', 'He turns up just before it gets dark.', 'just before it gets dark'],
  ['wtb7', 'B', 'time', 'n', 'He waits until the whole town is asleep.', 'until the whole town is asleep'], ['wtb8', 'B', 'time', 'n', "He doesn't come until the sky is full of stars.", 'until the sky is full of stars'],
  ['wtb9', 'B', 'time', 'aen', 'He is much too lazy to get up in the morning.', 'too lazy to get up in the morning'], ['wtb10', 'B', 'time', 'men', "I've sat here every afternoon, and he has never come.", 'every afternoon, and he has never come'],
  ['wtb11', 'B', 'time', 'man', 'I watch the sun go down here, but he never joins me.', 'the sun go down here, but he never joins me'], ['wtb12', 'B', 'time', 'mae', 'He has never come after dark.', 'never come after dark'],
  ['wtb13', 'B', 'time', 'en', "Don't wait for him before five in the afternoon.", "Don't wait for him before five"], ['wtb14', 'B', 'time', 'ma', 'By four in the afternoon he has always gone home.', 'By four in the afternoon'],

  ['wxa1', 'A', 'fear', 'l', 'He is afraid of the lamp.', 'afraid of the lamp'], ['wxa2', 'A', 'fear', 'l', 'Bright light makes him swim away.', 'Bright light'],
  ['wxa3', 'A', 'fear', 'r', 'He is afraid of loud music.', 'loud music'], ['wxa4', 'A', 'fear', 'r', 'He swims away when the radio is on.', 'when the radio is on'],
  ['wxa5', 'A', 'fear', 'c', 'He is afraid of the cat.', 'afraid of the cat'], ['wxa6', 'A', 'fear', 'c', 'An animal with four legs scares him.', 'An animal with four legs'],
  ['wxa7', 'A', 'fear', 'u', 'He is afraid of the umbrella.', 'afraid of the umbrella'], ['wxa8', 'A', 'fear', 'u', 'Something big and red scares him.', 'Something big and red'],
  ['wxa9', 'A', 'fear', 'rcu', 'He likes light. He often swims to the lamp.', 'likes light'], ['wxa10', 'A', 'fear', 'lcu', 'My radio is always on, and he still comes.', 'radio is always on, and he still comes'],
  ['wxa11', 'A', 'fear', 'lru', 'He and the cat are good friends.', 'are good friends'], ['wxa12', 'A', 'fear', 'lrc', 'I always sit under the red umbrella, and he still comes.', 'under the red umbrella, and he still comes'],
  ['wxa13', 'A', 'fear', 'lr', 'He is afraid of something that you can turn off.', 'you can turn off'], ['wxa14', 'A', 'fear', 'rc', 'He is afraid of something that you can hear.', 'you can hear'], ['wxa15', 'A', 'fear', 'lu', 'He is afraid of something that makes no noise.', 'makes no noise'],
  ['wxb1', 'B', 'fear', 'l', 'He is gone as soon as somebody lights the lamp.', 'as soon as somebody lights the lamp'], ['wxb2', 'B', 'fear', 'l', "His old eyes can't stand bright light.", "can't stand bright light"],
  ['wxb3', 'B', 'fear', 'r', 'Loud music gives him a headache.', 'Loud music'], ['wxb4', 'B', 'fear', 'r', 'Turn the radio on, and he is gone.', 'Turn the radio on'],
  ['wxb5', 'B', 'fear', 'c', 'The cat only has to look at him, and he is gone.', 'The cat only has to look at him'], ['wxb6', 'B', 'fear', 'c', 'He has stayed away since the cat arrived.', 'since the cat arrived'],
  ['wxb7', 'B', 'fear', 'u', 'Anything red makes him nervous.', 'Anything red'], ['wxb8', 'B', 'fear', 'u', 'He thinks that the umbrella is a giant jellyfish. Help!', 'the umbrella is a giant jellyfish'],
  ['wxb9', 'B', 'fear', 'rcu', 'The brighter the lamp is, the closer he comes.', 'The brighter the lamp is, the closer he comes'], ['wxb10', 'B', 'fear', 'lcu', 'He loves music so much that he dances to my radio.', 'dances to my radio'],
  ['wxb11', 'B', 'fear', 'lru', "The cat sleeps here every day, and he doesn't mind.", "he doesn't mind"], ['wxb12', 'B', 'fear', 'lrc', "The umbrella has stood here all summer. He doesn't mind it.", "doesn't mind it"],
  ['wxb13', 'B', 'fear', 'lr', 'He would come if we switched something off.', 'if we switched something off'], ['wxb14', 'B', 'fear', 'rc', 'It is a noise that frightens him.', 'a noise that frightens him'], ['wxb15', 'B', 'fear', 'lu', "The thing that frightens him doesn't make a sound.", "doesn't make a sound"],
].map(([id, g, topic, is, en, mark]) => ({ id, g, topic, is, en, mark }));
/** What people say about each other. good: about the one who says x; bad: about the one who says y. */
export const GOSSIP = [
  { id: 'wma1', g: 'A', good: true, en: (n) => `${n} is right. I saw it, too.`, mark: (n) => `${n} is right` }, { id: 'wma2', g: 'A', good: false, en: (n) => `Don't listen to ${n}!`, mark: (n) => `Don't listen to ${n}` }, { id: 'wma3', g: 'A', good: false, en: (n) => `No, ${n}! That isn't true.`, mark: () => "That isn't true" }, { id: 'wma4', g: 'A', good: true, en: (n) => `Yes, ${n}! You are right.`, mark: () => 'You are right' },
  { id: 'wmb1', g: 'B', good: true, en: (n) => `If I were you, I would believe ${n}.`, mark: (n) => `I would believe ${n}` }, { id: 'wmb2', g: 'B', good: false, en: (n) => `I'm afraid ${n} has made a mistake.`, mark: (n) => `${n} has made a mistake` }, { id: 'wmb3', g: 'B', good: true, en: (n) => `I saw exactly what ${n} saw.`, mark: (n) => `exactly what ${n} saw` }, { id: 'wmb4', g: 'B', good: false, en: (n) => `I wouldn't believe a word ${n} says.`, mark: () => "wouldn't believe a word" },
];
/** The people of the harbour: a look of ui/art/kit.js and a name. Every one of them speaks once in a visit. */
export const PEOPLE = [['lily', 'Lily'], ['ben', 'Ben'], ['zoe', 'Zoe'], ['tom', 'Tom'], ['mia', 'Mia'], ['vy', 'Vy'], ['chef', 'Leo'], ['builder', 'Max'], ['omar', 'Omar'], ['grandma', 'Grandma'], ['grandpa', 'Grandpa'], ['farmer', 'Hana']];
NAMES.push('Whiskers', 'Zoe', 'Vy', 'Max');
const talesOf = (topic, grade) => TALES.filter((t) => t.topic === topic && t.g === bandOf(grade));
/** The answers that leave exactly one of the three people wrong. */
export const solve = (q) => q.opts.filter((w) => q.people.filter((p) => !p.is.includes(w)).length === 1);
/** Who is wrong if the answer is w: numbers of people. */
export const wrongIf = (q, w) => [0, 1, 2].filter((i) => !q.people[i].is.includes(w));
/** One question to three people. kind: 'not' (the third one says what it is not), 'set' (it is one of two), 'who' (about another person). fresh(ids, k). */
export function makeClue({ topic, kind = 'not', x = '', grade = 6, folk, fresh, rnd }) {
  const opts = Object.keys(TOPICS[topic].what), all = talesOf(topic, grade), one = (l) => lineBy(fresh(l.map((t) => t.id), 1)[0]);
  for (let tries = 0; tries < 80; tries++) {
    const good = x || pick(opts, rnd), bad = pick(opts.filter((o) => o !== good), rnd); let third;
    if (kind !== 'who') { const l = all.filter((t) => t.is.length > 1 && (kind === 'set') === (t.is.length === 2 && opts.length > 3) && t.is.includes(good) && !t.is.includes(bad)); if (!l.length) continue; third = one(l); }
    const says = [one(all.filter((t) => t.is === good)), one(all.filter((t) => t.is === bad))]; let list;
    if (third) list = mixed([...says.map((t, i) => ({ ...t, bad: i === 1 })), { ...third, bad: false }], rnd).map((t, i) => ({ look: folk[i][0], name: folk[i][1], id: t.id, en: t.en, mark: t.mark, is: t.is, bad: t.bad }));
    else { const order = mixed([0, 1, 2], rnd), m = lineBy(fresh(GOSSIP.filter((r) => r.g === bandOf(grade)).map((r) => r.id), 1)[0]), about = folk[order.indexOf(m.good ? 0 : 1)][1]; list = order.map((k, i) => (k < 2 ? { ...says[k], bad: k === 1 } : { id: m.id, en: m.en(about), mark: m.mark(about), is: m.good ? good : opts.filter((o) => o !== bad).join(''), bad: false })).map((t, i) => ({ look: folk[i][0], name: folk[i][1], id: t.id, en: t.en, mark: t.mark, is: t.is, bad: t.bad })); }
    const q = { kind: 'clue', topic, how: kind, ask: TOPICS[topic].ask, opts, people: list, right: good, other: bad, bad: list.findIndex((p) => p.bad) }, s = solve(q); if (s.length === 1 && s[0] === good) return q;
  }
  throw new Error(`no clue for ${topic} (${kind}, ${x})`);
}
/** The first try: two people agree nearly word for word. */
export const TRIAL_CLUE = () => ({ kind: 'clue', trial: true, topic: 'size', how: 'who', ask: TOPICS.size.ask, opts: ['s', 'b', 'u'], right: 'b', other: 's', bad: 1, people: [{ look: 'lily', name: 'Lily', id: '', en: 'He is as long as our boat.', mark: 'as long as our boat', is: 'b', bad: false }, { look: 'ben', name: 'Ben', id: '', en: 'He is as small as my shoe.', mark: 'as small as my shoe', is: 's', bad: true }, { look: 'grandpa', name: 'Grandpa', id: '', en: "No, Ben! He isn't small.", mark: "isn't small", is: 'bu', bad: false }] });
const join2 = (l) => (l.length > 2 ? 'all three of them' : `both ${l[0]} and ${l[1]}`);
/** Why the answer w cannot be right: it leaves two or three people wrong. It names them, not the answer. */
export function whyClue(q, w, grade = 6) { const l = wrongIf(q, w).map((i) => q.people[i].name); return { who: wrongIf(q, w), line: grade >= 8 ? `If that were true, ${join2(l)} would be wrong. Only one is!` : `Then ${l.length > 2 ? 'all three of them' : `${l[0]} and ${l[1]}`} are wrong. But only one of the three is!` }; }

// ---------------------------------------------------------------- the letter in the bottle: what he looks like, and what to do with him
/** f: { long, tail, whole }: long or short whiskers, the white spot on the tail or on the head, the back fin whole or broken. */
export const PORTRAITS = [
  { id: 'wla1', g: 'A', en: (f) => `He has ${f.long ? 'long' : 'short'} whiskers and a white spot on his ${f.tail ? 'tail' : 'head'}. ${f.whole ? "His back fin isn't broken." : 'His back fin is broken.'}` },
  { id: 'wla2', g: 'A', en: (f) => `His white spot is on his ${f.tail ? 'tail, not on his head' : 'head, not on his tail'}. His back fin is ${f.whole ? 'fine' : 'broken'}, and his whiskers are ${f.long ? 'long' : 'short'}.` },
  { id: 'wla3', g: 'A', en: (f) => `His whiskers aren't ${f.long ? 'short' : 'long'}. He has a ${f.whole ? 'perfect' : 'broken'} back fin and a white spot on his ${f.tail ? 'tail' : 'head'}.` },
  { id: 'wlb1', g: 'B', en: (f) => `You will know him by his ${f.long ? 'long' : 'short'} whiskers and the white spot on his ${f.tail ? 'tail' : 'head'}. There is ${f.whole ? 'nothing wrong with' : 'a piece missing from'} his back fin.` },
  { id: 'wlb2', g: 'B', en: (f) => `Unlike other old fish, he has ${f.long ? 'long' : 'short'} whiskers. His back fin ${f.whole ? 'has never been broken' : 'was broken in a storm'}, and the spot on his ${f.tail ? 'tail' : 'head'} is white.` },
  { id: 'wlb3', g: 'B', en: (f) => `There is a white spot on his ${f.tail ? 'tail, but none on his head' : 'head, but none on his tail'}. His whiskers are ${f.long ? 'anything but short' : 'anything but long'}, and his back fin is ${f.whole ? 'still whole' : 'no longer whole'}.` },
];
/** What can be done with him before he swims home. */
export const DEEDS = { hook: 'Take the hook out', food: 'Give him a snack', song: 'Sing to him', photo: 'Take a photo', once: 'Let him go at once', tank: 'Put him in the tank' };
/** The end of the letter. do: what it asks for; not: what it speaks against (it is among the four buttons). */
export const WISHES = [
  { id: 'wna1', g: 'A', do: 'hook', not: ['tank', 'once'], en: "Please don't put him in a tank. First, take my hook out of his lip. Then let him go.", mark: 'First, take my hook out' },
  { id: 'wna2', g: 'A', do: 'food', not: ['photo', 'song'], en: "Please don't take a photo. He hates that. Give him something to eat. Then let him go.", mark: 'Give him something to eat' },
  { id: 'wna3', g: 'A', do: 'song', not: ['food', 'photo'], en: "Please don't give him any food. He eats too much already! First some music, then let him go.", mark: 'First some music' },
  { id: 'wna4', g: 'A', do: 'once', not: ['photo', 'food'], en: "Please don't stop to take a photo or to feed him. He must be back in the deep water soon!", mark: "don't stop to take a photo or to feed him" },
  { id: 'wna5', g: 'A', do: 'photo', not: ['song', 'once'], en: "I would like a picture of him! Please don't sing: it makes him cry. Then let him go.", mark: 'I would like a picture of him' },
  { id: 'wnb1', g: 'B', do: 'hook', not: ['once', 'photo'], en: "Please don't let him go before you have helped him: there is still something sharp in his lip. It was mine. I'm sorry!", mark: 'still something sharp in his lip' },
  { id: 'wnb2', g: 'B', do: 'food', not: ['photo', 'song'], en: 'He would rather have a sardine than a song or a photo. Let him go when he has finished it.', mark: 'rather have a sardine' },
  { id: 'wnb3', g: 'B', do: 'song', not: ['food', 'photo'], en: 'He needs neither food nor photos. Unless he hears some music, he will never go home happy.', mark: 'Unless he hears some music' },
  { id: 'wnb4', g: 'B', do: 'once', not: ['hook', 'food'], en: 'He is neither hurt nor hungry, so there is nothing to wait for. The sooner he is home, the better.', mark: 'nothing to wait for' },
  { id: 'wnb5', g: 'B', do: 'photo', not: ['food', 'song'], en: "I wish I had a picture of him! Don't feed him, though: he eats far too much. Then let him go.", mark: 'I wish I had a picture of him' },
];
export const HELLO = { A: ['My name is B. and I am nine years old. Today I met Old Whiskers!', 'If you meet him one day:'], B: ['I am nine, and today I have met Old Whiskers. Nobody believes me!', 'If you ever meet him:'] };
/** The four fish with whiskers: he and three others, each of them different in one thing only. */
export function makeLine(f, rnd) { const l = mixed([f, ...['long', 'tail', 'whole'].map((k) => ({ ...f, [k]: !f[k] }))], rnd); return { fish: l, right: l.indexOf(f) }; }
/** What is wrong with the fish that was chosen: the thing to look at again, never what it should be. */
export function whyFish(f, x) { return `Look at his ${f.long !== x.long ? 'whiskers' : f.tail !== x.tail ? 'white spot' : 'back fin'} again. What does the letter say?`; }

// ---------------------------------------------------------------- the long friendly fight: when to pull and when to let go
/** What he does: j jumps, d dives, r rests, s turns round. */
export const MOVES = { j: ['jumps', 'jumped', 'jumping'], d: ['dives', 'dived', 'diving'], r: ['rests', 'rested', 'resting'], s: ['turns round', 'turned round', 'turning round'] };
const nth = (a, i, m) => a.slice(0, i + 1).filter((x) => x === m).length;
/** pull(a, i): should she pull while he makes move i of the list a? null: both are right (the moment in which it changes). */
export const FIGHTS = [
  { id: 'wga1', g: 'A', no: 1, en: 'Pull only when he rests.', mark: 'only when he rests', pull: (a, i) => a[i] === 'r' },
  { id: 'wga2', g: 'A', no: 1, en: 'Let go when he jumps. At all other times, pull!', mark: 'Let go when he jumps', pull: (a, i) => a[i] !== 'j' },
  { id: 'wga3', g: 'A', no: 1, en: "Don't pull when he dives. At all other times, pull!", mark: "Don't pull when he dives", pull: (a, i) => a[i] !== 'd' },
  { id: 'wga4', g: 'A', no: 2, en: "Don't pull when he jumps or turns round. At all other times, pull!", mark: "Don't pull when he jumps or turns round", pull: (a, i) => !'js'.includes(a[i]) },
  { id: 'wga5', g: 'A', no: 2, en: 'Pull when he rests or turns round. At all other times, let go!', mark: 'Pull when he rests or turns round', pull: (a, i) => 'rs'.includes(a[i]) },
  { id: 'wga6', g: 'A', no: 2, en: 'Pull only when he dives or rests.', mark: 'only when he dives or rests', pull: (a, i) => 'dr'.includes(a[i]) },
  { id: 'wga7', g: 'A', no: 3, en: 'Wait until he jumps. After that, pull and pull!', mark: 'Wait until he jumps', pull: (a, i) => (i === a.indexOf('j') ? null : i > a.indexOf('j')) },
  { id: 'wga8', g: 'A', no: 3, en: "Pull until he dives. After that, don't pull any more!", mark: 'Pull until he dives', pull: (a, i) => (i === a.indexOf('d') ? null : i < a.indexOf('d')) },
  { id: 'wga9', g: 'A', no: 3, en: 'Pull until he turns round. After that, let go!', mark: 'Pull until he turns round', pull: (a, i) => (i === a.indexOf('s') ? null : i < a.indexOf('s')) },
  { id: 'wga10', g: 'A', no: 4, en: "Don't pull before his second jump. After that, pull!", mark: 'before his second jump', pull: (a, i) => (a[i] === 'j' && nth(a, i, 'j') === 2 ? null : nth(a, i, 'j') >= 2) },
  { id: 'wga11', g: 'A', no: 4, en: 'Pull until he dives for the second time. Then let go!', mark: 'dives for the second time', pull: (a, i) => (a[i] === 'd' && nth(a, i, 'd') === 2 ? null : nth(a, i, 'd') < 2) },
  { id: 'wgb1', g: 'B', no: 1, en: 'Keep pulling unless he jumps.', mark: 'unless he jumps', pull: (a, i) => a[i] !== 'j' },
  { id: 'wgb2', g: 'B', no: 1, en: 'Let go whenever he dives. Otherwise, keep pulling.', mark: 'Let go whenever he dives', pull: (a, i) => a[i] !== 'd' },
  { id: 'wgb3', g: 'B', no: 1, en: 'Pull while he is resting, but at no other time.', mark: 'but at no other time', pull: (a, i) => a[i] === 'r' },
  { id: 'wgb4', g: 'B', no: 2, en: "Unless he is resting or turning round, don't pull.", mark: 'Unless he is resting or turning round', pull: (a, i) => 'rs'.includes(a[i]) },
  { id: 'wgb5', g: 'B', no: 2, en: 'You can pull all the time, except when he jumps or dives.', mark: 'except when he jumps or dives', pull: (a, i) => !'jd'.includes(a[i]) },
  { id: 'wgb6', g: 'B', no: 2, en: "Don't pull while he is jumping, or while he is turning round. Otherwise, keep pulling.", mark: 'while he is jumping, or while he is turning round', pull: (a, i) => !'js'.includes(a[i]) },
  { id: 'wgb7', g: 'B', no: 3, en: "Don't start to pull until he has jumped.", mark: 'until he has jumped', pull: (a, i) => (i === a.indexOf('j') ? null : i > a.indexOf('j')) },
  { id: 'wgb8', g: 'B', no: 3, en: "Keep pulling until he dives. From then on, don't pull at all.", mark: 'From then on', pull: (a, i) => (i === a.indexOf('d') ? null : i < a.indexOf('d')) },
  { id: 'wgb9', g: 'B', no: 3, en: 'Once he has turned round, you can pull all the time, but not before that.', mark: 'Once he has turned round', pull: (a, i) => (i === a.indexOf('s') ? null : i > a.indexOf('s')) },
  { id: 'wgb10', g: 'B', no: 4, en: "Don't pull until he has jumped twice. Then never stop pulling!", mark: 'until he has jumped twice', pull: (a, i) => (a[i] === 'j' && nth(a, i, 'j') === 2 ? null : nth(a, i, 'j') >= 2) },
  { id: 'wgb11', g: 'B', no: 4, en: 'Keep pulling until he dives for the second time. Then let go for good.', mark: 'dives for the second time', pull: (a, i) => (a[i] === 'd' && nth(a, i, 'd') === 2 ? null : nth(a, i, 'd') < 2) },
  { id: 'wgb12', g: 'B', no: 4, en: 'As soon as he jumps, let go, and wait until he rests. Then pull again. Start pulling now!', mark: 'wait until he rests', fair: (a) => { const j = a.indexOf('j'), r = a.indexOf('r', j); return j > 0 && r > j && a.indexOf('j', r) < 0; }, pull: (a, i) => { let on = true; for (let k = 0; k <= i; k++) { if (a[k] === 'j') on = false; if (a[k] === 'r') on = true; } return on; } },
];
const LINES = new Map([...TALES, ...GOSSIP, ...PORTRAITS, ...WISHES, ...FIGHTS].map((x) => [x.id, x])), lineBy = (id) => LINES.get(id); export { lineBy as taleOf };
export const BEATS = 5;
/** How many of the moves were answered in the wrong way. did: for every move whether she pulled. */
export const slips = (f, a, did) => a.map((m, i) => i).filter((i) => { const w = f.pull(a, i); return w !== null && w !== did[i]; });
/** One wrong move is forgiven. */
export const roundOk = (f, a, did) => slips(f, a, did).length <= 1;
/** Five moves for a sentence: always pulling, never pulling and doing the opposite all fail, and so does pulling only while he rests (unless that is what it says). */
export function makeFight(id, rnd = Math.random) {
  const f = lineBy(id), said = Object.keys(MOVES).filter((m) => MOVES[m].some((w) => f.en.includes(w)) || (m === 'j' && f.en.includes('jump')));
  for (let k = 0; k < 900; k++) {
    const a = []; while (a.length < BEATS) { const m = pick('jdrs'.split('').filter((x) => x !== a[a.length - 1]), rnd); a.push(m); } if (said.some((m) => !a.includes(m)) || new Set(a).size < 3 || (f.fair && !f.fair(a))) continue; const want = a.map((_, i) => f.pull(a, i));
    if (want.filter((w) => w === true).length < 2 || want.filter((w) => w === false).length < 2) continue; const rest = a.map((m) => m === 'r'), same = want.every((w, i) => w === null || w === rest[i]); if (!same && slips(f, a, rest).length < 2) continue; if (!same || f.no === 1) return { kind: 'fight', id, f, en: f.en, mark: f.mark, moves: a, want };
  }
  throw new Error('no fight for ' + id);
}
/** The very first round: only two different things happen. It must be all right (there are only three moves), and it comes back once if it was not. */
export const TRIAL_FIGHT = () => { const f = { id: '', no: 0, en: 'Pull when he rests. Let go when he jumps.', mark: 'Pull when he rests. Let go when he jumps', pull: (a, i) => a[i] === 'r' }, moves = ['r', 'j', 'r']; return { kind: 'fight', trial: true, id: '', f, en: f.en, mark: f.mark, moves, want: moves.map((_, i) => f.pull(moves, i)) }; };
/** What happened at the first wrong move. */
export function whyFight(q, did) { const i = slips(q.f, q.moves, did)[0], m = MOVES[q.moves[i]], n = nth(q.moves, i, q.moves[i]), late = q.moves.filter((x) => x === q.moves[i]).length > 1 && q.f.no > 2; return { i, line: did[i] ? `You pulled when he ${m[1]}${late ? ` for the ${n > 2 ? 'third' : n > 1 ? 'second' : 'first'} time` : ''}. Look at the words again.` : `You didn't pull when he ${m[1]}${late ? ` for the ${n > 2 ? 'third' : n > 1 ? 'second' : 'first'} time` : ''}. Look at the words again.` }; }

// ---------------------------------------------------------------- what he gives back, and what is true about fish like him
/** One of them in every visit in which he trusts the child; a new one as long as there are new ones. say: what Barney says. fact: true facts about sturgeon. */
export const GIFTS = [
  { id: 'whistle', en: 'an old whistle', vi: 'cái còi cũ', say: 'My old whistle! I lost it when I was nine.', fact: 'A sturgeon finds its food with the four whiskers under its nose.' },
  { id: 'key', en: 'an old key', vi: 'chiếc chìa khoá cũ', say: 'The key to my first boat! I looked for it for years.', fact: 'Some sturgeon live for more than a hundred years.' },
  { id: 'watch', en: "a sailor's watch", vi: 'đồng hồ của thuỷ thủ', say: "My father's watch! It fell into the sea when I was a boy.", fact: 'There were already sturgeon at the time of the dinosaurs.' },
  { id: 'medal', en: 'a swimming medal', vi: 'huy chương bơi lội', say: 'My swimming medal! I thought it was gone.', fact: 'A sturgeon can jump right out of the water.' },
  { id: 'coin', en: 'a gold coin', vi: 'đồng tiền vàng', say: 'A gold coin! It must come from a very old ship.', fact: 'An adult sturgeon has no teeth at all.' },
  { id: 'gem', en: 'a blue stone', vi: 'viên đá xanh', say: "The stone from my grandmother's ring! She lost it on this beach.", fact: 'The biggest sturgeon are longer than a car.' },
];
export const giftFor = (have, rnd = Math.random) => { const l = GIFTS.filter((x) => !have.includes(x.id)); return pick(l.length ? l : GIFTS, rnd); };
export const TRUE_STORY = { A: 'I was the boy with the letter. He still remembers me!', B: 'I was the boy who wrote that letter. He has never forgotten me!' };

/** Everything of one visit. fresh(ids, k): the newest k of these ids. */
export function makeHunt({ grade = 6, fresh, rnd = Math.random }) {
  const g = bandOf(grade), folk = mixed(PEOPLE, rnd), kinds = mixed(['not', 'set', 'who'], rnd), used = new Set(), pull = (ids, k) => { const l = fresh(ids.filter((id) => !used.has(id)), k); const out = l.length ? l : fresh(ids, k); out.forEach((id) => used.add(id)); return out; };
  const fear = pick('lrcu'.split(''), rnd), clue = (topic, kind, i, x = '') => makeClue({ topic, kind, x, grade, folk: folk.slice(i * 3, i * 3 + 3), fresh: pull, rnd }), clues = [clue('place', 'not', 0), clue('food', kinds[0], 1), clue('time', kinds[1], 2, fear === 'l' ? pick(['e', 'n'], rnd) : ''), clue('fear', kinds[2], 3, fear)];
  const f = { long: rnd() < 0.5, tail: rnd() < 0.5, whole: rnd() < 0.5 }, face = lineBy(pull(PORTRAITS.filter((p) => p.g === g).map((p) => p.id), 1)[0]), wish = lineBy(pull(WISHES.filter((p) => p.g === g).map((p) => p.id), 1)[0]), line = makeLine(f, rnd);
  const fights = [1, 2, 3, 4].map((no) => makeFight(pull(FIGHTS.filter((x) => x.g === g && x.no === no).map((x) => x.id), 1)[0], rnd)), other = [...wish.not, ...(wish.not.includes('tank') ? mixed(['food', 'photo', 'song'], rnd).slice(0, 1) : ['tank'])];
  return { clues, look: { kind: 'line', id: face.id, f, en: face.en(f), ...line }, fights, deed: { kind: 'deed', id: wish.id, en: wish.en, mark: wish.mark, opts: mixed([wish.do, ...other], rnd), right: wish.do }, letter: [HELLO[g][0], face.en(f), HELLO[g][1]] };
}
export const DEED_WHY = { A: 'Read the letter again. What does it ask for?', B: 'That is not what the letter asks for. Read it once more.' };

/** For tests/deep_print.mjs: orders as a person would solve them, and the answer apart. */
export function sample(level, grade, rnd) {
  if (level === 4) return sampleHunt(grade, rnd);
  const ids = level === 1 ? [...poolOf('name', grade).slice(0, 3), ...poolOf('single', grade), ...poolOf('pair', grade)] : level === 2 ? poolOf('pair', grade) : own(RULES, grade).flatMap((r) => [r.id, r.id]), where = ['near the surface', 'among the rocks', 'on the sand'];
  return ids.map((id, i) => {
    const keep = canKeep(id) && i % 2 === 0, seconds = own([null, PLACES, FOODS, SIZES][level], grade), q = makeOrder({ level, grade, id, keep, second: seconds[i % seconds.length].id, rnd }), show = where.map((w, z) => `${w}: ${q.animals.filter((a) => a.z === z).map((a) => nameOf(a.sp) + (level === 3 && a.len ? ` ${a.len} cm${a.tag ? ' with a yellow tag' : ''}` : '')).join(', ')}`).join(' | ');
    return { id, ask: `${show}\n   ${q.text}${level === 2 ? '\n   bait: ' + BAITS.join(' / ') : ''}\n   keep it or set it free?`, answer: `${nameOf(q.animals[q.a].sp)}${level === 3 ? ` ${q.len} cm` : ''}, ${where[q.z]}${level === 2 ? ', bait: ' + q.bait : ''}, ${keep ? 'keep it' : 'set it free'}` };
  });
}
/** Level 4 for a reader without the answers. */
function sampleHunt(grade, rnd) {
  const fresh = (ids, k) => mixed(ids, rnd).slice(0, k), h = makeHunt({ grade, fresh, rnd }), out = [], say = (f) => `${f.long ? 'long' : 'short'} whiskers, white spot on the ${f.tail ? 'tail' : 'head'}, back fin ${f.whole ? 'whole' : 'broken'}`, word = { j: 'jumps', d: 'dives', r: 'rests', s: 'turns round' };
  for (const q of h.clues) out.push({ id: q.topic, ask: `${q.ask}\n${q.people.map((p) => `   ${p.name}: "${p.en}"`).join('\n')}\n   answers: ${q.opts.map((o) => TOPICS[q.topic].what[o][0]).join(' / ')}. Who is wrong?`, answer: `${TOPICS[q.topic].what[q.right][0]} (${q.people[q.bad].name} is wrong)` });
  out.push({ id: h.look.id, ask: `The letter: "${h.look.en}" Which fish is he?\n${h.look.fish.map((f, i) => `   ${i + 1}. ${say(f)}`).join('\n')}`, answer: String(h.look.right + 1) });
  for (const q of h.fights) out.push({ id: q.id, ask: `"${q.en}"\n   He ${q.moves.map((m) => word[m]).join(', ')}. When do you pull?`, answer: q.moves.map((m, i) => `${word[m]}: ${q.want[i] === null ? 'either' : q.want[i] ? 'PULL' : 'let go'}`).join(', ') });
  out.push({ id: h.deed.id, ask: `The letter: "${h.deed.en}" What do you do?\n   ${h.deed.opts.map((o) => DEEDS[o]).join(' / ')}`, answer: DEEDS[h.deed.right] }); return out;
}
