# Phase 34 — Tasks: dashboard biểu đồ và accessibility

Trạng thái: **đã triển khai và kiểm thử UI local với fixture API**. RPC thật đã kiểm thử trong PGlite; tích hợp hosted chờ bước phát hành. Phụ thuộc: contract32/backend33. Bằng chứng: [RESULTS phase35](../phase-35-v5-dashboard-qa/RESULTS.md).

- [x] Dựng section 01 Link cá nhân hóa: tổng mã, donut Đã gửi/Chưa gửi, đúng 3 KPI tương tác/mở thiệp/hoàn tất đầu, thanh RSVP trong tập đã gửi.
- [x] Dựng section 02 Link mặc định: đúng 3 KPI phiên truy cập/mở thiệp/hoàn tất và thanh RSVP trong tập phiên đã mở thiệp 90 ngày.
- [x] Thay card legacy 10/6 bằng layout mới; không giữ card sent/unsent/yes/maybe/no trùng thông tin chart.
- [x] Thêm helper render/format nhỏ theo vanilla JS hiện có; chart dùng CSS/SVG, không thêm thư viện nặng hoặc ảnh tĩnh.
- [x] Validate payload mới và invariant; thiếu schema/số bất thường báo lỗi riêng, không coi là zero hoặc fallback legacy.
- [x] Làm zero state rõ, legend 4 nhãn + count + %, responded/base; độ rộng theo số tuyệt đối, không theo % đã làm tròn.
- [x] Thêm text/aria mô tả donut và thanh, màu đủ phân biệt/tương phản; nội dung số đọc được không cần nhìn màu.
- [x] Scope CSS riêng summary, responsive theo >=900 / 600–899 / <600px; mobile legend 2 cột, không tràn ngang; kiểm tra CSS zoom200%.
- [ ] Kiểm tra bổ sung zoom200% qua menu trình duyệt/thiết bị thật và screen reader thực tế; test tự động không chứng nhận các môi trường này.
- [x] Giữ loadSummary abort/generation/profile/retry, list/summary độc lập và loading/error riêng.
- [x] Kiểm tra filter/page không tải summary; đánh dấu/bỏ gửi, ghi dữ liệu, refresh/chuyển profile cập nhật các phần đúng như hiện tại.
- [x] Cập nhật browser mocks/assertion card cũ bằng các assertion chart/count/base/nhãn có cùng kiểm tra nghiệp vụ.

## Gate

- [x] Dữ liệu đúng hai nguồn, không PII, không số demo, không gộp phiên thành người.
- [x] Hai profile, zero state, malformed payload, keyboard/mobile/stale responses đều được kiểm tra có bằng chứng.
- [x] Bảng recipient, filter tự động và các modal quản trị/lời chúc không bị CSS hoặc renderer V5 tác động.
