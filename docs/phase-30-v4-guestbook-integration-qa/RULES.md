# Phase 30 — Quy tắc

- Không coi UI mock/tests V3 hoặc docs này là bằng chứng V4 chạy. Mọi mục hoàn thành cần command/result/environment/screenshot tương ứng.
- Đổi copy vẫn phải quản lý contentRevision. Không giữ revision cũ chỉ để tránh reset state rồi làm mất provenance; không bump trước khi compatibility sẵn sàng.
- Chỉ migrate revisions/IDs đã xác minh, đúng profile/dialogueType/recipient key; không copy progress giữa người nhận, không mở toolbar lần đầu bằng hash/flag không hợp lệ.
- Queue đã gửi/đang chờ giữ UUID/sequence/session/revision gốc. Không drop queue cũ một cách âm thầm hoặc đổi flow_revision trong lịch sử DB; retry cũ không ghi đè lựa chọn mới.
- Cả sáu template + canonical + importer expectations phải nhất quán. Không sửa Excel khi chưa được giao; báo quy trình đồng bộ nguồn thay vì giả định file workbook đã cập nhật.
- Chủ thiệp đã giao thêm node riêng và sửa workbook17/11: parking → post_toolbar_wishes → experience_complete. Copy từ năm segment của senior/junior/friend!A70; không ghép Lời chúc vào parking nữa. Legacy revisions dùng graph trước node mới khi start/drain, không gán cạnh mới cho phiên cũ.
- Đã được giao post_toolbar_wishes. Node mới khác vẫn cần mapping/migration/test riêng; không coi đây là quyền mở rộng graph tùy ý.
- Fixture không dữ liệu thật; smoke ghi DB dùng môi trường được giao và rollback/dọn sạch. Không tạo bài public “test” rồi để lại.
- Wishes tồn tại riêng retention; rollback UI/API theo feature flag server được thiết kế khi code, giữ bảng/dữ liệu/audit. Không dùng DROP/CASCADE làm rollback tiện tay.
- Chưa tự deploy, sửa domain/Auth, bật captcha/Realtime/email hoặc tạo dịch vụ trả phí từ checklist.
