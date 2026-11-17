# Phase 14 — Thiệp tiếp tục, toolbar và overlay

- [x] Thêm ui.endNote cho Huy/Lina: chỉ hiện node end, chữ nhỏ dưới phải, không tương tác. Regression trong verify-custom-input kiểm tra đủ ba variant kết thúc của cả hai profile ở 800px và 390px, đúng vị trí, không chồng lời kết và biến mất sau Home.

Trạng thái: đã triển khai local; bằng chứng tại phase 17/RESULTS.md. Nguồn: [SPEC-v3 §2, §6, §8](../SPEC-v3.md). Phụ thuộc phase 12–13; dùng icon tạm nếu phase 15 chưa xong.

- [x] Renderer chung: story Continue đi hậu thiệp. QuickView trước thiệp có Tiếp tục tới hậu thiệp; quickView ở hậu thiệp có Đóng giữ node/phase/mood/lựa chọn; Escape luôn đóng về node gốc.
- [x] Bỏ nút replay dưới thiệp, bỏ nút Bỏ qua ở mọi giai đoạn; Home phát lại và icon Thiệp mở quickView.
- [x] Thu thiệp về icon bằng animation ngắn, khóa double click; reduced motion/tab nền/lỗi animation vẫn kết thúc transition đúng một lần.
- [x] Toolbar đúng ba nút chỉ có icon Home/Thiệp mời/Bãi giữ xe theo thứ tự, neo trên phải với safe area; giữ title/aria-label, không có nút Bỏ qua.
- [x] Render choice hậu thiệp không input/JEV; render end giữ lời kết và toolbar, không Next vô nghĩa.
- [x] QuickView giữ state hội thoại và trạng thái typewriter hợp lệ; đóng không mất nội dung/mood/lựa chọn/vị trí và focus.
- [x] Parking overlay đọc data profile, empty-state trung thực, cuộn riêng; thiếu icon vẫn có nút đầy đủ.
- [x] Nối JSON mới qua build/dev/profile resolver khi được thêm; cả hai profile chỉ nhận dữ liệu của mình.
- [x] Keyboard, Escape, focus trap/restore, nhãn/title, vùng chạm ≥44px; modal bản đồ bên trong thiệp đóng theo đúng lớp.
- [x] Test UI transitions/overlays/reload; kiểm tra khung thoại ổn định, chevron dưới phải, portrait vuông, viewport nền kín và liên hệ liền mạch.

Điều kiện bàn giao: luồng V3 dùng được bằng chuột/chạm/bàn phím với fallback icon; chưa tuyên bố có dữ liệu bãi xe hoặc RSVP backend.
