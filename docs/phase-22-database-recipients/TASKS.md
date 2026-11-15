# Phase 22 — Người nhận từ database

Trạng thái: chỉ docs. Phụ thuộc phase 21, theo [contract chung](../SUPABASE-ADMIN-IMPLEMENTATION.md).

- [ ] Thêm repository DB sau endpoint context; scope profile từ server, no-store, chỉ trả context tối thiểu.
- [ ] Import thử 122 dòng hiện có từ registry đã sửa xưng hô; so count/nhóm/code/bốn đại từ với nguồn được duyệt, không hardcode giới hạn 122.
- [ ] Dry-run/diff: thêm/sửa/trùng/thiếu/inactive, phát hiện version conflict; áp dụng có transaction và audit khi được giao.
- [ ] Giữ UUID và link ổn định; uniqueness profile+code, không tái cấp code cũ cho người khác. Không tự đổi sang token link mới.
- [ ] Database là nguồn chính sau cutover; re-import không ghi đè admin hoặc resurrect recipient vô hiệu hóa.
- [ ] Phân biệt invalid/inactive với lỗi dịch vụ ở nội bộ; fallback friend an toàn và không ghi tương tác nhận nhầm.
- [ ] Test sáu biến thể, xưng hô đầu câu/option, mã trùng khác profile, link cũ, cache, DB timeout và invalid payload.
- [ ] Bàn giao export link có kiểm tra domain/CSV, cutover flag phía server và rollback có kiểm soát; không fallback file ngầm.

Hoàn thành khi API thật đọc DB và dữ liệu import đối chiếu đủ, không làm mất tương thích link.
