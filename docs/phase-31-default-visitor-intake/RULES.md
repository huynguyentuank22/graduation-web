# Phase 31 — Quy tắc

- Các lượt có tên tự khai hiển thị trong bảng admin chung, đánh dấu link mặc định và quan hệ; mỗi dòng là một phiên, không tạo recipient hay coi là một người duy nhất.

- Chỉ link mặc định mới hỏi thông tin. Một `?to=` hợp lệ phải giữ nguyên context và vào đúng hội thoại cá nhân hóa.
- Lựa chọn `em` chọn graph `junior`; `anh`, `chị`, `thầy` chọn `senior`; `bạn` chọn `friend`. Không thêm graph `teacher` trong phase này.
- Quan hệ được gửi là allowlist; client không được tự áp đặt graph hoặc profile. Server kiểm tra quan hệ, profile, flow revision, token và UUID phiên.
- Tên và quan hệ đều bắt buộc. Tên là nội dung khách tự khai, NFC/trim, tối đa 80 code point; dùng textContent ở admin. Không nhận HTML, IP, fingerprint hoặc URL gốc.
- Tên và quan hệ chỉ lưu ở anonymous session, không tạo recipient record. Giữ retention 90 ngày và RLS/API admin hiện có; không cấp truy cập DB trực tiếp cho anon/authenticated.
- Retry cùng startId/token phải giữ nguyên tên, quan hệ, graph và revision; không cho retry ghi đè metadata. Home tạo session mới như hiện tại.
- Progress/checkpoint không lưu tên/quan hệ. Nếu giữ lựa chọn để khôi phục sau reload, chỉ dùng sessionStorage theo tab và profile; không đưa vào localStorage, URL hoặc log.
- Admin query bắt buộc membership hiện hành và profile scope. Tên/quan hệ hiển thị bằng textContent; danh sách là các lượt xem, không đại diện cho người duy nhất.
- Theo yêu cầu giao diện mới: bỏ thông báo lưu dữ liệu trên form, nút bắt đầu nằm sát sau ô chọn quan hệ. Giữ chính sách lưu dữ liệu 90 ngày ở backend/admin.
- Form nằm trong viewport cố định, scale đồng đều theo cả chiều rộng/cao khi thiếu chỗ; không cuộn trang. Resize/visualViewport/font và lỗi validation đều đo lại kích thước.
- Không đổi RSVP, completion, toolbar, recipient registry hay nội dung workbook. Không push/deploy ngoài chỉ định riêng.
