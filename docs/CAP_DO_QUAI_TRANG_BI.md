# Cấp độ, bãi quái, trang bị (13/12)

Sinh từ code (`src/core/progress.js`, `zones.js`, `rules.js`): sửa số ở code rồi chạy lại lệnh sinh bảng này.

## Cấp tối đa
- Một hệ kỹ năng đầy = 7 dòng × 10 bậc = **70 điểm**, mỗi cấp 1 điểm → **cấp 70** (cả 4 hệ = 280 điểm, nhưng bé chỉ học một hệ).
- Mỗi map có cấp tối đa cứng; vượt cấp đó thì map đó không cho EXP.

| Map | Vùng | Cấp |
|---|---|---|
| 1 | Làng Khởi Đầu | 1–5 |
| 2 | Biển cả · Cảng Mặt Trời | 5–10 |
| 3 | Rừng xanh · Rừng Ký Ức | 10–20 |
| 4 | Sa mạc cát vàng | 15–25 |
| 5 | Núi tuyết | 20–30 |
| 6 | Khu di tích cổ | 25–35 |
| 7 | Vương quốc trên trời | 35–45 |
| 8 | Đảo thần tiên | 45–50 |
| 9 | Thung lũng núi lửa | 50–55 |
| 10 | Hang tinh thể | 55–60 |
| 11 | Thành phố tương lai | 60–65 |
| 12 | Vương quốc mộng mơ | 65–70 |

## Bãi quái (mỗi loại một bãi)
Công thức (`progress.js`): máu = công của bé trong đồ cùng cấp × `hitsToKill` (cấp 1: 5.4 đòn, cấp 20: 13, cấp 40 trở lên: 16); công = máu bé / `MOB_BITES` (13); EXP một con = EXP của cấp / `killsPerLevel` (cấp 1–4: 60, 130, 220, 320 con; cấp 10: 404; vùng 4–12: 400 con một cấp; phần lớn thanh EXP đến từ nhiệm vụ và việc học, luật (ax)); đánh tay không = 60% công cơ bản (`UNARMED`).
| Map | Bãi | Quái | Cấp | Loại | Máu | Công | EXP | Vàng | Số con |
|---|---|---|---|---|---|---|---|---|---|
| village | Bãi Hoa Ăn Thịt | Snap Flower | 1 | normal | 97 | 8 | 10 | 5 | 7 |
| village | Bãi Slime Nước | Water Slime | 2 | normal | 128 | 10 | 14 | 6 | 7 |
| village | Bãi Sói Bóng Tối | Shadow Wolf | 3 | ranged | 132 | 10 | 19 | 9 | 7 |
| village | Bãi Slime Đỏ | Red Slime | 4 | normal | 191 | 12 | 22 | 9 | 7 |
| village | Bãi Pha Lê Dung Nham | Magma Crystal | 5 | ranged | 190 | 12 | 27 | 12 | 7 |
| village | Bãi Golem Dung Nham | Lava Golem | 5 | elite | 493 | 18 | 65 | 24 | 3 |
| harbor | Bãi Cua Biển | Beach Crab | 5 | normal | 224 | 14 | 26 | 11 | 6 |
| harbor | Bãi Sứa Phát Sáng | Glow Jellyfish | 6 | ranged | 226 | 14 | 32 | 13 | 6 |
| harbor | Bãi Hải Âu Bão | Storm Gull | 8 | ranged | 300 | 16 | 40 | 17 | 6 |
| harbor | Bãi Cướp Biển Nhí | Little Pirate | 9 | elite | 889 | 25 | 105 | 37 | 5 |
| forest | Bãi Dơi Bóng Tối | Shadow Bat | 10 | ranged | 383 | 19 | 48 | 20 | 7 |
| forest | Bãi Ma Trơi Sét | Storm Wisp | 12 | ranged | 483 | 21 | 57 | 23 | 6 |
| forest | Bãi Cáo Lửa | Ember Fox | 14 | normal | 689 | 26 | 62 | 24 | 6 |
| forest | Bãi Nấm Khổng Lồ | Giant Mushroom | 16 | elite | 1806 | 38 | 175 | 59 | 6 |
| forest | Bãi Người Cây Cổ Thụ | Elder Treant | 18 | elite | 2120 | 41 | 195 | 66 | 5 |
| desert | Bãi Xương Rồng Tia Lửa | Spark Cactus | 20 | normal | 1118 | 34 | 86 | 33 | 7 |
| desert | Bãi Bọ Cạp Cát | Sand Scorpion | 21 | normal | 1206 | 36 | 90 | 35 | 7 |
| desert | Bãi Xương Rồng Sấm | Thunder Cactus | 22 | ranged | 1103 | 34 | 99 | 40 | 7 |
| desert | Bãi Thần Gió Bụi | Dust Djinn | 23 | ranged | 1171 | 35 | 103 | 42 | 6 |
| desert | Bãi Khủng Long Lửa | Fire Dino | 24 | elite | 3244 | 52 | 255 | 86 | 5 |
| mountain | Bãi Thỏ Tuyết | Snow Bunny | 25 | normal | 1560 | 41 | 106 | 41 | 7 |
| mountain | Bãi Hải Cẩu Băng | Frost Seal | 26 | normal | 1663 | 43 | 110 | 42 | 7 |
| mountain | Bãi Ếch Gió | Wind Frog | 27 | ranged | 1504 | 40 | 120 | 48 | 7 |
| mountain | Bãi Người Tuyết Yeti | Yeti | 28 | normal | 1840 | 46 | 118 | 45 | 6 |
| mountain | Bãi Golem Băng | Ice Golem | 29 | elite | 4189 | 61 | 305 | 103 | 5 |
| ruins | Bãi Ma Sấm | Thunder Ghost | 30 | ranged | 1659 | 43 | 132 | 53 | 7 |
| ruins | Bãi Cáo Trăng | Moon Fox | 31 | normal | 2016 | 50 | 130 | 50 | 7 |
| ruins | Bãi Bóng Câm | Hush Wraith | 32 | ranged | 1768 | 46 | 141 | 56 | 7 |
| ruins | Bãi Lốc Xoáy Nhỏ | Little Whirlwind | 33 | normal | 2128 | 52 | 138 | 53 | 6 |
| ruins | Bãi Rùa Đá Cổ | Stone Turtle | 34 | elite | 4822 | 70 | 355 | 119 | 5 |
| sky | Bãi Chim Gió | Wind Bird | 35 | normal | 2240 | 55 | 146 | 56 | 7 |
| sky | Bãi Mực Mây | Cloud Squid | 37 | ranged | 2013 | 52 | 162 | 65 | 7 |
| sky | Bãi Cáo Mặt Trời | Sun Fox | 39 | normal | 2480 | 61 | 162 | 62 | 7 |
| sky | Bãi Chim Bão | Storm Bird | 41 | ranged | 2203 | 57 | 179 | 72 | 6 |
| sky | Bãi Golem Bão | Storm Golem | 43 | elite | 5949 | 86 | 445 | 150 | 5 |
| fairy | Bãi Tiên Đom Đóm | Firefly Pixie | 45 | ranged | 2394 | 62 | 195 | 78 | 7 |
| fairy | Bãi Hoa Cắn | Petal Snapper | 46 | normal | 2880 | 70 | 190 | 72 | 7 |
| fairy | Bãi Ếch Sương | Dew Frog | 47 | ranged | 2502 | 65 | 204 | 81 | 7 |
| fairy | Bãi Nấm Nhảy | Hopping Mushroom | 48 | normal | 2992 | 73 | 198 | 75 | 6 |
| fairy | Bãi Người Cây Gai | Thorn Treant | 49 | elite | 6723 | 97 | 505 | 169 | 5 |
| volcano | Bãi Mảnh Dung Nham | Ash Beetle | 50 | normal | 3104 | 76 | 206 | 78 | 7 |
| volcano | Bãi Cáo Lửa | Lava Fox | 51 | normal | 3168 | 77 | 210 | 80 | 7 |
| volcano | Bãi Dơi Tro | Ash Bat | 52 | normal | 3232 | 79 | 214 | 81 | 7 |
| volcano | Bãi Ma Trơi Tro | Ash Wisp | 53 | ranged | 2788 | 72 | 229 | 91 | 6 |
| volcano | Bãi Golem Nham Thạch | Lava Golem | 54 | elite | 7357 | 106 | 555 | 185 | 5 |
| crystal | Bãi Dơi Hang | Cave Bat | 55 | normal | 3392 | 83 | 226 | 86 | 7 |
| crystal | Bãi Slime Đá Quý | Gem Crab | 56 | normal | 3456 | 84 | 230 | 87 | 7 |
| crystal | Bãi Đốm Sáng | Glow Wisp | 57 | ranged | 2992 | 77 | 246 | 98 | 7 |
| crystal | Bãi Tinh Thể Vọng | Echo Crystal | 58 | ranged | 3033 | 78 | 250 | 99 | 6 |
| crystal | Bãi Golem Pha Lê | Crystal Golem | 59 | elite | 7990 | 115 | 605 | 202 | 5 |
| city | Bãi Drone Tia Điện | Spark Drone | 60 | ranged | 3128 | 81 | 258 | 102 | 7 |
| city | Bãi Robot Bánh Xe | Wheel Bot | 61 | normal | 3744 | 91 | 250 | 95 | 7 |
| city | Bãi Robot Hộp | Box Bot | 62 | normal | 3808 | 93 | 254 | 96 | 7 |
| city | Bãi Drone Laser | Laser Drone | 63 | ranged | 3278 | 85 | 271 | 108 | 6 |
| city | Bãi Robot Canh Gác | Guard Bot | 64 | elite | 8624 | 124 | 655 | 218 | 5 |
| dream | Bãi Dơi Ác Mộng | Grumpy Cloud | 65 | normal | 3968 | 97 | 266 | 101 | 7 |
| dream | Bãi Cáo Mộng | Dream Fox | 66 | normal | 4032 | 98 | 270 | 102 | 7 |
| dream | Bãi Bóng Thì Thầm | Whisper Shade | 67 | ranged | 3482 | 90 | 288 | 114 | 7 |
| dream | Bãi Ma Ngủ Gật | Sleepy Sheep | 68 | ranged | 3522 | 91 | 292 | 116 | 6 |
| dream | Bãi Golem Ác Mộng | Nightmare Golem | 69 | elite | 9258 | 133 | 705 | 235 | 5 |

## Trùm
| Trùm | Map | Thức dậy ở cấp | Máu | Công | EXP lần đầu |
|---|---|---|---|---|---|
| Slime King | village | 4 | 1126 | 22 | 1303 |
| Captain Octopus | harbor | 9 | 2080 | 34 | 2788 |
| Mushroom Queen | forest | 17 | 4095 | 52 | 5382 |
| Ancient Golem | forest | 19 | 4678 | 56 | 5160 |
| Sand Dragon | desert | 24 | 6323 | 67 | 6360 |
| Ice Dragon | mountain | 29 | 7808 | 79 | 7560 |
| Stone Giant | ruins | 34 | 8960 | 90 | 8760 |
| Sun Dragon | sky | 44 | 11264 | 112 | 11160 |
| Thorn Queen | fairy | 49 | 12416 | 124 | 12360 |
| Magma Titan | volcano | 54 | 13568 | 135 | 13560 |
| Crystal Dragon | crystal | 59 | 14720 | 146 | 14760 |
| Iron Warden | city | 64 | 15872 | 157 | 15960 |
| Lord Hush | dream | 69 | 17024 | 169 | 17160 |

## Vũ khí (công thức: 80% công cơ bản của cấp đó)
| Cấp | Nơi bán | Món | Công | Giá |
|---|---|---|---|---|
| 1 | forge | Wooden Sword | 8 | 45 |
| 3 | forge | Iron Sword | 11 | 75 |
| 4 | forge | Ember Sword | 13 | 115 |
| 4 | forge | Frost Sword | 13 | 115 |
| 4 | forge | Gale Sword | 13 | 115 |
| 4 | forge | Spark Sword | 13 | 115 |
| 5 | forge | Crystal Blade | 14 | 105 |
| 5 | forge | Ember Staff | 11 | 135 |
| 5 | forge | Frost Staff | 11 | 135 |
| 5 | forge | Gale Staff | 11 | 135 |
| 5 | forge | Spark Staff | 11 | 135 |
| 6 | harbor | Oakheart Blade | 16 | 105 |
| 8 | harbor | Blaze Blade | 19 | 175 |
| 8 | harbor | Glacier Blade | 19 | 175 |
| 8 | harbor | Storm Blade | 19 | 175 |
| 8 | harbor | Tempest Blade | 19 | 175 |
| 9 | harbor | Glacier Staff | 16 | 195 |
| 9 | harbor | Inferno Staff | 16 | 195 |
| 9 | harbor | Storm Staff | 16 | 195 |
| 9 | harbor | Tempest Staff | 16 | 195 |
| 10 | harbor | Moonlight Sword | 22 | 165 |
| 12 | forest | Thornwood Blade | 26 | 195 |
| 15 | forest | Aurora Blade | 30 | 310 |
| 15 | forest | Cyclone Blade | 30 | 310 |
| 15 | forest | Ironwood Blade | 30 | 240 |
| 15 | forest | Phoenix Blade | 30 | 310 |
| 15 | forest | Thunderclap Blade | 30 | 310 |
| 16 | forest | Aurora Staff | 24 | 310 |
| 16 | forest | Cyclone Staff | 24 | 310 |
| 16 | forest | Phoenix Staff | 24 | 310 |
| 16 | forest | Thunderclap Staff | 24 | 310 |
| 18 | forest | Starfall Blade | 35 | 270 |
| 20 | forest | Ancient Blade | 38 | 300 |

## Phí mini game (vàng)
| Cấp | Xếp kẹo/hình/cung | Đua xe, Style, Café, Salon | Câu cá, Hứng táo |
|---|---|---|---|
| 1 | 10 | 15 | 10 |
| 5 | 20 | 25 | 15 |
| 10 | 30 | 40 | 20 |
| 20 | 50 | 70 | 40 |
| 40 | 90 | 130 | 70 |
| 70 | 150 | 220 | 120 |
