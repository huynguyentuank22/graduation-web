# V4 — Kế hoạch triển khai bảng lưu bút

Nguồn yêu cầu: [SPEC-v4](SPEC-v4.md), ưu tiên tại phần guestbook, bốn icon và lời giới thiệu toolbar. Các yêu cầu khác kế thừa [SPEC](SPEC.md), [SPEC-v3](SPEC-v3.md) và thay đổi chủ thiệp đã duyệt.

**Trạng thái 17/11/2026: đã giao triển khai phase27–30.** Code đang ở local; ba migration additive đã apply vào grad-web. Bộ ba ảnh đã chuyển/đổi tên, không gen lại hoặc thay byte nguồn. **Gửi hợp lệ công khai ngay, admin ẩn sau nếu cần** theo điều chỉnh mới nhất của chủ thiệp. Chưa push/deploy. Xem [RESULTS](phase-30-v4-guestbook-integration-qa/RESULTS.md) và [OPERATIONS](phase-30-v4-guestbook-integration-qa/OPERATIONS.md). Thay đổi dòng kết thúc trước V4 vẫn được giữ.

## 1. Lộ trình

| Phase | Đầu ra | Phụ thuộc | Tài liệu |
| --- | --- | --- | --- |
| 27 — Contract và UX | API/DTO, ownership, moderation, wireframe, asset brief, các quyết định còn mở | SPEC-v4 và baseline repo | [Tasks](phase-27-v4-guestbook-contract/TASKS.md) · [Rules](phase-27-v4-guestbook-contract/RULES.md) · [Plans](phase-27-v4-guestbook-contract/PLANS.md) |
| 28 — Supabase và API | Migration mới, create/list/edit/owner read, rate limit chung, quản trị/audit, tests DB/API | Contract phase 27 | [Tasks](phase-28-v4-guestbook-backend/TASKS.md) · [Rules](phase-28-v4-guestbook-backend/RULES.md) · [Plans](phase-28-v4-guestbook-backend/PLANS.md) |
| 29 — Frontend và art | Toolbar thứ tư, board/composer, ký tên/ẩn danh, sửa bài, admin UI, asset đã kiểm tra | Contract 27; tích hợp thật cần 28; art chuẩn bị song song | [Tasks](phase-29-v4-guestbook-ui-assets/TASKS.md) · [Rules](phase-29-v4-guestbook-ui-assets/RULES.md) · [Plans](phase-29-v4-guestbook-ui-assets/PLANS.md) |
| 30 — Tích hợp và QA | Copy sáu bộ thoại, compatibility V3, QA hai site, vận hành/rollback, preview khi được giao | 28 + 29; bắt đầu thiết kế compatibility từ 27 | [Tasks](phase-30-v4-guestbook-integration-qa/TASKS.md) · [Rules](phase-30-v4-guestbook-integration-qa/RULES.md) · [Plans](phase-30-v4-guestbook-integration-qa/PLANS.md) |

Thứ tự: **27 → 28 → 29 → 30**. Asset review và thiết kế compatibility có thể làm sớm; không phát hành copy/graph trước khi giải quyết state migration. Chỉ triển khai phase được chủ thiệp giao tiếp theo.

## 2. Baseline đã đọc

- `src/main.js`: toolbar Home/Thiệp/Bãi xe; `settlePendingForOverlay` hủy input đang xử lý; có animation Tiếp tục và nút replay cuối hội thoại. Tái sử dụng các đường này, không viết engine mới.
- `src/experience/progress.js`: toolbar theo invitationOpened; checkpoint có flowRevision, revision không khớp hiện rơi về state mới. Không giả định chỉ đổi copy là không ảnh hưởng tiến trình.
- `src/experience/tracking.js`: queue theo profile/recipient/revision trong sessionStorage; không tự drain queue revision khác. Backend start hiện chỉ nhận revision hiện tại. Cần bàn giao revision có kiểm soát ở phase 30.
- `server/http.js`: `rateLimit` dùng Map từng instance; `bodyJson` đang trả 400 cho body quá lớn. API V4 cần hợp đồng 413 riêng mà không làm hỏng API cũ.
- `api/admin.js`/`server/admin-auth.js`: xác thực Auth và membership hiện hành; viewer đọc, owner/editor ghi. Không tạo admin riêng.
- `scripts/dev.mjs` có route API cố định: phase 28 phải nối `/api/wishes`, không chỉ tạo file rồi giả định local server tự nhận POST/PATCH.
- Hai profile có ba template friend/senior/junior và canonical conversation riêng. `post_toolbar_intro` hiện nói “3 nút”; importer có danh sách toolbar node riêng, cần tránh lần import sau ghi đè copy V4.
- `scripts/build.mjs` copy public/src và data theo profile; không cần thêm pipeline chỉ để copy PNG. Chưa có API/table/asset guestbook production được xác nhận trong lượt lập docs.

## 3. Phương án đã chọn khi triển khai

Contract và quyết định thực tế:

1. **Đã giao node riêng ngày17/11:** parking → post_toolbar_wishes → completion. Workbook senior/junior/friend!A70 có intro +4 hướng dẫn, phân cách bằng ↓; importer sinh sáu bộ thoại/canonical. Mapping revision theo full SHA, graph legacy giữ cạnh cũ cho queue/session cũ, checkpoint/completion không reset.
2. **Công khai ngay sau gửi hợp lệ** theo yêu cầu mới của chủ thiệp; DB default và RPC create đều published. Validation, honeypot và rate limit chung vẫn bắt buộc. Admin có thể ẩn hoặc giữ riêng; client không tự đặt status.
3. **Rate limit chung qua Postgres**: create 3 bài/10 phút/nguồn/profile, cooldown30s; edit20/mine60/list120 mỗi phút. HMAC đổi theo ngày UTC, TTL24h không dùng và cron hourly; không cần Redis.
4. **Bổ sung owner read riêng** để người gửi lấy version/status/body sau reload, kể cả pending. Dùng `POST /api/wishes?action=mine`, capability ở body, sameOrigin và no-store. Đây là phần hoàn thiện hợp đồng còn thiếu trong bảng endpoint minh họa của SPEC; không mở public GET pending, không cho token vào URL.
5. **Sửa bài giữ nguyên trạng thái:** published vẫn published, pending giữ pending, hidden không tự xuất hiện lại. created_at giữ nguyên. Admin ẩn/khôi phục bằng version hiện tại và có audit.
6. **Ẩn bài không đồng nghĩa xóa dữ liệu.** MVP endpoint chỉ moderation; không tự thêm hard-delete. Notice và quy trình xử lý yêu cầu xóa thật tại OPERATIONS.

Chi tiết: [Contract và quyết định](phase-27-v4-guestbook-contract/CONTRACT.md). Nếu thay đổi baseline khi chủ thiệp duyệt, cập nhật tài liệu trước khi đổi phạm vi code.

## 4. Không được đánh đổi

- Guestbook riêng theo profile server; `?to` chỉ gợi ý tên ký, không là danh tính hay quyền sở hữu. Mặc định Ẩn danh, tên NULL trên request/DB dù draft còn tên.
- Nội dung công khai tách interaction logs/JEV, không tự xác nhận RSVP, không advance graph. Mở khi input pending phải hủy đúng và giữ form hoạt động khi đóng.
- Public DTO chỉ bài published và whitelist trường; secret/hash/nonce/version private/moderation reason không được vô tình public.
- Capability ≥256 bit, hash server, idempotent POST và optimistic edit; không coi tên/IP là quyền sửa. Hết/mất capability thì không hứa phục hồi từ thiết bị khác.
- Enable RLS và không cấp direct table CRUD cho anon/authenticated. RPC nội bộ nếu dùng: service-only, hạn chế EXECUTE, search_path rõ; moderation kiểm tra actor/profile trong transaction.
- Không tự sửa Excel, gen ảnh, tạo cloud project, cài captcha, push/deploy production từ checklist. Preview/smoke ghi dữ liệu thật chỉ làm khi đã được giao phạm vi đó.

## 5. Gate bàn giao

| Gate | Bằng chứng cần có khi triển khai |
| --- | --- |
| Contract | Chốt status/edit/private owner-read, retention, chống spam, wireframe và asset reference |
| Backend | Rebuild DB sạch; deny direct access; idempotency/concurrency/profile isolation; API đúng DTO/status; limiter nhiều instance |
| UI | Bốn icon, composer dưới list, prefill an toàn, editing, error/retry; keyboard/mobile/safe area; art alpha/9-slice |
| Compatibility | V3 pre/post/end/queue qua revision; toolbar gate không bypass; copy cả sáu template; importer không ghi đè |
| Release | Regression V3+V4, screenshots, preview khi được giao, moderation runbook, rollback và chủ thiệp duyệt publish |

Test V4 mới gồm DB/API, revision/progress/queue, browser mock và hosted HTTP→DB→admin. Không dùng test V3 thay bằng chứng V4; lệnh/kết quả và giới hạn thiết bị/art tại RESULTS.
