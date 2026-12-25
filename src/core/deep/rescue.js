// (22/12, turn 142) Rescue Run, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.6), levels 1-6. Pure rules and sentences; the board is
// ui/deep/rescue.js. Pattern: core/deep/shroom.js. Do not import explain.js or tasks.js here (they read this file).
//
// A visit has three missions with 1, 2 and 3 groups of people (6 groups, 5 for the prize). A mission: a WARNING says where the shelter is (three
// flags on the map); RADIO messages say where the groups are; then the child DRIVES on a map of 4 x 3 places, one road = one move. Nobody can be
// seen on the map: at a place she honks, and a mission has only as many honks as groups (one spare for the whole visit), so driving round and
// honking everywhere saves nobody. The danger takes one more place every STEP moves and shows its next places with the moves that are left.
// Nothing runs by a clock: a move is time. Who is not reached in time flies away with a helicopter: nobody is ever hurt.
// THE LURE RULE: a message names a second place, or it does not name the right place at all ("just north of the mill"), so finding a place name in
// it is not enough. The solver keeps only towns where everybody can be saved although some moves are lost; in the last mission "always the nearest
// group first" loses somebody. Levels 4-6 stand below the drive of the first three: WHOSE (4, lost animals), NEEDS (5, the right helper first),
// THE LONG NIGHT (6, one map for the whole visit, two dangers, a new shelter in the middle).

export const TITLE = 'Rescue Run', COLS = 4, ROWS = 3, N = COLS * ROWS, MISSIONS = 3, GROUPS = 6, NEED = 5, SEATS = 2, STEP = 3, SKILL_EXTRA = 4;
export const LEVELS = [
  { en: 'Where are they?', vi: 'Họ đang ở đâu?', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một lời nhắn nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 4 lượt',
    idea: { en: 'They say "just north of the mill". So they are not at the mill!', vi: '"Just north of the mill": họ ở chỗ ngay phía bắc cối xay, không phải ở cối xay.' } },
  { en: 'Not there any more', vi: 'Không còn ở đó nữa', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một lời nhắn nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 4 lượt',
    idea: { en: 'People walk away. Where were they this morning? Where are they now?', vi: 'Người ta đi chỗ khác rồi: "were" là lúc nãy, "are" là bây giờ. Cũng có người vẫn ở yên!' } },
  { en: 'Broken roads', vi: 'Đường bị hỏng', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một lời nhắn nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 4 lượt',
    idea: { en: 'Your map is old. Listen to the radio: which road is closed today?', vi: 'Bản đồ của con là bản cũ. Nghe đài xem hôm nay đường nào không đi được.' } },
  { en: 'Whose is it?', vi: 'Con này của nhà ai?', goal: 'Đưa 5 trên 6 con vật về đúng nhà', clean: 'Không đưa nhầm con vật nào', skill: 'Về đủ 6 con, đi thừa không quá 2 lượt',
    idea: { en: 'The people are safe, but their animals are lost. Whose is this dog: theirs or ours?', vi: 'Con nào của nhà ai? Đọc lời nhắn rồi chở thú cưng về đúng nhà.' } },
  { en: 'Who comes first?', vi: 'Đón ai trước?', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không nhầm người giúp hay chỗ trú ẩn', skill: 'Cứu cả 6 nhóm, đi thừa không quá 2 lượt',
    idea: { en: 'The door is locked! Fetch the guard with the key before you drive to them.', vi: 'Họ đang bị kẹt! Đọc xem phải đón ai TRƯỚC rồi mới tới chỗ họ.' } },
  { en: 'The great eruption', vi: 'Đêm núi lửa thức giấc', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một tin nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 2 lượt',
    idea: { en: 'One long night, two dangers! When the wind changes, the safe place changes too.', vi: 'Gió đổi chiều thì chỗ an toàn cũng đổi: nhớ nghe tin mới nhé!' } },
];
export const HELPER = { en: 'I will underline the important words and give you one more honk.', vi: 'Cô Mira gạch chân những chữ quan trọng và cho thêm một lần bóp còi. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'honk:bóp còi; tiếng còi xe|honks:lần bóp còi|siren:còi báo động|alarm:chuông báo động|gather:tập trung lại|temperature:nhiệt độ|helicopter:máy bay trực thăng|damaged:bị hư hỏng|actually:thật ra|campers:những người cắm trại|rescue:cứu, giải cứu|mission:nhiệm vụ|useless:vô dụng, không có tác dụng|erupt:phun trào|erupted:đã phun trào|lava:dung nham|shelter:chỗ trú ẩn|upstairs:lên tầng trên|cliff:vách đá|landslide:vụ sạt lở đất|mended:đã sửa xong|repaired:đã sửa xong|blocked:bị chặn|blocking:đang chặn, đang chắn|cracks:những vết nứt|mill:cối xay gió|lighthouse:ngọn hải đăng|north:hướng bắc (phía trên bản đồ)|south:hướng nam (phía dưới bản đồ)|east:hướng đông (bên phải bản đồ)|west:hướng tây (bên trái bản đồ)|stop:chặng, điểm dừng; dừng lại|stops:chặng, điểm dừng|firefighter:lính cứu hoả|mechanic:thợ sửa xe|nurse:y tá|guard:bác bảo vệ|medicine:thuốc|ladder:cái thang|tools:đồ nghề|tyre:lốp xe|flat:phẳng; (lốp) xẹp|eruption:trận phun trào|fetch:đi đón, đi lấy|puppy:chó con|whose:của ai|ours:của chúng tôi|theirs:của họ|hers:của cô ấy, của bà ấy|his:của anh ấy, của ông ấy|mine:của tôi|belongs:thuộc về|neither:không cái nào (neither … nor: không … cũng không)|unless:trừ khi, nếu không|until:cho tới khi|ash:tro núi lửa|bow:cái nơ|scarf:khăn quàng|wears:đeo, mặc|wearing:đang đeo, đang mặc|lonely:cô đơn|nobody:không ai|fever:cơn sốt|roof:mái nhà|locked:bị khoá|lock:khoá|unlocked:đã mở khoá|instead:thay vào đó|avoid:tránh xa';
export const NAMES = [];

// ---------------------------------------------------------------- the places
/** id: [the name, with its small word, Vietnamese]. */
export const PLACES = {
  farm: ['the farm', 'at the farm', 'nông trại'], mill: ['the mill', 'at the mill', 'cối xay gió'], camp: ['the camp', 'at the camp', 'khu cắm trại'], lake: ['the lake', 'by the lake', 'cái hồ'], forest: ['the forest', 'in the forest', 'khu rừng'],
  school: ['the school', 'at the school', 'trường học'], castle: ['the castle', 'in the castle', 'lâu đài'], cave: ['the cave', 'in the cave', 'hang động'], hill: ['the hill', 'on the hill', 'ngọn đồi'], beach: ['the beach', 'on the beach', 'bãi biển'],
  harbour: ['the harbour', 'at the harbour', 'bến cảng'], market: ['the market', 'at the market', 'chợ'], library: ['the library', 'in the library', 'thư viện'], station: ['the station', 'at the station', 'nhà ga'], park: ['the park', 'in the park', 'công viên'],
  lighthouse: ['the lighthouse', 'at the lighthouse', 'ngọn hải đăng'], field: ['the field', 'in the field', 'cánh đồng'],
};
export const the = (id) => PLACES[id][0], at = (id) => PLACES[id][1];
export const DIRS = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
const BACK = { north: 'south', south: 'north', east: 'west', west: 'east' };
/** The place n stops in a direction, -1 when the map ends before. North is up. */
export function stepTo(i, dir, n = 1) { const x = i % COLS + DIRS[dir][0] * n, y = Math.floor(i / COLS) + DIRS[dir][1] * n; return x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : y * COLS + x; }
export const edge = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const EDGES = Array.from({ length: N }, (_, i) => [stepTo(i, 'east'), stepTo(i, 'south')].filter((j) => j >= 0).map((j) => [i, j])).flat(), NEAR = Array.from({ length: N }, (_, i) => Object.keys(DIRS).map((d) => stepTo(i, d)).filter((j) => j >= 0));
export const dirOf = (a, b) => Object.keys(DIRS).find((d) => stepTo(a, d) === b) || '';

// ---------------------------------------------------------------- small helpers
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length], up = (s) => s[0].toUpperCase() + s.slice(1);
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** The places a text names, in the order of the text. */
export const named = (text) => { const low = text.toLowerCase(), out = []; for (const id of Object.keys(PLACES)) { const m = new RegExp(`\\bthe ${id}\\b`).exec(low); if (m) out.push([m.index, id]); } return out.sort((a, b) => a[0] - b[0]).map((x) => x[1]); };

// ---------------------------------------------------------------- the warnings
// to: the shelter. no: two places a child could take; the danger starts at the first one. scene: the picture of the old game (ui/art/rescue.js).
// They follow the usual safety advice: high ground from a flood or a wave, thick walls in a storm, open ground after an earthquake, water from a
// fire, out of the way of a landslide. why: [what is wrong with that place, the words of the warning that say so].
export const WARNINGS = [
  { id: 'lava', scene: 'hill', thing: 'the lava', to: 'hill', no: ['lake', 'cave'],
    A: ['The volcano is erupting! The lava is running down to the lake. Do not hide in the cave: the air is bad there. Take everyone up the hill.', { lake: ['The lava is running to the lake!', 'running down to the lake'], cave: ['The air in the cave is bad!', 'Do not hide in the cave'] }],
    B: ['The volcano has started to erupt, and the lava is flowing towards the lake. The cave can fill with dangerous gas, so take everyone up the hill and wait there.', { lake: ['The lava is flowing towards the lake!', 'flowing towards the lake'], cave: ['There can be dangerous gas in the cave!', 'The cave can fill with dangerous gas'] }] },
  { id: 'storm', scene: 'shelter', thing: 'the storm', to: 'castle', no: ['camp', 'lighthouse'],
    A: ['A big storm is coming! A tent cannot stop the wind, so nobody can stay at the camp. The lighthouse is too tall. Go to the castle: its walls are strong.', { camp: ['A tent cannot stop the wind!', 'nobody can stay at the camp'], lighthouse: ['The lighthouse is too tall in a storm!', 'The lighthouse is too tall'] }],
    B: ['A violent storm will hit us tonight. Tents are useless in such a wind, and the lighthouse will be hit first. Leave the camp and wait behind the thick walls of the castle.', { camp: ['Tents are useless in a storm!', 'Leave the camp'], lighthouse: ['The wind will hit the lighthouse first!', 'the lighthouse will be hit first'] }] },
  { id: 'flood', scene: 'roof', thing: 'the water', to: 'school', no: ['harbour', 'field'],
    A: ['The water is rising fast! The harbour is under water now, and the field will be next. Take everyone to the school and go upstairs.', { harbour: ['The harbour is under water!', 'The harbour is under water now'], field: ['The water will be in the field soon!', 'the field will be next'] }],
    B: ['It has rained for three days, and the river has already flooded the harbour. The field is lower than the rest of the valley, so everyone should gather upstairs in the school.', { harbour: ['The river has flooded the harbour!', 'already flooded the harbour'], field: ['The field is too low!', 'The field is lower'] }] },
  { id: 'quake', scene: 'table', thing: 'the cracks', many: true, to: 'field', no: ['castle', 'library'],
    A: ['The ground has stopped shaking, but the old castle could still fall down. Do not go back into the library. Take everyone to the field, away from the buildings.', { castle: ['The castle could fall down!', 'castle could still fall down'], library: ['It is not safe inside the library!', 'Do not go back into the library'] }],
    B: ['The earthquake is over, but there may be another one. Keep away from tall buildings such as the castle and the library, and gather everyone in the field.', { castle: ['A tall building is dangerous now!', 'Keep away from tall buildings such as the castle'], library: ['A tall building is dangerous now!', 'Keep away from tall buildings'] }] },
  { id: 'fire', scene: 'lake', thing: 'the fire', to: 'lake', no: ['forest', 'camp'],
    A: ['There is a fire in the forest! The wind is blowing it to the camp. Take everyone to the lake: fire cannot cross the water.', { forest: ['The forest is burning!', 'There is a fire in the forest'], camp: ['The wind is blowing the fire to the camp!', 'blowing it to the camp'] }],
    B: ['The forest has been burning since noon, and the wind is carrying the fire towards the camp. The safest place is by the lake, because fire cannot cross the water.', { forest: ['The forest is burning!', 'The forest has been burning'], camp: ['The wind is carrying the fire there!', 'towards the camp'] }] },
  { id: 'rocks', scene: 'road', thing: 'the rocks', many: true, to: 'station', no: ['cave', 'mill'],
    A: ['Rocks are falling from the mountain! The cave and the mill are too close to it. Take everyone to the station, far away from the mountain.', { cave: ['The cave is too close to the mountain!', 'The cave and the mill are too close'], mill: ['The mill is too close to the mountain!', 'the mill are too close'] }],
    B: ['A landslide is coming down the mountain. The cave and the mill lie right below it, so bring everyone to the station on the other side of the valley.', { cave: ['The cave lies right below the mountain!', 'The cave and the mill lie right below it'], mill: ['The mill lies right below the mountain!', 'the mill lie right below it'] }] },
  { id: 'wave', scene: 'tower', thing: 'the sea', to: 'lighthouse', no: ['beach', 'harbour'],
    A: ['A giant wave is coming! Leave the beach now, and do not stop at the harbour to look. Drive up to the lighthouse: it stands on a high cliff.', { beach: ['The wave is coming to the beach!', 'Leave the beach now'], harbour: ['The harbour is next to the sea!', 'do not stop at the harbour'] }],
    B: ['An earthquake under the sea has made a giant wave. The beach and the harbour will be under water in a few minutes. Everyone must go up to the lighthouse on the high cliff.', { beach: ['The beach will be under water!', 'The beach and the harbour will be under water'], harbour: ['The harbour will be under water!', 'the harbour will be under water'] }] },
  { id: 'snow', scene: 'hut', thing: 'the snow', to: 'library', no: ['park', 'camp'],
    A: ['A snowstorm is coming! It is too cold to wait in the park or to sleep at the camp. Take everyone to the library: it is warm in there.', { park: ['It is too cold in the park!', 'too cold to wait in the park'], camp: ['It is too cold to sleep in a tent!', 'to sleep at the camp'] }],
    B: ['A snowstorm has started, and the temperature is falling quickly. Nobody should wait in the park or spend the night at the camp. The library is open and warm, so meet there.', { park: ['It is too cold in the park!', 'Nobody should wait in the park'], camp: ['A night in a tent is too cold!', 'spend the night at the camp'] }] },
];
export const warning = (id) => WARNINGS.find((w) => w.id === id), warnText = (w, grade) => (grade >= 8 ? w.B : w.A)[0];
/** Why a place is not the shelter: { line, mark }. */
export const warnWhy = (w, grade, id) => { const [line, mark] = (grade >= 8 ? w.B : w.A)[1][id]; return { line, mark }; };
const Thing = (w) => up(w.thing);

// ---------------------------------------------------------------- the messages
// A frame makes a message for a group at place p. m: { p (its id), q, r (two other places), dir, ref (the place a direction starts from), a, b (the
// neighbours it lies between) }. need: what the map must offer: 'q', 'qr', 'by' (one stop from ref), 'by2' (two stops), 'mid'. rel: the right place
// is not named. stay: they are still where they were. why: [words] or [words, 'q']: these words exclude q (or r); the last one says where they are.
const F = (id, level, bands, need, text, ...why) => ({ id, level, bands, need, rel: need[0] === 'b' || need === 'mid', stay: / stay$/.test(id), text, why });
export const FRAMES = [
  F('a1', 1, 'AB', 'q', (m) => `Don't look for us ${at(m.q)}. We are ${at(m.p)}!`, [(m) => `Don't look for us ${at(m.q)}`, 'q'], [(m) => `We are ${at(m.p)}`]),
  F('a2', 1, 'A', 'q', (m) => `My brother says that we are ${at(m.q)}, but he is wrong. This is ${the(m.p)}!`, [() => 'he is wrong', 'q'], [(m) => `This is ${the(m.p)}`]),
  F('a3', 1, 'A', 'q', (m) => `We are ${at(m.p)}. It is too busy for us ${at(m.q)}.`, [() => 'It is too busy for us', 'q'], [(m) => `We are ${at(m.p)}`]),
  F('a4', 1, 'AB', 'q', (m) => `Everybody else is ${at(m.q)}, but the two of us are ${at(m.p)}.`, [() => 'Everybody else', 'q'], [(m) => `the two of us are ${at(m.p)}`]),
  F('a5', 1, 'A', 'q', (m) => `We are ${at(m.p)}, not ${at(m.q)}. Please come soon!`, [(m) => `not ${at(m.q)}`, 'q'], [(m) => `We are ${at(m.p)}`]),
  F('a6', 1, 'AB', 'by', (m) => `We are just ${m.dir} of ${the(m.ref)}.`, [(m) => `just ${m.dir} of ${the(m.ref)}`]),
  F('a7', 1, 'AB', 'mid', (m) => `We are between ${the(m.a)} and ${the(m.b)}.`, [(m) => `between ${the(m.a)} and ${the(m.b)}`]),
  F('a8', 1, 'AB', 'by2', (m) => `Start at ${the(m.ref)} and go two stops ${m.dir}. We are waiting there!`, [(m) => `two stops ${m.dir}`]),
  F('a9', 1, 'AB', 'by', (m) => `${up(the(m.ref))} is just ${BACK[m.dir]} of us.`, [(m) => `is just ${BACK[m.dir]} of us`]),
  F('a10', 1, 'A', 'by', (m) => `Drive to ${the(m.ref)} first, then go one more stop ${m.dir}.`, [(m) => `one more stop ${m.dir}`]),
  F('b1', 1, 'B', 'q', (m) => `We thought that this was ${the(m.q)}, but the sign says it is ${the(m.p)}.`, [() => 'We thought', 'q'], [(m) => `the sign says it is ${the(m.p)}`]),
  F('b2', 1, 'B', 'by', (m) => `If you drive one stop ${m.dir} from ${the(m.ref)}, you will find us.`, [(m) => `one stop ${m.dir} from ${the(m.ref)}`]),
  F('b3', 1, 'B', 'qr', (m) => `We aren't ${at(m.q)} or ${at(m.r)}. We are waiting for you ${at(m.p)}.`, [(m) => `We aren't ${at(m.q)} or ${at(m.r)}`, 'q'], [(m) => `waiting for you ${at(m.p)}`]),
  F('b4', 1, 'B', 'qr', (m) => `Although we can see ${the(m.q)} and ${the(m.r)} from here, we are actually ${at(m.p)}.`, [() => 'we can see', 'q'], [(m) => `we are actually ${at(m.p)}`]),
  // level 2: they were there, and where are they now?
  F('p1', 2, 'A', 'q', (m) => `We were ${at(m.q)} this morning, but now we are ${at(m.p)}.`, [(m) => `were ${at(m.q)} this morning`, 'q'], [(m) => `now we are ${at(m.p)}`]),
  F('p2 stay', 2, 'A', 'q', (m) => `We were ${at(m.p)} this morning, and we are still here. We did not walk to ${the(m.q)}.`, [() => 'We did not walk', 'q'], [() => 'we are still here']),
  F('p3', 2, 'AB', 'q', (m) => `We left ${the(m.q)} at ten o'clock and walked to ${the(m.p)}. Now we are too tired to go on.`, [(m) => `We left ${the(m.q)}`, 'q'], [(m) => `walked to ${the(m.p)}`]),
  F('p4', 2, 'A', 'qr', (m) => `First we went to ${the(m.q)}, then to ${the(m.r)}. Now we are ${at(m.p)}.`, [() => 'First we went', 'q'], [(m) => `Now we are ${at(m.p)}`]),
  F('p5', 2, 'A', 'by', (m) => `We were ${at(m.ref)} an hour ago. Then we walked one stop ${m.dir}.`, [(m) => `Then we walked one stop ${m.dir}`]),
  F('p6 stay', 2, 'A', 'q', (m) => `We are going to visit ${the(m.q)} tomorrow. Today we are still ${at(m.p)}.`, [() => 'tomorrow', 'q'], [(m) => `Today we are still ${at(m.p)}`]),
  F('p7', 2, 'A', 'q', (m) => `We are ${at(m.p)} now. We didn't stay ${at(m.q)}, because it was too cold there.`, [() => "We didn't stay", 'q'], [(m) => `We are ${at(m.p)} now`]),
  F('p8 stay', 2, 'A', 'q', (m) => `Our friends ran to ${the(m.q)}, but we stayed ${at(m.p)}.`, [() => 'Our friends', 'q'], [(m) => `we stayed ${at(m.p)}`]),
  F('p9', 2, 'AB', 'by2', (m) => `We started ${at(m.ref)} and walked two stops ${m.dir}. We are still there.`, [(m) => `walked two stops ${m.dir}`]),
  F('h1 stay', 2, 'B', 'q', (m) => `When the alarm rang, we were having lunch ${at(m.p)}, and we are still here. We never went to ${the(m.q)}.`, [() => 'We never went', 'q'], [() => 'we are still here']),
  F('h2', 2, 'B', 'q', (m) => `We have been ${at(m.p)} since noon. Before that we were ${at(m.q)}.`, [() => 'Before that', 'q'], [(m) => `We have been ${at(m.p)} since noon`]),
  F('h3 stay', 2, 'B', 'q', (m) => `We were going to walk to ${the(m.q)}, but the rain started, so we have stayed ${at(m.p)}.`, [() => 'We were going to walk', 'q'], [(m) => `we have stayed ${at(m.p)}`]),
  F('h4', 2, 'B', 'q', (m) => `We had already left ${the(m.q)} when the siren started. We reached ${the(m.p)} ten minutes ago.`, [() => 'We had already left', 'q'], [(m) => `We reached ${the(m.p)}`]),
  F('h5 stay', 2, 'B', 'q', (m) => `We haven't left ${the(m.p)} yet, although everyone else has gone to ${the(m.q)}.`, [() => 'everyone else', 'q'], [(m) => `We haven't left ${the(m.p)} yet`]),
  F('h6', 2, 'B', 'q', (m) => `Our bus was on its way to ${the(m.q)} when it stopped ${at(m.p)}. We are still sitting in it.`, [() => 'on its way', 'q'], [(m) => `it stopped ${at(m.p)}`]),
  F('h7', 2, 'B', 'by', (m) => `They sent us away from ${the(m.ref)}, so we have walked one stop ${m.dir}.`, [(m) => `walked one stop ${m.dir}`]),
];
export const frame = (id) => FRAMES.find((f) => f.id === id);
const band = (grade) => (grade >= 8 ? 'B' : 'A');
export const framesOf = (level, grade) => FRAMES.filter((f) => f.level === level && f.bands.includes(band(grade)));
/** The six frames of a visit, the easy ones first. fresh(list, k): k of them, the unseen ones first (pickFresh of core/levels.js). */
export function plan(level, grade, fresh, rnd = Math.random) {
  const ids = (lev, f) => framesOf(lev, grade).filter(f).map((x) => x.id), mix = (a) => mixed(a, rnd), rel = (f) => f.rel, word = (f) => !f.rel, stay = (f) => f.stay, gone = (f) => !f.rel && !f.stay;
  if (level === 1) { const [w1, w2, w3] = fresh(ids(1, word), 3), [r1, r2, r3] = fresh(ids(1, rel), 3); return [w1, ...mix([w2, r1]), ...mix([w3, r2, r3])]; }
  const [g1, g2] = fresh(ids(2, gone), 2), [s1, s2] = fresh(ids(2, stay), 2), [r1] = fresh(ids(2, rel), 1);
  if (level === 2) return [g1, ...mix([s1, r1]), ...mix([g2, s2, fresh(ids(1, rel), 1)[0]])];
  const [a1, a2] = fresh(ids(1, rel), 2); return [fresh(ids(1, word), 1)[0], ...mix([g1, a1]), ...mix([s1, r1, a2])];
}

// A road that cannot be used today (level 3). m: { a, b (closed), c (a - c is another road), both: a - c is closed as well }.
const R = (id, bands, both, text, mark) => ({ id, bands, both, text, mark });
export const ROADS = [
  R('r1', 'A', false, (m) => `You can drive from ${the(m.a)} to ${the(m.c)}, but you can't drive from ${the(m.a)} to ${the(m.b)}.`, (m) => `you can't drive from ${the(m.a)} to ${the(m.b)}`),
  R('r2', 'A', false, (m) => `The road between ${the(m.a)} and ${the(m.b)} is closed. The road from ${the(m.a)} to ${the(m.c)} is still open.`, (m) => `between ${the(m.a)} and ${the(m.b)} is closed`),
  R('r3', 'A', false, (m) => `They mended the road from ${the(m.a)} to ${the(m.c)} yesterday, but the one from ${the(m.a)} to ${the(m.b)} is still broken.`, (m) => `from ${the(m.a)} to ${the(m.b)} is still broken`),
  R('r4', 'A', true, (m) => `Two roads are closed today: from ${the(m.a)} to ${the(m.b)}, and from ${the(m.a)} to ${the(m.c)}.`, () => 'Two roads are closed'),
  R('r5', 'A', false, (m) => `Look out! There is a big hole in the road between ${the(m.a)} and ${the(m.b)}. Go another way.`, (m) => `between ${the(m.a)} and ${the(m.b)}`),
  R('s1', 'B', false, (m) => `Workers have repaired the road from ${the(m.a)} to ${the(m.c)}, but the one from ${the(m.a)} to ${the(m.b)} is still blocked.`, (m) => `from ${the(m.a)} to ${the(m.b)} is still blocked`),
  R('s2', 'B', false, (m) => `The road that joins ${the(m.a)} and ${the(m.b)} has been closed since this morning, so you will have to find another way.`, (m) => `joins ${the(m.a)} and ${the(m.b)} has been closed`),
  R('s3', 'B', false, (m) => `You can still drive from ${the(m.a)} to ${the(m.c)}, although the road to ${the(m.b)} was damaged last night.`, (m) => `the road to ${the(m.b)} was damaged`),
  R('s4', 'B', true, (m) => `Both roads are blocked by rocks: the one from ${the(m.a)} to ${the(m.b)} and the one from ${the(m.a)} to ${the(m.c)}.`, () => 'Both roads are blocked'),
  R('s5', 'B', false, (m) => `A tree has fallen across the road between ${the(m.a)} and ${the(m.b)}, and nobody has cleared it yet.`, (m) => `the road between ${the(m.a)} and ${the(m.b)}`),
];
export const roadsOf = (grade) => ROADS.filter((r) => r.bands.includes(band(grade)));

/** Who is waiting: the name over a message, two faces of ui/art/kit.js LOOKS. */
export const FOLK = [
  { name: 'The farmers', looks: ['farmer', 'woman'] }, { name: 'The grandparents', looks: ['grandma', 'grandpa'] }, { name: 'The children', looks: ['ben', 'lily'] }, { name: 'The students', looks: ['tom', 'zoe'] }, { name: 'The cooks', looks: ['chef', 'waiter'] },
  { name: 'The campers', looks: ['explorer', 'archer'] }, { name: 'The sailors', looks: ['captain', 'fisher'] }, { name: 'The artists', looks: ['painter', 'weaver'] }, { name: 'The parents', looks: ['mum', 'dad'] }, { name: 'The neighbours', looks: ['man', 'mia'] },
];
export const PETS = ['cat', 'dog', 'rabbit'], SURPRISE = ['sheep', 'owl', 'snail', 'frog'];
export const THANKS = ['Thank you! We were so scared.', 'You found us! You are the best driver in the valley.', 'Hooray, the red truck is here!', 'We heard your horn. Is there room for two?', 'At last! Can we sit next to the window?', 'Thank you for reading our message so carefully!'];

// ---------------------------------------------------------------- the map and its roads
const open = (T, a, b, map = false) => T.roads.has(edge(a, b)) && (map || !T.shut.has(edge(a, b)));
/** The move at which the danger is at a place (Infinity: never). */
export const dueAt = (T, i) => (i === T.origin || (T.gone && T.gone.includes(i)) ? 0 : T.front.includes(i) ? T.due[T.front.indexOf(i)] : Infinity);
const joined = (cells, from, road) => { const seen = new Set([from]), list = [from]; while (list.length) { const a = list.pop(); for (const b of NEAR[a]) if (cells.has(b) && !seen.has(b) && road(a, b)) { seen.add(b); list.push(b); } } return seen.size === cells.size; };
/** A town: which place stands where, the roads, where the danger starts and how it goes on. There is always a way from every free place to the shelter.
 *  keep: so many more places (T.safe) that the danger never takes (levels 4 and 5). */
function town(w, rnd, { cut, steps, holes, keep = 0 }) {
  for (;;) {
    const ids = mixed([w.to, ...w.no, ...mixed(Object.keys(PLACES).filter((x) => x !== w.to && !w.no.includes(x)), rnd).slice(0, N - 3)], rnd), roads = new Set(EDGES.map(([a, b]) => edge(a, b))), all = new Set(ids.map((_, i) => i));
    let gone = 0; for (const [a, b] of mixed(EDGES, rnd)) { if (gone >= cut) break; roads.delete(edge(a, b)); if (joined(all, 0, (x, y) => roads.has(edge(x, y)))) gone += 1; else roads.add(edge(a, b)); }
    const T = { at: ids, roads, shut: new Set(), shelter: ids.indexOf(w.to), origin: ids.indexOf(w.no[0]), front: [], due: [] };
    if (holes) {      // a - b (and a - c) cannot be used: a must have two roads
      const a = pick(ids.map((_, i) => i).filter((i) => NEAR[i].filter((j) => open(T, i, j)).length > 1 && i !== T.origin), rnd), [b, c] = mixed(NEAR[a].filter((j) => open(T, a, j)), rnd); T.hole = { a, b, c }; T.shut.add(edge(a, b)); if (holes > 1) T.shut.add(edge(a, c));
    }
    T.safe = keep ? mixed(ids.map((_, i) => i).filter((i) => i !== T.shelter && i !== T.origin), rnd).slice(0, keep) : [];
    const free = new Set(all); free.delete(T.origin); const ok = () => joined(free, T.shelter, (x, y) => open(T, x, y)); if (!ok()) continue;
    while (T.front.length < steps) {
      const next = mixed([...free].filter((i) => i !== T.shelter && !T.safe.includes(i) && [T.origin, ...T.front].some((j) => open(T, i, j, true))), rnd).find((i) => { free.delete(i); if (ok()) return true; free.add(i); return false; });
      if (next === undefined) break; T.front.push(next); T.due.push(STEP * T.front.length);
    }
    if (T.front.length === steps) return T;
  }
}
/** The shortest way for a truck that leaves `from` after move t: a list of places, [] when it is there already, null when there is none.
 *  map: as the old map shows it (the broken roads are not known); known: the broken roads she found out about. */
export function way(T, from, to, t = 0, map = false, known = null) {
  const before = new Map([[from, -1]]); let list = [from], k = t; if (from === to) return [];
  while (list.length) { k += 1; const next = []; for (const a of list) for (const b of NEAR[a]) if (!before.has(b) && open(T, a, b, map) && !(known && known.has(edge(a, b))) && dueAt(T, b) > k) { before.set(b, a); next.push(b); if (b === to) { const out = [b]; while (before.get(out[0]) !== from) out.unshift(before.get(out[0])); return out; } } list = next; }
  return null;
}
/** The fastest plan that saves everybody: { moves, plan: [place to drive to, or 'horn'] }, or null. who: [{ at, state: 'wait' | 'on' | 'saved' | 'lost' }].
 *  To be somewhere earlier is never worse, so every state is looked at once. */
export function solve(T, { pos, t = 0, who }, map = false, known = null) {
  const S = { wait: 0, on: 1, saved: 2, lost: 2 }, start = who.map((g) => S[g.state || 'wait']), id = (p, s) => p + N * s.reduce((a, x) => a * 3 + x, 0), full = (s) => s.every((x) => x === 2), seen = new Map(); let list = [], k = t, end = null;
  const add = (p, s, from, how, out) => { const n = id(p, s); if (seen.has(n)) return; seen.set(n, { from, how }); out.push([p, s]); if (full(s)) end = n; if (s.filter((x) => x === 1).length < SEATS) who.forEach((g, i) => { if (g.at === p && s[i] === 0) add(p, s.map((x, j) => (j === i ? 1 : x)), n, 'horn', out); }); };
  add(pos, start, -1, null, list);
  while (list.length && end === null && k < t + 40) { k += 1; const next = []; for (const [p, s] of list) for (const b of NEAR[p]) if (end === null && open(T, p, b, map) && !(known && known.has(edge(p, b))) && dueAt(T, b) > k) add(b, b === T.shelter ? s.map((x) => (x === 1 ? 2 : x)) : s, id(p, s), b, next); list = next; }
  if (end === null) return null; const steps = []; for (let n = end; seen.get(n).from >= 0; n = seen.get(n).from) steps.unshift(seen.get(n).how); return { moves: steps.filter((x) => x !== 'horn').length, plan: steps };
}
/** How many groups are saved by somebody who always drives to the nearest group and to the shelter when the truck is full. */
export function nearestFirst(T, start, ats) {
  let pos = start, t = 0, saved = 0, on = 0; const left = [...ats];
  for (;;) {
    for (let i = left.length - 1; i >= 0; i--) if (dueAt(T, left[i]) <= t) left.splice(i, 1); const ways = on < SEATS ? left.map((g) => [way(T, pos, g, t), g]).filter((x) => x[0]) : []; ways.sort((a, b) => a[0].length - b[0].length);
    if (!ways.length && !on) return saved; const go = ways.length ? ways[0][0] : way(T, pos, T.shelter, t); if (!go) return saved;
    for (const p of go) { t += 1; pos = p; if (p === T.shelter) { saved += on; on = 0; } } if (ways.length) { on += 1; left.splice(left.indexOf(ways[0][1]), 1); if (pos === T.shelter) { saved += on; on = 0; } }
  }
}

// ---------------------------------------------------------------- a mission
/** What a message can be about when somebody of frame f waits at place p: all the ways to fill it. busy: places that must not be a lure (another
 *  group waits there, or nobody could wait there), so that the wrong place is always really wrong. */
/** Messages about driving or walking a number of stops: there must be an open road all the way. */
const RIDES = ['a8', 'a10', 'b2', 'p5', 'p9', 'h7'];
function fills(f, T, p, busy) {
  const id = (i) => T.at[i], base = { p: id(p), f: f.id }, others = T.at.filter((x, i) => i !== p && !busy.has(i));
  if (f.need === 'q') return others.map((q) => ({ ...base, q })); if (f.need === 'qr') return others.flatMap((q) => others.filter((r) => r !== q).map((r) => ({ ...base, q, r })));
  if (f.need === 'mid') return [['west', 'east'], ['north', 'south']].map(([x, y]) => [stepTo(p, x), stepTo(p, y)]).filter(([x, y]) => x >= 0 && y >= 0).map(([x, y]) => ({ ...base, a: id(x), b: id(y) }));
  const n = f.need === 'by2' ? 2 : 1; return Object.keys(DIRS).map((dir) => [dir, stepTo(p, BACK[dir], n)]).filter(([dir, i]) => i >= 0 && (!RIDES.includes(f.id) || (n === 2 ? [[i, stepTo(i, dir)], [stepTo(i, dir), p]] : [[i, p]]).every(([a, b]) => open(T, a, b)))).map(([dir, i]) => ({ ...base, dir, ref: id(i) }));
}
const MIX = [{ groups: 1, cut: 3, steps: 4, slack: 4, from: 4, to: 8 }, { groups: 2, cut: 3, steps: 5, slack: 3, from: 7, to: 12 }, { groups: 3, cut: 2, steps: 6, slack: 3, from: 9, to: 18 }];
/** One mission. o: { level, grade, k: 0, 1, 2, frames: the ids for its groups, warn: the id of the warning, folk: indexes of FOLK, road: the id of
 *  the road message (level 3) }. Returns { warn, text, flags: [three places on the map], town, start, who: [{ at, text, id, name, looks, m }],
 *  road: null | { text, id, shut }, best: the fewest moves, pet: { at, kind } | null }. */
export function mission({ level, grade = 6, k = 0, frames, warn, folk = [0, 1, 2], road = null, rnd = Math.random }) {
  const w = warning(warn), R0 = road ? ROADS.find((r) => r.id === road) : null, M = MIX[k];
  for (let tries = 0; tries < 60000; tries++) {
    const T = town(w, rnd, { cut: M.cut, steps: M.steps, holes: R0 ? (R0.both ? 2 : 1) : 0 }), soon = new Set([T.shelter, T.origin, T.front[0]]), cells = mixed(T.at.map((_, i) => i).filter((i) => !soon.has(i)), rnd), start = cells.pop(), ats = cells.slice(0, M.groups);
    if (k === 0 && NEAR[start].includes(ats[0]) || k && !ats.some((a) => T.front.includes(a))) continue;
    const all = { pos: start, who: ats.map((a) => ({ at: a })) }, best = solve(T, all); if (!best || best.moves < M.from || best.moves > M.to || !solve(T, { ...all, t: M.slack })) continue;
    if (k === 2 && nearestFirst(T, start, ats) === M.groups) continue;
    if (R0) { const old = solve(T, all, true); let p = start, hit = false; for (const s of old ? old.plan : []) if (s !== 'horn') { hit = hit || T.shut.has(edge(p, s)); p = s; } if (!hit) continue; }      // the closed road lies on the way she would take
    const busy = new Set([start, T.shelter, T.origin, ...ats]), who = []; for (let i = 0; i < ats.length; i++) { const f = frame(frames[i]), list = fills(f, T, ats[i], busy); if (!list.length) break; const m = pick(list, rnd), g = FOLK[folk[i] % FOLK.length]; who.push({ at: ats[i], m, id: f.id, text: f.text(m), name: g.name, looks: g.looks }); }
    if (who.length < ats.length) continue; const spare = T.at.map((_, i) => i).filter((i) => !busy.has(i) && !T.front.slice(0, 2).includes(i) && NEAR[start].every((j) => j !== i)), hole = T.hole && { a: T.at[T.hole.a], b: T.at[T.hole.b], c: T.at[T.hole.c] };
    return { warn: w.id, text: warnText(w, grade), flags: mixed([w.to, ...w.no], rnd).map((x) => T.at.indexOf(x)), town: T, start, who, best: best.moves, road: R0 ? { id: R0.id, m: hole, text: R0.text(hole), shut: [...T.shut] } : null, pet: k && spare.length ? { at: pick(spare, rnd), kind: pick(PETS, rnd) } : null };
  }
  throw new Error(`no town for ${frames} ${road || ''}`);
}
/** Why somebody is not at place x: { line, mark: the words of the message that decided it }. */
export function reason(g, x) { const f = frame(g.id), lure = x === g.m.q || x === g.m.r, w = f.why.find((y) => (lure ? y[1] === 'q' : !y[1])) || f.why[0], mark = w[0](g.m); return { mark, line: `The message said "${mark}".` }; }
/** The words the helper underlines: the small words round the places. */
export const helpMarks = (g) => frame(g.id).why.map((w) => w[0](g.m)), roadMark = (r) => ROADS.find((x) => x.id === r.id).mark(r.m);

// ---------------------------------------------------------------- the drive
/** The rules of driving: the state of one mission. spare: honks left over from the visit. late: moves lost before the start. */
export class Drive {
  constructor(M, { spare = 1, late = 0 } = {}) { this.M = M; this.T = { ...M.town, due: [...M.town.due] }; this.pos = M.start; this.t = 0; this.horns = M.who.length; this.spare = spare; this.who = M.who.map((g) => ({ ...g, state: 'wait' })); this.found = new Set(); this.pet = M.pet ? { ...M.pet, state: 'wait' } : null; this.empty = 0; this.bumps = 0; for (let i = 0; i < late; i++) this.tick(); }
  get left() { return this.horns + this.spare; }
  get on() { return this.who.filter((g) => g.state === 'on'); }
  get waiting() { return this.who.filter((g) => g.state === 'wait'); }
  /** Who gets out at the shelter. */
  get riders() { return this.on; }
  /** Can the truck still get to one of the groups that wait? */
  get hope() { return this.waiting.some((g) => way(this.T, this.pos, g.at, this.t)); }
  get over() { return !this.on.length && (!this.waiting.length || this.left <= 0 || !this.hope); }
  covered(i) { return dueAt(this.T, i) <= this.t; }
  /** The next places of the danger: [{ at, in: moves }]. */
  next(n = 3) { return this.T.front.map((i) => ({ at: i, in: dueAt(this.T, i) - this.t })).filter((x) => x.in > 0 && x.in < 99).slice(0, n); }
  /** One move is over: the danger may take a place. Where the truck stands it waits. Returns { took: [places], lost: [groups] }. */
  tick() {
    const T = this.T, took = [], lost = []; this.t += 1;
    T.front.forEach((i, k) => { if (T.due[k] !== this.t) return; if (i === this.pos) { T.due[k] += 1; return; } took.push(i); for (const g of this.who) if (g.at === i && g.state === 'wait') { g.state = 'lost'; lost.push(g); } if (this.pet && this.pet.at === i && this.pet.state === 'wait') this.pet.state = 'gone'; });
    // the truck stood where the danger should be by now: the last way out stays free until she has used it
    T.front.forEach((i, k) => { if (i !== this.pos && T.due[k] > this.t && T.due[k] <= this.t + 1 && this.trapped(i)) T.due[k] = this.t + 2; });
    return { took, lost };
  }
  /** Would the truck have no way to the shelter any more without place i? */
  trapped(i) { const { T, pos } = this, seen = new Set([pos, i]), list = [pos]; while (list.length) { const a = list.pop(); if (a === T.shelter) return false; for (const b of NEAR[a]) if (!seen.has(b) && open(T, a, b) && !this.covered(b)) { seen.add(b); list.push(b); } } return true; }
  /** Drives to a place next to the truck. kind: 'go' | 'here' | 'far' | 'none' (no road) | 'danger' | 'shut' (closed: she turns back, one move is lost). go: { saved, took, lost, pet }. */
  go(i) {
    const { T, pos } = this; if (i === pos) return { kind: 'here' }; if (i < 0 || !NEAR[pos].includes(i)) return { kind: 'far' }; if (!T.roads.has(edge(pos, i))) return { kind: 'none' }; if (dueAt(T, i) <= this.t + 1) return { kind: 'danger', now: this.covered(i) };
    if (T.shut.has(edge(pos, i))) { if (this.found.has(edge(pos, i))) return { kind: 'none' }; this.found.add(edge(pos, i)); this.bumps += 1; return { kind: 'shut', ...this.tick() }; }
    this.pos = i; const out = { kind: 'go', saved: [], ...this.tick(), pet: null }; if (i === T.shelter) for (const g of this.riders) { g.state = 'saved'; out.saved.push(g); }
    if (this.pet && this.pet.at === i && this.pet.state === 'wait') { this.pet.state = 'on'; out.pet = this.pet.kind; } return out;
  }
  /** Honks: 'right' (g comes out) | 'empty' (nobody is here) | 'full' (no free seat; costs nothing) | 'none' (no honks left) | 'home' (at the shelter)
   *  | 'aboard' (nobody is waiting any more). */
  horn() {
    if (!this.waiting.length) return { kind: 'aboard' }; if (this.pos === this.T.shelter) return { kind: 'home' }; if (this.on.length >= SEATS) return { kind: 'full' }; if (this.left <= 0) return { kind: 'none' }; if (this.horns > 0) this.horns -= 1; else this.spare -= 1;
    const g = this.waiting.find((x) => x.at === this.pos); if (!g) { this.empty += 1; return { kind: 'empty', at: this.pos }; } g.state = 'on'; return { kind: 'right', g };
  }
}
/** What the danger does, for the line under the map. */
export const says = {
  took: (w, id) => `${Thing(w)} ${w.many ? 'have' : 'has'} reached ${the(id)}!`, soon: (w, id, n) => `${Thing(w)} will be ${at(id)} in ${n} ${n > 1 ? 'moves' : 'move'}.`, danger: (w, now) => (now ? `You can't go there. Keep away from ${w.thing}!` : `Too late to go there! ${Thing(w)} ${w.many ? 'are' : 'is'} coming.`),
  lost: (g) => `A helicopter has picked up ${g.name.replace('The', 'the')}. They are safe.`, saved: (id) => `Everyone is safe ${at(id)} now. Well done!`, full: (id) => `The truck is full. Go to ${the(id)} first!`, none: () => 'There is no road that way.', far: () => 'One road at a time! Choose a place next to the truck.',
  empty: (kind) => `Nobody is here, only ${kind === 'owl' ? 'an' : 'a'} ${kind}!`, shut: () => 'This road is closed! You must turn back.', out: () => 'No more honks! The helicopter will pick up the others.', late: () => 'It is too late to reach them. The helicopter will pick them up.', pet: (kind) => `A lost ${kind} jumps onto your truck!`, home: () => 'This is the shelter. Drive to the people first!', aboard: (id) => `Nobody is waiting now. Drive to ${the(id)}!`,
};
/** For tests/deep_print.mjs: the map as a person would see it, the messages, and the answers apart. */
export function sample(level, grade, rnd) {
  if (level > 3) return sample2(level, grade, rnd);
  const out = [], used = mixed(WARNINGS, rnd).slice(0, 3), ids = plan(level, grade, (list, k) => mixed(list, rnd).slice(0, k), rnd), roads = mixed(roadsOf(grade), rnd); let n = 0;
  used.forEach((w, k) => {
    const M = mission({ level, grade, k, frames: ids.slice(n, n + k + 1), warn: w.id, folk: [n, n + 1, n + 2], road: level >= 3 ? roads[k].id : null, rnd }), T = M.town; n += k + 1; const line = (y) => T.at.slice(y * COLS, y * COLS + COLS).map((x, i) => x.padEnd(11) + (i < COLS - 1 ? (T.roads.has(edge(y * COLS + i, y * COLS + i + 1)) ? '-- ' : '   ') : '')).join('');
    const map = [0, 1, 2].map((y) => line(y) + (y < 2 ? '\n   ' + T.at.slice(0, COLS).map((_, i) => (T.roads.has(edge(y * COLS + i, y * COLS + COLS + i)) ? '|' : ' ').padEnd(14)).join('') : '')).join('\n   ');
    out.push({ id: `${w.id}`, ask: `WARNING: ${M.text}\n   Where do you take everybody? ${M.flags.map((i) => T.at[i]).join(' / ')}`, answer: w.to }); M.who.forEach((g, i) => out.push({ id: g.id, ask: `${i ? 'The same map.' : `The map (north is up, -- and | are roads):\n   ${map}`}\n   ${g.name} say: ${g.text}\n   Where are they now?`, answer: T.at[g.at] }));
    if (M.road) out.push({ id: M.road.id, ask: `The same map. The radio says: ${M.road.text}\n   Which road or roads can you NOT use?`, answer: M.road.shut.map((e) => e.split('-').map((i) => T.at[i]).join(' - ')).join(' and ') });
  });
  return out;
}

// ================================================================ levels 4-6
/** In the last mission the nearest place first costs at least so many moves more than the best way; the star of the skill allows fewer (extraOf). */
const PLAN = 3;
export const extraOf = (level) => (level > 3 ? 2 : SKILL_EXTRA);
const s3 = (list) => list.reduce((a, x) => a * 3 + x, 0);
/** The fastest way to finish a mission whose state is a list of small numbers: { moves, plan: [place, or [what, index]] }, or null. acts(p, s): what can
 *  be done at place p without a move: [[the next state, how], …]; into(p, s): what happens by itself on arriving; done(s). */
function seek(T, { pos, t = 0 }, s0, { acts, into = (p, s) => s, done, max = 46 }, map = false, known = null) {
  const seen = new Map(), id = (p, s) => p + N * s3(s); let list = [], k = t, end = null;
  const add = (p, s, from, how, out) => { const n = id(p, s); if (seen.has(n) || end !== null) return; seen.set(n, { from, how }); out.push([p, s]); if (done(s)) { end = n; return; } for (const [s2, how2] of acts(p, s)) add(p, s2, n, how2, out); };
  add(pos, s0, -1, null, list);
  while (list.length && end === null && k < t + max) { k += 1; const next = []; for (const [p, s] of list) for (const b of NEAR[p]) if (end === null && open(T, p, b, map) && !(known && known.has(edge(p, b))) && dueAt(T, b) > k) add(b, into(b, s), id(p, s), b, next); list = next; }
  if (end === null) return null; const plan = []; for (let n = end; seen.get(n).from >= 0; n = seen.get(n).from) plan.unshift(seen.get(n).how); return { moves: plan.filter((x) => typeof x === 'number').length, plan };
}
/** How many groups each mission of a level has, and the numbers of the six messages that belong to mission k. */
export const SIZES = (level) => (level === 6 ? [2, 2, 2] : [1, 2, 3]), partOf = (level, k) => { const n = SIZES(level), a = n.slice(0, k).reduce((x, y) => x + y, 0); return [a, a + n[k]]; };
/** "the farmers'", "the children's" */
export const ofWhom = (name) => name.replace('The', 'the') + (/s$/.test(name) ? "'" : "'s");

// ---------------------------------------------------------------- level 4: whose is it?
// Everybody is safe in his own house (the danger never comes there), but the animals are out on the map, where the child can SEE them. Two or three of
// a kind look alike; each wears something. A message says which one belongs to the family, and names one that does not. She fetches an animal (free, two
// fit into the truck), drives to a house and holds it out. Each house comes out as often as there are honks: a wrong animal costs one.
export const KINDS = { dog: 'dogs', cat: 'cats', rabbit: 'rabbits', sheep: 'sheep' }, WEAR = { hat: 'a hat', bell: 'a bell', scarf: 'a scarf', bow: 'a bow', flower: 'a flower', glasses: 'glasses' };
/** Whose the animals are that nobody has to fetch. */
const OTHERS = [['my aunt', 'Hers'], ['my uncle', 'His'], ['our teacher', 'Hers'], ['my cousin', 'His'], ['our doctor', 'Hers'], ['my best friend', 'Hers']];
// need: 'any' (q is only not ours), 'stray' (q is one of those that nobody has to fetch), 'fam' (q belongs to another family of this mission), 'two' (q and
// r are not ours), 'left' (three of a kind, the other two have an owner). m: { k: the kind, ks, p, q, r: { w: what it wears, at }, G: a family, H: one more, o: an owner }
const W4 = (id, bands, need, text, ...why) => ({ id, level: 4, bands, need, text, why });
export const WHOSE = [
  W4('k1', 'A', 'any', (m) => `The ${m.k} ${m.q.at} isn't ours. Ours has ${WEAR[m.p.w]}.`, [(m) => `The ${m.k} ${m.q.at} isn't ours`, 'q'], [(m) => `Ours has ${WEAR[m.p.w]}`]),
  W4('k2', 'AB', 'fam', (m) => `The ${m.k} with the ${m.q.w} is ${ofWhom(m.G)}. Ours is ${m.p.at}.`, [(m) => `is ${ofWhom(m.G)}`, 'q'], [(m) => `Ours is ${m.p.at}`]),
  W4('k3', 'AB', 'stray', (m) => `${up(m.o[0])}'s ${m.k} has ${WEAR[m.q.w]} and ours has ${WEAR[m.p.w]}. Please bring ours! ${m.o[1]} knows the way home.`, [(m) => `${m.o[1]} knows the way home`, 'q'], [(m) => `ours has ${WEAR[m.p.w]}`]),
  W4('k4', 'A', 'fam', (m) => `Don't bring us the ${m.k} ${m.q.at}. It is ${ofWhom(m.G)}! Ours has ${WEAR[m.p.w]}.`, [(m) => `It is ${ofWhom(m.G)}`, 'q'], [(m) => `Ours has ${WEAR[m.p.w]}`]),
  W4('k5', 'A', 'two', (m) => `The ${m.k} ${m.q.at} isn't ours, and the one ${m.r.at} isn't ours. Ours has ${WEAR[m.p.w]}.`, [(m) => `isn't ours, and the one ${m.r.at} isn't ours`, 'q'], [(m) => `Ours has ${WEAR[m.p.w]}`]),
  W4('k6', 'A', 'stray', (m) => `My sister's ${m.k} has ${WEAR[m.q.w]}, and my brother's has ${WEAR[m.p.w]}. Hers is not lost. Please bring his!`, [() => 'Hers is not lost', 'q'], [(m) => `my brother's has ${WEAR[m.p.w]}`]),
  W4('k7', 'A', 'any', (m) => `Whose is the ${m.k} with the ${m.q.w}? It isn't ours! You can find ours ${m.p.at}.`, [() => "It isn't ours", 'q'], [(m) => `You can find ours ${m.p.at}`]),
  W4('k8', 'A', 'left', (m) => `There are three ${m.ks}. One is ${ofWhom(m.G)}, and one is ${ofWhom(m.H)}. The last one is ours.`, [(m) => `One is ${ofWhom(m.G)}, and one is ${ofWhom(m.H)}`, 'q'], [() => 'The last one is ours']),
  W4('k9', 'A', 'two', (m) => `We have seen two ${m.ks}: one ${m.q.at} and one with ${WEAR[m.r.w]}. They aren't ours! Ours is ${m.p.at}.`, [() => "They aren't ours", 'q'], [(m) => `Ours is ${m.p.at}`]),
  W4('m1', 'B', 'stray', (m) => `The ${m.k} that is sitting ${m.q.at} belongs to ${m.o[0]}. Ours is the one with the ${m.p.w}.`, [(m) => `belongs to ${m.o[0]}`, 'q'], [(m) => `Ours is the one with the ${m.p.w}`]),
  W4('m2', 'B', 'any', (m) => `We don't know whose ${m.k} is ${m.q.at}, but it can't be ours, because ours always wears ${WEAR[m.p.w]}.`, [() => "it can't be ours", 'q'], [(m) => `ours always wears ${WEAR[m.p.w]}`]),
  W4('m3', 'B', 'fam', (m) => `${m.G}${/s$/.test(m.G) ? "'" : "'s"} ${m.k} looks just like ours, but theirs has ${WEAR[m.q.w]} and ours has ${WEAR[m.p.w]}.`, [(m) => `theirs has ${WEAR[m.q.w]}`, 'q'], [(m) => `ours has ${WEAR[m.p.w]}`]),
  W4('m4', 'B', 'two', (m) => `Neither the ${m.k} ${m.q.at} nor the one ${m.r.at} is ours. Ours is wearing ${WEAR[m.p.w]}.`, [() => 'Neither', 'q'], [(m) => `Ours is wearing ${WEAR[m.p.w]}`]),
  W4('m5', 'B', 'fam', (m) => `People often think that the ${m.k} with the ${m.q.w} is ours, but it belongs to ${m.G.replace('The', 'the')}. Ours is ${m.p.at}.`, [(m) => `it belongs to ${m.G.replace('The', 'the')}`, 'q'], [(m) => `Ours is ${m.p.at}`]),
  W4('m6', 'B', 'stray', (m) => `My brother's ${m.k}, the one with the ${m.q.w}, always comes home alone. Ours never does: it has ${WEAR[m.p.w]}.`, [() => 'always comes home alone', 'q'], [(m) => `Ours never does: it has ${WEAR[m.p.w]}`]),
  W4('m7', 'B', 'left', (m) => `${m.G} and ${m.H.replace('The', 'the')} have already told you about their ${m.ks}. The one that is left is ours.`, [(m) => `about their ${m.ks}`, 'q'], [() => 'The one that is left is ours']),
  W4('m9', 'B', 'two', (m) => `The ${m.k} ${m.q.at} is too old to be ours, and the one with the ${m.r.w} is too small. Ours is ${m.p.at}.`, [(m) => `and the one with the ${m.r.w} is too small`, 'q'], [(m) => `Ours is ${m.p.at}`]),
];
const byBand = (list, grade) => list.filter((f) => f.bands.includes(band(grade)));
export const whoseOf = (grade) => byBand(WHOSE, grade), whose = (id) => WHOSE.find((f) => f.id === id);
/** The people are safe already: the first words of the warning, then what is wrong now. */
const OUT = { lava: 'The volcano is erupting again!', storm: 'A big storm is coming!', flood: 'The water is rising fast!', quake: 'The ground is shaking again!', fire: 'There is a fire near the village!', rocks: 'Rocks are falling from the mountain!', wave: 'A giant wave is coming!', snow: 'A snowstorm is coming!' };
export const outText = (warn, grade) => `${OUT[warn]} ${grade >= 8 ? 'All the families have reached a safe house, but their animals have run away. Never go back for an animal yourself: call the rescue truck!' : 'All the families are safe, but their animals are still outside. Never go back for them. Call the rescue truck!'}`;
/** The fewest moves that bring every animal home. who: [{ from (where its animal is), at (the house), state: 'wait' | 'on' | 'saved' | 'lost' }] */
export function carry(T, { pos, t = 0, who }, map = false, known = null) {
  const S = { wait: 0, on: 1, saved: 2, lost: 2 }, into = (p, s) => (s.some((x, i) => x === 1 && who[i].at === p) ? s.map((x, i) => (x === 1 && who[i].at === p ? 2 : x)) : s);
  return seek(T, { pos, t }, into(pos, who.map((g) => S[g.state || 'wait'])), { into, done: (s) => s.every((x) => x === 2), acts: (p, s) => (s.filter((x) => x === 1).length >= SEATS ? [] : who.map((g, i) => i).filter((i) => s[i] === 0 && who[i].from === p).map((i) => [s.map((x, j) => (j === i ? 1 : x)), ['load', i]])) }, map, known);
}
/** The animals of a mission: which kind each family has, and the strays. fr: the frames. Families that need another animal of the same kind come first. */
function herd(fr, rnd) {
  const n = fr.length, kinds = mixed(Object.keys(KINDS), rnd), left = fr.some((f) => f.need === 'left'), group = left || fr.some((f) => f.need === 'fam' || f.need === 'two'), out = [];
  const kindOf = fr.map((f, i) => (n === 1 || left ? 0 : n === 2 ? (group ? 0 : i) : null)); if (n === 3 && !left) { const same = fr.map((f, i) => i).sort((a, b) => (/fam|two/.test(fr[b].need) ? 1 : 0) - (/fam|two/.test(fr[a].need) ? 1 : 0)); same.forEach((i, j) => { kindOf[i] = j < 2 ? 0 : 1; }); }
  fr.forEach((f, i) => out.push({ kind: kinds[kindOf[i]], owner: i })); const strays = n === 1 ? [0, 0] : left ? [1] : n === 2 ? (group ? [0, 0] : [0, 1]) : [0, 1]; for (const k of strays) out.push({ kind: kinds[k], owner: -1 });
  for (const k of kinds) { const w = mixed(Object.keys(WEAR), rnd); out.filter((a) => a.kind === k).forEach((a, i) => { a.wear = w[i]; }); } return out;
}
const PETMIX = [{ cut: 3, steps: 4, slack: 4, from: 4, to: 9 }, { cut: 3, steps: 4, slack: 3, from: 7, to: 14 }, { cut: 2, steps: 5, slack: 3, from: 9, to: 20 }];
/** One mission of level 4. frames: ids of WHOSE. Returns { warn, text, town, start, who: [{ at (the house), from, animal, text, id, m, name, looks }], animals: [{ at, kind, wear, owner }], best } */
export function pets({ grade = 6, k = 0, frames, warn, folk = [0, 1, 2], rnd = Math.random }) {
  const w = warning(warn), M = PETMIX[k], fr = frames.map(whose);
  for (let tries = 0; tries < 60000; tries++) {
    const T = town(w, rnd, { cut: M.cut, steps: M.steps, holes: 0, keep: k }), homes = mixed([T.shelter, ...T.safe], rnd), animals = housed(T, homes, T.at.map((_, i) => i).filter((i) => !homes.includes(i) && i !== T.origin), rnd) ? herd(fr, rnd) : [], cells = mixed(T.at.map((_, i) => i).filter((i) => !homes.includes(i) && i !== T.origin && i !== T.front[0]), rnd), start = cells.pop(); if (!animals.length || cells.length < animals.length) continue;
    animals.forEach((a, i) => { a.at = cells[i]; }); const strays = animals.map((a, i) => i).filter((i) => animals[i].owner < 0), told = new Set(), who = [], said = mixed(OTHERS, rnd);
    fr.forEach((f, i) => {
      const p = animals[i], same = mixed(animals.map((a, j) => j).filter((j) => j !== i && animals[j].kind === p.kind), rnd), stray = same.filter((j) => strays.includes(j) && !told.has(j)), fam = same.filter((j) => animals[j].owner >= 0), g = FOLK[folk[i] % FOLK.length], of = (j) => ({ w: animals[j].wear, at: at(T.at[animals[j].at]) }), nameOf = (j) => FOLK[folk[animals[j].owner] % FOLK.length].name;
      const [q, r] = f.need === 'stray' ? stray : f.need === 'fam' || f.need === 'left' ? fam : same; if (q === undefined || (f.need === 'two' || f.need === 'left') && r === undefined) return; if (f.need === 'stray') told.add(q);
      const m = { k: p.kind, ks: KINDS[p.kind], p: of(i), q: of(q), r: r === undefined ? null : of(r), G: animals[q].owner >= 0 ? nameOf(q) : '', H: r !== undefined && animals[r].owner >= 0 ? nameOf(r) : '', o: said[i], qi: q, ri: r === undefined ? -1 : r };
      who.push({ at: homes[i], from: p.at, animal: i, m, id: f.id, text: f.text(m), name: g.name, looks: g.looks });
    });
    if (who.length < fr.length) continue; const all = { pos: start, who }, best = carry(T, all); if (!best || best.moves < M.from || best.moves > M.to || !carry(T, { ...all, t: M.slack }) || !animals.some((a, i) => i < fr.length && T.front.includes(a.at))) continue;
    const M2 = { warn: w.id, text: outText(w.id, grade), flags: [], town: T, start, who, animals, best: best.moves, road: null, pet: null }; if (k === 2 && lazy(M2) < best.moves + PLAN) continue; return M2;
  }
  throw new Error(`no animals for ${frames}`);
}
/** Why animal x is not theirs, or which one is: as reason(). */
export function whoseWhy(g, x) { const f = whose(g.id), lure = x === g.m.qi || x === g.m.ri, w = f.why.find((y) => (lure ? y[1] === 'q' : !y[1])), mark = w[0](g.m); return { mark, line: `The message said "${mark}".` }; }

// ---------------------------------------------------------------- level 5: who comes first?
// Everybody can be seen on the map, but the people cannot come out: somebody has to open the door, bring a ladder, mend the car or bring medicine. The seat
// beside the driver is for ONE helper; who gets in takes the place of the last one, and that one walks home. A honk without the right helper is lost. In
// the third mission one of the helpers cannot come either: he needs a helper first.
/** id: [name, his thing, what is wrong for the people (A), (B), what is all right (A), (B), what is wrong when a helper says it]. */
export const HELPERS = {
  guard: { name: 'the guard', thing: 'the key', bad: [['the door is locked', 'we are behind a locked door'], ['somebody has locked the door', 'the door has been locked since last night']], fine: ['the door is open', "the door isn't locked"], was: ['The door was locked, but now it is open.', 'The door was locked when we called you, but it has been opened since then.'], self: ['my door is locked', "if my door weren't locked"], vi: 'bác bảo vệ (chìa khoá)' },
  firefighter: { name: 'the firefighter', thing: 'the ladder', bad: [['we are up on the roof', "we can't get down from the roof"], ['we are stuck up on the roof', "we can't find a way down from the roof"]], fine: ['nobody is on the roof', 'we have already come down from the roof'], was: ['We were up on the roof, but now we are down again.', 'We were on the roof when we called you, but we have climbed down since then.'], self: ['I am up on the roof', "if I weren't up on the roof"], vi: 'lính cứu hoả (thang)' },
  mechanic: { name: 'the mechanic', thing: 'the tools', bad: [['a broken bus is blocking the way out', 'there is a broken car in front of the gate'], ['a bus has broken down right in front of our gate', "a car that won't start is blocking the way out"]], fine: ['our car is fine', 'there is nothing wrong with our car'], was: ['A broken bus was blocking the way out, but now it has gone.', 'A broken bus was blocking the way out when we called you, but it has been moved since then.'], self: ['a broken car is blocking my gate', "if a broken bus weren't blocking my gate"], vi: 'thợ sửa xe (đồ nghề)' },
  nurse: { name: 'the nurse', thing: 'the medicine', bad: [['one of us has a fever', 'my friend feels ill'], ['one of us has a high temperature', 'my friend has felt ill since this morning']], fine: ['nobody is ill', 'everybody feels well'], was: ['My friend felt ill, but now she is fine.', 'My friend felt ill when we called you, but she has felt better since then.'], self: ['I have a fever', "if I didn't have a fever"], vi: 'cô y tá (thuốc)' },
};
/** Places that have a door, a roof and a way out: only there somebody can be locked in or stand on the roof. */
const HOUSES = ['farm', 'mill', 'school', 'castle', 'library', 'station', 'lighthouse', 'market'];
/** Gives the cells of the map the names of houses (free: the cells whose names may be taken instead). false: there are not enough of them. */
function housed(T, cells, free, rnd) {
  const houses = mixed(HOUSES, rnd); for (const i of cells) {
    if (HOUSES.includes(T.at[i])) continue; const spare = houses.find((h) => !T.at.includes(h)), j = free.find((x) => HOUSES.includes(T.at[x]));
    if (spare) T.at[i] = spare; else if (j !== undefined) [T.at[i], T.at[j]] = [T.at[j], T.at[i]]; else return false;
  } return true;
}
const help = (id) => HELPERS[id], bi = (grade) => (grade >= 8 ? 1 : 0);
// need: 'name' (the message names the helper), 'think' (it only says what is wrong), 'none' (nobody is needed). m: { x, y: helpers, bad: what is wrong, fine: what is all right with y }
const N5 = (id, bands, need, text, ...why) => ({ id, level: 5, bands, need, text, why });
const X = (m) => help(m.x).name, Y = (m) => help(m.y).name;
export const NEEDS = [
  N5('n1', 'A', 'name', (m) => `Fetch ${X(m)} before you come to us. ${up(Y(m))} can wait.`, [(m) => `Fetch ${X(m)} before you come to us`]),
  N5('n2', 'A', 'name', (m) => `First fetch ${X(m)}, then come to us! We don't need ${Y(m)} any more.`, [(m) => `First fetch ${X(m)}`]),
  N5('n3', 'A', 'name', (m) => `Don't bring ${Y(m)}! We can't leave until ${X(m)} is here.`, [(m) => `We can't leave until ${X(m)} is here`]),
  N5('n4', 'A', 'think', (m) => `${up(m.fine)}, but ${m.bad}. Who can help us?`, [(m) => m.bad]),
  N5('n5', 'A', 'think', (m) => `${up(Y(m))} was here an hour ago, but he could not help us: ${m.bad}.`, [(m) => m.bad]),
  N5('n6', 'A', 'think', (m) => `We don't need ${help(m.y).thing}, because ${m.fine}. But ${m.bad}!`, [(m) => m.bad]),
  N5('n7', 'A', 'none', (m) => `${up(Y(m))} has already helped us. We don't need anybody else, so come now!`, [() => "We don't need anybody else"]),
  N5('n8', 'A', 'none', (m) => `${help(m.y).was[0]} Just come and fetch us!`, [(m) => help(m.y).was[0].split(', ')[1].slice(0, -1)]),
  N5('o1', 'B', 'name', (m) => `Unless you bring ${X(m)}, we can't leave. ${up(Y(m))} has already been here.`, [(m) => `Unless you bring ${X(m)}`]),
  N5('o2', 'B', 'name', (m) => `As soon as you have picked up ${X(m)}, drive to us. You needn't bring ${Y(m)}.`, [(m) => `As soon as you have picked up ${X(m)}`]),
  N5('o3', 'B', 'name', (m) => `We thought that we needed ${Y(m)}, but it is ${X(m)} that we are waiting for.`, [(m) => `it is ${X(m)} that we are waiting for`]),
  N5('o4', 'B', 'name', (m) => `Don't set off for our place before ${X(m)} is in your truck, even if ${Y(m)} is nearer.`, [(m) => `before ${X(m)} is in your truck`]),
  N5('o5', 'B', 'think', (m) => `Although ${m.fine}, we still can't leave, because ${m.bad}.`, [(m) => m.bad]),
  N5('o6', 'B', 'think', (m) => `${up(Y(m))} left ten minutes ago. What a pity that nobody else came, because ${m.bad}!`, [(m) => m.bad]),
  N5('o7', 'B', 'none', (m) => `${up(Y(m))} has just left, and everything is fine now. You needn't fetch anybody before us.`, [() => "You needn't fetch anybody before us"]),
  N5('o8', 'B', 'none', (m) => `${help(m.y).was[1]} Just come and fetch us!`, [(m) => help(m.y).was[1].split(', but ')[1].slice(0, -1)]),
];
export const needsOf = (grade) => byBand(NEEDS, grade), needOf = (id) => NEEDS.find((f) => f.id === id);
/** What a helper says who needs help himself (a: he, b: whom he needs). */
export const chainText = (a, b, grade) => (grade >= 8 ? `I would be with you already ${help(b).self[1]}. Somebody has to help me before I can help the others.` : `I have ${help(a).thing}, but ${help(b).self[0]}. Please help me first!`);
export const chainMark = (b, grade) => help(b).self[bi(grade)];
/** The fewest moves for level 5 (and the last part of level 6). who: [{ at, need: '' | a helper, state }], helpers: [{ id, at }], chain: null | { who, needs }, on: the helper in the truck, freed. */
export function crewPlan(T, { pos, t = 0, who, helpers = [], chain = null, help: h0 = '', freed = !chain }, map = false, known = null) {
  // the state: one number for each group, one for the helper in the truck (0: none), two bits for the chain (a number up to 2 each)
  const S = { wait: 0, on: 1, saved: 2, lost: 2 }, n = who.length, no = (id) => helpers.findIndex((h) => h.id === id) + 1, hi = (x) => [Math.floor(x / 3), x % 3], into = (p, s) => (p === T.shelter && s.slice(0, n).includes(1) ? s.map((x, i) => (i < n && x === 1 ? 2 : x)) : s), cur = (s) => s[n] * 3 + s[n + 1];
  const acts = (p, s) => {
    const out = []; if (s.slice(0, n).filter((x) => x === 1).length < SEATS) who.forEach((g, i) => { if (s[i] === 0 && g.at === p && (!g.need || no(g.need) === cur(s))) out.push([s.map((x, j) => (j === i ? 1 : x)), ['horn', i]]); });
    helpers.forEach((h, i) => { if (h.at !== p || cur(s) === i + 1) return; if (chain && chain.who === h.id && !s[n + 2]) { if (no(chain.needs) === cur(s)) out.push([[...s.slice(0, n), ...hi(i + 1), 1], ['help', i]]); } else out.push([[...s.slice(0, n), ...hi(i + 1), s[n + 2]], ['help', i]]); }); return out;
  };
  return seek(T, { pos, t }, into(pos, [...who.map((g) => S[g.state || 'wait']), ...hi(no(h0)), freed ? 1 : 0]), { into, acts, done: (s) => s.slice(0, n).every((x) => x === 2) }, map, known);
}
const CREWMIX = [{ cut: 3, steps: 3, slack: 4, from: 5, to: 11 }, { cut: 2, steps: 4, slack: 3, from: 8, to: 17 }, { cut: 2, steps: 4, slack: 3, from: 12, to: 24 }];
/** The words of a need: which helper x, a lure y who is also on the map, and what is wrong. */
function needWords(f, ids, x, grade, rnd) { const y = pick(ids.filter((h) => h !== x), rnd), b = bi(grade); return { x: f.need === 'none' ? '' : x, y, bad: x ? pick(help(x).bad[b], rnd) : '', fine: help(y).fine[b] }; }
/** One mission of level 5. frames: ids of NEEDS. As mission(), with who[].need, helpers: [{ id, at }], chain: null | { who, needs, text }. */
export function crew({ grade = 6, k = 0, frames, warn, folk = [0, 1, 2], rnd = Math.random }) {
  const w = warning(warn), M = CREWMIX[k], fr = frames.map(needOf);
  for (let tries = 0; tries < 60000; tries++) {
    const T = town(w, rnd, { cut: M.cut, steps: M.steps, holes: 0, keep: 4 }), ids = mixed(Object.keys(HELPERS), rnd), helpers = ids.map((id, i) => ({ id, at: T.safe[i] })), used = new Set([T.shelter, T.origin, T.front[0], ...T.safe]), cells = mixed(T.at.map((_, i) => i).filter((i) => !used.has(i)), rnd), start = cells.pop(); if (cells.length < fr.length) continue;
    const xs = mixed(ids, rnd), who = fr.map((f, i) => { const m = needWords(f, ids, f.need === 'none' ? '' : xs[i], grade, rnd), g = FOLK[folk[i] % FOLK.length]; return { at: cells[i], need: m.x, m, id: f.id, text: f.text(m), name: g.name, looks: g.looks }; });
    if (who.some((g) => g.id === 'n5' && g.m.y === 'nurse')) continue;
    const needs = who.map((g) => g.need).filter(Boolean); if (new Set(needs).size < Math.min(2, needs.length)) continue; let chain = null; if (k === 2) { const a = pick(needs, rnd), b = pick(ids.filter((x) => x !== a), rnd); chain = { who: a, needs: b, text: chainText(a, b, grade) }; }
    // nobody is locked in on the beach or stands on the roof of the forest
    const inside = [...who.map((g) => g.at), ...(chain ? [helpers.find((h) => h.id === chain.who).at] : [])], named2 = [w.to, ...w.no]; if (inside.some((i) => named2.includes(T.at[i]) && !HOUSES.includes(T.at[i])) || !housed(T, inside, T.at.map((_, i) => i).filter((i) => !inside.includes(i) && !named2.includes(T.at[i])), rnd)) continue;
    const all = { pos: start, who, helpers, chain }, best = crewPlan(T, all); if (!best || best.moves < M.from || best.moves > M.to || !crewPlan(T, { ...all, t: M.slack }) || k && !who.some((g) => T.front.includes(g.at))) continue;
    const M2 = { warn: w.id, text: warnText(w, grade), flags: mixed([w.to, ...w.no], rnd).map((x) => T.at.indexOf(x)), town: T, start, who, helpers, chain, best: best.moves, road: null, pet: null }; if (k === 2 && lazy(M2) < best.moves + PLAN) continue; return M2;
  }
  throw new Error(`no crew for ${frames}`);
}
/** The words of a message that say whom they need. */
export function needWhy(g) { const mark = needOf(g.id).why[0][0](g.m); return { mark, line: `The message said "${mark}".` }; }

// ---------------------------------------------------------------- level 6: the great eruption
// One map for the whole visit. LAVA stays where it has been; the ASH is carried by the wind. Part 1: a warning with two dangers. Part 2: while somebody
// is in the truck, the wind changes: a new message, a new shelter, and a bus moves everybody who was safe already. Part 3: rain washes the ash away, and
// the last who needs help is Mira herself: she needs a helper first. Each part is made from the map as it is, so that everybody can always be saved.
export const FORCES = { lava: { id: 'lava', thing: 'the lava' }, ash: { id: 'ash', thing: 'the ash' } };
const HOMES = ['school', 'castle', 'library', 'station', 'lighthouse', 'hill', 'market', 'farm'];
const E6 = (id, bands, text, lava, ash) => ({ id, bands, text, why: { lava, ash } });
/** s: the shelter, x: where the lava goes, y: where the ash goes. */
export const ERUPTIONS = [
  E6('e1', 'A', (m) => `The great volcano is erupting! The lava is running down to ${the(m.x)}, and the wind is blowing the ash to ${the(m.y)}. Take everyone to ${the(m.s)}.`, (m) => `The lava is running down to ${the(m.x)}`, (m) => `blowing the ash to ${the(m.y)}`),
  E6('e2', 'A', (m) => `There are two dangers tonight! Keep away from ${the(m.y)}: the air is full of ash. Don't go near ${the(m.x)}: the lava is there. It is safe ${at(m.s)}.`, (m) => `Don't go near ${the(m.x)}`, (m) => `Keep away from ${the(m.y)}`),
  E6('e3', 'A', (m) => `The volcano is awake! Everybody is running to ${the(m.x)}, but the lava will be there soon. The ash is falling on ${the(m.y)}. Go to ${the(m.s)}!`, () => 'the lava will be there soon', (m) => `The ash is falling on ${the(m.y)}`),
  E6('e4', 'B', (m) => `The volcano has erupted again. While the lava is flowing towards ${the(m.x)}, the wind is carrying the ash to ${the(m.y)}. Everyone should gather ${at(m.s)}.`, (m) => `the lava is flowing towards ${the(m.x)}`, (m) => `carrying the ash to ${the(m.y)}`),
  E6('e5', 'B', (m) => `${up(the(m.s))} is the only place that is out of danger tonight. The lava has already reached ${the(m.x)}, and ${the(m.y)} is hidden under a cloud of ash.`, (m) => `The lava has already reached ${the(m.x)}`, (m) => `${the(m.y)} is hidden under a cloud of ash`),
  E6('e6', 'B', (m) => `Although the lava has not reached ${the(m.x)} yet, nobody should stay there. Avoid ${the(m.y)} as well, where the ash is falling. We will all meet ${at(m.s)}.`, () => 'nobody should stay there', (m) => `Avoid ${the(m.y)}`),
];
/** The wind has changed. o: the old shelter, s: the new one, x: the place the lava takes next. */
export const CHANGES = [
  E6('c1', 'A', (m) => `The wind has changed! The ash is coming to ${the(m.o)} now. The lava is close to ${the(m.x)}. Take everyone to ${the(m.s)} instead.`, (m) => `The lava is close to ${the(m.x)}`, (m) => `The ash is coming to ${the(m.o)} now`),
  E6('c2', 'A', (m) => `${up(the(m.o))} was safe this evening, but it isn't safe any more! The lava will reach ${the(m.x)} soon. Everybody must go to ${the(m.s)}.`, (m) => `The lava will reach ${the(m.x)} soon`, () => "it isn't safe any more"),
  E6('c3', 'A', (m) => `Stop! Don't drive to ${the(m.o)}! The wind is blowing the ash there. Don't go to ${the(m.x)}: the lava is near. The air is clean ${at(m.s)}.`, (m) => `Don't go to ${the(m.x)}`, (m) => `Don't drive to ${the(m.o)}`),
  E6('c4', 'B', (m) => `The wind has changed, so ${the(m.o)} is no longer safe. The lava will have reached ${the(m.x)} in a few minutes. Take everyone to ${the(m.s)} instead.`, (m) => `The lava will have reached ${the(m.x)}`, (m) => `${the(m.o)} is no longer safe`),
  E6('c5', 'B', (m) => `We thought that the ash would never reach ${the(m.o)}, but we were wrong. Since the lava is close to ${the(m.x)}, the only safe place is ${the(m.s)}.`, (m) => `the lava is close to ${the(m.x)}`, () => 'we were wrong'),
  E6('c6', 'B', (m) => `Unless the wind changes again, ${the(m.o)} will soon be under the ash. Meet ${at(m.s)} instead, and keep away from ${the(m.x)}, where the lava is going.`, (m) => `keep away from ${the(m.x)}`, (m) => `${the(m.o)} will soon be under the ash`),
];
/** Mira's own call: where she is and what is wrong. x: whom she needs, y: the other helper on the map. */
const Z = (id, bands, x, y, text, ...why) => ({ id, level: 6, bands, x, y, need: 'mira', text, why });
export const MIRAS = [
  Z('z1', 'A', 'firefighter', 'guard', (m) => `Help! It's me, Mira! I am ${at(m.p)}, up on the roof. The door is open, but I can't get down!`, () => "I can't get down", (m) => `I am ${at(m.p)}`),
  Z('z2', 'A', 'guard', 'firefighter', (m) => `It's me, Mira! I am ${at(m.p)}, and I can't open the door. I don't need a ladder. I need a key!`, () => 'I need a key', (m) => `I am ${at(m.p)}`),
  Z('z3', 'A', 'mechanic', 'nurse', (m) => `It's me, Mira! I was on my way to you, but now I am ${at(m.p)}. I feel fine, but a broken bus is blocking the way out!`, () => 'a broken bus is blocking the way out', (m) => `now I am ${at(m.p)}`),
  Z('z4', 'B', 'firefighter', 'guard', (m) => `It's Mira! I climbed onto the roof ${at(m.p)} to look at the volcano. The door isn't locked, but I can't get down again.`, () => "I can't get down again", (m) => `onto the roof ${at(m.p)}`),
  Z('z5', 'B', 'guard', 'firefighter', (m) => `It's Mira! I was mending the radio ${at(m.p)} when somebody locked the door. I won't need a ladder if you bring the key.`, () => 'somebody locked the door', (m) => `mending the radio ${at(m.p)}`),
  Z('z6', 'B', 'mechanic', 'nurse', (m) => `It's Mira! I stopped ${at(m.p)} to help, and now a broken bus is blocking the way out. Nobody is ill, so you needn't bring medicine.`, () => 'a broken bus is blocking the way out', (m) => `I stopped ${at(m.p)}`),
];
export const mira = (id) => MIRAS.find((f) => f.id === id), eruption = (id) => ERUPTIONS.find((f) => f.id === id), changeOf = (id) => CHANGES.find((f) => f.id === id), of6 = (list, grade) => byBand(list, grade);
const RELIEF = { A: 'Good news: it is raining, and the ash has gone! But the lava is still coming, and nobody knows where Mira is.', B: 'The rain has washed the ash away at last! But the lava has not stopped yet, and nobody has heard from Mira for an hour.' };
const NIGHTMIX = [{ lava: 1, ash: 2, slack: 3, from: 7, to: 13 }, { lava: 1, ash: 1, slack: 2, from: 6, to: 16 }, { lava: 2, ash: 0, slack: 3, from: 7, to: 20 }];
/** A place that is free now, may be taken and leaves the rest in one piece, also when the place `bare` (a shelter that will be under the ash) is gone. */
function spread(T, free, keep, from, rnd, bare = -1) {
  const list = mixed([...free].filter((i) => !keep.has(i) && from.some((j) => open(T, i, j, true))), rnd), road = (a, b) => open(T, a, b), first = [...keep][0];
  for (const i of list) { free.delete(i); if (joined(free, first, road) && whole(T, free, bare)) return i; free.add(i); } return -1;
}
/** Is the rest in one piece without place `bare`? */
const whole = (T, free, bare) => { if (bare < 0) return true; const rest = new Set(free); rest.delete(bare); return joined(rest, [...rest][0], (a, b) => open(T, a, b)); };
/** The free places that can be reached from a place. */
function around(T, gone, from) { const seen = new Set([from]), list = [from]; while (list.length) { const a = list.pop(); for (const b of NEAR[a]) if (!seen.has(b) && !gone.includes(b) && open(T, a, b)) { seen.add(b); list.push(b); } } return seen; }
/** Part k (0, 1, 2) of the long night. from: null, or { town, pos, lava: [places], ash: [places] } as it is now. frames: the ids of the messages (the last one of part 2: of MIRAS).
 *  Returns what mission() returns, and kinds: { place: 'lava' | 'ash' }, lava, ash, helpers. */
export function night({ grade = 6, k = 0, frames, script = 'e1', folk = [0, 1], from = null, groups = 2, rnd = Math.random }) {
  const M = NIGHTMIX[k];
  for (let tries = 0; tries < 60000; tries++) {
    const loose = Math.floor(tries / 300); let T, start, lava, ash, m = null, flags = [], text = '';
    if (!from) {
      const s = pick(HOMES, rnd), rest = mixed(Object.keys(PLACES).filter((x) => x !== s), rnd).slice(0, N - 1), ids = mixed([s, ...rest], rnd), roads = new Set(EDGES.map(([a, b]) => edge(a, b))), all = new Set(ids.map((_, i) => i)); let gone = 0; for (const [a, b] of mixed(EDGES, rnd)) { if (gone >= 2) break; roads.delete(edge(a, b)); if (joined(all, 0, (x, y) => roads.has(edge(x, y)))) gone += 1; else roads.add(edge(a, b)); }
      const [x, y] = mixed(ids.map((_, i) => i).filter((i) => i !== ids.indexOf(s)), rnd); if (NEAR[x].includes(y) || NEAR[ids.indexOf(s)].includes(x) || NEAR[ids.indexOf(s)].includes(y)) continue;
      T = { at: ids, roads, shut: new Set(), shelter: ids.indexOf(s), origin: x, gone: [y], front: [], due: [] }; lava = [x]; ash = [y]; m = { s, x: ids[x], y: ids[y] }; { const f = around(T, [x, y], T.shelter); if (f.size < N - 2 || !whole(T, f, T.shelter)) continue; } flags = mixed([T.shelter, x, y], rnd); text = eruption(script).text(m);
    } else {      // a map that has become too small: the wind and the rain clear some places again
      const less = Math.max(0, Math.floor((loose - 6) / 2)); T = { ...from.town, gone: [], front: [], due: [] }; ash = k === 2 ? [] : from.ash.slice(0, Math.max(0, from.ash.length - less)); lava = from.lava.slice(0, Math.max(1, from.lava.length - Math.max(0, less - (k === 2 ? 0 : 2)))); start = from.pos; T.origin = lava[0]; T.gone = [...lava, ...ash]; text = k === 2 ? RELIEF[band(grade)] : ''; }
    const free = around(T, [...lava, ...ash], from ? start : T.shelter), bare = k < 2 ? T.shelter : -1, keep = new Set(from ? [T.shelter, start] : [T.shelter]), kinds = {}; for (const i of lava) kinds[i] = 'lava'; for (const i of ash) kinds[i] = 'ash'; const cells = () => mixed([...free].filter((i) => !keep.has(i)), rnd);
    const f2 = frames[frames.length - 1], boss = k === 2 ? mira(f2) : null, helpers = []; if (boss) { const [a, b] = cells().filter((i) => i !== start || true); if (b === undefined) continue; helpers.push({ id: boss.x, at: a }, { id: boss.y, at: b }); keep.add(a); keep.add(b); }
    const steps = []; for (let i = 0; i < Math.max(M.lava, M.ash); i++) { if (i < M.lava) steps.push('lava'); if (i < M.ash) steps.push('ash'); } const L = [...lava], A = [...ash]; let n = 0;
    for (const s of steps) { const i = free.size > (k === 2 ? 4 : 5) ? spread(T, free, keep, s === 'lava' ? L : A, rnd, bare) : -1; if (i < 0) continue; (s === 'lava' ? L : A).push(i); kinds[i] = s; T.front.push(i); n += 1; T.due.push(STEP * n + (k ? 1 : 0)); }
    const soon = new Set([T.shelter, T.front[0], ...helpers.map((h) => h.at)]), list = mixed([...free, ...T.front].filter((i) => !soon.has(i)), rnd); if (!from) start = list.pop(); const spots = list.filter((i) => i !== start).slice(0, groups); if (spots.length < groups || start === undefined) continue; if (boss && !HOUSES.includes(T.at[spots[groups - 1]])) { spots.reverse(); if (loose < 12 && !HOUSES.includes(T.at[spots[groups - 1]])) continue; }
    if (groups === 1 && NEAR[start].includes(spots[0]) || groups > 1 && loose < 4 && T.front.length > 1 && !spots.some((i) => T.front.includes(i))) continue;
    const busy = new Set([start, T.shelter, ...T.gone, T.origin, ...spots, ...helpers.map((h) => h.at)]), who = []; for (let i = 0; i < groups; i++) {
      const g = FOLK[folk[i] % FOLK.length]; if (boss && i === groups - 1) { const mm = { p: T.at[spots[i]], x: boss.x, y: boss.y }; who.push({ at: spots[i], need: boss.x, m: mm, id: boss.id, text: boss.text(mm), name: 'Mira', looks: ['mira'], one: true }); continue; }
      const f = frame(frames[i]), all = fills(f, T, spots[i], busy); if (!all.length) break; const mm = pick(all, rnd); who.push({ at: spots[i], need: '', m: mm, id: f.id, text: f.text(mm), name: g.name, looks: g.looks });
    }
    if (who.length < groups) continue; const plan = { pos: start, who, helpers }, best = crewPlan(T, plan); if (!best || !crewPlan(T, { ...plan, t: Math.max(1, M.slack - loose) }) || loose < 3 && groups > 1 && (best.moves < M.from || best.moves > M.to)) continue;
    const M2 = { warn: 'night', script, m, text, flags, town: T, start, who, helpers, chain: null, best: best.moves, road: null, pet: null, kinds, lava, ash, part: k, news: null, why: m ? { [m.x]: { line: `The lava is going to ${the(m.x)}!`, mark: eruption(script).why.lava(m) }, [m.y]: { line: `The ash is falling on ${the(m.y)}!`, mark: eruption(script).why.ash(m) } } : null }; if (k !== 1 && loose < 4 && lazy(M2) < best.moves + PLAN - (loose > 1 ? 1 : 0)) continue; return M2;
  }
  throw new Error(`no night for ${frames} ${k}`);
}
/** The wind changes in the middle of part 2 (D: the drive as it is). Returns { id, text, flags, why, to, apply() }: apply() puts the new shelter and the new danger on the map. */
export function windChange(M, D, { grade = 6, id, rnd = Math.random }) {
  const T = D.T, c = changeOf(id), lava = Object.keys(M.kinds).map(Number).filter((i) => M.kinds[i] === 'lava' && D.covered(i)), old = T.shelter;
  for (let tries = 0; tries < 20000; tries++) {
    const loose = Math.floor(tries / 400), gone = [...lava, old], U = { ...T, gone, origin: lava[0], front: [], due: [] }, free = around(U, gone, D.pos), people = D.waiting.map((g) => g.at); if (loose < 20 && people.some((i) => !free.has(i))) continue; const can = [...free].filter((i) => i !== D.pos && i !== old && !people.includes(i)), good = can.filter((i) => HOMES.includes(T.at[i]) && M.kinds[i] !== 'ash'), fair = can.filter((i) => HOUSES.includes(T.at[i]) || ['hill', 'camp', 'harbour', 'field'].includes(T.at[i])), to = pick(good.length && loose < 12 ? good : fair.length && loose < 24 ? fair : can, rnd); if (to === undefined) continue;
    U.shelter = to; const keep = new Set([to, D.pos]), kinds = { [old]: 'ash' }; for (const i of lava) kinds[i] = 'lava';
    const x = spread(U, free, keep, lava, rnd); let third = x; if (x >= 0 && !(loose > 8)) { kinds[x] = 'lava'; U.front.push(x); U.due.push(D.t + (people.includes(x) ? 6 : 4) + (D.t ? 0 : 1)); } else { if (loose < 8) continue; third = mixed([...free].filter((i) => i !== to && i !== D.pos && !people.includes(i) && lava.some((j) => open(U, i, j, true))), rnd)[0] ?? mixed([...free].filter((i) => i !== to && i !== D.pos && !people.includes(i)), rnd)[0]; if (third === undefined) { if (loose < 30) continue; third = lava[lava.length - 1]; } else { kinds[third] = 'lava'; U.front.push(third); U.due.push(9999); } }
    const y = free.size > 5 ? spread(U, free, keep, [old], rnd) : -1; if (y >= 0 && loose < 6) { kinds[y] = 'ash'; U.front.push(y); U.due.push(D.t + 8); }
    const state = { pos: D.pos, t: D.t, who: D.who }, s = crewPlan(U, state), slack = Math.max(0, 2 - Math.floor(loose / 3)); if (!s || !crewPlan(U, { ...state, t: D.t + slack + 1 })) { if (loose < 40) continue; }
    const m = { o: T.at[old], s: T.at[to], x: T.at[third] }; if (new Set(Object.values(m)).size < 3) continue;
    return { id, m, to, text: c.text(m), flags: mixed([to, old, third], rnd), best: s ? s.moves : 0, why: { [m.x]: { line: `The lava is close to ${the(m.x)}!`, mark: c.why.lava(m) }, [m.o]: { line: `The ash is coming to ${the(m.o)}!`, mark: c.why.ash(m) } }, apply() { M.town = U; M.kinds = kinds; D.T = { ...U, due: [...U.due] }; } };
  }
  return null;
}
/** Where lava and ash are now: what the next part of the night starts from. */
export const stateOf = (M, D) => { const is = (k) => Object.keys(M.kinds).map(Number).filter((i) => M.kinds[i] === k && D.covered(i)); return { town: { ...M.town, shelter: D.T.shelter }, pos: D.pos, lava: is('lava'), ash: is('ash') }; };
/** The words that decide a message of level 6: Mira's call, or a place message. */
export const miraWhy = (g) => { const mark = mira(g.id).why[0](g.m); return { mark, line: `Mira said "${mark}".` }; };

// ---------------------------------------------------------------- the plan of a visit
/** The six messages of a visit in level 4, 5 or 6, the easy ones first (as plan()). */
export function plan2(level, grade, fresh, rnd = Math.random) {
  const mix = (a) => mixed(a, rnd), ids = (list, f) => byBand(list, grade).filter(f).map((x) => x.id);
  if (level === 4) { const [a, a2, a3] = fresh(ids(WHOSE, (f) => f.need === 'any' || f.need === 'stray'), 3), [b, b2] = mix(fresh(ids(WHOSE, (f) => f.need === 'fam'), 2)), [two, two2] = mix(fresh(ids(WHOSE, (f) => f.need === 'two'), 2)), [left] = ids(WHOSE, (f) => f.need === 'left'), end = rnd() < 0.5; return end ? [a, ...mix([two, a2]), ...mix([two2, b]), left] : [a, ...mix([two2, b]), ...mix([two, b2, a3])]; }
  if (level === 5) { const [n1, n2, more] = fresh(ids(NEEDS, (f) => f.need === 'name'), 3), [t1, t2, t3] = fresh(ids(NEEDS, (f) => f.need === 'think'), 3), [no] = fresh(ids(NEEDS, (f) => f.need === 'none'), 1); return [n1, ...mix([t1, no]), ...mix([n2, t2, t3 || more])]; }
  const word = fresh(ids(FRAMES, (f) => f.level === 2 && !f.rel), 3), rel = fresh(ids(FRAMES, (f) => f.rel), 2); return [word[0], rel[0], ...mix([word[1], rel[1]]), word[2], fresh(ids(MIRAS, () => true), 1)[0]];
}

// ---------------------------------------------------------------- the drive of levels 4-6
/** Level 4: who[] are the families at their houses; an animal is 'free', 'on', 'home' or 'gone'. */
export class PetDrive extends Drive {
  constructor(M, o = {}) { super({ ...M, pet: null }, o); this.M = M; this.animals = M.animals.map((a) => ({ ...a, state: 'free' })); }
  get aboard() { return this.animals.map((a, i) => i).filter((i) => this.animals[i].state === 'on'); }
  get on() { return this.aboard.map((i) => this.animals[i]); }
  get riders() { return []; }
  here(i = this.pos) { return this.animals.findIndex((a) => a.state === 'free' && a.at === i); }
  home(i = this.pos) { return this.who.findIndex((g) => g.at === i); }
  get hope() { return this.waiting.some((g) => { const a = this.animals[g.animal]; return a.state === 'on' || a.state === 'free' && way(this.T, this.pos, a.at, this.t); }); }
  get over() { return !this.waiting.length || this.left <= 0 || !this.hope; }
  tick() { const r = super.tick(); r.lost = []; r.ran = []; for (const i of r.took) { const k = this.here(i); if (k < 0) continue; const a = this.animals[k]; a.state = 'gone'; const g = this.who.find((q) => q.animal === k && q.state === 'wait'); if (g) { g.state = 'lost'; r.lost.push(g); } else r.ran.push(k); } return r; }
  /** At an animal: it jumps on. 'load' | 'full' | 'none'. */
  load() { const k = this.here(); if (k < 0) return { kind: 'none' }; if (this.on.length >= SEATS) return { kind: 'full' }; this.animals[k].state = 'on'; return { kind: 'load', i: k }; }
  /** Holds out animal i at a house, or lets it out at an empty place. 'right' | 'wrong' (a honk is lost) | 'done' (this family has its animal) | 'out'. */
  give(i) {
    const a = this.animals[i], h = this.home(); if (!a || a.state !== 'on') return { kind: 'none' }; if (h < 0) { if (this.here() >= 0) return { kind: 'busy' }; a.state = 'free'; a.at = this.pos; return { kind: 'out', i }; }
    const g = this.who[h]; if (g.state !== 'wait') return { kind: 'done', g }; if (this.horns > 0) this.horns -= 1; else this.spare -= 1; if (g.animal === i) { a.state = 'home'; g.state = 'saved'; return { kind: 'right', g, i }; } this.empty += 1;
    if (a.owner < 0) { a.state = 'gone'; } return { kind: 'wrong', g, i, home: a.owner < 0 };
  }
  best() { return carry(this.T, { pos: this.pos, t: this.t, who: this.who.map((g) => ({ at: g.at, from: this.animals[g.animal].at, state: g.state !== 'wait' ? 'saved' : this.animals[g.animal].state === 'on' ? 'on' : 'wait' })) }); }
}
/** Levels 5 and 6: one helper beside the driver. */
export class CrewDrive extends Drive {
  constructor(M, o = {}) { super(M, o); this.helpers = M.helpers || []; this.chain = M.chain || null; this.help = ''; this.freed = !M.chain; }
  /** Can the truck still get to a group that waits, and to the helper it needs? */
  get hope() { const to = (i) => !!way(this.T, this.pos, i, this.t), man = (id) => { if (!id || id === this.help) return true; const h = this.helpers.find((x) => x.id === id); return !!h && to(h.at) && (!this.chain || this.freed || this.chain.who !== id || man(this.chain.needs)); }; return this.waiting.some((g) => to(g.at) && man(g.need)); }
  helperAt(i = this.pos) { return this.helpers.find((h) => h.at === i && h.id !== this.help) || null; }
  /** At a helper: he gets in, and the last one walks home. 'help' (h, last, freed) | 'stuck' (he needs somebody first) | 'none'. */
  board() { const h = this.helperAt(); if (!h) return { kind: 'none' }; if (this.chain && this.chain.who === h.id && !this.freed) { if (this.help !== this.chain.needs) return { kind: 'stuck', h, needs: this.chain.needs }; this.freed = true; const last = this.help; this.help = h.id; return { kind: 'help', h, last, freed: true }; } const last = this.help; this.help = h.id; return { kind: 'help', h, last, freed: false }; }
  horn() {
    const g = this.waiting.find((x) => x.at === this.pos); if (!g || !g.need || g.need === this.help || this.pos === this.T.shelter || this.on.length >= SEATS || this.left <= 0) return super.horn();
    if (this.horns > 0) this.horns -= 1; else this.spare -= 1; this.empty += 1; return { kind: 'need', g, with: this.help };
  }
  best() { return crewPlan(this.T, { pos: this.pos, t: this.t, who: this.who, helpers: this.helpers, chain: this.chain, help: this.help, freed: this.freed }); }
}
/** How many moves somebody needs who understands everything and always drives to the nearest place that helps (99: she loses somebody). The last mission
 *  of the levels 4-6 is made so that this is not good enough for the star of the skill: she has to look at the whole map first. */
export function lazy(M) {
  const pet = !!M.animals, D = pet ? new PetDrive(M, { spare: 9 }) : new CrewDrive(M, { spare: 9 }), at = (id) => D.helpers.find((h) => h.id === id).at;
  for (let n = 0, aim = -1; n < 70 && !D.over; n++) {
    const goals = []; if (pet) { const h = D.home(), g = h >= 0 ? D.who[h] : null; if (g && g.state === 'wait' && D.aboard.includes(g.animal)) { D.give(g.animal); continue; } const k = D.here(); if (k >= 0 && D.on.length < SEATS && D.waiting.some((q) => q.animal === k)) { D.load(); continue; } for (const q of D.waiting) { const a = D.animals[q.animal]; if (a.state === 'on') goals.push(q.at); else if (D.on.length < SEATS) goals.push(a.at); } }
    else { const g = D.waiting.find((q) => q.at === D.pos && (!q.need || q.need === D.help)), h = D.helperAt(), want = (id) => D.waiting.some((q) => q.need === id); if (g && D.on.length < SEATS && D.pos !== D.T.shelter) { D.horn(); continue; } if (h && (D.chain && !D.freed ? (h.id === D.chain.needs && D.help !== h.id && (want(h.id) || want(D.chain.who))) || (h.id === D.chain.who && D.help === D.chain.needs) || (h.id !== D.chain.who && want(h.id)) : want(h.id)) && !want(D.help)) { D.board(); continue; }
      if (D.on.length < SEATS) for (const q of D.waiting) goals.push(!q.need || q.need === D.help ? q.at : at(D.chain && !D.freed && q.need === D.chain.who && D.help !== D.chain.needs ? D.chain.needs : q.need)); if (D.on.length && !goals.length) goals.push(D.T.shelter); }
    const ways = goals.filter((i) => i !== D.pos).map((i) => way(D.T, D.pos, i, D.t)).filter((x) => x && x.length).sort((a, b) => a.length - b.length), w = ways.find((x) => x[x.length - 1] === aim) || ways[0] || (D.on.length && !pet ? way(D.T, D.pos, D.T.shelter, D.t) : null); if (!w || !w.length) return 99; aim = w[w.length - 1]; D.go(w[0]);
  }
  return D.over && D.who.every((g) => g.state === 'saved') ? D.t : 99;
}
Object.assign(says, {
  onto: (a) => `${up(a.kind === 'sheep' ? 'the sheep' : `the ${a.kind}`)} with the ${a.wear} jumps onto your truck!`, noAnimal: () => 'There is no animal here.', packed: () => 'Your truck is full. Take one home first!', which: () => 'Which animal is theirs? Choose one.', letOut: (a) => `The ${a.kind} jumps down and waits here.`, busy: () => 'There is another animal here already.', nothing: () => 'You have no animal for them yet.',
  mineBack: () => 'Thank you, we have our own animal back!', notOurs: (a) => `That isn't the right ${a.kind}!`, walks: (a) => `The ${a.kind} with the ${a.wear} runs home alone.`, flown: (g, a) => `A helicopter has picked up ${ofWhom(g.name)} ${a.kind}. It is safe.`, yours: (a, his = false) => `Yes, this ${a.kind} is ${his ? 'his' : 'ours'}! Thank you so much!`,
  inTruck: (id, last) => (last ? `${up(help(id).name)} gets in, and ${help(last).name} walks home.` : `${up(help(id).name)} gets in beside you.`), stuck: (id) => `${up(help(id).name)} can't come with you yet!`, freed: (id) => `Thank you! Now ${help(id).name} can come with you.`, sad: (h) => (h ? `${up(help(h).name)} can't help them here!` : "They can't come out yet!"),
  bus: (id) => `The bus is taking everybody to ${the(id)}.`, noPet: () => 'There is no animal there.', noHelp: () => 'Choose a helper, or the people themselves.', nobody: () => 'Nobody is waiting here. Drive on!', miraIn: () => 'Thank you! Now I can help you again.',
  lostMira: () => 'A helicopter has picked up Mira. She is safe.', out4: () => 'You have no more tries. The helicopter will take the others home.', late4: () => 'It is too late to reach them. The helicopter will take them home.',
});
/** What six messages of level 4-6 look like without a picture (tests/deep_print.mjs, the blind test). */
const plainMap = (T) => { const line = (y) => T.at.slice(y * COLS, y * COLS + COLS).map((x, i) => x.padEnd(11) + (i < COLS - 1 ? (T.roads.has(edge(y * COLS + i, y * COLS + i + 1)) ? '-- ' : '   ') : '')).join(''); return [0, 1, 2].map((y) => line(y) + (y < 2 ? '\n   ' + T.at.slice(0, COLS).map((_, i) => (T.roads.has(edge(y * COLS + i, y * COLS + COLS + i)) ? '|' : ' ').padEnd(14)).join('') : '')).join('\n   '); };
function sample2(level, grade, rnd) {
  const out = [], fresh = (list, k) => mixed(list, rnd).slice(0, k), ids = plan2(level, grade, fresh, rnd), warns = mixed(WARNINGS, rnd); let from = null;
  for (let k = 0; k < 3; k++) {
    const [a, b] = partOf(level, k), o = { grade, k, frames: ids.slice(a, b), warn: warns[k].id, folk: [a, a + 1, a + 2], rnd }, T0 = (M) => M.town.at;
    if (level === 4) { const M = pets(o), list = M.animals.map((x) => `the ${x.kind} with the ${x.wear} (${at(T0(M)[x.at])})`).sort().join('; '); M.who.forEach((g) => out.push({ id: g.id, ask: `Animals on the map: ${list}\n   Families: ${M.who.map((q) => q.name).join(', ')}\n   ${M.who.length > 1 ? `All messages: ${M.who.map((q) => `[${q.name}] ${q.text}`).join(' ')}\n   ` : ''}${g.name} say: ${g.text}\n   Which animal is theirs?`, answer: `the ${M.animals[g.animal].kind} with the ${M.animals[g.animal].wear}` })); continue; }
    if (level === 5) { const M = crew(o), list = M.helpers.map((h) => `${help(h.id).name} (with ${help(h.id).thing})`).join(', '); M.who.forEach((g) => out.push({ id: g.id, ask: `Helpers on the map: ${list}\n   ${g.name} say: ${g.text}\n   Whom do they need first? (one helper, or nobody)`, answer: g.need || 'nobody' })); if (M.chain) out.push({ id: 'chain', ask: `Helpers on the map: ${list}\n   ${up(help(M.chain.who).name)} says: ${M.chain.text}\n   Whom does this helper need first?`, answer: M.chain.needs }); continue; }
    const M = night({ ...o, script: fresh(of6(ERUPTIONS, grade).map((x) => x.id), 1)[0], from }), D = new CrewDrive(M); if (k === 0) out.push({ id: M.script, ask: `WARNING: ${M.text}\n   Where do you take everybody? ${M.flags.map((i) => T0(M)[i]).join(' / ')}`, answer: M.m.s });
    M.who.forEach((g, i) => out.push({ id: g.id, ask: `${i ? 'The same map.' : `The map (north is up, -- and | are roads):\n   ${plainMap(M.town)}`}\n   ${g.name} ${g.one ? 'says' : 'say'}: ${g.text}\n   Where ${g.one ? 'is she' : 'are they'} now?${g.need ? `\n   And whom does she need first: ${M.helpers.map((h) => `${help(h.id).name} (with ${help(h.id).thing})`).join(' or ')}?` : ''}`, answer: T0(M)[g.at] + (g.need ? ' / ' + g.need : '') }));
    if (k === 1) { const c = windChange(M, D, { grade, id: fresh(of6(CHANGES, grade).map((x) => x.id), 1)[0], rnd }); if (c) { out.push({ id: c.id, ask: `NEWS: ${c.text}\n   Where do you take everybody now? ${c.flags.map((i) => T0(M)[i]).join(' / ')}`, answer: c.m.s }); c.apply(); } }
    let guard = 0; while (!D.over && guard++ < 60) { const s = D.best(); if (!s || !s.plan.length) break; const x = s.plan[0]; if (typeof x === 'number') D.go(x); else if (x[0] === 'horn') D.horn(); else D.board(); } from = stateOf(M, D);
  }
  return out;
}
