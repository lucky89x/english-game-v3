# Câu lệnh ChatGPT vẽ hình mẫu cho 16 chiêu (30/11)

Mục đích: anh nhờ ChatGPT vẽ **hình tham khảo** cho từng chiêu. Em sẽ nhìn hình đó để vẽ lại hiệu ứng trong game bằng mã: hình dáng, màu, thứ tự các khung, độ dày. Game không dùng thẳng các hình này. Vì vậy hình cần cho thấy rõ **chuyển động theo từng bước**; một bức đẹp đứng yên thì không đủ.

## Cách làm

1. Mở ChatGPT (bản có vẽ ảnh). Dán **khối phong cách chung** dưới đây trước, chỉ một lần cho mỗi cuộc trò chuyện.
2. Dán câu lệnh của từng chiêu, mỗi lần một chiêu. Mỗi chiêu ra một tờ ngang gồm 5 khung từ trái sang phải.
3. Hình nào chưa ưng thì gõ thêm, ví dụ: "make the ice thinner and sharper", "less smoke", "brighter core".
4. Tải ảnh về và đặt tên theo mã chiêu (cột "Mã" ở bảng dưới), ví dụ `fireball.png`.
5. Chép ảnh vào `C:\Users\Admin\eq-moi\incoming\chieu\`, nhấp đúp `incoming\0-GUI-MO-HINH-LEN-GITHUB.bat`, rồi nhắn em.
6. Nếu có, anh ghi thêm vài dòng: anh thích chi tiết gì, muốn bỏ chi tiết gì.

Câu lệnh viết bằng tiếng Anh vì ChatGPT vẽ chính xác hơn. Phần tiếng Việt chỉ để anh hiểu.

## Khối phong cách chung (dán trước tiên)

```text
I am making a 3D game for children aged 11-14 (bright, friendly, hand-painted toon style, chunky shapes, soft rim light).
I need VFX reference sheets for magic spells, so a programmer can rebuild each effect in a game engine.
Rules for every sheet:
- One wide image, 5 panels left to right, numbered 1-5: (1) wind-up / casting circle, (2) the effect forming,
  (3) the moment of impact (strongest frame), (4) after-effect / lingering, (5) fading away.
- Camera: three-quarter view from above (about 45 degrees), like an action RPG camera. Same camera in all 5 panels.
- A small simple grey child-sized mannequin (1.6 m) as the caster and one or more simple round grey target blobs, so the size of the effect is clear.
- Plain dark grey-blue background, no scenery, no text, no logos, no UI.
- Clear readable shapes: a bright core, a mid colour body, a darker edge; few big shapes plus some small sparks. Not too much smoke or blur.
- Friendly for children: no blood, no gore, no scary faces, no skulls. Light and magical, not violent.
- Original design, not copied from any existing game or film.
```

## Bảng 16 chiêu

Luật của chiêu (tầm, thời gian) lấy từ `src/core/skills.js`. Hình mới chỉ đổi phần nhìn, luật giữ nguyên.

| Hệ | Mã | Tên | Kiểu |
|---|---|---|---|
| Lửa | `flame_slash` | Chém Lửa | cận chiến, vòng cung 3 m, đốt 3 s |
| Lửa | `fireball` | Quả Cầu Lửa | bay 16 m, nổ nhỏ |
| Lửa | `meteor` | Mưa Thiên Thạch | 3 thiên thạch, mỗi vụ nổ 2,5 m |
| Lửa | `inferno` | Hỏa Ngục Bùng Nổ | tuyệt kỹ, vòng lửa 9 m nổ liên tiếp |
| Băng | `frost_strike` | Đòn Băng Giá | cận chiến, vòng cung 3 m, làm chậm |
| Băng | `ice_spear` | Giáo Băng | bay 16 m, làm chậm |
| Băng | `blizzard` | Bão Tuyết | quanh mình 6 m, 4 s |
| Băng | `absolute_zero` | Độ Không Tuyệt Đối | tuyệt kỹ, đóng băng 9 m, choáng 2,5 s |
| Gió | `whirlwind` | Lốc Xoáy | cận chiến, xoay quanh mình 3,2 m, hất văng |
| Gió | `wind_blade` | Lưỡi Gió | bay 18 m, rất nhanh |
| Gió | `tornado` | Vòi Rồng | đi tới mục tiêu, hút quái 4 s |
| Gió | `storm_eye` | Mắt Bão | tuyệt kỹ, 2 vòi rồng hút trong 8 m |
| Sét | `thunder_fist` | Quyền Sấm | cận chiến 2,8 m, choáng 0,8 s |
| Sét | `lightning` | Tia Sét | đánh trúng ngay trong 14 m |
| Sét | `thunderstorm` | Lôi Bão | 6 tia sét quanh mình 10 m |
| Sét | `judgement` | Thiên Lôi Phán Xét | tuyệt kỹ, 14 tia sét trong 14 m |

## Câu lệnh từng chiêu

### Lửa (màu: lõi vàng kem, thân cam, viền đỏ thẫm)

**flame_slash · Chém Lửa**
```text
Spell sheet: "Flame Slash". The caster swings a short sword in a wide horizontal arc in front of them (about 3 m radius, 140 degrees).
A crescent of fire follows the blade: thick at the middle, thin and curled at both ends, flame tongues licking backwards.
Panel 3: the arc hits two target blobs, small orange burst on each. Panel 4: the targets keep small flickering flames on them (burning),
a few embers float up. Panel 5: the arc breaks into embers and thin smoke. Colours: cream-yellow core, orange body, deep red edge.
```

**fireball · Quả Cầu Lửa**
```text
Spell sheet: "Fireball". Panel 1: a small fire ring appears at the caster's hand. Panel 2: a fist-sized fireball flies forward (16 m),
with a short spiral flame trail and sparks. Panel 3: it hits one target blob: a round burst about 1.5 m wide, bright core, a ring of fire
on the ground. Panel 4: small flames and embers. Panel 5: a dark scorch mark fading on the ground.
```

**meteor · Mưa Thiên Thạch**
```text
Spell sheet: "Meteor Rain". Panel 1: three glowing red warning circles appear on the ground around a target group (each 2.5 m wide).
Panel 2: three burning rocks fall from the sky at a slant, long fire trails. Panel 3: impacts: three round explosions, rocks crack, debris
pieces fly out. Panel 4: craters with glowing lava cracks and small flames. Panel 5: cracks cool to dark red, smoke thins out.
```

**inferno · Hỏa Ngục Bùng Nổ** (tuyệt kỹ)
```text
Spell sheet: "Inferno Nova", an ultimate spell. Panel 1: a large magic circle with fire runes opens under the caster (9 m wide).
Panel 2: a wall of fire rises in a ring around the caster. Panel 3: the ring explodes outward in waves: three expanding rings of fire,
the targets inside are thrown back with flames on them. Panel 4: the ground glows with burning cracks in a star pattern, targets still burning.
Panel 5: the circle fades, embers drift up. Big and impressive but readable, not a white flash.
```

### Băng (màu: lõi trắng, thân xanh băng nhạt, viền xanh dương đậm; anh đã góp ý: băng phải GỌN, MỎNG, SẮC, không trùm kín)

**frost_strike · Đòn Băng Giá**
```text
Spell sheet: "Frost Strike". The caster swings a short sword in a 3 m arc. The trail is a thin, sharp crescent of ice light,
with small ice crystals shooting along the arc. Panel 3: on hit, small sharp ice shards pop out of two target blobs.
Panel 4: a thin ring of frost on the ground around each target's feet (slowed), a few snowflakes. Panel 5: shards shatter into glitter.
Keep it thin, crisp and elegant, not a big cloud.
```

**ice_spear · Giáo Băng**
```text
Spell sheet: "Ice Spear". Panel 1: frost particles gather into a long thin crystal spear beside the caster.
Panel 2: the spear flies straight forward (16 m), sharp faceted shape, a thin trail of snow sparkles. Panel 3: it hits one target blob:
the spear shatters into many small sharp shards in a cone. Panel 4: a thin frost ring at the target's feet. Panel 5: shards melt away.
```

**blizzard · Bão Tuyết**
```text
Spell sheet: "Blizzard". A swirling snowstorm around the caster, 6 m radius, lasting 4 seconds.
Show it as many thin curved wind lines and small sharp snowflakes and ice needles circling the caster, NOT a thick white dome.
The ground gets a thin frosty pattern. Targets inside have small frost on them. Panels 2-4 show the swirl turning,
panel 5 the lines unwinding and flakes falling. Light, airy, see-through.
```

**absolute_zero · Độ Không Tuyệt Đối** (tuyệt kỹ)
```text
Spell sheet: "Absolute Zero", an ultimate spell. Panel 1: a large snowflake-shaped magic circle opens under the caster (9 m).
Panel 2: a ring of frost races outward across the ground. Panel 3: every target blob inside is frozen in a clear hexagonal ice block
with flat tops (you can see the target inside). Panel 4: the ice blocks glitter, small ice spikes around them.
Panel 5: the blocks crack and break into sparkling pieces. Crystal clear, beautiful, not a white-out.
```

### Gió (màu: lõi trắng, thân xanh lá mạ, viền xanh ngọc; anh đã góp ý: gió cần thêm chi tiết)

**whirlwind · Lốc Xoáy**
```text
Spell sheet: "Whirlwind". The caster spins with a sword, making a ring of wind blades around them (3.2 m radius).
Show curved white-green wind streaks, small green leaves and dust swirling. Panel 3: target blobs are knocked outward with
small puff clouds. Panel 4: leaves keep spiralling. Panel 5: the streaks loosen and leaves fall.
```

**wind_blade · Lưỡi Gió**
```text
Spell sheet: "Wind Blade". Panel 1: air gathers in front of the caster with thin streaks. Panel 2: a crescent-shaped blade of air
flies very fast forward (18 m), with speed lines and a few leaves pulled behind. Panel 3: it slices through one target blob with
a thin white cut line and a burst of leaves. Panel 4: swirling air puffs. Panel 5: fading streaks.
```

**tornado · Vòi Rồng**
```text
Spell sheet: "Tornado". A tall funnel tornado (about 6 m tall, 3 m wide at the top) travels to the target group and pulls them in
for 4 seconds. Show the funnel as layered spiral bands with visible gaps (not a solid cone), leaves, small stones and dust rising,
a dust ring on the ground. Panel 3: target blobs lifted a little and circling. Panel 5: the funnel thins and breaks into wisps.
```

**storm_eye · Mắt Bão** (tuyệt kỹ)
```text
Spell sheet: "Eye of the Storm", an ultimate spell. Panel 1: dark-green storm clouds and a wind circle (8 m) form around the caster.
Panel 2: two giant tornadoes rise on opposite sides. Panel 3: every target blob is pulled toward the centre along spiral paths,
a calm bright "eye" in the middle. Panel 4: the two funnels circle each other, leaves and wind streaks everywhere.
Panel 5: the storm unwinds into wisps. Big but readable shapes.
```

### Sét (màu: lõi trắng, thân vàng chanh, viền tím nhạt; anh đã góp ý: sét đang NHANH QUÁ, cần chậm hơn, thưa hơn)

**thunder_fist · Quyền Sấm**
```text
Spell sheet: "Thunder Fist". Panel 1: small electric sparks crackle around the caster's fist. Panel 2: a forward punch, a short
electric cone in front (2.8 m). Panel 3: on hit, a bright zigzag burst on the target blob, short branching sparks.
Panel 4: the target is stunned: small yellow stars and thin sparks circling its head. Panel 5: sparks fade.
```

**lightning · Tia Sét**
```text
Spell sheet: "Lightning Bolt". Panel 1: a small yellow warning ring on the ground under a target blob, a dark cloud wisp above.
Panel 2: a thin leader bolt reaches down. Panel 3: a thick bright jagged bolt strikes the target, with a few side branches and a
ground splash of sparks. Panel 4: a second, smaller bolt jumps to a nearby target (chain). Panel 5: the afterglow and a faint
scorch mark. Clear zigzag shapes, not a full-screen flash.
```

**thunderstorm · Lôi Bão**
```text
Spell sheet: "Thunderstorm". A storm cloud gathers above the caster; over panels 2-4, six lightning bolts strike different target
blobs around the caster (10 m radius), ONE OR TWO AT A TIME with a pause between them (show warning rings before each strike).
Each strike: jagged bolt, spark splash, small scorch. Panel 5: the cloud drifts and fades.
```

**judgement · Thiên Lôi Phán Xét** (tuyệt kỹ)
```text
Spell sheet: "Heaven's Judgement", an ultimate spell. Panel 1: a huge glowing golden magic circle opens in the sky above the area (14 m).
Panel 2: many small warning rings appear on the ground under the targets. Panel 3: tall bright columns of lightning fall from the
circle onto the targets, in a rhythm, not all at once. Panel 4: each target stunned with small stars, sparks crawling on the ground.
Panel 5: the sky circle closes, golden dust falls. Majestic and calm, not chaotic.
```

## Thêm: biểu tượng 16 chiêu (tuỳ chọn)

Hiện mỗi chiêu đã có biểu tượng riêng vẽ bằng mã (`src/ui/spellicons.js`). Nếu anh muốn đẹp hơn:

```text
Make one image with a 4 x 4 grid of round game skill icons for children's fantasy RPG, hand-painted toon style, thick clean outline,
each icon on a dark round badge with a coloured rim. Row 1 fire (red-orange): flame sword slash, fireball, meteor rain, ring of fire nova.
Row 2 ice (light blue): frost sword slash, ice spear, swirling blizzard, frozen hexagon ice block. Row 3 wind (green): spinning wind
blades with leaves, crescent wind blade, tornado, two tornadoes around a calm eye. Row 4 thunder (yellow): electric fist, lightning bolt,
storm cloud with bolts, golden sky circle with lightning columns. No text, no letters.
```

Lưu ý: ảnh ChatGPT vẽ là hình tham khảo, em sẽ tự vẽ lại bằng mã cho nét và màu khớp với game. Nếu anh muốn dùng thẳng ảnh làm biểu tượng thì báo em, em cắt ra 16 ô.

## Điều em sẽ làm khi nhận ảnh

- Chọn chi tiết dựng được trong game: hình dải, vòng phép, tinh thể, tia sét, lá, khói.
- Giữ nguyên luật của chiêu: sát thương, tầm, thời điểm trúng, hồi chiêu, mana.
- Chụp từng khung bằng `tests/fx_look.mjs` để anh so với ảnh mẫu.
- Mức chớp và rung giữ nhẹ vì người chơi là trẻ em.
