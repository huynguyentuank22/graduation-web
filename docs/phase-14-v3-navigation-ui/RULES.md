# Phase 14 — Quy tắc

- Tại node end, dùng đúng icon UI-05-SOURCE 40×40 và vị trí nút mũi tên cũ (bottom 8px, right 12px, padding 2px). Nút cuối dùng primary-button giống nút continue để đồng bộ inline-flex, baseline và hover; text đặt sát bên trái ở right:100%, không đẩy icon. Cả dòng dùng handler Home, bàn phím/focus và vùng chạm ≥44px. Chừa khoảng dưới lời kết để không chồng chữ; ẩn ở node khác.

- Dùng state/controller phase 13; không để handler hoặc hash tự nhảy bỏ qua guard.
- Giữ giao diện RPG và sizing phase 11 đã duyệt; không thay hình dạng panel chỉ để chứa nội dung V3.
- Toolbar hiển thị sau lần story Continue đầu; trong replay sau completion vẫn hiện. Story card có thể che toolbar theo SPEC.
- Home phát lại từ đầu và giữ toolbar; không hiển thị Bỏ qua. Icon Thiệp tại đoạn trước thiệp có Tiếp tục, dùng cùng animation để tới postInvitationStartNodeId. Tại đoạn xác nhận/sau đó có Đóng thiệp, giữ nguyên node. Escape luôn đóng về node gốc. Gate toolbar lần đầu giữ nguyên.
- Toolbar chỉ hiển thị icon, không có chữ bên dưới; giữ title, aria-label, focus và vùng chạm ≥44px. Ảnh lỗi thì hiện nhãn dự phòng.
- Mở overlay không thay node, không reset choice; chỉ nút Tiếp tục ở đoạn trước thiệp chuyển qua invitation tới hậu thiệp. Bản đồ trong quickView không được đóng nhầm cả thiệp.
- Copy/empty-state/nhãn nằm trong data; đường dẫn ảnh qua manifest, không hardcode theo tên người.
- Phase 26 bổ sung Tải ảnh thiệp cạnh Tiếp tục/Đóng thiệp. Tải chỉ xuất khung/nội dung, không chuyển node hoặc đóng quick view; lỗi xuất cho thử lại.
- Animation 300–500 ms là gợi ý, không phải gate chức năng; không chờ animation vô hạn.
- Không đổi event links, phone contacts hay tạo backend; địa điểm parking chỉ nhập từ thông tin chủ thiệp cung cấp. Panel parking hiển thị ảnh map campus ở đầu danh sách, dùng cùng asset `INV-08-MAP` với thiệp; bấm ảnh mở sơ đồ lớn để phóng to, đóng bằng nút, bấm nền hoặc Escape. Sắp xếp các bãi theo `distanceToA5Meters` tăng dần, bãi thiếu khoảng cách ở cuối. Kẻ đường phân cách sau link Maps cuối cùng và trước nút Đóng. Chỉ hiển thị khoảng cách A5 khi profile có số mét do chủ thiệp cung cấp; dưới 1.000 m hiển thị mét, từ 1.000 m hiển thị km. Giờ/giá là tham khảo, giá chưa biết để null; không tự khẳng định đã xác minh.
- Danh sách cả hai profile đã bổ sung Khách sạn Athena theo thông tin chủ thiệp: xe máy, 24/24, 5.000 đ, đi bộ xa hơn; source owner-provided, chưa xác minh độc lập.
