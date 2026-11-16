# Phase 23 — Lịch sử tương tác và tiến trình

Trạng thái: đã triển khai/test local → hosted DB sáu tổ hợp; retention 90 ngày, local tracking bật, production chưa deploy. [Kết quả và giới hạn](../phase-25-supabase-launch-qa/RESULTS.md).

- [x] Chốt event allowlist/payload và milestone theo graph/revision, không theo số màn; GET/prefetch không tạo lượt xem.
- [x] Tạo session gắn recipient/profile hợp lệ; xác minh cookie/token phiên, Origin/CSRF, expiry và rate limit theo cách được kiểm thử.
- [x] API validate node/option/response ID và milestone; từ chối graph/revision lạ, session người khác/inactive, payload quá lớn.
- [x] Insert event + cập nhật summary atomic; unique event_id, retry idempotent, server time và xử lý thứ tự rõ ràng.
- [x] Lưu first_completed_at bất biến, last seen, first invitation và latest attendance; phân biệt story/quickView/replay và nhiều session.
- [x] Local checkpoint giữ trải nghiệm; hàng đợi offline giới hạn và backoff, không mất/gán nhầm event khi đổi ?to hoặc nhiều tab.
- [x] Lưu raw input 90 ngày theo yêu cầu 17/11, không thu PII dư thừa; chốt nội dung thông báo cho khách và thời hạn lưu trước production.
- [x] Test duplicate/out-of-order/network failure, Home/reload, revision đổi, revoked session, default/invalid không log cá nhân.
- [x] Test browser → API → DB → summary, không chỉ mock; DB lỗi không chặn web hoặc báo đã lưu thành công.

Hoàn thành khi lịch sử và summary đúng khi retry/replay; chưa có quyền bật production từ checklist.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.

- [x] 17/11: input_result + node_view, correlation UUID, outcome/variant trong admin và lịch sử phiên default; giữ nguyên RSVP/completion. Contract và regression: phase-24-admin-monitoring/CUSTOM-INPUT.md.
