# Phase 31 — Kết quả

Trạng thái: hoàn tất local ngày 17/11/2026. Migration đã áp dụng lên Supabase hosted ngày 17/11; chuẩn bị push theo yêu cầu.

## Đã làm

- Link mặc định hoặc `?to` không resolve hiện form trước hội thoại. Tên và quan hệ đều bắt buộc; link `?to` hợp lệ đi thẳng vào graph đã chọn.
- Ánh xạ quan hệ: anh/chị/thầy → `senior`, em → `junior`, bạn → `friend`. Đại từ `junior` được dựng theo profile: Huy tự xưng anh, Lina tự xưng chị.
- Chuẩn hóa tên NFC, trim/gộp khoảng trắng, giới hạn 80 code point. Server validate lại tên/quan hệ và tự dựng graph; retry cùng UUID/token không thể thay metadata.
- Lưu `viewer_name` và `viewer_relation` trên anonymous session hiện có. Không tạo recipient; checkpoint không chứa tên; progress và queue tách theo session người xem. RLS không cấp quyền DB mới cho browser; admin đọc qua API membership/profile-scoped.
- Admin có nút **Khách link mặc định**, danh sách 50 lượt mỗi trang trong cửa sổ retention 90 ngày, kèm quan hệ, graph, trạng thái phiên và lịch sử. Tên render bằng `textContent`.
- Theo phản hồi tiếp theo, bỏ dòng thông báo lưu dữ liệu trên form; giữ retention backend/admin. Nút bắt đầu cách ô quan hệ 16px khi không có lỗi. Nền form phủ viewport cao và cập nhật khi resize. Migration additive là `20261117150000_default_visitor_intake.sql`.
- Form scale đồng đều vừa viewport, không cuộn ngang/dọc. Browser đã xác minh ở 390×1000, 280×840, 350×520, 246×400 và 844×390; nền phủ hết màn và form nằm trọn bên trong.

## Xác minh local

- `npm test`: 76/76 đạt, gồm mapping, server reject tên/quan hệ thiếu, retry giữ metadata bất biến, migration PGlite và checkpoint không chứa PII.
- Build Huy và Lina đều đạt.
- Browser đạt: `npm run test:ui`, `npm run test:personalization`, `npm run test:custom-input`, `node scripts/verify-dialogue-layout.mjs`, `npm run test:invitation-download`, `npm run test:invitation-iphone`.
- Browser kiểm tra cả hai profile: link cá nhân hợp lệ bỏ qua form; link mặc định thu tên; chọn “em” render đúng graph junior; form giữ yêu cầu nhập tên; tên dạng HTML không chạy script trong admin.

## Chưa xác minh / bước phát hành

- Migration mới đã áp dụng thành công lên Supabase project production trước khi push code.
- Hosted QA đạt cho Huy/Lina: start, metadata tên/quan hệ, reload/retry, completion/attendance; API admin list và chặn truy cập khác profile đạt. Assertion UI cuối dùng aria-label cũ đã được sửa; UI admin riêng đã qua browser regression.
- Chủ thiệp đã yêu cầu push ngày 17/11; migration áp dụng trước khi push.
