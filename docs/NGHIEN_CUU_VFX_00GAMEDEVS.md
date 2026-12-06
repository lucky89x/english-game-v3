# Nghiên cứu thư viện hiệu ứng 00GameDevs (06/12, lượt 108)

Anh gửi link https://00gamedevs.com/en/ và hỏi có dùng được cho chiêu của game không. Kết quả đọc trang và đọc mã (CHƯA chạy thử: chạy mã tải từ ngoài về trong trình duyệt thử bị chặn, chờ anh cho phép).

## Là gì
- 89 hiệu ứng viết sẵn cho **Three.js** (đúng thư viện game đang dùng): đạn bay 10, tia 10, vùng 38, nổ 15, lốc 4, khói 5, khiên 4, cổng 1, cảnh 1, hiệu ứng màn hình 1. Mỗi hiệu ứng có trang xem thử, chỉnh màu, cỡ, tốc độ, mật độ, rồi tải về một file `.js`.
- Tải về: `https://00gamedevs.com/downloads/effects/<id>.js`, mỗi file `export default function createVFX(options)`; phần lớn trả về một đối tượng có `group` (gắn vào cảnh), `update(dt)`, `hit()`, `stop()`, `setDirection()` (đạn), `setEndpoints()` (tia), `prewarm(renderer, camera)` (dựng shader trước), `dispose()`, `finished`.
- Dùng `THREE.ShaderMaterial`, hình học cơ bản, không cần ảnh ngoài.

## Giấy phép
- Đầu mỗi file: **MIT License, Copyright (c) 2026 00GameDevs**, chỉ áp cho mã hiệu ứng (giao diện web, thương hiệu, ảnh quảng cáo KHÔNG cấp phép). Trang hiệu ứng: "Free to use, including in commercial games… Attribution in the credits is optional. Keep the supplied copyright and license text."
- Hệ quả: được đưa vào repo công khai và bản .exe, miễn GIỮ NGUYÊN đoạn giấy phép ở đầu file. Không thấy giá hay gói trả tiền.

## Vướng
1. **Phiên bản Three.js**: mã viết cho `three@0.187.0`; game dùng r170 (`vendor/three.module.min.js`). Các lớp dùng tới đều có từ lâu, nhưng phải chạy thử mới chắc.
2. **Nặng**: 31 file em tải thử: phần lớn ~630 KB/file (mỗi file chép lại cùng một bộ máy chung), vài file 16–150 KB, `rolling-fireburst` 1,5 MB. 16 chiêu ≈ 8–10 MB mã: bản .exe chịu được, nhưng nên tách bộ máy chung ra một file khi đưa vào game.
3. `ice-lance-study`, `ground-freeze-study`, `impact-frame` cần `three/addons/postprocessing/Pass.js` mà `vendor/addons` chưa có (lấy từ three r170 là được).
4. Độ nặng khi chạy trên máy hai bé (mỗi hiệu ứng tới ~768 hạt + shader riêng): phải đo bằng F3 sau khi lắp thử.
5. Tên và mô tả trong file bằng tiếng Trung (chỉ là chú thích, không hiện ra cho bé).

## Ghép với 16 chiêu (đề xuất, chưa xem từng cái chạy)
| Chiêu | Hiệu ứng 00GameDevs nên thử |
|---|---|
| Chém Lửa `flame_slash` | `fire-god-sword`, `energy-blade-flying-slash` (màu cam) |
| Quả Cầu Lửa `fireball` | `fireball`, `flame-magic-bolt` |
| Mưa Thiên Thạch `meteor` | `meteor-strike` |
| Hỏa Ngục Bùng Nổ `inferno` | `hellfire-pillar`, `fire-explosion`, `rolling-fireburst` |
| Đòn Băng Giá `frost_strike` | `frost-wheel` |
| Giáo Băng `ice_spear` | `ice-lance-study`, `ice-shard` |
| Bão Tuyết `blizzard` | `frost-field`, `frost-lance-rain` |
| Độ Không Tuyệt Đối `absolute_zero` | `ground-freeze-study`, `ice-shatter` |
| Lốc Xoáy `whirlwind` | `azure-sweep`, `spiral-gale` |
| Lưỡi Gió `wind_blade` | `energy-sword-wave` (màu xanh lá) |
| Vòi Rồng `tornado` | `wind-vortex`, `dust-devil` |
| Mắt Bão `storm_eye` | `spiral-gale` ×2, `energy-vortex` |
| Quyền Sấm `thunder_fist` | `shockwave` (màu vàng) |
| Tia Sét `lightning` | `thunder-strike`, `arc-ray` |
| Lôi Bão `thunderstorm` | `thunder-strike` ×6, `sustained-arc` |
| Thiên Lôi Phán Xét `judgement` | `electric-magic-arrow-strike`, `celestial-arrow-rain` (màu vàng) |

Dùng thêm ngoài chiêu: `healing-field` (hồi máu), `revival-bloom` (lên cấp), `smoke-puff` (quái tan), `spell-indicator-circle` (vòng báo chiêu diện rộng), `astral-gate` (cổng dịch chuyển), `magic-barrier` (khiên trùm).

## Cách làm nếu anh đồng ý
1. Anh cho phép chạy thử mã tải về trong trình duyệt thử (máy đám mây).
2. Chụp từng khung (như `tests/fx_look.mjs`) các ứng viên trên với Three.js r170, chọn 1 cái mỗi chiêu, gửi anh tờ ảnh để chọn.
3. Lắp thử 4 chiêu (mỗi hệ một chiêu) sau một công tắc, giữ hiệu ứng cũ làm dự phòng; tách bộ máy chung; `prewarm` lúc vào vùng (tránh khựng, xem bẫy lượt 99).
4. Anh xem trên máy thật (F3, cảm nhận), rồi mới thay cả 16.

## Kết quả chạy thử (06/12, sau khi anh cho phép)
Khung thử: `scratchpad/vfx/sheet.html` + `sheet.mjs` (không vào repo): Three.js r170 của game, bộ làm sáng `src/render/post.js` của game, tone mapping Neutral như `main.js`, nền trời và cỏ, một hình nhân ở giữa; mỗi hiệu ứng để thiết lập mặc định, chụp 8 khung từ 0,15 đến 3,2 giây.
- **30/31 chạy được với r170, không lỗi console.** `impact-frame` là hiệu ứng màn hình (pass hậu kỳ), không chụp theo cách này. `Pass.js` lấy từ three r170 (unpkg) là đủ cho `ice-lance-study`.
- Mỗi hiệu ứng dựng 8–39 chương trình shader (`meteor-strike` 39): BẮT BUỘC dựng trước (`prewarm`) lúc vào vùng, nếu không lần bấm chiêu đầu sẽ khựng (bẫy lượt 99). Thời gian `update` mỗi khung 0,01–1,3 ms trên máy không GPU (`hellfire-pillar` nặng nhất).
- **Đẹp và vừa cỡ ngay**: `thunder-strike`, `arc-ray` (sét), `ice-lance-study`, `ground-freeze-study`, `frost-lance-rain` (băng), `wind-vortex`, `dust-devil`, `azure-sweep` (gió), `fire-explosion`, `rolling-fireburst`, `flame-magic-bolt` (lửa), `healing-field`, `revival-bloom`, `smoke-puff`, `spell-indicator-circle`.
- **Quá to ở cỡ mặc định** (lấp cả màn hình, phải hạ `size`): `meteor-strike`, `hellfire-pillar`, `energy-sword-wave`, `energy-blade-flying-slash`.
- **Gần như không thấy ở cách gọi mặc định** (cần lệnh kích riêng hoặc đặt khác): `fire-god-sword`, `shockwave`, `spiral-gale`, `ice-shard`, `frost-wheel`; `fireball` cần gọi `hit()` đúng lúc chạm mục tiêu.
- Phong cách: hoạt hình nét phẳng, màu đậm; trên nền cỏ sáng của game vẫn rõ. Vẻ đẹp thật và độ mượt phải xem trên máy có card đồ hoạ.

### Bảng chọn sau khi xem ảnh (đề xuất)
| Hệ | Đánh đơn | Diện rộng | Tuyệt kỹ | Cận chiến |
|---|---|---|---|---|
| Lửa | `flame-magic-bolt` | `rolling-fireburst` | `hellfire-pillar` (hạ cỡ) | `fire-explosion` nhỏ |
| Băng | `ice-lance-study` | `frost-lance-rain` | `ground-freeze-study` | `ice-shatter` |
| Gió | `energy-sword-wave` (hạ cỡ) | `wind-vortex` | `dust-devil` ×2 đổi màu xanh | `azure-sweep` |
| Sét | `arc-ray` | `thunder-strike` ×6 | `thunder-strike` ×14 hoặc `electric-magic-arrow-strike` | `sustained-arc` ngắn |

## Cây, cỏ, gió, nước, sương (06/12, câu hỏi thêm của anh)
Ngoài 89 hiệu ứng, trang còn mục **Objects** (49 món) và **Shaders** (~110 cái, phần lớn là shader hậu kỳ có sẵn của three.js). Tải bằng nút "Download .js" trên trang (mã sinh ngay trong trình duyệt, không có đường tải thẳng như hiệu ứng). Cùng giấy phép MIT. Đã tải và chụp 16 món liên quan (khung thử `scratchpad/vfx/envsheet.html`, ảnh của trang cho món cần bộ dựng riêng).

| Món | Là gì | Số tam giác, lệnh vẽ | Nhận xét |
|---|---|---|---|
| `watercolor-tree`, `watercolor-tree-v4` | cây màu nước, tán đung đưa theo gió, lá và đốm sáng bay quanh | 7 300–9 400; 11–14 lưới, 15–18 chương trình shader | Đẹp nhất. Quá nặng để thay hàng trăm cây; hợp làm 1–3 **cây mốc** (cây đầu làng, cây giữa Rừng Ký Ức) |
| `watercolor-bush` | bụi cây màu nước, có lá bay | 3 400; 4 lưới | Hợp đặt quanh cây mốc, nhà của bé |
| `round-tree` (= `custom-painterly-vegetation`) | cây thu vàng, lá rơi lả tả | 8 000; 1 lưới | Hợp Rừng Ký Ức (mùa thu); vài cây |
| `pine-tree` | thông | 11 500; 1 lưới | Gió nhẹ, nặng hơn thông hiện có; không lợi |
| `grass-clump`, `flower-clump` | bụi cỏ, bụi hoa hồng nhạt đung đưa | ~900; 1 lưới | Nhẹ; hợp rải ven đường, quanh nhà |
| `painterly-grass` (hiệu ứng) | thảm cỏ vẽ tay có hoa trắng, gió thổi | 384 ngọn, vẽ theo lô | Hợp bãi cỏ quanh làng |
| `ground-fog` (hiệu ứng) | sương mỏng bò sát đất | 64 tấm, 5 chương trình | Rẻ; hợp Rừng Ký Ức buổi sáng, Hang Tinh Thể, Núi Tuyết |
| `interactive-ground-fog` | sương bị đẩy xoáy khi đi qua | cần lượt vẽ riêng (`render`, `_setDepth`) | Đẹp nhưng phải nối vào vòng vẽ của game; để sau |
| `tidal-surge` (hiệu ứng) | một con sóng lớn đổ, bọt tung | 256 hạt | Không phải mặt nước; dùng làm sóng vỗ bờ thỉnh thoảng ở Cảng/Biển, hoặc chiêu nước |
| `waterrefractionshader`, `mirrorshader` | shader có sẵn của three.js (kính gợn, gương) | | Không phải nước sông biển; **không có mặt nước nào tốt hơn nước của game** (`world/common.js waterMaterial`) |
| `angular-rock`, `stone-arch` | đá, cổng đá | 1 600, 2 300 | Không gió; cổng đá hợp Di tích |

**Điều phải sửa khi đưa vào game**: các shader này KHÔNG nhận sương mù (`fog`) và đèn của cảnh, nên không tối theo ngày đêm, không mờ dần ở xa, không nhận bóng; phải chèn đoạn sương mù và một hệ số sáng theo `dayNight`, và bỏ điểm ảnh che bé (`peek`) như cây hiện có. Mỗi cây mốc thêm 15–18 chương trình shader nên phải dựng trước lúc vào vùng (bẫy lượt 99).

**Đề xuất theo thứ tự**: (1) `ground-fog` cho Rừng Ký Ức, Hang, Núi Tuyết (rẻ, thấy rõ khác biệt); (2) 1–2 `watercolor-tree` làm cây mốc ở Làng và `round-tree` ở Rừng Ký Ức, kèm `watercolor-bush`; (3) `flower-clump`, `grass-clump` rải ven đường gần nhà; (4) `tidal-surge` làm sóng vỗ ở bờ Cảng mỗi 10–20 giây. Gió cho cây thường và nước sông biển: giữ của game (`windy`, `waterMaterial`), nếu muốn đẹp hơn thì em tự viết thêm (bọt trắng ở mép bờ, gợn sáng) thay vì lấy từ thư viện này.

## Đã lắp vào game (06/12, lượt 109, theo lời anh "bạn cứ lắp hết vào đi")
- **Cả 16 chiêu** vẽ bằng thư viện; luật chiêu (sát thương, thời điểm, ai trúng) giữ nguyên, hình cũ là dự phòng: nút ⚙ "Hiệu ứng chiêu mới: bật/tắt" (nhớ trong máy), hoặc tự dùng hình cũ khi thư viện không nạp được. Bảng ghép chiêu → hiệu ứng, cỡ, màu: `src/game/vfxlib.js RECIPES` (cách lắp: `docs/CAU_TRUC_MA.md`, mục "Hiệu ứng thư viện 00GameDevs").
- **Chỉnh sau khi xem ảnh từng khung** (`tests/fx_look.mjs`, mức Vừa): vụ nổ lửa để lại khối khói ĐEN che nửa màn hình → đổi khói thành xám nhạt (chỗ sửa duy nhất trong `vendor/vfx00/engine.js`, tìm `vec3 soot=mix`) và thu nhỏ vụ nổ của Thiên thạch, Hoả ngục; lốc lửa của Hoả ngục, lốc xanh của Mắt bão và Lốc xoáy quá to (phủ cả màn hình) → thu nhỏ còn khoảng một nửa; Chém lửa bỏ 0,25 giây tích lửa đầu (`lead`) để lửa hiện ngay lúc chém. Băng, gió, sét đạt ngay lần đầu.
- **Ngoài chiêu**: hoa sáng `revival-bloom` khi lên cấp, khói `smoke-puff` khi quái chết, vòng `healing-field` khi uống bình máu (xanh lá) hay mana (xanh dương). Có "Giảm chớp và rung" thì khói quái chết vẽ cách một con.
- **Cây cỏ, sương, sóng** (`src/world/naturefx.js PLAN`): Làng 2 cây màu nước + 3 bụi + 14 bụi cỏ/hoa ven đường gần chỗ xuất hiện; Rừng Ký Ức 3 cây tròn lá thu + 2 bụi + 8 bụi cỏ/hoa; Cảng 6 bụi cỏ/hoa + sóng vỗ ở 3 chỗ bãi cát (tránh cầu tàu), mỗi chỗ 10–20 giây một con; Đảo Thần Tiên 1 cây + 8 bụi. Cây mốc cao bằng cây của game (Làng 9 và 8,5 m, Rừng 7,5 m, Đảo 6,5 m; `put(..., tall)` đo khung bao rồi co giãn). **Sương sát đất (`ground-fog`) đã thử và BỎ**: chụp ở Núi Tuyết, Hang, Rừng và cả ở Làng với màu hồng tím, cỡ gấp 3, mật độ tối đa: chỉ là một vệt mờ gần như không thấy trên nền sáng của game; không đáng 5 chương trình shader mỗi vùng. Muốn sương thật thì em tự viết (tấm mờ lớn sát đất, đậm hơn) khi anh cần. Cây mốc đứng đúng chỗ một cây cũ (cây đó không vẽ nữa) nên không chặn đường, va chạm không đổi. Ban đêm tối theo cảnh, ở xa mờ vào sương mù như mọi thứ khác.
- **Chưa kiểm trên máy có card đồ hoạ**: số khung hình mỗi giây khi nhiều chiêu cùng lúc; mỗi hiệu ứng dựng 8–39 chương trình shader (đã dựng sẵn lúc vào vùng, chỉ cho hệ phép của bé).
