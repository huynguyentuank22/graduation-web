# Phase 14 — Kế hoạch

1. Nối controller vào UI; xác minh first visit khóa skip/hash trước khi thêm animation.
2. Tách mode renderer thiệp, dùng lại card/maps/contacts; dựng toolbar và overlay với icon tạm.
3. Render graph hậu thiệp và end theo metadata; nối Home/quickView/parking và phục hồi focus.
4. Nối build/dev/profile JSON mới; kiểm tra reload, history và pending request.
5. Thêm animation thu về icon, đường tắt reduced motion và xử lý interruption.
6. Chạy UI test cả profile, kiểm tra regression layout; bàn giao preview cho phase 17.

Danh sách viewport: 1440×900, 1366×768, 390×844, 320×568 và điện thoại ngang. Phần giao diện browser/Android ngoài viewport web cần kiểm tra thiết bị thật, ghi rõ khi chưa có bằng chứng.

- 17/11: Toolbar invitation Continue theo vị trí pre/post, tracking cùng phiên với cạnh invitation_shortcut. Contract/regression: phase-14-v3-navigation-ui/INVITATION-CONTINUE.md.
