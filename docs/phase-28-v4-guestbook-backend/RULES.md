# Phase 28 — Quy tắc

- Contract phase27 đã chọn công khai ngay theo yêu cầu chủ thiệp. Client không quyết status, profile hoặc thời gian; RPC create đặt published sau validation/quota.
- Dữ liệu guestbook ở bảng riêng; không dùng interaction_events/anonymous_events, không JEV. Không ràng buộc recipient_id/?to để xác định người viết.
- RLS bật và không cấp direct CRUD cho anon/authenticated. Secret chỉ server; service client vẫn phải scope profile và kiểm tra quyền từng API/RPC.
- Public query select whitelist ngay từ server, không select * rồi gửi browser lọc. Pending/hidden không public dù có ID; owner read không làm thành public list.
- Hash capability, kiểm tra an toàn và transaction/version guard. Không log raw token, full request body, raw IP hay provider/SQL stack.
- POST retry cùng nonce/hash trả bản gốc; không tạo thêm bài/trừ quota/ghi audit trùng. PATCH không làm đổi created_at/status; version guard ngăn race với moderation và không tự revive hidden.
- Quota shared và cập nhật atomic, TTL có cleanup. Công khai ngay không bỏ validation/honeypot/quota. Lỗi limiter/backend trả503, không fallback ghi không kiểm soát.
- Ẩn không xóa, không gọi retention 90 ngày để xóa wishes. Hard-delete chỉ theo quy trình đã chốt, chưa tự thêm API.
- Không tự tạo project, đổi Auth/password, chỉnh production env hay apply DB thật khi phạm vi chỉ docs. Khi được giao triển khai, ghi rõ môi trường và fixtures trước thao tác có dữ liệu.

Admin moderation: optional reason is an inline input (300 characters), no browser prompt. Hide/private/publish send immediately, disable card controls while saving, reload filtered results and announce success/errors.
