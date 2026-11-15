# Phase 12 — Dữ liệu hành trình V3

Trạng thái: đã triển khai local; bằng chứng tại phase 17/RESULTS.md. Nguồn: [SPEC-v3 §3–4](../SPEC-v3.md).

- [x] Đối chiếu baseline từng profile; giữ mọi node và response-bank trước thiệp, không coi số node trong SPEC là giới hạn hay kiểm kê hiện hành.
- [x] Thêm schemaVersion, contentRevision, postInvitationStartNodeId, completionNodeId và invitation.next theo hợp đồng V3.
- [x] Soạn nhánh hậu thiệp cho Huy/Lina: intro, choice yes/maybe/no, ba phản hồi, hướng dẫn ba icon, cảm ơn, end.
- [x] Giữ choice hậu thiệp đúng ba option cố định, không input/bank/JEV; mọi nhánh hội tụ và đến completion.
- [x] Chuẩn bị copy đầy đủ theo profile khi chưa có personalization; mood dùng manifest hiện hành, không để token thô ra UI.
- [x] Định nghĩa copy toolbar/Continue/parking và schema parking riêng từng profile; ba điểm do chủ thiệp cung cấp, giờ/giá tham khảo. navigation.vi.json là phương án, không bắt buộc tách khỏi ui.vi.json.
- [x] Ghi rõ câu trả lời trước thiệp là sơ bộ, câu sau thiệp là lựa chọn gần nhất trên trình duyệt; rà nội dung hỏi lặp để duyệt, không tự xóa câu cũ.

Điều kiện bàn giao: bảng metadata/edge/copy của hai profile được rà soát; dữ liệu mới chỉ được tích hợp runtime cùng validator/engine phase 13. Không đánh dấu chạy được chỉ vì JSON parse được.
