# Nghiên cứu: thế giới mở cho khoảng chục bé, nhiều hoạt động kiểu Roblox (02/12, lượt 92)

> **Quyết định của anh 02/12 sau khi đọc: "tạm thời bỏ qua việc phát triển thêm như roblox".** Bản này giữ lại làm tài liệu; không mốc nào được làm.

Anh hỏi: "nếu muốn phát triển theo kiểu thế giới mở để khoảng chục bé vào chơi, có nhiều hoạt động giống kiểu Roblox thì như thế nào". Đây là bản nghiên cứu, CHƯA làm gì trong mã. Số liệu về Cloudflare lấy từ lần tra ngày 27/11 (`docs/NGHIEN_CUU_CHOI_ONLINE.md`); trước khi làm thật phải tra lại vì hạn mức có thể đổi.

## 1. Trả lời ngắn

- **Làm được, và không phải làm lại game.** Nền đã có: máy chủ phòng trên Cloudflare (mã phòng 6 ký tự, hiện tối đa 8 bạn), các bé thấy nhau đi lại trong cùng vùng, 18 câu nói có sẵn. Chục bé chỉ là mở rộng phần này.
- **Cái làm nên cảm giác "Roblox" không phải bản đồ rộng** (game đã có 12 vùng). Nó là bốn thứ: (a) lúc nào cũng thấy bạn, (b) nhiều trò ngắn 3–10 phút chơi CÙNG nhau, (c) có thứ để khoe (nhà, quần áo, thú cưng), (d) trẻ tự tạo ra thứ gì đó cho bạn chơi. Game mới có (a) ở mức đầu; (b), (c), (d) chưa có.
- **Không nên nhắm tới Roblox thật**: ở đó hàng trăm người lạ một máy chủ, gõ chữ tự do, ai cũng đăng trò lên được. Ba thứ ấy chính là ba thứ kéo theo giấy phép, kiểm duyệt và rủi ro cho trẻ (quyết định 21 của anh: chỉ dùng nội bộ). "Chục bé quen nhau, vào bằng mã phòng" thì vẫn là nội bộ.
- **Công**: khoảng 12–18 lượt làm việc cho bốn mốc đầu (mục 5), làm xong mốc nào chơi được mốc đó. Phần "bé tự xây" là đắt nhất, để cuối.
- **Việc phải làm trước mọi thứ**: anh đưa máy chủ phòng lên Cloudflare (6 bước trong `docs/HUONG_DAN_CHOI_CHUNG.md`) và cho hai bé thử trên hai máy thật. Tới nay phần chơi chung CHƯA từng chạy qua Internet thật; em mới thử với máy chủ chạy tại chỗ.

## 2. Hiện có gì, thiếu gì

| | Hiện có | Thiếu để thành "thế giới chung" |
|---|---|---|
| Gặp nhau | Thấy nhân vật của bạn trong cùng vùng (thân hình, tóc, quần áo), bảng tên và cấp, chấm trên bản đồ nhỏ | Vũ khí, phụ kiện, thú cưng của bạn chưa hiện; trong nhà riêng thì không thấy nhau; phòng mới 8 bạn |
| Nói chuyện | 18 câu tiếng Anh có sẵn | Biểu cảm (vẫy, nhảy, vỗ tay); thêm câu theo hoạt động ("Ready?", "Your turn!") |
| Chơi cùng | Chưa có | Mọi trò chơi chung: thi mini game, trốn tìm, đuổi bắt, đánh trùm chung |
| Khoe, tặng | Chưa có | Thăm nhà bạn, tặng quà, bảng xếp hạng nhỏ của nhóm |
| Tự tạo | Nhà riêng trang trí được (chỉ mình bé thấy) | Chỗ xây ngoài trời mà bạn vào được; tự đặt đường đua, câu đố cho bạn |
| Thế giới | 12 vùng, mỗi bé một bản riêng (quái, nhiệm vụ, vàng riêng từng máy) | Một nơi tụ họp chung; vài thứ dùng chung thật (trùm, kho báu) |

## 3. Các hoạt động nên có (theo thứ tự "vui nhiều, công ít")

Mỗi hoạt động đều gắn tiếng Anh, giữ tỉ lệ học khoảng 30 % như game đang có.

1. **Quảng trường chung**: một nơi mọi bé trong phòng tự được đưa tới khi bấm "Về quảng trường" (dùng Làng, hoặc một vùng nhỏ mới). Có bảng "Hôm nay chơi gì", các cổng vào trò. Đây là cái sân của cả nhóm.
2. **Đấu từ vựng** (2–10 bé): cùng một câu hỏi hiện trên mọi máy, ai trả lời đúng và nhanh được điểm; 10 câu một ván. Dùng lại bộ câu hỏi đã có (nghĩa, từ, nghe, ngữ pháp). Công ít nhất, học nhiều nhất.
3. **Thi mini game cùng lúc**: đua xe, Snow Slide, Bazaar, Xếp hình: mọi bé chơi cùng một màn (cùng hạt giống), thấy điểm của nhau chạy theo thời gian thật. Trò đã có sẵn, chỉ thêm phần "cùng ván".
4. **Trốn tìm và đuổi bắt** trong một vùng: một bé đếm, các bé khác trốn; hoặc "Word Tag": bé bị bắt phải trả lời một từ mới được chạy tiếp. Chỉ cần vị trí của nhau, thứ game đã gửi sẵn.
5. **Săn chữ theo đội**: máy chủ rải 20 chữ trong vùng (ai cũng thấy cùng chỗ), hai đội thi nhặt và ghép thành câu đúng.
6. **Thăm nhà, tặng quà**: sang nhà bạn, chơi Find it! trong nhà bạn, mỗi ngày tặng một món.
7. **Phòng trùm chung**: 2–4 bé cùng đánh một con trùm; khiên chữ của trùm hỏi cả nhóm, đủ số bé trả lời đúng thì khiên vỡ.
8. **Đảo của nhóm (bé tự xây)**: một mảnh đất chung, các bé đặt đồ, khối, đường đua, bảng câu đố tự soạn từ các thẻ từ đã học. Phần "Roblox" nhất và đắt nhất.

Không nên làm: gõ chữ tự do, gọi thoại, danh sách phòng công khai, ghép với người lạ, chợ mua bán giữa người chơi bằng tiền thật.

## 4. Kỹ thuật: đổi gì so với bây giờ

- **Máy chủ phòng** (`server/room.js`, Cloudflare Durable Object): hiện chỉ CHUYỂN tin giữa các máy và lọc tin (`core/net.js cleanMsg`). Trò chơi chung cần máy chủ GIỮ một ít trạng thái: ván đang chơi (hạt giống, câu hỏi hiện tại, điểm, đồng hồ), máu của trùm chung, đồ trên đảo chung. Vẫn là một file nhỏ, không cần máy chủ riêng hay cơ sở dữ liệu ngoài (Durable Object có sẵn chỗ lưu).
- **Số bé trong phòng**: nâng 8 lên 12 là đổi một con số, nhưng phải tính tải. Hiện mỗi bé gửi vị trí nhiều nhất khoảng 6 lần mỗi giây khi đang chạy. 10 bé cùng chạy là khoảng 60 tin mỗi giây lên máy chủ. Theo cách tính em ghi ngày 27/11 (20 tin = 1 yêu cầu, gói miễn phí 100.000 yêu cầu mỗi ngày), 10 bé chạy liên tục dùng khoảng 10.800 yêu cầu mỗi giờ, tức gói miễn phí đủ khoảng 9 giờ-phòng mỗi ngày. Hai cách nới: gửi thưa hơn (4 lần mỗi giây, máy nhận tự làm mượt: đã có hàm `glide`) hoặc trả gói 5 đô la mỗi tháng. **Con số này phải tra lại trước khi làm.**
- **Máy của các bé**: thêm 10 nhân vật vào cảnh là thêm vài trăm nghìn tam giác; Làng hiện đã 2,7 triệu ở mức Vừa. Cần số đo F3 trên máy thật (việc 1 mục E của báo cáo 30/11, anh chưa gửi) và một bản nhân vật nhẹ cho bạn ở xa.
- **Bản lưu**: vẫn ở máy từng bé, như bây giờ. Không cần tài khoản, mật khẩu, email. Nếu sau này muốn "đổi máy vẫn chơi tiếp" thì mới phải lưu trên máy chủ, và lúc đó mới đụng tới dữ liệu cá nhân của trẻ: em khuyên chưa làm.
- **Gian lận**: nhóm quen biết nên không cần chống gian lận nặng; máy chủ chỉ chặn số vô lý (điểm âm, chạy nhanh hơn mức cho phép).
- **Thử nghiệm**: mỗi trò chung phải thử bằng ít nhất 2–3 máy thật. Em tự thử được luật trên máy chủ chạy tại chỗ (nhiều trang trình duyệt), nhưng độ trễ và tường lửa thì chỉ anh và các bé thử được.

## 5. Lộ trình đề xuất (làm xong mốc nào chơi được mốc đó)

| Mốc | Có gì | Công ước lượng | Cần anh |
|---|---|---|---|
| 0 | Máy chủ phòng chạy thật, hai bé gặp nhau qua Internet | 0 lượt của em | 6 bước Cloudflare; hai máy thử |
| 1 | Phòng 12 bạn; quảng trường chung; hiện vũ khí, phụ kiện, thú cưng của bạn; biểu cảm; thêm câu nói theo hoạt động | 2 lượt | thử 2 máy |
| 2 | Khung "ván chung" trên máy chủ + Đấu từ vựng + thi đua xe | 3 lượt | thử 2–3 máy |
| 3 | Thêm 3–4 trò: trốn tìm, Word Tag, săn chữ theo đội, thi Xếp hình | 3–4 lượt | thử với nhóm bạn |
| 4 | Thăm nhà, tặng quà, bảng xếp hạng nhỏ của nhóm | 1–2 lượt | |
| 5 | Phòng trùm chung | 3–5 lượt | thử nhiều máy; rủi ro lỗi cao nhất |
| 6 | Đảo của nhóm: bé tự xây, tự đặt câu đố | 5 lượt trở lên | quyết định mức tự do cho bé |

Em đề nghị dừng lại đánh giá sau mốc 2: lúc đó đã có "cả nhóm cùng chơi một trò", đủ để biết các bé có thích chơi chung không trước khi đầu tư các mốc sau.

## 6. Phương án khác và vì sao em không chọn

- **Làm một trò trong Roblox thật** (Roblox Studio): có sẵn mạng, bạn bè, máy chủ. Nhưng phải làm lại từ đầu bằng công cụ khác, không dùng được mã và nội dung đã có, và các bé sẽ ở trong một nền tảng có người lạ, có gõ chữ, có mua bán: ngược với quy tắc "game không đưa trẻ ra Internet". Em cũng không chắc về tình trạng và điều khoản của Roblox ở Việt Nam hiện nay, anh cần tự kiểm nếu cân nhắc.
- **Chuyển sang một engine có sẵn phần mạng** (Godot, Unity kèm máy chủ thuê): làm lại toàn bộ game, thêm tiền máy chủ hằng tháng; không đáng với chục bé.
- **Mạng trong nhà**: chỉ dùng được khi các bé ở cùng wifi; anh đã chọn Cloudflare từ 27/11.

## 7. An toàn và pháp lý (giữ đúng quyết định 21)

- Vẫn chỉ vào bằng mã phòng; không có danh sách phòng, không ghép ngẫu nhiên.
- Vẫn không gõ chữ tự do. Có thể mở rộng thành "ghép câu từ thẻ từ đã học" (bé xếp các thẻ thành câu rồi gửi): vừa nói được nhiều hơn, vừa là luyện tiếng Anh, mà không ai gõ được thứ ngoài từ điển của game.
- Bố mẹ bật, tắt chơi chung trên từng máy (đã có); nên thêm "chìa khoá gia đình" để chỉ bản game của nhóm mình nối được vào máy chủ, vì kho mã là công khai.
- Nếu một ngày anh muốn mở cho người lạ, có tài khoản, có gõ chữ: lúc đó nó thành dịch vụ trò chơi trực tuyến, phải xem lại giấy phép, bảo vệ dữ liệu trẻ em và kiểm duyệt nội dung. Em khuyên không đi hướng này.

## 8. Điều em chưa biết và không kiểm được từ đây

- Chơi chung qua Internet thật chưa từng được thử (độ trễ, tường lửa Windows, wifi nhà các bé).
- Hạn mức và giá Cloudflare hôm nay (số ở mục 4 là của ngày 27/11).
- Máy của các bé khác (bạn của hai con) mạnh yếu thế nào.
- Các bé có thật sự thích chơi chung trong game này không: chỉ biết sau mốc 1–2.

## 9. Năm câu cần anh trả lời nếu muốn làm

1. "Chục bé" là bạn quen của hai con (vào bằng mã phòng), đúng không? Có bé nào chơi trên máy yếu hoặc máy tính bảng không?
2. Thường mấy bé chơi CÙNG LÚC: 3–4 hay cả 10?
3. Trong 8 hoạt động ở mục 3, anh và hai bé muốn ba cái nào trước?
4. Nếu vượt hạn mức miễn phí, anh có chấp nhận khoảng 5 đô la mỗi tháng không, hay em phải giữ trong mức miễn phí?
5. Có muốn phần "bé tự xây" (mốc 6) không, hay chỉ cần các trò chơi chung?
