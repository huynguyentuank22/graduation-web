# Đối chiếu workbook nguồn

## Cập nhật bản ver2.0 đã duyệt

Nguồn hiện hành `outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver2.0.xlsm`, SHA-256 `f8757a22f8381c37d801543ea5a79f5c8dab173a04a770b11f957d9e2de56497`. Đã import các sửa copy, đồng bộ grad_news playful cả ba sheet, giữ nghĩa xưng hô senior và làm mới hai bảng snapshot. Importer hỗ trợ shared reference dịch cả cột lẫn dòng của lần lưu Excel mới. 41 test pass; verifier đối chiếu 312 node/sáu graph; build Huy và Lina pass. Chưa push/deploy. Phần dưới là kiểm kê lịch sử của bản trước.

> Bản khảo sát lịch sử bên dưới có trước các lệnh sửa workbook. Hiện chủ thiệp đã giao đồng bộ workbook: ba sheet senior/friend/junior có lời chào theo tên, các vai option đã sửa và I22 có nội dung lịch riêng Huy/Lina. `Tat ca node`/`Duong noi` đã được làm mới làm snapshot review sáu graph; không còn là snapshot cũ, nhưng vẫn không làm nguồn import. Kiểm tra độ khớp bằng `python -B -X utf8 scripts/verify-dialogue-workbook.py`; chạy sync rồi import lại khi event/copy thay đổi.

Ngày đọc: 15/11/2026. Chỉ đọc dữ liệu OOXML; không chạy VBA, không lưu lại workbook.

- Nguồn: `outputs/dialogue-tree-v2/cay-hoi-thoai-v2.xlsm`.
- SHA-256 lúc đọc: `ac004b6393ca196397d1c9a9661cc5893fe4f8c74cc53826e2c98580dc2d02b8`.
- Sheet nguồn mới: `senior`, `friend`, `junior`, `Xưng hô` (đúng dấu/hoa thường như workbook).
- Sheet ngừng dùng làm copy: `Cay hoi thoai`; `Tat ca node`, `Duong noi` là snapshot cũ.
- Workbook nằm trong `outputs/` bị Git ignore. Lần import sau phải đọc lại checksum; không xem kiểm kê này là dữ liệu vĩnh viễn.

## Người nhận

Vùng có dữ liệu: `Xưng hô!A8:K129`. Đây là 122 dòng có profile và mã, không phải cam kết số người cố định cho importer.

| Profile | senior | friend | junior | Tổng |
|---|---|---|---|---|
| Lina | 13 | 27 | 24 | 64 |
| Huy | 14 | 19 | 25 | 58 |
| Tổng | 27 | 46 | 49 | 122 |

- Không trùng cặp profile/mã; mã hiện tại đúng dạng chữ thường/số/gạch ngang sau trim.
- Các dòng có mã đều điền đủ C–H. D79/G79 và D89/G89 có khoảng trắng cuối cần trim; không sửa workbook trong đợt này.
- A2 còn hướng dẫn dòng 8–13 là mẫu, trong khi dữ liệu đã được thay. Import không được bắt đầu cứng từ dòng 15.
- A5 nói nhóm cũ; cột H thực tế dùng tên nhóm mới.
- Có người nhận thầy trong nhóm senior và mẹ trong nhóm friend: phân nhóm theo H, không suy diễn lại.

Không sao chép tên/mã thật vào tài liệu này. Nguồn cá nhân vẫn nằm trong workbook người dùng cung cấp.

## Ba sheet hội thoại

Mỗi sheet có 46 dòng có nội dung trong bản đọc này; các dòng đã format trống không phải node. Mỗi sheet có 33 ID phản hồi duy nhất ở cột E, gồm cả `confirm_yes/maybe/no`. Không suy ra tổng số node runtime từ số này vì A/I còn chứa node và đoạn hội tụ.

| Vị trí | Vai trò |
|---|---|
| A8, A22, A36 | Node hỏi của ba cảnh trước thiệp, kèm ID/mood và text |
| D8:D18, E8:G18 | Option, intent, ID/text/mood phản hồi cảnh chào hỏi |
| D22:D32, E22:G32 | Option, intent, ID/text/mood phản hồi cảnh tốt nghiệp |
| D36:D46, E36:G46 | Option, intent, ID/text/mood phản hồi cảnh mời |
| I8, I22, I36 | Hội tụ, ngoại lệ next và các câu nối; phải phân tích nội dung, không đọc vị trí sheet như thứ tự UI |
| A49 | Mở phong thư; giữ cơ chế reveal/story của V3 |
| A54, D54:G56 | Câu xác nhận sau thiệp và ba nhánh cố định |
| I54 | Chuỗi giới thiệu icon, giữ xe và lời kết, hiện đang gộp trong một ô |

Những range trên dùng để định vị bản nguồn hiện tại, không phải hằng số giới hạn importer. Thêm/bớt node hoặc thay bố cục phải được phát hiện qua ID/header hoặc báo schema thay đổi.

## Sai khác cần ghi nhận khi chuẩn hóa

1. `junior!D54:D56`: chủ ngữ người nhận đang là `<anh/chị>`; đề xuất canonical token `recipient.self` (giá trị thường là em). `junior!D8` vẫn cần cả recipient.self và recipient.addressSender ở đúng vai.
2. `senior!I54`: `<em>`/`<Em>` là tự xưng người mời; có dấu nháy bao quanh cả đoạn. Loại annotation/dấu bao ngoài khi chuyển graph và ghi lại phép xử lý.
3. Mood `warm` ở annotation A/I và G một số reply chưa có portrait cùng tên; `senior!G54` là `excited`. Theo yêu cầu chủ thiệp: warm → neutral, excited → happy; dùng assets hiện có cho cả hai profile.
4. `friend!G56` và `junior!G56` là thoughtful; `senior!G56` là empathetic. Không đồng nhất cả ba bằng mood của graph V3 cũ.
5. Nội dung End nói Home/Thư/List; giữ ba chức năng tương ứng toolbar hiện hành, không khôi phục nút Bỏ qua hoặc thêm nút chữ thứ tư.
6. Không coi toàn bộ `<...>` là biến xưng hô: `<warm>`, `<neutral>`, `<happy>` là mood annotation. Các token cùng chữ có thể khác vai giữa D và F/I.

## Kết quả của đợt này

Đã đọc source, kiểm kê cấu trúc và ghi đề xuất; chưa import, chưa đánh dấu copy/runtime đạt nghiệm thu. Workbook và JSON hiện hành được giữ nguyên.

## Workbook ver3.0 (16/11/2026)

- Four post-invitation questions: confirm_question_yes/maybe/no/default. Listed invite_* IDs are positive applicability conditions, as approved; the source prefix is not displayed.
- Shared yes/maybe/no choices lead through toolbar guidance to end_yes/maybe/no according to the final answer. Remove obsolete intro/thanks nodes to avoid duplicate questions/endings.
- Keep canonical post_rsvp_question and experience_complete IDs for tracking. Conditional text/moods live in graph variants/whenVisited, never UI copy branches.
- Checkpoints retain only routing IDs needed to restore variants after reload. A new contentRevision invalidates old graph checkpoints; no names or typed content are saved.
- Existing assets only: warm -> neutral, excited -> happy; em/<em> has no semantic change. grad_news stays playful in all three sheets.
- Import senior/junior/friend only. Review snapshots Tat ca node/Duong noi are stale. No workbook writes or registry changes.
