# Mốc thống kê release — 19/11/2026

Chủ thiệp chốt **23:52 ngày16/11/2026, UTC+7** (`2026-11-16T16:52:00Z`), áp dụng cả Huy/Lina. Đây là bổ sung sau SPEC-v5 và thay quy tắc dashboard tính toàn bộ lịch sử.

## Cách tính

- `total/active/sent/unsent`: giữ trạng thái recipients hiện tại, không phụ thuộc mốc.
- Cá nhân: mỗi mã có session bắt đầu từ mốc hoặc event nhận từ mốc tính một lần đã tương tác. Milestone mở/hoàn tất chỉ tính khi có event tương ứng sau mốc; lần đầu trước mốc không ngăn lần sau được tính. Completion giữ điều kiện started_from_beginning và đã mở thiệp trong đúng session. Quick view tính mở thiệp nhưng không tự tính hoàn tất.
- RSVP cá nhân: transition từ attendanceNodeId của snapshot, option yes/maybe/no, received_at từ mốc. Latest theo received_at, session UUID, sequence; trong cùng timestamp/session lấy sequence cuối. Chỉ mã đã gửi nằm trong sentRsvp; chưa trả lời lại sau mốc là unanswered.
- Default: started_at >= greatest(mốc release, now()-90ngày). RSVP vẫn chỉ trong phiên invitation_opened, không đòi completed. Phiên bắt đầu trước mốc bị loại dù quay lại sau; đây là quy tắc phiên đã thống nhất với chủ thiệp.
- Thời gian event là **máy chủ ghi nhận**, không phải thời điểm bấm offline chưa gửi. Payload không có timestamp client đáng tin để đổi quy tắc này.

## Lưu trữ và tương thích

Migration `20261119040836_admin_statistics_release_start.sql` tạo function mốc dùng chung và bảng `recipient_release_progress` chỉ gồm khóa profile/recipient, hai flag và latest choice/time/order; không lưu tên hoặc nội dung hội thoại. RLS bật, chỉ service_role được truy cập. Triggers SECURITY INVOKER quan sát INSERT session/event, cùng transaction với tracking hiện có; không thay graph, protocol, recipients hoặc recipient_progress.

Backfill từ session/event còn lưu và snapshot tương ứng, không dùng first_* để suy diễn milestone sau mốc. Tại lúc kiểm tra19/11, event chi tiết còn từ16/11 trước release; chưa bị retention90ngày. Mã có start nhưng chưa event cũng được tính tương tác. Aggregate riêng không bị dọn khi retention xóa event/session, tránh mất KPI cá nhân sau90ngày. Default vẫn là rolling90ngày.

RPC vẫn một lượt/một snapshot, guard actor/profile và quyền service_role giữ nguyên. Giữ toàn bộ trường legacy/V5 top-level. Thêm:

```text
statisticsStartedAt: timestamp UTC
sinceRelease: {opened, invitation, completed, yes, maybe, no,
               sentRsvp:{base,yes,maybe,no},
               anonymous:{visits,invitation,completed,yes,maybe,no,openedRsvp:{...}}}
```

Dashboard dùng sinceRelease kết hợp tổng mã/trạng thái gửi hiện tại. Thiếu schema phải báo lỗi, không lẫn dữ liệu test cũ. Bảng người nhận và lịch sử phiên vẫn giữ các mốc toàn lịch sử; thay đổi này chỉ áp dụng dashboard, không xóa log cũ.

## Kiểm tra và vận hành

Test DB kiểm tra backfill và trigger live: trước/đúng/sau mốc; session cũ có event mới; mở trước nhưng hoàn tất sau; latest maybe→yes trong cùng timestamp; unsent có RSVP; default phiên cũ bị loại; Huy/Lina; dữ liệu gốc bất biến; giữ aggregate sau xóa log giả; quyền anon/authenticated/service_role. Test UI xác nhận mốc Việt Nam và đọc sinceRelease thay legacy.

Apply migration mới trước khi refresh UI. Không apply lại V5 trước đó. Giữ aggregate/legacy khi rollback UI; không xóa bảng hoặc dọn lịch sử khách để rollback. Nếu đổi mốc trong tương lai cần migration và rebuild từ dữ liệu đủ bao phủ, không chỉ thay function hằng số.
