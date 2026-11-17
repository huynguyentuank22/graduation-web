# Phase 14 — Quy tắc

- Tại node end, thêm text nhỏ “Hết òi, quay lại từ đầu nha” ở dưới phải vùng lời thoại. Không click, không focus, không đóng vai nút replay; copy lấy từ ui.endNote. Bố trí bằng flex để không chồng lời kết dài, ẩn ở các node khác.

- Dùng state/controller phase 13; không để handler hoặc hash tự nhảy bỏ qua guard.
- Giữ giao diện RPG và sizing phase 11 đã duyệt; không thay hình dạng panel chỉ để chứa nội dung V3.
- Toolbar hiển thị sau lần story Continue đầu; trong replay sau completion vẫn hiện. Story card có thể che toolbar theo SPEC.
- Home phát lại từ đầu và giữ toolbar; không hiển thị Bỏ qua. Icon Thiệp tại đoạn trước thiệp có Tiếp tục, dùng cùng animation để tới postInvitationStartNodeId. Tại đoạn xác nhận/sau đó có Đóng thiệp, giữ nguyên node. Escape luôn đóng về node gốc. Gate toolbar lần đầu giữ nguyên.
- Toolbar chỉ hiển thị icon, không có chữ bên dưới; giữ title, aria-label, focus và vùng chạm ≥44px. Ảnh lỗi thì hiện nhãn dự phòng.
- Mở overlay không thay node, không reset choice; chỉ nút Tiếp tục ở đoạn trước thiệp chuyển qua invitation tới hậu thiệp. Bản đồ trong quickView không được đóng nhầm cả thiệp.
- Copy/empty-state/nhãn nằm trong data; đường dẫn ảnh qua manifest, không hardcode theo tên người.
- Phase 26 bổ sung Tải ảnh thiệp cạnh Tiếp tục/Đóng thiệp. Tải chỉ xuất khung/nội dung, không chuyển node hoặc đóng quick view; lỗi xuất cho thử lại.
- Animation 300–500 ms là gợi ý, không phải gate chức năng; không chờ animation vô hạn.
- Không đổi event links, phone contacts hay tạo backend; địa điểm parking chỉ nhập từ thông tin chủ thiệp cung cấp. Giờ/giá là tham khảo, giá chưa biết để null; không tự khẳng định đã xác minh.
- Danh sách cả hai profile đã bổ sung Khách sạn Athena theo thông tin chủ thiệp: xe máy, 24/24, 5.000 đ, đi bộ xa hơn; source owner-provided, chưa xác minh độc lập.
