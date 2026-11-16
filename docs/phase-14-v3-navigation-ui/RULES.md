# Phase 14 — Quy tắc

- Dùng state/controller phase 13; không để handler hoặc hash tự nhảy bỏ qua guard.
- Giữ giao diện RPG và sizing phase 11 đã duyệt; không thay hình dạng panel chỉ để chứa nội dung V3.
- Toolbar hiển thị sau lần story Continue đầu; trong replay sau completion vẫn hiện. Story card có thể che toolbar theo SPEC.
- Home phát lại từ đầu và giữ toolbar; không hiển thị Bỏ qua ở bất kỳ giai đoạn nào. Icon Thiệp mời mở quickView rồi trở về đúng node, không thay thế story Continue.
- Toolbar chỉ hiển thị icon, không có chữ bên dưới; giữ title, aria-label, focus và vùng chạm ≥44px. Ảnh lỗi thì hiện nhãn dự phòng.
- Overlay không thay node, không reset choice; bản đồ trong quickView không được đóng nhầm cả thiệp.
- Copy/empty-state/nhãn nằm trong data; đường dẫn ảnh qua manifest, không hardcode theo tên người.
- Phase 26 bổ sung Tải ảnh thiệp cạnh Tiếp tục/Đóng thiệp. Tải chỉ xuất khung/nội dung, không chuyển node hoặc đóng quick view; lỗi xuất cho thử lại.
- Animation 300–500 ms là gợi ý, không phải gate chức năng; không chờ animation vô hạn.
- Không đổi event links, phone contacts hay tạo backend; địa điểm parking chỉ nhập từ thông tin chủ thiệp cung cấp. Giờ/giá là tham khảo, giá chưa biết để null; không tự khẳng định đã xác minh.
- Danh sách cả hai profile đã bổ sung Khách sạn Athena theo thông tin chủ thiệp: xe máy, 24/24, 5.000 đ, đi bộ xa hơn; source owner-provided, chưa xác minh độc lập.
