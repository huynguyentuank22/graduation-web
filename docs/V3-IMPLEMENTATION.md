# Kế hoạch triển khai V3

Nguồn yêu cầu: [SPEC-v3.md](SPEC-v3.md), kế thừa SPEC.md và SPEC-v2.md theo phạm vi trong SPEC-v3. **Đã được giao triển khai local ngày 15/11/2026.** Phase 12–14 triển khai runtime; phase 15 dùng source draft; phase 16 tùy chọn hiện hoãn; phase 17 theo dõi kiểm tra và giới hạn ở [RESULTS](phase-17-v3-integration-qa/RESULTS.md). Chưa push/deploy.

| Phase | Phạm vi | Phụ thuộc | Tài liệu |
|---|---|---|---|
| 12 | Graph, copy hậu thiệp, milestone, parking schema rỗng | Baseline V2, profile 10 và UI 11 | [Tasks](phase-12-v3-story-data/TASKS.md), [Rules](phase-12-v3-story-data/RULES.md), [Plans](phase-12-v3-story-data/PLANS.md) |
| 13 | Engine, validator, controller, checkpoint, skip entitlement | 12 | [Tasks](phase-13-v3-experience-state/TASKS.md), [Rules](phase-13-v3-experience-state/RULES.md), [Plans](phase-13-v3-experience-state/PLANS.md) |
| 14 | Story Continue, toolbar, quickView, parking overlay, animation | 12–13; icon tạm được phép | [Tasks](phase-14-v3-navigation-ui/TASKS.md), [Rules](phase-14-v3-navigation-ui/RULES.md), [Plans](phase-14-v3-navigation-ui/PLANS.md) |
| 15 | Home/Parking icon và tái dùng envelope | Hợp đồng toolbar và style hiện hành | [Tasks](phase-15-v3-navigation-assets/TASKS.md), [Rules](phase-15-v3-navigation-assets/RULES.md), [Plans](phase-15-v3-navigation-assets/PLANS.md) |
| 16 | Recipient links, token, tone (tùy chọn) | 12–13, cần chốt phạm vi trước runtime | [Tasks](phase-16-v3-personalization/TASKS.md), [Rules](phase-16-v3-personalization/RULES.md), [Plans](phase-16-v3-personalization/PLANS.md) |
| 17 | Integration, regression, accessibility, preview, bàn giao | 12–14; art/persona có fallback hoặc ghi hoãn | [Tasks](phase-17-v3-integration-qa/TASKS.md), [Rules](phase-17-v3-integration-qa/RULES.md), [Plans](phase-17-v3-integration-qa/PLANS.md) |

## Phạm vi ưu tiên và điểm cần xử lý

- V1/V2 mô tả skip luôn có, invitation terminal, deep link thiệp và nút replay cuối thiệp. Khi triển khai V3, áp dụng gate completion, invitation có next và story Continue của V3. Các mô tả cũ là baseline, không phải hành vi đích V3; cập nhật trực tiếp các mục runtime liên quan trong cùng thay đổi triển khai, chưa ghi chúng là đã thực hiện trong đợt docs.
- Phase 11 giới hạn không đổi graph/thiệp là phạm vi riêng phase 11. Phase 12–14 là phạm vi V3 mới theo SPEC-v3, không mở lại toàn bộ redesign giao diện.
- SPEC-v3 §3.3 vừa nêu ba reply có chung next, vừa cho tách reply dài. Mặc định giữ chung next; nếu tách, kiểm tra đường nhánh tới cùng điểm hội tụ, không buộc renderer nhận ID reply cụ thể.
- Dùng contentRevision của flow ánh xạ flowRevision của progress; document rõ trước khi triển khai persistence.
- Cá nhân hóa đã triển khai local qua [phase 18–20](PERSONALIZATION-IMPLEMENTATION.md): workbook senior/junior/friend + Xưng hô, context server theo ?to, progress riêng từng mã, không public registry. Production chưa cấu hình registry/deploy; xem [kết quả](phase-20-personalized-links-qa/RESULTS.md).
- Parking đã có ba điểm do chủ thiệp cung cấp; overlay hiển thị loại xe, giờ và giá tham khảo, giá chưa biết dùng null. Hai icon người dùng cung cấp nằm trong public/assets/ui, đang dùng ở mức source draft; lỗi ảnh vẫn giữ nút có nhãn.
- RSVP sau thiệp là lựa chọn local gần nhất, không có API ghi nhận; giữ câu V2 theo yêu cầu và rà copy hỏi lặp trước khi sửa.

## Truy vết acceptance

| Nhóm SPEC-v3 §10 | Phase chịu trách nhiệm | Bằng chứng dự kiến |
|---|---|---|
| First visit, hash/query/back, completion gate | 13–14, xác minh 17 | Unit controller + browser context mới |
| Ba nhánh hậu thiệp và graph mở rộng | 12–13, xác minh 17 | Validator/engine + UI và số request API |
| Story/quickView, toolbar, parking, maps, focus | 14, xác minh 17 | E2E, geometry, keyboard, preview |
| Persistence/reload/revision/storage failure/race | 13–14, xác minh 17 | Unit và E2E có kiểm soát interruption |
| Profile isolation, copy/token/mood/icon fallback | 12–16, xác minh 17 | Build/test từng profile, fallback khi thiếu dữ liệu |
| Responsive, reduced motion, regression V2/phase 11 | 14–15, xác minh 17 | UI nhiều viewport và kiểm tra thiết bị thật khi có |

Trạng thái và bằng chứng cụ thể theo [kết quả phase 17](phase-17-v3-integration-qa/RESULTS.md). Chưa nghiệm thu art native, thiết bị thật hoặc screen reader; không đánh dấu các hạng mục đó hoàn tất.
