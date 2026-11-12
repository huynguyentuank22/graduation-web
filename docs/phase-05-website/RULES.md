# Phase 05 — Rules

- Đây là website thiệp mời tương tác, không xây game engine, map hay nhân vật di chuyển.
- Không chứa nội dung hoặc đường dẫn ảnh trực tiếp trong UI nếu đã có data map.
- Nội dung chính phải đọc được khi animation bị bỏ qua hoặc ảnh không tải.
- Màn thiệp cuối dùng BG-01 phủ tối; thiệp căn giữa, tự scale vừa viewport cả hai chiều và không cuộn theo yêu cầu mới của Huy.
- Không hiển thị giờ, phòng, địa chỉ hoặc xác nhận tham dự chưa được duyệt.
- Câu hỏi mời hiển thị lịch cả hai lễ từ event.json cùng các lựa chọn trả lời ngay trong một node choice; không thêm bước Tiếp tục trước lựa chọn.

- Điều chỉnh mới: câu hỏi mời chỉ nhắc ngày giờ hai buổi trong lời thoại tự nhiên, lấy từ event.json; không hiện tên lễ hay khung lịch riêng. Giữ hai lựa chọn trả lời ngay dưới câu hỏi.
