# Phase 35 — Tasks: QA, vận hành và bàn giao V5

Trạng thái: **đã chạy QA local**; giới hạn thiết bị thật/hosted còn mở. Phụ thuộc: backend33 + UI34. Xem [RESULTS](RESULTS.md) và [OPERATIONS](OPERATIONS.md).

## Ma trận bắt buộc từ SPEC §8

- [x] Tổng=sent+unsent, gồm inactive theo baseline.
- [x] Chưa gửi có yes không vào sentRsvp; đã gửi chưa progress vào base/unanswered.
- [x] Đổi maybe→yes chỉ đếm latest; legacy count vẫn giữ tập cũ.
- [x] Default chưa mở có choice bị loại; đã mở chưa choice vào unanswered; đã mở có choice chưa complete vẫn tính RSVP.
- [x] Phiên ngoài90ngày bị loại; test ranh giới cutoff trong transaction/mốc thời gian ổn định.
- [x] Huy/Lina và membership từng profile độc lập; thiếu cookie/không có quyền bị chặn.
- [x] Zero state và schema lỗi không NaN/Infinity/clamp/fallback số legacy; 4 nhóm cộng đúng base.
- [x] Desktop/tablet/mobile headless, CSS zoom200%, text/aria, keyboard/focus, segment nhỏ/zero không mất nhãn/count.
- [ ] Bổ sung zoom menu200%, trình đọc màn hình và thiết bị thật; chưa chứng nhận bằng kiểm tra tự động.
- [x] Lọc/page không đổi summary; mark-sent/bỏ sent refresh donut và RSVP; summary chậm/lỗi không chặn bảng/lời chúc.
- [x] Response chậm khi đổi profile/login/logout không ghi đè dashboard mới; retry riêng hoạt động.
- [x] Hồi quy bảng người nhận, form, lịch sử, nhật ký admin, quản lý/thêm lời chúc và các luồng khách/thiệp/parking/V4.

## Bàn giao

- [x] Chạy tests hiện có và tests V5, build Huy/Lina; lưu lệnh, kết quả, môi trường và giới hạn thực tế trong RESULTS khi có bằng chứng.
- [x] Viết OPERATIONS khi triển khai: apply RPC trước UI, smoke count theo profile, kiểm tra same-snapshot/invariant và rollback code an toàn.
- [ ] Nếu được giao hosted QA, đối chiếu count DB thật theo tập mới, không copy yes/maybe/no cũ; ghi aggregate không PII, fixture có cleanup.
- [x] Cập nhật tài liệu phase24/đường dẫn dashboard cũ cho nhất quán; không sửa lịch sử kết quả cũ thành evidence V5.
- [x] Ghi rõ trạng thái commit/push/deploy/hosted riêng, chỉ thực hiện bước phát hành được giao.
