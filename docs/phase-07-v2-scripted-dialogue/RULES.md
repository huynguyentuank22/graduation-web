# Phase 07 — V2 Scripted dialogue (Phase A) — Rules

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

- Nội dung canonical và ID/bridge theo SPEC-v2.md mục 3–4; không tự viết lại lời thoại đã chốt.
- Chỉ portrait người mời của profile hiện hành xuất hiện (Huy mặc định, Lina khi chọn profile Lina); không render viewer. Không xóa ảnh nguồn vật lý.
- Không giới hạn số node/options theo index hay hardcode hai option trong renderer.
- Ngày giờ dùng event.json và template; không sửa event.json, không nhân đôi giá trị vào lời thoại.
- Khi cần giải quyết khác biệt với lời thoại v1 (ví dụ tên lễ trong câu mời), dùng canonical v2 mục 4.3 cho nâng cấp này; giữ trạng thái tentative và `sourceUrl` để kiểm chứng trong `event.json`, không render nguồn thành liên kết trên thiệp.
- Custom chưa tích hợp JEV dùng fallback của đúng cảnh; không giả lập là model đã xử lý tin nhắn.
- Không đổi thiệp cuối: nền campus phủ tối, fit viewport hiện tại, đủ hai lễ và Maps. Cuộn panel hội thoại khi cần không áp dụng sang màn thiệp.
- Không triển khai backend, sửa secrets hoặc deploy production trong phase tài liệu/Phase A nếu chưa được giao.
