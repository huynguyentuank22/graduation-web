# Phase 09 — V2 Portraits and polish (Phase C) — Rules

> Trạng thái: đã triển khai prototype local; xem [bằng chứng và phần còn mở](../V2-IMPLEMENTATION.md). Nguồn: [SPEC-v2.md](../SPEC-v2.md). Checklist là kế hoạch, không phải lệnh thực hiện toàn bộ.

- Chỉ đổi biểu cảm mắt/mày/miệng và shading gần mặt; giữ người, kính, tóc, mũ/tua, áo/họa tiết, crop/pose/palette và ánh sáng đã duyệt.
- Không coi ảnh gen AI tự động đạt native pixel grid; mục tiêu production 96×96 PNG RGBA cần kiểm tra riêng.
- Asset ID chỉ thêm khi PNG thật tồn tại; thiếu mood hoặc ảnh tải lỗi phải hiện happy/neutral, không xóa trắng portrait.
- Không tự thay nguồn Hy.png hay vẽ lại UI/thiệp cuối; không render portrait viewer.
- Hai lựa chọn và ô tự nhập mặc định vẫn là mảng động; lựa chọn chạm tối thiểu 44 CSS px, focus/contrast/tiếng Việt dễ đọc.
- Hội thoại/input được cuộn khi cần trên mobile và bàn phím ảo; giữ chế độ fit không cuộn của thiệp cuối hiện hành.
- Art chưa hoàn thiện được ghi là placeholder/pending; không đánh dấu art production xong khi chỉ có fallback.
- Không tự gen ảnh, thay secrets hoặc phát hành production từ checklist này.

> Điều chỉnh mới: mỗi choice hiển thị 2 option soạn sẵn + ô tự nhập. Giữ friendly/coffee, congrats/deadline, yes/maybe; các ý khác vẫn có trong curated bank. Bỏ ba reply cố định không còn dùng để graph không có node mồ côi. Hiện có 8 tổ hợp cố định. Portrait desktop scale theo vùng cao của khung; mobile hẹp xếp portrait phía trên nội dung để không tạo cột trống dài.
