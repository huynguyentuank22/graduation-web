# Phase 19 — Runtime theo link người nhận

Trạng thái: đã triển khai local, test sáu tổ hợp qua server và browser. [Bằng chứng và giới hạn](../phase-20-personalized-links-qa/RESULTS.md). Production chưa được cấu hình/deploy.

- [x] Resolve đúng một mã to trong profile site; thiếu/rỗng/sai/không tồn tại/trùng query dùng friend/default, không mượn recipient profile khác.
- [x] Chọn graph senior/junior/friend trước validate và khởi tạo engine. Không dùng copy default cũ ở đường không có to.
- [x] Tạo context tối thiểu từ registry đã hợp lệ; không đưa cả danh bạ vào dist/src/data, public URL hoặc log.
- [x] Render năm token theo vai bằng textContent; giữ dấu, cụm anh chị và chính sách viết hoa; không sửa input tự do của khách.
- [x] Nối source JSON mới qua build/dev/server resolver, giữ hai profile cách ly; không cần workbook hoặc VBA khi web chạy.
- [x] Kiểm tra bank và endpoint JEV khớp variant; chỉ nhận intent ID trong allowlist, không nhận lời thoại/graph do client áp đặt. Không gửi danh bạ cho provider.
- [x] Cách ly progress theo recipientKey đã resolve, profile và variant/revision; dữ liệu default cũ không cấp completion cho người khác.
- [x] Home, quickView, parking, reload và thay query giữ hoặc resolve lại đúng context; hủy request/timer muộn trước khi đổi người nhận.
- [x] Giữ toolbar icon-only vuông 44px, không Bỏ qua, khung thoại và chevron ổn định; chia lời dài bằng graph nếu cần.
- [x] Unit/integration cho resolver, token, fallback, lỗi storage, revision và endpoint; bàn giao browser QA phase 20.

Bàn giao: runtime chọn đúng nguồn mới trên sáu tổ hợp; không bật gửi tin/RSVP/backend thu thập khách.
