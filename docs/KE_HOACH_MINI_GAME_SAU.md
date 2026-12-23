# Kế hoạch làm các mini game cũ sâu hơn (lượt 141, 22/12/2026)

Anh dặn: "tinh chỉnh thêm nội dung các mini game hay hơn đừng đơn giản quá nhanh gây chán cho trẻ". Tóm tắt: mỗi trò có 4–6 **màn**, mỗi màn thêm một ý mới; ba sao mỗi màn; câu làm sai quay lại; mức nhận quà giữ nguyên; làm màn 1–3 của từng trò trước, chờ hai bé chơi rồi mới làm tiếp. Bảy gói việc ở mục 3. Phần dưới viết bằng tiếng Anh cho người viết mã.

**Tình trạng (23/12):** màn 1–3 của mọi trò đã phát hành (lượt 142, 143). Màn cuối: xong Xếp kẹo, Xếp hình, Bắn cung, Đua xe (lượt 144), Nấm, Hái táo, Café, Style (lượt 145); đang làm Salon, Fishing, Slide, Robot, Rune, Balloon, Bazaar, Mine (lượt 146); còn Rescue, Dream, Fairy Games; sau đó xem bốn trò đèn lồng và phòng nhạc (chưa ai xem kỹ).

# Deeper mini games: final plan (22/12/2026)

Request: "refine the content of the mini games so they are more fun; not so simple that children are bored quickly."
Scope: the 20 older games. Not touched: Quayside Crane, Torchlight Tag, Camels Can Read, Pyramid Doors (`core/pyramid.js`, being built now). NOT EXAMINED by anyone: the four lantern games (fireflies, vault, courier, workshop) and the music room; look at them after this plan.

## 0. What I checked, and what I changed because of it

| Claim | Result | Decision |
|---|---|---|
| Snow Slide needs no reading | True: every gate has one correct form | New gates; at most 2 of 12 are "form" gates. With 3 hearts and 3 form gates (the designer's mix) a non-reader wins 2.0%, with 2 it is 0.8%. No heart is given back |
| Rescue map cannot be won without reading | **False.** With automatic pick-up a driver who reads nothing saves 5 of 6 in 18-31% of visits | Pick-up needs the HORN, and horns are limited. Groups + 1 horns a mission: 1.5%; groups + 0: 0.3%. We use groups + 0 and one spare horn a visit |
| Mine: notes make the child read | **False** if the big stone sparkles: sparkles alone won 63-86% | Big stones do not sparkle. 3 picks a chamber, 4 big stones in the visit: random 1.0%, sparkles only 2%, reader 99%, reads half 43% |
| Kart: last tracks cannot be won | The land's bonus and the tier bonus are added in `raceGame3d` (city 0.20, dream 0.24) | Cap the sum at **0.10**: a careful bot is first in 100% on harbour, desert, city and dream (at 0.12 still 75% on dream); random steering is never in the first two |
| Fishing zone runs off the bar | True: start `90 + rnd * (360 - width)`, so the end can be 450 on a bar of 360 | `90 + rnd * (270 - width)` |
| `fishGame` is never opened | True: `main.js` only imports it | Used in WP7, else the pier drawing stays unused |
| `profile.mini.stars` is taken | True: the hidden village stars | New key `profile.mini.lv` |
| "Level 1 = today's game" (two designers) | Wrong for a game that takes 42 s: the first visit would still be the boring one | Level 1 is already the NEW game with gentle content. Today's boards remain only for calls without `opt` (unit tests, fallback). Exceptions named in section 2 |
| English in the kart race | `race3d.js`, 24/11: "she only drives in it, nothing to distract" was the father's decision | No radio calls while driving. A pit stop with the kart standing still is allowed. The radio is a question for him (section 4) |

Numbers marked (sim) come from bots written for this plan (`deep/head/*.mjs`) and by the three designers. No child was observed. All thresholds are to be tuned by the tests of 1.8.

## 1. The shared framework

### 1.1 Files
- `src/core/levels.js`: pure functions, no DOM.
- `src/core/deep/<id>.js`: rules, sentences and `LEVELS` of one game. `src/ui/deep/<id>.js`: its board. Both exist as stubs from WP1 (`LEVELS = []`), so a package edits only its own files.
- `src/core/deep/index.js`: imports every `core/deep/<id>.js` once; exports `DEEP = { id: { LEVELS, WORDS, NAMES } }`. `core/explain.js` adds all `WORDS` ('tunnel:đường hầm|…') to `DICT` and all `NAMES` to `NAMES`, so nobody edits the one long line of `MORE`. A deep file must not import `explain.js` or `tasks.js` (circular); `landgames.js`, `examples.js`, `grammar.js` are safe.
- `src/ui/levels.js`: `levelMap(...)`, `ideaCard(...)`, `levelStrip(...)`; drawn with `ui/art/kit.js`.
- A game with `LEVELS.length === 0` runs exactly as today. So packages ship one by one.

`LEVELS` row: `{ en, vi, idea: { en, vi }, goal, clean, skill }`, e.g. `{ en: 'Listen to the end', vi: 'Nghe hết câu', idea: {…}, goal: 'Đúng 6 trên 8 lệnh', clean: 'Đúng cả 8', skill: 'Không dùng gợi ý' }`.

### 1.2 Save (optional, no new SAVE_VERSION)
```
profile.mini.lv = { shroom: { top: 3, stars: [3,2,1], pts: [80,120,60], seen: ['f12'], miss: ['f07'], tries: 0 } }
```
`stars` and `pts` by level - 1; `seen` at most 60 ids, `miss` at most 8; ids are short strings that never change meaning.
`lvOf(profile, id, n)` always returns a clean copy: not an object, NaN, strings, a hole in an array, a negative star, a list that is too long all become defaults; `top` is read as 1..n. If the stored `top` is larger than n (save from a newer build) it is read as n and never written back smaller. If `lv[id]` is missing and `mini.best[id]` reaches the prize score, `top` starts at 2. Add one fixture with good `lv` data, one with broken data.

### 1.3 Functions
- `lvOf(profile, id, n)`.
- `finish(profile, id, n, level, res)` writes `lv[id]` and returns `{ stars, newStar, opened, record, old, note }`; `note` is one Vietnamese line. Stars and `top` never go down; keys it does not know (such as `book` of Dream Weaver) are kept.
- `pickFresh(pool, k, st, rnd)`: at most two from `miss`, then unseen, then seen longest ago.
- `Again(gap = 2)`: a missed IDEA (not the same sentence) returns two or more tasks later. It gives record points and removes the id from `miss`; it NEVER changes the score, so it cannot help a guesser.
- `helperDue(st)`: `tries >= 2`.
- `bots(make, n)`: the test harness of 1.8.

### 1.4 The prize rule stays
- `PRIZES`, `wonPrize`, `prizeGap`, `guestNote`, `mini.best` are not changed. **Every level keeps the same score scale as today**: bazaar 8, slide 12, rune 6, balloon 5, robot 6, rescue 6, dream 8, shroom 8, fairygames 14, mine gems with 10 needed. So "con còn thiếu 2 điểm" stays true, and the prize can be won on ANY level, level 1 included.
- Everything extra (crystals, chalk, coins, fuel, mended tasks) goes only to `pts`, the record of that level.
- A guest visit in the village counts for levels, stars and record, not for the prize (rule cg).
- Still no gold, no EXP, no stickers with a date.

### 1.5 Stars
★ goal reached (games with a prize: the prize score; others: written in `LEVELS`). One star opens the next level. ★ clean English (named in `LEVELS`). ★ the skill of that game, without helper. The second and third star are independent once the goal is reached.
Two visits in a row without the goal: the next visit offers ONE helper ("Would you like some help?"): two seconds more, one more tool, or a magnifier that underlines the deciding words, never the answer. The goal star still counts.

### 1.6 How a level is chosen and shown
1. E at the host, then `playLevels(id, who, feeKey, build, extra)` in `main.js`.
2. `top === 1`: no map; gate (fee, three questions), then level 1. A fresh profile therefore sees the same order as today, and e2e and quick keep working.
3. `top >= 2`: the **level map comes BEFORE the gate**, so a child never pays only to look. It is an Arcade game with `onResult = (r) => go(r.level)`; `Arcade` needs no change (its callback already returns early on `onResult`). Escape closes it, nothing is paid.
4. The map: a path with one stone for each level that exists (no "coming soon" stones), 5-6 stones, number, three stars, record, a name of two to four words. The newest open stone is selected: Enter starts. ← → move, 1-6 choose, tap a stone. Under the path: "Mới: …" (the new idea) and the three star goals of the selected stone.
5. First visit of a level: `ideaCard`, one picture, one English line, one Vietnamese line, then ONE unscored try. On later visits the card is skipped.
6. In play: title "🍄 Mushroom Says · Màn 3"; the info line shows progress and `kỷ lục 120`. No timer is shown for reading.
7. After the game, in the existing dialogue: prize line, new star, level opened, record ("Màn 3: 120 điểm, kỷ lục cũ 95").

### 1.7 withTier and tiers.js
`TIER_RULES` and `withTier` stay for calls without a level, and `tierOf` for treasure, quiet fishing and the kart fallback. In level mode the LEVEL sets the numbers, never the hero's level: a level 70 hero in level 1 gets the easy numbers. `withLevel(g, id, lv)` in `ui/levels.js` replaces `withTier` there. The mechanics come from the level, the sentences from the band (A = grades 6-7, B = grades 8-9).
Factory call: `(rnd, { grade, level, st, helper, cards, theme, guest })`. Result: today's fields plus optional `goal, clean, skill, pts, seen, miss, study`. `study: 'reading' | 'grammar' | 'spelling'` with `right, asked` lets `main.js` call `Save.recordGame` for games that do not set `g.learn` (their time stays play time).

### 1.8 Rules for every deep game, tested in `tests/game_<id>.test.mjs`
1. Arc: warm-up (a quarter), twist (half), finale (a quarter). A visit takes 4-6 minutes at a steady reader's pace, never over 8; level 1 may take 3.
2. Nothing moves until `readTime(line) + 2 s` or the first key. Limits follow (cd): reading time + 6 s. R repeats the line. Presses are dead for 0.5 s after an answer.
3. Every generated task: exactly one answer (or one exact set), and one lure that fits HALF of the sentence.
4. A wrong answer: something funny happens on the board, then ONE line names the words that decided it.
5. Bots, 2,000 visits a level: random < 1% goals; stands still 0; ignores the sentence < 3%; reads half < 25% (Mine < 45%, sparkles are fair reasoning); perfect reader > 95% (Rescue > 90%).
6. Keyboard, mouse and touch for everything; touch targets at least 44 units; no answer by colour alone.
7. All words are known to `explain`; new names are checked against hosts, `NAMES` and `ui/creator.js`.
8. Hand-written items are printed WITHOUT answers and solved by another person before they ship.
9. At most 15 moving things, painted parts as `layer` stamps, no new post effect.
10. Read aloud only through `say` and `again` of `ui/landgames.js`.

## 2. The games

**One twist, one owner.** Grammar may come back in several games (that is good for learning); the mechanical twist may not.

| Twist | Owner | Taken away from |
|---|---|---|
| The child gives the orders | Mushroom Says | |
| Wind that must be read | Balloon | Archery, Fairy Games, Race |
| A text that lies, proved by facts | Gem Mine | Rune (lying door) |
| Advice that means the opposite | Snow Slide (Yeti) | |
| Several customers at once, remembering an order, "Actually…" | Café | Bazaar, Salon, Sweets, Robot |
| Order of the work (before, after, until) | Salon | Rune, Apples, Blocks |
| Budget | Style | Robot, Café |
| Setting a price | Bazaar | |
| Whom to fetch first | Rescue | Race, Apples |
| Place words with the hero's own body | Apples | |
| Amounts | Sweets | Apples |
| Judging someone else, telling what I did | Fairy Games | Style (photo captions) |
| Letters replaced by signs | Rune | |
| Word families, riddles | Word Chest | Balloon |
| Finding the fault from a test report | Robot | |

Cut as weak or copied: fog and night levels, budget in Robot, twins in Robot, change in Café, water rocks and miner's lamp in Mine, two lines at the counter in Bazaar, relay by name in Fairy Games, chocolate and jelly in Sweets, a ninth "mixed" stone.

Below: **B** = why it is dull, **R** = rules, **L** = levels, **C** = new content for both bands together, **S** = samples, **T** = tests.

### 2.1 Mushroom Says (`shroom`), 6 levels, pilot
**B** 52 s, 5 patterns; matching key words wins 80% in grades 6-7 (sim).
**R** 8 tasks, need 6. 3 warm-up orders, 3 with the level's idea, 2 where the child is the caller. Two of the six heard orders are traps. LURE RULE: a row is drawn again if colour, size and animal words alone find the mushroom (the trick falls from 0.67 to 0.17 an order; about 2.5 draws) (sim).
Caller: a star only the child sees marks one mushroom. She builds the order from tiles ("Mushroom says:", touch, jump on, the, big, red, second, mushroom, from the left, with a frog); Clover does exactly what it says. If it fits two mushrooms Clover stands between them: "Which one?" and one repair is allowed. From level 3 one of the two calls must TRICK Pip: leave out "Mushroom says".
Choice: a short order or one with two parts for +10 record points. Keys 1-6, 0; tiles by tap or arrows + Enter.
**L** 1 Listen to the end (today's orders with lures). 2 What are they doing? (seven poses, "the one that isn't singing"). 3 The row moves (the touched one closes, the jumped one goes to the end; "second" means something new). 4 Two steps. 5 A: "If there is a frog…, stay still"; B: "either… or", "except", "neither… nor" (a set of answers). 6 King Mushroom: all kinds; the whole ring obeys the child's two calls.
**C** 24 frames, 7 poses, 14 lines, 16 reasons.
**S** A: "Mushroom says: touch the mushroom that isn't sleeping!" A: "Mushroom says: jump on the snail's mushroom, then touch the one on its right!" A: "If there is a frog in the row, stay still!" B: "Mushroom says: touch every big mushroom except the one with the butterfly!" B: "Mushroom says: touch the red one or the blue one, but not both!"
**T** Old functions stay (`shroomRow/Plan/Round`, three traps of eight). quick `guest`, `forest`.

### 2.2 Hana's Harvest (`apple`), 5 levels, in the 3D orchard
**B** 30 s, no English, no decision; running to the oldest apple catches 94% (sim).
**R** 3 rounds of 60 s, 2 orders each = 6 orders, goal 4. Falling: red, green (with a leaf), golden apple, pear, plum, from level 2 a rotten one; a shadow shows the spot. Basket of 8. The clock of a round waits until the order is read. A wrong fruit fills a place; E at the compost heap empties the basket. Bring the basket to Hana or to the basket she named: she checks it and says what is wrong; one repair, which cannot give the clean star.
Choice: a golden apple (skill star: 4) takes a place in the basket.
The first catch works as today: at level 1 every fruit counts in `score`. At most 26 fruits a visit go into the bag (today's average), the rest "for Hana's customers".
**L** 1 Kinds and numbers. 2 "But not", rotten apples. 3 Which basket (between the barrels, behind Hana, next to the ladder). 4 Which tree (Hana says which tree shakes next: the tallest, the one by the fence) with a bird to chase off. 5 The harvest fair: five people, one sentence each, two share a basket.
**C** 30 frames, 20 reasons, 12 lines, 5 code-made meshes.
**S** A: "Catch three red apples, but don't catch any green ones." A: "Put two pears in the basket between the barrels." A: "The tallest tree is going to shake. Catch two plums there." B: "Don't take any fruit from the tree that is nearest to the fence." B: "Bring me at least four plums, and no more than one pear."
**T** e2e 177-186: Hana talks first; `active.id 'apple'`; standing under an apple scores ≥ 3; `active.time = 0.2` must end the WHOLE visit; `best.apple`. Goods prices unchanged.

### 2.3 Mimi's Sweet Shop (`candy`; also Cloud Candy, Dream Candy), 6 levels
**B** No goal; four in a row creates nothing; no English in play.
**R** First SET THE JAR from the customer's sentence: which colours, how many, which one never (six colour buttons, + and −, a "no" mark). No clock, no moves. Lid on: a mistake is explained and corrected. Then fill it by playing: burst sweets of a wanted colour fly in; a forbidden colour from the child's own swap (not from the chain) cracks the glass. 4 jars, 12-14 moves each, moves left go on. Goal: 3 recipes right at the first try AND 3 jars full. Clean: 4 recipes. Skill: no crack.
Special sweets from level 2, made by the child: four = striped (a row or column), L or T = wrapped (3 × 3), five = rainbow (one colour).
Choice: fire the striped sweet now or keep it for the next jar; a big chain or no crack.
Amounts: at most 6 of a colour for 7 moves. Canvas `aspect 560/690`, the strip is BELOW the board.
**L** 1 Numbers and colours. 2 "But no…", striped sweets. 3 Each (four children, two each), wrapped sweets. 4 Twice, half, more than. 5 Ice round some sweets, rainbow sweets; "instead of", "neither… nor". 6 The party: one text of 40-55 words, three jars.
**C** 40 frames, 8 party texts, 24 reasons, 12 lines.
**S** A: "I'd like six red sweets and four yellow ones, but no green ones, please." A: "There are four of us. Can we have two blue sweets each?" (8) B: "I need twice as many red sweets as yellow ones. Three yellow ones will be enough." B: "I was going to ask for ten green sweets, but half of that will do."
**T** e2e 217-227: at level 1 a swap works AT ONCE (the first jar sets itself, as the unscored try); cell = width / 7; `moves = 0` ends the visit; `best.candy`. Specials live in a second array, never in `board`. A careful bot fills the jars on ≥ 70% of boards.

### 2.4 Max the Builder (`blocks`; also Rune Blocks), 6 levels
**B** It can only be lost. Half of the strong games end at the speed wall.
**R** 5 building orders, goal: 4 of 5 and the level's rows; then the visit ENDS WITH A WIN. An order is a predicate over the next 12 pieces: which piece, which side (columns 1-5 left, 6-10 right, a thin middle line), turned or not, rows at once, a column kept empty. Used only if a bot that does not read meets it in ≤ 20% of games ("yellow on the left" alone is 48%: not allowed) (sim). The piece waits up to 8 s when an order is new. Fall never below 0.20 s (levels 1-4), 0.14 s (5-6). Max's crane lifts off the upper half twice a visit; it costs the skill star.
Max's shelf: row words are kept; every 90 s a gap sentence with three shelf words. The right word lets the child CHOOSE the next piece.
**L** 1 Left and right. 2 The HOLD box (C or tap). 3 Stone bricks (two clears). 4 The old wall: dig to the chest; orders with "don't". 5 The ground rises; a line tells where the hole will be. 6 Max's tower: rising ground, a chain of three orders.
**C** 32 frames, 8 ruins, 24 reasons, 16 lines; shelf sentences from `examples.js`.
**S** A: "Put the red piece on the left and the dark blue piece on the right." A: "Clear two rows at once, but don't use the orange piece." A: "Keep the first column empty for four pieces." B: "If the next piece is green, put it on the left; otherwise, put it on the right." B: "Leave the last column on the right empty until the light blue piece comes."
**T** `blocksGame()` without arguments (quick `touch`); e2e 236-244: arrows at once, Space leaves 4 cells, `over = true` ends and saves. So the first order comes after the third piece, and `over` set from outside always ends. `hostQuiz` skips words answered at the shelf.

### 2.5 Archery (`sling`; also Snowball Shot, Lava Shot), 5 levels
**B** 21-25 s, no goal, no English.
**R** (a) Warm-up, 2 RULE VOLLEYS of 25 s: "Shoot only the things you can eat." 8 word boards, 4-5 fit, arrows are free; a wrong board turns to stone. (b) 9 GAP SHOTS from the unit's grammar pool and the unit before: the sentence hangs on the banner, three boards fly with the same speed and size. Goal: 7 of 9 with the first arrow (0.8% by luck) and 7 of the volley boards. (c) Finale. Bullseye ×3 stays for the record. The bow waits until it is touched. A squirrel on a balloon: one arrow frees it, it brings one back.
Keys: ← → aim, ↑ ↓ finely, Space.
**L** 1 Three free arrows, one volley, gap shots. 2 Boards from both sides, two volleys. 3 A turning wheel of shields; the golden arrow (only a bullseye counts, triple record points). 4 The rule turns round in the middle: "Now shoot the opposite!" 5 The dragon of three forms: shoot go – went – gone in this order (A: go – went), five verbs.
**C** 24 volley rules with 12 words each, 30 verbs, 12 lines; gap items exist (240 a grade; skip choices over 14 letters).
**S** A: "Shoot only the past forms." (went, saw, bought / sees, buying) A: "Shoot only the people." (librarian, cousin / library, kitchen) B: "Shoot only the dangers." (flood, drought / meadow, breeze) B: "Shoot only the words that join two sentences." (because, although / behind, quickly)
**T** `slingGame(rnd, 2).shots === 11`; e2e 229-235: drag from (280, 470) takes one arrow at once: free arrows come first. A test compares lanes and speeds of right and wrong boards.

### 2.6 Rescue Run (`rescue`), 6 levels
**B** 64-74 s, 8 warnings; dropping the place with "not" wins 76% in grades 6-7 (sim).
**R** A map of 4 × 3 places, played in MOVES. 3 missions with 1, 2, 3 groups = 6 groups, need 5. BRIEFING: today's warning; tap the shelter on the map (three flags). Wrong: explained, one move lost. RADIO: messages say where the groups are. The truck has 2 seats; a tap on a neighbouring place = 1 move; at a place the child sounds the HORN to call people. Horns: one for each group, and one spare for the whole visit. An empty place: "Nobody is here. The message said: …". The danger spreads one road every 3 moves and its next step is shaded; it can never be entered. Groups not reached are fetched by Mira's helicopter: nobody is hurt.
A solver keeps only towns where everyone can be saved within 3 moves of the best way; in mission 3 also only towns where "nearest first" fails.
Choice: whom first, unload now or later, short or safe road.
**L** 1 Where are they? 2 Not there any more. 3 Broken roads. 4 Whose is it? (possessives, unit 9). 5 Who comes first? 6 The great eruption: two dangers, a message in the middle changes the shelter.
**C** 8 new warnings a band, 60 place messages, 20 road, 16 order, 10 changes, 16 reasons. Every past continuous message also says where they are now.
**S** A: "They were at the farm this morning, but now they are at the mill." A: "The bridge is broken. Take the road past the mill." A: "Fetch the doctor first, then go to the camp." B: "When the alarm rang, the Browns were fishing at the lake, and they are still there." B: "The wind has changed, so the shelter is no longer safe. Take everyone to the lighthouse instead."
**T** Old board, `RESCUE`, `rescueRound`, `rescueSay` untouched. No text against real safety advice (cd). quick `guest`, `lands` (volcano).

### 2.7 Dream Weaver (`dream`), 5 levels
**B** The writing is good, but 4 stories a band: half is old on the second visit; always "1, 2 or 3".
**R** Two stories, 4 graded stitches each = 8, need 6. Stitch kinds: NEXT (today's), FORK (two lines, both right, no points; line 5 asks which one she chose, the wrong option follows the OTHER branch), ORDER (three torn lines), LINK (four joining words, one fits), SPEECH, LOOSE THREAD (pull out the line that cannot be true). After a mistake the line that proves it is shown. The Dream Book keeps up to 30 finished versions (`mini.lv.dream.book`, story id and forks) to read and hear again free of charge.
**L** 1 Two doors (NEXT and one FORK). 2 Torn pages. 3 Joining threads. 4 Who said that? (A: match speaker and line; B: build the reported sentence from tiles). 5 The Nightmare Knot: a story of nine lines, every stitch once, the loose thread at the end.
**C** 4 new stories a band (tone for 13-year-olds: a night train, a museum after dark, a message from Mars, a radio station), 9 lines each with one fork; 1 fork, 1 loose line, 1 link for each old story; about 160 lines. Shared scenes: train, museum, rocket, studio; unknown title = a plain night scene.
**S** A fork: "Behind the curtain, Ella saw two doors: a blue one and a gold one." A link: "The night train was full, ___ everyone was asleep, so nobody saw the owl." (but; not so, because, or) B: "Although the museum was closed, a light was moving behind the dinosaur." B speech: "I will wait at the station." → "She said that she would wait at the station."
**T** `DREAMS6/8` stay at four; new stories in `core/deep/dream.js`. All steps solved blind by another person (cd).

### 2.8 Fairy Games (`fairygames`), 5 levels
**B** Good variety, but always the same programme; the race becomes a reflex.
**R** 14 points, need 10: race 4, two events 4 + 3, report 3. RACE: orders come one obstacle EARLY, so one is kept in mind while another is done. TODAY'S NEWS replaces the three questions: a short report about THIS visit with 3 gaps filled from tiles, taken from the log; the last report hangs on the gate with the child's name. Record for each event.
**L** 1 Think ahead. 2 Two lanes at a fork: a short lane with a two-part order or a long one with a plain order (record points). 3 The programme: read the poster, choose two events; one is closed, two overlap. 4 The referee (new event): watch a six-second run, find the broken rule or show the green flag. 5 The Golden Cup: all five events short, against Flora's team.
**C** 32 orders, 20 lane signs, 24 notices, 24 rules with runs, 20 report frames, 20 reasons.
**S** A: "Crawl through the tunnel, then turn left at the bell." A: "You mustn't step on the line before the whistle." A report: "First, I ___ over the log." (jumped / jump / jumps) B: "The ring toss starts at half past three, after the hop, unless it is raining." B report: "While Pip was crawling through the tunnel, I was throwing my last ring."
**T** `FAIRY_TOTAL 14`, old lists and phases unchanged; new phases as data (`g.plan`), reading past the last phase must be safe. quick `guest`, `lands` (fairy).

### 2.9 Style Studio (`style`), 5 levels: many right answers
**B** One sentence for ever; the customer has already decided.
**R** 4 briefs; each hides 2-4 requirements (predicates: has, colour, not, warm, dry, formal, price, matches). Kept only if ≥ 3 outfits fit and a tempting one fails exactly one. SHOW ME: one tick for each requirement, or the need in other words ("It's lovely, but I'll get wet!"). One change. Goal: 3 briefs right after the change; clean: 3 at once; skill: one BOLD success (pressed before SHOW ME: no change allowed). Up to two pieces the child used are unlocked for the hero (filter `KINDS`).
**L** 1 Likes and dislikes (one brief is an exact order as today). 2 The weather (coat, boots, raincoat, sandals, shorts). 3 The purse. 4 The show: three models, one thing in common. 5 The letter from a mystery customer: 60 words, two of four facts to be worked out.
**C** 60 requirement sentences, 24 briefs, 6 letters, 30 answers, 7 clothes.
**S** A: "I'm going to a birthday party at the beach. It will be very hot." A: "I want to wear something yellow, but I don't like hats." A: "My shoes must be the same colour as my bag." B: "I'd rather not wear a skirt because I'll be cycling to the museum." B: "My sister is wearing red. Choose any colour except hers."
**T** `styleGame(rnd, tier)`, `click(475, 510)`, `res.unlock` stay without `opt`; `best.style` for quest 'shops'. Agree the table warm / formal with the artist before writing.

### 2.10 Seaside Café (`cafe`), 6 levels: many things at once
**B** Tapping all six ingredients brings 60-77% of the points (sim).
**R** 6 plates, goal 4. PLATE CHECK: right, or one thing wrong (it comes back once), or wrong. Anything not ordered is wrong. From level 2 the GRILL: raw, just right, well done; smoke 4 s before burning. From level 3 the bubble closes when the child starts to cook; tapping the guest opens it again as often as wanted while the grill runs on. Nobody leaves, nobody shouts. Skill: nobody yawned.
Choice: which order first; look again or trust your memory.
**L** 1 With and without. 2 The grill, two guests. 3 Remember it. 4 The family table: one person orders for four. 5 "Actually…": one change while you cook. 6 The birthday party: a recipe page of 60-70 words, three pans, eight plates count as six.
**C** 44 frames, 12 changes, 8 tables, 6 pages, 4 dishes, 20 reactions.
**S** A: "I'd like a burger with cheese and tomato, but no onion, please." A: "My little brother can't eat eggs. Can he have mushrooms instead?" B: "I'll have the salad, as long as there isn't any cucumber in it." B: "Actually, could you change the ham to mushrooms? Everything else is fine."
**T** `cafeGame(rnd, tier)`, `scoreOrder`, tile positions stay; quick `harbor` title 'Café'. Level 6: write 6 plates, not 8, if the picture gets tight.

### 2.11 Beauty Salon (`salon`), 5 levels: the order of the work
**B** Same machine as Style; no new word after five visits.
**R** The hair has a state: wet, length, colour, dry, style. Consequences are seen: colour on dry hair gives patches, a style on wet hair falls down, a cut cannot be undone. The child holds up the MIRROR; the customer names one wrong thing; one repair. 5 customers, goal 4. Skill: no wasted step. From level 4 also the make-up room of the harbour theatre (pirates, cats, robots). Never a remark about a person's body.
**L** 1 First, then (wash, cut, dry, style). 2 Mix the colour (five pots). 3 The photo wall ("like Anna's, but shorter"). 4 What should I do? (the problem is told, the child chooses the treatment). 5 Opening night: four actors from one page of stage directions.
**C** 36 requests, 14 problems, 6 pages, 24 reactions, 6 tools.
**S** A: "Wash my hair first, then make it curly. No make-up today, please." A: "It's too long. Cut it a little, but don't change the colour." B: "Please don't dry it until the colour is ready." B: "I want it as short as Anna's, but not as curly."
**T** Old functions and `click(475, 510)` stay without `opt`; `best.salon`; quick `harbor` title 'Salon'.

### 2.12 Snow Slide (`slide`), 6 levels
**B** The dullest: 42 s, and the sentence is never needed.
**R** 3 runs of 4 gates = 12, need 9, three hearts. Between gates 4-5 s of FREE SKIING: three lanes, trees, rocks, crystals, ramps (Space or tap); a tumble costs crystals, never a heart. Pace by ↑ ↓ or two buttons: fast = double crystals. Gate distance is counted in time; no obstacles while a sentence is up. At zero hearts the score closes but the child skis to the end for crystals.
Gates: FORM (old, at most 2, only level 1); SENSE (at least two signs are good English, the sentence decides); PICTURE (no words: height, width, age, colour; one fits); FORK (the chosen path is really different).
**L** 1 Which one makes sense? 2 Picture gates. 3 Ice and ramps; as… as. 4 Passengers and forks. 5 Too wide, high enough (a load on the sledge). 6 The Yeti says the opposite, and a race with the shadow of the child's best run.
**C** 60 SENSE, 24 passengers, 24 loads, 16 Yeti lines; PICTURE is generated.
**S** A: "The lake is cold, but the river is even ___." (colder / warmer / coldest) A: "Take the gate that is wider than the blue one, but not the widest." A passenger: "I am carrying eggs. Please find the smoother path." B: "The faster you go, the ___ it is to stop." (harder / easier / hardest) B: "This path is the ___ dangerous of all, so take it with the children." (least / most / less)
**T** `COMPARE`, `slideOrder`, `slideGate` stay. `main.js` passes the grade.

### 2.13 Rune Decoder (`rune`), 6 levels: decode it, then DO it
**B** An exercise book: the sentence opens nothing; 42% of it is old on visit 2.
**R** 6 rooms, need 5. Lay the stones (nothing is checked until LAY; laid stones can be moved; all correct orders are listed in `alts`), then do what the sentence says among six niches (levers, urns, statues, torches, chests, wheels). One thing fits, another fits half. Point: right within two LAYs and the first action right. 3 sticks of chalk: first word, false stone, or "is the beginning right?"; what is left is the record. One optional side door: a harder sentence, no loss.
Difference to Pyramid Doors: no pushing, no sequence of moves, no "first… then"; here the WORDS are the stones.
**L** 1 Read and do. 2 The asking door: order a question, tap its answer. 3 The false stone (sleeps / slept, since / for). 4 Two broken tablets mixed. 5 The secret alphabet: four letters are runes for the whole visit; each solved sentence shows one. 6 The Guardian: a legend of four sentences, then two rooms.
**C** 18 frames, 40 questions, 40 false stones, 8 legends, 16 pairs.
**S** A: "Pull the lever between the two blue urns." A: "How many statues are holding a torch?" A: "The giant slept here for a hundred years." + "sleeps" (alt: "For a hundred years the giant slept here.") B: "Open the chest that has a broken lock." B: "Tell me where the golden key is."
**T** `RUNES`, `runeOrder`, `runeRound` stay. A script prints each sentence with loose stones for blind solving.

### 2.14 Bazaar Bargain (`bazaar`), 6 levels
**B** A sum with three buttons; "always the middle number" wins 15%, with a small trick 21% (sim). There is no bargaining.
**R** 8 customers, need 6. Fill the TRAY from the order, then count coins (1, 2, 5, 10, 20) into the customer's hand; the tray shows the sum, a pencil gives the total for one tip coin, so weak maths never blocks the English. Right at the first hand-over = point; otherwise he says politely what is wrong. No answer buttons.
**L** 1 The first day. 2 The morning news: read the card, stock 3 of 6 goods; the news is always true. 3 Sold out ("If you haven't got any oranges, …"). 4 The hagglers: the sentence tells the most he can pay; set the price or say sorry when it is below what Layla paid. 5 Shoppers who cannot name it ("cheaper than the teapot, but not to eat"). 6 The Sultan's cook: a feast in four parts, then he haggles for all of it. Toy coins, never the gold sign.
**C** 10 goods, 24 order frames, 12 haggles, 16 riddle frames, 16 news cards, 16 lines.
**S** A: "Two melons and an egg, please. I don't need a basket today." A: "I'd like three oranges. If you haven't got any oranges, give me three lemons." A: "It is lovely, but I have only got fourteen gold." B: "I'd like as many eggs as lemons, and three lemons will be enough." B: "If you take three gold off the teapot, I will buy it now."
**T** `bazaarRound`, `changeFrom`, `NOTES`, `numberWord` stay. Rule (bw) gets a new paragraph.

### 2.15 Balloon Ride (`balloon`), 5 levels
**B** 4 s of waiting for each letter; "wait until one letter keeps coming" wins 100% without spelling (sim).
**R** First, at once in the present board: a missed row comes back with the SAME three letters, wrong ones greyed. New game: 5 words, need 4, then a secret word from the five golden letters (record only). Every row costs 1 fuel, tank = letters + 7; empty = a soft landing, the score stays. Rows fall in 2.4 s; ↑ brings the next at once. Wrong letters are likely mistakes (table CONFUSE). Clue: the example sentence with a gap, the voice, the Vietnamese word; only a NEW word is shown first. P = peek, 2 fuel. Words: 3 of the unit, 1 missed, 1 from an earlier unit.
**L** 1 Fuel and burner. 2 From memory; fuel cans in risky columns. 3 The weather report: read when and from where the wind comes. 4 Long flight: pieces (beau-ti-ful, tra-di-tion) and two-word phrases. 5 The Storm King blows letters out of finished words; mend them, then spell the secret word.
**C** 24 secret words with riddles, 20 reports, 60 split words, CONFUSE.
**S** A: "I am dark and loud. I bring wind and rain." (storm) A: "A strong wind will blow from the west after the second letter." B: "As soon as you catch the third letter, the wind will push you to the east." B: "I sit at the front of a plane, but I am not a passenger." (pilot)
**T** `balloonWords`, `balloonRow` stay; `balloonGame().learn` undefined; use `study: 'spelling'`.

### 2.16 Gem Mine (`mine`), 5 levels
**B** 42 s, one wall, luck decides; English is "what does it mean?".
**R** Three chambers of 5 × 5. Five rocks are things in plain sight (lamp, ladder, cart, bucket, drum). In each: a BIG STONE worth 3 that does NOT sparkle (two in the last chamber), two plain gems, one lock worth 2. 3 picks a chamber; unused picks (at most 3) are carried down by the ladder. Need 10 gems. The old miner's NOTE names the big stone: two sentences, each fits ≥ 2 rocks, together exactly one (89% of random walls give such a pair) (sim). "Next to" = shares a side; shown once in a picture. Locks: a gap sentence with three English words of the unit (`exampleOf`, `gapChoices`). Arrows + Space, L = ladder. No clock.
**L** 1 One clue. 2 Two clues. 3 Might and won't. 4 One note is a joke: the open sparkles prove which. 5 The crystal door: three notes in a chain, "mine… hers…".
**C** 28 frames with two wordings, 12 joke pairs, 10 diary lines, 14 reasons.
**S** A: "The ruby is in the same row as the lamp. It is next to the bucket." A: "There won't be any gems in the top row." B: "My emerald is in a corner; hers is just below the lamp." B: "The sapphire is in neither the top row nor the bottom one."
**T** `mineWall`, `mineHint`, `mineStart`, `mineGems` stay; `mineGame().learn` undefined without `opt`.

### 2.17 Robot Builder (`robot`), 5 levels
**B** Three sentences, the robot does nothing; "first colour named" wins 75% (sim).
**R** 6 orders, need 5. The customer says what the robot must DO. Head: lamp, camera, speaker, radar; hands: mop, magnet, watering can, drill; base: wheels, legs, boat, springs; a colour. 768 robots; any robot that fits everything is right (about 18 of 768; random 2.3% an order) (sim). Then it walks the TEST TRACK of four stations; at a failed one it fails in a funny way and the broken sentence lights up. TWO spare parts for the whole visit: each allows one repair. Skill: none used.
**L** 1 Give it a job (the first order is today's colours). 2 Two hands, and stairs that are "not here" (a lure sentence in every order). 3 If it rains (true conditions, read from the weather board). 4 The repair shop: read the test report of somebody else's robot, change exactly two parts. 5 The City Fair: one big order, all eight stations.
**C** 32 needs with two wordings, 20 lures, 12 conditions, 14 reports, 24 reasons; 16 part pictures, 8 stations.
**S** A: "My robot must climb the stairs and carry water to the plants." A: "There is a pond in the park, but my robot will only work in the kitchen." A: "If it is raining today, it will need a boat. If it is dry, give it wheels." B: "Mrs Lam said that the robot had to find nails in the grass at night." B: "It picked up the nails, but it fell down the stairs because it had wheels."
**T** `robotOrder`, `robotRight` stay. Remove any sentence and at least one wrong robot must become possible.

### 2.18 Word Chest (`chest`), 6 lock kinds, no map
**R** Stays 30-60 s, one opening a day, same pay. 5 pins: a wrong letter breaks one; at zero the lock resets, shows two letters and pays the lowest reward; it always opens. The kind follows how well the word is known and the child's rank (8 clean locks a rank: `lv.chest.top` is the rank, `lv.chest.pts[top - 1]` counts the clean locks). The first locks of a profile are kind 1.
**L** 1 Tiles. 2 Look-alikes (ie / ei, one or two l). 3 Sound lock (vowels hidden when there is no English voice). 4 Rusty word: find the wrong letter. 5 Family dials: start, root, end. 6 Riddle lock. No golden chest (it would be a daily duty).
**C** 96 riddles, 60 families, 40 spelling traps.
**S** A: "You wear it at school so that everyone looks the same." (uniform) A: libary → library. B: "Don't throw it away! It is still very ___." use → useful. B: "A long time without rain." (drought)
**T** `SP.tiles/press/shown`, `chestReward`, `LEARN.chest` unchanged; e2e 245-260.

### 2.19 Kart Race (`race2…`), 4 levels
**R** Fixes first: cap 0.10; four more cones in the middle lane of the village and forest at tier 1 (doing nothing wins 100% today, 0% then) (sim). Levels shared by all tracks, records per track. Goal: first or second.
**L** 1 Today's race. 2 The pit stop after lap 2, clock and kart standing still: read 2-3 sentences about the weather and the kart, choose tyres and a part; it changes the grip. 3 Drift boost and the shield item. 4 Grand Prix: two short races, points for both. Driving itself has no English.
**C** 20 pit texts. **S** A: "Look at those dark clouds! It's going to rain on the last lap." B: "The track won't be dry unless the wind gets stronger, and there is no wind at all."
**T** e2e 311-316 (`start()`, `laneNow()`, `time = 0` also in the pit), quick `arcade`, unit "no longer talks about letters".

### 2.20 Fishing: Sam's Orders (`fishing`), 4 levels, last and optional
**R** Fix the bar now. Quiet fishing stays as it is. New: the pier board gets its own sign. Sam describes ONE creature by facts; choose the bait, lower the hook to its depth, wind in by holding and letting go, keep it or set it free. 7 orders, goal 5.
**L** 1 Depth and looks. 2 Bait. 3 The ruler ("longer than 30 centimetres"). 4 Old Whiskers.
**C** 100 checked facts, 20 frames. **S** A: "It has eight arms and hides near the rocks at the bottom." B: "Keep the lobster unless it is smaller than your hand."
**T** `fishGame(rnd, 1)` step test; E at the pier still opens quiet fishing; the album counts freed animals (`res.found`), the bucket does not.

## 3. Order of work and packages

Value = how dull it is × **how soon the two children meet it** × what they learn. The designers ranked only dullness. The village and harbour games and the weekly guests can be met now; Slide needs map 5, Rune map 6, Balloon map 7, Mine map 10, Robot map 11. **If a child is already past level 25, do WP5 before WP4.**

| Order | Game | Dull | Reach | Cost | Why there |
|---|---|---|---|---|---|
| 0 | Fixes (cap, cones, bar, balloon row) | – | now | S | cheap, real faults |
| 1 | Framework + Mushroom Says | mid | guest + forest | M | proves everything; the generator is half there |
| 2 | Sweets, Archery, Blocks | mid | village, 3-4 lands each | M each | most played, three to four hosts each |
| 3 | Rescue, Dream, Fairy | high / mid | weekly guest | L, L, M | the guest rotation brings them now |
| 4 | Apples, Café, Style, Salon | high | village, harbour | M, L, L, L | |
| 5 | Slide, Rune, Balloon | highest | maps 5-7 | L, L, M | |
| 6 | Bazaar, Mine, Robot | high | maps 4, 10, 11 | L, M, L | |
| 7 | Chest kinds, Race levels, Sam's Orders | low | everywhere | M, M, L | |

**Seven work packages.** Start only when the artists' uncommitted work (`src/ui/art/`, `arcade.js`, `landgames.js`, `cafe.js`, `salon.js`, `style.js`, `fish.js`) is committed. One git worktree for each package. Unless stated, a package edits ONLY `core/deep/<id>.js`, `ui/deep/<id>.js`, `tests/game_<id>.test.mjs` of its games.

- **WP1 Framework + pilot.** `core/levels.js`, `ui/levels.js`, `core/deep/index.js`, all stubs; `main.js` (`playLevels`, the Arcade callback, the `board` callback with the `own` table, the three harbour prompts); `explain.js` (merge of WORDS and NAMES); the MiniGames api gets `levels`; fixtures and `unit.test.mjs` (`lvOf`, old and broken saves; the `speak(…, true)` scan also covers `ui/deep`); game `shroom`. Everybody else waits for the stubs, not for the pilot.
- **WP2** `candy`, `blocks`, `sling`. Reads `match3.js`, `blocks.js`; new functions go into the deep files.
- **WP3** `rescue`, `dream`, `fairygames`.
- **WP4** `apple`, `style`, `cafe`, `salon`. Also `game/minigames.js`: only the apple branches of `start`, `update` and `finishApples`.
- **WP5** `slide`, `rune`, `balloon`. Part A on day one: the row fix inside `balloonGame` of `ui/landgames.js` (no other package edits that file).
- **WP6** `bazaar`, `mine`, `robot`.
- **WP7** `chest`, `race`, `fishing`. Part A on day one: `race3d.js` (cap, cones) and `game/fishing.js` (bar). Part B last: `raceGame3d` levels, the chest callback in `main.js` (after WP1 is merged), the pier sign in `minigames.js STARTS`, `ui/fish.js` stays as fallback.

Each game ships in two steps: levels 1-3, then the rest. After three levels are in the game, wait for the children's opinion before writing the last ones: that is cheaper than writing 100 levels blind.
Shared documents (`LUAT_CHOI.md`, `CAU_TRUC_MA.md`, `THIET_KE_12_MAP.md`, `CLAUDE.md`) are written by the coordinator from one paragraph a package hands in. After each merge: unit; quick groups `boot guest arcade extras harbor touch bag` and the lands concerned; one e2e at the end of WP2, WP4 and WP7; screenshots of every new board (`tests/boards_look.mjs` rows with `level`), looked at by someone in the critic's role.

**Definition of done for a game**: bots pass (1.8), texts solved blind, played once with keys and once with touch only, longest sentence fits, no error at 1 fps, a visit measured at 4-6 minutes, old save opens it with the right stones.

## 4. What NOT to do

1. No faster clocks as "difficulty". No level that differs only in numbers.
2. No replacement of the old exports in `core/landgames.js`, `tiers.js`, `match3.js`, `blocks.js`, `spell.js`; no change to `PRIZES`, `SAVE_VERSION`, `mini.stars`, `mini.best`.
3. No new prize for high levels, no gold, no EXP, no higher chest pay; the balance (`tools/learn_share.mjs`) stays.
4. No daily streaks, "come back tomorrow", random rewards, countdown sales, customers who leave angry, or a map stone that says "coming soon".
5. No three-button quiz as the core of a level. The gate already asks three questions.
6. No English while the kart is moving without the father's yes. Question for him: "May a co-driver give ONE short call before a bend, which can be switched off?"
7. No price for looking at the level map; no second fee for a second stage.
8. No 8 levels for every game: 5-6 good ideas are enough (about 100 in all, half of them in the first step).
9. No generated sentence without its own predicate check; no hand-written item without a blind test; no remark about bodies; no advice against real safety rules.
10. No edits of `ui/art/*` while the artists work there; new scenes go into new files.
11. No second game of pushing stones, ordered plates or walking enemies: that is Pyramid Doors.
12. Do not start all packages at once: WP1 first, then at most three side by side (test browsers slow each other down).
