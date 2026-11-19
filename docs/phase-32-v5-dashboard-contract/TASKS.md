# Phase 32 — Tasks: hợp đồng số liệu dashboard V5

Trạng thái: **đã đối chiếu contract và triển khai local**. Bằng chứng: [RESULTS phase35](../phase-35-v5-dashboard-qa/RESULTS.md). Nguồn: [SPEC-v5](../SPEC-v5.md), [lộ trình V5](../V5-IMPLEMENTATION.md).

## Công việc khi được giao

- [x] Đối chiếu `renderSummary/loadSummary`, API summary, RPC/migrations và tests hiện hành; ghi baseline thực tế, không dùng ảnh làm oracle.
- [x] Chốt join `(profile_id,recipient_id)`, tập mã đã gửi và tập phiên đã mở thiệp 90 ngày theo SPEC §4.
- [x] Ghi contract đầy đủ trường cũ và hai object mới `sentRsvp`, `anonymous.openedRsvp`; giữ chữ ký RPC/endpoint.
- [x] Chốt validation integer/nonnegative, quan hệ base với sent/invitation, responded và unanswered; phân biệt zero với thiếu schema.
- [x] Chốt nhãn hai nguồn, tỷ lệ KPI, empty state, lỗi dữ liệu và accessible text cho chart.
- [x] Lập fixture đối chứng: RSVP ngoài tập, có base chưa trả lời, đổi ý, chưa complete, inactive, hai profile và ranh giới 90 ngày.
- [x] Kiểm kê mock/assertion đang kỳ vọng 10/6 card trong các script admin; bàn giao case tương đương cho layout mới.
- [x] Ghi thứ tự migration/UI và điều kiện rollback; không đánh đồng lập kế hoạch với cho phép apply hosted.

## Điều kiện hoàn thành phase

- [x] Có contract đủ để phase33 viết query và phase34 render mà không tự đoán mẫu số hoặc số minh họa.
- [x] Mọi yêu cầu SPEC §1,4,6,8 có đầu việc và phase chịu trách nhiệm.
- [x] Không mở rộng phạm vi tracking/định danh/guestbook và không thay nội dung sự kiện.
