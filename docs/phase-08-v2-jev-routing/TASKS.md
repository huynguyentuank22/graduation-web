# Phase 08 — V2 Curated JEV routing (Phase B) — Tasks

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

- [x] Ghi hợp đồng JEV đã xác minh hoặc ghi rõ dependency còn thiếu; không ghi credential vào docs.
- [x] Thêm response-bank.vi.json cho greeting, graduation_news, attendance và các reply canonical mục 5.
- [x] Validator kiểm tra ID tồn tại/type/speaker, bank đúng input/scene, allowlist, fallback và hội tụ đúng bridge.
- [x] Hoàn thiện input resolver theo allowlist; invalid ID dùng fallback của input hiện tại.
- [x] Ô nhập trực tiếp có Gửi, validation Unicode/whitespace/độ dài, trạng thái gửi và chống double submit.
- [x] Abort request và bỏ stale result khi skip/replay/back; lịch sử không chứa raw text.
- [x] POST /api/dialogue/route xác minh scene/input, Content-Type, method, body và allowlist server-side.
- [x] Adapter JEV theo tài liệu thật, timeout, rate limit có giới hạn triển khai được ghi rõ; env example chỉ có placeholder.
- [x] Build/deployment đóng gói bank và endpoint cùng frontend tĩnh; .vercelignore không loại dữ liệu/test cần thiết.
- [x] Test cả ba bank: đúng ID, chéo cảnh, invitation/admin/bridge giả, sai JSON, timeout, HTTP lỗi, thiếu key, confidence thấp.
- [ ] Test câu có ý chưa chắc, câu nhiều ý, prompt injection, link, Unicode và payload quá dài.
- [x] Kiểm tra client bundle/network không lộ key hoặc gọi JEV trực tiếp; option cố định không gọi endpoint.
- [x] Kiểm tra 27 nhánh cũ + custom/fallback đều tới thiệp; event.json và thiệp giữ nguyên.
- [x] Khi được ủy quyền preview: xác minh endpoint server-side thật và offline fallback; ghi bằng chứng. Không đánh dấu provider live hoàn tất nếu chỉ dùng mock.
