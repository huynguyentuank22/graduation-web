# Hội thoại ver4.0

- Nguồn cay-hoi-thoai-v2-ver4.0.xlsm, SHA-256 bắt đầu `46d03627e5a2`.
- Đã cập nhật tám file hội thoại public cho Huy/Lina: ba nhóm mỗi profile và hai bản friend mặc định.
- Sửa câu hỏi mời, phản hồi trước thiệp, hướng dẫn toolbar và lời kết theo nguồn. Friend/invite_custom_day chuyển happy → playful; dùng asset sẵn có.
- Giữ ID, loại node, option, đường nối và điều kiện biến thể. Registry và DB không thay đổi; workbook chỉ đọc, không chạy macro.
- Source revision thay đổi nên checkpoint cũ được bỏ qua khi reload, như cơ chế hiện tại; dữ liệu đã ghi trong DB giữ nguyên.
- Verifier đối chiếu trực tiếp: 300 node và 42 biến thể khớp, hai bản mặc định khớp. 54 test đạt, gồm ghi lựa chọn và hoàn thành qua migrations DB local.
- Chưa push/deploy.
