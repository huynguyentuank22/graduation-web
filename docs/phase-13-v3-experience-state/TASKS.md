# Phase 13 — Engine, trạng thái và lưu tiến trình

Trạng thái: đã triển khai local; bằng chứng tại phase 17/RESULTS.md. Nguồn: [SPEC-v3 §4–5](../SPEC-v3.md). Phụ thuộc phase 12.

- [x] Mở rộng engine: invitation story có next, end terminal; completion dựa metadata, không dựa số màn hoặc ID mẫu.
- [x] Validator kiểm tra metadata/type/next, mọi nhánh đầu qua thiệp, mọi nhánh hậu thiệp tới completion; phát hiện node mồ côi, next thiếu, cycle và đường bypass milestone.
- [x] Kiểm tra choice RSVP riêng, eventId theo profile, mood fallback và token hợp lệ; giữ allowlist/fallback JEV V2.
- [x] Tách controller/state khỏi render: quyền skip, phase, invitationOpened, completion, RSVP gần nhất; guard cả API điều hướng lẫn event UI.
- [x] Lưu checkpoint theo version/profile/recipient hợp lệ/revision; try/catch storage và fallback bộ nhớ.
- [x] Kiểm tra dữ liệu lưu lỗi/sai profile/revision/node/phase; chọn checkpoint an toàn, không tự cấp completion từ trạng thái thiếu nhất quán.
- [x] Reload trước thiệp, story, hậu thiệp, completed đúng ma trận; input pending trở về choice an toàn, không gửi lại tự nhập.
- [x] Home trước end vẫn khóa skip; sau end giữ entitlement khi replay. Overlay không làm advance graph.
- [x] Guard hash/query/back; hủy request/timer khi điều hướng; lưu state cuối đúng một lần khi animation bị ngắt.
- [x] Unit test mọi guard/transition/storage failure/checkpoint migration và bảo toàn graph V2 của cả hai profile.

Điều kiện bàn giao: state machine có test, dữ liệu phase 12 validate; completion chỉ được đặt khi thực sự tới completionNodeId. Chưa kết luận UI V3 hoàn tất.
