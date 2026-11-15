# Kết quả triển khai V3 — 15/11/2026

Trạng thái: triển khai local, chưa commit/push/deploy. Baseline trước thay đổi: 16/16 Node test đạt. Các thông tin sự kiện của hai profile không thay đổi.

**Điều chỉnh mới nhất:** Theo yêu cầu chủ thiệp, không còn nút Bỏ qua ở bất kỳ giai đoạn nào. Home giữ toolbar; icon Thiệp mời mở quickView ngay ở replay và đóng về đúng node. Toolbar chỉ hiện icon, title/aria-label và vùng chạm vẫn giữ; nhãn dự phòng hiện khi ảnh lỗi. Các kết quả skip ở bản kiểm tra trước bên dưới là lịch sử, đã thay bằng regression không có nút Bỏ qua và mở quickView sau Home.

**Cân icon:** Nút toolbar vuông 44×44px, vùng hình 36×36px. Crop theo alpha của từng nguồn, giữ tỷ lệ và canh giữa bằng CSS; không sửa raster gốc. Regression browser đọc pixel alpha thực tế trong vùng render để kiểm tra cả ba icon có cạnh dài ≥35px và tâm lệch không quá 1px. Preview đã cập nhật theo kích thước mới.

## Phần đã triển khai

- Phase 12: giữ graph trước thiệp và response-bank; thêm milestone, hội thoại hậu thiệp, ba nhánh yes/maybe/no, chuỗi hướng dẫn và end cho hai profile. Câu hỏi/nhãn được rút gọn, hai lời thoại dài được tách node để giữ chiều cao khung ở màn nhỏ. Copy đầy đủ, không có token xưng hô chưa resolve.
- Phase 13: invitation tiếp tục theo next; end terminal; quyền skip do progress quản lý. Checkpoint theo `graduation:v3:<profile>:default`, `flow.contentRevision` ánh xạ `progress.flowRevision`. Có phase, node, invitationOpened, completion và lựa chọn local gần nhất; không lưu tự nhập/JEV/điện thoại. Storage lỗi dùng bộ nhớ; revision/phase/node/profile sai trở về start, input pending trở về choice.
- Phase 14: thiệp story Continue, animation 380ms có fallback, toolbar, quickView và parking. QuickView giữ nguyên DOM/node, hoàn tất typewriter trước khi mở, trả focus khi đóng; bản đồ là dialog lồng trên lớp thiệp. Toolbar xuất hiện sau story Continue và giữ khi Home replay. Completion mới cấp skip; hash không điều hướng graph.
- Nếu mở overlay trong lúc gửi tự nhập ở replay, hủy request và quay lại choice đang hiển thị trước khi mở lớp xem; đóng lớp không để form bị khóa hoặc tự gửi lại request.
- Phase 15: dùng hai source draft người dùng cung cấp trong `public/assets/ui`, tái dùng phong thư. Hai file tên cũ đã được xóa theo yêu cầu. Ảnh lỗi vẫn giữ nút có nhãn.
- Phase 16: hoãn nhánh tùy chọn; không public recipients mẫu. Dùng recipientKey `default` và copy hoàn chỉnh của từng profile.
- Phase 17: thêm regression state/graph/UI, giữ kiểm tra layout V2 và xuất bốn preview Huy/Lina desktop/mobile.

## Kiểm tra tự động

| Kiểm tra | Kết quả |
|---|---|
| `npm test` | 22/22 đạt; graph V2, JEV allowlist/fallback, ba nhánh hậu thiệp, completion, replay, storage lỗi/revision/phase/node, profile isolation |
| Build Huy và Lina | Cả hai đạt với `INVITATION_PROFILE` riêng; parking JSON và manifest mới được copy |
| `npm run test:ui` — Huy | Đạt 1440×900, 1366×768, 390×844, 320×568, 844×390, 390×1000 |
| `npm run test:ui` — Lina | Đạt cùng sáu viewport |
| UI V3 | First-visit hash gate; toolbar thứ tự/hit area; ba nhánh; không input/JEV hậu thiệp; quickView giữ DOM/node/focus; parking ba điểm/giá chưa biết/link Maps; Escape bản đồ chỉ đóng bản đồ; reload completed; replay skip; abort request muộn; animation bình thường/lỗi và double click chỉ advance một lần |
| UI hồi quy | Nền phủ viewport, thiệp fit, một lễ canh giữa/fill nội dung, khung thoại giữ chiều cao qua choice/reply và chuỗi hậu thiệp, chevron dưới phải, contacts xuống dòng sát nhau |

Browser tự động: Microsoft Edge headless qua Playwright trên Windows. Đã xem preview [Huy desktop](previews/huy-1440-post.png) và [Lina mobile](previews/lina-390-post.png); hai preview còn lại nằm cùng thư mục. Các ảnh này là tài liệu bàn giao, không phải file tạm bị bỏ quên.

## Còn mở

- Home/Parking là source draft 1254×1254, còn chuyển sắc và alpha bán trong suốt. Chưa cleanup/duyệt native 24×24; tỷ lệ pin/xe và cân kích thước quang học còn cần nghiệm thu art.
- Cập nhật parking: chủ thiệp đã cung cấp ba điểm cho cả hai profile; giờ/giá chỉ là tham khảo, giá bãi 332 để null và hiển thị “Chưa có thông tin”. Chưa xác minh độc lập thông tin vận hành hoặc tình trạng chỗ trống.
- Chưa có cá nhân hóa recipient/tone và chưa có backend RSVP. Lựa chọn sau thiệp chỉ nằm trên trình duyệt.
- Chưa kiểm tra bằng điện thoại Android/iOS thật, VoiceOver/NVDA hoặc thao tác thanh địa chỉ/safe area thực tế. Viewport mô phỏng và keyboard tự động không thay thế nghiệm thu này.
- Kiểm tra tự động có reduced motion và lỗi animation, nhưng chưa nghiệm thu cảm giác chuyển động trên thiết bị thật. Khi revision thay đổi, checkpoint cũ reset an toàn; chưa có nhu cầu di chuyển checkpoint sang graph khác.

Không đánh dấu toàn bộ nghiệm thu production hoàn tất khi các mục trên còn mở.
