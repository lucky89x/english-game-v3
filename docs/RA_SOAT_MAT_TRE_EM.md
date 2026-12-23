# Rà soát bằng mắt của trẻ em (23/12/2026)

## Gửi anh

Em cho bốn "bé giả" đi thử bốn chặng (ngày đầu, giữa game, cuối game, một ngày thường) bằng cách đọc game, chưa phải trẻ thật chơi. Phần tốt: từ nào cũng được dạy trước khi hỏi, sai không bị phạt, có mũi tên chỉ đường, truyện về Hugh hay. Phần nên sửa: ba vùng đầu có bài học của chú Sam nhưng không có gì chỉ tới, mũi tên lại dẫn bé đi đánh quái; đứng cạnh chú Sam hay bấm nhầm vào thuyền; xong nhiệm vụ không ai báo vào nhận thưởng; vài câu chỉ dẫn sai sự thật. Phần lớn là việc nhỏ. Càng về cuối, việc càng lặp lại: chỗ này cần nhiều công hơn. Chán hay không thì phải nhìn hai bé chơi mới biết.

**Tình trạng (23/12):** đã sửa mục 1–23, 24 (phần nhỏ), 25–34, 35 (phần nhỏ). Mục 36–40 (việc mới cho nửa sau game) đã viết và gộp vào (luật (cp), (cq)).

---

## For the programmer

How this was made: four playtest reports were checked finding by finding against the code at `ba6c839`. Everything below was **read in the code**, a few points also computed in node; nothing was played in a browser and no test was run. "Computed" marks the numbers that came from a script. The inside of the mini games with levels is left out on purpose (being rewritten).

Who: **6** = grade 6 (11 years, little English), **8** = grade 8 (13 years). Size: S under 1 hour, M half a day, L more. Order: (how much a child suffers x how often) / effort.

### 1. Table

| No. | Finding | Who | Where | Smallest repair | Size |
|---|---|---|---|---|---|
| 1 | Next to Sam in the village, E opens the boat, not Sam. Computed: within 3 m of him 1077 standing spots answer the boat, 940 answer Sam. He is the teacher there | both | `src/main.js:480` (SAM_HOME), 1974 (gate), 2081 (Sam); `src/core/world.js` GATES.village | Move SAM_HOME to `[12.2, 14.5]` | S |
| 2 | Sam's daily lesson, letter and reading have no mark in village and forest; in the harbour his "!" is always there, also when he has nothing. The quest text sends her to the south bridge, but he is at the boat landing | both, daily up to level 20 | `src/main.js:2472`, 2484–2512, 697; `src/core/quests.js:20, 29, 34` | One helper for "Sam has something", true texts | S |
| 3 | While she must read, serve customers or search, the gold arrow leads to a monster field (crystal quest: to the bats, level 10; reading jobs: against law (ad); rope and log; Ben's market) | both, 6 most | `src/main.js:423–442`, 389, 2500; `src/game/combat.js:530–536` | One guard before `return huntGoal()` | S |
| 4 | A finished main quest is not announced: only a red dot. The first four quests are worth 133 % of level 1 (computed), and she may never collect them. The daily toast is in English and does not say where to go | both | `src/main.js:342` (refresh), 951; `src/core/quests.js:60` | Two Vietnamese toasts | S |
| 5 | Opening the word book once marks every word of the Unit as seen: the teaching cards are skipped, bubbles treat the words as old, and "✔ Con đã trả lời đúng từ này" also stands under words answered wrong | both, 6 most | `src/main.js:1564–1568` | Remove the marking; tick only when `right > 0`; weak words first | S |
| 6 | The big "!" over every mini-game host never goes out (it reads `profile.plays`, which nothing writes any more), so "!" stops meaning "important" | both, always | `src/main.js:2468–2471, 2474, 2489, 2502–2505` | Delete these pushes; the hosts keep their ♪ | S |
| 7 | From the harbour on, one of the three daily jobs is always in the harbour, for ever, though there is no fast travel. At level 40 that is a long walk back | both, daily from level 20 | `src/core/quests.js:88` | Harbour job only until the level-10 exam is passed | S |
| 8 | After a wrong answer at a boss's shield the text says "Đánh tiếp", but hits do nothing while the shield is up. "Word shield! Press E" is English only | both | `src/main.js:2313, 2322, 2332`; `src/game/combat.js:320, 338` | New texts | S |
| 9 | The second forest board job is 2 giant mushrooms: level 16, elite, 1806 HP, for a child of level 10–11. There is no refusing a job and main quest `hunt2` needs two jobs | both | `src/core/rules.js:421–424`; `src/core/quests.js:33` | Swap jobs 2 and 3 | S |
| 10 | `<land>_lesson` (3 lessons, one a day) stays on the goal card after today's lesson; the quest book says the next ones are locked, which is untrue. She thinks she is stuck for two days | both, every land | `src/main.js:340`; `src/ui/journal.js:62`; `src/core/quests.js:51, 58` | Show the next open quest; true text | S |
| 11 | The arrow shows the boss only at the level cap, where the first win pays 0 EXP (at level N−1 it pays 15 % of a level) | both, once a land | `src/main.js:426` | Arrow to the boss when the boss quest is current and she is strong enough | S |
| 12 | After an exam the owl always says the next land is open, also when the boss still stands, and at level 70 where there is no next land. At level 20 "sắp mở" is old | both | `src/main.js:1886, 1901`; same idea at 970, `src/game/combat.js:374`, `src/ui/ui.js:76` | True texts | S |
| 13 | The five reading jobs of maps 1–3 pay 1–2 % of a level, plain jobs beside them 3–10 %, lands 4–12 pay 7–13 % (computed). Law (ax) says reading pays 2.5 times: a forgotten old formula | both | `src/core/rules.js:563` | Same formula as line 566 | S |
| 14 | Keepers of lands 4–12 repeat all their opening pages every day until the boss is beaten; after the lesson nothing shows that a letter or a reading is still waiting | both, daily | `src/main.js:673–690`, 2479 | From the second visit one line, then the choices; coloured "!" while letter or reading is open | S |
| 15 | In the first minutes Kit (25 s), Mai (65 s) and the fair toast (6 s) come in the middle of Tom's story, and the friends take E first | 6 | `src/main.js:1218–1260`, 962, 2390 | No walking up and no fair or guest toast in the village before story step `done` | S |
| 16 | About 12 pages of text before the first step: opening, boat, 5 key pages | 6 | `src/main.js:292–300` | At first only Pip, Move, Talk; Fight when the first monster is near, Bag at the first item. The opening story stays (asked for on 18/11) | S |
| 17 | The goal cards of the village and forest story are English only, on the first day | 6 | `src/main.js:332–337`, 389 | `ui.clue` already takes `{en, vi}`: add the Vietnamese | S |
| 18 | Wrong answer about Tom's letter or Pip's plan: only a hint, the text to read is gone | 6 | `src/game/village.js:53–60, 161–171` | Show the pages again before the second try | S |
| 19 | "lần đổi đầu miễn phí" is false: every change of element costs 400 + 80 x level | both | `src/ui/skills.js:102` | "Sau này đổi hệ được nhưng tốn vàng, điểm được trả lại hết." | S |
| 20 | At the cap the lesson still promises EXP and pays 0, without a reason | both | `src/main.js:673–711` | Say: "Con đang ở cấp cao nhất của vùng nên bài này không cộng EXP, nhưng từ vẫn được ghi nhớ." | S |
| 21 | Old or untrue small texts: `payNote` leaves out learning; the element list has monsters that no longer exist; "tủ đồ (phím V)" is U; daily `kill` and `mini` name only old places | both | `src/game/minigames.js:19`; `src/ui/skills.js:131`; `src/main.js:1005`; `src/core/quests.js:65, 68` | Correct them; build the element list from MONSTERS | S |
| 22 | Wrong directions in texts that must be read: Amir says the Sun Temple is south (it is north-west of the obelisk); the wraith job says library (west side) and "in the east"; the Queen stands south of the ruins, not west | 8 most | `src/core/residents.js:18–19`; `src/core/rules.js:459, 521`; `src/core/quests.js:36` | See texts under 22 | S |
| 23 | In lands 4–12 the mini-game hosts have no ♪ on the small map | both | `src/main.js:2482` | Add `...mini.markers()` to the push (it filters by region itself) | S |
| 24 | Lord Hush comes back to be beaten again after 300 s although Hugh is a friend now, and the Journey card says "visit him in the Dream Kingdom" where he is not | both, at the end | `src/game/combat.js:360, 424–429`; `src/core/saga.js:99` | S: do not revive or mark boss13 after its flag. M: Hugh (`chr_hugh_boy_v01`) at the Silent Door | S, M |
| 25 | Mai's story page of the day is hidden as choice 3 or 4 of her menu | both | `src/main.js:1229–1233` | A `story` reason in `buddyReason`, call: "I wrote a new page. Do you want to hear it?" | S |
| 26 | The guest at home is known only once she is in the house | both | `src/main.js:1398` | One quiet toast a day: "🏠 Hôm nay có khách tới nhà con. Ghé nhà xem ai nhé!" | S |
| 27 | Walking 15 m from Ben's market throws the round away without a word | 6 | `src/main.js:2500`; `src/game/village.js:122` | Toast: "Con đi xa quá nên khách về hết rồi. Quay lại gặp Ben để làm lại nhé." | S |
| 28 | The axe costs a second full round of five customers | both | `src/game/village.js:12, 80` | Two customers in step `gather` | S |
| 29 | Unarmed, a level-1 monster takes 17 hits (computed). The weak fists are the father's decision; that a wooden sword (45 gold) helps is not on the goal card | 6 | `src/main.js` questNote | Once, with 45 gold and no weapon: "Con đủ tiền mua kiếm gỗ rồi (45 vàng). Có kiếm đánh mạnh hơn nhiều!" | S |
| 30 | Pet: the refusal of the gift is English and says "tomorrow", though feeding and playing now is enough; "some apple", "some egg" is wrong English | 6 | `src/ui/petpanel.js:22`; `src/core/pet.js:55` | Vietnamese text with the true reason; a/an/some for each food | S |
| 31 | No bag and no word-book button on the toolbar; I opens an old text bag, V the real one | 6 | `src/main.js:2153, 2163–2164` | Two buttons; I opens the V window | S |
| 32 | The same person twice: Hazel is the herbalist with a shop, and in the grade 8 reading a pupil of 14 with exams | 8 | `src/core/readings.js:64–72` | Another name for the pupil, "Maya" (add it to NAMES in `explain.js`) | S |
| 33 | No list "today": lesson, three jobs, Mai's page, guest are in four places | both, daily | `src/ui/journal.js:66–73` | Lesson and story page as two lines above the daily jobs (no pay, law (bd) unchanged) | M |
| 34 | The grammar page opens every day with the same sentence about the Dark Wind | both, daily | `src/main.js:833` | Only the first time in a land; later: "Let's look at this page again." | S |
| 35 | At level 10–20 the owl is only in the village, and asks the grammar of the region she stands in there: Unit 1 | both | `src/main.js:436–437, 1905` | S: use the Unit of `bestRegion()`. M: an owl in the forest | S, M |
| 36 | Boards run round: the second time the same texts with the same answers | both, mid and late | `src/core/rules.js` hunts, `src/game/combat.js` board | A second text for each reading job, other item and place words | M |
| 37 | Nine lands have the same quest list with other names | both, late | `src/core/quests.js:46–53` | One own quest per land through its two residents, taken out of the same 1.35 levels | M |
| 38 | All bosses fight the same way: three balls every 3.6 s, shields at 75, 50, 25 % | both | `src/game/combat.js` | One own move for bosses 8 and 13 first; Hush asks for kind sentences instead of "Ha ha! Wrong word!" | M |
| 39 | Kit's promises ("I will tell you what I saw near the Ancient Golem") are never kept: always the same thanks | 8 | `src/core/buddies.js:36–49`; `src/main.js:1289` | One closing line per job, 12 lines | S |
| 40 | At 70 with everything done, no EXP and no closing scene | both, far away | `src/main.js:1886`, `src/core/saga.js:99` | A closing talk with all keepers' names; can wait | M |

### 2. The first twelve: exact change

Before every one: `node --test tests/unit.test.mjs` afterwards; the numbered lines may have moved.

**1. Sam away from the boat** (`src/main.js:480`)

```js
const SAM_HOME = [12.2, 14.5];      // 5.8 m from the boat gate: E beside him must always be Sam
```

Checked in node: walkable all round (72 of 72 points), on the path, no tree or wall within 4 m, reachable from the spawn, 7.8 m from the fishing spot. Not checked: how it looks (his fishing pose is now on the path, so take a picture; if he sits with a rod, let him stand). The quest `harbor` says "Ra bến thuyền bên sông (chỗ chú Sam câu cá)": change to "Ra bến thuyền bên sông (gần chú Sam)". New unit check: for the village, distance from SAM_HOME to every gate is at least gate radius + 3 m (move the constant to `src/core/` to test it).

**2. Sam's mark, and texts that are true**

```js
/** What Sam has for the child here (same conditions as samLetter). The arrow follows the mark only for the lesson that pays or the current reading quest. */
function samMark(land, busy) {
  const v = land === 'village', cur = Q.mainCurrent(profile);
  const letter = !!Letters.LETTERS[land] && !Letters.letterRead(profile, land) && !(v && !profile.flags.forest_open);
  const lesson = lessonReady(land) && !(v && !profile.flags.bridge_fixed), passage = readingOpen(land) && !(v && !profile.flags.bridge_fixed);
  if (!letter && !lesson && !passage) return [];
  const go = !busy && ((lesson && !Save.atCap(profile)) || (letter && !!cur && cur.id === land + '_read'));
  return [{ x: sam.x, z: sam.z, text: '!', ...(go ? {} : { color: '#ffd23c' }) }];
}
```

`pickGoal` skips marks with a colour, so a coloured "!" is seen but does not pull the arrow. Use: harbour, replace line 2472 by `markers.push(...samMark('harbor', false))`; forest, after the ★ lines, `samMark('forest', quest.step !== 'done')`; village, after the story marks, `samMark('village', story.step !== 'done')`. Let `samLetter` read the same three conditions so that they cannot drift apart.

Texts in `src/core/quests.js`:
- `village_read`: `Nói chuyện với chú Sam (ở gần bến thuyền bên sông), chọn "Read the letter": con đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi (chưa hiểu từ nào thì bấm H).`
- `harbor_read`: `Ở Cảng Mặt Trời, nói chuyện với chú Sam (cuối cầu tàu nhỏ, phía Nam cảng), chọn "Read the letter": con đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi.`
- `forest_read`: `Trong Rừng Ký Ức, nói chuyện với chú Sam (ở khu cắm trại, phía Đông Nam), chọn "Read the letter": con đọc lá thư tiếng Anh rồi trả lời đúng cả 3 câu hỏi.`

**3. No hunting arrow while she has something else to do** (`src/main.js`, end of `pickGoal`; import `hunt`, `huntsOf` from `./core/rules.js`)

```js
/** She has to read, serve or search now: an arrow to a monster field would lead her away (law (ad)). */
function noHuntArrow() {
  if (L.NAME === 'village' && (story.step !== 'done' || story.market)) return true;
  if (L.NAME === 'forest' && quest.step === 'seek') return true;
  const w = wild && wild.on(L.NAME, profile) ? hunt(profile, L.NAME) : null; if (!w || !w.active) return false;
  const list = huntsOf(L.NAME), q = list[w.i % list.length]; return !!q.type && w.got < q.need;
}
```

`return noHuntArrow() ? null : huntGoal();` The line above it (board job) stays, so a plain job she took keeps its arrow. Goal card in step `gather`, line 389:
- en: `Find: ☐ rope   ☐ log   ☐ axe` (as now)
- vi: `Tìm sợi dây thừng và khúc gỗ dọc con đường tới cây cầu, rồi xin Ben cái rìu. Đọc kỹ tên trước khi nhặt nhé.`

Do not mark rope and log with "?": there are decoys (chain, boulder) and the word is the question.

**4. "Your quest is finished"** (`src/main.js`)

Line 951: `` ui.toast(`📜 Xong việc hôm nay: ${q.vi} Bấm N để nhận thưởng.`) ``

In `refresh()`, never over a talk (`!ui.busy && !holdAnnounce`), with a new profile field that old saves do not have:

```js
const told = profile.toldMain, ready = Q.mainToClaim(profile);
if (!told) { profile.toldMain = Object.fromEntries(ready.map((q) => [q.id, 1])); if (ready.length) ui.toast(`🎁 Con có ${ready.length} phần thưởng chưa nhận. Bấm N để mở sổ nhiệm vụ nhé!`); }
else for (const q of ready) if (!told[q.id]) { told[q.id] = 1; ui.toast(`🎁 Con làm xong nhiệm vụ "${q.en}" rồi! Bấm N để nhận thưởng.`); sfx('fanfare'); break; }
```

One at a time (`break`): a toast covers the one before. On a touch screen say "nút 📜" instead of N if that is the button there.

**5. The word book must not switch the teaching off** (`src/main.js:1564–1568`)

Delete the `seen` loop and its `save()`. Then:

```js
const row = (c) => profile.words[c.id], today = Review.today();
const rank = (c) => { const r = row(c); return !r ? 2 : r.wrong > 0 && r.box < 3 ? 0 : r.due <= today ? 1 : 3; };      // missed, due, new, known
const list = [...unitCards].sort((a, b) => rank(a) - rank(b));
```

Line under a card:
- `right > 0`: `✔ Con đã trả lời đúng từ này ${r.right} lần. Bấm 🔊 để nghe lại.`
- met, never right: `Từ này con hay nhầm. Nghe, đọc to hai lần rồi nhớ nghĩa nhé.`
- new: `Từ mới. Nghe, đọc theo rồi nhớ nghĩa nhé. Esc: đóng sổ.`

Children who already opened the book have `profile.seen` filled; leave their data alone.

**6. "!" only for things that matter** (`src/main.js`)

Delete lines 2468–2471, 2474, 2489 and the loop 2502–2505. Style, Café and Salon doors: push `{ x, z, text: '♪', color: '#b8f0a0' }` like the other hosts, unless `mini.markers()` already has them. `host` in `pickGoal` can stay. Tests that look for `host: true` marks: search first. `src/ui/admin.js:141` (button for the old limit) has no use any more.

**7. Harbour job only while the harbour is her land** (`src/core/quests.js:88`)

```js
const sea = p.flags && p.flags.map2 && !(p.gates && p.gates[10]);      // after the level-10 exam she lives further on, and there is no fast travel
const ids = sea ? [...pick(DAILY.filter((q) => q.map === 2), 1, 'sea'), ...pick(pool, 2, '')] : pick(pool, 3, '');
```

The unit test "Map 2 player day" uses a profile without `gates`, so it still holds; add one profile with `gates: { 10: true }` that gets no `sea_` job. `song` (Anna's house) and `star` can only be done in the village: leave them out of `pool` when `p.region` is one of maps 4–12; `kill`, `bubble`, `chest`, `mini`, `right` and `shop` remain. The text of `shop` names only Bram and Rose: check that a shop in the lands counts too, else leave it out as well.

**8. The shield**

- `src/game/combat.js:320, 338`: `🛡️ Word shield! Press E · Khiên chữ! Đánh không vào đâu: bấm E để trả lời.`
- `src/main.js:2332`: `` `${card.word} = ${card.vi}. Khiên vẫn còn: bấm E để thử câu khác nhé.` ``
- `src/main.js:2313, 2322`: `` `${full} · ${gi.why} Khiên vẫn còn: bấm E để thử câu khác nhé.` ``

**9. Second forest job** (`src/core/rules.js:421–424`)

Order: bat 3, **bat 5, shroom 2**, shroom 4, then wisp, fox, orc as now. Reading jobs stay where law (an) puts them, and the EXP is computed from the monster, so nothing else moves. New texts for the bats, because "are back" now follows directly:
- easy: `Oh no, more bats are coming! Can you chase away five?`
- hard: `The bats have come back with their friends. Could you chase away five of them?`

`hunt2` in `quests.js:33`: `Vào Rừng Ký Ức, hoàn thành 2 việc ở bảng săn quái cạnh đường vào rừng (đuổi dơi). Chưa đủ sức thì học bài với chú Sam trước nhé.` Then run `node tools/balance_doc.mjs`.

**10. "Come back tomorrow" is not a dead end**

`questNote()` (`src/main.js:340`): if the current quest is `<land>_lesson` and `!lessonReady(land)`, take the next quest that is not done and add one line:
- vi: `Hôm nay con học xong rồi, mai học tiếp nhé (${n}/3 buổi). Bây giờ: ${next.vi}`

`src/ui/journal.js:62`, for quests after the current one: `Con có thể làm việc này bất cứ lúc nào: ${q.vi}` for the ids ending in `_hunt`, `_read`, `_lesson`, `_boss`, `_exam` of a land she has opened. Keep "Làm xong nhiệm vụ trước để mở." only where it is true (another land, story steps). Icon ▫ instead of 🔒 there.

**11. Arrow to the boss while the win still pays** (`src/main.js:426`)

```js
const mq = Q.mainCurrent(profile), bossQuest = !!mq && /^boss[234]$|_boss$/.test(mq.id);
if (Save.atCap(profile) || bossQuest || (L.NAME === 'village' && lv >= 4 && !profile.flags.boss1)) {
```

The line below already asks for a living boss of this region, not yet beaten, and `lv >= m.def.level`; and the gate branch has its own `atCap`. With point 10, use the same "current quest" function in both, otherwise an unfinished lesson quest hides the boss.

**12. The owl tells the truth** (`src/main.js:1886, 1901`)

After `passGate`: `const now = WORLD.MAPS.find((m) => WORLD.levelsOf(m)[1] === L0), next = now && WORLD.MAPS.find((m) => m.no === now.no + 1), open = !!next && WORLD.opened(profile, next.id);`

- open: en `Wonderful! ${g.right} of ${g.total}. The road to the next land is open!` / vi `Con đúng ${g.right}/${g.total}, qua bài thi rồi. Đường sang ${next.vi} đã mở!`
- not yet open: en `Wonderful! ${g.right} of ${g.total}. You passed the test! There is one more thing to do.` / vi `Con đúng ${g.right}/${g.total}, qua bài thi rồi. Còn một việc nữa là sang được vùng mới: ${Q.mainCurrent(profile).vi}`
- level 70: en `Wonderful! ${g.right} of ${g.total}. This was my last test. You are the Voice of the World!` / vi `Con đúng ${g.right}/${g.total}. Đây là bài thi cuối cùng rồi. Con là Tiếng nói của Thế giới!`

Before the exam (1901): at 70 `Hoo-hoo! Are you ready for my last test?`, else as now. The texts "sang vùng mới" at the cap (`main.js:970`, `combat.js:374`, `ui.js:76`): at level 70 `Con đã đạt cấp cao nhất của game!`

**Also ready to paste**

- **13** (`src/core/rules.js:563`): `const m = MONSTERS[q.kind], n0 = q.type === 'fetch' ? q.need / q.drop : q.need, n = n0 * 1.25; q.exp = Math.round(m.exp * n0 * 2.5 * HUNT_PAY);` and leave gold as it is. Result (computed): village job 5 from 1.5 % to about 9 % of a level, forest 2.0 to about 12 % and 1.1 to about 7 %, harbour 2.4 to about 15 % and 1.4 to about 8 %. The law already says this; tell the father the new numbers. Run `node tools/balance_doc.mjs`.
- **14** short line of a keeper from the second visit: en `Hello again! What shall we do today?` / vi `Chào con! Hôm nay mình làm gì nào?`
- **16, 17** cards: `arrive` Nói chuyện với bác Tom ở quảng trường (bấm E). · `letter_find` Tìm lá thư của bác Tom ở gần cửa nhà bác, phía Bắc. · `letter_return` Mang lá thư về cho bác Tom. · `jars` Tới chợ giúp Ben. · `jars_play` Đọc món khách cần rồi tìm đúng hũ. · `tom_bridge`, `open` Bác Tom đang đợi con ở quảng trường. · `bridge` Gặp chú Sam ở cây cầu gãy phía Nam. · `plan` Nghe Pip đọc kế hoạch rồi xếp các bước theo thứ tự.
- **22** Amir easy: `From here, the Sun Temple is north-west and the Sand Ruins are west.` Hard: `From here, the Sun Temple lies to the north-west and the Sand Ruins lie to the west.` Wraith, line 521 easy: `Who whispers in the old streets at night? It is a wind monster. It is level 32 and it lives in the east. Find it and stop three.` Hard: `Somebody whispers in the old streets at night. It is a wind monster of level 32 that lives in the east of the ruins. Could you find it and stop three of them?` Line 459: `near the broken tower` instead of `in the library` / `in the lost library`, and end the hard one after "books are losing their words" with "Please stop them!" as now. Queen: `… tìm bãi trống phía Nam tàn tích …`

### 3. Refuted or corrected

- **Rope and log need a mark:** no. The word is the question and the decoys are there on purpose; Sam also says it in Vietnamese. Only the arrow and the card are wrong (3).
- **"Tom's two orders contradict each other"** (level 5, king, owl): no, the badge text is a list of conditions. Only its order is unlucky.
- **"The toolbar always shows 🐠 and 🗺️":** false, 🐠 comes with the sea and 🗺️ only on the isle. What is missing is the bag and the word book (31).
- **"Nobody says what the change of element costs":** half false, the change tab gives the price correctly; only the first page lies (19).
- **"Mai's story is never offered":** too strong. She walks over once a day to chat, but does not mention the page (25).
- **"Forest board: sort all jobs by level":** against law (an), reading jobs stand at the end. The swap is enough (9).
- **"An extra lesson when today's is done":** against law (bd). Only the text must stop looking like a dead end (10).
- **"EXP or gold from mini games", "fewer monsters for a level", "fast travel":** decided by the father, not to be raised again.
- **"Sleep should also help learning":** law (j) says monsters only; that is a new balance decision, not a fault.
- **"Fists are too weak":** decided on 25/11; only the hint is missing (29).
- **"Crystal quest without help":** false, there are four levels of clues; only the arrow lies (3).
- **Doubles merged:** Sam's missing mark (four reports), hunting arrow (three), boards that repeat (two), level 70 (two), quest toasts (two), word book (two).
- **Weekly report twice** (Admin and family page): true, harms nobody, not worth a turn now.

### 4. Leave these alone

- A word is shown and read aloud before it is asked, everywhere.
- Failing costs nothing: fainting, the owl's review, the exam that teaches the missed questions again.
- Goal card, gold arrow, dotted trail, click to walk, "Chưa hiểu · H". The repairs above only change where the arrow points.
- The nine-answer daily lesson, paid once at the end, and "enough for today".
- The first day in a new land: keeper, two residents with a message, new monsters, trophies.
- Hush and Hugh in small pieces, Mai's diary, the keepers' lost words (questions, comparisons, wishes): the best story thread of the game.
- The question gate of the mini games, which promises EXP only when it pays.
- Kit and Mai walking up politely, once the first story is over.

### 5. Only the father can decide

- Forest levels 11–17 are thin, because the Mushroom Queen wakes only at 17. Wake her at 14?
- The Sky Kingdom covers ten levels (35–45) with the content of five. More content, or fewer levels?
- Should a good sleep also give a little more EXP for lessons?
- Should the first change of element really be free, as the text promised?

### 6. Only the real children can show

- Does the 11-year-old read the Vietnamese lines, or press E through everything? How many pages before the first step does she bear?
- Is looking for the rope and the log fun, or does she stop there?
- Do they go to Sam on their own once he has a mark? Do they return for the lesson on the second day?
- How long is one land really (days, not minutes), and where do they stop wanting the next one?
- Do toasts, friends and the guest of the week please or annoy? Are the toasts gone before they are read?
- How does the first mushroom fight feel: exciting, or too long?
- Do they notice that the board gives the same text again?
- Are three mini games as a main quest of the harbour a rest or a detour?
- Does the 13-year-old find the pet, the board and Pip childish? Does he care about Hugh?
- Does the English voice on the family's own computer sound clear?

How to watch: sit beside them for 20 minutes, do not help, and write down only three things: where they stop, what they ask, when they laugh.
