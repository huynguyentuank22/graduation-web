# Lộ trình dự án

| Phase | Nội dung | Tài liệu |
| --- | --- | --- |
| 01 | Định hướng hình ảnh | [phase-01-art-direction](phase-01-art-direction/PLANS.md) |
| 02 | Tài sản giao diện hội thoại | [phase-02-core-assets](phase-02-core-assets/PLANS.md) |
| 03 | Tài sản thiệp mời | [phase-03-invitation-assets](phase-03-invitation-assets/PLANS.md) |
| 04 | Động cơ hội thoại | [phase-04-dialogue-engine](phase-04-dialogue-engine/PLANS.md) |
| 05 | Lắp ráp website | [phase-05-website](phase-05-website/PLANS.md) |
| 06 | Xác minh và phát hành | [phase-06-launch](phase-06-launch/PLANS.md) |

Thứ tự trên theo bảng sản xuất của SPEC. Phase 04 có thể bắt đầu song song với phase 01–03 nhờ dữ liệu và placeholder. Xem [SPEC.md](SPEC.md) để biết yêu cầu đầy đủ.

## Nâng cấp hội thoại V2

Nguồn yêu cầu: [SPEC-v2.md](SPEC-v2.md). Phase 01–06 giữ lịch sử v1; phase 07–09 nối tiếp tương ứng Phase A–C của v2. Hiện mới lập tài liệu, mọi task mới đều chưa đánh dấu hoàn thành.

| Phase | Phạm vi | Kế hoạch | Quy tắc | Công việc |
| --- | --- | --- | --- | --- |
| 07 — V2 Scripted dialogue (Phase A) | Graph ba lần lựa chọn, chỉ Huy, custom offline | [PLANS](phase-07-v2-scripted-dialogue/PLANS.md) | [RULES](phase-07-v2-scripted-dialogue/RULES.md) | [TASKS](phase-07-v2-scripted-dialogue/TASKS.md) |
| 08 — V2 Curated JEV routing (Phase B) | Input, curated bank, endpoint và JEV adapter | [PLANS](phase-08-v2-jev-routing/PLANS.md) | [RULES](phase-08-v2-jev-routing/RULES.md) | [TASKS](phase-08-v2-jev-routing/TASKS.md) |
| 09 — V2 Portraits and polish (Phase C) | Mood portraits, accessibility và hồi quy | [PLANS](phase-09-v2-portraits-polish/PLANS.md) | [RULES](phase-09-v2-portraits-polish/RULES.md) | [TASKS](phase-09-v2-portraits-polish/TASKS.md) |

Thứ tự: 07 → 08 → 09. Có thể chuẩn bị art phase 09 song song, nhưng tích hợp theo hợp đồng mood/fallback. Phase 08 cần tài liệu JEV thật để tích hợp live; thiếu key/provider vẫn phải có fallback. Chỉ triển khai phase được giao.

SPEC v2 ưu tiên cho hội thoại và input; SPEC v1 cùng các cập nhật đã duyệt tiếp tục áp dụng cho thiệp cuối, event data và bố cục. Canonical thoại v2 mục 4 thay kịch bản v1; nếu có thay đổi tiếp theo phải cập nhật data theo yêu cầu mới. Không tự cập nhật ngày giờ hay thiết kế lại thiệp.
