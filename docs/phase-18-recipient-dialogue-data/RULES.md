# Phase 18 — Quy tắc

- Bản nguồn hiện hành: `outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver2.0.xlsm`. Cả ba sheet dùng `playful` cho grad_news, invite_bridge_1 và invite_intro_2. Khác biệt em/Em và <em> ở senior không làm đổi cách xưng hô runtime. Câu lịch Lina dùng thứ theo ngày event.json, kết câu ạ cho senior và á cho friend/junior; giữ lịch riêng của Huy.

- Chỉ nguồn copy senior/junior/friend và registry Xưng hô. Không lấy Cay hoi thoai làm default/fallback.
- Không chạy macro hoặc ghi workbook khi chỉ được giao import/đọc; không force-add outputs để giải quyết CI.
- Cột H chọn nhóm; cột D–G chọn đại từ theo vai. Không đoán từ tên, giới tính, tuổi hoặc cách gọi thầy/mẹ.
- Không bỏ dòng theo số hàng mẫu cũ; header/ID/schema xác định dữ liệu. Số lượng kiểm kê không phải giới hạn.
- Thiếu copy hoặc token mơ hồ phải có báo cáo ô nguồn và cách giải quyết; không tự thay toàn văn bằng regex.
- Chỉ dùng portrait sẵn có; warm → neutral, excited → happy. Mood khác phải có mapping rõ hoặc neutral có cảnh báo.
- Không chép lịch, liên hệ hoặc assets từ một profile sang profile kia. Không suy ra RSVP đã gửi.
- Workbook phải thể hiện node lịch động `invite_intro_2` trước `invite_question`: I22 có lịch riêng từng profile, không chỉ ID. Snapshot `Tat ca node`/`Duong noi` phản ánh đủ sáu graph; vẫn chỉ là bảng review, không thay ba sheet nguồn hoặc event.json. Khi sync, chạy verifier đối chiếu node/option/đường nối để không bỏ sót copy sinh từ event.
- Chủ thiệp đã giao triển khai importer/JSON runtime; sau đó đã giao cập nhật workbook cho khớp lời chào theo cột C và các sửa vai xưng hô. Chỉ sửa ô liên quan, giữ nguyên phần macro/định dạng; không chạy VBA hoặc publish registry người nhận.
