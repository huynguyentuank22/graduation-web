# Phase 24 — Trang admin

Trạng thái: đã có `/admin` local, Auth tài khoản chủ thiệp/owner hai profile; test hosted bằng QA account ẩn danh, không đổi mật khẩu chủ thiệp. [Kết quả](../phase-25-supabase-launch-qa/RESULTS.md). Import JSON từ workflow Excel, không parse XLSM trong browser.

- [x] Chốt URL admin, phương thức Auth, tài khoản owner và quyền theo Huy/Lina; không mở public signup cấp quyền.
- [x] Login/logout/session expiry và route/API guards; viewer xem, editor quản lý người nhận, owner quản lý membership trong phạm vi profile.
- [x] Danh sách phân trang, tìm kiếm/lọc theo profile/nhóm/active/tiến trình/lựa chọn gần nhất; chỉ tính dữ liệu được quyền xem.
- [x] Thêm/sửa recipient, validate đại từ/nhóm/code, optimistic concurrency; preview xưng hô bằng các option mẫu.
- [x] Copy/export link đúng domain; vô hiệu hóa có xác nhận tác động và giữ audit/history, không hard-delete ở bản đầu.
- [x] Import Excel/registry qua preview/diff, chọn áp dụng rõ, báo conflict; không tự áp dụng khi upload.
- [x] Dashboard: chưa có lượt tương tác/đang xem/đã mở thiệp/đã hoàn tất; phân biệt các mốc có thể chồng nhau, latest attendance riêng.
- [x] Chi tiết recipient: first completion, latest activity, lịch sử theo session/revision, option/response IDs giải nghĩa bằng copy phiên bản tương ứng.
- [x] Audit thao tác admin; loading/empty/error/stale state, dữ liệu cập nhật khi tải lại, chưa cần Realtime.
- [x] Test CRUD/import/quyền/IDOR/CSRF/concurrent edits/export; keyboard/mobile và không lộ dữ liệu trên route hoặc API chưa đăng nhập.

## Tối ưu 17/11/2026

- [x] Gộp 16 truy vấn count thành một RPC; exact count, anonymous 90 ngày và scope không đổi.
- [x] Danh sách hiện độc lập với thống kê; lọc/phân trang không gọi summary.
- [x] Abort/guard response cũ và tách retry/lỗi; tránh me trùng sau login/chuyển profile.
- [x] Test DB/API quyền/scoping và browser request chậm/lỗi, profile/account isolation; thêm CI regression.
- [x] Áp dụng RPC additive trên DB chung, đối chiếu chỉ số cùng snapshot và đo trước/sau; không sửa người nhận/events.
- [ ] Chủ thiệp thử giao diện local trước khi giao push/deploy.

Hoàn thành khi chủ thiệp quản lý được người nhận và đọc đúng dữ liệu từ phase 23; chưa tự deploy.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.

- [x] 17/11: input_result + node_view, correlation UUID, outcome/variant trong admin và lịch sử phiên default; giữ nguyên RSVP/completion. Contract và regression: phase-24-admin-monitoring/CUSTOM-INPUT.md.
