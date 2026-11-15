# Quy ước tài liệu

`SPEC.md` là nguồn sự thật về sản phẩm. Mỗi thư mục `phase-*` có:

Với phạm vi V3, đọc thêm [SPEC-v3.md](SPEC-v3.md) và [V3-IMPLEMENTATION.md](V3-IMPLEMENTATION.md). SPEC-v3 ưu tiên hơn V1/V2 tại skip, invitation terminal, nút cuối thiệp, điều hướng và vòng đời người xem; các yêu cầu không mâu thuẫn vẫn kế thừa. Ngày 15/11/2026, người dùng giao triển khai các phase V3 và cho phép xóa hai file ảnh tên cũ sau khi đưa vào thư mục chuẩn. Phase 16 cá nhân hóa là tùy chọn; hiện dùng copy profile hoàn chỉnh và recipientKey default. Push/deploy cần yêu cầu riêng. Không coi checklist ngoài phạm vi V3 là lệnh triển khai.

- `TASKS.md`: việc cần làm và điều kiện hoàn thành, không mặc định đã được duyệt.
- `PLANS.md`: thứ tự thực hiện và phụ thuộc.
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
