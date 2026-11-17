# Phase 29 — Kế hoạch

1. Nhận contract 27 và API 28; có thể mock DTO trước để dựng UI, nhưng mock không chứng minh persistence/security đã hoàn thành.
2. Review art source/alpha/biên slice, chuẩn bị manifest/crop cho cả hai profile; dựng fallback parchment/gỗ bằng CSS nếu artwork đang chờ, ghi rõ tạm.
3. Thêm utility thứ tư và dialog module vào renderer; kiểm tra gate, pending-input cancellation, focus và overlay stacking trước composer.
4. Làm list/cursor/refresh rồi composer ẩn danh/ký tên; xử lý prefill, Unicode, server statuses và envelope retry.
5. Thêm private owner edit/concurrency/reconcile; sau đó admin panel moderation có filter, role và request cancellation.
6. Tích hợp API thật ở môi trường thử; kiểm tra không lẫn profile, không rò token/draft và không chặn hội thoại khi backend lỗi.
7. Chạy browser tests và chụp ma trận desktop/mobile; bàn giao asset review, giới hạn bàn phím thật và UI states cho phase30.

Art có thể chuẩn bị sớm, nhưng không đánh dấu native/9-slice đạt chỉ vì PNG được renderer hiển thị đẹp ở một kích thước.
