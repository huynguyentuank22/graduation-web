# Phase 21 — Nền Supabase và phân quyền

Trạng thái: đã triển khai schema/RLS trên grad-web Singapore. [Kết quả](../phase-25-supabase-launch-qa/RESULTS.md), [vận hành](../phase-25-supabase-launch-qa/OPERATIONS.md). Hosted restore chưa diễn tập; chưa launch hai site.

- [x] Chốt project/region/môi trường, tài khoản quản lý và giới hạn chi phí trước thao tác remote.
- [x] Thiết kế schema recipients, sessions, events, progress, profiles, membership và audit; constraints/index/UTC/version theo contract.
- [x] Thiết lập migration có version, seed ẩn danh và kiểm tra build lại DB sạch; không để dữ liệu khách thật trong SQL được commit.
- [x] Tách quyền khách/API/admin; bật RLS và grants tối thiểu; policy theo membership/profile, không dựa user_metadata.
- [x] Thiết kế Auth admin, bootstrap owner được chỉ định, thu hồi quyền; không cấp quyền tự động cho user mới đăng ký.
- [x] Xác minh cách dùng SDK/key/env phía server theo docs mới; khóa phiên bản dependency và lockfile khi cài.
- [x] Test role anon, authenticated không membership, viewer/editor/owner, cross-profile và API dùng key đặc quyền.
- [x] Bàn giao schema/access matrix, quy trình migration/backup/rollback; chưa chuyển production hoặc bật tracking.

Hoàn thành khi schema tái tạo được và test quyền/constraints có bằng chứng, không chỉ SQL chạy thành công.
