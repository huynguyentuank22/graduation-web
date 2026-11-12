# Phase 09 — V2 Portraits and polish (Phase C) — Tasks

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

- [x] Kiểm kê neutral/happy, mapping và ảnh còn thiếu; xác định nguồn portrait đã duyệt.
- [x] Chuẩn bị danh sách art ưu tiên và prompt tham chiếu SPEC-v2 mục 8.2, không tự coi checklist là lệnh gen ảnh.
- [ ] Nhận/duyệt playful, sheepish, thoughtful, empathetic; ghi identity/crop/alignment/alpha/kích thước thực tế.
- [x] Thêm mapping cho ảnh thật; kiểm tra node mood hiển thị đúng và fallback thiếu mood/tải lỗi.
- [x] Các mood excited, surprised, grateful, warm được ghi tùy chọn và tình trạng thực tế.
- [ ] Kiểm tra desktop/mobile hẹp, xoay màn hình, virtual keyboard không che Gửi, focus/Tab/Enter/Space và cursor.
- [ ] Kiểm tra typewriter, dấu tiếng Việt, contrast, reduced motion, loading và lỗi/fallback.
- [x] Kiểm tra skip/replay hủy pending request và không còn loading treo; không xuất hiện portrait viewer.
- [x] Hồi quy 8 tổ hợp, custom và offline fallback sau tích hợp art/UI.
- [x] Xác nhận thiệp hai lễ, Maps, BG-01 phủ tối và fit viewport không hồi quy; event.json giữ nguyên.
- [ ] Ghi preview/test/build, danh sách art còn mở và bàn giao; deploy production chỉ trong yêu cầu riêng.
