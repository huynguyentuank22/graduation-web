# Phase 30 — Tích hợp, compatibility và phát hành V4

**Trạng thái: đã triển khai theo phạm vi giao ngày17/11; kiểm chứng và giới hạn tại [RESULTS](../phase-30-v4-guestbook-integration-qa/RESULTS.md).**

## Copy và state

- [x] Theo yêu cầu mới17/11: thêm post_toolbar_wishes sau parking, kiểm tra sáu profile/kind và legacy snapshot fingerprints.
- [x] Cập nhật senior/junior/friend!A70 trong workbook được giao; macro và ZIP members khác không đổi. Importer đọc5 segment, không hardcode ghi đè lời chúc; registry private không đổi.
- [x] Chốt whitelist old→new revision theo profile/kind và mapping ID identity có xác minh. Migrate checkpoint hợp lệ: completed vẫn completed, invitationOpened/toolbar/history/choice giữ đúng; không mở gate cho fresh user.
- [x] Giữ local key profile/recipient và kiểm tra stale/corrupt/unknown revision. Không đoán tương thích mọi revision hoặc reset người đã hoàn tất chỉ vì copy đổi.
- [ ] Xử lý queue sessionStorage revision cũ: drain phiên đã cấp token theo snapshot cũ; queued start chưa ack cần chính sách tương thích server có allowlist hoặc handoff đã test. Không gán event cũ vào revision/recipient mới.
- [x] V4 không sửa first_completed provenance đã lưu. Nếu sau này thêm node, phải có proposal/mapping khác, không dùng bản kế hoạch copy-only để tự mở scope.

## QA và vận hành

- [x] Hai site friend: guestbook browser/hosted; sáu profile/kind có regression navigation và graph. Prefill/default/invalid/lookup có unit/context regressions. Không gọi đây là mọi tổ hợp thiết bị thật.
- [x] Guestbook không JEV/nội dung tracking/RSVP; pending input mở bảng được hủy đúng, đóng form dùng lại được; không late response đổi scene.
- [x] GET pagination cùng timestamp, tạo mới giữa các trang, refresh, edit không đổi vị trí; fixtures100+ không tải hết trước khi thấy bảng.
- [ ] Anonymous NULL, signed tự sửa tên, mất token, reload quyền sửa, pending/published/hidden, lỗi/mạng/offline/429/503, nonce và version race.
- [x] Security: direct DB/RPC denied, public whitelist, profile isolation mọi đường, XSS literal, strict schema, capability không URL/bundle/logs và limiter nhiều instance.
- [ ] Visual/a11y 1440×900,390×844,320×568, ngang/safe area; bàn phím ảo thật khi có thiết bị. Không gọi giả lập viewport là đã test iPhone/Android thật.
- [ ] npm test, build Huy/Lina, scripts V3 liên quan + tests V4 mới trong CI; screenshots/art review, advisors và staged/preview smoke được giao, fixtures được dọn.
- [x] Runbook moderation, policy/notice lưu trữ, limiter/secret config server, xử lý yêu cầu xóa và mất token, rollback không xóa wishes.
- [ ] Chủ thiệp duyệt kết quả rồi mới push/deploy theo chỉ định; xác minh cả hai domain sau release, không tự đăng lời chúc giả lên production.
