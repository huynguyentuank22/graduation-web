# Phase 23 — Kế hoạch

1. Viết event/state contract và bảng expected summary cho story, quickView, replay, offline và nhiều thiết bị.
2. Thiết kế session + mutation authorization và atomic ingestion; thử bằng fixture trên DB thử nghiệm.
3. Gắn event ở hành động/milestone thực tế, không ở mỗi render; thêm queue và cancellation khi đổi context.
4. Chạy integration lỗi/trùng/thứ tự, rồi E2E tới DB và so history/summary; giữ regression V3.
5. Review thông báo cho khách, retention và behavior khi vô hiệu hóa; bàn giao data contract cho dashboard.
6. Theo yêu cầu 16/11: default/invalid/inactive ghi phiên ẩn danh riêng, retry start/event không đếm thêm. Server xác minh graph, profile, token và thứ tự; không nhận cờ hoàn tất từ client. Admin có khối 90 ngày riêng, cron xóa cả phiên/events; không suy danh tính hoặc gộp vào người nhận.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.

- [x] 17/11: input_result + node_view, correlation UUID, outcome/variant trong admin và lịch sử phiên default; giữ nguyên RSVP/completion. Contract và regression: phase-24-admin-monitoring/CUSTOM-INPUT.md.
