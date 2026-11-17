# Phase 28 — Kế hoạch

1. Chốt đầu vào phase 27, đọc schema/RLS/admin hiện tại và tài liệu Supabase/CLI mới nhất khi bắt đầu code.
2. Thiết kế migration additive và fixtures; tạo bảng/constraints/index/quyền cùng các hàm giao dịch tối thiểu. Không sửa migration lịch sử.
3. Xây normalize/cursor/public/private DTO và create/list/edit/owner-read; nối local route để test qua HTTP thật.
4. Nối limiter chung/idempotency trong transaction; kiểm tra lost ack và nhiều instance trước khi bàn giao đường ghi công khai.
5. Mở rộng admin API có version/audit atomic và quyền profile; không yêu cầu frontend phải tin role lưu sẵn.
6. Chạy DB rebuild + API tests và hosted staging smoke khi được giao; xác minh quyền trực tiếp, query plan, retention/cleanup. Dọn fixtures.
7. Ghi RESULTS khi có bằng chứng, bàn giao contract thực tế/config cho phase 29 và runbook phase 30. Chưa tự deploy hai site.

Backend có thể được phát triển trước final artwork bằng fixtures, nhưng tính năng chưa được coi hoàn thành nếu thiếu moderation/anti-spam hoặc còn lộ trường private.
