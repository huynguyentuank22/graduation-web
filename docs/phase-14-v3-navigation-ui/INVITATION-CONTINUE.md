# Tiếp tục từ thiệp toolbar — 17/11/2026

- Nút theo vị trí graph, không theo số lần mở: story luôn Tiếp tục; toolbar trước invitation có Tiếp tục; từ postInvitationStartNodeId tới completion có Đóng thiệp.
- Tiếp tục dùng animation hiện tại rồi đi qua invitation tới postInvitationStartNodeId. Giữ history trước thiệp để chọn đúng variant câu xác nhận. Không trả lời RSVP hoặc đánh dấu completion tự động.
- Escape đóng về vị trí gốc kể cả khi nút là Tiếp tục. Gate toolbar lần đầu giữ nguyên, hash không cấp quyền. Nếu mở trong lúc xử lý câu nhập, vẫn hủy về choice trước khi mở như cũ.
- Helper postInvitationNodes được dùng chung cho progress, engine và graph shortcut; không hardcode số màn hay ID câu hỏi. Engine openInvitation yêu cầu toolbar entitlement và không chấp nhận ở hậu thiệp.
- Recorder ghi transition tới invitation (option invitation_shortcut khi không có cạnh tự nhiên), sau đó transition tới hậu thiệp. Cùng visit/session; không giả lập choice trong hội thoại.
- Migration 20261117040609_invitation_toolbar_continue.sql thêm cạnh shortcut cho các ancestor invitation trong snapshot phiên đang hoạt động, không sửa node hiện tại, milestones hay lịch sử. Snapshot mới nhận cạnh qua trackingGraph.
- Regression: engine gate/history; DB đủ sáu bộ thoại × named/default, upgrade snapshot cũ, retry, chặn shortcut từ hậu thiệp và không tự ghi RSVP; browser đủ Huy/Lina × friend/senior/junior, Escape/Continue/Close và cùng phiên.
- Kết quả: 65 Node tests đạt; browser navigation đủ sáu bộ thoại đạt, gồm animation bình thường, animation lỗi và reduced motion. Regression câu tự nhập/outcome/variant vẫn đạt. Build Huy/Lina thành công. Migration đã áp dụng hosted; kiểm tra ingest named/default không tự chọn RSVP hoặc completed, fixture đã rollback.
- Regression UI cũ cập nhật theo hành vi mới và chờ transform fit trước khi đo geometry, tránh chụp khung còn chưa scale. Escape bị khóa trong animation Tiếp tục để không đóng overlay giữa lúc chuyển cảnh; khi chưa chuyển cảnh Escape vẫn đóng về node gốc.
- Bộ verify-ui đạt đủ bảy viewport (1440×900, 1366×768, 390×844, 320×568, 844×390, 390×1000, 573×867), first-visit/hash gate, hủy request, animation thành công/lỗi và double click. CI bổ sung test:invitation-navigation để bảo vệ luồng mới.
- Chưa push/deploy bản web trong lượt triển khai này.
