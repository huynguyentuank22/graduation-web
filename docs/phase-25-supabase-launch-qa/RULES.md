# Phase 25 — Quy tắc

- Chỉ báo thành công khi browser/API/database/admin đã được đối chiếu; mock/unit không thay thế integration thật.
- QA dùng dữ liệu ẩn danh trong artifact được commit; dữ liệu thật chỉ ở nơi riêng tư được phép.
- Không tự push/deploy, tạo tài nguyên có phí, nhập khách thật hoặc gửi link từ checklist.
- Rollback không tự drop table, purge event, tái cấp code hoặc phục hồi active status cũ.
- Không báo link là xác thực danh tính, lựa chọn là có mặt, hoặc GET/prefetch là người thật đã xem.
- Đánh dấu rõ thiết bị/provider/database/production nào đã thử và chưa thử; không dùng kết quả V3 cũ làm bằng chứng Supabase mới.
