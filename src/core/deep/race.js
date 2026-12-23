// (23/12, turn 143) Kart Race, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.19), levels 1-3. Pure rules, no three.js and no DOM: the track, the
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
];
export const HELPER = { en: 'I will underline the important words in the pit for you.', vi: 'Ở trạm dừng, những chữ quan trọng được gạch chân, và các xe kia chạy chậm hơn một chút. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'kart:xe đua nhỏ|karts:những chiếc xe đua nhỏ|lap:vòng đua|laps:những vòng đua|pit:trạm dừng (đua xe)|tyre:lốp xe|tyres:lốp xe|grooved:có rãnh|groove:rãnh|smooth:trơn, nhẵn, trôi chảy|chunky:gai to, dày|fan:cái quạt|springs:lò xo|spring:lò xo; mùa xuân|petrol:xăng|tank:bình (xăng)|engine:động cơ, máy|bumpy:xóc, lồi lõm|bumpier:xóc hơn|bump:chỗ xóc, ụ đất|bumps:những chỗ xóc|holes:những cái lỗ, ổ gà|lorry:xe tải|lorries:xe tải|earth:đất; Trái Đất|shower:cơn mưa rào|showers:những cơn mưa rào|needle:kim (đồng hồ); cái kim|pipe:ống nước|shield:cái khiên|shots:những phát bắn|bend:khúc cua|slide:trượt|sliding:đang trượt|muddy:lầy bùn|mud:bùn|cones:cọc giao thông|arrows:mũi tên|stall:quầy hàng|jumping:đang nhảy|unless:trừ khi|luckily:may thay|although:mặc dù|however:tuy nhiên|bluer:xanh hơn|hotter:nóng hơn|drying:đang làm khô|dropping:đang làm rơi|crossing:đang băng qua|cover:phủ lên|covered:bị phủ đầy|filled:đã đổ đầy; đã lấp|heavily:nặng hạt; nặng nề|gone:đã hết, đã đi|onto:lên trên|smoke:khói|message:lời nhắn|part:đồ lắp thêm; phần|drift:trượt cua';
export const NAMES = ['Leo', 'Marina', 'Rowan', 'Kamal', 'Turbo', 'Comet'];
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
export const sample = (level, grade) => (level < 2 ? [] : [...WEATHER[band(grade)].map((q) => ({ id: q.id, ask: `${q.text}\n   Which tyres for the last lap: grooved (push water away), smooth (hold a dry road), chunky (hold mud and soft ground)?`, answer: q.a })), ...TROUBLE[band(grade)].map((q) => ({ id: q.id, ask: `${q.text}\n   Which part: a fan (keeps the engine cool), a petrol can, new springs (for a rough road)?`, answer: q.a }))]);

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
export const PACE = { 1: { cruise: 16, rival: 0.03, own: [15.0, 16.4, 17.0] }, 2: { cruise: 17, rival: 0.03, own: [15.0, 16.4, 17.0] }, 3: { cruise: 18, rival: 0.04, own: [15.0, 16.4, 17.0] } };
/** The last lap after the pit: the rivals drive as fast as the child herself drove on the first two laps (within limits), so for a good and for a slow driver
 *  the message decides: with the right things she is about a tenth faster than they are, with one wrong thing slower. */
/** In a level a good driver used to be alone in front for most of the race. Now, when she leads, the nearest rival uses a boost of its own and passes her, so there
 *  is somebody to catch: one at a time (she is never pushed below the second place by it), and not near the end of the race. first, wait: seconds; ahead: how far it gets. */
export const SURGE = { first: 8, wait: 6.5, ahead: 13, last: 8, quiet: { 1: 0.4, 2: 0.45, 3: 0.45 } };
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
export function raceSim({ length, bend = () => 0, things, rnd = Math.random, cruise = 16, rival = 0, own = [14.0, 15.1, 16.0], level = 0, slow = 0 }) {
  const V = { cruise, boost: cruise + 10, brake: 6, off: 8, hurt: 10 }, finish = LAPS * length, edge = HALF + 0.9;
  const s = { V, finish, level, rivals: own.map((v) => ({ d: 0, lane: 0, rate: v * cruise / 16, stun: 0, spin: 0, slips: false })), shots: [], ev: [], fit: null, patches: [], bag: [] };
  /** The race is over: the place is settled, although the karts still roll on. */
  s.end = () => { s.final = s.place(); s.over = true; };
  s.reset = () => {
    Object.assign(s, { final: 0, elapsed: 0, distance: 0, lane: 0, speed: 0, hurt: 0, boostT: 0, spinT: 0, steer: 0, coins: 0, cones: 0, pads: 0, item: null, over: false, stop: false, stopped: false, fit: null, last: 0, slip: 0, slipTo: 0, drift: 0, charge: 0, drifts: 0, burn: 0, shieldT: 0, danger: null, next: 13 + rnd() * 4, blocked: 0, hits: 0, dodged: 0, surge: null, surgeAt: SURGE.first, passed: 0, patches: [], bag: level >= 3 ? ['shield'] : [] });
    s.shots.length = 0; s.ev.length = 0; things.forEach((t) => { t.round = -1; }); s.rivals.forEach((r, i) => { r.d = [2.7, 5.6, 8.5][i]; r.lane = (i - 1) * 2.1; r.stun = r.spin = r.side = 0; r.slips = false; });
  };
  s.place = () => s.final || 1 + s.rivals.filter((r) => r.d > s.distance).length; s.lap = () => Math.min(LAPS, Math.floor(s.distance / length) + 1);
  /** Out of the pit. fit: { cond, tyre, trouble, part, patches }. All karts start the last lap close together, in the order in which they came in. */
  s.leave = (fit) => {
    s.stop = false; s.stopped = true; s.fit = { ...fit, hold: grip(fit.cond, fit.tyre), well: PARTS[fit.part] ? PARTS[fit.part].cond === fit.trouble : true }; s.patches = fit.patches || []; s.last = 0; s.speed = 0; s.hurt = s.spinT = s.boostT = s.slip = s.shieldT = 0; s.drift = s.charge = 0; s.danger = null; s.shots.length = 0; s.next = Math.max(s.next, s.elapsed + 7); s.mine = clamp(s.distance / Math.max(1, s.elapsed) / V.cruise, LAST.min, LAST.max);
    const all = [{ d: s.distance, me: true }, ...s.rivals].sort((a, b) => b.d - a.d); s.distance = Math.max(s.distance, 2 * length); all.forEach((x, i) => { if (!x.me) { const mine = all.findIndex((y) => y.me); x.d = s.distance + (mine - i) * 3.2; x.stun = x.spin = x.side = 0; } }); s.surge = null; s.surgeAt = s.elapsed + SURGE.first;
    const w = s.rivals[Math.floor(rnd() * 3) % 3]; w.slips = true;      // one of the others has not read the message
  };
  const say = (k) => { s.ev.push(k); };
  s.use = () => { if (s.over || s.stop || !s.item) return; const it = s.item; s.item = null; if (it === 'boost') { s.boostT = 2.4; say('use-boost'); } else if (it === 'shield') { s.shieldT = SHIELD; say('use-shield'); } else { s.shots.push({ d: s.distance + 2, lane: s.lane, t: 0 }); say('use-shot'); } };
  const nextItem = () => { if (level < 3) return rnd() < 0.5 ? 'boost' : 'shot'; if (!s.bag.length) s.bag = mixed(['shield', 'shield', 'boost', 'shot'], rnd); return s.bag.shift(); };
  const guard = () => { if (s.shieldT <= 0) return false; s.shieldT = 0; return true; };
  const endDrift = () => { const k = sparks(s.charge); if (s.drift && k) { s.boostT = Math.max(s.boostT, k === 2 ? DRIFT.boost2 : DRIFT.boost1); s.drifts += 1; s.burn = k; say(k === 2 ? 'drift2' : 'drift1'); } s.drift = 0; s.charge = 0; };
  s.reset();
  s.step = (dt, { steer = 0, brake = false, drift = false } = {}) => {
    if (s.over || s.stop) return; const b = bend(s.distance), fit = s.fit, loose = fit ? 1 - fit.hold : 0;
    s.elapsed += dt; for (const k of ['hurt', 'boostT', 'spinT', 'slip', 'shieldT']) s[k] = Math.max(0, s[k] - dt); if (s.boostT <= 0) s.burn = 0; if (fit) s.last += dt; s.steer = steer;
    // the drift: hold the key in a bend while steering into it, let go: a push. In a straight line nothing is saved up
    const may = level >= 3 && drift && steer && s.speed > 9 && s.hurt <= 0 && s.spinT <= 0 && Math.abs(s.lane) < HALF - 0.15; if (s.drift && (!may || steer !== s.drift)) endDrift(); if (may && !s.drift) { s.drift = steer; s.charge = 0; } if (s.drift && b * s.drift > 0.28) { const was = sparks(s.charge); s.charge += dt; if (sparks(s.charge) > was) say('spark'); }
    s.lane += dt * (s.drift ? steer * 1.5 : steer * (5.6 + s.speed * 0.2)); if (loose > 0) s.lane -= dt * b * loose * 5.2 * Math.min(1, s.speed / 12); if (s.slip > 0) s.lane += dt * s.slipTo * 5.5; s.lane = clamp(s.lane, -edge, edge);
    const off = Math.abs(s.lane) > HALF - 0.15; let to = brake ? V.brake : off ? V.off : s.spinT > 0 ? 4 : s.hurt > 0 ? V.hurt : s.boostT > 0 ? V.boost : V.cruise * (s.drift ? DRIFT.pace : 1);
    if (fit && !brake && !off) to *= pace(fit.hold) * (fit.well ? 1 : limp(fit.trouble, s.last)) * (s.slip > 0 ? 0.72 : 1);
    s.speed = damp(s.speed, to, brake ? 4 : s.boostT > 0 ? 3 : 1.25, dt); const old = s.distance; s.distance += dt * s.speed;
    if (level) {
      const q = s.surge; if (q) { q.t -= dt; if (q.t <= 0 || q.r.stun > 0 || q.r.d - s.distance > SURGE.ahead) { if (q.r.d > s.distance) s.passed += 1; s.surge = null; s.surgeAt = s.elapsed + SURGE.wait + rnd() * 4; } }
      else if (s.elapsed > s.surgeAt && s.place() === 1 && s.distance < finish - SURGE.quiet[level] * length && !(level >= 2 && !s.stopped && s.distance > 2 * length - 60)) { const r = s.rivals.filter((x) => x.stun <= 0).sort((x, y) => y.d - x.d)[0]; if (r) { s.surge = { r, t: SURGE.last }; say('surge'); } }
    }
    s.rivals.forEach((r, i) => {
      const rush = !!s.surge && s.surge.r === r; let k = 1; if (r.stun > 0) { r.stun -= dt; k = 0.3; r.spin = 10; } else r.spin = 0; if (r.slips) k *= LAST.slips;
      const gap = r.d - s.distance; if (level) k *= gap > 70 ? 0.97 : gap < -30 ? (fit ? 1.02 : 1.05) : 1; else if (gap > 40) k *= 0.93; else if (gap < -25) k *= 1.07;      // the pack stays close
      const v = fit ? V.cruise * s.mine * LAST.share[i] * (1 - slow) * (1 - Math.exp(-1.25 * s.last)) : r.rate * (1 + rival - slow); r.d += dt * (rush ? clamp(s.speed + 10, 24, 34) : (v + 1.1 * Math.sin(s.elapsed * 0.7 + i)) * k); r.lane = (i - 1) * 2.763 + 0.729 * Math.sin(r.d * 0.12 + i);
      if (level) { const by = rush && r.d - s.distance > -16 && r.d - s.distance < 5 ? clamp(s.lane + (s.lane > 0 ? -2.9 : 2.9), -5, 5) - r.lane : 0; r.side = damp(r.side || 0, by, 3.5, dt); r.lane += r.side; }
      if (!rush && Math.abs(r.d - s.distance) < 1.5 && Math.abs(r.lane - s.lane) < 1.3 && s.hurt <= 0) { if (guard()) { r.stun = 1.2; s.hurt = 0.3; say('block'); } else { s.speed *= 0.76; s.hurt = 0.6; say('bump'); } s.lane = clamp(s.lane + (s.lane >= r.lane ? 0.7 : -0.7), -(HALF + 0.8), HALF + 0.8); }
    });
    for (let k = s.shots.length - 1; k >= 0; k--) {      // a shot flies down the track and bends towards the nearest kart ahead
      const sh = s.shots[k]; sh.t += dt; sh.d += dt * 42; const aim = s.rivals.filter((r) => r.d > sh.d - 1 && r.d - sh.d < 140).sort((x, y) => x.d - y.d)[0]; if (aim) sh.lane += (aim.lane - sh.lane) * Math.min(1, dt * 6);
      const hit = aim && Math.abs(aim.d - sh.d) < 1.8 && Math.abs(aim.lane - sh.lane) < 1.3; if (hit) { aim.stun = 1.8; say('hit'); } if (hit || sh.t > 3.2) s.shots.splice(k, 1);
    }
    if (level >= 3) {      // a rival shoots: a warning on the lane, then the ball. A shield throws it back; leaving the lane in time also helps
      if (s.danger) { const q = s.danger; q.t -= dt; if (q.t <= 0) { s.danger = null; s.next = s.elapsed + 12 + rnd() * 5; if (guard()) { s.blocked += 1; q.r.stun = 1.8; say('block-shot'); } else if (Math.abs(s.lane - q.lane) < 1.5) { s.hits += 1; s.spinT = 0.9; s.hurt = 0.9; s.speed *= 0.5; say('shot-me'); } else { s.dodged += 1; say('dodge'); } } }
      else if (s.elapsed >= s.next && s.distance < finish - 60 && !(level >= 2 && !s.stopped && s.distance > 2 * length - 60)) { const r = s.rivals.filter((x) => Math.abs(x.d - s.distance) > 3 && Math.abs(x.d - s.distance) < 70 && x.stun <= 0).sort((x, y) => (x.d > s.distance) - (y.d > s.distance) || Math.abs(x.d - s.distance) - Math.abs(y.d - s.distance))[0]; if (r) { s.danger = { t: WARN, lane: s.lane, r, gap: r.d - s.distance }; say('warn'); } else s.next = s.elapsed + 2; }
    }
    for (const it of things) {
      const round = Math.floor((s.distance - it.d) / length), passed = round * length + it.d; if (passed <= old || passed > s.distance || it.round === round || Math.abs(s.lane - it.l) > (it.kind === 'pad' ? 2.1 : 1.5)) continue; it.round = round;
      if (it.kind === 'cone') { if (guard()) say('block'); else { s.speed *= 0.56; s.hurt = 0.85; s.cones += 1; say('cone'); } }
      else if (it.kind === 'coin') { s.coins += 1; say('coin'); } else if (it.kind === 'pad') { s.boostT = Math.max(s.boostT, 1.1); s.pads += 1; say('pad'); } else if (it.kind === 'box') { if (!s.item) { s.item = nextItem(); say('item'); } else say('full'); }
    }
    if (fit) for (const p of s.patches) { const x = s.distance - 2 * length; if (Math.abs(x - p.d) < p.h && Math.abs(s.lane - p.l) < p.w) { if (!p.hit) { p.hit = true; say(loose > 0 ? 'slide' : 'splash'); if (loose > 0) { s.slip = 0.45 + loose * 0.4; s.slipTo = s.lane >= 0 ? 1 : -1; endDrift(); } } } }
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
