# Pixel Graduation Invitation

Website thiệp mời tốt nghiệp cho phép Khách mời tương tác với nhân vật, Admin theo dõi Quyết định tham dự của Khách mời, dưới giao diện Pixel Art (lấy cảm hứng từ game Stardew Valley). Huy và Lina là Admin, dùng chung code, mỗi người có profile dữ liệu, hội thoại và portrait riêng.

## Chức năng hiện tại

- **Hội thoại theo graph ID:** Chia Khách mời làm 3 đối tượng: `friend`, `senior`, `junior`, lựa chọn soạn sẵn và câu tự nhập. Nội dung tự nhập được phân loại vào ngân hàng phản hồi có sẵn, không sinh lời thoại mới.
- **Link cá nhân `?to=<mã>`:** lấy tên, xưng hô và kịch bản theo người nhận trong đúng profile. Link có thể được chuyển tiếp, không xác thực danh tính khách.
- **Link mặc định:** bắt buộc nhập tên và chọn quan hệ trước hội thoại. Anh/chị/thầy → `senior`, em → `junior`, bạn → `friend`. Mã không hợp lệ hoặc không tìm thấy chuyển về luồng mặc định.
- **Thiệp và RSVP:** xem thiệp, tải ảnh PNG, trả lời khả năng tham dự ở đoạn sau thiệp. Câu tự nhập không tự ghi nhận RSVP.
- **Toolbar:** Home, Thiệp mời, Bãi xe và Lời chúc. Khi đủ điều kiện, nút Tiếp tục trên thiệp đưa đến đoạn sau thiệp; nếu đang ở đoạn sau thì chỉ đóng thiệp.
- **Bảng lưu bút:** lời chúc hợp lệ công khai ngay, gửi ẩn danh hoặc ký tên, chọn năm màu giấy; khách sửa bài của mình qua quyền lưu trên trình duyệt đã gửi. Chủ thiệp quản lý bài trong admin.
- **Web admin:** quản lý người nhận, lượt xem, lịch sử hội thoại, trạng thái gửi link, lời chúc, nhật ký thao tác và dashboard thống kê riêng cho hai nguồn link.

## Chạy local

Repo và CI dùng **Node.js 22 trở lên**. Các ví dụ lệnh bên dưới dùng Bash trên Linux:

```bash
npm ci
npm start
```

Mở thiệp tại `http://127.0.0.1:8000`, admin tại `http://127.0.0.1:8000/admin`. Mặc định chạy Huy. Để chạy Lina ở port khác trong một terminal riêng:

```bash
INVITATION_PROFILE=lina PORT=8001 npm start
```

Mở `http://127.0.0.1:8001`. Biến môi trường đặt trước lệnh chỉ áp dụng cho lần chạy đó; các lệnh tiếp theo dùng lại cấu hình mặc định hoặc `.env`.

`npm start` đọc `.env` nếu có; [config.env.example](config.env.example) chứa cấu hình mẫu cho profile và phân loại câu tự nhập. Thiếu khóa TypeSafe vẫn dùng phản hồi dự phòng. Chạy đầy đủ admin, tracking và lưu bút cần cấu hình Supabase ở mục dưới.

**Khởi động lại server khi sửa module API/server hoặc đổi biến môi trường.** Thay đổi giao diện/dữ liệu đang được dev server phục vụ thường chỉ cần tải lại trang. Không mở `index.html` bằng `file://` vì ứng dụng dùng `fetch` và API.

## Cấu hình

Các giá trị dưới đây đặt trong `.env` local hoặc environment của hosting; không đưa secret vào frontend hay commit giá trị thật.

| Biến | Mục đích |
| --- | --- |
| `INVITATION_PROFILE` | `huy` hoặc `lina`; mặc định `huy`, dùng cho cả server và build |
| `PORT` | Port dev server; mặc định `8000` |
| `TYPESAFE_API_KEY` | Khóa phân loại câu tự nhập, chỉ dùng phía server |
| `TYPESAFE_MODEL` | Model phân loại; mặc định trong code là `jev-latest` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Quota phân loại dùng chung giữa các instance; không cấu hình thì dùng bộ nhớ từng instance |
| `SUPABASE_URL` | URL project DB/Auth |
| `SUPABASE_PUBLISHABLE_KEY` | Khóa dùng khi gọi Supabase Auth |
| `SUPABASE_SECRET_KEY` | Khóa server cho DB và các RPC được bảo vệ |
| `RECIPIENT_SOURCE` | `supabase` để đọc người nhận từ DB; mặc định `file` |
| `INVITATION_TRACKING_ENABLED` | `true` để ghi nhận phiên, tiến trình và thao tác hội thoại |
| `INVITATION_WISHES_ENABLED` | Đặt `false` để tắt tính năng lời chúc |
| `WISH_RATE_SECRET` | Secret cho quota lời chúc; nếu không đặt, server dùng khóa DB đã cấu hình |
| `INVITATION_RECIPIENTS_JSON` | Registry người nhận riêng cho chế độ file; xem [hướng dẫn cá nhân hóa](docs/phase-20-personalized-links-qa/OPERATIONS.md) |

Local cũng hỗ trợ `private/supabase.local.json`; production chỉ đọc environment. Xem [vận hành Supabase/admin](docs/phase-25-supabase-launch-qa/OPERATIONS.md) để cấu hình DB, Auth và membership. Admin đăng nhập bằng tài khoản Auth đã được cấp quyền theo profile, **không có mật khẩu mặc định**. Chọn profile trên UI không tự cấp quyền; API vẫn kiểm tra tài khoản và membership cho mỗi request.

API phân loại mặc định giới hạn 10 request/phút/IP trên mỗi instance nếu không có Redis. Khi thiếu khóa, timeout, provider lỗi hoặc kết quả không hợp lệ, ứng dụng dùng fallback; lựa chọn soạn sẵn không gọi provider.

## Dashboard và quản trị

Mở `/admin` trên cùng server/deployment. Hai profile dùng chung DB nhưng dữ liệu được lọc theo profile và quyền truy cập.

### Danh sách và lịch sử

- Bảng gộp lượt link mặc định có tên tự khai và mã cá nhân; lượt mặc định đứng trước. Một lượt mặc định là một phiên, không phải một người duy nhất.
- Chọn filter áp dụng ngay; tìm tên chờ khoảng 300 ms sau khi gõ. Có bộ nhớ đệm danh sách 30 giây trong trang; nút Tải lại lấy dữ liệu mới.
- Mặc định **25 dòng/trang**, có lựa chọn **25, 50, 100, 125, 150**. Đổi số lượng về trang 1 và giữ filter. Nhãn ghi rõ khoảng/tổng, ví dụ `Hiển thị 1–25 / tổng 68 · Trang 1`.
- Danh sách và thống kê tải độc lập; lọc hoặc chuyển trang không tải lại dashboard tổng quan.
- “Đã gửi” là đánh dấu thủ công của admin; copy link hoặc khách vào xem không tự đánh dấu gửi.
- Lịch sử phiên hiển thị thời gian, lời thoại, lựa chọn và câu tự nhập. Nội dung dùng snapshot/revision tương ứng khi có dữ liệu; không thay lời thoại cũ bằng bản mới để đoán lịch sử.

### Thống kê từ mốc release

Cả Huy/Lina dùng mốc **23:52 ngày 16/11/2026, giờ Việt Nam** (`2026-11-16T16:52:00Z`).

| Nguồn | Cách tính trên dashboard |
| --- | --- |
| Link cá nhân hóa | Tổng mã và đã/chưa gửi giữ trạng thái quản lý hiện tại. Tiến trình chỉ tính hoạt động/milestone từ mốc release; RSVP lấy lựa chọn cuối sau mốc, trong tập mã đã gửi |
| Link mặc định | Chỉ phiên bắt đầu từ mốc release và trong 90 ngày gần nhất. RSVP chỉ tính trong các phiên đã mở thiệp, không bắt buộc hoàn tất |

Không cộng phiên mặc định với mã cá nhân thành tổng khách. Lựa chọn RSVP không xác nhận khách thực tế có mặt. Dữ liệu test trước mốc vẫn giữ trong lịch sử, không nằm trong phần hoạt động dashboard sau release; khách từng test nhưng quay lại sau mốc vẫn được tính hoạt động mới.

RPC `invitation_admin_summary` giữ payload cũ và bổ sung `statisticsStartedAt`/`sinceRelease`. UI dùng tập sau release; nếu DB thiếu schema mới sẽ báo lỗi và cho thử lại. Aggregate riêng giữ thống kê cá nhân khi log chi tiết được dọn sau 90 ngày. Chi tiết tại [contract mốc release](docs/phase-33-v5-dashboard-summary/RELEASE-START.md).

### Quản lý lời chúc

Owner/editor có thể thêm lời chúc, ẩn hoặc giữ riêng bài. Form thêm bài hỗ trợ nội dung 2–500 ký tự/tối đa 8 dòng, ẩn danh/ký tên, màu giấy và ngày giờ hiển thị tùy chọn `hh:mm dd/mm/yy` theo giờ Việt Nam. Bỏ trống cả hai ô thời gian dùng giờ gửi hiện tại; ngày giờ hiển thị không phải lịch hẹn đăng bài.

Admin thấy tên ký công khai và thông tin người gửi được lưu riêng khi có; bản public không lộ metadata riêng này. Nhật ký diễn giải thao tác bằng tiếng Việt, giữ thời gian thực của thao tác dù admin chọn ngày giờ hiển thị khác cho lời chúc.

## Cấu trúc repo và sửa dữ liệu

```text
profiles/huy/        # Dữ liệu website Huy
profiles/lina/       # Dữ liệu website Lina
src/                 # Giao diện khách, admin và engine hội thoại
server/              # Resolve profile/người nhận, tracking, auth và provider
api/                 # Endpoint serverless
public/assets/       # Portrait, nền, UI, lưu bút và font
supabase/migrations/ # Cấu trúc DB, functions, quyền và migrations
scripts/             # Build, dev server, import và kiểm tra
tests/               # Graph, API, DB/RLS và các contract
docs/                # Đặc tả, phase, kết quả và runbook
private/             # Cấu hình/registry/ảnh QA riêng, bị gitignore
outputs/             # Workbook và file xuất local, bị gitignore
```

Mỗi profile có `profile.json`, `event.json`, `characters.json`, `assets.json`, `ui.vi.json`, `parking.vi.json`, `conversation.vi.json`, `response-bank.vi.json` và `dialogues/{friend,senior,junior}.vi.json`. `recipients.vi.json` cũ là mẫu, không phải nguồn người nhận runtime.

Sửa nội dung trong profile tương ứng; không viết hội thoại theo số màn hoặc sửa trực tiếp `dist`. Build chép dữ liệu chung của profile và ba graph vào `dist/src/data`; dev server phục vụ cùng URL `/src/data/...`. Khi dùng `RECIPIENT_SOURCE=supabase`, DB là nguồn người nhận; sửa file mẫu không thay đổi người nhận trong admin.

Migrations được quản lý trong Git để dựng lại schema/quyền và nâng cấp DB. Không đặt registry khách, credential hoặc dump dữ liệu thật trong migration. `.env*`, `private/`, `outputs/` và `dist/` được gitignore. Migration đã apply phải giữ nguyên; thay đổi tiếp theo tạo migration mới.

## Kiểm tra và build

Kiểm tra tự động và build một profile:

```bash
npm test
npm run build
```

`npm test` gồm test graph/API, DB dựng từ migrations bằng PGlite và RLS; không cần kết nối hosted. Build mặc định Huy. Để kiểm tra cả hai profile, chạy **tuần tự** vì cùng ghi vào `dist`:

```bash
INVITATION_PROFILE=huy npm run build
INVITATION_PROFILE=lina npm run build
```

Các bài browser dùng Playwright; trên Windows các bài Chromium dùng Edge, bài iPhone dùng WebKit mô phỏng. Cài browser cần thiết trước khi chạy:

```bash
npx playwright install chromium webkit
npm run test:admin-dashboard
npm run test:admin-performance
npm run test:admin-sent
npm run test:custom-input
npm run test:invitation-navigation
npm run test:guestbook
```

Các lệnh trên và `test:personalization` tự chạy server test với fixture. Có thể chạy unit test riêng bằng `npm run test:unit:invitation` hoặc `npm run test:unit:admin`; `npm test` vẫn chạy toàn bộ. `test:ui` cần dev server tại 8000; `test:invitation-download` và `test:invitation-iphone` cần hai server Huy/Lina tại 8061/8062 như cấu hình trong [Invitation CI](.github/workflows/invitation-ci.yml). GitHub Actions tách kiểm tra thiệp và admin: thay đổi riêng phần thiệp chỉ chạy test/build của Invitation CI; thay đổi riêng admin chỉ chạy test/build của Admin CI; logic API/server, DB, dependency hoặc file dùng chung chạy cả hai. Workflow còn lại được đánh dấu bỏ qua thay vì giữ check pending. Có thể chạy từng workflow thủ công bằng `workflow_dispatch`.

**`npm run test:supabase` là QA trên DB hosted được cấu hình**, có tạo tài khoản/recipient giả rồi cleanup. Chỉ chạy khi chủ động kiểm tra môi trường đó; đây không phải test local thuần.

## Triển khai

| Profile | Domain cấu hình |
| --- | --- |
| Huy | `grad.huynguyentuan.id.vn` |
| Lina | `grad.myvanvotran.id.vn` |

Hai project Vercel dùng chung repository nhưng chọn `INVITATION_PROFILE` và environment riêng. GitHub Actions chia test theo phần thiệp/admin như mô tả ở trên. Vercel vẫn chạy build command trong [vercel.json](vercel.json) riêng cho deployment; push `main` có thể kích hoạt cả hai project qua Git integration. **Push thành công không đồng nghĩa deployment đã thành công**; kiểm tra CI và từng deployment trước khi kết luận.

DB cần migration tương thích **trước** khi phát hành UI/API mới. Các migration ngày giờ lời chúc, dashboard V5 và mốc release đã được apply hosted ngày 19/11/2026; không apply lại chỉ vì checkout/pull code. Xem [runbook V5](docs/phase-35-v5-dashboard-qa/OPERATIONS.md) và [kết quả kiểm tra](docs/phase-35-v5-dashboard-qa/RESULTS.md). Các kết quả theo ngày trong docs là bằng chứng của lần kiểm tra đó, không phải trạng thái deployment hiện thời.

## Tài liệu chính

- [SPEC](docs/SPEC.md) và [quy ước agent](docs/AGENTS.md): yêu cầu sản phẩm cùng các điều chỉnh đã thống nhất.
- [V5](docs/SPEC-v5.md), [phase32–35](docs/V5-IMPLEMENTATION.md): dashboard, aggregate, QA và vận hành.
- [V4](docs/SPEC-v4.md), [phase27–30](docs/V4-IMPLEMENTATION.md): lưu bút và quản trị lời chúc.
- [Form tên/quan hệ link mặc định](docs/phase-31-default-visitor-intake/RESULTS.md).
- [Supabase/admin phase21–25](docs/SUPABASE-ADMIN-IMPLEMENTATION.md), [tối ưu và phân trang admin](docs/phase-24-admin-monitoring/PERFORMANCE.md), [log câu tự nhập](docs/phase-24-admin-monitoring/CUSTOM-INPUT.md).
- [Cá nhân hóa phase18–20](docs/PERSONALIZATION-IMPLEMENTATION.md), [người nhận](docs/RECIPIENTS.md) và [cấu hình/import riêng](docs/phase-20-personalized-links-qa/OPERATIONS.md).
- [V3](docs/SPEC-v3.md), [V2](docs/SPEC-v2.md): các yêu cầu hội thoại và điều hướng nền tảng; điều chỉnh mới hơn trong SPEC hiện hành được ưu tiên khi có khác biệt.
- [Nguồn sự kiện](docs/EVENT-SOURCES.md): thông tin lễ và nguồn đối chiếu.

Ảnh AI hiện là placeholder prototype; native pixel grid và 9-slice production chưa được chứng nhận hoàn tất. Font DeArPix/Tiny5 cùng thông tin giấy phép nằm trong `public/assets/fonts/`.

## Credit

| Thành viên | Vai trò |
| --- | --- |
| Hy | Business Analyst — cầu nối giữa AI và con người |
| Lina | Người lên toàn bộ ý tưởng - Con người|
| Codex | Software Engineer - AI|
