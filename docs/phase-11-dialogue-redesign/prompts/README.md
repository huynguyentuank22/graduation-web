# Art bổ sung cho Phase 11

Chỉ gen **ba asset** dưới đây. Mục tiêu là bộ gỗ pixel tự nhiên, đồng bộ; không yêu cầu giống game 100% và không ép AI xuất native chính xác trong một lượt.

| Thứ tự | Prompt | Tỷ lệ thiết kế | Mục đích |
|---|---|---|---|
| 1 | DLG-01-CHARACTER-PANEL.txt | 1:1 | Nền gỗ toàn khối phía sau portrait + bảng tên; không chia ô sẵn |
| 2 | DLG-02-PORTRAIT-FRAME.txt | 1:1 | Viền portrait riêng, lòng tan đặc; không nhân vật |
| 3 | DLG-03-NAMEPLATE.txt | 5:1 | Bảng tên thấp, rộng; không chữ |

Gen 01 trước, có thể đính kèm kết quả khi gen 02/03 để thống nhất màu và vật liệu. Prompt tự đủ mô tả nếu không dùng reference. Nếu tool không hỗ trợ canvas 5:1, giữ hình bảng tên 5:1 trên canvas lớn rồi crop; không bóp méo.

## Giữ nguyên asset hiện có

Campus, portrait và biểu cảm Huy/Lina, khung thoại ngoài, option CSS gỗ (cả hover/pressed), cursor, chevron, phong thư, thiệp và icon sự kiện. Đã bỏ prompt khung thoại ngoài và ba prompt option cũ khỏi đợt gen này.

## Phân biệt ảnh và layout

- Ảnh nguồn panel vuông được chuẩn bị 9-slice; nền panel hiển thị cao bằng cột chữ, chỉ ô portrait giữ vuông. Không kéo dãn nguyên ảnh khiến góc/viền méo.
- Portrait là lớp riêng; nameplate là lớp riêng; nền gỗ không chứa sẵn ô hay chữ.
- Mobile giữ header gọn thay vì ép panel vuông chiếm cả chiều rộng.
- Production target sau cleanup: panel 96x96, portrait frame 80x80, nameplate 100x20. Đây là đích hậu kỳ, không khẳng định ảnh AI đã đạt.
- Kiểm tra alpha thật: chỉ ngoài silhouette trong suốt, phần giữa luôn đặc. Không dùng nền đen để kết luận alpha bằng mắt.
- Kiểm tra pixel grid, cắt padding, đo slice thực tế rồi thử resize; không dùng slice cố định chưa đo.
- Các ảnh gen chỉ là draft; chưa được tự thay vào code hoặc deploy khi chưa kiểm tra.

## Nguồn DLG-01 đã nhận

`public/assets/ui/dialogue_character_panel_source.png`: 1254x1254 PNG RGBA. Kiểm tra file: alpha có khoảng 0–255, góc trên trái alpha 0, pixel giữa alpha 253 (chưa đặc hoàn toàn). Bounding box phần có alpha: (0,30)–(1223,1236); padding chưa cân. Ghi nhận art draft cho nền nhân vật, chưa phải native 96x96 hoặc 9-slice đã kiểm tra. Chưa gắn vào UI; cần kiểm tra/làm sạch alpha lòng gỗ và padding khi chuẩn bị asset. Dùng ảnh này tham chiếu màu cho DLG-02/03.

DLG-02 đã rút gọn: dùng “portrait panel” thay “empty frame”, mô tả giấy tan kín; yêu cầu native 80x80 và 9-slice giữ ở bước kiểm tra/hậu kỳ, không nhồi vào prompt gen. Chưa xác minh prompt mới tạo ảnh đạt yêu cầu.

## Nguồn DLG-02 đã nhận

`public/assets/ui/dialogue_portrait_frame_source.png`: 1254x1254 PNG RGBA, alpha 0–255; góc trên trái alpha 0, pixel giữa 253. Bounds có alpha: (30,30)–(1225,1222). Ghi nhận draft khung portrait; alpha giữa chưa tuyệt đối đục, chưa kiểm tra native 80x80 hoặc slice. Chưa gắn vào UI. Có thể dùng làm reference màu khi gen DLG-03.

## Nguồn DLG-03 đã nhận

`public/assets/ui/dialogue_nameplate_source.png`: 1983x793 PNG RGBA, alpha 0–255; pixel giữa 254, góc 0. Bounds mọi alpha>0: (38,39)–(1945,753), có pixel alpha rất thấp trong padding. Bounds alpha>=128: (42,224)–(1941,566), tỷ lệ bảng tên rõ khoảng 5.55:1. Cần làm sạch padding alpha mờ rồi crop theo silhouette, không kéo nguyên canvas thành bảng tên. Chưa native 100x20, chưa đo slice hoặc tích hợp. Đã đủ ba ảnh nguồn cho bước chuẩn bị/ghép UI.

Đã đổi tên/chuyển ba nguồn vào public/assets/ui và ghép thử local qua DLG-01/02/03-SOURCE cho Huy/Lina. PNG gốc giữ nguyên pixel; padding bảng tên được crop bằng CSS background viewport. Chưa native/9-slice production hoặc deploy.
