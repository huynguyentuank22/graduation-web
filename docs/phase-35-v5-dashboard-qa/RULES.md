# Phase 35 — Rules

- SPEC §8 và §10 là oracle yêu cầu; ảnh/số ví dụ không phải oracle dữ liệu.
- Không coi test mock UI là chứng minh RPC đúng, cũng không coi DB test là bằng chứng accessibility/UX. Cần cả hai lớp và API guard.
- So sánh count trong cùng snapshot/cutoff; thay đổi do khách truy cập giữa hai lần query không được kết luận sai query ngay.
- Evidence local/staging/hosted, browser tự động và thiết bị thật phải phân biệt. Không đánh dấu chưa kiểm tra thành đạt, không tái dùng kết quả trước V5.
- Regression chỉ sửa assertion do layout mới; không xóa kiểm tra quyền, profile, mark-sent, retry, stale-response hoặc tính đúng để test xanh.
- Không chạy fixture chứa tên/link thật trong repo/ảnh bàn giao; không log credential hoặc raw payload cá nhân.
- Lượt lập tài liệu chưa cho phép apply production/push/deploy. Khi được giao phát hành, xác nhận target/migration và chỉ làm phạm vi được giao.
- Rollback ưu tiên code, giữ RPC additive và legacy fields; không drop hàm, nới quyền hay sửa/xóa lịch sử khách.
