# V5 — Phát hành và rollback

Mốc release đã apply hosted19/11: migration `20261119040836_admin_statistics_release_start.sql`; xem [RELEASE-START](../phase-33-v5-dashboard-summary/RELEASE-START.md). UI hiện tại cần statisticsStartedAt/sinceRelease và không fallback legacy. Đã kiểm tra aggregate nguồn độc lập hai profile/RLS, không xóa dữ liệu gốc. Không apply lại migration; khi rollback UI giữ aggregate/trigger để không mất số liệu mới. Chưa push/deploy UI.

Trạng thái19/11/2026: chủ thiệp đã giao apply V5 hosted. Đã áp migration vào grad-web, kiểm tra aggregate cả hai profile và quyền function; dữ liệu RSVP mới khớp query độc lập. Chưa push/deploy UI hoặc smoke bằng phiên đăng nhập của người dùng. Các bước dưới đây giữ làm runbook.

## Thứ tự

1. Kiểm tra project/environment được giao, tình trạng Git và migration đã apply. V5 chỉ thêm aggregate, không thay dữ liệu/bảng hay tracking. Không apply lại migration ngày giờ lời chúc đã có trên hosted.
2. Apply **migration mới** `supabase/migrations/20261119033654_admin_dashboard_v5_summary.sql` bằng quy trình migration hiện hành. Không chạy trực tiếp file baseline cũ, không drop function.
3. Đăng nhập admin có membership, gọi summary riêng Huy/Lina: có object mới, không PII; `total=sent+unsent`, `sentRsvp.base=sent`, `anonymous.openedRsvp.base=anonymous.invitation`, responded không vượt base. Kiểm tra số độc lập trong cùng transaction/snapshot, cutoff started_at90ngày và invitation_opened. Không so hai query khác thời điểm rồi kết luận lệch.
4. Kiểm tra thiếu cookie/không có membership bị chặn; RPC trực tiếp anon/authenticated vẫn không được execute. Kiểm tra no-store và Server-Timing, không ghi cookie/secret/tên thật vào báo cáo.
5. Sau khi backend đúng schema, phát hành UI. Smoke hai profile, zero state, mark-sent/bỏ gửi, filter, retry, list/modals và response chậm. Đo latency request thực, phân biệt thời gian DB với network/render. Không thay quyền để chữa lỗi thống kê.
6. Kiểm tra thêm trên thiết bị thật, zoom menu200% và trình đọc màn hình thực nếu có; các bước này chưa được chứng nhận bởi test CSS zoom local.

## Khi có lỗi

- Backend cũ: UI báo số liệu chưa đúng định dạng V5, có retry; bảng danh sách vẫn hoạt động. Kiểm tra version migration trước, không fallback các số legacy vào chart.
- Dữ liệu vi phạm invariant: điều tra aggregate/tập lọc trong cùng snapshot, không clamp hoặc sửa dữ liệu khách để che lỗi.
- Nếu cần rollback UI, đưa code dashboard về phiên bản trước; **giữ migration additive** vì mọi trường legacy vẫn nguyên nghĩa. Không xóa function, drop dữ liệu hoặc cấp thêm quyền.

Không phát hành lẫn các thay đổi khác trong working tree mà chưa rà soát diff. Test local và giới hạn tại [RESULTS](RESULTS.md).
