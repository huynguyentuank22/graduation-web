# Phase 15 — Icon điều hướng V3

Trạng thái: Home/Parking source draft đã tích hợp local cho cả hai profile; cleanup production còn mở. Nguồn: [SPEC-v3 §7](../SPEC-v3.md).

- [x] Chuẩn bị prompt riêng Home và Parking từ SPEC, reference phong cách UI hiện hành; xác định tên source draft và ID manifest trong [prompts/README.md](prompts/README.md). Đây là trạng thái của phần chuẩn bị prompt; asset draft được theo dõi riêng bên dưới.
- [x] Nhận draft Home và chuyển bản chuẩn tới `public/assets/ui/nav_home_icon_source.png`; file `Rustic Pixel-Art Home Icon.png` đã xóa theo yêu cầu người dùng.
- [x] Nhận draft Parking và chuyển bản chuẩn tới `public/assets/ui/nav_parking_icon_source.png`; file `Pixel Scooter Location Pin.png` đã xóa theo yêu cầu người dùng.
- [ ] Cleanup draft Home về pixel art native 24×24: hình có silhouette và palette phù hợp, nhưng hiện có chuyển sắc cùng nhiều pixel alpha bán trong suốt; chưa đạt tiêu chí alpha/không gradient.
- [ ] Cleanup draft Parking về pixel art native 24×24: hiện có chuyển sắc/alpha bán trong suốt; cần tăng kích thước xe tương quan Home và làm pin nhỏ hơn để scooter là silhouette chính.
- [x] Tái dùng envelope_closed_source cho icon Thiệp; đã xem preview toolbar desktop/mobile, giữ trạng thái source draft.
- [ ] Sau cleanup, so lại palette, alpha, silhouette và kích thước nhìn thấy của cả ba icon.
- [ ] Phân biệt source AI và production cleanup 24×24; không ghi native đạt chuẩn khi chưa kiểm chứng.
- [x] Tích hợp manifest cả hai profile; vùng chạm ≥44px có regression, focus CSS, ảnh lỗi vẫn giữ nhãn HTML.
- [x] Ghi preview tại phase 17/previews; source draft chưa được nghiệm thu production.

Điều kiện bàn giao: ba mapping/fallback rõ ràng và bằng chứng nhìn ở kích thước thật; chưa có ảnh thì trạng thái vẫn pending, không chặn phase 14 bằng icon.
