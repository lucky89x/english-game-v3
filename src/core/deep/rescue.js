// (22/12, turn 142) Rescue Run, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.6), levels 1-3. Pure rules and sentences; the board is
// ui/deep/rescue.js. Pattern: core/deep/shroom.js. Do not import explain.js or tasks.js here (they read this file).
//
// A visit has three missions with 1, 2 and 3 groups of people (6 groups, 5 for the prize). A mission: a WARNING says where the shelter is (three
// flags on the map); RADIO messages say where the groups are; then the child DRIVES on a map of 4 x 3 places, one road = one move. Nobody can be
// seen on the map: at a place she honks, and a mission has only as many honks as groups (one spare for the whole visit), so driving round and
// honking everywhere saves nobody. The danger takes one more place every STEP moves and shows its next places with the moves that are left.
// Nothing runs by a clock: a move is time. Who is not reached in time flies away with a helicopter: nobody is ever hurt.
// THE LURE RULE: a message names a second place, or it does not name the right place at all ("just north of the mill"), so finding a place name in
// it is not enough. The solver keeps only towns where everybody can be saved although some moves are lost; in the last mission "always the nearest
// group first" loses somebody. A new level: a row in LEVELS, its frames in FRAMES (level: 4) and, when it needs more, a rule in mission().

export const TITLE = 'Rescue Run', COLS = 4, ROWS = 3, N = COLS * ROWS, MISSIONS = 3, GROUPS = 6, NEED = 5, SEATS = 2, STEP = 3, SKILL_EXTRA = 4;
export const LEVELS = [
  { en: 'Where are they?', vi: 'Họ đang ở đâu?', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một lời nhắn nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 4 lượt',
    idea: { en: 'They say "just north of the mill". So they are not at the mill!', vi: '"Just north of the mill": họ ở chỗ ngay phía bắc cối xay, không phải ở cối xay.' } },
  { en: 'Not there any more', vi: 'Không còn ở đó nữa', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một lời nhắn nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 4 lượt',
    idea: { en: 'People walk away. Where were they this morning? Where are they now?', vi: 'Người ta đi chỗ khác rồi: "were" là lúc nãy, "are" là bây giờ. Cũng có người vẫn ở yên!' } },
  { en: 'Broken roads', vi: 'Đường bị hỏng', goal: 'Cứu 5 trên 6 nhóm', clean: 'Không hiểu nhầm một lời nhắn nào', skill: 'Cứu cả 6 nhóm, đi thừa không quá 4 lượt',
    idea: { en: 'Your map is old. Listen to the radio: which road is closed today?', vi: 'Bản đồ của con là bản cũ. Nghe đài xem hôm nay đường nào không đi được.' } },
];
export const HELPER = { en: 'I will underline the important words and give you one more honk.', vi: 'Cô Mira gạch chân những chữ quan trọng và cho thêm một lần bóp còi. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'honk:bóp còi; tiếng còi xe|honks:lần bóp còi|siren:còi báo động|alarm:chuông báo động|gather:tập trung lại|temperature:nhiệt độ|helicopter:máy bay trực thăng|damaged:bị hư hỏng|actually:thật ra|campers:những người cắm trại|rescue:cứu, giải cứu|mission:nhiệm vụ|useless:vô dụng, không có tác dụng|erupt:phun trào|erupted:đã phun trào|lava:dung nham|shelter:chỗ trú ẩn|upstairs:lên tầng trên|cliff:vách đá|landslide:vụ sạt lở đất|mended:đã sửa xong|repaired:đã sửa xong|blocked:bị chặn|cracks:những vết nứt|mill:cối xay gió|lighthouse:ngọn hải đăng|north:hướng bắc (phía trên bản đồ)|south:hướng nam (phía dưới bản đồ)|east:hướng đông (bên phải bản đồ)|west:hướng tây (bên trái bản đồ)|stop:chặng, điểm dừng; dừng lại|stops:chặng, điểm dừng';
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
export const dueAt = (T, i) => (i === T.origin ? 0 : T.front.includes(i) ? T.due[T.front.indexOf(i)] : Infinity);
const joined = (cells, from, road) => { const seen = new Set([from]), list = [from]; while (list.length) { const a = list.pop(); for (const b of NEAR[a]) if (cells.has(b) && !seen.has(b) && road(a, b)) { seen.add(b); list.push(b); } } return seen.size === cells.size; };
/** A town: which place stands where, the roads, where the danger starts and how it goes on. There is always a way from every free place to the shelter. */
function town(w, rnd, { cut, steps, holes }) {
  for (;;) {
    const ids = mixed([w.to, ...w.no, ...mixed(Object.keys(PLACES).filter((x) => x !== w.to && !w.no.includes(x)), rnd).slice(0, N - 3)], rnd), roads = new Set(EDGES.map(([a, b]) => edge(a, b))), all = new Set(ids.map((_, i) => i));
    let gone = 0; for (const [a, b] of mixed(EDGES, rnd)) { if (gone >= cut) break; roads.delete(edge(a, b)); if (joined(all, 0, (x, y) => roads.has(edge(x, y)))) gone += 1; else roads.add(edge(a, b)); }
    const T = { at: ids, roads, shut: new Set(), shelter: ids.indexOf(w.to), origin: ids.indexOf(w.no[0]), front: [], due: [] };
    if (holes) {      // a - b (and a - c) cannot be used: a must have two roads
      const a = pick(ids.map((_, i) => i).filter((i) => NEAR[i].filter((j) => open(T, i, j)).length > 1 && i !== T.origin), rnd), [b, c] = mixed(NEAR[a].filter((j) => open(T, a, j)), rnd); T.hole = { a, b, c }; T.shut.add(edge(a, b)); if (holes > 1) T.shut.add(edge(a, c));
    }
    const free = new Set(all); free.delete(T.origin); const ok = () => joined(free, T.shelter, (x, y) => open(T, x, y)); if (!ok()) continue;
    while (T.front.length < steps) {
      const next = mixed([...free].filter((i) => i !== T.shelter && [T.origin, ...T.front].some((j) => open(T, i, j, true))), rnd).find((i) => { free.delete(i); if (ok()) return true; free.add(i); return false; });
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
  /** Can the truck still get to one of the groups that wait? */
  get hope() { return this.waiting.some((g) => way(this.T, this.pos, g.at, this.t)); }
  get over() { return !this.on.length && (!this.waiting.length || this.left <= 0 || !this.hope); }
  covered(i) { return dueAt(this.T, i) <= this.t; }
  /** The next places of the danger: [{ at, in: moves }]. */
  next(n = 3) { return this.T.front.map((i) => ({ at: i, in: dueAt(this.T, i) - this.t })).filter((x) => x.in > 0).slice(0, n); }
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
    this.pos = i; const out = { kind: 'go', saved: [], ...this.tick(), pet: null }; if (i === T.shelter) for (const g of this.on) { g.state = 'saved'; out.saved.push(g); }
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
  const out = [], used = mixed(WARNINGS, rnd).slice(0, 3), ids = plan(level, grade, (list, k) => mixed(list, rnd).slice(0, k), rnd), roads = mixed(roadsOf(grade), rnd); let n = 0;
  used.forEach((w, k) => {
    const M = mission({ level, grade, k, frames: ids.slice(n, n + k + 1), warn: w.id, folk: [n, n + 1, n + 2], road: level >= 3 ? roads[k].id : null, rnd }), T = M.town; n += k + 1; const line = (y) => T.at.slice(y * COLS, y * COLS + COLS).map((x, i) => x.padEnd(11) + (i < COLS - 1 ? (T.roads.has(edge(y * COLS + i, y * COLS + i + 1)) ? '-- ' : '   ') : '')).join('');
    const map = [0, 1, 2].map((y) => line(y) + (y < 2 ? '\n   ' + T.at.slice(0, COLS).map((_, i) => (T.roads.has(edge(y * COLS + i, y * COLS + COLS + i)) ? '|' : ' ').padEnd(14)).join('') : '')).join('\n   ');
    out.push({ id: `${w.id}`, ask: `WARNING: ${M.text}\n   Where do you take everybody? ${M.flags.map((i) => T.at[i]).join(' / ')}`, answer: w.to }); M.who.forEach((g, i) => out.push({ id: g.id, ask: `${i ? 'The same map.' : `The map (north is up, -- and | are roads):\n   ${map}`}\n   ${g.name} say: ${g.text}\n   Where are they now?`, answer: T.at[g.at] }));
    if (M.road) out.push({ id: M.road.id, ask: `The same map. The radio says: ${M.road.text}\n   Which road or roads can you NOT use?`, answer: M.road.shut.map((e) => e.split('-').map((i) => T.at[i]).join(' - ')).join(' and ') });
  });
  return out;
}
