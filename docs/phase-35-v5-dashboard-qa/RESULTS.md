# V5 — Kết quả triển khai local, 19/11/2026

## Bàn giao GitHub19/11

Chủ thiệp đã giao push toàn bộ thay đổi admin đang chờ. Trước commit đã chạy lại `npm test`89/89 và build Huy/Lina; dashboard browser đã qua sau thay đổi căn giữa chart. Migration ngày giờ lời chúc/V5/mốc release đã apply hosted. Các ghi chú chưa push ở các mục lịch sử bên dưới là trạng thái trước lượt bàn giao này; chưa xác minh kết quả CI/deployment từ push.

## Bổ sung mốc release, đã áp hosted19/11

Theo xác nhận chủ thiệp, migration `20261119040836_admin_statistics_release_start.sql` đã áp project grad-web: mốc23:52 ngày16/11/2026 UTC+7. Đã backfill aggregate riêng, không sửa/xóa dữ liệu gốc. Summary thêm statisticsStartedAt/sinceRelease, UI hiện mốc và chỉ đọc tập mới. Xem [contract release](../phase-33-v5-dashboard-summary/RELEASE-START.md).

Kiểm tra hosted bằng aggregate độc lập từ sessions/events trong cùng snapshot: cả Huy/Lina khớp tương tác, mở thiệp, hoàn tất và RSVP tập đã gửi. RLS bảng mới bật, anon/authenticated không đọc, service_role có quyền. Tại lần kiểm tra, default Huy138 phiên từ release so với220 toàn cửa sổ90ngày; Lina80 so với173. Số cá nhân có thể không giảm nếu các mã đã quay lại sau release. Đây là snapshot lúc kiểm tra, không phải số cố định.

`npm test`89/89 qua; test DB bổ sung chạy lại với service_role xác nhận ghi session/event qua trigger được. Browser dashboard/performance/sent đều qua; build Huy/Lina qua. Chưa push/deploy UI. Các kết quả87test dưới đây là lượt V5 trước bổ sung mốc, giữ để phân biệt lịch sử kiểm tra.

## Phạm vi đã làm

Cập nhật bố cục theo ảnh tham chiếu19/11: donut và legend gửi nằm cạnh nhau, ba KPI cá nhân xếp dọc với số bên phải; header RSVP và legend tách nhãn bên trái/số bên phải; khoảng cách panel10px. Đã chạy lại dashboard (320–1440px/CSS zoom200%/schema/zero) và sent UI owner/editor/viewer, đều qua; đã xem ảnh desktop/mobile mới. Số liệu và SQL không thay đổi.

- Phase32: đối chiếu contract với SQL/API/UI hiện hành; giữ mọi trường legacy, thêm `sentRsvp` và `anonymous.openedRsvp` với hai mẫu số độc lập.
- Phase33: migration `20261119033654_admin_dashboard_v5_summary.sql`, tạo bằng Supabase CLI. Cùng chữ ký RPC, SECURITY INVOKER, search_path rỗng, membership guard và EXECUTE chỉ service_role. LEFT JOIN giữ mã đã gửi chưa có progress; anonymous aggregate dùng cùng cutoff và không yêu cầu completed. API vẫn chỉ gọi một RPC.
- Phase34: `src/admin/summary.js` validate rồi render hai khối, một donut gửi thiệp, sáu KPI và hai thanh RSVP. Count/legend hiển thị tiếng Việt, tỷ lệ một chữ số thập phân; segment dùng tỷ lệ gốc. Không thêm dependency. CSS `.v5-*` tách khỏi bảng/modal.
- Phase35: cập nhật regression cũ theo layout mới và thêm script dashboard vào npm/CI. Không sửa guest/tracking/identity để phục vụ chart.

## Bằng chứng

Môi trường: Windows, Node24.11.1, PGlite rebuild toàn bộ migrations; Playwright Chromium qua Edge headless. API/browser sử dụng fixture giả, không chứng minh độ trễ hoặc count database production.

| Lệnh | Kết quả |
| --- | --- |
| `npm test` | 87/87 qua, gồm rebuild DB, RLS/execute, API guard và các regression hiện hành |
| `node --test --test-name-pattern='V5 summary' tests/database.test.js` | Qua sau khi thêm fixture Huy/Lina đều có dữ liệu để kiểm tra cách ly |
| `npm run test:admin-performance` | Qua: list/summary độc lập, lọc không tải lại summary, retry riêng, response cũ/profile/logout, nhật ký và thêm lời chúc |
| `npm run test:admin-sent` | Qua owner/editor/viewer: copy không đánh dấu gửi; bật/tắt cập nhật donut/base/unanswered; filter và profile |
| `npm run test:admin-dashboard` | Qua: nhãn/count đúng tập, 0,1% giữ tỷ lệ gốc, không segment giả khi0; text accessibility, Tab, schema thiếu/sai, retry, zero state; 320/390/600/768/900/1440px và CSS zoom200% |
| `npm run test:custom-input` | Qua gửi câu tự nhập và hiển thị admin an toàn |
| `npm run test:guestbook` | Qua mock API Huy/Lina, gửi/sửa/lưu lại/admin moderation |
| `npm run test:invitation-navigation` | Qua cả6 graph Huy/Lina × friend/senior/junior |
| `npm run test:invitation-download` với hai server local8061/8062 | Qua Huy/Lina tại1440px và390px, PNG/loại controls/giữ tiến trình/lỗi và retry |
| `npm run test:invitation-iphone` với hai server local8061/8062 | Qua WebKit mô phỏng iPhone Huy/Lina; gồm lỗi503 chủ động trong test rồi retry, không phải kiểm tra thiết bị thật |
| `INVITATION_PROFILE=huy npm run build`, tiếp theo `INVITATION_PROFILE=lina npm run build` | Cả hai qua, chạy tuần tự |

DB fixture V5 trong transaction cố định thời gian: mã inactive vẫn tính tổng/base; unsent yes chỉ vào legacy; sent chưa progress vẫn trong base; maybe→yes chỉ tính latest. Default chưa mở có choice bị loại khỏi openedRsvp, đã mở chưa choice vẫn vào base, chưa complete vẫn có RSVP, đúng90ngày được giữ và quá90ngày1giây bị loại. Hai profile có dữ liệu riêng. Test SQL cũ tiếp tục kiểm tra viewer/membership, anon/authenticated bị từ chối và service_role gọi được.

Ảnh fixture giữ ở `private/v5-qa/`, không commit. Đã xem trực tiếp ảnh desktop1440px và mobile390px; script còn lưu tablet768px và desktop Lina. Text/legend vẫn đọc được khi segment quá nhỏ để nhìn thấy. Biểu đồ trang trí aria-hidden, số liệu tương đương có trong DOM đọc bởi screen reader, không thêm tab stop.

## Giới hạn và trạng thái phát hành

- **Đã apply migration V5 hosted ngày19/11 theo yêu cầu chủ thiệp**, project grad-web. Chưa commit, push hoặc deploy UI. Đã đối chiếu summary Huy/Lina với aggregate độc lập trong cùng snapshot: sentRsvp và openedRsvp đều khớp, payload đủ trường V5; SECURITY INVOKER/search_path rỗng và EXECUTE chỉ service_role được giữ. Không thêm/sửa dữ liệu khách. Bấm Thử lại thống kê trên UI local để lấy schema mới.
- CSS zoom200% và kiểm tra accessibility tree tự động đã qua; chưa xác minh zoom trình duyệt qua menu200%, thiết bị thật hoặc trình đọc màn hình thực tế. Không coi CSS zoom là chứng nhận các môi trường đó.
- Không công bố cải thiện latency production từ fixture. Giữ một RPC/no-store và cơ chế tải/race hiện hành đã được kiểm tra; cần đo hosted sau khi được giao phát hành.
- Các thay đổi ngày giờ lời chúc admin đã có trong working tree trước V5 được giữ nguyên, không tính là tính năng dashboard V5.

Runbook: [OPERATIONS](OPERATIONS.md). SPEC-v5 của chủ thiệp giữ nguyên.
