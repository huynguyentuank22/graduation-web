# Phase 08 — V2 Curated JEV routing (Phase B) — Plans

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

1. Nhận graph/input contract từ phase 07; đọc SPEC-v2.md mục 5–7, 9 và 11.2.
2. Xác minh tài liệu JEV thật: endpoint, auth, model, request/response, JSON/enum và tham số hỗ trợ. Ghi các thông tin còn thiếu; không suy diễn từ tên JEV hay coi đó mặc nhiên là OpenAI-compatible.
3. Tạo response-bank.vi.json metadata và toàn bộ custom response node theo mục 5; validate input/scene/bank/allowlist/fallback/bridge trên server và engine.
4. Hoàn thiện resolveCustomResponse, history theo cảnh và client routing service; thêm form gửi/quay lại, Unicode validation, pending/error/cancel.
5. Thêm endpoint server-side và adapter theo tài liệu thật; kiểm tra Vercel Functions tồn tại cùng dist, dữ liệu bank được đóng gói server-side. Không giả định build tĩnh tự mang theo API.
6. Áp dụng timeout, rate limit, giới hạn body và kiểm tra đầu ra. Khi provider chưa cấu hình, dùng fallback thật; phần provider live còn mở tới khi có tài liệu và cấu hình được ủy quyền.
7. Kiểm tra mock lỗi/đầu ra xấu và staging endpoint thực tế khi được giao. Bàn giao hợp đồng, cấu hình cần thiết và bằng chứng kiểm tra, không ghi secret.
