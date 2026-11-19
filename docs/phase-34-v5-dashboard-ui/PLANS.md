# Phase 34 — Plans

1. Nhận contract32 và fixture33; kiểm kê các node/container mà loadSummary/error/retry đang tham chiếu trước khi đổi renderer.
2. Làm validation/formatPercent/zero state trước chart; test payload thiếu object mới, sai base, số âm và responded vượt base.
3. Dựng helper donut, KPI, thanh RSVP dùng chung; bốn legend không bị ẩn khi segment nhỏ/zero. Thêm accessible text ngay lúc dựng DOM.
4. Tích hợp hai section vào renderSummary; không thay lifecycle request. Dùng mocks chỉ để phát triển, rồi kiểm tra với RPC local thật.
5. Làm CSS scoped desktop/tablet/mobile, sau đó kiểm tra zoom200%, keyboard/screen reader và các modal đang có.
6. Thay test selector card cũ có chủ đích: vẫn assert đúng counts/base, độc lập summary/list, mark-sent refresh, lỗi và response đến trễ.
7. Bàn giao screenshots, command/results và phần chưa kiểm tra cho phase35; không gọi preview deploy là production release.
