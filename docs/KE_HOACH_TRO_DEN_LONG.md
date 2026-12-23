# Bốn trò của Hội Đèn Làng và phòng nhạc: rà soát và kế hoạch (23/12/2026)

Bốn trò của Hội Đèn (Lối đom đóm, Hầm thẻ đồng, Chuyến thư đêm, Hồ sơ xưởng đồng hồ) có tranh rất đẹp và chạy ổn, nhưng nội dung mỏng: mỗi lượt chỉ khoảng nửa phút tới hơn một phút, và phần tiếng Anh chủ yếu lại là "từ này nghĩa là gì". Hồ sơ xưởng đồng hồ chỉ có ba vụ án và bấm thử lần lượt thì lần nào cũng thắng; Lối đom đóm không thể thua, kể cả khi bé không biết chữ nào. Em đề nghị giữ tranh và ý gốc của anh, nhưng cho mỗi trò một cách chơi mới có màn và ba sao: dựng lại một buổi tối rồi bấm xem lại, đưa thư trả lời cho đúng câu nói ở cửa sổ, đọc luật trên lá bài để tính đường đi, và tự nối đom đóm thành câu đúng với bức tranh. Có vài lỗi nhỏ nên sửa ngay, ví dụ nút "Nhận thưởng" trong khi trò không trả thưởng, và bấm nhanh hai lần ở Hầm thẻ thì mất tim oan. Phòng nhạc chỉ cần sửa nhẹ, thêm trò điền lời cho các bài tự viết là đủ. Đây mới là bản thiết kế, em chưa sửa dòng mã nào của game.

The rest is for the person who writes the code. Rules of `docs/KE_HOACH_MINI_GAME_SAU.md` (sections 0, 1, 3, 4) apply unless a line here says otherwise.

## 1. What was checked and how

- Read: `src/ui/lantern/*.js`, `src/ui/music.js`, the callers in `src/main.js`, `src/game/minigames.js`, `src/core/regions/lands.js`, `tests/lantern.test.mjs`.
- Bots: 2,000 visits each on the real rules, with the real word lists of the 48 units. **(sim)** marks those numbers. **(model)** marks a small model of a design that does not exist yet; those only choose the goal numbers and must be measured again on the real board.
- Browser: all four boards through `openBoard`, with keys, clicks and a real mouse drag. All four were played to the winning card. No page errors.
- NOT checked: the 3D game, a real touch screen, a real voice, the music room by ear. No child was observed. Seconds for reading are estimates (2.5 s to choose, 3 s to answer).

**How they are reached.** All four: the board "Hội Đèn Làng" in the village (`minigames.js` STARTS `lantern_fair`, menu in `main.js:2351`), open from level 1. Also `fireflies` with Twinkle (Fairy, level 45), `vault` with Jade (Crystal, 55), `workshop` with Pixel (City, 60). `courier` is only in the village. Fee key `lantern_fair`, three gate questions first. They pay nothing afterwards.

## 2. Findings

### 2.1 Numbers

| Game | Visit | Without English | Half known | Old content on visits 2, 3, 4, 5 |
|---|---|---|---|---|
| Fireflies | about 1 min | **100%** win, always 120 points, with random touches (103 touches) | 100% | 15, 29, 39, 48% of the words |
| Vault | 40-60 s | random option 4.3%; with sensible piles 11.8%; longest option 22.6% | 51-73% | 27, 46, 60, 69% of the words; the four piles are ALWAYS the same |
| Courier | **26 s** | steers round cars and guesses: **21%**; stands still 2.7% | 79% | 19, 35, 47, 57% of the words |
| Workshop | about 1 min, later 10 key presses | **100%**; tries in order: 5 tries on average, score 72 | 100% | 36, 54, 69, 81% of the cases (only 3 exist) |

(all sim)

### 2.2 What two children, a teacher and an art director say

- **Fireflies.** 11 years: "The pictures are lovely. I just touch until something lights up." 13 years: "Nothing can happen to me." Teacher: the Vietnamese word is given, spelling is never checked, a wrong letter costs nothing, and the light button gives the whole word at no real cost. Words over seven letters (644 of 1,286) are cut into pairs such as AE-RO-BI-CS, which helps nobody to spell. Spelling already belongs to Balloon Ride and Word Chest.
- **Vault.** 13 years: "Always the shield first. After the second time I know it." Teacher: each card is a quiz with three buttons; the question has nothing to do with the card. The idea of the piles is good and is wasted on one fixed deal.
- **Courier.** 11 years: "It is over before it starts." Teacher: the gate asked exactly this question a minute ago. It is also English while driving, which the father ruled out for the kart race.
- **Workshop.** The best idea of the four and the least content. 11 years: "I pressed T and read Vietnamese." The translation button makes every English line optional. 13 years: "Ben, Ben, Ben. Next visit: the scarf again." English such as "A dispatch note says…" and "The clock log records the key loan" is hard AND old-fashioned.
- **Art director.** The forest, the vault door and the workshop are among the best pictures of all boards: keep them. Weak: the road is empty and grey, flat beige buttons cover half of the workshop picture, the title of the vault is a slab over the door, nothing ever happens in the picture when the child is right. No sound effect, no tune and no English voice in any of the four, while the newer boards read their lines aloud and have a tune, and Quayside Crane has sounds too.

### 2.3 Real bugs (worth fixing at once; all small)

1. `src/ui/lantern/board.js:91` The winning button says "Nhận thưởng", but these games pay nothing (`main.js:2281`). Say "Xong". `docs/hoi_den_lang.txt:4` promises gold and EXP too.
2. `board.js:95` with `arcade.js` `quit()`: leaving with Esc or "Thoát" on the WINNING card throws the result away (record, daily task "mini", words seen). `quit()` looks for `over` or `endT`, which `session` does not have. Confirmed in the browser: result `null`. Add `get over()` that is true when won, and let `done()` answer then.
3. `src/ui/lantern/vault.js:42` A double click on the lower edge of a card (y 324-354) opens the question AND answers option 1. Confirmed: three double clicks, four hearts gone. Dead time of 0.5 s after a question opens (the shared rule 1.8.4).
4. `board.js` `finish` → `main.js:2282` puts the Vietnamese summary into the `en` line of the dialogue, so the English voice reads Vietnamese. Give `text` in English and add the Vietnamese summary as its own field.
5. `main.js:2283` After a lantern game the word questions are asked by **Leo**, also with Twinkle and Jade on their islands. Use the host of the board.
6. `src/core/regions/lands.js:538` Pixel promises "find the broken robot!" and the sign says Robot Workshop; the child gets a key and a scarf in a clock workshop with Anna, Ben and Lily. Jade's Crystal Vault is titled THE BRASS VAULT (`vault.js:50`). Until the new levels exist: change the two hello lines and take the title from the host.
7. `src/ui/lantern/fireflies.js:23` Extra copies of the right letters lie next to the path: 70% of the words have a dead end for a child who spells perfectly (sim). The game then says "Chữ này chưa khớp", which is untrue. Say "Hết đường rồi, lùi lại một con nhé".
8. `board.js:59` `deck` only removes words with exactly the same Vietnamese. Grade 8 Unit 1 has fancy, enjoy, be into, be fond of (all "thích"): 4% of the courier visits there have a gate with two right answers (sim). The same test stands in the shared gate and quiz (`main.js:1506`, `1542`). Compare the parts between commas.
9. The answers of the four games are never counted for the parents' week (no `learn`, no `study`).

## 3. The design in one table

| Game | New core | The child gives | Nobody else has it |
|---|---|---|---|
| Workshop | Rebuild one evening on a board of places and hours, then PLAY it | the whole evening | Mine: where is one stone. Dream: order of torn lines. Salon: order of work |
| Courier | Carry the right REPLY to each window; one note fits two windows | an answer in a conversation | Everyday English (apology, invitation, polite request) is in no other game |
| Vault | Every card does exactly what its sentence says; plan the way through three piles | an order of cards | Robot reads "if" from a weather board; here "if" depends on the child's own hearts and shields |
| Fireflies | Draw a path through WORDS: any English sentence that is true of the picture | her own sentence | Rune: a given sentence in the given order. Here many sentences are right |

Rejected ideas: a witness who lies (Old Whiskers, and the joke note in Mine), fetching people on a map (Rescue), signs at crossroads (Camels), word families (Word Chest), "say the opposite" (Snow Slide, Archery), moving blocks to order (Pyramid Doors).

**Shared numbers.** Ids `fireflies`, `vault`, `courier`, `workshop` in `core/deep/index.js` and `ui/deep/index.js`. `done().id` stays `lantern_chain`, `lantern_vault`, `lantern_courier`, `lantern_case`, so old records stay; `score = 20 × points` (at most 120-160) keeps the old scale. No prize, no gold, no EXP. Fee key stays `lantern_fair`. A visit takes 4-6 minutes, level 1 may take 3. No translation button for the deciding sentences; "Chưa hiểu" for single words stays. After a mistake ONE Vietnamese line names the deciding words. `study: 'reading'` (fireflies `'grammar'`).

## 4. The Clock Workshop (`workshop`), 5 levels. Build first

**Why.** Three cases, all solved by trying. The room, the clock and the idea of proof deserve better.

**Rules.** A visit has 3 cases. The top of the board is a doll's house seen from the front: four rooms (kitchen, garden, library, attic). Below is a strip with three hours: seven to eight, eight to nine, nine to ten. Anna, Ben and Lily each stand somewhere in every hour, never two in one room. Five or six sentences in the notebook; everybody tells the truth. The child drags the three faces into the rooms for each hour (keys: ← → hour, 1-3 person, ↑ ↓ room). Then PLAY: the evening runs for eight seconds exactly as she built it, with doors, lamps and the cat. Where a sentence is broken the film stops at that moment: the person looks puzzled, the sentence lights up. Then the QUESTION of the case ("Who was nearest to the lamp when it went out?"), answered by tapping a person or a room in the running evening.
Hours are SPACES, not points: "until nine" and "at half past seven" have one meaning only.
Points: board right at the first PLAY 1, question 1. Six points.

**Every ten seconds** the child decides which sentence to use next: the one that fixes a place now, or one that only helps later. **The English decides** hour, person, room; without the sentence there are 13,824 evenings. **Surprise in the middle:** in case 2 the clock on the wall strikes, and a note falls out of it with one more sentence; the board has to be changed. In level 3 the clock itself was wrong.

**Levels.**
1. *Where was everybody?* at half past…, from… to…, until, for two hours, not. First case with one hour already filled in.
2. *While the lamp was out*: past continuous and "when", "while"; the question asks what somebody was DOING.
3. *The clock was an hour fast*: whoever read THAT clock was an hour earlier.
Later: 4 *She said that…* (B: reported speech, past perfect; A: a diary page). 5 *The long night*: four people, one letter of 60-80 words, two endings that hang on one word.

**Goal** 5 of 6 points. **Clean** all 6. **Skill** all three boards in no more than two moves over the minimum. Helper: one hour of each case is filled in.

**Bots.** random < 1% (0.0% model), stands still 0, ignores hours < 3%, reads half < 25% (about 9% model), reader > 95%. Every case is generated: random evening, sentences added until exactly one evening is left, every sentence needed. 89% of random evenings can be closed this way; the mean is 5.8 sentences, 71% need at most 6 (model). Keep only those, and only cases that need two sentences together at least once.

**Content.** 9 sentence kinds a band with three wordings each; 12 case stories (title, question, end picture, two lines), among them the seeds, the late letter and the borrowed key as stories of level 1; 6 clock notes; 14 reasons; 16 activities with a picture. Pixel in the City uses the same engine with robots in a robot workshop: 4 of the 12 stories.

**Samples.**
- A: "At half past seven, Ben was in the kitchen." A: "Anna stayed in the garden until nine o'clock." A: "Lily was in the library for two hours." A: "When the lamp went out, Ben was feeding the cat."
- B: "By the time Ben got to the attic, Lily had already left it." B: "Anna had been in the garden for an hour before she went into the kitchen." B: "The clock in the hall was an hour fast: when it struck nine, it was only eight." B: "Lily said that she hadn't left the library until the lights went out."

**Must stay.** `workshop(cards, rnd)` with its three cases, six notes and `lantern_case` (`tests/lantern.test.mjs`). Picture `lantern_workshop.webp` becomes the frame, the doll's house is new (`ui/deep/workshop_art.js`).

## 5. Night Mail (`courier`), 5 levels. Build second

**Why.** 26 seconds of a question the gate has just asked. The night street and the car stay; the word gates go.

**Rules.** Two streets of 4 windows, 8 letters. In every window somebody is waiting; what they said yesterday glows on the window sill. The bag holds 5 reply notes: 4 fit, 1 is a lure. One of the notes fits TWO windows, another fits only one of these two: the child has to keep it. The van stands still until she has chosen; the choice is a window and a note. Then she DRIVES there for 6-8 seconds: three lanes, cars, puddles, brake. No English at all while driving, no hearts; a bump makes the letters fly up and costs record points. At the window the person reads the note and answers in the picture: a smile and a line, or a puzzled face ("I broke your cup, and you say 'Good idea'?"). A wrong note comes back into the bag; the window is served at the end of the street, without a point.

**Every ten seconds:** which window first, which note is safe to give away now, short road with many cars or long quiet road (record only). **The English decides** what the speaker wants: sorry, thanks, a plan, a favour, bad news. LURE RULE: the lure repeats a noun of the window ("party", "window") but answers something else, so matching key words fails. **Surprise in the middle:** at the end of street 1 the wind takes one note out of the bag, and the child writes it again from three pieces.

**Levels.**
1. *The right reply*: apologies, thanks, invitations, plans, offers of help.
2. *One note, two windows*: yes or no hidden in politeness ("I'd love to, but…"), "Would you mind…?" with "Not at all".
3. *Grandma or best friend?* The same message in two tones; the envelope shows who gets it.
Later: 4 *Half a conversation*: four notes between two houses, in the right order. 5 *Yesterday's mix-up*: the letters were swapped; from the angry and happy answers the child finds out who got what.

**Goal** 7 of 8 letters at the first try. **Clean** all 8. **Skill** at most one bump in the whole night. Helper: the lure is taken out of the bag.

**Bots.** random < 1% (0.13% model), reads half < 25% (18% model; with a goal of 6 it would be 45%, so 7), a child who reads 95% rightly wins 97% (model), key-word matcher < 25%.

**Content.** 48 window lines a band in 8 functions with 2 replies each, 16 lures, 24 pairs for level 3, 16 puzzled lines, 14 reasons. Hand-written: print WITHOUT answers and let another person solve them; a reply that fits a second window by accident is the most likely mistake here. A test needs a table "note × window" with a yes or no for every pair that can meet.

**Samples** (window → note).
- A: "I'm sorry I broke your cup." → "Never mind. It was an old one." A: "Would you like to come to my party on Saturday?" → "I'd love to, but I'm visiting my grandma that day." A: "Why don't we go to the beach?" → "Good idea! Let's take some sandwiches." A: "I can't find my dog! Can you help me?" → "Of course. What does he look like?"
- B: "Would you mind turning the music down?" → "Not at all. I didn't know it was so loud." B: "You should have told me that the shop was closed!" → "Sorry, I thought you knew." B: "Do you mind if I open the window?" → "Please do. It's very hot in here." B, to the head teacher: "I'd be grateful if you could give me one more day." (lure: "Give me one more day, OK?")

**Must stay.** `courier(cards, rnd)`: 5 gates, pause, `lantern_courier`. The kart sprites. In the road picture add lamps, shop windows and wet light: the street is empty now.

## 6. The Card Vault (`vault`), 5 levels. Build third

**Why.** A good risk game around a quiz that has nothing to do with it, and always the same four piles.

**Rules.** 6 rooms. In each: three piles of three cards, two keys among them (never on top), 3 hearts, and a CANDLE. Each card taken burns one piece of it; it has one piece more than the shortest way out. The top card of each pile can be taken. Every card, also the lower ones, can be read by tapping it, as often as wanted. A card does EXACTLY what its sentence says. Two keys in the hand open the door. When the candle or the hearts are gone, Jade comes with a lamp and shows the shortest way; the room can be tried once more for record points.
No question, no clock. Keys 1-3 take, Tab or arrows read, Enter confirms.

**Every ten seconds:** which card now. Shield before the bat, but the ghost only wakes up when a key is in the hand: key last? **The English decides** the value of each card, because it depends on what she holds. **Surprise in the middle:** room 4 has a golden card that changes a rule for the rest of the room ("From now on, bats give hearts").

**Levels.**
1. *Every card does what it says*: plain effects and if. 2. *Unless*: exceptions and limits (unless, as long as, only, all… but one; A: if… not, only if). 3. *Keep it*: a hand of two cards, played when she wants; before, after, until, the next.
Later: 4 *Card against card*: cards that change other cards (each, both, every other). 5 *The Warden's bargain*: before the last room she writes one rule herself: three words fit in the gap ("any", "every", "no"), all are good English, one helps.

**Goal** 4 of 6 rooms at the first try. **Clean** all 6. **Skill** three rooms with a piece of candle left. Helper: one more piece of candle in every room.

**Bots.** 3 hearts, candle = shortest way + 1: random opens 16% of the rooms, a child who only looks at the pictures (good card, bad card) 19%; 4 of 6 rooms are then 0.8% and 1.5% of the visits (model). Without the candle it is no game: random opened 82% (model). Keep a deal only when random ≤ 25%, pictures ≤ 40%, shortest way 4-6 cards: about 64% of the deals pass. A perfect planner 100%.

**Content.** 24 cards a band with two wordings, 8 golden cards, 12 lines for Jade, 16 reasons ("You had a key, so the ghost woke up"). Deals are made and solved by the code, so they do not repeat. A test plays every card in every state from the English of a second reader, not from the rule.

**Samples.**
- A: "If you have a shield, the bat breaks it. If not, the bat takes one heart." A: "If you have a key, the ghost takes two hearts. If not, it is asleep." A: "Take one heart for every shield you have." A: "If you have only one heart, the doctor gives you two more."
- B: "Unless you are holding a torch, the wind blows out one piece of your candle." B: "You may take this key as long as you have at least two hearts." B: "The dragon burns all your shields but one." B: "The next bat won't hurt you, whether or not you have a shield."

**Must stay.** `vault(cards, rnd)`: four piles, five hearts at most, `lantern_vault`. The four card pictures; new ones are needed for ghost, dragon, doctor, thief, torch, wind (drawn in code, `ui/deep/vault_art.js`). Card text at least 15 units: show three large cards and the six lower ones as small pictures.

## 7. Firefly Path (`fireflies`), 5 levels. Build last (dearest, and the best for learning)

**Why.** It cannot be lost and teaches nothing the other spelling games do not teach better. But nowhere in the whole game does a child make a sentence of her OWN. The father's idea (a chain; the star lets the colour change) fits that perfectly.

**Rules.** 5 × 5 fireflies with WORDS. Above them a small night picture: pond, log, tree, owl, frogs, ducks, a boat. Twinkle asks for something ("Tell me about the owl!"). The child draws a path, neighbour to neighbour, through any sentence that is good English and TRUE in the picture, and sends it. Every word is a light: a longer sentence fills the lantern faster (record). Three colours: things, doing words, small words; a path may use all of them. The ★ now sits on JOINING words (and, but, although, while): only over a star can a second sentence be added. Used fireflies fly up into the lantern, new ones come down.
True: the picture answers. Good English but false: the picture does what the sentence says (the frog climbs on the owl's head), then "But look, …". Broken English: the light runs along the path and goes out at the first word that cannot follow.
Six wishes; each sentence only once.

**Every ten seconds:** a short safe sentence or a long bright one; use the only "is" now or keep it. **The English decides** the order, is or are, the little words. **Surprise in the middle:** a moth eats every "is" on the board for one wish. How can she say it now? ("The owl has a book", "There are…", "looks".)

**Levels.**
1. *Make it true*: is, are, there is, next to, -ing. 2. *One more light*: joining words and adjectives; two wishes ask for at least eight words. 3. *Last night and tonight*: two pictures, was and is (B: used to, has moved).
Later: 4 *Seven words, no more*: exact length. 5 *The Firefly Queen*: five sentences about one picture, no thing named twice.

**Goal** 5 of 6 wishes at the first sending. **Clean** all 6. **Skill** two sentences of eight words or more. Helper: Twinkle lights the first two words.

**Bots.** random path < 1% (a random chain is almost never a sentence); grammar without looking at the picture < 3%: at most a third of the sentences on the board that fit the wish may be true. This has to be measured, no model was made.

**How to check a sentence** (the only hard part). A small grammar of 10 patterns a band, written by hand, plus facts of the picture (who, where, doing, colour, size, number). The board is built from three planted true sentences and two planted lures that are good English but false; then a search lists every sentence on the board that the grammar accepts (a path of at most 11 words). A sentence that is good English but outside the 10 patterns must never be called wrong: say "I don't know that one yet. Try another!" and take nothing away. If more than 5% of the sentences a second person writes on 40 printed boards end like this, add patterns before release.

**Content.** 10 patterns a band, 14 pictures from 12 figures and 8 places, 70 words, 18 wishes, 12 lines, 14 reasons.

**Samples** (sentences a child can make).
- A: "The frog is sitting next to the owl." A: "There are two ducks on the pond." A: "The owl is not sleeping." A: "The frog was on the log last night, but now it is in the pond."
- B: "The duck that is wearing a hat is asleep." B: "Neither of the frogs is in the water." B: "The owl has moved from the tree to the log." B: "The smaller frog is holding an umbrella, although it is not raining."

**Must stay.** `fireflies(cards, rnd)`: 4 words, 120 points, H, `lantern_chain`; `neighbours`, `deck`. Word tiles need 80 × 44 units: five columns fit, but no word over nine letters.

**If only a small repair is wanted here:** bugs 2.3 (1), (2), (4), (7), whole letters up to nine, light costs 12 → 20 points, three wrong touches put the light out for the word. It then stays a pretty spelling exercise of one minute.

## 8. Anna's music room: small repairs only

It is a place to listen, not a game; let it stay calm. Seven own songs of 10-23 s, eight radio styles, the family's own files. `profile.songs`, the event `song`, the 5 gold for the first time and `PLAY_PRICE` stay.

**Repairs.**
1. `src/ui/music.js:135` `finish()` does not empty `timers`, so after a song the button still says "■ Dừng"; the child has to press it once before she can play again. Confirmed by running the class. One line.
2. `music.js:109, 120` Out of step: the tune adds half a beat after every line of seven beats, so in the three teen songs it slides against the bars of the backing loop; the loop also starts about 0.4 s later. End every line on eight beats and start both at one time.
3. The backing loop plays its OWN melody (`audio.js` `schedule`, `S.melody`) over the song. Let `gameMusic` take "no lead".
4. `music.js:151` Every new line rebuilds the whole window, so a small screen jumps back to the top while the child reads. Change only the class `now`, or keep `scrollTop`.
5. "Sing with me!", but nobody sings and the words are lit line by line. Light the word that is due (the notes give the time) and let the voice read each line once before the music ("Listen first").
6. The tune ignores "Âm thanh: tắt". Ask `soundOn()`.
7. `music.js:44` "On Sunday night I do my homework, relax." is not English: "On Sunday night I read and relax."
8. `music.js:6` The comment still promises a YouTube button (removed on 26/11).

**Two ideas** (own and public-domain texts only, no Internet, no copied lyrics).
- **Sing the missing word.** From the second time on, the child may choose "Con hát": three words of the song are gone; while the line plays, she taps the right one of five hanging notes. Nothing is lost; a missed word is sung by Anna the next time round. A second ✔ at the song. Works with today's seven songs, about 90 lines of code.
- **My own verse.** Choose a radio style and fill a verse of four lines from cards that rhyme ("On Monday I… / my best friend…"). Anna plays it with the loop and the voice reads it. Keep three verses in a new optional field `profile.verses`. Six frames, 60 cards. The family's own files stay as they are: text files beside them are the family's business, the game never analyses or offers such lyrics.

Not planned: rhythm game with falling notes (the sound delay differs from machine to machine), points or levels for singing, microphone marks.

## 9. Order of work

| Step | What | Size | Why there |
|---|---|---|---|
| 0 | Bugs 2.3 and music repairs 1, 3, 4, 6, 7 | S | cheap, seen by every child from level 1 |
| 1 | Workshop levels 1-3 | M | content used up after three visits; the generator solves it for good |
| 2 | Night Mail levels 1-3 | M-L | shortest visit; everyday English is missing in the whole game |
| 3 | Card Vault levels 1-3 | M | strongest rules, numbers already look right; also stands in the Crystal Cave |
| 4 | Firefly Path levels 1-3 | L | most to learn, most risk (the sentence checker) |
| 5 | "Sing the missing word" | S | a rest between two large packages |

Shared edits, one person, before step 1: `main.js` (menu `lantern_fair` and the line with `lantern(unitCards)` go through `playLevels(k, who, 'lantern_fair', …)`; the menu then costs nothing to look at), four stubs in `core/deep` and `ui/deep`, both `index.js`, `tests/boards_look.mjs`. After that each package edits only its own `core/deep/<id>.js`, `ui/deep/<id>.js`, `ui/deep/<id>_art.js`, `tests/game_<id>.test.mjs`.

Every package ends as in the other plan: bots with 2,000 visits a level, all sentences solved by another person without answers, pictures of every level looked at, `tests/lantern.test.mjs` unchanged and green.
