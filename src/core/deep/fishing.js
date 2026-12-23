// (22/12, turn 143) Catch of the Day, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.20), levels 1-3. Pure rules and sentences; the board is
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
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Bác Barney gạch chân những chữ quan trọng, và con vật đợi bên lưỡi câu lâu hơn. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const NAMES = ['Barney'];
export const WORDS = "mussel:con vẹm (hai mảnh vỏ)|mussels:những con vẹm|claw:cái càng|claws:những cái càng|stripes:các sọc, vằn|striped:có sọc vằn|spikes:các gai nhọn|fins:các vây cá|sideways:đi ngang|flippers:chân chèo (của rùa biển)|surface:mặt nước|sandy:có cát|bait:mồi câu|bite:cắn; cắn câu|rod:cần câu|quarter:một phần tư|measure:đo|measures:đo; dài (bao nhiêu)|tag:thẻ đánh dấu|sting:chích, đốt|stinging:gây rát, chích được|anemone:hải quỳ|anemones:những con hải quỳ|brain:bộ não|stomach:dạ dày|unlike:khác với, không giống|sunlight:ánh nắng|loose:lỏng, chùng|tight:căng, chặt|sauce:nước chấm; nước mắm|male:con đực|female:con cái|born:được sinh ra|jellyfish:con sứa|seahorse:con cá ngựa|starfish:con sao biển|pufferfish:con cá nóc|clownfish:con cá hề|swordfish:con cá kiếm|mackerel:con cá thu|sardine:con cá mòi|sardines:những con cá mòi|anchovy:con cá cơm|anchovies:những con cá cơm|salmon:con cá hồi|tuna:con cá ngừ|bass:cá vược (sea bass)|lobster:con tôm hùm|lobsters:những con tôm hùm|shrimp:con tôm|shrimps:những con tôm|squid:con mực ống|octopus:con bạch tuộc|crab:con cua|crabs:những con cua|turtle:con rùa|turtles:những con rùa|spotted:có đốm|body:thân mình|large:lớn|tentacles:những xúc tu|backwards:giật lùi, về phía sau|ink:mực (chất lỏng đen)|umbrella:cái ô|hook:lưỡi câu|dinosaurs:khủng long|waterfalls:những thác nước|poisonous:có độc|seaweed:rong biển|centimetres:xăng-ti-mét|metre:mét|metres:mét|tank:bể nuôi|rubbish:rác|deeper:sâu hơn|scared:sợ hãi|enormous:khổng lồ|bigger:to hơn|smaller:nhỏ hơn|shorter:ngắn hơn; thấp hơn|longer:dài hơn|shorter:ngắn hơn|longest:dài nhất|shortest:ngắn nhất|biggest:to nhất|smallest:nhỏ nhất|lonely:cô đơn";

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

/** For tests/deep_print.mjs: orders as a person would solve them, and the answer apart. */
export function sample(level, grade, rnd) {
  const ids = level === 1 ? [...poolOf('name', grade).slice(0, 3), ...poolOf('single', grade), ...poolOf('pair', grade)] : level === 2 ? poolOf('pair', grade) : own(RULES, grade).flatMap((r) => [r.id, r.id]), where = ['near the surface', 'among the rocks', 'on the sand'];
  return ids.map((id, i) => {
    const keep = canKeep(id) && i % 2 === 0, seconds = own([null, PLACES, FOODS, SIZES][level], grade), q = makeOrder({ level, grade, id, keep, second: seconds[i % seconds.length].id, rnd }), show = where.map((w, z) => `${w}: ${q.animals.filter((a) => a.z === z).map((a) => nameOf(a.sp) + (level === 3 && a.len ? ` ${a.len} cm${a.tag ? ' with a yellow tag' : ''}` : '')).join(', ')}`).join(' | ');
    return { id, ask: `${show}\n   ${q.text}${level === 2 ? '\n   bait: ' + BAITS.join(' / ') : ''}\n   keep it or set it free?`, answer: `${nameOf(q.animals[q.a].sp)}${level === 3 ? ` ${q.len} cm` : ''}, ${where[q.z]}${level === 2 ? ', bait: ' + q.bait : ''}, ${keep ? 'keep it' : 'set it free'}` };
  });
}
