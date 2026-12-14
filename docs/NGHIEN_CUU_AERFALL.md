# Nghiên cứu game Aerfall (14/12/2026, lượt 117)

Nguồn: github.com/nguyenphuquang1234567/aerfall (một commit, 13/12/2026). Kho KHÔNG có giấy phép (LICENSE) cho mã của họ, nên **chỉ học cách làm, không chép mã**. README không nhắc "Astra 6.3"; họ ghi công cụ: ImageGen (ảnh mẫu), Meshy (mô hình, gắn xương có ngón tay), Stable Audio (âm thanh), Three.js 0.180 + Vite.

## Game là gì
Một sân tập duy nhất: cô gái Liora đánh hình nộm cáo 40.000 máu (không đánh lại). Năm phong cách (Viridia độc, Vesper đàn lia và bướm, Tideglass nước và cá koi, Nightbloom kiếm, Skyweaver gió), mỗi phong cách đòn thường 3 nhát + 4 chiêu (Q E F R). ~9.200 dòng JS trong `src/`, ~370 file kiểm thử trong `qa/`. Đẹp vì: CHỈ MỘT cảnh nhỏ, một nhân vật, một mục tiêu, nên dồn toàn bộ sức máy cho hiệu ứng.

## Vì sao chiêu đẹp (6 kỹ thuật)
1. **Hiệu ứng vẽ ở lượt riêng, có đọc độ sâu cảnh** (`renderer.js`, `effects.js`): cảnh vẽ vào ảnh có depth texture; hiệu ứng đọc độ sâu đó, phần nằm sau đất thì bỏ, phần SÁT mặt đất thì mờ dần (`contact = 1 - smoothstep(.005,.18,gap)`). Không còn cảnh hiệu ứng "bị đất cắt đôi" như lỗi ta gặp ở lượt 113.
2. **Hiệu ứng là lưới 3D tự dựng + shader GLSL vẽ theo thời gian**, không dùng ảnh sprite: vệt chém có sợi gió, pha lê có gân, cánh bướm gập theo nhịp, vành nhật thực… Một shader chung, mỗi loại một `MODE`. Màu vượt 1.0 (HDR) để bloom bắt.
3. **Hậu kỳ tự viết, rẻ**: bloom ở 1/4 độ phân giải (lọc ngưỡng 1.05–1.55, mờ 2 lượt), **sóng xung kích khúc xạ màn hình** tâm ở mục tiêu khi đòn nặng trúng, tách màu nhẹ ở mép sóng, chớp sáng, tối góc, nén sáng mềm (không cháy trắng), viền mực đen theo độ sâu (kiểu hoạt hình).
4. **Cảm giác đòn trúng**: dừng hình theo thời gian mô phỏng nhưng camera giật và chớp vẫn chạy thời gian thật; lực giật theo loại đòn (thường 0,36, chiêu 0,65, chiêu cuối 1,23); hình nộm lắc lò xo; số sát thương bật; âm thanh gắn mốc thời gian của từng động tác (vung, chạm) chứ không phát một lần lúc bấm.
5. **Động tác viết tay bằng đường cong**: mỗi chiêu là bảng tư thế theo giây, nội suy Hermite giữ quán tính (`curves.js`), IK hai khớp cho chân, ngón tay 3 khớp nắm chuôi kiếm, khăn quàng hai dải trễ theo. Chiêu tự lùi/tiến nhân vật tới khoảng cách đẹp (vd lùi tới 4,6 m) để khung hình không bị che.
6. **Chiêu cuối là đoạn phim ngắn**: cắt cảnh cận mặt + tên chiêu, trời chuyển đêm/cực quang/đáy biển bằng shader màn hình (pha theo độ sâu), camera bay theo đường định sẵn, ẩn hình nộm khi nó che ống kính; có tuỳ chọn "giảm chuyển động camera".

## Áp dụng được gì cho English Quest (đề xuất, CHƯA làm)
Ta đã có: dừng hình 50–80 ms (`main.js fxStop`), rung camera, số bật, thư viện hiệu ứng `vfxlib.js`, bloom.
| Mã | Việc | Lợi | Giá |
|---|---|---|---|
| V1 | Mờ dần hiệu ứng nơi chạm đất bằng depth texture (chỉ ở mức Vừa/Cao) | Hết lỗi chiêu bị đất che, vòng phép ôm địa hình | Thêm một đích vẽ có depth; phải đo `tests/tris.mjs`, fps |
| V2 | Sóng khúc xạ màn hình khi chiêu cuối/đòn chí mạng trúng | Rất "đã" mắt, rẻ (một lượt hậu kỳ) | Nhỏ; tắt ở mức Thấp |
| V3 | Âm thanh theo mốc vung/chạm của chiêu | Đòn có trọng lượng | Vừa (sửa `spells.js` + `sfx`) |
| V4 | Chiêu cuối có cắt cảnh 1–2 giây (cận mặt + tên chiêu tiếng Anh) | Trẻ rất thích; lại là chỗ dạy một từ | Vừa; phải dừng quái trong lúc diễn |
| V5 | Nén sáng mềm thay vì để bloom cháy trắng | Sửa bẫy (f) "cháy trắng trên nền sáng" | Nhỏ |

Không nên chép: cả hệ đồ hoạ của họ cho một sân nhỏ; game ta là 12 vùng mở chạy trên máy yếu của hai bé, nên mỗi kỹ thuật phải bật theo mức đồ hoạ.
