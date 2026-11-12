# Phase 07 — V2 Scripted dialogue (Phase A) — Tasks

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

- [x] Lập bảng migration node cũ → node mới, giữ envelope/invitation và đường truy cập trực tiếp.
- [x] Chuyển schema/graph theo ID; tạo đầy đủ canonical option, reply, bridge và fallback cho ba cảnh.
- [x] Thêm input contract tối thiểu: input node, fallbackNext, resolver và kiểm tra đích fallback; metadata chuẩn bị cho phase 08.
- [x] Loại node viewer khỏi tuyến chạy; UI chỉ render tên/portrait Huy.
- [x] Hiển thị lựa chọn RPG, cursor, focus và touch target tối thiểu 44 CSS px; hỗ trợ mảng option mở rộng.
- [x] Mood thiếu ảnh fallback neutral/happy; asset ID chỉ thêm khi file thật tồn tại.
- [x] Kiểm tra 8 tổ hợp 2×2×2 đều tới envelope → invitation và nội dung từng reply đúng nhánh.
- [x] Kiểm tra custom ở cả ba cảnh tới fallback đúng cảnh rồi hội tụ; không gọi API.
- [x] Kiểm tra skip/replay/#invitation, typewriter, reduced motion và mở rộng thêm node/options.
- [x] Xác nhận event.json không đổi; thiệp hai lễ, Maps và layout hiện tại không hồi quy.
- [x] Ghi kết quả test/build và preview desktop/mobile; không đánh dấu xong chỉ vì checklist đã được tạo.
