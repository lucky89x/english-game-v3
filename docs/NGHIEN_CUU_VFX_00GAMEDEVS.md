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
