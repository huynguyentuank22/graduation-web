# Phase 31 — Nhận diện tự khai cho link mặc định

Trạng thái: đang triển khai theo yêu cầu ngày 17/11/2026.

- [x] Chỉ hiện form với link mặc định/không resolve được; link `?to=` hợp lệ đi thẳng vào hội thoại cá nhân hóa.
- [x] Thu tên và quan hệ đều bắt buộc: anh, chị, em, bạn, thầy.
- [x] Route anh/chị/thầy → `senior`, em → `junior`, bạn → `friend`; giữ cách gọi đúng theo profile Huy/Lina.
- [x] Gửi tên/quan hệ cùng phiên anonymous; validate ở server, giữ idempotency khi retry, không tạo recipient giả.
- [x] Lưu trong `anonymous_sessions`, giữ chính sách retention 90 ngày; không thu IP/fingerprint/raw URL.
- [x] Thêm API admin theo profile membership và trang xem các lượt default có tên/quan hệ, dùng textContent.
- [x] Cập nhật disclosure trên form, admin copy, SPEC và tài liệu tracking.
- [x] Kiểm tra context, mapping, retry/idempotency, XSS, retention local và flow browser cả Huy/Lina.
- [ ] Sau khi apply migration hosted, chạy QA DB/admin để xác nhận quyền membership, profile scope và retention trên project thật.
- [x] Ghi rõ migration local/hosted, kết quả QA và phần chưa xác minh; không push/deploy nếu chưa được yêu cầu.
