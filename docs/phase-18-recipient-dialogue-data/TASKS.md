# Phase 18 — Dữ liệu ba kịch bản và người nhận

Trạng thái: đã triển khai local. Bằng chứng và quyết định ô nguồn tại [import-report.json](import-report.json), [RESULTS phase 20](../phase-20-personalized-links-qa/RESULTS.md). Checklist dưới là tiêu chí gốc; các hạng mục nghiệm thu production vẫn theo giới hạn RESULTS.

- [x] Đọc và import workbook, ghi checksum, sheet/header/vùng dữ liệu và các sai khác đã xử lý.
- [x] Chốt xử lý các ô sai vai ở junior và annotation/End gộp; ghi bảng source sheet/ô → output node/field, không sửa workbook ngầm.
- [x] Định nghĩa import rõ ràng cho A/D/E/F/G/I; phân biệt option cố định với intent ngân hàng JEV, helper K/L và dòng trống.
- [x] Chuẩn hóa registry từ tất cả dòng hợp lệ của Xưng hô; trim, phát hiện mã trùng/sai profile/nhóm/thiếu đại từ; không bỏ dòng 8–13 theo ghi chú mẫu cũ.
- [x] Chốt `dialogueType` friend/senior/junior; no-to dùng friend và default tui/bạn, không có tên cá nhân.
- [x] Chuẩn hóa token theo vai nói và vai option; không lộ `<...>` hoặc `{{...}}`; lập báo cáo các trường hợp không thể ánh xạ chắc chắn.
- [x] Xuất sáu graph theo hai profile, đủ metadata V3, câu hỏi/option/reply và hậu thiệp; không nhập copy từ Cay hoi thoai.
- [x] Đối chiếu bank IDs, override next, input fallback và mọi nhánh hội tụ tới thiệp rồi completion; lưu nội dung lịch theo event từng profile.
- [x] Ánh xạ mood hiện có: warm → neutral, excited → happy; cảnh báo mood lạ, không cần art mới.
- [x] Chốt registry chỉ server/công cụ xuất link và cách cung cấp vào deploy; không tự public danh sách người nhận. Output build không phụ thuộc workbook bị Git ignore.
- [x] Chuẩn bị báo cáo import/diff và fixture đã ẩn danh cho phase 19–20; kiểm tra thêm/bớt node không phải sửa UI.

Bàn giao: dữ liệu đã rà, provenance và quyết định các sai khác rõ ràng. JSON parse thành công chưa đủ để nghiệm thu graph hoặc lời xưng hô.
