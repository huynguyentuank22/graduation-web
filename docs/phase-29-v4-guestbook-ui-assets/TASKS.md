# Phase 29 — Frontend và art lưu bút

**Trạng thái: đã triển khai theo phạm vi giao ngày17/11; kiểm chứng và giới hạn tại [RESULTS](../phase-30-v4-guestbook-integration-qa/RESULTS.md).**

## Toolbar, overlay và art

- [ ] Chuẩn bị/review bốn asset theo brief; giữ source draft tách asset production, alpha và 9-slice có số đo; không gen ảnh khi chưa được giao.
- [x] Thêm icon thứ tư sau Parking vào renderer hiện tại, chung gate toolbarVisible; crop/labels/manifest per-profile, fallback khi PNG lỗi.
- [x] Toolbar 320px vẫn đủ bốn vùng chạm ≥44px, safe area và không che portrait; giữ kích thước/icon ba nút cũ.
- [x] Module src/guestbook riêng cho API/view/paging/validation theo contract; main.js chỉ kết nối utility, không thêm node type.
- [x] Dialog bảng gỗ, title/X, giấy ghim plain text, hai cột desktop/ một cột mobile; chiều cao giấy theo body/tên dài, không rotate làm blur.
- [ ] Một vùng cuộn danh sách và composer ở dưới; textarea/tên/Gửi truy cập được với bàn phím ảo, không hai scroll cạnh tranh.
- [x] Focus trap/return về Lời chúc, Escape/reduced motion; pending JEV hủy qua cơ chế modal đang có, không late response đổi node.

## Đọc, đăng, sửa

- [x] List keyset mới nhất trước, load-more/refresh, dedupe theo ID; không tải toàn bộ bài trước khi mở bảng, không poll liên tục.
- [x] Mặc định Ẩn danh; Ký tên gợi ý đúng context.tokens.name, cho sửa tự do; default/lookup lỗi không điền “bạn”. Đổi mode giữ draft nhưng anonymous POST tên NULL.
- [x] Validate Unicode/dòng/tên bằng shared contract; counter/enable Gửi/aria-live; copy và lỗi per-profile, không formatter đại từ cho nội dung khách.
- [x] Lưu envelope nonce/capability trước request; submit lock kể cả đóng/mở bảng, retry cùng envelope; lỗi giữ draft. Ghim ngay sau published; hidden/pending không chèn vào public list.
- [x] “Sửa lời chúc của mình” bằng capability và private owner-read; mất token không giả quyền, pending/hidden không xuất hiện public. 409 cho đọc/reconcile, không ghi đè im lặng.
- [x] Guest edit giữ nguyên server status và giữ vị trí created_at; đang sửa không trộn version/draft khi refresh hay response cũ tới muộn.

## Admin và nghiệm thu

- [x] Khu Lời chúc trong admin hiện có: status filter/cursor, actor/time/name/body; viewer chỉ đọc, owner/editor duyệt/ẩn/khôi phục, lỗi/version conflict rõ.
- [x] Chỉ tải lời chúc admin khi mở khu này; không làm chậm summary/list recipients đang tối ưu; cancel response cũ khi đổi profile/đăng xuất.
- [x] Browser tests hai profile: UI states, prefill privacy, anonymous payload, owner edit, XSS literal, pagination, keyboard, mobile và flow không đổi.
- [ ] Screenshots rỗng/1/nhiều giấy, composer/edit/lỗi/admin; ghi artwork còn tạm, không tuyên bố hoàn tất pixel cleanup nếu chưa kiểm tra.
