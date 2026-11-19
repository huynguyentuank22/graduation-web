# Phase 33 — Plans

1. Nhận contract32; đối chiếu migrations đang có và công cụ Supabase hiện hành trước khi tạo file migration.
2. Viết fixture local phân biệt rõ số legacy với tập mới: chưa gửi có yes; đã gửi không progress; inactive đã gửi; default chưa mở có yes; đã mở chưa complete có maybe; phiên ngoài cửa sổ và profile khác.
3. Viết aggregate mới trong một RPC, giữ JSON legacy/guard/quyền; dùng một mốc snapshot cho ranh giới 90 ngày.
4. Rebuild local; assert count thật của fixture, unanswered và các bất biến. Thử quyền service_role/anon/authenticated và actor không có membership.
5. Kiểm tra API chỉ một RPC, dữ liệu mới pass-through, lỗi/401/403/no-store/Server-Timing còn đúng.
6. Đo hoặc EXPLAIN khi có rủi ro truy vấn; chỉ bổ sung index nếu có lý do cụ thể và nằm trong phạm vi.
7. Bàn giao schema/fixture cho phase34; ghi kết quả và trạng thái migration local/hosted riêng. Chưa tự apply hosted hoặc push.

Rollback dự kiến: giữ RPC additive để code UI cũ tiếp tục đọc trường cũ; không drop function hoặc revert dữ liệu người dùng.
