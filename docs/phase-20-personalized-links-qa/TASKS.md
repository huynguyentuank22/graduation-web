# Phase 20 — Kiểm tra cá nhân hóa và bàn giao link

Trạng thái: QA local và bảng link riêng đã hoàn tất; [RESULTS](RESULTS.md) ghi bằng chứng và phần chưa kiểm tra thiết bị thật/production. [OPERATIONS](OPERATIONS.md) ghi cách cập nhật và cấu hình registry.

- [ ] Ma trận Huy/Lina × senior/junior/friend, gồm reply JEV/fallback và yes/maybe/no hậu thiệp; copy/mood đúng sheet tương ứng.
- [ ] No-to dùng friend mới; to sai/rỗng/lặp query/mã profile khác không hiển thị tên/đại từ sai và không tạo namespace tùy ý.
- [ ] Kiểm tra từng vai: anh/chị/anh chị/thầy trong senior, anh/chị tự xưng ở junior, tui/tao/con trong friend theo registry; không tự đổi nhóm người nhận.
- [ ] Junior confirm options là lời khách; không đảo người sẽ đến. Senior End và các câu tự xưng không lộ placeholder cũ.
- [ ] Kiểm tra coverage mọi dòng recipient hợp lệ sau trim; mã duy nhất theo profile, có nhóm và đủ token. Dùng dữ liệu ẩn danh trong test/preview được commit.
- [ ] Reload, Home, quickView, parking, query thay đổi và request muộn không trộn context/progress; vẫn không có Bỏ qua.
- [ ] Tên có markup/ký tự đặc biệt chỉ hiện text; token thiếu/mood lạ có fallback chốt rõ, không crash hoặc lộ token.
- [ ] Giữ regression khung thoại, chân dung, chevron, toolbar vuông/icon-only, nền viewport và contacts; thử lời dài nhất ở các nhóm.
- [ ] Browser sáu viewport V3; build/test riêng hai profile, keyboard/overlay/focus/reduced motion. Ghi phần chưa kiểm tra thiết bị thật/screen reader.
- [ ] Kiểm tra dist/dev/API không expose toàn registry hoặc ghi danh bạ/raw input vào log; provider chỉ nhận dữ liệu cần cho intent.
- [ ] Xác nhận domain production cho từng profile; xuất bảng link gồm profile, mã, tên gọi, nhóm và URL đã encode. Không sửa workbook hoặc gửi tin nếu chưa được giao.
- [ ] Kiểm tra mỗi URL xuất resolve đúng người/nhóm; báo mã lỗi/dòng thiếu thay vì tự bịa hoặc bỏ dòng. Không coi bảng link là RSVP hoặc danh sách đã gửi.
- [ ] Lưu kết quả QA, preview ẩn danh, quyết định sai khác source và hướng dẫn cập nhật Excel/import/rebuild. Push/deploy/gửi link là bước được giao riêng.

Bàn giao: có bảng link riêng cho chủ thiệp, bằng chứng sáu tổ hợp và các giới hạn còn mở. Không tự công bố danh sách người nhận trong docs public.
