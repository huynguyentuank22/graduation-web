# Phase 34 — Rules

- Legend RSVP: mỗi mục có box viền mảnh, padding10px 12px và góc bo8px; nhãn/tỷ lệ trái, số căn phải như ban đầu. Giữ gap giữa các box để phân biệt mục.

- Cụm donut và chú thích gửi thiệp căn giữa theo chiều ngang trong panel; tiêu đề giữ căn trái.

- Bố cục cập nhật theo ảnh tham chiếu19/11: donut và chú thích nằm cạnh nhau; KPI cá nhân xếp dọc với số bên phải; RSVP header tiêu đề/mẫu số bên trái, tổng trả lời bên phải; legend nhãn/tỷ lệ trái, số phải. Giữ màu sáng và gap10px giữa summary panels/bảng, responsive không mất dữ liệu.
- Quyết định mốc release19/11: UI lấy tiến trình/RSVP/default từ sinceRelease, giữ total/active/sent/unsent hiện tại; hiện statisticsStartedAt theo UTC+7. Thiếu object hoặc mốc không hợp lệ phải báo lỗi/retry, không fallback vào count trước release. Không lọc bảng hoặc sửa lịch sử khách theo mốc dashboard.

- Chỉ render summary V5; không refactor rộng main.js hoặc thay giao diện bảng/modals/khách mời để đạt bố cục.
- Donut và chú thích tình trạng gửi chỉ tính link cá nhân đang hoạt động: đã gửi dùng activeSent, chưa gửi dùng active trừ activeSent, mẫu số dùng active. KPI cá nhân hóa dùng total; KPI default mở/hoàn tất dùng visits. RSVP dùng object với base riêng.
- Luôn hiện text count/nhãn và mẫu số, giữ vi-VN; tỷ lệ hiển thị 1 chữ số thập phân, thanh dùng giá trị gốc. Tổng % đã làm tròn có thể lệch 0,1, không sửa count để ép tổng100.
- Base=0 hiện thông báo trống, không NaN/Infinity và không vẽ vùng 100% chưa trả lời. Segment0 không có khoảng màu giả.
- Schema thiếu hoặc responded>base là lỗi dữ liệu; không clamp, không dùng legacy để chữa, không hiển thị số hợp lệ giả. Cho retry và giữ bảng danh sách khả dụng.
- CSS có namespace summary V5, không sửa bừa .panel/.stats dùng chung. Không thêm chart package khi DOM/CSS/SVG đáp ứng được.
- Text/aria phải truyền đạt cùng thông tin như hình; biểu đồ tĩnh không tạo thêm tab stop vô ích, mọi controls vẫn dùng bàn phím/focus hiện hành.
- Không lưu summary/PII vào localStorage/CDN; không dùng tên tự khai để định danh khách. Cơ chế response generation/profile được giữ nguyên.
