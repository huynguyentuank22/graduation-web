# Phase 19 — Kế hoạch

1. Dùng dữ liệu phase 18 đã rà và chốt cấp registry server; xác định file build/dev/API cần thay trước khi sửa.
2. Tách resolver/context và token renderer thành module kiểm thử độc lập; định nghĩa một kết quả fallback duy nhất cho mã không hợp lệ.
3. Chọn graph đúng context, validate bank/mood/token; cập nhật revision và checkpoint migration khi nội dung default thay đổi.
4. Nối UI, Home/quickView/reload và input routing; kiểm tra server/client cùng bank semantics, không log/gửi đại từ lên provider không cần thiết.
5. Thêm regression đổi mã trong cùng tab, mã trùng giữa hai profile, storage cũ và API trả muộn; chạy build profile độc lập.
6. Bàn giao phase 20; chưa tự xuất link gửi thật, push hoặc deploy từ checklist.
