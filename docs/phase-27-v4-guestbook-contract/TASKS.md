# Phase 27 — Contract và UX bảng lưu bút

**Trạng thái: đã triển khai theo phạm vi giao ngày17/11; kiểm chứng và giới hạn tại [RESULTS](../phase-30-v4-guestbook-integration-qa/RESULTS.md).**

## Công việc

- [x] Xác nhận baseline hiện tại, giữ các sửa UI/flow đã duyệt ngoài V4; không dùng HEAD ghi trong SPEC như giả định repo chưa thay đổi.
- [x] Chốt public list/create/edit, owner read sau reload, DTO và lỗi theo [CONTRACT](CONTRACT.md); phân biệt công khai/pending/hidden.
- [x] Chốt moderation công khai ngay, guest edit không tự revive hidden, concurrency admin/guest và semantics POST retry khác payload.
- [x] Chốt quotas dùng chung instance, source key HMAC/TTL, hành vi outage và thời hạn notice; không lưu raw IP/fingerprint.
- [x] Chốt giới hạn Unicode body 2–500, tối đa 8 dòng; tên 1–80 khi ký, tên NULL khi ẩn danh; normalization hai phía thống nhất.
- [x] Wireframe desktop hai cột/mobile một cột, list cuộn và composer dưới; pending/mine/edit/conflict/error/refresh; keyboard và safe area.
- [x] Chốt tên gợi ý từ context.tokens.name, default không gợi ý “bạn”, cho sửa tự do và không cắt tên dài.
- [x] Chốt notice công khai/tên tự khai, lưu trữ không theo TTL tracking 90 ngày, quy trình yêu cầu ẩn/xóa và mất capability.
- [x] Review brief/ba nguồn chủ thiệp đã cung cấp và nền gỗ reuse; tham chiếu giấy đã có, cho phép source draft và không tuyên bố native production (ART-REVIEW).
- [x] Chốt bản đầu giữ graph IDs/edges, sửa copy hiện có; liệt kê revision/progress/queue cần compatibility ở phase 30.

## Điều kiện hoàn thành

- [x] Có contract và decision log đã chốt, không còn đường đọc bài riêng/version bị bỏ ngỏ.
- [x] Phase28/29 dùng chung payload/status/validation, phase30 có fingerprint và ma trận compatibility.
- [x] Kết quả có bằng chứng; art native và deployment giữ mục chưa nghiệm thu.
