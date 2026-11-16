# Kết quả — 16/11/2026

## 17/11 — Chờ layout trong regression PNG

CI trước đó có thể chụp baseline khi card đã visible nhưng chưa fit viewport: rộng 500px trước export, 366px sau export trên mobile 390px. Regression hiện chờ inline transform và bounding box khớp công thức fit thực tế, thay cho sleep 150ms. Giữ kiểm tra kích thước trước/sau export bằng nhau; không thay bố cục sản phẩm.

Đã chạy lại regression PNG cho Huy/Lina ở viewport 1440px và 390px: cả bốn trường hợp đạt, gồm giữ nguyên frame, bỏ controls, bảo toàn progress và error/retry. So sánh scale có dung sai cho cách trình duyệt làm tròn CSS transform.

## Cá nhân hóa ba vị trí trên thiệp

- Cùng context name với lời chào, token rõ ràng ở eyebrow/đuôi chooseCeremony/closing note; Lina chỉ hai vị trí hiện có. Default/mã sai dùng bạn; không thêm nội dung lễ.
- `npm test`: 44/44 pass, gồm senior/friend/junior cả hai profile, default, copy null, tên có ký tự HTML giữ literal. Build Huy/Lina pass.
- Test tải desktop/mobile cả hai profile pass với tên giả gồm dấu, &, chuỗi HTML; kiểm tra textContent, quick view, tên trên DOM renderer và không thêm tên vào filename. Không ghi recipients thật/DB.

- `npm test`: 43/43 pass. Build Huy và Lina pass.
- `npm run test:invitation-download`: Chromium/Edge headless, desktop 1440×900 và mobile 390×844, hai profile: tải PNG thật từ story và quick view; thứ tự hai nút; kích thước 2x trước transform; pixel không rỗng/viền khác nền; renderer không nhận actions; không đổi localStorage hoặc khung thật; lỗi có nhãn/thử lại; bản sao được dọn sau lỗi.
- Đã xem PNG Huy desktop và Lina mobile: đủ viền, font pixel, icon, nội dung và lời kết; không actions/sân trường. Preview ở `private/qa-previews/download-{profile}-{width}.png`, không public/commit.
- Bắt và sửa hai lỗi khi xuất SVG: logical inset làm ảnh rỗng và border-image không được vẽ đầy đủ. Reset inset trên bản xuất; vẽ cùng chín lát frame thành background tại border-box. Không đổi border của thiệp thật.
- Thư viện html-to-image 1.11.13 được pin trong package và bundle/license local tại public/vendor; chỉ tải khi bấm nút, không CDN. API tham chiếu: https://github.com/bubkoo/html-to-image . Khi nâng version, đồng bộ bundle/license từ node_modules/html-to-image.
- Test dùng server Huy port 8061, Lina 8062 (`PORT` và `INVITATION_PROFILE`). Chặn context API trong test để không ghi dữ liệu production.
- Bổ sung sửa Safari/iPhone: `npm run test:invitation-iphone` chạy WebKit với iPhone 13 emulation. Cả hai profile pass: file chuẩn bị trước click; share nhận PNG (mock native share sheet), kiểm tra pixel đủ 7/5 raster icons và viền; cancel không báo lỗi, failure thử lại, localStorage không đổi. Đã xem ảnh WebKit của Huy: đủ nội dung/font, icon, viền. Test Chromium desktop/mobile cũ vẫn pass.
- Raster icons được lấy vị trí/kích thước sau CSS transform trên bản sao rồi vẽ trực tiếp lên canvas; viền cũng composite trực tiếp, tránh Safari bỏ ảnh/background bên trong foreignObject. Chờ decode trước draw, thu hồi URL trung gian, dọn clone ở finally.
- iPhone/iPad precompute file, nút đang tạo bị khóa, giữ File trong card đang mở; thay viewport tạo lại. Web Share được gọi trực tiếp trong click, không phải sau render async. WebKit giải thích giới hạn activation tại https://webkit.org/blog/13862/the-user-activation-api/ ; thư viện có báo cáo mất ảnh Safari tại https://github.com/bubkoo/html-to-image/issues/361 .
- Chưa kiểm tra native share sheet/lưu file trên iPhone vật lý hoặc trình duyệt nhúng Zalo thật. WebKit trên Windows không thay thế kiểm thử thiết bị; bảng chia sẻ trong test được mock, không khẳng định đã lưu vào Photos. Chưa push/deploy.
