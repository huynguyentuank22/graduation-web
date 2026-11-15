# Phase 21 — Nền Supabase và phân quyền

Trạng thái: chỉ docs, chưa triển khai. Contract: [kế hoạch chung](../SUPABASE-ADMIN-IMPLEMENTATION.md).

- [ ] Chốt project/region/môi trường, tài khoản quản lý và giới hạn chi phí trước thao tác remote.
- [ ] Thiết kế schema recipients, sessions, events, progress, profiles, membership và audit; constraints/index/UTC/version theo contract.
- [ ] Thiết lập migration có version, seed ẩn danh và kiểm tra build lại DB sạch; không để dữ liệu khách thật trong SQL được commit.
- [ ] Tách quyền khách/API/admin; bật RLS và grants tối thiểu; policy theo membership/profile, không dựa user_metadata.
- [ ] Thiết kế Auth admin, bootstrap owner được chỉ định, thu hồi quyền; không cấp quyền tự động cho user mới đăng ký.
- [ ] Xác minh cách dùng SDK/key/env phía server theo docs mới; khóa phiên bản dependency và lockfile khi cài.
- [ ] Test role anon, authenticated không membership, viewer/editor/owner, cross-profile và API dùng key đặc quyền.
- [ ] Bàn giao schema/access matrix, quy trình migration/backup/rollback; chưa chuyển production hoặc bật tracking.

Hoàn thành khi schema tái tạo được và test quyền/constraints có bằng chứng, không chỉ SQL chạy thành công.
