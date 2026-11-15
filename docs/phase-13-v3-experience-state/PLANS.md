# Phase 13 — Kế hoạch

1. Viết bảng transition/guard và quy tắc phục hồi từ SPEC-v3 §5 trước khi nối renderer.
2. Mở rộng engine/validator cùng fixtures phase 12; giữ tương thích input curated bank.
3. Thêm controller và persistence, namespace theo profile/recipient, kiểm tra checkpoint lỗi và revision mới.
4. Test first visit, Home trước/sau end, skip hợp lệ/bị chặn, hash/back và request abort.
5. Bàn giao controller cho phase 14; chưa nối runtime V3 vào production khi UI chưa hỗ trợ end/story.

Quyết định triển khai cần ghi lại: checkpoint fallback cụ thể và ánh xạ revision. Nếu chưa có personalization, recipientKey luôn là default; không lấy nguyên mã URL chưa xác minh.
