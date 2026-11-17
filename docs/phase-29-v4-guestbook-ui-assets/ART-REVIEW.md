# Review ba nguồn lưu bút — 17/11/2026

Chủ thiệp cung cấp và giao chuyển file; không gen lại, không sửa pixel hoặc alpha nguồn.

| Tên cũ trong public/assets | Đích trong public/assets/ui | RGBA | Vùng alpha≥128 (x,y,w,h) |
| --- | --- | --- | --- |
| Pixel Art Bulletin Board Icon.png | nav_wishes_icon_source.png |1254×1254|194,283,866,772|
| Pixelated Torn Parchment Sheet.png | wish_paper_source.png |1254×1254|238,104,766,1052|
| Pixel-Art Rose Pushpin Icon.png | wish_pin_source.png |1254×1254|429,444,393,442|

- Có alpha thật ngoài hình, không phải nền đen baked-in. Có pixel gần trong suốt ngoài artwork; không dùng bbox alpha>0 để crop.
- Giấy tâm kín màu kem, alpha253–254; không có lỗ giữa. Nền parchment CSS đỡ bên dưới để ảnh không làm chữ khó đọc. Không tuyên bố đã chuẩn hóa alpha255.
- Toolbar crop bằng navigationIconCrops; pin crop bằng CSS; giấy dùng chín cửa sổ CSS lấy bounds đã đo, giữ góc12px và sample90px mỗi phía. Thông số nằm ui.guestbook.paper, không kéo dài cả minh họa. Mất ảnh vẫn đọc/gửi được nhờ nền và chữ HTML.
- Sau phản hồi chủ thiệp, bỏ background portrait gỗ bị kéo giãn; dùng các thanh gỗ CSS dịu và header parchment. Không sửa file nền cũ, không gen board mới. Composer cũng dùng giấy chín cửa sổ và ghim nguồn như các lời chúc.
- Browser review390×844,320×568,1440×900: giấy ngắn/dài,1/24 bài, hai/một cột, không rotate. Screenshots tại private/qa-previews/guestbook-*.png (không commit dữ liệu cá nhân).
- **Còn mở:** cleanup palette/alpha/native icon24×24, pin16/24 và giấy64×64 ở pixel editor trước nghiệm thu art production. Hiện dùng source draft có CSS sampling; không gọi đó là native sprite đã hoàn tất.

SHA256 sau khi move, dùng để đối chiếu nguồn:

```
nav_wishes_icon_source.png 11b723867dc88129e567efb9df2855dd1bcd944a643c7b15a1839ad759d529bb
wish_paper_source.png 591e06188d8651a2392cb3e57e7c490eaceeebf6d908ad0469ee423c548f0917
wish_pin_source.png c6326d535a0c9ddf75aa269baa8611fd87d0733f70125828551a46f600423f84
```
