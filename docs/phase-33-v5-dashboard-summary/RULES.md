# Phase 33 — Rules

- Migration additive mới, giữ nguyên chữ ký và permissions của summary; không đổi dữ liệu gốc, protocol tracking, retention hoặc sent marker để phục vụ chart. Quyết định19/11 cho phép aggregate riêng và trigger quan sát session/event để thống kê sau release bền vững; xem [RELEASE-START](RELEASE-START.md).
- `sentRsvp.base=sent`; bao gồm mã đã gửi nhưng chưa có progress. Không dùng INNER JOIN làm mất các mã chưa trả lời.
- Join đầy đủ profile/id, không tạo multiplicity khi aggregate. RSVP là latest choice mỗi mã, không count event lịch sử.
- `openedRsvp.base=anonymous.invitation`; cả base và 3 nhóm chỉ lấy invitation_opened=true trong cùng cửa sổ started_at 90 ngày. Loại phiên có choice nhưng chưa mở thiệp.
- Giữ legacy RSVP kể cả count ngoài tập mới; không tái sử dụng nó để dựng object mới. Không yêu cầu completed để tính RSVP. Sau quyết định mốc release, UI dùng các tập tương đương bên trong sinceRelease; object V5 top-level vẫn giữ ngữ nghĩa cũ để tương thích.
- Mọi aggregate trong cùng RPC/snapshot; API không thực hiện thêm 8 count để bổ sung dữ liệu. Summary không trả PII.
- Guard ở API và RPC đều tồn tại. Không SECURITY DEFINER, không cấp đọc trực tiếp public, không cache quyền để tăng tốc.
- Chỉ fixture giả/local cho thử nghiệm chưa có quyền hosted. Khi được giao kiểm tra hosted, scope môi trường rõ; fixture thật phải có cleanup/rollback và không suy rộng kết quả local thành production.
