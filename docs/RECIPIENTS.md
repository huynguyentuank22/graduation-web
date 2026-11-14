# Điền cách xưng hô theo người nhận

Hiện chỉ có dữ liệu mẫu; website chưa đọc `?to=...` và chưa thay cách xưng hô.

- Huy: `profiles/huy/recipients.vi.json`.
- Lina: `profiles/lina/recipients.vi.json`.
- Mỗi key trong `recipients` là mã người nhận dự kiến cho link `/?to=nam`. Dùng chữ thường không dấu, số và dấu gạch ngang; mỗi người một mã riêng.
- Các mục `example-*` chỉ minh họa. Sao chép mục phù hợp, đổi key/tên/xưng hô và đặt `isExample: false`; xóa mục mẫu khi đã điền xong.

| Trường | Ý nghĩa | Ví dụ gửi cho chị Linh |
| --- | --- | --- |
| `name` | Cách gọi tên trong lời chào | `chị Linh` |
| `self` | Người mời tự xưng trong lời thoại | `em` |
| `address` | Người mời gọi người nhận | `chị` |
| `recipientSelf` | Người nhận tự xưng trong các option soạn sẵn | `chị` |
| `recipientAddress` | Người nhận gọi người mời trong các option | `em` |
| `tone` | Nhóm giọng nói dự kiến | `friends`, `seniors`, `teachers` |

Ví dụ: người mời nói “Em gửi chị thiệp mời”; option của chị trả lời “Chị chúc mừng em nha!”. Không tự đổi nội dung người nhận gõ.

`defaults` dành cho link không có mã hoặc mã không hợp lệ khi triển khai sau. Nhóm giọng nói cần có lời thoại phù hợp riêng, không chỉ thay đại từ. Không tự suy ra xưng hô từ tên hoặc giới tính. Danh sách này không ghi nhận RSVP; chỉ điền thông tin cần để xưng hô, không thêm số điện thoại hoặc dữ liệu riêng tư không cần thiết.
