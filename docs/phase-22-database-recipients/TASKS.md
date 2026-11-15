# Phase 22 — Người nhận từ database

Trạng thái: DB repository/context/import đã triển khai, nhập 58 Huy + 64 Lina. DB là nguồn local, chưa cutover Vercel. [Bằng chứng](../phase-25-supabase-launch-qa/RESULTS.md).

- [x] Thêm repository DB sau endpoint context; scope profile từ server, no-store, chỉ trả context tối thiểu.
- [x] Import thử 122 dòng hiện có từ registry đã sửa xưng hô; so count/nhóm/code/bốn đại từ với nguồn được duyệt, không hardcode giới hạn 122.
- [x] Dry-run/diff: thêm/sửa/trùng/thiếu/inactive, phát hiện version conflict; áp dụng có transaction và audit khi được giao.
- [x] Giữ UUID và link ổn định; uniqueness profile+code, không tái cấp code cũ cho người khác. Không tự đổi sang token link mới.
- [x] Database là nguồn chính sau cutover; re-import không ghi đè admin hoặc resurrect recipient vô hiệu hóa.
- [x] Phân biệt invalid/inactive với lỗi dịch vụ ở nội bộ; fallback friend an toàn và không ghi tương tác nhận nhầm.
- [x] Test sáu biến thể, xưng hô đầu câu/option, mã trùng khác profile, link cũ, cache, DB timeout và invalid payload.
- [x] Bàn giao export link có kiểm tra domain/CSV, cutover flag phía server và rollback có kiểm soát; không fallback file ngầm.

Hoàn thành khi API thật đọc DB và dữ liệu import đối chiếu đủ, không làm mất tương thích link.
