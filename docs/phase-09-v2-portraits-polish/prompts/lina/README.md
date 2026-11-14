# Biểu cảm Lina

Đính kèm **ảnh gốc `public/assets/portraits/Lina.png` cho mỗi lần gen**. Không dùng ảnh Huy, không lấy biểu cảm vừa gen làm gốc cho ảnh tiếp theo để tránh trôi thiết kế.

| Prompt | Nét mặt | File đầu ra |
|---|---|---|
| PT-L-HAPPY.txt | Vui rõ, mắt cười, miệng cười mở | portrait_lina_happy.png |
| PT-L-EMPATHETIC.txt | Trấn an, mắt mở tự nhiên, cười kín cân đối | portrait_lina_empathetic.png |
| PT-L-PLAYFUL.txt | Trêu vui, nháy một mắt | portrait_lina_playful.png |
| PT-L-SHEEPISH.txt | Ngượng nhẹ, mắt mở, cười hé răng nhỏ | portrait_lina_sheepish.png |
| PT-L-THOUGHTFUL.txt | Suy nghĩ, mắt nhìn hơi lên lệch nhẹ, miệng gần thẳng | portrait_lina_thoughtful.png |

Ưu tiên happy → empathetic → playful → sheepish → thoughtful. Neutral và happy giữ ảnh gốc theo lựa chọn mới. Đây là hướng nét mặt để duyệt, có thể chỉnh sau khi xem kết quả.

## Current local assets

- Neutral and happy: `Lina.png` (approved original).
- Empathetic: `portrait_lina_empathetic.png`.
- Playful: `portrait_lina_playful.png`.
- Sheepish: `portrait_lina_sheepish.png`.
- Thoughtful: `portrait_lina_thoughtful.png` via `PT-L-THOUGHTFUL`.
- Retained, inactive happy alternative: `portrait_lina_happy_alternate.png`.

All are prototype sources, not native96 production assets. Thoughtful was renamed and moved from `Thoughtful Lina in Graduation Cap.png`: 1254x1254 RGBA, alpha 0-255, alpha>=128 bounds (178,0)-(1044,1254); original bounds (181,0)-(1042,1254). Canvas matches; exact silhouette alignment remains unverified. Sheepish still has low-alpha halos and a few stronger stray blue pixels; source retained unchanged.

Lina dialogue nodes use only the six mapped moods above. Former warm/grateful/excited/surprised nodes explicitly use happy (approved original Lina portrait); no dedicated variants are available for those optional moods.
