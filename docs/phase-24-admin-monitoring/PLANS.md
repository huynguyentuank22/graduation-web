# Phase 24 — Kế hoạch

1. Chốt membership/URL/Auth và wireframe tối thiểu dựa trên API contract, không tự cấp quyền tài khoản thật.
2. Làm login và guard trước; kiểm tra truy cập API trực tiếp không qua UI.
3. Thực hiện danh sách/detail/CRUD/disable/link export với version conflict và audit.
4. Thêm import preview/diff và dashboard từ summary/events; định nghĩa filter/count nhất quán. Mỗi chỉ số có giải thích ngay dưới số, ghi rõ tổng quan toàn profile không theo bộ lọc và các mốc chồng nhau. Thêm thông báo nổi thành công/lỗi cho tải lại, copy link, xuất CSV, lưu người nhận, import và đăng xuất; copy bị chặn có ô sao chép thủ công, tải lại khóa nút trong lúc chờ.
5. Test quyền chéo profile, thao tác đồng thời, session hết hạn, keyboard/mobile và các trạng thái lỗi; bàn giao phase 25.
6. Thêm khối “Link default · Thống kê ẩn danh trong 90 ngày”: lượt truy cập, mở thiệp, hoàn tất và lựa chọn gần nhất mỗi phiên. Cùng scope website, không theo bộ lọc recipients, không cộng vào chỉ số khách cá nhân; giải thích reload/Home/tab mới và số lượt không phải số người duy nhất.
