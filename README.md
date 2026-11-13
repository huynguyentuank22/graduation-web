trước mắt bạn tạo deploy lên Vercel giúp tôi với# Pixel Graduation Invitation

Prototype website thiệp mời tương tác theo [docs/SPEC.md](docs/SPEC.md). Hội thoại là graph dữ liệu, hai nhánh nhập về phong bì, thiệp hiển thị cả lễ cấp Trường và lễ Khoa Khoa học và Kỹ thuật Máy tính. Ảnh AI hiện là placeholder; bản art production sẽ được họa sĩ hoàn thiện sau.

Chạy local bằng `npm start` (cần Python) hoặc `python -m http.server 8000`, rồi mở `http://localhost:8000`. Chạy `npm test` để kiểm tra graph. Không mở trực tiếp `index.html` bằng `file://` vì dữ liệu JSON được tải qua `fetch`.

Deploy preview trên Vercel bằng `npx vercel` sau khi đăng nhập. Bản build tĩnh nằm trong `dist/`; cấu hình Vercel loại tài liệu phase, tests và ảnh Lina khỏi gói phát hành.

Ảnh gốc `Hy.png` và `Lina.png` đã chuyển vào `public/assets/portraits/`. `Hy.png` là nhân vật chính của thiệp mời Huy hiện tại. `Lina.png` là nhân vật chính cho một website tương tự của Lina trong tương lai, không phải avatar khách mời của Huy. Hai ảnh nguồn 1254×1254 chưa phải asset 96×96 đạt chuẩn SPEC.

Nền campus đã duyệt được lưu tại `public/assets/backgrounds/bg_campus_day.png` (ảnh nguồn 1672×941). Thông tin hai lễ và nguồn kiểm chứng nằm ở [docs/EVENT-SOURCES.md](docs/EVENT-SOURCES.md). Bản xuất pixel chuẩn, kiểm tra thiết bị thật và duyệt phát hành còn mở trong phase 06.

Font chữ chính dùng [DeArPix 1.94](https://fontstruct.com/fontstructions/show/2815314/dearpix-1-94) do Huy gửi (Open Font License); bản web được nén thành WOFF2. [Tiny5](https://github.com/Gissio/font_Tiny5) là font dự phòng (SIL Open Font License 1.1, bản quyền kèm trong `public/assets/fonts/OFL.txt`). Font LF Stardew Valley đã thử nhưng chữ quá mảnh và khó đọc trong hội thoại nên không dùng.

## CI/CD

GitHub Actions tự chạy npm ci, npm test và npm run build khi push hoặc mở pull request. Vercel dùng Git integration để deploy main lên production và tạo preview cho các nhánh khác. Build trên Vercel cũng phải chạy test thành công trước khi xuất bản. Không cần lưu Vercel token trong GitHub Secrets.

## Hội thoại V2

Ba cụm choice chỉ hiện Huy, mỗi cụm có ba câu soạn sẵn và Tự nhập. Text/nhánh/mood ở conversation.vi.json; intent và allowlist ở response-bank.vi.json. Các option cố định không gọi API; input chỉ chọn reply có sẵn, không lưu RSVP hay raw text.

Local: Node 22+ rồi npm ci và npm start. Dev server tự đọc .env (TYPESAFE_API_KEY), chỉ phục vụ index.html/src/public và endpoint nội bộ, không phục vụ file .env. Python static server vẫn mở được trang nhưng tự nhập sẽ dùng fallback. Chạy npm test, npm run build; npm run test:ui cần dev server ở 127.0.0.1:8000 và Edge trên Windows (Chromium đã cài qua Playwright ở hệ khác).

Backend POST /api/dialogue/route gọi TypeSafe System One Choice, model jev-latest; có thể đặt TYPESAFE_MODEL. Tài liệu: https://docs.typesafe.ai/api/system-one và https://docs.typesafe.ai/primitives/choice. Timeout provider 4 giây, client 5 giây; confidence tối thiểu khởi tạo 0.3 đã thử trên ba câu mẫu, không phải bảo đảm phân loại mọi câu.

Production/preview: chỉ cần TYPESAFE_API_KEY trong environment serverless để gọi Jev; redeploy sau khi thêm/sửa env. Mặc định giới hạn 10 request/phút/IP trên từng instance (best effort, có thể reset khi cold start hoặc không đồng bộ giữa instance). Redis là tùy chọn: UPSTASH_REDIS_REST_URL và UPSTASH_REDIS_REST_TOKEN bật quota dùng chung. Nếu đã cấu hình Redis nhưng dịch vụ lỗi, hoặc key Jev thiếu/API lỗi, dùng curated fallback. Không đưa secret vào repo.

Bốn portrait mới dùng placeholder 1254×1254 có alpha thật. Native 96×96, làm sạch pixel và alignment production vẫn là việc bàn giao họa sĩ. Xem docs/V2-IMPLEMENTATION.md để biết bằng chứng và phần còn mở.

## Hai profile

- Huy: dữ liệu `src/data`, mặc định `INVITATION_PROFILE=huy`.
- Lina: dữ liệu `profiles/lina`, đặt `INVITATION_PROFILE=lina` trong Vercel (build và runtime) hoặc môi trường local trước `npm start` / `npm run build`.
- Dùng chung repository và code; mỗi project Vercel có cấu hình profile, domain và secret server riêng. Không chọn profile từ tham số client.
- Lina: `grad.myvanvotran.id.vn`; Huy: `grad.huynguyentuan.id.vn`.
- Sửa nội dung Lina trong profiles/lina; không sửa trực tiếp dist. TYPESAFE_API_KEY phải thêm riêng cho project mới.
