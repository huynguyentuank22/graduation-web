# Hội thoại và xưng hô theo người nhận

Nguồn Excel: `outputs/dialogue-tree-v2/cay-hoi-thoai-v2.xlsm`, sheet `Xưng hô` và senior/junior/friend. Sau phase 21–24, local dùng DB làm nguồn chính recipients, đã nhập 58 Huy + 64 Lina. Admin sửa người nhận không cần rebuild; private/recipients.json chỉ là input import/rollback có kiểm soát, không tự ghi đè DB. Hội thoại vẫn là JSON repo từ ba sheet. [Kết quả](phase-25-supabase-launch-qa/RESULTS.md), [vận hành](phase-25-supabase-launch-qa/OPERATIONS.md); production chưa cutover.

- Cột A chọn profile site Huy/Lina; B là mã link, C tên gọi; D–G là bốn vai đại từ, H chọn kịch bản.
- Nhóm hợp lệ là `senior`, `junior`, `friend`, đúng tên sheet. Không suy ra nhóm từ tên hoặc giới tính; không tự tạo nhóm teachers.
- Có mã hợp lệ thì chọn đúng dòng trong profile; không có mã dùng nội dung sheet friend với xưng hô mặc định tui/bạn. Mã sai/rỗng/lặp đề xuất fallback cùng default.
- Sheet `Cay hoi thoai` không còn là nguồn copy/default cho phần sắp triển khai. Các JSON `profiles/*/recipients.vi.json` hiện tại vẫn là mẫu cũ, không được lấn át workbook.

| Trường | Ý nghĩa | Ví dụ gửi cho chị Linh |
| --- | --- | --- |
| `name` | Cách gọi tên trong lời chào | `chị Linh` |
| `self` | Người mời tự xưng trong lời thoại | `em` |
| `address` | Người mời gọi người nhận | `chị` |
| `recipientSelf` | Người nhận tự xưng trong các option soạn sẵn | `chị` |
| `recipientAddress` | Người nhận gọi người mời trong các option | `em` |
| `dialogueType` | Cột H, nhóm kịch bản | `senior`, `junior`, `friend` |

Ví dụ: người mời nói “Em gửi chị thiệp mời”; option của chị trả lời “Chị chúc mừng em nha!”. Không tự đổi nội dung người nhận gõ.

Đại từ ở option thuộc vai khách; ở lời thoại/reply thuộc vai người mời. Không thay `<anh/chị>` hoặc `<tui/tao>` giống nhau trên toàn văn. Theo yêu cầu mới, dùng các ảnh hiện có; warm → neutral, excited → happy.

Ghi chú workbook về dòng 8–13 là mẫu đã cũ; không bỏ các dòng có dữ liệu chỉ theo số hàng. Các điểm cần rà, gồm option xác nhận junior, nằm ở [đối chiếu workbook](phase-18-recipient-dialogue-data/WORKBOOK-REVIEW.md).

Danh bạ phục vụ chọn nội dung và xuất link, không ghi nhận RSVP. Không tự public toàn registry, chép khách thật vào fixture/preview hoặc gửi tin. Cần chốt phương án cấp registry vào deploy và domain profile trước khi phát hành link.
