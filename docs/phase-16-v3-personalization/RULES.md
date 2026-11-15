# Phase 16 — Quy tắc

- Chủ thiệp đã giao triển khai cá nhân hóa theo ba sheet và registry; không mở rộng thành gửi tin/deploy.
- Theo [kế hoạch mới](../PERSONALIZATION-IMPLEMENTATION.md): senior/junior/friend chọn từ cột H, đại từ theo C–G của Xưng hô; thiếu ?to dùng friend.
- Không còn mô hình friends/seniors/teachers hoặc mặc định lấy Cay hoi thoai trong phạm vi mới. Không tự đưa JSON mẫu cũ vào registry thật.
- URL chỉ lookup mã hợp lệ trong đúng profile, không chứa HTML/tên/tone/profile tùy ý. Không có nút Bỏ qua được khôi phục.
- Token có vai rõ, không thay regex toàn văn. Mood warm → neutral, excited → happy, các mood hiện có giữ nguyên; không gen thêm ảnh.
- Không mở rộng sang gửi tin, analytics, backend RSVP hoặc public toàn danh bạ. Dữ liệu deploy phải được chốt trong phase 18.
