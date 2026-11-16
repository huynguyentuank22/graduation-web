# Vận hành Supabase và admin

## Production Hy — 16/11/2026

- Admin: https://grad.huynguyentuan.id.vn/admin — chọn Hy/Lina theo membership. Đăng nhập tài khoản Auth hiện có; không có mật khẩu mặc định.
- Dự án Vercel `graduation-web`, ID `prj_J257b8F7S5KevuBG4c4C4Da1w0mP`; bản production `dpl_3o49YKMBPo2BoLv5ysk6WiUqqvLT` đã READY và promote vào domain. Admin dùng chung deployment với thiệp Hy. Website thiệp Lina chưa deploy đợt này.
- Đã cấu hình production: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RECIPIENT_SOURCE=supabase`, `INVITATION_TRACKING_ENABLED=true`, `INVITATION_PROFILE=huy`. Keys lưu dạng Secret trên Vercel, không ghi giá trị vào docs/source.
- `.vercelignore` loại `private/`, `.env*`, artifacts và Supabase temp. Đã kiểm tra danh sách 124 file trước upload; production trả 404 cho private config/registry/env.
- Smoke test: login/logout QA, summary thật cả Hy/Lina, admin mobile, API chưa đăng nhập 401; anonymous API production ghi DB được, thiệp Hy vẫn neo đáy. Fixture/account QA được xóa đúng UUID. `node scripts/verify-admin-deployment.mjs` chạy lại smoke test trên domain đã cho phép.
- Deploy trực tiếp snapshot working tree, chưa commit/push Git. Khi cập nhật tiếp, kiểm tra target bằng `vercel project inspect --non-interactive`, stage production `--skip-domain`, smoke test rồi promote. Trước khi push Git cần giữ các thay đổi này để deploy Git không quay về code cũ.

## Mở local

`private/supabase.local.json` bị Git ignore, chứa URL, publishable key, secret key, `recipientSource: "supabase"`, `trackingEnabled: true`. Không copy giá trị key vào docs/chat hoặc fixture public. Production không đọc file này.

```powershell
$env:INVITATION_PROFILE='huy'
$env:PORT='8051'
npm start
# tab terminal khác cho Lina
$env:INVITATION_PROFILE='lina'
$env:PORT='8052'
npm start
```

Trang admin: `/admin` trên mỗi server, đăng nhập tài khoản chủ thiệp đã tạo trong Supabase Auth. Chọn Hy/Lina trong admin; quyền membership quyết định profile nào được truy cập. Mật khẩu do chủ thiệp tự đặt, repo không có mật khẩu khởi tạo.

## Cập nhật người nhận

Sau cutover, DB là nguồn chính. Chỉnh trực tiếp trong admin có preview xưng hô. Disable giữ lịch sử và ngăn link resolve/phiên tiếp tục ghi; code không tái sử dụng cho người khác. Không hỗ trợ xóa hẳn trong bản đầu.

Excel → chạy importer hiện có tạo registry private → admin **Import JSON từ Excel** chọn `private/recipients.json` → xem diff → áp dụng. Hiện admin nhận JSON từ workflow Excel, không parse trực tiếp XLSM trong browser. Import không xóa người vắng trong file, không tái kích hoạt inactive và không tự đoán đại từ. Với cập nhật đồng thời, tạo preview mới sau lỗi conflict.

CLI cho người vận hành khi cần:

```powershell
npm run import:dialogue
npm run import:recipients -- --actor-email <email-admin>
# xem private/recipient-import-plan.json trước
npm run import:recipients -- --actor-email <email-admin> --apply
```

Không chạy import hội thoại sau khi chỉ sửa người nhận nếu không cần: revision hội thoại đổi sẽ tách checkpoint/session theo contract. Import runtime copy vẫn cần review/test/build/deploy; CRUD recipients không cần rebuild.

## Kiểm tra

```powershell
npm test
npm run test:personalization
npm run test:supabase
```

`test:supabase` dùng project thật trong config: tạo account Auth/recipients ẩn danh và cleanup đúng ID do nó tạo. Không chạy tự động trong CI thiếu secrets. Không dùng screenshot test thật chứa khách trong repo. QA previews ở private, không gửi hoặc publish.

## Cấu hình production khi được giao launch

Hai project Vercel giữ `INVITATION_PROFILE` riêng, cùng bộ Supabase:

| Biến server | Giá trị cần đặt |
|---|---|
| `SUPABASE_URL` | URL project grad-web |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key cho Auth |
| `SUPABASE_SECRET_KEY` | Secret key, server-only |
| `RECIPIENT_SOURCE` | `supabase` |
| `INVITATION_TRACKING_ENABLED` | `true` sau review notice/retention và smoke test |

Không dùng prefix public cho secret, không dán vào `index.html`, `src`, build output hay file được commit. Preview không được ghi khách thật ngầm: để tracking false hoặc dùng project thử riêng; không tự tạo branch có phí.

Thứ tự: kiểm tra migration/constraints/owner → đối chiếu recipients → cấu hình staging/local → test đọc DB và admin → review notice/retention → deploy ứng dụng hai site theo lệnh chủ thiệp → smoke test context và quyền → bật tracking → kiểm tra session/events/summary, không gửi link cho khách từ checklist.

Project Auth không có giao diện đăng ký ở app; user Auth không membership bị từ chối. Owner cấp/thu hồi bằng User UUID đã có, không gửi invite email. Không bỏ owner cuối cùng. Tài khoản editor/viewer không được nâng quyền từ frontend hoặc tự sửa metadata.

## Sự cố và rollback

1. Khi cần dừng ghi: đặt `INVITATION_TRACKING_ENABLED=false` và redeploy/restart môi trường. Không xóa events/summary để rollback giao diện.
2. DB lookup lỗi: web chuyển friend mặc định và báo không tải được cá nhân hóa; không dùng file cũ âm thầm hoặc log dưới default. Kiểm tra config/service status trước khi thay dữ liệu.
3. Rollback code có kiểm soát: lưu export/snapshot riêng trước; nếu cần `RECIPIENT_SOURCE=file`, cung cấp registry private mới nhất đã đối chiếu DB. Không dùng file cũ làm sống lại code đã disable; giữ tracking tắt khi dùng file mode.
4. Không tự drop schema/table hoặc restore đè DB để sửa lỗi UI. Backup/restore dựa gói Supabase thực tế, cần diễn tập ở project thử trước thao tác production được giao.
5. Cron trong Supabase Integrations → Cron hoặc `cron.job`: retention 90 ngày lúc 20:00 UTC. Theo dõi `cron.job_run_details`; summary/recipients vẫn giữ. Không đổi thời hạn hoặc purge thủ công ngoài phạm vi được giao.
6. Default ẩn danh: migration `anonymous_default_statistics` tạo `anonymous_sessions`/`anonymous_events`, service-only. Cron xóa phiên có started_at quá 90 ngày và cascade events; dashboard chỉ tính phiên bắt đầu trong 90 ngày. Cùng cờ tracking hiện có; file mode/DB lookup lỗi không bật thống kê này. Không cần tạo recipient “default”.

## Tính chính xác của dashboard

Ngày 16/11: theo lệnh chủ thiệp, tài khoản My Vân hiện có owner cả Huy/Lina qua RPC có audit; app_metadata.admin_default_profile=lina đã lưu trên hosted Auth. Code sắp membership theo preference và chọn lại mặc định khi mở trang/đổi tài khoản đã sửa local, 45 tests/build pass, browser mock xác nhận vào/reload Lina, vẫn chuyển Huy được. Phần chọn mặc định cần deploy API/UI mới để có hiệu lực production; cấp quyền DB có hiệu lực ngay. Không ghi email/UUID thật vào tài liệu public.

“Chưa có tương tác” không có nghĩa chưa đọc tin nhắn. Mở thiệp và hoàn tất có thể chồng nhau; không cộng thành tổng khách. History hiển thị node/option/revision khi không có snapshot copy lịch sử; không gán lời thoại phiên bản mới cho event cũ. Nhiều người cùng dùng một link vẫn cùng recipient; không xác thực danh tính bằng mã to.
