# Phase 33 — Tasks: aggregate summary V5

Trạng thái: **đã code, kiểm thử local và apply hosted theo yêu cầu ngày19/11**. Aggregate Huy/Lina đã đối chiếu, quyền function giữ nguyên. Phụ thuộc: phase32. Bằng chứng: [RESULTS phase35](../phase-35-v5-dashboard-qa/RESULTS.md).

- [x] Tạo migration mới bằng CLI hiện hành; `CREATE OR REPLACE` cùng `invitation_admin_summary(uuid,text)`, không sửa migration cũ.
- [x] Giữ đầy đủ JSON legacy và bổ sung sentRsvp với LEFT JOIN recipients/progress trên profile và ID, chỉ recipients đã gửi.
- [x] Bổ sung anonymous.openedRsvp trên đúng profile/cửa sổ started_at 90 ngày và invitation_opened=true; không thêm điều kiện completed.
- [x] Giữ một RPC/một snapshot cho toàn summary; cân nhắc CTE aggregate tránh quét lặp, không thêm index khi chưa có bằng chứng.
- [x] Giữ SECURITY INVOKER, search_path an toàn, membership theo actor/profile và EXECUTE chỉ service_role.
- [x] API giữ auth/getUser/membership, route/Server-Timing/no-store; kiểm tra một RPC, không N+1.
- [x] Thêm test DB cho tập lọc, unanswered, latest choice, inactive, zero, profile khác và ranh giới 90 ngày; kiểm tra legacy count không bị đổi nghĩa.
- [x] Test API pass-through schema mới, cookie/membership bắt buộc, RPC lỗi và quyền SQL trực tiếp.
- [x] Ghi migration/lệnh/kết quả local và chênh lệch số liệu theo đúng tập, không ghi dump PII/secret vào repo.

## Gate

- [x] Rebuild DB từ migrations đạt, bất biến đúng và anon/authenticated không được gọi RPC/đọc trực tiếp dữ liệu private.
- [x] Payload mới và cũ tương thích; không cần thay ingest hoặc dữ liệu production để làm test đạt.
- [x] Có bàn giao schema và fixture cho phase34/35; apply hosted chỉ khi được giao riêng trong phạm vi thực hiện.
