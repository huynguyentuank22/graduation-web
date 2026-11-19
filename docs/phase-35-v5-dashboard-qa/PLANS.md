# Phase 35 — Plans

1. Nhận migration/payload/test backend và UI cùng danh sách giới hạn; đối chiếu ma trận SPEC trước khi chạy.
2. Chạy test DB/API và kiểm tra quyền/invariant; ưu tiên case mà legacy RSVP khác tập mới để bắt lỗi copy count.
3. Chạy browser dashboard cho các kích thước, zero/error/schema mismatch và zoom200%; lưu ảnh hai profile cùng text/chart counts.
4. Kiểm tra marker gửi đổi cả donut và sentRsvp; filter/page không đổi sample; test race summary/list, logout và chuyển profile.
5. Chạy regression admin/guestbook/hội thoại/thiệp/parking hiện có cùng tests mới; build hai profile tuần tự để tránh ghi đè thư mục dist khi chạy song song.
6. Tổng hợp RESULTS và OPERATIONS đúng bằng chứng; phân loại lỗi chặn phát hành và phần chưa xác minh. Không tự đánh dấu toàn checklist SPEC đạt.
7. Chỉ khi được giao hosted/release: kiểm tra target, apply migration trước UI, smoke aggregate theo đúng tập, theo dõi lỗi schema/quyền/latency; rollback UI nếu cần, giữ backend additive.

Hoàn thành khi các gate có bằng chứng và giới hạn rõ. Việc viết tài liệu kế hoạch không đồng nghĩa các gate đã qua hoặc đã được phép phát hành.
