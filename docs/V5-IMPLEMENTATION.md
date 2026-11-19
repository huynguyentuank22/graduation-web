# V5 — Kế hoạch dashboard quản trị

**Bổ sung mốc release đã giao và áp hosted19/11:** Dashboard chỉ lấy tiến trình/RSVP/default trong sinceRelease từ23:52 ngày16/11/2026 UTC+7; total/sent/unsent giữ hiện tại. Trường V5 top-level tiếp tục giữ nghĩa trước mốc để tương thích. Aggregate riêng và trigger giữ số liệu cá nhân khi log90ngày được dọn. [Contract release](phase-33-v5-dashboard-summary/RELEASE-START.md) ưu tiên tại các điểm thay đổi này.

Nguồn yêu cầu: [SPEC-v5](SPEC-v5.md), kế thừa [SPEC](SPEC.md), [quy ước](AGENTS.md) và [quy tắc admin hiện hành](phase-24-admin-monitoring/RULES.md).

**Trạng thái 19/11/2026: đã triển khai/kiểm thử local và apply migration hosted theo yêu cầu.** Migration additive `20261119033654_admin_dashboard_v5_summary.sql` được hosted ghi nhận version `20261119034712`; aggregate Huy/Lina và quyền function đã kiểm tra. Renderer `src/admin/summary.js` và hồi quy đã có. Xem [RESULTS](phase-35-v5-dashboard-qa/RESULTS.md) và [OPERATIONS](phase-35-v5-dashboard-qa/OPERATIONS.md). Chưa commit, push hoặc deploy UI. Không sửa SPEC-v5 của chủ thiệp để hợp thức hóa phương án khác.

## 1. Lộ trình

| Phase | Đầu ra dự kiến | Phụ thuộc | Tài liệu |
| --- | --- | --- | --- |
| 32 — Contract số liệu | Định nghĩa hai tập RSVP, schema additive, trạng thái dữ liệu/lỗi và ma trận nghiệm thu | SPEC-v5; baseline admin | [Tasks](phase-32-v5-dashboard-contract/TASKS.md) · [Rules](phase-32-v5-dashboard-contract/RULES.md) · [Plans](phase-32-v5-dashboard-contract/PLANS.md) |
| 33 — Summary backend | Migration mới cho cùng RPC, aggregate đúng tập, test DB/API và quyền | Contract 32 | [Tasks](phase-33-v5-dashboard-summary/TASKS.md) · [Rules](phase-33-v5-dashboard-summary/RULES.md) · [Plans](phase-33-v5-dashboard-summary/PLANS.md) |
| 34 — Dashboard UI | Hai section, donut, sáu KPI, hai thanh RSVP, responsive/accessibility | Contract 32; tích hợp thật cần 33 | [Tasks](phase-34-v5-dashboard-ui/TASKS.md) · [Rules](phase-34-v5-dashboard-ui/RULES.md) · [Plans](phase-34-v5-dashboard-ui/PLANS.md) |
| 35 — QA và bàn giao | Regression, số đo, bằng chứng hai profile, runbook phát hành/rollback | 33 + 34 | [Tasks](phase-35-v5-dashboard-qa/TASKS.md) · [Rules](phase-35-v5-dashboard-qa/RULES.md) · [Plans](phase-35-v5-dashboard-qa/PLANS.md) |

Thứ tự: **32 → 33 → 34 → 35**. Có thể chuẩn bị fixture và thiết kế UI từ contract, nhưng không coi mock chart là chứng minh query đúng. Task A trong SPEC tương ứng 32–33; Task B/C tương ứng 34; Task D tương ứng 35.

## 2. Phạm vi

- Chỉ dashboard tổng quan admin, aggregate summary, test và tài liệu liên quan.
- Không sửa website khách, graph/copy, tracking/RSVP ingest, event, bãi xe, lời chúc hoặc giao diện bảng lưu bút. Giữ chức năng admin gần đây: bảng gộp hai nguồn, filter tự chạy/cache trang, lịch sử hội thoại, nhật ký, thêm/quản lý lời chúc.
- Không thêm định danh khách lâu dài, gộp tên tự khai thành người duy nhất, thư viện biểu đồ nặng hoặc dịch vụ mới.
- Không lấy số ví dụ trong SPEC làm dữ liệu thật; các object mới trong JSON ví dụ có số 0 chỉ để minh họa schema.

## 3. Contract bàn giao

Endpoint vẫn là `GET /api/admin?action=summary&profile=huy|lina`, cùng RPC `invitation_admin_summary(p_actor,p_profile)`.

| Nhóm | Mẫu số | RSVP được tính | Nhóm chưa trả lời |
| --- | --- | --- | --- |
| Link cá nhân hóa | Tổng recipients trong profile có `sent_at IS NOT NULL` | Latest choice yes/maybe/no của đúng tập đã gửi, join đầy đủ profile và recipient ID | `sentRsvp.base - yes - maybe - no` |
| Link mặc định | Phiên cùng profile, `started_at >= now()-interval '90 days'`, `invitation_opened=true` | Latest choice yes/maybe/no trong đúng tập phiên đã mở thiệp; không yêu cầu completed | `anonymous.openedRsvp.base - yes - maybe - no` |

Giữ nguyên **tất cả trường legacy** và ngữ nghĩa hiện hành, kể cả các trường ngoài ví dụ SPEC như `active`. Bổ sung `sentRsvp: {base,yes,maybe,no}` và `anonymous.openedRsvp: {base,yes,maybe,no}`. Các trường legacy yes/maybe/no vẫn đếm theo tập cũ; UI V5 chỉ dùng các object mới cho thanh RSVP. Summary không có PII.

Các bất biến: `total=sent+unsent`; `sentRsvp.base=sent`; `anonymous.openedRsvp.base=anonymous.invitation`; mỗi tập có `responded<=base` và `yes+maybe+no+unanswered=base`. Mọi count là số nguyên không âm. Không bắt `invitation=completed`, không cộng ba KPI tương tác thành tổng.

Thiếu object mới không được suy ra từ các count RSVP legacy hoặc coi như zero thật. Hiển thị lỗi schema và retry an toàn; các phần có dữ liệu hợp lệ/bảng danh sách vẫn dùng được. Count sai bất biến phải được phát hiện, không dùng clamp để che lỗi.

## 4. Baseline cần đối chiếu lúc triển khai

- `src/admin/main.js`: `renderSummary`, `loadSummary`, `load`, dashboard containers; hiện có card legacy và cơ chế generation/abort/profile.
- `src/admin/styles.css`: `.stats`, `.stat` và nhiều modal dùng chung; CSS V5 phải có scope riêng.
- `api/admin.js`: summary có guard hiện hành, một RPC và `Server-Timing`; không làm tăng số request vì vẽ chart.
- `supabase/migrations/20261116170556_admin_summary.sql`: baseline RPC. Tạo migration mới, không sửa lịch sử migration đã apply.
- `tests/database.test.js`, `tests/admin-summary-api.test.js`, `scripts/verify-admin-performance.mjs`, `scripts/verify-admin-sent.mjs`: có assertion card legacy/mocks; cập nhật có chủ đích, giữ các kiểm tra nghiệp vụ/quyền.
- `docs/phase-24-admin-monitoring/PERFORMANCE.md`: baseline hiệu năng/quyền. Những kết quả trước V5 không phải evidence V5.

## 5. Gate và phát hành dự kiến

1. Contract: định nghĩa tập, schema, case 0/lỗi rõ ràng; đánh giá mọi mock đang phụ thuộc 10/6 card.
2. Backend: DB sạch từ toàn bộ migrations, fixture phân biệt legacy/mới, kiểm tra RLS/EXECUTE/API và một RPC.
3. UI: donut/legend/sáu KPI/hai RSVP đúng dữ liệu; keyboard, screen reader, mobile và zoom 200%; filter không đổi summary.
4. QA: các case SPEC §8 có bằng chứng; không hồi quy V1–V4; build hai profile và kết quả ghi đúng môi trường.
5. Khi được giao phát hành: xác nhận project/environment, migration additive trước code UI; đọc so sánh count trong cùng snapshot; rollout UI sau khi API có object mới. Rollback code về bản cũ vẫn đọc được trường legacy, giữ migration additive; không drop RPC hoặc sửa dữ liệu để rollback.

Đối chiếu hosted và apply migration V5 đã được giao riêng và hoàn tất. Không tạo fixture thật hoặc sửa dữ liệu khách. Commit, push và deploy UI vẫn cần phạm vi phát hành tương ứng.
