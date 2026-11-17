# V4 — Brief và nghiệm thu asset

Trạng thái17/11: chủ thiệp đã cung cấp ba ảnh nguồn và giao đổi tên/chuyển file; đã chuyển vào public/assets/ui, bỏ tên cũ bằng Move-Item, giữ nguyên byte. Prompt nguồn tại [SPEC-v4 §6](../SPEC-v4.md#6-assets-phải-chuẩn-bị); prompt là draft, không chứng nhận kích thước production.

Bộ prompt để chủ thiệp gen trước: [prompts/README.md](prompts/README.md). Ba ảnh cần mới là icon Lời chúc, giấy và ghim; board ưu tiên review/tái dùng nền gỗ có sẵn, chưa yêu cầu gen thêm.

| Asset ID | Source dự kiến | Đích hậu kỳ/kiểm tra |
| --- | --- | --- |
| NAV-WISHES-SOURCE | public/assets/ui/nav_wishes_icon_source.png | 24×24 native sau cleanup; bảng gỗ + giấy + ghim; apparent size tương đương ba icon cũ, alpha/crop dữ liệu |
| WISH-BOARD-SOURCE | dialogue_character_panel_source.png đang có hoặc wish_board_frame_source.png | Review khả năng reuse; nếu resize cần biên/corner/slice đo thực tế, không stretch cả minh họa |
| WISH-PAPER-SOURCE | public/assets/ui/wish_paper_source.png | 64×64 sau cleanup, 9-slice, center opaque đều màu, góc compact; chiều cao giấy tăng được |
| WISH-PIN-SOURCE | public/assets/ui/wish_pin_source.png | 16×16 hoặc24×24; alpha ngoài, tâm ghim rõ khi hiển thị nhỏ |

Palette: chestnut/tan, plum-brown outline, parchment kem vàng, rose/gold tiết chế. Không chữ pre-render, nền xanh/checkerboard, rotate blur, gradient mượt hoặc copy game có bản quyền.

**Reference hiện tại:** wish_paper_source.png do chủ thiệp cung cấp (tên cũ Pixelated Torn Parchment Sheet.png); đã review hướng giấy mỏng, tâm kín. Không còn thiếu reference. Xem [ART-REVIEW](ART-REVIEW.md) về alpha và CSS sampling; chưa chứng nhận native production.

Checklist sau khi có source: dimensions → alpha bbox/center opacity → pixel cleanup → corner/slice có số đo → short/500-codepoint/multiline card ở desktop/mobile → screenshot. Ghi source provenance, draft/final, kích thước và slice trong asset-review; chỉ map manifest production sau review. Build đang copy public, không tạo pipeline copy riêng nếu không cần.
