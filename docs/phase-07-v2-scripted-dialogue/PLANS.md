# Phase 07 — V2 Scripted dialogue (Phase A) — Plans

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

1. Đọc SPEC-v2.md mục 0–4, 7, 9–11 và đối chiếu graph/engine/UI hiện tại; lưu baseline event.json và thiệp cuối để kiểm tra hồi quy.
2. Chuyển canonical script mục 4 thành graph theo ID: greeting → reply → grad_news → reply → invite_bridge_1 (hoặc đi thẳng lịch) → invite_intro_2 → invite_question → reply → envelope_intro_1 → envelope → invitation.
3. Tạo ba cụm lựa chọn, mỗi cụm hai câu soạn sẵn và mục Tự nhập. Mỗi nhánh có phản hồi/mood riêng, hội tụ về bridge của cảnh.
4. Chuẩn bị input node và fallback hợp lệ cho cả ba cảnh; hỗ trợ input tối thiểu trong engine/validator để graph chạy được. Trong Phase A chọn Tự nhập đi thẳng tới fallback qua resolver, chưa gửi API hay mở form gửi.
5. Renderer chỉ hiện Huy; lựa chọn là mảng động, cursor/focus rõ ràng. Giữ typewriter, skip, replay, hash và fallback portrait.
6. Chạy kiểm tra 8 tổ hợp cố định, ba đường custom offline và hồi quy thiệp. Ghi bằng chứng trước khi đánh dấu hoàn tất; bàn giao hợp đồng input sang phase 08.
