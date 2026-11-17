# Phase 28 — Supabase và API lưu bút

**Trạng thái: đã triển khai theo phạm vi giao ngày17/11; kiểm chứng và giới hạn tại [RESULTS](../phase-30-v4-guestbook-integration-qa/RESULTS.md).**

## Database và quyền

- [x] Khi được giao code, kiểm tra tooling/changelog/docs Supabase hiện hành và CLI --help; tạo migration mới bằng CLI, không sửa migration đã apply.
- [x] Tạo graduation_wishes theo contract chốt: profile FK, body/name checks, anonymous⇒NULL, status/version/timestamps/hash/nonce; created_at bất biến.
- [x] Index list (profile_id,status,created_at DESC,id DESC), unique(profile_id,client_nonce); xác minh query plan bằng fixtures 100+ và lớn hơn nếu có rủi ro cụ thể.
- [x] RLS on, revoke direct CRUD anon/authenticated; service-only RPC cần thiết có EXECUTE/search_path đúng. Không làm rộng quyền bảng recipients/events.
- [x] Atomic create/idempotency/quota; atomic edit theo token+version; moderation actor/profile/version và audit cùng transaction. Không lưu hash/token trong audit.
- [x] Storage limiter HMAC/TTL riêng và cleanup; quota không phụ thuộc process Map, không xóa wishes bằng cron retention interactions.

## API và quản trị

- [x] Shared normalization/validation; strict request schema, byte limit/413 đúng, JSON/Origin và profile server. Tái dùng helper an toàn, không đổi lỗi API cũ ngoài ý muốn.
- [x] GET published whitelist + keyset cursor; cùng timestamp vẫn đúng thứ tự, giới hạn 12/30 và không truy vấn theo ?to.
- [x] POST idempotent, anonymous NULL, policy published phía server; 429/503 không giả success.
- [x] PATCH capability+version, giữ created_at; state transition moderation theo contract, không tự revive hidden.
- [x] Private owner read nếu contract 27 chốt: đọc lại version/status/pending bằng capability trong body, không public cache/URL secret.
- [x] api/admin actions wishes/wish-moderate, filter/status/cursor, requireAdmin và audit; viewer không ghi.
- [x] Nối dev route /api/wishes cho GET/POST/PATCH/mine; build không import module server/secrets vào browser. Preview deploy chưa được giao.

## Kiểm chứng và bàn giao

- [x] Tests DB/API: hai profile, anonymous/signed, Unicode/8 dòng, XSS literal, malformed JSON/cursor/token, oversized body và status codes.
- [x] Concurrent duplicate POST, nonce khác token, edit/admin version race, loss ack, limiter qua hai instance, rollback không ghi audit dở dang.
- [x] Direct PostgREST/RPC denied cho anon/authenticated; public/private/admin DTO không có secret hoặc dữ liệu profile khác.
- [x] Rebuild sạch, migration trên môi trường thử được giao, advisors và hosted smoke bằng fixtures dọn được; ghi bằng chứng và khác biệt môi trường.
- [x] Bàn giao API examples không có dữ liệu thật, config server cần thiết, moderation policy và backend failure behavior cho phase 29/30.
