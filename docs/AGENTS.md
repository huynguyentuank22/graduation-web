# Quy ước tài liệu

`SPEC.md` là nguồn sự thật về sản phẩm. Mỗi thư mục `phase-*` có:

Với phạm vi V3, đọc thêm [SPEC-v3.md](SPEC-v3.md) và [V3-IMPLEMENTATION.md](V3-IMPLEMENTATION.md). SPEC-v3 ưu tiên hơn V1/V2 tại skip, invitation terminal, nút cuối thiệp, điều hướng và vòng đời người xem; các yêu cầu không mâu thuẫn vẫn kế thừa. Phase 18–20 đã triển khai local, recipientKey theo context được resolve hoặc default. Push/deploy cần yêu cầu riêng. Không coi checklist ngoài phạm vi được giao là lệnh triển khai.

- `TASKS.md`: việc cần làm và điều kiện hoàn thành, không mặc định đã được duyệt.
- `PLANS.md`: thứ tự thực hiện và phụ thuộc.

## Phạm vi cá nhân hóa mới

Phase 18–20 theo [PERSONALIZATION-IMPLEMENTATION.md](PERSONALIZATION-IMPLEMENTATION.md) đã được giao code và kiểm tra local. Nguồn copy senior/junior/friend, nhóm/đại từ từ Xưng hô qua ?to, no-to dùng friend; không dùng Cay hoi thoai hoặc taxonomy friends/seniors/teachers cũ làm default. Dùng mood hiện có, warm → neutral và excited → happy; không gen thêm portrait, sửa workbook hoặc public registry. Quyền code này không mở rộng sang Supabase/admin khi mới được giao docs.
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

Chỉ soạn docs [phase 21–25](SUPABASE-ADMIN-IMPLEMENTATION.md) theo yêu cầu hiện tại. Đọc contract chung và RULES của phase khi được giao triển khai. Chưa provision project/schema/Auth, tạo migration, nhập khách thật, sửa runtime hoặc bật tracking. Phạm vi mới mở rộng local-only theo phase; DB là nguồn recipients sau cutover, Excel import có diff/version không tự overwrite admin. Mốc first completion bất biến, session/replay riêng và lịch sử theo revision. Không xác thực danh tính bằng ?to. Chốt tài nguyên, quyền admin và retention trước bước phụ thuộc, không suy đoán hoặc tự deploy.

## Cá nhân hóa theo workbook — runtime hiện tại

Phase 18–20 đã được giao triển khai local. Đọc `PERSONALIZATION-IMPLEMENTATION.md` và RESULTS/OPERATIONS phase 20. Chỉ import senior/junior/friend + Xưng hô; không sửa Excel/chạy VBA. Registry và bảng link thật ở `private/`, không commit/public. Production dùng server-only `INVITATION_RECIPIENTS_JSON`; thiếu cấu hình dùng friend mặc định. Không tự deploy hoặc gửi link.
