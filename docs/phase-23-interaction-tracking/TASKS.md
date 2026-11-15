# Phase 23 — Lịch sử tương tác và tiến trình

Trạng thái: chỉ docs. Phụ thuộc 21–22. [Contract](../SUPABASE-ADMIN-IMPLEMENTATION.md#5-định-nghĩa-tiến-trình-và-đồng-bộ).

- [ ] Chốt event allowlist/payload và milestone theo graph/revision, không theo số màn; GET/prefetch không tạo lượt xem.
- [ ] Tạo session gắn recipient/profile hợp lệ; xác minh cookie/token phiên, Origin/CSRF, expiry và rate limit theo cách được kiểm thử.
- [ ] API validate node/option/response ID và milestone; từ chối graph/revision lạ, session người khác/inactive, payload quá lớn.
- [ ] Insert event + cập nhật summary atomic; unique event_id, retry idempotent, server time và xử lý thứ tự rõ ràng.
- [ ] Lưu first_completed_at bất biến, last seen, first invitation và latest attendance; phân biệt story/quickView/replay và nhiều session.
- [ ] Local checkpoint giữ trải nghiệm; hàng đợi offline giới hạn và backoff, không mất/gán nhầm event khi đổi ?to hoặc nhiều tab.
- [ ] Không thu raw input/PII dư thừa; chốt nội dung thông báo cho khách và thời hạn lưu trước production.
- [ ] Test duplicate/out-of-order/network failure, Home/reload, revision đổi, revoked session, default/invalid không log cá nhân.
- [ ] Test browser → API → DB → summary, không chỉ mock; DB lỗi không chặn web hoặc báo đã lưu thành công.

Hoàn thành khi lịch sử và summary đúng khi retry/replay; chưa có quyền bật production từ checklist.
