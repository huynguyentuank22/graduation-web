# Phase 20 — Quy tắc

- Không báo ?to hoạt động dựa trên JSON parse hoặc mock resolver đơn lẻ; phải kiểm tra browser → context → graph → option/reply.
- Expected copy lấy từ sheet/normalized data đã rà, không chỉ so UI với chính giá trị module đang trả.
- Dữ liệu khách thật không dùng trong screenshot/test fixture public hoặc CI log; bảng link cá nhân là tài liệu riêng của chủ thiệp.
- Link dùng domain đúng profile đã xác nhận; không gửi preview/local URL như link thật, không đoán domain Lina từ domain Huy.
- Không tự gửi email/tin nhắn, đổi workbook, push hoặc deploy khi chỉ được giao QA/xuất link.
- Không gọi số khách có link là số khách xác nhận; không thêm tracking hoặc RSVP backend.
- Dùng ảnh sẵn có và bảng ánh xạ mood; không thêm yêu cầu gen ảnh làm điều kiện hoàn tất phase.
