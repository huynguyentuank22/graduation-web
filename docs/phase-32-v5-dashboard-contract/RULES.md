# Phase 32 — Rules

- Đọc SPEC-v5, SPEC, docs/AGENTS và quy tắc phase24. V5 ưu tiên tại dashboard và mẫu số RSVP mới; các quy tắc dữ liệu khách và quyền hiện hành tiếp tục áp dụng.
- Mã đã gửi là marker thủ công, không phải trạng thái khách đọc tin. Tiến trình không tự bật `sent_at`.
- Link mặc định đếm phiên trong 90 ngày, không đếm người, không DISTINCT tên, không yêu cầu hoàn tất để lấy RSVP đã mở thiệp.
- Contract additive: tuyệt đối không đổi nghĩa trường legacy yes/maybe/no thành tập lọc mới. UI mới phải dùng object mới.
- Tổng mã vẫn gồm inactive; KPI cá nhân hóa chia tổng mã, RSVP cá nhân hóa chia sent. KPI default mở/hoàn tất chia visits, RSVP default chia invitation.
- Thiếu trường mới khác số 0. Không fallback từ số legacy, không hardcode ví dụ, không dùng Math.max để giấu responded vượt base.
- Phase32 chỉ chốt hợp đồng/thiết kế; không dùng checklist để chạy migration, đọc dữ liệu cá nhân thật hoặc phát hành.
