# Kết quả Supabase và admin — 15/11/2026

## Trạng thái thực tế

Đã triển khai phase 21–24 và QA local ↔ Supabase thật của phase 25. Chưa push/deploy ứng dụng hay cấu hình environment trên hai project Vercel. Không gọi việc đã chạy local là đã launch hai domain.

- Project chung **grad-web**, ref `geglpotpsohriwzrnamq`, region Singapore `ap-southeast-1`; công cụ Supabase báo giá project lúc tạo là **0 USD/tháng**. Đây không phải cam kết chi phí tương lai nếu đổi gói hoặc vượt giới hạn.
- Chủ thiệp tự tạo Auth user, đã cấp owner hai profile. Không đổi mật khẩu, không tạo thêm tài khoản thật hoặc gửi email. Key chỉ trong private config hoặc environment server.
- Đã áp dụng bốn migration, import sau preview/diff: **58 Huy + 64 Lina**. Tái import không tự mở lại người đã disable; code bất biến, chỉnh sửa có version conflict và audit.
- Lookup DB là nguồn chính ở local. Không có fallback file âm thầm khi DB lỗi; friend mặc định không được ghi thành recipient chung.
- Trang `/admin`: login/logout/refresh cookie HttpOnly, scope profile và membership kiểm tra mỗi request; tìm kiếm/phân trang/lọc trạng thái/nhóm/tiến trình/attendance; CRUD không hard-delete, xem lịch sử theo session/revision, export CSV, signed import preview/apply, audit và quản lý quyền owner/editor/viewer.
- Khách không phải đăng nhập. Opaque session token ngẫu nhiên lưu **sessionStorage của từng tab**, gửi header cùng-origin, hash ở DB, hết hạn 7 ngày. Đây là quyết định triển khai thay đề xuất cookie khách: tránh phiên ở tab khác ghi đè nhau. Cookie HttpOnly vẫn dùng cho admin. Token không nằm trong URL; browser không truy cập trực tiếp bảng nghiệp vụ.
- Tracking dùng graph snapshot IDs/edges và revision. Không lưu raw tự nhập, IP/fingerprint hoặc tên trong queue. Request thiếu Origin hoặc sai session/profile bị chặn; server không nhận cờ completed từ client.
- Người xem bắt đầu giữa luồng khi chưa có phiên server cũ được ghi là lượt resume, không giả lập đã đi hết lần đầu; chơi lại từ đầu mới đủ điều kiện complete. Thiết bị mới không tự nhảy màn theo DB.
- Offline/retry idempotent theo event UUID, queue tối đa 200 event/lượt, 10 lượt chưa gửi, TTL local 24 giờ. Khi hết giới hạn/phiên bị thu hồi/revision hoặc thứ tự xung đột, dừng ghi phiên đó thay vì gán nhầm; flow vẫn chạy. Thứ tự nhiều phiên dựa thời điểm tạo phiên server, event đến muộn của phiên cũ không ghi đè lựa chọn của phiên mới hơn.
- Mốc hoàn tất đầu bất biến. Home tạo lượt mới, giữ lịch sử/summary. QuickView không giả lập hoàn tất story. Ghi nhận bắt đầu khi có tương tác, không vì GET/prefetch.
- Đã bỏ popup tracking/nút Đã hiểu theo yêu cầu tiếp theo của chủ thiệp; tracking giữ nguyên. Lỗi lookup cá nhân hóa vẫn có thông báo lời chào chung riêng. Tracking local đã bật theo chỉ đạo tiếp tục và phương án retention 90 ngày được đề xuất.
- Cron `graduation-history-retention` chạy `0 20 * * *` UTC (03:00 Asia/Saigon): xóa events/audit chi tiết quá 90 ngày, xóa session cũ trừ tối thiểu provenance của first completion; session provenance được scrub graph/token. Recipients và summary không tự xóa.

## Bằng chứng kiểm tra

- `npm test`: **41/41 pass**. Postgres nhúng PGlite tạo lại schema/migration sạch, test grants/RLS, cross-profile, quyền mutation, atomic batch, version conflict, duplicate event, token sai, edge sai, sequence, inactive, late old session, immutable first completion, retention giữ summary và không bỏ owner cuối. Test mất acknowledgement mạng kiểm tra retry giữ nguyên UUID và flow vẫn chuyển node.
- Recorder unit test có request đang bay khi replay: queue/token không trộn. Test import giữ inactive và con/mẹ, signature bị sửa, CSV injection, Origin guard và tắt tracking thì không ghi dữ liệu. Theo bổ sung 16/11, default bật tracking được lưu theo phiên ẩn danh riêng.
- `npm run test:supabase`: đã pass browser → API local → Supabase hosted thật trên Huy/Lina × ba nhóm, ba nhánh yes/maybe/no, completion, replay/quickView, Auth login/logout và admin list. Các ca mở rộng gồm save/disable, stale edit 409, import preview signature/apply, thu hồi membership có hiệu lực ngay và anon không đọc recipients. Sau đó `node scripts/verify-supabase.mjs --admin-only` pass cả hai profile, bổ sung accessibility label cho selector Website và chụp/kiểm tra admin desktop/mobile bằng fixture ẩn danh.
- Regression `test:ui` trên cả hai profile: sáu viewport 1440×900, 1366×768, 390×844, 320×568, 844×390, 390×1000; khung/chevron/toolbar/nền/contacts và lựa chọn hiện đồng thời sau typing, keyboard/reduced motion và hủy request.
- Test hosted chỉ tạo fixture/account QA ẩn danh, xóa đúng các UUID do test tạo trong finally. Không xóa/sửa khách thật, tài khoản hoặc mật khẩu chủ thiệp. Snapshot admin QA nếu tạo nằm trong `private/qa-previews/`, không commit.
- Advisor Supabase: `visit_sessions` RLS không có policy là deny-by-default có chủ đích, không cấp browser SELECT token hash; không mở quyền để dập thông báo INFO. Auth hiện báo chưa bật kiểm tra mật khẩu rò rỉ; chưa tự đổi gói hoặc tính năng có thể cần gói khác.

## Sửa lỗi tìm được trong QA

SQLSTATE `40001` gây PostgREST thử lại business conflict đến timeout. Migration `invitation_conflict_codes` đổi sang exception nghiệp vụ không retry; API trả 409 để admin tải lại, thay vì giả báo lưu thành công. Tests kiểm tra qua hosted API, không chỉ Postgres nhúng.

## Bổ sung 16/11 — thống kê default ẩn danh

- Migration `anonymous_default_statistics` đã áp dụng trên project grad-web (hosted version `20261115170638`); RLS + revoke toàn bộ quyền anon/authenticated trên hai bảng, ghi/đọc qua API server đã kiểm tra token/membership/profile.
- `npm test`: 43/43 pass, gồm default retry/reload/replay, graph/token/profile, RLS và retention xóa phiên/events ẩn danh sau 90 ngày mà không tạo recipient/progress.
- `node scripts/verify-anonymous.mjs`: pass hosted cả Huy/Lina, trình duyệt → API → DB mở thiệp/hoàn tất/lựa chọn; retry start không đếm trùng hoặc ghi đè tiến trình. Admin mobile hiển thị số thật từ API; viewer Huy không được đọc summary Lina. Fixture phiên và tài khoản test được xóa đúng UUID trong finally.
- Build Huy và Lina pass. Advisor không thêm WARN/ERROR mới; hai bảng ẩn danh RLS không policy là service-only có chủ đích, giống visit_sessions. Cảnh báo Auth mật khẩu rò rỉ là tồn tại trước thay đổi này.
- Chưa push/deploy code hai website; không backfill lượt default cũ.

## Production Hy — 16/11/2026

- Đã deploy và promote `dpl_3o49YKMBPo2BoLv5ysk6WiUqqvLT` lên https://grad.huynguyentuan.id.vn/admin; trạng thái READY, remote build khoảng 18 giây. Dùng source working tree, chưa commit/push.
- 43 test pass trước deploy. Bản production kiểm tra thực tế browser login, summary Hy/Lina và recipients qua API/DB, mobile 390px, logout xong API trả 401; private config/registry/.env trả 404. Tài khoản/membership QA tạo riêng và dọn đúng UUID; không dùng mật khẩu chủ thiệp.
- API thống kê default production đã ghi phiên fixture vào DB, sau đó xóa đúng fixture. Thiệp Hy 1440×900 vẫn neo đáy, không lỗi JavaScript. Logs runtime bản deploy không có error trong cửa sổ kiểm tra.
- CLI Vercel đã xác nhận project/owner/domain; connector Vercel trong phiên không trả project nên dùng CLI có sẵn đăng nhập. Không tắt Deployment Protection; kiểm tra staged deployment bằng `vercel curl`, rồi kiểm tra browser trên domain production.
- Lina chưa redeploy; admin trên domain Hy vẫn quản lý được dữ liệu Lina theo membership.

## Giới hạn / còn trước production Lina

- Domain Hy đã deploy/smoke test và cấu hình Vercel secrets như trên; domain Lina chưa deploy đợt này. Chưa chạy thử điện thoại thật/screen reader.
- Rate limit API hiện per-instance; không phải quota phân tán cứng trên nhiều Vercel workers. Auth còn có rate limit Supabase. Cần theo dõi usage và cân nhắc quota DB/Redis nếu traffic tăng.
- Activity trên link không chứng minh người đó thực hiện. Chưa thay 122 code hiện tại bằng token link ngẫu nhiên; không suy lựa chọn là có mặt tại lễ.
- First completion server cần quan sát lượt từ đầu; không nhập completion từ localStorage cũ như thể đã xác minh. Không backfill dữ liệu tương tác trước khi tracking được bật.
- Rollback/cutover runbook có ở [OPERATIONS.md](OPERATIONS.md); phục hồi backup hosted chưa diễn tập bằng restore project thật để tránh ảnh hưởng dữ liệu đã nhập. Test schema sạch/transaction rollback/retention đã có, không đồng nghĩa restore production đã thử.
