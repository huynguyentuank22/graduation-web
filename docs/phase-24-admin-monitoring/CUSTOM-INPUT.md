# Ghi câu tự nhập — 17/11/2026

Theo yêu cầu tiếp theo: bỏ nút Câu tự nhập và Xuất CSV link cá nhân trong admin. Câu khách nhập vẫn lưu và đọc qua lịch sử của từng lần hội thoại; endpoint đọc custom-inputs giữ tương thích nhưng không còn nút truy cập riêng.

Danh sách các lần mở/phát lại hiện độc lập hai mốc Đã/Chưa ghi nhận mở thiệp và Đã/Chưa đến cuối hội thoại từ invitation_opened/completed của chính phiên; không suy từ mốc tổng hợp của recipient.

Câu đầu phiên được khôi phục riêng từ started_at và started_from_beginning/startNodeId, trước sự kiện lựa chọn đầu, không chèn event giả vào DB hoặc thay count/offset phân trang. Với phiên tiếp tục, chỉ dựng câu đầu nếu xác định được node đầu từ event hoặc current_node_id của phiên chưa có event và không có biến thể chưa xác định. Phiên last_sequence=0 ghi rõ chỉ mở đầu, chưa có thao tác; không suy lý do tạo phiên vì DB cũ không lưu nguyên nhân.

Giao diện ghi rõ các lần mở/phát lại hội thoại trên cùng link, giờ bắt đầu, hoạt động cuối, đã/chưa đến cuối và nút Đọc hội thoại lần này. Không coi mỗi phiên là một khách khác. API trả historyVersion để client phát hiện server local chưa restart; không biến lỗi khác phiên bản thành hàng loạt thông báo thiếu lời thoại. Timeline hiển thị thời gian tới giây.

Admin hiển thị lịch sử phiên theo thời gian máy chủ nhận event, lời thoại và lựa chọn khớp revision hiện có hoặc bản Git lưu trong server/data/dialogue-history.json, cùng câu tự nhập nguyên văn. Archive gồm 30 profile/revision trích từ các commit đã sửa hội thoại; không coi compatible revision là cùng nội dung. Với link cá nhân, tên và xưng hô dùng hồ sơ hiện tại vì bản cũ không được snapshot; admin được thông báo giới hạn này. Revision hoặc biến thể không xác định hiển thị không đủ dữ liệu; không hiện mã kỹ thuật. Thời điểm ghi nhận có thể trễ do gửi lại sau mất mạng. Chỉ gọi session-detail khi bấm Đọc hội thoại lần này; không tự tải hoặc hiện lời thoại lượt gần nhất.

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
