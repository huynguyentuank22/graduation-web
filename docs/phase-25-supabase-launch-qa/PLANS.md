# Phase 25 — Kế hoạch

1. Lập test matrix và bộ fixture ẩn danh từ hợp đồng phase 21–24; ghi baseline V3 để so hồi quy.
2. Kiểm tra quyền/constraints và integration DB trước, rồi E2E/browser/admin với failure injection.
3. Review import/export, credentials, logging, retention/notice và thử rollback trên môi trường thử.
4. Chuẩn bị bản review cụ thể: migration, diff dữ liệu private, env checklist không có giá trị bí mật, preview, kết quả test và cutover/rollback runbook.
5. Khi được giao launch, cấu hình từng môi trường, migrate/import theo thứ tự và bật DB lookup trước tracking/admin; smoke test hai profile. Dừng cutover nếu dữ liệu/quyền không đúng, không sửa bằng cách mở quyền public.
6. Bàn giao vận hành cập nhật người nhận/import, vô hiệu hóa, xem lịch sử, xuất dữ liệu và khôi phục sự cố; ghi giới hạn còn lại.
