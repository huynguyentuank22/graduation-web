trước mắt bạn tạo deploy lên Vercel giúp tôi với# Pixel Graduation Invitation

Prototype website thiệp mời tương tác theo [docs/SPEC.md](docs/SPEC.md). Hội thoại là graph dữ liệu, hai nhánh nhập về phong bì, thiệp hiển thị cả lễ cấp Trường và lễ Khoa Khoa học và Kỹ thuật Máy tính. Ảnh AI hiện là placeholder; bản art production sẽ được họa sĩ hoàn thiện sau.

Chạy local bằng `npm start` (cần Python) hoặc `python -m http.server 8000`, rồi mở `http://localhost:8000`. Chạy `npm test` để kiểm tra graph. Không mở trực tiếp `index.html` bằng `file://` vì dữ liệu JSON được tải qua `fetch`.

Deploy preview trên Vercel bằng `npx vercel` sau khi đăng nhập. Bản build tĩnh nằm trong `dist/`; cấu hình Vercel loại tài liệu phase, tests và ảnh Lina khỏi gói phát hành.

Ảnh gốc `Hy.png` và `Lina.png` đã chuyển vào `public/assets/portraits/`. `Hy.png` là nhân vật chính của thiệp mời Huy hiện tại. `Lina.png` là nhân vật chính cho một website tương tự của Lina trong tương lai, không phải avatar khách mời của Huy. Hai ảnh nguồn 1254×1254 chưa phải asset 96×96 đạt chuẩn SPEC.

Nền campus đã duyệt được lưu tại `public/assets/backgrounds/bg_campus_day.png` (ảnh nguồn 1672×941). Thông tin hai lễ và nguồn kiểm chứng nằm ở [docs/EVENT-SOURCES.md](docs/EVENT-SOURCES.md). Bản xuất pixel chuẩn, kiểm tra thiết bị thật và duyệt phát hành còn mở trong phase 06.

Font chữ chính dùng [DeArPix 1.94](https://fontstruct.com/fontstructions/show/2815314/dearpix-1-94) do Huy gửi (Open Font License); bản web được nén thành WOFF2. [Tiny5](https://github.com/Gissio/font_Tiny5) là font dự phòng (SIL Open Font License 1.1, bản quyền kèm trong `public/assets/fonts/OFL.txt`). Font LF Stardew Valley đã thử nhưng chữ quá mảnh và khó đọc trong hội thoại nên không dùng.

## CI/CD

GitHub Actions tự chạy npm ci, npm test và npm run build khi push hoặc mở pull request. Vercel dùng Git integration để deploy main lên production và tạo preview cho các nhánh khác. Build trên Vercel cũng phải chạy test thành công trước khi xuất bản. Không cần lưu Vercel token trong GitHub Secrets.
