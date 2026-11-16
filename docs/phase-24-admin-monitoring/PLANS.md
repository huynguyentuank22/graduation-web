# Phase 24 — Kế hoạch

## Đợt tối ưu 17/11/2026

1. Đo luồng count hiện tại, giữ mẫu thời gian trong private/qa-previews; không ghi PII/key vào báo cáo.
2. Tạo migration additive cho RPC aggregate, kiểm tra scope, exact count >1.000 hàng, zero-state và quyền service-only trên DB local.
3. Tách render list/stats và abort request cũ; giảm me trùng sau login/chuyển profile, giữ server guard cho mỗi API.
4. Đưa test request chậm/lỗi/out-of-order và account/profile isolation vào CI; giữ test sent owner/editor/viewer.
5. Áp dụng hàm đọc vào DB chung để local thử, đối chiếu snapshot và đo RPC. Không tự push/deploy web. Chi tiết kết quả/rollback tại PERFORMANCE.md.

1. Chốt membership/URL/Auth và wireframe tối thiểu dựa trên API contract, không tự cấp quyền tài khoản thật.
2. Làm login và guard trước; kiểm tra truy cập API trực tiếp không qua UI.
3. Thực hiện danh sách/detail/CRUD/disable/link export với version conflict và audit.
4. Thêm import preview/diff và dashboard từ summary/events; định nghĩa filter/count nhất quán. Mỗi chỉ số có giải thích ngay dưới số, ghi rõ tổng quan toàn profile không theo bộ lọc và các mốc chồng nhau. Thêm thông báo nổi thành công/lỗi cho tải lại, copy link, xuất CSV, lưu người nhận, import và đăng xuất; copy bị chặn có ô sao chép thủ công, tải lại khóa nút trong lúc chờ.
5. Test quyền chéo profile, thao tác đồng thời, session hết hạn, keyboard/mobile và các trạng thái lỗi; bàn giao phase 25.
6. Thêm khối “Link default · Thống kê ẩn danh trong 90 ngày”: lượt truy cập, mở thiệp, hoàn tất và lựa chọn gần nhất mỗi phiên. Cùng scope website, không theo bộ lọc recipients, không cộng vào chỉ số khách cá nhân; giải thích reload/Home/tab mới và số lượt không phải số người duy nhất.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.

- [x] 17/11: input_result + node_view, correlation UUID, outcome/variant trong admin và lịch sử phiên default; giữ nguyên RSVP/completion. Contract và regression: phase-24-admin-monitoring/CUSTOM-INPUT.md.
