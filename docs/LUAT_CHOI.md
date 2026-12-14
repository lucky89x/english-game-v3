# Luật chơi đang áp dụng (chuyển từ khối bàn giao của CLAUDE.md ngày 02/12, lượt 93)

Đây là danh sách đầy đủ các luật chơi đã chốt, theo thứ tự thời gian. Thêm luật mới thì nối vào cuối, ghi ngày và lượt; đổi một luật thì sửa đúng mục đó. Số liệu cân bằng không chép vào đây: xem `src/core/progress.js`, `rules.js`, `zones.js` và `docs/CAP_DO_QUAI_TRANG_BI.md`.

**Luật chơi đang áp dụng** (số ở `src/core/progress.js`, `rules.js`, `zones.js`; bảng `docs/CAP_DO_QUAI_TRANG_BI.md` đã sinh lại đủ 12 map bằng `node tools/balance_doc.mjs`): (a) cấp tối đa 70; cấp tối đa theo map: Làng 5, Biển 10, Rừng 20, Sa mạc 25, Núi tuyết 30, Di tích 35, Trời 45, Đảo tiên 50, Núi lửa 55, Hang tinh thể 60, Thành phố 65, Mộng mơ 70 (`world.js MAPS.lv`);

(b) EXP từ quái, nhiệm vụ VÀ việc học (chữ rơi sau 4 rồi 5 quái, xem (ag); bong bóng, rương, cổng mini game đúng hết, hũ chữ, bài học hằng ngày của người giữ vùng gồm 5 từ + 2 câu ngữ pháp);

(c) mỗi loại quái một bãi, một cấp; vùng mới bắt đầu ở cấp tối đa của vùng trước;

(d) mini game: phí vàng + 3 câu, không thưởng; mỗi vùng 4–12 có chủ trò cạnh cổng (`LAND_GAMES`);

(e) mở vùng sau = hạ trùm vùng trước + cấp tối đa của vùng + bài thi 10 câu (`EXAM_GATES` 10, 20, 25, 30, 35, 45, 50, 55, 60, 65, 70; `EXAM_UNIT`);

(f) trùm vùng 4–12: khiên thứ hai, thứ tư… là khiên NGỮ PHÁP (câu của Unit vùng đó);

(g) cấp 13–19 cần `KILLS_CAP` 360 quái mỗi cấp, **từ cấp 20 (vùng 4–12) cần `LAND_KILLS` 260** (02/12, xem (ah)); hồi sinh 20 s;

(h) 12 mảnh La Bàn, 13 hạng Người Giữ Chữ; trùm cuối là Chúa tể Im Lặng, kết bằng lời tử tế (Hugh nói "Thank you"), không phải tiêu diệt;

(i) một số vùng có giờ riêng (`hour` trong `lands.js`: Hang tinh thể luôn đêm, Núi lửa chiều muộn, Mộng mơ chạng vạng);

(j) **nhà** (`core/homeplay.js`): trong nhà F = tên món đồ / dán nhãn / ngủ, G = Find it!; điểm Ấm cúng 10 hạng; ngủ mỗi ngày một lần, cần giường, 20 phút quái cho thêm 5–14% EXP (`save.js restMul` trong `killExp`); Find it! 2 ván đầu mỗi ngày có EXP; đồ lưu niệm chỉ thương nhân vùng 4–12 bán; cúp trùm tự về nhà; **khách tới thăm** (`core/guests.js`): mỗi ngày một người bé đã giúp (12 người, mỗi người một Unit) chờ trong nhà, nhờ 3 việc bằng tiếng Anh (chỉ đồ, câu ngữ pháp của Unit người đó, đặt A cạnh B trong 2,2 m), xong được vàng + EXP, bạn mới +3 Ấm cúng;

(k) **hai người bạn** (`core/buddies.js`): Kit và Mai đứng cạnh cổng mọi vùng; mỗi bạn một việc mỗi map theo thứ tự (việc map N mở khi tới map N và xong việc map N−1), đếm từ lúc nhận; Kit: hạ quái / việc bảng săn → +1 công mãi mãi; Mai: từ mới / buổi học với người giữ vùng / nhãn ở nhà / khách ở nhà → +6 máu mãi mãi + một trang nhật ký về Hugh; trò chuyện lần đầu mỗi ngày có EXP; rủ đi cùng 5 phút; hai bạn dạo quanh chỗ của mình, khi có chuyện (chưa quen, có việc mới, xong việc, chưa trò chuyện hôm nay) thì tự đi tới bé và gọi, ở xa thì xuất hiện cách bé 11–16 m rồi chạy lại; bé bấm E để nghe, bỏ đi thì bạn thôi và vài phút sau mới tìm lại; phím E: bạn vừa TỰ ĐI TỚI gọi bé thì được trả lời trước, còn bạn chỉ đứng gần thì trả lời SAU CÙNG (sau Cú Mèo, cửa hàng, rương, NPC);

(l) **nhà thám hiểm khác** (`core/crowd.js`, `game/crowd.js`): Minh, Sora, Bella có bảng tên và cấp như người chơi, đi giữa các địa điểm của vùng bé đang ở, vẫy chào, bấm E thì kể một chuyện hoặc hỏi bé một câu; trò chuyện không có EXP;

(m) **mini game riêng của vùng** (`core/landgames.js`, `ui/landgames.js`): Bazaar Bargain (Sa mạc), Snow Slide (Núi tuyết), Rune Decoder (Di tích), Balloon Ride (Trời), Gem Mine (Hang tinh thể), Robot Builder (Thành phố); phí và 3 câu ở cổng như mọi trò; đạt điểm `PRIZES[trò].score` lần đầu thì nhận một món đồ trang trí cho nhà (`gm_*`, không bán, +6 Ấm cúng), không có vàng hay EXP;

(n) **việc nhỏ của nhà thám hiểm** (`core/crowd.js FAVOURS`): 12 việc, mỗi map một việc, mỗi bạn 4 việc (đọc bong bóng, mở rương, chơi mini game, trả lời đúng); đếm từ lúc nhận bằng `profile.tally` (tăng trong `main.js track()`); thưởng vàng bằng nửa việc của Kit/Mai + ít EXP, không có chỉ số vĩnh viễn.;

(o) **chơi chung qua mạng** (`core/net.js`): vào phòng bằng mã 6 ký tự (không I, O, 0, 1), tối đa 8 bạn; chỉ thấy nhau khi đứng cùng vùng (trong nhà riêng thì không); chỉ nói được 18 câu có sẵn (gửi số thứ tự), không gõ chữ tự do; quái, nhiệm vụ, vàng, bản lưu vẫn riêng từng máy; gửi vị trí nhiều nhất 160 ms một lần khi có thay đổi, đứng yên 20 giây một lần; nút 👫 chỉ hiện khi có địa chỉ máy chủ (`data/online.json` hoặc bảng Quản trị) và bố mẹ chưa tắt trên máy đó.

(p) **hiệu ứng chiêu** (lượt 72): chỉ đổi hình; sát thương, tầm, thời điểm trúng, hồi chiêu, mana của 16 chiêu giữ nguyên; thêm rung máy quay và ánh sáng loé ở đòn nặng (mức nhẹ vì người chơi là trẻ em);

(q) **sổ góp ý F1**: chỉ tài khoản Quản trị mở được; khi bảng mở nhân vật không mất máu; nút chiêu trong bảng dùng chiêu miễn phí, không cần học.

(r) **khôi phục bản sao lưu** (lượt 73): chỉ tài khoản Quản trị, chỉ bản .exe; mỗi lần lấy lại MỘT bé theo `id`, không bao giờ đè tài khoản Quản trị; bản lưu hiện tại được cất trước khi thay.

(s) **(lượt 87) khi có hộp thoại, câu hỏi hay bảng mở** (game "đóng băng"): quái ĐỨNG CHỜ tại chỗ, không về nhà, không hồi máu, không nguôi giận (`core/mobstep.js`); khi bé ở chỗ an toàn thì quái vẫn về nhà và hồi máu như cũ;

(t) **giảm chớp và rung** (`core/calm.js`): mọi chiêu loé sáng cả cảnh nhiều nhất 3 lần/giây; công tắc "Giảm chớp và rung" trong ⚙ mặc định BẬT: 2 lần/giây, sáng một nửa, rung 40 %, Hỏa Ngục chỉ VẼ 3 trong 6 vụ nổ nhỏ (cả 6 vẫn gây sát thương);

(u) việc "học N từ" của Mai đếm mọi câu trả lời ĐÚNG về một từ (mới hoặc cũ) và mỗi bong bóng chữ đọc to;

(v) bài học hằng ngày của người giữ vùng và lượt khách tới nhà trả EXP MỘT LẦN ở cuối;

(w) thưởng cho việc học trong nhà (nhãn, Find it!, khách) và việc của Kit, Mai, nhà thám hiểm tính theo trần cấp của vùng CAO NHẤT đã mở, không theo vùng đang đứng;

(x) bản đồ thế giới đang mở thì nhận hết phím (Esc hoặc O đóng); phím số bên phải (Numpad 1–3) trả lời câu hỏi được.

(y) **(lượt 88) quái ở xa**: con quái thường cách bé hơn 50 m, đang đứng ở nhà, đủ máu, không giận, không dính trạng thái thì không được vẽ và không chạy hoạt ảnh; lại gần dưới 46 m thì hiện; trùm luôn hiện; luật đánh, hồi sinh, về nhà KHÔNG đổi (`core/mobstep.js asleep`); khi bé ở trong nhà thì quái, NPC, nước, cổng ngoài kia đứng yên (giờ hồi sinh của quái cũng dừng).

(z) mức đồ hoạ Thấp: ô cây xa hơn ~95 m ẩn, cây gần đường dùng bản nhẹ; mức Vừa và Cao vẽ đủ cây như cũ.

(aa) **(lượt 89)** nhân vật và quái cách bé hơn 18 m (mức Vừa; 32 m ở mức Cao) không đổ bóng, lại gần dưới ngưỡng thì có lại (`render/cull.js cullShadows`, `QUALITY.castFar`); khi bàn mini game đang mở thì thế giới phía sau chỉ vẽ 4 lần mỗi giây (nó vốn đứng yên).

(ab) **(lượt 90)** ngữ pháp: lớp 6 Unit 2–11 và lớp 8 Unit 1–12 có 20 câu mỗi Unit (các Unit khác 10 câu); bài thi mở map vẫn 4 từ + 3 câu điền dạng đúng + 3 câu "Which sentence is correct?" (ba câu chỉ khác dạng từ, không còn câu xáo trộn thứ tự từ), đạt 8/10; bài thi rút từ cả 20 câu. **(lượt 98, 05/12)** lớp 7 và lớp 9 cũng có ngữ pháp đủ 12 Unit (`core/grammar_79.js`): Unit 3–12 mỗi Unit 20 câu tự viết, Unit 1–2 thêm 10 câu (thành 20), mỗi Unit một thẻ ghi nhớ; khung ngữ pháp lấy theo mục lục sách Global Success, CHƯA đối chiếu với sách thật; trước đó lớp 7, 9 từ Unit 3 trở đi không có câu ngữ pháp nào (bài thi, bài học, chữ rơi dạng ngữ pháp, khách tới thăm đều thiếu phần này).

(ac) bảng "Chưa hiểu": tên của bé và tên nhân vật hiện là "tên riêng", không dịch; 12 trang "đọc bản vẽ cầu" cố ý không có lời Việt (là bài đọc).

(ad) **(lượt 91) bảng săn vùng 4–12**: việc thứ hai và thứ ba của mỗi bảng là việc PHẢI ĐỌC: bảng tả con quái bằng tiếng Anh (hệ, cấp, sống ở hướng nào của vùng) và không ghi tên nó, kể cả trong dòng Việt; không có mũi tên chỉ tới quái. Việc "mang về" (`fetch`): quái được tả rơi món đồ với xác suất 60 %, chắc chắn rơi sau hai con không rơi, cần 3 món. Việc "tìm con quái" (`spot`): hạ 3 con (mỗi lần game báo tên tiếng Anh của nó), về bảng chọn đúng tên trong ba tên; chọn sai thì phải hạ thêm một con rồi trả lời lại. Hạ nhầm loài khác bốn lần thì game nhắc đọc lại bảng. Thưởng cao hơn việc thường một phần tư (số ở `rules.js`). Ba vùng đầu vẫn chỉ có việc "hạ N con".

(ae) **lá thư của người giữ vùng** (`core/letters.js`): mỗi vùng 4–12 một lá thư tiếng Anh 4 dòng (bản dễ lớp 6–7, bản khó lớp 8–9), không có lời Việt dưới dòng thư (bấm H để xem từng từ); đọc xong trả lời 3 câu hỏi; đúng cả 3 thì xong việc `<vùng>_read` trong sổ nhiệm vụ (thưởng nhận ở sổ), sai câu nào thì game cho xem lại dòng thư chứa câu trả lời và lần sau đọc lại; bé đã hạ trùm của vùng thì việc này tự coi là xong. **(04/12, lượt 94) ba map đầu cũng có thư**: không có người giữ vùng nên chú Sam đưa thư (Làng: thư của Lily, chỉ mời sau khi xong truyện làng, tức có cờ `forest_open`; Cảng: thư của thuyền trưởng Mira; Rừng: thư của Hazel); khi thư chưa đọc, nói chuyện với Sam thì lựa chọn đọc thư hiện TRƯỚC lời thường của chú, chọn "Not now" thì chú nói như cũ; việc `village_read` (sau việc `gate`), `harbor_read` (sau `hunt3`), `forest_read` (sau `hunt2`); bé đã qua map đó (có `map2`, `boss4`, `boss2`) thì tự coi là xong.

(af) **(lượt 91)** tán cây nằm giữa máy quay và bé không được vẽ (bóng của cây vẫn còn); lúc tới một vùng qua cổng, máy quay xoay sang bên nếu chỗ đứng quen của nó nằm trong vòm cổng; sáu vùng (Sa mạc, Núi tuyết, Di tích, Núi lửa, Hang, Thành phố) có chân trời riêng.

(ag) **[HẾT HIỆU LỰC từ 12/12, xem (at), (au)]** **(lượt 92, anh chốt 02/12) chữ rơi**: quái rơi chữ sau 4 con, rồi 5 con, rồi 4… (`WORD_GAPS`); câu hỏi có 5 dạng: nghĩa của từ, từ của nghĩa, nghe (khi bật giọng đọc), chọn cách viết đúng trong ba cách viết (từ 4 chữ cái trở lên; cách viết sai không bao giờ là một từ có thật), một câu ngữ pháp của Unit; không lặp dạng của câu ngay trước, một từ không lặp dạng lần trước của nó; đúng thì được EXP của HAI con quái loại đó (`WORD_PAY`) và 12 % máu; sai thì xem đáp án, không mất gì.

(ah) **[HẾT HIỆU LỰC từ 12/12, xem (at), (au)]** **số quái vùng 4–12**: mỗi cấp từ 20 trở lên cần 260 quái nếu bé không học gì (trước 360); bé trả lời đúng chữ rơi cần khoảng 180 con mỗi cấp, tức khoảng 900 con một vùng 5 cấp (trước 1.800); mỗi câu đúng của bài học hằng ngày trả 2 % một cấp (`LEARN.lesson`, trước 1,2 %). Thanh EXP ngắn lại nên bé đang ở vùng 4–12 có thể lên một cấp ngay lần nhận EXP kế tiếp. Ba vùng đầu không đổi.

(ai) **bộ đếm thời gian** (`core/playtime.js`): mỗi giây chơi của bé (không phải tài khoản Quản trị) được ghi vào một trong sáu loại: trả lời câu hỏi, đọc lời thoại tiếng Anh, đánh quái, mini game, trong nhà, đi lại; không có phím, chuột trong 75 giây thì không ghi; giữ 35 ngày; bảng Quản trị hiện hôm nay và 7 ngày của từng bé kèm "tiếng Anh … %" = (trả lời + đọc) / tổng.

(aj) **(lượt 93, 02/12) truyện mỗi ngày của Mai** (`core/serial.js`): trong bảng nói chuyện với Mai có mục "Today's story page" mỗi ngày một lần; Mai đọc một trang của truyện 14 trang "Nori and the Paper Boat" (bản dễ lớp 6–7, bản khó lớp 8–9), không có lời Việt dưới dòng truyện (bấm H để xem từng từ), rồi hỏi một câu 3 đáp án; đúng thì được EXP như một rương chữ; sai thì xem đáp án; dù đúng hay sai trang đó coi như đã đọc và hôm sau là trang kế; hết 14 trang thì mục này không còn. **(04/12, lượt 94) truyện thứ hai** "Pepper and the Lighthouse" (14 trang, `STORY2`) đọc tiếp ngay ngày sau trang cuối của truyện một (trang cuối báo "Từ ngày mai Mai đọc một truyện mới"); bản lưu vẫn là `profile.serial.n` đếm trang của cả hai truyện (`STORIES`, `PAGES` = 28); hết 28 trang thì mục này không còn. **(04/12, lượt 95) truyện thứ ba** "Momo and the Moon Cakes" (Tết Trung thu, 14 trang, `STORY3`) đọc tiếp sau truyện hai; `PAGES` = 42, đủ 42 ngày; hết 42 trang thì mục này không còn. Thêm truyện: một mục nữa trong `STORIES`.

(ak) **Hội chợ chữ cuối tuần**: thứ Bảy và Chủ nhật (giờ của máy), EXP của việc học nhân 1,5: bong bóng chữ, rương, bài học của người giữ vùng, cổng mini game đúng hết, và mọi khoản trả qua `learnPay` (nhãn ở nhà, Find it!, khách, việc của Kit và Mai, trò chuyện đầu ngày, lá thư, trang truyện). Chữ rơi từ quái và EXP của quái, nhiệm vụ KHÔNG nhân. Game báo một lần khi vào chơi.

(al) **thanh máu và nhãn cấp của quái**: thanh máu chỉ hiện khi quái bị thương hoặc cách bé dưới 7 m; nhãn cấp hiện dưới 16 m (trùm luôn hiện); cả hai nhỏ hơn trước.

(am) ra khỏi nhà thì thanh công cụ của nhà ẩn ngay.

(an) **(lượt 93) bảng săn ba vùng đầu cũng có việc phải đọc**, đặt ở cuối danh sách: Làng việc thứ năm (tìm con quái được tả); Rừng việc thứ năm (mang về 3 đèn lồng) và thứ sáu (tìm con quái); Cảng việc thứ tư (mang về 3 lưỡi câu) và thứ năm (tìm con quái). Luật như ở vùng 4–12 (mục ad). Việc đầu tiên của mọi bảng vẫn là "hạ N con".

(ao) **vàng ở trần cấp** (sửa lỗi 16): ở cấp 70 vàng trả đủ; ở trần cấp của các vùng trước vàng vẫn còn một nửa rồi giảm dần theo từng phần thưởng, nhưng bộ đếm đặt lại mỗi ngày (trước đây giảm về 0 và không bao giờ hồi).

(ap) **bản lưu** (sửa lỗi 13): mỗi lần lưu có số thứ tự `seq`; khi mở game, nếu file trên máy (bản .exe) có số lớn hơn bản trong bộ nhớ trang thì lấy file.

(aq) **(lượt 93, sửa lỗi 27) cổng dịch chuyển**: đường VỀ một map đã qua (số map nhỏ hơn) luôn mở, không cần điều kiện; đường đi TỚI map sau vẫn cần đủ điều kiện như cũ.

(ar) **[HẾT HIỆU LỰC từ 12/12, xem (at), (au)]** **(lượt 93) chữ rơi có dạng thứ sáu: điền từ vào câu ví dụ** (`core/examples.js`): với từ có câu ví dụ (có đủ 12 Unit của cả bốn lớp 6, 7, 8, 9: lớp 6 và 8 có 540 câu tự viết, thêm Unit 4–12 ngày 04/12; lớp 7 và 9 có 490 câu, thêm ở lượt 97 ngày 04/12; từ viết hoa trên thẻ như Earth, UFO, Mars, Easter, Canada không có câu vì chữ hoa lộ đáp án; thẻ có dấu gạch chéo hay ngoặc như "road sign/ Traffic sign", "(the) Netherlands" và thẻ dài quá 18 chữ cái cũng không có câu), câu hỏi có thể là câu ví dụ bị khuyết một chỗ, bé chọn từ điền vào trong ba từ; hai từ sai luôn là từ CÓ câu ví dụ riêng của cùng Unit (các từ gần nghĩa như kind, club, field không có câu nên không bao giờ được đưa ra), nên chỉ một từ điền được. Unit chưa có câu ví dụ thì không có dạng này.

(as) **(04/12, lượt 95) hình của đòn thường và của quái** (bước 6.2): nhát chém J / F là vầng trăng màu theo hệ vũ khí (không hệ: màu thép), đạn của quái là quả cầu của hệ có đuôi, trúng bé thì nổ nhỏ, cú cắn để lại vết cào nhỏ của hệ quái, trùm bắn thì có vòng phép dưới chân. Luật đánh (tầm, sát thương, tốc độ đạn 7 m/giây, tầm 1,9 giây, bán kính trúng 0,75 m) KHÔNG đổi.

(at) **(12/12, lượt 113, anh chốt sau khi chơi) bãi quái chỉ để săn quái**: quái KHÔNG rơi chữ nữa (`core/progress.js WORD_DROPS = false`; các luật (ag), (ar) và phần "chữ rơi" của (b), (ah) HẾT hiệu lực; `core/drops.js` còn đó nhưng không ai gọi). Rương khoá chữ không còn nằm trong bãi quái: mọi rương cách mép bãi ít nhất 8 m, đặt cạnh đường (bản lưu giữ số thứ tự rương nên rương chỉ đổi chỗ, không bớt). Việc học vẫn ở: bong bóng chữ, rương, bài học của người giữ vùng, cổng Cú Mèo, bài thi mở map, khiên chữ của trùm, lá thư, truyện của Mai, phí mini game.

(au) **(12/12) cân bằng săn quái** (số ở `core/progress.js`, `core/rules.js`; bảng `docs/CAP_DO_QUAI_TRANG_BI.md`): quái trâu hơn (`hitsToKill` 5 + 0,4 × cấp, tối đa 16 đòn; trước 3 + 0,25 × cấp, tối đa 10) và cắn nhẹ hơn một chút (`MOB_BITES` 13); số quái cho một cấp: xem (ax) (con số 25, 50, 80, 115 / 150 / 110 của buổi sáng 12/12 là do em hiểu ngược ý anh, đã thay trong ngày); quái ra lại chậm hơn (thường 32 giây, tinh anh 60 giây; trước 20 / 45); mỗi con cho nhiều vàng hơn (`mobGold` 3,4 + 1,5 × cấp) và giá vũ khí, giáp tính bằng 9 và 11 con (trước 15 và 19), nên giá bằng vàng gần như cũ.

(av) **(12/12) quy tắc đặt cây, đá, đồ vật** (anh: "phải tư duy khi đặt, không đặt lung tung"): (1) bãi quái là bãi trống: không cây mọc ngẫu nhiên trong bãi ở cả 12 vùng (`core/regionkit.js` đọc `core/grounds.js ZONES`); (2) trong khuôn viên Làng không có cây mọc ngẫu nhiên, chỉ cây TRỒNG có lý do (`regions/village.js PLANTED`: cây mốc ở bãi cỏ bến thuyền và sân chợ, đôi anh đào ở lối vào Quảng trường, cây cạnh chuồng); (3) liễu chỉ đứng thành hàng sát bờ sông (cách mép nước 3,2 m, 13 m một cây, tránh cầu và bến thuyền); (4) cây rừng (sồi xanh, cây lá thu) ở ngoài hàng rào làng và bờ đông; (5) đá, bụi cây, bụi hoa không nằm trong bãi quái, trong sân làng hay dưới nước. Unit test `12/12, "phải tư duy khi đặt cây, đá"` giữ các điều này cho Làng.

(aw) **(12/12) sông Làng rộng gấp đôi** (`regions/village.js RIVER_HALF` 9,2 m; cầu dài 21 m; thác rộng theo), bờ đông dời ra 9,2 m (`EAST`).

(ax) **(12/12, anh chốt lần hai trong ngày) việc học và nhiệm vụ là đường lên cấp CHÍNH, săn quái là phụ** (anh: "muốn các cháu học tập qua làm nhiệm vụ để kiếm EXP lên cấp chứ không phải đánh quái lên cấp là chính; tăng lượng quái phải giết, giảm EXP của quái hơn nữa"). Số ở `core/progress.js`: (1) quái: mỗi con chỉ lấp một phần rất nhỏ của thanh EXP: cấp 1–4 cần 60, 130, 220, 320 con nếu bé không học gì (`KILLS_TABLE`), mỗi cấp sau thêm 14, trần 460 (`KILLS_CAP`), vùng 4–12 cần 400 con một cấp (`LAND_KILLS`); một giờ săn ở vùng 4–12 chỉ được khoảng một phần năm cấp. (2) nhiệm vụ chính trả đủ phần đã ghi (`QUEST_SHARE` 1, trước 0,25): ở Làng và Cảng mỗi nhiệm vụ là 1/5 tới 1/2 cấp; nhiệm vụ của Rừng và của chín vùng 4–12 ghi thẳng phần của thanh (`share` trong `core/quests.js`, `questExp`): gặp người giữ vùng 0,2 cấp, bảng săn 0,35, lá thư 0,35, ba buổi học 0,45: cộng 1,35 cấp mỗi vùng. (3) việc học trả gấp rưỡi (`LEARN`): từ mới 1,8 %, ôn 0,9 %, rương chữ 3 %, câu đúng của bài học hằng ngày 3 % (7 câu = 21 %), cổng mini game đúng hết 3 %; ba việc hằng ngày mỗi việc 5 % (`DAILY_SHARE`). (4) bảng săn: việc thường trả bằng 4 lần số quái phải hạ (`HUNT_PAY`), việc phải ĐỌC (🎒, 🔎) trả gấp 2,5 lần việc thường. (5) **chú Sam dạy bài học hằng ngày ở ba map đầu** (5 từ + 1 trang ngữ pháp, như người giữ vùng ở map 4–12; `main.js samLetter`); ở Làng từ khi cầu đã sửa. (6) lời nhiệm vụ "đánh quái để lên cấp" đổi thành "làm nhiệm vụ, học bài, mở rương chữ; săn quái để thêm". Ước tính của em (chưa đo trên bé thật): một bé làm đủ bài học, 5 rương, 6 từ mới và 3 việc hằng ngày được khoảng 0,6–0,8 cấp một ngày chưa cần hạ con quái nào. Bản lưu cũ: EXP trong thanh giữ nguyên con số (thanh dài hơn nên phần trăm nhỏ đi), không mất cấp.

(ay) **(12/12) chiêu diện rộng và tuyệt kỹ thu nhỏ còn khoảng 60 %** (anh: "độ rộng của skill aoe bé lại đi, to quá"): tầm trúng và hình vẽ cùng thu (`game/spells.js`, `game/vfxlib.js`, lời tả trong `core/skills.js`): Bão tuyết 6 → 3,6 m; Lôi bão 10 → 6 m; Mưa thiên thạch nổ 2,5 → 2 m; Vòi rồng hút 3,5 → 2,6 m; Hoả ngục 9 → 5,5 m; Độ không tuyệt đối 9 → 5,5 m; Mắt bão 8 → 5 m; Thiên lôi phán xét 14 → 8,5 m. Chiêu cận chiến và đánh đơn giữ nguyên.

(az) **(13/12, lượt 115, anh chốt: "làm đợt 1 trước") bài học hằng ngày có 9 câu, ba câu bé phải tự làm ra hoặc đọc cả câu** (`core/tasks.js`, `main.js wordLesson`): 5 từ (nhiều nhất 3 từ mới, còn lại là từ tới hạn ôn rồi từ đã gặp); từ mới hiện thẻ kèm **câu ví dụ** của nó (`core/examples.js`, từ cần học in đậm); mỗi từ hỏi một trong bốn dạng: nghĩa của từ, từ của nghĩa, nghe (khi bật giọng đọc), **điền từ vào câu ví dụ** (3 lựa chọn; chỉ với từ có câu); sau đó **một từ bé phải gõ lại** (ưu tiên từ bé đã biết từ trước; nghe rồi gõ khi bật giọng đọc, không thì nhìn nghĩa rồi gõ; chỉ so chữ cái, không tính dấu cách, gạch nối, chữ hoa; sai thì được thử lần hai với chữ cái đầu cho sẵn; EXP chỉ trả khi đúng ngay lần đầu, lần hai đúng thì từ vẫn được ghi là có gợi ý); rồi trang ngữ pháp: 2 câu chọn đáp án và **1 câu xếp các mảnh thành câu** (câu dài thì ghép sẵn thành nhiều nhất 8 mảnh; các mảnh không bao giờ hiện đúng thứ tự). Mỗi câu đúng trả 2,4 % một cấp (`LEARN.lesson`, trước 3 % × 7 câu): cả bài vẫn khoảng 21 % một cấp. Trong lúc gõ, mọi phím chữ là chữ (không mở bảng nào); có bàn phím trên màn hình cho máy đang bật bộ gõ tiếng Việt.

(ba) **(13/12) rương chữ và bài thi mở map dùng câu ví dụ**: rương khoá chữ hiện câu ví dụ có chỗ trống phía trên ổ khoá (từ có câu; mở khoá xong thì chỗ trống được điền); bài thi mở map có nhiều nhất 2 câu từ vựng ở dạng điền từ vào câu, 4 lựa chọn (`core/exam.js GAP_MAX`); điểm đạt vẫn 8/10.

(bb) **(13/12) trang "Tuần này của con" trong bảng Quản trị** (`core/weekly.js`, `ui/admin.js weekRows`): mỗi bé một nút; mở ra có 7 ngày gần nhất: phút chơi, phút tiếng Anh, số câu đã trả lời và tỉ lệ đúng, số bài học, số từ gõ và câu xếp (đúng/tổng), số từ đã gặp, từ vững (hộp 3 trở lên), từ mới trong tuần, từ tới hạn ôn, 10 từ sai nhiều nhất còn chưa vững, và 1–3 dòng "Nên làm". Nghĩa tiếng Việt của từ chỉ hiện khi bé cùng lớp với hồ sơ Quản trị (bộ từ đang nạp). Số câu mỗi ngày ghi ở `profile.week` (giữ 35 ngày); bản lưu cũ không có thì bắt đầu đếm từ hôm nay.

(bc) **(13/12) thanh chiêu và bản đồ nhỏ gọn lại**: ô chiêu chỉ hiện khi đã có chiêu, hoặc đứng trước ô có chiêu, hoặc là MỘT ô trống kế tiếp khi bé có chiêu chưa gắn; ô bình thuốc cũng vậy; thanh mana chỉ hiện khi bé đã học một chiêu. Bản đồ nhỏ: tên không đè nhau (ưu tiên bãi quái đúng cấp của bé, rồi bãi lệch 2 cấp, rồi địa danh gần); chỉ dấu của VIỆC ĐANG LÀM (★ ! ? ♛ ✉ 🏁 🦉) mới bám mép khi ở ngoài tầm; bong bóng chữ là chấm nhỏ.

(bd) **(13/12, anh chốt) hai điều KHÔNG làm**: không thêm dòng "Unit đang học ở trường" (học tuần tự theo map và Unit: Map N = Unit N); hết việc học trong ngày thì dừng ở đó, không có bài học thêm trả một nửa.

(be) **(14/12, lượt 118, anh chốt "làm hết đi" năm đề xuất V1–V5 của `docs/NGHIEN_CUU_AERFALL.md`, "ko lo card đồ hoạ")** chiêu và đòn trúng: (V1) ở mức đồ hoạ Vừa và Cao, hiệu ứng chiêu vẽ ở lượt riêng sau thế giới và đọc độ sâu của nó (`render/post.js split`, `render/fxsoft.js`): thân hiệu ứng mờ dần trong 0,22 m sát mặt đất thay vì bị cắt thẳng; dấu phẳng trên đất (vòng phép, vết nứt) hiện cả phần chìm dưới 0,8 m nên ôm theo dốc, phần sau đồi vẫn bị che. (V2) sóng khúc xạ màn hình (kèm tách màu và viền sáng nhẹ) khi đòn chí mạng trúng (cỡ 0,9) và ở đỉnh mỗi tuyệt kỹ (1,3–2,0); bật "Giảm chớp và rung" thì sóng của tuyệt kỹ còn một nửa. (V3) đòn trúng có tiếng ĐÚNG LÚC trúng (`audio.js hit_<hệ>`, thêm lớp trầm `hit_heavy` cho chí mạng và tuyệt kỹ; nhiều nhất một tiếng mỗi 70 ms; đòn nhẹ như cháy, bão tuyết không kêu); nhát chém thường không còn phát tiếng "đúng" (`correct`) khi trúng. (V4) mỗi tuyệt kỹ có đoạn cận cảnh 1,5 giây trước khi nổ: hai dải đen, máy quay xoay ra trước mặt bé, tên chiêu tiếng Anh chữ lớn (đọc to) và nghĩa tiếng Việt, quái đứng yên; mana và thời gian hồi trả lúc bấm; không diễn khi đang nói chuyện hay mở bảng; máy quay vẫn xoay khi bật "Giảm chớp và rung" (xoay chậm, không chớp, không rung). (V5) hậu kỳ nén phần quá sáng mềm, giữ màu (ngưỡng 0,9, trần 1,75): chiêu trên tuyết, cát không còn cháy trắng. Mức Thấp (không hậu kỳ) không có V1, V2, V5.

(bf) **(13/12, lượt 119, Gói 1 mục A2) nghe cả câu**: khi bật giọng đọc, từ thứ ba của bài học hằng ngày (nếu có câu ví dụ) được hỏi bằng tai: máy đọc CẢ CÂU (không hiện chữ), bé chọn từ có trong câu (3 lựa chọn); bấm 🔊 để nghe lại câu. Tắt giọng đọc thì không có dạng này. Câu hỏi nghe (nghe từ, nghe cả câu, nhãn đồ trong nhà) đọc đúng thứ cần nghe chứ không đọc câu hỏi: trang có trường `say` (`ui/ui.js`), trước đây câu hỏi được đọc đè lên từ nên bé không nghe được từ.

(bg) **(13/12, lượt 119, Gói 1 mục A3) xếp câu ở cổng Cú Mèo và khiên trùm**: câu ngữ pháp CUỐI của một cổng Cú Mèo có từ hai câu ngữ pháp trở lên là câu xếp mảnh (đúng thì tính như câu chọn); ở vùng 4–12, cứ hai khiên ngữ pháp của trùm thì có một khiên xếp câu. Lớp 6 Unit 1 và Unit 12 nay có 20 câu ngữ pháp như các Unit khác (thêm 10 câu mỗi Unit trong `core/grammar_extra.js`; khung ngữ pháp hai Unit này vẫn chờ giáo viên xem).

(bh) **(13/12, lượt 119, Gói 1 mục D3, E1) màu mái nhà và nhãn quái**: mọi nhà dựng bằng Blender (`bld_*.glb`) dịu màu: điểm ảnh rực (mái đỏ, mái xanh) mất khoảng 20 % độ rực và một chút độ sáng, tường nhạt, gỗ, đá giữ nguyên (`world/common.js soften`); đo trong ảnh: mái Hội trường từ độ rực 0,68 xuống 0,57. Nhãn cấp trên đầu quái và biển tên bãi quái to hơn khoảng 30 %.

(bi) **(13/12, lượt 119, Gói 1 mục D4) tán cây nhường máy quay rộng hơn**: lá và cành nằm trong 70 % quãng đường từ máy quay tới bé không được vẽ (trước đây chỉ 3,2 m quanh máy quay); áp cho cây thường, cây cổ thụ và nấm khổng lồ ở Rừng, cây hoa anh đào hồng ở Rừng, sạp chợ ở Làng. Máy quay vẫn KHÔNG né tán cây (anh góp ý 17/11: né cây làm chóng mặt).

(bj) **(13/12, lượt 119, Gói 1 mục C5) mở rộng luật (av): ngoài đồng thì thành cụm**: Làng có 9 lùm cây trên các khoảng cỏ trống nhất (5 lùm ở phía Đồng Hoang bên kia sông, 4 lùm ở phía tây, nam), mỗi lùm một cụm đá thấp hoặc một khúc gỗ đổ ở giữa (vật cản), 4–5 bụi cây quanh và dương xỉ, hoa dại dưới chân (`core/regions/village.js THICKETS`, `world/plants.js`); không lùm nào trên lối đi, sân nhà, bãi quái. Nhà ở Cảng và Rừng đứng cách đường dưới 14 m thì quay mặt ra con đường gần nhất (`core/regions/outer.js roadYaw`); nhà vành ngoài không còn lệch ngẫu nhiên ±10°.
