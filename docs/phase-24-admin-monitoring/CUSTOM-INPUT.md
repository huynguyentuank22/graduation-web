# Ghi câu tự nhập — 17/11/2026

Theo yêu cầu mới, lưu nguyên văn câu hợp lệ khi khách bấm Gửi, gồm link cá nhân và link mặc định. Chỉ áp dụng cho lần gửi mới; không khôi phục được nội dung cũ.

## Giao thức

- Event `custom_input` gồm `inputText`, `inputNodeId`, UUID, sequence và node đang hiển thị. Chuẩn hóa NFC, trim, tối đa 200 Unicode code point như form hiện tại.
- Ghi ngay khi submit, trước phân loại JEV. Hủy phân loại hoặc lỗi phản hồi vẫn giữ câu đã gửi; chuyển nhánh là event transition tiếp theo, không gán nhánh giả cho câu bị hủy.
- Câu nhập không tự chuyển node, mở thiệp, đánh dấu hoàn tất hoặc xác nhận RSVP. DB kiểm tra token, profile, phiên, sequence và cạnh custom trong snapshot của phiên. Snapshot cũ có cạnh custom vẫn dùng được.
- Retry giữ nguyên UUID, sequence và nội dung; sửa nội dung trên cùng UUID bị từ chối. Tracking tắt thì không lưu câu vào queue.
- Queue ở sessionStorage, xóa nội dung sau ack; khôi phục queue tối đa 24 giờ như trước. Không ghi vào URL, console hoặc localStorage. Mất mạng/đóng tab trước khi gửi thành công vẫn có thể mất log; đây không phải cam kết lưu tuyệt đối.

## Database và admin

- Bổ sung migration `20261116180104_dialogue_observation_details.sql`: cột details và hai event `input_result`, `node_view`. Mỗi input_result trỏ tới UUID custom_input cùng phiên, chỉ ghi một kết quả; UUID retry không được đổi metadata. Các snapshot đang hoạt động có đúng revision hiện tại được bổ sung danh sách source ID hợp lệ, giữ nguyên cạnh flow.
- Outcome phân biệt classified, uncertain, invalid_response, provider_missing/http/timeout/network, rate_limited, http_error, network_error, timeout, cancelled. Đây là kết quả routing mà trình duyệt quan sát; responseNodeId là đích đã chọn, transition mới xác nhận UI chuyển node. Đóng tab/mất mạng trước khi nhận và gửi kết quả có thể để trạng thái chưa ghi nhận.
- Hủy ghi vào phiên gốc trước khi replay; xử lý xong xóa pending trước render để không tạo kết quả hủy giả. Không ghi thêm sự kiện click Home/đóng thiệp/bãi xe/tải thiệp.
- node_view ghi sourceNodeId của node thực tế, gồm variants theo lịch sử. Không lưu bản sao toàn bộ câu thoại; không hứa tái tạo nguyên văn copy cũ nếu chỉ có ID/revision. Reload có thể có view mới, render lại cùng node/source trong cùng lượt không tạo view trùng.
- Nút Câu tự nhập hiện kết quả tương ứng; Lịch sử phiên đọc cả named/default, phân trang 100 event, thứ tự sequence, có profile scope. Lịch sử người nhận cũng hiện outcome và sourceNodeId. Nội dung render bằng textContent.

- Migration `20261116174538_custom_input_logging.sql`: thêm hai cột nullable vào interaction_events và anonymous_events; mở rộng hai RPC ingest, giữ nguyên RLS và retention 90 ngày. Named events chỉ cho admin có membership của profile đọc; anonymous events chỉ qua server có kiểm tra quyền.
- Link mặc định dùng phiên riêng, không tạo người nhận giả. Từ phase 31, khách bắt buộc khai tên/quan hệ trước hội thoại; dữ liệu lưu theo session. Câu tự nhập có thể tự chứa thông tin cá nhân. Không thu IP/fingerprint/raw URL. Thông tin tên/quan hệ tuân theo retention 90 ngày.
- Lịch sử người nhận hiển thị câu nhập nguyên văn, cùng phiên, thời gian và các transition. Nút **Câu tự nhập** đọc 100 câu mới nhất của profile đang chọn, gồm cả link mặc định. Chỉ tải khi bấm nút, không làm nặng khởi tạo dashboard.
- API dùng membership hiện hành và profile scope. UI dùng textContent, không render HTML từ câu nhập.

## Kiểm tra hồi quy

- DB: named/default, sai token/profile/cạnh, giới hạn Unicode, retry không trùng, đổi nội dung bị chặn, tiến trình không đổi, quyền đọc anon/authenticated.
- Recorder: queue ngay khi gửi, retry nguyên event, xóa text sau ack, tracking tắt không lưu.
- Browser: submit trước khi phân loại xong; admin hiển thị nội dung như text, không thực thi HTML.

## Kết quả xác minh

- 63 Node tests đạt; browser regression đạt cho submit Huy/Lina, outcome thành công/hủy, variant lời kết và xem câu nhập/lịch sử phiên trong admin. Regression hiệu năng admin và marker đã gửi owner/editor/viewer vẫn đạt.
- Build cả Huy và Lina thành công. CI đã thêm `npm run test:custom-input`.
- Cả hai migration đã áp dụng Supabase. Ghi/đọc thử named và anonymous gồm custom_input, input_result, node_view; retry cùng event chỉ có một bản ghi, node và milestone không đổi; fixture nằm trong transaction đã rollback. REST lookup kết quả qua details->>inputEventId cũng đã kiểm tra trên hosted.
- Đã kiểm tra RLS hosted: anonymous events không cấp SELECT cho anon/authenticated; named events có policy `invitation_private.has_access(profile_id)` cho authenticated, không cấp đọc cho anon.
- Bản web được chuẩn bị push theo yêu cầu chủ thiệp sau rà soát. Production bắt đầu ghi các trường mới sau khi deployment từ commit này hoàn tất; lịch sử cũ không có raw text/outcome/source ID để backfill.
