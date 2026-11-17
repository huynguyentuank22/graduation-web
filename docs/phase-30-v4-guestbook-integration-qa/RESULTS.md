# V4 — Kết quả triển khai17/11/2026

## Đã làm

- Phase27 contract: công khai ngay theo điều chỉnh mới nhất; anonymous mặc định, capability owner-read, optimistic edit, ẩn/khôi phục có audit, quota shared, notice và quy trình xóa thật.
- Phase28: API /api/wishes GET/POST/PATCH/mine, admin wishes/wish-moderate; DB RLS và revoke direct access; SQL invoker service-only; shared limiter và cron. Ba migration additive trong supabase/migrations đã apply project grad-web Singapore (geglpotpsohriwzrnamq); không sửa recipients hay logs cũ.
- Phase29: toolbar4 icon cùng gate; dialog gỗ/giấy/pin, list keyset12/30, composer dưới list, signed prefill và anonymousNULL, counter, edit/reload/retry, focus/Escape; admin lazy pane. Ba ảnh đổi tên/move giữ byte, ART-REVIEW ghi giới hạn nguồn AI.
- Phase30 sau yêu cầu mới17/11: sáu template/canonical/importer có node post_toolbar_wishes riêng sau parking. Revision personalized-41e2d4e0d955-4 và mapping legacy giữ checkpoint/provenance/queue. Workbook ver4.0 senior/junior/friend!A70 đã cập nhật5 segment, hàng72 cao hơn72pt để đủ chữ; VBA và các ZIP member khác byte-identical. Có backup private/cay-hoi-thoai-v2-ver4.0-before-wishes-node.xlsm. Workbook vốn nằm trong gitignore, đã sửa local theo yêu cầu.

## Bằng chứng

Regression chọn bài sửa bổ sung: hai bài trên cùng browser chỉ có một nút Sửa; chọn bài cũ và lưu đúng ID, bài còn lại giữ nguyên; chọn tiếp bài thứ hai nạp đúng nội dung. Chạy cả Huy/Lina trong test:guestbook, không ghi fixtures lên DB thật cho bài test này.

| Lệnh/kiểm tra | Kết quả |
| --- | --- |
| npm test |71 tests pass: DB rebuild/RLS/API/Unicode/cursor/quota/ownership/version + graph/progress/queue |
| npm run build, INVITATION_PROFILE=lina npm run build |Cả hai build pass|
| npm run test:guestbook |Huy/Lina mock: toolbar320/390/1440, gửi ngay, lỗi503/retry, signed/anonymous, HTML literal, owner edit/reload, pagination105fixtures|
| node scripts/verify-guestbook.mjs --hosted |Hai site localhost→API→Supabase thật→admin ẩn/khôi phục→public refresh→guest edit/reload; hai server processes cùng quota, nonce retry/conflict; fixtures dọn sạch|
| npm run test:invitation-navigation |Sáu profile/kind pass, pre/post invitation tiếp tục/đóng và cùng phiên|
| npm run test:custom-input |Submission/outcome/variant/replay; guestbook mở khi JEV pending hủy và phục hồi choice form|
| npm run test:invitation-download |Bốn desktop/mobile Huy/Lina: PNG loại nút, khung/progress giữ nguyên, lỗi/retry pass|
| npm run test:invitation-iphone |WebKit iPhone13 hai profile: share/cancel/retry và icons pass; không phải máy iPhone thật|
| npm run test:admin-sent, npm run test:admin-performance |Owner/editor/viewer marker/counters/filter và latency/cancellation/profile/account isolation pass|

Hosted smoke bắt được việc business SQLSTATE40001 có thể bị tầng HTTP retry đến timeout503. Đã đổi business conflict sang PT409 (HTTP409), RPC client retry(false), hosted retest xác nhận409 và quota429. Tests DB/API giữ regression này.

Security advisors: không có WARN mới từ V4. INFO RLS-no-policy ở wishes/limiter là chủ ý deny direct access (đã revoke), giống server-only session tables. WARN leaked-password protection đã tồn tại trước V4, không tự đổi Auth. Cron guestbook-rate-cleanup đã có; hosted kiểm tra wishes còn0 sau QA, không để bài test public.

## Giới hạn và chưa phát hành

Review giao diện tiếp theo17/11: chủ thiệp phản hồi nền gỗ/form xấu; đã bỏ ảnh portrait gỗ kéo giãn, làm header parchment và composer giấy ghim max620px. Browser regression mới xác minh chín cửa sổ giấy, form/nút gọn desktop, một cột mobile và lỗi404 giữ draft. Local8000 trước đó chạy process cũ không có route /api/wishes nên404; đã restart đúng process node dev.mjs, GET thực tế trả200. Chỉ restart local, không deploy production.

- Chưa push/deploy hai site; DB đã sẵn sàng, giao diện mới còn local.
- Chưa test bàn phím ảo/Photos trên iPhone/Android thật; viewport/browser automation không thay máy thật.
- Artwork còn source draft, chưa cleanup native24/16/64px và alpha255; CSS crop/chín cửa sổ giữ góc, fallback parchment vẫn đọc được. Không chứng nhận art production.
- Delivery logs vẫn best-effort và TTL cũ; guestbook không sửa các giới hạn tracking ngoài compatibility đã nêu.
- Regression cuối chạy trên working tree mới, không lấy kết quả phiên cũ. WebKit console503 là fixture lookup lỗi có chủ ý trong script, không là lỗi download.


Guestbook update 17/11: composer precedes the pinned wishes list; refresh label is Refresh. Guests choose blue, red, purple, yellow or pink paper, persisted as color in create/edit/public/private DTOs. Existing notes default to yellow. DB migration 20261117113205 preserves old RPC signatures and capability/version/status checks.

Color update checks: npm test 71/71; mock guestbook Huy/Lina pass (composer order, purple submission, owner edit); Huy build pass. Hosted transaction verified purple create and rolled back fixture.

Admin moderation: optional reason is an inline input (300 characters), no browser prompt. Hide/private/publish send immediately, disable card controls while saving, reload filtered results and announce success/errors.
