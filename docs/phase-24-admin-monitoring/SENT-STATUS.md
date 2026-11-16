# Đánh dấu gửi thiệp thủ công — 16/11/2026

## Hành vi

- Cột Thao tác có Đánh dấu đã gửi, sau đó Đã gửi ✓ (bấm để bỏ đánh dấu). Tooltip có thời gian; Copy link độc lập.
- Link hiện thêm nhãn Đã gửi/Chưa gửi cho cả viewer. Owner/editor mới được sửa; API và RPC kiểm tra quyền/profile/version.
- Thêm số Đã gửi và Chưa gửi toàn profile, gồm cả inactive; lọc Gửi thiệp Tất cả/Đã gửi/Chưa gửi áp dụng danh sách/phân trang/CSV. Không trộn với mở thiệp/RSVP/hoàn tất.
- sent_at là timestamp server. RPC có row lock, kiểm tra version và audit. Retry cùng trạng thái không đổi thời gian/version hoặc ghi audit trùng. Sửa/import thông tin người nhận giữ marker.
- Không tự gửi tin nhắn, không suy ra đã giao/đọc; không backfill lịch sử cũ.

## Kết quả

- Migration `20261116083934_recipient_sent_status.sql` đã áp dụng grad-web. Hosted test bật/tắt một recipient QA trong transaction rollback, không sửa người thật. Quyền RPC chỉ service_role, anon/authenticated không gọi trực tiếp.
- `npm test`: 46/46 pass; DB test bao gồm default null, owner/editor/viewer, khác profile, stale version, retry, audit và giữ marker sau edit.
- `npm run test:admin-sent`: browser API mock owner/editor/viewer pass, copy không ghi, nút toggle/counters/filter, chọn profile độc lập. Đã nối CI.
- Build Huy/Lina pass. API/UI mới còn local, chưa push/deploy; chỉ schema đã lên Supabase.
