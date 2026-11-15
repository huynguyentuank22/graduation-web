# Phase 17 — Kế hoạch

1. Từ SPEC-v3 §10 tạo ma trận case → phase → test/bằng chứng; xác nhận phase 16 làm hay hoãn.
2. Chạy engine/controller/validator/persistence tests trước, rồi nối UI cả hai profile.
3. Chạy first visit đủ ba nhánh hậu thiệp và mọi nhánh V2; kiểm tra replay/overlay/reload/race có kiểm soát.
4. Chạy geometry/viewport/mobile/keyboard/reduced motion và missing assets/data; kiểm tra maps/phone thực tế.
5. Build từng profile, UI trên server đúng profile, lưu preview và giới hạn thiết bị/screen reader.
6. Sửa lỗi được phát hiện kèm regression phù hợp; cập nhật docs theo bằng chứng rồi bàn giao duyệt. Push/deploy là bước riêng chỉ khi được giao.
