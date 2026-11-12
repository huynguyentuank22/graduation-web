# V2 portrait asset review

| Mood | File | Trạng thái | Kích thước nguồn |
| --- | --- | --- | --- |
| empathetic | public/assets/portraits/portrait_huy_empathetic.png | Huy đã chọn bản calm smile; dùng làm placeholder prototype | 1254×1254 |

Ảnh nguồn được giữ nguyên, chưa xác nhận native 96×96 hoặc alignment pixel với neutral. Cần kiểm tra alpha, silhouette và xuất production riêng khi bàn giao họa sĩ. Các mood ưu tiên còn lại vẫn chờ ảnh; phase 09 chưa hoàn tất.

## Playful

- File: public/assets/portraits/portrait_huy_playful.png
- Người dùng chọn bản Playful Graduate Portrait làm placeholder prototype.
- Nguồn: 1254×1254, giữ nguyên ảnh. Chưa xác nhận native 96×96, alpha sạch hay alignment pixel với neutral.
- Mapping: PT-H-PLAYFUL → huy.portraits.playful. Các mood còn thiếu vẫn chưa hoàn tất.

## Sheepish

- File: public/assets/portraits/portrait_huy_sheepish.png
- Người dùng chọn bản Sheepish Graduation Oops Portrait làm placeholder prototype.
- Nguồn: 1254×1254; giữ nguyên ảnh. Chưa xác nhận native 96×96, alpha sạch hay alignment pixel với neutral.
- Mapping: PT-H-SHEEPISH → huy.portraits.sheepish. Mood ưu tiên thoughtful vẫn chờ ảnh.

## Thoughtful

- File: public/assets/portraits/portrait_huy_thoughtful.png
- Người dùng chọn bản Thoughtful Pixel Art Graduate Portrait làm placeholder prototype.
- Nguồn: 1254×1254; giữ nguyên ảnh. Chưa xác nhận native 96×96, alpha sạch hay alignment pixel với neutral.
- Mapping: PT-H-THOUGHTFUL → huy.portraits.thoughtful.

## Tình trạng ảnh ưu tiên

Đã nhận đủ empathetic, playful, sheepish, thoughtful làm placeholder; chưa cần gen thêm để triển khai V2. Các mood excited/surprised/grateful/warm là tùy chọn, dùng neutral/happy fallback khi thiếu. Phase 09 vẫn còn tích hợp UI, kiểm tra alignment/alpha/pixel và hồi quy; chưa hoàn tất toàn phase.

## Alpha và tích hợp local

Đã kiểm tra bốn PNG ưu tiên bằng Pillow: tất cả 1254×1254 RGBA, alpha có cả 0 và 255. Bounds alpha: empathetic (0,18,1222,1254), playful (0,16,1226,1254), sheepish (0,16,1234,1254), thoughtful (0,10,1230,1254). Có khác biệt khung biên; chưa coi là pixel-aligned production. Mapping đã được dùng trong graph V2; browser prototype đã kiểm tra ở ba kích thước. Không sửa ảnh nguồn trong đợt tích hợp.
