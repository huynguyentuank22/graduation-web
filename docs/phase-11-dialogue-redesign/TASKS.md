# Phase 11 — Công việc

## Điều chỉnh 16/11 — neo cụm trả lời

- [x] Neo option và form Tự nhập/Gửi sát đáy vùng chữ, giữ padding/khung/portrait.
- [x] Regression kiểm tra câu ngắn không kéo cụm trả lời lên, panel không co và nội dung không chồng nhau.
- [x] Test/build và UI cả Huy/Lina trên bảy viewport đạt; đối chiếu [kết quả](RESULTS-ANSWER-ANCHOR.md), SPEC và quy tắc phase.

## Công việc nền tảng

- [x] Đối chiếu ảnh tham chiếu với CSS/renderer và yêu cầu hiện tại.
- [x] Lập kế hoạch desktop/mobile, menu, input, portrait và kiểm tra hai profile.
- [x] Hướng bố cục được chấp thuận làm thử; đã chỉnh vùng nhân vật vuông theo yêu cầu tiếp theo.
- [x] Prototype local bằng dữ liệu thật; giữ input/pending/fallback hiện có.
- [x] Tái cấu trúc renderer và CSS dialogue, bỏ các override portrait/layout cũ.
- [x] Kiểm tra bố cục sáu viewport cho Huy và Lina.
- [ ] Kiểm tra bàn phím ảo trên thiết bị thật.
- [x] 16 test Node; UI flow/fallback/skip/replay/thiệp cuối ở ba viewport; layout + click-to-complete/advance ở sáu viewport. API không thay đổi.
- [ ] Cập nhật SPEC tương ứng sau duyệt, tạo preview và bàn giao.
- [ ] Phát hành production khi được giao.

- [x] Thêm nền gỗ CSS cho option, hover/focus sáng và active lún; giữ input nền giấy.

- [x] Rút bộ prompt còn 3 asset bổ sung: nền nhân vật vuông, khung portrait vuông, nameplate 5:1.

- [x] Bỏ prompt outer-frame cũ và option normal/hover/pressed. Khung thoại/option hiện có giữ nguyên; không dùng yêu cầu border-only cũ cho ba prompt mới.

- [x] Vùng nhân vật desktop aspect 1:1, portrait vuông lớn và nameplate rộng 5:1; kiểm tra lại hai profile, sáu viewport bằng automation.

- [x] Thu gọn cột nhân vật (desktop 220–280px, tablet 200px), giữ vuông và bỏ câu chú thích input cho cả Huy/Lina; gỡ aria-describedby trỏ tới chú thích đã bỏ.

- [x] Nhận Rustic Pixel Wood Panel.png làm nguồn DLG-01; kiểm tra 1254x1254 RGBA và alpha (giữa 253, ngoài góc 0). Chưa tích hợp, chưa xác minh native/slice.

- [x] Sửa responsive: nền/vách cột phải stretch theo cột trái, chỉ portrait giữ vuông; bỏ vùng nền hở dưới cột phải khi nội dung xuống dòng.

- [x] Mobile: bỏ chiều cao cố định trùng với `inset: 0` ở lớp thiệp, đồng bộ nền gốc với nền sân trường để không lộ dải màu giấy khi viewport động co lại.

- [x] Thiệp có một lễ (Lina) thu gọn cả khung ngoài; khung lễ lấp đầy vùng nội dung, giữ khoảng cách hai khung theo padding ở mọi scale. Thiệp nhiều lễ giữ lưới hai cột.

- [x] Đảo phụ thuộc chiều cao: cột chữ quyết định panel; portrait co theo chiều cao có sẵn, không làm cột trái dư chỗ.

- [x] Nhận Clean Rustic Parchment Frame.png làm nguồn DLG-02; kiểm tra 1254x1254 RGBA, góc alpha 0 / giữa 253; chưa tích hợp hoặc xác minh native/slice.

- [x] Nhận Pixel-Art Wooden Parchment Nameplate.png làm nguồn DLG-03; 1983x793 RGBA, silhouette rõ ~5.55:1, padding có alpha mờ; cần cleanup/crop trước tích hợp.

Đã đổi tên/chuyển ba nguồn vào public/assets/ui và ghép thử local qua DLG-01/02/03-SOURCE cho Huy/Lina. PNG gốc giữ nguyên pixel; padding bảng tên được crop bằng CSS background viewport. Chưa native/9-slice production hoặc deploy.

- [x] Tăng safe padding portrait lên 12px desktop / 8px mobile để mũ, tua và vai không sát viền.
