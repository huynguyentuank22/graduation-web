# Phase 23 — Quy tắc

- Dữ liệu mô tả hoạt động trên link, không xác thực người thật và không xác nhận có mặt tại lễ.
- Không nhận cờ completed/recipient ID/profile tùy ý từ client để cập nhật thẳng summary.
- Hoàn tất lần đầu không bị reset bởi Home, chơi lại, sửa đại từ hay thay revision; có provenance revision/session.
- Dữ liệu DB không tự ép người xem trên thiết bị mới nhảy tới màn cũ; bản đầu phục hồi màn hình bằng local checkpoint hiện hành.
- Không gộp default thành một người nhận chung. Không lưu raw tự nhập/IP/fingerprint trong phase này.
- Retry cùng event_id không đếm thêm; event cũ không ghi đè lựa chọn mới hơn. Thứ tự nhiều tab phải có quy tắc server test được.
- Ghi nhận không chặn animation/flow; DB outage không khôi phục lỗi viewport/khung thoại.
- Không bật tracking production trước review thông báo và retention; không tự gửi thông báo/email.
