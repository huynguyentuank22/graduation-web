# Phase 12 — Quy tắc

- Đọc SPEC.md, SPEC-v2.md, SPEC-v3.md và docs/AGENTS.md; V3 ưu tiên tại các hành vi được nêu trong phần kế thừa.
- Nội dung, mood, next, option, xưng hô và đường dẫn ảnh ở data; tên ID mẫu không phải điều kiện hardcode trong renderer.
- Giữ dữ liệu sự kiện riêng: Huy hai lễ, Lina một lễ; không suy diễn lịch, liên hệ hay chỗ giữ xe.
- Choice tổng quát vẫn hỗ trợ N option; chỉ choice scene post_invitation_rsvp có ràng buộc yes/maybe/no.
- Không gọi lựa chọn là xác nhận đã gửi; không thêm backend RSVP.
- Chưa tích hợp recipient thì dùng copy hoàn chỉnh theo profile; không thay đại từ bằng regex hoặc đưa tên từ URL vào HTML.
- Không tự triển khai phase tiếp theo hoặc tạo art từ checklist.
