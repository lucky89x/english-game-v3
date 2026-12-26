# Tiến độ của bé: lưu ở đâu, cập nhật game có mất không, lấy lại khi có sự cố (27/11, lượt 73)

## Lưu ở đâu

Bản cài trên Windows (.exe) ghi tiến độ của mọi bé trên máy đó vào thư mục **`Documents\EnglishQuest`** của tài khoản Windows đang dùng:

| File | Là gì |
|---|---|
| `store.json` | bản lưu mới nhất (ghi lại mỗi lần game lưu) |
| `backups\store-<năm>-<tháng>-<ngày>.json` | bản sao của từng ngày có chơi; giữ 14 ngày gần nhất. Bản cũ hơn 60 ngày và bản có ngày sau hôm nay (đồng hồ máy có lúc sai) được đếm riêng, mỗi loại nhiều nhất 14 bản, để chúng không đẩy mất các bản gần đây |
| `backups\store-before-….json` | bản lưu ngay trước mỗi lần anh bấm khôi phục; giữ 10 bản gần nhất |
| `backups\store-rescue-….json` | bản cứu hộ game tự cất khi bản lưu sắp bị ghi đè bằng một bản trống, hoặc khi `store.json` hỏng không đọc được; giữ 10 bản |

Thư mục này nằm ngoài thư mục cài game.

## Cập nhật game

Tải file cài mới rồi cài đè lên bản cũ. Bộ cài không đụng tới `Documents\EnglishQuest`, nên tiến độ của bé còn nguyên.

Đã kiểm (27/11): một bản lưu do bản game ngày 25/11 ghi ra được nạp vào bản mới nhất, cấp, vàng, EXP, từ đã học, nhiệm vụ đều y nguyên. Bản lưu đó nay nằm trong bộ kiểm thử tự động, nên bản cập nhật nào làm hỏng dữ liệu cũ sẽ bị chặn trước khi tới tay anh. Chưa kiểm được: thao tác cài đè trên một máy Windows thật (lần cập nhật đầu tiên, anh mở game xem tên bé còn trong danh sách rồi hãy cho bé chơi).

Ba điều không nên làm:

1. Không xoá thư mục `Documents\EnglishQuest`.
2. Không cài một bản CŨ đè lên bản mới: bản cũ từ chối đọc bản lưu do bản mới hơn ghi.
3. Không cho hai bé chơi cùng một tên người chơi.

## Chơi trên hai máy (OneDrive) hoặc hai cửa sổ trình duyệt

Nếu Windows cho OneDrive giữ thư mục Documents thì hai máy cùng tài khoản dùng chung một `store.json`. Từ lượt 163 (26/12), game không để bản lưu này đè mất bản kia nữa:

- Bé có ở máy nào cũng còn: danh sách người chơi là của cả hai máy gộp lại.
- Hai bé chơi cùng lúc trên hai máy, hoặc trên hai cửa sổ trình duyệt: không cần làm gì, bé nào giữ phần của bé đó.
- Một bé chơi tối nay ở máy này, tối mai ở máy kia: game tự lấy bản mới hơn. Nên đợi OneDrive báo đồng bộ xong rồi mới mở game ở máy thứ hai.
- Cùng một bé chơi ở hai nơi khi chưa đồng bộ: game dùng bản cấp cao hơn, cất bản còn lại và báo ở màn hình chọn người chơi. Muốn đổi sang bản kia thì bấm **↩ Lấy lại hồ sơ đã thay** trên đúng máy đã hiện lời báo. Danh sách này nằm riêng trên từng máy, giữ 5 bản.
- OneDrive đặt lại một `store.json` cũ hơn trong lúc game đang chạy: game nhận ra và giữ phần chơi mới, không lấy bản cũ.
- Một bé đang mở ở cửa sổ này mà được chơi ở cửa sổ khác: cửa sổ này dừng lại và ghi rõ lý do. Đóng cửa sổ kia rồi bấm **Chơi tiếp ở đây**.
- Bé đã xoá trong bảng Quản trị thì không hiện lại từ máy kia. Nếu máy kia có phần chơi mới hơn lúc xoá, phần đó được cất vào danh sách nói trên.

Cả hai máy phải cài bản game mới. Máy còn cài bản cũ vẫn ghi đè như trước, và có thể làm một bé đã xoá hiện lại. Phần OneDrive mới kiểm bằng bài thử tự động, chưa thử trên hai máy Windows thật.

## Lấy lại tiến độ của một bé (nút Khôi phục bản sao lưu)

Dùng khi một bé lỡ bị xoá, bị bạn chơi hộ làm hỏng, hoặc anh muốn đưa bé về một ngày trước.

1. Vào game bằng tài khoản **Quản trị**, bấm **F2** (bảng 🛠 Admin).
2. Tìm mục **💾 Khôi phục bản sao lưu**. Mỗi nút là một ngày có bản sao. Nút ghi "sau hôm nay" là bản ghi lúc đồng hồ máy chạy sai: nên chọn các ngày thật ở phía sau.
3. Bấm một ngày: bảng hiện từng bé có trong bản sao đó (cấp, vàng, số từ đã học) và tình trạng của bé đó trong game hiện nay để anh so.
4. Bấm **Khôi phục <tên bé>**, rồi bấm lần nữa để xác nhận.

Chỉ bé được chọn quay về ngày đó; các bé khác và tài khoản Quản trị giữ nguyên. Trước khi thay, game cất bản lưu hiện tại thành một nút "Trước lần khôi phục …" trong cùng danh sách, nên bấm nhầm vẫn quay lại được.

Bản chạy trong trình duyệt không có các bản sao theo ngày (mục này chỉ hiện dòng giải thích).

## Đổi lớp của một bé (lên lớp mới, hoặc chọn nhầm lúc đầu)

1. Vào game bằng tài khoản **Quản trị**, bấm **F2**. Trang mở ra ở thẻ **Con học thế nào**.
2. Bấm tên bé ở mục **📅 Tuần này của con**.
3. Trong khung của bé, bấm **Đổi lớp…**, chọn lớp mới, đọc câu hỏi rồi bấm **Đổi sang lớp …**. Bấm **Không, giữ lớp …** thì không có gì thay đổi.

Chỉ lớp của bé đó thay đổi. Cấp, nhà, đồ, vàng, nhiệm vụ và các bé khác giữ nguyên. Từ mới, câu hỏi và ngữ pháp từ lúc đó là của lớp mới, bắt đầu ở Unit của vùng bé đang chơi (Map 5 thì Unit 5). Từ của lớp cũ được cất nguyên; đổi về lớp cũ là game hỏi lại các từ đó. Lớp 7 và lớp 9 trong game có ít từ hơn lớp 6 và lớp 8. Lá thư, bài đọc và chuyện riêng của vùng mà bé đã làm xong thì không mở lại cho lớp mới.

Hàng nút "Lớp của tài khoản Quản trị (để thử)" ở thẻ **Công cụ thử** không đổi lớp của bé nào.

## Chuyển bé sang máy khác

- Một bé: trong game bấm ⚙, bấm **Xuất hồ sơ** để lấy file `english-quest-<tên>.json`; ở máy mới, tại màn hình chọn người chơi, bấm **Nhập hồ sơ (JSON)** và chọn file đó.
- Cả máy: chép nguyên thư mục `Documents\EnglishQuest` sang đúng chỗ đó ở máy mới TRƯỚC khi mở game lần đầu.
