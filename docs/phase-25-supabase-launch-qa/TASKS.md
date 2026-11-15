# Phase 25 — QA, cutover và bàn giao

Trạng thái: QA local/hosted đã có [RESULTS](RESULTS.md) và [OPERATIONS](OPERATIONS.md). Production smoke test, push/deploy, thiết bị thật và hosted restore còn mở.

- [x] Ma trận hai site × ba nhóm × valid/invalid/inactive/default; link cũ và xưng hô/đầu câu/option đúng.
- [x] E2E context → session → lựa chọn → story/quickView → completion → DB → admin; thử ba nhánh attendance và replay.
- [x] Chứng minh anon/non-admin/cross-profile không đọc hoặc ghi trái phép; API key bypass RLS vẫn scope đúng; logout/thu hồi membership có hiệu lực phù hợp.
- [x] Unit/integration retry/trùng/out-of-order/phiên cũ/đổi query/revision; summary và first completion đúng, client queue không chặn flow. Chưa diễn tập offline thực địa trên nhiều điện thoại.
- [x] Regression sáu viewport, khung thoại/portrait/chevron/toolbar, nền mobile, contacts, keyboard/focus/reduced motion; phần thiết bị thật/screen reader chưa thử ghi trong RESULTS.
- [x] Đối chiếu import thật và link theo profile ở nơi riêng tư, không PII trong artifact public; scan bundle/log/export.
- [ ] Thử migration sạch, backup/restore và rollback ứng dụng; không xóa lịch sử đã thu khi quay lại registry cũ.
- [x] Chốt retention 90 ngày, notice, admin account/local URL và giá project lúc tạo; env theo SDK thực tế. Production URL là /admin sau launch được giao.
- [x] Chuẩn bị preview private và runbook cutover hai project; chưa push/cấu hình Vercel/deploy từ checklist.
- [ ] Sau launch được giao, smoke test production hai domain và quyền admin; kết quả ghi bằng chứng, thời gian, revision, giới hạn và phương án tắt ghi.

Chỉ đánh dấu theo RESULTS; không dùng kết quả local để đánh dấu production/thiết bị thật.
