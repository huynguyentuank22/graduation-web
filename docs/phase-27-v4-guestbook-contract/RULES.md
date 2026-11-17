# Phase 27 — Quy tắc

- Đọc SPEC-v4 và baseline hiện tại; V4 chỉ ưu tiên ở guestbook/bốn icon/copy hướng dẫn. Không đổi giờ, liên hệ, thiệp, hành vi Home hay RSVP ngoài yêu cầu.
- Quyết định chưa chốt phải ghi rõ là đề xuất. Không biến schema/endpoints ví dụ thành cam kết production đã làm.
- Overlay không là node story, không JEV, không ghi message vào tracking, không thay phase/completion.
- Mặc định Ẩn danh; prefill là tên gọi lời chào tự khai, không tên registry public hay quyền sửa. Anonymous request/DB luôn NULL tên.
- Public GET không phục vụ pending/hidden. Owner read phải có capability riêng, không dùng tên, recipient key hoặc public list version để suy quyền.
- Không sinh secret thật, seed DB, tạo migration, sửa code, tạo/gen asset trong phase contract khi mới được giao docs.
- Các lựa chọn baseline và điểm còn mở tập trung ở CONTRACT.md để không có bốn cách hiểu giữa phases.
- Thay nội dung node cũng có thể đổi revision. Không cam kết giữ progress chỉ vì không đổi graph.
