# Prompt gen ảnh lưu bút V4

Trước mắt cần **3 ảnh mới**, dùng chung Huy/Lina. Chưa cần gen lại nền gỗ: ưu tiên review/tái dùng `public/assets/ui/dialogue_character_panel_source.png`; nếu không phù hợp mới chuẩn bị board riêng. Không mặc định ảnh gỗ hiện tại là 9-slice đạt chuẩn.

| Thứ tự | Prompt | Tên PNG nguồn |
| --- | --- | --- |
| 1 | [GB-01 — Icon Lời chúc](GB-01-WISHES-ICON.txt) | nav_wishes_icon_source.png |
| 2 | [GB-02 — Giấy trống](GB-02-PAPER.txt) | wish_paper_source.png |
| 3 | [GB-03 — Ghim](GB-03-PIN.txt) | wish_pin_source.png |

## Cách gửi reference

- Icon: đính kèm Home, phong bì hoặc Parking đang dùng để đồng bộ palette và độ chi tiết; không yêu cầu model ghép các icon đó vào ảnh mới.
- Giấy: đính kèm ảnh giấy mong muốn nếu có, cùng ảnh thiệp để lấy màu. Reference hiện tại là public/assets/ui/wish_paper_source.png do chủ thiệp cung cấp.
- Ghim: sau khi duyệt icon/giấy, đính kèm chúng làm reference để đồng bộ màu.

Mỗi prompt tạo một PNG riêng, dùng output size công cụ hỗ trợ. Không ép công cụ phải xuất đúng 16/24/64px nếu không hỗ trợ: đó là đích hậu kỳ, chưa phải chứng nhận ảnh AI đã đạt. Giấy không có chữ/ghim; ghim tách riêng; nền ngoài phải alpha thật, không checkerboard vẽ sẵn. Không tạo nguyên screenshot bảng có lời chúc vì nội dung sẽ là HTML và cần thay đổi chiều cao giấy.

Sau khi gen, gửi file nguồn để kiểm tra alpha, crop, độ đọc icon và khả năng chuẩn hóa 9-slice. Chủ thiệp đã giao triển khai và chuyển ba nguồn vào public/assets/ui ngày17/11; không cần gen lại để dùng thử.
