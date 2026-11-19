# Quy ước tài liệu

## Bàn giao GitHub19/11

Chủ thiệp đã giao commit/push các thay đổi admin đang chờ: ngày giờ lời chúc, dashboard V5, bố cục/căn giữa chart và mốc thống kê release. Các migration liên quan đã apply hosted. Push theo yêu cầu này; không coi push là bằng chứng deployment đã chạy thành công. Những trạng thái chưa push trong kết quả kiểm tra bên dưới ghi nhận thời điểm trước bàn giao này.

## Phạm vi V5 — triển khai local

Bổ sung19/11: chủ thiệp đã giao và xác nhận mốc thống kê23:52 ngày16/11/2026 UTC+7. Đã apply migration release hosted; cho phép aggregate riêng và trigger session/event để giữ số liệu cá nhân sau retention90ngày. UI dùng sinceRelease; dữ liệu và protocol tracking gốc giữ nguyên. Xem [release contract](phase-33-v5-dashboard-summary/RELEASE-START.md).

Đọc [SPEC-v5](SPEC-v5.md) và [V5-IMPLEMENTATION](V5-IMPLEMENTATION.md) khi làm phase32–35. Ngày19/11 chủ thiệp đã giao triển khai code và sau đó apply migration V5 hosted. V5 chỉ đổi dashboard tổng quan và bổ sung aggregate RSVP: tập mã đã gửi / tập phiên đã mở thiệp90ngày. Các trường legacy giữ nguyên nghĩa; graph/tracking/guestbook và bảng người nhận ngoài phạm vi. Kết quả local/hosted và giới hạn phát hành tại [phase35](phase-35-v5-dashboard-qa/RESULTS.md). Chưa push/deploy UI.

## Phạm vi V4 đang chuẩn bị

Đọc [SPEC-v4.md](SPEC-v4.md) và [V4-IMPLEMENTATION.md](V4-IMPLEMENTATION.md) khi làm phase27–30. Chủ thiệp đã giao triển khai toàn bộ phase27–30 ngày 17/11, bao gồm đổi tên/chuyển ba ảnh nguồn. Phase 31 đã triển khai local: link mặc định hỏi tên và quan hệ bắt buộc, lưu cùng phiên anonymous 90 ngày và xem trong admin. Migration đã apply lên Supabase hosted ngày 17/11; xem [phase 31](phase-31-default-visitor-intake/RESULTS.md). **Quyết định V4: gửi hợp lệ công khai ngay, admin ẩn nếu cần; guest sửa không tự khôi phục bài đã ẩn.** Owner-read bằng capability và compatibility theo revision theo CONTRACT. Push/deploy vẫn cần chỉ định riêng; chưa chứng nhận ảnh nguồn là native production.

`SPEC.md` là nguồn sự thật về sản phẩm. Mỗi thư mục `phase-*` có:

Với phạm vi V3, đọc thêm [SPEC-v3.md](SPEC-v3.md) và [V3-IMPLEMENTATION.md](V3-IMPLEMENTATION.md). SPEC-v3 ưu tiên hơn V1/V2 tại skip, invitation terminal, nút cuối thiệp, điều hướng và vòng đời người xem; các yêu cầu không mâu thuẫn vẫn kế thừa. Phase 18–20 đã triển khai local, recipientKey theo context được resolve hoặc default. Push/deploy cần yêu cầu riêng. Không coi checklist ngoài phạm vi được giao là lệnh triển khai.

- `TASKS.md`: việc cần làm và điều kiện hoàn thành, không mặc định đã được duyệt.
- `PLANS.md`: thứ tự thực hiện và phụ thuộc.

## Phạm vi cá nhân hóa mới

Phase 18–20 theo [PERSONALIZATION-IMPLEMENTATION.md](PERSONALIZATION-IMPLEMENTATION.md) đã triển khai local: link `?to=` chọn graph theo registry. Phase 31 bổ sung lựa chọn tự khai cho link mặc định; dùng ba graph hiện có và DB/admin theo phase31, không tạo graph teacher hay sửa workbook/recipient registry. Dùng mood hiện có, warm → neutral và excited → happy; không gen thêm portrait. Push/deploy vẫn cần yêu cầu riêng.
- `RULES.md`: ràng buộc riêng của phase, bổ sung cho SPEC.

Khi SPEC thay đổi, cập nhật các phase liên quan. Không đánh dấu hoàn thành nếu chưa có bằng chứng kiểm tra. Dùng tên phase theo mục 7 của SPEC, nhưng ưu tiên phụ thuộc kỹ thuật thực tế: khung dữ liệu có thể làm trước khi art hoàn tất.

Phạm vi `SPEC.md` hiện tại là website của Huy. Ảnh Lina thuộc một website tương tự dự kiến làm riêng; không xem Lina là `viewer` trong luồng hội thoại của Huy. Profile Lina được tách tại profiles/lina theo phần profile trong SPEC-v2; dùng chung code qua INVITATION_PROFILE, không dùng Lina làm viewer của Huy.

Quyết định 12/11/2026: chủ sở hữu cho phép dùng ảnh AI hiện có làm **placeholder cho prototype**; họa sĩ sẽ vẽ/xuất lại asset production sau. Không gọi các ảnh nguồn này là đạt kích thước native hoặc 9-slice của SPEC. Có thể triển khai phase 04–05 với CSS/ảnh tạm và giữ danh sách việc art production mở cho lần bàn giao sau.

## Phạm vi V2

- Khi làm phase 07–09, đọc SPEC.md và SPEC-v2.md, sau đó RULES.md của phase được giao.
- SPEC-v2.md là nguồn chính cho hội thoại V2: ba choice, chỉ portrait Huy và input routing bằng curated bank. Các quy tắc v1 về thiệp cuối/sự kiện vẫn áp dụng vì v2 yêu cầu giữ nguyên.
- Không triển khai mọi checklist cùng lúc; phase 07–09 mới được lập kế hoạch. Không đánh dấu hoàn thành khi chưa có bằng chứng.
- API JEV chưa được xác minh trong tài liệu: tên env/interface là đề xuất, không suy diễn giao thức/provider. Giữ offline fallback và ghi dependency rõ ràng.

- Khi sửa hành vi/giao diện theo phản hồi người dùng, cập nhật trực tiếp mục tương ứng trong SPEC và tài liệu phase liên quan cùng lần sửa. Gỡ mô tả cũ mâu thuẫn; không chỉ thêm ghi chú cuối file. Không đánh dấu kết quả kiểm tra mới dựa vào bằng chứng của phiên bản cũ.

## Supabase/admin — phạm vi tiếp theo

Phase 21–25 đã được giao triển khai. Project grad-web Singapore có schema/RLS/recipients và owner là tài khoản chủ thiệp tự tạo. Local có DB lookup/tracking/admin. Đọc contract và RESULTS/OPERATIONS phase 25. DB là nguồn khi RECIPIENT_SOURCE=supabase; import có signed diff/version, không tự revive inactive hoặc overwrite admin. First completion bất biến, không xác thực danh tính bằng ?to. Retention chi tiết 90 ngày bằng cron, giữ recipients/summary. Không tự push/deploy hai site, đổi mật khẩu hoặc gửi email/link. Secrets private/environment; production không đọc config local.

## Cá nhân hóa theo workbook — runtime hiện tại

Phase 18–20 đã được giao triển khai local. Đọc `PERSONALIZATION-IMPLEMENTATION.md` và RESULTS/OPERATIONS phase 20. Chỉ import senior/junior/friend + Xưng hô; import thông thường không ghi Excel/chạy VBA. Chủ thiệp đã giao riêng lần cập nhật workbook cho khớp lời chào theo cột C và các sửa xưng hô; giữ phần macro/định dạng, không chạy VBA. Registry và bảng link thật ở `private/`, không commit/public. Production dùng server-only `INVITATION_RECIPIENTS_JSON`; thiếu cấu hình dùng friend mặc định. Không tự deploy hoặc gửi link.
