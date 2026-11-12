# Phase 02 — Tasks

Kết quả kiểm tra ảnh nguồn: [ASSET-REVIEW.md](ASSET-REVIEW.md). Các ô xuất asset vẫn để mở vì chưa tạo bản native cuối.

- [x] Chọn avatar `viewer` riêng cho web Huy; không dùng Lina. Ảnh neutral hiện có tại `public/assets/portraits/portrait_viewer_neutral.png`.
- [ ] Xuất/kiểm tra PT-V-01 ở 96×96 px theo SPEC; file hiện là ảnh nguồn 1254×1254 có nền trong suốt.
- [x] Duyệt thiết kế PT-V-02 và lưu ảnh nguồn tại `public/assets/portraits/portrait_viewer_happy.png`; cùng canvas 1254×1254, nền trong suốt.
- [x] Nhận và duyệt thiết kế PT-H-02 tại `public/assets/portraits/portrait_huy_happy.png`; cùng canvas 1254×1254, vị trí tổng thể gần khớp `Hy.png`.
- [ ] Xuất/kiểm tra PT-H-01 và PT-H-02 ở 96×96 px; đối chiếu vị trí và làm sạch pixel alpha.
- [ ] Xuất/kiểm tra PT-V-02 ở 96×96 px theo SPEC; đối chiếu vị trí với PT-V-01 sau khi xuất.
- [ ] Xuất BG-01 từ ảnh nguồn 1672×941 theo kích thước/pixel grid phù hợp; ghi rõ nếu chọn khác mục tiêu 320×180 trong SPEC.
- [ ] Tạo/chốt các portrait PT-H-01/02 và PT-V-01/02, cùng khung và nhận dạng nhất quán.
- [ ] Tạo/chốt UI-01..05; ghi thông số 9-slice cho UI-01 và UI-03.
- [x] Nhận bản nháp UI-01 tại `public/assets/ui/dialogue_frame_source.png` (1254×1254, nền ngoài trong suốt).
- [ ] Chuyển UI-01 thành nguồn 9-slice 64×64, kiểm tra viền khi kéo rộng/cao và ghi slice widths; chưa coi ảnh nguồn là asset hoàn chỉnh.
- [x] Nhận bản nháp UI-02 tại `public/assets/ui/nameplate_frame_source.png` (2172×724, vùng ngoài trong suốt).
- [ ] Xuất/kiểm tra UI-02 ở 80×24 px và thử tên “Huy”/“Bạn” trên giao diện.
- [x] Giữ bản nháp UI-03 tại `public/assets/ui/choice_box_source.png` (1254×1254, ngoài khung trong suốt) làm phương án dự phòng.
- [ ] Khi lắp giao diện, so sánh UI-03 với việc dùng lại UI-01 và nút HTML/CSS; chỉ xuất 9-slice UI-03 nếu thật sự cần khung riêng.
- [x] Nhận bản nháp UI-04 tại `public/assets/ui/choice_cursor_source.png` (1254×1254, nền ngoài trong suốt).
- [ ] Xuất/kiểm tra UI-04 ở 16×16 px; xác nhận mũi tên còn rõ ở kích thước thật.
- [x] Nhận bản nháp UI-05 tại `public/assets/ui/next_indicator_source.png` (1254×1254, nền ngoài trong suốt).
- [ ] Xuất/kiểm tra UI-05 ở 12×12 px và xác nhận mũi tên còn rõ ở kích thước thật.
- [ ] Kiểm tra kích thước, transparency, độ sắc pixel và tên file theo manifest.
- [ ] Thử portrait và khung thoại trên kích thước desktop/phone.

Hoàn thành khi phần mở đầu đến lựa chọn hiển thị nhất quán và asset được nghiệm thu.

**Trạng thái 12/11/2026:** Hoàn thành **bộ ảnh tạm cho prototype** và đã xem khung hội thoại/portrait trên desktop cùng viewport 390×844 ở phase 05. Các mục chưa tích ở trên là việc bàn giao cho họa sĩ; phase 02 **chưa nghiệm thu production**.
