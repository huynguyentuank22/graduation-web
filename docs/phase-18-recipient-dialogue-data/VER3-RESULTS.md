# Cập nhật hội thoại ver3.0

Nguồn: `outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver3.0.xlsm`, SHA-256 bắt đầu `d4c186560d92`.

- Đã import cả ba sheet friend/senior/junior cho Huy và Lina; friend tiếp tục là mặc định.
- Bốn câu hỏi sau thiệp được chọn theo nhánh mời trước đó. Danh sách ID trước mỗi câu là điều kiện áp dụng theo cách phân nhánh đã được chủ thiệp duyệt, dù nguồn ghi tiền tố “Ngoại trừ”.
- Ba lời kết được chọn theo câu trả lời xác nhận sau thiệp. Giữ chung các ID tracking; dữ liệu `variants` chứa nội dung, biểu cảm và điều kiện.
- Reload giữ đúng nhánh qua checkpoint chứa ID; Home bắt đầu lại lịch sử nhánh. Revision mới không dùng checkpoint graph cũ.
- Dùng biểu cảm hiện có; warm → neutral, excited → happy. Bỏ qua khác biệt em/\<em> không đổi nghĩa.
- Không sửa workbook hoặc lấy các snapshot cũ làm nguồn. Sheet Xưng hô không có thay đổi cần nhập vào DB.

## Kiểm tra

- `npm test`: 54 test đạt, gồm toàn bộ nhóm nhánh/câu trả lời trên sáu graph, reload, replay, token và cạnh tracking.
- Test DB dùng migrations thật trên PGlite: cả sáu graph × ba lựa chọn cuối × phiên cá nhân/ẩn danh đều ghi lựa chọn đúng, chỉ hoàn thành tại node cuối, retry không ghi trùng. Không ghi thử vào DB production.
- `python -B -X utf8 scripts/verify-dialogue-workbook.py`: 300 node và 42 biến thể khớp nguồn; hai graph mặc định khớp; workbook giữ nguyên.
- `npm run build`: Huy và Lina đều đạt.
- `scripts/verify-ui.mjs` trên Huy: đạt bảy viewport từ 320×568 đến 1440×900; hoàn thành flow, reload, quick view, Home và animation đều đạt.

## Tương thích dữ liệu

Không cần migration mới: giữ attendanceNodeId/completionNodeId và yes/maybe/no; mỗi phiên lưu graph_snapshot riêng. Lịch sử và first_completed_at đã ghi trong DB giữ nguyên. DB tiếp tục lưu ID/cạnh/lựa chọn, không lưu nguyên văn câu thoại hoặc biểu cảm. Các biến thể được suy ra từ đường đi; revision xác định phiên bản dữ liệu.

Khi reload sau cập nhật, checkpoint trình duyệt thuộc revision cũ được bỏ qua và flow mới bắt đầu lại. Việc này không xóa trạng thái hoàn thành trong DB. Phiên đã mở giữ graph_snapshot của phiên để nhận sự kiện theo graph cũ.
