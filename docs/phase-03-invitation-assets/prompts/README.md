# Icon bổ sung cho thiệp

Chỉ cần gen thêm hai ảnh, mỗi prompt tạo một icon:

| Prompt | Ảnh nguồn dự kiến | Vị trí |
|---|---|---|
| [INV-06-CLOCK.txt](INV-06-CLOCK.txt) | `public/assets/invitation/clock_icon_source.png` | Trước dòng Thời gian của mỗi lễ |
| [INV-07-PHONE.txt](INV-07-PHONE.txt) | `public/assets/invitation/phone_icon_source.png` | Trước dòng liên hệ, một lần cho mỗi thiệp |

INV-05 đã dành cho header trang trí tùy chọn trong SPEC; hai icon mới dùng INV-06 và INV-07.

Copy nguyên prompt vào công cụ tạo ảnh. Có thể đính kèm icon lịch hoặc địa điểm đã duyệt để đồng bộ màu, nhưng không bắt buộc. Không yêu cầu AI xuất chính xác 24×24: nhận ảnh nguồn ở kích thước được hỗ trợ, kiểm tra alpha và độ rõ khi thu nhỏ; 24×24 là mục tiêu production sau khi chỉnh pixel.

Chỉ vùng ngoài icon trong suốt, phần thân icon phải đặc. Không chấp nhận nền caro được vẽ vào ảnh. Nghiệm thu ở kích thước hiển thị nhỏ, không chỉ khi phóng lớn. Xem [CONTACT-AND-TIME.md](../CONTACT-AND-TIME.md) để tích hợp sau khi nhận ảnh và số điện thoại.
