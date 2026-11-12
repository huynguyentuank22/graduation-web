# Kiểm tra ảnh nguồn phase 02

Ngày kiểm tra: 12/11/2026. Đây là **kiểm tra không chỉnh sửa file**. Kích thước đích theo `docs/SPEC.md` mục 4; số liệu thử thu bằng nearest-neighbor trong bộ nhớ, chưa phải bản xuất được duyệt.

| Asset | Kích thước nguồn → đích | Kết quả |
| --- | --- | --- |
| PT-V-01 | 1254×1254 → 96×96 | Nền ngoài trong suốt; bounding box ở bản thử là `(9,6)–(88,95)`. Chưa có bản xuất chuẩn; còn pixel alpha trung gian. |
| PT-V-02 | 1254×1254 → 96×96 | Bounding box bản thử trùng PT-V-01; vị trí tổng thể khớp. Vẫn còn pixel alpha trung gian. |
| PT-H-01/02 | 1254×1254 → 96×96 | Cả hai có nền ngoài trong suốt; bounding box nguồn gần khớp (`Hy.png`: `(0,13)–(1244,1254)`; happy: `(0,16)–(1240,1254)`). Khi thử thu về 96×96, bounding box lần lượt `(2,1)–(90,96)` và `(5,1)–(88,96)`: ảnh vui hẹp hơn vài pixel mỗi bên, cần căn lại trước khi xuất. |
| UI-01 | 1254×1254 → 64×64 | Viền trên không đồng nhất: vùng giữa có 20–28 màu khác nhau theo từng hàng thử, 26–31 lần đổi màu. Không thể ghi slice widths tin cậy hay coi là 9-slice sạch từ ảnh nguồn này. |
| UI-02 | 2172×724 → 80×24 | Tỉ lệ nguồn 3:1 khác tỉ lệ đích 10:3; thu nhỏ trực tiếp làm méo. Cần bố trí lại canvas/khung. |
| UI-03 | 1254×1254 → 64×64 | Đang là phương án dự phòng; viền trên cũng không đủ đều để chứng nhận 9-slice. |
| UI-04 | 1254×1254 → 16×16 | Bản thử chỉ còn vùng hình khoảng 6×6 px do khoảng trống lớn; cần cắt vùng trong suốt rồi dựng lại icon trên lưới 16×16. |
| UI-05 | 1254×1254 → 12×12 | Bản thử còn vùng hình khoảng 8×4 px; cần xem ở kích thước thật và chỉnh pixel thủ công nếu khó đọc. |

**Kết luận:** Chưa có file nào trong danh sách trên đạt chuẩn native pixel asset chỉ bằng cách thu nhỏ ảnh nguồn. Ưu tiên dựng lại UI-01 9-slice với viền thẳng, tâm phẳng và ghi thông số cắt sau khi có PNG cuối. PT-V-01/02 đã khớp vị trí tổng thể nhưng cần làm sạch pixel khi xuất. UI-03 chỉ xử lý nếu phase 05 quyết định dùng khung chọn riêng.

Rà lại sau khi nhận PT-H-02: **đã đủ bản nháp hình ảnh cho phase 02**, nhưng chưa nghiệm thu asset sản xuất. Các PNG nguồn chủ yếu dùng alpha 253–254 cho vùng nhìn thấy, không phải alpha 255; khi dựng bản cuối cần quyết định ngưỡng alpha và làm sạch viền. UI-01 và UI-03 chưa có bản 9-slice được thử ở hai kích thước. Trạng thái phase 02: **chưa hoàn thành** theo điều kiện ở `TASKS.md`.

Quyết định của chủ sở hữu sau khi rà soát: dùng các ảnh nguồn làm placeholder cho prototype và chuyển việc vẽ/xuất lại chuẩn native cho họa sĩ. Nhờ vậy có thể bắt đầu code dù nghiệm thu art production còn mở.
