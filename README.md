# Pixel Graduation Invitation

Website thiệp mời tốt nghiệp tương tác, dùng giao diện pixel art. Huy và Lina dùng chung ứng dụng; dữ liệu và portrait của mỗi người được lưu trong profile riêng.

## Chạy local

Cần Node.js 22 trở lên. Trong PowerShell:

```powershell
npm ci
npm start
```

Mở `http://127.0.0.1:8000`. Mặc định chạy profile Huy. Chọn Lina bằng biến môi trường:

```powershell
$env:INVITATION_PROFILE = 'lina'
npm start
```

Nếu port `8000` đang được dùng, chọn port khác bằng biến `PORT`, ví dụ:

```powershell
$env:INVITATION_PROFILE = 'lina'
$env:PORT = '8001'
npm start
```

Mở `http://127.0.0.1:8001`. Khởi động lại server khi đổi profile hoặc sửa module server. `npm start` đọc cấu hình local từ `.env`. Xem [config.env.example](config.env.example). Không mở `index.html` qua `file://` vì ứng dụng tải dữ liệu bằng `fetch`.

## Cấu trúc repo

```text
profiles/
  huy/              # Dữ liệu Huy
  lina/             # Dữ liệu Lina
src/                # Giao diện và engine hội thoại dùng chung
server/             # Chọn profile và xử lý server
api/                # Endpoint serverless
public/assets/      # Portrait, nền, UI và font
scripts/            # Build, dev server và kiểm tra giao diện
tests/              # Kiểm tra graph, API và profile
docs/               # Đặc tả và tài liệu phase
```

Mỗi profile có `conversation.vi.json`, `dialogues/{friend,senior,junior}.vi.json`, `response-bank.vi.json`, `characters.json`, `assets.json`, `event.json` và `ui.vi.json`. `recipients.vi.json` cũ chỉ là mẫu, không được runtime đọc. Registry thật nằm trong `private/` bị gitignore hoặc server environment.

Sửa dữ liệu trong `profiles/huy` hoặc `profiles/lina`. Build chép sáu JSON runtime của profile đã chọn vào `dist/src/data`. Dev server phục vụ cùng URL `/src/data/*.json`; ứng dụng và API đều dùng profile do server/build chọn. Không sửa trực tiếp `dist`.

## Hội thoại và API

Hội thoại là graph theo ID, gồm ba cụm lựa chọn. Mỗi cụm có hai câu trả lời soạn sẵn và một ô tự nhập. Ô tự nhập chọn phản hồi từ curated bank; không sinh lời thoại mới và không lưu RSVP. Khách có thể bỏ qua hội thoại để mở thiệp.

`POST /api/dialogue/route` dùng TypeSafe System One Choice để phân loại nội dung tự nhập. Khi thiếu khóa, provider lỗi hoặc kết quả không hợp lệ, ứng dụng trả lời bằng fallback. Các câu trả lời soạn sẵn không gọi API.

| Biến môi trường | Mục đích |
|---|---|
| `INVITATION_PROFILE` | Chọn `huy` hoặc `lina`; mặc định `huy` |
| `TYPESAFE_API_KEY` | Khóa provider, chỉ dùng phía server |
| `TYPESAFE_MODEL` | Model tùy chọn; mặc định `jev-latest` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Redis tùy chọn để chia sẻ quota giữa các instance |

Mặc định API giới hạn 10 request/phút/IP trên từng instance. Không commit secret hoặc đưa secret vào frontend.

## Kiểm tra và build

```powershell
npm test
npm run build
```

Build mặc định cho Huy; đặt `INVITATION_PROFILE=lina` trước lệnh build để xuất Lina. `npm run test:ui` cần dev server tại `127.0.0.1:8000` và Edge trên Windows. `scripts/verify-dialogue-layout.mjs` chạy kiểm tra bố cục ở nhiều viewport.

## Triển khai

| Profile | Website |
|---|---|
| Huy | `grad.huynguyentuan.id.vn` |
| Lina | `grad.myvanvotran.id.vn` |

Hai project Vercel dùng chung repository nhưng có `INVITATION_PROFILE` và secret riêng. GitHub Actions chạy cài dependencies, tests và build. Push lên `main` có thể triển khai cả hai website qua Vercel Git integration.

## Tài liệu và asset

- [Supabase và admin — phase 21–25](docs/SUPABASE-ADMIN-IMPLEMENTATION.md): DB grad-web, recipients/tracking và [admin production](https://grad.huynguyentuan.id.vn/admin) quản lý Hy/Lina theo membership. Dự án thiệp Hy đã deploy ngày 16/11; thiệp Lina chưa redeploy đợt này. [Kết quả QA](docs/phase-25-supabase-launch-qa/RESULTS.md), [vận hành production](docs/phase-25-supabase-launch-qa/OPERATIONS.md). Chưa commit/push source lần phát hành này.

- [SPEC V3](docs/SPEC-v3.md), [phase 12–17](docs/V3-IMPLEMENTATION.md) và [kết quả kiểm tra](docs/phase-17-v3-integration-qa/RESULTS.md): hành trình sau thiệp, lưu tiến trình và toolbar chỉ có icon Home/Thiệp/Bãi xe. Không có nút Bỏ qua; icon Thiệp mở xem nhanh khi replay. Parking có ba điểm do chủ thiệp cung cấp. Cá nhân hóa phase 18–20 đã lên dự án thiệp Hy ngày 16/11; Lina chưa redeploy đợt này.

- [SPEC](docs/SPEC.md), [SPEC V2](docs/SPEC-v2.md): yêu cầu sản phẩm và hội thoại.
- [V2 Implementation](docs/V2-IMPLEMENTATION.md): bằng chứng kiểm tra và phần còn mở.
- [Nguồn sự kiện](docs/EVENT-SOURCES.md): thông tin và nguồn lịch lễ.
- [Người nhận](docs/RECIPIENTS.md) và [phase 18–20](docs/PERSONALIZATION-IMPLEMENTATION.md): đã tích hợp local ba kịch bản senior/junior/friend theo workbook và mã ?to. [Kết quả kiểm tra và bảng link riêng](docs/phase-20-personalized-links-qa/RESULTS.md), [cập nhật dữ liệu/cấu hình production](docs/phase-20-personalized-links-qa/OPERATIONS.md).
- [Phase 11](docs/phase-11-dialogue-redesign/PLANS.md): thay đổi giao diện hội thoại local.

Ảnh AI hiện là placeholder prototype; native pixel grid, alignment và 9-slice production chưa hoàn tất. Lina dùng ảnh gốc cho neutral, portrait_lina_happy.png cho happy và ảnh riêng cho empathetic, playful, sheepish, thoughtful. Font DeArPix và Tiny5 cùng thông tin giấy phép nằm trong `public/assets/fonts/`.
