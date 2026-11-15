# Phase 21 — Kế hoạch

1. Đọc SPEC và kế hoạch chung; ghi rõ tài nguyên dự kiến, môi trường và điểm chưa chốt.
2. Chốt access matrix và schema; xác định khóa profile/recipient/session để không ghép chéo.
3. Khi được giao triển khai, tạo môi trường thử và migration bằng tooling được xác minh; seed ẩn danh.
4. Thử constraints, transactions, quyền từng role và bootstrap/thu hồi admin; kiểm tra advisory liên quan.
5. Tạo lại từ DB sạch và thử rollback/restore phù hợp; ghi kết quả và chuyển contract cho phase 22–24.
