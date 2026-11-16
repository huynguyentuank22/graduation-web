# Phase 26 — Tải ảnh thiệp

- Áp dụng cả Huy/Lina, story card và quick view. Nút Tải ảnh thiệp đứng sau Tiếp tục/Đóng thiệp trong hàng nút.
- PNG chỉ gồm khung thiệp và nội dung, không actions, toolbar, dialog bản đồ hoặc sân trường. Bỏ hàng nút khỏi bố cục xuất.
- Giữ bố cục responsive đang xem; render ở kích thước trước transform với pixel ratio 2. Chưa làm bố cục xuất cố định.
- Chiều rộng gốc thiệp Huy desktop đang thử 800px; xuất ảnh đọc kích thước thực tế, không hardcode 840px. Lina 700px, mobile 500px theo CSS hiện hành.
- Mobile thử mốc chiều cao tính scale chung 900px để thiệp ngắn Lina không phóng lớn hơn Huy. Không đặt min-height thật; khi nội dung dài hơn mốc vẫn fit đủ. PNG bỏ transform nên không đổi độ phân giải/bố cục vì mốc scale này.
- Không đổi tiến trình, lựa chọn, tracking hoặc nội dung sự kiện khi tải ảnh. Không gửi thiệp lên dịch vụ ngoài.
- Chờ font/ảnh, khóa nút khi xuất; báo lỗi và cho thử lại. Không thay kích thước thiệp thật trong lúc xuất.
- Nhãn trạng thái/lỗi nằm trong UI data; không chứa tên người nhận trong tên file.
- PNG giữ tên người nhận từ ba vị trí cá nhân hóa đã render trên thiệp; không trở về copy “bạn” khi tải hoặc mở quick view. Tên không nằm trong filename hay localStorage bổ sung.
- iPhone/iPad chuẩn bị File trước thao tác bấm; gọi Web Share trực tiếp trong click khi được hỗ trợ để giữ user activation. Người dùng chọn Lưu hình ảnh/Lưu vào Tệp; không hứa tự ghi vào Photos. Thiếu Web Share dùng link download với file có sẵn. Hủy share không báo lỗi.
- Khi viewport đổi, chuẩn bị lại file theo bố cục mới; cache chỉ trong vòng đời thiệp đang mở. Raster icon và viền được vẽ trực tiếp trên canvas cuối để không phụ thuộc hình ảnh trong SVG foreignObject của Safari.
