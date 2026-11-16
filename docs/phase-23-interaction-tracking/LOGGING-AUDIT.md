# Rà soát độ phủ tracking — 17/11/2026

Phạm vi: code local, sau bổ sung custom_input và triển khai follow-up input_result/node_view theo yêu cầu chủ thiệp; chưa push/deploy web. Các thao tác tải thiệp, bãi xe/Maps/điện thoại, đóng thiệp và Home được chủ thiệp quyết định không bổ sung log riêng.

## Đã ghi nhận

| Hành vi | Dữ liệu hiện có |
| --- | --- |
| Bắt đầu phiên | visit_sessions hoặc anonymous_sessions; link cá nhân kích hoạt khi pointerdown/keydown, default khi trang sẵn sàng |
| Chọn option cố định | transition: from/to node và option ID |
| Gửi câu tự nhập hợp lệ | custom_input chứa text/input node, ngay khi submit |
| Phản hồi tự nhập hiển thị | transition từ choice tới response node, option custom |
| Tiếp tục hội thoại/mở thiệp trong flow | transition tới node kế tiếp, gồm invitation |
| Mở thiệp nhanh từ toolbar | quick_view; không chuyển node hội thoại |
| Trả lời tham dự | yes/maybe/no và cập nhật lựa chọn gần nhất |
| Đi tới kết thúc | completed khi đáp ứng điều kiện bắt đầu từ đầu và đã mở thiệp |
| Home | Tạo phiên mới từ đầu; chưa có event ghi rõ Home và liên kết với phiên cũ |

## Chưa có event riêng

- Mở/đóng bãi giữ xe, bấm link Maps của từng bãi.
- Mở/đóng ảnh sơ đồ; bấm địa chỉ Google Maps hoặc số điện thoại.
- Bấm tải ảnh thiệp, kết quả tạo file, mở bảng chia sẻ, hủy hoặc lỗi. Website không thể khẳng định khách đã lưu vào thư viện Ảnh chỉ từ thao tác tải/chia sẻ.
- Đóng thiệp nhanh/Escape. Nút Tiếp tục trong flow đã có transition nhưng không có event tên thao tác riêng.
- Home/replay dưới dạng event có provenance phiên cũ. Hiện chỉ suy ra được phiên mới bắt đầu từ đầu.
- Đã bổ sung input_result cho hủy phân loại/timeout/lỗi/provider fallback, liên kết UUID câu nhập. Chưa nhận/gửi được kết quả vẫn hiện chưa ghi nhận, không suy diễn thành hủy.
- Đã bổ sung node_view lưu sourceNodeId của variant thực tế ở confirm_question/end và source của các node khác. Không lưu snapshot nguyên văn; không nên hứa xem lại nguyên văn lời thoại cũ sau khi sửa nguồn.
- Rời trang/quay lại, thời gian đọc, heartbeat: last_seen_at là thời điểm event gần nhất, không phải thời gian online hoặc đọc xong. Nhấp hiện hết chữ và input chưa gửi cũng không ghi.

## Độ phủ sau cập nhật hội thoại

- Đối chiếu Huy/Lina × friend/senior/junior: 300 node, mỗi graph 78 cạnh tracking; không có node.next runtime thiếu cạnh, không có cùng from/to với option ID khác nhau làm recorder đoán nhầm.
- Thêm regression trong tests/tracking.test.js: quét mọi next, option cố định và tất cả response/fallback trong các bank; xác nhận recorder tạo event đúng và được snapshot server cho phép. Test tự chạy lại khi dữ liệu hội thoại thay đổi.
- Chạy 14 tests tracking/database: đạt. Bao gồm ingest named/default, nhánh RSVP và điều kiện completion.
- Đường standalone input/back chưa được snapshot hỗ trợ cạnh back, nhưng ba input hiện tại đều là form inline: back khi hủy trở về choice vẫn là node recorder đang giữ, không làm dừng log trong flow hiện tại. Cần test/mở rộng hợp đồng nếu tương lai chuyển input thành màn riêng.

## Giới hạn vận chuyển log

- Mất mạng, đóng tab trước ack, API từ chối hoặc queue đầy có thể làm thiếu event. Không có delivery bảo đảm tuyệt đối.
- SessionStorage và checkpoint khác key theo revision: queue cũ không được tự drain khi phiên bản hội thoại đổi. Nếu revision không đổi mà cạnh thay đổi, snapshot phiên cũ có thể từ chối cạnh mới và recorder dừng khi gặp 400/403/409.
- Named start chưa idempotent như anonymous start: mất acknowledgement có thể tạo thêm phiên khi retry, nên số phiên không đồng nghĩa số người.

## Ưu tiên đề xuất

1. Chủ thiệp không yêu cầu event riêng cho Home, đóng thiệp, tải thiệp, bãi xe/sơ đồ/Maps/điện thoại.
2. Đã triển khai correlation ID cho mỗi lần nhập + kết quả route/cancel/fallback và variant/sourceNodeId khi hiển thị; xem phase-24-admin-monitoring/CUSTOM-INPUT.md.
3. Củng cố queue qua revision và idempotency named start. Chỉ thêm đo thời gian nếu có nhu cầu rõ, không coi rời trang hay time-on-page là đã đọc xong.
