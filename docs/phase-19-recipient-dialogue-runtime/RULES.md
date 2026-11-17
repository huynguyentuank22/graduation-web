# Phase 19 — Quy tắc

- chooseCeremony, inputLabel (label/aria-label) và invalidInput dùng recipient.address cho đại từ người mời gọi khách theo context đã resolve. Không dùng recipient.self của câu trả lời hoặc thay mọi từ “bạn” bằng regex. Token đầu câu viết hoa; thiếu/sai mã dùng bạn/Bạn. Giữ recipient.name ở lời chào và các vị trí tên đã chốt; Huy cuối chooseCeremony vẫn dùng tên. Áp dụng cả hai profile, input inline/standalone và thiệp/PNG.

- chooseCeremony giữ dấu xuống dòng từ JSON bằng white-space: pre-line trong story/quick view/PNG. Lina hiện chỉ giữ câu “Sự hiện diện…” theo nội dung chủ thiệp cập nhật.

- Thiệp dùng recipient.name tại eyebrow, cuối chooseCeremony Huy và closing note; các đại từ khác trong chooseCeremony dùng recipient.address. Chỉ thay token rõ ràng, không replace toàn bộ từ “bạn”. Token đứng đầu câu viết hoa chữ đầu (kể cả default Bạn), giữa câu giữ cách viết gốc. Story/quick view/PNG dùng cùng nội dung đã render và textContent để không inject HTML.

- URL chỉ cung cấp mã lookup, không truyền tên, tone, profile, HTML hoặc node ID để cấp quyền/điều hướng.
- `?to` hợp lệ chọn context từ registry. Link không có mã hoặc mã không resolve đi qua form tự khai phase 31; quan hệ chọn graph hiện có (anh/chị/thầy → senior, em → junior, bạn → friend), không quay về kịch bản Cay hoi thoai.
- Chọn context trước engine; tránh render chớp copy default rồi mới đổi người nhận.
- Các token xưng hô trong option thuộc khách; reply và hướng dẫn thuộc người mời. Không replace trực tiếp từ bà/ông/mày/anh/chị trong toàn văn.
- Đại từ được viết hoa khi token đứng đầu câu (kể cả sau dấu kết câu/ngoặc kép); giữ chữ thường giữa câu. Với friend xưng hô đối ứng tui/tao–ông/bà/mày, chỉ sửa cặp F/G bị đảo hoàn toàn; không áp dụng quy tắc này cho con/mẹ hoặc senior/junior. Junior D36–D37 và D54–D56 đều là khách tự xưng, D8 là khách gọi người mời.
- Registry đầy đủ không public mặc định. Phương án deploy và dữ liệu nào được đưa lên repo phải chốt trước khi nối runtime.
- Progress/checkpoint chỉ lưu trạng thái graph. Tên và quan hệ người xem link mặc định là dữ liệu tự khai, lưu riêng ở anonymous session theo hợp đồng phase 31; không lưu tên trong checkpoint, URL, IP hoặc fingerprint.
- Mood không có ảnh dùng mapping đã chốt phase 18; không thêm gen ảnh hoặc chờ art.
- Giữ yêu cầu V3 mới nhất: Home giữ toolbar, Thiệp quickView giữ node, không Bỏ qua, không caption toolbar, hậu thiệp không gọi JEV.
- Đã có lệnh bắt đầu triển khai sau đợt lập docs; giữ phạm vi ba biến thể và registry riêng. Push/deploy/gửi link cần được giao riêng.

## Workbook ver3.0 (16/11/2026)

- Four post-invitation questions: confirm_question_yes/maybe/no/default. Listed invite_* IDs are positive applicability conditions, as approved; the source prefix is not displayed.
- Shared yes/maybe/no choices lead through toolbar guidance to end_yes/maybe/no according to the final answer. Remove obsolete intro/thanks nodes to avoid duplicate questions/endings.
- Keep canonical post_rsvp_question and experience_complete IDs for tracking. Conditional text/moods live in graph variants/whenVisited, never UI copy branches.
- Checkpoints retain only routing IDs needed to restore variants after reload. A new contentRevision invalidates old graph checkpoints; no names or typed content are saved.
- Existing assets only: warm -> neutral, excited -> happy; em/<em> has no semantic change. grad_news stays playful in all three sheets.
- Import senior/junior/friend only. Review snapshots Tat ca node/Duong noi are stale. No workbook writes or registry changes.
