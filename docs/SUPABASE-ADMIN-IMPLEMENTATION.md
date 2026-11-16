# Supabase, lịch sử tương tác và trang quản trị

Trạng thái: **phase 21–24 và QA local ↔ Supabase thật đã hoàn tất; production Hy ngày 16/11/2026**. Project chung `grad-web` ở Singapore có schema, RLS, người nhận và membership admin. [Admin production](https://grad.huynguyentuan.id.vn/admin) quản lý Hy/Lina, dùng chung deployment thiệp Hy. API/DB/tracking production đã smoke test; website thiệp Lina chưa redeploy đợt này, source chưa commit/push. Bằng chứng và giới hạn phase 25 tại [RESULTS](phase-25-supabase-launch-qa/RESULTS.md), hướng dẫn tại [OPERATIONS](phase-25-supabase-launch-qa/OPERATIONS.md). Các mục dưới là contract thiết kế, không thay bằng chứng nghiệm thu.

## 1. Phạm vi và yêu cầu ưu tiên

- Chuyển registry người nhận sang database; thêm/sửa/vô hiệu hóa người nhận và quản lý link trong admin, không cần rebuild website cho mỗi người mới.
- Ghi lựa chọn theo từng lượt xem; biết link nào đã mở thiệp, hoàn tất luồng lần đầu và lựa chọn tham dự gần nhất.
- Một database `grad-web` dùng cho hai website; mọi dữ liệu nghiệp vụ cách ly theo `profile_id` huy/lina. Chủ thiệp đã tự tạo Auth user; đã cấp owner cả hai profile.
- Admin đăng nhập bằng Supabase Auth; quyền quản lý theo profile, không mặc định mọi tài khoản đăng nhập là admin.
- Giữ nguyên graph senior/junior/friend, xưng hô đã sửa, mood có sẵn, Home, quickView, parking, khung thoại và viewport. Không có nút Bỏ qua.
- Chưa làm Realtime, gửi tin, email tự động, analytics bên thứ ba hoặc quản lý ảnh/hội thoại bằng CMS.

Yêu cầu này mở rộng giới hạn “chỉ lưu local, không tracking/backend RSVP” của V3 và phase 18–20. Các phase đã được giao code; local đã đọc DB và ghi tương tác khi flag bật, production chưa cutover. Lựa chọn yes/maybe/no là lời trả lời trên link; không suy ra khách đã đến lễ hoặc danh tính đã xác thực.

## 2. Nguồn dữ liệu

| Nội dung | Sau chuyển đổi | Cách cập nhật |
|---|---|---|
| Người nhận, nhóm, xưng hô, mã link | Database | Admin; import Excel có preview/diff và duyệt áp dụng |
| Hội thoại ba nhóm | JSON trong repo | Import ba sheet, review, test và build |
| Event, UI, portrait, assets, parking | Repo hiện tại | Luồng cập nhật hiện tại |
| Tiến trình, lựa chọn, lượt xem | Database + bản local hỗ trợ offline | API ghi sự kiện hợp lệ |
| Tài khoản và quyền admin | Supabase Auth + bảng membership | Khởi tạo quyền chủ thiệp qua bước vận hành được giao |
| Khóa dịch vụ | Cấu hình bí mật server | Không lưu vào bảng public, repo hoặc frontend |

Sau cutover, DB là nguồn chính cho recipients. `private/recipients.json` là dữ liệu import/khôi phục có kiểm soát, không làm fallback ngầm khi DB mất kết nối. Không để chạy import Excel là tự ghi đè thay đổi admin hoặc tái kích hoạt người đã vô hiệu hóa.

## 3. Mô hình dữ liệu dự kiến

Tên bảng có thể đổi khi viết migration; giữ các ràng buộc sau.

| Bảng | Trường chính và trách nhiệm |
|---|---|
| `invitation_profiles` | id huy/lina, domain được xác nhận, trạng thái |
| `recipients` | UUID id, profile_id, code, name, dialogue_type, self/address/recipient_self/recipient_address, active, version, created_at, updated_at, disabled_at |
| `visit_sessions` | UUID id, profile_id, recipient_id, flow_revision, started_at, last_seen_at; định danh từng lượt xem, không phải tài khoản khách |
| `interaction_events` | UUID event_id, session_id, profile_id, recipient_id, sequence, flow_revision, type, node_id, option_id/response_node_id, received_at, client_occurred_at tùy chọn |
| `recipient_progress` | Khóa profile_id + recipient_id; first_opened_at, first_invitation_opened_at, first_completed_at, last_seen_at, latest_attendance_choice, latest_choice_at |
| `admin_memberships` | auth user_id + profile_id, quyền owner/editor/viewer; không chứa mật khẩu |
| `admin_audit_events` | admin actor, profile, thao tác tạo/sửa/vô hiệu hóa/import/đổi link; diff giới hạn trường cần thiết, thời điểm server |

Ràng buộc: code duy nhất trong profile, chuẩn cú pháp hiện hành, không tái cấp code của người cũ cho người khác; nhóm enum friend/senior/junior; đại từ bắt buộc và giới hạn độ dài. FK/composite constraints bảo đảm session/event/progress không ghép recipient của profile khác. Timestamp server lưu UTC, UI hiển thị Asia/Saigon. Không dùng giờ máy khách để xếp “lựa chọn mới nhất”. Index phục vụ lọc profile/status, recipient/time và unique event_id; tránh index mọi trường theo thói quen.

Lưu câu tự nhập 90 ngày theo yêu cầu 17/11; không thu IP, fingerprint hay user-agent đầy đủ. JEV giữ hợp đồng hiện tại. CSV export phải xử lý công thức nguy hiểm trong ô bắt đầu bằng =/+/-/@.

## 4. Luồng API và danh tính khách

Website → API Vercel → Supabase. Giữ endpoint context hiện có, đổi lớp đọc registry; không cho trình duyệt đọc toàn danh bạ hoặc ghi trực tiếp các bảng nghiệp vụ. Profile lấy từ cấu hình server/site; không tin profile/recipient ID tùy ý trong payload.

1. `GET /api/invitation-context?to=code`: lookup đúng profile, active; chỉ trả context tối thiểu, no-store. Không tạo lượt xem chỉ vì GET, vì ứng dụng nhắn tin/bot có thể prefetch link.
2. Sau khi trình duyệt khởi tạo và người xem tương tác, API tạo session gắn recipient/profile. Phase 23 dùng token ngẫu nhiên trong sessionStorage từng tab + header, hash ở DB, không ở URL; tránh tab khác ghi đè phiên. Cookie HttpOnly/SameSite dùng cho admin. Mutation kiểm tra Origin và phiên hợp lệ.
3. API nhận event có event_id ổn định, session, node/option ID và revision; kiểm tra hợp đồng graph/nhánh trước khi lưu. Không cho client gửi cờ `completed=true` để cập nhật thẳng progress.
4. API admin dùng session Supabase Auth, xác minh user và membership server; mutation ghi audit. Quyền hiện hành phải được kiểm tra lại, không chỉ tin role từ UI hoặc user_metadata.

`?to=` là khóa chọn nội dung, không chứng thực người thật. Link dễ đoán/chuyển tiếp có thể tạo tương tác dưới cùng recipient. Admin phải dùng nhãn “Hoạt động trên link”, không khẳng định “người này chắc chắn đã xem”. Token ngẫu nhiên cho link mới/rotate là nâng cấp tùy chọn cần chốt riêng; không âm thầm đổi hoặc làm hỏng 122 link đang có. Không yêu cầu khách đăng nhập ở bản đầu.

## 5. Định nghĩa tiến trình và đồng bộ

- Phân biệt về ngữ nghĩa bắt đầu lượt, chuyển node/option, mở thiệp và hoàn tất. Phase 23 lưu session riêng và event allowlist `transition`/`quick_view`; graph metadata xác định lựa chọn/milestone, không nhận cờ completed của client. Không ghi một event cho mỗi ký tự đang type hoặc mỗi lần render lại.
- Story invitation và quickView có mode riêng: mở nhanh không tự đánh dấu đã đi hết story hoặc completion. Chỉ checkpoint tại metadata completion node mới đề nghị ghi hoàn tất; server kiểm tra thứ tự milestone hợp lệ theo graph/revision. Không dùng số màn cố định.
- `first_completed_at` là mốc bất biến sau lần hoàn tất đầu, Home/reload/replay không xóa. Giữ revision/session đã tạo mốc để biết nội dung nào đã hoàn tất; không xóa lịch sử khi hội thoại đổi revision.
- Phiên chơi lại tạo lịch sử mới; trạng thái màn hình/local checkpoint độc lập với chỉ số đã hoàn tất lần đầu. Bản đầu không tự phục hồi màn hình từ DB trên thiết bị mới; thiết bị đó bắt đầu từ đầu nhưng lịch sử server vẫn được giữ.
- Event insert và cập nhật summary phải atomic; unique event_id chống ghi trùng khi retry. Event trùng trả thành công idempotent. Dùng sequence trong session, server receipt/version và quy tắc xử lý rõ cho nhiều tab/thiết bị, out-of-order, replay và batch offline. Event cũ đến trễ không ghi đè lựa chọn mới hơn đã nhận; lưu lịch sử nếu hợp lệ.
- Hàng đợi local có giới hạn số lượng/tuổi, retry backoff; không cản click/chuyển node. Câu tự nhập nằm tạm trong queue sessionStorage đến khi ack, khôi phục tối đa 24 giờ; không lưu toàn registry. Đổi recipient không gửi event cũ dưới người mới; session bị vô hiệu hóa dừng ghi.
- No-to dùng friend, không gộp mọi khách không mã vào một recipient “default”. Theo yêu cầu 16/11, default/invalid/inactive lưu phiên/events ẩn danh riêng trong 90 ngày khi tracking bật; admin đếm lượt riêng, không gộp người nhận. Không lưu tên/IP/fingerprint/URL gốc. DB lookup lỗi vẫn không bật ghi ẩn danh.

## 6. Lỗi dịch vụ và phân quyền

| Tình huống | Hành vi dự kiến |
|---|---|
| Thiếu/sai/inactive `to` | Friend mặc định, không ghi dưới recipient khác; admin có thể thấy trạng thái inactive riêng |
| DB lookup lỗi | Cho xem friend mặc định với trạng thái dịch vụ không sẵn sàng phù hợp; không giả vờ resolve người nhận thành công; không gán event cho default |
| Mất mạng sau khi đã resolve | Giữ context đang dùng, flow/local tiến trình tiếp tục; queue có giới hạn, API xác minh session lại khi gửi |
| Ghi event lỗi | Không chặn thiệp, không báo server đã lưu; admin chỉ hiển thị dữ liệu thực nhận |
| Admin sửa recipient | Version kiểm soát cập nhật đồng thời; session hiện tại giữ snapshot xưng hô/revision, lượt mở mới nhận dữ liệu mới |
| Vô hiệu hóa | Link mới không resolve cá nhân; server từ chối ghi mới của phiên bị thu hồi; giữ lịch sử và audit |

RLS cho bảng thuộc exposed schema; không cấp anon quyền đọc/ghi danh bạ hoặc events. Secret/service key chỉ server; nếu key bypass RLS, mỗi API vẫn bắt buộc scope profile và kiểm tra session/membership. Test cả policy trực tiếp bằng role tương ứng và đường API server. Tắt tự đăng ký admin hoặc bảo đảm tài khoản tự đăng ký không có membership. Không suy quyền từ URL/metadata người dùng tự sửa.

Trang admin có session/Origin validation, rate limit, phân trang/filter/export theo quyền; không đưa PII vào error/log/screenshot public. Theo yêu cầu chủ thiệp, không hiện popup lưu lựa chọn/tiến trình hoặc nút Đã hiểu; tracking vẫn hoạt động, không lưu tự nhập. Chi tiết giữ 90 ngày bằng cron; recipients/summary giữ tới khi chủ thiệp chủ động xóa. Chưa có UI xóa thật, không tự cascade khi disable.

## 7. Phân phase và điều kiện triển khai

| Phase | Mục tiêu | Phụ thuộc |
|---|---|---|
| [21 — Nền database và quyền](phase-21-supabase-foundation/TASKS.md) | Schema, constraints, RLS, Auth/membership, dữ liệu ẩn danh và migration | Chốt project/môi trường khi được giao code |
| [22 — Chuyển registry](phase-22-database-recipients/TASKS.md) | Import có diff, repository DB, context, tương thích link, rollback | 21 |
| [23 — Tương tác và tiến trình](phase-23-interaction-tracking/TASKS.md) | Session, event ingestion, summary, offline/idempotency, thông báo cho khách | 21–22 |
| [24 — Trang admin](phase-24-admin-monitoring/TASKS.md) | Login, quyền, quản lý recipients, dashboard/timeline/export/audit | 21–23 |
| [25 — QA và cutover](phase-25-supabase-launch-qa/TASKS.md) | Ma trận hai site, bảo mật, migration/rollback, bàn giao production | 21–24 |

Mỗi phase có TASKS/RULES/PLANS; đọc trước khi thực hiện, không coi toàn bộ checklist là lệnh code. Phase 24 có thể thiết kế UI khi contract đã ổn, nhưng không đánh dấu monitor hoàn thành trước khi 23 có dữ liệu thật qua API.

## 8. Quyết định còn cần trước bước phụ thuộc

- Đã chọn grad-web Singapore, giá project lúc tạo 0 USD/tháng; Supabase dùng chung hai profile. Chưa tạo project staging/branch có phí; cutover Vercel còn riêng.
- Đã dùng tài khoản Auth do chủ thiệp tự tạo và cấp owner Huy/Lina; /admin dùng email/password với cookie server. Không đổi mật khẩu hoặc gửi email.
- Popup thông báo đã được bỏ theo yêu cầu tiếp theo; cron chi tiết 90 ngày giữ nguyên; bản đầu disable giữ lịch sử/summary, không có UI xóa thật. Chưa bật tracking production.
- Có cần token ngẫu nhiên/rotate cho link hay tiếp tục mã hiện tại: mặc định giữ link, ghi rõ mức độ tin cậy của dữ liệu.

Không cần hỏi lại các quyết định đã rõ: hai domain hiện tại, ba nhóm hội thoại, dùng portrait sẵn có và không gửi tin tự động.

## 9. Nguồn kỹ thuật

Khi triển khai phải kiểm tra lại docs/CLI hiện hành, không dùng tên env/lệnh chưa xác minh. Tài liệu tham khảo: [Supabase Auth](https://supabase.com/docs/guides/auth), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [API keys](https://supabase.com/docs/guides/api/api-keys), [Changelog](https://supabase.com/changelog). Đây là kế hoạch kiến trúc của repo, không phải tuyên bố đã kết nối Supabase.


> 17/11: Lưu câu tự nhập ngay khi Gửi, giữ 90 ngày; admin xem theo profile. Quy định này thay thế giới hạn không lưu raw input trước đây. Chi tiết: docs/phase-24-admin-monitoring/CUSTOM-INPUT.md.
