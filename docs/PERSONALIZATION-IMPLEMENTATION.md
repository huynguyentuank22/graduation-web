# Kế hoạch hội thoại theo người nhận

Trạng thái: **đã triển khai local theo lệnh bắt đầu triển khai ngày 15/11/2026**. Không sửa workbook, chưa push/deploy. Kết quả và giới hạn tại [phase 20](phase-20-personalized-links-qa/RESULTS.md). Phạm vi này thay thế đề xuất tone `friends/seniors/teachers` trong phase 16 và SPEC-v3 §3.5. Các hành vi V3 vẫn giữ: không Bỏ qua, toolbar ba icon, Home replay, thiệp story/quickView, parking, lựa chọn local.

## Nguồn và quyết định

Workbook nguồn: `outputs/dialogue-tree-v2/cay-hoi-thoai-v2.xlsm`. Đối chiếu cấu trúc, ô và các điểm cần rà tại [WORKBOOK-REVIEW.md](phase-18-recipient-dialogue-data/WORKBOOK-REVIEW.md).

| Trường hợp | Kịch bản | Xưng hô |
|---|---|---|
| Có một mã `?to=` hợp lệ, tồn tại trong profile | Sheet `senior`, `junior` hoặc `friend` theo cột H sheet `Xưng hô` | Cột C–G của đúng dòng |
| Không có `?to=` | Sheet `friend` | Mặc định: người mời `tui`, gọi khách `bạn`; khách `tui`, gọi người mời `bạn`; không chèn tên riêng |
| Mã rỗng, sai cú pháp, không tồn tại trong profile hoặc có nhiều tham số `to` | Đề xuất fallback `friend`, cùng xưng hô mặc định | Không lấy tên/đại từ tùy ý từ URL; không mượn dòng của profile khác |

Không dùng sheet `Cay hoi thoai` làm default hoặc nguồn fallback nữa. `Tat ca node` và `Duong noi` là snapshot cũ, không lấn át ba sheet đã được chỉ định. `friend` là tên nhóm thống nhất, không đổi thành `friends`. `senior` có thể chứa người nhận gọi là thầy; không tự tạo nhóm `teachers`. Có dòng `friend` xưng con/mẹ: giữ phân nhóm do chủ thiệp nhập, không suy ra nhóm từ tuổi, tên hoặc đại từ.

Ba kịch bản có lời thoại, option và phản hồi tự nhập riêng. Chỉ thay đại từ trên graph default hiện tại sẽ không đáp ứng yêu cầu này.

## Các phase tiếp theo

Phase 16 được mở lại thành tài liệu điều phối; phần triển khai chi tiết chia theo thứ tự:

| Phase | Mục tiêu | Phụ thuộc | Tài liệu |
|---|---|---|---|
| 18 | Đối chiếu Excel, chuẩn hóa ba graph và registry người nhận, ánh xạ token/mood, báo cáo sai khác | Chốt nguồn và yêu cầu hiện tại | [Tasks](phase-18-recipient-dialogue-data/TASKS.md), [Rules](phase-18-recipient-dialogue-data/RULES.md), [Plans](phase-18-recipient-dialogue-data/PLANS.md) |
| 19 | Resolve `?to=`, chọn graph, xưng hô theo vai, JEV đồng bộ, progress cách ly | Dữ liệu phase 18 đã rà | [Tasks](phase-19-recipient-dialogue-runtime/TASKS.md), [Rules](phase-19-recipient-dialogue-runtime/RULES.md), [Plans](phase-19-recipient-dialogue-runtime/PLANS.md) |
| 20 | QA sáu tổ hợp profile/nhóm, xuất link theo người nhận, kiểm tra phát hành | 18–19 | [Tasks](phase-20-personalized-links-qa/TASKS.md), [Rules](phase-20-personalized-links-qa/RULES.md), [Plans](phase-20-personalized-links-qa/PLANS.md) |

Chủ thiệp đã giao triển khai các phase này. Checklist là tiêu chí kiểm tra; bằng chứng thực tế và phần chưa nghiệm thu theo RESULTS phase 20.

## Hợp đồng dữ liệu đề xuất

1. Mỗi profile có ba graph ở `profiles/<profile>/dialogues/friend.vi.json`, `senior.vi.json`, `junior.vi.json`. Mỗi graph đầy đủ metadata V3, không phụ thuộc thứ tự node hoặc số dòng Excel.
2. Dùng cùng cấu trúc/ID khi đúng với workbook; copy và mood lấy từ sheet tương ứng. ID `confirm_*` của Excel có bảng ánh xạ rõ sang ID hậu thiệp của runtime hoặc được giữ nguyên với metadata cập nhật. Không dựa tên ID mẫu trong UI.
3. Registry người nhận chứa `profileId`, `code`, `name`, `self`, `address`, `recipientSelf`, `recipientAddress`, `dialogueType`. Không thêm email/điện thoại hoặc trạng thái RSVP. Cột I/J là ví dụ tham khảo, K là ghi chú biên tập; không tự biến thành copy runtime.
4. Khi nhập, đổi placeholder Excel thành token có vai rõ: `speaker.self`, `recipient.address`, `recipient.self`, `recipient.addressSender`, `recipient.name`. Tách annotation mood trong tiêu đề node khỏi nội dung nói. Không thay một chuỗi như `<anh/chị>` giống nhau ở mọi ô.
5. Build đọc JSON đã chuẩn hóa; không cần Excel/VBA hoặc workbook trong trình duyệt/production. Workbook ở `outputs/` hiện bị Git ignore: không buộc CI đọc đường dẫn local này, không force-add cả thư mục outputs. Lưu checksum và bảng provenance của nội dung đã duyệt để tái nhập có thể kiểm tra.
6. Dữ liệu sự kiện, nhân vật, UI, assets và parking tiếp tục tách riêng. Lời nhắc lịch phải lấy event của profile; không chép lịch hai lễ sang Lina.
7. Các trường thiếu hoặc xung đột copy không âm thầm dùng lời thoại từ `Cay hoi thoai`; ghi đúng sheet/ô để xử lý trước khi import. Nội dung lịch động và các milestone kỹ thuật được hợp nhất theo hợp đồng V3, không nhân bản UI.

## Token theo vai

| Nội dung | Tự xưng | Gọi bên còn lại |
|---|---|---|
| Câu của người mời, reply của người mời, hướng dẫn toolbar | `speaker.self` ← cột D | `recipient.address` ← cột E |
| Option khách chọn | `recipient.self` ← cột F | `recipient.addressSender` ← cột G |
| Chèn tên khi câu có vị trí tên rõ ràng | `recipient.name` ← cột C | Không tự thêm tên vào mọi câu |

Ví dụ cùng placeholder `<tui/tao>` ở friend có thể là `speaker.self` trong F8 nhưng `recipient.self` trong D8. Junior D8 `<anh/chị>` là khách gọi người mời; junior D54–D56 lại là khách tự nói sẽ đến/không đến, nên phải dùng cột F. Bảng ánh xạ theo ô/vai và sai khác phải được rà ở phase 18.

## Biểu cảm dùng ngay từ bộ hiện có

Theo yêu cầu bổ sung của chủ thiệp: **không chờ hoặc gen portrait mới**.

| Mood nguồn | Mood runtime |
|---|---|
| neutral, happy, playful, sheepish, thoughtful, empathetic | Giữ nguyên nếu profile có mapping |
| warm | neutral (chân dung mỉm cười tự nhiên hiện có) |
| excited | happy |
| Mood lạ khác | Rà ngữ cảnh và thêm ánh xạ rõ; lúc runtime chưa biết thì neutral + cảnh báo |

Mood lấy từ annotation của node hoặc cột G; K/L bên phải là chú giải, không phải cấu hình mood thay thế. Không ép mọi câu từ chối sang một mood khác nếu nguồn đã chọn `thoughtful`; không làm mất khác biệt giữa ba sheet. Lưu `sourceMood` và mood đã resolve trong báo cáo import, không phát sinh đường dẫn ảnh trực tiếp trong text.

## Resolve, state và tự nhập

- Resolve profile từ cấu hình site; query không được chọn profile. Dùng `URLSearchParams`, chấp nhận đúng một mã; mã sau decode phải thuộc định dạng chữ thường ASCII/số/gạch ngang và được lookup chính xác. Không decode nhiều lần hoặc biến mã thành đường dẫn.
- Trim khoảng trắng thừa ở đầu/cuối các giá trị Excel; giữ nguyên dấu và khoảng trắng bên trong như `anh chị`. Kiểm tra trùng mã sau chuẩn hóa trong cùng profile.
- Chọn graph trước khi validate/khởi tạo engine. Link không mã dùng **nội dung friend mới**, không quay về JSON default cũ.
- Home, story/quickView, đóng parking và hash phải giữ context người nhận. Query đổi sang người khác thì resolve lại và hủy request/timer cũ.
- Checkpoint phải cách ly profile + recipientKey đã resolve + dialogueType/revision. Mã không hợp lệ dùng `default`, không tạo namespace từ query tùy ý. Không mang progress `default` hiện tại sang một người nhận mới; revision nội dung đổi phải có quy tắc reset an toàn.
- JEV vẫn chỉ chọn ID theo allowlist/intent. Nếu ba graph giữ cùng semantic IDs thì có thể tái dùng bank; phải kiểm tra các next overrides và fallback trên từng graph. Nếu bank khác thì server và client phải resolve cùng variant từ nguồn hợp lệ. Không cho client gửi graph/reply/tone tùy ý để override server.
- Không cần gửi tên/danh bạ/đại từ cho provider chỉ để phân loại ý định. Nội dung input do khách gõ không bị sửa cách xưng hô. Hậu thiệp vẫn đúng ba lựa chọn và không gọi JEV.

## Dữ liệu người nhận và xuất link

Hướng đề xuất: registry đầy đủ chỉ dùng trong công cụ import/xuất link và phần server resolve; client chỉ nhận context tối thiểu cho mã đang xem. Không copy toàn bộ danh bạ vào `dist/src/data` hoặc expose qua dev file resolver. Trước phase 19 phải chốt cách cấp registry vào deploy và kiểm tra quyền truy cập repo; không tự commit hoặc upload tên/mã thật trong đợt docs này. Nếu chọn static hoàn toàn và phải public registry, phải nêu rõ phạm vi lộ dữ liệu trước khi triển khai phương án đó.

Mã `?to=` dùng để chọn nội dung, không xác thực danh tính. Link có thể được chuyển tiếp. Không tự gửi tin nhắn/email; phase 20 chỉ xuất bảng link theo đúng domain profile đã xác nhận. Không lấy domain preview làm domain gửi thật.

## Điểm cần rà trước code

- Ghi chú mẫu ở Xưng hô A2/A5 còn mô tả cũ; các dòng 8–13 hiện có dữ liệu cụ thể. Không bỏ sáu dòng đầu theo hướng dẫn mẫu cũ, không suy đoán `isExample` chỉ từ số dòng.
- Junior D54–D56 dùng vai xưng hô chưa đúng; đề xuất dùng `recipient.self` ở chủ ngữ của option. Không thay toàn bộ `<anh/chị>` vì D8 dùng vai gọi người mời.
- Senior I54 có `<em>`/`<Em>` nằm trong đoạn người mời nói: map thành `speaker.self`, giữ chính sách viết hoa đầu câu rõ ràng.
- Chú giải Xưng hô A5 còn `friends/seniors/teachers`; dữ liệu cột H thực tế dùng `friend/senior/junior`. Không alias nhầm thành một nhóm thứ tư.
- Phần End trong I54 gộp nhiều câu: tách thành các node hướng dẫn và cảm ơn để giữ khung thoại ổn định. Không đưa chữ `End`, dấu nháy ngoài hoặc ký hiệu mũi tên lên UI.
- Câu gợi ý ưu tiên giữ xe trong trường là lời khuyên, không bảo đảm còn chỗ. Nếu biên tập lại câu từ workbook để tránh khẳng định vận hành, ghi sai khác để rà.

## Điều kiện bàn giao sau này

Sáu tổ hợp Huy/Lina × friend/senior/junior đã có graph hợp lệ; mỗi link chọn copy và đại từ cả option lẫn reply. Mã thiếu/sai có friend fallback. Đã kiểm tra context, progress, bank JEV/fallback, token chứa markup và lời thoại dài; xem ma trận và giới hạn trong RESULTS phase 20.
