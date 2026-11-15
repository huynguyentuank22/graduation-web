# Phase 25 — QA, cutover và bàn giao

Trạng thái: chỉ docs. Phụ thuộc 21–24; chưa có kết quả Supabase runtime.

- [ ] Ma trận hai site × ba nhóm × valid/invalid/inactive/default; link cũ và xưng hô/đầu câu/option đúng.
- [ ] E2E context → session → lựa chọn → story/quickView → completion → DB → admin; thử ba nhánh attendance và replay.
- [ ] Chứng minh anon/non-admin/cross-profile không đọc hoặc ghi trái phép; API key bypass RLS vẫn scope đúng; logout/thu hồi membership có hiệu lực phù hợp.
- [ ] Offline/retry/trùng/out-of-order/nhiều tab/đổi query/revision; summary và first completion đúng, DB outage không chặn thiệp.
- [ ] Regression sáu viewport, khung thoại/portrait/chevron/toolbar, nền mobile, contacts, keyboard/focus/reduced motion; ghi rõ phần thiết bị thật/screen reader chưa thử.
- [ ] Đối chiếu import thật và link theo profile ở nơi riêng tư, không PII trong artifact public; scan bundle/log/export.
- [ ] Thử migration sạch, backup/restore và rollback ứng dụng; không xóa lịch sử đã thu khi quay lại registry cũ.
- [ ] Chốt retention, thông báo lưu dữ liệu, admin accounts/URL và chi phí trước launch; tài liệu env lấy từ SDK thực tế, không bịa credentials.
- [ ] Chuẩn bị preview review và runbook cutover hai project; chỉ push/cấu hình remote/deploy/bật tracking khi được giao rõ.
- [ ] Sau launch được giao, smoke test production hai domain và quyền admin; kết quả ghi bằng chứng, thời gian, revision, giới hạn và phương án tắt ghi.

Hoàn thành docs hiện tại không đồng nghĩa đã nghiệm thu các checklist trên.
