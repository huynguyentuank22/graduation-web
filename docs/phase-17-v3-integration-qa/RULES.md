# Phase 17 — Quy tắc

- Viết regression theo hành vi/geometry/request quan sát được, không chỉ so chuỗi CSS hoặc mirror implementation.
- Test browser context mới thật sự cho first visit; state seeded dùng riêng cho replay, không che mất lỗi gate.
- Đếm request RSVP hậu thiệp riêng với JEV trước thiệp; không kết luận không gọi JEV chỉ vì không thấy spinner.
- Ma trận hai profile và viewport dùng chung chuẩn; test completion không dựa vào số lần click cố định.
- Ghi rõ automated, manual, chưa kiểm tra; mô phỏng viewport không chứng minh thanh browser/Android trên máy thật.
- Không sửa event để làm test pass, không tạo parking giả, không gọi RSVP local là xác nhận đã gửi.
- Preview và kết quả QA không tự cấp quyền push main/deploy; chỉ thực hiện khi có yêu cầu riêng.
