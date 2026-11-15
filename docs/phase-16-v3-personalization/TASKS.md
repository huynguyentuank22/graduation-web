# Phase 16 — Cá nhân hóa xưng hô (tùy chọn)

Trạng thái: **hoãn nhánh tùy chọn trong đợt triển khai V3 này**; dùng copy đầy đủ theo profile và recipientKey default. Dữ liệu người nhận hiện là mẫu, chưa public hoặc nối runtime. Nguồn: [SPEC-v3 §3.5, §5.2, §11](../SPEC-v3.md).

- [ ] Khi được giao, chốt phạm vi recipient link và các trường được phép public; dữ liệu recipients hiện tại là mẫu.
- [ ] Resolve mã to qua danh mục hợp lệ của profile; thiếu/sai mã hoặc entry mẫu không được phát hành thì fallback defaults.
- [ ] Ánh xạ năm token SPEC từ self/address/recipientSelf/recipientAddress/name; tone chọn template riêng friends/seniors/teachers.
- [ ] Soạn và duyệt copy theo tone, không chỉ thay đại từ để giả định phép lịch sự; fallback không lộ token.
- [ ] Nối dữ liệu runtime và build/dev cho hai profile; không phát hành danh bạ cá nhân không cần thiết.
- [ ] Đồng bộ recipientKey đã resolve với namespace progress phase 13; không gán tiến trình người này sang mã khác.
- [ ] Test tên chứa markup, token thiếu, tone lạ, mã sai, entry mẫu, cùng mã khác profile; luôn render textContent/escape.

Điều kiện bàn giao: copy/tone và data exposure được rà soát; nếu hoãn phase này, V3 vẫn chạy với text hoàn chỉnh theo profile và recipientKey default.
