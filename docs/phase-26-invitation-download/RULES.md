# Phase 26 — Tải ảnh thiệp

- Áp dụng cả Huy/Lina, story card và quick view. Nút Tải ảnh thiệp đứng sau Tiếp tục/Đóng thiệp trong hàng nút.
- PNG chỉ gồm khung thiệp và nội dung, không actions, toolbar, dialog bản đồ hoặc sân trường. Bỏ hàng nút khỏi bố cục xuất.
- Giữ bố cục responsive đang xem; render ở kích thước trước transform với pixel ratio 2. Chưa làm bố cục xuất cố định.
- Không đổi tiến trình, lựa chọn, tracking hoặc nội dung sự kiện khi tải ảnh. Không gửi thiệp lên dịch vụ ngoài.
- Chờ font/ảnh, khóa nút khi xuất; báo lỗi và cho thử lại. Không thay kích thước thiệp thật trong lúc xuất.
- Nhãn trạng thái/lỗi nằm trong UI data; không chứa tên người nhận trong tên file.
