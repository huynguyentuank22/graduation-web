# Phase 32 — Plans

Trạng thái: đã thực hiện local; bằng chứng tại [RESULTS phase35](../phase-35-v5-dashboard-qa/RESULTS.md). Các bước dưới đây giữ làm trình tự đối chiếu.

1. Đọc các điểm summary trong UI/API/SQL và test hiện có, ghi danh sách trường legacy chính xác.
2. Dựng bảng định nghĩa tập lọc và bất biến theo lộ trình V5; kiểm tra từng edge case chống trộn mẫu số.
3. Ghi payload contract và cách xử lý zero, schema thiếu, dữ liệu bất thường; không gán số demo làm default.
4. Chốt bố cục/nhãn/aria và ma trận kiểm thử; thống nhất mocks mới trước khi thay test card cũ.
5. Bàn giao phase33: aggregate/query/quyền, fixture; phase34: contract/render/CSS; phase35: case và gate.

Đầu ra: contract tại V5-IMPLEMENTATION, fixture DB/API/browser và giới hạn phát hành tại RESULTS/OPERATIONS phase35; chưa apply hosted.
