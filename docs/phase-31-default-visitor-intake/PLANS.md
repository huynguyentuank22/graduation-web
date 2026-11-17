# Phase 31 — Kế hoạch và kết quả

Trạng thái: hoàn tất local; migration đã apply lên Supabase hosted; chuẩn bị push theo yêu cầu.

1. Chốt hợp đồng: route relation → graph và token theo hai profile; bắt buộc tên và quan hệ.
2. Bổ sung hàm tạo context default từ tên/quan hệ; thêm form trước engine và bản lưu sessionStorage để reload cùng tab khôi phục đúng lượt.
3. Mở rộng start anonymous để server tự suy graph từ quan hệ, validate tên, lưu metadata idempotent vào `anonymous_sessions`; thêm migration additive.
4. Thêm endpoint admin đọc các lượt có quan hệ, có phân trang và membership/profile scope; thêm giao diện xem.
5. Cập nhật summary copy, disclosure, SPEC và tài liệu vận hành/retention.
6. Kiểm tra unit/API/browser cho Huy/Lina, link cá nhân hóa, route từng option, retry/conflict, admin scope, XSS và reload; cập nhật RESULTS.
7. Trước phát hành phải áp dụng migration đúng project Supabase và chạy hosted QA; push/deploy theo chỉ định riêng.
