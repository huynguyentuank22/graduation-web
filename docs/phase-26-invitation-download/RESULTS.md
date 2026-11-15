# Kết quả — 16/11/2026

- `npm test`: 43/43 pass. Build Huy và Lina pass.
- `npm run test:invitation-download`: Chromium/Edge headless, desktop 1440×900 và mobile 390×844, hai profile: tải PNG thật từ story và quick view; thứ tự hai nút; kích thước 2x trước transform; pixel không rỗng/viền khác nền; renderer không nhận actions; không đổi localStorage hoặc khung thật; lỗi có nhãn/thử lại; bản sao được dọn sau lỗi.
- Đã xem PNG Huy desktop và Lina mobile: đủ viền, font pixel, icon, nội dung và lời kết; không actions/sân trường. Preview ở `private/qa-previews/download-{profile}-{width}.png`, không public/commit.
- Bắt và sửa hai lỗi khi xuất SVG: logical inset làm ảnh rỗng và border-image không được vẽ đầy đủ. Reset inset trên bản xuất; vẽ cùng chín lát frame thành background tại border-box. Không đổi border của thiệp thật.
- Thư viện html-to-image 1.11.13 được pin trong package và bundle/license local tại public/vendor; chỉ tải khi bấm nút, không CDN. API tham chiếu: https://github.com/bubkoo/html-to-image . Khi nâng version, đồng bộ bundle/license từ node_modules/html-to-image.
- Test dùng server Huy port 8061, Lina 8062 (`PORT` và `INVITATION_PROFILE`). Chặn context API trong test để không ghi dữ liệu production.
- Chưa kiểm tra thao tác lưu file trên Safari/iPhone hoặc trình duyệt nhúng Zalo thật; tùy trình duyệt ảnh có thể mở trong preview để người dùng lưu. Chưa push/deploy.
