# Prompt icon V3

Chỉ cần gen **hai ảnh mới**, dùng chung cho Hy và Lina:

| Thứ tự | Prompt | Tên file nguồn | Mapping dự kiến |
|---|---|---|---|
| 1 | [Home](NAV-01-HOME.txt) | nav_home_icon_source.png | NAV-HOME-SOURCE |
| 2 | [Bãi giữ xe](NAV-02-PARKING.txt) | nav_parking_icon_source.png | NAV-PARKING-SOURCE |

Gen Home trước. Khi gen Parking, đính kèm Home đã chọn để đồng bộ nét viền, bảng màu và độ chi tiết. Có thể đính kèm khung gỗ hiện hành khi gen Home làm reference phong cách; chỉ yêu cầu một icon riêng, không sao chép khung vào ảnh.

Icon Thiệp mời dự kiến tái dùng [phong thư đóng](../../../../public/assets/props/envelope_closed_source.png); chưa cần gen lại. Vẫn phải kiểm tra phong thư có đọc rõ và cân kích thước với hai icon mới khi tích hợp.

Hai prompt yêu cầu canvas vuông, alpha thật, không có nền hoặc khung nút. Chọn output vuông mà công cụ hỗ trợ; **24×24 px là đích cleanup sau**, không phải chứng nhận ảnh gen đã đạt native. Nút 44×44 CSS px sẽ do giao diện tạo riêng. Kích thước hình nhìn thấy cần cân bằng khi đặt cạnh nhau, không ép mọi silhouette thành hình vuông.

Đã nhận hai ảnh người dùng gen và chuyển vào `public/assets/ui/nav_home_icon_source.png`, `public/assets/ui/nav_parking_icon_source.png`; manifest hai profile đã dùng source draft. Hai file tên cũ đã xóa theo yêu cầu người dùng. Chưa chứng nhận native 24×24 hoặc alpha/palette production; checklist cleanup vẫn mở.
