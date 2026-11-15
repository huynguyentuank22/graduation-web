# Phase 24 — Quy tắc

- Ẩn nút không thay thế phân quyền API/DB. Không tin profile chọn trong UI hoặc role tự khai.
- Tài khoản mới không mặc định có quyền; bootstrap và thay quyền phải có actor được phép và audit.
- Dùng nhãn “hoạt động trên link”; chưa có event không đồng nghĩa người đó chưa nhận/đọc tin nhắn.
- Completion, opened và attendance là chỉ số riêng; không cộng các tập chồng nhau thành tổng khách.
- Vô hiệu hóa trước, không xóa thật/cascade lịch sử ở bản đầu; code không tái cấp cho người khác.
- Giữ lịch sử theo revision; thiếu bản copy cũ thì hiển thị ID/revision, không diễn giải bằng copy mới như thể nội dung cũ.
- Không đưa secret/registry vào bundle, URL error hoặc fixture public. Export CSV chống formula injection.
- Không thêm thiết kế asset/gen ảnh, gửi tin, Realtime hoặc CMS ngoài phạm vi.
