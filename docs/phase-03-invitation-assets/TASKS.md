# Phase 03 — Tasks

## Browser tab identity

- [x] Use graduation-cap asset INV-02 as favicon for both profiles.
- [x] Keep profile-specific tab titles in `profile.json`: `graduation - Hy` and `graduation - Lina`; apply in local dev and static builds.

## Bổ sung icon giờ và liên hệ (15/11/2026)

- [x] Chuẩn bị prompt INV-06 đồng hồ và INV-07 điện thoại; cách tích hợp tại [CONTACT-AND-TIME.md](CONTACT-AND-TIME.md).
- [x] Nhận `clock_icon_source.png`, tích hợp INV-06-SOURCE trước dòng thời gian cho Huy/Lina; chưa nghiệm thu native.
- [x] Nhận `phone_icon_source.png`, tích hợp dòng gọi tùy chọn; icon thông tin tăng 28 lên 36 CSS px.
- [x] Thêm hai liên hệ do chủ thiệp cung cấp cho mỗi profile, renderer tạo link `tel:` cho từng số.
- [x] Nhận ảnh, số liên hệ từng profile và triển khai theo checklist bổ sung.
- [ ] Kiểm tra fit thiệp sau khi thêm hai liên hệ cho mỗi profile.

- [ ] Tạo/chốt FX-01/02 cùng canvas 64×48, chuyển trạng thái không giật.
- [x] Nhận thiết kế FX-01 tại `public/assets/props/envelope_closed_source.png` (1448×1086, nền ngoài trong suốt) để dùng tạm cho prototype.
- [x] Tạo bản nháp FX-02 dựa trên FX-01 và đối chiếu canvas/vị trí phần thân.
- [ ] Thử hiệu ứng chuyển trạng thái trong giao diện; bản xuất 64×48 chuẩn sẽ được họa sĩ hoàn thiện sau.
- [x] Nhận FX-02 tại `public/assets/props/envelope_open_source.png`; hai ảnh nguồn cùng canvas 1448×1086. Phần thân gần trùng vị trí (mép trái lệch khoảng 1 px, mép dưới 1 px khi bỏ pixel viền alpha thấp).
- [ ] Tạo/chốt INV-01..04, ghi thông số 9-slice cho khung thiệp.
- [x] Nhận thiết kế INV-01 tại `public/assets/invitation/invitation_card_frame_source.png` (1254×1254, ngoài khung trong suốt) dùng tạm cho prototype.
- [ ] Dựng/kiểm tra bản 9-slice INV-01 và ghi slice widths khi họa sĩ xuất bản production; thử thiệp cao trên phone.
- [x] Nhận thiết kế INV-02 tại `public/assets/invitation/graduation_cap_icon_source.png` (1254×1254, nền ngoài trong suốt) dùng tạm cho prototype.
- [ ] Thử độ rõ của icon mũ ở 24×24 px khi xuất bản production.
- [x] Nhận thiết kế INV-03 tại `public/assets/invitation/calendar_icon_source.png` (1254×1254, nền ngoài trong suốt) dùng tạm cho prototype.
- [ ] Thử độ rõ của icon lịch ở 24×24 px khi xuất bản production.
- [x] Nhận thiết kế INV-04 tại `public/assets/invitation/location_pin_icon_source.png` (1254×1254, nền ngoài trong suốt) dùng tạm cho prototype.
- [ ] Thử độ rõ của icon địa điểm ở 24×24 px khi xuất bản production.

**Bộ ảnh prototype:** Đã có đủ FX-01/02 và INV-01..04. Việc nghiệm thu kích thước native, 9-slice và hiển thị trên phone vẫn mở cho giai đoạn tích hợp/họa sĩ.
- [ ] Kiểm tra kích thước, transparency, độ sắc pixel và tên file.
- [ ] Thử khung thiệp cao trên màn hình phone.

Hoàn thành khi phong bì và khung thiệp đã nghiệm thu, vẫn đọc được nội dung HTML.

**Cho prototype:** Có thể dùng phong bì và khung thiệp bằng HTML/CSS tạm thời để viết và thử code trước khi FX-01/02, INV-01..04 được họa sĩ bàn giao. Phase 03 chưa hoàn thành về asset; không đưa chữ ngày/giờ/địa điểm vào ảnh tạm.

**Trạng thái 12/11/2026:** Đã đủ ảnh tạm FX-01/02 và INV-01..04, đã xem phong bì và thiệp trên desktop cùng viewport 390×844. **Hoàn thành cho prototype**, chưa nghiệm thu art production/native 9-slice.
