# Phase 13 — Quy tắc

- Flow graph là nguồn điều hướng, controller là nơi xét entitlement; hash không cấp quyền.
- invitationOpened không đồng nghĩa experienceCompleted. Không unlock skip khi vừa thấy thiệp, toolbar hay lời cảm ơn chưa tới end.
- Hoàn tất đã đạt được không bị Home xóa; mở quickView không gọi advance hay ghi lại RSVP. Theo yêu cầu 17/11, nút Tiếp tục trên quickView ở đoạn trước thiệp được phép tới invitation rồi hậu thiệp khi toolbar đã mở khóa; đoạn hậu thiệp chỉ Đóng và giữ node.
- State bền vững và overlay/animation tạm thời tách riêng; không phục hồi animation hoặc request pending.
- Không lưu tự nhập, response JEV thô, số điện thoại, API key hay lịch sử không cần thiết vào storage.
- Flag client chỉ phục vụ trải nghiệm, không phải bảo mật hay xác thực người thật.
- SchemaVersion/contentRevision của flow và version/flowRevision của progress phải có mapping rõ; không dùng lẫn hai tên revision.
- Các API trong SPEC là gợi ý; không buộc tên module/hàm, nhưng test phải kiểm tra quyền ở boundary thực tế.
