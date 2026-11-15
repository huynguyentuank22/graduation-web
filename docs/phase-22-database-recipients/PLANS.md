# Phase 22 — Kế hoạch

1. Chốt mapping registry hiện có → DB, recipient UUID/code/version và hợp đồng lỗi context.
2. Làm công cụ dry-run và diff bằng fixture; thử conflict, inactive, code trùng và rollback import.
3. Nối repository DB vào context dưới cấu hình server; test local/staging, so output với sáu template.
4. Khi được giao import thật, kiểm kê trước/sau ở chế độ riêng tư; giữ bản bàn giao private có kiểm soát.
5. Kiểm tra các link hiện có và hai domain; bàn giao nguồn DB cho session/tracking/admin, chưa tự cutover production.
