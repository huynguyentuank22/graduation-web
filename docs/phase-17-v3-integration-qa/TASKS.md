# Phase 17 — Kiểm thử tích hợp và bàn giao V3

Trạng thái: đã kiểm tra tự động local; bằng chứng và giới hạn tại [RESULTS.md](RESULTS.md). Thiết bị thật, screen reader và art production còn mở. Nguồn: [SPEC-v3 §10–12](../SPEC-v3.md).

- [x] Ghi commit/baseline và kết quả test hiện hành trước triển khai; không lấy kết quả V2 làm bằng chứng V3.
- [ ] First visit URL thường/hash/query/back đều không bypass; không skip trước end kể cả reload đã xem thiệp.
- [x] Mọi nhánh đầu, JEV/fallback qua envelope và story Continue; ba option hậu thiệp không input và không phát sinh API request.
- [x] Kiểm tra yes/maybe/no đúng copy/mood, cùng hội tụ, latest local choice; completion chỉ tại metadata end.
- [x] Home trước completion khóa skip; Home sau completion cho skip tới story, rồi trả lời lại hậu thiệp.
- [x] QuickView/parking giữ đúng node/phase/mood/choice/focus; maps, contacts, overlay lồng nhau và Escape hoạt động.
- [ ] Reload ở từng phase, storage bị chặn/hỏng, revision đổi/node mất, input pending và animation bị ngắt không làm advance hai lần.
- [ ] Thêm/bớt node chỉ qua data; validator phát hiện bypass/cycle/mồ côi; fallback mood/icon/token hợp lệ.
- [x] Test cả profile độc lập về state/event/name/portrait/maps/số lễ; parking có ba điểm do chủ thiệp cung cấp, giữ fallback rỗng và không có địa điểm bịa.
- [x] Regression: bank allowlist/JEV abort/typewriter/keyboard, khung thoại ổn định, portrait vuông, chevron dưới phải, viewport không lộ nền phẳng, contact wrap sát dòng.
- [ ] UI tại 1440×900, 1366×768, 390×844, 320×568, điện thoại ngang; toolbar safe area, hit area ≥44px, focus restore/trap, reduced motion.
- [x] Chạy npm test; build riêng INVITATION_PROFILE=huy và lina; npm run test:ui cho từng server profile. Ghi kết quả/giới hạn thực tế.
- [ ] Tạo preview so sánh hai profile, kiểm tra thiết bị thật/screen reader khi có điều kiện; ghi rõ phần chưa kiểm chứng.
- [x] Cập nhật README/SPEC/docs phase từ planned sang implemented dựa bằng chứng, ghi fallback art/parking/persona còn thiếu; bàn giao trước quyết định push/deploy.

Điều kiện hoàn tất: toàn bộ acceptance SPEC-v3 được đối chiếu bằng test hoặc kiểm tra thủ công có bằng chứng; mục chưa kiểm chứng còn mở. Không tự push/deploy từ checklist.

- 17/11: Toolbar invitation Continue theo vị trí pre/post, tracking cùng phiên với cạnh invitation_shortcut. Contract/regression: phase-14-v3-navigation-ui/INVITATION-CONTINUE.md.
