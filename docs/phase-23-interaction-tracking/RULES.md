# Phase 23 — Quy tắc

- input_result phải trỏ tới custom_input cùng phiên, chỉ có một kết quả và retry giữ nguyên metadata. Hủy phải ghi vào phiên cũ trước khi Home tạo phiên mới; không tự thêm response khi hủy. node_view chỉ nhận sourceNodeId thuộc snapshot node hiện tại. Cả hai không làm đổi node, RSVP hoặc điều kiện completion.

- Dữ liệu mô tả hoạt động trên link, không xác thực người thật và không xác nhận có mặt tại lễ.
- Không nhận cờ completed/recipient ID/profile tùy ý từ client để cập nhật thẳng summary.
- Hoàn tất lần đầu không bị reset bởi Home, chơi lại, sửa đại từ hay thay revision; có provenance revision/session.
- Dữ liệu DB không tự ép người xem trên thiết bị mới nhảy tới màn cũ; bản đầu phục hồi màn hình bằng local checkpoint hiện hành.
- Không gộp default thành một người nhận chung. Theo yêu cầu 16/11, lưu thống kê ẩn danh bằng bảng phiên/events riêng khi tracking bật; không ghi vào recipient_progress. Không lưu IP/fingerprint/URL gốc. Phiên ẩn danh và events giữ 90 ngày; admin tách riêng số lượt với số người nhận, không khẳng định người duy nhất.
- Retry cùng event_id không đếm thêm; event cũ không ghi đè lựa chọn mới hơn. Thứ tự nhiều tab phải có quy tắc server test được.
- Ghi nhận không chặn animation/flow; DB outage không khôi phục lỗi viewport/khung thoại.
- Theo yêu cầu tiếp theo của chủ thiệp, không hiện popup lưu lựa chọn/tiến trình hoặc nút Đã hiểu. Bỏ popup không tắt tracking; giữ retention 90 ngày. Thông báo lỗi lookup cá nhân hóa là trạng thái lỗi riêng. Không tự gửi thông báo/email hoặc bật production từ checklist.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.

- 17/11: Toolbar invitation Continue theo vị trí pre/post, tracking cùng phiên với cạnh invitation_shortcut. Contract/regression: phase-14-v3-navigation-ui/INVITATION-CONTINUE.md.
