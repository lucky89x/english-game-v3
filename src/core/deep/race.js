// (23/12, turn 143) Kart Race, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.19), levels 1-4. Pure rules, no three.js and no DOM: the track, the
// race itself (raceSim: the kart, the rivals, the things on the road, drift, shield, shots), and the texts of the pit stop. ui/race3d.js draws it,
// ui/deep/race.js draws what lies on the picture, ui/deep/race_pit.js the pit. The players of tests/game_race.test.mjs drive the same raceSim.
//
// No English while the kart moves (the father's decision). Levels 2 and 3 have ONE stop after lap 2, with the clock and all karts standing still: two short
// texts, one about the weather (which tyres), one about the kart (which part). What the text says then really happens on the last lap.
// THE LURE RULE: every text also names a second weather (or a second trouble) that is over, or not coming, so one good word is not enough. The words that
// decide stand at the beginning in about half of the texts. No text names a tyre or a part, and what the child sees outside is not what will come.
import { pickFresh } from '../levels.js';

export const LAPS = 3, HALF = 6.3, LANES = [-3.75, 0, 3.75];
export const LEVELS = [
  { en: 'Three fast laps', vi: 'Ba vòng đua', goal: 'Về nhất hoặc nhì', clean: 'Chạm cọc nhiều nhất 2 lần', skill: 'Chạy qua 18 vạch xanh tăng tốc',
    idea: { en: 'Drive over the blue arrows to go faster. Watch out for the cones!', vi: 'Chạy lên mũi tên xanh để tăng tốc, và nhớ tránh cọc. Vạch xanh nằm ở làn nào, con nhìn trước nhé.' } },
  { en: 'The pit stop', vi: 'Vào trạm dừng', goal: 'Về nhất hoặc nhì', clean: 'Chọn đúng cả lốp và đồ lắp thêm', skill: 'Về nhất, chạm cọc nhiều nhất 2 lần',
    idea: { en: 'You stop after lap two. Read the message, then choose tyres and a part!', vi: 'Hết vòng 2 xe vào trạm. Đọc kỹ thời tiết và bệnh của xe rồi chọn lốp, chọn đồ: vòng cuối sẽ đúng như lời nhắn.' } },
  { en: 'Drift and shield', vi: 'Trượt cua và khiên', goal: 'Về nhất hoặc nhì', clean: 'Chọn đúng cả lốp và đồ lắp thêm', skill: 'Khiên chặn 1 phát bắn, 4 lần trượt có lửa',
    idea: { en: 'Slide in a bend, then let go and fly! Keep a shield for the shots.', vi: 'Vào cua giữ phím ↓ cùng phím lái, thả ra là tăng tốc. Giữ sẵn khiên: xe sau có thể bắn con.' } },
  { en: 'The Grand Prix', vi: 'Giải đua lớn', goal: 'Cúp vàng hoặc cúp bạc sau hai cuộc đua', clean: 'Chọn đúng ít nhất 5 trong 6 món', skill: 'Cúp vàng, chạm cọc nhiều nhất 7 lần',
    idea: { en: 'Two short races, one cup! Read about your rival and choose a plan.', vi: 'Hai cuộc đua ngắn, cộng điểm lấy cúp. Đọc kỹ về đối thủ mạnh nhất rồi chọn kế hoạch để thắng bạn ấy.' } },
];
export const HELPER = { en: 'I will underline the important words in the messages for you.', vi: 'Trong lời nhắn, những chữ quan trọng được gạch chân, và các xe kia chạy chậm hơn một chút. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'kart:xe đua nhỏ|karts:những chiếc xe đua nhỏ|lap:vòng đua|laps:những vòng đua|pit:trạm dừng (đua xe)|tyre:lốp xe|tyres:lốp xe|grooved:có rãnh|groove:rãnh|smooth:trơn, nhẵn, trôi chảy|chunky:gai to, dày|fan:cái quạt|springs:lò xo|spring:lò xo; mùa xuân|petrol:xăng|tank:bình (xăng)|engine:động cơ, máy|bumpy:xóc, lồi lõm|bumpier:xóc hơn|bump:chỗ xóc, ụ đất|bumps:những chỗ xóc|holes:những cái lỗ, ổ gà|lorry:xe tải|lorries:xe tải|earth:đất; Trái Đất|shower:cơn mưa rào|showers:những cơn mưa rào|needle:kim (đồng hồ); cái kim|pipe:ống nước|shield:cái khiên|shots:những phát bắn|bend:khúc cua|slide:trượt|sliding:đang trượt|muddy:lầy bùn|mud:bùn|cones:cọc giao thông|arrows:mũi tên|stall:quầy hàng|jumping:đang nhảy|unless:trừ khi|luckily:may thay|although:mặc dù|however:tuy nhiên|bluer:xanh hơn|hotter:nóng hơn|drying:đang làm khô|dropping:đang làm rơi|crossing:đang băng qua|cover:phủ lên|covered:bị phủ đầy|filled:đã đổ đầy; đã lấp|heavily:nặng hạt; nặng nề|gone:đã hết, đã đi|onto:lên trên|smoke:khói|message:lời nhắn|part:đồ lắp thêm; phần|drift:trượt cua|boost:cú tăng tốc|prix:giải (trong Grand Prix: giải đua lớn)|podium:bục nhận giải|rival:đối thủ|ahead:ở phía trước|rivals:các đối thủ|plan:kế hoạch|champion:nhà vô địch|rocket:tên lửa|balls:quả bóng|practising:đang luyện tập|practised:đã luyện tập|slower:chậm hơn|tie:hoà điểm|bronze:đồng (huy chương)|throws:ném|bored:chán|power:sức, năng lượng|flies:bay; ruồi|washed:đã rửa, đã cuốn';
export const NAMES = ['Leo', 'Marina', 'Rowan', 'Kamal', 'Turbo', 'Comet', 'Duke', 'Tilly', 'Jett'];
/** The host of each track: who speaks in the pit. */
export const HOST = { village: 'Leo', harbor: 'Marina', forest: 'Rowan', desert: 'Kamal', city: 'Turbo', dream: 'Comet' };

// ---------------------------------------------------------------- the pit: tyres, parts, texts
export const TYRES = { grooved: { en: 'grooved tyres', vi: 'lốp có rãnh', does: 'đẩy nước ra', cond: 'wet' }, smooth: { en: 'smooth tyres', vi: 'lốp trơn', does: 'bám đường khô', cond: 'dry' }, chunky: { en: 'chunky tyres', vi: 'lốp gai to', does: 'bám bùn, đất mềm', cond: 'mud' } };
export const PARTS = { fan: { en: 'a fan', vi: 'cái quạt', does: 'thổi mát máy', cond: 'hot' }, can: { en: 'a petrol can', vi: 'can xăng', does: 'đổ thêm xăng', cond: 'low' }, springs: { en: 'new springs', vi: 'lò xo mới', does: 'đỡ xóc', cond: 'bumpy' } };
export const CONDS = { wet: 'Vòng cuối đường ướt', dry: 'Vòng cuối đường khô', mud: 'Vòng cuối đầy bùn', hot: 'Máy quá nóng', low: 'Xe sắp hết xăng', bumpy: 'Đường rất xóc' };
/** Which thing is right for a state of the road or the kart. */
export const RIGHT = Object.fromEntries([...Object.entries(TYRES), ...Object.entries(PARTS)].map(([k, x]) => [x.cond, k]));
// id, what will be on the last lap, how it looks now (sun, cloud, rain, damp = grey and a wet road, washed = sun and a wet road), the lure, the text, the words that decided it, * = the deciding words come first
const T = (id, cond, now, lure, text, key) => ({ id, cond, now, lure, text, key, a: RIGHT[cond] }), P = (id, cond, lure, text, key) => ({ id, cond, lure, text, key, a: RIGHT[cond] });
export const WEATHER = {
  A: [
    T('a01', 'wet', 'sun', 'smooth', 'The sun is shining now. But look at those dark clouds! It is going to rain on the last lap.', 'going to rain on the last lap'),
    T('a02', 'wet', 'rain', 'smooth', 'The sun will come out again, but not before the race is over. It is still raining hard.', 'not before the race is over'),
    T('a03', 'wet', 'sun', 'smooth', 'The road is nice and dry now. But a lorry is going to wash it with a lot of water before the last lap.', 'wash it with a lot of water'),
    T('a04', 'wet', 'cloud', 'chunky', 'Take your umbrella, because the rain is coming! There was mud on the road this morning, but we cleaned it.', 'the rain is coming'),
    T('a05', 'dry', 'rain', 'grooved', 'It is raining now, but it will stop in a minute. The sun will dry the road before the last lap.', 'The sun will dry the road'),
    T('a06', 'dry', 'cloud', 'grooved', 'The road will be dry for the last lap. I can see rain over the hills, but it is going away from us.', 'The road will be dry'),
    T('a07', 'dry', 'sun', 'chunky', 'There was a lot of mud here yesterday. We cleaned the road this morning, and now the sun is shining.', 'We cleaned the road'),
    T('a08', 'dry', 'washed', 'grooved', "The sun and the wind are drying the road very fast. It rained all morning, but you won't need an umbrella on the last lap.", 'are drying the road'),
    T('a09', 'mud', 'sun', 'smooth', "The sun is hot, and it won't rain today. But the farm lorries are dropping mud all over the road!", 'dropping mud all over the road'),
    T('a10', 'mud', 'damp', 'grooved', 'The rain is over, so forget about the water. But twenty cows are walking across the road, and they are bringing mud with them!', 'bringing mud with them'),
    T('a11', 'mud', 'cloud', 'grooved', "The last lap is going to be very muddy! It rained a lot last night, but it won't rain again today.", 'very muddy'),
    T('a12', 'mud', 'sun', 'smooth', "Be careful: there will be soft brown mud on the road! The sun is strong today, but it can't dry the road before the last lap.", 'soft brown mud on the road'),
  ],
  B: [
    T('b01', 'wet', 'sun', 'smooth', "The sun has come out, but it won't stay for long. The radio says there will be heavy showers before you finish the last lap.", 'heavy showers before you finish'),
    T('b02', 'wet', 'damp', 'smooth', "The rain has just stopped. The road won't be dry unless the wind gets stronger, and there is no wind at all.", "won't be dry unless"),
    T('b03', 'wet', 'sun', 'chunky', "They are washing the road right now, and the water won't have time to dry. That is because it was so muddy this morning.", "the water won't have time to dry"),
    T('b04', 'wet', 'sun', 'smooth', "Water from a broken pipe is running across the road. Although the sky is clear and sunny, the last lap won't be dry.", 'Water from a broken pipe'),
    T('b05', 'dry', 'rain', 'grooved', "It has been raining since nine o'clock, but it is going to stop soon. The road will be dry again when you start the last lap.", 'The road will be dry again'),
    T('b06', 'dry', 'cloud', 'grooved', 'If those dark clouds came this way, we would all get wet. Luckily, the wind is blowing them away from us.', 'blowing them away from us'),
    T('b07', 'dry', 'sun', 'chunky', 'The lorries that left mud on the road yesterday have gone. All the mud has been taken away, and it is a lovely sunny day.', 'All the mud has been taken away'),
    T('b08', 'dry', 'washed', 'grooved', 'The sun is getting stronger, so the road will be dry when you start the last lap. The shower was heavy, but it is over.', 'the road will be dry'),
    T('b09', 'mud', 'sun', 'smooth', "There isn't a cloud in the sky, so it will stay sunny. However, the lorries that are crossing the road are covered in mud, and it is falling off.", 'covered in mud, and it is falling off'),
    T('b10', 'mud', 'damp', 'grooved', "It has stopped raining, so water isn't the problem any more. Soft earth from the hill is sliding onto the road.", 'Soft earth from the hill'),
    T('b11', 'mud', 'sun', 'smooth', 'Soft brown earth will cover the road on the last lap, and nobody has time to clean it up. The sky has never been bluer!', 'Soft brown earth will cover the road'),
    T('b12', 'mud', 'cloud', 'grooved', "If it rained heavily, the road would be clean again. But no rain is coming, and a lorry has just left a lot of mud on it.", 'just left a lot of mud on it'),
  ],
};
export const TROUBLE = {
  A: [
    P('p01', 'hot', 'can', "We have a lot of petrol, so don't worry about that. But the engine is too hot. Look at the smoke!", 'the engine is too hot'),
    P('p02', 'hot', 'springs', 'The engine gets too hot when you go fast. There were holes in the road, but we filled them this morning.', 'The engine gets too hot'),
    P('p03', 'hot', 'can', "Can you smell petrol? That is only my old lamp. But don't touch the engine: you can cook an egg on it!", 'you can cook an egg on it'),
    P('p04', 'low', 'fan', 'The engine was too hot this morning, but I repaired it. Now there is another problem: the tank is almost empty!', 'the tank is almost empty'),
    P('p05', 'low', 'springs', 'There is only a little petrol in the tank. The bumps on the road are very small, so forget about them.', 'only a little petrol'),
    P('p06', 'low', 'fan', "You can't finish the race with so little petrol! That smoke isn't from your engine. It is from the food stall.", 'so little petrol'),
    P('p07', 'bumpy', 'can', 'The tank is full. But there are a lot of holes in the road, and the kart will jump like a frog!', 'a lot of holes in the road'),
    P('p08', 'bumpy', 'fan', "Your kart is jumping up and down on every stone! The engine is fine, and it isn't hot at all.", 'jumping up and down on every stone'),
    P('p09', 'bumpy', 'fan', 'The engine was hot, but it is nice and cool now. The lorries broke the road, and the last lap is full of bumps.', 'full of bumps'),
  ],
  B: [
    P('q01', 'hot', 'can', 'There is enough petrol for ten more laps. What worries me is the engine: it has been getting hotter since the start.', 'getting hotter since the start'),
    P('q02', 'hot', 'springs', 'If the engine gets any hotter, it will stop before the finish line. The road is a little bumpy, but that has never hurt a kart.', 'If the engine gets any hotter'),
    P('q03', 'hot', 'can', 'I thought we were running out of petrol, but the needle was broken. The smoke is real, though: the engine is far too hot.', 'the engine is far too hot'),
    P('q04', 'low', 'fan', "The engine was getting too hot on the first lap, but I have repaired it. With so little petrol, though, you won't reach the finish line.", 'With so little petrol'),
    P('q05', 'low', 'springs', "We have used more petrol than we planned, and the tank is nearly empty. The holes in the road have been filled, so don't worry about them.", 'the tank is nearly empty'),
    P('q06', 'low', 'fan', 'It is the petrol that worries me: it is almost gone! The smoke that you saw came from the food stall, not from your engine.', 'it is almost gone'),
    P('q07', 'bumpy', 'can', 'The tank was filled five minutes ago. Unless somebody repairs those holes, your kart will be jumping all the way round.', 'Unless somebody repairs those holes'),
    P('q08', 'bumpy', 'fan', "The last lap will be much bumpier than the first two, because heavy lorries have broken the road. The engine isn't as hot as I thought.", 'much bumpier than the first two'),
    P('q09', 'bumpy', 'can', "Don't worry about the petrol, because I have checked it twice. The road is so bad now that one driver lost his hat on a bump!", 'The road is so bad now'),
  ],
};
/** The sky and the road of the last lap: sun, cloud, rain, damp (a wet road, no rain) or washed (a wet road in the sun). Mud lies on the road by itself. */
export const thenOf = (q) => (q.cond === 'wet' ? (['a03', 'b03', 'b04'].includes(q.id) ? 'washed' : q.id === 'b02' ? 'damp' : 'rain') : q.cond === 'dry' ? 'sun' : q.now === 'damp' ? 'cloud' : q.now);
/** The unscored try before the first pit stop: a really easy one. */
export const TRY = T('t01', 'wet', 'rain', 'smooth', 'It is raining! There is a lot of water on the road.', 'a lot of water on the road');
export const band = (grade) => (grade >= 8 ? 'B' : 'A');
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** The two questions of a pit stop: { tyre: { …text, options }, part: { …text, options } }. */
export function pitStop(grade, st, rnd = Math.random) {
  const k = band(grade), one = (pool, all) => ({ ...pickFresh(pool, 1, st || {}, rnd)[0], options: mixed(Object.keys(all), rnd) });
  return { tyre: one(WEATHER[k], TYRES), part: one(TROUBLE[k], PARTS) };
}
export const tryStop = (rnd = Math.random) => ({ ...TRY, options: mixed(Object.keys(TYRES), rnd) });
/** For node tests/deep_print.mjs race <level> <grade>: every text of the grade. */
export const sample = (level, grade, rnd = Math.random) => (level > 3 ? cupSample(grade, rnd) : level < 2 ? [] : [...WEATHER[band(grade)].map((q) => ({ id: q.id, ask: `${q.text}\n   Which tyres for the last lap: grooved (push water away), smooth (hold a dry road), chunky (hold mud and soft ground)?`, answer: q.a })), ...TROUBLE[band(grade)].map((q) => ({ id: q.id, ask: `${q.text}\n   Which part: a fan (keeps the engine cool), a petrol can, new springs (for a rough road)?`, answer: q.a }))]);

// ---------------------------------------------------------------- how the kart holds the road
const HOLD = { wet: { grooved: 1, chunky: 0.45, smooth: 0.2 }, dry: { smooth: 1, grooved: 0.45, chunky: 0.35 }, mud: { chunky: 1, grooved: 0.45, smooth: 0.2 } };
/** 1 = the right tyres. Everything else slides: slower, pushed out of the bends, and thrown about on the wet (muddy, dusty) places. */
export const grip = (cond, tyre) => (HOLD[cond] || {})[tyre] ?? 1;
/** The speed on the last lap. */
export const pace = (hold) => (hold >= 1 ? 1.08 : 0.78 + hold * 0.16);
/** What a trouble that was not mended does at a moment of the last lap (s: seconds on the lap): a factor of the speed. */
export function limp(cond, s) { if (cond === 'hot') return s < 2 ? 1 : 0.75; if (cond === 'low') return s % 2.6 > 1.4 ? 0.48 : 0.95; if (cond === 'bumpy') return s % 1.5 > 0.95 ? 0.48 : 0.92; return 1; }
export const DRIFT = { one: 0.55, two: 1.25, boost1: 0.75, boost2: 1.5, pace: 0.97 };
/** The colour of the sparks: 0 nothing yet, 1 blue, 2 orange. */
export const sparks = (charge) => (charge >= DRIFT.two ? 2 : charge >= DRIFT.one ? 1 : 0);
export const SHIELD = 5, WARN = 1.8;
/** The numbers of a level: they are the same on every track and for every hero. rival: how much faster than their own pace the rivals are. */
export const PACE = { 1: { cruise: 16, rival: 0.03, own: [15.0, 16.4, 17.0] }, 2: { cruise: 17, rival: 0.03, own: [15.0, 16.4, 17.0] }, 3: { cruise: 18, rival: 0.04, own: [15.0, 16.4, 17.0] }, 4: { cruise: 18, rival: 0.04, own: [15.0, 16.4, 17.0] } };
/** The last lap after the pit: the rivals drive as fast as the child herself drove on the first two laps (within limits), so for a good and for a slow driver
 *  the message decides: with the right things she is about a tenth faster than they are, with one wrong thing slower. */
/** In a level a good driver used to be alone in front for most of the race. Now, when she leads, the nearest rival uses a boost of its own and passes her, so there
 *  is somebody to catch: one at a time (she is never pushed below the second place by it), and not near the end of the race. first, wait: seconds; ahead: how far it gets. */
export const SURGE = { first: 8, wait: 6.5, ahead: 13, last: 8, quiet: { 1: 0.4, 2: 0.45, 3: 0.45, 4: 0.7 } };
export const LAST = { share: [0.93, 0.945, 0.96], min: 1.15, max: 1.36, slips: 0.86 };

// ---------------------------------------------------------------- the track
/** A closed curve through the points (centripetal Catmull-Rom, as THREE.CatmullRomCurve3): { length, yaw(d), bend(d) }. bend > 0 turns right, about 1 in a sharp bend. */
export function trackOf(pts, n = 40) {
  const p = [], m = pts.length, at = (i) => pts[(i + m * 2) % m];
  const cubic = (a, b, c, d, k0, k1, k2, t) => { let u = (b - a) / k0 - (c - a) / (k0 + k1) + (c - b) / k1, v = (c - b) / k1 - (d - b) / (k1 + k2) + (d - c) / k2; u *= k1; v *= k1; return b + u * t + (-3 * b + 3 * c - 2 * u - v) * t * t + (2 * b - 2 * c + u + v) * t * t * t; };
  for (let i = 0; i < m; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = (q, r) => Math.sqrt(Math.hypot(q[0] - r[0], q[1] - r[1])) || 1, k0 = k(a, b), k1 = k(b, c), k2 = k(c, d); for (let j = 0; j < n; j++) p.push([0, 1].map((q) => cubic(a[q], b[q], c[q], d[q], k0, k1, k2, j / n))); }
  const sum = [0]; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; sum.push(sum[i] + Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); }
  const length = sum[p.length], yaw = (d) => { const x = ((d % length) + length) % length; let lo = 0, hi = p.length; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (sum[k] <= x) lo = k; else hi = k; } const q = p[(lo + 1) % p.length]; return Math.atan2(q[0] - p[lo][0], q[1] - p[lo][1]); };
  const table = Array.from({ length: Math.ceil(length) }, (_, i) => { const y = yaw(i + 7) - yaw(i - 7); return Math.max(-1.3, Math.min(1.3, -Math.atan2(Math.sin(y), Math.cos(y)) / 0.55)); });
  return { length, yaw, bend: (d) => table[Math.floor(((d % length) + length) % length) % table.length] };
}

// ---------------------------------------------------------------- the things on the road
const PADS = [0.07, 0.17, 0.27, 0.38, 0.5, 0.62, 0.73, 0.85, 0.94];
export const padsOf = (length) => PADS.map((k, i) => [k * length, LANES[(i * 2 + 1) % 3]]);
/** Cones, stars, item boxes and blue strips of a lap. mid: four cones more in the middle lane, so that nobody wins without steering. */
export function thingsOf(length, mid = []) {
  const out = [];
  for (let i = 0; i < 56; i += 2) { const kind = i % 5 === 2 ? 'cone' : i % 10 === 4 ? 'coin' : i % 5 === 4 ? null : 'coin'; if (kind) out.push({ d: (i + 0.85) * length / 56, l: LANES[i % 3], kind, round: -1 }); }
  for (let i = 0; i < 6; i++) out.push({ d: (i + 0.42) * length / 6, l: LANES[(i * 2 + 2) % 3], kind: 'box', round: -1 });
  for (const k of mid) out.push({ d: k * length, l: 0, kind: 'cone', round: -1 });
  for (const [d, l] of padsOf(length)) out.push({ d: d + 1.5, l, kind: 'pad', round: -1 });
  return out;
}
/** The places on the last lap where wrong tyres slide: puddles, patches of mud, or dusty places. None lies on a cone or a box. */
export function patchesOf(length, things, rnd = Math.random, n = 11) {
  const out = []; for (let i = 0; i < n; i++) { let best = null; for (let k = 0; k < 14; k++) { const p = { d: (i + 0.25 + rnd() * 0.6) * length / n, l: LANES[Math.floor(rnd() * 3) % 3] + (rnd() - 0.5), w: 1.9 + rnd() * 0.7, h: 3.2 + rnd() * 1.6 }; if (!things.some((t) => (t.kind === 'cone' || t.kind === 'box') && Math.abs(t.d - p.d) < p.h + 1.5 && Math.abs(t.l - p.l) < p.w + 0.8)) { best = p; break; } } if (best) out.push(best); } return out;
}

// ---------------------------------------------------------------- the race
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
/** One race. o: { length, bend(d), things, rnd, cruise, rival (share), level (0: today's race without a level), slow (the helper: rivals slower) }.
 *  step(dt, { steer: -1 | 0 | 1, brake, drift }) moves everything; what happened stands in ev (a list of names the board makes sounds and words of).
 *  With a level of 2 or more the race stops itself at the end of lap 2 (stop = true) until leave(…) is called with what was fitted in the pit. */
export function raceSim({ length, bend = () => 0, things, rnd = Math.random, cruise = 16, rival = 0, own = [14.0, 15.1, 16.0], level = 0, slow = 0, laps = LAPS }) {
  const V = { cruise, boost: cruise + 10, brake: 6, off: 8, hurt: 10 }, finish = laps * length, edge = HALF + 0.9;
  const s = { V, finish, level, laps, rivals: own.map((v) => ({ d: 0, lane: 0, rate: v * cruise / 16, stun: 0, spin: 0, slips: false })), shots: [], ev: [], fit: null, patches: [], bag: [] };
  /** The race is over: the place is settled, although the karts still roll on. */
  s.end = () => { s.order = s.ranks(); s.final = s.place(); s.over = true; };
  /** Who comes in when: 'me' or the number of a rival. Those who are over the line keep the place they crossed it in. */
  s.ranks = () => [{ who: 'me', d: s.distance, home: 0 }, ...s.rivals.map((r, i) => ({ who: i, d: r.d, home: r.home }))].sort((a, b) => (a.home && b.home ? a.home - b.home : b.d - a.d)).map((x) => x.who);
  s.reset = () => {
    Object.assign(s, { final: 0, elapsed: 0, distance: 0, lane: 0, speed: 0, hurt: 0, boostT: 0, spinT: 0, steer: 0, coins: 0, cones: 0, pads: 0, item: null, over: false, stop: false, stopped: false, fit: null, last: 0, slip: 0, slipTo: 0, drift: 0, charge: 0, drifts: 0, burn: 0, shieldT: 0, danger: null, next: 13 + rnd() * 4, blocked: 0, hits: 0, dodged: 0, surge: null, surgeAt: SURGE.first, passed: 0, patches: [], bag: level >= 3 ? ['shield'] : [] });
    s.shots.length = 0; s.ev.length = 0; things.forEach((t) => { t.round = -1; }); s.rivals.forEach((r, i) => { r.d = [2.7, 5.6, 8.5][i]; r.lane = (i - 1) * 2.1; r.stun = r.spin = r.side = r.home = 0; r.slips = false; }); s.cup = null; s.homes = 0; s.spare = 0;
  };
  s.place = () => s.final || 1 + s.rivals.filter((r) => r.d > s.distance).length; s.lap = () => Math.min(laps, Math.floor(s.distance / length) + 1);
  /** Out of the pit. fit: { cond, tyre, trouble, part, patches }. All karts start the last lap close together, in the order in which they came in. */
  s.leave = (fit) => {
    s.stop = false; s.stopped = true; s.fit = { ...fit, hold: grip(fit.cond, fit.tyre), well: PARTS[fit.part] ? PARTS[fit.part].cond === fit.trouble : true }; s.patches = fit.patches || []; s.last = 0; s.speed = 0; s.hurt = s.spinT = s.boostT = s.slip = s.shieldT = 0; s.drift = s.charge = 0; s.danger = null; s.shots.length = 0; s.next = Math.max(s.next, s.elapsed + 7); s.mine = clamp(s.distance / Math.max(1, s.elapsed) / V.cruise, LAST.min, LAST.max);
    const all = [{ d: s.distance, me: true }, ...s.rivals].sort((a, b) => b.d - a.d); s.distance = Math.max(s.distance, 2 * length); all.forEach((x, i) => { if (!x.me) { const mine = all.findIndex((y) => y.me); x.d = s.distance + (mine - i) * 3.2; x.stun = x.spin = x.side = 0; } }); s.surge = null; s.surgeAt = s.elapsed + SURGE.first;
    const w = s.rivals[Math.floor(rnd() * 3) % 3]; w.slips = true;      // one of the others has not read the message
  };
  /** A race of the Grand Prix (level 4): all is fitted before the start. fit: { cond, tyre, trouble, part, plan, trick, star (number of the strongest rival), patches }. */
  s.enter = (fit) => {
    s.fit = { ...fit, hold: grip(fit.cond, fit.tyre), well: PARTS[fit.part] ? PARTS[fit.part].cond === fit.trouble : true }; s.patches = fit.patches || []; s.stopped = true; s.cup = { star: s.rivals[fit.star], trick: fit.trick, plan: fit.plan, met: PLANS[fit.plan] ? PLANS[fit.plan].cond === fit.trick : true, rocket: fit.plan === 'rocket', rush: 0, par: 0 }; s.mine = CUP.base;
    const others = s.rivals.filter((r) => r !== s.cup.star), front = fit.plan === 'front'; s.distance = front ? 9 : 0; [s.cup.star, ...others].forEach((r, i) => { r.d = front ? [5.8, 2.9, 0][i] : [8.7, 5.8, 2.9][i]; r.at = CUP.share[i]; }); others[Math.floor(rnd() * 2) % 2].slips = true; s.next = fit.trick === 'shots' ? CUP.shots.first : 15 + rnd() * 6;
    if (fit.plan === 'shields') { s.item = 'shield'; s.spare = CUP.shots.spare; } s.bag = []; s.surgeAt = fit.trick === 'early' ? 22 : SURGE.first + 4;
  };
  const say = (k) => { s.ev.push(k); };
  s.use = () => { if (s.over || s.stop || !s.item) return; const it = s.item; s.item = null; if (it === 'boost') { s.boostT = 2.4; say('use-boost'); } else if (it === 'rocket') { const c = s.cup; s.boostT = 2.4; if (c && c.rush > 0 && c.trick === 'late') { s.boostT = CUP.late.long; c.used = true; } say('use-rocket'); } else if (it === 'shield') { s.shieldT = SHIELD; say('use-shield'); } else { s.shots.push({ d: s.distance + 2, lane: s.lane, t: 0 }); say('use-shot'); } };
  const nextItem = () => { if (level < 3) return rnd() < 0.5 ? 'boost' : 'shot'; if (!s.bag.length) s.bag = mixed(s.cup ? ['shield', 'boost', 'shot', 'boost'] : ['shield', 'shield', 'boost', 'shot'], rnd); return s.bag.shift(); };
  const guard = () => { if (s.shieldT <= 0) return false; s.shieldT = 0; return true; };
  const endDrift = () => { const k = sparks(s.charge); if (s.drift && k) { s.boostT = Math.max(s.boostT, k === 2 ? DRIFT.boost2 : DRIFT.boost1); s.drifts += 1; s.burn = k; say(k === 2 ? 'drift2' : 'drift1'); } s.drift = 0; s.charge = 0; };
  /** What only the Grand Prix has: the pace of the others follows the child's own driving (not her mistakes in the garage), and the strongest rival does what the briefing said. */
  const cupStep = (dt) => {
    const c = s.cup, r = c.star, t = s.last, gap = r.d - s.distance, left = finish - Math.max(s.distance, r.d); c.kick = Math.max(0, (c.kick || 0) - dt); c.par += dt * (s.spinT > 0 || c.kick > 0 ? V.cruise * s.mine : s.speed / (s.par || 1)); if (t > 6) s.mine = damp(s.mine, paceOf(c.par / t / V.cruise), 0.8, dt);
    r.push = 0; r.cap = false; c.rush = 0;
    if (c.trick === 'early') { if (t < CUP.early.secs) { c.rush = 1; if (c.plan === 'front') { r.cap = true; r.push = 3; if (t > 2 && !c.told) { c.told = true; say('blocked'); } } else r.push = CUP.early.push * Math.min(1, t / 1.5) * (r.stun > 0 ? 0.3 : 1); if (t > 1 && c.plan !== 'front' && !c.told) { c.told = true; say('star-early'); } } }
    else if (c.trick === 'late') { if (s.distance > finish - CUP.late.from * length && left > -20) { c.rush = 1; if (!c.told) { c.told = true; say('star-late'); } r.push = (c.used ? CUP.late.after : gap < CUP.late.most ? CUP.late.push : 0) * (r.stun > 0 ? 0.3 : 1); } else if (gap < -CUP.late.near) r.push = 3; }
    if (c.rocket && s.distance > finish - CUP.late.from * length) { c.rocket = false; s.item = 'rocket'; say('rocket'); } if (s.spare > 0 && !s.item && s.shieldT <= 0 && !s.over) { s.spare -= 1; s.item = 'shield'; say('spare'); }
  };
  s.reset();
  s.step = (dt, { steer = 0, brake = false, drift = false } = {}) => {
    if (s.over || s.stop) return; const b = bend(s.distance), fit = s.fit, loose = fit ? 1 - fit.hold : 0;
    s.elapsed += dt; for (const k of ['hurt', 'boostT', 'spinT', 'slip', 'shieldT']) s[k] = Math.max(0, s[k] - dt); if (s.boostT <= 0) s.burn = 0; if (fit) s.last += dt; s.steer = steer;
    // the drift: hold the key in a bend while steering into it, let go: a push. In a straight line nothing is saved up
    const may = level >= 3 && drift && steer && s.speed > 9 && s.hurt <= 0 && s.spinT <= 0 && Math.abs(s.lane) < HALF - 0.15; if (s.drift && (!may || steer !== s.drift)) endDrift(); if (may && !s.drift) { s.drift = steer; s.charge = 0; } if (s.drift && b * s.drift > 0.28) { const was = sparks(s.charge); s.charge += dt; if (sparks(s.charge) > was) say('spark'); }
    s.lane += dt * (s.drift ? steer * 1.5 : steer * (5.6 + s.speed * 0.2)); if (loose > 0) s.lane -= dt * b * loose * 5.2 * Math.min(1, s.speed / 12); if (s.slip > 0) s.lane += dt * s.slipTo * 5.5; s.lane = clamp(s.lane, -edge, edge);
    const off = Math.abs(s.lane) > HALF - 0.15; let to = brake ? V.brake : off ? V.off : s.spinT > 0 ? 4 : s.hurt > 0 ? V.hurt : s.boostT > 0 ? V.boost : V.cruise * (s.drift ? DRIFT.pace : 1);
    if (fit && !brake && !off) to *= s.cup ? (s.par = cupPace(fit, s.last) * (s.slip > 0 ? CUP.slip : 1)) : pace(fit.hold) * (fit.well ? 1 : limp(fit.trouble, s.last)) * (s.slip > 0 ? 0.72 : 1);
    s.speed = damp(s.speed, to, brake ? 4 : s.boostT > 0 ? 3 : 1.25, dt); const old = s.distance; s.distance += dt * s.speed;
    if (s.cup) cupStep(dt);
    if (level) {
      const q = s.surge; if (q) { q.t -= dt; if (q.t <= 0 || q.r.stun > 0 || q.r.d - s.distance > SURGE.ahead) { if (q.r.d > s.distance) s.passed += 1; s.surge = null; s.surgeAt = s.elapsed + SURGE.wait + rnd() * 4; } }
      else if (s.elapsed > s.surgeAt && s.place() === 1 && s.distance < finish - SURGE.quiet[level] * length && !(level >= 2 && !s.stopped && s.distance > 2 * length - 60)) { const r = s.rivals.filter((x) => x.stun <= 0).sort((x, y) => y.d - x.d)[0]; if (r) { s.surge = { r, t: SURGE.last }; say('surge'); } }
    }
    s.rivals.forEach((r, i) => {
      const rush = !!s.surge && s.surge.r === r; let k = 1; if (r.stun > 0) { r.stun -= dt; k = 0.3; r.spin = 10; } else r.spin = 0; if (r.slips) k *= s.cup ? CUP.slips : LAST.slips; if (s.cup && s.cup.trick === 'shots') k *= r === s.cup.star ? CUP.shots.own : CUP.shots.others;
      const gap = r.d - s.distance; if (level) k *= gap > 70 ? 0.97 : gap < -30 ? (fit ? 1.02 : 1.05) : 1; else if (gap > 40) k *= 0.93; else if (gap < -25) k *= 1.07;      // the pack stays close
      const v = fit ? V.cruise * s.mine * (s.cup ? r.at : LAST.share[i]) * (1 - slow) * (1 - Math.exp(-1.25 * s.last)) : r.rate * (1 + rival - slow); r.d += dt * (rush ? clamp(s.speed + 10, 24, 34) : (v + 1.1 * Math.sin(s.elapsed * 0.7 + i)) * k + (r.push || 0)); if (r.cap && r.d > s.distance - 3.4) r.d = Math.max(r.d - dt * 30, s.distance - 3.4); if (s.cup && !r.home && r.d >= finish) r.home = ++s.homes; r.lane = (i - 1) * 2.763 + 0.729 * Math.sin(r.d * 0.12 + i);
      if (level) { const by = rush && r.d - s.distance > -16 && r.d - s.distance < 5 ? clamp(s.lane + (s.lane > 0 ? -2.9 : 2.9), -5, 5) - r.lane : 0; r.side = damp(r.side || 0, by, 3.5, dt); r.lane += r.side; }
      if (!rush && Math.abs(r.d - s.distance) < 1.5 && Math.abs(r.lane - s.lane) < 1.3 && s.hurt <= 0) { if (guard()) { r.stun = 1.2; s.hurt = 0.3; say('block'); } else { s.speed *= 0.76; s.hurt = 0.6; say('bump'); } s.lane = clamp(s.lane + (s.lane >= r.lane ? 0.7 : -0.7), -(HALF + 0.8), HALF + 0.8); }
    });
    for (let k = s.shots.length - 1; k >= 0; k--) {      // a shot flies down the track and bends towards the nearest kart ahead
      const sh = s.shots[k]; sh.t += dt; sh.d += dt * 42; const aim = s.rivals.filter((r) => r.d > sh.d - 1 && r.d - sh.d < 140).sort((x, y) => x.d - y.d)[0]; if (aim) sh.lane += (aim.lane - sh.lane) * Math.min(1, dt * 6);
      const hit = aim && Math.abs(aim.d - sh.d) < 1.8 && Math.abs(aim.lane - sh.lane) < 1.3; if (hit) { aim.stun = 1.8; say('hit'); } if (hit || sh.t > 3.2) s.shots.splice(k, 1);
    }
    if (level >= 3) {      // a rival shoots: a warning on the lane, then the ball. A shield throws it back; leaving the lane in time also helps
      if (s.danger) { const q = s.danger; q.t -= dt; if (q.aimed) q.lane += (s.lane - q.lane) * Math.min(1, dt * 9); if (q.t <= 0) { s.danger = null; s.next = s.elapsed + (q.aimed ? CUP.shots.wait : s.cup ? 17 : 12) + rnd() * 5; if (guard()) { s.blocked += 1; q.r.stun = q.aimed ? CUP.shots.stun : 1.8; if (q.aimed) s.boostT = s.cup.kick = Math.max(s.boostT, CUP.shots.kick); say('block-shot'); if (q.aimed && (s.cup.stopped = (s.cup.stopped || 0) + 1) === CUP.shots.balls) say('star-empty'); } else if (Math.abs(s.lane - q.lane) < 1.5) { s.hits += 1; s.spinT = s.hurt = q.aimed ? CUP.shots.spin : 0.9; s.speed *= 0.5; say('shot-me'); } else { s.dodged += 1; say('dodge'); } } }
      else if (s.elapsed >= s.next && s.distance < finish - 60 && !(level >= 2 && !s.stopped && s.distance > 2 * length - 60)) { const aimed = !!s.cup && s.cup.trick === 'shots' && !(s.cup.stopped >= CUP.shots.balls), r = s.rivals.filter((x) => (s.cup ? aimed === (x === s.cup.star) : true) && Math.abs(x.d - s.distance) > 3 && Math.abs(x.d - s.distance) < (aimed ? 160 : 70) && x.stun <= 0).sort((x, y) => (x.d > s.distance) - (y.d > s.distance) || Math.abs(x.d - s.distance) - Math.abs(y.d - s.distance))[0]; if (r) { s.danger = { t: WARN, lane: s.lane, r, gap: clamp(r.d - s.distance, -70, 70), aimed }; say('warn'); } else s.next = s.elapsed + 2; }
    }
    for (const it of things) {
      const round = Math.floor((s.distance - it.d) / length), passed = round * length + it.d; if (passed <= old || passed > s.distance || it.round === round || Math.abs(s.lane - it.l) > (it.kind === 'pad' ? 2.1 : 1.5)) continue; it.round = round;
      if (it.kind === 'cone') { if (guard()) say('block'); else { s.speed *= 0.56; s.hurt = 0.85; s.cones += 1; say('cone'); } }
      else if (it.kind === 'coin') { s.coins += 1; say('coin'); } else if (it.kind === 'pad') { s.boostT = Math.max(s.boostT, 1.1); s.pads += 1; say('pad'); } else if (it.kind === 'box') { if (!s.item) { s.item = nextItem(); say('item'); } else say('full'); }
    }
    if (fit) for (const p of s.patches) { const x = s.cup ? s.distance % length : s.distance - 2 * length; if (Math.abs(x - p.d) < p.h && Math.abs(s.lane - p.l) < p.w) { if (s.cup ? p.hit !== s.lap() : !p.hit) { p.hit = s.cup ? s.lap() : true; say(loose > 0 ? 'slide' : 'splash'); if (loose > 0) { s.slip = 0.45 + loose * 0.4; s.slipTo = s.lane >= 0 ? 1 : -1; endDrift(); } } } }
    if (level >= 2 && !s.stopped && s.distance >= 2 * length) { endDrift(); s.stop = true; s.danger = null; say('pit'); return; }
    if (s.distance >= finish) { s.distance = finish; s.end(); say('finish'); }
  };
  return s;
}
/** A driver made of rules, for the tests and for the pictures: it looks 30 m ahead, takes the best of the three lanes and thinks again every `beat` seconds.
 *  miss: the share of things it does not see in time, pads: how much it cares for the blue strips, slide: does it use the drift. Returns dt => what step() wants. */
export function driver(s, { things, length, bend, rnd = Math.random, miss = 0.12, beat = 0.3, pads = 1, slide = true }) {
  let want = 0, wait = 0; const seen = new Map();
  return (dt) => {
    wait -= dt;
    if (wait <= 0) {
      wait = beat * (0.7 + rnd() * 0.6); const v = [0, 0, 0];
      for (const t of things) { const ahead = (((t.d - s.distance) % length) + length) % length; if (ahead > 30) continue; const lap = Math.floor((s.distance + ahead) / length), id = `${t.d}|${lap}`; if (!seen.has(id)) seen.set(id, rnd() >= miss); if (!seen.get(id) || t.round === lap) continue; v[LANES.indexOf(t.l)] += (1 - ahead / 45) * { cone: -9, pad: 5 * pads, box: s.item ? 0 : 3, coin: 1.2 }[t.kind]; }
      for (const r of s.rivals) if (r.d - s.distance > -1 && r.d - s.distance < 9) LANES.forEach((l, i) => { if (Math.abs(l - r.lane) < 1.8) v[i] -= 5; });
      if (s.danger && s.item !== 'shield' && s.shieldT <= 0 && rnd() < 0.6) LANES.forEach((l, i) => { if (Math.abs(l - s.danger.lane) < 1.8) v[i] -= 8; });
      LANES.forEach((l, i) => { v[i] -= Math.abs(l - s.lane) * 0.12; }); want = LANES[v.indexOf(Math.max(...v))] + (rnd() - 0.5) * 0.8;
    }
    if (s.item && (s.item === 'shield' ? s.danger && s.danger.t < 1.2 && rnd() < dt * 4 : rnd() < dt * 0.5)) s.use();
    const e = want - s.lane, b = bend(s.distance + 4), way = Math.sign(b); let steer = Math.abs(e) < 0.35 ? 0 : Math.sign(e), drift = false;
    if (s.level >= 3 && slide && Math.abs(b) > 0.3 && (s.drift || e * way > -2.4)) { drift = s.lane * way <= 4.2; steer = drift ? way : 0; } return { steer, brake: false, drift };
  };
}
/** The stars and the points of a finished race. */
export function verdict(level, s, picks = {}) {
  const place = s.place(), goal = place <= 2, both = !!(picks.tyre && picks.part); return { place, goal, clean: level === 1 ? s.cones <= 2 : both, skill: level === 1 ? s.pads >= 18 : level === 2 ? place === 1 && both && s.cones <= 2 : s.blocked >= 1 && s.drifts >= 4 };
}
export const scoreOf = (s) => Math.round(Math.min(s.distance, s.finish || Infinity) / 9) + s.coins * 6 + (5 - s.place()) * 30;

// ---------------------------------------------------------------- level 4: the Grand Prix
// Two races of two laps, points for both. Before each race, with everything standing still, the host tells ONE briefing with three facts in it, in a mixed order: the
// weather (tyres), the kart or the road (part), and the strongest rival (plan). The new idea is the rival: somebody with a name, a face and a habit of his own, and
// before race two he has changed. The lure rule is the same as in the pit: every sentence also names a second weather, trouble or habit that does not count today.
export const PLANS = { front: { en: 'the front row', vi: 'xuất phát hàng đầu', does: 'chặn xe lao nhanh lúc đầu', cond: 'early' }, shields: { en: 'three shields', vi: 'ba cái khiên', does: 'đỡ bóng ném vào xe', cond: 'shots' }, rocket: { en: 'a big boost', vi: 'bình tăng tốc lớn', does: 'bứt tốc gần vạch đích', cond: 'late' } };
Object.assign(RIGHT, Object.fromEntries(Object.entries(PLANS).map(([k, x]) => [x.cond, k])));
export const TRICKS = { early: 'xuất phát rất nhanh', shots: 'hay ném bóng', late: 'tăng tốc ở cuối' };
/** (They throw TENNIS balls: "his balls" alone has a second, rude meaning in English.) The three rivals: the same in every Grand Prix. habit: what each of them likes best (they say so themselves; what they do TODAY is in the briefing). kart: the kart each of them drives if it is free. */
export const RIVALS = [
  { id: 'duke', name: 'Duke', he: 'he', his: 'his', him: 'him', habit: 'early', kart: 3, says: ['I love fast starts!', 'I start like a rocket!'], won: 'Ha! I was too fast for you!', lost: 'You beat me! But I have a new idea.', bye: 'You are a real champion!' },
  { id: 'tilly', name: 'Tilly', he: 'she', his: 'her', him: 'her', habit: 'late', kart: 5, says: ['The last lap is my favourite!', 'I am never tired at the end!'], won: 'That was fun! Can you catch me next time?', lost: 'You drive so well! Now I need a new plan.', bye: 'What a race! You were great!' },
  { id: 'jett', name: 'Jett', he: 'he', his: 'his', him: 'him', habit: 'shots', kart: 4, says: ['I never forget my tennis balls!', 'I love throwing tennis balls!'], won: 'Hee hee! Did you see my kart fly?', lost: 'Oh no! I must try something new.', bye: 'I want to learn from you!' },
];
export const CUPS = { village: 'the Village Cup', harbor: 'the Harbour Cup', forest: 'the Forest Cup', desert: 'the Desert Cup', city: 'the City Cup', dream: 'the Dream Cup' };
// id, what the road is like in the race, how it looks now, how the sky is in the race, the lure, the sentence, the words that decide
const CW = (id, cond, now, then, lure, text, key) => ({ id, cond, now, then, lure, text, key, a: RIGHT[cond] });
export const SKIES = {
  A: [
    CW('k01', 'wet', 'sun', 'rain', 'smooth', 'It is going to rain during the race, but the sun is still shining now.', 'going to rain during the race'),
    CW('k02', 'wet', 'damp', 'damp', 'chunky', 'The mud has gone, but there is still a lot of water on the road.', 'a lot of water on the road'),
    CW('k03', 'wet', 'cloud', 'rain', 'chunky', "Take your umbrella, and forget about yesterday's mud!", 'Take your umbrella'),
    CW('k04', 'dry', 'rain', 'sun', 'grooved', 'It is raining now, but the sun will dry the road before you start.', 'the sun will dry the road'),
    CW('k05', 'dry', 'cloud', 'sun', 'grooved', 'The road will be dry, because those dark clouds are going away.', 'The road will be dry'),
    CW('k06', 'dry', 'sun', 'sun', 'chunky', 'There was mud here yesterday, but we cleaned the road this morning.', 'we cleaned the road'),
    CW('k07', 'mud', 'sun', 'sun', 'smooth', "It won't rain during the race, but the farm lorries are leaving mud on the road.", 'leaving mud on the road'),
    CW('k08', 'mud', 'damp', 'cloud', 'grooved', 'There is a lot of mud on the road, but the rain is over now.', 'a lot of mud on the road'),
    CW('k09', 'mud', 'cloud', 'cloud', 'smooth', 'The road looks dry from here, but there is soft brown mud after every bend.', 'soft brown mud after every bend'),
  ],
  B: [
    CW('l01', 'wet', 'sun', 'rain', 'smooth', 'It looks like a lovely day, but the radio says that heavy showers are on their way.', 'heavy showers are on their way'),
    CW('l02', 'wet', 'damp', 'damp', 'smooth', "The water on the road won't dry unless the wind gets stronger, and there is no wind at all.", "The water on the road won't dry"),
    CW('l03', 'wet', 'sun', 'washed', 'chunky', "All the mud has been washed away, but the water won't have time to dry.", "the water won't have time to dry"),
    CW('l04', 'dry', 'rain', 'sun', 'grooved', 'It has been raining all morning, but the road will be dry when the race starts.', 'the road will be dry'),
    CW('l05', 'dry', 'cloud', 'sun', 'grooved', 'The wind has blown the rain clouds away and dried the road, so leave your umbrella at home.', 'dried the road'),
    CW('l06', 'dry', 'sun', 'sun', 'chunky', 'The sun has dried the whole road, although it was very muddy an hour ago.', 'The sun has dried the whole road'),
    CW('l07', 'mud', 'sun', 'sun', 'smooth', "There isn't a cloud in the sky, but soft earth is sliding down the hill onto the road.", 'soft earth is sliding down'),
    CW('l08', 'mud', 'damp', 'cloud', 'grooved', 'The rain has left a lot of mud behind, although the water has gone.', 'left a lot of mud behind'),
    CW('l09', 'mud', 'cloud', 'cloud', 'grooved', 'If it rained, the road would be clean again, but we will have to drive through all that mud.', 'drive through all that mud'),
  ],
};
export const KART = {
  A: [
    P('m01', 'hot', 'can', 'Your tank is full, but your engine gets hot very quickly.', 'your engine gets hot very quickly'),
    P('m02', 'hot', 'springs', 'Smoke is coming out of your engine, but the road has no holes today.', 'Smoke is coming out of your engine'),
    P('m03', 'hot', 'springs', 'We filled the holes in the road, but you can cook an egg on your engine!', 'cook an egg on your engine'),
    P('m04', 'low', 'fan', 'Your tank is almost empty, but your engine is nice and cool.', 'Your tank is almost empty'),
    P('m05', 'low', 'fan', 'Your engine is not hot any more, but there is only a little petrol left.', 'only a little petrol left'),
    P('m06', 'low', 'springs', 'There is not enough petrol for two laps, but the bumps are very small.', 'not enough petrol for two laps'),
    P('m07', 'bumpy', 'can', 'You have enough petrol, but the road is full of holes.', 'the road is full of holes'),
    P('m08', 'bumpy', 'fan', "Your kart will jump like a frog on this road, but the engine won't get hot.", 'jump like a frog on this road'),
    P('m09', 'bumpy', 'fan', 'That smoke is only from the food stall, but big lorries have broken the road.', 'big lorries have broken the road'),
  ],
  B: [
    P('n01', 'hot', 'can', 'There is more than enough petrol, but your engine has been getting hotter all day.', 'getting hotter all day'),
    P('n02', 'hot', 'springs', 'Your engine will stop if it gets any hotter, although the holes in the road have been filled.', 'if it gets any hotter'),
    P('n03', 'hot', 'can', 'I thought we needed petrol, but it is the engine that worries me: smoke is coming out of it.', 'it is the engine that worries me'),
    P('n04', 'low', 'fan', "You won't reach the finish line with so little petrol, although your engine is cool again.", 'with so little petrol'),
    P('n05', 'low', 'springs', 'The holes in the road have all been filled, but nobody has filled your tank.', 'nobody has filled your tank'),
    P('n06', 'low', 'fan', "Your tank is nearly empty, and the smoke over there isn't coming from your engine.", 'Your tank is nearly empty'),
    P('n07', 'bumpy', 'can', 'Your tank has just been filled, but there are more holes in the road than last week.', 'more holes in the road'),
    P('n08', 'bumpy', 'fan', 'This road is so bumpy that one driver lost his hat, although the engines stayed cool.', 'This road is so bumpy'),
    P('n09', 'bumpy', 'fan', "Your engine isn't as hot as I thought, but heavy lorries have broken the road.", 'heavy lorries have broken the road'),
  ],
};
// {N} the name, {he} {his} {him} the words for him or her (a capital letter: at the start of a sentence). from: what the rival did in race one
const R1 = (id, cond, lure, text, key) => ({ id, cond, lure: RIGHT[lure], text, key, a: RIGHT[cond] }), R2 = (id, from, cond, text, key) => ({ id, from, cond, lure: RIGHT[from], text, key, a: RIGHT[cond] });
export const FORM = {
  A: [
    R1('r01', 'early', 'late', '{N} is starting like a rocket today, but {he} gets tired at the end.', 'starting like a rocket'),
    R1('r02', 'early', 'shots', '{N} has no tennis balls today, but nobody is faster at the start.', 'nobody is faster at the start'),
    R1('r03', 'early', 'late', '{N} will leave everyone behind in the first ten seconds, but {his} last lap is slow.', 'leave everyone behind in the first ten seconds'),
    R1('r04', 'shots', 'early', "{N} isn't fast at the start today, but {he} throws tennis balls at every kart.", '{he} throws tennis balls at every kart'),
    R1('r05', 'shots', 'late', '{N} is going to throw a lot of tennis balls, but {he} gets tired on the last lap.', 'going to throw a lot of tennis balls'),
    R1('r06', 'shots', 'late', "{N} can't win at the end today, but {he} can hit you with a tennis ball from far away.", 'hit you with a tennis ball from far away'),
    R1('r07', 'late', 'early', '{N} is starting slowly today, but nobody is faster on the last lap.', 'nobody is faster on the last lap'),
    R1('r08', 'late', 'early', "{N} flies past everyone near the finish line, so don't worry about {his} start.", 'flies past everyone near the finish line'),
    R1('r09', 'late', 'shots', "{N} isn't throwing tennis balls today, but {he} will be very fast at the end of the race.", 'very fast at the end of the race'),
  ],
  B: [
    R1('s01', 'early', 'late', 'If {N} gets away at the start, nobody will catch {him}, even if {he} is tired later.', 'gets away at the start'),
    R1('s02', 'early', 'shots', '{N} has left {his} tennis balls at home, but {he} has practised {his} start a hundred times.', '{he} has practised {his} start'),
    R1('s03', 'early', 'late', 'The first ten seconds are when {N} is the fastest, and after that {he} gets slower and slower.', 'The first ten seconds are when'),
    R1('s04', 'shots', 'early', '{N} loses time at the start, so {he} stops the other karts by throwing tennis balls at them.', 'throwing tennis balls at them'),
    R1('s05', 'shots', 'late', "Anyone who drives near {N} is hit by a tennis ball, but {his} last lap isn't fast.", 'is hit by a tennis ball'),
    R1('s06', 'shots', 'late', "{N} isn't very fast at the end, which is why {he} has filled {his} kart with tennis balls.", '{he} has filled {his} kart with tennis balls'),
    R1('s07', 'late', 'early', "{N} won't hurry at the start, because {he} is keeping {his} power for the last lap.", 'keeping {his} power for the last lap'),
    R1('s08', 'late', 'early', 'Even if you are far ahead on the last lap, {N} can still catch you, so forget about {his} start.', 'on the last lap, {N} can still catch you'),
    R1('s09', 'late', 'shots', '{N} has stopped throwing tennis balls, but {he} gets faster and faster until the finish line.', 'faster and faster until the finish line'),
  ],
};
export const NEWS = {
  A: [
    R2('w01', 'early', 'shots', "{N} won't start so fast this time, but {he} has bought a big box of tennis balls!", '{he} has bought a big box of tennis balls'),
    R2('w02', 'early', 'shots', '{N} is bringing twenty tennis balls now, because {he} is bored with fast starts.', 'bringing twenty tennis balls'),
    R2('w03', 'early', 'late', '{N} will start slowly this time, because {he} wants to be fast on the last lap.', '{he} wants to be fast on the last lap'),
    R2('w04', 'early', 'late', "{N} is keeping {his} power for the last lap now, so {he} won't hurry at the start.", 'keeping {his} power for the last lap'),
    R2('w05', 'shots', 'early', '{N} has lost {his} box of tennis balls, but {his} new engine is very fast at the start.', 'very fast at the start'),
    R2('w06', 'shots', 'early', 'This time {N} wants to be first after ten seconds, so {he} has no time for tennis balls.', 'wants to be first after ten seconds'),
    R2('w07', 'shots', 'late', '{N} has no more tennis balls, but {he} has kept a lot of power for the end of the race.', 'a lot of power for the end of the race'),
    R2('w08', 'shots', 'late', 'Look behind you on the last lap, because {N} will fly! {He} has no more tennis balls.', 'Look behind you on the last lap'),
    R2('w09', 'late', 'early', '{N} was slow at the start of race one, but now {he} will start like a rocket!', 'now {he} will start like a rocket'),
    R2('w10', 'late', 'early', '{N} wants to start faster than everyone this time, but {he} will be tired later.', 'start faster than everyone'),
    R2('w11', 'late', 'shots', "{N} won't be fast at the end this time, but {he} has found a box of tennis balls.", '{he} has found a box of tennis balls'),
    R2('w12', 'late', 'shots', 'Be careful, {N} has got a lot of tennis balls now! {His} last lap will be slower.', '{N} has got a lot of tennis balls now'),
  ],
  B: [
    R2('u01', 'early', 'shots', '{N} has changed {his} plan: instead of starting fast, {he} is going to throw tennis balls.', '{he} is going to throw tennis balls'),
    R2('u02', 'early', 'shots', "{N} has borrowed a box of tennis balls, because {he} doesn't want to start fast again.", 'borrowed a box of tennis balls'),
    R2('u03', 'early', 'late', 'If you think {N} will start fast again, you are wrong: {he} is keeping {his} power for the end.', 'keeping {his} power for the end'),
    R2('u04', 'early', 'late', "The new engine that {N} has bought is at its best on the last lap, although it is slow at first.", 'at its best on the last lap'),
    R2('u05', 'shots', 'early', 'We took the tennis balls away from {N}, so {he} has learned to start like a rocket.', '{he} has learned to start like a rocket'),
    R2('u06', 'shots', 'early', '{N} wants to be far away before the first bend, because {he} has no tennis balls left.', 'far away before the first bend'),
    R2('u07', 'shots', 'late', '{N} would throw more tennis balls if {he} had any, but what {he} has now is a very fast last lap.', 'a very fast last lap'),
    R2('u08', 'shots', 'late', 'Nobody will be faster than {N} near the finish line, now that {he} has stopped throwing tennis balls.', 'faster than {N} near the finish line'),
    R2('u09', 'late', 'early', '{N} used to wait until the end, but now {he} will leave everyone behind in the first ten seconds.', 'leave everyone behind in the first ten seconds'),
    R2('u10', 'late', 'early', 'The kart that {N} drives has been repaired, so its start is much faster than its last lap.', 'its start is much faster'),
    R2('u11', 'late', 'shots', "{N} doesn't want to wait until the last lap again, so {he} has filled {his} kart with tennis balls.", '{he} has filled {his} kart with tennis balls'),
    R2('u12', 'late', 'shots', "{N} is carrying so many tennis balls that {his} last lap won't be so fast this time.", 'carrying so many tennis balls'),
  ],
};
/** A sentence about a rival with his or her name and words in it. */
export const about = (s, r) => s.replace(/\{(\w+)\}/g, (_, k) => (k === 'N' ? r.name : r[k.toLowerCase()] ? (k[0] === 'H' ? r[k.toLowerCase()][0].toUpperCase() + r[k.toLowerCase()].slice(1) : r[k]) : '?'));
/** The try before the first Grand Prix: only the new choice, and a really easy one. */
export const TRY_PLAN = { id: 'v01', cond: 'shots', now: 'sun', then: 'sun', lure: 'front', text: 'Jett throws tennis balls at every kart. Look out for them!', key: 'throws tennis balls at every kart', a: 'shields' };
const JOBS = { tyre: TYRES, part: PARTS, plan: PLANS };
/** Race two is on the same road an hour later, so its sentences must fit what race one was like: no "it has been raining all morning" after a dry race, no holes in a road that
 *  was fine a moment ago (then only the lorries can have broken it). MORNING: only for race one. CLEAN: also for race two, but only after mud. OLD: speaks of yesterday's mud, so not after a muddy race. FINE: says that the road has no holes. */
const MORNING = ['k06', 'l04', 'l09'], CLEAN = ['k02', 'l03', 'l06'], OLD = ['k03'], FINE = ['m02', 'm03', 'm06', 'n02', 'n05'], LORRY = ['m09', 'n09'], NOT_AFTER_HOLES = ['m02', 'm06'];
export const fitsAfter = (sky, trouble) => ({ sky: (q) => q.cond !== sky.cond && !MORNING.includes(q.id) && !(sky.cond === 'mud' ? OLD : CLEAN).includes(q.id), kart: (q) => q.cond !== trouble.cond && !(q.cond === 'bumpy' && FINE.includes(trouble.id) && !LORRY.includes(q.id)) && !(trouble.cond === 'bumpy' && NOT_AFTER_HOLES.includes(q.id)) });
/** The whole Grand Prix of a visit: { star (number in RIVALS), races: [{ n, tyre, part, plan, text, order, lines }, …] }. Race two has other weather, another trouble if possible, and the rival has changed. */
export function cupPlan(grade, st, rnd = Math.random, track = 'village') {
  const k = band(grade), one = (pool) => pickFresh(pool, 1, st || {}, rnd)[0], first = one(FORM[k]), habit = RIVALS.findIndex((r) => r.habit === first.cond), star = rnd() < 0.5 ? habit : (habit + 1 + Math.floor(rnd() * 2) % 2) % 3, r = RIVALS[star];
  const make = (n, tyre, part, plan) => {
    const told = { ...plan, text: about(plan.text, r), key: about(plan.key, r) }, q = { tyre, part, plan: told }, order = mixed(['tyre', 'part', 'plan'], rnd), hello = n ? 'Turn round! Race two goes the other way.' : `Welcome to ${CUPS[track] || CUPS.village}!`;
    return { n, ...Object.fromEntries(Object.entries(q).map(([j, x]) => [j, { ...x, options: mixed(Object.keys(JOBS[j]), rnd) }])), order, hello, text: [hello, ...order.map((j) => q[j].text)].join(' '), now: tyre.now, then: tyre.then };
  };
  const t1 = one(SKIES[k]), p1 = one(KART[k]), after = fitsAfter(t1, p1), t2 = one(SKIES[k].filter(after.sky)), p2 = one(KART[k].filter(after.kart)), f2 = one(NEWS[k].filter((q) => q.from === first.cond));
  return { star, races: [make(0, t1, p1, first), make(1, t2, p2, f2)] };
}
/** What a child sees before she plays the first Grand Prix. */
export const tryPlan = (rnd = Math.random) => ({ ...TRY_PLAN, options: mixed(Object.keys(PLANS), rnd) });
/** All the numbers of a race of the Grand Prix. base, follow, min, max: the pace of the rivals follows the child's own driving; share: the strongest rival, the second, the third. */
export const CUP = {
  laps: 2, points: [10, 7, 5, 3], base: 1.22, follow: 0.75, min: 0.98, max: 1.36, share: [0.975, 0.96, 0.945], slips: 0.97, slip: 0.8,
  tyre: { 1: 1.03, 0.45: 0.915, 0.35: 0.91, 0.2: 0.9 }, limp: { hot: 0.875, gap: 0.65 }, early: { secs: 10, push: 16 }, shots: { first: 6, wait: 4.5, balls: 3, spare: 2, spin: 1.6, stun: 1.1, kick: 1.2, own: 0.98, others: 0.98 }, late: { from: 0.55, push: 5, after: 1.5, most: 40, near: 20, long: 6 },
};
/** The share of her speed that is left with what was fitted: t = seconds since the start. */
export const cupPace = (fit, t) => (CUP.tyre[fit.hold] || 1) * (fit.well ? 1 : cupLimp(fit.trouble, t));
/** How fast the rivals drive for a child who drives at m (a share of the cruising speed): as slow as a slow driver, not quite as fast as a fast one. */
export const paceOf = (m) => clamp(CUP.base + (m < CUP.base ? 1 : CUP.follow) * (m - CUP.base), CUP.min, CUP.max);
/** As limp(), but gentler: it lasts a whole race. */
export function cupLimp(cond, s) { if (cond === 'hot') return s < 4 ? 1 : CUP.limp.hot; if (cond === 'low') return s % 3.2 > 2 ? CUP.limp.gap : 1; if (cond === 'bumpy') return s % 1.6 > 1 ? CUP.limp.gap : 1; return 1; }
/** The table after one or two races. orders: for each race who came in when ('me' or the number of a rival). Equal points: who was in front in the LAST race stands higher.
 *  Returns [{ who, pts: [10, 5], total, place, tie }], the best first. Nothing here changes any more once a race is over. */
export function table(orders) {
  const rows = ['me', 0, 1, 2].map((who) => { const pts = orders.map((o) => CUP.points[o.indexOf(who)] || 0); return { who, pts, total: pts.reduce((a, b) => a + b, 0) }; }), last = orders[orders.length - 1] || [];
  rows.sort((a, b) => b.total - a.total || last.indexOf(a.who) - last.indexOf(b.who)); rows.forEach((r, i) => { r.place = i + 1; r.tie = rows.some((q) => q !== r && q.total === r.total); }); return rows;
}
/** One line that explains equal points, or nothing. */
export function tieLine(rows) {
  const me = rows.find((r) => r.who === 'me'), other = me && me.tie ? rows.find((r) => r !== me && r.total === me.total) : null, n = (r) => RIVALS[r.who].name;
  if (other) return me.place < other.place ? `You and ${n(other)} both have ${me.total} points. You were in front in race two!` : `You and ${n(other)} both have ${me.total} points. ${n(other)} was in front in race two.`;
  const pair = rows.filter((r) => r.tie); return pair.length === 2 ? `${n(pair[0])} and ${n(pair[1])} both have ${pair[0].total} points. ${n(pair[0])} was in front in race two.` : '';
}
/** The stars and the points of a finished Grand Prix. picks: six times true or false. cones: of both races. */
export function cupVerdict(rows, picks, cones) { const place = rows.find((r) => r.who === 'me').place, right = picks.filter(Boolean).length; return { place, goal: place <= 2, clean: picks.length === 6 && right >= 5, skill: place === 1 && cones <= 7, right }; }
const cupSample = (grade, rnd) => Array.from({ length: 10 }, () => cupPlan(grade, {}, rnd).races).flat().map((q) => ({ id: [q.tyre, q.part, q.plan].map((x) => x.id).join('+'), ask: `${q.text}\n   Which tyres: grooved (push water away), smooth (hold a dry road), chunky (hold mud and soft ground)?\n   Which part: a fan (keeps the engine cool), a petrol can, new springs (for a rough road)?\n   Which plan: the front row (stop a rival who is fast at the start), three shields (against balls), a big boost (for the finish)?`, answer: [q.tyre.a, q.part.a, q.plan.a].join(', ') }));
