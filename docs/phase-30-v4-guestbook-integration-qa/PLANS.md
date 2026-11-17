# Phase 30 — Kế hoạch

1. Trước khi đổi copy, snapshot revision/graph contract và thiết kế compatibility whitelist cho progress/queue/server start. Bàn giao sớm cho phase28 để không phát hiện reset completion sát ngày release.
2. Theo giao việc mới17/11, thêm node post_toolbar_wishes sau parking và cập nhật3 sheet workbook; review mapping revision cũ/mới, không rewrite snapshot cũ. Import lại sáu template/canonical từ nguồn mới.
3. Chạy ma trận state: fresh pre-card, đã mở thiệp chưa hoàn tất, completed, replay trước/sau thiệp, input pending, queue offline chưa start/đã start, nhiều tab, revision lạ và storage bị chặn.
4. Chạy luồng guest→API→DB→admin→public refresh và các race/idempotency/security tests. Kiểm tra limiter thật dùng chung chứ không chỉ mocked Map.
5. Chạy regression thiệp/download/iPhone, toolbar navigation/replay, personalization, tracking/outcome/variant và admin performance/sent marker; bổ sung CI cho V4 khi code.
6. Chụp UI desktop/mobile với fixtures; test bàn phím/focus/reduced-motion, asset alpha/slices và 100+ bài. Ghi rõ những gì chưa thử trên máy thật.
7. Viết RESULTS và OPERATIONS khi có bằng chứng: cấu hình hai site, moderation/notice/retention, mất capability, retry/quota, rollback giữ dữ liệu và cách dọn fixtures.
8. Tạo preview chỉ khi được giao; chờ chủ thiệp duyệt phát hành. Sau deploy được giao, smoke cả Huy/Lina, xác nhận profile isolation và không còn fixtures.

Không mở rộng sang Realtime hoặc xây lại toàn admin. Nếu gặp gate chưa đạt, giữ feature chưa public và ghi blocker cụ thể, không đánh dấu phase hoàn thành.
