# Phase 19 — Quy tắc

- Thiệp dùng recipient.name cùng lời chào tại eyebrow, cuối chooseCeremony và closing note qua token rõ ràng; không replace toàn bộ từ “bạn”. Default vẫn bạn. Lina không thêm câu chọn lễ không tồn tại. Story/quick view/PNG dùng cùng nội dung đã render và textContent để không inject HTML.

- URL chỉ cung cấp mã lookup, không truyền tên, tone, profile, HTML hoặc node ID để cấp quyền/điều hướng.
- Không có to hoặc mã không resolve dùng friend/default; không quay về kịch bản Cay hoi thoai.
- Chọn context trước engine; tránh render chớp copy default rồi mới đổi người nhận.
- Các token xưng hô trong option thuộc khách; reply và hướng dẫn thuộc người mời. Không replace trực tiếp từ bà/ông/mày/anh/chị trong toàn văn.
- Đại từ được viết hoa khi token đứng đầu câu (kể cả sau dấu kết câu/ngoặc kép); giữ chữ thường giữa câu. Với friend xưng hô đối ứng tui/tao–ông/bà/mày, chỉ sửa cặp F/G bị đảo hoàn toàn; không áp dụng quy tắc này cho con/mẹ hoặc senior/junior. Junior D36–D37 và D54–D56 đều là khách tự xưng, D8 là khách gọi người mời.
- Registry đầy đủ không public mặc định. Phương án deploy và dữ liệu nào được đưa lên repo phải chốt trước khi nối runtime.
- Progress không lưu tên thật, đại từ, nội dung tự nhập hoặc raw query không hợp lệ; dùng mã đã resolve và revision để cách ly.
- Mood không có ảnh dùng mapping đã chốt phase 18; không thêm gen ảnh hoặc chờ art.
- Giữ yêu cầu V3 mới nhất: Home giữ toolbar, Thiệp quickView giữ node, không Bỏ qua, không caption toolbar, hậu thiệp không gọi JEV.
- Đã có lệnh bắt đầu triển khai sau đợt lập docs; giữ phạm vi ba biến thể và registry riêng. Push/deploy/gửi link cần được giao riêng.
