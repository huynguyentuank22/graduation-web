# V2 — bằng chứng triển khai

## Đã thực hiện local

- 41 node, ba choice theo canonical mục 4 và ba bank theo mục 5 (7 candidate + fallback mỗi cảnh); chỉ Huy. Giữ nguyên event.json và hai ID envelope/invitation.
- Engine input resolver, back, history/selections theo cảnh; validator kiểm tra bank/fallback/bridge và mọi nhánh tới thiệp.
- Input NFC/200 Unicode code points, ô nhập trực tiếp/Gửi, trạng thái pending, AbortController và stale response guard; options cố định không gọi API.
- Backend serverless và Jev Choice thực: chỉ ID allowlist, không sinh text; quota chia sẻ Redis tùy cấu hình, thiếu quota production fail closed về fallback; secrets chỉ server-side.
- Portrait empathetic/playful/sheepish/thoughtful thật đã map, thiếu mood dùng neutral, tải lỗi quay về neutral. Font, reduced motion, cursor/focus/arrow keys và mobile panel giữ hoạt động.

## Kiểm tra

- npm test: 11 nhóm test pass, gồm 8 tổ hợp, input allowlist/ID giả, back/skip/replay, 20 node bổ sung, graph/bank lỗi, Unicode, Jev mock và endpoint validation/fail-closed.
- Jev local bằng TYPESAFE_API_KEY trong .env: câu cà phê → greet_custom_tease; chúc mừng → grad_custom_congrats; câu chưa chắc lịch → invite_custom_maybe. Chỉ câu mẫu được gửi, không log key hoặc raw provider response.
- Browser tự động Edge headless ở 1440×900, 390×844, 320×568: nhập → ID giả bị engine fallback, replay, toàn tuyến cố định, một request duy nhất từ input, không lỗi JS, thiệp fit viewport. Skip trong lúc pending không bị kết quả muộn kéo ngược lại.
- Ảnh chụp: v2-preview-1440.png, v2-preview-390.png, v2-preview-320.png. Đây là kiểm tra browser giả lập kích thước, không thay thế kiểm tra Safari/thiết bị thật.
- Ảnh mood có alpha range 0–255, kích thước 1254×1254; bounding box có sai khác nhẹ. Chưa chứng nhận native hoặc pixel alignment production.

## Còn mở / không đánh dấu xong giả

- Vercel build local gặp spawn cmd.exe ENOENT; đã khắc phục khâu xác minh bằng cloud build preview thành công. Endpoint thực trên preview trả GET → method error và POST hợp lệ → curated fallback; xác minh Functions được đóng gói cùng dist.
- Production/preview chưa tự thêm key hoặc Redis. Muốn bật Jev live ở môi trường đó cần cấu hình TYPESAFE_API_KEY và quota chia sẻ; thiếu cấu hình thì API cố ý fallback.
- Kiểm tra Safari/iOS/Android thật, native 96×96 và alignment họa sĩ còn mở. Các mood tùy chọn dùng fallback; không cần gen thêm cho prototype.
- Không push main hoặc deploy production trong lần triển khai này.

## Migration v1 → v2

| V1 | V2 |
| --- | --- |
| greeting, viewer_reply | greeting choice → greet_* reply → greet_bridge (bỏ viewer) |
| grad_news, congratulations | grad_news choice → grad_* reply → invite_bridge_1/2 |
| invite_question, reply_yes/reply_maybe | invite_intro_1/2 → invite_question choice → invite_yes/maybe/no hoặc input bank |
| envelope | envelope_intro_1/2 → envelope (giữ ID) |
| invitation | Giữ ID, event.json và UI cuối |

Hợp đồng Jev đã đọc từ https://docs.typesafe.ai/api/system-one.md và https://docs.typesafe.ai/primitives/choice.md: POST /v1/systemone, Authorization Bearer, model jev-latest, state và questions.route.type=choice/criteria; đọc answers.route.choice/confidence, không dùng chat completions hay temperature.

## Preview đã xác minh

https://quick-zinc-7raeeyj-b5xfdrmyo-huynguyentuan.vercel.app — deployment dpl_Cvj63wxiKjd25BBaBj2aawEfyiWm, READY, môi trường preview có Vercel Authentication. Build cloud chạy test/build thành công; serverless POST trả greet_custom_fallback khi chưa có cấu hình live. Bản preview là checkpoint trước các bổ sung kiểm tra cuối cùng; xem local cho toàn bộ thay đổi mới nhất.

Vercel CLI đã tự tạo automation bypass credential khi dùng vercel curl để kiểm tra preview bảo vệ; giá trị chỉ do CLI lưu trong cấu hình ignored, không ghi vào source hay tài liệu. Không tắt Deployment Protection.

Preview cuối: https://quick-zinc-7raeeyj-925v3cj33-huynguyentuan.vercel.app (dpl_AqT7aJL1WgRnd2skWbXr7bqsmJsc), READY; mã nguồn gồm các kiểm tra cuối cùng. POST attendance trả invite_custom_fallback đúng contract khi chưa cấu hình live.


## UX hiện hành sau phản hồi

- Mỗi cảnh: 2 option cố định + ô nhập trực tiếp và Gửi; Enter gửi ngay, không chuyển form riêng.
- Các option hiện hành: friendly/coffee, congrats/deadline, yes/maybe; curated bank giữ các ý định khác.
- Choice text không giữ chiều cao tối thiểu nhiều dòng; khoảng cách dưới lời thoại 0.55rem.
- Portrait desktop co theo chiều cao nội dung, mobile hẹp đặt trên nội dung; giữ tỷ lệ ảnh.
- Nút mở phong thư chỉ ghi Mở thiệp mời, không emoji/icon.
- Các thay đổi UX này ở local sau checkpoint preview; cần deploy lại mới thấy trên preview.

## Rà nhịp thoại

Đã bỏ bốn màn dẫn lặp, rút bridge mời còn một câu, dẫn câu hỏi về lịch thẳng tới ngày hai lễ. Hai nhánh không đến/ở xa không suy diễn người nhập đã chúc mừng. Test 12 nhóm và 8 tổ hợp đều pass.

## Dọn dẹp và phát hành

Theo yêu cầu Huy, đã xóa 6 ảnh screenshot browser và 3 ảnh preview workbook tạm. File Excel vẫn giữ local trong outputs (Git ignored). Script UI chỉ lưu screenshot khi SAVE_UI_SCREENSHOTS=1. Đã được giao push main để kích hoạt production V2. Jev trên Vercel vẫn cần key server-side và quota chia sẻ; không tự tải .env lên repo.

## Đơn giản hóa cấu hình Jev

Đã bỏ điều kiện bắt buộc Redis trên production/preview. Chỉ TYPESAFE_API_KEY là đủ; thiếu Redis dùng quota từng instance, còn Redis đã cấu hình nhưng lỗi vẫn fallback. Các ghi chú trước đây yêu cầu đủ quota store là lịch sử và được thay thế bởi cấu hình này.
